import { G, T, R, NONE, hashOf, rowFor, conv, finish, missing, pairsMissing, orphansMissing, distance } from './distance.js';
import { score } from './score.js';

// ---------- the value-based player ----------
// For each hand it could keep, it lists target hands ("plans"), and for each one estimates
// chance of finishing in time x score. It sees only its own tiles and public information.

// typical number of useful tiles with d tiles still missing, per plan: index = d
const ACC = {
  any: [0, 5, 16, 28, 40, 50, 60, 66], runs: [0, 5, 14, 24, 34, 42, 50, 55], trio: [0, 4, 8, 13, 18, 22, 26, 28],
  half: [0, 5, 13, 21, 28, 34, 40, 44], full: [0, 6, 13, 18, 22, 25, 28, 30], pairs: [0, 3, 9, 15, 21, 27, 30, 33],
  orphans: [0, 4, 7, 10, 14, 18, 22, 26], forced: [0, 4, 7, 11, 15, 19, 22, 25],
};
const CALL = { any: 1.5, runs: 1.45, trio: 2.6, half: 1.6, full: 1.45, pairs: 1, orphans: 1, forced: 1.7 };
const LABEL = {
  any: 'Cepat selesai', runs: '4 Deret Urut', trio: '4 Trio', half: 'Setengah Seragam', full: 'Seragam Lengkap', pairs: 'Tujuh Pasangan',
  orphans: '13 Pusaka', straight: 'Urutan Lengkap', dragons: 'Tiga Surat', winds: 'Empat Angin', jpair: 'Joker jadi pasangan', jtrio: 'Joker jadi trio',
  wait: 'Tinggal satu ubin',
};
export const planLabel = k => LABEL[k] || k;

export const STYLES = {
  seimbang: { name: 'Seimbang', about: 'Pilih peluang × poin terbaik', pow: 1 },
  cepat: { name: 'Cepat', about: 'Menang kecil secepatnya', pow: 0.25 },
  besar: { name: 'Tangan besar', about: 'Rela lambat demi tangan 15+ poin', pow: 1.7 },
  seragam: { name: 'Pemburu Seragam', about: 'Mengutamakan satu motif', pow: 1, bias: { full: 3, half: 1.5 } },
  pasangan: { name: 'Pemburu Pasangan', about: 'Mengutamakan Tujuh Pasangan', pow: 1, bias: { pairs: 3 } },
  tertutup: { name: 'Tertutup', about: 'Tidak pernah CHI atau PONG', pow: 1, noCall: true },
  bertahan: { name: 'Bertahan', about: 'Menghindari buangan berbahaya', pow: 1, defense: 1 },
  adaptif: { name: 'Adaptif', about: 'Berubah sesuai posisi skor', pow: 1, adapt: true },
};

// Tuned by simulation (see results/): haz = how fast the risk that someone else ends the game grows per turn,
// claim = share of rivals' discards of a winning tile you really get, flex = credit for second-choice plans.
export const TUNE = { haz: 0.025, claim: 0.75, flex: 0.15, callCost: 0.03, slope: 1.3 };
const pwCache = new Map();
function finishTable(kind, call, st) { // [d][turnsLeft][elapsed bucket ignored] chance to finish from a typical hand
  const key = kind + call + st.haz + '/' + st.claim; let tb = pwCache.get(key);
  if (tb) return tb;
  tb = [new Float64Array(41).fill(1)];
  for (let d = 1; d < 8; d++) {
    const r = rate(ACC[kind][d], 85, d, kind, call, st), row = new Float64Array(41);
    for (let t = 1; t < 41; t++) row[t] = (1 - Math.min(0.3, st.haz * Math.max(0, 20 - t))) * (r * tb[d - 1][t - 1] + (1 - r) * row[t - 1]);
    tb.push(row);
  }
  pwCache.set(key, tb);
  return tb;
}
function rate(acc, unseen, d, kind, call, st) {
  const f = d === 1 ? 1 + 3 * st.claim : call ? CALL[kind] : 1;
  return Math.min(0.9, acc / unseen * f);
}
function chance(kind, d, acc, unseen, turns, call, st) {
  if (d >= 8 || turns <= 0) return 0;
  const tb = finishTable(kind, call, st), r = rate(acc, unseen, d, kind, call, st);
  let p = 0, stay = 1;
  for (let t = 1; t <= turns; t++) {
    stay *= 1 - Math.min(0.3, st.haz * Math.max(0, 20 - (turns - t)));
    p += stay * r * tb[d - 1][turns - t]; stay *= 1 - r;
    if (stay < 0.002) break;
  }
  return p;
}

