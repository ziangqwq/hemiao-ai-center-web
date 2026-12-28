/**
 * motion.js — V6.0.0 Cinematic Scroll Choreographer & Living Motion Director
 *
 * Architecture
 * 1. On-demand SINGLE requestAnimationFrame loop (`ScrollChoreographer`):
 *    - Wakes ONLY on scroll, resize, pointer drag, or active tween.
 *    - Drives pinned sticky scenes (`scrollDrive`) with damped Lerp (alpha=0.12)
 *      and 60fps scene tweens (`tween` / `ctx.tween`).
 *    - READ phase (all getBoundingClientRect) separated from WRITE phase.
 *    - Strict sleep: once all drivers converge (|target-current|<0.0008) AND
 *      activeTweens.size === 0 for >= 150ms, calls cancelAnimationFrame and
 *      stops completely → IDLE_RAF_CALLS_600MS === 0 at rest.
 * 2. Scene lifecycle:
 *      deck   → the active chapter only
 *      scroll → every scene intersecting the viewport (hysteresis)
 * 3. Motion modes: `?motion=full|calm|off` (+ OS reduced-motion ⇒ off),
 *    global pause with `P` key / Whisper Bar button, auto-pause when hidden
 *    or when drawer/dialog is open.
 * 4. Direction-aware WAAPI primitives: `waveCurtain`, `stageMorph`, `chapter-curtain`.
 *    Zero external dependencies; zero rAF inside `js/scenes/`.
 */

import { CHAPTERS } from '../data/chapters.js';

const VALID_MOTION = new Set(['full', 'calm', 'off']);
const RESUME_IDLE_MS = 8000;
const GUIDE_DELAY_MS = 1200;
const IDLE_SLEEP_MS = 150;
const SVG_NS = 'http://www.w3.org/2000/svg';
const WAVE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const MORPH_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const defaultEaseOut = (t) => 1 - Math.pow(1 - t, 3);

export function resolveMotionMode() {
  const p = new URLSearchParams(window.location.search).get('motion');
  return VALID_MOTION.has(p) ? p : 'full';
}

