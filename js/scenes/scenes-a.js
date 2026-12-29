/**
 * scenes-a.js — V13.0.0 Full-Bleed Cinema Poster P01 + P02–P05
 * - P01: Full-Bleed Architectural Cinema × Exhibition Poster Masthead (1120ms)
 * - P02: UNTOUCHED Benchmark (Monolith Split-Door & Slit-Scan Optical Refraction)
 * - P03: UNTOUCHED Benchmark (Chronos Scissor-Gate clamping 2026–2027 golden window)
 * - P04: Elastica Line-to-Ring (C¹ weld) + Radial Sky-Dome + 5-Row Full-Width Waterfall
 * - P05: Entrance-only diagonal axes (retract & hide at p>=0.98); 01↔06 UNTOUCHED
 * - Zero direct rAF / Zero setInterval / Zero layout reads inside render(p).
 * - All SVG <defs> IDs globally unique per scene (p02-*, p03-*, p04-*, p05-*).
 */
import {
  easeSpring,
  easeGravity,
  easeSnapClick,
  gaussianWave,
  lineToRingCoords,
  setGradientSweep,
  lerpColor,
  resolveThemeColor,
  lerpPathPoints,
  applyGlint,
  applyWatermarkDrift,
} from '../core/motion.js?v=15.0.0';

