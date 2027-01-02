/* A dungeon that turns, kind 'lamps' (sim/films.js). A working level with a lamp on every wall, and nobody there to have
   lit them. Then they begin to go out, one after another, from the deep end towards the way in.
   - Real enough: old workings breathe out bad air when the weather drops. It lies low, a flame sinks in it to a red bead
     and dies, and a light held overhead lives a while longer.
   - No dice. The dark comes on by the walk from the lair (front), and each lamp goes as it passes. With the last of them out
     everybody has the one light, and sees less far by it, as does whatever lives there (lampSight, run.js lightOf).
   - The one light sinks now and then, at set times; whoever stands furthest from it then pays a share of health, twice in a
     visit at the most and never a fall.
   - With the master down they go back out through the dark, and how that goes is the visit's own (LAMP_ENDS).
   view/filmlamps.js draws it. */
import { hashSeed } from './rng.js';
import { isOpenAir } from './settings.js';
import { isTank, isHealer, isRanged } from './classes.js';

export const LAMPS = {at: 34, near: 15, sweep: 62, each: 1.1, most: 420, gap: 2.5, fade: 5, slow: .38, sight0: 11, sight: .74, sink: [17, 23, 19, 27], sunk: 2.8, far: 2.6, claw: .07, hits: 2, air: .52, relight: 9};
const PLACES = {mine: 'damp', sewer: 'foul'};
export const LAMP_ENDS = ['air', 'stubs', 'blind'];
export function lampsWhy(where, o){ if (where.special || where.unique || where.wits || where.rift || where.north || isOpenAir(where) || o.wx === 'flood') return null; return PLACES[where.kind] || null; }
export function lampsTurns(where, why, last, r){ const L = LAMP_ENDS.filter(x => !last || x !== last.end); return {end: L[Math.floor(r()*L.length)], at: [0, 12, 26, 40][Math.floor(r()*4)], n: Math.floor(r()*4)}; }

const walk = t => t >= 1 && t <= 5, cellOf = (d, x, y) => Math.floor(y)*d.W + Math.floor(x);
/* the walk from one cell to every other, every barrier open */
function walks(d, x, y){ const W = d.W, D = new Int16Array(W*d.H).fill(-1), q = [cellOf(d, x, y)]; D[q[0]] = 0; let far = 1; for (let n = 0; n < q.length; n++){ const i = q[n]; for (const j of [i + 1, i - 1, i + W, i - W]) if (j >= 0 && j < D.length && D[j] < 0 && walk(d.tiles[j])){ D[j] = D[i] + 1; if (D[j] > far) far = D[j]; q.push(j); } } return {D, far}; }
/* a lamp on every stretch of wall the eye can see: the two back walls of every room and gallery that stand at their height (one with floor behind it is drawn low), a few paces apart */
function hang(run, d, D){ const L = [], W = d.W, used = new Set(d.deco.map(c => c.r*W + c.c));
  for (let r = 1; r < d.H - 1; r++) for (let c = 1; c < W - 1; c++){ const i = r*W + c; if (!(D[i] >= 0) || d.tiles[i] !== 1) continue; const rm = d.rooms[d.roomOf[i]]; if (rm && (rm.type === 'vault' || rm.type === 'secret')) continue;
    for (const f of ['L', 'R']){ const j = f === 'L' ? i - W : i - 1, wc = j % W, wr = Math.floor(j/W); if (walk(d.tiles[j]) || walk(d.tiles[j - 1]) || walk(d.tiles[j - W]) || walk(d.tiles[j - W - 1]) || used.has(j) || d.chasm && d.chasm[j] || d.hidden && d.hidden[j]) continue;
      if (L.some(q => Math.abs(q.c - c) + Math.abs(q.r - r) < (q.f === f ? LAMPS.gap : 2))) continue; if (hashSeed(run.seed, i, 'lamp') % 7 === 0) continue;
      const h = hashSeed(run.seed, j, f) % 1000; L.push({c, r, wc, wr, f, x: f === 'L' ? c + .5 : c + .12, y: f === 'L' ? r + .12 : r + .5, far: D[i] + (h % 10)*.22 - 1, look: h, t: null}); } }
  return L.sort((a, b) => a.far - b.far).slice(0, LAMPS.most); }
export function lampsFloor(run, A){ const d = run.d; run.flm = null;
  if (!d.lastFloor){ if (run.floorIdx === run.floors - 2) A.log('There is lamplight on the stair down, and nobody working. Somebody lit those.', 'warn'); return; }
  const E = d.rooms[d.exit], {D, far} = walks(d, E.cx, E.cy), L = hang(run, d, D); if (far < 24 || L.length < 14) return;
  run.flm = {k: 'lamps', floor: run.floorIdx, room: E.id, src: [E.cx, E.cy], D, far, lamps: L, others: null, at: run.t + LAMPS.at + (run.turning.at || 0), t0: null, ph: 'lit', end: run.turning.end, hits: 0, n: 0, sinkAt: null, sunk: null, back: null}; }

