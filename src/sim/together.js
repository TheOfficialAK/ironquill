/* Guilds together (iq-m5-291, M6.3; the M6 design signed off 13 Nov, docs/designs/m6-design.html, Part 3: choices 13A and
   14A "all as recommended and the additions too", with 8c, the Party Finder's waiting room, in sim/waitroom.js).

   13A Alliances, from rank D. A guild at Friendly standing may offer a pact (a card: SWEAR THE PACT or NOT NOW); the guild
       holds two at most. The offer waits for you two days and then lapses (it may come again in a fortnight); the Steward
       never swears or ends a pact on his own (the user's answer 3 of 14 Nov, A). While a
       pact holds the ally counts the guild an Ally (TOG.floor) and never raids the hall. Allies answer the guild's calls:
         - a raid on the hall: an ally whose party is home and can be at the hall before the raiders sends two to four to
           help hold it (allyDefence, read by sim/vault.js into the raid's defenders);
         - the guild's own raid on a hall: an ally sends up to four to ride in the warband, the takings shared by heads
           (allyRiders, read by sim/warband.js; twelve raiders at most as before);
         - a beast hunt the guild hosts: an ally sends its best to the beast's village (huntAllies, sim/beasts.js);
         - joint runs (sim/waitroom.js).
       Allies call on the guild in turn (a call card: a town to hold against the Cult, a caravan to escort, a joint run in
       the waiting room). A pact's warmth rises with every shared act and falls when a call is declined or lapses, and
       slowly when weeks pass with nothing shared; at nothing the pact sours and ends, the ally's standing falling back.
   14A Joint runs and teamwork events, from rank C:
         - a dungeon cleared together with an ally, every party in at the same mouth (iq-m5-330b), the haul shared by heads (the waiting
           room; played by sim/meet.js and sim/others.js with the ally's real party on its real trip);
         - a town held together against a Cult raid: an ally's scouts bring word a day ahead (a call card); the Company goes
           there and the ally's party rides in; the raid falls there that night and is fought side by side (sim/changes.js
           cultRaids reads cultForced);
         - a caravan escorted together: a merchant asks the guild and an ally to ride with his wagons to the next town; the
           Company's next stop is the caravan's road and the bandits who come for it are fought with the ally's riders
           beside the Company (a road scene, sim/events.js 'jointcaravan');
         - from rank A, a coalition against a Nemesis guild: the guild's allies and any friendly guild who will stand with it
           ride in the warband on the Nemesis's hall (sixteen raiders at most); two coalition wins break the feud: the
           Nemesis loses renown and heroes, falls back to Rival, and a long truce follows (the user's answer 1 of 14 Nov,
           A).
   Hard but fair: nobody is lost; renown from any of it is capped as the raids', hunts' and contracts' own are, so the
   three-month road holds. Every act on its own seeded stream, so a guild with no allies plays exactly as before.
   Saves: g.realm.together starts empty and fills in from rank D.
   State g.realm.together = {pacts: [{id, since, warm, last, shared, cool}], offer, calls: [...], room: [...], n, log: [...],
   decl: {id: day}, coal: {id, wins, since} | null, cult: {place, day, id, by} | null, caravan: {...} | null, next}. */
import { noteRecent } from './recent.js';      // RECENT (iq-m5-334z)
import { rng, hashSeed } from './rng.js';
import { DAY, HOUR, dayNo, rankIndex, siteById, renownFor, rankUp, gradeTop, capRarity } from './realm.js';
import { placeById, PLACES } from './world.js';
import { pathBetween, legHours, placeName } from './company.js';
import { touchRival, standWord, avgLv, rivalSays, rivalDeed, homeHands } from './rivals.js';
import { lootKit } from './items.js';
import { noteRecord } from './warband.js';
import { cultThreat } from './cult.js';
import { whole } from './numfmt.js';
import { stewardCallsHour } from './callboard.js';      // the Steward answering calls under the Charter's CALLS (iq-m5-337a)
import { northOpen, isNorthNode, fixNorth } from './northways.js';      /* the north's together calls (R8 N-TOG) */
import { blightCuts } from './northplaces.js';
import { isAsk, answerAsk, askWould, askCardWords, asksDay, asksHour } from './allyasks.js';
import { sendToCall, callWords2, isCallKind, allyAloneNight } from './callsquads.js';      // any squad of the guild may answer a call (the owner, 16 Dec)      // asks between allies by the pact's warmth (iq-m5-344, 9A)

export const TOG = {
  rank: {pact: 'D', joint: 'C', team: 'C', coal: 'A'},
  max: 2,                                         // pacts held at most (13A)
  offer: {p: .1, days: 2, again: 14, stand: 20, idle: 6},      // a day's chance of an offer; it waits two days; offered again after a fortnight; Friendly standing; days of quiet after a pact ends
  warm: {start: 70, shared: 12, decline: 20, lapse: 10, room: 4, idle: 28, fade: 1, cool: 25, max: 100},      // a call declined, one left unanswered, a listing of theirs gone without the guild; days quiet before it fades, and by how much a day
  floor: 60,                                      // an ally's standing while the pact holds (Ally)
  soured: 28,                                     // where a pact that soured leaves their standing (Friendly at most)
  ended: -10,                                     // the standing lost when you end a pact
  defend: {most: 4, least: 2, p: .85},            // heroes an ally sends to hold the hall when it can be there in time
  ride: {most: 4},                                // heroes an ally sends to ride in the warband
  hunt: {most: 4},                                // heroes an ally sends to a hunt the guild hosts
  call: {p: .14, days: 1.5, gap: 4},              // an ally's call: a day's chance, how long the card waits, days between calls
  open: {p: .5, gap: 1, stand: -20},              // a call from a guild Neutral or better but not an ally (iq-m5-337a, P3): a day's chance, days between, the standing it needs
  hold: {reach: 30},                              // hours the Company may be from the town (an ally alone fights the night for real, iq-m5-411)
  caravan: {pay: 2.4, reach: [5, 30], keep: 3},
  fire: {reach: 30, keep: 4, cuts: 2, under: 4},      // Greyhedge's firebreak held together (R8 N-TOG): the road's hours; days it stands; cuts a held line counts; only while fewer cuts stand   // the merchant's fee in the guild's price scale; the road's hours; days the call stands
  coal: {most: 16, wins: 2, truce: 60, renown: .15, heroes: .2},
  renown: 1,                                      // a held town's renown as the Company's own holding (sim/changes.js), never more
  log: 30};

const R_ = g => g && g.realm;
const rivals = g => ((R_(g).rivals || {}).list || []);
const rivalById = (g, id) => rivals(g).find(z => z.id === id) || null;
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const col = q => ((q && q.banner && q.banner.cols) || ['#8a8a8a'])[0];
const rankOpen = (g, k) => rankIndex((R_(g) && R_(g).rank) || 'F') >= rankIndex(TOG.rank[k]);
export const togetherOpen = (g, k) => !!R_(g) && rankOpen(g, k || 'pact');
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const poss = n => /s$/.test(n) ? n + '\'' : n + '\'s';

