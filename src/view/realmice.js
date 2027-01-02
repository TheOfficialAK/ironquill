/* The Hoarfast's ice on the realm map, built from tilted slabs as the real thing is broken: each piece a few six-sided
   blocks with their own turn, lean and worn corners, drawn by a small depth buffer so they bury one another properly.
   The light is the map's, from the upper left: snow lies on what faces the sky, the left faces are pale, the right faces
   blue, and every block is darker and bluer towards its foot and along its cracks, as ice is where light comes through it.
   - berg: what broke off the ice sheet's front, ten shapes (SHAPES), each in two hands and three sizes;
   - ridge: a pressure ridge, thin slabs rafted up at odd angles along a line, by how the line runs on the ground;
   - sastrugi: the wind's long low ridges in the snow, two to five to a piece, never outlined.
   Cosmetic only; no randomness but the piece's own number. */
import { rnd } from './realmart.js';
import { PixelLru } from '../gfx/lru.js';

const CACHE = new PixelLru('realm ice', 3e5, s => s && s.c ? s.c.width*s.c.height : 1);
const H6 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/* whether a ground pixel lies in one of still water's flat glints of sky: runs 3 to 9 long on a screen row, a few rows
   lit together and then none, so they never make a pattern; k how many */
export function glint(px, py, k){ let q = Math.imul(py ^ 0x5bd1, 668265263); q = Math.imul(q ^ q >>> 15, 1274126177); q = (q ^ q >>> 13) >>> 0; const sh = (q >>> 9) & 31, u = px + sh, c = Math.floor(u/13), h0 = Math.imul(Math.imul(c, 374761393) ^ q, 1274126177), h = (h0 ^ h0 >>> 16) >>> 0, f = u - c*13; if ((h >>> 20) >= k*4096) return false; const s = (h >>> 8) & 3, L = 3 + ((h >>> 12) % 7); return f >= s && f < s + L; }
const SNOW = ['#c6d8ea', '#dfeaf5', '#f2f7fc', '#ffffff'].map(H6), FACE = ['#35608c', '#4a7ca8', '#6a9fc6', '#8fbedd', '#b3d6ec', '#d3e9f6'].map(H6), CRACK = H6('#2f6f9e'), LINE = H6('#31557c');
const LX = -.74, LY = .12, LZ = .66;
/* a picture being built: w by h pixels, its foot at (ax, ay); x across, y towards the eye, z up */
const SHX = 30, SHY = 12, CAST = [.95, .5];      // (how far a shade may run past its piece; where a point's shade falls, across and down the screen, a pixel of height)
function sheet(w, h, ax, ay){ return {w, h, ax, ay, z: new Float32Array(w*h).fill(-1e9), c: new Uint8ClampedArray(w*h*4), sh: new Uint8Array((w + SHX)*(h + SHY))}; }
const CORNER = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], QUADS = [[4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
/* one block: its foot's middle, its half width, half depth and height, turned by yaw, leant by roll (sideways) and pitch
   (to or from the eye), its top drawn in by taper, its corners worn by r */
function block(P, r, [x, y, w, d, h, yaw = 0, roll = 0, pitch = 0, taper = .86, z0 = -1]){
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll), cp = Math.cos(pitch), sp = Math.sin(pitch), j = .16;
  const V = CORNER.map(([a, b, c]) => { const k = c ? taper : 1; let X = a*w*k*(1 + (r() - .5)*j), Y = b*d*k*(1 + (r() - .5)*j), Z = c*h*(1 + (r() - .5)*j*1.3);
    [X, Y] = [X*cy - Y*sy, X*sy + Y*cy]; [X, Z] = [X*cr + Z*sr, -X*sr + Z*cr]; [Y, Z] = [Y*cp + Z*sp, -Y*sp + Z*cp]; return [X + x, Y + y, Z + z0]; });
  const S = V.map(([X, Y, Z]) => [P.ax + X, P.ay + Y*.5 - Z]), seam = .25 + r()*.5, seam2 = r() < .6 ? .2 + r()*.6 : 9, grain = r()*97;
  for (const Q of QUADS){ const [A, B, C, D] = Q.map(i => V[i]), nx = (B[1] - A[1])*(D[2] - A[2]) - (B[2] - A[2])*(D[1] - A[1]), ny = (B[2] - A[2])*(D[0] - A[0]) - (B[0] - A[0])*(D[2] - A[2]), nz = (B[0] - A[0])*(D[1] - A[1]) - (B[1] - A[1])*(D[0] - A[0]), nl = Math.hypot(nx, ny, nz) || 1;
    const lit = (nx*LX + ny*LY + nz*LZ)/nl, up = nz/nl, top = Q[0] === 4;
    for (const T of [[0, 1, 2], [0, 2, 3]]){ const [a, b, c] = T.map(i => S[Q[i]]), [va, vb, vc] = T.map(i => V[Q[i]]), ar = (b[0] - a[0])*(c[1] - a[1]) - (b[1] - a[1])*(c[0] - a[0]); if (Math.abs(ar) < 1e-6) continue;
      const uv = T.map(i => [[0, 0], [1, 0], [1, 1], [0, 1]][i]);
      for (let py = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); py <= Math.min(P.h - 1, Math.ceil(Math.max(a[1], b[1], c[1]))); py++) for (let px = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); px <= Math.min(P.w - 1, Math.ceil(Math.max(a[0], b[0], c[0]))); px++){
        const qx = px + .5, qy = py + .5, k1 = ((b[0] - qx)*(c[1] - qy) - (b[1] - qy)*(c[0] - qx))/ar, k2 = ((c[0] - qx)*(a[1] - qy) - (c[1] - qy)*(a[0] - qx))/ar, k3 = 1 - k1 - k2; if (k1 < -.001 || k2 < -.001 || k3 < -.001) continue;
        const Z = va[2]*k1 + vb[2]*k2 + vc[2]*k3; if (Z < 0) continue; const Y = va[1]*k1 + vb[1]*k2 + vc[1]*k3;
        { const gx = Math.round(qx + Z*CAST[0]), gy = Math.round(P.ay + Y*.5 + Z*CAST[1]); if (gx >= 0 && gy >= 0 && gx < P.w + SHX && gy < P.h + SHY) P.sh[gy*(P.w + SHX) + gx] = 1; }
        const dep = Y*.87 + Z*.5, i = py*P.w + px; if (dep <= P.z[i]) continue; P.z[i] = dep;
        const u = uv[0][0]*k1 + uv[1][0]*k2 + uv[2][0]*k3, v = uv[0][1]*k1 + uv[1][1]*k2 + uv[2][1]*k3; let col;
        if (top || up > .72){ const e = Math.min(u, v, 1 - u, 1 - v); col = SNOW[lit > .62 ? (e < .1 ? 3 : 2) : lit > .36 ? 1 : 0]; if (!top && e < .2) col = FACE[4]; }
        else { const hi = top ? 1 : v, wob = Math.sin(u*9 + grain)*.06; let s = 1.75 + lit*3.1 + (hi - .45)*1.9; if (Math.abs(hi + wob - seam) < .07) s -= 1.1; else if (Math.abs(hi + wob - seam - .12) < .05) s += .7;      // (a band of old ice, and the pale one over it)
          col = FACE[Math.max(0, Math.min(5, Math.round(s)))]; if (Math.abs(u + Math.sin(hi*5 + grain)*.07 - seam2) < .55/Math.max(3, Math.hypot(w, d)) && hi < .93) col = CRACK; if (hi > .9 + Math.sin(u*13 + grain)*.07) col = SNOW[lit > .1 ? 3 : 1]; }      // (the snow cap hanging over its edge)
        P.c[i*4] = col[0]; P.c[i*4 + 1] = col[1]; P.c[i*4 + 2] = col[2]; P.c[i*4 + 3] = 255; } } }
}
const canvasOf = (w, h, data) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); im.data.set(data); g.putImageData(im, 0, 0); return c; };      // (drawlint: kept with its piece in CACHE)
/* the built picture on its canvas: a blue line round it where it stands against the land, none at its foot, where snow has
   drifted up against the ice unevenly */
