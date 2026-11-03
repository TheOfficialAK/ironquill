/* A small ray caster for the start page's lit interiors and night scenes (iq-m5-088; the user, 3 Nov: B and C "should
   get the same treatment" as A, "nothing should read as flat or cartoonish"). The camera is A's oblique one (depth up and
   to the left); a pixel's ray runs into the scene along D. The scene is solids: boxes, ellipsoids and upright cylinders,
   each with a material (its colour, texture and relief from where it is hit, how glossy it is, whether it glows). Light
   comes from real sources (the hearth, candles, braziers, torches, the door's runes): each falls off softly with
   distance (near inverse-square, no rings) and casts soft shadows (a few rays to points round it); a dim ambient from
   the room or the night keeps the shade from going black (never pure black: the shadow colour is cool and dark).
   Light is banded a little, with an ordered dither between the bands, so the pixels read as pixel art and not as a
   smooth render. Built a band of rows at a time (a generator), so a frame never stalls. View only. */
import { Buf, mix, bayer, fbm } from './startkit.js';

export const D = (() => { const v = [.42, 1, -.5]; const n = Math.hypot(...v); return v.map(q => q/n); })();
/* the camera: world (x right, y away, z up) to the canvas, and back to a ray */
export const camera = (OX, OY, ZS) => ({OX, OY, ZS, P: (x, y, z) => [OX + ZS*(x - .42*y), OY - ZS*(z + .5*y)],
  ray: (sx, sy) => [(sx + .5 - OX)/ZS, 0, -(sy + .5 - OY)/ZS]});      // a point on the pixel's ray at y = 0

const EPS = 1e-4;
function hitBox(o, d, b){
  let t0 = -1e9, t1 = 1e9, ax = -1, sg = 0;
  for (let i = 0; i < 3; i++){ const lo = b.lo[i], hi = b.hi[i];
    if (Math.abs(d[i]) < 1e-9){ if (o[i] < lo || o[i] > hi) return null; continue; }
    let a = (lo - o[i])/d[i], c = (hi - o[i])/d[i], s = -1; if (a > c){ const q = a; a = c; c = q; s = 1; }
    if (a > t0){ t0 = a; ax = i; sg = s; } if (c < t1) t1 = c; if (t0 > t1) return null; }
  if (t1 < EPS) return null; const t = t0 > EPS ? t0 : t1; const n = [0, 0, 0]; if (ax >= 0) n[ax] = t0 > EPS ? sg : -sg; return {t, n}; }
function hitEll(o, d, e){
  const ox = (o[0] - e.c[0])/e.r[0], oy = (o[1] - e.c[1])/e.r[1], oz = (o[2] - e.c[2])/e.r[2], dx = d[0]/e.r[0], dy = d[1]/e.r[1], dz = d[2]/e.r[2];
  const A = dx*dx + dy*dy + dz*dz, B = 2*(ox*dx + oy*dy + oz*dz), C = ox*ox + oy*oy + oz*oz - 1, disc = B*B - 4*A*C; if (disc < 0) return null;
  const sq = Math.sqrt(disc); let t = (-B - sq)/(2*A); if (t < EPS) t = (-B + sq)/(2*A); if (t < EPS) return null;
  const px = o[0] + d[0]*t - e.c[0], py = o[1] + d[1]*t - e.c[1], pz = o[2] + d[2]*t - e.c[2];
  const n = [px/(e.r[0]*e.r[0]), py/(e.r[1]*e.r[1]), pz/(e.r[2]*e.r[2])], m = Math.hypot(...n); return {t, n: n.map(q => q/m)}; }
function hitCyl(o, d, c){      // upright: axis along z
  const ox = o[0] - c.c[0], oy = o[1] - c.c[1], A = d[0]*d[0] + d[1]*d[1]; let best = null;
  if (A > 1e-9){ const B = 2*(ox*d[0] + oy*d[1]), C = ox*ox + oy*oy - c.r*c.r, disc = B*B - 4*A*C;
    if (disc >= 0){ const sq = Math.sqrt(disc); for (const t of [(-B - sq)/(2*A), (-B + sq)/(2*A)]){ if (t < EPS) continue; const z = o[2] + d[2]*t; if (z >= c.z0 && z <= c.z1){ const px = ox + d[0]*t, py = oy + d[1]*t; best = {t, n: [px/c.r, py/c.r, 0]}; break; } } } }
  for (const [zc, nz] of [[c.z1, 1], [c.z0, -1]]){ if (Math.abs(d[2]) < 1e-9) continue; const t = (zc - o[2])/d[2]; if (t < EPS || (best && t >= best.t)) continue;
    const px = ox + d[0]*t, py = oy + d[1]*t; if (px*px + py*py <= c.r*c.r) best = {t, n: [0, 0, nz]}; }
  return best; }
