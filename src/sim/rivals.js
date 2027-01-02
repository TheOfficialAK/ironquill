/* The realm's other adventuring guilds, simulated as if people were playing them. They follow the guild's own rules:
   the same level curve, grades, ranks and renown, the same sites and entrances, contracts resolved by odds built like the
   summary model's. They keep online hours, walk the roads, rise and collapse, merge, and remember the guild.
   The population is not fixed: new guilds form when work goes unclaimed or the Cult is strong, and fail when they lose
   their heroes or their gold. Everything is seeded from the hall clock, so it replays exactly. */
import { promised } from './bring.js';
import { notePerf, perfDay } from './guildperf.js';      // how every guild has done lately (RANKINGS, 26 Dec)
import { noteRecent } from './recent.js';      // RECENT (iq-m5-334z)
import { riftInTime } from './rifts.js';      // Hollow Rifts (M6.5): nobody sets out for one that closes first
import { whole } from './numfmt.js';
import { DEFAULT_NAME } from './guildname.js';      // the guild's default name (iq-m5-067e: Godhand)
import { CALLINGS, fills, seats, healRank, needsHealer } from './classes.js';
import { rivalHireCls } from './wanted.js';      // a rival hires what its squads lack (the owner, 14 Dec)
import { rng, hashSeed } from './rng.js';
import { bossOdds, MOVES } from './away.js';      // a rival's trip settled as the Company's away contracts read a party: level, gear, the seats it fills, what it knows (iq-m5-406)
import { SLOTS } from './items.js';
import { STRESS } from './stress.js';
import { WALK_PX } from './world.js';
import { SITES, unheard, GRADES, RANKS, rankIndex, gradeTop, xpNeed, perLevel, powerAt, levelFactor, renownFor, renownLoss, lossFrom, entrances, entState, siteById, dayNo, DAY, HOUR, NODES, route, gradeOfLevel, roman } from './realm.js';
import { earn, spend } from './ledger.js';
import { dateWord } from './calendar.js';
import { nightLegs, withNights, legAt, hourOfClock } from './travel.js';
import { nextStop, stewardPreview, pathBetween } from './company.js';      // where the Company is bound next (pullOut)
import { readyFor } from './trip.js';
import { wallThread, wallEvents } from './wall.js';
import { startLoan, LOAN_TUNE } from './loans.js';
import { postAsk, answerFinder, charterFinder, FINDER } from './finder.js';      // the Party Finder: the old request for a hero is an ask for a hand on a real run (iq-m5-211, D1)      // a hero lent to another guild goes there and back (iq-m5-144; watched through sim/beyond.js)
import { arcById } from './arcs.js';
import { feastsAhead } from './places.js';
import { nameNew } from './names.js';
import { tripEnds, baseNode, haulHome, rivalCarriersHour, rivalCampsDay } from './rivalcamps.js';      // their forward camps and carriers, by the guild's own rules (14 Dec)

const A = ['Black', 'Sable', 'Iron', 'Crimson', 'Grey', 'Silver', 'Ash', 'Oak', 'Storm', 'Raven', 'Gilded', 'Hollow', 'Ember', 'Frost', 'Bone', 'Thorn', 'Wild', 'Pale', 'Red', 'Golden', 'Night', 'Salt', 'Copper', 'Willow'];
const B = ['horn', ' Lantern', ' Wolves', ' Oath', ' Company', 'shield', ' Banner', ' Blades', 'hand', ' Crows', ' Lions', ' Spears', ' Watch', ' Pact', ' Hounds', ' Keys', ' Torches', ' Wardens', ' Knives', 'mere', 'wood', ' Stag', ' Rose', ' Anvil'];
export const GUILD_WORDS = B.map(w => w.trim());      // (no squad of ours is named with one: tools/police/squadnames433.mjs)
const LEADERS = ['Ysolde Marr', 'Garrick Vane', 'Old Hendry', 'Sera Quill', 'Bram Ashdown', 'Mother Wick', 'Tamsin Rook', 'Dagny Holt', 'Corin Black', 'Elsbet Fane', 'Ulric Stone', 'Nessa Crane', 'Jory Flint', 'Hale Mercer', 'Ivo Thorne', 'Petra Vos', 'Cass Morrow', 'Rhun Galt', 'Wenna Brisk', 'Osk the Tall'];
const CHARGE = ['stag', 'tower', 'star', 'crown', 'skull', 'key', 'wolf', 'rose', 'anvil', 'moon', 'raven', 'sword'];
const COLS = [['#7a1e1a', '#e8b04a'], ['#1e2a5a', '#d8d0e0'], ['#244a2a', '#e8d070'], ['#3a1e52', '#c8a8f0'], ['#5a3a1a', '#f0c890'], ['#1a1a1a', '#d84a3a'], ['#2a4a5a', '#f0f0f0'], ['#6a5a1a', '#1a1a1a']];
const STYLES = ['raider', 'trader', 'builder', 'glory'];
const HOMES = ['town', 's13', 's10', 's20', 's7', 's14'];
const CLS = CALLINGS;      // rivals take on every calling a guild can (iq-m5-066)

/* how many a guild keeps on its roll (iq-m5-218, the guild growth's G5, signed off 7 Nov, F1: "Rivals range from bands of
   five to twelve, through companies of a few dozen, to a handful of great guilds of sixty to eighty at the top of the
   rankings"): by its rank and its style (builders many, glory hunters few), each guild a little its own (its id), never
   past MEMBERS.max. They recruit towards it a few a day while the gold allows; only the first MEMBERS.core draw a full
   wage, the rest a retainer, as the guild's own reserve does */
export const MEMBERS = {byRank: [18, 22, 36, 48, 66, 84, 92], style: {builder: 1.3, raider: 1, trader: .9, glory: .8}, min: 4, max: 100, core: 7, retainer: .25, great: 4, greatMin: 80, greatBase: 92};      // (great: the guilds at the top of the rankings by renown that grow into great guilds)
export function rivalWant(q){ const ri = Math.max(0, rankIndex(q.rank || 'F')), j = .8 + .45*(((q.id || 0)*2654435761 >>> 0) % 1000)/1000;
  if (q.great) return Math.max(MEMBERS.greatMin, Math.min(MEMBERS.max, Math.round(MEMBERS.greatBase*(MEMBERS.style[q.style] || 1)*j)));
  return Math.max(MEMBERS.min + 1, Math.min(MEMBERS.max, Math.round(MEMBERS.byRank[ri]*(MEMBERS.style[q.style] || 1)*j))); }
export const rivalWage = (q, lv) => Math.round(12 * powerAt(lv) / 720 * (Math.min(q.heroes.length, MEMBERS.core) + MEMBERS.retainer*Math.max(0, q.heroes.length - MEMBERS.core)));
/* a new guild: fresh, or a splinter of an older one */
export function makeRival(R, r, lv, day){
  const used = new Set(R.rivals.list.map(q => q.name)); let name;
  for (let k = 0; k < 20; k++){ name = (r.pick(A) + r.pick(B)).replace(/^(\w+) (\w)/, '$1 $2'); if (!used.has(name)) break; }
  const style = r.pick(STYLES), n = style === 'builder' ? 5 + r.int(0, 3) : 4 + r.int(0, 2), heroes = [];
  for (let i = 0; i < n; i++) { const l = Math.max(1, lv + r.int(-2, 1)); heroes.push({cls: CLS[i % 4], lv: l, gp: gearAt(l)*RIVAL_TRIP.gear}); }
  const avg = heroes.reduce((a, h) => a + h.lv, 0) / n, rank = Math.max(0, Math.min(6, gradeOfLevel(avg) - 1));
  // (iq-m5-218: an established guild of a higher rank begins nearer its size; a young band as it was)
  const want = rivalWant({id: R.rivals.next, rank: RANKS[rank][0], style}); for (let i = n, more = Math.round((want - n)*(.5 + .4*r())); i < n + more; i++) heroes.push({cls: CLS[i % 4], lv: Math.max(1, lv + r.int(-4, 0))});
  return {id: R.rivals.next++, name, leader: r.pick(LEADERS), style, banner: {cols: r.pick(COLS), charge: r.pick(CHARGE)}, home: r.pick(HOMES),
    heroes, gold: Math.round(200 * powerAt(avg) / 720 * (2 + r() * 4)), renown: rank ? RANKS[rank][1] + r.int(0, 50) : r.int(0, 40), rank: RANKS[rank][0], know: Math.min(.9, avg/120 + r()*.2),
    online: r.int(0, 23), founded: day, stand: 0, trip: null, best: 0, kills: 0, lost: 0, alive: true};
}
export function freshRivals(R){
  R.rivals = {list: [], next: 1, gone: 0}; const r = rng(hashSeed('rivals', R.seed));
  // an established realm: many young guilds, fewer veterans, a handful of famous ones
  const n = 34 + r.int(0, 8);
  for (let i = 0; i < n; i++){ const tier = r(); const lv = tier < .5 ? r.int(1, 14) : tier < .8 ? r.int(15, 40) : tier < .95 ? r.int(41, 70) : r.int(71, 96); R.rivals.list.push(makeRival(R, r, lv, 0)); }
  return R.rivals;
}
export const avgLv = q => q.heroes.length ? q.heroes.reduce((a, h) => a + h.lv, 0) / q.heroes.length : 0;
const isOnline = (q, hour) => ((hour - q.online + 24) % 24) < 9;              // nine hours a day, evenings for most
const STAND = [[-60, 'Nemesis'], [-20, 'Rival'], [20, 'Neutral'], [60, 'Friendly'], [101, 'Ally']];
export const standWord = v => STAND.find(([t]) => v < t)[1];

