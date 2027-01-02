/* A river over its banks in a town (the user's pick 22, sim/flood.js). Brown, silty water comes up out of the river and
   into the low streets with an uneven shore, stands round the houses' walls and people's legs, and goes down again
   leaving mud: a film over the ground with pools in it and a level line on the walls. How far it reaches is the sim's
   (floodAt) or, for the small floods of sim/events.js, the happening's own level.
   The water's body is painted into small pictures (TILE px a side) a few a frame and kept until the level has moved a
   step; each frame lays them down and moves the light and the drift over them. Nothing at all is done on a dry day.
   View only. */
import { floodAt } from '../sim/flood.js';
import { T } from '../sim/dungeon.js'; import { WALK } from '../sim/path.js';

export const FLOODTOWN = {reach: 17, cap: 46, deep: 9, step: .012, tile: 128, budget: 3, near: 1.6};
const PAST = 22;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hsh = (a, b, c) => { let h = (a*374761393 + b*668265263 + c*2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
function noise(x, y, sc, k){ const X = x/sc, Y = y/sc, i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy);
  const a = hsh(i, j, k), b = hsh(i + 1, j, k), c = hsh(i, j + 1, k), d = hsh(i + 1, j + 1, k); return (a + (b - a)*u + (c + (d - c)*u - a - (b - a)*u)*v)*2 - 1; }

/* ---------------------------------------------------------------- how the town's ground lies above the river */
/* each cell's height over the river (in cells from the bank, with the ground's own rise and fall): worked out once a town */
function lie(c){ const d = c.L.d; if (c._lie && c._lie.d === d) return c._lie; const W = d.W, H = d.H, N = W*H, D = new Float32Array(N).fill(1e6), q = []; let sx = 0, sy = 0;
  const big = bodies(d); for (let i = 0; i < N; i++) if (big[i]){ D[i] = 0; q.push(i); sx += i % W; sy += (i/W) | 0; }
  for (let k = 0; k < q.length; k++){ const i = q[k], x = i % W, y = (i/W) | 0; if (D[i] > FLOODTOWN.cap) continue;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++){ if (!a && !b) continue; const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y*W + X, n = D[i] + (a && b ? 1.41 : 1); if (n < D[j] - .01){ D[j] = n; q.push(j); } } }
  // a bridge stands over it
  const deck = new Uint8Array(N); for (const b of c.L.bridges || []) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (x >= 0 && y >= 0 && x < W && y < H) deck[y*W + x] = 1;
  for (let i = 0; i < N; i++) if (big[i]) D[i] = -2;      /* the river's bed lies under its banks */
  return c._lie = {d, W, H, D, deck, any: q.length > 0, kept: new Map(), shade: null}; }
/* the river's own cells: the bodies of water big enough to be one (never a fountain or a duck pond) */
function bodies(d){ const N = d.W*d.H, out = new Uint8Array(N), seen = new Uint8Array(N), W = d.W;
  for (let i = 0; i < N; i++){ if (seen[i] || d.tiles[i] !== T.WATER) continue; const q = [i]; seen[i] = 1;
    for (let k = 0; k < q.length; k++){ const j = q[k], x = j % W; for (const n of [x ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W]) if (n >= 0 && n < N && !seen[n] && d.tiles[n] === T.WATER){ seen[n] = 1; q.push(n); } }
    if (q.length > 120) for (const j of q) out[j] = 1; }
  return out; }
/* the height at a point: smooth between cells */
function high(M, x, y){ const X = x - .5, Y = y - .5, i = clamp(Math.floor(X), 0, M.W - 2), j = clamp(Math.floor(Y), 0, M.H - 2), u = clamp(X - i, 0, 1), v = clamp(Y - j, 0, 1), k = j*M.W + i, D = M.D, a = D[k], b = D[k + 1], c = D[k + M.W], d = D[k + M.W + 1];
  const m = a > 1e5 || b > 1e5 || c > 1e5 || d > 1e5 ? D[(v > .5 ? j + 1 : j)*M.W + (u > .5 ? i + 1 : i)] : a + (b - a)*u + (c + (d - c)*u - a - (b - a)*u)*v;
  return m > 1e5 ? 1e6 : m + 3.4*noise(x, y, 7.5, 3)*clamp(m/5, 0, 1) + .8*noise(x, y, 1.9, 5)*clamp(m/2, 0, 1) + .28*noise(x, y, .6, 9); }
