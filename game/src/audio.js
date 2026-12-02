// All sound is synthesized live with WebAudio — no audio files, no network.
// The context is created on the first key or click (browsers block audio
// before a gesture) and never created at all for staged screenshots.

export function createSfx() {
  return { ctx: null, muted: false, master: null };
}

function ensure(sfx) {
  if (sfx.ctx) return sfx.ctx;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    sfx.ctx = new Ctx();
    sfx.master = sfx.ctx.createGain();
    sfx.master.gain.value = 0.22;
    sfx.master.connect(sfx.ctx.destination);
  } catch {
    sfx.ctx = null;
  }
  return sfx.ctx;
}

export function unlockAudio(sfx) {
  const ctx = ensure(sfx);
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function toggleMute(sfx) {
  sfx.muted = !sfx.muted;
  if (sfx.master) sfx.master.gain.value = sfx.muted ? 0 : 0.22;
  return sfx.muted;
}

function tone(sfx, freq, seconds, type, slideTo) {
  if (sfx.muted) return;
  const ctx = ensure(sfx);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + seconds);
  gain.gain.setValueAtTime(0.5, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  osc.connect(gain);
  gain.connect(sfx.master);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

function noiseBurst(sfx, seconds, lowpass) {
  if (sfx.muted) return;
  const ctx = ensure(sfx);
  if (!ctx) return;
  const now = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.6, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(sfx.master);
  src.start(now);
}

export const sfxShoot = (sfx) => tone(sfx, 880, 0.07, 'square', 440);
export const sfxPop = (sfx) => { noiseBurst(sfx, 0.16, 1800); tone(sfx, 220, 0.12, 'triangle', 60); };
export const sfxGrab = (sfx) => { tone(sfx, 660, 0.09, 'sine'); setTimeout(() => tone(sfx, 990, 0.12, 'sine'), 60); };
export const sfxSurge = (sfx) => tone(sfx, 220, 0.5, 'sawtooth', 1320);
export const sfxHit = (sfx) => { noiseBurst(sfx, 0.3, 700); tone(sfx, 140, 0.35, 'sawtooth', 40); };
export const sfxShield = (sfx) => tone(sfx, 520, 0.25, 'triangle', 1040);
export const sfxWaveClear = (sfx) => { tone(sfx, 523, 0.12, 'sine'); setTimeout(() => tone(sfx, 784, 0.2, 'sine'), 110); };
export const sfxUpgrade = (sfx) => { tone(sfx, 440, 0.1, 'sine'); setTimeout(() => tone(sfx, 660, 0.1, 'sine'), 90); setTimeout(() => tone(sfx, 880, 0.18, 'sine'), 180); };
export const sfxGameOver = (sfx) => { tone(sfx, 392, 0.3, 'sawtooth', 370); setTimeout(() => tone(sfx, 311, 0.3, 'sawtooth', 294), 280); setTimeout(() => tone(sfx, 233, 0.6, 'sawtooth', 110), 560); };
