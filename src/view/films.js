// A dungeon that changes while the party is in it, drawn (sim/films.js; view only): the water. It creeps over the floor along
// a ragged edge, deepens in bands, climbs the walls and leaves them wet, comes in by a broken wall and by the seams of the
// rooms round it, takes people and furniture to the shin and then the chest, lifts what is light and carries it about, and
// puts the lamps out. A few polygons a cell for how deep it is, one small sheet of moving water laid over them (under a
// megabyte, made while the place is still dry), and each thing standing in it drawn in two parts at the waterline, with its
// own likeness broken up below.
import { hashSeed } from '../sim/rng.js';
import { waterLevel } from '../sim/films.js';
import { EL } from './puzzleart.js';
import { lit } from '../gfx/depth.js';

export const WET = {px: 21, sub: 3, step: 150, amp: .034, bands: [[0, .36, 0], [.13, .36, 0], [.3, .46, 0], [.5, .5, 1], [.74, .5, 1]], under: .4, stain: 5, per: 6, frames: 12, fps: 6};
/* each water's own colours: its body, its edge of light, the dirt it leaves, and the dark of it where it is deep */
const HUE = {sea: ['36,98,110', '176,226,222', '58,72,60', '10,44,56'], rain: ['50,88,104', '180,212,226', '64,56,44', '16,38,52'], fen: ['42,72,50', '156,188,142', '40,42,26', '16,32,22'], thaw: ['56,116,150', '210,238,252', '70,78,84', '18,54,84'], works: ['106,80,50', '222,192,150', '92,58,34', '52,34,18']};
/* what a kind of light thing rides like: how far it still sits in the water */
const LIGHT_THINGS = {f_sacks: 5, f_barrels: 7, icrate: 7, f_stool: 3, f_kegs: 7, f_table: 7, f_boat: 4, f_coffin: 6, f_bones: 0, itable0: 7};
const T0 = new WeakMap(), h01 = (a, b, c) => ((Math.imul(a + 1, 73856093) ^ Math.imul(b + 1, 19349663) ^ Math.imul(c + 7, 83492791)) >>> 0) % 9973/9973;
/* a colour at a strength, kept: sixteen strengths each, so a frame makes no words of its own and the chip reads each once */
const INK = new Map(), STEPS = 16;
const ink = (col, a) => { let R = INK.get(col); if (!R) INK.set(col, R = Array.from({length: STEPS + 1}, (_, i) => `rgba(${col},${(i/STEPS).toFixed(3)})`)); return R[Math.max(0, Math.min(STEPS, Math.round(a*STEPS)))]; };
const EMBER = Array.from({length: 9}, (_, i) => `255,${168 - i*4},${84 - i*4}`);
/* many small marks of a few colours: on the chip one after another (they go in one batch), else each colour's as one shape */
const DOT = new Map(), dot = (col, x, y, w, h) => { let R = DOT.get(col); if (!R) DOT.set(col, R = []); R.push(x, y, w, h); };
function dots(g){ for (const [col, R] of DOT){ if (!R.length) continue; g.fillStyle = col; if (g.specks) for (let i = 0; i < R.length; i += 4) g.fillRect(R[i], R[i + 1], R[i + 2], R[i + 3]); else { g.beginPath(); for (let i = 0; i < R.length; i += 4) g.rect(R[i], R[i + 1], R[i + 2], R[i + 3]); g.fill(); } R.length = 0; } }
const walkish = t => t >= 1 && t <= 5;
const vn = (x, y, s, q) => { x /= s; y /= s; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, e = t => t*t*(3 - 2*t), a = h01(i, j, q), b = h01(i + 1, j, q), c = h01(i, j + 1, q), d = h01(i + 1, j + 1, q), p = a + (b - a)*e(u); return p + (c + (d - c)*e(u) - p)*e(v) - .5; };

/* the floor's own table: its heights smoothed between cells, the walls the water runs down, what floats in each room */
function tableOf(run){
  const d = run.d, F = run.flm; let M = T0.get(d); if (M && M.F === F) return M;
  M = {F, W: d.W, H: d.H, Z: F.Z, lat: new Map(), shape: new Map(), key: -1, seed: (run.seed >>> 0) % 65521, ooze: null, hue: HUE[run.turning && run.turning.why] || HUE.rain}; T0.set(d, M);
  const hung = new Set(d.deco.map(q => q.c + ',' + q.r)), at = (c, r) => !walkish(d.tiles[r*d.W + c]) && !hung.has(c + ',' + r) && !(d.chasm && d.chasm[r*d.W + c]), back = (c, r) => at(c, r - 1) ? 'r' : at(c - 1, r) ? 'c' : null;      /* (never through what hangs on a wall) */
  let best = 1e9, src = null; const [sx, sy] = F.src; for (let r = 1; r < d.H; r++) for (let c = 1; c < d.W; c++){ const i = r*d.W + c; if (!walkish(d.tiles[i]) || !(F.Z[i] >= 0)) continue; const s = back(c, r); if (!s) continue; const k = Math.hypot(c + .5 - sx, r + .5 - sy) + (d.roomOf[i] === F.room ? 0 : 6); if (k < best){ best = k; src = [c, r, s, 0]; } }
  M.ooze = []; if (src) M.ooze.push(src); const taken = new Set(src ? [src[1]*d.W + src[0]] : []);
  for (const rm of d.rooms){ if (F.rooms[rm.id] == null) continue; const L = []; for (let r = rm.y; r < rm.y + rm.h; r++) for (let c = rm.x; c < rm.x + rm.w; c++){ const i = r*d.W + c; if (r < 1 || c < 1 || !walkish(d.tiles[i]) || d.roomOf[i] !== rm.id || taken.has(i)) continue; const s = back(c, r); if (s) L.push([h01(c, r, M.seed), c, r, s]); }
    L.sort((a, b) => a[0] - b[0]); for (const [k, c, r, s] of L.slice(0, Math.min(3, 1 + Math.floor(L.length/9)))) M.ooze.push([c, r, s, 1, .3 + k*3]); }
  M.drift = []; for (const rm of d.rooms){ if (F.rooms[rm.id] == null) continue; const n = Math.min(16, Math.round(rm.w*rm.h/8)); for (let k = 0; k < n; k++) M.drift.push({x: rm.x + .8 + h01(k, rm.id, M.seed)*(rm.w - 1.6), y: rm.y + .8 + h01(rm.id, k, M.seed + 5)*(rm.h - 1.6), k: k % 3 === 1 ? 6 + Math.floor(h01(k*3, rm.id, M.seed + 9)*6) : Math.floor(h01(k*3, rm.id, M.seed + 9)*6), to: [sx < rm.x + rm.w/2 ? rm.x + rm.w - 1 : rm.x + 1, sy < rm.y + rm.h/2 ? rm.y + rm.h - 1 : rm.y + 1], p: h01(k, k + rm.id, 3)*6.28, w: .6 + h01(rm.id, k, 4)*.9}); }
  // a doorway where a table has caught against the jamb: one a low room, beside the way through, never across it
  M.caught = []; for (const rm of d.rooms){ const z = F.rooms[rm.id]; if (z == null || z > .55) continue; let b = null; for (let r = rm.y; r < rm.y + rm.h; r++) for (let c = rm.x; c < rm.x + rm.w; c++){ const i = r*d.W + c; if (!walkish(d.tiles[i])) continue; for (const [a, e] of [[0, -1], [-1, 0]]){ const C = c + a, Q = r + e, o = Q*d.W + C; if (C >= rm.x && Q >= rm.y || !walkish(d.tiles[o]) || walkish(d.tiles[o - (a ? d.W : 1)])) continue; const k = h01(c, r, M.seed + 17); if (!b || k > b[0]) b = [k, C + (a ? .8 : .3), Q + (a ? .3 : .8), a ? 1 : -1]; } } if (b) M.caught.push(b.slice(1)); }
  return M; }
