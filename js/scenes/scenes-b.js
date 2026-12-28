/**
 * scenes-b.js — V3.0 Luminous Interactive Scenes P06–P09
 * P06: Neural Conduit 4-Step Loop + Live Student Pulse Playback
 * P07: Full-Stage Curriculum + Neon Micro AI Labs (3x3 LED Perceptron / Spectrum / Pipeline)
 * P08: 47-Star Golden Spiral Whitelist + Policy Redline Laser Scanner
 * P09: Dual-Wing Responsibility Matrix + Protocol Shield Linkage
 */

import { spawnSparkBurst } from '../core/fx-engine.js';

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
   P06 · Neural Conduit Closed Loop
   ========================================================================== */
export function mountP06(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });

  // Toolbar
  const roleBtns = new Map();
  const roleBar = h('div', { className: 'p05-toolbar-group' }, [
    h('span', { className: 'p05-toolbar-label', text: '角色透视' }),
  ]);
  [{ id: 'all', label: '四步全景' }, ...b.roles.map((r) => ({ id: r.role, label: r.role }))].forEach((opt) => {
    const btn = h('button', {
      type: 'button',
      className: 'lux-pill',
      text: opt.label,
      onClick: () => store.setState({ p06Role: opt.id }),
    });
    roleBar.appendChild(btn);
    roleBtns.set(opt.id, btn);
  });

  let playTimer = null;
  const playBtn = h('button', {
    type: 'button',
    className: 'lux-btn lux-btn--primary',
    dataset: { magnetic: '' },
    text: '▶ 推演学生成长闭环',
    onClick: () => {
      if (playTimer) {
        clearInterval(playTimer);
        playTimer = null;
        playBtn.textContent = '▶ 推演学生成长闭环';
        return;
      }
      playBtn.textContent = '❚❚ 暂停推演';
      let step = (store.getState().p06ActiveStep % 4) + 1;
      store.setState({ p06ActiveStep: step, p06Role: 'all' });
      playTimer = setInterval(() => {
        step = (step % 4) + 1;
        store.setState({ p06ActiveStep: step });
      }, 1500);
    },
  });

  body.appendChild(h('div', { className: 'p06-toolbar fx-reveal', style: '--stagger:1' }, [roleBar, playBtn]));

  // Neural conduit SVG connecting 4 stations
  const conduitWrap = h('div', { className: 'p06-track-wrap fx-reveal', style: '--stagger:2' });
  const cSvg = s('svg', { class: 'p06-conduit-svg', viewBox: '0 0 1000 54', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  cSvg.appendChild(s('defs', {}, [
    s('linearGradient', { id: 'p06flow', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
      s('stop', { offset: '0%', 'stop-color': '#2EE6D6' }),
      s('stop', { offset: '65%', 'stop-color': '#14B8A6' }),
      s('stop', { offset: '100%', 'stop-color': '#FF8C42' }),
    ]),
  ]));
  const trackD = 'M125,22 C210,8 290,36 375,22 C460,8 540,36 625,22 C710,8 790,36 875,22';
  cSvg.appendChild(s('path', { d: trackD, fill: 'none', stroke: 'url(#p06flow)', 'stroke-opacity': '0.25', 'stroke-width': '10', 'stroke-linecap': 'round' }));
  cSvg.appendChild(s('path', { d: trackD, fill: 'none', stroke: 'url(#p06flow)', 'stroke-width': '3', 'stroke-linecap': 'round' }));

  const pulseDot = s('circle', { r: '6', fill: '#FFFFFF', stroke: '#2EE6D6', 'stroke-width': '2.5' });
  pulseDot.appendChild(s('animateMotion', { dur: '3.8s', repeatCount: 'indefinite', path: trackD }));
  cSvg.appendChild(pulseDot);

  const nodeXs = [125, 375, 625, 875];
  const nodeCircles = nodeXs.map((x, i) => {
    cSvg.appendChild(s('line', { x1: String(x), y1: '30', x2: String(x), y2: '54', stroke: i === 3 ? '#FF8C42' : '#2EE6D6', 'stroke-opacity': '0.55', 'stroke-width': '2', 'stroke-dasharray': '3 3' }));
    const c = s('circle', { cx: String(x), cy: '22', r: '8', fill: 'var(--svg-surface)', stroke: i === 3 ? '#FF8C42' : '#2EE6D6', 'stroke-width': '2.5' });
    cSvg.appendChild(c);
    return c;
  });
  conduitWrap.appendChild(cSvg);

  // 4 step cards
  const stepsGrid = h('div', { className: 'p06-steps' });
  const stepCards = b.steps.map((st, idx) => {
    const card = h('button', {
      type: 'button',
      className: 'glow-card p06-step',
      dataset: { tilt: '5', tone: st.tone, active: 'false' },
      onClick: () => store.setState({ p06ActiveStep: store.getState().p06ActiveStep === idx + 1 ? 0 : idx + 1 }),
    }, [
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%' }, [
        h('span', { className: 'p06-step__num', text: st.num }),
        h('span', { className: st.tone === 'orange' ? 'tag-badge tag-badge--amber' : 'tag-badge', text: st.tag }),
      ]),
      h('div', { className: 'p06-step__title', text: st.title }),
      h('p', { className: 'p06-step__body', text: st.body }),
      h('div', { className: 'p06-step__foot', text: st.foot }),
    ]);
    stepsGrid.appendChild(card);
    return card;
  });

  conduitWrap.appendChild(stepsGrid);
  body.appendChild(conduitWrap);

  // 3-party interactive role badges
  const rolesWrap = h('div', { className: 'p06-roles fx-reveal', style: '--stagger:3' });
  const roleCards = new Map();
  b.roles.forEach((r) => {
    const rc = h('button', {
      type: 'button',
      className: 'p06-role-card',
      onClick: () => store.setState({ p06Role: store.getState().p06Role === r.role ? 'all' : r.role }),
    }, [
      h('span', {}, [
        h('strong', { style: 'color:var(--accent-cyan-ink)', text: `${r.role}：` }),
        h('span', { style: 'color:var(--ink-secondary)', text: r.desc }),
      ]),
      h('span', { className: 'tag-badge tag-badge--muted', text: `第 ${r.stepIds.join('·')} 步` }),
    ]);
    rolesWrap.appendChild(rc);
    roleCards.set(r.role, rc);
  });
  body.appendChild(rolesWrap);

  inner.appendChild(body);
  const foot = makeFooter(ch, 4);
  if (foot) inner.appendChild(foot);
  sec.appendChild(inner);

  function sync(state) {
    roleBtns.forEach((btn, id) => btn.setAttribute('data-active', String(state.p06Role === id)));
    roleCards.forEach((card, role) => card.setAttribute('data-active', String(state.p06Role === role)));

    const activeRole = b.roles.find((r) => r.role === state.p06Role);
    stepCards.forEach((card, i) => {
      const stepNum = i + 1;
      const inRole = !activeRole || activeRole.stepIds.includes(stepNum);
      card.classList.toggle('is-dim', !inRole);
      const isFocused = state.p06ActiveStep === stepNum;
      card.setAttribute('data-active', String(isFocused));
      nodeCircles[i].setAttribute('r', isFocused ? '11' : '8');
      nodeCircles[i].setAttribute('fill', isFocused ? (i === 3 ? '#FF8C42' : '#2EE6D6') : 'var(--svg-surface)');
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p06Role !== prev.p06Role || next.p06ActiveStep !== prev.p06ActiveStep) sync(next);
  });
}

