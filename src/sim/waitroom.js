/* The Party Finder's waiting room (iq-m5-291, M6.3; the M6 design's 8c, the user's note of 13 Nov: "there is a party
   finder feature ya? this should appear there as well. for multi group of parties. like a waiting room", and "the party
   finder also appears for dungeons large and normal right").
   A list of fights for several parties, each showing who has joined (guilds, parties, heroes, their strength), when it
   sets out and the room left:
     - hunts of a great beast: the guild's own (sim/beasts.js huntListing: the Company, the squads it called, allies coming)
       and those a rival guild posts once rivals may hunt it (8b: after about two weeks, or once the guild let it go): join
       with the Company (it travels to the beast's village and fights beside the host's party), a squad or heroes you send
       (they ride there by the roads and fight in it);
     - a giant beyond a cleared dungeon, the guild's own (sim/beasts.js), with the allies and the guilds it enlisted;
     - joint runs for any dungeon, normal or grand: host one (a site the Company can take on; an ally, else a friendly
       guild, comes to work it beside the Company) or join one an ally or friendly guild posts (with the Company, or a hero
       sent on it as a Party Finder run): every party goes in together at the mouth and walks the same floors (since iq-m5-330b, sim/parties.js; before, sim/meet.js
       with the partner's real party on its real trip), the haul shared by heads.
   When a listing sets out, every party travels to the fight by the roads; the haul is shared by heads. The head and the
   prize of a beast killed in a hunt of several guilds go to the guild whose heroes did the most harm, read from the
   fight's ranking (the user's answer 4 of 14 Nov, A); every hero who fought shares the
   gold by heads, and the guild that took part has its deed and its Hall of Fame line.
   State: listings in g.realm.together.room [{n, k: 'hunt' | 'joint', host: rival id | 'us', name, col, beast, site, at,
   sets, grade, lv, heroes (the host's party), ours: {company, squads: [{id, name, names}], sent: [names]}, partner}].
   Every draw on its own seeded stream; a guild that never opens the room plays as before but for the rivals' hunts, which
   now wait a day or so in the room before they set out (settled by the same odds when nobody of the guild's joins). */
import { says, does, earnIn } from './squadnames.js';
import { markOwn } from './sentby.js';      // whose send: the player's own tap, or the Steward's (the owner, 15 Dec)
import { rng, hashSeed } from './rng.js';
import { fameJoint } from './fame.js';      // the Hall of Fame's joint runs (CG1)
import { DAY, HOUR, dayNo, siteById, rankIndex, SITES, unheard, gradeTop, gainXp, xpNeed, perLevel, renownFor, rankUp } from './realm.js';
import { placeById } from './world.js';
import { pathBetween, legHours, placeName, fixCompany, placePt } from './company.js';
import { withNights, reversePath, hourOfClock } from './travel.js';
import { fixTogether, togetherOpen, isAlly, allies, allyParty, allyFighters, allyKit, shareWith, declined, TOG } from './together.js';
import { avgLv, partyOf as tripParty, planHeldTrip, standWord, tripIn, freeFirst } from './rivals.js';
import { beastById, beastName, huntListing, rivalKill, BEAST, fixBeasts, squadsFree, beastShare, workShare } from './beasts.js';
import { KINDS, TIERS } from './beastdata.js';
import { huntScene, fightHunt, huntWon, soon } from './huntfight.js';      // a hunt fought as the Company's is
import { partyOf, charterOf, woundOf } from './placescenes.js';
import { fixSquads, squadLine } from './squads.js';
import { waysTo, setWay, huntTripOf, homeFrom, notFreeWhy, suggestSquads } from './squadway.js';      // squads from wherever they are (iq-m5-332)
import { injured } from './hall.js';
import { fills } from './classes.js';
import { noteBeyond } from './beyond.js';
import { trek } from './rejoin.js';
import { fixLoans, lendable } from './loans.js';
import { startRun, finderWhy } from './finder.js';
import { earn } from './ledger.js';
import { priceScale } from './town.js';
import { whole } from './numfmt.js';
import { noteBoss, huntOdds, huntWant, readOf, ownRead, oddsWord, huntWith, huntHang, huntSquadOptions, huntAddSquad, huntDropSquad } from './hunts.js';      // the boss fights kept to watch again (iq-m5-330); the odds the Steward reads (iq-m5-337a)
import { callsMode, stewardWould, noteSaid } from './callboard.js';
import './towerodd.js';      // the tower's surprise floors, hooked onto the climb (iq-m5-450)
import { WAYS, startClimb, climbWhy, startsFor, floorLevel, climbSummary } from './climb.js';      // climbs of several guilds in the Unending (R10, U6)
import { towerOpen, rivalsClimb, FOOT_ID, UNEND } from './unending.js';
import { LEGENDS, startLegend, legendWhy, legendLevel, legendLacks, fixLegend } from './legend.js';
import { mayShort } from './finder.js';      // the Steward's answer in the waiting room (iq-m5-337a)
const awayLine = (g, q) => { try { return squadLine(g, q); } catch (e) { return 'Away now'; } };      // a squad's whereabouts in words, for the musters (iq-m5-403)

export const ROOM = {
  sets: [24, 40],            // hours a rival's hunt waits in the room before it sets out
  joint: {p: .1, sets: [20, 36], lv: 4, ally: 14, friend: 40},      // an ally's (or a friendly guild's) joint run: a day's chance, hours before it sets out, levels either way (an ally's own a wider band: it comes for the guild), the standing a non-ally needs
  send: 4,                   // heroes sent to a hunt at most
  keep: 8,                   // listings kept at most (the oldest settled first)
  late: 24,                 // hours past a rival hunt's setting-out a late squad may still reach it and catch up at the site (the owner, 14 Dec: "yes add late join")
  xp: .12};                  // of a level for each of ours in a rival's hunt (a little under the guild's own, BEAST.xp)
const ROOM_LATE = ROOM.late;
const R_ = g => g && g.realm;
const rivals = g => ((R_(g).rivals || {}).list || []);
const rivalById = (g, id) => rivals(g).find(z => z.id === id) || null;
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const poss = n => /s$/.test(n) ? n + '\'' : n + '\'s';
const col = q => ((q && q.banner && q.banner.cols) || ['#8a8a8a'])[0];
const siteName = id => (siteById(id) || {name: 'a dungeon'}).name;
const listOf = g => (fixTogether(g) || {room: []}).room;
export const roomOpen = g => togetherOpen(g, 'pact');
const resting = g => { const T = R_(g).trip; return T && T.phase === 'home' && !T.hunt ? (T.place || 'hall') : null; };
const coLv = g => { const C = fixCompany(g).members.filter(n => g.heroes[n]); return C.length ? Math.round(C.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/C.length) : 1; };
const lvOfList = hs => hs.length ? Math.round(hs.reduce((a, h) => a + (h.lv || 1), 0)/hs.length) : 1;

/* ------------------------------------------------------------------ a rival's hunt posted (sim/beasts.js rivalDay) */
/* instead of setting out at once, the rival posts its hunt in the room and sets out a day or so later; the beast is
   brought to bay meanwhile (it waits for the hunters). Returns true when posted */
export function postHunt(g, b, q, r){
  if (!roomOpen(g) || listOf(g).some(L => L.k === 'hunt' && L.beast === b.id)) return false;
  const T = fixTogether(g), t = g.clock || 0, heroes = allyFighters(g, q, 4);
  const L = {n: ++T.n, k: 'hunt', host: q.id, name: q.name, col: col(q), beast: b.id, kind: b.kind, at: b.near, sets: t + r.int(ROOM.sets[0], ROOM.sets[1])*HOUR, grade: TIERS[b.tier].grade, lv: TIERS[b.tier].lv, heroes, ours: {company: false, squads: [], sent: []}, made: t};
  T.room.push(L); b.claim = L.n; trim(g);
  feed(g, `${q.name} post a hunt for ${beastName(b)} in the Party Finder's waiting room: they set out from ${placeName(b.near)} in about ${Math.round((L.sets - t)/HOUR)} hours, and other parties may join.`, {rival: q.id, col: col(q), room: L.n});
  return true; }
function trim(g){ const T = fixTogether(g); while (T.room.length > ROOM.keep){ const L = T.room.slice().sort((a, b) => a.sets - b.sets)[0]; settle(g, L, true); } }

/* ------------------------------------------------------------------ joint runs (14A) */
/* the sites a joint run could be for: what the Company could take now, near its level, never a quest's sealed part */
export function jointSites(g, n){ const lv = coLv(g), top = gradeTop(R_(g).rank || 'F');
  return SITES.filter(s => !s.gone && !unheard(g, s) && !s.quest && s.grade <= top && Math.abs((s.level || 1) - lv) <= ROOM.joint.lv + 2 && !(s.dyn && s.until != null && dayNo(g) >= s.until))
    .sort((a, b) => Math.abs((a.level || 1) - lv) - Math.abs((b.level || 1) - lv) || (a.id < b.id ? -1 : 1)).slice(0, n || 4); }
/* who would come to a joint run the guild hosts: allies first, then a guild Friendly by a good margin, free, near the level */
export function partnerFor(g, site){ const lv = site.level || coLv(g);
  const t = g.clock || 0, free = q => !q.trip || q.trip.end < t + 6*HOUR;      // (home, or home within a few hours)
  const C = rivals(g).filter(q => q.alive && !q.cult && free(q) && (q.heroes || []).length >= 3 && (isAlly(g, q.id) || (q.stand || 0) >= ROOM.joint.friend) && Math.abs(avgLv(q) - lv) <= (isAlly(g, q.id) ? ROOM.joint.ally : ROOM.joint.lv + 4) && rankIndex(q.rank || 'F') + 2 >= site.grade);
  return C.sort((a, b) => (isAlly(g, b.id) - isAlly(g, a.id)) || (b.stand || 0) - (a.stand || 0) || a.id - b.id)[0] || null; }
/* HOST A JOINT RUN: the Company's next stop is the site, and a partner comes. Returns null or why not */
export function hostJoint(g, siteId){
  if (!togetherOpen(g, 'joint')) return 'Joint runs open at rank C.';
  const s = siteById(siteId); if (!s) return 'That dungeon is not known.';
  if (listOf(g).some(L => L.k === 'joint' && L.host === 'us')) return 'The guild is hosting a joint run already.';
  const q = partnerFor(g, s); if (!q) return 'No allied or friendly guild is free to come for that dungeon now.';
  const T = fixTogether(g), t = g.clock || 0, at = resting(g) || 'hall', h = legHours(g, pathBetween(at, s.id, g) || []) || 6;
  const L = {n: ++T.n, k: 'joint', host: 'us', name: '«G»', col: null, site: s.id, at: s.id, sets: t + Math.max(2, h)*HOUR, grade: s.grade, lv: s.level, partner: q.id, pname: q.name, pcol: col(q), heroes: allyParty(g, q, 4), ours: {company: true, squads: [], sent: []}, made: t};
  T.room.push(L); R_(g).next = {place: s.id, set: t, joint: L.n}; trim(g);
  feed(g, `The «G» hosts a joint run at ${s.name}: ${q.name} will work it beside the Company, every party in together at the mouth, the haul shared by heads.`, {rival: q.id, col: col(q), room: L.n, good: true});
  return null; }