/* how deep the water stands at a point, in px up a wall or a leg (under 0 dry) */
const onDeck = (M, x, y) => x >= 0 && y >= 0 && x < M.W && y < M.H && M.deck[Math.floor(y)*M.W + Math.floor(x)] === 1;
const deepAt = (M, R, x, y) => onDeck(M, x, y) ? -9 : (R - high(M, x, y))*.62;

/* ---------------------------------------------------------------- the water now */
/* {R the reach in cells, top the furthest it came, mud 0 to 1, stage} for this town, or null on a dry day */
export function floodNow(c, g){ const A = c.floodEv || 0, clock = (g && g.clock) || 0; let F = g && g.realm ? floodAt(g, c.place, clock) : null; if (F && F.stage === 'coming') F = null;
  if (!F && !A) return null; const k = FLOODTOWN.reach; const lvl = Math.max(F ? F.lvl : 0, A), top = Math.max(F ? F.top : 0, A, c.floodTop || 0);
  /* (the river itself runs brown before it ever leaves its bed, coming on over the first hours, and for days after, clearing as slowly) */
  const brown = !F || lvl > .01 ? 1 : Math.round(8*Math.min(1, F.stage === 'rising' ? F.t/.09 : Math.max(0, F.mud - .15)/.3))/8;
  return {R: brown > 0 ? Math.max(.45, -.6 + lvl*k) : -2, brown, top: -.6 + top*k, mud: F ? F.mud : 0, lvl, stage: F ? F.stage : 'high', t: F ? F.t : 0}; }
/* is (x, y) in the water, and how deep in px */
/* how the town's own people path: as ever (WALK), and round the water while it is in the streets */
export function wayDry(c){ const F = c._flood; if (!F || F.R < 0) return WALK; return c._dryWay || (c._dryWay = {ground: true, cost: (x, y) => { const k = wadeAt(c, x, y); return k > .04 ? 5 + k*12 : 0; }}); }
export function wadeAt(c, x, y){ const F = c._flood; if (!F || F.R < 0) return 0; return Math.max(0, Math.min(FLOODTOWN.deep, deepAt(lie(c), F.R, x, y))); }

