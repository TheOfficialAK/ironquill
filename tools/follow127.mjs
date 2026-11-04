// iq-m5-127's measures (the user's four approvals, 4 Nov): plays guilds with no input and says
//  - who the Company met in its dungeons: rival guilds' parties against treasure hunters (sim/meet.js planMeet, read from
//    each contract's options), and how many rival parties were out at once (the realm map's crowd budget shows two);
//  - the squads: how many set out on a contract with someone who heals (sim/squads.js form, the party rule's seats);
//  - the keepers' rumours charted, when a tool asks (see tools/police/follow127.mjs).
// Usage: node tools/follow127.mjs [guilds=3] [days=200] [first seed=4100]
import { player } from './police/sim.mjs';
import { isHealer } from '../src/sim/classes.js';
const N = +(process.argv[2] || 3), DAYS = +(process.argv[3] || 200), S0 = +(process.argv[4] || 4100);
const tot = {contracts: 0, meets: 0, rival: 0, hunter: 0, sqTrips: 0, sqHeal: 0, sqDays: 0, sqDaysHeal: 0, pulled: 0, outMax: 0, outSum: 0, outN: 0};
for (let k = 0; k < N; k++){
  const {g, advance, M, hooks} = await player(S0 + k*1100), { HOUR } = M.Re;
  hooks.settled.push(S => { tot.contracts++; const m = S.ropts && S.ropts.meet; if (m){ tot.meets++; if (m.who === 'rival') tot.rival++; else tot.hunter++; } });
  const seenTrip = new WeakSet();
  for (let h = 0; h < DAYS*24; h++){
    advance(HOUR);
    for (const q of (g.squads && g.squads.list) || []){ if (q.trip && !seenTrip.has(q.trip)){ seenTrip.add(q.trip); tot.sqTrips++; if (q.members.some(n => g.heroes[n] && isHealer(g.heroes[n].cls))) tot.sqHeal++; } }
    if (h % 24 === 12){ for (const q of (g.squads && g.squads.list) || []){ tot.sqDays++; if (q.members.some(n => g.heroes[n] && isHealer(g.heroes[n].cls))) tot.sqDaysHeal++; }
      const out = ((g.realm.rivals || {}).list || []).filter(q => q.alive && q.trip).length; tot.outSum += out; tot.outN++; tot.outMax = Math.max(tot.outMax, out); }
  }
  tot.pulled += ((g.realm.rivals || {}).pulled || 0);
  console.log(`guild ${k}: day ${M.Re.dayNo(g)}, rank ${g.realm.rank}, squads ${g.squads.list.length}, contracts so far ${tot.contracts}, meets ${tot.meets} (rival ${tot.rival})`);
}
const pc = (a, b) => b ? `${Math.round(100*a/b)}%` : '-';
console.log(`contracts ${tot.contracts}; others met in ${tot.meets} (${pc(tot.meets, tot.contracts)}): rival guilds ${tot.rival} (${pc(tot.rival, tot.meets)}), treasure hunters ${tot.hunter} (${pc(tot.hunter, tot.meets)})`);
console.log(`rival parties out at once: mean ${(tot.outSum/Math.max(1, tot.outN)).toFixed(1)}, most ${tot.outMax}; drawn toward the Company's dungeon ${tot.pulled} times`);
console.log(`squads: ${tot.sqTrips} set out, ${tot.sqHeal} with someone who heals (${pc(tot.sqHeal, tot.sqTrips)}); squad-days with a healer ${pc(tot.sqDaysHeal, tot.sqDays)}`);
