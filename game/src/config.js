// KEBUN SENJA — config.js: semua angka dan data tanaman/musim di satu tempat.
// Tidak ada logika gambar di sini; file lain membaca konstanta ini.

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export const W = 1280;
export const H = 720;

export const TARGET_COINS = 1200;
export const TOTAL_DAYS = 28;
export const START_COINS = 40;
export const CAN_CAPACITY = 10;
export const CAN_BIG_CAPACITY = 15;

// Tata letak kebun: 24 bedeng, 6 kolom x 4 baris.
export const COLS = 6;
export const ROWS = 4;
export const BED_W = 146;
export const BED_H = 100;
export const GRID_X = 172;
export const GRID_Y = 100;
export const GAP_X = 12;
export const GAP_Y = 12;

// 8 tanaman: panen 2-7 hari, 5 tahap tumbuh, musim favorit masing-masing.
// Harga jual = harga panen; seed = harga benih.
export const CROPS = [
  { id: 'selada', name: 'Selada', days: 2, price: 6, seed: 2, season: 'Semi', leaf: '#7ec850', fruit: '#a8e063', desc: 'Daun hijau muda berlapis' },
  { id: 'wortel', name: 'Wortel', days: 3, price: 9, seed: 3, season: 'Semi', leaf: '#5da244', fruit: '#ff7f2a', desc: 'Daun hijau, ujung oranye menyembul' },
  { id: 'tomat', name: 'Tomat', days: 4, price: 14, seed: 5, season: 'Panas', leaf: '#4c8a3f', fruit: '#e53935', desc: 'Buah merah bulat' },
  { id: 'cabai', name: 'Cabai', days: 4, price: 13, seed: 5, season: 'Panas', leaf: '#3f7d33', fruit: '#d32f2f', desc: 'Buah merah meruncing' },
  { id: 'jagung', name: 'Jagung', days: 5, price: 16, seed: 6, season: 'Panas', leaf: '#6fae3e', fruit: '#ffd54f', desc: 'Batang tinggi, tongkol kuning' },
  { id: 'stroberi', name: 'Stroberi', days: 5, price: 18, seed: 7, season: 'Gugur', leaf: '#4e9a51', fruit: '#ff1744', desc: 'Buah merah, bunga putih' },
  { id: 'labu', name: 'Labu', days: 6, price: 24, seed: 8, season: 'Gugur', leaf: '#55803a', fruit: '#ff9800', desc: 'Buah oranye besar' },
  { id: 'matahari', name: 'Bunga Matahari', days: 7, price: 30, seed: 9, season: 'Panas', leaf: '#5c8a3a', fruit: '#ffeb3b', desc: 'Bunga kuning raksasa, lebah suka' },
];

// 4 musim x 7 hari = 28 hari. rain = peluang hujan tiap malam (0-1).
export const SEASONS = [
  { name: 'Semi', short: 'SEM', start: 1, end: 7, color: '#8fce6e', sky: '#ffd9a0', rain: 0.3, note: 'Hujan sering, tanah lembap' },
  { name: 'Panas', short: 'PAN', start: 8, end: 14, color: '#f2a541', sky: '#ffcf7d', rain: 0.1, note: 'Kelembapan turun cepat' },
  { name: 'Gugur', short: 'GUG', start: 15, end: 21, color: '#e07b39', sky: '#ffb27d', rain: 0.25, note: 'Stroberi & labu mahal' },
  { name: 'Dingin', short: 'DIN', start: 22, end: 28, color: '#8fb8d8', sky: '#cfe3f2', rain: 0.15, note: 'Tanaman cepat layu — panen semua!' },
];

export const MARKET_DAYS = [7, 14, 21, 28];
export const MARKET_BONUS = 0.25; // +25% untuk 2 tanaman langka di pasar minggu
export const SEASON_PRICE_BONUS = 0.5; // +50% di musim favorit

// Aturan tanah & air.
export const MOISTURE_DRY = 30; // turun per hari (40 di musim Panas)
export const MOISTURE_WATER = 40; // naik per siraman
export const MOISTURE_MIN_GROW = 40; // tanaman tumbuh hanya bila >= ini
export const MOISTURE_RAIN = 10; // hujan: semua bedeng +10
export const FERTILITY_HARVEST_COST = 25; // turun tiap panen
export const FERTILITY_COMPOST = 40; // kompos memulihkan
export const FERTILITY_SLOW = 30; // di bawah ini tumbuh setengah cepat

export const UPGRADES = [
  { id: 'can', name: 'Kaleng Besar', price: 30, desc: '+5 isi kaleng' },
  { id: 'sprinkler', name: 'Sprinkler', price: 60, desc: 'Siram 1 baris tiap pagi (maks 2)' },
  { id: 'fence', name: 'Pagar Bambu', price: 25, desc: 'Hama -50%' },
];

export const TOOLS = [
  { id: 'hoe', name: 'Cangkul', key: '1' },
  { id: 'plant', name: 'Tanam', key: '2' },
  { id: 'water', name: 'Siram', key: '3' },
  { id: 'harvest', name: 'Panen', key: '4' },
  { id: 'uproot', name: 'Cabut Layu', key: '5' },
];

// Nasihat Nenek Sari, satu per pergantian musim (teks orisinal).
export const GRANDMA_TIPS = {
  Semi: 'Siram pagi, panen sore, nak.',
  Panas: 'Panas terik, jangan lupa sumur, nak.',
  Gugur: 'Labu dan stroberi sedang mahal, nak.',
  Dingin: 'Panen semua sebelum dingin membekukan, nak.',
};