/* one in-game hour of the realm's other guilds */
export function rivalsHour(g){
  const R = g.realm; if (!R.rivals) freshRivals(R);
  AIM = undefined;
  const day = dayNo(g), hour = Math.floor(((g.clock || 0) % DAY) / HOUR), r = rng(hashSeed('rivhour', (g.clock / HOUR) | 0, R.seed));
  const bound = new Set(((R.together || {}).room || []).filter(L => L.k === 'joint' && (L.host === 'us' || (L.ours || {}).company)).flatMap(L => [L.host, L.partner].concat((L.guests || []).map(x => x.id))));
  for (const q of R.rivals.list){ if (!q.alive) continue;
    const T = q.trip;
    /* their other parties home again (26 Dec), each settled as the first is */
    if (q.out){ const home = q.out.filter(x => g.clock >= x.end); if (home.length){ for (const x of home) finishTrip(g, q, x, r); q.out = q.out.filter(x => g.clock < x.end); } }
    if (T && g.clock >= T.end){ if (!T.rc){ const g0 = q.gold; finishTrip(g, q, T, r); if (q.camp && T.to === q.camp.node && q.gold > g0){ const won = q.gold - g0; q.gold = g0; haulHome(g, q, won); } }      /* (back at their forward camp: what they won rides home with a carrier, sim/rivalcamps.js) */
      q.at = T.to && T.rc == null ? T.to : T.from || q.at; q.trip = null; continue; }      /* (a party its Steward called home is back with nothing from the site, iq-m5-407) */
    if (!isOnline(q, hour) || q.heroes.length < 3) continue;
    if (promised(g, 'g' + q.id)) continue;      // asked along by the «G»: its party waits for the Company to set out (sim/bring.js, 438)
    if (T){ moreOut(g, q, r); continue; }      // its first party out, the next follows as soon as one can be crewed
    if (q.pfAsk && g.clock < q.pfAsk) continue;      // a guild that asked the Party Finder for a hand waits for the answer before it sets out (sim/finder.js, iq-m5-211)
    if (bound.has(q.id)) continue;      /* (26 Dec: a guild that has given its word for a joint run with ours stays for it; it went off on a trip of its own before the Company set out, and the run was never shared) */
    if (((R.raids || {}).plan || {}).by === q.id) continue;
    if (q.held && g.clock < q.held) continue;      // called home for our warband's raid: it stays till the raid is over (sim/warband.js rivalCall, iq-m5-407)      // a guild whose scouts are watching the hall stays home for its raid (iq-m5-136: its party set out on a contract and the raid was put off again and again)
    const P = rivalParty(q, g.clock, homeHands(q)), cands = sitesFor(g, q, P); if (P.length < 3 || P.filter(h => h.rest > g.clock).length*2 > P.length || !cands.length) continue;      /* (26 Dec: a party goes when it is fit to, as ours do: most of it rested) */
    const near = nearestTo(cands, reach(q, P));
    let s = near[Math.min(near.length - 1, r.int(0, 2))];
    // drawn to the Company's dungeon (iq-m5-127, the user, 4 Nov: "a modest pull so guilds feel more present while staying
    // continuous"): a guild for whom it is fit work now and then sets out for the dungeon the Company is on its way to,
    // timed to be inside when the Company goes in (sim/meet.js planMeet meets only a party whose own trip has it there);
    // one guild at a time, from its own home along the real roads, and only instead of a trip it was making anyway (so no
    // more parties on the roads: the realm map's crowd budget holds)
    { const pl = pullTo(g, q, cands); if (pl) s = pl; }
    const ents = entrances(s), e = r.pick(ents);
    const travel = Math.max(1, plen(route(baseNode(q), s.node)) / WALK_PX);
    // the other guilds keep the road's hours too (the user, 31 Oct): by day, camped by the road at night
    const oL = nightLegs(travel, hourOfClock(g.clock)), ih = GRADES[s.grade].floors*.6;
    if (!inTime(s, g.clock + (oL.hours + ih)*HOUR)) continue;      /* (a Rift that would close before they are out: not this trip, sim/rifts.js riftInTime) */
    const E = tripEnds(g, q, s), bL = nightLegs(E.back, hourOfClock(g.clock + (oL.hours + ih)*HOUR));      // set out from their forward camp or home, back to the camp while they work its country (sim/rivalcamps.js)
    q.trip = {site: s.id, ent: e.k, start: g.clock, end: g.clock + (oL.hours + ih + bL.hours)*HOUR, travel, oh: oL.hours, ih, lo: oL.legs, lb: bL.legs, from: E.from, to: E.to}; crew(q, q.trip, P);
  }
  // once a day: wages, recruiting, collapse, merging, and new guilds forming
  rivalCarriersHour(g);      // their carriers home and out to their camps (sim/rivalcamps.js)
  if (hour === 0 && R.rivals.day !== day){ R.rivals.day = day; rivalsDay(g, r); ambushDay(g); rivalCampsDay(g); }
}
/* ---- a guild's parties (26 Dec, the user: "rivals guilds don't seem to realistically grow or perform", then "it's just how
   the world should work"): every guild had one party out at a time, a band of five and a hall of ninety alike. Now each
   sends out as many as it can crew, by the rules of the guild's own: its first party (`q.trip`, which the rest of the game
   meets, hires and draws) is to it what the Company is to ours, and the rest (`q.out`) are its squads: four or more rested
   hands with someone to heal and someone at the front, the first SQUADS.free under its best hands, any more only under a
   captain of SQUADS.captain, SQUADS.most at the most, and a quarter of the hands stay home: the watch and those who
   answer its bell. A trip's `pid` is on each hero it took
   (`h.pt`): who went is who fights, tires, learns and may fall. */
export const SQUADS = {free: 4, captain: 20, most: 23, party: 4, near: 8, watch: .25, watchMin: 2, gold: .1, renown: .25};      /* (sim/squads.js SQ_TUNE and oldCap, sim/muster.js CAPTAIN and SQUAD_MAX: the same numbers) */
/* a day at home is a day in the yard, by the hall's (sim/hall.js FX.yard.xp, a tier a rank) */
const YARD = [.02, .04, .06, .07, .08];
export const tripsOf = q => (q.trip ? [q.trip] : []).concat(q.out || []);
/* has it a party on its way to this dungeon or inside it now? One walking home from it no longer keeps it open: cleared
   and spent dungeons stood for days on the strength of parties already on the road back, and no new one opened there */
export const rivalBound = (q, id, t) => tripsOf(q).some(T => T.site === id && t < (T.oh != null && T.ih != null ? tripIn(T) + T.ih*HOUR : T.end));
/* nobody sets out for a short-lived dungeon that closes before they are out of it (as the Rifts always had it) */
export const inTime = (s, done) => riftInTime(s, done) && !(s.dyn && s.until != null && Math.floor(done/DAY) + 1 >= s.until);
const crew = (q, T, P) => { T.pid = q.pid = (q.pid || 0) + 1; for (const h of P) h.pt = T.pid; };
/* the heroes at the hall at t (now, or a raid's hour): not on a party that is still out then */
export function homeHands(q, t){ const L = tripsOf(q); if (!L.length) return q.heroes;
  const on = new Set(L.filter(T => T.pid && !(T.end <= t)).map(T => T.pid)), old = L.some(T => !T.pid && !(T.end <= t)) ? new Set(rivalParty(q, q.trip.start)) : null;      /* (a party from a save before this, or one the Party Finder sent: its best) */
  return q.heroes.filter(h => !(h.pt && on.has(h.pt)) && !(old && old.has(h))); }
export const partyOf = (q, T) => T.pid ? q.heroes.filter(h => h.pt === T.pid) : rivalParty(q, T.start);
/* how deep a party dares: its own level, its guild's way, and how its last runs went (q.form, in levels: up a little with
   every clear, down with a beating; what it can clear is settled inside, by who went and what they carry) */
