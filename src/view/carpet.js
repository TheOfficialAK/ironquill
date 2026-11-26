/* Carpets painted into the floor (iq-m5-320; the user, 18 Nov: "the carpets are only 1 direction and if we use them the
   other way it becomes separated, like the tables"). A carpet is not a sprite stamped cell by cell: it is one woven
   piece laid on the ground and painted into the floor's chunks as the ground is (view/ground.js; baked with the floor,
   no cost a frame), each pixel's colour from where it lies on the carpet. So a runner runs any length along either axis
   with no seam between cells; two runners that cross are one carpet (their border follows the outline of the whole, a
   rosette where they meet); its border, the gold line and the fringe come only at its ends and edges; a rug lies under a
   table or before a hearth with a medallion or a lattice in its field.

   A carpet: {rects: [[x, y, w, h], ...] in cells (fractional, the union is the carpet), kind 'runner' | 'rug', pal (a
   palette name, or {field, border, line, fringe} as hex), pat ('runner' | 'medallion' | 'lattice'), worn (0..1), id}.
   Where one is laid: a map's d.carpets (view/feasthall.js, view/hallrooms.js), and any run of the old d_rug, d_runner
   and d_runner_u decals on a map (towns, dungeons) gathered into carpets by carpetsOf, so every surface draws them one
   way (the World Builder's "one thing drawn one way"). Lit as the ground is (by the floor's light after it), banded in
   its ramps (pile ±1 a step, never a new colour), a lit lip on the edges facing the light and a dark one below the
   others, its thickness. View only: nothing here reaches the sim. */
import { hashSeed } from '../sim/rng.js';
import { guildCols } from '../sim/heraldry.js';

export const CARPET = {on: true, S: 8, border: .07, band: .27, line: .32, abrash: .4, fringe: .13};
const DECALS = new Set(['d_rug', 'd_runner', 'd_runner_u', 'd_spatile']);
/* a bath's or a spa's tiled floor laid as one pale floor-cloth of linen matting with a sage border (iq-m5-321; the user, 18 Nov:
   the infirmary's floor pieces "don't join: separate white squares"): its own palette, kept out of PAL_NAMES so no rug's
   colours move */
export const BATH_PAL = {field: '#e6dfcb', border: '#6f8466', line: '#c4ae7e', fringe: '#efe9d8'};
const famOf = t => t === 'd_rug' ? 'rug' : t === 'd_spatile' ? 'bath' : 'runner';
export const isCarpetDecal = t => CARPET.on && DECALS.has(t);

/* a hue-shifted ramp of four from a base colour: lighter and warmer, the base, darker and cooler, darkest (never black) */
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function hsl([r, g, b]){ r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn)/2; let h = 0, s = 0;
  if (mx !== mn){ const d = mx - mn; s = l > .5 ? d/(2 - mx - mn) : d/(mx + mn); h = mx === r ? (g - b)/d + (g < b ? 6 : 0) : mx === g ? (b - r)/d + 2 : (r - g)/d + 4; h *= 60; } return [h, s, l]; }
function rgb([h, s, l]){ h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2*l - 1))*s, x = c*(1 - Math.abs((h/60) % 2 - 1)), m = l - c/2;
  const [a, b, d] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [Math.round((a + m)*255), Math.round((b + m)*255), Math.round((d + m)*255)]; }
const toward = (h, t, k) => { const d = ((t - h + 540) % 360) - 180; return h + d*k; };
export function ramp(base){ const [h, s, l] = hsl(hex(base)), L = Math.max(.14, Math.min(.78, l));
  return [rgb([toward(h, 45, .12), Math.min(1, s*1.02), Math.min(.86, L + .09)]), rgb([h, s, L]), rgb([toward(h, 235, .1), Math.min(1, s*1.06), L*.76]), rgb([toward(h, 245, .18), Math.min(1, s*1.08), Math.max(.07, L*.55)])]; }
