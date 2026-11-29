// The north's places' own things in the life engine (M6.7, iq-m5-352): each northern place's share of a stay on its own
// thing, its everyday gold, and a sample of what happened (counts only printed: the lines stay private).
// Usage: node tools/northlife352.mjs [stays per place] [level]
import { newGuild } from '../src/sim/guild.js';
import { lifeHour, fixLife } from '../src/sim/life.js';
import { PLACES, stayHours, NORTH_PLACES } from '../src/sim/world.js';
import { HOUR, chart } from '../src/sim/realm.js';
import { makeItem, SLOTS } from '../src/sim/items.js';
import { rng } from '../src/sim/rng.js';
import { ownOf, standingAt } from '../src/sim/places.js';
import { syncDyn } from '../src/sim/changes.js';
const N = +(process.argv[2] || 8), LV = +(process.argv[3] || 40);
export function guildC(seed, month){ const g = newGuild(); g.realm.seed = seed; g.realm.rank = 'C'; g.rooms = {maproom: 3, tavern: 1}; chart(g); const r = rng(seed);
  for (const h of Object.values(g.heroes)){ h.lv = LV; h.xp = 0; h.gear = {}; for (const s of SLOTS) if (s !== 'ring2') h.gear[s] = makeItem(r, LV, 0, 'rar', {slot: s}); }
  g.gold = 3000; g.clock = ((month || 0)*28)*1800 + 9*HOUR; g.realm.lastHour = Math.floor(g.clock/HOUR); syncDyn(g); return g; }
const out = []; let bad = 0;
for (const month of [0, 4, 10]){ const tally = {};
  for (const P of NORTH_PLACES){ const g = guildC(7 + month, month); if (!PLACES.includes(P)) continue; const own = ownOf(P), by = {}; let tot = 0, mine = 0;
    for (let i = 0; i < N; i++){ const party = Object.keys(g.heroes).slice(0, 4), hours = 2.5 + stayHours(P.id); g.realm.trip = {phase: 'home', place: P.id, party, arrived: g.clock, readyAt: g.clock + hours*HOUR};
      for (let k = 0; k < Math.ceil(hours); k++){ g.clock += HOUR; g.realm.lastHour++; lifeHour(g); for (const a of Object.values(g.life.acts)){ tot++; by[a.id] = (by[a.id] || 0) + 1; if (own.includes(a.id)) mine++; } }
      g.realm.trip = {phase: 'out', kind: 'move', party}; lifeHour(g); for (let k = 0; k < 48; k++){ g.clock += HOUR; g.realm.lastHour++; lifeHour(g); } }
    tally[P.id] = `${Math.round(mine/Math.max(1, tot)*100)}%`; }
  out.push(`month ${month}: ` + Object.entries(tally).map(([k, v]) => `${k} ${v}`).join(', ')); }
console.log(out.join('\n'));
