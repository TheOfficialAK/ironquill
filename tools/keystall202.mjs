// The lost key never stalls a party (iq-m5-200, the user's point 20: "the heroes ended up spending over 100mins stuck in
// the dungeon"). Real contracts with the lost-key puzzle made the likeliest on every floor (the other kinds' fits set to
// nothing in this tool only), with nobody else in the halls and with another party working them (they search bodies, and
// the key's keeper is a body), at a few grades. For every lock met it reads how long from the party finding it locked to
// its opening (a night's camp left out), and fails a lock held longer than KEY_FAIL seconds of the dungeon's clock (its m:ss), or a contract that
// never ends. Usage: node tools/keystall202.mjs [runs per case=3] [grades=2,3,4,5,6] [v]
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { PUZZLES } from '../src/sim/puzzles.js';
import { realOpts } from './realopts.mjs';
export const KEY_FAIL = 300;
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
export function keyRuns(n, grades, v){
  const kept = {}; for (const k of Object.keys(PUZZLES)) if (k !== 'key'){ kept[k] = PUZZLES[k].fits; PUZZLES[k].fits = {}; }      // (put back at the end: the policing runs other checks in the same process)
  try { return keyRunsIn(n, grades, v); } finally { for (const k of Object.keys(kept)) PUZZLES[k].fits = kept[k]; }
}
function keyRunsIn(n, grades, v){
  const out = {locks: 0, worst: 0, bad: [], forced: 0, byOthers: 0, runs: 0, unended: 0};
  const MEETS = [null, {temper: 'neutral', who: 'rival', id: null, name: 'The Silver Keys', cols: ['#9a2a2a', '#e8d8a0'], n: 4, cls: ['knight', 'ranger', 'mage', 'cleric'], lv: 0, siteLv: 0, head: .1},
    {temper: 'greedy', who: 'hunter', id: null, name: 'Corvin Ash', cols: null, n: 2, cls: ['ranger', 'rogue'], lv: 0, siteLv: 0, head: .05}];
  for (const gr of grades){ const sites = SITES.filter(s => s.grade === gr && !s.dyn && Object.keys(PUZZLES.key.fits).length);
    for (let k = 0; k < n; k++) for (const M0 of MEETS){ const site = sites[k % sites.length], seed = 7001 + gr*101 + k*37, o = realOpts(site, seed, 1);
      const meet = M0 && Object.assign({}, M0, {lv: site.level, siteLv: site.level});
      const run = newRun(Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, o, meet ? {meet} : {})); out.runs++;
      const seen = new Map(); let fl = -1;
      let night = 0;      // (a night's camp on the floor is the party asleep, not held at the lock: left out)
      while (!run.result && run.t < 20000){ step(run); if (run.busy && run.busy.kind === 'night') night += .05;
        if (run.floorIdx !== fl){ for (const [, q] of seen) if (q.open == null) q.open = q.leftAt; fl = run.floorIdx; }
        for (const p of run.d.puzzles || []){ if (p.kind !== 'key') continue; const id = fl + ':' + p.id; let q = seen.get(id);
          if (p.needKey && !q){ q = {at: run.t, n0: night, site: site.name, gr, seed, who: M0 ? M0.temper : 'none', fl}; seen.set(id, q); }
          if (q && q.open == null){ q.leftAt = run.t; q.n1 = night; if (p.forceNow && q.dec == null){ q.dec = run.t; q.nd = night; } if (p.state !== 'shut'){ q.open = run.t; q.forced = !p.haveKey; const kp = run.d.props[p.keyProp]; q.others = !!(kp && kp.byOthers); } } } }
      if (!run.result){ out.unended++; out.bad.push(`${site.name} G${gr} seed ${seed} (${M0 ? M0.temper : 'none'}): never ended`); }
      for (const [, q] of seen){ if (q.open == null) q.open = run.t; const end = q.dec != null ? q.dec : q.open, w = end - q.at - ((q.dec != null ? q.nd : (q.n1 || night)) - q.n0), back = q.dec != null ? q.open - q.dec : 0;      /* held until they set out to break it: the walk back to the lock is walking, not held (since iq-m5-252 the lock is broken only by a hero standing at it); that walk is held to KEY_FAIL too */ out.locks++; out.worst = Math.max(out.worst, w); if (q.forced) out.forced++; if (q.others) out.byOthers++;
        if (v) console.log(`${q.site} G${gr} floor ${q.fl + 1} ${q.who}: locked ${Math.round(w)}s${q.forced ? ' (forced)' : ''}${q.others ? ' (keeper searched by others)' : ''}`);
        if (back > KEY_FAIL) out.bad.push(`${q.site} G${gr} seed ${q.seed} floor ${q.fl + 1} (${q.who}): set out to break the lock and still not at it after ${Math.round(back)}s`);
        if (w > KEY_FAIL) out.bad.push(`${q.site} G${gr} seed ${q.seed} floor ${q.fl + 1} (${q.who}): locked ${Math.round(w)}s${q.others ? ', its keeper searched by the others' : ''}`); } } }
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`){
  const n = +(process.argv[2] || 3), grades = (process.argv[3] || '2,3,4,5,6').split(',').map(Number), R = keyRuns(n, grades, process.argv[4]);
  console.log(`${R.runs} contracts, ${R.locks} locks met, ${R.forced} forced, ${R.byOthers} keepers searched by others, the longest held ${Math.round(R.worst)}s (fails past ${KEY_FAIL}s)`);
  for (const b of R.bad) console.log('STUCK ' + b);
  console.log(R.bad.length ? `${R.bad.length} stuck` : 'no lock held a party');
}
