/* Who comes with the Company (438; the user, 26 Dec: "always offer me the choice to invite if the dungeon allows it",
   "be able to invite own guild too", "any choice type of button should be a toggle in case i want to undo what i
   selected ... as long as its not an instant type of thing"; and 12 Dec: "there can be suggested for these, but always
   allow me to choose").
     - Every dungeon page has WHO COMES WITH YOU: the guilds Friendly or allied and the guild's own squads in one list,
       each with its level, how far it is, what it would leave undone, or why it cannot come. A tap asks a party along, the
       next tap calls it off, until the Company goes in.
     - While the Company rests a pick costs nothing: the parties set out when it does (bringDepart), each by the roads from
       where it is (a guild by planHeldTrip, a squad by squadway.js setWay); picked on the road, or a squad already out on
       the roads, at once. The first there
       wait at the mouth, the Company too, and all go in together (sim/parties.js). For a party picked by hand it waits `wait`
       hours at most (447; Alastair, 27 Dec, of the 6 it was: "6 hours is short", then yes to two days), camped at the mouth
       (T.waits, sim/trip.js partyAt), each row saying how long that would be; for one the Steward asked himself (B.by) `ask`
       hours; `grace` more for one held up on the road (bringWaits).
     - Called off on the road, a guild turns for home and thinks no less of the guild; a squad turns back to its own work.
     - A large dungeon raises one card as the Company sets out, with the parties the Steward would ask (ASK ME); nothing is
       sent but by a tap, and a no, or no answer, is a no for that run. Under THE STEWARD'S CALL he asks one himself.
     - Not in a quest's own dungeon (its own people are the party there), nor where a guild raid is set.
   R.bring: {site, picks: ['g12', 'sq3'], out (set off), ask: [keys] | null, no (answered), since}.
   `roomFor` says how many parties a dungeon takes: a dungeon that needs two of them reads the same list. No dice. */
import { HOUR, DAY, GRADES, dayNo, siteById, siteLevel, blocked, xpUnit, xpShare, gainXp } from './realm.js';
import { rankIndex } from './ranks.js';
import { pathBetween, legHours, companyPlace, setNext } from './company.js';
import { withNights, nightLegs, hourOfClock, legAt } from './travel.js';
import { avgLv, freeFirst, inTime, partyOf, planHeldTrip, routeLen, spareParty, standWord, tripsOf } from './rivals.js';
import { fixTogether, isAlly } from './together.js';
import { fixSquads, recall } from './squads.js';
import { waysTo, setWay, huntTripOf, homeFrom, notFreeWhy } from './squadway.js';
import { orderOf } from './muster.js';
import { questOpts } from './questdungeons.js';
import { isHealer, isTank } from './classes.js';
import { isAurora, auroraUp } from './northspecial.js';
import { callsMode, noteSaid } from './callboard.js';
import { mid, says } from './squadnames.js';
import { hashSeed } from './rng.js';
import { largeSite } from './trip.js';