/* ==========================================================================
   P07 · Full-Stage Curriculum + Neon Micro AI Labs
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

export function mountP07(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });
  const grid = h('div', { className: 'p07-grid fx-reveal', style: '--stagger:1' });

  // --- Stage 1: Primary (3x3 Neon LED Perceptron) ---
  const st1 = b.stages[0];
  const presetBtns = new Map();
  const presetBar = h('div', { className: 'p07-lab-tabs' });
  inter.primary.presets.forEach((pr) => {
    const btn = h('button', {
      type: 'button',
      className: 'lux-pill',
      text: pr.label,
      onClick: () => store.setState({ p07PrimaryPattern: [...pr.pattern] }),
    });
    presetBar.appendChild(btn);
    presetBtns.set(pr.id, btn);
  });

  const ledMatrix = h('div', { className: 'p07-matrix', role: 'group', 'aria-label': '3x3 像素输入矩阵' });
  const ledEls = Array.from({ length: 9 }, (_, i) => {
    const cell = h('button', {
      type: 'button',
      className: 'p07-led',
      dataset: { on: 'false' },
      'aria-label': `像素 ${i + 1}`,
      onClick: () => {
        const nextPat = [...store.getState().p07PrimaryPattern];
        nextPat[i] = nextPat[i] ? 0 : 1;
        store.setState({ p07PrimaryPattern: nextPat });
      },
    });
    ledMatrix.appendChild(cell);
    return cell;
  });

  const barDefs = [
    { name: '禾苗' },
    { name: '齿轮' },
    { name: '笑脸' },
  ];
  const barRows = barDefs.map((bd) => {
    const fill = h('div', { className: 'p07-bar-fill', style: 'width:33%' });
    const pct = h('span', { className: 'tabular', style: 'text-align:right;color:var(--ink-primary);font-weight:700', text: '33%' });
    const row = h('div', { className: 'p07-bar-row' }, [
      h('span', { style: 'color:var(--ink-secondary);font-weight:600', text: bd.name }),
      h('div', { className: 'p07-bar-track' }, [fill]),
      pct,
    ]);
    return { row, fill, pct };
  });

  const stepBadge = h('span', { className: 'tabular', style: 'font-size:11.5px;color:var(--ink-muted);margin-left:auto', text: '训练 0 步' });
  const trainBtn = h('button', {
    type: 'button',
    className: 'lux-btn lux-btn--primary',
    style: 'min-height:32px;padding:4px 12px;font-size:12px',
    text: inter.primary.uiLabels.trainBtn,
    onClick: (e) => {
      const st = store.getState();
      const pat = st.p07PrimaryPattern;
      const keys = ['sprout', 'gear', 'smile'];
      const nextW = st.p07PrimaryWeights.map((w, idx) => {
        const match = pat.reduce((acc, v, i) => acc + (v === PRIMARY_TARGETS[keys[idx]][i] ? 1 : 0), 0);
        return Math.min(2.2, w + (match >= 7 ? 0.35 : -0.05));
      });
      store.setState({ p07PrimaryWeights: nextW, p07PrimarySteps: st.p07PrimarySteps + 1 });
      const rect = e.currentTarget.getBoundingClientRect();
      spawnSparkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, '#2EE6D6', 10);
    },
  });
  const resetTrainBtn = h('button', {
    type: 'button',
    className: 'lux-pill',
    style: 'min-height:32px;padding:4px 10px;font-size:12px',
    text: inter.primary.uiLabels.resetBtn,
    onClick: () => store.setState({ p07PrimaryPattern: [...PRIMARY_TARGETS.sprout], p07PrimaryWeights: [0.35, 0.35, 0.35], p07PrimarySteps: 0 }),
  });

  const primaryCard = h('article', { className: 'glow-card p07-card', dataset: { stage: 'primary', tilt: '4' } }, [
    h('div', { className: 'p07-head' }, [
      h('span', { className: 'p07-stage', text: st1.stage }),
      h('span', { className: 'p07-sub', text: st1.subtitle }),
    ]),
    h('div', { className: 'p07-pills' }, st1.pills.map((p) => h('span', { className: 'tag-badge', text: p }))),
    h('div', { className: 'p07-lab' }, [
      presetBar,
      h('div', { className: 'p07-perc-layout' }, [
        ledMatrix,
        h('div', { className: 'p07-bars' }, barRows.map((x) => x.row)),
      ]),
      h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap' }, [trainBtn, resetTrainBtn, stepBadge]),
    ]),
    h('div', { className: 'p07-goal' }, [
      h('p', { className: 'p07-goal__quote', text: st1.goalQuote }),
      h('p', { className: 'p07-goal__desc', text: st1.goalDesc }),
    ]),
  ]);

  // --- Stage 2: Middle (AI Hallucination Spectrum) ---
  const st2 = b.stages[1];
  const midTabs = h('div', { className: 'p07-lab-tabs' });
  const midBtns = inter.middle.prompts.map((pr, idx) => {
    const btn = h('button', {
      type: 'button',
      className: idx === 2 ? 'lux-pill lux-pill--amber' : 'lux-pill',
      text: pr.label,
      onClick: () => store.setState({ p07MiddlePrompt: idx }),
    });
    midTabs.appendChild(btn);
    return btn;
  });

  const needle = h('div', { className: 'p07-meter-needle', style: 'left:16%' });
  const promptBox = h('div', { className: 'p07-prompt-box', dataset: { zone: 'safe' } });
  const promptTxt = h('div', { style: 'font-weight:700' });
  const promptStatus = h('div', { className: 'p07-prompt-status' });
  const promptBadge = h('span', { className: 'tag-badge', text: '可靠辅助区' });
  promptBox.append(promptTxt, promptStatus);

  const middleCard = h('article', { className: 'glow-card p07-card', dataset: { stage: 'middle', tilt: '4' } }, [
    h('div', { className: 'p07-head' }, [
      h('span', { className: 'p07-stage', text: st2.stage }),
      h('span', { className: 'p07-sub', text: st2.subtitle }),
    ]),
    h('div', { className: 'p07-pills' }, st2.pills.map((p) => h('span', { className: 'tag-badge', text: p }))),
    h('div', { className: 'p07-lab' }, [
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap' }, [midTabs, promptBadge]),
      h('div', { className: 'p07-spectrum' }, [
        h('div', { className: 'p07-meter-rail' }, [needle]),
        h('div', { style: 'display:flex;justify-content:space-between;font-size:10.5px;color:var(--ink-muted)' }, [
          h('span', { text: '可靠辅助' }),
          h('span', { text: '需人工调试' }),
          h('span', { text: '幻觉越界' }),
        ]),
      ]),
      promptBox,
    ]),
    h('div', { className: 'p07-goal' }, [
      h('p', { className: 'p07-goal__quote', text: st2.goalQuote }),
      h('p', { className: 'p07-goal__desc', text: st2.goalDesc }),
    ]),
  ]);

  // --- Stage 3: High (Community AI Pipeline Assembler) ---
  const st3 = b.stages[2];
  const hiTabs = h('div', { className: 'p07-lab-tabs' });
  const hiBtns = inter.high.scenarios.map((sc, idx) => {
    const btn = h('button', {
      type: 'button',
      className: 'lux-pill lux-pill--amber',
      text: sc.label,
      onClick: () => store.setState({ p07HighScenario: idx }),
    });
    hiTabs.appendChild(btn);
    return btn;
  });

  const pipeWrap = h('div', { className: 'p07-pipeline' });
  const pipeNodes = [0, 1, 2].map((i) => {
    const titles = ['01 采集', '02 算法', '03 响应'];
    const txt = h('span', { text: '' });
    const box = h('div', { className: 'p07-pipe-node' }, [
      h('strong', { text: titles[i] }),
      txt,
    ]);
    pipeWrap.appendChild(box);
    return txt;
  });
  const capLine = h('div', { style: 'font-size:11.5px;color:var(--ink-muted);line-height:1.4', text: '' });

  const highCard = h('article', { className: 'glow-card glow-card--amber p07-card', dataset: { stage: 'high', tilt: '4' } }, [
    h('div', { className: 'p07-head' }, [
      h('span', { className: 'p07-stage', text: st3.stage }),
      h('span', { className: 'p07-sub', text: st3.subtitle }),
    ]),
    h('div', { className: 'p07-pills' }, st3.pills.map((p) => h('span', { className: 'tag-badge tag-badge--amber', text: p }))),
    h('div', { className: 'p07-lab' }, [
      hiTabs,
      pipeWrap,
      capLine,
    ]),
    h('div', { className: 'p07-goal' }, [
      h('p', { className: 'p07-goal__quote', text: st3.goalQuote }),
      h('p', { className: 'p07-goal__desc', text: st3.goalDesc }),
    ]),
  ]);

  grid.append(primaryCard, middleCard, highCard);
  body.appendChild(grid);
  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    // Primary
    const pat = state.p07PrimaryPattern;
    ledEls.forEach((cell, i) => cell.setAttribute('data-on', String(Boolean(pat[i]))));
    const probs = computeProbs(pat, state.p07PrimaryWeights);
    const maxP = Math.max(...probs);
    barRows.forEach((br, i) => {
      br.fill.style.width = `${probs[i]}%`;
      br.pct.textContent = `${probs[i]}%`;
      br.row.classList.toggle('is-top', probs[i] === maxP);
    });
    stepBadge.textContent = `训练 ${state.p07PrimarySteps} 步`;
    presetBtns.forEach((btn, id) => {
      const match = PRIMARY_TARGETS[id].every((v, i) => v === pat[i]);
      btn.setAttribute('data-active', String(match));
    });

    // Middle
    const mp = inter.middle.prompts[state.p07MiddlePrompt] || inter.middle.prompts[0];
    midBtns.forEach((btn, i) => btn.setAttribute('data-active', String(i === state.p07MiddlePrompt)));
    const needlePos = mp.zone === 'safe' ? 16 : mp.zone === 'verify' ? 50 : 86;
    needle.style.left = `${needlePos}%`;
    promptBox.dataset.zone = mp.zone;
    promptBadge.textContent = mp.zoneLabel;
    promptBadge.className = mp.zone === 'hallucination' ? 'tag-badge tag-badge--amber' : 'tag-badge';
    promptTxt.textContent = `提问：${mp.prompt}`;
    promptStatus.textContent = mp.statusText;

    // High
    const hs = inter.high.scenarios[state.p07HighScenario] || inter.high.scenarios[0];
    hiBtns.forEach((btn, i) => btn.setAttribute('data-active', String(i === state.p07HighScenario)));
    pipeNodes.forEach((txt, i) => { txt.textContent = hs.nodes[i] || ''; });
    capLine.textContent = `能力主轴：${hs.capability} · ${inter.high.flowLabel}`;
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (
      next.p07PrimaryPattern !== prev.p07PrimaryPattern ||
      next.p07PrimaryWeights !== prev.p07PrimaryWeights ||
      next.p07PrimarySteps !== prev.p07PrimarySteps ||
      next.p07MiddlePrompt !== prev.p07MiddlePrompt ||
      next.p07HighScenario !== prev.p07HighScenario
    ) {
      sync(next);
    }
  });
}

/* ==========================================================================
   P08 · 47-Star Golden Spiral Whitelist + Policy Redline Laser Scanner
   ========================================================================== */
