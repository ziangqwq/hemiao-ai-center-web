/**
 * scenes-c.js — V5.0.0 Passive Single-Focus Choreography for P10–P14
 * Zero rAF loops, zero interval timers.
 * - P10: 3 static outcome columns (line-art icon draw + 8-char title + 1-sentence
 *        how + 1-sentence value), single-focus lead-reading rotation; detail band removed.
 * - P11: 4 static risk rows (no flip/toggle), verbatim 5 metrics on Risk 03,
 *        4-floor safety SVG on Risk 04, sequential top-to-bottom highlight sweep.
 * - P12: 5 Gantt bars grow sequentially + passive M1->M12 auto probe (3s pause at M12),
 *        synced mobile vertical timeline; clickable month buttons & drag probe removed.
 * - P13: Dignified 140ms stagger entrance + 5s/item slow desktop deck lead-reading,
 *        Item 02 padlock shackle settles closed (verbatim precondition); trace links removed.
 * - P14: Mask-rise poetic lines (390px single-line preserved) + cyan drop-dot 1px ripple +
 *        14s concentric arcs + line-art seedling + 2-col credits + 1 return CTA to p01.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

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
  return h('header', { className: 'scene-header fx-reveal', style: '--stagger:0' }, [
    h('p', { className: 'scene-kicker m-up', style: '--m-delay:0ms', text: ch.kicker }),
    h('h2', { className: 'scene-title m-clip-x', style: '--m-delay:80ms' }, [renderTextWithArea(titleText)]),
    subText ? h('p', { className: 'scene-subtitle m-up', style: '--m-delay:180ms' }, [renderTextWithArea(subText)]) : null,
  ]);
}

/* ==========================================================================
   P10 · 3 Passive Outcome Columns + Line-Art Icon Draw + Single-Focus Lead
   ========================================================================== */
function makeOutcomeIcon(idx, isAmber) {
  const stroke = isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  const base = {
    class: 'p10-icon',
    width: '36',
    height: '36',
    viewBox: '0 0 36 36',
    fill: 'none',
    stroke,
    'stroke-width': '1.5',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  };
  const delay = `${260 + idx * 170}ms`;
  if (idx === 0) {
    return s('svg', base, [
      s('rect', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, x: '5', y: '8', width: '26', height: '18', rx: '3' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M18 22v-8' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M18 16c-3 0-5-2-5-4 3 0 5 1.5 5 4Z' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M18 14c3 0 5-2 5-4-3 0-5 1.5-5 4Z' }),
      s('line', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, x1: '12', y1: '30', x2: '24', y2: '30' }),
    ]);
  }
  if (idx === 1) {
    return s('svg', base, [
      s('circle', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, cx: '9', cy: '18', r: '4.5' }),
      s('circle', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, cx: '27', cy: '18', r: '4.5' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M13.5 18h9' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M11 12c3.5-4 10.5-4 14 0' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M11 24c3.5 4 10.5 4 14 0' }),
    ]);
  }
  return s('svg', base, [
    s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M18 5l3.6 7.4L30 13.6l-6 5.8 1.4 8.2L18 23.6l-7.4 4 1.4-8.2-6-5.8 8.4-1.2L18 5Z' }),
    s('circle', { class: 'm-settle', style: '--m-delay:780ms', cx: '18', cy: '17', r: '2.2', fill: stroke, stroke: 'none' }),
  ]);
}

