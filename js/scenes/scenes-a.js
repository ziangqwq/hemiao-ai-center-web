/**
 * scenes-a.js — V4.1.0 Living Motion Scenes P01–P05
 * - P01: Slow push-in + 14s breathing push loop; mask-rise title; 4-reticle AutoCycle
 *        with 1px leader line drawing to caption bar + area rise; bottom next cue.
 * - P02: 3-column rise + hairline convergence bridge to 1000㎡ + staggered flow dots;
 *        AutoCycle lens focus synced with manifesto keyword highlight.
 * - P03: Axis & dual-curve draw + amber window grow + intersection ripple + 9s playhead
 *        scan loop + anchor AutoCycle lighting clauses above.
 * - P04: Zero-rAF 11-community ring auto-morph (summer arc ↔ full ring loop, hold 6s)
 *        with 5-dim ledger row flip sync + retained manual slider with drag guide.
 * - P05: 6 iso zones drop-in settle + ruler grow + people-dots flowing along tracks +
 *        zone AutoCycle + retained manual "立体拆解" with tap guide.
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

function makeFooter(ch) {
  if (!ch.footerNote) return null;
  return h('footer', {
    className: 'scene-footer fx-reveal m-up',
    style: '--stagger:3;--m-delay:520ms',
    dataset: { tone: ch.footerNote.tone === 'amber' ? 'amber' : 'cyan' },
  }, [
    h('span', { className: 'scene-footer__label', text: ch.footerNote.label }),
    h('span', {}, [renderTextWithArea(ch.footerNote.body)]),
  ]);
}

/* ==========================================================================
   P01 · Cover — Push-in + 14s Breathing Loop + Auto-Cycling Reticles
   ========================================================================== */
