/* The townsfolk drawn from a word on each of them (row 31 of the look-over: strangers saw "the same five people" in every
   town). tools/art/heroes82.py draws each kind of townsperson once; here the same figure, on the same 26 x 40 grid with
   the feet at (13, 34) and in the same one sun, is dressed at run time from a small record (view/folklook.js folkOf): age,
   build, skin, face, hair, beard, garment and its cloths, what is over it, headgear and what they carry, front and back.
   So the rig (view/rig.js) cuts it, poses it and lights it as it does any of the people.

   A dressed person is a sprite named `<base>~<key>`: the base first, so all that asks what somebody is (a guard, a child,
   one who holds a long thing) reads it as before; '~s' marks a long thing held, which keeps the arm still. Each is painted
   when first wanted into a cell of one small sheet (FOLK.cols x FOLK.rows, 2 MB for good); a cell painted over takes its
   name out of META, and folkReady paints it again from its record if it is ever wanted again. Pure looks: no sim state. */
import { META, setFolkPage } from '../gfx/draw.js';

const W = 26, H = 40, AX = 13, AY = 34;
export const FOLK = {on: true, cols: 38, rows: 12, painted: 0, SW: 1026, SH: 492};
/* ------------------------------------------------------------------ colours: 0xRRGGBB, and ramps lightest first */
const hx = c => typeof c === 'string' ? parseInt(c.slice(1), 16) : c;
const mix = (a, b, k) => { a = hx(a); b = hx(b); const m = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255))*k); return m(16) << 16 | m(8) << 8 | m(0); };
const RAMPS = new Map();
const R4 = c => { let r = RAMPS.get(c); if (!r) RAMPS.set(c, r = [mix(c, 0xfff4dc, .42), hx(c), mix(c, 0x1c1428, .34), mix(c, 0x1c1428, .6)]); return r; };
const rs = a => a.map(hx);
export const TONES = {pale: rs(['#fbe2cc', '#ecc0a2', '#c8927c', '#8e6066']), fair: rs(['#f6d2ac', '#e0a880', '#b4785a', '#7c4c48']), olive: rs(['#e8bc8c', '#c8925e', '#98643e', '#663e36']),
  tan: rs(['#d8a070', '#b47a4c', '#865234', '#58342c']), brown: rs(['#c08a60', '#9a6442', '#6e432e', '#472822']), dark: rs(['#a87452', '#7e5036', '#583626', '#3a221c'])};
const LIP = {pale: '#c86a62', fair: '#b85c4c', olive: '#a4523e', tan: '#94482e', brown: '#7a3a28', dark: '#5e2c22'};
const FACES = {m: ['..1112..', '.111222.', '11b2b22.', '12e2e22.', '2r22223.', '.32222..', '..3322..', '..433...'], mj: ['..1112..', '.111222.', '11b2b22.', '12e2e22.', '2r22223.', '.322m22.', '..33222.', '..433...'],
  ml: ['..1112..', '.111222.', '1bb2b22.', '12e2e2..', '2r2w223.', '.32322..', '..3322..', '..433...'], mo: ['..1112..', '.111222.', '1wb2b22.', '12e2e22.', '2r2w223.', '.3w222..', '..3322..', '..433...'],
  f: ['..1112..', '.111222.', '1122222.', '12e2e2c.', '2r22222.', '.3222l..', '..332...', '..43....'], fr: ['..1112..', '.111222.', '1122222.', '12e2e2c.', '2r22222.', '.3222l2.', '..3322..', '..43....'],
  fo: ['..1112..', '.111222.', '1w22222.', '12e2e2..', '2r2w222.', '.3222l..', '..332...', '..43....'], y: ['..1112..', '.111222.', '1122222.', '12e2e2c.', '2r22222.', '.32222..', '..332...', '..43....']};
export const HAIRC = {black: rs(['#5a5260', '#3a3442', '#262230', '#18161e']), dark: rs(['#7a5a46', '#563c2e', '#3c2820', '#261a18']), brown: rs(['#a8784e', '#7c5434', '#583824', '#38241c']),
  auburn: rs(['#c8724a', '#9a4a2e', '#6c3024', '#42201c']), ginger: rs(['#f0a060', '#d0743a', '#9a4c26', '#62301e']), golden: rs(['#f4d888', '#dcaa50', '#a87a34', '#6e4c24']),
  flaxen: rs(['#f6e8bc', '#dcc48a', '#a88e58', '#6e5a38']), grey: rs(['#dcdad6', '#aeaaa6', '#7e7a7a', '#54505a']), white: rs(['#fffcf4', '#ece6dc', '#c4bcb4', '#8a8290'])};
const LEATH = rs(['#c08a58', '#8a5a34', '#5e3c26', '#3a261c']), DLEATH = rs(['#7a5a42', '#543a2a', '#38261e', '#221816']), STEEL = rs(['#eef0f4', '#b8bec8', '#6e7686', '#454a5a']), HEMP = rs(['#d8c090', '#ac9060', '#7c6442', '#54422e']),
  LINEN = rs(['#ece2ca', '#d0c5aa', '#a69b86', '#726a62']), WOOD = rs(['#c8925e', '#9a6a40', '#6c4628', '#46301e']), WICK = rs(['#e8c88a', '#c09a58', '#8a6a3a', '#5a4428']);
/* ------------------------------------------------------------------ the kit, as heroes82.py's: a figure being painted, and its masses */
let A = null, NO = null, BK = false;
const g0 = (x, y) => x >= 0 && y >= 0 && x < W && y < H ? A[y*W + x] : 0;
const p = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) A[y*W + x] = c + 0x1000000; };
const lit = (x, y, c) => { p(x, y, hx(c)); NO[(y | 0)*W + (x | 0)] = 1; };
const pts = (list, c) => { for (const [x, y] of list) p(x, y, c); };
const box = (x0, y0, x1, y1, f) => { const o = []; for (let y = Math.max(0, y0 | 0); y <= Math.min(H - 1, y1 | 0); y++) for (let x = Math.max(0, x0 | 0); x <= Math.min(W - 1, x1 | 0); x++) if (f(x + .5, y + .5, x, y)) o.push(y*W + x); return o; };
const seg = (x0, y0, x1, y1, r) => { const dx = x1 - x0, dy = y1 - y0, L = dx*dx + dy*dy; return box(Math.min(x0, x1) - r - 1, Math.min(y0, y1) - r - 1, Math.max(x0, x1) + r + 1, Math.max(y0, y1) + r + 1,
  (x, y) => { const t = L ? Math.max(0, Math.min(1, ((x - x0)*dx + (y - y0)*dy)/L)) : 0; return Math.hypot(x - x0 - t*dx, y - y0 - t*dy) <= r; }); };
