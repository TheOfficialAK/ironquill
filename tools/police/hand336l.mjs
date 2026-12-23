// A room near at hand finished before moving on (iq-m5-336l; the user: "no need to go out of their way, but if they are
// already near a room, clear it to the end instead of randomly turning around"). The policing's live pass: real
// contracts as the game builds them (tools/realopts.mjs), played to their end; every time the leader, standing in a room
// that still has loose loot or an unsearched chest, cache or stash in it (src/sim/run.js HAND.kinds), walks out of it
// (out of the room and more than HAND.steps paces from it) with that still there, out of a fight, it is a fault. Not
// judged: the lair, the floor's end while it is left till last, a room behind a shut puzzle, a room given up after
// HAND.most seconds of it (said as info), a piece nobody can reach (given up), the last floor of a contract lost or
// turned back, quest contracts (the quest's aim comes first).
// Run on its own: node tools/police/hand336l.mjs [n] [grades]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

/* what is left in a room: drops lying in it, chests unsearched (the run's own reading of the floor) */
export function pending(run, rm, kinds){ const d = run.d, inR = (x, y) => d.roomOf[Math.floor(y)*d.W + Math.floor(x)] === rm, out = [];
  for (const dr of run.drops) if (!dr.taken && inR(dr.x, dr.y)) out.push('loot');
  for (const p of d.props) if (p.search && kinds.includes(p.search) && !p.searched && !p.hidden && !p.gaveUp && inR(p.x, p.y)) out.push(p.search);
  return out; }
/* the cells within a few paces of the leader (by the walk), to tell a doorway from a room left */
function near(run, L, steps, rm){ const d = run.d, W = d.W, s = Math.floor(L.y)*W + Math.floor(L.x), dist = new Map([[s, 0]]), q = [s];
  for (let qi = 0; qi < q.length; qi++){ const i = q[qi], v = dist.get(i); if (d.roomOf[i] === rm) return true; if (v >= steps) continue; const x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const j = (y + dy)*W + x + dx; if (!dist.has(j) && d.tiles[j] && d.tiles[j] !== 4 && d.tiles[j] !== 5){ dist.set(j, v + 1); q.push(j); } } }
  return false; }

export async function watch(run, cap, untilFloor){
  const R = await imp('src/sim/run.js'), H = R.HAND, left = [], given = [];
  let d = run.d, floor = run.floorIdx, cur = -1, held = null;
  const flush = lost => { if (lost) for (const x of left) if (x.floor === floor + 1) x.lost = true; };
  while (!run.result && run.t < (cap || 12000)){ R.step(run);
    if (untilFloor != null && run.floorIdx >= untilFloor) return {left, given, done: false, t: run.t, won: false};
    if (run.floorIdx !== floor || run.d !== d){ d = run.d; floor = run.floorIdx; cur = -1; held = null; continue; }
    if (run.tick % 4) continue;
    const L = R.leader(run); if (!L) continue;
    const fight = run.foes.some(f => f.alive && f.aware && f.team === 1);
    const rm = d.roomOf[Math.floor(L.y)*d.W + Math.floor(L.x)];
    if (rm >= 0 && rm !== cur){ cur = rm; const R2 = d.rooms[rm];
      const skip = R2.type === 'boss' || (rm === d.exit && !run.descending && !run.pushOn) || (d.puzzles || []).some(p => p.role === 'room' && p.room === rm && p.state !== 'open');
      const P = skip ? [] : pending(run, rm, H.kinds); held = P.length ? {rm, at: Math.round(run.t), what: P} : null; }
    if (held && rm !== held.rm && !near(run, L, H.steps, held.rm) && !(run.goal && run.goal.hand === held.rm)){      /* (walking out on the way to finish that very room is not leaving it: a room split by its furniture is reached by its other door, Gloamfen Necropolis seed 3629, iq-m5-406) */
      const P = pending(run, held.rm, H.kinds);
      if (P.length && !fight && !run.engaging){ if (run.handT && run.handT[held.rm] > H.most) given.push(held); else left.push(Object.assign({floor: floor + 1, now: P, out: Math.round(run.t), why: run.goal ? run.goal.why : run.descending ? 'stairs' : '-'}, held)); }
      held = null; if (rm < 0) cur = -1; } }
  flush(!(run.result && run.result.won) || run.fellBack);
  return {left: left.filter(x => !x.lost), given, done: !!run.result, t: run.t, won: !!(run.result && run.result.won)};
}

const PARTY = lv => [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv}));
export async function live(o){
  const out = [], R = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), at = 'src/sim/run.js';
  const n = (o && o.n) || 2; let runs = 0, bad = 0, gave = 0;
  for (const gr of (o && o.grades) || [2, 3, 5, 7]){ const pool = RO.gradeSites(gr);
    for (let s = 0; s < n; s++){ const site = pool[(s + 1) % pool.length], seed = 3364 + gr*53 + s*37, opts = RO.realOpts(site, seed, 1);
      opts.seed = seed; opts.temperament = ['Bold', 'Steady', 'Careful'][s % 3]; opts.party = PARTY(site.level);
      const W = await watch(R.newRun(opts)); runs++; bad += W.left.length; gave += W.given.length;
      if (o && o.v) console.log(`grade ${gr} ${site.name} seed ${seed} ${opts.temperament}: t ${Math.round(W.t)} won ${W.won} left ${W.left.length} given up ${W.given.length}`);
      for (const m of W.left) out.push(F('error', 'hand', `A grade ${gr} contract at ${site.name} (seed ${seed}, ${opts.temperament}): on floor ${m.floor} the leader stood in a room with ${m.what.join(', ')} in it (at ${m.at} s) and walked out at ${m.out} s for ${m.why} with ${m.now.join(', ')} still there.`, at, 'pickGoal\'s handGoal should finish the room at hand first')); } }
  out.push(F('info', 'hand', `Contracts watched: ${runs}; rooms left unfinished: ${bad}; rooms given up after HAND.most: ${gave}.`, at));
  return out;
}

/* the canary (tools/police/canaries.mjs): the same contracts with the rule off (HAND.on false) must be caught leaving a
   room unfinished; with it on, nothing on those floors */
export async function canary(){
  const R = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), why = [];
  const cases = [[3, 2, 5204], [4, 0, 5401], [5, 3, 5325]];      /* (new floors with iq-m5-426's vault chests: the three before had no such room left on them) */
  const mk = ([gr, k, seed]) => { const site = RO.gradeSites(gr)[k], opts = RO.realOpts(site, seed, 1); opts.seed = seed; opts.temperament = 'Bold'; opts.party = PARTY(site.level); return R.newRun(opts); };
  let off = 0, on = 0;
  R.HAND.on = false; try { for (const c of cases) off += (await watch(mk(c), 3000, 2)).left.length; } finally { R.HAND.on = true; }
  for (const c of cases) on += (await watch(mk(c), 3000, 2)).left.length;
  if (!off) why.push('with the party never finishing a room at hand, no room left unfinished was reported');
  if (on) why.push(`with it on, ${on} room(s) were reported left unfinished`);
  return why; }

if (import.meta.url === 'file://' + process.argv[1]){
  if (process.argv[2] === 'canary'){ console.log(await canary()); process.exit(0); }
  const r = await live({v: true, n: +(process.argv[2] || 2), grades: process.argv[3] ? process.argv[3].split(',').map(Number) : undefined}); for (const f of r) console.log(f.sev, f.text, f.fix);
}
