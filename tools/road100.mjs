// The road to level 100 (the Ashfall War's opening rule): one guild played with no input until all four founders reach
// level 100 (or the cap), printing the day of rank S, the day each founder reaches 90 and 100, and the XP banked past 100.
// Usage: node tools/road100.mjs [seed=4100] [cap=8000]
import { player } from './police/sim.mjs';
const SEED = +(process.argv[2] || 4100), CAP = +(process.argv[3] || 8000);
const {g, advance, M} = await player(SEED), Re = M.Re, F = ['Brann', 'Wren', 'Odrin', 'Brynja'];
let sDay = null; const at = {}, t0 = Date.now();
while (Re.dayNo(g) < CAP){
  advance(Re.HOUR*6); const d = Re.dayNo(g);
  if (sDay == null && g.realm.rank === 'S'){ sDay = d; console.log(`rank S on day ${d}`); }
  for (const n of F){ const h = g.heroes[n] || {}; for (const L of [90, 100]) if (!at[n + L] && (h.lv || 0) >= L){ at[n + L] = d; console.log(`${n} ${L} on day ${d}${sDay != null ? ` (S +${d - sDay})` : ''}`); } }
  if (F.every(n => at[n + 100])) break;
  if (d % 500 === 0 && d) console.error(`day ${d} (${Math.round((Date.now() - t0)/1000)} s), Company ${F.map(n => (g.heroes[n] || {}).lv).join('/')}, rank ${g.realm.rank}`);
}
const d = Re.dayNo(g); console.log(`end day ${d}: ${F.map(n => `${n} ${(g.heroes[n] || {}).lv} xp ${Math.round((g.heroes[n] || {}).xp || 0)}`).join(', ')}; rank S day ${sDay}; all at 100 ${F.every(n => at[n + 100]) ? `S +${Math.max(...F.map(n => at[n + 100])) - sDay}` : 'not yet'}`);