/* once a day: an ally (or a friendly guild) posts a joint run of its own, from rank C */
export function roomDay(g){
  climbRoomDay(g);      /* (a great guild's climb of the Unending, R10 U6) */
  if (!togetherOpen(g, 'joint')) return; const T = fixTogether(g); boardDay(g, T); if (T.room.some(L => L.k === 'joint' && L.host !== 'us' && !L.board)) return;      /* (the board's calls, below, never stop an ally's own, iq-m5-337a) */
  const r = rng(hashSeed('jointpost', g.realm.seed, dayNo(g))); if (r() >= ROOM.joint.p) return;
  const sites = jointSites(g, 6); if (!sites.length) return; const s = sites[r.int(0, sites.length - 1)], q = partnerFor(g, s); if (!q) return;
  const t = g.clock || 0, L = {n: ++T.n, k: 'joint', host: q.id, name: q.name, col: col(q), site: s.id, at: s.id, sets: t + r.int(ROOM.joint.sets[0], ROOM.joint.sets[1])*HOUR, grade: s.grade, lv: s.level, heroes: allyParty(g, q, 4), ours: {company: false, squads: [], sent: []}, made: t};
  T.room.push(L); trim(g);
  feed(g, `${q.name} post a joint run at ${s.name} in the Party Finder's waiting room: they set out in about ${Math.round((L.sets - t)/HOUR)} hours and would welcome the «G» beside them.`, {rival: q.id, col: col(q), room: L.n}); }

/* the living board (iq-m5-337a, the user's P3, A): any guild that counts the guild Neutral or better (never a Rival or a
   Nemesis, never the Cult) may post a joint run of its own, a few a week across the realm, on a stream of its own. Kept
   few (BOARD.most) and never pushing a hunt out of the room; nothing on the realm map (the crowd budget holds); unjoined,
   it simply sets out without the guild */
export const BOARD = {p: .4, most: 3, stand: -20, sets: [18, 40], lv: 8};
export const mayPost = q => !!q && q.alive && !q.cult && (q.stand || 0) >= BOARD.stand && (q.heroes || []).length >= 3;
function boardDay(g, T){
  if (T.room.filter(L => L.board).length >= BOARD.most || T.room.length > ROOM.keep - 3) return;
  const r = rng(hashSeed('callboard', g.realm.seed, dayNo(g))); if (r() >= BOARD.p) return;
  const sites = jointSites(g, 8); if (!sites.length) return; const s = sites[r.int(0, sites.length - 1)], t = g.clock || 0;
  const C = rivals(g).filter(q => mayPost(q) && !isAlly(g, q.id) && (!q.trip || q.trip.end < t + 6*HOUR) && Math.abs(avgLv(q) - (s.level || 1)) <= BOARD.lv && !T.room.some(L => L.host === q.id)).sort((a, b) => a.id - b.id);
  if (!C.length) return; const q = C[r.int(0, C.length - 1)];
  const L = {n: 1e6 + (T.bn = (T.bn || 0) + 1), k: 'joint', host: q.id, name: q.name, col: col(q), site: s.id, at: s.id, sets: t + r.int(BOARD.sets[0], BOARD.sets[1])*HOUR, grade: s.grade, lv: s.level, heroes: allyParty(g, q, 4), ours: {company: false, squads: [], sent: []}, made: t, board: true};
  T.room.push(L);      /* (its own numbers, so the room's other listings keep theirs and their dice) */
  feed(g, `${q.name} post a call in the Party Finder's waiting room: a joint run at ${s.name}, setting out in about ${Math.round((L.sets - t)/HOUR)} hours, any guild welcome.`, {rival: q.id, col: col(q), room: L.n, call: true}); }

/* ------------------------------------------------------------------ joining */
/* why the Company cannot join a listing now (null when it can) */
export function companyWhy(g, L){
  const at = resting(g); if (at === 'hall' && (R_(g).raids || {}).live) return 'The hall is under attack: the Company stays to defend it.'; if (!at) return 'The Company is not at rest: it may join once it is.';
  const B = fixBeasts(g); if (B && (B.hunt || B.giant)) return 'The Company has a hunt of its own in hand.';
  if (L.ours.company) return 'The Company is already in it.';
  if (L.k === 'climb' && (R_(g).epics || {}).on) return 'The Company is on a journey of its own.';
  const h = legHours(g, pathBetween(at, L.at, g) || []); if (!(h >= 0)) return 'There is no road there.';
  if ((g.clock || 0) + h*HOUR > L.sets + 12*HOUR) return `The Company could not be there in time (about ${Math.round(h)} hours away).`;
  return null; }
/* JOIN WITH THE COMPANY: for a hunt, the hunt becomes the Company's (the host's party waits at the beast's village and
   fights beside it); for a joint run, the site is the Company's next stop and the host's party works it beside it */
export function joinWithCompany(g, n, by){
  const L = listOf(g).find(z => z.n === n); if (!L) return 'That listing has gone.'; const why = companyWhy(g, L); if (why) return why;
  const q = rivalById(g, L.host); if (!q) return 'That guild is no more.';
  if (L.k === 'hunt'){ const b = beastById(g, L.beast); if (!b || b.gone) return 'The beast is gone.';
    const B = fixBeasts(g); b.hunted = true; b.claim = 0; L.ours.company = true; L.state = 'ours';
    B.hunt = markOwn({id: b.id, squads: false, by: 'you', at: g.clock || 0, host: q.id, hostName: q.name, room: L.n, allies: [{id: q.id, name: q.name, heroes: L.heroes.slice()}], start0: L.sets});      /* (own: 1 only by the player's own tap, never the Steward's call, sim/sentby.js) */
    if (by !== 'steward') R_(g).next = {place: b.near, set: g.clock || 0};      /* (your yes replaces an earlier pick, as SEND THE COMPANY does: 461) */
    listOf(g).splice(listOf(g).indexOf(L), 1);
    feed(g, `The Company joins ${poss(q.name)} hunt for ${beastName(b)}; it makes for ${placeName(b.near)} once it has rested.`, {rival: q.id, col: col(q), good: true}); return null; }
  if (L.k === 'climb' && partiesIn(L) >= CLIMB_ROOM.most) return 'A climb holds three parties at most.';
  if (L.k === 'climb'){ L.ours.company = true; R_(g).next = {place: FOOT_ID, set: g.clock || 0, climb: L.n}; feed(g, `The Company will climb ${WAYS[L.way].name} beside ${q.name}: it makes for the Foot of the Unending once it has rested.`, {rival: q.id, col: col(q), good: true}); return null; }
  L.ours.company = true; R_(g).next = {place: L.site, set: g.clock || 0, joint: L.n};
  feed(g, `The Company will work ${siteName(L.site)} beside ${q.name}: it makes for it once it has rested.`, {rival: q.id, col: col(q), good: true}); return null; }
/* JOIN WHEN FREE (the user, 28 Nov: "set these as upcoming instead of having to catch them at rest"): while the Company is
   busy (on a contract, on the road), a listing is marked to join; the first hour it is at rest it joins as JOIN WITH THE
   COMPANY would, or the mark lapses with a line saying why (too far by then, the listing gone, a raid at home) */
export const pledgeWhy = (g, L) => { const why = companyWhy(g, L); return why && !resting(g) && /not at rest/.test(why) ? null : why || 'The Company may join it now.'; };
export function pledgeCompany(g, n, on = true){ const L = listOf(g).find(z => z.n === n); if (!L) return 'That listing has gone.';
  if (!on){ L.ours.pledge = 0; return null; } const why = pledgeWhy(g, L); if (why) return why;
  for (const z of listOf(g)) z.ours.pledge = 0; L.ours.pledge = g.clock || 0;
  feed(g, `The Company will join ${poss(L.name)} ${kindWord(L)} once it is at rest, if it can still be there in time.`, {room: L.n}); return null; }
function pledgeHour(g, T){ const L = T.room.find(z => z.ours && z.ours.pledge && !z.ours.company); if (!L || !resting(g)) return;
  L.ours.pledge = 0; const why = joinWithCompany(g, L.n);
  if (why) feed(g, `The Company could not join ${poss(L.name)} ${kindWord(L)} after all: ${why.replace(/\.$/, '').replace(/^./, c => c.toLowerCase())}.`, {room: L.n}); }
/* SEND A SQUAD (hunts): a squad at home with three fit rides out to be there when it sets out */
/* (from wherever they are, iq-m5-332: at home, on the road, or out of a dungeon once its contract is done; each with its way) */
export function squadsFor(g, L){ if (L.k !== 'hunt' && L.k !== 'climb') return []; return waysTo(g, L.at, {by: L.sets + (L.k === 'hunt' ? ROOM.late*HOUR : 0)}).sort((a, b) => a.q.id - b.q.id); }
/* when a hunt of several guilds is fought: at its setting-out, or once the last late squad has caught up (late join) */
export const fightAt = L => Math.max(L.sets, L.fight || 0);
/* every squad against a listing, for its ADD SQUAD list (the owner, 14 Dec: "how do i add squads to the hunt? ... has a
   dead end"): {id, name, n, lv, heal, ok, hours, way} for one that can be there before it sets out, else {why} in plain
   words; joined: already in it (LEAVE takes it out). Nothing hidden: a squad that cannot go says why */
const ownHunt = (g, n) => { const H = R_(g) && R_(g).beasts && R_(g).beasts.hunt; return H && n === 'h' + H.id ? H : null; };      /* (a hunt of ours, its listing 'h' and the beast's id: sim/hunts.js keeps its squads and guests) */
export function squadOptions(g, n){ if (ownHunt(g, n)) return huntSquadOptions(g);
  const L = listOf(g).find(z => z.n === n); if (!L) return [];
  const t = g.clock || 0, ok = new Map(squadsFor(g, L).map(e => [e.q.id, e])), inIt = new Set(L.ours.squads.map(s => s.id)), room = BEAST.most - L.heroes.length - roomUsed(L), at = placeName(L.at);
  const out = fixSquads(g).list.map(q => { const hs = q.members.map(m => g.heroes[m]).filter(Boolean), fit = hs.filter(h => !injured(g, h)).length;
    const o = {id: q.id, name: q.name, n: hs.length, lv: Math.round(hs.reduce((a, h) => a + (h.lv || 1), 0)/Math.max(1, hs.length)), heal: hs.some(h => fills(h.cls, 'healer'))};
    if (inIt.has(q.id)) return Object.assign(o, {joined: true, why: 'In it: riding there or waiting with the others.'});
    if (L.k === 'joint') return Object.assign(o, {why: 'Squads don\'t go on joint runs; SEND HEROES sends one of yours instead.'});
    if (L.go) return Object.assign(o, {why: 'Too late: every party is already setting out.'});
    if (L.k === 'climb' && partiesIn(L) >= CLIMB_ROOM.most) return Object.assign(o, {why: 'A climb holds three parties at most, and it has three.'});
    if (room < 3) return Object.assign(o, {why: 'No room: the hunt is full.'});
    const e = ok.get(q.id); if (e) return Object.assign(o, {ok: true, n: Math.min(e.fit.length, room), hours: Math.max(1, Math.round((e.arrive - t)/HOUR)), way: e.word}, e.arrive > L.sets ? {late: true} : {});
    return Object.assign(o, {why: notFreeWhy(g, q, at, L.k === 'hunt' ? `before the hunt sets out or within ${ROOM_LATE} hours of it` : 'before it sets out')}); });
  const pick = new Set(suggestSquads(out, room)); for (const o of out) if (pick.has(o.id)) o.pick = true;      /* (the suggested lineup: marked, never sent unasked) */
  return out; }
