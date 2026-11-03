// The logic and continuity check (src/sim/continuity.js): plays fresh guilds hour by hour for weeks of game time, the
// way the game does while you are away (contracts by the summary model), and lists every break in the story.
// Usage: node tools/continuity.mjs [guilds=3] [days=30]. Must print "no breaks" before a release.
import { newGuild, startOf, settle } from '../src/sim/guild.js';
import { tickHall } from '../src/sim/hall.js';
import { tripStep, tripBack, contractOpts } from '../src/sim/trip.js';
import { siteById, realmDay, dayNo, DAY, HOUR } from '../src/sim/realm.js';
import { resolveContract } from '../src/sim/away.js';
import { townDay } from '../src/sim/town.js';
import { rivalsHour, wallHour, answerRequest, charterAnswer } from '../src/sim/rivals.js';
import { addToStash } from '../src/sim/guild.js';
import { lifeHour } from '../src/sim/life.js';
import { worldDay, postHour } from '../src/sim/changes.js';
import { raidHour, vaultDay } from '../src/sim/vault.js';
import { forgeDay } from '../src/sim/forge.js';
import { stewardDay } from '../src/sim/steward.js';
import { housesDay, housesHour } from '../src/sim/houses.js';
import { cultDay } from '../src/sim/cult.js';
import { nameRivals } from '../src/sim/names.js';
import { awayNames, fixCompany } from '../src/sim/company.js';
import { squadsHour } from '../src/sim/squads.js';
import { fixRelics, seedRivalRelics } from '../src/sim/relics.js';
import { snapshot, continuity, checkDelve } from '../src/sim/continuity.js';
import { basesHour, answerCamp } from '../src/sim/camps.js';
import { sendCourier } from '../src/sim/couriers.js';
import { knownPlaces, servicesAt, shelf, recruitsAt, bedsFree, buyHere, inPerson } from '../src/sim/services.js';
import { walkHome } from '../src/sim/couriers.js';
import { starterKit } from '../src/sim/items.js';
import { rng } from '../src/sim/rng.js';
import { setNext, answerSeat } from '../src/sim/company.js';
import { chart, SITES, blocked } from '../src/sim/realm.js';
import { PLACES } from '../src/sim/world.js';
import { goods } from '../src/sim/pack.js';
import { members as householdOf } from '../src/sim/household.js';
import { layAmbush, avgLv } from '../src/sim/rivals.js';
import { isTransient } from '../src/sim/changes.js';

