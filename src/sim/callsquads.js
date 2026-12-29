/* An ally's call answered by any party of the guild, not the Company alone (the owner, 16 Dec, of the firebreak's card:
   "calls like this shouldn't be limited to the company. the guild is huge").
   The card for a call (an ally's or an open guild's: hold a town against the Cult, a caravan or a sledge train to escort,
   Greyhedge's firebreak) lists who can be there before the call's work begins:
     - every squad, with its road from wherever it is now (the hall, or its road home: never turning off a contract's road
       or out of a dungeon), its hours, how many are fit, their level, who is mending and what it is doing now; a squad
       that cannot go says why (on a contract, inside a dungeon, on a hunt, too few fit, its gear at the smith, too far);
     - the Company, as before (its next stop).
   The Steward's pick comes first: the strongest squad that can be there in time (its fit heroes' levels together; the
   sooner on a tie), or the Company when no squad can. He only suggests: the player always picks (the owner, 12 Dec: "always
   allow me to choose"); nothing here sends anyone by itself. When no squad can make it the card says so plainly.
   A squad sent rides out by the roads (camped at night, sim/travel.js), drawn on the realm map as any squad's trip is
   (sim/squads.js squadAt, squadPt), and does the work itself:
     - the firebreak, the caravan, the sledge train: the very joint scene the Company fights on its road (sim/events.js
       stageCall), its own heroes with their own gear, skills and levels beside the ally's riders, settled by the scene
       engine (sim/run.js): no dice, no flat bonus; the line held or the wagons saved as the fight goes (sim/together.js
       fireDone, caravanDone);
     - a town held against the Cult: it waits in the town for the Cult's night and fights it beside the ally (the Cult's
       raid scene, sim/changes.js heldTogether reads squadHold).
   Each is noted to watch (sim/beyond.js, kind 'allycall', the scene kept as it was fought); a squad the player sent
   himself plays by default (sim/sentby.js own). A squad called home for a raid on its way leaves the call to the ally
   alone. Deterministic but for the scene's own seed. */
import { says, does, itOf, isMany, mid, earnName } from './squadnames.js';
import { HOUR, DAY, dayNo, siteById, gradeOfLevel, gainXp, xpNeed, capRarity } from './realm.js';
import { placeById } from './world.js';
import { pathBetween, legHours, placeName, placePt } from './company.js';
import { withNights, hourOfClock } from './travel.js';
import { fixSquads, squadAt, SQ_TUNE } from './squads.js';
import { startOf, compose, homeBefore } from './squadway.js';
import { injured } from './hall.js';
import { gearHold } from './wear.js';
import { markOwn } from './sentby.js';
import { hashSeed } from './rng.js';
import { TOG, fireDone, caravanDone, allyFighters, shareWith } from './together.js';
import { rivalDeed } from './rivals.js';
import { stageCall } from './events.js';
import { noteBeyond, snapParty } from './beyond.js';
import { earn } from './ledger.js';
import { notePool } from './muster.js';
import { resolveScene, heroFight } from './run.js';
import { starterKit, SLOTS, lootKit } from './items.js';
import { rng } from './rng.js';
import { SCENES } from './scene.js';
import { rareFor } from './skills.js';
import { squadBlow, foesK } from './cult.js';
import { gateShut, shutWhy } from './gateshut.js';

export const CALLSQ = {least: 3, margin: 2, show: 4, mend: 1800, holdXp: .04, wait: 2};      // fit heroes a squad needs; hours to spare before the work; squads shown on the card before "and N more"; a hero downed mends a day; a held night's XP (as the Company's); hours the squad stays after the Cult's night
const rivals = g => ((g.realm.rivals || {}).list || []);
const rivalById = (g, id) => rivals(g).find(z => z.id === id) || null;
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const withCompany = g => new Set([...((g.realm.trip && g.realm.trip.party) || []), ...((g.realm.trip && g.realm.trip.carry) || []),
  ...((g.realm.rejoin || []).filter(q => !(q.to === 'hall' && (q.phase === 'mend' || q.phase === 'wait'))).map(q => q.name))]);
