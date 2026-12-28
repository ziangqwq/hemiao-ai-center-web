/**
 * scenes-c.js — V3.0 Luminous Interactive Scenes P10–P14
 * P10: Three Deliverable 3D Glass Showcases + Preview Tray
 * P11: 2x2 Risk Matrix (Flip Probe ⇄ Defense + Floor Safety SVG)
 * P12: Luminous 12-Month Overlap Gantt + Auto Playback
 * P13: Executive Decision Approval Console + Spark Burst + Downstream Links
 * P14: Closing Sprout Constellation Ceremony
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
   P10 · Three Deliverable 3D Glass Showcases
   ========================================================================== */
export function mountP10(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });
  const grid = h('div', { className: 'p10-grid fx-reveal', style: '--stagger:1' });

  const cards = b.outcomes.map((o, idx) => {
    const btn = h('button', {
      type: 'button',
      className: o.tone === 'orange' ? 'lux-pill lux-pill--amber' : 'lux-pill',
      style: 'margin-top:auto;align-self:flex-start',
      text: `${inter.previewBtnLabel} →`,
      onClick: (e) => {
        e.stopPropagation();
        store.setState({ p10Preview: store.getState().p10Preview === idx ? -1 : idx });
      },
    });
    const card = h('article', {
      className: o.tone === 'orange' ? 'glow-card glow-card--amber p10-card' : 'glow-card p10-card',
      dataset: { tilt: '5', tone: o.tone, active: 'false' },
    }, [
      h('span', { className: 'p10-watermark', 'aria-hidden': 'true', text: o.num }),
      h('span', { className: o.tone === 'orange' ? 'tag-badge tag-badge--amber' : 'tag-badge', style: 'align-self:flex-start', text: o.tag }),
      h('h3', { className: 'p10-title', text: o.title }),
      ...o.paragraphs.map((p) => h('p', { className: 'p10-p', text: p })),
      btn,
    ]);
    grid.appendChild(card);
    return { card, btn };
  });

  body.appendChild(grid);

  // Interactive preview tray
  const trayTitle = h('strong', { style: 'font-size:15px;color:var(--accent-cyan-ink)' });
  const trayList = h('ul', { className: 'p10-preview-points' });
  const trayClose = h('button', {
    type: 'button',
    className: 'lux-pill',
    text: inter.closeBtnLabel,
    onClick: () => store.setState({ p10Preview: -1 }),
  });
  const tray = h('div', { className: 'glow-card p10-preview-tray', hidden: true }, [
    h('div', { className: 'p10-preview-head' }, [trayTitle, trayClose]),
    trayList,
  ]);
  body.appendChild(tray);

  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const idx = state.p10Preview;
    cards.forEach(({ card, btn }, i) => {
      card.setAttribute('data-active', String(i === idx));
      btn.textContent = i === idx ? `${inter.closeBtnLabel}` : `${inter.previewBtnLabel} →`;
    });
    if (idx >= 0 && b.outcomes[idx]) {
      const o = b.outcomes[idx];
      tray.hidden = false;
      trayTitle.textContent = o.previewTitle;
      trayList.innerHTML = '';
      o.previewPoints.forEach((pt) => trayList.appendChild(h('li', { text: pt })));
    } else {
      tray.hidden = true;
    }
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p10Preview !== prev.p10Preview) sync(next);
  });
}

/* ==========================================================================
   P11 · 2x2 Risk Defense Matrix + Floor Safety SVG
   ========================================================================== */
function buildFloorSectionSvg() {
  const svg = s('svg', { class: 'p11-floor-svg', viewBox: '0 0 320 72', role: 'img', 'aria-label': '12周岁以下培训区楼层安全红线剖面图' });
  const floors = [
    { x: 6, w: 68, lbl: '地下室', sub: '禁设', fill: 'rgba(251,113,133,0.18)', stroke: '#FB7185', txt: '#FDA4AF' },
    { x: 80, w: 152, lbl: '1F — 3F 合规区', sub: '消防/监控/安保', fill: 'rgba(52,211,153,0.18)', stroke: '#34D399', txt: '#6EE7B7' },
    { x: 238, w: 76, lbl: '4F 及以上', sub: '禁设', fill: 'rgba(251,113,133,0.18)', stroke: '#FB7185', txt: '#FDA4AF' },
  ];
  floors.forEach((f) => {
    svg.appendChild(s('rect', { x: String(f.x), y: '10', width: String(f.w), height: '50', rx: '8', fill: f.fill, stroke: f.stroke, 'stroke-width': '1.4' }));
    const t1 = s('text', { x: String(f.x + f.w / 2), y: '32', 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '11', 'font-weight': '800' });
    t1.textContent = f.lbl;
    const t2 = s('text', { x: String(f.x + f.w / 2), y: '48', 'text-anchor': 'middle', fill: f.txt, 'font-size': '10', 'font-weight': '700' });
    t2.textContent = f.sub;
    svg.append(t1, t2);
  });
  return svg;
}