const ell = (cx, cy, rx, ry, cond) => box(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y, ix, iy) => ((x - cx)/rx)**2 + ((y - cy)/ry)**2 <= 1 && (!cond || cond(ix, iy)));
const poly = P => { let x0 = 99, x1 = 0, y0 = 99, y1 = 0; for (const [x, y] of P){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return box(x0 - 1, y0 - 1, x1 + 1, y1 + 1, (x, y) => { let q = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi)*(y - yi)/(yj - yi + 1e-9) + xi) q = !q; } return q; }); };
/* a mass in the one sun: each row's left lit, its right in shade, its top edge catching the light, its underside darker */
function band(P, R, k = 0, c0 = .3, c1 = .72){ const S = P instanceof Set ? P : new Set(P), lo = {}, hi = {}; for (const i of S){ const y = i/W | 0, x = i % W; if (!(lo[y] <= x)) lo[y] = x; if (!(hi[y] >= x)) hi[y] = x; }
  for (const i of S){ const y = i/W | 0, x = i % W, rel = (x - lo[y] + .5)/(hi[y] - lo[y] + 1); let t = rel < c0 ? 0 : rel < c1 ? 1 : 2; const up = S.has(i - W); if (!up && t > 0) t--; if (up && !S.has(i + W)) t++;
    A[i] = R[Math.max(0, Math.min(R.length - 1, t + k))] + 0x1000000; } return S; }
const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) p(Math.round(x0 + (x1 - x0)*i/n), Math.round(y0 + (y1 - y0)*i/n), c); };
/* ------------------------------------------------------------------ the body, and the cloth on it */
const FAR = [[9.6, 14.2, 8.9, 18.4], [8.9, 18.6, 8.6, 21.6]], NEAR = [[17.4, 14.2, 18.1, 18.4], [18.1, 18.6, 18.5, 21.8]], HAND = [18.6, 22.8], LEGF = [[11.6, 24.4, 11.4, 28.6], [11.4, 28.8, 11.2, 32.6]], LEGN = [[14.9, 24.4, 15.2, 28.6], [15.2, 28.8, 15.1, 32.6]];
const TORSO = [[10, 12.6], [16.8, 12.6], [17.6, 14.2], [16.9, 18.6], [16.3, 21.5], [16.7, 24.8], [10.4, 24.8], [10.6, 21.5], [10.4, 18.6], [9.7, 14.2]];
const foot = (x, n) => { const o = []; for (let i = 0; i < 3; i++) o.push(33*W + x + i, 34*W + x + i); if (n) o.push(34*W + x + 3); return o; };
function person(K){ const kf = BK ? 0 : 1, kn = BK ? 1 : 0, nearArm = k => { band(seg(...NEAR[0], 1.1), K, k); band(seg(...NEAR[1], .95), K, k); band(ell(...HAND, 1.1, 1.05), K, k); };
  band(seg(...LEGF[0], 1.45), K, 1); band(seg(...LEGF[1], 1.05), K, 1); band(foot(10, !BK), K, 1); if (BK) nearArm(kn);
  band(seg(...FAR[0], 1.05), K, kf); band(seg(...FAR[1], .9), K, kf); band(ell(8.7, 22.6, 1.15, 1.05), K, kf); band(poly(TORSO), K); band(seg(...LEGN[0], 1.5), K); band(seg(...LEGN[1], 1.1), K); band(foot(14, !BK), K); if (!BK) nearArm(0);
  for (const y of [11, 12]) pts([[12, y], [13, y], [14, y]], K[2]); }
function head(K, face, tone){ if (BK){ band(poly([[10, 6.4], [11, 4.8], [14.6, 4.8], [16.6, 6.6], [16.6, 9.6], [15.2, 11.4], [12, 11.4], [10.4, 9.6]]), K); pts([[10, 8], [16, 8]], K[2]); for (const y of [11, 12]) pts([[12, y], [13, y], [14, y]], K[2]); return; }
  const lip = hx(LIP[tone]), key = {1: K[0], 2: K[1], 3: K[2], 4: K[3], e: hx('#2a160e'), b: K[3], m: mix(K[2], lip, .5), l: lip, r: K[2], w: K[2], c: mix(K[1], '#e8786a', .28)};
  FACES[face].forEach((r, j) => { for (let i = 0; i < 8; i++) if (key[r[i]] != null) p(10 + i, 5 + j, key[r[i]]); });
  p(16, 9, K[1]); if (face[0] !== 'f' && face !== 'y') p(17, 9, K[2]); if (face[0] === 'm') p(15, 10, mix(K[2], lip, .45)); p(11, 8, K[1]); p(11, 9, K[2]); p(12, 9, K[1]); }
/* f: how much stouter than the figure: 0, 1 a full build, 2 a round belly */
const sleeve = (side, R, to, r = .3) => { const s = side === 'far' ? FAR : NEAR, S = new Set(); if (to !== 'none') for (const i of seg(...s[0], 1.05 + r)) S.add(i); if (to === 'wrist' || to === 'bell') for (const i of seg(...s[1], .9 + r)) S.add(i); if (to === 'bell') for (const i of ell(s[1][2], s[1][3] - .2, 1.6, 1.3)) S.add(i);
  return S.size ? band(S, R, side === (BK ? 'near' : 'far') ? 1 : 0) : S; };
const torso = (R, f = 0, bottom = 24.8) => { const S = new Set(poly(TORSO.map(([x, y]) => [x + (x > 13.5 ? .3 : -.3), Math.min(y + (y > 18 ? .15 : -.15), bottom)]))); if (f) for (const i of ell(13.6, 20.2, 3.4 + f*1.05, 4.8)) S.add(i); return band(S, R); };
const skirt = (R, bottom, flare = 1, top = 21, f = 0) => { const S = new Set(poly([[10 - f*.9, top], [16.8 + f, top], [17.2 + flare + f*.7, bottom], [13.4, bottom + .3], [9.4 - flare - f*.7, bottom]])); return band(S, R, 0, .34, .7); };
const folds = R => { for (const [x, y] of [[11, 24], [14, 25], [16, 23]]) line(x, y, x + (x > 13 ? 1 : -1), 33, R[2]); };
function legs(R, k = 0){ const S = new Set([...seg(...LEGF[0], 1.75), ...seg(...LEGF[1], 1.35)]); band(S, R, k + 1); const Q = new Set([...seg(...LEGN[0], 1.8), ...seg(...LEGN[1], 1.4), ...poly([[10.2, 23.6], [16.8, 23.6], [16.6, 26.4], [13.6, 26.6], [13, 25.8], [12.4, 26.6], [10.2, 26.4]])]); band(Q, R, k); p(13, 26, R[2]); p(13, 27, R[2]); for (const i of Q) S.add(i); return S; }
/* what is on the feet: shoes, boots to the calf, clogs; the legs' lower half another cloth (stockings) or bare */
function shoes(kind, R, L, K){ if (kind === 'bare') return; if (kind === 'boot' && L) for (const i of L) if ((i/W | 0) >= 28) A[i] = R[(i % W) < 13 ? 2 : (i % W) < 15 ? 1 : 2] + 0x1000000;
  if (K && L) for (const i of L) if ((i/W | 0) >= 29) A[i] = K[(i % W) < 13 ? 2 : (i % W) < 15 ? 0 : 1] + 0x1000000;
  band(foot(10, !BK), R, 1); band(foot(14, true), R); if (!BK) p(18, 34, R[2]); }
