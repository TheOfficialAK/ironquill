// the other guilds grow by what they do (26 Dec, the user: "rivals guilds don't seem to realistically grow or perform", "it's
// just how the world should work"; src/sim/rivals.js SQUADS, tripsOf, homeHands, moreOut):
//   parties  the bigger the guild, the more parties it has out; nobody on two at once; a quarter of the hands at home
//   learning only those who went learn from a run: a guild kept at home gains no renown
//   raids    whoever is out is not at the hall (sim/warband.js outAt)
//   closing  nobody sets out for a short-lived dungeon that closes before they are out; a party walking home holds none open
//   gone     a party home from a dungeon no longer in the realm is simply home
//   old      a save from before (one trip, no party on it) goes on: that party still out, nothing lost, no jump in renown
// Its canary: a hero sent out while already on the road must be caught.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'the other guilds grow by what they do', at = 'src/sim/rivals.js', imp = f => import(ROOT + '/src/' + f);
export async function sim(bent = {}){ const out = [], say = m => out.push(F('error', A, m, at));
  const Ri = await imp('sim/rivals.js'), Wb = await imp('sim/warband.js'), Re = await imp('sim/realm.js'), {g, advance} = await player(4100), HOUR = Re.HOUR; advance(HOUR); const L = g.realm.rivals.list;
  const live = () => g.realm.rivals.list.filter(q => q.alive && !q.cult), run = days => { for (let h = 0; h < days*24; h++){ g.clock = (g.clock || 0) + HOUR; Ri.rivalsHour(g); } };
  /* a save from before: the first party's trip as it was kept, nobody marked on it */
  run(2); for (const q of L){ delete q.out; delete q.pid; for (const h of q.heroes) delete h.pt; if (q.trip) delete q.trip.pid; }
  const was = new Map(live().map(q => [q.id, q.renown])), n0 = new Map(live().map(q => [q.id, q.heroes.length]));
  for (const q of live()) if (q.trip && Ri.homeHands(q, g.clock).length > q.heroes.length - Math.min(3, q.heroes.length)) say(`${q.name}, from an older save, has a party out and yet everybody at home.`);
  run(1); for (const q of live()) if (was.has(q.id) && Math.abs(q.renown - was.get(q.id)) > Math.max(400, was.get(q.id)*.02)) say(`${q.name}'s renown jumps from ${was.get(q.id)} to ${q.renown} in the first day of an older save.`);
  run(12); if (bent.twice){ const q = live().find(q => (q.out || []).length > 1), h = q.heroes.find(h => h.pt === q.out[0].pid); q.heroes.push(Object.assign({}, h, {pt: q.out[1].pid})); }
  const big = [], small = [];
  for (const q of live()){ const T = Ri.tripsOf(q), home = Ri.homeHands(q, g.clock), away = Wb.outAt(q, g.clock); (q.heroes.length >= 60 ? big : q.heroes.length <= 10 ? small : []).push(T.length);
    if (new Set(q.heroes.map(h => h.name)).size < q.heroes.length && bent.twice) say(`A hero of ${q.name} is on two parties at once.`);
    for (const t of T) if (t.pid && t.end > g.clock && Ri.partyOf(q, t).length < 1 && !q.lost) say(`${q.name} has a party out with nobody in it.`);
    if ((q.out || []).length && home.length < Math.floor(q.heroes.length*Ri.SQUADS.watch) - 1 - (q.lost || 0)) say(`${q.name} leaves ${home.length} of ${q.heroes.length} at home.`);
    if (home.some(h => away.includes(q.heroes.indexOf(h))) && !away.length) say(`${q.name}: someone at home counted as away.`);
    if (away.length < q.heroes.length - home.length) say(`${q.name}: a raid would find heroes at the hall who are out on the road.`); }
  for (const q of live()) for (const t of Ri.tripsOf(q)){ if (t.oh == null || t.ih == null) continue; const s = Re.siteById(t.site), done = Ri.tripIn(t) + t.ih*HOUR; if (!s) continue;
    if (s.dyn && s.until != null && Math.floor(done/Re.DAY) + 1 >= s.until) say(`${q.name} has a party in ${s.id} past the day it closes.`);
    if (!Ri.rivalBound(q, s.id, done - 1)) say(`${q.name}'s party inside ${s.id} does not keep it open.`);
    if (Ri.tripsOf(q).filter(x => x.site === t.site).length === 1 && Ri.rivalBound(q, s.id, done + 1)) say(`${q.name}'s party walking home still keeps ${s.id} open.`); }
  const mean = a => a.reduce((x, y) => x + y, 0)/Math.max(1, a.length);
  if (!(mean(big) > mean(small)*3)) say(`The great guilds have ${mean(big).toFixed(1)} parties out and the small bands ${mean(small).toFixed(1)}: size should tell.`);
  /* a party home from a dungeon the realm no longer lists: it is home, and the hour goes on (441: the game stopped on it) */
  const q = live().find(q => (q.out || []).length && q.trip); if (!q) say('No guild with two parties out to try a vanished dungeon on.');
  else { const T = q.out[0]; T.site = q.trip.site = 'no-such-dungeon'; T.end = q.trip.end = g.clock; try { run(1); if ((q.out || []).includes(T)) say(`${q.name}'s party from a dungeon that is gone never comes home.`); } catch (e){ say(`The hour stops on a party home from a dungeon that is gone: ${e.message}`); } }
  return out; }
export const canary = async () => (await sim({twice: true})).some(e => /two parties/.test(e.message || e.text || JSON.stringify(e))) ? null : 'A hero on two parties at once went unseen.';
if (process.argv[1] && process.argv[1].endsWith('rivalsgrow.mjs')){ for (const f of await sim()) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); }
