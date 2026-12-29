/* The new land as the realm map paints it (the wider map, the owner's "1" of 28 Dec): the shore west and south of the
   older land, its six countries' grounds and scenery, the cloud over what isn't open yet, and the borders' wander.
   View only; what each country is, when it opens and its roads are src/sim/newlands.js. Read by view/realmmap.js. */
import { LANDS, SHORE, ISLES, LAND_ROADS } from '../sim/newlands.js';
import { NODES, SITES } from '../sim/realm.js';
import { PLACES, LAND_PLACES } from '../sim/world.js';
import { SIGHTS } from '../sim/sights.js';
import { roadLine } from '../sim/roadline.js';

/* the grounds the new countries bring, after the map's own (view/realmmap.js KINDS); 'cloud' is a country not open yet */
export const NEW_KINDS = ['chalk', 'red', 'steps', 'jungle', 'cloud'];
export const NEW_AMP = {chalk: .8, red: 1.2, steps: .5, jungle: .7, cloud: 0};      // (how much each rolls: the map's own table)
/* WARP: how far a border wanders in map pixels (peak), over what length; clear of a place or a dungeon so none stands on
   strange ground. COVER: the cloud past the older land's edge and back from the shore */
export const WARP = {amp: 1150, len: 300, place: [60, 170], site: [34, 100]}, COVER = {inland: [30, 150], shore: [70, 190], isle: [16, 60], solid: .42};

const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a)/(b - a))); return t*t*(3 - 2*t); };
const seg2 = (x, y, a, b, c, d) => { const dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((x - a)*dx + (y - b)*dy)/(dx*dx + dy*dy || 1))); return Math.hypot(x - a - dx*t, y - b - dy*t); };
const inShore = (x, y) => { let c = false; for (let i = 0, j = SHORE.length - 1; i < SHORE.length; j = i++){ const [a, b] = SHORE[i], [d, e] = SHORE[j]; if ((b > y) !== (e > y) && x < (d - a)*(y - b)/(e - b) + a) c = !c; } return c; };
/* how far inside the shore a point lies (minus: out to sea) */
const shoreD = (x, y) => { let m = 1e9; for (let i = 0, j = SHORE.length - 1; i < SHORE.length; j = i++){ const [a, b] = SHORE[i], [c, d] = SHORE[j]; if (a === 6000 || c === 6000 || Math.min(b, d) - 420 > y || Math.max(b, d) + 420 < y) continue; const q = seg2(x, y, a, b, c, d); if (q < m) m = q; } return inShore(x, y) ? m : -m; };
const isleE = (x, y) => { let e = -9; for (const [a, b, rx, ry] of ISLES) e = Math.max(e, 1 - Math.hypot((x - a)/rx, (y - b)/ry)); return e; };
const isleD = (x, y) => { let q = -1e9; for (const [a, b, rx, ry] of ISLES) q = Math.max(q, (1 - Math.hypot((x - a)/rx, (y - b)/ry))*Math.min(rx, ry)); return q; };
const SEATS = []; for (const id in LANDS) if (id !== 'isles') for (const [x, y, r] of LANDS[id].at) SEATS.push([id, x, y, r]);

/* the ground a land holds whatever its border does: round its own places, dungeons, sights and roads, so none of them ever
   lies in a neighbour's country or under its cloud (HOLD: the whole pull within, none past); on a 32-pixel lattice */
