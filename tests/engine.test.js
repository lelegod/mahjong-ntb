import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, toCounts, jokerFrom, rng, newWall, isJokerTile } from '../app/engine/tiles.js';
import { score, pointsSoFar } from '../app/engine/score.js';
import { distance } from '../app/engine/distance.js';
import { playGame, runGame } from '../app/engine/game.js';
import { RULES, pemula } from '../app/engine/rules.js';
import { BOTS, advise, STYLES } from '../app/engine/bots.js';
import { playRound, tournament, place } from '../app/engine/sim.js';

// The study sheet leaves out closed hand, flowers, seat/table winds and "no flowers, dragons, winds".
const SKIP = /^(Tangan tertutup|Trio angin|Tanpa bunga)/;
const quad = t => ({ k: 'kang', t: parse(t)[0], concealed: true });
function sheet(tiles, j = 0, melds = []) {
  const r = score({ c: toCounts(parse(tiles)), j, melds, zimo: false, seat: 0, table: 0, flowers: [39] }, RULES, true);
  return r && r.items.filter(x => !SKIP.test(x[0])).reduce((a, x) => a + x[1], 0);
}
const EXAMPLES = [ // from docs/study-sheet/build.py; closed-hand point removed where the sheet adds it
  ['4 Deret Urut', '234m 567p 345s 678s 88p', 0, 5], ['4 Trio', '444m 777p 333s 999s 55p', 0, 5], ['4 Trio merah', '111m 666p CCC 888s 22m', 0, 8],
  ['Setengah Seragam', '123m 456m 888m FFF EE', 0, 6], ['Setengah Seragam 2', '123m 456m 888m 234m EE', 0, 5], ['Setengah + 4 Trio', '111m 555m 888m CCC WW', 0, 10],
  ['Bukan Setengah Seragam', '123m 456m 888m FFF 55p', 0, 3], ['Urutan Lengkap', '123m 456m 789m 555s EE', 0, 5], ['Urutan + Seragam', '123p 456p 789p 333p 66p', 0, 28],
  ['Campuran Terminal', '111p 999s 999m NNN SS', 0, 8], ['Tiga Surat Kecil', 'CCC FFF 234m 678p PP', 0, 8], ['7 Pasangan', '22m 55m 33p 77p 44s 99s EE', 0, 20],
  ['7 Pasangan + joker', '22m 5m 33p 77p 44s 99s EE', 1, 11], ['Seragam', '123m 456m 777m 888m 22m', 0, 26], ['Seragam + joker', '111s 234s 57s 888s 99s', 1, 16],
  ['Tiga Surat Besar', 'CCC FFF PPP 456p 99m', 0, 30], ['Semua Angin/Surat', 'EEE SSS WWW CCC PP', 0, 30], ['Semua Terminal', '111m 999m 111p 999p 11s', 0, 33],
  ['Empat Angin Kecil', 'EEE SSS WWW 345m NN', 0, 38], ['Empat Angin Besar', 'EEE SSS WWW NNN 55p', 0, 43], ['13 Pusaka', '19m 19p 19s ESWN CFPP', 0, 40],
  ['9 Pintu', '111m 2345678m 999m 5m', 0, 40],
];
for (const [name, tiles, j, want] of EXAMPLES) test('study sheet: ' + name, () => assert.equal(sheet(tiles, j), want));
test('study sheet: Semua Kuartet', () => assert.equal(sheet('66p', 0, ['2m', '7p', '4s', '9s'].map(quad)), 50));

test('joker indicator wraps', () => {
  assert.equal(jokerFrom(parse('9m')[0]), parse('1m')[0]);
  assert.equal(jokerFrom(parse('N')[0]), parse('E')[0]);
  assert.equal(jokerFrom(parse('P')[0]), parse('C')[0]);
  assert.equal(jokerFrom(35), 'black'); assert.equal(jokerFrom(40), 'red');
});
test('joker pair and joker trio', () => {
  assert.equal(sheet('234m 567p 345s 777s', 2), 10); // replaces +1 per joker and the 2/8 pair
  assert.equal(sheet('234m 567p 345s 77s', 3), 20);
});
test('incomplete hands are not wins', () => {
  assert.equal(sheet('123m 456m 789m 555s EF'), null);
  assert.equal(sheet('1111m 55m 33p 77p 44s 99s'), 20); // four alike count as two pairs
});
test('distance is 0 exactly when the hand can be scored', () => {
  const r = rng(5); let wins = 0;
  for (let n = 0; n < 4000; n++) {
    const c = new Uint8Array(34), j = r() * 4 | 0; let left = 14 - j;
    const span = n % 2 ? 9 : 14, from = n % 2 ? 9 * (r() * 3 | 0) : 20;
    while (left) { const t = from + (r() * span | 0); if (c[t] < 4) { c[t]++; left--; } }
    const s = score({ c, j, melds: [], zimo: false, seat: 0, table: 0, flowers: [] }, RULES);
    assert.equal(distance(c, j, 0) === 0, !!s, [...c].join('') + ' j' + j); if (s) wins++;
  }
  assert.ok(wins > 100);
});

