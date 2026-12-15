// Lantern Row — boot and the one loop.
// The game moves between four screens: title, play, scene-done, win.
// ?seed=N fixes the game. ?shot=start|play|play2|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot. ?selftest=1 plays all three
// scenes in this page (clicking every difference, one deliberate miss
// per scene) and reports the result in window.__selftest and the
// document title, so a headless browser can verify the game end to end.

import { CANVAS_H, CANVAS_W, panelAt } from './config.js';
import { createWorld } from './world.js';
import {
  ACTION_CONFIRM, ACTION_HINT, ACTION_MUTE, ACTION_RESTART,
  createInput,
} from './input.js';
import {
  isMuted, playFound, playHint, playMiss, playSceneWin, playWin,
  toggleMute, unlockAudio,
} from './audio.js';
import {
  createRenderer, SCREEN_PLAY, SCREEN_SCENE_DONE, SCREEN_TITLE,
  SCREEN_WIN,
} from './render.js';
import { runSelftest, stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

function viewState() {
  return {
    state: world.state,
    accuracy: world.accuracy(),
  };
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    // The staged win shot hides the best-time line: the self-test's
    // staged total is not a real player's best.
    renderer.draw(viewState(), scene.screen, { muted: isMuted(), hideBest: name === 'end' }, scene.now);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let muted = false;
  let lastFrame = 0;

  function startPlaying() {
    unlockAudio();
    world.startGame();
    screen = SCREEN_PLAY;
    announce('Scene 1 — Lantern Row. Find all 7 differences.');
  }

  function handleClick(point) {
    if (screen === SCREEN_TITLE) {
      startPlaying();
      return;
    }
    if (screen === SCREEN_SCENE_DONE) {
      unlockAudio();
      world.nextScene();
      screen = SCREEN_PLAY;
      announce(`Scene ${world.state.sceneIndex + 1}. Find all 7 differences.`);
      return;
    }
    if (screen === SCREEN_WIN) {
      startPlaying();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    const hit = panelAt(point.x, point.y);
    if (hit === null) return;
    unlockAudio();
    const result = world.clickAt(hit.x, hit.y, world.state.sceneTimeMs);
    if (result === 'found') {
      playFound();
      if (world.state.phase === 'won') {
        screen = SCREEN_WIN;
        playWin();
        announce(`All 21 differences found in ${Math.round(world.state.totalTimeMs / 1000)} seconds!`);
      } else if (world.state.phase === 'sceneDone') {
        screen = SCREEN_SCENE_DONE;
        playSceneWin();
        announce('Scene complete! Click to continue.');
      } else {
        announce(`${world.remaining()} remaining.`);
      }
    } else if (result === 'miss') {
      playMiss();
      announce('Not a difference — keep looking.');
    }
  }

  function handleActions(dtMs) {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      muted = toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_RESTART && screen === SCREEN_PLAY) {
      world.restartScene();
      announce('Scene restarted. Hints left stay as they were.');
      return;
    }
    if (actions & ACTION_HINT && screen === SCREEN_PLAY) {
      const diff = world.useHint(world.state.sceneTimeMs);
      if (diff !== null) {
        playHint();
        announce(`Hint: look near the ${diff.name.toLowerCase()}.`);
      } else {
        announce('No hints left in this scene.');
      }
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startPlaying();
      else if (screen === SCREEN_SCENE_DONE) {
        unlockAudio();
        world.nextScene();
        screen = SCREEN_PLAY;
      } else if (screen === SCREEN_WIN) startPlaying();
    }
    const click = input.takeClick();
    if (click !== null) handleClick(click);
    void dtMs;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dtMs = lastFrame === 0 ? 0 : Math.min(now - lastFrame, 100);
    lastFrame = now;
    world.tick(dtMs);
    handleActions(dtMs);
    renderer.draw(viewState(), screen, { muted }, now / 1000);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      announce('Paused — the lanterns wait for you.');
    }
  });

  announce('Lantern Row. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (selftest) {
  const report = runSelftest(world);
  window.__selftest = report;
  document.title = `SELFTEST ${report.passed ? 'PASS' : 'FAIL'} scenes=${report.scenes}/3 found=${report.found}/21 misses=${report.misses} acc=${report.accuracy}%`;
  runShot('end');
} else if (shot) runShot(shot);
else runGame();
