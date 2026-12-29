/* A* on the floor grid: 8-way moves without corner cutting, extra cost on known traps. */
import { T } from './dungeon.js';
export function passable(d, x, y, opened){
  if (x < 0 || y < 0 || x >= d.W || y >= d.H) return false;
  const i = y*d.W + x, t = d.tiles[i];
  if (d.block && d.block[i]) return false;
  return t === T.FLOOR || t === T.STAIRS || (t === T.GATE && opened) || t === T.WATER && !!d.ice && d.ice[i] === 1;      /* (frozen over a while: sim/ice.js) */
}
let PATH_POOL = null;
function newPool(N){ return {N, gen: 0, busy: false, gS: new Uint32Array(N), gV: new Float32Array(N), came: new Int32Array(N), cS: new Uint32Array(N), hf: new Float64Array(1024), hi: new Int32Array(1024)}; }
function pool(N){
  let P = PATH_POOL;
  if (P && P.busy) P = newPool(N);              // (a search started from inside another gets arrays of its own)
  else { if (!P || P.N < N) P = PATH_POOL = newPool(Math.max(N, P ? P.N : 0)); if (P.gen >= 0xfffffff0){ P.gS.fill(0); P.cS.fill(0); P.gen = 0; } }
  P.gen++; P.busy = true; return P;
}
/* walkers keep to the ways (15 Dec, the owner: guards "cutting across the grass to get down below"): with opts.ground a
   step onto grass (the grids' floor kind 4, hallgrid FK.grass, scene SFK.grass, the towns' FK.grass) costs GROUND.grass
   more, so a walker takes the lane, the road or the paved walk round unless the grass saves far more than that; a short
   cut over a corner still happens, as people do. The views' walkers only: the sim's own paths (fights, raids, dungeons)
   never pass it, so no result changes. A search that runs out of room with the cost on is tried once without it */
