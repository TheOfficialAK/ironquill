// The long road with a Company of six (iq-m5-093): one guild played as time away plays it, from nothing, and the days
// each rank and level is reached. SEATS=1 fills every seat the rank opens with the Steward's suggestion (a player who
// takes it), SEATS=0 leaves them empty (the old Company of four). Prints contracts, their length and the dungeons grown.
// Usage: SEATS=1 node tools/sixroad.mjs [days=4500] [seed=4100]
import { player } from './police/sim.mjs';
import { answerSeat } from '../src/sim/company.js';
const DAYS = +(process.argv[2] || 4500), SEED = +(process.argv[3] || 4100), SEATS = process.env.SEATS === '1';
const {g, advance, M, hooks} = await player(SEED), Re = M.Re, at = {}; let last = g.realm.rank, n = 0, t = 0, big = 0, size = {};
hooks.delve.push(T => { n++; size[T.party.length] = (size[T.party.length] || 0) + 1; });
hooks.settled.push(S => { t += S.t || 0; if (S.ropts && S.ropts.big) big++; });
while (Re.dayNo(g) < DAYS){
  if (g.realm.seatAsk && !g.realm.seatAsk.answer) answerSeat(g, SEATS);
  advance(Re.HOUR); const d = Re.dayNo(g);
  if (g.realm.rank !== last){ last = g.realm.rank; at['rank ' + last] = d; console.log(`day ${d}: rank ${last}, Company ${g.company.members.length}`); }
  const top = Math.max(...Object.values(g.heroes).map(h => h.lv)); for (const L of [20, 40, 60, 80, 88]) if (top >= L && !at['lv' + L]) at['lv' + L] = d;
  if (at['rank S'] && Re.dayNo(g) > at['rank S'] + 30) break; }
console.log(`seed ${SEED}, seats ${SEATS ? 'filled' : 'empty'}: ${Object.entries(at).map(([k, d]) => `${k} day ${d}`).join(', ')}; contracts ${n} (by party size ${JSON.stringify(size)}), larger dungeons ${big}, mean contract ${(t/Math.max(1, n)/60).toFixed(1)} min`);
