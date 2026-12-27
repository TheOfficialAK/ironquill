/* Worn gear needs mending (iq-m5-067j; the user, 1 Nov: "gears don't break but gets worn so heroes can't just back to
   back do stuff i guess. reasonably so"). Gear never breaks and never loses anything: a hard fight only leaves it
   dented, notched and torn, and it takes a little time to put right before those heroes take on the next contract.
   - After every contract (the Company's watched or settled while away, and the squads' alike, from sim/guild.js
     settle) each hero who fought gets hours of mending work by how hard it was: the floors fought through, going down,
     a lost fight and a retreat (WEAR). The work is capped, so mending never takes long.
   - The work is done wherever the hero rests, at a pace by who mends it (RATE): the heroes themselves at a dungeon's
     camp; a quarter faster with a master smith's apprentice when the guild employs a master (sim/forge.js); twice as
     fast by a town's smithy or armoury, or the forward camp's travelling smith (also at a dungeon near it, sim/camps.js);
     faster still at Cinderhold's great forge; at the hall by the forge's tier and whoever works it (heroes on smith
     duty, the journeyman, the masters). On the road it goes on slowly by the evening fire.
   - It runs alongside the rest the Company already takes after a contract (the camp rest, a town's stay, the hall's
     rest), so after an ordinary contract it adds nothing; after a hard one a few hours. Only a contract waits for it
     (sim/trip.js: the player's pick and the Steward's alike; sim/squads.js): a walk to a town, the hall or the healers
     never does.
   - Fit to fight (iq-m5-092; the user, 3 Nov: "can we have a threshold for equipment before they actually need to be
     'repaired' otherwise we'd be wasting a lot of time just sitting around waiting for them to mend the equipment"):
     gear with WEAR.fit hours of work or less left (half the cap) is light wear and fit to fight; a contract waits only
     while a hero's work is above it, and only until it falls to it (fitAt, gearHold). The rest is mended as they go: on
     the road by the evening fire (RATE.road), at the camp, town or hall at its pace, and in a dungeon in the lulls
     between fights at the road's slow pace (RATE.delve; no forward camp's smith down there). New wear is added on top
     and capped as before. The hero's line says light wear plainly ("gear: light wear, fit to fight (mended by 16:00)")
     and only a hold reads as one ("gear being mended: ready by 14:00").
   - The repairs bill is as it was (sim/steward.js stewardSettle): gold, booked in the ledger as Repairs.
   State: h.worn = {left: hours of work, at: clock of the last reckoning, rate: hours of work an hour}. Reckoned each
   hour (from sim/camps.js basesHour) and at every contract's end; deterministic, no dice. */
import { DAY, HOUR, siteById } from './realm.js';
import { placeById, PLACES } from './world.js';
import { isCamp, campRepair, theCamp, campGave } from './camps.js';
import { tierOf, smithSpeed, masters } from './forge.js';
import { awayNames, pathBetween, legHours, placeName } from './company.js';
import { worksServices } from './works.js';
import { armouryMend } from './hall.js';      // the Armoury beside the forge (iq-m5-073)
import { touchK } from './touches.js';      // the armoury's finishing touches (the owner, 12 Dec)

export const WEAR = {floor: .22, down: 1, lost: .75, back: .25, cap: 3, fit: 1.5};      // fit: light wear, fit to fight (iq-m5-092: half the cap)      // halved (the user, 2 Nov: "reduce the mending time")      // hours of mending work: each floor fought through, going down, a lost fight, a retreat; at most cap
/* hours of work an hour, by who mends it */
export const RATE = {road: .5, delve: .5, field: 1, kit: 1.25, smith: 2, camp: 2, great: 2.5, hall: 1, forgeTier: .25, hallSmith: .5, hallSmithCap: 1.5};
const SMITH_SVC = ['smithy', 'armoury'];

