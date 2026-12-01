// random.js — RNG seeded (mulberry32) supaya staging ?shot= deterministik
// dan setiap run bisa diulang dengan seed yang sama.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ambil bilangan bulat [min, max] dari rng.
export function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// Pilih satu elemen acak dari array.
export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

// Acak urutan array (Fisher-Yates) tanpa mengubah aslinya.
export function shuffle(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
