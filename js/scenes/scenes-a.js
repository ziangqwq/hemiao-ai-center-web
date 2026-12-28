/**
 * scenes-a.js — V6.0.0 Living Scrolltide & Deck Scenes P01–P05
 * - Zero direct rAF / Zero setInterval inside scenes (uses motion.scrollDrive & motion.tween).
 * - Dual-span `㎡` rendering via `.area-pair` (`.num-tabular` + `.area-unit`).
 * - P01: Frameless atrium hero + `开启汇报 →` CTA + passive 4-anchor bar.
 * - P02: Manifesto anchor + 3-line convergence flow + clean 3-column grid.
 * - P03: Desktop scroll pinned sticky stage (`180svh`) self-drawing dual curves & probe.
 * - P04: Desktop scroll pinned sticky stage (`200svh`) + 60fps GPU transform 11-community
 *        ring morph + direct orbital pointer-drag in deck mode (NO boxed range slider!).
 * - P05: Full-bleed desktop scroll pinned sticky stage (`260svh`) with Z1–Z5 strictly
 *        inside `.p05-stage` (`overflow: hidden`), direction-aware dual-SVG wave curtain
 *        & 2.5D blueprint-native exploded-layer toggle + hairline pill.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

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
    if (/^\d+㎡$/.test(p)) frag.appendChild(areaSpan(p.replace('㎡', '')));
    else if (p) frag.appendChild(document.createTextNode(p));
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
    h('p', { className: 'scene-kicker m-up', style: '--m-delay:0ms' }, [
      h('span', { text: ch.kicker }),
      ch.kickerSub ? h('span', { className: 'scene-kicker__sep', 'aria-hidden': 'true', text: '/' }) : null,
      ch.kickerSub ? h('span', { className: 'scene-kicker__sub', text: ch.kickerSub }) : null,
    ]),
    h('h2', { className: 'scene-title m-up', style: '--m-delay:70ms' }, [renderTextWithArea(headline)]),
    summary ? h('p', { className: 'scene-subtitle m-up', style: '--m-delay:140ms' }, [renderTextWithArea(summary)]) : null,
  ]);
}

function makeFooter(ch) {
  if (!ch.footerNote) return null;
  return h('footer', {
    className: 'scene-footer fx-reveal m-up',
    style: '--stagger:3;--m-delay:420ms',
    dataset: { tone: ch.footerNote.tone === 'amber' ? 'amber' : 'cyan' },
  }, [
    h('span', { className: 'scene-footer__label', text: ch.footerNote.label }),
    h('span', {}, [renderTextWithArea(ch.footerNote.body)]),
  ]);
}

/* ==========================================================================
   P01 · Cover — Frameless Atrium Hero + 4-Anchor Bar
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
    h('p', { className: 'p01-subtitle fx-reveal m-up', style: '--stagger:2;--m-delay:300ms' },
      b.subtitleLines.map((line) => h('span', { className: 'm-clip-x', style: '--m-delay:320ms', text: line }))
    ),
    h('div', { className: 'p01-cta-row fx-reveal m-up', style: '--stagger:2;--m-delay:400ms' }, [
      h('button', {
        type: 'button',
        className: 'btn-primary',
        onClick: () => store.setState({ activeChapter: inter.ctaTarget || 'p02' }),
      }, [renderTextWithArea(inter.ctaLabel)]),
    ]),
    h('div', { className: 'p01-meta fx-reveal m-up', style: '--stagger:3;--m-delay:480ms' }, [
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
    interval: 3800,
    startDelay: 1400,
    roots: [right],
    interactive: false,
  });
}

/* ==========================================================================
   P02 · Positioning — Manifesto Anchor + Convergence Flow + Clean 3 Columns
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
  body.appendChild(h('div', { className: 'p02-anchor fx-reveal m-up', style: '--stagger:1;--m-delay:120ms' }, [hero]));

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
      style: `--m-delay:${280 + idx * 110}ms`,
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
    style: '--m-delay:580ms',
    cx: '450',
    cy: '2.5',
    r: '3',
    fill: 'var(--accent-cyan)',
  }));
  body.appendChild(h('div', { className: 'p02-converge-wrap', dataset: { m: '' } }, [convSvg]));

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
      style: `--m-delay:${200 + idx * 90}ms`,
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
    colEls.forEach((el, id) => el.setAttribute('data-active', String(id === focusId)));
    tokenMap.forEach((el, key) => {
      el.classList.toggle('is-lit', focusId === key);
      el.classList.toggle('is-dim', false);
    });
  }
  syncFocus(0);

  motion?.register(sec, {
    onPlay(ctx) {
      if (ctx.mode !== 'full') return;
      convDots.forEach((dot, i) => {
        ctx.flow(dot, convPaths[i].p, {
          duration: 4000,
          delay: 500 + i * 1300,
          iterations: Infinity,
          samples: 36,
          easing: 'cubic-bezier(0.37, 0, 0.63, 1)',
        });
      });
      if (spaceTokenEl) {
        ctx.animate(spaceTokenEl, [
          { transform: 'scale(1)' },
          { transform: 'scale(1.04)' },
          { transform: 'scale(1)' },
        ], { duration: 4200, delay: 900, iterations: Infinity, easing: 'ease-in-out' });
      }
    },
  });

  motion?.cycle(sec, {
    count: pillarIds.length,
    get: () => focusIdx,
    set: (i) => syncFocus(i),
    interval: 3800,
    startDelay: 1600,
    roots: [colsWrap],
    interactive: false,
  });
}

/* ==========================================================================
   P03 · Dual-Curve Window Period — Sticky Pinned Self-Drawing Curves (180svh)
   ========================================================================== */
