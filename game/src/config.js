// Lantern Row — layout, scenes and the planted differences.
// One canvas 1280x800: HUD on top, two 560x640 panels side by side,
// a hint bar at the bottom. Every difference is a named, semantic
// object-level change with a fixed hit point and radius in panel-local
// coordinates (560x640); the same point is valid on both panels.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const HUD_H = 84;
export const PANEL_W = 560;
export const PANEL_H = 640;
export const PANEL_Y = 92;
export const PANEL_LEFT_X = 32;
export const PANEL_RIGHT_X = 688;
export const BOTTOM_Y = 740;

export const DIFFS_PER_SCENE = 7;
export const HINTS_PER_SCENE = 3;

/** The three scenes. `diffs[i]` is planted in the right panel only;
 * the left panel always shows the base scene. */
export const SCENES = [
  {
    id: 'lantern-row',
    name: 'Lantern Row',
    chinese: '灯笼巷',
    difficulty: 'Easy',
    blurb: 'An evening street strung with paper lanterns.',
    diffs: [
      { id: 'lantern-colour', name: 'Lantern colour', x: 300, y: 114, r: 28, blurb: 'The middle lantern burns orange, not red.' },
      { id: 'cat-tail', name: 'Cat tail', x: 76, y: 502, r: 28, blurb: 'The crate cat holds its tail down, not up.' },
      { id: 'window-poster', name: 'Window poster', x: 518, y: 237, r: 28, blurb: 'The poster by the window shows a flower, not a fish.' },
      { id: 'bicycle-basket', name: 'Bicycle basket', x: 507, y: 511, r: 28, blurb: 'The bicycle basket carries a parcel, not empty.' },
      { id: 'sign-character', name: 'Shop sign', x: 140, y: 208, r: 28, blurb: 'The shop sign reads 洒, not 酒.' },
      { id: 'stone-lantern-flame', name: 'Stone lantern flame', x: 300, y: 508, r: 28, blurb: 'The stone lantern’s flame is out.' },
      { id: 'koi-flag-fish', name: 'Koi flag fish', x: 516, y: 138, r: 28, blurb: 'The koi flag flies two fish, not three.' },
    ],
  },
  {
    id: 'garden-pond',
    name: 'Garden Pond',
    chinese: '荷塘',
    difficulty: 'Medium',
    blurb: 'A lotus pond under a willow, crossed by an arched bridge.',
    diffs: [
      { id: 'koi-direction', name: 'Koi direction', x: 350, y: 482, r: 24, blurb: 'The middle koi swims the other way.' },
      { id: 'frog', name: 'Frog', x: 150, y: 420, r: 24, blurb: 'The frog has turned to face the other way.' },
      { id: 'dragonfly', name: 'Dragonfly', x: 420, y: 178, r: 24, blurb: 'The dragonfly is gone from the reeds.' },
      { id: 'lotus-colour', name: 'Lotus colour', x: 468, y: 370, r: 24, blurb: 'One lotus blooms white, not pink.' },
      { id: 'bridge-lantern', name: 'Bridge lantern', x: 280, y: 258, r: 24, blurb: 'The lantern on the bridge is missing.' },
      { id: 'willow-bird', name: 'Willow bird', x: 92, y: 148, r: 24, blurb: 'The bird has flown off the willow branch.' },
      { id: 'stepping-stones', name: 'Stepping stones', x: 200, y: 562, r: 24, blurb: 'One stepping stone is round, not oval.' },
    ],
  },
  {
    id: 'study-desk',
    name: 'Study Desk',
    chinese: '书桌',
    difficulty: 'Hard',
    blurb: 'A lamplit desk: tea, books, a sleeping cat.',
    diffs: [
      { id: 'steam', name: 'Tea steam', x: 380, y: 392, r: 20, blurb: 'The teacup’s steam rises in two trails, not three.' },
      { id: 'moon', name: 'Moon', x: 452, y: 118, r: 20, blurb: 'The moon outside is a hair past full.' },
      { id: 'book-spine', name: 'Book spine', x: 142, y: 432, r: 20, blurb: 'The top book’s spine is teal, not gold.' },
      { id: 'plant-flower', name: 'Plant flower', x: 500, y: 398, r: 20, blurb: 'The potted plant lost its flower.' },
      { id: 'cat-eyes', name: 'Cat eyes', x: 312, y: 528, r: 20, blurb: 'The cat on the papers is awake, eyes open.' },
      { id: 'brush', name: 'Ink brush', x: 213, y: 352, r: 20, blurb: 'The ink brush leans sideways in its holder.' },
      { id: 'lamp-shade', name: 'Lamp shade', x: 92, y: 288, r: 20, blurb: 'The desk lamp’s shade is terracotta, not green.' },
    ],
  },
];

/** Panel-local hit test: which unfound difference (if any) a point lands on. */
export function diffAt(sceneIndex, x, y, found) {
  const diffs = SCENES[sceneIndex].diffs;
  for (let i = 0; i < diffs.length; i += 1) {
    if (found.has(i)) continue;
    const d = diffs[i];
    const dx = x - d.x;
    const dy = y - d.y;
    if (dx * dx + dy * dy <= d.r * d.r) return i;
  }
  return -1;
}

/** Which panel (if any) a canvas point falls in, and its panel-local point. */
export function panelAt(x, y) {
  if (y < PANEL_Y || y >= PANEL_Y + PANEL_H) return null;
  if (x >= PANEL_LEFT_X && x < PANEL_LEFT_X + PANEL_W) {
    return { side: 'left', x: x - PANEL_LEFT_X, y: y - PANEL_Y };
  }
  if (x >= PANEL_RIGHT_X && x < PANEL_RIGHT_X + PANEL_W) {
    return { side: 'right', x: x - PANEL_RIGHT_X, y: y - PANEL_Y };
  }
  return null;
}
