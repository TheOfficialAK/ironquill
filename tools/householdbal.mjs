// The household's season (iq-m5-041): a seasoned guild at each stage of the seat, played for a season (28 game days)
// with the household and without it (HOUSE_TUNE.off), the same seeds. Reports the household's size and wages, what its
// effects saved in gold (upkeep, materials, couriers, draughts), and the coffers at the end against the run without it:
// the household should come out about even over a season (its other effects are time: forge, journeys, wounds, mood).
// Usage: node tools/householdbal.mjs [guilds=3] [days=28]
import { player } from './police/sim.mjs';
import { HOUSE_TUNE, members, householdWages, hhFx } from '../src/sim/household.js';
import { upkeepDue, allBooks } from '../src/sim/steward.js';
import { hallStage } from '../src/sim/hallgrid.js';
import { starterKit } from '../src/sim/items.js';
import { rng } from '../src/sim/rng.js';
import { RANKS, HOUR, chart } from '../src/sim/realm.js';
import { books } from '../src/sim/ledger.js';

const N = +(process.argv[2] || 3), DAYS = +(process.argv[3] || 28);
const SETUPS = [
  {name: 'restored (rank D)', rank: 'D', lv: 18, tier: 1, gold: 4000},
  {name: 'the grounds (rank B)', rank: 'B', lv: 45, tier: 2, gold: 30000},
  {name: 'the seat (rank A)', rank: 'A', lv: 70, tier: 3, gold: 120000}];
for (const S of SETUPS){
  const res = {on: {gold: 0, wages: 0, saved: 0, size: 0, stage: 0, out: {}, inn: 0}, off: {gold: 0, out: {}, inn: 0}};
  for (const mode of ['on', 'off']){ HOUSE_TUNE.off = mode === 'off';
    for (let k = 0; k < N; k++){
      const {g, advance} = await player(9100 + k*389);
      g.realm.rank = S.rank; g.realm.renown = RANKS.find(r => r[0] === S.rank)[1] + 100;
      for (const r of ['barracks', 'tavern', 'infirmary', 'yard', 'chapel', 'forge', 'archive', 'trophy', 'maproom']) g.rooms[r] = S.tier; g.rooms.vault = S.tier + (S.tier === 3 ? 2 : 0);
      for (const [n, h] of Object.entries(g.heroes)){ h.lv = S.lv; h.gear = starterKit(rng(k*17 + n.length), h.cls, S.lv); }
      g.gold = S.gold; books(g).bal = g.gold; chart(g);
      const start = g.gold, B0 = JSON.parse(JSON.stringify(allBooks(g))); let saved = 0;
      for (let h = 0; h < DAYS*24; h++){ advance(HOUR); if (h % 24 === 0){ const fx = hhFx(g), up = upkeepDue(g); if (fx.upkeep < 1) saved += up/fx.upkeep - up; } }
      const B = allBooks(g), R = res[mode]; R.gold += g.gold - start;
      for (const [q, v] of Object.entries(B.o || {})) R.out[q] = (R.out[q] || 0) + v - ((B0.o || {})[q] || 0);
      R.inn += Object.values(B.i || {}).reduce((a, v) => a + v, 0) - Object.values(B0.i || {}).reduce((a, v) => a + v, 0);
      if (mode === 'on'){ R.wages += (B.o.household || 0); R.saved += saved; R.size += members(g).length; R.stage += hallStage(g); } } }
  HOUSE_TUNE.off = false;
  const f = v => Math.round(v/N).toLocaleString('en'), on = res.on, off = res.off;
  console.log(`${S.name}: seat stage ${(on.stage/N).toFixed(1)}, household ${(on.size/N).toFixed(1)}, wages ${f(on.wages)} a season (${(on.wages/N/DAYS).toFixed(1)} a day), upkeep saved ${f(on.saved)}`);
  console.log(`   coffers over the season: ${f(on.gold)} with the household, ${f(off.gold)} without (${on.gold >= off.gold ? '+' : ''}${f(on.gold - off.gold)}); income ${f(on.inn)} vs ${f(off.inn)}`);
  console.log('   out with: ' + Object.entries(on.out).filter(([, v]) => Math.round(v)).map(([q, v]) => `${q} ${f(v)}`).join(', '));
  console.log('   out without: ' + Object.entries(off.out).filter(([, v]) => Math.round(v)).map(([q, v]) => `${q} ${f(v)}`).join(', ')); }
