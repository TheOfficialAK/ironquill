// Boss fights in isolation, many seeds, checked against the target bands in docs/ai-engine-v2.html.
// "learned" first fights the boss twice on other seeds and carries the heroes' lessons into the measured fight.
import { newRun, step, stageBoss } from '../src/sim/run.js';
const n = +(process.argv[2] || 30), only = process.argv[3];
const variants = [
  ['first meeting', {}, [30, 50]],
  ['learned (3rd try)', {learned: true}, [75, 90]],
  ['green .40', {acumen: .4}, [0, 30]],
  ['green + gear 80%', {acumen: .4, gearBoost: 1.8}, [0, 35]],
  ['sharp .92', {acumen: .92}, [55, 80]],
  ['sharp, poor gear', {acumen: .92, gearBoost: .75}, [55, 75]],
  ['gear +80%', {gearBoost: 1.8}, [30, 65]],
];
function fight(kit, opts){
  const run = newRun(opts); const f = stageBoss(run, kit); const t0 = run.t;
  while (f.alive && run.state === 'run' && run.t - t0 < 400) step(run);
  return {won: !f.alive, secs: run.t - t0, deaths: run.heroes.filter(h => h.dead).length, know: run.know};
}
for (const kit of only ? [only] : ['gravecaller', 'sentinel', 'warden']){
  console.log('\n' + kit);
  for (const [name, o, band] of variants){
    let won = 0, secs = 0, deaths = 0;
    for (let s = 1; s <= n; s++){
      let know = {};
      if (o.learned) for (const k of [7, 13]) know = fight(kit, {seed: s*104729 + k, know}).know;
      const r = fight(kit, Object.assign({seed: s*104729, know}, o));
      if (r.won) won++; secs += r.secs; deaths += r.deaths;
    }
    const pct = Math.round(100*won/n), ok = pct >= band[0] && pct <= band[1];
    console.log('  ' + name.padEnd(20), String(pct).padStart(3) + '% won', ('(' + band[0] + '-' + band[1] + ')').padEnd(9), ok ? 'ok ' : 'OFF', '  avg fight', Math.round(secs/n) + 's', kit === 'warden' ? '  deaths ' + (deaths/n).toFixed(2) : '');
  }
}
