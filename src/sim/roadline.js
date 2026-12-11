/* The roads' own lines (iq-m5-067, the user's point 21: "realm-map roads look natural, not straight lines").
   Every stretch of road between two waypoints of the road graph (sim/realm.js ROADS) is drawn and walked along a curve
   worked out once from the land it crosses, never a ruled line:
     - it meanders, gently on farmland and in the fen, more in woods and hills, by its own phase (no two alike);
     - where a river runs alongside, it keeps to the bank a little way off the water, as roads follow valleys;
     - where it crosses a river it turns to meet the water square on, so its bridge or ferry sits across the stream;
     - it bends round lakes, never through them, and keeps off the sea;
     - in the mountains it climbs in switchbacks, hairpin after hairpin up the slope;
     - it never runs over another place or a dungeon on the way.
   A stretch that would break any of these is tried again calmer, and at the last kept straight (the policing checks it:
   tools/police/world67.mjs).
   The hours stay those of the old straight stretch (sim/travel.js reckons a stretch's time by its chord), so the
   balance holds and a curve carries the same hours: only where on the map a traveller stands changes, and everyone on
   the roads (the Company, squads, rivals, couriers, the household, the map's traffic) walks the same line the map draws.
   Pure geometry from the world's fixed tables: no random streams, the same on every machine and every save. */
import { NODES, MAP_ROADS as ROADS, SITES } from './realm.js';      // (the lanes too, iq-m5-067i: everything here is the map's)
import { RIVERS, LAKES, COAST, REGIONS, VELLMARCH_AT, PLACES, regionsAt } from './world.js';
import { realmRivers, coastLine, riverHalf, riverHalfAt, townOnMap } from '../world/rules.js';
import { TOWNS } from '../world/towns.js';

export const ROADLINE = {on: true, step: 8, ctrl: 55, follow: 90, cross: 26};
const coastAt = coastLine(COAST);
let RV = null;
const rivers = () => RV || (RV = realmRivers(RIVERS, coastAt, 3400).map(rv => ({name: rv.name, pts: rv.pts, w: i => riverHalfAt(rv, i)})));
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/* the ground a point lies on, as the map paints it in broad strokes: Vellmarch's own layout (peaks to the north, then
   hills, woods, farmland), else the nearest region's */
const [VX, VY] = VELLMARCH_AT;
export function groundAt(x, y){
  const lx = x - VX, ly = y - VY;
  if (lx > -20 && lx < 660 && ly > -40 && ly < 1140) return ly < 250 || (ly < 330 && lx > 380) ? 'peaks' : ly < 640 ? 'hills' : ly < 880 ? 'wood' : 'farm';
  let best = 'farm', bd = Infinity; for (const R of regionsAt(x, y).map(e => e[1])){ const d = Math.hypot(x - R.at[0], y - R.at[1])/R.reach; if (d < bd){ bd = d; best = R.ground; } } return best;
}
const ROUGH = {farm: .45, wood: .6, hills: .8, marsh: .3, ash: .6, peaks: 1, fells: .95, snow: .7, weald: .7};      // (the new country's grounds, iq-m5-187)
const segX = (A, B, C, D) => { const den = (B[0] - A[0])*(D[1] - C[1]) - (B[1] - A[1])*(D[0] - C[0]); if (!den) return null;
  const t = ((C[0] - A[0])*(D[1] - C[1]) - (C[1] - A[1])*(D[0] - C[0]))/den, u = ((C[0] - A[0])*(B[1] - A[1]) - (C[1] - A[1])*(B[0] - A[0]))/den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? {t, u, x: A[0] + (B[0] - A[0])*t, y: A[1] + (B[1] - A[1])*t} : null; };
