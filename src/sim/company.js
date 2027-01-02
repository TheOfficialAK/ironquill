/* The Company (iq-m5-012): the player's own group, the founders by default, up to four. The camera follows them and
   the player guides their journey: whenever they are not in a dungeon, the player can name their next stop (a charted
   site, Greywater or the hall). Without a pick, the Steward chooses. Everything that happens at each place is
   autonomous. The Company no longer walks home after every contract: it camps at the site, rests, and moves on to the
   next stop, going home when the hall needs it, someone is hurt, or it has been out a while.
   A Company hero who is wounded stays behind to mend and the best fit hero of the guild (same class first) stands in
   until they are fit again; then the stand-in goes back to their squad. Seeded and deterministic like every trip. */
import { noteRecent } from './recent.js';      // RECENT (iq-m5-334z)
import { sendOut } from './rejoin.js';      // a newcomer sets out for the Company at once (iq-m5-324b)
import { commLean, leanWords } from './commissions.js';
import { loanOf, loanWhere } from './loans.js';      // a hero lent to another guild (iq-m5-144)
import { isFront, isHealer, lacking, fills, seatScore } from './classes.js';
import { arcVisit } from './arcs.js';
import { FOUNDERS, SETTLE } from './people.js';
import { keepRan } from './newtalk.js';      // dungeons side by side, for how they talk (456)
import { injured, postBound } from './hall.js';
import { gearFor } from './items.js';
import { dayNo, powerAt, GONE, HOUR, SITES, GRADES, NODES, TOWN, HALL, siteById, route, pathLen, blocked, weatherAt, pickContract, pickSalt, siteLevel, rankIndex, RANKS, provingSite, STEWARD_PICK } from './realm.js';
import { LANDS, landOpen } from './newlands.js';
import { arcSites, mainSites } from './arcs.js';
import { qdReadyWithCompany as qdWithCompanyReady } from './questdungeons.js';
import { questSites } from './life.js';
import { hasPerk } from './houses.js';
import { placeById, WALK_PX, cityWay } from './world.js';
import { legAt, journeyPlan, withNights, hourOfClock, roadBeside } from './travel.js';
import { priceScale } from './town.js';
import { baseFor, campWork, campFirst, campHolds, theCamp, campReturn } from './camps.js';
import { chapterOpen } from './chapter.js';
import { gamesSteer } from './games.js';
import { sightById } from './sights.js'; import { askSteer } from './sightasks.js';      // somebody near by asks for the guild at a sight
import { rebuildSteer } from './works.js';
import { cultSteer } from './cultwarn.js';      // a town the Cult means to fall on (iq-m5-327)
import { ashSteer } from './ashcult.js';      // the Cult's web (iq-m5-346)
import { trackedNext, questVisit } from './questlog.js';
import { feastsAhead, feastAt, feastName, feastFor, FEASTS } from './places.js';
import { heldByGear, smithDetour, wornEnough } from './wear.js';
import { REST as REST_H } from './trip.js';      // the rest on arriving somewhere (the smith's detour compares it)
import { relicPower } from './relics.js';
import { longOdds } from './finder.js';
import { the } from './words.js';
import { lootForCompany } from './lostraid.js';
import { setSites } from './sets.js';      // item sets (iq-m5-217)

/* A Company of six (the user, 3 Nov): the four founders ride with it for good (never swapped out); the guild's rank
   opens more seats, a fifth at rank C and a sixth at rank A, which only the player fills, changes or empties (the
   Steward may suggest; the player's choice stands). The first weeks play as before, with the four. */
export const BASE_SEATS = 4, COMPANY_MAX = 6, SEAT_RANKS = [null, null, null, null, 'C', 'A'];
export const seatsFor = g => { const i = rankIndex((g && g.realm && g.realm.rank) || 'F'); return 4 + (i >= rankIndex('C') ? 1 : 0) + (i >= rankIndex('A') ? 1 : 0); };
export const isFounder = (g, n) => !!(g && g.heroes && g.heroes[n]) && FOUNDERS.some(f => f.name === n);
/* the Company's record on the guild; founders first, then the highest-level heroes */
export function fixCompany(g){
  const C = g.company || (g.company = {});
  if (!Array.isArray(C.members)) C.members = [];
  C.members = C.members.filter(n => g.heroes && g.heroes[n]);
  if (!C.seeded){ C.seeded = true;
    if (!C.members.length){ for (const f of FOUNDERS) if (g.heroes[f.name] && C.members.length < BASE_SEATS) C.members.push(f.name);
      for (const [n] of Object.entries(g.heroes).sort((a, b) => (b[1].lv || 1) - (a[1].lv || 1))) if (C.members.length < BASE_SEATS && !C.members.includes(n)) C.members.push(n); } }
  // the founders ride with it for good: one swapped out before the Company of six (an older save) takes their seat back,
  // in place of the last who is not a founder (who goes home by the roads, sim/rejoin.js releaseLeavers)
  for (const f of FOUNDERS) if (g.heroes && g.heroes[f.name] && !C.members.includes(f.name)){
    if (C.members.length >= seatsFor(g)){ const i = C.members.map((n, k) => [n, k]).reverse().find(([n]) => !FOUNDERS.some(q => q.name === n)); if (!i) continue; C.members.splice(i[1], 1); }
    C.members.splice(FOUNDERS.findIndex(q => q.name === f.name), 0, f.name);
    feed(g, `${f.name} takes their seat in the Company again: the founders ride with it for good.`); }
  // never more than the rank's seats (the last to join leave first)
  while (C.members.length > seatsFor(g) && C.members.some(n => !FOUNDERS.some(q => q.name === n))){ const i = C.members.map((n, k) => [n, k]).reverse().find(([n]) => !FOUNDERS.some(q => q.name === n)); C.members.splice(i[1], 1); }
  if (C.stand == null) C.stand = {};
  if (C.since == null) C.since = 0;           // contracts since the Company was last at the hall
  if (!C.hand || typeof C.hand !== 'object') C.hand = {};      // a newcomer on the way: who keeps their seat (iq-m5-093)
  if (C.opened == null) C.opened = BASE_SEATS;      // the seats the Steward has already offered to fill
  return C;
}
/* a seat newly opened by the guild's rank: the Steward suggests who should fill it, on a decision card the player
   answers (TAKE them, CHOOSE another, LATER). The suggestion follows the party rule: someone at the front, someone who
   heals, then a calling the Company lacks; the fittest such hero at the hall or on party duty. Called hourly */
