/**
 * scenes-c.js — V11.0.0 Kinetic Exhibition Installations P10–P14
 * - P10: Gallery Vertical Louvers (rotateY) + Kinetic Split-Type Watermarks
 * - P11: Full-Width X-Ray Security Scan + Top-Down Elevation Reveal (<= 0.5px center)
 * - P12: Brass Slide-Rule Docked Bars + Gaussian Magnifying Month Cursor
 * - P13: Vernier Caliper Bracket Lock across 01–04 (dwells & latches on 02)
 * - P14: Gravitational Drop-Impact + Radial Phase Wave + Seedling Morph
 * - Zero direct rAF / Zero setInterval inside scenes.
 * - All SVG <defs> IDs globally unique per scene (p10-*, p11-*, p14-*).
 */
import {
  easeSpring,
  easeGravity,
  easeSnapClick,
  gaussianWave,
  lerpPathPoints,
  applyGlint,
  applyWatermarkDrift,
} from '../core/motion.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (p, a, b) => clamp01((p - a) / Math.max(0.001, b - a));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;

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

function renderTextWithArea(text) {
  const parts = String(text).split(/(1000㎡|250㎡|200㎡|150㎡|100㎡)/g);
  const frag = document.createDocumentFragment();
  parts.forEach((p) => {
    if (/^\d+㎡$/.test(p)) {
      frag.appendChild(h('span', { className: 'area-pair' }, [
        h('span', { className: 'num-tabular', text: p.replace('㎡', '') }),
        h('span', { className: 'area-unit', text: '㎡' }),
      ]));
    } else if (p) {
      frag.appendChild(document.createTextNode(p));
    }
  });
  return frag;
}

function makeHeader(ch) {
  const titleText = ch.headline || ch.title;
  const subText = ch.shortSummary ?? ch.subtitle;
  return h('header', { className: 'scene-header' }, [
    h('p', { className: 'scene-kicker' }, [
      h('span', { text: ch.kicker }),
      ch.kickerSub ? h('span', { className: 'scene-kicker__sep', 'aria-hidden': 'true', text: '/' }) : null,
      ch.kickerSub ? h('span', { className: 'scene-kicker__sub', text: ch.kickerSub }) : null,
    ]),
    h('h2', { className: 'scene-title' }, [renderTextWithArea(titleText)]),
    subText ? h('p', { className: 'scene-subtitle' }, [renderTextWithArea(subText)]) : null,
  ]);
}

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

/* ==========================================================================
   P10 · 3 Outcome Columns (900ms) — Faint `01/02/03` Watermarks + Icon Draw
   ========================================================================== */