export function fixTogether(g){ const R = R_(g); if (!R) return null; const T = R.together || (R.together = {});
  for (const k of ['pacts', 'calls', 'room', 'log']) if (!Array.isArray(T[k])) T[k] = [];
  if (!T.decl || typeof T.decl !== 'object') T.decl = {}; if (!(T.n >= 0)) T.n = 0;
  for (const k of ['offer', 'coal', 'cult', 'caravan', 'fire']) if (T[k] === undefined) T[k] = null;
  T.pacts = T.pacts.filter(p => { const q = rivalById(g, p.id); return q && q.alive; });
  return T; }
const T_ = g => (R_(g) && R_(g).together) || null;
export const pacts = g => ((T_(g) || {}).pacts || []);
export const pactOf = (g, id) => pacts(g).find(p => p.id === id) || null;
export const isAlly = (g, id) => !!pactOf(g, id);
export const allies = g => pacts(g).map(p => rivalById(g, p.id)).filter(q => q && q.alive);
export const WARM_WORD = w => w >= 75 ? 'close' : w >= 50 ? 'steady' : w >= TOG.warm.cool ? 'cooling' : 'souring';
function note(g, e){ const T = fixTogether(g); T.log.push(Object.assign({day: dayNo(g)}, e)); if (T.log.length > TOG.log) T.log.splice(0, T.log.length - TOG.log);
  if (e.record) noteRecord(g, Object.assign({kind: e.k}, e.record)); }

/* ------------------------------------------------------------------ 13A: pacts */
/* who may offer: alive, not the Cult, Friendly or better, three heroes or more, no pact already, not declined lately */
export function mayOffer(g, q){ const T = fixTogether(g), day = dayNo(g);
  return !!q && q.alive && !q.cult && (q.heroes || []).length >= 3 && (q.stand || 0) >= TOG.offer.stand && !isAlly(g, q.id) && !(day < (T.decl[q.id] || -1e9) + TOG.offer.again); }
/* the offer itself, from the day's own stream (togetherDay) */
function offerDay(g, day){ const T = fixTogether(g); if (T.offer || T.pacts.length >= TOG.max || day < (T.quiet || 0)) return;
  const r = rng(hashSeed('pactoffer', g.realm.seed, day)); if (r() >= TOG.offer.p) return;
  const C = rivals(g).filter(q => mayOffer(g, q)).sort((a, b) => (b.stand || 0) - (a.stand || 0) || a.id - b.id).slice(0, 3); if (!C.length) return;
  const q = C[r.int(0, C.length - 1)], t = g.clock || 0;
  T.offer = {id: q.id, name: q.name, at: t, until: t + TOG.offer.days*DAY, stand: q.stand || 0};
  feed(g, `${q.name} send word: they would swear a pact with the «G», to answer each other's calls. Their offer stands two days.`, {rival: q.id, col: col(q), pact: true});
  rivalSays(g, q, 'pact_offer', {}, r); }
/* your answer (the card, or the ALLIES sheet): yes swears it, no lets it go for a fortnight. Returns null or why not */
export function answerPact(g, yes){ const T0 = fixTogether(g), O0 = T0.offer, d0 = O0 ? T0.decl[O0.id] : undefined; const why = answerPact0(g, yes);      /* RECENT (iq-m5-334z): a NOT NOW may be taken up again while their offer stands */
  if (O0) noteRecent(g, {k: 'pact', key: 'pact:' + O0.id + ':' + Math.round(O0.at || 0), title: `A pact offered by ${O0.name}`, text: `${O0.name} sent word: they would swear a pact with the «G», to answer each other's calls. Their offer stood two days.`,
    ans: yes ? (why ? 'SWEAR THE PACT (it could not be sworn)' : 'SWEAR THE PACT') : 'NOT NOW', by: 'you', no: !yes || !!why, ref: {O: Object.assign({}, O0), decl: d0 === undefined ? null : d0}});
  return why; }
function answerPact0(g, yes){ const T = fixTogether(g), O = T.offer; if (!O) return 'No pact is offered.'; const q = rivalById(g, O.id); T.offer = null;
  if (!q || !q.alive) return 'That guild is no more.';
  if (!yes){ T.decl[q.id] = dayNo(g); touchRival(g, q, 0, 'help', 'Their offer of a pact was turned down.');      /* (a refusal costs nothing, iq-m5-334m) */ feed(g, `The «G» thanks ${q.name} and declines the pact for now.`, {rival: q.id, col: col(q)}); return null; }
  if (T.pacts.length >= TOG.max) return `The guild holds ${TOG.max} pacts already: end one first.`;
  return swear(g, q); }
function swear(g, q){ const T = fixTogether(g), day = dayNo(g);
  T.pacts.push({id: q.id, name: q.name, since: day, warm: TOG.warm.start, last: day, shared: 0});
  if ((q.stand || 0) < TOG.floor) touchRival(g, q, TOG.floor - (q.stand || 0), 'help', 'Swore a pact with the «G».');
  rivalDeed(g, q, 'Swore a pact with the «G».', false);
  feed(g, `The «G» and ${q.name} swear a pact: each will answer the other's calls. ${q.name} count the guild an ally now.`, {rival: q.id, col: col(q), good: true});
  note(g, {k: 'pact', id: q.id, name: q.name, record: {name: q.name}}); rivalSays(g, q, 'pact_sworn', {}, rng(hashSeed('pactwall', q.id, day)));
  return null; }
/* the offer lapses unanswered after two days (you were away, or let it be): it may come again in a fortnight */
function offerHour(g){ const T = fixTogether(g), O = T.offer; if (!O || (g.clock || 0) < O.until) return; T.offer = null; T.decl[O.id] = dayNo(g);
  noteRecent(g, {k: 'pact', key: 'pact:' + O.id + ':' + Math.round(O.at || 0), title: `A pact offered by ${O.name}`, text: `${O.name} sent word: they would swear a pact with the «G», to answer each other's calls. Their offer stood two days.`, ans: 'NO ANSWER: IT LAPSED', by: null, no: true, ref: {O: Object.assign({}, O)}});      /* RECENT (iq-m5-334z) */
  const q = rivalById(g, O.id); if (q) feed(g, `${poss(q.name)} offer of a pact lapses unanswered. They may ask again in time.`, {rival: q.id, col: col(q)}); }
/* ending a pact: by your hand (a little standing lost), or soured (warmth spent) */
export function endPact(g, id, why){ const T = fixTogether(g), i = T.pacts.findIndex(p => p.id === id); if (i < 0) return 'There is no pact with that guild.';
  const P = T.pacts[i], q = rivalById(g, id); T.pacts.splice(i, 1); T.quiet = dayNo(g) + TOG.offer.idle; T.decl[id] = dayNo(g);
  if (q){ const was = q.stand || 0, to = Math.min(was, TOG.soured) + (why === 'you' ? TOG.ended : 0); touchRival(g, q, to - was, 'help', why === 'you' ? 'The «G» ended its pact with them.' : 'Their pact with the «G» soured and ended.');
    rivalDeed(g, q, why === 'you' ? 'The pact with the «G» was ended by the «G».' : 'The pact with the «G» soured.', false);
    rivalSays(g, q, 'pact_broken', {}, rng(hashSeed('pactend', id, dayNo(g)))); }
  feed(g, why === 'you' ? `The «G» ends its pact with ${P.name}.` : `The pact with ${P.name} has soured and ended: too many calls unanswered, too long with nothing shared.`, {rival: id, col: col(q), bad: why !== 'you'});
  note(g, {k: 'pactend', id, name: P.name, why, record: {name: P.name, why}}); return null; }