const rows = [new Uint8Array(10), new Uint8Array(10), new Uint8Array(10), new Uint8Array(10)];
const MODE = {
  any: [G, G, G, G], runs: [R, R, R, NONE], trio: [T, T, T, T],
  half: [0, 1, 2].map(s => [0, 1, 2, 3].map(g => g === s || g === 3 ? G : NONE)),
  full: [0, 1, 2].map(s => [0, 1, 2, 3].map(g => g === s ? G : NONE)),
};

export class View {
  constructor(g, seat, style = STYLES.seimbang) {
    const p = g.players[seat];
    this.g = g; this.p = p; this.seat = seat; this.st = style = { ...TUNE, ...style };
    this.min = g.rules.minPoints;
    this.rem = new Uint8Array(34); this.unseen = 0;
    for (let t = 0; t < 34; t++) this.rem[t] = t === g.joker ? 0 : Math.max(0, 4 - g.seen[t] - p.c[t]);
    let concealedHidden = 0; for (const q of g.players) if (q !== p) concealedHidden += 13 - 3 * q.melds.length;
    this.unseen = g.wall.length + concealedHidden;
    this.remJ = 4 - p.j;
    this.turns = Math.max(0, Math.ceil(g.wall.length / 4));
    this.pow = style.pow; this.bias = style.bias || {};
    if (style.adapt) {
      const left = g.rules.games - g.gameNo, best = Math.max(...g.scores.filter((_, s) => s !== seat)), lead = g.scores[seat] - best;
      if (left <= 4) this.pow = lead > 60 * left ? 0.5 : lead < -45 * left ? 1.7 : 1;
    }
    this.fl = 0; // points already certain from flowers
    for (const from of [34, 38]) {
      const n = p.flowers.filter(f => f >= from && f < from + 4).length;
      this.fl += n === 4 ? (from === 34 ? 7 : 3) : (from === 34 ? n : 0) + (p.flowers.includes(from + p.wind) ? 1 : 0);
    }
  }
  val(t) { return t === 31 ? 2 : t > 31 ? 1 : t >= 27 ? (t === 27 + this.p.wind ? 1 : 0) + (t === 27 + this.g.tableWind ? 1 : 0) : 0; }
  worth(points) { return points <= 0 ? 0 : Math.pow(points * 6.8, this.pow) * Math.pow(45, 1 - this.pow); }
  reach(points) { return this.min ? 1 / (1 + Math.exp(-(points - this.min + 0.4) * this.st.slope)) : 1; }