export function mountP10(sec, ch, _store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const cols = h('div', {
    className: 'p10-cols fx-reveal',
    style: '--stagger:1',
    dataset: { m: '', lead: 'focus' },
  });

  const colRefs = b.outcomes.map((o, idx) => {
    const col = h('article', {
      className: 'p10-col p10-col--passive m-up',
      style: `--m-delay:${220 + idx * 120}ms`,
      dataset: { tone: o.tone, active: String(idx === 0) },
    }, [
      h('div', { className: 'p10-col__meta' }, [
        h('div', { className: 'p10-col__icon-num' }, [
          makeOutcomeIcon(idx, o.tone === 'amber'),
          h('span', { className: 'p10-col__num', text: o.num }),
        ]),
      ]),
      h('h3', { className: 'p10-col__title', text: o.title }),
      h('p', { className: 'p10-col__action', text: o.how }),
      h('div', { className: 'p10-value' }, [
        h('strong', { text: '民生价值' }),
        h('span', { text: o.value }),
      ]),
      h('span', { className: `m-cycle-bar${o.tone === 'amber' ? ' m-cycle-bar--amber' : ''}`, 'aria-hidden': 'true' }),
    ]);
    cols.appendChild(col);
    return col;
  });

  body.appendChild(cols);
  inner.appendChild(body);
  sec.appendChild(inner);

  let activeIdx = 0;
  function setActive(nextIdx) {
    activeIdx = Math.max(0, Math.min(b.outcomes.length - 1, nextIdx));
    colRefs.forEach((col, i) => {
      col.setAttribute('data-active', String(i === activeIdx));
    });
  }

  setActive(0);

  motion?.register(sec, {
    onPlay() { setActive(0); },
    onStop() { setActive(0); },
  });

  motion?.cycle(sec, {
    count: b.outcomes.length,
    get: () => activeIdx,
    set: setActive,
    interval: 4000,
    startDelay: 1400,
    roots: [cols],
    interactive: false,
  });
}

/* ==========================================================================
   P11 · 4 Static Risk Rows + Verbatim 5 Metrics + 4-Floor Safety SVG
   ========================================================================== */
function buildFloorSvg() {
  const svg = s('svg', {
    class: 'p11-floor-svg',
    viewBox: '0 0 380 86',
    role: 'img',
    'aria-label': '12周岁以下培训区四层楼层安全红线剖面图',
  });
  const bands = [
    { y: 2,  h: 18, txt: '4F 及以上 · 禁设（消防疏散红线）', fill: 'var(--alert-soft)', stroke: 'var(--alert-red)', col: 'var(--alert-red)', forbid: true, d: 520 },
    { y: 23, h: 18, txt: '3F · 12 周岁以下合规区', fill: 'var(--accent-cyan-soft)', stroke: 'var(--accent-cyan)', col: 'var(--accent-cyan-text)', forbid: false, child: false, d: 400 },
    { y: 44, h: 20, txt: '1F — 2F · 12 周岁以下主力安全区', fill: 'var(--accent-cyan-soft)', stroke: 'var(--accent-cyan)', col: 'var(--accent-cyan-text)', forbid: false, child: true, d: 280 },
    { y: 67, h: 17, txt: '地下室 · 禁设', fill: 'var(--alert-soft)', stroke: 'var(--alert-red)', col: 'var(--alert-red)', forbid: true, d: 180 },
  ];
  bands.forEach((bd) => {
    const g = s('g', { class: 'p11-floor-tier', style: `--m-delay:${bd.d}ms` });
    g.appendChild(s('rect', {
      x: '2',
      y: String(bd.y),
      width: '376',
      height: String(bd.h),
      rx: '3',
      fill: bd.fill,
      stroke: bd.stroke,
      'stroke-width': '1',
    }));
    const t = s('text', {
      x: bd.forbid ? '16' : '40',
      y: String(bd.y + bd.h / 2 + 4),
      fill: bd.col,
      'font-size': '11',
      'font-weight': '600',
    });
    t.textContent = bd.txt;
    g.appendChild(t);
    if (bd.forbid) {
      g.appendChild(s('line', {
        class: 'm-draw',
        pathLength: '1',
        style: `--m-delay:${bd.d + 360}ms`,
        x1: '344',
        y1: String(bd.y + 3),
        x2: '366',
        y2: String(bd.y + bd.h - 3),
        stroke: 'var(--alert-red)',
        'stroke-width': '1.6',
        'stroke-linecap': 'round',
      }));
      g.appendChild(s('line', {
        class: 'm-draw',
        pathLength: '1',
        style: `--m-delay:${bd.d + 440}ms`,
        x1: '366',
        y1: String(bd.y + 3),
        x2: '344',
        y2: String(bd.y + bd.h - 3),
        stroke: 'var(--alert-red)',
        'stroke-width': '1.6',
        'stroke-linecap': 'round',
      }));
    } else if (bd.child) {
      const child = s('g', { class: 'p11-child-icon m-settle', style: '--m-delay:780ms' }, [
        s('circle', { cx: '20', cy: String(bd.y + 6.5), r: '2.8', fill: 'var(--accent-cyan-text)' }),
        s('path', {
          d: `M15 ${bd.y + 16.5}c0-2.8 2.2-4.8 5-4.8s5 2 5 4.8`,
          fill: 'none',
          stroke: 'var(--accent-cyan-text)',
          'stroke-width': '1.5',
          'stroke-linecap': 'round',
        }),
      ]);
      g.appendChild(child);
    }
    svg.appendChild(g);
  });
  return svg;
}

