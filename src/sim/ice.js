// Frost on water (the room takes part, sim/elements.js): a frost skill or a frost spirit's marked ground that lands on
// water freezes that stretch to ice. It bears anyone, no wading on it and no lightning running through it, but feet slide:
// whoever runs on it is slow to start and slow to stop. Whoever stood in the water as it froze is held by the shins a
// moment. It thaws by itself. Deep water freezes only where the ground round it is all one without it, so the ice is a
// short cut and never the only way, and it holds while anybody is out on it: nobody is ever left without a way back.
import { T } from './dungeon.js';
import { passable } from './path.js';

export const ICE = {
  secs: 13, more: .75,      // seconds it lasts, and how long it waits for somebody still out on it
  held: 1.5, big: .4,       // held by the shins as it freezes; a master or a great beast, this much of it
  slow: 2.5,                // and slowed a while after
  glide: .84,               // how much of the last step carries on into the next
  most: 6};                 // stretches at once: past them the oldest goes first
/* the frost skills: how far each freezes, and whether round the caster, at the target, or along a line to it */
export const FROST_SK = {m_nova: [2.8, 'me'], g_whiteout: [3.1, 'me'], s_winter: [3.8, 'me'], k_rimewall: [1.9, 'me'], m_tomb: [2.4, 'at'], w_gauntbind: [2.3, 'at'], x_prison: [2.3, 'at'], cr_heartfrost: [2.9, 'at'], r_snowblind: [3.1, 'at'], s_lance: [1.2, 'line', 5]};
/* born of the cold: they never slip and are never held */
const coldBorn = e => !!(e.k && e.k.el === 'frost');
const heavy = e => !!(e.kit || e.boss || e.great || e.beast);

export const onIce = (run, e) => !!(run.elm && run.elm.ice && run.elm.ice.has(Math.floor(e.y)*run.d.W + Math.floor(e.x)));
export const heldInIce = (run, e) => e.iceT > run.t;
/* the ground a spot belongs to, with no ice counted: a number for each piece of ground that can be walked all over */
function lands(run){ const E = run.elm, d = run.d, v = (run.pathVer || 0)*2 + (run.gateOpen ? 1 : 0); if (E.land && E.land.d === d && E.land.v === v) return E.land.L;
  const W = d.W, N = W*d.H, L = new Int32Array(N), ice = d.ice; d.ice = null; let n = 0;
  for (let i = 0; i < N; i++){ if (L[i] || !passable(d, i % W, (i/W) | 0, run.gateOpen)) continue; n++; L[i] = n; const Q = [i]; while (Q.length){ const k = Q.pop(), x = k % W, y = (k/W) | 0; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]){ const j = b*W + a; if (passable(d, a, b, run.gateOpen) && !L[j]){ L[j] = n; Q.push(j); } } } }
  d.ice = ice; E.land = {d, v, L}; return L; }
/* whether deep water may freeze: every piece of ground the frozen stretch would touch is already joined by land */
function onlyShortcut(run, deep){ const L = lands(run), W = run.d.W, S = new Set(); for (const i of deep) for (const j of [i - 1, i + 1, i - W, i + W]) if (L[j]) S.add(L[j]); return S.size < 2; }

