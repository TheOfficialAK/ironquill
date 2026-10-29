/* The realm map's art (iq-m5-017): every tree, rock, mountain, house, wall, tower, ship and site on the world map,
   drawn by code in the hall's style (a dark outline, three or four tones lit from the upper left, crisp pixels) and
   baked once into small canvases. The map is isometric like the hall: a map point (x, y) shows at (x - y, (x + y)/2),
   so a building's footprint in map pixels becomes a diamond-sided box on screen. Cosmetic only. */

import { PixelLru } from '../gfx/lru.js';
export const OUT = '#1a120c';
/* every sprite drawn once and kept within a pixel budget (about 3 million pixels, 12 MB; iq-m5-034): the least recently
   asked for is dropped and drawn again if it is wanted again (the map's baked chunks keep their own copies) */
const CACHE = new PixelLru('realm art', 3e6, s => s && s.c ? s.c.width*s.c.height : 1);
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
const memo = (key, make) => CACHE.take(key, make);
/* a sprite: a canvas and the point in it that sits on the ground (ax, ay) */
const S = (c, ax, ay) => ({c, ax, ay, w: c.width, h: c.height});

/* ---------------------------------------------------------------- palettes */
export const PAL = {
  leaf: [['#2c4a22', '#3d6a2c', '#55893a', '#79ad4e'], ['#284020', '#355a28', '#4a7a32', '#6a9a42'], ['#3a4a22', '#566a2c', '#76883a', '#9aa652'],
    ['#5a3a1a', '#8a5222', '#b8722c', '#dca050'], ['#2a3a28', '#3a5236', '#4e6a46', '#6a8658'],
    // 5 birch (light, airy), 6 autumn red, 7 autumn gold, 8 willow (yellow-green), 9 frosted, 10 russet (bracken, dry scrub)
    ['#365a24', '#4f7e2e', '#70a042', '#9cc65e'], ['#4a1a14', '#7a2a1c', '#a8422a', '#d26c3a'], ['#5a4414', '#8a6c1e', '#b8962c', '#e2c452'],
    ['#30421e', '#486226', '#648432', '#88a648'], ['#3e4e46', '#5e7068', '#8ea29c', '#e6eef4'], ['#4a2e18', '#70462a', '#8e6036', '#aa7a46']],
  pine: [['#1c3424', '#24442e', '#2f5a3a', '#40724a'], ['#1e3030', '#284040', '#365652', '#4a6e64']],
  rock: ['#3e3a46', '#57525f', '#78727e', '#9c96a2', '#c0bac4'], snow: ['#b8c2d6', '#d8dfee', '#f2f5fb', '#ffffff'],
  ash: ['#2e2a28', '#45403b', '#5e5750', '#7a7166'], trunk: ['#3a2416', '#5a3a22'],
  roofs: {red: ['#5a2420', '#7e3328', '#a04634', '#c06046'], brown: ['#4a3022', '#6a442c', '#8a5a3a', '#a8744c'], slate: ['#2e3040', '#424660', '#5a607e', '#7a809c'],
    straw: ['#7a6230', '#a0843e', '#c4a652', '#dcc46c'], green: ['#2e4a2a', '#3e6436', '#527e44', '#6c9a56'], dark: ['#26222a', '#38323c', '#4c4652', '#625a68'],
    turf: ['#3e5a2a', '#527236', '#6a8c44', '#e8eef6'], blue: ['#2a3a5a', '#3a5078', '#4e6896', '#6a86b4']},
  walls: {white: ['#a89a84', '#cfc3aa', '#e8dec8'], timber: ['#8a7a5e', '#b8a88a', '#d8cbae'], stone: ['#5e5864', '#7e7884', '#a09aa6'], dark: ['#3e3a40', '#545058', '#6a656e'],
    wood: ['#5a3c24', '#7a5432', '#9a6e44'], sand: ['#9a8a62', '#bca878', '#d8c696'],
    grey: ['#4e4d56', '#6a6972', '#878590']}      // the guild's own grey stone (its seat, iq-m5-036)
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

/* ---------------------------------------------------------------- more trees and undergrowth (28 Oct: "more variety
   including tree types"). Same hand as tree(): a dark outline, three or four tones lit from the upper left; the map
   adds the soft light (litOf) and the cast shadow (shadowOf) as it does for every sprite. */
/* a leafy crown of round clumps (tree()'s way), with the shade speckled low and to the right */
function crown(g, r, ax, cy, clumps, P){
  clumps.sort((a, b) => a[1] - b[1]);
  for (const [ox, oy, rr] of clumps){ disc(g, ax + ox, cy + oy, Math.round(rr), P[1]); disc(g, ax + ox - 1, cy + oy - 1, Math.max(1, Math.round(rr - 1.2)), P[2]); disc(g, ax + ox - rr*.35, cy + oy - rr*.4, Math.max(1, Math.round(rr*.4)), P[3]); }
  for (const [ox, oy, rr] of clumps){ for (let k = 0; k < rr*1.3; k++){ const a = r()*Math.PI*2, d = r()*rr*.8; px(g, Math.round(ax + ox + Math.cos(a)*d + rr*.35), Math.round(cy + oy + Math.sin(a)*d + rr*.35), P[0]); } }
}
/* an oak: a short stout trunk with a root flare and spreading limbs under a broad, low, lumpy crown */
export function oak(size, pal, v){
  return memo(`~oak${size}|${pal}|${v}`, () => {
    const r = rnd(v*6271 + size*53 + pal*17), R = [4, 5, 6][size], H = [8, 10, 12][size], w = R*5 + 8, h = H + R*2 + 6, c = cv(w, h), g = c.getContext('2d'), P = PAL.leaf[pal];
    const ax = Math.floor(w/2), ay = h - 3, top = ay - H + 2;
    g.fillStyle = PAL.trunk[0]; g.fillRect(ax - 1, top, 3, ay - top); g.fillRect(ax - 2, ay - 1, 5, 1); g.fillStyle = PAL.trunk[1]; g.fillRect(ax - 1, top, 1, ay - top - 1);
    for (let i = 1; i <= 2 + size; i++){ px(g, ax - 1 - i, top + 3 - i, PAL.trunk[0]); px(g, ax + 1 + i, top + 2 - i, PAL.trunk[0]); }
    const cy = ay - H - 1, clumps = [[0, 0, R]];
    for (let i = 0; i < 5 + size; i++){ const a = r()*Math.PI*2; clumps.push([Math.cos(a)*R*1.2, Math.sin(a)*R*.42 + R*.05, R*(.5 + r()*.3)]); }
    crown(g, r, ax, cy, clumps, P);
    outline(c, OUT); return S(c, ax, ay); });
}
/* a birch: a slim white trunk with black marks, seen through a light, airy, upright crown of small clumps;
   pal 5 green, 7 autumn gold, 9 frosted (with snow on its upper twigs) */
export function birch(size, pal, v){
  return memo(`~birch${size}|${pal}|${v}`, () => {
    const r = rnd(v*4447 + size*19 + pal*7), H = [11, 14, 17][size], R = [3, 3, 4][size], w = R*4 + 8, h = H + R*2 + 7, c = cv(w, h), g = c.getContext('2d'), P = PAL.leaf[pal], frost = pal === 9;
    const ax = Math.floor(w/2), ay = h - 3, cy = ay - H, bark = ['#2a2622', '#9e9a92', '#e6e2d6'];
    const trunk = (y0, y1, all) => { for (let y = y0; y < y1; y++){ if (!all && r() < .55) continue; px(g, ax, y, bark[2]); if (all || r() < .5) px(g, ax + 1, y, bark[1]); if ((y*7 + v) % 5 === 0) px(g, ax + (y & 1), y, bark[0]); } };
    trunk(cy - R, ay, true);
    // the crown: an upright oval of small clumps with gaps between them
    const n = 7 + size*3, clumps = [];
    for (let i = 0; i < n; i++){ const a = r()*Math.PI*2, d = Math.sqrt(r()); clumps.push([Math.cos(a)*R*1.15*d, Math.sin(a)*R*1.7*d - R*.2, 1 + r()*1.3]); }
    clumps.sort((a, b) => a[1] - b[1]);
    for (const [ox, oy, rr] of clumps){ disc(g, ax + ox, cy + oy, Math.round(rr), P[1]); px(g, Math.round(ax + ox - rr*.4), Math.round(cy + oy - rr*.5), P[2]); if (rr > 1.6) px(g, Math.round(ax + ox - 1), Math.round(cy + oy - 1), P[3]);
      if (frost) px(g, Math.round(ax + ox), Math.round(cy + oy - rr), PAL.snow[3]); }
    for (let k = 0; k < n; k++) px(g, Math.round(ax + (r() - .3)*R*2), Math.round(cy + (r() - .2)*R*2.4), P[0]);
    trunk(cy - R + 1, cy + R*1.6, false);      // the white trunk shows through the gaps
    outline(c, OUT); return S(c, ax, ay); });
}
/* a willow: a short leaning trunk under a dome whose leaves hang in long curtains nearly to the ground */
export function willow(size, v, pal = 8){
  return memo(`~willow${size}|${v}|${pal}`, () => {
    const r = rnd(v*3307 + size*41 + pal), R = [4, 5, 6][size], H = [9, 11, 13][size], w = R*2 + 12, h = H + R + 7, c = cv(w, h), g = c.getContext('2d'), P = PAL.leaf[pal];
    const ax = Math.floor(w/2), ay = h - 3, cy = ay - H, lean = v % 2 ? 1 : -1;
    g.fillStyle = PAL.trunk[0]; for (let y = cy; y < ay; y++){ const o = Math.round((ay - y)/H*lean*1.5); g.fillRect(ax - 1 + o, y, 2, 1); } g.fillStyle = PAL.trunk[1]; g.fillRect(ax - 1, ay - 4, 1, 4);
    // the dome
    for (const ox of [-R*.45, R*.45]) disc(g, ax + ox, cy, Math.round(R*.7), P[1]);
    disc(g, ax, cy - 1, Math.round(R*.75), P[1]); disc(g, ax - 1, cy - 2, Math.max(1, Math.round(R*.5)), P[2]);
    // the curtains: strands falling from the dome's rim, longest at the sides, ragged at the foot; the trunk shows
    // between them in the middle
    for (let x = ax - R - 1; x <= ax + R + 1; x++){ const e = Math.abs(x - ax)/(R + 1), top = cy + Math.round(R*.25*(1 - e)) - 1, mid = Math.abs(x - ax) <= 1;
      const L = Math.round((H - 1)*(mid ? .5 : .85 + e*.2)*(.78 + r()*.22)), bot = Math.min(top + L, ay - 1);
      const col = x < ax - 1 ? ((x & 1) ? P[2] : P[3]) : mid ? P[1] : ((x & 1) ? P[1] : P[0]);
      for (let y = top; y < bot; y++){ const out = Math.round((y - top)/H*(x < ax ? -1 : 1)*e*1.2); px(g, x + out, y, (y - top) % 4 === 3 && r() < .5 ? P[0] : col); } }
    disc(g, ax - R*.4, cy - R*.35, Math.max(1, Math.round(R*.35)), P[3]); px(g, ax - R + 1, cy - 1, P[3]);
    outline(c, OUT); return S(c, ax, ay); });
}
/* a poplar: tall and narrow, a spindle of a crown on a short trunk (along roads and round farms) */
export function poplar(size, pal, v){
  return memo(`~poplar${size}|${pal}|${v}`, () => {
    const r = rnd(v*2203 + size*29 + pal*3), H = [17, 21, 25][size], W = [2, 3, 3][size], w = W*2 + 8, h = H + 5, c = cv(w, h), g = c.getContext('2d'), P = PAL.leaf[pal];
    const ax = Math.floor(w/2), ay = h - 3, top = ay - H; g.fillStyle = PAL.trunk[0]; g.fillRect(ax, ay - 4, 1, 4);
    for (let y = top; y < ay - 3; y++){ const t = (y - top)/(ay - 3 - top), half = Math.max(.6, W*Math.pow(Math.sin(Math.PI*(t*.88 + .08)), .7)) + (r() - .5)*.7, a = Math.round(ax - half), b = Math.round(ax + half);
      g.fillStyle = P[1]; g.fillRect(a, y, b - a + 1, 1); g.fillStyle = P[2]; g.fillRect(a, y, Math.max(1, ax - a + (t < .5 ? 1 : 0)), 1);
      if (r() < .45) px(g, a, y, P[3]); if (r() < .4) px(g, b, y, P[0]); if (r() < .2) px(g, Math.round(ax + (r() - .3)*half), y, P[0]); }
    outline(c, OUT); return S(c, ax, ay); });
}
/* a bare tree: a forked trunk and branching limbs with no leaves. kind 0 dead and grey, 1 charred black (embers at its
   foot), 2 winter-bare with snow on the limbs, 3 a drowned fen snag, greenish with moss */
export function bare(size, v, kind){
  return memo(`~bare${size}|${v}|${kind}`, () => {
    const r = rnd(v*911 + size*7 + kind*131), H = [11, 14, 17][size], w = 16 + size*4, h = H + 6, c = cv(w, h), g = c.getContext('2d'), ax = Math.floor(w/2), ay = h - 3;
    const col = [['#3a322c', '#5e544a'], ['#1c1816', '#36302c'], ['#3e342c', '#645a50'], ['#2e3428', '#4e5a42']][kind], tips = [];
    // a limb: a run of pixels, then two (a charred one: one, broken) shorter limbs that stay within the upper half
    const limb = (x, y, a, len, d, thick) => { let xx = x, yy = y;
      for (let i = 0; i < len; i++){ xx += Math.cos(a); yy += Math.sin(a); px(g, Math.round(xx), Math.round(yy), col[0]); if (thick) px(g, Math.round(xx) - 1, Math.round(yy), col[1]); tips.push([Math.round(xx), Math.round(yy)]); }
      if (d <= 0) return; const n = kind === 1 && r() < .6 ? 1 : 2;
      for (let k = 0; k < n; k++){ const na = Math.max(-Math.PI*.88, Math.min(-Math.PI*.12, a + (k ? 1 : -1)*(.3 + r()*.35))); limb(xx, yy, na, Math.max(2, Math.round(len*(.62 + r()*.2))), d - 1, false); } };
    const tH = Math.round(H*(kind === 1 ? .6 : .42)); g.fillStyle = col[0]; g.fillRect(ax - 1, ay - tH, 2, tH + 1); g.fillStyle = col[1]; g.fillRect(ax - 1, ay - tH, 1, tH);
    if (kind === 1){ limb(ax, ay - tH, -Math.PI/2 + (r() - .5)*.6, Math.round(H*.25), 1, true); px(g, ax, ay - tH - 1, col[0]); }
    else { const L0 = Math.round(H*.34); limb(ax, ay - tH, -Math.PI/2 - .35 - r()*.25, L0, 2, true); limb(ax, ay - tH, -Math.PI/2 + .3 + r()*.25, L0 - 1, 2, true); limb(ax, ay - tH, -Math.PI/2 + (r() - .5)*.2, L0 + 1, 1, false);
      if (size) limb(ax + (v % 2 ? 0 : -1), ay - Math.round(tH*.6), v % 2 ? -.6 : -Math.PI + .6, 2 + size, 0, false); }
    if (kind === 1){ g.fillStyle = '#c8501a'; if (v % 2) g.fillRect(ax - 1, ay - 2, 1, 1); g.fillStyle = '#5e5650'; g.fillRect(ax - 3, ay, 7, 1); }
    if (kind === 2) for (const [x, y] of tips) if (r() < .5){ const d = g.getImageData(x, y - 1, 1, 1).data; if (d[3] === 0) px(g, x, y - 1, PAL.snow[3]); }
    if (kind === 3) for (const [x, y] of tips) if (r() < .25) px(g, x, y, '#5e6e42');
    outline(c, OUT); return S(c, ax, ay); });
}
/* a stump: sawn (a pale ring on top) or charred (black, jagged, an ember at its heart, ash round its foot) */
export function stump(v, charred){
  return memo(`~stump${v}|${charred ? 1 : 0}`, () => {
    const c = cv(10, 10), g = c.getContext('2d'), ax = 5, ay = 8, H = 3 + v % 3, col = charred ? ['#1a1614', '#34302c'] : PAL.trunk;
    if (charred){ g.fillStyle = '#4e4842'; g.fillRect(ax - 4, ay, 9, 1); }
    g.fillStyle = col[0]; g.fillRect(ax - 2, ay - H, 4, H + 1); g.fillRect(ax - 3, ay, 1, 1); g.fillRect(ax + 2, ay, 1, 1); g.fillStyle = col[1]; g.fillRect(ax - 2, ay - H, 1, H);
    if (charred){ px(g, ax - 1, ay - H - 1, col[0]); px(g, ax + 1, ay - H - 2, col[0]); px(g, ax + 1, ay - H - 1, col[0]); if (v % 2 === 0) px(g, ax, ay - H + 1, '#d0602a'); }
    else { g.fillStyle = '#c8a878'; g.fillRect(ax - 2, ay - H, 4, 1); px(g, ax, ay - H, '#8a6a42'); }
    outline(c, OUT); return S(c, ax, ay); });
}
/* a sapling at a wood's edge: a thin stem and a small crown (pal a leaf palette), or a little pine (pal -1) */
export function sapling(pal, v){
  return memo(`~sap${pal}|${v}`, () => {
    const c = cv(9, 12), g = c.getContext('2d'), ax = 4, ay = 10, hgt = 3 + v % 2;
    g.fillStyle = PAL.trunk[0]; g.fillRect(ax, ay - hgt, 1, hgt);
    if (pal < 0){ const P = PAL.pine[v % 2]; poly(g, [[ax + .5, ay - hgt - 6], [ax + 3.5, ay - hgt + 1], [ax - 2.5, ay - hgt + 1]], P[1]); poly(g, [[ax + .5, ay - hgt - 6], [ax + .5, ay - hgt + 1], [ax - 2.5, ay - hgt + 1]], P[2]); }
    else { const P = PAL.leaf[pal]; disc(g, ax, ay - hgt - 2, 2, P[1]); disc(g, ax - 1, ay - hgt - 3, 1, P[2]); px(g, ax - 1, ay - hgt - 4, P[3]); px(g, ax + 1, ay - hgt - 1, P[0]); }
    outline(c, OUT); return S(c, ax, ay); });
}
/* bracken: a low spray of arching fronds, green in summer woods, russet on the hills (pal 10) */
export function bracken(pal, v){
  return memo(`~fern${pal}|${v}`, () => {
    const r = rnd(v*577 + pal), c = cv(13, 8), g = c.getContext('2d'), ax = 6, ay = 6, P = PAL.leaf[pal];
    for (let k = 0; k < 5; k++){ const dir = k < 2 ? -1 : k > 2 ? 1 : (r() < .5 ? -1 : 1), L = 3 + Math.floor(r()*3), bx = ax + (k - 2);
      for (let i = 0; i <= L; i++){ const x = bx + dir*i, y = ay - Math.round(Math.sin(i/L*Math.PI*.8)*3.2) - (k === 2 ? 1 : 0); px(g, x, y, i < L/2 ? P[2] : P[1]); if (i > 0 && i < L) px(g, x, y + 1, i & 1 ? P[1] : P[0]); }
      px(g, bx, ay - 2 - (k === 2 ? 1 : 0), P[3]); }
    outline(c, OUT); return S(c, ax, ay); });
}
/* a flowering shrub: bloom 0 hawthorn (white), 1 dog rose (pink), 2 gorse (yellow), 3 heather (purple, low), 4 elder (cream) */
export function shrub(bloom, v){
  return memo(`~shrub${bloom}|${v}`, () => {
    const r = rnd(v*389 + bloom*23), low = bloom === 3, c = cv(14, 10), g = c.getContext('2d'), ax = 7, ay = 8, P = PAL.leaf[bloom === 2 ? 1 : bloom === 3 ? 4 : 0];
    const fl = [['#f4f0e6', '#c8c4ba'], ['#f08aa8', '#b8506a'], ['#f0d040', '#b8941e'], ['#a868c0', '#6e3a86'], ['#ece4c0', '#b8b088']][bloom];
    const parts = low ? [[-3, -1, 2], [0, -2, 2], [3, -1, 2]] : [[-2, -3, 3], [2, -3, 3], [0, -5, 3]];
    for (const [ox, oy, rr] of parts) disc(g, ax + ox, ay + oy, rr, P[1]);
    for (const [ox, oy, rr] of parts) disc(g, ax + ox - 1, ay + oy - 1, Math.max(1, rr - 1), P[2]);
    px(g, ax - 2, ay - 6, P[3]);
    for (let k = 0; k < (low ? 9 : 11); k++){ const [ox, oy, rr] = parts[Math.floor(r()*parts.length)], a = r()*Math.PI*2, d = r()*rr, x = Math.round(ax + ox + Math.cos(a)*d), y = Math.round(ay + oy + Math.sin(a)*d*.8);
      px(g, x, y, x < ax + 1 && y < ay - 2 ? fl[0] : fl[r() < .5 ? 0 : 1]); }
    outline(c, OUT); return S(c, ax, ay); });
}
/* a rock grown over with moss on its top and lit side */
export function mossyRock(size, v){
  return memo(`~moss${size}|${v}`, () => {
    const base = rock(size, v), c = cv(base.w, base.h), g = c.getContext('2d'); g.drawImage(base.c, 0, 0);
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data, r = rnd(v*53 + size), M = [[62, 90, 36], [86, 120, 46], [118, 152, 60]];
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++){ const i = (y*c.width + x)*4; if (d[i + 3] < 200 || (d[i] < 40 && d[i + 1] < 30)) continue;      // skip the outline
      const up = y < base.ay - (base.ay - 1)*.45 || (i >= c.width*4 && d[i - c.width*4 + 3] < 200); if (!(up || (x < base.ax - 1 && r() < .35))) continue; if (r() < .25) continue;
      const m = M[y < base.ay*.5 ? 2 : x < base.ax ? 1 : 0]; d[i] = m[0]; d[i + 1] = m[1]; d[i + 2] = m[2]; }
    g.putImageData(im, 0, 0); return S(c, base.ax, base.ay); });
}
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
/* a square's centrepiece in little: a fountain's basin with its jet (big for a capital), or a market cross */
export function fountain(big){ return memo(`fo${big ? 1 : 0}`, () => { const r = big ? 5 : 4, c = cv(r*2 + 4, r + 12), g = c.getContext('2d'), cx = r + 2, cy = r + 8;
  disc(g, cx, cy - 1, r, PAL.walls.stone[1]); disc(g, cx, cy - 2, r - 1, '#5a88b8'); disc(g, cx, cy - 2, r - 2, '#7ab0e0'); g.fillStyle = PAL.walls.stone[2]; g.fillRect(cx - 1, cy - 8, 2, 6); g.fillStyle = '#d8eef8'; g.fillRect(cx, cy - 10, 1, 3);
  outline(c, OUT); return S(c, cx, cy + 1); }); }
