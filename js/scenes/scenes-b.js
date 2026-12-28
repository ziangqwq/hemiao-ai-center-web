/**
 * scenes-b.js — V11.0.0 Kinetic Exhibition Installations P06–P09
 * - P06: Polarity-Inversion Relay Capsule sweeping 01 -> 04
 * - P07: 3D Architectural Pop-Up Book hinged pedestals (rotateX 56° -> 0°)
 * - P08: Scatter-to-Grid Magnetic Calibration + UNTOUCHED yellow highlighter
 * - P09: Tectonic Cleave Blade + Vermilion Seal 3D Stamp (18 cells opacity: 1)
 * - Zero direct rAF / Zero setInterval inside scenes.
 * - All SVG <defs> IDs globally unique per scene (p06-*, p08-*, p09-*).
 */
import {
  easeSpring,
  easeSnapClick,
  setGradientSweep,
  lerpPathPoints,
  applyGlint,
  applyWatermarkDrift,
} from '../core/motion.js';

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
  el.style.opacity = '1';
  el.style.transform = `translate3d(0, ${((1 - e) * dy).toFixed(2)}px, 0)`;
}

/* ==========================================================================
   P06 · Closed Loop (1000ms) — Faint `01—04` Watermark + Self-Drawing Arc
   ========================================================================== */
