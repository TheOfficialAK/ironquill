// The Cult's raids on towns, warned a day ahead (iq-m5-327, the user's sign-off of 21 Nov, C4): once the Ashen Cult's
// threat is 60 or more it may fall on a town in the night (about one day in seven, a third rarer under the crusade fund).
// The raid is decided the day before, on a stream of its own (so the realm's other dice are as they were): its fires are
// seen in the hills near the town, said in the feed and pinned on the notice board, and it falls on that town the next
// night. The Steward may bring the Company there when it is within reach (the rebuilt town's call's reach, sim/works.js
// REBUILD_CALL), and a squad at home on guard or taking contracts may ride out and hold it, as an ally does
// (sim/changes.js heldTogether): it is there for the night by the roads, and fights it for real (iq-m5-411).
import { says } from './squadnames.js';
import { rng, hashSeed } from './rng.js';
import { workDone } from './workuse.js';
import { DAY, HOUR, dayNo } from './realm.js';
import { PLACES, placeById } from './world.js';
import { cultThreat, crusadeOn, CRUSADE } from './cult.js';
import { pathBetween, legHours, companyPlace, setNext } from './company.js';
import { REBUILD_CALL } from './works.js';
import { injured } from './hall.js';
import { orderOf } from './muster.js';
import { withNights, hourOfClock } from './travel.js';
import { homeBefore } from './squadway.js';
import { nightFight, callAnswerers } from './callsquads.js';      // every night on a town one real fight (iq-m5-411); who can reach it in time (412)
import { markOwn } from './sentby.js';
import { coldWord } from './puhooks.js';
import { cellNear, heraldWord } from './ashcult.js';
import { gateShut } from './gateshut.js';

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
      const T = g.realm.trip, here = T && T.phase === 'home' ? T.place : null, towns = PLACES.filter(p => p.kind !== 'camp' && p.kind !== 'fair' && !p.late);
      const P = here && placeById(here) && here !== 'barefold' && r() < CULT_WARN.here ? placeById(here) : r.pick(towns);      /* (never Barefold: its people are dead to the Cult) */
      // the watchtower the guild built (iq-m5-341): its watch sees the fires a night sooner and lights the beacon, so the raid is warned two nights ahead
      const beacon = P && workDone(g, P.id, 'watchtower');
      if (P){ const word = !beacon && coldWord(g);      /* (Barefold's word, a night sooner like the beacon; never three nights) */
        C.warn = {day: day + (beacon || word ? 2 : 1), place: P.id, said: day, beacon: beacon || undefined, word: word || undefined}; feed(g, beacon ? `The beacon is lit on the watchtower the guild built at ${P.name}: Cult fires in the hills, two nights off. The Ashen Cult means to fall on it the night after next.` : word ? `Word from the watch at Barefold: the Cult's fires say ${P.name}, two nights off. The Ashen Cult means to fall on it the night after next.` : `Cult fires seen in the hills near ${P.name}. The Ashen Cult means to fall on it tomorrow night.`, {bad: true, urgent: true, cult: true});
        sendSquad(g, C.warn, P); } } }
  return due; }
/* the Steward's steer (sim/company.js stewardNext, beside the rebuilt town's call): to the warned town within reach and in
   time, or to stay there till the night is past */
export function cultSteer(g, from){
  const W = cultWarned(g); if (!W || W.noCo) return null; const P = placeById(W.place); if (!P) return null;      /* (noCo: you took the Company's help back: 439) */
  const H = (g.clock || 0)/HOUR, at = raidHourOf(W); if (H >= at) return null;
  if (from === W.place) return {place: from, wait: true, why: `stays in ${P.name} to stand with it against the Cult tonight`};
  const care = (g.charter || {}).care || 'Balanced', reach = care === 'Push' ? REBUILD_CALL.push : REBUILD_CALL.reach;
  const hrs = legHours(g, pathBetween(from || 'hall', W.place, g)); if (hrs > reach || H + hrs > at - 1) return null;
  return {place: W.place, why: `to stand with ${P.name}: Cult fires were seen in the hills near it`}; }
