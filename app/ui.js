import { tile, standing, sideHand, wall } from './tile-art.js';
import { icon } from './art.js';
import { play, wake, setSound } from './sound.js';
import { Match } from './match.js';
import { parse, WINDS } from './engine/tiles.js';
import { RULES } from './engine/rules.js';
import { pointsSoFar } from './engine/score.js';
import { lang, tr } from './i18n.js';
import { account, changePassword, deleteAccount, enter, leave as signOut, startAccount, store } from './account.js';
import { BOTS, planLabel } from './engine/bots.js';
import { summary, tournament, mainHand, place } from './engine/sim.js';

const $ = s => document.querySelector(s), view = $('#view'), sheet = $('#sheet');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const f = (x, d = 0) => lang.now === 'en' ? x.toFixed(d) : x.toFixed(d).replace('.', ','), pc = x => f(100 * x) + '%', sign = x => (x > 0 ? '+' : '') + f(x);
const TABLES = {
  mudah: { name: 'Mudah', pick: ['acak', 'pemula', 'pemula'] },
  campur: { name: 'Campur', pick: ['pemula', 'pembalap|lumayan', 'seimbang|cepat|besar'] },
  kuat: { name: 'Kuat', pick: ['cepat', 'seimbang|adaptif', 'tertutup|bertahan|besar'] },
  rahasia: { name: 'Rahasia', pick: Array(3).fill(Object.keys(BOTS).join('|')) },
};
const NICK = ['Anda', 'Kanan', 'Seberang', 'Kiri'];
const set = { table: 'campur', level: 'lanjutan', mode: 'latihan', tempo: 1100, sound: true, lang: 'id' };
function loadSet() { const s = store.get('set', {}); for (const k in set) if (typeof s[k] === typeof set[k]) set[k] = s[k]; if (!TABLES[set.table]) set.table = 'campur'; setSound(set.sound); lang.now = set.lang; }
loadSet();
const wind = i => tr(WINDS[i]);
const label = t => t < 27 ? `${t % 9 + 1} ${tr(['aksara', 'koin', 'bambu'][t / 9 | 0])}` : t < 34 ? tr(['Timur', 'Selatan', 'Barat', 'Utara', 'Merah', 'Hijau', 'Putih'][t - 27]) : `${tr(t < 38 ? 'bunga merah' : 'bunga hitam')} ${(t - 34) % 4 + 1}`;
let match = null, playing = false, timer = 0, clock = 0, sel = -1, shout = null, drop = false, moved = '', beat = ''; // beat: the move being shown right now
let analysis = null;
let arr = [], manual = false, drag = null, pending = false, touched = 0, dropped = null; // dropped: the turn whose new tile has been animated; arr: the hand as shown, 'J' = joker

// ---------- game flow ----------
function newRound() {
  const pick = s => { const o = s.split('|'); return o[Math.random() * o.length | 0]; };
  const bots = TABLES[set.table].pick.map(pick).sort(() => Math.random() - 0.5);
  begin(new Match({ seed: 1e6 + Math.random() * 1e6 | 0, bots, level: set.level, mode: set.mode, hidden: set.table === 'rahasia', dealer: Math.random() * 4 | 0, at: Date.now() }));
}
function begin(m) {
  match = m; manual = false; m.hooks.event = onEvent; m.start(); playing = true; shout = null;
  while (m.replaying) { // walk through finished games and decisions without drawing them
    const s = m.advance();
    if (s === 'you' || s === 'end' && (!m.answers[m.gameNo + 1] || !m.next())) m.replaying = false;
  }
  drawTable(); loop();
}
function onEvent(e) {
  if (['discard', 'chi', 'pong', 'kang', 'false'].includes(e.type)) moved = e.type;
  if (e.type === 'discard') { drop = true; play(e.seat ? 'tile' : 'mine'); }
  if (['chi', 'pong', 'kang'].includes(e.type)) { shout = { seat: e.seat, text: e.type.toUpperCase() + '!' }; play('call'); }
  if (e.type === 'false') { shout = { seat: e.seat, text: tr('Salah HU!'), bad: true }; play('lose'); }
  if (e.type === 'end' && e.res.type !== 'draw') { shout = { seat: e.res.winner, text: e.res.type === 'zimo' ? 'ZI-MO!' : 'HU!' }; play(e.res.winner === 0 ? 'win' : 'lose'); }
}
function loop() {
  clearTimeout(timer);
  if (!playing || !match) return;
  const s = match.advance();
  if (s === 'you') { moved = beat = ''; sel = -1; if (match.q.type === 'turn') play('turn'); drawTable(); startClock(); return; }
  if (s === 'end') { moved = beat = ''; drawTable(); timer = setTimeout(finishGame, set.tempo ? 1000 : 0); return; }
  pace();
}
/** Shows a move for a moment before the next player acts. */
function pace() {
  const kind = moved; moved = ''; if (kind) beat = kind;
  if (kind && !match.step.done) drawTable();
  if (kind && set.tempo && !match.step.done) timer = setTimeout(loop, set.tempo * (kind === 'discard' ? 1 : 1.7)); else queueMicrotask(loop);
}
function act(a) {
  if (!match?.q) return;
  clearInterval(clock); const m = match; m.answer(a); sel = -1;
  store.set('round', m.save()); clearTimeout(timer); pace();
}
function startClock() {
  clearInterval(clock);
  if (match.cfg.mode !== 'tanding') return;
  let end = Date.now() + (match.q.type === 'claim' ? 3000 : match.cfg.level === 'pemula' ? 8000 : 5000), span = end - Date.now();
  match.ext ??= {}; match.ext[match.gameNo] ??= 2;
  match.extend = () => { if (match.ext[match.gameNo] > 0) { match.ext[match.gameNo]--; end += 15000; span = end - Date.now(); drawTable(); } };
  clock = setInterval(() => {
    const left = end - Date.now(), i = $('.clock i'); if (i) i.style.width = Math.max(0, 100 * left / span) + '%';
    if (left > 0) return;
    clearInterval(clock); const q = match.q, p = q.g.players[0];
    if (q.type === 'claim') act({ a: 'pass' });
    else {
      const again = match.answers.flat().some(a => a.slow); // the first time is a warning, after that the hand is dead
      if (!again) shout = { seat: 0, text: tr('Terlambat!'), bad: true };
      act({ a: 'discard', slow: true, late: again, t: p.last >= 0 && p.last < 34 && p.c[p.last] ? p.last : [...p.c].findLastIndex(x => x) });
    }
  }, 100);
}
const stop = () => { stopDrag(); playing = false; clearTimeout(timer); clearInterval(clock); };