  /** Value of a waiting hand (13 tiles). Returns { ev, plan, d, acc, tiles }. full=true keeps every plan. */
  rate13(c, melds, full = false) {
    const st = this.st, p = this.p, J = p.j, k = 4 - melds.length, open = melds.some(m => !m.concealed), call = !this.st.noCall;
    const h = [hashOf(c, 0), hashOf(c, 1), hashOf(c, 2), hashOf(c, 3)];
    for (let i = 0; i < 4; i++) rows[i] = rowFor(h[i], i, G);
    const out = []; let bestEv = 0, sum = 0;
    let mSuit = 0, mHon = false, mRun = false, mTrio = false, honorPts = 0;
    for (const m of melds) {
      if (m.t >= 27) { mHon = true; honorPts += this.val(m.t); } else mSuit |= 1 << (m.t / 9 | 0);
      if (m.k === 'chi') mRun = true; else mTrio = true;
    }
    for (let t = 27; t < 34; t++) { const v = this.val(t); if (v) honorPts += c[t] >= 3 ? v : c[t] === 2 && this.rem[t] ? 0.4 * v : 0; }
    const extra = this.fl + (open ? 0.3 : 1.7), jk = J || 2;
    const consider = (kind, cls, d, pts, accFn) => {
      if (d < 1) d = 1;
      if (d > 7) return;
      const b = this.bias[kind] || 1;
      const value = this.worth(Math.max(pts, this.min)) * this.reach(pts) * b;
      if (!full && chance(cls, d, ACC[cls][d] * 1.5, this.unseen, this.turns, call, st) * value < bestEv * 0.5) return;
      const tiles = accFn(d); let acc = 0;
      for (const t of tiles) acc += t === 99 ? this.remJ : this.rem[t];
      const ev = chance(cls, d, acc, this.unseen, this.turns, call, st) * value;
      out.push({ kind, d, acc, tiles, ev, pts }); sum += ev; if (ev > bestEv) bestEv = ev;
    };
    const tableAcc = (modes, ks, pr, use) => d => {
      const tiles = J < 4 ? [99] : [], rw = h.map((x, i) => rowFor(x, i, modes[i])), o = new Uint8Array(10), o2 = new Uint8Array(10);
      const t0 = conv(conv(rw[0], rw[1], o2), conv(rw[2], rw[3], new Uint8Array(10)), new Uint8Array(10));
      const base = t0[ks * 2 + pr];
      for (let g = 0; g < 4; g++) {
        if (modes[g] === NONE) continue;
        const [a, b, e] = [0, 1, 2, 3].filter(x => x !== g);
        conv(conv(rw[a], rw[b], o2), rw[e], o);
        for (let i = 0, f = 1; i < (g === 3 ? 7 : 9); i++, f *= 5) {
          const t = g * 9 + i; if (!this.rem[t] || c[t] > 3) continue;
          if (finish(rowFor(h[g] + f, g, modes[g]), o, ks, pr) < base) tiles.push(t);
        }
      }
      return tiles;
    };
    const slowAcc = fn => () => {
      const base = fn(c), tiles = J < 4 ? [99] : [];
      for (let t = 0; t < 34; t++) if (this.rem[t] && c[t] < 4) { c[t]++; if (fn(c) < base) tiles.push(t); c[t]--; }
      return tiles;
    };

    const dAny = missing(h, MODE.any, k, 1) - J;
    const dPairs = melds.length ? 99 : pairsMissing(c) - J, dOrph = melds.length ? 99 : orphansMissing(c) - J;

    // one tile away: use the real score of every winning tile
    if (Math.min(dAny, dPairs, dOrph) <= 1 || J === 3) {
      const hand = { c, j: J, melds, zimo: false, seat: p.wind, table: this.g.tableWind, flowers: p.flowers };
      const lose = 3 * st.claim; let own = 0, others = 0, value = 0, acc = 0; const tiles = [];
      const test = (t, n) => {
        if (!n) return;
        if (t === 99) hand.j++; else c[t]++;
        if (hand.j === 4 || distance(c, hand.j, melds.length) === 0) {
          hand.zimo = true; const z = score(hand, this.g.rules);
          hand.zimo = false; const u = t === 99 ? null : score(hand, this.g.rules);
          if (z && z.points >= this.min) { own += n; value += n * this.worth(z.points * 1.18); }
          if (u && u.points >= this.min) { others += n; value += n * lose * this.worth(u.points * 0.88); }
          if (z) { tiles.push(t); if (z.points >= this.min) acc += n; }
        }
        if (t === 99) hand.j--; else c[t]--;
      };
      for (let t = 0; t < 34; t++) if (c[t] < 4) test(t, this.rem[t]);
      test(99, this.remJ);
      const w = own + lose * others;
      if (w > 0) {
        const r = Math.min(0.9, w / this.unseen); let P1 = 0, stay = 1;
        for (let t = 1; t <= this.turns; t++) { stay *= 1 - Math.min(0.3, st.haz * Math.max(0, 20 - (this.turns - t))); P1 += stay * r; stay *= 1 - r; }
        const ev = P1 * value / w;
        out.push({ kind: 'wait', d: 1, acc, tiles, ev, pts: Math.pow(value / w / Math.pow(45, 1 - this.pow), 1 / this.pow) / 6.8 }); sum += ev; bestEv = ev;
      }
    }

    if (dAny > 1) consider('any', 'any', dAny, jk + honorPts + extra + 0.6, tableAcc(MODE.any, k, 1));
    const near = dAny + 3;
    if (!mTrio && !mHon) { const d = missing(h, MODE.runs, k, 1) - J; if (d <= near) consider('runs', 'runs', d, 2 + jk + extra + 0.3 + (p.flowers.length ? 0 : 1.2), tableAcc(MODE.runs, k, 1)); }
    if (!mRun) { const d = missing(h, MODE.trio, k, 1) - J; if (d <= near) consider('trio', 'trio', d, 3 + jk + honorPts + extra, tableAcc(MODE.trio, k, 1)); }
    for (let s = 0; s < 3; s++) {
      if (mSuit & ~(1 << s)) continue;
      const d = missing(h, MODE.half[s], k, 1) - J;
      if (d <= near + 1) consider('half', 'half', d, 3 + jk + honorPts + extra + 0.3, tableAcc(MODE.half[s], k, 1));
      if (!mHon) { const f = missing(h, MODE.full[s], k, 1) - J; if (f <= near + 3) consider('full', 'full', f, (J ? 15 + J : 25) + extra + (p.flowers.length ? 0.3 : 1.3), tableAcc(MODE.full[s], k, 1)); }
    }
    if (dPairs < 6 && dPairs > 0) consider('pairs', 'pairs', dPairs, (J ? 10 + J : 20) + this.fl + 1.7, slowAcc(pairsMissing));
    if (dOrph <= 5) consider('orphans', 'orphans', dOrph, (J ? 30 + J : 40) + this.fl + 1.7, slowAcc(orphansMissing));

    // plans that need particular tiles
    const forced = (kind, needs, sets, pairDone, pts) => { // needs: [tile, count]
      if (sets > k + 0 || k - sets < 0) return;
      const fn = x => {
        let miss = 0; const cut = [];
        for (const [t, n] of needs) { const u = Math.min(n, x[t]); miss += n - u; x[t] -= u; cut.push(u); }
        miss += missing([hashOf(x, 0), hashOf(x, 1), hashOf(x, 2), hashOf(x, 3)], MODE.any, k - sets, pairDone ? 0 : 1);
        needs.forEach(([t], i) => { x[t] += cut[i]; });
        return miss;
      };
      const d = fn(c) - J;
      if (d <= near + 1) consider(kind, 'forced', d, pts, slowAcc(fn));
    };
    for (let s = 0; s < 3; s++) {
      let have = 0; for (let i = 0; i < 9; i++) if (c[s * 9 + i]) have++;
      const got = [0, 3, 6].filter(i => melds.some(m => m.k === 'chi' && m.t === s * 9 + i));
      if (have + got.length * 3 < 5 || melds.length - got.length > 1) continue;
      const needs = [0, 3, 6].filter(i => !got.includes(i)).flatMap(i => [0, 1, 2].map(x => [s * 9 + i + x, 1]));
      forced('straight', needs, 3 - got.length, false, 3 + jk + honorPts + extra + 0.3);
    }
    const honors = (kind, from, n, smallPts, bigPts, floor) => {
      let have = 0; const hold = [];
      for (let t = from; t < from + n; t++) { const m = melds.some(x => x.t === t && x.k !== 'chi'); have += m ? 3 : c[t]; hold.push({ t, m, n: m ? 9 : c[t] }); }
      if (have < floor) return;
      hold.sort((a, b) => b.n - a.n);
      const need = hold.filter(x => !x.m);
      if (!need.length) return;
      const small = need.map((x, i) => [x.t, i === need.length - 1 ? 2 : 3]);
      forced(kind, small, need.length - 1, true, smallPts);
      forced(kind, need.map(x => [x.t, 3]), need.length, false, bigPts);
    };
    honors('dragons', 31, 3, 6 + jk + extra, (J ? 20 + J : 30) + extra, 5);
    honors('winds', 27, 4, (J ? 28 + J : 38) + extra, (J ? 33 + J : 43) + extra, 7);
    if (J === 2) { const d = missing(h, MODE.any, k, 0); if (d <= near) consider('jpair', 'any', d, 10 + honorPts + extra, tableAcc(MODE.any, k, 0)); }
    if (J === 3 && k > 0) { const d = missing(h, MODE.any, k - 1, 1); if (d <= near + 1) consider('jtrio', 'any', d, 20 + honorPts + extra, tableAcc(MODE.any, k - 1, 1)); }

    if (!out.length) return { ev: 0, plan: 'any', d: Math.max(1, dAny), acc: 0, tiles: [], pts: 0, plans: out };
    let b = out[0]; for (const o of out) if (o.ev > b.ev) b = o;
    return { ev: b.ev + st.flex * (sum - b.ev), plan: b.kind, d: b.d, acc: b.acc, tiles: b.tiles, pts: b.pts, plans: full ? out.sort((a, z) => z.ev - a.ev) : null };
  }