const HOLD = [70, 210]; let held = null;
const holds = () => { if (held) return held; held = new Map();
  const at = (id, x, y) => { for (let j = Math.ceil((y - HOLD[1])/32); j*32 <= y + HOLD[1]; j++) for (let i = Math.ceil((x - HOLD[1])/32); i*32 <= x + HOLD[1]; i++){ const f = 1 - ss(HOLD[0], HOLD[1], Math.hypot(i*32 - x, j*32 - y)); if (f <= 0) continue;
    const k = (j + 512)*4096 + i + 512, v = held.get(k); if (!v || f > v[1]) held.set(k, [id, f]); } };
  for (const s of [...SITES, ...SIGHTS]) if (s.land && LANDS[s.land] && !s.gone) at(s.land, s.x, s.y);
  for (const P of LAND_PLACES) at(P.land, ...NODES[P.node]);
  for (const [way, lands] of LAND_ROADS) if (lands.every(k => LANDS[k].built)) for (let i = 0; i + 1 < way.length; i++){ let q = null; const L = roadLine(way[i], way[i + 1]); L.forEach((p, j) => { if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 48) at(lands[j*3 < L.length*2 ? 0 : lands.length - 1], (q = p)[0], p[1]); }); }
  return held; };
/* the shape for one realm's noise `n` (view/realmmap.js World) */
export function newShape(n){
  const open = new Set();      // the lands open now (setOpen)
  /* the older land's own edge: it wanders, and never passes an older place (none stands west of x 200 or south of y 3390) */
  const west = (x, y) => -190 + 235*Math.tanh((n(x/500 + 3.7, y/330, 4) - .5)*6) + (n(x/38, y/38 + 9, 2) - .5)*46;
  const south = (x, y) => 3500 + 105*Math.tanh((n(x/260 + 1.3, y/400 + 8.1, 4) - .5)*6) + (n(x/38 + 40, y/38, 2) - .5)*30;
  const past = (x, y) => y < -1640 && y < -1720 + (n(x/70 + 5, y/70 + 2, 3) - .5)*110 ? 1 : x < 260 || y > 3370 ? Math.max(west(x, y) - x, y - south(x, y)) : -200;      // (above 0: new land or its sea)
  const isOld = (x, y) => past(x, y) <= 0;
  const fray = (x, y) => [x + (n(x/95 + 7, y/95 + 60, 4) - .5)*230, y + (n(x/95 + 90, y/95 + 11, 4) - .5)*230];
  /* the wild ground up the north's west side: the north's own countries run on over it, nothing opens there */
  const wild = (wx, wy) => Math.min(-70 - wy, wx + 470);
  /* which country a point belongs to, and by how much over the next one */
  let margin = 0, second = null;
  const own = {}, ownAt = (x, y) => { const H = holds(); x += (n(x/64 + 13, y/64 + 71, 2) - .5)*96; y += (n(x/64 + 55, y/64 + 23, 2) - .5)*96; const u = x/32, v = y/32, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j; for (const k in own) own[k] = 0;
    for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++){ const h = H.get((j + b + 512)*4096 + i + a + 512); if (h) own[h[0]] = (own[h[0]] || 0) + h[1]*(a ? fu : 1 - fu)*(b ? fv : 1 - fv); } };
  const region = (x0, y0) => { if (y0 > 4300){ margin = 1; return 'isles'; }
    const x = x0 + (n(x0/330 + 41, y0/330 + 5, 4) - .5)*1100, y = y0 + (n(x0/330 + 8, y0/330 + 77, 4) - .5)*1100; let b = null, bs = -9; margin = 9; second = null; ownAt(x0, y0);
    for (let k = 0; k < SEATS.length; k++){ const [id, a, c, r] = SEATS[k], dk = Math.hypot(x - a, y - c)/r, v = 1 - dk - (id === 'meres' ? Math.max(0, Math.hypot(x0 - a, y0 - c)/r - 1.15)*5 : 0) /* (no pocket of the Meres adrift in the Cloudsteps) */ + (n(x/260 + k*7, y/260 + 3, 4) - .5)*1.15 + (own[id] || 0)*3; if (id === b){ if (v > bs) bs = v; continue; }
      if (v > bs){ margin = v - bs; second = b; bs = v; b = id; } else if (bs - v < margin){ margin = bs - v; second = id; } }
    return b; };
  /* the ground at a point of the new land: null where the older land (or the wild ground) carries on */
  const kind = (x, y) => {
    if (isOld(x, y)) return null;
    const [wx, wy] = fray(x, y);
    if (y > 4300){ const e = isleE(wx, wy); if (e < 0) return 'sea'; if (e < .13) return 'sand'; const k = n(x/110 + 3, y/110 + 44, 3); return e > .68 && k > .5 ? 'peaks' : k > .68 ? 'hills' : 'jungle'; }
    const e = shoreD(wx, wy); if (e < 0) return 'sea';
    if (y < -1600 || wild(wx, wy) > 0) return e < 12 ? 'sand' : null;
    const r = region(x, y), a = n(x/130 + 11, y/130, 3), b = n(x/80 + 21, y/80 + 7, 3);
    if (e < 13 && r !== 'steps') return 'sand';
    if (r === 'downs') return a > .66 ? 'wood' : b < .4 ? 'farm' : 'chalk';
    if (r === 'sound') return e < 90 + a*120 && b > .44 ? 'marsh' : e < 46 ? 'sand' : a > .62 ? 'wood' : b > .66 ? 'chalk' : 'farm';
    if (r === 'meres'){ const w = n(x/105 + 71, y/105 + 31, 3); if (w > .5 && e > 120) return n(x/26 + 5, y/26 + 9, 2) > .77 ? 'pines' : 'sea'; return a > .5 ? 'pines' : b > .56 ? 'hills' : 'wood'; }
    return r === 'gorges' ? 'red' : 'steps'; };
  /* the cloud over a country not open yet, 0 to 1: none on the older land, at sea, along the shore (its coast shows from
     the start) or over the wild ground; it gives way to an open country over a ragged stretch */
  const heap = (x, y, l) => Math.abs(n(x/l + 17, y/l + 5, 1) - .5)*2, lobes = (x, y) => (n(x/230 + 61, y/230 + 33, 2) - .5)*2.2 + (heap(x, y, 104) - .45)*.9 + (heap(x, y, 41) - .45)*.6 + (heap(x, y, 17) - .45)*.16;      // (round heaps with creases between, big and small, so the bank's edge billows)
  const cover = (x, y) => { const p = past(x, y); if (p <= 0 || y < -1600) return 0; const [wx, wy] = fray(x, y), ed = lobes(x, y);
    if (y > 4300) return open.has('isles') ? 0 : ss(COVER.isle[0], COVER.isle[1], isleD(wx, wy) + ed*50);
    const e = shoreD(wx, wy); if (e < COVER.shore[0]*.5) return 0;
    let c = ss(COVER.inland[0], COVER.inland[1], p + ed*110)*ss(COVER.shore[0], COVER.shore[1], e + ed*130)*(1 - ss(-150, -10, wild(wx, wy) + ed*120)); if (c <= 0 || !open.size) return c;
    const r = region(x, y); if (open.has(r)) return 0; if (second && open.has(second)) c *= ss(0, .13, margin + ed*.06); return c; };
  /* how deep the sea runs, by its distance from the new shore (the older coast keeps its own reckoning) */
  const seaD = (x, y) => { if (y > 4300) return Math.max(4, Math.min(-shoreD(x, y), -isleD(x, y))); const e = shoreD(x, y); return e > 26 ? 22 : Math.max(4, Math.min(-e, -isleD(x, y))); };
  /* the borders' wander (the owner's rule: nothing straight cut): the point a border is judged by, pushed by a slow noise,
     and not at all beside a place or a dungeon; kept on a 16-pixel lattice; third, how free the point is of them, 0 to 1 */
  let keeps = null; const lat = new Map(), W2 = [0, 0, 0];
  const push = (i, j) => { const k = (j + 512)*4096 + i + 512; let v = lat.get(k); if (v) return v; const x = i*16, y = j*16;
    if (!keeps){ keeps = []; for (const s of SITES) if (!s.gone && !s.dyn) keeps.push([s.x, s.y, WARP.site]); for (const p of PLACES){ const q = NODES[p.node]; if (q && !p.dyn) keeps.push([q[0], q[1], WARP.place]); } }
    let f = 1; for (const [a, b, r] of keeps){ if (Math.abs(a - x) > r[1] || Math.abs(b - y) > r[1]) continue; f = Math.min(f, ss(r[0], r[1], Math.hypot(a - x, b - y))); }
    lat.set(k, v = [(n(x/WARP.len + 203, y/WARP.len + 11, 4) - .5)*WARP.amp*f, (n(x/WARP.len + 19, y/WARP.len + 307, 4) - .5)*WARP.amp*f, f]); return v; };
  const warp = (x, y) => { const u = x/16, v = y/16, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, a = push(i, j), b = push(i + 1, j), c = push(i, j + 1), d = push(i + 1, j + 1);
    for (let q = 0; q < 3; q++) W2[q] = (q ? q > 1 ? 0 : y : x) + (a[q]*(1 - fu) + b[q]*fu)*(1 - fv) + (c[q]*(1 - fu) + d[q]*fu)*fv; return W2; };
  return {open, isOld, past, kind, cover, seaD, warp, region: (x, y) => region(x, y),
    setOpen(ids){ const k = [...ids].join(','); if (k === [...open].join(',')) return false; open.clear(); for (const id of ids) open.add(id); return true; }};
}

