/**
 * navigation.js — V9.0.0 Dual-Engine Controller (Atomic 6-Step Vertical Stage ⇄ Scroll)
 * - Delegates ALL deck-mode stepping, jumps, wheel & touch routing to AtomicStageDirector.
 * - Includes `.arch-rail` in background `inert` lock and unifies global `Esc` closing.
 */

import { CHAPTERS, CHAPTER_GROUPS, CHAPTER_MAP } from '../data/chapters.js?v=15.0.1';

export function createNavigationEngine({ store, stageEl, motion }) {
  const html = document.documentElement;
  const progressBar = document.querySelector('[data-progress-bar]');
  const whisperBar = document.querySelector('[data-whisper]');
  const whisperIndicator = document.querySelector('[data-whisper-indicator]');
  const whisperModeLabel = document.querySelector('[data-whisper-mode-label]');
  const whisperThemeLabel = document.querySelector('[data-whisper-theme-label]');
  const scrollTopbar = document.querySelector('[data-scroll-topbar]');
  const topbarIndicator = document.querySelector('[data-topbar-indicator]');
  const topbarProgress = document.querySelector('[data-topbar-progress]');
  const prevBtns = document.querySelectorAll('[data-action="prev"]');
  const nextBtns = document.querySelectorAll('[data-action="next"]');
  const modeBtns = document.querySelectorAll('[data-action="mode"]');
  const themeBtns = document.querySelectorAll('[data-action="theme"]');
  const drawerBtns = document.querySelectorAll('[data-action="drawer"]');
  const fullscreenBtns = document.querySelectorAll('[data-action="fullscreen"]');
  const drawer = document.querySelector('[data-drawer]');
  const drawerGroups = document.querySelector('[data-drawer-groups]');
  const drawerClose = document.querySelector('[data-drawer-close]');
  const archRail = document.querySelector('[data-arch-rail]');
  const labDialog = document.getElementById('p07-lab-dialog');

  const chapterIds = CHAPTERS.map((c) => c.id);
  let sceneEls = [];
  let drawerRows = new Map();
  let railTicks = new Map();
  let lastTriggerEl = null;
  let idleTimer = null;
  let revealSafetyTimer = null;
  let revealObserver = null;
  let spyObserver = null;
  let touchStartX = 0;
  let touchStartY = 0;
  let programmaticScrollUntil = 0;

  /* ------------------------------------------------------------------------
     Inert Background Management for Both #chapter-drawer and #p07-lab-dialog
     ------------------------------------------------------------------------ */
  function setBackgroundInert(isInert) {
    [stageEl, whisperBar, scrollTopbar, archRail].forEach((el) => {
      if (!el) return;
      if (isInert) el.setAttribute('inert', '');
      else el.removeAttribute('inert');
    });
  }

  function buildDrawer() {
    if (!drawerGroups) return;
    drawerGroups.innerHTML = '';
    drawerRows.clear();

    CHAPTER_GROUPS.forEach((grp) => {
      const box = document.createElement('section');
      const h = document.createElement('h3');
      h.className = 'drawer-group-title';
      h.textContent = grp.label;
      box.appendChild(h);

      grp.ids.forEach((id) => {
        const ch = CHAPTER_MAP[id];
        if (!ch) return;
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'drawer-row';
        row.dataset.jump = ch.id;
        const num = document.createElement('span');
        num.className = 'drawer-row__num';
        num.textContent = String(ch.index).padStart(2, '0');
        const title = document.createElement('span');
        title.className = 'drawer-row__title';
        title.textContent = ch.headline || ch.title;
        row.append(num, title);
        row.addEventListener('click', () => {
          closeDrawer();
          goTo(ch.id);
        });
        box.appendChild(row);
        drawerRows.set(ch.id, row);
      });

      drawerGroups.appendChild(box);
    });
  }

  function buildArchRail() {
    if (!archRail) return;
    archRail.innerHTML = '';
    railTicks.clear();

    const ACT_ROMAN = ['I', 'II', 'III', 'IV'];
    CHAPTER_GROUPS.forEach((grp, grpIdx) => {
      const groupEl = document.createElement('div');
      groupEl.className = 'arch-rail__group';
      groupEl.setAttribute('role', 'group');
      groupEl.setAttribute('aria-label', grp.label);

      const actMark = document.createElement('span');
      actMark.className = 'arch-rail__act';
      actMark.setAttribute('aria-hidden', 'true');
      actMark.textContent = ACT_ROMAN[grpIdx] || String(grpIdx + 1);
      groupEl.appendChild(actMark);

      grp.ids.forEach((id) => {
        const ch = CHAPTER_MAP[id];
        if (!ch) return;
        const numText = String(ch.index).padStart(2, '0');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'arch-rail__tick';
        btn.dataset.railJump = ch.id;
        btn.setAttribute('aria-label', `前往 ${numText} ${ch.sectionTitle}`);

        const num = document.createElement('span');
        num.className = 'arch-rail__num';
        num.setAttribute('aria-hidden', 'true');
        num.textContent = numText;

        const line = document.createElement('span');
        line.className = 'arch-rail__line';
        line.setAttribute('aria-hidden', 'true');

        const tip = document.createElement('span');
        tip.className = 'arch-rail__tip';
        tip.setAttribute('aria-hidden', 'true');
        tip.textContent = `${numText} · ${ch.sectionTitle}`;

        btn.append(num, line, tip);
        btn.addEventListener('click', () => goTo(ch.id));
        groupEl.appendChild(btn);
        railTicks.set(ch.id, btn);
      });

      archRail.appendChild(groupEl);
    });
  }

  function refreshSceneRefs() {
    sceneEls = Array.from(stageEl.querySelectorAll('.scene'));
  }

  /* V6.0.0: 4-act section ticks on the 1px progress hairline */
  const progressTicks = [];
  function buildProgressTicks() {
    const track = document.querySelector('.progress-track');
    if (!track) return;
    track.querySelectorAll('.progress-tick').forEach((t) => t.remove());
    progressTicks.length = 0;
    let prevAct = '';
    CHAPTERS.forEach((ch, i) => {
      const actKey = ch.actTitle || ch.sectionTitle;
      if (actKey !== prevAct && i > 0) {
        const tick = document.createElement('span');
        tick.className = 'progress-tick';
        tick.style.left = `${((i / CHAPTERS.length) * 100).toFixed(3)}%`;
        track.appendChild(tick);
        progressTicks.push({ el: tick, start: i, section: actKey });
      }
      prevAct = actKey;
    });
  }

  function syncURL(state) {
    const url = new URL(window.location.href);
    // Clean URL rule: never pollute shared links with ?mode=deck
    if (window.innerWidth > 860 && state.mode === 'scroll') {
      url.searchParams.set('mode', 'scroll');
    } else {
      url.searchParams.delete('mode');
    }
    url.searchParams.set('theme', state.theme);
    url.hash = `#${state.activeChapter}`;
    window.history.replaceState(null, '', url.toString());
  }

  function updateThemeMeta(theme) {
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#080A0D' : '#F3EDE2');
    }
    if (whisperThemeLabel) {
      whisperThemeLabel.textContent = theme === 'dark' ? '昼' : '夜';
    }
  }

  function updateTopbarProgress() {
    if (!topbarProgress || store.getState().mode !== 'scroll') return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    topbarProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  function applyThemeAndMode(state, prev) {
    html.setAttribute('data-theme', state.theme);
    html.setAttribute('data-mode', state.mode);
    updateThemeMeta(state.theme);

    if (whisperModeLabel) {
      whisperModeLabel.textContent = state.mode === 'deck' ? '自由长卷' : '步进舞台';
    }

    if (prev && prev.mode !== state.mode) {
      if (state.mode === 'scroll') {
        cleanupDeckStateForScroll();
        setupScrollObservers();
        revealAround(state.activeChapter);
        if (motion?.jumpToChapter) {
          programmaticScrollUntil = Date.now() + 900;
          queueMicrotask(() => motion.jumpToChapter(state.activeChapter));
        } else {
          const target = stageEl.querySelector(`[data-chapter="${state.activeChapter}"]`);
          if (target) {
            programmaticScrollUntil = Date.now() + 700;
            queueMicrotask(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
          }
        }
        scheduleRevealSafetyNet();
      } else {
        disconnectScrollObservers();
        updateActiveDeckScene(state.activeChapter, prev.activeChapter);
      }
    }
  }

  function cleanupDeckStateForScroll() {
    sceneEls.forEach((s) => {
      s.removeAttribute('inert');
      s.removeAttribute('data-state');
      s.setAttribute('data-active', 'true');
    });
  }

  function updateActiveDeckScene(nextId, prevId) {
    const nextIdx = chapterIds.indexOf(nextId);
    const prevIdx = chapterIds.indexOf(prevId);
    const dir = nextIdx >= prevIdx ? 1 : -1;
    html.style.setProperty('--nav-dir', String(dir));

    sceneEls.forEach((s) => {
      const id = s.dataset.chapter;
      s.removeAttribute('data-state');
      if (id === nextId) {
        s.setAttribute('data-active', 'true');
        s.removeAttribute('inert');
        s.classList.add('is-revealed');
      } else {
        s.setAttribute('data-active', 'false');
        s.setAttribute('inert', '');
      }
    });
  }

  function updateHUD(state) {
    const idx = Math.max(0, chapterIds.indexOf(state.activeChapter));
    const chapter = CHAPTERS[idx] || CHAPTERS[0];
    const numStr = String(idx + 1).padStart(2, '0');
    const ratio = (idx + 1) / CHAPTERS.length;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    progressTicks.forEach((t) => {
      t.el.setAttribute('data-on', String(idx >= t.start));
      t.el.setAttribute('data-current', String((chapter.actTitle || chapter.sectionTitle) === t.section));
    });
    if (whisperIndicator) {
      const actLabel = (chapter.actShort || chapter.sectionTitle || '').replace(/^第[一二三四]篇\s*·\s*/, '');
      whisperIndicator.textContent = `${numStr} / ${CHAPTERS.length} · ${actLabel}`;
    }
    if (topbarIndicator) {
      topbarIndicator.textContent = `${numStr} / ${CHAPTERS.length} · ${chapter.sectionTitle}`;
    }
    updateTopbarProgress();

    prevBtns.forEach((b) => { b.disabled = idx === 0; });
    nextBtns.forEach((b) => { b.disabled = idx === CHAPTERS.length - 1; });

    drawerRows.forEach((row, id) => {
      if (id === state.activeChapter) row.setAttribute('aria-current', 'page');
      else row.removeAttribute('aria-current');
    });
    railTicks.forEach((tick, id) => {
      if (id === state.activeChapter) tick.setAttribute('aria-current', 'step');
      else tick.removeAttribute('aria-current');
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Mode Observers + 300ms Safety Guarantee (Fixes mobile_p07 blank!)
     ------------------------------------------------------------------------ */
  function revealAround(chapterId) {
    const idx = chapterIds.indexOf(chapterId);
    if (idx === -1) return;
    [idx - 1, idx, idx + 1].forEach((i) => {
      if (i >= 0 && i < sceneEls.length) {
        sceneEls[i].classList.add('is-revealed');
        revealObserver?.unobserve(sceneEls[i]);
      }
    });
  }

  function runRevealSafetyNet() {
    const vh = window.innerHeight || 844;
    sceneEls.forEach((sec) => {
      if (sec.classList.contains('is-revealed')) return;
      const r = sec.getBoundingClientRect();
      if (r.top < vh * 1.15) {
        sec.classList.add('is-revealed');
        revealObserver?.unobserve(sec);
      }
    });
  }

  function scheduleRevealSafetyNet() {
    clearTimeout(revealSafetyTimer);
    revealSafetyTimer = setTimeout(runRevealSafetyNet, 300);
  }

  function disconnectScrollObservers() {
    clearTimeout(revealSafetyTimer);
    revealObserver?.disconnect();
    spyObserver?.disconnect();
    revealObserver = null;
    spyObserver = null;
  }

  function updateScrollSpyByLine() {
    if (store.getState().mode !== 'scroll' || Date.now() < programmaticScrollUntil) return;
    const anchorY = (window.innerHeight || 900) * 0.42;
    let found = null;
    for (const sec of sceneEls) {
      const r = sec.getBoundingClientRect();
      if (r.top <= anchorY && r.bottom >= anchorY) {
        found = sec.dataset.chapter;
        break;
      }
    }
    if (!found && sceneEls.length) {
      const last = sceneEls[sceneEls.length - 1];
      if (window.scrollY > 0 && last.getBoundingClientRect().top < window.innerHeight) {
        found = last.dataset.chapter;
      } else {
        found = sceneEls[0].dataset.chapter;
      }
    }
    if (found && found !== store.getState().activeChapter) {
      store.setState({ activeChapter: found });
    }
  }

  function setupScrollObservers() {
    disconnectScrollObservers();
    if (store.getState().mode !== 'scroll') return;

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -4% 0px' }
    );

    sceneEls.forEach((s) => revealObserver.observe(s));
    updateScrollSpyByLine();
  }

  /* ------------------------------------------------------------------------
     Whisper Bar Idle Fade
     ------------------------------------------------------------------------ */
  function wakeWhisper() {
    if (!whisperBar) return;
    whisperBar.classList.remove('is-idle');
    clearTimeout(idleTimer);
    if (store.getState().mode === 'deck' && !store.getState().drawerOpen && !store.getState().reducedMotion) {
      idleTimer = setTimeout(() => {
        whisperBar.classList.add('is-idle');
      }, 3000);
    }
  }

  /* ------------------------------------------------------------------------
     Navigation Actions
     ------------------------------------------------------------------------ */
  function goTo(id) {
    const targetIdx = chapterIds.indexOf(id);
    if (targetIdx === -1) return;
    const state = store.getState();
    wakeWhisper();

    if (state.mode === 'scroll') {
      revealAround(id);
      programmaticScrollUntil = Date.now() + 900;
      if (motion?.jumpToChapter) {
        motion.jumpToChapter(id);
      } else {
        const curIdx = chapterIds.indexOf(state.activeChapter);
        store.setState({ activeChapter: id, direction: targetIdx >= curIdx ? 1 : -1 });
        const target = stageEl.querySelector(`[data-chapter="${id}"]`);
        target?.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      scheduleRevealSafetyNet();
    } else if (motion?.jumpToChapter) {
      motion.jumpToChapter(id);
    } else {
      const curIdx = chapterIds.indexOf(state.activeChapter);
      store.setState({ activeChapter: id, direction: targetIdx >= curIdx ? 1 : -1 });
    }
  }

  function step(delta) {
    const state = store.getState();
    if (state.mode === 'deck' && motion?.stepBeat) {
      motion.stepBeat(delta > 0 ? 1 : -1);
      wakeWhisper();
      return;
    }
    const idx = chapterIds.indexOf(state.activeChapter);
    const nextIdx = Math.max(0, Math.min(chapterIds.length - 1, idx + delta));
    if (nextIdx !== idx) goTo(chapterIds[nextIdx]);
  }

  function toggleMode() {
    if (window.innerWidth <= 860) return;
    const cur = store.getState().mode;
    const next = cur === 'deck' ? 'scroll' : 'deck';
    motion?.setPreferredDesktopMode?.(next);
    store.setState({ mode: next });
  }

  function toggleTheme() {
    const cur = store.getState().theme;
    store.setState({ theme: cur === 'dark' ? 'light' : 'dark' });
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
  }

  function openDrawer(triggerEl) {
    if (!drawer || store.getState().drawerOpen) return;
    lastTriggerEl = triggerEl || document.activeElement;
    store.setState({ drawerOpen: true });
    html.setAttribute('data-drawer', 'open');
    drawer.hidden = false;
    setBackgroundInert(true);
    drawerBtns.forEach((b) => b.setAttribute('aria-expanded', 'true'));
    const activeRow = drawer.querySelector('.drawer-row[aria-current="page"]') || drawerClose;
    activeRow?.focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    store.setState({ drawerOpen: false });
    html.removeAttribute('data-drawer');
    drawer.hidden = true;
    if (!store.getState().p07ActiveLab) {
      setBackgroundInert(false);
    }
    drawerBtns.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    lastTriggerEl?.focus?.({ preventScroll: true });
    lastTriggerEl = null;
    wakeWhisper();
  }

  function bindControls() {
    prevBtns.forEach((b) => b.addEventListener('click', () => step(-1)));
    nextBtns.forEach((b) => b.addEventListener('click', () => step(1)));
    modeBtns.forEach((b) => b.addEventListener('click', toggleMode));
    themeBtns.forEach((b) => b.addEventListener('click', toggleTheme));
    fullscreenBtns.forEach((b) => b.addEventListener('click', toggleFullscreen));
    drawerBtns.forEach((b) =>
      b.addEventListener('click', (e) => {
        if (store.getState().drawerOpen) closeDrawer();
        else openDrawer(e.currentTarget);
      })
    );
    drawerClose?.addEventListener('click', closeDrawer);
    drawer?.addEventListener('click', (e) => {
      if (e.target === drawer) closeDrawer();
    });

    // Focus trap inside drawer
    drawer?.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const items = getFocusable(drawer);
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
    });

    // Global keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = e.target.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable;
      if (e.key === 'Escape') {
        if (store.getState().drawerOpen) {
          e.preventDefault();
          closeDrawer();
        } else if (store.getState().p07ActiveLab) {
          e.preventDefault();
          store.setState({ p07ActiveLab: null });
        }
        return;
      }
      if (isInput) return;

      wakeWhisper();
      if (store.getState().p07ActiveLab) return;

      if (e.key === 'g' || e.key === 'G' || e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        if (store.getState().drawerOpen) closeDrawer();
        else openDrawer(document.activeElement);
        return;
      }
      if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        toggleMode();
        return;
      }
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        toggleTheme();
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (store.getState().drawerOpen || store.getState().mode !== 'deck') return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        step(-1);
      } else if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault();
        step(e.shiftKey ? -1 : 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goTo('p01');
      } else if (e.key === 'End') {
        e.preventDefault();
        goTo('p14');
      } else if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        goTo(chapterIds[Number(e.key) - 1]);
      }
    });

    // Wake whisper bar on pointer movement (passive, no rAF)
    window.addEventListener('pointermove', wakeWhisper, { passive: true });

    // Scroll safety catch + line-based ScrollSpy + topbar reading progress (zero rAF)
    window.addEventListener('scroll', () => {
      if (store.getState().mode === 'scroll') {
        runRevealSafetyNet();
        updateScrollSpyByLine();
        updateTopbarProgress();
      }
    }, { passive: true });

    // Wheel nav in deck mode is owned exclusively by FixedBeatStageDirector in motion.js.

    // Touch swipe in deck mode
    stageEl.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    stageEl.addEventListener(
      'touchend',
      (e) => {
        if (store.getState().mode !== 'deck' || store.getState().p07ActiveLab || e.changedTouches.length !== 1) return;
        if (e.target.closest?.('input[type="range"], button, .iso-svg, .p04-svg')) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dy) > 52 && Math.abs(dy) >= Math.abs(dx) * 1.2) {
          step(dy < 0 ? 1 : -1);
        } else if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          step(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    // Hash change sync
    window.addEventListener('hashchange', () => {
      const h = window.location.hash.replace('#', '');
      if (chapterIds.includes(h) && h !== store.getState().activeChapter) {
        goTo(h);
      }
    });
  }

  function start() {
    buildDrawer();
    buildArchRail();
    buildProgressTicks();
    refreshSceneRefs();
    bindControls();

    const init = store.getState();
    applyThemeAndMode(init, null);
    updateHUD(init);
    syncURL(init);

    if (init.mode === 'deck') {
      updateActiveDeckScene(init.activeChapter, init.activeChapter);
      wakeWhisper();
    } else {
      cleanupDeckStateForScroll();
      setupScrollObservers();
      revealAround(init.activeChapter);
      if (init.activeChapter !== 'p01') {
        const t = stageEl.querySelector(`[data-chapter="${init.activeChapter}"]`);
        t?.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      scheduleRevealSafetyNet();
    }

    store.subscribe((next, prev) => {
      // Sync background inert whenever drawer or P07 lab sheet toggles
      if (next.p07ActiveLab !== prev.p07ActiveLab || next.drawerOpen !== prev.drawerOpen) {
        const anyModal = Boolean(next.drawerOpen || next.p07ActiveLab);
        setBackgroundInert(anyModal);
        if (labDialog) labDialog.hidden = !next.p07ActiveLab;
      }

      applyThemeAndMode(next, prev);
      updateHUD(next);

      if (next.activeChapter !== prev.activeChapter) {
        if (next.mode === 'deck') {
          updateActiveDeckScene(next.activeChapter, prev.activeChapter);
        } else {
          revealAround(next.activeChapter);
        }
        syncURL(next);
      } else if (next.mode !== prev.mode || next.theme !== prev.theme) {
        syncURL(next);
      }
    });
  }

  return { start, goTo, step, toggleMode, toggleTheme, openDrawer, closeDrawer, setBackgroundInert };
}
