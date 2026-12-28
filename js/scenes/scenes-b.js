/**
 * scenes-b.js — V4.1.0 Living Motion Scenes P06–P09
 * - P06: 4-column rise + closed-loop SVG return arc + 10s flow dot syncing step & role;
 *        play button removed; role legend stays manual with L1 affordance.
 * - P07: 3-tier baseline grow + staircase polyline + 3 compact CSS/SVG auto-running
 *        mini demos (zero rAF) + retained accessible Lab Sheet with tap guide on Primary only.
 * - P08: 47-dot radial ripple (main 2 + #22 amber ring pulse) + principles AutoCycle +
 *        amber highlight sweep behind verbatim promise sentence + always-visible redline strip.
 * - P09: Row-by-row table ripple + perspective AutoCycle + vermilion guardrail lock-in
 *        perimeter draw & row linkage cycle.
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

function renderTextWithArea(text) {
  const parts = String(text).split(/(1000㎡|250㎡|200㎡|150㎡|100㎡)/g);
  const frag = document.createDocumentFragment();
  parts.forEach((p) => {
    if (/^\d+㎡$/.test(p)) {
      const wrap = h('span', { className: 'area-pair' }, [
        h('span', { className: 'num-tabular', text: p.replace('㎡', '') }),
        h('span', { className: 'area-unit', text: '㎡' }),
      ]);
      frag.appendChild(wrap);
    } else if (p) {
      frag.appendChild(document.createTextNode(p));
    }
  });
  return frag;
}

function makeHeader(ch) {
  return h('header', { className: 'scene-header fx-reveal', style: '--stagger:0' }, [
    h('p', { className: 'scene-kicker m-up', style: '--m-delay:0ms', text: ch.kicker }),
    h('h2', { className: 'scene-title m-up', style: '--m-delay:90ms' }, [renderTextWithArea(ch.title)]),
    ch.subtitle ? h('p', { className: 'scene-subtitle m-up', style: '--m-delay:180ms' }, [renderTextWithArea(ch.subtitle)]) : null,
  ]);
}

/* ==========================================================================
   P06 · Closed-Loop Track + Return Arc Flow Dot (No Manual Play Button)
   ========================================================================== */
