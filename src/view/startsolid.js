/* Solids for a start page scene seen at an angle (iq-m5-423; the user, 23 Dec: "id figure it would be a bit more 3d
   though, everything face on looks odd too"). A camera a little above the square; flat faces placed in the world in
   metres (x right, y up, z away), each pixel finding the face and the block of stone, slate or board it lies on. Then
   one light for all of them: lanterns warm and near, the moon cool from one side, with the moon's shadows cast from
   roof to wall. A block is one flat colour off the scene's ramps, so it stays pixel art and never a smooth render.
   View only. */
import { hex, hash, pick, clamp, stepOf, rampFor } from './startbits.js';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dt3 = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], unit = a => { const m = Math.hypot(...a) || 1; return a.map(q => q/m); };
const crs = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
/* a block's ramp is warm, middling or cold, never a chequer of two: its share kept off rampFor's blends */
export const snap = ([w, c]) => { const s = w + c || 1e-6, sh = c/s, k = sh > .6 && sh <= .64 ? .59 : sh >= .3 && sh < .34 ? .35 : sh; return [s*(1 - k), s*k]; };
export class Cam {
  constructor(o){ Object.assign(this, o); }      // f (pixels a metre at a metre), cx, hy (the horizon's row), h (its height)
  at(p){ return [this.cx + this.f*p[0]/p[2], this.hy + this.f*(this.h - p[1])/p[2]]; }
  /* the point of a level (y metres up) seen at a pixel */
  ground(sx, sy, y = 0){ const z = this.f*(this.h - y)/(sy - this.hy); return [(sx - this.cx)*z/this.f, y, z]; }
  /* a corner's own frame: a runs right and away, b left and away, by yaw degrees */
  frame(o, yaw){ const c = Math.cos(yaw*Math.PI/180), s = Math.sin(yaw*Math.PI/180); return (a, b, y = 0) => [o[0] + a*c - b*s, o[1] + y, o[2] + a*s + b*c]; } }
