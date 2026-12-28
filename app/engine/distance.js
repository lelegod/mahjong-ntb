// How many tiles are missing from a target shape. Per-suit costs are computed once and cached.
// A cost row has 10 cells: [sets*2 + pair] = tiles missing to build that many sets (and a pair) from this suit.
export const G = 0, T = 1, R = 2, NONE = 3; // runs+trios, trios only, runs only, suit not allowed
const INF = 99, SIZE = 1953125; // 5^9
const cache = [null, null, null], honorCache = [null, null, null];
const P5 = [1, 5, 25, 125, 625, 3125, 15625, 78125, 390625];
const ROWS = 10;
const noneRow = new Uint8Array(ROWS).fill(INF); noneRow[0] = 0;

function compute(c, len, mode, out, off) {
  // state: a runs started one back, b runs started two back, k sets, p pair
  let cur = new Uint8Array(90).fill(INF), nxt = new Uint8Array(90);
  cur[0] = 0;
  for (let i = 0; i < len; i++) {
    nxt.fill(INF);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let k = 0; k < 5; k++) for (let p = 0; p < 2; p++) {
      const v = cur[((a * 3 + b) * 5 + k) * 2 + p];
      if (v === INF) continue;
      const maxN = mode === T || len === 7 || i > 6 ? 0 : 2, maxT = mode === R ? 0 : 1;
      for (let n = 0; n <= maxN && k + n < 5; n++) for (let t = 0; t <= maxT && k + n + t < 5; t++) for (let q = 0; q <= 1 - p; q++) {
        const need = a + b + n + 3 * t + 2 * q;
        const w = v + Math.max(0, need - c[i]);
        const s = ((n * 3 + a) * 5 + k + n + t) * 2 + p + q;
        if (w < nxt[s]) nxt[s] = w;
      }
    }
    [cur, nxt] = [nxt, cur];
  }
  for (let s = 0; s < ROWS; s++) out[off + s] = cur[s];
}

// Suit rows live in lazily filled chunks of 625*ROWS so a phone never allocates the whole table.
const tmp = new Uint8Array(9);
function chunkRow(store, chunks, h, len, mode) {
  const ci = h / 625 | 0, li = h % 625;
  let ch = store[ci];
  if (!ch) ch = store[ci] = new Uint8Array(625 * ROWS).fill(255);
  const off = li * ROWS;
  if (ch[off] === 255) {
    let x = h; for (let i = 0; i < len; i++) { tmp[i] = x % 5; x = x / 5 | 0; }
    compute(tmp, len, mode, ch, off);
  }
  return ch.subarray(off, off + ROWS);
}
export const hashOf = (c, g) => { let h = 0; const b = g * 9, n = g === 3 ? 7 : 9; for (let i = 0; i < n; i++) h += c[b + i] * P5[i]; return h; };
export function rowFor(h, g, mode) {
  if (mode === NONE) return noneRow;
  if (g === 3) {
    if (mode === R) return noneRow;
    honorCache[mode] ||= new Array(125);
    return chunkRow(honorCache[mode], 125, h, 7, mode);
  }
  cache[mode] ||= new Array(SIZE / 625);
  return chunkRow(cache[mode], 0, h, 9, mode);
}
export function conv(a, b, out) {
  out.fill(INF);
  for (let i = 0; i < 5; i++) for (let j = 0; i + j < 5; j++) {
    const x = a[i * 2], y = a[i * 2 + 1], u = b[j * 2], v = b[j * 2 + 1], o = (i + j) * 2;
    if (x + u < out[o]) out[o] = x + u;
    if (x + v < out[o + 1]) out[o + 1] = x + v;
    if (y + u < out[o + 1]) out[o + 1] = y + u;
  }
  return out;
}
/** min cost of a+b reaching exactly k sets and p pairs */
export function finish(a, b, k, p) {
  let m = INF;
  for (let i = 0; i <= k; i++) {
    const j = (k - i) * 2, x = a[i * 2] + b[j + p];
    if (x < m) m = x;
    if (p) { const y = a[i * 2 + 1] + b[j]; if (y < m) m = y; }
  }
  return m;
}
const t1 = new Uint8Array(10), t2 = new Uint8Array(10);
/** tiles missing for k sets + p pairs with one mode per group [m,p,s,honors] (jokers not subtracted) */
export function missing(hs, modes, k, p) {
  conv(rowFor(hs[0], 0, modes[0]), rowFor(hs[1], 1, modes[1]), t1);
  conv(rowFor(hs[2], 2, modes[2]), rowFor(hs[3], 3, modes[3]), t2);
  return finish(t1, t2, k, p);
}
export function pairsMissing(c) {
  let pairs = 0, single = 0;
  for (let t = 0; t < 34; t++) { pairs += c[t] >> 1; single += c[t] & 1; }
  if (pairs >= 7) return 0;
  return 7 - pairs + Math.max(0, 7 - pairs - single);
}
export function orphansMissing(c) {
  let kinds = 0, pair = 0;
  for (let t = 0; t < 34; t++) if ((t >= 27 || t % 9 === 0 || t % 9 === 8) && c[t]) { kinds++; if (c[t] > 1) pair = 1; }
  return 14 - kinds - pair;
}
const MODES_ANY = [G, G, G, G];
/** 0 = complete. For a hand waiting to win, 1. */
export function distance(c, j, melds) {
  const hs = [hashOf(c, 0), hashOf(c, 1), hashOf(c, 2), hashOf(c, 3)];
  let d = missing(hs, MODES_ANY, 4 - melds, 1);
  if (!melds) d = Math.min(d, pairsMissing(c), orphansMissing(c));
  return Math.max(0, d - j);
}
