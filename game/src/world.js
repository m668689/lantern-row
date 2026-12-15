// Lantern Row — the game rules, free of any canvas or window use, so
// Node can run the same logic the browser plays: click a difference to
// mark it on both panels, wrong clicks count as misses, three hints per
// scene, the timer counts up, all seven found wins the scene, all three
// scenes win the game.

import { DIFFS_PER_SCENE, HINTS_PER_SCENE, SCENES, diffAt } from './config.js';

export function createWorld(seed) {
  const state = freshState(seed);

  function freshState(s) {
    return {
      seed: s >>> 0,
      sceneIndex: 0,
      phase: 'title', // title | play | sceneDone | won
      found: new Set(),
      foundOrder: [],
      hits: 0,
      misses: 0,
      hintsLeft: HINTS_PER_SCENE,
      hint: null, // { diffIndex, until } — a pulsing region, or null
      lastMiss: null, // { x, y, at } panel-local, for the shake + red X
      sceneTimeMs: 0,
      totalTimeMs: 0,
      sceneTimesMs: [],
      sceneAccuracies: [],
      bestTimeMs: null,
      message: null,
    };
  }

  function loadBest() {
    try {
      const raw = globalThis.localStorage?.getItem('lantern-row-best-ms');
      const v = raw === null || raw === undefined ? null : Number(raw);
      state.bestTimeMs = Number.isFinite(v) ? v : null;
    } catch {
      state.bestTimeMs = null;
    }
  }

  function saveBest() {
    try {
      globalThis.localStorage?.setItem('lantern-row-best-ms', String(state.totalTimeMs));
    } catch {
      // No storage (Node, private mode): best time is session-only.
    }
  }

  loadBest();

  function scene() {
    return SCENES[state.sceneIndex];
  }

  function startScene(index) {
    state.sceneIndex = index;
    state.phase = 'play';
    state.found = new Set();
    state.foundOrder = [];
    state.hintsLeft = HINTS_PER_SCENE;
    state.hint = null;
    state.lastMiss = null;
    state.sceneTimeMs = 0;
    state.message = null;
  }

  function reset() {
    const keep = state.bestTimeMs;
    Object.assign(state, freshState(state.seed));
    state.bestTimeMs = keep;
  }

  function startGame() {
    reset();
    startScene(0);
  }

  /** Advance the clock by `dtMs` (the browser calls this every frame). */
  function tick(dtMs) {
    if (state.phase !== 'play') return;
    state.sceneTimeMs += dtMs;
    state.totalTimeMs += dtMs;
    if (state.hint !== null && dtMs > 0 && state.sceneTimeMs >= state.hint.until) state.hint = null;
  }

  /**
   * A click at panel-local (x, y). Returns 'found' | 'miss' | 'ignored'.
   * A found click marks the difference on both panels; a miss shakes.
   */
  function clickAt(x, y, nowMs) {
    if (state.phase !== 'play') return 'ignored';
    const i = diffAt(state.sceneIndex, x, y, state.found);
    if (i >= 0) {
      state.found.add(i);
      state.foundOrder.push(i);
      state.hits += 1;
      state.hint = null;
      state.lastMiss = null;
      if (state.found.size === DIFFS_PER_SCENE) {
        state.sceneTimesMs.push(state.sceneTimeMs);
        state.sceneAccuracies.push(accuracy());
        state.phase = state.sceneIndex + 1 >= SCENES.length ? 'won' : 'sceneDone';
        if (state.phase === 'won' && (state.bestTimeMs === null || state.totalTimeMs < state.bestTimeMs)) {
          state.bestTimeMs = state.totalTimeMs;
          saveBest();
        }
      }
      return 'found';
    }
    state.misses += 1;
    state.lastMiss = { x, y, at: nowMs };
    return 'miss';
  }

  function accuracy() {
    const total = state.hits + state.misses;
    return total === 0 ? 100 : Math.round((state.hits / total) * 100);
  }

  function sceneAccuracy() {
    return accuracy();
  }

  /** Spend one hint: pulse the region of the first unfound difference. */
  function useHint(nowMs) {
    if (state.phase !== 'play' || state.hintsLeft <= 0) return null;
    for (let i = 0; i < DIFFS_PER_SCENE; i += 1) {
      if (!state.found.has(i)) {
        state.hintsLeft -= 1;
        state.hint = { diffIndex: i, until: nowMs + 2500 };
        return scene().diffs[i];
      }
    }
    return null;
  }

  function nextScene() {
    if (state.phase !== 'sceneDone') return;
    startScene(state.sceneIndex + 1);
  }

  function remaining() {
    return DIFFS_PER_SCENE - state.found.size;
  }

  function summary() {
    return {
      phase: state.phase,
      sceneIndex: state.sceneIndex,
      scene: scene().name,
      found: state.found.size,
      remaining: remaining(),
      hits: state.hits,
      misses: state.misses,
      accuracy: accuracy(),
      hintsLeft: state.hintsLeft,
      sceneTimeMs: state.sceneTimeMs,
      totalTimeMs: state.totalTimeMs,
      sceneTimesMs: [...state.sceneTimesMs],
      bestTimeMs: state.bestTimeMs,
    };
  }

  return {
    state,
    scene,
    reset,
    startGame,
    startScene,
    tick,
    clickAt,
    accuracy,
    sceneAccuracy,
    useHint,
    nextScene,
    remaining,
    summary,
  };
}
