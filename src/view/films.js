// A dungeon that changes while the party is in it, drawn (sim/films.js; view only): the water. It creeps over the floor along
// a ragged edge, deepens in bands, climbs the walls and leaves them wet, comes in by a broken wall and by the seams of the
// rooms round it, takes people and furniture to the shin and then the chest, lifts what is light and carries it about, and
// puts the lamps out. Nothing here is kept in a picture: a few polygons a cell, as the flood below ground is drawn
// (view/weather.js), and each thing standing in it drawn in two parts at the waterline.
import { hashSeed } from '../sim/rng.js';
import { waterLevel } from '../sim/films.js';
import { EL } from './puzzleart.js';

export const WET = {px: 14, sub: 3, step: 150, amp: .034, bands: [[0, .42], [.2, .4], [.46, .5]], under: .34, float: 5, stain: 3};
/* each water's own colours: its body, its edge of light, the dirt it leaves */
const HUE = {sea: ['40,96,108', '176,222,220', '58,72,60'], rain: ['58,90,110', '176,204,222', '64,56,44'], fen: ['44,70,52', '146,176,138', '40,42,26'], thaw: ['62,114,146', '206,234,250', '70,78,84'], works: ['104,82,54', '214,186,146', '92,58,34']};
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
  M = {F, W: d.W, H: d.H, Z: F.Z, lat: new Map(), shape: new Map(), key: -1, seed: (run.seed >>> 0) % 65521, ooze: null, hue: HUE[run.film && run.film.why] || HUE.rain}; T0.set(d, M);
  const hung = new Set(d.deco.map(q => q.c + ',' + q.r)), at = (c, r) => !walkish(d.tiles[r*d.W + c]) && !hung.has(c + ',' + r) && !(d.chasm && d.chasm[r*d.W + c]), back = (c, r) => at(c, r - 1) ? 'r' : at(c - 1, r) ? 'c' : null;      /* (never through what hangs on a wall) */
  let best = 1e9, src = null; const [sx, sy] = F.src; for (let r = 1; r < d.H; r++) for (let c = 1; c < d.W; c++){ const i = r*d.W + c; if (!walkish(d.tiles[i]) || !(F.Z[i] >= 0)) continue; const s = back(c, r); if (!s) continue; const k = Math.hypot(c + .5 - sx, r + .5 - sy) + (d.roomOf[i] === F.room ? 0 : 6); if (k < best){ best = k; src = [c, r, s, 0]; } }
  M.ooze = []; if (src) M.ooze.push(src); const taken = new Set(src ? [src[1]*d.W + src[0]] : []);
  for (const rm of d.rooms){ if (F.rooms[rm.id] == null) continue; const L = []; for (let r = rm.y; r < rm.y + rm.h; r++) for (let c = rm.x; c < rm.x + rm.w; c++){ const i = r*d.W + c; if (r < 1 || c < 1 || !walkish(d.tiles[i]) || d.roomOf[i] !== rm.id || taken.has(i)) continue; const s = back(c, r); if (s) L.push([h01(c, r, M.seed), c, r, s]); }
    L.sort((a, b) => a[0] - b[0]); for (const [k, c, r, s] of L.slice(0, Math.min(3, 1 + Math.floor(L.length/9)))) M.ooze.push([c, r, s, 1, .3 + k*3]); }
  M.drift = []; for (const rm of d.rooms){ if (F.rooms[rm.id] == null) continue; const n = Math.min(9, Math.round(rm.w*rm.h/9)); for (let k = 0; k < n; k++) M.drift.push({x: rm.x + .8 + h01(k, rm.id, M.seed)*(rm.w - 1.6), y: rm.y + .8 + h01(rm.id, k, M.seed + 5)*(rm.h - 1.6), k: Math.floor(h01(k*3, rm.id, M.seed + 9)*6), p: h01(k, k + rm.id, 3)*6.28, w: .6 + h01(rm.id, k, 4)*.9}); }
  return M; }
/* the floor's height at a point, smooth between the cells (a wall takes its floor's) */
function zAt(M, x, y){ const at = (c, r) => { const v = c < 0 || r < 0 || c >= M.W || r >= M.H ? -1 : M.Z[r*M.W + c]; return v; }, i = Math.floor(x - .5), j = Math.floor(y - .5), u = x - .5 - i, v = y - .5 - j; let s = 0, w = 0;
  for (const [a, b, k] of [[i, j, (1 - u)*(1 - v)], [i + 1, j, u*(1 - v)], [i, j + 1, (1 - u)*v], [i + 1, j + 1, u*v]]){ const z = at(a, b); if (z >= 0){ s += z*(k + 1e-4); w += k + 1e-4; } } return w ? s/w : -1; }

