// The party walks like people (iq-m5-070, the user, 2 Nov: "the heroes in the dungeons move almost in unison and bunch
// up when walking around, they should have their own unique path that doesnt clash or intersect, like how real people
// walk"). The policing's live pass: real contracts across the grades, watched every tick while the party walks (out of
// a fight, a puzzle, a set piece, the camp and the stairs' fade; the leader on the move; a hero busy searching left out):
//   - bunched: the share of each walking hero's time with another hero's centre under BUNCH tiles away;
//   - lockstep: the share of each pair's walking time spent in a stretch of LOCK_T seconds or more with the same
//     heading (within 15 degrees) and the same speed (within 10%), both moving;
//   - crossings: two heroes' paths crossing (their last half second of walking intersecting while within 1.6 tiles of
//     each other), per minute of walking;
//   - together: the share of a hero's starts and stops (over a fifth of a second) with another hero's same within a
//     fifth of a second before it.
// Each over its limit fails. Run on its own: node tools/police/walk.mjs [n] [v]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const BUNCH = +(process.env.WB || .8), LOCK_T = +(process.env.WLT || 1.5), LOCK_A = +(process.env.WLA || 15), LOCK_S = +(process.env.WLS || .1), LIM = {bunch: .15, lock: .02, cross: .4, sync: .3};      // (main before iq-m5-070: bunched 49.5%, lockstep 3.2%, 0.67 crossings a minute, 36.9% starting or stopping together)

const segX = (a, b, c, d) => { const r1 = (b[0] - a[0])*(c[1] - a[1]) - (b[1] - a[1])*(c[0] - a[0]), r2 = (b[0] - a[0])*(d[1] - a[1]) - (b[1] - a[1])*(d[0] - a[0]),
  r3 = (d[0] - c[0])*(a[1] - c[1]) - (d[1] - c[1])*(a[0] - c[0]), r4 = (d[0] - c[0])*(b[1] - c[1]) - (d[1] - c[1])*(b[0] - c[0]); return r1*r2 < 0 && r3*r4 < 0; };

/* one contract played to its end with its walking measured */
export async function watch(run){
  const R = await imp('src/sim/run.js'), DT = .05, past = new Map(), lockRun = new Map(), crossSeen = new Map();
  const M = {walkT: 0, heroT: 0, bunchT: 0, pairT: 0, lockT: 0, cross: 0, flips: 0, syncFlips: 0}, mv = new Map(), flipAt = new Map();
  let lx = null, ly = null;
  while (!run.result && run.t < 9000){ R.step(run);
    const st = run.heroes.filter(h => h.alive && !h.downed && !h.caged), L = st.find(h => h.cls === 'knight') || st[0];
    const lmv = L && lx != null ? Math.hypot(L.x - lx, L.y - ly) : 0; lx = L ? L.x : null; ly = L ? L.y : null;
    const quiet = !run.inFight && !run.busy && !(run.fade > 0) && !run.door && L && !L.act && lmv > .01 && lmv < .5;
    for (const h of st){ let q = past.get(h.id) || []; if (q.length && Math.hypot(h.x - q[q.length - 1][0], h.y - q[q.length - 1][1]) > .5) q = [];      // (set down somewhere new: a floor's start is no walk)
      q.push([h.x, h.y]); if (q.length > 11) q.shift(); past.set(h.id, q); }
    // starting and stopping: a hero going from standing to walking or back (over a fifth of a second), and whether another
    // hero did the same within a fifth of a second of them (all starting and stopping together)
    for (const h of st){ const q = past.get(h.id), s = q.length > 4 ? Math.hypot(h.x - q[q.length - 5][0], h.y - q[q.length - 5][1])/4 : 0, now = s > .015, was = mv.get(h.id);
      if (was != null && now !== was && quiet && !h.act){ M.flips++; const k = now ? 'go' : 'stop';
        if (st.some(o => o !== h && flipAt.get(o.id + k) != null && run.t - flipAt.get(o.id + k) < .2)) M.syncFlips++; flipAt.set(h.id + k, run.t); }
      mv.set(h.id, now); }
    if (!quiet){ lockRun.clear(); continue; }
    const W = st.filter(h => !h.act && !h.rooted);
    M.walkT += DT;
    for (const h of W){ if (h === L) continue; M.heroT += DT;
      if (st.some(o => o !== h && Math.hypot(o.x - h.x, o.y - h.y) < BUNCH)) M.bunchT += DT; }
    for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++){ const a = W[i], b = W[j], k = a.id + ':' + b.id;
      M.pairT += DT;
      const pa = past.get(a.id), pb = past.get(b.id), va = pa.length > 1 ? [a.x - pa[pa.length - 2][0], a.y - pa[pa.length - 2][1]] : [0, 0], vb = pb.length > 1 ? [b.x - pb[pb.length - 2][0], b.y - pb[pb.length - 2][1]] : [0, 0];
      const sa = Math.hypot(...va), sb = Math.hypot(...vb);
      const same = sa > .02 && sb > .02 && Math.abs(sa - sb)/Math.max(sa, sb) < LOCK_S && (va[0]*vb[0] + va[1]*vb[1])/(sa*sb) > Math.cos(LOCK_A*Math.PI/180);
      const t = same ? (lockRun.get(k) || 0) + DT : 0;
      if (t >= LOCK_T) M.lockT += (lockRun.get(k) || 0) < LOCK_T ? t : DT;      // (the whole stretch counts once it is long enough)
      lockRun.set(k, t);
      if (run.tick % 5 === 0 && pa.length > 10 && pb.length > 10 && Math.hypot(a.x - b.x, a.y - b.y) < 1.6 && run.t - (crossSeen.get(k) || -9) > 1.5){
        let x = false; for (let s = 0; s < 10 && !x; s++) for (let u = 0; u < 10 && !x; u++) if (segX(pa[s], pa[s + 1], pb[u], pb[u + 1])) x = true;
        if (x){ M.cross++; crossSeen.set(k, run.t); } } }
  }
  return M;
}
const sum = (a, b) => { for (const k in b) a[k] = (a[k] || 0) + b[k]; return a; };
export const rates = M => ({bunch: M.bunchT/Math.max(1e-9, M.heroT), lock: M.lockT/Math.max(1e-9, M.pairT), cross: M.cross/Math.max(1e-9, M.walkT/60), sync: M.syncFlips/Math.max(1, M.flips), flips: M.flips, walkMin: M.walkT/60});

