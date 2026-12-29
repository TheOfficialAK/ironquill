/* A dungeon that turns, kind 'chase' (sim/films.js; the user, 29 Dec: "one's a chase", "the dungeons itself will visually
   change based on the scenario right"). A dry, sealed, dusty place where nothing has moved for an age. The master falls,
   the floor goes on shaking, and something far larger, that the master was only the keeper of, wakes behind the Company in
   its own lair. It cannot be fought: they go back the way they came with it at their heels, and what was whole on the way
   in is broken as it comes through: doorways burst, pillars and tombs go over, the lamps go out one after another behind
   them.
   - The same rules as every fight, and no dice: it goes one pace (CHASE.pace) by the walk to the hindmost of them; who is
     slow is caught first; what they drag down across a doorway holds it as long as whoever dragged it is strong
     (herostats strengthK). Its blow is a share of a hero's health, as a master's ways are, and leaves them standing: the
     price is the wounds they carry home. Nothing extra is paid.
   - Those who live there want no more of it than the Company does: they run too, and are gone.
   - Its turns (sim/films.js FILMS): where it wakes (under the floor, behind the wall, or sat against it in plain sight all
     along), what it is, how many doorways can be blocked, and how it ends: it will not come out into the daylight, or they
     bring the last doorway down on it, or it wedges fast in one.
   view/filmchase.js draws it. */
import { findPath } from './path.js';
import { strengthK } from './herostats.js';
import { hashSeed } from './rng.js';
import { isOpenAir } from './settings.js';
import { isTank, isFront, isHealer, isScout, isRanged, isCaster } from './classes.js';

export const CHASE = {at: 7, tremor: [16, 34], stir: 6, wait: 22, rise: 2.8, pace: 2.2, brisk: 1.42, reach: 1.9, wind: .75, cool: 7, blow: .17, least: .14, fling: 1.3, hold: 3.4, near: 2.4, apart: 10, side: 2.3, gust: 7.5, stop: 12, watch: 26, trail: 1.25, stride: 6, long: .75};
export const CHASE_FORMS = {sleeper: ['ossuary', 'mountain', 'ash'], idol: ['mountain', 'engine', 'ash'], digging: ['mountain', 'brood', 'engine']};
/* why something would lie shut in down there, or null: dry, built or dug, and long closed */
export function chaseWhy(where, o){ const k = where.kind; if (where.special || where.unique || where.wits || where.rift || where.north || where.terrain === 'marsh' || isOpenAir(where)) return null;      /* (under a roof, or there is no day to run for) */
  if (o.wx === 'flood' || o.wx === 'drip' || o.wx === 'fog' || (o.out && (o.out.k === 'rain' || o.out.k === 'storm'))) return null;
  return k === 'crypt' || k === 'barrow' || k === 'vault' ? 'sleeper' : k === 'temple' || k === 'abbey' ? 'idol' : k === 'mine' ? 'digging' : null; }
export function chaseTurns(where, why, last, r){ const pick = (list, was) => { const L = list.filter(x => x !== was); return L[Math.floor(r()*L.length)]; };
  return {from: pick(['under', 'wall', 'sitter'], last && last.from), end: pick(['light', 'lintel', 'stuck'], last && last.end), form: pick(CHASE_FORMS[why], last && last.form), at: Math.floor(r()*12), bars: 1 + Math.floor(r()*3)}; }

const walk = t => t >= 1 && t <= 5, ok = (d, i) => walk(d.tiles[i]) && !(d.block && d.block[i]) && !(d.chasm && d.chasm[i]);
/* the walk from the way in to every cell */
function steps(d, sx, sy){ const W = d.W, D = new Int32Array(W*d.H).fill(-1); let q = [Math.floor(sy)*W + Math.floor(sx)]; D[q[0]] = 0; while (q.length){ const n = []; for (const i of q) for (const j of [i + 1, i - 1, i + W, i - W]) if (j >= 0 && j < D.length && D[j] < 0 && ok(d, j)){ D[j] = D[i] + 1; n.push(j); } q = n; } return D; }
/* the doorway a way goes through at a cell: every cell of it, side to side */
function across(d, i, ax, ay){ const W = d.W, out = [i]; for (const s of [1, -1]) for (let k = 1; k < 6; k++){ const j = i + s*k*(ay*W + ax); if (!walk(d.tiles[j]) || d.roomOf[j] >= 0) break; out.push(j); } return out.sort((a, b) => a - b); }

