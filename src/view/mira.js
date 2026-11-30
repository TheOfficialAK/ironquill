/* Mira, Wren's hawk (the founders' moments, 1 Dec): her own animal, never a reused sprite. A red-tailed hawk drawn side-on
   from shapes (body, head, hooked beak, wings, the rufous fan of her tail), banded light from above, a coloured outline,
   one-sided seams where the near wing crosses the body; her own marks: a gold jess ring at the leg and a scarlet ribbon
   Wren tied there. Five poses (perch, glide, wings up, wings down, stoop), each painted once a facing and kept.
   She flies with the Company in a dungeon: circling ahead as they walk, perched on Wren's shoulder when they stand,
   circling high in a fight and stooping on the foe the sim marks (event founder 'dive') or the one Wren pins ('saving').
   View only: her flight is the view's own state, the sim knows only the moments. */
const W = 24, H = 18;
/* ramps, lightest first, hue-shifted warm to cool (the pixel-world-design rules) */
const RAMP = {
  back: ['#e2b47e', '#b07a44', '#7a4a28', '#4a2c1c'], wing: ['#d29a5e', '#94603a', '#5e3a24', '#3a221a'], prim: ['#5c4234', '#3a2a22'], cream: ['#f6ecd4', '#dcc69e', '#b0946c'],
  tail: ['#ee8a52', '#c0542e', '#7c2e20'], band: ['#4a2a20'], beak: ['#f4d060', '#c09028'], eye: ['#1c1218'], gold: ['#ffe08a', '#d8a838'], ribbon: ['#e8484e', '#9a2230']};
const LINE = {back: '#2e1a14', wing: '#2a1812', prim: '#1e1410', cream: '#5a4030', tail: '#3e1812', band: '#2a1610', beak: '#5a3a10', eye: '#1c1218', gold: '#5a3a10', ribbon: '#4a1418'};
const el = (cx, cy, rx, ry, a) => ({el: [cx, cy, rx, ry, a || 0]}), pg = pts => ({pg: pts});
/* the head, beak, throat and eye at (hx, hy), and a flight body: shared by the flying poses */
const HEAD = (hx, hy) => [[el(hx, hy, 1.7, 1.55), 'back'], [el(hx + .5, hy + 1, 1, .7), 'cream'], [pg([[hx + 1.2, hy - .6], [hx + 2.9, hy], [hx + 2.3, hy + 1.3], [hx + 1.4, hy + .9]]), 'beak'], [el(hx + .6, hy - .4, .5, .5), 'eye']];
const FLY = [[pg([[7.6, 8.2], [7.6, 10], [3.6, 11], [3.8, 7.4]]), 'tail'], [pg([[4.4, 7.6], [4.4, 10.8], [3.6, 11], [3.8, 7.4]]), 'band'], [el(11, 9, 3.8, 1.8), 'back'], [el(11.6, 9.9, 2.8, .8), 'cream'], ...HEAD(14.8, 8.3)];
const RIB = [[pg([[9.4, 10.6], [10.4, 10.6], [10.2, 11.6], [9.2, 11.6]]), 'ribbon'], [pg([[10.2, 10.6], [10.8, 10.6], [10.8, 11.2], [10.2, 11.2]]), 'gold']];
/* a wing's fingered tip: three dark primaries fanned from (x, y) along (dx, dy) */
const FING = (x, y, dx, dy) => [-1, 0, 1].map(k => { const nx = -dy*.55, ny = dx*.55, ex = x + dx + k*nx*1.6, ey = y + dy + k*ny*1.6; return [pg([[x + k*nx*.6 - nx*.35, y + k*ny*.6 - ny*.35], [x + k*nx*.6 + nx*.35, y + k*ny*.6 + ny*.35], [ex + nx*.3, ey + ny*.3], [ex - nx*.3, ey - ny*.3]]), 'prim']; });
const shift = (L, dx, dy) => L.map(([sh, m]) => [sh.el ? el(sh.el[0] + dx, sh.el[1] + dy, sh.el[2], sh.el[3], sh.el[4]) : pg(sh.pg.map(([x, y]) => [x + dx, y + dy])), m]);
/* each pose: shapes back to front, [shape, material]; (x right, y down, facing right). The wingbeat's cycle is up, level,
   down (the primaries spread at the bottom of the stroke); the stoop a folded teardrop; the flare wings wide and braked */
