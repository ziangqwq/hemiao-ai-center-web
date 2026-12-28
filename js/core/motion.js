/**
 * motion.js — V8.0.0 FixedBeatStageDirector (Desktop Zero-Inertia Stepping × Mobile Lock-Free Scroll)
 *
 * Architecture
 * 1. Single on-demand requestAnimationFrame loop:
 *    - Wakes ONLY while active tweens are running.
 *    - Calls cancelAnimationFrame immediately once activeTweens.size === 0
 *      → guarantees IDLE_RAF_CALLS_600MS === 0 at rest.
 * 2. Desktop `deck` mode (default > 860px):
 *    - Root viewport is locked to 100dvh with overflow: hidden (zero native scrollbar, zero OS inertia).
 *    - FixedBeatStageDirector owns wheel (`{ passive: false }`), keyboard & Whisper Prev/Next steps:
 *        • 1 swipe / wheel = strictly 1 beat.
 *        • phase === 'playing': swallows ALL wheel / key / touch events (no queuing, no speeding up).
 *        • phase === 'tail-guard': requires BOTH >= 180ms quiet buffer AND inertia decay
 *          (gap > 120ms silence OR clear new flick wave peak) before returning to 'idle'.
 *        • P05 seamlessly embeds 6 sub-steps (01→06 top→bottom wave 760ms; 06→01 bottom→top 720ms).
 *    - Zero-black-screen iron rule: text / headers / cards are NEVER hidden at p === 0;
 *      only graphic / SVG / data layers animate smoothly from 0 → 1.
 * 3. Mobile `scroll` mode (≤ 860px default) & optional `?mode=scroll`:
 *    - 100% pure native lock-free scroll (ZERO wheel/touchmove preventDefault, ZERO smoothScrollToY).
 *    - IntersectionObserver (threshold: 0.15) triggers graphic beats independently without blocking.
 *    - P05 switches zones locally via dots / model click / pill without hijacking vertical scroll.
 * Zero external dependencies; zero rAF / setInterval inside `js/scenes/`.
 */

