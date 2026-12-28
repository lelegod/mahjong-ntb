import { RULES } from '../app/engine/rules.js';
/** --name value pairs; any key of RULES overrides that rule, e.g. --minPoints 0 --dealerStays true */
export function args(defaults) {
  const o = { ...defaults, rules: {} }, a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith('--')) continue;
    const k = a[i].slice(2), v = a[++i];
    if (v === undefined) throw new Error(`--${k} needs a value`);
    if (k in RULES) o.rules[k] = v === 'true' ? true : v === 'false' ? false : +v;
    else if (k in defaults) o[k] = typeof defaults[k] === 'number' ? +v : v;
    else throw new Error(`Unknown option --${k}. Options: ${[...Object.keys(defaults), ...Object.keys(RULES)].join(', ')}`);
  }
  return o;
}