export function chaseFloor(run, A){ const f = run.turning, d = run.d; run.flm = null;
  if (!d.lastFloor){ if (run.floorIdx === run.floors - 2) A.log('Something a long way under them knocks once, like a great door shutting, and the dust jumps off the stones.', 'warn'); return; }
  const E = d.rooms[d.exit], D = steps(d, d.start[0], d.start[1]), W = d.W; let best = null;
  for (let y = E.y; y < E.y + E.h; y++) for (let x = E.x; x < E.x + E.w; x++){ const i = y*W + x; if (d.roomOf[i] !== E.id || D[i] < 0) continue; const c = Math.hypot(x + .5 - E.cx, y + .5 - E.cy), back = Math.min(x - E.x, y - E.y) <= 1, s = f.from === 'under' ? -c : D[i] + (back ? 30 : 0) - Math.abs(x + .5 - E.cx)*.2 - Math.abs(y + .5 - E.cy)*.2 - (f.from !== 'under' && Math.min(E.x + E.w - x, E.y + E.h - y) < 5 ? 25 : 0); if (!best || s > best.s) best = {s, x: x + .5, y: y + .5}; }
  if (!best) return;
  run.flm = {k: 'chase', floor: run.floorIdx, room: E.id, src: [best.x, best.y], D, at: run.t + CHASE.at + (f.at || 0), t0: null, ph: 'wait', end: f.end, shook: 0, trail: [], broke: [], bars: [], tipped: {}, doused: [], hits: 0, thing: {id: -77, team: 2, x: best.x, y: best.y, px: best.x, py: best.y, facing: 1, alive: true, sit: f.from === 'sitter', anim: {walk: 0, atk: 0, hit: 0, work: 0}}};
  if (f.from === 'sitter'){ for (const p of d.props) if (p.light && p.light !== 'day' && Math.hypot(p.x - best.x, p.y - best.y) < 2.4) p.off = true; for (const c of d.deco) if (c.type === 'itorch' && Math.hypot(c.c + .9 - best.x, c.r + .9 - best.y) < 2.2) c.off = true; } }      /* (nobody has lit a lamp up against it) */

/* the way they came, from the lair to the way in, and the doorways on it */
function wayOut(run){ const F = run.flm, d = run.d, W = d.W, T = F.thing; let i = Math.floor(T.y)*W + Math.floor(T.x); const P = [i]; for (let n = 0; n < 900 && F.D[i] > 0; n++){ i = [i + 1, i - 1, i + W, i - W].filter(j => F.D[j] === F.D[i] - 1).sort((a, b) => a - b)[0]; P.push(i); }
  const M = []; for (let k = 1; k < P.length; k++) if (d.roomOf[P[k]] < 0 && d.roomOf[P[k - 1]] >= 0){ const s = P[k] - P[k - 1], v = Math.abs(s) === W, C = across(d, P[k], v ? 1 : 0, v ? 0 : 1); if (C.length > 5) continue; M.push({at: F.D[P[k]], cells: C, vert: v, x: C.reduce((a, c) => a + c % W + .5, 0)/C.length, y: C.reduce((a, c) => a + ((c/W) | 0) + .5, 0)/C.length, state: 'clear'}); }
  F.mouths = M; const all = F.D[P[0]], L = M.filter(m => m.at < all - 3 && m.at > 14), n = run.turning.bars || 1, take = []; for (let k = 0; k < n; k++){ const want = all*(.9 - .75*k/Math.max(1, n)), q = L.filter(m => !take.some(t => Math.abs(t.at - m.at) < CHASE.apart)).sort((a, b) => Math.abs(a.at - want) - Math.abs(b.at - want))[0]; if (q){ q.bar = true; take.push(q); } }      /* (spread along the way, the first soon) */
  if (F.end === 'stuck'){ const C = M.filter(m => !m.bar && m.at < all*.6 && m.at > 12).sort((a, b) => a.cells.length - b.cells.length || b.at - a.at), q = C[0] || M[M.length - 1]; if (q){ q.fast = true; q.bar = false; } }
  if (F.end === 'lintel'){ const q = M.filter(m => !m.bar && m.at < all*.45 && m.at > 7).pop() || M[M.length - 1]; if (q){ q.fall = true; q.bar = false; } } }
