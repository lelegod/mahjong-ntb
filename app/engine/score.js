import { RULES } from './rules.js';
// Best legal reading of a complete hand under Poin 108.
// h = { c: Uint8Array(34) natural closed tiles incl. the winning tile, j: jokers in the closed hand,
//       melds: [{k:'chi'|'pong'|'kang', t, concealed}], zimo, seat: 0-3, table: 0-3, flowers: [type] }

// One reading. gk: kind 0 run, 1 trio, 2 quad; gt: first tile; gj: jokers inside. The pair is separate.
function readPoints(h, gk, gt, gj, n, pt, pj, common, R, items) {
  let p = 0;
  const add = (name, v) => { p += v; if (items) items.push([name, v]); };
  let runs = 0, quads = 0, honors = 0, suits = 0, termOnly = true, dragons = 0, winds = 0;
  for (let i = 0; i < n; i++) {
    const t = gt[i];
    if (gk[i] === 0) { runs++; suits |= 1 << (t / 9 | 0); termOnly = false; }
    else {
      if (gk[i] === 2) quads++;
      if (t >= 27) { honors++; if (t >= 31) dragons++; else winds++; }
      else { suits |= 1 << (t / 9 | 0); if (t % 9 !== 0 && t % 9 !== 8) termOnly = false; }
    }
  }
  const pairHonor = pt >= 27;
  if (!pairHonor) { suits |= 1 << (pt / 9 | 0); if (pt % 9 !== 0 && pt % 9 !== 8) termOnly = false; }
  const anyHonor = honors > 0 || pairHonor, oneSuit = suits === 1 || suits === 2 || suits === 4, J = h.j;
  const big = (name, a, b) => { bigHand = true; add(name + (J ? ' (dengan joker)' : ' (tanpa joker)'), J ? a : b); };
  let bigHand = false;
  const allHonor = suits === 0, bigWinds = winds === 4, smallWinds = winds === 3 && pt >= 27 && pt < 31;
  if (quads === 4) big('Semua Kuartet', 40, 50);
  if (bigWinds) big('Empat Angin Besar', 30, 40);
  else if (smallWinds) big('Empat Angin Kecil', 25, 35);
  if (dragons === 3) big('Tiga Surat Besar', 20, 30);
  else if (dragons === 2 && pt >= 31) add('Tiga Surat Kecil', 3);
  if (allHonor) big('Semua Angin/Surat', 20, 30);
  else if (!anyHonor && termOnly) big('Semua Terminal', 20, 30);
  else if (termOnly) add('Campuran Terminal', 3);
  if (oneSuit) {
    if (!anyHonor) {
      if (common.gates) big('9 Pintu', 30, 40); else big('Seragam Lengkap', 15, 25);
    } else add('Setengah Seragam', 3);
  }
  if (runs === 4 && pt < 31 && pt !== 27 + h.seat && pt !== 27 + h.table) add('4 Deret Urut', 2);
  if (runs === 0 && quads < 4 && !allHonor && !bigWinds) add('4 Trio', 3);
  if (runs >= 3) for (let s = 0; s < 27; s += 9) {
    let m = 0;
    for (let i = 0; i < n; i++) if (gk[i] === 0) { const d = gt[i] - s; if (d === 0) m |= 1; else if (d === 3) m |= 2; else if (d === 6) m |= 4; }
    if (m === 7) { add('Urutan Lengkap', 3); break; }
  }
  if (!allHonor) for (let i = 0; i < n; i++) if (gk[i] && gt[i] >= 27) {
    const t = gt[i];
    if (t >= 31) { if (dragons < 3) add('Trio ' + ['merah', 'hijau', 'putih'][t - 31], t === 31 ? 2 : 1); }
    else {
      if (smallWinds || bigWinds) continue;
      if (t === 27 + h.table) add('Trio angin meja', 1);
      if (t === 27 + h.seat) add('Trio angin kursi', 1);
    }
  }
  if (pj < 2 && pt < 27 && (pt % 9 === 1 || pt % 9 === 7)) add('Pasangan ' + (pt % 9 + 1), 1);
  let special = false;
  if (pj === 2) { add('2 joker jadi pasangan', 10); special = true; }
  for (let i = 0; i < n; i++) if (gj[i] === 3) { add('3 joker jadi trio', 20); special = true; }
  if (J === 4) add('4 Joker', 10);
  else if (J) { if (!special) add(J + ' joker', J); }
  else if (!bigHand || R.noJokerOnBig) add('Tanpa joker', 2);
  if (!anyHonor && !h.flowers.length) add('Tanpa bunga, surat, dan angin', 2);
  if (items) for (const x of common.items) items.push(x);
  return p + common.p;
}

