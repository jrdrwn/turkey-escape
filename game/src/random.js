// The Last Gobble — seeded random numbers.
// One job: deterministic randomness, so the same seed always builds the
// same stage and the same screenshot. A tiny mulberry32 generator.
export function makeRng(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick a value in [min, max) from the rng. */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

/** Pick one element of an array from the rng. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

/** Pick an integer in [min, max] from the rng. */
export function int(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
