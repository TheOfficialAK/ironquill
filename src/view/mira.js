/* Mira, Wren's hawk (the founders' moments, 1 Dec): her own animal, never a reused sprite. A red-tailed hawk drawn side-on
   from shapes (body, head, hooked beak, wings, the rufous fan of her tail), banded light from above, a coloured outline,
   one-sided seams where the near wing crosses the body; her own marks: a gold jess ring at the leg and a scarlet ribbon
   Wren tied there. Five poses (perch, glide, wings up, wings down, stoop), each painted once a facing and kept.
   She flies with the Company in a dungeon: circling ahead as they walk, perched on Wren's shoulder when they stand,
   circling high in a fight and stooping on the foe the sim marks (event founder 'dive') or the one Wren pins ('saving').
   View only: her flight is the view's own state, the sim knows only the moments. */
const W = 20, H = 14;
/* ramps, lightest first, hue-shifted warm to cool (the pixel-world-design rules) */
const RAMP = {
  back: ['#e2b47e', '#b07a44', '#7a4a28', '#4a2c1c'], wing: ['#d29a5e', '#94603a', '#5e3a24', '#3a221a'], prim: ['#5c4234', '#3a2a22'], cream: ['#f6ecd4', '#dcc69e', '#b0946c'],
  tail: ['#ee8a52', '#c0542e', '#7c2e20'], band: ['#4a2a20'], beak: ['#f4d060', '#c09028'], eye: ['#1c1218'], gold: ['#ffe08a', '#d8a838'], ribbon: ['#e8484e', '#9a2230']};
const LINE = {back: '#2e1a14', wing: '#2a1812', prim: '#1e1410', cream: '#5a4030', tail: '#3e1812', band: '#2a1610', beak: '#5a3a10', eye: '#1c1218', gold: '#5a3a10', ribbon: '#4a1418'};
const el = (cx, cy, rx, ry, a) => ({el: [cx, cy, rx, ry, a || 0]}), pg = pts => ({pg: pts});
/* the head, beak, throat and eye at (hx, hy), and a flight body: shared by the flying poses */
const HEAD = (hx, hy) => [[el(hx, hy, 1.7, 1.55), 'back'], [el(hx + .5, hy + 1, 1, .7), 'cream'], [pg([[hx + 1.2, hy - .6], [hx + 2.9, hy], [hx + 2.3, hy + 1.3], [hx + 1.4, hy + .9]]), 'beak'], [el(hx + .6, hy - .4, .5, .5), 'eye']];
const FLY = [[pg([[6.2, 5.3], [6.2, 7.1], [3, 7.9], [3.1, 4.6]]), 'tail'], [pg([[3.6, 4.7], [3.6, 7.7], [3, 7.9], [3.1, 4.6]]), 'band'], [el(9.2, 6.1, 3.6, 1.7), 'back'], [el(9.8, 7, 2.7, .8), 'cream'], ...HEAD(12.8, 5.4)];
const RIB = [[pg([[7.6, 7.6], [8.6, 7.6], [8.4, 8.6], [7.4, 8.6]]), 'ribbon'], [pg([[8.4, 7.6], [9, 7.6], [9, 8.2], [8.4, 8.2]]), 'gold']];
/* each pose: shapes back to front, [shape, material]; (x right, y down, facing right) */
const POSES = {
  perch: [[pg([[8.2, 9], [10, 9.2], [9.4, 12.8], [7.6, 12.6]]), 'tail'], [pg([[7.7, 11.8], [9.6, 11.9], [9.4, 12.8], [7.6, 12.6]]), 'band'], [el(9.4, 7.2, 2.7, 3.6), 'back'], [el(10.4, 7.8, 1.5, 2.6), 'cream'],
    [el(8.5, 7.3, 2, 3.2, .18), 'wing'], [pg([[7.4, 9.6], [9, 9.8], [8, 12], [7, 11.6]]), 'prim'], ...HEAD(10.4, 3.1),
    [pg([[9.4, 10.9], [10.4, 10.9], [10.4, 11.7], [9.4, 11.7]]), 'gold'], [pg([[8.6, 11.4], [9.5, 11.4], [9.3, 12.9], [8.5, 12.9]]), 'ribbon'], [pg([[9.8, 11.8], [11.4, 11.8], [11.4, 12.6], [9.8, 12.6]]), 'beak']],
  glide: [[pg([[8, 5.2], [11, 5.2], [6.6, .4], [3.4, .6]]), 'wing'], [pg([[3.4, .6], [5, .4], [4.4, 1.6], [3.2, 1.4]]), 'prim'], ...FLY,
    [pg([[7.4, 6.6], [11.2, 6.8], [9.8, 12.6], [6, 12.8]]), 'wing'], [pg([[6, 12.8], [7.8, 12.7], [7.4, 11.4], [6.2, 11.6]]), 'prim'], ...RIB],
  up: [[pg([[8.2, 5.2], [11, 5.1], [9.8, .1], [7.6, .2]]), 'wing'], [pg([[7.6, .2], [9.2, .1], [9, 1.2], [7.7, 1.3]]), 'prim'], ...FLY,
    [pg([[7.8, 5.9], [11.2, 5.9], [7.4, .6], [4.8, 1.1]]), 'wing'], [pg([[4.8, 1.1], [6.4, .7], [6.3, 1.9], [5, 2.1]]), 'prim'], ...RIB],
  down: [[pg([[8, 6.2], [11, 6.2], [5.6, 10], [3.6, 9.2]]), 'wing'], [pg([[3.6, 9.2], [5, 9.9], [5.2, 8.9], [4.2, 8.5]]), 'prim'], ...FLY,
    [pg([[7.8, 6.9], [11.2, 7], [10.6, 13.4], [7.6, 13.6]]), 'wing'], [pg([[7.6, 13.6], [9.4, 13.5], [9.2, 12.2], [7.8, 12.3]]), 'prim'], ...RIB],
  stoop: [[pg([[8.2, 4.4], [9.4, 5.4], [5.2, 1.6], [4.2, 2.4]]), 'tail'], [pg([[4.2, 2.4], [5.2, 1.6], [5.6, 2.1], [4.7, 2.9]]), 'band'], [el(10.2, 7.1, 3.5, 1.9, .78), 'back'], [el(10.9, 7.9, 2.4, .9, .78), 'cream'],
    [pg([[11.6, 5.4], [12.4, 7.8], [6, 2.4], [5.8, 1.2]]), 'wing'], [pg([[5.8, 1.2], [7.4, 1.6], [6.6, 2.8]]), 'prim'],
    [el(12.9, 9.8, 1.55, 1.45), 'back'], [el(12.3, 10.6, .9, .6), 'cream'], [pg([[13.4, 10.6], [14.4, 12.6], [12.9, 12], [12.9, 11]]), 'beak'], [el(13.4, 9.5, .5, .5), 'eye']]};
