/* The Steward's hand on the hall (round 3, signed off 28 Oct): "The Steward builds rooms and hires recruits by the
   Charter's Purse, with gold sinks (hero wages, hall upkeep, repairs) shown on the Guild screen, and a Charter switch
   to keep building in the player's hands."
   Once a day (stewardDay, next to the other daily functions): every hero's wage and the hall's upkeep are paid; then,
   while the Charter lets it (g.charter.stewardBuilds), the Steward starts the next room the Purse wants when the coffers
   cover it with a reserve to spare, and hires a recruit (at most one a week) when the barracks has a bed and the guild
   lacks a calling. After each contract (stewardSettle, from settle) the Company's gear is mended for a small fee.
   Every coin in and out is kept in a week of day books (g.realm.steward.days) for the Guild screen. Nothing here rolls
   dice, and none of it touches a contract, so replays stay exact. */
import { whole } from './numfmt.js';
import { stewardWanted, recruitFit } from './wanted.js';      // the squads' wanted list (the owner, 14 Dec)
import { commissionsDay } from './commissions.js';
import { subsDay } from './subclasses.js';
import { isFront, isHealer, fillCls } from './classes.js';
import { ROOMS, projectCost, canAfford, startProject, rosterCap, guildBeds, oldBeds, autoBeds, HIRE_PAST, tierOpen, tierRank, LODGINGS, hire, guildLevel, maxTier, armouryBill, FIVE_TIER } from './hall.js';
import { loyaltyDay } from './loyalty.js';      // loyalty (M6.6)
import { knack } from './muster.js';
import { powerAt, dayNo, mapReach, rankIndex, gradeOfLevel, roman, RANKS } from './realm.js';
import { MATERIALS } from './items.js';
import { guardWage } from './vault.js';
import { the } from './words.js';
import { books, page, spend, addInto, period } from './ledger.js';
import { campRepair, campGave } from './camps.js';
import { stewardCourier } from './couriers.js';
import { pendingRecruits } from './services.js';
import { placeName } from './company.js';
import { hhFx, householdWages, householdDay } from './household.js';
import { treasuryDay } from './treasuryhub.js';
import { titleOn, fairOn, GATHER } from './houses.js';
import { PURSE } from './muster.js';      // the squads' purses (iq-m5-173)      // Knight-Captain of Varrow (Treasury II, P1)
import { commCost } from './forge.js';      // the Company's next piece (iq-m5-201)
import { setsDay, wireSets } from './sets.js';      // item sets (iq-m5-217)
import { gearSpot } from './gear.js';
import { nameHeld } from './naming.js';
import { bedsFull, bedsFullWords } from './beds.js';      // every bed taken: how many short and the quickest beds to add (12 Dec)

/* the tuning: a hero's wage is about three times a guard's post pay, and grows with the hero's level as the gold found
   does; a day's upkeep is 0.25% of what the built rooms cost, more as the guild rises (servants, stores and prices at its
   level: x0.9 at level 1, x1.8 at level 50, x3.6 at level 90); mending is half a percent of each worn piece's power,
   twice that for a hero who went down */
export const STEWARD_TUNE = {wage: 40, upkeep: .0025, upRise: 3, repair: .005};
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const money = n => whole(n);

export function fixSteward(g){
  const R = g.realm; if (!R) return null;
  const S = books(g);      // the day books and the ledger's running balance (sim/ledger.js)
  if (g.charter && g.charter.stewardBuilds === undefined) g.charter.stewardBuilds = true;
  return S;
}
/* today's page in the day book (the ledger keeps the pages: sim/ledger.js) */
function book(g){ fixSteward(g); return page(g); }

/* ---------------------------------------------------------------- the sinks */
/* the level the Company works at: the best four heroes */
const topLevel = g => { const l = Object.values(g.heroes || {}).map(h => h.lv || 1).sort((a, b) => b - a).slice(0, 4); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 1; };
/* a hero's daily wage by level (guards are paid their guard wage in vault.js; the Steward tops it up to this) */
const LOYAL_API = g => ({squadOf: n => ((g.squads && g.squads.list) || []).find(q => (q.members || []).includes(n)) || null,
  captainOf: n => { const q = ((g.squads && g.squads.list) || []).find(z => (z.members || []).includes(n)); const c = q && g.heroes[q.leader]; return !!(c && q.leader !== n && knack(c) >= .7); },
  spend, wage: h => heroWage(h), reserve});
export const heroWage = h => Math.max(2, Math.round(STEWARD_TUNE.wage * powerAt(h.lv || 1) / 720));
/* the retainer (iq-m5-163, the guild growth's D1, signed off 7 Nov): a hero at home outside the Company and outside a squad
   draws half a wage while they train, guard, build or rest. The Company's members, anyone out with it as a stand-in or
   carried with it, the squads' members, a hero lent to another guild or on a journey of their own draw the full wage */
export const RETAINER = .5;
export function working(g){ const W = new Set(((g.company && g.company.members) || []).filter(n => g.heroes && g.heroes[n])), R = g.realm || {}, T = R.trip || {};
  for (const n of (T.party || []).concat(T.carry || [])) W.add(n);
  for (const q of (g.squads && g.squads.list) || []) if (!q.resting || q.trip) for (const n of q.members || []) W.add(n);      // (a squad home from a loss with an empty purse rests on half a wage, iq-m5-173)
  for (const L of R.loans || []) W.add(L.name);
  for (const q of R.rejoin || []) W.add(q.name);
  return W; }