const reach = (q, P) => P.reduce((a, h) => a + h.lv, 0)/Math.max(1, P.length) + (q.style === 'glory' ? 2 : q.style === 'builder' ? -2 : 0) + (q.form || 0);
const nearestTo = (L, top) => { const aim = top - RIVAL_PICK.under; return L.slice().sort((a, b) => Math.abs(a.level - aim) - Math.abs(b.level - aim) || b.level - a.level || (a.id < b.id ? -1 : 1)); };
/* the dungeons a party would take on (moved here from rivalsHour): open, known, within the guild's rank and the party's reach */
function sitesFor(g, q, P){ const R = g.realm, day = dayNo(g), top = reach(q, P);
  return SITES.filter(s => !s.gone && !unheard(g, s) && s.grade <= gradeTop(q.rank) &&      /* (iq-m5-275: a rank S guild takes on Grade VIII too, the user's yes) */
    s.level <= top + 1 && !(['lair', 'ruin', 'cave', 'crypt'].includes(s.dyn) && (R.sites[s.id] || {}).clears) &&      /* (a cleared transient dungeon is empty, iq-m5-054) */
    !(s.dyn && s.until != null && day >= s.until) &&      /* (nor one whose time is up: their parties kept it on the map day after day, iq-m5-064) */
    !(s.dyn === 'cell' && s.cell && ((((R.ash || {}).heralds || {})[s.cell.herald] || {}).fallen != null))); }      /* (14 Dec: nor a cell whose Herald has fallen: its people are scattering, and a party on its way kept it from breaking camp) */
/* one more party out, when the guild can crew it */
function moreOut(g, q, r){
  const out = q.out || []; if (out.length >= SQUADS.most) return; if (q.trip && !q.trip.pid && !q.trip.climb) crew(q, q.trip, rivalParty(q, q.trip.start));
  const all = homeHands(q), fit = all.filter(h => !(h.rest > g.clock)), watch = Math.max(SQUADS.watchMin, Math.round(q.heroes.length*SQUADS.watch));
  if (fit.length < SQUADS.party || all.length - SQUADS.party < watch) return;
  const P = rivalParty(q, g.clock, fit, Math.min(seatsOf(rankIndex(q.rank || 'F')), all.length - watch)), seat = seats(P.map(h => h.cls)); if (P.length < SQUADS.party || !seat.healer || !seat.front) return;
  if (out.length >= SQUADS.free && !P.some(h => h.lv >= SQUADS.captain)) return;
  const R = g.realm, taken = new Set(); for (const o of R.rivals.list) if (o.alive) for (const T of tripsOf(o)) taken.add(T.site);      /* (the work nobody has first; where all of it near their level is taken, they go in after the others) */
  const top = reach(q, P), fits = sitesFor(g, q, P), free = fits.filter(s => !taken.has(s.id) && s.level >= top - SQUADS.near), near = nearestTo(free.length ? free : fits, top); if (!near.length) return;
  let s = near[Math.min(near.length - 1, r.int(0, 2))], travel = Math.max(1, plen(route(q.home, s.node)) / WALK_PX), ih = GRADES[s.grade].floors*.6, hold = 0;
  { const pl = pullOut(g, q, fits, s, travel*2 + ih); if (pl){ s = pl.s; hold = pl.hold; travel = Math.max(1, plen(route(q.home, s.node)) / WALK_PX); ih = GRADES[s.grade].floors*.6; } }
  const oL = nightLegs(travel, hourOfClock(g.clock)); if (!inTime(s, g.clock + (oL.hours + hold + ih)*HOUR)) return;
  const bL = nightLegs(travel, hourOfClock(g.clock + (oL.hours + hold + ih)*HOUR)), T = {site: s.id, ent: r.pick(entrances(s)).k, start: g.clock, end: g.clock + (oL.hours + hold + ih + bL.hours)*HOUR, travel, oh: oL.hours, ih, squad: true}; if (hold) T.hold = hold;      /* (from home and back to it, its nights on the road worked out when it is looked at: roadLegs) */
  crew(q, T, P); (q.out = out).push(T);
}
/* the pull towards the Company's dungeon (iq-m5-127): the site the Company is walking to for a contract, when it is fit
   work for this guild, nobody else's party is bound there, the guild's own roll (its own stream, PULL.p) says yes, and
   setting out this hour has its party inside when the Company arrives; else null */
export const PULL = {p: .5, early: .15, rest: 8, late: 16};      // early: the share of their time inside that may still be left when the Company arrives (in before the Company, out after it); rest: the hours a squad there early may rest at the mouth before it goes in; late: the hours after the Company it may still come and follow it in (28 Dec, the user: "yes let them follow", sim/meet.js lateOnes)
function pullTo(g, q, cands){
  const R = g.realm, T = R.trip; if (!T || T.kind !== 'contract' || T.phase !== 'out' || !T.site || T.quest) return null;
  const cs = cands.find(x => x.id === T.site); if (!cs) return null;
  if (R.rivals.list.some(o => o !== q && o.alive && o.trip && o.trip.site === cs.id)) return null;
  if (rng(hashSeed('rivpull', (g.clock / HOUR) | 0, R.seed, q.id))() >= PULL.p) return null;
  const travel = Math.max(1, plen(route(baseNode(q), cs.node)) / WALK_PX), oh = nightLegs(travel, hourOfClock(g.clock)).hours, ih = GRADES[cs.grade].floors*.6;
  const inAt = g.clock + oh*HOUR, outAt = inAt + ih*HOUR*(1 - PULL.early);
  if (!(inAt <= T.end + PULL.late*HOUR && T.end < outAt)) return null;
  R.rivals.pulled = (R.rivals.pulled || 0) + 1; return cs;
}
/* and one of their squads (28 Dec, the user, asked whether some should head for the Company's dungeon too: "yes"). moreOut
   sends them to the work nobody has, so away from the Company, whose walks are too short for most to come after it: a squad
   goes by where the Company is bound next, known while it still rests. Only for work as good as its own pick (no lower a
   grade or level) that keeps it out no longer, from home by the roads like any trip, a rest at the mouth when it is
   there early, and only when no other guild's party would be inside by then or following. {s, hold} or null */
function pullOut(g, q, fits, s, away){
  const R = g.realm, A = companyAim(g), cs = A && fits.find(x => x.id === A.id); if (!cs || cs.grade < s.grade || cs.level < s.level) return null;
  const travel = Math.max(1, plen(route(q.home, cs.node)) / WALK_PX), ih = GRADES[cs.grade].floors*.6, spare = (A.at - g.clock)/HOUR - nightLegs(travel, hourOfClock(g.clock)).hours, hold = Math.max(0, spare - ih/2);
  if (spare < -PULL.late || hold > PULL.rest || travel*2 + hold + ih > away) return null;
  if (R.rivals.list.some(o => o.alive && tripsOf(o).some(T => T.site === cs.id && tripIn(T) <= A.at + PULL.late*HOUR && A.at < tripIn(T) + (T.ih || 0)*HOUR))) return null;
  R.rivals.pulledOut = (R.rivals.pulledOut || 0) + 1; return {s: cs, hold};
}
/* the dungeon the Company is bound for and when it should be there: on its way, or resting with its next stop chosen, by
   you or by the Steward (never a quest's own). Read once an hour, when somebody asks */
let AIM;
function companyAim(g){ if (AIM !== undefined) return AIM; const T = g.realm.trip; AIM = null; if (!T || T.quest) return AIM;
  if (T.phase === 'out') return AIM = T.kind === 'contract' && T.site ? {id: T.site, at: T.end} : null;
  if (T.phase !== 'home') return AIM;
  const N = nextStop(g), P = N ? null : stewardPreview(g), id = N ? !N.quest && N.place : P && !P.stay && P.place; if (!id || !siteById(id)) return AIM;
  const from = T.place || 'hall', at = Math.max(g.clock, readyFor(g, T));
  return AIM = {id, at: at + withNights(pathBetween(from, id, g), hourOfClock(at)).hours*HOUR};
}
const plen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
/* where a rival party is on its trip: 'out' and 'back' on the road, 'in' at the dungeon */
/* a squad's nights on the road, the same every time from its start (kept off the save: two hundred of them doubled it) */
function roadLegs(T){ if (T.lo) return T; if (!T._legs) Object.defineProperty(T, '_legs', {value: {lo: nightLegs(T.travel, hourOfClock(T.start)).legs, lb: nightLegs(T.travel, hourOfClock(T.start + (T.oh + (T.hold || 0) + T.ih)*HOUR)).legs}, writable: true, enumerable: false, configurable: true}); return T._legs; }
export function rivalAt(g, q, T = q.trip){ if (!T) return null;
  if (T.rc != null){ const t = ((g.clock || 0) - T.start)/HOUR; if (t >= T.rc) return {phase: 'back', f: 1 - T.rcF + T.rcF*Math.min(1, (t - T.rc)/Math.max(.01, T.rc)), mode: T.rcM}; }      // turned back on the road (sim/warband.js rivalCall)
  if (T.oh != null){ const t = ((g.clock || 0) - T.start)/HOUR, hold = T.hold || 0, bh = (T.end - T.start)/HOUR - T.oh - hold - T.ih;      // f: the share of the road covered; mode 'camp' at night
    if (t < T.oh){ const a = legAt(roadLegs(T).lo, t / Math.max(.01, T.oh)); return {phase: 'out', f: a.l, mode: a.mode}; }
    if (t < T.oh + hold) return {phase: 'out', f: 1, mode: 'wait'};      // holding the door for a hero of the guild's on the way (sim/finder.js, iq-m5-211)
    if (t < T.oh + hold + T.ih) return {phase: 'in', f: 1};
    const b = legAt(roadLegs(T).lb, (t - T.oh - hold - T.ih) / Math.max(.01, bh)); return {phase: 'back', f: b.l, mode: b.mode}; }
  const f = (g.clock - T.start) / (T.end - T.start), tf = T.travel / (T.travel*2 + GRADES[siteById(T.site).grade].floors*.6);
  return f < tf ? {phase: 'out', f: f / tf} : f > 1 - tf ? {phase: 'back', f: (f - (1 - tf)) / tf} : {phase: 'in', f: 1}; }

