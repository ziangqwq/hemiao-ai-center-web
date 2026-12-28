/**
 * store.js — V3.0 Reactive centralized state container
 */

const VALID_MODES = new Set(['deck', 'scroll']);
const VALID_THEMES = new Set(['dark', 'light']);

export function createStore(initial = {}) {
  let state = {
    mode: VALID_MODES.has(initial.mode) ? initial.mode : 'deck',
    theme: VALID_THEMES.has(initial.theme) ? initial.theme : 'dark',
    activeChapter: initial.activeChapter || 'p01',
    direction: 1,
    drawerOpen: false,
    reducedMotion: Boolean(initial.reducedMotion),
    p01Hotspot: 'exhibit',
    p02Focus: 'all',
    p03Anchor: 'overview',
    p04Progress: 0,
    p05Zone: 0,
    p05Layer: 'all',
    p05Track: 'both',
    p05Exploded: false,
    p06Role: 'all',
    p06ActiveStep: 0,
    p07PrimaryPattern: [0, 1, 0, 1, 1, 1, 0, 1, 0],
    p07PrimarySteps: 0,
    p07PrimaryWeights: [0.35, 0.35, 0.35],
    p07MiddlePrompt: 0,
    p07HighScenario: 0,
    p08Principle: 0,
    p08Redline: false,
    p09Role: 'all',
    p09Guardrail: -1,
    p10Preview: -1,
    p11ProbeAll: false,
    p11Flipped: [false, false, false, false],
    p12Month: 1,
    p13Approved: [false, false, false, false],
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
