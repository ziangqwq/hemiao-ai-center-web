/**
 * scenes-a.js — V3.0 Luminous Interactive Scenes P01–P05
 * P01: Floating Illuminated Architectural Lightbox + Radar Hotspots
 * P02: Tri-Force Glowing Energy Conduit Reactor
 * P03: 2026–2030 Dual-Wave Convergence Laser Scrubber
 * P04: 11-Community Constellation Morph Stage
 * P05: 1000㎡ 2.5D Floating Holographic Architectural Digital Twin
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

function makeHeader(ch, stagger = 0) {
  return h('header', { className: 'scene-header fx-reveal', style: `--stagger:${stagger}` }, [
    h('p', { className: 'scene-kicker', text: ch.kicker }),
    h('h2', { className: 'scene-title', text: ch.title }),
    ch.subtitle ? h('p', { className: 'scene-subtitle', text: ch.subtitle }) : null,
  ]);
}

function makeFooter(ch, stagger = 5) {
  if (!ch.footerNote) return null;
  return h('footer', {
    className: 'scene-footer fx-reveal',
    style: `--stagger:${stagger}`,
    dataset: { tone: ch.footerNote.tone === 'orange' ? 'amber' : 'cyan' },
  }, [
    h('span', { className: 'scene-footer__label', text: ch.footerNote.label }),
    h('span', { text: ch.footerNote.body }),
  ]);
}

/* ==========================================================================
   P01 · Cover — Floating Illuminated Architectural Lightbox
   ========================================================================== */
const HOTSPOT_TO_ZONE = { exhibit: 0, learn: 1, make: 2, share: 4 };

export function mountP01(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  const grid = h('div', { className: 'p01-grid' });

  // Left editorial column
  const left = h('div', { className: 'p01-left' }, [
    h('div', { className: 'p01-mark fx-reveal', style: '--stagger:0' }, [
      h('span', { className: 'brand-dots', 'aria-hidden': 'true' }, [
        h('span', { className: 'brand-dot brand-dot--cyan' }),
        h('span', { className: 'brand-dot brand-dot--amber' }),
      ]),
      h('span', { text: b.markLabel }),
    ]),
    h('p', { className: 'p01-context fx-reveal', style: '--stagger:1', text: b.contextLine }),
    h('h1', { className: 'p01-title fx-reveal', style: '--stagger:2' }, b.titleLines.map((line, i) => {
      const cls = ['p01-title-line'];
      if (line.startsWith('“')) cls.push('p01-title-line--quote', 'grad-text');
      return h('span', { className: cls.join(' '), text: line });
    })),
    h('div', { className: 'p01-rule fx-reveal', style: '--stagger:3', 'aria-hidden': 'true' }, [
      h('span', { className: 'p01-rule__c' }),
      h('span', { className: 'p01-rule__a' }),
    ]),
    h('p', { className: 'p01-subtitle fx-reveal', style: '--stagger:3' },
      b.subtitleLines.map((line) => h('span', { text: line }))
    ),
    h('div', { className: 'p01-actions fx-reveal', style: '--stagger:4' }, [
      h('button', {
        type: 'button',
        className: 'lux-btn lux-btn--primary',
        dataset: { magnetic: '' },
        text: ch.interactive.ctaLabel,
        onClick: () => store.setState({ activeChapter: 'p05' }),
      }),
      h('button', {
        type: 'button',
        className: 'lux-btn',
        dataset: { magnetic: '' },
        text: '开始探索路演 ▶',
        onClick: () => store.setState({ activeChapter: 'p02' }),
      }),
    ]),
    h('div', { className: 'p01-meta fx-reveal', style: '--stagger:5' }, [
      h('p', { className: 'p01-operator', text: b.operatorLabel }),
      h('p', { className: 'p01-tagline', text: b.metaLine }),
    ]),
  ]);

  // Right floating illuminated architectural lightbox
  const right = h('div', { className: 'p01-right fx-reveal', style: '--stagger:2' });
  const lightbox = h('div', { className: 'p01-lightbox', dataset: { tilt: '5' } });
  const lbInner = h('div', { className: 'p01-lightbox__inner' }, [
    h('img', {
      className: 'p01-img',
      src: b.imgSrc,
      alt: '“禾苗智创”青少年AI成长中心空间剖面插画',
      loading: 'eager',
    }),
    h('div', { className: 'p01-lightbox__sweep', 'aria-hidden': 'true' }),
  ]);

  const pinEls = new Map();
  b.hotspots.forEach((hs, idx) => {
    const pin = h('button', {
      type: 'button',
      className: 'p01-pin',
      style: `left:${hs.xPct}%;top:${hs.yPct}%`,
      dataset: { hotspot: hs.id, active: String(idx === 0) },
      'aria-label': `预览${hs.title}`,
      onMouseenter: () => store.setState({ p01Hotspot: hs.id }),
      onClick: () => store.setState({ p01Hotspot: hs.id }),
    }, [
      h('span', { className: 'p01-pin__num', text: String(idx + 1) }),
      h('span', { text: hs.tag }),
    ]);
    lbInner.appendChild(pin);
    pinEls.set(hs.id, pin);
  });

  lightbox.appendChild(lbInner);

  // Dynamic glass preview bar below lightbox
  const previewTitle = h('span', { text: b.hotspots[0].title });
  const previewBadge = h('span', { className: 'tag-badge', text: `01 · ${b.hotspots[0].tag}` });
  const previewDesc = h('p', { className: 'p01-preview__desc', text: b.hotspots[0].desc });
  const previewJump = h('button', {
    type: 'button',
    className: 'lux-pill',
    text: '前往沙盘 →',
    onClick: () => {
      const hsId = store.getState().p01Hotspot;
      store.setState({ p05Zone: HOTSPOT_TO_ZONE[hsId] ?? 0, activeChapter: 'p05' });
    },
  });

  const previewCard = h('div', { className: 'glow-card p01-preview' }, [
    h('div', { className: 'p01-preview__text' }, [
      h('div', { className: 'p01-preview__head' }, [previewBadge, previewTitle]),
      previewDesc,
    ]),
    h('div', { className: 'p01-preview__chips' }, [previewJump]),
  ]);

  right.append(lightbox, previewCard);
  grid.append(left, right);
  inner.appendChild(grid);
  sec.appendChild(inner);

  function sync(state) {
    const hs = b.hotspots.find((item) => item.id === state.p01Hotspot) || b.hotspots[0];
    const idx = b.hotspots.indexOf(hs);
    pinEls.forEach((pin, id) => pin.setAttribute('data-active', String(id === hs.id)));
    previewBadge.textContent = `0${idx + 1} · ${hs.tag}`;
    previewTitle.textContent = hs.title;
    previewDesc.textContent = hs.desc;
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p01Hotspot !== prev.p01Hotspot) sync(next);
  });
}