const at = (F, d, e) => { const v = F.D[Math.floor(e.y)*d.W + Math.floor(e.x)]; return v >= 0 ? v : 1e9; };
export const chaseOut = run => run.heroes.filter(h => h.alive !== false && !h.dead);

/* the master is down: the shaking does not stop */
export function chaseMaster(run, A){ const F = run.flm; if (F.ph === 'stir' || F.ph === 'out' || F.ph === 'done') return false; F.ph = 'stir'; F.stirT = run.t; if (F.t0 == null) F.t0 = run.t; run.arena = false; run.engaging = false; run.stallT = 0; run.goal = null;
  A.log('The shaking does not stop with it. It comes up through their boots, slow and even, like something breathing.', 'bad'); run.events.push({type: 'film', k: 'chase', ph: 'stir', x: F.src[0], y: F.src[1]}); A.told('stir'); return true; }
const WAKE = {under: 'The floor of the lair heaves up and breaks, and something comes out of it that was never meant to stand in a room.', wall: 'The back wall leans out, and goes, and what was walled up behind it steps through.', sitter: 'What they had taken for part of the wall opens its eyes, and gets to its feet.'};
function wake(run, A){ const F = run.flm; F.ph = 'out'; F.outT = F.wakeT = run.t; F.thing.sit = false; F.thing.woke = true; run.goal = null; run.stallT = 0; wayOut(run); A.log(WAKE[run.turning.from] + ' They run.', 'bad'); run.events.push({type: 'film', k: 'chase', ph: 'wake', x: F.src[0], y: F.src[1]}); A.told('wake');
  for (const f of run.foes){ if (!f.alive || f.kind === 'cage') continue; const p = findPath(run.d, f.x, f.y, run.d.start[0], run.d.start[1], {gateOpen: run.gateOpen}); f.alive = false; f.target = null; f.cast = null; f.rush = null; f.openT = 0; f.anim.atk = 0; f.cowed = {mode: 'run', t: run.t, path: p || [], room: null, warn: false, film: true}; } }
/* a tremor: dust down from the roof, nothing more */
function shake(run, k, x, y){ run.events.push({type: 'film', k: 'chase', ph: 'tremor', n: k, x, y}); }

/* what it goes past: torches swept off the wall, a brazier over, a tomb or a rack knocked flat */
function sweep(run, F, T){ const d = run.d, put = (x, y, z, fire) => { F.doused.push({x, y, z, t: run.t, fire}); if (F.doused.length > 24) F.doused.shift(); };
  for (const p of d.props) if (!F.tipped[p.id] && !p.chest && !p.hidden && Math.hypot(p.x - T.x, p.y - T.y) < CHASE.side){ F.tipped[p.id] = {t: run.t, a: Math.atan2(p.y - T.y, p.x - T.x)}; if (p.light && p.light !== 'day'){ p.off = true; put(p.x, p.y, 14, true); } run.events.push({type: 'film', k: 'chase', ph: 'tip', x: p.x, y: p.y}); }
  const here = d.roomOf[Math.floor(T.y)*d.W + Math.floor(T.x)]; if (here >= 0) for (const p of d.props) if (p.light && p.light !== 'day' && !p.off && Math.hypot(p.x - T.x, p.y - T.y) < CHASE.gust && d.roomOf[Math.floor(p.y)*d.W + Math.floor(p.x)] === here){ p.off = true; put(p.x, p.y, 24); }      /* (the wind of it puts out what it does not touch) */
  for (const c of d.deco) if (c.type === 'itorch' && !c.off){ const x = c.c + (c.face === 'L' ? .5 : 1.4), y = c.r + (c.face === 'L' ? 1.4 : .5); if (Math.hypot(x - T.x, y - T.y) < CHASE.gust && (Math.hypot(x - T.x, y - T.y) < CHASE.side + .8 || here >= 0 && d.roomOf[Math.floor(y)*d.W + Math.floor(x)] === here)){ c.off = true; put(x, y, 30); } } }
