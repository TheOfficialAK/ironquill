// Raids, the squads and the raiders on the map (iq-m5-197, the user's point 7, 11 Nov). The policing's pass:
//   data  the raiders' road: set out from their own guild's home, never before the scouting, arriving at the raid's hour,
//         camped by the road at night as every guild's parties; where they are moves from home to the hall; the Steward's
//         reading is the raid's own fight and deterministic; every new term's tip with a HOW; the HUD offers WATCH on the
//         live raid from the feed's line, the realm card's chip, the treasure room and the raiders' card, and WATCH REPLAY
//         stays live while a raid is on (main.js watchRaid no longer refuses it)
//   sim   guilds whose squads are far afield when a raid is scouted: when the hall reads as very likely lost the Steward
//         calls squads home, never all of them when fewer make it a fair fight, only squads that can be back before the
//         raid, a turned-back squad home before it strikes, never the Company; with the reading already fair nobody is
//         called; the Charter's SQUADS IN A RAID keeps a squad on your order where you set it; every called squad back on
//         its own order after the raid and the two days of protection; the continuity engine's word on every squad member
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'raids: the squads called, the raiders on the road (iq-m5-197)';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/raidcall.js'));
  const G = await imp('src/sim/guild.js'), VA = await imp('src/sim/vault.js'), Re = await imp('src/sim/realm.js'), Ri = await imp('src/sim/rivals.js'), TI = await imp('src/view/tips.js'), RC = await imp('src/sim/raidcall.js');
  const { HOUR, DAY } = Re;
  // the raiders' road, from every home a guild can have, at every hour the scouting can come
  const g = G.newGuild(); g.realm.seed = 9205; Ri.freshRivals(g.realm); VA.fixVault(g);
  for (const home of ['town', 's13', 's10', 's20', 's7', 's14']) for (const h0 of [0, 5, 11, 17, 22]){
    g.clock = 3*DAY + h0*HOUR; const q = Object.assign({}, g.realm.rivals.list[0], {home}), P = {by: q.id, name: q.name, cols: q.banner.cols, at: g.clock + DAY, seen: g.clock};
    const D = VA.raidRoad(g, q, P), where = `${home} at ${h0}:00`;
    if (D.from !== home) err(`The raiders from ${home} set out from ${D.from}.`, 'src/sim/vault.js');
    if (D.leave < P.seen) err(`The raiders (${where}) set out before their scouts were seen.`, 'src/sim/vault.js');
    if (Math.abs(D.leave + D.oh*HOUR - P.at) > 1) err(`The raiders' road (${where}) does not end at the raid's hour.`, 'src/sim/vault.js');
    g.realm.raids.plan = P; let last = -1, home0 = 0, road = 0, camp = 0;
    for (let t = P.seen; t < P.at; t += HOUR/4){ g.clock = t; const A = VA.raidersAt(g); if (!A){ err(`No word of where the raiders are (${where}).`, 'src/sim/vault.js'); break; }
      if (A.phase === 'home') home0++; else { road++; const hr = (t % DAY) / HOUR, night = hr >= 21.5 || hr < 5.5, left = (P.at - t) / HOUR;
        if (night && left > 2.5 && A.mode !== 'camp') camp++;      // (riding on at night, short of the last hours they may press on)
        if (A.f + 1e-6 < last) err(`The raiders (${where}) go backwards on their road.`, 'src/sim/vault.js'); last = A.f; } }
    if (!road) err(`The raiders (${where}) are never seen on the road.`, 'src/sim/vault.js');
    g.clock = P.at; if ((VA.raidersAt(g) || {}).phase !== 'gate') err(`The raiders (${where}) are not at the gate at the raid's hour.`, 'src/sim/vault.js');
    if (camp) err(`The raiders (${where}) ride on through the night instead of camping by the road.`, 'src/sim/vault.js');
    g.realm.raids.plan = null; }
  // a road longer than the warning: they set out at once and the raid comes when they arrive
  { g.clock = 3*DAY; const q = Object.assign({}, g.realm.rivals.list[0], {home: 's14'}), P = {by: q.id, at: g.clock + HOUR, seen: g.clock}; const D = VA.raidRoad(g, q, P);
    if (D.leave !== g.clock || P.at < g.clock + D.oh*HOUR - 1) err('A raid scouted closer than the raiders\' road is not put back to their arrival.', 'src/sim/vault.js'); }
  // tips with a HOW
  for (const k of ['raidCall', 'raidCall:on', 'raidCall:off', 'raiders']){ const T = TI.tipOf(k); if (!T || !T.how) err(`The tip '${k}' is missing or has no HOW.`, 'src/view/tips.js'); }
  // the views: WATCH while the raid is on, everywhere it is told; WATCH REPLAY live while a raid is on
  { const M = fs.readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8'), H = fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8');      /* (his photo of 24 Dec: a raid heard of in a dungeon beside the last raid's end) */
    if (!M.includes('if (!R.live && raidSeen.on && R.last)')) err('A raid\'s end can be said while a raid is on: the last raid\'s, as the next begins.', 'src/main.js raidNews');
    if (!/function clockPace\(\)\{\s*if \(guild\.realm\.raids && guild\.realm\.raids\.live\) return 1;/.test(M)) err('A raid on the hall runs by at a camp\'s pace.', 'src/main.js clockPace');
    if ((H.match(/this\.(raidNow|barUnder)\(g, /g) || []).length < 6)      /* (a town and the camps lay it by barUnder, itself one call: iq-m5-437) */
     err('A screen away from the hall says nothing of a raid under way (the dungeon, a scene, a town, both camps).', 'src/view/hud.js raidNow'); }
  { const H = fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8'), M = fs.readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8'), GS = fs.readFileSync(new URL('../../src/view/groupsheet.js', import.meta.url), 'utf8'), RM = fs.readFileSync(new URL('../../src/view/realmmap.js', import.meta.url), 'utf8');
    if (!/live \? 'WATCH' : 'WATCH REPLAY'/.test(H)) err('The realm feed\'s raid line offers no WATCH while the raid is on.', 'src/view/hud.js');
    if ((H.match(/onWatchLive/g) || []).length < 3) err('The realm card\'s chip, the treasure room and the feed do not all open the raid under way.', 'src/view/hud.js');
    if (/function watchRaid\(at\)\{[^\n]*\.live\) return false/.test(M)) err('WATCH REPLAY does nothing while a raid is on (main.js watchRaid).', 'src/main.js');
    if (!/hud\.onWatchLive\s*=/.test(M)) err('main.js gives the HUD no way back to the raid under way (onWatchLive).', 'src/main.js');
    if (!/U\.k === 'raiders'/.test(GS)) err('The raiders have no card (view/groupsheet.js).', 'src/view/groupsheet.js');
    if (!/k: 'raiders'/.test(RM)) err('The raiders cannot be tapped on the realm map.', 'src/view/realmmap.js'); }
  for (const w of await turnedFaults()) err(`A squad called home on its way to a hunt: ${w}.`, 'src/sim/squadway.js');
  // the reading is the raid's own fight, the same twice
  if (RC.READ.fair > RC.READ.seeds || RC.READ.fair < Math.ceil(RC.READ.seeds/2)) err(`A fair fight reads as ${RC.READ.fair} held of ${RC.READ.seeds}: not about even.`);
  return out;
}

