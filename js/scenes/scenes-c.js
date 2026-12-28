/**
 * scenes-c.js — V4.1.0 Living Motion Scenes P10–P14
 * - P10: Line-art icon draw + fixed-height auto-cycling detail band (replaces accordion).
 * - P11: 4-row risk ledger with staggered auto-flip (defense ↔ probe, no 3D) +
 *        tiered floor safety SVG with vermilion strike-through draw & child settle.
 * - P12: Gantt bars grow + auto-playing M1→M12 probe (hold 3s at M12, loop) using
 *        GPU translate3d + draggable header with drag guide + mobile vertical progress.
 * - P13: Dignified 140ms stagger + slow 5s AutoCycle with left 2px vertical countdown +
 *        padlock shackle settling closed on item 02 (verbatim copy locked).
 * - P14: Mask-rise poetic lines + drop-dot ripple on "家门口的落点" + 14s concentric
 *        arc wave loop + line-art seedling draw near credits (390px single-line preserved).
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

function retriggerClass(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

function makeHeader(ch) {
  return h('header', { className: 'scene-header fx-reveal', style: '--stagger:0' }, [
    h('p', { className: 'scene-kicker m-up', style: '--m-delay:0ms', text: ch.kicker }),
    h('h2', { className: 'scene-title m-up', style: '--m-delay:90ms' }, [renderTextWithArea(ch.title)]),
    ch.subtitle ? h('p', { className: 'scene-subtitle m-up', style: '--m-delay:180ms' }, [renderTextWithArea(ch.subtitle)]) : null,
  ]);
}

/* ==========================================================================
   P10 · 3-Column Outcomes + Line-Art Icon Draw + Fixed-Height Detail Band
   ========================================================================== */
function makeOutcomeIcon(idx, isAmber) {
  const stroke = isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  const base = { class: 'p10-icon', width: '36', height: '36', viewBox: '0 0 36 36', fill: 'none', stroke, 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
  const delay = `${220 + idx * 140}ms`;
  if (idx === 0) {
    // Showcase / Demo Day frame + rising sprout
    return s('svg', base, [
      s('rect', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, x: '5', y: '8', width: '26', height: '18', rx: '3' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M18 22v-8' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M18 16c-3 0-5-2-5-4 3 0 5 1.5 5 4Z' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M18 14c3 0 5-2 5-4-3 0-5 1.5-5 4Z' }),
      s('line', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, x1: '12', y1: '30', x2: '24', y2: '30' }),
    ]);
  }
  if (idx === 1) {
    // School-community bridge nodes
    return s('svg', base, [
      s('circle', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, cx: '9', cy: '18', r: '4.5' }),
      s('circle', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, cx: '27', cy: '18', r: '4.5' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M13.5 18h9' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M11 12c3.5-4 10.5-4 14 0' }),
      s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M11 24c3.5 4 10.5 4 14 0' }),
    ]);
  }
  // Constellation / window achievement
  return s('svg', base, [
    s('path', { class: 'm-draw', pathLength: '1', style: `--m-delay:${delay}`, d: 'M18 5l3.6 7.4L30 13.6l-6 5.8 1.4 8.2L18 23.6l-7.4 4 1.4-8.2-6-5.8 8.4-1.2L18 5Z' }),
    s('circle', { class: 'm-settle', style: '--m-delay:620ms', cx: '18', cy: '17', r: '2.2', fill: stroke, stroke: 'none' }),
  ]);
}