function finish(P, r, {line = true, drift = 1} = {}){
  const {w, h, c} = P, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && c[(y*w + x)*4 + 3] > 0, put = [];
  for (let x = 0; x < w; x++){ let f = -1; for (let y = h - 1; y >= 0; y--) if (on(x, y)){ f = y; break; } if (f < 0) continue;
    if (drift && f >= P.ay - 7){ const n = Math.round(drift*(.5 + .5*Math.sin(x*.7 + P.ax) + r()*.8)); for (let k = 0; k <= n; k++) put.push([x, f - k + 1, k === n ? SNOW[2] : SNOW[k ? 1 : 0]]); } }
  if (line) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x, y + 1) || (on(x - 1, y) && !on(x - 1, y - 99)) || on(x + 1, y)) && y < P.ay + 2) put.push([x, y, LINE]);
  for (const [x, y, q] of put){ if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = (y*w + x)*4; c[i] = q[0]; c[i + 1] = q[1]; c[i + 2] = q[2]; c[i + 3] = 255; }
    // its shade on the snow: the blocks' own outline thrown down to the right, blue as shade on snow is, its edge paler
  const sw = w + SHX, hh = h + SHY, S = new Uint8ClampedArray(sw*hh*4), M = P.sh, at = (x, y) => x >= 0 && y >= 0 && x < sw && y < hh ? M[y*sw + x] : 0;
  for (let y = 0; y < hh; y++) for (let x = 0; x < sw; x++){ const n = at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1); if (!at(x, y) && n < 2) continue; const i = (y*sw + x)*4; S[i] = 24; S[i + 1] = 52; S[i + 2] = 104; S[i + 3] = n < 4 ? 130 : 235; }
  return {c: canvasOf(w, h, c), ax: P.ax, ay: P.ay, w, h, shade: {c: canvasOf(sw, hh, S), dx: 0, dy: 0, a: .42}}; }