/* the grounds' colours (a pixel): chalk's pale turf with its scars and sheep tracks, the red rock's strata cut by gorges,
   the high shelves' terraces each over a band of cliff, the islands' green */
const CHALK = [[118, 142, 74], [134, 158, 84], [150, 172, 96], [166, 184, 110]], RED = [[172, 88, 52], [190, 104, 60], [204, 124, 74], [182, 96, 62]], STEP = [[74, 118, 70], [86, 134, 76], [102, 150, 84], [120, 166, 96]], HIGH = [[196, 206, 222], [214, 222, 234], [230, 236, 244], [242, 246, 252]], JUNG = [[26, 66, 38], [34, 80, 42], [46, 96, 48], [66, 116, 54]];
/* the white figure on the hill over Dewpond (sim/downsigs.js scourOf): cut in strokes of chalk on the map's own ground,
   each part clean from its stage on, the rest a paler green under the grass. [stage, half width, points] in map pixels
   from FIGURE; figureAt gives 0 nothing, 1 grown over, 2 its edge, 3 clean chalk */
export const FIGURE = [-3452, 668];
const PARTS = [[1, 1.3, [[22, 47], [50, 50], [82, 44]]], [2, 4.6, [[9, 40], [24, 28], [54, 23], [84, 31], [104, 31]]], [2, 2.2, [[8, 38], [0, 33]]], [3, 2.8, [[92, 38], [112, 49], [131, 49]]], [3, 2.3, [[84, 41], [101, 57], [118, 60]]],
  [4, 3, [[14, 43], [2, 54], [-18, 57]]], [4, 2.4, [[24, 45], [13, 61], [-7, 68]]], [5, 4, [[104, 31], [120, 24], [131, 28]]], [6, 2.3, [[116, 21], [100, 10], [82, 7]]], [6, 1.9, [[121, 20], [109, 5], [94, -2]]]];