export function seatHour(g){
  const C = fixCompany(g), R = g.realm; if (!R) return; const seats = seatsFor(g);
  if (R.seatAsk && (R.seatAsk.answer || C.members.length >= seats)){ if (!R.seatAsk.answer) R.seatAsk.answer = 'filled'; }
  if (R.seatAsk && !R.seatAsk.answer) return;
  if (C.opened >= seats) return;
  if (C.members.length >= seats){ C.opened = seats; return; }
  const s = stewardSeat(g); if (!s) return;      // (nobody free to suggest yet: the card comes when someone is; ADD fills it meanwhile)
  C.opened++; R.seatAsk = {seat: C.opened, at: g.clock || 0, n: s.n, why: s.why, answer: null};
  feed(g, `Rank ${SEAT_RANKS[C.opened - 1]} opens a ${C.opened === 5 ? 'fifth' : 'sixth'} seat in the Company. The Steward suggests ${s.n}: ${s.why}. You choose who fills it.`, {good: true});
}
export function stewardSeat(g){
  const C = fixCompany(g), have = C.members.map(n => g.heroes[n].cls), need = lacking(have), away = new Set(awayNames(g));
  const cand = Object.entries(g.heroes).filter(([n, h]) => !C.members.includes(n) && !postBound(h) && !injured(g, h));
  if (!cand.length) return null;
  const score = ([n, h]) => (h.saveFor ? 1000 : 0) + (need.some(k => fills(h.cls, k)) ? 100 : 0) + (have.includes(h.cls) ? 0 : 30) + (h.duty === 'party' ? 8 : 0) + (away.has(n) ? -4 : 0) + (h.lv || 1) + 10*(h.acumen || .6);
  const [n, h] = cand.sort((a, b) => score(b) - score(a) || (a[0] < b[0] ? -1 : 1))[0];
  const why = h.saveFor ? 'you saved them for the Company' : need.some(k => fills(h.cls, k)) ? `the Company wants ${need.includes('healer') && fills(h.cls, 'healer') ? 'another who heals' : 'another at the front'}` : !have.includes(h.cls) ? 'a calling the Company does not have' : `the fittest hero free (level ${h.lv || 1})`;
  return {n, why};
}
/* SAVE FOR THE COMPANY (CQ4c): a hero outside the Company kept for its next seat: they go on levelling in their squad,
   the Steward never lends them nor puts them on the Party Finder, and the card for seat 5 or 6 names them first */
export function saveForCompany(g, n, on){ const h = g.heroes && g.heroes[n]; if (!h || fixCompany(g).members.includes(n)) return false;
  if (on) h.saveFor = true; else delete h.saveFor; return true; }
/* the player's answer to the Steward's suggestion */
export function answerSeat(g, take){ const Q = g.realm && g.realm.seatAsk; if (!Q || Q.answer) return false; Q.answer = take ? 'yes' : 'later';
  noteRecent(g, {k: 'seat', key: 'seat:' + Q.seat, title: `A ${Q.seat === 5 ? 'fifth' : 'sixth'} seat in the Company`, text: `The guild's rank opened a ${Q.seat === 5 ? 'fifth' : 'sixth'} seat in the Company.${Q.n ? ` The Steward suggested ${Q.n}: ${Q.why}.` : ''}`,
    ans: take ? `TAKE ${String(Q.n || '').split(' ')[0].toUpperCase()}` : 'LATER', by: 'you', no: !take, ref: {seat: Q.seat}});      /* RECENT (iq-m5-334z) */ if (take && Q.n) return promote(g, Q.n, null); return true; }
export const isCompany = (g, n) => fixCompany(g).members.includes(n);
/* changing who is in the Company (iq-m5-093, the user, 3 Nov: "does the game account for if i wish to change heroes
   out from the company?"). Who is in it changes at once; where everyone is follows the roads. At the hall the one
   leaving simply stays home and the newcomer sets out with the others. While the Company is out (resting far away,
   camped at a dungeon, inside one, on the road) the newcomer travels to it from wherever they are (sim/rejoin.js
   sendToCompany) and the one leaving keeps the seat until they arrive (C.hand: {newcomer: who keeps their seat}), so
   the Company is never short on the road; then the one leaving hands over and goes home by the roads (sim/rejoin.js
   releaseLeavers), or, wounded, stays with the Company until mended (the wounded never go home alone). A swap that
   would leave the Company with nobody at the front or nobody who heals is refused, with the reason (swapWhy). Skills,
   gear, squires and colts belong to their hero and go with them; the pack stays with the Company. */
