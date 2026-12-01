// market.js — ekonomi: jual panen, pasar minggu, harga musiman.
// Jual kapan saja di harga normal; di pasar minggu (hari 7/14/21/28) dua
// tanaman langka naik +25%. Di musim favorit tanaman, harga +50%.

import { CROPS, MARKET_BONUS, SEASON_PRICE_BONUS } from './config.js';
import { seasonOf, isMarketDay } from './seasons.js';
import { playCoin } from './audio.js';

// Jual semua hasil panen di inventaris. Mengembalikan koin yang didapat.
export function sellHarvest(state) {
  let earned = 0;
  let sold = 0;
  const season = seasonOf(state.day);
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] || 0;
    if (n <= 0) continue;
    let price = crop.price;
    if (crop.season === season.name) price = Math.round(price * (1 + SEASON_PRICE_BONUS));
    if (isMarketDay(state.day) && state.marketRare.includes(crop.id)) {
      price = Math.round(price * (1 + MARKET_BONUS));
    }
    earned += price * n;
    sold += n;
    state.harvest[crop.id] = 0;
  }
  if (sold > 0) {
    state.coins += earned;
    state.stats.earned = (state.stats.earned || 0) + earned;
    state.floats.push({ x: 640, y: 300, text: `+${earned} KOIN`, color: '#ffd54f', t: 0 });
    playCoin();
  }
  return { earned, sold };
}

// Harga jual satu tanaman hari ini (untuk label inventaris).
export function sellPrice(state, crop) {
  const season = seasonOf(state.day);
  let price = crop.price;
  if (crop.season === season.name) price = Math.round(price * (1 + SEASON_PRICE_BONUS));
  if (isMarketDay(state.day) && state.marketRare.includes(crop.id)) {
    price = Math.round(price * (1 + MARKET_BONUS));
  }
  return price;
}

// Dua tanaman langka minggu ini (acak, ditandai di kalender & pasar).
export function rollMarketRare(rng) {
  const ids = CROPS.map((c) => c.id);
  const a = ids.splice(Math.floor(rng() * ids.length), 1)[0];
  const b = ids.splice(Math.floor(rng() * ids.length), 1)[0];
  return [a, b];
}

// Beli satu benih (dipakai dari menu benih / klik inventaris benih).
export function buySeed(state, cropId) {
  const crop = CROPS.find((c) => c.id === cropId);
  if (!crop) return false;
  if (state.coins < crop.seed) return false;
  state.coins -= crop.seed;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  playCoin();
  return true;
}

// Beli upgrade toko (kaleng besar / sprinkler / pagar bambu).
export function buyUpgrade(state, id) {
  const price = { can: 30, sprinkler: 60, fence: 25 }[id];
  if (price === undefined) return false;
  if (state.coins < price) return false;
  if (id === 'can' && state.upgrades.can) return false;
  if (id === 'fence' && state.upgrades.fence) return false;
  if (id === 'sprinkler' && state.upgrades.sprinkler >= 2) return false;
  state.coins -= price;
  if (id === 'can') {
    state.upgrades.can = true;
    state.canCapacity = 15;
    state.can = 15;
  } else if (id === 'fence') {
    state.upgrades.fence = true;
  } else {
    state.upgrades.sprinkler += 1;
  }
  playCoin();
  return true;
}