const siteWord = T => (siteById(T.site) || {}).name || (T.dest ? placeName(T.dest) : 'the road');
const hrs = h => Math.max(1, Math.round(h));
export const isCallKind = k => k === 'hold' || k === 'caravan' || k === 'firebreak';

/* where the call's work is and by when a party must be there: {node, by, then?} (then: the caravan's road on from node) */
export function callWindow(g, C){ const t = g.clock || 0;
  if (C.k === 'firebreak') return {node: 'greyhedge', by: t + TOG.fire.keep*DAY - CALLSQ.margin*HOUR};
  if (C.k === 'caravan') return {node: C.from, by: t + TOG.caravan.keep*DAY - CALLSQ.margin*HOUR, then: C.to};
  if (C.k === 'hold') return {node: C.place, by: (C.day - 1)*DAY - CALLSQ.margin*HOUR};
  return null; }
/* a leg by the roads from a node, set off at a clock: points, hours, legs (camped at night) */
function leg(g, a, b, at){ if (a === b) return {pts: [placePt(a)], hours: 0, legs: null}; const raw = pathBetween(a, b, g); if (!raw) return null;
  const p = withNights(raw, hourOfClock(at)); return {pts: p.map(z => z.slice(0, 2)), hours: legHours(g, p), legs: p.legs || null}; }
/* a party's strength in a fight, by the item card's own reckoning (sim/run.js heroFight: gear, path, passives, levels),
   an empty slot filled from the common kit as a run fills it (as sim/ashfall.js warFight): what it deals times what it
   takes, so the Steward's pick is the squad best able to win, never the one with the most heads or levels alone */
export function strength(g, names){ let dps = 0, hps = 0, tough = 0;
  for (const n of names){ const h = g.heroes[n], lv = h.lv || 1, kit = starterKit(rng(hashSeed('warkit', n, h.cls, lv)), h.cls, lv), G = Object.assign({}, h.gear || {});
    for (const sl of SLOTS) if (!G[sl]) G[sl] = kit[sl]; const F = heroFight(Object.assign({}, h, {gear: G})); const ns = F.ns || 1; dps += (F.dps || 0)*ns; hps += (F.hps || 0)*ns; tough += (F.tough || 0)*ns; }
  return Math.round(Math.sqrt((dps + hps*.5)*tough)*100)/100; }
/* how well a hero is fitted out for their level and calling: 1 in what a guild of a high rank usually wears, more for finer
   gear, a path and better skills, less for a newcomer's */
const bare = new Map(), asOne = h => ({heroes: {a: h}}), USUAL = 2.33;      /* (1.9 until the ranks of iq-m5-453 made fine gear count for more) */
export function fitted1(h){ const cls = h.cls || 'knight', lv = h.lv || 1, k = cls + lv; let b = bare.get(k); if (!b){ b = strength(asOne({cls, lv}), ['a']); bare.set(k, b); } return strength(asOne(Object.assign({}, h, {cls, lv})), ['a'])/b/USUAL; }
/* why a squad cannot answer now (null: it can, from where it is) */
export function busyWhy(g, q){ const T = q.trip, t = g.clock || 0;
  if (!T) return gateShut(g) ? shutWhy(g) : q.resting ? 'resting at the hall: its purse is near empty' : q.raidCall ? 'kept home to guard the hall against raiders' : null;
  if (T.call) return 'already answering a call';
  if (T.hunt) return T.climb ? 'climbing the Unending with the Company' : T.bring ? 'going into a dungeon with the Company' : 'on a beast hunt';
  if (T.raid != null || T.warband) return 'riding with the warband';
  if (T.recalled || T.callHome) return 'called home for a raid';
  if (T.hold) return 'holding a town against the Cult';
  const A = squadAt(g, q); if (!A) return null;
  if (A.phase === 'delve') return T.sq && T.sq.kind !== 'lair' ? `at work in ${placeName(T.dest)}, done in ${hrs((T.done - t)/HOUR)} h` : `inside ${siteWord(T)}, out in ${hrs((T.done - t)/HOUR)} h`;
  if (A.phase === 'out') return T.urgent ? `on its way to an urgent notice at ${siteWord(T)}` : T.sq ? `on its way to a notice-board job in ${placeName(T.dest)}` : `on its way to a contract at ${siteWord(T)}`;
  return null; }