export function mountP11(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });

  const defBtn = h('button', {
    type: 'button', className: 'lux-pill', text: `◈ ${inter.defenseLabel}`,
    onClick: () => store.setState({ p11ProbeAll: false, p11Flipped: [false, false, false, false] }),
  });
  const prbBtn = h('button', {
    type: 'button', className: 'lux-pill lux-pill--amber', text: `⚡ ${inter.probeLabel}`,
    onClick: () => store.setState({ p11ProbeAll: true, p11Flipped: [true, true, true, true] }),
  });

  body.appendChild(h('div', { className: 'p11-toolbar fx-reveal', style: '--stagger:1' }, [
    h('div', { className: 'p05-toolbar-group' }, [defBtn, prbBtn]),
    h('span', { className: 'tag-badge tag-badge--muted', text: '点击任意卡片单独切换「防线 ⇄ 追问」' }),
  ]));

  const grid = h('div', { className: 'p11-grid fx-reveal', style: '--stagger:2' });
  const cardRefs = b.risks.map((r, idx) => {
    const modeTag = h('span', { className: 'tag-badge', text: '应对机制' });
    const textEl = h('p', { className: 'p11-card__text', text: r.fix });
    const extra = idx === 2
      ? h('div', { className: 'p11-metrics' }, ['讲座场次', '学校覆盖率', '完课率', '满意度', '竞赛参与度'].map((m) => h('span', { className: 'tag-badge tag-badge--muted', text: m })))
      : idx === 3
        ? buildFloorSectionSvg()
        : null;

    const card = h('button', {
      type: 'button',
      className: 'glow-card p11-card',
      style: 'text-align:left',
      dataset: { tilt: '4', probe: 'false' },
      onClick: () => {
        const nextF = [...store.getState().p11Flipped];
        nextF[idx] = !nextF[idx];
        store.setState({ p11Flipped: nextF, p11ProbeAll: nextF.every(Boolean) });
      },
    }, [
      h('div', { className: 'p11-card__top' }, [
        h('h3', { className: 'p11-card__title', text: r.risk }),
        modeTag,
      ]),
      textEl,
      extra,
    ]);
    grid.appendChild(card);
    return { card, modeTag, textEl, r };
  });

  body.appendChild(grid);
  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    defBtn.setAttribute('data-active', String(!state.p11ProbeAll && !state.p11Flipped.some(Boolean)));
    prbBtn.setAttribute('data-active', String(state.p11ProbeAll));
    cardRefs.forEach(({ card, modeTag, textEl, r }, i) => {
      const isProbe = Boolean(state.p11Flipped[i]);
      card.setAttribute('data-probe', String(isProbe));
      modeTag.textContent = isProbe ? '压力情景追问' : '硬核机制防线';
      modeTag.className = isProbe ? 'tag-badge tag-badge--amber' : 'tag-badge';
      textEl.textContent = isProbe ? `${inter.probeBannerPrefix}${r.probe}` : `应对：${r.fix}`;
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p11Flipped !== prev.p11Flipped || next.p11ProbeAll !== prev.p11ProbeAll) sync(next);
  });
}

/* ==========================================================================
   P12 · Luminous 12-Month Overlap Gantt + Auto Playback
   ========================================================================== */
