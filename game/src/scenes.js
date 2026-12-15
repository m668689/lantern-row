// Lantern Row — the three scenes, drawn with canvas 2D only.
// drawScene(ctx, sceneIndex, applied) paints one panel (560x640).
// `applied` is a Set of diff indices to plant: the left panel always
// gets an empty set, the right panel gets all seven. Every difference
// is a semantic object change, never a pixel tweak.

import { SCENES } from './config.js';

function has(applied, sceneIndex, id) {
  const diffs = SCENES[sceneIndex].diffs;
  for (let i = 0; i < diffs.length; i += 1) {
    if (diffs[i].id === id) return applied.has(i);
  }
  return false;
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

// A paper lantern: glowing body with ribs, top and bottom caps, tassel.
function paperLantern(ctx, x, y, w, h, colour, glow) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, w);
    g.addColorStop(0, 'rgba(255,190,90,0.55)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    circle(ctx, x, y, w);
  }
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,20,10,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, (w / 2) * Math.abs(Math.cos(i * 0.45)), h / 2, 0, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#c8932a';
  ctx.fillRect(x - 7, y - h / 2 - 4, 14, 5);
  ctx.fillRect(x - 7, y + h / 2 - 1, 14, 5);
  ctx.strokeStyle = '#c8932a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h / 2 + 4);
  ctx.lineTo(x, y + h / 2 + 14);
  ctx.stroke();
}

