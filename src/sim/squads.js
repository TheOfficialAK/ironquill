/* The guild's squads (iq-m5-012): every hero outside the Company who is on party duty belongs to a squad of three or
   four under a squad leader (the strongest and sharpest of them). Squads are autonomous: when rested and fit, they pick
   their own contracts (cautiously, a touch under their level, never a Deathmark battle, never where the Company or
   another squad is headed), walk out, delve and walk home. Their contracts are settled by the time-away summary model
   on the hall clock, and pay the guild like any other: gold, loot, renown, XP, the Bestiary, and the odd wound.
   When raiders or the Cult are seen coming, squads stay home and those still on the outward road turn back; the player
   can also call any squad home. Squad heroes can be promoted into the Company (sim/company.js).
   Seeded from the hall clock: the same hours give the same squads and the same contracts. */
import { promised } from './bring.js';
import { lootForSquad } from './lostraid.js';
import { roomT } from './wreck.js';      // a room monsters have wrecked gives nothing till the masons mend it (24 Dec)
import { hookNow } from './talkhook.js';      /* talk everywhere (TK6, iq-m5-307) */
import { noteBack } from './backs.js';
import { fills, healRank, trueHealer, needsHealer, HEAL_AT } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { rankIndex } from './ranks.js';
import { SITES, GRADES, HOUR, DAY, siteById, siteLevel, blocked, entrances, dayNo, roman, xpNeed, perLevel, gainXp } from './realm.js';
import { injured, postBound, pastOldBeds, guildBeds, yardFx } from './hall.js';
import { keepCaptain, captainK, CAPT } from './muster.js';
import { canCaptain, captainsOf, SQUAD_MAX, ORDERS, orderOf, poolK, poolKeeps, notePool, PURSE } from './muster.js';      // captains, standing orders, the renown pool, the squads' purses (iq-m5-173, the guild growth's G2)
import { famsOf } from './settings.js';
import { FAMILIES, familyProgress } from './monsters.js';
import { cultThreat } from './cult.js';
import { heroWage } from './steward.js';      // (a wage by level: what a squad's purse pays)
import { startOf, settle, stewardEquip } from './guild.js';
import { contractOpts } from './trip.js';
import { isRift, squadRift, riftInTime } from './rifts.js';      // Hollow Rifts (M6.5)
import { resolveContract } from './away.js';
import { relicPower } from './relics.js';
import { noteBeyond, snapParty } from './beyond.js';      // a squad's fight, to watch (iq-m5-067)
import { fixCompany, pathBetween, legHours } from './company.js';
import { earn } from './ledger.js';
import { gearHold } from './wear.js';
import { withNights, legAt, reversePath, hourOfClock } from './travel.js';
import { findQuest, joinPath, timeAtLen, taskHours, settleQuest, takeLine, endLine, questWhere } from './squadquests.js';      // their own quests (iq-m5-071)
import { along } from './realm.js';
import { placePt, placeName } from './company.js';
import { nightHour, nightTrip, payK, noteNight, NIGHT } from './nightorders.js';      // orders for the night (28 Dec)
import { raidCall, raidCallHour } from './raidcall.js';      // the Steward calls just enough squads home for a raid (iq-m5-197)
import { noteSquadRun, heroBefore, tagFeed, runsList } from './runcards.js';      // the run's summary card, written once it is settled (iq-m5-290)
import { poss } from './warband.js';
import { fixTown } from './town.js'; import { HOUSES } from './houses.js';      // the urgent notice a squad may answer (iq-m5-327)      // a name's possessive (iq-m5-276)
import { theCamp, campHolds } from './camps.js'; import { questSites, questCleared } from './life.js';      // a town quest cleared in the Company's place (24 Dec)
import { callHour, callLine } from './callsquads.js';      // any squad may answer an ally's call (the owner, 16 Dec)
import { wayBack } from './squadway.js';      // a called-back squad's true way home (iq-m5-426)
import { markOwn } from './sentby.js';      // a squad the player sends himself (412)
import { nameSquad, freshNames, earnName, says, its, itOf, itIs, mid } from './squadnames.js';      // the squads' own names, and the words round them (the user, 25 Dec)
import { touchK } from './touches.js';      // a room's finishing touches (the owner, 12 Dec)
import { gateShut, shutWhy } from './gateshut.js';

const PENNANT = [['#2a4a7a', '#e8d070'], ['#6a2a2a', '#f0e0c0'], ['#2a5a3a', '#e8e0b0'], ['#4a2a6a', '#e0c8f0'], ['#5a4a1a', '#f0d890'], ['#1a4a4a', '#c8f0e8']];
/* how many squads the guild runs (iq-m5-173, the guild growth's G2): as many as the old barracks gave (one, and one for
   each of its first three tiers, at most four: oldCap), led by the best hand of each as before; past them, one for each
   hero who could captain one (level 20 and the knack, sim/muster.js), as the beds allow (a squad of four to every four
   beds), never past SQUAD_MAX: about twenty-three at a hundred heroes */
export const oldCap = g => Math.min(4, 1 + Math.min(3, (g.rooms || {}).barracks || 0));
export function squadCap(g){ const o = oldCap(g), caps = eligible(g).filter(n => canCaptain(g.heroes[n])).length;
  return Math.max(o, Math.min(SQUAD_MAX, Math.floor(guildBeds(g)/4), caps)); }
const REST = {Push: 1.5, Balanced: 3, Protect: 5};
/* the share of a squad's gold that goes to the guild (tuned so the guild's gold per day matches iq-m5-011's) */
export const SQ_SIDE = .01;      /* a squad fights as one: a point's edge a floor in the summary model */
export const SQ_TUNE = {share: .1, renown: .25};      // and a quarter of the renown, so the squads never outpace the Company (28 Oct)

export function fixSquads(g){
  const S = g.squads || (g.squads = {});
  if (!Array.isArray(S.list)) S.list = [];
  if (S.nextId == null) S.nextId = 1;
  for (const q of S.list){ if (!q.record) q.record = {won: 0, lost: 0, gold: 0, renown: 0}; q.members = q.members.filter(n => g.heroes[n]); if (!(q.purse >= 0)) q.purse = 0; }
  if (S.list.some(q => !q.given && !q.ownName)) freshNames(g);      // (an older save's names after the captain, once)
  return S;
}
/* A SQUAD'S NAME IS ITS OWN (the user, 25 Dec; sim/squadnames.js): earned by who is in it or what it did, kept whoever leads.
   RENAME on the squad's card (iq-m5-404, 12 Dec): a name you give stays (q.ownName); an empty name gives the squad its own
   back (q.given). Letters, digits, spaces and ' & - only, 24 at most, never another squad's name. Returns {name} or {why} */