// ---------- the table ----------
const handList = p => { const h = []; for (let t = 0; t < 34; t++) for (let i = 0; i < p.c[t]; i++) h.push(t); return h; };
/** Keeps the player's own order once they have moved a tile; until then the hand is sorted with the new tile last. */
function arrange(p, drawn) {
  const have = [...Array(p.j).fill('J'), ...handList(p)];
  if (!manual) {
    arr = have; const i = drawn ? arr.lastIndexOf(p.last) : -1;
    if (i >= 0) arr.push(...arr.splice(i, 1));
    return;
  }
  const left = [...have], keep = arr.filter(x => { const i = left.indexOf(x); if (i < 0) return false; left.splice(i, 1); return true; });
  arr = [...keep, ...left];
}
function tapTile(i) {
  if (match?.q?.type !== 'turn' || arr[i] === 'J') return;
  if (sel === i) return throwAt(i);
  sel = i; play('pick'); drawTable();
}
const throwAt = i => { const t = arr[i]; if (manual) arr.splice(i, 1); act({ a: 'discard', t }); };
const meldTiles = m => (m.k === 'chi' ? [m.t, m.t + 1, m.t + 2] : Array(m.k === 'kang' ? 4 : 3).fill(m.t)).map((t, i) => m.concealed && (i === 0 || i === 3) ? tile('back') : tile(t)).join('');
const melds = p => `<div class="melds">${p.melds.map(m => `<span>${meldTiles(m)}</span>`).join('')}${p.flowers.length ? `<span class="fl" role="group" aria-label="${tr('Bunga')}">${icon.flower}${p.flowers.map(t => tile(t)).join('')}</span>` : ''}</div>`;
/** One player's discards, in a box in front of them. Long games get more, smaller columns so the box keeps its size. */
const river = (p, g, side) => {
  const last = g.last && !g.over && g.last.from === p.seat ? p.discards.length - 1 : -1, n = p.discards.filter(t => t >= 0).length;
  return `<div class="river ${side} ${n > (side === 'n' || side === 's' ? 16 : 9) ? 'many' : ''}">${p.discards.map((t, i) => t < 0 ? '' : `<span class="${i === last ? 'new' + (drop ? ' drop' : '') : ''}">${tile(t)}</span>`).join('')}</div>`;
};
const botName = (m, s) => s ? tr(BOTS[m.cfg.bots[s - 1]].name) : tr('Anda');
/** KANG and penalties count at once, so they show in the score before the game ends. */
const live = (p, m) => m.scores[p.seat] + (m.g.over ? 0 : p.quad + p.penalty);
const mineNow = (p, g) => { // points already in my hand, paid out only with a win
  const s = pointsSoFar({ c: p.c, j: p.j, melds: p.melds, flowers: p.flowers, seat: p.wind, table: g.tableWind });
  return `<b class="pts" aria-label="${tr('{0} poin di tangan', s.points)}${s.items.map(x => `, ${tr(x[0])} ${x[1]}`).join('')}">${tr('{0} poin', s.points)}</b>`;
};
const seat = (p, m, on) => `<div class="seat ${on ? 'on' : ''} ${p.dead ? 'dead' : ''}" aria-label="${tr('{0}, {1}, skor {2}', tr(NICK[p.seat]), wind(p.wind), live(p, m))}"><small>${wind(p.wind)}</small><em>${sign(live(p, m))}</em></div>${p.seat || p.dead ? '' : mineNow(p, m.g)}`;
const SEGS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
const SEG = { a: 'M3 1h14l-3 3H6z', b: 'M18 2v14l-3-3V5z', c: 'M18 18v14l-3-3v-8z', d: 'M3 33h14l-3-3H6z', e: 'M2 18v14l3-3v-8z', f: 'M2 2v14l3-3V5z', g: 'M3 17l2-1.500h10l2 1.500-2 1.500H5z' };
/** A number on the centre display. */
const led = n => [...String(n).padStart(2, '0')].map(x => `<svg viewBox="0 0 20 34" aria-hidden="true">${Object.entries(SEG).map(([k, d]) => `<path d="${d}" fill="${SEGS[x].includes(k) ? '#a5e8ff' : '#12303a'}"/>`).join('')}</svg>`).join('');
const hidden = p => p.j + p.c.reduce((a, b) => a + b, 0); // how many tiles a player still holds
function drawTable() {
  if (!match || location.hash.slice(1) && location.hash !== '#main') return;
  if (drag?.ghost) { pending = true; return; } // do not pull the tile out from under the finger
  document.body.classList.add('playing');
  const m = match, g = m.g, P = g.players, me = P[0], q = m.q, timed = m.cfg.mode === 'tanding';
  const said = q?.type === 'claim' || beat === 'discard' && !g.over; // someone has just thrown a tile
  const now = g.over ? -1 : said ? g.last.from : q ? 0 : m.step.value?.type === 'turn' ? m.step.value.seat : g.last ? g.last.from : g.dealer;
  const drawn = q?.type === 'turn' && me.last >= 0 && me.last < 34;
  arrange(me, drawn);
  const fresh = drawn && dropped !== q; // redraws within a turn must not replay the drop
  if (fresh) dropped = q;
  // what is happening, in one line
  const name = s => s ? wind(P[s].wind) : tr('Anda');
  const big = me.dead && !said ? tr('Tangan mati') : g.over ? '' : said ? tr('{0} membuang {1}', name(g.last.from), label(g.last.t)) : now === 0 ? tr('Giliran Anda') : tr('Giliran {0}', name(now));
  let b = '';
  const show = ts => `<span>${ts.map(t => tile(t)).join('')}</span>`;
  if (q?.type === 'claim') {
    if (q.canWin) b += '<button class="go" data-do="hu"><span class="w"><u>H</u>U</span></button>';
    if (q.kang) b += `<button class="kang" data-do="kang"><span class="w"><u>K</u>ANG</span>${show(Array(4).fill(q.t))}</button>`;
    if (q.pong) b += `<button class="pong" data-do="pong"><span class="w"><u>P</u>ONG</span>${show(Array(3).fill(q.t))}</button>`;
    for (const [i, s] of q.chi.entries()) b += `<button class="chi" data-do="chi" data-s="${s}"><span class="w">${i ? `CHI <u>${i + 1}</u>` : '<u>C</u>HI'}</span>${show([s, s + 1, s + 2])}</button>`;
    b += '<button data-do="pass"><span class="w">' + tr('<u>L</u>ewat') + '</span></button>';
  } else if (q) {
    if (q.canWin) b += '<button class="go" data-do="zimo">ZI-MO</button>';
    for (const k of q.kangs) b += `<button class="kang" data-do="kang" data-t="${k.t}"><span class="w"><u>K</u>ANG</span>${show([k.t])}</button>`;
    if (sel >= 0) b += `<button class="go throw" data-do="throw">${tr('Buang')} ${tile(arr[sel])}</button>`;
  }
  const right = q?.type === 'turn' && timed ? `<button data-do="extend" aria-label="${tr('Tambah 15 detik, sisa {0}', m.ext?.[m.gameNo] ?? 2)}" ${m.ext?.[m.gameNo] === 0 ? 'disabled' : ''}>${icon.clock}</button>`
    : '';
  const stacks = Math.ceil(g.wall.length / 2), newest = drawn ? arr.lastIndexOf(me.last) : -1, extra = p => p.melds.length || p.flowers.length ? melds(p) : '';
  view.innerHTML = `<div class="table ${q ? '' : 'wait'}"><div class="cloth"></div>
  <div class="top"><button data-do="menu" aria-label="${tr('Jeda')}">${icon.pause}</button><div class="info"><span>${tr('Main {0}', `<b>${m.gameNo + 1}/${m.rules.games}</b>`)}</span><span>${tr('Angin meja {0}', `<b>${wind(g.tableWind)}</b>`)}</span></div><div class="joker">Joker ${tile(g.joker, true)}</div></div>
  <div class="north">${seat(P[2], m, now === 2)}<div class="backs">${standing(hidden(P[2]))}</div>${extra(P[2])}</div>
  <div class="board">
    <div class="flank l a">${seat(P[3], m, now === 3)}</div>${river(P[2], g, 'n')}<div class="flank r a">${seat(P[1], m, now === 1)}</div>
    <div class="mid">${sideHand(hidden(P[3]), 'l')}${wall(Math.min(20, stacks), 'l')}${river(P[3], g, 'w')}<div class="dial ${now < 0 ? '' : 'd' + now}"><i></i><i></i><i></i><i></i>${q?.type === 'claim' ? tile(q.t) : ''}<b class="left" aria-label="${tr('Sisa {0} ubin', g.wall.length)}">${led(g.wall.length)}</b></div>${river(P[1], g, 'e')}${wall(Math.max(0, stacks - 20), 'r')}${sideHand(hidden(P[1]), 'r')}</div>
    <div class="flank l b">${extra(P[3])}</div>${river(me, g, 's')}<div class="flank r b">${extra(P[1])}</div></div>
  <div class="say" role="status"><b>${big}</b></div>
  <div class="act ${b.split('<button').length > 5 ? 'many' : ''}">${b}</div>
  <div class="mine">${seat(me, m, now === 0)}${melds(me)}${manual ? `<button data-do="sort" aria-label="${tr('Urutkan ubin')}">${icon.sort}</button>` : ''}${right}</div>
  <div class="rack">${timed && q ? '<div class="clock"><i></i></div>' : ''}
    <div class="hand">${arr.map((t, i) => `<button data-i="${i}" aria-label="${t === 'J' ? 'Joker' : label(t)}${i === newest ? tr(', ubin baru') : ''}" aria-disabled="${q?.type !== 'turn' || t === 'J'}" class="${i === sel ? 'sel' : ''} ${i === newest ? 'newest' + (fresh ? ' new' : '') : ''}">${t === 'J' ? tile(g.joker, true) : tile(t)}</button>`).join('')}</div></div>
  ${shout ? `<div class="shout s${shout.seat} ${shout.bad ? 'bad' : ''}" role="status">${shout.text}</div>` : ''}</div>`;
  fit();
  shout = null; drop = false;
}
/** Makes the discards as large as the screen allows. Within one game they only ever get smaller, so the table does not jump about. */
let step = 0, sizeFor = '';
function fit() {
  const el = $('.table'), board = $('.board'); if (!el) return;
  const key = [innerWidth, innerHeight, match.cfg.seed, match.gameNo].join();
  if (key !== sizeFor) { sizeFor = key; step = 0; }
  el.style.removeProperty('--m');
  const own = getComputedStyle(el).getPropertyValue('--m'), base = Math.round(parseFloat(own) * (own.includes('vh') ? innerHeight / 100 : 1)), sizes = []; // [discards, other players' sets]
  for (let d = innerWidth >= 1000 ? Math.max(46, Math.round(innerHeight / 14)) : 46; d >= 22; d--) sizes.push([d, base]);
  for (let m = base - 1; m >= 13; m--) sizes.push([22, m]);
  for (let d = 21; d >= 11; d--) sizes.push([d, 13]);
  for (; ; step++) {
    const [d, m] = sizes[step]; el.style.setProperty('--d', d + 'px'); el.style.setProperty('--m', m + 'px');
    if (step === sizes.length - 1 || view.scrollHeight <= view.clientHeight + 1 && board.scrollWidth <= board.clientWidth) return;
  }
}
addEventListener('resize', () => { if (match) fit(); });
document.fonts?.ready.then(() => { sizeFor = ''; if (match) fit(); });
addEventListener('pointerdown', wake, true);
view.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.i !== undefined) {
    if (Date.now() - touched > 500) tapTile(+d.i); // fingers and mouse were handled on release; this is the keyboard
    return;
  }
  if (d.do === 'throw') { if (sel >= 0) throwAt(sel); return; }
  if (['hu', 'pong', 'pass', 'zimo'].includes(d.do)) return act({ a: d.do });
  if (d.do === 'kang') return act(match.q.type === 'turn' ? { a: 'kang', t: +d.t } : { a: 'kang' });
  if (d.do === 'chi') return act({ a: 'chi', s: +d.s });
  handlers[d.do]?.(d, b);
});