/* a squad's road to the call from where it is now: {start, path, legs, hours, from} or null */
export function squadWay(g, q, W){ const t = g.clock || 0; let best = null;
  const add = (segs, from) => { if (segs.some(s => !s)) return; const Cm = compose(segs); if (!best || Cm.hours < best.hours) best = {start: t, path: Cm.path, legs: Cm.legs, hours: Cm.hours, from}; };
  const then = (at0, segs) => { if (!W.then) return segs; const L = leg(g, W.node, W.then, at0); return L ? segs.concat([L]) : [null]; };
  if (!q.trip){ const at = Math.max(t, q.readyAt || 0), wait = (at - t)/HOUR, L = leg(g, 'hall', W.node, at); if (!L) return null;
    const segs = (wait > 0 ? [{pts: [placePt('hall')], hours: wait, wait: true}] : []).concat([L]); add(then(at + L.hours*HOUR, segs), 'from the hall'); return best; }
  const S = startOf(g, q); if (!S || !S.opts) return null;
  for (const o of S.opts){ const at = t + o.hours*HOUR, L = leg(g, o.node, W.node, at); if (!L) continue; add(then(at + L.hours*HOUR, [{pts: o.pts, hours: o.hours}, L]), 'from the road home'); }
  return best; }
/* what a squad is doing now, in a few words for its row */
export function jobOf(g, q){ const T = q.trip; if (T) return 'on the road home'; const o = q.order || q.steward; const t = g.clock || 0;
  if ((q.readyAt || 0) > t) return `resting at the hall, ready in ${hrs((q.readyAt - t)/HOUR)} h`;
  return o === 'guard' ? 'guarding the hall' : o === 'train' ? 'training at the hall' : 'at the hall'; }
function companyJob(g){ const T = g.realm.trip; if (!T) return 'at the hall';
  if (T.phase === 'home' && !T.hunt) return `resting at ${placeName(T.place || 'hall')}`;
  if (T.phase === 'in' || T.phase === 'delve') return `in ${siteWord(T)}`; return 'on the road'; }
/* who can answer a call: [{who, id, name, hours, can, why, lv, n, hurt, job, pick, way}], the Steward's pick first, then
   the others that can by the hour, the Company, and those that cannot */
let MEMO = null;      /* (the card and the lists read it every frame: worked out once per call, clock bucket and squads' trips) */
export function callAnswerers(g, C){ if (!C) return [];
  const key = `${C.n}|${Math.floor((g.clock || 0)/(HOUR/12))}|${fixSquads(g).list.map(q => `${q.id}:${q.members.length}:${q.trip ? (q.trip.start | 0) : (q.readyAt | 0)}`).join(',')}|${((g.realm.trip || {}).party || []).length}`;
  if (MEMO && MEMO.g === g && MEMO.key === key) return MEMO.rows; const rows = answerersNow(g, C); MEMO = {g, key, rows}; return rows; }
