/* Trophies modelled in the room's own angle (iq-m5-337b; the user, looking at the trophy hall: "i like this, but is it funny
   that its isometric but its 2D trophy?"). The heads were already solids (view/trophyart.js LOOKS: ellipsoids and chains of
   spheres), but they were ray-cast face-on, so a board on the far wall sat square to the screen and a skull on a stand
   stood as a flat cut-out. Here the same solids are handed to the props' own ray-caster (view/propart.js paintModel) in the
   game's own camera, in the props' materials and the one sun, outlined and shaded as every other piece of furniture is:
     on a wall   the shield board, the roundel, the plaque and the great escutcheon are thin slabs lying on the wall's own
                 plane (front +y for the far wall and the gallery's front, turned a quarter for the west wall), the head
                 standing out of it in relief, and the whole throws a soft shadow down the wall (never on the floor);
     standing    the glass case, the tiered stand, the shard case, the well's plinth, the great hall's rack and the chest
                 are whole models with their trophies inside or on them, turned to face the aisle (the west line, +x) or the
                 door (the east line, the gallery, the square: +y), never their backs to the eye; the glass laid over the
                 case as a faint pane, so what is inside is seen through it.
   Each is painted once per set of looks and facing and kept within a pixel budget; a frame paints a few milliseconds at
   most, the old face-on art standing in for anything not painted yet. View only: nothing here reaches the sim. */
import { paintModel, box, ell, rod, polyOf, sph, turnModel, PROP_K as K, trophyGlow } from './propart.js';
import { trophyParts } from './trophyart.js';
import { HEADS } from './beastheads.js';      /* the great beasts' and giants' heads cut from the user's own sheets (tools/art/heads354.py) */
import { PixelLru } from '../gfx/lru.js';

const proj = (x, y, z) => [(x - y)*16, (x + y)*8 - (z || 0)];
/* ---------------------------------------------------------------- a head as the props' solids */
/* the look's solids at scale s (trophy units: x right, y down, z out of its face), front +y, its middle at (ax, ay, az)
   (tiles, tiles, px). Returns the lowest z it reaches */
export function headSolids(look, s, ax, ay, az, out, dk){ let lo = 1e9; const sz = s*(dk || 1);      /* (dk: its depth out of its face, less than its width for a head mounted in relief on a wall) */
  for (const p of trophyParts(look)){ const m = p.glow ? trophyGlow(p.glow) : 'tr_' + (p.m || 'fur'), o = p.glow ? {noLine: true, noShadow: true} : null;
    if (p.t === 'e'){ const [x, y, z] = p.c, [rx, ry, rz] = p.r; out.push(ell(ax + x*s/K, ay + z*sz/K, az - y*s, rx*s/K, rz*sz/K, ry*s, m, o)); lo = Math.min(lo, az - (y + ry)*s); continue; }
    const P = p.pts.map(([x, y, z, r]) => [ax + x*s/K, ay + z*sz/K, az - y*s, r*s]);
    P.forEach((q, i) => { out.push(sph(q[0], q[1], q[2], Math.max(.3, q[3]), m, o)); lo = Math.min(lo, q[2] - q[3]); if (i) out.push(rod(P[i - 1].slice(0, 3), q.slice(0, 3), Math.max(.3, (P[i - 1][3] + q[3])/2), m, o)); }); }
  return lo; }
/* the lowest point of a look at scale s (to seat it on a step or a tray) */
function lowOf(look, s){ const T = []; return headSolids(look, s, 0, 0, 0, T); }
/* ---------------------------------------------------------------- the wall pieces (built front +y, back on y = 0) */
/* a heater shield lying on the wall: half-width hw, its straight sides down to hs above its point, H tall, its point at
   (xc, zb), from y0 to y1 out of the wall (tiles; px for widths and heights) */
function heater(xc, zb, hw, hs, H, y0, y1, m, o){ const X = xc*K, n = (a, b, c, d) => { const l = Math.hypot(a, b, c); return [a/l, b/l, c/l, d/l]; };
  return polyOf([[1, 0, 0, X + hw], [-1, 0, 0, -(X - hw)], [0, 0, 1, zb + H], [0, 1, 0, y1*K], [0, -1, 0, -y0*K], n(hs, 0, -hw, hs*X - hw*zb), n(-hs, 0, -hw, -hs*X - hw*zb)],
    [xc - hw/K, y0, zb, xc + hw/K, y1, zb + H], m, o); }
