// Deeper dungeons against today's (wishlist 1, DUNGEON_GEN 5, sim/dungeon.js DEEP): at-level parties of four play the same
// contracts as the game builds them (tools/realopts.mjs: rosters, champions, the site's master and lieutenants, weather,
// sprawl and puzzles) on today's floors (version 4), the deeper ones with each ordinary foe lighter (the north's rule) and
// without; prints wins, minutes a contract (all and won), XP weight and gold. The time feeds sim/away.js DEEP_AWAY.
//   node tools/deepcal.mjs [contracts per grade] [grades]
import { newRun, step } from '../src/sim/run.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { DEEP } from '../src/sim/dungeon.js';
import { realOpts, gradeSites } from './realopts.mjs';
const n = +(process.argv[2] || 4), grades = (process.argv[3] || '2,4,6,8').split(',').map(Number);
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
const VAR0 = [['today', 4, true], ['deeper, lighter', 5, true], ['deeper, full strength', 5, false]], VAR = process.env.VARS ? VAR0.filter((v, i) => process.env.VARS.split(',').includes(String(i))) : VAR0;      // VARS=0,1 plays only those
for (const gr of grades){ const pool = gradeSites(gr);
  for (const [name, gen, light] of VAR){ DEEP.light = light; let won = 0, t = 0, tw = 0, xp = 0, gold = 0, fl = 0;
    for (let s = 1; s <= n; s++){ const site = pool[s % pool.length], party = LINE.map(([nm, cls]) => ({name: nm, cls, lv: site.level}));
      const o = Object.assign(realOpts(site, s*7919 + gr, s), {gen, party}); const run = newRun(o);
      while (!run.result && run.t < 14000) step(run);
      if (!run.result) continue; fl += run.floorIdx + 1; t += run.t; xp += run.stats.xp; gold += run.result.gold; if (run.result.won){ won++; tw += run.t; } }
    console.log(`grade ${gr} ${name}: won ${won}/${n}, ${(t/n/60).toFixed(1)} min a contract (${won ? (tw/won/60).toFixed(1) : '-'} won), ${(t/Math.max(1, fl)/60).toFixed(1)} min a floor reached, xp ${(xp/n).toFixed(0)}, gold ${(gold/n).toFixed(0)}`); } }