export function marketCross(){ return memo('mx', () => { const c = cv(8, 14), g = c.getContext('2d'); g.fillStyle = PAL.walls.stone[0]; g.fillRect(1, 10, 6, 3); g.fillStyle = PAL.walls.stone[1]; g.fillRect(3, 2, 2, 9); g.fillRect(1, 4, 6, 2); g.fillStyle = PAL.walls.stone[2]; g.fillRect(3, 2, 1, 9);
  outline(c, OUT); return S(c, 4, 12); }); }
/* ---------------------------------------------------------------- the guild's seat (iq-m5-036)
   The hall on the map grows with the guild in four stages (src/sim/hallgrid.js hallStage; the user's pick, 29 Oct: B,
   the Guild Quarter, in grey stone and slate), never a keep from day one:
   0 the old seat in ruins: one standing corner of the great hall over its overgrown foundations, the founders' fire, two
     tents and their bedrolls;
   1 the hall restored: a grey stone hall under slate with its chimney, a cottage, a fenced vegetable plot, a well;
   2 the grounds: houses round the hall inside a low wall with a gate, on a green with its lanes;
   3 the seat of the guild: a larger hall with a bell cupola, the Map Room tower, many houses, the gate lodge between two
     small towers, an orchard, a pond and the cobbled square with its fountain.
   Every piece stands on its own foot and casts its own shadow from there (so the group reads as buildings standing
   apart, with relief and depth, never one flat sticker); the map adds the soft light (litOf), the banners, the smoke and
   the lit windows. The grounds sit a little west of the hall's map point (where the road from Greywater ends), so they
   keep clear of the town. Cosmetic only. */