/* a guild whose first party is still out sends a second one it has the hands for at home: that first party becomes one of
   its others (never one of ours is on, in the Unending, or called home) */
export function freeFirst(q, t){ const T = q.trip; if (!T || T.climb || T.rc != null || T.finder != null || T.joint) return; if (!T.pid) crew(q, T, rivalParty(q, T.start));
  if (homeHands(q, t).length >= 3){ (q.out || (q.out = [])).push(T); q.trip = null; } }
/* the party a guild could send with the Company now, beside those it has out: [] when its first one cannot be freed */
export function spareParty(q, t){ const T = q.trip; if (T && T.end > t && (T.climb || T.rc != null || T.finder != null || T.joint)) return [];
  const P = rivalParty(q, t, homeHands(q, t)); return P.length < 3 ? [] : P; }
/* a trip planned for a run with a hero of the guild's (the Party Finder, iq-m5-211): out by the roads from its home,
   holding the door at the dungeon's mouth until `ready` (the clock the hero gets there), in, and home. Returns the
   trip, or null when the guild is already out */
export const RIVAL_PICK = {under: 1};
export function planHeldTrip(g, q, siteId, ready, fid){
  const s = siteById(siteId); if (!s || q.trip || !q.alive) return null;
  const ents = entrances(s), e = ents[(fid | 0) % ents.length], from = baseNode(q), travel = Math.max(1, plen(route(from, s.node)) / WALK_PX);      /* (from their forward camp when they keep one, and back to it: sim/rivalcamps.js) */
  const oL = nightLegs(travel, hourOfClock(g.clock)), hold = Math.max(0, ((ready || 0) - g.clock)/HOUR - oL.hours), ih = GRADES[s.grade].floors*.6, bL = nightLegs(travel, hourOfClock(g.clock + (oL.hours + hold + ih)*HOUR));
  if (!inTime(s, g.clock + (oL.hours + hold + ih)*HOUR)) return null;      /* (410: a Rift that would close before they are out is no held run either, as for their own trips) */
  q.trip = {site: s.id, ent: e.k, start: g.clock, end: g.clock + (oL.hours + hold + ih + bL.hours)*HOUR, travel, oh: oL.hours, hold, ih, lo: oL.legs, lb: bL.legs, finder: fid, from, to: from}; crew(q, q.trip, rivalParty(q, g.clock, homeHands(q)));
  q.pfAsk = 0; return q.trip; }
/* when a held trip goes in and comes out (clock) */
export const tripIn = T => T.start + ((T.oh || 0) + (T.hold || 0))*HOUR;
export const tripOut = T => tripIn(T) + (T.ih || 0)*HOUR;
export const routeLen = (q, s) => Math.max(1, plen(route(baseNode(q), s.node)) / WALK_PX);
/* a rival guild's trips settled by the party it fields, as the Company's away contracts are (sim/away.js bossOdds): each
   hero's level and gear, the seats the party fills, what the guild knows of the dungeon's guardians; floor by floor,
   the chance of coming through every guardian. It clears when that reads at least `bar`, no dice: the same party in
   the same dungeon always ends the same way. What changes it is real: who is rested (a hero back from a trip rests `rest` of a day,
   `hurt` days after a beating, and one sent out tired goes at the edge of stress), gear bought or lagging behind a
   level, the seats filled, and the guild's knowledge (iq-m5-406, the user: "it's not about odds right it's about
   equipment and skills"). `grim`: a Deathmark lost on less than this takes two of the party, not one.
   `gear`: what a hero's kit is worth against plain gear of its level when it joins (gearAt); `buy`, `keep`: the guild
   buys a hero of its party better kit when its chest holds `keep` days of wages, at fee times `buy` */
export const RIVAL_TRIP = {bar: .5, rest: .125, hurt: 1, grim: .3, gear: .9, best: 1.05, buy: 1.5, keep: 30};      /* (26 Dec: rest and hurt as ours: about three hours after a clear, sim/squads.js REST, and no wound past a day; they were a day and four) */
const gearAt = lv => powerAt(Math.max(1, lv))*.82;
const baseGear = h => h.gp ?? gearAt(h.lv)*RIVAL_TRIP.gear;
/* a stolen piece one of their heroes wears (sim/theft.js, 413): in its own slot, when it is better than their kit there, as
   any hero's would be; their kit's worth with it is the mean over the slots */
const wornStolen = h => h.stolen && h.stolen.worn && h.stolen.power > baseGear(h) ? h.stolen : null;
export const rivalGear = h => { const b = baseGear(h), S = wornStolen(h); return S ? b + (S.power - b)/SLOTS.length : b; };
/* what the stolen piece adds to that hero in a fight, against their kit without it (the ambush's foe, sim/events.js) */
export const stolenK = h => rivalGear(h)/baseGear(h);
/* their kit slot by slot, for a trip's odds (a stolen piece worn in its own slot, 413) */
const kitOf = h => { const S = wornStolen(h), b = baseGear(h); return Object.fromEntries(SLOTS.map(k => [k, {power: S && S.slot === k ? S.power : b}])); };
export const rivalMight = h => powerAt(Math.max(1, h.lv))*rivalGear(h)/gearAt(h.lv);
const seatsOf = ri => 4 + (ri >= 3 ? 1 : 0) + (ri >= 5 ? 1 : 0);      // (the Company's seats: a fifth at rank C, a sixth at A, sim/company.js SEAT_RANKS)
/* the best party a guild can field at `at`: from all its hands, or those given (its parties out left aside), n strong */
export function rivalParty(q, at, from = q.heroes, most = 9){
  const n = Math.min(from.length, seatsOf(rankIndex(q.rank || 'F')), most), up = h => !(h.rest > at);
  const by = from.slice().sort((a, b) => up(b) - up(a) || rivalMight(b) - rivalMight(a) || b.lv - a.lv), P = by.slice(0, n);
  for (const seat of ['healer', 'front']){ if (seats(P.map(h => h.cls))[seat]) continue;      // (a guild fields a healer and a front line when it has them rested)
    const c = by.slice(n).filter(h => up(h) && fills(h.cls, seat)).sort((a, b) => seat === 'healer' ? healRank(a.cls) - healRank(b.cls) : 0)[0]; if (!c) continue;      // (a cleric before a paladin: the owner, 14 Dec)
    let w = -1; for (let i = P.length - 1; i >= 0; i--){ const left = P.filter((_, j) => j !== i).map(h => h.cls); if (!['healer', 'front'].some(k => k !== seat && seats(P.map(h => h.cls))[k] && !seats(left)[k])){ w = i; break; } }
    if (w >= 0) P[w] = c; }
  // five strong or more only with someone who heals, as the guild's own squads (the owner, 14 Dec): else the weakest who
  // does not hold the front stays home
  while (needsHealer(P.map(h => h.cls))){ const i = P.map((h, j) => j).reverse().find(j => !fills(P[j].cls, 'front') || P.filter(h => fills(h.cls, 'front')).length > 1); if (i == null) break; P.splice(i, 1); }
  return P; }
export function rivalOdds(q, P, s, t0){
  if (!P.length) return 0; const G = GRADES[s.grade], know = {}, at = P.map((h, i) => ({name: 'r' + i, cls: h.cls, lv: h.lv, stress: h.rest > t0 ? STRESS.away.edge : 0, gear: kitOf(h)}));
  for (const h of at) for (const k of Object.keys(MOVES)) for (const m of MOVES[k]) know[h.name + '.' + m] = 3*(q.know || 0);
  let p = 1; for (let fl = 0; fl < G.floors; fl++){ const last = fl === G.floors - 1; p *= Math.min(.99, bossOdds(at, s.level, know, last ? 'warden' : fl ? 'sentinel' : 'gravecaller', fl, s.grade, last, 1, G.floors)); }
  return p; }
/* why a rival's trip went as it did, read from the same party and dungeon that settled it (rivalParty, rivalOdds), said
   in the guild's record and the realm feed (the user, 13 Dec: the gear-based result seen in play, iq-m5-407). Nothing
   when the trip was settled elsewhere (a Finder run, a day beside the Company). In words, never numbers. */