export function mountP12(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });

  // Toolbar
  const phaseBtns = b.phases.map((ph) => h('button', {
    type: 'button',
    className: ph.tone === 'orange' ? 'lux-pill lux-pill--amber' : 'lux-pill',
    text: ph.name,
    onClick: () => store.setState({ p12Month: ph.startMonth }),
  }));

  let gTimer = null;
  const autoBtn = h('button', {
    type: 'button',
    className: 'lux-btn lux-btn--primary',
    text: '▶ 演播全年',
    onClick: () => {
      if (gTimer) {
        clearInterval(gTimer);
        gTimer = null;
        autoBtn.textContent = '▶ 演播全年';
        return;
      }
      autoBtn.textContent = '❚❚ 暂停';
      gTimer = setInterval(() => {
        const nextM = (store.getState().p12Month % 12) + 1;
        store.setState({ p12Month: nextM });
      }, 950);
    },
  });

  const slider = h('input', {
    type: 'range', className: 'lux-range', min: '1', max: '12', value: '1',
    'aria-label': ch.interactive.monthLabel,
    onInput: (e) => store.setState({ p12Month: Number(e.target.value) }),
  });
  const monthBadge = h('span', { className: 'tag-badge tabular', text: '第 1 月' });

  body.appendChild(h('div', { className: 'p12-toolbar fx-reveal', style: '--stagger:1' }, [
    h('div', { className: 'p05-toolbar-group' }, [...phaseBtns, autoBtn]),
    h('div', { className: 'p12-slider-wrap' }, [slider, monthBadge]),
  ]));

  // Gantt matrix
  const ganttCard = h('div', { className: 'glow-card p12-gantt-card fx-reveal', style: '--stagger:2' });
  const hdrRow = h('div', { className: 'p12-months' }, [
    h('span', { style: 'font-size:11.5px;font-weight:700;color:var(--ink-muted)', text: '阶段 / 月份' }),
  ]);
  const monthHdrs = [];
  for (let m = 1; m <= 12; m++) {
    const mh = h('span', {
      className: 'p12-month-hdr',
      text: `${m}月`,
      onClick: () => store.setState({ p12Month: m }),
    });
    hdrRow.appendChild(mh);
    monthHdrs.push(mh);
  }
  ganttCard.appendChild(hdrRow);

  const cellMatrix = [];
  b.phases.forEach((ph, rIdx) => {
    const row = h('div', { className: 'p12-row' }, [
      h('span', {
        className: 'p12-phase-label',
        onClick: () => store.setState({ p12Month: ph.startMonth }),
      }, [
        h('span', { className: ph.tone === 'orange' ? 'p12-phase-dot p12-phase-dot--orange' : 'p12-phase-dot' }),
        h('span', { text: ph.name }),
      ]),
    ]);
    const rowCells = [];
    for (let m = 1; m <= 12; m++) {
      const inBar = m >= ph.startMonth && m <= ph.endMonth;
      const cell = h('div', {
        className: ['p12-cell', inBar ? 'is-bar' : '', inBar && ph.tone === 'orange' ? 'is-orange' : ''].filter(Boolean).join(' '),
        title: `${ph.name} · 第 ${m} 月`,
        onClick: () => store.setState({ p12Month: m }),
      });
      row.appendChild(cell);
      rowCells.push({ cell, inBar, m });
    }
    ganttCard.appendChild(row);
    cellMatrix.push({ ph, rowCells });
  });
  body.appendChild(ganttCard);

  // Active parallel phases detail tray
  const activeGrid = h('div', { className: 'p12-active-grid fx-reveal', style: '--stagger:3' });
  body.appendChild(activeGrid);

  inner.appendChild(body);
  const foot = makeFooter(ch, 4);
  if (foot) inner.appendChild(foot);
  sec.appendChild(inner);

  function sync(state) {
    const m = state.p12Month;
    slider.value = String(m);
    monthBadge.textContent = `第 ${m} 月`;
    monthHdrs.forEach((mh, i) => mh.setAttribute('data-active', String(i + 1 === m)));

    const activePhases = [];
    cellMatrix.forEach(({ ph, rowCells }, idx) => {
      const active = m >= ph.startMonth && m <= ph.endMonth;
      phaseBtns[idx].setAttribute('data-active', String(active));
      if (active) activePhases.push(ph);
      rowCells.forEach(({ cell, inBar, m: cm }) => {
        cell.classList.toggle('is-col-now', cm === m);
        cell.classList.toggle('is-now', inBar && cm === m);
      });
    });

    activeGrid.innerHTML = '';
    activePhases.forEach((ph) => {
      activeGrid.appendChild(h('div', {
        className: 'glow-card p12-active-card',
        dataset: { tone: ph.tone },
      }, [
        h('div', { className: 'p12-active-head' }, [
          h('strong', { style: 'font-size:15.5px;color:var(--ink-primary)', text: `${ph.name}${activePhases.length > 1 ? '（并行）' : ''}` }),
          h('span', { className: ph.tone === 'orange' ? 'tag-badge tag-badge--amber' : 'tag-badge', text: ph.time }),
        ]),
        h('div', {}, [
          h('div', { className: 'p12-kv-label', text: '关键动作' }),
          h('div', { className: 'p12-kv-val', text: ph.action }),
        ]),
        h('div', {}, [
          h('div', { className: 'p12-kv-label', style: 'color:var(--accent-cyan-ink)', text: '阶段交付物' }),
          h('div', { className: 'p12-kv-val', style: 'font-weight:700', text: ph.output }),
        ]),
      ]));
    });
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p12Month !== prev.p12Month) sync(next);
  });
}

