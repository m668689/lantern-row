// Lantern Row — deterministic seeded random numbers (mulberry32).
// The scenes are drawn from fixed coordinates, so the stream is used
// only for decorative jitter that must replay identically per seed.

export function createRng(seed) {
  let a = seed >>> 0;
  return {
    /** Next float in [0, 1). */
    next() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    /** Next integer in [min, max], inclusive. */
    nextInt(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    snapshot() {
      return a;
    },
    restore(saved) {
      a = saved >>> 0;
    },
  };
}
