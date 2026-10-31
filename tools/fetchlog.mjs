// Debug (iq-m5-060): every journey the Company makes to fetch an escort, with where the escort is and where the Company rests.
// Usage: node tools/fetchlog.mjs [days] [seed] [trace from day]   (from that day: the trip and the escorts hour by hour)
import { player } from './police/sim.mjs';
import { fixQD } from '../src/sim/questdungeons.js';
const DAYS = +(process.argv[2] || 800), SEED = +(process.argv[3] || 5200), FROM = +(process.argv[4] || 1e9);
const {g, advance, M} = await player(SEED), Re = M.Re; let last = null, n = 0;
const esc = () => fixQD(g).list.filter(q => q.kind === 'escort' && q.state === 'open').map(q => `${q.npc.name} at ${q.npc.at} home ${q.npc.home} site ${q.site}`).join('; ');
while (Re.dayNo(g) < DAYS){ advance(Re.HOUR); const T = g.realm.trip, d = Re.dayNo(g);
  if (d >= FROM){ console.log(`  day ${d} h ${Math.floor(g.clock/Re.HOUR) % 24}: ${T ? `${T.phase} ${T.kind || ''} place ${T.place} dest ${T.dest || T.site} why ${T.why}` : 'no trip'} | ${esc()}`); }
  if (T && T !== last && T.phase === 'out'){ last = T;
    if (/fetch/.test(T.why || '') && n++ < 40) console.log(`day ${d}: from ${T.from} to ${T.dest} (${Math.round((T.end - T.start)/Re.HOUR)} h) ${T.why} | ${esc()}`); } }
