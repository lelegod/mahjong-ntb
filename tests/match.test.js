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
