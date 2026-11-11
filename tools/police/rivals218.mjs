// Rival rosters on a played realm (iq-m5-218, the guild growth's G5): node tools/police/rivals218.mjs [days] [seed]
// prints the rivals' members by rank and style, the largest, how many disbanded, at a few points along the way.
const imp = p => import(new URL('../../' + p, import.meta.url));
await imp('src/sim/guild.js'); const { player } = await import('./sim.mjs'); const Re = await imp('src/sim/realm.js'), RV = await imp('src/sim/rivals.js');
const DAYS = +(process.argv[2] || 300), SEED = +(process.argv[3] || 4100), {g, advance} = await player(SEED);
for (let mark = 50; mark <= DAYS; mark += 50){ while (Re.dayNo(g) < mark) advance(Re.HOUR);
  const L = g.realm.rivals.list.filter(q => q.alive), n = L.map(q => q.heroes.length).sort((a, b) => a - b), by = {};
  for (const q of L){ (by[q.rank] = by[q.rank] || []).push(q.heroes.length); }
  console.log(`day ${mark}: ${L.length} guilds, members ${n[0]} to ${n[n.length - 1]}, median ${n[Math.floor(n.length/2)]}, sixty or more ${n.filter(x => x >= 60).length}; disbanded ${g.realm.rivals.gone}; by rank ${Object.entries(by).sort().map(([r, a]) => r + ' ' + Math.round(a.reduce((x, y) => x + y, 0)/a.length)).join(', ')}`); }