/* every crossing of a line of points with the rivers: [{i (the line's segment), t, x, y, river, j (its segment), w}] */
export function riverCrossings(pts){
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) for (const rv of rivers()) for (let j = 0; j + 1 < rv.pts.length; j++){ const P = rv.pts[j], Q = rv.pts[j + 1];
    if (Math.max(pts[i][0], pts[i + 1][0]) < Math.min(P[0], Q[0]) - 1 || Math.min(pts[i][0], pts[i + 1][0]) > Math.max(P[0], Q[0]) + 1) continue;
    const c = segX(pts[i], pts[i + 1], P, Q); if (c && !out.some(o => Math.hypot(o.x - c.x, o.y - c.y) < 4)) out.push({i, t: c.t, x: c.x, y: c.y, river: rv.name, j, w: rv.w(j), dx: Q[0] - P[0], dy: Q[1] - P[1]}); }
  return out;
}
/* the nearest river to a point: {d, px, py, tx, ty (its way, unit), w} */
function nearRiver(x, y){
  let best = null;
  for (const rv of rivers()) for (let j = 0; j + 1 < rv.pts.length; j++){ const [x1, y1] = rv.pts[j], [x2, y2] = rv.pts[j + 1], dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)), px = x1 + dx*t, py = y1 + dy*t, d = Math.hypot(x - px, y - py);
    if (!best || d < best.d){ const L = Math.sqrt(l2); best = {d, px, py, tx: dx/L, ty: dy/L, w: rv.w(j)}; } }
  return best;
}
/* the waypoints that lie in a river (iq-m5-067b, the user's 1 Nov: "bridges should join across visually properly"): a
   river town's map point is the middle of its main bridge (src/world/rules.js townOnMap), a landing's is out on the water.
   Each has an axis across the stream (a town's main street from its square over the river, else square to the water) and
   a bridgehead on each bank, BANK map pixels onto dry ground; both: roads leave it to both banks (or it is a town, whose
   main street crosses), so a bridge (or a ferry) spans the stream there; else every road leaves from the one bank and the
   drawn road keeps to it. {id, x, y, ax, ay, w, river, heads: {1: [x, y], -1: [x, y]}, both, place} */
export const BANK = 3;
let WN = null;
export function wetNodes(){
  if (WN) return WN; WN = new Map();
  for (const [id, n] of Object.entries(NODES)){ const R = nearRiver(n[0], n[1]); if (!R || R.d > R.w + 6) continue;      // (in the stream, or on its very bank: a road from there crosses at once)
    const P = PLACES.find(p => p.node === id && !p.dyn), c = P ? townOnMap(P, TOWNS[P.id], n) : null;
    let tx = 0, ty = 0;      // the stream's way here: the mean of the stretches of river it lies in (a waypoint at a bend takes the bend's middle)
    for (const rv of rivers()) for (let j = 0; j + 1 < rv.pts.length; j++){ const [x1, y1] = rv.pts[j], [x2, y2] = rv.pts[j + 1], L = Math.hypot(x2 - x1, y2 - y1) || 1, ddx = x2 - x1, ddy = y2 - y1, t = Math.max(0, Math.min(1, ((n[0] - x1)*ddx + (n[1] - y1)*ddy)/(L*L)));
      if (Math.hypot(n[0] - x1 - ddx*t, n[1] - y1 - ddy*t) < rv.w(j) + 2){ tx += ddx/L; ty += ddy/L; } }
    { const L = Math.hypot(tx, ty); if (L > .2){ R.tx = tx/L; R.ty = ty/L; } }
    let ax = -R.ty, ay = R.tx; if (c){ const L = Math.hypot(n[0] - c[0], n[1] - c[1]); if (L > 1 && Math.abs(((n[0] - c[0])*R.tx + (n[1] - c[1])*R.ty)/L) < .5){ ax = (n[0] - c[0])/L; ay = (n[1] - c[1])/L; } }
    // (out along the axis until past the water: through the stream to its far bank, or, on a waypoint's own dry bank, a
    // bank's width back from the water's edge)
    const head = sg => { let inW = false; for (let k = 0; k < 60; k += .5){ const x = n[0] + ax*sg*k, y = n[1] + ay*sg*k, q = nearRiver(x, y), wet = q.d <= q.w + 1.6; if (wet) inW = true;
      if (!wet && (inW || k >= R.d + 6)) return inW ? [Math.round((x + ax*sg*BANK)*10)/10, Math.round((y + ay*sg*BANK)*10)/10] : [Math.round((n[0] + ax*sg*BANK)*10)/10, Math.round((n[1] + ay*sg*BANK)*10)/10]; } return null; };
    WN.set(id, {id, x: n[0], y: n[1], ax, ay, w: R.w, heads: {1: head(1), '-1': head(-1)}, both: null, place: P ? P.id : null, bank: R.d > R.w}); }
  return WN;
}
/* the bank a road leaves a wet waypoint by: the bridgehead from which its own line (a point a little way out along it) is
   reached without crossing the water again (a town at a bend shares a bank with roads that look to lie across it) */