export function mountP01(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  const grid = h('div', { className: 'p01-grid' });

  const titleEl = h('h1', { className: 'p01-title fx-reveal', style: '--stagger:1' },
    b.titleLines.map((line) => h('span', { text: line }))
  );
  motion?.riseLines(titleEl, { baseDelay: 120, step: 110 });

  const left = h('div', { className: 'p01-left' }, [
    h('div', { className: 'p01-mark fx-reveal m-up', style: '--stagger:0;--m-delay:0ms' }, [
      h('span', { className: 'brand-dots', 'aria-hidden': 'true' }, [
        h('span', { className: 'brand-dot brand-dot--cyan' }),
        h('span', { className: 'brand-dot brand-dot--amber' }),
      ]),
      h('span', { text: b.markLabel }),
    ]),
    h('p', { className: 'p01-context fx-reveal m-up', style: '--stagger:0;--m-delay:60ms', text: b.contextLine }),
    titleEl,
    h('p', { className: 'p01-subtitle fx-reveal m-up', style: '--stagger:2;--m-delay:320ms' },
      b.subtitleLines.map((line) => h('span', { text: line }))
    ),
    h('div', { className: 'p01-cta-row fx-reveal m-up', style: '--stagger:2;--m-delay:420ms' }, [
      h('button', {
        type: 'button',
        className: 'btn-primary',
        onClick: () => store.setState({ activeChapter: ch.interactive.ctaTarget }),
      }, [renderTextWithArea(ch.interactive.ctaLabel)]),
    ]),
    h('div', { className: 'p01-meta fx-reveal m-up', style: '--stagger:3;--m-delay:520ms' }, [
      h('p', { className: 'p01-operator', text: b.operatorLabel }),
      h('p', { className: 'p01-tagline' }, [renderTextWithArea(b.metaLine)]),
    ]),
  ]);

  const right = h('div', { className: 'p01-right fx-reveal', style: '--stagger:1' });
  const leaderLine = s('path', {
    className: 'p01-leader-line',
    pathLength: '1',
    d: 'M70,68 L70,88 L50,99',
    fill: 'none',
    stroke: 'var(--accent-cyan-text)',
    'stroke-width': '1.2',
    'vector-effect': 'non-scaling-stroke',
  });
  const leaderDot = s('circle', {
    className: 'p01-leader-dot',
    cx: '50',
    cy: '99',
    r: '1.1',
    fill: 'var(--accent-cyan-text)',
  });
  const leaderSvg = s('svg', {
    className: 'p01-leader-svg',
    viewBox: '0 0 100 100',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  }, [leaderLine, leaderDot]);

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
    leaderSvg,
  ]);

  const reticleEls = new Map();
  const mobTabEls = new Map();
  const mobTabs = h('div', { className: 'p01-mob-tabs', role: 'group', 'aria-label': '空间功能区快速预览' });
  const hotspotIds = b.hotspots.map((item) => item.id);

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
      h('span', { className: 'p01-reticle__pulse', 'aria-hidden': 'true' }),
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
      h('span', { className: 'm-cycle-bar', 'aria-hidden': 'true' }),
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

  const captionBar = h('div', { className: 'p01-caption is-active', dataset: { active: 'true' } }, [
    h('div', { className: 'p01-caption__body' }, [capTitle, capDesc]),
    capJump,
    h('span', { className: 'm-cycle-bar', 'aria-hidden': 'true' }),
  ]);

  const nextCue = h('button', {
    type: 'button',
    className: 'p01-next-cue',
    'aria-label': '前往下一幕项目定位',
    onClick: () => store.setState({ activeChapter: 'p02' }),
  }, [
    h('span', { text: '向下 / → 开始' }),
    s('svg', { width: '14', height: '14', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [
      s('path', { d: 'M12 5v14' }),
      s('path', { d: 'm6 13 6 6 6-6' }),
    ]),
  ]);

  right.append(media, mobTabs, captionBar);
  grid.append(left, right);
  inner.append(grid, nextCue);
  sec.appendChild(inner);

  let lastHotspot = null;
  function sync(state) {
    const hs = b.hotspots.find((item) => item.id === state.p01Hotspot) || b.hotspots[0];
    const idx = b.hotspots.indexOf(hs);
    reticleEls.forEach((el, id) => el.setAttribute('data-active', String(id === hs.id)));
    mobTabEls.forEach((el, id) => el.setAttribute('data-active', String(id === hs.id)));

    const midY = Math.min(92, hs.yPct + 14);
    leaderLine.setAttribute('d', `M${hs.xPct},${hs.yPct} L${hs.xPct},${midY} L50,99`);
    if (lastHotspot && lastHotspot !== hs.id) {
      retriggerClass(leaderLine, 'is-drawing');
      retriggerClass(capTitle, 'p01-cap-swap');
      retriggerClass(capDesc, 'p01-cap-swap');
    }
    lastHotspot = hs.id;

    capTitle.textContent = '';
    capTitle.append(`0${idx + 1} ${hs.tag} · ${hs.title} `, areaSpan(hs.area));
    capDesc.textContent = hs.desc;
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p01Hotspot !== prev.p01Hotspot) sync(next);
  });

  motion?.cycle(sec, {
    count: hotspotIds.length,
    get: () => Math.max(0, hotspotIds.indexOf(store.getState().p01Hotspot)),
    set: (i) => store.setState({ p01Hotspot: hotspotIds[i] }),
    interval: 3600,
    startDelay: 1600,
    roots: [right],
    hoverPause: true,
  });
}

/* ==========================================================================
   P02 · #0B4650 Manifesto + Convergence Bridge + Auto-Cycling Lens Focus
   ========================================================================== */
