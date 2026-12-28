/**
 * scenes-a.js — V4.0.0 Apple Keynote Obsidian Scenes P01–P05
 * P01: Frameless Dark-Feathered Atrium + 1px Crosshair Reticles (mobile 2x2 bar)
 * P02: #0B4650 Anchor Manifesto + Open 3-Column Optical Lens Focus
 * P03: Static KPI Comparison Columns + Inline Axis-Linked Convergence Chart
 * P04: 11-Community Ring Evolution + Receded/Upgraded 5-Dim Ledger
 * P05: Pure-Vector 2.5D Blueprint (2A·2B) + 100% Proportional Area Ruler Selector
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

/** Strict `㎡` split rule: DIN Alternate digits + sans-serif unit */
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
    if (/^\d+㎡$/.test(p)) {
      frag.appendChild(areaSpan(p.replace('㎡', '')));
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

function makeFooter(ch) {
  if (!ch.footerNote) return null;
  return h('footer', {
    className: 'scene-footer fx-reveal',
    style: '--stagger:3',
    dataset: { tone: ch.footerNote.tone === 'amber' ? 'amber' : 'cyan' },
  }, [
    h('span', { className: 'scene-footer__label', text: ch.footerNote.label }),
    h('span', {}, [renderTextWithArea(ch.footerNote.body)]),
  ]);
}

/* ==========================================================================
   P01 · Cover — Frameless Atrium + 1px Crosshair Reticles
   ========================================================================== */
export function mountP01(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  const grid = h('div', { className: 'p01-grid' });

  const left = h('div', { className: 'p01-left' }, [
    h('div', { className: 'p01-mark fx-reveal', style: '--stagger:0' }, [
      h('span', { className: 'brand-dots', 'aria-hidden': 'true' }, [
        h('span', { className: 'brand-dot brand-dot--cyan' }),
        h('span', { className: 'brand-dot brand-dot--amber' }),
      ]),
      h('span', { text: b.markLabel }),
    ]),
    h('p', { className: 'p01-context fx-reveal', style: '--stagger:0', text: b.contextLine }),
    h('h1', { className: 'p01-title fx-reveal', style: '--stagger:1' },
      b.titleLines.map((line) => h('span', { text: line }))
    ),
    h('p', { className: 'p01-subtitle fx-reveal', style: '--stagger:2' },
      b.subtitleLines.map((line) => h('span', { text: line }))
    ),
    h('div', { className: 'p01-cta-row fx-reveal', style: '--stagger:2' }, [
      h('button', {
        type: 'button',
        className: 'btn-primary',
        onClick: () => store.setState({ activeChapter: ch.interactive.ctaTarget }),
      }, [renderTextWithArea(ch.interactive.ctaLabel)]),
    ]),
    h('div', { className: 'p01-meta fx-reveal', style: '--stagger:3' }, [
      h('p', { className: 'p01-operator', text: b.operatorLabel }),
      h('p', { className: 'p01-tagline' }, [renderTextWithArea(b.metaLine)]),
    ]),
  ]);

  const right = h('div', { className: 'p01-right fx-reveal', style: '--stagger:1' });
  const media = h('div', { className: 'p01-media' }, [
    h('img', {
      className: 'p01-hero-img p01-hero-img--dark',
      src: b.imgDark,
      alt: '“禾苗智创”青少年AI成长中心挑高中庭实景',
      loading: 'eager',
    }),
    h('img', {
      className: 'p01-hero-img p01-hero-img--light',
      src: b.imgLight,
      alt: '“禾苗智创”青少年AI成长中心挑高中庭实景',
      loading: 'eager',
    }),
    h('div', { className: 'p01-media-fade', 'aria-hidden': 'true' }),
  ]);

  const reticleEls = new Map();
  const mobTabEls = new Map();
  const mobTabs = h('div', { className: 'p01-mob-tabs', role: 'group', 'aria-label': '空间功能区快速预览' });

  b.hotspots.forEach((hs, idx) => {
    const ret = h('button', {
      type: 'button',
      className: 'p01-reticle',
      style: `left:${hs.xPct}%;top:${hs.yPct}%`,
      dataset: { hotspot: hs.id, active: String(idx === 0) },
      'aria-label': `预览${hs.title} ${hs.area}㎡`,
      onMouseenter: () => store.setState({ p01Hotspot: hs.id }),
      onClick: () => store.setState({ p01Hotspot: hs.id }),
    }, [
      h('span', { className: 'p01-reticle__ring', 'aria-hidden': 'true' }, [
        h('span', { className: 'p01-reticle__dot' }),
      ]),
      h('span', { className: 'p01-reticle__label', text: `${idx + 1} ${hs.tag}` }),
    ]);
    media.appendChild(ret);
    reticleEls.set(hs.id, ret);

    const mTab = h('button', {
      type: 'button',
      className: 'p01-mob-tab',
      dataset: { active: String(idx === 0) },
      onClick: () => store.setState({ p01Hotspot: hs.id }),
    }, [
      h('span', { text: `${idx + 1} ${hs.tag}` }),
      areaSpan(hs.area),
    ]);
    mobTabs.appendChild(mTab);
    mobTabEls.set(hs.id, mTab);
  });

  const capTitle = h('span', { className: 'p01-caption__title' });
  const capDesc = h('span', { className: 'p01-caption__desc' });
  const capJump = h('button', {
    type: 'button',
    className: 'btn-text',
    text: '查看蓝图 →',
    onClick: () => {
      const hs = b.hotspots.find((item) => item.id === store.getState().p01Hotspot) || b.hotspots[0];
      store.setState({ p05Zone: hs.zoneId, activeChapter: 'p05' });
    },
  });

  const captionBar = h('div', { className: 'p01-caption' }, [
    h('div', { className: 'p01-caption__body' }, [capTitle, capDesc]),
    capJump,
  ]);

  right.append(media, mobTabs, captionBar);
  grid.append(left, right);
  inner.appendChild(grid);
  sec.appendChild(inner);

  function sync(state) {
    const hs = b.hotspots.find((item) => item.id === state.p01Hotspot) || b.hotspots[0];
    const idx = b.hotspots.indexOf(hs);
    reticleEls.forEach((el, id) => el.setAttribute('data-active', String(id === hs.id)));
    mobTabEls.forEach((el, id) => el.setAttribute('data-active', String(id === hs.id)));
    capTitle.textContent = '';
    capTitle.append(`0${idx + 1} ${hs.tag} · ${hs.title} `, areaSpan(hs.area));
    capDesc.textContent = hs.desc;
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p01Hotspot !== prev.p01Hotspot) sync(next);
  });
}

