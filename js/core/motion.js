/**
 * motion.js — V9.0.0 AtomicStageDirector (Zero-Lag 6-Step Atomic Vertical Stage)
 *
 * Architecture
 * 1. Single on-demand requestAnimationFrame loop:
 *    - Wakes ONLY while active tweens are running.
 *    - Calls cancelAnimationFrame immediately once activeTweens.size === 0
 *      → guarantees IDLE_RAF_CALLS_600MS === 0 at rest.
 * 2. Desktop `deck` mode (default > 860px):
 *    - Root viewport locked to 100dvh, overflow: hidden (`scrollHeight === innerHeight`).
 *    - 14 scenes stacked vertically inside `.stage-track` sliding via single GPU property:
 *        `transform: translate3d(0, calc(var(--stage-index) * -100dvh), 0)`
 *    - Monotonic `epoch` guard cancels stale rAF / timers / WAAPI callbacks on interrupt.
 *    - Strict 6-step atomic flow:
 *        1. PREPARE   — reset target graphic layer to progress=0 (text ALWAYS opacity: 1!)
 *        2. SLIDING   — 380ms cubic-bezier(0.22, 1, 0.36, 1) vertical GPU slide
 *        3. SETTLED   — 100ms hold at rest showing title + 0% initial graphic
 *        4. ANIMATING — fixed-speed 0→1 play (800–1050ms fwd / ~0.8x rev) + Dynamic Island runway
 *        5. UNLOCK    — 0ms fixed delay! Returns to IDLE on the EXACT frame progress reaches 1,
 *                       triggering non-blocking Whisper Dock rebound & hairline unlock pulse.
 *                       Non-extending <= 70ms trackpad residual-wave filter ONLY ignores
 *                       strictly decaying same-direction micro-events (<45ms gap, <18 |deltaY|).
 *        6. IDLE      — immediately ready for next input.
 *    - Whisper Dock Dynamic Island runway (`.whisper-island-shell`):
 *        • Forward: mineral-cyan clockwise SVG stroke (1 → 0) & liquid fill scaleX (0 → 1)
 *        • Reverse: warm-amber counter-clockwise retract (0 → 1) & liquid fill scaleX (1 → 0)
 *    - Self-healing: visibilitychange / blur / resize / Esc / drawer / dialog + 2200ms watchdog.
 * 3. Mobile `scroll` mode (≤ 860px default) & optional `?mode=scroll`:
 *    - 100% pure native lock-free scroll (ZERO wheel/touchmove preventDefault).
 *    - Offscreen beats start at progress=0 (text opacity: 1); IntersectionObserver (0.30)
 *      plays each beat independently from 0 → 1 on entry and resets when scrolled far out.
 * Zero external dependencies; zero rAF / setInterval inside `js/scenes/`.
 */

const VALID_MOTION = new Set(['full', 'calm', 'off']);
const WAVE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const MORPH_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const SLIDE_MS = 380;
const SETTLE_MS = 100;
const WATCHDOG_MS = 2200;
const TAIL_HARD_CAP_MS = 70;
const TAIL_GAP_MS = 45;
const TAIL_MAX_DELTA = 18;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

/* ==========================================================================
   V10.0.0 Five Native Organic Architectural Motion Primitives (Zero Deps)
   All strictly deterministic functions of progress p ∈ [0, 1].
   ========================================================================== */
export function subProgress(p, start, end) {
  return clamp01((p - start) / Math.max(0.0001, end - start));
}

export function easeSpring(t, overshoot = 0.04) {
  const x = clamp01(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // Critically-underdamped architectural settle: strictly 2–5% overshoot
  const amp = Math.max(0.005, Math.min(0.08, overshoot));
  const c1 = amp * 28;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function parseColor(input) {
  if (!input) return [0, 0, 0, 1];
  const s = String(input).trim();
  if (s.startsWith('#')) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
        1,
      ];
    }
    if (hex.length >= 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
        hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1,
      ];
    }
  }
  const m = s.match(/rgba?\(([^)]+)\)/i);
  if (m) {
    const parts = m[1].split(',').map((v) => parseFloat(v.trim()));
    return [parts[0] || 0, parts[1] || 0, parts[2] || 0, parts.length > 3 ? parts[3] : 1];
  }
  return [59, 184, 195, 1];
}

export function lerpColor(colorA, colorB, t) {
  const k = clamp01(t);
  const a = parseColor(colorA);
  const b = parseColor(colorB);
  const r = Math.round(lerp(a[0], b[0], k));
  const g = Math.round(lerp(a[1], b[1], k));
  const bl = Math.round(lerp(a[2], b[2], k));
  const al = lerp(a[3], b[3], k);
  return al >= 0.999 ? `rgb(${r}, ${g}, ${bl})` : `rgba(${r}, ${g}, ${bl}, ${al.toFixed(3)})`;
}

export function resolveThemeColor(varName, fallback = '#3BB8C3') {
  try {
    const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    return val || fallback;
  } catch {
    return fallback;
  }
}

export function setGradientSweep(gradEl, p, { type = 'beam', tail = 0.24, tip = 0.06, maxR = 85 } = {}) {
  if (!gradEl) return;
  const stops = gradEl.querySelectorAll('stop');
  const k = clamp01(p);
  if (type === 'radial') {
    gradEl.setAttribute('r', `${(k * maxR).toFixed(2)}%`);
    if (stops[0]) stops[0].setAttribute('stop-opacity', (k <= 0.01 ? 0 : Math.min(1, k * 1.4) * 0.28).toFixed(3));
    if (stops[1]) stops[1].setAttribute('stop-opacity', '0');
    return;
  }
  // Linear beam / progress sweep: hides leading tip at p <= 0.01 to avoid stray specks
  if (k <= 0.01) {
    stops.forEach((st) => st.setAttribute('stop-opacity', '0'));
    return;
  }
  if (stops.length >= 3) {
    const s0 = clamp01(k - tail);
    const s1 = clamp01(k - tip);
    const s2 = k;
    stops[0].setAttribute('offset', s0.toFixed(3));
    stops[1].setAttribute('offset', s1.toFixed(3));
    stops[2].setAttribute('offset', s2.toFixed(3));
    if (stops[3]) stops[3].setAttribute('offset', clamp01(k + 0.01).toFixed(3));
    const fadeOut = k >= 0.995 ? 0 : 1;
    stops[0].setAttribute('stop-opacity', type === 'fill' ? '0.92' : '0.18');
    stops[1].setAttribute('stop-opacity', type === 'fill' ? '1' : String(fadeOut));
    stops[2].setAttribute('stop-opacity', type === 'fill' ? '0.92' : String(fadeOut));
    if (stops[3]) stops[3].setAttribute('stop-opacity', '0');
  } else if (stops.length === 2) {
    stops[0].setAttribute('offset', clamp01(k - tail).toFixed(3));
    stops[1].setAttribute('offset', k.toFixed(3));
    stops[0].setAttribute('stop-opacity', '1');
    stops[1].setAttribute('stop-opacity', k >= 0.995 ? '1' : '0');
  }
}