/* who is on the retainer today: every hero not working (the heroes' names) */
export const onRetainer = g => { const W = working(g); return Object.keys(g.heroes || {}).filter(n => !W.has(n)); };
const owed = (h, half) => { const w = half ? Math.round(heroWage(h)*RETAINER) : heroWage(h); return h.duty === 'guard' ? Math.max(0, w - guardWage(h)) : w; };
/* each hero's wage today: {name: gold} */
export function wagesOf(g){ const W = working(g), out = {}; for (const [n, h] of Object.entries(g.heroes || {})) out[n] = owed(h, !W.has(n)); return out; }
export const wagesDue = g => Object.values(wagesOf(g)).reduce((a, w) => a + w, 0);
/* squads pay their own way (iq-m5-173, the guild growth's D1, signed off 7 Nov): a squad's members are paid from its own
   purse (its takings, kept in sim/squads.js) first, and the guild pays only what the purse cannot; a purse holds at most
   PURSE.days of its wages, the rest going on the squad's own kit and keep. squadPays: {name: gold the purse pays today} */
export function squadPays(g, due){ const out = {}; due = due || wagesOf(g);
  for (const q of ((g.squads && g.squads.list) || []).slice().sort((a, b) => a.id - b.id)){ let p = Math.max(0, q.purse || 0);
    for (const n of q.members || []){ const w = due[n] || 0, t = Math.min(p, w); if (t > 0){ out[n] = t; p -= t; } } }
  return out; }
/* what the guild itself pays in wages today (the reserve reads it) */
export const guildWagesDue = g => { const due = wagesOf(g), P = squadPays(g, due); return Object.entries(due).reduce((a, [n, w]) => a + w - (P[n] || 0), 0); };
/* the hall's upkeep: 0.25% a day of what every built tier cost, by the level of the guild's best four */
/* the lodgings' upkeep (iq-m5-201, the G2 follow-up, the user's answer of 8 Nov: lowered while the gold was still drained):
   the barracks' tiers IV and V and the four lodgings are kept at half the rate of the other rooms (their cost counted at
   LODGE_UPKEEP); bunks and lofts cost less to keep than a forge or a chapel */
export const LODGE_UPKEEP = .5;
export function upkeepDue(g){
  let s = 0; for (const [id, t] of Object.entries(g.rooms || {})) for (let i = 0; i < Math.min(t || 0, maxTier(id)); i++) s += ROOMS[id].cost[i][0]*(ROOMS[id].lodging || (id === 'barracks' && i >= 3) ? LODGE_UPKEEP : 1);
  return Math.round(s * STEWARD_TUNE.upkeep * (.6 + STEWARD_TUNE.upRise * powerAt(topLevel(g)) / 720) * hhFx(g).upkeep * (titleOn(g, 'varrow') ? .95 : 1));      // the household's novices keep the hall for less (sim/household.js); Varrow's granaries (the guild's title, sim/houses.js)
}
/* what the Steward never spends below: a week of wages (the household's too) and upkeep, and the Company's fares */
export const reserve = g => Math.round(7 * (guildWagesDue(g) + householdWages(g) + upkeepDue(g)) + 150 + 600 * powerAt(guildLevel(g)) / 720);
wireSets({gearSpot, reserve});      /* the sets' forge work reads where a hero is and the reserve (iq-m5-303) */

/* a contract is settled: its gold is income, and the Company's gear goes to be mended (squads mend their own) */
export function stewardSettle(g, run){
  if (!g.realm || !run || !run.result) return; const b = book(g);
  b.inc += Math.max(0, run.result.gold || 0);
  if (run.squadName) return;
  let cost = 0;
  for (const h of run.heroes || []) for (const it of Object.values(h.gear || {})) if (it && it.power) cost += it.power * STEWARD_TUNE.repair * (h.downed ? 2 : 1);
  { const k = campRepair(g, run); if (k < 1) campGave(g, 'saved', Math.round(cost*armouryBill(g)*(1 - k))); }      // what the forward camp's smith saved on it (12 Dec)
  cost = Math.min(Math.round(cost*campRepair(g, run)*armouryBill(g)), Math.max(0, g.gold)); if (cost > 0){ spend(g, cost, 'repairs'); b.repairs += cost; }      // (armouryBill: the Armoury's racks keep spare gear in order, iq-m5-073)
}

/* ---------------------------------------------------------------- what to build next */
/* the order each Purse builds in: [room, tier] */
const ORDER = {
  Build: [['barracks', 1], ['tavern', 1], ['infirmary', 1], ['yard', 1], ['chapel', 1], ['forge', 1], ['vault', 1], ['barracks', 2], ['tavern', 2], ['archive', 1], ['trophy', 1], ['infirmary', 2], ['yard', 2], ['chapel', 2], ['forge', 2], ['armoury', 1], ['vault', 2],
    ['barracks', 3], ['archive', 2], ['trophy', 2], ['tavern', 3], ['infirmary', 3], ['yard', 3], ['chapel', 3], ['forge', 3], ['armoury', 2], ['vault', 3], ['archive', 3], ['trophy', 3], ['armoury', 3], ['vault', 4], ['vault', 5]],
  Arm: [['barracks', 1], ['forge', 1], ['tavern', 1], ['infirmary', 1], ['yard', 1], ['vault', 1], ['barracks', 2], ['forge', 2], ['armoury', 1], ['yard', 2], ['tavern', 2], ['archive', 1], ['infirmary', 2], ['chapel', 1], ['trophy', 1],
    ['barracks', 3], ['forge', 3], ['armoury', 2], ['yard', 3], ['vault', 2], ['archive', 2], ['infirmary', 3], ['tavern', 3], ['chapel', 2], ['trophy', 2], ['vault', 3], ['archive', 3], ['chapel', 3], ['trophy', 3], ['armoury', 3], ['vault', 4], ['vault', 5]],
  Save: [['barracks', 1], ['tavern', 1], ['infirmary', 1], ['vault', 1], ['forge', 1], ['yard', 1], ['barracks', 2], ['vault', 2], ['infirmary', 2], ['tavern', 2], ['chapel', 1], ['archive', 1], ['trophy', 1], ['yard', 2], ['forge', 2], ['armoury', 1],
    ['vault', 3], ['barracks', 3], ['infirmary', 3], ['yard', 3], ['tavern', 3], ['chapel', 2], ['archive', 2], ['trophy', 2], ['forge', 3], ['armoury', 2], ['vault', 4], ['chapel', 3], ['archive', 3], ['trophy', 3], ['armoury', 3], ['vault', 5]]};
