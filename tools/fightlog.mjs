import { newRun, step, stageBoss } from '../src/sim/run.js';
const kit = process.argv[2] || 'sentinel', o = JSON.parse(process.argv[3] || '{}');
for (let s = 1; s <= 4; s++){
  const run = newRun(Object.assign({seed: s*104729}, o)); const f = stageBoss(run, kit); const st = {};
  const t0 = run.t; let minHp = 1;
  while (f.alive && run.state === 'run' && run.t - t0 < 400){ step(run);
    for (const e of run.events){ if (e.type === 'dmg' && e.team === 0) st['taken_' + e.kind] = (st['taken_' + e.kind] || 0) + e.n; if (e.type === 'heal') st.healed = (st.healed || 0) + e.n; if (e.type === 'mechhit') st['hit_' + e.kind] = (st['hit_' + e.kind] || 0) + 1; if (e.type === 'cast') st['cast_' + e.name] = (st['cast_' + e.name] || 0) + 1; }
    const avg = run.heroes.reduce((a, h) => a + (h.downed ? 0 : h.hp/h.maxHp), 0)/4; minHp = Math.min(minHp, avg); }
  console.log(f.alive ? 'LOST' : 'WON', Math.round(run.t - t0) + 's', 'lowest party hp', Math.round(minHp*100) + '%', JSON.stringify(st), 'potions left', run.supplies.pot_hp);
}
