// Bodies in a fight, watched up close (iq-m5-067c): a quest dungeon or a contract replayed, and every pair of bodies
// further inside each other than the policing allows printed with its state, so a slip in sim/run.js can be found.
// Usage: node tools/bodydiag.mjs quest <grade> <kind> <seed>  |  node tools/bodydiag.mjs contract <grade> <seed> [line 0|1]
import * as R from '../src/sim/run.js';
import { bodyR, BODY } from '../src/sim/bodies.js';
import { SITES } from '../src/sim/realm.js';
import { questRun } from './questtest.mjs';
import { newGuild } from '../src/sim/guild.js';
import { contractOpts } from '../src/sim/trip.js';
const [mode, a1, a2, a3, a4] = process.argv.slice(2);
let run;
if (mode === 'quest') run = questRun(SITES.filter(q => q.grade === +a1 && !q.dyn)[1], a2, +a3);
else { const LINES = [[['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']], [['Ada', 'knight'], ['Bo', 'rogue'], ['Cy', 'berserker'], ['Di', 'cleric']]];
  const gr = +a1, pool = SITES.filter(s => s.grade === gr && !s.dyn), s = +(a4 || 0), site = pool[s % pool.length]; const now0 = Date.now; Date.now = () => 1.7e12; const g0 = newGuild(); Date.now = now0; const opts = contractOpts(g0, site);
  opts.seed = +a2; opts.level = site.level; opts.party = LINES[s % 2].map(([name, cls]) => ({name, cls, lv: site.level})); run = R.newRun(opts); }
const held = new Map(); let shown = 0;
const st = e => `${e.name || e.kind}#${e.id} t${e.team} r${bodyR(e).toFixed(2)} bk${(e.bkT || 0).toFixed(1)} thru${e.thruT > run.t ? 1 : 0} act${e.act ? 1 : 0} leap${e.leap ? 1 : 0} kit${e.kit || ''} tgt${e.target ? e.target.id : '-'}`;
while (!run.result && run.t < 9000){ R.step(run);
  const L = [...run.heroes.filter(h => h.alive && !h.downed && !h.leap), ...run.foes.filter(f => f.alive && !f.hidden && f.kind !== 'cage' && !f.fled), ...(run.strangers || []).filter(w => w.alive && !w.downed)], now = new Set();
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++){ const p = L[i], q = L[j]; if (p.thruT > run.t || q.thruT > run.t) continue;
    const sq = (p.sqz && p.sqz.id === q.id && p.sqz.until > run.t) || (q.sqz && q.sqz.id === p.id && q.sqz.until > run.t), deep = (bodyR(p) + bodyR(q))*(sq ? BODY.squeeze : 1) - Math.hypot(p.x - q.x, p.y - q.y);
    if (deep <= .12) continue; const k = p.id + ':' + q.id; now.add(k); const t = (held.get(k) || 0) + .05; held.set(k, t);
    if (t > .6 && shown < 40 && (t - .05 <= .6 || Math.round(t*20) % 5 === 0)){ shown++; console.log(run.t.toFixed(2), 'deep', deep.toFixed(2), 'held', t.toFixed(2), '|', st(p), '@', p.x.toFixed(2), p.y.toFixed(2), '|', st(q), '@', q.x.toFixed(2), q.y.toFixed(2), 'fight', !!run.inFight); } }
  for (const k of [...held.keys()]) if (!now.has(k)) held.delete(k); }
console.log('end', run.t.toFixed(0), run.result && run.result.won, 'thru', run.stats.thru || 0, 'swaps', run.stats.swaps || 0);
