import { newRun, step } from '../src/sim/run.js';
const n = +(process.argv[2] || 20), per = [[], [], []], tot = []; let res = {won: 0, lost: 0, stuck: 0}, items = 0;
for (let s = 1; s <= n; s++){ const run = newRun({seed: s * 7919}); let last = 0;
  while (!run.result && run.t < 9000){ const f = run.floorIdx; step(run); if (f !== run.floorIdx){ per[f].push(run.t - last); last = run.t; } }
  if (run.result){ per[run.floorIdx].push(run.t - last); res[run.result.won ? 'won' : 'lost']++; tot.push(run.t); items += run.items.length; } else res.stuck++; }
const m = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length / 60).toFixed(1) + 'm [' + (Math.min(...a)/60).toFixed(1) + '-' + (Math.max(...a)/60).toFixed(1) + ']' : '-';
console.log('floor1', m(per[0]), 'floor2', m(per[1]), 'floor3', m(per[2]), 'total', m(tot), JSON.stringify(res), 'items/run', (items / tot.length).toFixed(1));