export function figureAt(px, py, stage){ const u = px - FIGURE[0], v = py - FIGURE[1]; if (u < -24 || u > 138 || v < -7 || v > 74) return 0; let out = 0;
  if (Math.hypot(u - 124, v - 24) < 1.3) return stage >= 5 ? 0 : 1;      // (its eye, left green)
  for (const [st, r, P] of PARTS) for (let i = 0; i + 1 < P.length; i++){ const [ax, ay] = P[i], bx = P[i + 1][0] - ax, by = P[i + 1][1] - ay, t = Math.max(0, Math.min(1, ((u - ax)*bx + (v - ay)*by)/(bx*bx + by*by))), D = Math.hypot(u - ax - bx*t, (v - ay - by*t)*1.15); if (D < r + .9) out = Math.max(out, stage < st ? 1 : D < r ? 3 : 2); }
  return out; }
const nearFigure = (x, y) => { const u = x - y - FIGURE[0], v = (x + y)/2 - FIGURE[1]; return u > -34 && u < 150 && v > -10 && v < 100; };
export function newGround(kind, n, x, y, px, py, k3, hsh, scour){
  if (kind === 'chalk'){ const F = figureAt(x - y, (x + y)/2, scour | 0); if (F) return F === 3 ? (k3 > 1 ? [250, 248, 238] : [238, 235, 222]) : F === 2 ? [150, 160, 118] : hsh(px, py, 84) < .55 ? [166, 180, 124] : CHALK[k3];
    const w0 = n(x/19 + 3, y/19 + 47, 2) - .5, w1 = n(x/17 + 71, y/17 + 5, 2) - .5, sc = n((x + w0*34)/46 + 81, (y + w1*34)/46 + 13, 3) + (n(x/6, y/6 + 31, 1) - .5)*.02, hs = hsh(px, py, 81), tr = Math.abs((n(x/60 + 9, y/60, 2)*22) % 1 - .5);
    return sc > .665 ? (k3 > 1 ? [236, 232, 216] : [214, 210, 192]) : sc > .645 ? [186, 192, 148] : tr < .06 ? [128, 146, 84] : hs < .03 ? [196, 200, 150] : CHALK[k3]; }
  if (kind === 'red'){ const hh = n(x/120 + 17, y/120 + 63, 4), cut = Math.abs(n(x/210 + 3, y/210 + 29, 3) - .5), hs = hsh(px, py, 83);
    if (cut < .012) return k3 > 1 ? [96, 128, 70] : [74, 106, 62]; if (cut < .02) return [84, 38, 30]; if (cut < .028) return [126, 58, 40]; if (hs < .03) return [116, 112, 62];
    const b = RED[Math.floor(hh*26) % 4], d = (k3 - 1.5)*7; return [b[0] + d, b[1] + d, b[2] + d]; }
  if (kind === 'steps'){ const hh = n(x/300 + 5, y/300 + 91, 3)*9 + n(x/40, y/40 + 7, 2)*.35, f = hh - Math.floor(hh);
    return f < .07 ? [66, 66, 82] : f < .15 ? (Math.floor(px/2) % 3 ? [104, 100, 112] : [90, 88, 102]) : f < .23 ? [132, 126, 134] : f < .26 ? [222, 226, 190] : hh > 5.6 ? HIGH[k3] : hsh(px, py, 85) < .02 ? [226, 196, 214] : STEP[k3]; }
  return JUNG[k3]; }