const belt = (R, y, x0, x1, buckle) => { for (let x = x0; x < x1; x++) p(x, y, R[x < 12 ? 2 : x < 15 ? 1 : 2]); if (buckle && !BK){ p(15, y, hx('#d8c8a0')); p(16, y, hx('#a8946a')); } if (BK) p(13, y, R[3]); };
/* a pattern on the cloth M (pixels) in the ramp C */
function pattern(kind, M, C, seed){ if (!kind) return; for (const i of M){ const y = i/W | 0, x = i % W, low = !M.has(i + W) && M.has(i - W);
    if (kind === 'hem' ? low || !M.has(i + 2*W) && M.has(i - W) && y > 23 : kind === 'edge' ? low : kind === 'stripe' ? y % 3 === 0 : kind === 'bands' ? y % 5 === seed % 5 || y % 5 === (seed + 1) % 5 : kind === 'check' ? y % 4 === 0 || x % 4 === 1 : kind === 'pale' ? x % 3 === 0 : kind === 'dots' ? y % 4 === 1 && (x + (y >> 2)*2) % 4 === 0 : false) A[i] = C[x < 12 ? 0 : x < 15 ? 1 : 2] + 0x1000000; } }
/* ------------------------------------------------------------------ hair and beards (heroes82.py's, and a few of the town's own) */
const cap0 = (C, k = 0) => band([...ell(12.9, 7.4, 3.9, 3.1, (x, y) => BK ? y <= 9 : y <= 6 || x <= 11 || y === 7 && x <= 12), ...(BK ? [] : [8*W + 10, 9*W + 10, 7*W + 11, 10*W + 10])], C, k);
const HAIR = {
  crop: C => { cap0(C); if (!BK){ p(16, 6, C[1]); p(12, 5, C[0]); p(11, 10, C[2]); } },
  shag: C => { cap0(C); band(poly([[9, 6], [11.8, 6], [12, 10.6], [10.6, 12.4], [8.8, 11]]), C, 1); if (!BK) pts([[13, 7], [15, 7], [16, 7]], C[1]); pts([[10, 4], [13, 3], [15, 4]], C[1]); },
  spiky: C => { cap0(C); pts([[11, 4], [14, 3], [15, 4]], C[1]); pts([[12, 3], [13, 4]], C[0]); if (!BK) p(16, 6, C[1]); },
  long: C => { if (BK){ cap0(C); band(poly([[9.2, 7], [16.8, 7], [17.2, 14.6], [15, 16.6], [11, 16.6], [8.8, 14.6]]), C); return; } band(poly([[9.4, 6], [11, 4.2], [14.5, 4.2], [16.6, 6.4], [15.6, 7], [12.6, 6.6], [11.8, 8], [12, 12.5], [11, 15.4], [8.8, 15], [8.8, 9]]), C); p(16, 7, C[1]); p(13, 7, C[2]); },
  tied: C => { cap0(C); band(BK ? poly([[12, 8], [14.4, 8], [14.6, 13], [13.6, 17], [12.4, 15]]) : poly([[9.6, 7.5], [10.8, 7.5], [10.4, 12], [9.4, 15], [8.4, 14.4], [9, 11]]), C, 1); p(BK ? 13 : 10, 8, C[3]); },
  bun: C => { cap0(C); band(BK ? ell(13.2, 5.2, 2, 1.8) : ell(10.4, 5.4, 1.7, 1.5), C); p(BK ? 13 : 11, 7, C[3]); },
  curly: C => { const S = new Set([...ell(12.7, 7.2, 4.4, 3.6, (x, y) => BK ? y <= 10 : y <= 6 || x <= 11 || y === 7 && x <= 12), 9*W + 9, 10*W + 9, 10*W + 10, 11*W + 10]); band(S, C); for (const i of S){ const y = i/W | 0, x = i % W; if ((x*3 + y*5) % 4 === 0) A[i] = C[y < 7 ? 0 : 2] + 0x1000000; } },
  braids: C => { cap0(C); if (!BK) p(16, 6, C[1]); for (const [x0, k] of BK ? [[10.6, 0], [15.4, 1]] : [[9.6, 1], [11.2, 0]]) for (let y = 9; y < 19; y++) p(x0 - (y > 13 && !BK ? 1 : 0), y, y === 17 ? hx('#b8483a') : C[((y + k) % 2) + k]); },
  plait: C => { cap0(C); if (!BK) p(16, 6, C[1]); const x = BK ? 13 : 9; for (let y = 9; y < 21; y++){ p(x, y, C[(y % 2)]); p(x + 1, y, C[1 + (y % 2)]); } p(x, 20, hx('#c8a050')); p(x + 1, 20, hx('#c8a050')); },
  wavy: C => { cap0(C); band(BK ? poly([[9.4, 7], [16.8, 7], [16.8, 11.8], [13, 13], [9.4, 11.8]]) : poly([[9.4, 7.5], [11.6, 7.5], [11.8, 11.8], [10, 12.4], [9, 10]]), C, 1); if (!BK){ p(16, 6, C[1]); p(15, 6, C[0]); } },
  mohawk: C => { cap0(C, 1); pts([[12, 3], [13, 3], [12, 4], [13, 4]], C[0]); },
  bald: C => { if (BK){ for (let x = 10; x < 17; x++) p(x, 10, C[x < 13 ? 1 : 2]); p(10, 9, C[1]); p(16, 9, C[2]); return; } pts([[10, 8], [10, 9], [11, 10]], C[2]); p(10, 7, C[1]); },
  thin: C => { HAIR.bald(C); pts([[10, 6], [11, 5], [9, 8], [9, 9]], C[1]); if (BK) for (let x = 10; x < 17; x++) p(x, 8, C[2]); p(12, 4, C[0]); }};
