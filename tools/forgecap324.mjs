// The forge's weekly ceiling measured (iq-m5-324b, the user's ask of 21 Nov): the long road, seeds 4100 and 6100, about
// 500 game days with no input under Arm, with the ceiling (a third of the week's income) and without it (FORGE_CAP.share
// 1e9). At days 150, 300 and 500: the Company's and the squads' mean item power and their gear's fight numbers
// (sim/run.js heroFight: damage a second, toughness), and gold in hand. Numbers only; nothing is tuned here.
// Usage: node tools/forgecap324.mjs [seeds=4100,6100] [days=500] [with|without|both]
import { player } from './police/sim.mjs';
const FO = await import('../src/sim/forge.js'), RN = await import('../src/sim/run.js'), IT = await import('../src/sim/items.js');
const seeds = (process.argv[2] || '4100,6100').split(',').map(Number), DAYS = +(process.argv[3] || 500), W = process.argv[4] || 'both', MARKS = [150, 300, 500].filter(d => d <= DAYS);
const mean = a => a.length ? a.reduce((x, y) => x + y, 0)/a.length : 0;
function side(g, names){ const P = [], D = [], T = [];
  for (const n of names){ const h = g.heroes[n]; if (!h) continue; const its = IT.SLOTS.map(s => (h.gear || {})[s]).filter(Boolean); P.push(mean(its.map(i => i.power || 0)));
    try { const F = RN.heroFight(h, h.gear || {}); D.push(F.dps || 0); T.push(F.tough || 0); } catch (e) {} }
  return {n: P.length, power: Math.round(mean(P)), dps: Math.round(mean(D)*10)/10, tough: Math.round(mean(T)*10)/10}; }
for (const seed of seeds) for (const cap of W === 'both' ? [true, false] : [W === 'with']){
  FO.FORGE_CAP.share = cap ? 1/3 : 1e9;
  const {g, advance, M} = await player(seed), Re = M.Re, rows = []; if (g.charter) g.charter.purse = 'Arm';
  while (Re.dayNo(g) < DAYS + 1 && rows.length < MARKS.length){ advance(Re.HOUR); const d = Re.dayNo(g);
    if (d >= MARKS[rows.length]){ const co = (g.company && g.company.members) || [], sq = [...new Set(((g.squads && g.squads.list) || []).flatMap(q => q.members))].filter(n => !co.includes(n));
      rows.push({day: d, co: side(g, co), sq: side(g, sq), gold: Math.round(g.gold || 0), forge: Math.round(((g.forge || {}).spent) || 0)}); } }
  console.log(`seed ${seed}, ${cap ? 'with the ceiling' : 'without it'}`);
  for (const r of rows) console.log(`  day ${r.day}: Company ${r.co.n} power ${r.co.power} dps ${r.co.dps} tough ${r.co.tough} | squads ${r.sq.n} power ${r.sq.power} dps ${r.sq.dps} tough ${r.sq.tough} | gold ${r.gold} | forge spent ${r.forge}`); }
