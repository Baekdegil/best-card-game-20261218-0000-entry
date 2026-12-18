// Original WebAudio synth: card snaps, hits, combos and fanfares. No audio files.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.14, type = 'sine', gain = 0.12, when = 0, slide = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  select: () => tone(660, 0.07, 'triangle', 0.06),
  play:   () => { tone(220, 0.12, 'triangle', 0.14, 0, 160); tone(880, 0.08, 'sine', 0.07, 0.03); },
  combo:  () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.11, i * 0.06)),
  hit:    () => tone(140, 0.16, 'sawtooth', 0.1, 0, -70),
  hurt:   () => tone(98, 0.28, 'sawtooth', 0.13, 0, -40),
  heal:   () => [392, 523].forEach((f, i) => tone(f, 0.18, 'sine', 0.09, i * 0.08)),
  draw:   () => tone(440, 0.09, 'triangle', 0.06, 0, 220),
  death:  () => tone(320, 0.3, 'square', 0.07, 0, -240),
  win:    () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.34, 'triangle', 0.13, i * 0.11)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, i * 0.16)),
  draft:  () => [659, 880].forEach((f, i) => tone(f, 0.2, 'sine', 0.1, i * 0.09)),
  toggleMute: () => { muted = !muted; return muted; },
  isMuted: () => muted,
};