/* ==========================================================================
   P02 · Tri-Force Glowing Energy Conduit Reactor
   ========================================================================== */
export function mountP02(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });

  // Hero statement
  const hero = h('p', { className: 'p02-hero fx-reveal', style: '--stagger:1' });
  b.heroSegments.forEach((seg) => {
    const span = h('span', { text: seg.text });
    if (seg.tone === 'cyan') span.className = 'hl-cyan';
    else if (seg.tone === 'deepTeal') span.className = 'hl-teal';
    else if (seg.tone === 'orange') span.className = 'hl-amber';
    hero.appendChild(span);
    if (seg.lineBreak) hero.appendChild(h('br'));
  });
  body.appendChild(hero);

  // Energy conduit SVG
  const stageCard = h('div', { className: 'glow-card p02-stage-card fx-reveal', style: '--stagger:2' });
  const statusTag = h('span', { className: 'tag-badge', text: '三力合流 · 全景' });
  const resetBtn = h('button', {
    type: 'button',
    className: 'lux-pill',
    text: '恢复全景',
    onClick: () => store.setState({ p02Focus: 'all' }),
  });

  stageCard.appendChild(h('div', { className: 'p02-stage-top' }, [statusTag, resetBtn]));

  const svg = s('svg', { class: 'p02-svg', viewBox: '0 0 1000 230', role: 'img', 'aria-label': '国家要求、街道品牌、学校需求汇聚至1000㎡实体空间能量图' });
  const defs = s('defs', {}, [
    s('linearGradient', { id: 'p02g1', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
      s('stop', { offset: '0%', 'stop-color': '#2EE6D6' }),
      s('stop', { offset: '100%', 'stop-color': '#0EA5A4' }),
    ]),
    s('linearGradient', { id: 'p02g2', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
      s('stop', { offset: '0%', 'stop-color': '#34D399' }),
      s('stop', { offset: '100%', 'stop-color': '#14B8A6' }),
    ]),
    s('linearGradient', { id: 'p02g3', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
      s('stop', { offset: '0%', 'stop-color': '#FF8C42' }),
      s('stop', { offset: '100%', 'stop-color': '#FFB067' }),
    ]),
    s('radialGradient', { id: 'p02core', cx: '50%', cy: '50%', r: '50%' }, [
      s('stop', { offset: '0%', 'stop-color': 'rgba(46,230,214,0.45)' }),
      s('stop', { offset: '65%', 'stop-color': 'rgba(14,165,164,0.12)' }),
      s('stop', { offset: '100%', 'stop-color': 'rgba(14,165,164,0)' }),
    ]),
  ]);
  svg.appendChild(defs);

  const conduits = [
    { id: 'nation', label: '国家要求', sub: '2030 普及刚需', y: 42, color: '#2EE6D6', grad: 'url(#p02g1)', d: 'M190,42 C420,42 540,104 756,112', dur: '2.5s' },
    { id: 'street', label: '街道品牌', sub: '禾苗之夏升级', y: 115, color: '#34D399', grad: 'url(#p02g2)', d: 'M190,115 C420,115 560,115 756,115', dur: '2.2s' },
    { id: 'student', label: '学校需求', sub: '动手场景与出口', y: 188, color: '#FF8C42', grad: 'url(#p02g3)', d: 'M190,188 C420,188 540,126 756,118', dur: '2.7s' },
  ];

  const beamGroups = new Map();
  conduits.forEach((c) => {
    const g = s('g', { class: 'p02-beam', dataset: { id: c.id } });
    // Base faint track
    g.appendChild(s('path', { d: c.d, fill: 'none', stroke: c.color, 'stroke-opacity': '0.18', 'stroke-width': '10', 'stroke-linecap': 'round' }));
    // Glowing core line
    g.appendChild(s('path', { d: c.d, fill: 'none', stroke: c.grad, 'stroke-width': '3', 'stroke-linecap': 'round' }));
    // Animated light beads
    [0, 0.34, 0.68].forEach((beginFrac) => {
      const bead = s('circle', { r: '5', fill: c.color });
      bead.appendChild(s('animateMotion', {
        dur: c.dur,
        repeatCount: 'indefinite',
        begin: `${(beginFrac * parseFloat(c.dur)).toFixed(2)}s`,
        path: c.d,
      }));
      g.appendChild(bead);
    });
    // Left emitter node
    g.appendChild(s('circle', { cx: '190', cy: String(c.y), r: '9', fill: c.color, 'fill-opacity': '0.24', stroke: c.color, 'stroke-width': '2' }));
    g.appendChild(s('circle', { cx: '190', cy: String(c.y), r: '3.5', fill: '#FFFFFF' }));
    const labelT = s('text', { x: '168', y: String(c.y - 3), 'text-anchor': 'end', fill: 'var(--svg-ink)', 'font-size': '15', 'font-weight': '800' });
    labelT.textContent = c.label;
    const subT = s('text', { x: '168', y: String(c.y + 15), 'text-anchor': 'end', fill: 'var(--svg-muted)', 'font-size': '11.5' });
    subT.textContent = c.sub;
    g.append(labelT, subT);
    svg.appendChild(g);
    beamGroups.set(c.id, g);
  });

  // Right central reactor core (1000㎡)
  const core = s('g');
  core.appendChild(s('circle', { cx: '830', cy: '115', r: '96', fill: 'url(#p02core)' }));
  const r1 = s('circle', { class: 'p02-orbit-spin', cx: '830', cy: '115', r: '78', fill: 'none', stroke: '#2EE6D6', 'stroke-opacity': '0.45', 'stroke-width': '1.5', 'stroke-dasharray': '12 8 3 8' });
  const r2 = s('circle', { class: 'p02-orbit-rev', cx: '830', cy: '115', r: '62', fill: 'none', stroke: '#FF8C42', 'stroke-opacity': '0.48', 'stroke-width': '1.5', 'stroke-dasharray': '6 10' });
  const r3 = s('circle', { cx: '830', cy: '115', r: '50', fill: 'var(--svg-surface)', stroke: '#2EE6D6', 'stroke-width': '2.5' });
  const coreNum = s('text', { x: '830', y: '112', 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '22', 'font-weight': '800', 'font-family': 'ui-monospace, monospace' });
  coreNum.textContent = '1000㎡';
  const coreSub = s('text', { x: '830', y: '134', 'text-anchor': 'middle', fill: 'var(--accent-cyan-ink)', 'font-size': '12.5', 'font-weight': '700' });
  coreSub.textContent = '社区AI实践阵地';
  core.append(r1, r2, r3, coreNum, coreSub);
  svg.appendChild(core);

  stageCard.appendChild(svg);
  body.appendChild(stageCard);

  // Three pillar cards
  const pillarsWrap = h('div', { className: 'p02-pillars fx-reveal', style: '--stagger:3' });
  const pillarEls = new Map();
  b.pillars.forEach((p) => {
    const card = h('button', {
      type: 'button',
      className: 'glow-card p02-pillar',
      dataset: { tilt: '5', tone: p.tone, active: 'false' },
      onClick: () => store.setState({ p02Focus: store.getState().p02Focus === p.id ? 'all' : p.id }),
    }, [
      h('div', { className: 'p02-pillar__head' }, [
        h('span', { className: 'p02-pillar__title', text: p.label }),
        h('span', { className: p.tone === 'orange' ? 'tag-badge tag-badge--amber' : 'tag-badge', text: p.sub }),
      ]),
      h('p', { className: 'p02-pillar__body', text: p.body }),
      h('span', { className: 'p02-pillar__hint', text: '点击锁定聚光能量束 →' }),
    ]);
    pillarsWrap.appendChild(card);
    pillarEls.set(p.id, card);
  });
  body.appendChild(pillarsWrap);
  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const f = state.p02Focus;
    const lblMap = { all: '三力合流 · 全景', nation: '聚焦 · 对国家', street: '聚焦 · 对街道', student: '聚焦 · 对学生' };
    statusTag.textContent = lblMap[f] || '三力合流 · 全景';
    beamGroups.forEach((g, id) => {
      g.classList.toggle('is-dim', f !== 'all' && f !== id);
      g.classList.toggle('is-hot', f === id);
    });
    pillarEls.forEach((card, id) => {
      card.setAttribute('data-active', String(f === id));
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p02Focus !== prev.p02Focus) sync(next);
  });
}