export const GROUND = {on: true, grass: .9, kind: 4};
export const WALK = Object.freeze({ground: true});      /* (the views' walkers' options) */
export function findPath(d, sx, sy, tx, ty, opts){
  opts = opts || {};
  if (opts.ground && GROUND.on && d.fk){ const r = search(d, sx, sy, tx, ty, opts, d.fk); if (r !== CAPPED) return r; }
  const r = search(d, sx, sy, tx, ty, opts, null); return r === CAPPED ? null : r;
}
const CAPPED = {};
function search(d, sx, sy, tx, ty, opts, fk){
  sx = Math.floor(sx); sy = Math.floor(sy); tx = Math.floor(tx); ty = Math.floor(ty);
  const W = d.W, N = W*d.H, gate = !!opts.gateOpen, cost = opts.cost, F = opts.foot || 0, GK = GROUND.kind, GC = GROUND.grass;
  const pass = !F ? passable : (dd, x, y, o) => { for (let j = -F; j <= F; j++) for (let i = -F; i <= F; i++) if (!passable(dd, x + i, y + j, o)) return false; return true; };      /* (a big body's footprint, a cell either side: every cell of it open, M6.8 sim/bodies.js BIG) */
  if (F && !pass(d, sx, sy, gate)){ let b = null; for (let j = -F; j <= F && !b; j++) for (let i = -F; i <= F; i++) if (pass(d, sx + i, sy + j, gate)){ b = [sx + i, sy + j]; break; } if (b){ sx = b[0]; sy = b[1]; } }
  if (!pass(d, tx, ty, gate)){ // aim at the nearest passable cell instead
    let best = null; for (let r = 1; r < 4 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (pass(d, tx + dx, ty + dy, gate)){ if (!best || Math.abs(dx) + Math.abs(dy) < best[2]) best = [tx + dx, ty + dy, Math.abs(dx) + Math.abs(dy)]; }
    if (!best) return null; tx = best[0]; ty = best[1];
  }
  if (sx === tx && sy === ty) return [[tx + .5, ty + .5]];
  /* (the search's working arrays are kept and reused between calls, marked by a call number, instead of made and filled anew each time;
     the open list is a heap in two typed arrays. Same order, same paths, far less garbage in a raid's busiest frames, iq-m5-407) */
  const P = pool(N), gen = P.gen, gS = P.gS, gV = P.gV, came = P.came, cS = P.cS;
  let hf = P.hf, hi = P.hi, len = 0;
  const G = j => gS[j] === gen ? gV[j] : Infinity;
  const h = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return Math.max(dx, dy) + .414*Math.min(dx, dy); };
  const push = (i, f) => {
    if (len === hf.length){ const nf = new Float64Array(len*2), ni = new Int32Array(len*2); nf.set(hf); ni.set(hi); hf = P.hf = nf; hi = P.hi = ni; }
    let k = len++; hf[k] = f; hi[k] = i;
    while (k > 0){ const p = (k - 1) >> 1; if (hf[p] <= hf[k]) break; const tf = hf[p], ti = hi[p]; hf[p] = hf[k]; hi[p] = hi[k]; hf[k] = tf; hi[k] = ti; k = p; }
  };
  const pop = () => {
    const top = hi[0]; len--;
    if (len){ hf[0] = hf[len]; hi[0] = hi[len]; let k = 0;
      for (;;){ const a = 2*k + 1, b = a + 1; let m = k; if (a < len && hf[a] < hf[m]) m = a; if (b < len && hf[b] < hf[m]) m = b; if (m === k) break;
        const tf = hf[m], ti = hi[m]; hf[m] = hf[k]; hi[m] = hi[k]; hf[k] = tf; hi[k] = ti; k = m; } }
    return top;
  };
  try {
  const s = sy*W + sx; gS[s] = gen; gV[s] = 0; push(s, h(sx, sy));
  let n = 0;
  const cap = opts.cap || (d.grand ? Math.max(6000, N) : 6000);      // (a grand floor is larger: the search may look further, iq-m5-126; a caller may ask for more, opts.cap: the Guild Quarter's view, iq-m5-321)
  while (len && n++ < cap){
    const i = pop(); if (cS[i] === gen) continue; cS[i] = gen;
    const x = i % W, y = (i / W) | 0;
    if (x === tx && y === ty){ const out = []; let c = i; while (c !== s){ out.push([c % W + .5, ((c / W) | 0) + .5]); c = came[c]; } return out.reverse(); }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (!pass(d, nx, ny, gate)) continue;
      if (dx && dy && (!pass(d, x + dx, y, gate) || !pass(d, x, y + dy, gate))) continue;
      const j = ny*W + nx; if (cS[j] === gen) continue;
      const ng = gV[i] + (dx && dy ? 1.414 : 1) + (cost ? cost(nx, ny) : 0) + (fk && fk[ny*W + nx] === GK ? GC : 0);
      if (ng < G(j)){ gS[j] = gen; gV[j] = ng; came[j] = i; push(j, ng + h(nx, ny)); }
    }
  }
  return len && fk ? CAPPED : null;      /* (out of room with the grass costed: tried again plainly; never found at all: null) */
  } finally { P.busy = false; }
}
const BLIND = 2.6*2.6;      /* (at arm's length one sees in steam: sim/fire.js FIRE.blind) */
/* grid line of sight through walkable and water cells */
export function los(d, x0, y0, x1, y1){
  const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2);
  if (d.steam && d.steam.length && dx*dx + dy*dy > BLIND) for (const s of d.steam){ const u = Math.max(0, Math.min(1, ((s.x - x0)*dx + (s.y - y0)*dy)/(dx*dx + dy*dy))); if (Math.hypot(x0 + dx*u - s.x, y0 + dy*u - s.y) < s.r*.8) return false; }      // (steam off the water, sim/fire.js: nobody sees through it)
  for (let i = 1; i < n; i++){ const x = Math.floor(x0 + dx*i/n), y = Math.floor(y0 + dy*i/n), j = y*d.W + x, t = d.tiles[j];
    if (t === T.VOID || t === T.GATE || t === T.SEAL) return false; }      // (a puzzle's barrier and a chasm block a fight's line too, iq-m5-057: no stand-off across them)
  return true;
}
/* a short walk between two close points (iq-m5-150): within max steps on the grid, by the same moves a path takes (8-way, no
   corner cutting), the two end cells counted open. A foe close by round a corner is a fight; one just across a chasm, a
   shut bridge or a thin wall with no way round near by is not (it was kept "in the fight" for ever, and the party stood
   waiting at the chasm's edge: the policing's grade 5 contract with a paladin, iq-m5-141) */
