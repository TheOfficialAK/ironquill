/* What a fight broke, drawn (the user, 29 Dec: fights that wreck the room, "if 2 can be done realistically"). View only:
   which things break and for how long is sim/scars.js's; here is how each looks as it falls, as it lies, and how whoever
   holds the place puts it right in their own way (the models dx_stump and dx_shore, view/more/dun.js; the floor's marks
   'g_scar', each made by its own blow: view/blowmarks.js).
   Cheap by its making: nothing is worked out or painted again till something breaks. A mark on the floor is painted a slice a frame, once,
   into its own piece of ground (scarKey: only the chunks it lies in), a stump is one kept picture, painted a slice a
   frame; the thing it stood for is no longer drawn, so a broken room costs no more than a whole one. */
import { laid, scarRun } from '../sim/scars.js';
import { T } from '../sim/dungeon.js';
import { faced } from '../world/catalogue.js';
import { kickShake } from './stature.js';
import { WEIGHT } from './weight.js';
import { art, artReady, artSteps } from './propart.js';
import { marksOf, patchOf, dressArt, partCols, momentFx, hiss, waitOf } from './scarmarks.js';
import { makeMark, paintMarks, reachCells } from './blowmarks.js';

export const ROOMSCARS = {fall: .85, budget: 3};
/* who mends in which manner (view/more/dun.js dx_stump); the cold places in ice whoever lives there */
const MANNER = {undead: 0, barrow: 0, wraith: 0, bound: 0, donor: 0, hallowed: 0, watchstone: 0, gaunt: 0, cultist: 1, crone: 1, beast: 2, brood: 2, crag: 2, construct: 3, stoked: 3, clockwrought: 3, beetle: 2, fungal: 4, sylvan: 4, fey: 4, wicker: 4, rootbound: 4, blight: 4,
  drowned: 5, lurker: 5, finfolk: 5, demon: 6, storm: 6, troll: 7, giant: 7, gloom: 8, lightless: 8, rimeborn: 9, aurora: 9, shard: 9};
export const mannerOf = (run) => { const w = run.where || {}; if (/^(frost|rimeice)$/.test(w.set || '')) return 9; const m = MANNER[run.scars && run.scars.fam]; return m == null ? 1 : m; };
const matOf = q => q.type === 'pitprop' ? 3 : q.type === 'rootpillar' ? 4 : q.type !== 'column' ? 0 : q.v === 3 ? 2 : q.v & 1 ? 0 : 1;

/* a floor's scars as the view draws them: kept until another thing breaks */
const PLAN = new WeakMap(), FLOORS = new WeakMap(), OWN = new WeakMap();
const NONE = {n: -1, decals: [], list: []};
export function scarPlan(run){ const d = run && run.d; if (!d || !scarRun(run)) return NONE; const L = laid(run); let P = PLAN.get(d); if (P && P.n === L.n) return P;
  let F = FLOORS.get(d); if (!F) FLOORS.set(d, F = {decals: [], done: new WeakSet(), jobs: [], gen: 0, chunks: new Map()}); P = {n: L.n, list: L.list, mn: mannerOf(run), F, get decals(){ return F.decals; }}; PLAN.set(d, P); F.jobs = jobsOf(d, L.list, F.done); return P; }
/* marks that reach one another are painted together in the order they were made, so they meet as they would (view/blowmarks.js);
   a cluster is painted again only when something new falls in it */
function jobsOf(d, list, done){ const A = []; for (const s of list){ let Q = OWN.get(s); if (!Q) OWN.set(s, Q = marksOf(s).map(s => ({s, M: makeMark(s, s.age), cells: reachCells(d, s, T.FLOOR)}))); A.push(...Q.filter(q => q.cells.length)); }
  const J = []; for (const q of A){ const own = new Set(q.cells.map(([c, r]) => r*d.W + c)), hit = J.filter(j => q.cells.some(([c, r]) => j.at.has(r*d.W + c))), j = {Q: [], at: own}; for (const o of hit){ j.Q.push(...o.Q); for (const i of o.at) j.at.add(i); J.splice(J.indexOf(o), 1); } j.Q.push(q); J.push(j); }
  return J.filter(j => j.Q.some(q => !done.has(q))).map(j => { j.Q.sort((a, b) => A.indexOf(a) - A.indexOf(b)); return j; }); }
