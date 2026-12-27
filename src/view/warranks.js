/* The war's soldiers as people (iq-m5-452): view only, no strength, order or place of the sim's changed.
   Every figure is the war sheets' own still cut into a short strip of stances, by hand-placed rows (a breath, a head turned
   either way, the weight on one side, the shield shifted, four steps, a blow drawn back and struck, bent to work, down on
   one knee), so a rank is never one stamp many times over. A company's figures keep an uneven line and their own places as
   others fall, walk to where the company goes with a foot set down for the ground they cover, and in a lull the last of
   them work: the stakes mended, stones and timber hauled up, water carried along the rank, the hurt borne back, while the
   crows come down and the next wave gathers far off on the ways it will take. All inside the figures the field had (WV.figs). */
import { hashSeed } from '../sim/rng.js';

export const RANKS = {step: .36, ease: 3.2, run: 3.4, back: 14, stagger: .5, jit: .11, bow: .22, slot: 3.4,
  crows: 12, ghosts: 56, haste: 2.4, work: {near: 6, stay: 5, pace: 1.15}};
export const rnd = (...a) => (hashSeed('ranks', ...a) % 10007)/10007;

/* ------------------------------------------------------------ the stances: [lean of the top in px, sink of the top in px, head turn, left foot dx, right foot dx, left lift, right lift, knee] */
export const POSE = {stand: [0, 0, 0], breath: [0, 1, 0], left: [0, 0, -1], right: [0, 0, 1], weight: [-1, 1, 0], shift: [2, 0, 0],
  s1: [1, 1, 0, 3, -3], s2: [1, 0, 0, 0, 0, 0, 2], s3: [1, 1, 0, -3, 3], s4: [1, 0, 0, 0, 0, 2, 0],
  wind: [-3, 0, 0], blow: [4, 2, 0, 1, 0], bend: [5, 5, 0, 1, -1], kneel: [0, 0, 0, 0, 0, 0, 0, 1]};
const NAMES = Object.keys(POSE), IX = Object.fromEntries(NAMES.map((n, i) => [n, i])), PAD = 6;
const STRIPS = new WeakMap();
const mk = (w, h) => typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), {width: w, height: h});      // (drawlint: one strip a still, cut once and kept with it in STRIPS)
/* one figure's strip, cut once from its still */
export function strip(img){ let c = STRIPS.get(img); if (c) return c; const w = img.width, h = img.height, fw = w + PAD*2; c = mk(fw*NAMES.length, h); c.fw = fw; const q = c.getContext('2d');
  const hip = Math.round(h*.66), neck = Math.round(h*.27), mid = Math.round(w/2);
  NAMES.forEach((nm, n) => { const [lean = 0, sink = 0, head = 0, la = 0, ra = 0, ll = 0, rl = 0, knee = 0] = POSE[nm], X = n*fw + PAD, cut = knee ? Math.round((h - hip)*.55) : 0;
    /* the legs first, each half on its own foot: the foot at its place, the hip where the body is */
    const legs = h - hip - cut;
    for (let y = 0; y < legs; y++){ const k = (y + 1)/legs, sy = Math.min(h - 1, knee ? hip + Math.round(y*(h - hip)/legs) : hip + y);
      for (const [sx, sw, dx, up] of [[0, mid, la, ll], [mid, w - mid, ra, rl]]) if (hip + cut + y - up >= hip + cut - 1) q.drawImage(img, sx, sy, sw, 1, X + sx + Math.round(dx*k), hip + cut + y - (k > .3 ? up : 0), sw, 1); }
    /* then the body over them, row by row: leaned from the hip, sunk evenly, the head turned */
    for (let y = hip + cut; y >= sink + cut; y--){ const t = (hip + cut - y)/Math.max(1, hip - sink), sy = Math.round(hip*(1 - t)); q.drawImage(img, 0, Math.max(0, sy), w, 1, X + Math.round(lean*t) + (sy < neck ? head : 0), y, w, 1); } });
  STRIPS.set(img, c); return c; }
export const poseAt = (img, nm) => { const c = strip(img); return [c, IX[nm]*c.fw, c.fw, PAD]; };

