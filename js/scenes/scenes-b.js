/**
 * scenes-b.js — V4.0.0 Apple Keynote Obsidian Scenes P06–P09
 * P06: Open 4-Column Horizontal Track + Interactive Role Legend
 * P07: Staggered 3-Tier Rising Architectural Pedestals + Accessible Lab Sheet
 * P08: #0B4650 Whitelist Poster (static 47 + #22 extension) + Open Index + Redline Collapse
 * P09: Unified 3-Column Governance Table + Vermilion-Red Guardrail Band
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
    h('p', { className: 'scene-kicker', text: ch.kicker }),
    h('h2', { className: 'scene-title' }, [renderTextWithArea(ch.title)]),
    ch.subtitle ? h('p', { className: 'scene-subtitle' }, [renderTextWithArea(ch.subtitle)]) : null,
  ]);
}

/* ==========================================================================
   P06 · Open 4-Column Horizontal Track + Role Legend
   ========================================================================== */
export function mountP06(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  let playTimer = null;
  const playBtn = h('button', {
    type: 'button',
    className: 'btn-ghost',
    text: '▶ 推演闭环',
    onClick: () => {
      if (playTimer) {
        clearInterval(playTimer);
        playTimer = null;
        playBtn.textContent = '▶ 推演闭环';
        playBtn.setAttribute('aria-pressed', 'false');
        return;
      }
      playBtn.textContent = '暂停推演';
      playBtn.setAttribute('aria-pressed', 'true');
      let st = (store.getState().p06ActiveStep % 4) + 1;
      store.setState({ p06ActiveStep: st, p06Role: 'all' });
      if (store.getState().reducedMotion) return;
      playTimer = setInterval(() => {
        st = (st % 4) + 1;
        store.setState({ p06ActiveStep: st });
      }, 1400);
    },
  });

  body.appendChild(h('div', { className: 'p06-top fx-reveal', style: '--stagger:1' }, [playBtn]));

  const track = h('div', { className: 'p06-track-line fx-reveal', style: '--stagger:2' });
  const colEls = b.steps.map((st, idx) => {
    const col = h('button', {
      type: 'button',
      className: 'p06-col',
      dataset: { tone: st.tone, active: 'false' },
      onClick: () => store.setState({ p06ActiveStep: store.getState().p06ActiveStep === idx + 1 ? 0 : idx + 1 }),
    }, [
      h('span', { className: 'p06-node', text: st.num }),
      h('h3', { className: 'p06-col__title', text: st.title }),
      h('span', { className: st.tone === 'amber' ? 'meta-tag meta-tag--amber' : 'meta-tag', style: 'align-self:flex-start', text: st.tag }),
      h('p', { className: 'p06-col__body', text: st.body }),
      h('div', { className: 'p06-col__foot', text: st.foot }),
    ]);
    track.appendChild(col);
    return col;
  });
  body.appendChild(track);

  const rolesWrap = h('div', { className: 'p06-roles fx-reveal', style: '--stagger:3' });
  const roleBtns = new Map();
  b.roles.forEach((r) => {
    const btn = h('button', {
      type: 'button',
      className: 'p06-role-btn',
      dataset: { active: 'false' },
      onClick: () => store.setState({ p06Role: store.getState().p06Role === r.role ? 'all' : r.role, p06ActiveStep: 0 }),
    }, [
      h('span', {}, [h('strong', { text: `${r.role}：` }), r.desc]),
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
    roleBtns.forEach((btn, role) => btn.setAttribute('data-active', String(state.p06Role === role)));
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
}

/* ==========================================================================
   P07 · Staggered 3-Tier Rising Pedestals + Accessible On-Demand Lab Sheet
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
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const pedestals = h('div', { className: 'p07-pedestals fx-reveal', style: '--stagger:1' });
  const triggerMap = new Map();

  b.stages.forEach((st) => {
    const triggerBtn = h('button', {
      type: 'button',
      className: 'btn-ghost p07-lab-trigger',
      text: '体验微实验 ↗',
      'aria-haspopup': 'dialog',
      onClick: () => openLab(st.id),
    });
    triggerMap.set(st.id, triggerBtn);

    const poolEl = st.topicPool
      ? h('div', { className: 'p07-topic-pool' }, [
          h('p', { className: 'p07-topic-pool__title', text: st.topicPool.title }),
          h('ul', {}, st.topicPool.items.map((it) => h('li', { text: it }))),
        ])
      : null;

    const ped = h('article', { className: `p07-ped p07-ped--${st.id}` }, [
      h('div', { className: 'p07-ped__head' }, [
        h('div', { className: 'p07-ped__title-wrap' }, [
          h('span', { className: 'p07-ped__num', text: st.num }),
          h('h3', { className: 'p07-ped__stage', text: st.stage }),
        ]),
        h('span', { className: 'p07-ped__sub', text: st.subtitle }),
      ]),
      h('ul', { className: 'p07-course-list' }, st.courses.map((c) => h('li', { text: c }))),
      poolEl,
      triggerBtn,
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
   P08 · #0B4650 Whitelist Poster (Static 47 + #22 ext) + Open Index
   ========================================================================== */
export function mountP08(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });
  const grid = h('div', { className: 'p08-grid fx-reveal', style: '--stagger:1' });

  // Compact 47-dot golden spiral emblem
  const emblem = s('svg', { class: 'p08-emblem', viewBox: '0 0 80 80', 'aria-hidden': 'true' });
  const ga = 2.399963229728653;
  for (let i = 0; i < 47; i++) {
    const r = 4 + Math.sqrt((i + 1) / 47) * 31;
    const ang = i * ga;
    const isMain = i === 4 || i === 12;
    emblem.appendChild(s('circle', {
      cx: (40 + Math.cos(ang) * r).toFixed(1),
      cy: (40 + Math.sin(ang) * r).toFixed(1),
      r: isMain ? '2.8' : '1.45',
      fill: isMain ? '#F0A960' : '#7EE2EC',
      opacity: isMain ? '1' : '0.68',
    }));
  }

  const poster = h('div', { className: 'p08-poster' }, [
    h('div', { className: 'p08-poster__hero' }, [
      emblem,
      h('div', {}, [
        h('div', {}, [
          h('span', { className: 'p08-kpi-num', text: b.count }),
          h('span', { className: 'p08-kpi-unit', text: b.unit }),
        ]),
        h('p', { className: 'p08-kpi-label', text: b.baselineLabel }),
      ]),
    ]),
    h('div', { className: 'p08-comp-list' }, [
      ...b.flagships.map((f) => h('div', { className: 'p08-comp-item' }, [
        h('span', { className: 'p08-comp-tag', text: f.tag }),
        h('span', { text: f.name }),
      ])),
      h('div', { className: 'p08-comp-item p08-comp-item--ext' }, [
        h('span', { className: 'p08-comp-tag', text: b.extension.tag }),
        h('div', {}, [
          h('span', { text: b.extension.name }),
          h('span', { className: 'p08-comp-note', text: b.extension.note }),
        ]),
      ]),
    ]),
    // Always visible policy line (never hidden behind collapse!)
    h('p', { className: 'p08-policy', text: b.policyLine }),
  ]);

  const indexCol = h('div', { className: 'p08-index' }, [
    h('h3', { className: 'p08-index-title', text: b.principlesTitle }),
  ]);
  const pRows = b.principles.map((p, idx) => {
    const row = h('button', {
      type: 'button',
      className: 'p08-row',
      dataset: { active: String(idx === 0) },
      onClick: () => store.setState({ p08Principle: idx }),
    }, [
      h('span', { className: 'p08-row__num', text: p.num }),
      h('div', {}, [
        h('div', { className: 'p08-row__label', text: p.label }),
        h('p', { className: 'p08-row__desc', text: p.desc }),
      ]),
    ]);
    indexCol.appendChild(row);
    return row;
  });

  grid.append(poster, indexCol);
  body.appendChild(grid);

  // Bottom warm-amber verbatim promise bar + collapsible policy redline strip
  const redlineBtn = h('button', {
    type: 'button',
    className: 'btn-text btn-text--amber',
    'aria-expanded': 'false',
    text: '政策红线边界 ▾',
    onClick: () => store.setState({ p08ShowRedline: !store.getState().p08ShowRedline }),
  });
  const redlinePanel = h('div', { className: 'p08-redline-panel', hidden: true },
    b.redlineWarnings.map((w) => h('span', { text: `· ${w}` }))
  );

  body.appendChild(h('div', { className: 'p08-promise fx-reveal', style: '--stagger:2' }, [
    h('div', { className: 'p08-promise__top' }, [
      h('span', { className: 'p08-promise__text' }, [
        h('strong', { text: ch.footerNote.label }),
        ch.footerNote.body,
      ]),
      redlineBtn,
    ]),
    redlinePanel,
  ]));

  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    pRows.forEach((r, i) => r.setAttribute('data-active', String(i === state.p08Principle)));
    redlinePanel.hidden = !state.p08ShowRedline;
    redlineBtn.setAttribute('aria-expanded', String(state.p08ShowRedline));
    redlineBtn.textContent = state.p08ShowRedline ? '收起红线 ▴' : '政策红线边界 ▾';
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p08Principle !== prev.p08Principle || next.p08ShowRedline !== prev.p08ShowRedline) sync(next);
  });
}

