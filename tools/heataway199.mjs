// The summary model under Heat (iq-m5-199): at-level contracts as the game builds them, settled by the model, won at each
// Heat step, to set against the played numbers of MON=1 HEAT=n tools/gradetest.mjs.
// Usage: node tools/heataway199.mjs [runs=200] [grades=2,3,5,8]
import { resolveContract } from '../src/sim/away.js';
import { realOpts, gradeSites } from './realopts.mjs';
import { stepsAt, heatPool, drawMods } from '../src/sim/heat.js';
const N = +(process.argv[2] || 200), grades = (process.argv[3] || '2,3,5,8').split(',').map(Number);
for (const gr of grades){ const row = [];
  for (let h = 0; h <= stepsAt(gr); h++){ let won = 0;
    for (let s = 0; s < N; s++){ const sites = gradeSites(gr), site = sites[s % sites.length], o = realOpts(site, 900 + s, 3);
      if (h) o.heat = {n: h, mods: drawMods(heatPool(gr, [], o.floors), h, o.floors, [], 900 + s, site.id)};
      const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
      const gs = {party, heroes: {}, bonds: {}, best: site.level};
      if (resolveContract(gs, o, 900 + s, {}).result.won) won++; }
    row.push(`H${h} ${(100*won/N).toFixed(0)}%`); }
  console.log(`grade ${gr}: ${row.join('  ')}`); }
