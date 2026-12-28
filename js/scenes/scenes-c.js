/**
 * scenes-c.js — V4.0.0 Apple Keynote Obsidian Scenes P10–P14
 * P10: Open 3-Column Outcome Showcase + In-Place Accordion (0fr -> 1fr)
 * P11: 4-Row Horizontal Risk Ledger + Probe Toggle + Linear Floor Diagram
 * P12: 3-Column Decoupled Swimlane Gantt (Desktop) ⇄ Vertical Timeline (Mobile)
 * P13: Asymmetric 35/65 Silent Executive Decision Review
 * P14: Keynote Theater Closing + Concentric Arcs + Formal 2-Column Credits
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
    if (v !== null && v !== undefined && v !== false) node.setAttribute(k, String(v));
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
  return h('header', { className: 'scene-header fx-reveal', style: '--stagger:0' }, [
    h('p', { className: 'scene-kicker', text: ch.kicker }),
    h('h2', { className: 'scene-title' }, [renderTextWithArea(ch.title)]),
    ch.subtitle ? h('p', { className: 'scene-subtitle' }, [renderTextWithArea(ch.subtitle)]) : null,
  ]);
}

/* ==========================================================================
   P10 · Open 3-Column Outcome Showcase + In-Place Accordion
   ========================================================================== */
export function mountP10(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const cols = h('div', { className: 'p10-cols fx-reveal', style: '--stagger:1' });

  const colRefs = b.outcomes.map((o, idx) => {
    const toggleBtn = h('button', {
      type: 'button',
      className: o.tone === 'amber' ? 'btn-text btn-text--amber' : 'btn-text',
      'aria-expanded': 'false',
      text: '查看交付样貌 ▾',
      onClick: () => store.setState({ p10Expanded: store.getState().p10Expanded === idx ? -1 : idx }),
    });

    const acc = h('div', { className: 'p10-accordion' }, [
      h('div', { className: 'p10-accordion__inner' }, [
        h('ul', { className: 'p10-preview-list' }, o.previewPoints.map((pt) => h('li', { text: pt }))),
      ]),
    ]);

    const col = h('article', { className: 'p10-col', dataset: { tone: o.tone, expanded: 'false' } }, [
      h('div', { className: 'p10-col__meta' }, [
        h('span', { className: 'p10-col__num', text: o.num }),
        h('span', { className: o.tone === 'amber' ? 'meta-tag meta-tag--amber' : 'meta-tag', text: o.tag }),
      ]),
      h('h3', { className: 'p10-col__title', text: o.title }),
      h('p', { className: 'p10-col__action', text: o.action }),
      h('div', { className: 'p10-value' }, [
        h('strong', { text: '交付价值' }),
        h('span', { text: o.value }),
      ]),
      toggleBtn,
      acc,
    ]);
    cols.appendChild(col);
    return { col, toggleBtn };
  });

  body.appendChild(cols);
  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    colRefs.forEach(({ col, toggleBtn }, i) => {
      const open = state.p10Expanded === i;
      col.setAttribute('data-expanded', String(open));
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.textContent = open ? '收起交付样貌 ▴' : '查看交付样貌 ▾';
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p10Expanded !== prev.p10Expanded) sync(next);
  });
}

/* ==========================================================================
   P11 · 4-Row Horizontal Risk Ledger + Linear Floor Safety SVG
   ========================================================================== */
function buildFloorSvg() {
  const svg = s('svg', { class: 'p11-floor-svg', viewBox: '0 0 360 44', role: 'img', 'aria-label': '12周岁以下培训区楼层安全红线剖面图' });
  const cells = [
    { x: 1, w: 96, txt: '地下室 · 禁设', fill: 'var(--alert-soft)', stroke: 'var(--alert-red)', col: 'var(--alert-red)' },
    { x: 103, w: 154, txt: '1F — 3F · 合规区', fill: 'var(--accent-cyan-soft)', stroke: 'var(--accent-cyan)', col: 'var(--accent-cyan-text)' },
    { x: 263, w: 96, txt: '4F 及以上 · 禁设', fill: 'var(--alert-soft)', stroke: 'var(--alert-red)', col: 'var(--alert-red)' },
  ];
  cells.forEach((c) => {
    svg.appendChild(s('rect', { x: String(c.x), y: '4', width: String(c.w), height: '36', rx: '4', fill: c.fill, stroke: c.stroke, 'stroke-width': '1' }));
    const t = s('text', { x: String(c.x + c.w / 2), y: '26', 'text-anchor': 'middle', fill: c.col, 'font-size': '11.5', 'font-weight': '600' });
    t.textContent = c.txt;
    svg.appendChild(t);
  });
  return svg;
}

