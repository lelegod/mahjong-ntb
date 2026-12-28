// Short table sounds made on the fly. Silent until the first tap, as phones require.
let ctx, on = true;
export const setSound = v => { on = v; };
export function wake() { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { /* no audio here */ } }
const note = (f, at, len, vol, type = 'triangle') => {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
};
const clack = (vol = 0.35, pitch = 1900) => { // a tile landing: a very short burst of filtered noise
  const n = ctx.sampleRate * 0.05 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 9);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = pitch; f.Q.value = 1.4; g.gain.value = vol; s.connect(f).connect(g).connect(ctx.destination); s.start();
};
export function play(name) {
  if (!on || !ctx || ctx.state !== 'running') return;
  if (name === 'tile') clack(); else if (name === 'mine') clack(0.5, 1400); else if (name === 'pick') clack(0.12, 2600);
  else if (name === 'call') { clack(0.5, 1100); note(330, 0, 0.18, 0.12); note(494, 0.07, 0.22, 0.12); }
  else if (name === 'turn') note(660, 0, 0.12, 0.05, 'sine');
  else if (name === 'win') [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.5, 0.13));
  else if (name === 'lose') [392, 330, 262].forEach((f, i) => note(f, i * 0.13, 0.35, 0.08));
}