const hh = (a, b) => { let h = (a*374761393 + b*668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
/* an isometric box on the map's footprint (x, y, w, d), z0 off the ground and h tall: the lit front-left face, the shaded
   front-right face and the top */
const boxQ = (g, Q, x, y, w, d, z0, h, W, top) => { if (h <= 0) return;
  poly(g, [Q(x, y + d, z0), Q(x + w, y + d, z0), Q(x + w, y + d, z0 + h), Q(x, y + d, z0 + h)], W[2]);
  poly(g, [Q(x + w, y, z0), Q(x + w, y + d, z0), Q(x + w, y + d, z0 + h), Q(x + w, y, z0 + h)], W[1]);
  poly(g, [Q(x, y, z0 + h), Q(x + w, y, z0 + h), Q(x + w, y + d, z0 + h), Q(x, y + d, z0 + h)], top || mix(W[2], '#ffffff', .18)); };
/* old stone: moss and weather stains over a share of the pixels, by position (no random numbers); the outline is kept */
function weather(c, stain, seed, moss = .55){
  const g = c.getContext('2d'), w = c.width, im = g.getImageData(0, 0, w, c.height), D = im.data;
  for (let i = 0; i < D.length; i += 4){ if (D[i + 3] < 200 || D[i] + D[i + 1] + D[i + 2] < 110) continue; const p = i >> 2, n = hh((p % w) + seed*31, ((p / w) | 0) + seed*7)*100;
    if (n < stain*moss){ D[i] = D[i]*.45 + 34; D[i + 1] = D[i + 1]*.45 + 58; D[i + 2] = D[i + 2]*.45 + 22; }      // moss
    else if (n < stain){ D[i] *= .8; D[i + 1] *= .8; D[i + 2] *= .82; } }                                        // weather stains, mortar
  g.putImageData(im, 0, 0);
}
const GREY = 'grey';
/* a block of grey stone (a stretch of the low wall, a gate pier), anchored at its back corner */
function blk(w, d, h, v = 0, stain = 0){
  return memo(`hb${w}|${d}|${h}|${v}|${stain}`, () => { const W = PAL.walls[GREY], c = cv(w + d + 4, (w + d)/2 + h + 4), g = c.getContext('2d'), ox = d + 2, oy = h + 2, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    boxQ(g, Q, 0, 0, w, d, 0, h, W);
    if (stain) weather(c, stain, v, .3); outline(c, OUT); return S(c, ox, oy); });
}
/* a house of the guild's: grey stone under slate, the stone a little weathered */
function stoneHome(w, d, hw, rh, v, chimney = true, wall = GREY){
  return memo(`hh${w}|${d}|${hw}|${rh}|${v}|${chimney ? 1 : 0}|${wall}`, () => { const h = house(w, d, hw, rh, {wall, roof: 'slate', chimney}, v), c = cv(h.w, h.h); c.getContext('2d').drawImage(h.c, 0, 0);
    weather(c, 12, v, .2); return Object.assign(S(c, h.ax, h.ay), {win: h.win, smoke: h.smoke}); });
}
/* the great hall's one standing corner: the gable of its far end, its tall window open to the sky and its right shoulder
   fallen, and a stub of the side wall running forward from it, broken off in steps */
function ruinCorner(v){
  return memo(`hr${v}`, () => { const W = PAL.walls[GREY], LX = 13, LY = 9, T = 2, HX = [12, 13, 14, 16, 17, 18, 19, 18, 13, 12, 12, 7, 6], HY = [12, 12, 12, 12, 11, 11, 4, 3, 2];
    const c = cv(LX + LY + 6, (LX + LY)/2 + 26), g = c.getContext('2d'), ox = LY + 3, oy = 22, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z], cols = [];
    for (let i = 0; i < LX; i++) cols.push([i, 0, 1, T, HX[i]]); for (let j = T; j < LY; j++) cols.push([0, j, T, 1, HY[j]]);
    cols.sort((a, b) => (a[0] + a[2]/2 + a[1] + a[3]/2) - (b[0] + b[2]/2 + b[1] + b[3]/2));
    for (const [x, y, w, d, h] of cols) boxQ(g, Q, x, y, w, d, 0, h, W);
    for (let i = 1; i < LX; i++) if (HX[i] > 11){ const [a, b] = Q(i + .5, T, 10); px(g, Math.round(a), Math.round(b), W[0]); }                   // the string course under the gable
    poly(g, [Q(4.5, T, 3), Q(8.5, T, 3), Q(8.5, T, 12), Q(6.5, T, 15.5), Q(4.5, T, 12)], '#24202c');                                         // the tall window, open to the sky
    poly(g, [Q(6.25, T, 3), Q(6.75, T, 3), Q(6.75, T, 13), Q(6.25, T, 13)], W[1]);                                                           // its mullion
    poly(g, [Q(T, 4, 4), Q(T, 5.5, 4), Q(T, 5.5, 8), Q(T, 4, 8)], '#1c1824');                                                                // a window in the side wall
    weather(c, 10, v, .45); outline(c, OUT); return S(c, ox, oy); });
}
/* the overgrown foundations of a building that stood here once: a ring of stones, a course or two high, with gaps */
function found(w, d, v, hmax = 3){
  return memo(`hf${w}|${d}|${v}|${hmax}`, () => { const W = PAL.walls[GREY], r = rnd(v*977 + w*13 + d), c = cv(w + d + 4, (w + d)/2 + hmax + 4), g = c.getContext('2d'), ox = d + 2, oy = hmax + 2, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    const ring = []; for (let i = 0; i < w; i++) ring.push([i, 0]); for (let j = 1; j < d; j++) ring.push([w - 1, j]); for (let i = w - 2; i >= 0; i--) ring.push([i, d - 1]); for (let j = d - 2; j > 0; j--) ring.push([0, j]);
    let h = 2, gap = 0; const cols = ring.map(([x, y]) => { if (gap > 0){ gap--; return [x, y, 0]; } if (r() < .07){ gap = 1 + Math.floor(r()*2); return [x, y, 0]; }
      if (r() < .3) h = Math.max(1, Math.min(hmax, h + (r() < .5 ? -1 : 1))); return [x, y, h]; });
    cols.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
    for (const [x, y, hc] of cols) boxQ(g, Q, x, y, 1, 1, 0, hc, W);
    weather(c, 40, v, .7); outline(c, OUT); return S(c, ox, oy); });
}
/* a post-and-rail fence round a w x d plot, a gap for its gate at the front */
function fence(w, d){
  return memo(`hp${w}|${d}`, () => { const c = cv(w + d + 4, (w + d)/2 + 9), g = c.getContext('2d'), ox = d + 2, oy = 6, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z], Wd = PAL.walls.wood;
    const post = (x, y) => { const [a, b] = Q(x, y, 0); g.fillStyle = Wd[0]; g.fillRect(Math.round(a), Math.round(b) - 3, 1, 4); g.fillStyle = Wd[2]; g.fillRect(Math.round(a), Math.round(b) - 3, 1, 1); };
    const rail = (x1, y1, x2, y2) => { const [a1, b1] = Q(x1, y1, 2), [a2, b2] = Q(x2, y2, 2), N = Math.max(1, Math.round(Math.abs(a2 - a1))); g.fillStyle = Wd[1]; for (let k = 0; k <= N; k++) g.fillRect(Math.round(a1 + (a2 - a1)*k/N), Math.round(b1 + (b2 - b1)*k/N), 1, 1); };
    const gx = Math.round(w*.6);
    rail(0, 0, w, 0); rail(0, 0, 0, d); for (let i = 0; i <= w; i += 3) post(i, 0); for (let j = 3; j <= d; j += 3) post(0, j);
    rail(w, 0, w, d); rail(0, d, gx, d); rail(gx + 2, d, w, d); for (let j = 3; j <= d; j += 3) post(w, j); for (const i of [3, 6, gx, gx + 2, w]) if (i <= w) post(i, d);
    return S(c, ox, oy); });
}
/* a square tower under a pyramid of slate (the Map Room's), its finial gilded */
function capTower(s, hgt, v){
  return memo(`hc${s}|${hgt}|${v}`, () => { const t = tower(s, hgt, GREY, v), ch = Math.round(s*1.7), c = cv(t.w, t.h + ch), g = c.getContext('2d'); g.drawImage(t.c, 0, ch);
    const ox = t.ax, oy = t.ay + ch, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z], R = PAL.roofs.slate, o = 1, cap = cv(c.width, c.height), cg = cap.getContext('2d'), ap = Q(s/2, s/2, hgt + ch);
    poly(cg, [Q(-o, s + o, hgt), Q(s + o, s + o, hgt), ap], R[2]); poly(cg, [Q(s + o, -o, hgt), Q(s + o, s + o, hgt), ap], R[1]);
    for (let k = 1; k < 3; k++){ const z = hgt + ch*k/3.2, f = 1 - k/3.2, [a1, b1] = Q(s/2 - (s/2 + o)*f, s/2 + (s/2 + o)*f, z), [a2, b2] = Q(s/2 + (s/2 + o)*f, s/2 + (s/2 + o)*f, z), N = Math.max(1, Math.round(Math.abs(a2 - a1)));
      for (let q = 0; q <= N; q++) px(cg, Math.round(a1 + (a2 - a1)*q/N), Math.round(b1 + (b2 - b1)*q/N), R[1]); }
    outline(cap, OUT); g.drawImage(cap, 0, 0); g.fillStyle = '#e8c860'; g.fillRect(Math.round(ap[0]), Math.round(ap[1]) - 2, 1, 2);
    { const [a, b] = Q(s/2, s, hgt*.72); g.fillStyle = '#26222e'; g.fillRect(Math.round(a) - 1, Math.round(b) - 2, 2, 3); }        // the Map Room's window
    return Object.assign(S(c, ox, oy), {top: [Math.round(ap[0]) - ox, Math.round(ap[1]) - 2 - oy], win: [[Math.round(Q(s/2, s, hgt*.72)[0]) - 1, Math.round(Q(s/2, s, hgt*.72)[1]) - 2]]}); });
}
/* the bell cupola on the great hall's ridge */
function cupola(){
  return memo('hcu', () => { const W = PAL.walls[GREY], R = PAL.roofs.slate, c = cv(14, 18), g = c.getContext('2d'), ox = 6, oy = 13, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    boxQ(g, Q, 0, 0, 3, 3, 0, 4, W); poly(g, [Q(.7, 3, .6), Q(2.3, 3, .6), Q(2.3, 3, 3.2), Q(.7, 3, 3.2)], '#262230'); px(g, Math.round(Q(1.5, 3, 2)[0]), Math.round(Q(1.5, 3, 2)[1]), '#e8c860');
    const ap = Q(1.5, 1.5, 9); poly(g, [Q(-1, 4, 4), Q(4, 4, 4), ap], R[2]); poly(g, [Q(4, -1, 4), Q(4, 4, 4), ap], R[1]);
    outline(c, OUT); g.fillStyle = '#e8c860'; g.fillRect(Math.round(ap[0]), Math.round(ap[1]) - 2, 1, 2); return S(c, ox, oy); });
}
/* a sprite's shadow on the ground: each column's pixels laid away from the light (right and down by their height over
   that column's foot), so a long wall or a house casts from its own base rather than from one point */
const MASKS = new WeakMap();
function castMask(sp){
  let m = MASKS.get(sp); if (m) return m;
  const w = sp.c.width, h = sp.c.height, D = sp.c.getContext('2d').getImageData(0, 0, w, h).data, foot = new Int16Array(w).fill(-1);
  for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (D[(y*w + x)*4 + 3] > 150){ foot[x] = y; break; }
  const mc = cv(w + h + 2, h + Math.ceil(h*.4) + 3), mw = mc.width, mg = mc.getContext('2d'), im = mg.createImageData(mw, mc.height), M = im.data;
  for (let x = 0; x < w; x++){ const f = foot[x]; if (f < 0) continue;
    for (let y = 0; y <= f; y++){ if (D[(y*w + x)*4 + 3] <= 150) continue; const hg = f - y, X = x + hg, Y = Math.round(f + hg*.4); M[(Y*mw + X)*4 + 3] = 255; M[((Y + 1)*mw + X)*4 + 3] = 255; } }
  mg.putImageData(im, 0, 0); MASKS.set(sp, mc); return mc;
}
/* the guild's seat at a stage (0..3) and rank (0 F .. 6 S: a stage reached at its higher rank has a little more of
   everything); fr is the camp fire's frame (stage 0 only). Returns the sprite, anchored at the hall's map point, with
   the points the map needs, all relative to the anchor: win (windows that light at night), smoke (chimneys and the fire),
   flags ([x, y, big]: the foot of each banner's pole), lights ([x, y, r]), box (the tap area), label (where the name goes) */