const D = 1.4/19.6;      // a board's depth off the wall (tiles; 19.6 view/propart.js K)
/* the pieces by size: the board's shape, where the head sits, the head's scale */
const WALL = {
  board: {hw: 6.5, hs: 8, H: 15, head: 9, s: 1, plate: [4, 1.6, 2.4]},
  roundel: {rx: 5.5, rz: 6, head: 6, s: .74, plate: [2.4, 1, 1.4]},
  plaque: {hw: 3.8, hs: 5, H: 10, head: 6.5, s: .5, plate: [3.6, 1, -1.6]},
  great: {hw: 13, hs: 15, H: 30, head: 19, s: 2, plate: [7, 3, 6]}};
const RIM = {lesser: ['tr_wood', 'tr_iron', null, false], giant: ['tr_wood', 'tr_iron', null, false], elder: ['tr_walnut', 'tr_gold', null, true], great: ['tr_bogoak', 'tr_gold', 'tr_ruby', true]};
/* a wall piece's solids, its point at z 0 (the scale rules read its height), the head's middle at [x, y, z] */
export function wallSolids(kind, look, o){ o = o || {}; const m = o.big || 1, W0 = WALL[kind], S = [], taken = !!o.taken, wood = taken ? 'tr_bare' : 'tr_wood';
  const W = m === 1 ? W0 : Object.fromEntries(Object.entries(W0).map(([k, v]) => [k, Array.isArray(v) ? v.map(q => q*m) : v*m]));      /* (a great beast's or giant's mount made bigger, o.big: every measure of the piece and its head by m, the user, 2 Dec) */
  if (kind === 'roundel'){ S.push(ell(.5, D/2, W.rz, W.rx/K, D/2, W.rz, wood), ell(.5, D*.9, W.rz, (W.rx - 1.2*m)/K, D*.5, W.rz - 1.2*m, wood)); }
  else if (kind === 'great'){ const [wd, rm, stud, laurel] = RIM[o.tier] || RIM.lesser;
    S.push(heater(.5, 0, W.hw, W.hs, W.H, 0, D*1.2, rm), heater(.5, 2*m, W.hw - 2*m, W.hs - 1.6*m, W.H - 3.6*m, 0, D*1.7, wd));
    for (const [x, z] of [[-11, 28.5], [0, 29.5], [11, 28.5], [-12, 19], [12, 19], [-7.6, 7], [7.6, 7], [0, 1.4]]) S.push(sph(.5 + x*m/K, D*1.3, z*m, .9*m, stud || rm));
    if (laurel) for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) S.push(sph(.5 + sd*(8 + k*.7)*m/K, D*1.8, (7 + k*1.6)*m, .8*m, 'tr_laurel', {noLine: k % 2 === 1})); }
  else S.push(heater(.5, 0, W.hw, W.hs, W.H, 0, D, wood), heater(.5, 1.1*m, W.hw - 1.1*m, W.hs - .7*m, W.H - 2.2*m, 0, D*1.35, wood));
  const [pw, ph, pz] = W.plate, pb = pz > 0 ? pz : W.head + pz - 3;
  if (!taken) S.push(box(.5 - pw/K, D*1.3, pb, .5 + pw/K, D*1.3 + .6/K, pb + ph, 'tr_brass', {noLine: true}));
  const hz = W.head, hy = D*1.4;
  if (taken) S.push(rod([.5, hy, hz + 1], [.5, hy + 2/K, hz + 1], .5, 'tr_iron'), rod([.5, hy + 2/K, hz + 1], [.5, hy + 2/K, hz - 1], .45, 'tr_iron'));
  else if (HEADS[look] && !o.solid) return {solids: S, head: [.5, hy, hz], top: kind === 'roundel' ? 2*W.rz : W.H, bmp: {hd: HEADS[look], s: W.s, hy, hz, cut: taken ? 0 : pb + ph}};      /* (a head cut from a sheet: laid on the board after it is painted, wallArt; the catalogue's models, o.solid, keep the solids for their measures) */
  else headSolids(look, W.s, .5, hy, hz, S, .6);
  return {solids: S, head: [.5, hy, hz], top: kind === 'roundel' ? 2*W.rz : W.H}; }
