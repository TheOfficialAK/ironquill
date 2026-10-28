/* The realm map's art (iq-m5-017): every tree, rock, mountain, house, wall, tower, ship and site on the world map,
   drawn by code in the hall's style (a dark outline, three or four tones lit from the upper left, crisp pixels) and
   baked once into small canvases. The map is isometric like the hall: a map point (x, y) shows at (x - y, (x + y)/2),
   so a building's footprint in map pixels becomes a diamond-sided box on screen. Cosmetic only. */

export const OUT = '#1a120c';
const CACHE = new Map();
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
export const iso = (x, y) => [x - y, (x + y)/2];
/* a seeded little random, so the same sprite key always draws the same */
export function rnd(seed){ let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* crisp convex or concave polygon fill by scanlines (no anti-aliasing) */
export function poly(g, pts, col){
  g.fillStyle = col; let y0 = Infinity, y1 = -Infinity; for (const p of pts){ if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++){ const yc = y + .5, xs = [];
    for (let i = 0; i < pts.length; i++){ const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + (yc - ay)/(by - ay)*(bx - ax)); }
    xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2){ const a = Math.round(xs[k]), b = Math.round(xs[k + 1]); if (b > a) g.fillRect(a, y, b - a, 1); } }
}
/* a dark 1-pixel outline round everything drawn on a canvas */
export function outline(c, col){
  const g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, op = new Uint8Array(w*h);
  for (let i = 0; i < w*h; i++) op[i] = d[i*4 + 3] > 60 ? 1 : 0;
  const [r, gg, b] = [parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const i = y*w + x; if (op[i]) continue;
    if ((x > 0 && op[i - 1]) || (x < w - 1 && op[i + 1]) || (y > 0 && op[i - w]) || (y < h - 1 && op[i + w])){ d[i*4] = r; d[i*4 + 1] = gg; d[i*4 + 2] = b; d[i*4 + 3] = 255; } }
  g.putImageData(im, 0, 0); return c;
}
const px = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
function disc(g, cx, cy, r, col){ g.fillStyle = col; for (let y = -r; y <= r; y++){ const w = Math.floor(Math.sqrt(r*r - y*y + r*.6)); g.fillRect(Math.round(cx - w), Math.round(cy + y), w*2 + 1, 1); } }
const memo = (key, make) => { let s = CACHE.get(key); if (!s){ s = make(); CACHE.set(key, s); } return s; };
/* a sprite: a canvas and the point in it that sits on the ground (ax, ay) */
const S = (c, ax, ay) => ({c, ax, ay, w: c.width, h: c.height});

/* ---------------------------------------------------------------- palettes */
export const PAL = {
  leaf: [['#2c4a22', '#3d6a2c', '#55893a', '#79ad4e'], ['#284020', '#355a28', '#4a7a32', '#6a9a42'], ['#3a4a22', '#566a2c', '#76883a', '#9aa652'],
    ['#5a3a1a', '#8a5222', '#b8722c', '#dca050'], ['#2a3a28', '#3a5236', '#4e6a46', '#6a8658']],
  pine: [['#1c3424', '#24442e', '#2f5a3a', '#40724a'], ['#1e3030', '#284040', '#365652', '#4a6e64']],
  rock: ['#3e3a46', '#57525f', '#78727e', '#9c96a2', '#c0bac4'], snow: ['#b8c2d6', '#d8dfee', '#f2f5fb', '#ffffff'],
  ash: ['#2e2a28', '#45403b', '#5e5750', '#7a7166'], trunk: ['#3a2416', '#5a3a22'],
  roofs: {red: ['#5a2420', '#7e3328', '#a04634', '#c06046'], brown: ['#4a3022', '#6a442c', '#8a5a3a', '#a8744c'], slate: ['#2e3040', '#424660', '#5a607e', '#7a809c'],
    straw: ['#7a6230', '#a0843e', '#c4a652', '#dcc46c'], green: ['#2e4a2a', '#3e6436', '#527e44', '#6c9a56'], dark: ['#26222a', '#38323c', '#4c4652', '#625a68'],
    turf: ['#3e5a2a', '#527236', '#6a8c44', '#e8eef6'], blue: ['#2a3a5a', '#3a5078', '#4e6896', '#6a86b4']},
  walls: {white: ['#a89a84', '#cfc3aa', '#e8dec8'], timber: ['#8a7a5e', '#b8a88a', '#d8cbae'], stone: ['#5e5864', '#7e7884', '#a09aa6'], dark: ['#3e3a40', '#545058', '#6a656e'],
    wood: ['#5a3c24', '#7a5432', '#9a6e44'], sand: ['#9a8a62', '#bca878', '#d8c696']}
};

/* ---------------------------------------------------------------- nature */
/* a broadleaf tree in the hall's way: a crown of overlapping round clumps, highlights on the upper left, a trunk, a
   soft ground shadow. size 0..2, pal one of PAL.leaf, v a variant seed */