// A sitting cat: body, head, ears, tail up (curve) or down (along ground).
function sittingCat(ctx, x, y, scale, colour, tailUp) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = colour;
  ellipse(ctx, 0, 0, 26, 20); // body
  circle(ctx, 12, -22, 14); // head
  ctx.beginPath(); // ears
  ctx.moveTo(2, -30); ctx.lineTo(6, -42); ctx.lineTo(12, -32);
  ctx.moveTo(14, -33); ctx.lineTo(20, -43); ctx.lineTo(24, -31);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0'; // muzzle
  ellipse(ctx, 16, -18, 6, 4);
  ctx.fillStyle = '#2b2b2b'; // eyes
  circle(ctx, 8, -24, 1.8);
  circle(ctx, 16, -24, 1.8);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (tailUp) {
    ctx.moveTo(-24, 8);
    ctx.quadraticCurveTo(-40, -6, -34, -26);
  } else {
    ctx.moveTo(-24, 10);
    ctx.quadraticCurveTo(-38, 16, -48, 12);
  }
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- scene 1
function drawLanternRow(ctx, applied) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#1b2340');
  sky.addColorStop(0.6, '#5a3a5e');
  sky.addColorStop(1, '#e8875a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 560, 330);
  // Stars.
  ctx.fillStyle = 'rgba(255,240,200,0.9)';
  const stars = [[40, 30], [120, 55], [210, 22], [330, 42], [430, 26], [500, 60], [80, 95], [270, 70], [470, 100]];
  for (const [sx, sy] of stars) circle(ctx, sx, sy, 1.6);
  // Distant rooftops.
  ctx.fillStyle = '#232a44';
  ctx.beginPath();
  ctx.moveTo(0, 300); ctx.lineTo(90, 258); ctx.lineTo(180, 300); ctx.lineTo(300, 262);
  ctx.lineTo(420, 300); ctx.lineTo(500, 266); ctx.lineTo(560, 300); ctx.lineTo(560, 330);
  ctx.lineTo(0, 330); ctx.closePath(); ctx.fill();
  // Left shop building + right building.
  ctx.fillStyle = '#5a3d2b';
  ctx.fillRect(0, 300, 250, 180);
  ctx.fillStyle = '#3d3247';
  ctx.fillRect(380, 300, 180, 180);
  ctx.fillStyle = '#2e2536';
  ctx.fillRect(250, 300, 130, 180);
  // Shop awning (striped).
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#c0392b' : '#f2e3c9';
    ctx.fillRect(10 + i * 34, 330, 34, 26);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(10, 352, 238, 6);
  // Shop door on the left building, and a hanging noodle-shop sign on
  // the middle building — scenery, identical in both panels.
  ctx.fillStyle = '#4a2c12';
  ctx.fillRect(178, 378, 56, 102);
  ctx.fillStyle = '#6b4225';
  ctx.fillRect(184, 384, 44, 96);
  ctx.fillStyle = '#c8932a';
  circle(ctx, 222, 434, 3);
  ctx.fillStyle = '#7a4a21';
  rr(ctx, 296, 330, 26, 60, 4);
  ctx.strokeStyle = '#4a2c12';
  ctx.lineWidth = 2;
  ctx.strokeRect(296, 330, 26, 60);
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 20px "Noto Serif CJK SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('面', 309, 360);
  // Shop sign: a hanging board, 酒 or 洒 (one component apart).
  ctx.fillStyle = '#7a4a21';
  rr(ctx, 118, 178, 46, 66, 5);
  ctx.strokeStyle = '#4a2c12';
  ctx.lineWidth = 2;
  ctx.strokeRect(118, 178, 46, 66);
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 34px "Noto Serif CJK SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(has(applied, 0, 'sign-character') ? '洒' : '酒', 141, 212);
  // Warm window, lit in BOTH panels (the halo is scenery, not the
  // difference); the difference is the poster beside it: a fish in A,
  // a flower in B.
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(408, 204, 68, 72);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(414, 210, 56, 60);
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(439, 210, 4, 60);
  ctx.fillRect(414, 237, 56, 4);
  {
    const g = ctx.createRadialGradient(442, 240, 6, 442, 240, 90);
    g.addColorStop(0, 'rgba(255,210,122,0.5)');
    g.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = g;
    circle(ctx, 442, 240, 90);
  }
  // Poster on the wall beside the window.
  ctx.fillStyle = '#f7ead0';
  rr(ctx, 496, 206, 44, 62, 4);
  ctx.strokeStyle = '#4a2c12';
  ctx.lineWidth = 2;
  ctx.strokeRect(496, 206, 44, 62);
  if (!has(applied, 0, 'window-poster')) {
    // A little red fish.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(518, 237, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(528, 237); ctx.lineTo(536, 232); ctx.lineTo(536, 242);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    circle(ctx, 510, 235, 1.4);
  } else {
    // A little pink flower.
    ctx.fillStyle = '#e89bb0';
    for (let p = 0; p < 5; p += 1) {
      const a = -Math.PI / 2 + (p - 2) * 0.55;
      ctx.beginPath();
      ctx.ellipse(518 + Math.cos(a) * 7, 237 + Math.sin(a) * 7, 5, 8, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2d06e';
    circle(ctx, 518, 237, 3.5);
  }
  // Koi-flag banner on the right building.
  ctx.fillStyle = '#4a2c12';
  ctx.fillRect(518, 60, 4, 140);
  ctx.fillStyle = '#e8e0c8';
  rr(ctx, 494, 118, 52, 44, 4);
  const fishCount = has(applied, 0, 'koi-flag-fish') ? 2 : 3;
  for (let i = 0; i < fishCount; i += 1) {
    const fy = 128 + i * 13;
    // All fish the same red-orange, so the count change hides in a crowd.
    ctx.fillStyle = '#e2725b';
    ctx.beginPath();
    ctx.ellipse(516, fy, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(526, fy); ctx.lineTo(534, fy - 4); ctx.lineTo(534, fy + 4);
    ctx.closePath(); ctx.fill();
  }
  // Lantern string across the street.
  const ts = [0.06, 0.2, 0.34, 0.54, 0.68, 0.82, 0.94];
  ctx.strokeStyle = '#1c1626';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 50);
  ctx.quadraticCurveTo(280, 110, 540, 70);
  ctx.stroke();
  ts.forEach((t, i) => {
    const x = 20 + t * 520;
    const y = 50 + t * 20 + 28 * Math.sin(Math.PI * t);
    ctx.strokeStyle = '#1c1626';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 12);
    ctx.stroke();
    const isDiff = i === 3;
    // A near-red orange among red lanterns: a subtle hue shift, not teal.
    const colour = isDiff && has(applied, 0, 'lantern-colour') ? '#e07840' : '#d94f3d';
    paperLantern(ctx, x, y + 26, 34, 42, colour, true);
  });
  // Street.
  const street = ctx.createLinearGradient(0, 470, 0, 640);
  street.addColorStop(0, '#4a4038');
  street.addColorStop(1, '#2e2822');
  ctx.fillStyle = street;
  ctx.fillRect(0, 470, 560, 170);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 7; c += 1) ellipse(ctx, 40 + c * 78 + (r % 2) * 30, 500 + r * 36, 26, 8);
  }
  // Darker grout flecks between the cobbles.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 6; c += 1) ellipse(ctx, 78 + c * 78 + (r % 2) * 30, 518 + r * 36, 14, 4);
  }
  // Stone lantern, flame on or off.
  ctx.fillStyle = '#6f6a60';
  ctx.fillRect(282, 560, 36, 14);
  ctx.fillRect(292, 520, 16, 40);
  ctx.fillRect(278, 500, 44, 22);
  ctx.fillStyle = '#8a8478';
  ctx.beginPath();
  ctx.moveTo(272, 500); ctx.lineTo(300, 472); ctx.lineTo(328, 500);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a352e';
  ctx.fillRect(292, 506, 16, 12);
  // Warm halo in BOTH panels; only the flame itself differs.
  {
    const g = ctx.createRadialGradient(300, 512, 2, 300, 512, 34);
    g.addColorStop(0, 'rgba(255,190,90,0.85)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    circle(ctx, 300, 512, 34);
  }
  if (!has(applied, 0, 'stone-lantern-flame')) {
    ctx.fillStyle = '#ffcf6e';
    ctx.beginPath();
    ctx.moveTo(300, 502); ctx.quadraticCurveTo(308, 512, 300, 518);
    ctx.quadraticCurveTo(292, 512, 300, 502);
    ctx.fill();
  }
  // Crate + cat.
  ctx.fillStyle = '#7a5a33';
  ctx.fillRect(66, 540, 84, 44);
  ctx.strokeStyle = '#5a3d20';
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 540, 84, 44);
  ctx.beginPath();
  ctx.moveTo(66, 562); ctx.lineTo(150, 562);
  ctx.moveTo(108, 540); ctx.lineTo(108, 584);
  ctx.stroke();
  sittingCat(ctx, 108, 528, 1, '#3a3a44', !has(applied, 0, 'cat-tail'));
  // Bicycle, basket or none.
  ctx.fillStyle = '#2b2b2b';
  circle(ctx, 428, 556, 22);
  circle(ctx, 500, 556, 22);
  ctx.strokeStyle = '#c8c8d0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(428, 556, 22, 0, Math.PI * 2);
  ctx.arc(500, 556, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(428, 556); ctx.lineTo(462, 512); ctx.lineTo(500, 556);
  ctx.moveTo(462, 512); ctx.lineTo(470, 556); ctx.lineTo(428, 556);
  ctx.moveTo(462, 512); ctx.lineTo(488, 496); ctx.lineTo(500, 556);
  ctx.moveTo(488, 496); ctx.lineTo(516, 496);
  ctx.stroke();
  ctx.fillStyle = '#c8c8d0';
  circle(ctx, 516, 496, 4);
  // The basket is on the bicycle in both panels; in B it carries a parcel.
  ctx.fillStyle = '#a8763e';
  ctx.beginPath();
  ctx.moveTo(492, 498); ctx.lineTo(522, 498); ctx.lineTo(518, 524); ctx.lineTo(496, 524);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a5a2a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(496 + i * 8, 500); ctx.lineTo(498 + i * 8, 522);
    ctx.stroke();
  }
  if (has(applied, 0, 'bicycle-basket')) {
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(500, 486, 16, 12);
    ctx.fillStyle = '#e8a13c';
    ctx.fillRect(500, 486, 16, 3);
  }
  // Warm puddle of light under the lantern string.
  const glow = ctx.createRadialGradient(280, 560, 10, 280, 560, 150);
  glow.addColorStop(0, 'rgba(255,170,80,0.12)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(130, 470, 300, 170);
}

