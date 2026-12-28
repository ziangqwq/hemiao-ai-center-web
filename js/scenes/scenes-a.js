/**
 * scenes-a.js — V5.0.0 Living Motion Scenes P01–P05
 * - Zero rAF / Zero interval timers.
 * - Dual-span `㎡` rendering via `.area-pair` (`.num-tabular` + `.area-unit`).
 * - P01: Passive cover + single `开启汇报 →` CTA; 4-anchor non-clickable AutoCycle.
 * - P02: Passive positioning + 3 convergence lines + `ctx.flow` dots + single-focus columns.
 * - P03: Passive window period + dual-curve SVG + playhead scan + synced bullet focus.
 * - P04: Interaction #1 — thickened cyan `<input type="range">` inside `.hm-cta-guide`,
 *        1-time zero-rAF 0%→100%→0% entrance demo (cancelled on stop/pointerdown/input).
 * - P05: Interaction #2 — 7-layer self-playing stage (Z1–Z7) strictly contained inside
 *        `.p05-stage` (`position: relative; overflow: hidden;`, no fixed positioning),
 *        `AutoCycle` (4500ms, startDelay 1400ms) driving `motion.stageMorph` (850ms) &
 *        `motion.waveCurtain` (420ms), plus single CTA `点此展开 · 2.5D 立体空间`.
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

/** Strict `㎡` split rule: tabular digits + sans-serif unit */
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
  const headline = ch.headline || ch.title;
  const summary = ch.shortSummary ?? ch.subtitle;
  return h('header', { className: 'scene-header fx-reveal', style: '--stagger:0' }, [
    h('p', { className: 'scene-kicker m-up', style: '--m-delay:0ms', text: ch.kicker }),
    h('h2', { className: 'scene-title m-up', style: '--m-delay:90ms' }, [renderTextWithArea(headline)]),
    summary ? h('p', { className: 'scene-subtitle m-up', style: '--m-delay:180ms' }, [renderTextWithArea(summary)]) : null,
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
   P01 · Cover — Passive (+1 Enter CTA), 14s Breathing Push + 4-Anchor AutoCycle
   ========================================================================== */
export function mountP01(sec, ch, store, motion) {
  const b = ch.blocks;
  const inter = ch.interactive;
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
      b.subtitleLines.map((line) => h('span', { className: 'm-clip-x', style: '--m-delay:340ms', text: line }))
    ),
    h('div', { className: 'p01-cta-row fx-reveal m-up', style: '--stagger:2;--m-delay:420ms' }, [
      h('button', {
        type: 'button',
        className: 'btn-primary',
        onClick: () => store.setState({ activeChapter: inter.ctaTarget || 'p02' }),
      }, [renderTextWithArea(inter.ctaLabel)]),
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

  // Passive spatial anchors on photo (visual indicator only, non-clickable)
  const beaconEls = b.hotspots.map((hs, idx) => {
    const beacon = h('span', {
      className: 'p01-beacon',
      style: `left:${hs.xPct}%;top:${hs.yPct}%`,
      dataset: { active: String(idx === 0) },
      'aria-hidden': 'true',
    }, [
      h('span', { className: 'p01-beacon__pulse' }),
      h('span', { className: 'p01-beacon__ring' }, [
        h('span', { className: 'p01-beacon__dot' }),
      ]),
    ]);
    media.appendChild(beacon);
    return beacon;
  });

  // Single concise 1-line AutoCycle anchor bar
  const anchorText = h('span', { className: 'p01-anchor-text' });
  const anchorIndex = h('span', { className: 'p01-anchor-idx num-tabular' });
  const captionBar = h('div', { className: 'p01-caption p01-caption--v5 is-active', dataset: { active: 'true' } }, [
    h('div', { className: 'p01-caption__body' }, [anchorIndex, anchorText]),
    h('span', { className: 'm-cycle-bar', 'aria-hidden': 'true' }),
  ]);

  right.append(media, captionBar);
  grid.append(left, right);
  inner.append(grid);
  sec.appendChild(inner);

  let activeIdx = 0;
  function syncAnchor(nextIdx, animateSwap = true) {
    const hs = b.hotspots[nextIdx] || b.hotspots[0];
    activeIdx = nextIdx;

    beaconEls.forEach((el, idx) => el.setAttribute('data-active', String(idx === nextIdx)));

    const midY = Math.min(92, hs.yPct + 14);
    leaderLine.setAttribute('d', `M${hs.xPct},${hs.yPct} L${hs.xPct},${midY} L50,99`);
    if (animateSwap) {
      retriggerClass(leaderLine, 'is-drawing');
      retriggerClass(anchorText, 'p01-cap-swap');
    }

    anchorIndex.textContent = `0${nextIdx + 1}`;
    anchorText.textContent = '';
    anchorText.appendChild(renderTextWithArea(hs.lineText));
  }

  syncAnchor(0, false);

  motion?.cycle(sec, {
    count: b.hotspots.length,
    get: () => activeIdx,
    set: (i) => syncAnchor(i, true),
    interval: 3600,
    startDelay: 1400,
    roots: [right],
    interactive: false,
  });
}

/* ==========================================================================
   P02 · Positioning — Passive Manifesto + Convergence Flow + Lead-Reading
   ========================================================================== */
export function mountP02(sec, ch, _store, motion) {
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
  convSvg.appendChild(s('circle', {
    className: 'p02-conv-hub m-settle',
    style: '--m-delay:620ms',
    cx: '450',
    cy: '2.5',
    r: '3',
    fill: 'var(--accent-cyan)',
  }));
  body.appendChild(h('div', { className: 'p02-converge-wrap', dataset: { m: '' } }, [convSvg]));

  // Non-clickable 3-column single-focus lead-reading container
  const colsWrap = h('div', {
    className: 'p02-cols p02-cols--passive fx-reveal',
    style: '--stagger:2',
    dataset: { m: '', lead: 'focus' },
  });
  const colEls = new Map();
  const pillarIds = b.pillars.map((p) => p.id);
  b.pillars.forEach((p, idx) => {
    const col = h('div', {
      className: 'p02-col p02-col--passive m-up',
      style: `--m-delay:${220 + idx * 90}ms`,
      dataset: { active: String(idx === 0) },
    }, [
      h('div', { className: 'p02-col__head' }, [
        h('div', { className: 'p02-col__title-wrap' }, [
          h('span', { className: 'p02-col__num num-tabular', text: p.num }),
          h('span', { className: 'p02-col__title', text: p.label }),
        ]),
        h('span', { className: 'p02-col__keyword', text: p.keyword }),
      ]),
      h('p', { className: 'p02-col__body', text: p.summary }),
      h('span', { className: 'm-cycle-bar', 'aria-hidden': 'true' }),
    ]);
    colsWrap.appendChild(col);
    colEls.set(p.id, col);
  });

  body.appendChild(colsWrap);
  inner.appendChild(body);
  sec.appendChild(inner);

  let focusIdx = 0;
  function syncFocus(nextIdx) {
    focusIdx = nextIdx;
    const focusId = pillarIds[nextIdx];
    colEls.forEach((el, id) => {
      el.setAttribute('data-active', String(id === focusId));
    });
    tokenMap.forEach((el, key) => {
      el.classList.toggle('is-lit', focusId === key);
      el.classList.toggle('is-dim', focusId !== key);
    });
  }

  syncFocus(0);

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
    get: () => focusIdx,
    set: (i) => syncFocus(i),
    interval: 3600,
    startDelay: 1600,
    roots: [colsWrap],
    interactive: false,
  });
}

/* ==========================================================================
   P03 · Window Period — Passive Dual-Curve + Intersection Ripple + Scan Sync
   ========================================================================== */
export function mountP03(sec, ch, _store, motion) {
  const b = ch.blocks;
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

  const chartWrap = h('div', { className: 'p03-chart-wrap p03-chart-wrap--passive fx-reveal', style: '--stagger:2', dataset: { m: '' } });

  const svg = s('svg', { className: 'p03-svg', viewBox: '0 0 960 190', role: 'img', 'aria-label': '2026至2030双轨时间窗口交汇图' });
  svg.appendChild(s('defs', {}, [
    s('linearGradient', { id: 'v5p03c', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.20' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0' }),
    ]),
    s('linearGradient', { id: 'v5p03a', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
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
  svg.appendChild(s('path', { className: 'm-fade', style: '--m-delay:580ms', d: `${cyanPath} L890,152 L60,152 Z`, fill: 'url(#v5p03c)' }));
  svg.appendChild(s('path', {
    className: 'm-draw',
    pathLength: '1',
    style: '--m-delay:320ms',
    d: cyanPath, fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '2.4', 'stroke-linecap': 'round',
  }));

  const amberPath = 'M60,54 C200,50 325,56 420,76 C495,94 532,126 560,150 L890,150';
  svg.appendChild(s('path', { className: 'm-fade', style: '--m-delay:720ms', d: `${amberPath} L890,152 L60,152 Z`, fill: 'url(#v5p03a)' }));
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

  // Passive non-clickable timeline ticks
  const axisNodes = new Map();
  const anchors = b.anchors || [];
  const anchorKeys = anchors.map((a) => a.key);
  anchors.forEach((a, idx) => {
    const g = s('g', { className: 'p03-axis-tick m-settle', style: `--m-delay:${360 + idx * 140}ms` });
    const dot = s('circle', { cx: String(a.x), cy: '152', r: '4.5', fill: a.side === 'policy' ? 'var(--accent-cyan)' : 'var(--accent-amber)' });
    const txt = s('text', { x: String(a.x), y: '176', 'text-anchor': 'middle', fill: 'var(--svg-muted)', 'font-size': '12.5', 'font-weight': '600', 'font-family': 'var(--font-num)' });
    txt.textContent = a.label;
    g.append(dot, txt);
    svg.appendChild(g);
    axisNodes.set(a.key, { dot, txt, x: a.x });
  });

  chartWrap.appendChild(svg);
  body.appendChild(chartWrap);
  inner.appendChild(body);
  sec.appendChild(inner);

  let currentAnchorIdx = -1;
  function syncAnchor(idx) {
    currentAnchorIdx = idx;
    const key = idx >= 0 ? anchorKeys[idx] : 'overview';
    const isOverview = key === 'overview';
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

  syncAnchor(-1);

  motion?.register(sec, {
    onPlay(ctx) {
      if (ctx.mode === 'off') syncAnchor(-1);
    },
    onStop() {
      syncAnchor(-1);
    },
  });

  motion?.cycle(sec, {
    count: anchorKeys.length,
    get: () => (currentAnchorIdx >= 0 ? currentAnchorIdx : 0),
    set: (i) => syncAnchor(i),
    interval: 2250,
    startDelay: 1600,
    roots: [chartWrap],
    interactive: false,
  });
}

/* ==========================================================================
   P04 · Interaction #1 — 11-Community Ring + Thick Cyan Track Slider +
         1-Time Zero-rAF Entrance Demo (0% → 100% → 0%) + .hm-cta-guide
   ========================================================================== */
export function mountP04(sec, ch, store, motion) {
  const b = ch.blocks;
  const inter = ch.interactive || {};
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

  // Dedicated whitespace `.hm-cta-guide` with thickened cyan track/handle slider
  let demoTimers = [];
  let userInteracted = false;
  function cancelDemo() {
    demoTimers.forEach((entry) => {
      if (typeof entry === 'number') clearTimeout(entry);
    });
    demoTimers = [];
  }

  const slider = h('input', {
    type: 'range',
    className: 'clean-range p04-range',
    min: '0',
    max: '100',
    value: '0',
    'aria-label': '品牌升级演进进度滑块',
  });
  const pctEl = h('span', { className: 'p04-pct num-tabular', text: '0%' });

  const scrubRow = h('div', { className: 'p04-scrub-line' }, [slider, pctEl]);
  const guideHost = h('div', { className: 'p04-guide-host hm-cta-guide' }, [scrubRow]);

  slider.addEventListener('pointerdown', () => {
    userInteracted = true;
    cancelDemo();
  }, { passive: true });
  slider.addEventListener('input', (e) => {
    userInteracted = true;
    cancelDemo();
    store.setState({ p04Progress: Number(e.target.value) });
  });

  ringSide.appendChild(h('div', { className: 'p04-controls p04-controls--v5' }, [guideHost]));

  // Right 5-dimension short-word table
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
    slider.style.setProperty('--p04-pct', `${p}%`);
    pctEl.textContent = `${p}%`;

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

  // Pause-aware zero-rAF 1-time entrance auto-demo: 0% → 100% → 0%
  motion?.register(sec, {
    onPlay(ctx) {
      cancelDemo();
      userInteracted = false;
      if (ctx.mode === 'off') {
        store.setState({ p04Progress: 0 });
        return;
      }
      if (store.getState().p04Progress !== 0) {
        store.setState({ p04Progress: 0 });
      }

      const activeEntries = new Set();
      const later = (fn, ms) => {
        const entry = ctx.later(() => {
          activeEntries.delete(entry);
          if (!userInteracted) fn();
        }, ms);
        if (entry) activeEntries.add(entry);
        return entry;
      };

      ctx.onStop(() => {
        activeEntries.forEach((e) => ctx.cancelLater(e));
        activeEntries.clear();
      });

      const cancelAllDemo = () => {
        userInteracted = true;
        activeEntries.forEach((e) => ctx.cancelLater(e));
        activeEntries.clear();
      };
      slider.addEventListener('pointerdown', cancelAllDemo, { once: true, passive: true });
      slider.addEventListener('input', cancelAllDemo, { once: true, passive: true });

      const forwardSteps = 18;
      const forwardDur = 1400;
      const holdDur = 900;
      const returnSteps = 14;
      const returnDur = 850;
      const startOffset = 500;

      for (let i = 1; i <= forwardSteps; i++) {
        const p = i / forwardSteps;
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(eased * 100);
        later(() => store.setState({ p04Progress: val }), startOffset + Math.round((forwardDur * i) / forwardSteps));
      }

      const returnStart = startOffset + forwardDur + holdDur;
      for (let i = 1; i <= returnSteps; i++) {
        const p = i / returnSteps;
        const eased = 1 - Math.pow(1 - p, 2);
        const val = Math.round(100 * (1 - eased));
        later(() => store.setState({ p04Progress: val }), returnStart + Math.round((returnDur * i) / returnSteps));
      }
    },
    onStop() {
      cancelDemo();
    },
  });

  motion?.guide(sec, {
    host: guideHost,
    triggerEl: slider,
    key: 'p04-slider',
    text: inter.hintText || '向右拖动 · 连成全年阵地',
    gesture: 'drag',
    delay: 900,
  });
}

/* ==========================================================================
   P05 · Interaction #2 — 7-Layer Self-Playing Stage (Z1–Z7)
   - Strictly contained in `.p05-stage` (`position: relative; overflow: hidden`).
   - No fixed positioning on Z1–Z5.
   - NO 4-layer buttons, 3-track buttons, 6-ruler buttons, or clickable SVG zones.
   - AutoCycle (4500ms, startDelay 1400ms) -> `motion.stageMorph` (850ms).
   ========================================================================== */
const P05_ZONE_SPECS = [
  { id: 0, x: 10, y: 10, w: 92, d: 86, h: 24, amber: false, label: '① 展厅', area: '150㎡', explode: 52 },
  { id: 1, x: 112, y: 10, w: 120, d: 106, h: 36, amber: false, label: '② 2A·2B', area: '250㎡', explode: 34 },
  { id: 2, x: 10, y: 106, w: 108, d: 112, h: 30, amber: false, label: '③ 创客工坊', area: '200㎡', explode: 20 },
  { id: 3, x: 128, y: 126, w: 104, d: 92, h: 42, amber: true, label: '④ 孵化竞赛', area: '150㎡', explode: 10 },
  { id: 4, x: 242, y: 10, w: 68, d: 112, h: 20, amber: false, label: '⑤ 家长区', area: '150㎡', explode: 40 },
  { id: 5, x: 242, y: 132, w: 68, d: 86, h: 18, amber: false, label: '⑥ 教研区', area: '100㎡', explode: 4 },
];
const P05_RENDER_ORDER = [0, 1, 2, 4, 3, 5];

function makeIsoZoneGroup(sp) {
  const ux = 0.866;
  const uy = 0.44;
  const vx = -0.866;
  const vy = 0.44;
  const ox = 340;
  const oy = 114;

  const pt = (u, v, z = 0) => [
    (ox + u * ux + v * vx).toFixed(1),
    (oy + u * uy + v * vy - z).toFixed(1),
  ];

  const p0 = pt(sp.x, sp.y, sp.h);
  const p1 = pt(sp.x + sp.w, sp.y, sp.h);
  const p2 = pt(sp.x + sp.w, sp.y + sp.d, sp.h);
  const p3 = pt(sp.x, sp.y + sp.d, sp.h);
  const b1 = pt(sp.x + sp.w, sp.y, 0);
  const b2 = pt(sp.x + sp.w, sp.y + sp.d, 0);
  const b3 = pt(sp.x, sp.y + sp.d, 0);
  const cx = Number((ox + (sp.x + sp.w / 2) * ux + (sp.y + sp.d / 2) * vx).toFixed(1));
  const cy = Number((oy + (sp.x + sp.w / 2) * uy + (sp.y + sp.d / 2) * vy - sp.h).toFixed(1));

  const g = s('g', { class: 'p05-iso-zone', 'data-zone-id': String(sp.id) });
  const topFill = sp.amber ? 'var(--accent-amber-soft)' : 'var(--accent-cyan-soft)';
  const stroke = sp.amber ? 'var(--accent-amber)' : 'var(--accent-cyan)';
  const sideL = s('polygon', {
    points: `${p3.join(',')} ${p2.join(',')} ${b2.join(',')} ${b3.join(',')}`,
    fill: 'var(--svg-surface-receded)',
    stroke,
    'stroke-width': '1',
    'stroke-opacity': '0.62',
  });
  const sideR = s('polygon', {
    points: `${p1.join(',')} ${p2.join(',')} ${b2.join(',')} ${b1.join(',')}`,
    fill: 'var(--svg-surface)',
    stroke,
    'stroke-width': '1',
    'stroke-opacity': '0.72',
  });
  const roof = s('polygon', {
    class: 'p05-iso-roof',
    points: `${p0.join(',')} ${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`,
    fill: topFill,
    stroke,
    'stroke-width': '1.4',
  });

  const t1 = s('text', {
    x: String(cx),
    y: String(cy - 3),
    'text-anchor': 'middle',
    fill: 'var(--svg-ink)',
    'font-size': '13',
    'font-weight': '700',
  });
  t1.textContent = sp.label;

  const t2 = s('text', {
    x: String(cx),
    y: String(cy + 13),
    'text-anchor': 'middle',
    fill: sp.amber ? 'var(--accent-amber-text)' : 'var(--accent-cyan-text)',
    'font-size': '11.5',
    'font-weight': '600',
    'font-family': 'var(--font-num)',
  });
  t2.textContent = sp.area;

  g.append(sideL, sideR, roof, t1, t2);
  return { g, roof, explodeY: sp.explode, id: sp.id };
}

function buildFloorplateSlot(slotRole) {
  const svg = s('svg', {
    class: `p05-iso-svg p05-iso-svg--${slotRole}`,
    viewBox: '0 0 680 416',
    role: slotRole === 'incoming' ? 'img' : undefined,
    'aria-label': slotRole === 'incoming' ? '1000平方米六大功能区2.5D等轴测空间模型' : undefined,
    'aria-hidden': slotRole === 'outgoing' ? 'true' : undefined,
  });

  // Base 50m × 20m = 1000㎡ floorplate
  svg.appendChild(s('polygon', {
    points: '340,108 622,252 340,394 58,250',
    fill: 'var(--svg-surface-receded)',
    stroke: 'var(--svg-stroke)',
    'stroke-width': '1.1',
  }));

  const nodes = new Map();
  P05_RENDER_ORDER.forEach((zid) => {
    const sp = P05_ZONE_SPECS[zid];
    const node = makeIsoZoneGroup(sp);
    svg.appendChild(node.g);
    nodes.set(zid, node);
  });

  function update(activeZoneId, exploded) {
    nodes.forEach(({ g, roof, explodeY }, id) => {
      const isFocus = id === activeZoneId;
      g.setAttribute('data-focus', String(isFocus));
      roof.setAttribute('stroke-width', isFocus ? '2.5' : '1.2');
      const lift = (exploded ? explodeY : 0) + (isFocus ? 16 : 0);
      g.style.transform = `translate3d(0, -${lift}px, 0)`;
    });
  }

  return { svg, update };
}

export function mountP05(sec, ch, store, motion) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  // 7-Layer Self-Playing Stage Container (strictly relative + overflow: hidden)
  const stage = h('div', {
    className: 'p05-stage fx-reveal',
    style: '--stagger:1',
    dataset: { m: '', p05Zone: '0' },
  });

  // Z1: Static Base (Zone bg tint + giant watermark)
  const z1Watermark = h('span', { className: 'p05-watermark', text: b.zones[0].watermark });
  const z1 = h('div', { className: 'p05-z1', 'aria-hidden': 'true' }, [z1Watermark]);

  // Z2: WAAPI Liquid Wave Curtain (starts translate3d(0, -118%, 0))
  const z2Watermark = h('span', { className: 'p05-watermark', text: b.zones[0].watermark });
  const z2Fill = h('div', { className: 'p05-z2-fill' }, [z2Watermark]);
  const wavePrimarySvg = s('svg', {
    className: 'p05-wave-strip p05-wave-strip--primary',
    viewBox: '0 0 1440 160',
    preserveAspectRatio: 'none',
  }, [
    s('path', {
      d: 'M0,0 L1440,0 L1440,68 C1320,124 1200,26 1080,84 C960,142 840,32 720,90 C600,148 480,34 360,88 C240,140 120,28 0,76 Z',
      fill: 'var(--p05-incoming-bg, var(--p05-z0))',
    }),
  ]);
  const waveSecondarySvg = s('svg', {
    className: 'p05-wave-strip p05-wave-strip--secondary',
    viewBox: '0 0 1440 160',
    preserveAspectRatio: 'none',
  }, [
    s('path', {
      d: 'M0,0 L1440,0 L1440,86 C1300,22 1160,136 1020,70 C880,14 740,134 600,68 C460,12 320,126 180,66 C80,26 36,92 0,62 Z',
      fill: 'var(--accent-cyan)',
      'fill-opacity': '0.16',
    }),
  ]);
  const z2Waves = h('div', { className: 'p05-z2-waves' }, [waveSecondarySvg, wavePrimarySvg]);
  const z2Curtain = h('div', { className: 'p05-z2-curtain', 'aria-hidden': 'true' }, [z2Fill, z2Waves]);

  // Z3: Mid-Ground Architectural Markings & "沃土/脱颖" Flow Dots (1.25x parallax)
  const z3Svg = s('svg', {
    className: 'p05-z3-svg',
    viewBox: '0 0 1200 560',
    preserveAspectRatio: 'xMidYMid slice',
  }, [
    // Architectural reference hairlines
    s('line', { x1: '40', y1: '52', x2: '1160', y2: '52', stroke: 'var(--line-hairline)', 'stroke-width': '1', 'stroke-dasharray': '4 6' }),
    s('line', { x1: '40', y1: '508', x2: '1160', y2: '508', stroke: 'var(--line-hairline)', 'stroke-width': '1', 'stroke-dasharray': '4 6' }),
    s('line', { x1: '330', y1: '24', x2: '330', y2: '536', stroke: 'var(--line-hairline)', 'stroke-width': '1' }),
    s('line', { x1: '870', y1: '24', x2: '870', y2: '536', stroke: 'var(--line-hairline)', 'stroke-width': '1' }),
  ]);
  const trackFertile = s('path', {
    className: 'p05-z3-path',
    d: 'M240,420 C410,160 660,150 940,390',
    fill: 'none',
    stroke: 'var(--accent-cyan)',
    'stroke-width': '1.25',
    'stroke-opacity': '0.26',
    'stroke-dasharray': '5 6',
  });
  const trackExcel = s('path', {
    className: 'p05-z3-path',
    d: 'M290,155 C500,395 730,385 920,165',
    fill: 'none',
    stroke: 'var(--accent-amber)',
    'stroke-width': '1.25',
    'stroke-opacity': '0.26',
    'stroke-dasharray': '5 6',
  });
  z3Svg.append(trackFertile, trackExcel);

  const z3FertileDots = [0, 1].map(() => {
    const dot = s('circle', { cx: '0', cy: '0', r: '3.2', fill: 'var(--accent-cyan)', opacity: '0' });
    z3Svg.appendChild(dot);
    return dot;
  });
  const z3ExcelDots = [0, 1].map(() => {
    const dot = s('circle', { cx: '0', cy: '0', r: '3.2', fill: 'var(--accent-amber)', opacity: '0' });
    z3Svg.appendChild(dot);
    return dot;
  });
  const z3Track = h('div', { className: 'p05-z3', 'aria-hidden': 'true' }, [z3Svg]);

  // Z5: Foreground Optical DOF Shards (static local blur(5px), 1.7x arc sweep)
  const shard1 = h('span', { className: 'p05-shard p05-shard--1' });
  const shard2 = h('span', { className: 'p05-shard p05-shard--2' });
  const shard3 = h('span', { className: 'p05-shard p05-shard--3' });
  const z5 = h('div', { className: 'p05-z5', 'aria-hidden': 'true' }, [shard1, shard2, shard3]);

  // 3-Column Stage Grid: Z6 Left Info | Z4 Center 2.5D Viewport | Z6 Right Summary
  const zoneBadgeEl = h('span', { className: 'p05-z6-badge num-tabular' });
  const zoneStageTag = h('span', { className: 'meta-tag' });
  const leftTitleEl = h('h3', { className: 'p05-z6-title' });
  const leftAreaEl = h('div', { className: 'p05-z6-area' });
  const leftMetaScale = h('p', { className: 'p05-z6-scale' }, ['总空间 ', areaSpan(b.totalArea), ' · 六区协同']);

  const z6Left = h('div', { className: 'p05-z6-left' }, [
    h('div', { className: 'p05-z6-kicker-row' }, [zoneBadgeEl, zoneStageTag]),
    leftTitleEl,
    leftAreaEl,
    leftMetaScale,
  ]);

  // Z4: Dual-Subject Simultaneous Horizontal Glide Slots
  const outgoingSlot = buildFloorplateSlot('outgoing');
  const incomingSlot = buildFloorplateSlot('incoming');
  const outgoingWrap = h('div', { className: 'p05-z4-slot p05-z4-slot--outgoing' }, [outgoingSlot.svg]);
  const incomingWrap = h('div', { className: 'p05-z4-slot p05-z4-slot--incoming' }, [incomingSlot.svg]);
  const z4Viewport = h('div', { className: 'p05-z4-viewport' }, [
    h('div', { className: 'p05-z4-legend', 'aria-hidden': 'true' }, [
      h('span', {}, [h('i', { className: 'p05-dot-cyan' }), '沃土（普惠）']),
      h('span', {}, [h('i', { className: 'p05-dot-amber' }), '脱颖（特长）']),
    ]),
    h('div', { className: 'p05-z4-slots' }, [outgoingWrap, incomingWrap]),
  ]);

  // Z6 Right Summary Panel (local DOF blur reset during transition)
  const rightEyebrow = h('span', { className: 'p05-z6-eyebrow', text: '核心场景' });
  const rightSummary = h('p', { className: 'p05-z6-summary' });
  const rightTrackNote = h('p', { className: 'p05-z6-track' });
  const z6Right = h('div', { className: 'p05-z6-right' }, [
    rightEyebrow,
    rightSummary,
    rightTrackNote,
  ]);

  const grid3 = h('div', { className: 'p05-grid-v5' }, [z6Left, z4Viewport, z6Right]);

  // Z7: Non-interactive 01/06 progress dots + tabular counter + Single High-Contrast CTA
  const dotEls = b.zones.map((z, idx) => h('span', {
    className: 'p05-progress-dot',
    dataset: { tone: z.tone, active: String(idx === 0) },
    'aria-hidden': 'true',
  }));
  const counterEl = h('span', { className: 'p05-counter num-tabular', text: '01 / 06' });
  const progressRow = h('div', { className: 'p05-progress', 'aria-label': '空间分区自动演播进度' }, [
    h('div', { className: 'p05-progress-dots' }, dotEls),
    counterEl,
  ]);

  const expandBtn = h('button', {
    type: 'button',
    className: 'btn-primary p05-expand-cta',
    'aria-pressed': 'false',
    dataset: { expanded: 'false' },
    onClick: () => store.setState({ p05Exploded: !store.getState().p05Exploded }),
  }, [h('span', { text: inter.ctaLabel })]);

  const expandGuideHost = h('div', { className: 'p05-cta-guide hm-cta-guide' }, [expandBtn]);
  const z7 = h('div', { className: 'p05-z7' }, [progressRow, expandGuideHost]);

  stage.append(z1, z2Curtain, z3Track, z5, grid3, z7);
  body.appendChild(stage);
  inner.appendChild(body);
  sec.appendChild(inner);

  let currentZone = 0;
  let outgoingZone = 0;
  let isTransitioning = false;
  let activeCtx = null;

  function renderTextForZone(zoneIdx) {
    const z = b.zones[zoneIdx] || b.zones[0];
    zoneBadgeEl.textContent = `${String(zoneIdx + 1).padStart(2, '0')} · ${z.numBadge}`;
    zoneStageTag.textContent = z.stage;
    zoneStageTag.className = z.tone === 'amber'
      ? 'meta-tag meta-tag--amber'
      : z.tone === 'neutral'
        ? 'meta-tag meta-tag--neutral'
        : 'meta-tag';

    leftTitleEl.textContent = z.name;
    leftAreaEl.textContent = '';
    leftAreaEl.append(
      areaSpan(z.area),
      h('span', { className: 'p05-z6-pct num-tabular', text: `占 ${z.pct}%` })
    );

    rightSummary.textContent = z.summary;
    rightTrackNote.textContent = z.tone === 'amber'
      ? '脱颖赛道 · 竞赛与真实课题孵化'
      : z.tone === 'neutral'
        ? '专业支撑 · 教研研发与安全运营'
        : '沃土赛道 · 社区普惠常态开放';

    dotEls.forEach((d, i) => d.setAttribute('data-active', String(i === zoneIdx)));
    counterEl.textContent = `${String(zoneIdx + 1).padStart(2, '0')} / 06`;
  }

  function syncExplodedState(state) {
    const exploded = Boolean(state.p05Exploded);
    expandBtn.setAttribute('aria-pressed', String(exploded));
    expandBtn.setAttribute('data-expanded', String(exploded));
    const labelSpan = expandBtn.querySelector('span');
    if (labelSpan) labelSpan.textContent = exploded ? inter.collapseLabel : inter.ctaLabel;
    stage.setAttribute('data-p05-exploded', String(exploded));
    incomingSlot.update(currentZone, exploded);
    outgoingSlot.update(outgoingZone, exploded);
  }

  function resetStageCleanly() {
    isTransitioning = false;
    stage.removeAttribute('data-p05-transition');
    stage.dataset.p05Zone = String(currentZone);
    z1Watermark.textContent = b.zones[currentZone].watermark;

    z2Curtain.style.transform = 'translate3d(0, -118%, 0)';
    wavePrimarySvg.style.transform = '';
    waveSecondarySvg.style.transform = '';

    outgoingWrap.style.transform = '';
    outgoingWrap.style.opacity = '0';
    incomingWrap.style.transform = '';
    incomingWrap.style.opacity = '1';

    z3Track.style.transform = '';
    z3Track.style.opacity = '';
    [shard1, shard2, shard3].forEach((sh) => {
      sh.style.transform = '';
      sh.style.opacity = '';
    });

    leftTitleEl.style.clipPath = 'none';
    leftTitleEl.style.opacity = '1';
    [zoneBadgeEl, zoneStageTag, leftAreaEl, leftMetaScale].forEach((el) => {
      el.style.transform = '';
      el.style.opacity = '1';
    });

    z6Right.style.filter = 'blur(0px)';
    z6Right.style.opacity = '1';
    z6Right.style.transform = '';

    const exploded = Boolean(store.getState().p05Exploded);
    incomingSlot.update(currentZone, exploded);
    outgoingSlot.update(currentZone, exploded);
    renderTextForZone(currentZone);
  }

  function transitionToZone(nextIdx) {
    if (nextIdx === currentZone) return;
    const exploded = Boolean(store.getState().p05Exploded);

    if (!activeCtx || activeCtx.mode === 'off' || !motion?.stageMorph) {
      currentZone = nextIdx;
      outgoingZone = nextIdx;
      resetStageCleanly();
      return;
    }

    // If a previous transition is somehow still winding down, snap it cleanly first
    if (isTransitioning) {
      outgoingZone = currentZone;
    } else {
      outgoingZone = currentZone;
    }

    const prevIdx = currentZone;
    currentZone = nextIdx;
    isTransitioning = true;

    const nextZoneData = b.zones[nextIdx];
    stage.style.setProperty('--p05-incoming-bg', `var(--p05-z${nextIdx})`);
    z2Watermark.textContent = nextZoneData.watermark;

    outgoingSlot.update(prevIdx, exploded);
    incomingSlot.update(nextIdx, exploded);
    outgoingWrap.style.opacity = '1';
    incomingWrap.style.opacity = '0';

    // Update progress dots immediately so Z7 feels responsive
    dotEls.forEach((d, i) => d.setAttribute('data-active', String(i === nextIdx)));
    counterEl.textContent = `${String(nextIdx + 1).padStart(2, '0')} / 06`;

    motion.stageMorph(activeCtx, {
      stageEl: stage,
      outgoingEl: outgoingWrap,
      incomingEl: incomingWrap,
      z3TrackEl: z3Track,
      z5Shards: [shard1, shard2, shard3],
      leftTitleEl,
      leftMetaEls: [zoneBadgeEl, zoneStageTag, leftAreaEl, leftMetaScale],
      rightPanelEl: z6Right,
      curtainOpts: {
        curtainEl: z2Curtain,
        wavePrimaryEl: wavePrimarySvg,
        waveSecondaryEl: waveSecondarySvg,
        duration: 420,
        onFinish() {
          stage.dataset.p05Zone = String(nextIdx);
          z1Watermark.textContent = nextZoneData.watermark;
        },
      },
      onSwapContent() {
        renderTextForZone(nextIdx);
      },
    });

    activeCtx.later(() => {
      isTransitioning = false;
      outgoingWrap.style.opacity = '0';
      incomingWrap.style.opacity = '1';
    }, 860);
  }

  resetStageCleanly();
  syncExplodedState(store.getState());

  store.subscribe((next, prev) => {
    if (next.p05Exploded !== prev.p05Exploded) {
      syncExplodedState(next);
    }
  });

  motion?.register(sec, {
    onPlay(ctx) {
      activeCtx = ctx;
      resetStageCleanly();
      ctx.onStop(() => {
        activeCtx = null;
        resetStageCleanly();
      });

      if (ctx.mode !== 'full') return;
      z3FertileDots.forEach((dot, i) => {
        ctx.flow(dot, trackFertile, { duration: 5400, delay: 400 + i * 2400, iterations: Infinity, samples: 40 });
      });
      z3ExcelDots.forEach((dot, i) => {
        ctx.flow(dot, trackExcel, { duration: 4800, delay: 900 + i * 2200, iterations: Infinity, samples: 38 });
      });
    },
    onStop() {
      activeCtx = null;
      resetStageCleanly();
    },
  });

  motion?.cycle(sec, {
    count: b.zones.length,
    get: () => currentZone,
    set: (i) => transitionToZone(i),
    interval: 4500,
    startDelay: 1400,
    roots: [stage],
    interactive: false,
  });

  motion?.guide(sec, {
    host: expandGuideHost,
    triggerEl: expandBtn,
    key: 'p05-expand',
    text: '查看后高前低立体分层',
    gesture: 'tap',
    delay: 1800,
  });
}