/* ==========================================================================
   P03 · 2026–2030 Dual-Wave Strategic Window
   ========================================================================== */
const P03_ANCHOR_X = { overview: 320, '2026.04': 110, '2026-2027': 320, '2028': 560, '2030': 890 };

export function mountP03(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });

  // Top dual KPI prisms
  const kpiRow = h('div', { className: 'p03-kpis fx-reveal', style: '--stagger:1' });

  const policyCard = h('article', { className: 'glow-card p03-card', dataset: { side: 'policy', tilt: '4' } }, [
    h('div', { className: 'p03-card__top' }, [
      h('span', { className: 'tag-badge', text: b.policy.badge }),
      h('span', { className: 'p03-kpi tabular', dataset: { countTo: '2030', countFrom: '2020' }, text: b.policy.kpi }),
      h('span', { className: 'p03-kpi-label', text: b.policy.kpiLabel }),
    ]),
    h('ul', { className: 'p03-bullets' }, b.policy.bullets.map((t, i) =>
      h('li', { className: i === 2 ? 'is-key' : '', text: t })
    )),
  ]);

  const signalCard = h('article', { className: 'glow-card glow-card--amber p03-card', dataset: { side: 'signal', tilt: '4' } }, [
    h('div', { className: 'p03-card__top' }, [
      h('span', { className: 'tag-badge tag-badge--amber', text: b.signal.badge }),
      h('span', { className: 'p03-kpi tabular', text: b.signal.kpi }),
      h('span', { className: 'p03-kpi-label', text: b.signal.kpiLabel }),
    ]),
    h('ul', { className: 'p03-bullets' }, b.signal.bullets.map((t, i) =>
      h('li', { className: i === 2 ? 'is-key' : '', text: t })
    )),
  ]);

  kpiRow.append(policyCard, signalCard);
  body.appendChild(kpiRow);

  // Dual-wave convergence chart
  const wavePanel = h('div', { className: 'glow-card p03-wave-panel fx-reveal', style: '--stagger:2' });
  const anchorsWrap = h('div', { className: 'p03-anchors' });
  const anchorBtns = new Map();
  const anchorNames = { overview: '全景对比', '2026.04': '2026.04', '2026-2027': '2026–2027 窗口', '2028': '2028 停招', '2030': '2030 普及' };

  inter.anchors.forEach((key) => {
    const btn = h('button', {
      type: 'button',
      className: key === '2026-2027' || key === '2028' ? 'lux-pill lux-pill--amber' : 'lux-pill',
      dataset: { active: String(key === 'overview') },
      text: anchorNames[key] || key,
      onClick: () => store.setState({ p03Anchor: key }),
    });
    anchorsWrap.appendChild(btn);
    anchorBtns.set(key, btn);
  });

  wavePanel.appendChild(h('div', { className: 'p03-wave-bar' }, [
    h('span', { className: 'tag-badge', text: '2026–2030 双轨战略交汇仪' }),
    anchorsWrap,
  ]));

  const svg = s('svg', { class: 'p03-svg', viewBox: '0 0 960 190', role: 'img', 'aria-label': '国家AI课程刚需与浙江特长生成果可见度双曲线交汇图' });
  svg.appendChild(s('defs', {}, [
    s('linearGradient', { id: 'p03areaC', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': '#2EE6D6', 'stop-opacity': '0.38' }),
      s('stop', { offset: '100%', 'stop-color': '#2EE6D6', 'stop-opacity': '0.02' }),
    ]),
    s('linearGradient', { id: 'p03areaA', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': '#FF8C42', 'stop-opacity': '0.36' }),
      s('stop', { offset: '100%', 'stop-color': '#FF8C42', 'stop-opacity': '0.02' }),
    ]),
  ]));

  // Golden overlap zone (2026–2027)
  svg.appendChild(s('rect', { x: '105', y: '18', width: '320', height: '140', rx: '10', fill: 'rgba(255,140,66,0.09)', stroke: 'rgba(255,140,66,0.38)', 'stroke-dasharray': '5 5' }));
  const winTxt = s('text', { x: '265', y: '36', 'text-anchor': 'middle', fill: 'var(--accent-amber-ink)', 'font-size': '12', 'font-weight': '800' });
  winTxt.textContent = '★ 2026–2027 黄金叠加窗口';
  svg.appendChild(winTxt);

  // Baseline axis
  svg.appendChild(s('line', { x1: '60', y1: '158', x2: '910', y2: '158', stroke: 'var(--svg-stroke)', 'stroke-width': '1.5' }));

  // Cyan rising curve (National AI Curriculum 2026 -> 2030)
  const cyanCurve = 'M60,136 C240,124 440,86 640,56 C760,40 840,34 900,30';
  svg.appendChild(s('path', { d: `${cyanCurve} L900,158 L60,158 Z`, fill: 'url(#p03areaC)' }));
  svg.appendChild(s('path', { d: cyanCurve, fill: 'none', stroke: '#2EE6D6', 'stroke-width': '3.5', 'stroke-linecap': 'round' }));

  // Amber tapering curve (Zhejiang Visibility Window -> 2028 stops)
  const amberCurve = 'M60,52 C200,48 330,54 425,74 C500,92 540,130 570,156 L900,156';
  svg.appendChild(s('path', { d: `${amberCurve} L900,158 L60,158 Z`, fill: 'url(#p03areaA)' }));
  svg.appendChild(s('path', { d: amberCurve, fill: 'none', stroke: '#FF8C42', 'stroke-width': '3.5', 'stroke-linecap': 'round' }));

  // Year ticks
  [
    { x: 110, label: '2026.04', key: '2026.04' },
    { x: 320, label: '2026–2027', key: '2026-2027' },
    { x: 560, label: '2028 停招', key: '2028' },
    { x: 890, label: '2030 普及', key: '2030' },
  ].forEach((tk) => {
    const g = s('g', { style: 'cursor:pointer' });
    g.appendChild(s('circle', { cx: String(tk.x), cy: '158', r: '5', fill: tk.key === '2030' ? '#2EE6D6' : '#FF8C42' }));
    const t = s('text', { x: String(tk.x), y: '179', 'text-anchor': 'middle', fill: 'var(--svg-muted)', 'font-size': '12', 'font-weight': '700' });
    t.textContent = tk.label;
    g.appendChild(t);
    g.addEventListener('click', () => store.setState({ p03Anchor: tk.key }));
    svg.appendChild(g);
  });

  // Animated flowing bead on cyan curve
  const cb = s('circle', { r: '5', fill: '#FFFFFF', stroke: '#2EE6D6', 'stroke-width': '2' });
  cb.appendChild(s('animateMotion', { dur: '4.5s', repeatCount: 'indefinite', path: cyanCurve }));
  svg.appendChild(cb);

  // Moving vertical laser beam
  const laser = s('g', { class: 'p03-laser' });
  laser.appendChild(s('line', { x1: '0', y1: '16', x2: '0', y2: '158', stroke: '#2EE6D6', 'stroke-width': '2', 'stroke-dasharray': '4 3' }));
  laser.appendChild(s('circle', { cx: '0', cy: '16', r: '4.5', fill: '#2EE6D6' }));
  svg.appendChild(laser);

  wavePanel.appendChild(svg);

  const insight = h('div', { className: 'p03-insight', dataset: { side: 'both' } });
  wavePanel.appendChild(insight);
  body.appendChild(wavePanel);
  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const key = state.p03Anchor;
    const info = inter.insights[key] || inter.insights.overview;
    anchorBtns.forEach((btn, k) => btn.setAttribute('data-active', String(k === key)));
    const x = P03_ANCHOR_X[key] ?? 320;
    laser.setAttribute('transform', `translate(${x},0)`);
    laser.style.opacity = key === 'overview' ? '0.45' : '1';
    policyCard.classList.toggle('is-dim', info.side === 'signal');
    signalCard.classList.toggle('is-dim', info.side === 'policy');
    insight.dataset.side = info.side;
    insight.textContent = `【${info.label}】${info.summary}`;
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p03Anchor !== prev.p03Anchor) sync(next);
  });
}

