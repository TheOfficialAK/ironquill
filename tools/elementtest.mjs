// The room taking part in the fight (sim/elements.js), played with it and without: node tools/elementtest.mjs [runs] [weather] [grades] ; V=1 each run.
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { realOpts } from './realopts.mjs';
const OFF = +(process.env.FROM || 0), n = +(process.argv[2] || 6), wk = process.argv[3] || 'flood', grades = (process.argv[4] || '3,4,5,6').split(',').map(Number);
const LINE = (process.env.PARTY || 'paladin,ranger,mage,berserker').split(',').map((cls, i) => [['Brann', 'Wren', 'Odrin', 'Brynja', 'Ada', 'Tam'][i], cls]);
const pool = SITES.filter(s => !s.dyn && !s.late && grades.includes(s.grade)), tot = {on: {}, off: {}}, add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
for (let i = OFF; i < OFF + n; i++){ const site = pool[(i*7 + 3) % pool.length], seed = i*7919 + 11;
  for (const on of [1, 0]){ const o = Object.assign(realOpts(site, seed, 9), {seed, floors: 2, ground: on || undefined, weather: wk === 'none' ? null : {k: wk, strength: 1}, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level}))});
    const run = newRun(o), T = on ? tot.on : tot.off; let ours = 0;
    while (!run.result && run.t < 9000){ step(run); for (const e of run.events){ if (e.type === 'current'){ add(T, 'currents', 1); add(T, 'foes', e.hits.filter(h => run.foes.some(f => f.id === h.id)).length); const u = e.hits.filter(h => run.heroes.some(f => f.id === h.id)); add(T, 'ours', u.length); if (run.heroes.some(h => h.id === e.by)) add(T, 'byOurs', u.length); ours += u.length; }
        for (const k of ['freeze', 'thaw', 'crack', 'fallin', 'burn', 'steam', 'flare']) if (e.type === k) add(T, k, 1); if (e.type === 'skill' && (e.sid === 'm_arc' || e.sid === 's_thunder')) add(T, 'storm', 1); } }
    add(T, 'secs', run.t); add(T, 'won', run.result && run.result.won ? 1 : 0); add(T, 'stuck', run.result ? 0 : 1);
    if (process.env.V) console.log(site.id, site.grade, on ? 'on ' : 'off', Math.round(run.t) + 's', run.result ? (run.result.won ? 'home' : 'turned back') : 'STUCK', ours); } }
for (const k of ['on', 'off']) console.log(k, JSON.stringify(Object.fromEntries(Object.entries(tot[k]).map(([a, b]) => [a, Math.round(b)]))));
