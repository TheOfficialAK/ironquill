// The Ashfall War played headless (AW2, AW3): node tools/war.mjs [seeds] [level] [losses] [v]
// Prints each war's end, its time, the waves reached, the parts broken in order, routs, falls, heroes down; v=1 the log.
import { playWar, warMemory, WAVES, sampleForce } from '../src/sim/war.js';
export { sampleForce };

if (import.meta.url === `file://${process.argv[1]}`){
  const [n = 6, lv = 88, losses = 0, v = 0] = process.argv.slice(2).map(Number);
  let won = 0, tsum = 0;
  for (let s = 1; s <= n; s++){
    const W = playWar(s*7919, sampleForce(lv), {losses}, {});
    if (W.over.won) won++; tsum += W.t;
    console.log(`seed ${s*7919}: ${W.over.won ? 'WON' : 'lost (' + W.over.why + ')'} at ${(W.t/60).toFixed(1)} min, wave ${W.wave + 1}/${WAVES.length}, parts ${W.stats.partsBroken.join(',') || '-'}, ash ${W.ash.state}${W.ash.state === 'unbound' ? ' heart ' + Math.round(W.ash.heart/W.ash.heartMax*100) + '%' : ''}, routs ${W.stats.routs}, falls ${W.stats.falls}, down ${W.stats.heroesDown}, flights ${W.ash.flights}`);
    if (v) for (const l of W.log) console.log('  ', (l.t/60).toFixed(2), l.k, JSON.stringify(Object.fromEntries(Object.entries(l).filter(([k]) => k !== 't' && k !== 'k'))));
    if (v) console.log('  memory', JSON.stringify(warMemory(W)));
  }
  console.log(`won ${won}/${n}, mean ${(tsum/n/60).toFixed(1)} min`);
}
