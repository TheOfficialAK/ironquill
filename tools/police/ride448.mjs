// RIDE never freezes the game (27 Dec; sim/warband.js warPrep): a raid on a rival's hall is worked out a slice a frame
// while the warband rides, and ends to the last field as it does worked out in the press. Two raids on a small guild's
// own case, one whose Steward calls his party home and one with nobody to call:
//   once    worked out in the press (tools, checks)
//   slices  a few milliseconds at a time with another raid stepped between them, saved and loaded half way, the rest at
//           once (what main.js does when the hour that needs it comes): the same band, squads, Company, rival and feed
//   press   sliced, the press itself plays no fight; the clock may not reach the hour that needs the end
// Its canary: a slice that ends the raid by other inputs must be caught.
// The same for a raid on our own hall, a guild's and the Cult's (hall; sim/vault.js startRaid, sim/monraid.js monPrep): it
// begins with nothing fought, is saved and loaded half way with the work so far lost, is brought up to now in slices, and
// settles at the same moment into the same guild, whatever its heroes wore or learned meanwhile. Its canary as above.
// The Steward's weighing of a raid just scouted (read; sim/raidcall.js readAhead): his readings are played through the hour
// before he needs them, saved and loaded half way with them lost, and he decides what he would have decided, the whole guild
// alike, with nothing left to play in his hour. And what lets a reading stand while moods and experience move (own): a
// raid whose defenders are all moved by nearly as much as it says they may be goes the same, blow for blow. Its canary:
// moved by more, it does not.
import { F, ROOT } from './lib.mjs';
const A = 'a raid worked out while the warband rides', B = 'a raid on the hall worked out as it plays', C = 'the Steward weighs a raid ahead of his hour', at = 'src/sim/warband.js', imp = f => import(ROOT + '/src/sim/' + f);
/* a guild of rank C, its Company and a squad at home, and a guild near it with its best out on the road (or everyone home) */
export async function guild(call){
  const G = await imp('guild.js'), Ri = await imp('rivals.js'), Re = await imp('realm.js'), I = await imp('items.js'), {rng} = await imp('rng.js'), Tv = await imp('travel.js'), Sq = await imp('squads.js'), Wb = await imp('warband.js');
  const g = G.newGuild(); g.realm.seed = 4480; Ri.freshRivals(g.realm); g.realm.rank = 'C'; g.realm.renown = 16000; g.clock = 12*Re.DAY + 9*Re.HOUR + 20; g.realm.lastHour = Math.floor(g.clock/Re.HOUR); g.realm.lastDay = Re.dayNo(g);
  const r = rng(448), names = ['knight', 'cleric', 'ranger', 'mage'].map((cls, i) => { const n = 'Rider ' + 'ABCD'[i] + 'son'; g.heroes[n] = {cls, xp: 0, perks: [], acumen: .6, traits: ['brave'], mood: .2, duty: 'party', joined: 0}; return n; });
  for (const h of Object.values(g.heroes)){ h.lv = 24; h.gear = I.starterKit(r, h.cls, 24); for (const p of Object.values(h.gear)) if (p) p.at = 0; }
  const S = Sq.fixSquads(g); S.list = [{id: 1, name: 'No Quarter', members: names, order: 'guard', n: 0, wins: 0}];
  const q = g.realm.rivals.list.filter(z => z.alive && !z.cult && z.heroes.length >= 8 && !z.camp).sort((a, b) => a.id - b.id)[0]; q.heroes = q.heroes.slice(0, 9); q.stand = -40; q.out = []; q.trip = null; q.held = 0;
  q.heroes.forEach((h, i) => { h.lv = call ? i < 4 ? 26 : 12 : 20; h.pt = 0; h.rest = 0; });
  if (call){ const s = Re.SITES.find(z => !z.dyn && !z.north && z.node && z.grade === 3), L = Tv.nightLegs(20, 7); q.pid = 1; q.heroes.slice(0, 4).forEach(h => { h.pt = 1; }); q.trip = {site: s.id, ent: 'main', start: g.clock - 2*Re.HOUR, end: g.clock + 90*Re.HOUR, travel: 20, oh: L.hours, ih: 2, lo: L.legs, lb: L.legs, from: q.home, to: q.home, pid: 1}; }
  return {g, q, Wb, Re}; }
