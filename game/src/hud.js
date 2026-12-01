// hud.js — semua panel antarmuka: kalender musim di atas, inventaris benih
// dan panen di bawah, koin, toolbar alat, kaleng, tombol tidur.
// Semua label BESAR dan berkontras supaya terbaca di thumbnail 768x480 (K4).

import { CROPS, SEASONS, TOOLS, UPGRADES, TARGET_COINS, TOTAL_DAYS, W } from './config.js';
import { seasonOf, seasonCalendar, weatherLabel, isMarketDay } from './seasons.js';
import { sellPrice } from './market.js';

// ---- Geometri tombol (dipakai juga oleh input.js untuk hit-test) ----
export function seedSlotRect(i) { return { x: 16 + i * 68, y: 584, w: 62, h: 96 }; }
export function harvestSlotRect(i) { return { x: 584 + (i % 4) * 74, y: 580 + Math.floor(i / 4) * 50, w: 68, h: 48 }; }
export function toolRect(i) { return { x: 892 + i * 76, y: 570, w: 72, h: 42 }; }
export function upgradeRect(i) { return { x: 892 + i * 128, y: 648, w: 120, h: 30 }; }
export function sleepRect() { return { x: 1130, y: 54, w: 134, h: 34 }; }
export function sellRect() { return { x: 782, y: 552, w: 92, h: 26 }; }
export function wellRect() { return { x: 18, y: 420, w: 136, h: 110 }; }
export function compostRect() { return { x: 1130, y: 420, w: 134, h: 110 }; }
export function marketRect() { return { x: 1130, y: 104, w: 134, h: 104 }; }

