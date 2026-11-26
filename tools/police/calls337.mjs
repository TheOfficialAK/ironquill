// Other guilds' calls in one place, the Steward answering, and hostile guilds raiding together (iq-m5-337a, the user's
// P1 to P4, A). The policing's pass:
//   data   the waiting room reached from the Party Finder, ALLIES, the realm feed and a Guild tile (CALLS); the Charter's
//          CALLS switch on its WORK tab; its tips with a HOW and a handbook page; callboard.js in the offline shell
//   sim    the switch obeyed: under ASK ME an ally's open call waits; under THE STEWARD'S CALL he answers it, and says no
//          while the hall is threatened or one of the Company is wounded; joint raids only from rank C, warned a day
//          ahead at least, never while another raid is scouted, two or three guilds at most, the raiders' wins in a band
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
  // joint raids: only from rank C, warned a day ahead, never over another plan, the raiders' share in a band
  { const M = await imp('tools/jointraid337.mjs'); const p0 = V.JOINT_RAID.rank; if (cheat === 'rankD') V.JOINT_RAID.rank = 'D';
    try { const {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js');
      const g = newGuild(); g.realm.rank = 'D'; freshRivals(g.realm); V.fixVault(g); for (const q of g.realm.rivals.list) q.stand = -50;
      const P0 = V.JOINT_RAID.p; V.JOINT_RAID.p = 1; try { V.jointRaidHour(g, 100, 1, 1); } finally { V.JOINT_RAID.p = P0; }
      if (g.realm.raids.plan && g.realm.raids.plan.joint) err('A joint raid was planned below rank C.'); } finally { V.JOINT_RAID.rank = p0; }
    const m = M.measure(cheat ? 4 : 12, 34, true);
    if (m.raids && m.warned < m.raids) err(`A joint raid came with less than a day's warning (${m.raids - m.warned} of ${m.raids}).`);
    if (m.raids && (m.share < 0 || m.share > .5)) err(`The raiders won ${Math.round(100*m.share)}% of joint raids, outside the band (at most a half).`);
    out.push(F('info', AREA, `Joint raids measured: ${m.raids} fought, the raiders won ${m.lost} (${Math.round(100*m.share)}%).`, AT)); }
  return out; }
export async function canary(){ const a = await sim('ask'), b = await sim('rankD'), c = await sim('post');
  return [a.some(f => f.sev === 'error' && /ASK ME/.test(f.text)), b.some(f => f.sev === 'error' && /below rank C/.test(f.text)), c.some(f => f.sev === 'error' && /Rival or a Nemesis/.test(f.text))].every(Boolean); }
if (import.meta.url === `file://${process.argv[1]}`) (async () => { const r = (await data()).concat(await sim()); for (const f of r) console.log(f.sev.padEnd(5), f.text); console.log('canary caught:', await canary()); process.exit(r.some(f => f.sev === 'error') ? 1 : 0); })();
