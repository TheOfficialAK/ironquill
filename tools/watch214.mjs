// The watchdogs measured (iq-m5-232): real contracts as the game builds them, grades 1 to 8, quest dungeons of every kind
// and road scenes, played with the stillness watchdog on; what it caught and how often the progress watchdog forced the
// way on. `OFF=1` plays the same contracts with the progress watchdog switched off, to see what forcing changed.
// Usage: node tools/watch214.mjs [n per grade] [grades] [v]
import { newRun, step, newScene, sceneStep } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { newGuild } from '../src/sim/guild.js';
import { contractOpts } from '../src/sim/trip.js';
import { watchOn, watchOf, watchTotals, faultLine, snapLine } from '../src/sim/watchdog.js';
import { PROG } from '../src/sim/progress.js';
import { SCENES } from '../src/sim/scene.js';

export async function sample(o = {}){
  const n = o.n || 1, grades = o.grades || [1, 2, 3, 4, 5, 6, 7, 8], out = [];
  watchOn(true); if (o.off) PROG.limit = Infinity;
  const now0 = Date.now; Date.now = () => 1.7e12; const g = newGuild(); Date.now = now0;
  const play = (run, what, cap) => { while (!run.result && run.t < (cap || 9000)) step(run); out.push({what, run, W: watchOf(run), prog: run.prog ? run.prog.warn : [], done: !!run.result, t: Math.round(run.t), slain: run.slain, gold: Math.round(run.gold), floor: run.floorIdx}); };
  for (const gr of grades){ const pool = SITES.filter(s => s.grade === gr && !s.dyn);
    for (let s = 0; s < n; s++){ const site = pool[(s*3 + gr) % pool.length], seed = 5000 + gr*71 + s*29, opts = contractOpts(g, site);
      opts.seed = seed; opts.level = site.level; opts.party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
      play(newRun(opts), `grade ${gr} at ${site.name} (seed ${seed})`); } }
  if (o.quests !== false){ const QT = await import('./questtest.mjs');
    for (const gr of o.qgrades || [1, 5]){ const site = SITES.filter(q => q.grade === gr && !q.dyn)[1];
      for (const kind of ['lair', 'rescue', 'escort', 'relic']) play(QT.questRun(site, kind, 300 + gr), `a grade ${gr} ${kind} quest dungeon`); } }
  if (o.scenes !== false) for (const id of Object.keys(SCENES).slice(0, o.scenes || 99)){ const S = SCENES[id], c = {luck: 1, branch: S.branches ? S.branches[0] : S.beats[0] ? 0 : null, grade: 2, cult: false};
    const run = newScene({seed: 977 + id.length, id, map: S.map, land: S.land || {terrain: 'farm', region: 'vellmarch'}, level: 20, grade: 2, luck: 1, branch: c.branch,
      party: [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: 20})),
      foes: S.foes ? S.foes(c) : [], npcs: S.npcs ? S.npcs(c) : [], vars: Object.assign({hero: 'Wren', dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, S.vars || {})});
    let k = 0; while (!run.result && k++ < 4000) sceneStep(run); out.push({what: `the road scene ${id}`, run, W: watchOf(run), prog: [], done: !!run.result, t: Math.round(run.t)}); }
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){
  const n = +(process.argv[2] || 1), grades = process.argv[3] ? process.argv[3].split(',').map(Number) : undefined, v = process.argv[4];
  const t0 = Date.now(), R = await sample({n, grades, off: !!process.env.OFF, scenes: process.env.SCENES ? +process.env.SCENES : undefined});
  let faults = 0, forced = 0;
  for (const r of R){ faults += r.W.faults.length; forced += r.prog.length;
    if (r.W.faults.length || r.prog.length || v) console.log(`${r.what}: ${r.done ? 'done' : 'NOT DONE'} in ${r.t} s, floor ${(r.floor || 0) + 1}, slain ${r.slain}, gold ${r.gold}; faults ${r.W.faults.length}, forced ${r.prog.map(p => `rung ${p.rung} on floor ${p.floor} at ${p.t} s (${p.goal || p.busy || 'no goal'})`).join('; ') || 0}`);
    for (const f of r.W.faults.slice(0, v ? 99 : 4)) console.log('   ', faultLine(f), '|', snapLine(f)); }
  const T = watchTotals();
  console.log(`\n${R.length} runs, ${T.units} units watched over ${T.ticks} ticks: still ${T.still}, sprint ${T.sprint}, never noticed ${T.unseen}, idle party ${T.idleParty}, stalled fights ${T.stalled}; the way forced ${T.forced} times. ${((Date.now() - t0)/1000).toFixed(0)} s`);
}
