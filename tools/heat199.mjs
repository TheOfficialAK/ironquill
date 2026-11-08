// The Heat dial and the commissions on the long road (iq-m5-199): one guild played with no input, as time away plays it,
// with the dial at HEAT (default 0) and the commissions on (COMM=0 turns them off, for the line before). Prints the day
// each rank came, renown, the best level, gold, and what Heat and the commissions paid.
// Usage: HEAT=2 COMM=1 node tools/heat199.mjs [days=4500] [seed=4100]
import { player } from './police/sim.mjs';
import { COMM, fixComm } from '../src/sim/commissions.js';
import { fixHeat, HEAT_TUNE, HEAT_AWAY } from '../src/sim/heat.js';
if (process.env.HGOLD != null) HEAT_TUNE.gold = HEAT_TUNE.mats = +process.env.HGOLD;      // HGOLD=0: Heat without its pay, to see what the pay does
if (process.env.HFIGHT != null) HEAT_AWAY.fight = +process.env.HFIGHT;
const DAYS = +(process.argv[2] || 4500), SEED = +(process.argv[3] || 4100), HEAT = +(process.env.HEAT || 0);
if (process.env.COMM === '0') COMM.off = true;
const {g, advance, M, hooks} = await player(SEED), { DAY, dayNo, RANKS } = M.Re;
g.charter.heat = HEAT; fixHeat(g);
const rankDay = {}; let heatRuns = 0, heatGold = 0, runs = 0, won = 0, heatWon = 0, commGold = 0, met = 0;
let hrs = 0; hooks.settled.push(S => { if (S.squadName) return; runs++; hrs += S.t/150; if (S.result.won) won++; if (S.ropts && S.ropts.heat){ heatRuns++; heatGold += S.result.heatGold || 0; if (S.result.won) heatWon++; } });
let last = -1;
while (dayNo(g) < DAYS){ advance(M.Re.HOUR);
  if (!rankDay[g.realm.rank]) rankDay[g.realm.rank] = dayNo(g);
}
const C = fixComm(g), maxLv = Math.max(...Object.values(g.heroes).map(h => h.lv || 1));
console.log(JSON.stringify({seed: SEED, heat: HEAT, comm: !COMM.off, days: DAYS, ranks: rankDay, renown: Math.round(g.realm.renown || 0), maxLv, gold: Math.round(g.gold), runs, won, heatRuns, heatWon, heatGold, hoursIn: Math.round(hrs), stable: g.stable, deeds: Object.keys((g.realm.heat || {}).deeds || {}), commOpen: C.list.length, commLog: C.log.length, commN: C.n - 1, commMet: C.met, commGold: C.paidGold}));