export function tripWhy(q, P, s, t0, won){
  if (!P.length) return ''; const seat = seats(P.map(h => h.cls)), n = P.length, tired = P.filter(h => h.rest > t0).length,
    gap = P.reduce((a, h) => a + h.lv, 0)/n - s.level, kit = P.reduce((a, h) => a + rivalGear(h)/gearAt(h.lv), 0)/n;
  if (!won){
    if (!seat.healer) return 'with no healer in the party';
    if (!seat.front) return 'with no one to hold the front';
    if (tired*2 >= n) return 'sent in tired from the last run';
    if (gap < -2) return 'outmatched by its guardians';
    if (kit < .95) return 'in kit behind its level';
    return 'worn down on the deep floors'; }
  if (kit >= 1.02) return 'in new kit';
  if (gap > 2) return 'well above its guardians';
  if ((q.know || 0) >= .6) return 'knowing its guardians';
  return ''; }
const why = w => w ? `, ${w}` : '';
function finishTrip(g, q, T, r){
  if (T.climb) return;      /* (a climb of the Unending: settled as it set out, sim/waitroom.js climbSettle, or played beside the Company, R10 U6) */
  const R = g.realm, s = siteById(T.site); if (!s) return;      /* (the dungeon is gone from the realm since: the party is home with nothing to tell, 441) */
  const G = GRADES[s.grade], squad = !!T.squad;
  const fight = partyOf(q, T), pp = rivalOdds(q, fight, s, T.start), won = T.fwon != null ? !!T.fwon : pp >= RIVAL_TRIP.bar && !T.lost;      /* (the user, 13 Dec: not odds, equipment and skills: the party it fields against the dungeon, no dice, iq-m5-406) */
  const said = T.fwon != null || T.lost ? '' : tripWhy(q, fight, s, T.start, won);      // (said before they rest: who was tired going in)
  for (const h of fight) h.rest = g.clock + (won ? RIVAL_TRIP.rest : RIVAL_TRIP.hurt)*DAY;      // (back from it: a short rest after a clear, a day after a beating)      // (a run with a hero of the guild's in it ends as the Party Finder settled it: sim/finder.js)      // (a day in a dungeon that went badly for them beside the Company: turned back, beaten, robbed, sim/meet.js meetSettle, iq-m5-110)
  q.know = Math.min(.95, q.know + .02);
  // XP: the guild's curve, a contract's worth at this level, to those who went (26 Dec: it went to every hand on the roll)
  const xp = xpNeed(Math.max(1, Math.round(s.level))) / perLevel(s.level) * (won ? 1 : .4) * G.floors / 3;
  for (const h of fight){ const over = h.lv - s.level - 2; learn(h, xp*(over > 0 ? Math.max(.1, 1 - .12*over) : 1));
    if (won && h.gp != null) h.gp = Math.max(h.gp, gearAt(s.level)*RIVAL_TRIP.gear); }      /* (they wear what they find: never behind the dungeon they have just cleared) */
  q.form = won ? Math.min(RIVAL_FORM.most[q.style] ?? 4, (q.form || 0) + RIVAL_FORM.up) : Math.max(-RIVAL_FORM.least, (q.form || 0) - RIVAL_FORM.down);
  /* what a run is worth to the guild's name and chest: its first party's as the Company's is to ours, its squads' as our squads' */
  const nameK = squad ? SQUADS.renown/Math.max(1, (q.out || []).length) : 1, goldK = squad ? SQUADS.gold : 1, fameK = RIVAL_FORM.fame/(RIVAL_FORM.fame + (q.renown || 0));
  const gs = powerAt(s.level) / 720;
  notePerf(g, q.id, won, s.grade);
  if (won){ q.gold += Math.round(1300 * G.floors * gs * (.8 + r()*.4)*goldK); q.renown += Math.round(renownFor(s, {won: true, floors: G.floors, stats: {lts: G.floors - 1}}, s.grade > q.best)*nameK*fameK); q.kills++;      /* (iq-m5-395: rolls by rank like ours, 24 at F/E to 100 at S) */ /* (26 Dec: a win is worth what ours is, by their fame; it was six tenths, and a season's dice on top; a grade cleared for the first time pays as our first clears do) */ q.best = Math.max(q.best, s.grade); q.lastWin = dayNo(g);
    const es = entState(g, s, T.ent); if (es){ es.by = q.name; es.byUntil = g.clock + 2*DAY; }
    // its record (iq-m5-054): clears and its deeds (the fastest clear went 26 Dec: their minutes were never played, only made up)
    fixQ(q); q.clears = (q.clears || 0) + 1;
    const FC = R.firstClear || (R.firstClear = {}), firstEver = !FC[s.id] && !((R.sites[s.id] || {}).clears); if (!FC[s.id]) FC[s.id] = q.name;
    if (!squad || firstEver) rivalDeed(g, q, firstEver ? `First guild to clear ${s.name} (Grade ${roman(s.grade)})${why(said)}.` : `Cleared ${s.name} (Grade ${roman(s.grade)})${why(said)}.`, firstEver && !squad && s.grade >= 3 && dayNo(g) > 0);      /* (a squad's first is on the guild's page, not in the realm's news) */
    if (squad) return rankUp(g, q); if (s.grade >= 3 && !firstEver && r() < .15) feed(g, `${q.name} cleared ${s.name} (Grade ${roman(s.grade)})${why(said)}.`, q);
    if (r() < .12) chat(g, q, 'clear', {site: s.name}, r); }
  else { q.lostRuns = (q.lostRuns || 0) + 1; const beaten = pp < RIVAL_TRIP.grim;      /* (a lost dungeon costs them as it costs us: realm.js renownLoss, by the fame their wins are worth) */
    q.renown -= lossFrom(q.renown, q.rank, Math.round(renownLoss(s, beaten)*nameK*fameK));
    if (!G.deathmark && said && s.grade >= 3 && !squad) rivalDeed(g, q, `Turned back at ${s.name} (Grade ${roman(s.grade)})${why(said)}.`);      // (a beating short of a Deathmark kept on the record with its reason, iq-m5-407)
    if (G.deathmark && fight.length){ const n = pp < RIVAL_TRIP.grim ? 2 : 1; const fell = fight.slice().sort((a, b) => rivalMight(a) - rivalMight(b) || a.lv - b.lv).slice(0, n); for (const h of fell){ const k = q.heroes.indexOf(h); if (k >= 0){ q.heroes.splice(k, 1); q.lost++; q.fellAt = dayNo(g); } }      /* (the weakest of the party that went in fall, one, or two when it was badly outmatched, iq-m5-406) */ rivalDeed(g, q, `Lost ${n > 1 ? 'two heroes' : 'a hero'} in the Deathmark battle at ${s.name}${why(said)}.`); if (!squad && r() < .5) feed(g, `${q.name} lost ${n > 1 ? 'two heroes' : 'a hero'} in the Deathmark battle at ${s.name}${why(said)}.`, q, true); if (!squad && r() < .4) chat(g, q, 'loss', {site: s.name, cls: r.pick(CLS), g: s.grade}, r); } }
  rankUp(g, q);
}
/* a hero of theirs learns: a run's worth, or a day in the yard */
function learn(h, xp){ h.xp = (h.xp || 0) + xp; while (h.lv < 100 && h.xp >= xpNeed(h.lv)){ h.xp -= xpNeed(h.lv); h.lv++; } }
function rankUp(g, q){
  // rank up the same way the guild does, but without a proving clear (their history is off the books)
  let ri = rankIndex(q.rank); while (ri < RANKS.length - 1 && q.renown >= RANKS[ri + 1][1] && q.best >= ri + 1){ ri++; q.rank = RANKS[ri][0]; rivalDeed(g, q, `Rose to rank ${q.rank}.`, ri >= 3); q.roseAt = dayNo(g); }
}
/* a rival guild's run of days: how deep it dares (q.form, in levels, by its way: `up` a clear, `down` a beating; no dice
   since 26 Dec, its own wins and losses only); a guild of sturdy hands or more, or a great one, weathers a long run of
   failures (bad: the share of renown it loses) instead of folding. `fame`: a win's renown shrinks as a guild's fame grows,
   at fame/(fame + renown): one more clear means little to the best-known guild in the land and much to one still making its
   name; the same rule for every guild but ours (iq-m5-334j) */
