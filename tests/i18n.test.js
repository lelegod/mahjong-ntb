import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EN, lang, tr } from '../app/i18n.js';
import { BOTS, planLabel, STYLES } from '../app/engine/bots.js';

const read = f => readFileSync(new URL('../app/' + f, import.meta.url), 'utf8');
const has = (s, from) => assert.ok(s in EN, `no English for "${s}" (${from})`);

test('every text in the interface has an English version', () => {
  const src = read('ui.js'), found = [...src.matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)].map(m => m[1]);
  assert.ok(found.length > 90);
  for (const s of found) has(s, 'ui.js');
  for (const name of ['HANDS', 'EXTRA']) for (const m of new RegExp(`const ${name} = (\\[[\\s\\S]*?\\]);\\n`).exec(src)[1].matchAll(/\[+'([^']+)', /g)) has(m[1], name);
  for (const m of src.matchAll(/stat\(.*?, '([^']+)'\)/g)) has(m[1], 'stat');
});
test('bots, plans, tables and points have English names', () => {
  for (const b of Object.values(BOTS)) { has(b.name, 'bots'); has(b.about, 'bots'); }
  for (const k of [...read('engine/bots.js').matchAll(/const LABEL = \{([^}]*)\}/g)].flatMap(m => [...m[1].matchAll(/: '([^']+)'/g)]).map(m => m[1])) has(k, 'plans');
  for (const t of Object.values(JSON.parse(read('data/analysis.json')).tables)) { has(t.name, 'analysis'); for (const s of t.styles) has(s.name, 'analysis'); }
  for (const m of read('engine/score.js').matchAll(/(?:add|big)\('([^']+)', |\['([^']+)'(?: \+ \(J|, )/g)) { const s = m[1] || m[2]; if (!/ $/.test(s) && s !== 'merah') has(s, 'score'); }
  for (const s of ['Trio merah', 'Trio hijau', 'Trio putih', 'Pasangan 2', 'Pasangan 8', '1 joker', '2 joker', '3 joker', '1 bunga merah', '2 bunga merah', '3 bunga merah']) has(s, 'score');
});
test('switching language', () => {
  assert.equal(tr('Giliran {0}', 'X'), 'Giliran X'); lang.now = 'en';
  assert.equal(tr('Giliran {0}', 'East'), "East's turn"); assert.equal(tr('{0} membuang {1}', 'East', '6 dots'), 'East threw 6 dots'); lang.now = 'id';
  for (const [k, v] of Object.entries(EN)) assert.deepEqual([...v.matchAll(/\{\d\}/g)].map(String).sort(), [...k.matchAll(/\{\d\}/g)].map(String).sort(), k);
});
