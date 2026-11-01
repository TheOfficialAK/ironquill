// The newer dungeons (iq-m5-067): at-level parties against each, contracts as the game builds them (tools/realopts.mjs:
// the setting's families, the site's master, its puzzles and weather). Prints each site's wins against its grade's band
// (about 78 to 92 in a hundred) and what the party met. Usage: node tools/settingtest.mjs [runs per site=24] [ids,...]
// OLD=1 runs every older site of the same grades instead (for comparison)
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { SITE_SET, SETTINGS } from '../src/sim/settings.js';
import { realOpts } from './realopts.mjs';
const n = +(process.argv[2] || 24), only = process.argv[3] ? process.argv[3].split(',') : null;
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Sefa', 'berserker']];
const pool = SITES.filter(s => !s.dyn && (process.env.OLD ? !SITE_SET[s.id] || SITE_SET[s.id].look : SITE_SET[s.id] && !SITE_SET[s.id].look) && (!only || only.includes(s.id))).sort((a, b) => a.grade - b.grade || a.level - b.level);
let all = 0, allWon = 0;
for (const site of pool){
  let won = 0, t = 0; const fams = {}; let boss = '';
  for (let k = 1; k <= n; k++){
    const seed = k*7919 + site.grade*31 + site.id.length, o = realOpts(site, seed, k);
    for (const m of o.monsters.list) fams[m.fam] = (fams[m.fam] || 0) + 1; if (o.bosses.final) boss = o.bosses.final.name + ' (' + o.bosses.final.fam + ', ' + o.bosses.final.frame + ')';
    const run = newRun(Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, o));
    while (!run.result && run.t < 12000) step(run);
    if (run.result && run.result.won) won++; t += run.t;
  }
  all += n; allWon += won;
  const S = SETTINGS[site.set || 'crypt'];
  console.log(`G${site.grade} ${site.name} (L${site.level}, ${S.name}${S.open ? ', open sky' : ''}): won ${won}/${n} (${Math.round(100*won/n)}%)  ${(t/n/60).toFixed(1)} min  families ${Object.entries(fams).map(([f, c]) => f + ' ' + c).join(', ')}  master ${boss}`);
}
console.log(`all: ${allWon}/${all} (${Math.round(100*allWon/Math.max(1, all))}%)`);