/* the floor's height at a point, smooth between the cells (a wall takes its floor's) */
function zAt(M, x, y){ const at = (c, r) => { const v = c < 0 || r < 0 || c >= M.W || r >= M.H ? -1 : M.Z[r*M.W + c]; return v; }, i = Math.floor(x - .5), j = Math.floor(y - .5), u = x - .5 - i, v = y - .5 - j; let s = 0, w = 0;
  for (const [a, b, k] of [[i, j, (1 - u)*(1 - v)], [i + 1, j, u*(1 - v)], [i, j + 1, (1 - u)*v], [i + 1, j + 1, u*v]]){ const z = at(a, b); if (z >= 0){ s += z*(k + 1e-4); w += k + 1e-4; } } return w ? s/w : -1; }

/* the water's own surface, moving: a sheet of floor diamonds that join on every side and come round again, a row a frame while the
   place is still dry. Light caught in thin crooked lines, troughs between them, a few bright chips where a line folds */
const SHEET = {cv: null, hue: '', row: 0}, TAU = Math.PI*2;
function sheetStep(hue){ const N = WET.per, n = N*N, key = hue.join(); if (!SHEET.cv){ SHEET.cv = document.createElement('canvas'); SHEET.cv.width = n*32; SHEET.cv.height = WET.frames*16; } if (SHEET.hue !== key){ SHEET.hue = key; SHEET.row = 0; } if (SHEET.row >= WET.frames) return;
  const f = SHEET.row++, g = SHEET.cv.getContext('2d'), I = g.createImageData(n*32, 16), P = I.data, t = f/WET.frames*TAU, L = hue[1].split(','), D = hue[3].split(','), k = TAU/N;
  const wave = (x, y, a, b, q, m) => Math.sin((a*x + b*y)*k + q + m*t);
  for (let c = 0; c < n; c++) for (let j = 0; j < 16; j++) for (let i = 0; i < 32; i++){ const sx = (i + .5 - 16)/16, sy = (j + .5)/8, u = (sx + sy)/2, v = (sy - sx)/2; if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
    const x0 = u + c % N, y0 = v + Math.floor(c/N), x = x0 + .2*wave(x0, y0, 1, 2, 0, 1) + .07*wave(x0, y0, 3, -2, 2, -1), y = y0 + .2*wave(x0, y0, 2, -1, 1, 1) + .07*wave(x0, y0, 2, 3, 4, 1);
    const w = (wave(x, y, 7, 7, .7, 1) + wave(x, y, 9, 4, 2.1, -1)*.55 + wave(x, y, 3, 8, 3.3, 1)*.6 + wave(x, y, 2, -3, 1.2, 1)*.7)/2.85, sw = (wave(x, y, 1, 1, .4, 1) + wave(x, y, 2, -1, 2.9, -1))/2, r = 1 - Math.abs(w)*4.2, o = (j*n*32 + c*32 + i)*4;
    if (r > 0 && sw > -.35){ P[o] = +L[0]; P[o + 1] = +L[1]; P[o + 2] = +L[2]; P[o + 3] = r > .55 && sw > .62 ? 190 : r > .4 ? 70 + sw*62 : 34; } else if (w < -.34){ P[o] = +D[0]; P[o + 1] = +D[1]; P[o + 2] = +D[2]; P[o + 3] = w < -.55 ? 130 : 78; } }
  g.putImageData(I, 0, f*16); }
const sheetAt = (g, now, c, r, x, y) => { const N = WET.per, f = Math.floor(now*WET.fps) % WET.frames; g.drawImage(SHEET.cv, (((c % N) + N) % N + N*(((r % N) + N) % N))*32, f*16, 32, 16, x - 16, y, 32, 16); };

/* this frame's water, or null: its level and what the pieces and the people ask of it */
export function filmFrame(run, now){
  const F = run.flm; if (!F || F.k !== 'water' || F.floor !== run.floorIdx || !run.d) return null; const M = tableOf(run), L = waterLevel(run); sheetStep(M.hue);
  const depth = (x, y) => { if (L <= 0) return 0; const z = zAt(M, x, y); return z < 0 ? 0 : Math.max(0, Math.min(1.05, L - z)); };
  M.top = Math.max(M.top || 0, L); M.full = SHEET.row >= WET.frames;
  return {M, L, run, now, on: L > 0, seep: F.t0 == null ? Math.max(0, 1 - (F.at - run.t)/70) : 1, depth, px: (x, y) => depth(x, y)*WET.px, hue: M.hue}; }

/* ---- the shore: marching squares on a fine lattice of the floor's heights, kept a cell until the level has moved a step */
const FULL = {full: 1};
function lattice(M, c, r){ const k = r*M.W + c; let f = M.lat.get(k); if (f) return f; const n = WET.sub; f = new Float32Array((n + 1)*(n + 1));
  for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++){ const X = c + a/n, Y = r + b/n; f[b*(n + 1) + a] = zAt(M, X, Y) + WET.amp*(1.5*vn(X, Y, 1.5, M.seed) + .8*vn(X, Y, .5, M.seed + 1)); }
  M.lat.set(k, f); return f; }
function shapeAt(M, c, r, lv, b){ const key = (r*M.W + c)*8 + b; if (M.shape.has(key)) return M.shape.get(key); const f = lattice(M, c, r), n = WET.sub; let lo = 1e9, hi = -1e9; for (const z of f){ if (z < lo) lo = z; if (z > hi) hi = z; }
  let out; if (hi < lv) out = FULL; else if (lo >= lv) out = null; else { const P = (u, v) => [(u - v)*16, (u + v)*8], polys = [], lines = [], cut = (a, va, q, vq) => { const t = va/(va - vq); return [a[0] + (q[0] - a[0])*t, a[1] + (q[1] - a[1])*t]; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){ const Q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => P(u/n, v/n)), V = [f[j*(n + 1) + i], f[j*(n + 1) + i + 1], f[(j + 1)*(n + 1) + i + 1], f[(j + 1)*(n + 1) + i]].map(z => lv - z);
      if (V.every(v => v > 0)){ polys.push(Q.flat()); continue; } if (!V.some(v => v > 0)) continue; const o = [], X = []; for (let k = 0; k < 4; k++){ const k1 = (k + 1) & 3; if (V[k] > 0) o.push(...Q[k]); if (V[k] > 0 !== V[k1] > 0){ const p = cut(Q[k], V[k], Q[k1], V[k1]); o.push(...p); X.push(...p); } }
      polys.push(o); if (X.length === 4) lines.push(X); }
    out = {polys, lines}; }
  M.shape.set(key, out); return out; }
