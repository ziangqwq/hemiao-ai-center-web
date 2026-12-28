/**
 * motion.js — V5.0.0 "Living Motion" Director (zero dependency)
 *
 * Responsibilities
 * 1. Scene lifecycle: decides which scene(s) are "playing".
 *      deck   → the active chapter only
 *      scroll → every scene whose visible part enters the viewport
 *               (stops once it fully leaves the viewport — hysteresis)
 *    Playing scenes get `data-play` (+ `data-loop` when motion = full).
 *    Every `[data-m]` motion block inside a playing scene gets the same
 *    attributes — in scroll mode each block is gated by its own viewport entry
 *    so long mobile sections animate as the reader actually reaches them.
 *    ⇒ All CSS keyframes are scoped to `[data-play]` / `[data-loop]`, so a
 *      non-playing scene owns ZERO running animations, and re-entry replays.
 * 2. Motion modes: `?motion=full|calm|off` (+ OS reduced-motion ⇒ off),
 *    global pause with the `P` key / Whisper Bar button, auto-pause when the
 *    tab is hidden or drawer opens.
 * 3. AutoCycle: single-focus auto-advancing lead-reading carousels (passive by
 *    default; opt-in `interactive: true` when user takeover is desired).
 * 4. Guide: dedicated whitespace `.hm-cta-guide` with double-layer pulse ring
 *    and `sessionStorage` deduplication (never hides the interactive control).
 * 5. Cinematic WAAPI primitives: `waveCurtain`, `stageMorph`, and `380ms`
 *    double-layer SVG wave `chapter-curtain` with `cancelChapterCurtain()`.
 *
 * Rules: zero rAF loops, zero interval timers. Everything runs on CSS
 * animations, Web Animations API (`Element.animate`), and pause-aware timeouts.
 */

import { CHAPTERS } from '../data/chapters.js';

const VALID_MOTION = new Set(['full', 'calm', 'off']);
const RESUME_IDLE_MS = 8000;
const GUIDE_DELAY_MS = 1200;
const SVG_NS = 'http://www.w3.org/2000/svg';
const WAVE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const MORPH_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

export function resolveMotionMode() {
  const p = new URLSearchParams(window.location.search).get('motion');
  return VALID_MOTION.has(p) ? p : 'full';
}

