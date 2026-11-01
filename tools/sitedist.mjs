// Where the dungeons stand from home: each site's grade, level, place on the map and the hours to it from the hall (as the
// Company plans the journey: sim/company.js pathBetween). Usage: node tools/sitedist.mjs [up to grade=8]
import { SITES } from '../src/sim/realm.js';
import { pathBetween } from '../src/sim/company.js';
import { SITE_SET } from '../src/sim/settings.js';
const top = +(process.argv[2] || 8);
const g = {realm: {seed: 1, stable: 0, sites: {}}, charter: {purse: 'Arm'}, gold: 0, clock: 0, heroes: {}};
for (const s of SITES.filter(s => !s.dyn && s.grade <= top).sort((a, b) => a.grade - b.grade || a.level - b.level)){
  const P = pathBetween('hall', s.id, g), nw = SITE_SET[s.id] && !SITE_SET[s.id].look ? ' (newer, ' + s.set + ')' : '';
  console.log(`G${s.grade} L${String(s.level).padStart(2)} ${s.id.padEnd(13)} at ${Math.round(s.x)},${Math.round(s.y)}  ${P && P.hours != null ? P.hours.toFixed(1) : '?'} h from the hall${nw}`);
}
