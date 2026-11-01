// Win rate for an at-level party that knows the bosses, at one grade, with a given boss-strength factor.
// Usage: node tools/bossftest.mjs <grade> <bossF> [n]
import { newRun, step } from '../src/sim/run.js';
import { SITES, GRADES } from '../src/sim/realm.js';
const gr = +process.argv[2], bf = +process.argv[3], n = +(process.argv[4] || 12), site = SITES.filter(s => s.grade === gr)[1], G = GRADES[gr];
const names = [['Brann', 'knight', .74], ['Wren', 'ranger', .78], ['Odrin', 'mage', .6], ['Brynja', 'cleric', .7]];
const know = {}; for (const [nm] of names) for (const m of ['bolt', 'adds', 'hands', 'sweep', 'charge', 'brand', 'bulwark', 'stomp', 'slam', 'prison', 'ward', 'rot']) know[nm + '.' + m] = 2;
let won = 0, fl = 0;
for (let s = 1; s <= n; s++){ const party = names.map(([name, cls, acumen]) => ({name, cls, lv: site.level, acumen}));
  const run = newRun({seed: s*104729 + 7, level: site.level, grade: gr, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, lts: Array.from({length: G.floors}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller'), party, know: Object.assign({}, know), bossF: bf});
  while (!run.result && run.t < 14000) step(run); if (run.result && run.result.won) won++; fl += run.floorIdx + 1; }
console.log(`G${gr} bossF ${bf}: won ${won}/${n}, avg floor ${(fl/n).toFixed(1)}`);