// ---------------------------------------------------------------- scene 2
function drawKoi(ctx, x, y, angle, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#e2725b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath();
  ctx.ellipse(-6, -3, 8, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2725b';
  ctx.beginPath();
  ctx.moveTo(-18, 0); ctx.lineTo(-30, -8); ctx.lineTo(-30, 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  circle(ctx, 12, -3, 1.6);
  ctx.restore();
}

function drawGardenPond(ctx, applied) {
  // Morning sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#cfe8d8');
  sky.addColorStop(1, '#f2e9c9');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 560, 320);
  // Soft clouds — scenery, identical in both panels.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, cw] of [[150, 60, 46], [330, 44, 58], [470, 80, 40]]) {
    ellipse(ctx, cx, cy, cw, cw * 0.32);
    ellipse(ctx, cx - cw * 0.45, cy + 6, cw * 0.55, cw * 0.26);
    ellipse(ctx, cx + cw * 0.45, cy + 6, cw * 0.55, cw * 0.26);
  }
  // Distant hills.
  ctx.fillStyle = '#9db89a';
  ctx.beginPath();
  ctx.moveTo(0, 300); ctx.quadraticCurveTo(140, 230, 300, 292);
  ctx.quadraticCurveTo(440, 240, 560, 296); ctx.lineTo(560, 320); ctx.lineTo(0, 320);
  ctx.closePath(); ctx.fill();
  // Willow, left: trunk + drooping branches.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(46, 400); ctx.quadraticCurveTo(52, 260, 66, 130);
  ctx.quadraticCurveTo(70, 110, 78, 128); ctx.quadraticCurveTo(84, 260, 92, 400);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7fae62';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i += 1) {
    const bx = 44 + i * 7;
    ctx.beginPath();
    ctx.moveTo(bx, 128 + (i % 3) * 8);
    ctx.quadraticCurveTo(bx - 8, 200, bx + (i % 2 === 0 ? -14 : 6), 296 - (i % 4) * 12);
    ctx.stroke();
  }
  // Bird on the willow, or flown away.
  if (!has(applied, 1, 'willow-bird')) {
    ctx.fillStyle = '#3f6fb5';
    ellipse(ctx, 92, 148, 12, 8);
    circle(ctx, 102, 142, 5);
    ctx.beginPath();
    ctx.moveTo(104, 142); ctx.lineTo(110, 144); ctx.lineTo(104, 146);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(82, 148); ctx.lineTo(70, 142); ctx.lineTo(72, 152);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    circle(ctx, 104, 141, 1.4);
  }
  // Dragonfly, or gone — filled with colour now, not a white wireframe.
  if (!has(applied, 1, 'dragonfly')) {
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.ellipse(408, 172, 14, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(408, 184, 14, 4, 0.5, 0, Math.PI * 2);
    ctx.ellipse(432, 172, 14, 4, 0.5, 0, Math.PI * 2);
    ctx.ellipse(432, 184, 14, 4, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#2f8f7a';
    ctx.beginPath();
    ctx.ellipse(420, 178, 4, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c4a44';
    circle(ctx, 420, 160, 4);
  }
  // Pond.
  const pond = ctx.createLinearGradient(0, 300, 0, 640);
  pond.addColorStop(0, '#5fa8a0');
  pond.addColorStop(1, '#2f6f6a');
  ctx.fillStyle = pond;
  ctx.fillRect(0, 300, 560, 340);
  // Ripples.
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (const [rx, ry, rw] of [[120, 340, 40], [380, 360, 55], [250, 600, 60], [470, 560, 45], [90, 520, 35]]) {
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw, rw * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Arched bridge: deck planks inside the band, plus a top rail and
  // posts following the arch.
  const archTop = (t) => {
    const u = 1 - t;
    return u * u * 360 + 2 * u * t * 232 + t * t * 360;
  };
  const railY = (t) => {
    const u = 1 - t;
    return u * u * 342 + 2 * u * t * 214 + t * t * 342;
  };
  ctx.fillStyle = '#a8763e';
  ctx.beginPath();
  ctx.moveTo(170, 360); ctx.quadraticCurveTo(280, 232, 390, 360);
  ctx.lineTo(390, 380); ctx.quadraticCurveTo(280, 262, 170, 380);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a5a2a';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const x = 170 + t * 220;
    ctx.beginPath();
    ctx.moveTo(x, archTop(t) + 2);
    ctx.lineTo(x, archTop(t) + 16);
    ctx.stroke();
  }
  // Rail: the same arch lifted 18 px, with posts down to the deck.
  ctx.strokeStyle = '#8a5f2c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(170, 342); ctx.quadraticCurveTo(280, 214, 390, 342);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const x = 170 + t * 220;
    ctx.beginPath();
    ctx.moveTo(x, railY(t));
    ctx.lineTo(x, archTop(t) - 4);
    ctx.stroke();
  }
  // Bridge lantern, or missing.
  if (!has(applied, 1, 'bridge-lantern')) {
    paperLantern(ctx, 280, 258, 30, 38, '#d94f3d', true);
  }
  // Lily pads.
  ctx.fillStyle = '#4e9e5f';
  for (const [px, py, pr] of [[150, 420, 34], [250, 470, 26], [440, 470, 30], [110, 560, 28], [330, 580, 24]]) {
    ctx.beginPath();
    ctx.ellipse(px, py, pr, pr * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.moveTo(px, py); ctx.lineTo(px + pr, py - pr * 0.4); ctx.lineTo(px + pr, py + pr * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4e9e5f';
  }
  // Frog on its pad: front view in A, turned into profile in B —
  // same pad, same spot, a pose change instead of a disappearance.
  if (has(applied, 1, 'frog')) {
    // Profile: body, head to the right, one hind leg stretched back.
    ctx.fillStyle = '#5da24a';
    ellipse(ctx, 150, 414, 14, 10);
    circle(ctx, 162, 406, 7);
    ctx.fillStyle = '#2b2b2b';
    circle(ctx, 164, 404, 2.4);
    ctx.strokeStyle = '#3f7a30';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(138, 418); ctx.lineTo(126, 428);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(158, 420); ctx.lineTo(166, 428);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#5da24a';
    ellipse(ctx, 150, 414, 14, 10);
    circle(ctx, 142, 404, 7);
    circle(ctx, 158, 404, 7);
    ctx.fillStyle = '#2b2b2b';
    circle(ctx, 142, 402, 2.4);
    circle(ctx, 158, 402, 2.4);
    ctx.strokeStyle = '#3f7a30';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(150, 410, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Lotus cluster: three blooms in both panels; in B the top bloom
  // opens white, not pink.
  const bloomPos = [[452, 372], [484, 388], [468, 356]];
  for (let i = 0; i < 3; i += 1) {
    const [bx, by] = bloomPos[i];
    ctx.fillStyle = (i === 2 && has(applied, 1, 'lotus-colour')) ? '#f2f2f2' : '#e89bb0';
    for (let p = 0; p < 5; p += 1) {
      const a = -Math.PI / 2 + (p - 2) * 0.5;
      ctx.beginPath();
      ctx.ellipse(bx + Math.cos(a) * 9, by + Math.sin(a) * 9, 7, 12, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2d06e';
    circle(ctx, bx, by, 5);
  }
  // Koi: the middle one swims the other way in B.
  drawKoi(ctx, 300, 520, 0.3, 1);
  drawKoi(ctx, 400, 545, -0.2, 0.9);
  drawKoi(ctx, 350, 482, has(applied, 1, 'koi-direction') ? Math.PI - 0.5 : -0.5, 1);
  // Stepping stones: four in both panels; in B the second is round,
  // not oval.
  ctx.fillStyle = '#8a8478';
  const stones = [[160, 562], [200, 562], [240, 562], [280, 562]];
  for (let i = 0; i < stones.length; i += 1) {
    const [sx, sy] = stones[i];
    if (i === 1 && has(applied, 1, 'stepping-stones')) circle(ctx, sx, sy, 12);
    else ellipse(ctx, sx, sy, 22, 10);
  }
  // Reeds, right edge.
  ctx.strokeStyle = '#3f7a4a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const rx = 520 + i * 8;
    ctx.beginPath();
    ctx.moveTo(rx, 640);
    ctx.quadraticCurveTo(rx + 4, 560, rx - 6, 500 + (i % 3) * 14);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- scene 3
function drawStudyDesk(ctx, applied) {
  // Wall: warm paper/plaster, with faint plaster mottling and a shelf.
  ctx.fillStyle = '#efe2c2';
  ctx.fillRect(0, 0, 560, 400);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (const [bx, by, br] of [[80, 90, 46], [250, 60, 60], [330, 150, 38], [60, 300, 52], [330, 320, 44]]) {
    ellipse(ctx, bx, by, br, br * 0.6);
  }
  ctx.fillStyle = 'rgba(120,90,40,0.06)';
  for (const [bx, by, br] of [[160, 160, 52], [300, 90, 40], [120, 330, 44]]) {
    ellipse(ctx, bx, by, br, br * 0.6);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  ctx.fillRect(0, 392, 560, 8);
  // Shelf on the wall with a small vase and a pair of books — scenery,
  // identical in both panels.
  ctx.fillStyle = '#7a5a33';
  ctx.fillRect(40, 210, 300, 10);
  ctx.fillStyle = '#5a3d2b';
  ctx.fillRect(40, 220, 300, 3);
  ctx.fillStyle = '#b56a3a';
  ctx.beginPath();
  ctx.moveTo(72, 210); ctx.lineTo(88, 210); ctx.lineTo(84, 186); ctx.lineTo(76, 186);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3f7a4a';
  ellipse(ctx, 80, 184, 8, 5);
  ctx.fillStyle = '#2f5d8f';
  rr(ctx, 258, 192, 52, 18, 2);
  ctx.fillStyle = '#7a3b2e';
  rr(ctx, 262, 176, 44, 16, 2);
  // Window with the night sky and the moon.
  ctx.fillStyle = '#7a5a33';
  ctx.fillRect(392, 52, 136, 140);
  ctx.fillStyle = '#1c2440';
  ctx.fillRect(400, 60, 120, 124);
  ctx.fillStyle = '#f2e9c9';
  for (const [sx, sy] of [[414, 76], [492, 84], [430, 160], [506, 150]]) circle(ctx, sx, sy, 1.5);
  const crescent = has(applied, 2, 'moon');
  ctx.fillStyle = '#f7ead0';
  circle(ctx, 452, 118, 26);
  if (crescent) {
    // Only a hair past full: a small bite off the upper-right edge.
    ctx.fillStyle = '#1c2440';
    circle(ctx, 476, 112, 15);
  }
  ctx.fillStyle = '#7a5a33';
  ctx.fillRect(456, 60, 6, 124);
  ctx.fillRect(400, 118, 120, 6);
  // Desk surface.
  const desk = ctx.createLinearGradient(0, 400, 0, 640);
  desk.addColorStop(0, '#8a5a33');
  desk.addColorStop(1, '#6b4225');
  ctx.fillStyle = desk;
  ctx.fillRect(0, 400, 560, 240);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 1.5;
  for (const gy of [450, 510, 570, 620]) {
    ctx.beginPath();
    ctx.moveTo(0, gy); ctx.lineTo(560, gy);
    ctx.stroke();
  }
  // Desk lamp: visible base, stem and shade; the light cone shines in
  // BOTH panels — the difference is the shade's colour.
  ctx.fillStyle = '#3f5a3a';
  ctx.beginPath();
  ctx.ellipse(92, 392, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(88, 300, 8, 92);
  ctx.fillStyle = has(applied, 2, 'lamp-shade') ? '#b56a3a' : '#3f5a3a';
  ctx.beginPath();
  ctx.moveTo(66, 302); ctx.lineTo(118, 302); ctx.lineTo(106, 264); ctx.lineTo(78, 264);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(242,193,78,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(66, 302); ctx.lineTo(118, 302);
  ctx.stroke();
  {
    const g = ctx.createLinearGradient(92, 300, 92, 470);
    g.addColorStop(0, 'rgba(255,220,140,0.35)');
    g.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(72, 302); ctx.lineTo(112, 302); ctx.lineTo(180, 470); ctx.lineTo(20, 470);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffdf8e';
    ctx.beginPath();
    ctx.ellipse(92, 302, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Book stack: four books in both panels; in B the top book's spine
  // is teal, not gold.
  const bookCols = ['#7a3b2e', '#2f5d8f', '#3f6b2a', '#8f6b1f'];
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = (i === 3 && has(applied, 2, 'book-spine')) ? '#2f8f7a' : bookCols[i];
    rr(ctx, 104, 500 - i * 20 - 18, 76, 18, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(108, 500 - i * 20 - 15, 68, 3);
  }
  // Brush holder + brush: upright in A, leaning sideways in B —
  // the stem stays near the same spot either way.
  ctx.fillStyle = '#5a3d2b';
  rr(ctx, 196, 380, 34, 46, 4);
  ctx.fillStyle = '#7a5a33';
  ctx.fillRect(200, 384, 26, 4);
  ctx.save();
  ctx.translate(213, 382);
  if (has(applied, 2, 'brush')) ctx.rotate(-0.5);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, -46);
  ctx.stroke();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.moveTo(0, -46); ctx.lineTo(-6, -64); ctx.lineTo(6, -64);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // Papers + the cat asleep (or awake) on them.
  ctx.fillStyle = '#f7f2e4';
  ctx.save();
  ctx.translate(280, 540);
  ctx.rotate(-0.06);
  ctx.fillRect(-70, -34, 140, 68);
  ctx.restore();
  ctx.fillStyle = '#f7f2e4';
  ctx.save();
  ctx.translate(292, 556);
  ctx.rotate(0.08);
  ctx.fillRect(-60, -26, 120, 52);
  ctx.restore();
  ctx.strokeStyle = 'rgba(60,60,60,0.5)';
  ctx.lineWidth = 1.5;
  for (const ly of [528, 540, 552]) {
    ctx.beginPath();
    ctx.moveTo(222, ly); ctx.lineTo(300, ly);
    ctx.stroke();
  }
  // Cat, curled on the papers.
  ctx.fillStyle = '#c8a06a';
  ellipse(ctx, 280, 546, 42, 20);
  circle(ctx, 312, 528, 16);
  ctx.beginPath();
  ctx.moveTo(300, 516); ctx.lineTo(304, 504); ctx.lineTo(310, 516);
  ctx.moveTo(314, 514); ctx.lineTo(320, 504); ctx.lineTo(324, 516);
  ctx.fill();
  ctx.strokeStyle = '#c8a06a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(242, 556);
  ctx.quadraticCurveTo(222, 566, 232, 574);
  ctx.stroke();
  const awake = has(applied, 2, 'cat-eyes');
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 2;
  if (awake) {
    ctx.fillStyle = '#2b7a4a';
    circle(ctx, 306, 528, 3);
    circle(ctx, 318, 528, 3);
    ctx.fillStyle = '#2b2b2b';
    circle(ctx, 306, 528, 1.4);
    circle(ctx, 318, 528, 1.4);
  } else {
    ctx.beginPath();
    ctx.arc(306, 528, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(318, 528, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Teacup with steam: three trails in A, two in B.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(380, 452, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath();
  ctx.moveTo(356, 424); ctx.lineTo(404, 424); ctx.lineTo(398, 450); ctx.lineTo(362, 450);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a3b2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(404, 436, 8, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.ellipse(380, 424, 20, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  {
    const trails = has(applied, 2, 'steam') ? [[370, 0], [392, 2]] : [[370, 0], [382, 6], [392, 2]];
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const [sx, sway] of trails) {
      ctx.beginPath();
      ctx.moveTo(sx, 414);
      ctx.quadraticCurveTo(sx + 6, 398 - sway, sx - 2, 384);
      ctx.quadraticCurveTo(sx - 8, 372, sx + 2, 362);
      ctx.stroke();
    }
  }
  // Potted plant, flower or none.
  ctx.fillStyle = '#b56a3a';
  ctx.beginPath();
  ctx.moveTo(482, 442); ctx.lineTo(518, 442); ctx.lineTo(512, 478); ctx.lineTo(488, 478);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f7a4a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(500, 442); ctx.lineTo(500, 408);
  ctx.moveTo(500, 428); ctx.quadraticCurveTo(482, 420, 476, 404);
  ctx.moveTo(500, 424); ctx.quadraticCurveTo(518, 416, 524, 402);
  ctx.stroke();
  ctx.fillStyle = '#4e9e5f';
  ellipse(ctx, 476, 402, 8, 5);
  ellipse(ctx, 524, 400, 8, 5);
  if (!has(applied, 2, 'plant-flower')) {
    ctx.fillStyle = '#e89bb0';
    for (let p = 0; p < 5; p += 1) {
      const a = -Math.PI / 2 + (p - 2) * 0.55;
      ctx.beginPath();
      ctx.ellipse(500 + Math.cos(a) * 8, 398 + Math.sin(a) * 8, 6, 10, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2d06e';
    circle(ctx, 500, 398, 4);
  }
  // Ink stone + red seal, bottom right.
  ctx.fillStyle = '#2b2b2b';
  rr(ctx, 440, 540, 64, 26, 6);
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.ellipse(472, 548, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  rr(ctx, 520, 536, 22, 22, 3);
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 13px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('印', 531, 548);
}

/** Paint one panel of scene `sceneIndex`. `applied` is the Set of diff
 * indices planted in this panel (empty for the left panel). */
export function drawScene(ctx, sceneIndex, applied) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 560, 640);
  ctx.clip();
  if (sceneIndex === 0) drawLanternRow(ctx, applied);
  else if (sceneIndex === 1) drawGardenPond(ctx, applied);
  else drawStudyDesk(ctx, applied);
  ctx.restore();
}

/** The set of all diff indices for a scene (what the right panel gets). */
export function allDiffs(sceneIndex) {
  return new Set(SCENES[sceneIndex].diffs.map((_, i) => i));
}
