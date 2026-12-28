/**
 * motion.js — V7.0.0 BidirectionalBeatDirector & Living Motion Engine
 *
 * Architecture
 * 1. Single on-demand requestAnimationFrame loop:
 *    - Wakes ONLY during active tweens (beat forward/reverse, snap scroll, drag).
 *    - Sleeps immediately (cancelAnimationFrame, rafId = 0) once activeTweens === 0
 *      → guarantees IDLE_RAF_CALLS_600MS === 0 at rest.
 * 2. Desktop `scroll` mode (> 860px, motion != off):
 *    - Full-viewport 100svh scenes (NO 180–260svh sticky empty tracks).
 *    - Fixed-speed bidirectional lock-and-play:
 *        Down wheel → snap (220ms) → play beat 0→1 at fixed golden duration
 *                     → 200ms inertia buffer → unlock next scene.
 *        Up wheel   → reverse current beat 1→0 at ~0.65× duration
 *                     → 180ms inertia buffer → snap to previous scene (kept at p=1).
 *    - P05 multi-step wave (6 zones): Down/Up fires locked 760ms bidirectional
 *      liquid wave curtain + crisp dual-subject glide; rapid wheel burst ignored.
 *    - Escape hatches: Index Drawer jump, P05 `跳过本幕 ↓`, Esc key, or native
 *      scrollbar drag release lock immediately.
 * 3. Mobile `scroll` mode (≤ 860px):
 *    - NO scroll locking; IntersectionObserver triggers forward beat play on entry
 *      and resets when scrolled well below viewport.
 * 4. `deck` mode:
 *    - Reuses identical 60fps beats on chapter enter; `P` key pauses/resumes all.
 *    Zero external dependencies; zero rAF / setInterval inside `js/scenes/`.
 */

import { CHAPTERS } from '../data/chapters.js';

const VALID_MOTION = new Set(['full', 'calm', 'off']);
const SVG_NS = 'http://www.w3.org/2000/svg';
const WAVE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const MORPH_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function resolveMotionMode() {
  const p = new URLSearchParams(window.location.search).get('motion');
  return VALID_MOTION.has(p) ? p : 'full';
}

