/* CappyLingoLab – gra: łąka, muszle, róg i pismo na piasku. Uczeń nie widzi tu ani jednej litery (etykiety są tylko dla czytników ekranu). */
(function () {
'use strict';
const KL = window.KL, A = KL.art, snd = KL.snd, $ = id => document.getElementById(id);
const KEY = 'kapilingolab', store = KL.store = Object.assign({ ui: (navigator.language || 'pl').startsWith('pl') ? 'pl' : 'en', snd: true, waves: false, langs: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
const save = KL.save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* tryb prywatny: gra działa bez zapisu */ } };
const L = KL.L = s => { const p = s.split('|'); return store.ui === 'en' && p[1] ? p[1] : p[0]; };
const h = KL.h = (tag, at, ...kids) => { const e = document.createElement(tag); for (const k in at || {}) { const v = at[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e; };
const I = {
  home: '<path d="M3 11l9-8 9 8M6 9v11h12V9"/>', ear: '<path d="M7 9a5 5 0 1 1 10 0c0 4-4 4-4 8a3 3 0 0 1-5 2M10 9.500a2 2 0 1 1 4 0c0 1.500-2 1.500-2 3"/>', paw: '<g class="f"><ellipse cx="12" cy="16" rx="5" ry="4.200"/><circle cx="5.500" cy="11" r="2.200"/><circle cx="9.500" cy="6.500" r="2.300"/><circle cx="14.500" cy="6.500" r="2.300"/><circle cx="18.500" cy="11" r="2.200"/></g>',
  horn: '<path d="M3 10v4l3 .5C12 15 16 17 20 20V4C16 7 12 9 6 9.500zM7 15l1 5h3l-1-4.300"/>', next: '<path d="M4 12h15M13 5l7 7-7 7"/>', up: '<path d="M12 20V5M5 12l7-7 7 7"/>', stick: '<path d="M4 20l3-1L20 6l-2-2L5 17zM14 8l-2-3"/>', sweep: '<path d="M2 9c3-4 5-4 7 0s4 4 6 0 4-4 7 0M2 16c3-4 5-4 7 0s4 4 6 0 4-4 7 0"/>', ok: '<path d="M4 13l5 5L20 6"/>',
  snd: '<path d="M4 9v6h4l5 4V5L8 9zM16 9q2 3 0 6M19 6q4 6 0 12"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>', eye: '<path d="M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/><path d="M4 4h16M4 20h16" stroke-dasharray="1 4"/>', teach: '<path d="M2 9l10-5 10 5-10 5zM6 11.500V17c3 3 9 3 12 0v-5.500M22 9v6"/>', pic: '<path d="M12 3v11M7 10l5 5 5-5M4 20h16"/>', play: '<path class="f" d="M7 4l13 8-13 8z"/>'
};
const peb = KL.peb = (icon, label, fn, cls, at) => h('button', Object.assign({ type: 'button', class: 'peb ' + (cls || ''), 'aria-label': L(label), onclick: fn, html: `<svg viewBox="0 0 24 24">${I[icon]}</svg>` }, at));

/* ---- język i postęp ---- */
const G = KL.G = { mode: 'title', k: 1, row: [], sel: null, perf: null, talk: null, run: 0, target: null, cards: [], speed: 1 };
const ST = () => store.langs[KL.lang.key] || (store.langs[KL.lang.key] = { done: 0, heard: [], glyphs: {}, fire: [], stick: false }); KL.ST = ST;
KL.setLang = (seed, own) => { KL.lang = KL.makeLang(seed, own); store.seed = seed; store.own = own ? KL.encode(own) : null; save(); };
KL.linkFor = (seed, own, open) => location.href.split('#')[0] + '#j=' + seed + (own ? '&g=' + KL.encode(own) : '') + (open > 1 ? '&l=' + open : '');
const fromHash = () => { const q = new URLSearchParams(location.hash.slice(1)), s = parseInt(q.get('j'), 10); if (!(s >= 1 && s <= 99999)) return false; KL.setLang(s, KL.decode(q.get('g'))); const l = parseInt(q.get('l'), 10); if (l > 1 && l <= KL.MEADOWS) { const st = ST(); if (st.done < l - 1) { st.done = l - 1; /* słowa z pominiętych łąk leżą już na brzegu */ for (let k = 1; k < l; k++) KL.meadow(KL.lang, k).forEach(b => KL.say(KL.lang, b.m).forEach(w => { if (!st.heard.includes(w)) st.heard.push(w); })); st.stick = true; } } save(); return true; };
const now = () => performance.now() / 1000, wait = s => new Promise(r => setTimeout(r, s * 1000 / G.speed));
const live = t => { $('live').textContent = L(t); };

/* ---- mowa i przedstawienie ---- */
const learn = tokens => { const st = ST(); let n = 0; tokens.forEach(w => { if (!st.heard.includes(w)) { st.heard.push(w); G.fresh[w] = n++; } }); if (n) { save(); shelf(); setTimeout(() => { G.fresh = {}; }, 900 + n * 200); } };
G.fresh = {};
const speak = async (tokens, who) => { const tm = snd.speak(KL.lang, tokens, who === 'horn' ? 1.12 : who === 'cream' ? 1.25 : 0.92); G.talk = { tm, t0: now() + 0.05, who: who || 'elder' }; glow(tm, who); await wait(tm.total + 0.15); G.talk = null; };
const glow = (tm, who) => { if (who !== 'horn') return; const els = [...document.querySelectorAll('.row .shell')]; tm.words.forEach(w => setTimeout(() => { const e = els[w.i]; if (e) { e.classList.remove('play'); void e.offsetWidth; e.classList.add('play'); } }, w.t * 1000 / G.speed)); };
const act = async m => { if (KL.slowami) live(KL.slowami(m)); G.perf = { m, t0: now(), mirror: Math.random() < 0.5 }; const f = m.v && !m.neg ? m.v : m.v ? null : 'pop', id = G.perf; setTimeout(() => { if (G.perf === id && f) snd.fx(f); }, (f === 'pop' ? 0.25 : A.fxAt[f] || 0) * 1000 / G.speed); await wait(KL.DUR); };
const elderSays = async (m, first) => { const t = first || KL.say(KL.lang, m, Math.random); await speak(t); learn(t); return t; };
const tilt = async () => { G.huh = now(); snd.fx('huh'); await wait(1.5); G.huh = 0; };
const shake = async () => { G.no = now(); snd.fx('no'); await wait(0.9); G.no = 0; };

/* ---- przebieg łąki ---- */
KL.play = async k => {
  G.mode = 'play'; G.k = k; G.plan = KL.meadow(KL.lang, k, (ST().salt || 0)); G.i = -1; G.row = []; G.sel = null; G.perf = null; G.beat = null; G.target = null; G.cards = []; G.joy = 0; G.busy = true; const run = ++G.run; ui();
  if (k > 1 && ST().heard.length) { await wait(0.5); if (run !== G.run) return; await wash(); if (run !== G.run) return; } step();
};
/* fala miesza muszle: bez pisma trudno pamiętać, która jest która */
const wash = async () => { snd.fx('wave'); const w = $('wave'); w.classList.remove('run'); void w.offsetWidth; w.classList.add('run'); await wait(1); const st = ST(); st.heard = KL.shuffle(Math.random, st.heard); save(); G.sel = null; shelf(); await wait(1.2); w.classList.remove('run'); };
const step = async () => {
  G.i++; G.tries = 0; G.help = 0; G.hint = null; G.perf = null; G.target = null; G.cards = []; G.busy = true; const b = G.beat = G.plan[G.i], run = ++G.run; if (!b) return finish();
  const st = ST(); if (!st.stick && st.heard.length >= 8 && b.t !== 'show') { st.stick = true; save(); await gift(); if (run !== G.run) return; }
  G.phase = b.t; b.say = KL.say(KL.lang, b.m, Math.random); ui(); await wait(0.45); if (run !== G.run) return;
  if (b.t === 'show') { await elderSays(b.m, b.say); if (run !== G.run) return; await wait(0.15); await act(b.m); }
  else if (b.t === 'hear') { await elderSays(b.m, b.say); if (run !== G.run) return; G.cards = b.cards; }
  else G.target = { m: b.m, t0: now() };
  if (run !== G.run) return; G.busy = false; G.ready = true; ui(); nudge();
};
const gift = () => new Promise(r => { const st = ST(); snd.fx('wave'); write(st.heard[st.heard.length - 1], r); });
const good = async (m, tokens) => { const run = G.run; G.joy = now(); snd.fx('yes'); live('Dobrze!|Correct!'); G.beat.ok = true; if (tokens) keep(tokens); ui(); await wait(1.5); if (run !== G.run) return; G.joy = 0; if (G.tries && !G.beat.extra) { const e = G.plan.again(G.beat); e.extra = true; G.plan.splice(G.i + 1, 0, e); } step(); };
const keep = tokens => { const st = ST(), k = tokens.join(' '); st.fire = st.fire.filter(x => x.join(' ') !== k); st.fire.push(tokens); if (st.fire.length > 14) st.fire.shift(); save(); };
const choose = async (m, el) => {
  if (G.busy) return; const run = ++G.run, b = G.beat; G.busy = true;
  if (KL.same(m, b.m)) { el.classList.add('good'); await wait(0.35); G.cards = []; cards(); await act(m); if (run === G.run) good(m); return; }
  /* zły obrazek: kapibara mówi, jak brzmiałby naprawdę, i pyta jeszcze raz */
  G.tries++; el.classList.add('bad'); await shake(); if (run !== G.run) return; G.cards = []; cards(); await speak(KL.say(KL.lang, m, Math.random)); if (run !== G.run) return; await act(m); if (run !== G.run) return; G.perf = null; await wait(0.3); await speak(b.say); if (run !== G.run) return; b.cards = KL.shuffle(Math.random, b.cards); G.cards = b.cards; G.busy = false; ui(); nudge();
};
/* imię słuchacza można dodać albo pominąć: „pchnij melon” i „kremowa pcha melon” to to samo */
const alike = (a, b) => { const f = m => m && m.v && !m.s ? Object.assign({}, m, { s: KL.np(KL.LISTENER) }) : m; return KL.same(f(a), f(b)); };
const blow = async () => {
  if (!G.row.length || G.busy) return; const run = ++G.run, tokens = G.row.slice(), b = G.beat, tell = G.mode === 'play' && b && b.t === 'tell' && !b.ok; G.busy = true; G.ready = false; G.cards = []; G.perf = null; G.sel = null; ui(); snd.fx('horn'); await wait(0.45); await speak(tokens, 'horn'); if (run !== G.run) return;
  const m = KL.read(KL.lang, tokens); if (m) { G.last = tokens; await act(m); } else await tilt(); if (run !== G.run) return;
  if (tell) { if (alike(m, b.m)) { G.row = []; return good(m, tokens); } G.tries++; if (m) { keep(tokens); await shake(); } if (run !== G.run) return; G.perf = null; }
  else { if (m) keep(tokens); if (b && b.t !== 'show') G.perf = null; }
  if (b && b.t === 'hear') { await wait(0.2); await speak(b.say); if (run !== G.run) return; G.cards = b.cards; }
  G.busy = false; G.ready = true; ui(); nudge();
};
const repeat = async () => { const b = G.beat; if (G.busy || !b) return; const run = ++G.run; G.busy = true; G.cards = []; ui(); if (b.t === 'tell') { G.target.t0 = now(); await wait(0.2); } else { G.perf = null; await speak(b.say); if (run !== G.run) return; if (b.t === 'show') await act(b.m); else G.cards = b.cards; } if (run !== G.run) return; G.busy = false; ui(); nudge(); };
/* łapa: prostsze zdanie z tych samych słów, od razu pokazane */
const help = async () => { const b = G.beat; if (G.busy || !b || b.t === 'show') return; const run = ++G.run, l = KL.simpler(b.m), m = l[G.help++ % l.length]; if (!m) { G.busy = false; return repeat(); } G.busy = true; G.cards = []; ui(); await speak(KL.say(KL.lang, m)); if (run !== G.run) return; await act(m); if (run !== G.run) return; G.perf = null; if (b.t === 'hear') { await wait(0.3); await speak(b.say); if (run !== G.run) return; G.cards = b.cards; } G.busy = false; ui(); nudge(); };
const finish = async () => { const st = ST(); st.done = Math.max(st.done, G.k); st.salt = (st.salt || 0) + 1; save(); G.mode = 'party'; G.joy = now(); G.beat = null; G.busy = false; snd.fx('party'); live('Łąka ukończona|Meadow complete'); ui(); nudge(); };
const home = () => { G.run++; snd.stop(); Object.assign(G, { mode: 'title', beat: null, cards: [], target: null, perf: null, talk: null, busy: false, row: [], sel: null, joy: 0 }); ui(); };
const camp = () => { G.run++; Object.assign(G, { mode: 'fire', beat: null, cards: [], target: null, perf: null, busy: false, row: [], sel: null, joy: 0 }); ui(); };
KL.home = home; KL.camp = camp;

/* ---- podpowiedź ruchem: po chwili bezczynności rusza się to, co warto dotknąć ---- */
let nt = 0;
const nudge = () => { clearTimeout(nt); document.querySelectorAll('.nudge').forEach(e => e.classList.remove('nudge')); nt = setTimeout(() => { if (G.busy) return; let e = null; const b = G.beat; if (G.mode === 'party' || (b && b.t === 'show')) e = document.querySelector('#go .peb'); else if (G.mode === 'title') e = document.querySelector('.spot.next'); else if (b && b.t === 'hear') e = G.tries > 1 ? $('bPaw') : $('bEar'); else if (b && b.t === 'tell') { if (G.row.length && !(G.k === 1 && !KL.same(KL.read(KL.lang, G.row), b.m))) e = $('bHorn'); else if (G.k === 1 && ST().done < 1) e = G.sel === b.say[0] ? document.querySelector('.add') : document.querySelector(`[data-w="${b.say[0]}"]`); else if (G.tries > 1) e = $('bPaw'); } if (e) e.classList.add('nudge'); }, 3800); };

/* ---- interfejs ---- */
const shellBtn = (w, i, fn, label) => h('button', { type: 'button', class: 'shell' + (G.fresh[w] != null && label === 'shelf' ? ' new' : ''), style: G.fresh[w] != null && label === 'shelf' ? `animation-delay:${G.fresh[w] * 0.18}s` : null, 'data-w': w, 'aria-label': (label === 'row' ? L('Wyjmij muszlę|Remove shell') : L('Muszla|Shell')) + ' ' + (i + 1), onclick: fn, html: KL.shellSVG(KL.lang, w, hash(w), ST().glyphs[w], store.waves) });
const hash = w => (KL.lang.seed * 7 + [...w].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % 97;
const add = w => { if (G.row.length >= 14) return; G.row.push(w); G.sel = null; snd.fx('pop'); shelf(); tools(); nudge(); const r = document.querySelector('.row'); if (r) r.scrollLeft = 9999; };
const tapShell = w => { if (G.sel === w) return add(w); G.sel = w; if (!G.talk) snd.speak(KL.lang, [w], 1.05); shelf(); const e = document.querySelector(`#shelf [data-w="${w}"]`); if (e) { e.classList.add('play'); e.focus({ preventScroll: true }); } nudge(); };
const shelf = () => {
  const el = $('shelf'); if (G.mode === 'fire') return beads(); if (G.mode === 'title') return el.replaceChildren();
  el.replaceChildren(...ST().heard.map((w, i) => h('div', { class: 'slot' + (G.sel === w ? ' sel' : '') }, G.sel === w && h('div', { class: 'pops' }, peb('up', 'Dodaj do zdania|Add to the sentence', () => add(w), 'add'), ST().stick && peb('stick', 'Narysuj znak|Draw a sign', () => write(w))), shellBtn(w, i, () => tapShell(w), 'shelf'))));
};
const beads = () => { const st = ST(); $('shelf').replaceChildren(h('div', { class: 'beads' }, st.fire.slice().reverse().map((t, i) => h('button', { type: 'button', class: 'bead', 'aria-label': L('Zdanie|Sentence') + ' ' + (i + 1), onclick: e => tale([t], [e.currentTarget]) }, t.map(w => h('span', { class: 'shell', html: KL.shellSVG(KL.lang, w, hash(w), st.glyphs[w], store.waves) })))))); };
const tale = async (list, els) => { const run = ++G.run; document.querySelectorAll('.bead.on').forEach(e => e.classList.remove('on')); for (let i = 0; i < list.length; i++) { const e = els[i]; if (e) { e.classList.add('on'); e.scrollIntoView({ block: 'nearest' }); } G.perf = null; await speak(list[i], 'cream'); if (run !== G.run) return; const m = KL.read(KL.lang, list[i]); if (m) await act(m); if (run !== G.run) return; if (e) e.classList.remove('on'); } G.perf = null; };
const tools = () => {
  const el = $('tools'), tell = G.beat && G.beat.t === 'tell'; if (G.mode === 'title') return el.replaceChildren();
  if (G.mode === 'fire') return el.replaceChildren(peb('home', 'Wróć na ścieżkę|Back to the path', home), h('div', { style: 'flex:1' }), ST().fire.length ? peb('play', 'Odtwórz wszystkie zdania|Play all sentences', () => tale(ST().fire.slice().reverse(), [...document.querySelectorAll('.bead')]), 'main') : null, h('div', { style: 'flex:1' }), peb('pic', 'Pobierz plakat ze swoim pismem|Download a poster of your writing', poster));
  const n = tell ? Math.max(0, 3 - G.row.length) : G.row.length ? 0 : 2;
  el.replaceChildren(peb('ear', 'Posłuchaj jeszcze raz|Listen again', repeat, '', { id: 'bEar', disabled: G.busy || !G.beat }), peb('paw', 'Pokaż prościej|Show me a simpler one', help, '', { id: 'bPaw', disabled: G.busy || !G.beat || G.beat.t === 'show' }),
    h('div', { class: 'row', role: 'group', 'aria-label': L('Twoje zdanie|Your sentence') }, G.row.map((w, i) => shellBtn(w, i, () => { G.row.splice(i, 1); snd.fx('tap'); tools(); nudge(); }, 'row')), Array.from({ length: n }, () => h('i', { class: 'ghost' })), G.row.length > 1 && peb('sweep', 'Zmyj całe zdanie|Wash the sentence away', () => { G.row = []; snd.fx('sand'); tools(); }, 'sm sweep')),
    peb('horn', 'Zadmij w róg|Blow the horn', blow, 'main', { id: 'bHorn', disabled: !G.row.length || G.busy }));
};
const BUD = '<svg viewBox="0 0 24 24"><path d="M12 22v-9" stroke="#4f8a47" stroke-width="3" stroke-linecap="round"/><ellipse cx="12" cy="10" rx="4" ry="5" fill="#8fbf6a"/></svg>', BLOOM = c => `<svg viewBox="0 0 24 24" class="${c}"><path d="M12 22v-9" stroke="#4f8a47" stroke-width="3" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="12" cy="5" r="4" fill="#e85a88" transform="rotate(${a} 12 9.500)"/>`).join('')}<circle cx="12" cy="9.500" r="3" fill="#ffce47"/></svg>`;
const top = () => {
  const el = $('top'), tog = h('div', { class: 'grp' }, G.mode === 'title' && peb('teach', 'Panel nauczyciela|Teacher panel', () => KL.teacher(), 'sm'), peb('eye', 'Pokazuj kształt dźwięków|Show the shape of sounds', () => { store.waves = !store.waves; save(); ui(); }, 'sm', { 'aria-pressed': String(store.waves) }), peb(store.snd ? 'snd' : 'mute', 'Dźwięk|Sound', () => { store.snd = snd.on = !store.snd; if (!snd.on) snd.stop(); save(); top(); }, 'sm', { 'aria-pressed': null }));
  const q = G.mode === 'play' && G.plan ? G.plan.filter(b => b.t !== 'show' && !b.extra) : [];
  el.replaceChildren(G.mode === 'title' ? flag() : peb('home', 'Wróć na ścieżkę|Back to the path', home, 'sm'), q.length ? h('div', { class: 'buds', html: q.map(b => b.ok ? BLOOM(b === G.beat ? 'new' : '') : BUD).join('') }) : h('span'), tog);
};
/* flaga języka: ta sama w całej klasie, więc bez czytania widać, czy wszyscy mają ten sam numer */
const drawFlag = KL.drawFlag = (x, W, H, seed) => { const r = KL.rng(seed + 5), C = KL.shuffle(r, ['#c4453f', '#ffce47', '#2f7a78', '#fffaf0', '#4f7fd6', '#e0782a', '#5a3b6e']), t = Math.floor(r() * 4), n = 2 + Math.floor(r() * 2); for (let i = 0; i <= n; i++) { x.fillStyle = C[i % 3]; if (t === 0) x.fillRect(0, i * H / (n + 1), W, H / (n + 1) + 1); else if (t === 1) x.fillRect(i * W / (n + 1), 0, W / (n + 1) + 1, H); else if (t === 2) { x.beginPath(); x.moveTo(0, 0); x.lineTo(W * (1.7 - i * 0.6), 0); x.lineTo(0, H * (1.9 - i * 0.65)); x.fill(); if (!i) { x.fillRect(0, 0, W, H); } } else { x.fillRect(i * W / 9, i * H / 7, W - i * W / 4.5, H - i * H / 3.5); } } const id = KL.pick(r, ['duck', 'melon', 'flower', 'shroom', 'cream', 'red']); A.ent(x, id, W / 2, H * 0.84, H / 150, { mood: 'joy' }); };
const flag = () => { const c = h('canvas', { class: 'flag', width: 168, height: 112, 'aria-hidden': 'true' }); drawFlag(c.getContext('2d'), 168, 112, KL.lang.seed * 3 + (KL.lang.own ? parseInt(KL.encode(KL.lang.g), 10) : 0)); return c; };
const title = () => {
  const el = $('title'); if (G.mode !== 'title') return el.replaceChildren(); const st = ST(), D = Math.min(st.done, KL.MEADOWS);
  const spot = k => { const c = h('canvas', { width: 160, height: 160 }), x = c.getContext('2d'); x.drawImage(A.bg(160, 160, k, 126, 1), 0, 0); if (k <= D + 1) { if (k === 7) A.fire(x, 80, 138, 0.8, 1); else A.ent(x, ['melon', 'cream', 'duck', 'shroom', 'red', 'elder'][k - 1], 80, 132, k === 4 ? 1 : 0.78, { mood: 'joy' }); } const lock = k === 7 ? !st.fire.length : k > D + 1; return h('button', { type: 'button', class: 'spot' + (k <= D && k < 7 ? ' done' : k === D + 1 && k < 7 ? ' next' : ''), disabled: lock, 'aria-label': k === 7 ? L('Ognisko: twoje zdania|Campfire: your sentences') : L('Łąka|Meadow') + ' ' + k, onclick: () => { snd.unlock(); k === 7 ? camp() : KL.play(k); } }, c, k < 7 && h('span', { class: 'dots' }, Array.from({ length: k }, () => h('i')))); };
  el.replaceChildren(h('h1', { class: 'logo', 'aria-label': 'CappyLingoLab' }, [...'CappyLingoLab'].map((c, i) => h('span', { class: i > 9 ? 'c' : i > 4 ? 'b' : '', 'aria-hidden': 'true' }, c))), h('div', { style: 'flex:1' }), h('div', { class: 'path' }, [1, 2, 3, 4, 5, 6, 7].map(spot)));
};
let cardEls = [];
const cards = () => { const el = $('cards'), box = $('stageBox').getBoundingClientRect(); cardEls = []; const n = G.cards.length; if (!n) return el.replaceChildren(); const nar = box.width < 760, aw = box.width * (nar ? 1 : 0.75) - 30, ah = box.height - 90, per = nar && n > 1 || ah / aw > 0.7 ? 2 : n === 4 && aw / ah < 2.6 ? 2 : n, rows = Math.ceil(n / per), w = Math.floor(Math.min(aw / per - 26, (ah / rows - 26) * 1.42, 380)), H = Math.floor(w / 1.42); el.replaceChildren(...G.cards.map((m, i) => { const d = Math.min(2, devicePixelRatio || 1), c = h('canvas', { width: w * d, height: H * d, style: `width:${w}px;height:${H}px` }); cardEls.push({ c, m, d, w, H, off: i * 0.4 }); const b = h('button', { type: 'button', class: 'card', style: `animation-delay:${i * 0.09}s`, 'aria-label': L('Obrazek|Picture') + ' ' + (i + 1) + (KL.slowami ? ': ' + L(KL.slowami(m)) : ''), onclick: () => choose(m, b) }, c); return b; })); el.style.maxWidth = ''; el.style.paddingInline = per * (w + 26) < aw && rows > 1 ? Math.floor((aw - per * (w + 28)) / 2) + 'px' : ''; };
const go = () => { const el = $('go'), b = G.beat; el.replaceChildren(...(G.mode === 'party' ? [peb(G.k < KL.MEADOWS ? 'next' : 'play', G.k < KL.MEADOWS ? 'Następna łąka|Next meadow' : 'Do ogniska|To the campfire', () => G.k < KL.MEADOWS ? KL.play(G.k + 1) : camp(), 'big')] : G.mode === 'play' && b && b.t === 'show' && !G.busy ? [peb('next', 'Dalej|Next', () => { if (!G.busy) step(); }, 'main')] : [])); };
const ui = KL.ui = () => { $('teacher').hidden = G.mode !== 'teacher'; $('game').hidden = G.mode === 'teacher'; if (G.mode === 'teacher') return; $('beach').hidden = G.mode === 'title'; top(); tools(); shelf(); size(); title(); cards(); go(); if (G.mode === 'title') nudge(); };

/* ---- pismo: patyk i piasek ---- */
const write = (w, done) => {
  const st = ST(), dlg = $('sand'); let ink = (st.glyphs[w] || []).map(s => s.slice()), cur = null; const cv = h('canvas', { width: 500, height: 500 }), x = cv.getContext('2d'), back = h('div'), pad = h('div', { class: 'pad' }); pad.innerHTML = KL.shellSVG(KL.lang, w, hash(w), null, store.waves); pad.append(cv);
  const draw = () => { x.clearRect(0, 0, 500, 500); x.lineCap = x.lineJoin = 'round'; for (const [c, W, o] of [['rgba(255,246,225,.8)', 27, 3], ['#33231a', 23, 0]]) { x.strokeStyle = c; x.lineWidth = W; ink.concat(cur ? [cur] : []).forEach(s => { x.beginPath(); s.forEach((p, i) => { const X = 60 + p[0] * 3.8 + o, Y = 50 + p[1] * 3.8 + o; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); if (s.length === 1) x.lineTo(60 + s[0][0] * 3.8 + o + 0.5, 50 + s[0][1] * 3.8 + o); x.stroke(); }); } };
  const at = e => { const r = cv.getBoundingClientRect(), f = (v, o) => Math.max(0, Math.min(100, Math.round((v * 500 - o) / 3.8))); return [f((e.clientX - r.left) / r.width, 60), f((e.clientY - r.top) / r.height, 50)]; };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pad.setPointerCapture(e.pointerId); cur = [at(e)]; draw(); }); pad.addEventListener('pointermove', e => { if (!cur) return; const p = at(e), q = cur[cur.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.5) { cur.push(p); if (cur.length % 5 === 0) snd.fx('sand'); draw(); } });
  const up = () => { if (cur && ink.length < 14) ink.push(cur.slice(0, 160)); cur = null; draw(); }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  const end = () => { dlg.removeEventListener('close', end); if (ink.length) st.glyphs[w] = ink; else delete st.glyphs[w]; save(); G.sel = null; shelf(); tools(); if (done) done(); };
  dlg.replaceChildren(pad, h('div', { class: 'acts' }, peb('ear', 'Posłuchaj muszli|Listen to the shell', () => snd.speak(KL.lang, [w], 1.05)), peb('sweep', 'Wygładź piasek|Smooth the sand', () => { ink = []; snd.fx('sand'); draw(); }), peb('ok', 'Gotowe|Done', () => dlg.close(), 'main'))); dlg.setAttribute('aria-label', L('Narysuj własny znak dla tej muszli|Draw your own sign for this shell')); dlg.addEventListener('close', end); draw(); dlg.showModal(); if (!G.busy || done) snd.speak(KL.lang, [w], 1.05);
};
KL.write = write;

/* plakat: wymyślone znaki obok tego, co znaczą */
const poster = KL.poster = () => {
  const st = ST(), all = Object.keys(KL.lang.words).filter(w => st.glyphs[w]), list = all.length ? all : st.heard, n = Math.max(1, list.length), per = n < 5 ? n : 4, S = 300, W = per * S + 120, H = Math.ceil(n / per) * S + 250, c = h('canvas', { width: W, height: H }), x = c.getContext('2d'); x.fillStyle = '#ecd3a4'; x.fillRect(0, 0, W, H); const r = KL.rng(9); for (let i = 0; i < W * H / 300; i++) { x.fillStyle = i % 2 ? 'rgba(140,95,40,.2)' : 'rgba(255,248,225,.5)'; x.fillRect(r() * W, r() * H, 2, 2); } x.save(); x.translate(60, 40); x.beginPath(); x.rect(0, 0, 168, 112); x.clip(); drawFlag(x, 168, 112, KL.lang.seed * 3 + (KL.lang.own ? parseInt(KL.encode(KL.lang.g), 10) : 0)); x.restore(); A.ent(x, 'elder', W - 150, 168, 0.95, { dir: -1, mood: 'joy' });
  const load = w => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(KL.shellSVG(KL.lang, w, hash(w), st.glyphs[w], store.waves).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" ')); });
  return Promise.all(list.map(load)).then(ims => { ims.forEach((im, i) => { const X = 60 + (i % per) * S, Y = 190 + Math.floor(i / per) * S, w = list[i]; if (im) x.drawImage(im, X + 10, Y + 8, 190, 190); meaning(x, w, X + 215, Y + 250, 0.7); }); x.fillStyle = '#5a4020'; x.font = '600 22px "Trebuchet MS",sans-serif'; x.textAlign = 'right'; x.fillText('CappyLingoLab · CappySoft.pl', W - 60, H - 22); const a = h('a', { href: c.toDataURL('image/png'), download: 'kapilingolab-pismo.png' }); a.click(); return c; });
};
const meaning = KL.meaning = (x, w, X, Y, s) => { if (KL.NOUNS.includes(w)) A.ent(x, w, X, Y, s, {}); else if (KL.VERBS.includes(w)) A.scene(x, X - 12, Y, s * 0.55, KL.mean('red', w, 'melon'), { eat: 1.35, push: 1.7, hug: 1.9, hop: 1.65 }[w], {}); else if (KL.ADJ.includes(w)) { A.ent(x, 'stone', X - 28 * s, Y, s * (w === 'big' ? 1.3 : 0.5), {}); A.ent(x, 'stone', X + 62 * s, Y, s * (w === 'big' ? 0.45 : 1.2), {}); x.fillStyle = 'rgba(236,211,164,.72)'; x.fillRect(X + (w === 'big' ? 28 : 0) * s, Y - 80 * s, 100 * s, 90 * s); } else if (w === 'PL') { for (const d of [-44, 0, 44]) A.ent(x, 'stone', X + d * s, Y + (d ? -8 : 4), s * 0.55, {}); } else if (w === 'NEG') { A.ent(x, 'red', X, Y, s * 0.9, { mood: 'shut', head: -0.3 }); } else { A.ent(x, 'red', X - 52 * s, Y, s * 0.55, {}); A.ent(x, 'melon', X + 44 * s, Y, s * 0.9, {}); } };

/* ---- rysowanie ---- */
let W = 0, H = 0, D = 1; const cv = $('stage'), X = cv.getContext('2d');
const size = () => { const r = $('stageBox').getBoundingClientRect(); D = Math.min(2, devicePixelRatio || 1); const w = Math.round(r.width), hh = Math.round(r.height); if (!w || !hh || (w === W && hh === H && cv.width === w * D)) return; W = w; H = hh; cv.width = W * D; cv.height = H * D; };
const voice = () => { const k = G.talk; if (!k) return null; const t = now() - k.t0; for (const w of k.tm.words) for (const q of w.ph) if (t >= q.t && t < q.t + q.d) return { kind: KL.PHON[q.p].kind, u: (t - q.t) / q.d, w }; return { kind: null }; };
/* każda barwa dźwięku ma swój ruch, więc język widać także bez dźwięku */
const pose = v => { if (!v || !v.kind) return {}; const s = Math.sin(v.u * Math.PI), z = Math.sin(v.u * 30); return { whistle: { head: -0.42 * s, mouth: 0.16, sy: 1 + 0.06 * s }, hum: { belly: s * 1.1, head: 0.14 * s, mood: 'shut' }, click: { y: -16 * s, mouth: z > 0 ? 0.5 : 0 }, purr: { rot: z * 0.035, mood: 'joy', belly: 0.4 }, chirp: { head: z * 0.2, mouth: 0.3 }, bubble: { sx: 1 + 0.12 * s, sy: 1 - 0.14 * s, mouth: 0.7 * s } }[v.kind]; };
const frame = () => {
  requestAnimationFrame(frame); if (G.mode === 'teacher' || !W) return; const t = now(), k = G.mode === 'title' ? 5 : G.mode === 'fire' ? 7 : G.k, gy = Math.round(H * (G.mode === 'title' ? 0.6 : 0.84)); X.setTransform(D, 0, 0, D, 0, 0); X.drawImage(A.bg(W, H, k, gy, D), 0, 0, W, H);
  const v = voice(), who = G.talk && G.talk.who, breath = 1 + Math.sin(t * 1.7) * 0.012;
  if (G.mode === 'title') { const u = Math.min(W / 900, H / 620) * 0.95; ['red', 'cream', 'duck'].forEach((n, i) => A.ent(X, n, W * (0.33 + i * 0.17), gy + 6, u * 1.1, { sy: 1 + Math.sin(t * 1.7 + i) * 0.015, dir: i === 2 ? -1 : 1, head: Math.sin(t * 0.8 + i * 2) * 0.06, y: Math.max(0, Math.sin(t * 0.9 + i * 2.1) - 0.93) * -260, mood: Math.sin(t * 0.7 + i * 3) > 0.96 ? 'shut' : null })); return; }
  const u = Math.min(W * 0.78 / 540, H * 0.62 / 230), ex = Math.max(62 * u + 14, W * 0.12), cx = W * 0.58, es = u * 1.02, joy = G.joy ? Math.abs(Math.sin((t - G.joy) * 7)) : 0;
  /* starsza kapibara na kamieniu */
  X.save(); X.translate(ex, gy + 4); X.scale(es, es); X.fillStyle = 'rgba(30,20,10,.2)'; X.beginPath(); X.ellipse(0, 4, 78, 9, 0, 0, Math.PI * 2); X.fill(); X.fillStyle = k === 7 ? '#3d4a58' : '#7f8a80'; X.beginPath(); X.moveTo(-72, 4); X.bezierCurveTo(-78, -30, -30, -36, 6, -34); X.bezierCurveTo(50, -36, 80, -20, 72, 4); X.fill(); X.restore();
  const e = Object.assign({ sit: true, sy: breath }, who === 'elder' || who === 'cream' ? pose(v) : {}); if (G.no) { e.head = Math.sin((t - G.no) * 14) * 0.3; e.mood = 'shut'; } if (G.huh) { e.rot = -0.12; e.head = 0.3; e.mood = 'wide'; } if (joy) { e.y = -joy * 18; e.mood = 'joy'; } A.ent(X, 'elder', ex, gy - 28 * es, es * 0.98, e);
  if (G.mode === 'fire') A.fire(X, W * 0.33, gy + 14, u * 1.1, t);
  if (G.target) { const bw = Math.min(W * 0.56, H * 0.72, 430), bh = bw * 0.6, bx = Math.min(W - bw / 2 - 12, W * 0.62), by = Math.max(bh / 2 + 58, H * 0.3), c = A.cloud(X, bx, by, bw, bh, ex + 52 * es, gy - 150 * es); X.save(); X.clip(c); A.scene(X, bx - bw * 0.03, by + bh * 0.3, bw / 560, G.target.m, Math.min(KL.DUR, (t - G.target.t0) % (KL.DUR + 0.9)), {}); X.restore(); }
  if (G.perf) { const p = G.perf, el = t - p.t0; A.scene(X, G.mode === 'fire' ? W * 0.66 : cx, gy + 10, G.target ? u * 0.86 : u, p.m, Math.min(KL.DUR, el * G.speed), { mirror: p.mirror }); }
  else if (!cardEls.length) ['red', 'cream', 'duck'].forEach((n, i) => { const o = { sy: 1 + Math.sin(t * 1.7 + i * 2) * 0.014, dir: G.talk && who !== 'horn' ? -1 : i === 2 ? -1 : 1, mood: Math.sin(t * 0.8 + i * 3) > 0.95 ? 'shut' : null, sit: n !== 'duck' && !joy }; if (G.huh) { o.head = 0.32; o.mood = 'wide'; o.rot = 0.08; } if (joy || G.mode === 'party') { o.y = -Math.abs(Math.sin((t - G.joy) * 6 + i)) * 34; o.mood = 'joy'; } A.ent(X, n, (G.mode === 'fire' ? W * 0.68 : cx) + (i - 1) * 150 * u, gy + 8, u * 0.86, o); });
  if (G.joy) for (let i = 0; i < 26; i++) { const a = (t - G.joy) * (0.5 + (i % 5) * 0.12) + i * 0.137, q = a % 1; X.save(); X.translate((i * 97 % 100) / 100 * W + Math.sin(a * 9) * 12, q * gy); X.rotate(a * 6); X.fillStyle = ['#e85a88', '#ffce47', '#fffaf0', '#f58aa0'][i % 4]; X.beginPath(); X.ellipse(0, 0, 8, 5, 0, 0, Math.PI * 2); X.fill(); X.restore(); }
  /* fala dźwięku nad pyskiem albo nad rogiem */
  if (G.talk && v) { const hx = who === 'horn' ? W - 60 : ex + 84 * es, hy = who === 'horn' ? H - 6 : gy - 120 * es; X.lineCap = X.lineJoin = 'round'; if (v.kind) for (let i = 0; i < 3; i++) { const q = (v.u + i / 3) % 1; X.globalAlpha = (1 - q) * 0.8; X.strokeStyle = '#fffaf0'; X.lineWidth = 5; X.beginPath(); X.arc(hx, hy, 14 + q * 46 * u, who === 'horn' ? -2.6 : -0.9, who === 'horn' ? -1.6 : 0.5); X.stroke(); } X.globalAlpha = 1;
    if (store.waves) { const tm = G.talk.tm, el = t - G.talk.t0, parts = tm.words.map(w => KL.waveD(KL.lang, w.w)), gap = 22, tw = parts.reduce((a, p) => a + p.w + gap, -gap), z = Math.min(2.2, (W * 0.66) / tw); X.save(); X.translate(W * 0.58 - tw * z / 2, G.target ? H - 34 * z - 16 : 74); X.fillStyle = 'rgba(255,250,240,.92)'; X.beginPath(); X.roundRect(-18, -10, tw * z + 36, 34 * z + 18, 16); X.fill(); X.scale(z, z); let q = 0; parts.forEach((p, i) => { X.save(); X.translate(q, 0); X.strokeStyle = tm.words[i].t <= el ? '#b8492f' : '#cbb794'; X.lineWidth = 3.4; X.stroke(new Path2D(p.d)); X.restore(); q += p.w + gap; }); X.restore(); } }
  for (const c of cardEls) { const x = c.c.getContext('2d'); x.setTransform(c.d, 0, 0, c.d, 0, 0); x.drawImage(A.bg(c.w, c.H, k, Math.round(c.H * 0.8), c.d), 0, 0, c.w, c.H); A.scene(x, c.w / 2, c.H * 0.86, c.w / (c.m.v ? 480 : 250), c.m, Math.min(KL.DUR, (t + c.off) % (KL.DUR + 0.7)), {}); }
};

KL.start = () => {
  snd.on = store.snd; if (!fromHash()) { if (store.seed) KL.setLang(store.seed, KL.decode(store.own)); else KL.setLang(KL.pick(Math.random, KL.verified()[1])); } document.documentElement.lang = store.ui;
  window.addEventListener('hashchange', () => { if (fromHash()) home(); }); window.addEventListener('resize', () => { size(); if (G.cards.length) cards(); }); new ResizeObserver(size).observe($('stageBox')); document.addEventListener('pointerdown', () => { if (snd.on) snd.unlock(); }, { capture: true, passive: true });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && G.sel) { G.sel = null; shelf(); } }); ui(); frame();
};
})();
