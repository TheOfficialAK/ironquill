// The new country's journeys (iq-m5-190, E3): the hours from the older places to the hamlets, the gates and Larkspire,
// each leg's mode, on foot and with the guild's best mounts and purse (mounts never speed a trail).
// Usage: node tools/northtrips.mjs
import { newGuild } from '../src/sim/guild.js';
import { planTrip } from '../src/sim/travel.js';
import { NODES } from '../src/sim/realm.js';
import { trailGoing } from '../src/sim/travel.js';
import { TRAILS } from '../src/sim/world.js';

const g = newGuild(); g.realm.seed = 4100; g.clock = 75*9; g.gold = 900; const g2 = newGuild(); g2.realm.seed = 4100; g2.clock = 75*9; g2.gold = 900; g2.realm.stable = 3;
for (const T of TRAILS) console.log(T.id.padEnd(10), T.ways.join(' > '), 'going', T.ways.slice(1).map((b, i) => trailGoing([NODES[T.ways[i]], NODES[b]], T)).join(', '));
for (const [a, b] of [['c_hrimgard', 'v_cragfoot'], ['c_hrimgard', 'k_west'], ['c_cinderhold', 'k_east'], ['v_ashby', 'v_fernhythe'], ['v_fernhythe', 'c_larkspire'], ['town', 'v_cragfoot'], ['town', 'v_fernhythe'], ['c_highmoor', 'c_larkspire']]){
  const p = planTrip(g, a, b, true, 1), q = planTrip(g2, a, b, true, 1);
  console.log(`${a} > ${b}: ${p.hours} h (${p.legs.map(L => L.mode + ' ' + L.h).join(', ')}); best mounts ${q.hours} h`); }