/* ------------------------------------------------------------ a rank's places: uneven, no two alike, a figure's own for as long as it stands */
export function place(C, i, cols, gap){ const row = Math.floor(i/cols), big = !!C.big, j = big ? 0 : RANKS.jit, s = C.id;
  const x = (i % cols - (cols - 1)/2 + (big ? 0 : (row % 2)*RANKS.stagger))*gap;
  return [x + (rnd(s, i, 1) - .5)*2*j, row*gap*.86 + (rnd(s, i, 2) - .5)*2*j + (big ? 0 : Math.sin(x*.7 + s)*RANKS.bow), row]; }

/* a stance for one who stands: a slow clock of each one's own, mostly still, now and then a look, a shift, a knee */
export function idlePose(id, t, rest){ const p = rnd(id, 5), n = t/RANKS.slot*(.8 + p*.5) + p*9, k = Math.floor(n), r = rnd(id, k), f = n - k;
  if (rest && rnd(id, 6) < .36) return f < .12 && r < .3 ? 'left' : 'kneel';
  if (r < .16 && f < .6) return 'left'; if (r > .84 && f < .6) return 'right'; if (r > .62 && r < .74) return 'weight'; if (r > .5 && r < .58 && f < .4) return 'shift';
  return Math.sin(t*(1.5 + p*.5) + p*20) > .35 ? 'breath' : 'stand'; }
/* a blow's beat for one in the front of a fight */
export function fightPose(id, t){ const f = (t*(.75 + rnd(id, 7)*.3) + rnd(id, 8)*3) % 1; return f < .22 ? 'wind' : f < .4 ? 'blow' : f < .7 ? 'breath' : 'shift'; }
const WALK = ['s1', 's2', 's3', 's4'];
export const walkPose = (d, back) => { const k = Math.floor(d/RANKS.step*2) % 4; return WALK[back ? 3 - k : k]; };

/* one figure walked towards its place: eased, never faster than a run, its steps by the ground it covers */
export function walkTo(e, tx, ty, dt, fast){ if (e.wx == null || Math.hypot(tx - e.wx, ty - e.wy) > RANKS.back){ e.wx = tx; e.wy = ty; e.gone = 0; e.vx = 0; e.vy = 0; return 0; }
  const dx = tx - e.wx, dy = ty - e.wy, d = Math.hypot(dx, dy); if (d < .02 || dt <= 0){ e.vx = e.vy = 0; return 0; }
  const v = Math.min(fast || RANKS.run, d*RANKS.ease + .15), m = Math.min(d, v*dt); e.wx += dx/d*m; e.wy += dy/d*m; e.gone = (e.gone || 0) + m; e.vx = dx/d*v; e.vy = dy/d*v; return v; }

/* ------------------------------------------------------------ the lull's work: who does what (the last of a company), and where they are in it */
export const JOBS = ['mend', 'haul', 'water', 'timber', 'bearA', 'bearB', 'mend', 'haul', 'water', 'timber', 'mend', 'haul'];
export const jobOf = (C, i, m, line) => { const k = m - 1 - i; if (m < 5 || k >= JOBS.length || k >= Math.max(4, m*.5) || k >= m - 3 || C.side || C.big) return null; const j = JOBS[k];
  if (j[0] === 'b' && (C.pool > C.max*.92 || m < 9)) return null; return j === 'mend' && line === 2 ? 'water' : j; };
const trip = (t, A, B, stay) => { const L = Math.max(.1, Math.hypot(B[0] - A[0], B[1] - A[1])), T = L/RANKS.work.pace, c = T*2 + stay*2, u = ((t % c) + c) % c;
  const at = f => [A[0] + (B[0] - A[0])*f, A[1] + (B[1] - A[1])*f]; return u < T ? [...at(u/T), 'out'] : u < T + stay ? [...B, 'there'] : u < T*2 + stay ? [...at(1 - (u - T - stay)/T), 'home'] : [...A, 'back']; };