const VALID_MOTION = new Set(['full', 'calm', 'off']);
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
  const beats = new Map(); // sec -> beat record
  let beatList = []; // ordered array matching DOM scenes

  let sceneIO = null;
  let scrollBeatIO = null;
  let started = false;

  // Single on-demand rAF loop
  const activeTweens = new Set();
  let rafId = 0;
  let pausedAt = 0;

  // Desktop `deck` FixedBeatStageDirector state machine
  // phase: 'idle' | 'playing' | 'tail-guard'
  let phase = 'idle';
  let activeBeatTween = null;
  let playTimer = null;
  let tailTimer = null;
  let tailStartedAt = 0;
  let tailLastWheelAt = 0;
  let tailLastAbsDelta = 0;
  let wheelAccum = 0;
  let lastAccumAt = 0;

  // Pending deck navigation meta so reverse lands at p=1 & forward plays 0→1
  let pendingDeckEntry = null; // { id, playFresh: boolean, p05Step?: number }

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
  function sceneEls() {
    return Array.from(stageEl.querySelectorAll('.scene'));
  }

  /* ------------------------------------------------------------------------
     Single On-Demand rAF Tween Engine (IDLE_RAF_CALLS_600MS === 0)
     ------------------------------------------------------------------------ */
  function wakeLoop() {
    if (rafId !== 0 || Boolean(store.getState().motionPaused) || document.hidden) return;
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

  function tween({ from = 0, to = 1, duration = 860, ease = easeOutCubic, onUpdate, onDone } = {}) {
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

  /* ------------------------------------------------------------------------
     Beat Registry & Progress Micro-Bar
     ------------------------------------------------------------------------ */
  function showBar(beat, p, visible) {
    if (!beat?.barEl) return;
    beat.barEl.style.transform = `scaleX(${clamp01(p).toFixed(4)})`;
    beat.barEl.style.opacity = visible ? '0.72' : '0';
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
      duration: Number(cfg.duration) || 880,
      steps: Number(cfg.steps) || 1,
      stepDuration: Number(cfg.stepDuration) || 760,
      reverseStepDuration: Number(cfg.reverseStepDuration) || 720,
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

    // Always render initial graphic cleanly; text stays opacity: 1 permanently
    if (effectiveMode() === 'off' || store.getState().mode === 'scroll') {
      setBeatProgress(beat, 1, { show: false });
    } else if (beat.id === store.getState().activeChapter) {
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
     FixedBeatStageDirector State Machine (Desktop `deck` mode ONLY)
     ------------------------------------------------------------------------ */
  function clearStageTimers() {
    clearTimeout(playTimer);
    playTimer = null;
    clearTimeout(tailTimer);
    tailTimer = null;
    activeBeatTween?.cancel?.();
    activeBeatTween = null;
  }

  function releaseLock() {
    clearStageTimers();
    phase = 'idle';
    wheelAccum = 0;
    tailLastWheelAt = 0;
    tailLastAbsDelta = 0;
    hideAllBars();
  }

  function enterTailGuard(minQuietMs = 180) {
    clearTimeout(tailTimer);
    phase = 'tail-guard';
    tailStartedAt = performance.now();
    tailLastWheelAt = 0;
    tailLastAbsDelta = 0;
    tailTimer = setTimeout(() => {
      tailTimer = null;
      phase = 'idle';
      wheelAccum = 0;
      tailLastAbsDelta = 0;
    }, minQuietMs);
  }

  function lockPlayingFor(ms, { minTailMs = 180 } = {}) {
    clearTimeout(playTimer);
    clearTimeout(tailTimer);
    phase = 'playing';
    wheelAccum = 0;
    playTimer = setTimeout(() => {
      playTimer = null;
      enterTailGuard(minTailMs);
    }, Math.max(0, ms));
  }

  function currentBeat() {
    const id = store.getState().activeChapter;
    return beatList.find((b) => b.id === id) || beatList[0];
  }

  function runSubStep(beat, dir) {
    const nextStep = beat.step + dir;
    if (nextStep < 0 || nextStep >= beat.steps) return false;
    const prevStep = beat.step;
    const dur = dir > 0 ? beat.stepDuration : beat.reverseStepDuration;

    clearStageTimers();
    beat.step = nextStep;
    const barP = (nextStep + 1) / beat.steps;
    showBar(beat, barP, true);
    beat.onStep?.(nextStep, prevStep, dir);

    phase = 'playing';
    playTimer = setTimeout(() => {
      playTimer = null;
      showBar(beat, barP, false);
      enterTailGuard(180);
    }, dur);
    return true;
  }

  function stepBeat(dir) {
    const state = store.getState();
    const beat = currentBeat();
    if (!beat) return false;

    if (state.mode !== 'deck') {
      const nextIdx = Math.max(0, Math.min(beatList.length - 1, beat.idx + (dir > 0 ? 1 : -1)));
      if (nextIdx !== beat.idx) jumpToChapter(beatList[nextIdx].id);
      return true;
    }

    if (isPaused(state)) return false;
    if (phase !== 'idle') return false; // Strictly swallow while playing / tail-guard!

    const d = dir > 0 ? 1 : -1;

    // 1. Inside P05 multi-step sub-stage
    if (d > 0 && beat.steps > 1 && beat.step < beat.steps - 1) {
      return runSubStep(beat, +1);
    }
    if (d < 0 && beat.steps > 1 && beat.step > 0) {
      return runSubStep(beat, -1);
    }

    // 2. Scene-to-scene fixed-speed stepping
    const nextIdx = beat.idx + d;
    if (nextIdx < 0 || nextIdx >= beatList.length) return false;

    const targetBeat = beatList[nextIdx];
    const mode = effectiveMode(state);

    // Zero-black-screen rule:
    // • Stepping forward plays the target graphic beat 0→1 at fixed golden duration (P05 enters 01/06).
    // • Stepping backward lands cleanly on previous scene at p=1 (P05 enters 06/06!), brief 320ms lock.
    pendingDeckEntry = d > 0
      ? { id: targetBeat.id, playFresh: mode !== 'off', p05Step: targetBeat.steps > 1 ? 0 : undefined }
      : { id: targetBeat.id, playFresh: false, p05Step: targetBeat.steps > 1 ? targetBeat.steps - 1 : undefined };

    const lockDur = mode === 'off' ? 60 : (d > 0 ? targetBeat.duration : 320);
    lockPlayingFor(lockDur, { minTailMs: 180 });
    store.setState({ activeChapter: targetBeat.id, direction: d });
    return true;
  }

  function jumpToChapter(chapterId) {
    const targetIdx = beatList.findIndex((b) => b.id === chapterId);
    if (targetIdx === -1) return;
    const state = store.getState();
    const curIdx = beatList.findIndex((b) => b.id === state.activeChapter);
    const dir = targetIdx >= curIdx ? 1 : -1;
    const targetBeat = beatList[targetIdx];

    releaseLock();

    if (state.mode === 'deck') {
      pendingDeckEntry = {
        id: chapterId,
        playFresh: effectiveMode(state) !== 'off',
        p05Step: targetBeat.steps > 1 ? 0 : undefined,
      };
      store.setState({ activeChapter: chapterId, direction: dir });
    } else {
      store.setState({ activeChapter: chapterId, direction: dir });
      setBeatProgress(targetBeat, 1, { show: false });
      targetBeat.sec.scrollIntoView({ behavior: 'auto', block: 'start' });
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
      if (leftTitleEl) { leftTitleEl.style.clipPath = ''; leftTitleEl.style.opacity = '1'; }
      leftMetaEls.forEach((el) => { if (el) { el.style.transform = ''; el.style.opacity = '1'; } });
      if (rightPanelEl) {
        rightPanelEl.style.filter = 'none';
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

    // Crisp readability: right panel dips lightly to blur(4px) & opacity >= 0.60 for 140ms only!
    const aRightDip = rightPanelEl
      ? runAnim(
          rightPanelEl,
          [
            { filter: 'blur(0px)', opacity: 1, transform: 'translate3d(0, 0, 0)' },
            { filter: 'blur(4px)', opacity: 0.60, transform: 'translate3d(0, 3px, 0)' },
          ],
          { duration: 140, easing: 'ease-out', fill: 'both' }
        )
      : null;

    const aTitleOut = leftTitleEl
      ? runAnim(leftTitleEl, [{ opacity: 1 }, { opacity: 0.65 }], { duration: 110, easing: 'ease-out', fill: 'both' })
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
    }, 55);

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
    }, 85);

    // Midline swap (200ms) — sharpens right panel cleanly to opacity:1; filter:none by 420ms
    schedule(() => {
      onSwapContent?.();
      cancelHandle(aRightDip);
      if (rightPanelEl) {
        runAnim(
          rightPanelEl,
          [
            { filter: 'blur(4px)', opacity: 0.60, transform: 'translate3d(0, 3px, 0)' },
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
          { duration: 230, easing: WAVE_EASE, fill: 'both' }
        );
      }
      leftMetaEls.forEach((el, idx) => {
        if (!el) return;
        runAnim(
          el,
          [
            { opacity: 0.68, transform: 'translate3d(0, 5px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 200, delay: idx * 30, easing: MORPH_EASE, fill: 'both' }
        );
      });
    }, 200);

    schedule(() => {
      Array.from(transientHandles).forEach(cancelHandle);
      clearInlineStyles();
    }, 680);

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

    const beat = beats.get(sec);
    if (beat && store.getState().mode === 'deck') {
      const meta = pendingDeckEntry && pendingDeckEntry.id === beat.id ? pendingDeckEntry : null;
      if (meta) pendingDeckEntry = null;

      if (beat.steps > 1 && meta && typeof meta.p05Step === 'number') {
        beat.step = meta.p05Step;
        beat.onStepInstant?.(beat.step);
      }

      if (mode === 'off' || (meta && meta.playFresh === false)) {
        setBeatProgress(beat, 1, { show: false });
      } else {
        setBeatProgress(beat, 0, { show: true });
        activeBeatTween = entry.ctx.tween({
          from: 0,
          to: 1,
          duration: beat.duration,
          ease: easeOutCubic,
          onUpdate: (v) => setBeatProgress(beat, v, { show: true }),
          onDone: () => {
            activeBeatTween = null;
            setBeatProgress(beat, 1, { show: false });
          },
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
    scrollBeatIO?.disconnect();
    sceneIO = null;
    scrollBeatIO = null;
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

    // Lock-free graphic beat observer for scroll mode (both mobile & ?mode=scroll)
    scrollBeatIO = new IntersectionObserver((entries) => {
      if (effectiveMode() === 'off' || store.getState().mode !== 'scroll') return;
      entries.forEach((en) => {
        const beat = beats.get(en.target);
        if (!beat) return;
        if (en.isIntersecting) {
          if (beat.progress < 0.85) {
            tween({
              from: beat.progress,
              to: 1,
              duration: beat.duration,
              ease: easeOutCubic,
              onUpdate: (v) => setBeatProgress(beat, v, { show: false }),
            });
          }
        } else if (en.boundingClientRect.top > window.innerHeight + 80) {
          setBeatProgress(beat, 0, { show: false });
        }
      });
    }, { threshold: 0.15 });
    sceneEls().forEach((s) => scrollBeatIO.observe(s));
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
      // Scroll mode: keep all scenes crisp & visible; never block scrolling
      beatList.forEach((b) => setBeatProgress(b, 1, { show: false }));
      setupScrollIO();
    }
  }

  /* ------------------------------------------------------------------------
     Pause / Resume
     ------------------------------------------------------------------------ */
  function propagatePause() {
    const paused = Boolean(store.getState().motionPaused) || document.hidden;
    if (paused) {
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

  /* ------------------------------------------------------------------------
     Public API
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

  function togglePause() {
    store.setState({ motionPaused: !store.getState().motionPaused });
  }

  function onDeckWheel(e) {
    const state = store.getState();
    // Scroll mode (mobile & optional ?mode=scroll): 100% pure native lock-free scroll!
    if (state.mode !== 'deck') return;
    if (isPaused(state)) return;
    const innerScroll = e.target.closest?.('.drawer-panel, [data-allow-scroll]');
    if (innerScroll && innerScroll.scrollHeight > innerScroll.clientHeight) return;

    // Prevent native scroll / browser overscroll bounce completely in deck mode
    e.preventDefault();

    const absY = Math.abs(e.deltaY);
    const absX = Math.abs(e.deltaX);
    const absD = absY >= absX ? absY : absX;
    const rawD = absY >= absX ? e.deltaY : e.deltaX;
    if (absD < 1) return;

    const now = performance.now();

    if (phase === 'playing') {
      // Strictly swallow ALL wheel events during fixed-speed animation
      return;
    }

    if (phase === 'tail-guard') {
      const elapsedTail = now - tailStartedAt;
      const gap = tailLastWheelAt > 0 ? now - tailLastWheelAt : 999;
      const isNewWavePeak = elapsedTail >= 180 && gap > 0 && absD >= 24 && tailLastAbsDelta > 0 && absD > tailLastAbsDelta * 1.65;

      tailLastWheelAt = now;
      tailLastAbsDelta = absD;

      if (isNewWavePeak) {
        clearTimeout(tailTimer);
        tailTimer = null;
        phase = 'idle';
        wheelAccum = 0;
        stepBeat(rawD > 0 ? 1 : -1);
        return;
      }

      // Push silence unlock timer out so trackpad inertia tails never double-trigger
      clearTimeout(tailTimer);
      tailTimer = setTimeout(() => {
        tailTimer = null;
        phase = 'idle';
        wheelAccum = 0;
        tailLastAbsDelta = 0;
      }, Math.max(125, 180 - elapsedTail));
      return;
    }

    // phase === 'idle'
    if (now - lastAccumAt > 160) wheelAccum = 0;
    lastAccumAt = now;
    if (absD >= 16) {
      wheelAccum = 0;
      stepBeat(rawD > 0 ? 1 : -1);
    } else {
      wheelAccum += rawD;
      if (Math.abs(wheelAccum) >= 22) {
        const dir = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        stepBeat(dir);
      }
    }
  }

  function bind() {
    document.querySelectorAll('[data-action="motion"]').forEach((b) => b.addEventListener('click', togglePause));

    // Wheel handler ONLY acts in deck mode; passive:false is a no-op return in scroll mode
    window.addEventListener('wheel', onDeckWheel, { passive: false });

    // Global Pause & Escape unlock
    window.addEventListener('keydown', (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return;
      if (e.key === 'Escape') {
        if (phase === 'tail-guard') releaseLock();
        return;
      }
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
      if (next.drawerOpen && !prev.drawerOpen) {
        releaseLock();
      }
      if (modeChanged || next.motionPaused !== prev.motionPaused) {
        applyHtmlFlags(next);
        propagatePause();
      }
      if (modeChanged || next.mode !== prev.mode) {
        syncPlaying();
        return;
      }
      if (next.mode === 'deck' && next.activeChapter !== prev.activeChapter) {
        // Play the incoming scene cleanly immediately (never wait on an opaque curtain)
        const active = stageEl.querySelector(`.scene[data-chapter="${next.activeChapter}"]`);
        sceneEls().forEach((s) => { if (s !== active) stopScene(s); });
        if (active) playScene(active);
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
    stepBeat,
    jumpToChapter,
    skipCurrentScene,
    releaseLock,
    cycle,
    tween,
    waveCurtain,
    stageMorph,
    togglePause,
    get mode() { return effectiveMode(); },
    get phase() { return phase; },
    getPhase: () => phase,
    getBeatInfo: (id) => {
      const b = beatList.find((x) => x.id === id);
      return b ? { id: b.id, progress: b.progress, step: b.step, steps: b.steps } : null;
    },
    get rafRunning() { return rafId !== 0 || activeTweens.size > 0; },
    isPlaying: (sec) => playing.has(sec),
  };
}
