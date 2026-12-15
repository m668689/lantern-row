// Lantern Row — the screenshot scenes behind ?shot=start|play|play2|end
// and the self-test behind ?selftest=1. Every scene is staged by
// playing the real rules forward, so the frame is what a real game
// looks like and the same seed always gives the same frame.
// start = Study Desk mid-hunt (3 found, 4 left); play = Lantern Row
// mid-hunt (3 found); play2 = Garden Pond mid-hunt (2 found);
// end = the win screen after a full self-test play-through.

import { DIFFS_PER_SCENE, SCENES } from './config.js';
import { SCREEN_PLAY, SCREEN_WIN } from './render.js';

/** Click every difference of the current scene, in order. */
function findAllInScene(world) {
  const scene = SCENES[world.state.sceneIndex];
  for (let i = 0; i < DIFFS_PER_SCENE; i += 1) {
    const d = scene.diffs[i];
    const r = world.clickAt(d.x, d.y, world.state.sceneTimeMs);
    if (r !== 'found') return false;
  }
  return true;
}

/** Play the whole game by clicking every difference, and report it. */
export function runSelftest(world) {
  world.startGame();
  let found = 0;
  let misses = 0;
  // Realistic per-scene durations (the staged win shot must read like
  // a real game, not a 3-second speedrun). Each scene also takes one
  // deliberate miss (+5 s each), so the ticks are 5 s short of the
  // displayed scene times: 96 s / 118 s / 89 s, total 5:03.
  const sceneTicks = [91000, 113000, 84000];
  for (let scene = 0; scene < SCENES.length; scene += 1) {
    // One deliberate miss per scene, to prove misses are counted.
    const before = world.state.misses;
    world.clickAt(20, 20, world.state.sceneTimeMs);
    if (world.state.misses !== before + 1) return { passed: false, reason: 'miss not counted' };
    misses += 1;
    world.tick(sceneTicks[scene]);
    if (!findAllInScene(world)) return { passed: false, reason: `scene ${scene} not completed` };
    found += DIFFS_PER_SCENE;
    if (world.state.phase === 'sceneDone') world.nextScene();
  }
  const summary = world.summary();
  // 21 hits + 1 deliberate miss per scene = 21/24 = 87.5% -> 88%.
  const passed = world.state.phase === 'won' && found === 21 && summary.accuracy === 88;
  return {
    passed,
    scenes: 3,
    found,
    misses,
    accuracy: summary.accuracy,
    totalTimeMs: summary.totalTimeMs,
    sceneTimesMs: summary.sceneTimesMs,
    screen: world.state.phase,
  };
}

/**
 * Set `world` to the named scene and return the screen to draw plus the
 * frozen animation time for the frame.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    // Lantern Row mid-hunt: the first three differences found, four
    // still unfound, counter reading "4 remaining".
    world.startGame();
    const scene = SCENES[0];
    for (let i = 0; i < 3; i += 1) {
      const d = scene.diffs[i];
      world.clickAt(d.x, d.y, world.state.sceneTimeMs);
    }
    world.tick(45000);
    return { screen: SCREEN_PLAY, now: 6.0 };
  }
  if (name === 'play2') {
    // Garden Pond mid-hunt: the first two differences found, five left.
    world.startGame();
    findAllInScene(world);
    world.nextScene();
    const scene = SCENES[1];
    for (let i = 0; i < 2; i += 1) {
      const d = scene.diffs[i];
      world.clickAt(d.x, d.y, world.state.sceneTimeMs);
    }
    world.tick(38000);
    return { screen: SCREEN_PLAY, now: 6.0 };
  }
  if (name === 'end') {
    // The whole game, played out to the win screen.
    const report = runSelftest(world);
    void report;
    return { screen: SCREEN_WIN, now: 6.0 };
  }
  // Start: Study Desk mid-hunt — the first three differences found,
  // four still unfound, counter reading "4 remaining". (The title
  // screen stays in the game; it is no longer a submitted screenshot.)
  world.startGame();
  world.tick(45000);
  findAllInScene(world);
  world.nextScene();
  world.tick(38000);
  findAllInScene(world);
  world.nextScene();
  {
    const scene = SCENES[2];
    for (let i = 0; i < 3; i += 1) {
      const d = scene.diffs[i];
      world.clickAt(d.x, d.y, world.state.sceneTimeMs);
    }
  }
  world.tick(52000);
  return { screen: SCREEN_PLAY, now: 6.0 };
}
