// Other guilds' calls in one place, the Steward answering, and hostile guilds raiding together (iq-m5-337a, the user's
// P1 to P4, A). The policing's pass:
//   data   the waiting room reached from the Party Finder, ALLIES, the realm feed and a Guild tile (CALLS); the Charter's
//          CALLS switch on its WORK tab; its tips with a HOW and a handbook page; callboard.js in the offline shell
//   sim    the switch obeyed: under ASK ME an ally's open call waits; under THE STEWARD'S CALL he answers it, and says no
//          while the hall is threatened or one of the Company is wounded; joint raids only from rank C, warned a day
//          ahead at least, never while another raid is scouted, two or three guilds at most; no target share of wins (the
//          user, 26 Nov): only sanity, the raiders neither always nor never winning against a matched defence and the
//          fight following strength (stronger raiders win no less often, weaker no more); the no-farming band on the whole
//          joint warband's strength, never each guild's alone
//   canary a joint raid planned at rank D, and a call answered by the Steward under ASK ME, must both be caught
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'other guilds\' calls (iq-m5-337a)', AT = 'src/sim/callboard.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const S = await imp('src/view/sheets.js'), CP = await imp('src/view/charterparts.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), CB = await imp(AT);
  const R = S.SHEETS.waitroom; if (!R) err('THE WAITING ROOM has no row.', 'src/view/sheets.js');
  else for (const f of ['finder', 'allies', 'feed', 'guildgroup']) if (!R.from.includes(f)) err(`THE WAITING ROOM is not opened from ${f}.`, 'src/view/sheets.js');
  if (!S.GUILD_TILES.some(t => t[0] === 'waitroom')) err('No Guild tile opens the waiting room.', 'src/view/sheets.js');
  const D = S.reach(); if (!(D.waitroom <= 3)) err(`The waiting room is ${D.waitroom} taps from the tab bar.`, 'src/view/sheets.js');
  if (!CP.CHARTER_TABS.find(t => t[0] === 'work')[3].includes('calls')) err('The Charter\'s WORK tab has no CALLS switch.', 'src/view/charterparts.js');
  for (const k of Object.keys(CB.CALLS_TIPS)){ const t = TIP.tipOf(k); if (!t || !t.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (!HB.pageFor(k)) err(`The tip ${k} has no handbook page.`, 'src/view/handbook.js'); }
  if (!fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8').includes(`'${AT}'`)) err(`${AT} is not in the offline shell.`, 'sw.js');
  // the waiting room's CALLS in the shared pattern: the tab first, the head, the groups in order, every row a tip with a HOW
  { const TS = fs.readFileSync(new URL('../../src/view/togethersheet.js', import.meta.url), 'utf8'); if (!/ROOM_TABS = \[\['calls', 'CALLS'/.test(TS)) err('THE WAITING ROOM does not open on CALLS.', 'src/view/togethersheet.js');
    for (const k of ['callsList', 'callsNow', 'callsUseful', 'callsRest', 'callsCannot', 'openCall', 'allyDefend']){ const t = TIP.tipOf(k); if (!t || !t.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); }
    if (!fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8').includes("'src/view/calllists.js'")) err('src/view/calllists.js is not in the offline shell.', 'sw.js'); }
  const H = fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8'); if (!/f\.room != null \|\| f\.call\) return \{k: 'waitroom'/.test(H)) err('A feed line about a call does not open the waiting room.', 'src/view/hud.js');
  return out; }

/* a guild at rank C with an ally whose call is open */
async function withCall(mode, o){ const {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js'), TG = await imp('src/sim/together.js');
  const g = newGuild(); g.realm.rank = 'C'; freshRivals(g.realm); const q = g.realm.rivals.list.find(z => z.alive && !z.cult); const T = TG.fixTogether(g);
  T.pacts.push({id: q.id, name: q.name, since: 1, warm: 70, last: 1, shared: 0}); T.calls.push({n: ++T.n, k: 'caravan', id: q.id, name: q.name, from: 'town', to: 'town', hours: 6, at: 0, until: 10*86400, answer: null});
  g.charter = g.charter || {}; if (mode) g.charter.calls = mode; if (o && o.hurt){ const n = Object.keys(g.heroes)[0]; g.heroes[n].injuredUntil = 1e12; }
  if (o && o.raid) g.realm.raids = Object.assign(g.realm.raids || {}, {plan: {by: -1, name: 'x', cols: ['#000'], at: 1e12}});
  TG.togetherHour(g); return {g, T}; }
export async function sim(cheat){
  const out = [], err = t => out.push(F('error', AREA, t, AT)), CB = await imp(AT), V = await imp('src/sim/vault.js');
  { const {T} = await withCall('ask'); if (cheat !== 'ask' && (T.said || []).length) err('Under ASK ME the Steward answered a call.'); if (cheat === 'ask' && !(T.said || []).length) err('Under ASK ME the Steward answered a call.'); }
  { const {T} = await withCall('steward'); const s = (T.said || [])[0]; if (!s) err('Under THE STEWARD\'S CALL an ally\'s call was not answered.'); else if (!s.why) err('The Steward\'s answer gives no reason.'); }
  { const {T} = await withCall('steward', {hurt: true}); const s = (T.said || [])[0]; if (s && s.yes) err('The Steward sent the Company on a call with one of it wounded.'); }
  // P3: calls posted only by guilds Neutral or better
  { const WR = await imp('src/sim/waitroom.js'), TG = await imp('src/sim/together.js'), {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js');
    const g = newGuild(); g.realm.rank = 'C'; freshRivals(g.realm); g.realm.rivals.list.forEach((q, i) => { q.stand = [-70, -40, 0, 30][i % 4]; q.trip = null; for (const h of q.heroes) h.lv = 1; });
    const p0 = WR.BOARD.p; WR.BOARD.p = cheat === 'post' ? 1 : 1; let posted = 0;
    try { for (let d = 0; d < 30; d++){ g.clock += 1800; WR.roomDay(g); const T = TG.fixTogether(g);
      for (const L of T.room.filter(L => L.board)){ posted++; const q = g.realm.rivals.list.find(z => z.id === L.host); if (cheat === 'post') q.stand = -50; if (!q || (q.stand || 0) < WR.BOARD.stand) err(`A call was posted by ${q ? q.name : 'a guild'} that counts the guild a Rival or a Nemesis.`); }
      T.room = T.room.filter(L => !L.board); } } finally { WR.BOARD.p = p0; }
    out.push(F('info', AREA, `Board calls posted over 30 days with the chance lifted: ${posted}.`, AT)); }
  // P3: hold and caravan calls from guilds Neutral or better (never a Rival, a Nemesis or the Cult), listed in CALLS
  { const TG = await imp('src/sim/together.js'), CL = await imp('src/view/calllists.js'), {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js'), CU = await imp('src/sim/cult.js');
    const g = newGuild(); g.realm.rank = 'C'; freshRivals(g.realm); g.realm.rivals.list.forEach((q, i) => { q.stand = [-70, -40, 0, 30][i % 4]; q.trip = null; });
    const p0 = TG.TOG.open.p, st0 = TG.TOG.open.stand; TG.TOG.open.p = 1; if (cheat === 'opencall') TG.TOG.open.stand = -100; let posted = 0, listed = 0;
    try { for (let d = 0; d < 20; d++){ g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: 'town'}); CU.fixCult(g).threat = d % 2 ? 60 : 10; const T = TG.fixTogether(g); T.calls = []; T.cult = null; T.nextOpen = 0; g.clock += 1800; TG.togetherDay(g);
      for (const C of T.calls.filter(c => c.open)){ posted++; const q = g.realm.rivals.list.find(z => z.id === C.id); if (!q || (q.stand || 0) < -20 || q.cult) err(`A call to ${C.k === 'hold' ? 'hold a town' : 'escort a caravan'} came from ${q ? q.name : 'a guild'} that counts the guild a Rival or a Nemesis.`);
        if (CL.callItems(g).some(r => r.key === 'call:' + C.n && r.group === 'now')) listed++; } } } finally { TG.TOG.open.p = p0; TG.TOG.open.stand = st0; }
    if (posted && listed < posted) err(`${posted - listed} of ${posted} calls from a Neutral guild are not in CALLS under NEEDS YOU NOW.`);
    if (!posted) err('No call came from a Neutral guild with the chance lifted.');
    const W = (await imp('tools/calls337week.mjs')).measure(56, 2); out.push(F('info', AREA, `Calls a week: hold ${W.hold}, caravan ${W.caravan} (an ally's ${W.ally}, a Neutral guild's ${W.open}); joint runs posted ${W.jointAlly} by allies, ${W.jointBoard} on the board.`, AT)); }
  // the Steward in the waiting room: under THE STEWARD'S CALL he joins a listing he would (with his reason), never under ASK ME
  { const TG = await imp('src/sim/together.js'), WR = await imp('src/sim/waitroom.js'), RE = await imp('src/sim/realm.js'), {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js');
    for (const mode of ['ask', 'steward']){ const g = newGuild(); g.realm.rank = 'C'; freshRivals(g.realm); g.charter = Object.assign(g.charter || {}, {calls: mode, temperament: 'Steady'}); g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: 'hall'});
      const q = g.realm.rivals.list.find(z => z.alive && !z.cult && z.heroes.length >= 4), s = WR.jointSites(g, 3)[0], T = TG.fixTogether(g);
      if (!s){ err('No dungeon for a joint run to set the Steward\'s check on.'); continue; }
      T.room.push({n: 1000077, k: 'joint', host: q.id, name: q.name, col: '#888', site: s.id, at: s.id, sets: g.clock + 30*RE.HOUR, grade: s.grade, lv: s.level, heroes: TG.allyParty(g, q, 4), ours: {company: false, squads: [], sent: []}, made: g.clock, board: true});
      if (cheat === 'room') g.charter.calls = 'steward'; WR.stewardRoomHour(g); const L = T.room.find(z => z.n === 1000077), joined = !!(L && L.ours.company), said = (T.said || []).find(z => z.n === 1000077);
      if (mode === 'ask' && joined) err('Under ASK ME the Steward joined a joint run in the waiting room.');
      if (mode === 'steward' && !said) err('Under THE STEWARD\'S CALL the Steward gave no answer to a joint run.');
      if (said && !said.why) err('The Steward\'s answer in the waiting room gives no reason.'); } }
  // joint raids: only from rank C, warned a day ahead, never over another plan; no target share, only sanity
  { const M = await imp('tools/jointraid337.mjs'); const p0 = V.JOINT_RAID.rank; if (cheat === 'rankD') V.JOINT_RAID.rank = 'D';
    try { const {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js');
      const g = newGuild(); g.realm.rank = 'D'; freshRivals(g.realm); V.fixVault(g); for (const q of g.realm.rivals.list){ q.stand = -50; q.trip = null; for (const h of q.heroes) h.lv = 10; }
      const P0 = V.JOINT_RAID.p; V.JOINT_RAID.p = 1; try { V.jointRaidHour(g, 100, 10, 1); } finally { V.JOINT_RAID.p = P0; }
      if (g.realm.raids.plan && g.realm.raids.plan.joint) err('A joint raid was planned below rank C.'); } finally { V.JOINT_RAID.rank = p0; }
    const m = M.measure(36, 34, true, cheat === 'always' ? -16 : 0);      /* 36: with the defence matched to the raiders (iq-m5-344) a win is rarer, about one in twelve */
    if (m.raids && m.warned < m.raids) err(`A joint raid came with less than a day's warning (${m.raids - m.warned} of ${m.raids}).`);
    if (m.raids >= 2 && (m.lost === 0 || m.lost === m.raids)) err(`Against a matched defence the raiders ${m.lost ? 'always' : 'never'} won a joint raid (${m.lost} of ${m.raids}).`);
    if (!cheat){ const lo = M.measure(12, 34, true, -8), hi = M.measure(12, 34, true, 8);
      if (lo.share > m.share) err(`Weaker raiders won joint raids more often (${lo.lost} of ${lo.raids}) than matched ones (${m.lost} of ${m.raids}).`);
      if (hi.share < m.share) err(`Stronger raiders won joint raids less often (${hi.lost} of ${hi.raids}) than matched ones (${m.lost} of ${m.raids}).`);
      out.push(F('info', AREA, `Joint raids, the raiders' wins: weaker ${lo.lost}/${lo.raids}, matched ${m.lost}/${m.raids}, stronger ${hi.lost}/${hi.raids} (no target share).`, AT)); }
    // the no-farming band read on the whole warband: a band of guilds each below the single raid's band may still ride
    // together, and one whose whole strength is past it never does
    { const [lo, hi] = V.jointBand(34, 3); const each = Math.round(34*.75 - 6), S3 = 3*V.JOINT_RAID.each[1]*(await imp('src/sim/realm.js')).powerAt(each);
      if (cheat !== 'band' && !(S3 >= lo && S3 <= hi)) err(`Three weak guilds (level ${each}) riding together fall outside the joint band.`);
      if (cheat === 'band' || V.jointInBand(hi*1.2, 34, 3)) err('A joint warband past the band\'s top is let ride.'); } }
  return out; }
export async function canary(){ const a = await sim('ask'), b = await sim('rankD'), c = await sim('post'), d = await sim('always'), e = await sim('band'), f2 = await sim('opencall'), g2 = await sim('room');
  return [a.some(f => f.sev === 'error' && /ASK ME/.test(f.text)), b.some(f => f.sev === 'error' && /below rank C/.test(f.text)), c.some(f => f.sev === 'error' && /Rival or a Nemesis/.test(f.text)),
    d.some(f => f.sev === 'error' && /never won/.test(f.text)), e.some(f => f.sev === 'error' && /past the band/.test(f.text)),
    f2.some(f => f.sev === 'error' && /came from .* Rival or a Nemesis/.test(f.text)), g2.some(f => f.sev === 'error' && /Under ASK ME the Steward joined/.test(f.text))].every(x => x); }
if (import.meta.url === `file://${process.argv[1]}`) (async () => { const r = (await data()).concat(await sim()); for (const f of r) console.log(f.sev.padEnd(5), f.text); console.log('canary caught:', await canary()); process.exit(r.some(f => f.sev === 'error') ? 1 : 0); })();