/* a squad turned from its road home onto a hunt, then called back for a raid at any hour of that ride, walks home from
   where it stands: never a jump, and home when the Steward was told it would be (iq-m5-426: it was home in as long as it
   had ridden since the turn, wherever that began). `old` calls it back the old way, for the canary */
export async function turnedFaults(old){
  const bad = [], G = await imp('src/sim/guild.js'), S = await imp('src/sim/squads.js'), W = await imp('src/sim/squadway.js'), C = await imp('src/sim/company.js'), T = await imp('src/sim/travel.js'), Re = await imp('src/sim/realm.js'), RC = await imp('src/sim/raidcall.js');
  const { HOUR, DAY } = Re, g = G.newGuild(); g.realm.seed = 9426; const names = ['Ada Test', 'Bo Test', 'Cy Test', 'Di Test'], t0 = 3*DAY + 7*HOUR; let rides = 0;
  Object.values(g.heroes).slice(0, 4).forEach((h, i) => { g.heroes[names[i]] = Object.assign(JSON.parse(JSON.stringify(h)), {name: names[i]}); });      // (four of the guild's own, none of them the Company's)
  S.fixSquads(g).list.push({id: 91, name: 'The Turned', leader: names[0], members: names, cols: ['#400', '#fff'], readyAt: 0});
  const out = C.pathBetween('hall', 'cinderhold', g), h = C.legHours(g, out), arrive = t0 + h*HOUR, done = arrive + 2*HOUR;
  for (const share of [.2, .7]) for (const at of [.1, .5, .9]){
    const q = g.squads.list.find(z => z.id === 91); q.huntNext = null;
    q.trip = {site: 's10', dest: 'cinderhold', party: names.slice(), seed: 1, start: t0, arrive, done, end: done + h*HOUR, path: out, legs: out.legs || null, legsB: null, settled: true};
    g.clock = done + share*h*HOUR; const way = W.waysTo(g, 'saltmere').find(z => z.q === q); if (!way){ bad.push('no way to a hunt from the road home'); continue; }
    W.setWay(g, way, 'saltmere', names.slice(), 2, way.arrive + DAY); const Tr = q.trip; g.clock = Tr.start + at*(Tr.arrive - Tr.start);
    const from = S.squadPt(g, q), hb = RC.homeBy(g, q, Tr.end - 1), t = g.clock, far = Math.hypot(from[0] - C.placePt('hall')[0], from[1] - C.placePt('hall')[1]);
    if (old){ const f = T.legAt(Tr.legs, at).l; Object.assign(Tr, {recalled: true, turn: t, end: t + (t - Tr.start), f0: f}); } else if (!S.recall(g, q, 'the check')){ bad.push('the squad did not turn back'); continue; }
    rides++; let last = from, most = 0; for (let k = 0; k <= 200; k++){ g.clock = t + (Tr.end - t)*k/200; const p = k < 200 ? S.squadPt(g, q) : C.placePt('hall'); most = Math.max(most, Math.hypot(p[0] - last[0], p[1] - last[1])); last = p; }
    if (most > Math.max(12, far/20)) bad.push(`turned ${Math.round(share*100)}% home, called back ${Math.round(at*100)}% on: it jumps ${Math.round(most)} map px at once`);
    if (!hb || !hb.turn || Math.abs(hb.at - Tr.end) > 1) bad.push('the Steward reckons another hour home than the squad takes'); }
  if (!rides) bad.push('no ride was tried'); return bad; }

