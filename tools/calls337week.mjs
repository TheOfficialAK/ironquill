/* Calls a week by kind (iq-m5-337a), measured headless: a guild at rank C with one ally and the realm's other guilds at
   their own standing (some Neutral or better), the Company resting in a town half the days, the Ashen Cult's threat
   high half the weeks, nothing answered (each call waits and lapses); counts every call posted by kind and by who
   (an ally, a Neutral guild), and the waiting room's joint runs (an ally's and the living board's).
   node tools/calls337week.mjs [days] [seeds] */
import { newGuild } from '../src/sim/guild.js';
import { freshRivals } from '../src/sim/rivals.js';
import { fixTogether, togetherDay, togetherHour } from '../src/sim/together.js';
import { roomDay, roomHour } from '../src/sim/waitroom.js';
import { fixCult } from '../src/sim/cult.js';
import { DAY, HOUR } from '../src/sim/realm.js';
import { hashSeed } from '../src/sim/rng.js';

const DAYS = +(process.argv[2] || 84), SEEDS = +(process.argv[3] || 4);
export function measure(days, seeds){ const n = {hold: 0, caravan: 0, ally: 0, open: 0, jointAlly: 0, jointBoard: 0};
  for (let s = 1; s <= seeds; s++){ const g = newGuild(); g.realm.seed = hashSeed('calls337', s) >>> 0; g.realm.rank = 'C'; freshRivals(g.realm);
    const L = g.realm.rivals.list.filter(q => q.alive && !q.cult); L.forEach((q, i) => { q.stand = [-70, -40, -10, 0, 15, 30][i % 6]; q.trip = null; for (const h of q.heroes) h.lv = Math.max(1, 6 + (i % 5)); });
    const T = fixTogether(g); const a = L.find(q => q.stand === 30) || L[0]; T.pacts.push({id: a.id, name: a.name, since: 1, warm: 70, last: 1, shared: 0});
    const seen = new Set(), seenRoom = new Set();
    for (let d = 0; d < days; d++){ g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: d % 2 ? 'town' : 'hall'}); fixCult(g).threat = Math.floor(d/7) % 2 ? 60 : 20;
      togetherDay(g); roomDay(g);
      for (let h = 0; h < 24; h++){ g.clock += HOUR; for (const C of T.calls) if (!seen.has(C.n)){ seen.add(C.n); n[C.k]++; n[C.open ? 'open' : 'ally']++; }
        for (const R of T.room) if (R.k === 'joint' && !seenRoom.has(R.n)){ seenRoom.add(R.n); n[R.board ? 'jointBoard' : 'jointAlly']++; }
        togetherHour(g); roomHour(g); } } }
  const wk = v => +(v*7/(days*seeds)).toFixed(2);
  return Object.fromEntries(Object.entries(n).map(([k, v]) => [k, wk(v)])); }
if (import.meta.url === `file://${process.argv[1]}`) console.log(`calls a week (${DAYS} days, ${SEEDS} seeds):`, measure(DAYS, SEEDS));