/* ---------------------------------------------------------------- the painting */
/* the water from shallow to deep, the silt in it in four tones, the mud it leaves */
const WATER = [[170, 155, 124], [152, 139, 112], [134, 123, 101], [117, 109, 91], [101, 96, 82]], SHEEN = [[146, 150, 143], [170, 181, 181], [203, 213, 212]], MUD = [[98, 78, 54], [86, 68, 47], [74, 58, 41]];
function paintTile(M, key, tx, ty, R, top, mud, run, brown){ const S = FLOODTOWN.tile, cv = document.createElement('canvas') /* (drawlint: kept by its tile in M.kept, a few at most painted a frame) */; cv.width = S; cv.height = S; const G = cv.getContext('2d'), I = G.createImageData(S, S), P = I.data; let any = false;
  const Q = 4, n = S/Q + 1, h = new Float32Array(n*n), s1 = new Float32Array(n*n);      // the slow fields read on a coarse lattice, the fine grain pixel by pixel
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++){ const px = tx*S + a*Q, py = ty*S + b*Q, u = px/32 + py/16, v = py/16 - px/32, k = b*n + a; const U = clamp(u, .5, M.W - .5), V = clamp(v, .5, M.H - .5), off = Math.hypot(u - U, v - V); h[k] = high(M, U, V) + (off > .8 ? off*.55 + 2.2*noise(u, v, 5, 3)*Math.min(1, off/5) + .6*noise(u, v, 1.7, 5) : 0);      // (and on past the picture's edge, over the country there)
   
    s1[k] = run === 'y' ? noise(u*3.2, v*.55, 1.6, 21) + .5*noise(u*5, v, 1.2, 22) : noise(u*.55, v*3.2, 1.6, 21) + .5*noise(u, v*5, 1.2, 22); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){ const a = (x/Q) | 0, b = (y/Q) | 0, fx = (x - a*Q)/Q, fy = (y - b*Q)/Q, k = b*n + a; const h0 = h[k], h1 = h[k + 1], h2 = h[k + n], h3 = h[k + n + 1]; if (h0 > 1e5 || h1 > 1e5 || h2 > 1e5 || h3 > 1e5){ if (h[(fy > .5 ? k + n : k) + (fx > .5 ? 1 : 0)] > 1e5) continue; }
    const mix = (p, q, r, s) => p + (q - p)*fx + (r + (s - r)*fx - p - (q - p)*fx)*fy, hh = h0 > 1e5 || h1 > 1e5 || h2 > 1e5 || h3 > 1e5 ? Math.min(h0, h1, h2, h3) : mix(h0, h1, h2, h3), X = tx*S + x, Y = ty*S + y, g = hsh(X, Y, 1), u = X/32 + Y/16, v = Y/16 - X/32; if (u < -PAST || v < -PAST || u >= M.W + PAST || v >= M.H + PAST || onDeck(M, u, v)) continue;
    const e = R - hh, o = (y*S + x)*4, st = mix(s1[k], s1[k + 1], s1[k + n], s1[k + n + 1]); let C = null, A = 0;
    if (e > 0){ /* level ripples, lying straight across the picture as still water's do, over the stream's own long streaks; the sky's pale light in broad patches */
      const w1 = noise(X, Y*4.6, 15, 51), w2 = noise(X + 400, Y*3.4, 34, 53), sky = noise(X, Y*2.1, 78, 55) + .3*w2; const t = Math.min(2.7, .5 + e*.4) + st*.55 - w1*1.1 - sky*.5 + (((X + Y) & 1) ? .1 : -.1); C = WATER[clamp(Math.floor(t), 0, 4)]; A = e < .2 ? 176 : e < .55 ? 218 : 240;
      const q = sky + w1*.8 + Math.min(0, e*.25 - .5); if (e > .5 && q > .3) C = SHEEN[q > .98 ? 2 : q > .6 ? 1 : 0]; if (e < .13){ C = [214, 204, 176]; A = st + g > .1 ? 205 : 120; } else if (e < .3){ C = WATER[4]; A = 150; } A *= brown; }
    else if (R > 0 && e > -.34 && !mud){ C = [34, 26, 20]; A = Math.round(74*(1 + e/.34)) + 12; }
    else if (mud > .02 && top - hh > 0){ const w = top - hh, p = noise(u, v, 3.1, 31) + .45*noise(u, v, .9, 33) + (g - .5)*.25, k2 = mud*1.5 - .55; if (p < k2 + Math.min(.5, w*.08) && w > .15 + g*.5){ C = MUD[p < k2 - .7 ? 2 : p < k2 - .25 ? 1 : 0]; A = Math.round(206*Math.min(1, .45 + mud)); if (p < k2 - 1.02 && mud > .55){ const w = noise(X, Y*3.6, 26, 57); C = p > k2 - 1.07 ? [58, 47, 36] : w > .34 ? [168, 170, 160] : w > .1 ? [134, 130, 116] : [104, 95, 78]; A = 226; } } }
    if (C){ any = true; P[o] = C[0]; P[o + 1] = C[1]; P[o + 2] = C[2]; P[o + 3] = A; } }
  if (!any) return {key, cv: null}; G.putImageData(I, 0, 0); return {key, cv}; }

/* ---------------------------------------------------------------- laid down each frame (view/citymap.js view) */
const PLANK = ['#6a5238', '#7c6244', '#4e3c2a'];
/* what drifts on the water: a plank, a barrel, a branch, a hurdle, a chair on its side */
function drift(g, k, x, y, t){ const b = Math.round(Math.sin(t*1.7 + k)*1); x = Math.round(x); y = Math.round(y) + b; const r = (c, a, e, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + e, w, h); };
  r('rgba(40,30,20,.35)', -7, 1, 14, 2); if (k % 5 === 0){ for (let i = 0; i < 6; i++) r(PLANK[i & 1], -6 + i*2, -2 + i, 3, 2); r('#8c7250', -6, -3, 3, 1); }
  else if (k % 5 === 1){ r('#5a4230', -5, -5, 10, 6); r('#7c6040', -4, -6, 8, 2); r('#3a3a40', -3, -6, 1, 7); r('#3a3a40', 2, -6, 1, 7); r('#927452', -4, -6, 6, 1); }
  else if (k % 5 === 2){ r('#4a3826', -8, -1, 15, 2); r('#5e4a32', -8, -2, 9, 1); r('#4a3826', 2, -5, 1, 4); r('#4a3826', -3, -4, 1, 3); r('#5a6a38', 1, -7, 4, 2); r('#5a6a38', -5, -5, 3, 2); }
  else if (k % 5 === 3){ for (let i = 0; i < 4; i++) r('#8a7248', -7 + i*4, -2 + i, 4, 1); for (let i = 0; i < 3; i++) r('#6e5838', -6 + i*5, -4 + i, 1, 5); }
  else { r('#6a4c32', -4, -6, 2, 6); r('#6a4c32', -4, -3, 8, 2); r('#82603e', -4, -6, 8, 1); r('#5a3e28', 3, -2, 1, 3); } }

