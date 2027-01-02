/* The Whitecrown Pools: the shape of the white hillside, read by the map (src/sim/sightmap.js: where one may walk) and by its painter (src/view/whitehill.js). The hill comes down the
   screen towards the camp: (u, v) are the map's own diagonals (u down the screen, v to the right), heights in pixels. Each basin is a few round lobes run together and one flat level of
   water; the slope behind rises out of it and makes its back shore, so no two are the same. Pure: no dice, nothing kept. */
const H = (x, y) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0)/4294967296; };
export function vn(x, y){ const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = a*a*(3 - 2*a), t = b*b*(3 - 2*b), p = H(i, j), q = H(i + 1, j), r = H(i, j + 1), w = H(i + 1, j + 1);
  return p + (q - p)*s + (r - p)*t + (p - q - r + w)*s*t; }
export const FOOT = 40.4, RISE = 5;      // the hill's foot, and how steeply it goes up (pixels a step)
/* lobes [v, u, r]; z the water's level; wet 1 brimming, .5 low and milky, 0 dry */
export const BASINS = [
  {z: 15, wet: 1, t: .86, l: [[1.2, 38.5, 1.2], [3.1, 38, 1.75], [4.9, 37.7, 1.2], [.1, 39.1, .6]]},
  {z: 27, wet: 1, t: .68, l: [[-4.1, 36.1, 1.75], [-2, 36.9, 1.35], [-.3, 36.3, 1.25], [-6, 35.6, 1.4]]},
  {z: 13, wet: 0, l: [[-3.2, 39.2, .75], [-4.2, 38.8, .65]]},
  {z: 37, wet: .5, l: [[1.6, 35.5, .85], [.7, 35, .7]]},
  /* one great sheet right across the hill, then smaller and closer the higher they stand, with bare ribbed white left between */
  {z: 50, wet: 1, t: .97, l: [[-5.2, 33.9, 1.05], [-3.9, 33.7, 1.2], [-2.5, 34, 1.5], [-.9, 33, 1.35], [.6, 32.9, 1.4], [2, 33.1, 1.05], [3.1, 32.1, .85]]},
  {z: 42, wet: 1, t: .7, l: [[4.9, 34.5, 1.25], [3.7, 34.9, .85]]},
  {z: 72, wet: 1, t: .7, l: [[-4.4, 29.3, 1.15], [-3.1, 28.7, .8]]},
  {z: 73, wet: 1, t: .92, l: [[-.8, 29, .8], [.8, 29.1, .95], [2.4, 28.6, .7]]},
  {z: 71, wet: 0, l: [[-1.9, 27.6, .5], [-2.4, 27.3, .35]]},
  {z: 95, wet: 1, t: .74, l: [[3.1, 25.5, .85], [4.4, 25.1, .7]]},
  {z: 95, wet: 1, t: .9, l: [[-2.9, 25.6, .95], [-1.4, 25.3, .8], [-4.3, 25.2, .6]]},
  {z: 107, wet: 1, t: .8, l: [[-.9, 21.8, .8], [.4, 21.4, .6]]}, {z: 101, wet: .5, l: [[3.6, 22.3, .55], [4.4, 22, .4]]},
  {z: 116, wet: 1, t: .7, l: [[1.9, 19.1, .65]]}, {z: 114, wet: .5, l: [[-2.8, 19.3, .6]]}, {z: 130, wet: 1, t: .7, l: [[-.2, 16.2, .7]]},
  /* the little ones, hung on the sides of the great ones, and a flight of them down the right */
  {z: 20, wet: 1, l: [[-.9, 38.75, .42]]}, {z: 18, wet: 1, l: [[-5.3, 38, .5], [-4.7, 38.1, .3]]},
  {z: 55, wet: 1, l: [[5.3, 32, .55], [4.7, 32.2, .35]]}, {z: 62, wet: 1, l: [[4.5, 30.8, .5]]}, {z: 62, wet: .5, l: [[5.6, 30.1, .42]]}, {z: 70, wet: 1, l: [[4.9, 28.7, .4]]},
  {z: 93, wet: 1, l: [[1.1, 23.5, .45]]}, {z: 96, wet: 1, l: [[-4.2, 23, .4]]},
];
/* the pools at the foot, in the crust: their own level is the ground's */
export const FOOTPOOLS = [
  {l: [[-1.5, 42.3, 1], [-.4, 42.9, .75], [-2.3, 43.1, .55]], kind: 0},
  {l: [[2.9, 41.9, .7], [3.6, 42.5, .5]], kind: 1},
  {l: [[1.7, 43.9, .4], [2.3, 44.1, .3], [1.25, 44.35, .26]], kind: 2},
];
for (const B of [...BASINS, ...FOOTPOOLS]) B.b = B.l.reduce((q, [a, b, r]) => [Math.min(q[0], a - r - .5), Math.max(q[1], a + r + .5), Math.min(q[2], b - r - 3.1), Math.max(q[3], b + r + .5)], [99, -99, 99, -99]);
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b))/k; return Math.min(a, b) - h*h*k/4; };
/* how far (u, v) is outside a pool's edge: under 0 inside. A basin on the hill runs back into the slope, which cuts its back shore */
export function edgeOf(P, u, v){ let f = 9; const back = P.kind != null ? 0 : P.l[0][2] < .8 ? .7 : 2.6; for (const [a, b, r] of P.l){ const d = u - b, q = d < 0 && back ? Math.min(1, -d/back) : 0; f = smin(f, Math.hypot(v - a - (vn(u*.9 + a*5, b) - .5)*1.1*q, d < 0 ? Math.min(0, d + back) : d) - r*(1 - .3*q*q), .7); } return f + (vn(v*1.7 + P.l[0][0]*9, u*1.7) - .5)*.3 + (vn(v*4.6, u*4.6 + P.l[0][1]) - .5)*.09; }
/* the bare slope: ribbed, swelling mounds like heaped cotton */
export function slopeAt(u, v){ const up = FOOT + (vn(v*.45 + 3, 1.5) - .5)*1.6 - u; if (up <= 0) return 0; const k = Math.min(1, up/1.5), m = vn(v*.8 + 7, u*.55), n = vn(v*2.1, u*1.5 + 4);
  return up*RISE + k*((m - .5)*10 + (n - .5)*3); }