export function hallSeat(stage, rank, fr = 0){
  const st = Math.max(0, Math.min(3, stage | 0)), more = (rank | 0) >= [9, 2, 4, 6][st] ? 1 : 0, f = st ? 0 : ((fr | 0) % 3 + 3) % 3;
  return memo(`hs${st}|${more}|${f}`, () => seatOf(st, more, f));
}
/* where the grounds' middle sits from the hall's map point, on screen: a little west, clear of Greywater */
export const SEAT_SHIFT = [-10, -1];
function seatOf(st, more, fr){
  const items = [], ground = [], flags = [], lights = [], E = [16, 18, 20, 22][st];
  const put = (sp, x, y, o = {}) => { items.push({sp, x, y, z: o.z || 0, d: o.d != null ? o.d : x + y + ((o.fw || 0) + (o.fd || 0))/2, sh: o.sh !== false}); return sp; };
  const home = (w, d, hw, rh, x, y, v, o = {}) => put(stoneHome(w, d, hw, rh, v, o.chimney !== false, o.wall || GREY), x, y, {fw: w, fd: d});
  const nat = (sp, x, y) => put(sp, x, y);
  const quad = (g, Q, x, y, w, d, col) => poly(g, [Q(x, y), Q(x + w, y), Q(x + w, y + d), Q(x, y + d)], col);
  const speck = (g, Q, x, y, w, d, cols, rate, seed) => { for (let i = 0; i < w; i++) for (let j = 0; j < d; j++){ const n = hh(Math.round(x + i)*7 + seed, Math.round(y + j)*13 + seed); if (n >= rate) continue; const [a, b] = Q(x + i + .5, y + j + .5); g.fillStyle = cols[Math.floor(n/rate*cols.length) % cols.length]; g.fillRect(Math.round(a), Math.round(b), 1, 1); } };
  const lane = (g, Q, pts, wd, col) => { for (let k = 1; k < pts.length; k++){ const [x1, y1] = pts[k - 1], [x2, y2] = pts[k], L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1)/L*wd/2, ny = (x2 - x1)/L*wd/2;
    poly(g, [Q(x1 + nx, y1 + ny), Q(x2 + nx, y2 + ny), Q(x2 - nx, y2 - ny), Q(x1 - nx, y1 - ny)], col); } for (const [x, y] of pts) quad(g, Q, x - wd/2, y - wd/2, wd, wd, col); };
  const DIRT = ['#6a5238', '#5a4630', '#7a6040'], LAWN = '#56803a', LAWNS = ['#4c7434', '#64903f', '#5e8a3c'];
  const plot = (x, y, w, d) => ground.push((g, Q) => { quad(g, Q, x, y, w, d, '#4a3624'); for (let j = 1; j < d; j += 2) for (let i = 1; i < w; i++){ const [a, b] = Q(x + i, y + j + .5); px(g, Math.round(a), Math.round(b), (i*3 + j) % 4 ? '#557a32' : '#86b04e'); } });
  const pond = (cx, cy, rx, ry) => ground.push((g, Q) => { const [a, b] = Q(cx, cy), A = rx*1.4, B = ry*.75;
    const ell = (k, col) => { g.fillStyle = col; for (let yy = -Math.ceil(B + k); yy <= B + k; yy++){ const w = Math.round((A + k)*Math.sqrt(Math.max(0, 1 - (yy/(B + k))**2))); g.fillRect(Math.round(a - w), Math.round(b + yy), w*2 + 1, 1); } };
    ell(1, '#3a3020'); ell(0, '#2e5878'); ell(-1, '#3a6e94'); g.fillStyle = '#8ab8d8'; g.fillRect(Math.round(a - A*.4), Math.round(b - B*.3), 3, 1); g.fillRect(Math.round(a + A*.2), Math.round(b + B*.2), 2, 1); });
  const lawn = R => ground.push((g, Q) => { quad(g, Q, -R, -R, R*2, R*2, LAWN); speck(g, Q, -R, -R, R*2, R*2, LAWNS, .45, 3); });
  // the low wall round the grounds (stage 2 on): the back runs first, the front runs last, a gate in the front-right run
  // (the side the road comes in from, from Greywater)
  const walls = (R, g0, g1, hgt) => { const T = 1.5;
    put(blk(R*2, T, hgt, 1, 14), -R, -R, {d: -999}); put(blk(T, R*2, hgt, 2, 14), -R, -R, {d: -998});
    put(blk(R*2, T, hgt, 3, 14), -R, R - T, {d: 999}); put(blk(T, g0 + R, hgt, 4, 14), R - T, -R, {d: 998}); put(blk(T, R - g1, hgt, 5, 14), R - T, g1, {d: 999.5});
    for (const [x, y, d] of [[-R - .5, -R - .5, -1000], [R - 2, -R - .5, -997], [-R - .5, R - 2, 998.6], [R - 2, R - 2, 1001]]) put(blk(2.5, 2.5, hgt + 1, 7, 10), x, y, {d}); };
  if (st === 0){
    // the founders' camp in the corner of the great hall that still stands
    ground.push((g, Q) => { speck(g, Q, -6, -10, 12, 14, DIRT, .45, 1); speck(g, Q, -3, -6, 7, 6, DIRT, .9, 2); g.globalAlpha = .7; lane(g, Q, [[5, -3], [12, -8], [E + 6, -E + 2]], 1.6, DIRT[0]); g.globalAlpha = 1;
      for (const [x, y, c1] of [[-3, -5, '#7a3a2a'], [2, 1, '#3a4a6a']]){ quad(g, Q, x, y, 1.6, 4, c1); quad(g, Q, x, y, 1.6, 1, '#d8c8a0'); } });          // two bedrolls by the fire
    put(found(13, 22, 1, 3), -7, -12, {fw: 13, fd: 22, d: -10});
    put(found(8, 7, 2, 2), 10, -17, {fw: 8, fd: 7}); put(found(7, 6, 3, 2), -21, 2, {fw: 7, fd: 6});
    put(ruinCorner(1), -7, -12, {fw: 13, fd: 9, d: -9});
    put(tent(0), -3, 2); put(tent(1), 4, -6);
    put(campfire(fr), 0, -2, {sh: false}); lights.push([0, -2, 3, 18]); flags.push([-3, -2, 0, 0]);
    nat(bush(0, 3), -11, 6); nat(bush(4, 6), 10, 3); nat(bracken(0, 2), 8, -10); nat(bracken(0, 4), -4, 11); nat(bush(1, 2), 6, -17); nat(sapling(0, 1), 3, 9);
    nat(oak(0, 0, 3), -21, -5); nat(pine(0, 0, 2), 15, -15); nat(tree(0, 1, 5), -15, 13); nat(bracken(10, 3), -13, -3);
  }
  else if (st === 1){
    ground.push((g, Q) => { speck(g, Q, -9, 3, 14, 5, DIRT, .55, 4); lane(g, Q, [[10.5, -4], [12, -9], [E + 6, -E + 2]], 2.4, DIRT[0]); lane(g, Q, [[-4, 4], [-4, 8], [-7, 11]], 1.5, DIRT[1]); });
    put(found(7, 6, 5, 2), -22, -16, {fw: 7, fd: 6});
    home(20, 11, 8, 7, -10, -8, 1); flags.push([10, -2.5, 15, 1]); lights.push([-4, 3, 2, 10]);
    home(8, 7, 5, 5, 13, -7, 2);
    plot(-16, 7, 9, 7); put(fence(9, 7), -16, 7, {fw: 9, fd: 7, sh: false});
    if (more) home(5, 5, 4, 3, -18, -6, 3, {wall: 'wood', chimney: false});
    nat(oak(0, 0, 5), -21, 0); nat(tree(0, 1, 4), -20, -12); nat(pine(0, 0, 4), 16, -14); nat(bush(0, 2), 3, 13); put(well(), 7, 10); nat(shrub(1, 3), -17, -10);
  }
  else if (st === 2){
    const R = 20;
    lawn(R); ground.push((g, Q) => { lane(g, Q, [[R + 2, -6.5], [12, -6.5], [12, 6], [-4, 6], [-4, 3]], 2.4, DIRT[0]); lane(g, Q, [[-6, 6], [-13, 9]], 1.6, DIRT[1]); lane(g, Q, [[12, -6.5], [12, -11]], 1.6, DIRT[1]); lane(g, Q, [[-10, -5], [-14, -11]], 1.6, DIRT[1]); });
    walls(R, -9, -4, 3); put(blk(2, 2, 5, 8, 10), R - 2, -10.5, {d: 998.2}); put(blk(2, 2, 5, 9, 10), R - 2, -4, {d: 999.2}); lights.push([R, -6.5, 5, 9]);      // a lamp at the gate
    home(18, 10, 8, 7, -9, -7, 1); flags.push([9, -2, 15, 1]); lights.push([-4, 3, 2, 10]);
    home(8, 7, 5, 5, -18, -18, 2); home(8, 6, 5, 5, -18, 5, 3); home(7, 7, 5, 5, 8, -18, 4);
    if (more) home(7, 6, 5, 4, 11, 3, 5);
    nat(tree(1, 0, 7), -5, 14); nat(tree(0, 2, 3), 3, 16); nat(bush(0, 1), -16, -6); nat(bush(4, 5), 16, -14); nat(shrub(0, 2), -13, 16);
  }
  else {
    const R = 22, G0 = -6, G1 = 2;
    lawn(R); ground.push((g, Q) => {
      lane(g, Q, [[R + 2, -2], [7, -2], [5, 4]], 2.6, DIRT[0]); lane(g, Q, [[-8, 7], [-13, 2]], 1.6, DIRT[1]); lane(g, Q, [[11, -3], [13, -9]], 1.6, DIRT[1]); lane(g, Q, [[-4, 12], [-1, 16]], 1.4, DIRT[1]);
      quad(g, Q, -8, 3, 14, 9, '#66606a'); speck(g, Q, -8, 3, 14, 9, ['#7e7884', '#5a5460', '#8a8490'], .7, 6);                         // the square, cobbled
      const [a, b] = Q(-1, 7.5); g.fillStyle = '#4a4650'; g.fillRect(Math.round(a) - 3, Math.round(b) - 1, 7, 3); g.fillStyle = '#9a96a2'; g.fillRect(Math.round(a) - 3, Math.round(b) - 2, 7, 1); g.fillStyle = '#3a6e94'; g.fillRect(Math.round(a) - 2, Math.round(b) - 1, 5, 1);
      g.fillStyle = '#9a96a2'; g.fillRect(Math.round(a), Math.round(b) - 4, 1, 3); g.fillStyle = '#cfe6f2'; g.fillRect(Math.round(a), Math.round(b) - 6, 1, 2); });          // its fountain
    pond(-8, 13, 4, 3);
    walls(R, G0, G1, 3); lights.push([R, (G0 + G1)/2, 6, 10], [-1, 7.5, 3, 9]);      // lamps at the gate and by the fountain
    home(22, 12, 10, 8, -11, -10, 1); put(cupola(), -1.5, -5.5, {z: 18, sh: false, d: 2.6}); lights.push([-5, 2, 2, 12]);
    { const tw = put(capTower(7, 26, 1), 2, -19, {fw: 7, fd: 7}); flags.push([2, -19, 0, 1, tw.top[0], tw.top[1]]); }
    home(8, 7, 5, 5, -21, -13, 2); home(7, 6, 5, 5, -20, -21, 3); home(7, 6, 5, 5, 13, 10, 4); home(6, 6, 5, 4, -21, 13, 5); home(7, 6, 5, 5, 12, -16, 8);
    if (more){ home(6, 6, 5, 4, 13, 1, 6); home(6, 5, 4, 4, -11, -21, 7); }
    for (const [x, y, v] of [[-19, 2, 1], [-14, 3, 2], [-19, 7, 3], [-14, 8, 4]]) nat(tree(0, v % 2 ? 0 : 2, v + 20), x, y);      // the orchard
    nat(bush(0, 4), 18, -12); nat(bush(4, 2), -12, 17);
    // the gate lodge between its two small towers, astride the wall
    put(stoneHome(3, 8, 4, 3, 9, false), R - 2.5, G0, {fw: 3, fd: 8, d: 1002});
    for (const y of [G0 - 3, G1]){ put(tower(3, 8, GREY, 3), R - 2.5, y, {d: 1003 + y/100}); flags.push([R - 1, y + 1.5, 10, 0]); }
  }
  // lay it out: the ground, then every piece's cast shadow from its own foot, then the pieces from back to front
  let x0 = -E*2 - 2, y0 = -E - 2, x1 = E*2 + 2, y1 = E + 2;
  for (const it of items){ const sx = it.x - it.y - it.sp.ax, sy = (it.x + it.y)/2 - it.z - it.sp.ay; x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx + it.sp.w); y1 = Math.max(y1, sy + it.sp.h); }
  const ox = Math.ceil(-x0) + 1, oy = Math.ceil(-y0) + 1, W = Math.ceil(x1 - x0) + 48, H = Math.ceil(y1 - y0) + 20, c = cv(W, H), g = c.getContext('2d'), Q = (x, y, z = 0) => [ox + x - y, oy + (x + y)/2 - z];
  for (const f of ground) f(g, Q);
  items.sort((a, b) => a.d - b.d);
  const spot = it => { const [sx, sy] = Q(it.x, it.y, it.z); return [Math.round(sx) - it.sp.ax, Math.round(sy) - it.sp.ay]; };
  const sc = cv(W, H), sg = sc.getContext('2d');
  for (const it of items) if (it.sh){ const [dx, dy] = spot(it); sg.drawImage(castMask(it.sp), dx, dy); }
  sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#081008'; sg.fillRect(0, 0, W, H);
  g.globalAlpha = .38; g.drawImage(sc, 0, 0); g.globalAlpha = 1;
  // the anchor: the hall's map point, east of the grounds' middle
  const ax = ox - SEAT_SHIFT[0], ay = oy - SEAT_SHIFT[1], win = [], smoke = [];
  for (const it of items){ const [dx, dy] = spot(it); g.drawImage(it.sp.c, dx, dy);
    if (it.sp.win) for (const [a, b] of it.sp.win) win.push([dx + a - ax, dy + b - ay]);
    if (it.sp.smoke) smoke.push([dx + it.sp.smoke[0] - ax, dy + it.sp.smoke[1] - ay]); }
  const at = (x, y, z) => { const [a, b] = Q(x, y, z); return [Math.round(a) - ax, Math.round(b) - ay]; };
  if (st === 0) smoke.push(at(0, -2, 7));
  // a window hidden behind a nearer house or a tree does not shine through it at night: keep those still seen as glass
  const D = g.getImageData(0, 0, W, H).data, glass = (x, y) => { const i = (y*W + x)*4; return D[i + 3] > 200 && D[i] < 60 && D[i + 1] < 60 && D[i + 2] < 80 && D[i + 2] > D[i]; };
  const shown = win.filter(([a, b]) => { const x = a + ax, y = b + ay; return x >= 0 && y >= 0 && x + 1 < W && y + 1 < H && glass(x, y + 1) && glass(x + 1, y + 1); });      // the lower row (the eaves may hang over the upper)
  return Object.assign(S(c, ax, ay), {win: shown, smoke, lights: lights.map(([x, y, z, r]) => [...at(x, y, z), r]),
    flags: flags.map(([x, y, z, big, dx = 0, dy = 0]) => { const [a, b] = at(x, y, z); return [a + dx, b + dy, big]; }),
    box: [x0 + SEAT_SHIFT[0], y0 + SEAT_SHIFT[1], x1 - x0, y1 - y0].map(Math.round), label: [SEAT_SHIFT[0], SEAT_SHIFT[1] + E + 2], stage: st});
}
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
export function coach(v, fr = 0, full = false){ return memo(`C${v}|${fr & 1}|${full ? 1 : 0}`, () => { const c = cv(30, 18), g = c.getContext('2d'), ay = 15, body = [['#6a1a1a', '#8a2a24'], ['#1e3a5a', '#2a5080'], ['#2a4a2a', '#3a6a3a']][v % 3];
  // horses
  for (const hx of [21, 25]){ g.fillStyle = v % 2 ? '#5a3a22' : '#3a2a20'; g.fillRect(hx, ay - 6, 4, 3); g.fillRect(hx + 3, ay - 8, 2, 3); g.fillStyle = '#2a1a10'; const st = fr & 1; g.fillRect(hx + st, ay - 3, 1, 3); g.fillRect(hx + 3 - st, ay - 3, 1, 3); if (st){ g.fillRect(hx - 1, ay - 1, 1, 1); g.fillRect(hx + 4, ay - 1, 1, 1); } }
  g.fillStyle = '#4a3a2a'; g.fillRect(16, ay - 5, 6, 1);
  // the body, its windows and roof rail
  g.fillStyle = body[0]; g.fillRect(3, ay - 11, 13, 8); g.fillStyle = body[1]; g.fillRect(3, ay - 11, 13, 2); g.fillStyle = '#e8d8a0'; g.fillRect(5, ay - 8, 3, 2); g.fillRect(10, ay - 8, 3, 2);
  if (full){ for (const [wx, sk, hr] of [[6, '#f0d0b0', '#3a2416'], [11, '#e2b890', '#a6acba']]){ g.fillStyle = hr; g.fillRect(wx, ay - 8, 2, 1); g.fillStyle = sk; g.fillRect(wx, ay - 7, 2, 1); } }
  g.fillStyle = '#c8a050'; g.fillRect(3, ay - 4, 13, 1); g.fillStyle = '#8a6a3a'; g.fillRect(4, ay - 14, 7, 3); g.fillStyle = '#a07a42'; g.fillRect(4, ay - 14, 7, 1);
  g.fillStyle = '#2a1a10'; g.fillRect(14, ay - 14, 2, 3); g.fillStyle = '#e8c8a0'; g.fillRect(14, ay - 15, 2, 1);
  // wheels
  for (const wx of [5, 13]){ g.fillStyle = '#2a1a10'; g.fillRect(wx - 2, ay - 3, 4, 4); g.fillStyle = '#9a7a4a'; g.fillRect(wx - 1, ay - 2, 2, 2); }
  outline(c, OUT); return S(c, 13, ay); }); }