/* a squad rides out to hold the town (on guard or taking contracts, at home, fit, there before the night) */
function sendSquad(g, W, P){
  const S = g.squads && g.squads.list; if (!S || gateShut(g)) return; const H = (g.clock || 0)/HOUR, at = raidHourOf(W);
  const ok = S.filter(q => !q.trip && !q.resting && ['guard', 'contracts'].includes(orderOf(q)) && (g.clock || 0) >= (q.readyAt || 0) && q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n])).length >= 3 && !(q.raidCall));
  let best = null; for (const q of ok){ const raw = pathBetween('hall', P.id, g), path = withNights(raw, hourOfClock(g.clock || 0)), hrs = legHours(g, path); if (H + hrs + CULT_WARN.margin > at) continue;
    if (!best || hrs < best.hrs) best = {q, hrs, path}; }
  if (!best) return; const q = best.q, t0 = g.clock || 0, arrive = t0 + best.hrs*HOUR, done = at*HOUR + 2*HOUR, back = legHours(g, pathBetween(P.id, 'hall', g));
  q.trip = {hold: P.id, dest: P.id, party: q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n])), start: t0, arrive, done, end: done + back*HOUR, path: best.path, legs: best.path.legs || null, legsB: null, order: orderOf(q)};
  W.squad = q.id; feed(g, `${says(q.name, 'rides out')} to hold ${P.name} against the Cult tonight.`, {good: true}); }
/* the night, for the squad holding the town: {held, q, o, time} or null (no squad there); fought for real by its own
   heroes' gear, skills and levels against the Cult's raid (sim/callsquads.js nightFight, iq-m5-411: no dice) */
export function squadHolds(g, W){
  const q = W && W.squad != null && g.squads && g.squads.list.find(z => z.id === W.squad); if (!q || !q.trip || q.trip.hold !== W.place) return null;
  const P = placeById(W.place), names = (q.trip.party || q.members).filter(n => g.heroes[n] && !injured(g, g.heroes[n])); q.trip.settled = true; if (!P || !names.length) return null;
  const {held, o, R} = nightFight(g, P, W.day, names, null, q.name, hashSeed('cultwarnhold', W.place, W.day, g.realm.seed));
  q.lastWon = held; if (q.record) q.record[held ? 'won' : 'lost']++;
  return {held, q, o, time: R.time, names, own: !!q.trip.own}; }

/* ---------------------------------------------------------------- the notice, and SEND HELP (412, the user 19 Dec: the
   notice of the Cult falling on a town names the town and why; "can I help?": SEND HELP when a squad of the guild, or the
   Company, can reach it before the night). Who can reach it is read by the very machinery an ally's call to hold a town
   uses (sim/callsquads.js callAnswerers: each squad's road from where it is, its hours, who is fit, why it cannot go; the
   Steward's pick the strongest that can be there in time); the Company by the Steward's own reach for a warned town
   (cultSteer above). The Steward suggests (his pick first); the player picks who goes, or nobody (the user, 12 Dec: "always
   allow me to choose"). A squad the warning already sent on its own (sendSquad above, as before) is said, and holds the town
   alone. A squad sent rides out as that one does and fights the night for real (squadHolds). Nobody able: said plainly. */
export const warnTitle = P => `THE CULT FALLS ON ${String((P && P.name) || 'A TOWN').toUpperCase()}`;
/* why the Cult comes, in words: what a raid does, when, and the cell its fires come from, if one is near */
export function warnWhy(g, W){ const P = W && placeById(W.place); if (!P) return '';
  const when = W.day - dayNo(g) >= 2 ? 'the night after next' : W.day > dayNo(g) ? 'tomorrow night' : 'tonight';
  const gate = workDone(g, P.id, 'gatehouse'), C = cellNear(g, P);
  return `Its fires are in the hills near ${P.name}: it means to fall on the town ${when}, ${gate ? 'to burn what lies outside the gate the guild built' : 'to burn its stalls and roofs and loot its granary'}. Prices there will rise and it will be weeks rebuilding unless it is held.${C ? ` The raiders come out of ${C.s.name}, a cell of ${C.H ? heraldWord(C.H) : 'a Herald of the Cult'}.` : ''}`; }
