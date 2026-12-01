// player.js — Rani, gadis bertopi jerami yang SELALU membawa kaleng siram.
// Berjalan ke titik klik (animasi 2 frame), kaleng hijau di tangan kanan,
// tetes air biru keluar saat menyiram.

import { GRID_X, GRID_Y, BED_W, BED_H, GAP_X, GAP_Y } from './config.js';

export function createPlayer() {
  return {
    x: GRID_X + BED_W * 2.5,
    y: GRID_Y + BED_H * 4 + 40,
    tx: null,
    ty: null,
    speed: 260,
    step: 0,
    facing: 1,
    watering: 0, // detik tersisa animasi menyiram
  };
}

// Perintahkan Rani berjalan ke satu titik (klik di area kebun).
export function walkTo(player, x, y) {
  player.tx = x;
  player.ty = y;
}

// Perbarui posisi Rani (dt detik). Mengembalikan true bila baru sampai.
export function updatePlayer(player, dt) {
  if (player.tx === null) return false;
  const dx = player.tx - player.x;
  const dy = player.ty - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) {
    player.tx = null;
    player.ty = null;
    return true;
  }
  player.facing = dx >= 0 ? 1 : -1;
  const step = player.speed * dt;
  player.x += (dx / dist) * step;
  player.y += (dy / dist) * step;
  player.step += dt * 10;
  return false;
}

// Rani menyiram: animasi tetes air 0,6 detik.
export function startWatering(player) {
  player.watering = 0.6;
}

export function updateWatering(player, dt) {
  if (player.watering > 0) player.watering -= dt;
}

// Titik bedeng terdekat dari Rani (untuk aksi alat).
export function nearestBed(state, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const bed of state.beds) {
    const cx = bed.x + BED_W / 2;
    const cy = bed.y + BED_H / 2;
    const d = Math.hypot(cx - x, cy - y);
    if (d < bestD) {
      bestD = d;
      best = bed;
    }
  }
  return bestD < 120 ? best : null;
}