function answerersNow(g, C){
  if (!C || !isCallKind(C.k)) return []; const W = callWindow(g, C); if (!W) return []; const t = g.clock || 0, wc = withCompany(g), out = [];
  for (const q of fixSquads(g).list){ const names = q.members.filter(n => g.heroes[n]), fit = names.filter(n => !injured(g, g.heroes[n]) && !wc.has(n)), hurt = names.filter(n => injured(g, g.heroes[n])).length;
    const lv = fit.length ? Math.round(fit.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/fit.length) : 0, power = strength(g, fit);
    const row = {who: 'squad', id: q.id, name: q.name, hours: null, can: false, why: null, lv, n: fit.length, hurt, power, job: null, fit};
    out.push(row); row.why = busyWhy(g, q); if (row.why) continue;
    if (fit.length < CALLSQ.least){ row.why = `only ${fit.length} fit${hurt ? `, ${hurt} mending` : ''}`; continue; }
    if (gearHold(g, fit)){ row.why = 'its gear is at the smith'; continue; }
    const way = squadWay(g, q, W); if (!way){ row.why = 'no road there'; continue; }
    const arrive = way.start + way.hours*HOUR, there = C.k === 'caravan' ? arrive - (leg(g, W.node, W.then, t) || {hours: 0}).hours*HOUR : arrive;
    row.hours = hrs(way.hours); row.job = jobOf(g, q); row.way = way;
    if (there > W.by){ row.why = `can't be there in time (${row.hours} h away)`; continue; }
    row.can = true; }
  const ok = out.filter(z => z.can).sort((a, b) => b.power - a.power || a.hours - b.hours || a.id - b.id); if (ok.length) ok[0].pick = true;
  const co = {who: 'company', id: null, name: 'The Company', hours: C.hours, can: true, why: null, lv: 0, n: 0, hurt: 0, job: companyJob(g), pick: !ok.length};
  const later = ok.slice(1).sort((a, b) => a.hours - b.hours || b.power - a.power);
  return (ok.length ? [ok[0]] : [co]).concat(later, ok.length ? [co] : [], out.filter(z => !z.can)); }
/* under THE STEWARD'S CALL (sim/callboard.js stewardCallsHour): the squad he sends, {id, name, hours, why}, or null (then
   the Company by his old rules). Of the squads that can be there in time, the strongest in a fight (strength: gear,
   skills, levels), the nearer on a tie; never one that would take more than half the guild away on calls at once (the
   owner, 14 Dec, of raids: "we shouldnt even call back more than half the guild unless its needed"); never while
   raiders are coming for the hall. Deterministic: no dice. */
export function stewardSquad(g, C){
  if (!C || !isCallKind(C.k)) return null; const RR = g.realm.raids || {}; if (RR.plan || RR.live) return null;
  const all = Object.keys(g.heroes || {}).length, away = fixSquads(g).list.reduce((a, q) => a + (q.trip && q.trip.call != null ? (q.trip.party || []).length : 0), 0);
  const ok = callAnswerers(g, C).filter(z => z.who === 'squad' && z.can).sort((a, b) => b.power - a.power || a.hours - b.hours || a.id - b.id);
  for (const z of ok) if (away + z.n <= Math.floor(all/2)) return {id: z.id, name: z.name, hours: z.hours, why: `${says(z.name, 'is')} the strongest squad that can be there in time (about ${z.hours} hour${z.hours === 1 ? '' : 's'})`};
  return null; }
/* the card's words for a row: the button's and the line under it */
export function answerLabel(z){ return `SEND ${z.who === 'company' ? 'THE COMPANY' : z.name.toUpperCase()} · ${z.hours} H`; }
export function answerLine(z){ if (!z.can) return `${z.name}: ${z.why}.`;
  const bits = [z.pick ? 'Steward\'s pick' : null, z.who === 'squad' ? `${z.n} fit, level ${z.lv}` : null, z.hurt ? `${z.hurt} mending` : null, z.job].filter(Boolean);
  return bits.join(' · '); }
/* the plain word when no squad can make it */
export const noSquadWord = rows => rows.some(z => z.who === 'squad' && z.can) ? null : 'No squad can be there before the call ends.';

/* a squad sent: its trip there, the work, home. Returns null or why not (sim/together.js answerCall0) */
export function sendToCall(g, C, id){
  const z = answerersNow(g, C).find(y => y.who === 'squad' && y.id === id); if (!z) return 'That squad is no longer in the guild.'; if (!z.can) return `${z.name} cannot go: ${z.why}.`;
  const q = fixSquads(g).list.find(y => y.id === id), W = callWindow(g, C), way = z.way, t = g.clock || 0;
  const dest = W.then || W.node, arrive = way.start + way.hours*HOUR, done = C.k === 'hold' ? Math.max(arrive, (C.day - 1)*DAY + CALLSQ.wait*HOUR) : arrive + HOUR;
  const raw = pathBetween(dest, 'hall', g) || [placePt(dest), placePt('hall')], back = withNights(raw, hourOfClock(done)), bh = legHours(g, back) || 1;
  const back0 = homeBefore(g, q);
  q.trip = markOwn({...(back0 ? {back0} : {}), call: C.n, callK: C.k, ally: C.id, allyName: C.name, sledge: !!C.sledge, dest, from: C.from || null, party: z.fit.slice(), seed: hashSeed('callsquad', q.id, t | 0, g.realm.seed) >>> 0,
    start: t, arrive, done, end: done + bh*HOUR, path: way.path, legs: way.legs, legsB: back.legs || null, pathB: back});
  return null; }