/* ---------------------------------------------------------------- people and beasts on the roads
   The realm's units, at the map's scale (a person stands about nine pixels tall, like the coach's horses): heroes by
   class, other guilds' heroes in their colours, pilgrims, spearmen, merchants, drovers, shepherds and cultists; horses,
   mules, sheep and a dog; wagons as isometric boxes on wheels behind a harnessed horse; a handcart for the wounded; a
   camp's tent and fire. Every sprite is baked once per kind, pose, facing and frame (a four-step walk: legs apart,
   passing with the body a pixel higher, the other leg forward, passing) and drawn with drawImage after that. Side views
   face right; flip() mirrors them for the left. Thin things held (poles, blades, bows, staffs, banners) are drawn after
   the outline so they stay one pixel wide. */
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v)*t).toString(16).padStart(2, '0')).join('');
const tones = c => [mix(c, '#ffffff', .28), c, mix(c, '#000000', .32)];
const STEEL = ['#e2e6ee', '#a6acba', '#6a7082'], SKIN = ['#f0d0b0', '#e2b890', '#c8946a', '#9a6a46'], HAIR = ['#3a2416', '#6a4422', '#a87a3a', '#2a2420', '#8a8a8a'];
export const GUILD = ['#1e2a5a', '#e8b04a'];
/* a look: what a person wears and carries. name is kind|c1|c2|v (colours for guild heroes, v a variant seed) */
export function look(name){
  return memo('L' + name, () => {
    const [k, a1, a2, vs] = name.split('|'), c1 = a1 || GUILD[0], c2 = a2 || GUILD[1], v = (vs || 0) | 0, r = rnd(v*131 + 7), skin = SKIN[Math.floor(r()*SKIN.length)], hair = HAIR[Math.floor(r()*4)];
    const base = {skin, hair, head: 'hair', hc: null, body: tones('#8a7a5a'), tab: null, trim: null, legs: tones('#5a4a38'), boots: '#2a1c12', robe: false, cloak: null, hold: null, gem: null, shield: null, pack: null, quiver: false, beard: null, plume: null};
    const own = c1 !== GUILD[0];
    switch (k){
      case 'knight': return Object.assign(base, {head: 'helm', hc: STEEL, plume: c2, body: STEEL, tab: c1, trim: c2, legs: [STEEL[1], STEEL[2], '#4a5060'], boots: '#3a3440', cloak: tones(mix(c1, '#000000', .1)), hold: 'sword', shield: [c1, c2]});
      case 'ranger': return Object.assign(base, {head: 'hood', hc: own ? tones(c1) : tones('#456e2e'), body: tones('#5e7e34'), trim: '#6a4a2a', legs: tones('#6a5038'), boots: '#3a2618', cloak: own ? tones(c1) : tones('#3a5a28'), hold: 'bow', quiver: true});
      case 'mage': { const rc = own ? c1 : '#5a3a9a'; return Object.assign(base, {head: 'wizard', hc: tones(rc), body: tones(rc), trim: own ? c2 : '#e8c860', robe: true, hold: 'staff', gem: own ? c2 : '#7ae0ff', beard: v % 2 ? '#d8d8e0' : null}); }
      case 'cleric': return Object.assign(base, {head: 'coif', hc: ['#fbf8ee', '#e4dccb', '#b8ae98'], body: ['#fbf8ee', '#e4dccb', '#b8ae98'], tab: own ? c1 : '#d8a838', trim: own ? c2 : '#f0d060', robe: true, hold: 'mace', boots: '#6a5030'});
      case 'pilgrim': { const cl = ['#cfc4a8', '#a89a7a', '#8a8272', '#b8a888'][v % 4]; return Object.assign(base, {head: 'hood', hc: tones(cl), body: tones(cl), robe: true, trim: '#5a4630', hold: 'stick', pack: v % 3 === 0 ? '#7a5a3a' : null}); }
      case 'spear': return Object.assign(base, {head: 'kettle', hc: STEEL, body: tones('#a89876'), tab: c1 === GUILD[0] ? '#8a2a24' : c1, trim: c2 === GUILD[1] ? '#e0c070' : c2, legs: tones('#5e5040'), hold: 'spear', shield: v % 3 === 0 ? [c1 === GUILD[0] ? '#8a2a24' : c1, '#e8dcc0'] : null});
      case 'merchant': { const cl = ['#2a5a8a', '#7a2a3a', '#3a6a3a', '#8a6a2a'][v % 4]; return Object.assign(base, {head: 'hat', hc: tones(v % 2 ? '#5a3a22' : '#3a3a4a'), body: tones(cl), trim: '#d8b050', legs: tones('#4a3a2a'), pack: '#8a6a42', hold: 'stick'}); }
      case 'drover': return Object.assign(base, {head: v % 2 ? 'hat' : 'hair', hc: tones('#c8a858'), body: tones(['#8a7a52', '#6a5a42', '#7a6a5a'][v % 3]), trim: '#4a3220', legs: tones('#5a4a34'), hold: 'stick'});
      case 'shepherd': return Object.assign(base, {head: 'hat', hc: tones('#d0b660'), body: tones('#7e6e4e'), cloak: tones('#6a5034'), trim: '#4a3220', legs: tones('#5a4a34'), hold: 'crook'});
      case 'cultist': return Object.assign(base, {skin: '#d8c0a8', head: 'hood', hc: tones('#9a2018'), body: tones('#8a1c16'), robe: true, trim: '#1a0e0c', hold: v % 3 === 0 ? 'torch' : v % 3 === 1 ? 'blade' : null});
      case 'carter': return Object.assign(base, {head: v % 2 ? 'hat' : 'hair', hc: tones('#b89a52'), body: tones(['#6a7a8a', '#8a6a4a', '#5a6a4a'][v % 3]), trim: '#3a2a1a', legs: tones('#4a3a2a')});
      case 'ferry': return Object.assign(base, {body: tones('#5a4a6a'), trim: '#3a2a1a', legs: tones('#4a3a2a')});
      case 'scout': return Object.assign(base, {head: 'hood', hc: tones(c1), body: tones('#5a5a52'), cloak: tones(c1), trim: c2, legs: tones('#4a3a2a'), hold: 'spear'});
    }
    return base; });
}
/* a person: look name, pose (walk, stand or sit), face (r: side, heading right; f: towards the viewer; b: away), frame
   0-3, and what is held over the look's own (a lantern or a torch at night, a banner [c1, c2]); rain puts hoods up */