export function mountP11(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const defBtn = h('button', {
    type: 'button',
    className: 'seg-btn',
    text: '机制防线',
    onClick: () => store.setState({ p11ShowProbe: false, p11RowProbe: [false, false, false, false] }),
  });
  const prbBtn = h('button', {
    type: 'button',
    className: 'seg-btn seg-btn--amber',
    text: '情景追问',
    onClick: () => store.setState({ p11ShowProbe: true, p11RowProbe: [true, true, true, true] }),
  });

  body.appendChild(h('div', { className: 'p11-top fx-reveal', style: '--stagger:1' }, [
    h('div', { className: 'seg-group' }, [defBtn, prbBtn]),
    h('span', { style: 'font-size:12.5px;color:var(--ink-muted)', text: '点击任意行可单独切换「防线 ⇄ 追问」' }),
  ]));

  const ledger = h('div', { className: 'p11-ledger fx-reveal', style: '--stagger:2' });
  const rowRefs = b.risks.map((r, idx) => {
    const fixText = h('p', { className: 'p11-fix-text' });
    const extra = r.metrics
      ? h('div', { className: 'p11-metrics' }, r.metrics.map((m) => h('span', { text: m })))
      : r.hasFloorDiagram
        ? buildFloorSvg()
        : null;

    const btn = h('button', {
      type: 'button',
      className: 'p11-row',
      dataset: { probe: 'false' },
      onClick: () => {
        const nextRows = [...store.getState().p11RowProbe];
        nextRows[idx] = !nextRows[idx];
        store.setState({ p11RowProbe: nextRows, p11ShowProbe: nextRows.every(Boolean) });
      },
    }, [
      h('div', { className: 'p11-risk-cell', text: r.risk }),
      h('div', { className: 'p11-fix-cell' }, [fixText, extra]),
    ]);
    ledger.appendChild(btn);
    return { btn, fixText, r };
  });

  body.appendChild(ledger);
  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const anyProbe = state.p11RowProbe.some(Boolean);
    defBtn.setAttribute('data-active', String(!state.p11ShowProbe && !anyProbe));
    prbBtn.setAttribute('data-active', String(state.p11ShowProbe));
    rowRefs.forEach(({ btn, fixText, r }, i) => {
      const isProbe = Boolean(state.p11RowProbe[i]);
      btn.setAttribute('data-probe', String(isProbe));
      fixText.textContent = '';
      if (isProbe) {
        fixText.append(h('strong', { style: 'color:var(--accent-amber-text)', text: '压力情景追问：' }), r.probe);
      } else {
        fixText.append(h('strong', { style: 'color:var(--accent-cyan-text)', text: '应对：' }), renderTextWithArea(r.fix));
      }
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p11ShowProbe !== prev.p11ShowProbe || next.p11RowProbe !== prev.p11RowProbe) sync(next);
  });
}

/* ==========================================================================
   P12 · 3-Column Swimlane Gantt (Desktop) ⇄ Vertical Timeline (Mobile)
   ========================================================================== */
