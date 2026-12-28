/**
 * fx-engine.js — V3.0 Living Cosmos Aurora Canvas, Interactive Constellation,
 * Click Ripples, Linear Pointer Spotlight, Damped 3D Tilt, Magnetic Buttons,
 * Odometer Roll-ups & Spark Bursts. Zero external dependencies.
 */

import { CHAPTER_MOODS } from '../data/chapters.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRGB(cur, target, t) {
  cur[0] = lerp(cur[0], target[0], t);
  cur[1] = lerp(cur[1], target[1], t);
  cur[2] = lerp(cur[2], target[2], t);
}

/* --------------------------------------------------------------------------
   1. LivingCosmos — Full-bleed color-morphing aurora + gravitational particles
   -------------------------------------------------------------------------- */
export function createLivingCosmos(canvas, store) {
  if (!canvas) return { destroy() {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { destroy() {} };

  let width = 1;
  let height = 1;
  let dpr = 1;
  let rafId = null;
  let destroyed = false;
  let time = 0;

  const isMobile = window.innerWidth <= 768;
  const particleCount = isMobile ? 34 : 74;

  const pointer = { x: -9999, y: -9999, active: false };
  const ripples = [];

  // Current interpolated mood colors
  const initialMood = CHAPTER_MOODS[store.getState().activeChapter] || CHAPTER_MOODS.p01;
  const curPrimary = [...initialMood.primary];
  const curSecondary = [...initialMood.secondary];
  const curAccent = [...initialMood.accent];
  let curIntensity = initialMood.intensity;
  let risingBias = initialMood.rising ? 1 : 0;

  // Particle seeds
  const particles = Array.from({ length: particleCount }, (_, i) => {
    const isWarm = i % 5 === 0;
    return {
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: isWarm ? 1.8 + Math.random() * 2.1 : 1.1 + Math.random() * 1.9,
      isWarm,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.5,
    };
  });

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (store.getState().reducedMotion) drawFrame(0);
  }

  function onPointerMove(e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }

  function onPointerLeave() {
    pointer.active = false;
  }

  function onPointerDown(e) {
    if (store.getState().reducedMotion) return;
    ripples.push({
      x: e.clientX,
      y: e.clientY,
      r: 8,
      maxR: isMobile ? 120 : 190,
      alpha: 0.52,
    });
    if (ripples.length > 5) ripples.shift();
  }

  function drawAuroraOrb(cx, cy, radius, rgb, alpha) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    g.addColorStop(0, `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${alpha})`);
    g.addColorStop(0.45, `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${alpha * 0.35})`);
    g.addColorStop(1, `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFrame(dt) {
    const state = store.getState();
    const isDark = state.theme === 'dark';
    const mood = CHAPTER_MOODS[state.activeChapter] || CHAPTER_MOODS.p01;

    // Smooth mood color morph
    const k = Math.min(1, dt * 3.2 || 1);
    lerpRGB(curPrimary, mood.primary, k);
    lerpRGB(curSecondary, mood.secondary, k);
    lerpRGB(curAccent, mood.accent, k);
    curIntensity = lerp(curIntensity, mood.intensity, k);
    risingBias = lerp(risingBias, mood.rising ? 1 : 0, k);

    time += dt;
    ctx.clearRect(0, 0, width, height);

    // 1. Drifting organic aurora orbs
    const baseAlpha = isDark ? 0.17 * curIntensity : 0.105 * curIntensity;
    const minDim = Math.min(width, height);
    const orb1X = width * (0.22 + 0.14 * Math.sin(time * 0.32));
    const orb1Y = height * (0.26 + 0.12 * Math.cos(time * 0.25));
    const orb2X = width * (0.78 + 0.12 * Math.cos(time * 0.28 + 1.1));
    const orb2Y = height * (0.70 + 0.14 * Math.sin(time * 0.22 + 0.6));
    const orb3X = width * (0.52 + 0.18 * Math.sin(time * 0.19 + 2.4));
    const orb3Y = height * (0.48 + 0.16 * Math.cos(time * 0.27 + 2.0));

    drawAuroraOrb(orb1X, orb1Y, minDim * 0.62, curPrimary, baseAlpha);
    drawAuroraOrb(orb2X, orb2Y, minDim * 0.56, curSecondary, baseAlpha * 0.85);
    drawAuroraOrb(orb3X, orb3Y, minDim * 0.44, curAccent, baseAlpha * 0.55);

    // 2. Subtle floating constellation particles & pointer tether lines
    const linkDist = isMobile ? 96 : 138;
    const pointerRadius = 175;
    const pCol = isDark ? curPrimary : [10, 123, 115];
    const sCol = isDark ? curSecondary : [217, 98, 31];

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!state.reducedMotion) {
        const upDrift = -0.78 * risingBias;
        p.x += p.vx * (dt * 60);
        p.y += (p.vy + upDrift) * (dt * 60);

        if (pointer.active) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < pointerRadius) {
            const pull = (1 - dist / pointerRadius) * 0.14;
            p.x += (dx / dist) * pull * 4.5;
            p.y += (dy / dist) * pull * 4.5;
          }
        }

        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;
        if (p.y < -12) p.y = height + 12;
        if (p.y > height + 12) p.y = -12;
      }

      const twinkle = 0.72 + 0.28 * Math.sin(time * 2.1 + p.phase);
      const col = p.isWarm ? sCol : pCol;
      const a = p.alpha * twinkle * (isDark ? 0.62 : 0.36);

      ctx.fillStyle = `rgba(${Math.round(col[0])}, ${Math.round(col[1])}, ${Math.round(col[2])}, ${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.9 + 0.2 * risingBias), 0, Math.PI * 2);
      ctx.fill();

      // Subtle rising sprout tail in P14
      if (risingBias > 0.25) {
        ctx.strokeStyle = `rgba(${Math.round(col[0])}, ${Math.round(col[1])}, ${Math.round(col[2])}, ${a * 0.45 * risingBias})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y + 18 * risingBias);
        ctx.stroke();
      }
    }

    // Constellation links (kept light for 60fps)
    ctx.lineWidth = 0.85;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist) {
          const lineA = (1 - dist / linkDist) * (isDark ? 0.14 : 0.08);
          ctx.strokeStyle = `rgba(${Math.round(pCol[0])}, ${Math.round(pCol[1])}, ${Math.round(pCol[2])}, ${lineA})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      if (pointer.active && !isMobile) {
        const pd = Math.hypot(pointer.x - a.x, pointer.y - a.y);
        if (pd < pointerRadius) {
          const lineA = (1 - pd / pointerRadius) * (isDark ? 0.26 : 0.16);
          ctx.strokeStyle = `rgba(${Math.round(pCol[0])}, ${Math.round(pCol[1])}, ${Math.round(pCol[2])}, ${lineA})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }
    }

    // 3. Click Ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += dt * 310;
      rp.alpha = (1 - rp.r / rp.maxR) * (isDark ? 0.45 : 0.28);
      if (rp.r >= rp.maxR) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(${Math.round(pCol[0])}, ${Math.round(pCol[1])}, ${Math.round(pCol[2])}, ${Math.max(0, rp.alpha)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  let lastTs = performance.now();
  function loop(ts) {
    if (destroyed) return;
    if (document.hidden || store.getState().reducedMotion) {
      rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    drawFrame(dt);
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (destroyed || document.hidden) return;
    if (store.getState().reducedMotion) {
      drawFrame(0);
      return;
    }
    if (rafId === null) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function onVisibility() {
    if (document.hidden) stop();
    else start();
  }

  const unsub = store.subscribe((next, prev) => {
    if (next.reducedMotion !== prev.reducedMotion) {
      if (next.reducedMotion) {
        stop();
        drawFrame(0);
      } else {
        start();
      }
    } else if (next.theme !== prev.theme && next.reducedMotion) {
      drawFrame(0);
    }
  });

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  resize();
  start();

  return {
    destroy() {
      destroyed = true;
      stop();
      unsub();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}

/* --------------------------------------------------------------------------
   2. Global Pointer FX: Spotlight borders (--mx/--my), 3D Tilt & Magnetic Btns
   -------------------------------------------------------------------------- */
export function initPointerFX(store) {
  let activeTiltEl = null;
  let activeMagEl = null;

  function onMove(e) {
    if (e.pointerType === 'touch' || store.getState().reducedMotion) return;

    // 1. Spotlight on hovered glow-card
    const card = e.target.closest?.('.glow-card');
    if (card) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
    }

    // 2. Damped 3D Tilt on [data-tilt]
    const tilt = e.target.closest?.('[data-tilt]');
    if (activeTiltEl && activeTiltEl !== tilt) {
      activeTiltEl.style.transform = '';
      activeTiltEl = null;
    }
    if (tilt) {
      const rect = tilt.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        const maxDeg = Number(tilt.dataset.tilt) || 5.5;
        tilt.style.transform = `perspective(1100px) rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg) translate3d(0, -3px, 0)`;
        activeTiltEl = tilt;
      }
    }

    // 3. Magnetic buttons [data-magnetic]
    const mag = e.target.closest?.('[data-magnetic]');
    if (activeMagEl && activeMagEl !== mag) {
      activeMagEl.style.transform = '';
      activeMagEl = null;
    }
    if (mag) {
      const rect = mag.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      mag.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      activeMagEl = mag;
    }
  }

  function resetAll() {
    if (activeTiltEl) {
      activeTiltEl.style.transform = '';
      activeTiltEl = null;
    }
    if (activeMagEl) {
      activeMagEl.style.transform = '';
      activeMagEl = null;
    }
  }

  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', resetAll, { passive: true });
  window.addEventListener('blur', resetAll);

  return () => {
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', resetAll);
    window.removeEventListener('blur', resetAll);
  };
}

/* --------------------------------------------------------------------------
   3. Odometer Roll-up Counter for [data-count-to]
   -------------------------------------------------------------------------- */
export function animateOdometers(container, reducedMotion = false) {
  if (!container) return;
  const nodes = container.querySelectorAll('[data-count-to]');
  nodes.forEach((node) => {
    const target = Number(node.dataset.countTo);
    if (!Number.isFinite(target)) return;
    const prefix = node.dataset.countPrefix || '';
    const suffix = node.dataset.countSuffix || '';
    if (reducedMotion) {
      node.textContent = `${prefix}${target}${suffix}`;
      return;
    }
    const dur = 760;
    const startVal = Number(node.dataset.countFrom) || 0;
    const startTs = performance.now();
    function tick(ts) {
      const p = Math.min(1, (ts - startTs) / dur);
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      const val = Math.round(startVal + (target - startVal) * eased);
      node.textContent = `${prefix}${val}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

/* --------------------------------------------------------------------------
   4. Tactile Spark Burst on Key Decisions / Training Steps
   -------------------------------------------------------------------------- */
export function spawnSparkBurst(x, y, color = '#2EE6D6', count = 14) {
  const layer = document.getElementById('spark-layer');
  if (!layer) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = 'spark-dot';
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    dot.style.color = color;
    dot.style.background = color;
    layer.appendChild(dot);

    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const speed = 42 + Math.random() * 68;
    const tx = Math.cos(angle) * speed;
    const ty = Math.sin(angle) * speed;

    dot.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1.1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0.15)`, opacity: 0 },
      ],
      {
        duration: 540 + Math.random() * 200,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'forwards',
      }
    ).onfinish = () => dot.remove();
  }
}