function burstDoor(run, F, m){ if (m.burst) return; m.burst = run.t; F.broke.push({x: m.x, y: m.y, cells: m.cells, vert: m.vert, t: run.t}); run.events.push({type: 'wreckhit', x: m.x, y: m.y}); for (const i of m.cells) run.events.push({type: 'dust', x: (i % run.d.W) + .5, y: ((i/run.d.W) | 0) + .5}); shake(run, 2, m.x, m.y); }

/* every tick (sim/films.js filmTick) */
export function chaseTick(run, heroes, fighting, A){ const F = run.flm, d = run.d, T = F.thing, dt = A.DT; T.px = T.x; T.py = T.y; if (T.anim.atk > 0) T.anim.atk = Math.max(0, T.anim.atk - dt); if (T.anim.hit > 0) T.anim.hit = Math.max(0, T.anim.hit - dt);
  if (F.ph === 'wait'){ if (run.t < F.at || fighting) return; F.t0 = run.t; F.ph = 'still'; F.next = run.t; A.told('dust'); }
  if (F.ph === 'still'){ if (run.t >= F.next){ const [a, b] = CHASE.tremor; F.next = run.t + a + (hashSeed(run.seed, F.shook, 'shake') % 100)/100*(b - a); if (F.shook++ === 1) A.log('The dust comes down off the roof again, and there is no wind to shake it.', 'warn'); shake(run, 1, F.src[0], F.src[1]); } return; }
  if (F.ph === 'stir'){ if (run.tick % 24 === 0) shake(run, 1 + (run.t - F.stirT)/CHASE.stir, F.src[0], F.src[1]); const w = run.t - F.stirT; if (w > CHASE.stir && !fighting && (w > CHASE.wait || !(run.busy || run.heroes.some(h => h.downed && !h.dead)))) wake(run, A); return; }
  if (F.ph !== 'out') return;
  flee(run, F, dt, heroes); const H = chaseOut(run); if (F.over === 'light' && run.t - F.overT > 4.5) back(run, F, T, dt); if (!H.length || run.t - F.wakeT < CHASE.rise || F.over) return;
  if (F.next2 == null){ F.next2 = 0; run.events.push({type: 'film', k: 'chase', ph: 'roar', x: T.x, y: T.y}); }
  const last = H.slice().sort((a, b) => at(F, d, b) - at(F, d, a) || a.id - b.id)[0], mine = at(F, d, T), theirs = at(F, d, last);
  // what they pull down behind them, the last through doing it as they pass
  for (const m of F.mouths) if (m.bar && m.state === 'clear' && theirs < m.at - .5 && theirs > m.at - 7 && mine > m.at + CHASE.near){ m.state = 'shut'; m.t = run.t; m.by = last.id; m.hold = CHASE.hold*strengthK(last); last.anim.atk = .3; run.events.push({type: 'swing', id: last.id}, {type: 'film', k: 'chase', ph: 'bar', x: m.x, y: m.y}); A.log(`${last.name} drags what stands there down across the doorway as they go through.`, ''); A.told('bar'); }
  if (F.swing){ const S = F.swing; if (run.t < S.t) return; F.swing = null; F.cool = run.t + CHASE.cool; F.slowT = run.t + 1.6; T.anim.atk = 0; run.events.push({type: 'film', k: 'chase', ph: 'blow', x: S.x, y: S.y});
    for (const h of H) if (!h.downed && Math.hypot(h.x - S.x, h.y - S.y) < 1.45){ const pct = Math.min(CHASE.blow, h.hp/h.maxHp - CHASE.least); if (pct > 0) A.hurtPct(h, pct); F.hits++; F.struck = h.name; F.struckT = run.t; fling(run, F, h); A.told('struck'); if (F.hits === 1) A.log(`It catches ${h.name} with the flat of one hand, and ${h.name} is up and running before the stones have settled.`, 'bad'); } return; }
  if (F.held && run.t < F.held.until){ if (run.t >= F.held.next){ F.held.next = run.t + .8; T.anim.atk = .5; run.events.push({type: 'barhit', id: T.id, x: F.held.m.x, y: F.held.m.y}); shake(run, 1.4, F.held.m.x, F.held.m.y); } return; }
  if (F.held){ const m = F.held.m; m.state = 'open'; F.held = null; burstDoor(run, F, m); run.events.push({type: 'wrecked', x: m.x, y: m.y}); A.log('It comes through what they put in its way as if it were straw.', 'bad'); }
  const near = H.filter(h => !h.downed).sort((a, b) => Math.hypot(a.x - T.x, a.y - T.y) - Math.hypot(b.x - T.x, b.y - T.y))[0];
  if (near && Math.hypot(near.x - T.x, near.y - T.y) < CHASE.reach && run.t > (F.cool || 0)){ F.swing = {t: run.t + CHASE.wind, x: near.x, y: near.y}; T.anim.atk = CHASE.wind; T.facing = (near.x - T.x) - (near.y - T.y) >= 0 ? 1 : -1; return; }
  // the ends of it
  const lead = Math.min(...H.map(h => at(F, d, h)));
  if (F.end === 'light' && mine <= CHASE.stop && lead < 4){ over(run, F, 'light', A); return; }
  step(run, F, T, last, dt, A, theirs); if (run.tick % 5 === 0) sweep(run, F, T); }
