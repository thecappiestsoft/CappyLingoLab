/* CappyLingoLab – gwizdy, pomruki i kliknięcia tworzone w locie (Web Audio), bez plików dźwiękowych. */
(function (root) {
'use strict';
const KL = root.KL, S = KL.snd = { on: true };
let ac = null, out = null, noise = null, live = [];
const init = () => {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return ac; } const C = root.AudioContext || root.webkitAudioContext; if (!C) return null;
  ac = new C(); const comp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = 0.8; out.connect(comp); comp.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return ac;
};
S.unlock = init;
const env = (t, d, v, a, r) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, Math.max(t + a, t + d - r)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); return g; };
const osc = (type, t, d, f, g, to) => { const o = ac.createOscillator(); o.type = type; f.length === 1 ? o.frequency.setValueAtTime(f[0], t) : o.frequency.setValueCurveAtTime(curve(f), t, d); o.connect(g); g.connect(to || out); o.start(t); o.stop(t + d + 0.02); live.push(o); o.onended = () => { live = live.filter(x => x !== o); }; return o; };
const curve = f => { const n = 48, a = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i / (n - 1) * (f.length - 1), k = Math.min(f.length - 2, Math.floor(p)), q = (1 - Math.cos((p - k) * Math.PI)) / 2; a[i] = f[k] * (1 - q) + f[k + 1] * q; } return a; };
const hiss = (t, d, freq, q, v, type) => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q; const g = env(t, d, v, 0.004, d * 0.8); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02); live.push(s); s.onended = () => { live = live.filter(x => x !== s); }; };

const phon = (id, t, m) => {
  const p = KL.PHON[id], d = p.d;
  if (p.kind === 'whistle') { osc('sine', t, d, p.c.map(c => 720 * m * Math.pow(2, c * 1.55)), env(t, d, 0.34, 0.03, 0.07)); hiss(t, d, 2600 * m, 3, 0.02); }
  else if (p.kind === 'hum') { const f = p.c.map(c => 105 * m * Math.pow(2, c * 2.4)), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(out); osc('sawtooth', t, d, f, env(t, d, 0.3, 0.05, 0.1), lp); osc('sine', t, d, f.map(x => x * 2), env(t, d, 0.22, 0.05, 0.1)); }
  else if (p.kind === 'click') for (let i = 0; i < p.n; i++) { const q = t + i * 0.1; hiss(q, 0.05, 1500 * m, 5, 0.9); osc('sine', q, 0.07, [1250 * m, 520 * m], env(q, 0.07, 0.5, 0.002, 0.06)); }
  else if (p.kind === 'purr') { const trem = ac.createGain(), lfo = ac.createOscillator(), a = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650; trem.gain.value = 0.5; lfo.type = 'square'; lfo.frequency.value = 24; a.gain.value = 0.5; lfo.connect(a); a.connect(trem.gain); trem.connect(lp); lp.connect(out); lfo.start(t); lfo.stop(t + d); osc('sawtooth', t, d, [128 * m, 150 * m], env(t, d, 0.6, 0.03, 0.08), trem); }
  else if (p.kind === 'chirp') for (let i = 0; i < p.n; i++) { const q = t + i * 0.115; osc('triangle', q, 0.08, [2300 * m, 3500 * m], env(q, 0.08, 0.3, 0.008, 0.04)); }
  else if (p.kind === 'bubble') for (let i = 0; i < p.n; i++) { const q = t + i * 0.12, u = 1 + i * 0.22; osc('sine', q, 0.1, [260 * m * u, 420 * m * u, 980 * m * u], env(q, 0.1, 0.55, 0.01, 0.04)); }
};
S.stop = () => { live.forEach(o => { try { o.stop(); } catch (e) { /* już ucichło */ } }); live = []; };
/* mówi zdanie; zwraca rozkład w czasie, żeby scena ruszała się razem z dźwiękiem */
S.speak = (L, tokens, voice) => { const tm = KL.timing(L, tokens); S.stop(); if (S.on && init()) { const t0 = ac.currentTime + 0.05; tm.words.forEach(w => w.ph.forEach(q => phon(q.p, t0 + q.t, voice || 1))); } return tm; };
const tune = (notes, type, v, step) => notes.forEach((f, i) => { const t = ac.currentTime + 0.02 + i * step; osc(type, t, step * 1.7, [f], env(t, step * 1.7, v, 0.01, step)); });
const FX = {
  eat: () => { for (let i = 0; i < 4; i++) hiss(ac.currentTime + i * 0.16, 0.09, 1100 - i * 90, 1.2, 0.5); }, push: () => hiss(ac.currentTime, 0.8, 300, 0.8, 0.5, 'lowpass'), hug: () => tune([392, 494, 587], 'sine', 0.14, 0.13),
  hop: () => { const t = ac.currentTime; osc('sine', t, 0.5, [240, 760, 300], env(t, 0.5, 0.3, 0.02, 0.2)); }, pop: () => { const t = ac.currentTime; osc('sine', t, 0.12, [300, 900], env(t, 0.12, 0.35, 0.01, 0.06)); },
  huh: () => { const t = ac.currentTime + 0.03; osc('triangle', t, 0.5, [170, 150, 290], env(t, 0.5, 0.45, 0.05, 0.12)); }, yes: () => tune([523, 659, 784, 1047], 'triangle', 0.2, 0.1), no: () => { const t = ac.currentTime; osc('triangle', t, 0.2, [220, 190], env(t, 0.2, 0.3, 0.02, 0.08)); osc('triangle', t + 0.24, 0.3, [185, 150], env(t + 0.24, 0.3, 0.3, 0.02, 0.1)); },
  tap: () => hiss(ac.currentTime, 0.04, 900, 2, 0.25), wave: () => { const t = ac.currentTime; hiss(t, 1.7, 700, 0.5, 0.4, 'lowpass'); }, sand: () => hiss(ac.currentTime, 0.09, 3200, 0.7, 0.07), horn: () => { const t = ac.currentTime, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(out); osc('sawtooth', t, 0.45, [150, 196, 196], env(t, 0.45, 0.35, 0.06, 0.15), lp); },
  party: () => tune([523, 659, 784, 659, 784, 1047, 1319], 'triangle', 0.18, 0.13)
};
S.fx = n => { if (S.on && init() && FX[n]) FX[n](); };
})(typeof window !== 'undefined' ? window : globalThis);