/* the barracks' tiers 4 and 5 and the lodgings (iq-m5-163) come after every other room in each Purse's order, each lodging
   once rank opens it, so the first two hundred days build as they did */
const BEDS_WANT = 2;
const LATE_MARGIN = 2.5;
const BEDS_ORDER = [['barracks', 4], ['barracks', 5], ['bunkhouse', 1], ['bunkhouse', 2], ['captains', 1], ['bunkhouse', 3], ['captains', 2], ['longbarracks', 1], ['captains', 3], ['longbarracks', 2], ['keep', 1], ['longbarracks', 3], ['keep', 2], ['keep', 3], ['bunkhouse', 4], ['bunkhouse', 5],
  ['dormer', 1], ['dormer', 2], ['dormer', 3], ['dormer', 4], ['dormer', 5]];      /* (the Bunkhouse's tiers IV and V and the Dormer House, 12 Dec: last, so every earlier order holds; while every bed is taken the cheapest of them goes first, wishList) */
/* tiers IV and V of every room (iq-m5-218, G3) come late too, after every room's tier III, woven between the beds: the
   rooms each Purse leans on first (Build the tavern and the yard, Arm the forge and the armoury, Save the infirmary and
   the chapel), every tier IV before any tier V */
const LATE_ROOMS = {Build: ['tavern', 'yard', 'infirmary', 'chapel', 'archive', 'trophy', 'forge', 'armoury'], Arm: ['forge', 'armoury', 'yard', 'infirmary', 'archive', 'tavern', 'chapel', 'trophy'],
  Save: ['infirmary', 'chapel', 'tavern', 'yard', 'archive', 'forge', 'armoury', 'trophy']};
for (const k of Object.keys(ORDER)){ const late = [...LATE_ROOMS[k].map(id => [id, 4]), ...LATE_ROOMS[k].map(id => [id, 5])], out = [];
  for (let i = 0; i < Math.max(late.length, BEDS_ORDER.length); i++){ if (BEDS_ORDER[i]) out.push(BEDS_ORDER[i]); if (late[i]) out.push(late[i]); }
  ORDER[k].push(...out); }
/* how much more than the price the Purse wants in the coffers before it builds */
const MARGIN = {Build: 1, Arm: 1.5, Save: 3};
const REACH = [2, 4, 6, 8];
/* the Map Room gates progression (the grades the guild can find): the grade the guild needs charted now, and soon */
function mapNeed(g){
  const ri = rankIndex(g.realm.rank), lv = topLevel(g), ready = RANKS[ri + 1] && (g.realm.renown || 0) >= RANKS[ri + 1][1],     // renown enough for the next rank: its proving clear needs the next grade
    now = Math.min(8, Math.max(ri + 1 + (ready ? 1 : 0), gradeOfLevel(lv))), soon = Math.min(8, Math.max(ri + 2, gradeOfLevel(lv + 3)));
  const tier = REACH.findIndex(r => r >= soon);
  return {urgent: mapReach(g) < Math.min(8, now), tier: tier < 0 ? 3 : tier, grade: soon};
}
const raidsThreaten = g => { const R = g.realm.raids || {}, L = R.last; return !!(R.plan || (L && !L.won && dayNo(g) - (L.day || 0) < 10)); };
/* the Steward's list for today: the next tier of each room the Purse wants, most wanted first */
export function wishList(g){
  const purse = (g.charter || {}).purse || 'Arm', rooms = g.rooms || {}, out = [], has = (id, t) => (rooms[id] || 0) >= t;
  const add = (id, t, why, urgent) => { if (has(id, t) || (rooms[id] || 0) + 1 !== t || t > maxTier(id) || !tierOpen(g, id, t) || out.some(o => o.room === id) || (g.project && g.project.room === id)) return; out.push({room: id, tier: t, why, urgent: !!urgent}); };
  const M = mapNeed(g);
  if (M.urgent) for (let t = (rooms.maproom || 0) + 1; t <= M.tier; t++) add('maproom', t, `the Company has outgrown the charted sites, and the Map Room will chart them up to Grade ${roman(REACH[t])}`, true);
  if (raidsThreaten(g)) add('vault', (rooms.vault || 0) + 1, 'raiders have their eye on the hall');
  const basics = has('barracks', 1) && has('infirmary', 1);
  for (const [id, t] of ORDER[purse] || ORDER.Arm){
    if (basics && (rooms.maproom || 0) < M.tier) add('maproom', (rooms.maproom || 0) + 1, `so the Company can find contracts up to Grade ${roman(REACH[(rooms.maproom || 0) + 1])}`);
    if (id === 'trophy' && (g.trophies || []).length < 2) continue;
    add(id, t, '');
  }
  if ((rooms.maproom || 0) < M.tier) add('maproom', (rooms.maproom || 0) + 1, `so the Company can find contracts up to Grade ${roman(REACH[(rooms.maproom || 0) + 1])}`);
  // the new beds (iq-m5-163) wait until every other room the Purse wants is built: they never jump ahead of a dearer room
  // the coffers are still filling for
  // and only when the beds are nearly full (BEDS_WANT free or fewer): a bed nobody can be carried in is upkeep for nothing
  const isBeds = o => LODGINGS.includes(o.room) || (o.room === 'barracks' && o.tier > 3), isLate = o => isBeds(o) || o.tier > 3;      // (iq-m5-218: tiers IV and V of the rooms are late too)
  const list = out.some(o => !isLate(o)) ? out.filter(o => !isLate(o)) : guildBeds(g) - Object.keys(g.heroes || {}).length - pendingRecruits(g).length > BEDS_WANT ? out.filter(o => !isBeds(o))
    : out.some(isBeds) ? out.filter(isBeds) : out;      // (iq-m5-218: beds wanted come before any tier IV or V, so the roster grows as G1 and G2 measured it)
  // every bed taken (the player, 12 Dec: "i meant reach to get MORE beds easier"): the cheapest of the beds the Purse would
  // raise (a lodging's next tier or the Barracks' IV and V) goes first, ahead of the rooms, still only from gold over the
  // reserve (ownPlan); the rest keep their order
  if (bedsFull(g, pendingRecruits(g).length)){ const bc = o => { const c = projectCost(g, o.room, null); return c ? [c.gold, c.days] : [Infinity, Infinity]; };
    const quick = out.filter(isBeds).map(o => [o, bc(o)]).sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1])[0];
    if (quick) return [Object.assign({}, quick[0], {why: quick[0].why || 'every bed is taken'}), ...list.filter(o => o !== quick[0])]; }
  return list;
}
/* salvage is the only source of grave essence and ember shards, and the Arm Purse sells the epics that give them: when the
   salvage pile is short, the Steward sends to the Greywater merchants for the rest at two and a half times their worth */