/* the one line under a listing that says why no squad can be added, when none can (never a listing with no word on it,
   the owner, 14 Dec); L as roomView gives it, SO its squadOptions. null when a squad can be added or is in it */
export function squadWord(L, SO){
  if (L.ours && L.k === 'giant') return 'Squads go with a giant hunt when you send it from the lair\'s card; once it rides, its parties are set.';
  if (L.k === 'joint') return null;
  if (!SO.length) return 'You have no squads yet: a squad forms from three free heroes on the Squads job.';
  if (SO.some(o => o.ok || o.joined)) return null;
  const why = new Set(SO.map(o => o.why)); return why.size === 1 ? `No squad can join. ${SO[0].why}` : 'No squad can join now; SQUADS shows why for each.'; }
/* one squad out of a listing it joined: it makes for home (LEAVE on its row, the owner, 14 Dec) */
export function squadLeave(g, n, qid){ if (ownHunt(g, n)) return huntDropSquad(g, qid);
  const L = listOf(g).find(z => z.n === n); if (!L) return 'That listing has gone.'; const s = L.ours.squads.find(z => z.id === qid); if (!s) return 'That squad is not in it.';
  if (L.go) return 'Too late: every party is already setting out.';
  const keep = L.ours.squads; L.ours.squads = [s]; endOurs(g, L); L.ours.squads = keep.filter(z => z !== s);
  if (L.k === 'hunt' && !L.ours.squads.length && !L.ours.sent.length && !L.ours.company) huntHang(rivalById(g, L.host));      /* (the last of ours out of their hunt: they remember it) */
  if (L.fight && !L.ours.squads.some(z => z.late)) L.fight = 0;
  feed(g, `${says(s.name, 'leaves')} ${poss(L.name)} ${kindWord(L)} and ${does(s.name, 'makes')} for home.`, {squad: qid}); return null; }
export function sendSquad(g, n, qid){ if (ownHunt(g, n)) return huntAddSquad(g, qid);
  const L = listOf(g).find(z => z.n === n); if (!L || (L.k !== 'hunt' && L.k !== 'climb')) return 'That listing has gone.';
  const room = BEAST.most - L.heroes.length - roomUsed(L); if (room < 3) return 'The hunt is full.';
  if (L.k === 'climb' && partiesIn(L) >= CLIMB_ROOM.most) return 'A climb holds three parties at most.';
  const e = squadsFor(g, L).find(x => x.q.id === qid); if (!e) return 'That squad could not be there in time.';
  const late = e.arrive > L.sets; if (late) L.fight = Math.max(L.fight || 0, e.arrive);      /* (late join: the host's party tracks the beast and the fight waits for them, a day at most) */
  const t0 = g.clock || 0, party = e.fit.slice(0, room), T = setWay(g, e, L.at, party, hashSeed('roomsquad', e.q.id, t0 | 0) >>> 0, fightAt(L) + 4*HOUR, {room: L.n, climb: L.k === 'climb' ? L.way : undefined});
  L.ours.squads.push(markOwn(Object.assign({id: e.q.id, name: e.q.name, names: party.slice(), way: e.word, arrive: T.arrive}, late ? {late: true} : {})));
  feed(g, late ? `${says(e.q.name, 'rides')} ${e.word} for ${placeName(L.at)}, late for ${poss(L.name)} ${kindWord(L)}: they catch up at the site in about ${Math.max(1, Math.round((T.arrive - t0)/HOUR))} hours.` : `${says(e.q.name, 'rides')} ${e.word} to join ${poss(L.name)} ${kindWord(L)} at ${placeName(L.at)}.`, {squad: e.q.id}); return null; }
const roomUsed = L => L.ours.squads.reduce((a, s) => a + s.names.length, 0) + L.ours.sent.length;
/* who may be sent: free heroes at the hall (as a lent hero: not of the Company, no guard post, no squad on a trip) */
export function sendable(g, L){ if (L.k === 'joint') return lendable(g, true).filter(n => !finderWhy(g, n, true)).slice(0, 6);
  return lendable(g).filter(n => { const {h} = trek(g, 'hall', L.at); return (g.clock || 0) + h*HOUR <= L.sets; }).slice(0, 8); }
/* SEND HEROES: to a hunt they ride to the beast's village (a loan of kind 'together'); to a joint run one hero goes with
   the host's party as a Party Finder run (sim/finder.js startRun) */
export function sendHeroes(g, n, names){
  const L = listOf(g).find(z => z.n === n); if (!L) return 'That listing has gone.'; const q = rivalById(g, L.host); if (!q) return 'That guild is no more.';
  const ok = sendable(g, L), go = (names || []).filter(x => ok.includes(x)); if (!go.length) return 'Nobody free can be there in time.';
  if (L.k === 'joint'){ if (L.ours.sent.length) return 'One of ours is going already.'; const run = startRun(g, go[0], q, L.site, {by: 'room'}); if (!run) return `${go[0]} could not reach them in time.`;
    L.ours.sent.push(go[0]); L.state = 'gone'; return null; }
  if (L.k === 'climb' && !L.ours.sent.length && partiesIn(L) >= CLIMB_ROOM.most) return 'A climb holds three parties at most.';
  const room = Math.min(ROOM.send - L.ours.sent.length, BEAST.most - L.heroes.length - roomUsed(L)); if (room <= 0) return 'The hunt is full.';
  const Lo = fixLoans(g);
  for (const nm of go.slice(0, room)){ const {path, h} = trek(g, 'hall', L.at), id = (g.realm.loanN = (g.realm.loanN || 0) + 1);
    Lo.push(markOwn({id, name: nm, kind: 'together', room: L.n, climb: L.k === 'climb' ? 1 : 0, from: q.id, guild: q.name, col: col(q), site: L.at, phase: 'out', start: g.clock || 0, end: (g.clock || 0) + h*HOUR, path, seed: hashSeed('roomhero', id, g.realm.seed | 0) >>> 0}));
    L.ours.sent.push(nm); }
  feed(g, `${go.slice(0, room).join(', ')} set${go.length > 1 ? '' : 's'} out to join ${poss(L.name)} ${kindWord(L)} at ${placeName(L.at)}.`, {rival: q.id, col: col(q)}); return null; }
/* a hero sent to a hunt: out, waiting at the village, the fight, home (sim/loans.js loansHour hands kind 'together' here) */
export function roomLoanHour(g, Lo){
  const t = g.clock || 0, L = listOf(g).find(z => z.n === Lo.room);
  if (Lo.phase === 'out' && t >= Lo.end){ Lo.phase = 'wait'; Lo.path = null; Lo.start = t; feed(g, `${Lo.name} reaches ${placeName(Lo.site)} and waits with ${Lo.guild} for the ${Lo.climb ? 'climb' : 'hunt'}.`, {col: Lo.col}); }
  if (Lo.phase === 'wait' && !L){ goHome(g, Lo); }
  if (Lo.phase === 'back' && t >= Lo.end){ const all = fixLoans(g); all.splice(all.indexOf(Lo), 1); feed(g, `${Lo.name} is home from ${poss(Lo.guild)} ${Lo.climb ? 'climb' : 'hunt'}.`, {col: Lo.col, good: true}); } }
function goHome(g, Lo){ const {path, h} = trek(g, Lo.site, 'hall'); Object.assign(Lo, {phase: 'back', start: g.clock || 0, end: (g.clock || 0) + h*HOUR, path}); }
export const roomLoanLine = (g, Lo) => { const hrs = Math.max(1, Math.round((Lo.end - (g.clock || 0))/HOUR));
  const w = Lo.climb ? 'climb' : 'hunt'; return Lo.phase === 'out' ? `On the way to ${placeName(Lo.site)} to ${w} beside ${Lo.guild} (${hrs} h)` : Lo.phase === 'wait' ? `At ${placeName(Lo.site)} with ${Lo.guild}, waiting for the ${w}` : `On the way home from ${poss(Lo.guild)} ${w} (${hrs} h)`; };

/* ------------------------------------------------------------------ the Steward's call (iq-m5-337a, the user's P2) */
/* what the Steward would say to a listing of another guild's: {yes, why, hours, odds} (pure). The same rules as a call
   (sim/callboard.js stewardWould): never over your pick, a quest you pursue, the hall's defence or the wounded, and only
   as far as the temperament goes; a hunt by its odds beside the host's party, a joint run by the Company's level */
export function roomStewardWould(g, L){
  if (L.host === 'us' || L.ours.company || L.k === 'climb') return null; const why = companyWhy(g, L);      /* (the Company climbs only by your yes, U4 A) */ if (why) return {yes: false, why: why.replace(/\.$/, '').replace(/^./, c => c.toLowerCase())};
  const at = resting(g), h = at ? legHours(g, pathBetween(at, L.at, g) || []) : 99, o = {k: L.k, hours: h, room: true, lv: L.lv, coLv: coLv(g)};
  if (L.k === 'hunt'){ const b = beastById(g, L.beast); if (!b) return {yes: false, why: 'the beast is gone'};
    const co = fixCompany(g).members.filter(n => g.heroes[n]); o.odds = huntOdds([ownRead(g, co), readOf(L.heroes)], huntWant(b)); o.oddsWord = oddsWord(o.odds); }
  return Object.assign(stewardWould(g, o), {hours: Math.round(h), odds: o.odds}); }
/* once an hour (sim/camps.js, after roomHour): under THE STEWARD'S CALL he joins the first listing he would, and keeps a
   no once a listing with its reason; deterministic, no dice */