const BEARD = {
  stubble: (C, K) => pts([[12, 10], [13, 11], [14, 11], [15, 11], [16, 10], [12, 11]], mix(C[2], K[1], .45)),
  short: C => { band([10*W + 12, 11*W + 12, 11*W + 13, 11*W + 14, 11*W + 15, 10*W + 16, 12*W + 13, 12*W + 14, 12*W + 15, 10*W + 11], C, 1); p(15, 10, C[2]); p(16, 10, C[1]); },
  full: C => { band(poly([[11, 9.6], [12.6, 10], [14.6, 10.4], [16.8, 9.8], [16.6, 11.6], [15.4, 13.6], [13, 14.2], [11.4, 12.4]]), C); p(15, 10, C[3]); p(16, 10, C[2]); },
  long: C => { band(poly([[11.6, 10.2], [13, 10.6], [16.8, 10], [16.6, 12.4], [15.6, 15.5], [14.6, 18.6], [13.4, 18], [12.4, 14.6], [11.6, 12]]), C, 0, .45, .85); pts([[14, 10], [15, 10], [16, 10]], C[0]); },
  moustache: C => { pts([[14, 10], [15, 10], [16, 10]], C[1]); p(13, 11, C[2]); p(16, 11, C[2]); },
  braided: C => { BEARD.short(C); for (let y = 12; y < 17; y++){ p(14, y, C[y % 2 + 1]); if (y < 15) p(15, y, C[2]); } p(14, 16, hx('#c8483a')); }};
/* ------------------------------------------------------------------ headgear. UNDER: what shows of the hair beneath it (a brim: the nape; a hood: nothing) */
const crown = (C, k = 0) => band(poly([[9.6, 7.2], [10.4, 4.4], [14.6, 4], [16.6, 6], [16.8, 7.2]]), C, k);
const HOODY = {coif: 1, wimple: 1, hood: 1, kerchief: 1, furhood: 1};
const HATS = {
  straw: C => { band(poly([[6.8, 6.4], [19, 6.4], [17.6, 7.8], [8.2, 7.8]]), C, 1); band(poly([[10, 6.6], [11, 4], [15, 4], [16, 6.6]]), C); for (let x = 10; x < 17; x++) p(x, 6, C[x % 2 ? 1 : 2]); },
  reed: C => { band(poly([[6.8, 7.8], [12.6, 2.6], [13.8, 2.6], [19.2, 7.8]]), C); line(13, 3, 10, 7, C[2]); line(13, 3, 16, 7, C[3]); },
  felt: (C, D) => { band(poly([[7.4, 7], [18.8, 6], [18, 7.6], [8.4, 8.2]]), C, 1); band(poly([[10, 6.8], [10.4, 3], [13, 3.6], [15.8, 3], [16.2, 6.6]]), C); for (let x = 10; x < 17; x++) p(x, 6, (D || C)[2]); },
  cap: C => { crown(C); if (!BK){ p(17, 7, C[2]); p(18, 7, C[2]); } else p(13, 7, C[2]); },
  beret: C => { band(poly([[8.2, 6.2], [9.4, 3.8], [14, 3], [17.8, 4.6], [17.4, 6.4], [11, 7.2]]), C); p(13, 2, C[2]); },
  knit: (C, D) => { crown(C); band(poly([[9.4, 6], [16.8, 6], [16.8, 7.8], [9.4, 7.8]]), D || C, 1); p(12, 3, C[0]); p(13, 3, C[1]); p(12, 2, C[1]); },
  stocking: C => { crown(C); band(poly([[9, 3.4], [13, 3], [10.4, 6], [8.6, 9.6], [7.4, 9]]), C, 1); p(8, 9, C[0]); p(7, 9, C[1]); },
  coif: C => { band(BK ? poly([[9.2, 12], [9.4, 6.2], [11, 4.2], [14.6, 4], [16.6, 6.2], [16.8, 10.4], [15.6, 12.4], [12.6, 12.6]]) : poly([[9.2, 12], [9.4, 6.2], [11, 4.2], [14.6, 4], [16.6, 6.2], [16.6, 7.6], [13.2, 7.2], [12.4, 8], [12.4, 11.6]]), C); },
  kerchief: (C, D) => { HATS.coif(C); if (BK) band(poly([[10, 11], [16.4, 11], [13.4, 16.4]]), C); else { pts([[13, 12], [14, 12]], C[1]); p(13, 13, C[2]); p(9, 13, C[2]); p(10, 13, C[2]); } if (D) for (let y = 5; y < 12; y += 2) p(10 + (y % 4 === 1 ? 1 : 0), y, D[0]); },
  scarf: C => { crown(C); if (BK){ pts([[12, 8], [13, 9], [12, 10]], C[2]); } else { p(9, 8, C[2]); p(8, 9, C[2]); p(9, 10, C[3]); } },
  wimple: C => { band(BK ? poly([[8.8, 14], [9, 6.2], [11, 3.8], [14.8, 3.8], [16.8, 6.2], [17, 9.6], [17.4, 14.2], [15, 16], [11, 16]]) : poly([[8.8, 14], [9, 6.2], [11, 3.8], [14.8, 3.8], [16.8, 6.2], [17, 9.6], [16, 7.4], [12.6, 7.4], [12.2, 12.4], [14, 13], [16.6, 12], [17.2, 14]]), C); if (!BK) pts([[13, 12], [14, 12], [15, 12], [16, 11]], C[1]); },
  hood: C => { band(BK ? poly([[8.8, 13], [9, 6], [11, 3.4], [14.6, 3.4], [16.8, 6], [17.2, 13]]) : poly([[8.6, 13], [8.6, 6.6], [10.4, 3.6], [14.8, 3.2], [17, 5.6], [17.2, 7], [13.2, 6.6], [12.2, 8.6], [12.4, 12], [13.4, 13]]), C); collar(C); if (BK) line(13, 4, 13, 12, C[2]); },
  furhood: (C, D) => { HATS.hood(C); if (!BK) pts([[17, 6], [16, 6], [15, 6], [14, 6], [13, 7], [12, 8], [12, 9], [12, 10], [12, 11]], D[0]); },
  fur: C => { band(poly([[9, 7.8], [9.4, 4], [12, 2.6], [15, 2.8], [17.2, 4.6], [17.4, 7.6]]), C); for (let x = 9; x < 18; x++) if (x % 2) p(x, 7, C[0]); pts([[11, 4], [14, 3], [16, 5]], C[0]); if (!BK){ p(10, 9, C[1]); p(10, 10, C[2]); p(10, 8, C[1]); } },
  oil: C => { band(poly([[6.8, 9.4], [9.4, 5.6], [11, 3.8], [14.8, 3.8], [16.8, 6], [18.6, 7.2], [16, 7.6], [11, 7.6], [8.6, 10]]), C); line(10, 7, 16, 7, C[2]); },
  feather: (C, D) => { band(poly([[9.4, 7], [10.2, 4.4], [13.4, 3.4], [17, 4.8], [17.6, 6.6], [14, 6.6], [11.4, 7.6]]), C); const F = D || LINEN; pts([[10, 3], [11, 4]], F[0]); pts([[9, 2], [8, 1]], F[1]); },
  chef: C => band(poly([[10, 7], [10.2, 3.2], [12, 2], [15, 2.4], [16.4, 3.6], [16.2, 7]]), C),
  candle: C => { crown(C); lit(14, 4, '#ffd36a'); lit(14, 3, '#fff6c8'); },
  kettle: () => { band(ell(13, 6.2, 3.7, 3.2, (x, y) => y <= 6), STEEL); band(poly([[7.6, 6.2], [18.6, 6.2], [17.6, 7.4], [8.6, 7.4]]), STEEL, 1); },
  band: C => { for (let x = 10; x < 17; x++) p(x, 6, C[x < 14 ? 1 : 2]); },
  flowers: () => { ['#e8788a', '#5a8a44', '#f0d070', '#5a8a44', '#f0f0e0', '#5a8a44', '#e8788a'].forEach((c, i) => p(10 + i, i % 2 ? 6 : 5, hx(c))); },
  pad: C => band(poly([[9.6, 5.8], [10, 3.8], [16.2, 3.6], [16.6, 5.6]]), C),
  tray: (C, D) => { HATS.pad(C); band(poly([[6.6, 3], [19.6, 3], [19, 4.4], [7.2, 4.4]]), WICK, 1); for (let i = 0; i < 6; i++){ p(8 + i*2, 1, D[0]); p(7 + i*2, 2, D[1]); p(8 + i*2, 2, D[2]); } }};
