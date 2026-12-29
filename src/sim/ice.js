// Frost on water (the room takes part, sim/elements.js): a frost skill or a frost spirit's marked ground that lands on
// water freezes that stretch to ice. It bears anyone, no wading on it and no lightning running through it, but feet slide:
// whoever runs on it is slow to start and slow to stop. Whoever stood in the water as it froze is held by the shins a
// moment. It thaws by itself. Deep water freezes only where the ground round it is all one without it, so the ice is a
// short cut and never the only way, and it holds while anybody is out on it: nobody is ever left without a way back.
// A heavy blow breaks it: whoever stands there goes into the water under it, waist deep, and is some seconds getting out,
// longer in mail, sooner with a friend's hand. Nobody drowns. The ice of a frozen field lies on the ground and only cracks.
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
export const CRACK = {
  secs: 1.9, mail: 5, most: 1.6,      // seconds in the water, more by the armour worn (its share turned aside), at most this much more
  hand: 1.9, reach: 1.9,              // a friend on their feet this near gives a hand, and it goes so much quicker
  big: .4, cold: .3,                  // a master or a great beast, and one born of the cold: this much of it
  out: .55};                          // the last of it, clambering out
/* the heavy blows: how wide each breaks the ice, round the one who strikes or at the one struck */
export const CRACK_SK = {b_cleave: [1.15, 'at'], b_quake: [1.9, 'me'], k_quake: [2.1, 'at'], p_hammer: [1.5, 'at']};
/* marked ground that is a great weight coming down */
export const heavyZone = z => !z.el && /slam|stomp|stamp|quake|smash|tusk|rockfall|charge|pillar/.test((z.kind || '') + ' ' + (z.fx || ''));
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

const hash = (a, b) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 11, 668265263); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const everyone = run => run.heroes.concat(run.foes, run.npcs || [], run.qnpc ? [run.qnpc] : [], run.strangers || []);
/* how ragged a hole is all round (its edge, 1 the whole of its width): the sim and the eye read the same one */
export const jag = (n, a) => .8 + .2*Math.sin(a*3 + n*1.7) + .12*Math.sin(a*7 + n*2.9);
/* a heavy blow comes down at (x, y): the ice within r breaks. Gives who went in, or null where there is none */
export function crack(run, by, x, y, r){ const E = run.elm, d = run.d, W = d.W, ice = E.ice, at = Math.floor(y)*W + Math.floor(x);
  if (!ice || !ice.size || E.iceD && E.iceD !== d){ if (E.frozen && d.fk && !d.fk[at] && d.tiles[at] === T.FLOOR){ run.events.push({type: 'crack', x, y, r, solid: true, seed: run.tick}); return []; } return null; }
  const n = run.tick % 97, gone = new Set(), hit = new Set();
  for (let b = Math.floor(y - r*1.2); b <= y + r*1.2; b++) for (let a = Math.floor(x - r*1.2); a <= x + r*1.2; a++){ const i = b*W + a, S = ice.get(i), dx = a + .5 - x, dy = b + .5 - y; if (S && (i === at || Math.hypot(dx, dy) < r*jag(n, Math.atan2(dy, dx)))){ gone.add(i); hit.add(S); } }
  if (!gone.size) return null; const part = i => { ice.delete(i); d.ice[i] = 0; };
  for (const i of gone) part(i); for (const S of hit){ for (const i of gone) S.cells.delete(i); (S.holes || (S.holes = [])).push({x, y, r, n, t: run.t}); }
  // a floe left on its own out over deep water, with no way to the bank, breaks up with it
  const L = lands(run), seen = new Set(), Q = [...ice.keys()].filter(i => d.tiles[i] !== T.WATER || L[i - 1] || L[i + 1] || L[i - W] || L[i + W]); for (const i of Q) seen.add(i);
  while (Q.length){ const i = Q.pop(); for (const j of [i - 1, i + 1, i - W, i + W]) if (ice.has(j) && !seen.has(j)){ seen.add(j); Q.push(j); } }
  for (const [i, S] of [...ice]) if (!seen.has(i)){ part(i); S.cells.delete(i); gone.add(i); (S.holes || (S.holes = [])).push({x: i % W + .5, y: Math.floor(i/W) + .5, r: .95, n, t: run.t}); }
  run.pathMemo = null; const got = [];
  for (const e of everyone(run)){ if (!(e.alive || e.team === 0) || e.kind === 'cage' || e.leap || e.dip || !gone.has(Math.floor(e.y)*W + Math.floor(e.x))) continue;
    const mail = Math.min(CRACK.most, CRACK.mail*(E.A.mail(e) || 0)), k = coldBorn(e) ? CRACK.cold : heavy(e) ? CRACK.big : 1, dur = (CRACK.secs + mail)*k, to = wayOut(run, e);
    e.dip = {t0: run.t, dur, left: dur, x: e.x, y: e.y, to, hand: null}; e.path = e.gx = e.act = null; e.iceT = 0; if (e.rush) e.rush = null; (E.dips || (E.dips = [])).push(e); got.push(e); }
  run.events.push({type: 'crack', x, y, r, seed: run.tick, by: by ? by.id : 0, who: got.map(e => e.id)}); for (const e of got) run.events.push({type: 'fallin', id: e.id, x: e.x, y: e.y});
  return got; }
