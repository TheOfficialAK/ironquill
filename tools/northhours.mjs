// The northern band's proof (iq-m5-187, E3): no journey between older places changes its hours. Plans every pair of the
// older places, the hall, every lasting site and the forward camps' sites with this build and with another tree (the
// build before, BASE=<dir> holding its src/), under a spread of guilds (weather, the stables, the purse, the coach), and
// compares sim/company.js pathBetween's hours, fares and legs, and the walking road's length (no guild). Prints
// "hours unchanged" or every pair that moved.
// Usage: BASE=/path/to/old/checkout node tools/northhours.mjs [pairs-sample=all]
//        node tools/northhours.mjs --dump <out.json>     (this tree's table, for a later compare: --against <in.json>)
import { pathToFileURL } from 'node:url';
import { writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export async function table(root){
  const imp = p => import(pathToFileURL(resolve(root, p)).href);
  const W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), C = await imp('src/sim/company.js'), G = await imp('src/sim/guild.js');
  const old = W.PLACES.filter(p => !p.dyn && !p.hamlet && !p.hid).map(p => p.id);
  const ids = ['hall', ...old, ...R.SITES.filter(s => !s.dyn).map(s => s.id)];
  const guilds = [];
  for (const [wx, st, purse, gold] of [[0, 0, 'Arm', 500], [3, 2, 'Save', 10], [5, 3, 'Build', 900], [8, 1, 'Arm', 30]]){
    const g = G.newGuild ? G.newGuild() : {}; g.gold = gold; g.charter = Object.assign({}, g.charter || {}, {purse}); g.realm = g.realm || {}; g.realm.stable = st; g.realm.seed = 4100 + wx*977; g.clock = 1800*wx + 75*9; if (process.env.RANK) g.realm.rank = process.env.RANK;
    guilds.push(g); }
  const out = {};
  for (let i = 0; i < ids.length; i++) for (let j = 0; j < ids.length; j++){ if (i === j) continue; const a = ids[i], b = ids[j];
    const row = [Math.round(R.pathLen(C.pathBetween(a, b))*10)/10];
    for (const g of guilds){ const p = C.pathBetween(a, b, g); row.push(p.hours, p.fare || 0, (p.legs || []).map(L => L.mode + L.h).join(',')); }
    out[a + '>' + b] = row; }
  return out;
}
const isMain = !!process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain){
  const args = process.argv.slice(2), here = resolve(new URL('..', import.meta.url).pathname);
  if (args[0] === '--dump'){ writeFileSync(args[1], JSON.stringify(await table(here))); console.log('written', args[1]); process.exit(0); }
  const A = args[0] === '--against' ? JSON.parse(readFileSync(args[1], 'utf8')) : await table(process.env.BASE || here), B = await table(here);
  let n = 0, bad = []; for (const [k, v] of Object.entries(A)){ n++; const w = B[k]; if (!w || JSON.stringify(v) !== JSON.stringify(w)) bad.push([k, v, w]); }
  console.log(`${n} journeys compared (${Object.keys(B).length} now)`);
  if (bad.length){ for (const [k, v, w] of bad.slice(0, 30)) console.log(k, JSON.stringify(v), '->', JSON.stringify(w)); console.log(`${bad.length} journeys moved`); process.exit(1); }
  console.log('hours unchanged');
}
