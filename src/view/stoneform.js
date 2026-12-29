// What gets up out of the place itself and comes after the Company (view/filmchase.js), and what it leaves behind it: the
// thing from its own page, and heaps of broken stone, bone and timber drawn as solids a pixel at a time and kept, blocks
// with knocked corners, lit as the dungeons' walls are (the top, then the left face, then the right), and cracked.
import { COLOSSUS } from './colossusmeta.js';
const h1 = n => { n = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); n ^= n >>> 15; n = Math.imul(n, 0x85ebca6b); return ((n ^ (n >>> 13)) >>> 0)/4294967296; };
/* each stuff's ramp, bright to dark, and what burns in its joints */
const RAMP = {tomb: [[206, 200, 184], [168, 162, 150], [128, 123, 118], [92, 88, 90], [60, 57, 64], [34, 32, 40]], idol: [[216, 192, 142], [178, 152, 108], [138, 114, 84], [98, 80, 66], [64, 52, 50], [36, 30, 34]], rock: [[164, 160, 158], [128, 124, 126], [96, 93, 99], [70, 67, 76], [47, 45, 55], [27, 26, 35]],
  bone: [[236, 226, 200], [208, 194, 162], [168, 152, 124], [122, 108, 92], [80, 70, 66], [44, 38, 42]], wood: [[176, 132, 84], [142, 100, 60], [108, 74, 46], [78, 52, 36], [52, 35, 28], [30, 21, 20]], iron: [[150, 154, 164], [112, 116, 128], [80, 84, 96], [56, 58, 70], [38, 39, 50], [22, 22, 30]], dust: [[196, 188, 172], [172, 164, 150], [146, 139, 128], [118, 112, 106], [90, 86, 84], [60, 57, 60]]};
