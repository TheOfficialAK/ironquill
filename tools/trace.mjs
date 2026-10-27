import { newRun, step } from '../src/sim/run.js';
const seed = +(process.argv[2] || 5), limit = +(process.argv[3] || 300);
const run = newRun({seed});
let lastLog = 0;
while (!run.result && run.t < limit){ step(run);
  if (run.tick % 100 === 0){ const L = run.heroes[0]; const aw = run.foes.filter(f => f.alive && f.aware);
    console.log(run.t.toFixed(0), 'L', L.x.toFixed(1), L.y.toFixed(1), 'goal', run.goal && run.goal.why, run.goal && run.goal.x.toFixed(1), run.goal && run.goal.y.toFixed(1), 'fight', !!run.inFight, 'aware', aw.map(f => f.kind + '@' + f.x.toFixed(1) + ',' + f.y.toFixed(1)).join(' '), 'seen', run.roomSeen.join(''));
  }
}