/* [x, y, what the hands do, what they carry] t seconds into the lull; wallY the works' line at x */
export function workAt(C, i, job, t, wallY){ const r = rnd(C.id, i, 9), r2 = rnd(C.id, i, 10), w0 = t < r*4 ? -1 : t + r2*13, N = RANKS.work, side = i % 2 ? 1 : -1; if (w0 < 0) return null;      /* (each their own way into the round, so nobody works in step) */
  if (job === 'mend'){ const k = Math.floor(w0/11), x = C.x + (rnd(C.id, i, k, 3) - .5)*9; return [x, wallY(x) + 1.05, 'mend', null]; }
  if (job === 'haul' || job === 'timber'){ const x = C.x + side*(1.5 + r*5.5), [a, b, s] = trip(w0, [x + side*(1 + r2*3), C.y + N.near + r2*4.5], [x, wallY(x) + 1.3], N.stay*.6); return [a, b, s === 'there' ? 'bend' : s === 'back' ? 'bend' : null, s === 'out' ? (job === 'haul' ? 'stone' : 'stakes') : null]; }
  if (job === 'water'){ const k = Math.floor(rnd(C.id, i, 13)*5), [a, b, s] = trip(w0, [C.x + side*7 + (r - .5)*4, C.y + N.near + r2*2.4], [C.x + (k - 2)*1.9 + r2, C.y + 3.4 + r*.8], N.stay*.7); return [a, b, s === 'there' ? 'bend' : null, s === 'home' ? null : 'pails']; }
  const lead = job === 'bearA', [a, b, s] = trip(t - rnd(C.id, 11)*3, [C.x - 5.5, C.y + 3.4], [C.x - 9 - rnd(C.id, 12)*3, C.y + 13], 2.5), o = lead ? 0 : -1;
  return [a + (lead ? -.28 : .28), b + o*1.15 + .5, null, lead ? (s === 'out' || s === 'there' ? 'hurt' : 'litter') : null]; }
/* what is carried, drawn at the hands: by the pixel, lit from the upper left */
const px = (g, x, y, z, r) => { for (const [a, b, w, h, c] of r){ g.fillStyle = c; g.fillRect(x + a*z, y + b*z, w*z, h*z); } };
export function drawCarried(g, k, x, y, z, bob){ y -= bob*z;
  if (k === 'stone') px(g, x, y, z, [[-6, -25, 11, 8, '#6d6a66'], [-5, -26, 8, 2, '#a5a29a'], [-6, -24, 3, 4, '#8e8b84'], [3, -23, 2, 6, '#4a4746'], [-4, -18, 8, 1, '#38353a']]);
  else if (k === 'stakes') px(g, x, y, z, [[-13, -31, 24, 2, '#8a6438'], [-15, -29, 25, 2, '#6d4c2a'], [-12, -27, 24, 2, '#55391f'], [10, -32, 3, 1, '#d8b27c'], [9, -29, 3, 1, '#c09a64'], [-5, -32, 2, 7, '#b8a070'], [4, -32, 2, 7, '#b8a070']]);
  else if (k === 'pails') px(g, x, y, z, [[-13, -28, 26, 2, '#6d4c2a'], [-13, -29, 26, 1, '#a07848'], [-13, -26, 1, 8, '#c8b48a'], [12, -26, 1, 8, '#c8b48a'], [-16, -18, 7, 7, '#7a5632'], [-16, -18, 2, 7, '#a07848'], [-15, -19, 5, 1, '#8fb4c4'], [-16, -14, 7, 1, '#3c3a40'], [9, -18, 7, 7, '#7a5632'], [9, -18, 2, 7, '#a07848'], [10, -19, 5, 1, '#8fb4c4'], [9, -14, 7, 1, '#3c3a40']]); }
/* a litter between its two bearers, from hand to hand, one of the hurt under a blanket on it or folded empty */
export function drawLitter(g, ax, ay, bx, by, z, hurt){ const n = 14, h = 15*z;
  for (const o of [-4, 4]) for (let i = 0; i <= n; i++){ const f = i/n; g.fillStyle = o < 0 ? '#9a7142' : '#5f4122'; g.fillRect(ax + (bx - ax)*f + o*z*.9, ay + (by - ay)*f - h + o*z*.35, 2.4*z, 1.6*z); }
  for (let i = 2; i <= n - 2; i++){ const f = i/n, x = ax + (bx - ax)*f, y = ay + (by - ay)*f - h; g.fillStyle = i % 3 ? '#cbbd9a' : '#b3a37e'; g.fillRect(x - 3.4*z, y - 1*z, 7.4*z, 2.4*z);
    if (hurt){ const b = i < 5 ? 3 : i < 10 ? 4.4 : 3.2; g.fillStyle = i < 4 ? '#c89a78' : i % 4 ? '#7a4a3c' : '#643a30'; g.fillRect(x - b*.7*z, y - b*z, b*1.5*z, b*z); if (i >= 4){ g.fillStyle = '#96604c'; g.fillRect(x - b*.7*z, y - b*z, b*.6*z, 1*z); } } } }

