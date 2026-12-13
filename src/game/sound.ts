/** Tiny synthesized sound kit (no audio files needed). */
let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(v: boolean): void {
  enabled = v;
}

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number, delay = 0): void {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, vol: number, filterFreq: number, delay = 0): void {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = filterFreq;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}

export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.08, 880),
  coin: () => { tone(988, 0.08, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, undefined, 0.07); },
  upgrade: () => { tone(523, 0.08, 'triangle', 0.1); tone(659, 0.08, 'triangle', 0.1, undefined, 0.07); tone(784, 0.18, 'triangle', 0.1, undefined, 0.14); },
  error: () => tone(200, 0.15, 'sawtooth', 0.05, 140),
  kick: () => { tone(140, 0.09, 'sine', 0.35, 60); noise(0.05, 0.15, 1800); },
  pass: () => { tone(220, 0.06, 'sine', 0.2, 110); noise(0.04, 0.08, 2200); },
  tackle: () => noise(0.12, 0.25, 600),
  whistle: (long = false) => {
    const a = ac();
    if (!a) return;
    const dur = long ? 0.9 : 0.35;
    const o = a.createOscillator();
    const lfo = a.createOscillator();
    const lg = a.createGain();
    const g = a.createGain();
    o.type = 'sine';
    o.frequency.value = 2600;
    lfo.frequency.value = 28;
    lg.gain.value = 120;
    lfo.connect(lg).connect(o.frequency);
    const t = a.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
    g.gain.setValueAtTime(0.09, t + dur - 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); lfo.start(t);
    o.stop(t + dur); lfo.stop(t + dur);
  },
  goal: () => {
    noise(1.6, 0.25, 900);
    noise(1.4, 0.15, 400, 0.1);
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.09, undefined, 0.1 + i * 0.09));
  },
  conceded: () => { tone(330, 0.25, 'triangle', 0.1, 220); tone(262, 0.4, 'triangle', 0.1, 196, 0.2); },
  save: () => { noise(0.2, 0.25, 700); tone(300, 0.1, 'sine', 0.15, 500); },
  reveal: (tier: number) => {
    const base = [392, 523, 659, 784][tier] ?? 392;
    [1, 1.25, 1.5, 2].forEach((m, i) => tone(base * m, 0.25, 'triangle', 0.09, undefined, i * 0.08));
    if (tier >= 2) noise(0.8, 0.12, 3000, 0.3);
  },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'square', 0.05, undefined, i * 0.1)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.35, 'triangle', 0.08, undefined, i * 0.15)),
};