function inRect(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function hudHit(state, x, y) {
  for (let i = 0; i < 8; i++) if (inRect(seedSlotRect(i), x, y)) return { type: 'seed', id: CROPS[i].id };
  for (let i = 0; i < 8; i++) if (inRect(harvestSlotRect(i), x, y)) return { type: 'harvest', id: CROPS[i].id };
  for (let i = 0; i < 5; i++) if (inRect(toolRect(i), x, y)) return { type: 'tool', id: TOOLS[i].id };
  for (let i = 0; i < 3; i++) if (inRect(upgradeRect(i), x, y)) return { type: 'upgrade', id: UPGRADES[i].id };
  if (inRect(sleepRect(), x, y)) return { type: 'sleep' };
  if (inRect(sellRect(), x, y)) return { type: 'sell' };
  if (inRect(wellRect(), x, y)) return { type: 'well' };
  if (inRect(compostRect(), x, y)) return { type: 'compost' };
  if (inRect(marketRect(), x, y)) return { type: 'market' };
  return null;
}

function panel(ctx, x, y, w, h, fill = 'rgba(60,38,20,0.82)') {
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#f7e3b0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
}

function label(ctx, text, x, y, size, color, align = 'left', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

// ---- Bar atas: judul, kalender 28 hari, koin ----
export function drawSeasonCalendar(ctx, state) {
  const days = seasonCalendar();
  const x0 = 330;
  const y0 = 10;
  const bw = 26;
  const bh = 30;
  for (let i = 0; i < 28; i++) {
    const d = days[i];
    const x = x0 + i * (bw + 2);
    ctx.fillStyle = d.color;
    ctx.strokeStyle = d.day === state.day ? '#ffd54f' : 'rgba(60,38,20,0.6)';
    ctx.lineWidth = d.day === state.day ? 3 : 1;
    ctx.beginPath();
    ctx.roundRect(x, y0, bw, bh, 5);
    ctx.fill();
    ctx.stroke();
    label(ctx, String(d.day), x + bw / 2, y0 + bh / 2 + 1, 14, '#3a2410', 'center');
    if (d.market) {
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath();
      ctx.arc(x + bw - 4, y0 + 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const season = seasonOf(state.day);
  label(ctx, `${season.name}  ·  Hari ${state.day}/28  ·  Besok: ${weatherLabel(state.tomorrowWeather)}  ·  Target ${TARGET_COINS} koin`, x0, 62, 17, '#4a2c10');
}

export function drawCoins(ctx, state) {
  panel(ctx, 1130, 6, 134, 44, 'rgba(60,38,20,0.85)');
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath();
  ctx.arc(1152, 28, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d1f';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('K', 1152, 29);
  label(ctx, `${state.coins}`, 1172, 28, 22, '#ffd54f');
  label(ctx, 'KEBUN SENJA', 16, 26, 26, '#4a2c10');
  label(ctx, 'Warisan Nenek Sari — Desa Lembah Senja', 16, 56, 14, '#6b4423', 'left', false);
  // Tombol Tidur di bar atas (kanan) supaya tidak menabrak toolbar.
  const s = sleepRect();
  ctx.fillStyle = '#8e6cc8';
  ctx.strokeStyle = '#fff7e0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(s.x, s.y, s.w, s.h, 10);
  ctx.fill();
  ctx.stroke();
  label(ctx, 'TIDUR  [Spasi]', s.x + s.w / 2, s.y + s.h / 2 + 1, 16, '#fff7e0', 'center');
}

// ---- Inventaris benih (bawah kiri) ----
export function drawSeedInventory(ctx, state) {
  panel(ctx, 8, 544, 560, 168);
  label(ctx, 'BENIH — klik pilih alat Tanam, klik lagi untuk beli', 16, 562, 15, '#ffe9b8');
  for (let i = 0; i < 8; i++) {
    const crop = CROPS[i];
    const r = seedSlotRect(i);
    const selected = state.selectedSeed === crop.id && state.tool === 'plant';
    ctx.fillStyle = selected ? '#ffe9b8' : 'rgba(255,247,224,0.14)';
    ctx.strokeStyle = selected ? '#ffd54f' : 'rgba(255,247,224,0.4)';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    // Ikon mini tanaman.
    drawMiniCrop(ctx, crop, r.x + r.w / 2, r.y + 24);
    const shortName = crop.id === 'matahari' ? 'B.Matahari' : crop.name;
    const n = state.seeds[crop.id] || 0;
    const nameColor = selected ? '#3a2410' : '#fff7e0';
    const countColor = selected ? '#2c7a38' : (n > 0 ? '#a8e063' : '#ff8a65');
    const priceColor = selected ? '#6b4423' : '#ffe9b8';
    label(ctx, shortName, r.x + r.w / 2, r.y + 48, 11, nameColor, 'center');
    label(ctx, `x${n}`, r.x + r.w / 2, r.y + 66, 15, countColor, 'center');
    label(ctx, `${crop.seed} koin`, r.x + r.w / 2, r.y + 84, 11, priceColor, 'center', false);
  }
}

// ---- Inventaris panen (bawah tengah) ----
export function drawHarvestInventory(ctx, state) {
  panel(ctx, 576, 544, 300, 168);
  label(ctx, 'PANEN', 584, 562, 15, '#ffe9b8');
  const sell = sellRect();
  ctx.fillStyle = isMarketDay(state.day) ? '#ffb300' : '#7ec850';
  ctx.beginPath();
  ctx.roundRect(sell.x, sell.y, sell.w, sell.h, 6);
  ctx.fill();
  label(ctx, isMarketDay(state.day) ? 'JUAL +PASAR!' : 'JUAL PANEN', sell.x + sell.w / 2, sell.y + sell.h / 2, 13, '#3a2410', 'center');
  for (let i = 0; i < 8; i++) {
    const crop = CROPS[i];
    const r = harvestSlotRect(i);
    ctx.fillStyle = 'rgba(255,247,224,0.12)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    drawMiniCrop(ctx, crop, r.x + 13, r.y + 12);
    const n = state.harvest[crop.id] || 0;
    label(ctx, `x${n}`, r.x + 28, r.y + 12, 14, n > 0 ? '#a8e063' : '#ffe9b8');
    label(ctx, crop.id === 'matahari' ? 'B.Matahari' : crop.name, r.x + 4, r.y + 30, 10, '#fff7e0', 'left', false);
    label(ctx, `${sellPrice(state, crop)} koin`, r.x + 4, r.y + 42, 10, '#ffd54f', 'left', false);
  }
}

// Ikon tanaman kecil untuk slot inventaris.
export function drawMiniCrop(ctx, crop, cx, cy) {
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(cx - 6, cy + 2, 7, 9, -0.4, 0, Math.PI * 2);
  ctx.ellipse(cx + 6, cy + 2, 7, 9, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(cx, cy - 4, 8, 0, Math.PI * 2);
  ctx.fill();
}

// ---- Toolbar, kaleng, upgrade, tidur (kanan bawah) ----
export function drawToolbar(ctx, state) {
  panel(ctx, 884, 544, 388, 168);
  label(ctx, 'ALAT — klik / tombol 1-5', 892, 562, 15, '#ffe9b8');
  for (let i = 0; i < 5; i++) {
    const tool = TOOLS[i];
    const r = toolRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#ffd54f' : 'rgba(255,247,224,0.14)';
    ctx.strokeStyle = active ? '#fff7e0' : 'rgba(255,247,224,0.4)';
    ctx.lineWidth = active ? 3 : 1;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    label(ctx, tool.name, r.x + r.w / 2, r.y + 16, 12, active ? '#3a2410' : '#fff7e0', 'center');
    label(ctx, `[${tool.key}]`, r.x + r.w / 2, r.y + 34, 11, active ? '#3a2410' : '#ffe9b8', 'center', false);
  }
  // Kaleng: 10 tetes.
  label(ctx, `KALENG ${state.can}/${state.canCapacity}`, 892, 632, 14, '#bfe3ff');
  const bx = 1000;
  const by = 622;
  for (let i = 0; i < state.canCapacity; i++) {
    ctx.fillStyle = i < state.can ? '#4db2ff' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(bx + i * 13, by + 10, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Upgrade toko.
  for (let i = 0; i < 3; i++) {
    const up = UPGRADES[i];
    const r = upgradeRect(i);
    const owned = (up.id === 'can' && state.upgrades.can) || (up.id === 'fence' && state.upgrades.fence) || (up.id === 'sprinkler' && state.upgrades.sprinkler >= 2);
    ctx.fillStyle = owned ? 'rgba(126,200,80,0.5)' : 'rgba(255,247,224,0.14)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    label(ctx, owned ? `${up.name} ✓` : `${up.name} ${up.price}k`, r.x + r.w / 2, r.y + r.h / 2, 12, '#fff7e0', 'center');
  }
}

// ---- Panel ringkasan pagi & akhir ----
export function drawSummaryPanel(ctx, state) {
  ctx.fillStyle = 'rgba(30,18,8,0.55)';
  ctx.fillRect(0, 0, W, 720);
  panel(ctx, 390, 220, 500, 240, 'rgba(60,38,20,0.95)');
  const s = state.summary || { harvestedToday: 0, wiltedToday: 0, rained: false, grown: 0 };
  label(ctx, `PAGI HARI KE-${state.day}`, 640, 252, 26, '#ffd54f', 'center');
  label(ctx, s.rained ? 'Hujan semalam menyiram semua bedeng!' : 'Malam cerah — tanaman tumbuh.', 640, 290, 16, '#fff7e0', 'center', false);
  label(ctx, `Tanaman tumbuh: ${s.grown}  ·  Layu semalam: ${s.wiltedToday}`, 640, 322, 16, '#ffe9b8', 'center', false);
  label(ctx, `Koin: ${state.coins} / ${TARGET_COINS}  ·  Total panen: ${state.stats.harvested}`, 640, 352, 16, '#ffe9b8', 'center', false);
  if (state.day === TOTAL_DAYS) label(ctx, 'Hari ini Festival Panen! Capai 1.200 koin!', 640, 384, 16, '#ffd54f', 'center');
  label(ctx, 'Klik di mana saja untuk lanjut', 640, 424, 14, '#fff7e0', 'center', false);
}

export function drawWinLose(ctx, state) {
  ctx.fillStyle = state.phase === 'win' ? 'rgba(255,180,60,0.35)' : 'rgba(40,20,10,0.6)';
  ctx.fillRect(0, 0, W, 720);
  panel(ctx, 340, 150, 600, 380, 'rgba(60,38,20,0.96)');
  if (state.phase === 'win') {
    label(ctx, 'FESTIVAL PANEN!', 640, 200, 44, '#ffd54f', 'center');
    label(ctx, `${state.coins} KOIN — TARGET ${TARGET_COINS} TERCAPAI!`, 640, 252, 22, '#fff7e0', 'center');
    label(ctx, 'Desa Lembah Senja merayakan panen Rani!', 640, 288, 17, '#ffe9b8', 'center', false);
  } else {
    label(ctx, 'KEBUN DISITA TENGKULAK', 640, 200, 34, '#ff8a65', 'center');
    label(ctx, `${state.coins} koin — kurang dari target ${TARGET_COINS}.`, 640, 252, 20, '#fff7e0', 'center');
    label(ctx, 'Nenek Sari: "Coba lagi, nak. Kebun sabar menunggu."', 640, 288, 16, '#ffe9b8', 'center', false);
  }
  label(ctx, `28 hari  ·  ${state.stats.harvested} panen  ·  ${state.stats.wilted} layu  ·  ${state.stats.pestsChased} hama diusir`, 640, 340, 16, '#ffe9b8', 'center', false);
  label(ctx, 'R = Main Lagi', 640, 400, 16, '#fff7e0', 'center');
  label(ctx, 'Nasihat Nenek Sari: "Siram pagi, panen sore, nak."', 640, 470, 15, '#ffe9b8', 'center', false);
}
