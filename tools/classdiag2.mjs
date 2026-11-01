// Who goes down first, and how far from the healer (iq-m5-066 tuning). Usage: node tools/classdiag2.mjs grade n [party]
import { newRun, step } from '../src/sim/run.js';
import { realOpts, gradeSites } from './realopts.mjs';
const gr = +(process.argv[2] || 5), n = +(process.argv[3] || 8), line = (process.argv[4] || 'paladin,ranger,mage,berserker').split(',');
const site = gradeSites(gr)[+(process.env.SITE || 1)] || gradeSites(gr)[0], names = ['Brann', 'Wren', 'Odrin', 'Brynja'];
const first = {}, dists = [], healPct = []; let won = 0, downsAll = {};
for (let s = 1; s <= n; s++){
  const o = realOpts(site, s * 7919 + gr, s), run = newRun(Object.assign(o, {seed: s * 7919 + gr, party: line.map((cls, i) => ({name: names[i], cls, lv: site.level}))}));
  let got = false; const was = {}; let lowT = 0, inF = 0;
  while (!run.result && run.t < 12000){ step(run);
    const healer = run.heroes.find(h => h.cls === 'paladin' || h.cls === 'cleric');
    if (run.inFight){ inF++; if (healer && !healer.downed) for (const h of run.heroes) if (!h.downed && h !== healer && h.hp < h.maxHp*.5 && Math.hypot(h.x - healer.x, h.y - healer.y) > 6.5) lowT++; }
    for (const h of run.heroes){ if (h.downed && !was[h.name]){ downsAll[h.cls] = (downsAll[h.cls] || 0) + 1; if (!got){ got = true; first[h.cls] = (first[h.cls] || 0) + 1; if (healer) dists.push(Math.hypot(h.x - healer.x, h.y - healer.y).toFixed(1)); } } was[h.name] = h.downed; } }
  if (run.result && run.result.won) won++; healPct.push((100*lowT/Math.max(1, inF)).toFixed(0));
}
console.log(line.join(','), 'won', won + '/' + n, 'first down', JSON.stringify(first), 'downs', JSON.stringify(downsAll), 'dist', dists.join(' '), 'low-and-out-of-reach %', healPct.join(' '));
