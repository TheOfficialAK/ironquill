/* The name registry (iq-m5-302, the Armoury Plan's G6; the user's rule of 15 Nov: named pieces at epic and above, every
   name different, never one used twice anywhere in the game). Every fixed name of a thing a hero can own or earn, read
   from the tables that hold them: the uniques (sim/items.js UNIQUE), the item sets, their pieces and their powers
   (sim/setdata.js), the legendary powers and the makers' enchantments (sim/powers.js), the makers' pieces
   (sim/makers.js), the great beasts' prizes (sim/beastdata.js), the relics (sim/relics.js) and the curios
   (sim/curios.js). Every new table of named things joins TABLES below in the same change.
   The policing (tools/police/gearnames.mjs) holds the rule: no two names here alike (ignoring case and a leading
   "The"), none the same as a place, a dungeon, a monster family, master or move, a skill, an affix, a rival guild or a
   founder, and the rolled names (G8) never able to make one of them. Copies of one design (a set piece for a second
   wearer) carry its name, since they are the same thing.
   Read only by the policing and the naming of rolled pieces; it changes nothing in play. */
import { UNIQUE } from './items.js';
import { SETS, SET_POWERS } from './setdata.js';
import { POWERS, MAKER_POWERS } from './powers.js';
import { PIECES } from './makers.js';
import { PRIZES } from './beastdata.js';
import { RELICS } from './relics.js';
import { CURIOS } from './curios.js';
import { allRolled } from './rollnames.js';
import { KARN_GEAR } from './karngear.js';
import { NAMED, MASTERWORKS } from './renowned.js';      /* named epics and masterworks (iq-m5-353) */

/* a name as the rule compares it: lower case, a leading "the" and the guild's mark left out, spaces and dashes evened */
export const normName = s => String(s || '').replace(/«[^»]*»/g, '').toLowerCase().replace(/^the\s+/, '').replace(/[’`]/g, '\'').replace(/[-\s]+/g, ' ').replace(/[,.!]/g, '').trim();
/* each table: [kind, () => [[id, name], ...]] */
export const TABLES = [
  ['unique', () => Object.entries(UNIQUE).map(([id, U]) => [id, U[0]])],
  ['set', () => Object.entries(SETS).map(([id, S]) => [id, S.name])],
  ['set piece', () => Object.entries(SETS).flatMap(([id, S]) => S.pieces.map((q, p) => [id + ':' + p, q[1]]))],
  ['set power', () => Object.entries(SET_POWERS).map(([id, P]) => [id, P[0]])],
  ['power', () => Object.entries(POWERS).map(([id, P]) => [id, P[0]])],
  ['maker\'s enchantment', () => Object.entries(MAKER_POWERS).map(([id, P]) => [id, P[0]])],
  ['maker\'s piece', () => Object.entries(PIECES).map(([id, P]) => [id, P.name])],
  ['beast\'s prize', () => Object.entries(PRIZES).map(([id, P]) => [id, P.name])],
  ['relic', () => Object.entries(RELICS).map(([id, R]) => [id, R[0]])],
  ['curio', () => Object.entries(CURIOS).map(([id, C]) => [id, C.name])],
  ['legendary dungeon\'s own', () => Object.entries(KARN_GEAR).map(([id, D]) => [id, D.name])],
  ['named epic', () => Object.entries(NAMED).map(([id, D]) => [id, D.name])],
  ['masterwork', () => Object.entries(MASTERWORKS).map(([id, D]) => [id, D.name])]
];
/* every fixed name: [{kind, id, name, key}] */
export function fixedNames(){ const out = []; for (const [kind, f] of TABLES) for (const [id, name] of f()) out.push({kind, id, name, key: normName(name)}); return out; }
/* a name already held by a fixed thing, or null */
let IDX = null;
export function nameTaken(name){ if (!IDX){ IDX = new Map(); for (const n of fixedNames()) if (!IDX.has(n.key)) IDX.set(n.key, n); } return IDX.get(normName(name)) || null; }
/* the rolled names' space (G8, sim/rollnames.js): every(f) the first name f says yes to, or null */
export const ROLLED = {every(f){ for (const n of allRolled()) if (f(n)) return n; return null; }, all: allRolled};