/* a shared act (a call answered, a hunt, a joint run, a hall held, a raid ridden together): warmth, standing, the record */
export function shareWith(g, id, what, o){ const P = pactOf(g, id), q = rivalById(g, id); if (!q) return; o = o || {};
  if (P){ P.warm = Math.min(TOG.warm.max, P.warm + TOG.warm.shared); P.last = dayNo(g); P.shared++; P.cool = false; }
  touchRival(g, q, P ? 2 : (o.d != null ? o.d : 4), 'help', what);
  note(g, {k: 'shared', id, name: q.name, what, record: o.record ? Object.assign({name: q.name, text: what}, o.record) : null}); }
/* a call of theirs declined (by you) or lapsed (unanswered) */
export function declined(g, id, what, lapse, by){ const P = pactOf(g, id), q = rivalById(g, id); if (!q) return;
  if (P){ P.warm -= by != null ? by : lapse ? TOG.warm.lapse : TOG.warm.decline; P.cool = P.warm < TOG.warm.cool; }
  touchRival(g, q, 0, 'help', what);      /* (a call declined or let lapse costs no regard; the pact's warmth still cools, iq-m5-334m) */
  note(g, {k: lapse ? 'lapsed' : 'declined', id, name: q.name, what}); }
/* once a day: the pacts' floor and warmth, souring, the offer, an ally's call, the coalition */
export function togetherDay(g){
  const R = R_(g); if (!R || !R.rank || !togetherOpen(g, 'pact')) return; const T = fixTogether(g), day = dayNo(g);
  for (const P of T.pacts.slice()){ const q = rivalById(g, P.id); if (!q || !q.alive){ T.pacts.splice(T.pacts.indexOf(P), 1); continue; }
    // quiet weeks cool a pact to 'cooling' and no further; only calls turned down or left unanswered can sour and end it
    // (iq-m5-335m, the user's ally soured with nothing ever asked of the guild: a call comes only while the Company rests
    // in a town or the Cult is high, so an ally could sour through no choice of the player's)
    const snubbed = T.log.some(e => e.id === P.id && (e.k === 'declined' || e.k === 'lapsed') && e.day >= (P.since || 0));
    if (day - P.last > TOG.warm.idle){ if (P.warm > TOG.warm.cool) P.warm = Math.max(TOG.warm.cool, P.warm - TOG.warm.fade); }
    if (!snubbed && P.warm < TOG.warm.cool) P.warm = TOG.warm.cool;      /* (a pact soured by quiet weeks alone, before this build, is brought back to cooling) */
    if (P.warm <= 0){ endPact(g, P.id, 'soured'); continue; }
    if (P.warm < TOG.warm.cool && !P.cool){ P.cool = true; feed(g, `The pact with ${P.name} is cooling: answer one of their calls or share a run, or it will sour.`, {rival: P.id, col: col(q), bad: true}); }
    if ((q.stand || 0) < TOG.floor) q.stand = TOG.floor; }      // (the standing an ally keeps while the pact holds)
  offerDay(g, day);
  callDay(g, day);
  openCallDay(g, day);
  coalDay(g, day);
  asksDay(g, day);      // an ally's ask by the pact's warmth, on a stream of its own after every other call (iq-m5-344)
}
/* once an hour: an offer or a call lapsing, the Cult's night falling on the town held, a caravan's call going stale */
export function togetherHour(g){
  const R = R_(g); if (!R || !R.together) return; const T = fixTogether(g), t = g.clock || 0;
  offerHour(g);
  for (const C of T.calls.slice()){ if (C.answer || t < C.until) continue;
    if (isAsk(C)){ const S = askWould(g, C), why = answerCall(g, C.n, S.yes, 'steward');      /* an ask left unanswered: the Steward answers it by the Charter, never letting it lapse (iq-m5-344) */
      T.said = (T.said || []).concat([{n: C.n, k: C.k, name: C.name, yes: S.yes && !why, why: why || S.why, day: dayNo(g), at: t}]).slice(-8);
      feed(g, `Nobody answered ${poss(C.name)} ask (${CALL_WORD[C.k]}), so the Steward did: ${S.yes && !why ? 'yes' : 'no'}, as ${why ? why.replace(/\.$/, '').replace(/^./, c => c.toLowerCase()) : S.why}.`, {rival: C.id, col: col(rivalById(g, C.id))}); continue; }
    if (C.back){ T.calls.splice(T.calls.indexOf(C), 1); if (C.k === 'hold') T.cult = {place: C.place, day: C.day, id: C.id, by: 'ally'}; feed(g, `${C.name} go on without the «G»: ${CALL_WORD[C.k]}.`, {rival: C.id, col: col(rivalById(g, C.id))}); continue; }      /* (you took your yes back in time: no cost for it lapsing, 439) */
    C.answer = 'lapsed'; T.calls.splice(T.calls.indexOf(C), 1);
    noteRecent(g, {k: 'call', key: 'call:' + C.n, title: `A call from ${C.name}`, text: `${C.name} called on the «G»: ${CALL_WORD[C.k]}.`, ans: 'NO ANSWER: IT LAPSED', by: null, no: true, ref: {C: Object.assign({}, C)}});      /* RECENT (iq-m5-334z) */
    declined(g, C.id, `Their call (${CALL_WORD[C.k]}) went unanswered.`, true);
    const q = rivalById(g, C.id); feed(g, `${poss(C.name)} call goes unanswered: ${CALL_WORD[C.k]}.`, {rival: C.id, col: col(q)});
    if (C.k === 'hold') T.cult = {place: C.place, day: C.day, id: C.id, by: 'ally'}; }      // they hold it alone
  if (T.caravan && t > T.caravan.until && !T.caravan.set){ T.caravan = null; }
  if (T.fire && t > T.fire.until && !T.fire.set){ T.fire = null; }
  if (T.caravan && T.caravan.squad != null && t > T.caravan.until + 2*DAY) T.caravan = null;      // (a squad's, long past: never left standing, sim/callsquads.js)
  if (T.fire && T.fire.squad != null && t > T.fire.until + 2*DAY) T.fire = null;
  stewardCallsHour(g, T, answerCall, CALL_WORD);
  asksHour(g);
}

/* ------------------------------------------------------------------ an ally's calls */
export const CALL_WORD = {hold: 'a town to hold against the Cult', caravan: 'a caravan to escort together', firebreak: 'Greyhedge\'s firebreak to hold together',
  lend: 'a hero lent for a day', borrow: 'a hero of theirs at the hall for a day', trade: 'a trade at fair prices', train: 'a week training together', camp: 'a forward camp shared', scout: 'a scouting report on a rival', ball: 'the next Guild Ball together'};      // (an ally's asks, iq-m5-344, sim/allyasks.js)
