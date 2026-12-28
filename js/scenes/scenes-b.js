/**
 * scenes-b.js — V6.0.0 Living Scrolltide & Deck Scenes P06–P09
 * - Zero direct rAF / Zero setInterval inside scenes.
 * - P06: Desktop scroll pinned sticky stage (`180svh`) self-drawing closed loop
 *        with 60fps dot gliding along loop path & syncing stakeholder roles.
 * - P07: Clean 3-tier rising architectural gallery (NO busy mini-charts, NO lone
 *        floating verb glyphs) + single restrained ghost pill opening #p07-lab-dialog.
 * - P08: #0B4650 47-dot whitelist poster + always-visible policy line + verbatim promise.
 * - P09: FULL-LEGIBILITY 3-column governance matrix (ZERO column/row opacity dimming!).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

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

/* ==========================================================================
   P06 · Sticky Scroll-Driven Closed Loop (180svh)
   ========================================================================== */
export function mountP06(sec, ch, store, motion) {
  sec.classList.add('scene--pinned');
  const b = ch.blocks;
  const pin = h('div', { className: 'scene-pin' });
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const track = h('div', {
    className: 'p06-track-line fx-reveal',
    style: '--stagger:1',
  });

  const colEls = b.steps.map((st, idx) => {
    const col = h('article', {
      className: 'p06-col p06-col--v6',
      dataset: { tone: st.tone, active: String(idx === 0) },
    }, [
      h('span', { className: 'p06-node', text: st.num }),
      h('h3', { className: 'p06-col__title', text: st.title }),
      h('p', { className: 'p06-col__body', text: st.body }),
      h('div', { className: 'p06-col__foot', text: st.bottomLine }),
      h('span', { className: `m-cycle-bar${st.tone === 'amber' ? ' m-cycle-bar--amber' : ''}`, 'aria-hidden': 'true' }),
    ]);
    track.appendChild(col);
    return col;
  });
  body.appendChild(track);

  const closedPathD = 'M125,12 L875,12 C875,48 125,48 125,12 Z';
  const loopTrack = s('path', {
    d: closedPathD,
    fill: 'none',
    stroke: 'var(--svg-stroke)',
    'stroke-width': '1',
    'stroke-opacity': '0.45',
  });
  const loopPath = s('path', {
    className: 'p06-loop-path p06-scrub-path',
    pathLength: '1',
    'stroke-dasharray': '1 1',
    'stroke-dashoffset': '0',
    d: closedPathD,
    fill: 'none',
    stroke: 'var(--accent-cyan)',
    'stroke-width': '1.6',
  });
  const returnDash = s('path', {
    className: 'm-dash-flow',
    d: 'M875,12 C875,48 125,48 125,12',
    fill: 'none',
    stroke: 'var(--accent-amber)',
    'stroke-width': '1.1',
    'stroke-opacity': '0.6',
    'stroke-dasharray': '5 6',
  });
  const loopDot = s('circle', {
    className: 'p06-loop-dot',
    cx: '0',
    cy: '0',
    r: '5',
    fill: 'var(--accent-cyan-text)',
    opacity: '1',
  });
  const loopLbl = s('text', {
    x: '500', y: '51', 'text-anchor': 'middle',
    fill: 'var(--svg-muted)', 'font-size': '11.5', 'font-weight': '600',
  });
  loopLbl.textContent = '↺ 每学期闭环迭代 · 持续回流';

  const loopSvg = s('svg', {
    className: 'p06-loop-svg',
    viewBox: '0 0 1000 58',
    preserveAspectRatio: 'xMidYMid meet',
    'aria-hidden': 'true',
  }, [loopTrack, loopPath, returnDash, loopDot, loopLbl]);

  [125, 375, 625, 875].forEach((x, idx) => {
    loopSvg.appendChild(s('circle', {
      cx: String(x), cy: '12', r: '3.2',
      fill: idx === 3 ? 'var(--accent-amber)' : 'var(--accent-cyan)',
    }));
  });
  body.appendChild(h('div', { className: 'p06-loop-wrap' }, [loopSvg]));

  const rolesWrap = h('div', { className: 'p06-roles fx-reveal', style: '--stagger:2' });
  const roleCards = b.roles.map((r) => {
    const card = h('div', {
      className: 'p06-role-card',
      dataset: { stepHit: 'false' },
    }, [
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
  pin.appendChild(inner);
  sec.appendChild(pin);

  let activeStep = 0;
  let totalPathLen = 0;

  function ensureLen() {
    if (!totalPathLen && typeof loopPath.getTotalLength === 'function') {
      try { totalPathLen = loopPath.getTotalLength(); } catch { totalPathLen = 0; }
    }
    return totalPathLen;
  }

  function syncStep(stepIdx) {
    activeStep = ((stepIdx % b.steps.length) + b.steps.length) % b.steps.length;
    const stepNum = activeStep + 1;
    colEls.forEach((col, i) => col.setAttribute('data-active', String(i === activeStep)));
    roleCards.forEach(({ card, stepIds }) => {
      card.setAttribute('data-step-hit', String(stepIds.includes(stepNum)));
    });
  }

  function applyLoopProgress(rawP) {
    const p = clamp01(rawP);
    loopPath.style.strokeDashoffset = (1 - Math.max(0.06, p)).toFixed(4);
    const len = ensureLen();
    if (len > 0) {
      const pt = loopPath.getPointAtLength(len * p);
      loopDot.style.transform = `translate3d(${pt.x.toFixed(2)}px, ${pt.y.toFixed(2)}px, 0)`;
    }
    const stepIdx = Math.min(b.steps.length - 1, Math.floor(p * b.steps.length));
    syncStep(stepIdx);
  }

  syncStep(0);
  loopPath.style.strokeDashoffset = '0';

  motion?.scrollDrive(sec, applyLoopProgress, { alpha: 0.14, initial: 0 });

  motion?.register(sec, {
    onPlay(ctx) {
      if (store.getState().mode === 'scroll' && window.innerWidth > 860) {
        motion.nudgeScroll();
        return;
      }
      if (store.getState().mode === 'scroll') {
        loopPath.style.strokeDashoffset = '0';
        syncStep(0);
        return;
      }
      syncStep(0);
      if (ctx.mode !== 'full') return;
      loopPath.style.strokeDashoffset = '0';
      ctx.flow(loopDot, loopPath, {
        duration: 10000,
        delay: 200,
        iterations: Infinity,
        samples: 64,
        fade: false,
        easing: 'linear',
      });
    },
    onStop() {
      syncStep(0);
    },
  });

  motion?.cycle(sec, {
    count: b.steps.length,
    get: () => activeStep,
    set: (i) => syncStep(i),
    interval: 2600,
    startDelay: 600,
    roots: [track, rolesWrap],
    hoverPause: false,
    interactive: false,
    enabled: () => store.getState().mode === 'deck',
  });
}

/* ==========================================================================
   P07 · Clean 3-Tier Rising Architectural Gallery + Single Ghost Pill Lab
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
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body p07-body-wrap' });

  // Clean subtle rising horizon line connecting the 3 tiers
  const riseSvg = s('svg', {
    className: 'p07-rise-svg',
    viewBox: '0 0 1000 28',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  }, [
    s('path', {
      className: 'm-draw',
      pathLength: '1',
      style: '--m-delay:220ms',
      d: 'M156,23 L500,14 L844,5',
      fill: 'none',
      stroke: 'var(--line-cyan)',
      'stroke-width': '1.25',
    }),
  ]);
  const riseWrap = h('div', { className: 'p07-rise-wrap', 'aria-hidden': 'true' }, [
    riseSvg,
    h('span', { className: 'p07-rise-dot m-settle', style: 'left:15.6%;top:82%;--m-delay:320ms' }),
    h('span', { className: 'p07-rise-dot m-settle', style: 'left:50%;top:50%;--m-delay:460ms' }),
    h('span', { className: 'p07-rise-dot is-amber m-settle', style: 'left:84.4%;top:18%;--m-delay:600ms' }),
  ]);
  body.appendChild(riseWrap);

  // Clean 3-tier architectural gallery (ZERO mini-demo clutter, ZERO lone giant verbs)
  const pedestals = h('div', { className: 'p07-pedestals p07-gallery fx-reveal', style: '--stagger:1', dataset: { m: '' } });

  b.stages.forEach((st, idx) => {
    const poolEl = st.topicPool
      ? h('div', { className: 'p07-topic-pool p07-topic-pool--clean' }, [
          h('p', { className: 'p07-topic-pool__title', text: st.topicPool.title }),
          h('ul', {}, st.topicPool.items.map((it) => h('li', { text: it }))),
        ])
      : null;

    const ped = h('article', {
      className: `p07-ped p07-card-v6 p07-ped--${st.id} m-up`,
      style: `--m-delay:${160 + idx * 100}ms`,
      dataset: { tone: st.tone },
    }, [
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
  });

  body.appendChild(pedestals);

  // Restrained single ghost hairline pill button
  const ctaBtn = h('button', {
    type: 'button',
    className: 'btn-ghost p07-lab-trigger',
    'aria-haspopup': 'dialog',
    'aria-controls': 'p07-lab-dialog',
    text: inter.ctaLabel,
    onClick: () => openLab('primary'),
  });
  body.appendChild(h('div', { className: 'p07-cta-area fx-reveal m-up', style: '--stagger:2;--m-delay:380ms' }, [ctaBtn]));

  inner.appendChild(body);
  sec.appendChild(inner);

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
    const seg = h('div', { className: 'seg-group' });
    inter.primary.presets.forEach((pr) => {
      seg.appendChild(h('button', {
        type: 'button',
        className: 'seg-btn',
        dataset: { preset: pr.id },
        text: pr.label,
        onClick: () => {
          store.setState({ p07PrimaryPattern: [...pr.pattern] });
          updatePrimary();
        },
      }));
    });

    const matrix = h('div', { className: 'lab-matrix', role: 'group', 'aria-label': '3x3像素输入矩阵' });
    const leds = Array.from({ length: 9 }, (_, i) => {
      const btn = h('button', {
        type: 'button',
        className: 'lab-led',
        'aria-label': `像素 ${i + 1}`,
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

    const names = ['禾苗', '齿轮', '笑脸'];
    const bars = names.map((nm) => {
      const fill = h('div', { className: 'lab-bar-fill' });
      const pct = h('span', { className: 'num-tabular', style: 'text-align:right;font-weight:700' });
      const row = h('div', { className: 'lab-bar-row' }, [
        h('span', { text: nm }),
        h('div', { className: 'lab-bar-track' }, [fill]),
        pct,
      ]);
      return { row, fill, pct };
    });

    const stepsTxt = h('span', { className: 'num-tabular', style: 'font-size:13px;color:var(--ink-muted)' });
    const trainBtn = h('button', {
      type: 'button',
      className: 'btn-primary',
      style: 'min-height:40px;padding:0 18px;font-size:13.5px',
      text: '训练一步 (+1)',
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
      type: 'button',
      className: 'btn-ghost',
      text: '重置',
      onClick: () => {
        store.setState({ p07PrimaryPattern: [...PRIMARY_TARGETS.sprout], p07PrimaryWeights: [0.35, 0.35, 0.35], p07PrimarySteps: 0 });
        updatePrimary();
      },
    });

    container.append(
      h('p', { style: 'margin:0;font-size:13.5px;color:var(--ink-secondary)', text: '点击 3×3 方格切换像素或选择预设样本，点击“训练一步”观察特征权重与识别匹配度变化。' }),
      seg,
      h('div', { className: 'lab-perc-layout' }, [
        matrix,
        h('div', { className: 'lab-bars' }, bars.map((x) => x.row)),
      ]),
      h('div', { style: 'display:flex;align-items:center;gap:10px;flex-wrap:wrap' }, [trainBtn, resetBtn, stepsTxt])
    );

    function updatePrimary() {
      const st = store.getState();
      leds.forEach((led, i) => led.setAttribute('data-on', String(Boolean(st.p07PrimaryPattern[i]))));
      const probs = computeProbs(st.p07PrimaryPattern, st.p07PrimaryWeights);
      const maxP = Math.max(...probs);
      bars.forEach((br, i) => {
        br.fill.style.transform = `scaleX(${(probs[i] / 100).toFixed(3)})`;
        br.pct.textContent = `${probs[i]}%`;
        br.row.classList.toggle('is-top', probs[i] === maxP);
      });
      stepsTxt.textContent = `已训练 ${st.p07PrimarySteps} 步`;
      seg.querySelectorAll('button').forEach((btn) => {
        const match = PRIMARY_TARGETS[btn.dataset.preset].every((v, i) => v === st.p07PrimaryPattern[i]);
        btn.setAttribute('data-active', String(match));
      });
    }
    updatePrimary();
  }

  function renderMiddleLab(container) {
    const seg = h('div', { className: 'seg-group' });
    const btns = inter.middle.prompts.map((pr, idx) => {
      const btn = h('button', {
        type: 'button',
        className: idx === 2 ? 'seg-btn seg-btn--amber' : 'seg-btn',
        text: pr.label,
        onClick: () => { store.setState({ p07MiddlePrompt: idx }); updateMid(); },
      });
      seg.appendChild(btn);
      return btn;
    });

    const pointer = h('div', { className: 'lab-spectrum-pointer', style: 'left:16%' });
    const badge = h('span', { className: 'meta-tag' });
    const qText = h('p', { style: 'margin:0;font-size:14.5px;font-weight:600;color:var(--ink-primary)' });
    const sText = h('p', { style: 'margin:6px 0 0;font-size:13.5px;line-height:1.55;color:var(--ink-secondary)' });
    const card = h('div', { className: 'lab-prompt-card' }, [qText, sText]);

    container.append(
      h('p', { style: 'margin:0;font-size:13.5px;color:var(--ink-secondary)', text: '切换不同类型提问，识别 AI 输出的可信度边界与人工核验锚点。' }),
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap' }, [seg, badge]),
      h('div', { className: 'lab-spectrum-rail' }, [pointer]),
      h('div', { style: 'display:flex;justify-content:space-between;font-size:12px;color:var(--ink-muted)' }, [
        h('span', { text: '可靠辅助区' }),
        h('span', { text: '需人工调试区' }),
        h('span', { text: '幻觉越界区' }),
      ]),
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
    const seg = h('div', { className: 'seg-group' });
    const btns = inter.high.scenarios.map((sc, idx) => {
      const btn = h('button', {
        type: 'button',
        className: 'seg-btn seg-btn--amber',
        text: sc.label,
        onClick: () => { store.setState({ p07HighScenario: idx }); updateHigh(); },
      });
      seg.appendChild(btn);
      return btn;
    });

    const pipe = h('div', { className: 'lab-pipe-grid' });
    const nodeTexts = [0, 1, 2].map((i) => {
      const t = h('span');
      pipe.appendChild(h('div', { className: 'lab-pipe-node' }, [
        h('strong', { text: ['01 传感采集', '02 算法与处理', '03 社区响应'][i] }),
        t,
      ]));
      return t;
    });
    const cap = h('p', { style: 'margin:0;font-size:13px;color:var(--ink-muted)' });

    container.append(
      h('p', { style: 'margin:0;font-size:13.5px;color:var(--ink-secondary)', text: '选择真实社区场景，拆解“采集 → 算法 → 响应”的项目化工程链路。' }),
      seg,
      pipe,
      cap
    );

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
      const isSelected = tab.dataset.labTab === targetId;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (isSelected) {
        labBody.setAttribute('aria-labelledby', tab.id);
        if (focusTab) tab.focus({ preventScroll: true });
      }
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
    const activeTab = labTabBtns.find((t) => t.dataset.labTab === stageId);
    (activeTab || labClose)?.focus({ preventScroll: true });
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

    labTabBtns.forEach((tab) => {
      tab.addEventListener('click', () => switchLab(tab.dataset.labTab));
    });

    labTabsEl?.addEventListener('keydown', (e) => {
      if (!labTabBtns.length) return;
      const curIdx = Math.max(0, labTabBtns.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (curIdx + 1) % labTabBtns.length;
      else if (e.key === 'ArrowLeft') nextIdx = (curIdx - 1 + labTabBtns.length) % labTabBtns.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = labTabBtns.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        switchLab(labTabBtns[nextIdx].dataset.labTab, { focusTab: true });
      }
    });

    labDialog.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLab();
        return;
      }
      if (e.key === 'Tab') {
        const items = Array.from(
          labDialog.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }
}

/* ==========================================================================
   P08 · Whitelist Poster + Readable Principles + Verbatim Promise
   ========================================================================== */
export function mountP08(sec, ch, _store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const grid = h('div', { className: 'p08-grid fx-reveal', style: '--stagger:1', dataset: { m: '' } });

  const emblem = s('svg', { className: 'p08-emblem', viewBox: '0 0 80 80', 'aria-hidden': 'true' });
  const ga = 2.399963229728653;
  for (let i = 0; i < 47; i++) {
    const r = 4 + Math.sqrt((i + 1) / 47) * 31;
    const ang = i * ga;
    const cx = 40 + Math.cos(ang) * r;
    const cy = 40 + Math.sin(ang) * r;
    const isMain = i === 4 || i === 12 || i === 21; // 2 main + #22 extension
    const delayMs = Math.round(160 + Math.hypot(cx - 12, cy - 12) * 8);
    if (isMain) {
      emblem.appendChild(s('circle', {
        className: 'p08-dot-ring m-ripple',
        style: `--m-delay:${(i % 3) * 850}ms`,
        cx: cx.toFixed(1), cy: cy.toFixed(1), r: '4.5',
        fill: 'none', stroke: '#F0A960', 'stroke-width': '1',
      }));
    }
    emblem.appendChild(s('circle', {
      className: 'm-settle',
      style: `--m-delay:${delayMs}ms`,
      cx: cx.toFixed(1), cy: cy.toFixed(1), r: isMain ? '2.9' : '1.45',
      fill: isMain ? '#F0A960' : '#7EE2EC', opacity: isMain ? '1' : '0.68',
    }));
  }

  const poster = h('div', { className: 'p08-poster m-up', style: '--m-delay:120ms' }, [
    h('div', { className: 'p08-poster__hero' }, [
      emblem,
      h('div', {}, [
        h('div', {}, [
          h('span', { className: 'p08-kpi-num' }, [
            h('span', { className: 'm-mask' }, [
              h('span', { className: 'm-rise', style: '--m-delay:140ms', text: b.count }),
            ]),
          ]),
          h('span', { className: 'p08-kpi-unit', text: b.unit }),
        ]),
        h('p', { className: 'p08-kpi-label', text: b.baselineLabel }),
      ]),
    ]),
    h('div', { className: 'p08-comp-list' }, [
      ...b.flagships.map((f, idx) => h('div', { className: 'p08-comp-item m-up', style: `--m-delay:${260 + idx * 70}ms` }, [
        h('span', { className: 'p08-comp-tag', text: f.tag }),
        h('span', { text: f.name }),
      ])),
      h('div', { className: 'p08-comp-item p08-comp-item--ext m-up', style: '--m-delay:400ms' }, [
        h('span', { className: 'p08-comp-tag', text: b.extension.tag }),
        h('div', {}, [
          h('span', { text: b.extension.name }),
          h('span', { className: 'p08-comp-note', text: b.extension.note }),
        ]),
      ]),
    ]),
    h('p', { className: 'p08-policy', text: b.policyLine }),
  ]);

  const indexList = h('div', { className: 'p08-index-list', dataset: { lead: 'focus' } });
  const pRows = b.principles.map((p, idx) => {
    const row = h('div', {
      className: 'p08-row m-up',
      style: `--m-delay:${220 + idx * 80}ms`,
      dataset: { active: String(idx === 0) },
    }, [
      h('span', { className: 'p08-row__num', text: p.num }),
      h('div', {}, [
        h('div', { className: 'p08-row__label', text: p.label }),
        h('p', { className: 'p08-row__desc', text: p.desc }),
      ]),
      h('span', { className: 'm-cycle-bar', 'aria-hidden': 'true' }),
    ]);
    indexList.appendChild(row);
    return row;
  });

  const indexCol = h('div', { className: 'p08-index' }, [
    h('h3', { className: 'p08-index-title', text: b.principlesTitle }),
    indexList,
  ]);

  grid.append(poster, indexCol);
  body.appendChild(grid);

  const redlinePanel = h('div', { className: 'p08-redline-panel' },
    b.redlineWarnings.map((w) => h('span', { text: `· ${w}` }))
  );

  body.appendChild(h('div', { className: 'p08-promise fx-reveal m-up', style: '--stagger:2;--m-delay:380ms' }, [
    h('div', { className: 'p08-promise__top' }, [
      h('span', { className: 'p08-promise__text' }, [
        h('strong', { text: ch.footerNote.label }),
        h('span', { className: 'p08-promise__hl-wrap' }, [
          h('span', { className: 'p08-promise__hl', 'aria-hidden': 'true' }),
          h('span', { className: 'p08-promise__verbatim', text: ch.footerNote.body }),
        ]),
      ]),
    ]),
    redlinePanel,
  ]));

  inner.appendChild(body);
  sec.appendChild(inner);

  let activePrinciple = 0;
  function sync(idx) {
    activePrinciple = ((idx % pRows.length) + pRows.length) % pRows.length;
    pRows.forEach((r, i) => r.setAttribute('data-active', String(i === activePrinciple)));
  }
  sync(0);

  motion?.register(sec, {
    onPlay() { sync(0); },
    onStop() { sync(0); },
  });
  motion?.cycle(sec, {
    count: b.principles.length,
    get: () => activePrinciple,
    set: (i) => sync(i),
    interval: 3800,
    startDelay: 1600,
    roots: [indexList],
    hoverPause: false,
    interactive: false,
  });
}

/* ==========================================================================
   P09 · FULL-LEGIBILITY Governance Matrix (ZERO Column/Row Dimming!)
   ========================================================================== */
export function mountP09(sec, ch, _store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const thEls = b.headers.map((hd, idx) => h('th', {
    scope: 'col',
    className: idx === 1 ? 'p09-th-street' : idx === 2 ? 'p09-th-company' : '',
    dataset: { active: 'false' },
  }, [
    h('span', { text: hd }),
    idx > 0 ? h('span', { className: 'm-cycle-bar', 'aria-hidden': 'true' }) : null,
  ]));

  const table = h('table', { className: 'p09-table p09-table--v6' }, [
    h('thead', {}, [h('tr', {}, thEls)]),
  ]);
  const tbody = h('tbody');
  const trEls = b.duties.map((d, idx) => {
    const tr = h('tr', { className: 'm-up', style: `--m-delay:${140 + idx * 55}ms` }, [
      h('td', { className: 'p09-col-topic', text: d.topic }),
      h('td', { className: 'p09-col-street' }, [renderTextWithArea(d.street)]),
      h('td', { className: 'p09-col-company' }, [renderTextWithArea(d.company)]),
    ]);
    tbody.appendChild(tr);
    return tr;
  });
  table.appendChild(tbody);
  const tableWrap = h('div', { className: 'p09-table-wrap fx-reveal', style: '--stagger:1', dataset: { m: '' } }, [table]);
  body.appendChild(tableWrap);

  const grGrid = h('div', { className: 'p09-guardrails__grid' });
  const grCards = b.guardrails.map((g, idx) => {
    const frameRect = s('rect', {
      className: 'p09-gr-frame',
      pathLength: '1',
      x: '1', y: '1', width: '98', height: '98', rx: '4',
      fill: 'none', stroke: 'var(--alert-red)', 'stroke-width': '1.4',
      'vector-effect': 'non-scaling-stroke',
    });
    const frameSvg = s('svg', {
      className: 'p09-gr-svg',
      viewBox: '0 0 100 100',
      preserveAspectRatio: 'none',
      'aria-hidden': 'true',
    }, [frameRect]);

    const card = h('div', {
      className: 'p09-gr-card p09-gr-card--v6 m-up',
      style: `--m-delay:${320 + idx * 65}ms`,
      dataset: { active: 'false' },
    }, [
      frameSvg,
      h('div', { className: 'p09-gr-head' }, [
        h('strong', { text: `底线 ${g.num}` }),
        h('span', { className: 'p09-gr-title', text: g.title }),
      ]),
      h('span', { className: 'p09-gr-text', text: g.text }),
      h('span', { className: 'm-cycle-bar p09-gr-bar', 'aria-hidden': 'true' }),
    ]);
    grGrid.appendChild(card);
    return card;
  });

  const grWrap = h('div', { className: 'p09-guardrails fx-reveal', style: '--stagger:2', dataset: { m: '' } }, [
    h('p', { className: 'p09-guardrails__title', text: b.guardrailsTitle }),
    grGrid,
  ]);
  body.appendChild(grWrap);

  inner.appendChild(body);
  sec.appendChild(inner);

  const totalSteps = 2 + b.guardrails.length;
  let activeSeq = 0;

  function sync(seqIdx) {
    activeSeq = ((seqIdx % totalSteps) + totalSteps) % totalSteps;
    const isStreet = activeSeq === 0;
    const isCompany = activeSeq === 1;
    const grIdx = activeSeq >= 2 ? activeSeq - 2 : -1;
    const activeG = grIdx >= 0 ? b.guardrails[grIdx] : null;

    if (thEls[1]) thEls[1].setAttribute('data-active', String(isStreet));
    if (thEls[2]) thEls[2].setAttribute('data-active', String(isCompany));

    grCards.forEach((card, i) => card.setAttribute('data-active', String(i === grIdx)));

    // Keep BOTH columns and ALL rows at crisp opacity: 1 at all times!
    trEls.forEach((tr, i) => {
      const isAlerted = Boolean(activeG && activeG.dutyIndices.includes(i));
      tr.classList.toggle('is-alerted', isAlerted);
    });
  }

  sync(0);

  motion?.register(sec, {
    onPlay() { sync(0); },
    onStop() { sync(0); },
  });

  motion?.cycle(sec, {
    count: totalSteps,
    get: () => activeSeq,
    set: (i) => sync(i),
    interval: 3000,
    startDelay: 1400,
    roots: [tableWrap, grWrap],
    hoverPause: false,
    interactive: false,
  });
}