function over(run, F, how, A){ if (how === 'light') sweep(run, F, F.thing); F.over = how; F.overT = run.t; const T = F.thing; run.events.push({type: 'film', k: 'chase', ph: 'over', how, x: T.x, y: T.y}); A.told('over');
  A.log({light: 'It stops where the daylight begins. It stands there a long moment, looking at the light, and then it goes back down into the dark.', lintel: 'The last stones of the doorway come down on it, and go on coming down, and then there is only dust.', stuck: 'It comes at the doorway too fast and too wide, and the doorway keeps it. They can hear it pulling, all the way up.'}[how], 'gold'); }
/* turned from the light, and gone down again the way it came */
function back(run, F, T, dt){ if (!F.back){ F.back = true; T.path = findPath(run.d, T.x, T.y, F.src[0], F.src[1], {gateOpen: run.gateOpen}) || []; } let left = CHASE.pace*.62*dt; while (left > 1e-6 && T.path.length){ const [x, y] = T.path[0], l = Math.hypot(x - T.x, y - T.y), k = l <= left ? 1 : left/l; if (l > 1e-6) T.facing = (x - T.x) - (y - T.y) >= 0 ? 1 : -1; T.x += (x - T.x)*k; T.y += (y - T.y)*k; T.anim.walk += l*k; left -= l*k; if (k === 1) T.path.shift(); } }
function fling(run, F, h){ const d = run.d, W = d.W; let i = Math.floor(h.y)*W + Math.floor(h.x); for (let k = 0; k < 2 && F.D[i] > 1; k++){ const j = [i + 1, i - 1, i + W, i - W].filter(c => F.D[c] === F.D[i] - 1).sort((a, b) => a - b)[0]; if (j == null) break; i = j; } const x = (i % W) + .5, y = ((i/W) | 0) + .5, l = Math.hypot(x - h.x, y - h.y); if (l > .01 && l < 3 && ok(d, i)){ const k = Math.min(1, CHASE.fling/l), nx = h.x + (x - h.x)*k, ny = h.y + (y - h.y)*k; if (ok(d, Math.floor(ny)*W + Math.floor(nx))){ h.x = nx; h.y = ny; h.path = null; } } }
/* on its way: down the walk to the hindmost, through every doorway as if it were not there */
function step(run, F, T, last, dt, A, theirs){ const d = run.d, W = d.W; if (!T.path || run.tick % 10 === 0) T.path = findPath(d, T.x, T.y, last.x, last.y, {gateOpen: run.gateOpen}) || T.path || [];
  const mine = at(F, d, T), gap = mine - Math.max(...chaseOut(run).filter(h => !h.downed).map(h => at(F, d, h)).concat(-1e9)), far = gap < 1e6 ? Math.max(0, gap - CHASE.stride) : 0;
  let left = CHASE.pace*(F.slowT > run.t ? .4 : 1 + Math.min(CHASE.long, far*.12))*dt;      /* (left behind, it strides out: never long out of their sight, and at their heels no quicker than it is) */
  for (const m of F.mouths){ if (m.burst || mine < m.at - 1 || !m.cells.some(i => Math.hypot((i % W) + .5 - T.x, ((i/W) | 0) + .5 - T.y) < 1.2)) continue;
    if (m.fall && theirs < m.at - 1){ burstDoor(run, F, m); m.fell = run.t; T.x = m.x; T.y = m.y; T.alive = false; over(run, F, 'lintel', A); return; }
    if (m.fast && theirs < m.at - 1){ burstDoor(run, F, m); m.wedge = true; T.x = m.x; T.y = m.y; over(run, F, 'stuck', A); return; }
    if (m.state === 'shut'){ F.held = {m, until: run.t + m.hold, next: run.t}; return; }
    burstDoor(run, F, m); F.slowT = run.t + .7; }
  while (left > 1e-6 && T.path.length){ const [x, y] = T.path[0], l = Math.hypot(x - T.x, y - T.y); if (l > 1e-6) T.facing = (x - T.x) - (y - T.y) >= 0 ? 1 : -1; if (l <= left){ T.x = x; T.y = y; T.path.shift(); left -= l; T.anim.walk += l; } else { T.x += (x - T.x)/l*left; T.y += (y - T.y)/l*left; T.anim.walk += left; left = 0; } }
  const q = F.trail[F.trail.length - 1]; if (!q || Math.hypot(q[0] - T.x, q[1] - T.y) > CHASE.trail){ F.trail.push([Math.round(T.x*100)/100, Math.round(T.y*100)/100, F.trail.length % 2, run.t]); if (F.trail.length > 240) F.trail.shift(); if (F.trail.length % 2) shake(run, .8, T.x, T.y); } }
