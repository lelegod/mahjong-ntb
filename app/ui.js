import { tile } from './tile-art.js';
import { Match } from './match.js';
import { label, WINDS } from './engine/tiles.js';
import { RULES } from './engine/rules.js';
import { BOTS, planLabel } from './engine/bots.js';
import { summary, tournament, mainHand } from './engine/sim.js';

const $ = s => document.querySelector(s), view = $('#view'), sheet = $('#sheet');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('mj.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mj.' + k, JSON.stringify(v)); } catch { /* private mode: play on without saving */ } },
  del(k) { try { localStorage.removeItem('mj.' + k); } catch { /* nothing saved */ } },
};
const f = (x, d = 0) => x.toFixed(d).replace('.', ','), pc = x => f(100 * x) + '%', sign = x => (x > 0 ? '+' : '') + f(x);
const hosted = /claude/.test(location.hostname); // the claude.ai page blocks calls to other servers
const TABLES = {
  mudah: { name: 'Mudah', about: 'Tiga pemain lemah', pick: ['acak', 'pemula', 'pemula'] },
  campur: { name: 'Campur', about: 'Lemah, sedang, dan kuat', pick: ['pemula', 'pembalap|lumayan', 'seimbang|cepat|besar'] },
  kuat: { name: 'Kuat', about: 'Tiga pemain kuat', pick: ['cepat', 'seimbang|adaptif', 'tertutup|bertahan|besar'] },
  rahasia: { name: 'Rahasia', about: 'Acak, dibuka di akhir', pick: Array(3).fill(Object.keys(BOTS).join('|')) },
};
const NICK = ['Anda', 'Kanan', 'Seberang', 'Kiri'];
let set = store.get('set', { table: 'campur', level: 'lanjutan', mode: 'latihan', speed: 550 });
let match = null, playing = false, timer = 0, clock = 0, sel = -1, coach = store.get('coach', false), msg = '';
let analysis = null;