export const RIVAL_FORM = {up: .1, down: 1.5, least: 4, most: {glory: 6, raider: 5, trader: 4, builder: 3}, sturdy: 99, bad: .02, fame: 250000};
function rivalsDay(g, r){
  const R = g.realm, L = R.rivals.list, day = dayNo(g);
  { const top = new Set(L.filter(q => q.alive).sort((a, b) => b.renown - a.renown || a.id - b.id).slice(0, MEMBERS.great).map(q => q.id)); for (const q of L) q.great = top.has(q.id); }      // (iq-m5-218: the top of the rankings grows into great guilds)
  for (const q of L){ if (!q.alive) continue;
    // now and then a hero walks out: poached, homesick, or tired of the life
    for (let i = q.heroes.length - 1; i >= 0; i--) if (r() < .006) q.heroes.splice(i, 1);
    const lv = avgLv(q) || 1, wage = rivalWage(q, lv); q.gold -= wage;
    const want = rivalWant(q), fee = Math.round(300 * powerAt(lv) / 720);
    // a day in the yard for those at home (26 Dec), as our own hall gives
    { const y = YARD[Math.min(4, rankIndex(q.rank || 'F'))]; for (const h of homeHands(q)) learn(h, xpNeed(h.lv)/perLevel(h.lv)*y); }
    // kit (iq-m5-406): with a chest of `keep` days' wages, the guild buys the heroes whose kit lags most a set of their level,
    // one for each party it fields (26 Dec; it was one a day for a guild of any size)
    { const n = Math.max(1, tripsOf(q).length), top = q.heroes.slice().sort((a, b) => rivalMight(b) - rivalMight(a)).slice(0, n*seatsOf(rankIndex(q.rank || 'F'))).sort((a, b) => rivalGear(a)/gearAt(a.lv) - rivalGear(b)/gearAt(b.lv));
      for (const h of top.slice(0, n)){ const cost = Math.round(300*powerAt(h.lv)/720*RIVAL_TRIP.buy); if (q.gold <= wage*RIVAL_TRIP.keep + cost || rivalGear(h) >= gearAt(h.lv)*RIVAL_TRIP.best) break;
        h.gp = gearAt(h.lv)*RIVAL_TRIP.best; q.gold -= cost; } }
    for (let k = 0, most = 1 + Math.floor(want/30); k < most && q.heroes.length < want && q.gold > fee * 3; k++){ q.gold -= fee; q.heroes.push({cls: rivalHireCls(q, r), lv: Math.max(1, Math.round(lv) - r.int(1, 4))}); }      // what its squads lack, as the Steward's WANTED list reads ours (sim/wanted.js)
    // collapse: too few heroes for too long, or deep in debt
    q.weak = q.heroes.length < 3 ? (q.weak || 0) + 1 : 0;
    let stale = day - (q.lastWin ?? q.founded ?? 0) > 12 && r() < .12;          // a guild that keeps failing loses heart
    // a guild of standing weathers a bad patch (iq-m5-334h): it loses some renown and a few hands, and carries on
    if (stale && (q.great || q.heroes.length >= RIVAL_FORM.sturdy)){ stale = false; q.lastWin = day - 6; q.renown = Math.round(q.renown*(1 - RIVAL_FORM.bad)); for (let k = 0; k < 2 && q.heroes.length > RIVAL_FORM.sturdy; k++) q.heroes.pop(); q.form = Math.min(q.form || 0, 0); if (r() < .3) feed(g, `${q.name} has a bad season: a run of failures, and a few of its hands gone.`, q, true); }
    // a guild that cannot pay its hands lets them go rather than folding (iq-m5-405): all but its core, the best of them, walk
    // out, their unpaid wages going with them, and it carries on as a band of veterans; the same for every guild, the great
    // ones too (three of seven guilds of rank B and above had folded inside a fortnight on a few lost first trips)
    if (q.gold < -wage*6 && q.heroes.length > MEMBERS.core){ q.heroes.sort((a, b) => b.lv - a.lv).splice(MEMBERS.core); q.gold = 0; rivalDeed(g, q, `Let all but its core go, unable to pay them.`); feed(g, `${q.name} cannot pay its hands: all but its veterans walk out.`, q, true); }
    if (q.weak >= 3 || q.gold < -wage*6 || stale){ q.alive = false; R.rivals.gone++; rivalDeed(g, q, `Disbanded on ${dateWord(day)}.`); feed(g, `${q.name} has disbanded${q.weak >= 3 ? ', too few left to carry on' : stale ? ' after a long run of failures' : ', its coffers empty'}.`, q, true); continue; }
  }
  // a weak guild may fold into a stronger friend
  const weak = L.filter(q => q.alive && q.heroes.length <= 3), strong = L.filter(q => q.alive && q.heroes.length >= 5);
  if (weak.length && strong.length && r() < .15){ const a = r.pick(weak), b = r.pick(strong); if (Math.abs(avgLv(a) - avgLv(b)) < 15){ b.heroes.push(...a.heroes.slice(0, 2)); b.gold += Math.max(0, a.gold); a.alive = false; R.rivals.gone++; feed(g, `${a.name} merges into ${b.name}.`, b); } }
  // new guilds: more often when work goes unclaimed or the Cult is strong; the realm carries what it has work for
  const alive = L.filter(q => q.alive).length, threat = (R.threat || 0) / 100, K = 36 + 18*threat + 10*Math.sin(day / 23), p = alive < K ? Math.max(.06, .6 * (K - alive) / K) : .015;
  if (r() < p){ const veteranSplit = r() < .2 && alive; const parent = veteranSplit ? r.pick(L.filter(q => q.alive && q.heroes.length >= 6)) : null;
    const q = makeRival(R, r, parent ? Math.round(avgLv(parent)) - 3 : r.int(1, 8), day); L.push(q); rivalDeed(g, q, parent ? `Founded on ${dateWord(day)} by heroes who left ${parent.name}.` : `Founded on ${dateWord(day)}.`);
    if (parent){ parent.heroes.splice(0, 2); feed(g, `A quarrel splits ${parent.name}: ${q.name} is founded under ${q.leader}.`, q); } else feed(g, `A new guild, ${q.name}, hangs its banner in ${q.home === 'town' ? 'Greywater' : 'the north'}.`, q); }
  // the dead are forgotten after a while
  if (L.length > 140) R.rivals.list = L.filter(q => q.alive || day - (q.founded || 0) < 60);
  perfDay(g);
  nameNew(g);
}
/* (q may be an ambush's record: {id, banner: {cols}}) */
function feed(g, text, q, bad){ const R = g.realm; q = q || {}; R.feed.push({day: dayNo(g), text, rival: q.id, col: q.banner ? q.banner.cols[0] : undefined, bad}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }

/* the leaderboard: every living guild and the player's, by renown. `lv`: the level of a guild's best party, read the same
   way for every guild (26 Dec: theirs was the mean of all their hands and ours our middle hero, so neither said how strong
   a guild is, and a hall full of new hands made it look weak) */
const partyLv = hs => { const L = hs.map(h => h.lv || 1).sort((a, b) => b - a).slice(0, 6); return Math.round(L.reduce((a, v) => a + v, 0)/Math.max(1, L.length)) || 1; };
export function leaderboard(g){
  const R = g.realm, rows = (R.rivals ? R.rivals.list.filter(q => q.alive) : []).map(q => ({name: q.name, rank: q.rank, renown: q.renown, lv: partyLv(q.heroes), heroes: q.heroes.length, best: q.best, stand: q.stand, banner: q.banner, style: q.style, id: q.id, founded: q.founded}));
  rows.push({name: g.name || DEFAULT_NAME, you: true, rank: R.rank, renown: R.renown, lv: partyLv(Object.values(g.heroes)), heroes: Object.keys(g.heroes).length, best: Math.max(0, ...SITES.filter(s => R.sites[s.id] && R.sites[s.id].clears).map(s => s.grade))});
  return rows.sort((a, b) => b.renown - a.renown);
}
/* a rival party at the same entrance as the guild's: help with the boss, a race for the vault, or a rescue */
export function meetAt(g, siteId, ent){
  const R = g.realm; if (!R.rivals) return null;
  const q = R.rivals.list.find(q => q.alive && tripsOf(q).some(T => T.site === siteId && T.ent === ent && rivalAt(g, q, T).phase === 'in'));
  if (!q) return null;
  const r = rng(hashSeed('meet', q.id, g.clock | 0)), kind = q.stand > 20 || q.style === 'trader' ? 'help' : q.style === 'raider' || q.stand < -20 ? 'race' : r() < .35 ? 'rescue' : 'help';
  return {id: q.id, name: q.name, kind};
}

/* ---------------------------------------------------------------- the wall: rivals post on the guild board the way players
   write (lowercase, short, the odd typo), about what really happened; and now and then a rival asks the guild for
   something. Ignored, the Charter decides when the timer runs out. */
/* the wall's posts are put together by the language engine (sim/wall.js, iq-m5-064): each guild in its own voice */
function chat(g, q, key, vars, r){ wallThread(g, q, key, Object.assign({town: 'Greywater'}, vars || {}), RIV_ON(g)); }
const RIV_ON = g => { const R = g.realm, hour = Math.floor(((g.clock || 0) % DAY) / HOUR); return ((R.rivals || {}).list || []).filter(q => q.alive && isOnline(q, hour)); };
/* a post from a rival about a raid on the guild's hall (sim/vault.js) */
export function rivalChat(g, q, key, r){ chat(g, q, key, {}, r); }
/* a post from a rival about something the guild did, with its words filled in (the Treasury's statues, iq-m5-046) */
export function rivalSays(g, q, key, vars, r){ chat(g, q, key, vars, r); }
/* an hour of chatter: online rivals post now and then, and react to what the guild has done */
export function wallHour(g){
  const R = g.realm; if (!R.rivals) return; const hour = Math.floor(((g.clock || 0) % DAY) / HOUR), r = rng(hashSeed('wall', (g.clock / HOUR) | 0, R.seed));
  const on = R.rivals.list.filter(q => q.alive && isOnline(q, hour)); if (!on.length) return;
  // what happened, and the day's chatter, in each guild's own voice (sim/wall.js, iq-m5-064)
  const H = Math.floor((g.clock || 0) / HOUR);
  wallEvents(g, on, {avgLv, list: R.rivals.list.filter(q => q.alive), arcTitle: id => (arcById(id) || {title: 'a tale'}).title.replace(/^[IVX]+ · /, ''), feastsNow: feastsAhead(R.seed, H, 1).filter(f => f.start === H)});
  // a request for the guild, at most one open at a time: only where yes and no each cost or bring something (the user, 29 Dec:
  // "how is this a request, it's useless"). A tip is free, so it is no request: told in the feed, and it works at once
  if (!R.request && r() < .04){ const q = r.pick(on), kind = r.weighted([['lend', 2], ['trade', 2], ['tip', 1.5], ['truce', q.stand < -20 ? 2 : 0]]), lv = Math.round(avgLv(q)), gs = powerAt(lv) / 720;
    if (kind === 'lend'){ postAsk(g, q, r, on); return; }      // (an ask for a hand on the wall; a request comes to you when one of ours fits)
    const s = r.pick(SITES.filter(z => !z.gone && R.sites[z.id] && R.sites[z.id].state === 'charted')) || SITES[0];
    if (kind === 'tip'){ tellTip(g, q, s.id); return; }
    R.request = {from: q.id, name: q.name, col: q.banner.cols[0], kind, until: g.clock + 6*HOUR, site: s.id, gold: Math.round((kind === 'lend' ? 400 : 900) * gs),
      text: ''};
    R.request.text = ({lend: `${q.name} asks to borrow a hero for a day for a run at ${s.name}. They offer {gold} gold and owe the guild a favour.`, trade: `${q.name} offers a sealed chest from ${s.name} for {gold} gold. Could be anything.`, truce: `${q.name} proposes a truce. Say yes and the bad blood is over: you are Neutral to each other, and the Steward leaves their hall alone. Say no and the feud goes on.`})[kind].replace('{gold}', whole(R.request.gold)); }
}
/* another guild's tip: one of our charted dungeons is richer than it looks. Nothing to answer. */
function tellTip(g, q, site){ const R = g.realm, s = siteById(site), st = s && R.sites[s.id]; if (!s) return; if (st) st.grown = Math.max(st.grown || 0, 1);
  if (q.id) touchRival(g, q, 0, 'request', 'They passed the «G» a tip.'); R.feed.push({day: dayNo(g), text: `${q.name} passes on a tip: ${s.name} is richer than it looks.`, col: q.col || q.banner.cols[0]}); }
/* an older save may hold a tip still waiting for an answer: it is told as it loads (sim/guild.js fixGuild) */
export function oldTip(g){ const R = g.realm, Q = R && R.request; if (!Q || Q.kind !== 'tip' || !R.feed || !R.sites) return; R.request = null; tellTip(g, ((R.rivals || {}).list || []).find(z => z.id === Q.from) || {name: Q.name, col: Q.col}, Q.site); }
/* answer the open request (or let the Charter answer it when the timer runs out) */
export function answerRequest(g, yes, intoStash, makeChest){
  const R = g.realm, Q = R.request; if (!Q) return;
  /* RECENT (iq-m5-334z): the request as it was, what was answered and by whom (the Charter when its time ran out); a no may
     be taken up again while they still ask (sim/recentstate.js). Written after the answer, read by nothing in the sim */
  const q = R.rivals && R.rivals.list.find(z => z.id === Q.from), by = (g.clock || 0) > (Q.until || 0) ? 'charter' : 'you', st0 = q ? (q.stand || 0) : 0, pf0 = q ? q.pfAsk || 0 : 0, hl0 = q && q.hist ? q.hist.length : 0;
  const Q0 = Object.assign({}, Q, {picks: (Q.picks || []).slice()});
  answerRequest0(g, yes, intoStash, makeChest);
  noteRecent(g, {k: Q.kind === 'finder' ? 'finder' : 'request', key: 'request:' + Q.from + ':' + Q.kind + ':' + Math.round(Q.until || 0), title: `${Q.kind === 'finder' ? 'An ask from' : 'A request from'} ${Q.name}`, text: Q.text || '',
    ans: yes ? 'ACCEPT' : 'DECLINE', by, no: !yes, ref: {Q: Q0, stand: q ? (q.stand || 0) - st0 : 0, pfAsk: pf0, hist: q && q.hist ? q.hist.length - hl0 : 0}}); }
function answerRequest0(g, yes, intoStash, makeChest){
  const R = g.realm, Q = R.request; if (!Q) return; R.request = null;
  const q = R.rivals.list.find(z => z.id === Q.from), say = t => R.feed.push({day: dayNo(g), text: t, col: Q.col});
  if (Q.kind === 'finder'){ const t = answerFinder(g, Q, yes); if (t) say(t); return; }
  if (!yes){ if (q) touchRival(g, q, 0, 'request',      /* (turning them down costs nothing: the user, 25 Nov, "in real life it doesnt matter") */ `The «G» turned down their ${({lend: 'request for a hero', trade: 'offer of a chest', tip: 'tip', truce: 'truce'})[Q.kind]}.`); say(`The guild turned down ${Q.name}.`); return; }
  if (Q.kind === 'lend'){      // the hero really goes: by the roads, a day's work, home; paid at the end (iq-m5-144, sim/loans.js)
    const L = startLoan(g, {kind: 'rival', from: Q.from, guild: Q.name, col: Q.col, site: Q.site, gold: Q.gold});
    if (!L){ say(`No hero was free to lend ${Q.name}.`); return; }
    if (q) touchRival(g, q, 0, 'request', `The «G» said yes to their request for a hero.`); }      /* (nothing for saying yes: the run's outcome moves it, sim/loans.js) */
  else if (Q.kind === 'trade'){ if (g.gold < Q.gold){ say(`The guild couldn't afford ${Q.name}'s chest.`); return; } spend(g, Q.gold, 'purchases'); const it = makeChest(Q); if (it) intoStash(it); if (q) touchRival(g, q, 0, 'request', 'The «G» bought a chest from them.'); say(`Bought ${Q.name}'s chest${it ? `: ${it.name}` : ''}.`); }      // (the headless tools give no chest)
  else if (Q.kind === 'tip') tellTip(g, q || {name: Q.name, col: Q.col}, Q.site);      /* (only an older save's) */
  else if (Q.kind === 'truce'){ if (q) touchRival(g, q, Math.max(0, 0 - (q.stand || 0)), 'request', 'A truce with the «G».');      /* (a truce brings them to Neutral at most, iq-m5-334m) */ say(`A truce with ${Q.name}.`); }
}
/* the Charter's answer: Bold says yes to work and deals, Careful says no, Save never buys */
export function charterAnswer(g){ const Q = g.realm.request, C = g.charter || {}; if (!Q) return false;
  if (Q.kind === 'finder') return charterFinder(g);
  if (Q.kind === 'trade') return C.purse !== 'Save' && C.temperament === 'Bold'; if (Q.kind === 'lend') return C.care === 'Push' || C.temperament === 'Bold';
  return true; }

/* ---------------------------------------------------------------- the other guilds fleshed out (iq-m5-054, the user's points
   18 and 11): what each guild has done (its deeds), what has passed between it and the player's guild (its history, from
   which a rivalry grows: every meeting on the road, in a dungeon or a town, every request, raid and ambush moves its
   standing and is remembered), the board the plan named (renown; until 26 Dec the deepest grade cleared and the fastest clear of
   it), and the guild's one way to strike at a rival on the road before M6: an ambush laid for its next party. */
export const STYLE_WORD = {raider: 'Raiders: they take what others have, and raid halls.', trader: 'Traders: they buy, sell and share the road.', builder: 'Builders: careful, many heroes, slow and sure.', glory: 'Glory hunters: the hardest dungeons, first.'};
export const STAND_WORD_LINE = {Nemesis: 'They hate the guild: they raid its hall when they can, and block its roads.', Rival: 'They resent the guild: hard words on the board, and sometimes the road blocked.', Neutral: 'Neither friend nor foe.', Friendly: 'They like the guild: they share fires, maps and news.', Ally: 'Sworn friends: they help with bosses and never raid the hall.'};
const fixQ = q => { if (!q.deeds) q.deeds = []; if (!q.hist) q.hist = []; if (q.clears == null) q.clears = q.kills || 0; return q; };
/* a deed of a guild's, kept for its page (and told in the feed when tell is set) */
export function rivalDeed(g, q, text, tell){ fixQ(q); q.deeds.push({day: dayNo(g), text}); if (q.deeds.length > 10) q.deeds.splice(0, q.deeds.length - 10); if (tell) feed(g, text, q); }
/* something that passed between a guild and the player's guild: its standing moves by d, it is remembered (kind: road, town,
   dungeon, request, raid, ambush, help), and when the standing crosses into a new word the realm hears of it
   (say: where the line goes instead of straight into the feed, the Guild Tourney's crier, so a standing won in a bout is told
   as that bout ends before the crowd, 15 Dec) */
export function touchRival(g, q, d, kind, text, say){
  if (!q || q.cult) return; fixQ(q); const was = standWord(q.stand || 0);
  q.stand = Math.max(-100, Math.min(100, Math.round((q.stand || 0) + (d || 0))));
  q.hist.push({day: dayNo(g), kind, text, d: d || 0}); if (q.hist.length > 12) q.hist.splice(0, q.hist.length - 12);
  const now = standWord(q.stand); if (now !== was){ const worse = (d || 0) < 0;
    const line = worse ? `${q.name} now count the «G» as ${now === 'Nemesis' ? 'their nemesis' : now === 'Rival' ? 'a rival' : now.toLowerCase()}.` : `${q.name} think better of the «G»: ${now === 'Ally' ? 'allies now' : now === 'Friendly' ? 'friends now' : 'no longer enemies'}.`;
    if (say) say(line, {rival: q.id, col: q.banner ? q.banner.cols[0] : undefined, bad: worse}); else feed(g, line, q, worse); }
}
/* the boards: the guilds by renown, and up and down the Unending; `clears`: every clear by any of a guild's parties, ours
   the Company's and every squad's, the short-lived dungeons long gone among them (their list is SITES no more) */
export function boards(g){
  const rows = leaderboard(g), R = g.realm, L = (R.rivals ? R.rivals.list : []);
  for (const r of rows){ if (r.you){ r.clears = Object.values(R.sites).reduce((a, s) => a + (s.clears || 0), 0); r.best = Math.max(r.best, ...(g.trophies || []).filter(t => !String(t.site).startsWith('epic:')).map(t => t.grade || 0)); continue; } const q = L.find(z => z.id === r.id) || {}; r.clears = q.clears || q.kills || 0; }
  /* the Unending's two boards (R10, U6): each guild's best floor up the Spire and down the Roots, this season and all time */
  const UR = (R.unending && R.unending.records) || null, sn = (g.themes && g.themes.n != null) ? g.themes.n : null, tower = way => { if (!UR) return [];
    return rows.map(r => { const c = (UR[way] || {})[r.you ? 'you' : 'q' + r.id]; return c && c.floor ? Object.assign({}, r, {floor: c.floor, season: c.sn === sn ? c.sfloor || 0 : 0, with: c.with || []}) : null; }).filter(Boolean).sort((a, b) => b.floor - a.floor || b.season - a.season || b.renown - a.renown); };
  return {renown: rows, spire: tower('spire'), roots: tower('roots'), tower: !!(R.unending && R.unending.opened)};
}
/* ---------------------------------------------------------------- an ambush on the road (the user's point 11: "an option to
   raid or attack (making rivals)"; raiding halls stays M6)
   The guild lays an ambush for a rival guild's next party: the next time the Company is on the road (within three days),
   it waits for them on the way and falls on them, played as a road scene on the combat engine against heroes of that
   guild at their own level (sim/events.js 'waylay'). Hard but fair: won, the Company takes their purses and renown, but
   that guild's standing falls hard and it bears a grudge (more raids on the hall), the other guilds think a little less
   of the guild, and the house whose roads these are frowns on a feud; lost, the Company is beaten and robbed, and that
   guild crows about it. Nobody dies: the beaten get up and limp on. */
export const AMBUSH = {days: 3, standWin: -30, standLoss: -15, others: -2, rep: -8, minHeroes: 3};
export const ambushFor = g => { const A = g.realm && g.realm.ambush; return A && dayNo(g) <= A.until ? A : null; };
/* can the guild lay an ambush for this guild now? null, or why not in plain words */
export function ambushWhyNot(g, q){
  if (!q || !q.alive) return 'That guild is no more.'; if (q.cult) return null;
  if ((q.heroes || []).length < AMBUSH.minHeroes) return 'They have too few heroes left to send a party out.';
  if (((g.realm.together || {}).pacts || []).some(p => p.id === q.id)) return 'They are sworn allies of the «G»: end the pact before laying an ambush for them.';      // (a pact, iq-m5-291)
  const A = ambushFor(g); if (A && A.id === q.id) return 'An ambush is already laid for them.';
  if (!((g.company && g.company.members) || []).some(n => g.heroes[n])) return 'The guild has no Company to lay it.';
  return null; }
export function layAmbush(g, q){ const why = ambushWhyNot(g, q); if (why) return why; const day = dayNo(g);
  g.realm.ambush = {id: q.id, name: q.name, col: q.banner.cols[0], from: day, until: day + AMBUSH.days};
  feed(g, `The Company will lie in wait for the next party of ${q.name} it meets on the road, within ${AMBUSH.days} days.`, q); return null; }
export function callOffAmbush(g){ const A = g.realm.ambush; if (!A) return; g.realm.ambush = null; feed(g, `The ambush for ${A.name} is called off.`, {id: A.id, banner: {cols: [A.col]}}); }
/* each day: an ambush nobody sprang lapses */
export function ambushDay(g){ const A = g.realm && g.realm.ambush; if (A && dayNo(g) > A.until){ g.realm.ambush = null; feed(g, `The Company never met a party of ${A.name} on the road; the ambush is called off.`, {id: A.id, banner: {cols: [A.col]}}); } }
/* the rival's side of an ambush: the scene's foes are its heroes, at their own level against the Company's (foeK) */
export function ambushParty(g, q, companyLv){ const hs = q.heroes.slice().sort((a, b) => b.lv - a.lv).slice(0, 4);
  for (const h of q.heroes) if (h.stolen && !hs.includes(h)){ let i = hs.length - 1; while (i > 0 && hs[i].stolen) i--; if (hs.length < 4) hs.push(h); else hs[i] = h; }      // the hero who holds a stolen piece always rides in the party ambushed (sim/theft.js, 413)
  const lv = hs.reduce((a, h) => a + h.lv, 0)/Math.max(1, hs.length);
  return {heroes: hs, lv, foeK: Math.max(.7, Math.min(1.9, Math.pow(levelFactor(lv, companyLv), 1.4)))*1.25}; }
/* after the ambush: what it costs or brings (won: the Company won the fight) */
export function ambushAfter(g, q, won, houseKey){
  const R = g.realm, ri = rankIndex(q.rank), friendly = (q.stand || 0) >= 20; R.ambush = null; fixQ(q);
  if (won){ touchRival(g, q, AMBUSH.standWin, 'ambush', 'The «G» ambushed one of their parties on the road, and won.'); q.grudge = Math.min(3, (q.grudge || 0) + 1);
    q.renown = Math.max(0, q.renown - (5 + 5*ri)); for (const o of R.rivals.list) if (o.alive && o !== q && !o.cult) o.stand = Math.max(-100, (o.stand || 0) + AMBUSH.others);
    rivalDeed(g, q, `A party of ${q.name} was ambushed on the road by the «G».`);
    if (hashSeed(q.id, dayNo(g)) % 3) chat(g, q, 'ambushed', {}, rng(hashSeed('ambushchat', q.id, dayNo(g))));
    return {renown: friendly ? 0 : 2 + ri, stand: AMBUSH.standWin, rep: AMBUSH.rep, betrayal: friendly}; }
  touchRival(g, q, AMBUSH.standLoss, 'ambush', 'The «G» tried to ambush one of their parties on the road, and was beaten.'); q.grudge = Math.min(3, (q.grudge || 0) + 1); q.renown += 3 + 2*ri;
  rivalDeed(g, q, `${q.name} beat off an ambush by the «G» on the road.`, true);
  chat(g, q, 'ambush_won', {}, rng(hashSeed('ambushchat', q.id, dayNo(g)))); return {renown: 0, stand: AMBUSH.standLoss, rep: Math.round(AMBUSH.rep/2)};
}
/* what a guild is up to right now, in a line */
export function rivalNow(g, q){ const RP = ((g.realm.raids || {}).plan) || null;
  if (RP && RP.by === q.id){ const t = g.clock || 0, D = RP.road; return !D || t < D.leave ? 'Its raiders are mustering at home to raid «G»\'s hall.' : 'Its raiders are on the road to «G»\'s hall.'; }      // (iq-m5-197: the raiders' road, sim/vault.js raidRoad)
  const n = (q.out || []).length, more = !n ? '' : ` ${n < 13 ? ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][n - 1] : n} more ${n > 1 ? 'parties are' : 'party is'} out on ${n > 1 ? 'contracts of their' : 'a contract of its'} own.`;
  if (!q.trip) return `${n ? 'Its first party is resting' : 'Resting'} at home${q.home === 'town' ? ' in Greywater' : ''}.${more}`; const s = siteById(q.trip.site), at = rivalAt(g, q); if (!s || !at) return `Out on the roads.${more}`;
  return more ? rivalWay(s, at).replace('A party', 'Its first party') + more : rivalWay(s, at); }
function rivalWay(s, at){ return at.phase === 'out' ? `A party is on the road to ${s.name}.` : at.phase === 'in' ? `A party is inside ${s.name}.` : `A party is on the way home from ${s.name}.`; }