export const BRING = {rank: 'D', stand: 20, lv: 6, allyLv: 8, over: 20, wait: 48, ask: 6, grace: 3, undo: .25, party: 5, stay: 7, most: [1, 2]};      // other guilds come from this rank (own squads always); the standing a guild needs (Friendly); how many levels under the dungeon's a guild or squad may be, and an ally (beside a Company of its level they hold their own; further under they are only carried), and how far over a guild still bothers to come; hours behind the Company a party picked by hand may be, one the Steward asks himself, and how much longer it waits for one held up on the road; within how much of an hour a squad turned off its road simply goes on as it was; heroes a squad brings; days a squad would stay; parties in an ordinary dungeon and a large one
const R_ = g => g && g.realm;
const rivals = g => ((R_(g).rivals || {}).list || []);
const guildOf = (g, k) => k[0] === 'g' ? rivals(g).find(q => q.id === +k.slice(1)) || null : null;
const squadOf = (g, k) => k[0] === 's' ? fixSquads(g).list.find(q => q.id === +k.slice(2)) || null : null;
const nameOf = (g, k) => (guildOf(g, k) || squadOf(g, k) || {name: 'a party'}).name;
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const hrs = h => { const n = Math.max(1, Math.round(h)); return `${n} hour${n === 1 ? '' : 's'}`; };
const list = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`;
const clock = g => g.clock || 0;
export const roomFor = site => BRING.most[largeSite(site) ? 1 : 0];

/* why nobody can be asked along to a dungeon, or null */
export function bringWhy(g, siteId){ const s = siteById(siteId), T = R_(g).trip, G = (R_(g).graid || {}).plan;
  if (!s) return 'that dungeon is not known';
  if (questOpts(g, s)) return 'a quest\'s own dungeon, where the Company goes with the people of the quest and nobody else';
  if (G && G.site === siteId) return 'a guild raid is set here, with its parties chosen';
  if (T && T.site === siteId && T.phase === 'delve') return 'the Company is inside already';
  return blocked(g, s) || null; }
/* who chose the parties: the hours the Company waits for them (a save before 447 has no `by`: his own pick, as waited for) */
const waitOf = B => B && B.by === 'steward' ? BRING.ask : BRING.wait;
/* the Company's way there: {at (clock it arrives), dep (when a party asked at home sets out: with the Company), road (on its way now)} */
function coWay(g, siteId){ const T = R_(g).trip, t = clock(g);
  if (T && T.site === siteId && T.phase === 'out') return {at: T.end, dep: t, road: true};
  const from = companyPlace(g) || 'hall', P = pathBetween(from, siteId, g), at = Math.max(t, (T && T.phase === 'home' && T.readyAt) || t);
  return {at: at + (P ? legHours(g, withNights(P, hourOfClock(at))) : 6)*HOUR, dep: at, road: false, from}; }
/* a party the wait cannot reach: how far it is, when the Company would be there and how long it waits (447, Alastair: "what
   does in time mean why is there a limit"). The level stands in the row's name line, so no reason here says it again */
const farWords = hours => `about ${hrs(hours)} away, and the Company waits ${BRING.wait/24} days there at most`;
/* a way in that would be shut before a late party is there (a Rift, a short-lived place, the lights' vault): no waiting for them */
const shutBy = (g, s, at) => !inTime(s, at + GRADES[s.grade].floors*.6*HOUR) || (isAurora(s) && !auroraUp(g, at)) ? 'the way in would be shut before they got there' : null;
/* what a squad would leave undone, in words */
const LEAVES = {guard: 'would leave the hall\'s guard', train: 'would put off its training', bestiary: 'would put off its hunting', roads: 'would put off its work on the roads', follow: 'would leave the Company\'s shadow'};
const thin = g => { const P = R_(g).raids || {}; return !!(P.plan || P.live); };
/* everyone who could come: [{key, own, name, ally, lv, n, cls, hours, waits, can, why, word, picked}], those who can first;
   waits: the hours the Company would stand at the mouth for them. slack: hours more, for a pick already made (bringDepart) */
export function bringChoices(g, siteId, slack = 0){ const s = siteById(siteId); if (!s) return [];
  const t = clock(g), lv = siteLevel(g, s), W = coWay(g, siteId), by = W.at + (BRING.wait + slack)*HOUR, late = at => Math.max(0, at - Math.max(t, W.at))/HOUR, B = bringAt(g, siteId), out = [];
  for (const q of rivals(g)){ const ally = isAlly(g, q.id); if (!q.alive || q.cult || (!ally && (q.stand || 0) < BRING.stand)) continue;
    const key = 'g' + q.id, picked = !!(B && B.picks.includes(key)), sent = picked && B.out, T = sent && q.trip && q.trip.end > t ? q.trip : null, P = T ? partyOf(q, T) : spareParty(q, t), L = Math.round(avgLv({heroes: P.length ? P : q.heroes || []})), away = tripsOf(q).filter(x => x.end > t);      /* (the party that would come, out of a guild with several: 440) */
    const hours = T ? (T.start - t)/HOUR + T.oh : nightLegs(routeLen(q, s), hourOfClock(W.dep)).hours, there = (T ? t : W.dep) + hours*HOUR, waits = late(there);      /* (at home, it sets out when the Company does) */
    const why = sent ? null : rankIndex(R_(g).rank || 'F') < rankIndex(BRING.rank) ? 'other guilds join the Company from rank D' : P.length < 3 ? away.length ? `out on ${away.length > 1 ? 'runs' : 'a run'} of its own, home in about ${hrs((Math.min(...away.map(x => x.end)) - t)/HOUR)}` : 'too few heroes fit to send a party'
      : ((R_(g).raids || {}).plan || {}).by === q.id ? 'its heroes are kept at home' : lv - L > (ally ? BRING.allyLv : BRING.lv) || rankIndex(q.rank || 'F') + 2 < s.grade ? 'too green for this dungeon' : L - lv > BRING.over ? 'they have far harder work to do' : there > by ? farWords(hours) : waits > 0 ? shutBy(g, s, there) : null;
    out.push({key, own: false, ally, name: q.name, col: ((q.banner || {}).cols || ['#8a8a8a'])[0], stand: q.stand || 0, lv: L, n: Math.min(4, P.length || (q.heroes || []).length), hours: Math.max(0, hours), waits, can: !why, why, word: ally ? 'an ally' : `${standWord(q.stand || 0)} to the guild`, picked}); }
  let ways = []; try { ways = waysTo(g, siteId, {}); } catch (e){ ways = []; }
  for (const q of fixSquads(g).list){ const key = 'sq' + q.id, T = huntTripOf(q), picked = !!(B && B.picks.includes(key)), sent = picked && !!(T && T.bring === siteId), w = ways.find(z => z.q.id === q.id);
    const names = sent ? T.party : w ? bestOf(g, w.fit) : q.members.filter(n => g.heroes[n]), L = names.length ? Math.round(names.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/names.length) : 1, arrive = sent ? T.arrive : w ? w.arrive : null, there = arrive == null ? null : arrive + (!sent && w.kind === 'hall' ? W.dep - t : 0), waits = there == null ? 0 : late(there), ord = orderOf(q);
    const why = sent ? null : !w ? low(notFreeWhy(g, q, s.name, 'in time')) : q.raidCall ? 'kept home to hold the hall against raiders' : lv - L > BRING.lv ? 'too green for this dungeon' : there > by ? farWords((arrive - t)/HOUR) : waits > 0 ? shutBy(g, s, there) : null;
    const word = sent ? 'riding with you' : !w ? '' : `${w.kind === 'after' ? 'comes once its own contract is done' : w.kind === 'road' ? 'would turn from the road' : LEAVES[ord] || 'would put off its next contract'}${thin(g) && w.kind === 'hall' ? '; raiders are expected, and the hall would be thinner' : ''}`;
    out.push({key, own: true, squad: q.id, name: q.name, col: null, lv: L, n: names.length, names, hours: arrive == null ? null : Math.max(0, (arrive - t)/HOUR), waits, can: !why, why, word, picked, way: w}); }
  return out.sort((a, b) => (b.picked - a.picked) || (b.can - a.can) || (a.own - b.own) || (!!b.ally - !!a.ally) || (b.stand || 0) - (a.stand || 0) || b.lv - a.lv || (a.key < b.key ? -1 : 1)); }
const low = s => (s ? s.charAt(0).toLowerCase() + s.slice(1).replace(/\.$/, '') : s);
/* a squad's party: someone who heals and someone who holds the front first, then the strongest */
function bestOf(g, names){ const H = names.filter(n => g.heroes[n]).sort((a, b) => (g.heroes[b].lv || 1) - (g.heroes[a].lv || 1) || (a < b ? -1 : 1)), first = f => H.find(n => f(g.heroes[n]));
  return [...new Set([first(isHealer), first(isTank), ...H].filter(Boolean))].slice(0, BRING.party); }

/* the invites that stand for a dungeon, or null */
export const bringAt = (g, siteId) => { const B = R_(g) && R_(g).bring; return B && B.site === siteId ? B : null; };
/* a party asked along waits at home for the Company to set out (sim/rivals.js rivalsHour, sim/squads.js squadsHour) */
export const promised = (g, key) => { const B = R_(g).bring; return !!(B && !B.out && B.picks.includes(key)); };
const drop = (g, B, key) => { B.picks = B.picks.filter(k => k !== key); if (!B.picks.length && !B.no && !B.ask) R_(g).bring = null; };
/* a guild's joint run hosted from the waiting room there already counts as one of the parties (sim/waitroom.js) */
export const hostedAt = (g, siteId) => { const L = ((R_(g).together || {}).room || []).find(z => z.k === 'joint' && z.site === siteId && (z.host === 'us' || z.ours.company)); return L ? [L.host === 'us' ? L.pname : L.name].concat((L.guests || []).map(x => x.name)) : []; };

/* those coming, by name: '' when nobody is */
export const bringNames = (g, siteId) => { const B = bringAt(g, siteId); return list((B ? B.picks.map(k => nameOf(g, k)) : []).concat(hostedAt(g, siteId))); };

/* a party already on its road there (a squad found out on the roads makes for the mouth as soon as it is asked) */
const onWay = (g, B, key) => { const q = guildOf(g, key), T = q ? q.trip : huntTripOf(squadOf(g, key)); return !!(T && T.bring && (q ? T.site : T.bring) === B.site && T.rc == null); };
/* INVITE and CALL OFF: the same button. Returns what to say */
export function toggleBring(g, siteId, key){ const s = siteById(siteId), R = R_(g), T = R.trip, t = clock(g); let B = bringAt(g, siteId);
  if (B && B.picks.includes(key)){ const nm = nameOf(g, key), away = onWay(g, B, key); turnBack(g, key, siteId); drop(g, B, key);
    return key[0] === 'g' ? `${nm} ${away ? 'turn for home, and think no less of the guild' : 'are no longer asked along'}.` : `${says(nm, away ? 'goes back to other work' : 'is no longer asked along')}.`; }
  const why = bringWhy(g, siteId); if (why) return `Nobody can come: ${why}.`;
  const C = bringChoices(g, siteId).find(c => c.key === key); if (!C || !C.can) return C ? `${C.name}: ${C.why}.` : 'They cannot come.';
  const held = (B ? B.picks.length : 0) + hostedAt(g, siteId).length, most = roomFor(s); if (held >= most) return most === 1 ? 'One party beside the Company here. Call the other off first.' : 'Two parties at most beside the Company here. Call one off first.';
  const road = !!(T && T.site === siteId && T.phase === 'out');
  if (!B){ if (R.bring) clearBring(g); if (!road && !(R.next && R.next.place === siteId)) setNext(g, siteId, true); B = R.bring = {site: siteId, picks: [], out: road, since: t}; }
  B.picks.push(key); B.ask = null; delete B.by;
  if (road || (C.own && C.way.kind !== 'hall')){ if (road) B.out = true; if (!send(g, B, C, road ? T.end : t)){ drop(g, B, key); return `${C.name} cannot set out now.`; }
    return C.own && C.way.kind === 'after' ? `${C.name} will come, straight from the contract in hand.` : `${C.own ? says(C.name, 'sets') : C.name + ' set'} out for ${s.name}: about ${hrs(C.hours)}.`; }
  return `${C.name} will come. ${T && T.phase === 'home' ? 'They set out when the Company does.' : 'They set out when the Company turns that way.'}`; }
/* one party on its road */
function send(g, B, C, at){ const t = clock(g);
  if (C.own){ if (!C.way) return false; const Tr = setWay(g, C.way, B.site, C.names.slice(), hashSeed('bringsquad', C.squad, t | 0) >>> 0, t + BRING.stay*DAY, {bring: B.site, before: C.way.kind === 'hall' || C.way.kind === 'after' ? null : squadOf(g, C.key).trip, asked: t}); return !!Tr; }
  const q = guildOf(g, C.key); if (!q) return false; if (q.trip && q.trip.end <= t) q.trip = null; else freeFirst(q, t);
  const n = ++fixTogether(g).n, Tr = planHeldTrip(g, q, B.site, at, n); if (!Tr) return false; Tr.joint = n; Tr.bring = true; Tr.hold = Math.max(Tr.hold, 1); return true; }
/* a party called off: a guild on the road out turns there and goes back the way it came (as sim/warband.js rivalCall); a squad too */
function turnBack(g, key, siteId){ const t = clock(g), q = guildOf(g, key), sq = squadOf(g, key);
  if (q && q.trip && q.trip.bring && q.trip.site === siteId){ const T = q.trip, tt = (t - T.start)/HOUR; T.joint = 0; T.bring = false;
    if (tt < T.oh){ const a = legAt(T.lo, tt/Math.max(.01, T.oh)); Object.assign(T, {rc: tt, rcF: a.l, rcM: a.mode, end: t + (t - T.start)}); }
    else { T.lost = true; T.end = Math.min(T.end, t + T.oh*HOUR); T.hold = tt - T.oh; T.ih = 0; } }
  if (sq){ const T = huntTripOf(sq); if (!T || T.bring !== siteId) return; if (T === sq.huntNext) sq.huntNext = null; else if (T.recalled) return; else if (T.before && t - T.asked < BRING.undo*HOUR){ sq.trip = T.before; } else if (t >= T.arrive || !recall(g, sq, 'called off')) homeFrom(g, sq, t); } }
/* every invite of a run dropped: whoever is on the road turns back */
export function clearBring(g, why){ const B = R_(g).bring; if (!B) return; const A = B.picks.filter(k => onWay(g, B, k)); if (A.length){ for (const k of A) turnBack(g, k, B.site); feed(g, `${list(A.map(k => nameOf(g, k)))} ${A.length > 1 || A[0][0] === 'g' ? 'turn' : 'turns'} for home: ${why || 'the Company is no longer bound there'}.`); }
  R_(g).bring = null; }

/* ------------------------------------------------------------------ the journey (sim/trip.js) */
/* the Company sets out for a contract: the parties asked along set out too; a large dungeon with nobody asked raises the
   card, or the Steward asks a party himself under his own call */
export function bringDepart(g, siteId, arrive){ const R = R_(g), s = siteById(siteId), t = clock(g); let B = R.bring;
  if (B && B.site !== siteId){ clearBring(g); B = null; }
  if (B && B.picks.length){ B.out = true; const C = bringChoices(g, siteId, BRING.grace), gone = [], left = [];
    for (const k of B.picks.slice()){ const c = C.find(z => z.key === k); B.out = false; const ok = c && !bringWhy(g, siteId) && (onWay(g, B, k) || ((c.can || (c.own && c.way)) && send(g, B, c, arrive))); B.out = true; if (ok) gone.push(c.name); else { left.push(`${nameOf(g, k)}${c && c.why ? ` (${c.why})` : ''}`); B.picks = B.picks.filter(z => z !== k); } }
    if (gone.length) feed(g, `${list(gone)} ${gone.length > 1 || B.picks[0][0] === 'g' ? 'set' : 'sets'} out for ${s.name} too, to go in beside the Company.`, {good: true});
    if (left.length) feed(g, `${list(left)} cannot come to ${s.name} after all.`);
    if (!B.picks.length) R.bring = null; return; }
  R.bring = null; if (!largeSite(s) || bringWhy(g, siteId) || hostedAt(g, siteId).length || (R.trip && R.trip.joint)) return;
  const best = suggestBring(g, siteId); if (!best.length) return;
  if (callsMode(g) === 'steward'){ const c = best[0]; if (thin(g) && c.own) return; B = R.bring = {site: siteId, picks: [c.key], out: true, by: 'steward', since: t}; if (!send(g, B, c, arrive)){ R.bring = null; return; }
    const why = `${s.name} is a large dungeon, and they are ${c.own ? 'the best squad free' : c.word}`; noteSaid(g, fixTogether(g), {n: 0, k: 'joint', name: c.name, yes: true, why, day: dayNo(g), at: t});
    feed(g, `The Steward asks ${mid(c.name)} along to ${s.name}: a large dungeon, and they can be there in time.`, {good: true}); return; }
  R.bring = {site: siteId, picks: [], out: true, since: t, ask: best.map(c => c.key)}; }
/* the parties the Steward would ask: the best guild and the best squad that can come, and be there within `ask` hours of the
   Company (one further off is waited for only when it is picked by hand) */
export function suggestBring(g, siteId){ const C = bringChoices(g, siteId).filter(c => c.can && !c.picked && c.waits <= BRING.ask), a = C.find(c => !c.own), b = C.filter(c => c.own && c.way && c.way.kind !== 'after' && !thin(g)).sort((x, y) => y.lv*y.n - x.lv*x.n || x.hours - y.hours)[0]; return [a, b].filter(Boolean).slice(0, roomFor(siteById(siteId))); }
/* the card as the Company sets out: {site, rows} while it waits for an answer, or null */
export function bringAsk(g){ const R = R_(g), B = R && R.bring, T = R && R.trip; if (!B || !B.ask || B.no || !T || T.phase !== 'out' || T.site !== B.site) return null;
  const C = bringChoices(g, B.site), rows = B.ask.map(k => C.find(c => c.key === k)).filter(c => c && (c.can || c.picked)); return rows.length ? {site: siteById(B.site), rows} : null; }
/* GO ALONE: not asked again for this run (the page still offers it) */
export function bringNo(g){ const B = R_(g).bring; if (!B) return; B.ask = null; B.no = true; }
/* the Company at the mouth: who it waits for, or null when all are there (or have been waited for long enough) */
export function bringWaits(g, T){ const B = bringAt(g, T.site); if (!B || !B.out || !B.picks.length || clock(g) >= T.end + (waitOf(B) + BRING.grace)*HOUR) return null; const t = clock(g);
  const late = B.picks.map(k => { const q = guildOf(g, k), sq = squadOf(g, k), Tr = q ? q.trip : sq && huntTripOf(sq); if (!Tr || (q ? Tr.site : Tr.bring) !== B.site || Tr.rc != null || Tr.recalled) return null; const at = q ? Tr.start + Tr.oh*HOUR : Tr.arrive; return at > t ? {name: nameOf(g, k), at} : null; }).filter(Boolean);
  return late.length ? {names: list(late.map(z => z.name)), hours: Math.min(T.end + (waitOf(B) + BRING.grace)*HOUR, Math.max(...late.map(z => z.at)))/HOUR - t/HOUR} : null; }
/* all go in together: the guilds' own trips say so, and whoever never came is let go */
export function bringIn(g, T){ const B = bringAt(g, T.site); if (!B) return; const t = clock(g); B.ask = null;
  for (const k of B.picks.slice()){ const q = guildOf(g, k), sq = squadOf(g, k), Tr = q ? q.trip : sq && huntTripOf(sq), here = Tr && (q ? Tr.site === B.site && Tr.rc == null && Tr.start + Tr.oh*HOUR <= t + 1 : Tr.bring === B.site && !Tr.recalled && !Tr.callHome && Tr.arrive <= t + 1);
    if (!here){ turnBack(g, k, B.site); B.picks = B.picks.filter(z => z !== k); feed(g, `The Company goes in without ${mid(nameOf(g, k))}, who never reached the mouth in time.`); continue; }
    if (q){ const was = Tr.hold; Tr.hold = Math.max(0, (t - Tr.start)/HOUR - Tr.oh); Tr.end += (Tr.hold - was)*HOUR; } }
  if (!B.picks.length) R_(g).bring = null; }
/* the guild's own squads at the mouth, as parties of the run (sim/parties.js): their own gear, levels and perks */
export function bringOwn(g, siteId){ const B = bringAt(g, siteId); if (!B || !B.out) return [];
  return B.picks.map(k => squadOf(g, k)).filter(q => { const T = q && huntTripOf(q); return T && T.bring === siteId && !T.recalled && !T.callHome && T.arrive <= clock(g) + 1; }).map(q => ({id: 'sq' + q.id, name: q.name, own: true, squad: q.id, cols: null,
    heroes: huntTripOf(q).party.filter(n => g.heroes[n] && !(huntTripOf(q).riders || []).includes(n)).map(n => { const h = g.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, xp: h.xp || 0, perks: (h.perks || []).slice(), acumen: h.acumen, traits: h.traits, sq: q.id}; })})).filter(a => a.heroes.length); }

/* the guild's own squads after a run beside the Company (a guild raid's too, sim/guildraid.js): what each hero learned, a
   day's mending for whoever went down, the squad's share of the gold in its own purse, and the road home */
export function ownSettle(g, run, names){ const R = run.result || {};
  for (const [n, gr] of Object.entries(R.squadGrow || {})){ const h = g.heroes[n]; if (!h || gr.xp == null) continue; h.lv = gr.lv; h.xp = gr.xp; h.perks = gr.perks.slice(); if (gr.down) h.injuredUntil = Math.max(h.injuredUntil || 0, clock(g) + DAY); }
  if (!R.squadGrow && names.length){ const lv = (run.ropts && run.ropts.level) || 50, xp = ((R.stats || {}).xp || 0)*xpUnit(lv); R.squadGrow = {};      /* the summary model (time away): the at-level share, as the Company earned */
    for (const n of names){ const h = g.heroes[n]; if (h && xp > 0){ gainXp(h, n, xp*xpShare(h.lv || 1, lv, lv), g); R.squadGrow[n] = {lv: h.lv}; } } }
  for (const [id, gold] of Object.entries(R.squadGold || {})){ const q = squadOf(g, 'sq' + id); if (q){ q.purse = (q.purse || 0) + gold; q.record.gold += gold; } } }
/* a contract ended with parties beside the Company (sim/guild.js settle) */
export function bringSettle(g, run){ const B = R_(g).bring; if (!B || run.squadName || !B.out || B.site !== run.site) return; const own = B.picks.map(k => squadOf(g, k)).filter(Boolean), won = !!(run.result || {}).won, s = siteById(run.site);
  if (own.length && !(run.ropts || {}).graid) ownSettle(g, run, own.flatMap(q => (huntTripOf(q) || {party: []}).party));
  for (const q of own){ if (won) q.record.won++; else q.record.lost++; homeFrom(g, q, clock(g)); }
  if (own.length) feed(g, `${list(own.map(q => q.name))} ${won ? 'fought every floor of' : 'went into'} ${s.name} beside the Company${won ? '' : ' and came out with it'}, and ${own.length > 1 ? 'ride' : 'rides'} for home.`, won ? {good: true} : {});
  R_(g).bring = null; }
/* once an hour (sim/camps.js basesHour): a run that is off lets its parties go; one called home for the hall is said */
export function bringHour(g){ const R = R_(g), B = R.bring, T = R.trip; if (!B) return;
  if (B.out ? !(T && T.site === B.site && (T.phase === 'out' || T.phase === 'delve')) : !(R.next && R.next.place === B.site)){ clearBring(g); return; }
  if (B.out && T.phase === 'out') for (const k of B.picks){ const q = guildOf(g, k), Tr = q && q.trip, there = Tr && Tr.bring && Tr.rc == null ? (clock(g) - Tr.start)/HOUR - Tr.oh : -1; if (there >= 0 && Tr.hold < there + 2){ Tr.end += (there + 2 - Tr.hold)*HOUR; Tr.hold = there + 2; } }      /* (a guild first at the mouth holds there till the Company goes in, however long another party is) */
  if (B.out && T.phase === 'out') for (const k of B.picks.slice()){ const sq = squadOf(g, k), q = guildOf(g, k), Tr = sq ? huntTripOf(sq) : q && q.trip; if (Tr && (sq ? Tr.bring === B.site && !Tr.recalled && !Tr.callHome : Tr.bring && Tr.rc == null)) continue;
    if (sq && !(Tr && Tr.recalled)) homeFrom(g, sq, clock(g));      /* (one called home on the road is walking there already) */
    B.picks = B.picks.filter(z => z !== k); feed(g, `${nameOf(g, k)} will not be at ${siteById(B.site).name} after all: called home.`); }
  if (B.out && !B.picks.length && !B.ask && !B.no) R.bring = null; }
/* the continuity engine's eye */
export function bringFaults(g){ const B = R_(g) && R_(g).bring, out = []; if (!B) return out; if (!siteById(B.site)) out.push(`parties asked along to ${B.site}, not a dungeon`);
  if (new Set(B.picks).size < B.picks.length) out.push('one party asked along twice'); if (B.picks.length > BRING.most[1]) out.push('more parties beside the Company than a dungeon takes'); return out; }
