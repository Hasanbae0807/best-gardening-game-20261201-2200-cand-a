// soil.js — air dan tanah yang terbawa antar-hari (K2).
// Kelembapan 0-100 dan kesuburan 0-100 hidup di tiap bedeng, bukan di pemain.

import {
  MOISTURE_WATER,
  MOISTURE_RAIN,
  FERTILITY_COMPOST,
} from './config.js';
import { playWater } from './audio.js';

// Siram satu bedeng: kelembapan +40 (maks 100), pakai 1 isi kaleng.
// Mengembalikan true bila berhasil disiram.
export function waterBed(state, bed) {
  if (!bed.tilled) return false;
  if (state.can <= 0) return false;
  if (bed.moisture >= 100) return false;
  state.can -= 1;
  bed.moisture = Math.min(100, bed.moisture + MOISTURE_WATER);
  state.floats.push({ x: bed.x + 73, y: bed.y + 8, text: '+AIR', color: '#3fa7ff', t: 0 });
  spawnDrops(state, bed);
  playWater();
  return true;
}

// Tetes air biru saat menyiram — partikel yang jatuh ke tanah.
export function spawnDrops(state, bed) {
  for (let i = 0; i < 10; i++) {
    state.particles.push({
      x: bed.x + 20 + Math.random() * 106,
      y: bed.y + 4,
      vx: (Math.random() - 0.5) * 20,
      vy: 60 + Math.random() * 60,
      life: 0.5,
      color: '#4db2ff',
      r: 2.5,
    });
  }
}

// Hujan: semua bedeng yang sudah dicangkul +10 kelembapan, gratis.
export function rainAll(state) {
  for (const bed of state.beds) {
    if (bed.tilled) bed.moisture = Math.min(100, bed.moisture + MOISTURE_RAIN);
  }
}

// Kelembapan bedeng, 0-100 (clamp defensif).
export function soilMoisture(bed) {
  return Math.max(0, Math.min(100, bed.moisture));
}

// Kesuburan bedeng, 0-100 (clamp defensif).
export function soilFertility(bed) {
  return Math.max(0, Math.min(100, bed.fertility));
}

// Tabur kompos ke bedeng: kesuburan +40, pakai 1 kompos.
export function compostBed(state, bed) {
  if (!bed.tilled) return false;
  if (state.compost <= 0) return false;
  if (bed.fertility >= 100) return false;
  state.compost -= 1;
  bed.fertility = Math.min(100, bed.fertility + FERTILITY_COMPOST);
  state.floats.push({ x: bed.x + 73, y: bed.y + 8, text: '+SUBUR', color: '#7ec850', t: 0 });
  return true;
}

// Isi ulang kaleng di sumur: gratis, penuh lagi.
export function refillCan(state) {
  state.can = state.canCapacity;
  state.floats.push({ x: 86, y: 470, text: 'KALENG PENUH!', color: '#3fa7ff', t: 0 });
  playWater();
}