export function person(name, pose, face, fr, opt){
  const o = opt || {}, L0 = look(name), wet = o.rain && (L0.head === 'hair' || L0.head === 'hat'), key = `P${name}|${pose}|${face}|${fr}|${o.hold || ''}|${o.flag ? o.flag.join('') : ''}|${wet ? 1 : 0}`;
  return memo(key, () => {
    const L = Object.assign({}, L0), W = 22, H = 28, ax = 10, ay = 25, c = cv(W, H), g = c.getContext('2d');
    if (o.hold) L.hold = o.hold; if (o.flag){ L.hold = 'banner'; L.flag = o.flag; }
    if (wet){ L.head = 'hood'; L.hc = L.cloak || tones(mix(L.body[1], '#3a3a40', .4)); }
    const R = (x, y, w, h, col) => { if (!col) return; g.fillStyle = col; g.fillRect(x, y, w, h); };
    const sit = pose === 'sit', walk = pose === 'walk', b = walk && (fr & 1) ? 1 : 0, Y = ay - b + (sit ? 2 : 0), hand = [];
    const lc = L.robe ? L.body : L.legs;
    if (face === 'r'){
      // behind the body: the cloak, the pack, the quiver
      if (L.cloak){ R(ax - 2, Y - 6, 1, sit ? 5 : 4, L.cloak[2]); if (walk) R(ax - 3, Y - 3 + (b ? 0 : 1), 1, 1, L.cloak[2]); }
      if (L.pack){ R(ax - 3, Y - 7, 2, 3, L.pack); R(ax - 3, Y - 7, 2, 1, mix(L.pack, '#ffffff', .25)); }
      if (L.quiver){ R(ax - 2, Y - 8, 1, 4, '#5a3a20'); R(ax - 2, Y - 9, 1, 1, '#e8e0d0'); R(ax - 3, Y - 9, 1, 1, '#c03a2a'); }
      // the legs
      if (sit){ R(ax - 1, ay - 2, 3, 2, lc[1]); R(ax + 1, ay - 3, 2, 1, lc[0]); R(ax + 2, ay - 2, 1, 1, lc[2]); R(ax + 2, ay - 1, 2, 1, L.boots); }
      else if (L.robe){ const n = 3 + b; R(ax - 1, ay - n, 3, n, lc[1]); R(ax + 1, ay - n, 1, n, lc[2]); R(ax - 1, ay - n, 1, n - 1, lc[0]);
        if (walk && !b) R(fr ? ax - 2 : ax + 2, ay - 1, 1, 1, lc[2]); R(ax + (fr === 0 ? 2 : 1), ay - 1, 1, 1, L.boots); }
      else if (!walk || b){ const n = 3 + b; R(ax - 1, ay - n, 2, n - 1, lc[1]); R(ax - 1, ay - n, 1, n - 1, lc[2]); R(ax - 1, ay - 1, 3, 1, L.boots); }
      else { const near = fr === 0 ? lc[0] : lc[2], far = fr === 0 ? lc[2] : lc[0];
        // the leg going back, then the leg going forward (the far one darker)
        const back = fr === 0 ? far : near, fwd = fr === 0 ? near : far;
        R(ax - 1, ay - 3, 1, 1, back); R(ax - 2, ay - 2, 1, 1, back); R(ax - 3, ay - 1, 2, 1, L.boots);
        R(ax, ay - 3, 1, 1, fwd); R(ax + 1, ay - 2, 1, 1, fwd); R(ax + 1, ay - 1, 2, 1, L.boots); }
      // the body
      R(ax - 1, Y - 6, 3, 3, L.body[1]); R(ax - 1, Y - 6, 2, 1, L.body[0]); R(ax + 1, Y - 5, 1, 2, L.body[2]);
      if (L.tab){ R(ax, Y - 6, 2, 3, L.tab); R(ax + 1, Y - 4, 1, 1, mix(L.tab, '#000000', .3)); }
      if (L.trim) R(ax - 1, Y - 4, 3, 1, L.trim);
      // the head
      const hy = Y - 9; R(ax - 1, hy, 3, 3, L.skin); R(ax + 1, hy + 1, 1, 1, mix(L.skin, '#3a2010', .6));
      headSide(R, L, ax, hy);
      // the near arm and hand
      const sw = !walk ? 1 : fr === 0 ? 2 : fr === 2 ? 0 : 1, hx = sit ? ax + 2 : ax - 1 + sw, hyy = sit ? Y - 5 : Y - 4;
      R(ax, Y - 6, 1, 1, L.body[2]); if (!sit) R(sw === 2 ? ax + 1 : sw === 0 ? ax - 1 : ax, Y - 5, 1, 1, L.body[2]); R(hx, hyy, 1, 1, L.skin); hand.push(hx, hyy);
      // a shield on the far arm, out in front
      if (L.shield && !sit){ R(ax + 1, Y - 6, 2, 4, L.shield[0]); R(ax + 2, Y - 6, 1, 3, mix(L.shield[0], '#000000', .25)); R(ax + 1, Y - 5, 2, 1, L.shield[1]); }
    } else {
      const back = face === 'b', sgn = back ? -1 : 1;
      if (back && L.cloak){ R(ax - 1, Y - 6, 3, 5 - (walk && !b ? 0 : 0), L.cloak[1]); }
      // the legs: one lifted on the stepping frames
      if (L.robe){ const n = 3 + b; R(ax - 1, ay - n, 3, n, lc[1]); R(ax + 1, ay - n, 1, n, lc[2]); R(ax - 2, ay - 1, 5, 1, lc[2]); R(ax - 1, ay - 1, 3, 1, lc[1]);
        if (walk && !b) R(fr === 0 ? ax - 1 : ax + 1, ay - 1, 1, 1, L.boots); }
      else { const n = 3 + b, lift = walk && !b ? (fr === 0 ? -1 : 1) : 0;
        for (const s of [-1, 1]){ const up = s === lift ? 1 : 0; R(ax + s, ay - n, 1, n - 1 - up, s < 0 ? lc[0] : lc[2]); R(ax + s, ay - 1 - up, 1, 1, L.boots); }
        R(ax, ay - n, 1, 1, lc[2]); }
      // the body and arms
      R(ax - 1, Y - 6, 3, 3, L.body[1]); R(ax - 1, Y - 6, 1, 3, L.body[0]); R(ax + 1, Y - 6, 1, 3, L.body[2]);
      if (back){ if (L.cloak) R(ax - 1, Y - 6, 3, 4, L.cloak[1]), R(ax - 1, Y - 6, 1, 4, L.cloak[0]); if (L.pack){ R(ax - 1, Y - 6, 3, 3, L.pack); R(ax - 1, Y - 6, 3, 1, mix(L.pack, '#ffffff', .25)); }
        if (L.quiver){ R(ax + 1, Y - 8, 1, 4, '#5a3a20'); R(ax + 1, Y - 9, 1, 1, '#e8e0d0'); } }
      else { if (L.tab) R(ax, Y - 6, 1, 3, L.tab); if (L.trim) R(ax - 1, Y - 4, 3, 1, L.trim); if (L.tab) R(ax, Y - 4, 1, 1, L.tab); }
      if (back && L.trim && !L.cloak && !L.pack) R(ax - 1, Y - 4, 3, 1, L.trim);
      const swing = walk && !b ? (fr === 0 ? 1 : -1) : 0;
      for (const s of [-1, 1]){ const up = s*swing > 0 ? 1 : 0; R(ax + s*2, Y - 6, 1, 2 - up, s < 0 ? L.body[0] : L.body[2]); R(ax + s*2, Y - 4 - up, 1, 1, L.skin); }
      const hs = back ? 1 : -1; hand.push(ax + hs*2, Y - 4 - (hs*swing > 0 ? 1 : 0));
      // the head
      const hy = Y - 9; R(ax - 1, hy, 3, 3, L.skin); headFront(R, L, ax, hy, back);
      if (L.shield){ const sx = back ? ax - 3 : ax + 1; R(sx, Y - 6, 3, 4, L.shield[0]); R(sx + (back ? 0 : 2), Y - 6, 1, 4, mix(L.shield[0], '#000000', .25)); R(sx + 1, Y - 6, 1, 4, L.shield[1]); R(sx, Y - 5, 3, 1, L.shield[1]); }
      void sgn;
    }
    outline(c, OUT);
    held(g, R, L, face, fr, hand[0], hand[1], Y, ay, sit, walk);
    return Object.assign(S(c, ax, ay), {top: Y - 10, hand}); });
}
function headSide(R, L, ax, hy){
  const h = L.head, c = L.hc || [L.hair, L.hair, L.hair];
  if (h === 'helm'){ R(ax - 1, hy, 3, 1, c[0]); R(ax - 1, hy + 1, 1, 2, c[1]); R(ax + 1, hy + 1, 1, 1, c[2]); R(ax, hy + 2, 1, 1, c[1]); if (L.plume) R(ax - 1, hy - 1, 2, 1, L.plume); }
  else if (h === 'kettle'){ R(ax - 2, hy, 5, 1, c[1]); R(ax - 1, hy - 1, 3, 1, c[0]); R(ax - 1, hy + 1, 1, 1, L.hair); }
  else if (h === 'hood'){ R(ax - 1, hy - 1, 2, 1, c[1]); R(ax - 1, hy, 3, 1, c[1]); R(ax - 1, hy, 1, 1, c[0]); R(ax - 1, hy + 1, 1, 2, c[1]); R(ax - 2, hy, 1, 2, c[2]); R(ax + 1, hy + 2, 1, 1, mix(L.skin, '#000000', .25)); }
  else if (h === 'wizard'){ R(ax - 2, hy, 5, 1, c[1]); R(ax - 1, hy - 1, 3, 1, c[1]); R(ax - 1, hy - 1, 1, 1, c[0]); R(ax - 1, hy - 2, 2, 1, c[1]); R(ax - 2, hy - 3, 1, 1, c[1]); R(ax - 1, hy + 1, 1, 1, L.hair); if (L.beard){ R(ax, hy + 2, 2, 1, L.beard); R(ax + 1, hy + 3, 1, 1, L.beard); } }
  else if (h === 'hat'){ R(ax - 2, hy, 5, 1, c[1]); R(ax - 1, hy - 1, 3, 1, c[0]); R(ax - 1, hy + 1, 1, 1, L.hair); }
  else if (h === 'coif'){ R(ax - 1, hy, 3, 1, c[0]); R(ax - 1, hy + 1, 1, 2, c[1]); R(ax - 1, hy, 3, 1, c[0]); R(ax, hy, 2, 1, L.trim || c[1]); }
  else { R(ax - 1, hy, 3, 1, L.hair); R(ax - 1, hy + 1, 1, 1, L.hair); }
}
function headFront(R, L, ax, hy, back){
  const h = L.head, c = L.hc || [L.hair, L.hair, L.hair], eye = mix(L.skin, '#2a1408', .65);
  if (back){ const col = h === 'hair' ? L.hair : c[1]; R(ax - 1, hy, 3, 3, col); R(ax - 1, hy, 1, 2, h === 'hair' ? L.hair : c[0]); }
  if (h === 'helm'){ R(ax - 1, hy, 3, 1, c[0]); if (!back){ R(ax - 1, hy + 1, 1, 2, c[1]); R(ax + 1, hy + 1, 1, 2, c[2]); R(ax, hy + 1, 1, 1, '#2a2a34'); } if (L.plume) R(ax, hy - 1, 1, 1, L.plume); }
  else if (h === 'kettle'){ R(ax - 2, hy, 5, 1, c[1]); R(ax - 1, hy - 1, 3, 1, c[0]); if (!back){ R(ax - 1, hy + 1, 1, 1, eye); R(ax + 1, hy + 1, 1, 1, eye); } }
  else if (h === 'hood'){ R(ax - 1, hy - 1, 3, 1, c[1]); R(ax - 1, hy - 1, 1, 1, c[0]); if (!back){ R(ax - 1, hy, 3, 1, c[1]); R(ax - 1, hy + 1, 1, 2, c[0]); R(ax + 1, hy + 1, 1, 2, c[2]); R(ax, hy + 1, 1, 1, eye); } }
  else if (h === 'wizard'){ R(ax - 2, hy, 5, 1, c[1]); R(ax - 1, hy - 1, 3, 1, c[1]); R(ax, hy - 2, 1, 1, c[1]); R(ax, hy - 3, 1, 1, c[0]); if (!back){ R(ax - 1, hy + 1, 1, 1, eye); R(ax + 1, hy + 1, 1, 1, eye); if (L.beard) R(ax - 1, hy + 2, 3, 1, L.beard), R(ax, hy + 3, 1, 1, L.beard); } }
  else if (h === 'hat'){ R(ax - 2, hy, 5, 1, c[1]); R(ax - 1, hy - 1, 3, 1, c[0]); if (!back){ R(ax - 1, hy + 1, 1, 1, eye); R(ax + 1, hy + 1, 1, 1, eye); } }
  else if (h === 'coif'){ R(ax - 1, hy, 3, 1, c[0]); if (!back){ R(ax - 1, hy + 1, 1, 2, c[1]); R(ax + 1, hy + 1, 1, 2, c[2]); R(ax, hy, 1, 1, L.trim || c[1]); R(ax, hy + 1, 1, 1, eye); } }
  else if (!back){ R(ax - 1, hy, 3, 1, L.hair); R(ax - 1, hy + 1, 1, 1, eye); R(ax + 1, hy + 1, 1, 1, eye); }
}
/* what a person holds, drawn after the outline so it stays thin; (hx, hy) is the hand */
function held(g, R, L, face, fr, hx, hy, Y, ay, sit, walk){
  const h = L.hold; if (!h || hx == null) return;
  const wood = '#5a3a20', woodL = '#8a6034', side = face === 'r', px2 = side ? hx + 1 : hx + (face === 'b' ? 1 : -1);
  if (sit && h !== 'banner'){ if (h === 'staff' || h === 'spear' || h === 'crook'){ for (let k = 0; k < 9; k++) R(hx + 2 - Math.floor(k/3), hy + 3 - k, 1, 1, k > 7 ? (L.gem || STEEL[0]) : wood); } return; }
  if (h === 'sword'){ if (side){ R(hx + 1, hy, 1, 1, '#3a2a1a'); R(hx + 1, hy + 1, 1, 1, STEEL[1]); R(hx + 2, hy + 2, 1, 1, STEEL[0]); } else { R(px2, hy + 1, 1, 2, STEEL[0]); R(px2, hy, 1, 1, '#3a2a1a'); } return; }
  if (h === 'blade'){ R(px2, hy - 2, 1, 2, '#c8ccd4'); R(px2 + (side ? 1 : 0), hy - 3, 1, 1, '#e8ecf0'); return; }
  if (h === 'mace'){ R(px2, hy - 1, 1, 2, wood); R(px2, hy - 3, 2, 2, STEEL[1]); R(px2, hy - 3, 1, 1, STEEL[0]); return; }
  if (h === 'bow'){ const bx = side ? hx + 1 : px2; R(bx + (side ? 1 : 0), hy - 3, 1, 1, wood); R(bx + (side ? 1 : 0), hy + 2, 1, 1, wood); R(bx + (side ? 2 : 0), hy - 2, 1, 4, woodL); R(bx + (side ? 1 : 0), hy - 2, 1, 4, 'rgba(230,226,210,.75)'); return; }
  if (h === 'torch'){ R(px2, hy - 2, 1, 3, wood); R(px2, hy - 4, 1, 2, fr & 1 ? '#ffb040' : '#ff8a2a'); R(px2, hy - 5 + (fr & 1), 1, 1, '#ffe08a'); return; }
  if (h === 'lantern'){ R(px2, hy + 1, 1, 1, '#2a2018'); R(px2, hy + 2, 1, 2, '#ffd86a'); R(px2, hy + 4, 1, 1, '#2a2018'); return; }
  // the long ones: a staff, a spear, a crook, a walking stick, a banner pole, standing on the ground by the feet
  const top = h === 'banner' ? Y - 17 : h === 'spear' ? Y - 13 : h === 'staff' ? Y - 12 : h === 'crook' ? Y - 11 : Y - 9, bot = ay - 1, x = px2;
  R(x, top, 1, bot - top + 1, h === 'banner' ? '#3a2416' : wood); R(x, top, 1, Math.min(4, bot - top), h === 'banner' ? '#5a3a22' : woodL);
  if (h === 'spear'){ R(x, top - 2, 1, 2, STEEL[0]); R(x, top, 1, 1, STEEL[2]); }
  if (h === 'staff'){ R(x - 1, top - 1, 3, 2, OUT); R(x, top - 2, 1, 1, OUT); R(x, top - 1, 1, 1, L.gem); R(x, top, 1, 1, mix(L.gem, '#000000', .3)); }
  if (h === 'crook'){ R(x + (side ? 1 : -1), top - 1, 1, 1, wood); R(x + (side ? 2 : -2), top, 1, 2, wood); R(x, top - 1, 1, 1, wood); }
  if (h === 'banner'){ const [c1, c2] = L.flag, dir = side ? -1 : face === 'b' ? 1 : -1, wave = fr & 1, fw = 6, fh = 5;
    R(x, top - 1, 1, 1, '#e8c860');
    if (L.flag[2] === 'p'){ // a pennant: a long tapering tongue of cloth, the guild's blue over the squad's colours
      for (let i = 1; i <= 8; i++){ const xx = x + dir*i, hh = Math.max(1, 5 - Math.floor(i*4/8)), dy = (i > 3 && ((i + wave) & 1)) ? 1 : 0;
        R(xx, top + dy - 1, 1, hh + 2, OUT); R(xx, top + dy, 1, hh, GUILD[0]); if (hh > 2) R(xx, top + dy + hh - 2, 1, 2, c1); else R(xx, top + dy + hh - 1, 1, 1, c1); if (i === 2) R(xx, top + dy + 1, 1, 1, c2); }
      R(x + dir*9, top + 1 + wave, 1, 1, OUT); return; }
    // the cloth streams back from the pole, its free edge rippling and cut in a swallowtail; a band in the second colour
    for (let i = 1; i <= fw; i++){ const xx = x + dir*i, dy = (i > 2 && ((i + wave) & 1)) ? 1 : 0, tail = i === fw;
      R(xx, top + dy - 1, 1, fh + 2, OUT); R(xx, top + dy, 1, fh, i === 1 ? mix(c1, '#ffffff', .2) : c1); R(xx, top + dy + 2, 1, 1, c2); if (tail) R(xx, top + dy + 2, 1, 1, OUT); }
    R(x + dir*(fw + 1), top + 1 + ((fw + 1 + wave) & 1), 1, fh - 2, OUT); }
}