/* the palettes: the field, the border, the gold line between, the fringe's undyed wool */
export const CARPET_PALS = {
  crimson: {field: '#a5333b', border: '#2c3d6e', line: '#d6a84a', fringe: '#e4d6b0'},
  royal: {field: '#30509a', border: '#8c2c32', line: '#d8b052', fringe: '#e6dab6'},
  forest: {field: '#3c6c44', border: '#6c3c26', line: '#caa24a', fringe: '#e0d4ac'},
  ochre: {field: '#b27c3c', border: '#4c3c5c', line: '#e2c272', fringe: '#ead8b0'},
  plum: {field: '#6c3662', border: '#2c4c4c', line: '#d2aa5a', fringe: '#e2d4b2'},
  madder: {field: '#9a4a2e', border: '#2e3a30', line: '#d8b064', fringe: '#e6d6ae'}};
export const PAL_NAMES = Object.keys(CARPET_PALS);
/* the guild's own (its livery, sim/livery.js): the field in its first colour (lifted so it reads on a floor), its
   border a deep crimson or blue, the line in its second colour */
export function guildPal(g){ const [a, b] = guildCols(g), [h, s, l] = hsl(hex(a)), lift = l < .3 ? .3 : l > .7 ? .62 : l;
  const f = rgb([h, Math.min(1, s*1.1 + .05), lift]), F = '#' + f.map(v => v.toString(16).padStart(2, '0')).join('');
  return {field: F, border: (h > 300 || h < 40) ? '#2c3d6e' : '#7e2830', line: b, fringe: '#e4d6b0'}; }
function palOf(p){ const P = typeof p === 'object' && p ? p : CARPET_PALS[p] || CARPET_PALS.crimson;
  return {F: ramp(P.field), B: ramp(P.border), G: ramp(P.line), W: ramp(P.fringe)}; }

