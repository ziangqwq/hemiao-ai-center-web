/**
 * scenes-b.js — V7.0.0 Bidirectional Fixed-Speed Architectural Beats P06–P09
 * - Zero direct rAF / Zero setInterval inside scenes.
 * - Echoes P05 `02 CLASSROOM` benchmark: oversized low-opacity watermarks,
 *   delicate 1px hairlines, crisp spacing, zero cluttered boxes.
 * - P06 (1000ms): Faint `01—04` watermark + horizontal loop rail + self-drawing
 *        return arc & dot + stakeholder lights.
 * - P07 (950ms): Faint `01/02/03` tier numerals + stepped gallery rise +
 *        connecting polyline + single ghost pill opening #p07-lab-dialog.
 * - P08 (1050ms): Faint `47` watermark + radial 47-dot bloom + principles +
 *        verbatim promise amber band sweep.
 * - P09 (950ms): FULL-LEGIBILITY 3-column governance matrix (ZERO dimming!) +
 *        6 row wipes + 4 vermilion guardrail SVG lock frames.
 */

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

function applyLift(el, t, dy = 16) {
  if (!el) return;
  const e = easeOut(clamp01(t));
  el.style.opacity = e.toFixed(3);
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
  const colEls = b.steps.map((st, idx) => {
    const col = h('article', {
      className: 'p06-col p06-col--v6',
      dataset: { tone: st.tone, active: String(idx === 0) },
    }, [
      h('span', { className: 'p06-node', text: st.num }),
      h('h3', { className: 'p06-col__title', text: st.title }),
      h('p', { className: 'p06-col__body', text: st.body }),
      h('div', { className: 'p06-col__foot', text: st.bottomLine }),
    ]);
    track.appendChild(col);
    return col;
  });
  body.appendChild(track);

  const closedPathD = 'M125,12 L875,12 C875,48 125,48 125,12 Z';
  const loopTrack = s('path', { d: closedPathD, fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-width': '1', 'stroke-opacity': '0.42' });
  const loopPath = s('path', {
    className: 'p06-loop-path p06-scrub-path', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
    d: closedPathD, fill: 'none', stroke: 'var(--accent-cyan)', 'stroke-width': '1.6',
  });
  const returnDash = s('path', {
    d: 'M875,12 C875,48 125,48 125,12', fill: 'none', stroke: 'var(--accent-amber)',
    'stroke-width': '1.1', 'stroke-opacity': '0.6', 'stroke-dasharray': '5 6',
  });
  const loopDot = s('circle', { className: 'p06-loop-dot', cx: '0', cy: '0', r: '5', fill: 'var(--accent-cyan-text)' });
  const loopLbl = s('text', { x: '500', y: '51', 'text-anchor': 'middle', fill: 'var(--svg-muted)', 'font-size': '11.5', 'font-weight': '600' });
  loopLbl.textContent = '↺ 每学期闭环迭代 · 持续回流';

  const loopSvg = s('svg', { className: 'p06-loop-svg', viewBox: '0 0 1000 58', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' }, [
    loopTrack, loopPath, returnDash, loopDot, loopLbl,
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
    duration: 1000,
    render(p) {
      watermark.style.opacity = (0.045 * seg(p, 0, 0.5)).toFixed(3);
      applyLift(header, seg(p, 0, 0.3), 14);
      colEls.forEach((col, i) => {
        applyLift(col, seg(p, 0.1 + i * 0.12, 0.44 + i * 0.12), 16);
        const isHit = p >= 0.18 + i * 0.16 && (p < 0.34 + i * 0.16 || (i === 3 && p >= 0.72));
        col.setAttribute('data-active', String(isHit));
      });

      const arcP = easeOut(seg(p, 0.32, 0.96));
      loopPath.style.strokeDashoffset = (1 - arcP).toFixed(4);
      const len = ensureLen();
      if (len > 0) {
        const pt = loopPath.getPointAtLength(len * arcP);
        loopDot.style.transform = `translate3d(${pt.x.toFixed(2)}px, ${pt.y.toFixed(2)}px, 0)`;
        loopDot.style.opacity = seg(p, 0.3, 0.44).toFixed(3);
      }
      returnDash.style.opacity = seg(p, 0.62, 0.92).toFixed(3);

      roleCards.forEach(({ card, stepIds }, i) => {
        applyLift(card, seg(p, 0.45 + i * 0.1, 0.8 + i * 0.1), 12);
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
  const riseDots = [
    h('span', { className: 'p07-rise-dot', style: 'left:15.6%;top:82%' }),
    h('span', { className: 'p07-rise-dot', style: 'left:50%;top:50%' }),
    h('span', { className: 'p07-rise-dot is-amber', style: 'left:84.4%;top:18%' }),
  ];
  body.appendChild(h('div', { className: 'p07-rise-wrap', 'aria-hidden': 'true' }, [riseSvg, ...riseDots]));

  const pedestals = h('div', { className: 'p07-pedestals p07-gallery' });
  const cardEls = [];
  b.stages.forEach((st) => {
    const poolEl = st.topicPool
      ? h('div', { className: 'p07-topic-pool p07-topic-pool--clean' }, [
          h('p', { className: 'p07-topic-pool__title', text: st.topicPool.title }),
          h('ul', {}, st.topicPool.items.map((it) => h('li', { text: it }))),
        ])
      : null;

    const ped = h('article', {
      className: `p07-ped p07-card-v6 p07-card-v7 p07-ped--${st.id}`,
      dataset: { tone: st.tone },
    }, [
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
    pedestals.appendChild(ped);
    cardEls.push(ped);
  });
  body.appendChild(pedestals);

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
    duration: 950,
    render(p) {
      applyLift(header, seg(p, 0, 0.32), 14);
      cardEls.forEach((card, i) => applyLift(card, seg(p, 0.1 + i * 0.14, 0.56 + i * 0.14), 26));
      const lineP = easeOut(seg(p, 0.35, 0.85));
      risePath.style.strokeDashoffset = (1 - lineP).toFixed(4);
      riseDots.forEach((d, i) => {
        const dp = easeOut(seg(p, 0.38 + i * 0.16, 0.62 + i * 0.16));
        d.style.opacity = dp.toFixed(3);
        d.style.transform = `scale(${(0.4 + 0.6 * dp).toFixed(3)})`;
      });
      applyLift(ctaArea, seg(p, 0.62, 0.98), 10);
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
    (lastLabTrigger || ctaBtn)?.focus?.({ preventScroll: true });
    lastLabTrigger = null;
  }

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
  const ga = 2.399963229728653;
  const dotNodes = [];
  const mainRings = [];
  for (let i = 0; i < 47; i++) {
    const r = 4 + Math.sqrt((i + 1) / 47) * 31;
    const ang = i * ga;
    const cx = 40 + Math.cos(ang) * r;
    const cy = 40 + Math.sin(ang) * r;
    const isMain = i === 4 || i === 12 || i === 21;
    if (isMain) {
      const ring = s('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: '5.5', fill: 'none', stroke: '#F0A960', 'stroke-width': '1' });
      emblem.appendChild(ring);
      mainRings.push(ring);
    }
    const dot = s('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: isMain ? '2.9' : '1.45', fill: isMain ? '#F0A960' : '#7EE2EC', opacity: '0' });
    emblem.appendChild(dot);
    dotNodes.push({ dot, distNorm: r / 35, isMain });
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
  const promiseBox = h('div', { className: 'p08-promise' }, [
    h('div', { className: 'p08-promise__top' }, [
      h('span', { className: 'p08-promise__text' }, [
        h('strong', { text: ch.footerNote.label }),
        h('span', { className: 'p08-promise__hl-wrap' }, [promiseHl, h('span', { className: 'p08-promise__verbatim', text: ch.footerNote.body })]),
      ]),
    ]),
    h('div', { className: 'p08-redline-panel' }, b.redlineWarnings.map((w) => h('span', { text: `· ${w}` }))),
  ]);
  body.appendChild(promiseBox);
  inner.appendChild(body);
  sec.append(watermark, inner);

  motion?.registerBeat(sec, {
    duration: 1050,
    render(p) {
      watermark.style.opacity = (0.048 * seg(p, 0, 0.5)).toFixed(3);
      applyLift(header, seg(p, 0, 0.3), 14);
      applyLift(poster, seg(p, 0.08, 0.45), 18);

      dotNodes.forEach(({ dot, distNorm, isMain }) => {
        const start = 0.1 + distNorm * 0.42;
        const dp = easeOut(seg(p, start, start + 0.18));
        dot.setAttribute('opacity', (isMain ? dp : dp * 0.72).toFixed(3));
      });
      const ringP = easeOut(seg(p, 0.45, 0.78));
      mainRings.forEach((rg) => {
        rg.setAttribute('opacity', (ringP * 0.85).toFixed(3));
        rg.setAttribute('r', (4 + ringP * 2.2).toFixed(2));
      });

      pRows.forEach((r, i) => applyLift(r, seg(p, 0.32 + i * 0.14, 0.64 + i * 0.14), 14));
      applyLift(promiseBox, seg(p, 0.55, 0.85), 12);
      promiseHl.style.transform = `scaleX(${easeOut(seg(p, 0.68, 1.0)).toFixed(4)})`;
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
  const trEls = b.duties.map((d) => {
    const tr = h('tr', {}, [
      h('td', { className: 'p09-col-topic', text: d.topic }),
      h('td', { className: 'p09-col-street' }, [renderTextWithArea(d.street)]),
      h('td', { className: 'p09-col-company' }, [renderTextWithArea(d.company)]),
    ]);
    tbody.appendChild(tr);
    return tr;
  });
  const tableWrap = h('div', { className: 'p09-table-wrap' }, [
    h('table', { className: 'p09-table p09-table--v6' }, [h('thead', {}, [h('tr', {}, thEls)]), tbody]),
  ]);
  body.appendChild(tableWrap);

  const grFrameRects = [];
  const grCards = b.guardrails.map((g) => {
    const frameRect = s('rect', {
      className: 'p09-gr-frame-v7', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
      x: '1', y: '1', width: '98', height: '98', rx: '4', fill: 'none', stroke: 'var(--alert-red)', 'stroke-width': '1.4', 'vector-effect': 'non-scaling-stroke',
    });
    grFrameRects.push(frameRect);
    return h('div', { className: 'p09-gr-card p09-gr-card--v6' }, [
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
    duration: 950,
    render(p) {
      watermark.style.opacity = (0.042 * seg(p, 0, 0.5)).toFixed(3);
      applyLift(header, seg(p, 0, 0.28), 14);
      applyLift(tableWrap, seg(p, 0.06, 0.34), 12);

      // Keep ALL 18 cells readable at full opacity: 1 when settled!
      trEls.forEach((tr, i) => {
        const rp = easeOut(seg(p, 0.14 + i * 0.065, 0.42 + i * 0.065));
        tr.style.opacity = rp.toFixed(3);
        tr.style.transform = `translate3d(${((1 - rp) * -14).toFixed(2)}px, 0, 0)`;
      });

      applyLift(grWrap, seg(p, 0.42, 0.68), 12);
      grCards.forEach((c, i) => applyLift(c, seg(p, 0.48 + i * 0.09, 0.78 + i * 0.09), 8));
      grFrameRects.forEach((rect, i) => {
        const fp = easeOut(seg(p, 0.50 + i * 0.08, 0.74 + i * 0.08));
        rect.style.strokeDasharray = fp >= 0.99 ? 'none' : '1 1';
        rect.style.strokeDashoffset = (1 - fp).toFixed(4);
      });
    },
  });
}
