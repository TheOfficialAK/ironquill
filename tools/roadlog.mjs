// The long road, contract by contract (iq-m5-060): one guild played with no input, and every so many days what the
// Company took on (contracts won and lost by grade, renown earned, the Company's levels, the Map Room, where its hours went),
// to find why a seed's road runs slow. Usage: node tools/roadlog.mjs [days=3000] [step=250] [seed=4100]
import { player } from './police/sim.mjs';
import { FAMILIES } from '../src/sim/monsters.js';
const DAYS = +(process.argv[2] || 3000), STEP = +(process.argv[3] || 250), SEED = +(process.argv[4] || 4100);
const {g, advance, M, hooks} = await player(SEED), Re = M.Re;
let win = {}, rn0 = 0, prevDay = 0, hrs = {}, squadsRn = 0, whys = {}, lastTrip = null;
hooks.settled.push(S => { const site = Re.siteById(S.site), k = site ? site.grade : '?', b = win[k] || (win[k] = {w: 0, l: 0, door: 0, rn: 0}); if (S.result.won) b.w++; else b.l++; if (S.result.doorBack) b.door++; b.rn += S.result.renown || 0; });
while (Re.dayNo(g) < DAYS){ const r0 = g.realm.renown || 0; advance(Re.HOUR); const T = g.realm.trip, k = !T ? 'hall' : T.phase === 'out' ? 'out ' + T.kind : T.phase === 'home' ? 'rest' : T.phase; hrs[k] = (hrs[k] || 0) + 1;
  const d = Re.dayNo(g);
  if (T && T !== lastTrip && T.phase === 'out'){ lastTrip = T; if (T.kind === 'move'){ const w = String(T.why || '?').replace(/"[^"]*"/g, '"X"').replace(/[A-Z][\w']+( [A-Z][\w']+)*/g, 'X').slice(0, 60); whys[w] = (whys[w] || 0) + Math.max(0, (T.end - T.start)/Re.HOUR); } }
  if (d - prevDay >= STEP){ const co = M.Co.fixCompany(g).members.map(n => (g.heroes[n] || {}).lv || 0), tot = Object.values(hrs).reduce((a, b) => a + b, 0);
    console.log(`day ${d}: rank ${g.realm.rank}, renown +${Math.round((g.realm.renown - rn0)/(d - prevDay))}/day, Company ${co.join('/')}, map room ${(g.rooms || {}).map || 0}; contracts ${Object.entries(win).map(([gr, b]) => `G${gr} ${b.w}/${b.w + b.l}${b.door ? ` (${b.door} at the door)` : ''} +${b.rn}`).join(', ')}`);
    console.log('   hours: ' + Object.entries(hrs).sort((a, b) => b[1] - a[1]).map(([q, v]) => `${q} ${Math.round(100*v/tot)}%`).join(', '));
    { const B = g.bestiary || {}, E = (g.realm.end || {}).met || {}; console.log('   bestiary: ' + Object.keys(FAMILIES).map(f => `${f} ${(B.kills || {})[f] || 0} r${((B.roles || {})[f] || []).length} c${(B.champs || {})[f] || 0}${(B.done || {})[f] ? ' DONE' : ''}`).join(', ') + '; end marks met ' + JSON.stringify(E)); }
    console.log('   moves (hours) by reason: ' + Object.entries(whys).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([q, v]) => `${q}: ${Math.round(v)}`).join('; '));
    win = {}; hrs = {}; whys = {}; rn0 = g.realm.renown; prevDay = d; } }