export function stewardRoomHour(g){ if (callsMode(g) !== 'steward') return null; const T = R_(g).together; if (!T || !T.room.length) return null;
  for (const L of T.room.slice().sort((a, b) => a.sets - b.sets || a.n - b.n)){ const S = roomStewardWould(g, L); if (!S) continue;
    if (S.yes){ const why = joinWithCompany(g, L.n, 'steward'); const said = noteSaid(g, T, {n: L.n, k: L.k, name: L.name, yes: !why, why: why ? why.replace(/\.$/, '').toLowerCase() : S.why, day: dayNo(g), at: g.clock || 0, room: true});
      feed(g, `The Steward answers for you: the Company ${said.yes ? 'joins' : 'cannot join'} ${poss(L.name)} ${kindWord(L)}, as ${said.why}.`, {rival: L.host, col: L.col, room: L.n, call: true, good: said.yes}); return said; }
    if (!L.saidNo){ L.saidNo = true; noteSaid(g, T, {n: L.n, k: L.k, name: L.name, yes: false, why: S.why, day: dayNo(g), at: g.clock || 0, room: true}); } }
  return null; }

/* ------------------------------------------------------------------ setting out (once an hour) */
/* Osric and the legendary dungeons: he never sets out for one, nor ever picks it as a contract. Once a month at most, with
   its doors open and the Company and one more party fit for it, he says so and who he would take. Nothing under EPIC JOURNEYS: NEVER SUGGEST */
export const LEGEND_WORD = {every: 28};
export function legendWord(g){ if ((g.charter || {}).epics === 'never' || !resting(g)) return; const day = dayNo(g); let at = null;
  for (const id of Object.keys(LEGENDS)){ const D = LEGENDS[id]; if (!D.open || legendWhy(g, id)) continue; const St = fixLegend(g).sites[id] || {}; if (St.word != null && day - St.word < LEGEND_WORD.every) continue;
    const C = fixCompany(g).members.map(n => g.heroes[n]).filter(h => h && !injured(g, h)); if (!C.length || lacks(g, id, C, Math.round(C.reduce((a, h) => a + (h.lv || 1), 0)/C.length))) continue; const W = climbChoices(g, id, 1), S = W.choices.filter(c => W.suggest.includes(c.key)); if (!S.length) continue;
    St.word = day; fixLegend(g).sites[id] = St; feed(g, `Osric thinks ${D.name.replace(/^The /, 'the ')} is worth going down into: the Company is fit for it, and ${S.map(c => c.name).join(' or ')} could go beside it. Who goes is yours to choose.`, {good: true}); at = id; break; }
  return at; }
export function roomHour(g){ legendWord(g); climbSquadsHome(g); const T = R_(g).together; if (!T) return; const t = g.clock || 0; pledgeHour(g, T);
  for (const L of T.room.slice()) if (L.k === 'climb' && (L.host === 'us' || L.ours.company) && (t >= L.sets || L.go) && climbGo(g, L)) continue;
  for (const L of T.room.slice()) if (t >= fightAt(L) && L.state !== 'ours' && !((L.host === 'us' || L.ours.company) && L.k === 'climb' && t < L.sets + 2*DAY) && !(L.host === 'us' && L.k === 'joint' && R_(g).next && R_(g).next.joint === L.n && t < L.sets + 2*DAY)) settle(g, L, false); }      /* (a joint run the guild hosts waits while the Company is bound for it, two days at most, iq-m5-330b) */
/* the fight a posted hunt comes to when nobody of ours joins it: the host's four in their guild's kit, by their own lights */
export const soloHunt = (g, L, b) => { const K = KINDS[b.kind], at = fightAt(L);
  return huntScene(g, b, {seed: hashSeed('solohunt', g.realm.seed, b.id, L.n) >>> 0, id: 'beyond_beasthunt', at, party: L.heroes, vars: {rival: L.name}, title: 'ANOTHER GUILD\'S HUNT', sub: `${L.name} hunt ${K.name}`}); };
soon(g => ((g.realm.together || {}).room || []).filter(L => L.k === 'hunt' && L.host !== 'us' && !L.ours.company && !L.ours.squads.length && !L.ours.sent.length)
  .map(L => ({L, b: beastById(g, L.beast)})).filter(x => x.b && !x.b.gone).map(x => ({at: fightAt(x.L), o: soloHunt(g, x.L, x.b)})));
function settle(g, L, early){
  if (L.ours && L.ours.pledge && !L.ours.company) feed(g, `${L.name} set out before the Company was free, so it could not join their ${kindWord(L)}.`, {room: L.n});
  const T = fixTogether(g), i = T.room.indexOf(L); if (i >= 0) T.room.splice(i, 1); const q = rivalById(g, L.host);
  if (L.k === 'climb') return climbSettle(g, L);
  if (L.k === 'joint'){ if (L.host === 'us') return;
    if (!L.ours.company && !L.ours.sent.length && q && isAlly(g, q.id) && !early) declined(g, q.id, `Their joint run at ${siteName(L.site)} went without the «G».`, true, TOG.warm.room);
    return; }
  const b = beastById(g, L.beast); if (!b || b.gone){ return; } b.claim = 0;
  if (!q || !q.alive) return;
  const r = rng(hashSeed('roomhunt', g.realm.seed, L.n, L.beast)), day = dayNo(g);
  const there = s => { const T = huntTripOf(fixSquads(g).list.find(z => z.id === s.id)); return !T || T.arrive <= (g.clock || 0) + HOUR; };      /* (a squad still on the road when it is fought goes home) */
  const ours = L.ours.squads.filter(there).flatMap(s => s.names).concat(fixLoans(g).filter(Lo => Lo.kind === 'together' && Lo.room === L.n && Lo.phase === 'wait').map(Lo => Lo.name)).filter(n => g.heroes[n] && !injured(g, g.heroes[n]));
  if (!ours.length || early){ const o = soloHunt(g, L, b), res = fightHunt(o); rivalKill(g, b, q, huntWon(res), day, r, {fought: {o, time: res.time}}); endOurs(g, L); return; }      /* (its own four fight it, sim/huntfight.js) */
  // a hunt of several parties, played: the host's party and ours on the beast's battlefield
  const K = KINDS[b.kind], seed = hashSeed('roomhuntscene', g.realm.seed, b.id, L.n) >>> 0, P = placeById(b.near);
  const o = huntScene(g, b, {seed, at: g.clock || 0, party: partyOf(g, ours).concat(L.heroes.map(h => Object.assign({}, h, {ally: q.id}))).slice(0, BEAST.most), lead: ours[0], parties: 1 + L.ours.squads.length + (L.ours.sent.length ? 1 : 0), charter: charterOf(g),
    title: 'A HUNT OF SEVERAL GUILDS', sub: `${L.name} and the «G» hunt ${K.name}`, log: `${poss(L.name)} hunt for ${beastName(b)}.`});
  const res = fightHunt(o), won = huntWon(res);
  const own = L.ours.squads.some(s => s.own) || fixLoans(g).some(Lo => Lo.kind === 'together' && Lo.room === L.n && Lo.own);      /* (any of ours sent by the player himself: his own, sim/sentby.js) */
  noteBeyond(g, Object.assign({kind: 'roomhunt', seed, beast: b.kind, rival: L.name, party: o.party.map(p => ({name: p.name, cls: p.cls, lv: p.lv})), o, time: res.time, lv: TIERS[b.tier].lv, grade: TIERS[b.tier].grade, won, land: o.land, where: P ? P.name : 'the wilds', sub: o.sub,
    line: won ? `${L.name} and the «G» brought down ${K.name}.` : `${L.name} and the «G» went after ${K.name} and were driven off.`}, own ? {own: 1} : {}));
  noteBoss(g, {k: 'beast', o, won, names: ours, beast: b.kind, tier: b.tier, host: L.name});      /* (kept to watch again, iq-m5-330) */
  for (const n of ours){ const h = g.heroes[n]; const w = woundOf(res, n); if (w) h.injuredUntil = Math.max(h.injuredUntil || 0, (g.clock || 0) + w*HOUR); if (won) gainXp(h, n, ROOM.xp*xpNeed(h.lv || 1)/perLevel(h.lv || 1), g); }
  const heads = workShare(g, res, ours.length/Math.max(1, ours.length + L.heroes.length));      /* (the haul by the share of the work done, harm and healing, the same rule for every guild: the owner, 14 Dec) */
  huntWith(q); if (won) earnIn(g, ours, 'beast', K.name);
  if (won){ const dealt = ((res.bt.rank || {}).dealt || []), mine = dealt.filter(([n]) => g.heroes[n]).reduce((a, x) => a + x[1], 0), theirs = dealt.filter(([n]) => !g.heroes[n]).reduce((a, x) => a + x[1], 0);
    const gold = Math.round(BEAST.gold*TIERS[b.tier].grade*priceScale(g)*heads); earn(g, gold, 'quests');
    if (mine > theirs) beastShare(g, b, ours, heads, res, q);
    else { rivalKill(g, b, q, true, day, r, {helped: true}); feed(g, `${q.name} take the head of ${K.name}, their heroes having done the most harm; the «G»'s share of the gold is ${whole(gold)}.`, {rival: q.id, col: col(q)}); }
    shareWith(g, q.id, `Hunted ${K.name} beside the «G».`, {d: 4, record: {kind: 'hunt', beast: K.name, won: true, head: mine > theirs ? 'us' : q.name}}); }
  else { b.remember = (b.remember || 0) + 1; feed(g, `${q.name} and the «G» went after ${beastName(b)} near ${P ? P.name : 'its haunt'} and were driven off, carrying their wounded.`, {rival: q.id, col: col(q), bad: true}); shareWith(g, q.id, `Hunted ${K.name} beside the «G»; it drove them off.`, {d: 2}); }
  endOurs(g, L); }
/* the squads and heroes sent go home */
function endOurs(g, L){ const t = g.clock || 0;
  for (const s of L.ours.squads){ const Q = fixSquads(g).list.find(z => z.id === s.id); if (!Q) continue;
    if (Q.huntNext && Q.huntNext.room === L.n && !(Q.trip && Q.trip.hunt)){ Q.huntNext = null; continue; }      /* (still in its dungeon: it goes home from there as it would have, iq-m5-332) */
    const T = huntTripOf(Q); if (T && T.room === L.n) homeFrom(g, Q, Math.min(T.done, t + 2*HOUR)); }
  for (const Lo of fixLoans(g)) if (Lo.kind === 'together' && Lo.room === L.n && (Lo.phase === 'wait' || Lo.phase === 'out')) goHome(g, Lo); }

/* ------------------------------------------------------------------ the joint run on its way (sim/trip.js, sim/meet.js) */
/* the Company sets out for a contract at a site: the joint listing it is making for, its partner's party planned to be
   inside when it arrives (its real trip held at the mouth, sim/rivals.js planHeldTrip) */