function wetSide(W, line){
  const r0 = Math.max(...[1, -1].map(sg => W.heads[sg] ? Math.hypot(W.heads[sg][0] - W.x, W.heads[sg][1] - W.y) : 0));
  let q = line[line.length - 1]; for (const p of line) if (Math.hypot(p[0] - W.x, p[1] - W.y) > r0 + 24){ q = p; break; }
  const cost = sg => W.heads[sg] ? riverCrossings([W.heads[sg], q]).length : 99, c1 = cost(1), c2 = cost(-1);
  return c1 !== c2 ? (c1 < c2 ? 1 : -1) : (Math.sign((q[0] - W.x)*W.ax + (q[1] - W.y)*W.ay) || 1);
}
/* roads leave the wet waypoint to both banks (or it is a river town, whose main street crosses) */
function wetBoth(W){
  if (W.both != null) return W.both; const sides = new Set(); if (W.place) sides.add(1).add(-1);
  for (const rd of ROADS){ const i = rd.indexOf(W.id); if (i < 0) continue; for (const j of [i - 1, i + 1]) if (rd[j]) sides.add(wetSide(W, rawLine(W.id, rd[j]))); }
  return (W.both = sides.size > 1);
}
/* a bridge (or ferry) spans the stream on this wet waypoint (src/world/crossings.js) */
export const wetCrosses = id => { const W = wetNodes().get(id); return !!W && wetBoth(W); };
/* a line from waypoint a (to b) taken out of the river at a wet waypoint: over its bridge from the middle to the bank on b's
   side (or, where every road keeps to one bank, from that bank's bridgehead), then on along its own line */