const collar = C => band(BK ? poly([[8.6, 12.2], [17.6, 12.2], [18.4, 15.6], [13.4, 18], [8, 15.8]]) : poly([[8.6, 12.4], [17.6, 12.4], [18.4, 14.8], [13.4, 16.4], [8.2, 15.4]]), C);
/* ------------------------------------------------------------------ over the clothes */
const OVER = {
  shawl: (C, D) => { band(BK ? poly([[8.6, 12.4], [17.6, 12.4], [18.2, 15.2], [13.4, 20.8], [8.4, 15.8]]) : poly([[8.6, 12.4], [17.6, 12.4], [18.6, 16], [14.4, 19], [12.6, 19], [8.2, 17]]), C); if (D) pts([[9, 16], [11, 18], [13, 19], [15, 18], [17, 16]], D[1]); },
  collar: C => { const S = collar(C); for (const i of S) if ((i % W + (i/W | 0)*2) % 3 === 0) A[i] = C[0] + 0x1000000; },
  cape: (C, D) => { if (BK){ const S = band(poly([[9, 12.2], [17.4, 12.2], [18.8, 16], [18.8, 24.8], [7.8, 24.8], [8, 16]]), C); line(11, 15, 10, 24, C[2]); line(15, 15, 16, 24, C[2]); if (D) for (const i of S) if (!S.has(i + W)) A[i] = D[1] + 0x1000000; return; }
    band(poly([[8.6, 13], [10.8, 13], [10.4, 24.8], [6.8, 24.8], [7.4, 17]]), C, 1); collar(C); p(14, 14, hx('#e8c860')); p(13, 14, hx('#a8803a')); },
  cloak: C => { if (BK){ band(poly([[9, 12.2], [17.4, 12.2], [18.8, 16], [19, 31.6], [7.6, 31.6], [8, 16]]), C); for (const x of [10, 13, 16]) line(x, 16, x, 31, C[2]); return; }
    band(poly([[8.6, 13], [11, 13], [10.8, 31.6], [6.8, 31.6], [7.4, 17]]), C, 1); collar(C); band(poly([[17.2, 24], [18.6, 24], [19.2, 31], [17.6, 31]]), C, 2); p(14, 14, hx('#d8dce4')); },
  poncho: (C, D) => { const S = band(BK ? poly([[8.6, 12.2], [17.8, 12.2], [19.8, 20], [19.4, 23.8], [7.2, 23.8], [6.8, 20]]) : poly([[8.6, 12.4], [17.8, 12.4], [19.8, 19.6], [15, 24], [11, 24], [6.8, 19.6]]), C); for (const i of S) if (!S.has(i + W)) A[i] = (D || C)[D ? 1 : 3] + 0x1000000; line(13, 14, 13, 22, C[2]); },
  vest: C => { if (BK){ band(poly([[10, 12.8], [16.8, 12.8], [17, 18.6], [16.6, 24.6], [10.2, 24.6], [10, 18]]), C); line(13, 14, 13, 24, C[2]); return; } for (let y = 13; y < 25; y++) for (const x of y < 15 ? [10, 11, 12, 15, 16] : [10, 11, 15, 16]) if (g0(x, y)) p(x, y, C[x < 11 ? 0 : x < 13 ? 1 : 2]); },
  jerkin: C => { band(poly([[10, 12.8], [16.8, 12.8], [17, 18.6], [17, 25.6], [10, 25.6], [10, 18]]), C); if (!BK) for (let y = 14; y < 21; y += 2) p(13, y, C[3]); },
  sash: C => { for (let i = 0; i < 9; i++){ const x = BK ? 16 - i*.75 : 10 + i*.75; p(x, 13 + i, C[0]); p(x + 1, 13 + i, C[1]); } },
  neck: C => { pts([[11, 12], [12, 13], [13, 13], [14, 13], [15, 12]], C[1]); if (!BK) pts([[14, 14], [14, 15]], C[2]); },
  tape: () => { if (!BK) for (let y = 13; y < 21; y++){ p(11, y, hx(y % 2 ? '#f0d868' : '#c8a83a')); if (y < 19) p(15, y, hx(y % 2 ? '#f0d868' : '#c8a83a')); } },
  chain: () => { if (!BK) pts([[11, 13], [12, 14], [13, 15], [14, 14], [15, 13], [13, 16]], hx('#e8c860')); }};