/* ==========================================================================
   P13 · Executive Decision Approval Console
   ========================================================================== */
export function mountP13(sec, ch, store) {
  const b = ch.blocks;
  const inter = ch.interactive;
  const inner = h('div', { className: 'scene-inner' });
  inner.appendChild(makeHeader(ch, 0));

  const body = h('div', { className: 'scene-body' });

  // Progress ring
  const ringSvg = s('svg', { class: 'p13-ring', viewBox: '0 0 48 48' });
  ringSvg.appendChild(s('circle', { cx: '24', cy: '24', r: '19', fill: 'none', stroke: 'var(--track-bg)', 'stroke-width': '4.5' }));
  const ringArc = s('circle', {
    class: 'p13-ring__arc', cx: '24', cy: '24', r: '19', fill: 'none',
    stroke: '#34D399', 'stroke-width': '4.5', 'stroke-linecap': 'round',
    'stroke-dasharray': '119.38', 'stroke-dashoffset': '119.38',
    transform: 'rotate(-90 24 24)',
  });
  const ringTxt = s('text', { x: '24', y: '28', 'text-anchor': 'middle', fill: 'var(--svg-ink)', 'font-size': '11.5', 'font-weight': '800', 'font-family': 'ui-monospace, monospace' });
  ringTxt.textContent = '0/4';
  ringSvg.append(ringArc, ringTxt);

  const statusText = h('span', { text: `${inter.statusPrefix}0 / 4` });

  const approveAllBtn = h('button', {
    type: 'button',
    className: 'lux-btn lux-btn--primary',
    dataset: { magnetic: '' },
    text: inter.approveAllLabel,
    onClick: (e) => {
      store.setState({ p13Approved: [true, true, true, true] });
      const rect = e.currentTarget.getBoundingClientRect();
      spawnSparkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, '#34D399', 18);
    },
  });
  const resetBtn = h('button', {
    type: 'button',
    className: 'lux-pill',
    text: inter.resetLabel,
    onClick: () => store.setState({ p13Approved: [false, false, false, false] }),
  });

  body.appendChild(h('div', { className: 'p13-toolbar fx-reveal', style: '--stagger:1' }, [
    h('div', { className: 'p13-progress-wrap' }, [ringSvg, statusText]),
    h('div', { className: 'p05-toolbar-group' }, [approveAllBtn, resetBtn]),
  ]));

  const readyBanner = h('div', { className: 'p13-ready-banner', hidden: true, text: '✓ 四项关键授权已全部确认 · 项目可按时间表进入校社对接与筹备阶段' });
  body.appendChild(readyBanner);

  const grid = h('div', { className: 'p13-grid fx-reveal', style: '--stagger:2' });
  const cardEls = b.decisions.map((d, idx) => {
    const stamp = h('span', { className: 'p13-stamp', 'aria-hidden': 'true', text: '✓' });
    const linksWrap = h('div', { className: 'p13-links' }, [
      h('span', { text: '关联章节：' }),
      ...d.downstream.map((targetId) => h('button', {
        type: 'button',
        className: 'p13-jump',
        text: targetId.toUpperCase(),
        onClick: (e) => {
          e.stopPropagation();
          store.setState({ activeChapter: targetId });
        },
      })),
    ]);

    const card = h('div', {
      className: d.tone === 'orange' ? 'glow-card glow-card--amber p13-card' : 'glow-card p13-card',
      role: 'button',
      tabindex: '0',
      dataset: { tilt: '4', tone: d.tone, approved: 'false' },
      onClick: (e) => {
        const next = [...store.getState().p13Approved];
        next[idx] = !next[idx];
        store.setState({ p13Approved: next });
        if (next[idx]) {
          spawnSparkBurst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, '#34D399', 14);
        }
      },
      onKeydown: (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const next = [...store.getState().p13Approved];
          next[idx] = !next[idx];
          store.setState({ p13Approved: next });
        }
      },
    }, [
      h('div', { className: 'p13-card__top' }, [
        h('div', { className: 'p13-num-title' }, [
          h('span', { className: 'p13-num', text: d.num }),
          h('span', { className: 'p13-title', text: d.title }),
          d.preconditionBadge ? h('span', { className: 'tag-badge tag-badge--amber', text: d.preconditionBadge }) : null,
        ]),
        stamp,
      ]),
      h('p', { className: 'p13-desc', text: d.desc }),
      linksWrap,
    ]);
    grid.appendChild(card);
    return card;
  });

  body.appendChild(grid);
  inner.appendChild(body);
  sec.appendChild(inner);

  function sync(state) {
    const count = state.p13Approved.filter(Boolean).length;
    ringTxt.textContent = `${count}/4`;
    ringArc.setAttribute('stroke-dashoffset', (119.38 * (1 - count / 4)).toFixed(2));
    statusText.textContent = `${inter.statusPrefix}${count} / 4`;
    readyBanner.hidden = count < 4;
    cardEls.forEach((card, i) => card.setAttribute('data-approved', String(Boolean(state.p13Approved[i]))));
  }

  sync(store.getState());
  store.subscribe((next, prev) => {
    if (next.p13Approved !== prev.p13Approved) sync(next);
  });
}

