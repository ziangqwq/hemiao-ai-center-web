/**
 * scenes-b.js — V12.0.0 Macro Architectural Theater P06–P09
 * - P06: Full-Card Color-Field Relay × Arrow Bridges × 3.5px Return Conduit & Role Lift
 * - P07: Towering 20/64/112px Architectural Plinth Columns × 2.5px Polyline Light Bridge
 * - P08: Upper 47-Cell Architectural Grid Wall + 3 Beam Cards; Bottom Yellow Highlighter UNTOUCHED
 * - P09: 3px Cleave Pillar + Wide Dual-Camp Split + 4 Heavy Vermilion Defense Gates
 * - Zero direct rAF / Zero setInterval / Zero layout reads inside render(p).
 * - All SVG <defs> IDs globally unique per scene (p06-*, p07-*, p08-*, p09-*).
 */
import {
  easeSpring,
  easeSnapClick,
  gaussianWave,
  setGradientSweep,
  lerpPathPoints,
  applyGlint,
  applyWatermarkDrift,
} from '../core/motion.js?v=14.1.0';

const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (p, a, b) => clamp01((p - a) / Math.max(0.001, b - a));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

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
  const headline = ch.headline || ch.title;
  const summary = ch.shortSummary ?? ch.subtitle;
  return h('header', { className: 'scene-header' }, [
    h('p', { className: 'scene-kicker' }, [
      h('span', { text: ch.kicker }),
      ch.kickerSub ? h('span', { className: 'scene-kicker__sep', 'aria-hidden': 'true', text: '/' }) : null,
      ch.kickerSub ? h('span', { className: 'scene-kicker__sub', text: ch.kickerSub }) : null,
    ]),
    h('h2', { className: 'scene-title' }, [renderTextWithArea(headline)]),
    summary ? h('p', { className: 'scene-subtitle' }, [renderTextWithArea(summary)]) : null,
  ]);
}

function applyLift(el, t, dy = 12) {
  if (!el) return;
  const e = easeOut(clamp01(t));
  const y = (1 - e) * dy;
  const tf = Math.abs(y) < 0.04 ? 'translate3d(0px, 0px, 0px)' : `translate3d(0px, ${y.toFixed(2)}px, 0px)`;
  if (el._liftTf !== tf) {
    el._liftTf = tf;
    el.style.transform = tf;
  }
  if (el._liftOp !== '1') {
    el._liftOp = '1';
    el.style.opacity = '1';
  }
}

/* ==========================================================================
   P06 · Closed Loop (1080ms) — Precision Piano-Key Relay × Lower Return Circuit
   ========================================================================== */
