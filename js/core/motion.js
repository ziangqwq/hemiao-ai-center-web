/**
 * motion.js — V4.1.0 "Living Motion" Director (zero dependency)
 *
 * Responsibilities
 * 1. Scene lifecycle: decides which scene(s) are "playing".
 *      deck   → the active chapter only
 *      scroll → every scene whose visible part covers ≥ 30% of the viewport
 *               (stops once it fully leaves the viewport — hysteresis)
 *    Playing scenes get `data-play` (+ `data-loop` when motion = full).
 *    Every `[data-m]` motion block inside a playing scene gets the same
 *    attributes — in scroll mode each block is gated by its own viewport entry
 *    so long mobile sections animate as the reader actually reaches them.
 *    ⇒ All CSS keyframes are scoped to `[data-play]` / `[data-loop]`, so a
 *      non-playing scene owns ZERO running animations, and re-entry replays.
 * 2. Motion modes: `?motion=full|calm|off` (+ OS reduced-motion ⇒ off),
 *    global pause with the `P` key / Whisper Bar button, auto-pause when the
 *    tab is hidden.
 * 3. AutoCycle: auto-advancing focus carousels with user take-over (pointer /
 *    focus / input) and silent resume after 8s idle.
 * 4. Guide: L1/L2/L3 visual guidance (affordance dot, ghost-hand demo once per
 *    session, idle nudge).
 * 5. Chapter curtain: deck-mode interstitial when crossing a numbered section.
 *
 * Rules: no requestAnimationFrame loops. Everything runs on CSS animations or
 * the Web Animations API (compositor-friendly transform / opacity / dashoffset).
 */

import { CHAPTERS } from '../data/chapters.js';

const VALID_MOTION = new Set(['full', 'calm', 'off']);
const RESUME_IDLE_MS = 8000;
const GUIDE_DELAY_MS = 1600;
const NUDGE_IDLE_MS = 10000;
const SVG_NS = 'http://www.w3.org/2000/svg';

export function resolveMotionMode() {
  const p = new URLSearchParams(window.location.search).get('motion');
  return VALID_MOTION.has(p) ? p : 'full';
}