/* ==========================================================================
   P04 · 11-Community Constellation Morph Stage
   ========================================================================== */
export function mountP04(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });
  const layout = h('div', { className: 'p04-layout fx-reveal', style: '--stagger:1' });

  // Left constellation morph stage
  const morphCard = h('div', { className: 'glow-card p04-morph-card' });
  const svg = s('svg', { class: 'p04-svg', viewBox: '0 0 420 290', role: 'img', 'aria-label': '东栅11个社区由禾苗之夏暑期弧聚拢升级为1000㎡禾苗智创全年阵地' });
  svg.appendChild(s('circle', { cx: '210', cy: '145', r: '108', fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-width': '1.5', 'stroke-dasharray': '4 6' }));

  // Year-round orbital arc (grows 60° -> 360°)
  const arcPath = s('circle', {
    cx: '210', cy: '145', r: '108', fill: 'none',
    stroke: '#2EE6D6', 'stroke-width': '6', 'stroke-linecap': 'round',
    'stroke-dasharray': '678.58', 'stroke-dashoffset': '565',
    transform: 'rotate(-90 210 145)',
  });
  svg.appendChild(arcPath);

  // Center core hexagon
  const hubG = s('g');
  const hubHex = s('polygon', {
    points: '210,101 248,123 248,167 210,189 172,167 172,123',
    fill: 'var(--svg-surface)', stroke: '#2EE6D6', 'stroke-width': '2.5',
  });
  const hubLabel = s('text', { x: '210', y: '141', 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '14', 'font-weight': '800' });
  hubLabel.textContent = '禾苗之夏';
  const hubSub = s('text', { x: '210', y: '160', 'text-anchor': 'middle', fill: 'var(--accent-cyan-ink)', 'font-size': '11.5', 'font-weight': '700' });
  hubSub.textContent = '暑期集中';
  hubG.append(hubHex, hubLabel, hubSub);

  // 11 community nodes & tether lines
  const nodes = [];
  for (let i = 0; i < 11; i++) {
    const startAng = -Math.PI * 0.8 + (i / 10) * Math.PI * 0.65;
    const endAng = (i / 11) * Math.PI * 2 - Math.PI / 2;
    const startR = 122 + (i % 3) * 14;
    const endR = 108;
    const sx = 210 + Math.cos(startAng) * startR;
    const sy = 145 + Math.sin(startAng) * startR * 0.92;
    const ex = 210 + Math.cos(endAng) * endR;
    const ey = 145 + Math.sin(endAng) * endR;

    const line = s('line', { x1: '210', y1: '145', x2: String(sx), y2: String(sy), stroke: '#2EE6D6', 'stroke-opacity': '0.35', 'stroke-width': '1.2' });
    const dot = s('circle', { cx: String(sx), cy: String(sy), r: '7', fill: i % 3 === 0 ? '#FF8C42' : '#2EE6D6', stroke: '#061316', 'stroke-width': '1.5' });
    const num = s('text', { x: String(sx), y: String(sy + 3.5), 'text-anchor': 'middle', fill: '#041918', 'font-size': '8.5', 'font-weight': '800' });
    num.textContent = String(i + 1);
    svg.append(line, dot, num);
    nodes.push({ sx, sy, ex, ey, line, dot, num });
  }
  svg.appendChild(hubG);
  morphCard.appendChild(svg);

  // Controls
  const slider = h('input', {
    type: 'range', className: 'lux-range', min: '0', max: '100', value: '0',
    'aria-label': inter.scrubberLabel,
    onInput: (e) => store.setState({ p04Progress: Number(e.target.value) }),
  });
  const pctText = h('span', { className: 'p04-pct tabular', text: '0%' });

  let morphAnim = null;
  const playBtn = h('button', {
    type: 'button',
    className: 'lux-btn lux-btn--primary',
    text: '▶ 演示跃迁',
    onClick: () => {
      cancelAnimationFrame(morphAnim);
      const from = store.getState().p04Progress >= 95 ? 0 : store.getState().p04Progress;
      const to = 100;
      const startTs = performance.now();
      function step(ts) {
        const p = Math.min(1, (ts - startTs) / 1400);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(from + (to - from) * eased);
        store.setState({ p04Progress: val });
        if (p < 1) morphAnim = requestAnimationFrame(step);
      }
      morphAnim = requestAnimationFrame(step);
    },
  });

  const presetBtns = new Map();
  const presetsWrap = h('div', { className: 'p04-presets' }, [playBtn]);
  inter.presets.forEach((pr) => {
    const btn = h('button', {
      type: 'button',
      className: 'lux-pill',
      text: pr.label.split(' · ')[1],
      onClick: () => store.setState({ p04Progress: pr.value }),
    });
    presetsWrap.appendChild(btn);
    presetBtns.set(pr.value, btn);
  });

  morphCard.appendChild(h('div', { className: 'p04-controls' }, [
    h('div', { className: 'p04-scrub-row' }, [slider, pctText]),
    presetsWrap,
  ]));

  // Right 5-dim upgrade matrix
  const tableCard = h('div', { className: 'glow-card p04-table-card' });
  tableCard.appendChild(h('div', { className: 'p04-thead' }, [
    h('span', { text: b.headers[0] }),
    h('span', { text: b.headers[1] }),
    h('span', { text: b.headers[2] }),
  ]));
  const rowEls = b.rows.map((r) => {
    const el = h('div', { className: 'p04-row' }, [
      h('span', { className: 'p04-dim', text: r.dim }),
      h('span', { className: 'p04-old', text: r.oldVal }),
      h('span', { className: 'p04-new' }, [
        h('span', { text: '↗' }),
        h('span', { text: r.newVal }),
      ]),
    ]);
    tableCard.appendChild(el);
    return el;
  });

  layout.append(morphCard, tableCard);
  body.appendChild(layout);
  inner.appendChild(body);
  const foot = makeFooter(ch, 4);
  if (foot) inner.appendChild(foot);
  sec.appendChild(inner);

  function sync(state) {
    const p = state.p04Progress;
    const t = p / 100;
    slider.value = String(p);
    pctText.textContent = `${p}%`;

    // Circumference of r=108 is 678.58
    const dashOffset = 678.58 * (1 - (0.16 + 0.84 * t));
    arcPath.setAttribute('stroke-dashoffset', dashOffset.toFixed(1));
    arcPath.setAttribute('stroke', t > 0.5 ? '#2EE6D6' : '#FF8C42');

    hubLabel.textContent = t >= 0.5 ? '禾苗智创' : '禾苗之夏';
    hubSub.textContent = t >= 0.8 ? '1000㎡ 常态阵地' : t >= 0.35 ? '阵地化升级中' : '暑期集中';
    hubHex.setAttribute('stroke', t >= 0.5 ? '#2EE6D6' : '#FF8C42');

    nodes.forEach((n) => {
      const cx = n.sx + (n.ex - n.sx) * t;
      const cy = n.sy + (n.ey - n.sy) * t;
      n.dot.setAttribute('cx', cx.toFixed(1));
      n.dot.setAttribute('cy', cy.toFixed(1));
      n.num.setAttribute('x', cx.toFixed(1));
      n.num.setAttribute('y', (cy + 3.5).toFixed(1));
      n.line.setAttribute('x2', cx.toFixed(1));
      n.line.setAttribute('y2', cy.toFixed(1));
      n.line.setAttribute('stroke-opacity', (0.15 + 0.55 * t).toFixed(2));
    });

    rowEls.forEach((row, i) => {
      const threshold = (i + 1) * 18;
      row.classList.toggle('is-upgraded', p >= threshold);
    });
    presetBtns.forEach((btn, val) => btn.setAttribute('data-active', String(Math.abs(p - val) < 8)));
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p04Progress !== prev.p04Progress) sync(next);
  });
}

