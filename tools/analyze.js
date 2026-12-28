// npm run analyze -- --rounds 400
// Puts every smart style in the same chair, on the same walls, against three kinds of table.
import { mkdirSync, writeFileSync } from 'node:fs';
import { args } from './args.js';
import { pool } from './pool.js';
import { merge, summary } from '../app/engine/sim.js';
import { STYLES, BOTS } from '../app/engine/bots.js';
import { RULES } from '../app/engine/rules.js';
const o = args({ rounds: 400, seed: 200001, out: 'results/latest' });
const TABLES = {
  lemah: { name: 'Meja lemah', bots: ['acak', 'pemula', 'pemula'] },
  campur: { name: 'Meja campur', bots: ['pemula', 'pembalap', 'seimbang'] },
  kuat: { name: 'Meja kuat', bots: ['cepat', 'seimbang', 'tertutup'] },
};
const styles = Object.keys(STYLES), jobs = [];
for (let r = 0; r < o.rounds; r++) for (const t in TABLES) for (const s of styles) {
  const hero = r % 4, keys = [...TABLES[t].bots]; keys.splice(hero, 0, s);
  jobs.push({ id: t + '/' + s, keys, seed: o.seed + r, hero, rules: o.rules });
}
const cell = {}, t0 = Date.now(); let n = 0;
await pool(jobs, r => {
  const c = cell[r.id] ||= { stats: {}, by: {}, games: {} };
  merge(c.stats, { hero: r.stats.hero }); c.by[r.seed] = r.stats.hero.score; c.games[r.seed] = r.games;
  if (++n % 1000 === 0) console.error(`${n}/${jobs.length} rounds, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
});
const ci = xs => { const m = xs.reduce((a, b) => a + b, 0) / xs.length; return [m, 1.96 * Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1) / xs.length)]; };
const data = { rounds: o.rounds, seed: o.seed, rules: { ...RULES, ...o.rules }, tables: {}, starts: {} };
for (const t in TABLES) {
  data.tables[t] = { name: TABLES[t].name, bots: TABLES[t].bots, styles: styles.map(s => {
    const c = cell[t + '/' + s], b = cell[t + '/seimbang'].by, m = summary(c.stats.hero);
    const [diff, diffCi] = ci(Object.keys(c.by).map(k => c.by[k] - b[k]));
    const w = c.stats.hero.wins;
    return { key: s, name: STYLES[s].name, ...m, diff, diffCi, hands: Object.entries(c.stats.hero.hands).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([h, k]) => [h, k / w]) };
  }).sort((a, b) => b.score - a.score) };
}
// what a starting hand is worth, and whether forcing a plan on it pays (same walls, mixed + strong tables)
const groups = {
  joker: ['Jumlah joker awal', g => Math.min(3, g.j), x => x + (x === 3 ? '+' : '')],
  suit: ['Ubin terbanyak dalam satu motif', g => Math.min(10, Math.max(5, g.suit)), x => x === 5 ? '≤5' : x === 10 ? '10+' : '' + x],
  pairs: ['Jumlah pasangan awal', g => Math.min(5, g.pairs), x => x + (x === 5 ? '+' : '')],
};
for (const [k, [name, of, lab]] of Object.entries(groups)) {
  const b = {};
  for (const t of ['campur', 'kuat']) for (const seed in cell[t + '/seimbang'].games) cell[t + '/seimbang'].games[seed].forEach((g, i) => {
    const x = b[of(g)] ||= { d: [], w: 0, alt: {} }; x.d.push(g.d); x.w += g.w;
    for (const s of ['seragam', 'pasangan', 'besar', 'cepat']) (x.alt[s] ||= []).push(cell[t + '/' + s].games[seed][i].d - g.d);
  });
  data.starts[k] = { name, rows: Object.keys(b).map(Number).sort((a, z) => a - z).map(x => {
    const [avg, c] = ci(b[x].d);
    return { label: lab(x), games: b[x].d.length, avg, ci: c, win: b[x].w / b[x].d.length, alt: Object.fromEntries(Object.entries(b[x].alt).map(([s, v]) => [s, ci(v)])) };
  }) };
}
mkdirSync('results', { recursive: true });
writeFileSync(o.out + '.json', JSON.stringify(data));
const f = (x, d = 0) => x.toFixed(d), pc = x => f(100 * x) + '%';
let md = `# Playstyle results\n\nMade by \`npm run analyze -- --rounds ${o.rounds} --seed ${o.seed}\`: ${jobs.length} rounds (${jobs.length * 8} games).\nMinimum ${data.rules.minPoints} points. Every style sat in the same seats on the same walls. ± is a 95% interval; "vs Seimbang" compares on identical walls.\n`;
for (const t of Object.values(data.tables)) {
  md += `\n## ${t.name}: ${t.bots.map(b => BOTS[b].name).join(', ')}\n\n| Style | Score / round | vs Seimbang | 1st place | Wins / game | Points / win | Fed a win | Open hand | Win turn |\n|---|---|---|---|---|---|---|---|---|\n`;
  for (const s of t.styles) md += `| ${s.name} | ${f(s.score)} ±${f(s.ci)} | ${s.key === 'seimbang' ? '-' : (s.diff > 0 ? '+' : '') + f(s.diff) + ' ±' + f(s.diffCi)} | ${pc(s.first)} | ${pc(s.win)} | ${f(s.points, 1)} | ${pc(s.fed)} | ${pc(s.opened)} | ${f(s.turn, 1)} |\n`;
}
for (const g of Object.values(data.starts)) {
  md += `\n## ${g.name}\n\nAverage score per game playing Seimbang, and what changes if you force another style from the same hand.\n\n| Start | Games | Win | Score / game | Seragam | Pasangan | Tangan besar | Cepat |\n|---|---|---|---|---|---|---|---|\n`;
  for (const r of g.rows) md += `| ${r.label} | ${r.games} | ${pc(r.win)} | ${f(r.avg, 1)} ±${f(r.ci, 1)} | ${['seragam', 'pasangan', 'besar', 'cepat'].map(s => `${r.alt[s][0] > 0 ? '+' : ''}${f(r.alt[s][0], 1)} ±${f(r.alt[s][1], 1)}`).join(' | ')} |\n`;
}
writeFileSync(o.out + '.md', md);
console.log(md, `\n${((Date.now() - t0) / 1000).toFixed(0)}s`);
