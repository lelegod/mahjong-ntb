// The same tile drawings as the study sheet (docs/study-sheet/build.py), as SVG strings.
const R = '#c8202f', G = '#14804a', B = '#1d3f8f', K = '#1c1c1c', CN = '一二三四伍六七八九';
const pip = (x, y, c, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="none" stroke="#fff" stroke-width="1.1"/>`;
const stick = (x, y, c) => `<rect x="${x - 2.3}" y="${y - 8.5}" width="4.6" height="17" rx="2.2" fill="${c}"/><path d="M${x - 2.3} ${y}h4.6" stroke="#fff"/>`;
const grid = (ys, xs, r) => ys.flatMap(([y, c]) => xs.map(x => [x, y, c, r]));
const P = [[[25, 42, R, 13]], [[25, 29, B, 8], [25, 55, G, 8]], [[14, 26, B, 7], [25, 42, R, 7], [36, 58, G, 7]],
  [[16, 29, B, 7.5], [34, 29, G, 7.5], [16, 55, G, 7.5], [34, 55, B, 7.5]], [[14, 27, B, 6.8], [36, 27, G, 6.8], [25, 42, R, 6.8], [14, 57, G, 6.8], [36, 57, B, 6.8]],
  grid([[26, G], [43, R], [59, R]], [17, 33], 6.5), [[12, 22, G, 5.6], [25, 27, G, 5.6], [38, 32, G, 5.6], ...grid([[47, R], [61, R]], [18, 32], 5.6)],
  grid([[22, B], [35, B], [48, B], [61, B]], [18, 32], 5.4), grid([[25, G], [42, R], [59, B]], [12, 25, 38], 5.5)];
const S = [[], [[25, 31, G], [25, 53, G]], [[25, 31, G], [16, 53, G], [34, 53, G]], [[16, 31, G], [34, 31, B], [16, 53, B], [34, 53, G]],
  [[14, 31, G], [36, 31, B], [25, 42, R], [14, 53, B], [36, 53, G]], grid([[31, G], [53, B]], [13, 25, 37]), [[25, 24, R], ...grid([[42, G], [59, B]], [13, 25, 37])],
  grid([[31, G], [53, B]], [10, 20, 30, 40]), [24, 42, 60].flatMap(y => [[13, y, G], [25, y, R], [37, y, B]])];
const BIRD = `<path d="M12 60C20 56 20 46 22 38C24 30 30 27 34 31C40 37 36 50 26 52L18 64Z" fill="${G}"/><circle cx="33" cy="26" r="6" fill="${R}"/><path d="M38 24l7 2l-7 3z" fill="#d99a1c"/><circle cx="34.5" cy="25" r="1.3" fill="#fff"/><path d="M27 51v13M31 49v15" stroke="${R}" stroke-width="1.8"/>`;
const T = (s, x, y, z, c, f = 'cj') => `<text x="${x}" y="${y}" font-size="${z}" fill="${c}" text-anchor="middle" class="${f}">${s}</text>`;
const H = [['東', K, 'Timur'], ['南', K, 'Selatan'], ['西', K, 'Barat'], ['北', K, 'Utara'], ['中', R, 'Merah'], ['發', G, 'Hijau']];
const memo = {};
/** t: tile type, or 'back'. joker: draw it as a joker (gold). 'red' / 'black' draw a flower joker. */
export function tile(t, joker = false) {
  const key = t + '/' + joker; if (memo[key]) return memo[key];
  if (t === 'back') return memo[key] = `<svg class="t" viewBox="0 0 50 72" aria-hidden="true"><rect x="1" y="3" width="48" height="68" rx="6" fill="#d9d2c0"/><rect x="1" y="1" width="48" height="64" rx="6" fill="#d9573f"/><path d="M25 14l12 19-12 19-12-19z" fill="none" stroke="#f3b9a6" stroke-width="2"/></svg>`;
  let b = '';
  if (t === 'red' || t === 'black') b = T(t === 'red' ? '春' : '梅', 25, 42, 28, t === 'red' ? R : K) + T('bunga', 25, 61, 11, '#7a5000', 'lt');
  else if (t >= 34) { const n = (t - 34) % 4, r = t < 38; b = T((r ? '春夏秋冬' : '梅蘭菊竹')[n], 25, 46, 30, r ? R : K) + T(n + 1, 42, 15, 12, r ? R : K, 'lt'); }
  else if (t === 33) b = `<rect x="11" y="12" width="28" height="37" rx="3" fill="none" stroke="${B}" stroke-width="3"/>` + T('Putih', 25, 63, 11, '#555', 'lt');
  else if (t >= 27) { const [c, k, n] = H[t - 27]; b = T(c, 25, 45, 34, k) + T(n, 25, 63, 11, '#555', 'lt'); }
  else {
    const n = t % 9, s = t / 9 | 0; b = T(n + 1, 42, 14, 13, '#555', 'lt');
    b += s === 0 ? T(CN[n], 21, 31, 24, K) + T('萬', 25, 61, 28, R) : s === 1 ? P[n].map(q => pip(...q)).join('') : n === 0 ? BIRD : S[n].map(q => stick(...q)).join('');
  }
  if (joker) b += T('★', 9, 15, 15, '#b87a00');
  return memo[key] = `<svg class="t" viewBox="0 0 50 72" aria-hidden="true"><rect x="1" y="3" width="48" height="68" rx="6" fill="${joker ? '#c98a00' : '#b9ad92'}"/><rect x="1" y="1" width="48" height="66.5" rx="6" fill="${joker ? '#fff0bd' : '#fffdf6'}" stroke="${joker ? '#c98a00' : '#c9c1ae'}"/>${b}</svg>`;
}
