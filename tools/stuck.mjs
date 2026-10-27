import { newRun, step } from '../src/sim/run.js';
const o = JSON.parse(process.argv[3] || '{}');
for (let s = 1; s <= +(process.argv[2] || 16); s++){
  const run = newRun(Object.assign({seed: s*7919}, o));
  let lastT = 0, lastPos = '';
  while (!run.result && run.t < 2400) step(run);
  if (!run.result){
    const L = run.heroes.find(h => !h.downed) || run.heroes[0];
    console.log(s*7919, 'floor', run.floorIdx, 'fight', run.inFight, 'goal', run.goal && run.goal.why, 'desc', run.descending, 'eng', run.engaging, 'busy', !!run.busy, 'zones', run.zones.length,
      'heroes', run.heroes.map(h => h.name[0] + (h.downed ? 'D' : '') + (h.caged ? 'C' : '') + (h.rooted ? 'R' : '') + (h.act ? 'A' : '') + '@' + h.x.toFixed(1) + ',' + h.y.toFixed(1)).join(' '),
      'aware foes', run.foes.filter(f => f.alive && f.aware).map(f => f.kind + (f.immune ? 'I' : '') + (f.cast ? 'C' : '') + '@' + f.x.toFixed(1) + ',' + f.y.toFixed(1)).join(' '));
  }
}