const restingAt = g => { const T = R_(g).trip; return T && T.phase === 'home' && !T.hunt ? (T.place || 'hall') : null; };
function callDay(g, day){
  const T = fixTogether(g); if (!T.pacts.length || T.calls.length || day < (T.next || 0) || !togetherOpen(g, 'team')) return;
  const r = rng(hashSeed('allycall', g.realm.seed, day)); if (r() >= TOG.call.p) return;
  const free = allies(g).filter(z => !z.trip || z.trip.end < (g.clock || 0) + 12*HOUR), q = free.length ? free[r.int(0, free.length - 1)] : null; if (!q) return;
  if (makeCall(g, q, r, false)) T.next = day + TOG.call.gap; }
/* a call from a guild that counts the guild Neutral or better but is no ally (iq-m5-337a, the user's P3, A): a few a week
   across the realm, on a stream of its own after an ally's, one call open at a time; never a Rival, a Nemesis or the Cult.
   It waits in the waiting room's CALLS (no card: only an ally's call stops time); answering it warms their standing a
   little, letting it lapse costs nothing but the town or the merchant's wagons */
export const mayCall = (g, q) => !!q && q.alive && !q.cult && (q.stand || 0) >= TOG.open.stand && !isAlly(g, q.id) && (q.heroes || []).length >= 3;
function openCallDay(g, day){
  const T = fixTogether(g); if (T.calls.length || day < (T.nextOpen || 0) || !togetherOpen(g, 'team')) return;
  const r = rng(hashSeed('opencall', g.realm.seed, day)); if (r() >= TOG.open.p) return; const t = g.clock || 0;
  const C = rivals(g).filter(q => mayCall(g, q) && (!q.trip || q.trip.end < t + 12*HOUR)).sort((a, b) => a.id - b.id); if (!C.length) return;
  const q = C[r.int(0, C.length - 1)]; if (makeCall(g, q, r, true)) T.nextOpen = day + TOG.open.gap; }
export function makeCall(g, q, r, open){      /* (exported for the policing, tools/police/r8.mjs ntog) */ const T = fixTogether(g), at = restingAt(g), t = g.clock || 0, o = open ? {open: true} : {};
  const kinds = []; if (cultThreat(g) >= 50 && !T.cult) kinds.push('hold'); if (at && placeById(at) && !T.caravan) kinds.push('caravan');
  if (northOpen(g) && !fixNorth(g).burnt && !T.fire && placeById('greyhedge') && blightCuts(g) < TOG.fire.under) kinds.push('firebreak');      /* (R8 N-TOG) */
  if (!kinds.length) return false;
  const k = kinds[r.int(0, kinds.length - 1)];
  if (k === 'hold'){ const D = dayNo(g) + 2, lead = ((D - 1)*DAY - t)/HOUR, from = at || 'hall';      /* (the Cult's night: the start of the day after tomorrow, when sim/changes.js cultRaids runs) */
    const towns = PLACES.filter(P => !P.dyn && !P.late && P.kind !== 'camp' && P.kind !== 'fair' && P.id !== 'hall').map(P => ({P, h: P.id === from ? 0 : legHours(g, pathBetween(from, P.id, g) || []) || 99})).filter(x => x.h <= Math.min(TOG.hold.reach, lead - 4)).sort((a, b) => a.h - b.h || (a.P.id < b.P.id ? -1 : 1));
    if (!towns.length) return false; const pick = towns[Math.min(towns.length - 1, r.int(0, 2))];
    T.calls.push(Object.assign({n: ++T.n, k, id: q.id, name: q.name, place: pick.P.id, hours: Math.round(pick.h), day: D, at: t, until: t + Math.max(1, Math.min(lead - pick.h - 2, TOG.call.days*24))*HOUR, answer: null}, o));
    feed(g, `${poss(q.name)} scouts bring word: the Ashen Cult gathers to fall on ${pick.P.name} within two nights. They ask the «G» to hold it with them${open ? ' (in the waiting room\'s CALLS)' : ''}.`, {rival: q.id, col: col(q), bad: true, call: true}); }
  else if (k === 'firebreak'){ const from = at || 'hall', h = from === 'greyhedge' ? 0 : legHours(g, pathBetween(from, 'greyhedge', g) || []) || 99; if (h > TOG.fire.reach) return false;
    T.calls.push(Object.assign({n: ++T.n, k, id: q.id, name: q.name, place: 'greyhedge', hours: Math.round(h), at: t, until: t + TOG.call.days*DAY, answer: null}, o));
    feed(g, `${q.name} send word from Greyhedge: the Blight presses on the firebreak, and the villagers cannot hold the line alone. They ask the «G» to stand on it with them${open ? ' (in the waiting room\'s CALLS)' : ''}.`, {rival: q.id, col: col(q), call: true}); }
  else { const P0 = placeById(at), dests = PLACES.filter(P => !P.dyn && !P.late && P.id !== at && P.kind !== 'camp' && P.kind !== 'fair').map(P => ({P, h: legHours(g, pathBetween(at, P.id, g) || [])})).filter(x => x.h >= TOG.caravan.reach[0] && x.h <= TOG.caravan.reach[1]).sort((a, b) => a.h - b.h || (a.P.id < b.P.id ? -1 : 1));
    if (!dests.length) return false; const D = dests[r.int(0, Math.min(3, dests.length - 1))];
    const sl = isNorthNode(at) || isNorthNode(D.P.id) || !!(placeById(at) || {}).north || !!D.P.north;      /* a sledge train on the north's snow (R8 N-TOG) */
    T.calls.push(Object.assign({n: ++T.n, k, id: q.id, name: q.name, from: at, to: D.P.id, hours: Math.round(D.h), at: t, until: t + TOG.call.days*DAY, answer: null}, sl ? {sledge: true} : {}, o));
    feed(g, sl ? `A sledge-master in ${P0.name} asks the «G» and ${q.name} to run beside his sledge train to ${D.P.name}, about ${Math.round(D.h)} hours over the snow. ${q.name} have said yes; they ask whether the «G» will.` : `A merchant in ${P0.name} asks the «G» and ${q.name} to ride with his wagons to ${D.P.name}, about ${Math.round(D.h)} hours on. ${q.name} have said yes; they ask whether the «G» will.`, {rival: q.id, col: col(q), call: true}); }
  return true; }