export function tree(size, pal, v){
  return memo(`t${size}|${pal}|${v}`, () => {
    const r = rnd(v*7919 + size*31 + pal*101), R = [3, 4, 5][size], H = [9, 12, 15][size], w = R*4 + 6, h = H + R*2 + 6, c = cv(w, h), g = c.getContext('2d'), P = PAL.leaf[pal];
    const ax = Math.floor(w/2), ay = h - 3;
    g.fillStyle = 'rgba(10,14,8,.35)'; g.fillRect(ax - R, ay - 1, R*2 + 1, 2);
    g.fillStyle = PAL.trunk[0]; g.fillRect(ax - 1, ay - H + R, 2, H - R); g.fillStyle = PAL.trunk[1]; g.fillRect(ax - 1, ay - H + R, 1, H - R);
    const cy = ay - H, clumps = [[0, 0, R]]; for (let i = 0; i < 3 + size; i++){ const a = r()*Math.PI*2; clumps.push([Math.cos(a)*R*.8, Math.sin(a)*R*.55 + R*.2, R*(.55 + r()*.3)]); }
    clumps.sort((a, b) => a[1] - b[1]);
    for (const [ox, oy, rr] of clumps){ disc(g, ax + ox, cy + oy, Math.round(rr), P[1]); disc(g, ax + ox - 1, cy + oy - 1, Math.max(1, Math.round(rr - 1.2)), P[2]); disc(g, ax + ox - rr*.35, cy + oy - rr*.4, Math.max(1, Math.round(rr*.4)), P[3]); }
    for (const [ox, oy, rr] of clumps){ for (let k = 0; k < rr; k++){ const a = r()*Math.PI*2, d = r()*rr*.8; px(g, Math.round(ax + ox + Math.cos(a)*d + rr*.3), Math.round(cy + oy + Math.sin(a)*d + rr*.3), P[0]); } }
    outline(c, OUT); return S(c, ax, ay); });
}
/* a pine: stacked tiers, darker on the right; snowy when cold */
export function pine(size, pal, v, snowy){
  return memo(`p${size}|${pal}|${v}|${snowy ? 1 : 0}`, () => {
    const H = [12, 16, 21][size], W = [7, 9, 11][size], w = W + 6, h = H + 6, c = cv(w, h), g = c.getContext('2d'), P = PAL.pine[pal], ax = Math.floor(w/2), ay = h - 3;
    g.fillStyle = 'rgba(10,14,8,.35)'; g.fillRect(ax - 3, ay - 1, 7, 2); g.fillStyle = PAL.trunk[0]; g.fillRect(ax, ay - 3, 1, 3);
    const tiers = 3 + size;
    for (let t = 0; t < tiers; t++){ const top = ay - 3 - H + t*(H - 3)/tiers, bot = top + (H - 3)/tiers + 3, half = Math.round((t + 1)/tiers*W/2);
      poly(g, [[ax + .5, top], [ax + half + 1, bot], [ax - half, bot]], P[1]); poly(g, [[ax + .5, top], [ax + .5, bot], [ax - half, bot]], P[2]);
      g.fillStyle = P[3]; g.fillRect(ax - Math.round(half*.5), Math.round(bot) - 1, Math.max(1, Math.round(half*.4)), 1);
      if (snowy){ g.fillStyle = PAL.snow[2]; g.fillRect(ax - half + 1, Math.round(bot) - 1, half, 1); g.fillStyle = PAL.snow[3]; g.fillRect(ax, Math.round(top) + 1, 1, 1); } }
    outline(c, OUT); return S(c, ax, ay); });
}
export function deadTree(v){
  return memo(`d${v}`, () => { const r = rnd(v*31 + 7), w = 14, h = 16, c = cv(w, h), g = c.getContext('2d'), ax = 7, ay = 14, col = '#3a322c', hi = '#5a5048';
    g.fillStyle = 'rgba(10,8,6,.3)'; g.fillRect(ax - 3, ay, 7, 1); g.fillStyle = col; g.fillRect(ax, ay - 10, 1, 10); g.fillStyle = hi; g.fillRect(ax - 1, ay - 9, 1, 8);
    for (let k = 0; k < 4; k++){ const y = ay - 4 - k*2 - Math.floor(r()*2), d = r() < .5 ? -1 : 1, L = 2 + Math.floor(r()*3); for (let i = 1; i <= L; i++) px(g, ax + d*i, y - Math.floor(i/2), col); }
    outline(c, OUT); return S(c, ax, ay); });
}
export function bush(pal, v){
  return memo(`b${pal}|${v}`, () => { const w = 10, h = 8, c = cv(w, h), g = c.getContext('2d'), P = PAL.leaf[pal], ax = 5, ay = 6;
    disc(g, ax, ay - 2, 3, P[1]); disc(g, ax - 1, ay - 3, 2, P[2]); px(g, ax - 2, ay - 4, P[3]); if (v % 3 === 0){ px(g, ax + 1, ay - 3, '#e86a8a'); px(g, ax - 2, ay - 1, '#f0e070'); }
    outline(c, OUT); return S(c, ax, ay); });
}
export function rock(size, v, snowy){
  return memo(`r${size}|${v}|${snowy ? 1 : 0}`, () => { const r = rnd(v*13 + size), W = [5, 8, 12][size], H = [3, 5, 8][size], w = W + 4, h = H + 4, c = cv(w, h), g = c.getContext('2d'), ax = Math.floor(w/2), ay = h - 2, P = PAL.rock;
    const pts = []; for (let i = 0; i < 7; i++){ const a = Math.PI + i/6*Math.PI, rr = .8 + r()*.3; pts.push([ax + Math.cos(a)*W/2*rr, ay + Math.sin(a)*H*rr]); }
    poly(g, pts, P[1]); poly(g, pts.slice(0, 4).concat([[ax, ay]]), P[2]); poly(g, [[ax - W*.3, ay - H*.7], [ax, ay - H*.95], [ax + W*.1, ay - H*.6]], snowy ? PAL.snow[2] : P[3]);
    outline(c, OUT); return S(c, ax, ay); });
}
export function reeds(v){
  return memo(`q${v}`, () => { const r = rnd(v + 3), c = cv(9, 10), g = c.getContext('2d');
    for (let k = 0; k < 5; k++){ const x = 1 + k*1.6 + r(), H = 4 + Math.floor(r()*5); g.fillStyle = r() < .5 ? '#6e7e40' : '#8a9a52'; g.fillRect(Math.round(x), 9 - H, 1, H); if (r() < .4){ g.fillStyle = '#5a3a22'; g.fillRect(Math.round(x), 9 - H, 1, 2); } }
    return S(c, 4, 9); });
}
export function flowers(v){ return memo(`f${v}`, () => { const r = rnd(v + 9), c = cv(8, 5), g = c.getContext('2d'), cols = ['#f0e070', '#e86a8a', '#ffffff', '#a080e0'];
  for (let k = 0; k < 5; k++){ g.fillStyle = '#3d6a2c'; const x = Math.floor(r()*7), y = 1 + Math.floor(r()*3); g.fillRect(x, y + 1, 1, 1); g.fillStyle = cols[(v + k) % 4]; g.fillRect(x, y, 1, 1); } return S(c, 4, 4); }); }
/* a mountain: a massif of two or three ragged peaks, each with a lit face and a shadowed face split by a ridge,
   gullies down the faces, and snow over the upper part that follows the rock */