/* a smooth noise for wear (value noise, its own hash) */
const hh = (x, y, k) => { let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 59, 668265263) ^ Math.imul(k + 13, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
function vnoise(x, y, k){ const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, sx = fx*fx*(3 - 2*fx), sy = fy*fy*(3 - 2*fy);
  const a = hh(x0, y0, k), b = hh(x0 + 1, y0, k), c = hh(x0, y0 + 1, k), d = hh(x0 + 1, y0 + 1, k); return a + (b - a)*sx + (c - a)*sy + (a - b - c + d)*sx*sy; }

/* the carpet's painting in screen space: a canvas and where its origin falls (the screen of world (0, 0) is (0, 0); a
   cell (c, r) has its top corner at ((c - r)*16, (c + r)*8)) */
const CACHE = new Map(); export const CARPET_STATS = {painted: 0, ms: 0};
const keyOf = C => JSON.stringify([C.rects, C.kind, C.pal, C.pat, C.worn || 0, C.ends || null]);
export function carpetArt(C){ const k = keyOf(C); let A = CACHE.get(k); if (A) return A;
  const t0 = performance.now(); A = paint(C); CARPET_STATS.painted++; CARPET_STATS.ms += performance.now() - t0;
  if (CACHE.size > 160) CACHE.delete(CACHE.keys().next().value); CACHE.set(k, A); return A; }

function paint(C){
  const S = CARPET.S, R = C.rects, fr = CARPET.fringe;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y, w, h] of R){ x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); }
  x0 -= fr + .05; y0 -= fr + .05; x1 += fr + .05; y1 += fr + .05;
  // the carpet's own grid (S samples a cell): inside the union, and each sample's distance in from its edge (a chamfer pass)
  const GW = Math.ceil((x1 - x0)*S) + 2, GH = Math.ceil((y1 - y0)*S) + 2, inside = (u, v) => R.some(([x, y, w, h]) => u >= x && u < x + w && v >= y && v < y + h);
  const D = new Float32Array(GW*GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++){ const u = x0 + (i + .5)/S, v = y0 + (j + .5)/S; D[j*GW + i] = inside(u, v) ? 1e9 : 0; }
  const a = 1, b = Math.SQRT2;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++){ const q = j*GW + i; if (!D[q]) continue; let m = D[q];
    if (i > 0) m = Math.min(m, D[q - 1] + a); if (j > 0){ m = Math.min(m, D[q - GW] + a); if (i > 0) m = Math.min(m, D[q - GW - 1] + b); if (i < GW - 1) m = Math.min(m, D[q - GW + 1] + b); } D[q] = i === 0 || j === 0 ? Math.min(m, 1) : m; }
  for (let j = GH - 1; j >= 0; j--) for (let i = GW - 1; i >= 0; i--){ const q = j*GW + i; if (!D[q]) continue; let m = D[q];
    if (i < GW - 1) m = Math.min(m, D[q + 1] + a); if (j < GH - 1){ m = Math.min(m, D[q + GW] + a); if (i < GW - 1) m = Math.min(m, D[q + GW + 1] + b); if (i > 0) m = Math.min(m, D[q + GW - 1] + b); } D[q] = i === GW - 1 || j === GH - 1 ? Math.min(m, 1) : m; }
  const dist = (u, v) => { const i = Math.floor((u - x0)*S), j = Math.floor((v - y0)*S); if (i < 0 || j < 0 || i >= GW || j >= GH) return 0; return (D[j*GW + i] - .5)/S; };
  // the fringed ends: each rect's short sides (a runner's two ends, a rug's), unless another rect carries on past it
  const ends = C.ends || []; if (!C.ends) for (const [x, y, w, h] of R){ const alongX = w >= h, sides = alongX ? [[x, y, 0, h, -1], [x + w, y, 0, h, 1]] : [[x, y, w, 0, -1], [x, y + h, w, 0, 1]];
    for (const [ex, ey, ew, eh, sg] of sides){ const mx = ex + ew/2 + (alongX ? sg*.06 : 0), my = ey + eh/2 + (alongX ? 0 : sg*.06); if (!inside(mx, my)) ends.push({x: ex, y: ey, w: ew, h: eh, sg, ax: alongX ? 'x' : 'y'}); } }
  // the screen box
  const cs = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([c, r]) => [(c - r)*16, (c + r)*8]);
  const sx0 = Math.floor(Math.min(...cs.map(q => q[0]))) - 1, sy0 = Math.floor(Math.min(...cs.map(q => q[1]))) - 1, sx1 = Math.ceil(Math.max(...cs.map(q => q[0]))) + 1, sy1 = Math.ceil(Math.max(...cs.map(q => q[1]))) + 2;
  const W = sx1 - sx0, H = sy1 - sy0, P = palOf(C.pal), worn = C.worn || 0, seed = (C.id != null ? C.id : hashSeed('carpet', keyOf(C))) | 0;
  const px = new Uint8ClampedArray(W*H*4), mask = new Uint8Array(W*H), tone = new Int8Array(W*H);
  const put = (i, c, sh) => { const k = Math.max(0, Math.min(3, sh)); const q = c[k]; px[i*4] = q[0]; px[i*4 + 1] = q[1]; px[i*4 + 2] = q[2]; px[i*4 + 3] = 255; mask[i] = 1; tone[i] = k; };
  const {border, band, line} = CARPET;
  // a rect's own frame at (u, v): the one the point is deepest in (a crossing goes to the stronger)
  const frame = (u, v) => { let best = null, bd = -1; for (const r of R){ const [x, y, w, h] = r; if (u < x || u >= x + w || v < y || v >= y + h) continue; const d = Math.min(u - x, x + w - u, v - y, y + h - v); if (d > bd){ bd = d; best = r; } } return best; };
  const crossings = []; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++){ const [ax, ay, aw, ah] = R[i], [bx, by, bw, bh] = R[j], x0c = Math.max(ax, bx), x1c = Math.min(ax + aw, bx + bw), y0c = Math.max(ay, by), y1c = Math.min(ay + ah, by + bh);
    if (x1c - x0c < .3 || y1c - y0c < .3) continue; if ((aw >= ah) === (bw >= bh) && Math.min(aw, ah) > .9 && Math.min(bw, bh) > .9) continue;      // (a runner meeting a runner across it; never a rug laid over the end of one)
    crossings.push([(x0c + x1c)/2, (y0c + y1c)/2, Math.max(.5, Math.min(x1c - x0c, y1c - y0c)/2 + .2)]); }
  for (let py = 0; py < H; py++) for (let pxx = 0; pxx < W; pxx++){
    const X = sx0 + pxx + .5, Y = sy0 + py + .5, u = (X/16 + Y/8)/2, v = (Y/8 - X/16)/2, i = py*W + pxx;
    const d = dist(u, v);
    if (d <= 0){ // the fringe beyond an end: undyed strands, one in two
      for (const E of ends){ if (E.ax === 'x'){ const o = (u - E.x)*E.sg; if (o >= 0 && o < fr && v > E.y + .05 && v < E.y + E.h - .05){ const s = Math.floor(v*11); if (s % 2 === 0) put(i, P.W, o > fr*.6 ? 2 : 1); break; } }
        else { const o = (v - E.y)*E.sg; if (o >= 0 && o < fr && u > E.x + .05 && u < E.x + E.w - .05){ const s = Math.floor(u*11); if (s % 2 === 0) put(i, P.W, o > fr*.6 ? 2 : 1); break; } } }
      continue; }
    // the pile: a step of shade by the weave (world-anchored, so it never crawls), and the wear down the middle
    const wv = hh(Math.floor(u*12), Math.floor(v*12), seed), pile = wv < .06 ? 1 : wv > .965 ? -1 : 0;
    const wear = worn > 0 ? vnoise(u*1.3, v*1.3, seed + 7) * worn : 0, thin = wear > .38;
    if (d < border){ put(i, P.B, 2 + (pile > 0 ? 1 : 0)); continue; }
    if (d < band){ // the border band: a chain of small lozenges along it, in the line's colour on the border's
      const m = ((Math.floor(u*5) + Math.floor(v*5)) & 1) === 0, cu = (u*5) % 1, cv = (v*5) % 1, loz = Math.abs(cu - .5) + Math.abs(cv - .5) < .32;
      put(i, m && loz ? P.G : P.B, (m && loz ? 1 : 2) + (thin ? -1 : 0)); continue; }
    if (d < line){ put(i, P.G, 1 + (pile > 0 ? 1 : 0)); continue; }
    // the field
    const f = frame(u, v); if (!f){ put(i, P.F, 1 + pile); continue; }
    const [fx, fy, fw, fh] = f, alongX = fw >= fh, hw = (alongX ? fh : fw)/2 - line, cu0 = alongX ? fy + fh/2 : fx + fw/2, along = alongX ? u - fx : v - fy, across = ((alongX ? v : u) - cu0)/Math.max(.1, hw);
    let c = P.F, s = 1 + pile;
    { let hit = false; for (const X of crossings){ const m = Math.hypot(u - X[0], v - X[1])/X[2]; if (m >= 1.35) continue;      // where two runners meet: a rosette over the meeting, the field plain round it
        hit = true; if (m < .2){ c = P.B; s = 1; } else if (m < .5){ c = P.G; s = 1 + pile; } else if (m < .74){ c = P.B; s = 1; } else if (m < .84){ c = P.G; s = 2; } break; }
      if (hit){ if (c === P.F && d < CARPET.abrash) s += 1; put(i, c, s + (thin ? -1 : 0)); continue; } }
    if (C.pat === 'medallion' || C.pat === 'lattice' || C.kind === 'rug' && C.pat !== 'runner'){
      const du = (u - fx - fw/2)/Math.max(.3, fw/2 - line), dv = (v - fy - fh/2)/Math.max(.3, fh/2 - line), ax = Math.abs(du), ay = Math.abs(dv);
      if (C.pat === 'lattice'){ const g1 = ((u + v)*2.2) % 1, g2 = ((u - v + 40)*2.2) % 1; if (g1 < .1 || g2 < .1){ c = P.B; s = 1; } else if (Math.abs(g1 - .55) < .09 && Math.abs(g2 - .55) < .09){ c = P.G; s = 1; } }
      else { const m = Math.hypot(du, dv); if (m < .14){ c = P.B; s = 1; } else if (m < .36){ c = P.G; s = 1 + pile; } else if (m < .52){ c = P.B; s = 1; } else if (m < .58){ c = P.G; s = 2; }
        else if ((1 - ax)*(fw/2 - line) + (1 - ay)*(fh/2 - line) < .42){ c = P.B; s = 2; if ((1 - ax)*(fw/2 - line) + (1 - ay)*(fh/2 - line) < .16) { c = P.G; s = 1; } } }      // the medallion, its frame, and the spandrels in the corners
    } else { // a runner: an oval medallion down its middle every so often, a small knot of gold between
      const per = Math.max(1.2, hw*2.6), ph = (along % per)/per - .5, aa = Math.abs(ph)*per, m = Math.hypot(aa/(hw*1.35), across), bt = (.5 - Math.abs(ph))*per;
      if (m < .16){ c = P.B; s = 1; } else if (m < .42){ c = P.G; s = 1 + pile; } else if (m < .6){ c = P.B; s = 1; } else if (m < .67){ c = P.G; s = 2; }
      else if (bt < .1 && Math.abs(across) < .2 || Math.abs(across) < .07 && bt < .26){ c = P.G; s = 1; } }
    if (c === P.F && d < CARPET.abrash) s += 1;      // the field a shade deeper along its frame
    if (thin){ s -= 1; if (c !== P.F && hh(Math.floor(u*20), Math.floor(v*20), seed + 3) < .5) c = P.F; }      // threadbare: the pile walked flat, the pattern going
    put(i, c, s); }
  // its thickness: the edges facing the light a step lighter, a dark lip a pixel under the others
  for (let py = 0; py < H; py++) for (let pxx = 0; pxx < W; pxx++){ const i = py*W + pxx; if (!mask[i]) continue;
    if (py > 0 && !mask[i - W] && tone[i] > 0){ const k = i*4; px[k] = Math.min(255, px[k] + 22); px[k + 1] = Math.min(255, px[k + 1] + 18); px[k + 2] = Math.min(255, px[k + 2] + 12); }
    if (py < H - 1 && !mask[i + W]){ const k = (i + W)*4; px[k] = 20; px[k + 1] = 16; px[k + 2] = 34; px[k + 3] = 110; } }
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), {width: W, height: H});
  cv.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0);
  return {cv, ox: sx0, oy: sy0, w: W, h: H, box: [x0, y0, x1, y1]}; }

