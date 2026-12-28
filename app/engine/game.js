import { RULES } from './rules.js';
import { newWall, jokerFrom, isJokerTile, isFlower } from './tiles.js';
import { score } from './score.js';
import { distance } from './distance.js';

export function handScore(p, g, zimo, extra = -1, detail = false) {
  if (extra >= 0) p.c[extra]++;
  let s = null;
  if (distance(p.c, p.j, p.melds.length) === 0)
    s = score({ c: p.c, j: p.j, melds: p.melds, zimo, seat: p.wind, table: g.tableWind, flowers: p.flowers }, g.rules, detail);
  if (extra >= 0) p.c[extra]--;
  return s;
}

/**
 * One game as a generator. It yields decisions and receives answers:
 *  {type:'turn', seat, zimo, kangs, canWin}   -> {a:'zimo'} | {a:'kang', t, kind} | {a:'discard', t}
 *  {type:'claim', seat, t, from, hu, pong, kang, chi, canWin} -> {a:'pass'|'hu'|'pong'|'kang'} | {a:'chi', s}
 * zimo / hu hold the score of any complete hand, even below the minimum; canWin says if it is legal.
 * A false win call costs the caller the game, as in the rules.
 */
export function* playGame({ rand, dealer = 0, tableWind = 0, rules = RULES, scores = [0, 0, 0, 0], gameNo = 0, wall, onEvent }) {
  wall = wall || newWall(rand);
  const g = {
    rules, wall, dealer, tableWind, gameNo, scores, turn: 0, indicator: -1, joker: null, over: false,
    seen: new Uint8Array(34), // discards, exposed melds and the indicator: public information
    players: [0, 1, 2, 3].map(seat => ({
      seat, wind: (seat - dealer + 4) % 4, c: new Uint8Array(34), j: 0, melds: [], flowers: [], discards: [],
      dead: false, passed: false, quad: 0, penalty: 0, last: -1,
    })),
    last: null,
  };
  const P = g.players, ev = (type, seat, x) => onEvent && onEvent({ type, seat, ...x }, g);
  let instant = -1;
  const give = (p, t) => { // false when the tile was a flower that has to be swapped
    if (isJokerTile(t, g.joker)) { p.j++; p.last = 99; if (p.j === 4) instant = p.seat; return true; }
    if (isFlower(t)) { p.flowers.push(t); ev('flower', p.seat, { t }); if (p.flowers.length === 8) instant = p.seat; return false; }
    p.c[t]++; p.last = t; return true;
  };
  const draw = (p, tail) => {
    while (wall.length) { if (give(p, tail ? wall.shift() : wall.pop())) return true; tail = true; if (instant >= 0) return true; }
    return false;
  };
  const finish = r => { // turns the outcome into per-seat scores
    const d = P.map(p => p.quad + p.penalty);
    if (r.type === 'hu') for (let s = 0; s < 4; s++) d[s] += s === r.winner ? r.points * rules.huMult : s === r.from ? 0 : r.points * rules.bystanderMult;
    if (r.type === 'zimo') d[r.winner] += r.points * rules.zimoMult;
    g.over = true;
    const res = { ...r, deltas: d, turn: g.turn, dealer, quads: P.map(p => p.quad) };
    ev('end', r.winner ?? -1, { res });
    return { ...res, g };
  };
  const winInstant = s => {
    const p = P[s], full = handScore(p, g, true, -1, true);
    const flat = p.j === 4 ? '4 Joker' : '8 Bunga Lengkap';
    const best = full && full.points > 10 ? full : { points: 10, items: [[flat, 10]] };
    return finish({ type: 'zimo', winner: s, points: best.points, items: best.items });
  };
  const falseWin = p => { p.dead = true; for (const q of P) if (q !== p) q.penalty += rules.penalty; ev('false', p.seat); };

  const dealt = P.map(() => []);
  for (let i = 0; i < 13; i++) for (let k = 0; k < 4; k++) dealt[(dealer + k) % 4].push(wall.pop());
  dealt[dealer].push(wall.pop());
  g.indicator = wall.shift();
  g.joker = jokerFrom(g.indicator);
  if (g.indicator < 34) g.seen[g.indicator]++;
  for (let k = 0; k < 4; k++) {
    const p = P[(dealer + k) % 4];
    for (const t of dealt[p.seat]) if (!give(p, t)) draw(p, true);
  }
  ev('deal', dealer);
  if (instant >= 0) return winInstant(instant);

  let cur = dealer, needDraw = false, afterQuad = false;
  while (true) {
    const p = P[cur];
    if (needDraw) {
      if (!draw(p, afterQuad)) return finish({ type: 'draw' });
      if (cur === dealer) g.turn++;
      ev('draw', cur);
      if (instant >= 0 && !p.dead) return winInstant(instant);
    }
    // own turn
    const fresh = needDraw || g.last === null;
    let kangs = [];
    if (!p.dead && fresh && wall.length) {
      for (let t = 0; t < 34; t++) {
        if (p.c[t] === 4) kangs.push({ t, kind: 'concealed' });
        else if (p.c[t] === 1 && p.melds.some(m => m.k === 'pong' && m.t === t)) kangs.push({ t, kind: 'added' });
      }
    }
    const zimo = !p.dead && fresh ? handScore(p, g, true, -1, true) : null;
    if (zimo && p.c.every(x => !x)) return finish({ type: 'zimo', winner: cur, points: zimo.points, items: zimo.items }); // only jokers left
    let ans = yield { type: 'turn', seat: cur, zimo, kangs, canWin: !!zimo && zimo.points >= rules.minPoints, g };
    if (ans.a === 'zimo') {
      if (zimo && zimo.points >= rules.minPoints) return finish({ type: 'zimo', winner: cur, points: zimo.points, items: zimo.items });
      falseWin(p);
      ans = yield { type: 'turn', seat: cur, zimo: null, kangs: [], canWin: false, g };
    }
    if (ans.a === 'kang') {
      const k = kangs.find(x => x.t === ans.t);
      if (!k) throw new Error('illegal kang');
      if (k.kind === 'concealed') {
        p.c[k.t] = 0; p.melds.push({ k: 'kang', t: k.t, concealed: true }); p.quad += rules.quadConcealed; g.seen[k.t] = 4;
      } else {
        p.c[k.t] = 0; const m = p.melds.find(m => m.t === k.t && m.k === 'pong'); m.k = 'kang'; p.quad += rules.quadOpen; g.seen[k.t]++;
      }
      ev('kang', cur, { t: k.t });
      needDraw = true; afterQuad = true; continue;
    }
    const t = ans.t;
    if (!(p.c[t] > 0)) throw new Error('illegal discard ' + t);
    p.c[t]--; p.discards.push(t); g.seen[t]++; p.passed = false; p.last = -1;
    g.last = { t, from: cur }; ev('discard', cur, { t });

    // claims, nearest player first
    let pick = null;
    for (let k = 1; k < 4; k++) {
      const s = (cur + k) % 4, q = P[s];
      if (q.dead) continue;
      let hu = q.passed ? null : handScore(q, g, false, t, true);
      let canWin = !!hu && hu.points >= rules.minPoints;
      // a call must leave an ordinary tile to throw: jokers may never be discarded
      let plain = 0; for (let x = 0; x < 34; x++) plain += q.c[x];
      const pong = q.c[t] >= 2 && plain > 2, kang = q.c[t] === 3 && wall.length > 0, chi = [];
      if (k === 1 && t < 27 && plain > 2) for (let b = Math.max(0, t % 9 - 2); b <= Math.min(6, t % 9); b++) {
        const base = t - t % 9 + b; let ok = true;
        for (let x = base; x < base + 3; x++) if (x !== t && !q.c[x]) ok = false;
        if (ok) chi.push(base);
      }
      if (!hu && !pong && !kang && !chi.length) continue;
      let r = yield { type: 'claim', seat: s, t, from: cur, hu, pong, kang, chi, canWin, g };
      if (r.a === 'hu' && !canWin) { falseWin(q); continue; }
      if (canWin && r.a !== 'hu') q.passed = true;
      const rank = r.a === 'hu' ? 3 : r.a === 'pong' || r.a === 'kang' ? 2 : r.a === 'chi' ? 1 : 0;
      if (rank && (!pick || rank > pick.rank)) pick = { rank, s, r, hu };
    }
    if (!pick) { cur = (cur + 1) % 4; needDraw = true; afterQuad = false; continue; }
    const q = P[pick.s];
    if (pick.rank === 3) return finish({ type: 'hu', winner: pick.s, from: cur, points: pick.hu.points, items: pick.hu.items, tile: t });
    p.discards[p.discards.length - 1] = -1 - t; // taken: shown as claimed, no longer on the table
    if (pick.r.a === 'chi') {
      const b = pick.r.s;
      for (let x = b; x < b + 3; x++) if (x !== t) { q.c[x]--; g.seen[x]++; }
      q.melds.push({ k: 'chi', t: b, concealed: false, got: t }); needDraw = false;
    } else if (pick.r.a === 'pong') {
      q.c[t] -= 2; g.seen[t] += 2; q.melds.push({ k: 'pong', t, concealed: false, got: t }); needDraw = false;
    } else {
      q.c[t] = 0; g.seen[t] = 4; q.melds.push({ k: 'kang', t, concealed: false, got: t }); q.quad += rules.quadOpen; needDraw = true; afterQuad = true;
    }
    ev(pick.r.a, pick.s, { t });
    if (pick.s !== cur) cur = pick.s;
    if (!needDraw) afterQuad = false;
  }
}

/** Runs one game with four bots. bots[seat](request) -> answer */
export function runGame(opts, bots) {
  const it = playGame(opts);
  let s = it.next();
  while (!s.done) s = it.next(bots[s.value.seat](s.value));
  return s.value;
}
export function tableWindFor(gameNo, rules) { return Math.floor(gameNo / rules.tableWindEvery) % 4; }
export function nextDealer(dealer, res, rules) { return rules.dealerStays && res.winner === dealer ? dealer : (dealer + 1) % 4; }
