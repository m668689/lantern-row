// Lantern Row — programmatic WebAudio sound effects.
// No audio files: every sound is a small oscillator envelope. The
// context is created on the first user gesture (browsers block sound
// before that), and M toggles mute. Silent until unlocked.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (ctx === null) {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensureCtx();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensureCtx();
  if (ac === null) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

/** A found difference: a bright two-note chime. */
export function playFound() {
  blip(880, 0.12, 'sine', 0.12);
  window.setTimeout(() => blip(1318, 0.18, 'sine', 0.1), 90);
}

/** A wrong click: a soft low thud. */
export function playMiss() { blip(180, 0.14, 'sine', 0.1, 120); }

/** A hint: a gentle rising shimmer. */
export function playHint() { blip(620, 0.2, 'sine', 0.07, 940); }

/** A scene complete: a three-note lantern chime. */
export function playSceneWin() {
  if (muted) return;
  [659, 784, 1047].forEach((freq, i) => {
    window.setTimeout(() => blip(freq, 0.25, 'sine', 0.11), i * 110);
  });
}

/** The whole game won: a longer chime. */
export function playWin() {
  if (muted) return;
  [523, 659, 784, 1047, 1318].forEach((freq, i) => {
    window.setTimeout(() => blip(freq, 0.3, 'sine', 0.11), i * 130);
  });
}