/* ------------------------------------------------------------ the crows, down among the fallen while it is quiet, up at the first horn */
export function crowAt(i, t, left){ const at = 3 + rnd(i, 21)*9, up = 3.2 - rnd(i, 22)*1.8; if (t < at) return null;
  const down = Math.min(1, (t - at)/2.4), off = left < up ? Math.min(1, (up - left)/2.2) : 0, f = off ? 1 - off : down; if (f <= 0) return null;
  const e = 1 - f, k = Math.floor(t*1.3 + i*3.7), hop = f === 1 && rnd(i, k) < .18, s = rnd(i, 23) < .5 ? -1 : 1;
  return {dx: s*e*e*13 + (f === 1 ? (rnd(i, Math.floor(k/5), 4) - .5)*1.6 : 0), dy: -e*5, h: e*e*120 + (hop ? 3 : 0), fly: e > .02, flap: Math.floor(t*9 + i) % 3, peck: f === 1 && rnd(i, k, 1) < .5, s: off ? s : -s}; }
export function drawCrow(g, x, y, z, c){ const f = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(x + (c.s > 0 ? a : -a - w)*z, y + (b - c.h)*z, w*z, h*z); };
  g.fillStyle = 'rgba(14,10,22,.3)'; g.fillRect(x - 3*z, y - .5*z, 7*z, 2*z);
  if (c.fly){ f(-3, -5, 7, 3, '#1b1a22'); f(4, -5, 2, 1, '#8a8478'); const w = c.flap; if (w === 0){ f(-1, -10, 2, 5, '#2c2a36'); f(1, -9, 2, 4, '#1b1a22'); } else if (w === 1){ f(-5, -6, 11, 2, '#2c2a36'); } else { f(-1, -3, 2, 4, '#2c2a36'); f(1, -3, 2, 3, '#1b1a22'); } return; }
  f(-4, -5, 7, 4, '#1b1a22'); f(-3, -5, 4, 1, '#3a3848'); f(-6, -4, 3, 2, '#15141a'); f(-1, -1, 1, 1, '#4a4038'); f(1, -1, 1, 1, '#4a4038');
  if (c.peck){ f(3, -4, 3, 2, '#1b1a22'); f(5, -2, 1, 2, '#8a8478'); } else { f(2, -8, 3, 3, '#1b1a22'); f(3, -8, 1, 1, '#3a3848'); f(5, -7, 2, 1, '#8a8478'); } }

/* ------------------------------------------------------------ the next wave, gathering far off on the ways it will take
   its companies in the order the sim will send them (war.js spawnWave: company n on way (n + wave)), the first on each way only,
   come up by twos and threes through the lull and stood waiting where the way begins */
export function gathering(W, waves, t, lull){ const wi = (W.wave == null ? -1 : W.wave) + 1, V = waves[wi], ways = W.F.ways, out = []; if (!V || !ways.length) return out; let n = 0;
  for (const [kind, count] of V.mix) for (let i = 0; i < count; i++, n++){ if (n >= ways.length || kind === 'drake' || kind === 'siege') continue; const way = ways[(n + wi) % ways.length], big = kind === 'wyrmling', m = big ? 3 : Math.min(18, Math.floor(RANKS.ghosts/ways.length));
    const C = {id: 'g' + wi + ':' + n, kind, side: 1, big, x: way.pts[0][0], y: 6.5, way: ways.indexOf(way), face: 1, state: 'come', tgt: null}, cols = Math.ceil(Math.sqrt(m*2));
    for (let j = 0; j < m; j++){ const [px, py] = place(C, j, cols, big ? 3 : 1.1), at = 4 + rnd(C.id, j)*(lull*.62), f = Math.min(1, Math.max(0, (t - at)/6)); if (f <= 0) continue; out.push({C, i: j, x: C.x + px, y: C.y - py - (1 - f)*9}); } }
  return out; }
