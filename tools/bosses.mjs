// Win rates per boss for different parties: does gear decide it, or does the party's read of the fight?
import { newRun, step } from '../src/sim/run.js';
const n = +(process.argv[2] || 20);
const variants = [['default', {}], ['gear +40%', {gearBoost: 1.4}], ['gear +80%', {gearBoost: 1.8}], ['sharp (acumen .92)', {acumen: .92}], ['green (acumen .4)', {acumen: .4}], ['default, 3 attempts known', {know: {gravecaller: 3, sentinel: 3, warden: 3}}]];
for (const [name, o] of variants){
  const res = {gravecaller: [0, 0], sentinel: [0, 0], warden: [0, 0]}; let time = 0, fights = {gravecaller: 0, sentinel: 0, warden: 0}, dead = 0;
  for (let s = 1; s <= n; s++){
    const run = newRun(Object.assign({seed: s*7919}, o)); const seen = {};
    while (!run.result && run.t < 5400){ step(run);
      for (const e of run.events) if (e.type === 'bossmet') seen[e.kit] = run.t;
    }
    for (const kit of Object.keys(seen)){ const f = run.foes.find(q => q.kit === kit); const won = kit === 'warden' ? run.result && run.result.won : !(run.result && !run.result.won && run.floorIdx === {gravecaller: 0, sentinel: 1}[kit]); res[kit][won ? 0 : 1]++; }
    dead += run.heroes.filter(h => h.dead).length; time += run.t;
  }
  const pct = ([w, l]) => w + l ? Math.round(100*w/(w + l)) + '% of ' + (w + l) : '-';
  console.log(name.padEnd(28), 'Gravecaller', pct(res.gravecaller).padEnd(10), 'Sentinel', pct(res.sentinel).padEnd(10), 'Warden', pct(res.warden).padEnd(10), 'deaths/run', (dead/n).toFixed(2), 'min', (time/n/60).toFixed(1));
}
