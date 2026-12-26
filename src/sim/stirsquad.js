/* A stirring dungeon, dealt with (iq-m5-437; the user, 26 Dec: "i thought we would be informed if the dungeons are peaking
   and we should send a squad down to clear it to prevent?"). He had been told: "You'd see it stirring days ahead and could
   clear it first." A squad never takes a Deathmark dungeon by itself, so for most of those that stir only the Company could.
   Now, while a dungeon gathers its horde (sim/monraid.js stir), a squad can be sent there by his own hand:
     who     every squad with its road from where it is now (the hall, its road home, or turned off a contract's road), the
             hours there and through it, and whether it is out again before they march; one that cannot go says why
     pick    the Steward marks the strongest that is up to it and in time; he never sends one (the user: hordes still come)
     back    the same button calls it back until it is inside; LET THEM COME quiets the warning, and is taken back the same way
   The contract is an ordinary squad's, settled as any (sim/squads.js settleSquad): cleared, the horde is scattered.
   State: only g.realm.raids.mon.stir.let (absent in an older save) and the squad's own trip. No dice of its own but the way in. */
import { rng, hashSeed } from './rng.js';
import { HOUR, GRADES, siteById, siteLevel, entrances, blocked, dayNo } from './realm.js';
import { fixSquads, squadAt, squadLv, recall, healedParty, withCompany } from './squads.js';
import { busyWhy, squadWay, jobOf, strength } from './callsquads.js';
import { homeBefore } from './squadway.js';
import { pathBetween, legHours, nextStop } from './company.js';
import { withNights, reversePath, hourOfClock } from './travel.js';
import { injured } from './hall.js';
import { gearHold } from './wear.js';
import { orderOf } from './muster.js';
import { markOwn } from './sentby.js';
import { says } from './squadnames.js';
import { the } from './words.js';

/* hours to spare before the horde sets out; levels over a squad's own that it is up to, that it may still be sent against */
export const STIRSQ = {margin: 1, over: 2, most: 8};
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const hrs = h => Math.max(1, Math.round(h));
/* by when it must be cleared: the hour they march, or, held up by another raid, the end of the hall's days of protection */
const marchAt = (g, S) => Math.max(S.at, g.realm.raids.protectUntil || 0);

/* the dungeon stirring now and what is being done about it: {S, s, left (hours), squad (on its way or inside, in time),
   inside, company (bound there or in it), let, dealt} or null. Read every frame by the bar and the waits: cheap */
export function stirNow(g){
  const S = (((g && g.realm && g.realm.raids) || {}).mon || {}).stir, s = S && siteById(S.site); if (!s || s.gone) return null;
  const t = g.clock || 0, by = marchAt(g, S), T = g.realm.trip, N = nextStop(g);
  const squad = (((g.squads || {}).list) || []).find(q => q.trip && q.trip.site === s.id && !q.trip.recalled && !q.trip.settled && q.trip.done <= by) || null;
  const company = !!((T && T.site === s.id && T.phase !== 'home') || (N && N.place === s.id));
  return {S, s, left: Math.max(0, Math.ceil((by - t)/HOUR)), squad, inside: !!(squad && t >= squad.trip.arrive), company, let: !!S.let, dealt: !!(squad || company || S.let || S.co)}; }

/* every squad, those that can clear it in time first (the Steward's pick at the head): {id, name, can, why, hours, spare,
   lv, n, hurt, job, hard, beaten, pick} */
let MEMO = null;      /* (the sheet reads it every frame: once per clock bucket and squads' trips) */
export function stirSquads(g){
  const Z = stirNow(g); if (!Z) return [];
  const key = `${Z.s.id}|${Math.floor((g.clock || 0)/(HOUR/12))}|${fixSquads(g).list.map(q => `${q.id}:${q.members.length}:${q.trip ? (q.trip.start | 0) + (q.trip.recalled ? 'r' : '') : (q.readyAt | 0)}`).join(',')}`;
  if (MEMO && MEMO.g === g && MEMO.key === key) return MEMO.rows; const rows = rowsNow(g, Z); MEMO = {g, key, rows}; return rows; }
function rowsNow(g, Z){
  const {s, S} = Z, L = siteLevel(g, s), t = g.clock || 0, by = marchAt(g, S), inside = GRADES[s.grade].floors*.8, wc = withCompany(g), T0 = g.realm.trip, need = new Set([...Object.values((T0 && T0.stand) || {}), ...wc]), shut = blocked(g, s), out = [];
  for (const q of fixSquads(g).list){ const T = q.trip, A = T && squadAt(g, q), names = (T && T.party ? T.party.filter(n => q.members.includes(n)) : q.members).filter(n => g.heroes[n]);
    const hurt = names.filter(n => injured(g, g.heroes[n])).length; let fit = names.filter(n => !injured(g, g.heroes[n]) && !wc.has(n)); if (!T) fit = healedParty(g, q, fit);
    const lv = names.length ? Math.round(squadLv(g, q)) : 0, turned = !!(A && A.phase === 'out' && T.site && !T.sq && !T.urgent && !T.hunt && !T.recalled);
    const row = {id: q.id, name: q.name, can: false, why: null, hours: null, spare: null, lv, n: fit.length, hurt, job: null, hard: L > lv + STIRSQ.over, beaten: !!(q.last && q.last.site === s.id && !q.last.won && q.last.day >= S.day), pick: false, fit}; out.push(row);
    if (Z.squad === q){ row.why = Z.inside ? 'inside it now' : 'on its way there'; continue; }
    if (Z.squad){ row.why = `${says(Z.squad.name, 'has')} it in hand`; continue; }
    if (shut){ row.why = shut[0].toLowerCase() + shut.slice(1); continue; }
    if (T && T.recalled){ row.why = 'on its way back to the hall: it can go once it is home and rested'; continue; }
    row.why = turned ? null : busyWhy(g, q); if (row.why) continue;
    if (fit.length < 3){ row.why = `only ${fit.length} fit${hurt ? `, ${hurt} mending` : ''}`; continue; }
    if (T && hurt){ row.why = 'bringing its wounded home'; continue; }
    if (q.members.some(n => need.has(n))){ row.why = 'the Company needs one of its heroes'; continue; }
    if (gearHold(g, fit)){ row.why = 'its gear is at the smith'; continue; }
    if (L > lv + STIRSQ.most){ row.why = `far too much for it: level ${L} against its ${lv}`; continue; }
    const way = squadWay(g, q, {node: s.id}); if (!way){ row.why = 'no road there from where it is'; continue; }
    row.way = way; row.hours = hrs(way.hours + inside); row.spare = Math.floor((by - (way.start + (way.hours + inside)*HOUR))/HOUR);
    row.job = turned ? `turning back from the road to ${(siteById(T.site) || {}).name || 'its contract'}` : jobOf(g, q);
    if (row.spare < STIRSQ.margin){ row.why = `can't be through it in time (${row.hours} h, and they march in ${Z.left})`; continue; }
    row.can = true; row.power = strength(g, fit); }
  const ok = out.filter(z => z.can).sort((a, b) => a.hard - b.hard || a.beaten - b.beaten || b.power - a.power || a.hours - b.hours || a.id - b.id);
  if (ok.length && !ok[0].hard && !ok[0].beaten) ok[0].pick = true;
  return ok.concat(out.filter(z => !z.can)); }

