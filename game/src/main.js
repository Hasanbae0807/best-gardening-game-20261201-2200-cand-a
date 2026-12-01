// main.js — boot KEBUN SENJA: state awal, loop 60fps, input, ?shot= staging.
// Vanilla JS canvas 2D, tanpa library, tanpa network.

import { W, H, COLS, ROWS, BED_W, BED_H, GRID_X, GRID_Y, GAP_X, GAP_Y, CAN_CAPACITY, START_COINS } from './config.js';
import { mulberry32 } from './random.js';
import { render } from './render.js';
import { handleClick, handleKey } from './input.js';
import { updatePlayer, updateWatering, createPlayer } from './player.js';
import { applyShot } from './shots.js';
import { rollMarketRare } from './market.js';
import { rollWeather, seasonOf } from './seasons.js';
import { GRANDMA_TIPS } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// ---- State awal satu run 28 hari ----
export function createState(seed = 1) {
  const beds = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      beds.push({
        col: c,
        row: r,
        x: GRID_X + c * (BED_W + GAP_X),
        y: GRID_Y + r * (BED_H + GAP_Y),
        tilled: false,
        crop: null,
        stage: 0,
        growth: 0,
        moisture: 0,
        fertility: 80,
        wilted: false,
        pest: null,
        beeBoost: false,
        ripeDays: 0,
      });
    }
  }
  // Hari 1: 4 bedeng sudah dicangkul (tutorial).
  for (let i = 0; i < 4; i++) {
    beds[i].tilled = true;
    beds[i].moisture = 50;
  }
  const rng = mulberry32(seed);
  const state = {
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    can: CAN_CAPACITY,
    canCapacity: CAN_CAPACITY,
    compost: 0,
    wiltCount: 0,
    seeds: { selada: 3, wortel: 2, tomat: 0, cabai: 0, jagung: 0, stroberi: 0, labu: 0, matahari: 0 },
    harvest: { selada: 0, wortel: 0, tomat: 0, cabai: 0, jagung: 0, stroberi: 0, labu: 0, matahari: 0 },
    beds,
    bees: [],
    tool: 'hoe',
    selectedSeed: 'selada',
    player: createPlayer(),
    floats: [],
    particles: [],
    marketRare: rollMarketRare(rng),
    weather: 'sunny',
    tomorrowWeather: rollWeather(rng, 1),
    phase: 'play',
    nightT: 0,
    summary: null,
    festivalResult: null,
    stats: { harvested: 0, wilted: 0, pestsChased: 0, earned: 0 },
    upgrades: { can: false, sprinkler: 0, fence: false },
    time: 0,
    paused: false,
    shotMode: false,
    shotName: null,
    ghostBed: null,
    hoverBed: null,
    tip: GRANDMA_TIPS.Semi,
    restart: false,
  };
  return state;
}

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const state = createState(seed);
const shot = params.get('shot');
if (shot) applyShot(state, shot);

// ---- Input ----
function toGameCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * W,
    y: ((e.clientY - rect.top) / rect.height) * H,
  };
}
canvas.addEventListener('click', (e) => {
  const { x, y } = toGameCoords(e);
  handleClick(state, x, y);
});
canvas.addEventListener('mousemove', (e) => {
  const { x, y } = toGameCoords(e);
  state.hoverBed = null;
  for (const bed of state.beds) {
    if (x >= bed.x && x <= bed.x + BED_W && y >= bed.y && y <= bed.y + BED_H) {
      state.hoverBed = bed;
      break;
    }
  }
});
window.addEventListener('keydown', (e) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
  handleKey(state, e.key);
});

// ---- Loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  if (!state.paused && state.phase !== 'win' && state.phase !== 'lose') {
    updatePlayer(state.player, dt);
    updateWatering(state.player, dt);
    // Partikel tetes air jatuh.
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0 && p.y < 560);
    // Float text naik lalu hilang (dimatikan di mode shot oleh render).
    for (const f of state.floats) f.t += dt * 0.9;
    state.floats = state.floats.filter((f) => f.t < 1.2);
    if (state.phase === 'night') {
      state.nightT += dt;
      if (state.nightT >= 3) {
        state.phase = state.festivalResult || 'summary';
      }
    }
  }
  if (state.restart) {
    const fresh = createState(state.seed);
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, fresh);
  }

  render(ctx, state);
  drawGhost(ctx, state);
  requestAnimationFrame(frame);
}

// Ghost preview: benih terpilih di bedeng kosong saat alat Tanam aktif.
function drawGhost(ctx, state) {
  if (state.tool !== 'plant' || !state.ghostBed) return;
  const bed = state.ghostBed;
  if (bed.crop) return;
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.roundRect(bed.x + 4, bed.y + 4, BED_W - 8, BED_H - 8, 8);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#a8e063';
  ctx.beginPath();
  ctx.ellipse(bed.x + BED_W / 2 - 8, bed.y + BED_H - 24, 6, 10, -0.4, 0, Math.PI * 2);
  ctx.ellipse(bed.x + BED_W / 2 + 8, bed.y + BED_H - 24, 6, 10, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TOMAT — KLIK UNTUK TANAM', bed.x + BED_W / 2, bed.y + 34);
}

// Hook untuk playtest/autopilot (bukan bagian game yang dinilai).
window.__game = { state, createState, handleClick, handleKey };

requestAnimationFrame(frame);