export async function measure(o){
  const R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs');
  const n = (o && o.n) || 2, all = {}, per = [];
  const parties = [[['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Sefa', 'berserker']], [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']]];
  for (const gr of (o && o.grades) || [1, 2, 3, 4, 5, 6, 7, 8]){ const pool = RL.SITES.filter(s => s.grade === gr && !s.dyn);
    for (let s = 0; s < n; s++){ const site = pool[s % pool.length], seed = 2000 + gr*53 + s*41, opts = RO.realOpts(site, seed);      // (as the game builds them, with no guild: the same every time)
      opts.seed = seed; opts.level = site.level; opts.party = parties[s % 2].map(([name, cls]) => ({name, cls, lv: site.level}));
      const M = await watch(R.newRun(opts)); sum(all, M); per.push({gr, site: site.name, seed, ...rates(M)}); } }
  return {all: rates(all), per};
}

export async function live(o){
  const out = [], at = 'src/sim/run.js', {all} = await measure(o);
  const pc = x => Math.round(x*1000)/10 + '%';
  if (all.bunch > LIM.bunch) out.push(F('error', 'walk', `Walking heroes are bunched (another hero's centre under ${BUNCH} tiles away) ${pc(all.bunch)} of the time (limit ${pc(LIM.bunch)}).`, at, 'walkStep: each hero to their own slot in the formation, a body and a half apart'));
  if (all.lock > LIM.lock) out.push(F('error', 'walk', `Pairs of walking heroes move in lockstep (same heading and speed for ${LOCK_T} s or more) ${pc(all.lock)} of the time (limit ${pc(LIM.lock)}).`, at, 'walkStep: each hero their own pace, pauses and turning'));
  if (all.cross > LIM.cross) out.push(F('error', 'walk', `Walking heroes' paths cross ${all.cross.toFixed(2)} times a minute (limit ${LIM.cross}).`, at, 'walkStep: lanes in corridors, the order kept'));
  if (all.sync > LIM.sync) out.push(F('error', 'walk', `Walking heroes start or stop within a fifth of a second of another ${pc(all.sync)} of the time (limit ${pc(LIM.sync)}).`, at, 'walkStep: each sets off in their own time (react, acc)'));
  out.push(F('info', 'walk', `Walking watched: ${all.walkMin.toFixed(1)} min; bunched ${pc(all.bunch)}, lockstep ${pc(all.lock)}, crossings ${all.cross.toFixed(2)} a minute, starting or stopping together ${pc(all.sync)}.`, at));
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){
  const r = await measure({n: +(process.argv[2] || 2)});
  if (process.argv[3]) for (const p of r.per) console.log(p.gr, p.site, p.seed, 'bunch', (p.bunch*100).toFixed(1), 'lock', (p.lock*100).toFixed(1), 'cross/min', p.cross.toFixed(2), 'sync', (p.sync*100).toFixed(1), 'walk min', p.walkMin.toFixed(1));
  console.log('ALL bunch', (r.all.bunch*100).toFixed(1) + '%', 'lock', (r.all.lock*100).toFixed(1) + '%', 'cross/min', r.all.cross.toFixed(2), 'sync', (r.all.sync*100).toFixed(1) + '%', 'flips', r.all.flips, 'walk min', r.all.walkMin.toFixed(1));
}