export function createMotionDirector({ store, stageEl }) {
  const html = document.documentElement;
  const registry = new Map(); // sec -> { hooks: [], ctx, cycles: [] }
  const playing = new Set();
  const curtainAnims = new Set();
  const beats = new Map(); // sec -> beat record
  let beatList = []; // ordered array matching DOM scenes

  let sceneIO = null;
  let mobileBeatIO = null;
  let started = false;
  let curtainEl = null;
  let curtainTimer = null;
  let deferredPlayTimer = null;

  // Single on-demand rAF loop
  const activeTweens = new Set();
  let rafId = 0;
  let pausedAt = 0;

  // Bidirectional lock-and-play state machine (desktop scroll mode)
  let phase = 'idle'; // 'idle' | 'snapping' | 'playing' | 'reversing' | 'stepping' | 'cooldown'
  let activeBeatTween = null;
  let activeSnapTween = null;
  let cooldownTimer = null;
  let stepTimer = null;
  let scrollbarDragging = false;

  /* ------------------------------------------------------------------------
     Mode & State Helpers
     ------------------------------------------------------------------------ */
  function effectiveMode(state = store.getState()) {
    if (state.reducedMotion) return 'off';
    return state.motionMode || 'full';
  }
  function isPaused(state = store.getState()) {
    return Boolean(state.motionPaused) || document.hidden || Boolean(state.drawerOpen) || Boolean(state.p07ActiveLab);
  }
  function isBeatLockActive(state = store.getState()) {
    return state.mode === 'scroll' && window.innerWidth > 860 && effectiveMode(state) !== 'off';
  }
  function applyHtmlFlags(state = store.getState()) {
    html.setAttribute('data-motion', effectiveMode(state));
    if (Boolean(state.motionPaused) || document.hidden) html.setAttribute('data-motion-paused', '');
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
    if (!registry.has(sec)) registry.set(sec, { hooks: [], ctx: null, cycles: [] });
    return registry.get(sec);
  }

  /* ------------------------------------------------------------------------
     Single On-Demand rAF Tween Engine (IDLE_RAF_CALLS_600MS === 0)
     ------------------------------------------------------------------------ */
  function wakeLoop() {
    if (rafId !== 0 || (Boolean(store.getState().motionPaused) || document.hidden)) return;
    rafId = window.requestAnimationFrame(tick);
  }
  function sleepLoopNow() {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }
  function tick(now) {
    rafId = 0;
    if (Boolean(store.getState().motionPaused) || document.hidden) return;

    if (activeTweens.size > 0) {
      const snapshot = Array.from(activeTweens);
      for (const tw of snapshot) {
        if (tw.cancelled) {
          activeTweens.delete(tw);
          continue;
        }
        if (tw.start === null) tw.start = now;
        const elapsed = now - tw.start;
        const rawT = tw.duration <= 0 ? 1 : clamp01(elapsed / tw.duration);
        const val = lerp(tw.from, tw.to, tw.ease(rawT));
        try { tw.onUpdate?.(val, rawT); } catch (err) { console.error(err); }
        if (rawT >= 1) {
          activeTweens.delete(tw);
          try { tw.onDone?.(); } catch (err) { console.error(err); }
        }
      }
    }

    if (activeTweens.size > 0) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function tween({ from = 0, to = 1, duration = 900, ease = easeOutCubic, onUpdate, onDone } = {}) {
    const tw = {
      from,
      to,
      duration: Math.max(0, duration),
      ease: typeof ease === 'function' ? ease : easeOutCubic,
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

  function smoothScrollToY(targetY, duration = 220, onDone) {
    activeSnapTween?.cancel?.();
    activeSnapTween = null;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const dest = Math.max(0, Math.min(maxScroll, Math.round(targetY)));
    const startY = window.scrollY;
    if (effectiveMode() === 'off' || duration <= 0 || Math.abs(dest - startY) < 2) {
      window.scrollTo(0, dest);
      onDone?.();
      return;
    }
    activeSnapTween = tween({
      from: startY,
      to: dest,
      duration,
      ease: easeInOutCubic,
      onUpdate: (y) => window.scrollTo(0, Math.round(y)),
      onDone: () => {
        activeSnapTween = null;
        window.scrollTo(0, dest);
        onDone?.();
      },
    });
  }

  /* ------------------------------------------------------------------------
     Beat Registry & Progress Micro-Bar
     ------------------------------------------------------------------------ */
  function showBar(beat, p, visible) {
    if (!beat?.barEl) return;
    beat.barEl.style.transform = `scaleX(${clamp01(p).toFixed(4)})`;
    beat.barEl.style.opacity = visible ? '0.78' : '0';
  }
  function hideAllBars() {
    beatList.forEach((b) => { if (b.barEl) b.barEl.style.opacity = '0'; });
  }
  function setBeatProgress(beat, p, { show = false } = {}) {
    if (!beat) return;
    const clamped = clamp01(p);
    beat.progress = clamped;
    try { beat.render(clamped); } catch (err) { console.error(err); }
    showBar(beat, clamped, show);
  }

  function registerBeat(sec, cfg = {}) {
    const barEl = document.createElement('span');
    barEl.className = 'beat-progress-bar';
    barEl.setAttribute('aria-hidden', 'true');
    sec.appendChild(barEl);

    const beat = {
      sec,
      id: sec.id || sec.dataset.chapter,
      duration: Number(cfg.duration) || 950,
      reverseDur: Math.round((Number(cfg.duration) || 950) * (cfg.reverseScale ?? 0.65)),
      steps: Number(cfg.steps) || 1,
      stepDuration: Number(cfg.stepDuration) || 760,
      render: typeof cfg.render === 'function' ? cfg.render : () => {},
      onStep: cfg.onStep || null,
      onStepInstant: cfg.onStepInstant || null,
      progress: 0,
      step: 0,
      barEl,
      idx: beatList.length,
    };
    beats.set(sec, beat);
    beatList.push(beat);
    sec.dataset.beatReady = 'true';

    if (effectiveMode() === 'off') {
      setBeatProgress(beat, 1, { show: false });
      beat.step = 0;
      beat.onStepInstant?.(0);
    } else if (beat.idx === 0) {
      setBeatProgress(beat, 1, { show: false });
    } else {
      setBeatProgress(beat, 0, { show: false });
    }

    return {
      getProgress: () => beat.progress,
      getStep: () => beat.step,
      setStepExternal(nextStep) {
        if (beat.steps <= 1) return;
        const clamped = Math.max(0, Math.min(beat.steps - 1, nextStep));
        if (clamped === beat.step) return;
        const prev = beat.step;
        const dir = clamped > prev ? 1 : -1;
        beat.step = clamped;
        beat.onStep?.(clamped, prev, dir);
      },
      skip: () => skipCurrentScene(sec),
    };
  }

  /* ------------------------------------------------------------------------
     Bidirectional Lock-and-Play State Machine (Desktop Scroll Mode)
     ------------------------------------------------------------------------ */
  function startCooldown(ms = 180) {
    clearTimeout(cooldownTimer);
    phase = 'cooldown';
    cooldownTimer = setTimeout(() => {
      cooldownTimer = null;
      phase = 'idle';
    }, ms);
  }

  function releaseLock() {
    clearTimeout(cooldownTimer);
    cooldownTimer = null;
    clearTimeout(stepTimer);
    stepTimer = null;
    activeSnapTween?.cancel?.();
    activeSnapTween = null;
    activeBeatTween?.cancel?.();
    activeBeatTween = null;
    phase = 'idle';
    hideAllBars();
  }

  function sceneTargetTop(sec) {
    if (!sec) return 0;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    return Math.max(0, Math.min(maxScroll, sec.offsetTop));
  }

  function findCurrentSceneIdx() {
    if (!beatList.length) return 0;
    const sy = window.scrollY;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < beatList.length; i++) {
      const top = sceneTargetTop(beatList[i].sec);
      const dist = Math.abs(top - sy);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function playBeatForward(idx, { snap = true, cooldownMs = 200 } = {}) {
    const beat = beatList[idx];
    if (!beat) return;
    releaseLock();

    if (beat.steps > 1 && beat.progress < 0.05) {
      beat.step = 0;
      beat.onStepInstant?.(0);
    }

    const startAnim = () => {
      store.setState({ activeChapter: beat.id });
      phase = 'playing';
      const dur = Math.max(180, Math.round(beat.duration * (1 - beat.progress)));
      activeBeatTween = tween({
        from: beat.progress,
        to: 1,
        duration: dur,
        ease: easeOutCubic,
        onUpdate: (v) => setBeatProgress(beat, v, { show: true }),
        onDone: () => {
          activeBeatTween = null;
          setBeatProgress(beat, 1, { show: false });
          startCooldown(cooldownMs);
        },
      });
    };

    const targetY = sceneTargetTop(beat.sec);
    if (snap && Math.abs(window.scrollY - targetY) > 2) {
      phase = 'snapping';
      smoothScrollToY(targetY, 220, startAnim);
    } else {
      if (snap) window.scrollTo(0, targetY);
      startAnim();
    }
  }

  function playBeatReverse(idx, thenScrollPrev = true) {
    const beat = beatList[idx];
    if (!beat) return;
    releaseLock();

    const startRev = () => {
      store.setState({ activeChapter: beat.id });
      phase = 'reversing';
      const dur = Math.max(160, Math.round(beat.reverseDur * beat.progress));
      activeBeatTween = tween({
        from: beat.progress,
        to: 0,
        duration: dur,
        ease: easeInOutCubic,
        onUpdate: (v) => setBeatProgress(beat, v, { show: true }),
        onDone: () => {
          activeBeatTween = null;
          setBeatProgress(beat, 0, { show: false });
          if (thenScrollPrev && idx > 0) {
            clearTimeout(cooldownTimer);
            phase = 'cooldown';
            cooldownTimer = setTimeout(() => {
              cooldownTimer = null;
              const prevBeat = beatList[idx - 1];
              // Ensure previous scene stays crisp at completed state p=1 for immediate reading
              if (prevBeat.progress < 0.99) setBeatProgress(prevBeat, 1, { show: false });
              if (prevBeat.steps > 1 && prevBeat.step !== prevBeat.steps - 1) {
                prevBeat.step = prevBeat.steps - 1;
                prevBeat.onStepInstant?.(prevBeat.step);
              }
              phase = 'snapping';
              smoothScrollToY(sceneTargetTop(prevBeat.sec), 220, () => {
                store.setState({ activeChapter: prevBeat.id });
                startCooldown(140);
              });
            }, 140);
          } else {
            startCooldown(180);
          }
        },
      });
    };

    const targetY = sceneTargetTop(beat.sec);
    if (Math.abs(window.scrollY - targetY) > 4) {
      phase = 'snapping';
      smoothScrollToY(targetY, 180, startRev);
    } else {
      startRev();
    }
  }

  function stepBeat(beat, dir) {
    const nextStep = beat.step + dir;
    if (nextStep < 0 || nextStep >= beat.steps) return;
    releaseLock();

    const prevStep = beat.step;
    const runStep = () => {
      store.setState({ activeChapter: beat.id });
      phase = 'stepping';
      beat.step = nextStep;
      const barP = (nextStep + 1) / beat.steps;
      showBar(beat, barP, true);
      beat.onStep?.(nextStep, prevStep, dir);

      clearTimeout(stepTimer);
      stepTimer = setTimeout(() => {
        stepTimer = null;
        showBar(beat, barP, false);
        startCooldown(180);
      }, beat.stepDuration);
    };

    const targetY = sceneTargetTop(beat.sec);
    if (Math.abs(window.scrollY - targetY) > 4) {
      phase = 'snapping';
      smoothScrollToY(targetY, 160, runStep);
    } else {
      runStep();
    }
  }

  function syncStatesAroundIdx(targetIdx, { targetProgress = 1 } = {}) {
    beatList.forEach((b, i) => {
      if (i < targetIdx) {
        if (b.steps > 1) {
          b.step = b.steps - 1;
          b.onStepInstant?.(b.step);
        }
        setBeatProgress(b, 1, { show: false });
      } else if (i > targetIdx) {
        if (b.steps > 1) {
          b.step = 0;
          b.onStepInstant?.(0);
        }
        setBeatProgress(b, 0, { show: false });
      } else {
        setBeatProgress(b, targetProgress, { show: false });
      }
    });
  }

  function jumpToChapter(chapterId) {
    const targetIdx = beatList.findIndex((b) => b.id === chapterId);
    if (targetIdx === -1) return;
    const beat = beatList[targetIdx];
    const state = store.getState();

    releaseLock();
    store.setState({ activeChapter: chapterId });

    if (state.mode !== 'scroll') return;

    const top = sceneTargetTop(beat.sec);
    if (effectiveMode(state) === 'off') {
      syncStatesAroundIdx(targetIdx, { targetProgress: 1 });
      if (beat.steps > 1) {
        beat.step = 0;
        beat.onStepInstant?.(0);
      }
      window.scrollTo(0, top);
      return;
    }

    // Set upstream p=1, downstream p=0, target starts at 0 and plays forward smoothly
    beatList.forEach((b, i) => {
      if (i < targetIdx) {
        if (b.steps > 1) { b.step = b.steps - 1; b.onStepInstant?.(b.step); }
        setBeatProgress(b, 1, { show: false });
      } else if (i > targetIdx) {
        if (b.steps > 1) { b.step = 0; b.onStepInstant?.(0); }
        setBeatProgress(b, 0, { show: false });
      }
    });

    if (beat.steps > 1) {
      beat.step = 0;
      beat.onStepInstant?.(0);
    }
    window.scrollTo(0, top);
    if (window.innerWidth > 860) {
      setBeatProgress(beat, 0, { show: false });
      playBeatForward(targetIdx, { snap: false, cooldownMs: 180 });
    } else {
      setBeatProgress(beat, 1, { show: false });
    }
  }

  function skipCurrentScene(sec) {
    const beat = beats.get(sec);
    if (!beat) return;
    releaseLock();
    if (beat.steps > 1) {
      beat.step = beat.steps - 1;
      beat.onStepInstant?.(beat.step);
    }
    setBeatProgress(beat, 1, { show: false });
    const nextIdx = beat.idx + 1;
    if (nextIdx < beatList.length) {
      jumpToChapter(beatList[nextIdx].id);
    }
  }

  function triggerScrollDirection(dir) {
    if (!isBeatLockActive() || isPaused() || scrollbarDragging) return;
    if (phase !== 'idle') return; // Absorb wheel burst silently while locked / cooling down

    const cur = findCurrentSceneIdx();
    const beat = beatList[cur];
    if (!beat) return;

    if (dir > 0) {
      if (beat.progress < 0.99) {
        playBeatForward(cur);
      } else if (beat.steps > 1 && beat.step < beat.steps - 1) {
        stepBeat(beat, +1);
      } else if (cur < beatList.length - 1) {
        const nextBeat = beatList[cur + 1];
        if (nextBeat.steps > 1) {
          nextBeat.step = 0;
          nextBeat.onStepInstant?.(0);
        }
        playBeatForward(cur + 1);
      } else {
        // Already at final scene P14: keep cleanly pinned at P14
        const top = sceneTargetTop(beat.sec);
        if (Math.abs(window.scrollY - top) > 2) smoothScrollToY(top, 180);
      }
    } else if (dir < 0) {
      if (beat.steps > 1 && beat.step > 0) {
        stepBeat(beat, -1);
      } else if (cur > 0 && beat.progress > 0.01) {
        playBeatReverse(cur, true);
      } else if (cur > 0) {
        const prevBeat = beatList[cur - 1];
        if (prevBeat.progress < 0.99) setBeatProgress(prevBeat, 1, { show: false });
        if (prevBeat.steps > 1 && prevBeat.step !== prevBeat.steps - 1) {
          prevBeat.step = prevBeat.steps - 1;
          prevBeat.onStepInstant?.(prevBeat.step);
        }
        phase = 'snapping';
        smoothScrollToY(sceneTargetTop(prevBeat.sec), 220, () => {
          store.setState({ activeChapter: prevBeat.id });
          startCooldown(160);
        });
      } else {
        // Stay cleanly on P01 cover
        if (beat.progress < 0.99) setBeatProgress(beat, 1, { show: false });
        if (window.scrollY > 2) smoothScrollToY(0, 180);
      }
    }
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
        const entry = { fn, remaining: Math.max(0, Number(ms) || 0), startedAt: 0, timer: null };
        laterEntries.add(entry);
        if (!paused) scheduleLater(entry);
        return entry;
      },
      cancelLater(entry) {
        if (!entry || !laterEntries.has(entry)) return;
        if (entry.timer !== null) { clearTimeout(entry.timer); entry.timer = null; }
        laterEntries.delete(entry);
      },
      tween(opts) {
        if (disposed) return { cancel() {} };
        const userDone = opts?.onDone;
        const handle = tween({
          ...opts,
          onDone() { tweens.delete(handle); userDone?.(); },
        });
        tweens.add(handle);
        return handle;
      },
      track(anim) {
        if (!anim) return anim;
        anims.add(anim);
        anim.addEventListener?.('cancel', () => anims.delete(anim), { once: true });
        if (paused) { try { anim.pause(); } catch {} }
        return anim;
      },
      untrack(anim) { if (anim) anims.delete(anim); },
      onStop(fn) { if (typeof fn === 'function') stopCallbacks.add(fn); },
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
        laterEntries.forEach((entry) => { if (entry.timer !== null) clearTimeout(entry.timer); });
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
     P05 Bidirectional WAAPI Liquid Wave Curtain & Crisp Stage Morph
     ------------------------------------------------------------------------ */
  function waveCurtain(ctx, opts = {}) {
    const {
      curtainEl: cEl,
      wavePrimaryEl,
      waveSecondaryEl,
      duration = 400,
      easing = WAVE_EASE,
      dir = 1,
      onFinish,
    } = opts;

    const animTarget = ctx || {
      mode: effectiveMode(),
      animate: (el, kf, o) => (el && el.animate ? el.animate(kf, o) : null),
      untrack: () => {},
    };

    if (animTarget.mode === 'off' || !cEl) {
      if (cEl) {
        cEl.classList.remove('is-reverse');
        cEl.style.transform = 'translate3d(0, -118%, 0)';
      }
      if (wavePrimaryEl) wavePrimaryEl.style.transform = '';
      if (waveSecondaryEl) waveSecondaryEl.style.transform = '';
      onFinish?.();
      return [];
    }

    const isRev = dir < 0;
    cEl.classList.toggle('is-reverse', isRev);
    const startY = isRev ? '118%' : '-118%';

    const aMain = animTarget.animate(
      cEl,
      [
        { transform: `translate3d(0, ${startY}, 0)` },
        { transform: 'translate3d(0, 0%, 0)' },
      ],
      { duration, easing, fill: 'both' }
    );
    const aWave1 = wavePrimaryEl
      ? animTarget.animate(
          wavePrimaryEl,
          [
            { transform: `translate3d(${isRev ? '3%' : '-3%'}, 0, 0) scaleY(1.38)` },
            { transform: 'translate3d(0%, 0, 0) scaleY(0.32)' },
          ],
          { duration, easing, fill: 'both' }
        )
      : null;
    const aWave2 = waveSecondaryEl
      ? animTarget.animate(
          waveSecondaryEl,
          [
            { transform: `translate3d(${isRev ? '-3%' : '3%'}, 0, 0) scaleY(1.28)` },
            { transform: 'translate3d(0%, 0, 0) scaleY(0.32)' },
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
        cEl.classList.remove('is-reverse');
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
      if (outgoingEl) { outgoingEl.style.transform = ''; outgoingEl.style.opacity = ''; }
      if (incomingEl) { incomingEl.style.transform = ''; incomingEl.style.opacity = ''; }
      if (z3TrackEl) { z3TrackEl.style.transform = ''; z3TrackEl.style.opacity = ''; }
      z5Shards.forEach((sh) => { if (sh) { sh.style.transform = ''; sh.style.opacity = ''; } });
      if (leftTitleEl) { leftTitleEl.style.clipPath = ''; leftTitleEl.style.opacity = ''; }
      leftMetaEls.forEach((el) => { if (el) { el.style.transform = ''; el.style.opacity = ''; } });
      if (rightPanelEl) {
        rightPanelEl.style.filter = '';
        rightPanelEl.style.opacity = '1';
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
      const id = setTimeout(() => { timers.delete(id); if (!cancelled) fn(); }, ms);
      timers.add(id);
    };

    p05Stage?.setAttribute('data-p05-transition', 'wiping');

    // Crisp readability: right panel dips lightly to blur(4px) & opacity 0.55 for 140ms only!
    const aRightDip = rightPanelEl
      ? runAnim(
          rightPanelEl,
          [
            { filter: 'blur(0px)', opacity: 1, transform: 'translate3d(0, 0, 0)' },
            { filter: 'blur(4px)', opacity: 0.55, transform: 'translate3d(0, 4px, 0)' },
          ],
          { duration: 140, easing: 'ease-out', fill: 'both' }
        )
      : null;

    const aTitleOut = leftTitleEl
      ? runAnim(leftTitleEl, [{ opacity: 1 }, { opacity: 0.45 }], { duration: 120, easing: 'ease-out', fill: 'both' })
      : null;

    schedule(() => {
      const wHandles = waveCurtain(ctx, { ...curtainOpts, dir, duration: 400 });
      wHandles.forEach((h) => transientHandles.add(h));

      if (outgoingEl) {
        runAnim(
          outgoingEl,
          [
            { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
            { transform: `translate3d(${-sign * 54}%, 0, 0) scale(0.93)`, opacity: 0 },
          ],
          { duration: 400, easing: MORPH_EASE, fill: 'both' }
        );
      }
      if (z3TrackEl) {
        runAnim(
          z3TrackEl,
          [
            { transform: `translate3d(${sign * 28}px, 0, 0)`, opacity: 0.8 },
            { transform: `translate3d(${-sign * 10}px, 0, 0)`, opacity: 1, offset: 0.65 },
            { transform: 'translate3d(0, 0, 0)', opacity: 1 },
          ],
          { duration: 420, easing: WAVE_EASE, fill: 'both' }
        );
      }
      z5Shards.forEach((sh, idx) => {
        if (!sh) return;
        const yArc = idx % 2 === 0 ? -14 : 12;
        runAnim(
          sh,
          [
            { transform: `translate3d(${sign * 115}px, 0, 0) scale(0.92)`, opacity: 0 },
            { transform: `translate3d(0px, ${yArc}px, 0) scale(1.04)`, opacity: 0.65, offset: 0.45 },
            { transform: `translate3d(${-sign * 125}px, 0, 0) scale(0.92)`, opacity: 0 },
          ],
          { duration: 440, delay: idx * 24, easing: WAVE_EASE, fill: 'both' }
        );
      });
    }, 60);

    schedule(() => {
      if (incomingEl) {
        runAnim(
          incomingEl,
          [
            { transform: `translate3d(${sign * 54}%, 0, 0) scale(0.95)`, opacity: 0 },
            { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
          ],
          { duration: 400, easing: MORPH_EASE, fill: 'both' }
        );
      }
    }, 90);

    // Midline swap (220ms) — sharpens right panel immediately back to crisp opacity:1; filter:none
    schedule(() => {
      onSwapContent?.();
      cancelHandle(aRightDip);
      if (rightPanelEl) {
        runAnim(
          rightPanelEl,
          [
            { filter: 'blur(4px)', opacity: 0.55, transform: 'translate3d(0, 4px, 0)' },
            { filter: 'blur(0px)', opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 220, easing: MORPH_EASE, fill: 'both' }
        );
      }
      cancelHandle(aTitleOut);
      if (leftTitleEl) {
        runAnim(
          leftTitleEl,
          [
            { clipPath: 'inset(0 100% 0 0)', opacity: 1 },
            { clipPath: 'inset(0 0 0 0)', opacity: 1 },
          ],
          { duration: 240, easing: WAVE_EASE, fill: 'both' }
        );
      }
      leftMetaEls.forEach((el, idx) => {
        if (!el) return;
        runAnim(
          el,
          [
            { opacity: 0.4, transform: 'translate3d(0, 6px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 220, delay: idx * 35, easing: MORPH_EASE, fill: 'both' }
        );
      });
    }, 220);

    schedule(() => {
      Array.from(transientHandles).forEach(cancelHandle);
      clearInlineStyles();
    }, 720);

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
     Scene Lifecycle (deck / scroll)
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
    sec.querySelectorAll('[data-m]').forEach((b) => setBlockFlags(b, true, loop));
    const entry = entryFor(sec);
    entry.ctx?._dispose();
    entry.ctx = createCtx(sec);
    if (mode !== 'off') {
      entry.hooks.forEach((h) => { try { h.onPlay?.(entry.ctx); } catch (err) { console.error(err); } });
    }
    entry.cycles.forEach((c) => c._onScenePlay());

    // In deck mode, automatically play the scene's beat 0->1
    const beat = beats.get(sec);
    if (beat && store.getState().mode === 'deck') {
      if (beat.steps > 1) {
        beat.step = 0;
        beat.onStepInstant?.(0);
      }
      if (mode === 'off') {
        setBeatProgress(beat, 1, { show: false });
      } else {
        setBeatProgress(beat, 0, { show: false });
        entry.ctx.tween({
          from: 0,
          to: 1,
          duration: beat.duration,
          ease: easeOutCubic,
          onUpdate: (v) => setBeatProgress(beat, v, { show: false }),
        });
      }
    }
  }

  function stopScene(sec) {
    if (!playing.has(sec)) return;
    playing.delete(sec);
    setBlockFlags(sec, false);
    sec.querySelectorAll('[data-m]').forEach((b) => setBlockFlags(b, false));
    const entry = entryFor(sec);
    entry.hooks.forEach((h) => { try { h.onStop?.(); } catch (err) { console.error(err); } });
    entry.ctx?._dispose();
    entry.ctx = null;
    entry.cycles.forEach((c) => c._onSceneStop());
  }

  function disconnectIO() {
    sceneIO?.disconnect();
    mobileBeatIO?.disconnect();
    sceneIO = null;
    mobileBeatIO = null;
  }

  function setupScrollIO() {
    disconnectIO();
    sceneIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) playScene(en.target);
        else stopScene(en.target);
      });
    }, { threshold: 0 });
    sceneEls().forEach((s) => sceneIO.observe(s));

    // Mobile non-locking beat playback observer
    mobileBeatIO = new IntersectionObserver((entries) => {
      if (window.innerWidth > 860 || effectiveMode() === 'off' || store.getState().mode !== 'scroll') return;
      entries.forEach((en) => {
        const beat = beats.get(en.target);
        if (!beat) return;
        if (en.isIntersecting) {
          if (beat.progress < 0.5) {
            tween({
              from: beat.progress,
              to: 1,
              duration: beat.duration,
              ease: easeOutCubic,
              onUpdate: (v) => setBeatProgress(beat, v, { show: false }),
            });
          }
        } else if (en.boundingClientRect.top > window.innerHeight + 60) {
          // Reset cleanly when scrolled back above this section so re-entry replays
          setBeatProgress(beat, 0, { show: false });
        }
      });
    }, { threshold: 0.16 });
    sceneEls().forEach((s) => mobileBeatIO.observe(s));
  }

  function sceneEls() {
    return Array.from(stageEl.querySelectorAll('.scene'));
  }

  function syncPlaying() {
    const state = store.getState();
    releaseLock();
    if (state.mode === 'deck') {
      disconnectIO();
      const active = stageEl.querySelector(`.scene[data-chapter="${state.activeChapter}"]`);
      sceneEls().forEach((s) => { if (s !== active) stopScene(s); });
      if (active) playScene(active);
    } else {
      sceneEls().forEach((s) => stopScene(s));
      setupScrollIO();
      if (effectiveMode(state) === 'off') {
        beatList.forEach((b) => setBeatProgress(b, 1, { show: false }));
      } else {
        const idx = Math.max(0, beatList.findIndex((b) => b.id === state.activeChapter));
        syncStatesAroundIdx(idx, { targetProgress: 1 });
      }
    }
  }

  /* ------------------------------------------------------------------------
     Pause / Resume & Chapter Curtain (Deck Mode)
     ------------------------------------------------------------------------ */
  function propagatePause() {
    const paused = Boolean(store.getState().motionPaused) || document.hidden;
    if (paused) {
      cancelChapterCurtain();
      pausedAt = performance.now();
      sleepLoopNow();
    } else if (pausedAt) {
      const delta = Math.max(0, performance.now() - pausedAt);
      pausedAt = 0;
      activeTweens.forEach((tw) => { if (tw.start !== null) tw.start += delta; });
      if (activeTweens.size > 0) wakeLoop();
    }
    registry.forEach((entry) => {
      if (paused) entry.ctx?._pause();
      else entry.ctx?._resume();
      entry.cycles.forEach((c) => c._onPauseChange(paused));
    });
  }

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
    cancelChapterCurtain();

    const el = ensureCurtain();
    const numEl = el.querySelector('.chapter-curtain__num');
    const labelEl = el.querySelector('.chapter-curtain__label');
    const ruleEl = el.querySelector('.chapter-curtain__rule');
    numEl.textContent = parts[0] || nextSec;
    labelEl.textContent = parts[1] || '';
    el.setAttribute('data-show', '');

    if (typeof el.animate === 'function') {
      curtainAnims.add(el.animate([
        { transform: 'translate3d(0, -114%, 0)', opacity: 1, offset: 0 },
        { transform: 'translate3d(0, 0%, 0)', opacity: 1, offset: 0.63 },
        { transform: 'translate3d(0, 0%, 0)', opacity: 1, offset: 0.72 },
        { transform: 'translate3d(0, -8%, 0)', opacity: 0, offset: 1 },
      ], { duration: 560, easing: WAVE_EASE, fill: 'both' }));
      curtainAnims.add(numEl.animate([{ opacity: 0, transform: 'translate3d(0, 18px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 40, easing: MORPH_EASE, fill: 'both' }));
      curtainAnims.add(labelEl.animate([{ opacity: 0, transform: 'translate3d(0, 14px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 80, easing: MORPH_EASE, fill: 'both' }));
      curtainAnims.add(ruleEl.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 320, delay: 100, easing: MORPH_EASE, fill: 'both' }));
    }
    curtainTimer = setTimeout(() => {
      curtainTimer = null;
      Array.from(curtainAnims).forEach((a) => { try { a.cancel(); } catch {} });
      curtainAnims.clear();
      el.removeAttribute('data-show');
    }, 580);
    return true;
  }

  /* ------------------------------------------------------------------------
     Public API: register / cycle / riseLines / togglePause
     ------------------------------------------------------------------------ */
  function register(sec, hooks) {
    entryFor(sec).hooks.push(hooks);
    if (started && playing.has(sec) && effectiveMode() !== 'off') {
      try { hooks.onPlay?.(entryFor(sec).ctx); } catch (err) { console.error(err); }
    }
  }

  function cycle(sec, opts) {
    const o = { interval: 3800, startDelay: 1400, roots: [], enabled: () => true, ...opts };
    let timer = null;
    let scenePlaying = false;
    const canRun = () => scenePlaying && !Boolean(store.getState().motionPaused) && !document.hidden && effectiveMode() === 'full' && o.enabled();
    const clear = () => { clearTimeout(timer); timer = null; };
    const schedule = (delay) => {
      clear();
      if (!canRun()) return;
      timer = setTimeout(() => {
        timer = null;
        if (!canRun()) return;
        const next = ((Number(o.get()) || 0) + 1) % o.count;
        o.set(next);
        schedule(o.interval);
      }, delay);
    };
    const ctrl = {
      _onScenePlay() { scenePlaying = true; schedule(o.startDelay + o.interval); },
      _onSceneStop() { scenePlaying = false; clear(); },
      _onPauseChange(paused) { if (!scenePlaying) return; if (paused) clear(); else schedule(o.interval); },
      get running() { return Boolean(timer); },
    };
    entryFor(sec).cycles.push(ctrl);
    if (started && playing.has(sec)) ctrl._onScenePlay();
    return ctrl;
  }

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

  function togglePause() {
    cancelChapterCurtain();
    store.setState({ motionPaused: !store.getState().motionPaused });
  }

  function bind() {
    document.querySelectorAll('[data-action="motion"]').forEach((b) => b.addEventListener('click', togglePause));

    // Bidirectional wheel interception (desktop scroll mode only)
    window.addEventListener('wheel', (e) => {
      if (!isBeatLockActive() || isPaused() || scrollbarDragging) return;
      if (e.target.closest?.('.drawer-panel, [data-allow-scroll]')) return;
      if (Math.abs(e.deltaY) < 4) return;
      e.preventDefault();
      triggerScrollDirection(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });

    // Keyboard interception for bidirectional scroll & instant Esc unlock
    window.addEventListener('keydown', (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return;
      if (e.key === 'Escape') {
        releaseLock();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.key === 'p' || e.key === 'P') && !store.getState().p07ActiveLab) {
        e.preventDefault();
        togglePause();
        return;
      }
      if (!isBeatLockActive() || isPaused()) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A')) {
        e.preventDefault();
        triggerScrollDirection(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        triggerScrollDirection(-1);
      }
    });

    // Native scrollbar drag escape hatch
    window.addEventListener('pointerdown', (e) => {
      if (e.clientX >= window.innerWidth - 18) {
        scrollbarDragging = true;
        releaseLock();
      }
    }, { passive: true });
    window.addEventListener('pointerup', () => {
      if (!scrollbarDragging) return;
      scrollbarDragging = false;
      if (isBeatLockActive()) {
        const idx = findCurrentSceneIdx();
        syncStatesAroundIdx(idx, { targetProgress: 1 });
        store.setState({ activeChapter: beatList[idx].id });
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (store.getState().mode === 'scroll' && window.innerWidth <= 860) {
        releaseLock();
        beatList.forEach((b) => setBeatProgress(b, 1, { show: false }));
      }
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelChapterCurtain();
      applyHtmlFlags();
      propagatePause();
    });

    store.subscribe((next, prev) => {
      const modeChanged = effectiveMode(next) !== effectiveMode(prev);
      if (next.drawerOpen && !prev.drawerOpen) {
        cancelChapterCurtain();
        releaseLock();
      }
      if (modeChanged || next.motionPaused !== prev.motionPaused) {
        applyHtmlFlags(next);
        propagatePause();
      }
      if (modeChanged || next.mode !== prev.mode) {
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
          deferredPlayTimer = setTimeout(() => { deferredPlayTimer = null; syncPlaying(); }, 340);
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
    registerBeat,
    jumpToChapter,
    skipCurrentScene,
    releaseLock,
    cycle,
    tween,
    riseLines,
    waveCurtain,
    stageMorph,
    cancelChapterCurtain,
    togglePause,
    get mode() { return effectiveMode(); },
    get phase() { return phase; },
    getBeatInfo: (id) => {
      const b = beatList.find((x) => x.id === id);
      return b ? { id: b.id, progress: b.progress, step: b.step, steps: b.steps } : null;
    },
    get rafRunning() { return rafId !== 0 || activeTweens.size > 0; },
    isPlaying: (sec) => playing.has(sec),
  };
}
