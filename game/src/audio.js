// TIDE CLASH — synthesized sound effects (WebAudio, no audio files).
// One job: every thud, whoosh, zap and jingle, built from oscillators + noise.

let ctx = null;
let muted = false;

export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { /* audio is decorative; the game plays without it */ }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function noiseBuffer(duration) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function tone(freq, endFreq, duration, type, gain) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t + duration);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

function noise(duration, filterFreq, gain, type = 'bandpass') {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(duration);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + duration);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t);
  src.stop(t + duration + 0.02);
}

export const sfx = {
  jab() { noise(0.07, 900, 0.25); tone(180, 90, 0.08, 'square', 0.12); },
  heavy() { noise(0.14, 500, 0.4); tone(120, 45, 0.18, 'sawtooth', 0.2); },
  block() { tone(320, 240, 0.06, 'square', 0.1); noise(0.05, 2400, 0.12); },
  whoosh() { noise(0.18, 1400, 0.18, 'highpass'); },
  zap() {
    tone(1400, 90, 0.22, 'sawtooth', 0.22);
    noise(0.2, 3200, 0.3, 'highpass');
  },
  wave() { noise(0.35, 700, 0.3, 'lowpass'); tone(220, 60, 0.3, 'sine', 0.18); },
  super() {
    tone(90, 40, 0.5, 'sawtooth', 0.3);
    noise(0.5, 2600, 0.35, 'highpass');
    tone(880, 1760, 0.4, 'sine', 0.08);
  },
  ko() {
    tone(220, 55, 0.6, 'sawtooth', 0.28);
    noise(0.5, 300, 0.4, 'lowpass');
  },
  round() { tone(523, 523, 0.12, 'square', 0.14); tone(784, 784, 0.22, 'square', 0.14); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => tone(f, f, 0.25, 'triangle', 0.16), i * 130);
    });
  },
  click() { tone(700, 900, 0.05, 'square', 0.08); },
};
