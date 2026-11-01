// The end game (decided 28 Oct, docs/design-plan.md "End game requirements"): five requirements, reachable with time.
//   the guild at rank S; the Crypt of Ash cleared; the top guild by renown for 7 in-game days running; a particular world
//   boss slain (it walks the realm at random, M6); and one more requirement drawn at random for each realm.
// Each one ticks when it is first met and stays met. The journal shows them without counts (the road stays unknown).
import { rng, hashSeed } from './rng.js';
import { dayNo, MAX_LV } from './realm.js';
import { leaderboard } from './rivals.js';
import { FAMILIES, bestiaryDone } from './monsters.js';
import { CORE_FAMS } from './settings.js';
import { HOUSES } from './houses.js';
import { ARCS } from './arcs.js';
import { hallCondition } from './hallgrid.js';
import { ROOMS, maxTier } from './hall.js';

const arcsDone = (g, kind) => { const D = ((g.arcs || {}).done) || {}; return ARCS.filter(a => a.kind === kind).every(a => D[a.id]); };
/* the realm's own requirement, one of these, drawn from the realm's seed */
export const EXTRA = {
  bestiary: {text: 'Complete the Bestiary\'s chapters on the undead, the cultists and the grave beasts.', met: g => CORE_FAMS.every(f => bestiaryDone(g).includes(f))},      // (the three every dungeon of old breeds; the newer families' chapters, iq-m5-067, are their own reward)
  houses:   {text: 'Be trusted by all three noble houses.', met: g => Object.keys(HOUSES).every(k => ((g.houses || {}).rep || {})[k] >= 600)},
  hall:     {text: 'Restore the guild hall to its full glory, every room at its finest.', met: g => hallCondition(g) >= 5 && Object.keys(ROOMS).every(id => ((g.rooms || {})[id] || 0) >= maxTier(id))},
  relics:   {text: 'Gather six relics in the hall.', met: g => ((g.relics || {}).owned || []).length >= 6},      // (half the first twelve: the realm holds more since round 6, the mark stays where it was)
  regions:  {text: 'See every regional tale to its end.', met: g => arcsDone(g, 'region')},
  cult:     {text: 'Break the Ashen Cult: end its every tale, and drive it back into the shadows.', met: g => arcsDone(g, 'cult') && ((g.realm.cult || {}).threat ?? 100) < 25},      // late in a realm the threat bottoms out near 17-22 (long road, 29 Oct)
  legend:   {text: 'Raise a hero to the height of their craft.', met: g => Object.values(g.heroes || {}).some(h => (h.lv || 1) >= MAX_LV)},
};
export const NEEDS = [
  ['rank', 'Raise the guild to rank S.'],
  ['ash', 'Clear the Crypt of Ash.'],
  ['top', 'Stand first among all the guilds by renown for a week running.'],
  ['boss', 'Slay the great beast that walks the realm when it comes.'],
  ['extra', null]];
export function fixEnd(g){
  const R = g.realm; if (!R) return null; const E = R.end || (R.end = {met: {}, top: 0});
  if (!E.extra){ const k = Object.keys(EXTRA); E.extra = k[Math.floor(rng(hashSeed('endgame', R.seed || 1))()*k.length)]; }
  return E; }
const feed = (g, text) => { const R = g.realm; R.feed = R.feed || []; R.feed.push({day: dayNo(g), text, good: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
/* once a day (from worldDay): the top-guild run of days, and anything newly met */
export function endDay(g){
  const E = fixEnd(g); if (!E || E.done) return; const R = g.realm, day = dayNo(g);
  const top = (leaderboard(g)[0] || {}).you; E.top = top ? (E.top || 0) + 1 : 0;
  const now = {rank: R.rank === 'S', ash: !!(R.sites && R.sites.ash && R.sites.ash.clears), top: E.top >= 7, boss: !!E.bossSlain, extra: EXTRA[E.extra].met(g)};
  for (const [k] of NEEDS) if (now[k] && !E.met[k]){ E.met[k] = day; feed(g, `A mark of the end game is met: ${needText(E, k).replace(/\.$/, '').replace(/^./, c => c.toLowerCase())}.`); }
  if (NEEDS.every(([k]) => E.met[k])){ E.done = day; feed(g, 'Every mark of the end game is met. The Ironquill\'s name will outlast the realm itself.'); }
}
const needText = (E, k) => k === 'extra' ? EXTRA[E.extra].text : NEEDS.find(n => n[0] === k)[1];
/* for the journal: [{text, met}] in order, no counts */
export function endMarks(g){ const E = fixEnd(g); if (!E) return []; return NEEDS.map(([k]) => ({key: k, text: needText(E, k), met: !!E.met[k]})); }