function peak(g, cx, base, W, H, r, snowLine){
  const P = PAL.rock, top = [cx + (r() - .5)*W*.2, base - H], L = [top], Rt = [top];
  for (let i = 1; i <= 6; i++){ const t = i/6, j = i < 6 ? (r() - .5)*W*.08 : 0, sag = Math.sin(t*Math.PI)*H*.06*(r() < .5 ? 1 : -1);
    L.push([top[0] + (cx - W/2 - top[0])*t + j, top[1] + H*t + sag]); Rt.push([top[0] + (cx + W/2 - top[0])*t + j, top[1] + H*t - sag]); }
  const ridge = [cx + (r() - .2)*W*.25, base], sil = L.concat(Rt.slice().reverse());
  poly(g, sil, P[1]); poly(g, L.concat([ridge]), P[3]); poly(g, Rt.concat([ridge]), P[1]);
  // a second, lower ridge on the lit face, and gullies running down both faces
  const r2 = [top[0] - W*.18, base - H*.1]; for (let k = 0; k < 14; k++){ const t = k/14; px(g, Math.round(top[0] + (r2[0] - top[0])*t), Math.round(top[1] + (r2[1] - top[1])*t), P[2]); }
  for (let k = 0; k < 8 + Math.floor(W/8); k++){ const t = .15 + r()*.8, side = r() < .55, edge = side ? L : Rt, i = Math.min(5, Math.floor(t*6)), [x1, y1] = edge[i], [x2, y2] = edge[i + 1], f = t*6 - i, sx = x1 + (x2 - x1)*f, sy = y1 + (y2 - y1)*f;
    for (let jj = 0; jj < 4 + Math.floor(r()*5); jj++) px(g, Math.round(sx + (ridge[0] - sx)*jj*.07), Math.round(sy + jj), side ? P[2] : P[0]); }
  for (let k = 0; k < 10; k++){ const xx = cx - W/2 + r()*W, yy = base - 1 - r()*3; px(g, Math.round(xx), Math.round(yy), P[0]); }
  if (snowLine < 1){ const sy = base - H + H*snowLine;
    for (let yy = Math.floor(base - H); yy < sy + 3; yy++){
      // scan this row inside the silhouette
      const xs = []; for (let i = 0; i < sil.length; i++){ const [ax, ay] = sil[i], [bx, by] = sil[(i + 1) % sil.length], yc = yy + .5; if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + (yc - ay)/(by - ay)*(bx - ax)); }
      xs.sort((a, b) => a - b); for (let q = 0; q + 1 < xs.length; q += 2) for (let xx = Math.round(xs[q]); xx < Math.round(xs[q + 1]); xx++){ const wob = Math.sin(xx*.8 + cx)*2.2 + Math.sin(xx*.21)*2; if (yy < sy + wob){ const lit = xx < top[0] + (yy - top[1])*.3; px(g, xx, yy, lit ? PAL.snow[2] : PAL.snow[0]); } } } }
}
export function mountain(size, v, snowLine){
  return memo(`m${size}|${v}|${snowLine}`, () => {
    const r = rnd(v*977 + size*13), W = [38, 58, 82][size] + Math.floor(r()*12), H = [24, 38, 56][size] + Math.floor(r()*10), w = Math.round(W*1.5) + 8, h = H + 10, c = cv(w, h), g = c.getContext('2d');
    const ax = Math.floor(w/2), ay = h - 4, n = 1 + (size > 0 ? 1 : 0) + (r() < .5 ? 1 : 0);
    // the shoulders behind and beside, then the main peak in front
    for (let k = 1; k < n; k++){ const side = k % 2 ? -1 : 1; peak(g, ax + side*W*(.32 + r()*.12), ay - 2, W*(.6 + r()*.15), H*(.55 + r()*.2), r, Math.min(1, snowLine + .08)); }
    peak(g, ax, ay, W, H, r, snowLine);
    outline(c, OUT); return S(c, ax, ay); });
}
export function hill(v, pal){
  return memo(`h${v}|${pal}`, () => { const r = rnd(v + 77), W = 22 + Math.floor(r()*16), H = 7 + Math.floor(r()*6), w = W + 4, h = H + 4, c = cv(w, h), g = c.getContext('2d'), P = PAL.leaf[pal], ax = Math.floor(w/2), ay = h - 2;
    const pts = []; for (let i = 0; i <= 12; i++){ const a = Math.PI + i/12*Math.PI; pts.push([ax + Math.cos(a)*W/2, ay + Math.sin(a)*H]); }
    poly(g, pts, P[1]); poly(g, pts.slice(0, 7).concat([[ax, ay]]), P[2]); poly(g, pts.slice(1, 5).concat([[ax - W*.15, ay - H*.4]]), P[3]);
    outline(c, OUT); return S(c, ax, ay); });
}
/* an ash vent: a cracked cone with a glowing mouth (its smoke is drawn live) */
export function vent(v){
  return memo(`v${v}`, () => { const c = cv(16, 10), g = c.getContext('2d'), P = PAL.ash; poly(g, [[1, 9], [6, 3], [10, 3], [15, 9]], P[1]); poly(g, [[1, 9], [6, 3], [8, 3], [7, 9]], P[2]);
    g.fillStyle = '#ff6a2a'; g.fillRect(6, 3, 4, 1); g.fillStyle = '#ffc04a'; g.fillRect(7, 3, 2, 1); outline(c, OUT); return S(c, 8, 9); });
}

/* ---------------------------------------------------------------- buildings */
/* a house: an isometric box on a w x d map-pixel footprint, walls hw tall, a gable roof rh tall along its long side.
   style: {wall: palette, roof: palette, timber, chimney, stilts, door, windows}. Returns a sprite whose anchor is the
   footprint's back corner (map point 0,0) and its list of window spots (for lights at night) */