/* a horse, side on and heading right, walking (frames 0-3); with a rider (a look name) in the saddle, the saddlecloth in
   the rider's first colour; tack: 'collar' for one in harness */
const HORSE = [['#a46c3c', '#7c4a28', '#563220', '#2a1a12'], ['#4c4444', '#302a2a', '#1e1818', '#121010'], ['#d4d0ca', '#aaa6a0', '#7c7872', '#5a5650'],
  ['#ba7a40', '#96582a', '#6e3e1c', '#5a2e14'], ['#caa86c', '#a2844e', '#7a6034', '#3a2a1a']];
export function horse(v, fr, rider, tack){
  return memo(`h${v}|${fr}|${rider || ''}|${tack || ''}`, () => {
    const c = cv(20, 24), g = c.getContext('2d'), ax = 9, ay = 21, H = HORSE[v % HORSE.length], R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    // legs: the far pair darker; on the stepping frames one pair reaches forward and one back
    const st = fr & 1 ? 0 : fr === 0 ? 1 : -1, leg = (x, d, col) => { R(x, ay - 4, 1, 2, col); R(x + d, ay - 2, 1, 1, col); R(x + d, ay - 1, 1, 1, '#1a1210'); };
    leg(ax + 2, -st, H[2]); leg(ax - 2, st, H[2]); leg(ax + 3, st, H[1]); leg(ax - 3, -st, H[1]);
    // the tail, swishing
    R(ax - 5, ay - 7, 1, 2, H[3]); R(ax - 6 + (fr === 1 ? 1 : 0), ay - 5, 1, 2, H[3]);
    // the body: lit along the back, dark along the belly; the neck and head reach up and forward
    R(ax - 4, ay - 7, 8, 3, H[1]); R(ax - 4, ay - 7, 7, 1, H[0]); R(ax - 3, ay - 5, 6, 1, H[2]); R(ax - 4, ay - 7, 1, 1, H[1]);
    R(ax + 3, ay - 9, 2, 2, H[1]); R(ax + 3, ay - 9, 1, 1, H[0]); R(ax + 4, ay - 11, 2, 2, H[1]); R(ax + 5, ay - 10, 2, 1, H[1]); R(ax + 6, ay - 9, 1, 1, H[2]);
    R(ax + 4, ay - 12, 1, 1, H[2]); R(ax + 2, ay - 9, 1, 1, H[3]); R(ax + 3, ay - 10, 1, 1, H[3]); R(ax + 4, ay - 11, 1, 1, H[3]); R(ax + 5, ay - 11, 1, 1, '#1a1210');
    if (tack === 'collar'){ R(ax + 3, ay - 8, 1, 3, '#3a2416'); R(ax + 2, ay - 8, 1, 1, '#c8a050'); R(ax - 1, ay - 7, 1, 3, '#3a2416'); }
    let top = ay - 12;
    if (rider){ const L = look(rider), sc = L.cloak ? L.cloak[1] : L.tab || L.body[1];
      R(ax - 2, ay - 8, 4, 1, '#4a2e1a'); R(ax - 2, ay - 7, 3, 2, sc); R(ax - 2, ay - 5, 3, 1, mix(sc, '#000000', .3));
      if (L.cloak){ R(ax - 3, ay - 11, 1, 3, L.cloak[2]); R(ax - 4, ay - 9, 1, 1, L.cloak[2]); }
      R(ax - 1, ay - 11, 3, 3, L.body[1]); R(ax - 1, ay - 11, 2, 1, L.body[0]); if (L.tab) R(ax, ay - 11, 2, 3, L.tab); if (L.trim) R(ax - 1, ay - 9, 3, 1, L.trim);
      R(ax, ay - 8, 1, 3, L.legs[2]); R(ax, ay - 5, 2, 1, L.boots);
      R(ax - 1, ay - 14, 3, 3, L.skin); R(ax + 1, ay - 13, 1, 1, mix(L.skin, '#3a2010', .6)); headSide(R, L, ax, ay - 14);
      R(ax + 1, ay - 10, 1, 1, L.body[2]); R(ax + 2, ay - 10, 1, 1, L.skin); top = ay - 15; }
    outline(c, OUT);
    // reins from the hand to the bit
    if (rider){ R(ax + 3, ay - 10, 2, 1, '#2a1a10'); const L = look(rider); if (L.hold === 'spear'){ R(ax + 2, ay - 20, 1, 13, '#5a3a20'); R(ax + 2, ay - 22, 1, 2, STEEL[0]); R(ax + 1, ay - 19, 1, 2, L.trim || L.body[1]); R(ax, ay - 19, 1, 1, L.trim || L.body[1]); top = ay - 22; } }
    return Object.assign(S(c, ax, ay), {top}); });
}
/* a pack mule with its panniers; heading right */
export function mule(v, fr){
  return memo(`u${v}|${fr}`, () => {
    const c = cv(16, 14), g = c.getContext('2d'), ax = 7, ay = 12, H = v % 2 ? ['#9a8a78', '#76685a', '#54483e'] : ['#7a6452', '#5a4838', '#3e3228'], R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const st = fr & 1 ? 0 : fr === 0 ? 1 : -1, leg = (x, d, col) => { R(x, ay - 3, 1, 1, col); R(x + d, ay - 2, 1, 1, col); R(x + d, ay - 1, 1, 1, '#1a1210'); };
    leg(ax + 2, -st, H[2]); leg(ax - 2, st, H[2]); leg(ax + 3, st, H[1]); leg(ax - 3, -st, H[1]);
    R(ax - 4, ay - 6, 1, 2, H[2]); R(ax - 3, ay - 6, 7, 3, H[1]); R(ax - 3, ay - 6, 6, 1, H[0]); R(ax - 2, ay - 4, 5, 1, H[2]);
    R(ax + 4, ay - 7, 2, 2, H[1]); R(ax + 5, ay - 6, 2, 1, H[1]); R(ax + 6, ay - 6, 1, 1, '#c8bca8'); R(ax + 4, ay - 9, 1, 2, H[2]); R(ax + 5, ay - 9, 1, 1, H[2]);
    // the load: two panniers and a bundle lashed on top
    const load = ['#b8a070', '#8a6a42', '#a08a5a', '#c8b488'][v % 4]; R(ax - 3, ay - 9, 5, 3, load); R(ax - 3, ay - 9, 5, 1, mix(load, '#ffffff', .25)); R(ax - 2, ay - 6, 3, 2, mix(load, '#000000', .2)); R(ax - 1, ay - 9, 1, 4, '#3a2416');
    outline(c, OUT); return S(c, ax, ay); });
}
/* a sheep (frame 0 head up, 1 grazing, 2-3 walking), a black one now and then; a sheepdog */
export function sheep(v, fr){
  return memo(`e${v % 9 === 4 ? 1 : 0}|${fr}`, () => {
    const c = cv(10, 8), g = c.getContext('2d'), ax = 4, ay = 7, blk = v % 9 === 4, W = blk ? ['#5a524c', '#403a36', '#2c2624'] : ['#f6f2e6', '#dcd6c8', '#b4ac9c'], R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const a = fr === 2 ? 1 : 0, b2 = fr === 3 ? 1 : 0; R(ax - 2 + a, ay - 2, 1, 2, '#2a2220'); R(ax + 1 - b2, ay - 2, 1, 2, '#2a2220');
    R(ax - 3, ay - 5, 5, 3, W[1]); R(ax - 2, ay - 6, 3, 1, W[1]); R(ax - 3, ay - 5, 3, 1, W[0]); R(ax - 2, ay - 6, 2, 1, W[0]); R(ax - 2, ay - 3, 4, 1, W[2]);
    const hy = fr === 1 ? ay - 3 : ay - 5; R(ax + 2, hy, 2, 2, '#2e2622'); R(ax + 2, hy - 1, 1, 1, '#2e2622');
    outline(c, OUT); return S(c, ax, ay); });
}
export function dog(fr){
  return memo(`g${fr}`, () => { const c = cv(10, 8), g = c.getContext('2d'), ax = 4, ay = 7, R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const st = fr & 1; R(ax - 2 + st, ay - 2, 1, 2, '#1a1414'); R(ax + 1 - st, ay - 2, 1, 2, '#1a1414');
    R(ax - 3, ay - 4, 5, 2, '#2a2424'); R(ax - 2, ay - 3, 3, 1, '#e8e4dc'); R(ax + 2, ay - 5, 2, 2, '#2a2424'); R(ax + 3, ay - 4, 1, 1, '#e8e4dc'); R(ax + 2, ay - 6, 1, 1, '#2a2424'); R(ax - 4, ay - 5 + st, 1, 2, '#2a2424');
    outline(c, OUT); return S(c, ax, ay); });
}
/* a wagon on the road, seen from the isometric camera like the houses: a plank bed on four wheels, covered with a
   hooped canvas or heaped with sacks, barrels and hay, a carter on the box and a horse in the shafts. dir is the map
   direction it travels: 0 +x (down-right on screen), 1 +y (down-left), 2 -x (up-left), 3 -y (up-right) */