/* how far from the lair the dark has come, in paces; walking back once clean air comes in */
export function darkAt(run){ const F = run.flm; if (F.t0 == null) return -9; if (F.back != null) return Math.max(-9, F.backFrom - (run.t - F.back)*LAMPS.relight); return F.dk || 0; }
/* it comes on at a steady walk, and slower once it is in their sight, so the lamps near them go one by one */
const paceOf = F => (F.far + 4)/(LAMPS.sweep + F.far*.25);
/* how much of a flame there is at a walk of `far`: 1 burning, 0 out, on its way down between */
export const flameAt = (run, far) => { const F = run.flm, q = far - darkAt(run), v = paceOf(F); return F.back != null ? (q > 0 ? 1 : 0) : Math.max(0, Math.min(1, q/(v*LAMPS.fade))); };
const last = F => F.ph === 'last' || F.ph === 'out';
/* ours and theirs see less far by one flame */
export const lampSight = run => { const F = run.flm; return F && F.k === 'lamps' && F.floor === run.floorIdx && F.hold != null && !(F.ph === 'out' && F.seen != null) ? LAMPS.sight : 1; };

const say = (run, ph, x, y, n) => run.events.push({type: 'film', k: 'lamps', ph, x, y, n});
const standing = run => run.heroes.filter(h => h.alive !== false && !h.downed);
const bearer = run => { const F = run.flm, H = standing(run); return H.find(h => h.id === F.bear) || H.find(h => isHealer(h) && !isTank(h)) || H.find(h => isRanged(h)) || H.find(h => !isTank(h)) || H[0]; };

export function lampsTick(run, heroes, fighting, A){ const F = run.flm, d = run.d;
  if (F.t0 == null){ if (run.tick % 10) return; const L = heroes[0], near = L && F.D[cellOf(d, L.x, L.y)]; if (run.t >= F.at && !fighting || near >= 0 && near < LAMPS.near && run.t > F.at - LAMPS.at + 3){ F.t0 = run.t; F.ph = 'dying'; say(run, 'start', ...F.src); A.told('start'); A.log('A long way down the workings a lamp goes out. Then the next one this side of it.', 'warn'); } return; }
  if (F.back == null){ const L = heroes[0], q = (L && F.D[cellOf(d, L.x, L.y)]) - (F.dk || 0); F.dk = Math.min(F.far + 4, (F.dk || 0) + paceOf(F)*.05*(F.hold == null && q > -1 && q < LAMPS.sight0 ? LAMPS.slow : 1)); }
  if (run.tick % 5) return; const dark = darkAt(run);
  /* the place's own fires and torches go the same way, and come back the same way */
  if (!F.others){ F.others = []; for (const p of d.props) if (p.light && !p.off && p.light !== 'day') F.others.push({o: p, far: F.D[cellOf(d, p.x, p.y)]}); for (const c of d.deco) if (c.type === 'itorch' && !c.off) F.others.push({o: c, far: Math.max(F.D[cellOf(d, c.c + (c.face === 'L' ? .5 : 1.5), c.r + (c.face === 'L' ? 1.5 : .5))] || 0, 0)}); }
  for (const q of F.others){ const off = flameAt(run, q.far) <= 0; if (off !== !!q.o.off) q.o.off = off; }
  for (const q of F.lamps){ const out = flameAt(run, q.far) <= 0; if (out && q.t == null){ q.t = run.t; F.n++; if (run.visible[q.r*d.W + q.c]) say(run, 'out', q.x, q.y); } else if (!out && q.t != null){ q.t = null; q.lit = run.t; if (run.visible[q.r*d.W + q.c]) say(run, 'lit', q.x, q.y); } }
  const H = standing(run); if (!H.length) return; const B = bearer(run), at = F.D[cellOf(d, B.x, B.y)];
  if (F.hold == null && at >= 0 && dark > at - 1){ F.hold = run.t; F.bear = B.id; F.sinkAt = run.t + LAMPS.sink[run.turning.n || 0]; if (F.ph === 'dying') F.ph = 'last'; say(run, 'hold', B.x, B.y); A.told('hold'); A.log(`${B.name} holds the light up as high as an arm will go. Down by the floor it will not burn.`, 'bad'); }
  if (F.hold != null){ F.bear = B.id; if (F.ph === 'dying') F.ph = 'last'; }
  if (F.hold != null && !F.eyes && run.t > F.hold + 7 && !fighting){ F.eyes = run.t; A.told('eyes'); say(run, 'eyes', B.x, B.y); A.log('Something is standing just past the edge of the light. When they stop, it stops.', 'warn'); }
  /* the flame sinks, and whoever is furthest from it is alone for a moment */
  if (F.hold != null && last(F) && F.seen == null && !F.blind && F.stubs == null){ if (F.sunk != null && run.t > F.sunk + LAMPS.sunk){ F.sunk = null; F.sinkAt = run.t + LAMPS.sink[(F.k2 = (F.k2 || 0) + 1, (F.k2 + (run.turning.n || 0)) % 4)]; }
    else if (F.sunk == null && run.t > F.sinkAt && !fighting && !run.busy){ F.sunk = run.t; F.took = false; say(run, 'sink', B.x, B.y); A.told('sink'); if (!F.k2 || F.ph === 'out' && !F.outSaid){ A.log(F.k2 ? 'The flame goes down to a red bead again. Everybody closes up.' : 'The flame goes down to a red bead. Everybody closes up.', 'warn'); F.outSaid = F.ph === 'out'; } }
    else if (F.sunk != null && !F.took && run.t > F.sunk + 1.3){ F.took = true; const h = H.slice().sort((a, b) => Math.hypot(b.x - B.x, b.y - B.y) - Math.hypot(a.x - B.x, a.y - B.y))[0]; if (h && h !== B && F.hits < LAMPS.hits && Math.hypot(h.x - B.x, h.y - B.y) > LAMPS.far){ F.hits++; A.hurtPct(h, LAMPS.claw); say(run, 'claw', h.x, h.y); A.told('claw'); A.log(`Something has ${h.name} by the arm. The flame stands up again, and it has not.`, 'bad'); } } }
  if (F.ph === 'out') lampsBack(run, F, B, A); }
