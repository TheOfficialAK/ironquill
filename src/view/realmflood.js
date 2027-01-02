/* The river in flood on the realm map (the user's pick 22; the rules sim/flood.js, the towns view/floodtown.js): brown
   water out over the low ground on both banks, widest at the crest and thinning away up and down the river, its shore
   ragged by the lie of the land, going round the knolls; behind it the silt it left, drying away. Laid between the
   map's ground and what stands on it (view/realmmap.js draws it where the lap is drawn), so trees and houses stand in
   the water and the bridges go over it. What moves: pale streaks and drift going down on the current.
   Painted in tiles of the map's own picture, one a frame, kept while the water there is as it was and let go with the
   flood. View only. */
import { floodRiver } from '../sim/flood.js';
import { NORTH_EDGE, RIVERS, COAST } from '../sim/world.js';
import { realmRivers, riverHalfAt, coastLine } from '../world/rules.js';

export const RFLOOD = {on: true, tw: 160, th: 112, keep: 30, wide: 17, drift: 46, speed: 7};
const hsh = (a, b, c) => { let h = (a*374761393 + b*668265263 + c*2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const sm = t => t*t*(3 - 2*t);
function nz(x, y, s){ const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j); return (hsh(i, j, s)*(1 - u) + hsh(i + 1, j, s)*u)*(1 - v) + (hsh(i, j + 1, s)*(1 - u) + hsh(i + 1, j + 1, s)*u)*v; }
/* how far past its bank the river can come at a map point, 0 to about 1.6: broad meadows and knolls it goes round */
const low = (x, y) => .12 + 1.25*nz(x/34, y/34, 5) + .45*nz(x/11, y/11, 6) - .35*nz(x/5, y/5, 9);
const BED = [[93, 85, 68], [78, 72, 58], [107, 98, 79]], WATER = [[121, 109, 85], [108, 98, 77], [134, 121, 95]], SHEEN = [[158, 170, 172], [190, 201, 200]], WET = [52, 48, 36], SILT = [[126, 108, 80], [114, 97, 71]];

/* the flood on the river's own course as the map draws it (bent to the land, src/world/rules.js realmRivers), its places
   kept in step by how far down the river they lie */
let VS = null; const len = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };
function flood(g){ const F = floodRiver(g, g.clock || 0); if (!F) return null; VS = VS || new Map(); let C = VS.get(F.name); if (!C){ const V = realmRivers(RIVERS, coastLine(COAST), 3400).find(r => r.name === F.name) || F.V; VS.set(F.name, C = {V, k: len(F.V.pts)/len(V.pts)}); }
  return {V: C.V, name: F.name, day: F.day, lvl: s => F.lvl(s*C.k), mud: s => F.mud(s*C.k)}; }

const TILES = new Map(); let KEY = '';
/* one tile of the overlay, or null when nothing of the flood is in it */
function paint(Wd, F, ti, tj){ const W = RFLOOD.tw, H = RFLOOD.th, X0 = ti*W, Y0 = tj*H, cs = [[0, 0], [W, 0], [0, H], [W, H]].map(([a, b]) => [(X0 + a)/2 + Y0 + b, Y0 + b - (X0 + a)/2]);
  const x0 = Math.min(...cs.map(q => q[0])) - 40, x1 = Math.max(...cs.map(q => q[0])) + 40, y0 = Math.min(...cs.map(q => q[1])) - 40, y1 = Math.max(...cs.map(q => q[1])) + 40, P = F.V.pts, seg = []; let s = 0;
  for (let i = 1; i < P.length; i++){ const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay) || 1; if (Math.max(ax, bx) > x0 && Math.min(ax, bx) < x1 && Math.max(ay, by) > y0 && Math.min(ay, by) < y1) seg.push([ax, ay, bx, by, L, s, riverHalfAt(F.V, i - 1)]); s += L; }
  if (!seg.length) return null; if (!seg.some(q => F.lvl(q[5]) > .03 || F.lvl(q[5] + q[4]) > .03 || F.mud(q[5]) > .05 || F.mud(q[5] + q[4]) > .05)) return null;
  const C = document.createElement('canvas') /* (drawlint: kept in TILES, painted anew only as the water moves on) */; C.width = W; C.height = H; const g = C.getContext('2d'), I = g.createImageData(W, H), D = I.data, reach = new Float32Array(W*H).fill(-99), mud = new Float32Array(W*H), bank = new Float32Array(W*H), SEA = new Map(); let any = false;
  const sea = (x, y) => { const k = Math.floor(x/4)*9001 + Math.floor(y/4); let v = SEA.get(k); if (v == null) SEA.set(k, v = Wd.kindAt(x, y) === 'sea' || y < NORTH_EDGE); return v; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ const X = X0 + i, Y = Y0 + j, x = X/2 + Y, y = Y - X/2; let d = 99, sa = 0, w = 0;
    for (const q of seg){ const dx = q[2] - q[0], dy = q[3] - q[1], t = Math.max(0, Math.min(1, ((x - q[0])*dx + (y - q[1])*dy)/(q[4]*q[4]))), e = Math.hypot(x - q[0] - t*dx, y - q[1] - t*dy) - q[6]; if (e < d){ d = e; sa = q[5] + t*q[4]; w = q[6]; } }
    if (d > 34 || sea(x, y)) continue; const l = F.lvl(sa), m = F.mud(sa), lw = Math.max(.05, low(x, y)), full = RFLOOD.wide*lw; any = any || l > 0 || m > 0;
    bank[j*W + i] = d; reach[j*W + i] = l > .02 ? Math.max(l*full, .6) - d : -99; if (m > .05) mud[j*W + i] = d > -.5 && d < full*.92 ? m*(1 - .45*d/Math.max(1, full)) : 0; }
  if (!any) return null;
  const set = (i, c, a) => { D[i*4] = c[0]; D[i*4 + 1] = c[1]; D[i*4 + 2] = c[2]; D[i*4 + 3] = a; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ const k = j*W + i, r = reach[k], X = X0 + i, Y = Y0 + j, x = X/2 + Y, y = Y - X/2;
    if (r > 0){ /* (the river's own bed dark and fast under it; out over the land it lies thin and brown, the fields showing through towards its edge; the sky on it in level strokes, in patches) */
      const n = nz(x/9 + y/26, y/9 - x/26, 12), d = bank[k] + 2.5*(nz(x/7, y/7, 31) - .5), bed = d < 0, q = Math.floor((X + (hsh(0, Y, 21)*40 | 0))/(4 + (hsh(1, Y, 22)*6 | 0))), v = hsh(q, Y, 23), f = nz(X/30, Y/9, 24), C = bed ? BED : WATER;
      if (r < .8) set(k, hsh(X >> 1, Y, 26) < .4 ? SHEEN[0] : WATER[1], 150);
      else if (v < .012 + Math.max(0, f - .5)*.9) set(k, SHEEN[v < (f - .55)*.3 ? 1 : 0], bed ? 200 : 225);
      else set(k, C[n > .6 ? 2 : n > .38 ? 0 : 1], bed ? 246 : Math.round(150 + 92*Math.min(1, r/9))); }
    else if (r > -1.3) set(k, WET, 150);
    else if (mud[k] > .05){ const n = nz(x/6, y/6, 14) + .3*hsh(X, Y, 15) - .15; if (n < .35 + mud[k]*.6) set(k, SILT[n < .4 ? 1 : 0], Math.round(215*Math.min(1, mud[k]*1.3))); } }
  g.putImageData(I, 0, 0); return C; }

