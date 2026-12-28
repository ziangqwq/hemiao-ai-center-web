/**
 * scenes-c.js — V6.0.0 Living Scrolltide & Deck Scenes P10–P14
 * - Zero direct rAF / Zero setInterval inside scenes.
 * - P10: Clean 3-column architectural outcome showcase with line-art icon draw.
 * - P11: Minimalist architectural elevation line-drawing SVG (ZERO garish boxes /
 *        ZERO giant X marks!) + unified border-light 4-row risk ledger.
 * - P12: Desktop scroll pinned sticky stage (`200svh`) smoothly self-drawing
 *        Gantt bars & gliding M1→M12 probe at 60fps (no CSS transition fighting rAF).
 * - P13: Dignified 4-item decision review (item 02 verbatim + padlock).
 * - P14: Serene theater closing preserving 390px single-line poetic wrap.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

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
    h('p', { className: 'scene-kicker m-up', style: '--m-delay:0ms' }, [
      h('span', { text: ch.kicker }),
      ch.kickerSub ? h('span', { className: 'scene-kicker__sep', 'aria-hidden': 'true', text: '/' }) : null,
      ch.kickerSub ? h('span', { className: 'scene-kicker__sub', text: ch.kickerSub }) : null,
    ]),
    h('h2', { className: 'scene-title m-up', style: '--m-delay:70ms' }, [renderTextWithArea(titleText)]),
    subText ? h('p', { className: 'scene-subtitle m-up', style: '--m-delay:140ms' }, [renderTextWithArea(subText)]) : null,
  ]);
}

/* ==========================================================================
   P10 · Clean 3-Column Outcome Showcase + Line-Art Icon Draw
   ========================================================================== */
function makeOutcomeIcon(idx, isAmber) {
  const stroke = isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  const base = {
    class: 'p10-icon',
    width: '34', height: '34', viewBox: '0 0 36 36',
    fill: 'none', stroke, 'stroke-width': '1.5',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  };
  const delay = `${220 + idx * 140}ms`;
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
    s('circle', { class: 'm-settle', style: '--m-delay:720ms', cx: '18', cy: '17', r: '2.2', fill: stroke, stroke: 'none' }),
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
      style: `--m-delay:${180 + idx * 100}ms`,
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
        h('strong', { text: '街道收获' }),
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
    colRefs.forEach((col, i) => col.setAttribute('data-active', String(i === activeIdx)));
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
    interval: 4200,
    startDelay: 1500,
    roots: [cols],
    interactive: false,
  });
}

/* ==========================================================================
   P11 · Minimalist Architectural Elevation Section SVG + Clean Risk Ledger
   - ZERO garish red/cyan bordered rectangle boxes, ZERO giant X marks!
   ========================================================================== */
