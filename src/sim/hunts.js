/* The beasts made usable (iq-m5-330, signed off by the user): every great beast's card a place to act from, wherever the
   Company is, and one board of every hunt.
     - The card (view/huntsheet.js, tapped on the realm map from anywhere, or opened from the HUNTS board): SEND THE
       COMPANY (it makes for the beast's village once it has rested, sim/trip.js through sim/beasts.js huntDest), any of
       the squads you pick, wherever they are (iq-m5-332, sim/squadway.js: they ride there by the roads from where they stand and wait, as many as the field holds,
       BEAST.field), SEND THE SQUADS on their own (no Company: they ride there and the hunt is settled by the odds below
       when the last is there), or OPEN A WAITING ROOM in the Party Finder, public or by invite only: the Company's hunt
       waits a day or so while other guilds' parties join (public: any guild but one that counts the «G» its Nemesis; by
       invite: allies and guilds Friendly by a good margin), then sets out with them. The rules of 8b and 8c hold: the
       guild's first chance stands (the card never needs the beast within reach), rivals hunt one only after about two
       weeks or once you let it go (sim/beasts.js rivalsMay; a beast the guild hunts is never theirs meanwhile), and the
       great beast never falls to a rival (its head is always the guild's, sim/beasts.js beastEnd).
     - The reading (huntOdds): each party's strength by its heads, level and gear against the beast's (with what it has
       learned and remembers), the parties summed strongest first, each counting less than the one before, up to a cap:
       more hands always help, less and less, never a sure win. A played fight scales the beast with every party joining
       behind the scenes (sim/beastfight.js PARTIES, MANY); the reading says in words who is stronger (oddsWord,
       never a number on screen) and decides nothing: squads sent alone fight the beast for real (sim/huntfight.js, 454).
     - The HUNTS board (huntTargets): every beast roaming, every Hollow Rift open (sim/rifts.js) and a giant waiting beyond a
       lair, each with SHOW ON MAP; and the fights to watch again.
     - The last ten boss fights kept to watch again (noteBoss: the guild's beast hunts, the hunts of several guilds it had a
       hand in, squads' hunts, giants beyond a lair), and the great ones (an elder beast, the dragon or a giant brought
       down) kept for good; each replayed from its note, its foe stepped until it ends as it did (view/bossreplay.js), so
       watching changes nothing.
   Saves: g.realm.beasts.hunt gains noCo, pick, pre, called and room; g.realm.bossFights {n, list, great} starts empty.
   Deterministic: every draw on its own seeded stream; nothing here reads the view. */
import { says, does, mid, earnIn } from './squadnames.js';
import { markOwn } from './sentby.js';      // whose send: the player's own tap, or the Steward's (the owner, 15 Dec)
import { rng, hashSeed } from './rng.js';
import { DAY, HOUR, dayNo, rankIndex, SITES, siteById } from './realm.js';
import { placeById } from './world.js';
import { pathBetween, legHours, placeName, fixCompany } from './company.js';
import { withNights, reversePath, hourOfClock } from './travel.js';
import { fixSquads } from './squads.js';
import { fills } from './classes.js';
import { injured } from './hall.js';
import { KINDS, TIERS } from './beastdata.js';
import { BEAST, fixBeasts, beastById, beastName, liveBeasts, squadsFree, beastShare, beastPt, squadsWait } from './beasts.js';
import { isAlly, allyParty, allyFighters } from './together.js';
import { standWord } from './rivals.js';
import { openRifts, condWords } from './rifts.js';
import { huntScene, fightHunt, huntWon, soon } from './huntfight.js';      // squads sent alone fight it as the Company would
import { partyOf, charterOf, woundOf } from './placescenes.js';
import { fitted1 } from './callsquads.js';
import { jokesTogether } from './jokes.js';
import { changeDest, changeWhy } from './trip.js';      /* (turn now, iq-m5-383) */
import { waysTo, setWay, huntTripOf, homeFrom, notFreeWhy, suggestSquads } from './squadway.js';      // squads from wherever they are (iq-m5-332)

/* the knobs (rough on purpose) */
export const HUNT = {cap: .9, k: .81, dim: .55, slope: 8,      /* the odds: at most nine in ten; one at-level party of four about half; each party more counts .55 of the last */
  room: {sets: [18, 30], join: .22, friend: 20, guests: 4, lv: 8, ally: 30, with: 6, hang: 12, need: 8, small: 3},     /* (an invite's answer, 14 Dec: an ally's weight, each hunt shared, each time left hanging, wanting the gear, ranks above the beast's that make it small game) */
  late: 24,                                                    /* hours past the fight's planned start a squad may still be added and catch up (late join, 14 Dec) */     /* a waiting room: hours before it sets out, a guest's chance an hour, the standing an invited non-ally needs, guilds at most, how far under the beast's level a guest's best may be */
  wait: 4,                                                     /* days squads sent ahead wait at the village for the Company at most */
  keep: 10, heads: .5};                         /* fights kept to watch again; a squads' hunt's share of a kill's renown and gold */

