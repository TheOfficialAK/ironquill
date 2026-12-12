// The party walks a hall in a clean file (iq-m5-405, the user, 12 Dec, from his live Grade IV floor 3: "heroes fumble
// and walk around each other just trying to navigate their way through the halls. happened twice in 1min"). The live
// pass: real contracts across the grades with a party of five (as his) and of four, watched every tick while the party
// walks (the same quiet as tools/police/walk.mjs: out of a fight, a puzzle, a set piece, the camp and the stairs' fade,
// the leader on the move), leaving out each hero's first 1.5 s back on the walk (after a fight, a search of their own):
//   - back and forth: a walking hero who moved over .15 tiles in each of two running .3 s spans the opposite way
//     (turning back on themselves: round another, back to a slot behind them) while the leader keeps his way (not
//     within 3 s of his own turning back, when everyone turns with him once), per minute of walking;
//   - held up: a walking hero standing (under .06 tiles in .6 s) while over 2.2 tiles from the leader, who walks on;
//     the seconds of each spell over .5 s, per minute of walking.
// Each over its limit fails. Measured on the old walk (WALK_TUNE.file off, as work-404): 2.1 back-and-forths and 12.3 s
// held up a minute over 18 contracts (quick: 2.4 and 17); with iq-m5-405: 1.5 and 3.2 (quick: 1.4 and 2.9). Run on its own: node tools/police/partywalk405.mjs [n] [v]; canary: node tools/police/partywalk405.mjs canary
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const LIM = {rev: 2, held: 6.5};
const PARTIES = [[['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric'], ['Tegan', 'rogue']], [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']]];

/* one contract watched to its end (or to tmax seconds); its walking minutes, back-and-forths and seconds held up */
export async function watch(run, tmax = 1500, v){
  const R = await imp('src/sim/run.js'), DT = .05, hist = new Map(), held = new Map(), revAt = new Map(), backAt = new Map(), M = {walkT: 0, rev: 0, heldT: 0, spells: 0}, ev = [];
  let lx = null, ly = null, quietFrom = null, lTurn = -99;
  while (!run.result && run.t < tmax){ R.step(run);
    const st = run.heroes.filter(h => h.alive && !h.downed && !h.caged), L = R.leader(run);
    const lmv = L && lx != null ? Math.hypot(L.x - lx, L.y - ly) : 0; lx = L ? L.x : null; ly = L ? L.y : null;
    for (const h of st){ let q = hist.get(h.id) || []; if (q.length && Math.hypot(h.x - q[q.length - 1][0], h.y - q[q.length - 1][1]) > .5) q = [];      // (set down somewhere new: a floor's start is no walk)
      q.push([h.x, h.y]); if (q.length > 13) q.shift(); hist.set(h.id, q); }
    const quiet = !run.inFight && !run.busy && !(run.fade > 0) && !run.door && L && !L.act && lmv > .01 && lmv < .5;
    if (!quiet){ quietFrom = null; held.clear(); continue; }
    if (quietFrom == null) quietFrom = run.t;
    M.walkT += DT;
    { const q = hist.get(L.id); if (q && q.length >= 13 && turned(q)) lTurn = run.t; }      // (the leader turning back himself: everyone turns with him, once, and that is no fumble)
    if (run.t - quietFrom < 1.5) continue;
    for (const h of st){ if (h === L) continue; if (h.act){ backAt.set(h.id, run.t); held.delete(h.id); continue; } if (run.t - (backAt.get(h.id) ?? -9) < 1.5) continue;
      const q = hist.get(h.id); if (q.length < 13) continue;
      const a = q[0], c = q[12];
      if (turned(q) && run.t - lTurn > 3 && run.t - (revAt.get(h.id) ?? -9) > 1){ M.rev++; revAt.set(h.id, run.t); if (v) ev.push(`back and forth ${run.t.toFixed(1)} s ${h.name} at ${h.x.toFixed(1)},${h.y.toFixed(1)}`); }
      const mv = Math.hypot(c[0] - a[0], c[1] - a[1]);
      if (mv < .06 && Math.hypot(h.x - L.x, h.y - L.y) > 2.2){ if (!held.has(h.id)) held.set(h.id, run.t); }
      else if (held.has(h.id)){ const s = run.t - held.get(h.id); if (s > .5){ M.heldT += s; M.spells++; if (v) ev.push(`held up ${held.get(h.id).toFixed(1)} s ${h.name} for ${s.toFixed(1)} s`); } held.delete(h.id); } }
  }
  if (v) M.ev = ev;
  return M;
}
/* a track of 13 ticks turning back on itself: over .15 tiles each way in its two halves, the opposite way */
function turned(q){ const a = q[q.length - 13], b = q[q.length - 7], c = q[q.length - 1], v1 = [b[0] - a[0], b[1] - a[1]], v2 = [c[0] - b[0], c[1] - b[1]], s1 = Math.hypot(...v1), s2 = Math.hypot(...v2);
  return s1 > .15 && s2 > .15 && (v1[0]*v2[0] + v1[1]*v2[1])/(s1*s2) < -.5; }
export const rates = M => ({rev: M.rev/Math.max(1e-9, M.walkT/60), held: M.heldT/Math.max(1e-9, M.walkT/60), walkMin: M.walkT/60});

export async function measure(o){
  const RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs'), R = await imp('src/sim/run.js');
  const n = (o && o.n) || 2, all = {walkT: 0, rev: 0, heldT: 0, spells: 0}, per = [];
  for (const gr of (o && o.grades) || [2, 3, 4, 5, 6, 7]){ const pool = RL.SITES.filter(s => s.grade === gr && !s.dyn);
    for (let s = 0; s < n; s++){ const site = pool[s % pool.length], seed = 7000 + gr*53 + s*41, opts = RO.realOpts(site, seed);      // (as the game builds them, with no guild: the same every time)
      opts.seed = seed; opts.level = site.level; opts.party = PARTIES[s % 2].map(([name, cls]) => ({name, cls, lv: site.level}));
      const M = await watch(R.newRun(opts), (o && o.tmax) || 1500, o && o.v); for (const k in all) all[k] += M[k]; per.push({gr, site: site.name, seed, n: opts.party.length, ...rates(M), ev: M.ev}); } }
  return {all: rates(all), per};
}

export async function live(o){
  const out = [], at = 'src/sim/run.js', {all} = await measure(o);
  if (all.rev > LIM.rev) out.push(F('error', 'party walk', `Walking heroes turn back on themselves (round each other, back to a place behind them) ${all.rev.toFixed(2)} times a minute (limit ${LIM.rev}).`, at, 'walkStep: the walk under way (onT), one rejoining fitted in (trailBack), the leader\'s way (goAhead)'));
  if (all.held > LIM.held) out.push(F('error', 'party walk', `Walking heroes stand held up, over 2.2 tiles from a leader who walks on, ${all.held.toFixed(1)} s a minute (limit ${LIM.held} s).`, at, 'walkStep: no stop-start in a walk under way, the pace by each one\'s place in the file (lagFree), no look round mid-walk'));
  out.push(F('info', 'party walk', `Walking watched: ${all.walkMin.toFixed(1)} min; ${all.rev.toFixed(2)} back-and-forths and ${all.held.toFixed(1)} s held up a minute.`, at));
  return out;
}

/* the check must fail with the walk as it was before iq-m5-405 (WALK_TUNE.file off) */
export async function canary(){
  const R = await imp('src/sim/run.js'), why = [], o = {n: 1, grades: [3, 4, 6]};
  let off; R.WALK_TUNE.file = false; try { off = (await measure(o)).all; } finally { R.WALK_TUNE.file = true; }
  if (off.rev <= LIM.rev && off.held <= LIM.held) why.push(`with the walk as before iq-m5-405, back-and-forths ${off.rev.toFixed(2)} a minute and ${off.held.toFixed(1)} s held up a minute were both within the limits`);
  return why;
}

/* a search finished where it was begun (iq-m5-405): a hero at a search ('do') never walked off it, by a puzzle's or a
   happening's gathering or anything else; real contracts with a party of five, each search's furthest drift from where
   it began. Measured before: 2 of 345 searches walked up to 2.2 tiles off (Sunless Abbey, seed 7359, at 32.6 s: a
   puzzle's gathering); with WALK_TUNE.stay: 0 of 343. */
export const SEARCH_LIM = .3;
export async function searches(o){
  const R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs'), n = (o && o.n) || 2, M = {n: 0, off: [], max: 0};
  for (const gr of (o && o.grades) || [2, 4, 6]){ const pool = RL.SITES.filter(s => s.grade === gr && !s.dyn);
    for (let s = (o && o.s0) || 0; s < n; s++){ const site = pool[s % pool.length], seed = 7000 + gr*53 + s*41, opts = RO.realOpts(site, seed);
      opts.seed = seed; opts.level = site.level; opts.party = PARTIES[0].map(([name, cls]) => ({name, cls, lv: site.level}));
      const run = R.newRun(opts), at = new Map();
      while (!run.result && run.t < ((o && o.tmax) || 1500)){ R.step(run);
        for (const h of run.heroes){ const a = h.act;
          if (a && a.kind === 'search' && a.phase === 'do' && h.alive && !h.downed){ if (!at.has(h.id)){ at.set(h.id, {x: h.x, y: h.y, m: 0}); M.n++; } const q = at.get(h.id); q.m = Math.max(q.m, Math.hypot(h.x - q.x, h.y - q.y)); }
          else if (at.has(h.id)){ const q = at.get(h.id); M.max = Math.max(M.max, q.m); if (q.m > SEARCH_LIM) M.off.push(`${site.name} (seed ${seed}) ${h.name} at ${run.t.toFixed(1)} s, ${q.m.toFixed(1)} tiles`); at.delete(h.id); } } } } }
  return M;
}
export async function searchLive(o){
  const M = await searches(o), at = 'src/sim/run.js', out = [];
  if (M.off.length) out.push(F('error', 'party walk', `${M.off.length} of ${M.n} searches had their hero walked off the spot mid-search (over ${SEARCH_LIM} tiles): ${M.off.slice(0, 3).join('; ')}.`, at, 'pzApi move: one at a search finishes it where they stand (WALK_TUNE.stay)'));
  out.push(F('info', 'party walk', `${M.n} searches watched; the furthest anyone drifted while searching ${M.max.toFixed(2)} tiles.`, at));
  return out;
}
/* the search check must fail with searchers walked off as before (WALK_TUNE.stay off). The case is staged, not waited
   for (a seed that met it, Sunless Abbey 7359, stopped meeting it once other fixes changed the contract's course, the
   405 run): real contracts are played until a hero is in the middle of a search, out of a fight, on a floor with a
   puzzle at least 3 tiles off; then that puzzle's gathering begins (run.busy as puzzleBegin sets it) and the searcher
   is watched for a second. With the old move they walk off toward the puzzle; with stay they finish where they are. */
export async function staged(stay){
  const R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs'), was = R.WALK_TUNE.stay; R.WALK_TUNE.stay = stay;
  try {
    for (const gr of [6, 4, 5, 3, 7, 2]){ const pool = RL.SITES.filter(s => s.grade === gr && !s.dyn);
      for (let s = 0; s < 4; s++){ const site = pool[s % pool.length], seed = 7000 + gr*53 + s*41, opts = RO.realOpts(site, seed);
        opts.seed = seed; opts.level = site.level; opts.party = PARTIES[0].map(([name, cls]) => ({name, cls, lv: site.level}));
        const run = R.newRun(opts);
        while (!run.result && run.t < 1500){ R.step(run);
          if (run.inFight || run.busy || run.door || !(run.fade <= 0 || run.fade == null) || !run.d || !run.d.puzzles) continue;
          const h = run.heroes.find(q => q.alive && !q.downed && q.act && q.act.kind === 'search' && q.act.phase === 'do' && q.act.dur - q.act.t > 1.2); if (!h) continue;
          const p = run.d.puzzles.find(z => z.state === 'shut' && z.at && z.front && Math.hypot(z.at[0] - h.x, z.at[1] - h.y) > 3); if (!p) continue;
          const up = run.heroes.filter(q => q.alive && !q.downed);
          run.busy = {kind: 'puzzle', p, ph: 'gather', t: 0, tries: p.tries || 0, order: up.map(q => q.id), dev: 0, crossed: [], cur: null};
          const x0 = h.x, y0 = h.y, act = h.act; let m = 0;
          for (let k = 0; k < 20 && h.act === act; k++){ R.step(run); m = Math.max(m, Math.hypot(h.x - x0, h.y - y0)); }
          return {m, where: `${site.name} (seed ${seed}) ${h.name} at ${run.t.toFixed(1)} s`}; } } }
    return null;
  } finally { R.WALK_TUNE.stay = was; }
}
export async function searchCanary(){
  const off = await staged(false), on = await staged(true), why = [];
  if (!off) why.push('no contract gave a search beside a puzzle to stage the gathering on');
  else if (off.m <= SEARCH_LIM) why.push(`with searchers walked off as before iq-m5-405, the staged gathering moved ${off.where} only ${off.m.toFixed(2)} tiles`);
  if (on && on.m > SEARCH_LIM) why.push(`with WALK_TUNE.stay the staged gathering still walked ${on.where} ${on.m.toFixed(2)} tiles off the search`);
  return why;
}

if (import.meta.url === 'file://' + process.argv[1]){
  if (process.argv[2] === 'canary'){ console.log(await canary(), await searchCanary()); process.exit(0); }
  if (process.argv[2] === 'staged'){ console.log(await staged(false), await staged(true)); process.exit(0); }
  if (process.argv[2] === 'search'){ console.log(await searchLive({grades: [2, 4, 6], n: 2})); process.exit(0); }
  const r = await measure({n: +(process.argv[2] || 2), v: !!process.argv[3]});
  for (const p of r.per){ console.log(p.gr, p.site, p.seed, 'party', p.n, 'back-and-forth/min', p.rev.toFixed(2), 'held s/min', p.held.toFixed(1), 'walk min', p.walkMin.toFixed(1)); if (p.ev) console.log(p.ev.slice(0, 30).join('\n')); }
  console.log('ALL back-and-forth/min', r.all.rev.toFixed(2), 'held s/min', r.all.held.toFixed(1), 'walk min', r.all.walkMin.toFixed(1));
}
