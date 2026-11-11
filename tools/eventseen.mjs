// Which road and street events happen, and which never do (the advisor's note, iq-m5-064): guilds played for weeks,
// each event's count, and every one that never fired with what it waits on (region, terrain, weather, time of day,
// rank, a need). Usage: node tools/eventseen.mjs [guilds=3] [days=60]
import { player } from './police/sim.mjs';
const N = +(process.argv[2] || 3), DAYS = +(process.argv[3] || 60);
const RE = await import('../src/sim/realm.js'), E = await import('../src/sim/events.js');
const count = {};
for (let k = 0; k < N; k++){ const {g, advance} = await player(3001 + k*7717); for (let h = 0; h < DAYS*24; h++) advance(RE.HOUR);
  for (const [id, n] of Object.entries((g.ev || {}).count || {})) count[id] = (count[id] || 0) + n; }
const evs = E.EVENTS.filter(e => e.at === 'road' || e.at === 'street' || e.at === 'water');      // (and the water's own, iq-m5-246)
const never = evs.filter(e => !count[e.id]);
console.log(`${N} guilds, ${DAYS} days: ${evs.length - never.length} of ${evs.length} road and street events happened`);
for (const e of evs.filter(e => count[e.id]).sort((a, b) => count[b.id] - count[a.id])) process.stdout.write(`${e.id} ${count[e.id]}, `); console.log();
for (const e of never) console.log(`   never: ${e.at} ${e.id} w ${e.w} cool ${e.cool}${e.region ? ' region ' + e.region : ''}${e.terrain ? ' terrain ' + e.terrain : ''}${e.wx ? ' wx ' + e.wx : ''}${e.tod && e.tod !== 'any' ? ' ' + e.tod : ''}${e.need ? ' need ' + String(e.need).slice(0, 90) : ''}`);