export function mountP11(sec, ch, _store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const ledger = h('div', {
    className: 'p11-ledger p11-ledger--passive fx-reveal',
    style: '--stagger:1',
    dataset: { m: '', lead: 'focus' },
  });

  const rowRefs = b.risks.map((r, idx) => {
    const fixText = h('p', { className: 'p11-fix-text' }, [
      h('strong', { className: 'p11-defense-kw', text: r.defenseKeyword }),
      document.createTextNode(' · '),
      renderTextWithArea(r.fix),
    ]);

    const extra = r.metrics
      ? h('div', { className: 'p11-metrics' }, r.metrics.map((m) => h('span', { text: m })))
      : r.hasFloorDiagram
        ? buildFloorSvg()
        : null;

    const row = h('article', {
      className: 'p11-row p11-row--passive m-up',
      style: `--m-delay:${220 + idx * 100}ms`,
      dataset: { active: String(idx === 0) },
    }, [
      h('div', { className: 'p11-risk-cell', text: r.risk }),
      h('div', { className: 'p11-fix-cell' }, [fixText, extra]),
      h('span', { className: 'm-cycle-bar m-cycle-bar--amber', 'aria-hidden': 'true' }),
    ]);
    ledger.appendChild(row);
    return row;
  });

  body.appendChild(ledger);
  inner.appendChild(body);
  sec.appendChild(inner);

  let activeRow = 0;
  function setActiveRow(nextIdx) {
    activeRow = Math.max(0, Math.min(b.risks.length - 1, nextIdx));
    rowRefs.forEach((row, i) => {
      row.setAttribute('data-active', String(i === activeRow));
    });
  }

  setActiveRow(0);

  motion?.register(sec, {
    onPlay() { setActiveRow(0); },
    onStop() { setActiveRow(0); },
  });

  motion?.cycle(sec, {
    count: b.risks.length,
    get: () => activeRow,
    set: setActiveRow,
    interval: 2800,
    startDelay: 1400,
    roots: [ledger],
    interactive: false,
  });
}

/* ==========================================================================
   P12 · Passive Gantt + Auto M1->M12 Probe (3s Pause at M12, Loop)
   ========================================================================== */