/* the water stands in front of a wall's foot, a thing's or a person's: the front edges of a footprint (x, y, w, h) */
function feet(c, M, F, x, y, w, h, out){ const at = (px, py) => shut(px, py) ? 0 : Math.round(clamp(deepAt(M, F, px, py), 0, FLOODTOWN.deep)); let any = false;
  /* (what stands close before the wall hides its foot there: no water drawn over it) */ const A = M.stood || (M.stood = (c.L.objs || []).map(o => [o.x + (o.w || 1)/2, o.y + (o.h || 1)/2, ((o.w || 1) + (o.h || 1))/2, TREE.test(o.type || '') ? 9 : 5]).concat((c.L.d.props || []).filter(o => STANDS.test(o.type || '')).map(o => [o.x, o.y, .8, 4]))), near = A.filter(o => o[0] > x - 1 && o[1] > y - 1 && o[0] < x + w + 6 && o[1] < y + h + 6 && o[0] + o[1] < x + y + w + h), shut = (px, py) => near.some(o => { const q = o[0] + o[1] - px - py; return q > 0 && q < o[3] && Math.abs(o[0] - o[1] - px + py) < o[2] + .5; });
  for (const ax of [0, 1]){ const n = ax ? h : w; let i = 0; while (i < n){ const p = at(ax ? x + w + .25 : x + i + .5, ax ? y + i + .5 : y + h + .25); let j = i + 1; while (j < n && at(ax ? x + w + .25 : x + j + .5, ax ? y + j + .5 : y + h + .25) === p) j++;
      if (p > 0){ out.push([ax, i, j, p]); any = true; } i = j; } }
  return any; }
/* one wall's band: water (or the mud it left) up the foot of a wall */
function band(g, sx, sy, B, w, h, fill, line){ for (const [ax, i, j, p] of B){ const X = sx + (ax ? (w - i)*16 : (i - h)*16), Y = sy + (ax ? (w + i)*8 : (i + h)*8), X2 = sx + (ax ? (w - j)*16 : (j - h)*16), Y2 = sy + (ax ? (w + j)*8 : (j + h)*8), d = p;
    g.fillStyle = fill; g.beginPath(); g.moveTo(X, Y + 1); g.lineTo(X2, Y2 + 1); g.lineTo(X2, Y2 - d); g.lineTo(X, Y - d); g.closePath(); g.fill();
    if (line){ g.fillStyle = line; const n = Math.abs(X2 - X), s = X2 > X ? 1 : -1, r = (Y2 - Y)/n; for (let k = 0; k < n; k += 4) if (((X + k*s) >> 2) % 5) g.fillRect(Math.round(X + k*s), Math.round(Y + k*r - d), 4, 1); } } }

function tide(g, sx, sy, B, w, h, k){ for (const [ax, i, j, p] of B){ const X = sx + (ax ? (w - i)*16 : (i - h)*16), Y = sy + (ax ? (w + i)*8 : (i + h)*8), X2 = sx + (ax ? (w - j)*16 : (j - h)*16), Y2 = sy + (ax ? (w + j)*8 : (j + h)*8), n = Math.abs(X2 - X), s = X2 > X ? 1 : -1, r = (Y2 - Y)/n, d = p + 5;
    for (let q = 0; q < n; q += 2){ const x = Math.round(X + q*s) - (s < 0 ? 2 : 0), y = Math.round(Y + q*r), a = hsh((sx - x + 4096) >> 1, i + ax*50, 71), up = d + Math.round(Math.sin(q*.11 + i)*1.2 + (a - .5)*1.6), low = Math.max(2, Math.round(up*(.34 + a*.2)));
      g.fillStyle = `rgba(88,66,42,${(.5*k).toFixed(2)})`; /* (drawlint: three strengths of one colour a strip, the walls in view only, a few days after a flood) */ g.fillRect(x, y - up, 2, up + 1); g.fillStyle = `rgba(66,48,30,${(.5*k).toFixed(2)})`; /* (drawlint: as above) */ g.fillRect(x, y - low, 2, low + 1); g.fillRect(x, y - up, 2, 2); if (a > .8) g.fillRect(x, y - up, 1, Math.round(up*(a - .3))); if (a < .12){ g.fillStyle = '#5c6434'; g.fillRect(x, y - up, 2, 1); g.fillRect(x, y - up + 1, 1, 2); } } } }