const trace = (g, x, y, P) => { g.moveTo(x + P[0], y + P[1]); for (let i = 2; i < P.length; i += 2) g.lineTo(x + P[i], y + P[i + 1]); g.closePath(); }, poly = (g, x, y, P) => { g.beginPath(); trace(g, x, y, P); g.fill(); };

/* a ring of it, spreading: chips of light round a flat circle */
function ring(x, y, R, a, light){ const n = Math.max(6, Math.round(R*1.5)), col = ink(light, a); for (let i = 0; i < n; i++){ const q = (i + .5)/n*TAU; dot(col, Math.round(x + Math.cos(q)*R - 1), Math.round(y + Math.sin(q)*R*.5), 2, 1); } }
/* the water's colour by its depth, all its bands laid as one */
const SHEER = new Map();
function sheer(hue, dp){ const n = WET.bands.filter(b => dp > b[0]).length, k = hue[0] + n; let c = SHEER.get(k); if (c) return c; let q = [0, 0, 0], a = 0; for (const [, b, dk] of WET.bands.slice(0, n)){ const t = (dk ? hue[3] : hue[0]).split(','), v = n < 3 ? Math.max(b, .5) : b, o = v + a*(1 - v); q = q.map((z, i) => (t[i]*v + z*a*(1 - v))/o); a = o; } SHEER.set(k, c = `rgba(${q.map(Math.round)},${a.toFixed(3)})`); return c; }
/* where a wall stops and the water goes on past it: near end 1, far end 2, both 3 (side r a wall behind, c one to the left) */
function endsOf(T, W, c, r, side){ const i = r*W + c, [a, b] = side === 'r' ? [1, W] : [W, 1], open = j => walkish(T[j]) && walkish(T[j - b]); return (open(i - a) ? 1 : 0) + (open(i + a) ? 2 : 0); }
/* a strip along a wall's foot from top (t0, t1 above it) to bottom (b0, b1), melting into the open water where the wall stops, never cut off */
function strip(g, x, y, s, t0, t1, b0, b1, col, a, ends){ if (!ends){ g.fillStyle = ink(col, a); poly(g, x, y, [0, -t0, 16*s, 8 - t1, 16*s, 8 - b1, 0, -b0]); return; }
  for (let i = 0; i < 16; i += 2){ const k = (i + 1)/16, u = Math.min(ends & 1 ? i + 1 : 16, ends & 2 ? 15 - i : 16)/12, q = Math.min(1, u)*Math.min(1, u); if (q < .03) continue; const top = t0 + (t1 - t0)*k, bot = b0 + (b1 - b0)*k; dot(ink(col, Math.round(a*q*20)/20), Math.round(x + (s > 0 ? i : -i - 2)), Math.round(y + k*8 - top), 2, Math.max(1, Math.round(top - bot))); } }
/* the water itself, under everyone (after the ground): its bands, its edge, what moves on it */
export function drawFilmGround(g, W0, cells, isFloor){
  const {M, L, now, run} = W0; if (!W0.on) return; const st = Math.round(L*WET.step); if (M.key !== st){ M.key = st; M.shape.clear(); } const lv = st/WET.step, [body, light, , dark] = W0.hue, EV = run.d.elev, rise = run.flm.ph === 'rise' || run.flm.ph === 'out';
  const wet = []; for (const q of cells) if (isFloor(q[0], q[1]) && M.Z[q[1]*M.W + q[0]] >= 0 && !(EV && EV[q[1]*M.W + q[0]])) wet.push(q);      /* (a dais or a gallery is laid later, and its water with it: filmPieces) */
  WET.bands.forEach(([at, a, dk], b) => { if (lv - at <= 0) return; g.fillStyle = ink(dk ? dark : body, a); const rows = new Map(), one = !g.specks, lay = one ? trace : poly; if (one) g.beginPath();
    for (const [c, r, x, y] of wet){ const s = shapeAt(M, c, r, lv - at, b); if (!s) continue; if (s === FULL){ let R = rows.get(r); if (!R) rows.set(r, R = []); R.push([c, x, y]); continue; } for (const P of s.polys) lay(g, x, y, P); }
    for (const R of rows.values()){ R.sort((p, q) => p[0] - q[0]); for (let i = 0; i < R.length;){ let j = i; while (j + 1 < R.length && R[j + 1][0] === R[j][0] + 1 && R[j + 1][2] === R[j][2] + 8) j++; const [, x, y] = R[i], k = j - i + 1; lay(g, x, y, [0, 0, 16*k, 8*k, 16*k - 16, 8*k + 8, -16, 8]); i = j + 1; } } if (one) g.fill(); });      /* (whole cells beside one another laid as one piece) */
  // the walls it stands against, dark in it, and then its own surface moving
  for (const [c, r, x, y] of wet){ const i = r*M.W + c, dp = lv - M.Z[i]; if (dp < .1) continue; const h = dp*WET.px, a = Math.min(1, dp*1.8), T = run.d.tiles; for (const [s, on] of [[1, r > 0 && !walkish(T[i - M.W])], [-1, c > 0 && !walkish(T[i - 1])]]) if (on){ const e = endsOf(T, M.W, c, r, s > 0 ? 'r' : 'c'); for (const [n, q] of [[9, .4], [17, .3], [25, .2]]) strip(g, x, y, s, h, h, h - n - Math.round(Math.sin(now*1.7 + c + r + n + 1)), h - n - Math.round(Math.sin(now*1.7 + c + r + n)), '5,10,14', a*q, e); } } dots(g);
  if (M.full){ const a0 = g.globalAlpha; for (const [c, r, x, y] of wet){ if (M.shape.get((r*M.W + c)*8) !== FULL) continue; const dp = lv - M.Z[r*M.W + c]; g.globalAlpha = a0*Math.min(1, .3 + dp*1.1); sheetAt(g, now, c, r, x, y); } g.globalAlpha = a0; }
  // drops off the roof, and the ring each leaves
  for (const [c, r, x, y] of wet){ const q = h01(c, r, M.seed + 21); if (q > .16 || lv - M.Z[r*M.W + c] < .08) continue; const t = (now*.42 + q*31) % 1, Y = y + 8 - (lv - M.Z[r*M.W + c])*WET.px; if (t < .1){ dot(ink(light, .8), x, Math.round(Y - (.1 - t)*340), 1, 4); continue; } for (const e of [0, .16]){ const u = (t - .1 - e)/.7; if (u > 0 && u < 1) ring(x, Y, u*11, .7*(1 - u), light); } }
  // its edge: the soaked stone past it, then the light along it
  const lap = .42 + .14*Math.sin(now*1.3); for (const [w, col] of [[4, 'rgba(12,18,24,.26)'], [1, ink(light, lap)]]){ g.strokeStyle = col; g.lineWidth = w; g.beginPath(); let any = false; for (const [c, r, x, y] of wet){ const s = M.shape.get((r*M.W + c)*8); if (!s || s === FULL) continue; for (const l of s.lines){ g.moveTo(x + l[0], y + l[1]); g.lineTo(x + l[2], y + l[3]); any = true; } } if (any) g.stroke(); }
  // light sliding over it, the way it runs: quick where it is thin and coming, slow where it lies deep
  for (const [c, r, x, y] of wet){ const z = M.Z[r*M.W + c], dp = lv - z; if (dp <= .02) continue; const gx = zAt(M, c + 1.5, r + .5) - zAt(M, c - .5, r + .5), gy = zAt(M, c + .5, r + 1.5) - zAt(M, c + .5, r - .5), sl = Math.hypot(gx, gy), h = dp*WET.px, v = rise ? .35 + sl*9 : .22, ph = h01(c, r, M.seed); let ux = 1, uy = .5; if (sl > .004){ ux = (gx - gy)/sl; uy = (gx + gy)/sl*.5; }
    for (let i = 0; i < 2; i++){ const t = (now*v + ph + i*.5) % 1, k = 1 - Math.abs(t - .5)*2, X = x + ux*(t - .5)*18 + (i ? 5 : -4), Y = y + 8 + uy*(t - .5)*18 - h + (i ? 3 : -2) + Math.round(Math.sin(now*1.4 + c*1.7 + i)); dot(ink(light, (dp < .3 && sl > .01 ? .5 : .3)*k), Math.round(X), Math.round(Y), dp < .3 ? 4 : 3, 1); }
    if (sl > .03 && dp < .75 && rise) for (let i = 0; i < 3; i++){ const o = (h01(c + i, r, 31) - .5)*14, t = (now*(1.1 + sl*6) + h01(c, r + i, 32)) % 1, a = .75*Math.min(1, sl*14)*Math.sin(t*3.14); for (let k = 0; k < 5; k++) dot(ink(k < 2 ? '240,248,250' : light, a*(1 - k*.17)), Math.round(x + ux*(t*20 - 10 - k*2) - uy*o*1.2), Math.round(y + 8 - h + uy*(t*20 - 10 - k*2) + ux*o*.5), 2, 1); }      /* (a race of it down each stair and sloping way, room to room) */
    if (sl > .02 && dp < .5 && rise && ph < .7){ const t = (now*1.7 + ph*3) % 1, col = ink('236,244,246', .5*(1 - t)); dot(col, Math.round(x + ux*t*12 + ph*8 - 4), Math.round(y + 6 + uy*t*12 + ph*5 - h), 2, 1); dot(col, Math.round(x + ux*t*9 - ph*9), Math.round(y + 9 + uy*t*9 - h), 1, 1); } }      /* (foam where it pours from one level to the next) */
  dots(g); }

