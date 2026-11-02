// Time away's worth, measured (iq-m5-072, the user, 2 Nov). Two parts:
//   node tools/awaypace.mjs table [seeds=3] [warm=60]  what 1 hour, 8 hours, 1 day, 3 days and 7 days away give, under
//       the old rule (8 h full, half to 48 h, a quarter after, up to 7 days) and the new one (src/sim/awaytime.js): realm
//       hours lived, game days, contracts and the Company's levels gained, from a guild `warm` game days in (averaged
//       over the seeds; each absence from the same starting point)
//   node tools/awaypace.mjs road [days=4500] [seed=4100]  one guild down the long road with no input (the summary
//       model, as time away plays it), the game day of each milestone, then the real days it takes a player who plays
//       1 hour a day (and is away the other 23) or 3 hours a day (away 21), under the old rule and the new
import { player } from './police/sim.mjs';
import { awayLived } from '../src/sim/awaytime.js';
const OLD = [[8*3600, 1], [48*3600, .5], [Infinity, .25]];
const oldLived = secs => { let left = Math.min(7*86400, secs), from = 0, out = 0; for (const [to, k] of OLD){ const span = Math.min(left, to - from); if (span <= 0) break; out += span*k; left -= span; from = to; } return out; };
const PACE = 1.5, mode = process.argv[2] || 'table';
// a real hour lived (play or time away) is this many game days: 3600 s x PACE / DAY (1800)
const GD = 3600*PACE/1800;
if (mode === 'table'){
  const SEEDS = +(process.argv[3] || 3), WARM = +(process.argv[4] || 60), ABS = [['1 hour', 3600], ['8 hours', 8*3600], ['1 day', 86400], ['3 days', 3*86400], ['7 days', 7*86400]];
  const rows = {};
  for (let s = 0; s < SEEDS; s++){
    for (const [rule, f] of [['old', oldLived], ['new', awayLived]]) for (const [name, secs] of ABS){
      const P = await player(4100 + s*1100), {g, advance, M} = P, Re = M.Re; let n = 0; P.hooks.settled.push(() => n++);
      while (Re.dayNo(g) < WARM) advance(Re.HOUR);
      const C = M.Co.fixCompany(g).members, lv0 = C.map(m => g.heroes[m].lv), c0 = g.clock, lived = f(secs), end = c0 + lived*PACE; n = 0;
      while (g.clock < end){ advance(Math.min(Re.HOUR, end - g.clock)); }
      const lv = C.map((m, i) => (g.heroes[m] ? g.heroes[m].lv : lv0[i]) - lv0[i]).reduce((a, b) => a + b, 0)/C.length;
      const r = rows[rule + name] || (rows[rule + name] = {rule, name, h: lived/3600, days: 0, k: 0, lv: 0, n: 0}); r.days += (g.clock - c0)/Re.DAY; r.k += n; r.lv += lv; r.n++; } }
  console.log(`From a guild ${WARM} game days in, averaged over ${SEEDS} seeds:`);
  console.log('away      rule  realm lived  game days  contracts  Company levels');
  for (const [name] of ABS) for (const rule of ['old', 'new']){ const r = rows[rule + name]; console.log(`${name.padEnd(9)} ${rule}   ${(r.h).toFixed(2).padStart(6)} h   ${(r.days/r.n).toFixed(1).padStart(8)}   ${(r.k/r.n).toFixed(1).padStart(8)}   ${(r.lv/r.n).toFixed(1).padStart(8)}`); }
} else {
  const DAYS = +(process.argv[3] || 4500), SEED = +(process.argv[4] || 4100);
  const {g, advance, M} = await player(SEED), Re = M.Re, at = {};
  const mark = (k, d) => { if (at[k] == null) at[k] = d; };
  while (Re.dayNo(g) < DAYS){ advance(Re.HOUR); const d = Re.dayNo(g);
    const lv = Math.min(...M.Co.fixCompany(g).members.map(n => (g.heroes[n] || {}).lv || 1));
    for (const L of [20, 40, 60, 88]) if (lv >= L) mark(`Company level ${L}`, d);
    for (const r of ['D', 'C', 'B', 'A', 'S']) if (Re.rankIndex(g.realm.rank) >= Re.rankIndex(r)) mark(`rank ${r}`, d);
    const E = g.realm.end || {}; if (E.met && Object.keys(E.met).filter(k => k !== 'boss' && E.met[k]).length >= 4) mark('end game (every mark but the world boss)', d);
    if (d % 500 === 0 && !at['_' + d]){ at['_' + d] = 1; process.stderr.write(`day ${d}: rank ${g.realm.rank}, Company level ${lv}\n`); } }
  const per = (play, rule) => play*GD + rule((24 - play)*3600)/3600*GD;
  const P1o = per(1, oldLived), P1n = per(1, awayLived), P3o = per(3, oldLived), P3n = per(3, awayLived);
  console.log(`Seed ${SEED}. Game days a real day: 1 h of play a day ${P1o.toFixed(1)} before, ${P1n.toFixed(1)} now; 3 h a day ${P3o.toFixed(1)} before, ${P3n.toFixed(1)} now.`);
  console.log('milestone                                  game day   1 h/day before  now      3 h/day before  now');
  for (const [k, d] of Object.entries(at)) if (!k.startsWith('_')) console.log(`${k.padEnd(42)} ${String(d).padStart(7)}   ${(d/P1o).toFixed(0).padStart(8)}  ${(d/P1n).toFixed(0).padStart(6)}   ${(d/P3o).toFixed(0).padStart(10)}  ${(d/P3n).toFixed(0).padStart(6)}`);
}