export const MAT_PRICE = {scrap: 25, dust: 60, essence: 150, ember: 375};
/* what a material costs the guild now: the household's clerks bargain it down a little (sim/household.js) */
export const matPrice = (g, k) => Math.round((MAT_PRICE[k] || 0) * hhFx(g).mat * (fairOn(g) ? GATHER.matK : 1));      // (the Harvest Fair's stalls, a fifth less while it is on: sim/houses.js, iq-m5-404)
const shortOf = (g, c) => { const o = {}; for (const k in c.mats){ const n = c.mats[k] + (c.extra[k] || 0) - (g.materials[k] || 0); if (n > 0) o[k] = n; } return o; };
/* what the Steward would start next and what it needs in the coffers first: {room, tier, cost, want, why, urgent, buy} */
export function stewardPlan(g){
  if (!g.realm) return null; { const q = queuePlan(g); if (q) return q; }      // the player's queue first (iq-m5-144)
  return ownPlan(g); }
/* the Steward's own pick by the Purse (the queue empty) */
export function ownPlan(g){
  if (!g.realm) return null; const purse = (g.charter || {}).purse || 'Arm', res = reserve(g), opts = {materials: purse !== 'Arm' || (g.materials.scrap || 0) > 200};      // Arm keeps salvage for the forge until the pile is large
  let first = null;
  const W0 = g.projWas;
  for (const w of wishList(g)){ if (W0 && W0.room === w.room && dayNo(g) - W0.day < 7) continue;      /* (you called it off lately: 439) */
    const c = projectCost(g, w.room, opts); if (!c) continue;
    const short = shortOf(g, c), buy = Object.entries(short).reduce((a, [k, n]) => a + n*matPrice(g, k), 0), cost = c.gold + buy;
    const want = res + Math.round(cost * (w.urgent ? Math.min(1.2, MARGIN[purse] || 1.5) : MARGIN[purse] || 1.5) * (w.tier > 3 && !LODGINGS.includes(w.room) && w.room !== 'barracks' && w.room !== 'vault' ? LATE_MARGIN : 1));      // (iq-m5-218: a tier IV or V only from gold well to spare, so hiring and the beds keep their pace)
    const p = Object.assign({}, w, {cost, gold: c.gold, short, buy, want, opts, ok: g.gold >= want});
    if (!first) first = p;
    if (p.ok) return p;
    if (w.urgent) return p;           // saving up for what the guild needs most
  }
  return first;
}

/* ---------------------------------------------------------------- the player's build queue (iq-m5-144, the user's point 15)
   "The player can queue builds (rooms) as well as letting the Steward choose." g.hallQueue: [{room, tier}], in the
   player's order, each a room's next tier (or one after it). The Steward builds from it first, by the Purse's way of
   paying (salvage under Build, sim/hall.js projectCost; short materials sent for at MAT_PRICE) and never below the
   reserve; only when it is empty does the Steward fall back to its own pick, and only while the Charter lets it (with
   building kept in the player's hands the queue is still built, and nothing else). The head waits until the coffers hold
   its cost and the reserve; nothing behind it jumps ahead. Entries already built fall away; a room's tiers are kept in
   rising order whatever the order the entries are moved into. Deterministic: no dice. */
