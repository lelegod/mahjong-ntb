import { parentPort } from 'node:worker_threads';
import { playRound, addRound } from '../app/engine/sim.js';
import { RULES } from '../app/engine/rules.js';
// job: { id, keys, seed, rules, hero } ; hero = seat whose starting hands are reported per game
parentPort.on('message', batch => parentPort.postMessage(batch.map(job => {
  const starts = [];
  const watch = job.hero === undefined ? undefined : (e, g) => {
    if (e.type !== 'deal') return;
    const p = g.players[job.hero]; let pairs = 0; const suit = [0, 0, 0];
    for (let t = 0; t < 34; t++) { pairs += p.c[t] >> 1; if (t < 27) suit[t / 9 | 0] += p.c[t]; }
    starts.push({ j: p.j, pairs, suit: Math.max(...suit) });
  };
  const r = playRound(job.keys, job.seed, { ...RULES, ...job.rules }, undefined, watch);
  const out = { id: job.id, seed: job.seed, scores: r.scores, stats: addRound({}, job.keys.map((k, i) => job.hero === undefined ? k : i === job.hero ? 'hero' : 'other' + i), r) };
  if (job.hero !== undefined) out.games = r.games.map((g, i) => ({ ...starts[i], d: g.deltas[job.hero], w: +(g.winner === job.hero) }));
  return out;
})));