export function mountP12(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  let gTimer = null;
  const playBtn = h('button', {
    type: 'button',
    className: 'btn-ghost',
    text: '▶ 演播全年',
    onClick: () => {
      if (gTimer) {
        clearInterval(gTimer);
        gTimer = null;
        playBtn.textContent = '▶ 演播全年';
        playBtn.setAttribute('aria-pressed', 'false');
        return;
      }
      playBtn.textContent = '暂停演播';
      playBtn.setAttribute('aria-pressed', 'true');
      let nextM = (store.getState().p12Month % 12) + 1;
      store.setState({ p12Month: nextM });
      if (store.getState().reducedMotion) return;
      gTimer = setInterval(() => {
        nextM = (store.getState().p12Month % 12) + 1;
        store.setState({ p12Month: nextM });
      }, 950);
    },
  });

  body.appendChild(h('div', { className: 'p12-top p12-desktop-ctrl fx-reveal', style: '--stagger:1' }, [
    h('span', { style: 'font-size:12.5px;color:var(--ink-muted)', text: '点击表头月份移动探针，并行重叠月自动同屏高亮' }),
    playBtn,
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

  const ganttWrap = h('div', { className: 'p12-gantt-wrap fx-reveal', style: '--stagger:2' }, [
    h('div', { className: 'p12-head-row' }, [
      h('div', { className: 'p12-cell-pad', text: '推进阶段' }),
      h('div', { style: 'border-inline:1px solid rgba(255,255,255,0.16)' }, [
        h('div', { className: 'p12-quarters' }, ['Q1', 'Q2 · 并行期', 'Q3', 'Q4'].map((q) => h('span', { text: q }))),
        monthHdr,
      ]),
      h('div', { className: 'p12-cell-pad', text: '阶段交付物' }),
    ]),
  ]);

  const laneRefs = [];
  const probeLines = [];
  b.phases.forEach((ph) => {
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

    const probe = h('div', { className: 'p12-probe-line', style: 'left:4.16%' });
    probeLines.push(probe);
    track.appendChild(probe);

    track.appendChild(h('div', {
      className: ph.tone === 'amber' ? 'p12-bar p12-bar--amber' : 'p12-bar',
      style: `margin-left:${leftPct}%;width:${widthPct}%`,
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

  // Mobile vertical timeline + 6+6 month selector (zero horizontal scroll!)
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
  const mobList = h('div', { className: 'p12-mob-list' });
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
  body.appendChild(h('div', { className: 'p12-mobile fx-reveal', style: '--stagger:2' }, [mobMonths, mobList]));

  body.appendChild(h('div', { className: 'p12-principle-bar fx-reveal', style: '--stagger:3' }, [
    h('strong', { text: ch.footerNote.label }),
    ch.footerNote.body,
  ]));

  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const m = state.p12Month;
    const probePct = ((m - 0.5) / 12) * 100;
    probeLines.forEach((p) => { p.style.left = `${probePct.toFixed(2)}%`; });
    mBtns.forEach((btn, i) => btn.setAttribute('data-active', String(i + 1 === m)));
    mobMBtns.forEach((btn, i) => btn.setAttribute('data-active', String(i + 1 === m)));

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
}

/* ==========================================================================
   P13 · Asymmetric 35/65 Silent Executive Decision Review
   ========================================================================== */
export function mountP13(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const grid = h('div', { className: 'p13-grid fx-reveal', style: '--stagger:0' });
  const aside = h('aside', { className: 'p13-aside' }, [
    h('span', { className: 'p13-kicker', text: ch.kicker }),
    h('h2', { className: 'p13-title', text: ch.title }),
    h('p', { className: 'p13-lead', text: ch.subtitle }),
    h('p', { style: 'margin:8px 0 0;font-size:12.5px;color:var(--ink-muted)', text: '点击任意议题展开支撑章节依据。' }),
  ]);

  const list = h('div', { className: 'p13-list' });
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

    const row = h('div', {
      className: 'p13-row',
      role: 'button',
      tabindex: '0',
      dataset: { pre: String(Boolean(d.preconditionBadge)), focused: 'false' },
      onClick: () => store.setState({ p13Focused: store.getState().p13Focused === idx ? -1 : idx }),
      onKeydown: (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          store.setState({ p13Focused: store.getState().p13Focused === idx ? -1 : idx });
        }
      },
    }, [
      h('span', { className: 'p13-row__num', text: d.num }),
      h('div', {}, [
        h('div', { className: 'p13-row__head' }, [
          h('span', { className: 'p13-row__title', text: d.title }),
          d.preconditionBadge ? h('span', { className: 'meta-tag meta-tag--amber', text: d.preconditionBadge }) : null,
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
    rowEls.forEach((row, i) => row.setAttribute('data-focused', String(state.p13Focused === i)));
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p13Focused !== prev.p13Focused) sync(next);
  });
}

/* ==========================================================================
   P14 · Keynote Theater Closing + Concentric Arcs + 2-Column Formal Credits
   ========================================================================== */
export function mountP14(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const arcs = s('svg', { class: 'p14-arcs', viewBox: '0 0 360 360', 'aria-hidden': 'true' }, [
    s('circle', { cx: '290', cy: '70', r: '100', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { cx: '290', cy: '70', r: '165', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { cx: '290', cy: '70', r: '230', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
    s('circle', { cx: '290', cy: '70', r: '295', fill: 'none', stroke: 'currentColor', 'stroke-width': '1' }),
  ]);

  const wrap = h('div', { className: 'p14-wrap' }, [
    arcs,
    h('div', { className: 'p14-kicker fx-reveal', style: '--stagger:0' }, [
      h('span', { className: 'brand-dots', 'aria-hidden': 'true' }, [
        h('span', { className: 'brand-dot brand-dot--cyan' }),
        h('span', { className: 'brand-dot brand-dot--amber' }),
      ]),
      h('span', { text: b.kicker }),
    ]),
    h('div', { className: 'p14-quotes fx-reveal', style: '--stagger:1' }, [
      h('p', { className: 'p14-line1', text: b.line1 }),
      h('h2', { className: 'p14-line2' }, [
        b.line2Prefix,
        h('span', { className: 'p14-line2-accent', text: b.line2Accent }),
      ]),
    ]),
    h('div', { className: 'p14-bottom fx-reveal', style: '--stagger:2' }, [
      h('p', { className: 'p14-cta', text: b.cta }),
      h('div', { className: 'p14-credits' }, b.credits.map((c) =>
        h('div', {}, [h('strong', { text: `${c.label}：` }), c.value])
      )),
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