/* a head cut from the user's sheet on a painted wall piece (the user, 2 Dec, approved; the main session's review: a head
   sheared into the wall's plane reads as a smeared painting): the board stays in the wall's plane, the head stands upright
   in front of it facing the screen, as a mounted head juts out of its board into the room, turned to face the room's middle
   (the far wall's heads mirrored to look left into the room, the west wall's look right); the neck's cut set on the board's
   middle just above the brass plate, the head about the board's height (its horns or beak may jut past the rim), each pixel
   the commonest of the bitmap under it, its own banded light kept; made to read as a solid (the user: "it should be 3D
   looking"): seated in a collar lying on the board's plane with its occlusion round it, a lit rim along its top and near
   edge, a slight darkening towards its far side and foot, the neck stub darker where it meets the board, and its cast
   shadow thrown down and right on the board and the wall, softened; the canvas grown to take what juts past */
function layHead(A, B, rot, an, top){ const {hd, hy, cut} = B.bmp, w = hd.w, h = hd.h, ap = proj(...turnPt(an, rot)), k = Math.max(4, top - cut)*1.1/h, flip = !rot, seat = cut + 1 + Math.max(4, top - cut)*.2;      /* (the neck seated in the board's lower third, so a hanging jaw or beak stays on the board) */
  const P = proj(...turnPt([.5, hy, seat], rot)), cx = P[0] - ap[0] - A.dx, by = P[1] - ap[1] - A.dy, lx = cx - (flip ? w - hd.ax : hd.ax)*k, ty = by - hd.ay*k;      /* (the neck's end, ax ay, on the plate's top) */
  const x0 = Math.floor(lx), y0 = Math.floor(ty), W = Math.ceil(w*k) + 1, H = Math.ceil(h*k) + 1, pix = new Int16Array(W*H), dark = new Uint8Array(W*H);
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h) ? 0 : hd.px.charCodeAt(j*w + i) - 48;
  const stub = () => false;      /* (the neck's cut comes shaded in the bitmap, tools/art/heads354.py) */
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++){ const n = new Map(); let c = 0, st = 0;
    for (let sy = 0; sy < 3; sy++) for (let sx = 0; sx < 3; sx++){ let i = Math.floor((x0 + px + (sx + .5)/3 - lx)/k); const j = Math.floor((y0 + py + (sy + .5)/3 - ty)/k); if (flip) i = w - 1 - i;
      const v = at(i, j); if (!v) continue; c++; n.set(v, (n.get(v) || 0) + 1); if (stub(i, j)) st++; }
    if (c >= 5){ let best = 0, bn = 0; for (const [v, m] of n) if (m > bn){ best = v; bn = m; } pix[py*W + px] = best; dark[py*W + px] = st*2 > c ? 1 : 0; } }
  const X0 = Math.min(0, x0 - 4), Y0 = Math.min(0, y0 - 2), X1 = Math.max(A.cv.width, x0 + W + 8), Y1 = Math.max(A.cv.height, y0 + H + 10), cv = canvasOf(X1 - X0, Y1 - Y0), g = cv.getContext('2d');
  g.drawImage(A.cv, -X0, -Y0);
  /* the collar the neck sits in, lying on the board's own plane (an ellipse there, sheared as the board is): its occlusion on
     the board first, then the collar's ring, lit along its upper left and dark along its lower right */
  const ring = (r, z0) => Array.from({length: 24}, (_, q) => { const t = q/24*Math.PI*2, Q = proj(...turnPt([.5 + Math.cos(t)*r/K, hy + .02, seat + z0 + Math.sin(t)*r*.55], rot)); return [Q[0] - ap[0] - A.dx - X0, Q[1] - ap[1] - A.dy - Y0, t]; });
  const nr = Math.max(2.5, w*k*.22), poly = (pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  poly(ring(nr*1.7, 0), 'rgba(20,16,34,.18)'); poly(ring(nr*1.35, 0), 'rgba(20,16,34,.22)');
  poly(ring(nr*1.15, -1.2), '#3e281a'); poly(ring(nr*1.02, -.6), '#8a5e38'); poly(ring(nr*.78, -.2), '#623f26');
  for (const [x, y, t] of ring(nr*1.02, -.6)) if (Math.cos(t - 2.4) > .35){ g.fillStyle = '#c8945e'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  /* the head's cast shadow, thrown down and right by the one sun and softened, on the board and the wall */
  for (const [sx, sy, al] of [[3, 4, .2], [4, 6, .12], [5, 8, .07], [2, 2, .14], [1, 1, .1]]){ g.fillStyle = `rgba(20,16,34,${al})`; for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) if (pix[py*W + px]) g.fillRect(x0 + px - X0 + sx, y0 + py - Y0 + sy, 1, 1); }
  /* the head: its own light kept, a lit rim on its top and near edge, a slight darkening towards its far side and foot */
  const tone = (hex, f) => { const v = parseInt(hex.slice(1), 16), r = v >> 16, gg = (v >> 8) & 255, bb = v & 255, m = q => Math.max(0, Math.min(255, Math.round(f > 1 ? q + (255 - q)*(f - 1) : q*f))); return `rgb(${m(r)},${m(gg)},${m(bb)})`; };
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++){ const v = pix[py*W + px]; if (!v) continue; const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && pix[y*W + x] > 0;
    const rim = !on(px - 1, py) || !on(px, py - 1) || !on(px - 1, py - 1), far = .92 - .14*(px/W) - .08*(py/H) + .08;
    g.fillStyle = dark[py*W + px] ? '#2a1e18' : tone(hd.pal[v - 1], rim ? 1.2 : far); g.fillRect(x0 + px - X0, y0 + py - Y0, 1, 1); }
  A.cv = cv; A.dx += X0; A.dy += Y0; return A; }