/* over the dark, once the light is laid: each lamp still burning by the water broken up in it, and the glints round it */
export function drawFilmGlow(g, W0, S, lamps, hid){ if (!W0.on) return; const {now} = W0; g.save(); g.globalCompositeOperation = 'lighter';
  for (const [X, Y, x, y, k, id] of lamps){ const dp = W0.depth(X, Y); if (dp < .1) continue; const a = Math.min(1, dp*3)*k; for (let i = 0; i < 14; i++){ const w = Math.sin(now*(2.1 + (i % 3)*.5) + i*1.9 + id), Yi = y + 4 + i*3 - W0.px(X, Y); if (hid(X + Y + .3, x, Yi)) continue; const n = 8 - i*.42 + w*2.2; dot(ink(EMBER[Math.min(8, i)], a*(.6 - i*.038)*(.7 + .3*w)), Math.round(x - n/2 + Math.sin(now*1.3 + i*1.3 + id)*(1 + i*.35)), Math.round(Yi), Math.max(1, Math.round(n)), 1); }
    for (let i = 0; i < 7; i++){ const t = (now*.45 + h01(i, id, 1)) % 1, q = Math.floor(now*.45 + h01(i, id, 1)), U = X + (h01(i, q, id) - .5)*4.4, V = Y + (h01(q, i, id + 3) - .5)*4.4, dq = W0.depth(U, V); if (dq < .1 || !walkish(W0.run.d.tiles[Math.floor(V)*W0.M.W + Math.floor(U)])) continue; const [sx, sy] = S(U, V); dot(ink('255,216,160', .42*Math.sin(t*3.14)), Math.round(sx), Math.round(sy - dq*WET.px), 2 + (i & 1)*2, 1); } }
  dots(g); g.restore(); }

/* one raised cell's water, laid with it: the step it hides below, and over its own top */
function raised(g, W0, c, r, x, y){ const {M, now} = W0, d = W0.run.d, EV = d.elev, i = r*M.W + c, [body, light, , dark] = W0.hue, lv = Math.round(W0.L*WET.step)/WET.step, dp = lv - M.Z[i];
  for (const [s, j] of [[1, i + 1], [-1, i + M.W]]){ if (EV[j] || !walkish(d.tiles[j]) || !(M.Z[j] >= 0)) continue; const h = Math.min(EL, (lv - M.Z[j])*WET.px); if (h < .6) continue; const Q = [16*s, 8 - h, 0, 16 - h, 0, 16, 16*s, 8]; g.fillStyle = ink(body, .62); poly(g, x, y, Q); g.fillStyle = ink(dark, .5); poly(g, x, y, Q); if (dp <= 0) for (let q = 0; q < 16; q += 4) dot(ink(light, .5), Math.round(x + (s > 0 ? q : -q - 4)), Math.round(y + 16 - q/2 - h), 4, 1); }
  if (dp > 0){ WET.bands.forEach(([at, a, dk], b) => { if (lv - at <= 0) return; const q = shapeAt(M, c, r, lv - at, b); if (!q) return; g.fillStyle = ink(dk ? dark : body, a); if (q === FULL) poly(g, x, y - EL, [0, 0, 16, 8, 0, 16, -16, 8]); else for (const P of q.polys) poly(g, x, y - EL, P); });
    if (M.full && M.shape.get(i*8) === FULL){ const A = g.globalAlpha; g.globalAlpha = A*Math.min(1, .3 + dp*1.1); sheetAt(g, now, c, r, x, y - EL); g.globalAlpha = A; } }
  dots(g); }