function wetEnds(a, b, pts){
  let P = pts;
  for (const [end, other, rev] of [[a, b, false], [b, a, true]]){ const W = wetNodes().get(end); if (!W) continue;
    if (W.bank && !wetBoth(W)) continue;      // (a waypoint on the bank whose roads all keep to it: nothing to cross)
    if (rev) P = P.slice().reverse();
    const sg = wetSide(W, P), H = W.heads[sg];
    if (H){ const r0 = Math.hypot(H[0] - W.x, H[1] - W.y), lead = [Math.round((H[0] + W.ax*sg*5)*10)/10, Math.round((H[1] + W.ay*sg*5)*10)/10];
      const wetQ = q => { const R = nearRiver(q[0], q[1]); return R && R.d < R.w + 1.6 + 3.5; };      // (in the water, or near enough that the road's edge would be)
      let k = 1; while (k < P.length - 1 && (Math.hypot(P[k][0] - W.x, P[k][1] - W.y) < r0 + 12 || wetQ(P[k]))) k++;
      P = [...(wetBoth(W) ? [[W.x, W.y], H] : [H]), ...((P[k][0] - H[0])*W.ax*sg + (P[k][1] - H[1])*W.ay*sg > 8 ? [lead] : []), ...P.slice(k)]; }      // (the lead straight off the bridge, unless the road turns away at once)
    if (rev) P = P.slice().reverse(); }
  return P;
}
const inLake = (x, y, k) => LAKES.some(([lx, ly, a, b]) => Math.hypot((x - lx)/a, (y - ly)/b) < k);
const atSea = (x, y) => x > coastAt(y) - 22;
/* the places and dungeons a stretch must keep clear of: all but those at its own two ends */
function keepOff(a, b){
  const A = NODES[a], B = NODES[b], out = [];
  for (const P of PLACES){ if (P.dyn) continue; const n = NODES[P.node]; if (!n || P.node === a || P.node === b) continue; out.push([n[0], n[1], P.kind === 'village' ? 26 : 38]); }
  for (const s of SITES){ if (s.dyn || s.node === a || s.node === b) continue; out.push([s.x, s.y, 18]); }      // (a dungeon at either end already stands by the road)
  return out.filter(([x, y, r]) => Math.hypot(x - A[0], y - A[1]) > r + 4 && Math.hypot(x - B[0], y - B[1]) > r + 4);
}
/* a smooth line through control points (centripetal Catmull-Rom), a point every ROADLINE.step map pixels */
export function spline(C){
  const out = [C[0].slice()];
  for (let i = 0; i + 1 < C.length; i++){ const p0 = C[Math.max(0, i - 1)], p1 = C[i], p2 = C[i + 1], p3 = C[Math.min(C.length - 1, i + 2)];
    const n = Math.max(1, Math.ceil(dist(p1, p2)/ROADLINE.step));
    const tj = (pa, pb) => Math.pow(Math.max(1e-6, dist(pa, pb)), .5), t0 = 0, t1 = t0 + tj(p0, p1), t2 = t1 + tj(p1, p2), t3 = t2 + tj(p2, p3);
    for (let k = 1; k <= n; k++){ const t = t1 + (t2 - t1)*k/n, P = [0, 0];
      for (let d = 0; d < 2; d++){ const A1 = (t1 - t)/(t1 - t0)*p0[d] + (t - t0)/(t1 - t0)*p1[d], A2 = (t2 - t)/(t2 - t1)*p1[d] + (t - t1)/(t2 - t1)*p2[d], A3 = (t3 - t)/(t3 - t2)*p2[d] + (t - t2)/(t3 - t2)*p3[d];
        const B1 = (t2 - t)/(t2 - t0)*A1 + (t - t0)/(t2 - t0)*A2, B2 = (t3 - t)/(t3 - t1)*A2 + (t - t1)/(t3 - t1)*A3; P[d] = (t2 - t)/(t2 - t1)*B1 + (t - t1)/(t2 - t1)*B2; }
      out.push(k === n ? p2.slice() : [Math.round(P[0]*10)/10, Math.round(P[1]*10)/10]); } }
  return out;
}
/* the control points of a stretch at a calm k (1 the full meander, less when tried again) */
export function controls(a, b, k, flip){
  const A = NODES[a], B = NODES[b], L = dist(A, B), ux = (B[0] - A[0])/(L || 1), uy = (B[1] - A[1])/(L || 1), nx = -uy, ny = ux, h1 = hash(a + '|' + b), h2 = hash(b + '/' + a);
  const g = [.25, .5, .75].map(t => groundAt(A[0] + (B[0] - A[0])*t, A[1] + (B[1] - A[1])*t)), rough = g.reduce((s, q) => s + (ROUGH[q] || .5), 0)/3, peaks = g[1] === 'peaks' || g[1] === 'fells';
  const amp = Math.max(3, Math.min(80, L*(.065 + .1*rough)))*k, n = Math.max(1, Math.round(L/ROADLINE.ctrl));
  const k1 = 1 + Math.floor(h1*2.99), k2 = 2 + Math.floor(h2*3.99), p1 = h2*6.283, p2 = h1*6.283;
  // where it crosses rivers (on the chord): the road meets the water square on there
  const X = riverCrossings([A, B]).filter(c => c.t > .04 && c.t < .96).map(c => { const rl = Math.hypot(c.dx, c.dy) || 1; let mx = -c.dy/rl, my = c.dx/rl; if (mx*ux + my*uy < 0){ mx = -mx; my = -my; } return {t: c.t, x: c.x, y: c.y, mx, my, w: c.w}; });
  const nearX = t => X.some(c => Math.abs(c.t - t)*L < 46);
  let C = [];
  for (let i = 1; i <= n; i++){ const t = i/(n + 1); if (nearX(t)) continue;
    const bx = A[0] + (B[0] - A[0])*t, by = A[1] + (B[1] - A[1])*t, env = Math.pow(Math.sin(Math.PI*t), .7);
    let off = amp*env*(.65*Math.sin(Math.PI*t*k1 + p1) + .35*Math.sin(Math.PI*t*k2 + p2));
    let x = bx + nx*off, y = by + ny*off;
    // a river alongside: keep to its bank, a little way off the water (roads follow the valleys)
    const R = nearRiver(bx, by); if (R && R.d < ROADLINE.follow && Math.abs(R.tx*ux + R.ty*uy) > .72){ const side = Math.sign((bx - R.px)*-R.ty + (by - R.py)*R.tx) || 1, keep = R.w + 16, w = (1 - R.d/ROADLINE.follow)*k;
      const fx = R.px - R.ty*side*keep, fy = R.py + R.tx*side*keep; x = x*(1 - w) + fx*w; y = y*(1 - w) + fy*w; }
    // round a lake, never through it
    for (const [lx, ly, ra, rb] of LAKES){ const e = Math.hypot((x - lx)/ra, (y - ly)/rb); if (e < 1.45){ const s = 1.45/Math.max(.05, e); x = lx + (x - lx)*s; y = ly + (y - ly)*s; } }
    C.push([t, x, y]); }
  // switchbacks: up a mountain the road climbs in hairpins, side to side across the slope
  if (peaks && L > 110){ const m = Math.max(3, Math.min(6, Math.round(L/60))), s = Math.min(24, L*.07)*Math.max(.5, k), lo = .28, hi = .72;
    C = C.filter(([t]) => t < lo - .04 || t > hi + .04);
    for (let j = 0; j <= m; j++){ const t = lo + (hi - lo)*j/m; if (nearX(t)) continue; const sg = j % 2 ? 1 : -1;
      C.push([t, A[0] + (B[0] - A[0])*t + nx*s*sg, A[1] + (B[1] - A[1])*t + ny*s*sg]); } }
  for (const c of X){ const d = Math.max(ROADLINE.cross, c.w + 14); C.push([c.t - d/L, c.x - c.mx*d, c.y - c.my*d], [c.t + d/L, c.x + c.mx*d, c.y + c.my*d]); }
  // a lake on the way: round it, well clear of its shore, on the side away from its middle
  const LK = [], cut = [];
  for (const [lx, ly, ra, rb] of LAKES){ const t0 = ((lx - A[0])*ux + (ly - A[1])*uy)/(L || 1), lat = (lx - A[0])*nx + (ly - A[1])*ny, R = Math.max(ra, rb)*1.6; if (t0 < -.1 || t0 > 1.1 || Math.abs(lat) > R + 6) continue;
    const pt = (sg, t) => { const want = lat + sg*R; return [A[0] + (B[0] - A[0])*t + nx*want, A[1] + (B[1] - A[1])*t + ny*want]; }, wet = sg => LAKES.some(([x2, y2, a2, b2]) => x2 !== lx && Math.hypot((pt(sg, t0)[0] - x2)/a2, (pt(sg, t0)[1] - y2)/b2) < 2.2);
    let s0 = lat >= 0 ? -1 : 1; if (wet(s0) && !wet(-s0)) s0 = -s0; if (flip) s0 = -s0;      // (the side with another lake close by: the other side)
    const span = (Math.max(ra, rb)*1.5)/(L || 1); cut.push([t0, span*1.4]);
    for (const [dt, f] of [[-span, .55], [0, 1], [span, .55]]){ const t = t0 + dt; if (t < .05 || t > .95) continue; const want = lat + s0*R*f + (f < 1 ? s0*R*.15 : 0); LK.push([t, A[0] + (B[0] - A[0])*t + nx*want, A[1] + (B[1] - A[1])*t + ny*want]); } }
  if (cut.length){ C = C.filter(([t]) => cut.every(([t0, w]) => Math.abs(t - t0) > w)).concat(LK.filter(([t, x, y]) => !inLake(x, y, 1.3))); }
  C.sort((p, q) => p[0] - q[0]); C = C.filter(([t]) => t > .02 && t < .98);
  return [A.slice(), ...C.map(([, x, y]) => [x, y]), B.slice()];
}
/* a line is sound: on land, round the lakes, crossing each river as often as the chord does, clear of other places */
export function sound(a, b, pts, why, wet){
  const A = NODES[a], B = NODES[b];
  for (const [x, y] of pts){ if (atSea(x, y) && !atSea(A[0], A[1]) && !atSea(B[0], B[1])) return false; if (inLake(x, y, Math.min(dist([x, y], A), dist([x, y], B)) < 22 ? .95 : 1.08)) return why ? "lake " + x + "," + y : false; }
  const dry = c => !wet || ![a, b].some(id => { const W = wetNodes().get(id); return W && Math.hypot(c.x - W.x, c.y - W.y) < W.w + BANK + 8; });      // (wet: a line taken out of the river at a wet end; that end's own crossing is its bridge's)
  if (wet ? riverCrossings(pts).filter(dry).length > riverCrossings([A, B]).length : riverCrossings(pts).length !== riverCrossings([A, B]).length) return false;
  for (const [x, y, r] of keepOff(a, b)) for (const p of pts) if (Math.hypot(p[0] - x, p[1] - y) < r) return false;
  return true;
}
/* a line pushed out round any place or dungeon it passes too near (keepOff), and eased (its ends kept): the stretch
   steps round the place as a road would, where every calmer curve still ran over it */