/* ---------------------------------------------------------------- the standing pieces (front +y; one cell, 0 to 1) */
const CASE = {ph: 9, top: 25, u: [.16, .84]};
export const CASE_HEADS = [[.32, .36], [.68, .36], [.5, .38], [.32, .64], [.68, .64], [.5, .62]];
const SHARD_AT = Array.from({length: 12}, (_, i) => [.27 + (i % 4)*.153, .3 + Math.floor(i/4)*.2]);
const STEPS = [[.14, .86, .14, .4, 15], [.14, .86, .4, .63, 10], [.14, .86, .63, .86, 5]];
function caseBody(S, velvet){ const [a, b] = CASE.u, p = CASE.ph, t = CASE.top, w = .035;
  S.push(box(a - .02, a - .02, 0, b + .02, b + .02, 1.6, 'oak'), box(a, a, 1.6, b, b, p, 'oak'), box(a - .015, a - .015, p - 1, b + .015, b + .015, p, 'oak', {noLine: true}), box(a + .04, a + .04, p, b - .04, b - .04, p + .6, velvet, {noLine: true}));
  for (const [x, y] of [[a, a], [b - w, a], [a, b - w], [b - w, b - w]]) S.push(box(x, y, p, x + w, y + w, t, 'oak', {noShadow: true}));
  const nf = {noShadow: true}; S.push(box(a, a, t - 1.4, b, a + w, t, 'oak', nf), box(a, b - w, t - 1.4, b, b, t, 'oak', nf), box(a, a, t - 1.4, a + w, b, t, 'oak', nf), box(b - w, a, t - 1.4, b, b, t, 'oak', nf)); }