function buildFloorSvg() {
  const svg = s('svg', {
    className: 'p11-floor-svg p11-elevation-svg',
    viewBox: '0 0 420 132',
    role: 'img',
    'aria-label': '极简建筑楼层剖面图：1F至3F为12周岁以下安全合规区，4F以上及地下空间禁设培训区',
  });

  // Ultra-subtle diagonal hatching pattern for non-permitted floors
  svg.appendChild(s('defs', {}, [
    s('pattern', {
      id: 'p11-hatch',
      width: '8', height: '8',
      patternUnits: 'userSpaceOnUse',
      patternTransform: 'rotate(45)',
    }, [
      s('line', { x1: '0', y1: '0', x2: '0', y2: '8', stroke: 'var(--ink-muted)', 'stroke-opacity': '0.24', 'stroke-width': '1' }),
    ]),
  ]));

  // Vertical left datum axis
  svg.appendChild(s('line', { x1: '52', y1: '8', x2: '52', y2: '124', stroke: 'var(--svg-stroke)', 'stroke-width': '1' }));

  // Band fills (NO heavy stroke boxes!)
  // 4F+ (forbidden hatched)
  svg.appendChild(s('rect', { x: '62', y: '10', width: '348', height: '26', fill: 'url(#p11-hatch)' }));
  // 3F + 1F-2F (soft mineral-cyan safe zone)
  svg.appendChild(s('rect', { x: '62', y: '36', width: '348', height: '60', fill: 'var(--accent-cyan-soft)' }));
  // Left crisp architectural bracket highlighting safe zone 1F-3F
  svg.appendChild(s('line', { x1: '62', y1: '36', x2: '62', y2: '96', stroke: 'var(--accent-cyan)', 'stroke-width': '2' }));
  // Subtle architectural window mullions inside 1F-3F
  [122, 168, 214].forEach((mx) => {
    svg.appendChild(s('line', { x1: String(mx), y1: '42', x2: String(mx), y2: '60', stroke: 'var(--accent-cyan)', 'stroke-opacity': '0.18', 'stroke-width': '1' }));
    svg.appendChild(s('line', { x1: String(mx), y1: '72', x2: String(mx), y2: '90', stroke: 'var(--accent-cyan)', 'stroke-opacity': '0.18', 'stroke-width': '1' }));
  });
  // B1 (forbidden hatched)
  svg.appendChild(s('rect', { x: '62', y: '96', width: '348', height: '26', fill: 'url(#p11-hatch)' }));

  // Crisp 1px structural floor slab lines
  [
    { y: 10, w: '1', op: '0.45' },
    { y: 36, w: '1', op: '0.55' },
    { y: 66, w: '1', op: '0.32', dash: '4 4' },
    { y: 96, w: '1.4', op: '0.85' }, // Ground datum line
    { y: 122, w: '1', op: '0.45' },
  ].forEach((sl) => {
    svg.appendChild(s('line', {
      x1: '52', y1: String(sl.y), x2: '410', y2: String(sl.y),
      stroke: 'var(--svg-stroke)', 'stroke-width': sl.w,
      'stroke-opacity': sl.op,
      'stroke-dasharray': sl.dash || null,
    }));
  });

  // Left elevation ticks
  const ticks = [
    { y: 27, label: '4F+', col: 'var(--ink-muted)' },
    { y: 55, label: '3F', col: 'var(--accent-cyan-text)' },
    { y: 85, label: '1F–2F', col: 'var(--accent-cyan-text)' },
    { y: 113, label: 'B1', col: 'var(--ink-muted)' },
  ];
  ticks.forEach((tk) => {
    const t = s('text', {
      x: '44', y: String(tk.y), 'text-anchor': 'end',
      fill: tk.col, 'font-size': '11', 'font-weight': '600', 'font-family': 'var(--font-num)',
    });
    t.textContent = tk.label;
    svg.appendChild(t);
  });

  // Calm restrained architectural labels on right side
  const lbl4 = s('text', { x: '78', y: '27', fill: 'var(--ink-secondary)', 'font-size': '11.5', 'font-weight': '500' });
  lbl4.textContent = '4 层及以上 · 禁设低龄培训区（消防疏散红线）';
  const lblSafe = s('text', { x: '78', y: '70', fill: 'var(--accent-cyan-text)', 'font-size': '12.5', 'font-weight': '700' });
  lblSafe.textContent = '12 周岁以下安全合规培训区';
  const lblSub = s('text', { x: '264', y: '70', fill: 'var(--ink-secondary)', 'font-size': '11', 'font-weight': '500' });
  lblSub.textContent = '直通地面出口';
  const lblB1 = s('text', { x: '78', y: '113', fill: 'var(--ink-secondary)', 'font-size': '11.5', 'font-weight': '500' });
  lblB1.textContent = '地下空间 · 禁设培训区';

  svg.append(lbl4, lblSafe, lblSub, lblB1);
  return svg;
}

export function mountP11(sec, ch) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const ledger = h('div', {
    className: 'p11-ledger p11-ledger--v6 fx-reveal',
    style: '--stagger:1',
  });

  b.risks.forEach((r, idx) => {
    const fixText = h('p', { className: 'p11-fix-text' }, [
      h('strong', { className: 'p11-defense-kw', text: r.defenseKeyword }),
      document.createTextNode('：'),
      renderTextWithArea(r.fix),
    ]);

    const extra = r.metrics
      ? h('div', { className: 'p11-metrics p11-metrics--v6' }, r.metrics.map((m) => h('span', { text: m })))
      : r.hasFloorDiagram
        ? buildFloorSvg()
        : null;

    const row = h('article', {
      className: 'p11-row p11-row--v6 m-up',
      style: `--m-delay:${160 + idx * 80}ms`,
    }, [
      h('div', { className: 'p11-risk-cell p11-risk-cell--v6', text: r.risk }),
      h('div', { className: 'p11-fix-cell p11-fix-cell--v6' }, [fixText, extra]),
    ]);
    ledger.appendChild(row);
  });

  body.appendChild(ledger);
  inner.appendChild(body);
  sec.appendChild(inner);
}

