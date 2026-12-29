// The end game (decided 28 Oct, docs/design-plan.md "End game requirements"): five requirements, reachable with time.
//   the guild at rank S; the Crypt of Ash cleared; the top guild by renown for 7 in-game days running; a particular world
//   boss slain (it walks the realm at random, M6); and one more requirement drawn at random for each realm.
// Each one ticks when it is first met and stays met. The journal shows them without counts (the road stays unknown).
import { rng, hashSeed } from './rng.js';
import { dayNo, MAX_LV } from './realm.js';
import { leaderboard } from './rivals.js';
import { FAMILIES, BEST_TIERS, ROLES, bestiaryDone } from './monsters.js';
import { CORE_FAMS } from './settings.js';
import { HOUSES } from './houses.js';
import { ARCS } from './arcs.js';
import { hallCondition } from './hallgrid.js';
import { ROOMS, maxTier } from './hall.js';

/* the Bestiary's mark (iq-m5-067d, the user: "it should be for all no? it's only natural"): every family's chapter. The
   three every dungeon of old breeds must be complete (top tier, every role, three champions); every newer family
   (constructs, fungal growths, the drowned, the fey, demons, and since iq-m5-081 ten more) must reach their top tier with every role beaten. Their
   champions are not asked for: a champion's slot goes first to the named monsters that are due back, mostly of the old
   families, so a newer family's champions come by luck (the long road met one or none of some in 3,000 days), and the
   mark must not wait on luck. Measured on the long road (tools/roadlog.mjs prints the day it would be met): it lands
   before rank S, so the three months hold. iq-m5-081 adds ten families (eighteen chapters), each asked for as the newer five are
   (top tier, every role): the long road on seed 4100 meets the mark on day 2,535 (main 2,695), still well before rank S */
export const BEST_MARK = {tier: BEST_TIERS.length};
export function bestiaryMark(g){
  const BZ = g.bestiary || {}, done = bestiaryDone(g), out = {};
  for (const f of Object.keys(FAMILIES)){ if (FAMILIES[f].epic || FAMILIES[f].north || FAMILIES[f].own) continue;      // (a family of one land or dungeon the same; the epic quests' four are on top of the road, never asked for: E4; the north's seven too, M6.8, so the end game's road stays as it was)
    const kills = (BZ.kills || {})[f] || 0, tier = BEST_TIERS.filter(t => kills >= t.kills).length, roles = ((BZ.roles || {})[f] || []).length;
    out[f] = CORE_FAMS.includes(f) ? done.includes(f) : done.includes(f) || (tier >= BEST_MARK.tier && roles >= ROLES.length); }
  return {met: Object.values(out).every(Boolean), fams: out};
}
const arcsDone = (g, kind) => { const D = ((g.arcs || {}).done) || {}; return ARCS.filter(a => a.kind === kind).every(a => D[a.id]); };
/* the realm's own requirement, one of these, drawn from the realm's seed */
export const EXTRA = {
  bestiary: {text: 'Fill every chapter of the Bestiary: the undead, the cultists and the grave beasts complete, and every other family known to its highest tier, every kind of it met and beaten.',
    met: g => bestiaryMark(g).met},      // (every chapter, the user, 1 Nov: "it should be for all"; eighteen since iq-m5-081, see BEST_MARK)
  houses:   {text: 'Be trusted by all three noble houses.', met: g => Object.keys(HOUSES).every(k => ((g.houses || {}).rep || {})[k] >= 600)},
  hall:     {text: 'Restore the guild hall to its full glory, every room at its finest.', met: g => hallCondition(g) >= 5 && Object.keys(ROOMS).every(id => ((g.rooms || {})[id] || 0) >= (id === 'maproom' ? 3 : maxTier(id)))}      /* (the War Room, the Map Room's tier IV, is for raiding, never this mark: iq-m5-276) */,
  relics:   {text: 'Gather six relics in the hall.', met: g => ((g.relics || {}).owned || []).length >= 6},      // (half the first twelve: the realm holds more since round 6, the mark stays where it was)
  regions:  {text: 'See every regional tale to its end.', met: g => arcsDone(g, 'region')},
  cult:     {text: 'Break the Ashen Cult: end its every tale, and drive it back into the shadows.', met: g => arcsDone(g, 'cult') && ((g.realm.cult || {}).threat ?? 100) < 25},      // late in a realm the threat bottoms out near 17-22 (long road, 29 Oct)
  legend:   {text: 'Raise a hero to the height of their craft.', met: g => Object.values(g.heroes || {}).some(h => (h.lv || 1) >= MAX_LV)},
};
export const NEEDS = [
  ['rank', 'Raise the guild to rank S.'],
  ['ash', 'Clear the Crypt of Ash.'],
  ['top', 'Stand first among all the guilds by renown for a week running.'],
  ['boss', 'Win the Ashfall War: Ashgrave the Old Flame, the great dragon, comes against Highmoor with his host once the guild is rank S and the Crypt of Ash is cleared.'],      /* (iq-m5-277, M6.2: built, sim/beasts.js; the dragon never falls to a rival) */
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
  for (const [k] of NEEDS) if (now[k] && !E.met[k]){ E.met[k] = day; E.last = k; feed(g, `A mark of the end game is met: ${needText(E, k).replace(/\.$/, '').replace(/^./, c => c.toLowerCase())}.`); }
  if (NEEDS.every(([k]) => E.met[k])){ E.done = day; feed(g, 'Every mark of the end game is met. The «G»\'s name will outlast the realm itself.'); }
}
const needText = (E, k) => k === 'extra' ? EXTRA[E.extra].text : NEEDS.find(n => n[0] === k)[1];
/* for the journal: [{text, met}] in order, no counts */
export function endMarks(g){ const E = fixEnd(g); if (!E) return []; return NEEDS.map(([k]) => ({key: k, text: needText(E, k), met: !!E.met[k]})); }