export function mountP10(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const cols = h('div', { className: 'p10-cols fx-reveal', style: '--stagger:1', dataset: { m: '' } });

  const colRefs = b.outcomes.map((o, idx) => {
    const col = h('button', {
      type: 'button',
      className: 'p10-col p10-col-btn m-up',
      style: `--m-delay:${140 + idx * 100}ms`,
      dataset: { tone: o.tone, active: String(idx === 0) },
      onClick: () => store.setState({ p10Focus: idx }),
    }, [
      h('div', { className: 'p10-col__meta' }, [
        h('div', { className: 'p10-col__icon-num' }, [
          makeOutcomeIcon(idx, o.tone === 'amber'),
          h('span', { className: 'p10-col__num', text: o.num }),
        ]),
        h('span', { className: o.tone === 'amber' ? 'meta-tag meta-tag--amber' : 'meta-tag', text: o.tag }),
      ]),
      h('h3', { className: 'p10-col__title', text: o.title }),
      h('p', { className: 'p10-col__action', text: o.action }),
      h('div', { className: 'p10-value' }, [
        h('strong', { text: '交付价值' }),
        h('span', { text: o.value }),
      ]),
      h('span', { className: `m-cycle-bar${o.tone === 'amber' ? ' m-cycle-bar--amber' : ''}`, 'aria-hidden': 'true' }),
    ]);
    cols.appendChild(col);
    return col;
  });

  // Fixed-height detail band (zero layout jump on auto-cycle)
  const detTag = h('span', { className: 'meta-tag' });
  const detTitle = h('h4', { className: 'p10-detail-band__title' });
  const detList = h('ul', { className: 'p10-detail-band__list' });
  const detContent = h('div', { className: 'p10-detail-band__content' }, [
    h('div', { className: 'p10-detail-band__head' }, [detTag, detTitle]),
    detList,
  ]);
  const detailBand = h('div', { className: 'p10-detail-band fx-reveal m-up', style: '--stagger:2;--m-delay:380ms', dataset: { m: '' } }, [
    detContent,
  ]);

  body.append(cols, detailBand);
  inner.appendChild(body);
  sec.appendChild(inner);

  let lastIdx = -1;
  function sync(state) {
    const idx = Math.max(0, Math.min(b.outcomes.length - 1, state.p10Focus || 0));
    const o = b.outcomes[idx];
    colRefs.forEach((col, i) => {
      col.setAttribute('data-active', String(i === idx));
      col.classList.toggle('is-dim', i !== idx);
    });
    detailBand.dataset.tone = o.tone;
    detTag.textContent = `交付样貌 · ${o.num} ${o.tag}`;
    detTag.className = o.tone === 'amber' ? 'meta-tag meta-tag--amber' : 'meta-tag';
    detTitle.textContent = o.title;
    detList.innerHTML = '';
    o.previewPoints.forEach((pt) => detList.appendChild(h('li', { text: pt })));
    if (lastIdx !== -1 && lastIdx !== idx) {
      retriggerClass(detContent, 'p10-det-swap');
    }
    lastIdx = idx;
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p10Focus !== prev.p10Focus) sync(next);
  });

  motion?.cycle(sec, {
    count: b.outcomes.length,
    get: () => store.getState().p10Focus || 0,
    set: (i) => store.setState({ p10Focus: i }),
    interval: 3800,
    startDelay: 1600,
    roots: [cols, detailBand],
    hoverPause: true,
  });
}

/* ==========================================================================
   P11 · 4-Row Risk Ledger (Auto-Flip Wave) + Tiered Floor Section SVG
   ========================================================================== */
function buildFloorSvg() {
  const svg = s('svg', { class: 'p11-floor-svg', viewBox: '0 0 380 68', role: 'img', 'aria-label': '12周岁以下培训区楼层安全红线剖面图' });
  const bands = [
    { y: 2,  h: 19, txt: '4F 及以上 · 禁设（消防疏散红线）', fill: 'var(--alert-soft)', stroke: 'var(--alert-red)', col: 'var(--alert-red)', forbid: true, d: 280 },
    { y: 24, h: 21, txt: '1F — 3F · 12 周岁以下合规培训区', fill: 'var(--accent-cyan-soft)', stroke: 'var(--accent-cyan)', col: 'var(--accent-cyan-text)', forbid: false, d: 180 },
    { y: 48, h: 18, txt: '地下室 · 禁设', fill: 'var(--alert-soft)', stroke: 'var(--alert-red)', col: 'var(--alert-red)', forbid: true, d: 80 },
  ];
  bands.forEach((bd) => {
    const g = s('g', { class: 'p11-floor-tier', style: `--m-delay:${bd.d}ms` });
    g.appendChild(s('rect', { x: '2', y: String(bd.y), width: '376', height: String(bd.h), rx: '3', fill: bd.fill, stroke: bd.stroke, 'stroke-width': '1' }));
    const t = s('text', { x: bd.forbid ? '18' : '40', y: String(bd.y + bd.h / 2 + 4), fill: bd.col, 'font-size': '11', 'font-weight': '600' });
    t.textContent = bd.txt;
    g.appendChild(t);
    if (bd.forbid) {
      g.appendChild(s('line', {
        class: 'm-draw',
        pathLength: '1',
        style: `--m-delay:${bd.d + 450}ms`,
        x1: '340', y1: String(bd.y + 3), x2: '366', y2: String(bd.y + bd.h - 3),
        stroke: 'var(--alert-red)', 'stroke-width': '1.6', 'stroke-linecap': 'round',
      }));
      g.appendChild(s('line', {
        class: 'm-draw',
        pathLength: '1',
        style: `--m-delay:${bd.d + 540}ms`,
        x1: '366', y1: String(bd.y + 3), x2: '340', y2: String(bd.y + bd.h - 3),
        stroke: 'var(--alert-red)', 'stroke-width': '1.6', 'stroke-linecap': 'round',
      }));
    } else {
      // Minimalist child silhouette icon settling on allowed floor
      const child = s('g', { class: 'p11-child-icon m-settle', style: '--m-delay:620ms' }, [
        s('circle', { cx: '20', cy: String(bd.y + 7), r: '3', fill: 'var(--accent-cyan-text)' }),
        s('path', { d: `M15 ${bd.y + 17}c0-3 2.2-5 5-5s5 2 5 5`, fill: 'none', stroke: 'var(--accent-cyan-text)', 'stroke-width': '1.6', 'stroke-linecap': 'round' }),
      ]);
      g.appendChild(child);
    }
    svg.appendChild(g);
  });
  return svg;
}