/* a standing piece's solids: kind case, shards, stand, plinth, rack, chest; looks what it holds; its heads' middles */
export function standSolids(kind, looks, o){ o = o || {}; const S = [], heads = [];
  const seat = (look, s, x, y, z) => { const lo = lowOf(look, s), hz = z - lo + .2; headSolids(look, s, x, y, hz, S); heads.push([x, y, hz]); };
  if (kind === 'case'){ caseBody(S, 'tr_velvet'); looks.slice(0, 6).forEach((lk, i) => seat(lk, .5, CASE_HEADS[i][0], CASE_HEADS[i][1], CASE.ph + .6)); }
  else if (kind === 'shards'){ caseBody(S, 'tr_midnight'); const n = o.n || looks.length; for (let i = 0; i < Math.min(12, n); i++) seat('rift:shard', .3, SHARD_AT[i][0], SHARD_AT[i][1], CASE.ph + .6);
    for (let k = 0; k < Math.min(10, n - 12); k++) S.push(sph(.27 + (k % 5)*.11, .76 - (k % 2)*.04, CASE.ph + 1, .9, ['tr_riftglass', 'tr_riftdark'][k % 2], {noShadow: true})); }      // the rest heaped in the tray's front
  else if (kind === 'stand'){ STEPS.forEach(([u0, u1, v0, v1, h], i) => { S.push(box(u0, v0, 0, u1, v1, h, 'oak'), box(u0 - .012, v1 - .02, h - 1, u1 + .012, v1 + .01, h, 'oak', {noLine: true})); if (looks[i]) seat(looks[i], .9, (u0 + u1)/2, (v0 + v1)/2 + .02, h); }); }
  else if (kind === 'plinth'){ S.push(box(.14, .14, 0, .86, .86, 2.2, 'stone'), box(.2, .2, 2.2, .8, .8, 8, 'stone'), box(.16, .16, 8, .84, .84, 9.8, 'stone'), box(.38, .8, 4, .62, .82, 6.2, 'tr_brass', {noLine: true}));
    if (looks[0]) seat(looks[0], 1.2, .5, .5, 9.8); }
  else if (kind === 'rack'){ S.push(box(-.5, .44, 0, -.38, .56, 36, 'oak'), box(1.38, .44, 0, 1.5, .56, 36, 'oak'), box(-.56, .4, 0, -.32, .6, 2, 'oak'), box(1.32, .4, 0, 1.56, .6, 2, 'oak'), box(-.52, .42, 32, 1.52, .58, 35, 'oak'));
    looks.slice(0, 3).forEach((lk, i) => { const x = .5 + (i - 1)*.7, W0 = wallSolids('board', lk, {taken: o.taken && o.taken[i]}); for (const q of W0.solids) S.push(shiftSol(q, x - .5, .56, 15)); heads.push([x, .56 + W0.head[1], 15 + W0.head[2]]); }); }
  else if (kind === 'chest'){ S.push(box(.2, .3, 0, .8, .74, 8, 'oak'), box(.19, .29, 1.5, .81, .75, 2.4, 'iron', {noLine: true}), box(.19, .29, 6, .81, .75, 7, 'iron', {noLine: true}), box(.2, .24, 8, .8, .3, 17, 'oak'), box(.46, .72, 4, .54, .76, 6, 'tr_brass', {noLine: true}));      // the chest, its lid thrown back
    S.push(ell(.36, .5, 9.5, .1, .1, 2.6, 'tr_bone'), ell(.62, .44, 10, .12, .1, 3, 'tr_furgrey'), ell(.52, .6, 9, .09, .08, 2, 'tr_horn'), ell(.7, .62, 8.8, .07, .07, 1.6, 'tr_fur'));      // heaped full
    S.push(rod([.4, .48, 10.5], [.26, .36, 18], .7, 'tr_horn'), rod([.32, .42, 14], [.2, .44, 16.5], .45, 'tr_horn'), rod([.6, .5, 11], [.78, .4, 16], .6, 'tr_ivory'), rod([.5, .62, 9.5], [.42, .78, 11], .5, 'tr_horn'));
    S.push(heater(.32, 0, 3.6, 4.6, 9.5, .76, .76 + D, 'tr_wood'), ell(.32, .76 + D*1.6, 6, .09, .05, 2.4, 'tr_fur')); }      // a board leant against its front
  return {solids: S, heads}; }
function shiftSol(q, dx, dy, dz){ const t = Object.assign({}, q), b = q.bb; t.bb = [b[0] + dx, b[1] + dy, b[2] + dz, b[3] + dx, b[4] + dy, b[5] + dz];
  if (q.k === 'ell') t.c = [q.c[0] + dx*K, q.c[1] + dy*K, q.c[2] + dz];
  else if (q.k === 'rod') t.p = [q.p[0] + dx*K, q.p[1] + dy*K, q.p[2] + dz];
  else if (q.k === 'poly') t.pl = q.pl.map(([a, c, e, d]) => [a, c, e, d + a*dx*K + c*dy*K + e*dz]);
  return t; }