export function house(w, d, hw, rh, style, v){
  const key = `H${w}|${d}|${hw}|${rh}|${style.wall}|${style.roof}|${style.timber ? 1 : 0}|${style.chimney ? 1 : 0}|${style.stilts || 0}|${style.snow ? 1 : 0}|${v}`;
  return memo(key, () => {
    const W = PAL.walls[style.wall], R = PAL.roofs[style.roof], st = style.stilts || 0;
    const minX = -d - 3, maxX = w + 3, pw = maxX - minX + 1, ph = (w + d)/2 + hw + rh + st + 10, c = cv(pw, ph), g = c.getContext('2d');
    const ox = -minX, oy = hw + rh + st + 6, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    const winList = [];
    // stilts under the floor
    if (st){ g.fillStyle = PAL.walls.wood[0]; for (const [x, y] of [[0, d], [w, d], [w, 0], [w/2, d]]){ const [sx, sy] = Q(x, y, 0); g.fillRect(Math.round(sx), Math.round(sy) - st, 1, st + 2); } }
    const z0 = st, ridgeX = w >= d;
    // the two visible walls: the front-left face (y = d) is lit, the front-right face (x = w) is in shade
    poly(g, [Q(0, d, z0), Q(w, d, z0), Q(w, d, z0 + hw), Q(0, d, z0 + hw)], W[2]);
    poly(g, [Q(w, 0, z0), Q(w, d, z0), Q(w, d, z0 + hw), Q(w, 0, z0 + hw)], W[1]);
    // the gable end wall triangle on the visible end
    if (ridgeX) poly(g, [Q(w, 0, z0 + hw), Q(w, d, z0 + hw), Q(w, d/2, z0 + hw + rh)], W[1]);
    else poly(g, [Q(0, d, z0 + hw), Q(w, d, z0 + hw), Q(w/2, d, z0 + hw + rh)], W[2]);
    // timber framing
    if (style.timber){ g.fillStyle = PAL.walls.wood[0]; for (let i = 0; i <= w; i += 4){ const [a, b] = Q(i, d, z0); g.fillRect(Math.round(a), Math.round(b) - hw, 1, hw); }
      for (let i = 0; i <= d; i += 4){ const [a, b] = Q(w, i, z0); g.fillRect(Math.round(a), Math.round(b) - hw, 1, hw); }
      const [a1, b1] = Q(0, d, z0 + hw*.5), [a2, b2] = Q(w, d, z0 + hw*.5); poly(g, [[a1, b1], [a2, b2], [a2, b2 + 1], [a1, b1 + 1]], PAL.walls.wood[0]); }
    // a door on the lit face and windows on both
    { const dx = Math.max(2, Math.floor(w*.3)), [a, b] = Q(dx, d, z0); g.fillStyle = '#2a1a10'; g.fillRect(Math.round(a), Math.round(b) - Math.min(4, hw - 1), 2, Math.min(4, hw - 1)); g.fillStyle = '#5a3a22'; g.fillRect(Math.round(a), Math.round(b) - Math.min(4, hw - 1), 1, Math.min(4, hw - 1)); }
    if (hw >= 5){ for (let i = Math.floor(w*.55); i < w - 1; i += 4){ const [a, b] = Q(i, d, z0 + hw - 3); g.fillStyle = '#2a2a3a'; g.fillRect(Math.round(a), Math.round(b), 2, 2); g.fillStyle = '#6a7a9a'; g.fillRect(Math.round(a), Math.round(b), 1, 1); winList.push([Math.round(a), Math.round(b)]); }
      for (let i = 2; i < d - 1; i += 4){ const [a, b] = Q(w, i, z0 + hw - 3); g.fillStyle = '#1e1e2c'; g.fillRect(Math.round(a), Math.round(b), 2, 2); winList.push([Math.round(a), Math.round(b)]); } }
    // the roof: two planes with an overhang; the plane facing the viewer gets tile rows
    const o = 1.5;
    if (ridgeX){ const back = [Q(-o, -o, z0 + hw), Q(w + o, -o, z0 + hw), Q(w + o, d/2, z0 + hw + rh), Q(-o, d/2, z0 + hw + rh)], front = [Q(-o, d/2, z0 + hw + rh), Q(w + o, d/2, z0 + hw + rh), Q(w + o, d + o, z0 + hw - 1), Q(-o, d + o, z0 + hw - 1)];
      poly(g, back, R[1]); poly(g, front, R[2]);
      for (let k = 1; k < 4; k++){ const t = k/4, z = z0 + hw + rh - (rh + 1)*t, yy = d/2 + (d/2 + o)*t; const [a1, b1] = Q(-o, yy, z), [a2, b2] = Q(w + o, yy, z); g.fillStyle = R[1]; for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(a2 - a1))) px(g, Math.round(a1 + (a2 - a1)*s), Math.round(b1 + (b2 - b1)*s), R[1]); }
      const [r1, s1] = Q(-o, d/2, z0 + hw + rh), [r2, s2] = Q(w + o, d/2, z0 + hw + rh); for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(r2 - r1))) px(g, Math.round(r1 + (r2 - r1)*s), Math.round(s1 + (s2 - s1)*s), R[3]);
      if (style.snow){ for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(r2 - r1))){ px(g, Math.round(r1 + (r2 - r1)*s), Math.round(s1 + (s2 - s1)*s) + 1, PAL.snow[2]); px(g, Math.round(r1 + (r2 - r1)*s), Math.round(s1 + (s2 - s1)*s) + 2, PAL.snow[1]); } } }
    else { const back = [Q(-o, -o, z0 + hw), Q(w/2, -o, z0 + hw + rh), Q(w/2, d + o, z0 + hw + rh), Q(-o, d + o, z0 + hw)], right = [Q(w/2, -o, z0 + hw + rh), Q(w + o, -o, z0 + hw - 1), Q(w + o, d + o, z0 + hw - 1), Q(w/2, d + o, z0 + hw + rh)];
      poly(g, back, R[2]); poly(g, right, R[1]);
      for (let k = 1; k < 4; k++){ const t = k/4, z = z0 + hw + rh - (rh + 1)*t, xx = w/2 + (w/2 + o)*t; const [a1, b1] = Q(xx, -o, z), [a2, b2] = Q(xx, d + o, z); for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(a2 - a1))) px(g, Math.round(a1 + (a2 - a1)*s), Math.round(b1 + (b2 - b1)*s), R[0]); }
      const [r1, s1] = Q(w/2, -o, z0 + hw + rh), [r2, s2] = Q(w/2, d + o, z0 + hw + rh); for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(r2 - r1))) px(g, Math.round(r1 + (r2 - r1)*s), Math.round(s1 + (s2 - s1)*s), R[3]);
      if (style.snow){ for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(r2 - r1))){ px(g, Math.round(r1 + (r2 - r1)*s), Math.round(s1 + (s2 - s1)*s) + 1, PAL.snow[2]); px(g, Math.round(r1 + (r2 - r1)*s) - 1, Math.round(s1 + (s2 - s1)*s) + 1, PAL.snow[1]); } } }
    // a chimney
    let smoke = null; if (style.chimney){ const cx0 = ridgeX ? w*.7 : w*.3, cy0 = ridgeX ? d*.3 : d*.7, [a, b] = Q(cx0, cy0, z0 + hw + rh*.8); g.fillStyle = PAL.walls.stone[0]; g.fillRect(Math.round(a) - 1, Math.round(b) - 4, 3, 5); g.fillStyle = PAL.walls.stone[2]; g.fillRect(Math.round(a) - 1, Math.round(b) - 4, 1, 5); smoke = [Math.round(a), Math.round(b) - 5]; }
    outline(c, OUT);
    return Object.assign(S(c, ox, oy), {win: winList, smoke}); });
}
/* a tower: a square stone tower with battlements (round towers are squares in this pixel style, like the hall's) */
export function tower(s, hgt, style, v){
  return memo(`T${s}|${hgt}|${style}|${v}`, () => {
    const W = PAL.walls[style] || PAL.walls.stone, c = cv(s*2 + 8, hgt + s + 14), g = c.getContext('2d'), ox = s + 4, oy = hgt + 8, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    poly(g, [Q(0, s, 0), Q(s, s, 0), Q(s, s, hgt), Q(0, s, hgt)], W[2]); poly(g, [Q(s, 0, 0), Q(s, s, 0), Q(s, s, hgt), Q(s, 0, hgt)], W[1]);
    poly(g, [Q(0, 0, hgt), Q(s, 0, hgt), Q(s, s, hgt), Q(0, s, hgt)], W[0]);
    // battlements
    for (let i = 0; i < s; i += 2){ const [a, b] = Q(i, s, hgt), [a2, b2] = Q(s, i, hgt); g.fillStyle = W[2]; g.fillRect(Math.round(a), Math.round(b) - 2, 1, 2); g.fillStyle = W[1]; g.fillRect(Math.round(a2), Math.round(b2) - 2, 1, 2); }
    // slit windows and a course line
    g.fillStyle = '#1a1620'; for (let z = 6; z < hgt - 3; z += 7){ const [a, b] = Q(s*.5, s, z); g.fillRect(Math.round(a), Math.round(b) - 2, 1, 3); const [a2, b2] = Q(s, s*.5, z); g.fillRect(Math.round(a2), Math.round(b2) - 2, 1, 3); }
    outline(c, OUT); return S(c, ox, oy); });
}
/* a stretch of city wall from map point a to b (relative), with a walkway and merlons; drawn as a thin tall box */
export function wallRun(dx, dy, hgt, style){
  const L = Math.hypot(dx, dy); return memo(`W${Math.round(dx)}|${Math.round(dy)}|${hgt}|${style}`, () => {
    const W = PAL.walls[style] || PAL.walls.stone, th = 3, nx = -dy/L*th, ny = dx/L*th;
    const xs = [0, dx, nx, dx + nx], ys = [0, dy, ny, dy + ny], sx = xs.map((x, i) => x - ys[i]), minX = Math.min(...sx) - 2, maxX = Math.max(...sx) + 2;
    const syv = xs.map((x, i) => (x + ys[i])/2), minY = Math.min(...syv) - hgt - 4, maxY = Math.max(...syv) + 2;
    const c = cv(maxX - minX + 1, maxY - minY + 1), g = c.getContext('2d'), ox = -minX, oy = -minY, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    // the outer face (the side facing the viewer) and the top
    const face = (ax, ay, bx, by, col) => poly(g, [Q(ax, ay, 0), Q(bx, by, 0), Q(bx, by, hgt), Q(ax, ay, hgt)], col);
    face(nx, ny, dx + nx, dy + ny, ny > 0 || nx > 0 ? W[2] : W[1]); face(0, 0, dx, dy, W[1]);
    poly(g, [Q(0, 0, hgt), Q(dx, dy, hgt), Q(dx + nx, dy + ny, hgt), Q(nx, ny, hgt)], W[0]);
    for (let t = 0; t < L; t += 3){ const [a, b] = Q(dx*t/L + nx, dy*t/L + ny, hgt); g.fillStyle = W[2]; g.fillRect(Math.round(a), Math.round(b) - 2, 1, 2); }
    outline(c, OUT); return S(c, ox, oy); });
}
/* a church: a long nave with a tall square spire at its end */
export function church(v, style){
  return memo(`C${v}|${style}`, () => { const nave = house(18, 9, 9, 7, {wall: style || 'stone', roof: 'slate'}, v), spire = tower(6, 26, style || 'stone', v),
    c = cv(nave.w + 10, nave.h + 26), g = c.getContext('2d'), ox = nave.ax + 2, oy = nave.ay + 22;
    g.drawImage(nave.c, ox - nave.ax, oy - nave.ay); const [sx, sy] = [ox + 18 - 4.5, oy + 13.5]; g.drawImage(spire.c, Math.round(sx - spire.ax), Math.round(sy - spire.ay));
    // the spire's pointed cap
    const cx0 = Math.round(sx + 3), cy0 = Math.round(sy - 26 + 3 - 6); poly(g, [[cx0, cy0 - 10], [cx0 + 6, cy0 + 3], [cx0 - 6, cy0 + 3]], PAL.roofs.slate[2]); poly(g, [[cx0, cy0 - 10], [cx0 + 6, cy0 + 3], [cx0, cy0 + 3]], PAL.roofs.slate[1]);
    g.fillStyle = '#e8c860'; g.fillRect(cx0, cy0 - 13, 1, 3);
    outline(c, OUT); return S(c, ox, oy); });
}
/* a keep: a great square tower with four corner turrets */
export function keep(s, hgt, style, v){
  return memo(`K${s}|${hgt}|${style}|${v}`, () => {
    const body = tower(s, hgt, style, v), t = tower(Math.max(4, Math.round(s*.3)), hgt + 8, style, v + 1), c = cv(body.w + 16, body.h + 18), g = c.getContext('2d'), ox = body.ax + 8, oy = body.ay + 16;
    const at = (x, y) => [ox + x - y, oy + (x + y)/2], ts = Math.max(4, Math.round(s*.3));
    for (const [x, y] of [[-2, -2], [s - ts + 2, -2], [-2, s - ts + 2]]){ const [a, b] = at(x, y); g.drawImage(t.c, Math.round(a - t.ax), Math.round(b - t.ay)); }
    g.drawImage(body.c, ox - body.ax, oy - body.ay);
    const [a, b] = at(s - ts + 2, s - ts + 2); g.drawImage(t.c, Math.round(a - t.ax), Math.round(b - t.ay));
    return S(c, ox, oy); });
}
/* a windmill: a round-ish body and cap; the sails turn and are drawn live */
export function windmill(v){
  return memo(`M${v}`, () => { const body = house(6, 6, 14, 5, {wall: 'white', roof: 'brown'}, v); return body; });
}
export function headframe(v){
  return memo(`F${v}`, () => { const c = cv(20, 26), g = c.getContext('2d'), ax = 10, ay = 24, wd = '#4a3220', hi = '#7a5432';
    g.fillStyle = wd; for (let k = 0; k < 20; k++){ px(g, ax - 7 + Math.round(k*.35), ay - k, wd); px(g, ax + 7 - Math.round(k*.35), ay - k, wd); }
    g.fillRect(ax - 5, ay - 12, 11, 1); g.fillRect(ax - 3, ay - 18, 7, 1); g.fillStyle = hi; g.fillRect(ax - 4, ay - 21, 9, 2);
    disc(g, ax, ay - 21, 2, '#6a6070'); g.fillStyle = '#1a1414'; g.fillRect(ax - 3, ay - 2, 7, 3); outline(c, OUT); return S(c, ax, ay); });
}
export function slag(v){ return memo(`G${v}`, () => { const c = cv(22, 10), g = c.getContext('2d'); poly(g, [[1, 9], [9, 2], [13, 3], [21, 9]], PAL.ash[1]); poly(g, [[1, 9], [9, 2], [10, 9]], PAL.ash[2]); g.fillStyle = '#ff8a3a'; g.fillRect(12, 6, 1, 1); outline(c, OUT); return S(c, 11, 9); }); }
/* a ship at anchor: hull, mast, a furled or set sail; bobs live */
export function ship(v, big){
  return memo(`S${v}|${big ? 1 : 0}`, () => { const L = big ? 26 : 16, c = cv(L + 8, big ? 34 : 24), g = c.getContext('2d'), ax = Math.floor((L + 8)/2), ay = c.height - 4;
    poly(g, [[ax - L/2, ay - 5], [ax + L/2, ay - 7], [ax + L/2 - 3, ay], [ax - L/2 + 2, ay]], '#5a3a22'); poly(g, [[ax - L/2, ay - 5], [ax + L/2, ay - 7], [ax + L/2, ay - 6], [ax - L/2, ay - 4]], '#8a5a32');
    const mh = big ? 24 : 15; g.fillStyle = '#3a2416'; g.fillRect(ax, ay - 5 - mh, 1, mh); if (big){ g.fillRect(ax - 7, ay - 5 - mh*.75, 1, mh*.75); }
    poly(g, [[ax + 1, ay - 5 - mh + 2], [ax + 1 + (big ? 9 : 6), ay - 9], [ax + 1, ay - 9]], v % 2 ? '#e8e0c8' : '#d8c8a0'); if (big) poly(g, [[ax - 6, ay - 5 - mh*.7], [ax - 6 + 6, ay - 10], [ax - 6, ay - 10]], '#e8e0c8');
    g.fillStyle = ['#a03a2a', '#2a5a9a', '#e8b04a'][v % 3]; g.fillRect(ax, ay - 7 - mh, 3, 2);
    outline(c, OUT); return S(c, ax, ay); });
}
export function stall(v){ return memo(`A${v}`, () => { const cols = [['#a03a2a', '#e8d8c0'], ['#2a5a9a', '#e8d8c0'], ['#3a7a3a', '#f0e8c0'], ['#c08a2a', '#fff0d0']][v % 4];
  const c = cv(14, 12), g = c.getContext('2d'); g.fillStyle = PAL.walls.wood[1]; g.fillRect(2, 6, 10, 4); g.fillStyle = PAL.walls.wood[0]; g.fillRect(2, 4, 1, 6); g.fillRect(11, 4, 1, 6);
  for (let i = 0; i < 12; i++){ g.fillStyle = cols[i >> 1 & 1]; g.fillRect(1 + i, 2 + (i % 2 ? 0 : 0), 1, 3); } outline(c, OUT); return S(c, 7, 10); }); }