/* the nearest of them first, a few thousandths of a second a frame; the ground takes it up when it is whole (scarKey) */
function paintFloor(run, F, fx, t0){ if (!F.jobs.length) return; const d = run.d, h = run.heroes && run.heroes[0]; let j = F.jobs.find(j => j.it); if (!j){ const far = j => h ? Math.hypot(j.Q[0].M.x - h.x, j.Q[0].M.y - h.y) : 0; j = F.jobs.reduce((a, b) => far(b) < far(a) ? b : a); j.it = paintMarks(d, [...j.at].map(i => [i % d.W, Math.floor(i/d.W)]), j.Q.map(q => q.M)); }
  while (performance.now() - t0 < ROOMSCARS.budget){ const v = j.it.next(); if (!v.done) continue; F.jobs.splice(F.jobs.indexOf(j), 1); const P = patchOf(v.value); F.gen++; F.chunks.clear(); F.decals = F.decals.filter(q => !j.at.has(q.r*d.W + q.c)); if (P) for (const [c, r, s] of v.value.cells) F.decals.push({type: 'g_scar', c, r, P: P.cv, s, gen: F.gen});
    for (const q of j.Q) if (!F.done.has(q)){ F.done.add(q); if (fx && q.s.t != null && run.t - q.s.t < 3) hiss(q.M, j.Q.filter(o => o !== q && F.done.has(o)).map(o => o.M), fx); }
    return; } }
/* the marks on one piece of the ground, as a number: a chunk is painted again only when its own changes */
export function scarKey(run, c0, r0, CH){ const F = scarPlan(run).F; if (!F || !F.decals.length) return 0; const k = c0 + r0*4096; let v = F.chunks.get(k); if (v == null){ v = 0; for (const q of F.decals) if (q.gen > v && q.c >= c0 && q.c < c0 + CH && q.r >= r0 && q.r < r0 + CH) v = q.gen; F.chunks.set(k, v); } return v; }
/* the wall's cracks beside those it was built with (view/paving.js planFaults) */
const WALLS = new WeakMap();
/* a bite taken out of the top of the wall two blocks wide, cracked either side of it; built up again in fresh stone when mended */
export function scarFaults(run, base){ const P = scarPlan(run); let F = WALLS.get(P); if (F === undefined){ F = null; for (const s of P.list) if (s.k === 'wall'){ const i = s.y*run.d.W + s.x; if (!F) F = new Map(base || []); const r = s.f ? -run.d.W : 1, m = s.st > 1 ? 4 : 0; F.set(i, 3 + 2*s.f + m); F.set(i + r, 4 + 2*s.f + m); if (!m) for (const j of [i - r, i + 2*r]) if (!F.get(j)) F.set(j, 1 + s.f); } if (P !== NONE) WALLS.set(P, F); } return F || base; }

const PAINTING = new Map();
/* the picture for a scar at a stage, painted a slice a frame; null until it is done (what stood there stays up meanwhile) */
function pic(type, v, cond, t0){ if (artReady(type, v, cond)) return art(type, v, cond); const k = type + ':' + v + ':' + (cond || ''); let it = PAINTING.get(k); if (!it) PAINTING.set(k, it = artSteps(type, v, cond));
  while (performance.now() - t0 < ROOMSCARS.budget) if (it.next().done){ PAINTING.delete(k); break; } return artReady(type, v, cond) ? art(type, v, cond) : null; }
/* and gone over by the skill that broke it, while it lies as it fell (view/scarmarks.js) */
const picOf = (s, ...o) => { const A = pic(...o); return A && s.m > 1 && !s.st ? dressArt(A, s.m, s.how) : A; };
const FORM = {f_table: 0, f_stool: 0, f_desk: 0, f_lectern: 0, f_bookcase_l: 2, f_bookcase_r: 2, f_cage: 4, f_rack_rust: 4};      /* (what is drawn flat, and which wreck it makes: dx_smashed, view/more/dun.js) */
/* still on its way down (the drums are painted meanwhile, and lie there once it is) */
const falling = (run, fx, s) => s.t != null && (!FELL.has(s) && run.t - s.t < 2 || !!fx && fx.some(f => f.k === 'topple' && f.sx === s.x && f.sy === s.y && f.t < f.life*.9));
const FELL = new WeakSet(), cellOf = q => q.from ? [Math.floor(q.from.x), Math.floor(q.from.y)] : [q.x, q.y];
/* whether what hung on this wall came down with the stone */
export const scarBare = (run, c, r) => scarPlan(run).list.some(s => s.k === 'wall' && (s.f ? c === s.x && (r === s.y || r === s.y - 1) : r === s.y && (c === s.x || c === s.x + 1)));
/* the floor's standing pieces (B, main.js) with the broken ones as they now are, and what leans on a cracked wall. A column
   coming down is seen to fall (fx 'topple'): the shaft tips the way the blow drove it, the stump standing under it */