export function createMotionDirector({ store, stageEl }) {
  const html = document.documentElement;
  const registry = new Map(); // sec -> { hooks: [], ctx, cycles: [], guides: [] }
  const playing = new Set();
  const curtainAnims = new Set();
  const scrollDrivers = new Map(); // sec -> driver
  const activeTweens = new Set(); // tween entries
  let sceneIO = null;
  let blockIO = null;
  let started = false;
  let curtainEl = null;
  let curtainTimer = null;
  let deferredPlayTimer = null;

  // Single on-demand choreographer loop state
  let rafId = 0;
  let idleSince = 0;
  let pausedAt = 0;
  let dirtyScroll = false;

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
  function isPinnedActive(state = store.getState()) {
    return state.mode === 'scroll' && window.innerWidth > 860;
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
     On-Demand Single rAF Loop (`ScrollChoreographer`)
     ------------------------------------------------------------------------ */
  function wakeLoop() {
    if (rafId !== 0 || isPaused()) return;
    idleSince = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function sleepLoopNow() {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    idleSince = 0;
  }

  function tick(now) {
    rafId = 0;
    if (isPaused()) return;

    const state = store.getState();
    const pinnedOn = isPinnedActive(state);
    const instant = effectiveMode(state) === 'off';
    let stillMoving = false;

    // 1. READ phase: measure all pinned scroll drivers in one pass
    if (pinnedOn && scrollDrivers.size > 0) {
      const vh = window.innerHeight || 900;
      scrollDrivers.forEach((d) => {
        if (!d.sec.isConnected) return;
        const rect = d.sec.getBoundingClientRect();
        const span = Math.max(1, rect.height - vh);
        d.target = clamp01(-rect.top / span);
      });
    }

    // 2. WRITE phase: update scroll drivers
    if (pinnedOn && scrollDrivers.size > 0) {
      scrollDrivers.forEach((d) => {
        if (!d.sec.isConnected) return;
        if (instant) {
          d.current = d.target;
        } else {
          const diff = d.target - d.current;
          if (Math.abs(diff) < 0.0008) {
            d.current = d.target;
          } else {
            d.current += diff * d.alpha;
            stillMoving = true;
          }
        }
        if (dirtyScroll || d.lastApplied === -1 || Math.abs(d.current - d.lastApplied) >= 0.0004) {
          d.lastApplied = d.current;
          try {
            d.render(d.current);
          } catch (err) {
            console.error(err);
          }
        }
      });
      dirtyScroll = false;
    }

    // 3. WRITE phase: advance active 60fps tweens
    if (activeTweens.size > 0) {
      const list = Array.from(activeTweens);
      for (const tw of list) {
        if (tw.cancelled) {
          activeTweens.delete(tw);
          continue;
        }
        if (tw.start === null) tw.start = now;
        const elapsed = now - tw.start;
        const rawT = tw.duration <= 0 ? 1 : clamp01(elapsed / tw.duration);
        const eased = tw.ease(rawT);
        const val = lerp(tw.from, tw.to, eased);
        try {
          tw.onUpdate?.(val, rawT);
        } catch (err) {
          console.error(err);
        }
        if (rawT >= 1) {
          activeTweens.delete(tw);
          try {
            tw.onDone?.();
          } catch (err) {
            console.error(err);
          }
        } else {
          stillMoving = true;
        }
      }
    }

    // 4. Strict Sleep check — cancel rAF completely after 150ms convergence
    if (stillMoving) {
      idleSince = 0;
      rafId = window.requestAnimationFrame(tick);
    } else if (!instant) {
      if (!idleSince) idleSince = now;
      if (now - idleSince < IDLE_SLEEP_MS) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        idleSince = 0;
        rafId = 0;
      }
    } else {
      idleSince = 0;
      rafId = 0;
    }
  }

  function nudgeScroll({ immediate = false } = {}) {
    dirtyScroll = true;
    const state = store.getState();
    if (!isPinnedActive(state)) return;
    if (immediate || effectiveMode(state) === 'off') {
      const vh = window.innerHeight || 900;
      scrollDrivers.forEach((d) => {
        if (!d.sec.isConnected) return;
        const rect = d.sec.getBoundingClientRect();
        const span = Math.max(1, rect.height - vh);
        d.target = clamp01(-rect.top / span);
        d.current = d.target;
        d.lastApplied = d.current;
        try { d.render(d.current); } catch (err) { console.error(err); }
      });
      dirtyScroll = false;
      return;
    }
    wakeLoop();
  }

  function scrollDrive(sec, renderFn, { alpha = 0.14, initial = 0 } = {}) {
    const driver = {
      sec,
      render: renderFn,
      alpha,
      current: initial,
      target: initial,
      lastApplied: -1,
    };
    scrollDrivers.set(sec, driver);

    const ctrl = {
      getProgress: () => driver.current,
      setProgress(v, immediate = false) {
        const clamped = clamp01(v);
        driver.target = clamped;
        if (immediate || effectiveMode() === 'off') {
          driver.current = clamped;
          driver.lastApplied = clamped;
          try { driver.render(clamped); } catch (err) { console.error(err); }
        } else {
          wakeLoop();
        }
      },
      forceRender() {
        driver.lastApplied = -1;
        nudgeScroll({ immediate: true });
      },
    };
    return ctrl;
  }

  function tween({ from = 0, to = 1, duration = 900, ease = defaultEaseOut, onUpdate, onDone } = {}) {
    const tw = {
      from,
      to,
      duration: Math.max(0, duration),
      ease: typeof ease === 'function' ? ease : defaultEaseOut,
      onUpdate,
      onDone,
      start: null,
      cancelled: false,
      cancel() {
        if (tw.cancelled) return;
        tw.cancelled = true;
        activeTweens.delete(tw);
      },
    };

    if (effectiveMode() === 'off' || tw.duration === 0 || Math.abs(to - from) < 0.0001) {
      try { onUpdate?.(to, 1); } catch (err) { console.error(err); }
      try { onDone?.(); } catch (err) { console.error(err); }
      return tw;
    }

    activeTweens.add(tw);
    wakeLoop();
    return tw;
  }

  /* ------------------------------------------------------------------------
     Context handed to scene onPlay hooks (auto-cleaned on stop)
     ------------------------------------------------------------------------ */
  function createCtx(sec) {
    const laterEntries = new Set();
    const anims = new Set();
    const tweens = new Set();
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
      tween(opts) {
        if (disposed) return { cancel() {} };
        const userDone = opts?.onDone;
        const handle = tween({
          ...opts,
          onDone() {
            tweens.delete(handle);
            userDone?.();
          },
        });
        tweens.add(handle);
        return handle;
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
      animate(el, keyframes, opts) {
        if (!el || typeof el.animate !== 'function') return null;
        return ctx.track(el.animate(keyframes, opts));
      },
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
        Array.from(tweens).forEach((tw) => { try { tw.cancel(); } catch {} });
        tweens.clear();
        Array.from(anims).forEach((a) => { try { a.cancel(); } catch {} });
        anims.clear();
        stopCallbacks.forEach((fn) => { try { fn(); } catch (err) { console.error(err); } });
        stopCallbacks.clear();
      },
    };
    return ctx;
  }

  /* ------------------------------------------------------------------------
     Cinematic WAAPI Primitives: waveCurtain & direction-aware stageMorph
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

    const animTarget = ctx || {
      mode: effectiveMode(),
      animate: (el, kf, o) => (el && el.animate ? el.animate(kf, o) : null),
      untrack: () => {},
    };

    if (animTarget.mode === 'off' || !cEl) {
      if (cEl) cEl.style.transform = 'translate3d(0, -118%, 0)';
      if (wavePrimaryEl) wavePrimaryEl.style.transform = '';
      if (waveSecondaryEl) waveSecondaryEl.style.transform = '';
      onFinish?.();
      return [];
    }

    const aMain = animTarget.animate(
      cEl,
      [
        { transform: 'translate3d(0, -118%, 0)' },
        { transform: 'translate3d(0, 0%, 0)' },
      ],
      { duration, easing, fill: 'both' }
    );
    const aWave1 = wavePrimaryEl
      ? animTarget.animate(
          wavePrimaryEl,
          [
            { transform: 'translate3d(-3.5%, 0, 0) scaleY(1.45)' },
            { transform: 'translate3d(0%, 0, 0) scaleY(0.35)' },
          ],
          { duration, easing, fill: 'both' }
        )
      : null;
    const aWave2 = waveSecondaryEl
      ? animTarget.animate(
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
          animTarget.untrack?.(a);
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
      dir = 1,
    } = opts;

    const sign = dir >= 0 ? 1 : -1;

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

    const mode = ctx ? ctx.mode : effectiveMode();
    if (mode === 'off') {
      curtainOpts?.onFinish?.();
      onSwapContent?.();
      clearInlineStyles();
      return { cancel: clearInlineStyles };
    }

    const transientHandles = new Set();
    const timers = new Set();
    let cancelled = false;

    const runAnim = (el, frames, animOpts) => {
      if (!el || typeof el.animate !== 'function' || cancelled) return null;
      const a = ctx?.animate ? ctx.animate(el, frames, animOpts) : el.animate(frames, animOpts);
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
      ctx?.untrack?.(a);
    };
    const schedule = (fn, ms) => {
      const id = setTimeout(() => {
        timers.delete(id);
        if (!cancelled) fn();
      }, ms);
      timers.add(id);
    };

    p05Stage?.setAttribute('data-p05-transition', 'wiping');

    const aTitleOut = leftTitleEl
      ? runAnim(leftTitleEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-out', fill: 'both' })
      : null;
    const aMetaOut = leftMetaEls.map((el) =>
      el ? runAnim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: 'ease-out', fill: 'both' }) : null
    );
    const aRightBlur = rightPanelEl
      ? runAnim(
          rightPanelEl,
          [
            { filter: 'blur(0px)', opacity: 1, transform: 'translate3d(0, 0, 0)' },
            { filter: 'blur(8px)', opacity: 0.28, transform: 'translate3d(0, 6px, 0)' },
          ],
          { duration: 150, easing: 'ease-out', fill: 'both' }
        )
      : null;

    let waveHandles = [];
    schedule(() => {
      waveHandles = waveCurtain(ctx, curtainOpts);
      waveHandles.forEach((h) => transientHandles.add(h));

      if (outgoingEl) {
        runAnim(
          outgoingEl,
          [
            { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
            { transform: `translate3d(${-sign * 58}%, 0, 0) scale(0.92)`, opacity: 0 },
          ],
          { duration: 420, easing: MORPH_EASE, fill: 'both' }
        );
      }

      if (z3TrackEl) {
        runAnim(
          z3TrackEl,
          [
            { transform: `translate3d(${sign * 34}px, 0, 0)`, opacity: 0.72 },
            { transform: `translate3d(${-sign * 12}px, 0, 0)`, opacity: 1, offset: 0.65 },
            { transform: 'translate3d(0, 0, 0)', opacity: 1 },
          ],
          { duration: 460, easing: WAVE_EASE, fill: 'both' }
        );
      }

      z5Shards.forEach((sh, idx) => {
        if (!sh) return;
        const yArc = idx % 2 === 0 ? -16 : 14;
        runAnim(
          sh,
          [
            { transform: `translate3d(${sign * 130}px, 0, 0) scale(0.9)`, opacity: 0 },
            { transform: `translate3d(0px, ${yArc}px, 0) scale(1.05)`, opacity: 0.72, offset: 0.45 },
            { transform: `translate3d(${-sign * 140}px, 0, 0) scale(0.92)`, opacity: 0 },
          ],
          { duration: 480, delay: idx * 30, easing: WAVE_EASE, fill: 'both' }
        );
      });
    }, 90);

    schedule(() => {
      if (incomingEl) {
        runAnim(
          incomingEl,
          [
            { transform: `translate3d(${sign * 58}%, 0, 0) scale(0.94)`, opacity: 0 },
            { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
          ],
          { duration: 420, easing: MORPH_EASE, fill: 'both' }
        );
      }
    }, 130);

    schedule(() => {
      cancelHandle(aTitleOut);
      if (leftTitleEl) {
        runAnim(
          leftTitleEl,
          [
            { clipPath: 'inset(0 100% 0 0)', opacity: 1 },
            { clipPath: 'inset(0 0 0 0)', opacity: 1 },
          ],
          { duration: 250, easing: WAVE_EASE, fill: 'both' }
        );
      }
    }, 420);

    schedule(() => {
      onSwapContent?.();
      cancelHandle(aRightBlur);
      if (rightPanelEl) {
        runAnim(
          rightPanelEl,
          [
            { filter: 'blur(8px)', opacity: 0.28, transform: 'translate3d(0, 6px, 0)' },
            { filter: 'blur(0px)', opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 300, easing: MORPH_EASE, fill: 'both' }
        );
      }
    }, 440);

    schedule(() => {
      aMetaOut.forEach(cancelHandle);
      leftMetaEls.forEach((el, idx) => {
        if (!el) return;
        runAnim(
          el,
          [
            { opacity: 0, transform: 'translate3d(0, 8px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 240, delay: idx * 50, easing: MORPH_EASE, fill: 'both' }
        );
      });
    }, 470);

    schedule(() => {
      Array.from(transientHandles).forEach(cancelHandle);
      clearInlineStyles();
    }, 760);

    return {
      cancel() {
        if (cancelled) return;
        cancelled = true;
        timers.forEach((id) => clearTimeout(id));
        timers.clear();
        Array.from(transientHandles).forEach(cancelHandle);
        clearInlineStyles();
      },
    };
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
    nudgeScroll({ immediate: effectiveMode() === 'off' });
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
      nudgeScroll({ immediate: true });
    }
  }

  /* ------------------------------------------------------------------------
     Pause / resume propagation
     ------------------------------------------------------------------------ */
  function propagatePause() {
    const paused = isPaused();
    if (paused) {
      cancelChapterCurtain();
      pausedAt = performance.now();
      sleepLoopNow();
    } else if (pausedAt) {
      const delta = Math.max(0, performance.now() - pausedAt);
      pausedAt = 0;
      activeTweens.forEach((tw) => {
        if (tw.start !== null) tw.start += delta;
      });
      if (activeTweens.size > 0 || isPinnedActive()) wakeLoop();
    }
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
    return ch ? (ch.actTitle || ch.sectionTitle) : '';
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
    Array.from(curtainAnims).forEach((a) => { try { a.cancel(); } catch {} });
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
    if (!nextSec || nextSec === prevSec) {
      cancelChapterCurtain();
      return false;
    }
    const parts = nextSec.split(/\s*·\s*/);
    const actNum = parts[0] || nextSec;
    const actLabel = parts[1] || '';

    cancelChapterCurtain();

    const el = ensureCurtain();
    const numEl = el.querySelector('.chapter-curtain__num');
    const labelEl = el.querySelector('.chapter-curtain__label');
    const ruleEl = el.querySelector('.chapter-curtain__rule');
    const wave1 = el.querySelector('.chapter-curtain__wave--primary');
    const wave2 = el.querySelector('.chapter-curtain__wave--secondary');

    numEl.textContent = actNum;
    labelEl.textContent = actLabel;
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
        if (!r) return;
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
        if (!r) return;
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
      refresh() {
        if (!scenePlaying) return;
        const dur = durFor(Number(o.get()) || 0);
        schedule(o.startDelay + dur, dur);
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
     Public: Guide (kept for optional use)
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
    host.setAttribute('data-guide-dismissed', seen || effectiveMode() === 'off' ? 'true' : 'false');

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
     Utility exposed to scenes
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
     Global controls & event wiring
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
    window.addEventListener('scroll', () => {
      if (isPinnedActive()) nudgeScroll();
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (isPinnedActive()) {
        nudgeScroll({ immediate: false });
      }
      registry.forEach((entry) => {
        entry.cycles.forEach((c) => c.refresh?.());
      });
    }, { passive: true });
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
          sceneEls().forEach((s) => { if (s.dataset.chapter !== next.activeChapter) stopScene(s); });
          deferredPlayTimer = setTimeout(() => {
            deferredPlayTimer = null;
            syncPlaying();
          }, 340);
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
    if (isPinnedActive()) nudgeScroll({ immediate: true });
  }

  return {
    start,
    register,
    cycle,
    guide,
    scrollDrive,
    tween,
    nudgeScroll,
    isPinnedActive,
    riseLines,
    svgEl,
    waveCurtain,
    stageMorph,
    cancelChapterCurtain,
    togglePause,
    get mode() { return effectiveMode(); },
    get rafRunning() { return rafId !== 0 || activeTweens.size > 0; },
    isPlaying: (sec) => playing.has(sec),
  };
}
