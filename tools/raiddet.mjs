/* A raid must replay exactly: the outcome settled when it starts (resolveRaid) and the hall map's tick-by-tick replay
   (newRaid + raidStep, as main.js watches it) must agree. Prints "same" for each seed; the last on a Guild Quarter with
   the Treasury's new wings and the founders' memorial (round 6: the raid is fought on the Quarter as the view shows it); 4242 a scouted raid, met at the gate (iq-m5-289a). */
import { resolveRaid, newRaid, raidStep } from '../src/sim/run.js';
import { starterKit } from '../src/sim/items.js';
import { rng } from '../src/sim/rng.js';
const r = rng(5), kit = (c, lv) => starterKit(r, c, lv);
const WINGED = {wings: {library: 'built', observatory: 'built', bathhouse: 'built', heroes: 'raising', menagerie: 'built'}, memorial: 'built'};
for (const seed of [101, 2027, 90001, 777, 4242]){
  const vt = seed % 6, o = {seed, level: 20, rooms: {vault: vt, barracks: 1, yard: 1}, vt, ...(seed === 777 ? {rank: 'A', hall: WINGED} : {}), ...(seed === 4242 ? {scouted: true, wardens: [{name: 'Gareth', cls: 'knight', lv: 18, post: 'gate', room: 'gate', role: 'warden', k: .6}]} : {}),
    defenders: [{name: 'Brann', cls: 'knight', lv: 20, acumen: .74, traits: ['loyal'], post: 'guard', gear: kit('knight', 20)}, {name: 'Brynja', cls: 'cleric', lv: 19, acumen: .7, traits: ['pious'], post: 'sleep', room: 'barracks', gear: kit('cleric', 19)},
      {name: 'Wren', cls: 'ranger', lv: 21, acumen: .78, traits: ['vigilant'], post: 'home', room: 'yard', gear: kit('ranger', 21)}],
    raiders: [{cls: 'knight', lv: 21}, {cls: 'mage', lv: 20}, {cls: 'cleric', lv: 19}, {cls: 'ranger', lv: 22}], rival: {name: 'Test', cols: ['#a00', '#ff0']}};
  const a = resolveRaid(JSON.parse(JSON.stringify(o))), b = newRaid(JSON.parse(JSON.stringify(o)));
  while (!b.result) { const n = 1 + (b.tick % 37); for (let i = 0; i < n && !b.result; i++) raidStep(b); }
  const sig = x => JSON.stringify([x.result, x.tick, x.heroes.map(h => [h.x.toFixed(4), h.y.toFixed(4), h.hp])]);
  console.log(seed, sig(a) === sig(b) ? 'same' : 'DIFFERENT', a.result.won ? 'held' : 'robbed', a.result.time.toFixed(1) + 's', o.scouted ? '(scouted: met at the gate)' : o.hall ? `(with ${Object.keys(o.hall.wings).length} wings and the memorial: ${['library', 'observatory', 'bathhouse', 'heroes', 'menagerie'].filter(id => b.d.rooms.some(q => q.id === id)).length} on the raid's map)` : '');
}
