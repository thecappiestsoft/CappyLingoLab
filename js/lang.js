/* CappyLingoLab – generator języków: dźwięki, słowa, gramatyka, układanie i rozumienie zdań. Działa też bez przeglądarki. */
(function (root) {
'use strict';
const KL = root.KL = root.KL || {};

/* losowość z ziarna: ten sam numer daje całej klasie ten sam język */
KL.rng = seed => { let a = (seed * 2654435761) >>> 0 || 1; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; for (let i = 0; i < 5; i++) f(); return f; };
const pick = KL.pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = KL.shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Głoski kapibar. kind – barwa, d – długość w sekundach, c – przebieg wysokości (0 nisko, 1 wysoko); z niego powstaje też rysunek fali. */
KL.PHON = {
  wUp:    { kind: 'whistle', d: 0.34, c: [0.35, 0.95] },
  wDown:  { kind: 'whistle', d: 0.34, c: [0.95, 0.35] },
  wArch:  { kind: 'whistle', d: 0.42, c: [0.4, 0.95, 0.4] },
  wTrill: { kind: 'whistle', d: 0.46, c: [0.7, 0.9, 0.7, 0.9, 0.7, 0.9, 0.7] },
  hLow:   { kind: 'hum', d: 0.44, c: [0.1, 0.1] },
  hUp:    { kind: 'hum', d: 0.4, c: [0.05, 0.4] },
  hDip:   { kind: 'hum', d: 0.46, c: [0.4, 0.05, 0.4] },
  c1:     { kind: 'click', d: 0.16, c: [0.5], n: 1 },
  c2:     { kind: 'click', d: 0.26, c: [0.5], n: 2 },
  c3:     { kind: 'click', d: 0.36, c: [0.5], n: 3 },
  purr:   { kind: 'purr', d: 0.5, c: [0.15, 0.22] },
  chirp:  { kind: 'chirp', d: 0.22, c: [0.8, 1], n: 2 },
  bub:    { kind: 'bubble', d: 0.18, c: [0.2, 0.75], n: 1 },
  bubs:   { kind: 'bubble', d: 0.36, c: [0.2, 0.75], n: 3 }
};
const P = Object.keys(KL.PHON);

KL.CHARS = ['red', 'cream', 'duck']; KL.ITEMS = ['melon', 'stone', 'flower', 'shroom'];
KL.NOUNS = KL.CHARS.concat(KL.ITEMS); KL.VERBS = ['eat', 'push', 'hug', 'hop']; KL.ADJ = ['big', 'small'];
KL.LISTENER = 'cream';
const isN = t => KL.NOUNS.includes(t), isV = t => KL.VERBS.includes(t), isA = t => KL.ADJ.includes(t);

KL.OPTIONS = { order: ['SVO', 'SOV', 'VSO', 'VOS', 'OVS', 'OSV'], adj: ['before', 'after'], roles: ['order', 'suffix'], plural: ['redup', 'suffix', 'particle'], neg: ['start', 'end', 'verb'] };
const KEYS = Object.keys(KL.OPTIONS);

/* zapis własnej gramatyki w linku: pięć cyfr, np. 01200 */
KL.encode = g => KEYS.map(k => KL.OPTIONS[k].indexOf(g[k])).join('');
KL.decode = s => { if (!/^[0-5][01][01][0-2][0-2]$/.test(s || '')) return null; const g = {}; KEYS.forEach((k, i) => { g[k] = KL.OPTIONS[k][+s[i]]; }); return g; };

KL.makeLang = (seed, over) => {
  const r = KL.rng(seed), g = {}; for (const k of KEYS) g[k] = pick(r, KL.OPTIONS[k]); Object.assign(g, over || {});
  const kind = p => KL.PHON[p].kind, words = {};
  /* trzy krótkie głoski tylko dla gramatyki, każda o innej barwie */
  const gram = []; for (const p of shuffle(r, ['c1', 'c3', 'bub', 'chirp', 'hUp', 'wDown', 'purr'])) if (gram.length < 3 && !gram.some(q => kind(q) === kind(p))) gram.push(p);
  words.ACC = [gram[0]]; words.PL = [gram[1]]; words.NEG = [gram[2]];
  const rest = P.filter(p => !gram.includes(p)), all = [];
  /* Reguła różnicy: w słowie dwie różne barwy; w obrębie rzeczowników (i czasowników) żadne dwa nie zaczynają się ani nie kończą tak samo. */
  const group = ids => {
    for (let tryNo = 0; tryNo < 400; tryNo++) {
      const a = shuffle(r, rest).slice(0, ids.length), b = shuffle(r, rest).slice(0, ids.length);
      const ok = ids.every((_, i) => kind(a[i]) !== kind(b[i]) && !all.some(w => w[0] === a[i] && w[1] === b[i]) && !all.some(w => w[0] === b[i] && w[1] === a[i]) && ids.every((__, j) => j === i || !(a[i] === b[j] && b[i] === a[j])));
      if (ok) { ids.forEach((id, i) => { words[id] = [a[i], b[i]]; all.push(words[id]); }); return true; }
    }
    return false;
  };
  for (let n = 0; n < 50; n++) { all.length = 0; if (group(KL.NOUNS) && group(KL.VERBS) && group(KL.ADJ)) break; }
  const L = { seed, g, words, own: !!over, key: seed + (over ? '-' + KL.encode(g) : '') };
  /* trudność 1–3: ile rzeczy jest inaczej niż w polskim i angielskim */
  let d = 0; d += g.order === 'SVO' ? 0 : g.order === 'SOV' ? 1 : g.order === 'VSO' ? 2 : 3; d += g.roles === 'suffix' ? 2 : 0; d += g.neg === 'verb' ? 0 : 1; d += g.adj === 'before' ? 0 : 0.5; d += g.plural === 'suffix' ? 0 : 0.5; L.level = d <= 2 ? 1 : d <= 4 ? 2 : 3;
  return L;
};
KL.verified = () => { const out = { 1: [], 2: [], 3: [] }; for (let s = 100; s < 2000 && (out[1].length < 8 || out[2].length < 8 || out[3].length < 8); s++) { const q = out[KL.makeLang(s).level]; if (q.length < 8) q.push(s); } return out; };

/* Znaczenie: { s: {n,a,p}|null, v, o: {n,a,p}|null, neg }. Bez czasownika jest tylko o („melon!”). Bez s robi to słuchacz („pchnij melon!”). */
KL.np = (n, a, p) => ({ n, a: a || null, p: !!p });
KL.mean = (s, v, o, neg) => { const f = q => !q ? null : typeof q === 'string' ? KL.np(q) : KL.np(q.n, q.a, q.p); return { s: f(s), v: v || null, o: f(o), neg: !!neg }; };
KL.keyOf = m => { const f = q => q ? q.n + (q.a ? '.' + q.a : '') + (q.p ? '+' : '') : '-'; return [f(m.s), m.v || '-', f(m.o), m.neg ? 'not' : ''].join('|'); };
KL.same = (a, b) => !!a && !!b && KL.keyOf(a) === KL.keyOf(b);

const sayNP = (g, q, acc) => { const c = g.plural === 'redup' && q.p ? [q.n, q.n] : [q.n]; if (q.p && g.plural === 'suffix') c.push('PL'); if (q.p && g.plural === 'particle') c.unshift('PL'); if (acc) c.push('ACC'); return !q.a ? c : g.adj === 'before' ? [q.a].concat(c) : c.concat(q.a); };
/* r – jeśli podane, w językach z końcówką szyk bywa swobodny, bo i tak wiadomo, kto komu */
KL.say = (L, m, r) => {
  const g = L.g; if (!m.v) return sayNP(g, m.o, false);
  const order = m.s && m.o && r && g.roles === 'suffix' && r() < 0.55 ? pick(r, KL.OPTIONS.order) : g.order, out = [];
  for (const x of order) { if (x === 'V') { if (m.neg && g.neg === 'verb') out.push('NEG'); out.push(m.v); } else if (x === 'S' && m.s) out.push(...sayNP(g, m.s, false)); else if (x === 'O' && m.o) out.push(...sayNP(g, m.o, g.roles === 'suffix')); }
  if (m.neg && g.neg === 'start') out.unshift('NEG'); if (m.neg && g.neg === 'end') out.push('NEG'); return out;
};

const readNP = (g, t) => {
  t = t.slice(); const q = { n: null, a: null, p: false, acc: false };
  if (g.adj === 'before' ? isA(t[0]) : isA(t[t.length - 1])) q.a = g.adj === 'before' ? t.shift() : t.pop();
  if (t[t.length - 1] === 'ACC') { if (g.roles !== 'suffix') return null; q.acc = true; t.pop(); }
  if (g.plural === 'suffix' && t[t.length - 1] === 'PL') { q.p = true; t.pop(); }
  if (g.plural === 'particle' && t[0] === 'PL') { q.p = true; t.shift(); }
  if (g.plural === 'redup' && t.length === 2 && t[0] === t[1]) { q.p = true; t.pop(); }
  if (t.length !== 1 || !isN(t[0])) return null; q.n = t[0]; return q;
};
/* Kapibary rozumieją dokładnie to, co powiedziano. null = bełkot. */
KL.read = (L, tokens) => {
  const g = L.g; let t = tokens.slice(), neg = false; if (!t.length) return null;
  const vs = t.filter(isV).length, ns = t.filter(x => x === 'NEG').length; if (vs > 1 || ns > 1) return null;
  if (ns) { const i = t.indexOf('NEG'); if (!vs || !(g.neg === 'start' ? i === 0 : g.neg === 'end' ? i === t.length - 1 : isV(t[i + 1]))) return null; t.splice(i, 1); neg = true; }
  const out = (s, v, o) => KL.mean(s, v, o, neg);
  if (!vs) { const q = readNP(g, t); return q && !q.acc ? out(null, null, q) : null; }
  const vi = t.findIndex(isV), v = t[vi], rest = t.slice(0, vi).concat(t.slice(vi + 1)); if (!rest.length) return out(null, v, null);
  if (vi === 0 || vi === rest.length) { const q = readNP(g, rest); if (q) {
    if (g.roles === 'suffix') return out(null, v, q);
    const before = vi > 0, ob = g.order.indexOf('O') < g.order.indexOf('V'), sb = g.order.indexOf('S') < g.order.indexOf('V');
    return before === ob ? out(null, v, q) : before === sb ? out(q, v, null) : null;
  } }
  for (let c = 1; c < rest.length; c++) {
    if (vi > 0 && vi < rest.length && c !== vi) continue;
    const a = readNP(g, rest.slice(0, c)), b = readNP(g, rest.slice(c)); if (!a || !b || a.n === b.n) continue;
    if (g.roles === 'suffix') { if (a.acc === b.acc) continue; return a.acc ? out(b, v, a) : out(a, v, b); }
    const vPos = vi === 0 ? 0 : vi === rest.length ? 2 : 1; if (g.order.indexOf('V') !== vPos) return null;
    return g.order.indexOf('S') < g.order.indexOf('O') ? out(a, v, b) : out(b, v, a);
  }
  return null;
};

/* rozkład zdania w czasie: końcówki i podwojenia brzmią jak jedno słowo */
KL.timing = (L, tokens) => {
  const out = []; let t = 0;
  tokens.forEach((w, i) => { if (i) t += w === 'ACC' || (w === 'PL' && L.g.plural === 'suffix') || w === tokens[i - 1] ? 0.07 : 0.26; const ph = []; L.words[w].forEach((p, j) => { if (j) t += 0.05; ph.push({ p, t, d: KL.PHON[p].d }); t += KL.PHON[p].d; }); out.push({ w, i, t: ph[0].t, end: t, ph }); });
  return { words: out, total: t };
};
if (typeof module !== 'undefined') module.exports = KL;
})(typeof window !== 'undefined' ? window : globalThis);