/* the way back: clean air part of the way, a stub for every hand, or nothing at all */
function lampsBack(run, F, B, A){ const at = F.D[cellOf(run.d, B.x, B.y)];
  if (F.end === 'stubs' && F.stubs == null && run.t > F.outT + 2.5){ F.stubs = run.t; F.sunk = null; say(run, 'stubs', B.x, B.y); A.told('stubs'); A.log(`${B.name} breaks a candle into stubs and lights each from the last flame. One for every hand.`, 'gold'); }
  if (F.end === 'blind' && !F.blind && run.t > F.outT + 7){ F.blind = run.t; F.sunk = null; say(run, 'blind', B.x, B.y); A.told('blind'); A.log('The last flame goes out. Nobody says a word. They take hold of the shoulder in front, and walk.', 'bad'); }
  if (F.end === 'air' && F.back == null && at > F.far*LAMPS.air){ F.back = F.seen = run.t; F.backFrom = F.far + 4; F.vent = [B.x, B.y]; F.sunk = null; say(run, 'air', B.x, B.y); A.told('air'); A.log('Cold clean air comes down an old shaft, and the flame stands up straight. Ahead of them the lamps are burning again.', 'gold'); } }
export function lampsMaster(run, A){ const F = run.flm; if (F.ph === 'out') return true; if (F.t0 == null) return false; F.ph = 'out'; F.outT = run.t; run.arena = false; run.engaging = false; run.stallT = 0; run.goal = null; A.told('fell'); say(run, 'fell', ...F.src); A.log('It is done. Between them and the stair there is not one lamp left alight.', 'warn'); return true; }
export function lampsDone(run, A){ const F = run.flm; A.log({air: 'They come up the stair past lamp after lamp, all burning, and nobody looks back down.', stubs: 'They come up the stair one behind the other, each with a hand round a flame.', blind: 'The stair is there, under the first hand that finds it. Nothing followed them up.'}[F.end], 'gold'); }
export const lampsResult = (f, F) => ({k: f.k, why: f.why, met: !!(F && F.t0 != null), turns: {end: f.end, at: f.at, n: f.n}, who: null, saved: false, over: F && F.ph === 'out' || F && F.ph === 'done' ? F.end : null, hits: F ? F.hits || 0 : 0, top: F ? F.n : 0});
export function lampsLines(run){ const F = run.flm; if (!F || F.t0 == null || F.floor !== run.floorIdx || F.ph === 'done') return []; const t = F.seen != null ? 'Clean air. The lamps are burning again.' : F.blind ? 'No light at all. A hand on the shoulder in front.' : F.stubs != null ? 'A candle stub for every hand.' : F.sunk != null ? 'The flame is sinking. Close up.' : F.hold != null ? 'One light left. Hold it high, and stay by it.' : 'The lamps are going out, one after another.';
  return [{text: t, tip: 'filmLamps', col: F.hold != null && F.seen == null ? 'red' : 'dim'}]; }