/* a cloud's top at a point: banks rolling at two sizes, lit from the screen's upper left, blue in its folds */
export const bankAt = (n, x, y) => n(x/64 + 301, y/64 + 77, 4) + .45*n(x/19 + 8, y/19 + 90, 2);
export function cloudCol(at, x, y){ const h = at(x, y), s = (h - at(x - 5, y + 2))*7 + (h - .72)*.9, t = Math.max(-1, Math.min(1, s));
  return t > 0 ? [206 + 34*t, 212 + 29*t, 224 + 22*t] : [206 + 44*t, 212 + 38*t, 224 + 26*t]; }

/* a palm of the islands, a bank's soft puff: each painted once */
const PALMS = {}, PUFFS = {}, cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };      /* (drawlint: each palm and puff is drawn once and kept in PALMS and PUFFS) */
export function palm(v, big){ const k = (v & 7) + (big ? 8 : 0); if (PALMS[k]) return PALMS[k]; const H = (big ? 15 : 11) + (v & 3), W = 17, c = cv(W, H + 5), g = c.getContext('2d'), P = (x, y, q) => { g.fillStyle = q; g.fillRect(x, y, 1, 1); }, ln = (v & 1) ? 1 : -1;
  for (let y = 0; y < H; y++){ const x = 8 + Math.round(ln*(1 - y/H)*(1 - y/H)*3); P(x, 4 + y, y % 3 ? '#8a6a44' : '#6a4e32'); if (y > H*.5) P(x + 1, 4 + y, '#5c442c'); }
  const tx = 8 + ln*3; for (const [dx, dy, L] of [[-1, .15, 6], [1, .15, 6], [-1, .75, 5], [1, .75, 5], [-.6, -.5, 4], [.6, -.5, 4], [0, .9, 4]]) for (let i = 0; i <= L; i++){ const x = Math.round(tx + dx*i), y = Math.round(5 + dy*i*.5 + i*i*.09); if (x < 0 || x >= W || y < 0) continue; P(x, y, i < 2 ? '#2f5a2c' : dy < 0 ? '#7fae4c' : '#4f8a3a'); if (i > 1 && i < L) P(x, y + 1, '#2a4e2a'); }
  return PALMS[k] = {c, ax: 8, ay: H + 4, w: W, h: H + 5}; }