export const companyOut = g => { const T = g.realm && g.realm.trip; return !!(T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')); };
const withCoNow = (g, n) => { const T = g.realm && g.realm.trip; return companyOut(g) && ((T.party || []).includes(n) || (T.carry || []).includes(n)); };
const SEAT_WORD = {front: 'nobody at the front', healer: 'nobody who heals'};
/* why a hero cannot take a place in the Company now (or null): the seats are the party rule (iq-m5-066) */
export function swapWhy(g, n, out){
  const C = fixCompany(g), h = g.heroes[n]; if (!h) return 'No such hero.'; if (C.members.includes(n)) return `${n} is in the Company already.`;
  if (out && isFounder(g, out)) return `${out} is a founder: the founders ride with the Company for good.`;
  if (!out){ const seats = seatsFor(g); if (C.members.length < seats) return null;
    return seats < COMPANY_MAX ? `Every seat is taken: rank ${SEAT_RANKS[seats]} opens another.` : 'Every seat is taken: change who sits in one.'; }
  if (!C.members.includes(out)) return 'Choose whose seat they take.';
  const cls = m => (g.heroes[m] || {}).cls, before = lacking(C.members.map(cls)), lost = lacking(C.members.map(m => m === out ? h.cls : cls(m))).filter(k => !before.includes(k));
  return lost.length ? `Would leave the Company with ${lost.map(k => SEAT_WORD[k]).join(' and ')}.` : null;
}
/* what follows a swap, in words, before it is made (the Company sheet) */
export function swapWhat(g, n, out){      // (n null: whoever the player chooses)
  const T = g.realm && g.realm.trip, who = n || 'whoever you choose', comes = n ? `${n} arrives` : 'they arrive';
  const rq = m => ((g.realm && g.realm.rejoin) || []).find(q => q.name === m), duty = m => (g.heroes[m] || {}).duty === 'party' ? ' and goes back to the squads' : '';
  if (!companyOut(g)) return !out ? '' : rq(out) ? `${out} comes home to the hall${rq(out).phase === 'mend' || rq(out).phase === 'healers' ? ' once mended' : ''}${duty(out)}.` : `${out} stays at the hall${duty(out)}.`;
  const goal = !T ? 'the hall' : T.phase === 'delve' ? (T.door ? placeName(T.door) : `the camp at ${placeName(T.site)}`) : placeName(T.phase === 'home' ? T.place : T.kind === 'move' ? T.dest : T.site);
  const there = n && withCoNow(g, n) ? `${n} is with the Company already` : `${who} travels to meet the Company at ${goal}`;
  if (!out) return `${there}.`;
  if (!withCoNow(g, out)) return `${there}; ${out} goes home to the hall${rq(out) && rq(out).phase !== 'road' ? ' once mended' : ''}.`;
  const inside = T.phase === 'delve' ? ', fighting on inside,' : '';      // (in a dungeon now)
  return n && withCoNow(g, n) ? `${there}; ${out} heads home to the hall when it next rests.` : `${there}; ${out} keeps the seat${inside} until ${comes}, then heads home to the hall${(T.carry || []).includes(out) ? ' once mended' : ''}.`;
}
/* add a hero to the Company, in place of another when it is full; false when it cannot be done (swapWhy says why) */
export function promote(g, n, out){
  const C = fixCompany(g); if (!g.heroes[n] || C.members.includes(n) || swapWhy(g, n, out)) return false;
  const T = g.realm && g.realm.trip, away = companyOut(g), RJ = (g.realm && g.realm.rejoin) || [], hand = C.hand || (C.hand = {});
  const said = swapWhat(g, n, out);
  const extra = away ? [...keptWith(g)].filter(x => !Object.values(T.stand || {}).includes(x) && !Object.values(hand).includes(x)) : [];      // (a stand-in in an empty seat)
  if (out){ const i = C.members.indexOf(out); if (i < 0) return false; C.members[i] = n; }      // (in a Company not full too: CHANGE on a seat's row)
  else if (C.members.length < seatsFor(g)) C.members.push(n); else return false;
  const left = C.left || (C.left = {}); delete left[n]; if (out) left[out] = n; for (const k of Object.keys(left)) if (!g.heroes[k] || C.members.includes(k)) delete left[k];      // (who took whose place: the hand-over's words)
  keepRan(g, n);      // the dungeons already behind them with the Company (one swapped back in is no stranger: sim/newtalk.js)
  g.heroes[n].settling = SETTLE.contracts;      // settling in over a few contracts (sim/people.js, read by sim/newtalk.js)
  g.heroes[n].joined = g.clock || 0;      // when they joined, for a newcomer's own talk over their first weeks (sim/newtalk.js joinStage, iq-m5-147)
  // the journeys follow: the newcomer comes to the Company (not home), the one leaving goes home (not to the Company)
  for (const q of RJ){ if (q.name === n) q.home = false; if (q.name === out) q.home = true; }
  // who keeps the newcomer's seat until they arrive: the one leaving, if with the Company (else the one who kept the
  // seat of a newcomer now swapped out again before arriving, or whoever stood in for the one leaving)
  const inherit = hand[out]; delete hand[out];
  for (const k of Object.keys(hand)) if (hand[k] === n){ if (out && withCoNow(g, out)) hand[k] = out; else delete hand[k]; }      // (the newcomer was keeping someone's seat)
  if (away && !withCoNow(g, n)){ const keep = [inherit, out, (T.stand || {})[out], ...extra].find(x => x && withCoNow(g, x) && !C.members.includes(x) && !Object.values(hand).includes(x)); if (keep) hand[n] = keep; }
  if (T && T.stand){ delete T.stand[out]; for (const k of Object.keys(T.stand)) if (T.stand[k] === n) delete T.stand[k]; }
  feed(g, `${n} joins the Company${out ? `, in ${out}'s place` : ''}.${said ? ` ${said[0].toUpperCase()}${said.slice(1)}` : ''}`, {good: true});
  if (away) sendOut(g);      // (the newcomer sets out to find the Company at once, not at the next hour's round: iq-m5-324b, a seat filled while it was away left them at the hall a while)
  return true;
}
/* who of those with the Company now may stay with it though not of it: a stand-in for a member who is not there, or the
   one who keeps a newcomer's seat until they arrive */
export function keptWith(g){
  const T = g.realm && g.realm.trip, C = fixCompany(g), out = new Set(); if (!T) return out; const here = new Set([...(T.party || []), ...(T.carry || [])]);
  for (const m of C.members) if (!here.has(m)){ const s = (T.stand || {})[m], k = (C.hand || {})[m]; if (s) out.add(s); if (k) out.add(k); }
  // and stand-ins in the seats the Company has no member for (sim/company.js companyParty: they are not named in T.stand)
  let empty = BASE_SEATS - C.members.length; for (const n of T.party || []) if (empty > 0 && !C.members.includes(n) && !out.has(n) && !(C.left && C.left[n])){      // (never the one just swapped out)
     out.add(n); empty--; }
  return out;
}
/* EMPTY: a hero leaves an extra seat (never a founder) */
export function dismiss(g, n, o){ const C = fixCompany(g), i = C.members.indexOf(n);      /* (o.idle: kept at the hall out of the squads, REMOVE FROM PARTY on the hero's page, sim/dismiss.js removeFromParty) */ if (i < 0 || C.members.length <= 1 || isFounder(g, n)) return false;
  const rest = C.members.filter(m => m !== n).map(m => g.heroes[m].cls); if (lacking(rest).some(k => !lacking(C.members.map(m => g.heroes[m].cls)).includes(k))) return false;      // (never leaves it without its seats)
  C.members.splice(i, 1); for (const q of (g.realm && g.realm.rejoin) || []) if (q.name === n) q.home = true;
  const L = C.left || (C.left = {}); L[n] = '-';      // (never kept on as a stand-in: they head home)
  if (o && o.idle) g.heroes[n].sqPin = 'none';      // (out of the squads too, until you choose one for them)
  feed(g, companyOut(g) && withCoNow(g, n) ? `${n} leaves the Company and heads home to the hall when it next rests.` : `${n} leaves the Company${o && o.idle ? ', kept at the hall' : (g.heroes[n] || {}).duty === 'party' ? ' for the squads' : ''}.`); return true; }
function feed(g, text, o){ const R = g.realm; if (!R) return; R.feed.push(Object.assign({day: Math.floor((g.clock || 0) / 1800) + 1, text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }

/* ------------------------------------------------------------------ places: the hall, Greywater, a site's camp */
/* a stop that is not a dungeon: the hall, or a city, town or village (sim/world.js; Greywater is 'town') */
export const isStop = p => p === 'hall' || !!placeById(p) || isCampId(p);
/* a forward camp (sim/camps.js): camp:<place>, outside its city's gate on the road home */
const isCampId = p => typeof p === 'string' && p.startsWith('camp:');
/* where a forward camp stands: a little way out of its city on the side towards the hall */
export function campPt(placeId){ const P = placeById(placeId); if (!P) return [HALL.x, HALL.y]; const c = P.x != null ? [P.x, P.y] : NODES[P.node].slice(), dx = HALL.x - c[0], dy = HALL.y - c[1], d = Math.hypot(dx, dy) || 1;
  return [Math.round(c[0] + dx/d*30), Math.round(c[1] + dy/d*30)]; }
export const placeName = p => p === 'hall' ? 'the hall' : p === 'oldseat' ? 'the old seat' : p === 'town' ? TOWN.name : isCampId(p) ? `the forward camp outside ${placeName(p.slice(5))}` : (placeById(p) || siteById(p) || {}).name || GONE.get(p) || goneWord(p);
/* a place no longer on any list, in words (never its raw id on screen, iq-m5-408): a passing dungeon by its kind */
const GONE_KIND = {rift: 'a rift since closed', lair: 'a lair since abandoned', cave: 'a cave since fallen in', crypt: 'a crypt since sealed', ruin: 'ruins since picked clean', cell: 'a cult cell since broken up', hold: 'a stronghold since fallen', caravan: 'a caravan since moved on', war: 'a war camp since gone', fair: 'a fair since moved on', village: 'a village since gone'};
export const goneWord = p => { if (typeof p !== 'string') return p; const m = /^dyn[0-9a-z]*_([a-z]+?)\d+$/.exec(p); if (m) return GONE_KIND[m[1]] || 'a place since gone'; return / /.test(p) || /^[A-Z]/.test(p) ? p : 'a place since gone'; };
export const placeNode = p => isCampId(p) ? placeNode(p.slice(5)) : p === 'hall' || p === 'town' || p === 'oldseat' ? p : placeById(p) ? placeById(p).node : (siteById(p) || {node: 'hall'}).node;
export const placePt = p => isCampId(p) ? campPt(p.slice(5)) : p === 'hall' ? [HALL.x, HALL.y] : p === 'oldseat' && NODES.oldseat ? NODES.oldseat.slice() : p === 'town' ? [TOWN.x, TOWN.y] : placeById(p) ? (placeById(p).x != null ? [placeById(p).x, placeById(p).y] : NODES[placeNode(p)].slice()) : (s => s ? [s.x, s.y] : [HALL.x, HALL.y])(siteById(p));
/* the way from one place to another, in map pixels. With the guild given, it is planned over the roads, coach lines,
   rivers and sea lanes (sim/travel.js) and carries .hours, .fare and .legs; without, it is the walking road */
/* the nodes a place is reached by: its own, and for a dungeon by a road the other end of that road (iq-m5-407) */
export const placeEnds = (p, pt) => { const n0 = placeNode(p); pt = pt || placePt(p); if (isStop(p) || !siteById(p) || !NODES[n0] || Math.hypot(pt[0] - NODES[n0][0], pt[1] - NODES[n0][1]) < 1) return [n0]; const R = roadBeside(pt, p); return R ? [n0, ...[R.u, R.v].filter(x => x !== n0)] : [n0]; };
export function pathBetween(a, b, g, o){
  const s = placePt(a), e = placePt(b);
  // from a city into its own dungeon by the way in inside it (SF1, D5A; sim/world.js CITY_WAYS): a walk through the
  // streets, the Company in the city while inside (door: the city), so no road and no fare
  { const w = !(o && o.roads) && cityWay(b); if (w && w.place === a){      /* (o.roads: a walker bound for the camp at its mouth, not inside, takes the roads; iq-m5-316) */ const out = [s.slice(), s.slice()]; out.hours = w.h; out.fare = 0; out.legs = null; out.door = a; return out; } }
  if (g){      /* (a dungeon by a road between two places: in from whichever end of its stretch is quicker, iq-m5-407, the owner's
       shot of 14 Dec: the Company went on past a Rift to the far end of its road and doubled back; a tie keeps its own) */
    const EA = placeEnds(a, s), EB = placeEnds(b, e), P = journeyPlan(g, EA[0], EB[0], priceScale(g), s, e, EA.length > 1 || EB.length > 1 ? {a: EA.slice(1), b: EB.slice(1)} : null);      /* (the quickest way the coffers easily afford, under any Purse: sim/travel.js journeyPlan, iq-m5-334) */
    if (P){ const out = P.pts.map(q => q.slice()); out.hours = Math.max(.5, P.hours); out.fare = P.fare; out.legs = P.legs; out.why = P.why || null; if (P.line) Object.defineProperty(out, 'line', {value: P.line, enumerable: false, configurable: true, writable: true}); return out; } }      /* (line: the drawn way with its joins, the map's only, never saved, iq-m5-333) */
  const p = route(placeNode(a), placeNode(b));
  if (!p.length || p[0][0] !== s[0] || p[0][1] !== s[1]) p.unshift(s);
  const l = p[p.length - 1]; if (l[0] !== e[0] || l[1] !== e[1]) p.push(e);
  return p;
}
/* hours for a path: a planned one knows its own; a walking road by the weather, the stables and House Ashcombe's coach */
export function legHours(g, path){
  if (path && path.hours != null) return path.hours;
  const stable = Math.min([1, .85, .72, .6][((g.realm || {}).stable) || 0], hasPerk(g, 'coach') ? .6 : 1);
  return Math.max(.5, Math.round(pathLen(path) / WALK_PX * weatherAt(g).slow * stable * 10) / 10);
}
/* where the Company is: its place when resting, else null */
export const companyPlace = g => { const T = g.realm && g.realm.trip; return !T ? 'hall' : T.phase === 'home' ? (T.place || 'hall') : null; };
/* every hero out of the hall now: the Company's party when it is not at the hall, and the squads on contracts */
/* where a hero is, as a status word, when they are out of the hall (null when at home) */
/* the Company halted for the night on its journey (sim/travel.js withNights) */
/* how far along the road the Company is: the clock less the time it has stood while a scene played out (sim/scene.js) */
export function movedFrac(T, clock){ const span = Math.max(1, T.end - T.start); let halt = 0, stood = 0;
  for (const e of T.events || []) if (e.halt){ halt += e.halt; if (e.firedAt != null) stood += Math.min(e.halt, Math.max(0, clock - e.firedAt)); }
  return Math.max(0, Math.min(1, (clock - T.start - stood) / Math.max(1, span - halt))); }
const nightHalt = (g, T) => !!(T.legs && legAt(T.legs, movedFrac(T, g.clock || 0)).mode === 'camp');
/* mended while they lay with the Company's wounded (T.carry keeps them till it next sets out): up again, and never shown or
   spoken of as carried. They take it easy till then, with no errand, drill or town work (423) */
export const upAgain = g => { const T = g.realm && g.realm.trip; return ((T && T.carry) || []).filter(n => g.heroes[n] && !injured(g, g.heroes[n])); };
export function heroWhere(g, n){
  const T = g.realm && g.realm.trip, rq = ((g.realm && g.realm.rejoin) || []).find(q => q.name === n);
  if (rq && rq.learn) return T && T.phase === 'delve' ? 'ON CONTRACT, LEARNING' : rq.withCo && T && T.phase === 'out' ? (nightHalt(g, T) ? 'CAMPED BY THE ROAD' : 'ON THE ROAD') : rq.phase === 'wait' ? 'AT THE MOUTH' : 'ON THE ROAD TO LEARN';
  if (rq) return rq.phase === 'mend' ? 'WITH THE HEALERS' : rq.phase === 'wait' ? 'WAITING FOR THE COMPANY' : 'ON THE ROAD ALONE';
  { const L = loanOf(g, n); if (L) return loanWhere(g, L); }      // lent to another guild (sim/loans.js, iq-m5-144)
  if (T && (T.carry || []).includes(n) && !(T.phase === 'home' && (T.place || 'hall') === 'hall')){
    const W = g.heroes[n] && !injured(g, g.heroes[n]) ? '' : 'WOUNDED, ';
    if (T.phase === 'delve') return W + 'AT CAMP';
    if (T.waits) return W + 'AT CAMP';      // (at the mouth, waiting for a party asked along: sim/bring.js)
    if (T.phase === 'out' || T.phase === 'back') return W + (nightHalt(g, T) ? 'CAMPED BY THE ROAD' : 'ON THE ROAD');
    return W + (placeById(T.place) ? 'IN ' + placeName(T.place).toUpperCase() : 'AT CAMP'); }
  if (T && T.phase === 'epic' && ((T.party || []).includes(n) || (T.carry || []).includes(n))) return (T.carry || []).includes(n) ? 'WOUNDED, ON AN EPIC JOURNEY' : 'ON AN EPIC JOURNEY';      // (iq-m5-187)
  if (T && (T.party || []).includes(n)){
    if (T.phase === 'delve') return 'ON CONTRACT';
    if (T.waits) return 'AT CAMP';
    if (T.phase === 'out' || T.phase === 'back') return nightHalt(g, T) ? 'CAMPED BY THE ROAD' : 'ON THE ROAD';
    if ((T.place || 'hall') !== 'hall') return placeById(T.place) ? 'IN ' + placeName(T.place).toUpperCase() : 'AT CAMP'; }
  const q = ((g.squads && g.squads.list) || []).find(z => z.trip && z.members.includes(n));
  if (q && (q.trip.party || q.members).includes(n)) return (g.clock || 0) >= q.trip.arrive && (g.clock || 0) < q.trip.done && !q.trip.recalled ? 'SQUAD CONTRACT' : 'SQUAD ON ROAD';
  return null;
}
export function awayNames(g){
  const T = g.realm && g.realm.trip, out = new Set();
  for (const q of (g.realm && g.realm.rejoin) || []) if (!(q.to === 'hall' && (q.phase === 'mend' || q.phase === 'wait'))) out.add(q.name);      // mending away or on the road back (sim/rejoin.js)
  if (T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')) for (const n of [...T.party, ...(T.carry || [])]) out.add(n);
  for (const s of (g.squads && g.squads.list) || []) if (s.trip) for (const n of s.trip.party || s.members) out.add(n);
  for (const L of (g.realm && g.realm.loans) || []) out.add(L.name);      // lent to another guild, there and back (sim/loans.js, iq-m5-144)
  return [...out];
}

/* ------------------------------------------------------------------ the party that goes */
/* the Company's fit members, and stand-ins for the hurt (and for empty seats): same class first, the fittest hero who is
   at the hall and not on a squad contract. Returns {names, stand: {member: standIn}} */
export function companyParty(g){
  const C = fixCompany(g), onSquad = new Set(); for (const s of (g.squads && g.squads.list) || []) if (s.trip) for (const n of s.trip.party || s.members) onSquad.add(n);
  const fit = n => g.heroes[n] && !injured(g, g.heroes[n]) && !onSquad.has(n);      // a new member still out with a squad joins when it is back
  const onRun = new Set(((g.realm && g.realm.loans) || []).filter(L => L.kind === 'finder').map(L => L.name));      // out on a Party Finder run: no stand-in for them, the Company carries on or waits (sim/finder.js, F1 as amended)
  const names = C.members.filter(n => fit(n) && !onRun.has(n)), stand = {};
  const alone = new Set(((g.realm && g.realm.rejoin) || []).filter(q => !(q.to === 'hall' && (q.phase === 'mend' || q.phase === 'wait'))).map(q => q.name).concat(((g.realm && g.realm.loans) || []).map(L => L.name)));      // (or lent to another guild: sim/loans.js)      // (a hero on a journey of their own, far from the hall, cannot stand in: iq-m5-093)
  const pool = () => Object.entries(g.heroes).filter(([n, h]) => !C.members.includes(n) && !names.includes(n) && !onSquad.has(n) && !alone.has(n) && !injured(g, h) && !postBound(h));
  const score = ([n, h]) => (h.lv || 1) + 10*(h.acumen || .6) + (h.duty === 'party' ? 3 : 0) - (heldByGear(g, n) ? 50 : 0);      // a stand-in whose gear is fit to fight first (sim/wear.js; light wear is fit, iq-m5-092)
  const want = C.members.filter(n => !fit(n) || onRun.has(n)).map(n => [n, g.heroes[n].cls]);      // (one out on a Party Finder run: a stand-in may fill their seat until they are on their way back, the user's refinement of 11 Nov)
  for (let i = C.members.length; i < BASE_SEATS; i++) want.push([null, null]);      // (stand-ins only in the four first seats: an extra seat left empty stays empty, the player's choice)
  // the seats come first: the party rule (someone at the front and someone who heals; iq-m5-066)
  want.sort((a, b) => (isFront(b[1]) || isHealer(b[1]) ? 1 : 0) - (isFront(a[1]) || isHealer(a[1]) ? 1 : 0));
  for (const [m, cls] of want){
    const need = lacking(names.map(n => g.heroes[n].cls)), ok = c2 => need.length ? need.some(k => fills(c2, k)) : !cls || c2 === cls, best = (a, b) => seatScore(b[1].cls, need) - seatScore(a[1].cls, need) || score(b) - score(a);
    const prev = m && ((g.realm && g.realm.trip && g.realm.trip.stand) || {})[m], keep = prev && pool().find(([n, h]) => n === prev && (!need.length || ok(h.cls)));      // the same stand-in while the member mends
    const c = keep || pool().filter(([, h]) => ok(h.cls)).sort(best)[0] || pool().sort((a, b) => score(b) - score(a))[0];
    if (!c) break; names.push(c[0]); if (m) stand[m] = c[0];
  }
  return {names, stand};
}

/* ------------------------------------------------------------------ the next stop */
/* the player's pick: a site id, a settlement ('town' is Greywater) or 'hall'; null clears it and leaves it to the Steward */
export function setNext(g, place){
  const R = g.realm; if (!place){ R.next = null; return true; }
  if (!isStop(place)){ const s = siteById(place); if (!s || blocked(g, s)) return false; }
  R.next = {place, set: g.clock || 0}; return true;
}
export const nextStop = g => (g.realm && g.realm.next) || null;
/* the Steward's choice when the player has not picked, always with its reason in words ({place, why, wait?}; the user's
   point 13, 31 Oct: say what "the Steward's choice" is): home when the hall needs the Company, it is hurt or tired, or it
   has done its run of contracts (by the Charter's Care); Greywater on a ball or fair night when it is near; else the
   next contract from wherever it is */
/* the dungeon an open quest wants cleared that the Steward takes next, or null: the story's at or below the Company's
   level + 6 (a story the Company has outgrown is still finished: iq-m5-060), a town quest's within 6 levels either way */
export const questReach = (g, siteOrId, lv) => { const s = typeof siteOrId === 'string' ? siteById(siteOrId) : siteOrId; if (!s || blocked(g, s)) return false;
  if (lv == null){ const names = companyParty(g).names; if (!names.length) return false; lv = Math.round(names.reduce((a, n) => a + (g.heroes[n].lv || 1), 0) / names.length); }
  return siteLevel(g, s) - lv <= 6; };
const storySite = (g, lv) => qdWithCompanyReady(g).map(q => siteById(q.site)).find(s => questReach(g, s, lv)) || arcSites(g).map(siteById).find(s => questReach(g, s, lv)) || questSites(g).map(siteById).find(s => s && !blocked(g, s) && Math.abs(siteLevel(g, s) - lv) <= 6) || null;      // (an escort with the Company first)
/* the dungeon the guild's next rank asks a win of (realm.js provingSite), once the guild has the renown for that rank: the
   Steward takes the Company there of his own accord when it is strong enough (its level and its gear), after your own pick,
   the story and an open quest; till then he says what is missing. Nobody had sent it there, and with the new lands'
   dungeons to choose from a guild could stand at rank D for good (461). Renown short of the rank, or the win had: null */
const rankGate = g => { const R = g.realm, i = rankIndex(R.rank) + 1, s = RANKS[i] && R.renown >= RANKS[i][1] ? provingSite(i) : null; return s && !(R.sites[s.id] || {}).clears ? s : null; };
const gateLevel = (g, s) => siteLevel(g, s) - 2 + gearEase(g, companyParty(g).names);
export const rankSite = (g, lv) => { const s = rankGate(g); return s && !blocked(g, s) && lv >= gateLevel(g, s) ? s : null; };
export const rankWhy = g => `a win there makes the guild rank ${RANKS[rankIndex(g.realm.rank) + 1][0]}`;
export function rankWaits(g){ const s = rankGate(g); if (!s) return null;
  const H = companyParty(g).names.map(n => g.heroes[n]), lv = H.length ? Math.round(H.reduce((a, h) => a + (h.lv || 1), 0)/H.length) : 0, need = gateLevel(g, s), b = blocked(g, s);
  return {id: s.id, text: `The guild has the renown for rank ${RANKS[rankIndex(g.realm.rank) + 1][0]}: it needs a win at ${s.name}. ` + (b && /Map Room|Not charted/.test(b) ? 'Raise the Map Room to chart it.' : b ? `It is closed for now. ${b}.` : lv < need ? `The Steward waits until the Company is about level ${need}.` : 'The Steward takes the Company there when no pick of yours or quest comes first.')}; }
export const questSite = (g, lv) => lookWork(g) ? null : storySite(g, lv) || lootForCompany(g, lv) || rankSite(g, lv) || setSites(g).map(siteById).find(s => s && !blocked(g, s) && Math.abs(siteLevel(g, s) - lv) <= 6) || null;      // (an item set's quest last, now and then: sim/sets.js, iq-m5-217)
/* before going back to an item set's dungeon (Alastair, 24 Dec: "yes try new dungeons"): one near by the Company has never
   been in, at its level and a fair fight, or null. One between two goes at the set (C.setOwed, sim/trip.js), so the hunt for
   it goes on; never ahead of a story, a town quest or an escort (storySite), nor with one of the Company hurt, away or
   worn (a stress of .75, "At the edge") */
const beenIn = (g, id) => { const st = g.realm.sites[id]; return !!(st && (st.co || st.wonAt != null)); };      // (the Company itself, not a squad; wonAt: a save from before co)
export function freshFirst(g, lv, q, from, salt){
  const C = fixCompany(g); if (!q || C.setOwed || storySite(g, lv) || !beenIn(g, q.id)) return null;
  const names = companyParty(g).names; if (C.members.some(n => !names.includes(n) || injured(g, g.heroes[n]) || (g.heroes[n].stress || 0) >= .75)) return null;
  const at = placePt(from); if (!at) return null;
  return pickContract(g, lv, null, at, salt, s => !s.rift && !s.quest && !beenIn(g, s.id) && Math.hypot(s.x - at[0], s.y - at[1])/WALK_PX <= STEWARD_PICK.reach && siteLevel(g, s) >= lv - STEWARD_PICK.below && !longOdds(g, s, names, 1), gearEase(g, names)); }
/* while the Company's gear is clearly behind what heroes of its level usually wear (USUAL_GEAR, against powerAt: read from
   the long road's games), the Steward's own pick for an ordinary contract aims two levels easier, three when far behind,
   and says so; never past STEWARD_PICK.below, and over the moment the gear catches up. Quests, the story, notices and your
   own picks go on as ever (the user, 28 Dec, 453: masters no longer weaken for a poorly kitted party) */
export const GEAR_EASE = {behind: .8, far: .68, by: 2, farBy: 3}, USUAL_GEAR = [[1, .75], [6, .9], [15, 1.08], [25, 1.22], [100, 1.3]];
export function gearEase(g, names){ const H = (names || []).map(n => g.heroes[n]).filter(Boolean); if (!H.length) return 0;
  const usual = lv => { const i = Math.max(1, USUAL_GEAR.findIndex(q => q[0] >= Math.min(100, lv))), a = USUAL_GEAR[i - 1], b = USUAL_GEAR[i]; return a[1] + (b[1] - a[1])*(Math.min(100, lv) - a[0])/(b[0] - a[0]); };
  const k = H.reduce((a, h) => { const lv = h.lv || 1; return a + (gearFor(h, 'dmg') + gearFor(h, 'tough'))/2/(powerAt(lv)*.82)/usual(lv); }, 0)/H.length;
  return k < GEAR_EASE.far ? GEAR_EASE.farBy : k < GEAR_EASE.behind ? GEAR_EASE.by : 0; }
export const EASE_WHY = 'an easier dungeon while the Company\'s gear catches up';
/* an escort with the Company and fit to go in, whose dungeon the Company can take */
/* the work near the forward camp the Company does before the quest's dungeon q far from it (24 Dec), or null to go to it
   now: what only the Company can do to move things forward goes at once, that is the main story and a quest whose person
   already travels with it; other quests wait for the camp to come down, or for a squad (sim/squads.js campQuestFor), and
   PURSUE NOW goes to any of them at once (trackedNext) */
export const questWait = (g, lv, q) => !q || escortWaiting(g) || mainSites(g).includes(q.id) || q === rankSite(g, lv) ? null : campFirst(g, lv, q);
export const escortWaiting = g => !!qdWithCompanyReady(g).find(q => questReach(g, q.site));
/* the Company is called home to guard the hall only by your yes (24 Dec, the user: "you mean any threat calls back the
   company? that's dumb"; only a great beast at the gate may ask): a raid scouted or under way never does, the squads and
   those at home hold it (sim/raidcall.js). sim/trip.js callCompanyHome sets the call: g.realm.coCall {until, why}, until
   the hour it must be there by */
export const coCalled = g => { const c = g.realm && g.realm.coCall; return !!(c && (g.clock || 0) < c.until); };
/* could it be home from `place` in time for the call, by the roads and the nights by the road */
function homeInTime(g, place){ const c = g.realm.coCall; if (!place || place === 'hall') return true;
  const p = pathBetween(place, 'hall', g); if (!p || !p.length) return false;
  return (g.clock || 0) + legHours(g, withNights(p, hourOfClock(g.clock)))*HOUR <= c.until; }
export function stewardNext(g, place, peek){      // (peek: only looking, for the realm card; nothing is noted)
  if (place === 'hall' || !coCalled(g) || homeInTime(g, place)) return nextFor(g, place, peek, false);
  // too far to be back in time: the Company carries on and says why, once a call in the feed
  const r = nextFor(g, place, peek, true);
  if (r) r.why = `${r.why}; the hall is threatened, but it is too far to be back in time`;
  if (!peek && g.realm.raidFar !== g.realm.coCall.until){ g.realm.raidFar = g.realm.coCall.until; feed(g, `The hall is threatened, but the Company is too far away to be back in time: it carries on, and the hall's own defenders hold it.`, {bad: true}); }
  return r; }
function nextFor(g, place, peek, far){
  const R = g.realm, C = fixCompany(g), RD = R.raids || {};
  if (place === 'hall' && (coCalled(g) || RD.live)) return {place: 'hall', wait: true, why: 'stays to defend the hall', purpose: {k: 'defend'}};
  if (place !== 'hall'){
    if (coCalled(g) && !far) return {place: 'hall', why: 'you called it home to defend the hall', purpose: {k: 'defend'}};
    const hurt = C.members.filter(n => g.heroes[n] && injured(g, g.heroes[n])).length;
    const mood = C.members.reduce((a, n) => a + ((g.heroes[n] || {}).mood || 0), 0) / Math.max(1, C.members.length);
    const runLen = {Push: 4, Balanced: 3, Protect: 2}[(g.charter || {}).care || 'Balanced'];
    // a forward camp nearer than the hall (sim/camps.js) is where the Company rests and mends; low spirits too since
    // 24 Dec, the chapter house's excepted
    const base = baseFor(g, place), atBase = isCampId(place) || chapterOpen(g, place), bw = id => isCampId(id) ? 'the forward camp' : `the guild's chapter house in ${placeName(id)}`;      // (a chapter house, Treasury H2: sim/chapter.js)
    const MEND = {k: 'mend'}, REST0 = {k: 'rest'};
    if (hurt >= 2) return atBase ? {place, wait: true, why: `rests at ${isCampId(place) ? 'the forward camp' : 'the chapter house'} while the wounded mend`, purpose: MEND} : base ? {place: base, why: `two of the Company are hurt, and ${bw(base)} is nearer than the hall`, purpose: MEND} : {place: 'hall', why: 'two of the Company are hurt', purpose: MEND};
    if (mood < -.35){ if (isCampId(place)) return {place, wait: true, why: 'rests by the camp\'s fire until its spirits lift', purpose: REST0};      // (24 Dec: the camp rests the low-spirited too, sim/camps.js)
      if (base && isCampId(base)) return {place: base, why: 'the Company needs a proper rest, and the forward camp is nearer than the hall', purpose: REST0};
      return {place: 'hall', why: 'the Company needs a proper rest', purpose: REST0}; }
    if (C.since >= runLen && atBase){ if (!peek) C.since = 0; }      // (at the forward camp or a chapter house: it has rested here as at the hall, never sent home for being out a while, iq-m5-324b)
    else if (C.since >= runLen) return base ? {place: base, why: `it has been out a while, and ${bw(base)} is nearer than the hall`, purpose: REST0} : {place: 'hall', why: 'it has been out a while', purpose: REST0};
  }
  // back to the forward camp from a dungeon worked near it (14 Dec, the user: "always favour going to the FC"): decided as
  // the contract ended (sim/trip.js tripBack, T.toCamp); a nearer market or a temple for a scar instead, a hero saying why
  if (place !== 'hall'){ const T = R.trip, K = theCamp(g); if (T && T.toCamp && K && T.phase === 'home' && T.place === place){ const D = campReturn(g, place, (T.party || []).concat(T.carry || []));
    if (D){ if (!peek){ if (D.care){ (K.careTried || (K.careTried = {}))[D.care] = Math.floor((g.clock || 0) / 1800) + 1; } if (D.say && T.campSaid !== T.campAt){ T.campSaid = T.campAt; feed(g, D.say.text, {talk: true}); } }
      return {place: D.place, why: D.why, purpose: D.care ? {k: 'mend'} : D.sell ? {k: 'sell'} : {k: 'rest', camp: true}}; } } }
  // the quest the player tracks (sim/questlog.js, iq-m5-064): after the hall's needs and the wounded, before the Steward's own picks
  const TQ = trackedNext(g, place, peek); if (TQ) return TQ;
  const RB = rebuildSteer(g, place); if (RB) return Object.assign({purpose: {k: 'rebuild'}}, RB);      
  const CW = cultSteer(g, place); if (CW) return Object.assign({purpose: {k: 'cultwarn'}}, CW);      // Cult fires seen near a town within reach: stand with it (sim/cultwarn.js, the rebuilt town's reach)      // a town the guild is rebuilding sent word it needs hands (sim/works.js)
  { const AS = ashSteer(g, place, {hours: (a, b) => legHours(g, pathBetween(a, b, g))}); if (AS) return Object.assign({purpose: {k: 'cultwarn'}}, AS); }      // a caravan or the guild's own the Cult means to strike (sim/ashcult.js, iq-m5-346)
  // an escort travelling with the Company goes straight to its dungeon: no feast or detour first (iq-m5-060: the Company
  // fetched an escort, went to a feast, set out on another contract and sent them home, and fetched them again, for months)
  if (escortWaiting(g)) return {place: null, why: 'takes its escort into the quest\'s dungeon'};
  const av = arcVisit(g, place, s => questReach(g, s), (id, main) => !main && campHolds(g, id)); if (av) return av;
  const qv = questVisit(g, place, peek); if (qv) return qv;      // an errand for a town quest it has taken up (sim/questlog.js)      // a quest takes the Company somewhere (sim/arcs.js), as the Charter allows (an escort fetched only for a dungeon the Company can take)
  const GS = gamesSteer(g, place); if (GS) return Object.assign({purpose: {k: 'games'}}, GS);      // the guild's own Games about to open in reach: the Company competes (sim/games.js)
  // a feast within reach (iq-m5-042; the user, 30 Oct: the Steward may steer the Company to a feast or signature event,
  // and must say what it is and what it is for): stay for one that is on or about to be, else go to one in time
  { const A = askSteer(g, place); if (A) return A; }
  const F = stewardFeast(g, place); if (F){ const FP = {k: 'feast', name: F.q.name}; return F.here ? {place, wait: true, why: F.why, feast: F.q, purpose: FP} : {place: F.q.place, why: F.why, feast: F.q, purpose: FP}; }
  // a very hard fight wore the Company's gear: a smith close by has it mended sooner than the camp (sim/wear.js smithDetour,
  // iq-m5-069; the user, 2 Nov: "yes"), then on to a contract from there. Decided once, as the contract ends (T.smithGo)
  { const SD = smithNext(g, place); if (SD) return SD; }
  { const LL = landLook(g, place, peek); if (LL) return LL; }      // a new land nobody of ours has seen
  // else the next contract: a dungeon an open quest wants cleared, work near a forward camp, or one to suit the Company's
  // level near where it is (sim/trip.js says which when it sets out)
  return {place: null, why: 'the next contract to suit its level, near where it is'};
}
/* a first look at a new land (sim/newlands.js look): a few days after it opens, with nothing else in hand, the Steward
   takes the Company to its nearer way in, once, and says why; from there he works it like any other country. Never while
   it is under the level of the land's work, nor if it has been there by your word already */
export const LOOK = {after: 3, reach: 48, below: 2};
/* there on that look with no contract done yet: the next is one there, before a quest calls it back across the map */
const lookWork = g => { const R = g.realm, W = R.landsLooked, P = W && R.trip && placeById(R.trip.place), id = P && P.land; return id && W[id] && !escortWaiting(g) && !SITES.some(s => s.land === id && beenIn(g, s.id)) ? id : null; };
/* an ordinary contract near where the Company is, on that look one of the land's own */
export const pickNear = (g, lv, at, salt, ease) => { const id = lookWork(g); return id && pickContract(g, lv, null, at, salt, s => s.land === id, ease) || pickContract(g, lv, null, at, salt, null, ease); };
function landLook(g, place, peek){
  const R = g.realm, been = (g.life || {}).places || {}, N = fixCompany(g).members.filter(n => g.heroes[n]), lv = Math.round(N.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/Math.max(1, N.length));
  for (const id in LANDS){ const L = LANDS[id]; if (!L.look || !landOpen(g, id) || (R.landsLooked || {})[id] || dayNo(g) - ((R.landsTold || {})[id] ?? 1e9) < LOOK.after) continue;
    if (L.look.some(p => (been[p] || {}).visits)) continue;
    const work = SITES.filter(s => s.land === id && R.sites[s.id] && R.sites[s.id].state === 'charted'); if (!work.length || work.some(s => beenIn(g, s.id)) || lv < Math.min(...work.map(s => s.level)) - LOOK.below) continue;
    const to = L.look.map(p => [p, legHours(g, pathBetween(place || 'hall', p, g))]).sort((a, b) => a[1] - b[1])[0]; if (!(to[1] <= LOOK.reach)) continue;
    if (!peek) (R.landsLooked || (R.landsLooked = {}))[id] = 1;
    return {place: to[0], why: `for a first look at ${L.name.replace(/^The /, 'the ')}: the cloud is off it, and there is work there at the Company's level`, purpose: {k: 'restock'}}; }
  return null; }
/* the Steward's detour to a smith from where the Company camps (sim/wear.js smithDetour): the one decided as the
   contract ended (sim/trip.js tripBack: T.smithGo), else one for gear still being mended as it sets out; or null */
function smithNext(g, place){
  const R = g.realm, T = R.trip; if (!place || place === 'hall' || !T || T.phase !== 'home' || (T.place || 'hall') !== place) return null;
  const pick = D => ({place: D.place, why: D.why, smith: D, purpose: {k: 'smith'}});
  if (T.smithGo && T.smithGo.from === place && T.smithGo.at === T.campAt) return pick(T.smithGo);
  const names = (T.party || []).filter(n => g.heroes[n]); if (!names.length || !wornEnough(g, names, g.clock)) return null;      // (cheap first)
  const lv = Math.round(names.reduce((a, n) => a + (g.heroes[n].lv || 1), 0) / names.length), q0 = questSite(g, lv), s = questWait(g, lv, q0) || freshFirst(g, lv, q0, place, pickSalt(T)) || q0 || campWork(g, lv) || pickNear(g, lv, placePt(place), pickSalt(T), gearEase(g, names));
  const D = smithDetour(g, place, names, s ? s.id : null, {until: T.readyAt, rest: REST_H[(g.charter || {}).care || 'Balanced']*(1 - relicPower(g, 'rest'))});
  return D ? pick(D) : null;
}
/* the feast the Steward would take the Company to from where it is (by the Charter's FEASTS AND FESTIVALS), or null:
   {q (the feast), why (what it is and what it is for, said on the next-stop card and in the feed), here, hours} */
export const FEAST_TUNE = {ahead: 24, reach: 12, again: 28, steer: 16, wait: 6};
/* one of the later villages (sim/world.js late) the Company has never stayed in: the Steward goes there of his own accord
   only once you have sent it there, so the road to each rank keeps its length (tools/police/pace.mjs) */
const newTo = (g, id) => !!(placeById(id) || {}).late && !(((g.life || {}).places || {})[id] || {}).visits;
export function stewardFeast(g, from){
  const R = g.realm; if (!R || (g.charter || {}).feasts === false) return null;
  const H = R.lastHour != null ? R.lastHour : Math.floor((g.clock || 0) / 1800 * 24), day = Math.floor(H/24), seen = R.feasts || {};
  // at a feast now, or one starting in the next hours here: stay for it
  if (from && from !== 'hall' && placeById(from)){ const q = feastAt(R.seed, from, H) || feastsAhead(R.seed, H, FEAST_TUNE.wait).find(f => f.place === from);
    if (q && H < q.end - 1) return {q, here: true, hours: 0, why: `stays in ${placeById(from).name} for ${q.name}${q.start > H ? ', which starts soon' : ''} (${feastFor(q)})`}; }
  if (R.feastSteer != null && day - R.feastSteer < FEAST_TUNE.steer) return null;      // a feast now and then, not every week
  for (const q of feastsAhead(R.seed, H, FEAST_TUNE.ahead)){ if (q.place === from || FEASTS[q.k].steer === false || newTo(g, q.place)) continue;      // (a town's own round, steer: false, is stayed for, never gone to) if (seen[q.k + ':' + q.place] != null && day - seen[q.k + ':' + q.place] < FEAST_TUNE.again) continue;
    const hrs = legHours(g, pathBetween(from || 'hall', q.place, g)); if (hrs > FEAST_TUNE.reach) continue;
    if (H + hrs + 1 > q.end - 2) continue;      // too late to see it
    return {q, here: false, hours: hrs, why: `for ${q.name} (${feastFor(q)})`}; }
  return null;
}
/* what "the Steward's choice" is, said plainly (the user, 31 Oct): the place the Steward would send the Company to next
   and why, in a few words, the way stepTrip in trip.js decides it (the hall when threatened, rest and mending, a quest,
   a feast or the Games, else a contract for the party's level; the contract's pick uses the same seed as the real one).
   Reads only. {place, name, why, stay} or null while nothing fits yet */
export function stewardPreview(g){
  const R = g.realm, T = R && R.trip; if (!R) return null;
  const from = !T ? 'hall' : T.phase === 'home' ? (T.place || 'hall') : T.kind === 'move' ? T.dest : T.site || 'hall';
  /* (iq-m5-324a) bound for the forward camp or a chapter house: its arrival sets the contracts since a rest back to none
     (camps.js campArrive, chapter.js), so the next stop is read as it will be once there, never "the hall (it has been
     out a while)"; the count put back at once, the words only */
  const Cc = fixCompany(g), s0 = Cc.since, arriving = T && T.phase !== 'home' && (isCampId(from) || chapterOpen(g, from));
  let sn; if (arriving) Cc.since = 0; try { sn = stewardNext(g, from, true); } finally { Cc.since = s0; }
  if (sn.place){ const why = sn.feast ? (sn.wait ? `stays in ${placeName(from)} for ${sn.feast.name}` : `for ${sn.feast.name}`) : sn.why;      // a feast in a few words; what it is for is in sn.why
    return {place: sn.place, sight: sn.sight || null, name: sn.sight ? sightById(sn.sight).name : placeName(sn.wait ? from : sn.place), why, full: sn.why, stay: !!sn.wait}; }
  const names = companyParty(g).names; if (!names.length) return null;
  const lv = Math.round(names.reduce((a, n) => a + (g.heroes[n].lv || 1), 0) / names.length);
  const q = questSite(g, lv), cf = questWait(g, lv, q);
  if (cf) return {place: cf.id, name: cf.name, why: 'work near the forward camp first'};
  const nw = freshFirst(g, lv, q, from, pickSalt(T)); if (nw) return {place: nw.id, name: nw.name, why: `new to the Company, before ${the(q.name)} again`};
  if (q) return {place: q.id, name: q.name, why: q === rankSite(g, lv) ? rankWhy(g) : 'an open quest needs it cleared'};
  const cw = campWork(g, lv); if (cw) return {place: cw.id, name: cw.name, why: 'work near the forward camp'};
  const ease = gearEase(g, names), s = pickNear(g, lv, placePt(from), pickSalt(T), ease); if (!s) return null;
  const st = R.sites[s.id] || {}, urgent = g.town && g.town.urgent && g.town.urgent.site === s.id;
  const cl = commLean(g, s), cw2 = cl.c ? ', ' + leanWords(cl.c) : '';      // says so when a commission swayed him (sim/commissions.js)
  return {place: s.id, name: s.name, why: (urgent ? 'the urgent notice on the notice board' : ease && siteLevel(g, s) < lv ? `${EASE_WHY}, at level ${siteLevel(g, s)}` : !st.clears ? `a first clear near the party's level, at level ${siteLevel(g, s)}` : `a good fit for the party's level, at level ${siteLevel(g, s)}`) + cw2};
}
export { SITES, GRADES, NODES };

/* a dungeon well below the Company (iq-m5-302b): its level is its own, so the Company walks over it and learns little;
   said on the next stop when you pick one (the Steward never picks one for an ordinary contract, realm.js STEWARD_PICK) */
export function easyRun(g, place){ const s = siteById(place); if (!s || s.wits >= 3) return false;      /* (a harder dungeon is never an easy run: its foes stand whoever comes, sim/harder.js) */
  const M = ((g.company && g.company.members) || []).filter(n => g.heroes[n]); if (!M.length) return false;
  const lv = M.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/M.length; return siteLevel(g, s) < lv - STEWARD_PICK.below; }