/* the bergs: [x, y, half width, half depth, height, yaw, roll, pitch, taper] a block, back to front as it pleases */
const SHAPES = [
  [[-8, -1, 9, 7, 13, .25, -.04, 0, .93], [9, 1, 6, 6, 11, .1, .16, 0, .9], [18, 4, 3, 3, 4, .7]],                     // a flat-topped berg split in two
  [[2, 0, 11, 3.5, 17, -.3, .5, -.1, .8], [-8, 3, 4, 4, 5, .8, -.2], [13, 4, 4, 3, 4, .2, .3], [3, 6, 3, 2.5, 3, .5]],      // a great slab heaved up on its edge
  [[0, -1, 6.5, 6, 25, .5, .05, 0, .34], [-8, 2, 5, 5, 11, .2, -.1, 0, .6], [7, 3, 4.5, 4, 8, .9, .12, 0, .6]],             // a pinnacle and its two shoulders
  [[0, 0, 14, 7, 11, .18, -.34, 0, .92], [-13, 4, 4, 3, 4, .5, .2]],                                                     // a ramp, one end sunk
  [[-9, -2, 6, 5, 8, .6, .24, .1], [3, -3, 7, 5, 11, -.4, -.22], [11, 2, 5, 4, 7, .3, .35], [-3, 5, 6, 4, 6, .15, -.3, .2], [-15, 4, 3, 2.5, 3, .9], [17, 6, 2.5, 2, 2.5, .2]],      // a heap of five or six
  [[-9, 0, 8, 6, 16, .3, .1, 0, .62], [9, 1, 6.5, 6, 11, .1, -.3, 0, .8], [3, 0, 10, 5, 6, .1, .2, 0, .8, 9], [17, 5, 4, 3, 4, .5, .2]],         // a berg the sea wore a hole through
  [[0, 0, 19, 8, 6, .12, .03, 0, .88], [-8, -2, 7, 5, 9, .3, -.05, 0, .8], [15, 5, 4, 3, 4, .6]],                          // a long low raft with a hump
  [[4, -2, 5, 7, 20, .35, .3, 0, .42], [-5, 1, 4.5, 6, 11, .5, .34, 0, .55], [12, 3, 5, 4, 5, -.2, -.2], [-12, 4, 3, 3, 3.5, .4, .3]],                       // two fins leaning the one way, the lesser behind
  [[-7, -1, 6, 7, 17, .15, -.03, 0, .9], [3, 0, 6, 7, 11, .15, .02, 0, .92], [12, 1, 5, 6, 6, .15, .05, 0, .92]],            // steps, going down to the right
  [[-7, 0, 4, 3.5, 6, .7, .15], [2, -3, 3.5, 3, 5, .2, -.25], [8, 3, 4.5, 3.5, 5, -.3, .2], [-1, 6, 2.5, 2, 3, .5], [-14, 5, 2, 2, 2, .1], [14, -2, 2, 2, 2.5, .8]]];      // growlers scattered
export const BERGS = SHAPES.length, BERG_SIZE = [.62, .86, 1.12];
export function berg(v, size = 1, flip = 0){ v = ((v % BERGS) + BERGS) % BERGS;
  return CACHE.take(`b${v}|${size}|${flip}`, () => { const k = BERG_SIZE[size], r = rnd(v*433 + size*71 + flip*19 + 7), W = Math.ceil(50*k + 8), H = Math.ceil(38*k + 6), P = sheet(W, H, W >> 1, H - Math.ceil(8*k) - 2), m = flip ? -1 : 1;
    for (const [x, y, w, d, h, yaw = 0, roll = 0, pitch = 0, tp = .86, z] of SHAPES[v]) block(P, r, [x*k*m, y*k, w*k, d*k, h*k, (yaw + (r() - .5)*.2)*m, (roll + (r() - .5)*.06)*m, pitch, tp, z ? z*k : -1]);
    return finish(P, r, {drift: size ? 1.4 : .8}); }); }