function unkeep(a, b, pts){
  const P = pts.map(q => q.slice()), n = P.length, K = keepOff(a, b);
  for (let it = 0; it < 16; it++){ let moved = false;
    for (let i = 1; i < n - 1; i++) for (const [x, y, r] of K){ const dx = P[i][0] - x, dy = P[i][1] - y, d = Math.hypot(dx, dy); if (d < r + 3){ const k = (r + 4)/Math.max(.5, d); P[i][0] = x + dx*k; P[i][1] = y + dy*k; moved = true; } }
    if (!moved) break;
    for (let i = 1; i < n - 1; i++){ P[i][0] = (P[i - 1][0] + P[i][0]*2 + P[i + 1][0])/4; P[i][1] = (P[i - 1][1] + P[i][1]*2 + P[i + 1][1])/4; } }
  return P; }
/* a line pushed out of any lake it still dips into, and eased (its ends kept) */
function unlake(pts){
  const P = pts.map(q => q.slice()), n = P.length;
  for (let it = 0; it < 12; it++){ let moved = false;
    for (let i = 1; i < n - 1; i++){ const [x, y] = P[i]; for (const [lx, ly, ra, rb] of LAKES){ const e = Math.hypot((x - lx)/ra, (y - ly)/rb); if (e < 1.3){ const k = 1.3/Math.max(.05, e); P[i][0] = lx + (x - lx)*k; P[i][1] = ly + (y - ly)*k; moved = true; } } }
    if (!moved) break;
    for (let i = 1; i < n - 1; i++){ P[i][0] = (P[i - 1][0] + P[i][0]*2 + P[i + 1][0])/4; P[i][1] = (P[i - 1][1] + P[i][1]*2 + P[i + 1][1])/4; } }
  return P.map(([x, y]) => [Math.round(x*10)/10, Math.round(y*10)/10]);
}
const LINES = new Map();
const keyOf = (a, b) => a < b ? a + '|' + b : b + '|' + a;
/* the stretch from waypoint a to waypoint b as a line of map points (from a's point to b's) */
export function roadLine(a, b){
  const A = NODES[a], B = NODES[b]; if (!A || !B) return [A || B].filter(Boolean).map(p => p.slice());
  const key = keyOf(a, b); let e = LINES.get(key);
  if (!e){ const lo = a < b ? a : b, hi = a < b ? b : a, pts = rawOf(lo, hi), wet = unlake(wetEnds(lo, hi, pts));      // (and clear of the lakes' painted shores, iq-m5-067b: a road that grazed a lake's edge ran into its water)
    e = {lo, pts: wet, rev: wet.slice().reverse(), raw: pts, rawRev: pts.slice().reverse()}; LINES.set(key, e); }
  return a === e.lo ? e.pts : e.rev;
}
const RAW = new Map();
(globalThis.__IQ_ROAD_RESET || (globalThis.__IQ_ROAD_RESET = [])).push(() => { WN = null; LINES.clear(); RAW.clear(); });      // the seat moved (sim/newseat.js)
function rawOf(lo, hi){
  const key = lo + '|' + hi; let pts = RAW.get(key); if (pts) return pts; pts = null;
    if (ROADLINE.on) for (const k of [1, .7, .45, .25, .1]){ for (const flip of [false, true]){ const p = unlake(spline(controls(lo, hi, k, flip))); if (sound(lo, hi, p)){ pts = p; break; } } if (pts) break; }
    if (!pts && ROADLINE.on) for (const k of [.45, .25, .1]){ for (const flip of [false, true]){ const p = unkeep(lo, hi, unlake(spline(controls(lo, hi, k, flip)))); if (sound(lo, hi, p)){ pts = p; break; } } if (pts) break; }      // (a curve that met a place or a dungeon steps round it, before a ruled line: the user's rule, 11 Dec, no environmental asset straight cut; 12 Dec)
    if (!pts) pts = [NODES[lo].slice(), NODES[hi].slice()];
  RAW.set(key, pts); return pts;
}
/* the stretch's line as it was before it was taken out of the rivers at wet waypoints (iq-m5-067b): what the simulation
   measures by where it places new things beside a road (sim/changes.js) and where a road crosses a river (sim/roads.js),
   so no result changes; everything drawn and walked uses roadLine */
