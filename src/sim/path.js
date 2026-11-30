/* A* on the floor grid: 8-way moves without corner cutting, extra cost on known traps. */
import { T } from './dungeon.js';
export function passable(d, x, y, opened){
  if (x < 0 || y < 0 || x >= d.W || y >= d.H) return false;
  const i = y*d.W + x, t = d.tiles[i];
  if (d.block && d.block[i]) return false;
  return t === T.FLOOR || t === T.STAIRS || (t === T.GATE && opened);
}
export function findPath(d, sx, sy, tx, ty, opts){
  opts = opts || {};
  sx = Math.floor(sx); sy = Math.floor(sy); tx = Math.floor(tx); ty = Math.floor(ty);
  const W = d.W, N = W*d.H, gate = !!opts.gateOpen, cost = opts.cost, F = opts.foot || 0;
  const pass = !F ? passable : (dd, x, y, o) => { for (let j = -F; j <= F; j++) for (let i = -F; i <= F; i++) if (!passable(dd, x + i, y + j, o)) return false; return true; };      /* (a big body's footprint, a cell either side: every cell of it open, M6.8 sim/bodies.js BIG) */
  if (F && !pass(d, sx, sy, gate)){ let b = null; for (let j = -F; j <= F && !b; j++) for (let i = -F; i <= F; i++) if (pass(d, sx + i, sy + j, gate)){ b = [sx + i, sy + j]; break; } if (b){ sx = b[0]; sy = b[1]; } }
  if (!pass(d, tx, ty, gate)){ // aim at the nearest passable cell instead
    let best = null; for (let r = 1; r < 4 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (pass(d, tx + dx, ty + dy, gate)){ if (!best || Math.abs(dx) + Math.abs(dy) < best[2]) best = [tx + dx, ty + dy, Math.abs(dx) + Math.abs(dy)]; }
    if (!best) return null; tx = best[0]; ty = best[1];
  }
  if (sx === tx && sy === ty) return [[tx + .5, ty + .5]];
  const g = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const open = [], h = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return Math.max(dx, dy) + .414*Math.min(dx, dy); };
  const push = (i, f) => { open.push([f, i]); let k = open.length - 1; while (k > 0){ const p = (k - 1) >> 1; if (open[p][0] <= open[k][0]) break; [open[p], open[k]] = [open[k], open[p]]; k = p; } };
  const pop = () => { const top = open[0], last = open.pop(); if (open.length){ open[0] = last; let k = 0; for (;;){ const a = 2*k + 1, b = a + 1; let m = k; if (a < open.length && open[a][0] < open[m][0]) m = a; if (b < open.length && open[b][0] < open[m][0]) m = b; if (m === k) break; [open[m], open[k]] = [open[k], open[m]]; k = m; } } return top; };
  const s = sy*W + sx; g[s] = 0; push(s, h(sx, sy));
  let n = 0;
  const cap = opts.cap || (d.grand ? Math.max(6000, N) : 6000);      // (a grand floor is larger: the search may look further, iq-m5-126; a caller may ask for more, opts.cap: the Guild Quarter's view, iq-m5-321)
  while (open.length && n++ < cap){
    const [, i] = pop(); if (closed[i]) continue; closed[i] = 1;
    const x = i % W, y = (i / W) | 0;
    if (x === tx && y === ty){ const out = []; let c = i; while (c !== s){ out.push([c % W + .5, ((c / W) | 0) + .5]); c = came[c]; } return out.reverse(); }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (!pass(d, nx, ny, gate)) continue;
      if (dx && dy && (!pass(d, x + dx, y, gate) || !pass(d, x, y + dy, gate))) continue;
      const j = ny*W + nx; if (closed[j]) continue;
      const ng = g[i] + (dx && dy ? 1.414 : 1) + (cost ? cost(nx, ny) : 0);
      if (ng < g[j]){ g[j] = ng; came[j] = i; push(j, ng + h(nx, ny)); }
    }
  }
  return null;
}
/* grid line of sight through walkable and water cells */
export function los(d, x0, y0, x1, y1){
  const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2);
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