const RIP = [[0, 'rgba(196,194,178,.5)'], [1, 'rgba(206,206,192,.26)']];
/* a painted building's windows: where each stands on its picture (middle, top, foot, width), worked out once */
function panes(B){ if (B._panes) return B._panes; const M = new Map(), W = B.cw; for (const i of B.glass){ const x = i % W, y = (i/W) | 0, k = (x >> 3) + ':' + (y >> 4), q = M.get(k); if (q){ q[0] = Math.min(q[0], x); q[1] = Math.max(q[1], x); q[2] = Math.min(q[2], y); q[3] = Math.max(q[3], y); } else M.set(k, [x, x, y, y]); }
  return B._panes = [...M.values()].filter(q => q[3] - q[2] > 2).map(q => [(q[0] + q[1])/2, q[2], q[3], Math.max(2, q[1] - q[0] + 1)]); }
/* walls and people stand mirrored in it: each one's colours run down from its foot, broken by the ripples */
function mirror(c, M, R, g, H, now){ const row = k => (k*7 + Math.floor(now*3)) % 5 ? 1 : 0;
  for (const b of c.closed){ if (!c.inWin(b.x + b.w/2, b.y + b.h/2, 6 + Math.max(b.w, b.h)/2)) continue; const Q = M.feet && M.feet.get(`${b.x},${b.y}`); if (!Q || !Q.w.length) continue; const [sx, sy] = H.S(b.x, b.y), tone = b.stone || hsh(b.x, b.y, 5) > .5 ? '150,138,112' : '120,92,66';
    for (const [ax, i, j, p] of Q.w){ const X = sx + (ax ? (b.w - i)*16 : (i - b.h)*16), Y = sy + (ax ? (b.w + i)*8 : (i + b.h)*8), X2 = sx + (ax ? (b.w - j)*16 : (j - b.h)*16), Y2 = sy + (ax ? (b.w + j)*8 : (j + b.h)*8), L = Math.min(52, 10 + p*6); g.fillStyle = `rgba(${tone},${ax ? .46 : .34})`; /* (drawlint: one tint a wall, two or three walls a house) */
      for (let k = 1; k < L; k += 3){ if (!row(k)) continue; const d = Math.round(Math.sin(now*1.6 + k*.5)*1); g.beginPath(); g.moveTo(X + d, Y + k); g.lineTo(X2 + d, Y2 + k); g.lineTo(X2 + d, Y2 + k + 2); g.lineTo(X + d, Y + k + 2); g.closePath(); g.fill(); } } }
  // after dark every lit window hangs under its wall in the water, broken by the ripples
  const hr = (H.clock || 0) % 1800/75, dark = Math.min(1, Math.max(0, hr > 12 ? (hr - 18.5)/1.5 : (6.5 - hr)/1.2)); if (dark > .1) for (const b of c.closed){ const B = b._B; if (!B || !B.glass || !B.glass.length || b.shut || b.openK > 0 || !c.inWin(b.x + b.w/2, b.y + b.h/2, 6 + Math.max(b.w, b.h)/2)) continue; const Q = M.feet && M.feet.get(`${b.x},${b.y}`); if (!Q || !Q.w.length) continue; const [sx, sy] = H.S(b.x, b.y);
    g.fillStyle = '#ffc878'; const ga = g.globalAlpha; for (const [X, y0, y1, n] of panes(B)){ const dx = X + B.ox, mid = (b.w - b.h)*16, foot = dx < mid ? b.h*8 + (dx + b.h*16)/2 : b.w*8 + (b.w*16 - dx)/2, up = foot - (y1 + B.oy), tall = Math.min(26, (y1 - y0)*1.7 + 4); if (up < -2 || up > 46) continue;
      for (let k = 0; k < tall; k += 2){ const Y = foot + Math.max(2, up) + k, u = b.x + (Y/8 + dx/16)/2, v = b.y + (Y/8 - dx/16)/2; if (deepAt(M, R, u, v) < .7 || !row((Y + X) >> 1)) continue; g.globalAlpha = ga*Math.min(1, dark*1.25)*(1 - k/tall*.7)*(1 - up/80); g.fillRect(Math.round(sx + dx - n/2 + Math.sin(now*1.9 + Y*.4)*1.3), Math.round(sy + Y), n, 1 + (k % 4 ? 1 : 0)); } } g.globalAlpha = ga; }
  g.fillStyle = 'rgba(38,32,28,.34)'; for (const w of c.walkers.values()){ if (w.away || !c.inWin(w.x, w.y, 1) || deepAt(M, R, w.x, w.y) < .7) continue; const [sx, sy] = H.S(w.x, w.y); for (let k = 2; k < 20; k += 3) g.fillRect(Math.round(sx - 4 + (k > 13 ? 1 : 0) + Math.sin(now*2 + k)), Math.round(sy + k), k > 13 ? 6 : 8, 2); } }