export function lerpPathPoints(segA, segB, t) {
  const k = clamp01(t);
  const len = Math.min(segA.length, segB.length);
  const out = [];
  for (let i = 0; i < len; i++) {
    const a = segA[i];
    const b = segB[i];
    if (a[0] === 'Z') {
      out.push('Z');
      continue;
    }
    const nums = [];
    for (let j = 1; j < a.length; j++) {
      nums.push(lerp(a[j], b[j], k).toFixed(2));
    }
    out.push(`${a[0]}${nums.join(',')}`);
  }
  return out.join(' ');
}

export function applyGlint(el, p, win = [0.72, 0.98]) {
  if (!el) return;
  const k = subProgress(p, win[0], win[1]);
  const op = k <= 0.001 || k >= 0.999 ? '0' : Math.sin(k * Math.PI).toFixed(3);
  const tf = k <= 0.001
    ? 'translate3d(-125%, 0px, 0px)'
    : k >= 0.999
      ? 'translate3d(125%, 0px, 0px)'
      : `translate3d(${lerp(-125, 125, k).toFixed(2)}%, 0px, 0px)`;
  if (el._glintLastOp !== op) {
    el._glintLastOp = op;
    el.style.opacity = op;
  }
  if (el._glintLastTf !== tf) {
    el._glintLastTf = tf;
    el.style.transform = tf;
  }
}

