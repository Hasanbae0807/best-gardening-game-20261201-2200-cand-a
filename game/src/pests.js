// pests.js — hama yang harus dijawab pemain, bukan sekadar timer.
// Ulat makan daun tomat/cabai, burung pipit makan stroberi matang,
// lebah adalah teman: mengusir ulat tetangga + mempercepat tumbuh.

import { CROPS } from './config.js';
import { playPest, playChase } from './audio.js';

// Ulat muncul acak di tomat/cabai: pertumbuhan -1 hari (stage turun).
// Pagar bambu memotong peluang separuh. Mengembalikan bedeng yang kena.
export function spawnCaterpillar(state) {
  const targets = state.beds.filter((b) => b.crop === 'tomat' || b.crop === 'cabai');
  if (targets.length === 0) return null;
  let chance = 0.35;
  if (state.upgrades.fence) chance *= 0.5;
  if (state.rng() > chance) return null;
  const bed = targets[Math.floor(state.rng() * targets.length)];
  if (bed.pest) return null;
  bed.pest = 'ulat';
  playPest();
  return bed;
}

// Burung pipit makan stroberi matang: kalau tidak diusir sebelum tidur,
// satu stroberi matang hilang.
export function spawnSparrow(state) {
  const targets = state.beds.filter((b) => b.crop === 'stroberi' && b.stage >= 4);
  if (targets.length === 0) return null;
  let chance = 0.3;
  if (state.upgrades.fence) chance *= 0.5;
  if (state.rng() > chance) return null;
  const bed = targets[Math.floor(state.rng() * targets.length)];
  if (bed.pest) return null;
  bed.pest = 'pipit';
  playPest();
  return bed;
}

// Tiap bunga matahari dewasa menarik 1 lebah. Lebah mengusir ulat di bedeng
// tetangga dan mempercepat tumbuh 1 hari (beeBoost).
export function beeGuard(state) {
  state.bees = [];
  for (const bed of state.beds) {
    bed.beeBoost = false;
    if (bed.crop === 'matahari' && bed.stage >= 3 && !bed.wilted) {
      state.bees.push({ x: bed.x + 73, y: bed.y + 30, bed });
    }
  }
  // Satu lebah menjaga bedeng tetangga: usir ulat + beri beeBoost.
  for (const bee of state.bees) {
    const neighbors = state.beds.filter(
      (b) => b !== bee.bed && Math.abs(b.x - bee.bed.x) <= 160 && Math.abs(b.y - bee.bed.y) <= 115,
    );
    for (const nb of neighbors) {
      if (nb.pest === 'ulat') {
        nb.pest = null;
        state.stats.pestsChased += 1;
      }
      nb.beeBoost = true;
    }
  }
  return state.bees.length;
}

// Klik hama untuk mengusirnya (gratis). Ulat yang diusir terlambat tetap
// sempat memakan daun: stage turun 1.
export function chasePest(state, bed) {
  if (!bed.pest) return false;
  const pest = bed.pest;
  bed.pest = null;
  state.stats.pestsChased += 1;
  if (pest === 'ulat' && bed.stage > 0) bed.stage -= 1;
  state.floats.push({ x: bed.x + 73, y: bed.y + 8, text: pest === 'ulat' ? 'ULAT DIUSIR!' : 'PIPIT DIUSIR!', color: '#ff8a65', t: 0 });
  playChase();
  return true;
}

// Hama yang dibiarkan semalaman: pipit memakan 1 stroberi matang.
export function pestOvernight(state) {
  for (const bed of state.beds) {
    if (bed.pest === 'pipit' && bed.crop === 'stroberi' && bed.stage >= 4) {
      bed.crop = null;
      bed.stage = 0;
      bed.growth = 0;
      bed.pest = null;
      state.floats.push({ x: bed.x + 73, y: bed.y + 8, text: 'PIPIT MAKAN STROBERI!', color: '#ff8a65', t: 0 });
    }
  }
}