/* ==========================================================================
   P12 · Sticky Scroll-Driven 12-Month Gantt (200svh)
   ========================================================================== */
export function mountP12(sec, ch, store, motion) {
  sec.classList.add('scene--pinned');
  const b = ch.blocks;
  const pin = h('div', { className: 'scene-pin' });
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const activeBadge = h('span', { className: 'meta-tag p12-live-badge', text: 'M1 · 启动筹备' });
  body.appendChild(h('div', { className: 'p12-top p12-top--passive fx-reveal', style: '--stagger:1' }, [activeBadge]));

  const mTags = [];
  const monthHdr = h('div', { className: 'p12-months-hdr p12-months-hdr--passive' });
  for (let m = 1; m <= 12; m++) {
    const tag = h('span', { className: 'p12-m-tag', text: `M${m}`, dataset: { active: String(m === 1) } });
    monthHdr.appendChild(tag);
    mTags.push(tag);
  }

  const ganttWrap = h('div', { className: 'p12-gantt-wrap p12-gantt-v6 fx-reveal', style: '--stagger:2' }, [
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
      track.appendChild(h('div', {
        className: 'p12-overlap-bg',
        style: `left:${(startIdx / 12) * 100}%;width:${(span / 12) * 100}%`,
      }));
    });

    const probeShift = h('div', { className: 'p12-probe-shift p12-scrub-el' }, [
      h('div', { className: 'p12-probe-line' }),
    ]);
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

  // Mobile vertical timeline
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
  body.appendChild(h('div', { className: 'p12-mobile fx-reveal', style: '--stagger:2' }, [mobMonths, mobList]));

  inner.appendChild(body);
  pin.appendChild(inner);
  sec.appendChild(pin);

  let activeTween = null;

  function applyGanttProgress(rawP) {
    const p = clamp01(rawP);
    const monthFloat = 1 + p * 11; // 1.0 .. 12.0
    const currentMonth = Math.max(1, Math.min(12, Math.round(monthFloat)));
    const probePct = ((monthFloat - 0.5) / 12) * 100;

    probeTracks.forEach((pt) => { pt.style.transform = `translate3d(${probePct.toFixed(2)}%, 0, 0)`; });
    mobProgressFill.style.transform = `scaleY(${Math.max(0.083, p).toFixed(3)})`;
    mTags.forEach((el, i) => el.setAttribute('data-active', String(i + 1 === currentMonth)));
    mobMTags.forEach((el, i) => el.setAttribute('data-active', String(i + 1 === currentMonth)));

    // Smoothly grow each bar from its startMonth to endMonth
    barEls.forEach(({ el, ph }) => {
      const span = Math.max(1, ph.endMonth - ph.startMonth + 1);
      const localP = clamp01((monthFloat - (ph.startMonth - 1)) / span);
      el.style.transform = `scaleX(${Math.max(0.18, localP).toFixed(4)})`;
    });

    const hits = b.phases.filter((ph) => currentMonth >= ph.startMonth && currentMonth <= ph.endMonth);
    activeBadge.textContent = hits.length > 1
      ? `M${currentMonth} · 并行 ${hits.length} 项`
      : `M${currentMonth} · ${hits[0]?.name || ''}`;
    activeBadge.className = hits.some((x) => x.tone === 'amber')
      ? 'meta-tag meta-tag--amber p12-live-badge'
      : 'meta-tag p12-live-badge';

    laneRefs.forEach(({ row, ph }) => {
      const hit = currentMonth >= ph.startMonth && currentMonth <= ph.endMonth;
      row.classList.toggle('is-hit', hit);
      row.classList.remove('is-dim');
    });
    mobItems.forEach(({ item, ph }) => {
      const hit = currentMonth >= ph.startMonth && currentMonth <= ph.endMonth;
      item.classList.toggle('is-hit', hit);
      item.classList.remove('is-dim');
    });
  }

  applyGanttProgress(1);

  motion?.scrollDrive(sec, applyGanttProgress, { alpha: 0.14, initial: 0 });

  motion?.register(sec, {
    onPlay(ctx) {
      if (store.getState().mode === 'scroll' && window.innerWidth > 860) {
        motion.nudgeScroll();
        return;
      }
      if (store.getState().mode === 'scroll') {
        applyGanttProgress(1);
        return;
      }
      applyGanttProgress(0);
      activeTween?.cancel?.();
      activeTween = ctx.tween({
        from: 0,
        to: 1,
        duration: 3200,
        ease: (t) => t,
        onUpdate: (v) => applyGanttProgress(v),
      });
    },
    onStop() {
      activeTween?.cancel?.();
      activeTween = null;
    },
  });
}

