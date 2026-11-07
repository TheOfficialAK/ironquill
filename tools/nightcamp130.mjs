// Camping inside a long dungeon (iq-m5-130): plays real contracts and reports when and how often the party camps,
// how long the nights are, where they lie down (never on a trap, a puzzle or a chasm), and the time against the
// summary model. Counts only: the night's happenings are kept private.
//   node tools/nightcamp130.mjs [n] [grades] [six] [great]
import { newRun, step } from '../src/sim/run.js';
import { realOpts, gradeSites } from './realopts.mjs';
import { SITES, HOUR } from '../src/sim/realm.js';
import { grandOf, bigOf } from '../src/sim/trip.js';
const n = +(process.argv[2] || 4), grades = (process.argv[3] || '6').split(',').map(Number), six = process.argv[4] === '1', great = process.argv[5] !== '0', V = process.env.V;
export function play(site, seed, six){
  const opts = realOpts(site, seed, 3), big = six ? bigOf(site, 6) : 0;
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ...(six ? [['Ash', 'cleric'], ['Tam', 'rogue']] : [])].map(([name, cls]) => ({name, cls, lv: site.level}));
  const run = newRun(Object.assign({}, opts, {seed, big, floors: opts.floors + (big >= 2 ? 1 : 0), party}));
  const camps = []; let cur = null, bad = 0;
  while (!run.result && run.t < 30000){ step(run);
    const N = run.busy && run.busy.kind === 'night' ? run.busy : null;
    if (N && !cur){ cur = {at: run.t, floor: run.floorIdx, awake: (run.awake || 0)/HOUR, sleepAt: null}; camps.push(cur);
      const d = run.d; for (const b of N.beds){ for (const c of [[b.cell[0], b.cell[1]], [b.cell[0] + b.dx, b.cell[1] + b.dy]]){ const i = c[1]*d.W + c[0]; if (d.tiles[i] !== 1 || (d.chasm && d.chasm[i]) || d.traps.some(t => !t.disarmed && Math.floor(t.x) === c[0] && Math.floor(t.y) === c[1]) || (d.puzzles || []).some(p => p.cells.includes(i))) bad++; } } }
    if (N && cur && N.phase === 'sleep' && cur.sleepAt == null){ cur.sleepAt = run.t; const L = run.heroes.filter(h => !h.downed && !h.dead); cur.spread = Math.max(...L.map(h => Math.hypot(h.x - N.x, h.y - N.y))); }
    if (!N && cur){ cur.len = (run.t - cur.at)/HOUR; cur = null; } }
  return {run, camps, bad};
}
if (import.meta.url === 'file://' + process.argv[1]){
  for (const gr of grades){ const sites = (great ? SITES.filter(s => s.grade === gr && !s.dyn && grandOf(s)) : gradeSites(gr)); let tot = 0, nights = 0, won = 0, bad = 0, hp = [], spread = 0;
    for (let i = 0; i < n; i++){ const site = sites[i % sites.length], R = play(site, 9100 + gr*31 + i, six); tot += R.run.t; nights += R.camps.length; bad += R.bad; if (R.run.result && R.run.result.won) won++;
      for (const c of R.camps) spread = Math.max(spread, c.spread || 0);
      if (V) console.log(site.name, Math.round(R.run.t/60) + ' min', R.run.result ? (R.run.result.won ? 'won' : 'lost') : 'unfinished', 'nights', R.camps.map(c => `f${c.floor + 1} at ${(c.at/HOUR).toFixed(1)}h awake ${c.awake.toFixed(1)}h for ${(c.len || 0).toFixed(1)}h`).join('; '), JSON.stringify(R.run.result && R.run.result.nights || {})); }
    console.log(`grade ${gr}${great ? ' grand' : ''} ${six ? 'six' : 'four'}: ${won}/${n} won, ${(tot/n/60).toFixed(1)} min a contract, ${(nights/n).toFixed(2)} nights a contract, beds on bad ground ${bad}, the furthest from the fire at sleep ${spread.toFixed(1)}`); }
}