export const QUEUE_MAX = 8;
export function fixQueue(g){ if (!g) return []; if (!Array.isArray(g.hallQueue)) g.hallQueue = []; const Q = g.hallQueue, rooms = g.rooms || {};
  for (let i = Q.length - 1; i >= 0; i--){ const e = Q[i]; if (!e || !ROOMS[e.room] || !(e.tier >= 1) || e.tier > maxTier(e.room) || e.tier <= (rooms[e.room] || 0) || (g.project && g.project.room === e.room && g.project.tier === e.tier)) Q.splice(i, 1); }      // (built, or being built now)
  // a room's tiers in rising order down the queue, and never the same tier twice
  const seen = new Set(); for (let i = Q.length - 1; i >= 0; i--){ const k = Q[i].room + ':' + Q[i].tier; if (seen.has(k)) Q.splice(i, 1); else seen.add(k); }
  for (const id of new Set(Q.map(e => e.room))){ const at = Q.map((e, i) => e.room === id ? i : -1).filter(i => i >= 0), ts = at.map(i => Q[i].tier).sort((a, b) => a - b); at.forEach((i, k) => { Q[i].tier = ts[k]; }); }
  return Q; }
/* the tier the next entry for a room would ask for: one past what is built, being built and already queued */
export function queueTier(g, room){ const Q = fixQueue(g), built = (g.rooms || {})[room] || 0, busy = g.project && g.project.room === room ? g.project.tier : 0;
  return Math.max(built, busy, ...Q.filter(e => e.room === room).map(e => e.tier)) + 1; }
export function queueRoom(g, room){ const Q = fixQueue(g); if (!ROOMS[room]) return 'none'; if (Q.length >= QUEUE_MAX) return 'full';
  const tier = queueTier(g, room); if (tier > maxTier(room)) return 'max'; if (!tierOpen(g, room, tier)) return 'rank'; Q.push({room, tier}); return 'ok'; }
export function unqueue(g, i){ const Q = fixQueue(g); if (i < 0 || i >= Q.length) return false; const e = Q[i];
  // taking out a tier takes out the ones above it too (they cannot be built before it)
  for (let k = Q.length - 1; k >= 0; k--) if (Q[k].room === e.room && Q[k].tier >= e.tier) Q.splice(k, 1); return true; }
export function moveQueued(g, i, d){ const Q = fixQueue(g), j = i + d; if (i < 0 || i >= Q.length || j < 0 || j >= Q.length) return false; [Q[i], Q[j]] = [Q[j], Q[i]]; fixQueue(g); return true; }
const tierName = (room, t) => `${the(ROOMS[room].name)}${room === 'vault' ? ' (level ' + t + ')' : t > 1 ? ' (tier ' + t + ')' : ''}`;
/* each entry and what it waits on: {room, tier, name, cost, want, wait: 'build' | 'site' | 'gold' | 'reserve' | 'turn' |
   'tier', ok, why}: 'build' means the Steward starts it tomorrow; 'site' that the builders are on another room; 'gold'
   that the coffers do not yet hold its cost; 'reserve' that they hold its cost but not the week's reserve beside it;
   'turn' that it waits for the entries before it; 'tier' that the tier below must be built first */
export function queueState(g){
  const Q = fixQueue(g), purse = (g.charter || {}).purse || 'Arm', res = reserve(g), opts = {materials: purse !== 'Arm' || ((g.materials || {}).scrap || 0) > 200};
  return Q.map((e, i) => { const built = (g.rooms || {})[e.room] || 0, nm = tierName(e.room, e.tier), o = {i, room: e.room, tier: e.tier, name: nm, opts, reserve: res};
    let cost, gold, short = {}, buy = 0;
    if (e.tier === built + 1){ const c = projectCost(g, e.room, opts); short = shortOf(g, c); buy = Object.entries(short).reduce((a, [k, n]) => a + n*matPrice(g, k), 0); gold = c.gold; cost = c.gold + buy; }
    else { gold = ROOMS[e.room].cost[e.tier - 1][0]; cost = gold; }
    Object.assign(o, {cost, gold, short, buy, want: res + cost});
    if (i > 0){ o.wait = 'turn'; o.why = `After ${tierName(Q[i - 1].room, Q[i - 1].tier)}.`; return o; }
    if (e.tier > built + 1 && !(g.project && g.project.room === e.room && g.project.tier === e.tier - 1)){ o.wait = 'tier'; o.why = `Tier ${e.tier - 1} must stand first.`; return o; }
    if (!tierOpen(g, e.room, e.tier)){ o.wait = 'rank'; o.why = `Opens at rank ${tierRank(e.room, e.tier)}.`; return o; }      // (a lodging queued before a rank was lost: it waits)
    if (g.project){ o.wait = 'site'; o.why = g.project.room === e.room ? `Starts once tier ${e.tier - 1} is finished.` : `Waits for the builders: ${tierName(g.project.room, g.project.tier)} is going up.`; return o; }
    if ((g.gold || 0) < cost){ o.wait = 'gold'; o.why = `Waits on gold: ${money(cost)} for the work${buy ? ' and the materials sent for' : ''}, and ${money(res)} kept back as the reserve.`; return o; }
    if ((g.gold || 0) < res + cost){ o.wait = 'reserve'; o.why = `Waits on the reserve: the coffers cover the ${money(cost)}, but the Steward keeps ${money(res)} back for a week of wages and upkeep.`; return o; }
    o.wait = 'build'; o.ok = true; o.why = 'The Steward starts it tomorrow.'; return o; }); }
