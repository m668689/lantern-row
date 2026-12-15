// Lantern Row — the canvas renderer. One 1280x800 canvas: HUD on top,
// two 560x640 panels side by side with a centre divider, a hint bar at
// the bottom. The left panel is the base scene, the right panel the base
// scene with all seven differences planted; a found difference gets a
// gold ring on BOTH panels. Screens: title, play, scene-done, win.

import {
  BOTTOM_Y, CANVAS_H, CANVAS_W, DIFFS_PER_SCENE, HUD_H, PANEL_H,
  PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_W, PANEL_Y, SCENES,
} from './config.js';
import { allDiffs, drawScene } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SCENE_DONE = 'sceneDone';
export const SCREEN_WIN = 'won';

const INK = '#f2e9d8';
const MUTED = '#b8a888';
const GOLD = '#f2c14e';
const PANEL_BG = '#14101c';

function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function goldRing(ctx, x, y, r, pulse) {
  // Slim ring that leaves the difference visible inside it, with a
  // small filled badge on the ring edge at 2 o'clock instead of a
  // centre tick (the tick used to cover the difference itself).
  const rr2 = r * 0.85;
  ctx.save();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(242,193,78,0.9)';
  ctx.shadowBlur = 7;
  ctx.beginPath();
  ctx.arc(x, y, rr2 + (pulse ? Math.sin(pulse * 6) * 2 : 0), 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  const bx = x + Math.cos(-Math.PI / 4) * rr2;
  const by = y + Math.sin(-Math.PI / 4) * rr2;
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(bx, by, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a5a10';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 3.5, by);
  ctx.lineTo(bx - 1, by + 2.5);
  ctx.lineTo(bx + 4, by - 2.5);
  ctx.stroke();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    g.addColorStop(0, '#191423');
    g.addColorStop(1, '#0e0b14');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  function drawHud(view, screen) {
    const s = view.state;
    const scene = SCENES[s.sceneIndex];
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 0, CANVAS_W, HUD_H);
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 30px "Noto Serif CJK SC", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏮 Lantern Row · 灯笼巷', 28, 30);
    ctx.fillStyle = MUTED;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Spot the difference — seven in every scene', 28, 62);
    // Scene name + difficulty, centred.
    ctx.fillStyle = INK;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Scene ${s.sceneIndex + 1} · ${scene.difficulty} — ${scene.name} · ${scene.chinese}`, CANVAS_W / 2, 28);
    if (screen === SCREEN_PLAY || screen === SCREEN_SCENE_DONE) {
      ctx.fillStyle = s.found.size === DIFFS_PER_SCENE ? '#8fd07a' : GOLD;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText(
        s.found.size === DIFFS_PER_SCENE ? 'Scene complete!' : `${s.found.size} / ${DIFFS_PER_SCENE} found · ${DIFFS_PER_SCENE - s.found.size} remaining`,
        CANVAS_W / 2, 60,
      );
    }
    // Timer, accuracy, hints — right side.
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`⏱ ${fmtTime(s.totalTimeMs)}`, CANVAS_W - 28, 28);
    ctx.fillStyle = MUTED;
    ctx.font = '16px Georgia, serif';
    ctx.fillText(`Accuracy ${view.accuracy}%   ·   Hints ${s.hintsLeft} (H)`, CANVAS_W - 28, 60);
    ctx.textAlign = 'left';
  }

  function drawBottomBar(view, screen) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, BOTTOM_Y, CANVAS_W, CANVAS_H - BOTTOM_Y);
    const s = view.state;
    const scene = SCENES[s.sceneIndex];
    // Found dots: seven, gold when found.
    ctx.fillStyle = MUTED;
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Found:', 32, BOTTOM_Y + 28);
    for (let i = 0; i < DIFFS_PER_SCENE; i += 1) {
      const x = 104 + i * 30;
      const y = BOTTOM_Y + 28;
      ctx.fillStyle = s.found.has(i) ? GOLD : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();
      if (s.found.has(i)) {
        ctx.strokeStyle = '#7a5a10';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 4, y);
        ctx.lineTo(x - 1, y + 3);
        ctx.lineTo(x + 5, y - 3);
        ctx.stroke();
      }
    }
    // Last found difference's name.
    const last = s.foundOrder.length > 0 ? scene.diffs[s.foundOrder[s.foundOrder.length - 1]] : null;
    ctx.fillStyle = last ? GOLD : MUTED;
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText(
      last ? `✓ ${last.name} — ${last.blurb}` : 'Click a difference on either picture to mark it.',
      330, BOTTOM_Y + 28,
    );
    ctx.textAlign = 'right';
    ctx.fillStyle = MUTED;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('H hint · R restart scene · M mute', CANVAS_W - 28, BOTTOM_Y + 28);
    ctx.textAlign = 'left';
  }

  function drawPanel(x0, sceneIndex, applied, view, now) {
    const s = view.state;
    const scene = SCENES[sceneIndex];
    ctx.save();
    ctx.translate(x0, PANEL_Y);
    ctx.fillStyle = PANEL_BG;
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    drawScene(ctx, sceneIndex, applied);
    // Gold rings on the found differences (both panels).
    for (const i of s.found) {
      const d = scene.diffs[i];
      goldRing(ctx, d.x, d.y, d.r, 0);
    }
    // Hint pulse: a wide (~70 px) ring offset from the difference,
    // so it narrows the search without naming the spot.
    if (s.hint !== null) {
      const d = scene.diffs[s.hint.diffIndex];
      const remain = (s.hint.until - s.sceneTimeMs) / 2500;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, remain)) * (0.55 + 0.45 * Math.sin(now * 8));
      ctx.strokeStyle = '#8fd0ff';
      ctx.lineWidth = 4;
      ctx.shadowColor = 'rgba(143,208,255,0.9)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(d.x + (s.hint.ox ?? 0), d.y + (s.hint.oy ?? 0), 70 + Math.sin(now * 8) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // Miss: a fading red X where the click landed.
    if (s.lastMiss !== null) {
      const age = s.sceneTimeMs - s.lastMiss.at;
      if (age < 700) {
        ctx.save();
        ctx.globalAlpha = 1 - age / 700;
        ctx.strokeStyle = '#e2544a';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        const mx = s.lastMiss.x;
        const my = s.lastMiss.y;
        ctx.beginPath();
        ctx.moveTo(mx - 10, my - 10); ctx.lineTo(mx + 10, my + 10);
        ctx.moveTo(mx + 10, my - 10); ctx.lineTo(mx - 10, my + 10);
        ctx.stroke();
        ctx.restore();
      }
    }
    // Panel frame + label.
    ctx.strokeStyle = 'rgba(242,233,216,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, PANEL_W - 2, PANEL_H - 2);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(8, 8, 34, 26);
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(x0 === PANEL_LEFT_X ? 'A' : 'B', 25, 22);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  function drawDivider() {
    ctx.strokeStyle = 'rgba(242,193,78,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CANVAS_W / 2, PANEL_Y + 8);
    ctx.lineTo(CANVAS_W / 2, PANEL_Y + PANEL_H - 8);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('7 differences', CANVAS_W / 2, PANEL_Y + PANEL_H / 2);
    ctx.textAlign = 'left';
  }

  function drawTitle(view, now) {
    // Scene 1 behind the banner, undimmed at the edges.
    drawPanel(PANEL_LEFT_X, 0, new Set(), { state: { ...view.state, found: new Set(), foundOrder: [], hint: null, lastMiss: null } }, now);
    drawPanel(PANEL_RIGHT_X, 0, allDiffs(0), { state: { ...view.state, found: new Set(), foundOrder: [], hint: null, lastMiss: null } }, now);
    drawDivider();
    ctx.fillStyle = 'rgba(10,8,16,0.62)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    // Banner.
    ctx.fillStyle = 'rgba(20,14,28,0.92)';
    rr(ctx, 290, 190, 700, 330, 16);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.strokeRect(290, 190, 700, 330);
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 54px "Noto Serif CJK SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏮 Lantern Row', CANVAS_W / 2, 268);
    ctx.fillStyle = INK;
    ctx.font = '26px Georgia, serif';
    ctx.fillText('灯笼巷 · Spot the Difference', CANVAS_W / 2, 316);
    ctx.fillStyle = MUTED;
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Three hand-drawn scenes · seven differences in each', CANVAS_W / 2, 356);
    ctx.fillText('Click a difference on either picture — it marks on both.', CANVAS_W / 2, 386);
    ctx.fillStyle = INK;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('Click or press Space to start', CANVAS_W / 2, 440);
    ctx.fillStyle = MUTED;
    ctx.font = '16px Georgia, serif';
    ctx.fillText('H hint (3 per scene) · R restart scene · M mute', CANVAS_W / 2, 474);
    if (view.state.bestTimeMs !== null) {
      ctx.fillStyle = GOLD;
      ctx.font = '17px Georgia, serif';
      ctx.fillText(`Best full game: ${fmtTime(view.state.bestTimeMs)}`, CANVAS_W / 2, 500);
    }
    ctx.textAlign = 'left';
  }

  function drawSceneDone(view) {
    const s = view.state;
    const scene = SCENES[s.sceneIndex];
    ctx.fillStyle = 'rgba(10,8,16,0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = 'rgba(20,14,28,0.94)';
    rr(ctx, 340, 250, 600, 240, 16);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.strokeRect(340, 250, 600, 240);
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${scene.name} — all 7 found!`, CANVAS_W / 2, 318);
    ctx.fillStyle = INK;
    ctx.font = '22px Georgia, serif';
    ctx.fillText(`Scene time ${fmtTime(s.sceneTimeMs)} · Accuracy ${view.accuracy}%`, CANVAS_W / 2, 368);
    ctx.fillStyle = MUTED;
    ctx.font = '18px Georgia, serif';
    const next = SCENES[s.sceneIndex + 1];
    ctx.fillText(next ? `Next: ${next.name} · ${next.chinese}` : '', CANVAS_W / 2, 404);
    ctx.fillStyle = INK;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('Click or press Space to continue', CANVAS_W / 2, 448);
    ctx.textAlign = 'left';
  }

  function drawWin(view, hideBest) {
    const s = view.state;
    // Light dimming and a slimmer card, so the finished scene and its
    // gold rings stay visible around the card.
    ctx.fillStyle = 'rgba(10,8,16,0.35)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    const cardH = hideBest ? 340 : 368;
    ctx.fillStyle = 'rgba(20,14,28,0.94)';
    rr(ctx, 320, 180, 640, cardH, 16);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.strokeRect(320, 180, 640, cardH);
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 46px "Noto Serif CJK SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏮 All 21 found!', CANVAS_W / 2, 248);
    ctx.fillStyle = INK;
    ctx.font = '24px Georgia, serif';
    ctx.fillText('You walked every lantern-lit street to its end.', CANVAS_W / 2, 292);
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('21 / 21 DIFFERENCES FOUND', CANVAS_W / 2, 326);
    // One completion mark per scene, with its time.
    ctx.font = '18px Georgia, serif';
    for (let i = 0; i < 3; i += 1) {
      const y = 356 + i * 24;
      const line = `${SCENES[i].name} · ${SCENES[i].chinese} · ${fmtTime(s.sceneTimesMs[i] ?? 0)}`;
      const w = ctx.measureText(line).width;
      ctx.fillStyle = '#8fd07a';
      ctx.fillText('✓', CANVAS_W / 2 - w / 2 - 16, y);
      ctx.fillStyle = INK;
      ctx.fillText(line, CANVAS_W / 2, y);
    }
    ctx.fillStyle = MUTED;
    ctx.font = '20px Georgia, serif';
    ctx.fillText(`Total time  ${fmtTime(s.totalTimeMs)}`, CANVAS_W / 2, 440);
    ctx.fillText(`Accuracy  ${view.accuracy}%  (${s.hits} hits · ${s.misses} misses)`, CANVAS_W / 2, 468);
    let y = 496;
    if (!hideBest) {
      ctx.fillStyle = GOLD;
      ctx.font = '19px Georgia, serif';
      ctx.fillText(`Best full game: ${fmtTime(s.bestTimeMs ?? s.totalTimeMs)}`, CANVAS_W / 2, y);
      y += 28;
    }
    ctx.fillStyle = INK;
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('Click or press Space to play again', CANVAS_W / 2, y);
    ctx.textAlign = 'left';
  }

  function draw(view, screen, opts, now) {
    drawBackground();
    if (screen === SCREEN_TITLE) {
      drawTitle(view, now);
      return;
    }
    drawHud(view, screen);
    drawPanel(PANEL_LEFT_X, view.state.sceneIndex, new Set(), view, now);
    drawPanel(PANEL_RIGHT_X, view.state.sceneIndex, allDiffs(view.state.sceneIndex), view, now);
    drawDivider();
    drawBottomBar(view, screen);
    if (screen === SCREEN_SCENE_DONE) drawSceneDone(view);
    else if (screen === SCREEN_WIN) drawWin(view, opts.hideBest);
    if (opts.muted) {
      ctx.fillStyle = MUTED;
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('🔇 muted', CANVAS_W - 28, BOTTOM_Y + 28);
      ctx.textAlign = 'left';
    }
  }

  return { draw };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