/* this frame's water, or null: its level and what the pieces and the people ask of it */
export function filmFrame(run, now){
  const F = run.flm; if (!F || F.k !== 'water' || F.floor !== run.floorIdx || !run.d) return null; const M = tableOf(run), L = waterLevel(run);
  const depth = (x, y) => { if (L <= 0) return 0; const z = zAt(M, x, y); return z < 0 ? 0 : Math.max(0, Math.min(1.05, L - z)); };
  M.top = Math.max(M.top || 0, L);
  return {M, L, run, now, on: L > 0, seep: F.t0 == null ? Math.max(0, 1 - (F.at - run.t)/70) : 1, depth, px: (x, y) => depth(x, y)*WET.px, hue: M.hue}; }

/* ---- the shore: marching squares on a fine lattice of the floor's heights, kept a cell until the level has moved a step */
const FULL = {full: 1};
function lattice(M, c, r){ const k = r*M.W + c; let f = M.lat.get(k); if (f) return f; const n = WET.sub; f = new Float32Array((n + 1)*(n + 1));
  for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++){ const X = c + a/n, Y = r + b/n; f[b*(n + 1) + a] = zAt(M, X, Y) + WET.amp*(1.5*vn(X, Y, 1.5, M.seed) + .8*vn(X, Y, .5, M.seed + 1)); }
  M.lat.set(k, f); return f; }
function shapeAt(M, c, r, lv, b){ const key = (r*M.W + c)*4 + b; if (M.shape.has(key)) return M.shape.get(key); const f = lattice(M, c, r), n = WET.sub; let lo = 1e9, hi = -1e9; for (const z of f){ if (z < lo) lo = z; if (z > hi) hi = z; }
  let out; if (hi < lv) out = FULL; else if (lo >= lv) out = null; else { const P = (u, v) => [(u - v)*16, (u + v)*8], polys = [], lines = [], cut = (a, va, q, vq) => { const t = va/(va - vq); return [a[0] + (q[0] - a[0])*t, a[1] + (q[1] - a[1])*t]; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){ const Q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => P(u/n, v/n)), V = [f[j*(n + 1) + i], f[j*(n + 1) + i + 1], f[(j + 1)*(n + 1) + i + 1], f[(j + 1)*(n + 1) + i]].map(z => lv - z);
      if (V.every(v => v > 0)){ polys.push(Q.flat()); continue; } if (!V.some(v => v > 0)) continue; const o = [], X = []; for (let k = 0; k < 4; k++){ const k1 = (k + 1) & 3; if (V[k] > 0) o.push(...Q[k]); if (V[k] > 0 !== V[k1] > 0){ const p = cut(Q[k], V[k], Q[k1], V[k1]); o.push(...p); X.push(...p); } }
      polys.push(o); if (X.length === 4) lines.push(X); }
    out = {polys, lines}; }
  M.shape.set(key, out); return out; }
const trace = (g, x, y, P) => { g.moveTo(x + P[0], y + P[1]); for (let i = 2; i < P.length; i += 2) g.lineTo(x + P[i], y + P[i + 1]); g.closePath(); }, poly = (g, x, y, P) => { g.beginPath(); trace(g, x, y, P); g.fill(); };