export const cleanSquadName = t => String(t || '').replace(/[^A-Za-z0-9 '&-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24).trim();
export function renameSquad(g, id, text){
  const S = fixSquads(g), q = S.list.find(z => z.id === id); if (!q) return {why: 'No such squad.'};
  const v = cleanSquadName(text), was = q.name, other = n => S.list.find(o => o !== q && o.name.toLowerCase() === n.toLowerCase());
  if (!v){ if (q.given && !other(q.given)){ q.name = q.given; delete q.ownName; } else nameSquad(g, q);
    if (q.name !== was) feed(g, `${says(was, 'goes')} by ${its(was)} own name again: ${q.name}.`); return {name: q.name}; }
  if (v === q.name){ q.ownName = true; return {name: v}; }
  { const o = other(v); if (o) return {why: `Another squad is already called ${o.name}.`}; }
  q.name = v; q.ownName = true; feed(g, `${says(was, 'is')} now ${v}, by your word.`); return {name: v};
}
export const squadOf = (g, n) => fixSquads(g).list.find(q => q.members.includes(n)) || null;
export const lead = h => (h.lv || 1) + 10*(h.acumen || .6) + (h.mood || 0);      /* (who leads a squad best; read by sim/dismiss.js too, iq-m5-280) */
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };

/* who may serve in a squad: party-duty heroes outside the Company and not standing in with it */
function eligible(g){
  const C = fixCompany(g);
  const lent = new Set(((g.realm && g.realm.loans) || []).map(L => L.name));      // (away, lent to another guild: sim/loans.js)
  const past = pastOldBeds(g);      // (iq-m5-163: until G2, the heroes past the old barracks' beds rest at home on the retainer, sim/hall.js)
  return Object.entries(g.heroes).filter(([n, h]) => !C.members.includes(n) && h.duty === 'party' && !postBound(h) && !lent.has(n) && !past.has(n) && h.sqPin !== 'none').map(([n]) => n);
}
/* why a hero cannot be moved there now, or null: the squad's card asks before it offers them (view/mustersheet.js, 433) */
export function moveWhy(g, name, to){
  const h = g.heroes[name]; if (!h) return 'No such hero.';
  if (fixCompany(g).members.includes(name)) return `${name.split(' ')[0]} rides with the Company; seats are changed on the Company's card.`;
  const S = fixSquads(g), now = squadOf(g, name), q = to == null || to === 'none' || to === 'auto' ? null : S.list.find(z => z.id === to), first = name.split(' ')[0];
  if (to !== 'none' && to !== 'auto' && to != null && !q) return 'That squad has disbanded.';
  if (q && q.members.length >= squadSize(g) && !q.members.includes(name)) return `${says(q.name, 'is')} full (${squadSize(g)} heads). Move someone out first.`;
  if (to !== 'auto' && now && now !== q && now.members.length <= 3) return `${now.name} would fall below three and break up. Add someone to it first.`;
  // a squad of five or more takes someone who heals (the owner, 14 Dec): never made five strong without one, nor left so
  if (q && !q.members.includes(name) && needsHealer([...q.members, name].map(n => g.heroes[n].cls))) return `${q.name} would be ${q.members.length + 1} strong with nobody to heal: a squad of ${HEAL_AT} or more takes a Cleric (or a Paladin) first.`;
  if (to !== 'auto' && now && now !== q && needsHealer(now.members.filter(n => n !== name).map(n => g.heroes[n].cls))) return `${now.name} would be left ${now.members.length - 1} strong with nobody to heal. Add a Cleric (or a Paladin) to it first.`;
  return null;
}
/* MOVE TO SQUAD (iq-m5-334k, the user, 24 Nov): your hand on who serves where. h.sqPin is the squad's id you put the hero in
   (kept there, never traded away for a healer, never taken by another squad), 'none' (kept out of the squads, left to the
   hall's jobs), or absent (the Steward places them). A move takes effect at once for a squad at home; a hero in a squad
   that is out moves when it is back. Returns the words said, or why not */
export function moveToSquad(g, name, to){
  const no = moveWhy(g, name, to); if (no) return no;
  const h = g.heroes[name], S = fixSquads(g), now = squadOf(g, name), q = to == null || to === 'none' || to === 'auto' ? null : S.list.find(z => z.id === to), first = name.split(' ')[0];
  if (to === 'auto') delete h.sqPin; else h.sqPin = q ? q.id : 'none';
  if (q) h.duty = 'party';
  // the seat a hero leaves by your hand stays open for you to fill (the owner, 15 Dec, "always allow me to choose"): the
  // Steward suggests heroes in no squad on its card (seatPicks), never fills it himself
  if (to !== 'auto' && now && now !== q && now.members.includes(name)) now.seats = Math.max(3, seatsOf(g, now) - 1);
  if (to !== 'auto' && now && now !== q && !now.trip){ now.members = now.members.filter(n => n !== name); if (now.leader === name) now.leader = now.members.slice().sort((a, b) => lead(g.heroes[b]) - lead(g.heroes[a]))[0]; }
  if (q && !q.trip && !(now && now !== q && now.trip) && !q.members.includes(name)){ q.members.push(name); if (q.members.length > seatsOf(g, q)) q.seats = q.members.length; }      /* (a seat you fill is kept filled, iq-m5-407) */
  if (to === 'auto') return `${first} is the Steward's to place.`;
  if (!q) return now && now.trip ? `${first} leaves ${mid(now.name)} when ${itIs(now.name)} back, kept for the hall's work.` : `${first} is out of the squads, kept for the hall's work.`;
  return now && now !== q && now.trip ? `${first} joins ${mid(q.name)} when ${mid(says(now.name, 'is'))} back.` : q.trip && !q.members.includes(name) ? `${first} joins ${mid(q.name)} when ${itIs(q.name)} back.` : `${first} serves in ${mid(q.name)}.`;
}
export const sqPinOf = h => !h || h.sqPin == null ? 'auto' : h.sqPin;
/* heroes out with the Company as stand-ins: still in their squad, but not free to go with it */
export const withCompany = g => new Set([...((g.realm.trip && g.realm.trip.party) || []), ...((g.realm.trip && g.realm.trip.carry) || []),
  ...((g.realm.rejoin || []).filter(q => !(q.to === 'hall' && (q.phase === 'mend' || q.phase === 'wait'))).map(q => q.name))]);      // (and the Company's wounded, and anyone on a journey of their own: not free until home, iq-m5-093)
/* keep the squads in step with the roster: members who left party duty or joined the Company drop out (when the squad
   is home), squads under three disband, and new squads form from the heroes left over */
/* a squad's size grows with rank (iq-m5-324b, the user, 21 Nov): four, five from rank C, six from rank A; the fights scale as
   the Company's do (sim/run.js PARTY_TUNE; the summary model weighs each hero, sim/away.js strength), and the squads'
   renown stays in its pool under its ceiling (sim/muster.js) */
export const SQUAD_SIZE = [[0, 4], [3, 5], [5, 6]];      // [rank index from, heads]: F E D 4, C B 5, A S 6
export const squadSize = g => { const ri = rankIndex((g.realm || {}).rank || 'F'); let n = 4; for (const [r, k] of SQUAD_SIZE) if (ri >= r) n = k; return n; };
/* SEATS STAY PUT (iq-m5-407, the owner, 13 Dec: "heroes shouldn't leave their current squads jus to fill other squads once
   seats open"): no hero ever leaves a squad to fill another's seat. The seats a rank opens (C's fifth, A's sixth) are yours to
   fill: the Steward suggests heroes in no squad on the squad's card (seatPicks) and you choose; q.seats is how many seats the
   Steward keeps filled from free heroes himself (a squad's seats when it formed, and every seat you have filled since) */
export const seatsOf = (g, q) => Math.min(squadSize(g), q.seats == null ? squadSize(g) : q.seats);
const BASE_SEATS = SQUAD_SIZE[0][1];
const ORD = ['', '', '', '', 'fourth', 'fifth', 'sixth'];
function seatsGrow(g, S, SZ){
  if (S.size == null){ S.size = SZ;      // a save from before iq-m5-407: seats past the first four are yours to fill from now on
    for (const q of S.list) if (q.seats == null) q.seats = Math.min(SZ, Math.max(BASE_SEATS, q.members.length));
    if (SZ > BASE_SEATS && S.back == null) S.back = {until: (g.clock || 0) + 7*DAY, n: 0};      // (and those who left a squad when its new seat opened go back, backHome)
    return; }
  if (SZ <= S.size){ S.size = SZ; return; }
  const was = S.size; S.size = SZ; for (const q of S.list) if (q.seats == null) q.seats = was;
  feed(g, `Rank ${g.realm.rank} opens a ${ORD[SZ] || 'new'} seat in every squad. Nobody leaves a squad to fill one: the Steward suggests heroes in no squad on each squad's card (THE MUSTER BOARD), and you choose who sits in it.`, {good: true});
}
/* the heroes the Steward suggests for a squad's open seat: only heroes in no squad, at the hall, never the Company's, one
   who heals first when the squad has none, a cleric still when only a paladin does, then those nearest its level who lead best */
export function seatPicks(g, q, k){
  const S = fixSquads(g), inSq = new Set(S.list.flatMap(z => z.members)), wc = withCompany(g), C = fixCompany(g).members;
  const lent = new Set(((g.realm && g.realm.loans) || []).map(L => L.name)), past = pastOldBeds(g), lv = q.members.length ? squadLv(g, q) : 1;
  const heal = !q.members.some(n => fills(g.heroes[n].cls, 'healer')), must = heal && q.members.length + 1 >= HEAL_AT;      // (five strong or more: only those who heal, a cleric first; the owner, 14 Dec)
  const cleric = !q.members.some(n => trueHealer(g.heroes[n].cls)), rank = c => heal ? healRank(c) : cleric && !trueHealer(c) ? 1 : 0;
  return Object.entries(g.heroes).filter(([n, h]) => !inSq.has(n) && !C.includes(n) && !wc.has(n) && !lent.has(n) && !past.has(n) && !postBound(h) && h.sqPin == null && !(must && !fills(h.cls, 'healer')))
    .sort(([a, A], [b, B]) => rank(A.cls) - rank(B.cls) || Math.abs((A.lv || 1) - lv) - Math.abs((B.lv || 1) - lv) || lead(B) - lead(A) || (a < b ? -1 : 1))
    .slice(0, k || 3).map(([n]) => n);
}
/* those who left their squad for another's new seat go back (iq-m5-407, the owner, 13 Dec: "yes. unless it's to the
   company"): read from the squads' run cards (sim/runcards.js), a hero's last run with a squad that still stands before
   their runs with the one they are in now, after the fifth seat opened. One placed by your hand stays where you put them;
   those who joined the Company stay in it. Tried hourly for a week, as squads come home; a squad never left under three */
function backHome(g, S, SZ){
  const B = S.back; if (!B || B.done) return; if ((g.clock || 0) > B.until){ B.done = true; return; }
  const sa = g.realm && g.realm.seatAsk, t5 = sa && sa.seat === 5 ? (sa.at || 0) - DAY : 0;      // (about when rank C came: its Company seat's card)
  const runs = runsList(g).filter(r => r.kind === 'squad'), wc = withCompany(g); let wait = 0;
  for (const q of S.list) for (const n of q.members.slice()){
    const h = g.heroes[n]; if (!h || h.sqPin != null) continue;
    const mine = runs.filter(r => (r.who || []).some(w => w.n === n)); let i = mine.length - 1;
    while (i >= 0 && mine[i].squad === q.id) i--;
    const prev = mine[i]; if (!prev || (mine[i + 1] ? mine[i + 1].at : g.clock || 0) < t5) continue;
    const A = S.list.find(z => z.id === prev.squad); if (!A || A === q) continue;
    if (q.trip || A.trip || wc.has(n)){ wait++; continue; }
    if (A.members.length >= SZ || q.members.length <= 3) continue;
    q.members = q.members.filter(x => x !== n); if (q.leader === n){ q.leader = q.members.slice().sort((a, b) => lead(g.heroes[b]) - lead(g.heroes[a]))[0]; if (q.capt === n) q.capt = null; }
    A.members.push(n); A.seats = Math.max(seatsOf(g, A), A.members.length); q.seats = Math.max(Math.min(BASE_SEATS, SZ), Math.min(seatsOf(g, q), q.members.length)); B.n++;
    feed(g, `${n} goes back to ${mid(A.name)}, the squad they left when its new seat opened.`);
  }
  if (!wait) B.done = true;
}
function form(g, r){
  const S = fixSquads(g), ok = new Set(eligible(g)), SZ = squadSize(g);
  seatsGrow(g, S, SZ); backHome(g, S, SZ);      /* (seats stay put, iq-m5-407) */
  // your hand (iq-m5-334k, MOVE TO SQUAD): a pin to a squad gone is dropped; a hero pinned elsewhere leaves when home
  const ids = new Set(S.list.map(q => q.id)); for (const n of ok){ const p = g.heroes[n].sqPin; if (p != null && p !== 'none' && !ids.has(p)) delete g.heroes[n].sqPin; }
  const pinTo = n => { const p = g.heroes[n] && g.heroes[n].sqPin; return p == null || p === 'none' ? null : p; }, pinned = n => pinTo(n) != null;
  for (const q of S.list) if (!q.trip) q.members = q.members.filter(n => ok.has(n) && (pinTo(n) == null || pinTo(n) === q.id));
  for (const q of S.list.filter(q => !q.trip && q.members.length < 3)){ S.list.splice(S.list.indexOf(q), 1); if (q.members.length || q.record.won) feed(g, `${says(q.name, 'disbands')}; ${its(q.name)} heroes wait for a new squad.`); }
  for (const q of S.list) if (!q.trip && !q.members.includes(q.leader)) q.leader = q.members.slice().sort((a, b) => lead(g.heroes[b]) - lead(g.heroes[a]))[0];
  for (const q of S.list){ keepCaptain(g, q); if (!q.trip && q.capt) q.leader = q.capt; }      // a captain you chose leads while they can (iq-m5-324b)
  // a squad past the first few needs its captain: one left without a hero who could lead it breaks up (at home), its
  // heroes free for the others (iq-m5-173)
  { const old = oldCap(g), L0 = S.list.slice().sort((a, b) => a.id - b.id);
    for (const [i, q] of L0.entries()) if (!q.trip && i >= old && !canCaptain(g.heroes[q.leader])){ const c = q.members.filter(n => canCaptain(g.heroes[n])).sort((a, b) => lead(g.heroes[b]) - lead(g.heroes[a]))[0];
      if (c) q.leader = c; else { S.list.splice(S.list.indexOf(q), 1); feed(g, `${says(q.name, 'disbands')}: there is nobody to captain ${itOf(q.name)}.`); } } }
  const taken = new Set(S.list.flatMap(q => q.members)), wc = withCompany(g);
  for (const q of S.list) if (!q.trip) for (const n of ok) if (pinTo(n) === q.id && !taken.has(n) && !wc.has(n) && q.members.length < squadSize(g)){ q.members.push(n); taken.add(n); if (q.members.length > seatsOf(g, q)) q.seats = q.members.length; }      /* (your pins first) */
  for (const n of ok) if (pinned(n)) taken.add(n);      /* (a hero pinned to a squad out is held for it, never taken by another) */
  // a squad prefers someone who heals (iq-m5-127, the user, 4 Nov: "squads prefer a healer seat", the way the Company does;
  // prefer, never require): a home squad with room takes in a free healer first when it has none, else whoever leads
  // best, keeping the healers free for a squad without one. Only free heroes, only the seats the Steward keeps filled:
  // since iq-m5-407 no squad trades a hand away for a healer and no two squads swap (the owner, 13 Dec: heroes never
  // leave their squad to fill another's seat), and a seat a rank opened waits for your choice (seatPicks). A paladin
  // is no true healer (26 Dec): a squad with only a paladin still takes a free cleric first, after those with nobody at all
  const heals = n => fills(g.heroes[n].cls, 'healer'), clerical = n => trueHealer(g.heroes[n].cls), hasHeal = q => q.members.some(heals), byLead = (a, b) => lead(g.heroes[b]) - lead(g.heroes[a]) || (a < b ? -1 : 1);
  const freeNow = () => [...ok].filter(n => !taken.has(n) && !wc.has(n)).sort(byLead);
  const clericFirst = L => L.filter(heals).sort((a, b) => healRank(g.heroes[a].cls) - healRank(g.heroes[b].cls));
  for (const q of S.list.slice().sort((a, b) => hasHeal(a) - hasHeal(b))) if (!q.trip && q.members.length < seatsOf(g, q)){ const F0 = freeNow(), h0 = hasHeal(q), must = !h0 && q.members.length + 1 >= HEAL_AT;      // (a fifth or sixth hand only someone who heals, when it has none: the owner, 14 Dec)
    const n = (!h0 && clericFirst(F0)[0]) || (!q.members.some(clerical) && F0.find(clerical)) || (must ? null : F0.find(n => !(h0 && heals(n))) || F0[0]); if (n){ q.members.push(n); taken.add(n); } }
  let free = [...ok].filter(n => !taken.has(n) && !wc.has(n)).sort((a, b) => lead(g.heroes[b]) - lead(g.heroes[a]) || (a < b ? -1 : 1));
  const cap = squadCap(g), old = oldCap(g);
  while (free.length >= 3 && S.list.length < cap){
    // the first squads (as many as the old barracks gave) form under the best hand as before; every squad past them under
    // a captain (iq-m5-173): the free hero with the knack who leads best
    const leader = S.list.length < old ? free[0] : free.find(n => canCaptain(g.heroes[n])); if (!leader) break;
    const L = g.heroes[leader], rest = free.filter(n => n !== leader), pick = [leader];
    for (const seat of ['front', 'healer']) if (!pick.some(n => fills(g.heroes[n].cls, seat))){ const n = (seat === 'healer' ? clericFirst(rest) : rest).find(n => fills(g.heroes[n].cls, seat) && !pick.includes(n)); if (n) pick.push(n); }      // someone at the front, someone who heals (iq-m5-066)
    if (!pick.some(clerical)){ const n = rest.find(n => clerical(n) && !pick.includes(n)); if (n) pick.push(n); }      // (a paladin fills both seats and is no true healer: a free cleric comes too, 26 Dec)
    const spare = free.length - SZ >= 3;      // (another squad may form from those left: a second healer stays for it, iq-m5-127)
    for (const n of rest.slice().sort((a, b) => (spare ? (heals(a) && pick.some(heals)) - (heals(b) && pick.some(heals)) : 0) || Math.abs((g.heroes[a].lv || 1) - (L.lv || 1)) - Math.abs((g.heroes[b].lv || 1) - (L.lv || 1)))) if (pick.length < (pick.some(heals) ? SZ : Math.min(SZ, HEAL_AT - 1)) && !pick.includes(n)) pick.push(n);      // (nobody to heal: four strong at most)
    const id = S.nextId++;
    const q = {id, name: '', leader, members: pick, seats: SZ, cols: PENNANT[id % PENNANT.length], trip: null, readyAt: g.clock || 0, record: {won: 0, lost: 0, gold: 0, renown: 0}, purse: 0};
    S.list.push(q); nameSquad(g, q); feed(g, `${canCaptain(L) ? 'Captain ' : ''}${leader} forms a squad, ${mid(q.name)}, with ${and(pick.slice(1))}.`, {good: true});
    free = free.filter(n => !pick.includes(n));
  }
}
/* WHY NO NEW SQUAD (the owner, 14 Dec: "how do i add squads to the hunt?"): pure, changes nothing. The same rules form()
   uses: three or more free heroes on the Squads job, and past the first squads (oldCap) one of them able to captain.
   null when a new squad can form now; else the plain reason, the guild's squad cap included */
export function newSquadWhy(g){
  const S = fixSquads(g), ok = eligible(g), cap = squadCap(g), old = oldCap(g), n = S.list.length;
  if (n >= cap){ if (n >= SQUAD_MAX) return 'The guild holds as many squads as it ever may.';
    const beds = Math.floor(guildBeds(g)/4), caps = ok.filter(x => canCaptain(g.heroes[x])).length;
    return n < old ? null : beds <= n && caps > n ? 'The guild holds as many squads as its beds allow: every four beds hold one squad.'
      : caps <= n ? 'The guild holds as many squads as it has heroes who can captain (level 20 and the knack).' : 'The guild holds as many squads as it may for now.'; }
  const taken = new Set(S.list.flatMap(q => q.members)), wc = withCompany(g);
  for (const x of ok){ const p = g.heroes[x].sqPin; if (p != null && p !== 'none') taken.add(x); }
  const seats = S.list.filter(q => !q.trip).reduce((a, q) => a + Math.max(0, seatsOf(g, q) - q.members.length), 0);      /* (open seats in squads at home are filled first, as form() does) */
  const free = ok.filter(x => !taken.has(x) && !wc.has(x)), k = Math.max(0, free.length - seats);
  if (k < 3) return `A new squad needs 3 free heroes on the Squads job; ${k ? k : 'none'} ${k === 1 ? 'is' : 'are'} free${seats && free.length ? ` once the open seats in squads at home are filled` : ''}.`;
  if (n >= old && !free.some(x => canCaptain(g.heroes[x]))) return 'None of the free heroes on the Squads job can captain yet (level 20 and the knack).';
  return null;
}
/* where a squad is on its contract: 'out' and 'back' with the fraction of the road walked, or 'delve' */
export function squadAt(g, q){
  const T = q.trip; if (!T) return null; const t = g.clock || 0;
  if (T.recalled) return {phase: 'back', f: Math.max(0, Math.min(1, (t - T.turn) / Math.max(1, T.end - T.turn))), back: true, f0: T.f0, mode: 'foot'};
  // f: the share of the road's length covered; mode: on foot, by coach..., or 'camp' (halted for the night)
  if (t < T.arrive){ const a = legAt(T.legs, (t - T.start) / Math.max(1, T.arrive - T.start)); return {phase: 'out', f: a.l, mode: a.mode}; }
  if (t < T.done) return {phase: 'delve', f: 1};
  const b = legAt(T.legsB, (t - T.done) / Math.max(1, T.end - T.done)); return {phase: 'back', f: b.l, back: true, mode: b.mode};
}
/* a squad picks its contract: close to a touch under its level, no Deathmark, nowhere another of the guild's parties is */
export const squadLv = (g, q) => q.members.reduce((a, n) => a + (g.heroes[n].lv || 1), 0) / q.members.length;
/* the sites a squad may take: no Deathmark, nowhere another of the guild's parties is, never one of the Company's quest
   dungeons (iq-m5-071) */
function candidates(g, q, withCo){
  const lv = squadLv(g, q), T = g.realm.trip;
  const busy = new Set(fixSquads(g).list.filter(z => z.trip && z.trip.site).map(z => z.trip.site)); if (T && T.site && !withCo) busy.add(T.site);      // (a squad following the Company may go where it went, iq-m5-173)
  return SITES.filter(s => !blocked(g, s) && (isRift(s) ? squadRift(g, s) : !GRADES[s.grade].deathmark) && !busy.has(s.id) && !s.quest && siteLevel(g, s) <= lv + 2);      // (a Hollow Rift from rank C, unless the Charter says NEVER: sim/rifts.js)
}
/* the contract nearest its level, what it would take on an ordinary day (the pay of a night's order goes by it) */
export const squadNearest = (g, q) => { const lv = squadLv(g, q); return candidates(g, q).sort((a, b) => Math.abs(siteLevel(g, a) - lv + 1) - Math.abs(siteLevel(g, b) - lv + 1) || (a.id < b.id ? -1 : 1))[0] || null; };
/* what a site has for the Bestiary: 1 when its families are new to the guild, 0 when the guild has finished them */
const bestNeed = (g, s) => { const F = famsOf(s).filter(f => FAMILIES[f]); if (!F.length) return 0;
  return F.reduce((a, f) => { const P = familyProgress(g, f); return a + (((g.bestiary || {}).done || {})[f] ? 0 : 1 - Math.min(1, (P.kills || 0)/3000)); }, 0) / F.length; };
function pickFor(g, q, r, order){
  const lv = squadLv(g, q), c = candidates(g, q);
  if (!c.length) return null;
  const hunt = order === 'bestiary' ? 3 : 0;      // (iq-m5-173: hunting for the Bestiary leans to the families it has met least)
  const over = captainK(g, q) ? CAPT.over : 0;      // (a captain keeps the squad from contracts past its level, iq-m5-324b)
  return c.map(s => [s, Math.abs(siteLevel(g, s) - (lv - 1)) + over*Math.max(0, siteLevel(g, s) - (lv - 1)) + r()*2.5 - ((g.realm.sites[s.id] || {}).grown || 0) - (hunt ? hunt*bestNeed(g, s) : 0)]).sort((a, b) => a[1] - b[1])[0][0];
}
/* an ordinary town quest's dungeon the Company leaves alone while it works from its forward camp (24 Dec, the user: only
   what "only the company can do" takes it away): a squad taking contracts that is up to it clears it instead, and the
   quest moves on (sim/life.js questCleared). Never the story, nor a quest dungeon */
function campQuestFor(g, q){ if (!theCamp(g)) return null; const want = questSites(g).filter(id => campHolds(g, id)); if (!want.length) return null;
  const c = candidates(g, q), qs = ((g.life || {}).quests) || []; return want.map(id => c.find(s => s.id === id)).find(s => s && qs.some(z => z.state === 'open' && z.steps[z.step] && z.steps[z.step].k === 'clear' && !z.steps[z.step].qd && z.steps[z.step].site === s.id)) || null; }
/* following the Company (iq-m5-173): where it is or is bound for, and since when, so a squad sets out a day behind it;
   null while it is at the hall */
export function companyMark(g){ const T = g.realm && g.realm.trip; if (!T) return null;
  const at = T.phase === 'out' ? (T.site || T.dest) : T.place || T.site; if (!at || at === 'hall') return null;
  return {at, since: T.phase === 'out' ? (T.start || 0) : (T.arrived || T.campAt || T.start || 0)}; }
function pickNear(g, q, at, r){ const c = candidates(g, q, true); if (!c.length) return null; const [px, py] = placePt(at), lv = squadLv(g, q);
  return c.map(s => [s, Math.hypot(s.x - px, s.y - py) + 4*Math.abs(siteLevel(g, s) - (lv - 1)) + r()*2]).sort((a, b) => a[1] - b[1])[0][0]; }
/* recall: a squad still on the outward road turns back; one in a dungeon comes home when it is done */
export function recall(g, q, why){
  const T = q.trip; if (!T || T.recalled || T.raid != null) return false; const t = g.clock || 0;      // (a squad with the warband rides on with it, iq-m5-276)
  if (t >= T.arrive){ T.callHome = true; return false; }
  const B = wayBack(g, q); if (!B){ T.callHome = true; return false; }      // (its own road home, sim/squadway.js; none known: home once its work is done, never there in a blink, iq-m5-426)
  T.was = {path: T.path, end: T.end};      /* (its road out, should you send it on again: 439, sim/takeback.js) */
  Object.assign(T, {recalled: true, turn: t, end: t + B.hours*HOUR, f0: B.f0, path: B.path});
  feed(g, `${says(q.name, 'turns')} back for the hall${why ? `: ${why}` : ''}.`);
  return true;
}
/* an urgent notice a squad may answer (iq-m5-327, the user's sign-off of 21 Nov): one squad at most, a site within what
   it may take (candidates: its grade, no Deathmark, nowhere another of the guild's parties is), there before the notice
   comes down, and never a squad the Company needs (one of its stand-ins) */
export const URGENT_SQ = {margin: 2};
export function urgentFor(g, q){
  const U = fixTown(g).urgent; if (!U || !(U.until > (g.clock || 0)) || U.off) return null;      /* (off: you called the squad back from it, so none takes it up of its own accord: 439) */
  if (fixSquads(g).list.some(z => z !== q && z.trip && z.trip.urgent && z.trip.site === U.site)) return null;
  const T = g.realm.trip, need = new Set([...Object.values((T && T.stand) || {}), ...withCompany(g)]); if (q.members.some(n => need.has(n))) return null;
  const s = candidates(g, q).find(c => c.id === U.site); if (!s || siteLevel(g, s) > squadLv(g, q)) return null;      // (within the squad's own level: no harder than it would pick for itself)
  const hours = legHours(g, withNights(pathBetween('hall', s.id, g), hourOfClock(g.clock || 0)));
  return (g.clock || 0) + (hours + GRADES[s.grade].floors*.8 + URGENT_SQ.margin)*HOUR < U.until ? s : null; }
/* who may take the urgent notice now (412, the user 19 Dec: a weaker or urgent notice, "Grade II Brine Caves, urgent", is
   taken by another squad, not left for the Company): every squad, with its hours there and whether it can take it now (at
   the hall and ready, three fit or more, its gear mended, none of the Company's, the site within what it may take and
   out before the notice comes down, as urgentFor above), else why not. The Steward's pick is the best fit by level: of
   those that can, the squad whose level is nearest the site's, a touch above it (a strong squad kept for harder work), the
   nearer on a tie. He only suggests; the player picks (the user, 12 Dec: "there can be suggested for these, but always
   allow me to choose"), or leaves it, and a squad taking contracts may take it up of its own accord as before.
   {s, L, until, taken (the squad on it), company (the Company bound there), rows: [{id, name, can, why, hours, lv, n, gap, pick}]} or null */
export function urgentSquads(g){
  const U = fixTown(g).urgent, t = g.clock || 0; if (!U || !(U.until > t)) return null; const s = siteById(U.site); if (!s) return null;
  const S = fixSquads(g), L = siteLevel(g, s), taken = S.list.find(z => z.trip && z.trip.urgent && z.trip.site === U.site) || null, T = g.realm.trip;
  const company = !!(T && T.site === U.site && T.phase !== 'home'), need = new Set([...Object.values((T && T.stand) || {}), ...withCompany(g)]), wc = withCompany(g), rows = [];
  const hrs0 = legHours(g, withNights(pathBetween('hall', s.id, g), hourOfClock(t))), hours = Math.max(1, Math.round(hrs0 + GRADES[s.grade].floors*.8));
  for (const q of S.list){ const names = q.members.filter(n => g.heroes[n]), fit = names.filter(n => !injured(g, g.heroes[n]) && !wc.has(n)), lv = names.length ? Math.round(squadLv(g, q)) : 0;
    const row = {id: q.id, name: q.name, can: false, why: null, hours, lv, n: fit.length, gap: lv - L, pick: false}; rows.push(row);
    if (taken) row.why = taken === q ? 'on its way to it now' : `${says(taken.name, 'has')} it`;
    else if (company) row.why = 'the Company is bound there';
    else if (q.trip) row.why = q.trip.hold ? 'holding a town against the Cult' : q.trip.call != null ? 'answering a call' : q.trip.site ? `out on a contract at ${(siteById(q.trip.site) || {}).name || 'a dungeon'}` : 'out on the road';
    else if (gateShut(g)) row.why = shutWhy(g);
    else if (q.resting) row.why = 'resting at the hall: its purse is near empty';
    else if (q.raidCall) row.why = 'kept home to guard the hall against raiders';
    else if ((q.readyAt || 0) > t) row.why = `resting at the hall, ready in ${Math.max(1, Math.round((q.readyAt - t)/HOUR))} h`;
    else if (fit.length < 3) row.why = `only ${fit.length} fit`;
    else if (q.members.some(n => need.has(n))) row.why = 'the Company needs one of its heroes';
    else if (gearHold(g, fit)) row.why = 'its gear is at the smith';
    else if (L > squadLv(g, q)) row.why = `the site's level ${L} is above the squad's ${lv}`;
    else if (!candidates(g, q).some(c => c.id === s.id)) row.why = 'not a site it may take';
    else if (t + (hrs0 + GRADES[s.grade].floors*.8 + URGENT_SQ.margin)*HOUR >= U.until) row.why = `can't be out before the notice comes down (${hours} h)`;
    else row.can = true; }
  const ok = rows.filter(z => z.can).sort((a, b) => a.gap - b.gap || a.id - b.id); if (ok.length) ok[0].pick = true;
  return {s, L, until: U.until, taken, company, rows: ok.concat(rows.filter(z => !z.can))}; }
/* the player sends a squad to the urgent notice (412): it sets out as a squad taking it up of its own accord does (the
   entrance on a stream of its own, so the squads' dice are as they were). Returns null or why not */
export function sendUrgent(g, id){
  const V = urgentSquads(g); if (!V) return 'The urgent notice has come down.'; const z = V.rows.find(y => y.id === id); if (!z) return 'That squad is no longer in the guild.'; if (!z.can) return `${z.name} cannot go: ${z.why}.`;
  delete fixTown(g).urgent.off;
  const q = fixSquads(g).list.find(y => y.id === id), s = V.s, t0 = g.clock || 0, wc = withCompany(g), fit = q.members.filter(n => g.heroes[n] && !injured(g, g.heroes[n]) && !wc.has(n));
  const r = rng(hashSeed('urgentsend', q.id, t0 | 0, g.realm.seed)), ents = entrances(s), e = ents[r.int(0, ents.length - 1)], raw = pathBetween('hall', s.id, g), path = withNights(raw, hourOfClock(t0)), hours = legHours(g, path), G = GRADES[s.grade];
  const arrive = t0 + hours*HOUR, done = arrive + G.floors*.8*HOUR, back = withNights(reversePath(raw), hourOfClock(done)), bh = legHours(g, back);
  q.trip = markOwn({site: s.id, ent: e.k, party: fit, seed: hashSeed('squad', q.id, t0 | 0, g.realm.seed) >>> 0, start: t0, arrive, done, end: done + bh*HOUR, path, legs: path.legs || null, legsB: back.legs || null, order: orderOf(q), urgent: true});
  feed(g, `${says(q.name, 'takes up')} the urgent notice for ${s.name}.`, {good: true, squad: q.id}); return null; }
/* the party a squad sets out with: five strong or more only with someone who heals, else the weakest hands stay home */
export function healedParty(g, q, fit){
  while (needsHealer(fit.map(n => g.heroes[n].cls))){ const keep = fit.filter(n => fills(g.heroes[n].cls, 'front')).length > 1 ? null : fit.find(n => fills(g.heroes[n].cls, 'front'));
    const drop = fit.filter(n => n !== q.leader && n !== keep).sort((a, b) => lead(g.heroes[a]) - lead(g.heroes[b]) || (a < b ? 1 : -1))[0]; if (!drop) break; fit = fit.filter(n => n !== drop); }
  return fit; }
/* one in-game hour of the squads; returns true when a contract was settled (the caller saves the boss knowledge) */
/* the Steward's jobs for heroes in no squad (CQ4b): each morning a hero outside the Company and the squads, whose job
   you did not set (h.dutyYou), is given one by the Charter's Purse: a seat in a squad while one has room (or a new one
   can form), else guarding the treasure room where it wants a guard (one, two while raiders are scouted), else building,
   smithing or training where there is work for it, resting when low in spirits or nothing else wants them */
export const FREE_CAP = {build: 4, smith: 2};      /* (hands a building site and the forge can use) */
export const FREE_JOBS = {Build: ['build', 'smith', 'train', 'rest'], Arm: ['smith', 'train', 'build', 'rest'], Save: ['train', 'build', 'smith', 'rest']};
export function stewardJobs(g){
  const C = fixCompany(g), S = fixSquads(g), SZ = squadSize(g), rooms = g.rooms || {}, R = g.realm || {};
  const inSq = new Set(S.list.flatMap(q => q.members)), lent = new Set((R.loans || []).map(L => L.name)), past = pastOldBeds(g);
  const free = Object.entries(g.heroes).filter(([n, h]) => !C.members.includes(n) && !inSq.has(n) && !h.dutyYou && !postBound(h) && !lent.has(n) && !past.has(n))
    .sort((a, b) => lead(b[1]) - lead(a[1]) || (a[0] < b[0] ? -1 : 1));
  let seats = S.list.filter(q => !q.trip).reduce((s, q) => s + Math.max(0, seatsOf(g, q) - q.members.length), 0) + Math.max(0, squadCap(g) - S.list.length)*SZ;
  let guards = Object.values(g.heroes).filter(h => h.duty === 'guard').length; const wantG = rooms.vault ? (R.raids && R.raids.plan ? 2 : 1) : 0;
  const order = FREE_JOBS[(g.charter || {}).purse] || FREE_JOBS.Arm;
  const has = {build: !!g.project, smith: !!rooms.forge && ((g.forge && g.forge.queue) || []).length > 0, train: !!rooms.yard, rest: true};
  const on = {}; for (const h of Object.values(g.heroes)) on[h.duty] = (on[h.duty] || 0) + 1;
  for (const [n, h] of free){ let d; on[h.duty]--;
    if (h.sqPin !== 'none' && seats > 0){ d = 'party'; seats--; }
    else if (h.duty === 'guard' || guards < wantG){ d = 'guard'; if (h.duty !== 'guard') guards++; }
    else d = (h.mood || 0) < -.3 ? 'rest' : order.find(k => has[k] && !((on[k] || 0) >= (FREE_CAP[k] || 1e9)));
    on[d] = (on[d] || 0) + 1;
    if (d !== h.duty){ h.duty = d; h.dutyBy = 'steward'; } }
}
function squadsFirst(g, S, hr, r){
  if (hr % 24 === 6) stewardJobs(g);      /* the Steward's jobs for heroes in no squad (CQ4b) */
  form(g, r);
  if (hr % 24 === 6 || S.list.some(q => q.steward == null)) stewardOrders(g);      // the Steward's standing orders, each morning and for a new squad (iq-m5-173)
}
/* the hour as the Steward will find it when he weighs a raid (sim/raidcall.js readAhead), on a copy of the guild */
export function squadsEve(g){ const S = fixSquads(g), hr = Math.floor((g.clock || 0) / HOUR); squadsFirst(g, S, hr, rng(hashSeed('squads', hr, g.realm.seed))); return g; }
export function squadsHour(g, know){
  const R = g.realm, S = fixSquads(g), hr = Math.floor((g.clock || 0) / HOUR), r = rng(hashSeed('squads', hr, R.seed));
  let settled = false; squadsFirst(g, S, hr, r);
  // a raid scouted: the Steward reads the defence and calls home just enough squads (iq-m5-197, the user's point 7; until
  // then every squad on its outward road turned back, and none called in time from anywhere else); the call ends after
  // the raid and its two days of protection
  { const P = R.raids && R.raids.plan; if (P && !P.read && (g.clock || 0) < P.at) raidCall(g, P, recall); raidCallHour(g); }
  nightHour(g, know);
  for (const q of S.list){
    const T = q.trip;
    if (T){
      if (T.call != null){ if (callHour(g, q, know)) settled = true; }      // an ally's call answered by this squad (sim/callsquads.js): the work on arrival, never a contract's settling
      else {
      if (!T.recalled && !T.settled && (g.clock || 0) >= T.done && T.hold){ T.settled = true; }      // (a town held for the night, settled by sim/cultwarn.js squadHolds; no raid came: home again)
      if (!T.recalled && !T.settled && (g.clock || 0) >= T.done){ if (T.sq){ if (finishQuest(g, q, know)) settled = true; } else { settleSquad(g, q, know); settled = true; } } }
      if (q.huntNext && T.settled && !T.hunt && gearHold(g, q.huntNext.party.filter(n => !(q.huntNext.riders || []).includes(n)))) q.huntNext = null;      // (its gear worn past fit by the contract just done: it goes home as it would have, never on to the hunt or raid)
      if (q.huntNext && T.settled && !T.hunt){ q.trip = Object.assign(q.huntNext, {start: Math.max(q.huntNext.start, Math.min(g.clock || 0, q.huntNext.arrive))}); q.huntNext = null; continue; }      // its contract done, it rides from there to the hunt it was called to (sim/squadway.js, iq-m5-332)
      if ((g.clock || 0) >= T.end){ noteBack(g, {names: (T.party || q.members || []).filter(n => g.heroes[n]), from: 'squad', squad: q.name, since: T.start, won: q.lastWon});      // (home to the Quarter: for the talk, iq-m5-202)
        q.trip = null; q.readyAt = (g.clock || 0) + REST[(g.charter || {}).care || 'Balanced']*HOUR*(1 - relicPower(g, 'rest')) + (q.resting ? PURSE.rest*DAY : 0); }      // (a squad home from a loss with its purse near empty rests a while longer, on half a wage: sim/steward.js)
      continue;
    }
    if (q.resting && (g.clock || 0) >= (q.readyAt || 0)) q.resting = false;
    const order = orderOf(q);
    if (!ORDERS[order].out){ atHome(g, q, order); continue; }      // guarding the hall or training: they stay at home (iq-m5-173)
    if (promised(g, 'sq' + q.id)) continue;      // asked along by you: it waits for the Company to set out (sim/bring.js, 438)
    if (gateShut(g)) continue;      // raiders at the gate: it sets out when they are gone (sim/gateshut.js)
    if ((g.clock || 0) < (q.readyAt || 0)) continue;      /* (iq-m5-407, the user, 14 Dec: "neither the steward or the heroes should not automatically return just because": squads keep taking jobs while scouts watch; the Steward's call alone holds squads home, sim/raidcall.js) */
    let mark = null; if (order === 'follow'){ mark = companyMark(g); if (!mark || (g.clock || 0) < mark.since + DAY) continue; }      // a day behind the Company, and never while it is at the hall
    const wc = withCompany(g); let fit = q.members.filter(n => !injured(g, g.heroes[n]) && !wc.has(n));
    if (fit.length < 3 || r() > .6) continue;
    // the squad sets out together (the owner, 14 Dec: "the heroes should wait for everyone"): never while one of its own
    // is mending or on the road home; and five strong or more only with someone who heals, else the weakest hand of the
    // rest stays home for this contract (a front kept)
    if (q.members.some(n => g.heroes[n] && !wc.has(n) && !fit.includes(n))) continue;
    fit = healedParty(g, q, fit); if (gearHold(g, fit)){ if (globalThis.__IQ_GEARSKIP) globalThis.__IQ_GEARSKIP.n++; continue; }      // worn gear mended before the next contract (sim/wear.js; the dice drawn first, so a squad's stream is as it was)
    if ((g.stash || []).length) stewardEquip(g, true);      // what the stash holds for them goes on before they leave (453; the user: "so many of my guild members wearing uncommon or below")
    let site = mark ? pickNear(g, q, mark.at, r) : pickFor(g, q, r, order); const nt = nightTrip(g, q); if (!site && !nt) continue;
    const urg = order === 'contracts' ? urgentFor(g, q) : null; if (urg) site = urg; if (nt && !urg) site = nt.site; const cq = order === 'contracts' && !urg && !nt ? campQuestFor(g, q) : null; if (cq) site = cq; const lt = order === 'contracts' && !urg && !cq && !nt ? lootForSquad(g, candidates(g, q)) : null; if (lt) site = lt;      // (a town quest the Company left for them, 24 Dec) an urgent notice taken up on purpose (iq-m5-327)
    // or work of their own from a town's notice board (iq-m5-071): on its own stream, so the contracts' dice are as they were;
    // working the roads takes only that work, escorts and bounties, and a contract only when the boards have none (iq-m5-173)
    if (!cq && !lt && !nt && (order === 'contracts' || order === 'roads')){ const qr = rng(hashSeed('squadq', q.id, hr, R.seed));
      const Q = findQuest(g, q, squadLv(g, q), candidates(g, q), (a, b) => legHours(g, pathBetween(a, b, g)), qr, order === 'roads' ? {force: true, kinds: ['bounty', 'bounty', 'escort']} : null);
      if (Q){ r.int(0, entrances(site).length - 1); startQuest(g, q, fit, Q, qr); q.trip.order = order; continue; } }      // (the entrance's die drawn as for a contract)
    // squads keep the road's hours like everyone travelling (the user, 31 Oct): by day, camped by the road at night,
    // pressing on when the dungeon or the hall is near (sim/travel.js withNights)
    const ents = entrances(site), e = ents[r.int(0, ents.length - 1)], t0 = g.clock || 0, raw = pathBetween('hall', site.id, g), path = withNights(raw, hourOfClock(t0)), hours = legHours(g, path), G = GRADES[site.grade];
    const arrive = t0 + hours*HOUR, done = arrive + G.floors*.8*HOUR, back = withNights(reversePath(raw), hourOfClock(done)), bh = legHours(g, back);
    if (!riftInTime(site, done)) continue;      /* (a Rift that would close before they are out: they stay home, sim/rifts.js riftInTime) */
    q.trip = {site: site.id, ent: e.k, party: fit, seed: hashSeed('squad', q.id, t0 | 0, R.seed) >>> 0, start: t0, arrive, done, end: done + bh*HOUR, path, legs: path.legs || null, legsB: back.legs || null, order};
    if (nt && !urg){ const K = payK(g, q, site); Object.assign(q.trip, {night: nt.night, rnK: K.rn, xpK: K.xp}); feed(g, `${says(q.name, 'sets out')} for ${site.name}, on your orders for the night.`, {squad: q.id, site: site.id}); }
    if (mark) Object.assign(q.trip, {behind: mark.since, near: mark.at});
    if (cq){ q.trip.forCo = true; feed(g, `${says(q.name, 'sets out')} for ${cq.name}: a quest wants it cleared, and the Company is busy at its forward camp.`, {squad: q.id}); }
    if (lt) feed(g, `${says(q.name, 'sets out')} for ${lt.name}, to win back what the horde dragged off.`, {squad: q.id, site: lt.id});
    if (urg && done < fixTown(g).urgent.until){      /* (out of the dungeon before the notice comes down: answered in time, iq-m5-327) */ q.trip.urgent = true; feed(g, `${says(q.name, 'takes up')} the urgent notice for ${urg.name}.`, {good: true}); }
    else if (urg){ q.trip = null; continue; }      // (it could not be there in time after all: it waits for other work)      // (following the Company: when it went and where, iq-m5-173)
  }
  return settled;
}
/* a squad sets out on a quest of its own: hall, the town (and on to the second town or the lair), the work, home */
function startQuest(g, q, fit, Q, r){
  const R = g.realm, t0 = g.clock || 0, hall = pathBetween('hall', Q.from, g);
  const raw = Q.kind === 'escort' ? joinPath(hall, pathBetween(Q.from, Q.to, g)) : Q.kind === 'lair' ? joinPath(hall, pathBetween(Q.from, Q.site, g)) : hall;
  const path = withNights(raw, hourOfClock(t0)), hours = legHours(g, path), arrive = t0 + hours*HOUR;
  const viaAt = raw.cut != null ? t0 + timeAtLen(path.legs, raw.cut)*hours*HOUR : arrive;
  const done = arrive + taskHours(Q, r)*HOUR, back = withNights(pathBetween(Q.dest, 'hall', g), hourOfClock(done)), bh = legHours(g, back);
  const site = Q.kind === 'lair' ? siteById(Q.site) : null, ents = site ? entrances(site) : null;
  q.trip = {site: site ? site.id : null, ent: ents ? ents[r.int(0, ents.length - 1)].k : null, sq: Q, dest: Q.dest, party: fit, seed: hashSeed('squadq', q.id, t0 | 0, R.seed) >>> 0, start: t0, arrive, viaAt, done, end: done + bh*HOUR, path, legs: path.legs || null, legsB: back.legs || null, pathB: back};
  feed(g, takeLine(q, Q), {squad: q.id});
}
/* a quest's work done: a lair is settled as the squad's contract first; the town pays by the outcome (sim/squadquests.js) */
function finishQuest(g, q, know){
  const T = q.trip; T.settled = true; const won = T.sq.kind === 'lair' ? settleSquad(g, q, know, true) : null;
  const o = settleQuest(g, q, T, won, poolK(g)); hookNow(g, o.ok ? 'squad:quest' : 'squad:questfail', {who: T.party.filter(n => g.heroes[n])}); feed(g, endLine(q, T.sq, o), {good: o.ok, bad: !o.ok && !!o.hurt, squad: q.id});
  if (o.keep > 0) q.purse = (q.purse || 0) + o.keep; notePool(g, o.renown); if (!o.ok) restIfPoor(g, q);
  return T.sq.kind === 'lair';
}
/* a squad's roster: a named monster that is due kept only as the pool's share (iq-m5-209; the policing reads it) */
export const squadMonsters = (M0, seed, k) => M0 && M0.champ && M0.champ.named && !poolKeeps((seed >>> 0) + 4999, k) ? Object.assign({}, M0, {champ: null}) : M0;
/* a squad's contract, settled by the summary model; the feed says who it was; returns whether it was won */
function settleSquad(g, q, know, forQuest){
  const T = q.trip, site = siteById(T.site), names = T.party.filter(n => g.heroes[n]); T.settled = true; if (names.length < 2) return false;
  const opts = contractOpts(g, site, T.ent, true), gs = startOf(g, site, names); gs.mods = null; gs.squad = 1; gs.captK = captainK(g, q); gs.sideK = SQ_SIDE;      // (a captain's small edge in the summary model, iq-m5-324b)      // (a squad never carries the Company's Heat, iq-m5-203)
  const k = poolK(g);      // the renown pool (iq-m5-173, the guild growth's E1): every squad earning shares one pooled share
  // a named monster that is due meets a squad only as the pool's share (iq-m5-209): the named are the guild's old scores,
  // and their fall the biggest renown a contract brings; with a dozen squads at work a named one came back in a squad's
  // contract four times in five, settled for the pool's sliver, and the Company met its own nemeses a third as often as
  // before G2 (measured: the gap of a sixth in renown was almost all of it). Many squads now meet them as often as one
  // did; the rest wait for the Company's next contract
  opts.monsters = squadMonsters(opts.monsters, T.seed, k); if (T.night){ gs.sure = NIGHT.bar; for (const p of gs.party) p.xk = (p.xk || 1)*(T.xpK || 1); }      /* (on the night's orders: weighed, never drawn, and paid the renown and XP of ordinary work, sim/nightorders.js) */
  const res = resolveContract(gs, opts, T.seed, know); res.ropts = opts; res.squad = q.id; res.squadName = q.name; res.renownShare = SQ_TUNE.renown*k*(T.night ? T.rnK || 1 : 1); res.poolK = k;
  // a squad's kills count half towards the Bestiary: the chapters are the Company's to earn (and the pool shares them)
  const M = res.result.monsters; if (M && M.kills) for (const f in M.kills) M.kills[f] = Math.round(M.kills[f] / 2 * k);
  const R = g.realm, before = new Set(R.feed), applied = g.applied, gold0 = g.gold, rn0 = R.renown, was = heroBefore(g, names);      /* (who went as they were, for the run's card: iq-m5-290) */
  const noticeOf = (() => { if (((g.town || {}).urgent || {}).site === site.id) return {notice: 'urgent'}; const P = Object.entries(((g.realm.houses || {}).patron) || {}).find(([, p]) => p && p.site === site.id && p.until > (g.clock || 0));      /* what brought them, read before the settling clears it: for the work watched (view/workreel.js, the owner 15 Dec) */
    return P ? {notice: 'patron', house: (HOUSES[P[0]] || {}).name || null} : {}; })();
  settle(g, res); g.applied = applied;            // the Company's own settled contract keeps its guard
  if (gs.captK) for (const n of names){ const h = g.heroes[n]; if (!h) continue; if ((h.mood || 0) < 0) h.mood = Math.round(h.mood*(1 - CAPT.calm*4)*100)/100; if (h.stress > 0) h.stress = Math.max(0, Math.round((h.stress - CAPT.calm)*1000)/1000); }      // (a captain steadies them home: spirits and stress settle a little faster, iq-m5-324b)
  for (const e of R.feed.filter(e => !before.has(e))) e.text = /^The (party|Company) /.test(e.text) ? e.text.replace(/^The (party|Company) (\S+)/, (m, w, verb) => says(q.name, verb)) : /^(First clear of|Cleared) /.test(e.text) ? `${q.name}: ${e.text[0].toLowerCase()}${e.text.slice(1)}` : e.text;
  // a squad keeps most of its takings as its own pay and upkeep and hands the guild its share (so the guild's gold grows
  // at the pace it did before the squads: iq-m5-013, the user's ask); the Banner of the First Company raises the share
  let kept = 0; { const earned = g.gold - gold0, keep = Math.round(earned * (1 - Math.min(1, SQ_TUNE.share * (1 + relicPower(g, 'squad'))))); kept = Math.max(0, keep); if (keep > 0){ const ks = Math.min(keep, Math.round(keep * Math.max(0, res.result.gold || 0) / Math.max(1, earned))); earn(g, -ks, 'squads'); if (keep > ks) earn(g, -(keep - ks), 'sales'); q.purse = (q.purse || 0) + keep; } }      // the books: the squad's pay, from its contract's gold and its sales alike; it goes into the squad's own purse, which pays its wages (iq-m5-173, D1)
  const won = res.result.won; if (won && T.forCo) questCleared(g, site.id); q.lastWon = !!won; q.record[won ? 'won' : 'lost']++; q.record.gold += g.gold - gold0; q.record.renown += R.renown - rn0; notePool(g, R.renown - rn0);
  if (!won) restIfPoor(g, q);
  q.last = {day: dayNo(g), site: site.id, won, gold: g.gold - gold0};
  // the run's summary card (iq-m5-290, the user, 14 Nov): written from what was settled, read only; the feed's lines about
  // it open it (a line of its own when the settling wrote none naming the squad)
  { const fresh = R.feed.filter(e => !before.has(e)), id = noteSquadRun(g, {q, site, res, before: was, gold: g.gold - gold0, keep: kept, renown: R.renown - rn0});
    const named = fresh.filter(e => String(e.text || '').includes(q.name)); if (id != null && !named.length){ feed(g, `${q.name} ${won ? 'cleared' : 'came back beaten from'} ${site.name}.`, {good: !!won, bad: !won}); named.push(R.feed[R.feed.length - 1]); }
    tagFeed(named, id); if (T.night) noteNight(g, q, T, won, id); }
  const BN = noteBeyond(g, {kind: 'squad', seed: T.seed >>> 0, party: snapParty(g, names), lv: opts.level, grade: site.grade, fam: ((opts.monsters || {}).list || [{}])[0].fam || 'undead', won, land: {terrain: site.terrain}, where: site.name, sub: `${q.name} at ${site.name}`, line: `${q.name} ${won ? 'cleared' : 'fell back from'} ${site.name}.`, site: site.id, gold: Math.max(0, q.last.gold || 0), ...noticeOf});
  if (BN) for (const f of R.feed) if (!before.has(f) && String(f.text || '').includes(q.name)) f.beyond = BN.id;      // its feed line: WATCH (view/hud.js feedSheet, the owner 15 Dec)
  hookNow(g, forQuest ? (won ? 'squad:lairwon' : 'squad:lairlost') : won ? 'squad:won' : 'squad:lost', {who: names});      /* the squad tells its own day when home (TK6) */
  if (won){ const C = (M || {}).champion;      /* (a great deed may earn it a new name, sim/squadnames.js) */
    if (C && C.slain && C.named) earnName(g, q.id, 'slew', C.name);
    else if (names.length > 2 && (res.result.injured || []).length >= names.length - 1) earnName(g, q.id, 'escape'); }
  for (const n of res.result.fallen || []) q.members = q.members.filter(m => m !== n);
  void forQuest; return won;
}
/* a squad home from a loss with its purse near empty rests a while on half a wage (iq-m5-173, D1): what a losing squad
   costs the guild (sim/steward.js working) */
export const squadDaily = (g, q, wage) => q.members.reduce((a, n) => a + (g.heroes[n] ? wage(g.heroes[n]) : 0), 0);
function restIfPoor(g, q){ if ((q.purse || 0) < PURSE.low*squadDaily(g, q, heroWage)){ if (!q.resting) feed(g, `${says(q.name, 'comes')} home to rest: ${its(q.name)} purse is near empty, and ${its(q.name)} heroes draw half a wage meanwhile.`); q.resting = true; } }
/* a squad at home on a standing order that keeps it there (iq-m5-173): guarding, a quiet watch's XP as a guard's (sim/
   hall.js tickHall); training, the training yard's XP as a hero on its job, a little without one. An hour a call */
function atHome(g, q, order){ if (q.night === 'rest') for (const n of q.members){ const h = g.heroes[n]; if (!h) continue; if ((h.injuredUntil || 0) > (g.clock || 0) && !((h.graveUntil || 0) > (g.clock || 0))) h.injuredUntil -= NIGHT.mend*HOUR; if (h.stress > 0) h.stress = Math.max(0, Math.round((h.stress - NIGHT.calm)*1000)/1000); }      /* (a night given to rest: the hurt mend a quarter sooner, and strain eases) */
  if (q.resting || q.night === 'build') return; const days = 1/24, yard = roomT(g, 'yard'), f = 1 + .25*((g.perks || {}).yard || 0), wc = withCompany(g);
  for (const n of q.members){ const h = g.heroes[n]; if (!h || injured(g, h) || wc.has(n)) continue; const lv = h.lv || 1;
    const k = order === 'guard' ? .015*(1 + touchK(g, 'guardXp')) : yard ? yardFx(yard).xp*f*(1 + touchK(g, 'trainXp')) : .008;      // (the barracks' weapon rack, the yard's straw targets: sim/touches.js)
    if (gainXp(h, n, k*days*xpNeed(lv)/perLevel(lv), g)) feed(g, `${n} of ${mid(q.name)} reaches level ${h.lv} ${order === 'guard' ? 'on the hall\'s watch' : 'drilling at the hall'}.`); } }
/* the Steward's standing orders (iq-m5-173, C1), each morning, by the Charter, for every squad whose order the player left
   to him (q.steward; the player's own, q.order, stands). With fewer than three squads every one takes contracts, as the
   squads always did; with more: one guards the hall while raiders or the Cult threaten it (two from eight squads), one
   follows the Company a day behind while it is away under a Charter that puts safety first (Care: Protect), one in four
   hunts for the Bestiary while it is unfinished (one in three under the Arm Purse), one in four works the roads under the
   Build and Save Purses (one in six under Arm), a squad with no contract its level can take trains, and the rest take
   contracts. No dice: the same day gives the same orders */
export function stewardOrders(g){
  const S = fixSquads(g), L = S.list.slice().sort((a, b) => a.id - b.id), n = L.length, C = g.charter || {}, purse = C.purse || 'Arm', R = g.realm, Rd = R.raids || {}, last = Rd.last;
  const want = new Map(L.map(q => [q, 'contracts']));
  if (n >= 3){
    const threat = !!((last && !last.won && dayNo(g) - (last.day || 0) < 10) || cultThreat(g) >= 70);      // (a squad at home on guard while raiders come, as signed off for G2; the Steward's call for a scouted raid adds just enough more, sim/raidcall.js, iq-m5-197)
    const free = () => L.filter(q => want.get(q) === 'contracts' && !q.order);
    for (const q of L) if (!candidates(g, q).length) want.set(q, 'train');
    if (threat){ const home = free().sort((a, b) => (!!a.trip - !!b.trip) || squadLv(g, b) - squadLv(g, a)); for (const q of home.slice(0, n >= 8 ? 2 : 1)) want.set(q, 'guard'); }
    if (C.care === 'Protect' && companyMark(g)){ const q = free().sort((a, b) => squadLv(g, b) - squadLv(g, a))[0]; if (q) want.set(q, 'follow'); }
    if (Object.keys(FAMILIES).some(f => !((g.bestiary || {}).done || {})[f])){ const k = Math.floor(n / (purse === 'Arm' ? 3 : 4)); for (const q of free().slice(1, 1 + k)) want.set(q, 'bestiary'); }
    { const k = Math.floor(n / (purse === 'Arm' ? 6 : 4)); for (const q of free().slice(1).reverse().slice(0, k)) want.set(q, 'roads'); }
  }
  for (const q of L){ const w = want.get(q), was = q.steward; q.steward = w; if (!q.order && was !== w && q.leader && g.heroes[q.leader]) hookNow(g, 'order:' + w, {who: [q.leader]});
    if (!q.order && was && was !== w) feed(g, `The Steward sets ${mid(q.name)} to ${ORDERS[w].say}.`); }
}
/* the squad roster as the HUD shows it */
export function squadLine(g, q){
  const A = squadAt(g, q), s = q.trip && (siteById(q.trip.site) || {name: q.trip.dest ? placeName(q.trip.dest) : 'the road', grade: 1});      /* (13 Dec) a trip with no site of its own (the UI audit's frame failure in the muster sheet) */
  if (!A) return injuredCount(g, q) ? `At the hall, waiting for ${and(q.members.filter(n => injured(g, g.heroes[n])).map(n => n.split(' ')[0]))} to mend (the squad sets out together)` : (g.clock || 0) < (q.readyAt || 0) ? 'Resting at the hall' : q.night === 'build' && !q.order && g.project ? 'At the hall, helping with the building' : q.night === 'rest' && !q.order ? 'At the hall, resting and drilling' : 'At the hall, ready';
  if (q.trip.recalled) return 'Turning back for the hall';
  if (q.trip.call != null) return callLine(g, q, A);      // an ally's call (sim/callsquads.js)
  if (q.trip.raid != null){ const nm = (((g.realm.rivals || {}).list || []).find(z => z.id === q.trip.raid) || {}).name || 'a rival guild';      // with the warband on a rival's hall (iq-m5-276)
    return A.mode === 'camp' ? `Camped by the road with the warband` : A.phase === 'out' ? `Riding with the warband on ${poss(nm)} hall` : A.phase === 'delve' ? `With the warband at ${poss(nm)} hall` : `Riding home from ${poss(nm)} hall`; }
  if (q.trip.hunt && q.trip.climb) return A.phase === 'out' ? 'Riding to the Foot of the Unending to climb beside the Company' : A.phase === 'delve' ? (q.trip.climbing ? 'Climbing the Unending beside the Company' : 'At the Foot of the Unending, waiting for the climb') : 'Riding home from the Unending';      // a climb of the guild's (iq-m5-403)
  if (q.trip.hunt && q.trip.bring) return A.phase === 'out' ? `Riding to ${s.name} to go in beside the Company` : A.phase === 'delve' ? ((g.realm.trip || {}).phase === 'delve' ? `In ${s.name} beside the Company` : `At the mouth of ${s.name}, waiting for the Company`) : `Riding home from ${s.name}`;      // asked along (sim/bring.js, 438)
  if (q.trip.hunt) return A.phase === 'out' ? `Riding out to join the hunt at ${placeName(q.trip.dest)}` : A.phase === 'delve' ? `With the Company at the hunt near ${placeName(q.trip.dest)}` : `Riding home from the hunt at ${placeName(q.trip.dest)}`;      // called to a great beast's hunt or a giant (sim/beasts.js, iq-m5-277)
  if (q.trip.sq){ const w = questWhere(g, q.trip, A.phase); if (w) return A.mode === 'camp' ? `${w}; camped by the road for the night` : w; return `Walking home from ${placeName(q.trip.dest)}`; }
  if (A.mode === 'camp') return A.phase === 'out' ? `Camped by the road to ${s.name}` : `Camped by the road home from ${s.name}`;
  if (A.phase === 'out') return `On the road to ${s.name}`;
  if (A.phase === 'delve') return `In ${s.name} (Grade ${roman(s.grade)})`;
  return `Walking home from ${s.name}`;
}
/* where on the map a squad is now (the realm map's pennant, following it, the continuity engine): the hall, the road, or
   where its contract or quest's work is (iq-m5-071) */
export function squadPt(g, q){
  const A = squadAt(g, q); if (!A) return placePt('hall');
  const T = q.trip;
  if (A.phase === 'delve') return placePt(T.dest || T.site);
  if (T.recalled) return along(T.path, (A.f0 || 0)*(1 - A.f)).slice(0, 2);
  if (A.back){ const p = T.pathB || reversePath(T.path); return along(p, Math.max(0, Math.min(1, A.f))).slice(0, 2); }
  return along(T.path, Math.max(0, Math.min(1, A.f))).slice(0, 2);
}
/* what a squad is doing, a word for the card's chip: at the hall, on the road, camped, in a dungeon, on a quest's work */
export function squadState(g, q){ const A = squadAt(g, q); if (!A) return injuredCount(g, q) ? 'mending' : 'hall'; if (A.mode === 'camp') return 'camp'; if (A.phase === 'delve') return q.trip.raid != null ? 'raid' : (q.trip.sq && q.trip.sq.kind !== 'lair') || q.trip.call != null ? 'work' : 'dungeon'; return 'road'; }
const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
const injuredCount = (g, q) => q.members.filter(n => injured(g, g.heroes[n])).length;
export { DAY };