/* the call's state set for a squad (the Company's road never stages it: set: true) */
export function callWords2(C, q){ return C.k === 'hold' ? `${q.name} will hold ${placeName(C.place)} with ${C.name}, and ${does(q.name, 'rides')} for it now.` : C.k === 'firebreak' ? `${q.name} will stand on Greyhedge's firebreak with ${C.name}, and ${does(q.name, 'rides')} for it now.`
  : C.sledge ? `${q.name} will run beside the sledge train to ${placeName(C.to)} with ${C.name}, and ${does(q.name, 'rides')} for ${placeName(C.from)} now.` : `${q.name} will ride with the merchant's wagons to ${placeName(C.to)} beside ${C.name}, and ${does(q.name, 'rides')} for ${placeName(C.from)} now.`; }

/* each hour, for a squad on a call's trip (sim/squads.js squadsHour): the work done on arrival; home again after */
export function callHour(g, q, know){ const T = q.trip, t = g.clock || 0; void know;
  if (T.recalled){ if (!T.gone){ T.gone = true; callGone(g, q); } return false; }
  if (!T.settled && T.callK !== 'hold' && t >= T.arrive){ T.settled = true; settleCall(g, q); return false; }
  if (!T.settled && t >= T.done) T.settled = true;
  return false; }
/* a squad called home on its way: the ally does it alone (the town, by its own strength as before; the line or the wagons
   by the Company's road still, should it go) */
function callGone(g, q){ const T = q.trip, R = g.realm.together; if (!R) return;
  if (T.callK === 'hold' && R.cult && R.cult.squad === q.id){ R.cult.by = 'ally'; delete R.cult.squad; }
  if (T.callK === 'firebreak' && R.fire && R.fire.squad === q.id){ R.fire.set = false; delete R.fire.squad; }
  if (T.callK === 'caravan' && R.caravan && R.caravan.squad === q.id){ R.caravan.set = false; delete R.caravan.squad; }
  feed(g, `${says(q.name, 'turns')} back for the hall, and ${T.allyName} go on without ${itOf(q.name)}.`, {squad: q.id}); }
/* the full heroes as a scene takes them (as sim/events.js stageScenes snapshots the Company) */
const snapFull = (g, names) => names.filter(n => g.heroes[n]).map(n => { const h = g.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, xp: h.xp || 0, perks: (h.perks || []).slice(), gear: JSON.parse(JSON.stringify(h.gear || {})), traits: (h.traits || []).slice(),
  acumen: h.acumen, mood: h.mood, loadout: (h.loadout || []).slice(), books: Object.assign({}, h.books || {}), sub: h.sub || null, lessons: Object.assign({}, h.lessons || {}), rare: rareFor(g, h)}; });
/* those the fight put down mend a day (as the guild's squads on the Unending, sim/climb.js) */
function mendDowned(g, names, hp){ for (const n of names){ const h = g.heroes[n]; if (!h || !hp || (hp[n] ?? 1) > .05) continue; h.injuredUntil = Math.max(h.injuredUntil || 0, (g.clock || 0) + CALLSQ.mend); } }
/* the squad's share of a fee and of renown, as a contract's (sim/squads.js settleSquad) */
function paid(g, q, fee, renown){ if (fee > 0){ const guild = Math.round(fee*SQ_TUNE.share); earn(g, guild, 'quests'); q.purse = (q.purse || 0) + fee - guild; q.record.gold += guild; }
  if (renown > 0){ g.realm.renown = (g.realm.renown || 0) + renown; notePool(g, renown); q.record.renown += renown; } }