/* the water itself, under everyone (after the ground): its bands, its edge, what moves on it */
export function drawFilmGround(g, W0, cells, isFloor){
  const {M, L, now, run} = W0; if (!W0.on) return; const st = Math.round(L*WET.step); if (M.key !== st){ M.key = st; M.shape.clear(); } const lv = st/WET.step, [body, light] = W0.hue, EV = run.d.elev, rise = run.flm.ph === 'rise' || run.flm.ph === 'out';
  const wet = []; for (const q of cells) if (isFloor(q[0], q[1]) && M.Z[q[1]*M.W + q[0]] >= 0) wet.push(EV && EV[q[1]*M.W + q[0]] ? [q[0], q[1], q[2], q[3] - EL] : q);
  WET.bands.forEach(([at, a], b) => { if (lv - at <= 0) return; g.fillStyle = ink(body, a); const rows = new Map(), one = !g.specks, lay = one ? trace : poly; if (one) g.beginPath();
    for (const [c, r, x, y] of wet){ const s = shapeAt(M, c, r, lv - at, b); if (!s) continue; if (s === FULL){ let R = rows.get(r); if (!R) rows.set(r, R = []); R.push([c, x, y]); continue; } for (const P of s.polys) lay(g, x, y, P); }
    for (const R of rows.values()){ R.sort((p, q) => p[0] - q[0]); for (let i = 0; i < R.length;){ let j = i; while (j + 1 < R.length && R[j + 1][0] === R[j][0] + 1 && R[j + 1][2] === R[j][2] + 8) j++; const [, x, y] = R[i], k = j - i + 1; lay(g, x, y, [0, 0, 16*k, 8*k, 16*k - 16, 8*k + 8, -16, 8]); i = j + 1; } } if (one) g.fill(); });      /* (whole cells beside one another laid as one piece) */
  // its edge: the soaked stone past it, then the light along it
  const lap = .42 + .14*Math.sin(now*1.3); for (const [w, col] of [[4, 'rgba(12,18,24,.26)'], [1, ink(light, lap)]]){ g.strokeStyle = col; g.lineWidth = w; g.beginPath(); let any = false; for (const [c, r, x, y] of wet){ const s = M.shape.get((r*M.W + c)*4); if (!s || s === FULL) continue; for (const l of s.lines){ g.moveTo(x + l[0], y + l[1]); g.lineTo(x + l[2], y + l[3]); any = true; } } if (any) g.stroke(); }
  // light sliding over it, the way it runs: quick where it is thin and coming, slow where it lies deep
  for (const [c, r, x, y] of wet){ const z = M.Z[r*M.W + c], dp = lv - z; if (dp <= .02) continue; const gx = zAt(M, c + 1.5, r + .5) - zAt(M, c - .5, r + .5), gy = zAt(M, c + .5, r + 1.5) - zAt(M, c + .5, r - .5), sl = Math.hypot(gx, gy), h = dp*WET.px, v = rise ? .35 + sl*9 : .22, ph = h01(c, r, M.seed); let ux = 1, uy = .5; if (sl > .004){ ux = (gx - gy)/sl; uy = (gx + gy)/sl*.5; }
    for (let i = 0; i < 2; i++){ const t = (now*v + ph + i*.5) % 1, k = 1 - Math.abs(t - .5)*2, X = x + ux*(t - .5)*18 + (i ? 5 : -4), Y = y + 8 + uy*(t - .5)*18 - h + (i ? 3 : -2) + Math.round(Math.sin(now*1.4 + c*1.7 + i)); dot(ink(light, (dp < .3 && sl > .01 ? .5 : .3)*k), Math.round(X), Math.round(Y), dp < .3 ? 4 : 3, 1); }
    if (sl > .02 && dp < .5 && rise && ph < .7){ const t = (now*1.7 + ph*3) % 1, col = ink('236,244,246', .5*(1 - t)); dot(col, Math.round(x + ux*t*12 + ph*8 - 4), Math.round(y + 6 + uy*t*12 + ph*5 - h), 2, 1); dot(col, Math.round(x + ux*t*9 - ph*9), Math.round(y + 9 + uy*t*9 - h), 1, 1); } }      /* (foam where it pours from one level to the next) */
  dots(g); }

/* over the dark, once the light is laid: each lamp still burning by the water broken up in it, and the glints round it */
export function drawFilmGlow(g, W0, S, lamps, hid){ if (!W0.on) return; const {now} = W0; g.save(); g.globalCompositeOperation = 'lighter';
  for (const [X, Y, x, y, k, id] of lamps){ const dp = W0.depth(X, Y); if (dp < .1) continue; const a = Math.min(1, dp*3)*k; for (let i = 0; i < 9; i++){ const w = Math.sin(now*(2.1 + (i % 3)*.5) + i*1.9 + id), Yi = y + 2 + i*3 - W0.px(X, Y); if (hid(X + Y + .3, x, Yi)) continue; const n = 7 - i*.55 + w*1.6; dot(ink(EMBER[i], a*(.44 - i*.04)*(.75 + .25*w)), Math.round(x - n/2 + Math.sin(now*1.3 + i*1.3 + id)*(1 + i*.35)), Math.round(Yi), Math.max(1, Math.round(n)), 1); }
    for (let i = 0; i < 7; i++){ const t = (now*.45 + h01(i, id, 1)) % 1, q = Math.floor(now*.45 + h01(i, id, 1)), U = X + (h01(i, q, id) - .5)*4.4, V = Y + (h01(q, i, id + 3) - .5)*4.4, dq = W0.depth(U, V); if (dq < .1 || !walkish(W0.run.d.tiles[Math.floor(V)*W0.M.W + Math.floor(U)])) continue; const [sx, sy] = S(U, V); dot(ink('255,216,160', .42*Math.sin(t*3.14)), Math.round(sx), Math.round(sy - dq*WET.px), 2 + (i & 1)*2, 1); } }
  dots(g); g.restore(); }

