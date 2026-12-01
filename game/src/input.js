// input.js — mouse & keyboard. Klik bedeng = aksi alat terpilih;
// klik tokoh/area = Rani berjalan ke situ. Satu klik = satu hasil (K3).

import { BED_W, BED_H, GRID_X, GRID_Y, GAP_X, GAP_Y, COLS, ROWS } from './config.js';
import { hudHit } from './hud.js';
import { useToolOnBed, selectTool } from './tools.js';
import { refillCan, compostBed } from './soil.js';
import { buySeed, buyUpgrade, sellHarvest } from './market.js';
import { sleep } from './day.js';
import { walkTo } from './player.js';
import { toggleMute, ensureAudio } from './audio.js';

export function bedAt(x, y) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const bx = GRID_X + c * (BED_W + GAP_X);
      const by = GRID_Y + r * (BED_H + GAP_Y);
      if (x >= bx && x <= bx + BED_W && y >= by && y <= by + BED_H) {
        return { col: c, row: r, x: bx, y: by };
      }
    }
  }
  return null;
}

// Cari bedeng di state dari koordinat klik (bed state menyimpan x/y).
export function bedStateAt(state, x, y) {
  const hit = bedAt(x, y);
  if (!hit) return null;
  return state.beds.find((b) => b.col === hit.col && b.row === hit.row) || null;
}

export function handleClick(state, x, y) {
  ensureAudio();
  if (state.phase === 'summary') {
    state.phase = 'play';
    return;
  }
  if (state.phase === 'win' || state.phase === 'lose') return;
  if (state.phase !== 'play') return;

  const hit = hudHit(state, x, y);
  if (hit) {
    if (hit.type === 'seed') {
      if (state.tool === 'plant' && state.selectedSeed === hit.id) {
        buySeed(state, hit.id);
      } else {
        state.selectedSeed = hit.id;
        state.tool = 'plant';
      }
      return;
    }
    if (hit.type === 'tool') { selectTool(state, hit.id); return; }
    if (hit.type === 'sleep') { sleep(state); return; }
    if (hit.type === 'sell') { sellHarvest(state); return; }
    if (hit.type === 'well') { refillCan(state); return; }
    if (hit.type === 'compost') {
      // Klik tumpukan kompos: tabur ke bedeng paling tidak subur.
      const worst = state.beds.filter((b) => b.tilled).sort((a, b) => a.fertility - b.fertility)[0];
      if (worst) compostBed(state, worst);
      return;
    }
    if (hit.type === 'upgrade') { buyUpgrade(state, hit.id); return; }
    if (hit.type === 'market') { sellHarvest(state); return; }
    return;
  }

  const bed = bedStateAt(state, x, y);
  if (bed) {
    walkTo(state.player, bed.x + BED_W / 2, bed.y + BED_H + 18);
    useToolOnBed(state, bed);
    return;
  }
  // Klik area kebun kosong: Rani berjalan ke situ.
  if (y > 96 && y < 540) walkTo(state.player, x, y);
}

export function handleKey(state, key) {
  ensureAudio();
  if (key === 'm' || key === 'M') { toggleMute(); return; }
  if (state.phase === 'win' || state.phase === 'lose') {
    if (key === 'r' || key === 'R') state.restart = true;
    return;
  }
  if (state.phase === 'summary') {
    if (key === ' ' || key === 'Enter') state.phase = 'play';
    return;
  }
  if (state.phase !== 'play') return;
  const tools = ['hoe', 'plant', 'water', 'harvest', 'uproot'];
  const idx = ['1', '2', '3', '4', '5'].indexOf(key);
  if (idx >= 0) selectTool(state, tools[idx]);
  if (key === ' ') sleep(state);
  if (key === 'p' || key === 'P' || key === 'Escape') state.paused = !state.paused;
}