/* the firebreak, the caravan, the sledge train: the joint scene fought by the squad and the ally */
function settleCall(g, q){
  const T = q.trip, Tg = g.realm.together || {}, names = T.party.filter(n => g.heroes[n]), A0 = rivalById(g, T.ally);
  const state = T.callK === 'firebreak' ? Tg.fire : Tg.caravan; if (!state || state.squad !== q.id || !A0 || !A0.alive || names.length < 2){ if (state && state.squad === q.id){ if (T.callK === 'firebreak') Tg.fire = null; else Tg.caravan = null; } return; }
  const id = T.callK === 'firebreak' ? 'jointfirebreak' : T.sledge ? 'jointsledge' : 'jointcaravan', P = placeById(T.dest);
  const A = {id: A0.id, name: A0.name, heroes: allyFighters(g, A0, 3)}, S = stageCall(g, id, names, A, {id: T.dest, name: P ? P.name : placeName(T.dest)}, T.seed);
  const won = S ? S.won : false; if (S && S.scene) S.scene.o.sub = `${q.name} and ${A0.name}, ${T.callK === 'firebreak' ? 'on Greyhedge\'s firebreak' : `on the road to ${P ? P.name : 'town'}`}`;
  if (S) mendDowned(g, names, S.hp);
  const grade = S ? S.scene.o.grade : 1, U = Math.max(4, Math.round(10*(1 + grade)));
  if (won) paid(g, q, T.callK === 'caravan' ? Math.round(TOG.caravan.pay*U) : 0, Math.round(grade*SQ_TUNE.renown*(T.callK === 'firebreak' ? 2 : 1)));
  q.lastWon = won; q.record[won ? 'won' : 'lost']++;
  feed(g, T.callK === 'firebreak' ? (won ? `${q.name} held Greyhedge's firebreak beside ${A0.name} while the villagers fired the line.` : `${q.name} and ${A0.name} could not hold Greyhedge's firebreak.`)
    : won ? `${q.name} and ${A0.name} beat off ${T.sledge ? 'the wolves' : 'the bandits'} and brought the ${T.sledge ? 'sledges' : 'wagons'} safe to ${P ? P.name : 'town'}; the ${T.sledge ? 'sledge-master' : 'merchant'} paid well.` : `${T.sledge ? 'Wolves' : 'Bandits'} had some of the ${T.sledge ? 'sledges' : 'wagons'} for all ${mid(q.name)} and ${A0.name} could do.`, {squad: q.id, good: won, bad: !won, rival: A0.id});
  if (T.callK === 'firebreak') fireDone(g, won); else caravanDone(g, won);
  if (S) noteBeyond(g, {kind: 'allycall', o: S.scene.o, time: S.scene.time, seed: T.seed, won, party: snapParty(g, names), lv: S.scene.o.level, grade, where: P ? P.name : placeName(T.dest), sub: S.scene.o.sub, line: `${q.name} answered ${A0.name}'s call${won ? '' : ', and it went badly'}.`, rival: A0.name, own: T.own ? 1 : undefined, squad: q.id});
}
/* the town held against the Cult by a squad and the ally, on the Cult's night (sim/changes.js heldTogether): the raid's
   scene fought by the squad's real heroes and the ally's party against the Cult's; {held, q, name, names} or null when
   the squad is not there (the ally then holds it alone, as before) */