const tilesIn = g => g.wall.length + 1 + g.players.reduce((a, p) => a + p.c.reduce((x, y) => x + y, 0) + p.j + p.flowers.length
  + p.melds.reduce((x, m) => x + (m.k === 'kang' ? 4 : 3), 0) + p.discards.filter(t => t >= 0).length, 0);
test('no tile is lost and payouts follow the rules', () => {
  const keys = ['pemula', 'acak', 'pembalap', 'seimbang'], bots = keys.map((k, i) => BOTS[k].make(rng(i)));
  const seen = {};
  for (let s = 0; s < 150; s++) {
    const r = runGame({ rand: rng(s), dealer: s % 4 }, bots); seen[r.type] = 1;
    assert.equal(tilesIn(r.g), 144);
    const base = r.deltas.map((d, i) => d - r.quads[i]);
    if (r.type === 'hu') { const w = [0, 1, 2, 3].map(i => i === r.winner ? 6 * r.points : i === r.from ? 0 : r.points); assert.deepEqual(base, w); }
    if (r.type === 'zimo') assert.deepEqual(base, [0, 1, 2, 3].map(i => i === r.winner ? 8 * r.points : 0));
    if (r.type !== 'draw') assert.ok(r.points >= 5);
    for (const p of r.g.players) for (const t of p.discards) assert.ok(!isJokerTile(t < 0 ? -1 - t : t, r.g.joker));
  }
  assert.ok(seen.hu && seen.zimo);
});
test('same seed gives the same round', () => {
  const k = ['seimbang', 'lumayan', 'acak', 'pemula'];
  assert.deepEqual(playRound(k, 9).scores, playRound(k, 9).scores);
});
test('pemula level lets small hands win', () => {
  let small = 0; const bots = ['pembalap', 'pembalap', 'pemula', 'pemula'].map((k, i) => BOTS[k].make(rng(i)));
  for (let s = 0; s < 80; s++) { const r = runGame({ rand: rng(s), rules: pemula }, bots); if (r.type !== 'draw' && r.points < 5) small++; }
  assert.ok(small > 0);
});