/* ==========================================================================
   P02 · #0B4650 Anchor Manifesto + Open 3-Column Optical Lens Focus
   ========================================================================== */
export function mountP02(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const hero = h('p', { className: 'p02-hero' });
  const tokenMap = new Map();
  b.heroSegments.forEach((seg) => {
    const sp = h('span', { className: seg.key ? 'p02-token' : '' });
    if (seg.key === 'space') {
      sp.classList.add('is-space');
      sp.appendChild(areaSpan('1000'));
    } else {
      sp.textContent = seg.text;
    }
    if (seg.key && seg.key !== 'space') tokenMap.set(seg.key, sp);
    hero.appendChild(sp);
    if (seg.lineBreak) hero.appendChild(h('br'));
  });
  body.appendChild(h('div', { className: 'p02-anchor fx-reveal', style: '--stagger:1' }, [hero]));

  const colsWrap = h('div', { className: 'p02-cols fx-reveal', style: '--stagger:2' });
  const colEls = new Map();
  b.pillars.forEach((p) => {
    const btn = h('button', {
      type: 'button',
      className: 'p02-col',
      dataset: { active: 'false' },
      onMouseenter: () => store.setState({ p02Focus: p.id }),
      onMouseleave: () => store.setState({ p02Focus: 'all' }),
      onClick: () => store.setState({ p02Focus: store.getState().p02Focus === p.id ? 'all' : p.id }),
    }, [
      h('div', { className: 'p02-col__head' }, [
        h('div', { className: 'p02-col__title-wrap' }, [
          h('span', { className: 'p02-col__num', text: p.num }),
          h('span', { className: 'p02-col__title', text: p.label }),
        ]),
        h('span', { className: 'p02-col__sub', text: p.sub }),
      ]),
      h('p', { className: 'p02-col__body', text: p.body }),
    ]);
    colsWrap.appendChild(btn);
    colEls.set(p.id, btn);
  });

  body.appendChild(colsWrap);
  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const f = state.p02Focus;
    colEls.forEach((el, id) => {
      el.classList.toggle('is-dim', f !== 'all' && f !== id);
      el.setAttribute('data-active', String(f === id));
    });
    tokenMap.forEach((el, key) => {
      el.classList.toggle('is-lit', f === key);
      el.classList.toggle('is-dim', f !== 'all' && f !== key);
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p02Focus !== prev.p02Focus) sync(next);
  });
}

