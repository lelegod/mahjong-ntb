import { RULES } from './rules.js';
import { rng } from './tiles.js';
import { runGame, tableWindFor, nextDealer } from './game.js';
import { BOTS } from './bots.js';

export const blank = () => ({
  rounds: 0, games: 0, score: 0, score2: 0, first: 0, rank: 0, wins: 0, zimo: 0, points: 0, fed: 0, draws: 0,
  quad: 0, big: 0, winTurn: 0, opened: 0, hands: {},
});
const PATTERNS = /^(4 Deret|4 Trio|Setengah|Urutan|Campuran|Tiga Surat|7 Pasangan|Seragam|Semua|Empat|13 Pusaka|9 Pintu|2 joker jadi|3 joker jadi|4 Joker|8 Bunga)/;
export const mainHand = items => { // the most valuable pattern names the hand
  let b = null; for (const x of items) if (PATTERNS.test(x[0]) && (!b || x[1] > b[1])) b = x;
  return b ? b[0].replace(/ \(.*\)/, '') : 'Tanpa susunan khusus';
};

/** One round (8 games). keys[seat] names a bot. Same seed = same walls whoever sits down. */
export function playRound(keys, seed, rules = RULES, defs = BOTS, onEvent) {
  const scores = [0, 0, 0, 0], games = [];
  const bots = keys.map((k, i) => defs[k].make(rng(seed * 7919 + i * 104729 + 17)));
  let dealer = 0;
  for (let n = 0; n < rules.games; n++) {
    const r = runGame({ rand: rng(seed * 1000 + n), dealer, tableWind: tableWindFor(n, rules), rules, scores: [...scores], gameNo: n, onEvent }, bots);
    r.deltas.forEach((d, s) => { scores[s] += d; });
    games.push(r); dealer = nextDealer(dealer, r, rules);
  }
  return { scores, games };
}
/** Place in the round. Ties go to most wins, then to fewest winning tiles fed. */
export function place(scores, games, s) {
  const key = i => [scores[i], games.filter(g => g.winner === i).length, -games.filter(g => g.type === 'hu' && g.from === i).length];
  const me = key(s); let rank = 1, tied = 1;
  for (let i = 0; i < 4; i++) if (i !== s) { const k = key(i), d = k[0] - me[0] || k[1] - me[1] || k[2] - me[2]; if (d > 0) rank++; else if (!d) tied++; }
  return { rank, tied };
}
export function addRound(stats, keys, { scores, games }) {
  keys.forEach((k, s) => {
    const a = stats[k] ||= blank(), mine = scores[s];
    a.rounds++; a.score += mine; a.score2 += mine * mine;
    const { rank, tied } = place(scores, games, s);
    if (rank === 1) a.first += 1 / tied;
    a.rank += rank + (tied - 1) / 2;
    for (const g of games) {
      a.games++; a.quad += g.quads[s];
      if (g.type === 'draw') a.draws++;
      if (g.winner === s) {
        a.wins++; a.points += g.points; a.winTurn += g.turn; if (g.type === 'zimo') a.zimo++; if (g.points >= 15) a.big++;
        const h = mainHand(g.items); a.hands[h] = (a.hands[h] || 0) + 1;
      } else if (g.from === s) a.fed++;
      if (g.g.players[s].melds.some(m => !m.concealed)) a.opened++;
    }
  });
  return stats;
}
/** Seats rotate over the same walls, so seat and tile luck cancel out. */
export function* tournament(keys, rounds, seed = 1, rules = RULES, defs = BOTS) {
  const stats = {};
  for (let r = 0; r < rounds; r++) {
    const rot = r % 4, seats = [0, 1, 2, 3].map(s => keys[(s + rot) % 4]);
    addRound(stats, seats, playRound(seats, seed + (r >> 2), rules, defs));
    yield stats;
  }
}
export function merge(a, b) {
  for (const k in b) {
    const x = a[k] ||= blank();
    for (const f in b[k]) if (f === 'hands') for (const h in b[k].hands) x.hands[h] = (x.hands[h] || 0) + b[k].hands[h]; else x[f] += b[k][f];
  }
  return a;
}
export function summary(a) {
  const n = a.rounds, mean = a.score / n, sd = Math.sqrt(Math.max(0, a.score2 / n - mean * mean));
  return {
    rounds: n, score: mean, ci: 1.96 * sd / Math.sqrt(n), sd, first: a.first / n, rank: a.rank / n, win: a.wins / a.games, zimo: a.zimo / Math.max(1, a.wins),
    points: a.points / Math.max(1, a.wins), fed: a.fed / a.games, draw: a.draws / a.games, big: a.big / Math.max(1, a.wins), turn: a.winTurn / Math.max(1, a.wins), opened: a.opened / a.games,
  };
}