export function jointDepart(g, siteId, arrive){
  const T = R_(g).together; if (!T) return null; const L = T.room.find(z => z.k === 'joint' && z.site === siteId && (z.host === 'us' || z.ours.company)); if (!L) return null;
  const q = rivalById(g, L.host === 'us' ? L.partner : L.host); T.room.splice(T.room.indexOf(L), 1); if (!q || !q.alive) return null;
  for (const id of (L.guests || []).map(x => x.id)){ const z = rivalById(g, id); if (!z || !z.alive || z === q) continue; if (z.trip && z.trip.end <= (g.clock || 0)) z.trip = null; else if (z.trip && z.trip.site !== siteId) freeFirst(z, g.clock || 0);      /* the guests invited from the lobby come too, each by its own road to the mouth (iq-m5-330b) */
    if (!z.trip){ const Tz = planHeldTrip(g, z, siteId, arrive, L.n); if (Tz){ Tz.joint = L.n; Tz.hold = Math.max(Tz.hold, 1); } } else if (z.trip.site === siteId) z.trip.joint = L.n; }
  if (q.trip && q.trip.end <= (g.clock || 0)) q.trip = null; else if (q.trip && q.trip.site !== siteId) freeFirst(q, g.clock || 0);      // (home already: its trip is over, sim/rivals.js finishes it next hour)
  if (q.trip){ if (q.trip.site === siteId) { q.trip.joint = L.n; return {q, L}; } feed(g, `${q.name} are out on a trip of their own and cannot work ${siteName(siteId)} with the Company after all.`, {rival: q.id, col: col(q)}); return null; }
  const Tr = planHeldTrip(g, q, siteId, arrive, L.n); if (!Tr) return null; Tr.joint = L.n; Tr.hold = Math.max(Tr.hold, 1);
  return {q, L}; }
/* a party here for a joint run with the Company */
export const jointHere = (g, siteId) => rivals(g).find(q => q.alive && q.trip && q.trip.joint && q.trip.site === siteId) || null;
/* the joint run's partner as it goes in with the Company (iq-m5-330b, the user: "every party on the same floors, played
   live together"): its party of four beside the Company as real heroes of the run (sim/parties.js), from the first door */
export function jointAllies(g, siteId){ const Q = rivals(g).filter(q => q.alive && q.trip && q.trip.joint && q.trip.rc == null && q.trip.site === siteId).sort((a, b) => a.id - b.id).slice(0, LOBBY.guests + 1); if (!Q.length) return null;
  return Q.map(q => ({id: q.id, name: q.name, cols: (q.banner || {}).cols || null, joint: true, heroes: allyFighters(g, Object.assign({}, q, {heroes: tripParty(q, q.trip), trip: null, out: null}), 4).map(h => ({name: h.name, cls: h.cls, lv: h.lv || 1, gear: h.gear}))})); }


/* ------------------------------------------------------------------ climbs of several guilds (R10, U6; docs/designs/finale-design.html
   "Guilds together", U8 A): a climb of the Unending posted in the waiting room, hosted by the guild or by a great guild;
   three parties at most (the host, its guests, ours); any guild but a Nemesis; the haul by heads, a Rival or raiding
   guild perhaps shorting it (said before joining); the record shared by every guild in it, named together. A great
   guild posts its own from two weeks after the tower rose; unjoined, it climbs by the summary model (sim/climb.js
   climbSummary) on its real trip to the Ashgate */
export const CLIMB_ROOM = {p: .2, sets: [18, 36], lv: 14, most: 3, party: 6};
export const kindWord = L => L.k === 'hunt' ? 'hunt' : L.k === 'climb' ? 'climb' : 'joint run';
const listName = L => L.k === 'climb' ? LEGENDS[L.way] ? LEGENDS[L.way].name : `${WAYS[L.way].name} from floor ${L.from}` : siteName(L.site);
/* the parties in a climb listing: the host, its guests, the Company, each squad, the heroes sent */
export const partiesIn = L => 1 + (L.partner ? 1 : 0) + (L.guests || []).length + ((L.host !== 'us' && L.ours.company) ? 1 : 0) + L.ours.squads.length + (L.ours.sent.length ? 1 : 0);
const climbFree = (g, q, t) => q && q.alive && !q.cult && standWord(q.stand || 0) !== 'Nemesis' && (q.heroes || []).length >= 3 && (!q.trip || q.trip.end < t + 6*HOUR);
/* guilds that would climb from floor `from`: free, any but a Nemesis, near the floor's level; allies first, then by standing */
/* what a climb listing is of: a way of the Unending, or a legendary dungeon (sim/legend.js), which takes two parties at the
   least and gathers where its road begins */
const trailOf = way => { const D = LEGENDS[way]; return D ? {legend: true, name: D.name, at: D.from, here: placeName(D.from), least: 1, room: 'legendary dungeon'} : {name: WAYS[way].name, at: FOOT_ID, here: 'the Foot', least: 0, room: 'climb'}; };
const trailLv = (g, way, from) => LEGENDS[way] ? legendLevel(g, way) : floorLevel(from);
export function climbPartners(g, from, not){ const t = g.clock || 0, lv = floorLevel(from), skip = new Set(not || []);
  return rivals(g).filter(q => !skip.has(q.id) && climbFree(g, q, t) && avgLv(q) >= lv - CLIMB_ROOM.lv)
    .sort((a, b) => (isAlly(g, b.id) - isAlly(g, a.id)) || (b.stand || 0) - (a.stand || 0) || a.id - b.id); }
/* WHO CLIMBS (iq-m5-403, the user: "for the unending and the ashfall war, we can team up with other guilds or my own
   squads right? please ensure the UI is intuitive and makes sense and doesnt limit us", and "there can be suggested for
   these, but always allow me to choose"): every party that could climb beside the Company from floor `from`, the guild's
   own squads and the other guilds, each with what it is and, when it cannot come, why in plain words; the Steward's
   suggestion (two at most, each with its reason) is only that: any free party may be picked, or none. Keys: 'sq<id>' a
   squad of ours, 'g<id>' a guild. A squad of ours climbs as a party of the guild's own (real heroes, their own gear, the
   climb's XP and titles theirs, sim/climb.js after); a guild's party shares the record and the haul by heads. */
export function climbChoices(g, way, from){
  const t = g.clock || 0, lv = trailLv(g, way, from), TR = trailOf(way), out = [], W = new Map(), held = new Set();
  try { for (const e of waysTo(g, TR.at, {})) W.set(e.q.id, e); } catch (e) {}
  for (const L of listOf(g)) for (const s of L.ours.squads) held.add(s.id);
  const lvOf = names => { const hs = names.map(n => g.heroes[n]).filter(Boolean); return hs.length ? Math.round(hs.reduce((a, h) => a + (h.lv || 1), 0)/hs.length) : 0; };
  for (const q of fixSquads(g).list){ const e = W.get(q.id), names = e ? e.fit.slice(0, CLIMB_ROOM.party) : [], slv = lvOf(names.length ? names : q.members || []);
    const unfit = (q.members || []).filter(n => g.heroes[n] && injured(g, g.heroes[n])).length;
    const why = held.has(q.id) ? 'Already riding to a listing in the waiting room.' : huntTripOf(q) || !e ? (q.trip || (g.clock || 0) < (q.readyAt || 0) || q.resting ? `${awayLine(g, q)}: it can ${TR.legend ? 'go' : 'climb'} once it is home and rested.` : unfit ? `Only ${Math.max(0, (q.members || []).length - unfit)} of its heroes are fit to fight; a party needs three.` : `It has no road to ${TR.here} from where it is.`)
      : TR.legend ? lacks(g, way, names.map(n => g.heroes[n]), slv) : slv < lv - CLIMB_ROOM.lv ? `Level ${slv}: the floors from ${from} are level ${lv}, too far above it.` : null;
    out.push({key: 'sq' + q.id, k: 'squad', id: q.id, name: q.name, own: true, lv: slv, names, cls: names.map(n => (g.heroes[n] || {}).cls), n: names.length, arrive: e ? e.arrive : null, hours: e ? Math.max(0, Math.round((e.arrive - t)/HOUR)) : null, way: e ? e.word : null, why,
      line: why ? null : `Your squad: ${names.length} heroes, level ${slv}, at ${TR.here} ${e.arrive <= t + HOUR ? 'now' : `in about ${Math.max(1, Math.round((e.arrive - t)/HOUR))} hours`}. ${TR.legend ? 'What they find is the guild\'s, the Company served first.' : 'Its heroes earn the climb\'s XP and titles.'}`}); }
  for (const q of rivals(g)){ if (!q.alive || q.cult) continue; const a = isAlly(g, q.id), glv = Math.round(avgLv(q)), sw = standWord(q.stand || 0);
    const why = sw === 'Nemesis' ? `A Nemesis of the guild: they will not ${TR.legend ? 'go down' : 'climb'} beside it.` : (q.heroes || []).length < 3 ? 'Too few heroes left to send a party.' : q.trip && q.trip.end >= t + 6*HOUR ? `Away on a trip of their own for about ${Math.max(1, Math.round((q.trip.end - t)/HOUR))} more hours.` : TR.legend ? (!a && (q.stand || 0) < ROOM.joint.friend ? 'They do not know the «G» well enough to go down there beside it.' : lacks(g, way, allyFighters(g, q, 4), glv)) : glv < lv - CLIMB_ROOM.lv ? `Level ${glv}: the floors from ${from} are level ${lv}, too far above them.` : null;
    out.push({key: 'g' + q.id, k: 'guild', id: q.id, name: q.name, ally: a, stand: sw, lv: glv, n: Math.min(4, (q.heroes || []).length), col: col(q), short: mayShort(q), why,
      line: why ? null : `${a ? 'A sworn ally' : sw}, level ${glv}: ${TR.legend ? 'the finds go turn about between you' : 'the record is shared with them'}${a ? ' and the pact warms' : ''}, ${TR.legend ? 'the gold' : 'the haul'} by heads${mayShort(q) ? ' (they may keep a little more)' : ''}.`}); }
  // the Steward's suggestion: the two strongest free parties, a squad of ours or an ally ahead of an equal
  const free = out.filter(c => !c.why), score = c => c.lv + (c.own ? 3 : c.ally ? 2 : 0);
  const sug = free.slice().sort((a, b) => score(b) - score(a) || (a.own ? 0 : 1) - (b.own ? 0 : 1) || a.id - b.id).slice(0, CLIMB_ROOM.most - 1);
  for (const c of sug) c.sugWhy = c.own ? (c.lv >= lv ? `your own squad, at the floors' level or above` : `your own squad, the strongest free party of the guild's`) : c.ally ? `a sworn ally, level ${c.lv}` : `the strongest free guild, level ${c.lv}`;
  out.sort((a, b) => (!!a.why - !!b.why) || (a.k === b.k ? 0 : a.k === 'squad' ? -1 : 1) || (b.ally ? 1 : 0) - (a.ally ? 1 : 0) || b.lv - a.lv || a.id - b.id);
  return {lv, choices: out, suggest: sug.map(c => c.key), most: CLIMB_ROOM.most - 1, least: TR.least, name: TR.name, at: TR.at, here: TR.here, legend: !!TR.legend}; }