/* the hours of mending a contract leaves on one hero's gear */
export function wearOf(result, h){
  const R = result || {}; if (!h || h.dead) return 0;
  const w = WEAR.floor*Math.max(1, R.floors || 1) + (h.downed ? WEAR.down : 0) + (R.won ? 0 : WEAR.lost) + (R.fellBack || R.doorBack ? WEAR.back : 0);
  return Math.min(WEAR.cap, Math.round(w*100)/100);
}
/* the hall's pace: the forge's tier and whoever works it */
export function hallRate(g){
  const t = tierOf(g), A = armouryMend(g), K = 1 + touchK(g, 'hallMend'); if (!t) return (RATE.hall + A)*K;      // (the armoury's oiling bench, sim/touches.js)
  return (RATE.hall + RATE.forgeTier*t + Math.min(RATE.hallSmithCap, RATE.hallSmith*smithSpeed(g, awayNames(g))) + A)*K;
}
/* a place's own smiths: a town's smithy or armoury, Cinderhold's great forge */
function townRate(g, p){ const P = placeById(p); if (!P) return 0; const S = (P.services || []).concat(g ? worksServices(g, p) : []);
  return S.includes('forge') ? RATE.great : S.some(s => SMITH_SVC.includes(s)) ? RATE.smith : 0; }
const fieldRate = g => masters(g).length ? RATE.kit : RATE.field;
/* where a hero's gear is mended now, and how fast: {k, rate, by} (by: who mends it, in words) */
export function mendSpot(g, n){
  const T = g.realm && g.realm.trip, inCo = T && [...(T.party || []), ...(T.carry || [])].includes(n);
  const site = id => campRepair(g, {site: id}) !== 1 ? {k: 'camp', rate: RATE.camp, by: 'the forward camp\'s smith'} : {k: 'field', rate: fieldRate(g), by: masters(g).length ? 'the heroes, with a master smith\'s apprentice' : 'the heroes themselves'};
  if (inCo && !(T.phase === 'home' && (T.place || 'hall') === 'hall')){
    if (T.waits && T.phase === 'out' && siteById(T.site)) return site(T.site);      // (camped at the mouth, waiting for a party: sim/bring.js)
    if (T.phase === 'out' || T.phase === 'back') return {k: 'road', rate: RATE.road, by: 'the heroes, by the evening fire'};
    if (T.phase === 'delve') return {k: 'delve', rate: RATE.delve, by: 'the heroes, in the lulls between fights'};      // light wear carried in is patched slowly in a dungeon (iq-m5-092)
    const p = T.place; if (isCamp(p)) return {k: 'camp', rate: RATE.camp, by: 'the forward camp\'s smith'};
    if (placeById(p)){ const r = townRate(g, p); return r ? {k: 'town', rate: r, by: r >= RATE.great ? `the great forge of ${placeById(p).name}` : `the smiths of ${placeById(p).name}`} : {k: 'field', rate: fieldRate(g), by: 'the heroes themselves'}; }
    if (siteById(p)) return site(p);
    return {k: 'field', rate: fieldRate(g), by: 'the heroes themselves'}; }
  const rq = ((g.realm && g.realm.rejoin) || []).find(q => q.name === n); if (rq) return rq.phase === 'mend' || rq.phase === 'wait' ? {k: 'field', rate: RATE.field, by: 'their own hands'} : {k: 'road', rate: RATE.road, by: 'their own hands, by the fire'};
  const q = ((g.squads && g.squads.list) || []).find(z => z.trip && (z.trip.party || z.members).includes(n)); if (q) return {k: 'road', rate: RATE.road, by: 'the squad, by the evening fire'};
  const r = hallRate(g); return {k: 'hall', rate: r, by: tierOf(g) && r > RATE.hall ? 'the hall\'s forge' : 'the heroes, at the hall'};
}
/* bring a hero's mending up to now, at the pace of where they were; then set the pace of where they are */
function reckon(g, n, h){
  const W = h.worn; if (!W) return; const now = g.clock || 0;
  W.left = Math.max(0, W.left - Math.max(0, now - (W.at || now))/HOUR*(W.rate || RATE.field)); W.at = now;
  if (W.left <= 1e-6){ if (W.k === 'camp') campGave(g, 'fixed'); delete h.worn; return; }      // (mended by the forward camp's smith: counted on the camp, 12 Dec)
  { const sp = mendSpot(g, n); W.rate = sp.rate; if (sp.k === 'camp') W.k = 'camp'; else delete W.k; }
}
/* a contract has ended (sim/guild.js settle): the party's gear takes its wear */
/* road-hardened (iq-m5-170, a fight affix of boots and gloves): the share by which a hero's gear wears slower, capped */
export function roadHard(h){ let v = 0; for (const it of Object.values((h && h.gear) || {})) for (const a of (it && it.affixes) || []) if (a.st === 'road') v += a.v; return Math.min(.5, v); }
export function wearAfter(g, run){
  const R = run && run.result; if (!R || !g.heroes) return;
  // everyone's mending brought up to now first: a contract settled while away moves the clock on by its length, and those
  // not in it (a squad, the hall) were left unreckoned until the next hour (iq-m5-069: the policing's late guild, seed 7077)
  wearHour(g);
  for (const h of run.heroes || []){ const H = g.heroes[h.name]; if (!H || h.dead) continue; const w = wearOf(R, h)*(1 - roadHard(H))*(1 - touchK(g, 'wearLess')); if (w <= 0) continue;      // (road-hardened gear wears slower, iq-m5-170)
    reckon(g, h.name, H); const W = H.worn || (H.worn = {left: 0, at: g.clock || 0, rate: RATE.field});
    W.left = Math.min(WEAR.cap, Math.round((W.left + w)*100)/100); W.at = g.clock || 0; W.rate = mendSpot(g, h.name).rate; W.from = run.squadName ? 'squad' : 'company'; }
}
/* every hour (sim/camps.js basesHour): each hero's mending reckoned, at the pace of where they are now */
export function wearHour(g){ for (const [n, h] of Object.entries(g.heroes || {})) if (h.worn) reckon(g, n, h); }
/* the clock time a hero's gear is mended (0: nothing to mend) */
export function mendedAt(g, n){ const h = g.heroes && g.heroes[n], W = h && h.worn; if (!W || !(W.left > 1e-6)) return 0;
  const now = g.clock || 0, left = Math.max(0, W.left - Math.max(0, now - (W.at || now))/HOUR*(W.rate || RATE.field)); return left <= 1e-6 ? 0 : now + left/(W.rate || RATE.field)*HOUR; }
