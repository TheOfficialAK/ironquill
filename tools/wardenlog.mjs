import { newRun, step } from '../src/sim/run.js';
const o = JSON.parse(process.argv[3] || '{}'); const kitWant = process.argv[4] || 'warden';
for (let s = 1; s <= +(process.argv[2] || 4); s++){
  const run = newRun(Object.assign({seed: s*7919}, o)); let t0 = null; const st = {mech: 0, melee: 0, shot: 0, rot: 0, thorns: 0, slamHits: 0, crush: 0, interrupts: 0, cages: 0, cageBroke: 0, shells: 0, wards: 0, cleanses: 0, emberlance: 0, potions: 0};
  let boss = null;
  while (!run.result && run.t < 5400){ step(run);
    for (const e of run.events){
      if (e.type === 'bossmet' && e.kit === kitWant){ t0 = run.t; boss = run.foes.find(f => f.kit === kitWant); }
      if (t0 == null) continue;
      if (e.type === 'dmg' && e.team === 0) st[e.kind] = (st[e.kind] || 0) + e.n;
      if (e.type === 'interrupt') st.interrupts++; if (e.type === 'cage') st.cages++; if (e.type === 'cage_end' && e.broken) st.cageBroke++;
      if (e.type === 'shell') st.shells++; if (e.type === 'ward') st.wards++; if (e.type === 'cleanse') st.cleanses++; if (e.type === 'emberlance') st.emberlance++;
      if (e.type === 'heal' && e.potion) st.potions++; if (e.type === 'mechhit') st['hit_' + e.kind + (e.noticed ? '_seen' : '_missed')] = (st['hit_' + e.kind + (e.noticed ? '_seen' : '_missed')] || 0) + 1; if (e.type === 'cast') st['cast_' + e.name] = (st['cast_' + e.name] || 0) + 1;
    }
    if (t0 != null && boss && !boss.alive) break;
    if (t0 != null && run.result) break;
  }
  if (t0 == null){ console.log(s*7919, 'never met', run.result && run.result.won, run.floorIdx); continue; }
  console.log(s*7919, boss.alive ? 'LOST' : 'WON', 'fight', (run.t - t0).toFixed(0) + 's', 'bossHp', Math.round(100*boss.hp/boss.maxHp) + '%', 'maxHp', boss.maxHp, 'phase', boss.phase, JSON.stringify(st), 'heroes', run.heroes.map(h => h.name[0] + Math.round(100*h.hp/h.maxHp) + (h.downed ? 'D' : '')).join(' '));
}
