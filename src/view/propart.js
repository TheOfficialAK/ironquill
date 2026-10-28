/* Street furniture and yard things drawn in 3D (iq-m5-019): fountains, market crosses, statues, wells, troughs, the
   pillory and the gallows, carts, haywains and wagons (wheels in perspective, horses in harness when they move), the
   docks' cranes, dovecotes, beehives, kennels, privies and sheds, hedges, low walls and the lychgate, headstones and
   yews, fruit trees, wall towers and a windmill; inside, a baker's oven and bread racks, a tailor's dress forms and
   cloth, a spa's pools. Each is a handful of solids (boxes and slabs as planes, cylinders and cones, rods at any angle,
   ellipsoids) ray-cast once into its own small canvas, lit from the same side as the buildings (view/buildart.js) with
   a pixel-art ramp, outlined, with its own soft shadow on the ground; then cached by kind and variant. The ground's
   own art (vegetable rows, crops, flower beds, gravel) is painted the same way into flat decals. Cosmetic only. */
import { hashSeed } from '../sim/rng.js';

const TW = 16, TH = 8, K = 19.6;                  // K: a tile's length in z pixels, so round things stay round
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const pack = (r, g, b, a) => (((a == null ? 255 : a) << 24) | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
const hh = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul((c | 0) + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* ------------------------------------------------------------------ materials: five tones, light to dark, and a texture */
const R5 = (...h) => h.map(hexRGB);
const MAT = {
  stone: {r: R5('#e2d8c2', '#cdc0a6', '#b2a68c', '#938770', '#6e6452'), tex: 'block'}, pale: {r: R5('#f2ecde', '#e0d8c6', '#c8bea8', '#a89e88', '#80786a'), tex: 'block'},
  marble: {r: R5('#ffffff', '#eeeef2', '#d8d8e2', '#b4b4c4', '#868698')}, dark: {r: R5('#9a94a0', '#837d8b', '#6e6878', '#585262', '#3c3644'), tex: 'block'},
  bronze: {r: R5('#a8d8bc', '#7cbc9c', '#5c9a7e', '#457a62', '#2e5444')}, gold: {r: R5('#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14')},
  wood: {r: R5('#c49a6a', '#a87e50', '#8a643c', '#6c4c2c', '#46301a'), tex: 'grain'}, oak: {r: R5('#a8805a', '#8c6644', '#704e32', '#563a24', '#36240e'), tex: 'grain'},
  grey: {r: R5('#c8c0b4', '#ada69a', '#918a80', '#757068', '#524e48'), tex: 'grain'}, iron: {r: R5('#a4a8b4', '#7c808c', '#5c606c', '#444852', '#2a2c34')},
  water: {r: R5('#c8eaff', '#7cc0ec', '#4c98d0', '#3a78b0', '#2a5a8c'), tex: 'water'}, dwater: {r: R5('#6a8ab0', '#4a6a90', '#3a5678', '#2c4460', '#1e3048')},
  hay: {r: R5('#f4dc8a', '#e2c26a', '#c8a44e', '#a6843a', '#7c6028'), tex: 'straw'}, straw: {r: R5('#e8c87a', '#d4ae5c', '#b89244', '#957234', '#6c5024'), tex: 'bands'},
  canvas: {r: R5('#fbf6e8', '#efe6cc', '#ddd0b0', '#c2b28e', '#988a6a')}, thatch: {r: R5('#e4c87e', '#ccac62', '#b4944e', '#94763c', '#6c5428'), tex: 'straw'},
  tile: {r: R5('#e08a66', '#c86c4e', '#ac563c', '#8c442e', '#62301e'), tex: 'tiles'}, slate: {r: R5('#98a2b6', '#7a8498', '#646e84', '#505870', '#363c50'), tex: 'tiles'},
  leaf: {r: R5('#9cd070', '#74b04e', '#56903a', '#3e722c', '#284e1e'), tex: 'leaf'}, yew: {r: R5('#5e9a5a', '#447e46', '#326436', '#244c2a', '#16341c'), tex: 'leaf'},
  hedge: {r: R5('#86c064', '#64a048', '#4c8238', '#38662a', '#244a1c'), tex: 'leaf'}, blossom: {r: R5('#ffffff', '#fbe4ee', '#f2c4d8', '#d89ab4', '#a86a88'), tex: 'leaf'},
  turf: {r: R5('#7aa85a', '#62904a', '#4e783c', '#3e602e', '#2c4420'), tex: 'leaf'}, earth: {r: R5('#a88a64', '#8e704e', '#76593c', '#5c442c', '#3e2c1c'), tex: 'soil'}, grass: {r: R5('#a8d47c', '#86b85c', '#6a9a46', '#527a36', '#3a5626')},
  brick: {r: R5('#dc9878', '#c47a5c', '#a86248', '#8a4e3a', '#5e3226'), tex: 'brick'}, plaster: {r: R5('#f6eedc', '#eadfc6', '#d8caa8', '#bcae8a', '#92866a')},
  rope: {r: R5('#e2cc9a', '#c8ae78', '#a68c5a', '#846c42', '#5a4a2c')}, leather: {r: R5('#a06a44', '#844f30', '#683c22', '#4e2c18', '#321a0e')},
  bread: {r: R5('#f4c47a', '#dca058', '#c07e3c', '#9a5e2a', '#6a3e1a')}, fire: {r: R5('#fff6c0', '#ffd860', '#ffa030', '#e86020', '#a03010'), glow: 1},
  soot: {r: R5('#4a4450', '#3a3440', '#2c2832', '#201c26', '#141018')}, red: {r: R5('#f08070', '#d0584c', '#a83c36', '#802a28', '#561a1a')},
  blue: {r: R5('#8ab4e8', '#5e8ccc', '#4670ac', '#34568a', '#223c64')}, green: {r: R5('#9ad07a', '#6eaa56', '#50883e', '#3a6a2e', '#26481e')},
  ochre: {r: R5('#f2d07a', '#d8ae54', '#b88c3a', '#94702c', '#684c1c')}, purple: {r: R5('#c4a0e8', '#9c78c8', '#7a5aa6', '#5c4282', '#3c2a58')},
  cream: {r: R5('#fffaf0', '#f2ead8', '#ded2b8', '#c2b494', '#9a8c6e')}, black: {r: R5('#6a6474', '#4e4858', '#3a3644', '#2a2632', '#1a1620')},
  bay: {r: R5('#c4865a', '#a46a42', '#86522e', '#683c20', '#442612')}, chestnut: {r: R5('#e0a068', '#c4824a', '#a46634', '#824c24', '#583216')},
  dapple: {r: R5('#f2f0ec', '#dad6d0', '#bcb8b2', '#9a96a0', '#6e6a74'), tex: 'dapple'}, mane: {r: R5('#6a5040', '#4e3a2c', '#3a2a1e', '#281c12', '#18100a')},
  skin: {r: R5('#f6d2b0', '#e2b28c', '#c4906a', '#9c6c4c', '#6a4630')}, cabbage: {r: R5('#c8f09a', '#9ad070', '#74b04e', '#56903a', '#3a6a28'), tex: 'leaf'},
  apple: {r: R5('#ff9a7a', '#e85a48', '#c43a34', '#962a28', '#641a1a')}, flowers: {r: R5('#9ad070', '#74b04e', '#56903a', '#3e722c', '#284e1e'), tex: 'flowers'},
  pumpkin: {r: R5('#ffc070', '#f09a3a', '#d07a24', '#a45a1a', '#703c10')}, cloth: {r: R5('#f6eedc', '#eadfc6', '#d8caa8', '#bcae8a', '#92866a')}};
const FLOWERS = ['#f25a6a', '#f2d266', '#ffffff', '#e86aa8', '#9a6ae8', '#f29a4a', '#6ab0f2'].map(hexRGB);

/* ------------------------------------------------------------------ the solids (x, y in tiles, z in pixels) */
const V = (x, y, z) => [x*K, y*K, z];
/* a convex solid from planes n.p <= d (metric), with its bounding box (tiles, px) */
function polyOf(planes, bb, m, o){ return Object.assign({k: 'poly', pl: planes, bb, m}, o || {}); }
export function box(x0, y0, z0, x1, y1, z1, m, o){ return polyOf([[1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [0, 1, 0, y1*K], [0, -1, 0, -y0*K], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, y0, z0, x1, y1, z1], m, o); }
/* a gable roof (or any ridged prism): eaves at z0 along the long sides, the ridge at z1 along axis ax */
function gable(x0, y0, x1, y1, z0, z1, ax, m, o){
  const pl = [[0, 0, -1, -z0]];
  if (ax === 'x'){ const ym = (y0 + y1)/2*K, hw = (y1 - y0)/2*K, rs = (z1 - z0); const n1 = norm3([0, rs, hw]), n2 = norm3([0, -rs, hw]);
    pl.push([1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [n1[0], n1[1], n1[2], n1[1]*ym + n1[2]*z1], [n2[0], n2[1], n2[2], n2[1]*ym + n2[2]*z1]); }
  else { const xm = (x0 + x1)/2*K, hw = (x1 - x0)/2*K, rs = (z1 - z0); const n1 = norm3([rs, 0, hw]), n2 = norm3([-rs, 0, hw]);
    pl.push([0, 1, 0, y1*K], [0, -1, 0, -y0*K], [n1[0], n1[1], n1[2], n1[0]*xm + n1[2]*z1], [n2[0], n2[1], n2[2], n2[0]*xm + n2[2]*z1]); }
  return polyOf(pl, [x0, y0, z0, x1, y1, z1], m, o); }
/* a lean-to roof sloping down towards +dir */
function pent(x0, y0, x1, y1, zHi, zLo, ax, m, o){ const t = 2; let n;
  if (ax === 'y'){ n = norm3([0, zHi - zLo, (y1 - y0)*K]); return polyOf([[1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [0, 1, 0, y1*K], [0, -1, 0, -y0*K], [0, 0, -1, -(zLo - t)], [n[0], n[1], n[2], n[1]*y0*K + n[2]*zHi]], [x0, y0, zLo - t, x1, y1, zHi], m, o); }
  n = norm3([zHi - zLo, 0, (x1 - x0)*K]); return polyOf([[1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [0, 1, 0, y1*K], [0, -1, 0, -y0*K], [0, 0, -1, -(zLo - t)], [n[0], n[1], n[2], n[0]*x0*K + n[2]*zHi]], [x0, y0, zLo - t, x1, y1, zHi], m, o); }
/* an upright prism with n sides (an octagonal basin, steps, a tower), radius r (tiles) */
function prismN(cx, cy, r, z0, z1, m, n, o){ n = n || 8; const pl = [[0, 0, 1, z1], [0, 0, -1, -z0]];
  for (let k = 0; k < n; k++){ const a = (k + .5)/n*Math.PI*2, nx = Math.cos(a), ny = Math.sin(a); pl.push([nx, ny, 0, (nx*cx + ny*cy)*K + r*K*Math.cos(Math.PI/n)]); }
  return polyOf(pl, [cx - r, cy - r, z0, cx + r, cy + r, z1], m, o); }
/* an oriented box: centre c (tiles, px), unit axes u, v, w (metric) and half sizes (metric) */
function obox(c, u, v, w, hu, hv, hw, m, o){ const C = V(...c), pl = [];
  for (const [a, h] of [[u, hu], [v, hv], [w, hw]]){ const d = a[0]*C[0] + a[1]*C[1] + a[2]*C[2]; pl.push([a[0], a[1], a[2], d + h], [-a[0], -a[1], -a[2], -d + h]); }
  const e = Math.abs(u[0])*hu + Math.abs(v[0])*hv + Math.abs(w[0])*hw, f = Math.abs(u[1])*hu + Math.abs(v[1])*hv + Math.abs(w[1])*hw, g = Math.abs(u[2])*hu + Math.abs(v[2])*hv + Math.abs(w[2])*hw;
  return polyOf(pl, [c[0] - e/K, c[1] - f/K, c[2] - g, c[0] + e/K, c[1] + f/K, c[2] + g], m, o); }
/* an upright cone or cylinder (r0 at z0, r1 at z1, tiles) */
export function cone(cx, cy, r0, r1, z0, z1, m, o){ const r = Math.max(r0, r1); return Object.assign({k: 'cone', cx: cx*K, cy: cy*K, r0: r0*K, r1: r1*K, z0, z1, bb: [cx - r, cy - r, z0, cx + r, cy + r, z1], m}, o || {}); }
export const cyl = (cx, cy, r, z0, z1, m, o) => cone(cx, cy, r, r, z0, z1, m, o);
/* an ellipsoid (rx, ry tiles, rz px) */
export function ell(cx, cy, cz, rx, ry, rz, m, o){ return Object.assign({k: 'ell', c: V(cx, cy, cz), r: [rx*K, ry*K, rz], bb: [cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz], m}, o || {}); }
/* a rod from p to q (tiles, tiles, px) of radius r (px) */
export function rod(p, q, r, m, o){ const P = V(...p), Q = V(...q), a = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], L = Math.hypot(...a), rt = r/K;
  return Object.assign({k: 'rod', p: P, a: a.map(v => v/L), L, r, bb: [Math.min(p[0], q[0]) - rt, Math.min(p[1], q[1]) - rt, Math.min(p[2], q[2]) - r, Math.max(p[0], q[0]) + rt, Math.max(p[1], q[1]) + rt, Math.max(p[2], q[2]) + r], m}, o || {}); }
const sph = (x, y, z, r, m, o) => ell(x, y, z, r/K, r/K, r, m, o);
function norm3(v){ const l = Math.hypot(...v) || 1; return [v[0]/l, v[1]/l, v[2]/l]; }

/* where a ray O + tD meets a solid: [t0, t1, n0, n1] (entry and exit, outward normals) or null */
function hit(s, O, D){
  switch (s.k){
    case 'poly': { let t0 = -1e9, t1 = 1e9, n0 = null, n1 = null;
      for (const p of s.pl){ const dn = p[0]*D[0] + p[1]*D[1] + p[2]*D[2], num = p[3] - (p[0]*O[0] + p[1]*O[1] + p[2]*O[2]);
        if (Math.abs(dn) < 1e-9){ if (num < 0) return null; continue; }
        const t = num/dn; if (dn > 0){ if (t < t1){ t1 = t; n1 = p; } } else if (t > t0){ t0 = t; n0 = p; }
        if (t0 > t1) return null; }
      return [t0, t1, n0, n1]; }
    case 'ell': { const c = s.c, r = s.r, ox = (O[0] - c[0])/r[0], oy = (O[1] - c[1])/r[1], oz = (O[2] - c[2])/r[2], dx = D[0]/r[0], dy = D[1]/r[1], dz = D[2]/r[2];
      const A = dx*dx + dy*dy + dz*dz, B = 2*(ox*dx + oy*dy + oz*dz), C = ox*ox + oy*oy + oz*oz - 1, q = B*B - 4*A*C; if (q < 0) return null;
      const sq = Math.sqrt(q), t0 = (-B - sq)/(2*A), t1 = (-B + sq)/(2*A), nn = t => { const x = O[0] + t*D[0] - c[0], y = O[1] + t*D[1] - c[1], z = O[2] + t*D[2] - c[2]; return norm3([x/(r[0]*r[0]), y/(r[1]*r[1]), z/(r[2]*r[2])]); };
      return [t0, t1, nn(t0), nn(t1)]; }
    case 'rod': { const a = s.a, wx = O[0] - s.p[0], wy = O[1] - s.p[1], wz = O[2] - s.p[2], da = D[0]*a[0] + D[1]*a[1] + D[2]*a[2], wa = wx*a[0] + wy*a[1] + wz*a[2];
      const dx = D[0] - da*a[0], dy = D[1] - da*a[1], dz = D[2] - da*a[2], px = wx - wa*a[0], py = wy - wa*a[1], pz = wz - wa*a[2];
      const A = dx*dx + dy*dy + dz*dz, B = 2*(px*dx + py*dy + pz*dz), C = px*px + py*py + pz*pz - s.r*s.r;
      let t0, t1, n0 = 'side', n1 = 'side';
      if (A < 1e-9){ if (C > 0) return null; t0 = -1e9; t1 = 1e9; } else { const q = B*B - 4*A*C; if (q < 0) return null; const sq = Math.sqrt(q); t0 = (-B - sq)/(2*A); t1 = (-B + sq)/(2*A); }
      if (Math.abs(da) > 1e-9){ let ta = -wa/da, tb = (s.L - wa)/da, na = [-a[0], -a[1], -a[2]], nb = a; if (ta > tb){ [ta, tb] = [tb, ta]; [na, nb] = [nb, na]; }
        if (ta > t0){ t0 = ta; n0 = na; } if (tb < t1){ t1 = tb; n1 = nb; } }
      else if (wa < 0 || wa > s.L) return null;
      if (t0 > t1) return null;
      const side = t => { const x = wx + t*D[0], y = wy + t*D[1], z = wz + t*D[2], h = x*a[0] + y*a[1] + z*a[2]; return norm3([x - h*a[0], y - h*a[1], z - h*a[2]]); };
      return [t0, t1, n0 === 'side' ? side(t0) : n0, n1 === 'side' ? side(t1) : n1]; }
    case 'cone': { const b = (s.r1 - s.r0)/(s.z1 - s.z0), hx = O[0] - s.cx, hy = O[1] - s.cy, e = s.r0 + b*(O[2] - s.z0), g = b*D[2];
      const A = D[0]*D[0] + D[1]*D[1] - g*g, B = 2*(hx*D[0] + hy*D[1]) - 2*e*g, C = hx*hx + hy*hy - e*e;
      const za = (s.z0 - O[2])/D[2], zb = (s.z1 - O[2])/D[2];
      const nr = t => { const x = hx + t*D[0], y = hy + t*D[1], R = e + g*t; return norm3([x, y, -R*b]); };
      let lo, hi, nlo, nhi;
      if (Math.abs(A) < 1e-9){ if (Math.abs(B) < 1e-9){ if (C > 0) return null; lo = za; hi = zb; nlo = [0, 0, -1]; nhi = [0, 0, 1]; }
        else { const r = -C/B; if (B > 0){ lo = za; nlo = [0, 0, -1]; hi = Math.min(zb, r); nhi = hi === zb ? [0, 0, 1] : nr(r); } else { lo = Math.max(za, r); nlo = lo === za ? [0, 0, -1] : nr(r); hi = zb; nhi = [0, 0, 1]; } } }
      else { const q = B*B - 4*A*C;
        if (A > 0){ if (q < 0) return null; const sq = Math.sqrt(q), s1 = (-B - sq)/(2*A), s2 = (-B + sq)/(2*A);
          lo = Math.max(za, s1); nlo = lo === za ? [0, 0, -1] : nr(s1); hi = Math.min(zb, s2); nhi = hi === zb ? [0, 0, 1] : nr(s2); }
        else { if (q < 0){ lo = za; hi = zb; nlo = [0, 0, -1]; nhi = [0, 0, 1]; }
          else { const sq = Math.sqrt(q), s1 = (-B + sq)/(2*A), s2 = (-B - sq)/(2*A);         // A < 0: outside (s1, s2) is inside the cone
            if (zb >= s2){ lo = Math.max(s2, za); nlo = lo === za ? [0, 0, -1] : nr(s2); hi = zb; nhi = [0, 0, 1]; }
            else if (za <= s1){ lo = za; nlo = [0, 0, -1]; hi = Math.min(s1, zb); nhi = hi === zb ? [0, 0, 1] : nr(s1); } else return null; } } }
      if (lo > hi) return null; return [lo, hi, nlo, nhi]; }
  }
  return null;
}
/* the side of solid s a ray from the viewer sees: the largest t inside it (and not in any of its cuts) and the normal there */
function seen(s, O, D){
  const H = hit(s, O, D); if (!H) return null; let [a0, t, , n] = H;
  if (s.cut) for (let guard = 0; guard < 6; guard++){ let moved = false;
    for (const c of s.cut){ const C = hit(c, O, D); if (C && C[0] < t - 1e-6 && C[1] >= t - 1e-6){ t = C[0]; n = C[2] ? [-C[2][0], -C[2][1], -C[2][2]] : n; moved = true; } }
    if (t < a0) return null; if (!moved) break; }
  return [t, n];
}

/* ------------------------------------------------------------------ painting */
const LS = norm3([-K/24, -.3*K/24, 1]);          // towards the sun: shadows fall the way the buildings' do (view/world.js)
function shade(n){ return Math.max(.5, Math.min(1.1, .7 + .3*n[1] + .1*n[0] + .32*n[2])); }
function texIdx(m, x, y, z, n, i, sd){
  switch (m.tex){
    case 'block': { if (Math.abs(n[2]) > .7){ const u = x*16, v = y*16; return ((u | 0) % 7 === 0 || (v | 0) % 7 === 0) ? i + 1 : hh(u/7 | 0, v/7 | 0, sd) < .25 ? i + (i < 2 ? 1 : 0) : i; }
      const u = (x + y)*16, c = Math.floor(z/5), off = (c & 1)*4; if (z % 5 < .9 || (u + off) % 8 < .9) return i + 1; return hh((u + off)/8 | 0, c, sd) < .2 ? Math.max(0, i - 1) : i; }
    case 'grain': { const u = Math.abs(n[2]) > .7 ? x*16 + y*3 : (x + y)*3 + z*.15; return hh(Math.floor(u), Math.floor(z/3) + (n[2] > .7 ? Math.floor(y*16/3) : 0), sd) < .16 ? i + 1 : i; }
    case 'straw': { const k = hh(Math.floor((x - y)*16/2), Math.floor(z/2 + (x + y)*4), sd); return k < .22 ? i + 1 : k > .9 ? Math.max(0, i - 1) : i; }
    case 'bands': return Math.floor(z/3) % 2 ? i + 1 : i;
    case 'tiles': { const c = Math.floor(z/3); return z % 3 < .8 ? i + 1 : hh(Math.floor((x - y)*16/5 + (c & 1)*.5), c, sd) < .2 ? i + 1 : i; }
    case 'leaf': { const k = hh(Math.floor(x*16/2), Math.floor(y*16/2), Math.floor(z/2)); return k < .2 ? i + 1 : k > .86 ? Math.max(0, i - 1) : i; }
    case 'soil': return hh(Math.floor(x*16), Math.floor(y*16), Math.floor(z)) < .2 ? i + 1 : i;
    case 'brick': { const c = Math.floor(z/3), u = (x + y)*16 + (c & 1)*3; return z % 3 < .8 || u % 6 < .8 ? i + 1 : i; }
    case 'water': { const k = hh(Math.floor(x*16/3), Math.floor(y*16), 7); return k < .08 ? 0 : k < .3 ? Math.max(1, i - 1) : i; }
    case 'dapple': return hh(Math.floor(x*16/2), Math.floor(z/2), sd) < .25 ? i + 1 : i;
  }
  return i;
}
/* paints a model (a list of solids over a w x h footprint) into a canvas, with its strips for depth sorting, its shadow
   and the points its water jets and smoke come from */
export function paintModel(md){
  const S = md.solids, fw = md.w, fh = md.h, sd = md.seed || 1;
  // the screen box: every solid's corners, projected
  let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9, hz = 0;
  const proj = (x, y, z) => [(x - y)*TW, (x + y)*TH - z];
  for (const s of S){ s.sb = [1e9, 1e9, -1e9, -1e9]; const b = s.bb; hz = Math.max(hz, b[5]);
    for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]){ const [u, v] = proj(x, y, z); s.sb[0] = Math.min(s.sb[0], u); s.sb[1] = Math.min(s.sb[1], v); s.sb[2] = Math.max(s.sb[2], u); s.sb[3] = Math.max(s.sb[3], v); }
    X0 = Math.min(X0, s.sb[0]); Y0 = Math.min(Y0, s.sb[1]); X1 = Math.max(X1, s.sb[2]); Y1 = Math.max(Y1, s.sb[3]); }
  const OX = Math.floor(X0) - 2, OY = Math.floor(Y0) - 2, CW = Math.ceil(X1) - OX + 3, CH = Math.ceil(Y1) - OY + 3;
  const N = CW*CH, T = new Float32Array(N).fill(-1e9), id = new Int16Array(N).fill(-1), NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N);
  const D = [K/2, K/2, 8];
  for (let si = 0; si < S.length; si++){ const s = S[si];
    for (let py = Math.max(0, Math.floor(s.sb[1] - OY)); py <= Math.min(CH - 1, Math.ceil(s.sb[3] - OY)); py++)
      for (let px = Math.max(0, Math.floor(s.sb[0] - OX)); px <= Math.min(CW - 1, Math.ceil(s.sb[2] - OX)); px++){
        const sx = px + .5 + OX, sy = py + .5 + OY, O = [K*sx/32, -K*sx/32, -sy], r = seen(s, O, D); if (!r) continue;
        const i = py*CW + px; if (r[0] <= T[i]) continue; T[i] = r[0]; id[i] = si; NX[i] = r[1][0]; NY[i] = r[1][1]; NZ[i] = r[1][2]; } }
  // colour: light, the sun's shadow from the model's own parts, the material's tones and texture
  const sun = (P) => { for (const s of S){ if (s.noShadow) continue; const H = hit(s, P, LS); if (H && H[1] > .8 && H[0] < 1e8) return true; } return false; };
  const buf = new Uint32Array(N), lvl = new Int8Array(N).fill(-1);
  for (let i = 0; i < N; i++){ if (id[i] < 0) continue; const s = S[id[i]], m = MAT[s.m] || MAT.stone, px = i % CW, py = (i / CW) | 0, t = T[i];
    const sx = px + .5 + OX, sy = py + .5 + OY, P = [K*sx/32 + t*D[0], -K*sx/32 + t*D[1], -sy + t*D[2]], n = [NX[i], NY[i], NZ[i]];
    if (m.glow){ const k = hh(px, py, 3); buf[i] = pack(...m.r[k < .3 ? 0 : k < .7 ? 1 : 2]); lvl[i] = 0; continue; }
    let f = shade(n); if (!s.noSelf && (n[0]*LS[0] + n[1]*LS[1] + n[2]*LS[2] < .05 || sun([P[0] + n[0]*.6, P[1] + n[1]*.6, P[2] + n[2]*.6]))) f *= .8;
    let li = f > 1.03 ? 0 : f > .93 ? 1 : f > .8 ? 2 : f > .66 ? 3 : 4;
    const x = P[0]/K, y = P[1]/K, z = P[2];
    if (m.tex === 'flowers' && n[2] > .6 && hh(Math.floor(x*16), Math.floor(y*16), 11) < .42){ const c = FLOWERS[Math.floor(hh(Math.floor(x*16/2), Math.floor(y*16/2), 5)*FLOWERS.length)]; buf[i] = pack(c[0]*(li < 2 ? 1 : .82), c[1]*(li < 2 ? 1 : .82), c[2]*(li < 2 ? 1 : .82)); lvl[i] = li; continue; }
    if (s.dots && hh(Math.floor(x*16/1.5), Math.floor(y*16/1.5) + Math.floor(z/1.5)*7, 13) < s.dots[1]){ const c = MAT[s.dots[0]].r[li < 2 ? 1 : 2]; buf[i] = pack(...c); lvl[i] = li; continue; }
    li = Math.max(0, Math.min(4, texIdx(m, x, y, z, n, li, sd))); lvl[i] = li; buf[i] = pack(...m.r[li]); }
  // the outline: the edge of the silhouette darkest, a nearer part's edge over a farther one a step darker
  const out = new Uint32Array(buf);
  for (let i = 0; i < N; i++){ if (id[i] < 0) continue; const px = i % CW, py = (i / CW) | 0, m = MAT[S[id[i]].m] || MAT.stone;
    if (m.glow || S[id[i]].noLine) continue;
    let edge = false, step = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const x = px + dx, y = py + dy; if (x < 0 || y < 0 || x >= CW || y >= CH){ edge = true; continue; } const j = y*CW + x;
      if (id[j] < 0) edge = true; else if (T[j] - T[i] > .3 && (dy < 0 || dx < 0)) step = true; }
    if (edge){ const c = m.r[4]; out[i] = pack(c[0]*.72, c[1]*.72, c[2]*.78 + 6); }
    else if (step){ const c = m.r[Math.min(4, lvl[i] + 2)]; out[i] = pack(...c); } }
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const q = cv.getContext('2d'), im = q.createImageData(CW, CH); new Uint32Array(im.data.buffer).set(out); q.putImageData(im, 0, 0);
  // the strips (as buildings: a tile-column wide, each sorted at its front-most footprint tile)
  const strips = [];
  for (let sx = 0; sx < CW; sx += TW){ let y0 = CH, y1 = -1; for (let x = sx; x < Math.min(CW, sx + TW); x++) for (let y = 0; y < CH; y++) if (out[y*CW + x]){ if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (y1 < 0) continue; const k = Math.max(-fh, Math.min(fw - 1, Math.round((sx + OX)/TW)));
    let best = -1e9; for (const d of [k, k + 1]){ const j = Math.min(fh - 1, fw - 1 - d); if (j >= Math.max(0, -d)) best = Math.max(best, 2*j + d); }
    if (best < -1e8) best = fw + fh - 2; strips.push({x: sx, y0, y1: y1 + 1, k: best + 1}); }
  // its shadow on the ground (drawn under everything that stands)
  let sh = null;
  if (!md.noShadow){ const reach = hz/24 + .2, gx0 = -.1, gy0 = -.1, gx1 = fw + reach + .3, gy1 = fh + reach*.3 + .3;
    const corners = [[gx0, gy0], [gx1, gy0], [gx0, gy1], [gx1, gy1]].map(([x, y]) => proj(x, y, 0));
    const SX0 = Math.floor(Math.min(...corners.map(c => c[0]))), SX1 = Math.ceil(Math.max(...corners.map(c => c[0]))), SY0 = Math.floor(Math.min(...corners.map(c => c[1]))), SY1 = Math.ceil(Math.max(...corners.map(c => c[1])));
    const sw = SX1 - SX0, shh = SY1 - SY0, sb = new Uint32Array(sw*shh); let any = false; const SC = pack(20, 16, 34, 64);
    for (let py = 0; py < shh; py++) for (let px = 0; px < sw; px++){ const sx = px + .5 + SX0, sy = py + .5 + SY0, s = sy/8, x = (s + sx/16)/2, y = (s - sx/16)/2;
      if (x < gx0 || y < gy0 || x > gx1 || y > gy1) continue;
      const G = [x*K, y*K, .5]; for (const s2 of S){ if (s2.noShadow) continue; const H = hit(s2, G, LS); if (H && H[1] > 0 && H[0] < 1e8 && s2.bb[5] > 1){ sb[py*sw + px] = SC; any = true; break; } } }
    if (any){ const c2 = document.createElement('canvas'); c2.width = sw; c2.height = shh; const q2 = c2.getContext('2d'), im2 = q2.createImageData(sw, shh); new Uint32Array(im2.data.buffer).set(sb); q2.putImageData(im2, 0, 0); sh = {cv: c2, ox: SX0, oy: SY0}; } }
  const P2 = (x, y, z) => { const [u, v] = proj(x, y, z); return [Math.round(u - OX), Math.round(v - OY)]; };
  return {cv, ox: OX, oy: OY, cw: CW, ch: CH, strips, sh, glass: [], winRects: [], chim: (md.chim || []).map(([x, y, z, k]) => [...P2(x, y, z), k]), jets: (md.jets || []).map(([x, y, z, k, r]) => [...P2(x, y, z), k, r || 0]),
    ridges: (md.perch || []).map(([x0, y0, z0, x1, y1, z1]) => [...P2(x0, y0, z0), ...P2(x1, y1, z1)]), px: CW*CH, w: fw, h: fh, hz, obj: true};
}

/* ------------------------------------------------------------------ the models */
const swapXY = s => {         // the same thing turned a quarter (x and y swapped), for things that lie along a street either way
  const t = Object.assign({}, s); t.bb = [s.bb[1], s.bb[0], s.bb[2], s.bb[4], s.bb[3], s.bb[5]];
  if (s.k === 'poly') t.pl = s.pl.map(p => [p[1], p[0], p[2], p[3]]);
  else if (s.k === 'cone'){ t.cx = s.cy; t.cy = s.cx; }
  else if (s.k === 'ell'){ t.c = [s.c[1], s.c[0], s.c[2]]; t.r = [s.r[1], s.r[0], s.r[2]]; }
  else if (s.k === 'rod'){ t.p = [s.p[1], s.p[0], s.p[2]]; t.a = [s.a[1], s.a[0], s.a[2]]; }
  if (s.cut) t.cut = s.cut.map(swapXY); return t; };
/* a wheel standing upright, its axle along ax ('x' or 'y'), centre (cx, cy) on the ground, radius r px */
function wheel(cx, cy, r, ax, m, out){ const t = .09, [dx, dy] = ax === 'x' ? [t, 0] : [0, t];
  out.push(rod([cx - dx, cy - dy, r], [cx + dx, cy + dy, r], r, m || 'oak', {cut: [rod([cx - dx*2, cy - dy*2, r], [cx + dx*2, cy + dy*2, r], r - 2, 'oak')]}));
  for (let k = 0; k < 4; k++){ const a = k*Math.PI/4 + .3, ux = Math.cos(a)*(r - 1), uz = Math.sin(a)*(r - 1); const p = ax === 'x' ? [cx, cy - uz/K, r - ux] : [cx - uz/K, cy, r - ux], q = ax === 'x' ? [cx, cy + uz/K, r + ux] : [cx + uz/K, cy, r + ux]; out.push(rod(p, q, .8, 'oak', {noLine: true})); }
  out.push(rod([cx - dx*1.6, cy - dy*1.6, r], [cx + dx*1.6, cy + dy*1.6, r], 1.6, 'iron')); }
/* a horse standing along +x (head at +x), feet on the ground at x0..x0 + 1.5, centred on y; frame swings its legs */
function horse(x0, y, coat, frame, out){ const H = 22, L = 1.35, mx = x0 + L/2, sw = frame ? 3 : -3;
  out.push(ell(mx, y, H, L*.48, .26, 7.5, coat));                                              // the body
  out.push(ell(x0 + L*.92, y, H + 8, .2, .15, 7, coat), rod([x0 + L*.8, y, H + 3], [x0 + L*1.02, y, H + 13], 4.2, coat));        // the neck
  out.push(ell(x0 + L*1.12, y, H + 11, .24, .1, 3.6, coat), ell(x0 + L*1.2, y, H + 9, .1, .08, 2.6, coat));                    // the head and muzzle
  out.push(rod([x0 + L*1.04, y - .06, H + 15], [x0 + L*1.06, y - .06, H + 17], 1, coat), rod([x0 + L*1.04, y + .06, H + 15], [x0 + L*1.06, y + .06, H + 17], 1, coat));   // ears
  out.push(rod([x0 + L*.82, y, H + 14], [x0 + L*.98, y, H + 6], 2.2, 'mane'), rod([x0 + .02, y, H + 4], [x0 - .18, y, H - 10], 2, 'mane'));    // mane and tail
  for (const [lx, ly, ph] of [[x0 + L*.2, y - .13, 1], [x0 + L*.2, y + .13, -1], [x0 + L*.8, y - .13, -1], [x0 + L*.8, y + .13, 1]]){ const d = sw*ph/K;
    out.push(rod([lx, ly, H - 4], [lx + d*.5, ly, 8], 2, coat), rod([lx + d*.5, ly, 8], [lx + d, ly, 1.5], 1.4, coat), box(lx + d - .05, ly - .05, 0, lx + d + .05, ly + .05, 2, 'black')); }
  out.push(rod([x0 + L*.62, y - .27, H + 2], [x0 + L*.62, y + .27, H + 2], 2.4, 'leather', {noLine: true}));         // the collar strap
  out.push(ell(x0 + L*.86, y, H + 5, .1, .27, 4, 'leather'));                                                         // the collar
  return out; }
/* cart and haywain loads */
function load(kind, x0, y0, x1, y1, z, sd, out){
  if (kind === 'hay'){ out.push(ell((x0 + x1)/2, (y0 + y1)/2, z + 4, (x1 - x0)/2 + .08, (y1 - y0)/2 + .1, 13, 'hay')); return; }
  if (kind === 'barrels'){ for (let x = x0 + .22; x < x1 - .1; x += .42) for (const y of [y0 + .22, y1 - .22]) out.push(cyl(x, y, .19, z, z + 11, 'oak', {dots: null}), cyl(x, y, .2, z + 3, z + 4.2, 'iron', {noLine: true}), cyl(x, y, .2, z + 7, z + 8.2, 'iron', {noLine: true})); return; }
  if (kind === 'sacks'){ for (let x = x0 + .2; x < x1 - .1; x += .34) for (const y of [y0 + .2, y1 - .2]) out.push(ell(x, y, z + 4, .17, .16, 5, 'canvas')); out.push(ell((x0 + x1)/2, (y0 + y1)/2, z + 9, .2, .16, 5, 'canvas')); return; }
  if (kind === 'produce'){ for (let x = x0 + .18; x < x1 - .1; x += .36) for (const y of [y0 + .18, y1 - .18]){ const k = hh(x*10, y*10, sd); out.push(box(x - .15, y - .15, z, x + .15, y + .15, z + 4, 'wood'), ell(x, y, z + 4, .13, .13, 3, k < .33 ? 'cabbage' : k < .66 ? 'apple' : 'pumpkin')); } return; }
  if (kind === 'crates'){ for (let x = x0 + .05; x < x1 - .3; x += .45) out.push(box(x, y0 + .05, z, x + .4, y1 - .05, z + 7, 'wood'), box(x + .05, y0 + .1, z + 7, x + .38, y0 + .5, z + 13, 'grey')); return; }
  if (kind === 'logs'){ for (const [dy, dz] of [[.18, 3], [.42, 3], [.66, 3], [.3, 8], [.54, 8]]) if (y0 + dy < y1) out.push(rod([x0 - .1, y0 + dy, z + dz], [x1 + .1, y0 + dy, z + dz], 3, 'oak')); }
}
/* a cart along +x: bed from x0 to x0 + len at height bz, two or four wheels; shafts forward to a horse or down on the ground */
function cart(o, out){ const {x0, len, y0, wid, kind, sd} = o, bz = o.bz || 9, wz = o.wheel || 8, x1 = x0 + len, y1 = y0 + wid, ym = (y0 + y1)/2;
  out.push(box(x0, y0, bz, x1, y1, bz + 2.4, 'oak'));                                                                        // the bed
  if (kind !== 'hay' && kind !== 'logs'){ out.push(box(x0, y0, bz + 2, x1, y0 + .06, bz + 7, 'wood'), box(x0, y1 - .06, bz + 2, x1, y1, bz + 7, 'wood'), box(x0, y0, bz + 2, x0 + .06, y1, bz + 7, 'wood'), box(x1 - .06, y0, bz + 2, x1, y1, bz + 7, 'wood')); }
  else out.push(rod([x0, y0, bz + 9], [x1, y0, bz + 9], .9, 'wood'), rod([x0, y1, bz + 9], [x1, y1, bz + 9], .9, 'wood'), ...[x0 + .1, x0 + len/2, x1 - .1].flatMap(x => [rod([x, y0, bz], [x, y0, bz + 9], .8, 'wood'), rod([x, y1, bz], [x, y1, bz + 9], .8, 'wood')]));
  const wx = o.four ? [x0 + .35, x1 - .4] : [x0 + len*.45];
  for (const x of wx) for (const y of [y0 - .1, y1 + .1]) wheel(x, y, o.four && x < x0 + len/2 ? wz - 1 : wz, 'y', 'oak', out);
  out.push(rod([wx[0], y0 - .05, wz], [wx[0], y1 + .05, wz], 1.2, 'iron'));
  if (o.four) out.push(rod([wx[1], y0 - .05, wz], [wx[1], y1 + .05, wz], 1.2, 'iron'));
  if (kind === 'cover'){ out.push(rod([x0 + .02, ym, bz + 6], [x1 - .02, ym, bz + 6], wid*K*.56, 'canvas', {cut: [box(x0 - .5, y0 - .8, bz - 30, x1 + .5, y1 + .8, bz + 4, 'canvas')]}));
    for (const x of [x0 + .04, x1 - .04]) out.push(rod([x, y0, bz + 4], [x, y1, bz + 4], .6, 'oak', {noLine: true})); }
  else if (kind) load(kind, x0 + .06, y0 + .06, x1 - .06, y1 - .06, bz + 2.4, sd, out);
  // shafts: forward to a horse's collar, or resting on the ground (a handcart's handles)
  const sx = o.horse ? x1 + 1.4 : x1 + .55, sz = o.horse ? 22 : o.hand ? 13 : 1.5;
  for (const y of [ym - .3, ym + .3]) out.push(rod([x1 - .1, y, bz + 1], [sx, o.horse ? ym + (y < ym ? -.26 : .26) : y, sz], 1.1, 'wood'));
  if (o.horse) horse(x1 + .25, ym, o.coat || 'bay', o.frame || 0, out);
  if (o.driver){ const dx = x1 - .25; out.push(box(dx - .12, ym - .25, bz + 6, dx + .12, ym + .25, bz + 8, 'wood'), ell(dx, ym, bz + 15, .13, .12, 7, o.driver), sph(dx + .02, ym, bz + 25, 3.4, 'skin'), cone(dx + .02, ym, .17, .1, bz + 27, bz + 31, 'straw')); }
}
const turn = (list, rot) => rot ? list.map(swapXY) : list;
/* every model: (variant, seed) -> {w, h, solids, jets?, chim?} (footprint in tiles) */
export const MODELS = {
  // the grand fountain of a capital's square: an octagonal basin, a two-tiered column, a figure on top, jets
  fountain_grand: (v) => { const s = [], c = 2, wm = 'pale';
    s.push(prismN(c, c, 1.98, 0, 3, 'stone'), prismN(c, c, 1.86, 3, 11, wm, 8, {cut: [prismN(c, c, 1.6, 6, 20, wm)]}), prismN(c, c, 1.62, 3, 8.5, 'water', 8, {noShadow: true, noLine: true}));
    s.push(prismN(c, c, .5, 3, 9, wm), cyl(c, c, .3, 9, 24, wm), cone(c, c, .32, 1.02, 22, 28, wm, {cut: [cyl(c, c, .88, 25.5, 40, wm)]}), cyl(c, c, .9, 22, 26.8, 'water', {noShadow: true, noLine: true}));
    s.push(cyl(c, c, .18, 27, 37, wm), cone(c, c, .2, .58, 35, 39, wm, {cut: [cyl(c, c, .48, 37.5, 50, wm)]}), cyl(c, c, .5, 35, 38.6, 'water', {noShadow: true, noLine: true}));
    if (v % 2 === 0){ s.push(cyl(c, c, .12, 39, 42, 'bronze'), ell(c, c, 46, .13, .11, 5, 'bronze'), sph(c, c, 53, 2.6, 'bronze'), rod([c, c, 49], [c + .1, c - .25, 58], 1, 'bronze'), ell(c + .02, c + .16, 46, .06, .1, 4, 'bronze')); }
    else s.push(cyl(c, c, .1, 39, 44, 'gold'), sph(c, c, 46, 2.6, 'gold'));
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + Math.PI/4, x = c + Math.cos(a)*.48, y = c + Math.sin(a)*.48; s.push(sph(x, y, 16, 2.4, 'bronze')); }
    return {w: 4, h: 4, solids: s, jets: [[c, c, v % 2 ? 48 : 60, 0], [c, c, 38, 1, .5], [c, c, 26, 1, .9], ...[0, 1, 2, 3].map(k => { const a = k*Math.PI/2 + Math.PI/4; return [c + Math.cos(a)*.58, c + Math.sin(a)*.58, 16, 2, a]; })]}; },
  // a round fountain: a basin, a column and one bowl
  fountain: (v) => { const s = [], c = 1.5, wm = v % 2 ? 'stone' : 'pale';
    s.push(cyl(c, c, 1.42, 0, 3, 'stone'), cyl(c, c, 1.32, 3, 10, wm, {cut: [cyl(c, c, 1.12, 5.5, 20, wm)]}), cyl(c, c, 1.14, 3, 8, 'water', {noShadow: true, noLine: true}));
    s.push(cyl(c, c, .22, 3, 22, wm), cone(c, c, .22, .7, 20, 25, wm, {cut: [cyl(c, c, .6, 23, 40, wm)]}), cyl(c, c, .62, 20, 24.4, 'water', {noShadow: true, noLine: true}), cone(c, c, .14, 0, 25, 33, wm));
    return {w: 3, h: 3, solids: s, jets: [[c, c, 33, 0], [c, c, 25, 1, .6]]}; },
  fountain_small: (v) => { const s = [], c = 1; s.push(cyl(c, c, .95, 0, 7, 'stone', {cut: [cyl(c, c, .78, 4, 20, 'stone')]}), cyl(c, c, .8, 0, 5.6, 'water', {noShadow: true, noLine: true}), cyl(c, c, .16, 0, 16, 'pale'), sph(c, c, 18, 2.6, 'pale'));
    return {w: 2, h: 2, solids: s, jets: [[c, c, 20, 0]]}; },
  // a market cross: stepped octagonal base, a shaft, a cross; a town's has a roof over it (a buttercross)
  cross: () => { const s = [], c = 1; s.push(prismN(c, c, .95, 0, 3, 'stone'), prismN(c, c, .72, 3, 6, 'stone'), prismN(c, c, .5, 6, 9, 'stone'), prismN(c, c, .2, 9, 14, 'stone'), box(c - .08, c - .08, 14, c + .08, c + .08, 44, 'stone'), box(c - .08, c - .3, 34, c + .08, c + .3, 38.5, 'stone'), box(c - .1, c - .1, 44, c + .1, c + .1, 46, 'stone'));
    return {w: 2, h: 2, solids: s}; },
  buttercross: () => { const s = [], c = 1.5; s.push(prismN(c, c, 1.42, 0, 3, 'stone'), prismN(c, c, 1.1, 3, 5.5, 'stone'));
    for (let k = 0; k < 8; k++){ const a = (k + .5)/8*Math.PI*2; s.push(cyl(c + Math.cos(a)*1.12, c + Math.sin(a)*1.12, .1, 3, 25, 'stone')); }
    s.push(prismN(c, c, 1.3, 25, 28, 'stone'), cone(c, c, 1.52, .12, 27, 46, 'slate'), cyl(c, c, .08, 46, 52, 'stone'), box(c - .06, c - .2, 49, c + .06, c + .2, 51, 'stone'), prismN(c, c, .3, 5.5, 9, 'stone'), box(c - .07, c - .07, 9, c + .07, c + .07, 24, 'stone'));
    return {w: 3, h: 3, solids: s}; },
  well: (v) => { const s = [], c = .5; s.push(cyl(c, c, .42, 0, 10, 'stone', {cut: [cyl(c, c, .3, 4, 20, 'stone')]}), cyl(c, c, .32, 0, 5, 'dwater', {noShadow: true}));
    s.push(box(.08, .44, 0, .16, .56, 30, 'oak'), box(.84, .44, 0, .92, .56, 30, 'oak'), rod([.1, .5, 24], [.9, .5, 24], 1.8, 'wood'), gable(-.04, .14, 1.04, .86, 29, 39, 'x', v % 2 ? 'thatch' : 'tile'), rod([.5, .5, 23], [.5, .5, 14], .4, 'rope', {noLine: true}), cyl(.5, .5, .1, 11, 15, 'oak'));
    return {w: 1, h: 1, solids: s}; },
  trough: (v) => { const s = [box(.08, .2, 0, 1.92, .8, 7, v % 2 ? 'stone' : 'oak', {cut: [box(.18, .3, 2.5, 1.82, .7, 20, 'stone')]}), box(.18, .3, 0, 1.82, .7, 5.5, 'water', {noShadow: true, noLine: true})];
    return {w: 2, h: 1, solids: s}; },
  pillory: () => { const s = [box(.05, .05, 0, .95, .95, 4, 'oak'), box(.42, .42, 4, .58, .58, 30, 'oak'), box(.2, .44, 22, .8, .56, 27, 'oak'), box(.46, .4, 30, .54, .6, 32, 'oak')];
    return {w: 1, h: 1, solids: s}; },
  gallows: () => { const s = [box(.1, .1, 0, 1.9, 1.9, 9, 'oak'), box(.1, 1.9, 0, .5, 2.3, 3, 'oak'), box(.1, 2.3, 0, .5, 2.6, 1.5, 'oak'), box(.25, .9, 9, .4, 1.05, 52, 'oak'), box(1.6, .9, 9, 1.75, 1.05, 52, 'oak'), box(.2, .9, 49, 1.8, 1.05, 54, 'oak'),
    rod([.32, .97, 40], [.6, .97, 51], 1, 'oak'), rod([1.68, .97, 40], [1.4, .97, 51], 1, 'oak'), rod([1, .97, 49], [1, .97, 33], .5, 'rope', {noLine: true}), ell(1, .97, 31, .06, .02, 2.4, 'rope', {cut: [ell(1, .97, 31, .04, .5, 1.4, 'rope')]})];
    return {w: 2, h: 3, solids: s}; },
  statue: (v) => { const s = [], c = 1, m = v % 3 === 2 ? 'marble' : 'bronze';
    s.push(box(.25, .25, 0, 1.75, 1.75, 3, 'stone'), box(.38, .38, 3, 1.62, 1.62, 18, 'pale'), box(.32, .32, 18, 1.68, 1.68, 21, 'stone'));
    // a figure: a knight with a raised sword (0), a robed sage with a book (1), a queen with an orb (2)
    const z = 21; if (v % 3 === 0){ s.push(rod([c - .1, c, z], [c - .1, c, z + 13], 2.2, m), rod([c + .1, c, z], [c + .1, c, z + 13], 2.2, m), ell(c, c, z + 18, .2, .14, 7, m), sph(c, c, z + 28, 3.2, m), cone(c, c, .16, .05, z + 30, z + 33, m), rod([c + .18, c, z + 22], [c + .3, c, z + 32], 1.4, m), rod([c + .3, c, z + 30], [c + .3, c, z + 46], .9, 'marble'), ell(c - .22, c + .05, z + 17, .05, .2, 7, m)); }
    else if (v % 3 === 1){ s.push(cone(c, c, .3, .18, z, z + 20, m), sph(c, c, z + 25, 3.2, m), rod([c + .12, c + .1, z + 18], [c + .2, c + .2, z + 15], 1.6, m), box(c + .12, c + .14, z + 13, c + .28, c + .3, z + 17, 'oak')); }
    else s.push(cone(c, c, .34, .16, z, z + 22, m), sph(c, c, z + 27, 3.2, m), cone(c, c, .12, .14, z + 29, z + 32, 'gold'), rod([c + .14, c, z + 18], [c + .24, c + .1, z + 21], 1.5, m), sph(c + .26, c + .12, z + 23, 2, 'gold'));
    return {w: 2, h: 2, solids: s}; },
  statue_small: (v) => { const s = [], c = .5; s.push(box(.18, .18, 0, .82, .82, 10, 'pale'), box(.14, .14, 10, .86, .86, 12, 'stone'), cone(c, c, .22, .12, 12, 28, 'marble'), sph(c, c, 32, 3, 'marble'), rod([c + .1, c, 24], [c + .18, c + .1, 30], 1.2, 'marble'));
    return {w: 1, h: 1, solids: s}; },
  // carts, standing: rot turns them along y
  handcart: (v, sd) => { const s = []; cart({x0: .12, len: .62, y0: .22, wid: .56, kind: ['crates', 'sacks', 'produce', 'barrels'][v % 4], sd, bz: 7, wheel: 7, hand: 1}, s); s.forEach(q => q.bb[3] = Math.min(q.bb[3], 1.4)); return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  haywain: (v, sd) => { const s = []; cart({x0: .1, len: 1.5, y0: .2, wid: .62, kind: v % 3 === 2 ? 'logs' : 'hay', four: 1, sd, bz: 10, wheel: 9}, s); return {w: 2, h: 1, solids: turn(s, v >= 4), rotW: v >= 4}; },
  wagon: (v, sd) => { const s = []; cart({x0: .1, len: 1.55, y0: .18, wid: .66, kind: v % 3 === 1 ? 'barrels' : 'cover', four: 1, sd, bz: 10, wheel: 9}, s); return {w: 2, h: 1, solids: turn(s, v >= 4)}; },
  marketcart: (v, sd) => { const s = []; cart({x0: .12, len: 1.1, y0: .2, wid: .6, kind: ['produce', 'sacks', 'crates'][v % 3], sd, bz: 8, wheel: 8}, s); return {w: 2, h: 1, solids: turn(s, v >= 4)}; },
  // the docks' treadwheel crane: a timber tower, the great wheel, a jib out over the water with a load on its rope
  crane: (v) => { const s = []; s.push(box(.1, .1, 0, 1.9, 1.9, 4, 'oak'));
    for (const [x, y] of [[.3, .3], [1.7, .3], [.3, 1.7], [1.7, 1.7]]) s.push(box(x - .08, y - .08, 4, x + .08, y + .08, 40, 'oak'));
    s.push(box(.2, .2, 38, 1.8, 1.8, 42, 'oak'), gable(.1, .1, 1.9, 1.9, 42, 54, 'x', 'tile'));
    s.push(rod([1, .72, 20], [1, 1.28, 20], 15, 'oak', {cut: [rod([1, .6, 20], [1, 1.4, 20], 12.6, 'oak')]}));
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/4; s.push(rod([1 - Math.cos(a)*.65, 1, 20 - Math.sin(a)*13], [1 + Math.cos(a)*.65, 1, 20 + Math.sin(a)*13], .8, 'wood', {noLine: true})); }
    s.push(rod([1, 1, 40], [3.2, 1, 52], 2, 'oak'), rod([1.4, 1, 44], [2.6, 1, 50], 1, 'oak'), rod([3.1, 1, 51], [3.1, 1, 22], .45, 'rope', {noLine: true}), box(2.85, .78, 12, 3.35, 1.22, 21, 'wood'));
    return {w: 2, h: 2, solids: s}; },
  dovecote: (v) => { const s = [], c = 1; s.push(cyl(c, c, .78, 0, 4, 'stone'), cyl(c, c, .72, 4, 36, v % 2 ? 'plaster' : 'stone', {dots: ['soot', .06]}), cone(c, c, .9, .14, 35, 52, v % 2 ? 'tile' : 'slate'), cyl(c, c, .16, 52, 56, 'wood'), cone(c, c, .24, 0, 56, 60, 'tile'));
    return {w: 2, h: 2, solids: s, perch: [[c - .6, c + .6, 37, c + .6, c + .6, 37]]}; },
  beehives: () => { const s = [box(.05, .3, 4, .95, .7, 6, 'wood'), box(.1, .35, 0, .18, .65, 4, 'wood'), box(.82, .35, 0, .9, .65, 4, 'wood')];
    for (const x of [.25, .5, .75]){ s.push(ell(x, .5, 9, .13, .13, 7, 'straw', {cut: [box(x - .3, .2, -10, x + .3, .8, 6, 'straw')]}), cyl(x, .5, .14, 6, 7.4, 'straw')); }
    return {w: 1, h: 1, solids: s}; },
  kennel: () => ({w: 1, h: 1, solids: [box(.15, .2, 0, .85, .8, 9, 'wood', {cut: [box(.38, .7, 0, .62, 1, 6.5, 'wood')]}), box(.16, .22, 0, .84, .78, 1, 'soot'), gable(.08, .12, .92, .88, 8.5, 15, 'x', 'wood')]}),
  privy: (v) => ({w: 1, h: 1, solids: [box(.18, .18, 0, .82, .82, 22, v % 2 ? 'wood' : 'grey'), box(.42, .82, 1, .62, .84, 18, 'oak'), sph(.58, .85, 10, .6, 'iron'), pent(.12, .12, .88, .88, 27, 22, 'y', 'wood'), box(.47, .83, 14, .53, .845, 16, 'soot', {noLine: true})]}),
  shed: (v) => { const s = [box(.08, .15, 0, 1.92, .85, 16, v % 2 ? 'wood' : 'grey'), pent(.02, .1, 1.98, .92, 22, 15, 'y', v % 3 ? 'wood' : 'thatch'), box(.3, .85, 0, .8, .87, 13, 'oak')];
    return {w: 2, h: 1, solids: turn(s, v >= 4)}; },
  woodstack: (v) => { const s = [box(.05, .2, 0, .95, .8, 1, 'oak')]; for (let r = 0; r < 4; r++) for (let k = 0; k < 4 - (r > 2 ? 1 : 0); k++) s.push(rod([.08, .3 + k*.14 + (r & 1)*.07, 3 + r*4.2], [.92, .3 + k*.14 + (r & 1)*.07, 3 + r*4.2], 2.2, 'oak', {noLine: true}));
    s.push(pent(0, .1, 1, .9, 22, 18, 'y', 'wood')); s.push(box(.06, .16, 0, .12, .22, 22, 'oak'), box(.88, .16, 0, .94, .22, 22, 'oak'));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  haystack: () => ({w: 1, h: 1, solids: [cyl(.5, .5, .44, 0, 12, 'hay'), cone(.5, .5, .46, .08, 11, 26, 'hay'), cyl(.5, .5, .04, 24, 29, 'oak')]}),
  // hedges and walls, a tile at a time, along u (x) or v (y)
  hedge: (v) => { const s = [], r = v >= 4; for (const t of [.25, .75]) s.push(ell(t, .5, 7, .34, .3, 7, 'hedge')); s.push(box(.05, .26, 0, .95, .74, 7, 'hedge')); return {w: 1, h: 1, solids: turn(s, r)}; },
  hedgetall: (v) => { const s = [], r = v >= 4; s.push(box(.02, .22, 0, .98, .78, 16, 'hedge'), ell(.5, .5, 16, .5, .28, 4, 'hedge')); return {w: 1, h: 1, solids: turn(s, r)}; },
  wall_lo: (v) => { const s = [box(0, .32, 0, 1, .68, 10, 'stone'), box(-.02, .28, 10, 1.02, .72, 12.4, 'pale')]; return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  wall_post: () => ({w: 1, h: 1, solids: [box(.28, .28, 0, .72, .72, 15, 'stone'), box(.24, .24, 15, .76, .76, 17.5, 'pale'), sph(.5, .5, 20, 2.6, 'pale')]}),
  fence: (v) => { const s = [], r = v >= 4; for (const x of [.1, .9]) s.push(box(x - .05, .45, 0, x + .05, .55, 11, 'grey')); s.push(box(0, .47, 4, 1, .53, 5.5, 'grey', {noLine: true}), box(0, .47, 8, 1, .53, 9.5, 'grey', {noLine: true})); return {w: 1, h: 1, solids: turn(s, r)}; },
  paling: (v) => { const s = [], r = v >= 4; for (let x = .06; x < 1; x += .16) s.push(box(x - .04, .46, 0, x + .04, .54, 10 + (x * 10 % 2), 'wood', {noLine: true})); s.push(box(0, .44, 6, 1, .46, 7.5, 'oak', {noLine: true})); return {w: 1, h: 1, solids: turn(s, r)}; },
  lychgate: (v) => { const s = []; for (const [x, y] of [[.15, .15], [1.85, .15], [.15, .85], [1.85, .85]]) s.push(box(x - .07, y - .07, 0, x + .07, y + .07, 24, 'oak'));
    s.push(box(.05, .08, 22, 1.95, .92, 24.5, 'oak'), gable(-.1, -.12, 2.1, 1.12, 24, 38, 'x', v % 2 ? 'slate' : 'tile'), box(.7, .47, 0, 1.3, .53, 10, 'oak', {noLine: true}));
    return {w: 2, h: 1, solids: turn(s, v >= 4), gate: true}; },
  // the churchyard: a headstone (rounded or square), a cross, a tomb chest, a mound
  grave: (v) => { const s = [], k = v % 6, m = k === 4 ? 'dark' : 'stone';
    if (k !== 3) s.push(ell(.5, .58, 0, .22, .36, 2.6, 'turf', {noShadow: true}));
    if (k === 0 || k === 4) s.push(box(.3, .2, 0, .7, .3, 12, m), rod([.3, .25, 12], [.7, .25, 12], 3.6, m));
    else if (k === 1) s.push(box(.32, .18, 0, .68, .3, 14, m));
    else if (k === 2) s.push(box(.45, .2, 0, .55, .3, 18, m), box(.32, .2, 11, .68, .3, 14, m));
    else if (k === 3) s.push(box(.18, .2, 0, .82, .8, 8, 'pale'), box(.14, .16, 8, .86, .84, 10.5, 'stone'));
    else s.push(box(.36, .2, 0, .64, .28, 9, 'dark'), ell(.5, .6, 0, .2, .3, 3.5, 'earth'));
    return {w: 1, h: 1, solids: s}; },
  yew: (v) => ({w: 1, h: 1, solids: [cyl(.5, .5, .1, 0, 8, 'oak'), ell(.5, .5, 18, .42, .42, 14, 'yew'), ell(.5, .5, 30, .3, .3, 10, 'yew'), ell(.5, .5, 39, .16, .16, 6, 'yew')]}),
  fruittree: (v) => { const bl = v % 4 === 3; return {w: 1, h: 1, solids: [rod([.5, .5, 0], [.5, .5, 14], 2, 'oak'), rod([.5, .5, 10], [.3, .45, 17], 1.4, 'oak'), ell(.5, .5, 21, .44, .44, 10, bl ? 'blossom' : 'leaf', {dots: bl ? null : [v % 2 ? 'apple' : 'ochre', .1]})]}; },
  flowerbed: (v) => { const s = [box(.06, .06, 0, .94, .94, 3, v % 2 ? 'stone' : 'oak', {cut: [box(.14, .14, 2, .86, .86, 9, 'stone')]}), box(.12, .12, 0, .88, .88, 3.4, 'flowers', {noShadow: true, noLine: true})];
    for (let k = 0; k < 6; k++){ const x = .22 + hh(k, v, 1)*.56, y = .22 + hh(k, v, 2)*.56; s.push(sph(x, y, 5, 1.8, 'flowers', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  topiary: (v) => ({w: 1, h: 1, solids: [box(.22, .22, 0, .78, .78, 7, 'brick'), cyl(.5, .5, .06, 7, 11, 'oak'), v % 2 ? cone(.5, .5, .3, 0, 10, 32, 'hedge') : sph(.5, .5, 18, 7.4, 'hedge')]}),
  bench: (v) => { const s = [box(.08, .38, 7, .92, .62, 9, 'oak'), box(.08, .6, 9, .92, .66, 16, 'oak'), box(.12, .4, 0, .2, .6, 7, 'iron'), box(.8, .4, 0, .88, .6, 7, 'iron')]; return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  lamp: () => ({w: 1, h: 1, solids: [box(.42, .42, 0, .58, .58, 3, 'iron'), cyl(.5, .5, .05, 3, 34, 'iron'), box(.4, .4, 34, .6, .6, 41, 'fire', {noLine: true}), cone(.5, .5, .16, .02, 41, 46, 'iron')]}),
  cargo: (v) => { const s = []; const k = v % 4;
    if (k === 0){ s.push(box(.05, .05, 0, .55, .55, 10, 'wood'), box(.5, .1, 0, .95, .5, 8, 'grey'), box(.12, .1, 10, .5, .48, 18, 'wood'), box(.1, .55, 0, .5, .95, 9, 'wood')); }
    else if (k === 1){ for (const [x, y] of [[.3, .3], [.7, .3], [.3, .7], [.7, .7]]) s.push(cyl(x, y, .19, 0, 12, 'oak'), cyl(x, y, .2, 3, 4.4, 'iron', {noLine: true}), cyl(x, y, .2, 8, 9.4, 'iron', {noLine: true})); s.push(cyl(.5, .5, .19, 12, 24, 'oak')); }
    else if (k === 2){ for (const [x, y, z] of [[.3, .3, 4], [.7, .35, 4], [.35, .7, 4], [.7, .7, 4], [.5, .5, 11]]) s.push(ell(x, y, z, .2, .18, 5, 'canvas')); }
    else { s.push(box(.08, .08, 0, .92, .92, 2, 'oak')); for (const [x, y] of [[.3, .3], [.7, .3], [.3, .7], [.7, .7]]) s.push(rod([x, y - .17, 6], [x, y + .17, 6], 4.4, 'oak')); }
    return {w: 1, h: 1, solids: s}; },
  // a corner or gate tower on the town wall: round, crenellated, a cone of slate
  tower: (v) => { const s = [], c = 1.5, R = 1.42, Ht = 66, m = v % 2 ? 'dark' : 'stone';
    s.push(cyl(c, c, R + .06, 0, 6, m), cyl(c, c, R, 6, Ht, m, {dots: ['soot', .004]}), cyl(c, c, R + .1, Ht, Ht + 4, m));
    for (let k = 0; k < 10; k++){ const a = (k + .5)/10*Math.PI*2; s.push(box(c + Math.cos(a)*(R - .02) - .14, c + Math.sin(a)*(R - .02) - .14, Ht + 4, c + Math.cos(a)*(R - .02) + .14, c + Math.sin(a)*(R - .02) + .14, Ht + 10, m)); }
    if (v < 2) s.push(cone(c, c, R - .1, .05, Ht + 2, Ht + 46, 'slate'), cyl(c, c, .04, Ht + 46, Ht + 54, 'iron'));
    for (const z of [22, 46]) s.push(box(c + .3, c + R - .05, z, c + .45, c + R + .02, z + 9, 'soot', {noLine: true}), box(c + R - .05, c + .1, z + 6, c + R + .02, c + .25, z + 15, 'soot', {noLine: true}));
    return {w: 3, h: 3, solids: s, perch: v < 2 ? [] : [[c - R, c + R, Ht + 10, c + R, c + R, Ht + 10]]}; },
  windmill: (v) => { const s = [], c = 1.5;
    s.push(cone(c, c, 1.15, .82, 0, 56, v % 2 ? 'plaster' : 'stone'), cone(c, c, .95, .3, 55, 70, 'thatch'), box(c + .3, c + .7, 0, c + .7, c + 1.16, 18, 'oak'));
    const hub = [c + .62, c + .62, 60], r2 = Math.SQRT1_2; s.push(rod([c + .2, c + .2, 60], hub, 2.4, 'oak'));
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + .35 + v*.2, dx = Math.cos(a), dz = Math.sin(a), A = 42, u = [dx*r2, -dx*r2, dz], vv = [-dz*r2, dz*r2, dx], w = [r2, r2, 0];
      s.push(rod(hub, [hub[0] + u[0]*A/K, hub[1] + u[1]*A/K, hub[2] + u[2]*A], 1, 'oak'));
      const at = 24, ctr = [hub[0] + (u[0]*at + vv[0]*5)/K + .04, hub[1] + (u[1]*at + vv[1]*5)/K + .04, hub[2] + u[2]*at + vv[2]*5];
      s.push(obox(ctr, u, vv, w, 15, 5, .5, 'canvas')); }
    return {w: 3, h: 3, solids: s}; },
  // inside: a baker's oven, a bread rack, a dress form, bolts of cloth, a spa's pool
  oven: () => ({w: 1, h: 1, solids: [box(.05, .05, 0, .95, .95, 8, 'brick'), ell(.5, .5, 8, .44, .44, 13, 'brick', {cut: [box(0, 0, -20, 1, 1, 8, 'brick')]}), box(.38, .9, 8, .62, .96, 15, 'fire', {noShadow: true}), cyl(.3, .3, .1, 14, 30, 'brick')]}),
  breadrack: () => { const s = []; for (const x of [.1, .9]) s.push(box(x - .05, .3, 0, x + .05, .7, 26, 'oak')); for (const z of [6, 14, 22]){ s.push(box(.08, .32, z, .92, .68, z + 1.4, 'wood'));
      for (let k = 0; k < 4; k++) s.push(ell(.2 + k*.2, .5, z + 3.4, .08, .13, 2.2, 'bread')); } return {w: 1, h: 1, solids: s}; },
  dressform: (v) => ({w: 1, h: 1, solids: [cyl(.5, .5, .2, 0, 1.5, 'oak'), cyl(.5, .5, .04, 1.5, 14, 'oak'), cone(.5, .5, .24, .16, 13, 24, ['red', 'blue', 'purple', 'green', 'ochre'][v % 5]), ell(.5, .5, 26, .17, .12, 4, ['red', 'blue', 'purple', 'green', 'ochre'][v % 5]), cyl(.5, .5, .05, 28, 31, 'oak')]}),
  clothtable: (v) => { const s = [box(.06, .2, 9, .94, .8, 11, 'oak')]; for (const x of [.12, .88]) for (const y of [.26, .74]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, 9, 'oak'));
    ['red', 'blue', 'ochre', 'green', 'purple', 'cream'].slice(0, 4).forEach((m, k) => s.push(rod([.18 + k*.2, .26, 14], [.18 + k*.2, .74, 14], 3, m))); s.push(rod([.3, .3, 19.5], [.3, .7, 19.5], 3, 'cream'), rod([.62, .3, 19.5], [.62, .7, 19.5], 3, 'red'));
    return {w: 1, h: 1, solids: s}; },
  spapool: (v) => { const s = [box(0, 0, 0, 2, 2, 4, 'pale', {cut: [box(.25, .25, 1.5, 1.75, 1.75, 20, 'pale')]}), box(.25, .25, 0, 1.75, 1.75, 3, 'water', {noShadow: true, noLine: true})];
    return {w: 2, h: 2, solids: s, chim: [[1, 1, 4, 2]]}; },
  hotspring: () => { const s = [cyl(1, 1, .95, 0, 3, 'dark', {cut: [cyl(1, 1, .8, 1.5, 20, 'dark')]}), cyl(1, 1, .82, 0, 2.4, 'water', {noShadow: true, noLine: true})]; for (let k = 0; k < 7; k++){ const a = k/7*Math.PI*2; s.push(sph(1 + Math.cos(a)*.98, 1 + Math.sin(a)*.98, 2.5, 3.2 + (k % 3), 'dark')); }
    return {w: 2, h: 2, solids: s, chim: [[.8, 1, 3, 2], [1.25, 1.1, 3, 2]]}; },
  column: () => ({w: 1, h: 1, solids: [box(.2, .2, 0, .8, .8, 4, 'pale'), cyl(.5, .5, .22, 4, 50, 'marble'), box(.18, .18, 50, .82, .82, 55, 'pale')]}),
  strongbox: () => ({w: 1, h: 1, solids: [box(.2, .25, 0, .8, .75, 10, 'iron'), box(.18, .23, 10, .82, .77, 12, 'dark'), box(.46, .74, 4, .54, .78, 8, 'gold')]}),
  counter: (v) => ({w: 1, h: 1, solids: turn([box(0, .3, 0, 1, .7, 14, 'oak'), box(-.02, .26, 14, 1.02, .74, 16, 'wood'), box(.3, .38, 16, .5, .6, 18, 'gold'), box(.6, .36, 16, .72, .5, 20, 'gold')], v >= 4)}),
  // a horse and cart on the move (frame: legs), along +x; the caller turns it for the other ways
  cartgo: (v, sd) => { const s = [], kind = ['hay', 'barrels', 'cover', 'produce', 'sacks', 'crates'][(v >> 1) % 6]; cart({x0: 0, len: 1.4, y0: .2, wid: .62, kind, four: kind === 'hay' || kind === 'cover', sd, bz: 10, wheel: 8.5, horse: 1, coat: ['bay', 'chestnut', 'dapple', 'black'][(v >> 3) % 4], frame: v & 1, driver: ['blue', 'red', 'green', 'ochre'][(v >> 2) % 4]}, s);
    return {w: 4, h: 1, solids: s, noShadow: false}; },
};

/* the cache: one painting per model and variant (a few dozen in all) */
const ART = new Map();
export function art(type, v){ v = v | 0; const k = type + ':' + v; let A = ART.get(k);
  if (!A){ const md = MODELS[type](v, hashSeed('prop', type, v)); md.seed = hashSeed(type, v); A = paintModel(md); A.type = type; A.gate = !!md.gate; ART.set(k, A); }
  return A; }
export const hasArt = type => !!MODELS[type];
/* the footprint a model takes (tiles), before it is painted */
export function footprint(type, v){ const md = MODELS[type](v | 0, 1); return [md.w, md.h]; }

/* a cart on the move: the four ways it can face, two strides each. dir: 0 +x, 1 +y, 2 -x, 3 -y. Returns {cv, ax, ay}
   with (ax, ay) the point of the canvas on the ground under the cart's middle */
const GO = new Map();
export function cartArt(v, dir, frame){ const k = v + ':' + dir + ':' + frame; let A = GO.get(k); if (A) return A;
  const md = MODELS.cartgo((v << 1 | frame) & 255, 7), mid = 1.6;
  // turn the model: +x as built; +y swaps; the reverse ways mirror about the middle
  let S = md.solids; if (dir === 1 || dir === 3) S = S.map(swapXY);
  if (dir === 2 || dir === 3){ const ax = dir === 2 ? 0 : 1; S = S.map(s => mirror(s, ax, mid*2)); }
  const P = paintModel({w: dir % 2 ? 1 : 4, h: dir % 2 ? 4 : 1, solids: S, seed: 9, noShadow: false});
  const cx = dir % 2 ? .5 : mid, cy = dir % 2 ? mid : .5; A = {cv: P.cv, ax: (cx - cy)*TW - P.ox, ay: (cx + cy)*TH - P.oy, sh: P.sh, shx: P.sh ? (cx - cy)*TW - P.sh.ox : 0, shy: P.sh ? (cx + cy)*TH - P.sh.oy : 0};
  GO.set(k, A); return A; }
function mirror(s, ax, L){ const t = Object.assign({}, s), m = L*K;            // reflect x (ax 0) or y (ax 1) about L/2
  const b = s.bb.slice(); if (ax === 0){ b[0] = L - s.bb[3]; b[3] = L - s.bb[0]; } else { b[1] = L - s.bb[4]; b[4] = L - s.bb[1]; } t.bb = b;
  if (s.k === 'poly') t.pl = s.pl.map(p => ax === 0 ? [-p[0], p[1], p[2], p[3] - p[0]*m] : [p[0], -p[1], p[2], p[3] - p[1]*m]);
  else if (s.k === 'cone'){ if (ax === 0) t.cx = m - s.cx; else t.cy = m - s.cy; }
  else if (s.k === 'ell'){ t.c = s.c.slice(); t.c[ax] = m - s.c[ax]; }
  else if (s.k === 'rod'){ t.p = s.p.slice(); t.p[ax] = m - s.p[ax]; t.a = s.a.slice(); t.a[ax] = -s.a[ax]; }
  if (s.cut) t.cut = s.cut.map(c => mirror(c, ax, L)); return t; }

/* ------------------------------------------------------------------ ground art: decals painted flat into the floor */
const GROUND = {
  veg: (x, y, h) => { const row = Math.floor(y*16/4) % 2, k = hh(Math.floor(x*16/3), Math.floor(y*16/4), h); return row ? (k < .5 ? ['#74b04e', '#9ad070', '#56903a'][Math.floor(k*6) % 3] : k < .6 ? '#c8a050' : null) : (k < .7 ? '#7a5a3a' : '#8e6c48'); },
  crop: (x, y, h) => { const k = hh(Math.floor(x*16/2), Math.floor((x + y)*4), h); return (Math.floor((x - y)*16/3) & 1) ? (k < .5 ? '#e8c860' : '#d4b048') : (k < .6 ? '#c8a040' : '#b08a34'); },
  green: (x, y, h) => { const k = hh(Math.floor(x*16/2), Math.floor((x + y)*4), h); return (Math.floor((x - y)*16/3) & 1) ? (k < .5 ? '#8ec060' : '#78a84c') : (k < .6 ? '#6a9a40' : '#5e8a3a'); },
  plough: (x, y, h) => { const k = hh(Math.floor(x*16), Math.floor(y*16), h); return (Math.floor((x - y)*16/3) & 1) ? (k < .3 ? '#8a6a48' : '#7a5a3a') : '#5e4430'; },
  gravel: (x, y, h) => { const k = hh(Math.floor(x*16), Math.floor(y*16), h); return k < .2 ? '#c8bca4' : k < .5 ? '#dcd2bc' : k < .55 ? '#9a907c' : null; },
  flowers: (x, y, h) => { const k = hh(Math.floor(x*16/2), Math.floor(y*16/2), h); return k < .35 ? ['#f25a6a', '#f2d266', '#ffffff', '#e86aa8', '#9a6ae8'][Math.floor(k*14) % 5] : k < .8 ? '#5a9a3e' : '#447a30'; },
  mound: (x, y, h) => { const dx = x - .5, dy = y - .55; return dx*dx/.06 + dy*dy/.12 < 1 ? (hh(Math.floor(x*16), Math.floor(y*16), h) < .3 ? '#6a9a46' : '#7aaa52') : null; },
  path: (x, y, h) => { const k = hh(Math.floor(x*16), Math.floor(y*16), h); return k < .5 ? '#b89a6a' : k < .8 ? '#a88a5c' : k < .86 ? '#8e744c' : null; },
};
const GD = new Map();
/* a ground decal 'g_<kind>' (variant v): a canvas the size of a tile, drawn with its top corner at the tile's top corner */
export function groundArt(type, v){ const k = type + ':' + (v | 0); let C = GD.get(k); if (C) return C;
  const fn = GROUND[type.slice(2)]; if (!fn) return null; const cv = document.createElement('canvas'); cv.width = 32; cv.height = 16; const q = cv.getContext('2d'), im = q.createImageData(32, 16), u = new Uint32Array(im.data.buffer);
  for (let py = 0; py < 16; py++) for (let px = 0; px < 32; px++){ const sx = px - 16 + .5, sy = py + .5, x = (sy/8 + sx/16)/2, y = (sy/8 - sx/16)/2; if (x < 0 || y < 0 || x >= 1 || y >= 1) continue;
    const c = fn(x, y, v | 0); if (c){ const [r, g, b] = hexRGB(c); u[py*32 + px] = pack(r, g, b); } }
  q.putImageData(im, 0, 0); GD.set(k, cv); return cv; }
export const artReady = (type, v) => ART.has(type + ':' + (v | 0));
export const cartReady = (v, dir, frame) => GO.has(v + ':' + dir + ':' + frame);