/* ==========================================================================
   P14 · Closing Sprout Constellation Ceremony
   ========================================================================== */
export function mountP14(sec, ch, store) {
  const b = ch.blocks;
  const inner = h('div', { className: 'scene-inner' });

  const stage = h('div', { className: 'p14-stage' }, [
    h('div', { className: 'p14-kicker fx-reveal', style: '--stagger:0' }, [
      h('span', { className: 'brand-dots', 'aria-hidden': 'true' }, [
        h('span', { className: 'brand-dot brand-dot--cyan' }),
        h('span', { className: 'brand-dot brand-dot--amber' }),
      ]),
      h('span', { text: b.kicker }),
    ]),
    h('p', { className: 'p14-line1 fx-reveal', style: '--stagger:1', text: b.lines[0] }),
    h('h2', { className: 'p14-line2 grad-text fx-reveal', style: '--stagger:2', text: b.lines[1] }),
    h('div', { className: 'p14-rule fx-reveal', style: '--stagger:3', 'aria-hidden': 'true' }, [
      h('span'),
      h('span'),
    ]),
    h('p', { className: 'p14-cta fx-reveal', style: '--stagger:4', text: b.cta }),
    h('div', { className: 'p14-actions fx-reveal', style: '--stagger:5' }, [
      h('button', {
        type: 'button',
        className: 'lux-btn lux-btn--primary',
        dataset: { magnetic: '' },
        text: '↺ 重头演播',
        onClick: () => store.setState({ activeChapter: 'p01' }),
      }),
      h('button', {
        type: 'button',
        className: 'lux-btn',
        dataset: { magnetic: '' },
        text: '◈ 回到 1000㎡ 沙盘',
        onClick: () => store.setState({ activeChapter: 'p05' }),
      }),
      h('button', {
        type: 'button',
        className: 'lux-btn',
        dataset: { magnetic: '' },
        text: '☰ 切换长卷浏览',
        onClick: () => store.setState({ mode: store.getState().mode === 'deck' ? 'scroll' : 'deck' }),
      }),
    ]),
  ]);

  inner.appendChild(stage);
  sec.appendChild(inner);
}