/* the map's carpets: those laid (d.carpets) and the runs of the old rug and runner decals gathered into carpets (each
   4-connected run a carpet: a straight line of runner cells a runner, anything else a rug of its rows). Cached on the map
   while its decals are the same list and length */
const MEMO = new WeakMap();
export function carpetsOf(d, decals){
  if (!CARPET.on) return d.carpets || [];
  const m = MEMO.get(d); if (m && m.base === decals && m.n === decals.length && m.laid === (d.carpets || []).length) return m.all;
  const cells = new Map(); for (const q of decals) if (DECALS.has(q.type)) cells.set(q.c + ',' + q.r, q);
  const seen = new Set(), out = (d.carpets || []).slice();
  for (const [k, q0] of cells){ if (seen.has(k)) continue; const comp = [], st = [q0]; seen.add(k);
    while (st.length){ const q = st.pop(); comp.push(q); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const kk = (q.c + dx) + ',' + (q.r + dy), n = cells.get(kk); if (n && !seen.has(kk) && famOf(n.type) === famOf(q.type)){ seen.add(kk); st.push(n); } } }
    out.push(gather(comp)); }
  MEMO.set(d, {base: decals, n: decals.length, laid: (d.carpets || []).length, all: out}); return out; }
/* one run of decal cells as a carpet: its rows merged into rects (a rectangle stays one), a little in from the cells' edges */
function gather(comp){ const bath = comp[0].type === 'd_spatile', runner = !bath && comp[0].type !== 'd_rug', by = new Map(); for (const q of comp){ let L = by.get(q.r); if (!L) by.set(q.r, L = []); L.push(q.c); }
  const rows = []; for (const [r, L] of [...by].sort((a, b) => a[0] - b[0])){ L.sort((a, b) => a - b); let s = L[0], p = L[0]; for (const c of L.slice(1).concat([null])){ if (c === p + 1){ p = c; continue; } rows.push([s, r, p - s + 1]); s = p = c; } }
  let rects = []; for (const [c, r, w] of rows){ const R0 = rects.find(q => q[0] === c && q[2] === w && q[1] + q[3] === r); if (R0) R0[3]++; else rects.push([c, r, w, 1]); }
  /* a rug is woven a rectangle (iq-m5-336b, the user: "carpets should not be such odd shapes like a spill"): a run of rug
     cells broken by what stands on it is laid as the one rectangle round them, under the furniture, never a ragged outline */
  if (!runner && !bath && rects.length > 1){ const x0 = Math.min(...rects.map(q => q[0])), y0 = Math.min(...rects.map(q => q[1])), x1 = Math.max(...rects.map(q => q[0] + q[2])), y1 = Math.max(...rects.map(q => q[1] + q[3])); rects = [[x0, y0, x1 - x0, y1 - y0]]; }
  const inset = bath ? .06 : runner ? .1 : .14, mn = Math.min(...comp.map(q => q.c)), mr = Math.min(...comp.map(q => q.r));
  const R = rects.map(([x, y, w, h]) => { const touch = (dx, dy) => rects.some(o => o !== null && (dx ? (dx < 0 ? o[0] + o[2] === x : o[0] === x + w) && o[1] < y + h && o[1] + o[3] > y : (dy < 0 ? o[1] + o[3] === y : o[1] === y + h) && o[0] < x + w && o[0] + o[2] > x));
    const l = touch(-1, 0) ? 0 : inset, rr = touch(1, 0) ? 0 : inset, t = touch(0, -1) ? 0 : inset, b = touch(0, 1) ? 0 : inset; return [x + l, y + t, w - l - rr, h - t - b]; });
  const pal = bath ? BATH_PAL : (comp.find(q => q.pal) || {}).pal || PAL_NAMES[hashSeed('rugpal', mn, mr) % PAL_NAMES.length];
  const pat = bath ? 'lattice' : runner ? 'runner' : rects.length === 1 && Math.min(rects[0][2], rects[0][3]) >= 2 ? 'medallion' : 'lattice';
  return {rects: R, kind: runner && rects.length === 1 && Math.max(rects[0][2], rects[0][3]) >= 2 ? 'runner' : 'rug', pal, pat, id: hashSeed('carpet', mn, mr) | 0, cells: comp.map(q => [q.c, q.r])}; }