/* what the ride leaves behind, whatever the order of a record's fields */
export const left = g => JSON.stringify({band: g.realm.war.band, trip: g.realm.trip, squads: g.squads, rivals: g.realm.rivals, feed: g.realm.feed}, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(z => [z, v[z]])) : v);
export async function sim(bent){ const out = [], say = m => out.push(F('error', A, m, at)), RU = await imp('run.js');
  for (const call of bent ? [true] : [true, false]){ const what = call ? 'with a party to call home' : 'with nobody to call home';
    const a = await guild(call), {Wb, Re} = a, was = Wb.WARPREP.later;
    try {
      Wb.WARPREP.later = false; const why = Wb.launchRaid(a.g, a.q); if (why){ say(`The case ${what} cannot be set up: ${why}`); continue; }
      const B = a.g.realm.war.band; if (!B.result || B.pend) say(`Worked out in the press, the raid ${what} has no end.`); if (call && a.q.trip.rc == null){ say('The case with a party to call home never calls it: the check cannot set up its case.'); continue; }
      const b = await guild(call); Wb.WARPREP.later = true; const t0 = performance.now(); Wb.launchRaid(b.g, b.q); const press = performance.now() - t0; let g = b.g;
      if (!g.realm.war.band.pend || g.realm.war.band.result) say(`The press of RIDE still fights the raid out ${what}.`); if (press > 400) say(`The press of RIDE takes ${Math.round(press)} ms ${what}.`);
      if (!(Wb.warEdge(g) > g.clock && Wb.warEdge(g) <= (g.realm.lastHour + 1)*Re.HOUR)) say(`The clock may pass the hour that needs the raid's end ${what}.`);
      if (Wb.launchRaid(g, b.q) !== 'A warband is already out.') say(`A second press of RIDE sends a second warband ${what}.`);
      const other = RU.newRaid(a.g.realm.war.band.inputs), slice = n => { for (let i = 0; i < n; i++){ if (Wb.warPrep(g, 6)) return true; for (let k = 0; k < 3; k++) if (!other.result) RU.raidStep(other); } return false; };
      if (slice(40)) say(`The raid ${what} was over before it could be saved half way.`); g = JSON.parse(JSON.stringify(g)); slice(40); if (bent) g.realm.war.band.pend.call.inputs.raiders.pop(); if (!Wb.warPrep(g, Infinity)) say(`Asked to finish, the raid ${what} is still being worked out.`);
      if (left(g) !== left(JSON.parse(JSON.stringify(a.g)))) say(`Worked out in slices, the raid ${what} does not end as it does in the press.`); if (Wb.warEdge(g) !== Infinity) say('The clock is still held after the raid is known.');
    } finally { Wb.WARPREP.later = was; } }
  return out; }
export async function canary(){ return (await sim(true)).some(f => /does not end as it does/.test(f.msg || f.text || '')) ? null : 'a raid ended by other inputs was not caught'; }
/* a raid on the hall about to begin: the guild above, its attackers at the gate this very hour */
async function besieged(cult){ const {g, q, Re} = await guild(false), V = await imp('vault.js'); q.heroes.forEach(h => { h.lv = 26; });
  g.gold = 40000; for (const id of ['barracks', 'tavern', 'treasury']) g.rooms[id] = 2; const at = g.clock + Re.HOUR;
  V.fixVault(g).plan = cult ? {cult: true, by: 'cult', name: 'The Ashen Cult', cols: ['#c33', '#222'], at, seen: g.clock} : {by: q.id, name: q.name, cols: q.banner.cols, at, seen: g.clock, tries: 0}; return {g, V, Re}; }
const sorted = (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(z => [z, v[z]])) : v, copy = g => JSON.parse(JSON.stringify(g));
/* what the raid's inputs still share with the guild: a change to it would reach the fight (colours aside: they are only drawn) */
function shares(g, L){ const mine = new Set(), hit = []; const walk = (o, f, p) => { if (!o || typeof o !== 'object' || o === L) return; if (f(o, p) === false) return; for (const k in o) walk(o[k], f, p + '.' + k); };
  walk(g, o => mine.has(o) ? false : (mine.add(o), true), ''); walk(L.inputs, (o, p) => { if (mine.has(o) && !/cols$/.test(p)) hit.push(p); }, ''); return hit; }