/* the water up the walls, the wet line above it, the breaks it comes in by and what it carries: each in the depth order */
export function filmPieces(W0, cells, isFloor, S, add, g, explored){
  const {M, L, now, run} = W0, [body, light, silt] = W0.hue, d = run.d;
  const face = (c, r, x, y, side) => { const s = side === 'r' ? 1 : -1, h0 = W0.px(c + .01, r + .01), h1 = side === 'r' ? W0.px(c + .99, r + .01) : W0.px(c + .01, r + .99), t0 = Math.max(h0, (Math.min(1.05, M.top - zAt(M, c, r)))*WET.px), t1 = Math.max(h1, t0 + h1 - h0);
    if (t0 <= .4 && t1 <= .4) return; add(c + r + .006, () => { const j0 = h01(c, r, 5)*2, j1 = h01(c + (s > 0 ? 1 : 0), r + (s > 0 ? 0 : 1), 5)*2;
      g.fillStyle = 'rgba(8,13,16,.5)'; poly(g, x, y, [0, 0, 16*s, 8, 16*s, 8 - t1 - WET.stain - j1, 0, -t0 - WET.stain - j0]);
      if (h0 > .4 || h1 > .4){ g.fillStyle = sheer(W0.hue, (h0 + h1)/2/WET.px); poly(g, x, y, [0, 0, 16*s, 8, 16*s, 8 - h1, 0, -h0]);      /* (the very water of the floor before it, so the one runs into the other) */ for (let i = 0; i < 4; i++){ const u = h01(c*3 + i, r, 61), t = (now*.13 + h01(c, r*3 + i, 62)) % 1, v = u*(h0 + h1)/2; if (v > 3) dot(ink(light, t > .25 && t < .75 ? .32 : .16), Math.round(x + s*(2 + t*10) - 3), Math.round(y + 1 + t*5 - v), 5, 1); } const w = Math.sin(now*1.5 + c + r); for (let i = 0; i < 16; i += 4){ const k = i/16; dot(ink(light, h01(c + i, r, 6) > .5 ? .6 : .38), Math.round(x + (s > 0 ? i : -i - 4)), Math.round(y + k*8 - (h0 + (h1 - h0)*k) + ((i >> 2) % 2 ? w*.6 : 0)), 4, 1); } if (h0 > 2 && side === 'r' && c > 0 && !walkish(d.tiles[r*M.W + c - 1])) for (let i = 0; i < 9; i++){ const t = (now*.5 + i/9) % 1; dot(ink('236,244,246', .75*(1 - t)), Math.round(x + (h01(i, c, 51) - .5)*18*(.4 + t)), Math.round(y - h0 + 1 + h01(i, r, 52)*7*(.4 + t)), t < .6 ? 2 : 1, 1); } dots(g); }      /* (froth turning in the corners) */
      else { g.fillStyle = ink(silt, .4); poly(g, x, y, [0, -t0, 16*s, 8 - t1, 16*s, 7 - t1, 0, -t0 - 1]); } }); };
  if (M.top > 0) for (const [c, r, x, y] of cells){ const i = r*M.W + c; if (!isFloor(c, r) || !(M.Z[i] >= 0) || M.top <= M.Z[i]) continue; if (r > 0 && !walkish(d.tiles[i - M.W])) face(c, r, x, y, 'r'); if (c > 0 && !walkish(d.tiles[i - 1])) face(c, r, x, y, 'c'); }
  if (W0.on && d.elev) for (const [c, r, x, y] of cells){ const i = r*M.W + c; if (d.elev[i] && isFloor(c, r) && M.Z[i] >= 0) add(c + r - .44, () => raised(g, W0, c, r, x, y)); }
  // where it comes in: the great break, and the seams of the other rooms, weeping first and then pouring
  for (const [c, r, side, small, hold] of M.ooze){ if (!explored(c, r)) continue; const [x, y] = S(c, r), s = side === 'r' ? 1 : -1, bx = x + 8*s, by = y + 4, dp = W0.px(c + .5, r + .5), k = small ? Math.max(0, Math.min(1, L*2.4 - hold*.42)) : L > 0 ? 1 : 0, w = W0.seep;
    if (!small || k > 0 || w > .1) add(c + r + .02, () => { const top = by - (small ? 22 : 30);
      if (k <= 0){ g.fillStyle = ink('10,16,20', .42*w); for (let i = -3; i <= 3; i++){ const q = 8 + h01(i + 9, c, r)*16*w; g.fillRect(bx + i*(small ? 1 : 2), by - 20 + Math.abs(i) + i*s*.5, small ? 1 : 2, q); } const t = (now*.9 + h01(c, r, 2)) % 1; g.fillStyle = ink(light, .7); g.fillRect(Math.round(bx), Math.round(by - 14 + t*t*16), 1, 2); return; }
      const wd = small ? 1 + k*2.4 : 12, slant = i => i*s*.5, edge = i => 13*Math.sqrt(Math.max(0, 1 - (i/16)*(i/16))) + (h01(i + 40, c, 3) - .5)*5;
      if (!small){ for (let i = -16; i <= 16; i++){ const q = edge(i); if (q < 1) continue; g.fillStyle = '#05070a'; g.fillRect(bx + i, Math.round(top - q*.6 + slant(i)), 1, Math.round(q*1.5)); }      /* (the wall burst out: a ragged mouth, its broken courses, stones thrown down before it) */
        for (let i = -16; i <= 16; i += 4){ const q = edge(i), u = top - q*.6 + slant(i); g.fillStyle = i < 0 === s > 0 ? '#8b9088' : '#5d625c'; g.fillRect(bx + i - 1, Math.round(u - 2), 4, 2); g.fillStyle = '#2c302c'; g.fillRect(bx + i - 1, Math.round(u), 4, 1); }
        for (let i = 0; i < 7; i++){ const a = h01(i, c, 41), X = bx + Math.round((a - .5)*40) + 5*(i & 1), Y = by + 3 + Math.round(h01(i, r, 42)*9 + (a - .5)*20*s*.5), w = 4 + Math.round(h01(i, r, 43)*4); if (dp > 7) continue; g.fillStyle = '#23272a'; g.fillRect(X, Y - 1, w + 1, 4); g.fillStyle = '#5d625c'; g.fillRect(X, Y - 3, w, 3); g.fillStyle = '#8b9088'; g.fillRect(X, Y - 3, w - 1, 1); } }
      const fall = by - dp + 3 - top; for (let i = -Math.ceil(wd); i <= Math.ceil(wd); i++){ const e = Math.abs(i)/wd, j = slant(i), y0 = Math.round(top + j - (small ? 0 : 3)), len = Math.round(fall + (1 - e)*(small ? 1 : 5));
        dot(ink(body, small ? .7 : .9), bx + i, y0, 1, len); const m = h01(i + 30, 7, 2); if (m > .3) dot(ink(light, .2 + m*.3), bx + i, y0, 1, len);      /* (its strands, some pale, some dark, and the quick bright lengths sliding down them) */
        for (let q = 0; q < (small ? 2 : 3); q++){ const t = (now*(1.4 + h01(i + 30, q, 1)*.8) + h01(i + 30, q, 8)) % 1; dot(ink('240,248,250', .8 - t*.4), bx + i, Math.round(y0 + t*t*(len - 4)), 1, small ? 3 : 6); } }
      if (!small) for (let k2 = 0; k2 < 3; k2++){ const t = (now*.7 + k2/3) % 1, R = 10 + t*26; const col = ink(light, .5*(1 - t)); for (let a = 0; a < 14; a++){ const q = a/14*6.28 + k2; dot(col, Math.round(bx + Math.cos(q)*R), Math.round(by - dp + 5 + Math.sin(q)*R*.5), 3, 1); } }
      const n = small ? 5 : 26; for (let i = 0; i < n; i++){ const t = (now*(1.1 + h01(i, c, 6)*.8) + h01(i, r, 7)) % 1, a = h01(i, c + r, 9)*6.28, R = (small ? 5 : 24)*t; dot(ink('238,246,248', .75*(1 - t)), Math.round(bx + Math.cos(a)*R), Math.round(by - dp + 4 + Math.abs(Math.sin(a))*R*.5 - (1 - t)*t*(small ? 6 : 24)), t < .5 ? 2 : 1, 1); } dots(g); });
  }
  if (L > .1) for (const [X, Y, s] of M.caught){ const dp = W0.depth(X, Y); if (dp < .2 || !explored(Math.floor(X), Math.floor(Y))) continue; const [x0, y0] = S(X, Y), x = Math.round(x0), y = Math.round(y0 - dp*WET.px); add(X + Y - .01, () => { g.drawImage(wedged(s), x - 12, y - 24 + Math.round(Math.sin(now*2.3 + X))); collar(g, x, y + 3, 9, now, X, light, [.3, .1]); }); }      /* (a table on its edge, its legs up, the water shoving at it) */
  // what it has picked up off the floor and is carrying to the far side: splinters, a lid, straw, a bottle, a page, a boot; a barrel, a crate, a stool, a door, a bench, somebody long dead
  if (L > .1) for (const q of M.drift){ const a = now*.12*q.w + q.p, u = Math.min(1, Math.max(0, W0.depth(q.x, q.y) - .12))*.62*q.w, X = q.x + (q.to[0] - q.x)*u*h01(q.k, Math.floor(q.p*99), 4) + Math.cos(a)*.5, Y = q.y + (q.to[1] - q.y)*u + Math.sin(a*1.3)*.4; const dp = W0.depth(X, Y); if (dp < (q.k > 5 ? .24 : .12)) continue; const ci = Math.floor(Y)*M.W + Math.floor(X); if (!walkish(d.tiles[ci]) || !explored(Math.floor(X), Math.floor(Y))) continue; const [x0, y0] = S(X, Y), x = Math.round(x0), y = Math.round(y0 - dp*WET.px + Math.sin(now*1.6 + q.p)*.8); add(X + Y - .02, () => flotsam(g, q.k, x, y, Math.sin(a*2) > 0, light)); }
}
const WEDGED = {};
function wedged(s){ let o = WEDGED[s]; if (o) return o; if (!o) o = WEDGED[s] = document.createElement('canvas'); const p = o.getContext('2d'); o.width = 24; o.height = 34; p.translate(12, 24); for (let i = 0; i < 15; i++){ const q = -Math.round(i*.7); p.fillStyle = '#22170e'; p.fillRect((i - 7)*s, q - 5, 1, 13 + (i & 1)); p.fillStyle = i % 5 === 0 ? '#5a3f26' : '#7c5a36'; p.fillRect((i - 7)*s, q - 4, 1, 9); p.fillStyle = '#b08c5a'; p.fillRect((i - 7)*s, q - 5, 1, 1); }
  for (const i of [-5, 4]){ p.fillStyle = '#3a2817'; p.fillRect(i*s, -14 - i, 2, 8); p.fillStyle = '#8c6840'; p.fillRect(i*s, -14 - i, 1, 8); } p.globalCompositeOperation = 'destination-out'; for (let i = -11; i < 11; i++) p.fillRect(i, 3 + (i*i & 1), 1, 9); return o; }      /* (the foot of it under the water) */
