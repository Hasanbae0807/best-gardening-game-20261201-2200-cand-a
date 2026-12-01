// seasons.js — kalender 4 musim x 7 hari, afinitas musim, dan cuaca.
// Afinitas musim adalah inti K2: tanam sekarang vs tunggu musim favorit.

import { SEASONS, MARKET_DAYS } from './config.js';

// Bonus musim untuk satu tanaman: tumbuh 1 hari lebih cepat + harga +50%
// di musim favorit; 1 hari lebih lambat di luar musim favorit.
export function seasonBonus(crop, day) {
  const season = seasonOf(day);
  const fav = crop.season === season.name;
  return {
    season: season.name,
    fav,
    growDays: fav ? crop.days - 1 : crop.days + 1,
    priceMul: fav ? 1.5 : 1,
  };
}

export function seasonOf(day) {
  for (const s of SEASONS) {
    if (day >= s.start && day <= s.end) return s;
  }
  return SEASONS[SEASONS.length - 1];
}

export function seasonIndex(day) {
  for (let i = 0; i < SEASONS.length; i++) {
    if (day >= SEASONS[i].start && day <= SEASONS[i].end) return i;
  }
  return SEASONS.length - 1;
}

// Kalender 28 hari: tiap hari punya musim, cuaca, dan tanda pasar minggu.
export function seasonCalendar() {
  const days = [];
  for (let d = 1; d <= 28; d++) {
    const s = seasonOf(d);
    days.push({
      day: d,
      season: s.name,
      color: s.color,
      market: MARKET_DAYS.includes(d),
    });
  }
  return days;
}

// Cuaca malam ini: hujan bila rng di bawah peluang musim. Hujan menyiram
// semua bedeng (lihat soil.js) dan menghemat isi kaleng.
export function rollWeather(rng, day) {
  const season = seasonOf(day);
  if (rng() < season.rain) return 'rain';
  if (rng() < 0.35) return 'cloudy';
  return 'sunny';
}

// Ikon cuaca untuk kalender (digambar, bukan emoji — tapi string ini dipakai
// label teks di HUD).
export function weatherLabel(w) {
  if (w === 'rain') return 'Hujan';
  if (w === 'cloudy') return 'Berawan';
  return 'Cerah';
}

export function isMarketDay(day) {
  return MARKET_DAYS.includes(day);
}
