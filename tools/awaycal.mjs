// Calibrates the time-away summary model against real runs: win rate, floors, gold, items, XP weight and time, for
// parties at a level gap and with or without boss knowledge. Usage: node tools/awaycal.mjs [n] [grades] [gaps] [know: 0|1]
import { newRun, step } from '../src/sim/run.js';
import { resolveContract } from '../src/sim/away.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { placeWhere } from '../src/sim/puzzles.js';
const n = +(process.argv[2] || 10), grades = (process.argv[3] || '1,2,3').split(',').map(Number), gaps = (process.argv[4] || '0').split(',').map(Number), K = +(process.argv[5] || 0);
const names = [['Brann', 'knight', .74], ['Wren', 'ranger', .78], ['Odrin', 'mage', .6], ['Sefa', 'cleric', .7]];
function learned(){ const k = {}; for (const [nm] of names) for (const m of ['bolt', 'adds', 'hands', 'sweep', 'charge', 'brand', 'bulwark', 'stomp', 'slam', 'prison', 'ward', 'rot']) k[nm + '.' + m] = 2; k.gravecaller = k.sentinel = k.warden = 4; return k; }
for (const gr of grades) for (const gap of gaps){
  const site = SITES.filter(s => s.grade === gr)[1], G = GRADES[gr], lv = Math.max(1, site.level + gap);
  const opts = {level: site.level, grade: gr, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, lts: Array.from({length: G.floors}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller'), name: site.name, site: site.id, where: placeWhere(site)};
  const party = names.map(([name, cls, acumen]) => ({name, cls, lv, acumen}));
  const gs = {party, heroes: {}, bonds: {}, best: lv};
  const acc = {real: [0, 0, 0, 0, 0, 0, 0], sum: [0, 0, 0, 0, 0, 0, 0]};
  for (let s = 1; s <= n; s++){
    const run = newRun(Object.assign({seed: s*7919 + gr*31 + gap, know: K ? learned() : {}, party}, opts)); while (!run.result && run.t < 12000) step(run);
    if (run.result){ const R = run.result; const a = acc.real; a[0] += R.won; a[1] += R.floors; a[2] += R.gold; a[3] += R.items.length; a[4] += R.stats.xp; a[5] += run.t; a[6] += R.fallen.length; }
    const S = resolveContract(gs, opts, s*7919 + gr*31 + gap + 5, K ? learned() : {}), R2 = S.result, b = acc.sum;
    b[0] += R2.won; b[1] += R2.floors; b[2] += R2.gold; b[3] += R2.items.length; b[4] += R2.stats.xp; b[5] += S.t; b[6] += R2.fallen.length;
  }
  const f = a => `win ${Math.round(100*a[0]/n)}%  floors ${(a[1]/n).toFixed(1)}  gold ${Math.round(a[2]/n)}  items ${(a[3]/n).toFixed(1)}  xpw ${Math.round(a[4]/n)}  t ${(a[5]/n/60).toFixed(1)}m  fallen ${a[6]}`;
  console.log(`G${gr} gap ${gap} know ${K}:\n  real ${f(acc.real)}\n  sum  ${f(acc.sum)}`);
}
