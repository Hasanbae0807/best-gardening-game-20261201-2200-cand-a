// crops.js — 8 tanaman, 5 tahap tumbuh, layu, dan panen.
// Tiap tahap punya bentuk + warna sendiri supaya dikenali tanpa label (K4).

import { CROPS, FERTILITY_SLOW, MOISTURE_MIN_GROW, FERTILITY_HARVEST_COST } from './config.js';
import { seasonBonus } from './seasons.js';
import { playPlant, playHarvest } from './audio.js';

// Tumbuhkan satu tanaman semalam: naik bila tanah cukup lembap.
// Kecepatan setengah bila kesuburan < 30. Lebah di dekatnya +1 hari.
// Mengembalikan true bila tahapnya naik.
export function growCrop(state, bed) {
  if (!bed.crop || bed.wilted) return false;
  if (bed.moisture < MOISTURE_MIN_GROW) return false;
  const crop = CROPS.find((c) => c.id === bed.crop);
  const bonus = seasonBonus(crop, state.day);
  let speed = 1 / bonus.growDays;
  if (bed.fertility < FERTILITY_SLOW) speed *= 0.5;
  if (bed.beeBoost) speed += 1 / bonus.growDays;
  const before = bed.stage;
  bed.growth += speed;
  if (bed.growth >= 1) bed.growth = 1;
  bed.stage = Math.min(4, Math.floor(bed.growth * 5));
  return bed.stage > before;
}

// Tanam benih ke bedeng yang sudah dicangkul dan kosong.
export function plantSeed(state, bed, cropId) {
  if (!bed.tilled || bed.crop) return false;
  if ((state.seeds[cropId] || 0) <= 0) return false;
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.stage = 0;
  bed.growth = 0;
  bed.wilted = false;
  bed.ripeDays = 0;
  bed.pest = null;
  bed.beeBoost = false;
  state.floats.push({ x: bed.x + 73, y: bed.y + 10, text: 'DITANAM', color: '#7ec850', t: 0 });
  playPlant();
  return true;
}

// Panen tanaman yang sudah berbuah (tahap 4). Masuk inventaris panen,
// kesuburan bedeng turun 25. Telat panen 2 hari -> layu (lihat wiltCheck).
export function harvestCrop(state, bed) {
  if (!bed.crop || bed.stage < 4 || bed.wilted) return false;
  const crop = CROPS.find((c) => c.id === bed.crop);
  state.harvest[bed.crop] = (state.harvest[bed.crop] || 0) + 1;
  state.stats.harvested += 1;
  bed.fertility = Math.max(0, bed.fertility - FERTILITY_HARVEST_COST);
  state.floats.push({ x: bed.x + 73, y: bed.y + 6, text: `+1 ${crop.name.toUpperCase()}`, color: '#ffd54f', t: 0 });
  bed.crop = null;
  bed.stage = 0;
  bed.growth = 0;
  bed.ripeDays = 0;
  bed.pest = null;
  playHarvest();
  return true;
}

// Tanaman yang sudah matang tapi tidak dipanen 3 hari akan layu:
// coklat, harus dicabut, jadi kompos (1 kompos per 2 layu).
// (Jendela 3 hari: hama bisa memblokir 1 hari panen, jadi 2 hari terlalu kejam.)
export function wiltCheck(state, bed) {
  if (!bed.crop || bed.wilted) return false;
  if (bed.stage < 4) return false;
  bed.ripeDays = (bed.ripeDays || 0) + 1;
  if (bed.ripeDays >= 3) {
    bed.wilted = true;
    state.stats.wilted += 1;
    return true;
  }
  return false;
}

// Cabut tanaman layu: 2 layu -> 1 kompos.
export function uprootWilted(state, bed) {
  if (!bed.wilted) return false;
  bed.crop = null;
  bed.stage = 0;
  bed.growth = 0;
  bed.wilted = false;
  bed.ripeDays = 0;
  bed.pest = null;
  state.wiltCount = (state.wiltCount || 0) + 1;
  if (state.wiltCount >= 2) {
    state.wiltCount = 0;
    state.compost += 1;
    state.floats.push({ x: bed.x + 73, y: bed.y + 8, text: '+1 KOMPOS', color: '#a97c50', t: 0 });
  }
  return true;
}

// Nama tahap tumbuh untuk label (0-4).
export function stageName(stage) {
  return ['Benih', 'Kecambah', 'Muda', 'Dewasa', 'Berbuah'][stage] || 'Benih';
}

// Apakah tanaman ini sudah bisa dipanen?
export function isReady(bed) {
  return !!bed.crop && bed.stage >= 4 && !bed.wilted;
}