/* ==========================================================================
   P09 · Unified 3-Column Governance Table + Vermilion-Red Guardrail Band
   ========================================================================== */
export function mountP09(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch));

  const body = h('div', { className: 'scene-body' });

  const roleGroup = h('div', { className: 'seg-group' });
  const roleBtns = new Map();
  [{ id: 'all', label: '全景对照' }, { id: 'street', label: '街道主导' }, { id: 'company', label: '码赛客执行' }].forEach((r) => {
    const btn = h('button', { type: 'button', className: 'seg-btn', text: r.label, onClick: () => store.setState({ p09Role: r.id }) });
    roleGroup.appendChild(btn);
    roleBtns.set(r.id, btn);
  });

  body.appendChild(h('div', { className: 'p09-top fx-reveal', style: '--stagger:1' }, [
    roleGroup,
    h('span', { style: 'font-size:12.5px;color:var(--ink-muted)', text: '点击下方合规底线，高亮受约束权责行' }),
  ]));

  // Unified 3-column table (zero fragmented pill boxes)
  const table = h('table', { className: 'p09-table' }, [
    h('thead', {}, [
      h('tr', {}, b.headers.map((hd) => h('th', { scope: 'col', text: hd }))),
    ]),
  ]);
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
  table.appendChild(tbody);
  body.appendChild(h('div', { className: 'p09-table-wrap fx-reveal', style: '--stagger:2' }, [table]));

  // Independent vermilion-red guardrail band
  const grGrid = h('div', { className: 'p09-guardrails__grid' });
  const grBtns = b.guardrails.map((g, idx) => {
    const btn = h('button', {
      type: 'button',
      className: 'p09-gr-btn',
      onClick: () => store.setState({ p09Guardrail: store.getState().p09Guardrail === idx ? -1 : idx }),
    }, [
      h('strong', { text: `底线 ${g.num}` }),
      h('span', { text: g.text }),
    ]);
    grGrid.appendChild(btn);
    return btn;
  });

  body.appendChild(h('div', { className: 'p09-guardrails fx-reveal', style: '--stagger:3' }, [
    h('p', { className: 'p09-guardrails__title', text: b.guardrailsTitle }),
    grGrid,
  ]));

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
}