/* ==========================================================================
   P05 · 1000㎡ 2.5D Floating Holographic Architectural Digital Twin
   ========================================================================== */
function makeIsoBox(x, y, w, d, hPx, topFill, sideLeft, sideRight, stroke, label, areaText, zoneId, explodedOffset) {
  // Isometric projection helper (u along +x-right-down, v along -x+y left-down)
  const ux = 0.866;
  const uy = 0.44;
  const vx = -0.866;
  const vy = 0.44;
  const originX = 340;
  const originY = 104;

  const pt = (u, v, z = 0) => [
    (originX + u * ux + v * vx).toFixed(1),
    (originY + u * uy + v * vy - z).toFixed(1),
  ];

  const p0 = pt(x, y, hPx);
  const p1 = pt(x + w, y, hPx);
  const p2 = pt(x + w, y + d, hPx);
  const p3 = pt(x, y + d, hPx);

  const b1 = pt(x + w, y, 0);
  const b2 = pt(x + w, y + d, 0);
  const b3 = pt(x, y + d, 0);

  const cx = (originX + (x + w / 2) * ux + (y + d / 2) * vx).toFixed(1);
  const cy = (originY + (x + w / 2) * uy + (y + d / 2) * vy - hPx).toFixed(1);

  const g = s('g', {
    class: 'iso-zone',
    dataset: { zone: String(zoneId), explode: String(explodedOffset) },
    role: 'button',
    tabindex: '0',
    'aria-label': `${label} ${areaText}`,
  });

  // Left visible side wall
  g.appendChild(s('polygon', { points: `${p3.join(',')} ${p2.join(',')} ${b2.join(',')} ${b3.join(',')}`, fill: sideLeft, stroke, 'stroke-width': '1', 'stroke-opacity': '0.55' }));
  // Right visible side wall
  g.appendChild(s('polygon', { points: `${p1.join(',')} ${p2.join(',')} ${b2.join(',')} ${b1.join(',')}`, fill: sideRight, stroke, 'stroke-width': '1', 'stroke-opacity': '0.55' }));
  // Top glowing roof slab
  g.appendChild(s('polygon', { points: `${p0.join(',')} ${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`, fill: topFill, stroke, 'stroke-width': '1.9' }));

  // Subtle top bevel inner highlight
  const labelG = s('g', { style: 'pointer-events:none' });
  const t1 = s('text', { x: cx, y: String(Number(cy) - 4), 'text-anchor': 'middle', fill: '#F4FFFD', 'font-size': '14', 'font-weight': '800', 'paint-order': 'stroke', stroke: 'rgba(6,19,22,0.82)', 'stroke-width': '3.4' });
  t1.textContent = label;
  const t2 = s('text', { x: cx, y: String(Number(cy) + 14), 'text-anchor': 'middle', fill: '#B6FAF2', 'font-size': '12', 'font-weight': '700', 'font-family': 'ui-monospace, monospace', 'paint-order': 'stroke', stroke: 'rgba(6,19,22,0.82)', 'stroke-width': '3' });
  t2.textContent = areaText;
  labelG.append(t1, t2);
  g.appendChild(labelG);
  return { g, center: [Number(cx), Number(cy)] };
}

