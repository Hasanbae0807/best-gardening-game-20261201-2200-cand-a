// day.js — akhir hari: malam singkat, tanaman tumbuh, air turun, hama
// bergerak, lalu fajar dengan ringkasan harian yang bersih (K3).
// Satu hari = bebas beraksi sampai pemain klik "Tidur" atau tekan Spasi.

import { MOISTURE_DRY, TOTAL_DAYS, TARGET_COINS } from './config.js';
import { seasonOf, rollWeather } from './seasons.js';
import { growCrop, wiltCheck } from './crops.js';
import { rainAll } from './soil.js';
import { spawnCaterpillar, spawnSparrow, beeGuard, pestOvernight } from './pests.js';
import { rollMarketRare } from './market.js';
import { playRooster, playRain, playWinChime } from './audio.js';

// Simulasi satu malam. Dipanggil sekali saat pemain tidur.
export function endDay(state) {
  const summary = { harvestedToday: 0, wiltedToday: 0, rained: false, grown: 0 };
  const beforeHarvest = state.stats.harvested;
  const beforeWilt = state.stats.wilted;

  // Cuaca malam ini.
  const weather = rollWeather(state.rng, state.day);
  state.weather = weather;
  if (weather === 'rain') {
    rainAll(state);
    summary.rained = true;
    playRain();
  }

  // Sprinkler menyiram baris paling atas tiap pagi (maks 2 baris).
  for (let r = 0; r < state.upgrades.sprinkler; r++) {
    for (const bed of state.beds) {
      if (bed.row === r && bed.tilled) bed.moisture = Math.min(100, bed.moisture + 40);
    }
  }

  // Lebah menjaga tetangga sebelum tanaman tumbuh.
  beeGuard(state);

  // Tanaman tumbuh semalam; yang matang 2 hari tak dipanen jadi layu.
  for (const bed of state.beds) {
    if (growCrop(state, bed)) summary.grown += 1;
    wiltCheck(state, bed);
  }

  // Hama yang dibiarkan semalaman beraksi, lalu hama baru muncul.
  pestOvernight(state);
  spawnCaterpillar(state);
  spawnSparrow(state);

  // Kelembapan turun (lebih cepat di musim Panas).
  const season = seasonOf(state.day);
  const dry = season.name === 'Panas' ? 40 : MOISTURE_DRY;
  for (const bed of state.beds) {
    if (bed.tilled) bed.moisture = Math.max(0, bed.moisture - dry);
  }

  summary.harvestedToday = state.stats.harvested - beforeHarvest;
  summary.wiltedToday = state.stats.wilted - beforeWilt;
  state.day += 1;
  state.summary = summary;

  // Pasar minggu berikutnya: undi 2 tanaman langka.
  if (state.day <= TOTAL_DAYS) {
    state.marketRare = rollMarketRare(state.rng);
    state.tomorrowWeather = rollWeather(state.rng, state.day);
  }

  // Festival Panen hari ke-28: koin cukup -> menang. Vonis disimpan di
  // festivalResult; loop utama yang memindahkannya ke fase win/lose
  // setelah animasi malam 3 detik selesai (jangan timpa fase 'night').
  if (state.day === TOTAL_DAYS && state.coins >= TARGET_COINS) {
    state.festivalResult = 'win';
    playWinChime();
    return summary;
  }
  // Lewat hari ke-28: vonis akhir.
  if (state.day > TOTAL_DAYS) {
    state.festivalResult = state.coins >= TARGET_COINS ? 'win' : 'lose';
    if (state.festivalResult === 'win') playWinChime();
    return summary;
  }
  playRooster();
  return summary;
}

// Mulai hari baru: fase malam 3 detik, lalu ringkasan.
export function sleep(state) {
  if (state.phase !== 'play') return false;
  state.phase = 'night';
  state.nightT = 0;
  endDay(state);
  return true;
}

// Apakah kebun sudah layu total (semua bedeng bertanam layu)?
export function gardenDead(state) {
  const planted = state.beds.filter((b) => b.crop);
  return planted.length > 0 && planted.every((b) => b.wilted);
}
