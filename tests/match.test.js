import test from 'node:test';
import assert from 'node:assert/strict';
import { Match } from '../app/match.js';
const cfg = { seed: 4242, bots: ['pemula', 'lumayan', 'seimbang'], level: 'lanjutan', mode: 'latihan', dealer: 2 };
const auto = m => { while (true) { const s = m.advance(); if (s === 'you') m.answer(pick(m)); else if (s === 'end' && !m.next()) return m; } };
const pick = m => { const { a, t, s } = m.advice()[0]; return { a, ...(t !== undefined && { t }), ...(s !== undefined && { s }) }; };
test('a saved round replays to exactly the same result', () => {
  const m = new Match(cfg); m.start(); auto(m);
  assert.equal(m.games.length, 8);
  const r = new Match(cfg, JSON.parse(JSON.stringify(m.save()))); r.start(); auto(r);
  assert.deepEqual(r.scores, m.scores);
  assert.deepEqual(r.games, m.games);
  assert.ok(m.games.every(g => g.loss === 0), 'following the advice costs nothing');
});
test('the person is only asked about a discard they can really take', () => {
  let asked = 0, silent = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const m = new Match({ ...cfg, seed }); m.start();
    while (true) {
      const s = m.advance();
      if (s === 'you') {
        const q = m.q;
        if (q.type === 'claim') { asked++; assert.ok(q.canWin || q.pong || q.kang || q.chi.length); }
        m.answer(pick(m));
      } else if (s === 'end') { silent += m.answers[m.gameNo].length - m.games.at(-1).decisions; if (!m.next()) break; }
    }
  }
  assert.ok(asked > 20); assert.ok(silent > 0, 'hands below the minimum were passed without a question');
});
