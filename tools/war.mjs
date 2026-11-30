// The Ashfall War played headless (AW2, AW3): node tools/war.mjs [seeds] [level] [losses] [v]
// Prints each war's end, its time, the waves reached, the parts broken in order, routs, falls, heroes down; v=1 the log.
import { playWar, warMemory, WAVES } from '../src/sim/war.js';

export function sampleForce(level = 88, o = {}){
  const L = level, cls = ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'knight'];
  const groups = [{name: 'the Company', kind: 'party', ours: true, guild: 'Godhand', level: L, heroes: ['Brann', 'Wren', 'Odrin', 'Brynja', 'Ysolde', 'Corwin'].slice(0, o.six ? 6 : 4).map((n, i) => ({name: n, cls: cls[i], level: L, ours: true, company: true}))}];
  const sq = o.squads == null ? 6 : o.squads, sc = [['knight', 'ranger', 'mage', 'cleric'], ['paladin', 'rogue', 'warlock', 'bard'], ['berserker', 'ranger', 'mage', 'cleric']];
  for (let s = 0; s < sq; s++) groups.push({name: 'Squad ' + (s + 1), kind: 'party', ours: true, guild: 'Godhand', level: L - 8, heroes: sc[s % 3].map((c, i) => ({name: `S${s}${i}`, cls: c, level: L - 8, ours: true}))});
  for (let a = 0; a < (o.allies == null ? 2 : o.allies); a++) groups.push({name: 'Ally ' + (a + 1), kind: 'party', guild: 'Ally' + a, level: L - 5, heroes: sc[a % 3].map((c, i) => ({name: `A${a}${i}`, cls: c, level: L - 5}))});
  for (let k = 0; k < (o.knights == null ? 4 : o.knights); k++) groups.push({name: 'Knights of house ' + k, kind: 'knights', level: L - 10});
  for (let m = 0; m < (o.militia == null ? 6 : o.militia); m++) groups.push({name: 'Militia ' + m, kind: 'militia', level: L - 20});
  for (let b = 0; b < (o.bowmen == null ? 3 : o.bowmen); b++) groups.push({name: 'Bowmen ' + b, kind: 'bowmen', level: L - 20});
  return {level: L, groups};
}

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
