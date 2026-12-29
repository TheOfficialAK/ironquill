// Dungeons with a story of their own (sim/films.js), played: node tools/filmtest.mjs [runs] [kind] [grades] ; V=1 prints each run's
// lines (the last floor alone unless FULL=1), ONLY=k one run, END=climb, FROM=side force a turn. Each contract is played twice, with the story and without.
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { realOpts } from './realopts.mjs';
import { placeWhere } from '../src/sim/puzzles.js';
import { filmFor, FILM, waterLevel } from '../src/sim/films.js';
const n = +(process.argv[2] || 8), kind = process.argv[3] || 'water', grades = (process.argv[4] || '2,3,4,5,6').split(',').map(Number);
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']], KP = {p: 1};
const out = kind === 'water' ? {k: 'storm', sev: 4} : {k: 'clear', sev: 1}; const w0 = {on: [0, 0], off: [0, 0]}; const A = {met: 0, saved: 0, swept: 0, out: 0, t: 0, t0: 0, hours: []};
const pool = SITES.filter(s => !s.dyn && grades.includes(s.grade));
FILM.p = 1; const g = {clock: 0, heroes: {}, realm: {seed: 7, films: {n: 0, since: 999, log: [], sites: {}}}};
let done = 0; for (let s = 1; done < n && s < 4000; s++){ const site = pool[(s*7) % pool.length], seed = s*7919 + 3, film = filmFor(g, site, seed, placeWhere(site), {out, wx: kind === 'water' ? 'flood' : null, floors: 3}); if (!film || film.k !== kind) continue;
  if (process.env.END) film.end = process.env.END; if (process.env.FROM) film.from = process.env.FROM; done++; if (process.env.ONLY && +process.env.ONLY !== done) continue; if (process.env.SHARD && done % 4 !== +process.env.SHARD) continue;      /* SHARD=0..3: four runs side by side */ g.realm.films.log = [{k: kind, at: -99, turns: film}];
  const row = []; for (const on of [true, false]){ const o = Object.assign(realOpts(site, seed, 9), {seed, floors: process.env.FULL ? 3 : 1, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), film: on ? film : null, site: site.id}), run = newRun(o); let lt = 0, out = null, mx = 0, md = 0;
    while (!run.result && run.t < 14000){ if (run.floorIdx === run.floors - 1 && !lt) lt = run.t; step(run); if (run.flm){ mx = Math.max(mx, waterLevel(run)); if (run.flm.ph === 'out' && out == null) out = run.t; } }
    const R = run.result || {}; (on ? w0.on : w0.off)[R.won ? 0 : 1]++; row.push(`${R.won ? 'won ' : run.result ? 'LOST' : 'STUCK'} ${Math.round(run.t)}s last ${Math.round(run.t - lt)}s`);
    if (on){ const M = R.film || {}; row.push(`${film.from}/${film.end}/${film.why}${film.who ? ' ' + film.who.cell : ''} at ${film.at} rise ${run.flm && run.flm.rise} top ${mx.toFixed(2)} ${out != null ? `out in ${Math.round(run.t - out)}s` : ''} ${M.who ? M.saved ? 'SAVED' : M.swept ? 'SWEPT' : 'not reached' : ''} fled ${run.flm && run.flm.fled || 0} prog ${run.prog ? run.prog.warn.length : ''}`); if (kind === 'chase') row.push(`${film.form} bars ${film.bars} over ${M.over} hits ${M.hits} hp ${run.heroes.map(h => Math.round(100*h.hp/h.maxHp)).join(' ')}`);
      if (process.env.V) for (const L of run.log.slice(-60)) console.log('   ', L.t != null ? Math.round(L.t) : '', L.text || L); } }
  console.log(done, site.kind, site.grade, row.join(' | ')); }
console.log('with the story: won', w0.on[0], 'of', w0.on[0] + w0.on[1], '; without', w0.off[0], 'of', w0.off[0] + w0.off[1]);