/* the head of the queue as a plan the Steward can start (the shape stewardPlan returns), or null when the queue is empty */
function queuePlan(g){ const S = queueState(g); if (!S.length) return null; const h = S[0];
  return {room: h.room, tier: h.tier, why: 'it is first in your queue', urgent: false, queued: true, cost: h.cost, gold: h.gold, short: h.short, buy: h.buy, want: h.want, opts: h.opts, ok: !!h.ok, wait: h.wait}; }

/* ---------------------------------------------------------------- recruits */
/* does the last week's income carry another `daily` gold a day (iq-m5-163)? The running costs (wages, the household, the
   upkeep and the repairs) with the newcomer's retainer counted twice must stay within CARRY.share of the week's takings,
   so the rest is still there for the rooms and the Treasury */
export const CARRY = {margin: 2, share: .35};
export function carries(g, daily){ const P = period(g, 'week'); if (!P || P.days < 7) return false; const o = P.o || {};
  const run = (o.wages || 0) + (o.household || 0) + (o.upkeep || 0) + (o.repairs || 0);
  return run + 7*daily*CARRY.margin <= P.inT*CARRY.share; }
export { HIRE_PAST };      // (sim/hall.js: does the guild fill a bed past the old barracks' on its own? Not until G2; then the gold to spare and `carries` below govern the Steward's)
/* the Company's gear before a bed past the old barracks' (iq-m5-201; the user's answer of 8 Nov to G2's open question,
   "as recommended"): the Steward hires past the old beds only while the coffers also hold what the Company's next piece
   would cost, a master's commission for its least-levelled member (sim/forge.js commCost: its gold and the materials sent
   for), GEAR_KEEP of them, so a growing roster never takes the gold the Company's gear rides on. Measured on the long road
   in docs/m5-living.md (iq-m5-201) */
export const GEAR_KEEP = 1;
export function gearFund(g){ const C = (((g.company || {}).members) || []).map(n => g.heroes && g.heroes[n]).filter(Boolean); if (!C.length) return 0;
  const h = C.reduce((a, b) => (b.lv || 1) < (a.lv || 1) ? b : a), c = commCost(g, h, 'weapon'); return Math.round(GEAR_KEEP*(c.gold + c.buy)); }
/* how many the Steward hires in a week to fill the beds, by the Purse (iq-m5-163; one a week before) */
export const HIRE_WEEK = {Build: 3, Arm: 2, Save: 1};
export const STEWARD_HEAL_LEAN = .8;     // (iq-m5-127 proposed, the user signed it off 4 Nov, on since iq-m5-129: a healer for the squads, while none of them can heal; squads setting out with a healer 55% to 98%)
const GOOD = {vigilant: .25, loyal: .25, strong: .2, brave: .15, cheerful: .15, pious: .1, curious: .1}, BAD = {lazy: -.35, greedy: -.25, grumpy: -.2, superstitious: -.05};
export const WANT_LEAN = {hard: 1.2, soft: .6, none: -.8};      // (sim/wanted.js: the Steward hires by the same list you see)
function pickRecruit(g){
  const count = c => Object.values(g.heroes).filter(h => h.cls === c).length, n = Object.keys(g.heroes).length;
  // the squads prefer someone who heals (iq-m5-127): while nobody outside the Company on party duty can heal, a healer
  // among the recruits is worth a little more (a lean, never a rule: the best recruit still wins; .8 since iq-m5-129)
  const CM = new Set((g.company && g.company.members) || []), sqHeal = Object.entries(g.heroes).some(([nm, h]) => !CM.has(nm) && h.duty === 'party' && isHealer(h.cls));
  const W = stewardWanted(g);      // the squads' wanted list (the owner, 14 Dec: "so i don't end up hiring 20 bards"): a recruit a squad asked for first
  const score = p => { const f = recruitFit(g, p, W), have = count(p.cls), want = (isFront(p.cls) || isHealer(p.cls)) ? Math.ceil((n + 1) / 4) + .3 : Math.ceil((n + 1) / 4);
    let s = (want - have) * .8 + (p.acumen || .5) * 2 - Math.abs((p.lv || 1) - guildLevel(g)) * .03 + (!sqHeal && isHealer(p.cls) ? STEWARD_HEAL_LEAN : 0);
    s += f ? (f.hard ? WANT_LEAN.hard : WANT_LEAN.soft) : WANT_LEAN.none;
    for (const t of p.traits || []) s += GOOD[t] || BAD[t] || 0; return s; };
  return (g.recruits || []).map((p, i) => ({p, i, s: score(p)})).sort((a, b) => b.s - a.s)[0] || null;
}

/* ---------------------------------------------------------------- once a day */
export function stewardDay(g){ stewardDay0(g); commissionsDay(g); setsDay(g); nameHeld(g); loyaltyDay(g, LOYAL_API(g));      /* (pieces bought or forged named, iq-m5-304) */      // loyalty worn and lifted, a hero's ask answered (sim/loyalty.js, M6.6)      // the sets' quests heard of, seals made into pieces (iq-m5-217, sim/sets.js)      // the guild board's commissions (sim/commissions.js, iq-m5-203)
  subsDay(g);      // a path for a hero at level 10 who has none (iq-m5-066, sim/subclasses.js)
  if (g && g.realm) treasuryDay(g); }      // then the Treasury's day (sim/treasuryhub.js): its works, houses, commissions and the Steward's one act by the Purse