function inside(s, x, y){ if (s.el){ const [cx, cy, rx, ry, a] = s.el, c = Math.cos(a), sn = Math.sin(a), dx = x - cx, dy = y - cy, u = (dx*c + dy*sn)/rx, v = (-dx*sn + dy*c)/ry; return u*u + v*v <= 1; }
  const P = s.pg; let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi)*(y - yi)/(yj - yi) + xi) k = !k; } return k; }
function bbox(s){ if (s.el){ const [cx, cy, rx, ry] = s.el, r = Math.max(rx, ry); return [cy - r, cy + r]; } const ys = s.pg.map(p => p[1]); return [Math.min(...ys), Math.max(...ys)]; }
/* one pose painted: material and band per pixel, the near shapes' seams, then the coloured outline */
export function paintPose(pose, flip){
  const S = POSES[pose], mat = new Array(W*H).fill(null), band = new Int8Array(W*H), own = new Int16Array(W*H).fill(-1);
  S.forEach(([s, m], k) => { const [t, b] = bbox(s);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const px = flip ? W - 1 - x : x; if (!inside(s, px + .5, y + .5)) continue; const i = y*W + x, R = RAMP[m];
      mat[i] = m; own[i] = k; band[i] = Math.min(R.length - 1, Math.floor((y + .5 - t)/Math.max(1, b - t)*R.length*.999)); } });
  const out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x, m = mat[i];
    if (m){ let b = band[i]; const dn = (y + 1 < H) ? own[i + W] : -1; if (dn >= 0 && dn < own[i] && mat[i + W] !== m) b = Math.min(RAMP[m].length - 1, b + 1);      /* a one-sided seam under a nearer part */
      out.push([x, y, RAMP[m][b]]); continue; }
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < W && Y < H ? mat[Y*W + X] : null; }).find(Boolean);
    if (nb) out.push([x, y, LINE[nb]]); }
  return out; }
const CACHE = new Map();
function poseCanvas(pose, flip){ const k = pose + (flip ? 'L' : 'R'); let c = CACHE.get(k); if (c) return c;
  if (typeof document === 'undefined') return null; c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  for (const [x, y, col] of paintPose(pose, flip)){ g.fillStyle = col; g.fillRect(x, y, 1, 1); } CACHE.set(k, c); return c; }
