import { newRun, step } from '../src/sim/run.js';
for (let s = 1; s <= 20; s++){ const run = newRun({seed: s * 7919}); const out = []; let last = 0, camps = 0, fights = 0, inF = false;
  while (!run.result && run.t < 9000){ const f = run.floorIdx; step(run); if (run.busy && run.busy.kind === 'camp' && run.busy.t > 33.9 + 16 - .06) camps++; if (run.inFight && !inF) fights++; inF = run.inFight;
    if (f !== run.floorIdx || run.result){ out.push(`${((run.t - last)/60).toFixed(1)}m r${run.d.rooms.length} c${camps} f${fights}${run.pressOn ? ' P' : ''}`); last = run.t; camps = 0; fights = 0; } }
  console.log(s*7919, run.result && run.result.won ? 'won ' : 'LOST', out.join(' | ')); }
