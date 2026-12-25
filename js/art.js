/* CappyLingoLab – wycinanki z papieru: kapibary, kaczka, przedmioty, łąki i muszle. Scena jest czystą funkcją czasu. */
(function (root) {
'use strict';
const KL = root.KL, A = KL.art = {}, TAU = Math.PI * 2;
const PP = {}, path = d => PP[d] || (PP[d] = new Path2D(d));
/* każdy kształt ma pod sobą cień, jak przyklejony kawałek papieru */
const cut = (x, d, fill, sh) => { const p = typeof d === 'string' ? path(d) : d; if (sh !== 0) { x.save(); x.translate(1.6, 2.6); x.fillStyle = 'rgba(38,22,10,.2)'; x.fill(p); x.restore(); } x.fillStyle = fill; x.fill(p); };
const ell = (cx, cy, rx, ry, rot) => { const p = new Path2D(); p.ellipse(cx, cy, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); return p; };
const line = (x, d, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(typeof d === 'string' ? path(d) : d); };
const eye = (x, cx, cy, r, mood) => { if (mood === 'joy') return line(x, `M${cx - r} ${cy + 1}q${r} ${-r * 1.6} ${r * 2} 0`, '#2a1a12', 2.4); if (mood === 'shut') return line(x, `M${cx - r} ${cy}q${r} ${r * 1.2} ${r * 2} 0`, '#2a1a12', 2.4); if (mood === 'wide') { cut(x, ell(cx, cy, r * 1.9, r * 1.9), '#fff', 0); } cut(x, ell(cx, cy, r, r), '#2a1a12', 0); cut(x, ell(cx + r * 0.3, cy - r * 0.35, r * 0.35, r * 0.35), '#fff', 0); };

const CAPY = { red: ['#a8683c', '#8a5230', '#6c3d22'], cream: ['#ecd0a2', '#d5b383', '#a98355'], elder: ['#8d7a68', '#74634f', '#544636'] };
const capy = (x, id, o) => {
  const [c, d, k] = CAPY[id], w = o.walk || 0, L = (px, f, col) => cut(x, `M${px - 8} -28h17v24q0 5 -5 5h-9q-3 0 -3 -5z`, col, 0), leg = (px, ph, col) => { x.save(); x.translate(Math.sin(w + ph) * (w ? 7 : 0), Math.min(0, Math.cos(w + ph) * (w ? -5 : 0))); L(px, 0, col); x.restore(); };
  if (!o.sit) { leg(-30, 0, k); leg(26, 2.2, k); }
  x.save(); if (o.belly) { x.translate(-6, -16); x.scale(1 + o.belly * 0.12, 1 + o.belly * 0.3); x.translate(6, 16); }
  cut(x, 'M-64 -44C-68 -80 -34 -92 4 -89C38 -87 50 -72 49 -42C48 -18 34 -12 0 -12C-44 -12 -60 -18 -64 -44z', c); cut(x, 'M-58 -34C-48 -14 32 -8 46 -34C48 -16 34 -12 0 -12C-40 -12 -54 -18 -58 -34z', d, 0); x.restore();
  if (o.sit) { cut(x, ell(-34, -8, 20, 9), k); cut(x, ell(30, -8, 14, 8), k); } else { leg(-44, 3.1, d); leg(38, 5.2, d); }
  x.save(); x.translate(26, -72); x.rotate(o.head || 0); const m = o.mouth || 0;
  cut(x, ell(4, -36, 8, 9, -0.3), k); if (m > 0.05) cut(x, `M20 0C30 ${8 + m * 20} 60 ${10 + m * 24} 66 ${2 + m * 16}L64 -14L24 -14z`, k, 0), cut(x, `M30 0C38 ${4 + m * 13} 56 ${6 + m * 14} 60 ${m * 11}L60 -12L30 -12z`, '#c4453f', 0);
  cut(x, 'M-8 -12C-8 -40 14 -50 36 -48C60 -47 74 -40 75 -22C76 -6 68 0 52 1C30 2 14 20 2 14C-6 10 -8 0 -8 -12z', c); cut(x, 'M60 -45C70 -42 76 -34 75 -20C74 -8 68 -1 58 0C64 -14 64 -30 60 -45z', d, 0);
  cut(x, ell(14, -44, 8, 9, -0.2), d); cut(x, ell(14, -43, 4, 5, -0.2), k, 0); cut(x, ell(69, -33, 2.6, 3.6, 0.3), k, 0); if (m <= 0.05) line(x, 'M66 -10q-9 5 -18 1', k, 2.4); eye(x, 38, -30, 4.4, o.mood);
  if (id === 'cream') { x.save(); x.translate(10, -54); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; cut(x, ell(Math.cos(a) * 8, Math.sin(a) * 8, 6.5, 6.5), '#4f7fd6', 0); } cut(x, ell(0, 0, 5, 5), '#ffd45e', 0); x.restore(); }
  if (id === 'elder') { cut(x, 'M-20 -46C0 -56 40 -58 60 -48C52 -40 0 -38 -20 -46z', '#e2b04e'); cut(x, 'M0 -50C0 -76 38 -78 42 -52C30 -46 12 -46 0 -50z', '#edc46a'); line(x, 'M1 -53q20 6 40 -1', '#b5493a', 5); line(x, 'M52 -4q3 8 0 14M58 -5q4 7 2 12', '#e8ddcc', 2); }
  x.restore();
  if (id === 'red') { cut(x, 'M10 -84C22 -70 34 -58 50 -52L46 -42C28 -46 14 -58 2 -76z', '#d8412f'); cut(x, 'M16 -66L2 -30L14 -28L26 -56z', '#b93224'); }
};
const duck = (x, o) => {
  const w = o.walk || 0; if (!o.sit) for (const [px, ph] of [[-8, 0], [10, 3.1]]) { const s = w ? Math.sin(w + ph) * 6 : 0; line(x, `M${px} -16L${px + s} -2l9 1`, '#e58a1f', 5); }
  x.save(); if (o.belly) { x.translate(0, -14); x.scale(1 + o.belly * 0.15, 1 + o.belly * 0.35); x.translate(0, 14); }
  cut(x, 'M-58 -56C-46 -46 -30 -56 0 -56C34 -58 46 -44 40 -28C34 -12 12 -10 -8 -11C-40 -12 -54 -30 -58 -56z', '#f3ead8'); cut(x, 'M-30 -44C-14 -52 12 -50 20 -40C12 -24 -20 -22 -30 -44z', '#c9b79a'); cut(x, 'M22 -56C36 -54 44 -42 38 -28C30 -30 20 -42 22 -56z', '#9a5a36', 0); x.restore();
  x.save(); x.translate(28, -48); x.rotate(o.head || 0); const m = o.mouth || 0; cut(x, 'M-10 2C-14 -20 -8 -46 10 -48C28 -48 32 -30 24 -18C18 -8 16 0 14 6z', '#1f7a5c'); line(x, 'M-9 -2q12 7 23 2', '#fff', 4.5);
  cut(x, `M22 -28L48 ${-24 + m * 14}L24 ${-20 + m * 10}z`, '#d97a14', 0); cut(x, `M22 -40C32 -40 46 -34 50 ${-28 - m * 8}L22 -26z`, '#f7a72e'); eye(x, 14, -34, 3.8, o.mood); x.restore();
};
const limbs = (x, o, h) => { const w = o.walk || 0; for (const [px, ph] of [[-13, 0], [13, 3.1]]) { const s = w ? Math.sin(w + ph) * 8 : 0; line(x, `M${px} -18L${px + s} -2h8`, '#3b2618', 5); } };
const face = (x, o, cx, cy) => { eye(x, cx - 9, cy, 4, o.mood); eye(x, cx + 10, cy, 4, o.mood); const m = o.mouth || 0; if (m > 0.05) cut(x, ell(cx + 1, cy + 12 + m * 6, 6 + m * 9, 3 + m * 12), '#5b1f1a', 0); else line(x, `M${cx - 6} ${cy + 10}q7 6 14 0`, '#3b1a12', 2.6); };
const ITEM = {
  melon: (x, o) => { cut(x, ell(0, -36, 42, 35), '#3f8f46'); x.save(); x.clip(ell(0, -36, 42, 35)); for (const i of [-30, -11, 10, 31]) line(x, `M${i} -74q${i * 0.45 - 6} 12 ${i * 0.3} 20t${i * 0.1} 22t${-i * 0.4} 36`, '#24602f', 7); cut(x, ell(-14, -54, 14, 7, -0.5), 'rgba(255,255,255,.18)', 0); x.restore(); line(x, 'M2 -70q2 -10 12 -10', '#7a5a2c', 5); if (o.alive) face(x, o, 4, -44); },
  stone: (x, o) => { cut(x, 'M-46 -6C-52 -30 -34 -54 -8 -56C20 -60 48 -40 48 -14C48 0 40 0 20 0L-30 0C-40 0 -44 0 -46 -6z', '#8f959c'); cut(x, 'M-34 -30C-26 -46 -8 -50 8 -48C0 -38 -20 -32 -34 -30z', '#aeb4ba', 0); line(x, 'M14 -14l12 6M-20 -12l8 -5', '#6e747b', 3); if (o.alive) face(x, o, 4, -34); },
  flower: (x, o) => { line(x, 'M0 0C-4 -20 4 -34 0 -54', '#3f7d3c', 7); cut(x, 'M0 -14C-20 -34 -34 -26 -34 -20C-28 -8 -12 -6 0 -14z', '#4f9a49'); cut(x, 'M0 -20C18 -38 32 -30 33 -24C28 -12 12 -12 0 -20z', '#4f9a49'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2; cut(x, ell(Math.cos(a) * 19, -72 + Math.sin(a) * 19, 14, 10, a), i % 2 ? '#f2709c' : '#e85a88'); } cut(x, ell(0, -72, 14, 14), '#ffce47'); if (o.alive) face(x, o, 0, -75); },
  shroom: (x, o) => { cut(x, 'M-15 -44C-13 -24 -18 -8 -22 0L22 0C18 -8 13 -24 15 -44z', '#f4e6cc'); cut(x, 'M-46 -40C-46 -72 -22 -86 0 -86C24 -86 46 -72 46 -40C30 -32 -30 -32 -46 -40z', '#e0782a'); for (const [a, b, r] of [[-22, -58, 8], [4, -70, 9], [25, -54, 7], [-2, -48, 5]]) cut(x, ell(a, b, r, r * 0.85), '#fff3dc', 0); if (o.alive) face(x, o, 0, -26); }
};
/* postać albo przedmiot; stopy w punkcie (X, Y) */
A.ent = (x, id, X, Y, s, o) => {
  o = o || {}; x.save(); x.translate(X, Y); x.save(); x.scale(s, s); x.fillStyle = 'rgba(30,20,10,.16)'; const lift = Math.max(0, -(o.y || 0)); x.beginPath(); x.ellipse(0, 2, 48 * (o.sx || 1) / (1 + lift / 160), 7 / (1 + lift / 160), 0, 0, TAU); x.fill(); x.restore();
  x.translate((o.x || 0) * s, (o.y || 0) * s); x.scale((o.dir || 1) * s * (o.sx || 1), s * (o.sy || 1)); if (o.rot) { x.translate(0, -36); x.rotate(o.rot); x.translate(0, 36); }
  if (CAPY[id]) capy(x, id, o); else if (id === 'duck') duck(x, o); else { if (o.alive) { limbs(x, o); x.translate(0, -16); } ITEM[id](x, o); } x.restore();
};

const clamp = v => Math.max(0, Math.min(1, v)), sm = (t, a, b) => { const p = clamp((t - a) / (b - a)); return p * p * (3 - 2 * p); }, SIZE = { big: 1.5, small: 0.56 };
const heart = (x, X, Y, s, c) => { x.save(); x.translate(X, Y); x.scale(s, s); cut(x, 'M0 8C-16 -4 -10 -16 -1 -9L0 -8L1 -9C10 -16 16 -4 0 8z', c); x.restore(); };
const three = (q, f) => { const s = (q.a ? SIZE[q.a] : 1) * (q.p ? 0.66 : 1); if (!q.p) return f(0, 0, s, 0); const g = 62 * s; f(-g, -13, s, 1); f(g, -13, s, 2); f(0, 4, s, 0); };
KL.DUR = 3.7;
/* pokazuje dokładnie to, co znaczy zdanie; t – sekundy od początku */
A.scene = (x, cx, gy, u, m, t, o) => {
  o = o || {}; x.save(); x.translate(cx, gy); x.scale(u * (o.mirror ? -1 : 1), u);
  const put = (q, f) => three(q, (dx, dy, s, i) => { const e = f(i) || {}; A.ent(x, q.n, dx + (e.X || 0), dy, s, Object.assign({ alive: false }, e)); });
  if (!m.v) { const q = m.o, p = sm(t, 0.15, 0.65), b = 1 + Math.sin(clamp((t - 0.15) / 0.8) * Math.PI) * 0.18, glow = sm(t, 0.7, 1.1); if (glow) { x.save(); x.translate(0, -44); x.rotate(t * 0.25); x.globalAlpha = 0.35 * glow; x.fillStyle = '#fff4c2'; for (let i = 0; i < 12; i++) { x.rotate(TAU / 12); x.beginPath(); x.moveTo(0, 0); x.lineTo(-11, -118); x.lineTo(11, -118); x.fill(); } x.restore(); }
    const h = Math.abs(Math.sin(clamp((t - 1.1) / 1.3) * TAU)) * 26; put(q, i => ({ sx: p * b, sy: p * (2 - b), y: t > 1.1 && t < 2.4 ? -h : 0, dir: 1, mood: 'joy' })); x.restore(); return; }
  const s = m.s || KL.np(KL.LISTENER), g = m.o, ss = (s.a ? SIZE[s.a] : 1) * (s.p ? 0.66 : 1), gs = g ? (g.a ? SIZE[g.a] : 1) * (g.p ? 0.66 : 1) : 1, sw = ss * (s.p ? 118 : 62), gw = gs * (g && g.p ? 118 : g && KL.CHARS.includes(g.n) ? 74 : 50), gap = sw + gw, ax = -Math.max(105, gap * 0.62), ox = g ? ax + Math.max(178, gap + 34) : ax + 170, near = ox - ax - gap, live = g && KL.CHARS.includes(g.n);
  const ent = { mood: null, alive: !KL.CHARS.includes(s.n), dir: 1, X: ax }, ob = { X: ox, dir: -1, mood: null }; let fx = null;
  if (m.neg) {
    const c = sm(t, 0.15, 0.5) * (1 - sm(t, 2.05, 2.4)), sh = t > 1.95 && t < 3 ? Math.sin((t - 1.95) * 13) : 0; ent.dir = 1; ent.head = sh * 0.34; ent.sx = 1 - Math.abs(sh) * 0.14; if (t > 3) { ent.dir = -1; ent.mood = 'shut'; } else if (t > 1.95) ent.mood = 'shut';
    if (g) put(g, () => ob); put(s, () => ent);
    if (c > 0.01) { const top = -Math.max(118, 100 * ss + 34); x.save(); x.translate(ax + 66, top - 62); x.scale(c, c); const cl = new Path2D(); for (const [a, b, r] of [[-70, 8, 38], [-34, -26, 42], [18, -32, 46], [66, -8, 42], [30, 26, 40], [-32, 28, 40], [0, 0, 60]]) { cl.moveTo(a + r, b); cl.arc(a, b, r, 0, TAU); } cut(x, cl, '#fffaf0'); cut(x, ell(-46, 72, 9, 8), '#fffaf0'); cut(x, ell(-56, 90, 5, 5), '#fffaf0'); x.save(); x.clip(cl); A.scene(x, -14, 36, 0.36, { s: m.s, v: m.v, o: m.o, neg: false }, clamp((t - 0.35) / 1.6) * 2.9, {}); x.restore(); x.restore(); }
    x.restore(); return;
  }
  const step = (a, b) => t > a && t < b ? t * 15 : 0;
  if (m.v === 'eat') {
    ent.X = ax + near * sm(t, 0.3, 1); ent.walk = step(0.3, 1); const gulp = sm(t, 1.25, 1.65); ent.mouth = t < 1.7 ? sm(t, 0.85, 1.2) : t < 2.7 ? Math.abs(Math.sin(t * 11)) * 0.3 : live ? sm(t, 2.7, 2.85) * (1 - sm(t, 3.05, 3.2)) : 0; ent.head = t < 1.2 ? -0.18 * sm(t, 0.85, 1.2) : 0.1; ent.belly = sm(t, 1.6, 1.8) * (live ? 1 - sm(t, 2.8, 3) : 1); if (t > 1.7) ent.mood = 'joy';
    const back = live ? sm(t, 2.75, 3.15) : 0, q = gulp * (1 - back); ob.sx = ob.sy = Math.max(0.001, 1 - q); ob.X = ox + (ent.X + sw * 0.55 - ox) * q; ob.y = -46 * q - Math.sin(back * Math.PI) * 60; if (live && t > 0.9) ob.mood = 'wide';
    fx = () => { if (t > 1.6 && t < 2.6) for (let i = 0; i < 9; i++) { const k = (t * 2.2 + i * 0.37) % 1; cut(x, ell(ent.X + sw * 0.9 + Math.cos(i * 2.4) * 26 * k, -62 * ss + k * k * 60 * ss - 14 * k, 3.4, 3), ['#e85a4f', '#f3c14b', '#6aa84f'][i % 3], 0); } };
  } else if (m.v === 'push') {
    const run = sm(t, 1.05, 2.3) * 105; ent.X = ax + near * sm(t, 0.3, 1) + run; ent.walk = step(0.3, 2.3); ent.head = t > 0.95 && t < 2.3 ? 0.22 : 0; ent.rot = t > 0.95 && t < 2.3 ? 0.08 : 0; const slide = sm(t, 2.2, 2.9) * 34; ob.X = ox + run + slide; if (g && (g.n === 'melon' || g.n === 'stone')) ob.rot = (run + slide) / (36 * gs) * 0.9; else ob.rot = t > 1 && t < 2.6 ? 0.16 : 0; if (live && t > 1) ob.mood = 'wide'; if (t > 2.4) ent.mood = 'joy';
    fx = () => { if (t > 1.05 && t < 2.6) for (let i = 0; i < 6; i++) { const k = (t * 1.8 + i / 6) % 1; x.globalAlpha = (1 - k) * 0.7; cut(x, ell(ent.X - sw * 0.8 - k * 40, -5 - k * 16, 5 + k * 9, 4 + k * 7), '#fff6e0', 0); } x.globalAlpha = 1; };
  } else if (m.v === 'hug') {
    const n = sm(t, 0.3, 1.1), sq = t > 1.1 ? 0.05 + 0.05 * Math.sin((t - 1.1) * 7) : 0; ent.X = ax + (near + 20) * n; ent.walk = step(0.3, 1.1); ent.sx = 1 - sq; ent.sy = 1 + sq * 0.6; ob.sx = 1 - sq; ob.sy = 1 + sq * 0.6; ent.rot = 0.07 * sm(t, 1, 1.3); if (t > 1.1) { ent.mood = 'joy'; ob.mood = 'joy'; }
    fx = () => { if (t > 1.2) for (let i = 0; i < 6; i++) { const k = ((t - 1.2) * 0.75 + i / 6) % 1; if ((t - 1.2) * 0.75 + i / 6 < 0.35) continue; x.globalAlpha = Math.sin(k * Math.PI); heart(x, (ent.X + ob.X) / 2 + Math.sin(i * 2.1 + k * 3) * 34, -70 * Math.max(ss, gs) - k * 66, 1 + (i % 3) * 0.35, i % 2 ? '#e8505b' : '#f58aa0'); } x.globalAlpha = 1; };
  } else if (m.v === 'hop') {
    const j = clamp((t - 1.15) / 0.95), far = 2 * (ox - ax - near * 0.7) , h = 60 + 105 * gs; ent.X = ax + near * 0.7 * sm(t, 0.3, 1) + far * j; ent.walk = step(0.3, 1); ent.y = (-4 * h * j * (1 - j) + (t > 0.95 && t < 1.15 ? 6 : 0)) / ss; ent.rot = j > 0 && j < 1 ? -0.45 + j * 0.9 : 0; ent.sy = t > 0.95 && t < 1.15 ? 0.82 : t > 2.1 && t < 2.3 ? 0.85 : 1; if (t > 2.3) { ent.mood = 'joy'; ent.dir = -1; } if (live && t > 1.2) { ob.mood = 'wide'; if (t > 2.2) ob.dir = 1; }
    x.translate(-ox * 0.62, 0);
  }
  if (g && m.v === 'hop') put(g, () => ob); if (g && m.v !== 'hop') { if (m.v === 'hug' || (m.v === 'eat' && t > 1.2 && t < 2.8)) { put(g, () => ob); put(s, () => ent); } else { put(s, () => ent); put(g, () => ob); } } else put(s, () => ent);
  if (fx) fx(); x.restore();
};
A.fxAt = { eat: 1.6, push: 1.1, hug: 1.25, hop: 1.15 };

/* pory dnia: każda łąka ma własne światło */
const SKY = [null, ['#f7c6b0', '#fde7c8', '#8fb07c', '#6f9a63', '#527f50', '#ffe9b8', 0.24, 0.42], ['#a9dbe2', '#eef6dc', '#93bf72', '#6fa857', '#4f8a47', '#fff3b0', 0.34, 0.24], ['#74c3dc', '#d9f1ea', '#8cc268', '#62a64e', '#438a42', '#fff7c4', 0.55, 0.13], ['#8ecfd0', '#fbeec2', '#a9b957', '#83a046', '#61863c', '#fff0a0', 0.7, 0.2], ['#f3a56b', '#fbdca0', '#b58e4e', '#8f7a3d', '#6c6634', '#ffe08a', 0.76, 0.36], ['#6a5a9a', '#ef9a86', '#6d6a72', '#54606a', '#3f5257', '#ffcf9a', 0.68, 0.5], ['#141b3d', '#2f3767', '#27384c', '#1e2f40', '#16242f', '#f6f0d8', 0.76, 0.2]];
A.sky = k => SKY[k];
const cache = new Map();
A.bg = (W, H, k, gy, dpr) => {
  const key = [W, H, k, gy, dpr].join(); if (cache.has(key)) return cache.get(key); if (cache.size > 6) cache.clear(); const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr); const p = SKY[k], r = KL.rng(k * 13 + 3), g = x.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (k === 7) for (let i = 0; i < 70; i++) { x.globalAlpha = 0.3 + r() * 0.7; cut(x, ell(r() * W, r() * gy * 0.8, 0.8 + r() * 1.3, 0.8 + r() * 1.3), '#fff', 0); } x.globalAlpha = 1;
  const R = Math.min(W, H) * 0.09; x.globalAlpha = 0.35; cut(x, ell(p[6] * W, p[7] * H, R * 1.7, R * 1.7), p[5], 0); x.globalAlpha = 1; cut(x, ell(p[6] * W, p[7] * H, R, R), p[5]);
  if (k < 6) for (let i = 0; i < 4; i++) { const X = r() * W, Y = H * (0.06 + r() * 0.24), z = 0.5 + r() * 0.6, q = new Path2D(); for (const [a, b, e] of [[-34, 4, 18], [-10, -6, 24], [18, -2, 20], [40, 6, 13]]) { q.moveTo(X + (a + e) * z, Y + b * z); q.arc(X + a * z, Y + b * z, e * z, 0, TAU); } x.globalAlpha = 0.8; cut(x, q, '#fffaf0', 0); x.globalAlpha = 1; }
  const hill = (base, amp, f, ph, col) => { const q = new Path2D(); q.moveTo(-9, H); for (let i = -9; i <= W + 9; i += 9) q.lineTo(i, base - amp * (Math.sin(i / W * f + ph) + 0.4 * Math.sin(i / W * f * 2.3 + ph * 2))); q.lineTo(W + 9, H); q.closePath(); x.save(); x.shadowColor = 'rgba(30,20,10,.22)'; x.shadowBlur = 7; x.shadowOffsetY = -2; x.fillStyle = col; x.fill(q); x.restore(); };
  hill(gy - H * 0.2, H * 0.06, 7, k, p[2]); for (let i = 0; i < 7; i++) { const X = r() * W, Y = gy - H * 0.13 + r() * 8, z = 0.5 + r() * 0.5; line(x, `M${X} ${Y}v${-26 * z}`, '#6b4a2e', 5 * z); cut(x, ell(X, Y - 42 * z, 17 * z, 24 * z), p[3]); } hill(gy - H * 0.09, H * 0.03, 9, k * 2 + 1, p[3]); hill(gy - H * 0.015, H * 0.008, 12, k * 3, p[4]);
  for (let i = 0; i < W / 9; i++) { const X = r() * W, Y = gy + 4 + r() * (H - gy), z = 5 + r() * 9; line(x, `M${X} ${Y}q${r() * 6 - 3} ${-z * 0.6} ${r() * 10 - 5} ${-z}`, i % 3 ? p[3] : p[2], 2.2); if (k < 7 && i % 7 === 0) { cut(x, ell(X, Y - z, 3, 3), ['#fff', '#ffd45e', '#f58aa0', '#b9a3f0'][i % 4]); cut(x, ell(X, Y - z, 1.1, 1.1), '#e08a1e', 0); } }
  cache.set(key, c); return c;
};
A.cloud = (x, X, Y, w, h, tx, ty) => { const c = new Path2D(), rx = w / 2, ry = h / 2; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = Math.min(w, h) * (0.17 + 0.04 * (i % 3)), cx = X + Math.cos(a) * (rx - r), cy = Y + Math.sin(a) * (ry - r); c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, TAU); } const mid = new Path2D(); mid.ellipse(X, Y, rx * 0.86, ry * 0.86, 0, 0, TAU); cut(x, c, '#fffaf0'); cut(x, mid, '#fffaf0', 0); for (const [q, r] of [[0.3, 9], [0.58, 6.5], [0.82, 4.5]]) { const bx = X - rx * 0.7, by = Y + ry * 0.75; cut(x, ell(bx + (tx - bx) * q, by + (ty - by) * q, r, r * 0.9), '#fffaf0'); } c.addPath(mid); return c; };
A.fire = (x, X, Y, s, t) => { x.save(); x.translate(X, Y); x.scale(s, s); const g = x.createRadialGradient(0, -30, 5, 0, -30, 190); g.addColorStop(0, 'rgba(255,190,90,.5)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(-190, -220, 380, 380); line(x, 'M-34 0L30 -14M-30 -14L34 0', '#5b3a22', 13); [['#e2512c', 1], ['#f58f2e', 0.72], ['#ffd45e', 0.42]].forEach(([c, k], i) => { const w = Math.sin(t * 7 + i * 2) * 6; cut(x, `M${-28 * k} -8C${-40 * k} ${-40 * k} ${-8 * k + w | 0} ${-52 * k} ${w * 1.4 | 0} ${-92 * k | 0}C${14 * k + w | 0} ${-56 * k} ${42 * k} ${-38 * k} ${28 * k} -8z`, c, 0); }); for (let i = 0; i < 6; i++) { const k = (t * 0.5 + i / 6) % 1; x.globalAlpha = 1 - k; cut(x, ell(Math.sin(i * 9 + k * 5) * 24, -70 - k * 90, 2.4, 2.4), '#ffcf6a', 0); } x.restore(); };

/* rysunek fali: ten sam kształt na muszli i nad pyskiem */
KL.waveD = (L, w, x0) => {
  let X = x0 || 0, d = ''; const f = v => Math.round(v * 10) / 10;
  for (const id of L.words[w]) { const p = KL.PHON[id], W = p.d * 62, y = c => f(26 - c * 24); if (p.kind === 'whistle' || p.kind === 'hum') { d += `M${f(X)} ${y(p.c[0])}`; for (let i = 1; i < p.c.length; i++) { const a = X + W * (i - 1) / (p.c.length - 1), b = X + W * i / (p.c.length - 1); d += `C${f((a + b) / 2)} ${y(p.c[i - 1])} ${f((a + b) / 2)} ${y(p.c[i])} ${f(b)} ${y(p.c[i])}`; } if (p.kind === 'hum') d += `M${f(X)} 30h${f(W)}`; } else if (p.kind === 'purr') { d += `M${f(X)} 24`; for (let i = 0; i < 6; i++) d += `l${f(W / 12)} -8l${f(W / 12)} 8`; } else for (let i = 0; i < p.n; i++) { const a = X + W * (i + 0.5) / p.n; d += p.kind === 'click' ? `M${f(a)} 8v16` : p.kind === 'chirp' ? `M${f(a - 2.5)} 10l5 -8` : `M${f(a - 3)} 16a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`; } X += W + 6; }
  return { d, w: X - (x0 || 0) - 6 };
};
/* muszle są prawie jednakowe: to uczeń musi wymyślić, jak je odróżnić */
const SHELLS = ['M50 6C84 6 98 40 92 66C88 84 72 92 62 94L38 94C28 92 12 84 8 66C2 40 16 6 50 6z', 'M50 8C80 4 98 34 94 60C91 82 76 95 50 95C24 95 9 82 6 60C2 34 20 4 50 8z'];
KL.shellSVG = (L, w, i, glyph, waves) => {
  const c = [['#f6d9bf', '#e4b896'], ['#f3dccb', '#dcb8a2'], ['#f8e2c2', '#e3c08f']][i % 3], small = w === 'ACC' || w === 'PL' || w === 'NEG', q = i % 2, lines = q ? 'M50 95C40 60 20 34 14 30M50 95C46 60 38 26 34 14M50 95C54 60 62 26 66 14M50 95C60 60 80 34 86 30' : 'M38 94C28 60 18 38 10 32M44 94C40 60 36 30 32 14M56 94C60 60 64 30 68 14M62 94C72 60 82 38 90 32'; let g = '';
  if (glyph && glyph.length) g = `<path d="${glyph.map(s => 'M' + s.map(p => (12 + p[0] * 0.76).toFixed(1) + ' ' + (10 + p[1] * 0.76).toFixed(1)).join('L') + (s.length === 1 ? 'l.1 0' : '')).join('')}" fill="none" stroke="#33231a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  let wv = ''; if (waves && L) { const v = KL.waveD(L, w), z = Math.min(1.5, 66 / v.w); wv = `<g transform="translate(${50 - v.w * z / 2} ${g ? 70 : 34}) scale(${z} ${g ? z * 0.6 : z})"><path d="${v.d}" fill="none" stroke="${g ? '#a14b34' : '#7a3a2a'}" stroke-width="${3.4 / z}" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
  return `<svg viewBox="0 0 100 100" class="shell-art${small ? ' mini' : ''}" aria-hidden="true"><path d="${SHELLS[q]}" transform="translate(2 4)" fill="rgba(60,35,15,.28)"/><path d="${SHELLS[q]}" fill="${c[0]}"/><path d="${lines}" fill="none" stroke="${c[1]}" stroke-width="3" stroke-linecap="round" opacity=".75"/>${g}${wv}</svg>`;
};
})(typeof window !== 'undefined' ? window : globalThis);