export const openCall = g => ((T_(g) || {}).calls || []).find(C => !C.answer && !C.back) || null;      /* (one you took your yes back from waits in CALLS, with no card: 439) */
/* your answer to a call (the card): yes goes, no declines. Returns null or why not */
export function answerCall(g, n, yes, by, who){ const T0 = fixTogether(g), C0 = T0.calls.find(c => c.n === n && !c.answer), P0 = C0 && pactOf(g, C0.id), w0 = P0 ? P0.warm : null, cool0 = P0 ? P0.cool : undefined, cult0 = T0.cult ? Object.assign({}, T0.cult) : null, words0 = C0 ? callWords(g) : null;
  const sq = who && who.squad != null ? (((g.squads || {}).list || []).find(z => z.id === who.squad) || null) : null;
  const why = answerCall0(g, n, yes, by, who);      /* RECENT (iq-m5-334z): a NOT THIS TIME may be taken up again while the call stands */
  if (C0 && yes && !why && !isAsk(C0)){ const S = C0.k === 'hold' ? T0.cult : C0.k === 'caravan' ? T0.caravan : T0.fire; if (S) S.call = Object.assign({}, C0, {answer: null}); }      /* (kept, so your yes can be taken back: 439, sim/takeback.js) */
  if (C0) noteRecent(g, {k: 'call', key: 'call:' + C0.n, title: words0 && words0.C === C0 ? words0.title : `A call from ${C0.name}`, text: words0 && words0.C === C0 ? words0.text : `${C0.name} called on the «G»: ${CALL_WORD[C0.k]}.`,
    ans: yes ? (sq ? `SENT ${sq.name.toUpperCase()}` : 'ANSWER THE CALL') : 'NOT THIS TIME', by: by || 'you', no: !yes, ref: {C: Object.assign({}, C0, {answer: null}), warm: P0 ? P0.warm - w0 : 0, cool: cool0 === undefined ? null : cool0, cult: cult0, cultSet: !yes && C0.k === 'hold'}});
  return why; }
function answerCall0(g, n, yes, by, who){
  const T = fixTogether(g), C = T.calls.find(c => c.n === n && !c.answer); if (!C) return 'That call has passed.';
  if (isAsk(C)){ C.answer = yes ? 'yes' : 'no'; T.calls.splice(T.calls.indexOf(C), 1); return answerAsk(g, C, yes, by); }      // an ally's ask (iq-m5-344)
  if (yes && who && who.squad != null && isCallKind(C.k)){      /* a squad of the guild answers it, not the Company (the owner, 16 Dec: "the guild is huge"; sim/callsquads.js) */
    const no = sendToCall(g, C, who.squad); if (no) return no; const q0 = rivalById(g, C.id), S = ((g.squads || {}).list || []).find(z => z.id === who.squad), t = g.clock || 0;
    C.answer = 'yes'; T.calls.splice(T.calls.indexOf(C), 1);
    if (C.k === 'hold') T.cult = {place: C.place, day: C.day, id: C.id, by: 'squad', squad: S.id};
    else if (C.k === 'caravan') T.caravan = {id: C.id, name: C.name, from: C.from, to: C.to, at: t, until: t + TOG.caravan.keep*DAY, set: true, sledge: !!C.sledge, squad: S.id};
    else T.fire = {id: C.id, name: C.name, at: t, until: t + TOG.fire.keep*DAY, set: true, squad: S.id};
    feed(g, callWords2(C, S), {rival: C.id, col: col(q0), good: true, squad: S.id}); return null; }
  const q = rivalById(g, C.id); C.answer = yes ? 'yes' : 'no'; T.calls.splice(T.calls.indexOf(C), 1);
  if (!yes){ declined(g, C.id, `The «G» would not answer their call (${CALL_WORD[C.k]}).`, false); feed(g, `The «G» sends ${C.name} its regrets: it cannot answer this call.`, {rival: C.id, col: col(q)});
    if (C.k === 'hold') T.cult = {place: C.place, day: C.day, id: C.id, by: 'ally'}; return null; }
  if (C.k === 'hold'){ T.cult = {place: C.place, day: C.day, id: C.id, by: 'both'}; R_(g).next = {place: C.place, set: g.clock || 0, hold: true};
    feed(g, `The «G» will hold ${(placeById(C.place) || {}).name || 'the town'} with ${C.name}. The Company makes for it.`, {rival: C.id, col: col(q), good: true}); return null; }
  if (C.k === 'caravan'){ const t = g.clock || 0; T.caravan = {id: C.id, name: C.name, from: C.from, to: C.to, at: t, until: t + TOG.caravan.keep*DAY, set: false, sledge: !!C.sledge}; R_(g).next = {place: C.to, set: t, caravan: true};
    feed(g, C.sledge ? `The «G» will run beside the sledge train to ${(placeById(C.to) || {}).name || 'the next town'}, with ${C.name}.` : `The «G» will ride with the merchant's wagons to ${(placeById(C.to) || {}).name || 'the next town'}, beside ${C.name}.`, {rival: C.id, col: col(q), good: true}); return null; }
  if (C.k === 'firebreak'){ const t = g.clock || 0; T.fire = {id: C.id, name: C.name, at: t, until: t + TOG.fire.keep*DAY, set: false}; R_(g).next = {place: 'greyhedge', set: t, fire: true};
    feed(g, `The «G» will stand on Greyhedge's firebreak with ${C.name}. The Company makes for it.`, {rival: C.id, col: col(q), good: true}); return null; }
  return null; }

/* ------------------------------------------------------------------ the town held together (sim/changes.js cultRaids) */
/* the raid foretold: {P, alone} when the Cult falls on the town an ally's scouts named, tonight; null otherwise */
export function cultForced(g, day){ const T = T_(g), C = T && T.cult; if (!C || C.day !== day) return null; const P = placeById(C.place); if (!P){ T.cult = null; return null; } return {P, C}; }
/* who stands with the town: the ally's party (up to four of its best) beside whoever of the Company is there */
export function allyParty(g, q, n){ const at = homeHands(q, g.clock || 0); return (at.length >= (n || 4) ? at : q.heroes || []).slice().sort((a, b) => (b.lv || 1) - (a.lv || 1)).slice(0, n || 4).map((h, i) => ({name: h.name || `${['A captain', 'A blade', 'An archer', 'A sister'][i] || 'A hero'} of ${q.name.replace(/^The /, '')}`, cls: h.cls || 'knight', lv: h.lv || 1, ally: q.id})); }
/* the ally's party as it fights (iq-m5-411): each in the kit its guild's rank wears, for its level and calling, as the
   Ashfall War arms another guild's heroes (sim/ashfall.js guildWarHero); the same kit every time (its own stream) */
export function allyKit(q, h, i){ const lv = h.lv || 1, r = rng(hashSeed('allykit', q.id, i, h.cls, lv));
  return lootKit(r, h.cls || 'knight', lv, q.rank ? gradeTop(q.rank) : Math.max(1, Math.min(8, 1 + Math.floor(lv/12))), capRarity); }
export function allyFighters(g, q, n){ return allyParty(g, q, n).map((h, i) => Object.assign(h, {gear: allyKit(q, h, i)})); }
/* the night itself, decided in cultRaids from its own stream: returns {held, alone, q, heroes} and settles the pact's side */
export function cultHeld(g, F, here, r){
  const T = fixTogether(g), C = F.C, q = rivalById(g, C.id); T.cult = null;
  if (!q || !q.alive) return null; const heroes = allyParty(g, q, 4);
  if (here){ shareWith(g, q.id, `Held ${F.P.name} against the Ashen Cult beside the «G».`, {record: {kind: 'held', place: F.P.name}});
    rivalSays(g, q, 'held_town', {town: F.P.name}, r); return {held: true, alone: false, q, heroes}; }
  const N = allyAloneNight(g, F.P, F.C.day, q), held = N.held; void r;      /* fought for real by its own party in its rank's kit (iq-m5-411: no dice) */
  rivalDeed(g, q, held ? `Held ${F.P.name} against the Ashen Cult.` : `Could not hold ${F.P.name} against the Ashen Cult.`, false);
  return {held, alone: true, q, heroes: N.o.party, o: N.o, time: N.time}; }