  /** Every discard from a 14-tile hand, best first. */
  discards(c = this.p.c, melds = this.p.melds, full = false) {
    const out = [];
    for (let t = 0; t < 34; t++) if (c[t]) {
      c[t]--; const r = this.rate13(c, melds, full); c[t]++;
      const risk = this.st.defense ? this.danger(t) * this.st.defense : 0;
      // ties are broken towards throwing tiles few others can still use
      out.push({ t, ...r, risk, val: r.ev - risk - 0.002 * this.rem[t] + (this.val(t) || t >= 27 ? 0 : 0.001 * Math.abs(t % 9 - 4)) });
    }
    return out.sort((a, b) => b.val - a.val);
  }
  /** Rough expected loss (in score) from feeding a discard, judged from public information only. */
  danger(t) {
    let total = 0;
    for (const q of this.g.players) {
      if (q === this.p || q.dead) continue;
      const open = q.melds.filter(m => !m.concealed).length;
      const threat = Math.min(0.75, 0.02 * this.g.turn + 0.16 * open);
      const n = q.discards.length; let recent = false;
      for (let i = Math.max(0, n - 3); i < n; i++) { const x = q.discards[i]; if ((x < 0 ? -1 - x : x) === t) recent = true; }
      if (recent) continue;
      let fit = t >= 27 ? 0.02 * this.rem[t] : 0.03 + 0.02 * this.rem[t] + (t % 9 > 1 && t % 9 < 7 ? 0.03 : 0);
      let size = 8; const suits = new Set(q.melds.map(m => m.t >= 27 ? 3 : m.t / 9 | 0)); suits.delete(3);
      if (open >= 2 && suits.size === 1) { size = 14; fit *= t >= 27 || suits.has(t / 9 | 0) ? 1.8 : 0.2; }
      total += threat * fit * size * 7;
    }
    return total;
  }
}

