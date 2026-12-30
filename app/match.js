// One round (8 games) with a person in seat 0. The saved state is only the seed and the person's answers;
// loading a saved round replays them, so nothing can drift.
import { RULES } from './engine/rules.js';
import { rng } from './engine/tiles.js';
import { playGame, tableWindFor, nextDealer } from './engine/game.js';
import { BOTS, advise, STYLES } from './engine/bots.js';

/** A finished hand below the minimum cannot be won, so it is not offered. */
const canTake = q => q.type === 'turn' || q.canWin || q.pong || q.kang || q.chi.length > 0;

export class Match {
  /** cfg: { seed, bots:[3 keys], level:'lanjutan'|'pemula', mode:'latihan'|'tanding', hidden, dealer } */
  constructor(cfg, saved) {
    this.cfg = cfg; this.rules = { ...RULES, minPoints: cfg.level === 'pemula' ? 0 : RULES.minPoints };
    this.answers = saved?.answers || []; this.gameNo = 0; this.dealer = cfg.dealer; this.scores = [0, 0, 0, 0]; this.games = [];
    this.replaying = !!saved; this.hooks = {};
  }
  save() { return { cfg: this.cfg, answers: this.answers }; }
  start() {
    const n = this.gameNo; this.answers[n] ||= []; this.pos = 0; this.review = []; this.result = null;
    this.bots = [null, ...this.cfg.bots.map((k, i) => BOTS[k].make(rng(this.cfg.seed * 31 + n * 1009 + i * 7 + 3)))];
    this.opened = false;
    this.it = playGame({ rand: rng(this.cfg.seed * 1000 + n), dealer: this.dealer, tableWind: tableWindFor(n, this.rules), rules: this.rules, scores: [...this.scores], gameNo: n,
      onEvent: (e, g) => { this.g = g; if (!this.replaying) this.hooks.event?.(e); } });
    this.step = this.it.next();
  }
  /** Moves on by one decision. Returns 'you', 'bot' or 'end'. */
  advance() {
    if (this.step.done) return this.end();
    const q = this.step.value; this.g = q.g;
    if (q.seat === 0) {
      const a = this.answers[this.gameNo][this.pos];
      if (a) { this.apply(a); return 'bot'; }
      this.replaying = false;
      if (!canTake(q)) { this.answer({ a: 'pass' }); return 'bot'; } // nothing to take, so nothing to ask
      this.q = q; return 'you';
    }
    this.step = this.it.next(this.bots[q.seat](q)); return 'bot';
  }
  answer(a) { this.answers[this.gameNo].push(a); this.apply(a); }
  apply(a) {
    const q = this.step.value; this.pos++; this.judge(q, a); this.q = null;
    this.step = this.it.next(a);
  }
  advice(q = this.q) { return q._advice ||= advise(q, STYLES.seimbang); }
  judge(q, a) { // compare with the balanced bot; val is expected score
    if (q.g.players[0].dead || a.slow || !canTake(q)) return;
    const o = this.advice(q), best = o[0], mine = o.find(x => x.a === a.a && (a.t === undefined || x.t === a.t) && (a.s === undefined || x.s === a.s));
    const win = x => x && (x.a === 'hu' || x.a === 'zimo');
    let loss = 0, kind = 'choice';
    if (win(best) && !win(a)) { kind = 'missed'; loss = (best.a === 'hu' ? q.hu.points * 6 : q.zimo.points * 8) - (o.find(x => !win(x))?.val || 0); }
    else if (win(a) && !win(best)) { kind = 'false'; loss = 0; }
    else if (!win(best)) loss = Math.max(0, best.val - (mine ? mine.val : 0));
    this.review.push({ kind, loss, a, best, turn: q.g.turn, claim: q.type === 'claim' ? q.t : null });
  }
  end() {
    if (this.result) return 'end';
    const r = this.result = this.step.value, me = r.g.players[0];
    r.deltas.forEach((d, s) => { this.scores[s] += d; });
    const big = [...this.review].sort((a, b) => b.loss - a.loss).filter(x => x.loss > 1).slice(0, 3);
    this.games.push({
      type: r.type, winner: r.winner ?? -1, from: r.from ?? -1, points: r.points || 0, items: r.items || [], deltas: r.deltas, turn: r.turn, open: me.melds.some(m => !m.concealed),
      false: me.dead, loss: this.review.reduce((s, x) => s + x.loss, 0), decisions: this.review.length, same: this.review.filter(x => x.loss < 0.5).length,
    });
    this.mistakes = big;
    return 'end';
  }
  next() { // returns false when the round is over
    this.dealer = nextDealer(this.dealer, this.result, this.rules); this.gameNo++;
    if (this.gameNo >= this.rules.games) return false;
    this.start(); return true;
  }
}
