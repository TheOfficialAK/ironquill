// No floor holds a party (iq-m5-200, the user's point 20: Greywater Catacombs, Grade II, floor 3, a party of three at level
// 7, the contract clock past 100 minutes and still short of the lair). Real contracts at a site, played to their end; a
// stretch of the dungeon's clock with no new room seen, no fight, no puzzle worked and no night's camp longer than
// STALL seconds (its m:ss: 20 minutes) fails, and so does a contract that never ends.
// Usage: node tools/floorstall202.mjs [site=catacombs] [runs=6] [party=brynja,brann,wren] [lv=7] [v]
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { realOpts } from './realopts.mjs';
export const STALL = 1200;
const CLS = {brann: 'paladin', wren: 'ranger', odrin: 'mage', brynja: 'berserker'};
export function stallRuns(siteId, n, names, lv, v){
  const site = SITES.find(s => s.id === siteId), out = {runs: 0, worst: 0, bad: [], won: 0};
  for (let k = 0; k < n; k++){ const seed = 4401 + k*733, o = realOpts(site, seed, 1);
    const run = newRun(Object.assign({seed, party: names.map(nm => ({name: nm[0].toUpperCase() + nm.slice(1), cls: CLS[nm] || 'knight', lv})), heard: new Set()}, o)); out.runs++;
    let rooms = -1, mark = 0, worst = 0, where = '';
    while (!run.result && run.t < 30000){ step(run);
      const seen = run.stats.rooms + run.floorIdx*1000, busy = run.inFight || (run.busy && ['puzzle', 'night', 'quest', 'ladder'].includes(run.busy.kind)) || run.fade > 0 || run.door;
      if (seen !== rooms || busy){ rooms = seen; mark = run.t; continue; }
      const w = run.t - mark; if (w > worst){ worst = w; const L = run.heroes.find(h => h.alive && !h.downed); where = `floor ${run.floorIdx + 1} at ${Math.round(run.t)} s, goal ${run.goal ? run.goal.why : 'none'}${L ? ` at ${L.x.toFixed(1)},${L.y.toFixed(1)}` : ''}`; } }
    if (run.result && run.result.won) out.won++;
    out.worst = Math.max(out.worst, worst);
    if (v) console.log(`seed ${seed}: ${run.result ? (run.result.won ? 'won' : 'lost') : 'never ended'} in ${Math.round(run.t)} s, longest with nothing new ${Math.round(worst)} s (${where})`);
    if (!run.result) out.bad.push(`${site.name} seed ${seed}: never ended`);
    else if (worst > STALL) out.bad.push(`${site.name} seed ${seed}: ${Math.round(worst)} s with no new room, fight or puzzle (${where})`); }
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`){
  const [s = 'catacombs', n = '6', p = 'brynja,brann,wren', lv = '7', v] = process.argv.slice(2), R = stallRuns(s, +n, p.split(','), +lv, v);
  for (const b of R.bad) console.log('STALLED ' + b);
  console.log(`${R.runs} contracts, ${R.won} won, the longest stretch with nothing new ${Math.round(R.worst)} s (fails past ${STALL} s); ${R.bad.length ? R.bad.length + ' stalled' : 'no floor held the party'}`);
}