export function mountP08(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });
  const layout = h('div', { className: 'p08-layout fx-reveal', style: '--stagger:1' });

  // Left: 47-star Fibonacci spiral + flagship cards
  const leftCard = h('div', { className: 'glow-card p08-constellation-card' }, [
    h('div', { className: 'p08-scanner-beam', 'aria-hidden': 'true' }),
  ]);

  const spiralSvg = s('svg', { class: 'p08-spiral-svg', viewBox: '0 0 180 180', role: 'img', 'aria-label': '教育部47项白名单竞赛黄金螺旋星阵' });
  spiralSvg.appendChild(s('circle', { cx: '90', cy: '90', r: '78', fill: 'none', stroke: 'var(--svg-stroke)', 'stroke-dasharray': '3 6' }));

  const goldenAngle = 2.399963229728653;
  const starDots = [];
  for (let i = 0; i < 47; i++) {
    const r = 10 + Math.sqrt((i + 1) / 47) * 64;
    const ang = i * goldenAngle;
    const cx = 90 + Math.cos(ang) * r;
    const cy = 90 + Math.sin(ang) * r;
    const isFlagship = i === 4 || i === 12;
    if (isFlagship) {
      spiralSvg.appendChild(s('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: '10', fill: 'rgba(255,140,66,0.22)', stroke: '#FF8C42', 'stroke-width': '1.2' }));
    }
    const dot = s('circle', {
      class: 'p08-star-dot',
      cx: cx.toFixed(1),
      cy: cy.toFixed(1),
      r: isFlagship ? '5.2' : '2.8',
      fill: isFlagship ? '#FF8C42' : '#2EE6D6',
      opacity: isFlagship ? '1' : String((0.45 + (i % 5) * 0.1).toFixed(2)),
    });
    spiralSvg.appendChild(dot);
    starDots.push({ dot, isFlagship });
  }

  leftCard.appendChild(h('div', { className: 'p08-hero-row' }, [
    spiralSvg,
    h('div', {}, [
      h('div', {}, [
        h('span', { className: 'p08-kpi-num tabular', dataset: { countTo: '47', countFrom: '0' }, text: b.count }),
        h('span', { className: 'p08-kpi-unit', text: b.unit }),
      ]),
      h('p', { className: 'p08-kpi-label', text: b.baselineLabel }),
    ]),
  ]));

  leftCard.appendChild(h('span', { className: 'tag-badge tag-badge--muted', style: 'align-self:flex-start', text: b.flagshipTitle }));
  b.flagships.forEach((f) => leftCard.appendChild(h('div', { className: 'p08-flagship', text: f })));
  leftCard.appendChild(h('p', { className: 'p08-policy-note', text: b.policyLine }));

  // Right: 3 principles + redline laser scanner
  const right = h('div', { className: 'p08-right' });
  const scanBtn = h('button', {
    type: 'button',
    className: 'lux-pill lux-pill--amber',
    text: `◎ ${inter.redlineLabel}`,
    onClick: (e) => {
      const nextVal = !store.getState().p08Redline;
      store.setState({ p08Redline: nextVal });
      if (nextVal) {
        const rect = e.currentTarget.getBoundingClientRect();
        spawnSparkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, '#FB7185', 10);
      }
    },
  });

  right.appendChild(h('div', { className: 'p08-right-head' }, [
    h('span', { style: 'font-size:15.5px;font-weight:800;color:var(--ink-primary)', text: b.principlesTitle }),
    scanBtn,
  ]));

  const redlineBox = h('div', { className: 'p08-redline-box', hidden: true },
    inter.redlineWarnings.map((w) => h('span', { className: 'tag-badge tag-badge--amber', text: `✕ ${w}` }))
  );
  right.appendChild(redlineBox);

  const pCards = b.principles.map((p, idx) => {
    const card = h('button', {
      type: 'button',
      className: 'glow-card p08-principle',
      dataset: { tilt: '4', tone: p.tone, active: String(idx === 0) },
      onClick: () => store.setState({ p08Principle: idx }),
    }, [
      h('span', { className: 'p08-principle__title', text: p.label }),
      h('p', { className: 'p08-principle__desc', text: p.desc }),
    ]);
    right.appendChild(card);
    return card;
  });

  layout.append(leftCard, right);
  body.appendChild(layout);
  inner.appendChild(body);

  const foot = makeFooter(ch, 4);
  if (foot) inner.appendChild(foot);
  sec.appendChild(inner);

  function sync(state) {
    pCards.forEach((c, i) => c.setAttribute('data-active', String(i === state.p08Principle)));
    scanBtn.setAttribute('aria-pressed', String(state.p08Redline));
    scanBtn.setAttribute('data-active', String(state.p08Redline));
    leftCard.classList.toggle('is-scanning', state.p08Redline);
    redlineBox.hidden = !state.p08Redline;
    starDots.forEach(({ dot, isFlagship }) => {
      if (state.p08Redline && !isFlagship) dot.setAttribute('opacity', '0.28');
      else dot.setAttribute('opacity', isFlagship ? '1' : '0.7');
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p08Principle !== prev.p08Principle || next.p08Redline !== prev.p08Redline) sync(next);
  });
}