/* a pressure ridge: dir 0 to 4, how its line lies on the screen (from rising to the right, through level, to falling) */
export const RIDGE_DIRS = 5, RIDGE_KINDS = 4;
export function ridge(v, dir){ v = ((v % RIDGE_KINDS) + RIDGE_KINDS) % RIDGE_KINDS;
  return CACHE.take(`r${v}|${dir}`, () => { const r = rnd(v*167 + dir*29 + 11), L = [17, 23, 13, 27][v], a = (dir - 2)*.62, dx = Math.cos(a), dy = Math.sin(a), W = Math.ceil(L*2*dx + 20), H = Math.ceil(L*Math.abs(dy) + 22), P = sheet(W, H, W >> 1, Math.round(H - 5 - L*Math.abs(dy)*.5));
    const bend = (r() - .5)*7, peak = (r() - .5)*.9; let t = -1;
    while (t < 1){ const e = Math.max(.12, 1 - Math.abs(t - peak)*(t < peak ? .75 : .95)), off = bend*(t*t - .4) + (r() - .5)*4.5, h = (4 + r()*7)*e + 1.5, w = 2.2 + r()*3.4*(.4 + e*.7);
      if (r() < .9) block(P, r, [t*L*dx - dy*off, t*L*dy + dx*off, w, 1.6 + r()*1.8, h, (r() - .5)*1.5, (r() - .4)*1.5, (r() - .5)*.6, .72 + r()*.28]);
      if (r() < .3) block(P, r, [t*L*dx - dy*off + (r() - .5)*7, t*L*dy + dx*off + 3 + r()*3, 1.2 + r()*1.3, 1 + r(), 1.4 + r()*1.6, r()*3, (r() - .5)*.8]);      // (rubble at its foot)
      t += (3.4 + r()*3.6)/L; }
    return finish(P, r, {drift: .7}); }); }

/* sastrugi: long low ridges the wind cut, all one way (the map's north wind), each a lit crest over its blue lee */
export const SASTRUGI = 8;
export function sastrugi(v){ v = ((v % SASTRUGI) + SASTRUGI) % SASTRUGI;
  return CACHE.take(`s${v}`, () => { const r = rnd(v*61 + 3), W = 58, H = 24, P = sheet(W, H, W >> 1, H >> 1), n = 2 + v % 4, put = (x, y, q, a = 255) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y*W + x)*4; P.c[i] = q[0]; P.c[i + 1] = q[1]; P.c[i + 2] = q[2]; P.c[i + 3] = a; };
    const LEE = H6('#a3bcdb'), DEEP = H6('#84a2c8');
    for (let k = 0; k < n; k++){ const L = 15 + r()*(k ? 16 : 30), x0 = 3 + r()*(W - L - 6), y0 = 3 + (k + .3 + r()*.5)*(H - 7)/n, sl = -.16 - r()*.08, c = r()*9;
      for (let x = 0; x < L; x++){ const t = x/L, th = Math.sin(Math.min(1, t*1.6 + .12)*Math.PI*.5)*(1 - t*t)*3.4, y = y0 + x*sl + Math.sin(x*.33 + c)*.7; if (th < .35) continue;      // (blunt to the wind, drawn out behind)
        put(x0 + x, y, SNOW[3]); if (th > 1.1) put(x0 + x, y + 1, SNOW[3]); const q = th > 1.1 ? 2 : 1; put(x0 + x, y + q, th > 1.9 ? DEEP : LEE); if (th > 1.9) put(x0 + x, y + q + 1, LEE); if (th > 2.9) put(x0 + x, y + q + 2, LEE, 150); } }
    return finish(P, r, {line: false, drift: 0}); }); }

/* a lead's colour at a ground pixel, or null off it: dark water under the ice, the far bank's cut face blue above it with a
   white lip, flat glints of sky; d(x, y) how far inside it a point lies (realmmap.js World.leadAt) */
const LEAD = ['#122a42', '#1b3a58', '#28506f', '#7fa8c4'].map(H6), WALL = ['#5f95bd', '#9cc6e0'].map(H6);
export function leadCol(d, x, y, px, py, t){ const m = d(x, y) + (t - .5)*2; if (m < -1.6) return null; if (m < 0) return m > -.9 ? SNOW[3] : SNOW[1];
  const up = d(x - 1.5, y - 1.5); if (up < 0) return WALL[1]; if (d(x - 3.2, y - 3.2) < 0) return WALL[0];
  return m > 1.5 && glint(px, py, .1) ? LEAD[3] : m > 3.2 ? LEAD[0] : m > 1.4 ? LEAD[1] : LEAD[2]; }