/* his own yes: the squad sets out. Returns null or why not */
export function sendStir(g, id){
  MEMO = null; const Z = stirNow(g); if (!Z) return 'Nothing is stirring there now.'; const z = rowsNow(g, Z).find(y => y.id === id); if (!z) return 'That squad is no longer in the guild.'; if (!z.can) return `${z.name} cannot go: ${z.why}.`;
  const q = fixSquads(g).list.find(y => y.id === id), {s, S} = Z, t = g.clock || 0, r = rng(hashSeed('stirsend', q.id, t | 0, g.realm.seed)), ents = entrances(s), e = ents[r.int(0, ents.length - 1)];
  const arrive = z.way.start + z.way.hours*HOUR, done = arrive + GRADES[s.grade].floors*.8*HOUR, home = pathBetween('hall', s.id, g), back = withNights(reversePath(home), hourOfClock(done)), back0 = homeBefore(g, q);
  q.trip = markOwn({...(back0 ? {back0} : {}), site: s.id, ent: e.k, party: z.fit.slice(), seed: hashSeed('squad', q.id, t | 0, g.realm.seed) >>> 0, start: z.way.start, arrive, done, end: done + legHours(g, back)*HOUR, path: z.way.path, legs: z.way.legs || null, pathB: back.map(p => p.slice(0, 2)), legsB: back.legs || null, order: orderOf(q), stir: S.day});
  delete S.let; MEMO = null; feed(g, `${says(q.name, 'sets out')} for ${the(s.name)}, to clear it before its monsters march.`, {good: true, squad: q.id, site: s.id}); return null; }

/* taken back until it happens: the squad on its way there turns for home where it stands (null: nothing to take back) */
export function stirBack(g){ const Z = stirNow(g), q = Z && Z.squad; if (!q || Z.inside || !recall(g, q, `you call it back from ${the(Z.s.name)}`)) return null; q.trip.turnBy = 'you'; MEMO = null; return q; }
/* let them come: the warning goes quiet, the hall will meet them; tapped again, it is back */
export function stirLet(g, on){ const Z = stirNow(g); if (!Z) return false; if (on) Z.S.let = true; else delete Z.S.let; return true; }

/* the words of the bar at the foot of the map and the hall, and under the header everywhere else */
export function stirWords(Z){ const n = Z.s.name.toUpperCase(), when = Z.left > 0 ? `MARCHES IN ${Z.left} H` : 'READY TO MARCH';
  return Z.squad ? `${Z.squad.name.toUpperCase()} ${Z.inside ? 'IN' : 'ON THE WAY TO'} ${n}` : Z.company ? `THE COMPANY IS TO CLEAR ${n}  ·  ${when}` : Z.let ? `${n}  ·  ${when}  ·  LET THEM COME` : `${n} IS STIRRING  ·  ${when}  ·  SEND A SQUAD`; }

export const STIR_TIPS = {
  hordeOnMap: {title: 'Show on map', what: 'Glides the realm map to the horde where it is now.', forWhat: 'To see how close it is to the hall, and what still lies between.',
    how: 'Tap SHOW ON MAP on the horde\'s card. Before the first of them are out it shows the dungeon they come from; at the end, the hall. Their dungeon stands empty while they march, so clearing it no longer stops them.', page: 'monsterraids'},
  stirSquad: {title: 'Send a squad', what: 'A squad sent to a stirring dungeon to clear it before its monsters march on the hall.', forWhat: 'Cleared in time, nothing comes. The squad earns what it would from any contract there.',
    how: 'Tap SEND on a squad. The hours are its road and its time inside. Gold is the Steward\'s pick; the choice is yours. No squad goes into a Deathmark dungeon by itself, and a hero who falls in one mends for about a week. CALL IT BACK works until it is inside.', page: 'monsterraids'},
  stirLet: {title: 'Let them come', what: 'You mean to meet the horde at the hall.', forWhat: 'It quiets the warning. The monsters march as they would have, and the hall is held by those at home and the squads the Steward calls.',
    how: 'Tap LET THEM COME on the stirring dungeon\'s page. Tap it again to have the warning back.', page: 'monsterraids'}};