const R_ = g => g && g.realm;
const feed = (g, text, o) => { const F = R_(g).feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const rivals = g => ((R_(g).rivals || {}).list || []);
const avg = (g, names) => names.length ? names.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/names.length : 1;
const topLv = (g, q) => { const H = allyParty(g, q, 4); return H.length ? H.reduce((a, h) => a + (h.lv || 1), 0)/H.length : 1; };
const fitCo = g => fixCompany(g).members.filter(n => g.heroes[n] && !injured(g, g.heroes[n]));

/* ------------------------------------------------------------------ the reading: who is stronger */
/* the level a beast is to be met at: its tier's, more for what it learned of the last of its kind and remembers of the Company */
export const huntWant = b => TIERS[b.tier].lv + 4*Math.min(3, b.learned || 0) + 3*Math.min(4, b.remember || 0);
/* parties: [{n, lv, k}]; how strong they are beside the beast, 0 to HUNT.cap, about .5 an even match: a reading for the
   Steward and the card, never what settles a hunt (that is the fight itself). k: their gear, paths and skills (readOf) */
export const readOf = hs => { const n = Math.max(1, hs.length); return {n: hs.length, lv: hs.reduce((a, h) => a + (h.lv || 1), 0)/n, k: Math.sqrt(hs.reduce((a, h) => a + fitted1(h), 0)/n)}; };
export const ownRead = (g, names) => readOf(names.map(x => g.heroes[x]).filter(Boolean));
export function huntOdds(parties, want){
  const pw = (parties || []).filter(p => p && p.n > 0).map(p => (p.n/4)*(p.k || 1)*Math.pow(2, ((p.lv || 1) - want)/HUNT.slope)).sort((a, b) => b - a);
  let eff = 0; pw.forEach((v, i) => { eff += v*Math.pow(HUNT.dim, i); });
  return HUNT.cap*(1 - Math.exp(-HUNT.k*eff)); }
export const ODDS_WORDS = [[.2, 'far outmatched'], [.4, 'outmatched'], [.55, 'an even match'], [.7, 'the stronger side'], [1.01, 'much the stronger side']];
export const oddsWord = p => ODDS_WORDS.find(([t]) => p < t)[1];
/* how many parties a hunt has (the beast's growth with each, sim/beastfight.js PARTIES): the Company, each squad, each guild */
export const partiesOf = H => !H ? 1 : (H.noCo ? 0 : 1) + (H.called || []).length + (H.allies || []).length;

/* ------------------------------------------------------------------ the card */
/* why the guild cannot take up a hunt for this beast now (null: it can) */
export function huntWhy(g, b){
  if (!b || b.gone) return 'It is gone.';
  const B = fixBeasts(g); if (b.hunted || (B.hunt && B.hunt.id === b.id)) return 'The guild is hunting it already.';
  if (b.gate) return 'It is on its way to the hall: the guild meets it at the gate.';
  if (b.claim) return 'Another guild has posted a hunt for it: join theirs in the Party Finder\'s waiting room.';
  if (B.hunt) return 'The guild has another hunt in hand. Take that one back on its own page first, and this one is yours to send.';
  const RR = R_(g).raids || {}; if (RR.plan || RR.live) return 'The hall is about to be attacked: nobody rides out until it is over.';
  return null; }
export function companyHuntWhy(g, b){ const w = huntWhy(g, b); if (w) return w;
  const B = fixBeasts(g); if (B.giant && !B.giant.answer) return 'The Company has a giant beyond a lair to answer first.';
  if (fitCo(g).length < 3) return 'The Company is short of fit hands just now.';
  return null; }
/* where the Company is at rest or sets out from, and when it leaves (a squad near it travels with it, iq-m5-332) */
export function coAt(g){ const T = R_(g).trip; if (!T) return {place: 'hall', at: g.clock || 0}; if (T.phase !== 'home') return null; return {place: T.place || 'hall', at: Math.max(g.clock || 0, T.readyAt || 0)}; }
/* the squads that could ride to it now, from wherever they are (iq-m5-332: not only at home): {id, name, n, lv, hours,
   way}; o.co: the Company goes too, so a squad near it travels with it */
export function squadChoices(g, b, o){ const out = []; if (!b) return out;
  for (const W of waysTo(g, b.near, {co: o && o.co ? coAt(g) : null})) out.push({id: W.q.id, name: W.q.name, n: W.fit.length, names: W.fit, lv: Math.round(avg(g, W.fit)), hours: Math.max(1, Math.round((W.arrive - (g.clock || 0))/HOUR)), way: W.word, kind: W.kind, withCo: W.withCo});
  return out.sort((a, c) => a.id - c.id); }
/* the odds for a hunt as the card has it: the Company or not, the squads picked, the guests of a room */
export function cardOdds(g, b, o){ o = o || {}; const parties = [];
  if (o.company){ const C = fitCo(g); parties.push(ownRead(g, C)); }
  for (const s of squadChoices(g, b)) if ((o.pick || []).includes(s.id)) parties.push(ownRead(g, s.names));
  for (const a of o.allies || []) parties.push(readOf(a.heroes));
  return huntOdds(parties, huntWant(b)); }
/* the odds of the hunt in hand (for its card and the board) */
export function heldOdds(g){ const B = fixBeasts(g), H = B && B.hunt; if (!H) return null; const b = beastById(g, H.id); if (!b) return null;
  const parties = H.noCo ? [] : [ownRead(g, fitCo(g))];
  for (const s of H.called || []) parties.push(ownRead(g, s.names));
  for (const a of H.allies || []) parties.push(readOf(a.heroes));
  return huntOdds(parties, huntWant(b)); }
/* squads ride out now for the beast's village (their trip as sim/beasts.js callSquads lays it), to wait there */
function dispatch(g, b, pick, room, until, withCo){
  const out = [], t0 = g.clock || 0; let left = room;
  for (const W of waysTo(g, b.near, {co: withCo ? coAt(g) : null}).sort((a, c) => a.q.id - c.q.id)){ const q = W.q; if (!(pick || []).includes(q.id) || left < 3) continue;
    const party = W.fit.slice(0, left); left -= party.length;
    const T = setWay(g, W, b.near, party, hashSeed('huntsquad', q.id, t0 | 0) >>> 0, Math.max(W.arrive, until || 0) + HUNT.wait*DAY);
    out.push({id: q.id, name: q.name, names: party.slice(), way: W.word, arrive: T.arrive}); feed(g, `${says(q.name, 'rides')} ${W.word} for ${placeName(b.near)} to hunt ${beastName(b)}.`, {squad: q.id, beast: b.id}); }
  return out; }
/* a card left waiting for this beast is answered by what you did */
function answered(g, b, call){ const B = fixBeasts(g); if (B.ask && B.ask.id === b.id){ B.lastAsk = Object.assign({}, B.ask, {answer: call, by: 'you'}); B.ask = null; } }
/* SEND THE COMPANY (with any squads picked): null, or why not */
export function sendCompany(g, id, pick){
  const b = beastById(g, id), why = companyHuntWhy(g, b); if (why) return why;
  const B = fixBeasts(g), t = g.clock || 0, called = dispatch(g, b, pick, BEAST.field - fitCo(g).length, 0, true);
  answered(g, b, called.length ? 'squads' : 'alone'); b.hunted = true; b.passed = false;
  if (g.realm) g.realm.next = b.near ? {place: b.near, set: t} : null;      /* the hunt replaces an earlier pick (iq-m5-355) */
  B.hunt = markOwn({id: b.id, squads: called.length > 0, pick: called.length ? called.map(s => s.id) : null, pre: true, called, by: 'you', at: t, card: true, what: beastName(b)});      /* (own: 1 by the player's own tap, sim/sentby.js) */
  const T = g.realm && g.realm.trip, inside = !!T && T.phase === 'del' + 've', turn = T && (T.phase === 'out' || T.phase === 'back') && b.near && !changeWhy(g, b.near) ? changeDest(g, b.near) : null;      /* on the road: it turns now, as CHANGE DESTINATION does (iq-m5-383) */
  feed(g, `The «G» will hunt ${beastName(b)}${called.length ? `, with ${called.map(s => s.name).join(' and ')} riding ahead` : ''}. The Company ${turn === 'ok' ? 'turns for' : turn === 'later' ? 'gets off at the next stop and makes for' : 'makes for'} ${placeName(b.near)}${turn ? ' now' : inside ? ' straight after the dungeon' : ' once it has rested'}.`, {beast: b.id, good: true});
  return null; }
/* the card's word on when the Company goes (iq-m5-383) */
export function huntWhen(g, b){ const T = g.realm && g.realm.trip; if (!T || T.phase === 'home') return 'once it has rested';
  if ((T.phase === 'out' || T.phase === 'back') && b.near && !changeWhy(g, b.near)) return 'now, turning where it stands';
  return 'straight after what it is doing'; }
/* SEND THE SQUADS (no Company): null, or why not */
export function sendSquads(g, id, pick){
  const b = beastById(g, id), why = huntWhy(g, b); if (why) return why;
  if (!(pick || []).length) return 'Pick at least one squad to send.';
  const called = dispatch(g, b, pick, 99); if (!called.length) return 'None of those squads can ride now.';
  const B = fixBeasts(g), t = g.clock || 0, start = Math.max(...called.map(s => { const T = huntTripOf(fixSquads(g).list.find(z => z.id === s.id)); return T ? T.arrive : t; }));
  answered(g, b, 'squads'); b.hunted = true; b.passed = false;
  B.hunt = markOwn({id: b.id, noCo: true, squads: true, pick: called.map(s => s.id), pre: true, called, by: 'you', at: t, start, card: true, what: beastName(b)});
  feed(g, `The «G» sends ${called.map(s => mid(s.name)).join(' and ')} after ${beastName(b)}, without the Company; they hunt it once the last of them reaches ${placeName(b.near)}.`, {beast: b.id, good: true});
  return null; }
/* OPEN A WAITING ROOM (mode 'public' or 'invite'): the Company's hunt, waiting a day or so for other guilds to join */
export function openRoom(g, id, mode, pick){
  const b = beastById(g, id), why = companyHuntWhy(g, b); if (why) return why;
  const r0 = sendCompany(g, id, pick); if (r0) return r0;
  const B = fixBeasts(g), H = B.hunt, t = g.clock || 0, r = rng(hashSeed('huntroomsets', R_(g).seed, b.id, t | 0));
  H.room = {mode: mode === 'invite' ? 'invite' : 'public', sets: t + r.int(HUNT.room.sets[0], HUNT.room.sets[1])*HOUR, made: t}; H.start0 = H.room.sets; H.allies = H.allies || [];
  for (const s of H.called) { const T = huntTripOf(fixSquads(g).list.find(z => z.id === s.id)); if (T) homeFrom(g, fixSquads(g).list.find(z => z.id === s.id), Math.max(T.done, H.room.sets + HUNT.wait*DAY)); }
  feed(g, `The «G» opens a waiting room in the Party Finder for its hunt of ${beastName(b)}, ${H.room.mode === 'invite' ? 'by invite only: its allies and friends may join' : 'open to any guild that does not count it a Nemesis'}. It sets out in about ${Math.round((H.room.sets - t)/HOUR)} hours.`, {beast: b.id, good: true});
  return null; }
/* who may join a room of ours */
export function mayJoin(g, q, mode){ if (!q || !q.alive || q.cult || (q.heroes || []).length < 3) return false;
  if (standWord(q.stand || 0) === 'Nemesis') return false;
  return mode === 'invite' ? isAlly(g, q.id) || (q.stand || 0) >= HUNT.room.friend : true; }

/* ------------------------------------------------------------------ once an hour (sim/beasts.js beastsHour) */
export function huntsHour(g){
  const B = R_(g) && R_(g).beasts, H = B && B.hunt; if (!H) return; const t = g.clock || 0, b = beastById(g, H.id);
  if (!b || b.gone){ if (H.noCo){ release(g, H); B.hunt = null; } return; }
  if (H.room && t < H.room.sets) guests(g, H, b, t);
  if (H.noCo && t >= (H.start || 0)) squadsHunt(g, H, b); }
/* a guest guild joins the room now and then: the room left, the rank near the beast's, never twice */
function guests(g, H, b, t){
  const r = rng(hashSeed('huntroom', R_(g).seed, b.id, Math.floor(t/HOUR))); if (r() >= HUNT.room.join || (H.allies || []).length >= HUNT.room.guests) return;
  const used = fitCo(g).length + (H.called || []).reduce((a, s) => a + s.names.length, 0) + (H.allies || []).reduce((a, x) => a + x.heroes.length, 0), room = BEAST.field - used; if (room < 2) return;
  const C = rivals(g).filter(q => mayJoin(g, q, H.room.mode) && !(H.allies || []).some(x => x.id === q.id) && rankIndex(q.rank || 'F') >= rankIndex(TIERS[b.tier].rank) - 1 && !answer(g, q, b, H).why).sort((a, c) => answer(g, c, b, H).score - answer(g, a, b, H).score || a.id - c.id);      /* (the same answer an invite gets: standing allies first, 14 Dec) */
  if (!C.length) return; const q = C[r.int(0, Math.min(2, C.length - 1))];
  H.allies = (H.allies || []).concat([{id: q.id, name: q.name, heroes: allyFighters(g, q, Math.min(4, room)), room: true}]);
  feed(g, `${q.name} join the «G»'s hunt for ${beastName(b)} in the waiting room: ${Math.min(4, room)} of theirs will ride to ${placeName(b.near)}.`, {rival: q.id, beast: b.id, col: ((q.banner && q.banner.cols) || ['#8a8a8a'])[0]}); }
/* the fight squads sent alone come to: themselves as they are, the beast grown for each party of them (sim/huntfight.js) */
const calledOf = (g, H) => (H.called || []).map(s => Object.assign({}, s, {names: s.names.filter(n => g.heroes[n])})).filter(s => s.names.length);
export const squadScene = (g, H, b) => { const C = calledOf(g, H), who = C.map((s, i) => i ? mid(s.name) : s.name).join(' and ');
  return huntScene(g, b, {seed: hashSeed('squadsbeast', R_(g).seed, b.id, (H.start || 0) | 0) >>> 0, at: H.start || 0, party: partyOf(g, C.flatMap(s => s.names)).slice(0, BEAST.field), parties: C.length, charter: charterOf(g),
    title: 'A GREAT BEAST AT BAY', sub: `${who} hunt ${KINDS[b.kind].name}`, log: `The hunt for ${beastName(b)}.`}); };
soon(g => { const H = (R_(g).beasts || {}).hunt, b = H && H.noCo && calledOf(g, H).length && beastById(g, H.id); return b && !b.gone ? [{at: H.start || 0, o: squadScene(g, H, b)}] : []; });
/* squads sent alone, the last of them there: the hunt fought; they ride home */
function squadsHunt(g, H, b){
  const B = fixBeasts(g), day = dayNo(g), t = g.clock || 0, K = KINDS[b.kind];
  const called = calledOf(g, H), names = called.flatMap(s => s.names);
  B.hunt = null; b.hunted = false;
  if (!names.length){ release(g, H); return; }
  const o = squadScene(g, H, b), res = fightHunt(o), won = huntWon(res);
  for (const n of names){ const h = g.heroes[n], w = woundOf(res, n); if (w) h.injuredUntil = Math.max(h.injuredUntil || 0, t + w*HOUR); h.mood = Math.max(-1, Math.min(1, (h.mood || 0) + (won ? .1 : -.04))); }
  jokesTogether(g, [names], 'hunt');      // the squads who rode after it together (24 Dec)
  noteBoss(g, {k: 'beast', o, won, names, beast: b.kind, tier: b.tier, squads: called.map(s => s.name), where: (placeById(b.near) || {}).name || null});
  release(g, H);
  if (won){ beastShare(g, b, names, HUNT.heads, null, null); feed(g, `${called.map((s, i) => i ? mid(s.name) : s.name).join(' and ')} brought down ${K.name} without the Company.`, {beast: b.id, good: true}); earnIn(g, names, 'beast', K.name); return; }
  b.offered = day;
  feed(g, `${called.map(s => s.name).join(' and ')} went after ${beastName(b)} near ${placeName(b.near)} and were driven off, carrying their wounded home.`, {beast: b.id, bad: true}); }
/* the squads of a hunt ride home now */
function release(g, H){ const t = g.clock || 0;
  for (const s of H.called || []){ const q = fixSquads(g).list.find(z => z.id === s.id); if (!q) continue;
    if (q.huntNext && !(q.trip && q.trip.hunt)){ q.huntNext = null; continue; }      /* (still in its dungeon: it goes about its way home as it was) */
    const T = huntTripOf(q); if (!T) continue; homeFrom(g, q, Math.min(T.done, t + 2*HOUR)); } }

/* ------------------------------------------------------------------ the HUNTS board */
/* every beast roaming, every Hollow Rift open and a giant waiting: {k, id, name, word, where, at (a place or site to show),
   pt (a map point for a beast), state, odds} */
export function huntTargets(g){ const out = [], B = R_(g).beasts || {}, day = dayNo(g);
  for (const b of liveBeasts(g)){ const H = B.hunt && B.hunt.id === b.id ? B.hunt : null;
    const state = H ? (H.noCo ? 'Squads sent after it.' : H.room && (g.clock || 0) < H.room.sets ? `The guild's waiting room is open (${H.room.mode === 'invite' ? 'by invite' : 'public'}).` : 'The Company is hunting it.') : b.gate ? 'It is coming for «G»\'s hall.' : b.claim ? 'Another guild has posted a hunt for it.' : b.hunted ? 'Being hunted.' : (B.ask && B.ask.id === b.id) ? 'Its card is waiting for your answer.' : 'Roaming.';
    out.push({k: 'beast', id: b.id, name: cap1(beastName(b)), word: TIERS[b.tier].word, where: `Near ${placeName(b.near)}`, at: b.near, pt: beastPt(g, b), state}); }
  const G = B.giant; if (G && !G.answer){ const s = siteById(G.site); out.push({k: 'giant', id: G.site, name: G.name, word: 'A GIANT BEYOND THE LAIR', where: s ? `Beyond the lair of ${s.name}` : 'Beyond a lair', at: G.site, state: 'Its card is waiting for your answer.'}); }
  for (const s of openRifts(g, SITES)){ const left = Math.max(0, (s.until || 0) - day); out.push({k: 'rift', id: s.id, name: s.name, word: 'A HOLLOW RIFT', where: `Grade ${s.grade}; ${condWords(s) || 'its conditions unknown'}`, at: s.id, state: left > 1 ? `Open about ${left} more days.` : 'Closing soon.'}); }
  return out; }

/* ------------------------------------------------------------------ the fights to watch again */
const fixFights = g => { const R = R_(g); return R.bossFights || (R.bossFights = {n: 0, list: [], great: []}); };
/* a boss fight noted where it is settled: what fought what, where, how it ended (a note, never the whole fight; the
   party as names, callings and levels) */
export function noteBoss(g, e){ if (!R_(g)) return null; const F = fixFights(g), o = e.o || {};
  const party = (o.party || (e.names || []).map(n => g.heroes[n] ? {name: n, cls: g.heroes[n].cls, lv: g.heroes[n].lv || 1} : null).filter(Boolean)).slice(0, BEAST.field).map(p => ({name: p.name, cls: p.cls, lv: p.lv || 1, sub: p.sub || null, ally: p.ally != null ? p.ally : undefined}));
  const great = !!e.won && (e.tier === 'elder' || e.tier === 'great' || e.k === 'giant');
  const foe = (o.foes || [])[0] || null, giant = e.k === 'giant' && foe ? {spec: foe.spec, bo: foe.bo} : null;
  const n = {id: ++F.n, k: e.k, beast: e.beast || null, giant, day: dayNo(g), won: !!e.won, great, map: o.map || null, land: o.land || e.land || null, lv: o.level || (e.beast ? TIERS[KINDS[e.beast].tier].lv : 40), grade: o.grade || (e.beast ? TIERS[KINDS[e.beast].tier].grade : 6),
    title: o.title || (e.k === 'giant' ? 'A GIANT BEYOND THE LAIR' : 'A GREAT BEAST AT BAY'), sub: o.sub || (e.beast ? `${cap1(KINDS[e.beast].name)}${e.where ? `, near ${e.where}` : ''}` : null), party, squads: e.squads || null, host: e.host || null, seed: (o.seed || hashSeed('bossnote', F.n)) >>> 0};
  F.list.push(n); if (F.list.length > HUNT.keep) F.list.splice(0, F.list.length - HUNT.keep);
  if (great) F.great.push(n);
  return n; }
/* the list to watch: the last ten newest first, then the great ones no longer among them */
export function bossFights(g){ const F = (R_(g) || {}).bossFights || {list: [], great: []}, last = F.list.slice().reverse(), ids = new Set(last.map(e => e.id));
  return {last, great: F.great.filter(e => !ids.has(e.id)).reverse()}; }
export const bossLine = e => `${e.sub || e.title}${e.squads ? ` (${e.squads.join(', ')})` : e.host ? ` (with ${e.host})` : ''}.`;

/* the policing's reads */
export function huntFaults(g){ const out = [], B = R_(g) && R_(g).beasts, F = (R_(g) || {}).bossFights;
  if (B && B.hunt){ const b = beastById(g, B.hunt.id); if (b && !b.gone && !b.hunted && !B.hunt.noCo && !B.hunt.dest) out.push(`a hunt in hand for beast ${b.id} that is not marked hunted`);
    if (B.hunt.noCo && !(B.hunt.called || []).length) out.push('squads sent alone with no squad'); }
  if (F){ if (F.list.length > HUNT.keep) out.push('more boss fights kept than ten'); for (const e of F.list.concat(F.great)) if (!e.party || !e.party.length) out.push(`boss fight ${e.id} with nobody in it`); }
  return out; }

export const HUNT_TIPS = {
  huntBoard: {title: 'The hunts board', what: 'Every great beast roaming the realm, every Hollow Rift open and a giant waiting beyond a lair, with where each is.', forWhat: 'One place to find the realm\'s biggest fights without hunting round the map.', how: 'HUNTS on the realm card (or GUILD, then HUNTS). Tap a beast for its card and its buttons, MAP to glide the map there; a posted hunt opens the waiting room. Below them, the boss fights to watch again.', page: 'hunts'},
  sendCompany: {title: 'Send the Company', what: 'The Company takes up the hunt: once it has rested it travels to the village nearest the beast and fights it there.', forWhat: 'A beast can be hunted wherever the Company is; it need not wait for the beast to come near.', how: 'On the beast\'s card: pick any squads to ride ahead with it, then SEND THE COMPANY.', page: 'hunts'},
  sendSquads: {title: 'Squads on a hunt', what: 'Squads with three fit heroes ride to the beast\'s village by the roads from wherever they are (at home, on the road, or once a dungeon is done) and fight beside the Company, or on their own.', forWhat: 'More hands against a beast: each party helps, less than the last.', how: 'Tap a squad on the beast\'s card to pick it (as many as the field holds), then SEND THE COMPANY, or SEND THE SQUADS to hunt it without the Company. Each squad\'s line says where it rides from and how long it takes.', page: 'hunts'},
  squadWay: {title: 'A squad\'s way to a hunt', what: 'Where a squad rides from: the hall, the road it was on (turned back or pressing on, whichever is sooner), the dungeon it is in once its contract is done, or with the Company when it is within a few hours of it.', forWhat: 'Nobody appears anywhere without travelling: a squad out on its order still comes, by the roads, and arrives when the road says.', how: 'Read on the beast\'s card and in the waiting room. A squad recalled for a raid, with the warband, holding a town or on an urgent notice does not come.', page: 'hunts'},
  huntRoom: {title: 'A waiting room of the guild\'s own', what: 'The Company\'s hunt listed in the Party Finder\'s waiting room for a day or so while other guilds\' parties join, then it sets out with them.', forWhat: 'Other guilds\' heroes beside the Company; the head goes to the guild whose heroes do the most harm, but the great beast\'s is always the guild\'s.', how: 'On the beast\'s card: OPEN A WAITING ROOM, PUBLIC (any guild but a Nemesis) or BY INVITE (allies and friends). Watch who joins under HEROES, FINDER, THE WAITING ROOM.', page: 'hunts'},
  huntOdds: {title: 'Their strength', what: 'How strong the hunters are beside the beast, by their levels, callings, gear and skills: far outmatched, outmatched, an even match, the stronger side, much the stronger side.', forWhat: 'To judge how many to send: every party joining makes them stronger, each by less than the one before. The hunt itself is fought, and how they fight decides it.', how: 'Pick squads on the beast\'s card and read the line change. The beast grows a little with every party in the fight.', page: 'hunts'},
  huntsChip: {title: 'Hunts from the map', what: 'A chip on the realm card and the Company\'s card whenever a great beast roams, a giant waits or a hunt is posted; a dot on it when a beast is within the Company\'s reach and free to hunt, or another guild\'s hunt is open to join.', forWhat: 'The realm\'s biggest fights one tap from the map.', how: 'Tap HUNTS on the realm card. The sheet says first what you can do now, then the beasts nearest the Company, the hunts posted, the Rifts and giants, and the fights to watch again.', page: 'hunts'},
  huntRoaming: {title: 'Roaming near', what: 'Every great beast in the realm, nearest the Company first: its tier, where it haunts, the hours by the roads for the Company, how long it stays, who else hunts it and how strong the Company is beside it.', forWhat: 'To see which beast to go after, and how soon the Company could be there.', how: 'Tap a beast for its card: SEND THE COMPANY, pick squads to send, or open a waiting room. MAP glides the realm map to it.', page: 'hunts'},
  huntPosted: {title: 'Hunts posted', what: 'The hunts listed in the Party Finder\'s waiting room: the guild\'s own and those other guilds post, with who hosts, when each sets out and who has joined.', forWhat: 'To join another guild\'s hunt, or see who has come to the guild\'s.', how: 'Tap a hunt to open the waiting room, where the Company or a squad joins it. The guild posts its own from a beast\'s card: OPEN A WAITING ROOM.', page: 'hunts'},
  bossFights: {title: 'Boss fights to watch again', what: 'The last ten fights with a great beast or a giant the guild had a hand in, and the great ones (an elder beast, the dragon or a giant brought down) kept for good.', forWhat: 'To see a great fight again, as it happened.', how: 'GUILD, then HUNTS, then WATCH on a fight. It plays from its start and ends as it did; watching changes nothing.', page: 'hunts'}};

/* ------------------------------------------------------------------ the waiting room of a hunt of ours (the owner, 14 Dec:
   "yes add late join, but also allow invite of other guilds like what a true waiting room is", then "Add all three":
   arrival times, a suggested lineup he still chooses, standing allies) */
/* standing allies: each guild keeps how often it has hunted beside the «G» and how often either left the other hanging
   (pulled out of a hunt it had joined); both sides by the same rule */
const rec = q => q ? (q.huntRec || (q.huntRec = {with: 0, hang: 0})) : null;
export function huntWith(q){ const R = rec(q); if (R) R.with++; }
export function huntHang(q){ const R = rec(q); if (R) R.hang++; }
/* a guild's own answer to the «G»'s invite to its hunt, decided by its needs, its gear and how it stands with the «G»:
   {score, why} (why null: it accepts) */
function answer(g, q, b, H){ const t = g.clock || 0, R = rec(q), lv = TIERS[b.tier].lv, top = topLv(g, q), ally = isAlly(g, q.id), sets = (H.room && H.room.sets) || H.start || t;
  const score = (q.stand || 0) + (ally ? HUNT.room.ally : 0) + HUNT.room.with*Math.min(5, R.with) - HUNT.room.hang*Math.min(4, R.hang) + (top < lv + 2 ? HUNT.room.need : 0);
  let why = null;
  if ((q.heroes || []).length < 3) why = 'Too few heroes to spare a party.';
  else if (standWord(q.stand || 0) === 'Nemesis') why = 'They count the «G» their Nemesis.';
  else if (top < lv - HUNT.room.lv) why = `Their best are about level ${Math.round(top)}, too green for a level ${lv} beast.`;
  else if (q.trip && q.trip.end > sets) why = `Out on a run; back in about ${Math.max(1, Math.round((q.trip.end - t)/HOUR))} h, after the hunt sets out.`;
  else if (rankIndex(q.rank || 'F') >= rankIndex(TIERS[b.tier].rank) + HUNT.room.small) why = `Small game for a rank ${q.rank} guild: nothing they need from it.`;
  else if (score < HUNT.room.friend) why = R.hang && score + HUNT.room.hang*Math.min(4, R.hang) >= HUNT.room.friend ? 'They remember a hunt with the «G» where one side was left hanging.' : `Not warm enough toward the «G» yet (${standWord(q.stand || 0)}).`;
  return {score, why}; }
const roomLeft = (g, H) => BEAST.field - (H.noCo ? 0 : fitCo(g).length) - (H.called || []).reduce((a, s) => a + s.names.length, 0) - (H.allies || []).reduce((a, x) => a + x.heroes.length, 0);
const fighting = g => { const T = R_(g) && R_(g).trip; return !!(T && T.hunt && T.hunt.k === 'beast'); };
/* every guild against the room, for its INVITE list: {id, name, lv, ally, stand, ok, why, hours, pick, asked}. Nothing
   hidden: a guild that would not come says why; the best few are marked as suggested, and only he invites */
export function huntInviteChoices(g){ const B = fixBeasts(g), H = B && B.hunt, b = H && beastById(g, H.id); if (!H || !H.room || !b) return [];
  const t = g.clock || 0, inIt = new Set((H.allies || []).map(x => x.id)), asked = H.asked || {};
  const out = rivals(g).filter(q => q.alive && !q.cult && !inIt.has(q.id)).map(q => { const A = answer(g, q, b, H);
    return Object.assign({id: q.id, name: q.name, lv: Math.round(topLv(g, q)), ally: isAlly(g, q.id), stand: standWord(q.stand || 0), score: A.score, hours: Math.max(0, Math.round((H.room.sets - t)/HOUR)), with: rec(q).with},
      asked[q.id] ? {why: `Asked already: ${asked[q.id]}`, asked: true} : A.why ? {why: A.why} : {ok: true}); })
    .sort((a, c) => (!!c.ok - !!a.ok) || c.score - a.score || a.id - c.id);
  let left = roomLeft(g, H); for (const o of out){ if (!o.ok || left < 2 || (H.allies || []).length + out.filter(z => z.pick).length >= HUNT.room.guests) break; o.pick = true; left -= 4; }
  return out; }
/* INVITE: the guild answers now, yes or no with its reason; null when it joins, else the words of its answer */
export function huntInvite(g, id){ const B = fixBeasts(g), H = B && B.hunt, b = H && beastById(g, H.id); if (!H || !H.room || !b) return 'Only a hunt with its waiting room open takes guests.';
  if ((g.clock || 0) >= H.room.sets || fighting(g)) return 'Too late: the hunt has set out.';
  if ((H.allies || []).length >= HUNT.room.guests) return `The room holds ${HUNT.room.guests} other guilds at most.`;
  const room = roomLeft(g, H); if (room < 2) return 'No room: the hunt is full.';
  const q = rivals(g).find(z => z.id === id), c = huntInviteChoices(g).find(x => x.id === id); if (!q || !c) return 'That guild cannot come now.';
  if (!c.ok){ if (!c.asked){ (H.asked || (H.asked = {}))[id] = c.why; feed(g, `${q.name} decline the «G»'s invite to hunt ${beastName(b)}: ${c.why.charAt(0).toLowerCase() + c.why.slice(1)}`, {rival: q.id, beast: b.id}); } return `${q.name} decline: ${c.why}`; }
  const n = Math.min(4, room); H.allies = (H.allies || []).concat([{id: q.id, name: q.name, heroes: allyFighters(g, q, n), room: true, asked: true}]);
  feed(g, `${q.name} accept the «G»'s invite to hunt ${beastName(b)}: ${n} of theirs will be at ${placeName(b.near)} when it sets out.`, {rival: q.id, beast: b.id, good: true}); return null; }
/* a guest guild taken back out of the room (before it sets out): it goes, and remembers being asked then dropped */
export function huntUninvite(g, id){ const B = fixBeasts(g), H = B && B.hunt; if (!H || !H.room) return 'That hunt has gone.'; if ((g.clock || 0) >= H.room.sets || fighting(g)) return 'Too late: the hunt has set out.';
  const x = (H.allies || []).find(z => z.id === id); if (!x) return 'That guild is not in it.'; H.allies = H.allies.filter(z => z !== x); huntHang(rivals(g).find(z => z.id === id));
  feed(g, `${x.name} leave the «G»'s hunt; they will remember it.`, {rival: id}); return null; }
/* the squads against a hunt of ours, for its ADD SQUAD list (late join included): as waitroom.js squadOptions */
const planned = (g, H) => H.start || (H.room && H.room.sets) || null;
const lateBy = (g, H) => { const p = planned(g, H); return p != null ? p + HUNT.late*HOUR : (g.clock || 0) + 3*DAY; };
export function huntSquadOptions(g){ const B = fixBeasts(g), H = B && B.hunt, b = H && beastById(g, H.id); if (!H || !b) return [];
  const t = g.clock || 0, dest = H.dest || b.near, at = placeName(dest), p = planned(g, H), room = roomLeft(g, H), inIt = new Set((H.called || []).map(s => s.id)), ok = new Map(waysTo(g, dest, {by: lateBy(g, H)}).map(W => [W.q.id, W]));
  const out = fixSquads(g).list.map(q => { const hs = q.members.map(m => g.heroes[m]).filter(Boolean);
    const o = {id: q.id, name: q.name, n: hs.length, lv: Math.round(hs.reduce((a, h) => a + (h.lv || 1), 0)/Math.max(1, hs.length)), heal: hs.some(h => fills(h.cls, 'healer'))};
    if (inIt.has(q.id)){ const T = huntTripOf(q); return Object.assign(o, {joined: true, hours: T ? Math.max(0, Math.round((T.arrive - t)/HOUR)) : null, why: T && T.arrive > t ? `Riding to ${at}, there in about ${Math.max(1, Math.round((T.arrive - t)/HOUR))} h.` : `Waiting at ${at}.`}); }
    if (fighting(g)) return Object.assign(o, {why: 'Too late: the fight has begun.'});
    if (room < 3) return Object.assign(o, {why: 'No room: the hunt is full.'});
    const W = ok.get(q.id); if (W) return Object.assign(o, {ok: true, n: Math.min(W.fit.length, room), hours: Math.max(1, Math.round((W.arrive - t)/HOUR)), way: W.word}, p != null && W.arrive > p ? {late: true} : {});
    return Object.assign(o, {why: notFreeWhy(g, q, at, p != null ? `within ${HUNT.late} hours of the fight's start` : 'in time')}); });
  const pick = new Set(suggestSquads(out, room)); for (const o of out) if (pick.has(o.id)) o.pick = true;
  return out; }
/* ADD a squad to a hunt of ours, late or not: it rides for the beast's village; a late one pushes the fight back to its
   arrival (a day at most), so it catches up there */
export function huntAddSquad(g, qid){ const B = fixBeasts(g), H = B && B.hunt, b = H && beastById(g, H.id); if (!H || !b) return 'That hunt has gone.';
  if (fighting(g)) return 'Too late: the fight has begun.'; const room = roomLeft(g, H); if (room < 3) return 'No room: the hunt is full.';
  const dest = H.dest || b.near, W = waysTo(g, dest, {by: lateBy(g, H)}).find(z => z.q.id === qid); if (!W) return 'That squad could not be there in time.';
  const t0 = g.clock || 0, p = planned(g, H), late = p != null && W.arrive > p, party = W.fit.slice(0, room);
  const T = setWay(g, W, dest, party, hashSeed('huntsquad', qid, t0 | 0) >>> 0, Math.max(W.arrive, p || 0) + HUNT.wait*DAY);
  H.called = (H.called || []).concat([Object.assign({id: qid, name: W.q.name, names: party.slice(), way: W.word, arrive: T.arrive}, late ? {late: true} : {})]); H.squads = true; H.pre = true; H.pick = (H.pick || []).concat([qid]);
  if (late){ if (H.start) H.start = T.arrive; if (H.room && !H.start) H.start0 = Math.max(H.start0 || 0, T.arrive);
    const C = R_(g).trip; if (H.start && C && C.phase === 'home' && C.place === dest) C.readyAt = Math.max(C.readyAt || 0, H.start); }
  if (H.start && H.dest) squadsWait(g, H.called, dest, H.start + HOUR);
  feed(g, late ? `${says(W.q.name, 'rides')} ${W.word} for ${placeName(dest)}, late for the hunt of ${beastName(b)}: the others wait for them there, about ${Math.max(1, Math.round((T.arrive - t0)/HOUR))} hours.` : `${says(W.q.name, 'rides')} ${W.word} for ${placeName(dest)} to hunt ${beastName(b)}.`, {squad: qid, beast: b.id});
  return null; }
/* LEAVE: a squad called back out of a hunt of ours before the fight */
export function huntDropSquad(g, qid){ const B = fixBeasts(g), H = B && B.hunt; if (!H) return 'That hunt has gone.'; if (fighting(g)) return 'Too late: the fight has begun.';
  const s = (H.called || []).find(z => z.id === qid); if (!s) return 'That squad is not in it.'; if (H.noCo && H.called.length === 1) return 'It is the last squad in a hunt without the Company; call off the hunt instead.';
  H.called = H.called.filter(z => z !== s); H.pick = (H.pick || []).filter(z => z !== qid); const q = fixSquads(g).list.find(z => z.id === qid), T = huntTripOf(q);
  if (q && q.huntNext && !(q.trip && q.trip.hunt)) q.huntNext = null; else if (T) homeFrom(g, q, Math.min(T.done, (g.clock || 0) + 2*HOUR));
  if (H.noCo) H.start = Math.max(g.clock || 0, ...H.called.map(z => { const Tz = huntTripOf(fixSquads(g).list.find(y => y.id === z.id)); return Tz ? Tz.arrive : 0; }));
  feed(g, `${says(s.name, 'leaves')} the hunt and ${does(s.name, 'makes')} for home.`, {squad: qid}); return null; }