/* freeze the water within r of (x, y), or along a line of half width r to (x1, y1); wet(x, y) says what is water to stand in */
export function freeze(run, by, x, y, r, x1, y1, wet){
  const d = run.d, W = d.W, E = run.elm, line = x1 != null, L = line ? Math.hypot(x1 - x, y1 - y) || 1 : 0, ux = line ? (x1 - x)/L : 0, uy = line ? (y1 - y)/L : 0, cells = [], deep = [];
  const near = (a, b) => { if (!line) return Math.hypot(a - x, b - y) < r; const al = (a - x)*ux + (b - y)*uy; return al > -.3 && al < L + .4 && Math.abs((a - x)*uy - (b - y)*ux) < r; };
  const X0 = Math.floor(Math.min(x, line ? x1 : x) - r), X1 = Math.floor(Math.max(x, line ? x1 : x) + r), Y0 = Math.floor(Math.min(y, line ? y1 : y) - r), Y1 = Math.floor(Math.max(y, line ? y1 : y) + r);
  for (let b = Math.max(0, Y0); b <= Math.min(d.H - 1, Y1); b++) for (let a = Math.max(0, X0); a <= Math.min(W - 1, X1); a++){ const i = b*W + a; if (!near(a + .5, b + .5) || d.block && d.block[i]) continue;
    if (d.tiles[i] === T.WATER){ if (E.A.los(run, {x, y}, {x: a + .5, y: b + .5})) deep.push(i); }
    else if (d.tiles[i] !== T.VOID && wet(a + .5, b + .5) && E.A.los(run, {x, y}, {x: a + .5, y: b + .5})) cells.push(i); }
  if (deep.length && !(run.scene && run.scene.boat) && !d.deck && onlyShortcut(run, deep)) cells.push(...deep);
  if (cells.length < 2) return null;
  const ice = E.ice || (E.ice = new Map()), was = new Set(cells.filter(i => ice.has(i))), S = {id: (E.iceN = (E.iceN || 0) + 1), x, y, r, x1, y1, t0: run.t, until: run.t + ICE.secs, cells: new Set(cells)};
  if (!d.ice) d.ice = new Uint8Array(W*d.H);
  for (const i of cells){ const o = ice.get(i); if (o) o.cells.delete(i); ice.set(i, S); d.ice[i] = 1; }
  (E.sheets || (E.sheets = [])).push(S); E.sheets = E.sheets.filter(q => q.cells.size); if (E.sheets.length > ICE.most) E.sheets[0].until = Math.min(E.sheets[0].until, run.t + 1); run.pathMemo = null;
  const got = []; for (const e of run.heroes.concat(run.foes)){ if (!e.alive || e.kind === 'cage' || e.downed || e.caged || e.leap || coldBorn(e) || e === by) continue; const i = Math.floor(e.y)*W + Math.floor(e.x); if (!S.cells.has(i) || was.has(i)) continue;
    const k = heavy(e) ? ICE.big : 1; e.iceT = run.t + ICE.held*k; if (e.team === 0) e.chill = Math.max(e.chill || 0, ICE.slow); else if (k === 1){ e.hookT = Math.max(e.hookT || 0, e.iceT + ICE.slow); e.chillT = Math.max(e.chillT || 0, e.iceT + ICE.slow); } got.push(e); }
  run.events.push({type: 'freeze', id: S.id, by: by ? by.id : 0, x, y, held: got.map(e => e.id)});
  return got; }

/* every tick: sliding feet, and the thaw */
export function iceTick(run, bodies){ const E = run.elm, ice = E.ice; if (!ice || !ice.size) return; const d = run.d, W = d.W;
  if (E.iceD !== d){ if (E.iceD){ ice.clear(); E.sheets = []; E.iceD = d; return; } E.iceD = d; }      /* (a new floor: the ice stays behind) */
  for (const e of bodies){ const on = ice.has(Math.floor(e.y)*W + Math.floor(e.x)); if (!on || coldBorn(e) || heavy(e) || e.downed || e.caged || e.leap || e.act || e.iceT > run.t){ e.gx = null; continue; }
    if (e.gx == null){ e.gx = e.x; e.gy = e.y; e.vx = e.x - e.px || 0; e.vy = e.y - e.py || 0; continue; }
    const mx = e.x - e.gx, my = e.y - e.gy; if (Math.hypot(mx, my) > .55){ e.gx = null; continue; }      /* (a leap, a blink, a throw: not a step) */
    e.vx = e.vx*ICE.glide + mx*(1 - ICE.glide); e.vy = e.vy*ICE.glide + my*(1 - ICE.glide); if (Math.hypot(e.vx, e.vy) < .004) e.vx = e.vy = 0;
    const nx = e.gx + e.vx, ny = e.gy + e.vy; if (passable(d, Math.floor(nx), Math.floor(ny), run.gateOpen)){ e.x = nx; e.y = ny; } else e.vx = e.vy = 0;
    e.gx = e.x; e.gy = e.y; }
  if (run.tick % 5) return;
  for (const S of E.sheets){ if (run.t < S.until || !S.cells.size) continue;
    // somebody out over deep water: it holds under them until they are off it
    if (run.heroes.concat(run.foes, run.npcs || [], run.qnpc ? [run.qnpc] : [], run.strangers || []).some(e => { const i = Math.floor(e.y)*W + Math.floor(e.x); return (e.alive || e.team === 0) && S.cells.has(i) && d.tiles[i] === T.WATER; })){ S.until = run.t + ICE.more; continue; }
    for (const i of S.cells){ ice.delete(i); d.ice[i] = 0; } S.cells.clear(); run.pathMemo = null; run.events.push({type: 'thaw', id: S.id, x: S.x, y: S.y}); }
  E.sheets = E.sheets.filter(S => S.cells.size); }