test('bots never use hidden tiles', () => {
  // Shuffle everything the player cannot see; the advice has to stay the same.
  const r = rng(77); let checked = 0;
  const it = playGame({ rand: rng(3) }); let s = it.next();
  while (!s.done && checked < 25) {
    const q = s.value, g = q.g, a = advise(q, STYLES.bertahan)[0], key = JSON.stringify([a.a, a.t, a.s, a.val]);
    const pool = [...g.wall], spots = [];
    g.players.forEach(p => { if (p.seat !== q.seat) for (let t = 0; t < 34; t++) for (let i = 0; i < p.c[t]; i++) { pool.push(t); spots.push(p.seat); } });
    for (let i = pool.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const players = g.players.map(p => p.seat === q.seat ? p : { ...p, c: new Uint8Array(34) }), wall = pool.slice(spots.length);
    const fake = { ...g, players, wall }; spots.forEach((seat, i) => { if (pool[i] < 34) players[seat].c[pool[i]]++; });
    const b = advise({ ...q, g: fake }, STYLES.bertahan)[0];
    assert.equal(JSON.stringify([b.a, b.t, b.s, b.val]), key); checked++;
    s = it.next(a);
  }
  assert.ok(checked > 5);
});
test('a win call below the minimum is punished', () => {
  let found = false;
  for (let seed = 0; seed < 400 && !found; seed++) {
    const bots = ['pembalap', 'pembalap', 'pembalap', 'pembalap'].map(k => BOTS[k].make(rng(1)));
    const it = playGame({ rand: rng(seed) }); let s = it.next(), who = -1;
    while (!s.done) {
      const q = s.value, bad = who < 0 && (q.type === 'claim' ? q.hu : q.zimo) && !q.canWin;
      if (bad) who = q.seat;
      s = it.next(bad ? { a: q.type === 'claim' ? 'hu' : 'zimo' } : bots[q.seat](q));
      if (who >= 0 && !s.done && s.value.seat === who) assert.ok(!s.value.canWin);
    }
    if (who >= 0) { found = true; assert.notEqual(s.value.winner, who); assert.ok(s.value.g.players.every(p => p.penalty === (p.seat === who ? 0 : 5))); }
  }
  assert.ok(found);
});
test('tournament rotates seats', () => { let s; for (const x of tournament(['acak', 'pemula', 'pembalap', 'lumayan'], 4)) s = x; assert.equal(s.acak.rounds, 4); });
test('a call always leaves a tile that may be thrown', () => {
  const bots = ['pemula', 'acak', 'pemula', 'acak'].map((k, i) => BOTS[k].make(rng(i + 40)));
  for (let s = 0; s < 6000; s++) runGame({ rand: rng(s + 9000), dealer: s % 4 }, bots); // the engine throws on an illegal discard
});
test('4 jokers and 8 flowers win on your own turn without a finished hand', () => {
  const h = { c: toCounts(parse('1379m 25p 48s EW')), j: 4, melds: [], zimo: true, seat: 0, table: 0, flowers: [] };
  assert.equal(score(h).points, 13); assert.equal(score({ ...h, zimo: false }), null);
  assert.equal(score({ ...h, c: toCounts(parse('1379m 2579p 48s EWNC')), j: 0, flowers: [34, 35, 36, 37, 38, 39, 40, 41] }).points, 13);
});
test('flower sets replace the single flower points', () => {
  const pts = flowers => score({ c: toCounts(parse('444m 777p 333s 999s 55p')), j: 0, melds: [], zimo: false, seat: 0, table: 0, flowers }).points - 6;
  assert.equal(pts([34]), 2); assert.equal(pts([38]), 1); assert.equal(pts([34, 35, 36, 37]), 7); assert.equal(pts([38, 39, 40, 41]), 3);
});
test('Empat Angin Kecil earns no wind trio points', () => {
  const r = score({ c: toCounts(parse('EEE SSS WWW 345m NN')), j: 0, melds: [], zimo: false, seat: 0, table: 0, flowers: [39] }, RULES, true);
  assert.ok(!r.items.some(x => /Trio angin/.test(x[0])));
});
test('tied scores are split by wins, then by winning tiles fed', () => {
  const g = [{ type: 'hu', winner: 0, from: 1 }, { type: 'zimo', winner: 2 }, { type: 'hu', winner: 3, from: 2 }];
  assert.deepEqual(place([50, 50, 50, 10], g, 0), { rank: 1, tied: 1 }); assert.equal(place([50, 50, 50, 10], g, 2).rank, 2); assert.equal(place([50, 50, 50, 10], g, 1).rank, 3);
});
test('points so far: flowers, jokers and honour trios, and never more than the hand is worth when it wins', () => {
  const so = (hand, flowers = [], x = {}) => pointsSoFar({ c: toCounts(parse(hand)), j: 0, melds: [], seat: 1, table: 0, flowers, ...x }).points;
  assert.equal(so('123m'), 0);
  assert.equal(so('123m', [34]), 1); // one red flower
  assert.equal(so('123m', [35]), 2); // red flower with my seat number
  assert.equal(so('123m', [38]), 0); assert.equal(so('123m', [34, 35, 36, 37]), 7);
  assert.equal(so('CCC'), 2); assert.equal(so('CC'), 0); assert.equal(so('EEE SSS'), 2);
  assert.equal(so('123m', [], { j: 1, melds: [{ k: 'pong', t: 32 }] }), 2);
  let wins = 0;
  for (let i = 0; i < 1500; i++) {
    const r = runGame({ rand: rng(9000 + i), dealer: i % 4, tableWind: i % 2, rules: pemula }, [0, 1, 2, 3].map(() => BOTS.pembalap.make(rng(i))));
    if (r.type === 'draw') continue;
    const p = r.g.players[r.winner]; wins++;
    const s = pointsSoFar({ c: p.c, j: p.j, melds: p.melds, flowers: p.flowers, seat: p.wind, table: i % 2 });
    assert.ok(s.points <= r.points, `game ${i}: ${JSON.stringify(s.items)} > ${JSON.stringify(r.items)}`);
  }
  assert.ok(wins > 700);
});