/* the flood's part of a town's picture: the ground layers and the draws in depth; called once a frame */
export function floodView(c, g, SV, now0){ const F = c._flood = floodNow(c, g); if (!F){ if (c._lie && c._lie.kept.size){ c._lie.kept.clear(); c._lie.feet = null; } return; }
  const M = lie(c); if (!M.any) return; const q = FLOODTOWN.step*FLOODTOWN.reach, R = F.R < 0 ? -2 : Math.round(F.R/q)*q, mud = Math.round(F.mud*12)/12, top = Math.round(F.top/q)*q, key = `${R.toFixed(2)}|${F.brown}|${mud}|${mud ? top.toFixed(2) : ''}`, run = (c.L.river && c.L.river.run) || 'x', S = FLOODTOWN.tile;
  if (M.key !== key){ M.key = key; M.feet = new Map(); }
  (SV.groundLate = SV.groundLate || []).push((g2, now, H) => { const [ox, oy] = H.S(0, 0), W = g2.canvas.width, V = g2.canvas.height, x0 = Math.floor(-ox/S), x1 = Math.floor((W - ox)/S), y0 = Math.floor(-oy/S), y1 = Math.floor((V - oy)/S); let left = FLOODTOWN.budget; M.seen = (M.seen || 0) + 1;
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++){ const id = tx + ',' + ty; let t = M.kept.get(id); if ((!t || t.key !== key) && (left > 0 || !t)){ left--; t = paintTile(M, key, tx, ty, R, top, mud, run, F.brown); M.kept.set(id, t); } t.at = M.seen; if (t.cv) g2.drawImage(t.cv, Math.round(ox) + tx*S, Math.round(oy) + ty*S); }
    if (M.kept.size > 90) for (const [id, t] of M.kept) if (t.at < M.seen - 30) M.kept.delete(id);
    if (F.R <= 0) return;
    // light on the water going by with the stream, and a slow ring here and there
    const fl = run === 'y' ? [0, 1] : [1, 0];
    H.clock = g.clock; mirror(c, M, F.R, g2, H, now);
    for (const [kind, col] of RIP){ g2.fillStyle = col; const gx = 46, gy = 15, x0 = Math.floor(-ox/gx) - 1, x1 = Math.ceil((W - ox)/gx), y0 = Math.floor(-oy/gy) - 1, y1 = Math.ceil((V - oy)/gy);
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++){ const a = hsh(i, j, 61), ph = (now*(.16 + a*.14) + hsh(i, j, 62)) % 1; if ((ph < .5 ? 0 : 1) !== kind || ph > .86) continue; const n = Math.floor(now*(.16 + a*.14) + hsh(i, j, 62)), px = i*gx + hsh(i, j, 63 + n)*gx, py = j*gy + hsh(i, j, 90 + n)*gy, u = px/32 + py/16, v = py/16 - px/32; if (u < 1 || v < 1 || u > M.W - 1 || v > M.H - 1 || deepAt(M, F.R, u, v) < .9) continue;
        const L = 4 + ((a*13) | 0) + (kind ? 3 : 0), X = Math.round(ox + px + (fl[0] ? 1 : -1)*ph*9), Y = Math.round(oy + py + ph*4); g2.fillRect(X - (L >> 1), Y, L, 1); if (L > 8) g2.fillRect(X - (L >> 1) + 3, Y - 1, L - 7, 1); } } });
  // the water up the walls of whatever stands in it, drawn with the thing itself; afterwards the line it left
  const stain = mud > 0, lev = F.R > 0 ? F.R : -2; const FEET = M.feet, edge = (x, y, w, h, dk, z) => { if (!c.inWin(x + w/2, y + h/2, 8 + Math.max(w, h)/2)) return; const id = `${x},${y}`; let B = FEET.get(id);
    if (!B){ B = {w: [], m: []}; if (lev > 0) feet(c, M, lev, x, y, w, h, B.w); if (stain && z) feet(c, M, top, x, y, w, h, B.m); FEET.set(id, B); }
    if (B.m.length) SV.stage.push({x, y, dk, draw: (g2, sx, sy) => tide(g2, Math.round(sx), Math.round(sy), B.m, w, h, Math.min(1, .45 + mud*.6))});
    if (B.w.length) SV.stage.push({x, y, dk: dk + .002, draw: (g2, sx, sy) => band(g2, Math.round(sx), Math.round(sy), B.w, w, h, 'rgba(128,118,97,.88)', 'rgba(206,202,184,.7)')}); };
  for (const b of c.closed) edge(b.x, b.y, b.w, b.h, b.w + b.h - .96, true);
  if (lev > 0){ const fl = run === 'y' ? [0, 1] : [1, 0], Wd = c.L.d.W, Hd = c.L.d.H, L = fl[0] ? Wd : Hd;
    // what the river carries: always more of it out in the stream than in the streets
    for (let i = 0; i < Math.round(L/9); i++){ const a = hsh(i, 41, 7), b = hsh(i, 43, 8), al = (a*L + ((g.clock || 0)*.35)*(.7 + b*.5)) % L, line = driftLine(c, M, i, al, fl); if (!line) continue; const [x, y] = line; if (!c.inWin(x, y, 2) || deepAt(M, lev, x, y) < 2) continue; SV.stage.push({x, y, dk: .1, draw: (g2, sx, sy, now) => drift(g2, i, sx, sy, now)}); }
    // what stands about the streets: the water closed round its foot
    for (const o of c.L.objs || []){ if (/^skiff/.test(o.type)) continue; /* (a boat rides it) */ const ow = o.w || 1, oh = o.h || 1, ox = o.x + ow/2, oy = o.y + oh/2, t = o.type || ''; if (ow > 4 || !c.inWin(ox, oy, 2) || deepAt(M, lev, ox, oy) < .8) continue; const p = Math.round(Math.min(9, deepAt(M, lev, ox, oy))), tree = TREE.test(t), thin = /lamp|post|sign|pole|mooring/.test(t);
      if (!tree && !thin && ow + oh > 2){ const B = [[0, 0, ow, p], [1, 0, oh, p]]; SV.stage.push({x: o.x, y: o.y, dk: ow + oh - .9, draw: (g2, sx, sy) => band(g2, Math.round(sx), Math.round(sy), B, ow, oh, 'rgba(112,96,70,.94)', 'rgba(206,198,172,.6)')}); continue; }      /* (a cart, a stall, a length of wall: straight sides) */
      const rw = /willow/.test(t) ? 19 : tree ? 8 : thin ? 5 : 13; SV.stage.push({x: o.x, y: o.y, dk: ow + oh - .9, draw: (g2, sx, sy, now, H) => sink(g2, M, H, sx + (ow - oh)*8, sy + (ow + oh)*4, rw, p, tree ? 9 : thin ? 11 : 9, now, {up: tree ? 2 : thin ? 1 : .4, w: thin ? 2 : 8})}); }
    // a bush, reeds or flowers in it: their foot under, the rest standing out of it
    for (const o of wetPlants(c, M, lev)){ if (!c.inWin(o.x, o.y, 2)) continue; SV.stage.push({x: Math.floor(o.x), y: Math.floor(o.y), dk: 1.06, draw: (g2, sx, sy, now, H) => sink(g2, M, H, sx + (o.x - Math.floor(o.x) - o.y + Math.floor(o.y))*16, sy + (o.x - Math.floor(o.x) + o.y - Math.floor(o.y))*8 + 1, o.r, o.p, o.r > 9 ? 7 : 6, now, o.tall ? {up: o.tall} : {})}); }
    // legs in the water
    for (const w of c.walkers.values()){ if (w.away || w.boat || !c.inWin(w.x, w.y, 1) || c.inside(w)) continue; const e = deepAt(M, lev, w.x, w.y); if (e < .7) continue; const p = Math.round(Math.min(FLOODTOWN.deep, e)) + 1; SV.stage.push({x: w.x, y: w.y, dk: .03, draw: (g2, sx, sy, now, H) => sink(g2, M, H, sx, sy, w.cart ? 11 : 6, p, 5, now + w.x, {})}); } } }
