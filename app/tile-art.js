// The tiles. Suits, winds and dragons use the common riichi-mahjong-tiles faces (faces.webp, see docs/licenses/TILES.md);
// the bodies, the white dragon's frame and the flowers are drawn here. Every face is one <symbol>, so a full table stays light.
import { GLYPH } from './glyphs.js';
const R = '#c3202b', G = '#0f7a45', B = '#1c2f94', K = '#17181c';
const ch = (c, x, y, size, color, bold = 22) => { const [cx, cy, d] = GLYPH[c], s = size / 1000; return `<path transform="translate(${x} ${y}) scale(${s} ${-s}) translate(${-cx} ${-cy})" d="${d}" fill="${color}" stroke="${color}" stroke-width="${bold}" stroke-linejoin="round"/>`; };
const ring = (n, r, f) => Array.from({ length: n }, (_, i) => f(+(r * Math.sin(2 * Math.PI * i / n)).toFixed(2), +(-r * Math.cos(2 * Math.PI * i / n)).toFixed(2), 360 * i / n)).join('');

// flowers: red characters are the seasons, black ones the plants
const petals = (x, y, r, c, mid, n = 5) => `<g transform="translate(${x} ${y})">${ring(n, r * .62, (a, b) => `<circle cx="${a}" cy="${b}" r="${r * .5}" fill="${c}"/>`)}<circle r="${r * .34}" fill="${mid}"/></g>`;
const rays = (x, y, r, c, mid, n = 14) => `<g transform="translate(${x} ${y})">${ring(n, r * .6, (a, b, t) => `<ellipse rx="${r * .15}" ry="${r * .42}" transform="translate(${a} ${b}) rotate(${t})" fill="${c}"/>`)}<circle r="${r * .3}" fill="${mid}"/></g>`;
const line = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const leaf = (x, y, l, t, c) => `<path transform="translate(${x} ${y}) rotate(${t})" d="M0 0C${l * .3} ${-l * .24} ${l * .7} ${-l * .2} ${l} 0 ${l * .7} ${l * .2} ${l * .3} ${l * .24} 0 0z" fill="${c}"/>`;
const WOOD = '#6d4423';
const FLOWER = [
  line('M6 60C16 54 20 46 27 40 33 35 38 32 44 24M27 40c-6-3-9-7-10-12', WOOD, 2.6) + petals(17, 29, 6.5, '#f08aa8', '#fff3b8') + petals(42, 23, 6.5, '#f08aa8', '#fff3b8') + petals(31, 38, 7.5, '#ee7597', '#fff3b8') + petals(18, 50, 6.5, '#f6abc0', '#fff3b8') + leaf(35, 50, 10, 20, '#5aa646') + leaf(30, 54, 9, 60, '#5aa646'),
  line('M27 62C28 52 27 44 28 36', G, 2.4) + `<ellipse cx="17" cy="55" rx="12" ry="5" fill="#3f9b5a"/><ellipse cx="38" cy="58" rx="9" ry="4" fill="#2c8049"/>` + `<g transform="translate(29 34)"><path d="M0 8C-14 6-16-4-15-8-8-7-3-2 0 8zM0 8C14 6 16-4 15-8 8-7 3-2 0 8z" fill="#f08aa8"/><path d="M0 9C-9 3-9-8-6-14-1-9 1-2 0 9zM0 9C9 3 9-8 6-14 1-9-1-2 0 9z" fill="#e9668d"/><path d="M0 9C-5 2-4-9 0-16 4-9 5 2 0 9z" fill="#f7b3c6"/></g>`,
  line('M8 62C16 52 22 46 32 40M22 49c0-8-3-12-8-16M32 40c2-5 6-8 11-11', WOOD, 2.4) + [[14, 31, 9], [43, 27, 8.5], [32, 38, 10], [20, 48, 8], [40, 50, 8.5]].map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${i * 25})">${ring(5, r * .45, (a, b, t) => `<path transform="translate(${a} ${b}) rotate(${t})" d="M0 ${-r * .62}L${r * .3} ${r * .3}H${-r * .3}z" fill="${i % 2 ? '#e8892b' : '#d2442c'}"/>`)}<circle r="${r * .34}" fill="${i % 2 ? '#e8892b' : '#d2442c'}"/></g>`).join(''),
  line('M27 62V44', WOOD, 3) + `<path d="M27 18l11 15H16zM27 28l14 17H13zM27 40l16 17H11z" fill="#2c7a57"/><path d="M27 18l6 8c-4 2-8 2-12 0zM22 34l5-6 6 6c-4 2-7 2-11 0zM19 48l8-8 8 8c-5 2-11 2-16 0z" fill="#fff"/>` + [[9, 34], [44, 26], [44, 44], [8, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.700" fill="#7fb6d6"/>`).join(''),
  line('M7 61C13 53 16 48 24 43 30 39 32 32 43 28M24 43c7 1 11 5 16 12', '#4c2f1b', 2.8) + petals(20, 34, 6.5, '#d42b45', '#ffd86b') + petals(42, 27, 7, '#d42b45', '#ffd86b') + petals(30, 42, 6, '#d42b45', '#ffd86b') + petals(40, 53, 7, '#d42b45', '#ffd86b') + `<circle cx="14" cy="49" r="2.400" fill="#d42b45"/><circle cx="33" cy="30" r="2.200" fill="#d42b45"/>`,
  line('M25 62C22 50 16 42 7 38M25 62C24 50 22 38 20 30M25 62C28 50 36 44 44 42M25 62c1-9 5-18 9-24', '#2f8f4e', 2.8) + [[33, 28], [41, 37], [22, 41]].map(([x, y]) => `<g transform="translate(${x} ${y})">${ring(5, 4, (a, b, t) => `<ellipse rx="2" ry="4.200" transform="translate(${a} ${b}) rotate(${t})" fill="#9a5bc4"/>`)}<circle r="1.900" fill="#ffd86b"/></g>`).join(''),
  line('M29 62C29 52 28 46 29 38M19 62c0-6 0-9-3-13', '#2f8f4e', 2.4) + leaf(29, 54, 13, -25, '#3f9b5a') + leaf(28, 57, 12, 205, '#3f9b5a') + rays(31, 33, 13, '#f0b323', '#c97a12', 16) + rays(14, 47, 8, '#f6cb55', '#c97a12', 12),
  [[17, 0], [27, 1], [37, 0]].map(([x, k]) => `<path d="M${x} 62V${k ? 22 : 30}" stroke="#2f8f4e" stroke-width="3.600"/><path d="M${x - 2.6} ${k ? 34 : 41}h5.200M${x - 2.6} ${k ? 48 : 53}h5.200" stroke="#145a30" stroke-width="1.500"/>`).join('') + leaf(27, 24, 15, -28, '#3f9b5a') + leaf(27, 25, 13, 20, '#2c8049') + leaf(17, 32, 12, 200, '#3f9b5a') + leaf(17, 34, 11, 160, '#2c8049') + leaf(37, 42, 11, 30, '#3f9b5a') + leaf(17, 46, 10, 215, '#3f9b5a'),
];
function face(t) {
  if (t >= 34) { const i = t - 34, red = i < 4; return `<rect x="4" y="4" width="42" height="58" rx="4" fill="${red ? '#e2f1f8' : '#e9f4dd'}"/>${FLOWER[i]}${ch('春夏秋冬梅蘭菊竹'[i], 13, 14, 19, red ? R : K, 30)}`; }
  if (t === 33) return `<g fill="none" stroke="${B}"><rect x="8" y="8" width="34" height="50" rx="1" stroke-width="2.800"/><rect x="13" y="13" width="24" height="40" stroke-width="1.300"/><path d="M8 20h5M37 20h5M8 46h5M37 46h5M18 8v5M32 8v5M18 53v5M32 53v5" stroke-width="1.300"/></g>`;
  return `<svg x="4" y="4.600" width="42" height="56" viewBox="${t % 9 * 216} ${(t / 9 | 0) * 288} 216 288"><image href="faces.webp" width="1944" height="1152"/></svg>`;
}
// A tile seen slightly from the front: the face, then the ivory side, then the coloured base. SIDE draws those two lower layers.
const SIDE = (base, ivory) => `<rect x="1" y="15" width="48" height="66" rx="7" fill="url(#${base})"/><path d="M4 79.300h42" stroke="#000" stroke-opacity=".35" stroke-width="1.600" stroke-linecap="round"/><rect x="1" y="8" width="48" height="64.500" rx="7" fill="url(#${ivory})"/><path d="M2 68.500c1 3 3 4 6 4h34c3 0 5-1 6-4" stroke="#5e5338" stroke-opacity=".55" stroke-width="1" fill="none"/>`;
const body = joker => `${SIDE(joker ? 'sg' : 'sb', joker ? 'si' : 'sw')}<rect x="1" y="1" width="48" height="63.500" rx="7" fill="url(#${joker ? 'tg' : 'tw'})"/><rect x="1.800" y="1.800" width="46.400" height="61.900" rx="6.300" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.400"/><path d="M2 58c.5 4 3 6 6 6h34c3 0 5.500-2 6-6" stroke="${joker ? '#a87a1c' : '#b3a784'}" stroke-width="1" fill="none"/>`;
const VEIN = '<path d="M6 24c12-8 18 6 36-6M8 46c10-8 20 8 34-4M14 60c8-6 14 0 26-6" stroke="#8fb8a3" stroke-opacity=".22" stroke-width="2" fill="none"/>';
const STAR = '<path d="M41 2.500l2.200 4.700 5.100.6-3.800 3.500 1 5.100-4.500-2.600-4.500 2.600 1-5.100-3.800-3.500 5.100-.6z" fill="#c97a00" stroke="#fff6d8" stroke-width="1.300" stroke-linejoin="round"/>';
const symbol = (id, s) => `<symbol id="${id}" viewBox="0 0 50 82">${s}</symbol>`;
function sprite() {
  let s = `<defs><linearGradient id="tw" x2=".3" y2="1"><stop stop-color="#fffef9"/><stop offset="1" stop-color="#f7f1e0"/></linearGradient><linearGradient id="tg" x2=".3" y2="1"><stop stop-color="#fff3c4"/><stop offset="1" stop-color="#ffe08a"/></linearGradient><linearGradient id="tb" x2=".4" y2="1"><stop stop-color="#3b6b56"/><stop offset=".5" stop-color="#234c3b"/><stop offset="1" stop-color="#173528"/></linearGradient><linearGradient id="sw" x2="0" y2="1"><stop offset=".86" stop-color="#efe6cf"/><stop offset="1" stop-color="#b9ab86"/></linearGradient><linearGradient id="si" x2="0" y2="1"><stop offset=".86" stop-color="#f3cf6d"/><stop offset="1" stop-color="#b98a28"/></linearGradient><linearGradient id="sb" x2="0" y2="1"><stop offset=".86" stop-color="#2f9468"/><stop offset="1" stop-color="#0f4430"/></linearGradient><linearGradient id="sg" x2="0" y2="1"><stop offset=".86" stop-color="#cf8420"/><stop offset="1" stop-color="#7a4300"/></linearGradient></defs>`;
  for (let t = 0; t < 42; t++) { const f = face(t); s += symbol('t' + t, body(false) + f) + symbol('j' + t, body(true) + f + STAR); }
  s += symbol('tback', `${SIDE('sw', 'sb')}<rect x="1" y="1" width="48" height="63.500" rx="7" fill="url(#tb)"/>${VEIN}`);
  s += symbol('tup', `<rect x="1" y="1" width="48" height="30" rx="5" fill="#f4eddb"/><rect x="1" y="9" width="48" height="24" rx="4" fill="#3f8a68"/><rect x="1" y="17" width="48" height="64" rx="5" fill="url(#tb)"/>${VEIN}<path d="M4 18h42" stroke="#7ea893" stroke-width="1.500"/>`);
  const el = document.createElement('div'); el.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${s}</svg>`;
  document.body.prepend(el.firstChild);
}
sprite();
/** t: tile type, or 'back'. joker: draw it as a joker (gold). 'red' / 'black' stand for a flower joker. */
export const tile = (t, joker = false) => `<svg class="t" viewBox="0 0 50 82" aria-hidden="true"><use href="#${joker ? 'j' : 't'}${t === 'red' ? 34 : t === 'black' ? 38 : t}"/></svg>`;
/** The far player's tiles, seen from behind. */
export const standing = n => '<svg class="t" viewBox="0 0 50 82" aria-hidden="true"><use href="#tup"/></svg>'.repeat(n);
const lean = (n, side, w, pitch, slant, block) => { // a row running towards the viewer, leaning with the table's edge
  const W = w + slant * n + 2;
  return Array.from({ length: n }, (_, i) => block(side === 'l' ? W - w - 1 - i * slant : 1 + i * slant, i * pitch + 1)).join('');
};
/** A side player's standing tiles, the same size as the far player's: ivory faces towards the middle of the table, green backs outwards. */
export function sideHand(n, side) {
  const l = side === 'l', P = 14.5, H = P * n + 31, W = 17 + .95 * n, a = l ? 0 : 9, b = l ? 6 : 0; // a: green part, b: ivory part
  return `<svg class="hold ${side}" viewBox="0 0 ${W} ${H}" style="--w:${W};--n:${H}" aria-hidden="true">${lean(n, side, 15, P, .95, (x, y) => `<rect x="${x}" y="${y}" width="15" height="43" rx="2" fill="#0c1c15"/><rect x="${x + a}" y="${y + P}" width="6" height="28" fill="#1d4333"/><rect x="${x + b}" y="${y + P}" width="9" height="28" fill="#cfc6ad"/><rect x="${x + a}" y="${y}" width="6" height="${P - .9}" fill="#3f8a68"/><rect x="${x + b}" y="${y}" width="9" height="${P - .9}" fill="#f4eddb"/><path d="M${x + .5} ${y + .6}h14" stroke="#fff" stroke-opacity=".6" stroke-width="1"/>`)}</svg>`;
}
/** What is left of the wall on one side: stacks of two, face down. */
export function wall(n, side) {
  const H = 11 * n + 16, W = 24 + .7 * n;
  return n ? `<svg class="hold wall ${side}" viewBox="0 0 ${W} ${H}" style="--w:${W};--n:${H}" aria-hidden="true">${lean(n, side, 22, 11, .7, (x, y) => `<rect x="${x}" y="${y}" width="22" height="25" rx="1.500" fill="#0c1c15"/><rect x="${x}" y="${y + 18}" width="22" height="6" fill="#d8cfb8"/><rect x="${x}" y="${y + 14}" width="22" height="4" fill="#1d4333"/><rect x="${x}" y="${y + 10}" width="22" height="4" fill="#e6dec9"/><rect x="${x}" y="${y}" width="22" height="10" rx="1" fill="#2f5a46"/><path d="M${x + 1} ${y + .8}h20" stroke="#6d9682" stroke-width=".9"/>`)}</svg>` : '';
}