/* the flood in view, laid on the map's ground; S a map point to the screen, ox/oy the view's corner in the picture */
export function drawRealmFlood(c, Wd, g, ox, oy, vw, vh, now){ if (!RFLOOD.on || !g || !g.realm) return; const F = flood(g);
  if (!F){ if (TILES.size) TILES.clear(); KEY = ''; return; }
  const hour = Math.floor((g.clock || 0)/75/2), key = `${g.realm.seed}:${F.day}`; if (key !== KEY){ KEY = key; TILES.clear(); }
  const W = RFLOOD.tw, H = RFLOOD.th, a0 = Math.floor(ox/W), a1 = Math.floor((ox + vw)/W), b0 = Math.floor(oy/H), b1 = Math.floor((oy + vh)/H), t0 = performance.now(); let first = true;
  for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++){ const k = a + ',' + b; let T = TILES.get(k);
    if ((!T || T.hour !== hour) && (first || !T && performance.now() - t0 < 6)){ first = false; T = {hour, C: paint(Wd, F, a, b)}; TILES.delete(k); TILES.set(k, T); for (const q of TILES.keys()){ if (TILES.size <= RFLOOD.keep) break; TILES.delete(q); } }
    if (T && T.C) c.drawImage(T.C, a*W - ox, b*H - oy); }
  /* what goes down on the current: pale streaks, now and then a tree or a barrel */
  const P = F.V.pts; let s = 0; for (let i = 1; i < P.length; i++){ const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay) || 1, sx = ax - ay - ox, sy = (ax + ay)/2 - oy, ex = bx - by - ox, ey = (bx + by)/2 - oy; const s0 = s; s += L;
    if (Math.max(sx, ex) < -60 || Math.min(sx, ex) > vw + 60 || Math.max(sy, ey) < -60 || Math.min(sy, ey) > vh + 60) continue; const ux = (bx - ax)/L, uy = (by - ay)/L;
    for (let n = Math.floor((s0 - now*RFLOOD.speed)/RFLOOD.drift*5); n < (s0 + L - now*RFLOOD.speed)/RFLOOD.drift*5; n++){ const at = n*RFLOOD.drift/5 + now*RFLOOD.speed + hsh(n, 3, 1)*6 - s0; if (at < 0 || at > L) continue; const l = F.lvl(s0 + at); if (l < .12) continue;
      const off = (hsh(n, 7, 2) - .5)*2*(3 + l*8), x = ax + ux*at - uy*off, y = ay + uy*at + ux*off; if (Math.abs(off) > 3 + l*RFLOOD.wide*low(x, y)*.8) continue; const X = Math.round(x - y - ox), Y = Math.round((x + y)/2 - oy), big = n % 5 === 0, dir = ux - uy > 0 ? 1 : -1, st = Math.abs(ux + uy) > Math.abs(ux - uy);
      if (big){ c.fillStyle = '#4a3a26'; if (st) c.fillRect(X, Y, 1, 3); else c.fillRect(X, Y, 4, 1); c.fillStyle = '#6a5638'; c.fillRect(X + (st ? 0 : dir > 0 ? 0 : 3), Y - 1, 1, 1); }
      else { c.fillStyle = 'rgba(206,214,210,.6)'; if (st) c.fillRect(X, Y, 1, 2); else c.fillRect(X, Y, 3, 1); } } } }

/* where the flood stands highest now, as a map point, for its name on the map; null when it is over */
export function crestPt(g){ const F = flood(g); if (!F) return null; let best = null, s = 0, top = .15; const P = F.V.pts;
  for (let i = 1; i < P.length; i++){ const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), l = F.lvl(s); if (l > top + .01){ top = l; best = P[i - 1]; } s += L; }
  return best ? {x: best[0], y: best[1], name: F.name} : null; }
