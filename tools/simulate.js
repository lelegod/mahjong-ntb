// npm run sim -- --players seimbang,cepat,pemula,acak --rounds 400
import { args } from './args.js';
import { pool } from './pool.js';
import { merge, summary } from '../app/engine/sim.js';
import { BOTS } from '../app/engine/bots.js';
const o = args({ players: 'seimbang,cepat,pembalap,pemula', rounds: 400, seed: 1 });
const keys = o.players.split(',');
if (keys.length !== 4 || keys.some(k => !BOTS[k])) { console.error('Give four players from: ' + Object.keys(BOTS).join(', ')); process.exit(1); }
const jobs = Array.from({ length: o.rounds }, (_, r) => ({ id: r, keys: [0, 1, 2, 3].map(s => keys[(s + r) % 4]), seed: o.seed + (r >> 2), rules: o.rules }));
const stats = {}, t = Date.now();
await pool(jobs, r => merge(stats, r.stats));
const pc = x => (100 * x).toFixed(1) + '%';
console.table(Object.fromEntries(Object.entries(stats).map(([k, a]) => [k, a]).sort((a, b) => b[1].score / b[1].rounds - a[1].score / a[1].rounds).map(([k, a]) => {
  const m = summary(a);
  return [BOTS[k].name, { 'score/round': `${m.score.toFixed(0)} ±${m.ci.toFixed(0)}`, '1st': pc(m.first), 'avg rank': +m.rank.toFixed(2), 'win/game': pc(m.win), 'pts/win': +m.points.toFixed(1), 'zi-mo': pc(m.zimo), fed: pc(m.fed), 'win turn': +m.turn.toFixed(1) }];
})));
for (const [k, a] of Object.entries(stats)) console.log(BOTS[k].name + ':', Object.entries(a.hands).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([h, n]) => `${h} ${pc(n / a.wins)}`).join(', '));
console.log(`${o.rounds} rounds, ${o.rounds * 8} games, ${((Date.now() - t) / 1000).toFixed(0)}s`);