const FLOT = [[['#3a2a1c', -5, 0, 11, 2], ['#7a5a38', -5, -1, 11, 1], ['#96744a', -3, -1, 4, 1]], [['#2e2218', -4, 0, 8, 2], ['#6b4d30', -3, -2, 6, 2], ['#8a6a42', -2, -2, 3, 1], ['#4a5058', -4, -1, 8, 1]], [['#8a7440', -3, 0, 4, 1], ['#b49a58', 0, -1, 4, 1], ['#a08848', -1, 1, 3, 1]], [['#2c4a3a', -2, -1, 4, 2], ['#7fb090', -1, -1, 1, 1], ['#3c2c1c', 2, -1, 1, 1]], [['#b8ae92', -3, -1, 6, 2], ['#e2dac0', -2, -1, 4, 1], ['#6e6650', -1, 0, 2, 1]], [['#241a14', -3, 0, 6, 1], ['#4e3826', -3, -2, 3, 2], ['#6a4e34', -3, -2, 2, 1]]];
const BIG = [
  [['#2a1c12', -8, -5, 16, 7], ['#6b4a2c', -7, -5, 14, 5], ['#8c6840', -7, -5, 14, 2], ['#a98556', -5, -5, 8, 1], ['#3b4048', -5, -5, 2, 6], ['#3b4048', 3, -5, 2, 6], ['#7a828c', -5, -5, 2, 1], ['#7a828c', 3, -5, 2, 1], ['#4a3220', 6, -4, 2, 4]],
  [['#281b11', -7, -7, 14, 9], ['#7c5a36', -6, -7, 12, 4], ['#a07c4e', -6, -7, 12, 1], ['#5a3f26', -6, -3, 12, 4], ['#3a2817', -6, -3, 12, 1], ['#8c6840', -1, -7, 2, 4], ['#6b4a2c', -6, -1, 12, 1]],
  [['#2a1c12', -6, -2, 12, 3], ['#8a6840', -6, -3, 12, 2], ['#b08c5a', -5, -3, 8, 1], ['#6b4a2c', -5, -8, 2, 5], ['#6b4a2c', 3, -7, 2, 4], ['#8a6840', -5, -8, 1, 4], ['#8a6840', 3, -7, 1, 3]],
  [['#22170e', -12, -1, 24, 3], ['#6a4a2c', -11, -3, 22, 3], ['#8a6640', -9, -4, 20, 2], ['#a5804f', -7, -4, 13, 1], ['#3a2817', -4, -4, 1, 4], ['#3a2817', 3, -4, 1, 4], ['#4a5058', -10, -2, 4, 1], ['#4a5058', 7, -3, 3, 1]],
  [['#22170e', -11, 0, 22, 2], ['#7c5a36', -11, -2, 22, 2], ['#a07c4e', -10, -2, 17, 1], ['#5a3f26', -8, -4, 2, 2], ['#5a3f26', 6, -4, 2, 2]],
  [['#14120f', -10, 0, 21, 2], ['#4a3f34', -5, -3, 11, 4], ['#63564a', -4, -4, 7, 2], ['#7c6e5e', -3, -4, 3, 1], ['#3c332a', 6, -1, 5, 2], ['#a08c74', -8, -2, 3, 2], ['#3a2c20', -9, -3, 4, 2], ['#a08c74', -2, 1, 5, 1]]];
FLOT.push(...BIG);
const FLOTS = new Map();
function flotsam(g, k, x, y, flip, light){ const q = k*2 + (flip ? 1 : 0); let c = FLOTS.get(light); if (!c) FLOTS.set(light, c = []); if (!c[q]){ const o = c[q] = document.createElement('canvas'), p = o.getContext('2d'); o.width = 30; o.height = 15; for (const [col, dx, dy, w, h] of FLOT[k]){ p.fillStyle = col; p.fillRect(15 + (flip ? -dx - w : dx), 10 + dy, w, h); } const w = k > 5 ? 11 : 4; p.fillStyle = ink(light, .6); for (let i = -w; i < w; i += 4) p.fillRect(15 + i, 12 + (Math.abs(i) < w - 3 ? 1 : 0), 3, 1); p.fillStyle = ink('6,12,16', .5); p.fillRect(15 - w + 1, 11, w*2 - 2, 1); } g.drawImage(c[q], x - 15, y - 10); }      /* (two dozen little pictures, each drawn once) */

/* a picture drawn in two parts at the waterline (cy, on the screen): whole above it, faint, swaying and going dark under it, with
   its likeness broken up in the water below (mir: how many rows of it, W0 the moment) */