export function mountP06(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const track = h('div', { className: 'p06-track-line fx-reveal', style: '--stagger:1', dataset: { m: '' } });
  const colEls = b.steps.map((st, idx) => {
    const col = h('button', {
      type: 'button',
      className: 'p06-col m-up',
      style: `--m-delay:${160 + idx * 95}ms`,
      dataset: { tone: st.tone, active: 'false' },
      onClick: () => store.setState({ p06ActiveStep: store.getState().p06ActiveStep === idx + 1 ? 0 : idx + 1 }),
    }, [
      h('span', { className: 'p06-node m-settle', style: `--m-delay:${220 + idx * 95}ms`, text: st.num }),
      h('h3', { className: 'p06-col__title', text: st.title }),
      h('span', { className: st.tone === 'amber' ? 'meta-tag meta-tag--amber' : 'meta-tag', style: 'align-self:flex-start', text: st.tag }),
      h('p', { className: 'p06-col__body', text: st.body }),
      h('div', { className: 'p06-col__foot', text: st.foot }),
      h('span', { className: `m-cycle-bar${st.tone === 'amber' ? ' m-cycle-bar--amber' : ''}`, 'aria-hidden': 'true' }),
    ]);
    track.appendChild(col);
    return col;
  });
  body.appendChild(track);

  // Closed-loop SVG rail with return arc below steps 01 -> 04 -> 01
  const closedPathD = 'M125,12 L875,12 C875,46 125,46 125,12 Z';
  const loopPath = s('path', {
    className: 'p06-loop-path m-draw',
    pathLength: '1',
    style: '--m-delay:420ms',
    d: closedPathD,
    fill: 'none',
    stroke: 'var(--line-cyan)',
    'stroke-width': '1.2',
  });
  const returnDash = s('path', {
    className: 'm-dash-flow',
    d: 'M875,12 C875,46 125,46 125,12',
    fill: 'none',
    stroke: 'var(--accent-amber)',
    'stroke-width': '1',
    'stroke-opacity': '0.58',
    'stroke-dasharray': '5 6',
  });
  const loopDot = s('circle', { className: 'p06-loop-dot', cx: '0', cy: '0', r: '4.5', fill: 'var(--accent-cyan-text)', opacity: '0' });
  const loopLbl = s('text', {
    x: '500', y: '48', 'text-anchor': 'middle',
    fill: 'var(--svg-muted)', 'font-size': '11.5', 'font-weight': '600',
  });
  loopLbl.textContent = '↺ 持续迭代 · 闭环回流（点击下方角色可筛选责任步骤）';

  const loopSvg = s('svg', {
    className: 'p06-loop-svg',
    viewBox: '0 0 1000 56',
    preserveAspectRatio: 'xMidYMid meet',
    'aria-hidden': 'true',
  }, [loopPath, returnDash, loopDot, loopLbl]);
  // Anchor node ticks
  [125, 375, 625, 875].forEach((x, idx) => {
    loopSvg.appendChild(s('circle', {
      cx: String(x), cy: '12', r: '3',
      fill: idx === 3 ? 'var(--accent-amber)' : 'var(--accent-cyan)',
    }));
  });
  body.appendChild(h('div', { className: 'p06-loop-wrap', dataset: { m: '' } }, [loopSvg]));

  const rolesWrap = h('div', { className: 'p06-roles fx-reveal m-up', style: '--stagger:3;--m-delay:420ms' });
  const roleBtns = new Map();
  b.roles.forEach((r) => {
    const btn = h('button', {
      type: 'button',
      className: 'p06-role-btn',
      dataset: { active: 'false', stepHit: 'false' },
      onClick: () => store.setState({ p06Role: store.getState().p06Role === r.role ? 'all' : r.role, p06ActiveStep: 0 }),
    }, [
      h('span', { className: 'p06-role-lead' }, [
        h('span', { className: 'm-aff-dot', 'aria-hidden': 'true' }),
        h('span', {}, [h('strong', { text: `${r.role}：` }), r.desc]),
      ]),
      h('span', { className: 'meta-tag meta-tag--neutral', text: `第 ${r.stepIds.join('·')} 步` }),
    ]);
    rolesWrap.appendChild(btn);
    roleBtns.set(r.role, btn);
  });
  body.appendChild(rolesWrap);

  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const activeRole = b.roles.find((r) => r.role === state.p06Role);
    roleBtns.forEach((btn, role) => {
      const rObj = b.roles.find((x) => x.role === role);
      btn.setAttribute('data-active', String(state.p06Role === role));
      const hitByStep = state.p06Role === 'all' && state.p06ActiveStep > 0 && Boolean(rObj?.stepIds.includes(state.p06ActiveStep));
      btn.setAttribute('data-step-hit', String(hitByStep));
    });
    colEls.forEach((col, i) => {
      const stepNum = i + 1;
      const inRole = !activeRole || activeRole.stepIds.includes(stepNum);
      col.classList.toggle('is-dim', !inRole);
      col.setAttribute('data-active', String(state.p06ActiveStep === stepNum));
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p06Role !== prev.p06Role || next.p06ActiveStep !== prev.p06ActiveStep) sync(next);
  });

  motion?.register(sec, {
    onPlay(ctx) {
      if (store.getState().p06ActiveStep === 0 && store.getState().p06Role === 'all') {
        store.setState({ p06ActiveStep: 1 });
      }
      if (ctx.mode !== 'full') return;
      ctx.flow(loopDot, loopPath, {
        duration: 10000,
        delay: 400,
        iterations: Infinity,
        samples: 64,
        fade: false,
        easing: 'linear',
      });
    },
  });

  motion?.cycle(sec, {
    count: 4,
    get: () => {
      const st = store.getState().p06ActiveStep;
      return st >= 1 && st <= 4 ? st - 1 : 0;
    },
    set: (i) => store.setState({ p06ActiveStep: i + 1 }),
    interval: 2500,
    startDelay: 1200,
    roots: [track, rolesWrap],
    hoverPause: true,
    enabled: () => store.getState().p06Role === 'all',
  });
}