const STANDS = /^f_(bush|fern|reeds|weeds|flowers|tallgrass|bracken|deadbush|sapling|lamp|tree|autumn|planter|kegs|barrels|sacks|hay|woodpile|log)/, TREE = /tree|oak|elm|birch|willow|pine|poplar|apple|spruce|fir|autumn/;
/* the plants that stand in it now, found again only as the water moves */
function wetPlants(c, M, lev){ if (M.plants && M.plantsAt === M.key) return M.plants; M.plantsAt = M.key; return M.plants = (c.L.d.props || []).filter(o => STANDS.test(o.type || '') && !(c.owner[Math.floor(o.y)*c.L.d.W + Math.floor(o.x)] >= 0)).map(o => ({x: o.x, y: o.y, p: Math.round(Math.min(/bush|bracken/.test(o.type) ? 15 : 9, deepAt(M, lev, o.x, o.y)*1.35)), tall: /tree|autumn/.test(o.type) ? 2 : /lamp/.test(o.type) ? 1 : 0, r: /flowers/.test(o.type) ? 12 : /bush|bracken|planter|kegs|barrels|sacks|hay|pile|log/.test(o.type) ? 11 : /lamp/.test(o.type) ? 4 : 7})).filter(o => o.p > 0); }
/* a thing stands in the water: the very water painted there laid over its foot (and over the shadow at it), curved round it as
   a level pool meets something round, with a thin broken ripple at the line; what stands tall hangs mirrored under it */
