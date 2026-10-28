/* Light that behaves like light (iq-m5-016): every lamp, torch, brazier and the party's own light casts rays across
   the floor plan, and walls and tall pieces (pillars, statues) stop them. What a light can reach is a polygon on the
   floor; the wall faces its rays strike are lit too, so a corridor beyond a corner falls into shadow and a pillar
   throws a shadow behind it. The edge is softened by casting from a few points around the flame (a small area light,
   not a point), and a little light always spills past (bounce), so nothing is cut hard. Cosmetic only. */

const RAYS = 120;
export const LIGHTCAST = {on: true};      // off: plain round pools (a debug switch, __iq.lightcast)
/* cast from (lx, ly) in tile units out to R tiles; blocked(c, r) says whether a cell stops light. Returns the points
   where the rays stop, each marked when it stopped on a wall (so its face can be lit) */
export function castLight(blocked, lx, ly, R){
  const pts = [];
  for (let i = 0; i < RAYS; i++){
    const a = i / RAYS * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
    let cx = Math.floor(lx), cy = Math.floor(ly), t = 0, wall = false;
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
    const tdx = dx ? Math.abs(1 / dx) : Infinity, tdy = dy ? Math.abs(1 / dy) : Infinity;
    let tx = dx ? ((dx > 0 ? cx + 1 - lx : lx - cx) * tdx) : Infinity, ty = dy ? ((dy > 0 ? cy + 1 - ly : ly - cy) * tdy) : Infinity;
    for (let n = 0; n < 64; n++){
      if (tx < ty){ t = tx; tx += tdx; cx += sx; } else { t = ty; ty += tdy; cy += sy; }
      if (t >= R){ t = R; break; }
      if (blocked(cx, cy)){ wall = true; break; }
    }
    pts.push([lx + dx*t, ly + dy*t, wall]);
  }
  return pts;
}
const CACHE = new Map();
/* the soft version: rays from the flame and from points a little to each side, cached for lights that do not move */
export function lightShape(blocked, lx, ly, R, key){
  if (key && CACHE.has(key)) return CACHE.get(key);
  const out = [[0, 0], [.18, .1], [-.14, .16]].map(([ox, oy]) => castLight(blocked, lx + ox, ly + oy, R));
  if (key){ if (CACHE.size > 600) CACHE.clear(); CACHE.set(key, out); }
  return out;
}
/* fill the area a light reaches (on the floor, and up the wall faces its rays hit) into the current path of ctx L;
   S projects tile units to the screen, wallH is how tall a wall stands on screen */
export function tracePath(L, pts, S, wallH){
  L.beginPath();
  pts.forEach(([x, y], i) => { const [px, py] = S(x, y); if (i) L.lineTo(px, py); else L.moveTo(px, py); }); L.closePath();
  for (let i = 0; i < pts.length; i++){ const a = pts[i], b = pts[(i + 1) % pts.length]; if (!a[2] || !b[2]) continue;
    const [ax, ay] = S(a[0], a[1]), [bx, by] = S(b[0], b[1]); L.moveTo(ax, ay); L.lineTo(bx, by); L.lineTo(bx, by - wallH); L.lineTo(ax, ay - wallH); L.closePath(); }
}