/* ==========================================================================
   P03 · Static Comparison Columns + Axis-Linked Dual-Curve Chart
   ========================================================================== */
export function mountP03(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const cols = h('div', { className: 'p03-cols fx-reveal', style: '--stagger:1' });
  const bulletEls = [];

  function makeCol(data, cls, isAmber) {
    const ul = h('ul', { className: 'p03-bullets' });
    data.bullets.forEach((bl) => {
      const li = h('li', { className: bl.key ? 'is-key' : '', text: bl.text });
      ul.appendChild(li);
      bulletEls.push({ el: li, anchor: bl.anchor });
    });
    return h('div', { className: `p03-col ${cls}` }, [
      h('span', { className: isAmber ? 'meta-tag meta-tag--amber' : 'meta-tag', style: 'align-self:flex-start', text: data.badge }),
      h('div', { className: 'p03-kpi-row' }, [
        h('span', { className: 'p03-kpi', text: data.kpi }),
        h('span', { className: 'p03-kpi-label', text: data.kpiLabel }),
      ]),
      ul,
    ]);
  }

  cols.append(makeCol(b.policy, 'p03-col--policy', false), makeCol(b.signal, 'p03-col--signal', true));
  body.appendChild(cols);

  const chartWrap = h('div', { className: 'p03-chart-wrap fx-reveal', style: '--stagger:2' });
  const resetHint = h('button', {
    type: 'button',
    className: 'btn-text',
    text: '显示全景',
    onClick: () => store.setState({ p03Anchor: 'overview' }),
  });
  chartWrap.appendChild(h('div', { className: 'p03-chart-head' }, [
    h('span', { text: '点击年份刻度，反向高亮上方对应实证条款' }),
    resetHint,
  ]));

  const svg = s('svg', { class: 'p03-svg', viewBox: '0 0 960 190', role: 'img', 'aria-label': '2026至2030双轨时间窗口交汇图' });
  svg.appendChild(s('defs', {}, [
    s('linearGradient', { id: 'v4p03c', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.20' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0' }),
    ]),
    s('linearGradient', { id: 'v4p03a', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.20' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0' }),
    ]),
  ]));

  // Golden overlap zone (2026–2027)
  svg.appendChild(s('rect', { x: '118', y: '22', width: '306', height: '130', fill: 'var(--accent-amber-soft)', opacity: '0.65' }));
  const zLbl = s('text', { x: '271', y: '38', 'text-anchor': 'middle', fill: 'var(--accent-amber-text)', 'font-size': '12', 'font-weight': '600' });
  zLbl.textContent = '2026–2027 成果高可见度窗口';
  svg.appendChild(zLbl);

  // Baseline axis
  svg.appendChild(s('line', { x1: '60', y1: '152', x2: '900', y2: '152', stroke: 'var(--svg-stroke)', 'stroke-width': '1' }));

  const cyanPath = 'M60,130 C240,120 440,84 640,56 C760,40 825,34 890,30';
  svg.appendChild(s('path', { d: `${cyanPath} L890,152 L60,152 Z`, fill: 'url(#v4p03c)' }));
  svg.appendChild(s('path', { d: cyanPath, fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '2.4', 'stroke-linecap': 'round' }));

  const amberPath = 'M60,54 C200,50 325,56 420,76 C495,94 532,126 560,150 L890,150';
  svg.appendChild(s('path', { d: `${amberPath} L890,152 L60,152 Z`, fill: 'url(#v4p03a)' }));
  svg.appendChild(s('path', { d: amberPath, fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '2.4', 'stroke-linecap': 'round' }));

  const probe = s('g', { class: 'p03-probe-line' });
  probe.appendChild(s('line', { x1: '0', y1: '20', x2: '0', y2: '152', stroke: 'var(--ink-primary)', 'stroke-width': '1', 'stroke-dasharray': '3 3' }));
  svg.appendChild(probe);

  const axisNodes = new Map();
  inter.anchors.forEach((a) => {
    const g = s('g', { class: 'p03-axis-hit', role: 'button', tabindex: '0', 'aria-label': `聚焦 ${a.label}` });
    g.appendChild(s('rect', { x: String(a.x - 42), y: '132', width: '84', height: '48', fill: 'transparent' }));
    const dot = s('circle', { cx: String(a.x), cy: '152', r: '4.5', fill: a.side === 'policy' ? 'var(--accent-cyan)' : 'var(--accent-amber)' });
    const txt = s('text', { x: String(a.x), y: '176', 'text-anchor': 'middle', fill: 'var(--svg-muted)', 'font-size': '12.5', 'font-weight': '600', 'font-family': 'var(--font-num)' });
    txt.textContent = a.label;
    g.append(dot, txt);
    g.addEventListener('click', () => store.setState({ p03Anchor: store.getState().p03Anchor === a.key ? 'overview' : a.key }));
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        store.setState({ p03Anchor: store.getState().p03Anchor === a.key ? 'overview' : a.key });
      }
    });
    svg.appendChild(g);
    axisNodes.set(a.key, { dot, txt, x: a.x });
  });

  chartWrap.appendChild(svg);
  body.appendChild(chartWrap);
  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const key = state.p03Anchor;
    const isOverview = key === 'overview';
    resetHint.style.visibility = isOverview ? 'hidden' : 'visible';
    probe.style.opacity = isOverview ? '0' : '0.85';
    const target = axisNodes.get(key);
    if (target) probe.setAttribute('transform', `translate(${target.x},0)`);

    axisNodes.forEach(({ dot, txt }, k) => {
      dot.setAttribute('r', k === key ? '6.5' : '4.5');
      txt.setAttribute('fill', k === key ? 'var(--svg-ink)' : 'var(--svg-muted)');
    });

    bulletEls.forEach(({ el, anchor }) => {
      el.classList.toggle('is-dim', !isOverview && anchor !== key);
      el.classList.toggle('is-lit', !isOverview && anchor === key);
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p03Anchor !== prev.p03Anchor) sync(next);
  });
}