const GUILDS = +(process.argv[2] || 3), DAYS = +(process.argv[3] || 30);
const all = [];
for (let k = 0; k < GUILDS; k++){
  const g = newGuild(); g.realm.seed = 1000 + k*7919; const know = {};
  const advance = secs => {
    tickHall(g, secs, awayNames(g));
    const day = dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; realmDay(g); townDay(g); vaultDay(g); forgeDay(g); housesDay(g); cultDay(g); worldDay(g); stewardDay(g); }
    const hr = Math.floor(g.clock / HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
    for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; fixCompany(g); fixRelics(g); seedRivalRelics(g); squadsHour(g, know); lifeHour(g); postHour(g, it => addToStash(g, it)); basesHour(g);
      rivalsHour(g); wallHour(g); raidHour(g, g.realm.lastHour, awayNames(g)); housesHour(g, awayNames(g)); }
    nameRivals(g);
    if (g.realm.request && g.clock > g.realm.request.until) answerRequest(g, charterAnswer(g), it => addToStash(g, it), () => null);
    for (let i = 0; i < 4; i++){ const r = tripStep(g); if (!r) break;
      if (r === 'delve'){ const T = g.realm.trip, site = siteById(T.site), opts = contractOpts(g, site), gs = startOf(g, site, T.party);
        for (const b of checkDelve(g, T.party)) all.push(Object.assign({guild: k}, b));
        const S = resolveContract(gs, opts, T.seed, know); S.ropts = opts; tickHall(g, S.t, T.party); settle(g, S);
        // every third guild: the third contract leaves one of the party gravely wounded (about a week), so the trip to the
        // healers and the road back to the Company are checked (sim/rejoin.js)
        if (k % 3 === 2 && g.contracts === 3 && T.party.length){ const n = T.party[T.party.length - 1], hh = g.heroes[n]; hh.injuredUntil = hh.graveUntil = g.clock + 6*DAY; graves++; }
        tripBack(g); } }
  };
  // a player's hand in odd guilds (iq-m5-035): yes to every forward camp, a courier every three days to a town it knows,
  // and a hire in person now and then, so the journeys of couriers, recruits and camps are checked too
  // and from the fourth guild on, every other one starts seasoned (level 24, rank C) and heads for Highmoor, so the
  // forward camps are played out in a short run
  if (k % 2 === 1 && k >= 3){ for (const [n, h] of Object.entries(g.heroes)){ h.lv = 24; h.gear = starterKit(rng(k*31 + n.length), h.cls, 24); } g.realm.renown = 16000; g.realm.rank = 'C'; g.rooms.maproom = 2; chart(g); }
  let ambushes = 0;
  // the player's picks (iq-m5-052, the user's point 6): in the even guilds a dungeon or a town is picked now and then,
  // wherever the Company is, so "picked stop not obeyed" is checked
  const pickNow = () => { const hr = Math.floor(g.clock / HOUR); if (hr % 43 !== 11 || g.realm.next) return; const T = g.realm.trip, here = T && T.phase === 'home' ? T.place : null;
    const S = SITES.filter(s => !blocked(g, s) && s.id !== here), P = PLACES.filter(p => p.id !== here && !p.dyn), n = Math.floor(hr/43);
    const id = n % 3 === 2 ? (P[n % P.length] || {}).id : (S[n % Math.max(1, S.length)] || {}).id; if (id) setNext(g, id); };
  const play = () => { if (k % 2 === 0) pickNow(); if (k % 2 !== 1) return;
    if (k >= 3 && Math.floor(g.clock / HOUR) === 30) setNext(g, 'highmoor');
    // the player lays an ambush for a rival guild of about the Company's level (iq-m5-054): it must spring on the road,
    // or lapse, without breaking anything
    if (Math.floor(g.clock / HOUR) % 120 === 60){ const lv = Math.max(...Object.values(g.heroes).map(h => h.lv || 1)), q = (g.realm.rivals ? g.realm.rivals.list : []).filter(z => z.alive && z.heroes.length >= 3).sort((a, b) => Math.abs(avgLv(a) - lv) - Math.abs(avgLv(b) - lv))[0];
      if (q && !layAmbush(g, q)) ambushes++; }
    if (g.realm.campAsk && !g.realm.campAsk.answer) answerCamp(g, true);
    if (g.realm.seatAsk && !g.realm.seatAsk.answer) answerSeat(g, true);      // a seat the rank opens: the Steward's suggestion taken (a Company of six, iq-m5-093)
    const hr = Math.floor(g.clock / HOUR);
    if (hr % 72 === 30){ const K = knownPlaces(g), pl = K[(hr/72 | 0) % K.length], S = servicesAt(pl), lines = [];
      const sh = S.find(q => q.what === 'gear'); if (sh){ const it = shelf(g, pl, sh.svc)[0]; if (it) lines.push({k: 'item', svc: sh.svc, uid: it.uid, name: it.name}); }
      if (S.some(q => q.what === 'draughts')) lines.push({k: 'draughts', n: 2});
      const rs = S.find(q => q.what === 'recruits'); if (rs && bedsFree(g) > 0){ const p = recruitsAt(g, pl, rs.svc)[0]; if (p) lines.push({k: 'recruit', svc: rs.svc, key: p.key, name: p.name, rec: p}); }
      if (lines.length) sendCourier(g, pl, lines, 'you'); }
    const T = g.realm.trip; if (hr % 96 === 50 && T && T.phase === 'home' && T.place && inPerson(g, T.place)){ const rs = servicesAt(T.place).find(q => q.what === 'recruits');
      if (rs){ const p = recruitsAt(g, T.place, rs.svc)[0]; if (p) buyHere(g, T.place, rs.svc, {key: p.key}, null, rec => walkHome(g, T.place, rec)); } }
    // and gear bought in person far from the hall: it must travel home in the Company's pack (sim/pack.js)
    if (hr % 48 === 20 && T && T.phase === 'home' && T.place && inPerson(g, T.place)){ const gs = servicesAt(T.place).find(q => q.what === 'gear');
      if (gs){ const it = shelf(g, T.place, gs.svc).find(q => q.price < g.gold/3); if (it && buyHere(g, T.place, gs.svc, {uid: it.uid}, c => goods(g, c, 'bought', q => addToStash(g, q)), null) === 'ok') bought++; } } };
  let prev = snapshot(g), graves = 0, leftBehind = 0, rjSeen = 0, rjHours = 0, bought = 0;
  for (let h = 0; h < DAYS*24; h++){
    // every third guild, the first time the Company rests out at a camp: a member is left behind at the hall (an old
    // save's state, the user's report of 30 Oct); they must travel out to it and the Company must not wait forever
    if (k % 3 === 1 && !leftBehind){ const T = g.realm.trip; if (T && T.phase === 'home' && T.place && T.place !== 'hall' && T.party.length > 3){ const n = T.party.find(m => g.heroes[m].cls === 'knight') || T.party[0]; T.party = T.party.filter(m => m !== n); leftBehind = 1; prev = snapshot(g); } }
    try { play(); advance(HOUR); const nRJ = (g.realm.rejoin || []).length; if (nRJ){ rjSeen = Math.max(rjSeen, nRJ); rjHours++; if (process.env.RJ) console.log('   h', h, JSON.stringify((g.realm.rejoin || []).map(q => [q.name, q.phase, q.from, q.to, ((q.end - g.clock)/HOUR).toFixed(1)])), g.realm.trip.phase, g.realm.trip.place || g.realm.trip.dest || g.realm.trip.site); } } catch (e){ all.push({guild: k, k: 'crash', text: e.stack.split('\n').slice(0, 3).join(' | '), day: dayNo(g)}); break; }
    for (const b of continuity(g, prev)) all.push(Object.assign({guild: k}, b));
    prev = snapshot(g);
  }
  const lv = Object.values(g.heroes).map(h => h.lv), RJ = rjHours;
  if (graves || leftBehind) console.log(`  guild ${k}: ${graves ? 'a grave wound' : 'a member left behind'}; ${rjSeen ? `away from the Company ${RJ} hours, then back with it` : 'no journey'}; ${(g.realm.rejoin || []).length} still on the way`);
  const CL = g.realm.couriers || {list: [], log: []}, camps = (g.realm.orders || []).filter(o => o.k === 'camp').length;
  { const dyn = ((g.realm.dyn || {}).sites || []).filter(isTransient), M = (g.bestiary || {}).bosses || {}, sprung = (g.realm.rivals ? g.realm.rivals.list : []).reduce((n, q) => n + (q.hist || []).filter(e => e.kind === 'ambush').length, 0);
    console.log(`  guild ${k}: masters in the Bestiary ${Object.keys(M).length}; transient dungeons ${dyn.length} (${dyn.filter(s => s.why).length} opened by the road or a rumour, ${dyn.filter(s => s.gone).length} gone); ambushes laid ${ambushes}, sprung ${sprung}`);
    { const Q = ((g.realm.qd || {}).list || []), by = k2 => Q.filter(q => q.kind === k2).map(q => q.state[0] + (q.tries ? q.tries : '')).join(''); console.log(`  guild ${k}: quest dungeons ${Q.length} (lair ${by('lair') || '-'}, rescue ${by('rescue') || '-'}, escort ${by('escort') || '-'}, relic ${by('relic') || '-'}; o open, d done, l lapsed); walking home now ${((g.realm.qd || {}).walk || []).length}`); } }
  const PK = (g.company && g.company.pack) || {items: []};
  console.log(`guild ${k}: day ${dayNo(g)}, ${g.contracts} contracts, a Company of ${fixCompany(g).members.length}, levels ${lv.join('/')}, gold ${g.gold}, rank ${g.realm.rank}, couriers and walkers ${CL.list.length + CL.log.length}, camps answered ${camps}${g.realm.camp ? ', a camp standing' : ''}; household ${householdOf(g).length}; bought away ${bought}, in the pack now ${PK.items.length} (sold ${PK.sold || 0}, sent home ${PK.sent || 0}, lost ${PK.lost || 0})`);
}
if (!all.length) console.log('no breaks');
else { const by = {}; for (const b of all) (by[b.k] = by[b.k] || []).push(b);
  for (const [k, L] of Object.entries(by)){ console.log(`${k}: ${L.length}`); for (const b of L.slice(0, 4)) console.log(`   guild ${b.guild}, day ${b.day}${b.hour != null ? ` ${b.hour}:00` : ''}: ${b.text}`); }
  process.exitCode = 1; }
