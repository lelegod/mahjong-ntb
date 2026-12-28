import { tournament } from './engine/sim.js';
import { RULES } from './engine/rules.js';
onmessage = ({ data: { keys, rounds, seed, rules } }) => {
  let n = 0, t = 0;
  for (const stats of tournament(keys, rounds, seed, { ...RULES, ...rules })) {
    n++; if (n === rounds || performance.now() - t > 250) { t = performance.now(); postMessage({ n, stats }); }
  }
};