function apron(kind, C){ const bib = kind === 'bib', top = bib ? 14 : 20; if (BK){ for (let x = 10; x < 17; x++) p(x, 20, C[x < 13 ? 1 : 2]); pts([[12, 21], [14, 21], [13, 22], [13, 23]], C[2]); if (bib) pts([[12, 13], [13, 13], [14, 13]], C[2]); return; }
  band(poly([[bib ? 11.2 : 11, top], [16.4, top], [17, 31], [10.8, 31]]), C, 0, .34, .74); for (let x = 11; x < 17; x++) p(x, 20, C[2]); }
/* ------------------------------------------------------------------ what they carry */
const loafs = {bread: ['#f0c078', '#c8883e'], apples: ['#e05a4a', '#b0342e'], greens: ['#8ac05a', '#4a8a3a'], eggs: ['#fff6e4', '#d8c4a4'], fish: ['#d0e0e8', '#7a94a4'], linen: ['#ffffff', '#d0ccc4'], flowers: ['#f08a9a', '#f0d060'], wool: ['#f4ecd8', '#c8b898'], roots: ['#e89a4a', '#b0602a']};
const HOLD = {
  basket: q => { band(poly([[17.4, 20], [22.4, 20], [21.8, 24], [18, 24]]), WICK); p(18, 19, WICK[2]); p(21, 18, WICK[2]); p(20, 17, WICK[2]); p(19, 18, WICK[2]); const F = loafs[q] || loafs.bread; pts([[18, 20], [20, 20]], hx(F[0])); pts([[19, 20], [21, 20], [20, 19]], hx(F[1])); },
  jug: () => { band(ell(19.8, 21.6, 1.7, 2), rs(['#d89a6a', '#a8643a', '#744026', '#4a2a1e'])); p(20, 19, hx('#a8643a')); p(21, 19, hx('#744026')); },
  pail: () => { band(poly([[18, 22.8], [21.8, 22.8], [21.2, 26.2], [18.6, 26.2]]), WOOD); pts([[18, 22], [21, 22]], WOOD[2]); pts([[19, 23], [20, 23]], hx('#e8f0f4')); },
  yoke: q => { for (let x = 4; x < 23; x++) p(x, 13, WOOD[x % 3 ? 1 : 2]); for (const x of [4, 22]) for (let y = 14; y < 19; y++) p(x, y, HEMP[2]); for (const x of [2.4, 20.4]){ band(poly([[x, 19], [x + 4, 19], [x + 3.6, 23.8], [x + .6, 23.8]]), WOOD, x > 9 ? 0 : 1); pts([[x + 1, 19], [x + 2, 19]], hx(q === 'water' ? '#9ac8e0' : '#fffaf0')); p(x + 1, 21, STEEL[2]); p(x + 2, 21, STEEL[2]); p(x + 3, 21, STEEL[2]); } },
  sack: () => band(ell(9.4, 11.6, 3.2, 2.9), rs(['#e8d8b0', '#c4b088', '#94825e', '#62543e']), BK ? 0 : 1),
  crate: () => { band(poly([[6.6, 8.6], [12, 8.6], [12, 15], [6.6, 15]]), rs(['#d0a070', '#a87848', '#7a5430', '#4e341e']), BK ? 0 : 1); line(7, 11, 11, 11, hx('#6a4a2a')); },
  creel: q => { band(poly([[5.4, 12.6], [10, 12.6], [9.6, 21], [6.2, 21]]), WICK, BK ? 0 : 1); for (let y = 14; y < 21; y += 2) for (let x = 6; x < 10; x += 2) p(x, y, WICK[2]); const F = loafs[q] || loafs.greens; pts([[6, 12], [8, 11], [9, 12]], hx(F[0])); pts([[7, 11], [7, 12]], hx(F[1])); if (!BK) pts([[11, 13], [12, 14]], HEMP[2]); },
  sticks: () => { for (let i = 0; i < 5; i++) line(4 + i, 12 + i % 2, 9 + i*.6, 21 - i % 3, WOOD[i % 3]); for (let x = 5; x < 11; x++) p(x, 16, HEMP[1]); },
  baby: () => { if (BK){ band(poly([[10.6, 13.4], [16, 13.4], [15.6, 19], [11, 19]]), LINEN); band(ell(13.2, 12.6, 1.6, 1.4), rs(['#a8784e', '#7c5434', '#583824', '#38241c'])); return; } band(ell(14.4, 17.2, 2.9, 2.1), LINEN); p(16, 16, hx('#f0c0a0')); p(17, 16, hx('#d89a80')); p(16, 17, hx('#e0a880')); },
  goose: () => { band(ell(19.4, 20.6, 2.6, 1.9), LINEN); pts([[21, 18], [21, 17]], LINEN[0]); p(22, 17, hx('#f0a040')); p(21, 16, LINEN[1]); },
  hen: () => { band(ell(19.4, 20.6, 2.2, 1.8), rs(['#d8985a', '#a8602e', '#743e22', '#48281c'])); p(21, 18, hx('#a8602e')); p(21, 17, hx('#d83a2e')); p(22, 18, hx('#f0b040')); },
  book: () => { band([21, 22, 23, 24].flatMap(y => [17, 18, 19].map(x => y*W + x)), rs(['#a83a3a', '#7a2a2a', '#521c20', '#341218'])); p(20, 22, hx('#efe6cc')); p(20, 23, hx('#efe6cc')); },
  scroll: () => { band(poly([[17, 21], [22, 19], [22.4, 20.8], [17.4, 23]]), LINEN); p(19, 21, hx('#b83a34')); },
  hammer: () => { for (let y = 19; y < 25; y++) p(19, y, WOOD[2]); band([18, 19, 20].flatMap(x => [25*W + x, 26*W + x]), STEEL, 1); },
  satchel: () => { if (BK) line(16, 13, 10, 21, LEATH[2]); else line(10, 13, 16, 21, LEATH[2]); band(poly(BK ? [[7.4, 20.6], [11.6, 20.6], [11.6, 25], [7.4, 25]] : [[15, 20.6], [19, 20.6], [19, 25], [15, 25]]), LEATH); },
  tankard: () => { band([21, 22, 23].flatMap(y => [18*1 + y*W, 19 + y*W]), WOOD); pts([[18, 20], [19, 20]], hx('#fff6e0')); p(20, 22, WOOD[2]); },
  lute: () => { const L = rs(['#e0a86a', '#b07a40', '#7c5028', '#4e3018']); for (let i = 2; i < 7; i++) p(13.6 - i*.9, 20.4 - i*.85, L[2]); band([13*W + 7, 14*W + 7, 14*W + 8], L, 1); if (BK) line(9, 14, 16, 22, hx('#5a3a22')); else { band(ell(15.4, 21.6, 2.6, 2.2), L); p(15, 21, L[3]); } },
  pick: () => { line(8, 9, 13, 20, WOOD[2]); line(6, 11, 10, 7, STEEL[2]); p(10, 7, STEEL[1]); },
  net: () => { for (let y = 12; y < 23; y++) for (let x = 6; x < 11; x++) if ((x + y) % 2) p(x, y, hx(y < 14 ? '#c8b890' : '#8a7a5c')); },
  posy: () => { pts([[18, 21], [20, 21]], hx('#f07a8a')); p(19, 20, hx('#ffd36a')); pts([[19, 22], [19, 23]], hx('#5a9a4a')); },
  keys: () => pts([[17, 23], [18, 24], [17, 25]], hx('#d8c070')),
  /* long things, held upright at x 19: the arm stays with them (the '~s' in the name) */
  staff: () => pole(9, WOOD, () => pts([[19, 8], [20, 8]], WOOD[0])), crook: () => pole(7, WOOD, () => pts([[19, 6], [20, 5], [21, 6], [21, 7]], WOOD[0])), spear: () => pole(5, WOOD, () => { pts([[19, 1], [19, 2]], STEEL[0]); pts([[18, 3], [20, 3]], STEEL[2]); pts([[19, 3], [19, 4]], STEEL[1]); }),
  fork: () => pole(6, WOOD, () => { for (const x of [18, 19, 20]) p(x, 5, STEEL[2]); pts([[18, 4], [20, 4], [18, 3], [20, 3]], STEEL[1]); }), hoe: () => pole(6, WOOD, () => { pts([[18, 5], [19, 5], [20, 5], [21, 6], [21, 7]], STEEL[2]); }), spade: () => pole(9, WOOD, () => band(poly([[17.6, 4], [21, 4], [21, 8], [19.4, 9.4], [17.6, 8]]), STEEL)),
  broom: () => { pole(8, WOOD); band(poly([[18, 27.6], [21, 27.6], [22, 34], [17.4, 34]]), WICK, 1); }, rake: () => pole(6, WOOD, () => { for (let x = 16; x < 23; x++) p(x, 5, WOOD[1]); for (let x = 16; x < 23; x += 2) p(x, 6, WOOD[2]); }), rod: () => { pole(9, WOOD); line(19, 9, 21, 1, WOOD[1]); }, lamp: () => pole(5, DLEATH, () => { pts([[19, 3], [20, 3], [20, 4]], STEEL[2]); lit(20, 5, '#ffd36a'); }),
  axe: () => pole(10, WOOD, () => band(poly([[18, 6], [22.4, 5.4], [22.4, 9.6], [18, 9]]), STEEL)), oar: () => pole(8, WOOD, () => band(poly([[18, 1], [21, 1], [21, 7.6], [18, 7.6]]), WOOD))};