/* the water up the walls, the wet line above it, the breaks it comes in by and what it carries: each in the depth order */
export function filmPieces(W0, cells, isFloor, S, add, g, explored){
  const {M, L, now, run} = W0, [body, light, silt] = W0.hue, d = run.d;
  const face = (c, r, x, y, side) => { const s = side === 'r' ? 1 : -1, h0 = W0.px(c + .01, r + .01), h1 = side === 'r' ? W0.px(c + .99, r + .01) : W0.px(c + .01, r + .99), t0 = Math.max(h0, (Math.min(1.05, M.top - zAt(M, c, r)))*WET.px), t1 = Math.max(h1, t0 + h1 - h0);
    if (t0 <= .4 && t1 <= .4) return; add(c + r + .006, () => { const j0 = h01(c, r, 5)*2, j1 = h01(c + (s > 0 ? 1 : 0), r + (s > 0 ? 0 : 1), 5)*2;
      g.fillStyle = 'rgba(10,16,20,.34)'; poly(g, x, y, [0, 0, 16*s, 8, 16*s, 8 - t1 - WET.stain - j1, 0, -t0 - WET.stain - j0]);
      if (h0 > .4 || h1 > .4){ g.fillStyle = ink(body, .62); poly(g, x, y, [0, 0, 16*s, 8, 16*s, 8 - h1, 0, -h0]); const w = Math.sin(now*1.5 + c + r); for (let i = 0; i < 16; i += 4){ const k = i/16; dot(ink(light, .42), Math.round(x + (s > 0 ? i : -i - 4)), Math.round(y + k*8 - (h0 + (h1 - h0)*k) + ((i >> 2) % 2 ? w*.6 : 0)), 4, 1); } dots(g); }
      else { g.fillStyle = ink(silt, .4); poly(g, x, y, [0, -t0, 16*s, 8 - t1, 16*s, 7 - t1, 0, -t0 - 1]); } }); };
  if (M.top > 0) for (const [c, r, x, y] of cells){ const i = r*M.W + c; if (!isFloor(c, r) || !(M.Z[i] >= 0) || M.top <= M.Z[i]) continue; if (r > 0 && !walkish(d.tiles[i - M.W])) face(c, r, x, y, 'r'); if (c > 0 && !walkish(d.tiles[i - 1])) face(c, r, x, y, 'c'); }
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
  // what it has picked up off the floor: splinters, a lid, straw, a bottle, a page, a boot
  if (L > .1) for (const q of M.drift){ const a = now*.12*q.w + q.p, X = q.x + Math.cos(a)*.5, Y = q.y + Math.sin(a*1.3)*.4; const dp = W0.depth(X, Y); if (dp < .16) continue; const ci = Math.floor(Y)*M.W + Math.floor(X); if (!walkish(d.tiles[ci]) || !explored(Math.floor(X), Math.floor(Y))) continue; const [x0, y0] = S(X, Y), x = Math.round(x0), y = Math.round(y0 - dp*WET.px + Math.sin(now*1.6 + q.p)*.8); add(X + Y - .02, () => flotsam(g, q.k, x, y, Math.sin(a*2) > 0, light)); }
}
const FLOT = [[['#3a2a1c', -5, 0, 11, 2], ['#7a5a38', -5, -1, 11, 1], ['#96744a', -3, -1, 4, 1]], [['#2e2218', -4, 0, 8, 2], ['#6b4d30', -3, -2, 6, 2], ['#8a6a42', -2, -2, 3, 1], ['#4a5058', -4, -1, 8, 1]], [['#8a7440', -3, 0, 4, 1], ['#b49a58', 0, -1, 4, 1], ['#a08848', -1, 1, 3, 1]], [['#2c4a3a', -2, -1, 4, 2], ['#7fb090', -1, -1, 1, 1], ['#3c2c1c', 2, -1, 1, 1]], [['#b8ae92', -3, -1, 6, 2], ['#e2dac0', -2, -1, 4, 1], ['#6e6650', -1, 0, 2, 1]], [['#241a14', -3, 0, 6, 1], ['#4e3826', -3, -2, 3, 2], ['#6a4e34', -3, -2, 2, 1]]];
const FLOTS = new Map();
function flotsam(g, k, x, y, flip, light){ const q = k*2 + (flip ? 1 : 0); let c = FLOTS.get(light); if (!c) FLOTS.set(light, c = []); if (!c[q]){ const o = c[q] = document.createElement('canvas'), p = o.getContext('2d'); o.width = 16; o.height = 5; for (const [col, dx, dy, w, h] of FLOT[k]){ p.fillStyle = col; p.fillRect(8 + (flip ? -dx - w : dx), 2 + dy, w, h); } p.fillStyle = ink(light, .4); p.fillRect(2, 4, 4, 1); p.fillRect(11, 4, 3, 1); } g.drawImage(c[q], x - 8, y - 2); }      /* (twelve pictures of sixteen pixels by five, each drawn once) */

