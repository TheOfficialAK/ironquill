// Nobody held nose to nose (iq-m5-289; the user, 13 Nov: at Miller's Barrow on floor 2 the party "went round in circles"
// until the progress watchdog lost patience and forced the way on, leaving some of the floor's finds behind). The leader
// had turned back down a narrow corridor through his own file: he and the one behind him slid a twentieth of a pace left
// and right against each other for ever, and each shuffle was read as way made (sim/run.js bodyMove), so neither asked
// the other to give way or squeezed past. The policing's pass, live layer: real contracts at Miller's Barrow (in fog, in
// marsh vapour and late in the day, when the party turns about to make camp) and the Greywater Catacombs; the leader,
// walking to a goal more than two paces off, outside a fight, work, a camp, a door's card and the wait for a laggard,
// never makes less than WAY paces of way in HELD seconds.
// Run on its own: node tools/police/held289.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
export const HELD = 10, WAY = 1.5;
const at = 'src/sim/run.js';
/* the contracts: [site id, seed, weather, hours awake on the way in, others at work]; the first held its leader on the old
   walk (floor 2, 248 s in, against Wren, Odrin and Brynja; the progress watchdog's first rung at 270 s) */
const OTHERS = {temper: 'neutral', who: 'hunter', id: null, name: 'Corvin Ash', cols: null, n: 2, cls: ['ranger', 'rogue']};
export const CASES = [['millers', 459305, {k: 'fog', strength: 1}, 9.5, true], ['millers', 2891, {k: 'mist', strength: 1}, 0, false], ['millers', 47517, {k: 'fog', strength: 1}, 0, true], ['catacombs', 2895, null, 9.5, true], ['catacombs', 2899, {k: 'drip', strength: .8}, 0, false]];
/* the detector, one tick at a time: returns a fault's words once the leader has made no way for HELD seconds */
export function watcher(){ let ax = null, axT = 0, off = 0, said = false;
  return run => { const L = run.leaderRef || run.heroes.find(h => h.alive && !h.downed), g = run.goal;
    const busy = !L || run.state !== 'run' || run.result || run.inFight || run.busy || L.act || run.door || run.fade > 0 || run.waitT > 0;
    const walking = !busy && (!g || Math.hypot(g.x - L.x, g.y - L.y) > 2);
    off = walking && g ? 0 : off + .05;      /* (a goal dropped and taken up again a tick later is the same walk) */
    if (!walking || off > 1){ if (off > 1 || busy){ ax = null; said = false; } return null; }
    if (!ax || Math.hypot(L.x - ax[0], L.y - ax[1]) > WAY){ ax = [L.x, L.y]; axT = run.t; said = false; return null; }
    if (run.t - axT > HELD && !said){ said = true; const near = run.heroes.filter(h => h !== L && h.alive && !h.downed && Math.hypot(h.x - L.x, h.y - L.y) < 1.2).map(h => h.name);
      return `${L.name}, leading to the ${g ? g.why : 'way on'}${g ? ' ' + Math.hypot(g.x - L.x, g.y - L.y).toFixed(1) + ' paces off' : ''}, made less than ${WAY} paces of way in ${HELD} s on floor ${run.floorIdx + 1} (${Math.round(run.t)} s in${near.length ? ', against ' + near.join(' and ') : ''}).`; }
    return null; }; }
export async function oneRun(siteId, seed, weather, awake, others, o = {}){
  const RN = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), RL = await imp('src/sim/realm.js');
  const site = RL.SITES.find(s => s.id === siteId); if (!site) return {setup: `no site ${siteId}`};
  const opts = Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 3));
  if (weather !== undefined) opts.weather = weather; if (others){ const MT = await imp('src/sim/meet.js'); opts.meet = MT.planMeet({realm: {}}, site, seed, site.floors, site.level) || Object.assign({lv: site.level, siteLv: site.level}, OTHERS); }
  const run = RN.newRun(opts); if (awake) run.awake = awake*75;      /* (hours awake on the way in, as a game hour in run seconds: sim/dungeoncamp.js) */
  if (o.prep) o.prep(run);
  const W = watcher(), bad = [];
  while (!run.result && run.t < (o.secs || 6000)){ RN.step(run); const t = W(run); if (t){ bad.push(`${site.name} (seed ${seed}${weather ? ', ' + weather.k : ''}): ${t}`); if (bad.length >= 3) break; } }
  return {bad, done: !!run.result, t: run.t, rungs: run.prog ? run.prog.warn.length : 0};
}
export async function live({cases = CASES} = {}){
  const out = []; let runs = 0, rungs = 0;
  for (const [id, seed, wx, aw, oth] of cases){ const R = await oneRun(id, seed, wx, aw, oth);
    if (R.setup){ const { setupFail } = await import('./honest.mjs'); out.push(setupFail('live', R.setup, at)); continue; }
    runs++; rungs += R.rungs; for (const t of R.bad) out.push(F('error', 'logic', t, at)); }
  out.push(F('info', 'logic', `Nobody held nose to nose: ${runs} contracts at Miller's Barrow and the Greywater Catacombs; the leader never stood more than ${HELD} s making no way to a goal (the progress watchdog climbed ${rungs} rungs in all).`, at));
  return out;
}
/* the canary: a leader held where he stands (pinned) while the floor waits must be caught */
export async function canary(){ const R = await oneRun('millers', 2891, {k: 'mist', strength: 1}, 0, false, {secs: 120, prep: run => { const h = run.heroes[0], x = h.x, y = h.y;
  for (const [k, v] of [['x', x], ['y', y]]) Object.defineProperty(h, k, {get: () => v, set(){}, configurable: true}); }});
  return R.setup ? R.setup : R.bad.length ? null : 'a leader held where he stood for two minutes was not caught'; }
if (import.meta.url === 'file://' + process.argv[1]){ const r = await live(); for (const f of r) console.log(f.sev.toUpperCase(), f.area, f.text); console.log('canary:', await canary() || 'alive'); }
