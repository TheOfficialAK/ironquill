import { newRun, step } from '../src/sim/run.js';
const n = +(process.argv[2] || 30), out = []; let tot = 0;
for (let s = 1; s <= n; s++){ const run = newRun({seed: s * 7919}); const t0 = Date.now(); const fl = [];
  while (!run.result && run.t < 6000){ const f = run.floorIdx; step(run); if (f !== run.floorIdx) fl.push(Math.round(run.t)); }
  out.push({seed: s*7919, res: run.result ? (run.result.won ? 'won' : 'lost') : 'STUCK@' + run.floorIdx, t: Math.round(run.t), floors: fl.join('/'), slain: run.slain, items: run.items.length, fallen: run.heroes.filter(h => h.dead).length, ms: Date.now() - t0}); }
console.table(out);
for (const k of ['won', 'lost']) console.log(k, out.filter(o => o.res === k).length); console.log('stuck', out.filter(o => o.res.startsWith('STUCK')).length);