/* the Company in the town it promised to hold: it waits there for the Cult's night (sim/trip.js): {until, why} or null */
export function holdFor(g, T){ const C = T_(g) && T_(g).cult; if (!C || C.by !== 'both' || !T || (T.place || 'hall') !== C.place) return null;
  const until = (C.day - 1)*DAY + 2*HOUR; if ((g.clock || 0) >= until) return null; const q = rivalById(g, C.id);
  return {until, why: `waits in ${(placeById(C.place) || {}).name || 'the town'} with ${q ? q.name : 'its ally'} for the Cult's night`}; }

/* ------------------------------------------------------------------ the caravan (sim/events.js roadEvents) */
/* on the journey the Company makes to the caravan's town: the bandits come, and the ally's riders are beside it */
export function caravanFor(g, from, to){ const T = T_(g), C = T && T.caravan; if (!C || C.set || C.from !== from || C.to !== to) return null; const q = rivalById(g, C.id); if (!q || !q.alive){ T.caravan = null; return null; }
  C.set = true; return {C, q, heroes: allyParty(g, q, 3)}; }
/* the caravan in: the fee, the town's thanks, the pact warmed (sim/events.js fireRoad, after the scene) */
export function caravanDone(g, won){ const T = fixTogether(g), C = T.caravan; if (!C) return null; T.caravan = null; const q = rivalById(g, C.id), P = placeById(C.to);
  if (q) shareWith(g, q.id, won ? `Rode a merchant's wagons safe to ${P ? P.name : 'town'} beside the «G».` : `Rode a merchant's wagons with the «G»; bandits had some of them.`, {record: {kind: 'caravan', place: P ? P.name : null, won}});
  if (q && won) rivalSays(g, q, 'caravan_done', {town: P ? P.name : 'town'}, rng(hashSeed('caravanwall', q.id, g.clock | 0)));
  return {q, won}; }
/* Greyhedge's firebreak held together (R8 N-TOG): on the Company's road into Greyhedge the Blight comes at the line, and
   the ally's party stands on it beside the Company (sim/events.js 'jointfirebreak') */
export function fireFor(g, to){ const T = T_(g), C = T && T.fire; if (!C || C.set || to !== 'greyhedge') return null; const q = rivalById(g, C.id); if (!q || !q.alive){ T.fire = null; return null; }
  C.set = true; return {C, q, heroes: allyParty(g, q, 3)}; }
/* the line held, or not: a held line counts as cuts of the firebreak (sim/northplaces.js blightCuts), the Blight's grey edge on the map drawn back */
export function fireDone(g, won){ const T = fixTogether(g), C = T.fire; if (!C) return null; T.fire = null; const q = rivalById(g, C.id);
  if (won){ const N = fixNorth(g), F = N.firebreak || (N.firebreak = {cuts: 0, last: 0}); F.cuts = Math.min(8, blightCuts(g) + TOG.fire.cuts); F.last = dayNo(g); }
  if (q) shareWith(g, q.id, won ? 'Held Greyhedge\'s firebreak against the Blight beside the «G».' : 'Stood on Greyhedge\'s firebreak with the «G»; the Blight got through.', {record: {kind: 'firebreak', place: 'Greyhedge', won}});
  feed(g, won ? `Greyhedge's firebreak holds: the «G» and ${C.name} drove the Blight back from the line, and its grey edge draws back from the stockade.` : `The Blight broke through Greyhedge's firebreak before the «G» and ${C.name} could hold it.`, {rival: C.id, col: col(q), good: won, bad: !won});
  return {q, won}; }

/* ------------------------------------------------------------------ our calls answered: the hall held (sim/vault.js) */
const heroesOf = (g, q, n, why) => allyParty(g, q, n).map((h, i) => Object.assign(h, {xp: 0, perks: [], acumen: .6, traits: [], mood: .1, gear: allyKit(q, h, i)}));
/* a raid on the hall scouted: each ally whose party is home and can be at the hall before the raiders sends two to four
   (their own stream; never a guild that is itself the raider). Kept on the plan; the defenders list reads it */
export function allyDefence(g, plan){
  if (!plan) return [];
  const out = [], t = g.clock || 0;
  for (const q of allies(g)){ if (q.id === plan.by || (plan.joint || []).some(x => x.id === q.id) || q.trip || (q.helping && t < q.helping) || (q.heroes || []).length < 3) continue;
    const home = q.home === 'town' ? 'town' : q.home, h = legHours(g, pathBetween(placeById(home) ? home : 'town', 'hall', g) || []) || 12;
    if (t + h*HOUR > (plan.at || 0)) continue;
    const r = rng(hashSeed('allydefend', q.id, plan.at | 0)); if (r() >= TOG.defend.p) continue;
    const n = Math.max(TOG.defend.least, Math.min(TOG.defend.most, Math.round(TOG.defend.least + r()*(TOG.defend.most - TOG.defend.least)), q.heroes.length - 1));
    q.helping = (plan.at || t) + DAY; out.push({id: q.id, name: q.name, heroes: heroesOf(g, q, n, 'defend').map(h => Object.assign(h, {post: 'home', room: 'great'}))});
    feed(g, `${q.name} answer the call: ${n} of theirs ride for the hall to stand with the «G» against ${plan.name || 'the raiders'}.`, {rival: q.id, col: col(q), good: true}); }
  return out; }
/* the raid over: the allies who came are thanked (warmth, standing, the record) */
export function defenceDone(g, plan, held){ for (const A of (plan && plan.allies) || []){ const q = rivalById(g, A.id); if (!q) continue; q.helping = 0;
    shareWith(g, q.id, held ? 'Helped the «G» hold its hall against raiders.' : 'Stood with the «G» when its hall was raided.', {record: {kind: 'defend', held}}); } }

/* ------------------------------------------------------------------ our raids: allies in the warband (sim/warband.js) */
/* up to TOG.ride.most heroes of each ally that is home, the warband's room allowing (room: places left), never the target */
export function allyRiders(g, target, room, coal){
  const out = []; let left = room; const t = g.clock || 0;
  const list = coal ? coalitionOf(g, target) : allies(g).filter(q => q.id !== target.id);
  for (const q of list){ if (left < 2) break; if (q.trip || (q.helping && t < q.helping) || (q.heroes || []).length < 3) continue;
    const n = Math.min(TOG.ride.most, left, q.heroes.length - 1); if (n < 2) continue; left -= n;
    out.push({id: q.id, name: q.name, list: allyParty(g, q, n).map(h => ({name: h.name, cls: h.cls, lv: h.lv}))}); }
  return out; }