/* what a party lacks for a legendary dungeon, in plain words, or null (sim/legend.js legendLacks) */
const lacks = (g, id, H, lv) => { const L = H.filter(Boolean), w = legendLacks(g, id, {n: L.length, cls: L.map(h => h.cls), lv}); return w ? w.charAt(0).toUpperCase() + w.slice(1) + '.' : null; };
/* HOST A CLIMB (THE UNENDING's page, WHO CLIMBS): the Company climbs from the Foot with the parties picked (keys, as
   climbChoices; left out, the Steward's suggestion). None picked and the Company at rest at the Foot: it sets out alone
   now; else the climb is posted in the waiting room, the Company bound for the Foot, our squads riding there by the
   roads, and it sets out once every party is there (INVITE adds a guild while room is left). Returns null or why not */
export function hostClimb(g, way, from, picks){
  const TR = WAYS[way] || LEGENDS[way] ? trailOf(way) : null; if (!TR) return 'No such way.'; if (TR.legend){ const w = legendWhy(g, way); if (w) return w; } else if (!towerOpen(g)) return 'The Unending does not stand yet.';
  if (!TR.legend && !startsFor(g, way).includes(from)) return 'A climb starts at floor 1, at a band whose warden the guild has felled, or after the last landing reached.';
  if (listOf(g).some(L => L.k === 'climb' && (L.host === 'us' || L.ours.company))) return 'The Company is in a climb in the waiting room already.';
  if ((R_(g).epics || {}).on) return 'The Company is on a journey of its own.';
  const C = climbChoices(g, way, from), keys = [...new Set(picks == null ? C.suggest : picks)];
  if (keys.length > C.most) return `A climb holds ${C.most + 1} parties at most: the Company and ${C.most} more.`;
  if (keys.length < C.least) return `It takes two parties at least: the Company and one more. ${nearest(C)}`;
  const pk = []; for (const k of keys){ const c = C.choices.find(z => z.key === k); if (!c) return 'That party is not among those who could climb.'; if (c.why) return `${c.name}: ${c.why.charAt(0).toLowerCase() + c.why.slice(1)}`; pk.push(c); }
  const T = fixTogether(g), t = g.clock || 0, at = resting(g) || 'hall', h = at === TR.at ? 0 : legHours(g, pathBetween(at, TR.at, g) || []) || 12;
  if (!pk.length && at === TR.at){ const why = startClimb(g, way, from); if (why) return why; feed(g, `The Company climbs ${TR.name} from floor ${from}, alone.`); return null; }
  const G = pk.filter(c => c.k === 'guild'), S = pk.filter(c => c.k === 'squad'), q = G[0] ? rivalById(g, G[0].id) : null;
  const L = {n: ++T.n, k: 'climb', host: 'us', name: '«G»', col: null, way, from, at: TR.at, sets: t + Math.max(2, h)*HOUR, grade: TR.legend ? 10 : 8, lv: trailLv(g, way, from), partner: q ? q.id : null, pname: q ? q.name : null, pcol: q ? col(q) : null, heroes: q ? allyParty(g, q, 4) : [], short: q ? mayShort(q) : false, ours: {company: true, squads: [], sent: []}, made: t};
  for (const c of G.slice(1)){ const z = rivalById(g, c.id); if (z) (L.guests || (L.guests = [])).push({id: z.id, name: z.name, heroes: allyFighters(g, z, 4)}); }
  for (const c of S){ const e = waysTo(g, TR.at, {}).find(x => x.q.id === c.id); if (!e) continue; const party = e.fit.slice(0, CLIMB_ROOM.party);
    const Tr = setWay(g, e, TR.at, party, hashSeed('climbsquad', e.q.id, t | 0) >>> 0, Math.max(L.sets, e.arrive) + 2*DAY, {room: L.n, climb: way});
    L.ours.squads.push({id: e.q.id, name: e.q.name, names: party.slice(), way: e.word, arrive: Tr.arrive}); L.sets = Math.max(L.sets, Tr.arrive); }
  T.room.push(L); if (at !== TR.at) R_(g).next = {place: TR.at, set: t, climb: L.n}; trim(g);
  const who = pk.map(c => c.name); feed(g, `${TR.legend ? `The «G» will go down into ${TR.name}: ${who.join(' and ')} ${who.length > 1 ? 'go' : 'goes'} beside the Company, and they gather in ${TR.here}.` : `The «G» posts a climb of ${TR.name} from floor ${from}${who.length ? `: ${who.join(' and ')} will climb beside the Company, a wing a party on every floor` : ': the Company climbs once it is at the Foot, and another guild may join'}.`}`, q ? {rival: q.id, col: col(q), room: L.n, good: true} : {room: L.n, good: true});
  return null; }
/* with nobody fit: who is nearest to it, and what they lack */
export function nearest(C){ const c = C.choices.filter(z => z.why).sort((a, b) => b.lv - a.lv)[0]; return C.choices.some(z => !z.why) ? 'Pick one below.' : c ? `Nobody else is fit for it now. Nearest is ${c.name}: ${c.why.charAt(0).toLowerCase() + c.why.slice(1)}` : 'Nobody else is fit for it now.'; }
/* once a day from two weeks after the tower rose: a great guild posts a climb of its own */
function climbRoomDay(g){ if (!rivalsClimb(g)) return; const T = fixTogether(g); if (T.room.some(L => L.k === 'climb' && L.host !== 'us')) return;
  const r = rng(hashSeed('climbpost', g.realm.seed, dayNo(g))); if (r() >= CLIMB_ROOM.p) return;
  const way = r() < .5 ? 'spire' : 'roots', C = climbPartners(g, 1).filter(q => rankIndex(q.rank || 'F') >= 5); if (!C.length) return;
  const q = C[r.int(0, Math.min(2, C.length - 1))], U = (R_(g).unending || {}).records || {}, best = ((U[way] || {})['q' + q.id] || {}).floor || 0, from = best >= 10 ? Math.floor(best/10)*10 + 1 : 1;
  const t = g.clock || 0, L = {n: ++T.n, k: 'climb', host: q.id, name: q.name, col: col(q), way, from, at: FOOT_ID, sets: t + r.int(CLIMB_ROOM.sets[0], CLIMB_ROOM.sets[1])*HOUR, grade: 8, lv: floorLevel(from), heroes: allyParty(g, q, 4), short: mayShort(q), ours: {company: false, squads: [], sent: []}, made: t};
  const Tr = planHeldTrip(g, q, UNEND.site, L.sets, L.n); if (Tr){ Tr.climb = L.n; Tr.way = L.way; Tr.ih = 10; Tr.end += 10*HOUR; }      /* (its party on the road to the tower by the time it sets out) */
  T.room.push(L); trim(g);
  feed(g, `${q.name} post a climb of ${WAYS[way].name} from floor ${from} in the Party Finder's waiting room: they set out from the Foot in about ${Math.round((L.sets - t)/HOUR)} hours, and other parties may join.`, {rival: q.id, col: col(q), room: L.n}); }
/* a climb listing with the Company in it, not yet set out (sim/trip.js holds the Company at the Foot for it): the listing, else null */
export function climbWaiting(g){ const T = R_(g).together; if (!T || !T.room) return null; const t = g.clock || 0; return T.room.find(L => L.k === 'climb' && (L.host === 'us' || L.ours.company) && t < L.sets + 2*DAY) || null; }
/* the Company's climb sets out: at the Foot and at rest, it starts with the other parties beside it (sim/climb.js startClimb's party) */
function climbGo(g, L){ if (resting(g) !== L.at || (R_(g).epics || {}).on) return false;
  const t = g.clock || 0, ids = (L.host === 'us' ? [L.partner] : [L.host]).filter(id => id != null).concat((L.guests || []).map(x => x.id)), allies = [];
  for (const id of ids){ const q = rivalById(g, id); if (!q || !q.alive) continue; const x = id === L.partner || id === L.host ? L.heroes : ((L.guests || []).find(z => z.id === id) || {}).heroes;
    allies.push({id: q.id, name: q.name, cols: (q.banner || {}).cols || null, short: mayShort(q), heroes: (x || allyFighters(g, q, 4)).map((h, i) => ({name: h.name, cls: h.cls, lv: h.lv || 1, gear: h.gear || allyKit(q, h, i)}))}); }
  /* the guild's own squads in it climb as parties of its own (iq-m5-403): once each is at the Foot; the climb waits half
     a day for one still on the road, then goes without it */
  const sq = L.ours.squads.map(s => { const Q = fixSquads(g).list.find(z => z.id === s.id), T = huntTripOf(Q); return {s, Q, T, here: !!(T && T.room === L.n && T.arrive <= t)}; }).filter(z => z.Q && z.T && z.T.room === L.n);
  if (sq.some(z => !z.here) && t < L.sets + 12*HOUR) return false;
  const joined = [];
  for (const z of sq) if (z.here && allies.length < CLIMB_ROOM.most - 1){ const names = z.s.names.filter(n => g.heroes[n] && !injured(g, g.heroes[n])); if (names.length < 3) continue;
    allies.push({id: 'sq' + z.Q.id, name: z.Q.name, own: true, squad: z.Q.id, cols: null, short: false, heroes: names.map(n => ({name: n, cls: g.heroes[n].cls, lv: g.heroes[n].lv || 1, sq: z.Q.id}))}); joined.push(z); }
  const TR = trailOf(L.way); if (TR.legend && !allies.length){ listOf(g).splice(listOf(g).indexOf(L), 1); endOurs(g, L); const N = R_(g).next; if (N && N.climb === L.n) R_(g).next = null; feed(g, `Nobody came to go down into ${TR.name} beside the Company, and it will not go alone. It goes on with its other work.`, {bad: true}); return true; }
  const why = TR.legend ? startLegend(g, L.way, {room: L.n, allies}) : startClimb(g, L.way, L.from, {room: L.n, allies}); if (why) return false;
  for (const z of joined){ z.T.room = null; z.T.climbing = L.way; z.T.done = t + 60*DAY; z.T.end = z.T.done + 2*DAY; L.ours.squads = L.ours.squads.filter(s => s !== z.s); }      /* (they stay with the climb until it ends, climbSquadsHome) */
  listOf(g).splice(listOf(g).indexOf(L), 1); endOurs(g, L); const N = R_(g).next; if (N && N.climb === L.n) R_(g).next = null;
  feed(g, TR.legend ? `Every party is in ${TR.here}: ${allies.map(a => a.name).concat(['the Company']).join(', ').replace(/, ([^,]*)$/, ' and $1')} set out for ${TR.name}.` : allies.length ? `Every party is at the Foot: the climb of ${WAYS[L.way].name} sets out from floor ${L.from}, ${allies.map(a => a.name).concat(['the Company']).join(', ').replace(/, ([^,]*)$/, ' and $1')} together.` : `The Company is at the Foot: the climb of ${WAYS[L.way].name} sets out from floor ${L.from}.`, {room: L.n, good: true}); return true; }