export function mountP12(sec, ch, _store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const activeBadge = h('span', { className: 'meta-tag p12-live-badge', text: 'M1' });
  body.appendChild(h('div', { className: 'p12-top p12-top--passive fx-reveal', style: '--stagger:1' }, [
    activeBadge,
  ]));

  const mTags = [];
  const monthHdr = h('div', { className: 'p12-months-hdr p12-months-hdr--passive' });
  for (let m = 1; m <= 12; m++) {
    const tag = h('span', {
      className: 'p12-m-tag',
      text: `M${m}`,
      dataset: { active: String(m === 1) },
    });
    monthHdr.appendChild(tag);
    mTags.push(tag);
  }

  const ganttWrap = h('div', { className: 'p12-gantt-wrap fx-reveal', style: '--stagger:2', dataset: { m: '' } }, [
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
  b.phases.forEach((ph, idx) => {
    const leftPct = ((ph.startMonth - 1) / 12) * 100;
    const widthPct = ((ph.endMonth - ph.startMonth + 1) / 12) * 100;

    const track = h('div', { className: 'p12-track-area' });
    [[3, 2], [5, 1], [7, 1]].forEach(([startIdx, span]) => {
      track.appendChild(h('div', {
        className: 'p12-overlap-bg',
        style: `left:${(startIdx / 12) * 100}%;width:${(span / 12) * 100}%`,
      }));
    });

    const probeShift = h('div', { className: 'p12-probe-shift', style: 'transform:translate3d(4.16%,0,0)' }, [
      h('div', { className: 'p12-probe-line' }),
    ]);
    probeTracks.push(probeShift);
    track.appendChild(probeShift);

    track.appendChild(h('div', {
      className: `${ph.tone === 'amber' ? 'p12-bar p12-bar--amber' : 'p12-bar'} m-grow-x`,
      style: `margin-left:${leftPct}%;width:${widthPct}%;--m-delay:${250 + ph.startMonth * 70 + idx * 50}ms`,
    }));
    track.appendChild(h('div', { className: 'p12-inline-action', text: ph.action }));

    const row = h('div', { className: 'p12-lane-row' }, [
      h('div', { className: 'p12-cell-pad' }, [
        h('span', { className: 'p12-phase-name', text: `${ph.num} ${ph.name}` }),
        h('span', { className: 'p12-phase-time', text: ph.time }),
      ]),
      track,
      h('div', { className: 'p12-cell-pad p12-output-cell', text: ph.output }),
    ]);
    ganttWrap.appendChild(row);
    laneRefs.push({ row, ph });
  });
  body.appendChild(ganttWrap);

  // Mobile vertical timeline (passive, non-clickable M1-M12 indicator + synced cards)
  const mobMonths = h('div', { className: 'p12-mob-months p12-mob-months--passive' });
  const mobMTags = [];
  for (let m = 1; m <= 12; m++) {
    const mt = h('span', {
      className: 'p12-mob-mtag',
      text: `M${m}`,
      dataset: { active: String(m === 1) },
    });
    mobMonths.appendChild(mt);
    mobMTags.push(mt);
  }
  const mobProgressFill = h('div', { className: 'p12-mob-progress-fill', style: 'transform:scaleY(0.083)' });
  const mobList = h('div', { className: 'p12-mob-list' }, [mobProgressFill]);
  const mobItems = b.phases.map((ph) => {
    const item = h('div', { className: 'p12-mob-item', dataset: { tone: ph.tone } }, [
      h('div', { className: 'p12-mob-item__head' }, [
        h('strong', { className: 'p12-mob-item__title', text: `${ph.num} ${ph.name}` }),
        h('span', { className: 'num-tabular p12-mob-item__time', text: ph.time }),
      ]),
      h('p', { className: 'p12-mob-item__action', text: ph.action }),
      h('p', { className: 'p12-mob-item__output', text: `交付：${ph.output}` }),
    ]);
    mobList.appendChild(item);
    return { item, ph };
  });
  const mobWrap = h('div', { className: 'p12-mobile fx-reveal', style: '--stagger:2', dataset: { m: '' } }, [mobMonths, mobList]);
  body.appendChild(mobWrap);

  inner.appendChild(body);
  sec.appendChild(inner);

  let currentMonth = 1;
  function setMonth(m) {
    currentMonth = Math.max(1, Math.min(12, m));
    const probePct = ((currentMonth - 0.5) / 12) * 100;
    probeTracks.forEach((p) => { p.style.transform = `translate3d(${probePct.toFixed(2)}%, 0, 0)`; });
    mobProgressFill.style.transform = `scaleY(${(currentMonth / 12).toFixed(3)})`;
    mTags.forEach((el, i) => el.setAttribute('data-active', String(i + 1 === currentMonth)));
    mobMTags.forEach((el, i) => el.setAttribute('data-active', String(i + 1 === currentMonth)));

    const hits = b.phases.filter((ph) => currentMonth >= ph.startMonth && currentMonth <= ph.endMonth);
    activeBadge.textContent = hits.length > 1 ? `M${currentMonth} · 并行 ${hits.length} 项` : `M${currentMonth}`;
    activeBadge.className = hits.some((x) => x.tone === 'amber') ? 'meta-tag meta-tag--amber p12-live-badge' : 'meta-tag p12-live-badge';

    laneRefs.forEach(({ row, ph }) => {
      const hit = currentMonth >= ph.startMonth && currentMonth <= ph.endMonth;
      row.classList.toggle('is-hit', hit);
      row.classList.toggle('is-dim', !hit);
    });
    mobItems.forEach(({ item, ph }) => {
      const hit = currentMonth >= ph.startMonth && currentMonth <= ph.endMonth;
      item.classList.toggle('is-hit', hit);
      item.classList.toggle('is-dim', !hit);
    });
  }

  setMonth(1);

  motion?.register(sec, {
    onPlay() { setMonth(1); },
    onStop() { setMonth(1); },
  });

  motion?.cycle(sec, {
    count: 12,
    get: () => currentMonth - 1,
    set: (idx) => setMonth(idx + 1),
    stepDelay: (idx) => (idx === 11 ? 3000 : 1000),
    startDelay: 1400,
    roots: [ganttWrap, mobWrap],
    interactive: false,
  });
}

/* ==========================================================================
   P13 · Passive 140ms Stagger + 5s/Item Lead-Reading + Item 02 Padlock
   ========================================================================== */
function makeLockSvg() {
  return s('svg', {
    class: 'p13-lock-svg',
    width: '15',
    height: '15',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.9',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  }, [
    s('path', { class: 'p13-lock-shackle', d: 'M7 11V7a5 5 0 0 1 10 0v4' }),
    s('rect', { x: '4', y: '11', width: '16', height: '10', rx: '2' }),
  ]);
}

export function mountP13(sec, ch, _store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const titleText = ch.headline || ch.title;
  const leadText = ch.shortSummary ?? ch.subtitle;

  const grid = h('div', { className: 'p13-grid fx-reveal', style: '--stagger:0' });
  const aside = h('aside', { className: 'p13-aside m-up', style: '--m-delay:0ms' }, [
    h('span', { className: 'p13-kicker', text: ch.kicker }),
    h('h2', { className: 'p13-title m-clip-x', style: '--m-delay:80ms', text: titleText }),
    leadText ? h('p', { className: 'p13-lead', text: leadText }) : null,
  ]);

  const list = h('div', {
    className: 'p13-list p13-list--passive',
    dataset: { m: '', lead: 'focus' },
  });
  const rowEls = b.decisions.map((d, idx) => {
    const badge = d.preconditionBadge
      ? h('span', { className: 'meta-tag meta-tag--amber p13-pre-badge' }, [
          makeLockSvg(),
          h('span', { text: d.preconditionBadge }),
        ])
      : null;

    const row = h('article', {
      className: 'p13-row p13-row--passive m-up',
      style: `--m-delay:${220 + idx * 140}ms`,
      dataset: { pre: String(Boolean(d.preconditionBadge)), focused: String(idx === 0), active: String(idx === 0) },
    }, [
      h('span', { className: 'm-cycle-bar m-cycle-bar--vertical', 'aria-hidden': 'true' }),
      h('span', { className: 'p13-row__num', text: d.num }),
      h('div', {}, [
        h('div', { className: 'p13-row__head' }, [
          h('span', { className: 'p13-row__title', text: d.title }),
          badge,
        ]),
        h('p', { className: 'p13-row__desc', text: d.desc }),
      ]),
    ]);
    list.appendChild(row);
    return row;
  });

  grid.append(aside, list);
  inner.appendChild(grid);
  sec.appendChild(inner);

  let focusedIdx = 0;
  function setFocused(nextIdx) {
    focusedIdx = Math.max(0, Math.min(b.decisions.length - 1, nextIdx));
    rowEls.forEach((row, i) => {
      const f = i === focusedIdx;
      row.setAttribute('data-focused', String(f));
      row.setAttribute('data-active', String(f));
    });
  }

  setFocused(0);

  motion?.register(sec, {
    onPlay() { setFocused(0); },
    onStop() { setFocused(0); },
  });

  motion?.cycle(sec, {
    count: b.decisions.length,
    get: () => focusedIdx,
    set: setFocused,
    interval: 5000,
    startDelay: 1600,
    roots: [list],
    interactive: false,
  });
}

/* ==========================================================================
   P14 · Keynote Closing + Drop-Dot Ripple + Arcs + Seedling + 1 Return CTA
   ========================================================================== */
export function mountP14(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const arcs = s('svg', { class: 'p14-arcs', viewBox: '0 0 360 360', 'aria-hidden': 'true' }, [
    s('circle', { class: 'p14-arc-ring', style: '--ai:0', cx: '290', cy: '70', r: '100', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { class: 'p14-arc-ring', style: '--ai:1', cx: '290', cy: '70', r: '165', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { class: 'p14-arc-ring', style: '--ai:2', cx: '290', cy: '70', r: '230', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { class: 'p14-arc-ring', style: '--ai:3', cx: '290', cy: '70', r: '295', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
  ]);

  const seedling = s('svg', {
    class: 'p14-seedling',
    width: '26',
    height: '26',
    viewBox: '0 0 28 28',
    fill: 'none',
    stroke: 'var(--accent-cyan-text)',
    'stroke-width': '1.5',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  }, [
    s('path', { class: 'm-draw', pathLength: '1', style: '--m-delay:950ms', d: 'M14 24V11' }),
    s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:1150ms`, d: 'M14 17c-4.5 0-7.5-2.6-7.5-6 4.2 0 7.5 2.2 7.5 6Z' }),
    s('path', { class: 'm-draw', pathLength: '1', style: '--m-delay:1280ms', d: 'M14 13c4.5 0 7.5-2.6 7.5-6-4.2 0-7.5 2.2-7.5 6Z' }),
  ]);

  const wrap = h('div', { className: 'p14-wrap' }, [
    arcs,
    h('div', { className: 'p14-kicker fx-reveal m-up', style: '--stagger:0;--m-delay:0ms' }, [
      h('span', { className: 'brand-dots', 'aria-hidden': 'true' }, [
        h('span', { className: 'brand-dot brand-dot--cyan' }),
        h('span', { className: 'brand-dot brand-dot--amber' }),
      ]),
      h('span', { text: b.kicker }),
    ]),
    h('div', { className: 'p14-quotes fx-reveal', style: '--stagger:1' }, [
      h('p', { className: 'p14-line1' }, [
        h('span', { className: 'm-mask' }, [
          h('span', { className: 'm-rise', style: '--m-delay:160ms', text: b.line1 }),
        ]),
      ]),
      h('h2', { className: 'p14-line2' }, [
        h('span', { className: 'm-mask' }, [
          h('span', { className: 'm-rise', style: '--m-delay:320ms' }, [
            b.line2Prefix,
            h('span', { className: 'p14-line2-accent' }, [
              b.line2Accent,
              h('span', { className: 'p14-drop-wrap', 'aria-hidden': 'true' }, [
                h('span', { className: 'p14-drop-dot' }),
                h('span', { className: 'p14-drop-ripple' }),
              ]),
            ]),
          ]),
        ]),
      ]),
    ]),
    h('div', { className: 'p14-bottom fx-reveal m-up', style: '--stagger:2;--m-delay:640ms' }, [
      h('p', { className: 'p14-cta', text: b.cta }),
      h('div', { className: 'p14-credits-wrap' }, [
        seedling,
        h('div', { className: 'p14-credits' }, b.credits.map((c) =>
          h('div', {}, [h('strong', { text: `${c.label}：` }), c.value])
        )),
      ]),
      h('button', {
        type: 'button',
        className: 'btn-ghost p14-return-btn',
        text: b.returnLabel || '返回封面 ↺',
        onClick: () => {
          const state = store.getState();
          store.setState({ activeChapter: 'p01', direction: -1 });
          if (state.mode === 'scroll') {
            document.getElementById('p01')?.scrollIntoView({
              behavior: state.reducedMotion ? 'auto' : 'smooth',
              block: 'start',
            });
          }
        },
      }),
    ]),
  ]);

  inner.appendChild(wrap);
  sec.appendChild(inner);
}
