/* The Steward calls squads home for a raid (iq-m5-197, the user's point 7): plays guilds with squads out, then scouts a
   raid by a strong rival and reports the Steward's reading, who he called, whether each could be back in time, and the
   raiders' road. Usage: node tools/raidcall205.mjs [guilds=3] [strength=+6] [v=0] */
import { player } from './police/sim.mjs';
const N = +(process.argv[2] || 3), UP = +(process.argv[3] ?? 6), V = +(process.argv[4] || 0);
const imp = f => import(new URL('../' + f, import.meta.url));
const RC = await imp('src/sim/raidcall.js'), VA = await imp('src/sim/vault.js');
export async function scenario(seed, up, o = {}){
  const {g, advance, M} = await player(seed), { HOUR, DAY } = M.Re;
  g.rooms.barracks = 5; g.gold = 5e5;
  const CL = ['knight', 'cleric', 'ranger', 'mage', 'paladin', 'rogue', 'warlock', 'bard'];
  for (let i = 0; i < (o.heroes || 16); i++) g.heroes['Hand' + i] = {cls: CL[i % CL.length], lv: 14, xp: 0, perks: [], acumen: .7, traits: ['brave'], gear: {}, mood: 0, duty: 'party', joined: 0};
  for (const h of Object.values(g.heroes)){ h.lv = Math.max(h.lv || 1, 14); }
  for (let h = 0; h < (o.hours || 30); h++) advance(HOUR);
  // the squads far afield (a long road out, a long one home), so the Steward's call matters: the hall is left to the few at home
  if (o.far !== false) for (const z of g.squads.list){ const T = z.trip; if (!T || T.recalled) continue; const k = 30*HOUR; T.arrive += k; T.done += k; T.end += 2*k; if (T.legs) T.legs = null; }
  if (o.yours){ g.charter.callSquads = false; for (const z of g.squads.list) z.order = 'contracts'; }      // the Charter keeps squads on your orders
  const R = g.realm, q = R.rivals.list.find(z => z.alive && z.heroes.length >= 4 && !z.trip) || R.rivals.list[0];
  q.heroes = q.heroes.slice(0, 6).map(h => Object.assign(h, {lv: 14 + up})); while (q.heroes.length < (o.band || 48)) q.heroes.push({cls: ['knight', 'ranger', 'mage', 'cleric'][q.heroes.length % 4], lv: 14 + up, name: 'Extra' + q.heroes.length});      // (iq-m5-218, G5: a great guild, so its warband is a real threat to the watch and the eight)
  q.alive = true; q.trip = null;
  const RR = VA.fixVault(g); RR.protectUntil = 0; RR.live = null; RR.plan = {by: q.id, name: q.name, cols: q.banner.cols, at: g.clock + (o.at || 8)*HOUR, seen: g.clock, tries: 0}; VA.raidRoad(g, q, RR.plan);
  const before = g.squads.list.map(z => ({id: z.id, name: z.name, trip: !!z.trip, order: M.Sq ? null : null}));
  advance(HOUR);
  return {g, advance, M, P: RR.plan, q, before};
}
if (process.argv[1] && process.argv[1].endsWith('raidcall205.mjs')){
  for (let k = 0; k < N; k++){ const {g, P, before, advance, M} = await scenario(4100 + k*1100, UP, {at: +(process.argv[5] || 8)});
    const I = P.read; console.log(`guild ${k}: squads ${g.squads.list.length} (${before.filter(b => b.trip).length} out), read ${I ? `${I.before}/${I.n} -> ${I.held}/${I.n}` : 'none'}, called ${I ? I.called.map(c => c.name + (c.turn ? ' (turned back)' : '')).join(', ') || 'none' : '-'}${I && I.capped ? ', capped' : ''}${I && I.late.length ? `, late ${I.late.length}` : ''}`);
    console.log(`  road from ${P.road.from}, leaves in ${((P.road.leave - (g.clock - 3600/24*1)) / 75).toFixed(1)} h, ${P.road.oh.toFixed(1)} h on the road`);
    if (V) for (const e of g.realm.feed.slice(-6)) console.log('  feed:', e.text);
    // play on through the raid and the protection: called squads go back to their own orders
    for (let h = 0; h < 24*4; h++) advance(75);
    const still = g.squads.list.filter(z => z.raidCall).length; console.log(`  after: last raid ${g.realm.raids.last ? (g.realm.raids.last.won ? 'held' : 'lost') : 'none'}, still called ${still}`);
  }
}