/* the clock time the last of these heroes' gear is fit to fight (0: all ready): what holds a contract (iq-m5-092: only
   work above WEAR.fit, and only until it falls to it; the rest is mended as they go) */
export function gearHold(g, names){ let t = 0; for (const n of names || []) t = Math.max(t, fitAt(g, n)); return t > (g.clock || 0) ? t : 0; }
export const isWorn = (g, n) => mendedAt(g, n) > (g.clock || 0);
/* the clock time a hero's gear is fit to fight: its work falls to WEAR.fit at the pace it is mended now (0: fit already;
   iq-m5-092) */
export function fitAt(g, n){ const h = g.heroes && g.heroes[n], W = h && h.worn; if (!W || !(W.left > WEAR.fit + 1e-6)) return 0;
  const now = g.clock || 0, rate = W.rate || RATE.field, left = Math.max(0, W.left - Math.max(0, now - (W.at || now))/HOUR*rate);
  return left <= WEAR.fit + 1e-6 ? 0 : now + (left - WEAR.fit)/rate*HOUR; }
/* is this hero's gear worn past fit, so it would hold a contract */
export const heldByGear = (g, n) => fitAt(g, n) > (g.clock || 0);
/* "14:00", or "tomorrow 02:00": the hour it is done, rounded up */
export function readyWord(g, t){ const hr = Math.ceil(t/HOUR - 1e-6), clockHr = Math.floor((g.clock || 0)/HOUR), day = Math.floor(hr/24) - Math.floor(clockHr/24);
  return `${day > 0 ? 'tomorrow ' : ''}${String(hr % 24).padStart(2, '0')}:00`; }
/* the hero line: "gear being mended: ready by 14:00" when it holds a contract, "gear: light wear, fit to fight (mended by
   16:00)" when it does not (iq-m5-092), or null */
export function wornLine(g, n){ const t = mendedAt(g, n), now = g.clock || 0; if (!(t > now)) return null; const f = fitAt(g, n);
  return f > now ? `gear being mended: ready by ${readyWord(g, f)}` : `gear: light wear, fit to fight (mended by ${readyWord(g, t)})`; }
/* the Company's line: its gear being mended and when it is ready, or null */
export function companyWornLine(g){ const T = g.realm && g.realm.trip; if (!T) return null; const t = gearHold(g, T.party || []); return t ? `gear being mended: ready by ${readyWord(g, t)}` : null; }