/* the raid settled: the ally's share of the gold by heads, the pact warmed; returns the gold the guild keeps */
export function ridersDone(g, B, gold, won){ const A = B.allies || []; if (!A.length) return gold;
  const ours = (B.names || []).length + (B.sell || 0), theirs = A.reduce((a, x) => a + x.list.length, 0), keep = Math.round(gold*ours/Math.max(1, ours + theirs));
  for (const x of A){ const q = rivalById(g, x.id); if (!q) continue; const cut = Math.round((gold - keep)*x.list.length/Math.max(1, theirs)); q.gold = (q.gold || 0) + cut; q.helping = 0;
    shareWith(g, q.id, won ? `Rode with the «G» on ${B.name}'s hall, and shared the takings.` : `Rode with the «G» on ${B.name}'s hall; they were beaten off.`, {record: {kind: 'rode', target: B.name, won}}); }
  return keep; }

/* ------------------------------------------------------------------ the beast hunts the guild hosts (sim/beasts.js) */
/* the allies who can be at the beast's village by the time the hunt begins send their best (room: places left of twelve) */
export function huntAllies(g, dest, start, room){
  const out = []; let left = room; const t = g.clock || 0;
  for (const q of allies(g)){ if (left < 2) break; if (q.trip || (q.helping && t < q.helping) || (q.heroes || []).length < 3) continue;
    const home = placeById(q.home) ? q.home : 'town', h = legHours(g, pathBetween(home, dest, g) || []) || 99; if (t + h*HOUR > start + 12*HOUR) continue;
    const n = Math.min(TOG.hunt.most, left, q.heroes.length - 1); left -= n; q.helping = start + DAY;
    out.push({id: q.id, name: q.name, heroes: allyFighters(g, q, n)});
    feed(g, `${q.name} send ${n} of theirs to the hunt at ${placeName(dest)}.`, {rival: q.id, col: col(q), good: true}); }
  return out; }

/* ------------------------------------------------------------------ 14A, rank A: the coalition against a Nemesis */
/* the guild's Nemeses (they count it so) */
export const nemeses = g => rivals(g).filter(q => q.alive && !q.cult && (q.stand || 0) <= -60);
/* who stands with the guild against one: its allies, and friendly guilds who will (Friendly by 40 or more) */
export function coalitionOf(g, target){ if (!target || !togetherOpen(g, 'coal')) return [];
  return rivals(g).filter(q => q.alive && !q.cult && q.id !== target.id && (isAlly(g, q.id) || (q.stand || 0) >= 40)).sort((a, b) => (isAlly(g, b.id) - isAlly(g, a.id)) || (b.stand || 0) - (a.stand || 0) || a.id - b.id).slice(0, 3); }
export const mayCoalition = (g, q) => !!q && togetherOpen(g, 'coal') && (q.stand || 0) <= -60 && coalitionOf(g, q).length > 0;
/* a coalition raid settled (sim/warband.js settleWar): two wins break the feud */
export function coalitionDone(g, q, won){ const T = fixTogether(g); if (!q) return null;
  if (!T.coal || T.coal.id !== q.id) T.coal = {id: q.id, name: q.name, wins: 0, since: dayNo(g)};
  if (!won) return {wins: T.coal.wins, broken: false};
  T.coal.wins++; note(g, {k: 'coalition', id: q.id, name: q.name, won, record: {name: q.name, wins: T.coal.wins}});
  if (T.coal.wins < TOG.coal.wins){ feed(g, `The coalition has beaten ${q.name} at their own gate. Once more, and their feud with the «G» is broken.`, {rival: q.id, col: col(q), good: true}); return {wins: T.coal.wins, broken: false}; }
  const rl = Math.round((q.renown || 0)*TOG.coal.renown), lost = Math.max(1, Math.round((q.heroes || []).length*TOG.coal.heroes));
  q.renown = Math.max(0, (q.renown || 0) - rl); q.heroes.splice(0, Math.min(lost, Math.max(0, q.heroes.length - 3))); touchRival(g, q, -30 - (q.stand || 0), 'raid', 'Their feud with the «G» was broken by a coalition.');
  const W = R_(g).war; if (W){ W.truce = W.truce || {}; W.truce[q.id] = (g.clock || 0) + TOG.coal.truce*DAY; }
  T.coal = null; rivalDeed(g, q, 'Broken by a coalition led by the «G».', false);
  feed(g, `The coalition breaks ${q.name}: humbled at their own gate twice, they lose heart and heroes, and sue for a long truce. The feud is over.`, {rival: q.id, col: col(q), good: true});
  for (const a of allies(g)) rivalSays(g, a, 'coalition', {name: q.name}, rng(hashSeed('coalwall', a.id, dayNo(g))));
  return {wins: TOG.coal.wins, broken: true}; }
function coalDay(g){ const T = fixTogether(g); if (T.coal){ const q = rivalById(g, T.coal.id); if (!q || !q.alive || (q.stand || 0) > -20) T.coal = null; } }

/* ------------------------------------------------------------------ for the views, the talk and the policing */
export function togetherView(g){ const T = fixTogether(g) || {pacts: [], calls: [], log: []};
  return {open: togetherOpen(g, 'pact'), team: togetherOpen(g, 'team'), coal: togetherOpen(g, 'coal'), max: TOG.max,
    pacts: T.pacts.map(P => { const q = rivalById(g, P.id) || {}; return {id: P.id, name: P.name, warm: P.warm, word: WARM_WORD(P.warm), since: P.since, last: P.last, shared: P.shared, lv: Math.round(avgLv(q) || 1), rank: q.rank || 'F', col: col(q), home: q.home, busy: !!q.trip}; }),
    offer: T.offer ? Object.assign({}, T.offer, {col: col(rivalById(g, T.offer.id))}) : null, call: openCall(g), log: T.log.slice(-8).reverse(),
    nemeses: nemeses(g).map(q => ({id: q.id, name: q.name, col: col(q), with: coalitionOf(g, q).map(z => z.name), wins: T.coal && T.coal.id === q.id ? T.coal.wins : 0})),
    candidates: rivals(g).filter(q => mayOffer(g, q)).sort((a, b) => (b.stand || 0) - (a.stand || 0)).slice(0, 4).map(q => ({id: q.id, name: q.name, stand: standWord(q.stand || 0)}))}; }
/* a call's or an offer's words (the cards, view/togethersheet.js) */
export function offerWords(g){ const T = T_(g), O = T && T.offer; if (!O) return null; const q = rivalById(g, O.id); if (!q) return null;
  const hrs = Math.max(1, Math.round((O.until - (g.clock || 0))/HOUR));
  return {title: 'A PACT OFFERED', text: `${q.name} (rank ${q.rank || 'F'}, about level ${Math.round(avgLv(q) || 1)}, ${q.heroes.length} heroes) would swear a pact with the «G»: each answers the other's calls. Their offer stands ${hrs} more hours.`, full: pacts(g).length >= TOG.max, q}; }
