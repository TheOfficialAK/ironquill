import { newRun, step } from '../src/sim/run.js';
const seed = +(process.argv[2] || 3), limit = +(process.argv[3] || 300);
const run = newRun({seed});
const t0 = Date.now(); let n = 0;
while (!run.result && run.t < limit){ step(run); n++; }
console.log('ticks', n, 'ms', Date.now() - t0, 'state', run.state, 'floor', run.floorIdx, 't', run.t.toFixed(1), 'slain', run.slain);
console.log(run.log.slice(-14).map(l => l.t.toFixed(0) + ' ' + l.text).join('\n'));
console.log(run.heroes.map(h => h.name + ' ' + h.x.toFixed(1) + ',' + h.y.toFixed(1) + ' hp ' + h.hp).join(' | '), 'goal', JSON.stringify(run.goal));