export function mountP11(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const defBtn = h('button', {
    type: 'button',
    className: 'seg-btn p11-mode-btn',
    onClick: () => store.setState({ p11ShowProbe: false, p11RowProbe: [false, false, false, false] }),
  }, [
    h('span', { className: 'm-aff-dot', 'aria-hidden': 'true' }),
    h('span', { text: '机制防线' }),
  ]);
  const prbBtn = h('button', {
    type: 'button',
    className: 'seg-btn seg-btn--amber p11-mode-btn',
    text: '情景追问',
    onClick: () => store.setState({ p11ShowProbe: true, p11RowProbe: [true, true, true, true] }),
  });

  const topBar = h('div', { className: 'p11-top fx-reveal', style: '--stagger:1' }, [
    h('div', { className: 'seg-group' }, [defBtn, prbBtn]),
    h('span', { style: 'font-size:12.5px;color:var(--ink-muted)', text: '自动逐行展示「防线 ⇄ 追问」· 点击可手动切换' }),
  ]);
  body.appendChild(topBar);

  const ledger = h('div', { className: 'p11-ledger fx-reveal', style: '--stagger:2', dataset: { m: '' } });
  const rowRefs = b.risks.map((r, idx) => {
    const fixText = h('p', { className: 'p11-fix-text' });
    const extra = r.metrics
      ? h('div', { className: 'p11-metrics' }, r.metrics.map((m) => h('span', { text: m })))
      : r.hasFloorDiagram
        ? buildFloorSvg()
        : null;

    const btn = h('button', {
      type: 'button',
      className: 'p11-row m-up',
      style: `--m-delay:${160 + idx * 80}ms`,
      dataset: { probe: 'false' },
      onClick: () => {
        const nextRows = [...store.getState().p11RowProbe];
        nextRows[idx] = !nextRows[idx];
        store.setState({ p11RowProbe: nextRows, p11ShowProbe: nextRows.every(Boolean) });
      },
    }, [
      h('div', { className: 'p11-risk-cell', text: r.risk }),
      h('div', { className: 'p11-fix-cell' }, [fixText, extra]),
      h('span', { className: 'm-cycle-bar m-cycle-bar--amber', 'aria-hidden': 'true' }),
    ]);
    ledger.appendChild(btn);
    return { btn, fixText, r };
  });

  body.appendChild(ledger);
  inner.appendChild(body);
  sec.appendChild(inner);

  const lastProbes = [false, false, false, false];
  function sync(state) {
    const anyProbe = state.p11RowProbe.some(Boolean);
    defBtn.setAttribute('data-active', String(!state.p11ShowProbe && !anyProbe));
    prbBtn.setAttribute('data-active', String(state.p11ShowProbe));
    rowRefs.forEach(({ btn, fixText, r }, i) => {
      const isProbe = Boolean(state.p11RowProbe[i]);
      btn.setAttribute('data-probe', String(isProbe));
      btn.setAttribute('data-active', String(isProbe));
      fixText.textContent = '';
      if (isProbe) {
        fixText.append(h('strong', { style: 'color:var(--accent-amber-text)', text: '压力情景追问：' }), r.probe);
      } else {
        fixText.append(h('strong', { style: 'color:var(--accent-cyan-text)', text: '应对：' }), renderTextWithArea(r.fix));
      }
      if (lastProbes[i] !== isProbe) {
        retriggerClass(fixText, 'p11-text-push');
        lastProbes[i] = isProbe;
      }
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p11ShowProbe !== prev.p11ShowProbe || next.p11RowProbe !== prev.p11RowProbe) sync(next);
  });

  let waveStep = 0;
  motion?.cycle(sec, {
    count: 5, // 0 = all defense, 1..4 = row (step-1) flips to probe
    get: () => waveStep,
    set: (step) => {
      waveStep = step;
      if (step === 0) store.setState({ p11ShowProbe: false, p11RowProbe: [false, false, false, false] });
      else {
        const arr = [false, false, false, false];
        arr[step - 1] = true;
        store.setState({ p11ShowProbe: false, p11RowProbe: arr });
      }
    },
    interval: 2400,
    startDelay: 1800,
    roots: [topBar, ledger],
    hoverPause: true,
  });
}