export function scarBuildings(run, B, fx){ const P = scarPlan(run); if (!P.list.length) return B; const d = run.d, t0 = performance.now(); paintFloor(run, P.F, fx, t0); const vis = run.explored, put = [], add = [], D3 = d._d3 || [];
  for (const s of P.list){ if (s.t != null && run.t - s.t < waitOf(s)) continue;      /* (a cast lands a moment after it is loosed) */ if (s.k === 'great' || s.k === 'crack' || s.st > 1 && s.k !== 'col' && s.k !== 'wall') continue;      /* (furniture made new since; only the floor remembers) */
    if (s.k === 'wall'){ for (let k = 0; k < (s.st ? 1 : 2); k++){ const x = s.x + (s.f ? 1 : k), y = s.y + (s.f ? -k : 1); if (vis && !vis[y*d.W + x]) continue; const A = picOf(s, 'dx_shore', faced(5*(s.st > 1 ? 2 + P.mn : s.st) + (s.st ? 0 : k), s.f ? 1 : 0), null, t0); if (A) add.push({x, y, B: A, a: 1, birds: 0}); } continue; }
    if (s.k === 'col' && !s.st && s.n > 1 && !falling(run, fx, s)) for (let k = 1; k <= s.n; k++){ const x = s.x + s.dx*k, y = s.y + s.dy*k; if (vis && !vis[y*d.W + x]) continue; const q = D3.find(q => { const c = cellOf(q); return c[0] === s.x && c[1] === s.y; }), A = q && picOf(s, 'dx_drum', faced(matOf(q) + 5*(k === s.n ? 2 : k - 1), s.dx > 0 ? 0 : s.dy < 0 ? 1 : s.dx < 0 ? 2 : 3), null, t0); if (A) add.push({x, y, B: A, a: 1, birds: 0}); }
    if (vis && !vis[s.y*d.W + s.x]) continue; const q = D3.find(q => { const c = cellOf(q); return c[0] === s.x && c[1] === s.y; });
    if (!q && s.k !== 'col'){ const p = d.props.find(p => Math.floor(p.x) === s.x && Math.floor(p.y) === s.y && FORM[p.type] != null), A = p && picOf(s, 'dx_smashed', faced(FORM[p.type] + (s.v & 1), s.v >> 1 & 3), s.k === 'burn' ? 'burned' : null, t0); if (A){ p.r3 = true; add.push({x: s.x, y: s.y, B: A, a: 1, birds: 0}); } continue; }      /* (one drawn flat till now: its wreck stands in for it) */
    if (!q) continue;
    const A = s.k === 'col' ? picOf(s, 'dx_stump', faced(matOf(q) + 5*(s.st > 1 ? 2 + P.mn : s.st), s.v & 3), null, t0) : picOf(s, q.type, q.v, s.k === 'burn' ? 'burned' : 'ruined', t0); if (A) put.push([q, A, s]); }
  if (B) for (const [q, A, s] of put){ const b = B.find(b => b.x === q.x && b.y === q.y); if (!b) continue; if (s.t != null && !FELL.has(s)){ FELL.add(s); if (s.k === 'col' && fx && run.t - s.t < 2) fx.push({k: 'topple', sx: s.x, sy: s.y, x: s.x + .5, y: s.y + .5, ang: Math.atan2(2*(s.dx - s.dy), -(s.dx + s.dy)), B: b.B, bx: b.x, by: b.y, t: 0, life: ROOMSCARS.fall}); } b.B = A; if (s.t != null && s.k === 'col' && falling(run, fx, s)) b.a = 0; }      /* (the heap lies there once the shaft is down) */
  return add.length ? (B || []).concat(add) : B; }
