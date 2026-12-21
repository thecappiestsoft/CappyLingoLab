#!/usr/bin/env node
/* Testy generatora języków i zadań. Użycie: node tools/test.js */
const KL = require('../js/lang.js'); require('../js/quest.js');
let bad = 0; const ok = (c, t) => { console.log((c ? '  ok   ' : '  BŁĄD ') + t); if (!c) bad++; };
const O = KL.OPTIONS, gs = []; for (const order of O.order) for (const adj of O.adj) for (const roles of O.roles) for (const plural of O.plural) for (const neg of O.neg) gs.push({ order, adj, roles, plural, neg });
ok(gs.length === 216, 'gramatyk jest ' + gs.length);
ok(gs.every(g => JSON.stringify(KL.decode(KL.encode(g))) === JSON.stringify(g)), 'gramatyka wraca z kodu w linku');
/* każde zdanie w każdej gramatyce znaczy to, co miało znaczyć */
{ const nps = []; for (const n of KL.NOUNS) for (const a of [null, 'big', 'small']) for (const p of [false, true]) nps.push(KL.np(n, a, p)); const few = nps.filter((q, i) => i % 5 === 0 || q.n === 'melon');
  let n = 0, wrong = [], clash = 0; const r = KL.rng(5);
  gs.forEach((g, gi) => { const L = KL.makeLang(7, g), seen = new Map(), test = m => { const t = KL.say(L, m), k = t.join(' '); n++; if (!KL.same(KL.read(L, t), m)) wrong.push([JSON.stringify(g), KL.keyOf(m), k]); if (seen.has(k) && seen.get(k) !== KL.keyOf(m)) clash++; seen.set(k, KL.keyOf(m)); const u = KL.say(L, m, r); if (!KL.same(KL.read(L, u), m)) wrong.push(['swobodny', KL.keyOf(m), u.join(' ')]); };
    nps.forEach(o => test(KL.mean(null, null, o))); for (const v of ['eat', 'hop']) for (const neg of [false, true]) { few.forEach(o => { test(KL.mean(null, v, o, neg)); few.forEach(s => { if (s.n !== o.n) test(KL.mean(s, v, o, neg)); }); }); } });
  ok(!wrong.length, `${n} zdań wraca z tym samym znaczeniem` + (wrong[0] ? ' ' + wrong[0].join(' / ') : '')); ok(!clash, 'żadne dwa znaczenia nie brzmią tak samo'); }
{ const L = KL.makeLang(1, { order: 'SOV', roles: 'order' }); ok(KL.read(L, ['melon', 'red', 'eat']).s.n === 'melon', 'zła kolejność: to melon je kapibarę'); ok(!KL.read(L, ['eat', 'hug']) && !KL.read(L, ['big']) && !KL.read(L, []), 'bełkot zostaje bełkotem');
  const S = KL.makeLang(1, { order: 'SVO', roles: 'suffix' }); ok(KL.read(S, ['melon', 'ACC', 'eat', 'red']).s.n === 'red', 'z końcówką szyk jest swobodny'); }
{ let same = 0, tw = 0, lv = {}; for (let s = 1; s <= 3000; s++) { const L = KL.makeLang(s), w = Object.entries(L.words), k = w.map(x => x[1].join('-')); if (w.length !== 16) tw++; if (new Set(k).size !== k.length) same++; for (const g of [KL.NOUNS, KL.VERBS, KL.ADJ]) { if (new Set(g.map(i => L.words[i][0])).size !== g.length || new Set(g.map(i => L.words[i][1])).size !== g.length) tw++; } lv[L.level] = (lv[L.level] || 0) + 1; }
  ok(!same && !tw, '3000 języków: słowa różnią się początkiem i końcem'); ok(lv[1] && lv[2] && lv[3], 'trudność: ' + JSON.stringify(lv)); ok(JSON.stringify(KL.makeLang(4217)) === JSON.stringify(KL.makeLang(4217)), 'ten sam numer, ten sam język'); }
{ let miss = [], cards = 0, before = 0;
  for (let s = 1; s <= 150; s++) { const L = KL.makeLang(s), heard = new Set(); for (let k = 1; k <= KL.MEADOWS; k++) { const shown = new Set(); const plan = KL.meadow(L, k); for (const q of plan) { const t = KL.say(L, q.m); if (q.t === 'show') { t.forEach(w => heard.add(w)); shown.add(KL.keyOf(q.m)); } else { if (!t.every(w => heard.has(w))) miss.push(`${s}/${k} ${t.join(' ')}`); if (k > 1 && shown.has(KL.keyOf(q.m))) before++; }
    if (q.t !== 'show') { const z = plan.again(q); if (!KL.say(L, z.m).every(w => heard.has(w)) || (z.cards && !z.cards.some(c => KL.same(c, z.m)))) miss.push('drugie ' + s + '/' + k); }
    if (q.t === 'hear') { const ks = q.cards.map(KL.keyOf); if (new Set(ks).size !== ks.length || !ks.includes(KL.keyOf(q.m)) || ks.length < 2) cards++; if (q.cards.some(c => c.s && c.o && c.s.n === c.o.n)) cards++; } } } }
  ok(!miss.length, 'zadania używają tylko słów już usłyszanych ' + (miss[0] || '')); ok(!cards, 'obrazki są różne i jest wśród nich dobry'); ok(!before, 'od drugiej łąki zdania w zadaniach są nowe'); }
{ const v = KL.verified(); ok(v[1].length === 8 && v[2].length === 8 && v[3].length === 8, 'sprawdzone numery: ' + JSON.stringify(v)); }
console.log(bad ? `\nBłędy: ${bad}` : '\nWszystko w porządku'); process.exit(bad ? 1 : 0);