export function rawLine(a, b){ if (!NODES[a] || !NODES[b]) return roadLine(a, b); const lo = a < b ? a : b, hi = a < b ? b : a, p = rawOf(lo, hi); return a === lo ? p : p.slice().reverse(); }
/* a chain of waypoints as one line (each stretch's points, joined) */
export function routeLine(nodes){ const out = []; for (let i = 0; i + 1 < nodes.length; i++){ const p = roadLine(nodes[i], nodes[i + 1]); for (let k = i ? 1 : 0; k < p.length; k++) out.push(p[k]); } if (nodes.length === 1 && NODES[nodes[0]]) out.push(NODES[nodes[0]].slice()); return out; }
/* every road's line as segments [x1, y1, x2, y2] (the realm map measures against these: painting, bridges, scenery) */
let SEGS = null;
export function roadSegs(){ if (SEGS) return SEGS; SEGS = []; const seen = new Set();
  for (const rd of ROADS) for (let i = 0; i + 1 < rd.length; i++){ const k = keyOf(rd[i], rd[i + 1]); if (seen.has(k)) continue; seen.add(k); const p = roadLine(rd[i], rd[i + 1]); for (let j = 0; j + 1 < p.length; j++) SEGS.push([p[j][0], p[j][1], p[j + 1][0], p[j + 1][1]]); }
  return SEGS; }