/* ==========================================================================
   P09 · Dual-Wing Responsibility Matrix + Protocol Shield Linkage
   ========================================================================== */
export function mountP09(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });

  // Role lens toolbar
  const roleBtns = new Map();
  const roleGroup = h('div', { className: 'p05-toolbar-group' });
  inter.roles.forEach((r) => {
    const btn = h('button', {
      type: 'button',
      className: 'lux-pill',
      text: r.label,
      onClick: () => store.setState({ p09Role: r.id }),
    });
    roleGroup.appendChild(btn);
    roleBtns.set(r.id, btn);
  });
  body.appendChild(h('div', { className: 'p09-toolbar fx-reveal', style: '--stagger:1' }, [
    roleGroup,
    h('span', { className: 'tag-badge tag-badge--amber', text: '点击下方合规盾牌，高亮受约束权责行' }),
  ]));

  // Dual-wing 6 rows
  const wings = h('div', { className: 'p09-wings fx-reveal', style: '--stagger:2' });
  const wingRows = b.duties.map((d) => {
    const row = h('div', { className: 'p09-wing-row' }, [
      h('div', { className: 'p09-wing-cell p09-wing-cell--street', text: d.street }),
      h('div', { className: 'p09-topic', text: d.topic }),
      h('div', { className: 'p09-wing-cell p09-wing-cell--company', text: d.company }),
    ]);
    wings.appendChild(row);
    return row;
  });
  body.appendChild(wings);

  // Compliance guardrails title + 4 shield buttons
  body.appendChild(h('div', { style: 'display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:800;color:var(--accent-amber-ink)' }, [
    h('span', { text: '◈' }),
    h('span', { text: b.guardrailsTitle }),
  ]));

  const shieldsWrap = h('div', { className: 'p09-shields fx-reveal', style: '--stagger:3' });
  const shieldBtns = b.guardrails.map((g, idx) => {
    const btn = h('button', {
      type: 'button',
      className: 'p09-shield-btn',
      onClick: () => store.setState({ p09Guardrail: store.getState().p09Guardrail === idx ? -1 : idx }),
    }, [
      h('span', { className: 'tag-badge tag-badge--amber', text: `底线 ${idx + 1}` }),
      h('span', { text: g.text }),
    ]);
    shieldsWrap.appendChild(btn);
    return btn;
  });
  body.appendChild(shieldsWrap);

  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    roleBtns.forEach((btn, id) => btn.setAttribute('data-active', String(state.p09Role === id)));
    const activeG = state.p09Guardrail >= 0 ? b.guardrails[state.p09Guardrail] : null;
    shieldBtns.forEach((btn, i) => btn.setAttribute('data-active', String(i === state.p09Guardrail)));
    wingRows.forEach((row, i) => {
      row.classList.toggle('is-dim-street', state.p09Role === 'company');
      row.classList.toggle('is-dim-company', state.p09Role === 'street');
      row.classList.toggle('is-shielded', Boolean(activeG && activeG.dutyIndices.includes(i)));
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p09Role !== prev.p09Role || next.p09Guardrail !== prev.p09Guardrail) sync(next);
  });
}