export function sunk(g, cy, sway, dy, fn, dp = .3, mir = 0, now = 0){
  const own = g.drawImage, lay = (...a) => own.apply(g, a); cy = Math.round(cy); const under = WET.under*Math.max(.12, 1 - dp*1.15), ma = Math.min(.42, dp*1.5);
  g.drawImage = function(im, a, b, c, d, e, f, w, h){ const n = arguments.length, iw = im.width, ih = im.height; let sx = 0, sy = 0, sw = iw, sh = ih, x, y, W, H; if (n <= 3){ x = a; y = b; W = iw; H = ih; } else if (n <= 5){ x = a; y = b; W = c; H = d; } else { sx = a; sy = b; sw = c; sh = d; x = e; y = f; W = w; H = h; }
    y += dy; if (y + H <= cy || !(H > 0) || !(W > 0)){ lay(im, sx, sy, sw, sh, x, y, W, H); return; } const up = Math.max(0, cy - y), k = up/H*sh, A = g.globalAlpha;
    const st = mir > 20 ? 6 : 4; if (mir && up > 2) for (let q = 0; q*st < Math.min(mir, up); q++){ const h3 = Math.min(st, up - q*st); g.globalAlpha = A*ma*(1 - q*st/mir); lay(im, sx, sy + (up - q*st - h3)/H*sh, sw, h3/H*sh, x + Math.round(Math.sin(now*2.6 + q*1.9 + x*.1)*(1 + q*.3)), cy + q*st, W, h3); }
    g.globalAlpha = A*under; lay(im, sx, sy + k, sw, sh - k, x + sway, y + up, W, H - up); g.globalAlpha = A; if (up > 0) lay(im, sx, sy, sw, k, x, y, W, up); };
  try { fn(); } finally { delete g.drawImage; if (g.drawImage !== own) g.drawImage = own; } }
/* the ring of broken light round whatever stands in it, and the rings going out from it */
function collar(g, x, y, w, now, ph, light, go){
  for (const e of [0, .5]){ const u = (now*(go ? 1.1 : .4) + ph + e) % 1; ring(x, y + 1, w + u*(go ? 13 : 9), u < .4 ? .38 : u < .75 ? .22 : .1, light); }
  for (let i = 0; i < 7; i++){ const a = -.45 + (i + .5)/7*4.04, t = .6 + .4*Math.sin(now*(go ? 7 : 2.2) + i*1.7 + ph), X = Math.cos(a)*w, Y = Math.sin(a)*w*.42; dot(ink(light, t > .7 ? .8 : .45), Math.round(x + X - 1.5), Math.round(y + Y), 3, 1); }
  if (go){ /* (a wake: two lines opening behind, foam pushed up before) */ let vx = (go[0] - go[1])*2, vy = go[0] + go[1]; const n = Math.hypot(vx, vy) || 1; vx /= n; vy /= n;
    for (let i = 1; i <= 7; i++) for (const s of [1, -1]){ const q = i*4 - ((now*14) % 4), o = s*(w*.6 + q*.42); dot(ink('232,244,248', .7*(1 - i/8)), Math.round(x - vx*q*1.3 - vy*o - 1), Math.round(y - vy*q*.8 + vx*o*.5), i < 4 ? 3 : 2, 1); }
    for (let i = 0; i < 6; i++){ const t = (now*2.4 + i/6 + ph) % 1; dot(ink('240,248,250', .85*(1 - t)), Math.round(x + vx*(w + t*4) + (h01(i, 3, 1) - .5)*11), Math.round(y + vy*(w*.45 + t*3) + (h01(i, 5, 2) - .5)*5 - t*(1 - t)*7), t < .5 ? 2 : 1, 1); } }
  dots(g); }
/* a person or a beast in it: X, Y where they stand (tiles), x, y the same on the screen, wide their width against a person's, go how they move (tiles) or null */
export function inWater(W0, g, X, Y, x, y, wide, lying, go, fn){
  const h = W0 ? W0.px(X, Y) : 0; if (h < 1.2){ fn(); return; } const now = W0.now, ph = (X*7 + Y*13) % 6.28, dp = h/WET.px;
  if (lying){ const up = Math.max(0, h - 3), fx = Math.min(1, up/6); g.save(); g.translate(Math.round(Math.sin(now*.31 + ph)*5*fx), Math.round(-up + Math.sin(now*1.5 + ph)*.8)); fn(); g.restore(); collar(g, x + Math.round(Math.sin(now*.31 + ph)*5*fx), y - h + 1, 12*wide, now, ph, W0.hue[1], null); return; }
  sunk(g, y - h, Math.round(Math.sin(now*2.1 + ph)*.9), 0, fn, dp, Math.min(18, dp*60)*Math.min(2, wide), now); collar(g, x, y - h, 6.5*wide, now, ph, W0.hue[1], go); }
/* a piece of furniture in it: what is light rides on it, the rest stands and is covered */
export function pieceIn(W0, p, S, add, g){
  if (!W0 || !W0.on || p.type.startsWith('pz_') && p.type !== 'pz_stash') return add; const h = W0.px(p.x, p.y); if (h < 1.2) return add; const rides = LIGHT_THINGS[p.type], [, y] = S(p.x, p.y), now = W0.now, ph = (p.x*5 + p.y*11) % 6.28, base = y + (p.type.startsWith('f_') ? 3 : 7), up = rides != null && h > rides ? h - rides : 0;
  return (k, fn, box, m) => add(k, () => { const bob = up ? Math.round(Math.sin(now*1.2 + ph)*Math.min(1.4, up*.3)) : 0; sunk(g, base - h, up ? 0 : Math.round(Math.sin(now*1.8 + ph)*.8), Math.round(-up) + bob, fn, h/WET.px, Math.min(p.type === 'ipillar' ? 36 : 15, h*3.4), now); if (p.type === 'ipillar'){ g.fillStyle = 'rgba(6,12,14,.4)'; g.fillRect(Math.round(S(p.x, p.y)[0]) - 4, Math.round(base - h) - WET.stain, 8, WET.stain); } collar(g, S(p.x, p.y)[0], base - h + 1, p.type === 'ipillar' ? 6 : 9, now, ph, W0.hue[1], null); }, box, m); }

/* the same for a thing built of solids (a pillar, a gate, a fallen beam): cut at the water where each part of it stands, one that lies lower than the water all under it */
export function solidIn(W0, b, B, Y, S, add, g){
  if (!W0 || !W0.on) return add; const w = B.w || 1, d = B.h || 1, mx = b.x + w/2, my = b.y + d/2, h = W0.px(mx, my); if (h < 1.2) return add; const [x, y] = S(mx, my), now = W0.now, ph = (b.x*5 + b.y*11) % 6.28, low = y - Y - 4*(w + d) <= h, one = w + d <= 3;
  return (k, fn, box, m) => add(k, () => { const c = one ? y + 3 : S(k/2, k/2)[1]; sunk(g, low ? Y - 1 : c - h, Math.round(Math.sin(now*1.8 + ph)*.8), 0, fn, h/WET.px, one && !low ? Math.min(24, h*3) : 0, now); if (one && !low) collar(g, x, c - h + 1, 4*(w + d) + 1, now, ph, W0.hue[1], null); }, box, m); }