/* a point a share t of the way along a line (by its length), with its way: [x, y, dx, dy] */
export function lineAt(pts, t){ let L = 0; for (let i = 1; i < pts.length; i++) L += dist(pts[i], pts[i - 1]); let want = L*Math.max(0, Math.min(1, t)), acc = 0;
  for (let i = 1; i < pts.length; i++){ const s = dist(pts[i], pts[i - 1]); if (acc + s >= want){ const k = s ? (want - acc)/s : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0])*k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1])*k, pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; } acc += s; }
  const n = pts[pts.length - 1]; return [n[0], n[1], 0, 0]; }
/* the way a road leaves waypoint a towards b, as a point about r out along its line */
export function roadOut(a, b, r){ const p = roadLine(a, b), A = NODES[a]; for (const q of p) if (dist(q, A) >= r) return q; return p[p.length - 1]; }
/* the length of a line, and of the stretch's old chord (the hours are reckoned by the chord) */
export const lineLen = pts => { let l = 0; for (let i = 1; i < pts.length; i++) l += dist(pts[i], pts[i - 1]); return l; };
export const chordLen = (a, b) => NODES[a] && NODES[b] ? dist(NODES[a], NODES[b]) : 0;
/* the distance from a point to the nearest road line (the policing: units stay on the roads) */
export function roadDist(x, y){ let best = Infinity; for (const [x1, y1, x2, y2] of roadSegs()){ if (x < Math.min(x1, x2) - best || x > Math.max(x1, x2) + best || y < Math.min(y1, y2) - best || y > Math.max(y1, y2) + best) continue;
  const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)), d = Math.hypot(x - x1 - t*dx, y - y1 - t*dy); if (d < best) best = d; } return best; }
