// Nobody stands about with nothing to do (iq-m5-204, the watchdog's finding): the leader stood still with no goal for
// over 18 s, outside a fight, a puzzle, the lair door, the stair and a night's camp (pitching it, a fixed 14 s of work
// with the fire lit and the hurt seen to, sleeping and breaking it; the walk to the beds counts), on the third floor of the grand
// contract the determinism tool camps in (seed 7331) and in a Grade V escort quest dungeon. The cause was the night's
// camp: a sleeper's spot beside the bed was worked out a quarter of the way to the fire and could land in water or a
// wall, or too close to it for a body, and the party waited out the 90 s limit (sim/dungeoncamp.js bedsides). This plays
// those contracts and a few more and fails a stand longer than STAND seconds.
// Usage: node tools/stand222.mjs [v]
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { grandOf, bigOf } from '../src/sim/trip.js';
import { realOpts } from './realopts.mjs';
import { questRun } from './questtest.mjs';
export const STAND = 18;
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
/* the longest the leader stood still with no goal and nothing else to do */
export function standOf(run, cap = 60000){
  let held = 0, worst = 0, at = null, where = '', p = null;
  for (let i = 0; i < cap && !run.result; i++){ step(run);
    const L = run.heroes.find(h => h.alive && !h.downed), B = run.busy, N = B && B.kind === 'night' ? B : null;
    const excused = !L || run.inFight || run.fade > 0 || run.door || run.arena || (N && (N.phase === 'sleep' || N.phase === 'strike' || N.phase === 'pitch')) || (B && B.kind !== 'night') || L.act;
    if (excused || run.goal){ held = 0; p = null; continue; }
    if (!p || Math.hypot(L.x - p[0], L.y - p[1]) > .3){ p = [L.x, L.y]; held = 0; continue; }
    held += .05; if (held > worst){ worst = held; where = `floor ${run.floorIdx + 1} at ${Math.round(run.t)} s${N ? ', making camp (' + N.phase + ')' : ''}`; } }
  return {worst, where, ended: !!run.result || run.t >= cap*.05 - 1};
}
export function standRuns(v){
  const out = [], site = SITES.find(q => q.grade === 7 && !q.dyn && grandOf(q)) || SITES.find(q => q.grade === 6 && !q.dyn && grandOf(q));
  for (const [seed, six] of [[7331, false], [7331, true], [7411, false]]){ const opts = realOpts(site, seed, 3), big = six ? bigOf(site, 6) : 0;
    const party = [...LINE, ...(six ? [['Ash', 'cleric'], ['Tam', 'rogue']] : [])].map(([name, cls]) => ({name, cls, lv: site.level}));
    const R = standOf(newRun(Object.assign({}, opts, {seed, big, floors: opts.floors + (big >= 2 ? 1 : 0), party}))); R.what = `${site.name} (${six ? 'six' : 'four'}, seed ${seed})`; out.push(R); }
  for (const gr of [5]) for (const kind of ['escort', 'rescue']){ const qsite = SITES.filter(q => q.grade === gr && !q.dyn)[1], seed = 500 + gr;
    const R = standOf(questRun(qsite, kind, seed)); R.what = `a Grade ${gr} ${kind} quest dungeon at ${qsite.name} (seed ${seed})`; out.push(R); }
  if (v) for (const R of out) console.log(`${R.what}: the longest stand ${R.worst.toFixed(1)} s${R.where ? ' (' + R.where + ')' : ''}`);
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`){
  const R = standRuns(true), bad = R.filter(r => r.worst > STAND);
  console.log(bad.length ? `${bad.length} stood about past ${STAND} s` : `nobody stood about past ${STAND} s`);
}