export function mountP03(sec, ch, store, motion) {
  sec.classList.add('scene--pinned');
  const b = ch.blocks;
  const pin = h('div', { className: 'scene-pin' });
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
        style: `--m-delay:${220 + idx * 90 + bi * 60}ms`,
        text: bl.text,
      });
      ul.appendChild(li);
      bulletEls.push({ el: li, anchor: bl.anchor });
    });
    return h('div', { className: `p03-col ${cls} m-up`, style: `--m-delay:${100 + idx * 90}ms` }, [
      h('span', { className: isAmber ? 'meta-tag meta-tag--amber' : 'meta-tag', style: 'align-self:flex-start', text: data.badge }),
      h('div', { className: 'p03-kpi-row' }, [
        h('span', { className: 'p03-kpi', text: data.kpi }),
        h('span', { className: 'p03-kpi-label', text: data.kpiLabel }),
      ]),
      ul,
    ]);
  }

  cols.append(makeCol(b.policy, 'p03-col--policy', false, 0), makeCol(b.signal, 'p03-col--signal', true, 1));
  body.appendChild(cols);

  const chartWrap = h('div', { className: 'p03-chart-wrap p03-chart-wrap--v6 fx-reveal', style: '--stagger:2' });
  const svg = s('svg', { className: 'p03-svg', viewBox: '0 0 960 190', role: 'img', 'aria-label': '2026至2030双轨时间窗口交汇图' });
  svg.appendChild(s('defs', {}, [
    s('linearGradient', { id: 'v6p03c', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.20' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0' }),
    ]),
    s('linearGradient', { id: 'v6p03a', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      s('stop', { offset: '0%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.20' }),
      s('stop', { offset: '100%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0' }),
    ]),
  ]));

  const goldenRect = s('rect', {
    className: 'p03-golden-band',
    x: '118', y: '22', width: '306', height: '130',
    fill: 'var(--accent-amber-soft)', opacity: '0.68',
  });
  const zLbl = s('text', {
    x: '271', y: '38', 'text-anchor': 'middle',
    fill: 'var(--accent-amber-text)', 'font-size': '12', 'font-weight': '600',
  });
  zLbl.textContent = '2026–2027 成果高可见度窗口';
  svg.append(goldenRect, zLbl);

  svg.appendChild(s('line', {
    x1: '60', y1: '152', x2: '900', y2: '152',
    stroke: 'var(--svg-stroke)', 'stroke-width': '1',
  }));

  const cyanD = 'M60,130 C240,120 440,84 640,56 C760,40 825,34 890,30';
  const cyanArea = s('path', { d: `${cyanD} L890,152 L60,152 Z`, fill: 'url(#v6p03c)' });
  const cyanCurve = s('path', {
    className: 'p03-scrub-path',
    pathLength: '1',
    'stroke-dasharray': '1 1',
    'stroke-dashoffset': '0',
    d: cyanD, fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '2.4', 'stroke-linecap': 'round',
  });

  const amberD = 'M60,54 C200,50 325,56 420,76 C495,94 532,126 560,150 L890,150';
  const amberArea = s('path', { d: `${amberD} L890,152 L60,152 Z`, fill: 'url(#v6p03a)' });
  const amberCurve = s('path', {
    className: 'p03-scrub-path',
    pathLength: '1',
    'stroke-dasharray': '1 1',
    'stroke-dashoffset': '0',
    d: amberD, fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '2.4', 'stroke-linecap': 'round',
  });

  const intersectDot = s('circle', { cx: '458', cy: '86', r: '4.5', fill: 'var(--accent-amber)' });
  const intersectRing = s('circle', { cx: '458', cy: '86', r: '10', fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '1', opacity: '0.6' });

  const probe = s('g', { className: 'p03-probe-v6' }, [
    s('line', { x1: '0', y1: '20', x2: '0', y2: '152', stroke: 'var(--ink-primary)', 'stroke-width': '1.2', 'stroke-dasharray': '3 3' }),
    s('circle', { cx: '0', cy: '152', r: '3.5', fill: 'var(--accent-cyan-text)' }),
  ]);

  svg.append(cyanArea, cyanCurve, amberArea, amberCurve, intersectRing, intersectDot, probe);

  const axisNodes = new Map();
  const anchors = b.anchors || [];
  anchors.forEach((a) => {
    const g = s('g', { className: 'p03-axis-tick' });
    const dot = s('circle', { cx: String(a.x), cy: '152', r: '4.5', fill: a.side === 'policy' ? 'var(--accent-cyan)' : 'var(--accent-amber)' });
    const txt = s('text', { x: String(a.x), y: '176', 'text-anchor': 'middle', fill: 'var(--svg-muted)', 'font-size': '12', 'font-weight': '600', 'font-family': 'var(--font-num)' });
    txt.textContent = a.label;
    g.append(dot, txt);
    svg.appendChild(g);
    axisNodes.set(a.key, { dot, txt, x: a.x });
  });

  chartWrap.appendChild(svg);
  body.appendChild(chartWrap);
  inner.appendChild(body);
  pin.appendChild(inner);
  sec.appendChild(pin);

  function applyProgress(rawP) {
    const p = clamp01(rawP);
    const drawP = clamp01(p / 0.48);
    const offset = (1 - drawP).toFixed(4);
    cyanCurve.style.strokeDashoffset = offset;
    amberCurve.style.strokeDashoffset = offset;
    const areaOp = clamp01((p - 0.14) / 0.35).toFixed(3);
    cyanArea.style.opacity = areaOp;
    amberArea.style.opacity = areaOp;

    const bandP = clamp01((p - 0.20) / 0.34);
    goldenRect.style.transform = `scaleX(${bandP.toFixed(4)})`;
    goldenRect.style.opacity = (0.68 * bandP).toFixed(3);
    zLbl.style.opacity = clamp01((p - 0.32) / 0.25).toFixed(3);

    const crossOp = clamp01((p - 0.40) / 0.20);
    intersectDot.style.opacity = crossOp.toFixed(3);
    intersectRing.style.opacity = (crossOp * 0.65).toFixed(3);

    // Probe glides smoothly across 118 -> 865 during [0.30, 1.0]
    const probeP = clamp01((p - 0.22) / 0.78);
    const px = lerp(118, 865, probeP);
    probe.style.transform = `translate3d(${px.toFixed(2)}px, 0, 0)`;
    probe.style.opacity = p > 0.12 ? '0.92' : '0';

    // Nearest anchor highlight (keep non-matching bullets fully readable)
    let activeKey = null;
    if (p > 0.16) {
      let bestDist = Infinity;
      anchors.forEach((a) => {
        const d = Math.abs(px - a.x);
        if (d < bestDist) {
          bestDist = d;
          activeKey = a.key;
        }
      });
    }
    axisNodes.forEach(({ dot, txt }, k) => {
      dot.setAttribute('r', k === activeKey ? '6.5' : '4.5');
      txt.setAttribute('fill', k === activeKey ? 'var(--svg-ink)' : 'var(--svg-muted)');
    });
    bulletEls.forEach(({ el, anchor }) => {
      el.classList.toggle('is-lit', activeKey === anchor);
      el.classList.remove('is-dim');
    });
  }

  // Initial complete frame (safe for mobile & motion=off)
  applyProgress(1);

  motion?.scrollDrive(sec, applyProgress, { alpha: 0.13, initial: 0 });

  motion?.register(sec, {
    onPlay(ctx) {
      if (store.getState().mode === 'scroll' && window.innerWidth > 860) {
        motion.nudgeScroll();
        return;
      }
      if (store.getState().mode === 'scroll') {
        applyProgress(1);
        return;
      }
      applyProgress(0);
      ctx.tween({
        from: 0,
        to: 1,
        duration: 1800,
        ease: easeOutCubic,
        onUpdate: (v) => applyProgress(v),
      });
    },
    onStop() {
      if (store.getState().mode === 'deck') applyProgress(1);
    },
  });
}