export function mountP02(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const hero = h('p', { className: 'p02-hero' });
  const tokenMap = new Map();
  let spaceTokenEl = null;
  b.heroSegments.forEach((seg) => {
    const sp = h('span', { className: seg.key ? 'p02-token' : '' });
    if (seg.key === 'space') {
      sp.classList.add('is-space');
      sp.appendChild(areaSpan('1000'));
      spaceTokenEl = sp;
    } else {
      sp.textContent = seg.text;
    }
    if (seg.key && seg.key !== 'space') tokenMap.set(seg.key, sp);
    hero.appendChild(sp);
    if (seg.lineBreak) hero.appendChild(h('br'));
  });
  body.appendChild(h('div', { className: 'p02-anchor fx-reveal m-up', style: '--stagger:1;--m-delay:140ms' }, [hero]));

  // Convergence SVG bridge: 3 hairlines flowing up into central 1000㎡
  const convPathsData = [
    { d: 'M150,42 C150,14 450,28 450,2', color: 'var(--accent-cyan)' },
    { d: 'M450,42 L450,2', color: 'var(--accent-amber)' },
    { d: 'M750,42 C750,14 450,28 450,2', color: 'var(--accent-cyan)' },
  ];
  const convSvg = s('svg', {
    className: 'p02-converge-svg',
    viewBox: '0 0 900 44',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  });
  const convPaths = convPathsData.map((pd, idx) => {
    const p = s('path', {
      className: 'p02-conv-path m-draw',
      pathLength: '1',
      style: `--m-delay:${320 + idx * 120}ms`,
      d: pd.d,
      fill: 'none',
      stroke: pd.color,
      'stroke-width': '1.25',
      'stroke-opacity': '0.52',
      'vector-effect': 'non-scaling-stroke',
    });
    convSvg.appendChild(p);
    return { p, color: pd.color };
  });
  const convDots = convPaths.map(({ color }) => {
    const dot = s('circle', { className: 'p02-conv-dot', cx: '0', cy: '0', r: '3', fill: color, opacity: '0' });
    convSvg.appendChild(dot);
    return dot;
  });
  const convNode = s('circle', { className: 'p02-conv-hub m-settle', style: '--m-delay:620ms', cx: '450', cy: '2.5', r: '3', fill: 'var(--accent-cyan)' });
  convSvg.appendChild(convNode);
  body.appendChild(h('div', { className: 'p02-converge-wrap', dataset: { m: '' } }, [convSvg]));

  const colsWrap = h('div', { className: 'p02-cols fx-reveal', style: '--stagger:2', dataset: { m: '' } });
  const colEls = new Map();
  const pillarIds = b.pillars.map((p) => p.id);
  b.pillars.forEach((p, idx) => {
    const btn = h('button', {
      type: 'button',
      className: 'p02-col m-up',
      style: `--m-delay:${220 + idx * 90}ms`,
      dataset: { active: 'false' },
      onMouseenter: () => store.setState({ p02Focus: p.id }),
      onClick: () => store.setState({ p02Focus: p.id }),
    }, [
      h('div', { className: 'p02-col__head' }, [
        h('div', { className: 'p02-col__title-wrap' }, [
          h('span', { className: 'p02-col__num', text: p.num }),
          h('span', { className: 'p02-col__title', text: p.label }),
        ]),
        h('span', { className: 'p02-col__sub', text: p.sub }),
      ]),
      h('p', { className: 'p02-col__body', text: p.body }),
      h('span', { className: 'm-cycle-bar', 'aria-hidden': 'true' }),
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

  motion?.register(sec, {
    onPlay(ctx) {
      if (ctx.mode !== 'full') return;
      convDots.forEach((dot, i) => {
        ctx.flow(dot, convPaths[i].p, {
          duration: 4000,
          delay: 600 + i * 1300,
          iterations: Infinity,
          samples: 36,
          easing: 'cubic-bezier(0.37, 0, 0.63, 1)',
        });
      });
      if (spaceTokenEl) {
        ctx.animate(spaceTokenEl, [
          { transform: 'scale(1)' },
          { transform: 'scale(1.045)' },
          { transform: 'scale(1)' },
        ], { duration: 4000, delay: 900, iterations: Infinity, easing: 'ease-in-out' });
      }
    },
  });

  motion?.cycle(sec, {
    count: pillarIds.length,
    get: () => {
      const idx = pillarIds.indexOf(store.getState().p02Focus);
      return idx >= 0 ? idx : 0;
    },
    set: (i) => store.setState({ p02Focus: pillarIds[i] }),
    interval: 3600,
    startDelay: 1600,
    roots: [colsWrap],
    hoverPause: true,
  });
}

/* ==========================================================================
   P03 · Window Period — Playhead Scan Loop + Dual-Curve Draw + Intersection Ripple
   ========================================================================== */
export function mountP03(sec, ch, store, motion) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const cols = h('div', { className: 'p03-cols fx-reveal', style: '--stagger:1' });
  const bulletEls = [];

  function makeCol(data, cls, isAmber, idx) {
    const ul = h('ul', { className: 'p03-bullets' });
    data.bullets.forEach((bl, bi) => {
      const li = h('li', {
        className: `${bl.key ? 'is-key ' : ''}m-up`,
        style: `--m-delay:${360 + idx * 110 + bi * 70}ms`,
        text: bl.text,
      });
      ul.appendChild(li);
      bulletEls.push({ el: li, anchor: bl.anchor });
    });
    return h('div', { className: `p03-col ${cls} m-up`, style: `--m-delay:${120 + idx * 110}ms` }, [
      h('span', { className: isAmber ? 'meta-tag meta-tag--amber' : 'meta-tag', style: 'align-self:flex-start', text: data.badge }),
      h('div', { className: 'p03-kpi-row' }, [
        h('span', { className: 'p03-kpi' }, [
          h('span', { className: 'm-mask' }, [
            h('span', { className: 'm-rise', style: `--m-delay:${190 + idx * 110}ms`, text: data.kpi }),
          ]),
        ]),
        h('span', { className: 'p03-kpi-label', text: data.kpiLabel }),
      ]),
      ul,
    ]);
  }

  cols.append(makeCol(b.policy, 'p03-col--policy', false, 0), makeCol(b.signal, 'p03-col--signal', true, 1));
  body.appendChild(cols);

  const chartWrap = h('div', { className: 'p03-chart-wrap fx-reveal', style: '--stagger:2', dataset: { m: '' } });
  const resetHint = h('button', {
    type: 'button',
    className: 'btn-text',
    text: '显示全景',
    onClick: () => store.setState({ p03Anchor: 'overview' }),
  });
  chartWrap.appendChild(h('div', { className: 'p03-chart-head' }, [
    h('span', { text: '自动巡览年份窗口 · 点击刻度可手动锁定' }),
    resetHint,
  ]));

  const svg = s('svg', { className: 'p03-svg', viewBox: '0 0 960 190', role: 'img', 'aria-label': '2026至2030双轨时间窗口交汇图' });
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

  // Golden overlap zone (2026–2027) grows from left
  svg.appendChild(s('rect', {
    className: 'm-grow-x',
    style: '--m-delay:420ms',
    x: '118', y: '22', width: '306', height: '130',
    fill: 'var(--accent-amber-soft)', opacity: '0.68',
  }));
  const zLbl = s('text', {
    className: 'm-fade',
    style: '--m-delay:640ms',
    x: '271', y: '38', 'text-anchor': 'middle',
    fill: 'var(--accent-amber-text)', 'font-size': '12', 'font-weight': '600',
  });
  zLbl.textContent = '2026–2027 成果高可见度窗口';
  svg.appendChild(zLbl);

  // Baseline axis draw
  svg.appendChild(s('line', {
    className: 'm-draw',
    pathLength: '1',
    style: '--m-delay:180ms',
    x1: '60', y1: '152', x2: '900', y2: '152',
    stroke: 'var(--svg-stroke)', 'stroke-width': '1',
  }));

  const cyanPath = 'M60,130 C240,120 440,84 640,56 C760,40 825,34 890,30';
  svg.appendChild(s('path', { className: 'm-fade', style: '--m-delay:580ms', d: `${cyanPath} L890,152 L60,152 Z`, fill: 'url(#v4p03c)' }));
  svg.appendChild(s('path', {
    className: 'm-draw',
    pathLength: '1',
    style: '--m-delay:320ms',
    d: cyanPath, fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '2.4', 'stroke-linecap': 'round',
  }));

  const amberPath = 'M60,54 C200,50 325,56 420,76 C495,94 532,126 560,150 L890,150';
  svg.appendChild(s('path', { className: 'm-fade', style: '--m-delay:720ms', d: `${amberPath} L890,152 L60,152 Z`, fill: 'url(#v4p03a)' }));
  svg.appendChild(s('path', {
    className: 'm-draw',
    pathLength: '1',
    style: '--m-delay:460ms',
    d: amberPath, fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '2.4', 'stroke-linecap': 'round',
  }));

  // Intersection ripple ring at dual-curve crossover
  svg.appendChild(s('circle', {
    className: 'p03-intersect-ripple m-ripple',
    cx: '458', cy: '86', r: '10',
    fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '1',
  }));
  svg.appendChild(s('circle', {
    className: 'm-settle',
    style: '--m-delay:920ms',
    cx: '458', cy: '86', r: '4',
    fill: 'var(--accent-amber)',
  }));

  // Continuous 9s playhead scan line (CSS translateX loop)
  const scanLine = s('g', { className: 'p03-scan-line', 'aria-hidden': 'true' }, [
    s('line', { x1: '0', y1: '20', x2: '0', y2: '152', stroke: 'var(--accent-cyan-text)', 'stroke-width': '1', 'stroke-opacity': '0.52' }),
    s('circle', { cx: '0', cy: '152', r: '2.5', fill: 'var(--accent-cyan-text)' }),
  ]);
  svg.appendChild(scanLine);

  const probe = s('g', { className: 'p03-probe-line' });
  probe.appendChild(s('line', { x1: '0', y1: '20', x2: '0', y2: '152', stroke: 'var(--ink-primary)', 'stroke-width': '1', 'stroke-dasharray': '3 3' }));
  svg.appendChild(probe);

  const axisNodes = new Map();
  const anchorKeys = inter.anchors.map((a) => a.key);
  inter.anchors.forEach((a, idx) => {
    const g = s('g', { className: 'p03-axis-hit m-settle', style: `--m-delay:${360 + idx * 140}ms`, role: 'button', tabindex: '0', 'aria-label': `聚焦 ${a.label}` });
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
    probe.style.opacity = isOverview ? '0' : '0.88';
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

  motion?.cycle(sec, {
    count: anchorKeys.length,
    get: () => {
      const idx = anchorKeys.indexOf(store.getState().p03Anchor);
      return idx >= 0 ? idx : 0;
    },
    set: (i) => store.setState({ p03Anchor: anchorKeys[i] }),
    interval: 2250,
    startDelay: 1600,
    roots: [chartWrap],
    hoverPause: true,
  });
}

/* ==========================================================================
   P04 · 11-Community Ring Auto-Morph (Zero rAF) + Drag Guide
   ========================================================================== */
export function mountP04(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const grid = h('div', { className: 'p04-grid fx-reveal', style: '--stagger:1' });

  // Left ring evolution instrument
  const ringSide = h('div', { className: 'p04-ring-side', dataset: { m: '' } });
  const svg = s('svg', { className: 'p04-svg', viewBox: '0 0 320 260', role: 'img', 'aria-label': '东栅11个社区由暑期弧聚拢升级为全年常态阵地' });
  svg.appendChild(s('circle', { cx: '160', cy: '130', r: '96', fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-dasharray': '3 5' }));

  const pulseRing = s('circle', {
    className: 'p04-ring-pulse m-ripple',
    cx: '160', cy: '130', r: '44',
    fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '1',
  });
  svg.appendChild(pulseRing);

  const arcCircle = s('circle', {
    className: 'p04-arc-circle',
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
    const dot = s('circle', {
      className: 'm-settle',
      style: `--m-delay:${180 + i * 55}ms`,
      cx: sx.toFixed(1), cy: sy.toFixed(1), r: '6',
      fill: i % 3 === 0 ? 'var(--accent-amber)' : 'var(--accent-cyan)',
    });
    svg.append(line, dot);
    nodes.push({ sx, sy, ex, ey, line, dot });
  }
  svg.append(hubCircle, hubTitle, hubSub);
  ringSide.appendChild(svg);

  // Zero-rAF timeout-stepped morph helper
  let morphTimers = [];
  function cancelMorph() {
    morphTimers.forEach((t) => clearTimeout(t));
    morphTimers = [];
  }
  function animateTo(target, duration = 420, steps = 14) {
    cancelMorph();
    if (store.getState().reducedMotion || motion?.mode === 'off') {
      store.setState({ p04Progress: target });
      return;
    }
    const from = store.getState().p04Progress;
    if (from === target) return;
    for (let i = 1; i <= steps; i++) {
      const t = setTimeout(() => {
        const p = i / steps;
        const eased = 1 - Math.pow(1 - p, 3);
        store.setState({ p04Progress: Math.round(from + (target - from) * eased) });
      }, Math.round((duration * i) / steps));
      morphTimers.push(t);
    }
  }

  const btnSummer = h('button', { type: 'button', className: 'seg-btn', text: '暑期弧', onClick: () => animateTo(0, 460, 12) });
  const btnYear = h('button', { type: 'button', className: 'seg-btn', text: '全年阵地', onClick: () => animateTo(100, 460, 12) });
  const slider = h('input', {
    type: 'range', className: 'clean-range', min: '0', max: '100', value: '0',
    'aria-label': '品牌升级演进进度',
    onInput: (e) => { cancelMorph(); store.setState({ p04Progress: Number(e.target.value) }); },
  });
  const pctEl = h('span', { className: 'p04-pct', text: '0%' });
  const scrubLine = h('div', { className: 'p04-scrub-line p04-scrub-host' }, [
    h('span', { className: 'm-aff-dot', 'aria-hidden': 'true' }),
    slider,
    pctEl,
  ]);

  ringSide.appendChild(h('div', { className: 'p04-controls' }, [
    h('div', { className: 'seg-group' }, [btnSummer, btnYear]),
    scrubLine,
  ]));

  // Right receded/upgraded ledger
  const ledger = h('div', { className: 'p04-ledger' }, [
    h('div', { className: 'p04-thead' }, [
      h('span', { text: b.headers[0] }),
      h('span', { text: b.headers[1] }),
      h('span', { text: b.headers[2] }),
    ]),
  ]);

  const rowEls = b.rows.map((r, idx) => {
    const row = h('div', { className: 'p04-row m-up', style: `--m-delay:${220 + idx * 70}ms` }, [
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

  motion?.register(sec, {
    onPlay() {
      // Static final frame when motion=off (handled by engine); calm morphs once to 100%
      if (motion.mode === 'calm') animateTo(100, 1400, 18);
    },
    onStop() { cancelMorph(); },
  });

  let phase = 0;
  motion?.cycle(sec, {
    count: 2,
    get: () => phase,
    set: (nextPhase) => {
      phase = nextPhase;
      if (nextPhase === 1) animateTo(100, 2400, 24);
      else animateTo(0, 1100, 14);
    },
    stepDelay: (p) => (p === 1 ? 6000 : 2600),
    startDelay: 1200,
    roots: [ringSide],
    hoverPause: true,
  });

  // Cancel any in-flight auto-morph on direct user input
  ringSide.addEventListener('pointerdown', cancelMorph, { passive: true });

  motion?.guide(sec, {
    host: scrubLine,
    key: 'p04-slider',
    text: '拖动 · 看 11 个社区如何连成全年阵地',
    gesture: 'drag',
    x: '24%',
    y: '50%',
    dx: 96,
    chip: 'top',
  });
}

/* ==========================================================================
   P05 · 2.5D Blueprint Drop-In + Track Flow Dots + Zone AutoCycle + Explode Guide
   ========================================================================== */
function makeIsoBox(x, y, w, d, hPx, isAmber, label, areaText, zoneId, explodeY, orderIdx) {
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
  const drop = s('g', { class: 'iso-drop', style: `--m-delay:${120 + orderIdx * 85}ms` });

  const topFill = isAmber ? 'var(--accent-amber-soft)' : 'var(--accent-cyan-soft)';
  const stroke = isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  const sideL = s('polygon', { points: `${p3.join(',')} ${p2.join(',')} ${b2.join(',')} ${b3.join(',')}`, fill: 'var(--svg-surface-receded)', stroke, 'stroke-width': '1', 'stroke-opacity': '0.65' });
  const sideR = s('polygon', { points: `${p1.join(',')} ${p2.join(',')} ${b2.join(',')} ${b1.join(',')}`, fill: 'var(--svg-surface)', stroke, 'stroke-width': '1', 'stroke-opacity': '0.75' });
  const roof = s('polygon', { points: `${p0.join(',')} ${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`, fill: topFill, stroke, 'stroke-width': '1.6' });

  const t1 = s('text', { x: String(cx), y: String(cy - 3), 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '13', 'font-weight': '700' });
  t1.textContent = label;
  const t2 = s('text', { x: String(cx), y: String(cy + 13), 'text-anchor': 'middle', fill: isAmber ? 'var(--accent-amber-text)' : 'var(--accent-cyan-text)', 'font-size': '11.5', 'font-weight': '600', 'font-family': 'var(--font-num)' });
  t2.textContent = areaText;

  drop.append(sideL, sideR, roof, t1, t2);
  g.appendChild(drop);
  return { g, roof, center: [cx, cy], explodeY };
}

export function mountP05(sec, ch, store, motion) {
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
    className: 'btn-ghost p05-explode-btn',
    onClick: () => store.setState({ p05Exploded: !store.getState().p05Exploded }),
  }, [
    h('span', { className: 'm-aff-dot', 'aria-hidden': 'true' }),
    h('span', { text: '立体拆解' }),
  ]);
  const explodeHost = h('div', { className: 'p05-explode-host' }, [explodeBtn]);

  body.appendChild(h('div', { className: 'p05-toolbar fx-reveal', style: '--stagger:1' }, [
    layerGroup,
    h('div', { className: 'p05-toolbar-right' }, [trackGroup, explodeHost]),
  ]));

  // Main 2-column grid
  const grid = h('div', { className: 'p05-grid fx-reveal', style: '--stagger:2' });

  // Left: Pure-vector theme-adaptive 2.5D blueprint
  const bp = h('div', { className: 'p05-blueprint', dataset: { m: '' } });
  bp.appendChild(h('div', { className: 'p05-blueprint-meta' }, [
    h('span', {}, ['50m × 20m = ', areaSpan('1000')]),
    h('span', { className: 'p05-legend' }, [
      h('span', {}, [h('i', { style: 'background:var(--accent-cyan)' }), '沃土计划']),
      h('span', {}, [h('i', { style: 'background:var(--accent-amber)' }), '脱颖计划']),
    ]),
  ]));

  const svg = s('svg', { className: 'p05-svg iso-svg', viewBox: '0 0 680 412', role: 'img', 'aria-label': '1000平方米六大功能区2.5D等轴测建筑蓝图' });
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
  [0, 1, 2, 4, 3, 5].forEach((zid, orderIdx) => {
    const sp = zoneSpecs[zid];
    const obj = makeIsoBox(sp.x, sp.y, sp.w, sp.d, sp.h, sp.amber, sp.label, sp.area, sp.id, sp.explode, orderIdx);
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

  const routeF = s('path', { class: 'iso-route m-dash-flow', d: fertileD, fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '1.8', 'stroke-dasharray': '5 5', 'stroke-linecap': 'round' });
  const routeE = s('path', { class: 'iso-route m-dash-flow', d: excelD, fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '1.8', 'stroke-dasharray': '5 5', 'stroke-linecap': 'round' });
  svg.append(routeF, routeE);

  // Flowing visitor dots along both tracks
  const fertileDots = [0, 1, 2].map(() => {
    const dot = s('circle', { class: 'iso-flow-dot', cx: '0', cy: '0', r: '3.6', fill: 'var(--accent-cyan)', opacity: '0' });
    svg.appendChild(dot);
    return dot;
  });
  const excelDots = [0, 1].map(() => {
    const dot = s('circle', { class: 'iso-flow-dot', cx: '0', cy: '0', r: '3.6', fill: 'var(--accent-amber)', opacity: '0' });
    svg.appendChild(dot);
    return dot;
  });

  bp.appendChild(svg);

  // Right: Interactive 100% Proportional Area Ruler (Desktop) + 2x3 Grid (Mobile)
  const panel = h('div', { className: 'p05-panel', dataset: { m: '' } });
  panel.appendChild(h('div', { className: 'p05-ruler-label' }, [
    h('span', { className: 'p05-ruler-label__desk', text: '自动巡游分区 · 点击标尺可锁定' }),
    h('span', { className: 'p05-ruler-label__mob', text: '点击分区查看详情' }),
    h('span', {}, ['合计 ', areaSpan('1000')]),
  ]));

  const ruler = h('div', { className: 'p05-ruler', role: 'group', 'aria-label': '100% 面积比例选择器' });
  const mobGrid = h('div', { className: 'p05-mob-grid', role: 'group', 'aria-label': '六大功能分区选择' });
  const rulerBtns = new Map();
  const mobBtns = new Map();

  b.zones.forEach((z, idx) => {
    const rb = h('button', {
      type: 'button',
      className: 'p05-ruler-seg m-grow-x',
      style: `flex:${z.pct} 1 0;--m-delay:${220 + idx * 70}ms`,
      dataset: { tone: z.tone, active: String(z.id === 0) },
      title: `${z.numBadge} ${z.name} (${z.area}㎡)`,
      onClick: () => store.setState({ p05Zone: z.id }),
    }, [
      h('span', { text: z.numBadge }),
      h('span', { text: `${z.pct}%` }),
      h('span', { className: `m-cycle-bar${z.tone === 'amber' ? ' m-cycle-bar--amber' : ''}`, 'aria-hidden': 'true' }),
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
      h('span', { className: `m-cycle-bar${z.tone === 'amber' ? ' m-cycle-bar--amber' : ''}`, 'aria-hidden': 'true' }),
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

  body.appendChild(h('div', { className: 'p05-logics fx-reveal m-up', style: '--stagger:3;--m-delay:420ms' },
    b.logics.map((l) => h('div', { dataset: { tone: l.tone } }, [
      h('strong', { text: `${l.label}：` }),
      h('span', { text: l.text }),
    ]))
  ));

  inner.appendChild(body);
  sec.appendChild(inner);

  let lastZone = null;
  function sync(state) {
    const z = b.zones[state.p05Zone] || b.zones[0];
    if (lastZone !== null && lastZone !== state.p05Zone) {
      retriggerClass(detail, 'p05-detail-swap');
    }
    lastZone = state.p05Zone;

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
    fertileDots.forEach((d) => { d.style.visibility = state.p05Track === 'excel' ? 'hidden' : 'visible'; });
    excelDots.forEach((d) => { d.style.visibility = state.p05Track === 'fertile' ? 'hidden' : 'visible'; });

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

  motion?.register(sec, {
    onPlay(ctx) {
      if (ctx.mode !== 'full') return;
      fertileDots.forEach((dot, i) => {
        ctx.flow(dot, routeF, { duration: 5400, delay: 400 + i * 1800, iterations: Infinity, samples: 44 });
      });
      excelDots.forEach((dot, i) => {
        ctx.flow(dot, routeE, { duration: 4800, delay: 700 + i * 2400, iterations: Infinity, samples: 40 });
      });
    },
  });

  motion?.cycle(sec, {
    count: b.zones.length,
    get: () => store.getState().p05Zone,
    set: (i) => store.setState({ p05Zone: i }),
    interval: 3600,
    startDelay: 1600,
    roots: [bp, panel],
    hoverPause: true,
  });

  motion?.guide(sec, {
    host: explodeHost,
    key: 'p05-explode',
    text: '查看后高前低的立体分层',
    gesture: 'tap',
    x: '50%',
    y: '50%',
    chip: 'bottom',
    delay: 2200,
  });
}