const pole = (y0, C, top) => { for (let y = y0; y < 34; y++) p(19, y, C[1 + y % 2]); if (top) top(); };
export const LONG = new Set(['staff', 'crook', 'spear', 'fork', 'hoe', 'spade', 'broom', 'rake', 'rod', 'lamp', 'axe', 'oar', 'yoke']);
export const FOLK_KINDS = {hats: Object.keys(HATS), over: Object.keys(OVER), hold: Object.keys(HOLD), hair: Object.keys(HAIR), beard: Object.keys(BEARD)};
/* ------------------------------------------------------------------ the whole figure from its record (view/folklook.js folkOf) */
function paint(S, back){ A = new Int32Array(W*H); NO = new Uint8Array(W*H); BK = back; const K = TONES[S.tone], C = R4(S.c), D = R4(S.d), E = R4(S.e), f = S.fat | 0, HC = HAIRC[S.col], kid = S.age <= 1;
  person(K); head(K, S.face, S.tone); let M = new Set(); const add = q => { for (const i of q) M.add(i); }, sh = R4(S.shoe || '#6a452c');
  if (S.g === 'tunic' || S.g === 'smock' || S.g === 'coat'){ const L = S.bare ? null : legs(D); add(sleeve('far', S.sc ? R4(S.sc) : C, S.sl || 'wrist')); add(torso(C, f)); add(skirt(C, S.len || 27.2, S.g === 'smock' ? 1.1 : .6, 21, f)); if (S.g !== 'smock' && !S.pat) for (const [x, y] of [[13, 25], [13, 26]]) if (y < (S.len || 27) && M.has(y*W + x)) p(x, y, C[2]);
    if (S.g === 'coat' && !BK) for (let y = 13; y < (S.len || 30); y++) for (const x of y < 22 ? [13, 14] : [14]) if (M.has(y*W + x)) p(x, y, (y < 22 ? E : D)[x < 14 ? 1 : 2]);
    if (BK) for (let y = 14; y < 21; y++) p(13, y, C[2]); if (S.g === 'smock' && !BK) pts([[11, 15], [13, 15], [15, 15], [12, 16], [14, 16]], C[2]);
    if (S.over && S.over[0] === 'jerkin') OVER.jerkin(R4(S.over[1])); else if (S.over && S.over[0] === 'vest') OVER.vest(R4(S.over[1]));
    if (S.g !== 'smock') belt(S.belt ? R4(S.belt) : DLEATH, 21, 10 - (f > 1 ? 1 : 0), 17 + (f > 1 ? 1 : 0), true); shoes(S.foot || 'shoe', sh, L, S.sock ? R4(S.sock) : null); if (S.ap) apron(S.ap[0], R4(S.ap[1])); const n = sleeve('near', S.sc ? R4(S.sc) : C, S.sl || 'wrist'); if (!S.sc) add(n); }
  else { const robe = S.g === 'robe', two = S.g === 'kirtle', B = two ? E : C; add(sleeve('far', two && S.sc ? R4(S.sc) : B, robe ? 'bell' : S.sl || 'wrist')); add(torso(B, f)); const Q = skirt(two ? C : B, S.len || 33.8, S.gown ? 1.6 : robe ? 1.2 : 1, 20, f); add(Q); folds(two ? C : B);
    if (S.over && (S.over[0] === 'vest' || S.over[0] === 'jerkin')){ band(poly([[10.2, 14], [16.8, 14], [16.6, 20.4], [10.4, 20.4]]), R4(S.over[1])); if (!BK) for (let y = 15; y < 20; y += 2) p(13, y, LINEN[1]); }
    if (robe || (S.len || 34) < 33) shoes('shoe', sh, null, null); if (S.ap) apron(S.ap[0], R4(S.ap[1])); belt(S.belt ? R4(S.belt) : R4(mix(B[1], '#3a2a24', .5)), 20, 11, 17); const n = sleeve('near', two && S.sc ? R4(S.sc) : B, robe ? 'bell' : S.sl || 'wrist'); if (!two) add(n);
    if (robe && BK && !HOODY[S.hat && S.hat[0]]) band(poly([[10.2, 12], [16.2, 12], [15.8, 14.8], [13.2, 17.6], [10.6, 14.8]]), C); }
  if (S.pat){ const N = new Set(); for (const i of M) if (A[i] - 0x1000000 === C[0] || C.includes(A[i] - 0x1000000)) N.add(i); pattern(S.pat[0], N, R4(S.pat[1]), S.seed | 0); }
  if (S.mitt){ const R = R4(S.mitt); band(ell(...HAND, 1.3, 1.2), R); band(ell(8.7, 22.6, 1.3, 1.2), R, 1); }
  if (S.mark && !BK) for (const [x, y, c] of S.mark) if (g0(x, y)) p(x, y, hx(c));
  if (S.over && S.over[0] !== 'vest' && S.over[0] !== 'jerkin') OVER[S.over[0]](R4(S.over[1]), S.over[2] && R4(S.over[2]));
  if (S.beard && !BK && !(S.hat && S.hat[0] === 'wimple')) BEARD[S.beard](HC, K);
  const hat = S.hat && S.hat[0]; if (S.hair && !HOODY[hat]){ if (hat && hat !== 'band' && hat !== 'flowers'){ const keep = A.slice(); HAIR[S.hair](HC); for (let i = 0; i < A.length; i++){ const y = i/W | 0, x = i % W; if (y <= 7 || !BK && y <= 11 && x >= 11) A[i] = keep[i]; } } else HAIR[S.hair](HC); }
  if (hat){ if (HOODY[hat] && hat !== 'hood' && hat !== 'furhood' && S.hair && !BK) pts([[13, 7], [14, 6], [15, 6]], HC[1]); HATS[hat](R4(S.hat[1]), S.hat[2] && R4(S.hat[2])); }
  if (S.hold) HOLD[S.hold[0]](S.hold[1]);
  /* an old back bends: the shoulders a pixel forward, the head two and down one, and the hump behind them */
  if (S.stoop){ const o = A, n = NO; A = new Int32Array(W*H); NO = new Uint8Array(W*H); for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++){ const v = o[y*W + x]; if (!v) continue; const long = x >= 19 && S.hold, dx = long || y >= 21 ? 0 : y <= 12 ? 2 : y <= 17 ? 1 : 0, ny = !long && y <= 12 ? y + 1 : y; if (x + dx < W && (y > 12 || long || ny <= 12 || !o[ny*W + x + dx])){ A[ny*W + x + dx] = v; NO[ny*W + x + dx] = n[y*W + x]; } }
    const R = S.over && S.over[0] !== 'neck' && S.over[0] !== 'tape' && S.over[0] !== 'chain' ? R4(S.over[1]) : S.g === 'kirtle' ? E : C; pts([[10, 13], [11, 13], [9, 14]], R[0]); pts([[9, 15], [10, 14]], R[1]); }
  if (kid){ const o = A; A = new Int32Array(W*H); NO = new Uint8Array(W*H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const v = o[y*W + x]; if (!v) continue; const ny = y <= 12 ? y + 8 : y <= 24 ? 20 + ((y - 12)*8/12 | 0) : 28 + ((y - 25)*6/9 | 0), nx = y <= 12 ? x : 13 + Math.floor((x - 13)*4/5); A[ny*W + nx] = v; } }
  /* the outline: each empty pixel against the figure a deep warm shade of the darkest it touches */
  const add2 = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (A[y*W + x]) continue; let bl = 1e9, bc = 0, bk = 0; for (const [dx, dy, k] of [[0, 1, .5], [1, 0, .44], [-1, 0, .44], [0, -1, .34]]){ const v = g0(x + dx, y + dy); if (!v || NO[(y + dy)*W + x + dx]) continue; const l = ((v >> 16) & 255)*.3 + ((v >> 8) & 255)*.59 + (v & 255)*.11; if (l < bl){ bl = l; bc = v; bk = k; } }
    if (bk) add2.push(y*W + x, (((bc >> 16) & 255)*bk*.62 + 26 | 0) << 16 | (((bc >> 8) & 255)*bk*.58 + 15 | 0) << 8 | ((bc & 255)*bk*.55 + 10 | 0)); }
  for (let i = 0; i < add2.length; i += 2) A[add2[i]] = add2[i + 1] + 0x1000000;
  return A; }