/* ==========================================================================
   P07 · 3-Tier Rising Pedestals + Embedded Mini Demos + Lab Sheet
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

function buildMiniDemo(stageId) {
  if (stageId === 'primary') {
    const sproutSet = new Set([1, 3, 4, 5, 7]);
    const grid = h('div', { className: 'p07-mini-grid', 'aria-hidden': 'true' },
      Array.from({ length: 9 }, (_, i) => h('span', {
        className: `p07-mini-cell${sproutSet.has(i) ? ' is-target' : ''}`,
        style: `--ci:${i}`,
      }))
    );
    const bars = h('div', { className: 'p07-mini-bars', 'aria-hidden': 'true' }, [
      h('div', { className: 'p07-mini-bar-row' }, [h('span', { text: '禾苗' }), h('i', { className: 'p07-mini-fill is-win' })]),
      h('div', { className: 'p07-mini-bar-row' }, [h('span', { text: '齿轮' }), h('i', { className: 'p07-mini-fill is-mid' })]),
      h('div', { className: 'p07-mini-bar-row' }, [h('span', { text: '笑脸' }), h('i', { className: 'p07-mini-fill is-low' })]),
    ]);
    return h('div', { className: 'p07-mini p07-mini--primary', 'aria-hidden': 'true' }, [
      h('p', { className: 'p07-mini__label', text: '自动演示 · 感知机权重收敛' }),
      h('div', { className: 'p07-mini-perc' }, [grid, bars]),
    ]);
  }
  if (stageId === 'middle') {
    return h('div', { className: 'p07-mini p07-mini--middle', 'aria-hidden': 'true' }, [
      h('p', { className: 'p07-mini__label', text: '自动演示 · 幻觉边界频谱' }),
      h('div', { className: 'p07-mini-rail' }, [
        h('span', { className: 'p07-mini-needle' }),
      ]),
      h('div', { className: 'p07-mini-tags' }, [
        h('span', { className: 'is-t1', text: '可信辅助' }),
        h('span', { className: 'is-t2', text: '人工核验' }),
        h('span', { className: 'is-t3', text: '拦截幻觉' }),
      ]),
      h('div', { className: 'p07-mini-quotes' }, [
        h('span', { className: 'q1', text: '解释特征提取 → 课堂验证' }),
        h('span', { className: 'q2', text: '生成代码思路 → 核对接口' }),
        h('span', { className: 'q3', text: '询问“保奖文号” → 风险提示' }),
      ]),
    ]);
  }
  // High school pipeline SVG
  const pipePath = s('path', {
    className: 'p07-mini-pipe-path',
    d: 'M42,24 L238,24',
    fill: 'none',
    stroke: 'var(--line-amber)',
    'stroke-width': '1.2',
  });
  const pipeSvg = s('svg', { className: 'p07-mini-pipe-svg', viewBox: '0 0 280 56', 'aria-hidden': 'true' }, [
    pipePath,
    s('line', { className: 'm-dash-flow', x1: '42', y1: '24', x2: '238', y2: '24', stroke: 'var(--accent-amber)', 'stroke-width': '1.5', 'stroke-dasharray': '4 6' }),
    s('circle', { cx: '42', cy: '24', r: '10', fill: 'var(--surface-elevated)', stroke: 'var(--accent-cyan)', 'stroke-width': '1.5' }),
    s('circle', { cx: '140', cy: '24', r: '10', fill: 'var(--surface-elevated)', stroke: 'var(--accent-amber)', 'stroke-width': '1.5' }),
    s('circle', { cx: '238', cy: '24', r: '10', fill: 'var(--surface-elevated)', stroke: 'var(--accent-cyan)', 'stroke-width': '1.5' }),
    s('circle', { className: 'p07-mini-pulse-dot', cx: '0', cy: '0', r: '3.6', fill: 'var(--accent-amber)', opacity: '0' }),
  ]);
  const labels = [
    [42, '传感采集'],
    [140, '算法识别'],
    [238, '社区预警'],
  ];
  labels.forEach(([x, text]) => {
    const t = s('text', { x: String(x), y: '48', 'text-anchor': 'middle', fill: 'var(--svg-muted)', 'font-size': '10.5', 'font-weight': '600' });
    t.textContent = text;
    pipeSvg.appendChild(t);
  });
  return h('div', { className: 'p07-mini p07-mini--high', 'aria-hidden': 'true' }, [
    h('p', { className: 'p07-mini__label', text: '自动演示 · 社区 AI 应急管线' }),
    pipeSvg,
  ]);
}

export function mountP07(sec, ch, store, motion) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body p07-body-wrap' });

  // Subtle rising growth polyline spanning behind/above the 3 pedestals
  const riseSvg = s('svg', {
    className: 'p07-rise-svg',
    viewBox: '0 0 900 46',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  }, [
    s('path', {
      className: 'm-draw',
      pathLength: '1',
      style: '--m-delay:260ms',
      d: 'M140,38 L450,24 L760,8',
      fill: 'none',
      stroke: 'var(--line-cyan)',
      'stroke-width': '1.35',
      'vector-effect': 'non-scaling-stroke',
    }),
  ]);
  const riseWrap = h('div', { className: 'p07-rise-wrap', 'aria-hidden': 'true' }, [
    riseSvg,
    h('span', { className: 'p07-rise-dot m-settle', style: 'left:15.55%;top:82.6%;--m-delay:380ms' }),
    h('span', { className: 'p07-rise-dot m-settle', style: 'left:50%;top:52.2%;--m-delay:540ms' }),
    h('span', { className: 'p07-rise-dot is-amber m-settle', style: 'left:84.44%;top:17.4%;--m-delay:700ms' }),
  ]);
  body.appendChild(riseWrap);

  const pedestals = h('div', { className: 'p07-pedestals fx-reveal', style: '--stagger:1', dataset: { m: '' } });
  const triggerMap = new Map();
  let primaryTriggerHost = null;

  b.stages.forEach((st, idx) => {
    const triggerBtn = h('button', {
      type: 'button',
      className: 'btn-ghost p07-lab-trigger',
      'aria-haspopup': 'dialog',
      onClick: () => openLab(st.id),
    }, [
      h('span', { className: 'm-aff-dot', 'aria-hidden': 'true' }),
      h('span', { text: '深入体验 ↗' }),
    ]);
    triggerMap.set(st.id, triggerBtn);

    const triggerHost = h('div', { className: 'p07-trigger-host' }, [triggerBtn]);
    if (st.id === 'primary') primaryTriggerHost = triggerHost;

    const poolEl = st.topicPool
      ? h('div', { className: 'p07-topic-pool' }, [
          h('p', { className: 'p07-topic-pool__title', text: st.topicPool.title }),
          h('ul', {}, st.topicPool.items.map((it) => h('li', { text: it }))),
        ])
      : null;

    const ped = h('article', {
      className: `p07-ped p07-ped--${st.id} m-grow-y`,
      style: `--m-delay:${120 + idx * 120}ms`,
    }, [
      h('div', { className: 'p07-ped__head' }, [
        h('div', { className: 'p07-ped__title-wrap' }, [
          h('span', { className: 'p07-ped__num', text: st.num }),
          h('h3', { className: 'p07-ped__stage', text: st.stage }),
        ]),
        h('span', { className: 'p07-ped__sub', text: st.subtitle }),
      ]),
      h('ul', { className: 'p07-course-list' }, st.courses.map((c) => h('li', { text: c }))),
      poolEl,
      buildMiniDemo(st.id),
      triggerHost,
      h('div', { className: 'p07-goal' }, [
        h('p', { className: 'p07-goal__kicker', text: '核心培养目标' }),
        h('p', { className: 'p07-goal__quote', text: st.goalQuote }),
        h('p', { className: 'p07-goal__desc', text: st.goalDesc }),
      ]),
    ]);
    pedestals.appendChild(ped);
  });

  body.appendChild(pedestals);
  inner.appendChild(body);
  sec.appendChild(inner);

  if (primaryTriggerHost) {
    motion?.guide(sec, {
      host: primaryTriggerHost,
      key: 'p07-lab',
      text: '点击 · 亲手体验 3×3 感知机训练',
      gesture: 'tap',
      x: '50%',
      y: '50%',
      chip: 'top',
      delay: 1900,
    });
  }

  // Flow the high-school pipeline dot in exact SVG coordinate space
  motion?.register(sec, {
    onPlay(ctx) {
      if (ctx.mode !== 'full') return;
      const dot = sec.querySelector('.p07-mini-pulse-dot');
      const path = sec.querySelector('.p07-mini-pipe-path');
      if (dot && path) {
        ctx.flow(dot, path, { duration: 3600, iterations: Infinity, samples: 32, easing: 'linear' });
      }
    },
  });

  // Accessible Lab Sheet Wiring (#p07-lab-dialog)
  const labDialog = document.getElementById('p07-lab-dialog');
  const labTitle = document.getElementById('p07-lab-title');
  const labKicker = document.getElementById('p07-lab-kicker');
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

  function openLab(stageId) {
    if (!labDialog || !labBody || !labTitle) return;
    const st = b.stages.find((x) => x.id === stageId);
    if (!st) return;
    lastLabTrigger = triggerMap.get(stageId) || document.activeElement;
    labKicker.textContent = `微实验体验 · ${st.stage}`;
    labTitle.textContent = st.labTitle;
    labBody.innerHTML = '';
    if (stageId === 'primary') renderPrimaryLab(labBody);
    else if (stageId === 'middle') renderMiddleLab(labBody);
    else renderHighLab(labBody);

    store.setState({ p07ActiveLab: stageId });
    labClose?.focus({ preventScroll: true });
  }

  function closeLab() {
    if (!store.getState().p07ActiveLab) return;
    store.setState({ p07ActiveLab: null });
    lastLabTrigger?.focus?.({ preventScroll: true });
    lastLabTrigger = null;
  }

  if (labDialog && !labDialog.dataset.bound) {
    labDialog.dataset.bound = 'true';
    labClose?.addEventListener('click', closeLab);
    labDialog.addEventListener('click', (e) => { if (e.target === labDialog) closeLab(); });
    labDialog.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLab();
        return;
      }
      if (e.key === 'Tab') {
        const items = Array.from(labDialog.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null);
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
   P08 · Whitelist Poster (47-Dot Ripple + #22 Amber) + Always-On Redline
   ========================================================================== */