/* C a call of the list (else the first open), or {ally: true} for the card: an ally's only (iq-m5-337a) */
export function callWords(g, C0){ const C = C0 && C0.n != null ? C0 : C0 && C0.ally ? ((T_(g) || {}).calls || []).find(c => !c.answer && !c.open) : openCall(g); if (!C) return null; if (isAsk(C)) return askCardWords(g, C); const q = rivalById(g, C.id), P = placeById(C.place || C.to), hrs = Math.max(1, Math.round((C.until - (g.clock || 0))/HOUR));
  const who = C.open ? 'A GUILD CALLS' : 'AN ALLY CALLS';
  return {C, title: C.k === 'hold' ? `${who}: HOLD THE TOWN` : C.k === 'firebreak' ? `${who}: THE FIREBREAK` : C.sledge ? `${who}: THE SLEDGE TRAIN` : `${who}: THE CARAVAN`,
    text: C.k === 'firebreak' ? `The Blight presses on Greyhedge's firebreak, and ${C.name} ask the «G» to stand on the line with them and the villagers. A held line pushes its grey edge back from the stockade. The call waits ${hrs} hours.`
      : C.sledge ? `A sledge-master in ${placeName(C.from)} asks the «G» and ${C.name} to run beside his sledge train to ${P ? P.name : 'the next town'}, about ${C.hours} hours over the snow, for a good fee. The call waits ${hrs} hours.`
      : C.k === 'hold' ? `The Ashen Cult will fall on ${P ? P.name : 'a town'} within two nights, say ${poss(C.name)} scouts, and they ask the «G» to hold it with them. The call waits ${hrs} hours.`
      : `A merchant in ${placeName(C.from)} asks the «G» and ${C.name} to ride with his wagons to ${P ? P.name : 'the next town'}, about ${C.hours} hours on, for a good fee. The call waits ${hrs} hours.`, q}; }
/* the guild's pacts and calls as the continuity and the policing read them */
export function togetherFaults(g){ const out = [], T = T_(g); if (!T || !Array.isArray(T.pacts)) return out;
  if (T.pacts.length > TOG.max) out.push(`${T.pacts.length} pacts held, more than ${TOG.max}.`);
  for (const P of T.pacts){ const q = rivalById(g, P.id); if (!q) out.push(`A pact with a guild that is not in the realm (${P.id}).`); else if (q.cult) out.push('A pact with the Ashen Cult.');
    if (!(P.warm > -50 && P.warm <= TOG.warm.max)) out.push(`The pact with ${P.name} has warmth ${P.warm}.`); }
  if (new Set(T.pacts.map(P => P.id)).size !== T.pacts.length) out.push('The same guild in two pacts.');
  if ((T.calls || []).filter(c => !c.answer).length > 2) out.push('More than two calls open at once.');
  const RR = R_(g).raids; if (RR && (RR.plan || RR.live) && isAlly(g, (RR.plan || RR.live).by)) out.push('An ally is raiding the hall.');
  return out; }
export const TOGETHER_TIPS = {
  pact: {title: 'A pact', what: 'A sworn alliance with another guild: each answers the other\'s calls.', forWhat: 'Allies help hold the hall when raiders come, ride in the warband on raids, send their best to the guild\'s beast hunts and share joint runs; an ally never raids the hall.', how: 'From rank D a guild that counts the «G» Friendly may offer one on a card; swear it there or on ALLIES (two at most). Answer their calls and share runs to keep it warm; decline their calls or leave them unanswered and it sours (quiet weeks only cool it).', page: 'together'},
  pactOffer: {title: 'A pact offered', what: 'A friendly guild asks to swear a pact.', forWhat: 'A pact brings help in raids, hunts and joint runs.', how: 'SWEAR THE PACT or NOT NOW on the card or on ALLIES; the offer waits two days, then lapses. The Steward never swears or ends a pact for you.', page: 'together'},
  warmth: {title: 'A pact\'s warmth', what: 'How close an alliance is: close, steady, cooling or souring.', forWhat: 'A pact that sours ends, and the ally thinks less of the guild.', how: 'Every call answered, hunt, joint run, raid or defence shared warms it; a call declined or left unanswered cools it. Weeks with nothing shared cool it to cooling and no further: only calls turned down or left unanswered can sour and end it.', page: 'together'},
  allyCall: {title: 'An ally\'s call', what: 'An ally asks for help: a town to hold against the Cult, or a caravan to ride with.', forWhat: 'Answering warms the pact and brings what the work brings: a town\'s thanks, a merchant\'s fee.', how: 'From rank C. Pick who answers on the card (time waits while it is up): any squad that can be there in time, with its hours, who is fit and what it is doing, the Steward\'s pick first; or the Company, as its next stop. A squad sent rides there and does the work itself, its own heroes and gear beside the ally. Left unanswered while you are away, it lapses and cools the pact.', page: 'together'},
  holdTown: {title: 'A town held together', what: 'The Ashen Cult falls on a town an ally\'s scouts named, and the guild and the ally hold it side by side.', forWhat: 'A held town\'s thanks and renown, as when the Company holds one alone, and a warmer pact.', how: 'Answer the ally\'s call to hold it; the Company must be in the town that night. If you cannot, the ally tries alone.', page: 'together'},
  jointCaravan: {title: 'A caravan escorted together', what: 'The guild and an ally ride with a merchant\'s wagons to the next town, and fight off whoever comes for them.', forWhat: 'The merchant\'s fee and a warmer pact.', how: 'Answer the ally\'s call while the Company rests in a town; the caravan\'s town becomes its next stop, and the road scene is fought with the ally\'s riders.', page: 'together'},
  jointSledge: {title: 'A sledge train escorted together', what: 'In the north the guild and an ally run beside a sledge-master\'s train over the snow, and fight off the wolves that come for the dogs.', forWhat: 'The sledge-master\'s fee and a warmer pact.', how: 'Answer the ally\'s call while the Company rests in a northern town; the train\'s town becomes its next stop, and the road scene is fought with the ally\'s runners.', page: 'together'},
  jointFirebreak: {title: 'Greyhedge\'s firebreak held together', what: 'An ally asks the guild to stand on Greyhedge\'s firebreak with them and the villagers while the Blight comes at the line.', forWhat: 'A held line counts as two cuts of the firebreak: the Blight\'s grey edge on the realm map draws back from the stockade. A warmer pact.', how: 'Answer the call once the north is open and before the Greenway\'s clean fire has driven the Blight back for good; Greyhedge becomes the Company\'s next stop and the fight comes on the road in.', page: 'together'},
  coalition: {title: 'A coalition', what: 'From rank A, the guild\'s allies and friendly guilds ride with the warband on a Nemesis\'s hall.', forWhat: 'Two coalition wins break the feud: the Nemesis loses renown and heroes, falls back to Rival, and a long truce follows.', how: 'On RAIDS AND RANKINGS, CALL THE COALITION on a guild that counts the «G» its Nemesis (an ally or a guild Friendly by a good margin must be willing); up to sixteen ride.', page: 'together'},
  allyHelp: {title: 'Allies in a fight', what: 'Heroes of an allied guild fighting beside the guild\'s own.', forWhat: 'More hands in a raid, on the hall\'s walls or against a beast; the haul is shared by heads.', how: 'They come on their own when they can get there in time: a pact is all it takes.', page: 'together'}};
export const togetherKey = g => { const T = T_(g); return T ? `${T.pacts.map(p => p.id + ':' + Math.round(p.warm)).join(',')}|${T.offer ? T.offer.id : ''}|${T.calls.length}|${T.room.length}` : ''; };
export { whole, cap };