function isNineGates(h) {
  if (h.melds.length) return false;
  let miss = 0, seen = -1;
  for (let t = 0; t < 27; t++) if (h.c[t]) { const s = t / 9 | 0; if (seen >= 0 && s !== seen) return false; seen = s; }
  if (seen < 0) return false;
  for (let i = 0; i < 9; i++) miss += Math.max(0, (i === 0 || i === 8 ? 3 : 1) - h.c[seen * 9 + i]);
  return miss <= h.j;
}

function commonPoints(h, R, closed) {
  const items = [];
  if (closed && h.zimo) items.push(['Seluruhnya dari dinding', 3]);
  else { if (h.zimo) items.push(['ZI-MO', 1]); if (closed) items.push(['Tangan tertutup', 1]); }
  let red = 0, black = 0, ownRed = 0, ownBlack = 0;
  for (const f of h.flowers) { const own = (f - 34) % 4 === h.seat; if (f < 38) { red++; if (own) ownRed++; } else { black++; if (own) ownBlack++; } }
  if (red + black === 8) items.push(['8 Bunga Lengkap', 10]);
  else {
    if (red === 4) items.push(['4 bunga merah', 7]); else if (red) items.push([red + ' bunga merah', red]);
    if (black === 4) items.push(['4 bunga hitam', 3]);
    const own = (red < 4 ? ownRed : 0) + (black < 4 ? ownBlack : 0);
    if (own) items.push(['Bunga kursi sendiri', own]);
  }
  let p = 0; for (const x of items) p += x[1];
  return { items, p };
}

/** Points a hand already has before it is complete: flowers, jokers, dragon and wind trios. They only pay out with a win. */
export function pointsSoFar(h) {
  const { items } = commonPoints({ ...h, zimo: false }, RULES, false);
  for (let t = 27; t < 34; t++) if (h.c[t] >= 3 || h.melds.some(m => m.k !== 'chi' && m.t === t)) {
    if (t >= 31) items.push(['Trio ' + ['merah', 'hijau', 'putih'][t - 31], t === 31 ? 2 : 1]);
    if (t === 27 + h.table) items.push(['Trio angin meja', 1]);
    if (t === 27 + h.seat) items.push(['Trio angin kursi', 1]);
  }
  if (h.j) items.push([h.j + ' joker', h.j === 4 ? 10 : h.j]);
  return { items, points: items.reduce((a, x) => a + x[1], 0) };
}

