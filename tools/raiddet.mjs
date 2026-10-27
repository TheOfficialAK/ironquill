/* A raid must replay exactly: the outcome settled when it starts (resolveRaid) and the hall map's tick-by-tick replay
   (newRaid + raidStep, as main.js watches it) must agree. Prints "same" for each seed. */
import { resolveRaid, newRaid, raidStep } from '../src/sim/run.js';
import { starterKit } from '../src/sim/items.js';
import { rng } from '../src/sim/rng.js';
const r = rng(5), kit = (c, lv) => starterKit(r, c, lv);
for (const seed of [101, 2027, 90001]){
  const vt = seed % 6, o = {seed, level: 20, rooms: {vault: vt, barracks: 1, yard: 1}, vt,
    defenders: [{name: 'Brann', cls: 'knight', lv: 20, acumen: .74, traits: ['loyal'], post: 'guard', gear: kit('knight', 20)}, {name: 'Sefa', cls: 'cleric', lv: 19, acumen: .7, traits: ['pious'], post: 'sleep', room: 'barracks', gear: kit('cleric', 19)},
      {name: 'Wren', cls: 'ranger', lv: 21, acumen: .78, traits: ['vigilant'], post: 'home', room: 'yard', gear: kit('ranger', 21)}],
    raiders: [{cls: 'knight', lv: 21}, {cls: 'mage', lv: 20}, {cls: 'cleric', lv: 19}, {cls: 'ranger', lv: 22}], rival: {name: 'Test', cols: ['#a00', '#ff0']}};
  const a = resolveRaid(JSON.parse(JSON.stringify(o))), b = newRaid(JSON.parse(JSON.stringify(o)));
  while (!b.result) { const n = 1 + (b.tick % 37); for (let i = 0; i < n && !b.result; i++) raidStep(b); }
  const sig = x => JSON.stringify([x.result, x.tick, x.heroes.map(h => [h.x.toFixed(4), h.y.toFixed(4), h.hp])]);
  console.log(seed, sig(a) === sig(b) ? 'same' : 'DIFFERENT', a.result.won ? 'held' : 'robbed', a.result.time.toFixed(1) + 's');
}
