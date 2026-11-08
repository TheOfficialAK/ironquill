// Stress in real contracts (iq-m5-197): how it builds, how often a check of nerve comes and how it falls.
// node tools/stress197.mjs [runs] [grades] [start stress]   (counts only: what heroes say stays private)
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { realOpts } from './realopts.mjs';
const n = +(process.argv[2] || 12), grades = (process.argv[3] || '1,3,5,7').split(',').map(Number), s0 = +(process.argv[4] || 0);
for (const gr of grades){ const pool = SITES.filter(s => s.grade === gr && !s.dyn); let won = 0, end = 0, H = 0, N = {holds: 0, shaken: 0, courage: 0}, shakenFights = 0, peak = 0;
  for (let i = 1; i <= n; i++){ const site = pool[i % pool.length], o = realOpts(site, i*977 + gr), party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = newRun(Object.assign(o, {seed: i*977 + gr, party, stress: s0}));
    while (!run.result && run.t < 20000){ step(run); for (const h of run.heroes) if (h.stress > peak) peak = h.stress; if (run.inFight && run.heroes.some(h => h.shaken) && run.tick % 20 === 0) shakenFights++; }
    if (!run.result) continue; if (run.result.won) won++;
    const S = run.result.stress; if (!S) continue; for (const k in N) N[k] += S.nerve[k]; for (const x of Object.values(S.heroes)){ end += x.stress; H++; } }
  console.log(`grade ${gr}: won ${won}/${n}, stress at the end ${(end/Math.max(1, H)).toFixed(2)} (start ${s0}), peak ${peak.toFixed(2)}, checks a contract ${((N.holds + N.shaken + N.courage)/n).toFixed(2)} (holds ${N.holds}, shaken ${N.shaken}, courage ${N.courage}), shaken fighting ${shakenFights} s`); }