export function mountP08(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const grid = h('div', { className: 'p08-grid fx-reveal', style: '--stagger:1', dataset: { m: '' } });

  // Compact 47-dot golden spiral emblem with radial ripple delays + 2 main + #22 amber rings
  const emblem = s('svg', { className: 'p08-emblem', viewBox: '0 0 80 80', 'aria-hidden': 'true' });
  const ga = 2.399963229728653;
  for (let i = 0; i < 47; i++) {
    const r = 4 + Math.sqrt((i + 1) / 47) * 31;
    const ang = i * ga;
    const cx = 40 + Math.cos(ang) * r;
    const cy = 40 + Math.sin(ang) * r;
    const isMain = i === 4 || i === 12 || i === 21; // 2 main + #22 extension
    const delayMs = Math.round(180 + Math.hypot(cx - 12, cy - 12) * 8);
    if (isMain) {
      emblem.appendChild(s('circle', {
        className: 'p08-dot-ring m-ripple',
        style: `--m-delay:${(i % 3) * 850}ms`,
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: '4.5',
        fill: 'none',
        stroke: '#F0A960',
        'stroke-width': '1',
      }));
    }
    emblem.appendChild(s('circle', {
      className: 'm-settle',
      style: `--m-delay:${delayMs}ms`,
      cx: cx.toFixed(1),
      cy: cy.toFixed(1),
      r: isMain ? '2.9' : '1.45',
      fill: isMain ? '#F0A960' : '#7EE2EC',
      opacity: isMain ? '1' : '0.68',
    }));
  }

  const poster = h('div', { className: 'p08-poster m-up', style: '--m-delay:120ms' }, [
    h('div', { className: 'p08-poster__hero' }, [
      emblem,
      h('div', {}, [
        h('div', {}, [
          h('span', { className: 'p08-kpi-num' }, [
            h('span', { className: 'm-mask' }, [
              h('span', { className: 'm-rise', style: '--m-delay:160ms', text: b.count }),
            ]),
          ]),
          h('span', { className: 'p08-kpi-unit', text: b.unit }),
        ]),
        h('p', { className: 'p08-kpi-label', text: b.baselineLabel }),
      ]),
    ]),
    h('div', { className: 'p08-comp-list' }, [
      ...b.flagships.map((f, idx) => h('div', { className: 'p08-comp-item m-up', style: `--m-delay:${320 + idx * 80}ms` }, [
        h('span', { className: 'p08-comp-tag', text: f.tag }),
        h('span', { text: f.name }),
      ])),
      h('div', { className: 'p08-comp-item p08-comp-item--ext m-up', style: '--m-delay:480ms' }, [
        h('span', { className: 'p08-comp-tag', text: b.extension.tag }),
        h('div', {}, [
          h('span', { text: b.extension.name }),
          h('span', { className: 'p08-comp-note', text: b.extension.note }),
        ]),
      ]),
    ]),
    // Always visible policy line
    h('p', { className: 'p08-policy', text: b.policyLine }),
  ]);

  const indexCol = h('div', { className: 'p08-index' }, [
    h('h3', { className: 'p08-index-title', text: b.principlesTitle }),
  ]);
  const pRows = b.principles.map((p, idx) => {
    const row = h('button', {
      type: 'button',
      className: 'p08-row m-up',
      style: `--m-delay:${240 + idx * 90}ms`,
      dataset: { active: String(idx === 0) },
      onClick: () => store.setState({ p08Principle: idx }),
    }, [
      h('span', { className: 'p08-row__num', text: p.num }),
      h('div', {}, [
        h('div', { className: 'p08-row__label', text: p.label }),
        h('p', { className: 'p08-row__desc', text: p.desc }),
      ]),
      h('span', { className: 'm-cycle-bar', 'aria-hidden': 'true' }),
    ]);
    indexCol.appendChild(row);
    return row;
  });

  grid.append(poster, indexCol);
  body.appendChild(grid);

  // Bottom warm-amber verbatim promise bar (marker highlight grows behind text) + ALWAYS-VISIBLE redline strip
  const redlinePanel = h('div', { className: 'p08-redline-panel' },
    b.redlineWarnings.map((w) => h('span', { text: `· ${w}` }))
  );

  body.appendChild(h('div', { className: 'p08-promise fx-reveal m-up', style: '--stagger:2;--m-delay:420ms' }, [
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

  function sync(state) {
    pRows.forEach((r, i) => r.setAttribute('data-active', String(i === state.p08Principle)));
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p08Principle !== prev.p08Principle) sync(next);
  });

  motion?.cycle(sec, {
    count: b.principles.length,
    get: () => store.getState().p08Principle,
    set: (i) => store.setState({ p08Principle: i }),
    interval: 3600,
    startDelay: 1600,
    roots: [indexCol],
    hoverPause: true,
  });
}

/* ==========================================================================
   P09 · Unified Governance Table + Perspective Cycle + Guardrail Lock-In
   ========================================================================== */
export function mountP09(sec, ch, store, motion) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const roleIds = ['all', 'street', 'company'];
  const roleGroup = h('div', { className: 'seg-group' });
  const roleBtns = new Map();
  [{ id: 'all', label: '全景对照' }, { id: 'street', label: '街道主导' }, { id: 'company', label: '码赛客执行' }].forEach((r) => {
    const btn = h('button', {
      type: 'button',
      className: 'seg-btn p09-role-btn',
      text: r.label,
      onClick: () => store.setState({ p09Role: r.id }),
    }, [
      h('span', { className: 'm-cycle-bar', 'aria-hidden': 'true' }),
    ]);
    roleGroup.appendChild(btn);
    roleBtns.set(r.id, btn);
  });

  body.appendChild(h('div', { className: 'p09-top fx-reveal', style: '--stagger:1' }, [
    roleGroup,
    h('span', { style: 'font-size:12.5px;color:var(--ink-muted)', text: '自动轮巡视角与合规底线 · 点击可手动锁定' }),
  ]));

  // Unified 3-column table with row-by-row entrance ripple
  const table = h('table', { className: 'p09-table' }, [
    h('thead', {}, [
      h('tr', {}, b.headers.map((hd) => h('th', { scope: 'col', text: hd }))),
    ]),
  ]);
  const tbody = h('tbody');
  const trEls = b.duties.map((d, idx) => {
    const tr = h('tr', { className: 'm-up', style: `--m-delay:${160 + idx * 65}ms` }, [
      h('td', { className: 'p09-col-topic', text: d.topic }),
      h('td', { className: 'p09-col-street' }, [renderTextWithArea(d.street)]),
      h('td', { className: 'p09-col-company' }, [renderTextWithArea(d.company)]),
    ]);
    tbody.appendChild(tr);
    return tr;
  });
  table.appendChild(tbody);
  const tableWrap = h('div', { className: 'p09-table-wrap fx-reveal', style: '--stagger:2', dataset: { m: '' } }, [table]);
  body.appendChild(tableWrap);

  // Independent vermilion-red guardrail band with SVG lock-in perimeter
  const grGrid = h('div', { className: 'p09-guardrails__grid' });
  const grBtns = b.guardrails.map((g, idx) => {
    const frameRect = s('rect', {
      className: 'p09-gr-frame',
      pathLength: '1',
      x: '1', y: '1', width: '98', height: '98', rx: '4',
      fill: 'none', stroke: 'var(--alert-red)', 'stroke-width': '1.6',
      'vector-effect': 'non-scaling-stroke',
    });
    const frameSvg = s('svg', {
      className: 'p09-gr-svg',
      viewBox: '0 0 100 100',
      preserveAspectRatio: 'none',
      'aria-hidden': 'true',
    }, [frameRect]);

    const btn = h('button', {
      type: 'button',
      className: 'p09-gr-btn m-up',
      style: `--m-delay:${360 + idx * 70}ms`,
      onClick: () => store.setState({ p09Guardrail: store.getState().p09Guardrail === idx ? -1 : idx }),
    }, [
      frameSvg,
      h('strong', { text: `底线 ${g.num}` }),
      h('span', { text: g.text }),
      h('span', { className: 'm-cycle-bar p09-gr-bar', 'aria-hidden': 'true' }),
    ]);
    grGrid.appendChild(btn);
    return btn;
  });

  const grWrap = h('div', { className: 'p09-guardrails fx-reveal', style: '--stagger:3', dataset: { m: '' } }, [
    h('p', { className: 'p09-guardrails__title', text: b.guardrailsTitle }),
    grGrid,
  ]);
  body.appendChild(grWrap);

  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    roleBtns.forEach((btn, id) => btn.setAttribute('data-active', String(state.p09Role === id)));
    const activeG = state.p09Guardrail >= 0 ? b.guardrails[state.p09Guardrail] : null;
    grBtns.forEach((btn, i) => btn.setAttribute('data-active', String(i === state.p09Guardrail)));
    trEls.forEach((tr, i) => {
      tr.classList.toggle('is-dim-street', state.p09Role === 'company');
      tr.classList.toggle('is-dim-company', state.p09Role === 'street');
      tr.classList.toggle('is-alerted', Boolean(activeG && activeG.dutyIndices.includes(i)));
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p09Role !== prev.p09Role || next.p09Guardrail !== prev.p09Guardrail) sync(next);
  });

  motion?.cycle(sec, {
    count: roleIds.length,
    get: () => Math.max(0, roleIds.indexOf(store.getState().p09Role)),
    set: (i) => store.setState({ p09Role: roleIds[i] }),
    interval: 3600,
    startDelay: 1600,
    roots: [roleGroup, tableWrap],
    hoverPause: true,
  });

  motion?.cycle(sec, {
    count: b.guardrails.length,
    get: () => (store.getState().p09Guardrail >= 0 ? store.getState().p09Guardrail : 0),
    set: (i) => store.setState({ p09Guardrail: i }),
    interval: 3600,
    startDelay: 2200,
    roots: [grWrap],
    hoverPause: true,
  });
}