/* paint the carpets lying in a chunk (c0, r0, CH cells) onto its canvas q, whose screen origin is (u0, v0) (world.js);
   seen(i): whether cell i is explored (a dungeon's: a carpet is drawn only over the cells seen). Returns how many */
export function paintCarpets(q, d, carpets, c0, r0, CH, u0, v0, seen){ let n = 0;
  for (const C of carpets){ const A = carpetArt(C), [bx0, by0, bx1, by1] = A.box; if (bx1 < c0 || by1 < r0 || bx0 > c0 + CH || by0 > r0 + CH) continue;
    let clip = null; if (seen){ clip = new Path2D(); let any = false, all = true;
      for (let r = Math.max(0, Math.floor(by0)); r <= Math.min(d.H - 1, Math.floor(by1)); r++) for (let c = Math.max(0, Math.floor(bx0)); c <= Math.min(d.W - 1, Math.floor(bx1)); c++){
        if (!seen(r*d.W + c)){ all = false; continue; } any = true; const x = (c - r)*16 - u0, y = (c + r)*8 - v0; clip.moveTo(x, y - .5); clip.lineTo(x + 16.5, y + 8); clip.lineTo(x, y + 16.5); clip.lineTo(x - 16.5, y + 8); clip.closePath(); }
      if (!any) continue; if (all) clip = null; }
    if (clip){ q.save(); q.clip(clip); }
    q.drawImage(A.cv, A.ox - u0, A.oy - v0); if (clip) q.restore(); n++; }
  return n; }