export function tent(v){ return memo(`N${v}`, () => { const c = cv(14, 11), g = c.getContext('2d'); poly(g, [[1, 10], [7, 2], [13, 10]], v % 2 ? '#c8b48a' : '#a89a7a'); poly(g, [[7, 2], [13, 10], [7, 10]], '#8a7a5a'); g.fillStyle = '#2a1a10'; g.fillRect(6, 7, 2, 3); outline(c, OUT); return S(c, 7, 10); }); }
export function boat(v){ return memo(`O${v}`, () => { const c = cv(12, 6), g = c.getContext('2d'); poly(g, [[1, 2], [11, 2], [9, 5], [3, 5]], '#6a4428'); g.fillStyle = '#9a6a3a'; g.fillRect(2, 2, 8, 1); outline(c, OUT); return S(c, 6, 5); }); }
export function haystack(v){ return memo(`Y${v}`, () => { const c = cv(10, 9), g = c.getContext('2d'); disc(g, 5, 5, 3, '#b89a4a'); disc(g, 4, 4, 2, '#d8bc62'); g.fillStyle = '#8a6a2a'; g.fillRect(2, 7, 7, 1); outline(c, OUT); return S(c, 5, 8); }); }
export function well(){ return memo('wl', () => { const c = cv(10, 12), g = c.getContext('2d'); g.fillStyle = PAL.walls.stone[1]; g.fillRect(2, 7, 7, 4); g.fillStyle = PAL.walls.stone[2]; g.fillRect(2, 7, 7, 1); g.fillStyle = PAL.walls.wood[0]; g.fillRect(2, 2, 1, 6); g.fillRect(8, 2, 1, 6); poly(g, [[1, 3], [5, 0], [10, 3]], PAL.roofs.brown[2]); outline(c, OUT); return S(c, 5, 11); }); }
export function arena(R){
  return memo(`R${R}`, () => { const W = PAL.walls.sand, w = R*2 + 6, h = R + 22, c = cv(w, h), g = c.getContext('2d'), ox = w/2, oy = h - R/2 - 4;
    // a ring: the far wall's inner face, the sand floor, the near wall's outer face
    for (let a = 0; a < Math.PI*2; a += .02){ const x = ox + Math.cos(a)*R, y = oy + Math.sin(a)*R*.5; if (Math.sin(a) < 0){ g.fillStyle = W[1]; g.fillRect(Math.round(x), Math.round(y) - 8, 1, 8); } }
    for (let yy = -R*.5; yy <= R*.5; yy++){ const hw = Math.sqrt(Math.max(0, 1 - (yy/(R*.5))**2))*(R - 3); g.fillStyle = '#c8b07a'; g.fillRect(Math.round(ox - hw), Math.round(oy + yy), Math.round(hw*2), 1); }
    for (let a = 0; a < Math.PI*2; a += .02){ const x = ox + Math.cos(a)*R, y = oy + Math.sin(a)*R*.5; if (Math.sin(a) >= 0){ g.fillStyle = Math.cos(a) < 0 ? W[2] : W[1]; g.fillRect(Math.round(x), Math.round(y) - 8, 1, 8); g.fillStyle = W[0]; if (Math.round(a*50) % 6 === 0) g.fillRect(Math.round(x), Math.round(y) - 6, 1, 3); } }
    outline(c, OUT); return S(c, ox, oy + R*.5); });
}
export function bridge(len, horiz){
  return memo(`B${len}|${horiz ? 1 : 0}`, () => { const dx = horiz ? len : 0, dy = horiz ? 0 : len, W = 5, sxs = [0, dx - 0, -W, dx], c = cv(len*1.6 + 16, len + 16), g = c.getContext('2d'), ox = c.width/2 + (horiz ? -len/2 : len/2), oy = c.height/2 - len/4, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    const nx = horiz ? 0 : W, ny = horiz ? W : 0;
    poly(g, [Q(0, 0, 2), Q(dx, dy, 2), Q(dx + nx, dy + ny, 2), Q(nx, ny, 2)], PAL.walls.wood[2]);
    poly(g, [Q(nx, ny, 0), Q(dx + nx, dy + ny, 0), Q(dx + nx, dy + ny, 2), Q(nx, ny, 2)], PAL.walls.wood[0]);
    for (let t = 0; t <= len; t += 2){ const [a, b] = Q(horiz ? t : 0, horiz ? 0 : t, 2), [a2, b2] = Q((horiz ? t : 0) + nx, (horiz ? 0 : t) + ny, 2); g.fillStyle = PAL.walls.wood[1]; for (let s = 0; s <= 1; s += .2) g.fillRect(Math.round(a + (a2 - a)*s), Math.round(b + (b2 - b)*s), 1, 1); }
    g.fillStyle = PAL.walls.wood[0]; for (let t = 0; t <= len; t += 1){ const [a, b] = Q((horiz ? t : 0) + nx, (horiz ? 0 : t) + ny, 4); g.fillRect(Math.round(a), Math.round(b), 1, 1); const [a2, b2] = Q(horiz ? t : 0, horiz ? 0 : t, 4); g.fillRect(Math.round(a2), Math.round(b2), 1, 1); }
    outline(c, OUT); return S(c, Math.round(ox + (horiz ? len/2 : -len/2) - (horiz ? W/2 : -W/2)*0), Math.round(oy + len/4)); });
}

