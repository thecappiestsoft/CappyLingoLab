/* CappyLingoLab – sześć łąk: co kapibary pokazują, o co proszą i które obrazki są mylące. Bez DOM. */
(function (root) {
'use strict';
const KL = root.KL, M = KL.mean, N = KL.np, pick = KL.pick, shuffle = KL.shuffle;
KL.MEADOWS = 6;
const other = (r, list, ...not) => pick(r, list.filter(x => !not.includes(x)));
const has = (m, f) => (m.s && m.s[f]) || (m.o && m.o[f]);

/* nowe zdanie danego rodzaju; f – cechy, które mają się w nim pojawić */
KL.fresh = (r, k, used, f) => {
  f = f || {}; let m;
  for (let n = 0; n < 300; n++) {
    if (k === 1) m = M(null, null, pick(r, KL.NOUNS));
    else if (k === 2) m = M(null, pick(r, f.verbs || KL.VERBS), other(r, KL.NOUNS, KL.LISTENER));
    else {
      const o = pick(r, KL.NOUNS), s = r() < 0.8 ? other(r, KL.CHARS, o) : other(r, KL.NOUNS, o), v = pick(r, KL.VERBS);
      m = M(s, v, o); if (f.a) (r() < 0.7 ? m.o : m.s).a = pick(r, KL.ADJ); if (f.aa) { m.s.a = pick(r, KL.ADJ); m.o.a = pick(r, KL.ADJ); } if (f.p) (r() < 0.7 ? m.o : m.s).p = true; if (f.neg) m.neg = true;
    }
    if (!used.has(KL.keyOf(m))) break;
  }
  used.add(KL.keyOf(m)); return m;
};

/* mylące obrazki różnią się od dobrego dokładnie jedną rzeczą; najpierw tą, której uczy łąka */
KL.wrong = (r, k, m, count, f) => {
  const c = () => JSON.parse(JSON.stringify(m)), out = [], seen = new Set([KL.keyOf(m)]);
  const add = q => { if (!q || (q.s && q.o && q.s.n === q.o.n) || (!q.s && q.v && q.o && q.o.n === KL.LISTENER) || seen.has(KL.keyOf(q))) return; seen.add(KL.keyOf(q)); out.push(q); };
  const swap = () => { if (!m.s || !m.o) return null; const q = c(); [q.s, q.o] = [q.o, q.s]; return q; }, neg = () => { const q = c(); q.neg = !q.neg; return q; };
  const plural = () => { const q = c(), w = q.s && q.s.p ? q.s : q.o; w.p = !w.p; return q; }, adj = () => { const q = c(), w = q.o.a ? q.o : q.s && q.s.a ? q.s : null; if (!w) return null; w.a = w.a === 'big' ? 'small' : 'big'; return q; };
  const moved = () => { const q = c(); if (!q.s || !(q.s.a || q.o.a) || (q.s.a && q.s.a === q.o.a)) return null; [q.s.a, q.o.a] = [q.o.a, q.s.a]; return q; };
  const verb = () => { if (!m.v) return null; const q = c(); q.v = other(r, (f && f.verbs) || KL.VERBS, m.v); return q; }, obj = () => { const q = c(); q.o.n = other(r, KL.NOUNS, m.o.n, m.s && m.s.n); return q; }, subj = () => { if (!m.s) return null; const q = c(); q.s.n = other(r, KL.CHARS, m.s.n, m.o.n); return q; };
  const first = k === 3 ? [swap] : k === 4 ? [adj, moved] : k >= 5 ? shuffle(r, [has(m, 'p') && plural, m.neg && neg, has(m, 'a') && adj, swap].filter(Boolean)) : [];
  first.forEach(f => add(f())); const more = k === 1 ? [obj] : k === 2 ? [verb, obj] : [verb, obj, subj, swap];
  for (let n = 0; n < 60 && out.length < count; n++) add(more[n % more.length]());
  return out.slice(0, count);
};

/* Przebieg łąki: show – podsłuch, hear – wskaż obrazek, tell – powiedz to sam. */
KL.meadow = (L, k, salt) => {
  const r = KL.rng(L.seed * 31 + k * 977 + (salt || 0) * 7919), used = new Set(), b = [], nouns = [], verbs = [], show = m => { used.add(KL.keyOf(m)); if (m.v) verbs.push(m.v); else nouns.push(m.o.n); b.push({ t: 'show', m }); }, ask = t => f => b.push({ t, f: Object.assign(k === 2 ? { verbs: [...new Set(verbs)] } : {}, f) }), hear = ask('hear'), tell = ask('tell');
  const it = shuffle(r, KL.ITEMS), ch = shuffle(r, KL.CHARS), v = shuffle(r, KL.VERBS), any = () => KL.fresh(r, k, used, {});
  if (k === 1) {
    show(M(null, null, it[0])); show(M(null, null, it[1])); b.push({ t: 'hear', m: M(null, null, it[0]), pool: it.slice(0, 2) }); show(M(null, null, it[2])); b.push({ t: 'tell', m: M(null, null, it[2]) }); show(M(null, null, it[3])); b.push({ t: 'hear', m: M(null, null, it[1]), pool: it });
    ch.forEach(c => show(M(null, null, c))); b.push({ t: 'hear', m: M(null, null, ch[1]) }, { t: 'tell', m: M(null, null, ch[0]) }, { t: 'tell', m: M(null, null, it[3]) }, { t: 'hear', m: M(null, null, ch[2]) });
  } else if (k === 2) {
    show(M(null, v[0], it[0])); show(M(null, v[1], it[0])); show(M(null, v[0], it[1])); hear(); show(M(null, v[2], it[2])); tell(); show(M(null, v[3], it[2])); hear(); tell(); hear(); tell();
  } else if (k === 3) {
    show(M(ch[0], v[0], ch[1])); show(M(ch[1], v[0], ch[0])); show(M(ch[2], v[1], it[0])); hear(); show(M(it[1], v[2], ch[2])); tell(); hear(); tell(); hear(); tell();
  } else if (k === 4) {
    show(M(ch[0], v[0], N(it[0], 'big'))); show(M(ch[0], v[0], N(it[0], 'small'))); hear({ a: 1 }); show(M(N(ch[1], 'small'), v[1], N(it[1], 'big'))); tell({ a: 1 }); hear({ a: 1 }); tell({ a: 1 }); hear({ aa: 1 }); tell({ aa: 1 });
  } else if (k === 5) {
    show(M(ch[0], v[0], it[0])); show(M(ch[0], v[0], N(it[0], null, true))); hear({ p: 1 }); tell({ p: 1 }); show(M(ch[1], v[1], it[1])); show(M(ch[1], v[1], it[1], true)); hear({ neg: 1 }); tell({ neg: 1 }); hear({ p: 1, neg: 1 }); tell({ p: 1 }); tell({ p: 1, neg: 1 });
  } else {
    [{ a: 1 }, { aa: 1 }, { p: 1, a: 1 }, { neg: 1, a: 1 }, { p: 1, neg: 1 }, { aa: 1, p: 1 }, { a: 1, p: 1, neg: 1 }, { aa: 1, p: 1, neg: 1 }].forEach((f, i) => (i % 2 ? tell : hear)(f));
  }
  /* zdania do zgadywania są zawsze nowe: nie da się ich zapamiętać, trzeba znać regułę */
  const fill = q => { if (!q.m) q.m = KL.fresh(r, k, used, q.f); if (q.t === 'hear') { const w = q.pool ? KL.shuffle(r, q.pool.filter(n => n !== q.m.o.n)).map(n => M(null, null, n)) : KL.wrong(r, k, q.m, k === 1 || k > 3 ? 3 : 2, q.f); q.cards = shuffle(r, [q.m].concat(w)); } return q; };
  const known = []; b.forEach(q => { if (k === 1) { if (q.t === 'show') known.push(q.m.o.n); q.known = known.slice(); } fill(q); });
  /* po pomyłce to samo pytanie wraca z innym zdaniem */
  b.again = q => fill(k === 1 ? { t: q.t, known: q.known, pool: q.known.slice(-4).includes(q.m.o.n) ? q.known.slice(-4) : q.known.slice(0, 4), m: M(null, null, other(r, q.known, q.m.o.n)) } : { t: q.t, f: q.f }); return b;
};
/* prostsze zdania, którymi kapibara pomaga, gdy ktoś utknie */
KL.simpler = m => {
  const out = [], np = q => { if (q) { out.push(M(null, null, q.n)); if (q.a) out.push(M(null, null, N(q.n, q.a))); if (q.p) out.push(M(null, null, N(q.n, null, true))); } }; np(m.s); np(m.o);
  if (m.v) { const o = m.o && m.o.n !== KL.LISTENER ? m.o.n : 'melon'; out.push(M(null, m.v, o)); if (m.s && m.o) out.push(M(m.s.n, m.v, m.o.n)); if (m.neg) out.push(M(null, m.v, o, true)); }
  return out.filter(q => !KL.same(q, m));
};
if (typeof module !== 'undefined') module.exports = KL;
})(typeof window !== 'undefined' ? window : globalThis);