/* a picture drawn in two parts at the waterline (cy, on the screen): whole above it, faint and swaying under it */
export function sunk(g, cy, sway, dy, fn){
  const own = g.drawImage, lay = (...a) => own.apply(g, a); cy = Math.round(cy);
  g.drawImage = function(im, a, b, c, d, e, f, w, h){ const n = arguments.length, iw = im.width, ih = im.height; let sx = 0, sy = 0, sw = iw, sh = ih, x, y, W, H; if (n <= 3){ x = a; y = b; W = iw; H = ih; } else if (n <= 5){ x = a; y = b; W = c; H = d; } else { sx = a; sy = b; sw = c; sh = d; x = e; y = f; W = w; H = h; }
    y += dy; if (y + H <= cy || !(H > 0) || !(W > 0)){ lay(im, sx, sy, sw, sh, x, y, W, H); return; } const up = Math.max(0, cy - y), k = up/H*sh, A = g.globalAlpha; if (up > 0) lay(im, sx, sy, sw, k, x, y, W, up); g.globalAlpha = A*WET.under; lay(im, sx, sy + k, sw, sh - k, x + sway, y + up, W, H - up); g.globalAlpha = A; };
  try { fn(); } finally { delete g.drawImage; if (g.drawImage !== own) g.drawImage = own; } }
/* the ring of broken light round whatever stands in it */
function collar(g, x, y, w, now, ph, light, stir){ for (let i = 0; i < 5; i++){ const a = -.5 + (i + .5)/5*4.14, t = .55 + .45*Math.sin(now*(stir ? 7 : 2.2) + i*1.7 + ph), X = Math.cos(a)*w, Y = Math.sin(a)*w*.42; dot(ink(light, .62*Math.round(t*3)/3), Math.round(x + X - 1.5), Math.round(y + Y), 3, 1); }
  if (stir){ const t = (now*1.6 + ph) % 1; const col = ink('236,244,246', .6*(1 - t)); dot(col, Math.round(x - w - t*6), Math.round(y + 1), 2, 1); dot(col, Math.round(x + w + t*6 - 1), Math.round(y + 2), 2, 1); } dots(g); }
/* a person or a beast in it: X, Y where they stand (tiles), x, y the same on the screen, wide their width against a person's */
export function inWater(W0, g, X, Y, x, y, wide, lying, moving, fn){
  const h = W0 ? W0.px(X, Y) : 0; if (h < 1.2){ fn(); return; } const now = W0.now, ph = (X*7 + Y*13) % 6.28;
  if (lying){ const up = Math.max(0, h - 4); g.save(); g.translate(0, Math.round(-up + Math.sin(now*1.5 + ph)*.8)); fn(); g.restore(); collar(g, x, y - h + 1, 12*wide, now, ph, W0.hue[1], false); return; }
  sunk(g, y - h, Math.round(Math.sin(now*2.1 + ph)*.7), 0, fn); collar(g, x, y - h, 6.5*wide, now, ph, W0.hue[1], moving); }