/* ==========================================================================
   P12 · Swimlane Gantt Auto-Play (M1→M12, Hold 3s) + Drag Probe Guide
   ========================================================================== */
export function mountP12(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const activeBadge = h('span', { className: 'meta-tag p12-live-badge', text: '当前演播 · M1' });
  body.appendChild(h('div', { className: 'p12-top p12-desktop-ctrl fx-reveal', style: '--stagger:1' }, [
    h('span', { className: 'p12-hint' }, [
      h('span', { className: 'm-aff-dot', 'aria-hidden': 'true' }),
      '自动演播全年 · 拖动或点击表头月份可锁定任意节点',
    ]),
    activeBadge,
  ]));

  // Desktop 3-column decoupled swimlane Gantt
  const mBtns = [];
  const monthHdr = h('div', { className: 'p12-months-hdr' });
  for (let m = 1; m <= 12; m++) {
    const mb = h('button', {
      type: 'button',
      className: 'p12-m-btn',
      text: `M${m}`,
      onClick: () => store.setState({ p12Month: m }),
    });
    monthHdr.appendChild(mb);
    mBtns.push(mb);
  }
  const monthHdrHost = h('div', { className: 'p12-hdr-host' }, [monthHdr]);

  const ganttWrap = h('div', { className: 'p12-gantt-wrap fx-reveal', style: '--stagger:2', dataset: { m: '' } }, [
    h('div', { className: 'p12-head-row' }, [
      h('div', { className: 'p12-cell-pad', text: '推进阶段' }),
      h('div', { style: 'border-inline:1px solid rgba(255,255,255,0.16);position:relative;overflow:visible' }, [
        h('div', { className: 'p12-quarters' }, ['Q1', 'Q2 · 并行期', 'Q3', 'Q4'].map((q) => h('span', { text: q }))),
        monthHdrHost,
      ]),
      h('div', { className: 'p12-cell-pad', text: '阶段交付物' }),
    ]),
  ]);

  const laneRefs = [];
  const probeTracks = [];
  b.phases.forEach((ph, idx) => {
    const leftPct = ((ph.startMonth - 1) / 12) * 100;
    const widthPct = ((ph.endMonth - ph.startMonth + 1) / 12) * 100;

    const track = h('div', { className: 'p12-track-area' });
    // Subtle translucent overlap bands: M4-M5, M6, M8
    [[3, 2], [5, 1], [7, 1]].forEach(([startIdx, span]) => {
      track.appendChild(h('div', {
        className: 'p12-overlap-bg',
        style: `left:${(startIdx / 12) * 100}%;width:${(span / 12) * 100}%`,
      }));
    });

    // GPU-translated probe wrapper (translate3d instead of animating `left`)
    const probeShift = h('div', { className: 'p12-probe-shift', style: 'transform:translate3d(4.16%,0,0)' }, [
      h('div', { className: 'p12-probe-line' }),
    ]);
    probeTracks.push(probeShift);
    track.appendChild(probeShift);

    track.appendChild(h('div', {
      className: `${ph.tone === 'amber' ? 'p12-bar p12-bar--amber' : 'p12-bar'} m-grow-x`,
      style: `margin-left:${leftPct}%;width:${widthPct}%;--m-delay:${180 + ph.startMonth * 70 + idx * 30}ms`,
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

  // Mobile vertical timeline + 6+6 month selector + vertical fill bar
  const mobMonths = h('div', { className: 'p12-mob-months' });
  const mobMBtns = [];
  for (let m = 1; m <= 12; m++) {
    const mb = h('button', {
      type: 'button',
      className: 'p12-mob-mbtn',
      text: `M${m}`,
      onClick: () => store.setState({ p12Month: m }),
    });
    mobMonths.appendChild(mb);
    mobMBtns.push(mb);
  }
  const mobProgressFill = h('div', { className: 'p12-mob-progress-fill', style: 'transform:scaleY(0.083)' });
  const mobList = h('div', { className: 'p12-mob-list' }, [mobProgressFill]);
  const mobItems = b.phases.map((ph) => {
    const item = h('div', { className: 'p12-mob-item', dataset: { tone: ph.tone } }, [
      h('div', { style: 'display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px' }, [
        h('strong', { style: 'font-size:15px;color:var(--ink-primary)', text: `${ph.num} ${ph.name}` }),
        h('span', { className: 'num-tabular', style: 'font-size:12px;color:var(--ink-muted)', text: ph.time }),
      ]),
      h('p', { style: 'margin:0 0 4px;font-size:13px;color:var(--ink-secondary)', text: `动作：${ph.action}` }),
      h('p', { style: 'margin:0;font-size:12.5px;color:var(--accent-cyan-text);font-weight:600', text: `交付：${ph.output}` }),
    ]);
    mobList.appendChild(item);
    return { item, ph };
  });
  const mobWrap = h('div', { className: 'p12-mobile fx-reveal', style: '--stagger:2', dataset: { m: '' } }, [mobMonths, mobList]);
  body.appendChild(mobWrap);

  body.appendChild(h('div', { className: 'p12-principle-bar fx-reveal m-up', style: '--stagger:3;--m-delay:420ms' }, [
    h('strong', { text: ch.footerNote.label }),
    ch.footerNote.body,
  ]));

  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const m = state.p12Month;
    const probePct = ((m - 0.5) / 12) * 100;
    probeTracks.forEach((p) => { p.style.transform = `translate3d(${probePct.toFixed(2)}%, 0, 0)`; });
    mobProgressFill.style.transform = `scaleY(${(m / 12).toFixed(3)})`;
    mBtns.forEach((btn, i) => btn.setAttribute('data-active', String(i + 1 === m)));
    mobMBtns.forEach((btn, i) => btn.setAttribute('data-active', String(i + 1 === m)));

    const hits = b.phases.filter((ph) => m >= ph.startMonth && m <= ph.endMonth);
    activeBadge.textContent = hits.length > 1 ? `演播 · M${m}（并行 ${hits.length} 项）` : `演播 · M${m}`;
    activeBadge.className = hits.some((x) => x.tone === 'amber') ? 'meta-tag meta-tag--amber p12-live-badge' : 'meta-tag p12-live-badge';

    laneRefs.forEach(({ row, ph }) => {
      const hit = m >= ph.startMonth && m <= ph.endMonth;
      row.classList.toggle('is-hit', hit);
      row.classList.toggle('is-dim', !hit);
    });
    mobItems.forEach(({ item, ph }) => {
      const hit = m >= ph.startMonth && m <= ph.endMonth;
      item.classList.toggle('is-hit', hit);
      item.classList.toggle('is-dim', !hit);
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p12Month !== prev.p12Month) sync(next);
  });

  const cyc = motion?.cycle(sec, {
    count: 12,
    get: () => Math.max(0, (store.getState().p12Month || 1) - 1),
    set: (idx) => store.setState({ p12Month: idx + 1 }),
    stepDelay: (idx) => (idx === 11 ? 3000 : 1000),
    startDelay: 1400,
    roots: [ganttWrap, mobWrap],
    hoverPause: true,
  });

  // Draggable month header scrub
  let dragging = false;
  function pickMonth(e) {
    const r = monthHdr.getBoundingClientRect();
    if (!r.width) return;
    const rel = Math.max(0, Math.min(0.9999, (e.clientX - r.left) / r.width));
    store.setState({ p12Month: Math.min(12, Math.max(1, Math.floor(rel * 12) + 1)) });
    cyc?.takeOver();
  }
  monthHdr.addEventListener('pointerdown', (e) => {
    dragging = true;
    monthHdr.setPointerCapture?.(e.pointerId);
    pickMonth(e);
  });
  monthHdr.addEventListener('pointermove', (e) => { if (dragging) pickMonth(e); });
  monthHdr.addEventListener('pointerup', () => { dragging = false; });
  monthHdr.addEventListener('pointercancel', () => { dragging = false; });

  motion?.guide(sec, {
    host: monthHdrHost,
    key: 'p12-probe',
    text: '拖动 · 查看任意月份在做什么',
    gesture: 'drag',
    x: '18%',
    y: '50%',
    dx: 110,
    chip: 'top',
    delay: 1800,
  });
}

/* ==========================================================================
   P13 · Dignified 5s AutoCycle + Vertical Countdown + Item 02 Padlock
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

export function mountP13(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const grid = h('div', { className: 'p13-grid fx-reveal', style: '--stagger:0' });
  const aside = h('aside', { className: 'p13-aside m-up', style: '--m-delay:0ms' }, [
    h('span', { className: 'p13-kicker', text: ch.kicker }),
    h('h2', { className: 'p13-title', text: ch.title }),
    h('p', { className: 'p13-lead', text: ch.subtitle }),
    h('p', { style: 'margin:8px 0 0;font-size:12.5px;color:var(--ink-muted)', text: '自动慢速逐条审阅（5s/项）· 点击任意议题可停留阅读。' }),
  ]);

  const list = h('div', { className: 'p13-list', dataset: { m: '' } });
  const rowEls = b.decisions.map((d, idx) => {
    const trace = h('div', { className: 'p13-trace' }, [
      h('span', { text: '支撑依据：' }),
      ...d.downstream.map((targetId) => h('button', {
        type: 'button',
        className: 'p13-trace-link',
        text: targetId.toUpperCase(),
        onClick: (e) => {
          e.stopPropagation();
          store.setState({ activeChapter: targetId });
        },
      })),
    ]);

    const badge = d.preconditionBadge
      ? h('span', { className: 'meta-tag meta-tag--amber p13-pre-badge' }, [
          makeLockSvg(),
          h('span', { text: d.preconditionBadge }),
        ])
      : null;

    const row = h('div', {
      className: 'p13-row m-up',
      style: `--m-delay:${120 + idx * 140}ms`,
      role: 'button',
      tabindex: '0',
      dataset: { pre: String(Boolean(d.preconditionBadge)), focused: 'false', active: 'false' },
      onClick: () => store.setState({ p13Focused: store.getState().p13Focused === idx ? -1 : idx }),
      onKeydown: (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          store.setState({ p13Focused: store.getState().p13Focused === idx ? -1 : idx });
        }
      },
    }, [
      h('span', { className: 'm-cycle-bar m-cycle-bar--vertical', 'aria-hidden': 'true' }),
      h('span', { className: 'p13-row__num', text: d.num }),
      h('div', {}, [
        h('div', { className: 'p13-row__head' }, [
          h('span', { className: 'p13-row__title', text: d.title }),
          badge,
        ]),
        h('p', { className: 'p13-row__desc', text: d.desc }),
        trace,
      ]),
    ]);
    list.appendChild(row);
    return row;
  });

  grid.append(aside, list);
  inner.appendChild(grid);
  sec.appendChild(inner);

  function sync(state) {
    rowEls.forEach((row, i) => {
      const f = state.p13Focused === i;
      row.setAttribute('data-focused', String(f));
      row.setAttribute('data-active', String(f));
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p13Focused !== prev.p13Focused) sync(next);
  });

  motion?.register(sec, {
    onPlay() {
      if (store.getState().p13Focused < 0) store.setState({ p13Focused: 0 });
    },
  });

  motion?.cycle(sec, {
    count: b.decisions.length,
    get: () => (store.getState().p13Focused >= 0 ? store.getState().p13Focused : 0),
    set: (i) => store.setState({ p13Focused: i }),
    interval: 5000,
    startDelay: 1800,
    roots: [list],
    hoverPause: true,
  });
}

/* ==========================================================================
   P14 · Keynote Closing + Drop-Dot Ripple + Arcs Wave + Seedling Draw
   ========================================================================== */
export function mountP14(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const arcs = s('svg', { className: 'p14-arcs', viewBox: '0 0 360 360', 'aria-hidden': 'true' }, [
    s('circle', { class: 'p14-arc-ring', style: '--ai:0', cx: '290', cy: '70', r: '100', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { class: 'p14-arc-ring', style: '--ai:1', cx: '290', cy: '70', r: '165', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { class: 'p14-arc-ring', style: '--ai:2', cx: '290', cy: '70', r: '230', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { class: 'p14-arc-ring', style: '--ai:3', cx: '290', cy: '70', r: '295', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
  ]);

  const seedling = s('svg', {
    className: 'p14-seedling',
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
        className: 'btn-ghost',
        text: '返回封面 ↺',
        onClick: () => store.setState({ activeChapter: 'p01' }),
      }),
    ]),
  ]);

  inner.appendChild(wrap);
  sec.appendChild(inner);
}
