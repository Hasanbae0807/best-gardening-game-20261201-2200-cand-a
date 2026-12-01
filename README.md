# KEBUN SENJA: Warisan Nenek Sari

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Hasanbae0807/best-gardening-game-20261201-2200-cand-a/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Hasanbae0807/best-gardening-game-20261201-2200-cand-a/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Game berkebun 2D untuk lomba make.fun **"Make the best gardening game"
(best-gardening-game-20261201-2200)**. Rani (21) mewarisi kebun Nenek Sari di
Desa Lembah Senja dan harus mengumpulkan **1.200 koin sebelum Festival Panen
hari ke-28** — 8 tanaman di 4 musim, 24 bedeng, 5 tahap tumbuh, air dan
kesuburan tanah yang terbawa antar-hari, hama ulat dan burung pipit, lebah
penjaga, pasar minggu, dan kalender musim yang selalu di layar.

Semua nama, karakter, cerita, dan art 100% orisinal — dibuat dari kode,
tanpa aset luar.

## Main

```sh
node serve.ts
# buka http://localhost:8080
# atau buka langsung game/index.html di desktop Chrome
```

## Kontrol

- **Mouse** klik bedeng = aksi alat terpilih · klik tokoh/area = Rani berjalan ke situ
- **1–5** ganti alat (cangkul, tanam, siram, panen, cabut layu) · **Spasi** tidur /
  akhiri hari · **P/Esc** pause · **M** bisu

## Sistem

- **8 tanaman, jadwal panen beda:** selada 2 hari, wortel 3, tomat 4, cabai 4,
  jagung 5, stroberi 5, labu 6, bunga matahari 7 — tiap tanaman 5 tahap tumbuh,
  telat panen 3 hari jadi layu.
- **Afinitas musim:** di musim favorit tanaman tumbuh 1 hari lebih cepat dan
  harga jual +50% — pilih tanam cepat sekarang atau tunggu musim favorit.
- **Air & tanah antar-hari:** kelembapan 0–100 dan kesuburan 0–100 per bedeng;
  kaleng siram 10 siraman, isi ulang gratis di sumur; hujan menyiram semua
  bedeng; kompos memulihkan kesuburan +40.
- **Hama & penjaga:** ulat makan tomat/cabai, burung pipit makan stroberi
  matang — usir dengan klik; tiap bunga matahari dewasa menarik 1 lebah yang
  mengusir ulat di bedeng tetangga.
- **Pasar Minggu (hari 7/14/21/28):** jual panen, harga +25% untuk 2 tanaman
  langka tiap minggunya.

## Struktur source

`game/src/` — satu file satu job: `config.js`, `random.js` (RNG seeded),
`audio.js` (synth WebAudio), `seasons.js` (`seasonCalendar`, `seasonBonus`),
`soil.js` (`waterBed`, `soilMoisture`, `soilFertility`, `compost`),
`crops.js` (`growCrop`), `pests.js` (`spawnCaterpillar`, `sparrow`, `beeGuard`),
`market.js` (`sellHarvest`), `player.js`, `tools.js`, `day.js` (`endDay`),
`hud.js` (`drawSeasonCalendar`, `drawSeedInventory`, `drawHarvestInventory`),
`input.js`, `render.js`, `shots.js` (staging `?shot=`), `main.js`.

## Lisensi

MIT — lihat `LICENSE`.