/* a piece of furniture in it: what is light rides on it, the rest stands and is covered */
export function pieceIn(W0, p, S, add, g){
  if (!W0 || !W0.on || p.type.startsWith('pz_') && p.type !== 'pz_stash') return add; const h = W0.px(p.x, p.y); if (h < 1.2) return add; const rides = LIGHT_THINGS[p.type], [, y] = S(p.x, p.y), now = W0.now, ph = (p.x*5 + p.y*11) % 6.28, base = y + (p.type.startsWith('f_') ? 3 : 7), up = rides != null && h > rides ? h - rides : 0;
  return (k, fn, box, m) => add(k, () => { const bob = up ? Math.round(Math.sin(now*1.2 + ph)*Math.min(1.4, up*.3)) : 0; sunk(g, base - h, up ? 0 : Math.round(Math.sin(now*1.8 + ph)*.6), Math.round(-up) + bob, fn); collar(g, S(p.x, p.y)[0], base - h + 1, 9, now, ph, W0.hue[1], false); }, box, m); }

/* the same for a thing built of solids (a pillar, a gate, a fallen beam): cut at the water where each part of it stands, one that lies lower than the water all under it */
export function solidIn(W0, b, B, Y, S, add, g){
  if (!W0 || !W0.on) return add; const w = B.w || 1, d = B.h || 1, mx = b.x + w/2, my = b.y + d/2, h = W0.px(mx, my); if (h < 1.2) return add; const [x, y] = S(mx, my), now = W0.now, ph = (b.x*5 + b.y*11) % 6.28, low = y - Y - 4*(w + d) <= h, one = w + d <= 3;
  return (k, fn, box, m) => add(k, () => { const c = one ? y + 3 : S(k/2, k/2)[1]; sunk(g, low ? Y - 1 : c - h, Math.round(Math.sin(now*1.8 + ph)*.6), 0, fn); if (one && !low) collar(g, x, c - h + 1, 4*(w + d) + 1, now, ph, W0.hue[1], false); }, box, m); }

/* smoke off a lamp the water has just put out */
export function drownedLights(W0, S, add, wisp){ const run = W0.run; for (const q of run.flm.doused || []){ const a = run.t - q.t; if (a < 0 || a > 7) continue; const [x, y] = S(q.x, q.y); add(q.x + q.y + .3, () => wisp(x, y - q.z, h01(Math.floor(q.x), Math.floor(q.y), 3), a*1.1)); } }

/* a place where it happened before (sim/films.js filmMark): the line it reached along the walls, puddles while they last */
export function drawFilmMark(g, run, cells, isFloor){ const k = run.filmMark; if (!k || k.k !== 'water' || run.flm && run.flm.t0 != null) return; const q = (run.d.W*31 + run.floorIdx) & 1023, hi = Math.min(1, k.top || .6)*WET.px*.8;
  for (const [c, r, x, y] of cells){ if (!isFloor(c, r)) continue; const n = vn(c + .5, r + .5, 3.5, q) + .5; if (n > .42) continue;
    if (k.pools > 0 && n < .3*k.pools && h01(c, r, q) < .7){ g.fillStyle = 'rgba(24,34,44,.42)'; g.beginPath(); g.ellipse(x + (h01(c, r, 1) - .5)*8, y + 8, 6 + h01(c, r, 2)*6, 2.5 + h01(c, r, 3)*2.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(170,196,214,.34)'; g.fillRect(Math.round(x - 3), y + 7, 4, 1); }
    if (k.silt > 0){ g.fillStyle = ink('66,56,42', .5*k.silt); for (let i = 0; i < 5; i++) g.fillRect(Math.round(x + (h01(c, r, i + 10) - .5)*20), Math.round(y + 8 + (h01(r, c, i + 20) - .5)*8), 2 + (i & 1), 1); } }
  return hi; }
export function markPieces(run, cells, isFloor, add, g){ const k = run.filmMark; if (!k || k.k !== 'water' || !(k.silt > 0) || run.flm && run.flm.t0 != null) return; const d = run.d, q = (d.W*31 + run.floorIdx) & 1023, hi = Math.min(1, k.top || .6)*WET.px*.8;
  for (const [c, r, x, y] of cells){ if (!isFloor(c, r)) continue; const i = r*d.W + c; for (const [s, w] of [[1, r > 0 && !walkish(d.tiles[i - d.W])], [-1, c > 0 && !walkish(d.tiles[i - 1])]]) if (w) add(c + r + .006, () => { g.fillStyle = ink('58,50,38', .42*k.silt); for (let a = 0; a < 16; a += 2){ const u = a/16, h = hi*(.55 + .5*vn(c + (s > 0 ? u : 0), r + (s > 0 ? 0 : u), 2.2, q)) + 1; g.fillRect(Math.round(x + (s > 0 ? a : -a - 2)), Math.round(y + u*8 - h), 2, Math.max(1, Math.round(h*.35))); } }); } }