function meldAfter(c, melds, a, t, s) {
  const x = c.slice();
  if (a === 'chi') { for (let i = s; i < s + 3; i++) if (i !== t) x[i]--; return [x, [...melds, { k: 'chi', t: s, concealed: false }]]; }
  if (a === 'pong') { x[t] -= 2; return [x, [...melds, { k: 'pong', t, concealed: false }]]; }
  x[t] = 0; return [x, [...melds, { k: 'kang', t, concealed: false }]];
}

/** Rates every legal answer. Used by the smart bots and by the coach in the app. */
export function advise(q, style = STYLES.seimbang, full = false) {
  const v = new View(q.g, q.seat, style), p = v.p, opts = [];
  if (q.type === 'turn') {
    if (q.canWin) opts.push({ a: 'zimo', val: 1e6 + q.zimo.points });
    for (const k of q.kangs) {
      const x = p.c.slice(); x[k.t] = 0;
      const melds = k.kind === 'concealed' ? [...p.melds, { k: 'kang', t: k.t, concealed: true }] : p.melds.map(m => m.t === k.t && m.k === 'pong' ? { ...m, k: 'kang' } : m);
      const r = v.rate13(x, melds);
      const bonus = k.kind === 'concealed' ? q.g.rules.quadConcealed : q.g.rules.quadOpen;
      opts.push({ a: 'kang', t: k.t, val: r.ev * 1.06 + bonus, ev: r.ev, plan: r.plan, d: r.d, pts: r.pts });
    }
    for (const d of v.discards(p.c, p.melds, full)) opts.push({ a: 'discard', ...d });
  } else {
    if (q.canWin) opts.push({ a: 'hu', val: 1e6 });
    const stay = v.rate13(p.c, p.melds, full);
    opts.push({ a: 'pass', val: stay.ev, ...stay });
    if (!style.noCall) {
      const tryMeld = (a, s) => {
        const [x, melds] = meldAfter(p.c, p.melds, a, q.t, s);
        const had = v.rem[q.t];
        const r = a === 'kang' ? { ...v.rate13(x, melds) } : v.discards(x, melds)[0];
        if (!r) return;
        // a call skips ahead, so the hand gains part of a turn; a small margin avoids pointless calls
        opts.push({ a, s, val: r.ev * (1 - v.st.callCost) - (r.risk || 0) + (a === 'kang' ? q.g.rules.quadOpen : 0) - 0.3, ev: r.ev, plan: r.plan, d: r.d, pts: r.pts, then: r.t, tiles: r.tiles, acc: r.acc });
        v.rem[q.t] = had;
      };
      for (const s of q.chi) tryMeld('chi', s);
      if (q.pong) tryMeld('pong');
      if (q.kang) tryMeld('kang');
    }
  }
  return opts.sort((a, b) => b.val - a.val);
}