export const HEAT = {tomb: [[206, 246, 255], [110, 206, 236], [44, 122, 168]], idol: [[255, 244, 190], [255, 186, 74], [206, 92, 30]], rock: [[255, 226, 170], [255, 142, 52], [196, 58, 24]], ash: [[255, 236, 160], [255, 132, 36], [190, 44, 16]], brood: [[240, 255, 190], [176, 222, 84], [70, 128, 40]]};
const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0]*c + p[2]*s, p[1], -p[0]*s + p[2]*c]; }, rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0]*c - p[1]*s, p[0]*s + p[1]*c, p[2]]; }, rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1]*c - p[2]*s, p[1]*s + p[2]*c]; };
const FACES = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
/* a block: c its middle, s its half sides (ahead, across, up), m what it is, r how knocked about, turn [pitch, yaw, roll] */
const blk = (c, s, m, turn, r, id) => ({c, s, m, turn: turn || [0, 0, 0], r: r == null ? .16 : r, id: id || 0});
/* the picture of a set of blocks: yaw the way it faces, cut: nothing under the floor, dust: how much still lies on it */
function paint(B, o){ const W = o.W, H = o.H, AX = o.ax, AY = o.ay, Z = new Float32Array(W*H).fill(-1e9), id = new Int16Array(W*H).fill(-1), P = new Uint8ClampedArray(W*H*4), K0 = o.k || 1, up = 19.6*K0;
  B.forEach((b, n) => { const V = []; for (let k = 0; k < 8; k++){ let p = [k & 4 ? 1 : -1, k & 2 ? 1 : -1, k & 1 ? 1 : -1].map((q, a) => q*b.s[a]*(1 - b.r*h1(b.id*97 + k*13 + a*7 + 5))); p = rotZ(rotX(rotY(p, b.turn[2]), b.turn[0]), b.turn[1]); p = [p[0] + b.c[0], p[1] + b.c[1], p[2] + b.c[2] + (o.dz || 0)]; V.push(rotZ(p, o.yaw || 0)); }
    const Q = V.map(p => [AX + (p[0] - p[1])*16*K0, AY + (p[0] + p[1])*8*K0 - p[2]*up, (p[0] + p[1])*.612 + p[2]*.5, p]), R = RAMP[b.m] || RAMP.rock, hot = b.m === 'hot' ? HEAT[o.heat || 'rock'] : null;
    FACES.forEach((F, fi) => { const a = V[F[0]], c1 = V[F[1]], c2 = V[F[3]], u = [c1[0] - a[0], c1[1] - a[1], c1[2] - a[2]], v = [c2[0] - a[0], c2[1] - a[1], c2[2] - a[2]]; let nx = u[1]*v[2] - u[2]*v[1], ny = u[2]*v[0] - u[0]*v[2], nz = u[0]*v[1] - u[1]*v[0]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const m = V.reduce((s, p) => [s[0] + p[0]/8, s[1] + p[1]/8, s[2] + p[2]/8], [0, 0, 0]), q = F.reduce((s, k) => [s[0] + V[k][0]/4, s[1] + V[k][1]/4, s[2] + V[k][2]/4], [0, 0, 0]); if (nx*(q[0] - m[0]) + ny*(q[1] - m[1]) + nz*(q[2] - m[2]) < 0){ nx = -nx; ny = -ny; nz = -nz; } if ((nx + ny)*.612 + nz*.5 <= 0) return;
      const lum = .3 + .5*Math.max(0, nz) + .3*Math.max(0, ny) + .02*Math.max(0, nx);
      for (const T of [[F[0], F[1], F[2]], [F[0], F[2], F[3]]]){ const [A, C, D] = T.map(k => Q[k]), det = (C[0] - A[0])*(D[1] - A[1]) - (D[0] - A[0])*(C[1] - A[1]); if (Math.abs(det) < .2) continue;
        const x0 = Math.max(0, Math.floor(Math.min(A[0], C[0], D[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(A[0], C[0], D[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], C[1], D[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(A[1], C[1], D[1])));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const X = x + .5 - A[0], Y = y + .5 - A[1], s = (X*(D[1] - A[1]) - (D[0] - A[0])*Y)/det, t = ((C[0] - A[0])*Y - X*(C[1] - A[1]))/det; if (s < -.001 || t < -.001 || s + t > 1.001) continue;
          const z = A[2] + s*(C[2] - A[2]) + t*(D[2] - A[2]), i = y*W + x; if (z <= Z[i]) continue; const wz = A[3][2] + s*(C[3][2] - A[3][2]) + t*(D[3][2] - A[3][2]); if (o.cut && wz < 0) continue;
          Z[i] = z; id[i] = n*8 + fi; const j = i*4; if (hot){ const k = hot[wz*7 % 1 > .5 ? 0 : 1]; P[j] = k[0]; P[j + 1] = k[1]; P[j + 2] = k[2]; P[j + 3] = 255; continue; }
          /* its grain: blotches, a crack or two across a face, grit; and the dust that has settled on what looks up */
          const wx = A[3][0] + s*(C[3][0] - A[3][0]) + t*(D[3][0] - A[3][0]), wy = A[3][1] + s*(C[3][1] - A[3][1]) + t*(D[3][1] - A[3][1]), lx = (nz > .6 ? wx : wx + wy)*6*K0 + b.id*3.7, ly = (nz > .6 ? wy : wz)*6*K0 + b.id*1.9, bl = Math.sin(lx*1.3 + Math.sin(ly*.9)*1.6)*Math.sin(ly*1.1 + 1.7), cr = Math.abs(Math.sin(lx*.55 + Math.sin(ly*.8 + b.id)*1.3 + b.id*2.1)) < .055 && b.m !== 'bone';
          let L = lum + bl*.055 + (h1(x*31 + y*57 + b.id) - .5)*.05 - (cr ? .3 : 0); const e = Math.min(s, t, 1 - s - t); if (nz > .5 && e < .05) L += .08;
          const D0 = (o.dust || 0) > 0 && nz > .3 && h1(b.id*7 + Math.floor(lx) + Math.floor(ly)*13) < o.dust*(.55 + nz*.5), K = (D0 ? RAMP.dust : R)[Math.max(0, Math.min(5, Math.floor((1.02 - L)*6)))];
          P[j] = K[0]; P[j + 1] = K[1]; P[j + 2] = K[2]; P[j + 3] = 255; } } }); });
  /* where one block stands before another, a dark line; and the whole edged in its own dark */
  const out = new Uint8ClampedArray(P); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x, j = i*4; if (!P[j + 3]){ let near = 0; for (const k of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) if (k >= 0 && P[k*4 + 3]) near = 1; if (near){ out[j] = 16; out[j + 1] = 13; out[j + 2] = 20; out[j + 3] = 235; } continue; }
    const b = B[id[i] >> 3]; if (b.m === 'hot') continue; for (const k of [i + 1, i + W, i - 1, i - W]) if (k >= 0 && k < W*H && P[k*4 + 3] && (id[k] >> 3) !== (id[i] >> 3) && Z[k] - Z[i] > .09){ for (let a = 0; a < 3; a++) out[j + a] = P[j + a]*.46; break; } }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), I = g.createImageData(W, H); I.data.set(out); g.putImageData(I, 0, 0); return c; }

const KEPT = new Map();
function kept(key, make, most){ let c = KEPT.get(key); if (c){ KEPT.delete(key); KEPT.set(key, c); return c; } if (KEPT.size >= (most || 70)) KEPT.delete(KEPT.keys().next().value); KEPT.set(key, c = make()); return c; }

/* ---- the thing itself: sculpted by tools/art/colossus.mjs, a look to a page, and only the one wanted is ever loaded. o:
   {look, face: quarter turns 0 to 4 by halves (0 along x, 1 along y), pose: its name on the page}. Gives the picture, its
   box, where its corner lies from the middle of its feet, and whether it is the other way round; null until it has come */
export const LOOKS = {ossuary: 'tomb', mountain: 'rock', engine: 'idol', ash: 'ash', brood: 'brood'};
const PAGES = new Map();
export function thingPage(look){ let P = PAGES.get(look); if (P || typeof Image === 'undefined') return P; const box = COLOSSUS[look], rows = Object.values(box).reduce((m, b) => Math.max(m, b[1] + b[3]), 0), src = `assets/film/colossus-${look}.png`; P = {img: new Image(), box, ok: false}; PAGES.clear(); PAGES.set(look, P); let tried = false;
  P.img.onload = () => { if (P.img.height < rows && !tried){ tried = true; P.img.src = src + '?__fresh=' + Date.now(); return; } P.ok = true; }; P.img.src = src; return P; }      /* (a page shorter than its boxes is a stale copy: fetched once more past every cache, as view/warart.js) */
const TURN = [[0, 0], [1, 0], [0, 1], [4, 1], [3, 1], [2, 0], [3, 0], [4, 0]];
export function stoneThing(o){ const P = thingPage(o.look); if (!P || !P.ok) return null; const [n, flip] = TURN[((Math.round(o.face*2) % 8) + 8) % 8], b = P.box[o.pose + ':' + n]; return b ? {img: P.img, x: b[0], y: b[1], w: b[2], h: b[3], ox: flip ? -b[4] - b[2] : b[4], oy: b[5], flip: !!flip} : null; }

/* what lies broken: a heap of blocks (stuff, and what is mixed in), n how many, wide how far they lie; lean: stood across a doorway instead */
export function stoneHeap(stuff, mix, v, wide, high, turn){ return kept(['heap', stuff, mix, v, wide, high, turn].join(), () => { const B = [], n = Math.round(7 + wide*high*9); for (let k = 0; k < n; k++){ const a = h1(v*131 + k*17)*6.283, r = Math.sqrt(h1(v*77 + k*29))*wide, z = Math.max(.08, (1 - r/wide)*high*(.35 + h1(v + k*41)*.75)), s = .11 + h1(v*3 + k*53)*.17, plank = mix && k % 3 === 0; B.push(blk([Math.cos(a)*r*(turn ? .5 : 1), Math.sin(a)*r*(turn ? 1 : .5 + .5*(turn == null)), z], plank && mix !== 'bone' ? [.07, .4 + s, .09] : [s, s*(.7 + h1(k + v)*.6), s*.8], plank ? mix : stuff, [h1(k*7 + v)*1.2 - .6, a, h1(k*11 + v)*1.2 - .6], .34, k + v*40)); }
  return paint(B, {W: 72, H: 60, ax: 36, ay: 44, cut: true}); }, 70); }
export const HEAP = {ax: 36, ay: 44};