// ---------- play ----------
function newRound() {
  const pick = s => { const o = s.split('|'); return o[Math.random() * o.length | 0]; };
  const bots = TABLES[set.table].pick.map(pick).sort(() => Math.random() - 0.5);
  const cfg = { seed: 1e6 + Math.random() * 1e6 | 0, bots, level: set.level, mode: set.mode, hidden: set.table === 'rahasia', dealer: Math.random() * 4 | 0, at: Date.now() };
  begin(new Match(cfg));
}
function begin(m) {
  match = m; m.hooks.event = onEvent; m.start(); msg = ''; playing = true;
  if (m.replaying) { // walk through finished games and decisions without drawing them
    while (true) {
      const s = m.advance();
      if (s === 'you') break;
      if (s === 'end') { if (!m.answers[m.gameNo + 1]) { m.replaying = false; break; } if (!m.next()) break; }
    }
    m.replaying = false;
  }
  drawTable(); loop();
}
function onEvent(e) {
  const who = NICK[e.seat];
  if (e.type === 'discard') msg = '';
  if (['chi', 'pong', 'kang'].includes(e.type)) msg = `<b>${who}: ${e.type.toUpperCase()}</b>`;
  if (e.type === 'false') msg = `<b>${who} salah HU.</b> Lawan masing-masing +5, dan tidak boleh menang di permainan ini.`;
  if (e.type === 'flower' && e.seat === 0) msg = `Dapat ${label(e.t)}, diganti dari ujung dinding.`;
}
function loop() {
  clearTimeout(timer);
  if (!playing || !match) return;
  const before = match.lastEvent, s = match.advance();
  if (s === 'you') { sel = -1; drawTable(); startClock(); return; }
  if (s === 'end') { drawTable(); finishGame(); return; }
  const e = match.lastEvent, show = e !== before && ['discard', 'chi', 'pong', 'kang', 'false'].includes(e.type);
  if (show) drawTable();
  if (show && set.speed) timer = setTimeout(loop, set.speed * (e.type === 'discard' ? 1 : 1.6)); else queueMicrotask(loop);
}
function act(a) {
  if (!match?.q) return;
  clearInterval(clock); const m = match; m.answer(a); sel = -1;
  store.set('round', m.save()); loop();
}
function startClock() {
  clearInterval(clock);
  if (match.cfg.mode !== 'tanding') return;
  const total = (match.cfg.level === 'pemula' ? 8 : 5) * 1000; let end = Date.now() + total, span = total;
  match.ext ??= {}; match.ext[match.gameNo] ??= 2;
  match.extend = () => { if (match.ext[match.gameNo] > 0) { match.ext[match.gameNo]--; end += 15000; span = end - Date.now(); drawTable(); } };
  const tick = () => {
    const left = end - Date.now(), i = $('.clock i'); if (i) i.style.width = Math.max(0, 100 * left / span) + '%';
    if (left > 0) return;
    clearInterval(clock); const q = match.q, p = q.g.players[0];
    msg = 'Waktu habis.';
    if (q.type === 'claim') act({ a: 'pass' });
    else act({ a: 'discard', t: p.last >= 0 && p.last < 34 && p.c[p.last] ? p.last : [...p.c].findLastIndex(x => x) });
  };
  clock = setInterval(tick, 100);
}
const meld = m => `<span class="m">${(m.k === 'chi' ? [m.t, m.t + 1, m.t + 2] : Array(m.k === 'kang' ? 4 : 3).fill(m.t)).map((t, i) => m.concealed && (i === 0 || i === 3) ? tile('back') : tile(t)).join('')}</span>`;
function river(p, g) {
  const last = g.last && !g.over && g.last.from === p.seat ? p.discards.length - 1 : -1;
  return p.discards.map((t, i) => t < 0 ? '' : `<span class="${i === last ? 'new' : ''}">${tile(t)}</span>`).join('');
}
function player(p, g, m) {
  const bot = m.cfg.hidden ? '?' : BOTS[m.cfg.bots[p.seat - 1]].name, n = p.c.reduce((a, b) => a + b, 0) + p.j;
  return `<section class="pl ${m.step.value?.seat === p.seat && !m.q ? 'on' : ''}"><header><b>${NICK[p.seat]}</b><span class="soft">${esc(bot)}, ${WINDS[p.wind]}${p.dead ? ', mati' : ''}, ${n} ubin</span><em>${m.scores[p.seat]}</em></header>
  <div class="row">${p.melds.map(meld).join('')}${flowers(p)}${river(p, g)}</div></section>`;
}
const flowers = p => p.flowers.length ? `<span class="m fl">${p.flowers.map(t => tile(t)).join('')}</span>` : '';
const handList = p => { const h = []; for (let t = 0; t < 34; t++) for (let i = 0; i < p.c[t]; i++) h.push(t); return h; };
function tipText(o, q) {
  if (!o) return '';
  if (o.a === 'zimo' || o.a === 'hu') return `Ambil kemenangan ini: ${(q.zimo || q.hu).points} poin.`;
  const goal = o.d ? ` Tujuan: ${planLabel(o.plan)}, kurang ${o.d} ubin.` : '';
  const act = { discard: `Buang ${label(o.t ?? 0)}.`, pass: 'Lewat.', chi: 'CHI.', pong: 'PONG.', kang: 'KANG.' }[o.a];
  return act + goal + (o.acc ? ` ${o.acc} ubin membantu.` : '') + (o.pts ? ` Perkiraan ${f(o.pts)} poin.` : '');
}
function drawTable() {
  if (!match || location.hash.slice(1) && location.hash !== '#main') return;
  const m = match, g = m.g, me = g.players[0], q = m.q, train = m.cfg.mode === 'latihan', top = $('.opp')?.scrollTop || 0;
  const tip = q && train && coach && !me.dead ? m.advice()[0] : null;
  const list = handList(me);
  // the tile just drawn sits last, as on a real table
  if (q?.type === 'turn' && me.last >= 0 && me.last < 34) { const i = list.indexOf(me.last); if (i >= 0) { list.splice(i, 1); list.push(me.last); } }
  const jk = g.joker;
  const fresh = i => q?.type === 'turn' && me.last >= 0 && me.last < 34 && i === list.length - 1;
  let say = msg, buttons = '';
  if (q?.type === 'claim') {
    say = `${NICK[q.from]} membuang ${label(q.t)}.`;
    if (q.hu) buttons += `<button class="go" data-do="hu" ${train && !q.canWin ? 'disabled' : ''}>HU${train ? ` ${q.hu.points} poin${q.canWin ? '' : ', kurang'}` : ''}</button>`;
    if (q.kang) buttons += `<button data-do="kang">KANG</button>`;
    if (q.pong) buttons += `<button data-do="pong">PONG</button>`;
    for (const s of q.chi) buttons += `<button class="chi" data-do="chi" data-s="${s}">CHI <span>${[s, s + 1, s + 2].map(t => tile(t)).join('')}</span></button>`;
    buttons += `<button data-do="pass">Lewat</button>`;
  } else if (q) {
    say ||= me.dead ? 'Tangan Anda mati. Pilih ubin untuk dibuang.' : sel < 0 ? 'Giliran Anda. Pilih ubin untuk dibuang.' : `Ketuk lagi untuk membuang ${label(list[sel])}.`;
    if (q.zimo) buttons += `<button class="go" data-do="zimo" ${train && !q.canWin ? 'disabled' : ''}>ZI-MO${train ? ` ${q.zimo.points} poin${q.canWin ? '' : ', kurang'}` : ''}</button>`;
    for (const k of q.kangs) buttons += `<button data-do="kang" data-t="${k.t}">KANG ${label(k.t)}</button>`;
    buttons += `<button data-do="throw" ${sel < 0 ? 'disabled' : ''}>Buang</button>`;
  }
  if (tip) say = tipText(tip, q);
  if (me.passed && !q) say ||= 'HU dari buangan ditutup sampai Anda membuang lagi.';
  if (q && train && !me.dead) buttons += `<button data-do="coach">${coach ? 'Tutup saran' : 'Saran'}</button>`;
  if (q && !train && m.extend !== undefined && m.ext?.[m.gameNo] > 0) buttons += `<button data-do="extend">+15 detik (${m.ext[m.gameNo]})</button>`;
  if (!q && !m.result) buttons = '<button disabled>Menunggu lawan…</button>';
  view.innerHTML = `<div class="table"><div class="bar"><b>${m.gameNo + 1}/${m.rules.games}</b><span>Meja ${WINDS[g.tableWind]}</span><span>${g.wall.length} sisa</span>
    <span class="jk"><span class="ind">Penunjuk</span> ${tile(g.indicator)} Joker ${tile(jk, true)}</span><button data-do="menu" aria-label="Menu">Menu</button></div>
  <div class="opp">${[1, 2, 3].map(s => player(g.players[s], g, m)).join('')}
  <section class="pl"><header><b>Buangan Anda</b><span class="soft">${WINDS[me.wind]}</span><em>${m.scores[0]}</em></header><div class="row">${river(me, g)}</div></section></div>
  <div class="me">${m.cfg.mode === 'tanding' && q ? '<div class="clock"><i></i></div>' : ''}
  <div class="say" role="status">${q?.type === 'claim' ? tile(q.t) : ''}<span>${say}</span></div>
  ${me.melds.length || me.flowers.length ? `<div class="row" style="margin:0 0 8px">${me.melds.map(meld).join('')}${flowers(me)}</div>` : ''}
  <div class="hand">${Array(me.j).fill(`<button disabled aria-label="Joker">${tile(jk, true)}</button>`).join('')}${list.map((t, i) => `<button data-i="${i}" data-tile="${t}" aria-label="${label(t)}" class="${i === sel ? 'sel' : ''} ${tip?.a === 'discard' && tip.t === t && list.indexOf(t) === i ? 'tip' : ''} ${fresh(i) ? 'new' : ''}" ${q?.type === 'turn' ? '' : 'disabled'}>${tile(t)}</button>`).join('')}</div>
  <div class="act">${buttons}</div></div></div>`;
  const o = $('.opp'); if (o) o.scrollTop = top;
}
view.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.i !== undefined && match?.q?.type === 'turn') { if (sel === +d.i) return act({ a: 'discard', t: +d.tile }); sel = +d.i; msg = ''; return drawTable(); }
  if (d.do === 'throw') { const t = $('.hand .sel'); if (t) act({ a: 'discard', t: +t.dataset.tile }); return; }
  if (d.do === 'coach') { coach = !coach; store.set('coach', coach); return drawTable(); }
  if (d.do === 'extend') return match.extend();
  if (d.do === 'menu') return menu();
  if (['hu', 'pong', 'pass', 'zimo'].includes(d.do)) return act({ a: d.do });
  if (d.do === 'kang') return act(match.q.type === 'turn' ? { a: 'kang', t: +d.t } : { a: 'kang' });
  if (d.do === 'chi') return act({ a: 'chi', s: +d.s });
  handlers[d.do]?.(d, b);
});
const showSheet = html => { sheet.innerHTML = `<div>${html}</div>`; sheet.hidden = false; sheet.querySelector('button')?.focus({ preventScroll: true }); };
sheet.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (d) sheetDo[d.do]?.(d); });
function menu() {
  showSheet(`<h1>Jeda</h1><p>Babak tersimpan di perangkat ini. Anda bisa menutup aplikasi dan melanjutkannya nanti.</p>
  <label>Kecepatan lawan<select id="speed">${[[900, 'Pelan'], [550, 'Sedang'], [200, 'Cepat'], [0, 'Langsung']].map(([v, n]) => `<option value="${v}" ${set.speed === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <div class="foot"><button data-do="quit">Akhiri babak</button><button class="go" data-do="close">Lanjut bermain</button></div>`);
  $('#speed').onchange = e => { set.speed = +e.target.value; store.set('set', set); };
}
const sheetDo = {
  close() { sheet.hidden = true; },
  quit() { sheet.hidden = true; stop(); match = null; store.del('round'); route(); },
  next() { sheet.hidden = true; msg = ''; if (match.next()) { store.set('round', match.save()); drawTable(); loop(); } else finishRound(); },
  again() { sheet.hidden = true; newRound(); },
  home() { sheet.hidden = true; match = null; route(); },
};
const stop = () => { playing = false; clearTimeout(timer); clearInterval(clock); };

const handHtml = (p, g) => `<div class="row">${p.melds.map(meld).join('')}${Array(p.j).fill(`<span>${tile(g.joker, true)}</span>`).join('')}${handList(p).map(t => `<span>${tile(t)}</span>`).join('')}</div>`;
const scoreRow = (d, s) => { const top = Math.max(...s); return `<div class="res">${s.map((x, i) => `<div class="${x === top ? 'top' : ''}">${NICK[i]}<b>${x}</b>${d ? sign(d[i]) : ''}</div>`).join('')}</div>`; };
const says = a => a.a === 'discard' ? 'buang ' + label(a.t) : a.a === 'pass' ? 'lewat' : a.a === 'zimo' ? 'ZI-MO' : a.a.toUpperCase();
function finishGame() {
  stop(); const m = match, r = m.result, g = r.g, last = m.gameNo + 1 >= m.rules.games;
  const w = r.winner !== undefined ? g.players[r.winner] : null;
  const head = r.type === 'draw' ? 'Dinding habis, tidak ada pemenang' : `${NICK[r.winner]} menang ${r.type === 'zimo' ? 'ZI-MO' : 'HU'}, ${r.points} poin`;
  const mult = r.type === 'zimo' ? RULES.zimoMult : RULES.huMult;
  showSheet(`<h1>${head}</h1>${r.type === 'hu' ? `<p>${NICK[r.from]} membuang ${label(r.tile)}.</p>` : ''}
  ${w ? handHtml(w, g) + (r.type === 'hu' ? `<div class="row"><span class="new">${tile(r.tile)}</span></div>` : '') + `<div style="margin-top:10px">${r.items.map(([a, v]) => `<div class="pts"><span>${esc(a)}</span><span>+${v}</span></div>`).join('')}<div class="pts sum"><span>${r.points} × ${mult}</span><span>${r.points * mult}</span></div></div>` : ''}
  ${scoreRow(r.deltas, m.scores)}
  <h3>Keputusan Anda</h3>${m.mistakes.length ? m.mistakes.map(x => `<div class="mis">${x.claim !== null ? tile(x.claim) : x.a.t !== undefined ? tile(x.a.t) : ''}<span>${x.kind === 'missed' ? `Anda melewatkan ${says(x.best)}` : `Giliran ${x.turn}: Anda ${says(x.a)}. Saran: ${says(x.best)}${x.best.plan ? `, menuju ${planLabel(x.best.plan)}` : ''}`}. Selisih sekitar ${f(x.loss)} skor.</span></div>`).join('') : '<p>Tidak ada keputusan yang merugikan menurut bot Seimbang.</p>'}
  ${r.winner !== 0 ? `<h3>Tangan akhir Anda</h3>${handHtml(g.players[0], g)}` : ''}
  <div class="foot"><button class="go" data-do="next">${last ? 'Hasil babak' : 'Permainan berikutnya'}</button></div>`);
  playing = true;
}
function finishRound() {
  stop(); const m = match, s = m.scores, rank = 1 + s.filter(x => x > s[0]).length;
  const round = { id: m.cfg.at + '-' + m.cfg.seed, at: m.cfg.at, level: m.cfg.level, mode: m.cfg.mode, bots: m.cfg.bots, scores: [...s], rank,
    games: m.games.map(g => ({ ...g, hand: g.winner === 0 ? mainHand(g.items) : null, items: undefined })) };
  const all = store.get('rounds', []); if (!all.some(x => x.id === round.id)) all.push(round); store.set('rounds', all); store.del('round'); sync();
  const loss = m.games.reduce((a, g) => a + g.loss, 0), dec = m.games.reduce((a, g) => a + g.decisions, 0), same = m.games.reduce((a, g) => a + g.same, 0);
  showSheet(`<h1>Anda peringkat ${rank} dari 4</h1>${scoreRow(null, s)}<p>Lawan: ${[1, 2, 3].map(i => `${NICK[i]} ${BOTS[m.cfg.bots[i - 1]].name}`).join(', ')}.</p>
  <div class="stats"><div><b>${m.games.filter(g => g.winner === 0).length}</b>menang dari ${m.rules.games}</div><div><b>${pc(same / Math.max(1, dec))}</b>keputusan sama baiknya dengan bot</div><div><b>${f(loss)}</b>skor hilang karena pilihan</div></div>
  <div class="foot"><button data-do="home">Selesai</button><button class="go" data-do="again">Babak baru</button></div>`);
  match = null;
}

// ---------- pages ----------
const opt = (name, list) => `<div class="opts" role="group">${list.map(([k, n, a]) => `<button data-do="set" data-k="${name}" data-v="${k}" class="${set[name] === k ? 'on' : ''}" aria-pressed="${set[name] === k}">${n}<span>${a}</span></button>`).join('')}</div>`;
function home() {
  const saved = store.get('round', null);
  view.innerHTML = `<div class="pad"><h1>Satu babak, delapan permainan</h1><div class="fan">${[31, 13, 4, 18, 27, 32].map((t, i) => `<i style="transform:rotate(${(i - 2.5) * 6}deg)">${tile(t, i === 2)}</i>`).join('')}</div>
  ${saved ? '<p><button class="go" data-do="resume" style="width:100%">Lanjutkan babak tersimpan</button></p>' : ''}
  <h3>Lawan</h3>${opt('table', Object.entries(TABLES).map(([k, t]) => [k, t.name, t.about]))}
  <h3>Tingkat</h3>${opt('level', [['lanjutan', 'Lanjutan', 'Minimal 5 poin'], ['pemula', 'Pemula', 'Tanpa minimal']])}
  <h3>Cara main</h3>${opt('mode', [['latihan', 'Latihan', 'Ada saran, tanpa batas waktu'], ['tanding', 'Tanding', 'Ada waktu, hitung poin sendiri']])}
  <button class="${saved ? '' : 'go'}" data-do="start" style="width:100%">${saved ? 'Mulai babak baru (yang lama dihapus)' : 'Mulai'}</button>
  <p class="soft sm" style="margin-top:14px">Di mode Tanding, tombol HU juga muncul saat susunan lengkap tetapi poinnya kurang. Salah HU dihukum seperti di turnamen.</p></div>`;
}
const handlers = {
  set(d) { set[d.k] = d.v; store.set('set', set); const y = view.scrollTop; home(); view.scrollTop = y; },
  start() { store.del('round'); newRound(); },
  resume() { try { const s = store.get('round'); begin(new Match(s.cfg, s)); } catch (e) { console.error(e); match = null; store.del('round'); home(); } },
  table(d) { labTable = d.v; lab(); }, group(d) { labGroup = d.v; lab(); },
  run() { runSim(); }, stopsim() { simStop?.(); },
  wipe(d, b) { if (b.dataset.sure) { store.del('rounds'); history(); } else { b.dataset.sure = 1; b.textContent = 'Ketuk lagi untuk menghapus semua riwayat'; } },
  async copy(d, b) { try { await navigator.clipboard.writeText(JSON.stringify(store.get('rounds', []))); b.textContent = 'Tersalin'; } catch { b.textContent = 'Tidak bisa menyalin di sini'; } },
  async sync(d, b) { store.set('server', { url: $('#server-url').value.trim().replace(/\/+$/, ''), key: $('#server-key').value }); b.textContent = await sync() ? 'Tersambung dan tersimpan' : 'Gagal tersambung'; setTimeout(history, 1200); },
};
let labTable = 'campur', labGroup = 'suit', simState = null, simStop = null, simPick = store.get('simpick', { p: ['seimbang', 'cepat', 'pembalap', 'pemula'], rounds: 100, level: 'lanjutan' });
const bars = (rows, max) => `<div class="bars">${rows.map(([n, v, t, top]) => `<span>${n}</span><i class="${top ? 'top' : ''}" style="width:${Math.max(0, 100 * v / max)}%"></i><b>${t}</b>`).join('')}</div>`;
function simTable(stats) {
  const r = Object.entries(stats).map(([k, a]) => [k, summary(a)]).sort((a, b) => b[1].score - a[1].score);
  return `<table><thead><tr><th>Bot</th><th>Skor/babak</th><th>Juara 1</th><th>Menang</th><th>Poin</th></tr></thead><tbody>${r.map(([k, m]) => `<tr><td>${BOTS[k].name}</td><td>${f(m.score)} ±${f(m.ci)}</td><td>${pc(m.first)}</td><td>${pc(m.win)}</td><td>${f(m.points, 1)}</td></tr>`).join('')}</tbody></table>`;
}
function lab() {
  const y = view.scrollTop; let top = '<p>Hasil analisis belum tersedia.</p>';
  if (analysis) {
    const t = analysis.tables[labTable], best = t.styles[0], g = analysis.starts[labGroup], mx = Math.max(...g.rows.map(r => r.avg));
    const list = a => a.map(s => s.name).join(', ').replace(/, ([^,]*)$/, ' dan $1');
    const behind = t.styles.filter(s => s.diff < -s.diffCi), ahead = t.styles.filter(s => s.diff > s.diffCi); // only gaps larger than chance
    const where = 'Di ' + t.name.toLowerCase(), title = ahead.length ? `${where}, ${list(ahead)} unggul` : behind.length ? `${where}, ${list(behind)} tertinggal` : `${where}, semua gaya hampir setara`;
    top = `<h1>${title}</h1><p>Skor rata-rata per babak dari ${analysis.rounds} babak tiap gaya, dengan dinding dan kursi yang sama. Selisih kecil antar gaya bisa jadi hanya kebetulan. Lawannya: ${t.bots.map(b => BOTS[b].name).join(', ')}.</p>
    <div class="tabs">${Object.entries(analysis.tables).map(([k, x]) => `<button data-do="table" data-v="${k}" class="${k === labTable ? 'on' : ''}">${x.name}</button>`).join('')}</div>
    ${bars(t.styles.map((s, i) => [s.name, s.score, `${f(s.score)} ±${f(s.ci)}`, i === 0]), best.score * 1.02)}
    <table><thead><tr><th>Gaya</th><th>Juara 1</th><th>Menang</th><th>Poin</th><th>Tangan terbuka</th></tr></thead><tbody>${t.styles.map(s => `<tr><td>${s.name}</td><td>${pc(s.first)}</td><td>${pc(s.win)}</td><td>${f(s.points, 1)}</td><td>${pc(s.opened)}</td></tr>`).join('')}</tbody></table>
    <h2>Seberapa bagus tangan awal Anda?</h2><p>Skor rata-rata per permainan untuk gaya Seimbang, menurut 13 atau 14 ubin pertama.</p>
    <div class="tabs">${Object.entries(analysis.starts).map(([k, x]) => `<button data-do="group" data-v="${k}" class="${k === labGroup ? 'on' : ''}">${x.name}</button>`).join('')}</div>
    ${bars(g.rows.map(r => [r.label, r.avg, `${f(r.avg)} ±${f(r.ci)}`, r.avg === mx]), mx)}<p class="soft sm">± adalah rentang keyakinan 95%.</p>`;
  }
  const sel = (i, v) => `<label>Kursi ${i + 1}<select id="sim-${i}">${Object.entries(BOTS).map(([k, b]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${b.name}</option>`).join('')}</select></label>`;
  view.innerHTML = `<div class="pad">${top}<h2>Adu bot sendiri</h2><p>Berjalan di perangkat ini. Kursi diputar di atas dinding yang sama supaya adil.</p>
  <div class="opts">${simPick.p.map((v, i) => sel(i, v)).join('')}<label>Jumlah babak<select id="sim-rounds">${[40, 100, 400, 1000].map(n => `<option ${n === simPick.rounds ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label>Tingkat<select id="sim-level"><option value="lanjutan">Lanjutan</option><option value="pemula" ${simPick.level === 'pemula' ? 'selected' : ''}>Pemula</option></select></label></div>
  <button class="go" data-do="${simStop ? 'stopsim' : 'run'}" style="width:100%">${simStop ? 'Hentikan' : 'Jalankan simulasi'}</button><div id="simout" aria-live="polite" style="margin-top:14px"></div></div>`;
  view.scrollTop = y; simDraw();
}
function simDraw() {
  const o = $('#simout'); if (!o || !simState) return;
  o.innerHTML = `<progress max="${simState.of}" value="${simState.n}"></progress><p class="sm soft">${simState.n} dari ${simState.of} babak</p>${simState.stats ? simTable(simState.stats) : ''}`;
}
function runSim() {
  simPick = { p: [0, 1, 2, 3].map(i => $('#sim-' + i).value), rounds: +$('#sim-rounds').value, level: $('#sim-level').value }; store.set('simpick', simPick);
  const job = { keys: simPick.p, rounds: simPick.rounds, seed: 1 + Math.random() * 1e6 | 0, rules: { minPoints: simPick.level === 'pemula' ? 0 : RULES.minPoints } };
  simState = { n: 0, of: job.rounds, stats: null }; let w, off = false;
  const got = d => { if (off) return; Object.assign(simState, d); if (d.n >= job.rounds) { simStop = null; w?.terminate(); lab(); } else simDraw(); };
  const inline = () => { // no worker allowed here: run in small slices on the page
    const it = tournament(job.keys, job.rounds, job.seed, { ...RULES, ...job.rules }); let n = 0;
    const slice = () => { if (off) return; const t = performance.now(); let r; do { r = it.next(); if (!r.done) { n++; simState.stats = r.value; } } while (!r.done && performance.now() - t < 60); got({ n }); if (n < job.rounds) setTimeout(slice); };
    slice();
  };
  simStop = () => { off = true; w?.terminate(); simStop = null; lab(); };
  try { w = new Worker(new URL('./sim-worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => got(e.data); w.onerror = () => { w.terminate(); w = null; inline(); }; w.postMessage(job); } catch { w = null; inline(); }
  if (simStop) lab();
}
function history() {
  const all = store.get('rounds', []), srv = store.get('server', {});
  const G = all.flatMap(r => r.games), wins = G.filter(g => g.winner === 0), n = all.length;
  const avg = n ? all.reduce((a, r) => a + r.scores[0], 0) / n : 0, me = n && { win: wins.length / G.length, points: wins.reduce((a, g) => a + g.points, 0) / Math.max(1, wins.length), opened: G.filter(g => g.open).length / G.length };
  let like = '';
  if (analysis && G.length >= 24) {
    const d = s => Math.abs(s.points - me.points) / 2 + Math.abs(s.opened - me.opened) / 0.15 + Math.abs(s.win - me.win) / 0.08;
    const near = [...analysis.tables.campur.styles].sort((a, b) => d(a) - d(b))[0];
    like = `<h2>Gaya Anda paling dekat dengan ${near.name}</h2><table><thead><tr><th></th><th>Anda</th><th>${near.name}</th><th>Seimbang</th></tr></thead><tbody>${[['Menang per permainan', 'win', pc], ['Poin per kemenangan', 'points', x => f(x, 1)], ['Tangan terbuka', 'opened', pc]].map(([t, k, h]) => `<tr><td>${t}</td><td>${h(me[k])}</td><td>${h(near[k])}</td><td>${h(analysis.tables.campur.styles.find(s => s.key === 'seimbang')[k])}</td></tr>`).join('')}</tbody></table><p class="soft sm">Pembanding diambil dari simulasi di meja campur, tingkat lanjutan.</p>`;
  }
  view.innerHTML = `<div class="pad"><h1>${n ? `${n} babak, rata-rata ${f(avg)} skor` : 'Belum ada babak selesai'}</h1>${n ? `<div class="stats"><div><b>${pc(all.filter(r => r.rank === 1).length / n)}</b>juara 1</div><div><b>${pc(me.win)}</b>menang per permainan</div><div><b>${f(me.points, 1)}</b>poin per kemenangan</div><div><b>${pc(G.filter(g => g.type === 'hu' && g.from === 0).length / G.length)}</b>memberi HU ke lawan</div><div><b>${f(G.reduce((a, g) => a + g.loss, 0) / n)}</b>skor hilang per babak</div></div>${like || `<p class="soft">Setelah 3 babak, halaman ini membandingkan gaya Anda dengan gaya bot.</p>`}
  <h2>Babak terakhir</h2><table><thead><tr><th>Tanggal</th><th>Peringkat</th><th>Skor</th><th>Menang</th><th>Hilang</th></tr></thead><tbody>${all.slice(-20).reverse().map(r => `<tr><td>${new Date(+r.at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, ${esc(r.level)}</td><td>${+r.rank}</td><td>${+r.scores[0]}</td><td>${r.games.filter(g => g.winner === 0).length}</td><td>${f(r.games.reduce((a, g) => a + g.loss, 0))}</td></tr>`).join('')}</tbody></table>
  <p style="margin-top:18px" class="tabs"><button data-do="copy">Salin data</button><button data-do="wipe">Hapus riwayat</button></p>` : '<p>Selesaikan satu babak di halaman Main. Skor, peringkat, dan kesalahan Anda akan terkumpul di sini.</p>'}
  ${hosted ? '' : `<h2>Simpan ke server</h2><p>Opsional. Dengan server sendiri, riwayat bisa dipakai di beberapa perangkat.</p><div class="opts"><label>Alamat server<input id="server-url" type="url" placeholder="https://" value="${esc(srv.url || '')}"></label><label>Kunci<input id="server-key" type="password" autocomplete="off" value="${esc(srv.key || '')}"></label></div><button data-do="sync">Sambungkan</button>`}</div>`;
}
/** Sends rounds the server lacks and fetches those this device lacks. */
async function sync() {
  const s = store.get('server', {}); if (hosted || !s.url) return false;
  try {
    const head = { authorization: 'Bearer ' + s.key, 'content-type': 'application/json' };
    const r = await fetch(s.url + '/rounds', { method: 'POST', headers: head, body: JSON.stringify(store.get('rounds', [])) });
    if (!r.ok) return false;
    const all = await r.json(); all.sort((a, b) => a.at - b.at); store.set('rounds', all); return true;
  } catch { return false; }
}
const VALUES = [['4 Deret Urut', '2'], ['4 Trio', '3'], ['Setengah Seragam', '3'], ['Urutan Lengkap', '3'], ['Campuran Terminal', '3'], ['Tiga Surat Kecil', '3'], ['Tujuh Pasangan', '10 / 20'], ['Seragam Lengkap', '15 / 25'], ['Tiga Surat Besar', '20 / 30'], ['Semua Angin/Surat', '20 / 30'], ['Semua Terminal', '20 / 30'], ['Empat Angin Kecil', '25 / 35'], ['Empat Angin Besar', '30 / 40'], ['13 Pusaka', '30 / 40'], ['9 Pintu', '30 / 40'], ['Semua Kuartet', '40 / 50'], ['4 Joker atau 8 Bunga', '10']];
const EXTRA = [['ZI-MO', '1'], ['Tangan tertutup', '1'], ['Seluruhnya dari dinding (ganti dua di atas)', '3'], ['Trio merah', '2'], ['Trio hijau / putih', '1'], ['Trio angin meja / kursi', '1'], ['Pasangan 2 atau 8', '1'], ['Tiap joker', '1'], ['Tanpa joker', '2'], ['Dua joker jadi pasangan', '10'], ['Tiga joker jadi trio', '20'], ['Tiap bunga merah', '1'], ['Bunga kursi sendiri', '1'], ['4 bunga hitam', '3'], ['4 bunga merah', '7'], ['Tanpa bunga, surat, dan angin', '2']];
function guide() {
  const t = rows => `<table><tbody>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;
  view.innerHTML = `<div class="pad"><h1>HU poin × 6, ZI-MO poin × 8</h1><p>Yang membuang ubin HU dapat 0, dua pemain lain dapat poin × 1. Skor tidak pernah dikurangi. Tingkat lanjutan butuh minimal 5 poin.</p>
  <h2>Susunan (dengan joker / tanpa joker)</h2>${t(VALUES)}<h2>Tambahan</h2>${t(EXTRA)}
  <h2>Yang masih dugaan di simulator ini</h2><p>Catatan aturan tidak menjelaskan hal berikut. Cocokkan dengan buku peraturan resmi atau wasit.</p><ul>
  <li>Kursi Timur berpindah setiap permainan, juga kalau Timur menang.</li><li>Angin meja: Timur di permainan 1 sampai 4, Selatan di 5 sampai 8.</li><li>Dua joker jadi pasangan dihitung +10 dan tetap +1 per joker. Tiga joker jadi trio sama.</li>
  <li>4 bunga merah dihitung +7, menggantikan +1 per bunga.</li><li>Ubin joker selalu dihitung sebagai joker, juga saat dipakai sebagai dirinya sendiri.</li><li>Kalau dua pemain bisa HU, yang giliran berikutnya paling dekat yang menang.</li><li>Ubin yang ditambahkan ke PONG tidak bisa di-HU lawan.</li><li>Susunan yang cocok bersamaan dijumlahkan, misalnya Tujuh Pasangan dan Setengah Seragam.</li></ul></div>`;
}
function route() {
  const h = location.hash.slice(1) || 'main'; sheet.hidden = true;
  document.querySelectorAll('nav a').forEach(a => { const on = a.hash === '#' + h; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (h !== 'main') { clearTimeout(timer); clearInterval(clock); playing = false; }
  view.scrollTop = 0;
  if (h === 'simulasi') lab(); else if (h === 'riwayat') history(); else if (h === 'panduan') guide();
  else if (match) { playing = true; drawTable(); if (match.result) finishGame(); else if (match.q) startClock(); else loop(); } else home();
}
addEventListener('hashchange', route);
route();
fetch('data/analysis.json').then(r => r.ok ? r.json() : null).then(d => { analysis = d; if (/simulasi|riwayat/.test(location.hash)) route(); }).catch(() => {});
sync();
if (!hosted && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
