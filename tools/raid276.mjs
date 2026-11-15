/* Raids on rival halls on the road (iq-m5-276): a guild raised to rank C at a given level, played hour by hour as time
   away plays it, the warband sent at every chance (by hand, or the Charter's RAIDS set to THE STEWARD'S), and what came
   of it: raids won and lost, takings, renown against the cap, the wounded, revenge raids and truces.
   node tools/raid276.mjs [guilds] [days] [level] [hand|steward|ask] [seed] */
import { player } from './police/raid276lib.mjs';
const N = +(process.argv[2] || 3), DAYS = +(process.argv[3] || 30), LV = +(process.argv[4] || 34), MODE = process.argv[5] || 'hand', SEED = +(process.argv[6] || 4100);
let won = 0, lost = 0, gold = 0, items = 0, renown = 0, hurt = 0, truces = 0, onUs = 0;
for (let k = 0; k < N; k++){
  const P = await player(SEED + k*101, LV, MODE), {g} = P;
  for (let d = 0; d < DAYS; d++) for (let h = 0; h < 24; h++){ P.step(); if (MODE === 'hand' && h === 10) P.tryRaid(); }
  const L = (g.realm.war.log || []).filter(l => l.ours);
  for (const l of L){ if (l.won){ won++; gold += l.gold; items += l.items.length; renown += l.renown; } else lost++; hurt += l.fell.length; }
  truces += Object.keys(g.realm.war.truce || {}).length; onUs += (g.realm.raids.log || []).length;
  console.log(`guild ${k}: raids ${L.length} (won ${L.filter(l => l.won).length}), raided by rivals ${(g.realm.raids.log || []).length}, truces ${Object.keys(g.realm.war.truce || {}).length}, rank ${g.realm.rank}`);
}
console.log(`won ${won} lost ${lost} (${won + lost ? Math.round(100*won/(won + lost)) : 0}%), avg gold ${won ? Math.round(gold/won) : 0}, avg items ${won ? (items/won).toFixed(1) : 0}, avg renown ${won ? Math.round(renown/won) : 0}, heroes hurt ${hurt}, raids on us ${onUs}, truces ${truces}`);