/* ------------------------------------------------------------------ the smith's detour (iq-m5-069)
   The user, 2 Nov: "yes" to the Steward taking the Company to a town's smith after a very hard fight. When a contract
   leaves the worst-worn member of the Company more than DETOUR.share of the most mending a fight can leave (WEAR.cap),
   and a smith is close (a town's smithy or armoury, Cinderhold's great forge, or the forward camp's smith), the Steward
   breaks camp and goes there first when the way there, the rest and the mending there and the road on to the next
   contract are quicker than resting and mending at the dungeon's camp and going straight on (hours compared; the road's
   own slow mending counted; the rest still due at the camp is taken at the smith's instead). Decided once, as the
   contract ends (sim/trip.js tripBack), by sim/company.js stewardNext, which asks only when nothing comes first (the hall
   threatened, the wounded, a quest, a feast) and the Company would otherwise take a contract next; also when it is ready
   to set out with gear still being mended. Never over the player's pick (the Steward only says it would be quicker:
   sim/trip.js pickWait, pickWhen). The repairs bill is unchanged; under the Save Purse only a way there with no fare.
   Squads mend where they are. Reads only. */
export const DETOUR = {share: 1/3, reach: 8, gain: 0};      // (the user, 2 Nov: 'you decide': a third of the cap, and no slower) the worn share of WEAR.cap; the most hours to the smith; the least hours saved
/* hours of mending work a hero has left at clock t, at the pace they are mending now */
const workAt = (g, n, t) => { const W = g.heroes && g.heroes[n] && g.heroes[n].worn; return W ? Math.max(0, W.left - Math.max(0, t - (W.at || t))/HOUR*(W.rate || RATE.field)) : 0; };
/* the smiths the Company could go to: [{place, rate, by}] (by: the words for who mends it) */
function smiths(g){ const out = [];
  for (const P of PLACES){ const r = townRate(g, P.id); if (r) out.push({place: P.id, rate: r, by: r >= RATE.great ? `the great forge at ${P.name}` : `the smith at ${P.name}`}); }
  const C = theCamp(g); if (C) out.push({place: C.id, rate: RATE.camp, by: 'the forward camp\'s smith'});
  return out; }
/* is the Company's gear worn enough for the Steward to think of a smith: the worst member's work left at clock t */
export const worstWork = (g, names, t) => Math.max(0, ...(names || []).map(n => workAt(g, n, Math.max(g.clock || 0, t || 0))));
export const detourAbove = () => Math.max(WEAR.fit, WEAR.cap*DETOUR.share);      // (iq-m5-092: light wear never sends the Company to a smith)
export const wornEnough = (g, names, t) => worstWork(g, names, t) > detourAbove();
/* where the Steward would take the Company to have its gear mended before the contract at next (a site id, or null when
   not known), from place; o.until: when the rest at the camp here would end (clock), o.rest: the rest taken on arrival
   instead (hours). {place, by, why, hours, saves, rest} or null */
export function smithDetour(g, place, names, next, o){
  if (!place || place === 'hall' || isCamp(place) || !names || !names.length || !g.heroes) return null;
  const t = g.clock || 0, work = names.map(n => workAt(g, n, t)), worst = Math.max(0, ...work);
  if (worst <= detourAbove()) return null;
  if (placeById(place) && townRate(g, place) >= RATE.smith) return null;      // smiths here already
  const rateHere = Math.max(RATE.road, ...names.map(n => mendSpot(g, n).rate));
  if (rateHere >= RATE.smith) return null;      // the forward camp's smith already works on it here
  const O = o || {}, campLeft = Math.max(0, ((O.until || 0) - t)/HOUR), restThere = campLeft > 0 ? (O.rest || 0) : 0;
  const on = id => next && id !== next ? legHours(g, pathBetween(id, next, g)) : 0;
  // (iq-m5-092: the Company waits only for the work above WEAR.fit, here and at the smith; the rest is mended as it goes)
  const stay = Math.max(campLeft, ...work.map(w => Math.max(0, w - WEAR.fit)/rateHere)) + on(place), save = (g.charter || {}).purse === 'Save';
  let best = null;
  for (const S of smiths(g)){ if (S.place === place) continue;
    const path = pathBetween(place, S.place, g), h = legHours(g, path); if (!(h > 0) || h > DETOUR.reach || (save && path.fare > 0)) continue;
    const there = Math.max(restThere, ...work.map(w => Math.max(0, w - h*RATE.road - WEAR.fit)/S.rate)), go = h + there + on(S.place);
    if (go <= stay - DETOUR.gain && (!best || go < best.go)) best = Object.assign({go, hours: h}, S); }
  if (!best) return null;
  const s = siteById(place), from = s ? s.name.replace(/^The /, 'the ') : placeName(place);
  return {place: best.place, by: best.by, hours: best.hours, rest: restThere > 0, saves: Math.round((stay - best.go)*10)/10, why: `to ${best.by} to mend its gear after ${from}, then on`};
}