/* ---------------------------------------------------------------- the dungeon sites, by kind; dim when only rumoured */
export function siteSprite(kind, dim, v){
  return memo(`X${kind}|${dim ? 1 : 0}|${v}`, () => {
    const st = dim ? 'dark' : 'stone';
    if (kind === 'tower'){ const t = tower(8, 30, st, v); return t; }
    if (kind === 'abbey'){ const n = church(v, st); return n; }
    if (kind === 'mine') return headframe(v);
    if (kind === 'barrow'){ const c = cv(36, 18), g = c.getContext('2d'), P = PAL.leaf[dim ? 4 : 0], ax = 18, ay = 15;
      const pts = []; for (let i = 0; i <= 14; i++){ const a = Math.PI + i/14*Math.PI; pts.push([ax + Math.cos(a)*16, ay + Math.sin(a)*10]); } poly(g, pts, P[1]); poly(g, pts.slice(0, 8).concat([[ax, ay]]), P[2]);
      const W = PAL.walls[st]; poly(g, [[ax - 4, ay], [ax - 4, ay - 7], [ax + 4, ay - 7], [ax + 4, ay]], W[1]); g.fillStyle = '#100808'; g.fillRect(ax - 2, ay - 5, 4, 5); g.fillStyle = W[2]; g.fillRect(ax - 5, ay - 8, 10, 1);
      outline(c, OUT); return S(c, ax, ay); }
    if (kind === 'gate'){ const m = mountain(0, v, .35), c = cv(m.w, m.h), g = c.getContext('2d'); g.drawImage(m.c, 0, 0); const ax = m.ax, ay = m.ay;
      g.fillStyle = OUT; g.fillRect(ax - 5, ay - 11, 10, 11); g.fillStyle = '#0c0606'; g.fillRect(ax - 4, ay - 10, 8, 10); g.fillStyle = PAL.walls[st][2]; g.fillRect(ax - 6, ay - 12, 12, 1); return S(c, ax, ay); }
    // a crypt: a pillared mausoleum
    const h = house(14, 10, 8, 4, {wall: st, roof: dim ? 'dark' : 'slate'}, v), c = cv(h.w, h.h), g = c.getContext('2d'); g.drawImage(h.c, 0, 0);
    const Q = (x, y, z) => [h.ax + x - y, h.ay + (x + y)/2 - z]; g.fillStyle = '#0c0808'; const [a, b] = Q(6, 10, 0); g.fillRect(Math.round(a) - 1, Math.round(b) - 6, 4, 6);
    for (const x of [2, 11]){ const [p, q] = Q(x, 10, 0); g.fillStyle = PAL.walls[st][2]; g.fillRect(Math.round(p), Math.round(q) - 8, 1, 8); }
    return S(c, h.ax, h.ay); });
}