export function mountP06(sec, ch, _store, motion) {
  const b = ch.blocks;
  const watermark = h('span', { className: 'scene-watermark', 'aria-hidden': 'true', text: '01—04' });
  const inner = h('div', { className: 'scene-inner' });
  const header = makeHeader(ch);
  inner.appendChild(header);

  const body = h('div', { className: 'scene-body' });

  const track = h('div', { className: 'p06-track-line p06-track-v7' });
  const nodeBadges = [];
  const colEls = b.steps.map((st, idx) => {
    const badge = h('span', { className: 'p06-node', text: st.num });
    nodeBadges.push(badge);
    const col = h('article', {
      className: 'p06-col p06-col--v6',
      dataset: { tone: st.tone, active: String(idx === 0) },
    }, [
      badge,
      h('h3', { className: 'p06-col__title', text: st.title }),
      h('p', { className: 'p06-col__body', text: st.body }),
      h('div', { className: 'p06-col__foot', text: st.bottomLine }),
    ]);
    track.appendChild(col);
    return col;
  });
  // Polarity-Inversion Relay Capsule clone (exact pixel match, aria-hidden)
  const invertTrack = track.cloneNode(true);
  invertTrack.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  const invertOverlay = h('div', { className: 'p06-invert-overlay', 'aria-hidden': 'true' }, [invertTrack]);
  const capsuleRim = h('div', { className: 'p06-capsule-rim', 'aria-hidden': 'true' });
  const trackStage = h('div', { className: 'p06-track-stage' }, [track, invertOverlay, capsuleRim]);
  body.appendChild(trackStage);

  const closedPathD = 'M125,12 L875,12 C875,48 125,48 125,12 Z';
  const flowGrad = s('linearGradient', { id: 'p06-grad-flow', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
    s('stop', { offset: '0', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0.35' }),
    s('stop', { offset: '0.6', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '1' }),
    s('stop', { offset: '0.92', 'stop-color': 'var(--accent-amber)', 'stop-opacity': '0.95' }),
    s('stop', { offset: '1', 'stop-color': 'var(--accent-cyan)', 'stop-opacity': '0' }),
  ]);
  const sheenGrad = s('linearGradient', { id: 'p06-grad-sheen', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
    s('stop', { offset: '0', 'stop-color': 'var(--glint-sheen)', 'stop-opacity': '0' }),
    s('stop', { offset: '0.5', 'stop-color': 'var(--glint-sheen)', 'stop-opacity': '0.95' }),
    s('stop', { offset: '1', 'stop-color': 'var(--glint-sheen)', 'stop-opacity': '0' }),
  ]);
  const loopTrack = s('path', { d: closedPathD, fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.42' });
  const loopPath = s('path', {
    className: 'p06-loop-path p06-scrub-path', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
    d: closedPathD, fill: 'none', stroke: 'url(#p06-grad-flow)', 'stroke-width': '1.9',
  });
  const loopSheen = s('path', {
    className: 'p06-loop-sheen', d: closedPathD, fill: 'none', stroke: 'url(#p06-grad-sheen)', 'stroke-width': '3.2', opacity: '0',
  });
  const returnDash = s('path', {
    d: 'M875,12 C875,48 125,48 125,12', fill: 'none', stroke: 'var(--accent-amber)',
    'stroke-width': '1.1', 'stroke-opacity': '0.6', 'stroke-dasharray': '5 6',
  });
  const loopDot = s('circle', { className: 'p06-loop-dot', cx: '0', cy: '0', r: '5', fill: 'var(--accent-cyan-text)' });

  const loopSvg = s('svg', { className: 'p06-loop-svg', viewBox: '0 0 1000 48', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' }, [
    s('defs', {}, [flowGrad, sheenGrad]), loopTrack, loopPath, loopSheen, returnDash, loopDot,
  ]);
  [125, 375, 625, 875].forEach((x, idx) => {
    loopSvg.appendChild(s('circle', { cx: String(x), cy: '12', r: '3.2', fill: idx === 3 ? 'var(--accent-amber)' : 'var(--accent-cyan)' }));
  });
  body.appendChild(h('div', { className: 'p06-loop-wrap' }, [loopSvg]));

  const rolesWrap = h('div', { className: 'p06-roles' });
  const roleCards = b.roles.map((r) => {
    const card = h('div', { className: 'p06-role-card', dataset: { stepHit: 'false' } }, [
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

  let totalPathLen = 0;
  function ensureLen() {
    if (!totalPathLen && typeof loopPath.getTotalLength === 'function') {
      try { totalPathLen = loopPath.getTotalLength(); } catch { totalPathLen = 0; }
    }
    return totalPathLen;
  }

  motion?.registerBeat(sec, {
    duration: 1080,
    render(p) {
      applyWatermarkDrift(watermark, p, { dx: 14, scaleFrom: 1.03 });
      applyLift(header, seg(p, 0, 0.32), 8);

      // Polarity-Inversion Relay Capsule sweeping steadily across 01 -> 04
      const capP = seg(p, 0.02, 0.72);
      if (capP <= 0.005 || capP >= 0.995) {
        invertOverlay.style.opacity = '0';
        invertOverlay.style.clipPath = 'inset(4% 100% 4% 0% round 14px)';
        capsuleRim.style.opacity = '0';
      } else {
        const capW = 24;
        const leftRaw = -capW + capP * (100 + capW);
        const clipL = Math.max(0, leftRaw);
        const clipR = Math.max(0, 100 - (leftRaw + capW));
        invertOverlay.style.opacity = '1';
        invertOverlay.style.clipPath = `inset(4% ${clipR.toFixed(2)}% 4% ${clipL.toFixed(2)}% round 14px)`;
        capsuleRim.style.opacity = '0.9';
        capsuleRim.style.left = `${clipL.toFixed(2)}%`;
        capsuleRim.style.right = `${clipR.toFixed(2)}%`;
      }

      colEls.forEach((col, i) => {
        col.style.opacity = '1';
        const isHit = p >= 0.14 + i * 0.14 && (p < 0.30 + i * 0.14 || (i === 3 && p >= 0.68));
        col.setAttribute('data-active', String(isHit));
        const popP = seg(p, 0.12 + i * 0.14, 0.36 + i * 0.14);
        const pop = popP > 0 && popP < 1 ? Math.sin(popP * Math.PI) * 0.14 : 0;
        nodeBadges[i].style.transform = pop > 0.002 ? `scale(${(1 + pop).toFixed(3)})` : '';
      });

      const arcP = easeOut(seg(p, 0.44, 0.96));
      loopPath.style.strokeDashoffset = (1 - arcP).toFixed(4);
      loopPath.style.opacity = arcP <= 0.01 ? '0' : '1';
      setGradientSweep(flowGrad, arcP, { type: 'fill', tail: 0.45, tip: 0.08 });
      const sheenP = seg(p, 0.82, 1.0);
      loopSheen.setAttribute('opacity', sheenP > 0.01 && sheenP < 0.99 ? Math.sin(sheenP * Math.PI).toFixed(3) : '0');
      const len = ensureLen();
      if (len > 0) {
        const pt = loopPath.getPointAtLength(len * arcP);
        loopDot.style.transform = `translate3d(${pt.x.toFixed(2)}px, ${pt.y.toFixed(2)}px, 0)`;
        loopDot.style.opacity = seg(p, 0.42, 0.56).toFixed(3);
      }
      returnDash.style.opacity = seg(p, 0.66, 0.94).toFixed(3);

      roleCards.forEach(({ card, stepIds }, i) => {
        const rp = easeSpring(seg(p, 0.66 + i * 0.08, 0.96), 0.04);
        card.style.opacity = '1';
        card.style.transform = `translate3d(0, ${((1 - rp) * 10).toFixed(2)}px, 0)`;
        const activeStep = Math.min(4, Math.max(1, Math.ceil(p * 4)));
        card.setAttribute('data-step-hit', String(p > 0.25 && stepIds.includes(activeStep)));
      });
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

  const risePath = s('path', {
    pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
    d: 'M156,23 L500,14 L844,5', fill: 'none', stroke: 'var(--line-cyan)', 'stroke-width': '1.25',
  });
  const riseSvg = s('svg', { className: 'p07-rise-svg', viewBox: '0 0 1000 28', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, [risePath]);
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
  const groundShadows = [];
  b.stages.forEach((st) => {
    const poolEl = st.topicPool
      ? h('div', { className: 'p07-topic-pool p07-topic-pool--clean' }, [
          h('p', { className: 'p07-topic-pool__title', text: st.topicPool.title }),
          h('ul', {}, st.topicPool.items.map((it) => h('li', { text: it }))),
        ])
      : null;

    const tint = h('span', { className: `p07-tier-tint p07-tier-tint--${st.id}`, 'aria-hidden': 'true' });
    const shadow = h('span', { className: 'p07-ground-shadow', 'aria-hidden': 'true' });
    tierTints.push(tint);
    groundShadows.push(shadow);
    const ped = h('article', {
      className: `p07-ped p07-card-v6 p07-card-v7 p07-ped--${st.id}`,
      dataset: { tone: st.tone },
    }, [
      tint,
      h('span', { className: 'p07-tier-watermark num-tabular', 'aria-hidden': 'true', text: st.num }),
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
    pedestals.appendChild(h('div', { className: 'p07-ped-slot' }, [shadow, ped]));
    cardEls.push(ped);
  });
  body.appendChild(h('div', { className: 'p07-popup-stage' }, [pedestals]));

  const ctaBtn = h('button', {
    type: 'button', className: 'btn-ghost p07-lab-trigger',
    'aria-haspopup': 'dialog', 'aria-controls': 'p07-lab-dialog',
    text: inter.ctaLabel, onClick: () => openLab('primary'),
  });
  const ctaArea = h('div', { className: 'p07-cta-area' }, [ctaBtn]);
  body.appendChild(ctaArea);

  inner.appendChild(body);
  sec.appendChild(inner);

  motion?.registerBeat(sec, {
    duration: 1040,
    render(p) {
      applyLift(header, seg(p, 0, 0.34), 8);
      const startDeg = window.innerWidth <= 860 ? 28 : 56;
      cardEls.forEach((card, i) => {
        const t = seg(p, 0.04 + i * 0.14, 0.56 + i * 0.14);
        const sp = easeSpring(t, 0.035);
        const deg = startDeg * (1 - sp);
        card.style.opacity = '1';
        card.style.transform = Math.abs(deg) < 0.05 ? 'rotateX(0deg)' : `rotateX(${deg.toFixed(2)}deg)`;
        card.dataset.rotX = deg.toFixed(1);
        groundShadows[i].style.transform = `scaleX(${(1.06 - 0.18 * clamp01(sp)).toFixed(3)})`;
        groundShadows[i].style.opacity = (0.52 - 0.36 * clamp01(sp)).toFixed(3);
        tierTints[i].style.transform = `scaleY(${easeOut(seg(p, 0.24 + i * 0.12, 0.84 + i * 0.08)).toFixed(4)})`;
      });
      const lineP = easeOut(seg(p, 0.42, 0.90));
      risePath.style.opacity = lineP <= 0.01 ? '0' : '1';
      risePath.style.strokeDashoffset = (1 - lineP).toFixed(4);
      riseDots.forEach((d, i) => {
        const dp = seg(p, 0.48 + i * 0.12, 0.78 + i * 0.10);
        d.style.opacity = easeOut(dp).toFixed(3);
        riseMorphPaths[i].setAttribute('d', lerpPathPoints(RISE_DOT_SH, RISE_DIAMOND, easeOut(dp)));
      });
      applyLift(ctaArea, seg(p, 0.52, 0.92), 8);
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

  const emblem = s('svg', { className: 'p08-emblem', viewBox: '0 0 80 80', 'aria-hidden': 'true' });
  const radarCross = s('g', { className: 'p08-radar-cross' }, [
    s('line', { x1: '40', y1: '4', x2: '40', y2: '76', stroke: '#7EE2EC', 'stroke-width': '0.6', 'stroke-opacity': '0.5', 'stroke-dasharray': '2 3' }),
    s('line', { x1: '4', y1: '40', x2: '76', y2: '40', stroke: '#7EE2EC', 'stroke-width': '0.6', 'stroke-opacity': '0.5', 'stroke-dasharray': '2 3' }),
  ]);
  emblem.appendChild(radarCross);
  const ga = 2.399963229728653;
  const dotNodes = [];
  const mainRings = [];
  for (let i = 0; i < 47; i++) {
    const r = 4 + Math.sqrt((i + 1) / 47) * 30;
    const ang = i * ga;
    const tx = 40 + Math.cos(ang) * r;
    const ty = 40 + Math.sin(ang) * r;
    // Deterministic scatter offsets clamped strictly inside viewBox
    const sx = Math.max(8, Math.min(72, tx + Math.sin(i * 12.9898) * 14));
    const sy = Math.max(8, Math.min(72, ty + Math.cos(i * 78.233) * 14));
    const isMain = i === 4 || i === 12 || i === 21;
    if (isMain) {
      const ring = s('circle', { cx: tx.toFixed(1), cy: ty.toFixed(1), r: '5.5', fill: 'none', stroke: '#F0A960', 'stroke-width': '1' });
      emblem.appendChild(ring);
      mainRings.push(ring);
    }
    const dot = s('circle', { cx: sx.toFixed(1), cy: sy.toFixed(1), r: isMain ? '2.9' : '1.45', fill: isMain ? '#F0A960' : '#7EE2EC', opacity: '0.45' });
    emblem.appendChild(dot);
    dotNodes.push({ dot, tx, ty, sx, sy, idx: i, isMain });
  }

  const poster = h('div', { className: 'p08-poster' }, [
    h('div', { className: 'p08-poster__hero' }, [
      emblem,
      h('div', {}, [
        h('div', {}, [h('span', { className: 'p08-kpi-num', text: b.count }), h('span', { className: 'p08-kpi-unit', text: b.unit })]),
        h('p', { className: 'p08-kpi-label', text: b.baselineLabel }),
      ]),
    ]),
    h('div', { className: 'p08-comp-list' }, [
      ...b.flagships.map((f) => h('div', { className: 'p08-comp-item' }, [h('span', { className: 'p08-comp-tag', text: f.tag }), h('span', { text: f.name })])),
      h('div', { className: 'p08-comp-item p08-comp-item--ext' }, [
        h('span', { className: 'p08-comp-tag', text: b.extension.tag }),
        h('div', {}, [h('span', { text: b.extension.name }), h('span', { className: 'p08-comp-note', text: b.extension.note })]),
      ]),
    ]),
    h('p', { className: 'p08-policy', text: b.policyLine }),
  ]);

  const pRows = b.principles.map((p) => h('div', { className: 'p08-row', dataset: { active: 'false' } }, [
    h('span', { className: 'p08-row__num', text: p.num }),
    h('div', {}, [h('div', { className: 'p08-row__label', text: p.label }), h('p', { className: 'p08-row__desc', text: p.desc })]),
  ]));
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

  motion?.registerBeat(sec, {
    duration: 1020,
    render(p) {
      applyWatermarkDrift(watermark, p, { dx: -12, scaleFrom: 1.036 });
      applyLift(header, seg(p, 0, 0.35), 8);
      applyLift(poster, seg(p, 0.06, 0.45), 10);

      // Scatter-to-Grid magnetic radar lock for 47 dots
      dotNodes.forEach(({ dot, tx, ty, sx, sy, idx, isMain }) => {
        const start = 0.02 + (idx % 7) * 0.025;
        const dpRaw = seg(p, start, start + 0.42);
        const dp = easeSpring(dpRaw, 0.04);
        const cx = sx + (tx - sx) * dp;
        const cy = sy + (ty - sy) * dp;
        dot.setAttribute('cx', cx.toFixed(2));
        dot.setAttribute('cy', cy.toFixed(2));
        const targetOp = isMain ? 1 : 0.78;
        dot.setAttribute('opacity', (0.45 + (targetOp - 0.45) * clamp01(dpRaw * 1.4)).toFixed(3));
      });
      const radarP = seg(p, 0.16, 0.72);
      radarCross.style.transform = `rotate(${(radarP * 90).toFixed(1)}deg)`;
      radarCross.style.opacity = radarP > 0.02 && radarP < 0.98 ? (Math.sin(radarP * Math.PI) * 0.85).toFixed(3) : '0';

      const ringP = easeSpring(seg(p, 0.46, 0.82), 0.05);
      mainRings.forEach((rg) => {
        rg.setAttribute('opacity', (clamp01(ringP) * 0.92).toFixed(3));
        rg.setAttribute('r', (3.6 + ringP * 2.6).toFixed(2));
      });

      pRows.forEach((r, i) => applyLift(r, seg(p, 0.32 + i * 0.14, 0.64 + i * 0.14), 14));
      applyLift(promiseBox, seg(p, 0.55, 0.85), 12);
      // UNTOUCHED benchmark: diagonal chisel-tip highlighter sweep on #F5C842 / #FDE047
      const hlP = easeOut(seg(p, 0.64, 0.92));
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
  const trEls = b.duties.map((d) => {
    const beam = h('span', { className: 'p09-row-beam', 'aria-hidden': 'true' });
    const sIn = h('span', { className: 'p09-cell-inner' }, [renderTextWithArea(d.street)]);
    const cIn = h('span', { className: 'p09-cell-inner' }, [renderTextWithArea(d.company)]);
    rowBeams.push(beam);
    streetInners.push(sIn);
    companyInners.push(cIn);
    const topicTd = h('td', { className: 'p09-col-topic p09-row-v10' }, [beam, document.createTextNode(d.topic)]);
    const tr = h('tr', {}, [
      topicTd,
      h('td', { className: 'p09-col-street' }, [sIn]),
      h('td', { className: 'p09-col-company' }, [cIn]),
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
  const grCards = b.guardrails.map((g) => {
    const frameRect = s('rect', {
      className: 'p09-gr-frame-v7', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
      x: '1', y: '1', width: '98', height: '98', rx: '4', fill: 'none', stroke: 'var(--alert-red)', 'stroke-width': '1.4', 'vector-effect': 'non-scaling-stroke',
    });
    const seal = h('span', { className: 'p09-gr-seal', 'aria-hidden': 'true' });
    const ring = h('span', { className: 'p09-seal-ring', 'aria-hidden': 'true' });
    grFrameRects.push(frameRect);
    grSeals.push(seal);
    grRings.push(ring);
    return h('div', { className: 'p09-gr-card p09-gr-card--v6' }, [
      seal,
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

  motion?.registerBeat(sec, {
    duration: 1040,
    render(p) {
      applyWatermarkDrift(watermark, p, { dx: 10, scaleFrom: 1.03 });
      applyLift(header, seg(p, 0, 0.30), 8);
      applyLift(tableWrap, seg(p, 0.02, 0.28), 6);

      // Tectonic Cleave Blade splitting Street vs Operator (18 cells ALWAYS opacity: 1)
      const bladeP = easeOut(seg(p, 0.02, 0.44));
      cleaveBlade.style.transform = `scaleY(${bladeP.toFixed(4)})`;
      cleaveBlade.style.opacity = bladeP <= 0.01 ? '0' : (1 - seg(p, 0.48, 0.80) * 0.82).toFixed(3);

      trEls.forEach((tr, i) => {
        const splitP = easeOut(seg(p, 0.06 + i * 0.04, 0.46 + i * 0.04));
        tr.style.opacity = '1';
        tr.style.transform = 'none';
        streetInners[i].style.transform = `translate3d(${((1 - splitP) * 10).toFixed(2)}px, 0, 0)`;
        companyInners[i].style.transform = `translate3d(${((1 - splitP) * -10).toFixed(2)}px, 0, 0)`;
        const bp = seg(p, 0.10 + i * 0.05, 0.44 + i * 0.05);
        rowBeams[i].style.transform = `scaleX(${easeOut(bp).toFixed(4)})`;
        rowBeams[i].style.opacity = bp > 0.01 && bp < 0.99 ? Math.sin(bp * Math.PI).toFixed(3) : '0';
      });

      // 3D Vermilion Official Seal Stamps on 4 Guardrails
      grCards.forEach((c, i) => {
        const t = seg(p, 0.42 + i * 0.10, 0.72 + i * 0.10);
        if (t <= 0.005) {
          c.style.opacity = '1';
          c.style.transform = 'scale(1.18) translate3d(0, -6px, 0)';
        } else {
          const k = easeSnapClick(t);
          const sc = 1.18 + (1 - 1.18) * k;
          const dy = -6 + 6 * k;
          c.style.opacity = '1';
          c.style.transform = `scale(${sc.toFixed(4)}) translate3d(0, ${dy.toFixed(2)}px, 0)`;
        }
        const ringP = seg(p, 0.62 + i * 0.08, 0.98);
        grRings[i].style.opacity = ringP > 0.01 && ringP < 0.99 ? ((1 - ringP) * 0.7).toFixed(3) : '0';
        grRings[i].style.transform = `scale(${(1 + ringP * 0.09).toFixed(3)})`;
      });

      grFrameRects.forEach((rect, i) => {
        const fp = easeOut(seg(p, 0.44 + i * 0.08, 0.76 + i * 0.08));
        rect.style.opacity = fp <= 0.01 ? '0' : '1';
        rect.style.strokeDasharray = fp >= 0.99 ? 'none' : '1 1';
        rect.style.strokeDashoffset = (1 - fp).toFixed(4);
        grSeals[i].style.opacity = seg(p, 0.62 + i * 0.07, 0.96).toFixed(3);
      });
    },
  });
}