function stewardDay0(g){
  const S = fixSteward(g); if (!S) return; const b = book(g), day = dayNo(g);
  // wages and upkeep come first; a hero left unpaid sulks, an unkept hall waits for better days
  // iq-m5-132 (the soft-launch audit): a new guild starts with empty coffers, and its founders draw no wage until the
  // first contract has paid (a fresh guild's first lines in the feed were two days of unpaid wages and sour moods)
  const unpaid = [], founding = !(g.contracts > 0), due = wagesOf(g), SQ = new Map(); for (const q of (g.squads && g.squads.list) || []) for (const n of q.members || []) SQ.set(n, q);
  for (const [n, h] of Object.entries(g.heroes)){ if (founding) break; let w = due[n] || 0; if (!w) continue;
    const q = SQ.get(n); if (q && q.purse > 0){ const t = Math.min(q.purse, w); q.purse -= t; w -= t; q.paid = (q.paid || 0) + t; if (!w) continue; }      // a squad's own purse first (iq-m5-173)
    if (g.gold >= w){ spend(g, w, 'wages'); b.wages += w; if (q) q.cost = (q.cost || 0) + w; } else { unpaid.push(n); h.mood = Math.max(-1, (h.mood || 0) - .1); h.unpaid = dayNo(g); } }      // (loyalty reads the day, sim/loyalty.js, M6.6)
  for (const q of (g.squads && g.squads.list) || []){ const cap = PURSE.days*q.members.reduce((a, n) => a + (g.heroes[n] ? heroWage(g.heroes[n]) : 0), 0); if (q.purse > cap){ q.kit = (q.kit || 0) + q.purse - cap; q.purse = cap; } }      // past a month of wages, a squad's purse goes on its own kit and keep
  if (unpaid.length) feed(g, `The coffers could not cover ${unpaid.length === 1 ? unpaid[0] + '\'s wage' : unpaid.length + ' heroes\' wages'} today.`, {bad: true});
  const up = Math.min(upkeepDue(g), Math.max(0, g.gold)); if (up > 0){ spend(g, up, 'upkeep'); b.upkeep += up; }
  // the household: its wages, the novice who asks to train, the Steward's hires by the Purse, the day's errands (sim/household.js)
  householdDay(g, {reserve: reserve(g)});
  // every bed taken (12 Dec): said once in the feed for each count of beds, with the quickest way to more
  { const F = bedsFull(g, pendingRecruits(g).length); if (F && S.fullAt !== F.beds){ S.fullAt = F.beds; feed(g, `${bedsFullWords(F)} (LODGINGS under BUILD.)`, {bad: true}); } else if (!F && S.fullAt) S.fullAt = 0; }
  // building: the player's queue first, built whatever the Charter's switch (the player chose it); then, while the
  // Charter lets the Steward build, its own pick by the Purse (iq-m5-144)
  const qp = queuePlan(g);
  if (!g.charter.stewardBuilds && !qp) return;
  if (!g.project){ const p = qp || stewardPlan(g);
    if (p && p.ok){ const before = g.gold, keep = Object.assign({}, g.materials);
      g.gold -= p.buy; for (const k in p.short) g.materials[k] = (g.materials[k] || 0) + p.short[k];
      if (startProject(g, p.room, p.opts) === 'ok'){ const spent = before - g.gold; b.build += spent; if (p.buy){ g.gold += p.buy; spend(g, p.buy, 'building'); }      // the materials sent for, on the books
        const nm = the(ROOMS[p.room].name), lvl = p.room === 'vault' ? ' (level ' + p.tier + ')' : p.tier > 1 ? ' (tier ' + p.tier + ')' : '';
        const bought = Object.entries(p.short).map(([k, n]) => `${n} ${MATERIALS[k].toLowerCase()}`), list = bought.length > 1 ? bought.slice(0, -1).join(', ') + ' and ' + bought[bought.length - 1] : bought[0];
        S.last = {day, text: `The Steward began work on ${nm}${lvl}, ${money(spent)} gold${list ? `, with ${list} sent for from Greywater` : ''}${p.why ? ': ' + p.why : ''}.`}; feed(g, S.last.text);
        if (p.queued){ const Q = fixQueue(g), k = Q.findIndex(e => e.room === p.room && e.tier === p.tier); if (k >= 0) Q.splice(k, 1); } }
      else { g.gold = before; g.materials = keep; } } }
  if (!g.charter.stewardBuilds) return;
  // hiring to fill the beds (iq-m5-163): a few a week by the Purse (HIRE_WEEK), one a day at most, never below the reserve;
  // a calling the guild lacks first
  // (until the guild growth's G2, the coordinator's call of 8 Nov: the Steward hires on his own only up to the old barracks'
  // beds; the beds past them stay built and buildable, and the player may hire into them in person: HIRE_PAST)
  const beds = autoBeds(g), purse = g.charter.purse || 'Arm';
  if (!Array.isArray(S.hires)) S.hires = S.hired > -99 ? [S.hired] : [];      // (an older save: its one hire of the week)
  S.hires = S.hires.filter(d => day - d < 7);
  if (Object.keys(g.heroes).length + pendingRecruits(g).length < beds && S.hired !== day && S.hires.length < (HIRE_WEEK[purse] || 1)){ const c = pickRecruit(g);
    // a bed past the old barracks' is filled only from gold to spare: the reserve and the next room's want kept back (G1 kept
    // twice the reserve back, as the Treasury does, while those heroes waited at home; since G2 they go out in squads that
    // pay their own way, so a bed comes before the Treasury's spending: measured on seed 4100, 21 heroes by day 1,000 with
    // twice the reserve, 39 with it once, the brief's 30 to 36)
    // and only while the last week's takings, after the wages, the household, the upkeep and the repairs, pay the newcomer's
    // retainer twice over: until G2 sends them out in squads that pay their own way, the guild keeps only the roster its
    // income carries (the user's rule: the hall must never be starved)
    const past = Object.keys(g.heroes).length + pendingRecruits(g).length >= oldBeds(g), plan = past ? ownPlan(g) : null, late = plan && plan.tier > 3 && FIVE_TIER.includes(plan.room), floor = past ? reserve(g) + (plan && !late ? plan.want || 0 : 0) + gearFund(g) : reserve(g);      // (iq-m5-218: a tier IV or V saved for never holds back a bed)      // (and the Company's gear, iq-m5-201)
    const carried = !past || !c || carries(g, Math.round(heroWage({lv: c.p.lv})*RETAINER));
    if (past && c && carried && g.gold < floor + c.p.fee * (purse === 'Save' ? 3 : 1)) S.held = day;      // a hire held back for the gold (the Quarter talks of it: sim/growtalk.js)
    if (c && carried && g.gold >= floor + c.p.fee * (purse === 'Save' ? 3 : 1)){ const {name, cls, fee} = c.p;
      if (hire(g, c.i) === 'ok'){ S.hired = day; S.hires.push(day); b.hire += fee; S.lastHire = {day, text: `The Steward hired ${name}, a ${cls}, for ${money(fee)} gold.`}; feed(g, S.lastHire.text); } }
    // a calling the guild lacks that the hall's tavern cannot supply: a courier to a town that has one (sim/couriers.js)
    if (S.hired !== day){ const lack = lacking(g); if (lack && !(g.recruits || []).some(p => p.cls === lack)){ const sent = stewardCourier(g, lack);
      if (sent){ S.hired = day; S.hires.push(day); S.lastHire = {day, text: `The Steward sent a courier to ${placeName(sent.place)} to hire ${sent.orders[0].name}, a ${lack}.`}; } } } }
}
/* the calling the guild most lacks: nobody for the front or nobody who heals first (a knight or a cleric; a paladin when
   both), then a calling nobody has (iq-m5-066: the seats, sim/classes.js) */