/* everything else that lives there, running the same way */
function flee(run, F, dt, heroes){ const T = F.thing; for (const f of run.foes){ const q = f.cowed; if (!q || !q.film || q.gone || run.t - q.t < .3) continue; f.px = f.x; f.py = f.y; let left = Math.max(1.9, ((f.k && f.k.speed) || 1.4)*1.5)*dt; f.anim.walk = (f.anim.walk || 0) + left;
    while (left > 1e-6 && q.path.length){ const [x, y] = q.path[0], l = Math.hypot(x - f.x, y - f.y); if (l > 1e-6) f.facing = (x - f.x) - (y - f.y) >= 0 ? 1 : -1; if (l <= left){ f.x = x; f.y = y; q.path.shift(); left -= l; } else { f.x += (x - f.x)/l*left; f.y += (y - f.y)/l*left; left = 0; } }
    if (!q.path.length || (run.t - q.t > 3 && Math.hypot(f.x - T.x, f.y - T.y) < 1.4)) q.gone = true; } }
/* who runs where: the quick ones ahead, those who stand in front of others last of all */
export const fleeOrder = h => isTank(h) ? 3.4 : isFront(h) ? 2.7 : isHealer(h) ? 2 : isScout(h) ? .6 : isRanged(h) ? 1 : 1.5;
export const fleeing = run => !!run.flm && run.flm.k === 'chase' && run.flm.ph === 'out';
export const fleeLead = (run, st) => st.slice().sort((a, b) => fleeOrder(a) - fleeOrder(b) || a.id - b.id)[0];
/* how they stand once they are there, each by what they are: one with a shield to it, one going back for the last of
   them, one looking behind, one doubled over, one down on a knee; and where, round the foot of the daylight */