export function applyWatermarkDrift(wmEl, p, { dx = 0, dy = 0, scaleFrom = 1.032, opacityVar = '--wm-opacity', fadeEnd = 0.55 } = {}) {
  if (!wmEl) return;
  const k = clamp01(p);
  const op = `calc(var(${opacityVar}) * ${subProgress(k, 0, fadeEnd).toFixed(3)})`;
  if (wmEl._wmLastOp !== op) {
    wmEl._wmLastOp = op;
    wmEl.style.opacity = op;
  }
  let tf;
  if (k >= 0.999) {
    tf = 'translate3d(0px, 0px, 0px) scale(1)';
  } else {
    const e = easeOutCubic(k);
    const tx = lerp(dx, 0, e);
    const ty = lerp(dy, 0, e);
    const sc = lerp(scaleFrom, 1, e);
    tf = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0px) scale(${sc.toFixed(4)})`;
  }
  if (wmEl._wmLastTf !== tf) {
    wmEl._wmLastTf = tf;
    wmEl.style.transform = tf;
  }
}

/* ==========================================================================
   V11.0.0 Kinetic Exhibition Installation Primitives (Zero Deps)
   ========================================================================== */
export function easeGravity(t) {
  const x = clamp01(t);
  return x * x * (0.2 + 0.8 * x);
}

export function easeSnapClick(t) {
  const x = clamp01(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x < 0.72) {
    return 1.035 * (1 - Math.pow(1 - x / 0.72, 3));
  }
  return 1.035 - 0.035 * (1 - Math.pow(1 - (x - 0.72) / 0.28, 2));
}

export function gaussianWave(x, center, sigma = 1) {
  const d = (x - center) / Math.max(0.0001, sigma);
  return Math.exp(-0.5 * d * d);
}

export function lineToRingCoords(i, total, p, cx = 160, cy = 160, r = 118, lineSpan = 236) {
  const k = clamp01(p);
  const u = total > 1 ? i / (total - 1) - 0.5 : 0;
  const spanRatio = total > 1 ? (total - 1) / total : 1;
  if (k < 0.002) {
    return { x: cx + u * lineSpan, y: cy - r, angleDeg: 0 };
  }
  const halfAngle = k * Math.PI * spanRatio;
  const arcLen = lerp(lineSpan, 2 * Math.PI * r * spanRatio, k);
  const R = arcLen / (2 * halfAngle);
  const phi = 2 * halfAngle * u;
  return {
    x: cx + R * Math.sin(phi),
    y: cy - r + R - R * Math.cos(phi),
    angleDeg: (phi * 180) / Math.PI,
  };
}

export function resolveMotionMode() {
  const p = new URLSearchParams(window.location.search).get('motion');
  return VALID_MOTION.has(p) ? p : 'full';
}

export function createMotionDirector({ store, stageEl, trackEl, preferredDesktopMode = 'deck' }) {
  const html = document.documentElement;
  const resolvedTrack = trackEl || stageEl.querySelector('[data-stage-track]') || stageEl;
  let desktopModePref = preferredDesktopMode === 'scroll' ? 'scroll' : 'deck';

  const registry = new Map(); // sec -> { hooks: [], ctx, cycles: [] }
  const playing = new Set();
  const beats = new Map(); // sec -> beat record
  let beatList = []; // ordered array matching DOM scenes

  let sceneIO = null;
  let scrollBeatIO = null;
  const scrollTweens = new Map(); // beat -> active scroll tween
  let scrollInitialTimer = null;
  let started = false;

  // Single on-demand rAF loop
  const activeTweens = new Set();
  let rafId = 0;
  let pausedAt = 0;

  // AtomicStageDirector state machine (deck mode)
  // phase: 'IDLE' | 'PREPARE' | 'SLIDING' | 'SETTLED' | 'ANIMATING'
  let phase = 'IDLE';
  let epoch = 0;
  let activeBeatTween = null;
  let stageTimer = null;      // pausable timer for SLIDING / SETTLED
  let watchdogTimer = null;   // pausable 2200ms safety watchdog
  let cancelActiveMorph = null; // optional P05 morph cleanup callback

  // Non-extending <= 70ms trackpad inertia tail filter telemetry
  let unlockAt = 0;
  let unlockDir = 0;
  let tailLastWheelAt = 0;
  let tailLastAbsDelta = 0;
  let lastWheelEventAt = 0;
  let lastWheelAbsDelta = 0;
  let lastWheelDir = 0;
  let wheelAccum = 0;
  let lastAccumAt = 0;

  // Track whether we are mutating store.activeChapter inside AtomicStageDirector
  let directorOwnsChapterUpdate = false;

  /* ------------------------------------------------------------------------
     Mode & State Helpers
     ------------------------------------------------------------------------ */
  function effectiveMode(state = store.getState()) {
    if (state.reducedMotion) return 'off';
    return state.motionMode || 'full';
  }
  function isOverlayOpen(state = store.getState()) {
    return Boolean(state.drawerOpen) || Boolean(state.p07ActiveLab);
  }
  function isPaused(state = store.getState()) {
    return Boolean(state.motionPaused) || document.hidden || isOverlayOpen(state);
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
    return Array.from(resolvedTrack.querySelectorAll('.scene'));
  }
  function currentBeat() {
    const id = store.getState().activeChapter;
    return beatList.find((b) => b.id === id) || beatList[0];
  }
  function snapTrackToIndex(idx) {
    resolvedTrack.classList.add('is-instant');
    resolvedTrack.style.setProperty('--stage-index', String(idx));
    void resolvedTrack.offsetHeight;
    resolvedTrack.classList.remove('is-instant');
  }

  /* ------------------------------------------------------------------------
     Pausable Stage & Watchdog Timers
     ------------------------------------------------------------------------ */
  function createPausableTimer(ms, fn, token) {
    const rec = {
      fn,
      token,
      remaining: Math.max(0, ms),
      startedAt: 0,
      timer: null,
      cancelled: false,
    };
    const arm = () => {
      if (rec.cancelled || rec.timer !== null || token !== epoch) return;
      rec.startedAt = performance.now();
      rec.timer = setTimeout(() => {
        rec.timer = null;
        if (rec.cancelled || token !== epoch) return;
        rec.fn();
      }, rec.remaining);
    };
    rec.pause = () => {
      if (rec.cancelled || rec.timer === null) return;
      clearTimeout(rec.timer);
      rec.timer = null;
      rec.remaining = Math.max(0, rec.remaining - (performance.now() - rec.startedAt));
    };
    rec.resume = () => {
      if (rec.cancelled || rec.timer !== null || token !== epoch) return;
      arm();
    };
    rec.cancel = () => {
      rec.cancelled = true;
      if (rec.timer !== null) {
        clearTimeout(rec.timer);
        rec.timer = null;
      }
    };
    if (!Boolean(store.getState().motionPaused) && !document.hidden) {
      arm();
    }
    return rec;
  }

  function clearStageTimer() {
    if (stageTimer) {
      stageTimer.cancel();
      stageTimer = null;
    }
  }
  function clearWatchdog() {
    if (watchdogTimer) {
      watchdogTimer.cancel();
      watchdogTimer = null;
    }
  }
  function armWatchdog(token, ms = WATCHDOG_MS) {
    clearWatchdog();
    watchdogTimer = createPausableTimer(ms, () => {
      if (token !== epoch) return;
      watchdogTimer = null;
      settleAndUnlockNow();
    }, token);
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

  // Whisper Dock Dynamic Island Runway (cached geometry — zero layout reads in rAF!)
  const whisperBar = document.querySelector('[data-whisper]');
  const islandShell = document.querySelector('[data-whisper-shell]');
  const islandLiquid = document.querySelector('[data-whisper-liquid]');
  const islandSvg = document.querySelector('[data-whisper-svg]');
  const islandTrack = document.querySelector('[data-whisper-track]');
  const islandPulse = document.querySelector('[data-whisper-pulse]');
  let islandBounceAnim = null;
  let islandPulseAnim = null;
  let islandLastStroke = '';
  let islandLastDir = '';
  let islandMeasuredW = 0;
  let islandMeasuredH = 0;

  function measureIsland() {
    if (!whisperBar || !islandSvg || !islandTrack) return;
    if (store.getState().mode !== 'deck') return;
    const w = whisperBar.offsetWidth || 345;
    const h = whisperBar.offsetHeight || 34;
    if (w < 40 || h < 16) return;
    if (w === islandMeasuredW && h === islandMeasuredH) return;
    islandMeasuredW = w;
    islandMeasuredH = h;
    const r = Math.max(4, (h - 2) / 2);
    islandSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const d = `M${(r + 1).toFixed(2)},1 L${(w - r - 1).toFixed(2)},1 A${r.toFixed(2)},${r.toFixed(2)} 0 0,1 ${(w - r - 1).toFixed(2)},${(h - 1).toFixed(2)} L${(r + 1).toFixed(2)},${(h - 1).toFixed(2)} A${r.toFixed(2)},${r.toFixed(2)} 0 0,1 ${(r + 1).toFixed(2)},1`;
    islandTrack.setAttribute('d', d);
    islandTrack.setAttribute('stroke-dasharray', '1 1');
    islandTrack.setAttribute('stroke-dashoffset', '1');
  }

  function cancelIslandAnims() {
    if (islandBounceAnim) { try { islandBounceAnim.cancel(); } catch {} islandBounceAnim = null; }
    if (islandPulseAnim) { try { islandPulseAnim.cancel(); } catch {} islandPulseAnim = null; }
  }

  function resetIslandNow() {
    cancelIslandAnims();
    if (!whisperBar) return;
    delete whisperBar.dataset.islandActive;
    if (islandShell) islandShell.style.transform = 'scale(1, 1)';
    if (islandLiquid) {
      islandLiquid.style.opacity = '0';
      islandLiquid.style.transform = 'scaleX(0)';
    }
    if (islandTrack) {
      islandTrack.style.opacity = '0';
      islandTrack.setAttribute('stroke-dashoffset', '1');
    }
    if (islandPulse) {
      islandPulse.style.opacity = '0';
      islandPulse.style.transform = 'scale(1, 1)';
    }
  }

  function updateIslandProgress(rawT, { visible = true, dir = 1 } = {}) {
    if (!whisperBar || !islandTrack || !islandLiquid) return;
    if (store.getState().mode !== 'deck' || effectiveMode() === 'off') return;
    if (!islandMeasuredW) measureIsland();

    const t = clamp01(rawT);
    const dirKey = dir >= 0 ? 'fwd' : 'rev';
    if (islandLastDir !== dirKey) {
      islandLastDir = dirKey;
      whisperBar.dataset.islandDir = dirKey;
    }
    const strokeUrl = dir >= 0 ? 'url(#dock-grad-fwd)' : 'url(#dock-grad-rev)';
    if (islandLastStroke !== strokeUrl) {
      islandLastStroke = strokeUrl;
      islandTrack.setAttribute('stroke', strokeUrl);
    }

    if (visible) {
      whisperBar.dataset.islandActive = 'true';
      whisperBar.classList.remove('is-idle');
      if (islandShell) islandShell.style.transform = 'scale(1.02, 1.06)';
    }

    const dashOffset = dir >= 0 ? 1 - t : t;
    const liquidScale = dir >= 0 ? t : 1 - t;
    islandTrack.setAttribute('stroke-dashoffset', dashOffset.toFixed(4));
    islandTrack.style.opacity = visible ? '1' : '0';
    islandLiquid.style.transform = `scaleX(${liquidScale.toFixed(4)})`;
    islandLiquid.style.opacity = visible ? '1' : '0';
  }

  function finishIslandUnlock(dir = 1) {
    if (!whisperBar || store.getState().mode !== 'deck' || effectiveMode() === 'off') {
      resetIslandNow();
      return;
    }
    cancelIslandAnims();
    delete whisperBar.dataset.islandActive;
    whisperBar.dataset.islandDir = dir >= 0 ? 'fwd' : 'rev';
    if (islandTrack) {
      islandTrack.setAttribute('stroke-dashoffset', dir >= 0 ? '0' : '1');
      islandTrack.style.opacity = '0';
    }
    if (islandLiquid) {
      islandLiquid.style.transform = `scaleX(${dir >= 0 ? 1 : 0})`;
      islandLiquid.style.opacity = '0';
    }
    if (islandShell) {
      islandShell.style.transform = 'scale(1, 1)';
      if (typeof islandShell.animate === 'function') {
        islandBounceAnim = islandShell.animate(
          [
            { transform: 'scale(1.02, 1.06)' },
            { transform: 'scale(0.994, 0.985)', offset: 0.62 },
            { transform: 'scale(1, 1)' },
          ],
          { duration: 240, easing: WAVE_EASE, fill: 'none' }
        );
        islandBounceAnim.addEventListener?.('finish', () => { islandBounceAnim = null; }, { once: true });
      }
    }
    if (islandPulse && typeof islandPulse.animate === 'function') {
      islandPulseAnim = islandPulse.animate(
        [
          { transform: 'scale(1, 1)', opacity: 0.55 },
          { transform: 'scale(1.07, 1.48)', opacity: 0 },
        ],
        { duration: 300, easing: 'ease-out', fill: 'none' }
      );
      islandPulseAnim.addEventListener?.('finish', () => { islandPulseAnim = null; }, { once: true });
    }
  }

  function showBar(_beat, scaleVal, visible, dir = 1) {
    const t = dir >= 0 ? scaleVal : 1 - scaleVal;
    updateIslandProgress(t, { visible, dir });
  }
  function hideAllBars() {
    resetIslandNow();
  }
  function setBeatProgress(beat, p, { show = false, dir = 1 } = {}) {
    if (!beat) return;
    const clamped = clamp01(p);
    beat.progress = clamped;
    try { beat.render(clamped); } catch (err) { console.error(err); }
    if (show) updateIslandProgress(clamped, { visible: true, dir });
  }

  function registerBeat(sec, cfg = {}) {
    const beat = {
      sec,
      id: sec.id || sec.dataset.chapter,
      duration: Number(cfg.duration) || 880,
      steps: Number(cfg.steps) || 1,
      stepDuration: Number(cfg.stepDuration) || 740,
      reverseStepDuration: Number(cfg.reverseStepDuration) || 700,
      render: typeof cfg.render === 'function' ? cfg.render : () => {},
      onStep: cfg.onStep || null,
      onPrepare: typeof cfg.onPrepare === 'function' ? cfg.onPrepare : null,
      onSubProgress: typeof cfg.onSubProgress === 'function' ? cfg.onSubProgress : null,
      onStepInstant: cfg.onStepInstant || null,
      progress: 0,
      step: 0,
      idx: beatList.length,
    };
    beats.set(sec, beat);
    beatList.push(beat);
    sec.dataset.beatReady = 'true';

    // Text always stays opacity: 1. Graphics initialize at 0 unless motion=off.
    try { beat.onPrepare?.(); } catch (err) { console.error(err); }
    if (effectiveMode() === 'off') {
      setBeatProgress(beat, 1, { show: false, dir: 1 });
    } else {
      setBeatProgress(beat, 0, { show: false, dir: 1 });
    }

    return {
      getProgress: () => beat.progress,
      getStep: () => beat.step,
      setStepExternal(nextStep) {
        if (beat.steps <= 1) return;
        const clamped = Math.max(0, Math.min(beat.steps - 1, nextStep));
        if (clamped === beat.step && phase === 'IDLE') return;
        jumpToP05Step(clamped);
      },
      skip: () => skipCurrentScene(sec),
    };
  }

  /* ------------------------------------------------------------------------
     Epoch Cancellation & Instant Self-Heal
     ------------------------------------------------------------------------ */
  function beginEpoch() {
    epoch += 1;
    clearStageTimer();
    clearWatchdog();
    if (activeBeatTween) {
      activeBeatTween.cancel();
      activeBeatTween = null;
    }
    if (cancelActiveMorph) {
      const fn = cancelActiveMorph;
      cancelActiveMorph = null;
      try { fn(); } catch {}
    }
    hideAllBars();
    return epoch;
  }

  function armTailFilter(dir) {
    unlockAt = performance.now();
    unlockDir = dir >= 0 ? 1 : -1;
    tailLastWheelAt = lastWheelEventAt;
    tailLastAbsDelta = lastWheelAbsDelta;
  }

  function clearTailFilter() {
    unlockAt = 0;
    unlockDir = 0;
    tailLastWheelAt = 0;
    tailLastAbsDelta = 0;
  }

  function settleAndUnlockNow() {
    beginEpoch();
    wheelAccum = 0;
    clearTailFilter();
    const state = store.getState();
    const cur = currentBeat();
    if (state.mode === 'deck' && cur) {
      snapTrackToIndex(cur.idx);
      setBeatProgress(cur, 1, { show: false, dir: 1 });
    }
    phase = 'IDLE';
    if (activeTweens.size === 0) sleepLoopNow();
  }

  function clearScrollTweens() {
    clearTimeout(scrollInitialTimer);
    scrollInitialTimer = null;
    scrollTweens.forEach((tw) => tw.cancel());
    scrollTweens.clear();
  }

  /* ------------------------------------------------------------------------
     6-Step Atomic Transition Pipeline (Desktop `deck` mode)
     ------------------------------------------------------------------------ */
  function runAtomicTransition({ targetBeat, dir = 1, instantSlide = false, p05Step = null } = {}) {
    if (!targetBeat) return false;
    const d = dir >= 0 ? 1 : -1;

    // High-priority jump while paused cleanly unpauses first
    if (store.getState().motionPaused) {
      store.setState({ motionPaused: false });
    }

    const token = beginEpoch();
    clearTailFilter();
    wheelAccum = 0;
    phase = 'PREPARE';

    const mode = effectiveMode();
    if (targetBeat.steps > 1 && typeof p05Step === 'number') {
      targetBeat.step = Math.max(0, Math.min(targetBeat.steps - 1, p05Step));
      targetBeat.onStepInstant?.(targetBeat.step);
    }

    // Reduced-motion / motion=off: snap instantaneously & unlock
    if (mode === 'off') {
      snapTrackToIndex(targetBeat.idx);
      directorOwnsChapterUpdate = true;
      store.setState({ activeChapter: targetBeat.id, direction: d });
      directorOwnsChapterUpdate = false;
      sceneEls().forEach((s) => { if (s !== targetBeat.sec) stopScene(s); });
      playScene(targetBeat.sec);
      setBeatProgress(targetBeat, 1, { show: false, dir: d });
      phase = 'IDLE';
      return true;
    }

    // Step 1 — PREPARE: cache layout & reset target graphics to 0% (title/body remain opacity: 1!)
    try { targetBeat.onPrepare?.(); } catch (err) { console.error(err); }
    setBeatProgress(targetBeat, 0, { show: false, dir: d });
    updateIslandProgress(0, { visible: false, dir: d });
    armWatchdog(token, WATCHDOG_MS);

    if (instantSlide) {
      snapTrackToIndex(targetBeat.idx);
    }

    // Sync HUD / activeChapter / aria-current without re-entering playScene
    directorOwnsChapterUpdate = true;
    store.setState({ activeChapter: targetBeat.id, direction: d });
    directorOwnsChapterUpdate = false;

    const enterAnimating = () => {
      if (token !== epoch) return;
      // Step 4 — ANIMATING (fixed speed 0% → 100%, Dynamic Island runway)
      phase = 'ANIMATING';
      const animDur = d >= 0 ? targetBeat.duration : Math.round(targetBeat.duration * 0.8);
      updateIslandProgress(0, { visible: true, dir: d });

      activeBeatTween = tween({
        from: 0,
        to: 1,
        duration: animDur,
        ease: easeOutCubic,
        onUpdate(val, rawT) {
          if (token !== epoch) return;
          targetBeat.progress = val;
          try { targetBeat.render(val); } catch (err) { console.error(err); }
          updateIslandProgress(rawT, { visible: true, dir: d });
        },
        onDone() {
          if (token !== epoch) return;
          activeBeatTween = null;
          targetBeat.progress = 1;
          try { targetBeat.render(1); } catch (err) { console.error(err); }
          // Step 5 — 0ms fixed delay! Unlock immediately on completion frame!
          clearWatchdog();
          phase = 'IDLE';
          armTailFilter(d);
          // Non-blocking rebound & hairline unlock pulse (zero rAF)
          finishIslandUnlock(d);
          // Step 6 — IDLE
        },
      });
    };

    const enterSettled = () => {
      if (token !== epoch) return;
      // Step 3 — SETTLED (100ms hold showing title + 0% graphic)
      phase = 'SETTLED';
      sceneEls().forEach((s) => { if (s !== targetBeat.sec) stopScene(s); });
      playScene(targetBeat.sec);
      setBeatProgress(targetBeat, 0, { show: false, dir: d });
      stageTimer = createPausableTimer(SETTLE_MS, () => {
        stageTimer = null;
        enterAnimating();
      }, token);
    };

    if (instantSlide) {
      enterSettled();
    } else {
      // Step 2 — SLIDING (380ms GPU vertical translate3d)
      phase = 'SLIDING';
      resolvedTrack.style.setProperty('--stage-index', String(targetBeat.idx));
      stageTimer = createPausableTimer(SLIDE_MS, () => {
        stageTimer = null;
        enterSettled();
      }, token);
    }

    return true;
  }

  /* ------------------------------------------------------------------------
     P05 Internal Bidirectional Sub-Step Transition
     ------------------------------------------------------------------------ */
  function runSubStep(beat, nextStep, dir) {
    if (!beat || beat.steps <= 1) return false;
    const clamped = Math.max(0, Math.min(beat.steps - 1, nextStep));
    const prevStep = beat.step;
    if (clamped === prevStep && phase === 'IDLE') return false;

    if (store.getState().motionPaused) {
      store.setState({ motionPaused: false });
    }

    const d = dir >= 0 ? 1 : -1;
    const token = beginEpoch();
    clearTailFilter();
    wheelAccum = 0;

    // Ensure P05 scene is active and entrance settled cleanly before morphing
    setBeatProgress(beat, 1, { show: false, dir: d });
    if (!playing.has(beat.sec)) playScene(beat.sec);

    beat.step = clamped;
    const mode = effectiveMode();
    if (mode === 'off') {
      beat.onStepInstant?.(clamped);
      phase = 'IDLE';
      return true;
    }

    const dur = d >= 0 ? beat.stepDuration : beat.reverseStepDuration;
    phase = 'ANIMATING';
    armWatchdog(token, WATCHDOG_MS);
    updateIslandProgress(0, { visible: true, dir: d });

    try {
      const morphHandle = beat.onStep?.(clamped, prevStep, d, () => token !== epoch);
      if (morphHandle && typeof morphHandle.cancel === 'function') {
        cancelActiveMorph = () => morphHandle.cancel();
      }
    } catch (err) {
      console.error(err);
    }

    activeBeatTween = tween({
      from: 0,
      to: 1,
      duration: dur,
      ease: (t) => t, // linear sync with Dynamic Island runway
      onUpdate(_val, rawT) {
        if (token !== epoch) return;
        updateIslandProgress(rawT, { visible: true, dir: d });
        try { beat.onSubProgress?.(rawT, d); } catch (err) { console.error(err); }
      },
      onDone() {
        if (token !== epoch) return;
        activeBeatTween = null;
        cancelActiveMorph = null;
        try { beat.onSubProgress?.(1, d); } catch (err) { console.error(err); }
        clearWatchdog();
        phase = 'IDLE';
        armTailFilter(d);
        finishIslandUnlock(d);
      },
    });
    return true;
  }

  function jumpToP05Step(nextStep) {
    const beat = beatList.find((b) => b.steps > 1);
    if (!beat) return;
    const state = store.getState();
    const clamped = Math.max(0, Math.min(beat.steps - 1, nextStep));
    const dir = clamped >= beat.step ? 1 : -1;

    if (state.mode !== 'deck') {
      const prev = beat.step;
      if (clamped === prev) return;
      beat.step = clamped;
      beat.onStep?.(clamped, prev, dir, () => false);
      return;
    }

    // If not currently on P05, jump directly to P05 at requested step
    if (state.activeChapter !== beat.id) {
      runAtomicTransition({ targetBeat: beat, dir: 1, instantSlide: false, p05Step: clamped });
      return;
    }
    runSubStep(beat, clamped, dir);
  }

  function stepBeat(dir) {
    const state = store.getState();
    const beat = currentBeat();
    if (!beat) return false;
    const d = dir > 0 ? 1 : -1;

    if (state.mode !== 'deck') {
      const nextIdx = Math.max(0, Math.min(beatList.length - 1, beat.idx + d));
      if (nextIdx !== beat.idx) jumpToChapter(beatList[nextIdx].id);
      return true;
    }

    if (isPaused(state)) return false;
    if (phase !== 'IDLE') return false; // Steps 1–4 strictly swallow all extra input

    // 1. P05 internal 6-zone bidirectional sub-steps
    if (d > 0 && beat.steps > 1 && beat.step < beat.steps - 1) {
      return runSubStep(beat, beat.step + 1, +1);
    }
    if (d < 0 && beat.steps > 1 && beat.step > 0) {
      return runSubStep(beat, beat.step - 1, -1);
    }

    // 2. Scene-to-scene atomic 6-step vertical slide
    const nextIdx = beat.idx + d;
    if (nextIdx < 0 || nextIdx >= beatList.length) return false;

    const targetBeat = beatList[nextIdx];
    const p05Step = targetBeat.steps > 1 ? (d > 0 ? 0 : targetBeat.steps - 1) : null;
    return runAtomicTransition({ targetBeat, dir: d, instantSlide: false, p05Step });
  }

  function jumpToChapter(chapterId) {
    const targetIdx = beatList.findIndex((b) => b.id === chapterId);
    if (targetIdx === -1) return;
    const state = store.getState();
    const curIdx = beatList.findIndex((b) => b.id === state.activeChapter);
    const dir = targetIdx >= curIdx ? 1 : -1;
    const targetBeat = beatList[targetIdx];

    if (state.mode === 'deck') {
      const p05Step = targetBeat.steps > 1 ? 0 : null;
      runAtomicTransition({ targetBeat, dir, instantSlide: false, p05Step });
    } else {
      clearScrollTweens();
      store.setState({ activeChapter: chapterId, direction: dir });
      setBeatProgress(targetBeat, 1, { show: false, dir: 1 });
      targetBeat.sec.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }

  function skipCurrentScene(sec) {
    const beat = beats.get(sec);
    if (!beat) return;
    const nextIdx = beat.idx + 1;
    if (beat.steps > 1) {
      beat.step = beat.steps - 1;
      beat.onStepInstant?.(beat.step);
    }
    if (nextIdx < beatList.length) {
      jumpToChapter(beatList[nextIdx].id);
    } else {
      settleAndUnlockNow();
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
    let paused = Boolean(store.getState().motionPaused) || document.hidden;
    let disposed = false;

    function scheduleLater(entry) {
      if (disposed) return;
      entry.startedAt = performance.now();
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
        const now = performance.now();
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
      isStale = () => false,
      onFinish,
    } = opts;

    const animTarget = ctx || {
      mode: effectiveMode(),
      animate: (el, kf, o) => (el && el.animate ? el.animate(kf, o) : null),
      untrack: () => {},
    };

    const resetCurtain = () => {
      if (cEl) {
        cEl.classList.remove('is-reverse');
        cEl.style.transform = 'translate3d(0, -118%, 0)';
      }
      if (wavePrimaryEl) wavePrimaryEl.style.transform = '';
      if (waveSecondaryEl) waveSecondaryEl.style.transform = '';
    };

    if (animTarget.mode === 'off' || !cEl) {
      resetCurtain();
      if (!isStale()) onFinish?.();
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
        if (!isStale()) onFinish?.();
        handles.forEach((a) => {
          try { a.cancel(); } catch {}
          animTarget.untrack?.(a);
        });
        resetCurtain();
      }, { once: true });
    } else if (!isStale()) {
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
      isStale = () => false,
    } = opts;

    const sign = dir >= 0 ? 1 : -1;

    const clearInlineStyles = () => {
      if (p05Stage) p05Stage.removeAttribute('data-p05-transition');
      if (outgoingEl) { outgoingEl.style.transform = ''; outgoingEl.style.opacity = '0'; }
      if (incomingEl) { incomingEl.style.transform = ''; incomingEl.style.opacity = '1'; }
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
      if (!isStale()) {
        curtainOpts?.onFinish?.();
        onSwapContent?.();
      }
      clearInlineStyles();
      return { cancel: clearInlineStyles };
    }

    const transientHandles = new Set();
    const ctxTimers = new Set();
    const rawTimers = new Set();
    let cancelled = false;
    const stale = () => cancelled || isStale();

    const runAnim = (el, frames, animOpts) => {
      if (!el || typeof el.animate !== 'function' || stale()) return null;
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
      if (ctx?.later) {
        const entry = ctx.later(() => {
          ctxTimers.delete(entry);
          if (!stale()) fn();
        }, ms);
        if (entry) ctxTimers.add(entry);
      } else {
        const id = setTimeout(() => {
          rawTimers.delete(id);
          if (!stale()) fn();
        }, ms);
        rawTimers.add(id);
      }
    };

    p05Stage?.setAttribute('data-p05-transition', 'wiping');

    // Right panel dips softly to blur(4px) & opacity >= 0.60 for 140ms only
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

    let curtainFinished = false;
    const finishCurtainOnce = () => {
      if (curtainFinished || stale()) return;
      curtainFinished = true;
      curtainOpts?.onFinish?.();
    };

    schedule(() => {
      const wHandles = waveCurtain(ctx, { ...curtainOpts, dir, duration: 400, isStale: stale, onFinish: finishCurtainOnce });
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
      finishCurtainOnce();
      Array.from(transientHandles).forEach(cancelHandle);
      if (curtainOpts?.curtainEl) {
        curtainOpts.curtainEl.classList.remove('is-reverse');
        curtainOpts.curtainEl.style.transform = 'translate3d(0, -118%, 0)';
      }
      if (curtainOpts?.wavePrimaryEl) curtainOpts.wavePrimaryEl.style.transform = '';
      if (curtainOpts?.waveSecondaryEl) curtainOpts.waveSecondaryEl.style.transform = '';
      clearInlineStyles();
    }, 660);

    return {
      cancel() {
        if (cancelled) return;
        cancelled = true;
        ctxTimers.forEach((entry) => ctx?.cancelLater?.(entry));
        ctxTimers.clear();
        rawTimers.forEach((id) => clearTimeout(id));
        rawTimers.clear();
        Array.from(transientHandles).forEach(cancelHandle);
        clearInlineStyles();
      },
    };
  }

  /* ------------------------------------------------------------------------
     Scene Ambient Lifecycle (deck / scroll)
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
    clearScrollTweens();
  }

  function playScrollBeat(beat, dir = 1) {
    if (!beat || effectiveMode() === 'off') return;
    if (scrollTweens.has(beat) || beat.progress >= 0.995) return;
    const tw = tween({
      from: beat.progress,
      to: 1,
      duration: Math.max(120, Math.round(beat.duration * (1 - beat.progress))),
      ease: easeOutCubic,
      onUpdate(val, rawT) {
        beat.progress = val;
        try { beat.render(val); } catch (err) { console.error(err); }
        showBar(beat, dir >= 0 ? rawT : 1 - rawT, false);
      },
      onDone() {
        scrollTweens.delete(beat);
        beat.progress = 1;
        try { beat.render(1); } catch (err) { console.error(err); }
        showBar(beat, 1, false);
      },
    });
    scrollTweens.set(beat, tw);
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

    // Lock-free graphic beat observer for mobile & ?mode=scroll (anti-swallow!)
    scrollBeatIO = new IntersectionObserver((entries) => {
      if (effectiveMode() === 'off' || store.getState().mode !== 'scroll') return;
      entries.forEach((en) => {
        const beat = beats.get(en.target);
        if (!beat) return;
        const vh = window.innerHeight || 844;
        if (en.isIntersecting && (en.intersectionRatio >= 0.18 || en.intersectionRect.height >= vh * 0.28)) {
          playScrollBeat(beat, 1);
        } else if (!en.isIntersecting) {
          if (en.boundingClientRect.bottom < -40 || en.boundingClientRect.top > vh + 40) {
            const existing = scrollTweens.get(beat);
            if (existing) {
              existing.cancel();
              scrollTweens.delete(beat);
            }
            setBeatProgress(beat, 0, { show: false, dir: 1 });
          }
        }
      });
    }, { threshold: [0, 0.18] });
    sceneEls().forEach((s) => scrollBeatIO.observe(s));
  }

  function syncPlaying() {
    const state = store.getState();
    beginEpoch();
    clearTailFilter();
    phase = 'IDLE';

    if (state.mode === 'deck') {
      disconnectIO();
      const target = currentBeat();
      if (!target) return;
      // Start initial deck scene cleanly: instant snap + 100ms hold + fixed-speed play!
      runAtomicTransition({
        targetBeat: target,
        dir: 1,
        instantSlide: true,
        p05Step: target.steps > 1 ? 0 : null,
      });
    } else {
      resolvedTrack.style.removeProperty('--stage-index');
      sceneEls().forEach((s) => stopScene(s));
      clearScrollTweens();

      if (effectiveMode(state) === 'off') {
        beatList.forEach((b) => setBeatProgress(b, 1, { show: false, dir: 1 }));
      } else {
        // Keep ALL scenes at progress=0 initially (text stays opacity: 1!)
        beatList.forEach((b) => setBeatProgress(b, 0, { show: false, dir: 1 }));
        setupScrollIO();
        // Auto-play whichever beat is initially in view after a crisp 100ms settle
        scrollInitialTimer = setTimeout(() => {
          scrollInitialTimer = null;
          if (store.getState().mode !== 'scroll' || effectiveMode() === 'off') return;
          const vh = window.innerHeight || 844;
          beatList.forEach((b) => {
            const r = b.sec.getBoundingClientRect();
            const visH = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
            const ratio = r.height > 0 ? visH / r.height : 0;
            if (ratio >= 0.18 || visH >= vh * 0.28) {
              playScrollBeat(b, 1);
            }
          });
        }, SETTLE_MS);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Pause / Resume (freezes rAF, WAAPI, ctx.later, stageTimer & watchdog)
     ------------------------------------------------------------------------ */
  function propagatePause() {
    const paused = Boolean(store.getState().motionPaused) || document.hidden;
    if (paused) {
      pausedAt = performance.now();
      sleepLoopNow();
      stageTimer?.pause();
      watchdogTimer?.pause();
    } else if (pausedAt) {
      const delta = Math.max(0, performance.now() - pausedAt);
      pausedAt = 0;
      activeTweens.forEach((tw) => { if (tw.start !== null) tw.start += delta; });
      if (activeTweens.size > 0) wakeLoop();
      stageTimer?.resume();
      watchdogTimer?.resume();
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
    const canRun = () => scenePlaying && !Boolean(store.getState().motionPaused) && !document.hidden && !isOverlayOpen() && effectiveMode() === 'full' && o.enabled();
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
    // Mobile & optional ?mode=scroll: 100% pure native lock-free scroll!
    if (state.mode !== 'deck') return;
    if (isOverlayOpen(state)) return;
    const innerScroll = e.target.closest?.('.drawer-panel, [data-allow-scroll]');
    if (innerScroll && innerScroll.scrollHeight > innerScroll.clientHeight) return;

    // Eliminate native scroll / overscroll bounce completely in deck mode
    e.preventDefault();

    const absY = Math.abs(e.deltaY);
    const absX = Math.abs(e.deltaX);
    const absD = absY >= absX ? absY : absX;
    const rawD = absY >= absX ? e.deltaY : e.deltaX;
    if (absD < 1) return;

    const dir = rawD > 0 ? 1 : -1;
    const now = performance.now();

    if (Boolean(state.motionPaused) || document.hidden) return;

    // Steps 1–4 strictly swallow ALL wheel events (no queue, no speed-up, no interrupt)
    if (phase !== 'IDLE') {
      lastWheelEventAt = now;
      lastWheelAbsDelta = absD;
      lastWheelDir = dir;
      return;
    }

    // Step 5/6: Non-extending <= 70ms residual-wave filter ONLY ignores strictly
    // decaying same-direction trackpad inertia tails. NEVER extends `unlockAt`!
    if (unlockAt > 0) {
      const sinceUnlock = now - unlockAt;
      if (sinceUnlock <= TAIL_HARD_CAP_MS) {
        const gap = tailLastWheelAt > 0 ? now - tailLastWheelAt : 999;
        const isDecayingResidual =
          dir === unlockDir &&
          gap < TAIL_GAP_MS &&
          absD < TAIL_MAX_DELTA &&
          tailLastAbsDelta > 0 &&
          absD < tailLastAbsDelta;
        if (isDecayingResidual) {
          tailLastWheelAt = now;
          tailLastAbsDelta = absD;
          return;
        }
      }
      // Anything else (opposite dir, new peak, gap >= 45ms, or > 70ms hard cap): 0ms instant response!
      clearTailFilter();
    }

    lastWheelEventAt = now;
    lastWheelAbsDelta = absD;
    lastWheelDir = dir;

    if (now - lastAccumAt > 160) wheelAccum = 0;
    lastAccumAt = now;
    if (absD >= 16) {
      wheelAccum = 0;
      stepBeat(dir);
    } else {
      wheelAccum += rawD;
      if (Math.abs(wheelAccum) >= 22) {
        const accDir = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        stepBeat(accDir);
      }
    }
  }

  function bind() {
    document.querySelectorAll('[data-action="motion"]').forEach((b) => b.addEventListener('click', togglePause));

    // Wheel handler ONLY acts in deck mode; passive:false is a pure no-op return in scroll mode
    window.addEventListener('wheel', onDeckWheel, { passive: false });

    // Global Pause & Escape self-heal
    window.addEventListener('keydown', (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return;
      if (e.key === 'Escape') {
        const st = store.getState();
        if (!isOverlayOpen(st)) {
          if (st.motionPaused) store.setState({ motionPaused: false });
          if (phase !== 'IDLE') settleAndUnlockNow();
        }
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.key === 'p' || e.key === 'P') && !store.getState().p07ActiveLab) {
        e.preventDefault();
        togglePause();
      }
    });

    // Self-healing system events
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (phase !== 'IDLE') settleAndUnlockNow();
        sleepLoopNow();
      } else {
        clearTailFilter();
        if (phase !== 'IDLE') settleAndUnlockNow();
      }
      applyHtmlFlags();
      propagatePause();
    });

    window.addEventListener('blur', () => {
      if (store.getState().mode === 'deck' && phase !== 'IDLE') {
        settleAndUnlockNow();
      }
    });

    let resizePrepTimer = null;
    window.addEventListener('resize', () => {
      if (store.getState().mode === 'deck' && phase !== 'IDLE') {
        settleAndUnlockNow();
      }
      // Viewport-first hard rule: <= 860px ALWAYS forces lock-free scroll mode
      const desired = window.innerWidth <= 860 ? 'scroll' : desktopModePref;
      if (desired !== store.getState().mode) {
        if (desired === 'scroll') {
          resolvedTrack.style.removeProperty('--stage-index');
          resolvedTrack.style.transform = '';
        }
        store.setState({ mode: desired });
      }
      clearTimeout(resizePrepTimer);
      resizePrepTimer = setTimeout(() => {
        measureIsland();
        beatList.forEach((b) => {
          try { b.onPrepare?.(); } catch (err) { console.error(err); }
        });
      }, 120);
    }, { passive: true });

    store.subscribe((next, prev) => {
      const modeChanged = effectiveMode(next) !== effectiveMode(prev);
      const overlayOpened = !isOverlayOpen(prev) && isOverlayOpen(next);
      const overlayClosed = isOverlayOpen(prev) && !isOverlayOpen(next);

      if (overlayOpened) {
        settleAndUnlockNow();
        registry.forEach((entry) => {
          entry.ctx?._pause();
          entry.cycles.forEach((c) => c._onPauseChange(true));
        });
      } else if (overlayClosed) {
        clearTailFilter();
        if (phase !== 'IDLE') settleAndUnlockNow();
        const stillPaused = Boolean(next.motionPaused) || document.hidden;
        if (!stillPaused) {
          registry.forEach((entry) => {
            entry.ctx?._resume();
            entry.cycles.forEach((c) => c._onPauseChange(false));
          });
        }
      }

      if (modeChanged || next.motionPaused !== prev.motionPaused) {
        applyHtmlFlags(next);
        propagatePause();
      }

      if (modeChanged || next.mode !== prev.mode) {
        syncPlaying();
        return;
      }

      // Only react to external chapter mutations (e.g. hash changes not driven by director)
      if (!directorOwnsChapterUpdate && next.mode === 'deck' && next.activeChapter !== prev.activeChapter) {
        const target = beatList.find((b) => b.id === next.activeChapter);
        if (target) {
          runAtomicTransition({
            targetBeat: target,
            dir: next.direction >= 0 ? 1 : -1,
            instantSlide: false,
            p05Step: target.steps > 1 ? 0 : null,
          });
        }
      }
    });
  }

  function exposeTelemetry() {
    Object.defineProperty(window, '__HEMIAO_DIRECTOR__', {
      configurable: true,
      enumerable: false,
      value: Object.freeze({
        getPhase: () => phase,
        getEpoch: () => epoch,
        getState: () => ({
          mode: store.getState().mode,
          activeChapter: store.getState().activeChapter,
          motionPaused: store.getState().motionPaused,
          drawerOpen: store.getState().drawerOpen,
          p07ActiveLab: store.getState().p07ActiveLab,
          phase,
          epoch,
          rafRunning: rafId !== 0 || activeTweens.size > 0,
        }),
        getBeatInfo: (id) => {
          const b = beatList.find((x) => x.id === id);
          return b ? { id: b.id, idx: b.idx, progress: b.progress, step: b.step, steps: b.steps } : null;
        },
        getRafState: () => ({ rafId, activeTweens: activeTweens.size }),
        getIslandState: () => ({
          active: whisperBar?.dataset.islandActive === 'true',
          dir: whisperBar?.dataset.islandDir || '',
          stroke: islandTrack?.getAttribute('stroke') || '',
          trackDash: islandTrack ? parseFloat(islandTrack.getAttribute('stroke-dashoffset') || '1') : 1,
          trackOp: islandTrack ? parseFloat(islandTrack.style.opacity || '0') : 0,
          liquidScale: islandLiquid ? parseFloat(((islandLiquid.style.transform || '').match(/scaleX\(([\d.]+)\)/) || [])[1] || '0') : 0,
          liquidOp: islandLiquid ? parseFloat(islandLiquid.style.opacity || '0') : 0,
          w: islandMeasuredW,
          h: islandMeasuredH,
        }),
      }),
    });
  }

  function start() {
    started = true;
    applyHtmlFlags();
    measureIsland();
    bind();
    exposeTelemetry();
    syncPlaying();
  }

  return {
    start,
    register,
    registerBeat,
    stepBeat,
    jumpToChapter,
    jumpToP05Step,
    skipCurrentScene,
    releaseLock: settleAndUnlockNow,
    cycle,
    tween,
    waveCurtain,
    stageMorph,
    togglePause,
    setPreferredDesktopMode(next) {
      desktopModePref = next === 'scroll' ? 'scroll' : 'deck';
    },
    get mode() { return effectiveMode(); },
    get phase() { return phase; },
    getPhase: () => phase,
    getEpoch: () => epoch,
    getBeatInfo: (id) => {
      const b = beatList.find((x) => x.id === id);
      return b ? { id: b.id, idx: b.idx, progress: b.progress, step: b.step, steps: b.steps } : null;
    },
    get rafRunning() { return rafId !== 0 || activeTweens.size > 0; },
    isPlaying: (sec) => playing.has(sec),
  };
}