const POSES = {
  perch: shift([[pg([[8.2, 9], [10, 9.2], [9.4, 12.8], [7.6, 12.6]]), 'tail'], [pg([[7.7, 11.8], [9.6, 11.9], [9.4, 12.8], [7.6, 12.6]]), 'band'], [el(9.4, 7.2, 2.7, 3.6), 'back'], [el(10.4, 7.8, 1.5, 2.6), 'cream'],
    [el(8.5, 7.3, 2, 3.2, .18), 'wing'], [pg([[7.4, 9.6], [9, 9.8], [8, 12], [7, 11.6]]), 'prim'], ...HEAD(10.4, 3.1),
    [pg([[9.4, 10.9], [10.4, 10.9], [10.4, 11.7], [9.4, 11.7]]), 'gold'], [pg([[8.6, 11.4], [9.5, 11.4], [9.3, 12.9], [8.5, 12.9]]), 'ribbon'], [pg([[9.8, 11.8], [11.4, 11.8], [11.4, 12.6], [9.8, 12.6]]), 'beak']], 2, 4),
  up: [[pg([[8.6, 8.6], [13.6, 8.4], [12.8, 1.4], [8.4, 1.6]]), 'wing'], ...FING(10.6, 1.6, -.2, -1.8), ...FLY,
    [pg([[8.8, 9.2], [13.6, 9.2], [9.6, 2.2], [5, 3]]), 'wing'], ...FING(7.3, 2.6, -.8, -2), ...RIB],
  glide: [[pg([[9, 8.4], [13, 8], [5.6, 3.8], [2, 4.8]]), 'wing'], ...FING(3.8, 4.3, -2.2, -.6), ...FLY,
    [pg([[9, 9.6], [13.4, 9.8], [6.4, 14.2], [2.4, 13.2]]), 'wing'], ...FING(4.4, 13.7, -2.4, .4), ...RIB],
  down: [[pg([[9.2, 9.2], [13.4, 9.2], [9.2, 15], [5.6, 14.2]]), 'wing'], ...FING(7.4, 14.6, -.9, 2), ...FLY,
    [pg([[8.8, 9.8], [13.6, 10], [13.4, 15.4], [8.8, 15.6]]), 'wing'], ...FING(11.1, 15.5, .2, 2.2), ...RIB],
  stoop: [[pg([[8.2, 4.8], [9.6, 5.8], [5.4, 2.2], [4.6, 3]]), 'tail'], [pg([[4.6, 3], [5.4, 2.2], [5.9, 2.8], [5.1, 3.6]]), 'band'],
    [pg([[16.8, 14.8], [17.6, 9.2], [12.4, 4.4], [8.4, 3.6], [7.4, 5.4], [8.4, 11], [12.8, 14.8]]), 'back'], [pg([[15.8, 14.6], [13, 13.6], [10.2, 9.6], [12.8, 10.6]]), 'cream'],
    [pg([[15.6, 10.6], [15, 8.6], [10.6, 5], [8.8, 4.6], [10.4, 7.6], [13.2, 10.4]]), 'wing'], [pg([[8.8, 4.6], [10.6, 5], [9.8, 6.4]]), 'prim'],
    [el(16, 14.6, 1.6, 1.5), 'back'], [el(15.3, 15.4, .9, .6), 'cream'], [pg([[16.6, 15.4], [17.8, 17.4], [16.2, 16.8], [16.2, 15.8]]), 'beak'], [el(16.6, 14.2, .5, .5), 'eye']],
  flare: [[pg([[10.4, 12], [12.2, 12], [13.8, 17], [8.6, 17.2]]), 'tail'], [pg([[8.7, 16.2], [13.7, 16.1], [13.8, 17], [8.6, 17.2]]), 'band'],
    [pg([[10.4, 6.8], [12, 9.2], [4.4, 6.4], [1.6, 3.2], [3.4, .8]]), 'wing'], ...FING(2.4, 2.2, -1.8, -1.6), [el(11.4, 9.6, 2.6, 3.6, -.3), 'back'], [el(12.2, 10.2, 1.4, 2.6, -.3), 'cream'],
    [pg([[11.6, 6.4], [13.4, 8.8], [20.6, 6], [22.6, 2.8], [19.6, .8]]), 'wing'], ...FING(21.4, 2, 1.8, -1.6), ...HEAD(13.2, 5.2),
    [pg([[12.6, 12], [13.4, 11.8], [15.6, 14.4], [15, 14.8]]), 'beak'], [pg([[15, 14.2], [16.6, 14.6], [16.4, 15.2], [14.8, 15]]), 'beak'], [pg([[12.4, 12.8], [13.6, 12.8], [13.6, 13.6], [12.4, 13.6]]), 'ribbon']]};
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
export function drawPose(g, pose, flip, x, y){ const c = poseCanvas(pose, flip); if (!c) return; const ay = pose === 'perch' ? H - 1 : pose === 'flare' ? 10 : 9; g.drawImage(c, Math.round(x - W/2), Math.round(y - ay)); }