export function mountP06(sec, ch, _store, motion) {
  const b = ch.blocks;
  const watermark = h('span', { className: 'scene-watermark', 'aria-hidden': 'true', text: '01—04' });
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body' });

  const railNeedle = h('span', { className: 'p06-rail-needle', 'aria-hidden': 'true' });
  const railTrack = h('div', { className: 'p06-rail-track', 'aria-hidden': 'true' }, [railNeedle]);
  const arrowBridges = [0, 1, 2].map((idx) =>
    s('svg', {
      className: `p06-arrow-bridge p06-arrow-bridge--${idx}`,
      viewBox: '0 0 36 16',
      fill: 'none',
      'aria-hidden': 'true',
    }, [
      s('path', { d: 'M2,8 L30,8 M24,3 L31,8 L24,13', stroke: idx === 2 ? 'var(--accent-amber)' : 'var(--accent-cyan-text)', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    ])
  );
  const track = h('div', { className: 'p06-track-line p06-track-v7' });
  const nodeRings = [];
  const stepBeams = [];
  const stepWashes = [];
  const bigNums = [];
  let originRing1 = null;
  let originRing2 = null;
  const colEls = b.steps.map((st, idx) => {
    const beam = h('span', { className: 'p06-step-beam', 'aria-hidden': 'true' });
    const wash = h('span', { className: 'p06-step-wash', 'aria-hidden': 'true' });
    const bigNum = h('span', { className: 'p06-col-bignum', 'aria-hidden': 'true', text: st.num });
    const nRing = h('span', { className: 'p06-node-ring', 'aria-hidden': 'true' });
    stepBeams.push(beam);
    stepWashes.push(wash);
    bigNums.push(bigNum);
    nodeRings.push(nRing);

    const badge = h('span', { className: 'p06-node', text: st.num });
    const nodeChildren = [nRing, badge];
    if (idx === 0) {
      originRing1 = h('span', { className: 'p06-origin-ring p06-origin-ring--1', 'aria-hidden': 'true' });
      originRing2 = h('span', { className: 'p06-origin-ring p06-origin-ring--2', 'aria-hidden': 'true' });
      nodeChildren.push(originRing1, originRing2);
    }
    const nodeWrap = h('span', { className: 'p06-node-wrap' }, nodeChildren);

    const col = h('article', {
      className: 'p06-col p06-col--v6',
      dataset: { tone: st.tone, active: String(idx === 0) },
    }, [
      beam,
      wash,
      bigNum,
      nodeWrap,
      h('h3', { className: 'p06-col__title', text: st.title }),
      h('p', { className: 'p06-col__body', text: st.body }),
      h('div', { className: 'p06-col__foot', text: st.bottomLine }),
    ]);
    track.appendChild(col);
    return col;
  });
  const trackStage = h('div', { className: 'p06-track-stage' }, [railTrack, ...arrowBridges, track]);
  body.appendChild(trackStage);

  // Lower Dual-Track Return Conduit (structural trough + bold 3.5px cyan/amber pulse 04 -> 01)
  const returnGrad = s('linearGradient', { id: 'p06-grad-return', x1: '100%', y1: '0%', x2: '0%', y2: '0%' }, [
    s('stop', { offset: '0%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.98' }),
    s('stop', { offset: '50%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '1' }),
    s('stop', { offset: '100%', 'stop-color': 'var(--accent-cyan-text)', 'stop-opacity': '1' }),
  ]);
  const returnBusD = 'M875,6 L875,30 C875,40 868,40 858,40 L142,40 C132,40 125,40 125,30 L125,6';
  const busTrough = s('path', { d: returnBusD, fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-width': '7', 'stroke-opacity': '0.18', 'stroke-linecap': 'round' });
  const busTrack = s('path', { d: returnBusD, fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-width': '1.2', 'stroke-opacity': '0.45' });
  const busPulse = s('path', {
    className: 'p06-return-bus p06-scrub-path',
    pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
    d: returnBusD, fill: 'none', stroke: 'url(#p06-grad-return)', 'stroke-width': '3.5', 'stroke-linecap': 'round',
  });
  const probeXs = [167, 500, 833];
  const probePaths = probeXs.map((px) =>
    s('line', {
      className: 'p06-probe-tap',
      pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
      x1: String(px), y1: '40', x2: String(px), y2: '64',
      stroke: 'var(--accent-cyan-text)', 'stroke-width': '2',
    })
  );
  const loopSvg = s('svg', { className: 'p06-loop-svg', viewBox: '0 0 1000 64', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [
    s('defs', {}, [returnGrad]),
    busTrough,
    busTrack,
    busPulse,
    ...probePaths,
    ...[125, 375, 625, 875].map((x, idx) =>
      s('circle', { cx: String(x), cy: '6', r: '3.8', fill: idx === 3 ? 'var(--accent-amber)' : 'var(--accent-cyan)' })
    ),
  ]);
  body.appendChild(h('div', { className: 'p06-loop-wrap' }, [loopSvg]));

  const rolesWrap = h('div', { className: 'p06-roles' });
  const roleBrows = [];
  const roleFills = [];
  const roleCards = b.roles.map((r) => {
    const fill = h('span', { className: 'p06-role-fill', 'aria-hidden': 'true' });
    const brow = h('span', { className: 'p06-role-brow', 'aria-hidden': 'true' });
    roleFills.push(fill);
    roleBrows.push(brow);
    const card = h('div', { className: 'p06-role-card', dataset: { stepHit: 'false' } }, [
      fill,
      brow,
      h('span', { className: 'p06-role-lead' }, [
        h('span', { className: 'p06-role-light', 'aria-hidden': 'true' }),
        h('span', {}, [h('strong', { text: `${r.role}：` }), r.desc]),
      ]),
      h('span', { className: 'meta-tag meta-tag--neutral', text: `第 ${r.stepIds.join('·')} 步` }),
    ]);
    rolesWrap.appendChild(card);
    return { card, stepIds: r.stepIds };
  });
  body.appendChild(rolesWrap);

  inner.appendChild(body);
  sec.append(watermark, inner);

  motion?.registerBeat(sec, {
    duration: 1100,
    render(p) {
      applyWatermarkDrift(watermark, p, { dx: 16, scaleFrom: 1.04 });
      applyLift(header, seg(p, 0, 0.30), 8);

      // Stage 1 (0 -> 0.56): Macro Full-Card Color-Field Relay + Arrow Bridges
      const railP = seg(p, 0, 0.56);
      const needleFade = railP <= 0.01 || p >= 0.60 ? 0 : 1 - seg(p, 0.54, 0.60);
      railNeedle.style.opacity = needleFade.toFixed(3);
      railNeedle.style.transform = `translate3d(${(-100 + railP * 520).toFixed(1)}%, 0px, 0px)`;

      const needleNorm = railP;
      const waveAmp = railP > 0.01 && p < 0.66 ? 1 - seg(p, 0.54, 0.66) : 0;
      colEls.forEach((col, i) => {
        const hitAt = 0.04 + i * 0.13;
        const beamP = easeOut(seg(p, hitAt, hitAt + 0.16));
        stepBeams[i].style.transform = `scaleX(${beamP.toFixed(4)})`;
        stepWashes[i].style.opacity = beamP.toFixed(3);
        const lift = gaussianWave(i / 3, needleNorm, 0.22) * waveAmp;
        const dy = -14 * lift;
        const sc = 1 + 0.02 * lift;
        col.style.transform = Math.abs(dy) < 0.05 && Math.abs(sc - 1) < 0.001
          ? 'translate3d(0px, 0px, 0px) scale(1)'
          : `translate3d(0px, ${dy.toFixed(2)}px, 0px) scale(${sc.toFixed(4)})`;
        col.setAttribute('data-active', String(p >= hitAt && (p < hitAt + 0.20 || (i === 3 && p >= 0.50))));
        bigNums[i].style.opacity = (0.10 + 0.22 * lift + 0.06 * beamP).toFixed(3);
        bigNums[i].style.transform = `scale(${(1 + 0.08 * lift).toFixed(3)})`;
        const rotP = easeOut(seg(p, hitAt, hitAt + 0.20));
        nodeRings[i].style.transform = `rotate(${(rotP * 90).toFixed(1)}deg)`;
      });
      arrowBridges.forEach((ab, i) => {
        const hitAt = 0.10 + i * 0.13;
        const ap = seg(p, hitAt, hitAt + 0.16);
        ab.style.opacity = (0.28 + 0.72 * Math.sin(ap * Math.PI) + (p >= hitAt + 0.16 ? 0.42 : 0)).toFixed(3);
        ab.style.transform = `translate3d(${(easeOut(ap) * 4).toFixed(2)}px, 0px, 0px) scale(${(1 + 0.18 * Math.sin(ap * Math.PI)).toFixed(3)})`;
      });

      // Stage 2 (0.52 -> 0.98): Bold 3.5px Dual-Track Return Conduit + Role Card Fill & Lift
      const busP = easeOut(seg(p, 0.52, 0.92));
      busPulse.style.opacity = busP <= 0.01 ? '0' : '1';
      busPulse.style.strokeDashoffset = (1 - busP).toFixed(4);

      const probeOrder = [2, 1, 0]; // 码赛客(3-4) -> 学校(1-2) -> 街道(1-4)
      probeOrder.forEach((cardIdx, seqIdx) => {
        const pStart = 0.56 + seqIdx * 0.10;
        const tapP = easeOut(seg(p, pStart, pStart + 0.13));
        probePaths[cardIdx].style.opacity = tapP <= 0.01 ? '0' : '1';
        probePaths[cardIdx].style.strokeDashoffset = (1 - tapP).toFixed(4);
        roleBrows[cardIdx].style.transform = `scaleX(${tapP.toFixed(4)})`;
        roleFills[cardIdx].style.transform = `scaleX(${tapP.toFixed(4)})`;
        const bT = seg(p, pStart + 0.02, pStart + 0.24);
        const liftR = bT > 0 && bT < 1 ? Math.sin(bT * Math.PI) : 0;
        const dyR = -12 * liftR;
        roleCards[cardIdx].card.style.transform = Math.abs(dyR) < 0.05
          ? 'translate3d(0px, 0px, 0px)'
          : `translate3d(0px, ${dyR.toFixed(2)}px, 0px)`;
        roleCards[cardIdx].card.setAttribute('data-step-hit', String(p >= pStart + 0.03));
      });

      // Closure dual-ring resonance on Step 01 badge
      const res1 = seg(p, 0.86, 1.00);
      const res2 = seg(p, 0.90, 1.00);
      if (originRing1) {
        originRing1.style.opacity = res1 > 0.01 && res1 < 0.99 ? ((1 - res1) * 0.95).toFixed(3) : '0';
        originRing1.style.transform = `scale(${(0.9 + easeOut(res1) * 1.5).toFixed(3)})`;
      }
      if (originRing2) {
        originRing2.style.opacity = res2 > 0.01 && res2 < 0.99 ? ((1 - res2) * 0.78).toFixed(3) : '0';
        originRing2.style.transform = `scale(${(0.9 + easeOut(res2) * 2.1).toFixed(3)})`;
      }
    },
  });
}

/* ==========================================================================
   P07 · 3-Tier Architectural Gallery (950ms) + Ghost Pill Micro-Lab Dialog
   ========================================================================== */
const PRIMARY_TARGETS = {
  sprout: [0, 1, 0, 1, 1, 1, 0, 1, 0],
  gear: [1, 0, 1, 0, 1, 0, 1, 0, 1],
  smile: [1, 0, 1, 0, 0, 0, 1, 1, 1],
};

function computeProbs(pattern, weights) {
  const keys = ['sprout', 'gear', 'smile'];
  const scores = keys.map((k, idx) => {
    const tgt = PRIMARY_TARGETS[k];
    let match = 0;
    for (let i = 0; i < 9; i++) {
      if (pattern[i] === tgt[i]) match += 1;
    }
    return Math.exp((match / 9) * (2.6 + weights[idx] * 2.2));
  });
  const sum = scores[0] + scores[1] + scores[2];
  return scores.map((v) => Math.round((v / sum) * 100));
}

export function mountP07(sec, ch, store, motion) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body p07-body-wrap' });

  const bridgeGrad = s('linearGradient', { id: 'p07-grad-bridge', x1: '0%', y1: '100%', x2: '100%', y2: '0%' }, [
    s('stop', { offset: '0%', 'stop-color': '#62D0DA', 'stop-opacity': '0.95' }),
    s('stop', { offset: '55%', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '1' }),
    s('stop', { offset: '100%', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '1' }),
  ]);
  const risePath = s('path', {
    pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
    d: 'M156,24 L500,14 L844,4', fill: 'none', stroke: 'url(#p07-grad-bridge)', 'stroke-width': '2.5', 'stroke-linecap': 'round',
  });
  const riseSvg = s('svg', { className: 'p07-rise-svg', viewBox: '0 0 1000 28', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [
    s('defs', {}, [bridgeGrad]),
    risePath,
  ]);
  const RISE_DOT_SH = [['M', 7, 3.5], ['L', 10.5, 7], ['L', 7, 10.5], ['L', 3.5, 7], ['Z']];
  const RISE_DIAMOND = [['M', 7, 1], ['L', 13, 7], ['L', 7, 13], ['L', 1, 7], ['Z']];
  const risePositions = [
    { left: '15.6%', top: '82%', color: 'var(--accent-cyan)' },
    { left: '50%', top: '50%', color: 'var(--accent-cyan)' },
    { left: '84.4%', top: '18%', color: 'var(--accent-amber)' },
  ];
  const riseMorphPaths = [];
  const riseDots = risePositions.map((rp) => {
    const mp = s('path', { d: lerpPathPoints(RISE_DOT_SH, RISE_DIAMOND, 1), fill: 'var(--bg-canvas)', stroke: rp.color, 'stroke-width': '1.6' });
    riseMorphPaths.push(mp);
    return s('svg', { className: 'p07-rise-morph', viewBox: '0 0 14 14', style: `left:${rp.left};top:${rp.top}` }, [mp]);
  });
  body.appendChild(h('div', { className: 'p07-rise-wrap', 'aria-hidden': 'true' }, [riseSvg, ...riseDots]));

  const pedestals = h('div', { className: 'p07-pedestals p07-gallery' });
  const cardEls = [];
  const tierTints = [];
  const topBeams = [];
  const plinths = [];
  const tierWms = [];
  let poolCorners = [];
  let poolSweep = null;
  b.stages.forEach((st, idx) => {
    const corners = st.topicPool
      ? ['tl', 'tr', 'bl', 'br'].map((pos) => h('span', { className: `p07-pool-corner p07-pool-corner--${pos}`, 'aria-hidden': 'true' }))
      : [];
    if (st.topicPool) poolCorners = corners;
    const sweep = st.topicPool ? h('span', { className: 'p07-pool-sweep', 'aria-hidden': 'true' }) : null;
    if (sweep) poolSweep = sweep;
    const poolEl = st.topicPool
      ? h('div', { className: 'p07-topic-pool p07-topic-pool--clean' }, [
          sweep,
          ...corners,
          h('p', { className: 'p07-topic-pool__title', text: st.topicPool.title }),
          h('ul', {}, st.topicPool.items.map((it) => h('li', { text: it }))),
        ])
      : null;

    const topBeam = h('span', { className: `p07-top-beam p07-top-beam--${st.id}`, 'aria-hidden': 'true' });
    const tint = h('span', { className: `p07-tier-tint p07-tier-tint--${st.id}`, 'aria-hidden': 'true' });
    const wm = h('span', { className: 'p07-tier-watermark num-tabular', 'aria-hidden': 'true', text: st.num });
    topBeams.push(topBeam);
    tierTints.push(tint);
    tierWms.push(wm);
    const ped = h('article', {
      className: `p07-ped p07-card-v6 p07-card-v7 p07-ped--${st.id}`,
      dataset: { tone: st.tone },
    }, [
      topBeam,
      tint,
      wm,
      h('div', { className: 'p07-card-v6__head' }, [
        h('div', { className: 'p07-card-v6__meta' }, [
          h('span', { className: 'p07-card-v6__num num-tabular', text: st.num }),
          h('span', { className: st.tone === 'amber' ? 'meta-tag meta-tag--amber' : 'meta-tag', text: st.grade }),
        ]),
        h('h3', { className: 'p07-card-v6__title', text: st.stage }),
        h('p', { className: 'p07-card-v6__sub', text: st.subtitle }),
      ]),
      h('ul', { className: 'p07-syllabus' }, st.courses.map((c) => h('li', { text: c }))),
      poolEl,
      h('div', { className: 'p07-goal p07-goal--v6' }, [
        h('span', { className: 'p07-goal__label', text: '培养目标' }),
        h('p', { className: 'p07-goal__text', text: st.goalQuote }),
      ]),
    ]);
    const plinth = h('span', { className: `p07-plinth p07-plinth--${st.id}`, 'aria-hidden': 'true' }, [
      h('span', { className: 'p07-plinth__ticks' }),
      h('span', { className: 'p07-plinth__label', text: `LEVEL 0${idx + 1}` }),
    ]);
    plinths.push(plinth);
    pedestals.appendChild(h('div', { className: `p07-ped-slot p07-ped-slot--${st.id}` }, [plinth, ped]));
    cardEls.push(ped);
  });
  const datumLine = h('span', { className: 'p07-datum-line', 'aria-hidden': 'true' });
  body.appendChild(h('div', { className: 'p07-hydraulic-stage' }, [datumLine, pedestals]));

  const ctaGlint = h('span', { className: 'm-glint-layer', 'aria-hidden': 'true' });
  const ctaBtn = h('button', {
    type: 'button', className: 'btn-ghost p07-lab-trigger m-glint-host',
    'aria-haspopup': 'dialog', 'aria-controls': 'p07-lab-dialog',
    onClick: () => openLab('primary'),
  }, [ctaGlint, document.createTextNode(inter.ctaLabel)]);
  const ctaArea = h('div', { className: 'p07-cta-area' }, [ctaBtn]);
  body.appendChild(ctaArea);

  inner.appendChild(body);
  sec.appendChild(inner);

  let isMobileCached = window.innerWidth <= 860;
  motion?.registerBeat(sec, {
    duration: 1120,
    onPrepare() {
      isMobileCached = window.innerWidth <= 860;
    },
    render(p) {
      applyLift(header, seg(p, 0, 0.30), 8);

      // Stage 1 (0 -> 0.68): Towering 20/64/112px Architectural Plinth Rise (ZERO rotateX!)
      const startYs = isMobileCached ? [0, 0, 0] : [20, 64, 112];
      const wins = [[0.00, 0.42], [0.10, 0.56], [0.20, 0.68]];
      cardEls.forEach((card, i) => {
        const t = seg(p, wins[i][0], wins[i][1]);
        const sp = easeSpring(t, 0.03);
        const dy = startYs[i] * (1 - sp);
        card.style.opacity = '1';
        card.style.transform = Math.abs(dy) < 0.05 ? 'translate3d(0px, 0px, 0px)' : `translate3d(0px, ${dy.toFixed(2)}px, 0px)`;
        if (plinths[i]) {
          plinths[i].style.transform = `scaleY(${(0.10 + 0.90 * clamp01(sp)).toFixed(4)})`;
        }
        const beamP = easeOut(seg(p, 0.52 + i * 0.12, 0.76 + i * 0.12));
        topBeams[i].style.transform = `scaleX(${beamP.toFixed(4)})`;
        tierTints[i].style.transform = `scaleY(${easeOut(seg(p, 0.28 + i * 0.12, 0.86 + i * 0.06)).toFixed(4)})`;
        tierWms[i].style.transform = `translate3d(0px, ${((1 - clamp01(sp)) * 12).toFixed(2)}px, 0px)`;
      });

      // Stage 2 (0.52 -> 0.92): 2.5px Gradient Polyline Light Bridge
      const lineP = easeOut(seg(p, 0.52, 0.92));
      risePath.style.opacity = lineP <= 0.01 ? '0' : '1';
      risePath.style.strokeDashoffset = (1 - lineP).toFixed(4);
      riseDots.forEach((d, i) => {
        const dp = seg(p, 0.52 + i * 0.14, 0.76 + i * 0.12);
        d.style.opacity = easeOut(dp).toFixed(3);
        riseMorphPaths[i].setAttribute('d', lerpPathPoints(RISE_DOT_SH, RISE_DIAMOND, easeOut(dp)));
      });

      // Stage 3 (0.68 -> 1.00): Amber Sweep inside High School Topic Pool + CTA Glint
      if (poolSweep) {
        poolSweep.style.transform = `scaleX(${easeOut(seg(p, 0.66, 0.94)).toFixed(4)})`;
      }
      const cornerOp = easeOut(seg(p, 0.72, 0.94)).toFixed(3);
      poolCorners.forEach((c) => { c.style.opacity = cornerOp; });
      applyGlint(ctaGlint, p, [0.76, 1.0]);
      applyLift(ctaArea, seg(p, 0.56, 0.90), 8);
    },
  });

  // Accessible Lab Dialog Wiring (#p07-lab-dialog)
  const labDialog = document.getElementById('p07-lab-dialog');
  const labTitle = document.getElementById('p07-lab-title');
  const labKicker = document.getElementById('p07-lab-kicker');
  const labTabsEl = labDialog?.querySelector('[data-lab-tabs]');
  const labTabBtns = Array.from(labDialog?.querySelectorAll('[data-lab-tab]') || []);
  const labBody = labDialog?.querySelector('[data-lab-body]');
  const labClose = labDialog?.querySelector('[data-lab-close]');
  let lastLabTrigger = null;

  function renderPrimaryLab(container) {
    const segGrp = h('div', { className: 'seg-group' });
    inter.primary.presets.forEach((pr) => {
      segGrp.appendChild(h('button', {
        type: 'button', className: 'seg-btn', dataset: { preset: pr.id }, text: pr.label,
        onClick: () => { store.setState({ p07PrimaryPattern: [...pr.pattern] }); updatePrimary(); },
      }));
    });
    const matrix = h('div', { className: 'lab-matrix', role: 'group', 'aria-label': '3x3像素输入矩阵' });
    const leds = Array.from({ length: 9 }, (_, i) => {
      const btn = h('button', {
        type: 'button', className: 'lab-led', 'aria-label': `像素 ${i + 1}`,
        onClick: () => {
          const next = [...store.getState().p07PrimaryPattern];
          next[i] = next[i] ? 0 : 1;
          store.setState({ p07PrimaryPattern: next });
          updatePrimary();
        },
      });
      matrix.appendChild(btn);
      return btn;
    });
    const bars = ['禾苗', '齿轮', '笑脸'].map((nm) => {
      const fill = h('div', { className: 'lab-bar-fill' });
      const pct = h('span', { className: 'num-tabular', style: 'text-align:right;font-weight:700' });
      return { row: h('div', { className: 'lab-bar-row' }, [h('span', { text: nm }), h('div', { className: 'lab-bar-track' }, [fill]), pct]), fill, pct };
    });
    const stepsTxt = h('span', { className: 'num-tabular', style: 'font-size:13px;color:var(--ink-muted)' });
    const trainBtn = h('button', {
      type: 'button', className: 'btn-primary', style: 'min-height:40px;padding:0 18px;font-size:13.5px', text: '训练一步 (+1)',
      onClick: () => {
        const st = store.getState();
        const keys = ['sprout', 'gear', 'smile'];
        const nextW = st.p07PrimaryWeights.map((w, idx) => {
          const match = st.p07PrimaryPattern.reduce((acc, v, i) => acc + (v === PRIMARY_TARGETS[keys[idx]][i] ? 1 : 0), 0);
          return Math.min(2.2, w + (match >= 7 ? 0.35 : -0.05));
        });
        store.setState({ p07PrimaryWeights: nextW, p07PrimarySteps: st.p07PrimarySteps + 1 });
        updatePrimary();
      },
    });
    const resetBtn = h('button', {
      type: 'button', className: 'btn-ghost', text: '重置',
      onClick: () => { store.setState({ p07PrimaryPattern: [...PRIMARY_TARGETS.sprout], p07PrimaryWeights: [0.35, 0.35, 0.35], p07PrimarySteps: 0 }); updatePrimary(); },
    });
    container.append(
      h('p', { style: 'margin:0;font-size:13.5px;color:var(--ink-secondary)', text: '点击 3×3 方格切换像素或选择预设样本，点击“训练一步”观察特征权重与识别匹配度变化。' }),
      segGrp,
      h('div', { className: 'lab-perc-layout' }, [matrix, h('div', { className: 'lab-bars' }, bars.map((x) => x.row))]),
      h('div', { style: 'display:flex;align-items:center;gap:10px;flex-wrap:wrap' }, [trainBtn, resetBtn, stepsTxt])
    );
    function updatePrimary() {
      const st = store.getState();
      leds.forEach((led, i) => led.setAttribute('data-on', String(Boolean(st.p07PrimaryPattern[i]))));
      const probs = computeProbs(st.p07PrimaryPattern, st.p07PrimaryWeights);
      const maxP = Math.max(...probs);
      bars.forEach((br, i) => { br.fill.style.transform = `scaleX(${(probs[i] / 100).toFixed(3)})`; br.pct.textContent = `${probs[i]}%`; br.row.classList.toggle('is-top', probs[i] === maxP); });
      stepsTxt.textContent = `已训练 ${st.p07PrimarySteps} 步`;
      segGrp.querySelectorAll('button').forEach((btn) => btn.setAttribute('data-active', String(PRIMARY_TARGETS[btn.dataset.preset].every((v, i) => v === st.p07PrimaryPattern[i]))));
    }
    updatePrimary();
  }

  function renderMiddleLab(container) {
    const segGrp = h('div', { className: 'seg-group' });
    const btns = inter.middle.prompts.map((pr, idx) => {
      const btn = h('button', { type: 'button', className: idx === 2 ? 'seg-btn seg-btn--amber' : 'seg-btn', text: pr.label, onClick: () => { store.setState({ p07MiddlePrompt: idx }); updateMid(); } });
      segGrp.appendChild(btn);
      return btn;
    });
    const pointer = h('div', { className: 'lab-spectrum-pointer', style: 'left:16%' });
    const badge = h('span', { className: 'meta-tag' });
    const qText = h('p', { style: 'margin:0;font-size:14.5px;font-weight:600;color:var(--ink-primary)' });
    const sText = h('p', { style: 'margin:6px 0 0;font-size:13.5px;line-height:1.55;color:var(--ink-secondary)' });
    const card = h('div', { className: 'lab-prompt-card' }, [qText, sText]);
    container.append(
      h('p', { style: 'margin:0;font-size:13.5px;color:var(--ink-secondary)', text: '切换不同类型提问，识别 AI 输出的可信度边界与人工核验锚点。' }),
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap' }, [segGrp, badge]),
      h('div', { className: 'lab-spectrum-rail' }, [pointer]),
      h('div', { style: 'display:flex;justify-content:space-between;font-size:12px;color:var(--ink-muted)' }, [h('span', { text: '可靠辅助区' }), h('span', { text: '需人工调试区' }), h('span', { text: '幻觉越界区' })]),
      card
    );
    function updateMid() {
      const idx = store.getState().p07MiddlePrompt;
      const mp = inter.middle.prompts[idx] || inter.middle.prompts[0];
      btns.forEach((bEl, i) => bEl.setAttribute('data-active', String(i === idx)));
      pointer.style.left = mp.zone === 'safe' ? '16%' : mp.zone === 'verify' ? '50%' : '86%';
      badge.textContent = mp.zoneLabel;
      badge.className = mp.zone === 'hallucination' ? 'meta-tag meta-tag--alert' : mp.zone === 'verify' ? 'meta-tag meta-tag--amber' : 'meta-tag';
      card.dataset.zone = mp.zone;
      qText.textContent = `提问：${mp.prompt}`;
      sText.textContent = mp.statusText;
    }
    updateMid();
  }

  function renderHighLab(container) {
    const segGrp = h('div', { className: 'seg-group' });
    const btns = inter.high.scenarios.map((sc, idx) => {
      const btn = h('button', { type: 'button', className: 'seg-btn seg-btn--amber', text: sc.label, onClick: () => { store.setState({ p07HighScenario: idx }); updateHigh(); } });
      segGrp.appendChild(btn);
      return btn;
    });
    const pipe = h('div', { className: 'lab-pipe-grid' });
    const nodeTexts = [0, 1, 2].map((i) => {
      const t = h('span');
      pipe.appendChild(h('div', { className: 'lab-pipe-node' }, [h('strong', { text: ['01 传感采集', '02 算法与处理', '03 社区响应'][i] }), t]));
      return t;
    });
    const cap = h('p', { style: 'margin:0;font-size:13px;color:var(--ink-muted)' });
    container.append(h('p', { style: 'margin:0;font-size:13.5px;color:var(--ink-secondary)', text: '选择真实社区场景，拆解“采集 → 算法 → 响应”的项目化工程链路。' }), segGrp, pipe, cap);
    function updateHigh() {
      const idx = store.getState().p07HighScenario;
      const sc = inter.high.scenarios[idx] || inter.high.scenarios[0];
      btns.forEach((bEl, i) => bEl.setAttribute('data-active', String(i === idx)));
      nodeTexts.forEach((t, i) => { t.textContent = sc.nodes[i] || ''; });
      cap.textContent = `能力主轴：${sc.capability}`;
    }
    updateHigh();
  }

  function switchLab(stageId, { focusTab = false } = {}) {
    if (!labDialog || !labBody || !labTitle) return;
    const st = b.stages.find((x) => x.id === stageId) || b.stages[0];
    const targetId = st.id;
    if (labKicker) labKicker.textContent = `微实验体验 · ${st.grade}`;
    labTitle.textContent = `AI 课堂微实验 · ${st.stage}`;
    labTabBtns.forEach((tab) => {
      const sel = tab.dataset.labTab === targetId;
      tab.setAttribute('aria-selected', String(sel));
      tab.setAttribute('tabindex', sel ? '0' : '-1');
      if (sel) { labBody.setAttribute('aria-labelledby', tab.id); if (focusTab) tab.focus({ preventScroll: true }); }
    });
    labBody.innerHTML = '';
    if (targetId === 'primary') renderPrimaryLab(labBody);
    else if (targetId === 'middle') renderMiddleLab(labBody);
    else renderHighLab(labBody);
    store.setState({ p07ActiveLab: targetId });
  }
  function openLab(stageId = 'primary') {
    if (!labDialog || !labBody || !labTitle) return;
    lastLabTrigger = ctaBtn;
    switchLab(stageId);
    (labTabBtns.find((t) => t.dataset.labTab === stageId) || labClose)?.focus({ preventScroll: true });
  }
  function closeLab() {
    if (!store.getState().p07ActiveLab) return;
    store.setState({ p07ActiveLab: null });
  }

  store.subscribe((next, prev) => {
    if (prev.p07ActiveLab && !next.p07ActiveLab && lastLabTrigger) {
      const target = lastLabTrigger;
      lastLabTrigger = null;
      target.focus?.({ preventScroll: true });
    }
  });

  if (labDialog && !labDialog.dataset.bound) {
    labDialog.dataset.bound = 'true';
    labClose?.addEventListener('click', closeLab);
    labDialog.addEventListener('click', (e) => { if (e.target === labDialog) closeLab(); });
    labTabBtns.forEach((tab) => tab.addEventListener('click', () => switchLab(tab.dataset.labTab)));
    labTabsEl?.addEventListener('keydown', (e) => {
      if (!labTabBtns.length) return;
      const curIdx = Math.max(0, labTabBtns.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (curIdx + 1) % labTabBtns.length;
      else if (e.key === 'ArrowLeft') nextIdx = (curIdx - 1 + labTabBtns.length) % labTabBtns.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = labTabBtns.length - 1;
      if (nextIdx >= 0) { e.preventDefault(); switchLab(labTabBtns[nextIdx].dataset.labTab, { focusTab: true }); }
    });
    labDialog.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeLab(); return; }
      if (e.key === 'Tab') {
        const items = Array.from(labDialog.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
}

/* ==========================================================================
   P08 · Whitelist Poster (1050ms) — Giant `47` Watermark + Radial Dot Bloom
   ========================================================================== */
export function mountP08(sec, ch, _store, motion) {
  const b = ch.blocks;
  const watermark = h('span', { className: 'scene-watermark', 'aria-hidden': 'true', text: '47' });
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body' });
  const grid = h('div', { className: 'p08-grid' });

  // Wide 47-Cell Architectural Grid Wall (10x5 minus 3) + 3 downward guide beams
  const wallSvg = s('svg', { className: 'p08-wall-svg', viewBox: '0 0 260 112', 'aria-hidden': 'true' });
  const cellNodes = [];
  const coreIndices = new Set([4, 12, 21]);
  const coreCenters = [];
  for (let i = 0; i < 47; i++) {
    const col = i % 10;
    const row = Math.floor(i / 10);
    const x = 6 + col * 25;
    const y = 6 + row * 17;
    const isCore = coreIndices.has(i);
    if (isCore) coreCenters.push({ x: x + 10, y: y + 13 });
    const rect = s('rect', {
      x: String(x), y: String(y), width: '20', height: '12', rx: '2.5',
      fill: '#7EE2EC', opacity: '0.18',
      style: 'transform-box:fill-box;transform-origin:center',
    });
    wallSvg.appendChild(rect);
    cellNodes.push({ rect, diag: col + row, isCore, idx: i });
  }
  const stamp = s('text', { x: '248', y: '83', 'text-anchor': 'end', fill: '#7EE2EC', 'fill-opacity': '0.55', 'font-size': '9.5', 'font-weight': '700', 'font-family': 'var(--font-num)', 'letter-spacing': '0.06em' });
  stamp.textContent = '47 ITEMS';
  wallSvg.appendChild(stamp);

  // Subtle amber bus line catching the 3 vertical guide beams cleanly
  wallSvg.appendChild(s('line', {
    x1: '26', y1: '107', x2: '146', y2: '107',
    stroke: '#F0A960', 'stroke-opacity': '0.45', 'stroke-width': '1.2', 'stroke-linecap': 'round',
  }));
  // 3 short crisp vertical guide beams descending straight down from the 3 amber core tiles to the bus line
  const guideBeams = coreCenters.map((cc) => {
    const beam = s('path', {
      className: 'p08-guide-beam',
      pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
      d: `M${cc.x},${cc.y} L${cc.x},107`,
      fill: 'none', stroke: '#F0A960', 'stroke-width': '1.8', 'stroke-linecap': 'round',
    });
    wallSvg.appendChild(beam);
    return beam;
  });

  const posterBg = h('span', { className: 'p08-poster-bg', 'aria-hidden': 'true' });
  const posterEdge = h('span', { className: 'p08-poster-edge', 'aria-hidden': 'true' });
  const compFlashes = [];
  const makeCompItem = (tag, text, isExt, note) => {
    const flash = h('span', { className: 'p08-comp-flash', 'aria-hidden': 'true' });
    compFlashes.push(flash);
    return h('div', { className: isExt ? 'p08-comp-item p08-comp-item--ext' : 'p08-comp-item' }, [
      flash,
      h('span', { className: 'p08-comp-tag', text: tag }),
      isExt ? h('div', {}, [h('span', { text }), h('span', { className: 'p08-comp-note', text: note })]) : h('span', { text }),
    ]);
  };
  const poster = h('div', { className: 'p08-poster' }, [
    posterBg,
    posterEdge,
    h('div', { className: 'p08-poster__hero-v12' }, [
      h('div', { className: 'p08-kpi-inline' }, [
        h('div', {}, [h('span', { className: 'p08-kpi-num', text: b.count }), h('span', { className: 'p08-kpi-unit', text: b.unit })]),
        h('p', { className: 'p08-kpi-label', text: b.baselineLabel }),
      ]),
      wallSvg,
    ]),
    h('div', { className: 'p08-comp-list' }, [
      ...b.flagships.map((f) => makeCompItem(f.tag, f.name, false)),
      makeCompItem(b.extension.tag, b.extension.name, true, b.extension.note),
    ]),
    h('p', { className: 'p08-policy', text: b.policyLine }),
  ]);

  const rowPillars = [];
  const rowWashes = [];
  const pRows = b.principles.map((p) => {
    const pillar = h('span', { className: 'p08-row-pillar', 'aria-hidden': 'true' });
    const wash = h('span', { className: 'p08-row-wash', 'aria-hidden': 'true' });
    rowPillars.push(pillar);
    rowWashes.push(wash);
    return h('div', { className: 'p08-row', dataset: { active: 'false' } }, [
      pillar,
      wash,
      h('span', { className: 'p08-row__num', text: p.num }),
      h('div', {}, [h('div', { className: 'p08-row__label', text: p.label }), h('p', { className: 'p08-row__desc', text: p.desc })]),
    ]);
  });
  const indexCol = h('div', { className: 'p08-index' }, [h('h3', { className: 'p08-index-title', text: b.principlesTitle }), h('div', { className: 'p08-index-list' }, pRows)]);

  grid.append(poster, indexCol);
  body.appendChild(grid);

  const promiseHl = h('span', { className: 'p08-promise__hl p08-hl-v7', 'aria-hidden': 'true' });
  const promiseGlint = h('span', { className: 'p08-hl-glint', 'aria-hidden': 'true' });
  const promiseHlWrap = h('span', { className: 'p08-promise__hl-wrap' }, [
    promiseHl,
    promiseGlint,
    h('span', { className: 'p08-promise__verbatim', text: ch.footerNote.body }),
  ]);
  const promiseBox = h('div', { className: 'p08-promise' }, [
    h('div', { className: 'p08-promise__top' }, [
      h('span', { className: 'p08-promise__text' }, [
        h('strong', { text: ch.footerNote.label }),
        promiseHlWrap,
      ]),
    ]),
    h('div', { className: 'p08-redline-panel' }, b.redlineWarnings.map((w) => h('span', { text: `· ${w}` }))),
  ]);
  body.appendChild(promiseBox);
  inner.appendChild(body);
  sec.append(watermark, inner);

  let isMobileCached = window.innerWidth <= 860;
  motion?.registerBeat(sec, {
    duration: 1080,
    onPrepare() {
      isMobileCached = window.innerWidth <= 860;
    },
    render(p) {
      applyWatermarkDrift(watermark, p, { dx: -14, scaleFrom: 1.04 });
      applyLift(header, seg(p, 0, 0.30), 8);

      // Upper-left poster backdrop sweeps open left-to-right (outer dark backing keeps white text 100% readable)
      const sweepP = easeOut(seg(p, 0.00, 0.48));
      posterBg.style.clipPath = `inset(0 ${((1 - sweepP) * 100).toFixed(2)}% 0 0)`;
      posterEdge.style.left = `${(sweepP * 100).toFixed(1)}%`;
      posterEdge.style.opacity = sweepP > 0.01 && sweepP < 0.99 ? '0.9' : '0';

      // 47-Cell Architectural Grid Wall diagonal wave + 3 amber core flips + guide beams
      cellNodes.forEach(({ rect, diag, isCore }) => {
        const start = 0.04 + diag * 0.022;
        const cp = easeOut(seg(p, start, start + 0.22));
        if (!isCore) {
          rect.setAttribute('fill', '#7EE2EC');
          rect.setAttribute('opacity', (0.14 + 0.56 * cp).toFixed(3));
          rect.style.transform = `scale(${(0.84 + 0.16 * cp).toFixed(3)})`;
        } else {
          const flip = seg(p, 0.28, 0.56);
          const fSp = easeSpring(flip, 0.05);
          rect.setAttribute('fill', flip >= 0.25 ? '#F0A960' : '#7EE2EC');
          rect.setAttribute('opacity', (0.20 + 0.80 * Math.max(cp, clamp01(flip * 1.6))).toFixed(3));
          const pop = flip > 0 && flip < 1 ? 1 + 0.18 * Math.sin(flip * Math.PI) : 1;
          rect.style.transform = `scale(${((0.88 + 0.12 * clamp01(fSp)) * pop).toFixed(3)})`;
        }
      });
      guideBeams.forEach((gb, i) => {
        const gp = easeOut(seg(p, 0.36 + i * 0.06, 0.58 + i * 0.06));
        gb.style.opacity = gp <= 0.01 ? '0' : '0.92';
        gb.style.strokeDashoffset = (1 - gp).toFixed(4);
      });
      compFlashes.forEach((cf, i) => {
        const fp = easeOut(seg(p, 0.40 + i * 0.06, 0.66 + i * 0.06));
        cf.style.transform = `scaleX(${fp.toFixed(4)})`;
      });

      // Right 3 Principle Architectural Beam Cards slide boldly from right (48px -> 0px)
      const slideDist = isMobileCached ? 18 : 48;
      pRows.forEach((r, i) => {
        const rp = easeOut(seg(p, 0.24 + i * 0.11, 0.56 + i * 0.11));
        const dx = slideDist * (1 - rp);
        r.style.opacity = '1';
        r.style.transform = Math.abs(dx) < 0.05 ? 'translate3d(0px, 0px, 0px)' : `translate3d(${dx.toFixed(2)}px, 0px, 0px)`;
        rowPillars[i].style.transform = `scaleY(${easeOut(seg(p, 0.30 + i * 0.11, 0.62 + i * 0.10)).toFixed(4)})`;
        rowWashes[i].style.transform = `scaleX(${easeOut(seg(p, 0.32 + i * 0.11, 0.66 + i * 0.08)).toFixed(4)})`;
      });

      applyLift(promiseBox, seg(p, 0.52, 0.80), 10);
      // UNTOUCHED benchmark: diagonal chisel-tip highlighter sweep on #F5C842 / #FDE047
      const hlP = easeOut(seg(p, 0.60, 0.92));
      const topX = Math.min(100, hlP * 108);
      const botX = Math.max(0, hlP * 108 - 8);
      promiseHl.style.clipPath = hlP <= 0.005 ? 'polygon(0 0, 0 0, 0 100%, 0 100%)' : `polygon(0 0, ${topX.toFixed(1)}% 0, ${botX.toFixed(1)}% 100%, 0 100%)`;
      promiseHlWrap.classList.toggle('is-highlighted', hlP >= 0.32);
      applyGlint(promiseGlint, p, [0.80, 1.0]);
    },
  });
}

/* ==========================================================================
   P09 · FULL-LEGIBILITY Governance Matrix (950ms) + Guardrail SVG Lock Frames
   ========================================================================== */
export function mountP09(sec, ch, _store, motion) {
  const b = ch.blocks;
  const watermark = h('span', { className: 'scene-watermark', 'aria-hidden': 'true', text: 'RULES' });
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body' });

  const thEls = b.headers.map((hd, idx) => h('th', {
    scope: 'col', className: idx === 1 ? 'p09-th-street' : idx === 2 ? 'p09-th-company' : '',
  }, [h('span', { text: hd })]));
  const tbody = h('tbody');
  const rowBeams = [];
  const streetInners = [];
  const companyInners = [];
  const streetTints = [];
  const companyTints = [];
  const trEls = b.duties.map((d) => {
    const beam = h('span', { className: 'p09-row-beam', 'aria-hidden': 'true' });
    const sTint = h('span', { className: 'p09-td-tint p09-td-tint--street', 'aria-hidden': 'true' });
    const cTint = h('span', { className: 'p09-td-tint p09-td-tint--company', 'aria-hidden': 'true' });
    const sIn = h('span', { className: 'p09-cell-inner' }, [renderTextWithArea(d.street)]);
    const cIn = h('span', { className: 'p09-cell-inner' }, [renderTextWithArea(d.company)]);
    rowBeams.push(beam);
    streetTints.push(sTint);
    companyTints.push(cTint);
    streetInners.push(sIn);
    companyInners.push(cIn);
    const topicTd = h('td', { className: 'p09-col-topic p09-row-v10' }, [beam, document.createTextNode(d.topic)]);
    const tr = h('tr', {}, [
      topicTd,
      h('td', { className: 'p09-col-street' }, [sTint, sIn]),
      h('td', { className: 'p09-col-company' }, [cTint, cIn]),
    ]);
    tbody.appendChild(tr);
    return tr;
  });
  const cleaveBlade = h('span', { className: 'p09-cleave-blade', 'aria-hidden': 'true' });
  const tableWrap = h('div', { className: 'p09-table-wrap' }, [
    cleaveBlade,
    h('table', { className: 'p09-table p09-table--v6' }, [h('thead', {}, [h('tr', {}, thEls)]), tbody]),
  ]);
  body.appendChild(tableWrap);

  const grFrameRects = [];
  const grSeals = [];
  const grRings = [];
  const grTopBeams = [];
  const grGlints = [];
  const grCards = b.guardrails.map((g) => {
    const frameRect = s('rect', {
      className: 'p09-gr-frame-v7', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
      x: '1', y: '1', width: '98', height: '98', rx: '4', fill: 'none', stroke: 'var(--alert-red)', 'stroke-width': '1.6', 'vector-effect': 'non-scaling-stroke',
    });
    const seal = h('span', { className: 'p09-gr-seal', 'aria-hidden': 'true' });
    const topBeam = h('span', { className: 'p09-gr-topbeam', 'aria-hidden': 'true' });
    const glint = h('span', { className: 'p09-gr-glint', 'aria-hidden': 'true' });
    const ring = h('span', { className: 'p09-seal-ring', 'aria-hidden': 'true' });
    grFrameRects.push(frameRect);
    grSeals.push(seal);
    grTopBeams.push(topBeam);
    grGlints.push(glint);
    grRings.push(ring);
    return h('div', { className: 'p09-gr-card p09-gr-card--v6' }, [
      seal,
      topBeam,
      glint,
      ring,
      s('svg', { className: 'p09-gr-svg', viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [frameRect]),
      h('div', { className: 'p09-gr-head' }, [h('strong', { text: `底线 ${g.num}` }), h('span', { className: 'p09-gr-title', text: g.title })]),
      h('span', { className: 'p09-gr-text', text: g.text }),
    ]);
  });
  const grWrap = h('div', { className: 'p09-guardrails' }, [
    h('p', { className: 'p09-guardrails__title', text: b.guardrailsTitle }),
    h('div', { className: 'p09-guardrails__grid' }, grCards),
  ]);
  body.appendChild(grWrap);

  inner.appendChild(body);
  sec.append(watermark, inner);

  let isMobileCached = window.innerWidth <= 860;
  motion?.registerBeat(sec, {
    duration: 1080,
    onPrepare() {
      isMobileCached = window.innerWidth <= 860;
    },
    render(p) {
      applyWatermarkDrift(watermark, p, { dx: 12, scaleFrom: 1.04 });
      applyLift(header, seg(p, 0, 0.30), 8);
      applyLift(tableWrap, seg(p, 0.02, 0.28), 6);

      // 3px Cleave Pillar splitting Street vs Operator wide (18 cells ALWAYS opacity: 1)
      const bladeP = easeOut(seg(p, 0.02, 0.44));
      cleaveBlade.style.transform = `scaleY(${bladeP.toFixed(4)})`;
      cleaveBlade.style.opacity = bladeP <= 0.01 ? '0' : (1 - seg(p, 0.56, 0.88) * 0.72).toFixed(3);

      const splitSpan = isMobileCached ? 0 : 22;
      trEls.forEach((tr, i) => {
        const splitP = easeOut(seg(p, 0.06 + i * 0.04, 0.50 + i * 0.04));
        tr.style.opacity = '1';
        streetInners[i].style.transform = `translate3d(${((1 - splitP) * splitSpan).toFixed(2)}px, 0px, 0px)`;
        companyInners[i].style.transform = `translate3d(${((1 - splitP) * -splitSpan).toFixed(2)}px, 0px, 0px)`;
        streetTints[i].style.transform = `scaleX(${splitP.toFixed(4)})`;
        companyTints[i].style.transform = `scaleX(${splitP.toFixed(4)})`;
        const bp = seg(p, 0.10 + i * 0.05, 0.46 + i * 0.05);
        rowBeams[i].style.transform = `scaleX(${easeOut(bp).toFixed(4)})`;
        rowBeams[i].style.opacity = bp > 0.01 && bp < 0.99 ? Math.sin(bp * Math.PI).toFixed(3) : '0';
      });

      // 4 Heavy Vermilion Defense Gates slamming down (-26px, scale 1.06 -> 1)
      grCards.forEach((c, i) => {
        const t = seg(p, 0.46 + i * 0.09, 0.78 + i * 0.09);
        if (t <= 0.005) {
          c.style.opacity = '1';
          c.style.transform = 'translate3d(0px, -26px, 0px) scale(1.06)';
        } else {
          const k = easeSnapClick(t);
          const sc = 1.06 + (1 - 1.06) * k;
          const dy = -26 + 26 * k;
          c.style.opacity = '1';
          c.style.transform = `translate3d(0px, ${dy.toFixed(2)}px, 0px) scale(${sc.toFixed(4)})`;
        }
        const beamP = easeOut(seg(p, 0.48 + i * 0.09, 0.72 + i * 0.09));
        grTopBeams[i].style.transform = `scaleX(${beamP.toFixed(4)})`;
        applyGlint(grGlints[i], p, [0.68 + i * 0.06, 0.90 + i * 0.03]);
        const ringP = seg(p, 0.68 + i * 0.07, 0.98);
        grRings[i].style.opacity = ringP > 0.01 && ringP < 0.99 ? ((1 - ringP) * 0.8).toFixed(3) : '0';
        grRings[i].style.transform = `scale(${(1 + ringP * 0.08).toFixed(3)})`;
      });

      grFrameRects.forEach((rect, i) => {
        const fp = easeOut(seg(p, 0.46 + i * 0.08, 0.78 + i * 0.08));
        rect.style.opacity = fp <= 0.01 ? '0' : '1';
        rect.style.strokeDasharray = fp >= 0.99 ? 'none' : '1 1';
        rect.style.strokeDashoffset = (1 - fp).toFixed(4);
        grSeals[i].style.opacity = seg(p, 0.60 + i * 0.07, 0.94).toFixed(3);
      });
    },
  });
}