const HIT = {box: hitBox, ell: hitEll, cyl: hitCyl};
/* the solids: S.box(x0, x1, y0, y1, z0, z1, mat), S.ell(cx, cy, cz, rx, ry, rz, mat), S.cyl(cx, cy, r, z0, z1, mat) */
export class Scene {
  constructor(){ this.prims = []; this.lights = []; }
  box(x0, x1, y0, y1, z0, z1, mat, o = {}){ const p = Object.assign({k: 'box', lo: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], hi: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], mat}, o); this.prims.push(p); return p; }
  ell(cx, cy, cz, rx, ry, rz, mat, o = {}){ const p = Object.assign({k: 'ell', c: [cx, cy, cz], r: [rx, ry, rz], lo: [cx - rx, cy - ry, cz - rz], hi: [cx + rx, cy + ry, cz + rz], mat}, o); this.prims.push(p); return p; }
  cyl(cx, cy, r, z0, z1, mat, o = {}){ const p = Object.assign({k: 'cyl', c: [cx, cy], r, z0, z1, lo: [cx - r, cy - r, z0], hi: [cx + r, cy + r, z1], mat}, o); this.prims.push(p); return p; }
  light(x, y, z, col, reach, o = {}){ this.lights.push(Object.assign({p: [x, y, z], col, reach, size: 1.2, shadow: true}, o)); }
  /* a prim with clip(point) is cut to a shape (an arch, a door in its frame): where clip says no, the ray goes on */
  nearest(o, d, list){ let best = null;
    for (const p of list || this.prims){ if (p.noHit) continue; const h = HIT[p.k](o, d, p); if (!h || (best && h.t >= best.t)) continue;
      if (p.clip && !p.clip(o[0] + d[0]*h.t, o[1] + d[1]*h.t, o[2] + d[2]*h.t)) continue; best = h; best.p = p; } return best; }
  blocked(o, to, self, list){ const d = [to[0] - o[0], to[1] - o[1], to[2] - o[2]], L = Math.hypot(...d), u = d.map(q => q/L);
    const x0 = Math.min(o[0], to[0]), x1 = Math.max(o[0], to[0]), y0 = Math.min(o[1], to[1]), y1 = Math.max(o[1], to[1]), z0 = Math.min(o[2], to[2]), z1 = Math.max(o[2], to[2]);
    for (const p of list || this.casters || this.prims){ if (p === self || p.hi[0] < x0 || p.lo[0] > x1 || p.hi[1] < y0 || p.lo[1] > y1 || p.hi[2] < z0 || p.lo[2] > z1) continue; const h = HIT[p.k](o, u, p); if (h && h.t < L - .3 && (!p.clip || p.clip(o[0] + u[0]*h.t, o[1] + u[1]*h.t, o[2] + u[2]*h.t))) return true; } return false; }
}
/* the render: a generator, a band of rows a step; returns the buffer and an object-id map (for seams and rim light) */
export function* render(S, cam, W, H, o = {}){
  const B = new Buf(W, H), ID = new Int16Array(W*H).fill(-1), amb = o.amb || [26, 22, 34], idOf = new Map(); S.prims.forEach((p, i) => idOf.set(p, i));
  const jit = [[0, 0, 0], [.8, .3, -.5], [-.6, -.5, .7], [.2, .9, .4]], soft = o.soft ?? 3, bands = o.bands ?? 10;
  S.casters = S.prims.filter(p => !p.noShadow);      // (what can throw a shadow: the room's floor and walls cannot, they stand behind everything)
  for (const Lt of S.lights){ const R = Lt.reach*3; Lt.casters = S.casters.filter(p => p.hi[0] > Lt.p[0] - R && p.lo[0] < Lt.p[0] + R && p.hi[1] > Lt.p[1] - R && p.lo[1] < Lt.p[1] + R && p.hi[2] > Lt.p[2] - R && p.lo[2] < Lt.p[2] + R); }      // (each light's own: a candle's few)
  const cand = [];
  // each prim's box on the canvas, so a pixel tries only what can cover it
  const rect = S.prims.map(p => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < 8; i++){ const q = cam.P(i & 1 ? p.hi[0] : p.lo[0], i & 2 ? p.hi[1] : p.lo[1], i & 4 ? p.hi[2] : p.lo[2]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return [x0 - 1, x1 + 1, y0 - 1, y1 + 1]; });
  for (let sy = 0; sy < H; sy++){
    const ri = []; for (let i = 0; i < S.prims.length; i++) if (rect[i][2] <= sy + 1 && rect[i][3] >= sy) ri.push(i);
    for (let sx = 0; sx < W; sx++){
      cand.length = 0; for (const i of ri) if (rect[i][0] <= sx + 1 && rect[i][1] >= sx) cand.push(S.prims[i]); if (!cand.length) continue;
      const r0 = cam.ray(sx, sy), org = [r0[0] - D[0]*400, r0[1] - D[1]*400, r0[2] - D[2]*400], h = S.nearest(org, D, cand); if (!h) continue;
      const pt = [org[0] + D[0]*h.t, org[1] + D[1]*h.t, org[2] + D[2]*h.t], P = h.p; if (o.only && !o.only.has(P)) continue;      // (a layer of only these: what stands in front of the people)
      let n = h.n; const M = P.mat(pt, n, P) || {}; if (M.n) n = M.n;      // relief: a material may bend the normal
      if (n[0]*D[0] + n[1]*D[1] + n[2]*D[2] > 0 && P.k !== 'box') n = n.map(q => -q);
      const base = M.c || [128, 128, 128];
      if (M.emit){ B.set(sx, sy, M.emit); ID[sy*W + sx] = idOf.get(P); continue; }
      let lr = amb[0], lg = amb[1], lb = amb[2], sr = 0, sg = 0, sb = 0;
      const sky = o.sky ? Math.max(0, n[2])*.5 + .5 : 1; lr *= sky; lg *= sky; lb *= sky;
      for (const Lt of S.lights){
        const lx = Lt.p[0] - pt[0], ly = Lt.p[1] - pt[1], lz = Lt.p[2] - pt[2], dist = Math.hypot(lx, ly, lz), u = [lx/dist, ly/dist, lz/dist];
        const ndl = n[0]*u[0] + n[1]*u[1] + n[2]*u[2]; if (ndl <= 0) continue;
        const att = 1/(1 + (dist/Lt.reach)**2); if (att < .01) continue;
        let vis = 1; if (Lt.shadow){ const from = [pt[0] + n[0]*.25, pt[1] + n[1]*.25, pt[2] + n[2]*.25], ns = Lt.size > 1 ? soft : 1; let k = 0; for (let j = 0; j < ns; j++){ const J = jit[j]; if (!S.blocked(from, [Lt.p[0] + J[0]*Lt.size, Lt.p[1] + J[1]*Lt.size, Lt.p[2] + J[2]*Lt.size], P, Lt.casters)) k++; } vis = k/ns; }
        if (!vis) continue; const e = ndl*att*vis;
        lr += Lt.col[0]*e; lg += Lt.col[1]*e; lb += Lt.col[2]*e;
        if (M.spec){ const hx = u[0] - D[0], hy = u[1] - D[1], hz = u[2] - D[2], hm = Math.hypot(hx, hy, hz), s = Math.pow(Math.max(0, (n[0]*hx + n[1]*hy + n[2]*hz)/hm), M.pow || 30)*M.spec*att*vis; sr += Lt.col[0]*s; sg += Lt.col[1]*s; sb += Lt.col[2]*s; } }
      // light in bands, dithered between them (pixel art, not a smooth render)
      const m = Math.max(lr, lg, lb, 1e-3)/255, q = Math.max(.04, Math.floor(m*bands + bayer(sx, sy))/bands)/m;
      B.set(sx, sy, [Math.min(255, base[0]*lr*q/255 + sr), Math.min(255, base[1]*lg*q/255 + sg), Math.min(255, base[2]*lb*q/255 + sb)]); ID[sy*W + sx] = idOf.get(P); }
    yield; }
  return {B, ID};
}
/* rim light: where an object's edge meets something further off and a light sits beyond it, the edge catches it */
export function rimFrom(B, ID, S, cam, col, a){ const W = B.w, Hh = B.h, fig = q => q >= 0 && S.prims[q].rim ? S.prims[q].fig : null;
  for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++){ const i = y*W + x, id = ID[i]; if (id < 0) continue; const p = S.prims[id]; if (!p.rim) continue;
    // only where the figure meets what lies behind it, on its upper edges (the light is beyond and above): a catch of light, never a ring
    if (fig(ID[i - W]) !== p.fig) B.tint(x, y, col, a); else if (fig(ID[i - 1]) !== p.fig || fig(ID[i + 1]) !== p.fig) B.tint(x, y, col, a*.35); } }