// keyboard: arrows choose a tile, Enter throws it, letters answer a call, Esc pauses
const KEYS = { h: ['hu', 'zimo'], p: ['pong'], k: ['kang'], c: ['chi'], l: ['pass'], s: ['pass'] };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !document.body.classList.contains('playing')) return;
  const on = document.activeElement?.closest('button'), k = e.key.toLowerCase();
  if (!sheet.hidden) {
    if (k === 'escape') sheet.querySelector('[data-do=close]')?.click();
    else if (k === 'enter' && !on && !e.repeat) sheet.querySelector('.foot .go')?.click();
    return;
  }
  if (k === 'escape') return menu();
  const q = match?.q; if (!q || e.repeat && !k.startsWith('arrow')) return;
  if (k === '2' || k === '3') return view.querySelectorAll('.act .chi')[k - 1]?.click();
  if (KEYS[k]) return KEYS[k].some(d => { const b = view.querySelector(`.act [data-do=${d}]`); b?.click(); return b; });
  if (q.type !== 'turn') return;
  if (k === 'enter' && !on && sel >= 0) return throwAt(sel);
  const step = { arrowleft: -1, arrowright: 1 }[k]; if (!step) return;
  e.preventDefault(); let i = sel < 0 ? (step > 0 ? -1 : arr.length) : sel;
  do i += step; while (arr[i] === 'J');
  if (i >= 0 && i < arr.length) { sel = i; play('pick'); drawTable(); }
});

