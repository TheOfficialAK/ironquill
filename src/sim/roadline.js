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
import { NODES, ROADS, SITES } from './realm.js';
import { RIVERS, LAKES, COAST, REGIONS, VELLMARCH_AT, PLACES } from './world.js';
import { realmRivers, coastLine, riverHalf } from '../world/rules.js';

export const ROADLINE = {on: true, step: 8, ctrl: 55, follow: 90, cross: 26};
const coastAt = coastLine(COAST);
let RV = null;
const rivers = () => RV || (RV = realmRivers(RIVERS, coastAt, 3400).map(rv => ({name: rv.name, pts: rv.pts, w: i => riverHalf(rv.name, i, rv.pts.length, rv.head)})));
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/* the ground a point lies on, as the map paints it in broad strokes: Vellmarch's own layout (peaks to the north, then
   hills, woods, farmland), else the nearest region's */
const [VX, VY] = VELLMARCH_AT;
export function groundAt(x, y){
  const lx = x - VX, ly = y - VY;
  if (lx > -20 && lx < 660 && ly > -40 && ly < 1140) return ly < 250 || (ly < 330 && lx > 380) ? 'peaks' : ly < 640 ? 'hills' : ly < 880 ? 'wood' : 'farm';
  let best = 'farm', bd = Infinity; for (const R of Object.values(REGIONS)){ const d = Math.hypot(x - R.at[0], y - R.at[1])/R.reach; if (d < bd){ bd = d; best = R.ground; } } return best;
}
const ROUGH = {farm: .45, wood: .6, hills: .8, marsh: .3, ash: .6, peaks: 1};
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
  const g = [.25, .5, .75].map(t => groundAt(A[0] + (B[0] - A[0])*t, A[1] + (B[1] - A[1])*t)), rough = g.reduce((s, q) => s + (ROUGH[q] || .5), 0)/3, peaks = g[1] === 'peaks';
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
export function sound(a, b, pts, why){
  const A = NODES[a], B = NODES[b];
  for (const [x, y] of pts){ if (atSea(x, y) && !atSea(A[0], A[1]) && !atSea(B[0], B[1])) return false; if (inLake(x, y, Math.min(dist([x, y], A), dist([x, y], B)) < 22 ? .95 : 1.08)) return why ? "lake " + x + "," + y : false; }
  if (riverCrossings(pts).length !== riverCrossings([A, B]).length) return false;
  for (const [x, y, r] of keepOff(a, b)) for (const p of pts) if (Math.hypot(p[0] - x, p[1] - y) < r) return false;
  return true;
}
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
  if (!e){ const lo = a < b ? a : b, hi = a < b ? b : a; let pts = null;
    if (ROADLINE.on) for (const k of [1, .7, .45, .25, .1]){ for (const flip of [false, true]){ const p = unlake(spline(controls(lo, hi, k, flip))); if (sound(lo, hi, p)){ pts = p; break; } } if (pts) break; }
    if (!pts) pts = [NODES[lo].slice(), NODES[hi].slice()];
    e = {lo, pts, rev: pts.slice().reverse()}; LINES.set(key, e); }
  return a === e.lo ? e.pts : e.rev;
}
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
    const p = roadLine(a, b); if (p.length > 2) curved++; if (p.length > 2 && !sound(a < b ? a : b, a < b ? b : a, a < b ? p : p.slice().reverse())) out.push(`the road ${a} to ${b} breaks the land's rules`); }
  return {faults: out, curved, n}; }