const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (p, a, b) => clamp01((p - a) / Math.max(0.001, b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function h(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'dataset') {
      for (const [dk, dv] of Object.entries(v)) node.dataset[dk] = String(dv);
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const c of children) {
    if (c !== null && c !== undefined && c !== false) {
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
  }
  return node;
}

function s(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    node.setAttribute(k === 'className' ? 'class' : k, String(v));
  }
  for (const c of children) {
    if (c !== null && c !== undefined && c !== false) node.appendChild(c);
  }
  return node;
}

function areaSpan(num) {
  return h('span', { className: 'area-pair' }, [
    h('span', { className: 'num-tabular', text: String(num) }),
    h('span', { className: 'area-unit', text: '㎡' }),
  ]);
}

function renderTextWithArea(text) {
  const parts = String(text).split(/(1000㎡|250㎡|200㎡|150㎡|100㎡)/g);
  const frag = document.createDocumentFragment();
  parts.forEach((p) => {
    if (/^\d+㎡$/.test(p)) frag.appendChild(areaSpan(p.replace('㎡', '')));
    else if (p) frag.appendChild(document.createTextNode(p));
  });
  return frag;
}

function retriggerClass(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

function makeHeader(ch) {
  const headline = ch.headline || ch.title;
  const summary = ch.shortSummary ?? ch.subtitle;
  return h('header', { className: 'scene-header' }, [
    h('p', { className: 'scene-kicker' }, [
      h('span', { text: ch.kicker }),
      ch.kickerSub ? h('span', { className: 'scene-kicker__sep', 'aria-hidden': 'true', text: '/' }) : null,
      ch.kickerSub ? h('span', { className: 'scene-kicker__sub', text: ch.kickerSub }) : null,
    ]),
    h('h2', { className: 'scene-title' }, [renderTextWithArea(headline)]),
    summary ? h('p', { className: 'scene-subtitle' }, [renderTextWithArea(summary)]) : null,
  ]);
}

// Text/layout containers always stay opacity: 1 (steady GPU transform — zero hitch!)
function applyLift(el, t, dy = 12) {
  if (!el) return;
  const e = easeOut(clamp01(t));
  const y = (1 - e) * dy;
  const tf = Math.abs(y) < 0.04 ? 'translate3d(0px, 0px, 0px)' : `translate3d(0px, ${y.toFixed(2)}px, 0px)`;
  if (el._liftTf !== tf) {
    el._liftTf = tf;
    el.style.transform = tf;
  }
  if (el._liftOp !== '1') {
    el._liftOp = '1';
    el.style.opacity = '1';
  }
}

function makeScrollCue(label, motion) {
  const mouseSvg = s('svg', {
    className: 'scroll-cue__mouse',
    width: '16',
    height: '22',
    viewBox: '0 0 16 22',
    fill: 'none',
    'aria-hidden': 'true',
  }, [
    s('rect', { x: '1', y: '1', width: '14', height: '20', rx: '7', stroke: 'currentColor', 'stroke-width': '1.4' }),
    s('rect', { className: 'scroll-cue__wheel', x: '6.8', y: '5', width: '2.4', height: '5', rx: '1.2', fill: 'currentColor' }),
  ]);

  const chev1 = s('svg', {
    className: 'scroll-cue__chev scroll-cue__chev--1',
    width: '12',
    height: '7',
    viewBox: '0 0 12 7',
    fill: 'none',
    'aria-hidden': 'true',
  }, [
    s('path', { d: 'M1.5 1.5L6 5.5L10.5 1.5', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  ]);

  const chev2 = s('svg', {
    className: 'scroll-cue__chev scroll-cue__chev--2',
    width: '12',
    height: '7',
    viewBox: '0 0 12 7',
    fill: 'none',
    'aria-hidden': 'true',
  }, [
    s('path', { d: 'M1.5 1.5L6 5.5L10.5 1.5', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  ]);

  return h('button', {
    type: 'button',
    className: 'scroll-cue',
    'aria-label': `${label}，进入下一幕`,
    onClick: () => motion?.stepBeat?.(1),
  }, [
    mouseSvg,
    h('span', { className: 'scroll-cue__label', text: label }),
    h('span', { className: 'scroll-cue__chevrons', 'aria-hidden': 'true' }, [chev1, chev2]),
  ]);
}

/* ==========================================================================
   P01 · Full-Bleed Architectural Cinema Poster (1120ms, rev 0.8×)
   - Letterbox bars retract → full-bleed dolly-out + 118° morning beam sweep
   - Masthead hairline draws center-out → monumental poster title & slogan
   - Bottom 4-cell architectural spec strip bars expand staggered
   - Zero opaque blades, zero boxed photo, zero pins/captions, permanently opacity: 1
   ========================================================================== */
export function mountP01(sec, ch, _store, motion) {
  const b = ch.blocks;

  // Full-bleed cinema background stage (direct child of #p01)
  const imgDark = h('img', {
    className: 'p01-hero-img p01-hero-img--dark',
    src: b.imgDark,
    alt: '“禾苗智创”青少年AI成长中心挑高中庭实景',
    loading: 'eager',
  });
  const imgLight = h('img', {
    className: 'p01-hero-img p01-hero-img--light',
    src: b.imgLight,
    alt: '“禾苗智创”青少年AI成长中心挑高中庭实景',
    loading: 'eager',
  });
  const morningBeam = h('div', { className: 'p01-morning-beam' });
  const cinemaMedia = h('div', { className: 'p01-cinema-media' }, [imgDark, imgLight, morningBeam]);
  const featherX = h('div', { className: 'p01-cinema-feather-x' });
  const featherY = h('div', { className: 'p01-cinema-feather-y' });
  const cinemaBg = h('div', { className: 'p01-cinema-bg', 'aria-hidden': 'true' }, [
    cinemaMedia,
    featherX,
    featherY,
  ]);

  // Cinema letterbox bars inside #p01 (never occlude Whisper Dock or top progress hairline)
  const letterboxTop = h('div', { className: 'p01-letterbox p01-letterbox--top', 'aria-hidden': 'true' });
  const letterboxBot = h('div', { className: 'p01-letterbox p01-letterbox--bottom', 'aria-hidden': 'true' });

  // Top Masthead
  const mastLeft = h('span', { className: 'p01-masthead__left', text: b.mastheadLeft });
  const mastLine = h('span', { className: 'p01-masthead__line', 'aria-hidden': 'true' });
  const mastRight = h('span', { className: 'p01-masthead__right' }, [renderTextWithArea(b.mastheadRight)]);
  const masthead = h('header', { className: 'p01-masthead' }, [mastLeft, mastLine, mastRight]);

  // Middle Monumental Poster Hero
  const kickerEl = h('div', { className: 'p01-poster-kicker' }, [
    h('span', { className: 'brand-dots', 'aria-hidden': 'true' }, [
      h('span', { className: 'brand-dot brand-dot--cyan' }),
      h('span', { className: 'brand-dot brand-dot--amber' }),
    ]),
    h('span', { text: b.kickerLabel }),
  ]);
  const titleEl = h('h1', { className: 'p01-poster-title' }, [
    h('span', { className: 'p01-poster-title__main', text: b.titleMain }),
    h('span', { className: 'p01-poster-title__sub', text: b.titleSub }),
  ]);
  const titleRuler = h('span', { className: 'p01-title-ruler', 'aria-hidden': 'true' });
  const sloganEl = h('p', { className: 'p01-poster-slogan', text: b.slogan });
  const hero = h('div', { className: 'p01-poster-hero' }, [kickerEl, titleEl, titleRuler, sloganEl]);

  // Bottom Full-Width 4-Cell Architectural Spec Strip
  const specBars = [];
  const specCells = b.specs.map((item) => {
    const bar = h('span', { className: 'p01-spec-bar', 'aria-hidden': 'true' });
    specBars.push(bar);
    return h('div', { className: 'p01-spec-cell' }, [
      bar,
      h('div', { className: 'p01-spec-head' }, [
        h('span', { className: 'p01-spec-num num-tabular', text: item.num }),
        h('div', { className: 'p01-spec-val' }, [renderTextWithArea(item.value)]),
      ]),
      h('div', { className: 'p01-spec-desc', text: item.label }),
    ]);
  });
  const specStrip = h('div', { className: 'p01-spec-strip' }, specCells);

  const scrollCue = makeScrollCue('向下滑动 · 开启汇报', motion);
  const inner = h('div', { className: 'scene-inner p01-poster-inner' }, [masthead, hero, specStrip, scrollCue]);
  sec.append(cinemaBg, letterboxTop, letterboxBot, inner);

  let lastScaleTf = '';
  let lastLbTf = '';
  let lastBeamTf = '';
  let lastBeamOp = '';
  let lastMastTf = '';
  let lastRulerTf = '';
  let lastCueOp = '';
  const lastBarTfs = ['', '', '', ''];

  motion?.registerBeat(sec, {
    duration: 1120,
    render(p) {
      // 1. Cinema letterbox bars retract smoothly (p: 0 -> 0.56, easeOutQuad)
      const lbT = seg(p, 0, 0.56);
      const lbScale = (1 - lbT) * (1 - lbT);
      const lbTf = lbScale <= 0.002 ? 'scaleY(0)' : `scaleY(${lbScale.toFixed(4)})`;
      if (lbTf !== lastLbTf) {
        lastLbTf = lbTf;
        letterboxTop.style.transform = lbTf;
        letterboxBot.style.transform = lbTf;
      }

      // 2. Full-bleed atrium optical dolly-out (scale 1.09 -> 1.00) + 118° morning beam sweep
      const revealP = easeOut(seg(p, 0, 0.80));
      const sc = lerp(1.09, 1.0, revealP);
      const scaleTf = Math.abs(sc - 1) < 0.0004 ? 'scale(1)' : `scale(${sc.toFixed(4)})`;
      if (scaleTf !== lastScaleTf) {
        lastScaleTf = scaleTf;
        imgDark.style.transform = scaleTf;
        imgLight.style.transform = scaleTf;
      }

      const beamT = seg(p, 0, 0.80);
      const beamOpNum = beamT <= 0.005 || beamT >= 0.995 ? 0 : Math.sin(beamT * Math.PI) * 0.90;
      const beamOp = beamOpNum.toFixed(3);
      if (beamOp !== lastBeamOp) {
        lastBeamOp = beamOp;
        morningBeam.style.opacity = beamOp;
      }
      const beamTf = `translate3d(${lerp(52, -68, easeOut(beamT)).toFixed(2)}%, ${lerp(-5, 5, beamT).toFixed(2)}%, 0px)`;
      if (beamTf !== lastBeamTf) {
        lastBeamTf = beamTf;
        morningBeam.style.transform = beamTf;
      }

      // 3. Masthead hairline center-out + monumental typography baseline settle (ALWAYS opacity: 1)
      const mastTf = `scaleX(${easeOut(seg(p, 0.06, 0.58)).toFixed(4)})`;
      if (mastTf !== lastMastTf) {
        lastMastTf = mastTf;
        mastLine.style.transform = mastTf;
      }
      applyLift(masthead, seg(p, 0.04, 0.44), 8);
      applyLift(kickerEl, seg(p, 0.06, 0.42), 10);
      applyLift(titleEl, seg(p, 0.08, 0.48), 12);
      const rulerTf = `scaleX(${easeOut(seg(p, 0.16, 0.68)).toFixed(4)})`;
      if (rulerTf !== lastRulerTf) {
        lastRulerTf = rulerTf;
        titleRuler.style.transform = rulerTf;
      }
      applyLift(sloganEl, seg(p, 0.18, 0.58), 10);

      // 4. Bottom 4-cell spec strip staggered top bars + crisp settle (ALWAYS opacity: 1)
      specCells.forEach((cell, i) => {
        const s0 = 0.34 + i * 0.10;
        const s1 = s0 + 0.30;
        const barP = easeSpring(seg(p, s0, s1), 0.025);
        const barTf = barP >= 0.999 ? 'scaleX(1)' : `scaleX(${Math.max(0, barP).toFixed(4)})`;
        if (barTf !== lastBarTfs[i]) {
          lastBarTfs[i] = barTf;
          specBars[i].style.transform = barTf;
        }
        applyLift(cell, seg(p, s0, s1), 8);
      });

      const cueOp = lerp(0.68, 1, easeOut(seg(p, 0.28, 0.92))).toFixed(3);
      if (cueOp !== lastCueOp) {
        lastCueOp = cueOp;
        scrollCue.style.opacity = cueOp;
      }
    },
  });
}

/* ==========================================================================
   P02 · Positioning (950ms) — Giant 1000㎡ Watermark + 3-Line Convergence
   ========================================================================== */
export function mountP02(sec, ch, _store, motion) {
  const b = ch.blocks;
  const watermark = h('span', { className: 'scene-watermark', 'aria-hidden': 'true', text: '1000㎡' });
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body' });

  const hero = h('p', { className: 'p02-hero' });
  const tokenMap = new Map();
  let lensRefractEl = null;
  let lensBarEl = null;
  b.heroSegments.forEach((segItem) => {
    const sp = h('span', { className: segItem.key ? 'p02-token' : '' });
    if (segItem.key === 'space') {
      sp.classList.add('is-space');
      // Aria-hidden slit-scan refractive clone intentionally omits .area-pair class
      lensRefractEl = h('span', { className: 'p02-lens-refract', 'aria-hidden': 'true' }, [
        h('span', { className: 'num-tabular', text: '1000' }),
        h('span', { className: 'area-unit', text: '㎡' }),
      ]);
      lensBarEl = h('span', { className: 'p02-lens-bar', 'aria-hidden': 'true' });
      const lensHost = h('span', { className: 'p02-lens-host' }, [areaSpan('1000'), lensRefractEl, lensBarEl]);
      sp.appendChild(lensHost);
    } else {
      sp.textContent = segItem.text;
    }
    if (segItem.key && segItem.key !== 'space') tokenMap.set(segItem.key, sp);
    hero.appendChild(sp);
    if (segItem.lineBreak) hero.appendChild(h('br'));
  });
  const doorStage = h('div', { className: 'p02-door-stage', 'aria-hidden': 'true' }, [
    h('span', { className: 'p02-door-jamb p02-door-jamb--l' }),
    h('span', { className: 'p02-door-jamb p02-door-jamb--r' }),
  ]);
  const doorSeam = h('span', { className: 'p02-door-seam', 'aria-hidden': 'true' });
  const anchorCharge = h('span', { className: 'p02-anchor-charge', 'aria-hidden': 'true' });
  const anchorGlint = h('span', { className: 'm-glint-layer', 'aria-hidden': 'true' });
  const anchorBox = h('div', { className: 'p02-anchor m-glint-host' }, [doorStage, doorSeam, anchorCharge, anchorGlint, hero]);
  body.appendChild(anchorBox);

  const convPathsData = [
    { d: 'M150,42 C150,14 450,28 450,2', color: 'var(--accent-cyan)' },
    { d: 'M450,42 L450,2', color: 'var(--accent-amber)' },
    { d: 'M750,42 C750,14 450,28 450,2', color: 'var(--accent-cyan)' },
  ];
  const convDefs = s('defs');
  const convGrads = convPathsData.map((pd, i) => {
    const grad = s('linearGradient', { id: `p02-grad-beam-${i}`, x1: '0%', y1: '100%', x2: '0%', y2: '0%' }, [
      s('stop', { offset: '0', 'stop-color': pd.color, 'stop-opacity': '0.18' }),
      s('stop', { offset: '0.6', 'stop-color': pd.color, 'stop-opacity': '0.95' }),
      s('stop', { offset: '0.9', 'stop-color': '#FFFFFF', 'stop-opacity': '0.85' }),
      s('stop', { offset: '1', 'stop-color': pd.color, 'stop-opacity': '0' }),
    ]);
    convDefs.appendChild(grad);
    return grad;
  });
  const convSvg = s('svg', {
    className: 'p02-converge-svg', viewBox: '0 0 900 44', preserveAspectRatio: 'none', 'aria-hidden': 'true',
  }, [convDefs]);
  const convPaths = convPathsData.map((_pd, i) => {
    const p = s('path', {
      d: convPathsData[i].d, fill: 'none', stroke: `url(#p02-grad-beam-${i})`, 'stroke-width': '1.6', 'vector-effect': 'non-scaling-stroke',
    });
    convSvg.appendChild(p);
    return p;
  });
  const convHub = s('circle', { cx: '450', cy: '3', r: '3.5', fill: 'var(--accent-cyan)' });
  convSvg.appendChild(convHub);
  const convWrap = h('div', { className: 'p02-converge-wrap' }, [convSvg]);
  body.appendChild(convWrap);

  const colsWrap = h('div', { className: 'p02-cols p02-cols--passive' });
  const colEls = b.pillars.map((p, idx) => {
    const col = h('div', { className: 'p02-col p02-col--passive', dataset: { active: String(idx === 0) } }, [
      h('div', { className: 'p02-col__head' }, [
        h('div', { className: 'p02-col__title-wrap' }, [
          h('span', { className: 'p02-col__num num-tabular', text: p.num }),
          h('span', { className: 'p02-col__title', text: p.label }),
        ]),
        h('span', { className: 'p02-col__keyword', text: p.keyword }),
      ]),
      h('p', { className: 'p02-col__body', text: p.summary }),
    ]);
    colsWrap.appendChild(col);
    return col;
  });
  body.appendChild(colsWrap);
  const scrollCue = makeScrollCue('继续向下滑动', motion);
  inner.append(body, scrollCue);
  sec.append(watermark, inner);

  motion?.registerBeat(sec, {
    duration: 1000,
    render(p) {
      applyWatermarkDrift(watermark, p, { dx: 12, scaleFrom: 1.032 });
      applyLift(header, seg(p, 0, 0.34), 8);

      // Monolith Split-Door: opens symmetrically from a crisp 2px center light slit
      const doorP = easeOut(seg(p, 0, 0.55));
      const doorInset = lerp(49.6, 0, doorP);
      doorStage.style.clipPath = `inset(0 ${doorInset.toFixed(2)}% 0 ${doorInset.toFixed(2)}%)`;
      doorSeam.style.opacity = (1 - easeOut(seg(p, 0.14, 0.44))).toFixed(3);
      anchorBox.style.opacity = '1';
      anchorBox.style.transform = 'translate3d(0px, 0px, 0px)';

      const chargeP = seg(p, 0.42, 0.84);
      anchorCharge.style.opacity = (Math.sin(chargeP * Math.PI) * 0.65).toFixed(3);
      anchorCharge.style.transform = `scale(${lerp(0.45, 1.85, easeOut(chargeP)).toFixed(3)})`;
      applyGlint(anchorGlint, p, [0.62, 0.96]);

      // Optical slit-scan refraction lens sweeping across 1000㎡
      const lensP = seg(p, 0.42, 0.96);
      if (lensRefractEl && lensBarEl) {
        if (lensP <= 0.005 || lensP >= 0.995) {
          lensRefractEl.style.opacity = '0';
          lensRefractEl.style.clipPath = 'inset(0 100% 0 0)';
          lensBarEl.style.opacity = '0';
        } else {
          const slitL = lerp(-26, 100, lensP);
          const clipL = Math.max(0, slitL);
          const clipR = Math.max(0, 100 - (slitL + 26));
          lensRefractEl.style.opacity = '1';
          lensRefractEl.style.clipPath = `inset(0 ${clipR.toFixed(1)}% 0 ${clipL.toFixed(1)}%)`;
          lensBarEl.style.opacity = '0.9';
          lensBarEl.style.left = `${Math.max(0, Math.min(100, slitL + 13)).toFixed(1)}%`;
        }
      }

      const drawP = easeOut(seg(p, 0.16, 0.72));
      convWrap.style.clipPath = `inset(${((1 - drawP) * 100).toFixed(2)}% 0 0 0)`;
      convWrap.style.opacity = drawP > 0.01 ? '1' : '0';
      convGrads.forEach((gr, i) => {
        const gp = easeOut(seg(p, 0.16 + i * 0.05, 0.74 + i * 0.05));
        setGradientSweep(gr, gp, { type: 'beam', tail: 0.42, tip: 0.08 });
      });
      convPaths.forEach((cp) => { cp.style.opacity = drawP <= 0.01 ? '0' : '1'; });
      convHub.style.opacity = seg(p, 0.56, 0.88).toFixed(3);

      // Columns push symmetrically outward synced with split door
      const pushP = easeOut(seg(p, 0.04, 0.58));
      colEls.forEach((el, i) => {
        const dx = i === 0 ? lerp(22, 0, pushP) : i === 2 ? lerp(-22, 0, pushP) : 0;
        el.style.opacity = '1';
        el.style.transform = `translate3d(${dx.toFixed(2)}px, 0, 0)`;
      });
      scrollCue.style.opacity = lerp(0.55, 1, easeOut(seg(p, 0.3, 0.9))).toFixed(3);
    },
  });
}

/* ==========================================================================
   P03 · Dual-Curve Window (1050ms) — Giant Year Watermark + Curves + Probe
   ========================================================================== */
export function mountP03(sec, ch, _store, motion) {
  const b = ch.blocks;
  const watermark = h('span', { className: 'scene-watermark', 'aria-hidden': 'true', text: '2026—2030' });
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body' });
  const cols = h('div', { className: 'p03-cols' });
  const colNodes = [];
  const bulletEls = [];

  function makeCol(data, cls, isAmber) {
    const ul = h('ul', { className: 'p03-bullets' });
    data.bullets.forEach((bl) => {
      const li = h('li', { className: bl.key ? 'is-key' : '', text: bl.text });
      ul.appendChild(li);
      bulletEls.push({ el: li, anchor: bl.anchor });
    });
    const node = h('div', { className: `p03-col ${cls}` }, [
      h('span', { className: isAmber ? 'meta-tag meta-tag--amber' : 'meta-tag', style: 'align-self:flex-start', text: data.badge }),
      h('div', { className: 'p03-kpi-row' }, [
        h('span', { className: 'p03-kpi', text: data.kpi }),
        h('span', { className: 'p03-kpi-label', text: data.kpiLabel }),
      ]),
      ul,
    ]);
    colNodes.push(node);
    return node;
  }

  cols.append(makeCol(b.policy, 'p03-col--policy', false), makeCol(b.signal, 'p03-col--signal', true));
  body.appendChild(cols);

  const chartWrap = h('div', { className: 'p03-chart-wrap p03-chart-wrap--v6' });
  const svg = s('svg', { className: 'p03-svg p03-svg--desktop', viewBox: '0 0 960 190', role: 'img', 'aria-label': '2026至2030双轨时间窗口交汇图' });
  const areaClipRect = s('rect', { x: '60', y: '0', width: '0', height: '160' });
  svg.appendChild(s('defs', {}, [
    s('linearGradient', { id: 'p03-grad-cyan-area', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.26' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0' }),
    ]),
    s('linearGradient', { id: 'p03-grad-amber-area', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.25' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0' }),
    ]),
    s('linearGradient', { id: 'p03-grad-window', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.03' }),
      s('stop', { offset: '25%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.16' }),
      s('stop', { offset: '85%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.12' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.02' }),
    ]),
    s('clipPath', { id: 'p03-clip-area' }, [areaClipRect]),
  ]));

  const goldenRect = s('rect', {
    className: 'p03-golden-band-v7',
    x: '118', y: '22', width: '306', height: '130',
    fill: 'url(#p03-grad-window)', opacity: '0',
  });
  const zLbl = s('text', {
    x: '271', y: '38', 'text-anchor': 'middle',
    fill: 'var(--accent-amber-text)', 'font-size': '12', 'font-weight': '600',
  });
  zLbl.textContent = '2026–2027 成果高可见度窗口';

  const axisLine = s('line', {
    pathLength: '1', 'stroke-dasharray': '1 1',
    x1: '60', y1: '152', x2: '900', y2: '152',
    stroke: 'var(--svg-stroke)', 'stroke-width': '1',
  });

  const cyanD = 'M60,130 C240,120 440,84 640,56 C760,40 825,34 890,30';
  const cyanArea = s('path', { d: `${cyanD} L890,152 L60,152 Z`, fill: 'url(#p03-grad-cyan-area)', 'clip-path': 'url(#p03-clip-area)' });
  const cyanCurve = s('path', {
    className: 'p03-scrub-path', pathLength: '1', 'stroke-dasharray': '1 1',
    d: cyanD, fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '2.4', 'stroke-linecap': 'round',
  });

  const amberD = 'M60,54 C200,50 325,56 420,76 C495,94 532,126 560,150 L890,150';
  const amberArea = s('path', { d: `${amberD} L890,152 L60,152 Z`, fill: 'url(#p03-grad-amber-area)', 'clip-path': 'url(#p03-clip-area)' });
  const amberCurve = s('path', {
    className: 'p03-scrub-path', pathLength: '1', 'stroke-dasharray': '1 1',
    d: amberD, fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '2.4', 'stroke-linecap': 'round',
  });

  // Diamond -> circle morph at intersection (458, 86)
  const INTERSECT_DIAMOND = [
    ['M', 458, 72], ['L', 472, 86], ['L', 458, 100], ['L', 444, 86], ['Z'],
  ];
  const INTERSECT_CIRCLE = [
    ['M', 458, 74], ['L', 467, 77], ['L', 470, 86], ['L', 458, 98], ['Z'],
  ];
  const intersectMorph = s('path', {
    d: lerpPathPoints(INTERSECT_DIAMOND, INTERSECT_CIRCLE, 1),
    fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '1.2',
  });
  const intersectDot = s('circle', { cx: '458', cy: '86', r: '4.5', fill: 'var(--accent-amber)' });
  const intersectRing = s('circle', { cx: '458', cy: '86', r: '12', fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '1' });

  const probe = s('g', { className: 'p03-probe-v6' }, [
    s('line', { x1: '0', y1: '20', x2: '0', y2: '152', stroke: 'var(--ink-primary)', 'stroke-width': '1.2', 'stroke-dasharray': '3 3' }),
    s('circle', { cx: '0', cy: '152', r: '3.5', fill: 'var(--accent-cyan-text)' }),
  ]);

  svg.append(goldenRect, zLbl, axisLine, cyanArea, cyanCurve, amberArea, amberCurve, intersectMorph, intersectRing, intersectDot, probe);

  const axisNodes = new Map();
  const anchors = b.anchors || [];
  anchors.forEach((a) => {
    const g = s('g', { className: 'p03-axis-tick' });
    const dot = s('circle', { cx: String(a.x), cy: '152', r: '4.5', fill: a.side === 'policy' ? 'var(--accent-cyan)' : 'var(--accent-amber)' });
    const txt = s('text', { x: String(a.x), y: '176', 'text-anchor': 'middle', fill: 'var(--svg-muted)', 'font-size': '12', 'font-weight': '600', 'font-family': 'var(--font-num)' });
    txt.textContent = a.label;
    g.append(dot, txt);
    svg.appendChild(g);
    axisNodes.set(a.key, { dot, txt, x: a.x });
  });

  // Mobile-dedicated proportional SVG (420x220, 1.91:1 -> >= 10px readable text on 375/390/580px!)
  const mobSvg = s('svg', { className: 'p03-svg p03-svg--mobile', viewBox: '0 0 420 220', role: 'img', 'aria-label': '2026至2030双轨时间窗口交汇图' });
  const mobAreaClipRect = s('rect', { x: '24', y: '0', width: '0', height: '182' });
  mobSvg.appendChild(s('defs', {}, [
    s('linearGradient', { id: 'p03m-grad-cyan-area', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.26' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0' }),
    ]),
    s('linearGradient', { id: 'p03m-grad-amber-area', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.25' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0' }),
    ]),
    s('linearGradient', { id: 'p03m-grad-window', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.03' }),
      s('stop', { offset: '25%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.16' }),
      s('stop', { offset: '85%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.12' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.02' }),
    ]),
    s('clipPath', { id: 'p03m-clip-area' }, [mobAreaClipRect]),
  ]));

  const mobGoldenRect = s('rect', {
    className: 'p03-golden-band-v7',
    x: '56', y: '24', width: '144', height: '154',
    fill: 'url(#p03m-grad-window)', opacity: '0',
  });
  const mobZLbl = s('text', {
    x: '128', y: '40', 'text-anchor': 'middle',
    fill: 'var(--accent-amber-text)', 'font-size': '12', 'font-weight': '600',
  });
  mobZLbl.textContent = '2026–2027 黄金窗口';

  const mobAxisLine = s('line', {
    pathLength: '1', 'stroke-dasharray': '1 1',
    x1: '24', y1: '178', x2: '396', y2: '178',
    stroke: 'var(--svg-stroke)', 'stroke-width': '1',
  });

  const mobCyanD = 'M24,152 C110,140 205,98 295,64 C345,46 370,38 394,32';
  const mobCyanArea = s('path', { d: `${mobCyanD} L394,178 L24,178 Z`, fill: 'url(#p03m-grad-cyan-area)', 'clip-path': 'url(#p03m-clip-area)' });
  const mobCyanCurve = s('path', {
    className: 'p03-scrub-path', pathLength: '1', 'stroke-dasharray': '1 1',
    d: mobCyanD, fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '2.4', 'stroke-linecap': 'round',
  });

  const mobAmberD = 'M24,62 C92,58 155,66 196,90 C232,110 256,148 276,176 L394,176';
  const mobAmberArea = s('path', { d: `${mobAmberD} L394,178 L24,178 Z`, fill: 'url(#p03m-grad-amber-area)', 'clip-path': 'url(#p03m-clip-area)' });
  const mobAmberCurve = s('path', {
    className: 'p03-scrub-path', pathLength: '1', 'stroke-dasharray': '1 1',
    d: mobAmberD, fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '2.4', 'stroke-linecap': 'round',
  });

  const mobIntersectDot = s('circle', { cx: '206', cy: '98', r: '4.5', fill: 'var(--accent-amber)' });
  const mobIntersectRing = s('circle', { cx: '206', cy: '98', r: '11', fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '1' });

  const mobProbe = s('g', { className: 'p03-probe-v6' }, [
    s('line', { x1: '0', y1: '46', x2: '0', y2: '178', stroke: 'var(--ink-primary)', 'stroke-width': '1.2', 'stroke-dasharray': '3 3' }),
    s('circle', { cx: '0', cy: '178', r: '3.5', fill: 'var(--accent-cyan-text)' }),
  ]);

  mobSvg.append(mobGoldenRect, mobZLbl, mobAxisLine, mobCyanArea, mobCyanCurve, mobAmberArea, mobAmberCurve, mobIntersectRing, mobIntersectDot, mobProbe);

  const mobTicks = [
    { key: '2026.04', x: 46, top: '2026.04', sub: '政策印发', color: 'var(--accent-cyan)' },
    { key: '2026-2027', x: 148, top: '2026–2027', sub: '黄金窗口', color: 'var(--accent-amber)' },
    { key: '2028', x: 276, top: '2028', sub: '停招特长生', color: 'var(--accent-amber)' },
    { key: '2030', x: 378, top: '2030', sub: '全面普及', color: 'var(--accent-cyan)' },
  ];
  const mobAxisNodes = new Map();
  mobTicks.forEach((tk) => {
    const g = s('g', { className: 'p03-axis-tick' });
    const dot = s('circle', { cx: String(tk.x), cy: '178', r: '4', fill: tk.color });
    const tTop = s('text', { x: String(tk.x), y: '197', 'text-anchor': 'middle', fill: 'var(--svg-muted)', 'font-size': '12.5', 'font-weight': '600', 'font-family': 'var(--font-num)' });
    tTop.textContent = tk.top;
    const tSub = s('text', { x: String(tk.x), y: '213', 'text-anchor': 'middle', fill: 'var(--svg-muted)', 'font-size': '12', 'font-weight': '500' });
    tSub.textContent = tk.sub;
    g.append(dot, tTop, tSub);
    mobSvg.appendChild(g);
    mobAxisNodes.set(tk.key, { dot, tTop, tSub });
  });

  const gateLeft = h('div', { className: 'p03-gate p03-gate--left' });
  const gateRight = h('div', { className: 'p03-gate p03-gate--right' });
  const gatesLayer = h('div', { className: 'p03-gates', 'aria-hidden': 'true' }, [gateLeft, gateRight]);

  chartWrap.append(svg, mobSvg, gatesLayer);
  body.appendChild(chartWrap);
  const scrollCue = makeScrollCue('继续向下滑动', motion);
  inner.append(body, scrollCue);
  sec.append(watermark, inner);

  let isMobileCached = window.innerWidth <= 860;

  const renderDesktopChart = (p, activeKey, drawP, curveOp, areaOp, bandP, crossOp, probeP) => {
    const axisP = easeOut(seg(p, 0.14, 0.44));
    axisLine.style.opacity = axisP > 0.01 ? '1' : '0';
    axisLine.style.strokeDashoffset = (1 - axisP).toFixed(4);
    cyanCurve.style.opacity = curveOp;
    amberCurve.style.opacity = curveOp;
    cyanCurve.style.strokeDashoffset = (1 - drawP).toFixed(4);
    amberCurve.style.strokeDashoffset = (1 - drawP).toFixed(4);
    areaClipRect.setAttribute('width', (drawP * 840).toFixed(1));
    cyanArea.style.opacity = areaOp;
    amberArea.style.opacity = areaOp;

    goldenRect.style.transform = `scaleY(${bandP.toFixed(4)})`;
    goldenRect.style.opacity = bandP > 0.01 ? bandP.toFixed(3) : '0';
    zLbl.style.opacity = seg(p, 0.56, 0.84).toFixed(3);

    const morphP = seg(p, 0.60, 0.94);
    intersectDot.style.opacity = crossOp.toFixed(3);
    intersectMorph.setAttribute('d', lerpPathPoints(INTERSECT_DIAMOND, INTERSECT_CIRCLE, easeOut(morphP)));
    intersectMorph.style.opacity = (crossOp * (1 - morphP * 0.82)).toFixed(3);
    intersectRing.style.opacity = (seg(p, 0.74, 0.98) * 0.72).toFixed(3);

    const px = lerp(118, 325, probeP);
    probe.style.transform = `translate3d(${px.toFixed(2)}px, 0, 0)`;
    probe.style.opacity = seg(p, 0.40, 0.58).toFixed(3);

    axisNodes.forEach(({ dot, txt }, k) => {
      dot.setAttribute('r', k === activeKey ? '6.5' : '4.5');
      txt.setAttribute('fill', k === activeKey ? 'var(--svg-ink)' : 'var(--svg-muted)');
    });
  };

  const renderMobileChart = (p, activeKey, drawP, curveOp, areaOp, bandP, crossOp, probeP) => {
    const axisP = easeOut(seg(p, 0.14, 0.44));
    mobAxisLine.style.opacity = axisP > 0.01 ? '1' : '0';
    mobAxisLine.style.strokeDashoffset = (1 - axisP).toFixed(4);
    mobCyanCurve.style.opacity = curveOp;
    mobAmberCurve.style.opacity = curveOp;
    mobCyanCurve.style.strokeDashoffset = (1 - drawP).toFixed(4);
    mobAmberCurve.style.strokeDashoffset = (1 - drawP).toFixed(4);
    mobAreaClipRect.setAttribute('width', (drawP * 372).toFixed(1));
    mobCyanArea.style.opacity = areaOp;
    mobAmberArea.style.opacity = areaOp;

    mobGoldenRect.style.transform = `scaleY(${bandP.toFixed(4)})`;
    mobGoldenRect.style.opacity = bandP > 0.01 ? bandP.toFixed(3) : '0';
    mobZLbl.style.opacity = seg(p, 0.56, 0.84).toFixed(3);

    mobIntersectDot.style.opacity = crossOp.toFixed(3);
    mobIntersectRing.style.opacity = (seg(p, 0.74, 0.98) * 0.72).toFixed(3);

    const mpx = lerp(56, 148, probeP);
    mobProbe.style.transform = `translate3d(${mpx.toFixed(2)}px, 0, 0)`;
    mobProbe.style.opacity = seg(p, 0.40, 0.58).toFixed(3);

    mobAxisNodes.forEach(({ dot, tTop, tSub }, k) => {
      dot.setAttribute('r', k === activeKey ? '5.5' : '4');
      const fillCol = k === activeKey ? 'var(--svg-ink)' : 'var(--svg-muted)';
      tTop.setAttribute('fill', fillCol);
      tSub.setAttribute('fill', fillCol);
    });
  };

  motion?.registerBeat(sec, {
    duration: 1080,
    onPrepare() {
      isMobileCached = window.innerWidth <= 860;
    },
    render(p) {
      applyWatermarkDrift(watermark, p, { dx: -16, scaleFrom: 1.04 });
      applyLift(header, seg(p, 0, 0.34), 8);
      colNodes.forEach((c, i) => applyLift(c, seg(p, 0.04 + i * 0.08, 0.40 + i * 0.08), 10));

      // Chronos Scissor-Gate: physically clamps timeline into 2026–2027 bright window
      const gateP = easeOut(seg(p, 0, 0.72));
      gateLeft.style.transform = `translate3d(${lerp(-100, 0, gateP).toFixed(2)}%, 0, 0)`;
      gateRight.style.transform = `translate3d(${lerp(100, 0, gateP).toFixed(2)}%, 0, 0)`;

      const drawP = easeOut(seg(p, 0.28, 0.80));
      const curveOp = drawP > 0.01 ? '1' : '0';
      const areaOp = drawP > 0.01 ? seg(p, 0.32, 0.72).toFixed(3) : '0';
      const bandP = easeOut(seg(p, 0.38, 0.74));
      const crossOp = seg(p, 0.58, 0.80);
      const probeP = easeOut(seg(p, 0.48, 0.98));
      const activeKey = p > 0.62 ? '2026-2027' : null;

      if (p >= 0.999) {
        renderDesktopChart(p, activeKey, drawP, curveOp, areaOp, bandP, crossOp, probeP);
        renderMobileChart(p, activeKey, drawP, curveOp, areaOp, bandP, crossOp, probeP);
      } else if (isMobileCached) {
        renderMobileChart(p, activeKey, drawP, curveOp, areaOp, bandP, crossOp, probeP);
      } else {
        renderDesktopChart(p, activeKey, drawP, curveOp, areaOp, bandP, crossOp, probeP);
      }

      bulletEls.forEach(({ el, anchor }) => el.classList.toggle('is-lit', activeKey === anchor));
      scrollCue.style.opacity = lerp(0.55, 1, easeOut(seg(p, 0.3, 0.9))).toFixed(3);
    },
  });
}

/* ==========================================================================
   P04 · Brand Upgrade (1100ms) — 60fps GPU Ring + Centered Bottom Status
   ========================================================================== */
export function mountP04(sec, ch, store, motion) {
  const b = ch.blocks;
  const watermark = h('span', { className: 'scene-watermark', 'aria-hidden': 'true', text: '360°' });
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body' });
  const grid = h('div', { className: 'p04-grid' });

  const ringSide = h('div', { className: 'p04-ring-side' });
  const svg = s('svg', {
    className: 'p04-svg p04-svg--interactive',
    viewBox: '0 0 320 320',
    role: 'slider',
    tabindex: '0',
    'aria-label': '东栅11个社区由暑期弧演化为全年常态阵地',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    'aria-valuenow': '0',
  });

  // Radial mineral-cyan sky-dome disc + outer 12-month graduation ring (unique ID p04-grad-dome)
  const domeGrad = s('radialGradient', { id: 'p04-grad-dome', cx: '50%', cy: '50%', r: '50%' }, [
    s('stop', { offset: '0%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.28' }),
    s('stop', { offset: '58%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.13' }),
    s('stop', { offset: '100%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.02' }),
  ]);
  const domeDisc = s('circle', { className: 'p04-dome-disc', cx: '160', cy: '160', r: '116', fill: 'url(#p04-grad-dome)', opacity: '0' });
  const monthRing = s('g', { className: 'p04-month-ring' }, [
    s('circle', { cx: '160', cy: '160', r: '138', fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.45', 'stroke-dasharray': '2 5' }),
  ]);
  // Subtle architectural degree ticks outside ring (12 months)
  for (let i = 0; i < 12; i++) {
    const ang = (i * 30 - 90) * (Math.PI / 180);
    const x1 = 160 + Math.cos(ang) * 128;
    const y1 = 160 + Math.sin(ang) * 128;
    const x2 = 160 + Math.cos(ang) * 138;
    const y2 = 160 + Math.sin(ang) * 138;
    monthRing.appendChild(s('line', {
      x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1),
      stroke: 'var(--accent-cyan-text)', 'stroke-width': i % 3 === 0 ? '1.8' : '1', 'stroke-opacity': i % 3 === 0 ? '0.82' : '0.52',
    }));
  }
  svg.append(s('defs', {}, [domeGrad]), domeDisc, monthRing);

  svg.appendChild(s('circle', {
    cx: '160', cy: '160', r: '118',
    fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-dasharray': '3 6',
  }));

  const arcSpine = s('path', {
    className: 'p04-arc-v6',
    d: 'M42,42 L278,42',
    fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '3', 'stroke-linecap': 'round',
  });
  const arcSeam = s('path', {
    className: 'p04-arc-seam',
    pathLength: '1',
    'stroke-dasharray': '1 1',
    'stroke-dashoffset': '1',
    d: 'M193.2,273.2 A118,118 0 0,1 126.8,273.2',
    fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '3', 'stroke-linecap': 'round',
    opacity: '0',
  });
  svg.append(arcSpine, arcSeam);

  const nodes = [];
  for (let i = 0; i < 11; i++) {
    const isAmber = i % 3 === 0;
    const nodeG = s('g', { className: 'p04-gpu-node' });
    const spoke = s('line', {
      x1: '0', y1: '0', x2: '0', y2: '60',
      stroke: isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)', 'stroke-width': '1', 'stroke-opacity': '0',
    });
    const halo = s('circle', { cx: '0', cy: '0', r: '10', fill: isAmber ? 'var(--accent-amber-soft)' : 'var(--accent-cyan-soft)' });
    const dot = s('circle', { cx: '0', cy: '0', r: '5.5', fill: isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)', style: 'transform-origin:center;transform-box:fill-box' });
    nodeG.append(spoke, halo, dot);
    svg.appendChild(nodeG);
    nodes.push({ g: nodeG, spoke, dot, idx: i });
  }

  const hubCircle = s('circle', { cx: '160', cy: '160', r: '48', fill: 'var(--svg-surface)', stroke: 'var(--accent-amber)', 'stroke-width': '1.6' });
  const hubSummer = s('g', { className: 'p04-hub-group' }, [
    (() => { const t = s('text', { x: '160', y: '155', 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '14', 'font-weight': '700' }); t.textContent = '禾苗之夏'; return t; })(),
    (() => { const t = s('text', { x: '160', y: '175', 'text-anchor': 'middle', fill: 'var(--accent-amber-text)', 'font-size': '11.5', 'font-weight': '600' }); t.textContent = '暑期短期弧'; return t; })(),
  ]);
  const hubFull = s('g', { className: 'p04-hub-group' }, [
    (() => { const t = s('text', { x: '160', y: '155', 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '14', 'font-weight': '700' }); t.textContent = '禾苗智创'; return t; })(),
    (() => { const t = s('text', { x: '160', y: '175', 'text-anchor': 'middle', fill: 'var(--accent-cyan-text)', 'font-size': '11.5', 'font-weight': '600' }); t.textContent = '360° 全年阵地'; return t; })(),
  ]);
  svg.append(hubCircle, hubSummer, hubFull);
  ringSide.appendChild(svg);

  // FIXED: Centered status evolution readout directly below SVG ring
  const stateTextEl = h('span', { className: 'p04-status-text', text: '暑期短期集中' });
  const pctBadge = h('span', { className: 'p04-status-pct num-tabular', text: '0%' });
  const statusCenter = h('div', { className: 'p04-status-center' }, [
    h('div', { className: 'p04-status-line' }, [stateTextEl, pctBadge]),
  ]);
  ringSide.appendChild(statusCenter);

  const ledger = h('div', { className: 'p04-ledger p04-ledger--v6' }, [
    h('div', { className: 'p04-thead' }, [
      h('span', { text: b.headers[0] }),
      h('span', { text: b.headers[1] }),
      h('span', { text: b.headers[2] }),
    ]),
  ]);
  const rowWashes = [];
  const rowPillars = [];
  const flapLeaves = [];
  const flapCreases = [];
  const rowEls = b.rows.map((r) => {
    const wash = h('span', { className: 'p04-row-wash', 'aria-hidden': 'true' });
    const pillar = h('span', { className: 'p04-row-pillar', 'aria-hidden': 'true' });
    const flapLeaf = h('span', { className: 'p04-flap-leaf' }, [renderTextWithArea(r.newVal)]);
    const flapCrease = h('span', { className: 'p04-flap-crease', 'aria-hidden': 'true' });
    const flapStage = h('span', { className: 'p04-flap-stage' }, [flapLeaf, flapCrease]);
    rowWashes.push(wash);
    rowPillars.push(pillar);
    flapLeaves.push(flapLeaf);
    flapCreases.push(flapCrease);
    const row = h('div', { className: 'p04-row p04-row--v6' }, [
      wash,
      pillar,
      h('span', { className: 'p04-dim', text: r.dim }),
      h('span', { className: 'p04-old-v6', text: r.oldVal }),
      h('span', { className: 'p04-new-v6' }, [
        h('span', { className: 'p04-arrow', 'aria-hidden': 'true', text: '→' }),
        flapStage,
      ]),
    ]);
    ledger.appendChild(row);
    return row;
  });

  grid.append(ringSide, ledger);
  body.appendChild(grid);
  inner.appendChild(body);
  sec.append(watermark, inner);

  let currentP = 0;
  let dragTween = null;
  let cachedAmberHex = resolveThemeColor('--accent-amber', '#E59445');
  let cachedCyanHex = resolveThemeColor('--accent-cyan', '#3BB8C3');
  let lastPct = -1;
  let lastStateText = '';
  let lastHue = '';
  let lastSpineD = '';
  let lastSeamD = '';

  store.subscribe((next, prev) => {
    if (next.theme !== prev.theme) {
      cachedAmberHex = resolveThemeColor('--accent-amber', '#E59445');
      cachedCyanHex = resolveThemeColor('--accent-cyan', '#3BB8C3');
      lastHue = '';
      applyMorph(currentP);
    }
  });

  function applyMorph(rawP) {
    const p = clamp01(rawP);
    currentP = p;
    const pct = Math.round(p * 100);
    if (pct !== lastPct) {
      lastPct = pct;
      const pctStr = `${pct}%`;
      pctBadge.textContent = pctStr;
      svg.setAttribute('aria-valuenow', String(pct));
    }

    const nextStateText = p < 0.25 ? '暑期短期集中' : p < 0.85 ? '11 社区向全年阵地延展' : '360° 全年常态阵地';
    if (nextStateText !== lastStateText) {
      lastStateText = nextStateText;
      stateTextEl.textContent = nextStateText;
    }

    // Smooth C¹ amber -> cyan hue transformation (ZERO getComputedStyle inside rAF!)
    const hueP = easeOut(seg(p, 0, 0.90));
    const blendedHue = lerpColor(cachedAmberHex, cachedCyanHex, hueP);
    const hueChanged = blendedHue !== lastHue;
    if (hueChanged) {
      lastHue = blendedHue;
      arcSpine.style.stroke = blendedHue;
      arcSeam.style.stroke = blendedHue;
      hubCircle.style.stroke = blendedHue;
    }

    // True C¹ elastica line -> ring bend (NO 'Z' snap!) + separate smooth closing seam weld
    const bendP = easeOut(seg(p, 0, 0.90));
    const samples = 36;
    let spineD = '';
    for (let k = 0; k <= samples; k++) {
      const pt = lineToRingCoords(k, samples + 1, bendP, 160, 160, 118, 236);
      spineD += `${k === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)} `;
    }
    const nextSpineD = spineD.trim();
    if (nextSpineD !== lastSpineD) {
      lastSpineD = nextSpineD;
      arcSpine.setAttribute('d', nextSpineD);
    }

    // Closing 11th segment smoothly welds bottom gap over p: 0.58 -> 0.94 (100% continuous!)
    const pt0 = lineToRingCoords(0, 11, bendP, 160, 160, 118, 236);
    const pt10 = lineToRingCoords(10, 11, bendP, 160, 160, 118, 236);
    const spanRatio = 10 / 11;
    const curR = bendP < 0.01 ? 118 : lerp(236, 2 * Math.PI * 118 * spanRatio, bendP) / (2 * bendP * Math.PI * spanRatio);
    const seamD = `M${pt10.x.toFixed(1)},${pt10.y.toFixed(1)} A${curR.toFixed(1)},${curR.toFixed(1)} 0 0,1 ${pt0.x.toFixed(1)},${pt0.y.toFixed(1)}`;
    if (seamD !== lastSeamD) {
      lastSeamD = seamD;
      arcSeam.setAttribute('d', seamD);
    }
    const weldRaw = seg(p, 0.58, 0.94);
    const weldP = weldRaw * 0.55 + easeOut(weldRaw) * 0.45;
    arcSeam.style.strokeDashoffset = (1 - weldP).toFixed(4);
    arcSeam.style.opacity = seg(p, 0.56, 0.64).toFixed(3);

    hubSummer.style.opacity = clamp01(1 - p / 0.40).toFixed(3);
    hubFull.style.opacity = clamp01((p - 0.48) / 0.32).toFixed(3);

    // Radial mineral-cyan sky-dome disc & outer 12-month graduation ring bloom with the ring
    const domeP = easeOut(seg(p, 0.08, 0.88));
    domeDisc.style.transform = `scale(${lerp(0.08, 1, domeP).toFixed(4)})`;
    domeDisc.style.opacity = domeP.toFixed(3);
    monthRing.style.transform = `scale(${lerp(0.92, 1, domeP).toFixed(4)})`;
    monthRing.style.opacity = lerp(0.15, 1, domeP).toFixed(3);

    const spokeOp = (seg(p, 0.35, 0.92) * 0.56).toFixed(3);
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const pt = lineToRingCoords(i, 11, bendP, 160, 160, 118, 236);
      const dxHub = 160 - pt.x;
      const dyHub = 160 - pt.y;
      const dist = Math.hypot(dxHub, dyHub) || 1;
      const endScale = Math.max(0, (dist - 50) / dist);
      const nodeWave = seg(p, 0.30 + (i / 11) * 0.42, 0.58 + (i / 11) * 0.42);
      const bounce = nodeWave > 0 && nodeWave < 1 ? Math.sin(nodeWave * Math.PI) * 0.24 : 0;
      n.g.setAttribute('transform', `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)})`);
      n.g.dataset.ny = pt.y.toFixed(1);
      n.spoke.setAttribute('x2', (dxHub * endScale).toFixed(1));
      n.spoke.setAttribute('y2', (dyHub * endScale).toFixed(1));
      n.spoke.setAttribute('stroke-opacity', spokeOp);
      n.dot.style.transform = `scale(${(0.90 + 0.10 * p + bounce).toFixed(3)})`;
    }

    // Full-row waterfall cyan band + 3px pillar + split-flap ledger (all 5 finish by p = 0.88)
    rowEls.forEach((el, i) => {
      const rw = easeOut(seg(p, 0.14 + i * 0.12, 0.40 + i * 0.12));
      rowWashes[i].style.transform = `scaleX(${rw.toFixed(4)})`;
      rowPillars[i].style.transform = `scaleY(${easeOut(seg(p, 0.14 + i * 0.12, 0.34 + i * 0.12)).toFixed(4)})`;
      el.classList.toggle('is-upgraded', p >= 0.18 + i * 0.12);
      const ft = seg(p, 0.16 + i * 0.12, 0.40 + i * 0.12);
      if (ft <= 0.005 || ft >= 0.995) {
        flapLeaves[i].style.transform = 'rotateX(0deg)';
        flapCreases[i].style.opacity = '0';
      } else {
        const ang = lerp(-88, 0, easeSnapClick(ft));
        flapLeaves[i].style.transform = `rotateX(${ang.toFixed(1)}deg)`;
        flapCreases[i].style.opacity = (Math.sin(ft * Math.PI) * 0.72).toFixed(3);
      }
    });
  }

  // Optional direct orbital pointer-drag
  let dragging = false;
  let dragStartX = 0;
  let dragStartP = 0;

  svg.addEventListener('pointerdown', (e) => {
    dragging = true;
    dragStartX = e.clientX;
    dragStartP = currentP;
    dragTween?.cancel?.();
    svg.classList.add('is-dragging');
    svg.setPointerCapture?.(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    applyMorph(clamp01(dragStartP + (e.clientX - dragStartX) / 180));
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    svg.classList.remove('is-dragging');
    store.setState({ p04Progress: Math.round(currentP * 100) });
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);

  svg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      dragTween?.cancel?.();
      dragTween = motion?.tween({ from: currentP, to: clamp01(currentP + 0.2), duration: 240, onUpdate: applyMorph });
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      dragTween?.cancel?.();
      dragTween = motion?.tween({ from: currentP, to: clamp01(currentP - 0.2), duration: 240, onUpdate: applyMorph });
    }
  });

  motion?.registerBeat(sec, {
    duration: 1120,
    render(p) {
      applyWatermarkDrift(watermark, p, { dy: -16, scaleFrom: 1.12 });
      applyLift(header, seg(p, 0, 0.34), 8);
      applyMorph(p);
    },
  });
}

/* ==========================================================================
   P05 · Benchmark `02 CLASSROOM` + Bidirectional Liquid Wave + Skip Button
   ========================================================================== */
const P05_ZONE_SPECS = [
  { id: 0, x: 10, y: 10, w: 92, d: 86, h: 24, amber: false, label: '01 展厅', area: '150㎡', explode: 52 },
  { id: 1, x: 112, y: 10, w: 120, d: 106, h: 36, amber: false, label: '02 2A·2B', area: '250㎡', explode: 34 },
  { id: 2, x: 10, y: 106, w: 108, d: 112, h: 30, amber: false, label: '03 创客工坊', area: '200㎡', explode: 20 },
  { id: 3, x: 128, y: 126, w: 104, d: 92, h: 42, amber: true, label: '04 孵化竞赛', area: '150㎡', explode: 10 },
  { id: 4, x: 242, y: 10, w: 68, d: 112, h: 20, amber: false, label: '05 家长区', area: '150㎡', explode: 40 },
  { id: 5, x: 242, y: 132, w: 68, d: 86, h: 18, amber: false, label: '06 教研区', area: '100㎡', explode: 4 },
];
const P05_RENDER_ORDER = [0, 1, 2, 4, 3, 5];
// Bounded magnetic entrance dispersal vectors (strictly <= 38px inside 680x416 viewBox)
const P05_SCATTER_VECS = [[-32, -26], [8, -36], [-36, 18], [16, 32], [36, -20], [34, 24]];

function makeIsoZoneGroup(sp, slotRole) {
  const ux = 0.866, uy = 0.44, vx = -0.866, vy = 0.44, ox = 340, oy = 114;
  const pt = (u, v, z = 0) => [(ox + u * ux + v * vx).toFixed(1), (oy + u * uy + v * vy - z).toFixed(1)];
  const p0 = pt(sp.x, sp.y, sp.h), p1 = pt(sp.x + sp.w, sp.y, sp.h), p2 = pt(sp.x + sp.w, sp.y + sp.d, sp.h), p3 = pt(sp.x, sp.y + sp.d, sp.h);
  const b0 = pt(sp.x, sp.y, 0), b1 = pt(sp.x + sp.w, sp.y, 0), b2 = pt(sp.x + sp.w, sp.y + sp.d, 0), b3 = pt(sp.x, sp.y + sp.d, 0);
  const cx = Number((ox + (sp.x + sp.w / 2) * ux + (sp.y + sp.d / 2) * vx).toFixed(1));
  const cy = Number((oy + (sp.x + sp.w / 2) * uy + (sp.y + sp.d / 2) * vy - sp.h).toFixed(1));

  const g = s('g', { class: 'p05-iso-zone', 'data-zone-id': String(sp.id) });
  const roofFill = sp.amber ? `url(#p05-${slotRole}-roof-amber)` : `url(#p05-${slotRole}-roof-cyan)`;
  const sideLFill = sp.amber ? 'var(--iso-side-l-amber)' : 'var(--iso-side-l)';
  const sideRFill = sp.amber ? 'var(--iso-side-r-amber)' : 'var(--iso-side-r)';
  const stroke = sp.amber ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  const shadow = s('polygon', {
    points: `${b0.join(',')} ${b1.join(',')} ${b2.join(',')} ${b3.join(',')}`,
    fill: '#000000',
    transform: 'translate(3 5)',
    opacity: '0',
  });
  const sideL = s('polygon', { points: `${p3.join(',')} ${p2.join(',')} ${b2.join(',')} ${b3.join(',')}`, fill: sideLFill, stroke, 'stroke-width': '0.95', 'stroke-opacity': '0.52' });
  const sideR = s('polygon', { points: `${p1.join(',')} ${p2.join(',')} ${b2.join(',')} ${b1.join(',')}`, fill: sideRFill, stroke, 'stroke-width': '0.95', 'stroke-opacity': '0.62' });
  const roof = s('polygon', { class: 'p05-iso-roof', points: `${p0.join(',')} ${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`, fill: roofFill, stroke, 'stroke-width': '1.25' });
  const ridge = s('polyline', {
    class: 'p05-iso-ridge',
    points: `${p3.join(',')} ${p2.join(',')} ${p1.join(',')}`,
    fill: 'none',
    stroke: sp.amber ? '#FDE3BA' : '#C8F7FA',
    'stroke-width': '0.9',
    'stroke-opacity': '0.38',
    'pointer-events': 'none',
  });
  const roofGlint = s('polygon', {
    class: 'p05-roof-glint',
    points: `${p0.join(',')} ${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`,
    fill: `url(#p05-${slotRole}-glint)`, opacity: '0',
  });
  const t1 = s('text', { x: String(cx), y: String(cy - 3), 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '13', 'font-weight': '700' });
  t1.textContent = sp.label;
  const t2 = s('text', { x: String(cx), y: String(cy + 13), 'text-anchor': 'middle', fill: sp.amber ? 'var(--accent-amber-text)' : 'var(--accent-cyan-text)', 'font-size': '11.5', 'font-weight': '600', 'font-family': 'var(--font-num)' });
  t2.textContent = sp.area;

  g.append(sideL, sideR, roof, ridge, roofGlint, t1, t2);
  return { g, shadow, roof, ridge, roofGlint, explodeY: sp.explode, id: sp.id };
}

function buildFloorplateSlot(slotRole) {
  const glintGrad = s('linearGradient', { id: `p05-${slotRole}-glint`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
    s('stop', { offset: '0', 'stop-color': 'var(--glint-sheen)', 'stop-opacity': '0' }),
    s('stop', { offset: '0.5', 'stop-color': 'var(--glint-sheen)', 'stop-opacity': '0.95' }),
    s('stop', { offset: '1', 'stop-color': 'var(--glint-sheen)', 'stop-opacity': '0' }),
  ]);
  const roofCyanGrad = s('linearGradient', { id: `p05-${slotRole}-roof-cyan`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
    s('stop', { offset: '0%', 'stop-color': 'var(--iso-roof-top-cyan)' }),
    s('stop', { offset: '100%', 'stop-color': 'var(--iso-roof-bot-cyan)' }),
  ]);
  const roofAmberGrad = s('linearGradient', { id: `p05-${slotRole}-roof-amber`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
    s('stop', { offset: '0%', 'stop-color': 'var(--iso-roof-top-amber)' }),
    s('stop', { offset: '100%', 'stop-color': 'var(--iso-roof-bot-amber)' }),
  ]);
  const svg = s('svg', {
    class: `p05-iso-svg p05-iso-svg--${slotRole}`, viewBox: '0 0 680 416',
    role: slotRole === 'incoming' ? 'img' : undefined,
    'aria-label': slotRole === 'incoming' ? '1000平方米六大功能区2.5D等轴测空间模型' : undefined,
    'aria-hidden': slotRole === 'outgoing' ? 'true' : undefined,
  }, [s('defs', {}, [glintGrad, roofCyanGrad, roofAmberGrad])]);
  svg.appendChild(s('polygon', { points: '340,108 622,252 340,394 58,250', fill: 'var(--iso-pad-fill)', stroke: 'var(--svg-stroke)', 'stroke-width': '1.2' }));
  const padGrid = s('g', { stroke: 'var(--svg-stroke)', 'stroke-opacity': '0.32', 'stroke-width': '0.7', 'pointer-events': 'none' });
  for (let i = 1; i < 4; i++) {
    const f = i / 4;
    padGrid.appendChild(s('line', {
      x1: (58 + 282 * f).toFixed(1), y1: (250 - 142 * f).toFixed(1),
      x2: (340 + 282 * f).toFixed(1), y2: (394 - 142 * f).toFixed(1),
    }));
    padGrid.appendChild(s('line', {
      x1: (340 + 282 * f).toFixed(1), y1: (108 + 144 * f).toFixed(1),
      x2: (58 + 282 * f).toFixed(1), y2: (250 + 144 * f).toFixed(1),
    }));
  }
  svg.appendChild(padGrid);

  const shadowGroup = s('g', { 'aria-hidden': 'true' });
  svg.appendChild(shadowGroup);

  const nodes = new Map();
  P05_RENDER_ORDER.forEach((zid) => {
    const node = makeIsoZoneGroup(P05_ZONE_SPECS[zid], slotRole);
    shadowGroup.appendChild(node.shadow);
    svg.appendChild(node.g);
    nodes.set(zid, node);
  });

  function update(activeZoneId, explodedFactor, { extrudeFactor = 1, glintP = 0, scatterFactor = 0 } = {}) {
    const ef = typeof explodedFactor === 'boolean' ? (explodedFactor ? 1 : 0) : clamp01(explodedFactor);
    nodes.forEach(({ g, shadow, roof, ridge, roofGlint, explodeY }, id) => {
      const isFocus = id === activeZoneId;
      g.setAttribute('data-focus', String(isFocus));
      roof.setAttribute('stroke-width', isFocus ? '2.3' : '1.15');
      ridge.setAttribute('stroke-opacity', isFocus ? '0.82' : '0.32');
      const lift = ef * explodeY + (isFocus ? 16 * extrudeFactor : 0);
      const sv = P05_SCATTER_VECS[id] || [0, 0];
      const tx = sv[0] * scatterFactor;
      const ty = sv[1] * scatterFactor - lift;
      g.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0px)`;
      shadow.setAttribute('opacity', (isFocus ? 0.22 * clamp01(extrudeFactor) + ef * 0.10 : 0.06 + ef * 0.09).toFixed(3));
      if (isFocus && glintP > 0.01 && glintP < 0.99) {
        roofGlint.setAttribute('opacity', Math.sin(glintP * Math.PI).toFixed(3));
      } else {
        roofGlint.setAttribute('opacity', '0');
      }
    });
  }
  return { svg, update };
}

export function mountP05(sec, ch, store, motion) {
  const b = ch.blocks;
  const inter = ch.interactive || {};
  const inner = h('div', { className: 'scene-inner scene-inner--p05' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const stage = h('div', { className: 'p05-stage p05-stage--bleed', dataset: { p05Zone: '0' } });
  const enterBackdrop = h('div', { className: 'p05-enter-backdrop', 'aria-hidden': 'true' });

  const z1Watermark = h('span', { className: 'p05-watermark', text: b.zones[0].watermark });
  const z1 = h('div', { className: 'p05-z1', 'aria-hidden': 'true' }, [z1Watermark]);

  const z2Watermark = h('span', { className: 'p05-watermark', text: b.zones[0].watermark });
  const z2Fill = h('div', { className: 'p05-z2-fill' }, [z2Watermark]);
  const waveEdgeGrad = s('linearGradient', { id: 'p05-grad-wave-edge', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
    s('stop', { offset: '0%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.08' }),
    s('stop', { offset: '50%', 'stop-color': 'var(--accent-cyan-text)', 'stop-opacity': '0.68' }),
    s('stop', { offset: '100%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.28' }),
  ]);
  const wavePrimarySvg = s('svg', { className: 'p05-wave-strip p05-wave-strip--primary', viewBox: '0 0 1440 160', preserveAspectRatio: 'none' }, [
    s('defs', {}, [waveEdgeGrad]),
    s('path', { d: 'M0,0 L1440,0 L1440,68 C1320,124 1200,26 1080,84 C960,142 840,32 720,90 C600,148 480,34 360,88 C240,140 120,28 0,76 Z', fill: 'var(--p05-incoming-bg, var(--p05-z0))' }),
    s('path', { className: 'p05-wave-specular', d: 'M0,76 C120,28 240,140 360,88 C480,34 600,148 720,90 C840,32 960,142 1080,84 C1200,26 1320,124 1440,68', fill: 'none', stroke: 'url(#p05-grad-wave-edge)', 'stroke-width': '2.2' }),
  ]);
  const waveSecondarySvg = s('svg', { className: 'p05-wave-strip p05-wave-strip--secondary', viewBox: '0 0 1440 160', preserveAspectRatio: 'none' }, [
    s('path', { d: 'M0,0 L1440,0 L1440,86 C1300,22 1160,136 1020,70 C880,14 740,134 600,68 C460,12 320,126 180,66 C80,26 36,92 0,62 Z', fill: 'var(--accent-cyan)', 'fill-opacity': '0.16' }),
  ]);
  const z2Waves = h('div', { className: 'p05-z2-waves' }, [waveSecondarySvg, wavePrimarySvg]);
  const z2Curtain = h('div', { className: 'p05-z2-curtain', 'aria-hidden': 'true' }, [z2Fill, z2Waves]);

  const z3Svg = s('svg', { className: 'p05-z3-svg', viewBox: '0 0 1200 560', preserveAspectRatio: 'xMidYMid slice' }, [
    s('line', { x1: '40', y1: '52', x2: '1160', y2: '52', stroke: 'var(--line-hairline)', 'stroke-width': '1', 'stroke-dasharray': '4 6' }),
    s('line', { x1: '40', y1: '508', x2: '1160', y2: '508', stroke: 'var(--line-hairline)', 'stroke-width': '1', 'stroke-dasharray': '4 6' }),
  ]);
  const diagAxes = [
    'M600,280 L0,0',
    'M600,280 L1200,560',
    'M600,280 L1200,0',
    'M600,280 L0,560',
  ].map((d) =>
    s('path', { className: 'p05-diag-axis', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d, fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '1.2', 'stroke-opacity': '0.52' })
  );
  const diagGroup = s('g', { className: 'p05-diag-group', style: 'opacity:0;visibility:hidden' }, diagAxes);
  z3Svg.appendChild(diagGroup);
  const trackFertile = s('path', { className: 'p05-z3-path', d: 'M240,420 C410,160 660,150 940,390', fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '1.25', 'stroke-opacity': '0.26', 'stroke-dasharray': '5 6' });
  const trackExcel = s('path', { className: 'p05-z3-path', d: 'M290,155 C500,395 730,385 920,165', fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '1.25', 'stroke-opacity': '0.26', 'stroke-dasharray': '5 6' });
  z3Svg.append(trackFertile, trackExcel);

  const z3FertileDots = [0, 1].map(() => { const dot = s('circle', { cx: '0', cy: '0', r: '3.2', fill: 'var(--accent-cyan)', opacity: '0' }); z3Svg.appendChild(dot); return dot; });
  const z3ExcelDots = [0, 1].map(() => { const dot = s('circle', { cx: '0', cy: '0', r: '3.2', fill: 'var(--accent-amber)', opacity: '0' }); z3Svg.appendChild(dot); return dot; });
  const z3Track = h('div', { className: 'p05-z3', 'aria-hidden': 'true' }, [z3Svg]);

  const shard1 = h('span', { className: 'p05-shard p05-shard--1' });
  const shard2 = h('span', { className: 'p05-shard p05-shard--2' });
  const shard3 = h('span', { className: 'p05-shard p05-shard--3' });
  const z5 = h('div', { className: 'p05-z5', 'aria-hidden': 'true' }, [shard1, shard2, shard3]);

  const zoneBadgeEl = h('span', { className: 'p05-z6-badge num-tabular' });
  const zoneStageTag = h('span', { className: 'meta-tag' });
  const leftTitleEl = h('h3', { className: 'p05-z6-title' });
  const leftAreaEl = h('div', { className: 'p05-z6-area' });
  const leftMetaScale = h('p', { className: 'p05-z6-scale' }, ['总空间 ', areaSpan(b.totalArea), ' · 六区协同']);
  const z6Left = h('div', { className: 'p05-z6-left' }, [
    h('div', { className: 'p05-z6-kicker-row' }, [zoneBadgeEl, zoneStageTag]),
    leftTitleEl, leftAreaEl, leftMetaScale,
  ]);

  const outgoingSlot = buildFloorplateSlot('outgoing');
  const incomingSlot = buildFloorplateSlot('incoming');
  const outgoingWrap = h('div', { className: 'p05-z4-slot p05-z4-slot--outgoing' }, [outgoingSlot.svg]);
  const incomingWrap = h('div', { className: 'p05-z4-slot p05-z4-slot--incoming' }, [incomingSlot.svg]);
  const toggleExplode = () => store.setState({ p05Exploded: !store.getState().p05Exploded });

  const z4Slots = h('div', {
    className: 'p05-z4-slots p05-z4-slots--interactive', role: 'button', tabindex: '0',
    'aria-label': '点击切换建筑 2.5D 平面与立体分层视图',
    onClick: toggleExplode,
    onKeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleExplode(); } },
  }, [outgoingWrap, incomingWrap]);

  const z4Viewport = h('div', { className: 'p05-z4-viewport' }, [
    h('div', { className: 'p05-z4-legend', 'aria-hidden': 'true' }, [
      h('span', {}, [h('i', { className: 'p05-dot-cyan' }), '沃土（普惠）']),
      h('span', {}, [h('i', { className: 'p05-dot-amber' }), '脱颖（特长）']),
    ]),
    z4Slots,
  ]);

  const flatBtn = h('button', { type: 'button', className: 'p05-view-pill__btn', 'aria-pressed': 'true', text: inter.flatLabel || '平面视图', onClick: () => store.setState({ p05Exploded: false }) });
  const explodeBtn = h('button', { type: 'button', className: 'p05-view-pill__btn', 'aria-pressed': 'false', text: inter.explodedLabel || '立体分层', onClick: () => store.setState({ p05Exploded: true }) });
  const viewPill = h('div', { className: 'p05-view-pill', role: 'group', 'aria-label': '空间透视切换' }, [flatBtn, explodeBtn]);

  const rightEyebrow = h('span', { className: 'p05-z6-eyebrow', text: '功能定位' });
  const rightSummary = h('p', { className: 'p05-z6-summary' });
  const rightTrackNote = h('p', { className: 'p05-z6-track' });
  const z6Right = h('div', { className: 'p05-z6-right p05-z6-right--clean' }, [
    h('div', { className: 'p05-z6-right-head' }, [rightEyebrow, viewPill]),
    rightSummary, rightTrackNote,
  ]);

  const grid3 = h('div', { className: 'p05-grid-v5 p05-grid-v6' }, [z6Left, z4Viewport, z6Right]);

  let beatCtrl = null;
  const P05_MOB_CHIP_LABELS = ['01 展厅', '02 教室', '03 工坊', '04 孵化', '05 共享', '06 教研'];
  const mobChipBtns = b.zones.map((z, idx) => h('button', {
    type: 'button',
    className: 'p05-mob-chip',
    dataset: { zoneIdx: String(idx), tone: z.tone, active: String(idx === 0) },
    'aria-pressed': String(idx === 0),
    text: P05_MOB_CHIP_LABELS[idx] || z.numBadge,
    onClick: () => {
      if (beatCtrl) beatCtrl.setStepExternal(idx);
      else transitionToZone(idx, currentZone, idx > currentZone ? 1 : -1);
    },
  }));
  const mobChipsBar = h('div', { className: 'p05-mob-chips', role: 'group', 'aria-label': '六大功能区快速切换' }, mobChipBtns);

  const dotBtns = b.zones.map((z, idx) => h('button', {
    type: 'button', className: 'p05-progress-dot p05-progress-dot--btn',
    dataset: { tone: z.tone, active: String(idx === 0) },
    'aria-label': `查看分区 ${String(idx + 1).padStart(2, '0')} ${z.name}`,
    onClick: () => {
      if (beatCtrl) beatCtrl.setStepExternal(idx);
      else transitionToZone(idx, currentZone, idx > currentZone ? 1 : -1);
    },
  }));
  const counterEl = h('span', { className: 'p05-counter num-tabular', text: '01 / 06' });
  const z7LineFill = h('span', { className: 'p05-z7-fill', 'aria-hidden': 'true' });

  const skipBtn = h('button', {
    type: 'button',
    className: 'btn-text p05-skip-btn',
    text: '跳过本幕 ↓',
    onClick: () => motion?.skipCurrentScene(sec),
  });

  const z7 = h('div', { className: 'p05-z7 p05-z7--clean' }, [
    h('div', { className: 'p05-progress' }, [
      h('div', { className: 'p05-progress-dots' }, dotBtns),
      counterEl,
    ]),
    h('div', { className: 'p05-z7-actions' }, [
      skipBtn,
    ]),
    z7LineFill,
  ]);

  stage.append(enterBackdrop, z1, z2Curtain, z3Track, z5, mobChipsBar, grid3, z7);
  inner.appendChild(stage);
  sec.appendChild(inner);

  let currentZone = 0;
  let outgoingZone = 0;
  let activeCtx = null;
  let activeMorph = null;

  function renderTextForZone(zoneIdx) {
    const z = b.zones[zoneIdx] || b.zones[0];
    zoneBadgeEl.textContent = `${z.numBadge} / 06`;
    zoneStageTag.textContent = z.stage;
    zoneStageTag.className = z.tone === 'amber' ? 'meta-tag meta-tag--amber' : z.tone === 'neutral' ? 'meta-tag meta-tag--neutral' : 'meta-tag';
    leftTitleEl.textContent = z.name;
    leftAreaEl.textContent = '';
    leftAreaEl.append(areaSpan(z.area), h('span', { className: 'p05-z6-pct num-tabular', text: `占 ${z.pct}%` }));
    rightSummary.textContent = z.summary;
    rightTrackNote.textContent = z.tone === 'amber' ? '脱颖赛道 · 竞赛与真实课题孵化' : z.tone === 'neutral' ? '运营保障 · 教研研发与安全巡检' : '沃土赛道 · 面向社区与学校常态开放';
    dotBtns.forEach((d, i) => d.setAttribute('data-active', String(i === zoneIdx)));
    mobChipBtns.forEach((c, i) => {
      const on = i === zoneIdx;
      c.setAttribute('data-active', String(on));
      c.setAttribute('aria-pressed', String(on));
    });
    counterEl.textContent = `${String(zoneIdx + 1).padStart(2, '0')} / 06`;
    z7LineFill.style.transform = `scaleX(${((zoneIdx + 1) / b.zones.length).toFixed(4)})`;
  }

  let explodeTween = null;
  let explodeFactor = store.getState().p05Exploded ? 1 : 0;

  function syncExplodedState(state) {
    const target = state.p05Exploded ? 1 : 0;
    flatBtn.setAttribute('aria-pressed', String(!state.p05Exploded));
    explodeBtn.setAttribute('aria-pressed', String(Boolean(state.p05Exploded)));
    stage.setAttribute('data-p05-exploded', String(Boolean(state.p05Exploded)));
    explodeTween?.cancel?.();
    // Single-rAF damped spring explode (ZERO CSS transition → p05ZoneAnims === 0!)
    explodeTween = motion?.tween({
      from: explodeFactor,
      to: target,
      duration: 420,
      ease: (t) => easeSpring(t, 0.035),
      onUpdate(val) {
        explodeFactor = val;
        incomingSlot.update(currentZone, val, { extrudeFactor: 1 });
        outgoingSlot.update(outgoingZone, val, { extrudeFactor: 1 });
      },
      onDone() {
        explodeTween = null;
        explodeFactor = target;
      },
    });
  }

  function hideDiagAxes() {
    diagGroup.style.opacity = '0';
    diagGroup.style.visibility = 'hidden';
  }

  function resetStageCleanly(zoneIdx = currentZone) {
    hideDiagAxes();
    activeMorph?.cancel?.();
    activeMorph = null;
    currentZone = zoneIdx;
    outgoingZone = zoneIdx;
    stage.removeAttribute('data-p05-transition');
    stage.dataset.p05Zone = String(currentZone);
    z1Watermark.textContent = b.zones[currentZone].watermark;
    z2Curtain.classList.remove('is-reverse');
    z2Curtain.style.transform = 'translate3d(0, -118%, 0)';
    wavePrimarySvg.style.transform = '';
    waveSecondarySvg.style.transform = '';
    outgoingWrap.style.transform = '';
    outgoingWrap.style.opacity = '0';
    incomingWrap.style.transform = '';
    incomingWrap.style.opacity = '1';
    z3Track.style.transform = '';
    z3Track.style.opacity = '';
    [shard1, shard2, shard3].forEach((sh) => { sh.style.transform = ''; sh.style.opacity = ''; });
    leftTitleEl.style.clipPath = 'none';
    leftTitleEl.style.opacity = '1';
    [zoneBadgeEl, zoneStageTag, leftAreaEl, leftMetaScale].forEach((el) => { el.style.transform = ''; el.style.opacity = '1'; });
    z6Right.style.filter = '';
    z6Right.style.opacity = '1';
    z6Right.style.transform = '';

    explodeFactor = store.getState().p05Exploded ? 1 : 0;
    incomingSlot.update(currentZone, explodeFactor, { extrudeFactor: 1, glintP: 0 });
    outgoingSlot.update(currentZone, explodeFactor, { extrudeFactor: 1, glintP: 0 });
    renderTextForZone(currentZone);
  }

  function transitionToZone(nextIdx, prevIdx = currentZone, dir = 1, isStale = () => false) {
    hideDiagAxes();
    const clamped = Math.max(0, Math.min(b.zones.length - 1, nextIdx));
    if (clamped === prevIdx && !activeMorph) return null;

    if (activeMorph) { activeMorph.cancel(); activeMorph = null; }
    incomingWrap.style.transform = '';
    incomingWrap.style.opacity = '1';
    if (motion?.mode === 'off' || !motion?.stageMorph) {
      resetStageCleanly(clamped);
      return null;
    }

    outgoingZone = prevIdx;
    currentZone = clamped;
    const nextZoneData = b.zones[clamped];

    stage.style.setProperty('--p05-incoming-bg', `var(--p05-z${clamped})`);
    z2Watermark.textContent = nextZoneData.watermark;
    outgoingSlot.update(prevIdx, explodeFactor, { extrudeFactor: 1, glintP: 0 });
    outgoingWrap.style.opacity = '1';
    incomingWrap.style.opacity = '0';
    // Start incoming zone flush at Z=0 so it springs upward during wave wipe!
    incomingSlot.update(clamped, explodeFactor, { extrudeFactor: 0, glintP: 0 });

    const morph = motion.stageMorph(activeCtx, {
      stageEl: stage,
      outgoingEl: outgoingWrap,
      incomingEl: incomingWrap,
      z3TrackEl: z3Track,
      z5Shards: [shard1, shard2, shard3],
      leftTitleEl,
      leftMetaEls: [zoneBadgeEl, zoneStageTag, leftAreaEl, leftMetaScale],
      rightPanelEl: z6Right,
      dir,
      isStale,
      curtainOpts: {
        curtainEl: z2Curtain,
        wavePrimaryEl: wavePrimarySvg,
        waveSecondaryEl: waveSecondarySvg,
        duration: 400,
        dir,
        isStale,
        onFinish() {
          if (isStale()) return;
          stage.dataset.p05Zone = String(clamped);
          z1Watermark.textContent = nextZoneData.watermark;
        },
      },
      onSwapContent() {
        if (isStale()) return;
        renderTextForZone(clamped);
      },
    });
    activeMorph = morph;
    return morph;
  }

  resetStageCleanly(0);
  store.subscribe((next, prev) => {
    if (next.p05Exploded !== prev.p05Exploded) syncExplodedState(next);
  });

  let isMobileCached = window.innerWidth <= 860;

  beatCtrl = motion?.registerBeat(sec, {
    duration: 980,
    steps: b.zones.length,
    stepDuration: 760,
    reverseStepDuration: 720,
    onPrepare() {
      isMobileCached = window.innerWidth <= 860;
      if (isMobileCached) hideDiagAxes();
    },
    render(p) {
      applyLift(header, seg(p, 0, 0.34), 8);

      // Entrance ONLY (0 -> 0.42 draw, 0.42 -> 0.56 hold, 0.56 -> 0.96 retract & fade, >= 0.98 completely hidden!)
      const bgP = easeOut(seg(p, 0, 0.46));
      enterBackdrop.style.transform = `scale(${lerp(0.65, 1, bgP).toFixed(4)})`;
      enterBackdrop.style.opacity = lerp(0.3, 1, bgP).toFixed(3);
      if (isMobileCached || p < 0.01 || p >= 0.98) {
        hideDiagAxes();
      } else if (p < 0.42) {
        const axIn = easeOut(seg(p, 0.01, 0.42));
        diagGroup.style.visibility = 'visible';
        diagGroup.style.opacity = (axIn * 0.56).toFixed(3);
        const off = (1 - axIn).toFixed(4);
        diagAxes.forEach((ax) => { ax.style.strokeDashoffset = off; });
      } else if (p < 0.56) {
        diagGroup.style.visibility = 'visible';
        diagGroup.style.opacity = '0.56';
        diagAxes.forEach((ax) => { ax.style.strokeDashoffset = '0'; });
      } else {
        const axOut = easeOut(seg(p, 0.56, 0.96));
        diagGroup.style.visibility = 'visible';
        diagGroup.style.opacity = ((1 - axOut) * 0.56).toFixed(3);
        const off = (-axOut).toFixed(4);
        diagAxes.forEach((ax) => { ax.style.strokeDashoffset = off; });
      }
      const wmP = easeOut(seg(p, 0.00, 0.56));
      z1Watermark.style.transform = isMobileCached ? 'translate3d(0px, 0px, 0px)' : `translate3d(${lerp(72, 0, wmP).toFixed(1)}px, 0px, 0px)`;
      z1Watermark.style.opacity = 'var(--wm-opacity-p05, 0.115)';

      const targetRatio = (currentZone + 1) / b.zones.length;
      z7LineFill.style.transform = `scaleX(${(targetRatio * easeOut(seg(p, 0.20, 0.96))).toFixed(4)})`;

      // Entrance magnetic matrix assembly (0.12 -> 0.78), then Zone 01 extrusion & glint
      const scatterFactor = isMobileCached || p >= 0.999 ? 0 : 1 - easeSpring(seg(p, 0.12, 0.76), 0.03);
      const extF = easeSpring(seg(p, 0.42, 0.92), 0.035);
      const glintP = seg(p, 0.68, 0.98);
      const panelP = easeOut(seg(p, 0.36, 0.94));
      if (p >= 0.999) {
        if (!activeMorph) {
          incomingWrap.style.opacity = '1';
          incomingWrap.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
          incomingSlot.update(currentZone, explodeFactor, { extrudeFactor: 1, glintP: 0, scatterFactor: 0 });
        }
        z6Left.style.transform = 'translate3d(0px, 0px, 0px)';
        z6Right.style.transform = 'translate3d(0px, 0px, 0px)';
        z7.style.transform = 'translate3d(0px, 0px, 0px)';
        stage.style.opacity = '1';
        stage.style.transform = 'translate3d(0px, 0px, 0px)';
      } else {
        const me = easeOut(seg(p, 0.06, 0.80));
        incomingWrap.style.opacity = lerp(0.55, 1, me).toFixed(3);
        incomingWrap.style.transform = `translate3d(0px, ${((1 - me) * (isMobileCached ? 6 : 14)).toFixed(2)}px, 0px) scale(${lerp(isMobileCached ? 0.97 : 0.94, 1, me).toFixed(4)})`;
        incomingSlot.update(currentZone, explodeFactor, { extrudeFactor: extF, glintP, scatterFactor });
        const shiftX = isMobileCached ? 0 : 36;
        z6Left.style.transform = `translate3d(${lerp(-shiftX, 0, panelP).toFixed(2)}px, 0px, 0px)`;
        z6Right.style.transform = `translate3d(${lerp(shiftX, 0, panelP).toFixed(2)}px, 0px, 0px)`;
        z7.style.transform = `translate3d(0px, ${lerp(isMobileCached ? 0 : 22, 0, panelP).toFixed(2)}px, 0px)`;
        z6Left.style.opacity = '1';
        z6Right.style.opacity = '1';
        z7.style.opacity = '1';
        stage.style.opacity = '1';
        stage.style.transform = 'translate3d(0px, 0px, 0px)';
      }
    },
    onStep(nextStep, prevStep, dir, isStale) {
      return transitionToZone(nextStep, prevStep, dir, isStale);
    },
    onSubProgress(rawT) {
      const extF = easeSpring(seg(rawT, 0.26, 0.86), 0.035);
      const glintP = seg(rawT, 0.62, 0.98);
      incomingSlot.update(currentZone, explodeFactor, { extrudeFactor: extF, glintP });
    },
    onStepInstant(stepIdx) {
      resetStageCleanly(stepIdx);
    },
  });

  motion?.register(sec, {
    onPlay(ctx) {
      activeCtx = ctx;
      ctx.onStop(() => { activeMorph?.cancel?.(); activeMorph = null; activeCtx = null; });
      if (ctx.mode !== 'full') return;
      z3FertileDots.forEach((dot, i) => ctx.flow(dot, trackFertile, { duration: 5400, delay: 400 + i * 2400, iterations: Infinity, samples: 40 }));
      z3ExcelDots.forEach((dot, i) => ctx.flow(dot, trackExcel, { duration: 4800, delay: 900 + i * 2200, iterations: Infinity, samples: 38 }));
    },
    onStop() { activeMorph?.cancel?.(); activeMorph = null; activeCtx = null; },
  });
}
