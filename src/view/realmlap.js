/* The realm map's water lapping at its banks, and its moored boats bobbing (iq-m5-209, the user's answer (8) of 11 Nov:
   "water laps gently at soft banks, and moored boats bob, in towns and on the realm map"). The banks themselves are baked
   with the ground (view/realmmap.js World.bake: the lit lip, the bank's shadow, the wet line); here only what moves:
     - along every river's and lake's waterline near the camera, short pale runs that come and go a wave's length at a
       time, reaching a pixel up the bank at their height (the waterline as the bake paints it: a river's at its own
       width from its course, a lake's on its own wobbling rim, World.lakeAt); never on the sea (it has its surf), a
       frozen mere, a fen's pools or under a bridge, a jetty or a slipway (drawn after, over it);
     - the rowing boat at each river landing (src/world/crossings.js mapLandings), drawn live instead of baked so it can
       ride a pixel up and down at its own pace, its line to the jetty's edge following it.
   The points are worked out once per chunk (192 map pixels) as it comes into view and kept with the world; a frame
   draws only the chunks on screen, a few fills of one-pixel rects. Whole pixels from map positions and the view clock
   (never the sim), so a pan moves it with the ground; with the system's reduce motion it stands still. Below the zoom
   RLAP.zoom it is left out (too small to read). Off with RLAP.on = false (the boats then baked still, as before). */
import { LAKES, NORTH_EDGE } from '../sim/world.js';
import { vessel, headOf } from './realmart.js';
import { stillWater } from './waterlap.js';

export const RLAP = {on: true, zoom: 1.25, step: 2, alpha: .75, speed: .85, k: .6, bob: .8, bobSpeed: 1.3};
const IX = (x, y) => x - y, IY = (x, y) => (x + y)/2;
const segDist = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)); return Math.hypot(x - x1 - t*dx, y - y1 - t*dy); };
const hsh = (a, b) => { const v = Math.sin(a*127.1 + b*311.7)*43758.5453; return v - Math.floor(v); };
const CACHE = new WeakMap();
/* a chunk's lap points: [x, y, ux, uy, k] in map pixels (the waterline, the way up the bank, a hash) */
export function chunkLap(Wd, X0, Y0, CH){
  let M = CACHE.get(Wd); if (!M){ M = new Map(); CACHE.set(Wd, M); } const key = X0 + ',' + Y0; let P = M.get(key); if (P) return P; P = []; M.set(key, P);
  const inC = (x, y) => x >= X0 && x < X0 + CH && y >= Y0 && y < Y0 + CH;
  const segs = (Wd.rivers || []).filter(([x1, y1, x2, y2, w]) => Math.max(x1, x2) + w + 4 > X0 && Math.min(x1, x2) - w - 4 < X0 + CH && Math.max(y1, y2) + w + 4 > Y0 && Math.min(y1, y2) - w - 4 < Y0 + CH);
  const near = segs.length ? (Wd.rivers || []).filter(([x1, y1, x2, y2, w]) => Math.max(x1, x2) + w + 12 > X0 && Math.min(x1, x2) - w - 12 < X0 + CH && Math.max(y1, y2) + w + 12 > Y0 && Math.min(y1, y2) - w - 12 < Y0 + CH) : [];
  const wetBy = (x, y) => { let m = 99; for (const [x1, y1, x2, y2, w] of near){ const d = segDist(x, y, x1, y1, x2, y2) - w; if (d < m) m = d; } return m; };      // (as the bake picks a pixel's river: the least distance past its width)
  const dryLand = (x, y) => Wd.kindAt(x, y) !== 'sea' && Wd.lakeAt(x, y) >= 1;
  // the rivers: both waterlines of each stretch, a point every RLAP.step map pixels
  for (const [x1, y1, x2, y2, w] of segs){ const L = Math.hypot(x2 - x1, y2 - y1); if (L < .5) continue; const ux = (x2 - x1)/L, uy = (y2 - y1)/L;
    for (let s = RLAP.step/2; s < L; s += RLAP.step) for (const sd of [-1, 1]){ const nx = -uy*sd, ny = ux*sd, x = x1 + ux*s + nx*(w - .5), y = y1 + uy*s + ny*(w - .5);
      if (!inC(x, y)) continue; const m = wetBy(x, y); if (m > -.15 || m < -.9) continue;      // (inside the water, at this stretch's own edge: not where another stretch's water runs on)
      if (wetBy(x + nx*1.6, y + ny*1.6) <= 0 || !dryLand(x, y) || !dryLand(x + nx*2, y + ny*2)) continue;      // (a bank of earth beyond it: not a confluence, a lake or the sea)
      P.push([x, y, nx, ny, hsh(Math.round(x), Math.round(y))]); } }
  // the lakes: round each rim, the wobbling waterline (World.lakeAt's .88, as the bake paints the bank past it)
  for (const [lx, ly, rx, ry] of LAKES){ if (lx + rx*1.3 < X0 || lx - rx*1.3 > X0 + CH || ly + ry*1.3 < Y0 || ly - ry*1.3 > Y0 + CH) continue;
    const per = Math.PI*2*Math.sqrt((rx*rx + ry*ry)/2), n = Math.ceil(per/RLAP.step), inner = .88 - .5/Math.min(rx, ry);
    for (let k = 0; k < n; k++){ const a = (k + .5)/n*Math.PI*2, cx = Math.cos(a)*rx, cy = Math.sin(a)*ry;
      let lo = .55, hi = null; for (let r = .6; r <= 1.3; r += .05){ if (Wd.lakeAt(lx + cx*r, ly + cy*r) >= inner){ hi = r; break; } lo = r; }
      if (hi == null) continue; for (let it = 0; it < 6; it++){ const r = (lo + hi)/2; if (Wd.lakeAt(lx + cx*r, ly + cy*r) < inner) lo = r; else hi = r; }
      const x = lx + cx*lo, y = ly + cy*lo; if (!inC(x, y) || y < NORTH_EDGE || Wd.kindAt(x, y) === 'sea') continue;      // (the Rimefields' mere lies frozen)
      const gx = cx/(rx*rx), gy = cy/(ry*ry), gl = Math.hypot(gx, gy) || 1; P.push([x, y, gx/gl, gy/gl, hsh(Math.round(x), Math.round(y))]); } }
  return P; }