export function smartBot(style = STYLES.seimbang, { noise = 0, rand = Math.random } = {}) {
  return q => {
    const o = advise(q, style);
    if (noise && o[0].val < 1e6) { for (const x of o) x.val *= Math.exp(noise * (rand() + rand() + rand() - 1.5)); o.sort((a, b) => b.val - a.val); }
    return o[0];
  };
}

// ---------- weaker players ----------
/** Discards at random and calls half the time. */
export function randomBot(rand = Math.random) {
  return q => {
    if (q.canWin) return { a: q.type === 'turn' ? 'zimo' : 'hu' };
    if (q.type === 'claim') {
      const o = [...q.chi.map(s => ({ a: 'chi', s })), ...(q.pong ? [{ a: 'pong' }] : [])];
      return o.length && rand() < 0.5 ? o[rand() * o.length | 0] : { a: 'pass' };
    }
    const c = q.g.players[q.seat].c, h = []; for (let t = 0; t < 34; t++) for (let i = 0; i < c[t]; i++) h.push(t);
    return { a: 'discard', t: h[rand() * h.length | 0] };
  };
}
/** Throws the loneliest tile, calls nearly everything, ignores points, sometimes misses a win. */
export function beginnerBot(rand = Math.random) {
  return q => {
    if (q.canWin && rand() > 0.08) return { a: q.type === 'turn' ? 'zimo' : 'hu' };
    if (q.type === 'claim') {
      if (q.pong && rand() < 0.85) return { a: 'pong' };
      return q.chi.length && rand() < 0.7 ? { a: 'chi', s: q.chi[rand() * q.chi.length | 0] } : { a: 'pass' };
    }
    if (q.kangs.length) return { a: 'kang', t: q.kangs[0].t };
    const c = q.g.players[q.seat].c; let best = -1, bv = 1e9;
    for (let t = 0; t < 34; t++) if (c[t]) {
      let v = c[t] === 1 ? 0 : c[t] === 2 ? 5 : 9;
      if (t < 27) { const r = t % 9; if (r > 0 && c[t - 1]) v += 3; if (r < 8 && c[t + 1]) v += 3; if (r > 1 && c[t - 2]) v += 1.5; if (r < 7 && c[t + 2]) v += 1.5; if (r > 1 && r < 7) v += 0.5; }
      v += rand() * 2.5; if (v < bv) { bv = v; best = t; }
    }
    return { a: 'discard', t: best };
  };
}
/** Always takes the shortest road to any complete hand, and learns too late that it lacks points. */
export function racerBot() {
  return q => {
    if (q.canWin) return { a: q.type === 'turn' ? 'zimo' : 'hu' };
    const p = q.g.players[q.seat];
    const best = (c, melds) => {
      let b = null; const v = new View(q.g, q.seat);
      for (let t = 0; t < 34; t++) if (c[t]) {
        c[t]--; const d = distance(c, p.j, melds.length); let acc = 0;
        if (!b || d <= b.d) { const n = c; for (let u = 0; u < 34; u++) if (v.rem[u] && n[u] < 4) { n[u]++; if (distance(n, p.j, melds.length) < d) acc += v.rem[u]; n[u]--; } }
        c[t]++;
        if (!b || d < b.d || d === b.d && acc > b.acc) b = { t, d, acc };
      }
      return b;
    };
    if (q.type === 'turn') return { a: 'discard', t: best(p.c, p.melds).t };
    const now = distance(p.c, p.j, p.melds.length);
    for (const [a, s] of [...(q.pong ? [['pong']] : []), ...q.chi.map(s => ['chi', s])]) {
      const [x, melds] = meldAfter(p.c, p.melds, a, q.t, s);
      if (best(x, melds).d < now) return { a, s };
    }
    return { a: 'pass' };
  };
}

export const BOTS = {
  acak: { name: 'Asal buang', level: 0, about: 'Buang acak, sering PONG/CHI', make: r => randomBot(r) },
  pemula: { name: 'Pemula', level: 1, about: 'PONG hampir semuanya, lupa hitung poin', make: r => beginnerBot(r) },
  pembalap: { name: 'Pembalap', level: 1, about: 'Mengejar susunan tercepat tanpa melihat poin', make: () => racerBot() },
  lumayan: { name: 'Lumayan', level: 2, about: 'Mengerti poin tapi sering salah pilih', make: r => smartBot(STYLES.seimbang, { noise: 0.8, rand: r }) },
  ...Object.fromEntries(Object.entries(STYLES).map(([k, s]) => [k, { name: s.name, level: 3, about: s.about, make: r => smartBot(s, { rand: r }) }])),
};