/* our squads that climbed beside the Company ride home once its climb is over (once an hour, roomHour) */
export function climbSquadsHome(g){ const E = R_(g).epics, on = !!E && [E.on, E.go].some(z => z && /^(climb|legend):/.test(z.id || '')), U = R_(g).unending, LP = R_(g).legend, P = ((E && [E.on, E.go].some(z => z && /^legend:/.test(z.id || '')) ? LP : U) || {}).party, t = g.clock || 0;
  for (const Q of fixSquads(g).list){ const T = huntTripOf(Q); if (!T || !T.climbing || T.done <= t) continue;
    if (on && P && (P.allies || []).some(a => a.squad === Q.id)) continue; homeFrom(g, Q, t); T.climbing = null; } }
/* a climb without the Company settled as it sets out: the host and its guests, with our squad or heroes sent, by the summary model */
/* another guild's heroes in their guild's kit (sim/together.js allyKit), those who have none on the listing */
const kitted = (q, hs) => hs.map((h, i) => h.gear ? h : Object.assign({}, h, {gear: allyKit(q, h, i)}));
function climbSettle(g, L){ if (L.host === 'us') return;
  const q = rivalById(g, L.host); if (!q || !q.alive) return endOurs(g, L);
  const ours = L.ours.squads.flatMap(s => s.names).concat(fixLoans(g).filter(Lo => Lo.kind === 'together' && Lo.room === L.n && Lo.phase === 'wait').map(Lo => Lo.name)).filter(n => g.heroes[n] && !injured(g, g.heroes[n]));
  const guilds = [q].concat((L.guests || []).map(x => rivalById(g, x.id)).filter(z => z && z.alive)), heroes = kitted(q, L.heroes).concat(...(L.guests || []).map(x => kitted(rivalById(g, x.id) || q, x.heroes || []))).concat(ours.map(n => g.heroes[n]));
  const res = climbSummary(g, L.way, L.from, heroes, guilds.map(z => z.id), ours.length ? ours : null);
  if (ours.length) shareWith(g, q.id, `Climbed ${WAYS[L.way].name} beside the «G».`, {d: res.floors > 0 ? 4 : 2});
  endOurs(g, L); }
/* ------------------------------------------------------------------ the lobby (iq-m5-330b, the user's ask 5: "a properly
   working waiting lobby"): each listing's parties by name with their heroes, size, level and READY or ON THE WAY, the
   countdown to setting out, INVITE (a joint run the guild hosts: an ally or a guild Friendly by a good margin, up to
   LOBBY.guests more beside the partner), LEAVE (ours out of a listing: the Company's place, the squads and heroes sent go
   home; a joint run the guild hosts is called off), SET OUT (the host, once every party is ready: it sets out now) */
export const LOBBY = {guests: 2, early: 1};
/* the Company's state for a listing: READY to set out (at rest, the raiders not coming), else ON THE WAY (still out, its hours) */
function coState(g){ const T = R_(g).trip, RR = R_(g).raids || {}; if (resting(g) && !RR.plan && !RR.live) return {ready: true};
  return {ready: false, hours: T && T.end ? Math.max(1, Math.round((T.end - (g.clock || 0))/HOUR)) : null}; }
/* a rival party's state for a listing: READY when it is home and free or already at the place, else ON THE WAY */
function guildState(g, q, L){ if (!q) return {ready: false}; const t = g.clock || 0, T = q.trip;
  if (T && (T.joint === L.n || T.climb === L.n)) return {ready: tripIn(T) <= t, hours: Math.max(0, Math.round((tripIn(T) - t)/HOUR))};
  if (!T || T.end <= t) return {ready: true};
  return {ready: false, hours: Math.max(1, Math.round((T.end - t)/HOUR))}; }
const heroNames = hs => (hs || []).map(h => (h.name || '').replace(/ of .*$/, '')).filter(Boolean);
/* the lobby of a listing: [{who, names, n, lv, col, ready, hours, ours}] */
export function lobbyOf(g, L){ const out = [], co = fixCompany(g).members.filter(n => g.heroes[n]);
  const coRow = () => Object.assign({who: 'the Company', names: co, n: co.length, lv: coLv(g), col: null, ours: true}, L.k === 'climb' && resting(g) && resting(g) !== L.at ? {ready: false, hours: Math.max(1, Math.round(legHours(g, pathBetween(resting(g), L.at, g) || []) || 12)), where: 'to the Foot'} : coState(g));
  if (L.host === 'us'){ out.push(coRow()); const q = rivalById(g, L.partner); if (q) out.push(Object.assign({who: q.name, names: heroNames(L.heroes), n: L.heroes.length, lv: lvOfList(L.heroes), col: col(q), id: q.id}, guildState(g, q, L)));
    for (const x of L.guests || []){ const z = rivalById(g, x.id); if (z) out.push(Object.assign({who: z.name, names: heroNames(x.heroes), n: x.heroes.length, lv: lvOfList(x.heroes), col: col(z), id: z.id, guest: true}, guildState(g, z, L))); } }
  else { const q = rivalById(g, L.host); out.push({who: L.name, names: heroNames(L.heroes), n: L.heroes.length, lv: lvOfList(L.heroes), col: L.col, id: L.host, ready: true});
    if (L.ours.company) out.push(coRow()); }
  { for (const sq of L.ours.squads){ const Q = fixSquads(g).list.find(z => z.id === sq.id), T = huntTripOf(Q); out.push({who: sq.name, names: sq.names.slice(), n: sq.names.length, lv: Math.round(sq.names.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/Math.max(1, sq.names.length)), col: null, ours: true, ready: !!(T && T.arrive <= (g.clock || 0)), hours: T ? Math.max(0, Math.round((T.arrive - (g.clock || 0))/HOUR)) : null, way: sq.way || (T && T.way) || null, arrive: T ? T.arrive : null}); }
    if (L.ours.sent.length){ const Ls = fixLoans(g).filter(Lo => (Lo.kind === 'together' && Lo.room === L.n) || (Lo.kind === 'finder' && L.k === 'joint' && L.ours.sent.includes(Lo.name)));
      out.push({who: L.ours.sent.join(' and '), names: L.ours.sent.slice(), n: L.ours.sent.length, lv: Math.round(L.ours.sent.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/L.ours.sent.length), col: null, ours: true, ready: Ls.length > 0 && Ls.every(Lo => Lo.phase === 'wait' || Lo.phase === 'job'), hours: Ls.length ? Math.max(0, Math.round((Math.max(...Ls.map(Lo => Lo.end || 0)) - (g.clock || 0))/HOUR)) : null}); } }
  return out; }
/* who may be invited to a joint run the guild hosts: allies, then guilds Friendly by a good margin, free and near the level, not in it already */
export function inviteChoices(g, n){ const L = listOf(g).find(z => z.n === n); if (!L || (L.k !== 'joint' && L.k !== 'climb') || L.host !== 'us') return [];
  if (L.k === 'climb') return climbPartners(g, L.from, [L.partner, ...(L.guests || []).map(x => x.id)]).slice(0, 4).map(q => ({id: q.id, name: q.name, ally: isAlly(g, q.id), lv: Math.round(avgLv(q)), col: col(q), short: mayShort(q)}));
  const s = siteById(L.site), lv = (s && s.level) || coLv(g), inIt = new Set([L.partner, ...(L.guests || []).map(x => x.id)]), t = g.clock || 0;
  return rivals(g).filter(q => q.alive && !q.cult && !inIt.has(q.id) && (!q.trip || q.trip.end < t + 6*HOUR) && (q.heroes || []).length >= 3 && (isAlly(g, q.id) || (q.stand || 0) >= ROOM.joint.friend) && Math.abs(avgLv(q) - lv) <= (isAlly(g, q.id) ? ROOM.joint.ally : ROOM.joint.lv + 4))
    .sort((a, b) => (isAlly(g, b.id) - isAlly(g, a.id)) || (b.stand || 0) - (a.stand || 0) || a.id - b.id).slice(0, 4).map(q => ({id: q.id, name: q.name, ally: isAlly(g, q.id), lv: Math.round(avgLv(q)), col: col(q)})); }
export function invite(g, n, id){ const L = listOf(g).find(z => z.n === n); if (!L || (L.k !== 'joint' && L.k !== 'climb') || L.host !== 'us') return 'Only a joint run or a climb the guild hosts takes guests.';
  if (L.k === 'climb' ? partiesIn(L) >= CLIMB_ROOM.most : (L.guests || []).length >= LOBBY.guests) return L.k === 'climb' ? 'A climb holds three parties at most.' : `It holds ${LOBBY.guests + 1} other guilds at most.`;
  const c = inviteChoices(g, n).find(x => x.id === id); if (!c) return 'That guild cannot come now.'; const q = rivalById(g, id);
  (L.guests || (L.guests = [])).push({id, name: q.name, heroes: allyFighters(g, q, 4)}); feed(g, `${q.name} accept the «G»'s invitation to the ${kindWord(L)} ${L.k === 'climb' ? 'of' : 'at'} ${listName(L)}.`, {rival: q.id, col: col(q), room: L.n, good: true}); return null; }
/* INVITE taken back (iq-m5-439): a guild asked along lets it go until the listing sets out; none has left home before then */
export function uninvite(g, n, id){ const L = listOf(g).find(z => z.n === n), x = L && L.host === 'us' && (L.guests || []).find(z => z.id === id); if (!x) return 'That guild is not in it.'; if ((g.clock || 0) >= L.sets) return 'Too late: it has set out.';
  L.guests = L.guests.filter(z => z !== x); feed(g, `${x.name} are no longer asked along to the ${kindWord(L)} ${L.k === 'climb' ? 'of' : 'at'} ${listName(L)}, and think no less of the «G».`, {rival: id, room: L.n}); return null; }
/* LEAVE: ours out of a listing (a joint run the guild hosts is called off) */
export function leaveListing(g, n){ const L = listOf(g).find(z => z.n === n); if (!L) return 'That listing has gone.';
  if (L.host === 'us'){ endOurs(g, L); listOf(g).splice(listOf(g).indexOf(L), 1); const N = R_(g).next; if (N && (N.joint === L.n || N.climb === L.n)) R_(g).next = null; const q = rivalById(g, L.partner);
    if (q && isAlly(g, q.id)) declined(g, q.id, `The «G» called off its ${kindWord(L)} ${L.k === 'climb' ? 'of' : 'at'} ${listName(L)}.`, true, TOG.warm.room); feed(g, `The ${kindWord(L)} ${L.k === 'climb' ? 'of' : 'at'} ${listName(L)} is called off.`); return null; }
  if (!L.ours.company && !L.ours.squads.length && !L.ours.sent.length) return 'None of the guild\'s are in it.';
  if (L.ours.company){ L.ours.company = false; const N = R_(g).next; if (N && (N.joint === L.n || N.climb === L.n)) R_(g).next = null; }
  if (L.k === 'hunt') huntHang(rivalById(g, L.host));      /* (ours pulled out of their hunt: they remember it, the same as a guild that left ours) */
  endOurs(g, L); L.ours.squads = []; L.ours.sent = []; L.state = null; L.fight = 0; feed(g, `The «G» leaves ${poss(L.name)} ${kindWord(L)}.`, {rival: L.host, col: L.col}); return null; }