/* ==========================================================================
   P04 · 11-Community Ring Evolution — 60fps GPU Transforms + Orbital Drag
   - NO boxed `<input type="range">`!
   - Pure GPU `rotate(deg) translate3d(0, -r, 0)` on every node.
   - Desktop scroll: sticky pinned stage (`200svh`) scrubs 0 -> 1 reversibly.
   - Deck mode: 60fps damped entrance + direct orbital pointer-drag on SVG ring.
   ========================================================================== */
export function mountP04(sec, ch, store, motion) {
  sec.classList.add('scene--pinned');
  const b = ch.blocks;
  const inter = ch.interactive || {};
  const pin = h('div', { className: 'scene-pin' });
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const grid = h('div', { className: 'p04-grid fx-reveal', style: '--stagger:1' });

  const ringSide = h('div', { className: 'p04-ring-side' });
  const svg = s('svg', {
    className: 'p04-svg p04-svg--interactive',
    viewBox: '0 0 320 320',
    role: 'slider',
    tabindex: '0',
    'aria-label': '东栅11个社区由暑期弧演化为全年常态阵地',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    'aria-valuenow': '0',
  });

  // Faint orbital track
  svg.appendChild(s('circle', {
    cx: '160', cy: '160', r: '118',
    fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-dasharray': '3 6',
  }));

  // Smooth progress ring (pathLength=1, zero CSS transition)
  const arcCircle = s('circle', {
    className: 'p04-arc-v6',
    cx: '160', cy: '160', r: '118',
    pathLength: '1',
    fill: 'none',
    stroke: 'var(--accent-cyan)',
    'stroke-width': '3',
    'stroke-linecap': 'round',
    'stroke-dasharray': '1 1',
    'stroke-dashoffset': '0.84',
    transform: 'rotate(-90 160 160)',
  });
  svg.appendChild(arcCircle);

  // Subtle amber halo behind summer arc
  const summerArcHint = s('circle', {
    cx: '160', cy: '160', r: '118',
    pathLength: '1',
    fill: 'none',
    stroke: 'var(--accent-amber)',
    'stroke-width': '3',
    'stroke-linecap': 'round',
    'stroke-dasharray': '0.24 1',
    'stroke-dashoffset': '0.12',
    transform: 'rotate(-90 160 160)',
  });
  svg.appendChild(summerArcHint);

  // 11 community nodes centered at (160, 160) driven PURELY by GPU transform!
  const nodes = [];
  for (let i = 0; i < 11; i++) {
    const startDeg = -58 + (i / 10) * 116; // tight summer arc at top
    const endDeg = (i / 11) * 360; // balanced 360° full-year ring
    const isAmber = i % 3 === 0;
    const nodeG = s('g', { className: 'p04-gpu-node' });
    // Spoke hairline from center (length scaled smoothly via r)
    const spoke = s('line', {
      x1: '0', y1: '-48', x2: '0', y2: '-114',
      stroke: isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)',
      'stroke-width': '1',
      'stroke-opacity': '0.28',
    });
    const halo = s('circle', {
      cx: '0', cy: '-118', r: '10',
      fill: isAmber ? 'var(--accent-amber-soft)' : 'var(--accent-cyan-soft)',
    });
    const dot = s('circle', {
      cx: '0', cy: '-118', r: '5.5',
      fill: isAmber ? 'var(--accent-amber)' : 'var(--accent-cyan)',
    });
    nodeG.append(spoke, halo, dot);
    svg.appendChild(nodeG);
    nodes.push({ g: nodeG, spoke, halo, dot, startDeg, endDeg });
  }

  // Center hub with crossfading labels
  const hubCircle = s('circle', {
    cx: '160', cy: '160', r: '48',
    fill: 'var(--svg-surface)', stroke: 'var(--accent-amber)', 'stroke-width': '1.6',
  });
  const hubSummer = s('g', { className: 'p04-hub-group' }, [
    (() => {
      const t = s('text', { x: '160', y: '155', 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '14', 'font-weight': '700' });
      t.textContent = '禾苗之夏';
      return t;
    })(),
    (() => {
      const t = s('text', { x: '160', y: '175', 'text-anchor': 'middle', fill: 'var(--accent-amber-text)', 'font-size': '11.5', 'font-weight': '600' });
      t.textContent = '暑期短期弧';
      return t;
    })(),
  ]);
  const hubFull = s('g', { className: 'p04-hub-group' }, [
    (() => {
      const t = s('text', { x: '160', y: '155', 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '14', 'font-weight': '700' });
      t.textContent = '禾苗智创';
      return t;
    })(),
    (() => {
      const t = s('text', { x: '160', y: '175', 'text-anchor': 'middle', fill: 'var(--accent-cyan-text)', 'font-size': '11.5', 'font-weight': '600' });
      t.textContent = '360° 全年阵地';
      return t;
    })(),
  ]);
  svg.append(hubCircle, hubSummer, hubFull);
  ringSide.appendChild(svg);

  // Subtle unboxed readout + contextual hint
  const pctBadge = h('span', { className: 'p04-readout-pct num-tabular', text: '0%' });
  const hintLabel = h('span', { className: 'p04-readout-hint', text: inter.dragHint || '在星环上左右拨动，查看升级前后对比' });
  const readoutRow = h('div', { className: 'p04-readout' }, [
    h('span', { className: 'scrub-hint' }, [
      h('span', { className: 'scrub-hint__dot', 'aria-hidden': 'true' }),
      hintLabel,
    ]),
    pctBadge,
  ]);
  ringSide.appendChild(readoutRow);

  // Clean hairline 5-dimension comparison ledger (no grey pill boxes)
  const ledger = h('div', { className: 'p04-ledger p04-ledger--v6' }, [
    h('div', { className: 'p04-thead' }, [
      h('span', { text: b.headers[0] }),
      h('span', { text: b.headers[1] }),
      h('span', { text: b.headers[2] }),
    ]),
  ]);

  const rowEls = b.rows.map((r) => {
    const row = h('div', { className: 'p04-row p04-row--v6' }, [
      h('span', { className: 'p04-dim', text: r.dim }),
      h('span', { className: 'p04-old-v6', text: r.oldVal }),
      h('span', { className: 'p04-new-v6' }, [
        h('span', { className: 'p04-arrow', 'aria-hidden': 'true', text: '→' }),
        h('span', {}, [renderTextWithArea(r.newVal)]),
      ]),
    ]);
    ledger.appendChild(row);
    return row;
  });

  grid.append(ringSide, ledger);
  body.appendChild(grid);
  inner.appendChild(body);
  pin.appendChild(inner);
  sec.appendChild(pin);

  let currentP = 0;
  let activeTween = null;

  function applyMorph(rawP) {
    const p = clamp01(rawP);
    currentP = p;
    const pct = Math.round(p * 100);
    pctBadge.textContent = `${pct}%`;
    svg.setAttribute('aria-valuenow', String(pct));

    arcCircle.style.strokeDashoffset = (1 - (0.04 + 0.96 * p)).toFixed(4);
    arcCircle.style.opacity = clamp01(p * 1.4).toFixed(3);
    summerArcHint.style.opacity = (1 - p * 0.92).toFixed(3);

    hubCircle.style.stroke = p >= 0.45 ? 'var(--accent-cyan)' : 'var(--accent-amber)';
    hubSummer.style.opacity = clamp01(1 - p * 2.1).toFixed(3);
    hubFull.style.opacity = clamp01((p - 0.35) * 2.1).toFixed(3);

    // Pure GPU transform: rotate around SVG center (160, 160)
    const spokeScale = (0.72 + 0.28 * p).toFixed(3);
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const deg = lerp(n.startDeg, n.endDeg, p);
      n.g.style.transform = `translate(160px, 160px) rotate(${deg.toFixed(2)}deg)`;
      n.spoke.style.transform = `scaleY(${spokeScale})`;
      n.spoke.style.opacity = (0.28 + 0.52 * p).toFixed(3);
      const rScale = (0.86 + 0.14 * p).toFixed(3);
      n.dot.style.transform = `scale(${rScale})`;
    }

    rowEls.forEach((el, i) => {
      const threshold = 0.14 + i * 0.17;
      el.classList.toggle('is-upgraded', p >= threshold);
    });
  }

  function updateHintCopy() {
    const scrollPinned = store.getState().mode === 'scroll' && window.innerWidth > 860;
    hintLabel.textContent = scrollPinned
      ? (inter.scrollHint || '向下滚动，连成 360° 全年阵地')
      : (inter.dragHint || '在星环上左右拨动，查看升级前后对比');
  }

  // Orbital pointer drag (horizontal & angular feel, works smoothly on mouse & touch)
  let dragging = false;
  let dragStartX = 0;
  let dragStartP = 0;

  function animateTo(targetP, duration = 260) {
    activeTween?.cancel?.();
    activeTween = motion?.tween({
      from: currentP,
      to: clamp01(targetP),
      duration,
      ease: easeOutCubic,
      onUpdate: (v) => applyMorph(v),
      onDone: () => { store.setState({ p04Progress: Math.round(currentP * 100) }); },
    });
  }

  svg.addEventListener('pointerdown', (e) => {
    if (store.getState().mode === 'scroll' && window.innerWidth > 860) return;
    dragging = true;
    dragStartX = e.clientX;
    dragStartP = currentP;
    activeTween?.cancel?.();
    svg.classList.add('is-dragging');
    svg.setPointerCapture?.(e.pointerId);
  });

  svg.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    const nextP = clamp01(dragStartP + dx / 180);
    applyMorph(nextP);
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    svg.classList.remove('is-dragging');
    store.setState({ p04Progress: Math.round(currentP * 100) });
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);

  svg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      animateTo(currentP + 0.2, 260);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      animateTo(currentP - 0.2, 260);
    }
  });

  updateHintCopy();
  applyMorph(window.innerWidth <= 860 ? 1 : 0);

  motion?.scrollDrive(sec, (p) => {
    updateHintCopy();
    applyMorph(p);
  }, { alpha: 0.13, initial: 0 });

  motion?.register(sec, {
    onPlay(ctx) {
      updateHintCopy();
      if (store.getState().mode === 'scroll' && window.innerWidth > 860) {
        motion.nudgeScroll();
        return;
      }
      if (store.getState().mode === 'scroll') {
        applyMorph(1);
        return;
      }
      applyMorph(0);
      activeTween?.cancel?.();
      activeTween = ctx.tween({
        from: 0,
        to: 1,
        duration: 1650,
        ease: easeOutCubic,
        onUpdate: (v) => applyMorph(v),
        onDone: () => store.setState({ p04Progress: 100 }),
      });
    },
    onStop() {
      activeTween?.cancel?.();
      activeTween = null;
    },
  });
}

