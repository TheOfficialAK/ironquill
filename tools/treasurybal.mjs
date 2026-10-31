// The Treasury's balance on the long road (Treasury I, iq-m5-045): one guild played with no input for years of game
// time, as time away plays it, with a line every so many days: rank, renown, the best level, the gold in the coffers,
// what came in and went out since the last line by the ledger's kinds, and what the Treasury spent by item. It answers
// the spec's two questions: does the end game still land at about three months, and does gold still pile up?
// Usage: node tools/treasurybal.mjs [days=4500] [step=500] [seed=4100] [purse]
import { player } from './police/sim.mjs';
import { tally } from '../src/sim/ledger.js';

const DAYS = +(process.argv[2] || 4500), STEP = +(process.argv[3] || 500), SEED = +(process.argv[4] || 4100), PURSE = process.argv[5] ? process.argv[5].charAt(0).toUpperCase() + process.argv[5].slice(1).toLowerCase() : null;      // (build, Build or BUILD: the Purse's own spelling; a lower-case name once matched no Purse)
const {g, advance, M} = await player(SEED), Re = M.Re;
if (PURSE) g.charter.purse = PURSE;
if (process.env.RENOWN_EXP) Re.RENOWN_TUNE.exp = +process.env.RENOWN_EXP;      // try another pace of renown by grade (iq-m5-060)
const k = n => n >= 1e6 ? (n/1e6).toFixed(2) + 'M' : n >= 1e4 ? Math.round(n/1e3) + 'k' : Math.round(n).toLocaleString('en');
const at = {}; let last = g.realm.rank, prev = tally(g), prevTre = {}, prevDay = 0;
console.log(`seed ${SEED}, ${DAYS} days, purse ${g.charter.purse}${PURSE ? ' (set)' : ''}, no player input`);
while (Re.dayNo(g) < DAYS){ advance(Re.HOUR); const d = Re.dayNo(g);
  if (g.realm.rank !== last){ last = g.realm.rank; at['rank ' + last] = d; }
  const top = Math.max(...Object.values(g.heroes).map(h => h.lv)); for (const L of [20, 40, 60, 80, 88]) if (top >= L && !at['lv' + L]) at['lv' + L] = d;
  if (d - prevDay >= STEP){ const now = tally(g), span = d - prevDay, per = (side, kd) => ((now[side][kd] || 0) - ((prev[side] || {})[kd] || 0))/span;
    const ins = Object.keys(now.i).map(q => [q, per('i', q)]).filter(([, v]) => Math.round(v)).sort((a, b) => b[1] - a[1]), outs = Object.keys(now.o).map(q => [q, per('o', q)]).filter(([, v]) => Math.round(v)).sort((a, b) => b[1] - a[1]);
    const inT = ins.reduce((a, [, v]) => a + v, 0), outT = outs.reduce((a, [, v]) => a + v, 0), T = (g.realm.tre || {}).spent || {};
    const tre = Object.entries(T).map(([q, v]) => [q, (v - (prevTre[q] || 0))/span]).filter(([, v]) => Math.round(v));
    console.log(`day ${d}: rank ${g.realm.rank}, renown ${k(g.realm.renown)}, top level ${top}, gold ${k(g.gold)}; a day: in ${k(inT)}, out ${k(outT)}, net ${inT - outT >= 0 ? '+' : '-'}${k(Math.abs(inT - outT))}`);
    console.log(`   in : ${ins.map(([q, v]) => `${q} ${k(v)}`).join(', ')}`);
    console.log(`   out: ${outs.map(([q, v]) => `${q} ${k(v)}`).join(', ')}`);
    if (tre.length) console.log(`   treasury a day: ${tre.map(([q, v]) => `${q} ${k(v)}`).join(', ')}`);
    prev = now; prevTre = Object.assign({}, T); prevDay = d; } }
console.log(Object.entries(at).map(([q, d]) => `${q} on day ${d}`).join(', '));
const TR = g.realm.tre; if (TR){ console.log(`treasury spent in all: ${Object.entries(TR.spent || {}).map(([q, v]) => `${q} ${k(v)}`).join(', ')}`); console.log(`renown from the Treasury: ${k(TR.renownAll || 0)}`); }