export function nearWalk(d, x0, y0, x1, y1, opened, max){
  max = max || 5; const sx = Math.floor(x0), sy = Math.floor(y0), tx = Math.floor(x1), ty = Math.floor(y1);
  if (sx === tx && sy === ty) return true;
  if (Math.max(Math.abs(tx - sx), Math.abs(ty - sy)) > max) return false;
  const R = max, S = 2*R + 1, seen = new Uint8Array(S*S), at = (x, y) => (y - sy + R)*S + (x - sx + R);
  const ok = (x, y) => (x === tx && y === ty) || passable(d, x, y, opened);
  let front = [[sx, sy]]; seen[at(sx, sy)] = 1;
  for (let k = 0; k < max && front.length; k++){ const next = [];
    for (const [x, y] of front) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy;
      if (Math.abs(nx - sx) > R || Math.abs(ny - sy) > R || seen[at(nx, ny)] || !ok(nx, ny)) continue;
      if (dx && dy && (!passable(d, x + dx, y, opened) || !passable(d, x, y + dy, opened))) continue;
      if (nx === tx && ny === ty) return true;
      seen[at(nx, ny)] = 1; next.push([nx, ny]); }
    front = next; }
  return false;
}
/* does a straight line cross a puzzle's barrier or a chasm (iq-m5-057)? Foes close by on the other side are not a fight
   the party can join */
export function barred(d, x0, y0, x1, y1){
  if (!d.puzzles || (!d.puzzles.length && !(d.chasms && d.chasms.length))) return false;
  const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2);
  for (let i = 1; i < n; i++){ const j = Math.floor(y0 + dy*i/n)*d.W + Math.floor(x0 + dx*i/n); if (d.tiles[j] === T.SEAL || (d.chasm && d.chasm[j])) return true; }
  return false;
}
/* is a wall cell on a straight line (14 Nov, the user: a charge "shouldn't be straight line clipping through walls")? A
   wall: rock (VOID), a puzzle's barrier, a shut gate or ground off the map. Every cell the segment touches is walked
   (a line through a cell's corner touches both cells beside it), so a line slipping past a wall's corner is caught. The
   leap, the hop back, a foe dragged and a foe's rush keep to lines with no wall cell on them; the policing reads it too */
export function wallCell(d, x, y, opened){
  if (x < 0 || y < 0 || x >= d.W || y >= d.H) return true;
  const t = d.tiles[y*d.W + x]; return t === T.VOID || t === T.SEAL || (t === T.GATE && !opened);
}
export function lineCells(x0, y0, x1, y1){
  const out = [], dx = x1 - x0, dy = y1 - y0; let cx = Math.floor(x0), cy = Math.floor(y0); const ex = Math.floor(x1), ey = Math.floor(y1);
  out.push([cx, cy]); if (cx === ex && cy === ey) return out;
  const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, tdx = dx ? Math.abs(1/dx) : Infinity, tdy = dy ? Math.abs(1/dy) : Infinity;
  let tx = dx ? ((dx > 0 ? cx + 1 - x0 : x0 - cx))*tdx : Infinity, ty = dy ? ((dy > 0 ? cy + 1 - y0 : y0 - cy))*tdy : Infinity;
  for (let n = 0; n < 400 && (cx !== ex || cy !== ey); n++){
    if (Math.abs(tx - ty) < 1e-9){ out.push([cx + sx, cy], [cx, cy + sy]); cx += sx; cy += sy; tx += tdx; ty += tdy; }      /* (through a corner: both cells beside it) */
    else if (tx < ty){ cx += sx; tx += tdx; } else { cy += sy; ty += tdy; }
    out.push([cx, cy]); }
  return out;
}
export function lineClear(d, x0, y0, x1, y1, opened){
  for (const [x, y] of lineCells(x0, y0, x1, y1)) if (wallCell(d, x, y, opened)) return false;
  return true;
}
/* a route along points (a path's cells) clear of walls end to end */
export function routeClear(d, pts, opened){
  for (let i = 1; i < pts.length; i++) if (!lineClear(d, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], opened)) return false;
  return true;
}