export function createMotionDirector({ store, stageEl }) {
  const html = document.documentElement;
  const registry = new Map(); // sec -> { hooks: [], ctx, cycles: [], guides: [] }
  const playing = new Set();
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
     ------------------------------------------------------------------------ */
  function createCtx(sec) {
    const timers = new Set();
    const anims = new Set();
    const ctx = {
      sec,
      get mode() { return effectiveMode(); },
      later(fn, ms) {
        const t = setTimeout(() => { timers.delete(t); fn(); }, ms);
        timers.add(t);
        return t;
      },
      track(anim) {
        if (anim) {
          anims.add(anim);
          if (isPaused()) anim.pause();
        }
        return anim;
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
      _pause() { anims.forEach((a) => { try { a.pause(); } catch {} }); },
      _resume() { anims.forEach((a) => { try { if (a.playState === 'paused') a.play(); } catch {} }); },
      _dispose() {
        timers.forEach((t) => clearTimeout(t));
        timers.clear();
        anims.forEach((a) => { try { a.cancel(); } catch {} });
        anims.clear();
      },
    };
    return ctx;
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

  /*
   * Scroll mode gating: a scene / block starts the instant its first pixel
   * enters the viewport (so there is never a "final frame → hidden" flash) and
   * stops once it has completely left the viewport (re-entry replays).
   */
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
    registry.forEach((entry) => {
      if (paused) entry.ctx?._pause();
      else entry.ctx?._resume();
      entry.cycles.forEach((c) => c._onPauseChange(paused));
    });
  }

  /* ------------------------------------------------------------------------
     Chapter curtain (deck only, numbered section changes)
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
    curtainEl.innerHTML = '<div class="chapter-curtain__inner"><span class="chapter-curtain__num"></span><span class="chapter-curtain__label"></span><span class="chapter-curtain__rule"></span></div>';
    document.body.appendChild(curtainEl);
    return curtainEl;
  }
  function maybeCurtain(nextId, prevId) {
    const state = store.getState();
    if (state.mode !== 'deck' || effectiveMode() !== 'full') return false;
    const nextSec = sectionOf(nextId);
    const prevSec = sectionOf(prevId);
    const m = /^(\d{2})\s*(.+)$/.exec(nextSec);
    if (!m || nextSec === prevSec) return false;
    const el = ensureCurtain();
    el.querySelector('.chapter-curtain__num').textContent = m[1];
    el.querySelector('.chapter-curtain__label').textContent = m[2];
    el.removeAttribute('data-show');
    void el.offsetWidth; // restart keyframes
    el.setAttribute('data-show', '');
    clearTimeout(curtainTimer);
    curtainTimer = setTimeout(() => el.removeAttribute('data-show'), 1250);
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
             roots:[Element], hoverPause=true, enabled():bool }
     ------------------------------------------------------------------------ */
  function cycle(sec, opts) {
    const o = {
      interval: 3600,
      stepDelay: null,
      startDelay: 1600,
      hoverPause: true,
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
          // restart the countdown bar even if the same node stays active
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
    /** wait `delay` ms, then advance; the countdown bar covers the last `barDur` ms */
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
      if (!scenePlaying) return;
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
     Public: Guide (L2 ghost hand + chip, L3 idle nudge)
     opts: { host, key, text, gesture: 'tap'|'drag', x='50%', y='50%',
             dx=80 (drag distance px), dy=0, chip: 'top'|'bottom', delay }
     ------------------------------------------------------------------------ */
  function guide(sec, opts) {
    const o = { gesture: 'tap', x: '50%', y: '50%', dx: 80, dy: 0, chip: 'top', delay: GUIDE_DELAY_MS, ...opts };
    const storeKey = `hm-guide:${o.key}`;
    const host = o.host;
    if (!host) return null;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';

    const el = document.createElement('div');
    el.className = `m-guide m-guide--${o.gesture} m-guide--chip-${o.chip}`;
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--gx', o.x);
    el.style.setProperty('--gy', o.y);
    el.style.setProperty('--gdx', `${o.dx}px`);
    el.style.setProperty('--gdy', `${o.dy}px`);
    el.innerHTML = `
      <span class="m-guide__ring"></span>
      <span class="m-guide__hand">
        <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 17V6.5a2 2 0 0 1 4 0V15"/>
          <path d="M16 13.5a2 2 0 0 1 4 0V16"/>
          <path d="M20 15a2 2 0 0 1 4 0v4.5c0 4.7-3.3 8.5-8 8.5h-.6c-2.6 0-4.4-1-6-3l-4-5.2a2 2 0 0 1 3-2.6L12 19"/>
        </svg>
      </span>
      <span class="m-guide__chip"><span class="m-guide__chip-dot"></span><span class="m-guide__chip-text"></span></span>`;
    el.querySelector('.m-guide__chip-text').textContent = o.text || '';
    host.appendChild(el);

    let showTimer = null;
    let nudgeTimer = null;
    let seen = false;
    try { seen = sessionStorage.getItem(storeKey) === '1'; } catch {}

    function hide() {
      clearTimeout(showTimer);
      clearTimeout(nudgeTimer);
      el.removeAttribute('data-show');
      el.removeAttribute('data-nudge');
    }
    function dismiss() {
      if (seen) return;
      seen = true;
      try { sessionStorage.setItem(storeKey, '1'); } catch {}
      el.setAttribute('data-done', '');
      hide();
    }
    ['pointerdown', 'input', 'keydown'].forEach((evt) => host.addEventListener(evt, dismiss, { passive: true }));

    const ctrl = {
      _onScenePlay() {
        if (seen) return;
        hide();
        showTimer = setTimeout(() => {
          if (seen) return;
          el.setAttribute('data-show', '');
          nudgeTimer = setTimeout(() => { if (!seen) el.setAttribute('data-nudge', ''); }, NUDGE_IDLE_MS);
        }, effectiveMode() === 'off' ? 0 : o.delay);
      },
      _onSceneStop() { hide(); },
      dismiss,
      el,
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
      applyHtmlFlags();
      propagatePause();
    });

    store.subscribe((next, prev) => {
      const modeChanged = effectiveMode(next) !== effectiveMode(prev);
      if (modeChanged || next.motionPaused !== prev.motionPaused || next.drawerOpen !== prev.drawerOpen) {
        applyHtmlFlags(next);
        propagatePause();
      }
      if (modeChanged) {
        restartAll();
        return;
      }
      if (next.mode !== prev.mode) {
        syncPlaying();
        return;
      }
      if (next.mode === 'deck' && next.activeChapter !== prev.activeChapter) {
        const curtained = maybeCurtain(next.activeChapter, prev.activeChapter);
        clearTimeout(deferredPlayTimer);
        if (curtained) {
          // stop the old scene now, start the new one as the curtain lifts
          sceneEls().forEach((s) => { if (s.dataset.chapter !== next.activeChapter) stopScene(s); });
          deferredPlayTimer = setTimeout(syncPlaying, 560);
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
    togglePause,
    get mode() { return effectiveMode(); },
    isPlaying: (sec) => playing.has(sec),
  };
}
