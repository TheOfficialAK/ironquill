// Fresh at-level parties against a site of each grade: win rate, time, XP weight earned, levels gained.
// Usage: node tools/gradetest.mjs [runs per grade] [grades e.g. 1,2,3] [level gap, hero minus site]
// WX=site rolls each run's weather from the site's terrain (as contracts do); WX=fog|mist|drip|flood|ash|frost|draft forces one at full strength
// MON=1 fills the floors from the monster builder's rosters (with champions as the director rolls them) instead of the M1 skeletons
import { newRun, step } from '../src/sim/run.js';
import { directorRoster, championSpec, fixMonsters } from '../src/sim/monsters.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { visitWeather } from '../src/sim/trip.js';
const n = +(process.argv[2] || 12), grades = (process.argv[3] || '1,2,3,4,5,6,7,8').split(',').map(Number), gap = +(process.argv[4] || 0);
for (const gr of grades){
  const site = SITES.filter(s => s.grade === gr)[1], G = GRADES[gr];
  let won = 0, t = 0, w = 0, lv = 0, dead = 0, gold = 0, items = 0;
  for (let s = 1; s <= n; s++){
    const party = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Sefa', 'cleric']].map(([name, cls]) => ({name, cls, lv: Math.max(1, site.level + gap)}));
    const lts = Array.from({length: G.floors}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller');
    let monsters = null; if (process.env.MON){ const g = {contracts: s}; fixMonsters(g); const ros = directorRoster(g, site, s*31 + gr); monsters = {list: ros.list, champ: championSpec(g, ros)}; }
    const weather = process.env.WX ? (process.env.WX === 'site' ? visitWeather(null, site, s*7919 + gr) : {k: process.env.WX, strength: 1}) : null;
    const run = newRun({seed: s*7919 + gr, level: site.level, grade: gr, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, lts, party, monsters, weather});
    while (!run.result && run.t < 12000) step(run);
    if (!run.result) continue;
    if (run.result.won) won++; t += run.t; w += run.stats.xp; lv += run.stats.levels; dead += run.result.fallen.length; gold += run.result.gold; items += run.result.items.length;
  }
  console.log(`grade ${gr} (${site.name}, L${site.level}, ${G.floors} floors): won ${won}/${n}  ${(t/n/60).toFixed(1)} min  xp-weight ${(w/n).toFixed(0)}  levels/run ${(lv/n).toFixed(1)}  fallen ${dead}  gold ${(gold/n).toFixed(0)}  items ${(items/n).toFixed(1)}`);
}