/* faults for the policing: each stretch on land, round the lakes, crossing rivers as its chord does, clear of the other
   places and dungeons; the share of stretches that bend at all */
export function roadFaults(){ const out = [], seen = new Set(); let curved = 0, n = 0;
  for (const rd of ROADS) for (let i = 0; i + 1 < rd.length; i++){ const a = rd[i], b = rd[i + 1], k = keyOf(a, b); if (seen.has(k)) continue; seen.add(k); n++;
    const p = roadLine(a, b); if (p.length > 2) curved++; if (p.length > 2 && !sound(a < b ? a : b, a < b ? b : a, a < b ? p : p.slice().reverse(), false, true)) out.push(`the road ${a} to ${b} breaks the land's rules`); }
  return {faults: out, curved, n}; }
/* a journey's line laid on its road for the map (iq-m5-333, the user: the route line looped into a town's waypoint and
   back, and ran across country): every out-and-back along the way cut (a stretch that comes back within ROUTE_LAY.near
   of where it was after more than ROUTE_LAY.span along the line: a town's spur, a waypoint passed through and walked
   back), the points kept as the planner laid them along the roads, rivers and sea lanes, so nothing is drawn off them.
   Pure, never the sim's own path: the hours, legs and fare are carried over as they were */
export const ROUTE_LAY = {near: 2, span: 4};
export function laidOnRoad(pts){
  if (!pts || pts.length < 3) return pts; const P = pts.map(p => [p[0], p[1]]);
  for (let pass = 0; pass < 8; pass++){ let cut = false;
    for (let a = 0; a < P.length - 2 && !cut; a++){ let along = 0;
      for (let b = a + 1; b < P.length; b++){ along += dist(P[b], P[b - 1]); if (along > ROUTE_LAY.span && dist(P[a], P[b]) < ROUTE_LAY.near){ let far = b; for (let c = b + 1, al = along; c < P.length; c++){ al += dist(P[c], P[c - 1]); if (dist(P[a], P[c]) < ROUTE_LAY.near) far = c; else if (dist(P[a], P[c]) > 40) break; } P.splice(a + 1, far - a); cut = true; break; } } }
    if (!cut) break; }
  for (const k of ['hours', 'legs', 'fare', 'door']) if (pts[k] !== undefined) P[k] = pts[k];
  return P; }
/* the loops left in a drawn line (the policing, tools/police/route333.mjs, and its canary): each a stretch that comes back
   within ROUTE_LAY.near of where it was after more than ROUTE_LAY.span along the line */
export function routeLoops(P){ const out = []; if (!P) return out;
  for (let a = 0; a < P.length - 2; a++){ let along = 0; for (let b = a + 1; b < P.length; b++){ along += dist(P[b], P[b - 1]); if (along > ROUTE_LAY.span && dist(P[a], P[b]) < ROUTE_LAY.near){ out.push({at: P[a], along}); a = b; break; } } }
  return out; }
