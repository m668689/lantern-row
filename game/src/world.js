// Lantern Row — the game rules, free of any canvas or window use, so
// Node can run the same logic the browser plays: click a difference to
// mark it on both panels, wrong clicks count as misses, three hints per
// scene, the timer counts up, all seven found wins the scene, all three
// scenes win the game.

import { DIFFS_PER_SCENE, HINTS_PER_SCENE, SCENES, diffAt } from './config.js';
import { createRng } from './random.js';

/** A wrong click costs 5 seconds on both clocks. */
export const MISS_PENALTY_MS = 5000;

/** The hint pulse is a wide (~70 px) ring, offset from the difference. */
export const HINT_PULSE_RADIUS = 70;

export function createWorld(seed) {
  const state = freshState(seed);
  // Seeded stream for hint offsets, so the same seed replays the same hints.
  const rng = createRng((seed >>> 0) ^ 0x9e3779b9);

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

  /** Restart the current scene, keeping the hints left: R must not
   * refill them. Found marks and the scene clock reset as usual. */
  function restartScene() {
    const hints = state.hintsLeft;
    startScene(state.sceneIndex);
    state.hintsLeft = hints;
  }

  function reset() {
    const keep = state.bestTimeMs;
    Object.assign(state, freshState(state.seed));
    state.bestTimeMs = keep;
    rng.restore((state.seed ^ 0x9e3779b9) >>> 0);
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
    // A miss costs time on both clocks.
    state.sceneTimeMs += MISS_PENALTY_MS;
    state.totalTimeMs += MISS_PENALTY_MS;
    state.lastMiss = { x, y, at: state.sceneTimeMs };
    return 'miss';
  }

  function accuracy() {
    const total = state.hits + state.misses;
    return total === 0 ? 100 : Math.round((state.hits / total) * 100);
  }

  function sceneAccuracy() {
    return accuracy();
  }

  /** Spend one hint: pulse a wide region near one unfound difference.
   * The pulse is offset from the difference on purpose, so it narrows
   * the search without naming the spot. */
  function useHint(nowMs) {
    if (state.phase !== 'play' || state.hintsLeft <= 0) return null;
    for (let i = 0; i < DIFFS_PER_SCENE; i += 1) {
      if (!state.found.has(i)) {
        state.hintsLeft -= 1;
        const angle = rng.next() * Math.PI * 2;
        const dist = 18 + rng.next() * 14;
        state.hint = {
          diffIndex: i,
          until: nowMs + 2500,
          ox: Math.cos(angle) * dist,
          oy: Math.sin(angle) * dist,
        };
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
    restartScene,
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