export class Solids {
  constructor(cam, W, H, light){ Object.assign(this, {cam, W, H, light, faces: [], shades: []}); this.Z = new Float32Array(W*H); this.F = new Int16Array(W*H).fill(-1); this.K = new Int32Array(W*H); }
  /* a flat face. m: {R ramps {warm, mid, cold}, block(u, v) -> number, d steps darker, g gain, seam [under a block, over and left of it, right of it], dk(u, v) more steps, emit(u, v, x, y) its own colour}; u runs from pts[0] to pts[1] */
  face(pts, m, o = {}){ const {cam, W, H} = this, S = pts.map(p => cam.at(p)); let n = o.n || unit(crs(sub(pts[1], pts[0]), sub(pts[2], pts[0]))); const eye = [0, cam.h, 0]; if (dt3(n, sub(eye, pts[0])) < 0) n = n.map(q => -q);
    if (o.cast) this.shade(pts); if (o.hidden) return;
    const U = unit(sub(pts[1], pts[0])); let V = crs(n, U); if (V[1] < 0 || (Math.abs(V[1]) < 1e-6 && V[2] < 0)) V = V.map(q => -q); const k = dt3(n, sub(pts[0], eye)), fi = this.faces.push({n, m}) - 1, bias = 1 + (o.bias || 0);
    const x0 = Math.max(0, Math.floor(Math.min(...S.map(p => p[0])))), x1 = Math.min(W - 1, Math.ceil(Math.max(...S.map(p => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...S.map(p => p[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...S.map(p => p[1]))));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const X = x + .5, Y = y + .5; let ins = false; for (let i = 0, j = S.length - 1; i < S.length; j = i++) if ((S[i][1] > Y) !== (S[j][1] > Y) && X < (S[j][0] - S[i][0])*(Y - S[i][1])/(S[j][1] - S[i][1]) + S[i][0]) ins = !ins; if (!ins) continue;
      const r = [(X - cam.cx)/cam.f, (cam.hy - Y)/cam.f, 1], z = k/dt3(n, r), iz = bias/z, q = y*W + x; if (!(z > 0) || iz <= this.Z[q]) continue;
      const P = [r[0]*z, cam.h + r[1]*z, z], e = sub(P, pts[0]), u = dt3(e, U), v = dt3(e, V); if (m.cut && m.cut(u, v)) continue; this.Z[q] = iz; this.F[q] = fi; this.K[q] = m.block ? m.block(u, v, x, y) : 0; } }
  shade(pts){ const n = unit(crs(sub(pts[1], pts[0]), sub(pts[2], pts[0]))), A = [0, 1, 2].filter(i => i !== [0, 1, 2].reduce((a, b) => Math.abs(n[b]) > Math.abs(n[a]) ? b : a)); this.shades.push({n, k: dt3(n, pts[0]), A, P: pts.map(p => [p[A[0]], p[A[1]]])}); }
  /* does anything stand between a point and a light that way, nearer than far? */
  blocked(p, d, far = 1e9){ for (const s of this.shades){ const q = dt3(s.n, d); if (Math.abs(q) < 1e-6) continue; const t = (s.k - dt3(s.n, p))/q; if (t < .06 || t > far) continue; const X = p[s.A[0]] + d[s.A[0]]*t, Y = p[s.A[1]] + d[s.A[1]]*t, P = s.P; let ins = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > Y) !== (P[j][1] > Y) && X < (P[j][0] - P[i][0])*(Y - P[i][1])/(P[j][1] - P[i][1]) + P[i][0]) ins = !ins; if (ins) return true; } return false; }
  /* a line of w pixels from p to q, in front of the face it lies on: a beam, a ridge, an edge */
  line(p, q, m, o = {}){ const {W, H} = this, a = this.cam.at(p), b = this.cam.at(q), dx = b[0] - a[0], dy = b[1] - a[1], N = Math.max(1, Math.round(Math.max(Math.abs(dx), Math.abs(dy)))), fi = this.faces.push({n: o.n || [0, .3, -1], m}) - 1, w = o.w || 1, flat = Math.abs(dx) >= Math.abs(dy);
    for (let i = 0; i <= N; i++){ const t = i/N, iz = ((1 - t)/p[2] + t/q[2])*(1 + (o.bias ?? .012)); for (let k = 0; k < w; k++){ const x = Math.floor(a[0] + dx*t) + (flat ? 0 : k), y = Math.floor(a[1] + dy*t) + (flat ? k : 0), z = y*W + x; if (x < 0 || y < 0 || x >= W || y >= H || iz <= this.Z[z]) continue; this.Z[z] = iz; this.F[z] = fi; this.K[z] = k*64 + (m.block ? 0 : i >> 3); } } }
  /* is a pixel free in front of depth z there? (for what is painted by hand between the solids) */
  put(B, x, y, z, c, a){ x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.W || y >= this.H || 1/z <= this.Z[y*this.W + x]) return; B.set(x, y, c, a); }
  lit(P, n, moon = true){ const L = this.light; let w = 0, c = L.sky*(.72 + .28*n[1]) + (moon ? L.moon.k*Math.max(0, dt3(n, L.moon.d)) : 0); for (const l of L.lamps){ const e = sub(l.p, P), d = Math.hypot(...e), q = clamp((dt3(n, e)/(d || 1) + l.wrap)/(1 + l.wrap), 0, 1); w += l.k*q/(1 + (d/l.r)**2)**1.5; } return snap([w, c]); }
  /* the light laid on: a block's own share at its middle, the moon's shadows pixel by pixel, the joints between blocks */
  *render(B){ const {W, H, cam, F, K, Z} = this, blk = new Map(), key = q => F[q]*1e6 + K[q], pos = (x, y) => { const z = 1/Z[y*W + x]; return [(x + .5 - cam.cx)*z/cam.f, cam.h + (cam.hy - y - .5)*z/cam.f, z]; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const q = y*W + x; if (F[q] < 0) continue; const k = key(q); let b = blk.get(k); if (!b) blk.set(k, b = {x: 0, y: 0, z: 0, n: 0}); const p = pos(x, y); b.x += p[0]; b.y += p[1]; b.z += p[2]; b.n++; }
    yield;
    const md = this.light.moon.d;
    for (let y = 0; y < H; y++){ if (y % 48 === 47) yield; for (let x = 0; x < W; x++){ const q = y*W + x, f = this.faces[F[q]]; if (!f) continue; const {m, n} = f;
        if (m.emit){ const c = m.emit(K[q], x, y); B.set(x, y, typeof c === 'string' ? hex(c) : c); continue; }
        const b = blk.get(key(q)); if (!b.on){ const p = [b.x/b.n, b.y/b.n, b.z/b.n], h = hash(K[q] % 9973, F[q], 5); b.v = h < (m.wear ?? .22) ? 1 : h > .92 && !m.even ? -1 : 0; b.on = this.lit(p, n); b.off = this.lit(p, n, false); }
        const sh = dt3(n, md) > .05 && !m.noSh && this.blocked(pos(x, y), md), [w, c] = sh ? b.off : b.on, same = (xx, yy) => xx >= 0 && yy >= 0 && xx < W && yy < H && (F[yy*W + xx] !== F[q] || K[yy*W + xx] === K[q]), s = m.seam || [0, 0];
        let i = stepOf((w + c)*(m.g || 1.1)) + (m.d || 0) + b.v; if (!same(x, y + 1)) i += s[0]; else if (!same(x + 1, y)) i += s[2] ?? s[0]; else if (!same(x, y - 1) || !same(x - 1, y)) i += s[1]; else if (hash(x, y, 13) < .04) i++;
        B.set(x, y, pick(rampFor(m.R, w, c, x, y), clamp(i, 0, 6))); } } }
}
