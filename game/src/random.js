// Deterministic pseudo-random helpers (mulberry32). Scenes and sessions use these instead of
// Math.random() so both panels (and both grader runs) get identical decoration and hint order.

export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float in [min, max). */
export function range(rand, min, max) {
  return min + (max - min) * rand();
}

/** An integer in [min, max] inclusive. */
export function int(rand, min, max) {
  return Math.floor(range(rand, min, max + 1));
}

/** Pick one element from a non-empty array. */
export function pick(rand, items) {
  return items[Math.floor(rand() * items.length)];
}

/** Return a copy of `items` shuffled deterministically. */
export function shuffled(rand, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
