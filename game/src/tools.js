// tools.js — 5 alat di toolbar: cangkul, tanam, siram, panen, cabut layu.
// Klik bedeng = aksi alat terpilih, dijawab seketika (K3).

import { playHoe, playError } from './audio.js';
import { plantSeed, harvestCrop, uprootWilted, isReady } from './crops.js';
import { waterBed, compostBed } from './soil.js';
import { chasePest } from './pests.js';
import { startWatering } from './player.js';

// Cangkul: buka tanah mentah jadi bedeng siap tanam.
export function hoeBed(state, bed) {
  if (bed.tilled) return false;
  bed.tilled = true;
  bed.moisture = 30;
  bed.fertility = 80;
  state.floats.push({ x: bed.x + 73, y: bed.y + 8, text: 'DICANGKUL', color: '#d7a05b', t: 0 });
  playHoe();
  return true;
}

// Satu klik bedeng dengan alat yang sedang aktif.
export function useToolOnBed(state, bed) {
  if (!bed) return false;
  // Hama selalu bisa diusir dengan klik langsung, alat apa pun.
  if (bed.pest) return chasePest(state, bed);
  switch (state.tool) {
    case 'hoe':
      return hoeBed(state, bed);
    case 'plant': {
      if (!bed.tilled) return hoeBed(state, bed);
      const ok = plantSeed(state, bed, state.selectedSeed);
      if (!ok) {
        state.floats.push({ x: bed.x + 73, y: bed.y + 8, text: 'BENIH HABIS!', color: '#ff8a65', t: 0 });
        playError();
      }
      return ok;
    }
    case 'water': {
      if (!bed.tilled) return false;
      if (state.can <= 0) {
        state.floats.push({ x: bed.x + 73, y: bed.y + 8, text: 'KALENG KOSONG — KE SUMUR!', color: '#3fa7ff', t: 0 });
        playError();
        return false;
      }
      startWatering(state.player);
      return waterBed(state, bed);
    }
    case 'harvest': {
      if (!isReady(bed)) {
        state.floats.push({ x: bed.x + 73, y: bed.y + 8, text: 'BELUM BERBUAH', color: '#ffb74d', t: 0 });
        return false;
      }
      return harvestCrop(state, bed);
    }
    case 'uproot': {
      if (bed.wilted) return uprootWilted(state, bed);
      // Tanpa layu, cabut = komposkan bedeng yang sudah dicangkul.
      return compostBed(state, bed);
    }
    default:
      return false;
  }
}

// Alat aktif berikutnya (tombol Tab / klik toolbar).
export function selectTool(state, toolId) {
  state.tool = toolId;
}