export function squadHold(g, F, day){
  const C = F.C, S = fixSquads(g).list.find(z => z.id === C.squad), T = S && S.trip, t = g.clock || 0;
  if (!S || !T || T.call == null || T.callK !== 'hold' || T.recalled || t < T.arrive || T.dest !== F.P.id) return null;
  const q = rivalById(g, C.id), Tg = g.realm.together; if (Tg) Tg.cult = null; T.settled = true; if (!q || !q.alive) return null;
  const names = T.party.filter(n => g.heroes[n]); if (names.length < 2) return null;
  const {held, o, R} = nightFight(g, F.P, day, names, q, S.name, hashSeed('callhold', T.seed >>> 0, day));
  if (held){ paid(g, S, 0, Math.round((20 + 10*(F.P.size || 1))*SQ_TUNE.renown)); squadBlow(g, -6, foesK(o), `${S.name} and ${q.name} held ${F.P.name} against the Cult`);      /* (a tenth of the Company's, by the raid's size, under the squads' daily cap: 412) */
    shareWith(g, q.id, `Held ${F.P.name} against the Ashen Cult beside the «G».`, {record: {kind: 'held', place: F.P.name}}); }
  else rivalDeed(g, q, `Could not hold ${F.P.name} against the Ashen Cult, beside a squad of the «G».`, false);
  S.lastWon = held; S.record[held ? 'won' : 'lost']++; if (held) earnName(g, S.id, 'town', F.P.name);
  feed(g, held ? `The Ashen Cult fell on ${F.P.name} in the night, and ${mid(S.name)} and ${q.name} were waiting for it: the cultists were driven off.` : `The Ashen Cult fell on ${F.P.name} in the night; ${mid(S.name)} and ${q.name} could not hold it, and stalls and roofs burned.`, {good: held, bad: !held, rival: q.id, squad: S.id});
  noteBeyond(g, {kind: 'allycall', o, time: R.time, seed: T.seed, won: held, party: snapParty(g, names), lv: o.level, grade: o.grade, night: true, where: F.P.name, sub: o.sub, line: held ? `${S.name} and ${q.name} drove the Cult out of ${F.P.name}.` : `${S.name} and ${q.name} could not hold ${F.P.name}.`, rival: q.name, own: T.own ? 1 : undefined, squad: S.id});
  return {held, q, name: S.name, names}; }
/* the Company in the town it promised to hold, on the Cult's night: the same real fight as a squad's, its own heroes
   beside the ally's (the owner's autonomy, 16 Dec: no free wins; before, the Company there held it without a blow).
   {held, q, names, o, time} or null (no ally left, or nobody of the Company there) */
export function companyHold(g, F, day){
  const Tg = g.realm.together, q = rivalById(g, F.C.id); if (Tg) Tg.cult = null; if (!q || !q.alive) return null;
  const names = ((g.realm.trip || {}).party || []).filter(n => g.heroes[n] && !injured(g, g.heroes[n])); if (!names.length) return null;
  const {held, o, R} = nightFight(g, F.P, day, names, q, 'The Company', hashSeed('cohold', F.P.id, day, g.realm.seed >>> 0));
  if (held) shareWith(g, q.id, `Held ${F.P.name} against the Ashen Cult beside the «G».`, {record: {kind: 'held', place: F.P.name}});
  else rivalDeed(g, q, `Could not hold ${F.P.name} against the Ashen Cult, beside the «G».`, false);
  return {held, q, names, o, time: R.time}; }
/* the night's fight: the heroes' full snapshot (gear, skills, levels), the ally's party beside them in the kit its rank
   wears (q; null: nobody's), against the Cult's raid, resolved as any scene; the downed mend; the held gain the night's
   XP. Every night on a town is this one fight (the owner, 12 Dec: "it's not about odds right it's about equipment and
   skills etc"): a squad sent, the Company there, an ally alone, a squad on a warned town. {held, o, R} */
