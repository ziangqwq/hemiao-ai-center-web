/**
 * app.js — V3.0 Bootstrap for “禾苗智创”青少年AI成长中心 沉浸式交互数字展厅
 */

import { CHAPTERS } from './data/chapters.js';
import { createStore } from './core/store.js';
import { createLivingCosmos, initPointerFX } from './core/fx-engine.js';
import { createNavigationEngine } from './core/navigation.js';
import { mountP01, mountP02, mountP03, mountP04, mountP05 } from './scenes/scenes-a.js';
import { mountP06, mountP07, mountP08, mountP09 } from './scenes/scenes-b.js';
import { mountP10, mountP11, mountP12, mountP13, mountP14 } from './scenes/scenes-c.js';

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
  const mode = paramMode === 'deck' || paramMode === 'scroll'
    ? paramMode
    : window.innerWidth <= 860
      ? 'scroll'
      : 'deck';

  const paramTheme = params.get('theme');
  const theme = paramTheme === 'light' || paramTheme === 'dark' ? paramTheme : 'dark';

  const activeChapter = validIds.has(hash) ? hash : 'p01';
  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  return { mode, theme, activeChapter, reducedMotion };
}

function bootstrap() {
  const stageEl = document.getElementById('exhibition-stage');
  const cosmosCanvas = document.getElementById('living-cosmos');
  if (!stageEl) return;

  const store = createStore(resolveInitialConfig());

  // Listen to OS reduced-motion preference changes
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener?.('change', (e) => store.setState({ reducedMotion: e.matches }));
  }

  // Mount all 14 scenes into single semantic DOM
  CHAPTERS.forEach((chapter) => {
    const sec = document.createElement('section');
    sec.id = chapter.id;
    sec.className = `scene scene--${chapter.id}`;
    sec.dataset.chapter = chapter.id;
    sec.setAttribute('aria-label', `P${String(chapter.index).padStart(2, '0')} ${chapter.sectionTitle}：${chapter.title}`);
    stageEl.appendChild(sec);

    const mounter = MOUNTERS[chapter.id];
    if (typeof mounter === 'function') {
      mounter(sec, chapter, store);
    }
  });

  // Start ambient LivingCosmos + pointer FX + dual-mode navigation
  createLivingCosmos(cosmosCanvas, store);
  initPointerFX(store);

  const nav = createNavigationEngine({
    store,
    stageEl,
  });
  nav.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
