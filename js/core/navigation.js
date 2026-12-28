/**
 * navigation.js — V3.0 Dual-Engine Controller (Full-Bleed Deck ⇄ Fluid Scroll)
 * Syncs URL (?mode=&theme=#pXX), 3D directional transitions, wheel debounce,
 * touch swipe, keyboard shortcuts, Star Rail, Floating Dock & Drawer.
 */

import { CHAPTERS, CHAPTER_MOODS } from '../data/chapters.js';
import { animateOdometers } from './fx-engine.js';

export function createNavigationEngine({ store, stageEl, onActivate }) {
  const html = document.documentElement;
  const progressBar = document.querySelector('[data-progress-bar]');
  const dockIndicator = document.querySelector('[data-dock-indicator]');
  const dockTitleText = document.querySelector('[data-dock-title-text]');
  const dockModeLabel = document.querySelector('[data-dock-mode-label]');
  const topbarIndicator = document.querySelector('[data-topbar-indicator]');
  const topbarModeLabel = document.querySelector('[data-mode-label]');
  const prevBtns = document.querySelectorAll('[data-action="prev"]');
  const nextBtns = document.querySelectorAll('[data-action="next"]');
  const modeBtns = document.querySelectorAll('[data-action="mode"]');
  const themeBtns = document.querySelectorAll('[data-action="theme"]');
  const drawerBtns = document.querySelectorAll('[data-action="drawer"]');
  const fullscreenBtns = document.querySelectorAll('[data-action="fullscreen"]');
  const starRail = document.querySelector('[data-star-rail]');
  const drawer = document.querySelector('[data-drawer]');
  const drawerGrid = document.querySelector('[data-drawer-grid]');
  const drawerClose = document.querySelector('[data-drawer-close]');

  const chapterIds = CHAPTERS.map((c) => c.id);
  let sceneEls = [];
  let starBtns = [];
  let drawerCards = [];
  let lastTriggerEl = null;
  let wheelCooldown = 0;
  let exitTimer = null;
  let spyObserver = null;
  let touchStartX = 0;
  let touchStartY = 0;
  let programmaticScrollUntil = 0;

  function buildChrome() {
    // Star rail
    if (starRail) {
      starRail.innerHTML = '';
      starBtns = CHAPTERS.map((c) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'star-rail__btn';
        btn.setAttribute('aria-label', `前往 P${String(c.index).padStart(2, '0')} ${c.sectionTitle}`);
        const tip = document.createElement('span');
        tip.className = 'star-rail__tip';
        tip.textContent = `${String(c.index).padStart(2, '0')} · ${c.sectionTitle}`;
        const dot = document.createElement('span');
        dot.className = 'star-rail__dot';
        btn.append(tip, dot);
        btn.addEventListener('click', () => goTo(c.id));
        starRail.appendChild(btn);
        return btn;
      });
    }

    // Drawer grid
    if (drawerGrid) {
      drawerGrid.innerHTML = '';
      drawerCards = CHAPTERS.map((c) => {
        const mood = CHAPTER_MOODS[c.id];
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'drawer-card';
        card.dataset.jump = c.id;
        const meta = document.createElement('span');
        meta.className = 'drawer-card__meta';
        meta.textContent = `P${String(c.index).padStart(2, '0')}`;
        const moodTag = document.createElement('span');
        moodTag.className = 'drawer-card__mood';
        moodTag.textContent = mood ? mood.label.split(' · ')[1] : c.sectionTitle;
        meta.appendChild(moodTag);
        const title = document.createElement('span');
        title.className = 'drawer-card__title';
        title.textContent = c.title;
        card.append(meta, title);
        card.addEventListener('click', () => {
          closeDrawer();
          goTo(c.id);
        });
        drawerGrid.appendChild(card);
        return card;
      });
    }
  }

  function refreshSceneRefs() {
    sceneEls = Array.from(stageEl.querySelectorAll('.scene'));
  }

  function syncURL(state) {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', state.mode);
    url.searchParams.set('theme', state.theme);
    url.hash = `#${state.activeChapter}`;
    window.history.replaceState(null, '', url.toString());
  }

  function applyThemeAndMode(state, prev) {
    html.setAttribute('data-theme', state.theme);
    html.setAttribute('data-mode', state.mode);

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', state.theme === 'dark' ? '#061316' : '#F6F2E9');
    }

    if (dockModeLabel) dockModeLabel.textContent = state.mode === 'deck' ? '长卷' : '路演';
    if (topbarModeLabel) topbarModeLabel.textContent = state.mode === 'deck' ? '长卷' : '路演';

    if (prev && prev.mode !== state.mode) {
      setupScrollObserver();
      if (state.mode === 'scroll') {
        sceneEls.forEach((s) => {
          s.removeAttribute('inert');
          s.classList.add('is-revealed');
        });
        const target = stageEl.querySelector(`[data-chapter="${state.activeChapter}"]`);
        if (target) {
          programmaticScrollUntil = Date.now() + 700;
          requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto', block: 'start' }));
        }
      } else {
        updateActiveDeckScene(state.activeChapter, prev.activeChapter);
      }
    }
  }

  function updateActiveDeckScene(nextId, prevId) {
    const nextIdx = chapterIds.indexOf(nextId);
    const prevIdx = chapterIds.indexOf(prevId);
    const dir = nextIdx >= prevIdx ? 1 : -1;
    html.style.setProperty('--nav-dir', String(dir));

    clearTimeout(exitTimer);
    sceneEls.forEach((s) => {
      const id = s.dataset.chapter;
      if (id === nextId) {
        s.removeAttribute('data-state');
        s.setAttribute('data-active', 'true');
        s.removeAttribute('inert');
        s.classList.add('is-revealed');
        animateOdometers(s, store.getState().reducedMotion);
      } else if (id === prevId && prevId !== nextId) {
        s.setAttribute('data-active', 'false');
        s.setAttribute('data-state', 'exit');
        s.setAttribute('inert', '');
      } else {
        s.setAttribute('data-active', 'false');
        s.removeAttribute('data-state');
        s.setAttribute('inert', '');
      }
    });

    exitTimer = setTimeout(() => {
      sceneEls.forEach((s) => {
        if (s.dataset.chapter !== store.getState().activeChapter) {
          s.removeAttribute('data-state');
        }
      });
    }, 620);
  }

  function updateHUD(state) {
    const idx = Math.max(0, chapterIds.indexOf(state.activeChapter));
    const chapter = CHAPTERS[idx] || CHAPTERS[0];
    const numStr = String(idx + 1).padStart(2, '0');
    const pct = ((idx + 1) / CHAPTERS.length) * 100;

    if (progressBar) progressBar.style.width = `${pct.toFixed(2)}%`;
    if (dockIndicator) dockIndicator.textContent = `${numStr} / ${CHAPTERS.length}`;
    if (topbarIndicator) topbarIndicator.textContent = `P${numStr} / ${CHAPTERS.length}`;
    if (dockTitleText) {
      const mood = CHAPTER_MOODS[chapter.id];
      dockTitleText.textContent = mood ? mood.label : chapter.sectionTitle;
    }

    prevBtns.forEach((b) => { b.disabled = idx === 0; });
    nextBtns.forEach((b) => { b.disabled = idx === CHAPTERS.length - 1; });

    starBtns.forEach((b, i) => {
      if (i === idx) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });

    drawerCards.forEach((c, i) => {
      if (i === idx) c.setAttribute('aria-current', 'page');
      else c.removeAttribute('aria-current');
    });
  }

  function setupScrollObserver() {
    if (spyObserver) {
      spyObserver.disconnect();
      spyObserver = null;
    }
    if (store.getState().mode !== 'scroll') return;

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            if (!el.classList.contains('is-revealed')) {
              el.classList.add('is-revealed');
              animateOdometers(el, store.getState().reducedMotion);
            }
          }
        });
      },
      { threshold: 0.14 }
    );

    const ratios = new Map();
    spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.dataset.chapter, entry.intersectionRatio);
        });
        if (Date.now() < programmaticScrollUntil) return;
        let bestId = null;
        let bestRatio = 0;
        ratios.forEach((r, id) => {
          if (r > bestRatio) {
            bestRatio = r;
            bestId = id;
          }
        });
        if (bestId && bestRatio > 0.18 && bestId !== store.getState().activeChapter) {
          store.setState({ activeChapter: bestId });
        }
      },
      { threshold: [0, 0.2, 0.45, 0.7] }
    );

    sceneEls.forEach((s) => {
      revealObserver.observe(s);
      spyObserver.observe(s);
    });
  }

  function goTo(id) {
    const targetIdx = chapterIds.indexOf(id);
    if (targetIdx === -1) return;
    const state = store.getState();
    const curIdx = chapterIds.indexOf(state.activeChapter);
    const dir = targetIdx >= curIdx ? 1 : -1;

    store.setState({ activeChapter: id, direction: dir });

    if (state.mode === 'scroll') {
      const target = stageEl.querySelector(`[data-chapter="${id}"]`);
      if (target) {
        programmaticScrollUntil = Date.now() + 900;
        target.scrollIntoView({ behavior: state.reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }
  }

  function step(delta) {
    const idx = chapterIds.indexOf(store.getState().activeChapter);
    const nextIdx = Math.max(0, Math.min(chapterIds.length - 1, idx + delta));
    if (nextIdx !== idx) goTo(chapterIds[nextIdx]);
  }

  function openDrawer(triggerEl) {
    if (!drawer) return;
    lastTriggerEl = triggerEl || document.activeElement;
    store.setState({ drawerOpen: true });
    drawer.hidden = false;
    drawerBtns.forEach((b) => b.setAttribute('aria-expanded', 'true'));
    const activeCard = drawer.querySelector('.drawer-card[aria-current="page"]') || drawerClose;
    activeCard?.focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    store.setState({ drawerOpen: false });
    drawer.hidden = true;
    drawerBtns.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    lastTriggerEl?.focus?.({ preventScroll: true });
    lastTriggerEl = null;
  }

  function toggleMode() {
    const cur = store.getState().mode;
    store.setState({ mode: cur === 'deck' ? 'scroll' : 'deck' });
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

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = e.target.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable;
      if (e.key === 'Escape') {
        if (store.getState().drawerOpen) {
          closeDrawer();
          e.preventDefault();
        }
        return;
      }
      if (isInput) return;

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
      } else if (e.key === ' ' && tag !== 'BUTTON') {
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

    // Wheel navigation in deck mode (debounced)
    window.addEventListener(
      'wheel',
      (e) => {
        if (store.getState().mode !== 'deck' || store.getState().drawerOpen) return;
        const innerScroll = e.target.closest?.('.drawer-panel, [data-allow-scroll]');
        if (innerScroll && innerScroll.scrollHeight > innerScroll.clientHeight) return;
        if (Math.abs(e.deltaY) < 28 && Math.abs(e.deltaX) < 28) return;
        const now = Date.now();
        if (now < wheelCooldown) return;
        wheelCooldown = now + 560;
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        step(delta > 0 ? 1 : -1);
      },
      { passive: true }
    );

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
        if (store.getState().mode !== 'deck' || e.changedTouches.length !== 1) return;
        if (e.target.closest?.('input[type="range"], button, .iso-svg')) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          step(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    // Browser hashchange
    window.addEventListener('hashchange', () => {
      const h = window.location.hash.replace('#', '');
      if (chapterIds.includes(h) && h !== store.getState().activeChapter) {
        goTo(h);
      }
    });
  }

  function start() {
    buildChrome();
    refreshSceneRefs();
    bindControls();

    const init = store.getState();
    applyThemeAndMode(init, null);
    updateHUD(init);
    syncURL(init);

    if (init.mode === 'deck') {
      updateActiveDeckScene(init.activeChapter, init.activeChapter);
    } else {
      setupScrollObserver();
      sceneEls.forEach((s) => {
        s.removeAttribute('inert');
        if (s.dataset.chapter === init.activeChapter) s.classList.add('is-revealed');
      });
      if (init.activeChapter !== 'p01') {
        const t = stageEl.querySelector(`[data-chapter="${init.activeChapter}"]`);
        t?.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }

    store.subscribe((next, prev) => {
      applyThemeAndMode(next, prev);
      updateHUD(next);
      if (next.activeChapter !== prev.activeChapter) {
        if (next.mode === 'deck') {
          updateActiveDeckScene(next.activeChapter, prev.activeChapter);
        }
        syncURL(next);
        onActivate?.(next.activeChapter, prev.activeChapter);
      } else if (next.mode !== prev.mode || next.theme !== prev.theme) {
        syncURL(next);
      }
    });
  }

  return { start, goTo, step, toggleMode, toggleTheme, openDrawer, closeDrawer };
}