/* SET OUT (the host's, every party ready): it goes now */
export function readyAll(g, L){ return lobbyOf(g, L).every(p => p.ready); }
export function setOut(g, n){ const L = listOf(g).find(z => z.n === n); if (!L || L.host !== 'us') return 'Only the host sets a listing out.'; if (!readyAll(g, L)) return 'Not every party is ready yet.';
  L.sets = Math.min(L.sets, (g.clock || 0) + LOBBY.early*HOUR); L.go = true; feed(g, `Every party is ready: the ${kindWord(L)} ${L.k === 'climb' ? 'of' : 'at'} ${listName(L)} sets out.`, {room: L.n, good: true}); return null; }
/* a joint run over (sim/meet.js meetSettle): the pact warmed and the record */
export function jointDone(g, q, site, won){ if (!q) return; if (q.trip) q.trip.joint = 0;
  fameJoint(g, site, won);      // the Hall of Fame's joint runs (CG1), before the record shareWith writes
  shareWith(g, q.id, won ? `Cleared ${site} beside the «G», the haul shared by heads.` : `Worked ${site} beside the «G».`, {d: won ? 6 : 3, record: {kind: 'joint', site, won}}); }

/* ------------------------------------------------------------------ the view */
/* every listing, ours first: {n, k, title, host, hostName, col, at, place, sets, grade, lv, parties: [{who, n, lv, col}], room, joined, why} */
export function roomView(g){
  const out = [], t = g.clock || 0;
  for (const H of huntListing(g)) out.push(Object.assign({}, H, {n: 'h' + H.id, ours: true, title: H.k === 'giant' ? `${H.name}, beyond a lair` : `The hunt for ${H.name}`, hostName: '«G»', place: H.k === 'giant' ? siteName(H.at) : placeName(H.at),
    hours: H.sets ? Math.max(0, Math.round((H.sets - t)/HOUR)) : null}));
  for (const L of listOf(g)){ const q = rivalById(g, L.host === 'us' ? L.partner : L.host), b = L.k === 'hunt' ? beastById(g, L.beast) : null;
    const parties = [{who: L.host === 'us' ? 'the Company' : L.name, n: L.host === 'us' ? fixCompany(g).members.length : L.heroes.length, lv: L.host === 'us' ? coLv(g) : lvOfList(L.heroes), col: L.host === 'us' ? null : L.col}];
    if (L.host === 'us' && q) parties.push({who: q.name, n: L.heroes.length, lv: lvOfList(L.heroes), col: col(q)});
    if (L.host !== 'us' && L.ours.company) parties.push({who: 'the Company', n: fixCompany(g).members.length, lv: coLv(g), col: null});
    for (const s of L.ours.squads) parties.push({who: s.name, n: s.names.length, lv: Math.round(s.names.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/Math.max(1, s.names.length)), col: null});
    if (L.ours.sent.length) parties.push({who: L.ours.sent.join(', '), n: L.ours.sent.length, lv: Math.round(L.ours.sent.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/L.ours.sent.length), col: null});
    out.push({n: L.n, k: L.k, ours: L.host === 'us', title: L.k === 'hunt' ? `The hunt for ${b ? beastName(b) : 'a great beast'}` : L.k === 'climb' ? `A climb of ${listName(L)}` : `A joint run at ${siteName(L.site)}`, host: L.host, hostName: L.host === 'us' ? '«G»' : L.name, col: L.host === 'us' ? (q ? col(q) : null) : L.col,
      place: L.k === 'hunt' || L.k === 'climb' ? placeName(L.at) : siteName(L.site), short: !!L.short, way: L.way, from: L.from, at: L.at, sets: L.sets, hours: Math.max(0, Math.round((L.sets - t)/HOUR)), grade: L.grade, lv: L.lv, parties, room: L.k === 'climb' ? Math.max(0, CLIMB_ROOM.most - partiesIn(L)) : Math.max(0, (L.k === 'hunt' ? BEAST.most : 16) - parties.reduce((a, p) => a + p.n, 0) - (L.guests || []).reduce((a, x) => a + x.heroes.length, 0)),
      lobby: lobbyOf(g, L), mins: Math.max(0, Math.round((L.sets - t)/HOUR*60)), invite: L.host === 'us' && ((L.k === 'joint' && (L.guests || []).length < LOBBY.guests) || (L.k === 'climb' && partiesIn(L) < CLIMB_ROOM.most)) ? inviteChoices(g, L.n) : [], leave: L.host === 'us' || L.ours.company || L.ours.squads.length > 0 || L.ours.sent.length > 0,
      setOut: L.host === 'us' && !L.go ? readyAll(g, L) : null, going: !!L.go,      /* (the lobby, iq-m5-330b) */
      company: L.ours.company || L.host === 'us', companyWhy: L.host === 'us' ? null : companyWhy(g, L), pledge: !!L.ours.pledge, canPledge: L.host !== 'us' && !L.ours.company && !pledgeWhy(g, L), squads: L.k === 'hunt' || (L.k === 'climb' && partiesIn(L) < CLIMB_ROOM.most) ? squadsFor(g, L).map(e => ({id: e.q.id, name: e.q.name, way: e.word, arrive: e.arrive})) : [], sendable: L.host === 'us' ? [] : sendable(g, L), ally: q ? isAlly(g, q.id) : false, stand: q ? standWord(q.stand || 0) : null}); }
  return out; }
export const ROOM_TIPS = {
  roomSquads: {title: 'Squads for a hunt or a climb', what: 'Every squad against this listing: size, level, healer, way there. ADD sends it, LEAVE takes it back, and one that cannot go says why. A hunt waits up to a day for a late squad at the site.', forWhat: 'More hands for the fight, without guessing which squad can make it. SUGGESTED marks the lineup the Steward would pick; ADD SUGGESTED sends it, or pick your own.', how: 'In THE WAITING ROOM or a call\'s card, press ADD SQUAD (SQUADS when none can go) under a listing.', page: 'together'},
  roomClimb: {title: 'A climb of several guilds', what: 'A climb of the Unending posted by a guild for others to join: three parties at most, a wing a party on every ordinary floor, every party together in a warden\'s hall.', forWhat: 'The record is shared by every guild in it, named together; the haul by heads (a Rival or raiding guild may keep a little more, and the listing says so).', how: 'JOIN WITH THE COMPANY (it makes for the Foot of the Unending), SEND A SQUAD or SEND HEROES; or HOST A CLIMB on THE UNENDING\'s page. The Company climbs only by your word.', page: 'together'},
  roomCount: {title: 'Setting out', what: 'How long a listing waits in the waiting room before every party in it sets out for the mouth.', forWhat: 'Time for more parties to join, and for those still on the road to get home.', how: 'It sets out at the countdown, or sooner when the host presses SET OUT with every party ready.', page: 'together'},
  roomLobby: {title: 'Who is in it', what: 'Each party in a listing by name, with its heroes, its size, its level, and whether it is READY to set out or still ON THE WAY home from something else.', forWhat: 'To see at a glance who you would fight beside and whether they will be there.', how: 'Parties join by JOIN WITH THE COMPANY, SEND A SQUAD, SEND HEROES or an INVITE; READY once they are home and free.', page: 'together'},
  roomInvite: {title: 'Inviting a guild', what: 'A joint run the guild hosts takes two more guilds; a hunt of its own with the room open lists every guild. INVITE asks one: it answers at once by its needs, gear and standing, saying why if no; hunts shared make it readier.', forWhat: 'More hands for a hard dungeon: the floors are laid larger for the crowd, the foes grow with every party, each a little less than the one before.', how: 'In the waiting room, on a joint run the guild hosts, press INVITE. Press INVITED to let that guild go again: it costs nothing until everyone sets out.', page: 'together'},
  roomSetOut: {title: 'SET OUT', what: 'The host\'s word that every party leaves for the dungeon now, without waiting out the countdown.', forWhat: 'No idle hours once everyone is ready.', how: 'Shown on a listing the guild hosts; it works once every party in it reads READY.', page: 'together'},
  roomPledge: {title: 'Join when free', what: 'Marks a listing for the Company while it is busy on a contract or the road; the first hour it is at rest it joins, as JOIN WITH THE COMPANY would.', forWhat: 'So a hunt or a joint run need not be caught at the one moment the Company rests.', how: 'In THE WAITING ROOM, JOIN WHEN FREE on another guild\'s listing while the Company is busy; one at a time; DON\'T JOIN takes it back. If by then it cannot be there in time, the feed says so.', page: 'together'},
  roomLeave: {title: 'Leaving a listing', what: 'Takes the guild\'s own out of a listing: the Company\'s place, a squad or heroes sent, who make for home. A joint run the guild hosts is called off.', forWhat: 'Changing your mind before it sets out.', how: 'Press LEAVE on a listing you joined, or CALL IT OFF on one the guild hosts. An ally thinks a little less of a run called off.', page: 'together'},
  partiesTogether: {title: 'Parties together', what: 'On a joint run or a guild raid every party goes in at the same mouth and walks the same floors as one host: the Company and the other guilds\' heroes in one marching order, one fight plan, healing one another.', forWhat: 'The biggest fights in the realm, seen whole: nothing is settled off the screen.', how: 'Join or host a joint run in the waiting room, or send a guild raid from a grand dungeon\'s sheet. The floors are laid for the crowd; the foes grow with every party, each a little less than the last; the gold goes by heads.', page: 'together'},
  waitingRoom: {title: 'The waiting room', what: 'The Party Finder\'s list of fights for several parties: beast hunts, giants beyond a lair and joint runs, with who has joined and when each sets out.', forWhat: 'More hands for the hardest fights, and a share of what other guilds go after.', how: 'On HEROES, then FINDER, then THE WAITING ROOM: each listing is a row on CALLS; tap it for JOIN WITH THE COMPANY, ADD SQUAD or SEND HEROES; HOST A JOINT RUN for a dungeon the Company can take on. Opens at rank D; joint runs at rank C.', page: 'together'},
  jointRun: {title: 'A joint run', what: 'A dungeon cleared together with another guild\'s party, every party in at the same mouth and on the same floors.', forWhat: 'They walk and fight every fight together; the haul is shared by heads, and an ally\'s pact is warmed.', how: 'HOST A JOINT RUN in the waiting room (an ally comes first, else a guild Friendly by a good margin), or join one an ally or friendly guild posts, with the Company or a hero sent.', page: 'together'},
  roomHunt: {title: 'A hunt of several guilds', what: 'A great beast hunted by more than one guild together, on its battlefield.', forWhat: 'The head and the prize go to the guild whose heroes did the most harm; everyone who fought shares the gold by heads.', how: 'Join a hunt a rival posts with the Company, a squad or heroes you send; they travel there by the roads in time for it to set out.', page: 'together'}};
export const roomKey = g => listOf(g).map(L => `${L.n}:${L.ours.company ? 1 : 0}:${L.ours.squads.length}:${L.ours.sent.length}`).join(',');