/* ------------------------------------------------------------------ the sheet */
const SPECS = new Map(), CELLS = [];      // each dressed person's record by key; what each cell of the sheet holds
let sheet = null, q = null, next = 0;
const hash = s => { let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b, 33) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
/* the name a person dressed in S is drawn under */
export function folkName(base, S){ const k = (S.hold && LONG.has(S.hold[0]) ? 's' : 'f') + hash(JSON.stringify(S)); if (!SPECS.has(k)) SPECS.set(k, S); return base + '~' + k; }
/* its picture painted, if it is not: true when it can be drawn */
export function folkReady(n){ if (META[n]) return true; const S = SPECS.get(n.slice(n.indexOf('~') + 1)); if (!S || typeof document === 'undefined') return false;
  if (!sheet){ sheet = document.createElement('canvas'); sheet.width = FOLK.SW; sheet.height = FOLK.SH; q = sheet.getContext('2d', {willReadFrequently: true}); sheet.complete = true; setFolkPage(sheet); }      /* (drawlint: once, kept for good) */
  const a = paint(S, /_bk~/.test(n)), im = q.createImageData(W, H), d = im.data; for (let i = 0; i < a.length; i++) if (a[i]){ d[i*4] = a[i] >> 16 & 255; d[i*4 + 1] = a[i] >> 8 & 255; d[i*4 + 2] = a[i] & 255; d[i*4 + 3] = 255; }
  const c = next++ % (FOLK.cols*FOLK.rows), x = (c % FOLK.cols)*(W + 1), y = Math.floor(c/FOLK.cols)*(H + 1); if (CELLS[c]) delete META[CELLS[c]]; CELLS[c] = n; q.putImageData(im, x, y); META[n] = [x, y, W, H, AX, AY, 3]; FOLK.painted++; return true; }
/* the pixels alone, for the tools that look at them without a canvas */
export const folkPixels = (S, back) => paint(S, !!back);
