/* The north's own guilds (R8 N-RIV; the north design, signed off 13 Nov: "Two new guilds with northern halls, one at
   Frostwold and a claim company at Starfall, laid out in their towns' styles. A raid north in winter waits for the
   passes."). Founded once, the day the north opens (from sim/northways.js northDay), on a stream of their own, as other
   guilds are (sim/rivals.js makeRival), then given their names, ways, homes and the north's countries
   (sim/rivalhall.js COUNTRY hoarfast, shatter). While the passes are shut (Frostmoot to Candlemark, northways.js
   passShut) no raid crosses them either way: ours on their halls waits (sim/warband.js whyNot) and theirs on our hall
   is never begun (sim/vault.js raidHour). */
import { rng, hashSeed } from './rng.js';
import { makeRival } from './rivals.js';
import { northOpen, passShut, isNorthNode, fixNorth } from './northways.js';
import { dayNo } from './realm.js';

export const NORTH_GUILDS = [
  {key: 'frostwold', name: 'The Rime Oath', home: 'c_frostwold', country: 'hoarfast', style: 'glory', lv: 62, leader: 'Thora Ice-Hand', banner: {cols: ['#2a3a5a', '#e8eef4'], charge: 'star'}},
  {key: 'starfall', name: 'The Starfall Claim Company', home: 'c_starfall', country: 'shatter', style: 'trader', lv: 54, leader: 'Ebbe Glasswright', banner: {cols: ['#8a3a2a', '#a2d0ff'], charge: 'star'}}];
export const isNorthGuild = q => !!(q && (q.northKey || isNorthNode(q.home)));

/* once, the day the north opens: the two guilds, founded that day */
export function northRivals(g){
  const R = g.realm; if (!R || !R.rivals || !northOpen(g)) return; const N = fixNorth(g);
  if (N.guilds) return; N.guilds = 1;
  const r = rng(hashSeed('northguilds', R.seed));
  for (const D of NORTH_GUILDS){ if (R.rivals.list.some(q => q.northKey === D.key)) continue;
    const q = makeRival(R, r, D.lv, dayNo(g)); Object.assign(q, {name: D.name, leader: D.leader, style: D.style, home: D.home, country: D.country, banner: D.banner, northKey: D.key});
    R.rivals.list.push(q); (R.feed || (R.feed = [])).push({day: dayNo(g), text: `${D.name} keep a hall at ${D.key === 'frostwold' ? 'Frostwold' : 'Starfall'} now the north is open.`, rival: q.id, col: D.banner.cols[0]}); } }

/* why a raid over the passes waits, or null */
export function northWait(g, q){ return isNorthGuild(q) && passShut(g) ? `The passes north are shut until Candlemark: a raid on ${q.name} waits for them.` : null; }
