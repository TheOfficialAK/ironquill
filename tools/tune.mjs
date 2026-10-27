// Quick tuning pass: node tools/tune.mjs <kit> <n> '<json overrides>' — first meeting, learned, green and sharp only.
import { newRun, step, stageBoss } from '../src/sim/run.js';
const kit = process.argv[2], n = +(process.argv[3] || 20); globalThis.__IQ_TUNE = {[kit]: JSON.parse(process.argv[4] || '{}')};
function fight(opts){ const run = newRun(opts); const f = stageBoss(run, kit); const t0 = run.t; while (f.alive && run.state === 'run' && run.t - t0 < 400) step(run); return {won: !f.alive, know: run.know, t: run.t - t0}; }
const out = [];
for (const [name, o] of [['first', {}], ['learned', {learned: true}], ['green', {acumen: .4}], ['sharp', {acumen: .92}]]){
  let w = 0, t = 0; for (let s = 1; s <= n; s++){ let know = {}; if (o.learned) for (const k of [7, 13]) know = fight({seed: s*104729 + k, know}).know;
    const r = fight(Object.assign({seed: s*104729, know}, o)); if (r.won) w++; t += r.t; }
  out.push(`${name} ${Math.round(100*w/n)}% (${Math.round(t/n)}s)`); }
console.log(kit, process.argv[4] || '{}', '→', out.join('  '));