export async function hall(bent){ const out = [], say = m => out.push(F('error', B, m, 'src/sim/monraid.js')), M = await imp('monraid.js'), now = Date.now; Date.now = () => 1798300000000;      /* (a record's own stamp, the same on both) */
  try { for (const cult of bent ? [true] : [true, false]){ const what = cult ? 'the Cult\'s' : 'a guild\'s', {g: g0, V, Re} = await besieged(cult);
    /* the clock a second at a time to the raid's settling, or to a moment of it */
    const pass = (g, until, each) => { for (let k = 0; k < 4000 && (until == null ? g.realm.raids.live : g.clock < until); k++){ g.clock += 1; const hr = Math.floor(g.clock/Re.HOUR); while (g.realm.lastHour < hr) V.raidHour(g, ++g.realm.lastHour, []); V.raidDue(g); if (each) each(g); } return !g.realm.raids.live; };
    const t0 = performance.now(); for (let k = 0; k < 4 && !g0.realm.raids.live; k++){ g0.realm.lastHour++; g0.clock = g0.realm.lastHour*Re.HOUR + 1; V.raidHour(g0, g0.realm.lastHour, []); } const began = performance.now() - t0, L = g0.realm.raids.live;
    if (!L){ say(`The case of ${what} raid never begins: the check cannot set up its case.`); continue; }
    if (!L.pend || L.result) say(`${what} raid on the hall is still fought out as it begins.`); if (began > 400) say(`The hour ${what} raid begins takes ${Math.round(began)} ms.`);
    const sh = shares(g0, L); if (sh.length) say(`${what} raid still shares with the guild: ${sh.slice(0, 4).join(', ')}.`);
    const a = copy(g0), b0 = copy(g0); M.monPrep(a, Infinity); const len = a.realm.raids.live.end - a.realm.raids.live.start; if (!pass(a)) say(`${what} raid never settles.`);
    pass(b0, b0.clock + len/2, g => M.monPrep(g, 2, true)); if (!b0.realm.raids.live) { say(`${what} raid was over before it could be saved half way.`); continue; }
    const b = copy(b0), away = copy(g0); if (bent) b.realm.raids.live.inputs.raiders.pop(); away.realm.raids.live.inputs.seed++; M.monPrep(away, 1, true);      /* (another raid begun: the work so far is gone, as it is when the game is loaded) */
    if (b.realm.raids.live.pend){ if (!M.monBehind(b)) say(`Loaded half way, ${what} raid is not seen to be behind the clock.`); let n = 0, w = 0; while (M.monBehind(b) && n++ < 5000){ const t = performance.now(); M.monPrep(b, 5, true); w = Math.max(w, performance.now() - t); } if (n < 2 || M.monBehind(b)) say(`Loaded half way, ${what} raid is not brought up to now in slices.`); if (w > 400) say(`Bringing ${what} raid up to now holds the game ${Math.round(w)} ms at once.`); }
    pass(b); if (JSON.stringify(a, sorted) !== JSON.stringify(b, sorted)) say(`Worked out in slices and loaded half way, ${what} raid does not end as it does in one go.`);  }
  } finally { Date.now = now; } return out; }
