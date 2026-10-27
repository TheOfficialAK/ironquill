// What happens inside staged boss fights: mechanic hits, interrupts, casts through, cages, per variant.
import { newRun, step, stageBoss } from '../src/sim/run.js';
const kit = process.argv[2] || 'warden', n = +(process.argv[3] || 20);
const variants = [['default', {}], ['learned', {learned: true}], ['sharp .92', {acumen: .92}], ['green .40', {acumen: .4}], ['gear +80%', {gearBoost: 1.8}]];
for (const [name, o] of variants){
  const c = {won: 0, t: 0, mech: 0, inter: 0, through: 0, crush: 0, burst: 0, stagger: 0, thorns: 0, feast: 0, down: 0};
  for (let s = 1; s <= n; s++){
    let know = {};
    if (o.learned) for (const k of [7, 13]){ const r0 = newRun({seed: s*104729 + k, know}); const f0 = stageBoss(r0, kit); const t1 = r0.t; while (f0.alive && r0.state === 'run' && r0.t - t1 < 400) step(r0); know = r0.know; }
    const run = newRun(Object.assign({seed: s*104729, know}, o)); const f = stageBoss(run, kit); const t0 = run.t;
    while (f.alive && run.state === 'run' && run.t - t0 < 400){ step(run);
      for (const e of run.events){ if (e.type === 'mechhit') c.mech++; if (e.type === 'interrupt') c.inter++; if (e.type === 'emberlance') c.burst++; if (e.type === 'stagger') c.stagger++;
        if (e.type === 'feast') c.feast++; if (e.type === 'down') c.down++; if (e.type === 'dmg' && e.kind === 'thorns') c.thorns++; if (e.type === 'cage_end' && !e.broken) c.crush++; }
      if (f.cast && f.cast.t <= .05 && f.cast.inter) c.through++; }
    if (!f.alive) c.won++; c.t += run.t - t0;
  }
  console.log(name.padEnd(10), Object.entries(c).map(([k, v]) => k + ' ' + (k === 'won' ? Math.round(100*v/n) + '%' : (v/n).toFixed(1))).join('  '));
}