/* a brazier or a campfire put out: its own picture with the glow gone from its coals, made once a kind */
const DEAD = new Map();
export function deadFire(g, n, x, y, flip, k){ const key = n + (flip ? '|f' : ''); let c = DEAD.get(key); if (c === undefined){ const L = lit(n, !!flip); if (!L) return false; if (DEAD.size > 12) DEAD.clear();
    if (!c) c = document.createElement('canvas'); c.width = L.c.width; c.height = L.c.height; const q = c.getContext('2d'); q.drawImage(L.c, 0, 0); const I = q.getImageData(0, 0, c.width, c.height), P = I.data;
    for (let i = 0; i < P.length; i += 4) if (P[i + 3] && P[i] > 96 && P[i] > P[i + 2]*2.1){ const v = 20 + P[i]*.07; P[i] = v; P[i + 1] = v; P[i + 2] = v + 3; } q.putImageData(I, 0, 0); DEAD.set(key, c = {c, ax: L.ax, ay: L.ay}); }
  k = k || 1; g.drawImage(c.c, Math.round(x - c.ax*k), Math.round(y - c.ay*k), c.c.width*k, c.c.height*k); return true; }

/* the rooms' dressing that burns (view/dundress.js), by how deep the water stands when it comes to the flame */
const COLD = {dx_ritualarc: .07, dx_gravecandles: .1, dx_slagheap: .06, dx_firebowl: .17, dx_ingotmoulds: .22, dx_crucible: .38, dx_candletree: .4, dx_brazier: .52, dx_pitlamp: .58, dx_timbershaft: .6, dx_sarcrow: .7, dx_torchstand: .98};
export function coldIn(run, q){ const at = COLD[q.type]; if (!at) return false; const F = run.flm; if (!F || F.k !== 'water' || F.floor !== run.floorIdx || F.t0 == null) return false;
  const M = tableOf(run), k = q.y*M.W + q.x, C = M.cold || (M.cold = new Map()); if (C.has(k)) return true; const dp = waterLevel(run) - M.Z[k]; if (!(M.Z[k] >= 0) || dp < at) return false;
  C.set(k, {x: q.x + .5, y: q.y + .5, z: Math.round(at*WET.px), t: dp < at + .06 ? run.t : -99, fire: /brazier|firebowl|slag|ingot|crucible/.test(q.type)}); return true; }

/* a lamp or a fire the water has just put out: a burst of steam off a fire, the water seething round it and its dead coals carried off, then the thin smoke of either */
const STEAM = ['#e2e8ea', '#d6dcde', '#cad0d2'];
export function drownedLights(W0, S, add, wisp){ const {run, now} = W0, out = run.flm.doused || [], cold = W0.M.cold;
  for (const q of cold ? out.concat([...cold.values()]) : out){ const a = run.t - q.t; if (a < 0 || a > 7) continue; const [x, y] = S(q.x, q.y), ph = h01(Math.floor(q.x), Math.floor(q.y), 3), top = y - Math.max(q.z, W0.px(q.x, q.y));
    add(q.x + q.y + .3, g => { if (!q.fire || a > 2.5) wisp(x, y - q.z, ph, a*1.1); if (!q.fire) return; const s = Math.max(0, 1 - a/4.5);
      if (s > 0) for (let i = 0; i < 9; i++){ const t = (now*.62 + i/9 + ph) % 1, k = s*Math.sin(Math.min(1, t*1.25 + .12)*3.14)*.5; g.globalAlpha = Math.max(0, k); g.fillStyle = STEAM[i % 3]; g.beginPath(); g.ellipse(x + Math.sin(i*2.4 + ph*9)*(3 + t*9) + Math.sin(now*1.1 + i)*t*3, top - t*34*(.7 + .3*h01(i, 1, 5)), 2 + t*7, 1.6 + t*5, 0, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      for (let i = 0; i < 10; i++){ const t = (now*(1.6 + (i % 3)*.3) + i*.37) % 1, w = i*2.4 + ph*6, r = 3 + (i % 4)*2; if (s > .25) dot(ink('236,246,248', .8*s*(1 - t)), Math.round(x + Math.cos(w)*r), Math.round(top + 2 + Math.sin(w)*r*.5 - t*2), t < .5 ? 2 : 1, 1); }
      for (let i = 0; i < 5; i++){ const w = i*1.3 + ph*6, r = 4 + a*(1.4 + i*.3); dot(ink('22,18,18', .85*Math.min(1, 7 - a)), Math.round(x + Math.cos(w)*r), Math.round(top + 3 + Math.sin(w)*r*.5 + Math.sin(now*2 + i)*.6), 3 - (i & 1), 1 + (i & 1)); }
      dots(g); }); } }

/* a place where it happened before (sim/films.js filmMark): the line it reached along the walls, puddles while they last */
export function drawFilmMark(g, run, cells, isFloor){ const k = run.filmMark; if (!k || k.k !== 'water' || run.flm && run.flm.t0 != null) return; const q = (run.d.W*31 + run.floorIdx) & 1023, hi = Math.min(1, k.top || .6)*WET.px*.8;
  for (const [c, r, x, y] of cells){ if (!isFloor(c, r)) continue; const n = vn(c + .5, r + .5, 3.5, q) + .5; if (n > .42) continue;
    if (k.pools > 0 && n < .3*k.pools && h01(c, r, q) < .7){ g.fillStyle = 'rgba(24,34,44,.42)'; g.beginPath(); g.ellipse(x + (h01(c, r, 1) - .5)*8, y + 8, 6 + h01(c, r, 2)*6, 2.5 + h01(c, r, 3)*2.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(170,196,214,.34)'; g.fillRect(Math.round(x - 3), y + 7, 4, 1); }
    if (k.silt > 0){ g.fillStyle = ink('66,56,42', .5*k.silt); for (let i = 0; i < 5; i++) g.fillRect(Math.round(x + (h01(c, r, i + 10) - .5)*20), Math.round(y + 8 + (h01(r, c, i + 20) - .5)*8), 2 + (i & 1), 1); } }
  return hi; }
export function markPieces(run, cells, isFloor, add, g){ const k = run.filmMark; if (!k || k.k !== 'water' || !(k.silt > 0) || run.flm && run.flm.t0 != null) return; const d = run.d, q = (d.W*31 + run.floorIdx) & 1023, hi = Math.min(1, k.top || .6)*WET.px*.8;
  for (const [c, r, x, y] of cells){ if (!isFloor(c, r)) continue; const i = r*d.W + c; for (const [s, w] of [[1, r > 0 && !walkish(d.tiles[i - d.W])], [-1, c > 0 && !walkish(d.tiles[i - 1])]]) if (w) add(c + r + .006, () => { g.fillStyle = ink('58,50,38', .42*k.silt); for (let a = 0; a < 16; a += 2){ const u = a/16, h = hi*(.55 + .5*vn(c + (s > 0 ? u : 0), r + (s > 0 ? 0 : u), 2.2, q)) + 1; g.fillRect(Math.round(x + (s > 0 ? a : -a - 2)), Math.round(y + u*8 - h), 2, Math.max(1, Math.round(h*.35))); } }); } }