/* ==========================================================================
   P05 · Full-Bleed Sticky Liquid Wave + 2.5D Architectural Stage (260svh)
   - Z1–Z5 strictly contained inside `.p05-stage` (`overflow: hidden`).
   - Direction-aware dual-SVG liquid wave curtain on every zone switch.
   - Exploded 2.5D toggle integrated on the blueprint itself + subtle hairline pill.
   ========================================================================== */
const P05_ZONE_SPECS = [
  { id: 0, x: 10, y: 10, w: 92, d: 86, h: 24, amber: false, label: '01 展厅', area: '150㎡', explode: 52 },
  { id: 1, x: 112, y: 10, w: 120, d: 106, h: 36, amber: false, label: '02 2A·2B', area: '250㎡', explode: 34 },
  { id: 2, x: 10, y: 106, w: 108, d: 112, h: 30, amber: false, label: '03 创客工坊', area: '200㎡', explode: 20 },
  { id: 3, x: 128, y: 126, w: 104, d: 92, h: 42, amber: true, label: '04 孵化竞赛', area: '150㎡', explode: 10 },
  { id: 4, x: 242, y: 10, w: 68, d: 112, h: 20, amber: false, label: '05 家长区', area: '150㎡', explode: 40 },
  { id: 5, x: 242, y: 132, w: 68, d: 86, h: 18, amber: false, label: '06 教研区', area: '100㎡', explode: 4 },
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

  const g = s('g', { className: 'p05-iso-zone', 'data-zone-id': String(sp.id) });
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
    className: 'p05-iso-roof',
    points: `${p0.join(',')} ${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`,
    fill: topFill,
    stroke,
    'stroke-width': '1.4',
  });

  const t1 = s('text', {
    x: String(cx), y: String(cy - 3), 'text-anchor': 'middle',
    fill: 'var(--svg-ink)', 'font-size': '13', 'font-weight': '700',
  });
  t1.textContent = sp.label;

  const t2 = s('text', {
    x: String(cx), y: String(cy + 13), 'text-anchor': 'middle',
    fill: sp.amber ? 'var(--accent-amber-text)' : 'var(--accent-cyan-text)',
    'font-size': '11.5', 'font-weight': '600', 'font-family': 'var(--font-num)',
  });
  t2.textContent = sp.area;

  g.append(sideL, sideR, roof, t1, t2);
  return { g, roof, explodeY: sp.explode, id: sp.id };
}