/* the calling the guild most lacks for its seats (a front, a healer, else a ranger or a mage), or null; read by the couriers'
   ORDER too (view/courierorder.js) */
export function guildLacks(g){ return lacking(g); }
function lacking(g){ const H = Object.values(g.heroes), all = H.length, nF = H.filter(h => isFront(h.cls)).length, nH = H.filter(h => isHealer(h.cls)).length, want = all >= 7 ? 2 : 1;
  const need = [nF < want ? 'front' : null, nH < want ? 'healer' : null].filter(Boolean); if (need.length) return fillCls(need);
  for (const c of ['ranger', 'mage']) if (!H.some(h => h.cls === c)) return c; return null; }

/* everything since the books began (the balance tools read it) */
export function allBooks(g){ const S = fixSteward(g), T = {}; addInto(T, S.tot || {}); for (const b of S.days) addInto(T, b); return T; }
/* the week in the day books, for the Guild screen: income, wages (guards' too), upkeep, repairs, building and hiring, the Treasury */
export function weekBooks(g){
  const S = fixSteward(g); if (!S) return null; const day = dayNo(g), W = {inc: 0, wages: 0, upkeep: 0, repairs: 0, build: 0, hire: 0, tre: 0, guards: 0, days: 0};
  for (const b of S.days) if (day - b.day < 7){ W.days++; for (const k of ['inc', 'wages', 'upkeep', 'repairs', 'build', 'hire', 'tre']) W[k] += b[k] || 0; }      // (tre: the Treasury, sim/treasury.js)
  for (const e of ((g.realm.raids || {}).ledger || [])) if (e.text === 'Guard wages' && day - e.day < 7) W.guards -= e.gold || 0;
  return W;
}

/* what materials the guild wants now (the logic engine's view, the user 28 Oct: "salvaging unused gear, not always
   selling, since we have a blacksmith on site"): the next rooms on the Steward's list, and a working stock for the
   forge that grows with its tier. {scrap, dust, essence, ember}: how many more of each are wanted. */
export const MAT_STOCK = {scrap: 30, dust: 14, essence: 4, ember: 1};
export function matNeed(g){
  const want = {}, purse = (g.charter || {}).purse || 'Arm', ft = (g.rooms || {}).forge || 0;
  for (const k in MAT_STOCK) want[k] = MAT_STOCK[k]*(1 + ft);
  for (const w of (fixQueue(g).length ? fixQueue(g).filter(e => e.tier === ((g.rooms || {})[e.room] || 0) + 1) : wishList(g)).slice(0, 2)){ const c = projectCost(g, w.room, {materials: true}); if (!c) continue; for (const k in c.mats) want[k] = Math.max(want[k] || 0, (c.mats[k] || 0) + (c.extra[k] || 0) + (k in MAT_STOCK ? MAT_STOCK[k] : 0)); }
  const out = {}; for (const k in want){ const n = Math.ceil(want[k] - ((g.materials || {})[k] || 0)); if (n > 0) out[k] = n; }
  return out; }
/* the player buys materials in Greywater at the price the Steward pays (2.5 times their worth) */
export function buyMat(g, k, n){
  const cost = matPrice(g, k)*n; if (!cost) return 'none'; if (g.gold < cost) return 'gold';
  spend(g, cost, 'purchases'); g.materials[k] = (g.materials[k] || 0) + n; return 'ok'; }
