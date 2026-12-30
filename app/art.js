// Player portraits and icons, drawn in code so nothing has to be downloaded.
const LOOK = { // skin, hair colour, hair style, shirt, extra
  you: ['#e0a878', '#2a1a14', 'short', '#ff7a59', ''], acak: ['#f0c39a', '#b5522b', 'spiky', '#f2c14e', 'open'], pemula: ['#d99a6c', '#2b1d18', 'cap', '#6fb7e9', 'smile'],
  pembalap: ['#c98757', '#1d1413', 'band', '#e4574c', 'grin'], lumayan: ['#eab98d', '#4a2c20', 'bob', '#8fd0a5', 'smile'], seimbang: ['#d39364', '#d8d3cb', 'bun', '#6a4c93', 'calm'],
  cepat: ['#e3ac7f', '#171313', 'quiff', '#2fa39a', 'grin'], besar: ['#b97848', '#171313', 'bald', '#a83246', 'beard'], seragam: ['#efc6a0', '#35211b', 'long', '#1d6fb8', 'calm'],
  pasangan: ['#d99f73', '#6b3a22', 'twin', '#e98bab', 'smile'], tertutup: ['#cf9264', '#22304a', 'hijab', '#22304a', 'calm'], bertahan: ['#c68a5c', '#8d8882', 'short', '#4e6b4a', 'glasses'],
  adaptif: ['#e6b288', '#26201f', 'bob', '#d9822b', 'glasses'], hidden: ['#5b7d80', '#3d5c60', 'hood', '#3d5c60', 'none'],
};
const HAIR = {
  short: h => `<path d="M27 47C24 25 38 19 50 19s27 7 23 28c-3-9-7-13-12-14-8 3-18 3-24 0-5 2-8 6-10 14z" fill="${h}"/>`,
  spiky: h => `<path d="M26 47l-3-15 8 3 1-15 10 8 7-13 8 13 10-8 0 15 9-2-4 14c-4-9-8-12-14-12H42c-8 0-12 4-16 12z" fill="${h}"/>`,
  cap: () => `<path d="M26 39c0-14 11-21 24-21s24 7 24 21z" fill="#3f86c4"/><path d="M50 36h34c1 5-4 6-9 5H50z" fill="#2c6496"/>`,
  band: h => `<path d="M27 45C24 25 38 18 50 18s27 7 23 27l-5-9H32z" fill="${h}"/><path d="M27 34h46v7H27z" fill="#fff"/><path d="M27 36.500h46v2H27z" fill="#e4574c"/>`,
  bob: h => `<path d="M23 60C19 30 33 18 50 18s31 12 27 42l-8 3V44c-8 0-16-4-20-10-3 6-9 9-17 10v19z" fill="${h}"/>`,
  bun: h => `<circle cx="50" cy="15" r="9" fill="${h}"/><path d="M26 47C24 28 36 20 50 20s26 8 24 27c-5-12-13-16-24-16s-19 4-24 16z" fill="${h}"/>`,
  quiff: h => `<path d="M27 45c-1-13 3-20 12-22 9-9 26-7 31 1 5 5 5 13 3 21-2-6-4-9-8-10-12 1-22-2-30-1-4 1-6 5-8 11z" fill="${h}"/>`,
  bald: () => `<path d="M37 25c5-4 11-4 15-3" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35" fill="none"/>`,
  long: h => `<path d="M22 78C17 32 32 18 50 18s33 14 28 60H67V44c-7-1-14-5-18-11-4 6-10 10-16 11v34z" fill="${h}"/>`,
  twin: h => `<circle cx="22" cy="48" r="9" fill="${h}"/><circle cx="78" cy="48" r="9" fill="${h}"/><path d="M26 47C24 27 37 19 50 19s26 8 24 28c-4-10-12-14-24-16-12 2-20 6-24 16z" fill="${h}"/>`,
  hijab: h => `<path fill-rule="evenodd" d="M50 14c-20 0-29 14-29 34 0 16 1 28-3 40h64c-4-12-3-24-3-40 0-20-9-34-29-34zm0 15c12 0 19 8 19 20s-7 23-19 23-19-11-19-23 7-20 19-20z" fill="${h}"/>`,
  hood: h => `<path d="M50 14c-20 0-29 14-29 36 0 14-2 26-6 38h70c-4-12-6-24-6-38 0-22-9-36-29-36z" fill="${h}"/>`,
};
export function face(key) {
  const [s, h, style, shirt, x] = LOOK[key] || LOOK.hidden;
  if (key === 'hidden') return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#1c5a60"/>${HAIR.hood('#0f3f45')}<text x="50" y="66" text-anchor="middle" font-size="42" font-weight="800" fill="#f2c14e">?</text></svg>`;
  const mouth = { open: '<ellipse cx="50" cy="64" rx="6" ry="5" fill="#7c2b22"/>', smile: '<path d="M42 62c4 5 12 5 16 0" stroke="#7c3b28" stroke-width="2.6" fill="none" stroke-linecap="round"/>', grin: '<path d="M41 60h18c-1 7-5 9-9 9s-8-2-9-9z" fill="#fff" stroke="#7c3b28" stroke-width="1.5"/>' }[x] || '<path d="M44 64h12" stroke="#7c3b28" stroke-width="2.6" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#1c6a70"/><path d="M12 104c2-18 17-24 38-24s36 6 38 24z" fill="${shirt}"/><path d="M41 68h18v14c-5 6-13 6-18 0z" fill="${s}"/><path d="M41 74c6 5 12 5 18 0v-4H41z" opacity=".18"/>
  <ellipse cx="50" cy="49" rx="23" ry="26" fill="${s}"/>${style === 'hijab' ? '' : `<circle cx="27" cy="51" r="4.5" fill="${s}"/><circle cx="73" cy="51" r="4.5" fill="${s}"/>`}
  ${x === 'beard' ? '<path d="M28 54c1 17 10 25 22 25s21-8 22-25c-5 5-8 4-11 3-6-3-16-3-22 0-3 1-6 2-11-3z" fill="#171313"/>' : ''}${mouth}
  <circle cx="41" cy="50" r="2.9" fill="#221614"/><circle cx="59" cy="50" r="2.9" fill="#221614"/><path d="M36 43c3-2 6-2 9 0M55 43c3-2 6-2 9 0" stroke="#221614" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  ${HAIR[style](h)}${x === 'glasses' ? '<g fill="#ffffff2b" stroke="#231a18" stroke-width="2"><circle cx="41" cy="50" r="7.5"/><circle cx="59" cy="50" r="7.5"/><path d="M48.5 50h3"/></g>' : ''}</svg>`;
}
const I = (d, fill) => `<svg class="ic" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icon = {
  flower: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><g fill="#ff9fb8"><circle cx="12" cy="6" r="4.4"/><circle cx="17.700" cy="10.200" r="4.4"/><circle cx="15.500" cy="17" r="4.4"/><circle cx="8.500" cy="17" r="4.4"/><circle cx="6.300" cy="10.200" r="4.4"/></g><circle cx="12" cy="12" r="3.2" fill="#ffc94d"/></svg>`,
  play: I('<path d="M7 4.500v15l12.5-7.500z"/>', true), chart: I('<path d="M5 20v-7M12 20V4M19 20v-11"/>'), trophy: I('<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 4 2 5 4 5M16 6h4c0 4-2 5-4 5M12 14v4M8 20h8"/>'),
  book: I('<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>'), pause: I('<path d="M8 5v14M16 5v14"/>'), bulb: I('<path d="M9 18h6M10 21h4M8.5 15c-2-1.5-3-3.3-3-5.500a6.5 6.5 0 0 1 13 0c0 2.2-1 4-3 5.500z"/>'),
  sort: I('<path d="M4 7h16M4 12h11M4 17h6"/>'), clock: I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'), check: I('<path d="M5 13l4.5 4.500L19 7"/>'), arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
};