/* ---- materials ---- */
const H3 = (x, y, z, s = 0) => { let h = (Math.floor(x)*374761393 + Math.floor(y)*668265263 + Math.floor(z)*1442695041 + s*2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0)/4294967296; };
export const mat = {
  plain: (c, o = {}) => () => Object.assign({c}, o),
  /* coursed stone on a face: courses 5 high, blocks 6 to 11 long, each its own tone, mortar dark; a little relief */
  stone: (c, o = {}) => (p, n) => { const ax = Math.abs(n[0]) > .5 ? 1 : 0, top = Math.abs(n[2]) > .5, u = ax ? p[1] : p[0], v = top ? p[1] : p[2], ch = o.ch || 5, row = Math.floor(v/ch), len = (o.len || 8) + Math.floor(H3(row, 1, 2, o.s || 0)*4), su = u + H3(row, 2, 3, o.s || 0)*9, blk = Math.floor(su/len);
    const mort = (v - row*ch) < .7 || (su - blk*len) < .7; let k = .86 + H3(blk, row, 4, o.s || 0)*.24; if (mort) k *= .62; if (H3(blk, row, 5) < .1) k *= .85;
    return {c: [c[0]*k, c[1]*k, c[2]*k], spec: o.spec || .04, pow: 12}; },
  /* planks along x: their seams, grain, the odd darker board */
  planks: (c, o = {}) => (p) => { const w = o.w || 4, b = Math.floor(p[1]/w), seam = (p[1] - b*w) < .45, gr = .92 + .08*Math.sin(p[0]*1.7 + H3(b, 0, 0)*6) + (H3(b, 3, 3) < .2 ? -.12 : 0);
    const k = seam ? .55 : gr; return {c: [c[0]*k, c[1]*k, c[2]*k], spec: o.spec ?? .12, pow: 18}; },
  /* rough rock, its relief bent into the normal */
  rock: (c, o = {}) => (p, n) => { const top = Math.abs(n[2]) > .5, side = Math.abs(n[0]) > .5, u = side ? p[1] : p[0], v = top ? p[1] : p[2];      // the face's own plane
    const f = (a, b) => fbm(a*.06, b*.08, o.s || 5, 3)*2 + Math.abs(fbm(a*.03, b*.045, (o.s || 5) + 9, 2) - .5)*-2.4;      // lumps and the cracks between them
    const e = .9, f0 = f(u, v), du = (f(u + e, v) - f0)/e, dv = (f(u, v + e) - f0)/e, r = o.relief || .9, k = .8 + .25*f0*.5;
    const nn = top ? [n[0] - du*r*3, n[1] - dv*r*3, n[2]] : side ? [n[0], n[1] - du*r*3, n[2] - dv*r*3] : [n[0] - du*r*3, n[1], n[2] - dv*r*3], m = Math.hypot(...nn);
    return {c: [c[0]*k, c[1]*k, c[2]*k], n: nn.map(q => q/m), spec: .06, pow: 10}; },
  metal: (c, o = {}) => () => ({c, spec: o.spec ?? .7, pow: o.pow ?? 40}),
  cloth: (c, o = {}) => (p) => { const k = .92 + .08*Math.sin((p[0] + p[2])*1.3) + (H3(p[0]*2, p[1]*2, p[2]*2) - .5)*.06; return {c: [c[0]*k, c[1]*k, c[2]*k], spec: .03, pow: 8}; },
  skin: (c) => () => ({c, spec: .12, pow: 14}),
  glow: (c) => () => ({emit: c}),
};
export { mix };
