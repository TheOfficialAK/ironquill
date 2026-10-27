// Where the party's damage taken comes from in a staged boss fight, per variant.
import { newRun, step, stageBoss } from '../src/sim/run.js';
const kit = process.argv[2] || 'warden', n = +(process.argv[3] || 20);
for (const [name, o] of [['default', {}], ['learned', {learned: true}], ['sharp .92', {acumen: .92}], ['green .40', {acumen: .4}]]){
  const c = {}; let won = 0, heal = 0, bossDmg = 0;
  for (let s = 1; s <= n; s++){
    let know = {};
    if (o.learned) for (const k of [7, 13]){ const r0 = newRun({seed: s*104729 + k, know}); const f0 = stageBoss(r0, kit); const t1 = r0.t; while (f0.alive && r0.state === 'run' && r0.t - t1 < 400) step(r0); know = r0.know; }
    const run = newRun(Object.assign({seed: s*104729, know}, o)); const f = stageBoss(run, kit); const t0 = run.t;
    while (f.alive && run.state === 'run' && run.t - t0 < 400){ step(run);
      for (const e of run.events){ if (e.type === 'dmg' && e.team === 0) c[e.kind] = (c[e.kind] || 0) + e.n; if (e.type === 'heal') heal += e.n; if (e.type === 'dmg' && e.team === 1) bossDmg += e.n; } }
    if (!f.alive) won++;
  }
  console.log(name.padEnd(10), 'won', Math.round(100*won/n) + '%', 'heal', Math.round(heal/n), 'dealt', Math.round(bossDmg/n), Object.entries(c).map(([k, v]) => k + ' ' + Math.round(v/n)).join('  '));
}