const BINS = 5, BUCK = Array.from({length: BINS}, () => []);
const lapAt = (p, t) => .5 + .5*Math.sin(t*RLAP.speed + p[0]*.55 + p[1]*.35 + 2.2*Math.sin(p[0]*.11 + p[1]*.07));
/* the lap on the realm map: the chunks in view (from World.chunk: X0, Y0), the view's offset, its size, the zoom */
export function drawRealmLap(c, Wd, chunks, ox, oy, vw, vh, z, now, CH){
  if (!RLAP.on || z < RLAP.zoom) return; const t = stillWater() ? 0 : now, k0 = RLAP.k; for (const b of BUCK) b.length = 0;
  for (const ch of chunks){ if (!ch) continue; const P = chunkLap(Wd, ch.X0, ch.Y0, CH);
    for (const p of P){ const sx = Math.round(IX(p[0], p[1]) - ox), sy = Math.round(IY(p[0], p[1]) - oy); if (sx < -2 || sx > vw + 2 || sy < -2 || sy > vh + 2) continue;
      const w = lapAt(p, t); if (w <= k0) continue; const q = (w - k0)/(1 - k0), bin = Math.min(BINS - 1, Math.floor(q*BINS));
      let x = sx, y = sy; if (q > .8){ x += Math.round(IX(p[2], p[3])); y += Math.round(IY(p[2], p[3])); }      // at its height, a pixel up the bank
      BUCK[bin].push(x, y, p[4] > .6 ? 2 : 1); } }
  for (let b = 0; b < BINS; b++){ const L = BUCK[b]; if (!L.length) continue; c.fillStyle = `rgba(206,224,236,${(RLAP.alpha*(b + 1)/BINS).toFixed(3)})`; c.beginPath();
    for (let i = 0; i < L.length; i += 3) c.rect(L[i], L[i + 1], L[i + 2], 1); c.fill(); } }
/* the rowing boat at a landing: where it lies (as it was baked, police: rowInRiver), the jetty's edge its line is made
   fast to, and whether it lies in front of the jetty (drawn after the chunks' standing things) */
export function landingBoat(L){ const bt = Math.max(4.6, L.len*.6), bx = L.x + L.ux*bt - L.uy*5, by = L.y + L.uy*bt + L.ux*5;
  return {x: bx, y: by, s: vessel('rowboat', L.len, headOf(L.ux, L.uy)), tie: [L.x + L.ux*bt - L.uy*3, L.y + L.uy*bt + L.ux*3], front: bx + by > L.x + L.y + (L.ux + L.uy)*L.len/2, k: hsh(Math.round(bx), Math.round(by))}; }
export function rowBob(B, now){ if (!RLAP.bob || stillWater()) return 0; return Math.round(Math.sin(now*RLAP.bobSpeed*(.8 + .4*B.k) + B.k*6.283)*RLAP.bob); }
/* the landings' boats in view, behind (front false) or in front of (front true) the jetties */
export function drawLandingBoats(c, Wd, ox, oy, vw, vh, now, front){
  if (!RLAP.on) return; const B = Wd._lapBoats || (Wd._lapBoats = (Wd.landings || []).map(landingBoat));
  for (const b of B){ if (b.front !== front) continue; const sx = Math.round(IX(b.x, b.y) - ox), sy = Math.round(IY(b.x, b.y) - oy); if (sx < -20 || sx > vw + 20 || sy < -20 || sy > vh + 20) continue;
    const bob = rowBob(b, now), s = b.s; c.drawImage(s.c, Math.round(sx - s.ax), Math.round(sy - s.ay) + bob);
    // its line: from the bow up to the jetty's edge, a pixel of rope sagging between
    const tx = Math.round(IX(b.tie[0], b.tie[1]) - ox), ty = Math.round(IY(b.tie[0], b.tie[1]) - oy) - 3, bx = sx, by = sy - 2 + bob, n = Math.max(Math.abs(tx - bx), Math.abs(ty - by));
    c.fillStyle = 'rgba(58,40,24,.85)'; for (let i = 1; i < n; i++){ const f = i/n; c.fillRect(Math.round(bx + (tx - bx)*f), Math.round(by + (ty - by)*f + Math.sin(f*Math.PI)*.8), 1, 1); } } }
