/**
 * app.js — V14.0.0 Zero-Dependency Bootstrap (Viewport-First Mode Self-Healing)
 */

import { CHAPTERS } from './data/chapters.js?v=14.1.0';
import { createStore } from './core/store.js?v=14.1.0';
import { createNavigationEngine } from './core/navigation.js?v=14.1.0';
import { createMotionDirector, resolveMotionMode } from './core/motion.js?v=14.1.0';
import { mountP01, mountP02, mountP03, mountP04, mountP05 } from './scenes/scenes-a.js?v=14.1.0';
import { mountP06, mountP07, mountP08, mountP09 } from './scenes/scenes-b.js?v=14.1.0';
import { mountP10, mountP11, mountP12, mountP13, mountP14 } from './scenes/scenes-c.js?v=14.1.0';

const MOUNTERS = {
  p01: mountP01,
  p02: mountP02,
  p03: mountP03,
  p04: mountP04,
  p05: mountP05,
  p06: mountP06,
  p07: mountP07,
  p08: mountP08,
  p09: mountP09,
  p10: mountP10,
  p11: mountP11,
  p12: mountP12,
  p13: mountP13,
  p14: mountP14,
};

function resolveInitialConfig() {
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash.replace('#', '');
  const validIds = new Set(CHAPTERS.map((c) => c.id));

  const paramMode = params.get('mode');
  const preferredDesktopMode = paramMode === 'scroll' ? 'scroll' : 'deck';
  // Viewport-first hard rule: <= 860px ALWAYS runs lock-free scroll mode (even if URL has ?mode=deck)
  const mode = window.innerWidth <= 860 ? 'scroll' : preferredDesktopMode;

  const paramTheme = params.get('theme');
  const theme = paramTheme === 'light' || paramTheme === 'dark' ? paramTheme : 'dark';

  const activeChapter = validIds.has(hash) ? hash : 'p01';
  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  return { mode, preferredDesktopMode, theme, activeChapter, reducedMotion, motionMode: resolveMotionMode() };
}

function bootstrap() {
  const stageEl = document.getElementById('exhibition-stage');
  if (!stageEl) return;

  const { preferredDesktopMode, ...initialState } = resolveInitialConfig();
  const store = createStore(initialState);

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener?.('change', (e) => store.setState({ reducedMotion: e.matches }));
  }

  const trackEl = document.createElement('div');
  trackEl.className = 'stage-track';
  trackEl.dataset.stageTrack = '';
  stageEl.appendChild(trackEl);

  const motion = createMotionDirector({ store, stageEl, trackEl, preferredDesktopMode });

  CHAPTERS.forEach((chapter) => {
    const sec = document.createElement('section');
    sec.id = chapter.id;
    sec.className = `scene scene--${chapter.id}`;
    sec.dataset.chapter = chapter.id;
    sec.setAttribute('aria-label', `P${String(chapter.index).padStart(2, '0')} ${chapter.sectionTitle}：${chapter.headline || chapter.title}`);
    trackEl.appendChild(sec);

    const mounter = MOUNTERS[chapter.id];
    if (typeof mounter === 'function') {
      mounter(sec, chapter, store, motion);
    }
  });

  const nav = createNavigationEngine({ store, stageEl, trackEl, motion, preferredDesktopMode });
  nav.start();
  motion.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