export function createMotionDirector({ store, stageEl }) {
  const html = document.documentElement;
  const registry = new Map(); // sec -> { hooks: [], ctx, cycles: [], guides: [] }
  const playing = new Set();
  const curtainAnims = new Set();
  let sceneIO = null;
  let blockIO = null;
  let started = false;
  let curtainEl = null;
  let curtainTimer = null;
  let deferredPlayTimer = null;

  /* ------------------------------------------------------------------------
     Mode helpers
     ------------------------------------------------------------------------ */
  function effectiveMode(state = store.getState()) {
    if (state.reducedMotion) return 'off';
    return state.motionMode || 'full';
  }
  function isPaused(state = store.getState()) {
    return Boolean(state.motionPaused) || document.hidden || Boolean(state.drawerOpen);
  }
  function applyHtmlFlags(state = store.getState()) {
    html.setAttribute('data-motion', effectiveMode(state));
    if (isPaused(state)) html.setAttribute('data-motion-paused', '');
    else html.removeAttribute('data-motion-paused');
    document.querySelectorAll('[data-action="motion"]').forEach((b) => {
      const paused = Boolean(state.motionPaused);
      b.setAttribute('aria-pressed', String(paused));
      b.setAttribute('aria-label', paused ? '恢复自动演示 (P)' : '暂停自动演示 (P)');
      b.title = paused ? '恢复自动演示 (P)' : '暂停自动演示 (P)';
      b.dataset.paused = String(paused);
    });
  }

  function entryFor(sec) {
    if (!registry.has(sec)) registry.set(sec, { hooks: [], ctx: null, cycles: [], guides: [] });
    return registry.get(sec);
  }

  /* ------------------------------------------------------------------------
     Context handed to scene onPlay hooks (auto-cleaned on stop)
     - Pause-aware ctx.later(fn, ms)
     - Tracked WAAPI handles ctx.track / ctx.animate / ctx.flow
     - Optional ctx.onStop(fn) callback registry
     ------------------------------------------------------------------------ */
  function createCtx(sec) {
    const laterEntries = new Set();
    const anims = new Set();
    const stopCallbacks = new Set();
    let paused = isPaused();
    let disposed = false;

    function scheduleLater(entry) {
      if (disposed) return;
      entry.startedAt = Date.now();
      entry.timer = setTimeout(() => {
        entry.timer = null;
        laterEntries.delete(entry);
        if (!disposed) entry.fn();
      }, entry.remaining);
    }

    const ctx = {
      sec,
      get mode() { return effectiveMode(); },
      later(fn, ms) {
        if (disposed || typeof fn !== 'function') return null;
        const entry = {
          fn,
          remaining: Math.max(0, Number(ms) || 0),
          startedAt: 0,
          timer: null,
        };
        laterEntries.add(entry);
        if (!paused) scheduleLater(entry);
        return entry;
      },
      cancelLater(entry) {
        if (!entry || !laterEntries.has(entry)) return;
        if (entry.timer !== null) {
          clearTimeout(entry.timer);
          entry.timer = null;
        }
        laterEntries.delete(entry);
      },
      track(anim) {
        if (!anim) return anim;
        anims.add(anim);
        anim.addEventListener?.('cancel', () => anims.delete(anim), { once: true });
        if (paused) {
          try { anim.pause(); } catch {}
        }
        return anim;
      },
      untrack(anim) {
        if (anim) anims.delete(anim);
      },
      onStop(fn) {
        if (typeof fn === 'function') stopCallbacks.add(fn);
      },
      /** WAAPI helper: el.animate with tracking */
      animate(el, keyframes, opts) {
        if (!el || typeof el.animate !== 'function') return null;
        return ctx.track(el.animate(keyframes, opts));
      },
      /**
       * Move an SVG element along an SVG path (same coordinate space) with WAAPI.
       * The element should be drawn at the origin (e.g. <circle cx="0" cy="0">).
       */
      flow(el, pathEl, { duration = 4000, delay = 0, iterations = Infinity, samples = 48, easing = 'linear', fade = true, reverse = false } = {}) {
        if (!el || !pathEl || typeof pathEl.getTotalLength !== 'function') return null;
        const len = pathEl.getTotalLength();
        const frames = [];
        for (let i = 0; i <= samples; i++) {
          const t = i / samples;
          const pt = pathEl.getPointAtLength(len * (reverse ? 1 - t : t));
          const f = { transform: `translate(${pt.x.toFixed(2)}px, ${pt.y.toFixed(2)}px)`, offset: t };
          if (fade) f.opacity = t < 0.08 ? t / 0.08 : t > 0.92 ? (1 - t) / 0.08 : 1;
          frames.push(f);
        }
        return ctx.animate(el, frames, { duration, delay, iterations, easing, fill: 'both' });
      },
      _pause() {
        if (paused || disposed) return;
        paused = true;
        const now = Date.now();
        laterEntries.forEach((entry) => {
          if (entry.timer !== null) {
            clearTimeout(entry.timer);
            entry.timer = null;
            entry.remaining = Math.max(0, entry.remaining - (now - entry.startedAt));
          }
        });
        anims.forEach((a) => { try { a.pause(); } catch {} });
      },
      _resume() {
        if (!paused || disposed) return;
        paused = false;
        anims.forEach((a) => { try { if (a.playState === 'paused') a.play(); } catch {} });
        Array.from(laterEntries).forEach((entry) => {
          if (entry.timer === null && !disposed) scheduleLater(entry);
        });
      },
      _dispose() {
        disposed = true;
        laterEntries.forEach((entry) => {
          if (entry.timer !== null) clearTimeout(entry.timer);
          entry.timer = null;
        });
        laterEntries.clear();
        Array.from(anims).forEach((a) => { try { a.cancel(); } catch {} });
        anims.clear();
        stopCallbacks.forEach((fn) => { try { fn(); } catch (err) { console.error(err); } });
        stopCallbacks.clear();
      },
    };
    return ctx;
  }

  /* ------------------------------------------------------------------------
     Cinematic WAAPI Primitives: waveCurtain & stageMorph
     ------------------------------------------------------------------------ */
  function waveCurtain(ctx, opts = {}) {
    const {
      curtainEl: cEl,
      wavePrimaryEl,
      waveSecondaryEl,
      duration = 420,
      easing = WAVE_EASE,
      onFinish,
    } = opts;

    if (!ctx || ctx.mode === 'off' || !cEl) {
      if (cEl) cEl.style.transform = 'translate3d(0, -118%, 0)';
      if (wavePrimaryEl) wavePrimaryEl.style.transform = '';
      if (waveSecondaryEl) waveSecondaryEl.style.transform = '';
      onFinish?.();
      return [];
    }

    const aMain = ctx.animate(
      cEl,
      [
        { transform: 'translate3d(0, -118%, 0)' },
        { transform: 'translate3d(0, 0%, 0)' },
      ],
      { duration, easing, fill: 'both' }
    );
    const aWave1 = wavePrimaryEl
      ? ctx.animate(
          wavePrimaryEl,
          [
            { transform: 'translate3d(-3.5%, 0, 0) scaleY(1.45)' },
            { transform: 'translate3d(0%, 0, 0) scaleY(0.35)' },
          ],
          { duration, easing, fill: 'both' }
        )
      : null;
    const aWave2 = waveSecondaryEl
      ? ctx.animate(
          waveSecondaryEl,
          [
            { transform: 'translate3d(3.5%, 0, 0) scaleY(1.35)' },
            { transform: 'translate3d(0%, 0, 0) scaleY(0.35)' },
          ],
          { duration, easing, fill: 'both' }
        )
      : null;

    const handles = [aMain, aWave1, aWave2].filter(Boolean);
    if (aMain) {
      aMain.addEventListener('finish', () => {
        onFinish?.();
        handles.forEach((a) => {
          try { a.cancel(); } catch {}
          ctx.untrack(a);
        });
        cEl.style.transform = 'translate3d(0, -118%, 0)';
        if (wavePrimaryEl) wavePrimaryEl.style.transform = '';
        if (waveSecondaryEl) waveSecondaryEl.style.transform = '';
      }, { once: true });
    } else {
      onFinish?.();
    }
    return handles;
  }

  function stageMorph(ctx, opts = {}) {
    const {
      stageEl: p05Stage,
      outgoingEl,
      incomingEl,
      z3TrackEl,
      z5Shards = [],
      leftTitleEl,
      leftMetaEls = [],
      rightPanelEl,
      curtainOpts,
      onSwapContent,
    } = opts;

    const clearInlineStyles = () => {
      if (p05Stage) p05Stage.removeAttribute('data-p05-transition');
      if (outgoingEl) {
        outgoingEl.style.transform = '';
        outgoingEl.style.opacity = '';
      }
      if (incomingEl) {
        incomingEl.style.transform = '';
        incomingEl.style.opacity = '';
      }
      if (z3TrackEl) {
        z3TrackEl.style.transform = '';
        z3TrackEl.style.opacity = '';
      }
      z5Shards.forEach((sh) => {
        if (!sh) return;
        sh.style.transform = '';
        sh.style.opacity = '';
      });
      if (leftTitleEl) {
        leftTitleEl.style.clipPath = '';
        leftTitleEl.style.opacity = '';
      }
      leftMetaEls.forEach((el) => {
        if (!el) return;
        el.style.transform = '';
        el.style.opacity = '';
      });
      if (rightPanelEl) {
        rightPanelEl.style.filter = '';
        rightPanelEl.style.opacity = '';
        rightPanelEl.style.transform = '';
      }
    };

    if (!ctx || ctx.mode === 'off') {
      curtainOpts?.onFinish?.();
      onSwapContent?.();
      clearInlineStyles();
      return;
    }

    const transientHandles = new Set();
    const runAnim = (el, frames, animOpts) => {
      const a = ctx.animate(el, frames, animOpts);
      if (a) {
        transientHandles.add(a);
        a.addEventListener?.('cancel', () => transientHandles.delete(a), { once: true });
      }
      return a;
    };
    const cancelHandle = (a) => {
      if (!a) return;
      transientHandles.delete(a);
      try { a.cancel(); } catch {}
      ctx.untrack(a);
    };

    // 0ms: mark transition state
    p05Stage?.setAttribute('data-p05-transition', 'wiping');

    // 0..160ms: Z6 right panel local blur & left title/meta quick fade
    const aTitleOut = leftTitleEl
      ? runAnim(leftTitleEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'both' })
      : null;
    const aMetaOut = leftMetaEls.map((el) =>
      el ? runAnim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-out', fill: 'both' }) : null
    );
    const aRightBlur = rightPanelEl
      ? runAnim(
          rightPanelEl,
          [
            { filter: 'blur(0px)', opacity: 1, transform: 'translate3d(0, 0, 0)' },
            { filter: 'blur(9px)', opacity: 0.25, transform: 'translate3d(0, 6px, 0)' },
          ],
          { duration: 160, easing: 'ease-out', fill: 'both' }
        )
      : null;

    // 140..560ms: Z2 wave curtain + Z4 outgoing + Z3 parallax + Z5 DOF shards
    ctx.later(() => {
      waveCurtain(ctx, curtainOpts);

      if (outgoingEl) {
        runAnim(
          outgoingEl,
          [
            { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
            { transform: 'translate3d(-65%, 0, 0) scale(0.92)', opacity: 0 },
          ],
          { duration: 460, easing: MORPH_EASE, fill: 'both' }
        );
      }

      if (z3TrackEl) {
        runAnim(
          z3TrackEl,
          [
            { transform: 'translate3d(34px, 0, 0)', opacity: 0.72 },
            { transform: 'translate3d(-14px, 0, 0)', opacity: 1, offset: 0.65 },
            { transform: 'translate3d(0, 0, 0)', opacity: 1 },
          ],
          { duration: 500, easing: WAVE_EASE, fill: 'both' }
        );
      }

      z5Shards.forEach((sh, idx) => {
        if (!sh) return;
        const yArc = idx % 2 === 0 ? -18 : 16;
        runAnim(
          sh,
          [
            { transform: 'translate3d(140px, 0, 0) scale(0.9)', opacity: 0 },
            { transform: `translate3d(0px, ${yArc}px, 0) scale(1.06)`, opacity: 0.74, offset: 0.45 },
            { transform: 'translate3d(-150px, 0, 0) scale(0.92)', opacity: 0 },
          ],
          { duration: 520, delay: idx * 35, easing: WAVE_EASE, fill: 'both' }
        );
      });
    }, 140);

    // 180..640ms: Z4 incoming subject (~250ms+ co-frame overlap with outgoing)
    ctx.later(() => {
      if (incomingEl) {
        runAnim(
          incomingEl,
          [
            { transform: 'translate3d(65%, 0, 0) scale(0.94)', opacity: 0 },
            { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
          ],
          { duration: 460, easing: MORPH_EASE, fill: 'both' }
        );
      }
    }, 180);

    // 500..760ms: Z6 left title left-to-right clip-path reveal
    ctx.later(() => {
      cancelHandle(aTitleOut);
      if (leftTitleEl) {
        runAnim(
          leftTitleEl,
          [
            { clipPath: 'inset(0 100% 0 0)', opacity: 1 },
            { clipPath: 'inset(0 0 0 0)', opacity: 1 },
          ],
          { duration: 260, easing: WAVE_EASE, fill: 'both' }
        );
      }
    }, 500);

    // 520..850ms: swap copy safely while blurred/obscured, then sharpen right panel
    ctx.later(() => {
      onSwapContent?.();
      cancelHandle(aRightBlur);
      if (rightPanelEl) {
        runAnim(
          rightPanelEl,
          [
            { filter: 'blur(9px)', opacity: 0.25, transform: 'translate3d(0, 6px, 0)' },
            { filter: 'blur(0px)', opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 330, easing: MORPH_EASE, fill: 'both' }
        );
      }
    }, 520);

    // 560..850ms: staggered reveal for left subtitle & area digits
    ctx.later(() => {
      aMetaOut.forEach(cancelHandle);
      leftMetaEls.forEach((el, idx) => {
        if (!el) return;
        runAnim(
          el,
          [
            { opacity: 0, transform: 'translate3d(0, 8px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 260, delay: idx * 55, easing: MORPH_EASE, fill: 'both' }
        );
      });
    }, 560);

    // 860ms: settle cleanly and release transient WAAPI handles
    ctx.later(() => {
      Array.from(transientHandles).forEach(cancelHandle);
      clearInlineStyles();
    }, 860);
  }

  /* ------------------------------------------------------------------------
     Play / stop a scene
     ------------------------------------------------------------------------ */
  function setBlockFlags(el, on, loop) {
    if (on) {
      el.setAttribute('data-play', '');
      if (loop) el.setAttribute('data-loop', '');
      else el.removeAttribute('data-loop');
    } else {
      el.removeAttribute('data-play');
      el.removeAttribute('data-loop');
    }
  }

  function playScene(sec) {
    if (playing.has(sec)) return;
    playing.add(sec);
    const mode = effectiveMode();
    const loop = mode === 'full';
    setBlockFlags(sec, true, loop);
    const isDeck = store.getState().mode === 'deck';
    sec.querySelectorAll('[data-m]').forEach((b) => {
      if (isDeck) setBlockFlags(b, true, loop);
      else blockIO?.observe(b);
    });
    const entry = entryFor(sec);
    entry.ctx?._dispose();
    entry.ctx = createCtx(sec);
    if (mode !== 'off') {
      entry.hooks.forEach((h) => { try { h.onPlay?.(entry.ctx); } catch (err) { console.error(err); } });
    }
    entry.cycles.forEach((c) => c._onScenePlay());
    entry.guides.forEach((g) => g._onScenePlay());
    sec.dispatchEvent(new CustomEvent('scene:enter', { bubbles: true }));
  }

  function stopScene(sec) {
    if (!playing.has(sec)) return;
    playing.delete(sec);
    setBlockFlags(sec, false);
    sec.querySelectorAll('[data-m]').forEach((b) => {
      setBlockFlags(b, false);
      blockIO?.unobserve(b);
    });
    const entry = entryFor(sec);
    entry.hooks.forEach((h) => { try { h.onStop?.(); } catch (err) { console.error(err); } });
    entry.ctx?._dispose();
    entry.ctx = null;
    entry.cycles.forEach((c) => c._onSceneStop());
    entry.guides.forEach((g) => g._onSceneStop());
    sec.dispatchEvent(new CustomEvent('scene:leave', { bubbles: true }));
  }

  function restartAll() {
    Array.from(playing).forEach((sec) => { stopScene(sec); });
    syncPlaying();
  }

  /* ------------------------------------------------------------------------
     Deck / scroll gating
     ------------------------------------------------------------------------ */
  function sceneEls() {
    return Array.from(stageEl.querySelectorAll('.scene'));
  }

  function disconnectIO() {
    sceneIO?.disconnect();
    blockIO?.disconnect();
    sceneIO = null;
    blockIO = null;
  }

  function setupScrollIO() {
    disconnectIO();
    sceneIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) playScene(en.target);
        else stopScene(en.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px 0px 0px' });

    blockIO = new IntersectionObserver((entries) => {
      const loop = effectiveMode() === 'full';
      entries.forEach((en) => {
        const sec = en.target.closest('.scene');
        if (!sec || !playing.has(sec)) return;
        setBlockFlags(en.target, en.isIntersecting, loop);
      });
    }, { threshold: 0, rootMargin: '0px 0px 0px 0px' });

    sceneEls().forEach((s) => sceneIO.observe(s));
  }

  function syncPlaying() {
    const state = store.getState();
    if (state.mode === 'deck') {
      disconnectIO();
      const active = stageEl.querySelector(`.scene[data-chapter="${state.activeChapter}"]`);
      sceneEls().forEach((s) => { if (s !== active) stopScene(s); });
      if (active) playScene(active);
    } else {
      sceneEls().forEach((s) => stopScene(s));
      setupScrollIO();
    }
  }

  /* ------------------------------------------------------------------------
     Pause / resume propagation
     ------------------------------------------------------------------------ */
  function propagatePause() {
    const paused = isPaused();
    if (paused) cancelChapterCurtain();
    registry.forEach((entry) => {
      if (paused) entry.ctx?._pause();
      else entry.ctx?._resume();
      entry.cycles.forEach((c) => c._onPauseChange(paused));
    });
  }

  /* ------------------------------------------------------------------------
     Chapter curtain (deck only, 380ms WAAPI double-layer SVG wave wipe)
     ------------------------------------------------------------------------ */
  function sectionOf(id) {
    const ch = CHAPTERS.find((c) => c.id === id);
    return ch ? ch.sectionTitle : '';
  }

  function ensureCurtain() {
    if (curtainEl) return curtainEl;
    curtainEl = document.createElement('div');
    curtainEl.className = 'chapter-curtain';
    curtainEl.setAttribute('aria-hidden', 'true');
    curtainEl.innerHTML = `
      <div class="chapter-curtain__inner">
        <span class="chapter-curtain__num"></span>
        <span class="chapter-curtain__label"></span>
        <span class="chapter-curtain__rule"></span>
      </div>
      <div class="chapter-curtain__waves" aria-hidden="true">
        <svg class="chapter-curtain__wave chapter-curtain__wave--primary" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d="M0,0 L1440,0 L1440,42 C1260,96 1080,18 900,64 C720,108 540,22 360,68 C180,112 72,38 0,56 Z" fill="var(--bg-canvas)"/>
        </svg>
        <svg class="chapter-curtain__wave chapter-curtain__wave--secondary" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d="M0,0 L1440,0 L1440,56 C1320,16 1140,102 960,52 C780,6 600,98 420,48 C240,4 110,88 0,44 Z" fill="var(--accent-cyan)" fill-opacity="0.16"/>
        </svg>
      </div>`;
    document.body.appendChild(curtainEl);
    return curtainEl;
  }

  function trackCurtainAnim(anim) {
    if (!anim) return anim;
    curtainAnims.add(anim);
    anim.addEventListener?.('cancel', () => curtainAnims.delete(anim), { once: true });
    return anim;
  }

  function cancelChapterCurtain() {
    clearTimeout(curtainTimer);
    curtainTimer = null;
    if (deferredPlayTimer) {
      clearTimeout(deferredPlayTimer);
      deferredPlayTimer = null;
      if (started) syncPlaying();
    }
    Array.from(curtainAnims).forEach((a) => {
      try { a.cancel(); } catch {}
    });
    curtainAnims.clear();
    if (curtainEl) {
      curtainEl.removeAttribute('data-show');
      curtainEl.style.transform = '';
      curtainEl.style.opacity = '';
      const wave1 = curtainEl.querySelector('.chapter-curtain__wave--primary');
      const wave2 = curtainEl.querySelector('.chapter-curtain__wave--secondary');
      if (wave1) wave1.style.transform = '';
      if (wave2) wave2.style.transform = '';
    }
  }

  function maybeCurtain(nextId, prevId) {
    const state = store.getState();
    if (state.mode !== 'deck' || effectiveMode(state) !== 'full' || isPaused(state)) {
      cancelChapterCurtain();
      return false;
    }
    const nextSec = sectionOf(nextId);
    const prevSec = sectionOf(prevId);
    const m = /^(\d{2})\s*(.+)$/.exec(nextSec);
    if (!m || nextSec === prevSec) {
      cancelChapterCurtain();
      return false;
    }

    cancelChapterCurtain();

    const el = ensureCurtain();
    const numEl = el.querySelector('.chapter-curtain__num');
    const labelEl = el.querySelector('.chapter-curtain__label');
    const ruleEl = el.querySelector('.chapter-curtain__rule');
    const wave1 = el.querySelector('.chapter-curtain__wave--primary');
    const wave2 = el.querySelector('.chapter-curtain__wave--secondary');

    numEl.textContent = m[1];
    labelEl.textContent = m[2];
    el.setAttribute('data-show', '');

    if (typeof el.animate === 'function') {
      trackCurtainAnim(el.animate(
        [
          { transform: 'translate3d(0, -114%, 0)', opacity: 1, offset: 0 },
          { transform: 'translate3d(0, 0%, 0)', opacity: 1, offset: 0.63 },
          { transform: 'translate3d(0, 0%, 0)', opacity: 1, offset: 0.72 },
          { transform: 'translate3d(0, -8%, 0)', opacity: 0, offset: 1 },
        ],
        { duration: 600, easing: WAVE_EASE, fill: 'both' }
      ));
      if (wave1) {
        trackCurtainAnim(wave1.animate(
          [
            { transform: 'translate3d(-3.5%, 0, 0) scaleY(1.38)' },
            { transform: 'translate3d(0%, 0, 0) scaleY(0.4)' },
          ],
          { duration: 380, easing: WAVE_EASE, fill: 'both' }
        ));
      }
      if (wave2) {
        trackCurtainAnim(wave2.animate(
          [
            { transform: 'translate3d(3.5%, 0, 0) scaleY(1.28)' },
            { transform: 'translate3d(0%, 0, 0) scaleY(0.35)' },
          ],
          { duration: 380, easing: WAVE_EASE, fill: 'both' }
        ));
      }
      trackCurtainAnim(numEl.animate(
        [{ opacity: 0, transform: 'translate3d(0, 20px, 0)' }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }],
        { duration: 320, delay: 40, easing: MORPH_EASE, fill: 'both' }
      ));
      trackCurtainAnim(labelEl.animate(
        [{ opacity: 0, transform: 'translate3d(0, 16px, 0)' }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }],
        { duration: 320, delay: 90, easing: MORPH_EASE, fill: 'both' }
      ));
      trackCurtainAnim(ruleEl.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: 340, delay: 120, easing: MORPH_EASE, fill: 'both' }
      ));
    }

    curtainTimer = setTimeout(() => {
      curtainTimer = null;
      Array.from(curtainAnims).forEach((a) => { try { a.cancel(); } catch {} });
      curtainAnims.clear();
      el.removeAttribute('data-show');
    }, 610);
    return true;
  }

  /* ------------------------------------------------------------------------
     Public: register scene hooks
     ------------------------------------------------------------------------ */
  function register(sec, hooks) {
    entryFor(sec).hooks.push(hooks);
    if (started && playing.has(sec) && effectiveMode() !== 'off') {
      try { hooks.onPlay?.(entryFor(sec).ctx); } catch (err) { console.error(err); }
    }
  }

  /* ------------------------------------------------------------------------
     Public: AutoCycle
     opts: { count, get():number, set(i), interval=3600, startDelay=1600,
             roots:[Element], hoverPause=true, interactive=false, enabled():bool }
     ------------------------------------------------------------------------ */
  function cycle(sec, opts) {
    const o = {
      interval: 3600,
      stepDelay: null,
      startDelay: 1600,
      hoverPause: true,
      interactive: false,
      roots: [],
      enabled: () => true,
      ...opts,
    };
    const durFor = (idx) => (typeof o.stepDelay === 'function' ? o.stepDelay(idx) : o.interval);
    let timer = null;
    let preTimer = null;
    let resumeTimer = null;
    let manual = false;
    let scenePlaying = false;

    function canRun() {
      return scenePlaying && !manual && !isPaused() && effectiveMode() === 'full' && o.enabled();
    }
    function markRoots(stateStr, durMs = durFor(Number(o.get()) || 0)) {
      o.roots.forEach((r) => {
        r.style.setProperty('--cycle-dur', `${durMs}ms`);
        if (stateStr === 'run') {
          r.removeAttribute('data-cycle');
          void r.offsetWidth;
        }
        r.setAttribute('data-cycle', stateStr);
      });
    }
    function clear() {
      clearTimeout(timer);
      clearTimeout(preTimer);
      timer = null;
      preTimer = null;
    }
    function schedule(delay, barDur) {
      clear();
      const dur = barDur ?? durFor(Number(o.get()) || 0);
      if (!canRun()) {
        markRoots(manual ? 'manual' : 'idle', dur);
        return;
      }
      if (delay > dur) {
        markRoots('idle', dur);
        preTimer = setTimeout(() => { if (canRun()) markRoots('run', dur); }, delay - dur);
      } else {
        markRoots('run', dur);
      }
      timer = setTimeout(() => {
        timer = null;
        if (!canRun()) return;
        const next = ((Number(o.get()) || 0) + 1) % o.count;
        o.set(next);
        const nextDur = durFor(next);
        schedule(nextDur, nextDur);
      }, delay);
    }
    function takeOver() {
      if (!o.interactive || !scenePlaying) return;
      manual = true;
      clear();
      markRoots('manual');
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(release, RESUME_IDLE_MS);
    }
    function release() {
      manual = false;
      const dur = durFor(Number(o.get()) || 0);
      schedule(dur, dur);
    }

    if (o.interactive) {
      const onPointerEnter = (e) => { if (o.hoverPause && e.pointerType === 'mouse') takeOver(); };
      const onAny = () => takeOver();
      o.roots.forEach((r) => {
        r.addEventListener('pointerenter', onPointerEnter);
        r.addEventListener('pointermove', (e) => { if (o.hoverPause && e.pointerType === 'mouse' && manual) takeOver(); }, { passive: true });
        r.addEventListener('pointerdown', onAny);
        r.addEventListener('click', onAny);
        r.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) takeOver(); });
        r.addEventListener('input', onAny);
        r.addEventListener('keydown', onAny);
      });
    }

    const ctrl = {
      _onScenePlay() {
        scenePlaying = true;
        manual = false;
        clearTimeout(resumeTimer);
        const dur = durFor(Number(o.get()) || 0);
        schedule(o.startDelay + dur, dur);
      },
      _onSceneStop() {
        scenePlaying = false;
        manual = false;
        clear();
        clearTimeout(resumeTimer);
        markRoots('idle');
      },
      _onPauseChange(paused) {
        if (!scenePlaying) return;
        if (paused) { clear(); markRoots(manual ? 'manual' : 'idle'); }
        else if (!manual) {
          const dur = durFor(Number(o.get()) || 0);
          schedule(dur, dur);
        }
      },
      takeOver,
      release,
      get running() { return Boolean(timer); },
    };
    entryFor(sec).cycles.push(ctrl);
    markRoots('idle');
    if (started && playing.has(sec)) ctrl._onScenePlay();
    return ctrl;
  }

  /* ------------------------------------------------------------------------
     Public: Guide (Dedicated Whitespace .hm-cta-guide + .hm-pulse-ring)
     opts: { host, triggerEl, key, text, gesture='tap'|'drag', delay }
     - Persists `hm-guide:<key>` in sessionStorage on first interaction.
     - `dismiss()` sets `data-guide-dismissed="true"` on `host`, hiding ONLY
       the pulse ring & hint slogan — NEVER the CTA button or <input>.
     - Scroll/wheel never dismisses it.
     ------------------------------------------------------------------------ */
  function guide(sec, opts) {
    const o = { gesture: 'tap', delay: GUIDE_DELAY_MS, ...opts };
    const storeKey = `hm-guide:${o.key}`;
    const host = o.host;
    if (!host) return null;

    host.classList.add('hm-cta-guide');
    host.dataset.gesture = o.gesture;

    let ringEl = host.querySelector('.hm-pulse-ring');
    if (!ringEl) {
      ringEl = document.createElement('span');
      ringEl.className = 'hm-pulse-ring';
      ringEl.setAttribute('aria-hidden', 'true');
      ringEl.innerHTML = '<span class="hm-pulse-ring__inner"></span>';
      host.appendChild(ringEl);
    }

    let hintEl = host.querySelector('.hm-cta-guide__hint');
    if (!hintEl && o.text) {
      hintEl = document.createElement('span');
      hintEl.className = 'hm-cta-guide__hint';
      hintEl.setAttribute('aria-hidden', 'true');
      host.appendChild(hintEl);
    }
    if (hintEl && o.text) hintEl.textContent = o.text;

    let showTimer = null;
    let seen = false;
    try { seen = sessionStorage.getItem(storeKey) === '1'; } catch {}

    if (seen || effectiveMode() === 'off') {
      host.setAttribute('data-guide-dismissed', 'true');
    } else {
      host.setAttribute('data-guide-dismissed', 'false');
    }

    function hide() {
      clearTimeout(showTimer);
      showTimer = null;
      host.removeAttribute('data-guide-active');
    }

    function dismiss() {
      if (!seen) {
        seen = true;
        try { sessionStorage.setItem(storeKey, '1'); } catch {}
      }
      host.setAttribute('data-guide-dismissed', 'true');
      hide();
    }

    const listenTarget = o.triggerEl || host;
    const onInteract = () => dismiss();
    ['pointerdown', 'input', 'click', 'keydown'].forEach((evt) => {
      listenTarget.addEventListener(evt, onInteract, { passive: true });
    });

    const ctrl = {
      _onScenePlay() {
        if (seen || effectiveMode() === 'off') {
          host.setAttribute('data-guide-dismissed', 'true');
          hide();
          return;
        }
        hide();
        showTimer = setTimeout(() => {
          if (!seen && effectiveMode() !== 'off') {
            host.setAttribute('data-guide-active', 'true');
          }
        }, o.delay);
      },
      _onSceneStop() { hide(); },
      dismiss,
      el: host,
    };
    entryFor(sec).guides.push(ctrl);
    if (started && playing.has(sec)) ctrl._onScenePlay();
    return ctrl;
  }

  /* ------------------------------------------------------------------------
     Utility exposed to scenes: split text into mask-rise spans
     ------------------------------------------------------------------------ */
  function riseLines(el, { baseDelay = 0, step = 90 } = {}) {
    if (!el) return;
    const kids = Array.from(el.children).length ? Array.from(el.children) : [el];
    kids.forEach((k, i) => {
      const wrap = document.createElement('span');
      wrap.className = 'm-mask';
      const inner = document.createElement('span');
      inner.className = 'm-rise';
      inner.style.setProperty('--m-delay', `${baseDelay + i * step}ms`);
      while (k.firstChild) inner.appendChild(k.firstChild);
      wrap.appendChild(inner);
      k.appendChild(wrap);
    });
  }

  function svgEl(tag, attrs = {}) {
    const n = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => { if (v !== null && v !== undefined) n.setAttribute(k, String(v)); });
    return n;
  }

  /* ------------------------------------------------------------------------
     Global controls
     ------------------------------------------------------------------------ */
  function togglePause() {
    cancelChapterCurtain();
    store.setState({ motionPaused: !store.getState().motionPaused });
  }

  function bind() {
    document.querySelectorAll('[data-action="motion"]').forEach((b) => b.addEventListener('click', togglePause));
    window.addEventListener('keydown', (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.key === 'p' || e.key === 'P') && !store.getState().p07ActiveLab) {
        e.preventDefault();
        togglePause();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelChapterCurtain();
      applyHtmlFlags();
      propagatePause();
    });

    store.subscribe((next, prev) => {
      const modeChanged = effectiveMode(next) !== effectiveMode(prev);
      if (next.drawerOpen && !prev.drawerOpen) cancelChapterCurtain();
      if (modeChanged || next.motionPaused !== prev.motionPaused || next.drawerOpen !== prev.drawerOpen) {
        applyHtmlFlags(next);
        propagatePause();
      }
      if (modeChanged) {
        cancelChapterCurtain();
        restartAll();
        return;
      }
      if (next.mode !== prev.mode) {
        cancelChapterCurtain();
        syncPlaying();
        return;
      }
      if (next.mode === 'deck' && next.activeChapter !== prev.activeChapter) {
        const curtained = maybeCurtain(next.activeChapter, prev.activeChapter);
        clearTimeout(deferredPlayTimer);
        deferredPlayTimer = null;
        if (curtained) {
          // Stop old scenes immediately, start new scene as the 380ms wave lifts
          sceneEls().forEach((s) => { if (s.dataset.chapter !== next.activeChapter) stopScene(s); });
          deferredPlayTimer = setTimeout(() => {
            deferredPlayTimer = null;
            syncPlaying();
          }, 360);
        } else {
          syncPlaying();
        }
      }
    });
  }

  function start() {
    started = true;
    applyHtmlFlags();
    bind();
    syncPlaying();
  }

  return {
    start,
    register,
    cycle,
    guide,
    riseLines,
    svgEl,
    waveCurtain,
    stageMorph,
    cancelChapterCurtain,
    togglePause,
    get mode() { return effectiveMode(); },
    isPlaying: (sec) => playing.has(sec),
  };
}