/* where someone in the water gets out: the nearest ice or ground that will bear them */
function wayOut(run, e){ const d = run.d, X = Math.floor(e.x), Y = Math.floor(e.y); let best = null, bd = 99;
  for (let R = 1; R < 9 && !best; R++) for (let b = Y - R; b <= Y + R; b++) for (let a = X - R; a <= X + R; a++){ if (!passable(d, a, b, run.gateOpen) || run.elm.A.solid(run, a + .5, b + .5)) continue; const i = b*d.W + a; if (d.tiles[i] !== T.WATER && !(d.ice && d.ice[i]) && R < 2) continue; const D = Math.hypot(a + .5 - e.x, b + .5 - e.y); if (D < bd){ bd = D; best = [a + .5, b + .5]; } }
  return best; }
/* every tick: those in the water, floundering, given a hand, and out */
function dipTick(run){ const E = run.elm;
  for (const e of E.dips){ const D = e.dip; if (!D) continue; if (E.iceD && E.iceD !== run.d || !e.alive && e.team !== 0){ e.dip = null; continue; }
    const q = e.downed ? null : everyone(run).find(o => o !== e && o.alive && !o.downed && !o.dip && !o.caged && o.team === e.team && o.kind !== 'cage' && Math.hypot(o.x - e.x, o.y - e.y) < CRACK.reach); D.hand = q ? q.id : null;
    D.left -= .05*(q || e.downed ? CRACK.hand : 1); e.still = 'in the water, climbing out'; e.stillT = run.t;
    const k = Math.max(0, Math.min(1, 1 - D.left/(D.dur*CRACK.out))); if (D.to && k > 0){ e.x = D.x + (D.to[0] - D.x)*k; e.y = D.y + (D.to[1] - D.y)*k; }
    if (D.left > 0) continue; e.dip = null; e.wetT = run.t + E.soak; if (e.team === 0) e.chill = Math.max(e.chill || 0, ICE.slow); else { e.hookT = Math.max(e.hookT || 0, run.t + ICE.slow); e.chillT = Math.max(e.chillT || 0, run.t + ICE.slow); }
    run.events.push({type: 'climbout', id: e.id, x: e.x, y: e.y}); }
  E.dips = E.dips.filter(e => e.dip); }

/* every tick: sliding feet, and the thaw */
export function iceTick(run, bodies){ const E = run.elm, ice = E.ice; if (E.dips && E.dips.length) dipTick(run); if (!ice || !ice.size) return; const d = run.d, W = d.W;
  if (E.iceD !== d){ if (E.iceD){ ice.clear(); E.sheets = []; E.iceD = d; return; } E.iceD = d; }      /* (a new floor: the ice stays behind) */
  for (const e of bodies){ const on = ice.has(Math.floor(e.y)*W + Math.floor(e.x)); if (!on || coldBorn(e) || heavy(e) || e.downed || e.caged || e.leap || e.act || e.dip || e.iceT > run.t){ e.gx = null; continue; }
    if (e.gx == null){ e.gx = e.x; e.gy = e.y; e.vx = e.x - e.px || 0; e.vy = e.y - e.py || 0; continue; }
    const mx = e.x - e.gx, my = e.y - e.gy; if (Math.hypot(mx, my) > .55){ e.gx = null; continue; }      /* (a leap, a blink, a throw: not a step) */
    e.vx = e.vx*ICE.glide + mx*(1 - ICE.glide); e.vy = e.vy*ICE.glide + my*(1 - ICE.glide); if (Math.hypot(e.vx, e.vy) < .004) e.vx = e.vy = 0;
    const nx = e.gx + e.vx, ny = e.gy + e.vy; if (passable(d, Math.floor(nx), Math.floor(ny), run.gateOpen)){ e.x = nx; e.y = ny; } else e.vx = e.vy = 0;
    e.gx = e.x; e.gy = e.y; }
  if (run.tick % 5) return;
  for (const S of E.sheets){ if (run.t < S.until || !S.cells.size) continue;
    // somebody out over deep water: it holds under them until they are off it
    if (everyone(run).some(e => { const i = Math.floor(e.y)*W + Math.floor(e.x); return (e.alive || e.team === 0) && S.cells.has(i) && d.tiles[i] === T.WATER; })){ S.until = run.t + ICE.more; continue; }
    for (const i of S.cells){ ice.delete(i); d.ice[i] = 0; } S.cells.clear(); run.pathMemo = null; run.events.push({type: 'thaw', id: S.id, x: S.x, y: S.y}); }
  E.sheets = E.sheets.filter(S => S.cells.size); }
