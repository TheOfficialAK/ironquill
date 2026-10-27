import { newRun, step } from '../src/sim/run.js';
// the simulation must not depend on what the player has already heard
for (const seed of [7919, 31676, 55433]){
  const a = newRun({seed}), b = newRun({seed, heard: ['x']});
  // b: mark half the library heard
  const c = newRun({seed}); for (let i = 0; i < 6000; i++) step(c); const heard = [...c.heard];
  const b2 = newRun({seed, heard});
  for (let i = 0; i < 12000; i++){ step(a); step(b2); }
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx;
  console.log(seed, sig(a) === sig(b2) ? 'same' : 'DIFFERENT', sig(a).slice(0, 60));
}