const WAGON_DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export function wagon(v, dir, fr, lamp){
  return memo(`w${v}|${dir}|${fr}|${lamp ? 1 : 0}`, () => {
    const c = cv(48, 40), g = c.getContext('2d'), ox = 24, oy = 27, [d0, d1] = WAGON_DIRS[dir], n0 = -d1, n1 = d0, wood = PAL.walls.wood;
    const Q = (u, s, z) => [ox + (u*d0 + s*n0) - (u*d1 + s*n1), oy + ((u*d0 + s*n0) + (u*d1 + s*n1))/2 - z];
    const depth = (u, s) => (u*d0 + s*n0) + (u*d1 + s*n1), covered = v % 3 !== 2, L = 5, Wd = 3, toward = d0 + d1 > 0, right = d0 - d1 > 0;
    const wheel = (u, s, near) => { const pts = []; for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*2; pts.push(Q(u + Math.cos(a)*2.6, s, 2.6 + Math.sin(a)*2.6)); } poly(g, pts, near ? '#3a2416' : '#2a1a10');
      const [hx, hy] = Q(u, s, 2.6), a = fr*Math.PI/4, [sx, sy] = Q(u + Math.cos(a)*1.6, s, 2.6 + Math.sin(a)*1.6), [tx, ty] = Q(u - Math.cos(a)*1.6, s, 2.6 - Math.sin(a)*1.6);
      g.fillStyle = '#8a6a3a'; g.fillRect(Math.round(sx), Math.round(sy), 1, 1); g.fillRect(Math.round(tx), Math.round(ty), 1, 1); g.fillStyle = '#b08a52'; g.fillRect(Math.round(hx), Math.round(hy), 1, 1); };
    const nearS = (n0 + n1) > 0 ? Wd : -Wd;
    const hs = horse(v + 1, fr, null, 'collar'), hsp = right ? hs : flip(hs), [hx, hy] = Q(L + 7, 0, 0);
    const drawHorse = () => { // the shafts, then the horse
      for (const s of [-1.4, 1.4]){ const [a1, b1] = Q(L, s, 3.5), [a2, b2] = Q(L + 6, s, 4.5); g.fillStyle = wood[0]; for (let k = 0; k <= 8; k++) g.fillRect(Math.round(a1 + (a2 - a1)*k/8), Math.round(b1 + (b2 - b1)*k/8), 1, 1); }
      g.drawImage(hsp.c, Math.round(hx - hsp.ax), Math.round(hy - hsp.ay)); };
    if (!toward) drawHorse();
    for (const u of [-3.2, 3.2]) wheel(u, -nearS, false);
    // the bed: its inside, the far walls, the load, then the near walls
    poly(g, [Q(-L, -Wd, 4), Q(L, -Wd, 4), Q(L, Wd, 4), Q(-L, Wd, 4)], wood[0]);
    const faces = [[[-L, -Wd], [L, -Wd]], [[L, -Wd], [L, Wd]], [[L, Wd], [-L, Wd]], [[-L, Wd], [-L, -Wd]]].map(([p1, p2]) => ({p1, p2, mid: depth((p1[0] + p2[0])/2, (p1[1] + p2[1])/2)}));
    const face = (f, col, z0, z1) => poly(g, [Q(f.p1[0], f.p1[1], z0), Q(f.p2[0], f.p2[1], z0), Q(f.p2[0], f.p2[1], z1), Q(f.p1[0], f.p1[1], z1)], col);
    faces.sort((a, b) => a.mid - b.mid); const far = faces.slice(0, 2), near = faces.slice(2);
    for (const f of far) face(f, wood[1], 4, 6.5);
    const driver = () => { const p = person('carter|||' + v, 'sit', 'r', 0, lamp ? {hold: 'lantern'} : null), sp = right ? p : flip(p), [dx, dy] = Q(L - 1.5, 0, 5); g.drawImage(sp.c, Math.round(dx - sp.ax), Math.round(dy - sp.ay)); };
    if (covered){ // the canvas over its hoops: strips across the bed, far side first
      const cl = [['#f0e6cc', '#d8cca8', '#b4a682'], ['#e4dcc4', '#c4b898', '#9c9070'], ['#d8c8a0', '#b8a47a', '#948058']][v % 3], N = 8, strips = [];
      for (let i = 0; i < N; i++){ const s1 = -Wd + i*2*Wd/N, s2 = s1 + 2*Wd/N, z1 = 6 + Math.sqrt(Math.max(0, 1 - (s1/Wd)**2))*4.5, z2 = 6 + Math.sqrt(Math.max(0, 1 - (s2/Wd)**2))*4.5;
        strips.push({s1, s2, z1, z2, d: depth(0, (s1 + s2)/2), lit: ((s1 + s2)/2)*(n0 - n1) < 0}); }
      if (!toward) driver();
      strips.sort((a, b) => a.d - b.d);
      for (const st of strips){ const top = Math.abs(st.s1 + st.s2) < 2*Wd/N*1.5; poly(g, [Q(-L + .5, st.s1, st.z1), Q(L - 1.5, st.s1, st.z1), Q(L - 1.5, st.s2, st.z2), Q(-L + .5, st.s2, st.z2)], top ? cl[0] : st.lit ? cl[0] : cl[1]); }
      // the end of the bonnet that faces the viewer: the puckered opening at the back, or the front over the carter
      const endU = toward ? -L + .5 : L - 1.5, arch = []; for (let i = 0; i <= 10; i++){ const s = -Wd + i*2*Wd/10; arch.push(Q(endU, s, 6 + Math.sqrt(Math.max(0, 1 - (s/Wd)**2))*4.5)); }
      poly(g, arch.concat([Q(endU, Wd, 6), Q(endU, -Wd, 6)]), cl[2]); if (toward){ const inner = []; for (let i = 2; i <= 8; i++){ const s = -Wd + i*2*Wd/10; inner.push(Q(endU, s, 6 + Math.sqrt(Math.max(0, 1 - (s/Wd)**2))*3)); } poly(g, inner.concat([Q(endU, Wd*.6, 6), Q(endU, -Wd*.6, 6)]), '#3a2e22'); }
      // the hoops showing through the canvas
      for (const u of [-2, 1.5]){ g.fillStyle = cl[1]; for (let i = 0; i <= 10; i++){ const s = -Wd + i*2*Wd/10, [a, b] = Q(u, s, 6 + Math.sqrt(Math.max(0, 1 - (s/Wd)**2))*4.5); g.fillRect(Math.round(a), Math.round(b), 1, 1); } } }
    else { // an open bed: sacks, a barrel or two and a heap of hay
      if (!toward) driver();
      const load = [[-3, -1.5, 'sack'], [-3, 1.5, 'barrel'], [-.5, 0, 'hay'], [1.5, -1.5, 'sack'], [1.5, 1.5, 'sack']].map(([u, s, k]) => ({u, s, k, d: depth(u, s)})).sort((a, b) => a.d - b.d);
      for (const it of load){ const [a, b] = Q(it.u, it.s, 6);
        if (it.k === 'sack'){ g.fillStyle = '#c8b488'; g.fillRect(Math.round(a) - 2, Math.round(b) - 2, 4, 3); g.fillStyle = '#e0d0a8'; g.fillRect(Math.round(a) - 2, Math.round(b) - 2, 2, 1); g.fillStyle = '#8a7a52'; g.fillRect(Math.round(a) + 1, Math.round(b), 1, 1); }
        else if (it.k === 'barrel'){ g.fillStyle = '#6a4428'; g.fillRect(Math.round(a) - 1, Math.round(b) - 4, 3, 5); g.fillStyle = '#8a5a32'; g.fillRect(Math.round(a) - 1, Math.round(b) - 4, 1, 5); g.fillStyle = '#3a3030'; g.fillRect(Math.round(a) - 1, Math.round(b) - 3, 3, 1); g.fillRect(Math.round(a) - 1, Math.round(b) - 1, 3, 1); }
        else { disc(g, a, b - 2, 3, '#c8a84e'); disc(g, a - 1, b - 3, 2, '#e0c466'); } } }
    for (const f of near){ const mu = (f.p1[0] + f.p2[0])/2, ms = (f.p1[1] + f.p2[1])/2, lit = mu*d1 + ms*n1 > mu*d0 + ms*n0; face(f, lit ? wood[2] : wood[1], 4, 6.5); }
    for (const f of near){ const [a1, b1] = Q(f.p1[0], f.p1[1], 6.5), [a2, b2] = Q(f.p2[0], f.p2[1], 6.5); g.fillStyle = mix(wood[2], '#ffffff', .2); const N = Math.max(1, Math.round(Math.abs(a2 - a1))); for (let k = 0; k <= N; k++) g.fillRect(Math.round(a1 + (a2 - a1)*k/N), Math.round(b1 + (b2 - b1)*k/N), 1, 1); }
    for (const u of [-3.2, 3.2]) wheel(u, nearS, true);
    if (toward) driver();
    if (toward) drawHorse();
    outline(c, OUT);
    if (lamp){ const [lx, ly] = Q(L, nearS*.8, 8); g.fillStyle = '#2a2018'; g.fillRect(Math.round(lx), Math.round(ly) - 1, 1, 1); g.fillStyle = '#ffd86a'; g.fillRect(Math.round(lx), Math.round(ly), 1, 2); }
    const lp = Q(L, nearS*.8, 7); return Object.assign(S(c, ox, oy), {lamp: [Math.round(lp[0]) - ox, Math.round(lp[1]) - oy]}); });
}
export const wagonDir = (dx, dy) => Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 0 : 2) : (dy >= 0 ? 1 : 3);
/* a two-wheeled handcart with a wounded hero lying in it under a blanket, its handles forward (to the right) at hand
   height for whoever pulls it */
export function handcart(name, fr){
  return memo(`k${name}|${fr}`, () => { const c = cv(18, 12), g = c.getContext('2d'), ax = 8, ay = 10, L = look(name), wood = PAL.walls.wood, R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(ax - 6, ay - 6, 9, 2, wood[1]); R(ax - 6, ay - 6, 9, 1, wood[2]);
    // the wounded: a bandaged head on a rolled cloak, a blanket in their colours, boots at the end
    R(ax - 5, ay - 9, 3, 3, L.skin); R(ax - 5, ay - 9, 3, 1, '#f2eee2'); R(ax - 4, ay - 9, 1, 1, '#c03a2a'); R(ax - 6, ay - 7, 1, 1, '#8a6a42');
    R(ax - 2, ay - 8, 5, 2, L.body[1]); R(ax - 2, ay - 8, 5, 1, L.body[0]); R(ax + 2, ay - 9, 1, 1, L.boots);
    disc(g, ax - 2, ay - 3, 2, '#3a2416'); R(ax - 2, ay - 3, 1, 1, '#9a7a4a'); R(ax - 2 + (fr & 1 ? 1 : -1), ay - 4 + (fr & 2 ? 2 : 0), 1, 1, '#7a5a32');
    outline(c, OUT); R(ax + 3, ay - 5, 5, 1, wood[0]); R(ax + 7, ay - 5, 1, 1, wood[1]);
    return S(c, ax, ay); });
}
/* a wounded hero lying by the fire on a bedroll, bandaged */
export function lying(name){
  return memo(`y${name}`, () => { const c = cv(18, 9), g = c.getContext('2d'), ax = 8, ay = 7, L = look(name), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(ax - 7, ay - 2, 15, 2, '#4a5a3a'); R(ax - 7, ay - 2, 15, 1, '#5e7048');
    R(ax - 7, ay - 4, 2, 2, '#8a6a42'); R(ax - 5, ay - 5, 3, 3, L.skin); R(ax - 5, ay - 5, 3, 1, '#f2eee2'); R(ax - 4, ay - 5, 1, 1, '#c03a2a'); R(ax - 3, ay - 4, 1, 1, mix(L.skin, '#2a1408', .6));
    R(ax - 2, ay - 4, 8, 3, L.body[1]); R(ax - 2, ay - 4, 8, 1, L.body[0]); R(ax + 6, ay - 5, 1, 2, L.boots);
    outline(c, OUT); return S(c, ax, ay); });
}
/* an A-frame tent on a w x d map-pixel footprint, its ridge running away from the viewer (along y), so the lit front
   gable with its open door faces the camera and the long canvas slope runs off to the right; guy ropes to pegs */
export function camptent(v, cols){
  return memo(`n${v}|${cols ? cols.join('') : ''}`, () => {
    const w = 8, d = 11, h = 8, c = cv(34, 28), g = c.getContext('2d'), ox = 18, oy = 9, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    const C = cols ? [mix(cols[0], '#ffffff', .3), cols[0], mix(cols[0], '#000000', .3)] : [['#efe4c4', '#d0c29c', '#a8987a'], ['#dcc89e', '#b8a272', '#8e7c56'], ['#cfc8b0', '#aaa28a', '#7e7866']][v % 3];
    poly(g, [Q(w/2, 0, h), Q(w, 0, 0), Q(w, d, 0), Q(w/2, d, h)], C[1]);                      // the slope facing down-right
    for (const y of [3.6, 7.3]){ const [a1, b1] = Q(w/2, y, h), [a2, b2] = Q(w, y, 0); g.fillStyle = C[2]; for (let k = 0; k <= 8; k++) g.fillRect(Math.round(a1 + (a2 - a1)*k/8), Math.round(b1 + (b2 - b1)*k/8), 1, 1); }
    poly(g, [Q(0, d, 0), Q(w, d, 0), Q(w/2, d, h)], C[0]);                                     // the front gable
    poly(g, [Q(w*.24, d, 0), Q(w*.76, d, 0), Q(w/2, d, h*.7)], '#2a1e14');                    // the open door
    poly(g, [Q(w*.24, d, 0), Q(w*.42, d, 0), Q(w/2, d, h*.7)], C[1]);                          // its flap tied back
    { const [a1, b1] = Q(w/2, 0, h), [a2, b2] = Q(w/2, d, h), N = Math.round(Math.abs(b2 - b1)*2); g.fillStyle = cols ? cols[1] : C[0]; for (let k = 0; k <= N; k++) g.fillRect(Math.round(a1 + (a2 - a1)*k/N), Math.round(b1 + (b2 - b1)*k/N), 1, 1); }
    outline(c, OUT);
    const rope = (p, q) => { const [a1, b1] = Q(...p), [a2, b2] = Q(...q), N = Math.max(Math.abs(a2 - a1), Math.abs(b2 - b1)); g.fillStyle = 'rgba(60,44,30,.8)'; for (let k = 0; k <= N; k++) g.fillRect(Math.round(a1 + (a2 - a1)*k/N), Math.round(b1 + (b2 - b1)*k/N), 1, 1); g.fillStyle = '#3a2416'; g.fillRect(Math.round(a2), Math.round(b2) - 1, 1, 2); };
    rope([w/2, d, h], [w/2, d + 4, 0]); { const [a, b] = Q(w/2, d, h); g.fillStyle = '#3a2416'; g.fillRect(Math.round(a), Math.round(b) - 2, 1, 2); }
    const [ax, ay] = Q(w/2, d/2, 0); return S(c, Math.round(ax), Math.round(ay)); });
}
/* a camp fire in a ring of stones, crossed logs, flames that flicker over three frames, a pot warming on the stones */
export function campfire(fr){
  return memo(`z${fr}`, () => { const c = cv(16, 16), g = c.getContext('2d'), ax = 8, ay = 12, R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    for (let k = 0; k < 10; k++){ const a = k/10*Math.PI*2, x = Math.round(ax + Math.cos(a)*4.5), y = Math.round(ay - 1 + Math.sin(a)*2); R(x, y, 1, 1, k % 3 ? '#6e6874' : '#a29ca6'); R(x, y + 1, 1, 1, '#3e3a44'); }
    R(ax - 3, ay - 1, 6, 1, '#4a2e1a'); R(ax - 2, ay - 2, 2, 1, '#6a4428'); R(ax + 1, ay - 2, 2, 1, '#5a3a22'); R(ax - 1, ay - 1, 3, 1, '#c03a1a');
    const f = [[[-2, -4, 4, 2], [-1, -6, 3, 2], [0, -8, 1, 2]], [[-2, -4, 4, 2], [-2, -6, 3, 2], [-1, -7, 1, 2]], [[-2, -4, 4, 2], [-1, -5, 2, 1], [1, -7, 1, 2]]][fr % 3];
    R(ax + f[0][0], ay + f[0][1], f[0][2], f[0][3], '#ff7a2a'); R(ax + f[1][0], ay + f[1][1], f[1][2], f[1][3], '#ffb040'); R(ax + f[2][0], ay + f[2][1], f[2][2], f[2][3], '#ffe08a'); R(ax - 1, ay - 3, 2, 1, '#ffd060');
    R(ax + 4, ay - 3, 3, 2, '#2a2a30'); R(ax + 4, ay - 3, 1, 1, '#5a5a64'); R(ax + 4, ay - 4, 3, 1, '#16161a');
    return S(c, ax, ay); });
}
/* a soft round light, baked once per size and colour, for lanterns, torches and fires (drawn with 'lighter') */
export function glowSprite(r, rgb){
  return memo(`o${r}|${rgb}`, () => { const c = cv(r*2, r*2), g = c.getContext('2d'), gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.45, `rgba(${rgb},.35)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, r*2, r*2); return S(c, r, r); });
}
/* a soft shadow on the ground under a unit, w pixels wide */
export function shadow(w){ return memo(`s${w}`, () => { const c = cv(w + 2, 4), g = c.getContext('2d'); g.fillStyle = 'rgba(10,8,4,.22)'; g.fillRect(2, 0, w - 2, 3); g.fillRect(1, 1, w, 1); g.fillStyle = 'rgba(10,8,4,.16)'; g.fillRect(3, 1, w - 4, 1); return S(c, Math.floor((w + 2)/2), 1); }); }
