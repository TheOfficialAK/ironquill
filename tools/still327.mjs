// The stillness watchdog's faults, played and traced (iq-m5-327): real contracts as the game builds them (sim/trip.js
// contractOpts) at the sites named, with the stillness watchdog on; for every fault the unit's last seconds are printed
// (where it stood, its clock, its mark and the way to it), so the cause can be read. Not shipped.
// Usage: node tools/still327.mjs <site,site|grade:N> [seeds e.g. 5000-5003] [party four|six|mixed] [trace 0|1]
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { newGuild } from '../src/sim/guild.js';
import { contractOpts } from '../src/sim/trip.js';
import { watchOn, watchOf, watchTotals, faultLine, snapLine } from '../src/sim/watchdog.js';
import { los } from '../src/sim/path.js';

const PARTIES = {
  four: [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']],
  six: [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Mirela', 'cleric'], ['Pell', 'rogue']],
  mixed: [['Corwin', 'knight'], ['Tam', 'rogue'], ['Cor', 'mage'], ['Columba', 'cleric']]};
export function play(site, seed, party = 'four', o = {}){
  watchOn(true);
  const now0 = Date.now; Date.now = () => 1.7e12; const g = newGuild(); Date.now = now0;
  const opts = contractOpts(g, site); opts.seed = seed; opts.level = site.level;
  opts.party = (PARTIES[party] || PARTIES.four).map(([name, cls]) => ({name, cls, lv: site.level}));
  const run = newRun(opts), ring = new Map(), keep = (o.secs || 8)*20;
  while (!run.result && run.t < (o.cap || 9000)){ step(run);
    if (o.trace){ for (const u of [...run.heroes, ...run.foes]){ if (!u.alive && u.team === 1) continue; let R = ring.get(u); if (!R) ring.set(u, R = []);
      const t = u.target, kr = u.k ? u.k.range : null;
      R.push({t: +run.t.toFixed(2), x: +u.x.toFixed(2), y: +u.y.toFixed(2), cd: +(u.cd || 0).toFixed(2), aw: u.aware, tg: t ? t.id : null, dd: t ? +Math.hypot(t.x - u.x, t.y - u.y).toFixed(2) : null,
        sees: t ? los(run.d, u.x, u.y, t.x, t.y) : null, kr, cast: u.cast ? u.cast.name : null, imm: !!u.immune, stag: +(u.stagger || 0).toFixed(1), path: u.path ? u.path.length : null, fight: run.inFight, rush: !!u.rush,
        taunt: +(u.taunt || 0).toFixed(1), still: u.still, room: u.room, job: run.tac && run.tac.plan && run.tac.plan.jobs ? run.tac.plan.jobs[u.id] : undefined, busy: run.busy ? run.busy.kind : null, desc: run.descending, goal: run.goal ? run.goal.why : null, back: u.back, lost: u.lost && +u.lost.toFixed(1)});
      if (R.length > keep) R.shift(); }
      const W = watchOf(run); for (const f of W.faults) if (!f._traced){ f._traced = true; const u = [...run.heroes, ...run.foes].find(q => q.id === f.id); f.trace = u && ring.get(u) ? ring.get(u).slice() : null; } } }
  return {run, W: watchOf(run)};
}
if (import.meta.url === 'file://' + process.argv[1]){
  const spec = process.argv[2] || 'grade:3', sd = (process.argv[3] || '5000-5001').split('-').map(Number), party = process.argv[4] || 'four', trace = process.argv[5] === '1';
  const sites = spec.startsWith('sample:') ? spec.slice(7).split('/')[1].split(',').map(Number).flatMap(gr => { const P = SITES.filter(s => s.grade === gr && !s.dyn), n = +spec.slice(7).split('/')[0]; return Array.from({length: Math.min(n, P.length)}, (_, i) => P[Math.floor(i*P.length/n)]); }) : spec.startsWith('grade:') ? SITES.filter(s => s.grade === +spec.slice(6) && !s.dyn) : spec.split(',').map(id => SITES.find(s => s.id === id)).filter(Boolean);
  const t0 = Date.now();
  for (const site of sites) for (let seed = sd[0]; seed <= (sd[1] || sd[0]); seed++){ const {run, W} = play(site, seed, party, {trace});
    console.log(`${site.id} seed ${seed} ${party}: ${run.result ? (run.result.won ? 'won' : 'lost') : 'NOT DONE'} at ${Math.round(run.t)} s, faults ${W.faults.length}`);
    for (const f of W.faults){ console.log('   ', faultLine(f), '|', snapLine(f));
      if (trace && f.trace){ const T = f.trace; for (let i = 0; i < T.length; i += 10) console.log('       ', JSON.stringify(T[i])); } } }
  const T = watchTotals(); console.log(`still ${T.still}, sprint ${T.sprint}, never noticed ${T.unseen}, idle party ${T.idleParty}, stalled ${T.stalled}; ${((Date.now() - t0)/1000).toFixed(0)} s`);
}
