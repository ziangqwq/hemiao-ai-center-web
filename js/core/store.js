/**
 * store.js — V5.0.0 Reactive AppStore (4 groups / 16 keys)
 * Guide "seen" flags live in sessionStorage (`hm-guide:*`), not in the store.
 */

const VALID_MODES = new Set(['deck', 'scroll']);
const VALID_THEMES = new Set(['dark', 'light']);

export function createStore(initial = {}) {
  let state = {
    // 1. View / Theme / Nav / Accessibility / Motion (8 keys)
    mode: VALID_MODES.has(initial.mode) ? initial.mode : 'deck',
    theme: VALID_THEMES.has(initial.theme) ? initial.theme : 'dark',
    activeChapter: initial.activeChapter || 'p01',
    direction: 1,
    drawerOpen: false,
    reducedMotion: Boolean(initial.reducedMotion),
    motionMode: 'full',
    motionPaused: false,

    // 2. Interaction #1 — P04 Slider (1 key)
    p04Progress: 0,

    // 3. Interaction #2 — P05 2.5D Expanded State (1 key)
    p05Exploded: false,

    // 4. Interaction #3 — P07 Micro-Lab Modal & Grade State (6 keys)
    p07ActiveLab: null,
    p07PrimaryPattern: [0, 1, 0, 1, 1, 1, 0, 1, 0],
    p07PrimarySteps: 0,
    p07PrimaryWeights: [0.35, 0.35, 0.35],
    p07MiddlePrompt: 0,
    p07HighScenario: 0,
    ...initial,
  };

  const listeners = new Set();

  function getState() {
    return state;
  }

  function setState(patch) {
    const partial = typeof patch === 'function' ? patch(state) : patch;
    if (!partial || typeof partial !== 'object') return state;
    const prev = state;
    let changed = false;
    const next = { ...state };
    for (const key of Object.keys(partial)) {
      if (next[key] !== partial[key]) {
        next[key] = partial[key];
        changed = true;
      }
    }
    if (!changed) return state;
    state = next;
    listeners.forEach((fn) => fn(state, prev));
    return state;
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return { getState, setState, subscribe };
}