/* a shaft on its way down: its own picture turned about its foot, faster as it goes, gone as the dust takes it */
export function drawTopple(g, f, S, now){ const u = Math.min(1, f.t/f.life), [tx, ty] = S(f.bx, f.by), [px, py] = S(f.x, f.y), c = f.B.cv, g0 = g.getTransform(); g.save(); g.globalAlpha = u > .9 ? 0 : 1; g.translate(Math.round(px), Math.round(py) - 14); g.rotate(f.ang*Math.min(1, u/.9)**2); const cut = Math.round(py - 14 - ty - f.B.oy);
  if (u > .9 && !f.shook){ f.shook = 1; kickShake(now, WEIGHT.shake.px, WEIGHT.shake.life); }      /* (it lands) */
  if (u < .9){ g.save(); g.setTransform(g0); g.drawImage(c, 0, cut, c.width, c.height - cut, Math.round(tx + f.B.ox), Math.round(ty + f.B.oy) + cut, c.width, c.height - cut); g.restore(); }      /* (its foot stays) */
  if (cut > 0) g.drawImage(c, 0, 0, c.width, cut, Math.round(tx + f.B.ox - px), -cut, c.width, cut); g.restore(); }
/* what is thrown up as a thing breaks: stone or splinters in the air, lumps that bounce and come to rest, and the dust, which
   rolls out low along where it fell, hangs, and comes down again */
export function scarFx(e, fx){ if (e.k === 'blaze'){ if (e.m === 3) momentFx(e, fx, 0, true); return false; } const tree = e.k === 'fell'; if (tree) e = {...e, k: 'fell', n: Math.max(2, e.n || 0) + .5}; const col = e.k === 'col', big = col || e.k === 'great', own = waitOf(e), wait = (col ? ROOMSCARS.fall*.9 : 0) + own, n = big ? 26 : e.k === 'burn' ? 0 : 14, R = Math.random, parts = [], puffs = [], lumps = []; for (let i = 0; i < n; i++) parts.push([(R() - .5)*(big ? 4.2 : 2.6), -1 - R()*(big ? 2.4 : 1.6), R()]);
  for (let i = 0; i < (big ? 18 : 9); i++) puffs.push([col ? R()*(e.n || 1.7) : 0, (R() - .5)*(big ? 26 : 12), (R() - .5)*(big ? 12 : 6), R()*.18, R()]); if (n && e.k !== 'smash') for (let i = 0; i < (big ? 9 : 4); i++) lumps.push([col ? R()*(e.n || 1.5) : 0, (R() - .5)*(big ? 34 : 20), (R() - .4)*(big ? 14 : 8), 9 + R()*12, R()]);
  if (n) fx.push({k: 'smash', x: e.x + (col ? e.dx*(e.n || 1.1)*.6 : 0), y: e.y + (col ? e.dy*(e.n || 1.1)*.6 : 0), t: -wait, life: .8, parts, kind: e.k === 'smash' ? 'crate' : 'stone', cols: partCols(e.m, e.k === 'smash' ? '#9c6a3e' : '#7e787e')}); momentFx(e, fx, own, big); fx.push({k: 'settle', x: e.x, y: e.y, dx: e.dx, dy: e.dy, t: -wait, life: big ? 2.6 : 1.4, puffs, lumps}); return e.k === 'great'; }
export function drawSettle(g, f, S){ const u = f.t/f.life; if (u < 0) return;
  for (const [a, vx, vy, up, c] of f.lumps){ const [x, y] = S(f.x + f.dx*a, f.y + f.dy*a), t = f.t/.5, h = t < 1 ? Math.sin(t*Math.PI)*up : t < 1.6 ? Math.sin((t - 1)/.6*Math.PI)*up*.25 : 0, w = c < .4 ? 3 : 2, k = Math.min(1, t/1.6), px = Math.round(x + vx*k), py = Math.round(y - 3 + vy*k); g.globalAlpha = Math.min(1, (1 - u)*4); g.fillStyle = 'rgba(20,16,22,.35)'; g.fillRect(px, py + 1, w, 1); g.fillStyle = '#6c665e'; g.fillRect(px, py - Math.round(h) - 1, w, 2); g.fillStyle = '#b0a896'; g.fillRect(px, py - Math.round(h) - 1, w - 1, 1); }
  for (const [a, vx, vy, lag, c] of f.puffs){ const q = Math.max(0, Math.min(1, (u - lag)/(1 - lag))); if (!q) continue; const [x, y] = S(f.x + f.dx*a, f.y + f.dy*a), o = 1 - (1 - q)**3, r = 2.5 + o*(5 + c*5); g.globalAlpha = Math.min(1, q*9)*(1 - q)*(.3 + c*.2); g.fillStyle = c < .5 ? '#8f8778' : '#b3aa98'; g.beginPath(); g.ellipse(Math.round(x + vx*o), Math.round(y - 4 + vy*o*.7 - Math.sin(q*Math.PI)*5), r, r*.55, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1; }
