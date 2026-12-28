// Tile types: 0-8 aksara (m), 9-17 koin (p), 18-26 bambu (s), 27-30 E S W N,
// 31-33 merah hijau putih (C F P), 34-37 red flowers 1-4, 38-41 black flowers 1-4.
export const HON = 'ESWNCFP';
export const NAMES = ['Timur', 'Selatan', 'Barat', 'Utara', 'Merah', 'Hijau', 'Putih'];
export const WINDS = ['Timur', 'Selatan', 'Barat', 'Utara'];
export const isFlower = t => t >= 34;
export const isHonor = t => t >= 27 && t < 34;
export const isTerminal = t => t < 27 && (t % 9 === 0 || t % 9 === 8);

export const code = t => t < 27 ? (t % 9 + 1) + 'mps'[t / 9 | 0] : t < 34 ? HON[t - 27] : (t < 38 ? 'fr' : 'fb') + ((t - 34) % 4 + 1);
export const label = t => t < 27 ? (t % 9 + 1) + ' ' + ['aksara', 'koin', 'bambu'][t / 9 | 0]
  : t < 34 ? NAMES[t - 27] : `bunga ${t < 38 ? 'merah' : 'hitam'} ${(t - 34) % 4 + 1}`;

/** "123m 55p EEE C" -> list of tile types */
export function parse(s) {
  const out = [];
  for (const g of s.trim().split(/\s+/)) {
    const m = /^(\d+)([mps])$/.exec(g);
    if (m) for (const d of m[1]) out.push('mps'.indexOf(m[2]) * 9 + +d - 1);
    else for (const c of g) {
      if (!HON.includes(c)) throw new Error('bad tile ' + g);
      out.push(27 + HON.indexOf(c));
    }
  }
  return out;
}
export const toCounts = list => { const c = new Uint8Array(34); for (const t of list) c[t]++; return c; };

/** Joker type for an indicator: one step up, wrapping. Flowers return 'red' or 'black'. */
export function jokerFrom(ind) {
  if (ind >= 34) return ind < 38 ? 'black' : 'red';
  if (ind < 27) return ind % 9 === 8 ? ind - 8 : ind + 1;
  if (ind < 31) return ind === 30 ? 27 : ind + 1;
  return ind === 33 ? 31 : ind + 1;
}
export const isJokerTile = (t, j) => j === 'red' ? t >= 34 && t < 38 : j === 'black' ? t >= 38 : t === j;

/** Small seeded generator, so every wall can be replayed exactly. */
export function rng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  for (let i = 0; i < 5; i++) next();
  return next;
}
export function newWall(rand) {
  const w = [];
  for (let t = 0; t < 34; t++) w.push(t, t, t, t);
  for (let t = 34; t < 42; t++) w.push(t);
  for (let i = w.length - 1; i > 0; i--) { const j = rand() * (i + 1) | 0; [w[i], w[j]] = [w[j], w[i]]; }
  return w;
}