export async function hallCanary(){ return (await hall(true)).some(f => /does not end as it does/.test(f.msg || f.text || '')) ? null : 'a raid on the hall ended by other inputs was not caught'; }
/* the guild above with its squad on jobs of its own, a raid it cannot hold without it scouted for tomorrow; the hour passed as main.js passes it */
export async function read(){ const out = [], say = m => out.push(F('error', C, m, 'src/sim/raidcall.js')), RC = await imp('raidcall.js'), Sq = await imp('squads.js'), Ha = await imp('hall.js'), Co = await imp('company.js'), Rl = await imp('relics.js');
  for (const cult of [true, false]){ const what = cult ? 'the Cult\'s' : 'a guild\'s', {g: g0, Re} = await besieged(cult); g0.squads.list[0].order = 'contracts'; g0.realm.raids.plan.at = g0.clock + 20*Re.HOUR;
    const first = g => { g.realm.lastHour++; Co.fixCompany(g); Rl.fixRelics(g); Rl.seedRivalRelics(g); }, edge = (g0.realm.lastHour + 1)*Re.HOUR, pass = (g, until, each) => { while (g.clock < until){ Ha.tickHall(g, 1, []); if (each) each(g); } };
    const a = copy(g0), b0 = copy(g0); pass(a, edge); first(a); Sq.squadsHour(a, {}); if (!a.realm.raids.plan.read || !a.realm.raids.plan.read.n){ say(`The Steward reads nothing of ${what} raid: the check cannot set up its case.`); continue; }
    const eve = g => () => { const G = copy(g); G.clock = Math.max(G.clock, (G.realm.lastHour + 1)*Re.HOUR); first(G); return Sq.squadsEve(G); };
    if (RC.readEdge(b0) !== edge) say(`The clock may pass the hour in which he weighs ${what} raid with the readings not played.`);
    pass(b0, edge - 40, g => RC.readAhead(g, 2, eve(g))); const b = copy(b0); let n = 0; pass(b, edge - 5); while (!RC.readAhead(b, 5, eve(b)) && n++ < 20000);
    if (RC.readEdge(b) !== Infinity) say(`The clock is still held after ${what} raid is weighed.`); pass(b, edge); while (!RC.readAhead(b, 5, eve(b), true)); if (!n) say(`${what} raid is weighed all at once.`);
    first(b); const t = performance.now(); Sq.squadsHour(b, {}); const w = performance.now() - t; if (w > 400) say(`The hour in which he weighs ${what} raid takes ${Math.round(w)} ms.`);
    const x = JSON.stringify(a, sorted), y = JSON.stringify(b, sorted); if (x !== y) say(`Weighed ahead of his hour, ${what} raid does not leave the guild as it does weighed within it.`); }
  return out.concat(await own()); }
async function own(bent){ const {g, V, Re} = await besieged(false), RC = await imp('raidcall.js'), RU = await imp('run.js'); for (let k = 0; k < 4 && !g.realm.raids.live; k++){ g.realm.lastHour++; g.clock = g.realm.lastHour*Re.HOUR + 1; V.raidHour(g, g.realm.lastHour, []); } const L = g.realm.raids.live; if (!L) return [F('error', C, 'The raid never begins: the check cannot set up its case.', 'src/sim/raidcall.js')];
  const I0 = L.inputs, moods = [.56, -.56, .5, -.5, .8, 0]; I0.defenders.forEach((d, i) => { d.mood = moods[i % 6]; d.xp = Math.floor(Re.xpNeed(d.lv)*(i % 2 ? .998 : .4)); });
  const play = (I, watch) => { const run = RU.newRaid(copy(I)), ok = watch && RC.watchOwn(run, I.defenders), T = []; for (let n = 0; n < 30000 && !run.result; n++){ RU.raidStep(run); run.events.length = 0; if (n % 20 === 0) T.push(run.heroes.concat(run.foes).map(u => [u.x, u.y, u.hp, u.lv])); } return {t: JSON.stringify(T), ok: ok && ok()}; };
  const A1 = play(I0, true), I2 = copy(I0); I2.defenders.forEach((d, i) => { const [m, x] = A1.ok[i], s = i % 2 ? -1 : 1, k = bent ? 0 : .98; d.mood = bent ? -d.mood : d.mood + s*m*k; d.xp = bent ? 0 : Math.max(0, d.xp + s*x*k); });
  return play(I2).t === A1.t ? [] : [F('error', C, 'A raid whose defenders stand within what its reading allows does not go the same: moods or experience are read somewhere the reading does not watch.', 'src/sim/raidcall.js')]; }
export async function readCanary(){ return (await own(true)).some(f => /does not go the same/.test(f.msg || f.text || '')) ? null : 'a raid whose defenders stand elsewhere was taken for the same'; }