export function puff(v){ const k = ((v % 24) + 24) % 24; if (PUFFS[k]) return PUFFS[k]; const Z = [1, 1.6, 2.4][k >> 3], q0 = k & 7, W = Math.ceil(38*Z), H = Math.ceil(21*Z), c = cv(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), D = im.data, L = [], N = 5 + (k >> 3)*3, base = 15*Z;
  const R = i => { const f = Math.sin((k + 1)*127.1 + i*311.7)*43758.5; return f - Math.floor(f); };
  for (let q = 0; q < N; q++){ const t = N > 1 ? q/(N - 1) : .5, m = Math.sin(t*Math.PI), r = (3.6 + m*3.4*(.6 + R(q)*.7))*Z; L.push([(6 + t*26 + (R(q + 20) - .5)*4)*Z, base - r*(.55 + R(q + 40)*.5) - m*R(q + 60)*4*Z, r]); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ let e = 9, lx = 0, ly = 0; for (const [a, b, r] of L){ const d = Math.hypot(x - a, (y - b)*1.12)/r; if (d < e){ e = d; lx = (x - a)/r; ly = (y - b)/r; } }
    if (e > 1) continue; const l = -lx*.45 - ly*.9, i = (y*W + x)*4, a = Math.min(1, (1 - e)*3.2)*Math.max(0, Math.min(1, (base + 3 - y)/(5*Z))), s = l > .45 ? 1 : l > .05 ? .55 : l > -.35 ? .15 : -.2; if (a <= 0) continue;
    D[i] = s > 0 ? 210 + 38*s : 210 + 60*s; D[i + 1] = s > 0 ? 216 + 32*s : 216 + 52*s; D[i + 2] = s > 0 ? 227 + 24*s : 227 + 36*s; D[i + 3] = 235*a; }
  g.putImageData(im, 0, 0); return PUFFS[k] = {c, ax: W >> 1, ay: Math.round(base), w: W, h: H}; }

/* the rivers of the new land: [width at the head, at the mouth, its course] */
export const LAND_RIVERS = [
  [3, 7, [[-1900, 640], [-1560, 1020], [-1160, 1330], [-800, 1700], [-560, 2100], [-240, 2480], [-260, 2900], [-60, 3260], [60, 3620], [330, 3900], [420, 4160]]],
  [3, 6, [[-2120, 900], [-2180, 1500], [-2420, 1960], [-2240, 2420], [-2380, 2900], [-2180, 3260], [-2380, 3620]]]
];
/* the same, bent between their waypoints into short pieces [x1, y1, x2, y2, half width], each run on until it meets the sea */
export function landRivers(n, isSea){ const out = []; LAND_RIVERS.forEach(([w0, w1, P], r) => { let total = 0, done = 0; for (let i = 0; i + 1 < P.length; i++) total += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
  let px = P[0][0], py = P[0][1]; for (let i = 0; i + 1 < P.length; i++){ const [a, b] = P[i], [c, d] = P[i + 1], L = Math.hypot(c - a, d - b), N = Math.round(L/16);
    for (let k = 1; k <= N; k++){ const f = k/N, m = Math.sin(f*Math.PI), s = done + L*f, o = (Math.sin(s/58 + r*2)*17 + (n(s/130, r*9 + 3, 3) - .5)*90)*m, x = a + (c - a)*f - (d - b)/L*o, y = b + (d - b)*f + (c - a)/L*o; out.push([px, py, x, y, w0 + (w1 - w0)*s/total]); px = x; py = y; if (i + 2 === P.length && isSea(x, y)) return; } done += L; }
  const [a, b] = P[P.length - 2], [c, d] = P[P.length - 1], L = Math.hypot(c - a, d - b); for (let k = 1; k <= 24 && !isSea(px, py); k++){ const o = Math.sin(k*.7)*7, x = px + (c - a)/L*15 - (d - b)/L*o, y = py + (d - b)/L*15 + (c - a)/L*o; out.push([px, py, x, y, w1]); px = x; py = y; } });
  return out; }

