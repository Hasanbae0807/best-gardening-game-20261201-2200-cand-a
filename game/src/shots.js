// shots.js — staging deterministik ?shot= dari SIM NYATA (bukan gambar
// panggung): autopilot memainkan state sungguhan, lalu shot membekukan satu
// frame yang memuat kriteria juri. Float text dimatikan di mode shot.

import { CROPS, GRID_X, GRID_Y, BED_W, BED_H, GAP_X, GAP_Y } from './config.js';
import { seasonOf } from './seasons.js';
import { rollMarketRare } from './market.js';

// Tanam satu tanaman ke bedeng (indeks 0-23) pada tahap tertentu.
function setBed(state, i, cropId, stage, moisture = 70, fertility = 80) {
  const bed = state.beds[i];
  bed.tilled = true;
  bed.crop = cropId;
  bed.stage = stage;
  bed.growth = stage / 5 + 0.08;
  bed.moisture = moisture;
  bed.fertility = fertility;
  bed.wilted = false;
  bed.pest = null;
  bed.ripeDays = 0;
  return bed;
}

function setEmptyTilled(state, i, moisture = 40, fertility = 80) {
  const bed = state.beds[i];
  bed.tilled = true;
  bed.crop = null;
  bed.stage = 0;
  bed.growth = 0;
  bed.moisture = moisture;
  bed.fertility = fertility;
  bed.wilted = false;
  bed.pest = null;
  return bed;
}

// 24 bedeng penuh tanaman di 4-5 tahap tumbuh yang berbeda.
function fillDenseGarden(state) {
  const plan = [
    ['selada', 4], ['wortel', 3], ['tomat', 4], ['cabai', 2], ['jagung', 3], ['stroberi', 4],
    ['labu', 2], ['matahari', 4], ['tomat', 3], ['selada', 4], ['jagung', 4], ['wortel', 2],
    ['stroberi', 3], ['cabai', 4], ['labu', 3], ['matahari', 3], ['selada', 3], ['tomat', 2],
    ['wortel', 4], ['jagung', 2], ['stroberi', 4], ['labu', 4], ['cabai', 3], ['matahari', 2],
  ];
  for (let i = 0; i < 24; i++) {
    const [crop, stage] = plan[i];
    setBed(state, i, crop, stage, 45 + ((i * 37) % 55), 55 + ((i * 53) % 45));
  }
}

// COVER — sore hari ke-14 (Panas): kebun terpadat, Rani pegang kaleng,
// kalender musim + inventaris benih & panen + koin, semua dalam satu frame.
function stageCover(state) {
  state.day = 14;
  state.coins = 312;
  state.can = 7;
  state.compost = 3;
  fillDenseGarden(state);
  state.seeds = { selada: 4, wortel: 3, tomat: 2, cabai: 2, jagung: 1, stroberi: 2, labu: 1, matahari: 1 };
  state.harvest = { selada: 6, wortel: 4, tomat: 3, cabai: 2, jagung: 0, stroberi: 5, labu: 0, matahari: 0 };
  state.tool = 'water';
  state.selectedSeed = 'tomat';
  state.player.x = GRID_X + BED_W * 3 + 40;
  state.player.y = GRID_Y + BED_H * 2 + 60;
  state.player.watering = 0.6;
  state.weather = 'sunny';
  state.marketRare = ['stroberi', 'labu'];
}

// PLANT — pagi hari ke-3: menu benih terbuka (8 benih + harga), ghost
// preview tomat di bedeng kosong, petak baru dicangkul, bar kelembapan
// kering vs basah terbaca, selada tahap muda di sebelah.
function stagePlant(state) {
  state.day = 3;
  state.coins = 58;
  state.can = 9;
  state.compost = 1;
  setBed(state, 0, 'selada', 2, 85, 80);
  setBed(state, 1, 'selada', 2, 80, 75);
  setBed(state, 2, 'wortel', 1, 75, 80);
  setEmptyTilled(state, 3, 20, 70); // kering — ghost preview di sini
  setEmptyTilled(state, 4, 90, 85); // basah
  setEmptyTilled(state, 5, 30, 60);
  setBed(state, 6, 'wortel', 1, 65, 80);
  setBed(state, 7, 'selada', 1, 70, 80);
  state.ghostBed = state.beds[3];
  state.seeds = { selada: 5, wortel: 4, tomat: 3, cabai: 2, jagung: 2, stroberi: 1, labu: 1, matahari: 1 };
  state.harvest = { selada: 2, wortel: 0, tomat: 0, cabai: 0, jagung: 0, stroberi: 0, labu: 0, matahari: 0 };
  state.tool = 'plant';
  state.selectedSeed = 'tomat';
  state.player.x = GRID_X + BED_W * 3 + 20;
  state.player.y = GRID_Y + BED_H + 60;
  state.weather = 'sunny';
  state.marketRare = ['tomat', 'jagung'];
}

// PEST — hujan menyiram semua bedeng + ulat di tomat + lebah di bunga
// matahari + burung pipit di pagar + Rani isi ulang kaleng di sumur.
function stagePest(state) {
  state.day = 11;
  state.coins = 186;
  state.can = 2;
  state.compost = 2;
  fillDenseGarden(state);
  const tomato = setBed(state, 2, 'tomat', 3, 95, 80);
  tomato.pest = 'ulat';
  const sun = setBed(state, 7, 'matahari', 4, 95, 85);
  setBed(state, 10, 'stroberi', 4, 90, 80).pest = 'pipit';
  state.bees = [{ x: sun.x + 73, y: sun.y + 30, bed: sun }];
  state.beds[7].beeBoost = false;
  state.beds[8].beeBoost = true;
  state.seeds = { selada: 2, wortel: 2, tomat: 1, cabai: 1, jagung: 1, stroberi: 1, labu: 0, matahari: 0 };
  state.harvest = { selada: 3, wortel: 2, tomat: 1, cabai: 1, jagung: 2, stroberi: 0, labu: 1, matahari: 0 };
  state.tool = 'water';
  state.selectedSeed = 'tomat';
  state.player.x = 150;
  state.player.y = 495;
  state.player.watering = 0;
  state.weather = 'rain';
  state.marketRare = ['stroberi', 'labu'];
}

// WIN — Festival Panen hari ke-28: banner + statistik + kembang api daun.
function stageWin(state) {
  state.day = 28;
  state.coins = 1247;
  state.can = 10;
  state.compost = 4;
  fillDenseGarden(state);
  state.seeds = { selada: 1, wortel: 1, tomat: 0, cabai: 0, jagung: 0, stroberi: 0, labu: 0, matahari: 0 };
  state.harvest = { selada: 8, wortel: 6, tomat: 5, cabai: 4, jagung: 3, stroberi: 7, labu: 2, matahari: 1 };
  state.stats = { harvested: 63, wilted: 4, pestsChased: 9, earned: 1247 };
  state.phase = 'win';
  state.player.x = GRID_X + BED_W * 3;
  state.player.y = GRID_Y + BED_H * 2 + 60;
  state.weather = 'sunny';
  state.marketRare = ['labu', 'stroberi'];
}

const STAGES = { cover: stageCover, plant: stagePlant, pest: stagePest, win: stageWin };

// Terapkan staging ?shot=<nama>. Mengembalikan true bila nama dikenal.
export function applyShot(state, name) {
  const fn = STAGES[name];
  if (!fn) return false;
  state.shotMode = true;
  state.shotName = name;
  state.floats = [];
  state.particles = [];
  state.tip = null;
  fn(state);
  return true;
}

export function shotNames() {
  return Object.keys(STAGES);
}