/* ---------------------------------------------------------------- getting about: jetties, ferries, riverboats, coaches */
/* a mirrored copy of a sprite, for craft heading the other way */
const FLIPS = new WeakMap();
export function flip(s){ let f = FLIPS.get(s); if (!f){ const c = cv(s.w, s.h), g = c.getContext('2d'); g.translate(s.w, 0); g.scale(-1, 1); g.drawImage(s.c, 0, 0); f = S(c, s.w - s.ax, s.ay); FLIPS.set(s, f); } return f; }
/* a plank landing stage running out from the bank (ux, uy: the way to the water, one of the four map directions) */
export function jetty(len, ux, uy){
  return memo(`J${len}|${ux}|${uy}`, () => { const W = 6, Z = 3, c = cv(len*2 + 30, len + 30), g = c.getContext('2d'), ox = c.width/2, oy = c.height/2, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z], wood = PAL.walls.wood;
    const nx = -uy, ny = ux, at = (t, s, z) => Q(ux*t + nx*s, uy*t + ny*s, z), sides = [-W/2, W/2];
    // the posts under the deck, in the water
    for (let t = 3; t <= len; t += 5) for (const sd of sides){ const [a, b] = at(t, sd, 0); g.fillStyle = wood[0]; g.fillRect(Math.round(a), Math.round(b) - Z, 1, Z + 2); }
    // the side of the deck that faces the viewer, then the deck itself and its planks
    const front = (nx + ny) >= 0 ? W/2 : -W/2;
    poly(g, [at(0, front, Z), at(len, front, Z), at(len, front, Z - 2), at(0, front, Z - 2)], wood[0]);
    if (ux + uy > 0) poly(g, [at(len, -W/2, Z), at(len, W/2, Z), at(len, W/2, Z - 2), at(len, -W/2, Z - 2)], wood[0]);
    poly(g, [at(0, -W/2, Z), at(len, -W/2, Z), at(len, W/2, Z), at(0, W/2, Z)], wood[2]);
    for (let t = 1.5; t < len; t += 2.5){ const [a, b] = at(t, -W/2, Z), [a2, b2] = at(t, W/2, Z); g.fillStyle = wood[1]; for (let k = 0; k <= 8; k++) g.fillRect(Math.round(a + (a2 - a)*k/8), Math.round(b + (b2 - b)*k/8), 1, 1); }
    // mooring posts at the end, standing above the deck, and a crate and a barrel on it
    for (const sd of sides){ const [a, b] = at(len - .5, sd, Z); g.fillStyle = wood[0]; g.fillRect(Math.round(a), Math.round(b) - 4, 2, 5); g.fillStyle = wood[1]; g.fillRect(Math.round(a), Math.round(b) - 4, 1, 1); }
    const [ca, cb] = at(2, 0, Z); g.fillStyle = '#7a5a32'; g.fillRect(Math.round(ca) - 2, Math.round(cb) - 4, 4, 4); g.fillStyle = '#a07a42'; g.fillRect(Math.round(ca) - 2, Math.round(cb) - 4, 4, 1);
    const [ba, bb] = at(4.5, front*.5, Z); g.fillStyle = '#5a3a22'; g.fillRect(Math.round(ba) - 1, Math.round(bb) - 3, 3, 3); g.fillStyle = '#8a6a3a'; g.fillRect(Math.round(ba) - 1, Math.round(bb) - 2, 3, 1);
    outline(c, OUT); const [ax, ay] = Q(0, 0, 0); return S(c, Math.round(ax), Math.round(ay)); });
}
/* a ferry's raft, with its hand rail; the rope across the river is drawn live */
export function raft(v){ return memo(`R${v}`, () => { const c = cv(18, 10), g = c.getContext('2d'); poly(g, [[1, 5], [9, 1], [17, 5], [9, 9]], '#8a6238'); poly(g, [[1, 5], [9, 9], [9, 10], [1, 6]], '#5a3a22'); poly(g, [[9, 9], [17, 5], [17, 6], [9, 10]], '#6a4428');
  g.fillStyle = '#b08a52'; for (let i = 3; i < 16; i += 3) g.fillRect(i, 5 - Math.abs(9 - i)*.4 | 0, 1, 1); g.fillStyle = '#4a2e18'; g.fillRect(4, 1, 1, 4); g.fillRect(14, 1, 1, 4); g.fillRect(4, 1, 11, 1);
  outline(c, OUT); return S(c, 9, 8); }); }