// drag a tile to rearrange the hand; works while others play too
view.addEventListener('pointerdown', e => {
  const el = e.target.closest('.hand button');
  if (el && !drag && e.isPrimary && !e.button) drag = { el, code: arr[el.dataset.i], id: e.pointerId, x: e.clientX, y: e.clientY, from: +el.dataset.i, to: +el.dataset.i };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.ghost) {
    if (Math.hypot(dx, dy) < 9) return;
    if (!drag.el.isConnected) { drag = null; return; } // the table was redrawn before the finger moved
    drag.tiles = [...document.querySelectorAll('.hand button')]; drag.slots = drag.tiles.map(x => x.getBoundingClientRect());
    const r = drag.slots[drag.from]; drag.ghost = drag.el.cloneNode(true); drag.ghost.className = 'ghost'; drag.ghost.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`;
    document.body.append(drag.ghost); drag.el.classList.add('held'); play('pick');
  }
  drag.ghost.style.transform = `translate(${dx}px,${dy}px) scale(1.12)`;
  let to = drag.to, near = Infinity;
  drag.slots.forEach((r, i) => { const d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < near) { near = d; to = i; } });
  if (to === drag.to) return;
  drag.to = to; // CSS order moves the others aside without touching the page structure
  drag.tiles.forEach((x, i) => { x.style.order = i === drag.from ? to : i > drag.from && i <= to ? i - 1 : i < drag.from && i >= to ? i + 1 : i; });
});
const endDrag = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const { ghost, from, to, code } = drag; drag = null; touched = Date.now();
  // browsers may drop the click of a quick tap after a drag, so a tap counts when the finger lifts
  if (!ghost) { if (e.type === 'pointerup' && arr[from] === code) tapTile(from); return; }
  ghost.remove();
  if (e.type === 'pointerup' && from !== to) { arr.splice(to, 0, ...arr.splice(from, 1)); manual = true; sel = -1; play('tile'); }
  if (playing || pending) { pending = false; drawTable(); }
};
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
const stopDrag = () => { drag?.ghost?.remove(); drag = null; pending = false; };

// ---------- result sheets ----------
const showSheet = html => { sheet.innerHTML = `<div>${html}</div>`; sheet.hidden = false; };
sheet.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (d) sheetDo[d.do]?.(d); });
const seg = (name, list) => `<div class="seg" role="group">${list.map(([v, n]) => `<button data-do="set" data-k="${name}" data-v="${v}" class="${String(set[name]) === String(v) ? 'on' : ''}" aria-pressed="${String(set[name]) === String(v)}">${n}</button>`).join('')}</div>`;
const LANGS = [['id', 'Indonesia'], ['en', 'English']];
function menu() {
  const opts = (k, l) => seg(k, l.map(([v, n]) => [v, tr(n)]));
  showSheet(`<h1>${tr('Jeda')}</h1><p class="soft">${tr('Kecepatan')}</p>${opts('tempo', [[1800, 'Pelan'], [1100, 'Normal'], [550, 'Cepat'], [0, 'Langsung']])}<p class="soft" style="margin-top:14px">${tr('Suara')}</p>${opts('sound', [[true, 'Nyala'], [false, 'Mati']])}<p class="soft" style="margin-top:14px">${tr('Bahasa')}</p>${seg('lang', LANGS)}
  <div class="foot"><button data-do="quit">${tr('Akhiri')}</button><button data-do="leave">${tr('Simpan, keluar')}</button><button class="go" data-do="close">${tr('Lanjut')}</button></div>`);
}
const sheetDo = {
  set(d) { if (d.k === 'lang') { setLang(d.v); drawTable(); return menu(); } set[d.k] = d.k === 'tempo' ? +d.v : d.v === 'true'; store.set('set', set); setSound(set.sound); menu(); },
  close() { sheet.hidden = true; },
  quit() { stop(); match = null; store.del('round'); route(); },
  leave() { stop(); if (match) store.set('round', match.save()); match = null; route(); },
  next() { sheet.hidden = true; manual = false; if (match.next()) { store.set('round', match.save()); playing = true; drawTable(); loop(); } else finishRound(); },
  again() { sheet.hidden = true; newRound(); },
  home() { match = null; route(); },
};
const handHtml = (p, g, won = -1) => `<div class="show">${p.melds.map(m => `<span class="m">${meldTiles(m)}</span>`).join('')}${Array(p.j).fill(`<span>${tile(g.joker, true)}</span>`).join('')}${handList(p).map(t => `<span>${tile(t)}</span>`).join('')}${won >= 0 ? `<span class="new">${tile(won)}</span>` : ''}</div>`;
const scoreRow = (m, d) => { const top = Math.max(...m.scores); return `<div class="res">${m.scores.map((x, i) => `<div class="${x === top ? 'top' : ''}">${d ? tr(NICK[i]) : botName(m, i)}<b>${x}</b>${d ? sign(d[i]) : ''}</div>`).join('')}</div>`; };
const move = a => a.a === 'discard' ? tile(a.t) : { pass: tr('Lewat'), zimo: 'ZI-MO', hu: 'HU' }[a.a] || a.a.toUpperCase();
const mistake = x => `<div class="mis">${x.claim !== null ? tile(x.claim) : ''}${x.a.a === 'discard' ? move(x.a) : `<b>${move(x.a)}</b>`}${icon.arrow}${x.best.a === 'discard' ? `<span class="good">${move(x.best)}</span>` : `<b class="good">${move(x.best)}</b>`}<span class="soft sm">${x.best.plan ? tr(planLabel(x.best.plan)) : ''}</span><em>−${f(x.loss)}</em></div>`;
function finishGame() {
  stop(); const m = match, r = m.result, g = r.g, last = m.gameNo + 1 >= m.rules.games, w = r.winner !== undefined ? g.players[r.winner] : null;
  const mult = r.type === 'zimo' ? RULES.zimoMult : RULES.huMult;
  showSheet(`${w ? `<div class="hero"><h1>${w.seat ? tr('{0} menang', tr(NICK[w.seat])) : tr('Anda menang!')}</h1><div class="num"><b>${r.points * mult}</b><span>${r.points} × ${mult}</span></div></div>${handHtml(w, g, r.type === 'hu' ? r.tile : -1)}
    <div class="chips">${r.items.map(([a, v]) => `<span>${tr(a.replace(/ \(.*\)/, ''))} <b>+${v}</b></span>`).join('')}</div>` : `<h1>${tr('Seri, ubin habis')}</h1>`}
  ${scoreRow(m, r.deltas)}${m.mistakes.length ? `<h2 style="margin-top:4px">${tr('Lebih baik begini')}</h2>${m.mistakes.map(mistake).join('')}` : `<div class="mis">${icon.check}${tr('Main rapi, tanpa kesalahan besar')}</div>`}
  ${r.winner !== 0 ? handHtml(g.players[0], g) : ''}
  <div class="foot"><button class="go big" data-do="next">${tr(last ? 'Hasil babak' : 'Lanjut')}</button></div>`);
}
function finishRound() {
  stop(); const m = match, s = m.scores, rank = place(s, m.games, 0).rank;
  const round = { id: m.cfg.at + '-' + m.cfg.seed, at: m.cfg.at, level: m.cfg.level, mode: m.cfg.mode, bots: m.cfg.bots, scores: [...s], rank,
    games: m.games.map(g => ({ ...g, hand: g.winner === 0 ? mainHand(g.items) : null, items: undefined })) };
  store.addRound(round); store.del('round');
  const sum = k => m.games.reduce((a, g) => a + g[k], 0);
  play(rank === 1 ? 'win' : 'lose');
  showSheet(`<div class="hero"><h1>${rank === 1 ? tr('Juara 1!') : tr('Peringkat {0}', rank)}</h1><div class="num"><b>${s[0]}</b><span>${tr('skor')}</span></div></div>${scoreRow(m)}
  <div class="stats"><div><b>${m.games.filter(g => g.winner === 0).length}/${m.rules.games}</b>${tr('menang')}</div><div><b>${pc(sum('same') / Math.max(1, sum('decisions')))}</b>${tr('langkah tepat')}</div><div><b>−${f(sum('loss'))}</b>${tr('skor terbuang')}</div></div>
  <div class="foot"><button data-do="home">${tr('Selesai')}</button><button class="go" data-do="again">${tr('Main lagi')}</button></div>`);
  match = null;
}

// ---------- pages ----------
function home() {
  const saved = store.get('round', null);
  view.innerHTML = `<div class="title"><div class="cloth"></div><div class="logo"><div class="fan">${[31, 13, 4, 18, 32].map((t, i) => `<i style="transform:translateY(${Math.abs(i - 2) * 9}px) rotate(${(i - 2) * 9}deg)">${tile(t, i === 2)}</i>`).join('')}</div><h1>Majiang <b>108</b></h1></div><div class="box"><h1>${tr('Permainan baru')}</h1>
  <div class="tables" role="group" aria-label="${tr('Lawan')}">${Object.entries(TABLES).map(([k, t]) => `<button data-do="set" data-k="table" data-v="${k}" class="${set.table === k ? 'on' : ''}" aria-pressed="${set.table === k}">${tr(t.name)}</button>`).join('')}</div>
  <div class="pair">${seg('level', [['pemula', tr('Pemula')], ['lanjutan', tr('Min. 5')]])}${seg('mode', [['latihan', tr('Santai')], ['tanding', tr('Tanding')]])}</div>
  <div>${saved ? `<button class="go big" data-do="resume">${icon.play}<span>${tr('Lanjutkan')}<small>${tr('Main {0} dari 8, ubin yang sama', Math.max(1, saved.answers?.length || 1))}</small></span></button><button data-do="start" style="width:100%;margin-top:10px">${tr('Babak baru, ubin diacak')}</button>` : `<button class="go big" data-do="start">${icon.play}${tr('Main')}</button>`}</div></div></div>`;
}
const handlers = {
  menu, sort() { manual = false; drawTable(); }, extend() { match.extend?.(); },
  set(d) { set[d.k] = d.v; store.set('set', set); const y = view.scrollTop; home(); view.scrollTop = y; },
  start() { store.del('round'); newRound(); },
  resume() { try { const s = store.get('round'); begin(new Match(s.cfg, s)); } catch (e) { console.error(e); match = null; store.del('round'); route(); } },
  table(d) { labTable = d.v; lab(); }, group(d) { labGroup = d.v; lab(); }, run() { runSim(); }, stopsim() { simStop?.(); },
  wipe(d, b) { if (b.dataset.sure) { store.wipeRounds(); log(); } else { b.dataset.sure = 1; b.textContent = tr('Yakin hapus?'); } },
  async copy(d, b) { try { await navigator.clipboard.writeText(JSON.stringify(store.get('rounds', []))); b.textContent = tr('Tersalin'); } catch { b.textContent = tr('Gagal menyalin'); } },
  signup() { signup = !signup; accountPage(); },
  peek(d, b) { const i = b.parentElement.querySelector('input'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = tr(on ? 'Tutup' : 'Lihat'); },
  async signout(d, b) {
    if (account.expired && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = tr('Yakin keluar?'); return; }
    b.disabled = true; stop(); match = null;
    try { await signOut(); location.hash = 'main'; } catch { b.disabled = false; b.textContent = tr('Tidak ada koneksi, coba lagi'); }
  },
};
let labTable = 'campur', labGroup = 'pairs', simState = null, simStop = null, simPick = store.get('simpick', { p: ['seimbang', 'cepat', 'pembalap', 'pemula'], rounds: 100, level: 'lanjutan' });
const tabs = (act, cur, list) => `<div class="seg" role="group">${list.map(([k, n]) => `<button data-do="${act}" data-v="${k}" class="${k === cur ? 'on' : ''}" aria-pressed="${k === cur}">${n}</button>`).join('')}</div>`;
const bars = rows => { const max = Math.max(...rows.map(r => r[1])); return `<div class="bars">${rows.map(([who, v, cls]) => `<span class="who">${who}</span><i class="${cls || ''}" style="width:${Math.max(1, 100 * v / max)}%"></i><b>${f(v)}</b>`).join('')}</div>`; };
const who = k => tr(BOTS[k].name);
function lab() {
  const y = view.scrollTop; let top = '';
  if (analysis) {
    const t = analysis.tables[labTable], names = a => a.map(s => tr(s.name)).join(', ').replace(/, ([^,]*)$/, tr(' dan ') + '$1');
    const low = t.styles.filter(s => s.diff < -1.4 * s.diffCi), high = t.styles.filter(s => s.diff > 1.4 * s.diffCi); // stricter than 95% because many styles are compared
    const g = analysis.starts[labGroup];
    top = `<h1>${high.length ? tr('{0} unggul', names(high)) : low.length ? tr('{0} tertinggal', names(low)) : tr('Semua gaya hampir setara')}</h1>
    ${tabs('table', labTable, Object.entries(analysis.tables).map(([k, x]) => [k, tr(x.name)]))}
    ${bars(t.styles.map(s => [who(s.key), s.score, low.includes(s) ? 'low' : high.includes(s) ? 'top' : '']))}<p class="soft sm">${tr('Skor per babak, {0} babak per gaya. Hanya warna merah yang jelas beda dari Seimbang, sisanya bisa kebetulan.', analysis.rounds)}</p>
    <h2>${tr('Tangan awal mana yang bagus?')}</h2>${tabs('group', labGroup, [['pairs', tr('Pasangan')], ['joker', tr('Joker')], ['suit', tr('Satu motif')]])}
    ${bars(g.rows.filter(r => r.games >= 100).map(r => [r.label, r.avg]))}<p class="soft sm">${tr('Skor rata-rata per permainan.')}</p>`;
  }
  view.innerHTML = `<div class="pad">${top}<h2>${tr('Adu bot')}</h2><div class="picks">${simPick.p.map((v, i) => `<label for="sim-${i}">${tr('Kursi {0}', i + 1)}<select id="sim-${i}" aria-label="${tr('Kursi {0}', i + 1)}">${Object.entries(BOTS).map(([k, b]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${tr(b.name)}</option>`).join('')}</select></label>`).join('')}</div>
  <div class="pair" style="margin-bottom:12px"><label>${tr('Babak')}<select id="sim-rounds">${[40, 100, 400, 1000].map(n => `<option ${n === simPick.rounds ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>${tr('Tingkat')}<select id="sim-level"><option value="lanjutan">${tr('Min. 5')}</option><option value="pemula" ${simPick.level === 'pemula' ? 'selected' : ''}>${tr('Pemula')}</option></select></label></div>
  <button class="go big" data-do="${simStop ? 'stopsim' : 'run'}">${simStop ? tr('Berhenti') : icon.play + tr('Jalankan')}</button><div id="simout" aria-live="polite" style="margin-top:16px"></div></div>`;
  view.scrollTop = y; simDraw();
}
view.addEventListener('change', e => { const m = /^sim-(\d)$/.exec(e.target.id); if (m) { simPick.p[+m[1]] = e.target.value; store.set('simpick', simPick); } });
function simDraw() {
  const o = $('#simout'); if (!o || !simState) return;
  const r = simState.stats ? Object.entries(simState.stats).map(([k, a]) => [k, summary(a)]).sort((a, b) => b[1].score - a[1].score) : [];
  o.innerHTML = `<progress max="${simState.of}" value="${simState.n}"></progress>${r.length ? bars(r.map(([k, m], i) => [who(k), m.score, i ? '' : 'top'])) + `<div class="chips">${r.map(([k, m]) => `<span>${who(k)}: ${tr('juara')} <b>${pc(m.first)}</b>, ±${f(m.ci)}</span>`).join('')}</div>` : ''}`;
}
function runSim() {
  simPick = { p: [0, 1, 2, 3].map(i => $('#sim-' + i).value), rounds: +$('#sim-rounds').value, level: $('#sim-level').value }; store.set('simpick', simPick);
  const job = { keys: simPick.p, rounds: simPick.rounds, seed: 1 + Math.random() * 1e6 | 0, rules: { minPoints: simPick.level === 'pemula' ? 0 : RULES.minPoints } };
  simState = { n: 0, of: job.rounds, stats: null }; let w, off = false;
  const redraw = () => { if (location.hash === '#simulasi') lab(); };
  const got = d => { if (off) return; Object.assign(simState, d); if (d.n >= job.rounds) { off = true; simStop = null; w?.terminate(); redraw(); } else simDraw(); };
  const inline = () => { // no worker allowed here: run in small slices on the page
    const it = tournament(job.keys, job.rounds, job.seed, { ...RULES, ...job.rules }); let n = 0;
    const slice = () => { if (off) return; const t = performance.now(); let r; do { r = it.next(); if (!r.done) { n++; simState.stats = r.value; } } while (!r.done && performance.now() - t < 60); got({ n }); if (n < job.rounds) setTimeout(slice); };
    slice();
  };
  simStop = () => { off = true; w?.terminate(); simStop = null; redraw(); };
  try { w = new Worker(new URL('./sim-worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => got(e.data); w.onerror = () => { w.terminate(); w = null; inline(); }; w.postMessage(job); } catch { w = null; inline(); }
  if (simStop) lab();
}
function log() {
  const all = store.get('rounds', []), n = all.length;
  const server = account.on && !account.user ? `<p style="margin-top:14px"><a href="#akun">${tr('Masuk agar riwayat tersimpan di semua perangkat')}</a></p>` : '';
  if (!n) { view.innerHTML = `<div class="pad"><div class="empty"><h1>${tr('Belum ada babak')}</h1><a href="#main" class="soft">${tr('Main dulu, yuk')}</a></div>${server}</div>`; return; }
  const G = all.flatMap(r => r.games), wins = G.filter(g => g.winner === 0), avg = all.reduce((a, r) => a + r.scores[0], 0) / n;
  const me = { win: wins.length / G.length, points: wins.reduce((a, g) => a + g.points, 0) / Math.max(1, wins.length), opened: G.filter(g => g.open).length / G.length };
  let like = '';
  if (analysis && G.length >= 24) {
    const d = s => Math.abs(s.points - me.points) / 2 + Math.abs(s.opened - me.opened) / 0.15 + Math.abs(s.win - me.win) / 0.08;
    const near = [...analysis.tables.campur.styles].sort((a, b) => d(a) - d(b))[0];
    like = `<h2>${tr('Gaya Anda mirip')}</h2><div class="log"><span>${tr(near.name)}<br><span class="soft sm">${tr(BOTS[near.key].about)}</span></span></div>`;
  }
  const stat = (v, t) => `<div><b>${v}</b>${tr(t)}</div>`;
  view.innerHTML = `<div class="pad"><h1>${tr('Rata-rata {0}', f(avg))}</h1><div class="stats">${stat(n, 'babak')}${stat(pc(all.filter(r => r.rank === 1).length / n), 'juara 1')}${stat(pc(me.win), 'menang')}${stat(f(me.points, 1), 'poin per HU')}${stat(pc(G.filter(g => g.type === 'hu' && g.from === 0).length / G.length), 'memberi HU')}${stat('−' + f(G.reduce((a, g) => a + g.loss, 0) / n), 'terbuang')}</div>${like}
  <h2>${tr('Terakhir')}</h2>${all.slice(-20).reverse().map(r => `<div class="log"><b class="r${+r.rank}">${+r.rank}</b><span>${new Date(+r.at).toLocaleDateString(lang.now === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short' })}<br><span class="soft sm">${r.games.filter(g => g.winner === 0).length} ${tr('menang')}</span></span><em>${+r.scores[0]}</em></div>`).join('')}
  <div class="pair" style="margin-top:16px"><button data-do="copy">${tr('Salin data')}</button><button data-do="wipe">${tr('Hapus')}</button></div>${server}</div>`;
}
// ---------- account ----------
let signup = false;
const field = (name, text, auto, extra = '') => `<label>${text}<input name="${name}" autocomplete="${auto}" autocapitalize="none" spellcheck="false" required ${extra}></label>`;
const secret = (name, text, auto) => `<div class="secret">${field(name, text, auto, `type="password" maxlength="200" ${auto === 'new-password' ? 'minlength="8"' : ''}`)}<button type="button" data-do="peek">${tr('Lihat')}</button></div>`;
const status = () => account.state === 'saved' ? tr('Semua tersimpan') : account.state === 'saving' ? tr('Menyimpan…') : tr('Belum tersimpan, menunggu koneksi');
function accountPage() {
  const u = account.user;
  if (u && !account.expired) {
    const me = `<input name="username" autocomplete="username" value="${esc(u.name)}" hidden>`;
    view.innerHTML = `<div class="pad slim"><h1>${esc(u.name)}</h1><p id="saved" class="soft" role="status">${status()}</p><button data-do="signout" class="wide">${tr('Keluar')}</button>
    <details><summary>${tr('Ganti kata sandi')}</summary><form data-form="password">${me}${secret('password', tr('Kata sandi sekarang'), 'current-password')}${secret('next', tr('Kata sandi baru, minimal 8 karakter'), 'new-password')}<p class="bad" role="alert"></p><button class="go wide">${tr('Simpan')}</button></form></details>
    <details><summary>${tr('Hapus akun')}</summary><form data-form="remove"><p class="soft sm">${tr('Akun, riwayat, dan permainan akan terhapus selamanya.')}</p>${me}${secret('password', tr('Kata sandi'), 'current-password')}<p class="bad" role="alert"></p><button class="wide">${tr('Hapus akun')}</button></form></details></div>`;
    return;
  }
  const make = signup && !u;
  view.innerHTML = `<div class="pad slim"><h1>${make ? tr('Buat akun') : tr('Masuk')}</h1>${u ? `<p class="soft">${tr('Masuk lagi untuk menyimpan permainan.')}</p>` : ''}
  <form data-form="${make ? 'signup' : 'login'}">${field('username', tr('Nama pengguna'), 'username', `maxlength="20" ${make ? 'minlength="3" pattern="[A-Za-z0-9_.\\-]{3,20}"' : ''} value="${esc(u?.name || '')}"`)}${secret('password', make ? tr('Kata sandi, minimal 8 karakter') : tr('Kata sandi'), make ? 'new-password' : 'current-password')}
  <p class="bad" role="alert"></p><button class="go big">${make ? tr('Buat akun') : tr('Masuk')}</button></form>
  ${make ? `<p class="soft sm">${tr('Simpan kata sandi di browser. Tanpa email, kata sandi yang lupa tidak bisa dikirim ulang.')}</p>` : ''}
  ${u ? `<button data-do="signout" class="wide">${tr('Keluar')}</button>` : `<button data-do="signup" class="wide">${make ? tr('Sudah punya akun') : tr('Buat akun baru')}</button>`}</div>`;
}
const problem = e => ({
  bad_name: tr('Nama 3 sampai 20 huruf atau angka, tanpa spasi'), bad_password: tr('Kata sandi minimal 8 karakter'), same_password: tr('Kata sandi tidak boleh sama dengan nama'), taken: tr('Nama itu sudah dipakai'),
  wrong: tr('Nama atau kata sandi salah'), too_many: tr('Terlalu banyak percobaan. Coba lagi 15 menit lagi.'), signed_out: tr('Silakan masuk lagi'),
})[e.message] || (e.status ? tr('Ada masalah di server, coba lagi') : tr('Tidak ada koneksi, coba lagi'));
view.addEventListener('submit', async e => {
  e.preventDefault(); const form = e.target, kind = form.dataset.form, d = Object.fromEntries(new FormData(form)), b = form.querySelector('button:not([type])'), msg = form.querySelector('.bad');
  if (b.disabled) return;
  b.disabled = true; msg.textContent = '';
  const keep = p => { if (window.PasswordCredential) navigator.credentials.store(new PasswordCredential({ id: d.username, password: p })).catch(() => {}); }; // the browser offers to save it
  try {
    if (kind === 'password') { await changePassword(d.password, d.next); keep(d.next); accountPage(); $('#saved').textContent = tr('Kata sandi diganti'); return; }
    stop(); match = null;
    if (kind === 'remove') await deleteAccount(d.password); else { await enter(kind, d.username.trim(), d.password); keep(d.password); }
    signup = false; if (location.hash === '#main') route(); else location.hash = 'main';
  } catch (x) { console.warn(x.message); msg.textContent = problem(x); b.disabled = false; }
});
/** Something changed on the server or on another device. */
function onNews(n) {
  const h = location.hash.slice(1) || 'main';
  if (n.set) loadSet();
  if (n.set || n.user || h === 'akun') setLang();
  if (n.round && match) { stop(); match = null; route(); } // played on elsewhere: continue from there
  else if (!sheet.hidden) return; // a result is open: the page behind it is redrawn when it closes
  else if (n.round && h === 'main' && !match || n.set && !match && h !== 'akun' || n.rounds && h === 'riwayat' || n.user && !match) route();
  else markPage();
  if ($('#saved')) $('#saved').textContent = status();
}
const HANDS = [['4 Deret Urut', '2', '234m 567p 345s 678s 88p'], ['4 Trio', '3', '444m 777p 333s 999s 55p'], ['Setengah Seragam', '3', '123m 456m 888m FFF EE'], ['Urutan Lengkap', '3', '123m 456m 789m 555s EE'], ['Campuran Terminal', '3', '111p 999s 999m NNN SS'], ['Tiga Surat Kecil', '3', 'CCC FFF PP 234m 678p'],
  ['Tujuh Pasangan', '10 / 20', '22m 55m 33p 77p 44s 99s EE'], ['Seragam Lengkap', '15 / 25', '123m 456m 777m 888m 22m'], ['Tiga Surat Besar', '20 / 30', 'CCC FFF PPP 456p 99m'], ['Semua Angin/Surat', '20 / 30', 'EEE SSS WWW CCC PP'], ['Semua Terminal', '20 / 30', '111m 999m 111p 999p 11s'], ['Empat Angin Kecil', '25 / 35', 'EEE SSS WWW NN 345m'],
  ['Empat Angin Besar', '30 / 40', 'EEE SSS WWW NNN 55p'], ['13 Pusaka', '30 / 40', '19m 19p 19s ESWN CFPP'], ['9 Pintu', '30 / 40', '11123456789995m'], ['Semua Kuartet', '40 / 50', '2222m 7777p 4444s 9999s 66p'], ['4 Joker', '10', ''], ['8 Bunga', '10', '']];
const EXTRA = [['ZI-MO', 1], ['Tertutup', 1], ['ZI-MO tertutup', 3], ['Trio merah', 2], ['Trio hijau', 1], ['Trio putih', 1], ['Trio angin meja', 1], ['Trio angin kursi', 1], ['Pasangan 2 / 8', 1], ['Tiap joker', 1], ['Tanpa joker', 2], ['2 joker = pasangan', 10], ['3 joker = trio', 20], ['Bunga merah', 1], ['Bunga kursi', 1], ['4 bunga hitam', 3], ['4 bunga merah', 7], ['Tanpa bunga, surat, angin', 2]];
function guide() {
  view.innerHTML = `<div class="pad"><h1>${tr('Poin')}</h1><div class="stats"><div><b>× 6</b>HU</div><div><b>× 8</b>ZI-MO</div><div><b>5</b>${tr('minimal lanjutan')}</div></div>
  <h2>${tr('Tambahan')}</h2><div class="chips">${EXTRA.map(([a, v]) => `<span>${tr(a)} <b>+${v}</b></span>`).join('')}</div>
  <h2>${tr('Susunan')}</h2><p class="soft sm">${tr('Dua angka: dengan joker / tanpa joker')}</p>${HANDS.map(([n, p, h]) => `<div class="rule"><header>${tr(n)}<b>${p}</b></header>${h ? `<div class="show">${parse(h).map(t => `<span>${tile(t)}</span>`).join('')}</div>` : ''}</div>`).join('')}
  <details><summary>${tr('Aturan yang belum pasti')}</summary><p class="soft sm">${tr('Tebakan simulator. Tanyakan ke wasit.')}</p><ul>
  <li>${tr('Tangan besar tanpa joker: apakah masih dapat +2 Tanpa joker? Di sini tidak.')}</li><li>${tr('Setelah melewatkan HU: semua HU ditutup sampai giliran Anda selesai, atau hanya ubin itu? Di sini semua.')}</li><li>${tr('Ubin joker selalu dihitung joker, juga saat dipakai sebagai dirinya sendiri.')}</li><li>${tr('Ubin yang ditambahkan ke PONG tidak bisa di-HU lawan.')}</li></ul></details></div>`;
}
const PAGES = [['main', 'Main', icon.play], ['simulasi', 'Simulasi', icon.chart], ['riwayat', 'Riwayat', icon.trophy], ['panduan', 'Poin', icon.book]];
function setLang(v) {
  if (v) { set.lang = lang.now = v; store.set('set', set); }
  document.documentElement.lang = lang.now; $('#nav').setAttribute('aria-label', tr('Menu utama')); sheet.setAttribute('aria-label', tr('Hasil'));
  $('#nav').innerHTML = PAGES.map(([k, n, i]) => `<a href="#${k}">${i}${tr(n)}</a>`).join('') + (account.on ? `<a href="#akun" class="who ${account.expired ? 'warn' : ''}">${icon.user}<span>${account.user ? esc(account.user.name) : tr('Masuk')}</span></a>` : '') + `<div class="lang" role="group" aria-label="${tr('Bahasa')}">${LANGS.map(([k, n]) => `<button data-v="${k}" lang="${k}" aria-label="${n}" aria-pressed="${k === lang.now}" class="${k === lang.now ? 'on' : ''}">${k.toUpperCase()}</button>`).join('')}</div>`;
}
$('#nav').addEventListener('click', e => { const v = e.target.closest('.lang button')?.dataset.v; if (v && v !== lang.now) { setLang(v); route(); } });
setLang();
function markPage() {
  const h = location.hash.slice(1) || 'main';
  document.querySelectorAll('nav a').forEach(a => { const on = a.hash === '#' + h; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
}
function route() {
  const h = location.hash.slice(1) || 'main'; sheet.hidden = true; document.body.classList.remove('playing');
  markPage();
  if (h !== 'main') stop();
  view.scrollTop = 0;
  if (h === 'simulasi') lab(); else if (h === 'riwayat') log(); else if (h === 'panduan') guide(); else if (h === 'akun' && account.on) accountPage();
  else if (match) { playing = true; drawTable(); if (match.result) finishGame(); else if (match.q) startClock(); else loop(); } else home();
}
addEventListener('hashchange', route);
route();
fetch('data/analysis.json').then(r => r.ok ? r.json() : null).then(d => { analysis = d; if (/simulasi|riwayat/.test(location.hash)) route(); }).catch(() => {});
startAccount(onNews);
if (!/claude/.test(location.hostname) && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