/* her flight, the view's own: per Wren, per run */
const STATE = new WeakMap();
/* the wingbeat: up, level, down (primaries spread), level; between beats a glide of a second or so */
const idn = h => typeof (h && h.id) === 'number' ? h.id : String((h && h.id) || '').length*7;      /* (a town's walkers are keyed by a string, h_Wren)*/
const flap = (now, h) => (now*.6 + idn(h)*.13) % 2.2 < 1 ? 'glide' : ['up', 'glide', 'down', 'glide'][Math.floor((now*9) % 4)];
const lerp = (a, b, k) => a + (b - a)*k;
export function drawMira(g, run, h, x, y, now, S){
  const key = run.d || run;      /* (a town or the Quarter hands a new frame object each frame: kept by its map) */
  let M = STATE.get(h); if (!M || M.run !== key){ M = {run: key, x: 0, y: 0, z: 24, mode: 'perch', t0: now, last: now, still: 0, dive: null}; STATE.set(h, M); }
  const dt = Math.max(0, Math.min(.1, now - M.last)); M.last = now;
  const moving = M.hx != null && Math.hypot(h.x - M.hx, h.y - M.hy) > .004, fight = !!run.inFight, fc = h.facing || 1; M.hx = h.x; M.hy = h.y;      /* (by where she stands, never the screen: the camera moves) */
  if (moving) M.walkT = now; const walking = M.walkT != null && now - M.walkT < .4;
  M.still = walking || fight ? 0 : M.still + dt;
  for (const e of run.events || []) if (e.type === 'founder' && e.id === h.id && (e.m === 'dive' || e.m === 'saving') && e.fid != null && M.ev !== e){ M.ev = e; M.dive = {fid: e.fid, t: 0, fast: e.m === 'saving'}; }
  let tx, ty, tz, pose, flip;
  if (M.dive){ const D0 = M.dive, f = run.foes.find(o => o.id === D0.fid); D0.t += dt; const fall = D0.fast ? .35 : .55, back = .7;
    if (!f || D0.t > fall + back){ M.dive = null; }
    else { const [fx0, fy0] = S(f.x, f.y), fx = fx0 - x, fy = fy0 - y, k = Math.min(1, D0.t/fall);      /* (all of her flight kept relative to Wren on the screen: the camera moves) */
      if (D0.t <= fall){ tx = lerp(M.x, fx, k*k); ty = lerp(M.y, fy, k*k); tz = lerp(M.z, 22, k); pose = 'stoop'; flip = fx < M.x; M.x = tx; M.y = ty; M.z = tz; }
      else { const r = (D0.t - fall)/back; tx = lerp(fx, 0, r); ty = lerp(fy, 0, r); tz = lerp(22, 48, Math.sin(r*Math.PI/2)); pose = flap(now*1.6, h); flip = fx > 0; M.x = tx; M.y = ty; M.z = tz; } } }
  if (!M.dive){
    if (M.still > 2.5){ tx = 4*fc; ty = 0; tz = 23; pose = 'perch'; flip = fc < 0; }      /* on Wren's shoulder */
    else { const r = fight ? 26 : 20, a = now*(fight ? .9 : 1.2) + idn(h), ahead = fight || !walking ? 0 : 24*fc;
      tx = ahead + Math.cos(a)*r; ty = Math.sin(a)*r*.45; tz = fight ? 52 : 40; flip = Math.sin(a) > 0 ? true : false; if (!fight && walking) flip = fc < 0;
      pose = flap(now, h); }
    const k = Math.min(1, dt*(pose === 'perch' ? 6 : 3)); M.x = lerp(M.x, tx, k); M.y = lerp(M.y, ty, k); M.z = lerp(M.z, tz, k);
    if (pose === 'perch'){ const far = Math.hypot(M.x - tx, M.y - ty) + Math.abs(M.z - tz); if (far > 3) pose = far < 14 ? 'flare' : flap(now, h); } }      /* (braking onto the shoulder, talons out) */
  // her shadow on the ground (the scene's one shadow colour), fainter and wider the higher she flies; none on the shoulder
  if (M.z > 26){ const a = Math.max(.06, .28 - M.z/300); g.fillStyle = `rgba(18,12,26,${a.toFixed(3)})`; g.beginPath(); g.ellipse(Math.round(x + M.x), Math.round(y + M.y), 5, 2, 0, 0, Math.PI*2); g.fill(); }
  drawPose(g, pose, flip, x + M.x, y + M.y - M.z + (pose === 'perch' ? 5 : 0)); M.sx = x; M.sy = y;
  return M; }
/* where she is on screen (the cry of the Saving Shot is drawn there) */
export const miraAt = h => { const M = STATE.get(h); return M ? [M.sx + M.x, M.sy + M.y - M.z] : null; };
/* on the realm map (view/realmmap.js), where people are a few pixels tall: Mira a small dark-winged mark circling over
   the Company, wings beating now and then, her rufous tail catching the light */
export function drawMiraTiny(g, x, y, t){ const a = t*1.3, cx = Math.round(x + Math.cos(a)*9), cy = Math.round(y - 12 + Math.sin(a)*3), up = (t*.5 % 2) < 1 && Math.floor(t*6) % 2;
  g.fillStyle = 'rgba(18,12,26,.25)'; g.fillRect(cx - 1, Math.round(y + 2 + Math.sin(a)*3), 3, 1);
  g.fillStyle = '#4a2c1c'; for (const [dx, dy] of up ? [[-3, -1], [-2, -1], [-1, 0], [1, 0], [2, -1], [3, -1]] : [[-3, 0], [-2, 0], [-1, 0], [1, 0], [2, 0], [3, 0]]) g.fillRect(cx + dx, cy + dy, 1, 1);
  g.fillStyle = '#b07a44'; g.fillRect(cx, cy, 1, 1); g.fillStyle = '#c0542e'; g.fillRect(cx + (Math.cos(a) > 0 ? -1 : 1)*0, cy + 1, 1, 1); }
