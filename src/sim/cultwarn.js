// The Cult's raids on towns, warned a day ahead (iq-m5-327, the user's sign-off of 21 Nov, C4): once the Ashen Cult's
// threat is 60 or more it may fall on a town in the night (about one day in seven, a third rarer under the crusade fund).
// The raid is decided the day before, on a stream of its own (so the realm's other dice are as they were): its fires are
// seen in the hills near the town, said in the feed and pinned on the notice board, and it falls on that town the next
// night. The Steward may bring the Company there when it is within reach (the rebuilt town's call's reach, sim/works.js
// REBUILD_CALL), and a squad at home on guard or taking contracts may ride out and hold it, as an ally does
// (sim/changes.js heldTogether): it is there for the night by the roads, and fights it for real (iq-m5-411).
import { rng, hashSeed } from './rng.js';
import { workDone } from './workuse.js';
import { DAY, HOUR, dayNo } from './realm.js';
import { PLACES, placeById } from './world.js';
import { cultThreat, crusadeOn, CRUSADE } from './cult.js';
import { pathBetween, legHours } from './company.js';
import { REBUILD_CALL } from './works.js';
import { injured } from './hall.js';
import { orderOf } from './muster.js';
import { withNights, hourOfClock } from './travel.js';
import { nightFight } from './callsquads.js';      // every night on a town one real fight (iq-m5-411)

export const CULT_WARN = {at: 60, odds: .15, here: .35, night: 2, margin: 2};
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
const fixWarn = g => { const C = g.realm.cult || (g.realm.cult = {}); return C; };
/* the warning standing now (for the board, the Steward and the squads), or null */
export const cultWarned = g => { const W = g.realm && g.realm.cult && g.realm.cult.warn; return W && W.day >= dayNo(g) ? W : null; };
/* the hour the warned raid falls: the night of its day */
export const raidHourOf = W => (W.day - 1)*DAY/HOUR + CULT_WARN.night;
/* the day's planning, from sim/changes.js cultRaids: returns the warned raid that falls tonight, or null; and maybe warns
   of tomorrow's */
export function warnDay(g, day){
  const C = fixWarn(g), W = C.warn, due = W && W.day === day ? W : null; if (due) C.warn = null;
  if (C.warn && C.warn.day < day) C.warn = null;
  if (!C.warn && cultThreat(g) >= CULT_WARN.at){ const r = rng(hashSeed('cultwarn', day, g.realm.seed));
    if (r() < CULT_WARN.odds*(crusadeOn(g) ? CRUSADE.towns : 1)){
      const T = g.realm.trip, here = T && T.phase === 'home' ? T.place : null, towns = PLACES.filter(p => p.kind !== 'camp' && p.kind !== 'fair');
      const P = here && placeById(here) && r() < CULT_WARN.here ? placeById(here) : r.pick(towns);
      // the watchtower the guild built (iq-m5-341): its watch sees the fires a night sooner and lights the beacon, so the raid is warned two nights ahead
      const beacon = P && workDone(g, P.id, 'watchtower');
      if (P){ C.warn = {day: day + (beacon ? 2 : 1), place: P.id, said: day, beacon: beacon || undefined}; feed(g, beacon ? `The beacon is lit on the watchtower the guild built at ${P.name}: Cult fires in the hills, two nights off. The Ashen Cult means to fall on it the night after next.` : `Cult fires seen in the hills near ${P.name}. The Ashen Cult means to fall on it tomorrow night.`, {bad: true, urgent: true, cult: true});
        sendSquad(g, C.warn, P); } } }
  return due; }
/* the Steward's steer (sim/company.js stewardNext, beside the rebuilt town's call): to the warned town within reach and in
   time, or to stay there till the night is past */
export function cultSteer(g, from){
  const W = cultWarned(g); if (!W) return null; const P = placeById(W.place); if (!P) return null;
  const H = (g.clock || 0)/HOUR, at = raidHourOf(W); if (H >= at) return null;
  if (from === W.place) return {place: from, wait: true, why: `stays in ${P.name} to stand with it against the Cult tonight`};
  const care = (g.charter || {}).care || 'Balanced', reach = care === 'Push' ? REBUILD_CALL.push : REBUILD_CALL.reach;
  const hrs = legHours(g, pathBetween(from || 'hall', W.place, g)); if (hrs > reach || H + hrs > at - 1) return null;
  return {place: W.place, why: `to stand with ${P.name}: Cult fires were seen in the hills near it`}; }
/* a squad rides out to hold the town (on guard or taking contracts, at home, fit, there before the night) */
function sendSquad(g, W, P){
  const S = g.squads && g.squads.list; if (!S) return; const H = (g.clock || 0)/HOUR, at = raidHourOf(W);
  const ok = S.filter(q => !q.trip && !q.resting && ['guard', 'contracts'].includes(orderOf(q)) && (g.clock || 0) >= (q.readyAt || 0) && q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n])).length >= 3 && !(q.raidCall));
  let best = null; for (const q of ok){ const raw = pathBetween('hall', P.id, g), path = withNights(raw, hourOfClock(g.clock || 0)), hrs = legHours(g, path); if (H + hrs + CULT_WARN.margin > at) continue;
    if (!best || hrs < best.hrs) best = {q, hrs, path}; }
  if (!best) return; const q = best.q, t0 = g.clock || 0, arrive = t0 + best.hrs*HOUR, done = at*HOUR + 2*HOUR, back = legHours(g, pathBetween(P.id, 'hall', g));
  q.trip = {hold: P.id, dest: P.id, party: q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n])), start: t0, arrive, done, end: done + back*HOUR, path: best.path, legs: best.path.legs || null, legsB: null, order: orderOf(q)};
  W.squad = q.id; feed(g, `${q.name} rides out to hold ${P.name} against the Cult tonight.`, {good: true}); }
/* the night, for the squad holding the town: {held, q, o, time} or null (no squad there); fought for real by its own
   heroes' gear, skills and levels against the Cult's raid (sim/callsquads.js nightFight, iq-m5-411: no dice) */
export function squadHolds(g, W){
  const q = W && W.squad != null && g.squads && g.squads.list.find(z => z.id === W.squad); if (!q || !q.trip || q.trip.hold !== W.place) return null;
  const P = placeById(W.place), names = (q.trip.party || q.members).filter(n => g.heroes[n] && !injured(g, g.heroes[n])); q.trip.settled = true; if (!P || !names.length) return null;
  const {held, o, R} = nightFight(g, P, W.day, names, null, q.name, hashSeed('cultwarnhold', W.place, W.day, g.realm.seed));
  q.lastWon = held; if (q.record) q.record[held ? 'won' : 'lost']++;
  return {held, q, o, time: R.time, names}; }