export async function sim({quick} = {}){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/raidcall.js'));
  const { scenario } = await imp('tools/raidcall205.mjs'), Ct = await imp('src/sim/continuity.js'), RC = await imp('src/sim/raidcall.js');
  let calls = 0, notAll = 0, fair = 0;
  const seeds = quick ? [4100, 7400] : [4100, 5200, 6300, 7400, 8500];      /* (iq-m5-216: the quick pair keeps a seed whose raid reads as lost; the crossings' road events moved 5200's, and iq-m5-327's squads on urgent notices left one of 8500's at home, so its hall held: 7400's every squad is out) */
  for (const seed of seeds) for (const opt of [{at: 8}, {at: 8, yours: true}]){
    const S = await scenario(seed, 6, {at: opt.at, yours: opt.yours}), {g, P, advance, M} = S, I = P.read, where = `seed ${seed}${opt.yours ? ', your orders' : ''}`, HOUR = M.Re.HOUR;
    if (!I){ err(`No reading of the defence after a raid was scouted (${where}).`); continue; }
    const L = g.squads.list, called = L.filter(z => z.raidCall), co = new Set(((g.realm.trip || {}).party) || []);
    if (I.held >= RC.READ.fair && I.before >= RC.READ.fair && called.length) err(`The Steward called ${called.length} squads with the defence already a fair fight (${where}).`);
    if (I.before < RC.READ.fair && called.length){ calls++; const out0 = L.filter(z => z.trip || z.raidCall).length; if (called.length < out0) notAll++; }
    if (I.before >= RC.READ.fair) fair++;
    for (const z of called){ if (z.members.some(n => co.has(n))) err(`A squad with a Company hero in it was called (${where}).`);
      if (z.trip && z.trip.end > P.at) err(`${z.name} was called but comes home after the raid strikes (${where}).`);
      if (opt.yours && z.order && !z.raidCall.read) err(`${z.name}, on your own order, was called with the Charter saying only his own (${where}).`); }
    // on through the raid and its protection: everyone called back on their own orders, nobody anywhere without travelling
    let prev = Ct.snapshot(g); for (let h = 0; h < 24*4; h++){ advance(HOUR); for (const b of Ct.continuity(g, prev)) if (/squad/.test(b.text)) err(`Continuity: ${b.text} (${where}).`, 'src/sim/squads.js'); prev = Ct.snapshot(g); }
    /* (a call for a raid scouted since, a second raid on its way, is a fresh call and rightly stands, iq-m5-407: only a call for this raid must have ended) */
    if (g.squads.list.some(z => z.raidCall && !(z.raidCall.seen > P.seen))) err(`A squad is still called for a raid two days after its protection began (${where}).`);
  }
  if (!calls) err('In no guild with its squads far afield did the Steward call a squad home for a raid that read as lost.');
  if (calls && !notAll) err('Every time the Steward called squads home he called every one he could: not "just enough".');
  void fair; return out;
}
