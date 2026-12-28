/**
 * scenes-c.js — V7.0.0 Bidirectional Fixed-Speed Architectural Beats P10–P14
 * - Zero direct rAF / Zero setInterval inside scenes.
 * - P10 (900ms): Faint `01/02/03` column watermarks + self-drawing line-art icons.
 * - P11 (1000ms): STRICT vertical centering on left red titles (`<= 2px` delta) +
 *        bottom-to-top architectural elevation SVG (`B1 → 1F–2F → 3F → 4F+`).
 * - P12 (1100ms): Ruler draw + 5 Gantt bar growth + M1→M12 probe sweep.
 * - P13 (950ms): Vertical governance spine draw + 4 items + Item 02 padlock settle.
 * - P14 (950ms): Standalone 100svh theater closing (zero P13 bleed) + arcs +
 *        clip-path poetic lines + drop-dot ripple + seedling SVG draw.
 */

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

function applyLift(el, t, dy = 16) {
  if (!el) return;
  const e = easeOut(clamp01(t));
  el.style.opacity = e.toFixed(3);
  el.style.transform = `translate3d(0, ${((1 - e) * dy).toFixed(2)}px, 0)`;
}

/* ==========================================================================
   P10 · 3 Outcome Columns (900ms) — Faint `01/02/03` Watermarks + Icon Draw
   ========================================================================== */