export function mountP05(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });

  // Toolbar: layers + dual tracks + exploded 3D switch
  const toolbar = h('div', { className: 'p05-toolbar fx-reveal', style: '--stagger:1' });
  const layerGroup = h('div', { className: 'p05-toolbar-group' }, [h('span', { className: 'p05-toolbar-label', text: '三层动线' })]);
  const layerBtns = new Map();
  inter.layers.forEach((l) => {
    const btn = h('button', {
      type: 'button',
      className: 'lux-pill',
      text: l.label,
      onClick: () => store.setState({ p05Layer: l.id }),
    });
    layerGroup.appendChild(btn);
    layerBtns.set(l.id, btn);
  });

  const trackGroup = h('div', { className: 'p05-toolbar-group' }, [h('span', { className: 'p05-toolbar-label', text: '双轨模拟' })]);
  const trackBtns = new Map();
  inter.trackModes.forEach((tm) => {
    const btn = h('button', {
      type: 'button',
      className: tm.id === 'excel' ? 'lux-pill lux-pill--amber' : 'lux-pill',
      text: tm.label,
      onClick: () => store.setState({ p05Track: tm.id }),
    });
    trackGroup.appendChild(btn);
    trackBtns.set(tm.id, btn);
  });

  const explodeBtn = h('button', {
    type: 'button',
    className: 'lux-pill lux-pill--amber',
    text: '◈ 立体分层拆解',
    onClick: () => store.setState({ p05Exploded: !store.getState().p05Exploded }),
  });
  trackGroup.appendChild(explodeBtn);
  toolbar.append(layerGroup, trackGroup);
  body.appendChild(toolbar);

  // Main 2-column layout
  const layout = h('div', { className: 'p05-layout fx-reveal', style: '--stagger:2' });
  const twinCard = h('div', { className: 'glow-card p05-twin-card' });

  twinCard.appendChild(h('div', { className: 'p05-twin-meta' }, [
    h('span', { text: '建筑比例沙盘：50m × 20m = 1000㎡（点击任意立体空间抬升预览）' }),
    h('span', { className: 'p05-legend' }, [
      h('span', {}, [h('i', { style: 'background:#2EE6D6' }), h('span', { text: '沃土计划 · 普惠科普' })]),
      h('span', {}, [h('i', { style: 'background:#FF8C42' }), h('span', { text: '脱颖计划 · 特长培养' })]),
    ]),
  ]));

  const svg = s('svg', { class: 'p05-svg', viewBox: '0 0 700 416', role: 'img', 'aria-label': '1000㎡ 六大功能区 2.5D 全息轴测建筑沙盘' });
  // Base holographic platform plate aligned exactly around footprint
  svg.appendChild(s('polygon', { points: '340,98 622,242 340,384 58,240', fill: 'var(--svg-surface)', stroke: 'var(--svg-stroke)', 'stroke-width': '1.6' }));
  // Decorative faint grid lines on platform
  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    svg.appendChild(s('line', { x1: String(340 - 282 * t), y1: String(98 + 142 * t), x2: String(622 - 282 * t), y2: String(242 + 142 * t), stroke: 'var(--svg-grid)', 'stroke-width': '1' }));
    svg.appendChild(s('line', { x1: String(340 + 282 * t), y1: String(98 + 144 * t), x2: String(58 + 282 * t), y2: String(240 + 144 * t), stroke: 'var(--svg-grid)', 'stroke-width': '1' }));
  }

  // Exact proportional 300 × 200 footprint split into 6 zones totaling 1000㎡
  // Exploded elevations ordered back-high → front-low so zero labels collide in exploded view
  const zoneSpecs = [
    { id: 0, x: 10, y: 10, w: 92, d: 86, h: 28, top: 'rgba(46,230,214,0.44)', sl: 'rgba(13,148,136,0.62)', sr: 'rgba(10,115,106,0.76)', st: '#5DF0E3', label: '① 展厅', area: '150㎡', explode: 56 },
    { id: 1, x: 112, y: 10, w: 120, d: 106, h: 40, top: 'rgba(20,184,166,0.46)', sl: 'rgba(15,118,110,0.66)', sr: 'rgba(11,88,82,0.80)', st: '#2EE6D6', label: '② 教室×2', area: '250㎡', explode: 36 },
    { id: 2, x: 10, y: 106, w: 108, d: 112, h: 36, top: 'rgba(16,185,129,0.42)', sl: 'rgba(6,115,82,0.66)', sr: 'rgba(5,88,63,0.80)', st: '#34D399', label: '③ 创客工坊', area: '200㎡', explode: 22 },
    { id: 3, x: 128, y: 126, w: 104, d: 92, h: 48, top: 'rgba(255,140,66,0.50)', sl: 'rgba(217,98,31,0.68)', sr: 'rgba(176,72,18,0.82)', st: '#FFB067', label: '④ 孵化竞赛', area: '150㎡', explode: 10 },
    { id: 4, x: 242, y: 10, w: 68, d: 112, h: 24, top: 'rgba(56,189,248,0.40)', sl: 'rgba(14,116,144,0.62)', sr: 'rgba(12,86,110,0.76)', st: '#7DD3FC', label: '⑤ 家长区', area: '150㎡', explode: 42 },
    { id: 5, x: 242, y: 132, w: 68, d: 86, h: 22, top: 'rgba(148,163,184,0.34)', sl: 'rgba(71,85,105,0.60)', sr: 'rgba(51,65,85,0.76)', st: '#CBD5E1', label: '⑥ 教研', area: '100㎡', explode: 4 },
  ];

  // Add subtle route layer UNDER roof labels by creating a dedicated group inserted before top boxes
  const routesLayer = s('g', { style: 'pointer-events:none' });
  svg.appendChild(routesLayer);

  const zoneNodes = new Map();
  const centers = {};
  // Correct back-to-front painter's order (x+y ascending)
  [0, 1, 2, 4, 3, 5].forEach((zid) => {
    const sp = zoneSpecs[zid];
    const { g, center } = makeIsoBox(sp.x, sp.y, sp.w, sp.d, sp.h, sp.top, sp.sl, sp.sr, sp.st, sp.label, sp.area, sp.id, sp.explode);
    g.addEventListener('click', () => store.setState({ p05Zone: sp.id }));
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        store.setState({ p05Zone: sp.id });
      }
    });
    svg.appendChild(g);
    zoneNodes.set(sp.id, { g, spec: sp });
    centers[sp.id] = center;
  });

  // Animated dual-track pathways arcing cleanly above the architectural perimeter (not slicing through text!)
  const fertileD = `M${centers[0][0]},${centers[0][1] - 26} Q${centers[1][0]},${centers[0][1] - 88} ${centers[4][0] + 10},${centers[4][1] - 22} Q${centers[5][0] - 8},${centers[5][1] + 50} ${centers[2][0] - 18},${centers[2][1] + 24}`;
  const excelD = `M${centers[1][0] - 12},${centers[1][1] - 24} Q${(centers[1][0] + centers[2][0]) / 2 - 22},${centers[2][1] - 58} ${centers[2][0] - 8},${centers[2][1] - 22} Q${centers[3][0] - 26},${centers[3][1] - 62} ${centers[3][0] + 6},${centers[3][1] - 26}`;

  const routeF = s('g', { class: 'iso-route' });
  routeF.appendChild(s('path', { d: fertileD, fill: 'none', stroke: '#2EE6D6', 'stroke-opacity': '0.82', 'stroke-width': '2.6', 'stroke-dasharray': '7 6', 'stroke-linecap': 'round' }));
  const bf = s('circle', { r: '5.5', fill: '#2EE6D6', stroke: '#FFFFFF', 'stroke-width': '1.8' });
  bf.appendChild(s('animateMotion', { dur: '4.4s', repeatCount: 'indefinite', path: fertileD }));
  routeF.appendChild(bf);

  const routeE = s('g', { class: 'iso-route' });
  routeE.appendChild(s('path', { d: excelD, fill: 'none', stroke: '#FF8C42', 'stroke-opacity': '0.88', 'stroke-width': '2.6', 'stroke-dasharray': '7 6', 'stroke-linecap': 'round' }));
  const be = s('circle', { r: '5.5', fill: '#FF8C42', stroke: '#FFFFFF', 'stroke-width': '1.8' });
  be.appendChild(s('animateMotion', { dur: '3.6s', repeatCount: 'indefinite', path: excelD }));
  routeE.appendChild(be);

  svg.append(routeF, routeE);
  twinCard.appendChild(svg);

  // Right side zone selector + live detail donut card
  const side = h('div', { className: 'p05-side' });
  const zGrid = h('div', { className: 'p05-zone-grid' });
  const zBtns = new Map();
  b.zones.forEach((z) => {
    const btn = h('button', {
      type: 'button',
      className: 'p05-zone-btn',
      dataset: { tone: z.tone, active: String(z.id === 0) },
      onClick: () => store.setState({ p05Zone: z.id }),
    }, [
      h('span', { className: 'p05-zone-btn__top' }, [
        h('span', { text: z.numBadge }),
        h('span', { className: 'p05-zone-btn__area', text: `${z.area}㎡` }),
      ]),
      h('span', { className: 'p05-zone-btn__name', text: z.name }),
    ]);
    zGrid.appendChild(btn);
    zBtns.set(z.id, btn);
  });

  // Donut gauge SVG
  const donutSvg = s('svg', { class: 'p05-donut', viewBox: '0 0 80 80' });
  donutSvg.appendChild(s('circle', { cx: '40', cy: '40', r: '31', fill: 'none', stroke: 'var(--track-bg)', 'stroke-width': '8' }));
  const donutArc = s('circle', {
    class: 'p05-donut__ring', cx: '40', cy: '40', r: '31', fill: 'none',
    stroke: '#2EE6D6', 'stroke-width': '8', 'stroke-linecap': 'round',
    'stroke-dasharray': '194.78', 'stroke-dashoffset': '165.56',
    transform: 'rotate(-90 40 40)',
  });
  const donutTxt = s('text', { x: '40', y: '44', 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '14', 'font-weight': '800', 'font-family': 'ui-monospace, monospace' });
  donutTxt.textContent = '15%';
  donutSvg.append(donutArc, donutTxt);

  const detStage = h('span', { className: 'tag-badge', text: '' });
  const detTitle = h('h3', { className: 'p05-detail__title', text: '' });
  const detDesc = h('p', { className: 'p05-detail__desc', text: '' });
  const detArea = h('span', { className: 'tag-badge tag-badge--muted', text: '' });

  const detailCard = h('div', { className: 'glow-card p05-detail' }, [
    h('div', { className: 'p05-detail__top' }, [
      donutSvg,
      h('div', { style: 'min-width:0;display:flex;flex-direction:column;gap:5px' }, [
        detTitle,
        h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px' }, [detArea, detStage]),
      ]),
    ]),
    detDesc,
    h('div', { className: 'p05-detail__facts' }, [
      h('div', { className: 'p05-fact' }, [h('strong', { text: '1000㎡' }), h('span', { text: '总规划面积' })]),
      h('div', { className: 'p05-fact' }, [h('strong', { text: '6 大区' }), h('span', { text: '三层动线闭环' })]),
      h('div', { className: 'p05-fact' }, [h('strong', { text: '双轨制' }), h('span', { text: '沃土 + 脱颖' })]),
    ]),
    h('div', { style: 'display:flex;gap:8px;margin-top:auto' }, [
      h('button', { type: 'button', className: 'lux-pill', text: '← 上一区', onClick: () => store.setState({ p05Zone: (store.getState().p05Zone + 5) % 6 }) }),
      h('button', { type: 'button', className: 'lux-pill', text: '下一区 →', onClick: () => store.setState({ p05Zone: (store.getState().p05Zone + 1) % 6 }) }),
    ]),
  ]);

  side.append(zGrid, detailCard);
  layout.append(twinCard, side);
  body.appendChild(layout);

  // Bottom 3-layer logic strip
  body.appendChild(h('div', { className: 'p05-logics fx-reveal', style: '--stagger:3' }, b.logics.map((l) =>
    h('div', { className: 'p05-logic-chip', dataset: { tone: l.tone } }, [
      h('strong', { text: `${l.label}：` }),
      h('span', { text: l.text }),
    ])
  )));

  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const z = b.zones[state.p05Zone] || b.zones[0];
    const pct = Math.round((z.area / b.totalArea) * 100);
    detTitle.textContent = `${z.numBadge} ${z.name}`;
    detArea.textContent = `${z.area}㎡ / 1000㎡`;
    detStage.textContent = z.stage;
    detStage.className = z.tone === 'orange' ? 'tag-badge tag-badge--amber' : 'tag-badge';
    detDesc.textContent = `核心功能：${z.desc}。双轨协同：${state.p05Track === 'fertile' ? b.tracks.fertile.desc : state.p05Track === 'excel' ? b.tracks.excel.desc : '“沃土计划”（普惠科普）与“脱颖计划”（特长培养）双轨并行。'}`;
    donutArc.setAttribute('stroke-dashoffset', (194.78 * (1 - pct / 100)).toFixed(2));
    donutArc.setAttribute('stroke', z.tone === 'orange' ? '#FF8C42' : '#2EE6D6');
    donutTxt.textContent = `${pct}%`;

    layerBtns.forEach((btn, id) => btn.setAttribute('data-active', String(state.p05Layer === id)));
    trackBtns.forEach((btn, id) => btn.setAttribute('data-active', String(state.p05Track === id)));
    explodeBtn.setAttribute('aria-pressed', String(state.p05Exploded));
    explodeBtn.setAttribute('data-active', String(state.p05Exploded));

    routeF.classList.toggle('is-dim', state.p05Track === 'excel');
    routeE.classList.toggle('is-dim', state.p05Track === 'fertile');

    zBtns.forEach((btn, id) => btn.setAttribute('data-active', String(id === state.p05Zone)));
    zoneNodes.forEach(({ g, spec }, id) => {
      const zData = b.zones[id];
      const matchLayer = state.p05Layer === 'all' || zData.layer === state.p05Layer;
      g.classList.toggle('is-dim', !matchLayer);
      g.classList.toggle('is-selected', id === state.p05Zone);
      const lift = (state.p05Exploded ? spec.explode : 0) + (id === state.p05Zone ? 16 : 0);
      g.style.transform = `translateY(-${lift}px)`;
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