function makeOutcomeIcon(idx, isAmber) {
  const stroke = isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  const fillSoft = isAmber ? 'var(--accent-amber-soft)' : 'var(--accent-cyan-soft)';
  const drawEls = [];
  const base = {
    class: 'p10-icon', width: '34', height: '34', viewBox: '0 0 36 36',
    fill: 'none', stroke, 'stroke-width': '1.5',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
  };
  const fillRect = s('rect', { x: '0', y: '36', width: '36', height: '0' });
  const clip = s('clipPath', { id: `p10-clip-${idx}` }, [fillRect]);
  const defs = s('defs', {}, [clip]);
  let fillShape;
  let svg;
  if (idx === 0) {
    fillShape = s('rect', { x: '5', y: '8', width: '26', height: '18', rx: '3', fill: fillSoft, stroke: 'none', 'clip-path': `url(#p10-clip-${idx})` });
    const r = s('rect', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', x: '5', y: '8', width: '26', height: '18', rx: '3' });
    const l1 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M18 22v-8' });
    const l2 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M18 16c-3 0-5-2-5-4 3 0 5 1.5 5 4Z' });
    const l3 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M18 14c3 0 5-2 5-4-3 0-5 1.5-5 4Z' });
    const l4 = s('line', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', x1: '12', y1: '30', x2: '24', y2: '30' });
    drawEls.push(r, l1, l2, l3, l4);
    svg = s('svg', base, [defs, fillShape, ...drawEls]);
  } else if (idx === 1) {
    fillShape = s('g', { fill: fillSoft, stroke: 'none', 'clip-path': `url(#p10-clip-${idx})` }, [
      s('circle', { cx: '9', cy: '18', r: '4.5' }),
      s('circle', { cx: '27', cy: '18', r: '4.5' }),
    ]);
    const c1 = s('circle', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', cx: '9', cy: '18', r: '4.5' });
    const c2 = s('circle', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', cx: '27', cy: '18', r: '4.5' });
    const p1 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M13.5 18h9' });
    const p2 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M11 12c3.5-4 10.5-4 14 0' });
    const p3 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M11 24c3.5 4 10.5 4 14 0' });
    drawEls.push(c1, c2, p1, p2, p3);
    svg = s('svg', base, [defs, fillShape, ...drawEls]);
  } else {
    fillShape = s('path', { d: 'M18 5l3.6 7.4L30 13.6l-6 5.8 1.4 8.2L18 23.6l-7.4 4 1.4-8.2-6-5.8 8.4-1.2L18 5Z', fill: fillSoft, stroke: 'none', 'clip-path': `url(#p10-clip-${idx})` });
    const star = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M18 5l3.6 7.4L30 13.6l-6 5.8 1.4 8.2L18 23.6l-7.4 4 1.4-8.2-6-5.8 8.4-1.2L18 5Z' });
    drawEls.push(star);
    svg = s('svg', base, [defs, fillShape, star, s('circle', { cx: '18', cy: '17', r: '2.2', fill: stroke, stroke: 'none' })]);
  }
  return { svg, drawEls, fillRect };
}

export function mountP10(sec, ch, _store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body' });
  const cols = h('div', { className: 'p10-cols' });
  const colItems = [];

  b.outcomes.forEach((o, idx) => {
    const { svg: iconSvg, drawEls, fillRect } = makeOutcomeIcon(idx, o.tone === 'amber');
    const slats = Array.from({ length: 5 }, () => h('span', { className: 'p10-louver-slat' }));
    const louverWin = h('div', { className: 'p10-louver-win' }, [
      iconSvg,
      h('div', { className: 'p10-louver-grid', 'aria-hidden': 'true' }, slats),
    ]);
    const wmTop = h('span', { className: 'p10-wm-half p10-wm-half--top num-tabular', text: o.num });
    const wmBot = h('span', { className: 'p10-wm-half p10-wm-half--bot num-tabular', text: o.num });
    const colWm = h('div', { className: 'p10-wm-split', 'aria-hidden': 'true' }, [wmTop, wmBot]);
    const col = h('article', { className: 'p10-col p10-col--v7', dataset: { tone: o.tone } }, [
      colWm,
      h('div', { className: 'p10-col__meta' }, [
        h('div', { className: 'p10-col__icon-num' }, [louverWin, h('span', { className: 'p10-col__num', text: o.num })]),
      ]),
      h('h3', { className: 'p10-col__title', text: o.title }),
      h('p', { className: 'p10-col__action', text: o.how }),
      h('div', { className: 'p10-value' }, [h('strong', { text: '街道收获' }), h('span', { text: o.value })]),
    ]);
    cols.appendChild(col);
    colItems.push({ col, wmTop, wmBot, slats, drawEls, fillRect });
  });

  body.appendChild(cols);
  inner.appendChild(body);
  sec.appendChild(inner);

  motion?.registerBeat(sec, {
    duration: 1020,
    render(p) {
      applyLift(header, seg(p, 0, 0.34), 8);
      colItems.forEach(({ col, wmTop, wmBot, slats, drawEls, fillRect }, i) => {
        applyLift(col, seg(p, 0.04 + i * 0.10, 0.44 + i * 0.10), 10);
        // Kinetic Split-Type Watermark: top/bottom halves snap into alignment
        const alignP = easeOut(seg(p, 0.18 + i * 0.08, 0.86));
        wmTop.style.transform = `translate3d(${lerp(-14, 0, alignP).toFixed(2)}px, 0, 0)`;
        wmBot.style.transform = `translate3d(${lerp(14, 0, alignP).toFixed(2)}px, 0, 0)`;

        // Gallery Vertical Architectural Louvers swing open
        slats.forEach((slat, sIdx) => {
          const sp = easeOut(seg(p, 0.04 + i * 0.08 + sIdx * 0.045, 0.46 + i * 0.08 + sIdx * 0.045));
          slat.style.transform = `rotateY(${lerp(72, 0, sp).toFixed(1)}deg)`;
          slat.style.opacity = ((1 - sp) * 0.88).toFixed(3);
        });

        const dp = easeOut(seg(p, 0.20 + i * 0.12, 0.72 + i * 0.10));
        drawEls.forEach((el) => {
          el.style.opacity = dp <= 0.01 ? '0' : '1';
          el.style.strokeDashoffset = (1 - dp).toFixed(4);
        });
        const fp = easeOut(seg(p, 0.54 + i * 0.10, 0.96));
        const hFill = fp * 36;
        fillRect.setAttribute('y', (36 - hFill).toFixed(2));
        fillRect.setAttribute('height', hFill.toFixed(2));
      });
    },
  });
}

/* ==========================================================================
   P11 · Risk Ledger (1000ms) — STRICT Vertical Centering + Bottom-Up Elevation
   ========================================================================== */
function buildFloorSvg() {
  const svg = s('svg', {
    className: 'p11-floor-svg p11-elevation-svg',
    viewBox: '0 0 420 132',
    role: 'img',
    'aria-label': '极简建筑楼层剖面图：1F至3F为12周岁以下安全合规区，4F以上及地下空间禁设培训区',
  });

  const safeClipRect = s('rect', { x: '62', y: '36', width: '0', height: '60' });
  svg.appendChild(s('defs', {}, [
    s('pattern', { id: 'p11-hatch', width: '8', height: '8', patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, [
      s('line', { x1: '0', y1: '0', x2: '0', y2: '8', stroke: 'var(--ink-muted)', 'stroke-opacity': '0.26', 'stroke-width': '1' }),
    ]),
    s('linearGradient', { id: 'p11-grad-safe', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.22' }),
      s('stop', { offset: '70%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.12' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.05' }),
    ]),
    s('clipPath', { id: 'p11-clip-safe' }, [safeClipRect]),
  ]));

  const axis = s('line', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', x1: '52', y1: '124', x2: '52', y2: '8', stroke: 'var(--svg-stroke)', 'stroke-width': '1' });

  const b1Hatch = s('rect', { x: '62', y: '96', width: '348', height: '26', fill: 'url(#p11-hatch)' });
  const tierB1 = s('g', {}, [
    b1Hatch,
    s('line', { x1: '52', y1: '122', x2: '410', y2: '122', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.45' }),
    (() => { const t = s('text', { x: '44', y: '113', 'text-anchor': 'end', fill: 'var(--ink-secondary)', 'font-size': '11', 'font-weight': '600', 'font-family': 'var(--font-num)' }); t.textContent = 'B1'; return t; })(),
    (() => { const t = s('text', { x: '78', y: '113', fill: 'var(--ink-secondary)', 'font-size': '11.5', 'font-weight': '500' }); t.textContent = '地下空间 · 禁设培训区'; return t; })(),
  ]);

  const tier12 = s('g', {}, [
    s('rect', { x: '62', y: '66', width: '348', height: '30', fill: 'url(#p11-grad-safe)', 'clip-path': 'url(#p11-clip-safe)' }),
    s('line', { x1: '62', y1: '66', x2: '62', y2: '96', stroke: 'var(--accent-cyan)', 'stroke-width': '2' }),
    s('line', { x1: '52', y1: '96', x2: '410', y2: '96', stroke: 'var(--svg-stroke)', 'stroke-width': '1.4', 'stroke-opacity': '0.85' }),
    ...[122, 168, 214].map((mx) => s('line', { x1: String(mx), y1: '72', x2: String(mx), y2: '90', stroke: 'var(--accent-cyan)', 'stroke-opacity': '0.2', 'stroke-width': '1' })),
    (() => { const t = s('text', { x: '44', y: '85', 'text-anchor': 'end', fill: 'var(--accent-cyan-text)', 'font-size': '11', 'font-weight': '600', 'font-family': 'var(--font-num)' }); t.textContent = '1F–2F'; return t; })(),
  ]);

  const tier3 = s('g', {}, [
    s('rect', { x: '62', y: '36', width: '348', height: '30', fill: 'url(#p11-grad-safe)', 'clip-path': 'url(#p11-clip-safe)' }),
    s('line', { x1: '62', y1: '36', x2: '62', y2: '66', stroke: 'var(--accent-cyan)', 'stroke-width': '2' }),
    s('line', { x1: '52', y1: '66', x2: '410', y2: '66', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.32', 'stroke-dasharray': '4 4' }),
    ...[122, 168, 214].map((mx) => s('line', { x1: String(mx), y1: '42', x2: String(mx), y2: '60', stroke: 'var(--accent-cyan)', 'stroke-opacity': '0.2', 'stroke-width': '1' })),
    (() => { const t = s('text', { x: '44', y: '55', 'text-anchor': 'end', fill: 'var(--accent-cyan-text)', 'font-size': '11', 'font-weight': '600', 'font-family': 'var(--font-num)' }); t.textContent = '3F'; return t; })(),
    (() => { const t = s('text', { x: '78', y: '70', fill: 'var(--accent-cyan-text)', 'font-size': '12.5', 'font-weight': '700' }); t.textContent = '12 周岁以下安全合规培训区'; return t; })(),
    (() => { const t = s('text', { x: '264', y: '70', fill: 'var(--ink-secondary)', 'font-size': '11', 'font-weight': '500' }); t.textContent = '直通地面出口'; return t; })(),
  ]);

  const t4Hatch = s('rect', { x: '62', y: '10', width: '348', height: '26', fill: 'url(#p11-hatch)' });
  const tier4 = s('g', {}, [
    t4Hatch,
    s('line', { x1: '52', y1: '36', x2: '410', y2: '36', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.55' }),
    s('line', { x1: '52', y1: '10', x2: '410', y2: '10', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.45' }),
    (() => { const t = s('text', { x: '44', y: '27', 'text-anchor': 'end', fill: 'var(--ink-secondary)', 'font-size': '11', 'font-weight': '600', 'font-family': 'var(--font-num)' }); t.textContent = '4F+'; return t; })(),
    (() => { const t = s('text', { x: '78', y: '27', fill: 'var(--ink-secondary)', 'font-size': '11.5', 'font-weight': '500' }); t.textContent = '4 层及以上 · 禁设低龄培训区（消防疏散红线）'; return t; })(),
  ]);

  const bpGrid = s('g', { className: 'p11-bp-grid', 'clip-path': 'url(#p11-clip-safe)', stroke: 'var(--accent-cyan)', 'stroke-opacity': '0.16', 'stroke-width': '0.6' }, [
    ...[96, 140, 184, 228, 272, 316, 360].map((x) => s('line', { x1: String(x), y1: '36', x2: String(x), y2: '96' })),
    s('line', { x1: '62', y1: '51', x2: '410', y2: '51', 'stroke-dasharray': '2 4' }),
    s('line', { x1: '62', y1: '81', x2: '410', y2: '81', 'stroke-dasharray': '2 4' }),
  ]);

  svg.append(axis, tierB1, tier12, tier3, bpGrid, tier4);
  return { svg, axis, safeClipRect, bpGrid, louverRects: [t4Hatch, b1Hatch], tiersTopDown: [tier4, tier3, tier12, tierB1] };
}

export function mountP11(sec, ch, _store, motion) {
  const b = ch.blocks;
  const watermark = h('span', { className: 'scene-watermark', 'aria-hidden': 'true', text: 'GUARD' });
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body' });
  const ledger = h('div', { className: 'p11-ledger p11-ledger--v6' });
  const rowEls = [];
  let floorRef = null;

  const accentBars = [];
  const scanTicks = [];
  const defenseKws = [];
  b.risks.forEach((r) => {
    const kwEl = h('strong', { className: 'p11-defense-kw', text: r.defenseKeyword });
    defenseKws.push(kwEl);
    const fixText = h('p', { className: 'p11-fix-text' }, [
      kwEl,
      document.createTextNode('：'),
      renderTextWithArea(r.fix),
    ]);

    let extra = null;
    if (r.metrics) {
      extra = h('div', { className: 'p11-metrics p11-metrics--v6' }, r.metrics.map((m) => h('span', { text: m })));
    } else if (r.hasFloorDiagram) {
      floorRef = buildFloorSvg();
      extra = floorRef.svg;
    }

    const accentBar = h('span', { className: 'p11-accent-bar', 'aria-hidden': 'true' });
    const scanTick = h('span', { className: 'p11-scan-tick', 'aria-hidden': 'true' });
    accentBars.push(accentBar);
    scanTicks.push(scanTick);
    const row = h('article', { className: 'p11-row p11-row--v6' }, [
      h('div', { className: 'p11-risk-cell p11-risk-cell--v6' }, [
        accentBar,
        scanTick,
        h('span', { className: 'p11-risk-label', text: r.risk }),
      ]),
      h('div', { className: 'p11-fix-cell p11-fix-cell--v6' }, [fixText, extra]),
    ]);
    ledger.appendChild(row);
    rowEls.push(row);
  });

  const xrayLaser = h('div', { className: 'p11-xray-laser', 'aria-hidden': 'true' }, [
    h('span', { className: 'p11-xray-tail' }),
    h('span', { className: 'p11-xray-core' }),
  ]);
  ledger.appendChild(xrayLaser);

  body.appendChild(ledger);
  inner.appendChild(body);
  sec.append(watermark, inner);

  let cachedLedgerH = 380;
  motion?.registerBeat(sec, {
    duration: 1080,
    onPrepare() {
      cachedLedgerH = ledger.offsetHeight || 380;
    },
    render(p) {
      applyWatermarkDrift(watermark, p, { dx: -12, scaleFrom: 1.03 });
      applyLift(header, seg(p, 0, 0.32), 8);

      // Full-Width Architectural X-Ray Laser Scanner sweeping top -> bottom (ZERO layout reads in rAF!)
      const scanP = seg(p, 0.04, 0.92);
      if (p <= 0.02 || p >= 0.95) {
        xrayLaser.style.opacity = '0';
        xrayLaser.style.transform = `translate3d(0px, ${(p >= 0.95 ? cachedLedgerH : 0).toFixed(1)}px, 0px)`;
      } else {
        xrayLaser.style.opacity = '1';
        xrayLaser.style.transform = `translate3d(0px, ${(scanP * Math.max(0, cachedLedgerH - 28)).toFixed(1)}px, 0px)`;
      }

      const rowTriggers = [0.10, 0.28, 0.46, 0.62];
      rowEls.forEach((row, i) => {
        if (row._op !== '1') { row._op = '1'; row.style.opacity = '1'; }
        const rp = easeOut(seg(p, rowTriggers[i] - 0.04, rowTriggers[i] + 0.16));
        accentBars[i].style.transform = `scaleY(${rp.toFixed(4)})`;
        scanTicks[i].style.opacity = p >= rowTriggers[i] ? '0.9' : '0';
        const kwPulse = seg(p, rowTriggers[i], rowTriggers[i] + 0.18);
        defenseKws[i].style.opacity = (0.78 + 0.22 * (kwPulse > 0 ? 1 : 0)).toFixed(2);
      });

      if (floorRef) {
        const axP = easeOut(seg(p, 0.42, 0.88));
        floorRef.axis.style.opacity = axP <= 0.01 ? '0' : '1';
        floorRef.axis.style.strokeDashoffset = (1 - axP).toFixed(4);
        // Top-down X-ray reveal synced with laser descending through 4F+ -> 3F -> 1F-2F -> B1
        floorRef.tiersTopDown.forEach((g, i) => {
          const tp = easeOut(seg(p, 0.54 + i * 0.08, 0.72 + i * 0.08));
          g.style.opacity = (0.28 + 0.72 * tp).toFixed(3);
        });
        const safeW = easeOut(seg(p, 0.62, 0.88)) * 348;
        floorRef.safeClipRect.setAttribute('width', safeW.toFixed(1));
        floorRef.bpGrid.style.opacity = seg(p, 0.66, 0.90).toFixed(3);
        floorRef.louverRects.forEach((lr, i) => {
          const start = i === 0 ? 0.54 : 0.76;
          const lp = easeOut(seg(p, start, start + 0.16));
          lr.style.clipPath = lp <= 0.01 ? 'polygon(0 0, 0 0, 0 100%, 0 100%)' : `polygon(0 0, ${(Math.min(1, lp * 1.15) * 100).toFixed(1)}% 0, ${(Math.max(0, lp * 1.15 - 0.15) * 100).toFixed(1)}% 100%, 0 100%)`;
        });
      }
    },
  });
}

/* ==========================================================================
   P12 · 12-Month Gantt (1100ms) — Ruler Draw + Bar Growth + M1→M12 Probe
   ========================================================================== */
export function mountP12(sec, ch, _store, motion) {
  const b = ch.blocks;
  const watermark = h('span', { className: 'scene-watermark', 'aria-hidden': 'true', text: 'M1—M12' });
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body' });

  const activeBadge = h('span', { className: 'meta-tag p12-live-badge', text: 'M1 · 启动筹备' });
  body.appendChild(h('div', { className: 'p12-top p12-top--passive' }, [activeBadge]));

  const mTags = [];
  const monthHdr = h('div', { className: 'p12-months-hdr p12-months-hdr--passive' });
  for (let m = 1; m <= 12; m++) {
    const tag = h('span', { className: 'p12-m-tag', text: `M${m}`, dataset: { active: String(m === 1) } });
    monthHdr.appendChild(tag);
    mTags.push(tag);
  }

  const ganttWrap = h('div', { className: 'p12-gantt-wrap p12-gantt-v6' }, [
    h('div', { className: 'p12-head-row' }, [
      h('div', { className: 'p12-cell-pad', text: '推进阶段' }),
      h('div', { className: 'p12-timeline-hdr' }, [
        h('div', { className: 'p12-quarters' }, ['Q1', 'Q2 · 并行期', 'Q3', 'Q4'].map((q) => h('span', { text: q }))),
        monthHdr,
      ]),
      h('div', { className: 'p12-cell-pad', text: '阶段交付' }),
    ]),
  ]);

  const laneRefs = [];
  const probeTracks = [];
  const barEls = [];
  const overlapBgs = [];

  b.phases.forEach((ph) => {
    const leftPct = ((ph.startMonth - 1) / 12) * 100;
    const widthPct = ((ph.endMonth - ph.startMonth + 1) / 12) * 100;
    const track = h('div', { className: 'p12-track-area' });
    [[3, 2], [5, 1], [7, 1]].forEach(([startIdx, span]) => {
      const ov = h('div', { className: 'p12-overlap-bg', style: `left:${(startIdx / 12) * 100}%;width:${(span / 12) * 100}%` });
      track.appendChild(ov);
      overlapBgs.push({ el: ov, startM: startIdx + 1, endM: startIdx + span });
    });
    const probeShift = h('div', { className: 'p12-probe-shift p12-scrub-el' }, [h('div', { className: 'p12-probe-line' })]);
    probeTracks.push(probeShift);
    track.appendChild(probeShift);

    const barEl = h('div', {
      className: `${ph.tone === 'amber' ? 'p12-bar p12-bar--amber' : 'p12-bar'} p12-scrub-el`,
      style: `margin-left:${leftPct}%;width:${widthPct}%;transform-origin:left center`,
    });
    barEls.push({ el: barEl, ph, leftPct, widthPct });
    track.appendChild(barEl);
    track.appendChild(h('div', { className: 'p12-inline-action', text: ph.action }));

    const row = h('div', { className: 'p12-lane-row p12-lane-row--v6' }, [
      h('div', { className: 'p12-cell-pad' }, [h('span', { className: 'p12-phase-name', text: `${ph.num} ${ph.name}` }), h('span', { className: 'p12-phase-time', text: ph.time })]),
      track,
      h('div', { className: 'p12-cell-pad p12-output-cell', text: ph.output }),
    ]);
    ganttWrap.appendChild(row);
    laneRefs.push({ row, ph });
  });
  body.appendChild(ganttWrap);

  const mobMonths = h('div', { className: 'p12-mob-months p12-mob-months--passive' });
  const mobMTags = [];
  for (let m = 1; m <= 12; m++) {
    const mt = h('span', { className: 'p12-mob-mtag', text: `M${m}`, dataset: { active: String(m === 1) } });
    mobMonths.appendChild(mt);
    mobMTags.push(mt);
  }
  const mobProgressFill = h('div', { className: 'p12-mob-progress-fill', style: 'transform:scaleY(1)' });
  const mobList = h('div', { className: 'p12-mob-list' }, [mobProgressFill]);
  const mobItems = b.phases.map((ph) => {
    const item = h('div', { className: 'p12-mob-item', dataset: { tone: ph.tone } }, [
      h('div', { className: 'p12-mob-item__head' }, [h('strong', { className: 'p12-mob-item__title', text: `${ph.num} ${ph.name}` }), h('span', { className: 'num-tabular p12-mob-item__time', text: ph.time })]),
      h('p', { className: 'p12-mob-item__action', text: ph.action }),
      h('p', { className: 'p12-mob-item__output', text: `交付：${ph.output}` }),
    ]);
    mobList.appendChild(item);
    return { item, ph };
  });
  body.appendChild(h('div', { className: 'p12-mobile' }, [mobMonths, mobList]));

  inner.appendChild(body);
  sec.append(watermark, inner);

  motion?.registerBeat(sec, {
    duration: 1100,
    render(p) {
      applyWatermarkDrift(watermark, p, { dx: 14, scaleFrom: 1.03 });
      applyLift(header, seg(p, 0, 0.30), 8);
      applyLift(ganttWrap, seg(p, 0.04, 0.30), 8);

      // Phase 1 (0 -> 0.52): Brass Slide-Rule bars slide out from M1 left parking line
      barEls.forEach(({ el, ph, leftPct, widthPct }, i) => {
        const dx0 = ph.startMonth === 1 ? -18 : -(leftPct / widthPct) * 100;
        const slideP = easeSpring(seg(p, 0.02 + i * 0.05, 0.34 + i * 0.05), 0.03);
        const dx = dx0 * (1 - slideP);
        el.style.transform = Math.abs(dx) < 0.05 ? 'translate3d(0%, 0, 0)' : `translate3d(${dx.toFixed(2)}%, 0, 0)`;
      });

      // Phase 2 (0.45 -> 0.98): Magnifying optical month cursor with Gaussian wave
      const cursorP = seg(p, 0.45, 0.96);
      const cursorM = 1 + easeOut(cursorP) * 11;
      const currentMonth = Math.max(1, Math.min(12, Math.round(cursorM)));
      const probePct = Math.max(0, ((cursorM - 0.5) / 12) * 100);
      const probeOp = seg(p, 0.44, 0.54);

      probeTracks.forEach((pt) => {
        pt.style.opacity = probeOp.toFixed(3);
        pt.style.transform = `translate3d(${probePct.toFixed(2)}%, 0, 0)`;
      });
      overlapBgs.forEach(({ el, startM, endM }) => {
        const hit = cursorM >= startM - 0.6 && cursorM <= endM + 1.2 && p > 0.44;
        el.style.opacity = hit ? '0.68' : (p > 0.44 && cursorM > endM + 1.2) ? '0.32' : '0.12';
      });
      mobProgressFill.style.transform = `scaleY(${p.toFixed(3)})`;
      const waveActive = p > 0.45 && p < 0.99 ? 1 : 0;
      mTags.forEach((el, i) => {
        el.setAttribute('data-active', String(i + 1 === currentMonth));
        const w = gaussianWave(i + 1, cursorM, 1.35) * waveActive;
        el.style.transform = w > 0.01 ? `scale(${(1 + 0.32 * w).toFixed(3)})` : '';
      });
      mobMTags.forEach((el, i) => el.setAttribute('data-active', String(i + 1 === currentMonth)));

      const hits = b.phases.filter((ph) => currentMonth >= ph.startMonth && currentMonth <= ph.endMonth);
      const nextBadgeText = hits.length > 1 ? `M${currentMonth} · 并行 ${hits.length} 项` : `M${currentMonth} · ${hits[0]?.name || ''}`;
      if (activeBadge._lastText !== nextBadgeText) {
        activeBadge._lastText = nextBadgeText;
        activeBadge.textContent = nextBadgeText;
        activeBadge.className = hits.some((x) => x.tone === 'amber') ? 'meta-tag meta-tag--amber p12-live-badge' : 'meta-tag p12-live-badge';
      }

      laneRefs.forEach(({ row, ph }) => row.classList.toggle('is-hit', currentMonth >= ph.startMonth && currentMonth <= ph.endMonth));
      mobItems.forEach(({ item, ph }) => item.classList.toggle('is-hit', currentMonth >= ph.startMonth && currentMonth <= ph.endMonth));
    },
  });
}

/* ==========================================================================
   P13 · Decision Review (950ms) — Vertical Spine + Item 02 Padlock Settle
   ========================================================================== */
const LOCK_SHACKLE_OPEN = [['M', 7, 11], ['L', 7, 4.5], ['C', 7, 1.5, 17, 1.5, 17, 4.5], ['L', 17, 8]];
const LOCK_SHACKLE_CLOSED = [['M', 7, 11], ['L', 7, 7], ['C', 7, 4.2, 17, 4.2, 17, 7], ['L', 17, 11]];

function makeLockSvg() {
  const shackle = s('path', { class: 'p13-lock-shackle-v7', d: lerpPathPoints(LOCK_SHACKLE_OPEN, LOCK_SHACKLE_CLOSED, 1) });
  const svg = s('svg', {
    class: 'p13-lock-svg', width: '15', height: '15', viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
  }, [shackle, s('rect', { x: '4', y: '11', width: '16', height: '10', rx: '2' })]);
  return { svg, shackle };
}

export function mountP13(sec, ch, _store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const grid = h('div', { className: 'p13-grid' });
  const aside = h('aside', { className: 'p13-aside' }, [
    h('p', { className: 'scene-kicker' }, [
      h('span', { text: ch.kicker }),
      ch.kickerSub ? h('span', { className: 'scene-kicker__sep', 'aria-hidden': 'true', text: '/' }) : null,
      ch.kickerSub ? h('span', { className: 'scene-kicker__sub', text: ch.kickerSub }) : null,
    ]),
    h('h2', { className: 'p13-title', text: ch.headline || ch.title }),
    ch.shortSummary ? h('p', { className: 'p13-lead', text: ch.shortSummary }) : null,
  ]);

  const spineLine = h('span', { className: 'p13-spine-fill', 'aria-hidden': 'true' });
  const calPinTop = h('span', { className: 'p13-caliper__pin p13-caliper__pin--top' });
  const calPinBot = h('span', { className: 'p13-caliper__pin p13-caliper__pin--bot' });
  const caliper = h('div', { className: 'p13-caliper', 'aria-hidden': 'true' }, [
    h('span', { className: 'p13-caliper__beam' }),
    h('span', { className: 'p13-caliper__ticks' }),
    h('span', { className: 'p13-caliper__jaw p13-caliper__jaw--top' }),
    h('span', { className: 'p13-caliper__jaw p13-caliper__jaw--bot' }),
    calPinTop,
    calPinBot,
  ]);
  const list = h('div', { className: 'p13-list p13-list--v7' }, [spineLine, caliper]);
  const rowEls = [];
  const branchLines = [];
  let shackleEl = null;
  let badgeGlint = null;

  b.decisions.forEach((d) => {
    let badge = null;
    if (d.preconditionBadge) {
      const lock = makeLockSvg();
      shackleEl = lock.shackle;
      badgeGlint = h('span', { className: 'm-glint-layer', 'aria-hidden': 'true' });
      badge = h('span', { className: 'meta-tag meta-tag--amber p13-pre-badge' }, [badgeGlint, lock.svg, h('span', { text: d.preconditionBadge })]);
    }
    const branch = h('span', { className: 'p13-branch-line', 'aria-hidden': 'true' });
    branchLines.push(branch);
    const row = h('article', {
      className: 'p13-row p13-row--v7',
      dataset: { pre: String(Boolean(d.preconditionBadge)) },
    }, [
      branch,
      h('span', { className: 'p13-row__num', text: d.num }),
      h('div', {}, [
        h('div', { className: 'p13-row__head' }, [h('span', { className: 'p13-row__title', text: d.title }), badge]),
        h('p', { className: 'p13-row__desc', text: d.desc }),
      ]),
    ]);
    list.appendChild(row);
    rowEls.push(row);
  });

  grid.append(aside, list);
  inner.appendChild(grid);
  sec.appendChild(inner);

  let cachedRowBoxes = [
    { t: 0, h: 96 }, { t: 96, h: 104 }, { t: 200, h: 96 }, { t: 296, h: 96 },
  ];
  let lastCalTf = '';
  let lastCalH = '';
  let lastShackleD = '';

  motion?.registerBeat(sec, {
    duration: 1080,
    onPrepare() {
      cachedRowBoxes = rowEls.map((el, idx) => ({
        t: el?.offsetTop ?? idx * 100,
        h: el?.offsetHeight || 96,
      }));
    },
    render(p) {
      applyLift(aside, seg(p, 0, 0.34), 8);
      spineLine.style.transform = `scaleY(${easeOut(seg(p, 0.04, 0.72)).toFixed(4)})`;
      rowEls.forEach((row, i) => {
        if (row._op !== '1') { row._op = '1'; row.style.opacity = '1'; }
        branchLines[i].style.transform = `scaleX(${easeOut(seg(p, 0.14 + i * 0.13, 0.42 + i * 0.13)).toFixed(4)})`;
      });

      // Dynamic Vernier Caliper Bracket Lock across 01 -> 02 -> 03 -> 04 -> All (ZERO layout reads in rAF!)
      const b0 = cachedRowBoxes[0];
      const b1 = cachedRowBoxes[1];
      const b2 = cachedRowBoxes[2];
      const b3 = cachedRowBoxes[3];
      let cTop = b0.t;
      let cH = b0.h;
      let pinOp = 0;

      if (p < 0.14) {
        cTop = b0.t; cH = b0.h;
      } else if (p < 0.30) {
        const k = easeOut(seg(p, 0.14, 0.30));
        cTop = lerp(b0.t, b1.t, k); cH = lerp(b0.h, b1.h, k);
      } else if (p < 0.44) {
        const pinch = Math.sin(seg(p, 0.30, 0.44) * Math.PI) * 3;
        cTop = b1.t + pinch; cH = Math.max(24, b1.h - pinch * 2);
        pinOp = Math.sin(seg(p, 0.30, 0.44) * Math.PI);
      } else if (p < 0.58) {
        const k = easeOut(seg(p, 0.44, 0.58));
        cTop = lerp(b1.t, b2.t, k); cH = lerp(b1.h, b2.h, k);
      } else if (p < 0.72) {
        const k = easeOut(seg(p, 0.58, 0.72));
        cTop = lerp(b2.t, b3.t, k); cH = lerp(b2.h, b3.h, k);
      } else {
        const k = easeSpring(seg(p, 0.72, 1.0), 0.025);
        const fullH = Math.max(b3.t + b3.h - b0.t, b0.h);
        cTop = lerp(b3.t, b0.t, k);
        cH = lerp(b3.h, fullH, k);
      }

      const calTf = `translate3d(0px, ${cTop.toFixed(1)}px, 0px)`;
      const calHStr = `${cH.toFixed(1)}px`;
      if (calTf !== lastCalTf) { lastCalTf = calTf; caliper.style.transform = calTf; }
      if (calHStr !== lastCalH) { lastCalH = calHStr; caliper.style.height = calHStr; }
      const pinOpStr = pinOp.toFixed(3);
      calPinTop.style.opacity = pinOpStr;
      calPinBot.style.opacity = pinOpStr;

      if (shackleEl) {
        const lockP = easeSpring(seg(p, 0.32, 0.46), 0.05);
        const nextD = lerpPathPoints(LOCK_SHACKLE_OPEN, LOCK_SHACKLE_CLOSED, lockP);
        if (nextD !== lastShackleD) { lastShackleD = nextD; shackleEl.setAttribute('d', nextD); }
      }
      if (badgeGlint) {
        applyGlint(badgeGlint, p, [0.36, 0.58]);
      }
    },
  });
}

/* ==========================================================================
   P14 · Standalone Full-Screen Closing (950ms) — Zero P13 Bleed
   ========================================================================== */
const STEM_BUD = [['M', 14, 24], ['L', 14, 22]];
const STEM_FULL = [['M', 14, 24], ['L', 14, 11]];
const LEAF_L_BUD = [['M', 14, 17], ['C', 13.5, 17, 13.2, 16.5, 13.4, 15.8], ['C', 13.7, 16.1, 14, 16.5, 14, 17], ['Z']];
const LEAF_L_FULL = [['M', 14, 17], ['C', 9.5, 17, 6.5, 14.4, 6.5, 11], ['C', 10.7, 11, 14, 13.2, 14, 17], ['Z']];
const LEAF_R_BUD = [['M', 14, 13], ['C', 14.5, 13, 14.8, 12.5, 14.6, 11.8], ['C', 14.3, 12.1, 14, 12.5, 14, 13], ['Z']];
const LEAF_R_FULL = [['M', 14, 13], ['C', 18.5, 13, 21.5, 10.4, 21.5, 7], ['C', 17.3, 7, 14, 9.2, 14, 13], ['Z']];

export function mountP14(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const arcGrad = s('linearGradient', { id: 'p14-grad-arc', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
    s('stop', { offset: '0%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.9' }),
    s('stop', { offset: '60%', 'stop-color': 'var(--ink-primary)', 'stop-opacity': '0.4' }),
    s('stop', { offset: '100%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.2' }),
  ]);
  const arcRings = [100, 165, 230, 295].map((r) =>
    s('circle', { className: 'p14-arc-ring-v7', cx: '290', cy: '70', r: String(r), fill: 'none', stroke: 'url(#p14-grad-arc)', 'stroke-width': '1.2' })
  );
  const arcs = s('svg', { className: 'p14-arcs', viewBox: '0 0 360 360', 'aria-hidden': 'true' }, [s('defs', {}, [arcGrad]), ...arcRings]);

  const leafGrad = s('linearGradient', { id: 'p14-grad-leaf', x1: '0%', y1: '100%', x2: '100%', y2: '0%' }, [
    s('stop', { offset: '0%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.32' }),
    s('stop', { offset: '100%', 'stop-color': 'var(--accent-cyan-text)', 'stop-opacity': '0.12' }),
  ]);
  const sStem = s('path', { d: lerpPathPoints(STEM_BUD, STEM_FULL, 1) });
  const sLeafL = s('path', { d: lerpPathPoints(LEAF_L_BUD, LEAF_L_FULL, 1), fill: 'url(#p14-grad-leaf)' });
  const sLeafR = s('path', { d: lerpPathPoints(LEAF_R_BUD, LEAF_R_FULL, 1), fill: 'url(#p14-grad-leaf)' });
  const seedling = s('svg', {
    className: 'p14-seedling', width: '28', height: '28', viewBox: '0 0 28 28',
    fill: 'none', stroke: 'var(--accent-cyan-text)', 'stroke-width': '1.5',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
  }, [s('defs', {}, [leafGrad]), sStem, sLeafL, sLeafR]);

  const kickerEl = h('div', { className: 'p14-kicker' }, [
    h('span', { className: 'brand-dots', 'aria-hidden': 'true' }, [
      h('span', { className: 'brand-dot brand-dot--cyan' }),
      h('span', { className: 'brand-dot brand-dot--amber' }),
    ]),
    h('span', { text: b.kicker }),
  ]);

  const line1El = h('p', { className: 'p14-line1 p14-clip-v7', text: b.line1 });
  const dropDot = h('span', { className: 'p14-drop-dot' });
  const dropRipple = h('span', { className: 'p14-drop-ripple-v7' });
  const line2El = h('h2', { className: 'p14-line2 p14-clip-v7' }, [
    b.line2Prefix,
    h('span', { className: 'p14-line2-accent' }, [
      b.line2Accent,
      h('span', { className: 'p14-drop-wrap', 'aria-hidden': 'true' }, [dropDot, dropRipple]),
    ]),
  ]);

  const bottomEl = h('div', { className: 'p14-bottom' }, [
    h('p', { className: 'p14-cta', text: b.cta }),
    h('div', { className: 'p14-credits-wrap' }, [
      seedling,
      h('div', { className: 'p14-credits' }, b.credits.map((c) => h('div', {}, [h('strong', { text: `${c.label}：` }), c.value]))),
    ]),
    h('button', {
      type: 'button',
      className: 'btn-ghost p14-return-btn',
      text: b.returnLabel || '回到首页 ↑',
      onClick: () => {
        if (motion?.jumpToChapter) motion.jumpToChapter('p01');
        else store.setState({ activeChapter: 'p01', direction: -1 });
      },
    }),
  ]);

  const quotesEl = h('div', { className: 'p14-quotes' }, [line1El, line2El]);
  const line1Ref = quotesEl.firstChild;
  const gravityDrop = h('span', { className: 'p14-gravity-drop', 'aria-hidden': 'true' });
  line2El.querySelector('.p14-drop-wrap')?.appendChild(gravityDrop);
  void line1Ref;

  const wrap = h('div', { className: 'p14-wrap' }, [
    arcs, kickerEl, quotesEl, bottomEl,
  ]);
  inner.appendChild(wrap);
  sec.appendChild(inner);

  motion?.registerBeat(sec, {
    duration: 1100,
    render(p) {
      applyLift(kickerEl, seg(p, 0, 0.30), 6);

      // Phase 1 (0 -> 0.30): Gravitational Light Drop accelerates into anchor dot
      const fallT = seg(p, 0, 0.30);
      if (p <= 0.01 || p >= 0.31) {
        gravityDrop.style.opacity = '0';
        gravityDrop.style.transform = `translate3d(0, ${(p >= 0.31 ? 0 : -230).toFixed(1)}px, 0) scaleY(1)`;
      } else {
        gravityDrop.style.opacity = '1';
        const fy = lerp(-230, 0, easeGravity(fallT));
        const fSy = lerp(2.2, 0.9, fallT);
        gravityDrop.style.transform = `translate3d(0, ${fy.toFixed(1)}px, 0) scaleY(${fSy.toFixed(2)})`;
      }
      dropDot.style.opacity = p >= 0.29 ? '1' : '0';

      // Phase 2 (0.30 -> 0.94): Concentric rings ride outward Gaussian phase wave
      const waveCenter = lerp(-0.15, 1.35, seg(p, 0.30, 0.94));
      const waveActive = p >= 0.30 && p < 0.99 ? 1 : 0;
      arcRings.forEach((rg, i) => {
        const w = gaussianWave(i * 0.26, waveCenter, 0.24) * waveActive;
        rg.style.opacity = (0.72 + 0.28 * w).toFixed(3);
        rg.style.transform = `scale(${(1 + 0.085 * w).toFixed(4)})`;
      });

      // Closing poetic lines stay permanently opacity: 1 with subtle symmetric impact breathe
      const impK = seg(p, 0.30, 0.66);
      const qScale = impK > 0 && impK < 1 ? 1 + 0.012 * Math.sin(impK * Math.PI) : 1;
      quotesEl.style.opacity = '1';
      quotesEl.style.transform = `scale(${qScale.toFixed(4)})`;

      const ripP = easeOut(seg(p, 0.30, 0.88));
      dropRipple.style.opacity = (ripP > 0 && ripP < 1 ? (1 - ripP) * 0.92 : 0).toFixed(3);
      dropRipple.style.transform = `scale(${lerp(0.6, 2.6, ripP).toFixed(3)})`;

      applyLift(bottomEl, seg(p, 0.34, 0.82), 10);
      // Organic seedling sprout triggered by drop impact energy
      const stemP = easeSpring(seg(p, 0.32, 0.68), 0.05);
      const leafLP = easeSpring(seg(p, 0.56, 0.90), 0.04);
      const leafRP = easeSpring(seg(p, 0.64, 0.98), 0.04);
      sStem.setAttribute('d', lerpPathPoints(STEM_BUD, STEM_FULL, stemP));
      sLeafL.setAttribute('d', lerpPathPoints(LEAF_L_BUD, LEAF_L_FULL, leafLP));
      sLeafR.setAttribute('d', lerpPathPoints(LEAF_R_BUD, LEAF_R_FULL, leafRP));
      sLeafL.style.opacity = seg(p, 0.54, 0.68).toFixed(3);
      sLeafR.style.opacity = seg(p, 0.62, 0.76).toFixed(3);
    },
  });
}