export function nightFight(g, P, day, names, q, who, seed, extra){
  const allies = q ? allyFighters(g, q, 4) : [], party = snapFull(g, names).concat(allies, extra || []);      /* (extra: the watch of a tower the guild built, beside them) */
  const level = Math.max(1, Math.round(party.reduce((a, p) => a + p.lv, 0)/Math.max(1, party.length))), grade = Math.max(1, Math.min(8, gradeOfLevel(level)));
  const o = {seed, id: 'beyond_cultraid', map: SCENES.beyond_cultraid.map, land: {region: P.region}, level, party, hpStart: {}, luck: 0, branch: 'ok', grade, night: true,
    charter: names.length && g.charter ? {care: g.charter.care, edicts: (g.charter.edicts || []).slice()} : null, foes: SCENES.beyond_cultraid.foes({grade, luck: 0}), npcs: [], title: `THE CULT FALLS ON ${String(P.name || 'A TOWN').toUpperCase()}`,      /* (the town named: 412, the user 19 Dec) */
    sub: q && who ? `${who} and ${q.name} hold ${P.name}` : `${who || (q && q.name) || 'The watch'} ${who && (/^(The Company|The watch|The militia)$/.test(who) || !isMany(who)) ? 'holds' : 'hold'} ${P.name}`,
    vars: {hero: names[0] || (allies[0] || {}).name || ((extra || [])[0] || {}).name, rival: q ? q.name : '', dest: P.name, rivalCols: q && q.banner ? q.banner.cols : null}};
  const R = resolveScene(o).result, held = !R.lost;
  mendDowned(g, names, R.hp);
  if (held) for (const n of names){ const h = g.heroes[n]; gainXp(h, n, Math.round(xpNeed(h.lv || 1)*CALLSQ.holdXp), g); }
  return {held, o, R}; }
/* a town's own defenders, armed for their level (iq-m5-411): the watch of a tower or a gate the guild built, and Greywater's
   drilled militia. Each carries a kit for its calling at its level, drawn on a seeded stream, so a replay is the same */
const MILITIA = [{name: 'Pikeman Odo', cls: 'knight'}, {name: 'Pikewoman Edda', cls: 'knight'}, {name: 'Bowman Garret', cls: 'ranger'}, {name: 'Goodwife Hesk', cls: 'cleric'}];
export const armed = (list, key) => list.map((h, i) => Object.assign({}, h, {gear: h.gear || lootKit(rng(hashSeed('townkit', key, i, h.cls, h.lv)), h.cls || 'knight', h.lv, Math.max(1, Math.min(8, gradeOfLevel(h.lv))), capRarity)}));
export const militiaBand = (lv, n) => MILITIA.slice(0, Math.max(1, Math.min(MILITIA.length, n || 3))).map(m => Object.assign({lv: Math.round(lv)}, m));
/* the town's night with nobody of the guild there: its tower's or gate's watch and its militia fight the Cult for real,
   by their own gear, skills and levels (no turning away by chance); null when the town has neither */
export function townNight(g, P, day, watch, militia){
  if (!watch.length && !militia.length) return null;
  const extra = armed(watch, `watch:${P.id}`).concat(armed(militia, `militia:${P.id}`)), who = watch.length && militia.length ? 'The watch and the militia' : watch.length ? 'The watch' : 'The militia';
  const {held, o, R} = nightFight(g, P, day, [], null, who, hashSeed('townnight', P.id, day, g.realm.seed >>> 0), extra);
  return {held, o, time: R.time, who, watch: !!watch.length, militia: !!militia.length}; }
/* an ally holding a town alone on the Cult's night (sim/together.js cultHeld): its own party, fought for real */
export function allyAloneNight(g, P, day, q){ const {held, o, R} = nightFight(g, P, day, [], q, null, hashSeed('allyhold', P.id, day, q.id, g.realm.seed >>> 0)); return {held, o, time: R.time}; }

/* a squad on a call's trip, for its line on the muster sheet (sim/squads.js squadLine) */
export function callLine(g, q, A){ const T = q.trip, at = placeName(T.dest), what = T.callK === 'hold' ? `to hold ${at} with ${T.allyName}` : T.callK === 'firebreak' ? `to Greyhedge's firebreak with ${T.allyName}` : `with ${T.allyName}'s ${T.sledge ? 'sledge train' : 'caravan'} to ${at}`;
  if (A.phase === 'out') return A.mode === 'camp' ? `Camped by the road, riding ${what}` : `Riding ${what}`;
  if (A.phase === 'delve') return T.callK === 'hold' ? `In ${at} with ${T.allyName}, waiting for the Cult's night` : `At ${at} with ${T.allyName}`;
  return A.mode === 'camp' ? `Camped by the road home from ${at}` : `Walking home from ${at}`; }