/* the continuity engine's checks (sim/continuity.js): nobody sets out on a contract with gear worn past fit (light wear,
   WEAR.fit or less, goes along and is mended as they go: iq-m5-092), nobody is held at rest for a contract by light wear,
   and mending never holds anyone for long */
export function wearFaults(g){
  const out = [], now = g.clock || 0, T = g.realm && g.realm.trip;
  // worn gear is only ever taken on at a contract's end and must be mended before the next one, so nobody on the way to
  // or inside a contract may still have mending left
  if (T && T.kind === 'contract' && (T.phase === 'out' || T.phase === 'delve')) for (const n of T.party || []) if (fitAt(g, n) > (T.start || 0) + 60) out.push(`${n} set out for a contract with gear worn past fit to fight`);
  for (const q of (g.squads && g.squads.list) || []){ const S = q.trip; if (!S || S.recalled || now >= S.done) continue; for (const n of S.party || []) if (!(S.riders || []).includes(n) && fitAt(g, n) > (S.start || 0) + 60) out.push(`${n} set out with ${q.name} with gear worn past fit to fight`); }
  // held at rest for its gear (sim/trip.js T.gearWait) while every member's is fit to fight: light wear never holds (iq-m5-092)
  // (sim/trip.js tripStep lets it go the moment it is: a readyAt set by the gear's hold, T.readyAt <= T.gearWait)
  if (T && T.phase === 'home' && T.gearWait && now < (T.readyAt || 0) - 60 && T.readyAt <= T.gearWait + 1){ const P = (T.party || []).filter(n => g.heroes[n]);
    if (P.length && !gearHold(g, P)) out.push(`the Company is held for its gear though ${P.length > 1 ? 'all of it is' : 'it is'} fit to fight`); }
  for (const [n, h] of Object.entries(g.heroes || {})){ const W = h.worn; if (!W) continue;
    if (!(W.left >= 0) || W.left > WEAR.cap + 1e-6) out.push(`${n}'s gear has ${W.left} hours of mending`);
    if (!(W.rate > 0)) out.push(`${n}'s gear is mended at no pace at all`);
    else if (W.left/W.rate > 2*WEAR.cap/RATE.road) out.push(`${n}'s gear would take over ${Math.round(W.left/W.rate)} hours to mend`);
    // (against the realm's last hourly round, not the clock: a contract settled by the summary model moves the clock on
    // its whole length at once and the hours' round catches up on the next advance; iq-m5-072)
    const round = g.realm && g.realm.lastHour != null ? Math.min(now, (g.realm.lastHour + 1)*HOUR) : now;
    if (round - (W.at || 0) > HOUR*2.01) out.push(`${n}'s mending has not been reckoned for ${Math.round((round - W.at)/HOUR)} hours`); }
  return out;
}

export const WEAR_TIPS = {
  worn: {title: 'Gear being mended', what: `A hard fight dents armour and notches blades; nothing breaks or is lost. Light wear (${WEAR.fit} hours of mending or less) is fit to fight; worse is mended down to it before a contract. The time shown is when they are ready.`,
    forWhat: 'Knowing when the Company or a squad can take its next contract.',
    how: `Floors fought, a hero going down, a lost fight and a retreat wear it. Only work above ${WEAR.fit} hours holds a contract; the rest is mended as they go. A smith mends it faster; a walk to a town never waits for it.`},
  mending: {title: 'Mending gear', what: `Hours of work to put worn gear right, ${WEAR.cap} at most after the hardest fight; ${WEAR.fit} or less is light wear, fit to fight. The heroes do it themselves at a dungeon's camp; a smith does it twice as fast.`,
    forWhat: 'Why the Company sometimes rests a little longer after a hard contract.',
    how: `Done wherever the heroes are. Only work above ${WEAR.fit} hours holds a contract. Sooner at the hall's Forge with a smith, a town's smithy or armoury, a forward camp, or with a master smith; after a very hard fight the Steward may go to one.`}};
export { DAY };
