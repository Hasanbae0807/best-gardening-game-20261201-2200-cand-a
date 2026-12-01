// render.js — menggambar seluruh kebun di canvas 2D: langit senja, bedeng,
// tanaman di 5 tahap tumbuh, Rani dengan kaleng siramnya, sumur, pasar,
// hujan, malam, dan partikel. Semua art dari kode (tanpa aset luar).

import { W, H, CROPS, BED_W, BED_H, GRID_X, GRID_Y, GAP_X, GAP_Y, COLS, ROWS, SEASONS } from './config.js';
import { seasonOf } from './seasons.js';
import { drawSeasonCalendar, drawCoins, drawSeedInventory, drawHarvestInventory, drawToolbar, drawSummaryPanel, drawWinLose } from './hud.js';
import { stageName } from './crops.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// Langit senja: gradasi jingga-keemasan sesuai musim (terang-cukup, K4).
export function drawSky(ctx, state) {
  const season = seasonOf(state.day);
  const g = ctx.createLinearGradient(0, 0, 0, 100);
  g.addColorStop(0, season.sky);
  g.addColorStop(1, '#fff3d6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 100);
  // Matahari senja (di celah antara judul dan kalender).
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath();
  ctx.arc(302, 30, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,223,107,0.35)';
  ctx.beginPath();
  ctx.arc(302, 30, 29, 0, Math.PI * 2);
  ctx.fill();
}

// Gambar satu tanaman menurut tahapnya (bentuk + warna beda tiap tahap).
export function drawCrop(ctx, bed) {
  const crop = CROPS.find((c) => c.id === bed.crop);
  if (!crop) return;
  const cx = bed.x + BED_W / 2;
  const base = bed.y + BED_H - 16;
  const stage = bed.stage;
  const wilted = bed.wilted;
  const leaf = wilted ? '#8a6d3b' : crop.leaf;
  const fruit = wilted ? '#a08050' : crop.fruit;

  if (stage === 0) {
    // Benih: tiga titik coklat di tanah.
    ctx.fillStyle = '#5d3a1a';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    // Kecambah: dua daun kecil.
    ctx.fillStyle = leaf;
    for (const dx of [-10, 10]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, base - 10, 6, 10, dx > 0 ? 0.5 : -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 2) {
    // Muda: semak daun kecil.
    ctx.fillStyle = leaf;
    for (const [dx, dy, r] of [[-14, -8, 9], [0, -14, 10], [14, -8, 9], [-7, -4, 8], [7, -4, 8]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, base + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Dewasa (3) & berbuah (4): batang + daun + buah khas tiap tanaman.
  const tall = crop.id === 'jagung' || crop.id === 'matahari';
  const h = stage === 4 ? (tall ? 62 : 44) : (tall ? 46 : 32);
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.lineTo(cx, base - h);
  ctx.stroke();
  ctx.fillStyle = leaf;
  for (const [dx, dy] of [[-16, -h * 0.45], [16, -h * 0.6], [-12, -h * 0.8], [12, -h * 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, base + dy, 12, 6, dx > 0 ? 0.5 : -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 4) drawFruit(ctx, crop, cx, base - h, fruit);
}

function drawFruit(ctx, crop, cx, top, fruit) {
  ctx.fillStyle = fruit;
  if (crop.id === 'matahari') {
    // Bunga kuning raksasa.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 16, top - 6 + Math.sin(a) * 16, 9, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath();
    ctx.arc(cx, top - 6, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'labu') {
    ctx.beginPath();
    ctx.ellipse(cx, top + 8, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(cx, top + 8, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'jagung') {
    ctx.beginPath();
    ctx.ellipse(cx, top - 2, 10, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.ellipse(cx - 4, top - 2, 3, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'wortel') {
    ctx.beginPath();
    ctx.moveTo(cx - 7, top + 16);
    ctx.lineTo(cx + 7, top + 16);
    ctx.lineTo(cx, top + 30);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'cabai') {
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, top + 6, 4, 11, dx === 0 ? 0 : dx * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'stroberi') {
    for (const [dx, dy] of [[-14, 2], [0, -4], [14, 2]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, top + dy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    for (const dx of [-20, 20]) {
      ctx.beginPath();
      ctx.arc(cx + dx, top - 10, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'selada') {
    ctx.fillStyle = '#a8e063';
    for (const [dx, dy, r] of [[-10, 4, 10], [0, -2, 11], [10, 4, 10]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, top + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Tomat: buah merah bulat.
    for (const [dx, dy] of [[-14, 0], [0, -8], [14, 0]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, top + dy, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Hama di atas bedeng: ulat hijau beruas / burung pipit abu-abu.
function drawPest(ctx, bed) {
  if (!bed.pest) return;
  const cx = bed.x + BED_W / 2;
  const cy = bed.y + 26;
  if (bed.pest === 'ulat') {
    ctx.fillStyle = '#7ed957';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(cx - 18 + i * 11, cy + Math.sin(i * 1.2) * 3, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(cx + 16, cy - 3, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#9aa5b1';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 12, cy - 6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(cx + 17, cy - 7);
    ctx.lineTo(cx + 24, cy - 4);
    ctx.lineTo(cx + 17, cy - 3);
    ctx.closePath();
    ctx.fill();
  }
}

// Bar kelembapan (biru) + kesuburan (hijau) di tepi atas bedeng.
function drawBedBars(ctx, bed) {
  const bx = bed.x + 6;
  const by = bed.y + 4;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(bx, by, 60, 6);
  ctx.fillStyle = '#4db2ff';
  ctx.fillRect(bx, by, 60 * (bed.moisture / 100), 6);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(bx, by + 8, 60, 6);
  ctx.fillStyle = '#7ec850';
  ctx.fillRect(bx, by + 8, 60 * (bed.fertility / 100), 6);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('AIR', bx + 64, by + 3);
  ctx.fillText('SUBUR', bx + 64, by + 11);
}

function drawBed(ctx, bed, state) {
  const hover = state.hoverBed === bed;
  ctx.fillStyle = bed.tilled ? '#a9743f' : '#8a6b45';
  ctx.strokeStyle = hover ? '#ffd54f' : '#7a5230';
  ctx.lineWidth = hover ? 3 : 2;
  roundRect(ctx, bed.x, bed.y, BED_W, BED_H, 10);
  ctx.fill();
  ctx.stroke();
  if (bed.tilled) {
    // Alur tanah.
    ctx.strokeStyle = 'rgba(90,50,20,0.5)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(bed.x + 8, bed.y + i * 22);
      ctx.lineTo(bed.x + BED_W - 8, bed.y + i * 22);
      ctx.stroke();
    }
    drawBedBars(ctx, bed);
    drawCrop(ctx, bed);
    drawPest(ctx, bed);
    if (bed.beeBoost) {
      ctx.fillStyle = '#ffd54f';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('LEBAH+', bed.x + BED_W - 6, bed.y + BED_H - 8);
    }
    if (bed.wilted) {
      ctx.fillStyle = 'rgba(120,70,20,0.55)';
      roundRect(ctx, bed.x, bed.y, BED_W, BED_H, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LAYU — CABUT!', bed.x + BED_W / 2, bed.y + BED_H - 8);
    } else if (bed.crop) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(stageName(bed.stage), bed.x + 8, bed.y + BED_H - 8);
    }
  } else {
    ctx.fillStyle = 'rgba(255,247,224,0.75)';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TANAH LIAR', bed.x + BED_W / 2, bed.y + BED_H / 2 - 8);
    ctx.font = '10px sans-serif';
    ctx.fillText('Cangkul [1]', bed.x + BED_W / 2, bed.y + BED_H / 2 + 10);
  }
}

// Rani: topi jerami, gaun, SELALU pegang kaleng siram hijau di tangan.
function drawPlayer(ctx, state) {
  const p = state.player;
  const bob = Math.sin(p.step) * (p.tx !== null ? 2 : 0);
  const x = p.x;
  const y = p.y + bob;
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(x, p.y + 26, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Gaun.
  ctx.fillStyle = '#e7546b';
  ctx.beginPath();
  ctx.moveTo(x, y - 6);
  ctx.lineTo(x - 13, y + 22);
  ctx.lineTo(x + 13, y + 22);
  ctx.closePath();
  ctx.fill();
  // Kepala + topi jerami.
  ctx.fillStyle = '#ffcf9e';
  ctx.beginPath();
  ctx.arc(x, y - 16, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 24, 9, Math.PI, 0);
  ctx.fill();
  // Kaleng siram hijau di tangan kanan (arah hadap).
  const handX = x + 14 * p.facing;
  const handY = y - 2;
  ctx.fillStyle = '#3f9e4d';
  roundRect(ctx, handX - 10, handY - 8, 20, 14, 4);
  ctx.fill();
  ctx.strokeStyle = '#2c7a38';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(handX + 10, handY - 4);
  ctx.lineTo(handX + 20 * p.facing, handY + 2);
  ctx.stroke();
  // Tetes air saat menyiram.
  if (p.watering > 0) {
    ctx.fillStyle = '#4db2ff';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(handX + 22 * p.facing + i * 3, handY + 8 + i * 6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Sumur (isi ulang kaleng), tumpukan kompos, pasar minggu, rumah, pohon, pagar.
function drawProps(ctx, state) {
  // Rumah Nenek Sari (kiri atas).
  ctx.fillStyle = '#c98a4b';
  ctx.fillRect(22, 150, 110, 56);
  ctx.fillStyle = '#a34a2a';
  ctx.beginPath();
  ctx.moveTo(14, 152);
  ctx.lineTo(77, 116);
  ctx.lineTo(140, 152);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(66, 172, 22, 34);
  ctx.fillStyle = '#ffe9b8';
  ctx.fillRect(34, 164, 18, 16);
  ctx.fillRect(102, 164, 18, 16);
  ctx.fillStyle = '#3a2410';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RUMAH NENEK', 77, 216);

  // Pohon mangga (digeser ke bawah supaya tidak menutup label rumah).
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(60, 290, 16, 60);
  ctx.fillStyle = '#4e9a51';
  for (const [dx, dy, r] of [[-24, -14, 26], [20, -18, 28], [0, -34, 30]]) {
    ctx.beginPath();
    ctx.arc(68 + dx, 298 + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sumur (kiri bawah).
  ctx.fillStyle = '#9a9a9a';
  ctx.beginPath();
  ctx.arc(86, 480, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.arc(86, 480, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a34a2a';
  ctx.fillRect(52, 428, 68, 10);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(56, 438, 8, 26);
  ctx.fillRect(108, 438, 8, 26);
  ctx.fillStyle = '#3a2410';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUMUR — ISI KALENG', 86, 522);
  ctx.fillStyle = '#5d3a1a';
  ctx.font = '11px sans-serif';
  ctx.fillText('klik sumur = kaleng penuh', 86, 538);

  // Pasar minggu (kanan atas).
  const open = [7, 14, 21, 28].includes(state.day);
  ctx.fillStyle = open ? '#ffb300' : '#b8a88a';
  ctx.beginPath();
  ctx.moveTo(1130, 150);
  ctx.lineTo(1197, 110);
  ctx.lineTo(1264, 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff7e0';
  ctx.fillRect(1140, 150, 114, 46);
  ctx.fillStyle = '#3a2410';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PASAR MINGGU', 1197, 168);
  ctx.font = '12px sans-serif';
  ctx.fillText(open ? 'BUKA! Jual +25% langka' : 'Buka hari 7/14/21/28', 1197, 188);
  if (open) {
    ctx.fillStyle = '#e7546b';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Langka: ' + state.marketRare.map((id) => CROPS.find((c) => c.id === id).name).join(' & '), 1197, 206);
  }

  // Tumpukan kompos (kanan bawah).
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath();
  ctx.moveTo(1138, 500);
  ctx.lineTo(1170, 440);
  ctx.lineTo(1224, 440);
  ctx.lineTo(1256, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  for (const [dx, dy] of [[-8, -8], [8, -14], [0, -4]]) {
    ctx.beginPath();
    ctx.ellipse(1197 + dx, 452 + dy, 8, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2410';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`KOMPOS x${state.compost}`, 1197, 530);

  // Pagar bambu di atas kebun.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(GRID_X - 8, 92);
  ctx.lineTo(GRID_X + 6 * BED_W + 5 * GAP_X + 8, 92);
  ctx.stroke();
  for (let i = 0; i <= 12; i++) {
    const x = GRID_X - 8 + i * ((6 * BED_W + 5 * GAP_X + 16) / 12);
    ctx.beginPath();
    ctx.moveTo(x, 84);
    ctx.lineTo(x, 100);
    ctx.stroke();
  }
}

function drawRain(ctx, state) {
  if (state.weather !== 'rain') return;
  ctx.strokeStyle = 'rgba(120,180,255,0.55)';
  ctx.lineWidth = 2;
  const t = state.time * 900;
  for (let i = 0; i < 70; i++) {
    const x = ((i * 173 + t) % 1400) - 60;
    const y = ((i * 97 + t * 1.4) % 760) - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 18);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(60,38,20,0.8)';
  ctx.beginPath();
  ctx.roundRect(10, 360, 152, 50, 8);
  ctx.fill();
  ctx.fillStyle = '#bfe3ff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HUJAN!', 86, 380);
  ctx.fillStyle = '#fff';
  ctx.font = '11px sans-serif';
  ctx.fillText('Semua bedeng +10 air', 86, 398);
}

function drawBees(ctx, state) {
  for (const bee of state.bees) {
    const wob = Math.sin(state.time * 6 + bee.x) * 6;
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(bee.x + wob, bee.y - 20 + Math.cos(state.time * 8) * 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(bee.x + wob - 4, bee.y - 22, 8, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.ellipse(bee.x + wob - 3, bee.y - 28, 5, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFloats(ctx, state) {
  if (state.shotMode) return; // float text dimatikan di mode shot
  ctx.textAlign = 'center';
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(f.text, f.x, f.y - f.t * 40);
  }
  ctx.globalAlpha = 1;
}

function drawNight(ctx, state) {
  ctx.fillStyle = `rgba(10,10,40,${Math.min(0.72, state.nightT * 0.5)})`;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 60; i++) {
    const x = (i * 211) % W;
    const y = (i * 137) % 300;
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(state.time * 2 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Malam... tanaman tumbuh...', 640, 360);
  // Kunang-kunang.
  ctx.fillStyle = '#d8ff7a';
  for (let i = 0; i < 12; i++) {
    const x = 200 + ((i * 89 + state.time * 30) % 880);
    const y = 200 + ((i * 53 + Math.sin(state.time + i) * 30) % 300);
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(state.time * 3 + i * 2);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Gambar utama: dipanggil tiap frame.
export function render(ctx, state) {
  drawSky(ctx, state);
  // Tanah kebun.
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(0, 96, W, 448);
  drawProps(ctx, state);
  for (const bed of state.beds) drawBed(ctx, bed, state);
  drawBees(ctx, state);
  drawPlayer(ctx, state);
  drawRain(ctx, state);
  // Partikel (tetes air).
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  drawFloats(ctx, state);
  // HUD.
  drawSeasonCalendar(ctx, state);
  drawCoins(ctx, state);
  drawSeedInventory(ctx, state);
  drawHarvestInventory(ctx, state);
  drawToolbar(ctx, state);
  // Nasihat Nenek Sari saat musim berganti (kecuali mode shot).
  if (!state.shotMode && state.tip) {
    ctx.fillStyle = 'rgba(60,38,20,0.85)';
    roundRect(ctx, 340, 96, 600, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'italic 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Nenek Sari: "${state.tip}"`, 640, 114);
  }
  if (state.phase === 'night') drawNight(ctx, state);
  if (state.phase === 'summary') drawSummaryPanel(ctx, state);
  if (state.phase === 'win' || state.phase === 'lose') drawWinLose(ctx, state);
  if (state.paused) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('JEDA — tekan P untuk lanjut', 640, 360);
  }
}