/* the four turns of a point in a cell, as view/propart.js turnModel turns a model (rot quarters: +y to +x and so on) */
function turnPt(p, rot){ let [x, y, z] = p; for (let i = 0; i < (rot & 3); i++) [x, y] = [y, 1 - x]; return [x, y, z]; }
/* ---------------------------------------------------------------- painted, cached */
const CACHE = new PixelLru('trophies 3D', 2.5e6, A => A.cv.width*A.cv.height);
const BUDGET = {ms: 5}; let spent = 0, frameAt = -1;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
/* the start of a frame's trophies: a few milliseconds of painting at most (the rest the next frame) */
export function trophyFrame(t){ if (t !== frameAt){ frameAt = t; spent = 0; } }
const canvasOf = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
/* paint a model and lay it on one canvas with its shadow (the ground's for a standing piece, a soft one down the wall for a
   wall piece) and, for a case, its glass; anchor the model point that lands on the spot's screen point */
function compose(solids, anchor, o){ const md = {w: 1, h: 1, solids, seed: 7, noShadow: !!o.wall}; turnModel(md, o.rot || 0);
  const A = paintModel(md), pad = 6, cv = canvasOf(A.cw + pad*2 + (A.sh ? 0 : 0), A.ch + pad*2), g = cv.getContext('2d');
  let ox = A.ox - pad, oy = A.oy - pad, W = cv.width, H = cv.height, sh = null;
  if (A.sh){ const x0 = Math.min(ox, A.sh.ox), y0 = Math.min(oy, A.sh.oy), x1 = Math.max(ox + W, A.sh.ox + A.sh.cv.width), y1 = Math.max(oy + H, A.sh.oy + A.sh.cv.height); sh = {x0, y0, W: x1 - x0, H: y1 - y0}; }
  const out = sh ? canvasOf(sh.W, sh.H) : cv, q = out.getContext('2d'), bx = sh ? sh.x0 : ox, by = sh ? sh.y0 : oy;
  if (A.sh) q.drawImage(A.sh.cv, A.sh.ox - bx, A.sh.oy - by);
  if (o.wall){ const s = canvasOf(A.cw, A.ch), c = s.getContext('2d'); c.drawImage(A.cv, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgb(20,16,34)'; c.fillRect(0, 0, A.cw, A.ch);      // the cast shadow on the wall (down the wall, and along it away from the sun on the far wall)
    for (const [dx, dy, a] of o.wall === 'L' ? [[-1, 3, .18], [-1, 4, .1]] : [[2, 3, .22], [3, 5, .12], [1, 2, .1]]){ q.globalAlpha = a; q.drawImage(s, A.ox - bx + dx, A.oy - by + dy); } q.globalAlpha = 1; }
  q.drawImage(A.cv, A.ox - bx, A.oy - by);
  if (o.glass) glassOver(q, -bx, -by, o.rot || 0);
  const ap = proj(...anchor); return {cv: out, dx: bx - ap[0], dy: by - ap[1]}; }
/* the case's glass: a faint cool pane on its two faces towards the eye, a glint down the lit one (drawn over what is inside) */
function glassOver(q, X, Y){ const [a, b] = CASE.u, p = CASE.ph, t = CASE.top;
  q.fillStyle = 'rgba(196,226,240,.14)'; for (let z = p; z <= t - 1; z++) for (let k = 0; k <= 40; k++){ const s = a + (b - a)*k/40; for (const [u, v] of [[s, b], [b, s]]){ const [x, y] = proj(u, v, z); q.fillRect(Math.round(X + x), Math.round(Y + y), 1, 1); } }
  q.fillStyle = 'rgba(255,255,255,.45)'; for (let z = p + 3; z <= t - 4; z++){ const [x, y] = proj(a + .12 + (z - p)*.025, b, z); q.fillRect(Math.round(X + x), Math.round(Y + y), 1, 1); } }
/* a wall piece: kind board, roundel, plaque, great; side T or G (the far wall, the gallery's front) or L (the west wall) */
export function wallArt(kind, look, side, o){ o = o || {}; const rot = side === 'L' ? 1 : 0, key = ['w', kind, look, rot, o.tier || '', o.taken ? 1 : 0, o.big || 1].join('|'); let A = CACHE.get(key); if (A) return A;
  if (spent > BUDGET.ms && !o.force) return null; const t0 = now(), B = wallSolids(kind, look, o), cz = (B.top || 0)/2;
  A = compose(B.solids, turnPt([.5, 0, cz], rot), {rot, wall: side === 'L' ? 'L' : 'T'}); if (B.bmp) layHead(A, B, rot, [.5, 0, cz], B.top); A.head = headOffset(B.head, [.5, 0, cz], rot); spent += now() - t0; CACHE.set(key, A); return A; }
const headOffset = (h, an, rot) => { const a = proj(...turnPt(h, rot)), b = proj(...turnPt(an, rot)); return [a[0] - b[0], a[1] - b[1]]; };
/* a standing piece, its anchor the cell's middle on the floor */
export function standArt(kind, looks, rot, o){ o = o || {}; const key = ['s', kind, looks.join(','), rot | 0, o.n || 0, (o.taken || []).join('')].join('|'); let A = CACHE.get(key); if (A) return A;
  if (spent > BUDGET.ms && !o.force) return null; const t0 = now(), B = standSolids(kind, looks, o), an = [.5, .5, 0];
  A = compose(B.solids, an, {rot: rot | 0, glass: kind === 'case' || kind === 'shards'}); A.slots = B.heads.map(h => headOffset(h, an, rot | 0)); spent += now() - t0; CACHE.set(key, A); return A; }
/* draw a painted piece with its anchor at (x, y) on the screen */
export function drawArt(g, A, x, y){ g.drawImage(A.cv, Math.round(x + A.dx), Math.round(y + A.dy)); }
/* where the heads of a standing piece land on the screen from its anchor, without painting (the taps) */
export function standSlots(kind, looks, rot, o){ const B = standSolids(kind, looks, o || {}); return B.heads.map(h => headOffset(h, [.5, .5, 0], rot | 0)); }
/* the facing a floor piece takes: the aisle when it can face it towards the eye (+x, from the west line), else the door (+y) */
export const faceFor = (x, aisleX) => aisleX != null && x < aisleX ? 1 : 0;
/* the catalogue's models (view/propart.js MODELS, src/world/catalogue.js): each with stand-in looks by its variant */
const SAMPLE = ['hunt:wolf', 'fam:troll', 'gravecaller', 'hunt:elk', 'fam:demon', 'laurel', 'beast:gryphon', 'giant:root'];
const sample = (v, n) => Array.from({length: n}, (_, i) => SAMPLE[(v + i) % SAMPLE.length]);
export const TROPHY_MODELS = {
  trophyboard: v => ({w: 1, h: 1, solids: wallSolids('board', sample(v, 1)[0], {solid: true}).solids, noShadow: true}),
  trophyroundel: v => ({w: 1, h: 1, solids: wallSolids('roundel', sample(v, 1)[0], {solid: true}).solids, noShadow: true}),
  trophyplaque: v => ({w: 1, h: 1, solids: wallSolids('plaque', sample(v, 1)[0], {solid: true}).solids, noShadow: true}),
  trophygreat: v => ({w: 1, h: 1, solids: wallSolids('great', ['beast:dragon', 'beast:gryphon', 'giant:ash'][v % 3], {tier: ['great', 'elder', 'lesser'][v % 3], solid: true}).solids, noShadow: true}),
  trophycase: v => ({w: 1, h: 1, solids: standSolids('case', sample(v, 6)).solids}),
  trophystand: v => ({w: 1, h: 1, solids: standSolids('stand', sample(v, 3)).solids}),
  shardcase: v => ({w: 1, h: 1, solids: standSolids('shards', [], {n: 4 + v*2}).solids}),
  trophyplinth: v => ({w: 1, h: 1, solids: standSolids('plinth', sample(v + 6, 1)).solids}),
  trophyrack: v => ({w: 1, h: 1, solids: standSolids('rack', sample(v, 3)).solids}),
  trophychest: () => ({w: 1, h: 1, solids: standSolids('chest', []).solids})};