/* the warning as a call to hold a town, for the machinery that reads who can reach it in time */
const warnCall = W => ({n: `cw:${W.day}:${W.place}`, k: 'hold', place: W.place, day: W.day, warn: true});
/* the Company: may it reach the town before the night, by the Steward's own rules for a warned town ({can, why, hours}) */
function companyRow(g, W){ const P = placeById(W.place), from = companyPlace(g), H = (g.clock || 0)/HOUR, at = raidHourOf(W);
  const row = {who: 'company', name: 'The Company', can: false, why: null, hours: null, pick: false};
  if (!from){ row.why = 'out on a contract or on the road: the Steward brings it once it is free, if it is near enough'; return row; }
  if (from === W.place){ row.can = true; row.hours = 0; row.here = true; return row; }
  const care = (g.charter || {}).care || 'Balanced', reach = care === 'Push' ? REBUILD_CALL.push : REBUILD_CALL.reach, hrs = legHours(g, pathBetween(from, W.place, g) || []);
  row.hours = Math.max(1, Math.round(hrs || 0));
  if (!hrs && from !== W.place) row.why = `no road to ${P ? P.name : 'the town'}`;
  else if (hrs > reach) row.why = `${row.hours} hours away, past the Charter's reach for a warned town (${reach} h)`;
  else if (H + hrs > at - 1) row.why = `can't be there in time (${row.hours} h away)`;
  else row.can = true;
  return row; }
/* who can send help: {W, P, rows (the squads, the Steward's pick first), company, sent (a squad already riding), none} or null */
export function warnHelp(g, W){ W = W || cultWarned(g); const P = W && placeById(W.place); if (!P) return null;
  const sent = W.squad != null ? ((g.squads && g.squads.list) || []).find(q => q.id === W.squad && q.trip && q.trip.hold === W.place) || null : null;
  const rows = callAnswerers(g, warnCall(W)).filter(z => z.who === 'squad'), company = companyRow(g, W), can = rows.filter(z => z.can);
  if (sent) for (const z of rows) if (z.can){ z.can = false; z.pick = false; z.why = `${says(sent.name, 'rides')} already: one squad holds a town`; }
  if (!sent && !can.length && company.can) company.pick = true;
  return {W, P, rows, company, sent, none: !sent && !rows.some(z => z.can) && !company.can}; }
/* SEND HELP: who = {squad: id} or {company: true}. Returns null or why not */
export function sendHelp(g, who){ const W = cultWarned(g); if (!W) return 'The Cult\'s raid has passed.'; const V = warnHelp(g, W), P = V && V.P; if (!P) return 'That town is gone.';
  if (who && who.company){ if (!V.company.can) return `The Company cannot: ${V.company.why}.`; if (V.company.here) return `The Company is in ${P.name} already, and stays for the night.`;
    if (!setNext(g, W.place)) return `The Company cannot make for ${P.name}.`; delete W.noCo; feed(g, `The Company makes for ${P.name}, to stand with it against the Cult tonight.`, {good: true}); return null; }
  if (V.sent) return `${says(V.sent.name, 'rides')} for ${P.name} already.`;
  const z = V.rows.find(y => who && y.id === who.squad); if (!z) return 'That squad is no longer in the guild.'; if (!z.can) return `${z.name} cannot go: ${z.why}.`;
  const q = g.squads.list.find(y => y.id === z.id), t0 = g.clock || 0, arrive = z.way.start + z.way.hours*HOUR, done = raidHourOf(W)*HOUR + 2*HOUR;
  const raw = pathBetween(P.id, 'hall', g) || [], back = withNights(raw, hourOfClock(done)), bh = legHours(g, back) || 1;
  const back0 = homeBefore(g, q);      /* (turned from the road: its way home, should it be called back, iq-m5-426) */
  q.trip = markOwn({...(back0 ? {back0} : {}), hold: P.id, dest: P.id, party: z.fit.slice(), start: t0, arrive, done, end: done + bh*HOUR, path: z.way.path, legs: z.way.legs || null, legsB: back.legs || null, order: orderOf(q)});
  W.squad = q.id; feed(g, `${says(q.name, 'rides out')} to hold ${P.name} against the Cult tonight.`, {good: true, squad: q.id}); return null; }