function sink(g, M, H, sx, sy, r, p, foot, now, o = {}){ const X = Math.round(sx), Y = Math.round(sy), bow = Math.max(1, Math.round(r*.3)), top = a => Y - p + Math.round(bow*Math.sqrt(Math.max(0, 1 - (a/r)*(a/r))));
  // silt water closed over the foot: as wide as the thing at its line, then broken into streaks that run out into the rest
  const n0 = Math.floor(now*1.3 + X*.1), y9 = Y + foot, h9 = y9 - (Y - p); for (let a = -r; a < r; a += 2){ const y = top(a + 1); g.fillStyle = a < -r*.2 ? '#7f725b' : a < r*.5 ? '#776a55' : '#6f634e'; const e = Math.round(h9*Math.pow(Math.max(0, 1 - (a/r)*(a/r)), .55)) + Y - p; if (e > y) g.fillRect(X + a, y, 2, e - y); }
  for (let y = Y - p + bow; y < y9 + 2; y += 2){ const t = (y - (Y - p))/(h9 + 2), w = r*Math.sqrt(Math.max(0, 1 - Math.pow(t*2 - 1, 2)*.8)), a = hsh(y - Y, r, 91 + ((n0 + y) >> 3)), b = hsh(y - Y, r, 97 + ((n0 + y*3) >> 3)); g.fillStyle = y % 4 ? '#776a55' : '#7f725b'; g.fillRect(X - Math.round(w + a*7), y, Math.round(w*.6 + a*5), 1); g.fillStyle = y % 4 ? '#6f634e' : '#776a55'; g.fillRect(X + Math.round(w*.35), y + 1, Math.round(w*.65 + b*9), 1); }
  if (o.up){ const ga = g.globalAlpha; g.fillStyle = o.up > 1 ? 'rgb(44,56,40)' : 'rgb(46,40,36)'; const L = o.up > 1 ? 46 : o.up*30; for (let k = bow + 1; k < L; k += 2){ if (((k >> 1)*7 + Math.floor(now*3)) % 5 === 0) continue; const w = o.up > 1 ? (k < 14 ? 4 : Math.round(15*Math.sin(Math.min(1, (k - 12)/34)*3)) + 4) : o.w || 2, dx = Math.round(Math.sin(now*1.7 + k*.45 + p)*1.4); g.globalAlpha = ga*.36*(1 - k/L*.55); g.fillRect(Math.round(X - w/2 + dx), Y - p + bow + k, w, k % 6 ? 2 : 1); } g.globalAlpha = ga; }
  const n = Math.floor(now*2.2 + p*3), q = a => ((a*5 + n*3) % 7 + 7) % 7; for (let a = -r; a < r; a += 2){ const y = top(a + 1); if (q(a) > 1){ g.fillStyle = a < 0 ? 'rgba(222,214,188,.8)' : 'rgba(196,188,162,.55)'; g.fillRect(X + a, y, 2, 1); } if (q(a + 3) > 3){ g.fillStyle = 'rgba(214,206,180,.34)'; g.fillRect(X + Math.round(a*1.35), y + 2 + (r > 7 ? 1 : 0), 2, 1); } } }
/* a drifting thing's place: along the river, in the stream's middle or close by a bank */
function driftLine(c, M, i, al, fl){ const d = c.L.d, a = Math.floor(al); if (!M.mid) M.mid = new Map(); let m = M.mid.get(a); if (m === undefined){ let lo = 1e9, hi = -1; const n = fl[0] ? d.H : d.W; for (let k = 0; k < n; k++){ const j = fl[0] ? k*d.W + a : a*d.W + k; if (M.D[j] <= 0){ lo = Math.min(lo, k); hi = k; } } m = hi < 0 ? null : [lo, hi]; M.mid.set(a, m); }
  if (!m) return null; const z = m[0] - 2 + hsh(i, 47, 3)*(Math.min(m[1], m[0] + 8) - m[0] + 2); return fl[0] ? [al, z] : [z, al]; }