const STANDS = {guard: [3.2, .1], haul: [1.9, -1.8], look: [1.3, 2.4], spent: [0, -2.9], knee: [-.9, .7]};
export function standOf(run){ const F = run.flm; if (F.stand) return F.stand; const out = F.stand = {}, left = Object.keys(STANDS), H = chaseOut(run).slice().sort((a, b) => fleeOrder(b) - fleeOrder(a) || a.id - b.id), d = run.d, S = d.start; let to = [F.thing.x - S[0], F.thing.y - S[1]], near = null, i0 = Math.floor(F.thing.y)*d.W + Math.floor(F.thing.x); for (let n = 0; n < 4000 && F.D[i0] > 3; n++){ const j = [i0 - 1, i0 + 1, i0 - d.W, i0 + d.W].find(j => F.D[j] >= 0 && F.D[j] < F.D[i0]); if (j == null) break; i0 = j; if (F.D[j] === 7) to = [(j % d.W) + .5 - S[0], ((j/d.W) | 0) + .5 - S[1]]; if (F.D[j] === 4) near = [(j % d.W) + .5, ((j/d.W) | 0) + .5]; }      /* (which way they came: down the way it follows) */ const l = Math.hypot(to[0], to[1]) || 1, u = [to[0]/l, to[1]/l];
  for (const h of H){ const like = isTank(h) ? 'guard' : isFront(h) ? 'haul' : isHealer(h) ? 'knee' : isScout(h) || isRanged(h) && !isCaster(h) ? 'look' : 'spent', k = left.includes(like) ? like : left[0]; if (!k){ out[h.id] = {k: ['spent', 'look', 'knee'][h.id % 3]}; continue; } left.splice(left.indexOf(k), 1); const [a, b] = STANDS[k], q = {k}; for (const s of [1, -1, .5]){ const x = S[0] + u[0]*a - u[1]*b*s, y = S[1] + u[1]*a + u[0]*b*s, i = Math.floor(y)*d.W + Math.floor(x); if (ok(d, i) && F.D[i] >= 0 && F.D[i] < 7 && !d.props.some(p => Math.hypot(p.x - x, p.y - y) < .8)){ q.x = x; q.y = y; break; } } if (k === 'guard' && q.x == null && near){ q.x = near[0]; q.y = near[1]; } out[h.id] = q; }
  return out; }
/* the leader is back at the way in: over once the rest are there too */
export function chaseDone(run, A){ const F = run.flm; standOf(run); const late = chaseOut(run).some(h => Math.hypot(h.x - run.d.start[0], h.y - run.d.start[1]) > 6); F.lateT = F.lateT || run.t; if (late && run.t - F.lateT < 12) return false;
  if (!F.over && run.t - F.lateT < CHASE.watch){ for (const h of chaseOut(run)){ h.still = 'looking back at what follows'; h.stillT = run.t; if (!h.path || !h.path.length) h.facing = (F.thing.x - h.x) - (F.thing.y - h.y) >= 0 ? 1 : -1; } return false; }      /* (at the foot of the daylight they turn round, and see it come) */
  if (F.over && run.t - F.overT < 6) return false; if (!F.over) over(run, F, 'light', A); A.log(F.hits ? 'They come out into the air grey with dust from head to foot, and nobody says anything until they have all been counted.' : 'They come out into the air grey with dust from head to foot, and somebody starts to laugh.', 'gold'); return true; }
/* the dungeon's card, once it is happening */
export function chaseLines(run){ const F = run.flm; if (F.ph === 'wait' || F.ph === 'still') return []; const T = F.thing, H = chaseOut(run), gap = H.length ? Math.min(...H.map(h => Math.hypot(h.x - T.x, h.y - T.y))) : 99;
  const say = F.ph === 'stir' ? 'The ground is still shaking' : F.ph === 'done' ? 'Out, all of them' : F.over ? {light: 'It will not come into the light', lintel: 'It is under the doorway', stuck: 'It is wedged fast behind them'}[F.over] : F.held ? 'Something is in its way, for now' : gap < 4 ? 'It is right behind them' : gap < 11 ? 'It is close behind them' : 'It is coming after them';
  const out = [{text: say, col: F.over || F.ph === 'done' ? 'dim' : 'red', tip: 'filmChase'}]; if (F.ph === 'out') out.push({text: 'The master is down: now to get out', col: 'gold', tip: 'filmChase'}); return out; }