const gk = [], gt = [], gj = [];
/** Returns null if the tiles do not form a winning hand, else { points, items }. items only when detail=true. */
export function score(h, R = RULES, detail = false) {
  const closed = h.melds.every(m => m.concealed), common = commonPoints(h, R, closed);
  common.gates = isNineGates(h); // checked once, before the search below takes tiles out of c
  let best = -1, bestItems = null;
  const c = h.c, nm = h.melds.length;
  const take = (p, items) => { if (p > best) { best = p; if (detail) bestItems = items(); } };
  const total = c.reduce((a, b) => a + b, 0) + h.j;
  if (total !== 14 - 3 * nm) return null;

  for (let i = 0; i < nm; i++) { const m = h.melds[i]; gk[i] = m.k === 'chi' ? 0 : m.k === 'pong' ? 1 : 2; gt[i] = m.t; gj[i] = 0; }
  const leaf = (pt, pj) => {
    const p = readPoints(h, gk, gt, gj, 4, pt, pj, common, R, null);
    if (p > best) { best = p; if (detail) { bestItems = []; readPoints(h, gk, gt, gj, 4, pt, pj, common, R, bestItems); } }
  };
  const rec = (n, i, j, pt, pj) => {
    while (i < 34 && !c[i]) i++;
    if (i === 34) { // only jokers left: fill whole groups with them
      const needSets = 4 - n, need = needSets * 3 + (pt < 0 ? 2 : 0);
      if (need !== j) return;
      if (needSets === 0) { if (pt >= 0) leaf(pt, pj); else for (let t = 0; t < 34; t++) leaf(t, 2); return; }
      if (needSets === 1 && pt >= 0) for (let t = 0; t < 34; t++) { gk[n] = 1; gt[n] = t; gj[n] = 3; leaf(pt, pj); }
      return;
    }
    if (pt < 0) for (let u = Math.min(2, c[i]); u >= 1; u--) if (2 - u <= j) { c[i] -= u; rec(n, i, j - 2 + u, i, 2 - u); c[i] += u; }
    if (n === 4) return;
    for (let u = Math.min(3, c[i]); u >= 1; u--) if (3 - u <= j) {
      c[i] -= u; gk[n] = 1; gt[n] = i; gj[n] = 3 - u; rec(n + 1, i, j - 3 + u, pt, pj); c[i] += u;
    }
    if (i < 27) {
      const r = i % 9;
      for (let s = Math.max(0, r - 2); s <= Math.min(6, r); s++) {
        const b = i - r + s; let need = 0, mask = 0;
        for (let q = 0; q < 3; q++) if (c[b + q]) { mask |= 1 << q; } else need++;
        if (need > j) continue;
        for (let q = 0; q < 3; q++) if (mask >> q & 1) c[b + q]--;
        gk[n] = 0; gt[n] = b; gj[n] = need; rec(n + 1, i, j - need, pt, pj);
        for (let q = 0; q < 3; q++) if (mask >> q & 1) c[b + q]++;
      }
    }
  };
  rec(nm, 0, h.j, -1, 0);

  if (nm === 0) {
    // seven pairs
    let odd = 0, suits = 0, hon = false, term = true;
    for (let t = 0; t < 34; t++) if (c[t]) {
      odd += c[t] & 1;
      if (t >= 27) hon = true; else { suits |= 1 << (t / 9 | 0); if (t % 9 && t % 9 !== 8) term = false; }
    }
    const J = h.j;
    if (odd <= J && (J - odd) % 2 === 0) {
      const it = [['7 Pasangan' + (J ? ' (dengan joker)' : ' (tanpa joker)'), J ? 10 : 20]];
      if (!suits) it.push(['Semua Angin/Surat', J ? 20 : 30]);
      else if (term && !hon) it.push(['Semua Terminal', J ? 20 : 30]);
      else if (term) it.push(['Campuran Terminal', 3]);
      if (suits === 1 || suits === 2 || suits === 4) it.push(hon ? ['Setengah Seragam', 3] : ['Seragam Lengkap', J ? 15 : 25]);
      if (J > odd) it.push(['2 joker jadi pasangan', 10]);
      if (J === 4) it.push(['4 Joker', 10]); else if (J && J === odd) it.push([J + ' joker', J]);
      if (!hon && !h.flowers.length) it.push(['Tanpa bunga, surat, dan angin', 2]);
      let p = common.p; for (const x of it) p += x[1];
      take(p, () => [...it, ...common.items]);
    }
    // thirteen orphans
    let kinds = 0, ok = true;
    for (let t = 0; t < 34 && ok; t++) if (c[t]) { if (t < 27 && t % 9 && t % 9 !== 8 || c[t] > 2) ok = false; else kinds++; }
    const extra = total - J - kinds;
    if (ok && extra <= 1) {
      const it = [['13 Pusaka' + (J ? ' (dengan joker)' : ' (tanpa joker)'), J ? 30 : 40]];
      if (J === 4) it.push(['4 Joker', 10]); else if (J) it.push([J + ' joker', J]); else if (R.noJokerOnBig) it.push(['Tanpa joker', 2]);
      take(it.reduce((a, x) => a + x[1], common.p), () => [...it, ...common.items]);
    }
  }
  // 4 jokers or 8 flowers win without a finished hand, on your own turn
  if (best < 0 && h.zimo && (h.j === 4 || h.flowers.length === 8)) take(common.p + (h.j === 4 ? 10 : 0), () => [...(h.j === 4 ? [['4 Joker', 10]] : []), ...common.items]);
  return best < 0 ? null : { points: best, items: bestItems };
}
