import { newRun, step } from '../src/sim/run.js';
import { findPath, passable } from '../src/sim/path.js';
const run = newRun({seed: +(process.argv[2]||31676)});
while (run.t < +(process.argv[3]||460)) step(run);
const L = run.heroes[0], d = run.d;
console.log('L', L.x.toFixed(2), L.y.toFixed(2), 'goal', JSON.stringify(run.goal));
for (const rm of d.rooms) console.log(rm.id, rm.type, rm.x, rm.y, rm.w, rm.h, 'path', !!findPath(d, L.x, L.y, rm.cx, rm.cy));
const x0 = Math.floor(L.x), y0 = Math.floor(L.y);
for (let y = y0 - 4; y <= y0 + 4; y++){ let s = ''; for (let x = x0 - 8; x <= x0 + 8; x++) s += (x === x0 && y === y0) ? '@' : d.block[y*d.W + x] ? 'O' : passable(d, x, y) ? '.' : '#'; console.log(s); }
for (let i = 0; i < 60; i++){ step(run); if (i % 6 === 0) console.log(i, L.x.toFixed(2), L.y.toFixed(2), JSON.stringify(run.goal && run.goal.why), JSON.stringify(L.path && L.path.slice(0, 2)), run.heroes.map(h => h.x.toFixed(1) + ',' + h.y.toFixed(1)).join(' '), 'fight', run.inFight, run.fade); }
