// audio.js — semua suara disintesis WebAudio, tanpa file audio.
// Dipanggil hanya setelah interaksi pertama (kebijakan autoplay browser).

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

// Satu nada pendek: osilator + envelope turun.
function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Desir air: noise lewat filter lowpass yang menutup.
function noiseBurst(dur, vol, freq) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq, t0);
  filter.frequency.exponentialRampToValueAtTime(200, t0 + dur);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(t0);
}

export function playPlant() { tone(520, 0.12, 'sine', 0.25, 0, 760); }
export function playWater() { noiseBurst(0.35, 0.22, 1800); tone(300, 0.2, 'sine', 0.08, 0, 180); }
export function playHarvest() { tone(660, 0.1, 'triangle', 0.3, 0, 990); tone(880, 0.12, 'triangle', 0.2, 0.07); }
export function playCoin() { tone(1320, 0.09, 'sine', 0.22); tone(1760, 0.14, 'sine', 0.2, 0.08); }
export function playPest() { tone(220, 0.18, 'square', 0.12, 0, 110); }
export function playChase() { tone(440, 0.08, 'square', 0.15, 0, 660); tone(660, 0.1, 'square', 0.15, 0.07, 880); }
export function playHoe() { noiseBurst(0.12, 0.18, 700); }
export function playError() { tone(160, 0.15, 'sawtooth', 0.12, 0, 120); }
export function playRooster() { tone(880, 0.12, 'sine', 0.18, 0, 1170); tone(1170, 0.14, 'sine', 0.18, 0.12, 880); }
export function playWinChime() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'sine', 0.2, i * 0.13));
}
export function playRain() { noiseBurst(0.8, 0.08, 2500); }