function buildFloorplateSlot(slotRole) {
  const svg = s('svg', {
    className: `p05-iso-svg p05-iso-svg--${slotRole}`,
    viewBox: '0 0 680 416',
    role: slotRole === 'incoming' ? 'img' : undefined,
    'aria-label': slotRole === 'incoming' ? '1000平方米六大功能区2.5D等轴测空间模型' : undefined,
    'aria-hidden': slotRole === 'outgoing' ? 'true' : undefined,
  });

  svg.appendChild(s('polygon', {
    points: '340,108 622,252 340,394 58,250',
    fill: 'var(--svg-surface-receded)',
    stroke: 'var(--svg-stroke)',
    'stroke-width': '1.1',
  }));

  const nodes = new Map();
  P05_RENDER_ORDER.forEach((zid) => {
    const node = makeIsoZoneGroup(P05_ZONE_SPECS[zid]);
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
  sec.classList.add('scene--pinned');
  const b = ch.blocks;
  const inter = ch.interactive || {};
  const pin = h('div', { className: 'scene-pin' });
  const inner = h('div', { className: 'scene-inner scene-inner--p05' });
  inner.appendChild(makeHeader(ch));

  const stage = h('div', {
    className: 'p05-stage p05-stage--bleed fx-reveal',
    style: '--stagger:1',
    dataset: { m: '', p05Zone: '0' },
  });

  // Z1: Static Base + Giant Watermark
  const z1Watermark = h('span', { className: 'p05-watermark', text: b.zones[0].watermark });
  const z1 = h('div', { className: 'p05-z1', 'aria-hidden': 'true' }, [z1Watermark]);

  // Z2: Dual-Layer SVG Liquid Wave Curtain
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

  // Z3: Mid-ground architectural tracks & flow dots
  const z3Svg = s('svg', {
    className: 'p05-z3-svg',
    viewBox: '0 0 1200 560',
    preserveAspectRatio: 'xMidYMid slice',
  }, [
    s('line', { x1: '40', y1: '52', x2: '1160', y2: '52', stroke: 'var(--line-hairline)', 'stroke-width': '1', 'stroke-dasharray': '4 6' }),
    s('line', { x1: '40', y1: '508', x2: '1160', y2: '508', stroke: 'var(--line-hairline)', 'stroke-width': '1', 'stroke-dasharray': '4 6' }),
  ]);
  const trackFertile = s('path', {
    className: 'p05-z3-path',
    d: 'M240,420 C410,160 660,150 940,390',
    fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '1.25', 'stroke-opacity': '0.26', 'stroke-dasharray': '5 6',
  });
  const trackExcel = s('path', {
    className: 'p05-z3-path',
    d: 'M290,155 C500,395 730,385 920,165',
    fill: 'none', stroke: 'var(--accent-amber)', 'stroke-width': '1.25', 'stroke-opacity': '0.26', 'stroke-dasharray': '5 6',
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

  // Z5: Foreground DOF shards
  const shard1 = h('span', { className: 'p05-shard p05-shard--1' });
  const shard2 = h('span', { className: 'p05-shard p05-shard--2' });
  const shard3 = h('span', { className: 'p05-shard p05-shard--3' });
  const z5 = h('div', { className: 'p05-z5', 'aria-hidden': 'true' }, [shard1, shard2, shard3]);

  // Left Info Column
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

  // Center 2.5D Isometric Viewport (clickable to toggle exploded perspective!)
  const outgoingSlot = buildFloorplateSlot('outgoing');
  const incomingSlot = buildFloorplateSlot('incoming');
  const outgoingWrap = h('div', { className: 'p05-z4-slot p05-z4-slot--outgoing' }, [outgoingSlot.svg]);
  const incomingWrap = h('div', { className: 'p05-z4-slot p05-z4-slot--incoming' }, [incomingSlot.svg]);
  const toggleExplode = () => store.setState({ p05Exploded: !store.getState().p05Exploded });

  const z4Slots = h('div', {
    className: 'p05-z4-slots p05-z4-slots--interactive',
    role: 'button',
    tabindex: '0',
    'aria-label': '点击切换建筑 2.5D 平面与立体分层视图',
    onClick: toggleExplode,
    onKeydown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleExplode();
      }
    },
  }, [outgoingWrap, incomingWrap]);

  const z4Viewport = h('div', { className: 'p05-z4-viewport' }, [
    h('div', { className: 'p05-z4-legend', 'aria-hidden': 'true' }, [
      h('span', {}, [h('i', { className: 'p05-dot-cyan' }), '沃土（普惠）']),
      h('span', {}, [h('i', { className: 'p05-dot-amber' }), '脱颖（特长）']),
    ]),
    z4Slots,
    h('p', { className: 'p05-blueprint-hint', text: '轻点建筑模型，切换平面 / 立体分层透视' }),
  ]);

  // Right Summary Column + minimal hairline pill toggle
  const flatBtn = h('button', {
    type: 'button',
    className: 'p05-view-pill__btn',
    'aria-pressed': 'true',
    text: inter.flatLabel || '平面视图',
    onClick: () => store.setState({ p05Exploded: false }),
  });
  const explodeBtn = h('button', {
    type: 'button',
    className: 'p05-view-pill__btn',
    'aria-pressed': 'false',
    text: inter.explodedLabel || '立体分层',
    onClick: () => store.setState({ p05Exploded: true }),
  });
  const viewPill = h('div', { className: 'p05-view-pill', role: 'group', 'aria-label': '空间透视切换' }, [flatBtn, explodeBtn]);

  const rightEyebrow = h('span', { className: 'p05-z6-eyebrow', text: '功能定位' });
  const rightSummary = h('p', { className: 'p05-z6-summary' });
  const rightTrackNote = h('p', { className: 'p05-z6-track' });
  const z6Right = h('div', { className: 'p05-z6-right p05-z6-right--clean' }, [
    h('div', { className: 'p05-z6-right-head' }, [rightEyebrow, viewPill]),
    rightSummary,
    rightTrackNote,
  ]);

  const grid3 = h('div', { className: 'p05-grid-v5 p05-grid-v6' }, [z6Left, z4Viewport, z6Right]);

  // Z7: Clean clickable 01/06 progress dots + continuous hairline scroll bar
  const dotBtns = b.zones.map((z, idx) => h('button', {
    type: 'button',
    className: 'p05-progress-dot p05-progress-dot--btn',
    dataset: { tone: z.tone, active: String(idx === 0) },
    'aria-label': `查看分区 ${String(idx + 1).padStart(2, '0')} ${z.name}`,
    onClick: () => transitionToZone(idx),
  }));
  const counterEl = h('span', { className: 'p05-counter num-tabular', text: '01 / 06' });
  const scrollHint = h('span', { className: 'p05-z7-hint', text: '滚动或点选切换六大功能区' });
  const z7LineFill = h('span', { className: 'p05-z7-fill', 'aria-hidden': 'true' });
  const z7 = h('div', { className: 'p05-z7 p05-z7--clean' }, [
    h('div', { className: 'p05-progress' }, [
      h('div', { className: 'p05-progress-dots' }, dotBtns),
      counterEl,
    ]),
    scrollHint,
    z7LineFill,
  ]);

  stage.append(z1, z2Curtain, z3Track, z5, grid3, z7);
  inner.appendChild(stage);
  pin.appendChild(inner);
  sec.appendChild(pin);

  let currentZone = 0;
  let outgoingZone = 0;
  let activeCtx = null;
  let activeMorph = null;

  function renderTextForZone(zoneIdx) {
    const z = b.zones[zoneIdx] || b.zones[0];
    zoneBadgeEl.textContent = `${z.numBadge} / 06`;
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
        ? '运营保障 · 教研研发与安全巡检'
        : '沃土赛道 · 面向社区与学校常态开放';

    dotBtns.forEach((d, i) => d.setAttribute('data-active', String(i === zoneIdx)));
    counterEl.textContent = `${String(zoneIdx + 1).padStart(2, '0')} / 06`;
  }

  function syncExplodedState(state) {
    const exploded = Boolean(state.p05Exploded);
    flatBtn.setAttribute('aria-pressed', String(!exploded));
    explodeBtn.setAttribute('aria-pressed', String(exploded));
    stage.setAttribute('data-p05-exploded', String(exploded));
    incomingSlot.update(currentZone, exploded);
    outgoingSlot.update(outgoingZone, exploded);
  }

  function resetStageCleanly() {
    activeMorph?.cancel?.();
    activeMorph = null;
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
    const clamped = Math.max(0, Math.min(b.zones.length - 1, nextIdx));
    if (clamped === currentZone) return;
    const dir = clamped > currentZone ? 1 : -1;
    const exploded = Boolean(store.getState().p05Exploded);

    // Cancel any in-flight wave cleanly so fast scrolling never jams
    if (activeMorph) {
      activeMorph.cancel();
      activeMorph = null;
    }

    if (motion?.mode === 'off' || !motion?.stageMorph) {
      currentZone = clamped;
      outgoingZone = clamped;
      resetStageCleanly();
      return;
    }

    const prevIdx = currentZone;
    outgoingZone = prevIdx;
    currentZone = clamped;

    const nextZoneData = b.zones[clamped];
    stage.style.setProperty('--p05-incoming-bg', `var(--p05-z${clamped})`);
    z2Watermark.textContent = nextZoneData.watermark;

    outgoingSlot.update(prevIdx, exploded);
    incomingSlot.update(clamped, exploded);
    outgoingWrap.style.opacity = '1';
    incomingWrap.style.opacity = '0';

    activeMorph = motion.stageMorph(activeCtx, {
      stageEl: stage,
      outgoingEl: outgoingWrap,
      incomingEl: incomingWrap,
      z3TrackEl: z3Track,
      z5Shards: [shard1, shard2, shard3],
      leftTitleEl,
      leftMetaEls: [zoneBadgeEl, zoneStageTag, leftAreaEl, leftMetaScale],
      rightPanelEl: z6Right,
      dir,
      curtainOpts: {
        curtainEl: z2Curtain,
        wavePrimaryEl: wavePrimarySvg,
        waveSecondaryEl: waveSecondarySvg,
        duration: 420,
        onFinish() {
          stage.dataset.p05Zone = String(clamped);
          z1Watermark.textContent = nextZoneData.watermark;
          dotBtns.forEach((d, i) => d.setAttribute('data-active', String(i === clamped)));
          counterEl.textContent = `${String(clamped + 1).padStart(2, '0')} / 06`;
        },
      },
      onSwapContent() {
        renderTextForZone(clamped);
      },
    });
  }

  resetStageCleanly();
  z7LineFill.style.transform = `scaleX(${(1 / b.zones.length).toFixed(4)})`;
  syncExplodedState(store.getState());

  store.subscribe((next, prev) => {
    if (next.p05Exploded !== prev.p05Exploded) syncExplodedState(next);
  });

  motion?.scrollDrive(sec, (p) => {
    z7LineFill.style.transform = `scaleX(${Math.max(1 / b.zones.length, p).toFixed(4)})`;
    const targetZone = Math.min(b.zones.length - 1, Math.floor(p * b.zones.length));
    if (targetZone !== currentZone) {
      transitionToZone(targetZone);
    }
  }, { alpha: 0.18, initial: 0 });

  motion?.register(sec, {
    onPlay(ctx) {
      activeCtx = ctx;
      resetStageCleanly();
      ctx.onStop(() => {
        activeMorph?.cancel?.();
        activeMorph = null;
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
      activeMorph?.cancel?.();
      activeMorph = null;
      activeCtx = null;
    },
  });

  // AutoCycle ONLY in deck mode (in scroll mode, user's wheel drives zones!)
  motion?.cycle(sec, {
    count: b.zones.length,
    get: () => currentZone,
    set: (i) => transitionToZone(i),
    interval: 4500,
    startDelay: 1400,
    roots: [stage],
    interactive: false,
    enabled: () => store.getState().mode === 'deck',
  });
}