/* ==========================================================================
   P13 · Dignified Executive 4-Item Decision Review (Item 02 Verbatim + Lock)
   ========================================================================== */
function makeLockSvg() {
  return s('svg', {
    class: 'p13-lock-svg',
    width: '15', height: '15', viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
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
    h('p', { className: 'scene-kicker' }, [
      h('span', { text: ch.kicker }),
      ch.kickerSub ? h('span', { className: 'scene-kicker__sep', 'aria-hidden': 'true', text: '/' }) : null,
      ch.kickerSub ? h('span', { className: 'scene-kicker__sub', text: ch.kickerSub }) : null,
    ]),
    h('h2', { className: 'p13-title', text: titleText }),
    leadText ? h('p', { className: 'p13-lead', text: leadText }) : null,
  ]);

  const list = h('div', { className: 'p13-list p13-list--passive', dataset: { m: '', lead: 'focus' } });
  const rowEls = b.decisions.map((d, idx) => {
    const badge = d.preconditionBadge
      ? h('span', { className: 'meta-tag meta-tag--amber p13-pre-badge' }, [
          makeLockSvg(),
          h('span', { text: d.preconditionBadge }),
        ])
      : null;

    const row = h('article', {
      className: 'p13-row p13-row--passive m-up',
      style: `--m-delay:${180 + idx * 120}ms`,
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
   P14 · Serene Theater Closing + Drop-Dot Ripple + Arcs + Seedling
   ========================================================================== */
export function mountP14(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const arcs = s('svg', { className: 'p14-arcs', viewBox: '0 0 360 360', 'aria-hidden': 'true' }, [
    s('circle', { className: 'p14-arc-ring', style: '--ai:0', cx: '290', cy: '70', r: '100', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { className: 'p14-arc-ring', style: '--ai:1', cx: '290', cy: '70', r: '165', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { className: 'p14-arc-ring', style: '--ai:2', cx: '290', cy: '70', r: '230', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { className: 'p14-arc-ring', style: '--ai:3', cx: '290', cy: '70', r: '295', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
  ]);

  const seedling = s('svg', {
    className: 'p14-seedling',
    width: '26', height: '26', viewBox: '0 0 28 28',
    fill: 'none', stroke: 'var(--accent-cyan-text)', 'stroke-width': '1.5',
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  }, [
    s('path', { class: 'm-draw', pathLength: '1', style: '--m-delay:950ms', d: 'M14 24V11' }),
    s('path', { class: 'm-draw', pathLength: '1', style: '--m-delay:1150ms', d: 'M14 17c-4.5 0-7.5-2.6-7.5-6 4.2 0 7.5 2.2 7.5 6Z' }),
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
        text: b.returnLabel || '回到首页 ↑',
        onClick: () => {
          const state = store.getState();
          store.setState({ activeChapter: 'p01', direction: -1 });
          if (state.mode === 'scroll') {
            window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
          }
        },
      }),
    ]),
  ]);

  inner.appendChild(wrap);
  sec.appendChild(inner);
}
