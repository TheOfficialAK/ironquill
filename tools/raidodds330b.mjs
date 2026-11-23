// Parties together (iq-m5-330b): the at-level odds of one party, and of the Company with one or two parties of four beside
// it as real heroes of the run (sim/parties.js), on the same grand dungeons as the game builds them (tools/realopts.mjs).
// Rough on purpose (the user: "one quick sanity measurement"): N runs a line, a handful of grand sites of the grade.
// Usage: node tools/raidodds330b.mjs [runs] [grade] [parties e.g. 0,1,2]
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { isGreat } from '../src/sim/trip.js';
import { realOpts } from './realopts.mjs';
import { crowdOf } from '../src/sim/parties.js';
const n = +(process.argv[2] || 6), gr = +(process.argv[3] || 5), sets = (process.argv[4] || '0,1,2').split(',').map(Number);
const pool = SITES.filter(s => s.grade === gr && !s.dyn && isGreat(s)), CO = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
const ALLY = [[['knight', 'cleric', 'ranger', 'mage'], 'The Grey Lanterns', ['#5a6a8a']], [['paladin', 'rogue', 'bard', 'warlock'], 'The Oakshields', ['#4a8a3a']]];
export function raidOpts(site, seed, k){ const o = realOpts(site, seed);
  o.party = CO.map(([name, cls]) => ({name, cls, lv: site.level}));
  o.allies = ALLY.slice(0, k).map(([cls, name, cols], i) => ({id: 900 + i, name, cols, heroes: cls.map((c, j) => ({name: `${['A captain', 'A blade', 'An archer', 'A sister'][j]} of ${name.replace(/^The /, '')}`, cls: c, lv: site.level}))}));
  if (k) o.crowd = crowdOf(4 + 4*k); return o; }
if (process.argv[1] && process.argv[1].endsWith('raidodds330b.mjs')){
  for (const k of sets){ let won = 0, t = 0, done = 0, down = 0;
    for (let s = 1; s <= n; s++){ const site = pool[s % pool.length], run = newRun(raidOpts(site, s*7919 + gr, k));
      while (!run.result && run.t < 20000) step(run); if (!run.result) continue; done++; if (run.result.won) won++; t += run.t; down += run.result.injured.length; }
    console.log(`grade ${gr}, the Company${k ? ` and ${k} part${k > 1 ? 'ies' : 'y'} beside it (${4 + 4*k} heroes)` : ' alone (4 heroes)'}: won ${won}/${done}  ${(t/Math.max(1, done)/60).toFixed(1)} min  the Company's downed ${(down/Math.max(1, done)).toFixed(1)}`); }
}
