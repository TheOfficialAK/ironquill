// The game work a monster costs in a dungeon (wishlist item 1, stage 6's first step): at-level parties play real contracts
// (the monster builder's rosters, the site's master and lieutenants, sprawl and puzzles as contracts lay them) with the
// floors at several sizes (sim/dungeon.js DEEP: big, a size step; more, each room's foe budget), timing every sim step.
// Prints, per size: foes a floor, the step's cost against the foes awake (a line fit: ms = a + b*awake), the worst frame
// at 4x (four steps a frame at 30 fps: PACE 1.5 x 4 / 30 / DT), its 99th percentile, and the contract's length.
//
//   node tools/dungeonwork.mjs [seeds per grade] [grades] [sizes big:more,...]
//   e.g. node tools/dungeonwork.mjs 3 3,6,9 0:1,1:1.5,1:2,2:2.5
import { newRun, step, DT } from '../src/sim/run.js';
import { directorRoster, championSpec, fixMonsters, siteBosses } from '../src/sim/monsters.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { bigOf, grandOf } from '../src/sim/trip.js';
import { placeWhere } from '../src/sim/puzzles.js';
import { planLadder } from '../src/sim/ladder.js';
import { DEEP } from '../src/sim/dungeon.js';

const n = +(process.argv[2] || 3), grades = (process.argv[3] || '3,6,9').split(',').map(Number);
const sizes = (process.argv[4] || '0:1,1:1.5,1:2,2:2.5').split(',').map(s => s.split(':').map(Number));
const LINE = (process.env.PARTY || 'paladin,ranger,mage,berserker').split(','), NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Hale', 'Isolde'];
const STEPS_4X = Math.round(1.5*4/30/DT);      // four sim steps to a drawn frame at 4x and 30 fps

function contract(gr, s){
  const pool = SITES.filter(q => q.grade === gr && !q.dyn && !q.north), site = pool[s % pool.length], G = GRADES[gr];
  const party = LINE.map((cls, i) => ({name: NAMES[i], cls, lv: Math.max(1, site.level)}));
  const big = bigOf(site, party.length), grand = grandOf(site), NF = G.floors + (big >= 2 ? 1 : 0) + (grand >= 2 ? 1 : 0);
  const lts = Array.from({length: NF}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller'), bosses = siteBosses(site, lts.slice(0, NF - 1));
  const g = {contracts: s}; fixMonsters(g); const ros = directorRoster(g, site, s*31 + gr);
  return newRun({seed: s*7919 + gr, level: site.level, grade: gr, floors: NF, big, grand, gen: DEEP.gen, finalBoss: bosses.final ? bosses.final.kind : G.final,
    deathmark: G.deathmark, lts, party, monsters: {list: ros.list, champ: championSpec(g, ros)}, bosses, where: placeWhere(site),
    ladder: planLadder({grade: gr, floors: NF, seed: s*7919 + gr, site: site.id})});
}
function play(gr, s){
  const run = contract(gr, s), T = [], A = [], L = [], floors = [], builds = []; let fi = run.floorIdx;
  floors.push(run.foes.filter(f => f.alive && f.team === 1).length);
  while (!run.result && run.t < 12000){
    const t0 = process.hrtime.bigint(); step(run); const ms = Number(process.hrtime.bigint() - t0)/1e6;
    if (run.floorIdx !== fi){ fi = run.floorIdx; floors.push(run.foes.filter(f => f.alive && f.team === 1).length); builds.push(ms); continue; }      // (a new floor laid: a load, timed apart)
    let awake = 0, alive = 0; for (const f of run.foes) if (f.alive && f.team === 1){ alive++; if (f.aware) awake++; }
    T.push(ms); A.push(awake); L.push(alive); }
  return {T, A, L, floors, builds, secs: run.t, won: !!(run.result && run.result.won)};
}
const pct = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p*b.length))]; };
for (let k = 0; k < 2; k++) play(3, 99);      // warm the JIT
for (const [big, more] of sizes){
  Object.assign(DEEP, {big, more});
  for (const gr of grades){
    let T = [], A = [], fl = [], bl = [], secs = 0, won = 0, worst = 0; const frames = [];
    for (let s = 1; s <= n; s++){ const r = play(gr, s); T = T.concat(r.T); A = A.concat(r.A); fl = fl.concat(r.floors); bl = bl.concat(r.builds); secs += r.secs; won += r.won;
      for (let i = 0; i + STEPS_4X <= r.T.length; i += STEPS_4X){ let f = 0; for (let j = 0; j < STEPS_4X; j++) f += r.T[i + j]; frames.push(f); if (f > worst) worst = f; } }
    // least squares: ms = a + b*awake
    const N = T.length, mx = A.reduce((p, q) => p + q, 0)/N, my = T.reduce((p, q) => p + q, 0)/N; let sxy = 0, sxx = 0;
    for (let i = 0; i < N; i++){ sxy += (A[i] - mx)*(T[i] - my); sxx += (A[i] - mx)**2; }
    const b = sxx ? sxy/sxx : 0, a = my - b*mx, amax = A.reduce((p, q) => q > p ? q : p, 0);
    const hi = []; for (let i = 0; i < N; i++) if (A[i] >= amax*.75) hi.push(T[i]);
    console.log(`size ${big}:${more} grade ${gr}: foes a floor ${(fl.reduce((p, q) => p + q, 0)/fl.length).toFixed(0)} (most ${fl.reduce((p, q) => q > p ? q : p, 0)}), awake at most ${amax}; ` +
      `step ${my.toFixed(3)} ms mean = ${a.toFixed(3)} + ${(b*1000).toFixed(1)} us x awake, with most awake ${(hi.reduce((p, q) => p + q, 0)/Math.max(1, hi.length)).toFixed(2)} ms; ` +
      `4x frame p99 ${pct(frames, .99).toFixed(1)} ms, worst ${worst.toFixed(1)} ms; a floor laid ${bl.length ? bl.reduce((p, q) => q > p ? q : p, 0).toFixed(0) : '-'} ms at most; contract ${(secs/n/60).toFixed(1)} min; won ${won}/${n}`);
  }
}