/* ==========================================================================
   P04 · 11-Community Ring Morph + Receded/Upgraded 5-Dim Ledger
   ========================================================================== */
export function mountP04(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const grid = h('div', { className: 'p04-grid fx-reveal', style: '--stagger:1' });

  // Left 38% ring evolution instrument
  const ringSide = h('div', { className: 'p04-ring-side' });
  const svg = s('svg', { class: 'p04-svg', viewBox: '0 0 320 260', role: 'img', 'aria-label': '东栅11个社区由暑期弧聚拢升级为全年常态阵地' });
  svg.appendChild(s('circle', { cx: '160', cy: '130', r: '96', fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-dasharray': '3 5' }));

  const arcCircle = s('circle', {
    cx: '160', cy: '130', r: '96', fill: 'none',
    stroke: 'var(--accent-amber)', 'stroke-width': '3.5', 'stroke-linecap': 'round',
    'stroke-dasharray': '603.19', 'stroke-dashoffset': '502',
    transform: 'rotate(-90 160 130)',
  });
  svg.appendChild(arcCircle);

  const hubCircle = s('circle', { cx: '160', cy: '130', r: '44', fill: 'var(--svg-surface)', stroke: 'var(--accent-amber)', 'stroke-width': '1.6' });
  const hubTitle = s('text', { x: '160', y: '126', 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '14', 'font-weight': '700' });
  hubTitle.textContent = '禾苗之夏';
  const hubSub = s('text', { x: '160', y: '145', 'text-anchor': 'middle', fill: 'var(--svg-muted)', 'font-size': '11.5' });
  hubSub.textContent = '暑期集中';

  const nodes = [];
  for (let i = 0; i < 11; i++) {
    const startAng = -Math.PI * 0.78 + (i / 10) * Math.PI * 0.58;
    const endAng = (i / 11) * Math.PI * 2 - Math.PI / 2;
    const sx = 160 + Math.cos(startAng) * 112;
    const sy = 130 + Math.sin(startAng) * 102;
    const ex = 160 + Math.cos(endAng) * 96;
    const ey = 130 + Math.sin(endAng) * 96;
    const line = s('line', { x1: '160', y1: '130', x2: sx.toFixed(1), y2: sy.toFixed(1), stroke: 'var(--svg-stroke)', 'stroke-width': '1' });
    const dot = s('circle', { cx: sx.toFixed(1), cy: sy.toFixed(1), r: '6', fill: i % 3 === 0 ? 'var(--accent-amber)' : 'var(--accent-cyan)' });
    svg.append(line, dot);
    nodes.push({ sx, sy, ex, ey, line, dot });
  }
  svg.append(hubCircle, hubTitle, hubSub);
  ringSide.appendChild(svg);

  // Two-state segmented switch + continuous slider
  const btnSummer = h('button', { type: 'button', className: 'seg-btn', text: '暑期弧', onClick: () => animateTo(0) });
  const btnYear = h('button', { type: 'button', className: 'seg-btn', text: '全年阵地', onClick: () => animateTo(100) });
  const slider = h('input', {
    type: 'range', className: 'clean-range', min: '0', max: '100', value: '0',
    'aria-label': '品牌升级演进进度',
    onInput: (e) => { cancelAnimationFrame(morphRaf); store.setState({ p04Progress: Number(e.target.value) }); },
  });
  const pctEl = h('span', { className: 'p04-pct', text: '0%' });

  let morphRaf = null;
  function animateTo(target) {
    cancelAnimationFrame(morphRaf);
    if (store.getState().reducedMotion) {
      store.setState({ p04Progress: target });
      return;
    }
    const from = store.getState().p04Progress;
    const start = performance.now();
    function tick(ts) {
      const p = Math.min(1, (ts - start) / 460);
      const eased = 1 - Math.pow(1 - p, 3);
      store.setState({ p04Progress: Math.round(from + (target - from) * eased) });
      if (p < 1) morphRaf = requestAnimationFrame(tick);
    }
    morphRaf = requestAnimationFrame(tick);
  }

  ringSide.appendChild(h('div', { className: 'p04-controls' }, [
    h('div', { className: 'seg-group' }, [btnSummer, btnYear]),
    h('div', { className: 'p04-scrub-line' }, [slider, pctEl]),
  ]));

  // Right 62% receded/upgraded ledger
  const ledger = h('div', { className: 'p04-ledger' }, [
    h('div', { className: 'p04-thead' }, [
      h('span', { text: b.headers[0] }),
      h('span', { text: b.headers[1] }),
      h('span', { text: b.headers[2] }),
    ]),
  ]);

  const rowEls = b.rows.map((r) => {
    const row = h('div', { className: 'p04-row' }, [
      h('span', { className: 'p04-dim', text: r.dim }),
      h('span', { className: 'p04-old', text: r.oldVal }),
      h('span', { className: 'p04-new' }, [renderTextWithArea(r.newVal)]),
    ]);
    ledger.appendChild(row);
    return row;
  });

  grid.append(ringSide, ledger);
  body.appendChild(grid);
  inner.appendChild(body);
  const foot = makeFooter(ch);
  if (foot) inner.appendChild(foot);
  sec.appendChild(inner);

  function sync(state) {
    const p = state.p04Progress;
    const t = p / 100;
    slider.value = String(p);
    pctEl.textContent = `${p}%`;
    btnSummer.setAttribute('data-active', String(p < 50));
    btnYear.setAttribute('data-active', String(p >= 50));

    arcCircle.setAttribute('stroke-dashoffset', (603.19 * (1 - (0.16 + 0.84 * t))).toFixed(1));
    arcCircle.setAttribute('stroke', t >= 0.5 ? 'var(--accent-cyan)' : 'var(--accent-amber)');
    hubCircle.setAttribute('stroke', t >= 0.5 ? 'var(--accent-cyan)' : 'var(--accent-amber)');
    hubTitle.textContent = t >= 0.5 ? '禾苗智创' : '禾苗之夏';
    hubSub.textContent = t >= 0.8 ? '全年常态阵地' : t >= 0.35 ? '阵地化升级' : '暑期集中';

    nodes.forEach((n) => {
      const cx = n.sx + (n.ex - n.sx) * t;
      const cy = n.sy + (n.ey - n.sy) * t;
      n.dot.setAttribute('cx', cx.toFixed(1));
      n.dot.setAttribute('cy', cy.toFixed(1));
      n.line.setAttribute('x2', cx.toFixed(1));
      n.line.setAttribute('y2', cy.toFixed(1));
    });

    rowEls.forEach((el, i) => {
      el.classList.toggle('is-upgraded', p >= (i + 1) * 18);
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p04Progress !== prev.p04Progress) sync(next);
  });
}

/* ==========================================================================
   P05 · Pure-Vector 2.5D Blueprint (2A·2B) + Interactive Area Ruler Selector
   ========================================================================== */
function makeIsoBox(x, y, w, d, hPx, isAmber, label, areaText, zoneId, explodeY) {
  const ux = 0.866;
  const uy = 0.44;
  const vx = -0.866;
  const vy = 0.44;
  const ox = 340;
  const oy = 104;

  const pt = (u, v, z = 0) => [
    (ox + u * ux + v * vx).toFixed(1),
    (oy + u * uy + v * vy - z).toFixed(1),
  ];

  const p0 = pt(x, y, hPx);
  const p1 = pt(x + w, y, hPx);
  const p2 = pt(x + w, y + d, hPx);
  const p3 = pt(x, y + d, hPx);
  const b1 = pt(x + w, y, 0);
  const b2 = pt(x + w, y + d, 0);
  const b3 = pt(x, y + d, 0);
  const cx = Number((ox + (x + w / 2) * ux + (y + d / 2) * vx).toFixed(1));
  const cy = Number((oy + (x + w / 2) * uy + (y + d / 2) * vy - hPx).toFixed(1));

  const g = s('g', {
    class: 'iso-zone',
    role: 'button',
    tabindex: '0',
    'aria-label': `${label} ${areaText}`,
  });

  const topFill = isAmber ? 'var(--accent-amber-soft)' : 'var(--accent-cyan-soft)';
  const stroke = isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  const sideL = s('polygon', { points: `${p3.join(',')} ${p2.join(',')} ${b2.join(',')} ${b3.join(',')}`, fill: 'var(--svg-surface-receded)', stroke, 'stroke-width': '1', 'stroke-opacity': '0.65' });
  const sideR = s('polygon', { points: `${p1.join(',')} ${p2.join(',')} ${b2.join(',')} ${b1.join(',')}`, fill: 'var(--svg-surface)', stroke, 'stroke-width': '1', 'stroke-opacity': '0.75' });
  const roof = s('polygon', { points: `${p0.join(',')} ${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`, fill: topFill, stroke, 'stroke-width': '1.6' });

  const t1 = s('text', { x: String(cx), y: String(cy - 3), 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '13', 'font-weight': '700' });
  t1.textContent = label;
  const t2 = s('text', { x: String(cx), y: String(cy + 13), 'text-anchor': 'middle', fill: isAmber ? 'var(--accent-amber-text)' : 'var(--accent-cyan-text)', 'font-size': '11.5', 'font-weight': '600', 'font-family': 'var(--font-num)' });
  t2.textContent = areaText;

  g.append(sideL, sideR, roof, t1, t2);
  return { g, roof, center: [cx, cy], explodeY };
}

export function mountP05(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  // Single-row compact segmented toolbar
  const layerGroup = h('div', { className: 'seg-group', role: 'group', 'aria-label': '三层动线筛选' });
  const layerBtns = new Map();
  inter.layers.forEach((l) => {
    const btn = h('button', { type: 'button', className: 'seg-btn', text: l.label, onClick: () => store.setState({ p05Layer: l.id }) });
    layerGroup.appendChild(btn);
    layerBtns.set(l.id, btn);
  });

  const trackGroup = h('div', { className: 'seg-group', role: 'group', 'aria-label': '双轨模拟' });
  const trackBtns = new Map();
  inter.tracks.forEach((tm) => {
    const btn = h('button', { type: 'button', className: tm.id === 'excel' ? 'seg-btn seg-btn--amber' : 'seg-btn', text: tm.label, onClick: () => store.setState({ p05Track: tm.id }) });
    trackGroup.appendChild(btn);
    trackBtns.set(tm.id, btn);
  });

  const explodeBtn = h('button', {
    type: 'button',
    className: 'btn-ghost',
    text: '立体拆解',
    onClick: () => store.setState({ p05Exploded: !store.getState().p05Exploded }),
  });

  body.appendChild(h('div', { className: 'p05-toolbar fx-reveal', style: '--stagger:1' }, [
    layerGroup,
    h('div', { className: 'p05-toolbar-right' }, [trackGroup, explodeBtn]),
  ]));

  // Main 2-column grid
  const grid = h('div', { className: 'p05-grid fx-reveal', style: '--stagger:2' });

  // Left: Pure-vector theme-adaptive 2.5D blueprint
  const bp = h('div', { className: 'p05-blueprint' });
  bp.appendChild(h('div', { className: 'p05-blueprint-meta' }, [
    h('span', {}, ['50m × 20m = ', areaSpan('1000')]),
    h('span', { className: 'p05-legend' }, [
      h('span', {}, [h('i', { style: 'background:var(--accent-cyan)' }), '沃土计划']),
      h('span', {}, [h('i', { style: 'background:var(--accent-amber)' }), '脱颖计划']),
    ]),
  ]));

  const svg = s('svg', { class: 'p05-svg iso-svg', viewBox: '0 0 680 412', role: 'img', 'aria-label': '1000平方米六大功能区2.5D等轴测建筑蓝图' });
  svg.appendChild(s('polygon', { points: '340,98 622,242 340,384 58,240', fill: 'var(--svg-surface-receded)', stroke: 'var(--svg-stroke)', 'stroke-width': '1' }));

  const zoneSpecs = [
    { id: 0, x: 10, y: 10, w: 92, d: 86, h: 24, amber: false, label: '① 展厅', area: '150㎡', explode: 52 },
    { id: 1, x: 112, y: 10, w: 120, d: 106, h: 36, amber: false, label: '② 2A·2B', area: '250㎡', explode: 34 },
    { id: 2, x: 10, y: 106, w: 108, d: 112, h: 30, amber: false, label: '③ 创客工坊', area: '200㎡', explode: 20 },
    { id: 3, x: 128, y: 126, w: 104, d: 92, h: 42, amber: true, label: '④ 孵化竞赛', area: '150㎡', explode: 10 },
    { id: 4, x: 242, y: 10, w: 68, d: 112, h: 20, amber: false, label: '⑤ 家长区', area: '150㎡', explode: 40 },
    { id: 5, x: 242, y: 132, w: 68, d: 86, h: 18, amber: false, label: '⑥ 教研区', area: '100㎡', explode: 4 },
  ];

  const zoneNodes = new Map();
  const centers = {};
  [0, 1, 2, 4, 3, 5].forEach((zid) => {
    const sp = zoneSpecs[zid];
    const obj = makeIsoBox(sp.x, sp.y, sp.w, sp.d, sp.h, sp.amber, sp.label, sp.area, sp.id, sp.explode);
    obj.g.addEventListener('click', () => store.setState({ p05Zone: sp.id }));
    obj.g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        store.setState({ p05Zone: sp.id });
      }
    });
    svg.appendChild(obj.g);
    zoneNodes.set(sp.id, obj);
    centers[sp.id] = obj.center;
  });

  const fertileD = `M${centers[0][0]},${centers[0][1] - 24} Q${centers[1][0]},${centers[0][1] - 78} ${centers[4][0] + 10},${centers[4][1] - 20} Q${centers[5][0] - 8},${centers[5][1] + 46} ${centers[2][0] - 16},${centers[2][1] + 22}`;
  const excelD = `M${centers[1][0] - 10},${centers[1][1] - 22} Q${(centers[1][0] + centers[2][0]) / 2 - 20},${centers[2][1] - 54} ${centers[2][0] - 8},${centers[2][1] - 20} Q${centers[3][0] - 22},${centers[3][1] - 56} ${centers[3][0] + 4},${centers[3][1] - 22}`;

  const routeF = s('path', { class: 'iso-route', d: fertileD, fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '1.8', 'stroke-dasharray': '5 5', 'stroke-linecap': 'round' });
  const routeE = s('path', { class: 'iso-route', d: excelD, fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '1.8', 'stroke-dasharray': '5 5', 'stroke-linecap': 'round' });
  svg.append(routeF, routeE);
  bp.appendChild(svg);

  // Right: Interactive 100% Proportional Area Ruler (Desktop) + 2x3 Grid (Mobile)
  const panel = h('div', { className: 'p05-panel' });
  panel.appendChild(h('div', { className: 'p05-ruler-label' }, [
    h('span', { className: 'p05-ruler-label__desk', text: '点击比例标尺切换分区' }),
    h('span', { className: 'p05-ruler-label__mob', text: '点击分区查看详情' }),
    h('span', {}, ['合计 ', areaSpan('1000')]),
  ]));

  const ruler = h('div', { className: 'p05-ruler', role: 'group', 'aria-label': '100% 面积比例选择器' });
  const mobGrid = h('div', { className: 'p05-mob-grid', role: 'group', 'aria-label': '六大功能分区选择' });
  const rulerBtns = new Map();
  const mobBtns = new Map();

  b.zones.forEach((z) => {
    const rb = h('button', {
      type: 'button',
      className: 'p05-ruler-seg',
      style: `flex:${z.pct} 1 0`,
      dataset: { tone: z.tone, active: String(z.id === 0) },
      title: `${z.numBadge} ${z.name} (${z.area}㎡)`,
      onClick: () => store.setState({ p05Zone: z.id }),
    }, [
      h('span', { text: z.numBadge }),
      h('span', { text: `${z.pct}%` }),
    ]);
    ruler.appendChild(rb);
    rulerBtns.set(z.id, rb);

    const mb = h('button', {
      type: 'button',
      className: 'p05-mob-btn',
      dataset: { active: String(z.id === 0) },
      onClick: () => store.setState({ p05Zone: z.id }),
    }, [
      h('span', { text: `${z.numBadge} ${z.shortName}` }),
      areaSpan(z.area),
    ]);
    mobGrid.appendChild(mb);
    mobBtns.set(z.id, mb);
  });

  const detTitle = h('h3', { className: 'p05-detail__title' });
  const detArea = h('span', { className: 'p05-detail__area' });
  const detDesc = h('p', { className: 'p05-detail__desc' });
  const detStage = h('span', { className: 'meta-tag' });
  const detTrack = h('span', { className: 'meta-tag meta-tag--neutral' });
  const detLayer = h('span', { className: 'meta-tag meta-tag--neutral' });

  const detail = h('div', { className: 'p05-detail' }, [
    h('div', { className: 'p05-detail__head' }, [detTitle, detArea]),
    detDesc,
    h('div', { className: 'p05-detail__meta' }, [detStage, detLayer, detTrack]),
  ]);

  panel.append(ruler, mobGrid, detail);
  grid.append(bp, panel);
  body.appendChild(grid);

  body.appendChild(h('div', { className: 'p05-logics fx-reveal', style: '--stagger:3' },
    b.logics.map((l) => h('div', { dataset: { tone: l.tone } }, [
      h('strong', { text: `${l.label}：` }),
      h('span', { text: l.text }),
    ]))
  ));

  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const z = b.zones[state.p05Zone] || b.zones[0];
    detTitle.textContent = `${z.numBadge} ${z.name}`;
    detArea.textContent = '';
    detArea.append(areaSpan(z.area), h('span', { style: 'font-size:13px;color:var(--ink-muted);margin-left:6px', text: `（${z.pct}%）` }));
    detDesc.textContent = z.desc;
    detStage.textContent = z.stage;
    detStage.className = z.tone === 'amber' ? 'meta-tag meta-tag--amber' : z.tone === 'neutral' ? 'meta-tag meta-tag--neutral' : 'meta-tag';
    detLayer.textContent = `动线：${z.layerLabel}`;
    detTrack.textContent = z.trackLabel;

    layerBtns.forEach((btn, id) => btn.setAttribute('data-active', String(state.p05Layer === id)));
    trackBtns.forEach((btn, id) => btn.setAttribute('data-active', String(state.p05Track === id)));
    explodeBtn.setAttribute('aria-pressed', String(state.p05Exploded));
    explodeBtn.setAttribute('data-active', String(state.p05Exploded));

    rulerBtns.forEach((btn, id) => btn.setAttribute('data-active', String(id === state.p05Zone)));
    mobBtns.forEach((btn, id) => btn.setAttribute('data-active', String(id === state.p05Zone)));

    routeF.classList.toggle('is-dim', state.p05Track === 'excel');
    routeE.classList.toggle('is-dim', state.p05Track === 'fertile');

    zoneNodes.forEach(({ g, roof, explodeY }, id) => {
      const match = state.p05Layer === 'all' || b.zones[id].layer === state.p05Layer;
      g.classList.toggle('is-dim', !match);
      const isSel = id === state.p05Zone;
      roof.setAttribute('stroke-width', isSel ? '2.4' : '1.4');
      const lift = (state.p05Exploded ? explodeY : 0) + (isSel ? 12 : 0);
      g.style.transform = `translate3d(0, -${lift}px, 0)`;
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (
      next.p05Zone !== prev.p05Zone ||
      next.p05Layer !== prev.p05Layer ||
      next.p05Track !== prev.p05Track ||
      next.p05Exploded !== prev.p05Exploded
    ) {
      sync(next);
    }
  });
}