export const MIRA_POSES = Object.keys(POSES);
export const MIRA_SIZE = [W, H];
/* draw one pose with its anchor (the feet, or the body's middle in flight) at x, y */
export function drawPose(g, pose, flip, x, y){ const c = poseCanvas(pose, flip); if (!c) return; const ay = pose === 'perch' ? H - 1 : 7; g.drawImage(c, Math.round(x - W/2), Math.round(y - ay)); }

/* her flight, the view's own: per Wren, per run */
const STATE = new WeakMap();
const lerp = (a, b, k) => a + (b - a)*k;
export function drawMira(g, run, h, x, y, now, S){
  let M = STATE.get(h); if (!M || M.run !== run){ M = {run, x, y, z: 24, mode: 'perch', t0: now, last: now, still: 0, dive: null}; STATE.set(h, M); }
  const dt = Math.max(0, Math.min(.1, now - M.last)); M.last = now;
  const moving = Math.hypot(h.x - (h.px != null ? h.px : h.x), h.y - (h.py != null ? h.py : h.y)) > .0005, fight = !!run.inFight, fc = h.facing || 1;
  M.still = moving || fight ? 0 : M.still + dt;
  for (const e of run.events) if (e.type === 'founder' && e.id === h.id && (e.m === 'dive' || e.m === 'saving') && e.fid != null && M.ev !== e){ M.ev = e; M.dive = {fid: e.fid, t: 0, fast: e.m === 'saving'}; }
  let tx, ty, tz, pose, flip;
  if (M.dive){ const D0 = M.dive, f = run.foes.find(o => o.id === D0.fid); D0.t += dt; const fall = D0.fast ? .35 : .55, back = .7;
    if (!f || D0.t > fall + back){ M.dive = null; }
    else { const [fx, fy] = S(f.x, f.y), k = Math.min(1, D0.t/fall);
      if (D0.t <= fall){ tx = lerp(M.x, fx, k*k); ty = lerp(M.y, fy, k*k); tz = lerp(M.z, 22, k); pose = 'stoop'; flip = fx < M.x; M.x = tx; M.y = ty; M.z = tz; }
      else { const r = (D0.t - fall)/back; tx = lerp(fx, x, r); ty = lerp(fy, y, r); tz = lerp(22, 48, Math.sin(r*Math.PI/2)); pose = (now*9) % 2 < 1 ? 'up' : 'down'; flip = x < fx; M.x = tx; M.y = ty; M.z = tz; } } }
  if (!M.dive){
    if (M.still > 2.5){ tx = x + 4*fc; ty = y; tz = 23; pose = 'perch'; flip = fc < 0; }      /* on Wren's shoulder */
    else { const r = fight ? 26 : 20, a = now*(fight ? .9 : 1.2) + (h.id || 0), ahead = fight ? 0 : 34*fc;
      tx = x + ahead + Math.cos(a)*r; ty = y + Math.sin(a)*r*.45; tz = fight ? 52 : 40; flip = Math.sin(a) > 0 ? true : false; if (!fight && moving) flip = fc < 0;
      pose = (now*5 + (h.id || 0)) % 3 < 1.6 ? 'glide' : (now*10) % 2 < 1 ? 'up' : 'down'; }
    const k = Math.min(1, dt*(pose === 'perch' ? 6 : 3)); M.x = lerp(M.x, tx, k); M.y = lerp(M.y, ty, k); M.z = lerp(M.z, tz, k);
    if (pose === 'perch' && Math.hypot(M.x - tx, M.y - ty) + Math.abs(M.z - tz) > 3) pose = 'down'; }
  // her shadow on the ground (the scene's one shadow colour), fainter and wider the higher she flies; none on the shoulder
  if (M.z > 26){ const a = Math.max(.06, .28 - M.z/300); g.fillStyle = `rgba(18,12,26,${a.toFixed(3)})`; g.beginPath(); g.ellipse(Math.round(M.x), Math.round(M.y), 5, 2, 0, 0, Math.PI*2); g.fill(); }
  drawPose(g, pose, flip, M.x, M.y - M.z + (pose === 'perch' ? 5 : 0));
  return M; }
/* where she is on screen (the cry of the Saving Shot is drawn there) */
export const miraAt = h => { const M = STATE.get(h); return M ? [M.x, M.y - M.z] : null; };