/* what one stands on at (u, v): its height, the basin (or null) and how far in from its edge */
export function hillAt(u, v){ let z = slopeAt(u, v), P = null, f = 0; for (const B of BASINS){ if (B.z <= z || v < B.b[0] || v > B.b[1] || u < B.b[2] || u > B.b[3]) continue; const e = edgeOf(B, u, v); if (e < 0){ z = B.z; P = B; f = e; } } return {z, P, f}; }
/* the white itself: over 1 whole, 0 to 1 breaking up, under 0 bare soil and then the moor */
export function whiteAt(u, v){ const w = 5.7 + (u < 30 ? (30 - u)*.12 : 0) - Math.max(0, u - 40)*.42, side = w - Math.abs(v + .25 + Math.sin(u*.31)*.5), foot = (45.2 - u)*1.1; return Math.min(side, foot) + (vn(v*.9 + 20, u*.9) - .5)*2.2 + (vn(v*3, u*3 + 9) - .5)*.7; }
/* how deep the water is at a spot, in steps from its edge (0 out of the water): the shallows are for wading, past DEEP nobody goes */
export const DEEPS = .62;
export function waterAt(u, v){ const h = hillAt(u, v); if (h.P) return h.P.wet ? Math.min(-h.f - .12, (h.z - slopeAt(u, v))/5.7) : 0; for (const B of FOOTPOOLS){ const e = edgeOf(B, u, v); if (e < 0) return -e; } return 0; }
/* the warm beck that runs out of the foot pool and down the moor: its middle and half its width */
export const beckAt = u => [-1.9 - .3*(u - 43) + .5*Math.sin((u - 43)*.8), Math.min(.27 + .018*(u - 43) + .05*Math.sin(u*2.1), .5*(56 - u)/4)];
