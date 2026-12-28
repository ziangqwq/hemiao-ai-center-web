/**
 * store.js — V4.1.0 Reactive AppStore (19 groups / 31 keys)
 * V4.1.0: + motionMode / motionPaused; − p08ShowRedline (red line is always on) /
 *         − p10Expanded (accordion replaced by auto-cycling detail band → p10Focus).
 * Guide "seen" flags live in sessionStorage (`hm-guide:*`), not in the store.
 */

const VALID_MODES = new Set(['deck', 'scroll']);
const VALID_THEMES = new Set(['dark', 'light']);

export function createStore(initial = {}) {
  let state = {
    // 1. mode / theme
    mode: VALID_MODES.has(initial.mode) ? initial.mode : 'deck',
    theme: VALID_THEMES.has(initial.theme) ? initial.theme : 'dark',
    // 2. activeChapter / direction
    activeChapter: initial.activeChapter || 'p01',
    direction: 1,
    // 3. drawerOpen / reducedMotion
    drawerOpen: false,
    reducedMotion: Boolean(initial.reducedMotion),
    // 3b. Living Motion: 'full' | 'calm' | 'off' and global pause (P key)
    motionMode: 'full',
    motionPaused: false,
    // 4. P01
    p01Hotspot: 'exhibit',
    // 5. P02
    p02Focus: 'all',
    // 6. P03
    p03Anchor: 'overview',
    // 7. P04
    p04Progress: 0,
    // 8. P05
    p05Zone: 0,
    p05Layer: 'all',
    p05Track: 'both',
    p05Exploded: false,
    // 9. P06
    p06Role: 'all',
    p06ActiveStep: 0,
    // 10. P07 accessible lab sheet
    p07ActiveLab: null,
    // 11. P07 primary perceptron
    p07PrimaryPattern: [0, 1, 0, 1, 1, 1, 0, 1, 0],
    p07PrimarySteps: 0,
    p07PrimaryWeights: [0.35, 0.35, 0.35],
    // 12. P07 middle / high labs
    p07MiddlePrompt: 0,
    p07HighScenario: 0,
    // 13. P08
    p08Principle: 0,
    // 14. P09
    p09Role: 'all',
    p09Guardrail: -1,
    // 15. P10
    p10Focus: 0,
    // 16. P11
    p11ShowProbe: false,
    p11RowProbe: [false, false, false, false],
    // 17. P12
    p12Month: 1,
    // 18. P13 silent executive review
    p13Focused: -1,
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