/* the scenery on one 7-pixel cell of new ground: true when it placed something or this ground is its own */
export function newScenery(o){ const {kind, x, y, h, h3, v, d, reg, place, n, A, NA, TREE, copse, shrubAt, flowers} = o;
  if (kind === 'cloud'){ const rim = o.cov < .93; if (h < (rim ? .2 : .014)){ const h3 = h*7919 % 1, z = rim ? (h3 < .55 ? 0 : h3 < .88 ? 1 : 2) : h3 < .3 ? 0 : h3 < .65 ? 1 : 2; place(x, y, puff(z*8 + ((v + Math.floor(h*900)) & 7))); } return true; }      // (heaped along the rim, a few great ones on the bank)
  if (kind === 'chalk'){ if (nearFigure(x, y)) return true; if (copse(x, y) > .6 && h < .32) place(x, y, TREE[h3 < .7 ? 'broad' : 'oak'](h < .12 ? 2 : 1, v, x, y, h3, reg)); else if (h < .016) place(x, y, A.hill(v, 2), x + y - 6); else if (h < .05 && flowers) place(x, y, A.flowers(v)); else if (h < .062) place(x, y, A.rock(0, v, false)); else if (h < .09) place(x, y, shrubAt(h3, v, false)); return true; }
  if (kind === 'red'){ const mz = n(x/150 + 5, y/150 + 9, 3), cut = Math.abs(n(x/210 + 3, y/210 + 29, 3) - .5); if (cut < .013){ if (h < .5) place(x, y, h3 < .6 ? palm(v, false) : A.bush(1, v)); }
    else if (cut > .04 && mz > .5 && h < (mz > .6 ? .15 : .06)) place(x, y, NA.mesa(v, mz > .68 && h < .06 ? 2 : h3 < .5 ? 1 : 0), x + y + 6); else if (h < .05) place(x, y, NA.scrub(v)); else if (h < .06) place(x, y, NA.scree(v), x + y - 8); return true; }
  if (kind === 'steps'){ if (d > .55 && h < .4) place(x, y, A.pine(h < .14 ? 2 : h < .26 ? 1 : 0, 0, v, false)); else if (h < .035 && flowers) place(x, y, A.flowers(v)); else if (h < .05) place(x, y, A.rock(h3 < .4 ? 1 : 0, v, false)); else if (h < .07) place(x, y, TREE.blossom(h3 < .4 ? 1 : 0, v, x, y)); return true; }
  if (kind === 'jungle'){ if (h < .3) place(x, y, palm(v, h < .15)); else if (h < .72) place(x, y, TREE[h3 < .5 ? 'broad' : 'oak'](h < .5 ? 2 : 1, v, x, y, h3, reg)); else if (h < .85) place(x, y, A.bracken(4, v)); return true; }
  if (kind === 'sand' && y > 4300){ if (h < .1) place(x, y, palm(v, h < .05)); return true; }
  return false; }