function makeOutcomeIcon(idx, isAmber) {
  const stroke = isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  const drawEls = [];
  const base = {
    class: 'p10-icon', width: '34', height: '34', viewBox: '0 0 36 36',
    fill: 'none', stroke, 'stroke-width': '1.5',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
  };
  let svg;
  if (idx === 0) {
    const r = s('rect', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', x: '5', y: '8', width: '26', height: '18', rx: '3' });
    const l1 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M18 22v-8' });
    const l2 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M18 16c-3 0-5-2-5-4 3 0 5 1.5 5 4Z' });
    const l3 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M18 14c3 0 5-2 5-4-3 0-5 1.5-5 4Z' });
    const l4 = s('line', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', x1: '12', y1: '30', x2: '24', y2: '30' });
    drawEls.push(r, l1, l2, l3, l4);
    svg = s('svg', base, drawEls);
  } else if (idx === 1) {
    const c1 = s('circle', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', cx: '9', cy: '18', r: '4.5' });
    const c2 = s('circle', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', cx: '27', cy: '18', r: '4.5' });
    const p1 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M13.5 18h9' });
    const p2 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M11 12c3.5-4 10.5-4 14 0' });
    const p3 = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M11 24c3.5 4 10.5 4 14 0' });
    drawEls.push(c1, c2, p1, p2, p3);
    svg = s('svg', base, drawEls);
  } else {
    const star = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M18 5l3.6 7.4L30 13.6l-6 5.8 1.4 8.2L18 23.6l-7.4 4 1.4-8.2-6-5.8 8.4-1.2L18 5Z' });
    drawEls.push(star);
    svg = s('svg', base, [star, s('circle', { cx: '18', cy: '17', r: '2.2', fill: stroke, stroke: 'none' })]);
  }
  return { svg, drawEls };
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
    const { svg: iconSvg, drawEls } = makeOutcomeIcon(idx, o.tone === 'amber');
    const col = h('article', { className: 'p10-col p10-col--v7', dataset: { tone: o.tone } }, [
      h('span', { className: 'p10-col-wm num-tabular', 'aria-hidden': 'true', text: o.num }),
      h('div', { className: 'p10-col__meta' }, [
        h('div', { className: 'p10-col__icon-num' }, [iconSvg, h('span', { className: 'p10-col__num', text: o.num })]),
      ]),
      h('h3', { className: 'p10-col__title', text: o.title }),
      h('p', { className: 'p10-col__action', text: o.how }),
      h('div', { className: 'p10-value' }, [h('strong', { text: '街道收获' }), h('span', { text: o.value })]),
    ]);
    cols.appendChild(col);
    colItems.push({ col, drawEls });
  });

  body.appendChild(cols);
  inner.appendChild(body);
  sec.appendChild(inner);

  motion?.registerBeat(sec, {
    duration: 900,
    render(p) {
      applyLift(header, seg(p, 0, 0.3), 14);
      colItems.forEach(({ col, drawEls }, i) => {
        applyLift(col, seg(p, 0.12 + i * 0.14, 0.56 + i * 0.14), 18);
        const dp = easeOut(seg(p, 0.24 + i * 0.16, 0.72 + i * 0.16));
        drawEls.forEach((el) => { el.style.strokeDashoffset = (1 - dp).toFixed(4); });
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

  svg.appendChild(s('defs', {}, [
    s('pattern', { id: 'p11-hatch', width: '8', height: '8', patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, [
      s('line', { x1: '0', y1: '0', x2: '0', y2: '8', stroke: 'var(--ink-muted)', 'stroke-opacity': '0.24', 'stroke-width': '1' }),
    ]),
  ]));

  const axis = s('line', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', x1: '52', y1: '124', x2: '52', y2: '8', stroke: 'var(--svg-stroke)', 'stroke-width': '1' });

  // Ordered bottom-to-top for architectural assembly animation!
  const tierB1 = s('g', {}, [
    s('rect', { x: '62', y: '96', width: '348', height: '26', fill: 'url(#p11-hatch)' }),
    s('line', { x1: '52', y1: '122', x2: '410', y2: '122', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.45' }),
    (() => { const t = s('text', { x: '44', y: '113', 'text-anchor': 'end', fill: 'var(--ink-secondary)', 'font-size': '11', 'font-weight': '600', 'font-family': 'var(--font-num)' }); t.textContent = 'B1'; return t; })(),
    (() => { const t = s('text', { x: '78', y: '113', fill: 'var(--ink-secondary)', 'font-size': '11.5', 'font-weight': '500' }); t.textContent = '地下空间 · 禁设培训区'; return t; })(),
  ]);

  const tier12 = s('g', {}, [
    s('rect', { x: '62', y: '66', width: '348', height: '30', fill: 'var(--accent-cyan-soft)' }),
    s('line', { x1: '62', y1: '66', x2: '62', y2: '96', stroke: 'var(--accent-cyan)', 'stroke-width': '2' }),
    s('line', { x1: '52', y1: '96', x2: '410', y2: '96', stroke: 'var(--svg-stroke)', 'stroke-width': '1.4', 'stroke-opacity': '0.85' }),
    ...[122, 168, 214].map((mx) => s('line', { x1: String(mx), y1: '72', x2: String(mx), y2: '90', stroke: 'var(--accent-cyan)', 'stroke-opacity': '0.2', 'stroke-width': '1' })),
    (() => { const t = s('text', { x: '44', y: '85', 'text-anchor': 'end', fill: 'var(--accent-cyan-text)', 'font-size': '11', 'font-weight': '600', 'font-family': 'var(--font-num)' }); t.textContent = '1F–2F'; return t; })(),
  ]);

  const tier3 = s('g', {}, [
    s('rect', { x: '62', y: '36', width: '348', height: '30', fill: 'var(--accent-cyan-soft)' }),
    s('line', { x1: '62', y1: '36', x2: '62', y2: '66', stroke: 'var(--accent-cyan)', 'stroke-width': '2' }),
    s('line', { x1: '52', y1: '66', x2: '410', y2: '66', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.32', 'stroke-dasharray': '4 4' }),
    ...[122, 168, 214].map((mx) => s('line', { x1: String(mx), y1: '42', x2: String(mx), y2: '60', stroke: 'var(--accent-cyan)', 'stroke-opacity': '0.2', 'stroke-width': '1' })),
    (() => { const t = s('text', { x: '44', y: '55', 'text-anchor': 'end', fill: 'var(--accent-cyan-text)', 'font-size': '11', 'font-weight': '600', 'font-family': 'var(--font-num)' }); t.textContent = '3F'; return t; })(),
    (() => { const t = s('text', { x: '78', y: '70', fill: 'var(--accent-cyan-text)', 'font-size': '12.5', 'font-weight': '700' }); t.textContent = '12 周岁以下安全合规培训区'; return t; })(),
    (() => { const t = s('text', { x: '264', y: '70', fill: 'var(--ink-secondary)', 'font-size': '11', 'font-weight': '500' }); t.textContent = '直通地面出口'; return t; })(),
  ]);

  const tier4 = s('g', {}, [
    s('rect', { x: '62', y: '10', width: '348', height: '26', fill: 'url(#p11-hatch)' }),
    s('line', { x1: '52', y1: '36', x2: '410', y2: '36', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.55' }),
    s('line', { x1: '52', y1: '10', x2: '410', y2: '10', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.45' }),
    (() => { const t = s('text', { x: '44', y: '27', 'text-anchor': 'end', fill: 'var(--ink-secondary)', 'font-size': '11', 'font-weight': '600', 'font-family': 'var(--font-num)' }); t.textContent = '4F+'; return t; })(),
    (() => { const t = s('text', { x: '78', y: '27', fill: 'var(--ink-secondary)', 'font-size': '11.5', 'font-weight': '500' }); t.textContent = '4 层及以上 · 禁设低龄培训区（消防疏散红线）'; return t; })(),
  ]);

  svg.append(axis, tierB1, tier12, tier3, tier4);
  return { svg, axis, tiersBottomUp: [tierB1, tier12, tier3, tier4] };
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

  b.risks.forEach((r) => {
    const fixText = h('p', { className: 'p11-fix-text' }, [
      h('strong', { className: 'p11-defense-kw', text: r.defenseKeyword }),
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

    const row = h('article', { className: 'p11-row p11-row--v6' }, [
      h('div', { className: 'p11-risk-cell p11-risk-cell--v6' }, [
        h('span', { className: 'p11-risk-label', text: r.risk }),
      ]),
      h('div', { className: 'p11-fix-cell p11-fix-cell--v6' }, [fixText, extra]),
    ]);
    ledger.appendChild(row);
    rowEls.push(row);
  });

  body.appendChild(ledger);
  inner.appendChild(body);
  sec.append(watermark, inner);

  motion?.registerBeat(sec, {
    duration: 1000,
    render(p) {
      watermark.style.opacity = (0.04 * seg(p, 0, 0.5)).toFixed(3);
      applyLift(header, seg(p, 0, 0.28), 14);
      rowEls.forEach((row, i) => applyLift(row, seg(p, 0.08 + i * 0.11, 0.42 + i * 0.11), 14));

      if (floorRef) {
        floorRef.axis.style.strokeDashoffset = (1 - easeOut(seg(p, 0.42, 0.72))).toFixed(4);
        floorRef.tiersBottomUp.forEach((g, i) => {
          const tp = easeOut(seg(p, 0.44 + i * 0.11, 0.66 + i * 0.11));
          g.style.opacity = tp.toFixed(3);
          g.style.transform = `translate3d(0, ${((1 - tp) * 8).toFixed(2)}px, 0)`;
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

  b.phases.forEach((ph) => {
    const leftPct = ((ph.startMonth - 1) / 12) * 100;
    const widthPct = ((ph.endMonth - ph.startMonth + 1) / 12) * 100;
    const track = h('div', { className: 'p12-track-area' });
    [[3, 2], [5, 1], [7, 1]].forEach(([startIdx, span]) => {
      track.appendChild(h('div', { className: 'p12-overlap-bg', style: `left:${(startIdx / 12) * 100}%;width:${(span / 12) * 100}%` }));
    });
    const probeShift = h('div', { className: 'p12-probe-shift p12-scrub-el' }, [h('div', { className: 'p12-probe-line' })]);
    probeTracks.push(probeShift);
    track.appendChild(probeShift);

    const barEl = h('div', {
      className: `${ph.tone === 'amber' ? 'p12-bar p12-bar--amber' : 'p12-bar'} p12-scrub-el`,
      style: `margin-left:${leftPct}%;width:${widthPct}%;transform-origin:left center`,
    });
    barEls.push({ el: barEl, ph });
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
      watermark.style.opacity = (0.042 * seg(p, 0, 0.5)).toFixed(3);
      applyLift(header, seg(p, 0, 0.25), 14);
      applyLift(ganttWrap, seg(p, 0.08, 0.3), 12);

      const monthFloat = 1 + seg(p, 0.14, 1.0) * 11;
      const currentMonth = Math.max(1, Math.min(12, Math.round(monthFloat)));
      const probePct = ((monthFloat - 0.5) / 12) * 100;

      probeTracks.forEach((pt) => { pt.style.transform = `translate3d(${probePct.toFixed(2)}%, 0, 0)`; });
      mobProgressFill.style.transform = `scaleY(${Math.max(0.083, p).toFixed(3)})`;
      mTags.forEach((el, i) => el.setAttribute('data-active', String(i + 1 === currentMonth)));
      mobMTags.forEach((el, i) => el.setAttribute('data-active', String(i + 1 === currentMonth)));

      barEls.forEach(({ el, ph }) => {
        const span = Math.max(1, ph.endMonth - ph.startMonth + 1);
        const localP = clamp01((monthFloat - (ph.startMonth - 1)) / span);
        el.style.transform = `scaleX(${Math.max(0.06, localP).toFixed(4)})`;
      });

      const hits = b.phases.filter((ph) => currentMonth >= ph.startMonth && currentMonth <= ph.endMonth);
      activeBadge.textContent = hits.length > 1 ? `M${currentMonth} · 并行 ${hits.length} 项` : `M${currentMonth} · ${hits[0]?.name || ''}`;
      activeBadge.className = hits.some((x) => x.tone === 'amber') ? 'meta-tag meta-tag--amber p12-live-badge' : 'meta-tag p12-live-badge';

      laneRefs.forEach(({ row, ph }) => row.classList.toggle('is-hit', currentMonth >= ph.startMonth && currentMonth <= ph.endMonth));
      mobItems.forEach(({ item, ph }) => item.classList.toggle('is-hit', currentMonth >= ph.startMonth && currentMonth <= ph.endMonth));
    },
  });
}

/* ==========================================================================
   P13 · Decision Review (950ms) — Vertical Spine + Item 02 Padlock Settle
   ========================================================================== */
function makeLockSvg() {
  const shackle = s('path', { class: 'p13-lock-shackle-v7', d: 'M7 11V7a5 5 0 0 1 10 0v4' });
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
  const list = h('div', { className: 'p13-list p13-list--v7' }, [spineLine]);
  const rowEls = [];
  let shackleEl = null;

  b.decisions.forEach((d) => {
    let badge = null;
    if (d.preconditionBadge) {
      const lock = makeLockSvg();
      shackleEl = lock.shackle;
      badge = h('span', { className: 'meta-tag meta-tag--amber p13-pre-badge' }, [lock.svg, h('span', { text: d.preconditionBadge })]);
    }
    const row = h('article', {
      className: 'p13-row p13-row--v7',
      dataset: { pre: String(Boolean(d.preconditionBadge)) },
    }, [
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

  motion?.registerBeat(sec, {
    duration: 950,
    render(p) {
      applyLift(aside, seg(p, 0, 0.35), 14);
      spineLine.style.transform = `scaleY(${easeOut(seg(p, 0.08, 0.78)).toFixed(4)})`;
      rowEls.forEach((row, i) => applyLift(row, seg(p, 0.1 + i * 0.14, 0.5 + i * 0.14), 16));
      if (shackleEl) {
        const lockP = easeOut(seg(p, 0.52, 0.9));
        shackleEl.style.transform = `translate3d(0, ${lerp(-3.5, 0, lockP).toFixed(2)}px, 0)`;
      }
    },
  });
}

/* ==========================================================================
   P14 · Standalone Full-Screen Closing (950ms) — Zero P13 Bleed
   ========================================================================== */
export function mountP14(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const arcRings = [100, 165, 230, 295].map((r) =>
    s('circle', { className: 'p14-arc-ring-v7', cx: '290', cy: '70', r: String(r), fill: 'none', stroke: 'currentColor', 'stroke-width': '1' })
  );
  const arcs = s('svg', { className: 'p14-arcs', viewBox: '0 0 360 360', 'aria-hidden': 'true' }, arcRings);

  const sStem = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M14 24V11' });
  const sLeafL = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M14 17c-4.5 0-7.5-2.6-7.5-6 4.2 0 7.5 2.2 7.5 6Z' });
  const sLeafR = s('path', { pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', d: 'M14 13c4.5 0 7.5-2.6 7.5-6-4.2 0-7.5 2.2-7.5 6Z' });
  const seedling = s('svg', {
    className: 'p14-seedling', width: '26', height: '26', viewBox: '0 0 28 28',
    fill: 'none', stroke: 'var(--accent-cyan-text)', 'stroke-width': '1.5',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
  }, [sStem, sLeafL, sLeafR]);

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
        const state = store.getState();
        if (state.mode === 'scroll') motion?.jumpToChapter('p01');
        else store.setState({ activeChapter: 'p01', direction: -1 });
      },
    }),
  ]);

  const wrap = h('div', { className: 'p14-wrap' }, [
    arcs, kickerEl, h('div', { className: 'p14-quotes' }, [line1El, line2El]), bottomEl,
  ]);
  inner.appendChild(wrap);
  sec.appendChild(inner);

  motion?.registerBeat(sec, {
    duration: 950,
    render(p) {
      applyLift(kickerEl, seg(p, 0, 0.3), 10);

      arcRings.forEach((rg, i) => {
        const ap = easeOut(seg(p, 0.04 + i * 0.08, 0.6 + i * 0.08));
        rg.style.opacity = (ap * 0.85).toFixed(3);
        rg.style.transform = `scale(${lerp(0.84, 1.0, ap).toFixed(3)})`;
      });

      const c1 = easeOut(seg(p, 0.14, 0.52));
      line1El.style.clipPath = `inset(0 ${((1 - c1) * 100).toFixed(2)}% 0 0)`;
      line1El.style.opacity = c1 > 0.01 ? '1' : '0';

      const c2 = easeOut(seg(p, 0.3, 0.72));
      line2El.style.clipPath = `inset(0 ${((1 - c2) * 100).toFixed(2)}% 0 0)`;
      line2El.style.opacity = c2 > 0.01 ? '1' : '0';

      const dotP = easeOut(seg(p, 0.6, 0.78));
      dropDot.style.opacity = dotP.toFixed(3);
      dropDot.style.transform = `translate3d(0, ${lerp(-14, 0, dotP).toFixed(2)}px, 0)`;

      const ripP = easeOut(seg(p, 0.68, 0.98));
      dropRipple.style.opacity = (ripP > 0 && ripP < 1 ? (1 - ripP) * 0.85 : 0).toFixed(3);
      dropRipple.style.transform = `scale(${lerp(0.6, 2.2, ripP).toFixed(3)})`;

      applyLift(bottomEl, seg(p, 0.55, 0.9), 14);
      const sd = easeOut(seg(p, 0.62, 1.0));
      sStem.style.strokeDashoffset = (1 - sd).toFixed(4);
      sLeafL.style.strokeDashoffset = (1 - seg(p, 0.72, 1.0)).toFixed(4);
      sLeafR.style.strokeDashoffset = (1 - seg(p, 0.78, 1.0)).toFixed(4);
    },
  });
}