/* a riverboat: a long flat-bottomed hull, a deckhouse, a square sail, bales on deck; heading right (flip for left) */
export function riverboat(v){ return memo(`V${v}`, () => { const c = cv(30, 22), g = c.getContext('2d'), ay = 19;
  poly(g, [[2, ay - 5], [27, ay - 6], [25, ay], [5, ay]], '#5a3a22'); poly(g, [[2, ay - 5], [27, ay - 6], [27, ay - 5], [2, ay - 4]], '#8a5a32');
  g.fillStyle = '#6a4428'; g.fillRect(4, ay - 9, 7, 4); g.fillStyle = '#8a6a42'; g.fillRect(4, ay - 10, 7, 1); g.fillStyle = '#e8b04a'; g.fillRect(6, ay - 8, 2, 1);
  g.fillStyle = ['#c8b48a', '#a89a6a', '#b0a080'][v % 3]; g.fillRect(19, ay - 8, 3, 2); g.fillRect(22, ay - 8, 3, 2); g.fillRect(20, ay - 10, 3, 2);
  g.fillStyle = '#3a2416'; g.fillRect(15, ay - 18, 1, 13); poly(g, [[11, ay - 17], [20, ay - 17], [19, ay - 9], [12, ay - 9]], v % 2 ? '#e8e0c8' : '#d0b890'); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(16, ay - 17, 4, 8);
  g.fillStyle = ['#a03a2a', '#2a5a9a', '#3a7a3a'][v % 3]; g.fillRect(15, ay - 20, 3, 2);
  outline(c, OUT); return S(c, 15, ay); }); }
/* the stage coach: a closed body on four wheels, a driver up top, luggage on the roof and a pair of horses; heading right */
export function coach(v){ return memo(`C${v}`, () => { const c = cv(30, 18), g = c.getContext('2d'), ay = 15, body = [['#6a1a1a', '#8a2a24'], ['#1e3a5a', '#2a5080'], ['#2a4a2a', '#3a6a3a']][v % 3];
  // horses
  for (const hx of [21, 25]){ g.fillStyle = v % 2 ? '#5a3a22' : '#3a2a20'; g.fillRect(hx, ay - 6, 4, 3); g.fillRect(hx + 3, ay - 8, 2, 3); g.fillStyle = '#2a1a10'; g.fillRect(hx, ay - 3, 1, 3); g.fillRect(hx + 3, ay - 3, 1, 3); }
  g.fillStyle = '#4a3a2a'; g.fillRect(16, ay - 5, 6, 1);
  // the body, its windows and roof rail
  g.fillStyle = body[0]; g.fillRect(3, ay - 11, 13, 8); g.fillStyle = body[1]; g.fillRect(3, ay - 11, 13, 2); g.fillStyle = '#e8d8a0'; g.fillRect(5, ay - 8, 3, 2); g.fillRect(10, ay - 8, 3, 2);
  g.fillStyle = '#c8a050'; g.fillRect(3, ay - 4, 13, 1); g.fillStyle = '#8a6a3a'; g.fillRect(4, ay - 14, 7, 3); g.fillStyle = '#a07a42'; g.fillRect(4, ay - 14, 7, 1);
  g.fillStyle = '#2a1a10'; g.fillRect(14, ay - 14, 2, 3); g.fillStyle = '#e8c8a0'; g.fillRect(14, ay - 15, 2, 1);
  // wheels
  for (const wx of [5, 13]){ g.fillStyle = '#2a1a10'; g.fillRect(wx - 2, ay - 3, 4, 4); g.fillStyle = '#9a7a4a'; g.fillRect(wx - 1, ay - 2, 2, 2); }
  outline(c, OUT); return S(c, 13, ay); }); }
