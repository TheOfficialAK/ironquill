// The progress watchdog's rungs played naturally (iq-m5-227; the user's decision of 11 Nov: "either they find a way or
// turn back entirely", nothing ever skips ahead). The policing's pass, live layer: real contracts at a few grades with the
// watchdog's patience cut short (PROG.limit, so every rung is climbed again and again), watched every tick:
//   - a rung never moves anyone: on the tick a rung is climbed nobody's place changes by more than a walk's step;
//   - a floor is left only down its stairs: every new floor follows a tick with the party going down and its leader at the stairs;
//   - a walk out ends at the way in: a contract the watchdog turned back ends with its leader by the floor's entrance (or
//     after the long walk's limit, where they stand), never anywhere else;
//   - a forced barrier is broken by a hero standing at it (sim/puzzles.js forced, globalThis.__IQ_FORCE), and never with a
//     key the party did not find.
// The third contract at each grade has its first floor's stairs walled in, so the watchdog climbs to the walk out.
// Run on its own: node tools/police/progress227.mjs [limit seconds]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
export const STEP = .6;      // the most a hero walks or is pushed in one tick (a run's speed is under .2 a tick; a knock a little more)
export async function live({grades = [2, 4, 6], limit = 20, secs = 9000} = {}){
  const out = [], RN = await imp('src/sim/run.js'), PR = await imp('src/sim/progress.js'), PZ = await imp('src/sim/puzzles.js'), RO = await imp('tools/realopts.mjs'), at = 'src/sim/progress.js';
  const was = PR.PROG.limit; PR.PROG.limit = limit; globalThis.__IQ_FORCE = [];
  const tally = {runs: 0, rungs: [0, 0, 0, 0, 0], floors: 0, outs: 0, forced: 0, watched: 0};
  try {
    const DG = await imp('src/sim/dungeon.js');
    for (const gr of grades) for (let k = 0; k < 3; k++){ const sites = RO.gradeSites(gr), site = sites[(k + gr) % sites.length], seed = 2270 + gr*53 + k*17, sealed = k === 2; tally.runs++;
      const run = RN.newRun(Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 1)));
      if (sealed && run.d.stairs){ const sx = Math.floor(run.d.stairs[0]), sy = Math.floor(run.d.stairs[1]); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++){ const i = (sy + dy)*run.d.W + sx + dx; if (i !== sy*run.d.W + sx && i >= 0 && i < run.d.tiles.length) run.d.tiles[i] = DG.T.VOID; } }      // (the third: the first floor's stairs walled in, so there is truly no way on)
      let prev = null, warned = 0, f0 = run.floorIdx;
      while (!run.result && run.t < secs){
        const pos = run.heroes.map(h => [h.x, h.y]), wasDown = run.descending || run.fade > 0, L0 = RN.leader(run) /* the sim's own leader, the one the stairs wait for */, st = run.d.stairs;
        const nearStairs = L0 && st && Math.hypot(L0.x - st[0] - .5, L0.y - st[1]) < 2.2;
        RN.step(run);
        const w = (run.prog && run.prog.warn) || [];
        if (w.length > warned){ for (const r of w.slice(warned)) tally.rungs[r.rung]++;
          if (run.floorIdx === f0) run.heroes.forEach((h, i) => { const dd = Math.hypot(h.x - pos[i][0], h.y - pos[i][1]); if (dd > STEP) out.push(F('error', 'logic', `${site.name} (seed ${seed}): rung ${w[w.length - 1].rung} moved ${h.name} ${dd.toFixed(2)} paces in one tick, without walking.`, at)); });
          warned = w.length; }
        if (run.floorIdx !== f0){ tally.floors++; if (!(wasDown && nearStairs)) out.push(F('error', 'logic', `${site.name} (seed ${seed}): the party reached floor ${run.floorIdx + 1} without walking down the stairs (going down ${!!wasDown}, at the stairs ${!!nearStairs}).`, at)); f0 = run.floorIdx; }
        prev = run; }
      if (run.walkOut){ tally.outs++; const L = run.heroes.find(h => h.alive && !h.downed) || run.heroes[0], s0 = run.d.start, dd = Math.hypot(L.x - s0[0], L.y - s0[1]);
        if (run.walkOut.done && dd > 3 && run.t - run.walkOut.t < PR.PROG.outMax) out.push(F('error', 'logic', `${site.name} (seed ${seed}): turned back, but the contract ended ${dd.toFixed(1)} paces from the way in.`, at));
        if (run.result && !run.result.won && !run.fellBack) out.push(F('error', 'logic', `${site.name} (seed ${seed}): turned back, but not counted as a fall back.`, at)); }
      if (!run.result) out.push(F('warn', 'logic', `${site.name} (seed ${seed}): still under way after ${secs} s with the watchdog's patience at ${limit} s.`, at));
    }
    for (const r of globalThis.__IQ_FORCE){ tally.forced++; if (r.watch) tally.watched++;
      if (r.d > PZ.PZ.forceAt + .05) out.push(F('error', 'logic', `${r.by} broke ${r.kind} (seed ${r.seed}) from ${r.d.toFixed(2)} paces away: a forced barrier is broken by a hero standing at it.`, 'src/sim/puzzles.js'));
      if (r.watch && (r.unlock || (r.kind === 'key' && r.key))) out.push(F('error', 'logic', `The watchdog's force on a lock (seed ${r.seed}) went through with a key: the lock is broken, never unlocked by a key that was not found.`, 'src/sim/puzzles.js')); }
  } finally { PR.PROG.limit = was; delete globalThis.__IQ_FORCE; }
  out.push(F('info', 'logic', `The progress watchdog's rungs played naturally: ${tally.runs} contracts at Grades ${grades.join(', ')} with its patience at ${limit} s: rungs climbed 1: ${tally.rungs[1]}, 2: ${tally.rungs[2]}, 3: ${tally.rungs[3]}, 4: ${tally.rungs[4]}; ${tally.floors} floors left down their stairs, ${tally.outs} walked out, ${tally.forced} barriers broken by a hero at them (${tally.watched} at the watchdog's call).`, at));
  return out;
}
if (import.meta.url === 'file://' + process.argv[1]){ const r = await live({limit: +(process.argv[2] || 20)}); for (const f of r) console.log(f.sev.toUpperCase(), f.area, f.text); }
