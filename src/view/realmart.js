/* The realm map's art (iq-m5-017): every tree, rock, mountain, house, wall, tower, ship and site on the world map,
   drawn by code in the hall's style (a dark outline, three or four tones lit from the upper left, crisp pixels) and
   baked once into small canvases. The map is isometric like the hall: a map point (x, y) shows at (x - y, (x + y)/2),
   so a building's footprint in map pixels becomes a diamond-sided box on screen. Cosmetic only. */

import { downSightArt } from './downsightart.js';
import { soundSiteArt, soundSightArt } from './soundart.js';
import { meresSiteArt, meresSightArt } from './meresart.js';
import { mapKit } from './travelkit.js';
import { PixelLru } from '../gfx/lru.js';
import { REALM_SCALE } from '../world/rules.js';
import { toneAt } from './bannerart.js';      // the guild's banner design on the flags its people carry (iq-m5-066e)
/* a flag's design from its spec [c1, c2, mode, 'div/em'] (none: the old band in the second colour) */
const armsOf = f => f && typeof f[3] === 'string' && f[3].includes('/') ? {div: f[3].split('/')[0], em: f[3].split('/')[1]} : null;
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
/* a growing thing's edge (the owner, 29 Dec: "these trees look sticker"): never a dark line round it. Its rim ragged leaf by
   leaf, open to the light at the upper left, a deep shade of its own leaves underneath and to the right; a leaf here and
   there a tone up or down. sp comes back as it was: the same size, the same foot */
function grown(c, sp, v){
  const g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, o = new Uint8ClampedArray(d), on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && o[(y*w + x)*4 + 3] > 200;
  const rr = rnd(v*977 + w*61 + h*7), foot = sp.ay - 3;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const i = (y*w + x)*4, u = rr(), L = on(x - 1, y), R = on(x + 1, y), T = on(x, y - 1), B = on(x, y + 1);
    if (on(x, y)){ if (y < foot && !(L && R && T && B) && (L || R) && u < .2){ d[i + 3] = 0; continue; } if (y < foot){ const k = u > .86 ? 1.16 : u > .62 ? .86 : 1; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } continue; }
    const from = L ? i - 4 : T ? i - w*4 : 0; if (from && u < .85){ d[i] = o[from]*.46; d[i + 1] = o[from + 1]*.5; d[i + 2] = o[from + 2]*.56 + 4; d[i + 3] = 255; }
    else if ((R || B) && y < foot && u < .16){ const n = R ? i + 4 : i + w*4; for (let k = 0; k < 4; k++) d[i + k] = o[n + k]; } }
  g.putImageData(im, 0, 0); return sp; }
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
    ['#30421e', '#486226', '#648432', '#88a648'], ['#3e4e46', '#5e7068', '#8ea29c', '#e6eef4'], ['#4a2e18', '#70462a', '#8e6036', '#aa7a46'],
    // the seasons on the map (iq-m5-087, by the calendar's month): 11 spring's fresh green, 12 blossom white and 13
    // blossom pink (their darkest step the leaves showing through), 14 budding (an olive haze of first leaves)
    ['#3a5e26', '#4e8030', '#6ea03e', '#94c458'], ['#55703c', '#d2cac6', '#efe8e6', '#fffaf6'], ['#5a6a3a', '#d68aa4', '#eeb6c8', '#fde0ea'],
    ['#4a4a2e', '#62663a', '#7e8a46', '#a2b25e']],
  pine: [['#1c3424', '#24442e', '#2f5a3a', '#40724a'], ['#1e3030', '#284040', '#365652', '#4a6e64']],
  rock: ['#3e3a46', '#57525f', '#78727e', '#9c96a2', '#c0bac4'], snow: ['#b8c2d6', '#d8dfee', '#f2f5fb', '#ffffff'],
  ash: ['#2e2a28', '#45403b', '#5e5750', '#7a7166'], trunk: ['#3a2416', '#5a3a22'],
  roofs: {red: ['#5a2420', '#7e3328', '#a04634', '#c06046'], brown: ['#4a3022', '#6a442c', '#8a5a3a', '#a8744c'], slate: ['#2e3040', '#424660', '#5a607e', '#7a809c'],
    straw: ['#7a6230', '#a0843e', '#c4a652', '#dcc46c'], green: ['#2e4a2a', '#3e6436', '#527e44', '#6c9a56'], dark: ['#242126', '#36313a', '#4a454e', '#5e5862'],
    turf: ['#3e5a2a', '#527236', '#6a8c44', '#e8eef6'], blue: ['#2a3a5a', '#3a5078', '#4e6896', '#6a86b4'],
    felt: ['#6e624e', '#94866c', '#b8a888', '#d4c6a6'], shingle: ['#4a4640', '#666058', '#847c72', '#a29a8e']},
  walls: {white: ['#a89a84', '#cfc3aa', '#e8dec8'], timber: ['#8a7a5e', '#b8a88a', '#d8cbae'], stone: ['#5e5864', '#7e7884', '#a09aa6'], dark: ['#3c3839', '#544f4e', '#6c6662'],      // (the Cinder Reach's sooty basalt, as its towns are built: view/buildart.js darkstone, iq-m5-085)
    wood: ['#5a3c24', '#7a5432', '#9a6e44'], sand: ['#9a8a62', '#bca878', '#d8c696'],
    grey: ['#4e4d56', '#6a6972', '#878590'],      // the guild's own grey stone (its seat, iq-m5-036)
    // the north's (M6.7, iq-m5-352): fell boulders, felt, ox-blood weatherboard, raw planks, red sandstone, turf walls, tar
    flint: ['#5c5e66', '#82848a', '#a8a8a6'], fell: ['#6c685f', '#8a867c', '#a6a296'], felt: ['#82745c', '#a49476', '#c0b294'], oxblood: ['#6e3424', '#8c442e', '#a8543a'], raw: ['#987a50', '#b89866', '#d0b27c'],
    redst: ['#7e4430', '#9e583e', '#bc6e50'], sod: ['#3e4628', '#566038', '#6e7a4a'], tar: ['#2a1e18', '#3a2a22', '#4e3a2e']}
};

/* ---------------------------------------------------------------- nature */
/* a wood's trees not all one green (the art pass of 11 Dec): tone -1 a darker, cooler crown, 1 a lighter, warmer one,
   0 the palette as it is; drawn once per sprite and kept, so a wood of mixed tones costs nothing a frame */
const TONED = new Map();
const toned = (P, tone) => { if (!tone) return P; const k = P.join() + tone; let o = TONED.get(k); if (o) return o;
  o = P.map(hx => { const n = parseInt(hx.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, cl = x => Math.max(0, Math.min(255, Math.round(x)));
    return tone < 0 ? `rgb(${cl(r*.86)},${cl(g*.9)},${cl(b*.96 + 6)})` : `rgb(${cl(r*1.08 + 6)},${cl(g*1.05 + 2)},${cl(b*.9)})`; });
  TONED.set(k, o); return o; };
/* a broadleaf tree in the hall's way: a crown of overlapping round clumps, highlights on the upper left, a trunk, a
   soft ground shadow. size 0..2, pal one of PAL.leaf, v a variant seed */
export function tree(size, pal, v, tone){
  return memo(`t${size}|${pal}|${v}${tone ? '|' + tone : ''}`, () => {
    // (iq-m5-087, the realism audit: "lollipop rows") the crown hangs low and broad over a short, flared trunk, built of
    // more clumps than a ball, wider than tall, each its own height, so no two read as a ball on a stick
    const r = rnd(v*7919 + size*31 + pal*101), R = [3, 4, 5][size], H = [8, 11, 14][size], w = R*4 + 8, h = H + R*2 + 6, c = cv(w, h), g = c.getContext('2d'), P = toned(PAL.leaf[pal], tone);
    const ax = Math.floor(w/2), ay = h - 3, lean = (v % 3) - 1;
    g.fillStyle = 'rgba(10,14,8,.35)'; g.fillRect(ax - R, ay - 1, R*2 + 1, 2);
    g.fillStyle = PAL.trunk[0]; g.fillRect(ax - 1, ay - H + R, 2, H - R); g.fillRect(ax - 2, ay - 1, 4, 1); g.fillStyle = PAL.trunk[1]; g.fillRect(ax - 1, ay - H + R, 1, H - R);
    const cy = ay - H, clumps = [[lean, 0, R]]; for (let i = 0; i < 4 + size*2; i++){ const a = r()*Math.PI*2, k = .6 + r()*.5; clumps.push([Math.cos(a)*R*1.05*k + lean, Math.sin(a)*R*.5*k + R*.45, R*(.45 + r()*.35)]); }
    clumps.sort((a, b) => a[1] - b[1]);
    for (const [ox, oy, rr] of clumps){ disc(g, ax + ox, cy + oy, Math.round(rr), P[1]); disc(g, ax + ox - 1, cy + oy - 1, Math.max(1, Math.round(rr - 1.2)), P[2]); disc(g, ax + ox - rr*.35, cy + oy - rr*.4, Math.max(1, Math.round(rr*.4)), P[3]); }
    for (const [ox, oy, rr] of clumps){ for (let k = 0; k < rr; k++){ const a = r()*Math.PI*2, d = r()*rr*.8; px(g, Math.round(ax + ox + Math.cos(a)*d + rr*.3), Math.round(cy + oy + Math.sin(a)*d + rr*.3), P[0]); } }
    return grown(c, S(c, ax, ay), v); });
}
/* a pine: ragged tiers of drooping boughs, dark under each and down the right; snowy when cold, the snow in clumps on the
   boughs' backs (the owner, 29 Dec: "these trees look sticker") */
export function pine(size, pal, v, snowy, tone){
  return memo(`p${size}|${pal}|${v}|${snowy ? 1 : 0}${tone ? '|' + tone : ''}`, () => {
    const H = [12, 16, 21][size], W = [7, 9, 11][size], w = W + 6, h = H + 6, c = cv(w, h), g = c.getContext('2d'), P = toned(PAL.pine[pal], tone), ax = Math.floor(w/2), ay = h - 3, r = rnd(v*4801 + size*37 + 11);
    g.fillStyle = 'rgba(10,14,8,.35)'; g.fillRect(ax - 3, ay - 1, 7, 2); g.fillStyle = PAL.trunk[0]; g.fillRect(ax, ay - 3, 1, 3); if (snowy){ g.fillStyle = PAL.snow[1]; g.fillRect(ax - 2, ay - 1, 5, 1); }
    const tiers = 4 + size, top = ay - 3 - H, L = H + 1, one = [0, 1].map(() => Array.from({length: tiers + 1}, () => .72 + r()*.5));
    for (let y = 0; y < L; y++){ const q = y/L*tiers, t = Math.floor(q), f = q - t, half = k => (y/L*.86 + .1)*W/2*(.5 + .62*f)*one[k][t] + (r() - .5)*.9;
      const a = Math.round(ax - half(0)), b = Math.round(ax + half(1));
      for (let x = a; x <= b; x++){ const e = (x - ax)/(W/2), u = r(); let col = f < .24 && y > 2 ? P[0] : e < -.12 ? (u < .16 ? P[3] : u < .88 ? P[2] : P[1]) : e < .22 ? (u < .4 ? P[2] : P[1]) : (u < .3 ? P[0] : P[1]);
        if (snowy && f > .36 && (y < 2 || x > a && x < ax + (one[t & 1][t] - .9)*W*1.1*(y/L) && r() < .86)) col = e < .1 ? (f < .7 ? PAL.snow[3] : PAL.snow[1]) : PAL.snow[0];
        px(g, x, top + y, col); } }
    return grown(c, S(c, ax, ay), v); });
}
export function deadTree(v){
  return memo(`d${v}`, () => { const r = rnd(v*31 + 7), w = 14, h = 16, c = cv(w, h), g = c.getContext('2d'), ax = 7, ay = 14, col = '#3a322c', hi = '#5a5048';
    g.fillStyle = 'rgba(10,8,6,.3)'; g.fillRect(ax - 3, ay, 7, 1); g.fillStyle = col; g.fillRect(ax, ay - 10, 1, 10); g.fillStyle = hi; g.fillRect(ax - 1, ay - 9, 1, 8);
    for (let k = 0; k < 4; k++){ const y = ay - 4 - k*2 - Math.floor(r()*2), d = r() < .5 ? -1 : 1, L = 2 + Math.floor(r()*3); for (let i = 1; i <= L; i++) px(g, ax + d*i, y - Math.floor(i/2), col); }
    return grown(c, S(c, ax, ay), v); });
}
export function bush(pal, v){
  return memo(`b${pal}|${v}`, () => { const w = 10, h = 8, c = cv(w, h), g = c.getContext('2d'), P = PAL.leaf[pal], ax = 5, ay = 6;
    disc(g, ax, ay - 2, 3, P[1]); disc(g, ax - 1, ay - 3, 2, P[2]); px(g, ax - 2, ay - 4, P[3]); if (v % 3 === 0){ px(g, ax + 1, ay - 3, '#e86a8a'); px(g, ax - 2, ay - 1, '#f0e070'); }
    return grown(c, S(c, ax, ay), v); });
}
/* a boulder (the art pass of 11 Dec; the audit: "identical grey lumps that float"): a rounded stone lit as a solid, its
   upper left face catching the light in bands and its lower right in shade, a few flat faces knocked in it by a coarse hash
   so no two are alike, sunk to a third of its height in the ground (its foot cut flat), a contact shadow along that foot
   and, on a snowy one, snow only on its top, never over the whole stone */
export function rock(size, v, snowy){
  return memo(`r${size}|${v}|${snowy ? 1 : 0}`, () => { const r = rnd(v*13 + size), W = [5, 8, 12][size], H = [3, 5, 8][size], w = W + 4, h = H + 4, c = cv(w, h), g = c.getContext('2d'), ax = Math.floor(w/2), ay = h - 2, P = PAL.rock;
    const rx = W/2*(1 + r()*.15), ry = H*(.66 + r()*.12), cy = ay - ry*.3, sk = (r() - .5)*.5, fh = (x, y) => { const k = Math.imul(x*73856093 ^ y*19349663 ^ (v*83492791), 1) >>> 0; return (k % 1000)/1000; };
    for (let y = 0; y <= ay; y++) for (let x = 0; x < w; x++){ const u = (x + .5 - ax - sk*(ay - y)*.3)/rx, q = (y + .5 - cy)/ry, rr = u*u + q*q*(q > 0 ? 2.4 : 1.1);
      if (rr > 1 + (fh(x >> 1, y >> 1) - .5)*.18) continue;
      const nz = Math.sqrt(Math.max(0, 1 - rr)), L = -.62*u - .55*q + .55*nz + (fh(x >> 1, (y + 1) >> 1) - .5)*.22;      // a facet's tilt from its 2 px cell
      let col = L > .78 ? P[4] : L > .42 ? P[3] : L > .02 ? P[2] : L > -.4 ? P[1] : P[0]; if (y >= ay - 1) col = L > .42 ? P[2] : P[1];
      if (snowy && q < -.5 + (fh(x, y >> 1) - .5)*.3 && L > .2) col = L > .6 ? PAL.snow[3] : PAL.snow[1];
      px(g, x, y, col); }
    outline(c, OUT);
    g.fillStyle = 'rgba(20,16,34,.42)'; g.fillRect(Math.round(ax - rx*.85), ay + 1, Math.max(2, Math.round(rx*1.9)), 1);      // the contact shadow at its foot
    return S(c, ax, ay); });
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
export function oak(size, pal, v, tone){
  return memo(`~oak${size}|${pal}|${v}${tone ? '|' + tone : ''}`, () => {
    const r = rnd(v*6271 + size*53 + pal*17), R = [4, 5, 6][size], H = [8, 10, 12][size], w = R*5 + 8, h = H + R*2 + 6, c = cv(w, h), g = c.getContext('2d'), P = toned(PAL.leaf[pal], tone);
    const ax = Math.floor(w/2), ay = h - 3, top = ay - H + 2;
    g.fillStyle = PAL.trunk[0]; g.fillRect(ax - 1, top, 3, ay - top); g.fillRect(ax - 2, ay - 1, 5, 1); g.fillStyle = PAL.trunk[1]; g.fillRect(ax - 1, top, 1, ay - top - 1);
    for (let i = 1; i <= 2 + size; i++){ px(g, ax - 1 - i, top + 3 - i, PAL.trunk[0]); px(g, ax + 1 + i, top + 2 - i, PAL.trunk[0]); }
    const cy = ay - H - 1, clumps = [[0, 0, R]];
    for (let i = 0; i < 5 + size; i++){ const a = r()*Math.PI*2; clumps.push([Math.cos(a)*R*1.2, Math.sin(a)*R*.42 + R*.05, R*(.5 + r()*.3)]); }
    crown(g, r, ax, cy, clumps, P);
    return grown(c, S(c, ax, ay), v); });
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
    return grown(c, S(c, ax, ay), v); });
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
    return grown(c, S(c, ax, ay), v); });
}
/* a poplar: tall and narrow, a spindle of a crown on a short trunk (along roads and round farms) */
export function poplar(size, pal, v){
  return memo(`~poplar${size}|${pal}|${v}`, () => {
    const r = rnd(v*2203 + size*29 + pal*3), H = [17, 21, 25][size], W = [2, 3, 3][size], w = W*2 + 8, h = H + 5, c = cv(w, h), g = c.getContext('2d'), P = PAL.leaf[pal];
    const ax = Math.floor(w/2), ay = h - 3, top = ay - H; g.fillStyle = PAL.trunk[0]; g.fillRect(ax, ay - 4, 1, 4);
    for (let y = top; y < ay - 3; y++){ const t = (y - top)/(ay - 3 - top), half = Math.max(.6, W*Math.pow(Math.sin(Math.PI*(t*.88 + .08)), .7)) + (r() - .5)*.7, a = Math.round(ax - half), b = Math.round(ax + half);
      g.fillStyle = P[1]; g.fillRect(a, y, b - a + 1, 1); g.fillStyle = P[2]; g.fillRect(a, y, Math.max(1, ax - a + (t < .5 ? 1 : 0)), 1);
      if (r() < .45) px(g, a, y, P[3]); if (r() < .4) px(g, b, y, P[0]); if (r() < .2) px(g, Math.round(ax + (r() - .3)*half), y, P[0]); }
    return grown(c, S(c, ax, ay), v); });
}
/* a bare tree: a forked trunk and branching limbs with no leaves. kind 0 dead and grey, 1 charred black (embers at its
   foot), 2 winter-bare with snow on the limbs, 3 a drowned fen snag, greenish with moss */
export function bare(size, v, kind){
  return memo(`~bare${size}|${v}|${kind}`, () => {
    const r = rnd(v*911 + size*7 + kind*131), H = [11, 14, 17][size], w = 16 + size*4, h = H + 6, c = cv(w, h), g = c.getContext('2d'), ax = Math.floor(w/2), ay = h - 3;
    const col = [['#3a322c', '#5e544a'], ['#1c1816', '#36302c'], ['#3e342c', '#645a50'], ['#2e3428', '#4e5a42'], ['#3a2c2a', '#64504a']][kind], tips = [];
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
    // 4 a living tree in winter: the fine twigs at the tips a purple-brown haze round the limbs, not a dead grey snag
    if (kind === 4) for (const [x, y] of tips){ if (r() < .55) px(g, x + (r() < .5 ? 1 : -1), y - 1, '#6e5a56'); if (r() < .3) px(g, x, y - 2, '#7e6a62'); }
    return grown(c, S(c, ax, ay), v); });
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
    return grown(c, S(c, ax, ay), v); });
}
/* bracken: a low spray of arching fronds, green in summer woods, russet on the hills (pal 10) */
export function bracken(pal, v){
  return memo(`~fern${pal}|${v}`, () => {
    const r = rnd(v*577 + pal), c = cv(13, 8), g = c.getContext('2d'), ax = 6, ay = 6, P = PAL.leaf[pal];
    for (let k = 0; k < 5; k++){ const dir = k < 2 ? -1 : k > 2 ? 1 : (r() < .5 ? -1 : 1), L = 3 + Math.floor(r()*3), bx = ax + (k - 2);
      for (let i = 0; i <= L; i++){ const x = bx + dir*i, y = ay - Math.round(Math.sin(i/L*Math.PI*.8)*3.2) - (k === 2 ? 1 : 0); px(g, x, y, i < L/2 ? P[2] : P[1]); if (i > 0 && i < L) px(g, x, y + 1, i & 1 ? P[1] : P[0]); }
      px(g, bx, ay - 2 - (k === 2 ? 1 : 0), P[3]); }
    return grown(c, S(c, ax, ay), v); });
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
    return grown(c, S(c, ax, ay), v); });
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
/* a crag (iq-m5-087, the realism audit: "boulder polka dots"): rock breaking the ground in an outcrop, two to five
   blocks fused into one mass, each a squat prism with its top lit, the face to the light pale and the far face dark, a
   crack down it and a darker foot, scree at its base; look grey (the hills), basalt (the Cinder Reach: taller columns),
   sand (the coast's pale sandstone), frost (the Frostspine: snow on its tops and the lit faces' upper half), moss (the
   wet lowland and the woods) */
const CRAG = {grey: ['#3a3642', '#57525f', '#78727e', '#9c96a2', '#c0bac4'], basalt: ['#1c1a1c', '#2c292a', '#423e3d', '#5a5452', '#746d68'],
  sand: ['#5e5040', '#857358', '#a89676', '#c6b692', '#ded2b0'], frost: ['#465062', '#667084', '#8a94a6', '#b2bacb', '#dfe5ef'], moss: ['#38382e', '#545246', '#726e60', '#948e7e', '#b4ae9c']};
export function crag(size, v, look = 'grey'){
  return memo(`~crag${size}|${v}|${look}`, () => {
    const r = rnd(v*7177 + size*97 + look.length*13), P = CRAG[look] || CRAG.grey, n = [2, 3, 5][size], S0 = [3.2, 4.6, 6.4][size], tall = look === 'basalt' ? 1.6 : 1;
    const w = Math.ceil(S0*7 + 8), h = Math.ceil(S0*6*tall + 10), c = cv(w, h), g = c.getContext('2d'), ax = Math.floor(w/2), ay = h - 4, B = [];
    for (let i = 0; i < n; i++){ const a = r()*Math.PI*2, d = i ? S0*(.7 + r()*.8) : 0, bw = S0*(i ? .5 + r()*.4 : 1), bh = bw*(.75 + r()*.8)*tall*(i ? .8 : 1.15);
      B.push({x: ax + Math.cos(a)*d, y: ay - 1 + Math.sin(a)*d*.45, bw, bh, j: [(r() - .5)*bw*.5, (r() - .5)*bw*.5, (r() - .5)*bw*.4]}); }
    B.sort((p, q) => p.y - q.y);
    // scree about the foot first
    for (let k = 0; k < 4 + size*4; k++){ const a = r()*Math.PI*2, d = S0*(1.3 + r()*1.6); px(g, Math.round(ax + Math.cos(a)*d), Math.round(ay - 1 + Math.sin(a)*d*.45), P[r() < .5 ? 1 : 2]); }
    for (const b of B){ const {x, y, bw, bh, j} = b, q = bw*.28, top = y - bh, tp = [[x - bw, top - q + j[0]], [x, top + q + j[1]], [x + bw, top - q + j[2]], [x + bw*.1, top - bw*.62 + (j[0] + j[2])*.3]];
      poly(g, [[x - bw, y - q], [x, y + q], [x, top + q + j[1]], [x - bw, top - q + j[0]]], P[2]); poly(g, [[x, y + q], [x + bw, y - q], [x + bw, top - q + j[2]], [x, top + q + j[1]]], P[1]);
      poly(g, tp, P[3]);
      // the lit edge where the top meets the face to the light, a crack down the far face, the foot darker
      for (let t = 0; t <= 1; t += 1/Math.max(2, bw)) px(g, Math.round(x - bw + bw*t), Math.round(top - q + j[0] + (q*2 + j[1] - j[0])*t), P[4]);
      const cx = Math.round(x + bw*(.35 + r()*.3)); for (let yy = Math.round(top + bw*.1); yy < y - 1; yy++) if (r() < .8) px(g, cx + ((yy & 1) && r() < .3 ? 1 : 0), yy, P[0]);
      if (look === 'basalt') for (let k = 1; k < 3; k++){ const lx = Math.round(x - bw + bw*k/3); for (let yy = Math.round(top + 2); yy < y - 1; yy++) if (r() < .7) px(g, lx, yy + Math.round(k*q/3), P[1]); }
      for (let t = 0; t <= 1; t += 1/Math.max(2, bw*2)){ px(g, Math.round(x - bw + bw*t), Math.round(y - q + q*2*t) - 1, P[1]); px(g, Math.round(x + bw*t), Math.round(y + q - q*2*t) - 1, P[0]); }
      if (look === 'frost'){ // snow lying on the top and caught on the ledges of the face to the light, the rock showing through
        for (let t = 0; t <= 1; t += 1/Math.max(2, bw*2)){ const yy = Math.round(top - q + j[0] + (q*2 + j[1] - j[0])*t); px(g, Math.round(x - bw + bw*t), yy, PAL.snow[3]); if (r() < .6) px(g, Math.round(x - bw + bw*t), yy - 1, PAL.snow[2]); if (r() < .35) px(g, Math.round(x - bw + bw*t), yy + 2 + Math.floor(r()*bh*.4), PAL.snow[1]); }
        for (let k = 0; k < bw*1.5; k++) px(g, Math.round(x - bw*.6 + r()*bw*1.4), Math.round(top - bw*.2 + (r() - .5)*q*1.4), PAL.snow[r() < .5 ? 2 : 3]); }
      if (look === 'moss') for (let k = 0; k < bw*2; k++){ const t = r(), u = r(); px(g, Math.round(x - bw + bw*2*t), Math.round(top - q*.5 + u*q + (t < .5 ? j[0] : j[2])*.5), r() < .5 ? '#5e7a3a' : '#7a9646'); } }
    outline(c, OUT); return S(c, ax, ay); });
}
/* marram: a tuft of dune grass, pale blades leaning with the sea wind (the coast's dunes) */
export function marram(v){
  return memo(`~marram${v}`, () => { const r = rnd(v*331 + 5), c = cv(9, 8), g = c.getContext('2d'), ax = 4, ay = 6;
    for (let k = 0; k < 6; k++){ const x0 = ax - 2 + Math.floor(r()*5), H = 3 + Math.floor(r()*3), lean = r() < .7 ? 1 : 0;
      for (let i = 0; i < H; i++) px(g, x0 + (i > H*.6 ? lean : 0), ay - i, i < 1 ? '#7a7a4a' : i < H - 1 ? ((k & 1) ? '#a8a464' : '#c2bc7a') : '#d8d29a'); }
    return S(c, ax, ay); });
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
/* snow lying on a roof (iq-m5-145, iq-m5-087's proposal: "snow on the Frostspine's roofs by the month"): style.snow 1 a
   line along the ridge (as before), 2 snow lying on the upper roof in drifts with the slates showing through lower down
   and along the courses, 3 the roof under snow, the courses only a shade, a lip of snow along the eaves with an icicle
   here and there. planes: [polygon, lit]; ridge: [x1, y1, x2, y2]; eave: the near eave's two ends. By hashes, so a
   house keeps its own drifts */
function roofSnow(g, planes, ridge, lv, v, eave){
  const [r1, s1, r2, s2] = ridge, rl = Math.hypot(r2 - r1, s2 - s1) || 1, inPoly = (P, x, y) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi)*(y - yi)/(yj - yi) + xi) k = !k; } return k; };
  for (const [P, lit] of planes){ const xs = P.map(q => q[0]), ys = P.map(q => q[1]), x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    let far = 1; for (const [qx, qy] of P) far = Math.max(far, Math.abs((qx - r1)*(s2 - s1) - (qy - s1)*(r2 - r1))/rl);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ if (!inPoly(P, x + .5, y + .5)) continue;
      const d = Math.abs((x + .5 - r1)*(s2 - s1) - (y + .5 - s1)*(r2 - r1))/rl/far, hsh = ((Math.imul(x*73856093 ^ y*19349663 ^ v*83492791, 2654435761) >>> 0) % 1000)/1000, course = (Math.round(d*far) % 3) === 2;
      const on = lv >= 3 ? true : d < .38 + hsh*.22 || (d < .8 && hsh < .3 - d*.25);
      if (!on) continue; let k = lit ? (lv >= 3 && course ? 2 : 3) : (lv >= 3 && course ? 0 : 1);
      if (lv >= 3){ const sw = ((Math.imul((x >> 2)*73856093 ^ (y >> 1)*19349663 ^ v*83492791, 2654435761) >>> 0) % 1000)/1000; if (d < .14) k = lit ? 3 : 2; else if (sw < .22 && (x + y) % 2 === 0) k = Math.max(0, k - 1); }      /* (iq-m5-352: the crisp ridge; soft swells of drift dithered across the plane) */
      px(g, x, y, PAL.snow[course && lv < 3 ? Math.max(0, k - 1) : k]); } }
  if (lv >= 3 && eave){ const [[a1, b1], [a2, b2]] = eave, n = Math.max(1, Math.round(Math.abs(a2 - a1)));
    for (let i = 0; i <= n; i++){ const x = Math.round(a1 + (a2 - a1)*i/n), y = Math.round(b1 + (b2 - b1)*i/n); px(g, x, y, PAL.snow[3]); px(g, x, y + 1, PAL.snow[1]); const ic = (x*31 + v*7) % 7; if (ic < 2) px(g, x, y + 2, '#cfe0f2'); if (ic === 0) px(g, x, y + 3, '#9fb8d6'); } }      /* (iq-m5-352: the cap's lit lip over the eave, its shade under it, icicles hanging) */
}
export function house(w, d, hw, rh, style, v){
  const key = `H${w}|${d}|${hw}|${rh}|${style.wall}|${style.roof}|${style.timber ? 1 : 0}|${style.chimney ? 1 : 0}|${style.stilts || 0}|${style.snow === true ? 1 : style.snow || 0}|${style.hip ? 1 : 0}|${style.tone || 0}|${style.wt || 0}|${style.lean || 0}|${style.porch ? 1 : 0}|${v}`;
  return memo(key, () => {
    /* one house never the twin of the next (iq-m5-087, the realism audit: "identical houses"): a roof of the same
       material weathered dark or bleached by the sun (tone), walls a shade warmer or cooler (wt), a hipped roof (hip), a
       lean-to against its far end (lean, map pixels), a plank porch on a stilt house (porch), a second row of windows
       on a house of more than one storey */
    const W0 = PAL.walls[style.wall], R0 = PAL.roofs[style.roof], st = style.stilts || 0, ln = style.lean || 0;
    const W = style.wt ? W0.map(q => mix(q, style.wt === 1 ? '#d0a878' : '#8890a8', .14)) : W0, R = style.tone ? R0.map(q => mix(q, ['', '#2a2030', '#e8dcc0', '#4a6a34', '#6a5e4e'][style.tone], [0, .18, .14, .3, .32][style.tone])) : R0;      // (3 a thatch grown mossy, 4 one gone grey with age)
    const minX = -d - 3 - (style.porch ? 3 : 0), maxX = w + 3 + ln, pw = maxX - minX + 1, ph = (w + d + ln)/2 + hw + rh + st + 12, c = cv(pw, ph), g = c.getContext('2d');
    const ox = -minX, oy = hw + rh + st + 6, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    const winList = [];
    // stilts under the floor (a porch's posts too)
    if (st){ g.fillStyle = PAL.walls.wood[0]; for (const [x, y] of [[0, d], [w, d], [w, 0], [w/2, d]].concat(style.porch ? [[0, d + 3], [w*.6, d + 3]] : [])){ const [sx, sy] = Q(x, y, 0); g.fillRect(Math.round(sx), Math.round(sy) - st, 1, st + 2); } }
    const z0 = st, ridgeX = w >= d, hip = style.hip && ridgeX ? Math.min(d/2, w/3) : 0;
    // the two visible walls: the front-left face (y = d) is lit, the front-right face (x = w) is in shade
    poly(g, [Q(0, d, z0), Q(w, d, z0), Q(w, d, z0 + hw), Q(0, d, z0 + hw)], W[2]);
    poly(g, [Q(w, 0, z0), Q(w, d, z0), Q(w, d, z0 + hw), Q(w, 0, z0 + hw)], W[1]);
    // the wall's foot a step darker, where the rain splashes and the ground damp rises
    { const [a1, b1] = Q(0, d, z0), [a2, b2] = Q(w, d, z0), [a3, b3] = Q(w, 0, z0); poly(g, [[a1, b1 - 1], [a2, b2 - 1], [a2, b2 + .5], [a1, b1 + .5]], W[1]); poly(g, [[a2, b2 - 1], [a3, b3 - 1], [a3, b3 + .5], [a2, b2 + .5]], W[0]); }
    // the gable end wall triangle on the visible end (none under a hipped roof)
    if (ridgeX){ if (!hip) poly(g, [Q(w, 0, z0 + hw), Q(w, d, z0 + hw), Q(w, d/2, z0 + hw + rh)], W[1]); }
    else poly(g, [Q(0, d, z0 + hw), Q(w, d, z0 + hw), Q(w/2, d, z0 + hw + rh)], W[2]);
    // timber framing
    if (style.timber){ g.fillStyle = PAL.walls.wood[0]; for (let i = 0; i <= w; i += 4){ const [a, b] = Q(i, d, z0); g.fillRect(Math.round(a), Math.round(b) - hw, 1, hw); }
      for (let i = 0; i <= d; i += 4){ const [a, b] = Q(w, i, z0); g.fillRect(Math.round(a), Math.round(b) - hw, 1, hw); }
      const [a1, b1] = Q(0, d, z0 + hw*.5), [a2, b2] = Q(w, d, z0 + hw*.5); poly(g, [[a1, b1], [a2, b2], [a2, b2 + 1], [a1, b1 + 1]], PAL.walls.wood[0]); }
    // a door on the lit face and windows on both
    { const dx = Math.max(2, Math.floor(w*.3)), [a, b] = Q(dx, d, z0); g.fillStyle = '#2a1a10'; g.fillRect(Math.round(a), Math.round(b) - Math.min(4, hw - 1), 2, Math.min(4, hw - 1)); g.fillStyle = '#5a3a22'; g.fillRect(Math.round(a), Math.round(b) - Math.min(4, hw - 1), 1, Math.min(4, hw - 1)); }
    if (hw >= 5){ const rows = hw >= 11 ? [hw - 3, hw - 8] : [hw - 3];
      for (const zr of rows){ for (let i = Math.floor(w*(zr === hw - 3 ? .55 : .2)); i < w - 1; i += 4){ const [a, b] = Q(i, d, z0 + zr); g.fillStyle = '#2a2a3a'; g.fillRect(Math.round(a), Math.round(b), 2, 2); g.fillStyle = '#6a7a9a'; g.fillRect(Math.round(a), Math.round(b), 1, 1); winList.push([Math.round(a), Math.round(b)]); }
        for (let i = 2; i < (ln ? d*.35 : d - 1); i += 4){ const [a, b] = Q(w, i, z0 + zr); g.fillStyle = '#1e1e2c'; g.fillRect(Math.round(a), Math.round(b), 2, 2); winList.push([Math.round(a), Math.round(b)]); } } }
    // a lean-to against the far end: its own low walls and a single slope of roof running down from the house
    if (ln){ const y0 = d*.35, lh = Math.max(3, hw - 3), LW = W.map(q => mix(q, '#5a4a3a', .12));
      poly(g, [Q(w, d, z0), Q(w + ln, d, z0), Q(w + ln, d, z0 + lh - 1), Q(w, d, z0 + lh)], LW[2]); poly(g, [Q(w + ln, y0, z0), Q(w + ln, d, z0), Q(w + ln, d, z0 + lh - 1), Q(w + ln, y0, z0 + lh - 1)], LW[1]);
      poly(g, [Q(w, y0 - .5, z0 + lh + 1.5), Q(w + ln + 1, y0 - .5, z0 + lh - 1), Q(w + ln + 1, d + 1, z0 + lh - 1), Q(w, d + 1, z0 + lh + 1.5)], R[1]); }
    // a plank porch along the lit face of a stilt house, its rail on posts
    if (style.porch && st){ poly(g, [Q(0, d, z0), Q(w*.7, d, z0), Q(w*.7, d + 3, z0), Q(0, d + 3, z0)], PAL.walls.wood[2]); g.fillStyle = PAL.walls.wood[0]; for (let i = 0; i <= w*.7; i += 1){ const [a, b] = Q(i, d + 3, z0 + 2); px(g, Math.round(a), Math.round(b), PAL.walls.wood[0]); } }
    // the roof: two planes with an overhang; the plane facing the viewer gets tile rows (a hipped roof slopes at its ends too)
    const o = 1.5;
    if (ridgeX){ const h0 = hip, back = [Q(-o, -o, z0 + hw), Q(w + o, -o, z0 + hw), Q(w + o - h0, d/2, z0 + hw + rh), Q(-o + h0, d/2, z0 + hw + rh)], front = [Q(-o + h0, d/2, z0 + hw + rh), Q(w + o - h0, d/2, z0 + hw + rh), Q(w + o, d + o, z0 + hw - 1), Q(-o, d + o, z0 + hw - 1)];
      poly(g, back, R[1]); poly(g, front, R[2]); if (h0) poly(g, [Q(w + o, -o, z0 + hw), Q(w + o, d + o, z0 + hw - 1), Q(w + o - h0, d/2, z0 + hw + rh)], R[1]);
      for (let k = 1; k < 4; k++){ const t = k/4, z = z0 + hw + rh - (rh + 1)*t, yy = d/2 + (d/2 + o)*t, e = h0*(1 - t); const [a1, b1] = Q(-o + e, yy, z), [a2, b2] = Q(w + o - e, yy, z); g.fillStyle = R[1]; for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(a2 - a1))) px(g, Math.round(a1 + (a2 - a1)*s), Math.round(b1 + (b2 - b1)*s), R[1]); }
      const [r1, s1] = Q(-o + h0, d/2, z0 + hw + rh), [r2, s2] = Q(w + o - h0, d/2, z0 + hw + rh); for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(r2 - r1))) px(g, Math.round(r1 + (r2 - r1)*s), Math.round(s1 + (s2 - s1)*s), R[3]);
      if ((style.snow | 0) >= 2) roofSnow(g, [[back, 0], [front, 1]].concat(h0 ? [[[Q(w + o, -o, z0 + hw), Q(w + o, d + o, z0 + hw - 1), Q(w + o - h0, d/2, z0 + hw + rh)], 0]] : []), [r1, s1, r2, s2], style.snow, v, [Q(-o, d + o, z0 + hw - 1), Q(w + o, d + o, z0 + hw - 1)]);
      if (style.snow){ for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(r2 - r1))){ px(g, Math.round(r1 + (r2 - r1)*s), Math.round(s1 + (s2 - s1)*s) + 1, PAL.snow[2]); px(g, Math.round(r1 + (r2 - r1)*s), Math.round(s1 + (s2 - s1)*s) + 2, PAL.snow[1]); } } }
    else { const back = [Q(-o, -o, z0 + hw), Q(w/2, -o, z0 + hw + rh), Q(w/2, d + o, z0 + hw + rh), Q(-o, d + o, z0 + hw)], right = [Q(w/2, -o, z0 + hw + rh), Q(w + o, -o, z0 + hw - 1), Q(w + o, d + o, z0 + hw - 1), Q(w/2, d + o, z0 + hw + rh)];
      poly(g, back, R[2]); poly(g, right, R[1]);
      for (let k = 1; k < 4; k++){ const t = k/4, z = z0 + hw + rh - (rh + 1)*t, xx = w/2 + (w/2 + o)*t; const [a1, b1] = Q(xx, -o, z), [a2, b2] = Q(xx, d + o, z); for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(a2 - a1))) px(g, Math.round(a1 + (a2 - a1)*s), Math.round(b1 + (b2 - b1)*s), R[0]); }
      const [r1, s1] = Q(w/2, -o, z0 + hw + rh), [r2, s2] = Q(w/2, d + o, z0 + hw + rh); for (let s = 0; s <= 1; s += 1/Math.max(1, Math.abs(r2 - r1))) px(g, Math.round(r1 + (r2 - r1)*s), Math.round(s1 + (s2 - s1)*s), R[3]);
      if ((style.snow | 0) >= 2) roofSnow(g, [[back, 1], [right, 0]], [r1, s1, r2, s2], style.snow, v, [Q(w + o, d + o, z0 + hw - 1), Q(w + o, -o, z0 + hw - 1)]);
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
/* ---------------------------------------------------------------- a great city's landmarks (view/citymap.js METRO)
   The user, 30 Oct: "the capital or larger cities can be larger than you'd think ... a sense of awe when visiting". The
   map shows each great city's quarters and landmarks in little, as the city you walk into has them: Highmoor's
   cathedral with its spire (the highest thing on the map) and its palace with its turrets, Saltmere's lighthouse and
   shipyard, Cinderhold's foundries and the mining guilds' hall; their heights from REALM_SCALE.landmark, so they keep
   their grandeur by order. Each piece stands on its own foot, drawn back to front. */
/* several sprites stood on one footprint, each at its map point (x, y) and height z, drawn in the order given; the
   anchor is the footprint's map point (0, 0) */
function compose(parts){ let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const at = p => [p.x - p.y, (p.x + p.y)/2 - (p.z || 0)];
  for (const p of parts){ const [sx, sy] = at(p); x0 = Math.min(x0, sx - p.s.ax); y0 = Math.min(y0, sy - p.s.ay); x1 = Math.max(x1, sx - p.s.ax + p.s.w); y1 = Math.max(y1, sy - p.s.ay + p.s.h); }
  const c = cv(x1 - x0 + 2, y1 - y0 + 2), g = c.getContext('2d'), ox = Math.round(-x0 + 1), oy = Math.round(-y0 + 1);
  for (const p of parts){ const [sx, sy] = at(p); g.drawImage(p.s.c, Math.round(ox + sx - p.s.ax), Math.round(oy + sy - p.s.ay)); }
  return Object.assign(S(c, ox, oy), {Q: (x, y, z) => [ox + x - y, oy + (x + y)/2 - (z || 0)]}); }
/* a pointed cap (a spire, a turret's cone): r across, h tall, two tones lit from the left, a gilt finial */
function needle(r, h, pal, gilt){ return memo(`ND${r}|${h}|${pal}|${gilt ? 1 : 0}`, () => { const P = PAL.roofs[pal] || PAL.roofs.slate, c = cv(r*2 + 4, h + 8), g = c.getContext('2d'), cx = r + 2, by = h + 5;
  poly(g, [[cx, by - h], [cx + r, by], [cx - r, by]], P[2]); poly(g, [[cx, by - h], [cx + r, by], [cx, by]], P[1]); g.fillStyle = P[3]; g.fillRect(cx - 1, by - h + 2, 1, Math.max(1, h*.5));
  outline(c, OUT); if (gilt){ g.fillStyle = '#e8c860'; g.fillRect(cx, by - h - 4, 1, 4); g.fillRect(cx - 1, by - h - 3, 3, 1); } return S(c, cx, by); }); }
/* Highmoor's cathedral: a long nave and its transept in pale stone under slate, the apse at the east end, and at the west
   end the great tower and its spire, the tallest thing on the map */
export function cathedral(v){ return memo(`CA${v}`, () => { const L = REALM_SCALE.landmark, th = L.spire - 32;
  const tw = tower(8, th, 'stone', v + 7), nave = house(28, 11, 13, 9, {wall: 'stone', roof: 'slate'}, v + 300), tr = house(9, 21, 13, 9, {wall: 'stone', roof: 'slate'}, v + 301), apse = tower(6, 12, 'stone', v + 8);
  return compose([{s: tw, x: -9, y: 1.5}, {s: needle(5, 32, 'slate', true), x: -5, y: 5.5, z: th}, {s: tr, x: 14, y: -5}, {s: nave, x: 0, y: 0}, {s: apse, x: 28, y: 2.5}, {s: needle(3, 7, 'slate'), x: 18.5, y: -4.5, z: 22}]); }); }
/* Highmoor's palace: a great block of four storeys under slate, a tall keep rising from its middle, a turret with a cone
   at each corner */
export function palace(v){ return memo(`PA${v}`, () => { const L = REALM_SCALE.landmark, t = tower(6, 26, 'stone', v + 401), k = tower(10, L.palace - 14, 'stone', v + 402), block = house(26, 16, 16, 8, {wall: 'stone', roof: 'slate', chimney: true}, v + 400), cone = needle(4, 10, 'slate');
  return compose([{s: t, x: -3, y: -3}, {s: cone, x: 0, y: 0, z: 26}, {s: t, x: 23, y: -3}, {s: cone, x: 26, y: 0, z: 26}, {s: t, x: -3, y: 13}, {s: cone, x: 0, y: 16, z: 26}, {s: block, x: 0, y: 0},
    {s: k, x: 8, y: 3}, {s: needle(6, 14, 'slate', true), x: 13, y: 8, z: L.palace - 14}, {s: t, x: 23, y: 13}, {s: cone, x: 26, y: 16, z: 26}]); }); }
/* Saltmere's lighthouse at the head of its mole: a white tower banded red, the lantern lit at the top, a slate cap */
export function lighthouse(){ return memo('LH', () => { const L = REALM_SCALE.landmark, h = L.lighthouse - 12, s = tower(5, h, 'white', 3), c = compose([{s, x: 0, y: 0}, {s: needle(4, 8, 'slate'), x: 2.5, y: 2.5, z: h + 4}]), g = c.c.getContext('2d');
  for (const z0 of [h*.35, h*.7]){ poly(g, [c.Q(0, 5, z0), c.Q(5, 5, z0), c.Q(5, 5, z0 + 4), c.Q(0, 5, z0 + 4)], '#b8402e'); poly(g, [c.Q(5, 0, z0), c.Q(5, 5, z0), c.Q(5, 5, z0 + 4), c.Q(5, 0, z0 + 4)], '#8e2e22'); }
  g.fillStyle = '#ffe08a'; const [lx, ly] = c.Q(2.5, 5, h + 3); g.fillRect(Math.round(lx) - 2, Math.round(ly) - 3, 5, 3); return Object.assign(c, {lamp: [Math.round(lx - c.ax), Math.round(ly - c.ay) - 2]}); }); }
/* Saltmere's shipyard: a slipway of planks down into the water with a hull in frame on it, its keel and ribs */
export function shipyard(v){ return memo(`SY${v}`, () => { const c = cv(46, 34), g = c.getContext('2d'), ox = 14, oy = 22, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z], W = PAL.walls.wood;
  poly(g, [Q(0, 0, 0), Q(28, 0, 0), Q(28, 9, 0), Q(0, 9, 0)], W[1]); g.fillStyle = W[0]; for (let x = 3; x < 28; x += 3){ const [a, b] = Q(x, 0, 0), [a2, b2] = Q(x, 9, 0); for (let s = 0; s <= 1; s += .1) g.fillRect(Math.round(a + (a2 - a)*s), Math.round(b + (b2 - b)*s), 1, 1); }
  const keel = []; for (let x = 4; x <= 24; x++) keel.push(Q(x, 4.5, 1)); g.fillStyle = W[0]; for (const [a, b] of keel) g.fillRect(Math.round(a), Math.round(b) - 1, 1, 2);
  for (let x = 5; x <= 23; x += 2){ const hh = 7 - Math.abs(x - 14)*.4, wd = 3.2 - Math.abs(x - 14)*.12; for (const y of [4.5 - wd, 4.5 + wd]){ const [a, b] = Q(x, y, 2), [, b2] = Q(x, y, 2 + hh); g.fillStyle = y < 4.5 ? W[2] : W[0]; g.fillRect(Math.round(a), Math.round(b2), 1, Math.max(1, Math.round(b - b2))); } }
  outline(c, OUT); return S(c, ox, oy); }); }
/* Cinderhold's foundry: a long dark hall, its two tall stacks smoking (smokes: where the smoke rises) */
export function foundry(v){ return memo(`FD${v}`, () => { const st = tower(3, 24, 'dark', v + 30), hall = house(16, 10, 9, 5, {wall: 'dark', roof: 'dark'}, v + 500), c = compose([{s: st, x: 3, y: -1}, {s: st, x: 10, y: -1}, {s: hall, x: 0, y: 0}]);
  return Object.assign(c, {smokes: [[4.5, .5], [11.5, .5]].map(([x, y]) => { const [a, b] = c.Q(x, y, 26); return [Math.round(a - c.ax), Math.round(b - c.ay)]; })}); }); }
/* Cinderhold's guildhall of the mining guilds: a dark stone hall with a square tower and its cap */
export function guildhall(v){ return memo(`GH${v}`, () => { const L = REALM_SCALE.landmark, t = tower(6, L.guildhall - 12, 'dark', v + 41), hall = house(16, 12, 11, 7, {wall: 'dark', roof: 'dark', chimney: true}, v + 600);
  return compose([{s: hall, x: 0, y: 0}, {s: t, x: 10, y: 6}, {s: needle(4, 10, 'dark', true), x: 13, y: 9, z: L.guildhall - 12}]); }); }
/* a stone bridge for a great city's streets over its river: a deck on arches, parapets either side */
/* (the old axis-bound bridges, stoneBridge and bridge, gave way to span, iq-m5-067b: a bridge along the road's own way) */
/* a crossing as built (iq-m5-067b, the user's 1 Nov: "bridges should join across visually properly"): one span along
   the road's own way (ux, uy) from bank to bank, len map pixels, as src/world/crossings.js lays it. Its two ends are
   abutments on dry ground BANK long, the deck rising off them to its height; where the water is (wet: [t0, t1] along it)
   a stone bridge stands on arches between its piers, each arch dark under its ring of voussoirs, with low parapets and
   newels at the ends and a setted roadway; a timber bridge is a plank deck on trestles (a pair of posts and a brace at
   each pier and at both banks), its rails on posts; a causeway is a low plank way on posts all along. Lit from the upper
   left like everything on the map (the face towards the light pale, the other mid), the foot of each face darker, a
   coloured outline, and its cast shadow laid on the water beside it, so it stands over the stream rather than lying on
   it. Anchored at its first end on the road's middle at ground level. Cosmetic only. */
export function span(len, ux, uy, kind, mat, wet, piers){
  const key = `SP${len}|${ux}|${uy}|${kind}|${mat}|${wet}|${piers}`;
  return memo(key, () => {
    const D = REALM_SCALE.bridge.deck, hD = D/2, Z = kind === 'causeway' ? 2 : mat === 'stone' ? 4 : 3, BK = 3, nx = -uy, ny = ux, sv = nx + ny >= 0 ? 1 : -1;
    const zt = mat === 'rope' ? t => Z + 1 - Math.sin(Math.PI*Math.max(0, Math.min(len, t))/len)*Math.min(3, len*.12) : t => Z*Math.max(0, Math.min(1, Math.min(t, len - t)/BK)), [t0, t1] = wet;      /* (a rope bridge sags between its ends, iq-m5-352) */
    // the canvas: the span's screen box with room for its rails and its shadow
    const pts = []; for (const t of [0, len]) for (const sd of [-hD - 1, hD + 1]) for (const z of [-1, Z + 4]) pts.push([ux*t + nx*sd - (uy*t + ny*sd), (ux*t + nx*sd + uy*t + ny*sd)/2 - z]);
    const minX = Math.min(...pts.map(p => p[0])) - 3, maxX = Math.max(...pts.map(p => p[0])) + Z + 4, minY = Math.min(...pts.map(p => p[1])) - 3, maxY = Math.max(...pts.map(p => p[1])) + Z*1.4 + 3;
    const c = cv(maxX - minX, maxY - minY), g = c.getContext('2d'), ox = Math.round(-minX), oy = Math.round(-minY), Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    const at = (t, sd, z) => Q(ux*t + nx*sd, uy*t + ny*sd, z), dot = (t, sd, z, col) => { const [a, b] = at(t, sd, z); g.fillStyle = col; g.fillRect(Math.round(a), Math.round(b), 1, 1); };
    const ST = PAL.walls.stone, WD = PAL.walls.wood, lit = (nx*sv)*-3 + (ny*sv)*-1 > 0;      // (does the face towards the viewer face the light?)
    const FACE = mat === 'stone' ? (lit ? ST[2] : ST[1]) : (lit ? WD[1] : WD[0]), FOOT = mat === 'stone' ? ST[0] : '#3e2a18', FAR = mat === 'stone' ? ST[1] : WD[0];
    const ts = []; for (let t = 0; t <= len + 1e-6; t += .3) ts.push(Math.min(len, t)); if (ts[ts.length - 1] < len) ts.push(len);
    const deckPoly = z0 => [...ts.map(t => at(t, -hD, zt(t) + z0)), ...ts.slice().reverse().map(t => at(t, hD, zt(t) + z0))];
    // the trestles (timber) stand in the water under the deck: the far posts first
    const posts = kind === 'causeway' ? (() => { const o = []; for (let t = 1.5; t < len - 1; t += 3) o.push(t); return o; })() : mat === 'stone' || mat === 'rope' ? [] : [t0, ...piers, t1];
    const postAt = (t, sd, col) => { for (let z = -.5; z <= zt(t) - .6; z += .4){ dot(t, sd, z, col); dot(t + .45, sd, z, col); } };
    for (const t of posts) postAt(t, -sv*(hD - .6), WD[0]);
    // the deck: setts or planks
    poly(g, deckPoly(0), mat === 'stone' ? '#8a8490' : WD[2]);
    if (mat === 'stone'){ for (let t = .6; t < len - .4; t += 1.2) for (let sd = -hD + 1.2; sd < hD - 1; sd += 1.3){ const h = Math.sin(t*12.9898 + sd*78.233)*43758.5453, f = h - Math.floor(h); if (f < .45) dot(t + (f - .2), sd, zt(t), f < .15 ? '#6e6874' : '#9c96a2'); } }
    else for (let t = .8; t < len; t += 1.25) for (let sd = -hD + .4; sd <= hD - .4; sd += .35) dot(t, sd, zt(t), WD[1]);
    // the far parapet or rail, seen over the deck
    if (mat === 'stone' && kind !== 'causeway'){ for (const t of ts){ if (t < .5 || t > len - .5) continue; for (let z = 0; z <= 1.6; z += .4) dot(t, -sv*(hD - .3), zt(t) + z, z > 1.3 ? ST[2] : FAR); } }
    else if (kind !== 'causeway'){ for (let t = .6; t < len - .4; t += 2.4) for (let z = 0; z <= 2.4; z += .4) dot(t, -sv*(hD - .3), zt(t) + z, WD[0]); for (const t of ts) if (t > .5 && t < len - .5) dot(t, -sv*(hD - .3), zt(t) + 2.4, WD[1]); }
    // the face towards the viewer, from the water (or the bank) up to the deck
    const face = []; for (const t of ts) face.push(at(t, sv*hD, zt(t))); for (const t of ts.slice().reverse()) face.push(at(t, sv*hD, kind === 'causeway' ? zt(t) - 1 : mat === 'stone' || t <= t0 || t >= t1 ? 0 : zt(t) - 1.2));
    poly(g, face, FACE);
    if (mat === 'stone'){ // courses in the masonry, the arches between the piers, each with its ring of voussoirs
      for (const t of ts) for (let z = 1.2; z < zt(t) - .3; z += 1.3) if (Math.floor(t*1.7 + z*3) % 3) dot(t, sv*hD, z, ST[1]);
      const sup = [t0, ...piers, t1];
      for (let i = 0; i + 1 < sup.length; i++){ const a = sup[i] + (i ? .8 : .2), b = sup[i + 1] - (i + 1 < sup.length - 1 ? .8 : .2), m = (a + b)/2, h = (b - a)/2; if (h < .8) continue;
        for (let t = a; t <= b; t += .25){ const r = (t - m)/h, top = Math.max(0, (Z - 1.5)*Math.sqrt(Math.max(0, 1 - r*r))*1.1);
          for (let z = 0; z <= top; z += .35) dot(t, sv*hD, z, z < .5 ? '#16202a' : '#202c38');
          dot(t, sv*hD, top + .5, ST[2]); } } }
    else if (kind !== 'causeway'){ for (const t of [0, len]) for (let z = 0; z < Z; z += .4) dot(t ? t - .4 : .4, sv*hD, z, '#7a6a50'); }
    // the foot of the face, darker where it meets the water or the ground
    for (const t of ts) if (mat === 'stone' || t <= t0 || t >= t1 || kind === 'causeway') dot(t, sv*hD, 0, FOOT);
    // the near posts and their braces (timber), then the near parapet or rail
    for (let i = 0; i < posts.length; i++){ postAt(posts[i], sv*(hD + .2), WD[0]); if (kind !== 'causeway' && i + 1 < posts.length){ const pa = posts[i], pb = posts[i + 1]; for (let f = 0; f <= 1; f += .04) dot(pa + (pb - pa)*f, sv*(hD + .2), (zt(pa) - 1.2)*(1 - f) + .3, WD[0]); } }
    if (mat === 'stone' && kind !== 'causeway'){ for (const t of ts){ if (t < .5 || t > len - .5) continue; for (let z = 0; z <= 1.6; z += .4) dot(t, sv*(hD - .3), zt(t) + z, z > 1.3 ? '#c0bac4' : FACE); }
      for (const t of [t0, t1]) for (const sd of [-1, 1]) for (let z = 0; z <= 2.2; z += .4) dot(t, sd*(hD - .3), zt(t) + z, z > 1.9 ? '#c0bac4' : sd === sv ? FACE : FAR); }      // (a newel where each bank ends)
    else if (kind !== 'causeway'){ for (let t = .6; t < len - .4; t += 2.4) for (let z = 0; z <= 2.4; z += .4) dot(t, sv*(hD - .3), zt(t) + z, WD[0]); for (const t of ts) if (t > .5 && t < len - .5){ dot(t, sv*(hD - .3), zt(t) + 2.4, WD[2]); dot(t, sv*(hD - .3), zt(t) + 2, WD[1]); } }
    if (mat === 'rope'){ for (const t of [.3, len - .3]) for (const sd of [-1, 1]) for (let z = -.5; z <= zt(t) + 4.5; z += .4) dot(t, sd*(hD + .1), z, z > zt(t) + 3.8 ? '#a8885a' : WD[0]);      /* the end posts, and the hand-ropes sagging between them (iq-m5-352) */
      for (const sd of [-1, 1]) for (let t = .3; t <= len - .3; t += .25) dot(t, sd*(hD + .1), zt(t) + 3.2 + Math.sin(Math.PI*t/len)*.6, '#c8b088'); }
    outline(c, OUT);
    // ripples where the water meets the piers and posts, and the cast shadow on the water, behind everything drawn
    g.fillStyle = 'rgba(220,235,245,.75)'; for (const t of [...piers, ...posts.filter(t => t > t0 && t < t1)]) for (const sd of [-hD - 1, hD + 1]){ const [a, b] = at(t, sd, 0); g.fillRect(Math.round(a) - 1, Math.round(b), 3, 1); }
    g.save(); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = .4; poly(g, deckPoly(0).map(([x, y]) => [x + Z, y + Z*1.4]), '#081018'); g.restore();
    const [ax, ay] = Q(0, 0, 0); return S(c, Math.round(ax), Math.round(ay)); });
}
/* a ferry's slipway: a short ramp of planks from the bank down into the water */
export const slipway = (ux, uy) => span(6, ux, uy, 'causeway', 'timber', [3, 6], []);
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
export function stall(v){ return memo(`A${v}`, () => { const cols = [['#a03a2a', '#e8d8c0'], ['#2a5a9a', '#e8d8c0'], ['#3a7a3a', '#f0e8c0'], ['#c08a2a', '#fff0d0']][v % 4];
  const c = cv(14, 12), g = c.getContext('2d'); g.fillStyle = PAL.walls.wood[1]; g.fillRect(2, 6, 10, 4); g.fillStyle = PAL.walls.wood[0]; g.fillRect(2, 4, 1, 6); g.fillRect(11, 4, 1, 6);
  for (let i = 0; i < 12; i++){ g.fillStyle = cols[i >> 1 & 1]; g.fillRect(1 + i, 2 + (i % 2 ? 0 : 0), 1, 3); } outline(c, OUT); return S(c, 7, 10); }); }
export function tent(v){ return memo(`N${v}`, () => { const c = cv(14, 11), g = c.getContext('2d'); poly(g, [[1, 10], [7, 2], [13, 10]], v % 2 ? '#c8b48a' : '#a89a7a'); poly(g, [[7, 2], [13, 10], [7, 10]], '#8a7a5a'); g.fillStyle = '#2a1a10'; g.fillRect(6, 7, 2, 3); outline(c, OUT); return S(c, 7, 10); }); }
/* a farmstead out in the fields (iq-m5-087, the heartland's farms): the farmhouse in its country's walls and roofs, a
   great timber barn beside it, a rick in the yard; win and smoke as a house's */
const FARM = {heartland: {wall: 'white', roofs: ['red', 'red', 'brown'], barn: 'brown'}, vellmarch: {wall: 'timber', roofs: ['straw', 'brown', 'red'], barn: 'straw'},
  gloamfen: {wall: 'wood', roofs: ['straw', 'green'], barn: 'straw'}, frostspine: {wall: 'stone', roofs: ['turf', 'slate'], barn: 'turf'}, cinder: {wall: 'dark', roofs: ['dark', 'slate'], barn: 'dark'},
  downs: {wall: 'flint', roofs: ['straw', 'brown', 'straw'], barn: 'straw'}, sound: {wall: 'tar', roofs: ['red', 'slate', 'red'], barn: 'red'}, meres: {wall: 'oxblood', roofs: ['turf', 'shingle', 'turf'], barn: 'shingle'}};
export function farmstead(v, region, snow, rick){
  return memo(`FS${v}|${region}|${snow === true ? 1 : snow || 0}|${rick ? 1 : 0}`, () => { const F = FARM[region] || FARM.heartland, r = rnd(v*991 + 3), roof = F.roofs[Math.floor(r()*F.roofs.length)];
    const home = house(10, 8, 7, 5, {wall: F.wall, roof, chimney: true, timber: F.wall === 'timber', snow, hip: r() < .35, tone: Math.floor(r()*3)}, v);
    const barn = house(14, 9, 8, 7, {wall: 'wood', roof: F.barn, snow, tone: Math.floor(r()*3), lean: r() < .5 ? 4 : 0}, v + 7), flip = r() < .5;
    const parts = flip ? [{s: barn, x: -2, y: -14}, {s: home, x: 0, y: 0}] : [{s: home, x: -14, y: -2}, {s: barn, x: 0, y: 0}];
    if (rick) parts.push({s: haystack(v), x: flip ? 13 : 5, y: flip ? -6 : 13});
    const C = compose(parts), hp = parts.find(p => p.s === home), sx = hp.x - hp.y, sy = (hp.x + hp.y)/2;
    C.flip = flip;      // (which way the yard lies, for its track and beasts: view/realmmap.js)
    C.win = home.win.map(([wx, wy]) => [Math.round(sx - home.ax + wx), Math.round(sy - home.ay + wy)]); C.smoke = home.smoke ? [Math.round(sx - home.ax + home.smoke[0]), Math.round(sy - home.ay + home.smoke[1])] : null;
    return C; });
}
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
function cupola(sp = 0){      /* (sp: the Spire's titles, its roof drawn up into a slender spire with a star, R10 U8) */
  return memo('hcu' + sp, () => { const W = PAL.walls[GREY], R = PAL.roofs.slate, c = cv(14, 18 + sp*3), g = c.getContext('2d'), ox = 6, oy = 13 + sp*3, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    boxQ(g, Q, 0, 0, 3, 3, 0, 4, W); poly(g, [Q(.7, 3, .6), Q(2.3, 3, .6), Q(2.3, 3, 3.2), Q(.7, 3, 3.2)], '#262230'); px(g, Math.round(Q(1.5, 3, 2)[0]), Math.round(Q(1.5, 3, 2)[1]), '#e8c860');
    const ap = Q(1.5, 1.5, 9 + sp*3); poly(g, [Q(-1, 4, 4), Q(4, 4, 4), ap], R[2]); poly(g, [Q(4, -1, 4), Q(4, 4, 4), ap], R[1]);
    outline(c, OUT); g.fillStyle = sp ? '#fff6d8' : '#e8c860'; g.fillRect(Math.round(ap[0]), Math.round(ap[1]) - 2, 1, 2); if (sp){ g.fillStyle = '#bcd8ff'; g.fillRect(Math.round(ap[0]) - 1, Math.round(ap[1]) - 2, 3, 1); } return S(c, ox, oy); });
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
export function hallSeat(stage, rank, fr = 0, spire = 0){
  const st = Math.max(0, Math.min(3, stage | 0)), more = (rank | 0) >= [9, 2, 4, 6][st] ? 1 : 0, f = st ? 0 : ((fr | 0) % 3 + 3) % 3, ward = st >= 2 && (rank | 0) >= WARD_ON ? ((rank | 0) >= 5 ? 2 : 1) : 0;
  return memo(`hs${st}|${more}|${f}|${ward}|${spire | 0}`, () => seatOf(st, more, f, ward, spire | 0));
}
/* where the grounds' middle sits from the hall's map point, on screen: a little west, clear of Greywater */
export const SEAT_SHIFT = [-10, -1];
/* the Garrison Ward on the map (iq-m5-218, the guild growth's G4; the design: "On the realm map the hall's icon gains the
   ward from rank B"): from rank B a small walled yard beside the grounds, by their gate, its long lodgings in the same grey
   stone; from rank A the Keep's tower over its gate (ward 2) */
const WARD_ON = 4;
function seatOf(st, more, fr, ward, spire = 0){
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
    home(22, 12, 10, 8, -11, -10, 1); put(cupola(spire), -1.5, -5.5, {z: 18, sh: false, d: 2.6}); lights.push([-5, 2, 2, 12]);
    { const tw = put(capTower(7, 26, 1), 2, -19, {fw: 7, fd: 7}); flags.push([2, -19, 0, 1, tw.top[0], tw.top[1]]); }
    home(8, 7, 5, 5, -21, -13, 2); home(7, 6, 5, 5, -20, -21, 3); home(7, 6, 5, 5, 13, 10, 4); home(6, 6, 5, 4, -21, 13, 5); home(7, 6, 5, 5, 12, -16, 8);
    if (more){ home(6, 6, 5, 4, 13, 1, 6); home(6, 5, 4, 4, -11, -21, 7); }
    for (const [x, y, v] of [[-19, 2, 1], [-14, 3, 2], [-19, 7, 3], [-14, 8, 4]]) nat(tree(0, v % 2 ? 0 : 2, v + 20), x, y);      // the orchard
    nat(bush(0, 4), 18, -12); nat(bush(4, 2), -12, 17);
    // the gate lodge between its two small towers, astride the wall
    put(stoneHome(3, 8, 4, 3, 9, false), R - 2.5, G0, {fw: 3, fd: 8, d: 1002});
    for (const y of [G0 - 3, G1]){ put(tower(3, 8, GREY, 3), R - 2.5, y, {d: 1003 + y/100}); flags.push([R - 1, y + 1.5, 10, 0]); }
  }
  if (ward){ const R = st === 2 ? 20 : 22, X = R + 3, Y = 4, WW = 13, WD = 12, T = 1.2;
    ground.push((g, Q) => { quad(g, Q, X, Y, WW, WD, LAWN); quad(g, Q, X + 4, Y + 5, 6, 4, DIRT[2]); speck(g, Q, X + 4, Y + 5, 6, 4, DIRT, .5, 9); lane(g, Q, [[R + 1, (st === 2 ? -6.5 : -2)], [X - 1, Y + 6], [X + 2, Y + 7]], 1.8, DIRT[0]); });      // the muster field, and the lane from the grounds' gate
    put(blk(WW, T, 2, 1, 14), X, Y, {d: -1 + X + Y}); put(blk(T, WD, 2, 2, 14), X, Y, {d: X + Y});
    home(10, 4, 5, 5, X + 1.5, Y + 1.2, 11); home(4, 9, 5, 5, X + WW - 5, Y + 2, 12); home(8, 3.5, 4, 4, X + 2.5, Y + WD - 4.5, 13);      // the Long Barracks, the Bunkhouse, Captains' Row
    put(blk(WW, T, 2, 3, 14), X, Y + WD - T, {d: 2*(X + Y) + 30}); put(blk(T, WD, 2, 4, 14), X + WW - T, Y, {d: 2*(X + Y) + 31});
    if (ward >= 2){ const tw = put(capTower(5, 18, 1), X - 1.5, Y + 6.5, {fw: 5, fd: 5}); flags.push([X - 1.5, Y + 6.5, 0, 1, tw.top[0], tw.top[1]]); }
    lights.push([X + 7, Y + 7, 3, 9]); }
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
/* the guild's new seat rising at its site (Moving the Seat, sim/newseat.js), in the site's own stone (PAL.walls: fell, stone,
   redst): k the masons' work done (0..1). Footings and the masons' camp first; the walls rising course by course inside
   scaffolding of poles and boards; then the great hall roofed with the scaffold coming down off one face and the lesser
   buildings still at their footings. Anchored at the site's map point; label and box as hallSeat's. Cosmetic only */
export function seatRising(k, wall){ const st = k < .34 ? 0 : k < .67 ? 1 : 2, q = Math.round(k*12);
  return memo(`sr${st}|${q}|${wall}`, () => { const W = PAL.walls[wall] || PAL.walls[GREY], Wd = PAL.walls.wood, items = [], E = 20;
    const put = (f, d) => items.push({f, d});
    const footing = (x, y, w, d, h, v) => put((g, Q) => { const r = rnd(v*911 + w*7 + d); for (let i = 0; i < w; i++) for (let j = 0; j < d; j++){ if (i && j && i < w - 1 && j < d - 1) continue; boxQ(g, Q, x + i, y + j, 1, 1, 0, Math.max(1, Math.round(h - (r() < .3 ? 1 : 0))), W); } }, x + y);
    const walls = (x, y, w, d, h) => { put((g, Q) => { boxQ(g, Q, x, y, w, 1, 0, h, W); boxQ(g, Q, x, y, 1, d, 0, h, W); }, x + y); put((g, Q) => { boxQ(g, Q, x + w - 1, y, 1, d, 0, h, W); boxQ(g, Q, x, y + d - 1, w, 1, 0, h, W); }, x + y + w + d); };
    const pole = (g, Q, x, y, h) => { const [a, b] = Q(x, y, 0), [, t] = Q(x, y, h); g.fillStyle = Wd[0]; g.fillRect(Math.round(a), Math.round(t), 1, Math.round(b - t)); };
    const scaffold = (x, y, w, h, side) => put((g, Q) => { for (let i = 0; i <= w; i += 3){ const X = side ? x : x + i, Y = side ? y + i : y; pole(g, Q, X, Y, h + 2); }
      for (let z = 3; z <= h; z += 3){ const [a1, b1] = Q(x, y, z), [a2, b2] = side ? Q(x, y + w, z) : Q(x + w, y, z), N = Math.max(1, Math.round(Math.abs(a2 - a1))); g.fillStyle = Wd[2]; for (let n = 0; n <= N; n++) g.fillRect(Math.round(a1 + (a2 - a1)*n/N), Math.round(b1 + (b2 - b1)*n/N), 1, 1); } }, x + y + 30);
    const pile = (x, y, col, n) => put((g, Q) => { for (let i = 0; i < n; i++) boxQ(g, Q, x + (i % 2), y + ((i/2) | 0)*.6, 1, 1, Math.floor(i/4), 1, col); }, x + y);
    const ground = (g, Q) => { const r = rnd(77); for (let i = -E; i < E; i++) for (let j = -E/2; j < E/2; j++){ if (r() > .5) continue; const [a, b] = Q(i, j, 0); g.fillStyle = r() < .5 ? '#6a5238' : '#5a4630'; g.fillRect(Math.round(a), Math.round(b), 2, 1); } };
    // the great hall at the middle, the lesser buildings round it
    const HX = -9, HY = -6, HW = 18, HD = 10;
    footing(-20, -20, 40, 40, st + 1, 9);      // the low wall round the grounds, rising with the work
    if (st === 0){ footing(HX, HY, HW, HD, 1 + q % 3 % 2, 1); footing(-18, -16, 7, 6, 1, 2); footing(10, -14, 7, 6, 1, 3); footing(-17, 6, 7, 6, 1, 4);
      pile(12, 4, W, 6); pile(14, 7, Wd, 5); put((g, Q) => { const t = tent(2), [a, b] = Q(6, 8, 0); g.drawImage(t.c, Math.round(a) - 7, Math.round(b) - 10); const u = tent(3), [c2, d2] = Q(3, 11, 0); g.drawImage(u.c, Math.round(c2) - 7, Math.round(d2) - 10); }, 30); }
    else if (st === 1){ const h = 3 + Math.round((q - 4)*1.6); walls(HX, HY, HW, HD, h); scaffold(HX, HY + HD, HW, h, 0); scaffold(HX + HW, HY, HD, h, 1);
      walls(-18, -16, 7, 6, Math.max(2, h - 4)); footing(10, -14, 7, 6, 2, 3); footing(-17, 6, 7, 6, 1, 4); pile(12, 4, W, 5); pile(14, 7, Wd, 4);
      put((g, Q) => { const [a, b] = Q(6, 2, 0), [, t] = Q(6, 2, h + 10); g.fillStyle = Wd[0]; g.fillRect(Math.round(a), Math.round(t), 1, Math.round(b - t)); g.fillRect(Math.round(a), Math.round(t), 6, 1); g.fillStyle = '#c8c0a8'; g.fillRect(Math.round(a) + 5, Math.round(t), 1, 6); }, 60); }      // the gin pole hoisting
    else { put((g, Q) => { const h = stoneHome(HW, HD, 8, 7, 1, true, wall), [a, b] = Q(HX, HY, 0); g.drawImage(h.c, Math.round(a) - h.ax, Math.round(b) - h.ay); }, HX + HY + HW);
      scaffold(HX, HY + HD, HW, 8, 0); walls(-18, -16, 7, 6, 6); walls(10, -14, 7, 6, 4); footing(-17, 6, 7, 6, 2, 4); pile(12, 4, W, 3); }
    items.sort((p, r) => p.d - r.d);
    const c = cv(E*4 + 40, E*3 + 60), g = c.getContext('2d'), ox = E*2 + 20, oy = E + 40, Q = (x, y, z = 0) => [ox + x - y, oy + (x + y)/2 - z];
    ground(g, Q); for (const it of items) it.f(g, Q); outline(c, OUT);
    return Object.assign(S(c, ox, oy), {box: [-E*2, -E - 30, E*4, E*2 + 30], label: [0, E + 2], flags: [], win: [], smoke: [], lights: []}); }); }
/* the old seat's own flag once it is the guild's chapter house: a tall pole by its gate with a long swallow-tailed pennant
   in the guild's two colours, a pale band across it for a chapter house, moving with the wind (t: seconds) */
export function chapterPennant(g, x, y, cols, t){ x = Math.round(x); y = Math.round(y); const H = 16, L = 12;
  g.fillStyle = OUT; g.fillRect(x - 1, y - H - 1, 3, H + 2); g.fillStyle = '#9a7a50'; g.fillRect(x, y - H, 1, H); g.fillStyle = '#e8c860'; g.fillRect(x, y - H - 2, 1, 2);
  for (let i = 0; i < L; i++){ const w = Math.round(Math.sin(t*3 + i*.6)*1), top = y - H + 1 + w, h = i < L - 3 ? 5 : 5 - (i - (L - 3))*2, split = i >= L - 3;
    g.fillStyle = OUT; g.fillRect(x + 1 + i, top - 1, 1, h + 2);
    for (let j = 0; j < h; j++){ if (split && j === 2) continue; g.fillStyle = j < 2 ? cols[0] : cols[1]; if (i >= 3 && i <= 4) g.fillStyle = '#e8dcc0'; g.fillRect(x + 1 + i, top + j, 1, 1); } } }
export function arena(R){
  return memo(`R2${R}`, () => { const W = PAL.walls.sand, H = 11, w = R*2 + 6, h = R + H + 16, c = cv(w, h), g = c.getContext('2d'), ox = w/2, oy = h - R/2 - 4;
    /* (iq-m5-087, the realism audit: "the arena without stands") a bowl of stepped stands: the far stands climb away from
       the floor tier on tier (pale seat, shadowed riser, folk here and there in their colours), the sand floor, then the
       near wall's outer face with its arcade of dark arches and a lit cornice */
    const FOLK = ['#a03a2a', '#2a5a9a', '#e8d8c0', '#3a7a3a', '#c08a2a', '#5a3a6a'];
    for (let k = 0; k < 6; k++){ const rr = R - 1 - k*1.15, z = H - k*1.7;
      for (let a = Math.PI; a < Math.PI*2; a += .6/rr){ const x = Math.round(ox + Math.cos(a)*rr), y = Math.round(oy + Math.sin(a)*rr*.5 - z), q = hh(x*7 + k, y*3);
        g.fillStyle = W[(k & 1) ? 1 : 2]; g.fillRect(x, y, 1, 1); g.fillStyle = W[0]; g.fillRect(x, y + 1, 1, 1); if (q < .3){ g.fillStyle = FOLK[Math.floor(q*20) % FOLK.length]; g.fillRect(x, y - (q < .1 ? 1 : 0), 1, 1); } } }
    const fr = R - 8; for (let yy = -fr*.5; yy <= fr*.5; yy++){ const hw = Math.sqrt(Math.max(0, 1 - (yy/(fr*.5))**2))*fr; g.fillStyle = hh(Math.round(yy) + 99, 3) < .5 ? '#c8b07a' : '#bea676'; g.fillRect(Math.round(ox - hw), Math.round(oy + yy), Math.round(hw*2), 1); }
    for (let a = 0; a < Math.PI; a += .02){ const x = Math.round(ox + Math.cos(a)*R), y = Math.round(oy + Math.sin(a)*R*.5), lit = Math.cos(a) < .2;
      g.fillStyle = lit ? W[2] : W[1]; g.fillRect(x, y - H, 1, H); g.fillStyle = W[0]; g.fillRect(x, y - 1, 1, 1);
      if (Math.round(a*R/3.2) % 2 === 0){ g.fillStyle = '#3a2e22'; g.fillRect(x, y - 5, 1, 4); g.fillRect(x, y - H + 3, 1, 2); }
      g.fillStyle = lit ? '#efe2c0' : W[2]; g.fillRect(x, y - H, 1, 1); }
    outline(c, OUT); return S(c, ox, oy + R*.5); });
}

/* ---------------------------------------------------------------- the dungeon sites (30 Oct)
   The user, 30 Oct: "the world map location designs like dungeons look weird and should be redesigned to make it
   impressive (now it's just a hill with a hole)". Each kind of site is now a small scene of its own, built like the
   guild's seat: every piece stands on its own foot and casts its own shadow, the ground about it is worn and dressed,
   and the map adds the soft light (litOf) and the live flames and glows (lights). A barrow is a great grassy mound in a
   ring of standing stones, its stone-lintelled mouth lit by a torch; a crypt a ruined mausoleum, columns before it and
   its dome cracked, in a graveyard; a tower a tall ruined wizard's tower, its top broken off and a faint glow about it;
   an abbey a roofless ruin, its nave walls broken and its lancets empty, its bell tower half fallen; a mine a headframe
   and spoil heaps at the timbered mouth of an adit in a crag, rails and a cart before it; a gate a colossal carved
   doorway in a sheer mountainside between two stone guardians and their braziers. A lair is a cave in a rocky knoll
   strewn with bones; a ruin being dug, broken walls with a pit, spoil and the diggers' tent. Grade adds dread (dead
   trees, then mist and a red glow from within); a cleared site is calm (green again, no glow); a rumoured one is seen
   dim. Bigger grades stand bigger (three sizes). Cosmetic only. */
const LIGHT = (() => { const L = [-.4, .6, .85], n = Math.hypot(...L); return L.map(v => v/n); })();
const rgbOf = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/* a lit surface over a footprint (|x| <= Rx, |y| <= Ry map pixels, up to H high): hf(x, y) its height, colour(x, y, z,
   light, normal) its colour as [r, g, b] (or null); every screen pixel shows the nearest surface along the camera's ray,
   shaded by its slope against the light from the upper left. Anchored at the footprint's middle on the ground */
function relief(key, Rx, Ry, H, hf, colour){
  return memo('sr' + key, () => {
    const E = Rx + Ry, w = Math.ceil(E*2) + 4, h = Math.ceil(E + H) + 4, c = cv(w, h), g = c.getContext('2d'), ax = Math.round(E) + 2, ay = Math.round(E/2 + H) + 2, im = g.createImageData(w, h), D = im.data;
    for (let py = 0; py < h; py++) for (let qx = 0; qx < w; qx++){ const sx = qx - ax + .5, sy = py - ay + .5;
      for (let z = H; z >= 0; z -= .5){ const s = 2*(sy + z), x = (sx + s)/2, y = (s - sx)/2; if (x < -Rx || x > Rx || y < -Ry || y > Ry) continue; const hz = hf(x, y); if (hz < .5 || z > hz) continue;
        const gx = hf(x + .6, y) - hf(x - .6, y), gy = hf(x, y + .6) - hf(x, y - .6), nl = Math.hypot(gx, gy, 1.2), n = [-gx/nl, -gy/nl, 1.2/nl], lt = n[0]*LIGHT[0] + n[1]*LIGHT[1] + n[2]*LIGHT[2];
        const col = colour(x, y, z, lt, n); if (col){ const i = (py*w + qx)*4; D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = 255; } break; } }
    g.putImageData(im, 0, 0); outline(c, OUT); return S(c, ax, ay); });
}
/* a tone of a palette (dark to light) by the light, dithered a little by position so the shading reads as texture */
const toneOf = (P, lt, x, y, k = .1) => { const l = lt + (hh(Math.round(x*2), Math.round(y*2)) - .5)*k; return P[l > .9 ? 3 : l > .66 ? 2 : l > .36 ? 1 : 0]; };
const GRASS = [['#2c4a22', '#3d6a2c', '#55893a', '#79ad4e'], ['#38452a', '#4a5c32', '#62743e', '#7e8c52'], ['#3a3a2c', '#4c4a36', '#625e44', '#7a7458']].map(p => p.map(rgbOf));     // green, withered, dead
const STONE = {stone: ['#3e3a46', '#5e5864', '#7e7884', '#a09aa6', '#c4bec8'], dark: ['#26222a', '#3a363e', '#524c56', '#6a646e', '#86808a'], moss: ['#38402e', '#58604a', '#76806a', '#98a08a', '#b8c0aa'],
  sand: ['#5a4e3a', '#7e705a', '#a0927a', '#c0b49a', '#dcd2bc'], frost: ['#4a5262', '#6a7486', '#8c96a8', '#b4bccc', '#e0e6f0']};
const ROCK = PAL.rock.map(rgbOf), ASHR = ['#2e2a28', '#45403b', '#5e5750', '#7a7166'].map(rgbOf), SNOWR = PAL.snow.map(rgbOf);
const stoneOf = (terrain, kind) => terrain === 'ash' ? 'dark' : terrain === 'marsh' ? 'moss' : terrain === 'peaks' ? 'frost' : kind === 'tower' ? 'sand' : 'stone';
/* a box of stone in a site's palette (back corner at its anchor), weathered */
function sbox(w, d, h, pk, v = 0, stain = 10, door = null){
  return memo(`sb${w}|${d}|${h}|${pk}|${v}|${stain}|${door || ''}`, () => { const P = STONE[pk], c = cv(w + d + 4, (w + d)/2 + h + 4), g = c.getContext('2d'), ox = d + 2, oy = h + 2, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    boxQ(g, Q, 0, 0, w, d, 0, h, [P[0], P[1], P[3]], P[4]); for (let z = 3; z < h; z += 3){ for (let i = 0; i <= w; i++){ const [a, b] = Q(i, d, z); px(g, Math.round(a), Math.round(b), P[2]); } for (let j = 0; j <= d; j++){ const [a, b] = Q(w, j, z); px(g, Math.round(a), Math.round(b), P[0]); } }
    if (stain) weather(c, stain, v, .5);
    // a pointed door in the middle of the lit face (a tomb's), faintly green within when something walks there
    if (door === 'door' || door === 'ghost'){ const [a, b] = Q(w/2, d, 0); poly(g, [[a - 2, b], [a - 2, b - 6], [a, b - 8], [a + 2, b - 6], [a + 2, b]], '#0e0a10'); if (door === 'ghost'){ g.fillStyle = '#3a6a52'; g.fillRect(Math.round(a) - 1, Math.round(b) - 5, 2, 4); } }
    // a bell tower's belfry: an opening on each face near the top, the bell hanging in the near one, the top broken off
    if (door === 'belfry'){ const [a, b] = Q(w/2, d, h - 6), [e, f] = Q(w, d/2, h - 6); g.fillStyle = '#1a1620'; g.fillRect(Math.round(a) - 1, Math.round(b) - 4, 3, 5); g.fillRect(Math.round(e), Math.round(f) - 4, 2, 5); g.fillStyle = '#c8a050'; g.fillRect(Math.round(a), Math.round(b) - 2, 1, 2);
      g.clearRect(0, 0, c.width, Math.round(Q(w, 0, h)[1]) + 1); const [k1, k2] = Q(w*.6, 0, h); g.clearRect(Math.round(k1), 0, c.width, Math.round(k2) + 3); }
    outline(c, OUT); return S(c, ox, oy); });
}
/* a free-standing arch across the map's y (a chancel arch): two piers and the pointed band over them */
function archY(span, h, pk, v){
  return memo(`sa${span}|${h}|${pk}|${v}`, () => { const P = STONE[pk], top = h + span*.6 + 4, c = cv(span + 8, span/2 + top + 4), g = c.getContext('2d'), ox = span + 3, oy = top + 2, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    boxQ(g, Q, 0, 0, 2, 2, 0, h, [P[0], P[1], P[3]], P[4]);
    for (let s = 0; s <= 1.0001; s += .04){ const y = 1 + s*(span - 2), z = h + Math.sin(s*Math.PI)*span*.5, [a, b] = Q(1, y, z); g.fillStyle = P[1]; g.fillRect(Math.round(a) - 1, Math.round(b) - 1, 3, 3); g.fillStyle = P[3]; g.fillRect(Math.round(a) - 1, Math.round(b) - 1, 2, 1); }
    boxQ(g, Q, 0, span - 2, 2, 2, 0, h, [P[0], P[1], P[3]], P[4]); weather(c, 24, v, .5); outline(c, OUT); return S(c, ox, oy); });
}
/* a ruined wall along the map's x (axis 0) or y (axis 1), len long and two thick, each pixel column its own height (hs),
   with pointed windows (holes: [from, to, sill, head]) open to the dark within. Anchored at its back corner */
function ruinWall(len, hs, pk, axis, holes, v){
  return memo(`sw${len}|${hs.join(',')}|${pk}|${axis}|${JSON.stringify(holes)}|${v}`, () => { const P = STONE[pk], T = 2, w = axis ? T : len, d = axis ? len : T, top = Math.max(...hs) + 6, c = cv(w + d + 6, (w + d)/2 + top + 4), g = c.getContext('2d'), ox = d + 3, oy = top + 2;
    const Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z], cols = []; for (let i = 0; i < len; i++) cols.push(axis ? [0, i, T, 1, hs[i]] : [i, 0, 1, T, hs[i]]);
    cols.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])); for (const [x, y, cw, cd, h] of cols) boxQ(g, Q, x, y, cw, cd, 0, h, [P[0], P[1], P[3]], P[4]);
    for (let z = 3; z < top; z += 3) for (let i = 0; i < len; i++){ if (hs[i] <= z) continue; const [a, b] = axis ? Q(T, i + .5, z) : Q(i + .5, T, z); px(g, Math.round(a), Math.round(b), axis ? P[0] : P[2]); }
    for (const [i0, i1, z0, z1] of holes){ const m = (i0 + i1)/2, sp = (i1 - i0)*.8, at = (i, z) => axis ? Q(T, i, z) : Q(i, T, z);
      poly(g, [at(i0, z0), at(i1, z0), at(i1, z1), at(m, z1 + sp), at(i0, z1)], '#24202c'); const [a, b] = at(i0, z0); g.fillStyle = P[4]; g.fillRect(Math.round(a), Math.round(b), Math.max(1, Math.round(i1 - i0)), 1); }
    weather(c, 26, v, .55); outline(c, OUT); return S(c, ox, oy); });
}
/* a standing stone, a little leaning, lit on its left; fallen: lying on its side in the grass */
function menhir(h, v, fallen){
  return memo(`sm${h}|${v}|${fallen ? 1 : 0}`, () => { const P = STONE.stone, r = rnd(v*71 + h), c = cv(fallen ? h + 6 : 9, fallen ? 8 : h + 5), g = c.getContext('2d');
    if (fallen){ poly(g, [[1, 5], [3, 2], [h + 2, 1], [h + 4, 4], [h + 3, 6], [2, 6]], P[1]); poly(g, [[1, 5], [3, 2], [h + 2, 1], [h + 3, 3], [2, 4]], P[3]); outline(c, OUT); return S(c, Math.round(h/2) + 2, 6); }
    const lean = (r() - .5)*2.2, wd = 3 + (h > 8 ? 1 : 0), bx = 2, by = h + 3;
    poly(g, [[bx, by], [bx + lean*.6, 3], [bx + 1 + lean, 1], [bx + wd - .5 + lean, 2], [bx + wd, by]], P[1]); poly(g, [[bx, by], [bx + lean*.6, 3], [bx + 1 + lean, 1], [bx + 1.6 + lean*.8, by]], P[3]);
    px(g, Math.round(bx + 1 + lean), 1, P[4]); for (let k = 0; k < 3; k++) px(g, bx + Math.floor(r()*wd), by - 1 - Math.floor(r()*h*.5), '#56703a');
    outline(c, OUT); return S(c, bx + 1, by); });
}
/* a headstone, a stone cross, or a leaning old slab */
function grave(v){
  return memo(`sg${v % 6}`, () => { const P = STONE.stone, c = cv(7, 9), g = c.getContext('2d'), k = v % 6;
    if (k === 0){ g.fillStyle = P[1]; g.fillRect(3, 1, 1, 7); g.fillRect(1, 3, 5, 1); g.fillStyle = P[3]; g.fillRect(3, 1, 1, 2); g.fillRect(1, 3, 2, 1); }
    else if (k === 4) poly(g, [[1, 8], [2, 2], [5, 1], [5, 8]], P[2]);
    else { g.fillStyle = P[1]; g.fillRect(2, 3, 3, 5); g.fillRect(3, 2, 1, 1); g.fillStyle = P[3]; g.fillRect(2, 3, 1, 5); if (k === 2){ g.fillStyle = '#56703a'; g.fillRect(4, 6, 1, 2); } }
    outline(c, OUT); return S(c, 3, 8); });
}
/* a post with a torch in its bracket (the flame is the map's, live, its foot on the bracket: lit at height 9, TORCH_Z); a brazier on its legs; a lantern on a pole */
function torchPost(){ return memo('stp', () => { const c = cv(5, 11), g = c.getContext('2d'); g.fillStyle = '#3a2416'; g.fillRect(2, 3, 1, 8); g.fillStyle = '#6a4a2a'; g.fillRect(2, 3, 1, 3); g.fillStyle = '#2a2420'; g.fillRect(1, 2, 3, 1); outline(c, OUT); return S(c, 2, 10); }); }
function brazier(){ return memo('sbz', () => { const c = cv(8, 9), g = c.getContext('2d'); g.fillStyle = '#2a2428'; g.fillRect(1, 2, 6, 2); g.fillRect(2, 4, 4, 1); g.fillRect(2, 5, 1, 3); g.fillRect(5, 5, 1, 3); g.fillStyle = '#5a525e'; g.fillRect(1, 2, 6, 1); g.fillStyle = '#c8501a'; g.fillRect(2, 1, 4, 1); outline(c, OUT); return S(c, 4, 8); }); }
/* a colossal stone guardian, front on, on its plinth: hooded and helmed, its hands on the pommel of a sword stood point
   down before it (mirrored for the other side of the door) */
function guardian(h, pk, v){
  return memo(`sgd${h}|${pk}|${v}`, () => { const P = STONE[pk], w = 17, c = cv(w, h + 6), g = c.getContext('2d'), cx = 8, base = h + 4, R = (x, y, ww, hh2, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh2); };
    const pl = Math.max(3, Math.round(h*.12)), F = h - pl, top = base - pl, k = F/24, Y = f => Math.round(top - F + f*k);      // rows of a 24-row figure
    R(cx - 6, top, 13, pl, P[1]); R(cx - 6, top, 7, pl, P[2]); R(cx - 6, top, 13, 1, P[4]); R(cx + 5, top + 1, 2, pl - 1, P[0]);                                     // the plinth
    // the robe below the hands, widening to the feet, lit on its left, a fold either side of the blade
    poly(g, [[cx - 3, Y(13)], [cx + 4, Y(13)], [cx + 5, top], [cx - 4, top]], P[1]); poly(g, [[cx - 3, Y(13)], [cx, Y(13)], [cx, top], [cx - 4, top]], P[3]);
    R(cx - 2, Y(16), 1, top - Y(16), P[2]); R(cx + 3, Y(16), 1, top - Y(16), P[0]);
    // the torso and, a dark gap away, the arms hanging and bent in to the hands on the pommel
    R(cx - 2, Y(6), 5, Y(13) - Y(6), P[2]); R(cx - 2, Y(6), 2, Y(13) - Y(6), P[3]); R(cx + 2, Y(6), 1, Y(13) - Y(6), P[1]);
    R(cx - 5, Y(5), 3, Y(10) - Y(5), P[3]); R(cx + 3, Y(5), 3, Y(10) - Y(5), P[1]); R(cx + 5, Y(6), 1, Y(10) - Y(6), P[0]);                                    // the upper arms
    R(cx - 4, Y(10), 3, 2, P[3]); R(cx + 2, Y(10), 3, 2, P[1]); R(cx - 2, Y(11), 5, 2, P[2]); R(cx - 1, Y(11), 3, 1, P[4]);                                    // the forearms and hands
    R(cx - 6, Y(5), 4, 2, P[4]); R(cx + 3, Y(5), 4, 2, P[2]);                                                                                                 // the pauldrons
    // the sword: pommel above the hands, the guard, the blade down to the plinth
    R(cx, Y(9), 1, 2, P[4]); R(cx - 3, Y(13), 7, 1, P[0]); R(cx, Y(14), 1, top - Y(14), '#dfe4ec'); R(cx + 1, Y(14), 1, top - Y(14) - 1, '#7a808c');
    // the helmed head on its neck, the eye slit, the crest
    R(cx - 1, Y(4), 3, 1, P[1]); R(cx - 2, Y(0), 5, Y(4) - Y(0), P[2]); R(cx - 2, Y(0), 2, Y(4) - Y(0), P[3]); R(cx - 2, Y(2), 5, 1, '#1c1820'); R(cx, Y(0) - 2, 1, 2, P[4]);
    weather(c, 10, v, .5); outline(c, OUT); return S(c, cx, base); });
}
/* a ruined round tower: masonry courses, the top broken off in steps on its far side, its hollow inside dark, the
   doorway and the slit windows on its lit side */
function roundTower(r, H, pk, v){
  return memo(`srt${r}|${H}|${pk}|${v}`, () => { const P = STONE[pk].map(rgbOf), rr = rnd(v*977 + 3), brk = [];
    for (let k = 0; k < 16; k++) brk.push(k < 5 ? 0 : k < 8 ? 3 + rr()*3 : k < 12 ? 7 + rr()*6 : 2 + rr()*3);       // how far the top has fallen, by bearing
    const topAt = (x, y) => { const a = (Math.atan2(y, x)/Math.PI/2 + 1.125) % 1; return H - brk[Math.floor(a*16) % 16]; };
    const sp = relief(`twr${r}|${H}|${pk}|${v}`, r + .5, r + .5, H, (x, y) => { const d = Math.hypot(x, y); if (d > r) return 0; const t = topAt(x, y); return d < r - 1.3 ? t - 6 : t; },
      (x, y, z, lt, n) => { const d = Math.hypot(x, y); if (d < r - 1.1 && z < topAt(x, y) - 2) return P[0]; if (n[2] > .9) return P[4];
        const course = Math.floor(z) % 4 === 0, base = lt > .45 ? 3 : lt > .15 ? 2 : 1;
        const moss = z < 6 && hh(Math.round(x*3), Math.round(z*2)) < .35; const col = P[Math.max(0, base - (course ? 1 : 0))]; return moss ? [col[0]*.6 + 20, col[1]*.6 + 40, col[2]*.6 + 14] : col; });
    const c = cv(sp.w, sp.h), g = c.getContext('2d'); g.drawImage(sp.c, 0, 0); const Q = (x, y, z) => [sp.ax + x - y, sp.ay + (x + y)/2 - z];
    // the doorway (an arch facing the viewer's left) with its steps, and the slit windows up the lit side
    { const [a, b] = Q(-.3*r, r, 0); poly(g, [[a - 2, b], [a - 2, b - 6], [a, b - 8], [a + 2, b - 6], [a + 2, b]], '#1a1620'); g.fillStyle = STONE[pk][4]; g.fillRect(Math.round(a) - 3, Math.round(b), 7, 1); }
    const wins = []; for (let z = 12; z < H - 8; z += 9){ const [a, b] = Q(r*.25, r*.97, z); g.fillStyle = '#1a1620'; g.fillRect(Math.round(a), Math.round(b) - 3, 1, 3); wins.push([Math.round(a) - sp.ax, Math.round(b) - 2 - sp.ay]); }
    { const [a, b] = Q(r*.85, r*.5, H*.6); g.fillStyle = '#1a1620'; g.fillRect(Math.round(a), Math.round(b) - 3, 1, 3); }
    return Object.assign(S(c, sp.ax, sp.ay), {wins}); });
}
/* a carved doorway in a cliff, front on: a stepped frame of dressed stone round a deep black opening, a lintel cut with
   runes, the first steps of the stair going down showing in the dark */
function portal(w, h, pk, v){
  return memo(`spo${w}|${h}|${pk}|${v}`, () => { const P = STONE[pk], c = cv(w + 4, h + 6), g = c.getContext('2d'), cx = Math.floor((w + 4)/2), base = h + 3, R = (x, y, ww, hh2, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh2); };
    R(cx - w/2, base - h, w, h, P[2]); R(cx - w/2, base - h, 2, h, P[3]); R(cx + w/2 - 2, base - h, 2, h, P[1]);                                  // the outer frame: lit left, shaded right
    const lw = Math.round(w*.62), lh = Math.round(h*.7); R(cx - lw/2 - 1, base - lh - 1, lw + 2, lh + 1, P[1]); R(cx - lw/2 - 1, base - lh - 1, lw + 2, 1, P[4]);           // the inner order
    R(cx - lw/2, base - lh, lw, lh, '#0c0a0e'); for (let k = 0; k < 3; k++) R(cx - lw/2 + 1 + k, base - 2 - k*2, lw - 2 - k*2, 1, '#2a2630');                  // the dark and the stair in it
    R(cx - w/2, base - h, w, 3, P[3]); for (let x = cx - w/2 + 2; x < cx + w/2 - 2; x += 3) R(x, base - h + 1, 1, 1, '#e8b04a');                        // the lintel and its runes
    for (let y = base - h + 5; y < base - 2; y += 3){ R(cx - w/2 + 1, y, 1, 1, P[4]); R(cx + w/2 - 2, y, 1, 1, P[0]); }                                         // the pilasters' flutes
    weather(c, 12, v, .4); outline(c, OUT); return S(c, cx, base); });
}
/* a timbered adit: two posts and a lintel at the foot of a crag, the dark beyond */
function adit(){ return memo('sad', () => { const c = cv(12, 11), g = c.getContext('2d'), W = PAL.walls.wood; g.fillStyle = '#0c0a0a'; g.fillRect(3, 3, 6, 7); g.fillStyle = W[0]; g.fillRect(2, 2, 1, 8); g.fillRect(9, 2, 1, 8); g.fillStyle = W[2]; g.fillRect(1, 1, 10, 2); g.fillStyle = W[1]; g.fillRect(1, 2, 10, 1);
  g.fillStyle = '#3a3030'; g.fillRect(4, 9, 1, 1); g.fillRect(7, 9, 1, 1); outline(c, OUT); return S(c, 6, 10); }); }
/* a mine cart on its rails, heaped with ore */
function oreCart(){ return memo('soc', () => { const c = cv(9, 7), g = c.getContext('2d'); g.fillStyle = '#3a3436'; g.fillRect(1, 2, 7, 3); g.fillStyle = '#5a5258'; g.fillRect(1, 2, 7, 1); g.fillStyle = '#7a6a5a'; g.fillRect(2, 1, 5, 1); g.fillStyle = '#c8a050'; g.fillRect(4, 1, 1, 1);
  g.fillStyle = '#1a1414'; g.fillRect(2, 5, 1, 1); g.fillRect(6, 5, 1, 1); outline(c, OUT); return S(c, 4, 6); }); }
/* bones in the grass: a skull and a few long bones */
function bones(g, Q, x, y, n, seed){ for (let k = 0; k < n; k++){ const [a, b] = Q(x + (hh(k, seed) - .5)*8, y + (hh(seed, k) - .5)*6); const A = Math.round(a), B = Math.round(b);
  if (k % 3 === 0){ g.fillStyle = '#e8e2d0'; g.fillRect(A, B - 1, 2, 2); g.fillStyle = '#2a2420'; g.fillRect(A, B, 1, 1); } else { g.fillStyle = '#d8d2c0'; g.fillRect(A, B, 3, 1); g.fillStyle = '#9a9484'; g.fillRect(A + 2, B, 1, 1); } } }
/* ground dressing: a scatter of pixels in a ring about the middle */
const sprinkle = (g, Q, R0, R1, n, cols, seed, sq = 1) => { for (let k = 0; k < n; k++){ const a = hh(k, seed)*Math.PI*2, d = R0 + hh(seed, k)*(R1 - R0), [x, y] = Q(Math.cos(a)*d, Math.sin(a)*d*sq); g.fillStyle = cols[k % cols.length]; g.fillRect(Math.round(x), Math.round(y), 1 + (k % 4 === 0 ? 1 : 0), 1); } };
const pathTo = (g, Q, x1, y1, x2, y2, wd, col) => { const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1)/L*wd/2, ny = (x2 - x1)/L*wd/2; poly(g, [Q(x1 + nx, y1 + ny), Q(x2 + nx, y2 + ny), Q(x2 - nx, y2 - ny), Q(x1 - nx, y1 - ny)], col); };
const ellipseQ = (g, Q, cx, cy, r, col, sq = 1) => { const pts = []; for (let k = 0; k < 20; k++){ const a = k/20*Math.PI*2; pts.push(Q(cx + Math.cos(a)*r, cy + Math.sin(a)*r*sq)); } poly(g, pts, col); };
/* lay a site out like the guild's seat: the ground, each piece's cast shadow from its own foot, the pieces back to front,
   then what goes over them (mist); lights, the banner's spot, the tap box and the label kept relative to the anchor */
function siteScene(E, build){
  const items = [], ground = [], over = [], lights = [], meta = {flag: [6, -4, 0], label: E*.55};
  const put = (sp, x, y, o = {}) => { items.push({sp, x, y, z: o.z || 0, d: o.d != null ? o.d : x + y, sh: o.sh !== false}); return sp; };
  build({put, ground: f => ground.push(f), over: f => over.push(f), light: (x, y, z, r, rgb, k) => lights.push([x, y, z, r, rgb, k]), meta});
  let x0 = -E*1.42 - 2, y0 = -E*.71 - 2, x1 = E*1.42 + 2, y1 = E*.71 + 2, bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  for (const it of items){ const sx = it.x - it.y - it.sp.ax, sy = (it.x + it.y)/2 - it.z - it.sp.ay; x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx + it.sp.w); y1 = Math.max(y1, sy + it.sp.h);
    if (it.sp.w > 6 || it.sp.h > 8){ bx0 = Math.min(bx0, sx); by0 = Math.min(by0, sy); bx1 = Math.max(bx1, sx + it.sp.w); by1 = Math.max(by1, sy + it.sp.h); } }
  const ox = Math.ceil(-x0) + 2, oy = Math.ceil(-y0) + 2, W = Math.ceil(x1 - x0) + 20, H = Math.ceil(y1 - y0) + 8, c = cv(W, H), g = c.getContext('2d'), Q = (x, y, z = 0) => [ox + x - y, oy + (x + y)/2 - z];
  for (const f of ground) f(g, Q);
  items.sort((a, b) => a.d - b.d);
  const spot = it => { const [sx, sy] = Q(it.x, it.y, it.z); return [Math.round(sx) - it.sp.ax, Math.round(sy) - it.sp.ay]; };
  const sc = cv(W, H), sg = sc.getContext('2d'); for (const it of items) if (it.sh){ const [dx, dy] = spot(it); sg.drawImage(castMask(it.sp), dx, dy); }
  sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#081008'; sg.fillRect(0, 0, W, H); g.globalAlpha = .4; g.drawImage(sc, 0, 0); g.globalAlpha = 1;
  for (const it of items){ const [dx, dy] = spot(it); g.drawImage(it.sp.c, dx, dy); }
  for (const f of over) f(g, Q);
  const at = (x, y, z) => { const [a, b] = Q(x, y, z); return [Math.round(a) - ox, Math.round(b) - oy]; };
  return Object.assign(S(c, ox, oy), {site: true, lights: lights.map(([x, y, z, r, rgb, k]) => [...at(x, y, z), r, rgb, k]), flag: at(...meta.flag), top: Math.round(by0) - 2,
    box: [Math.round(bx0), Math.round(by0), Math.round(bx1 - bx0), Math.round(by1 - by0)], label: Math.round(Math.max(8, Math.min(by1, E*.6))) + 2}); }
/* the mist that lies about a dread place: soft pale streaks low over the ground */
const mist = (g, Q, E, seed, a = .2) => { for (let k = 0; k < 14; k++){ const ang = hh(k, seed)*Math.PI*2, d = E*(.35 + hh(seed, k)*.6), [x, y] = Q(Math.cos(ang)*d, Math.sin(ang)*d), L = 8 + Math.floor(hh(k, seed + 1)*14);
  g.fillStyle = `rgba(214,222,230,${a})`; g.fillRect(Math.round(x - L/2), Math.round(y) - 1, L, 1); g.fillStyle = `rgba(214,222,230,${a*.6})`; g.fillRect(Math.round(x - L/2) + 2, Math.round(y) - 2, L - 4, 1); } };
/* a site by kind (barrow, crypt, tower, abbey, mine, gate, den, dig): dim when only rumoured; o: grade (1-8), cleared,
   terrain (its ground, for the stone and the trees) */
/* a dungeon's picture at a dungeon's size (the user, 2 Dec: "why are the dungeon entrances so huge!"): no wider than the
   one cap against the map's houses and people (SITE_CAP, the same for all),
   nor than o.cap, the room its neighbours leave it (view/realmmap.js siteCaps); brought down whole, pixel for pixel */
export const SITE_CAP = 44;      /* (one size for every dungeon, grand and mythic too: the user, 2 Dec; they are told apart by their marks, view/realmmap.js siteMarks) */
function shrinkSite(sp, cap){ const g = sp.c.getContext('2d'), D = g.getImageData(0, 0, sp.w, sp.h).data; let x0 = sp.w, x1 = -1;
  for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) if (D[(y*sp.w + x)*4 + 3] > 40){ if (x < x0) x0 = x; if (x > x1) x1 = x; }
  const cw = x1 - x0 + 1; if (cw <= cap) return sp; const k = cap/cw, c = cv(Math.max(1, Math.round(sp.w*k)), Math.max(1, Math.round(sp.h*k))), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(sp.c, 0, 0, c.width, c.height);
  const r = n => Math.round(n*k); return Object.assign({}, sp, S(c, r(sp.ax), r(sp.ay)), {k, lights: (sp.lights || []).map(([x, y, rr, ...rest]) => [r(x), r(y), Math.max(2, rr*k), ...rest]), flag: sp.flag && [r(sp.flag[0]), r(sp.flag[1])], top: sp.top != null ? r(sp.top) : sp.top,
    box: sp.box && sp.box.map(r), label: sp.label != null ? r(sp.label) : sp.label}); }
export function siteSprite(kind, dim, v, o = {}){
  const grade = o.grade || 1, tier = grade <= 2 ? 0 : grade <= 5 ? 1 : 2, calm = !!o.cleared, dread = calm || dim ? 0 : grade >= 6 ? 2 : grade >= 3 ? 1 : 0, terrain = o.terrain || 'farm', cap = Math.min(SITE_CAP, o.cap || 1e9) & ~1;
  return memo(`X${kind}|${dim ? 1 : 0}|${v}|${tier}|${dread}|${calm ? 1 : 0}|${terrain}|${cap}`, () => shrinkSite(siteSprite0(kind, dim, v, tier, dread, calm, terrain), cap)); }
function siteSprite0(kind, dim, v, tier, dread, calm, terrain){
  return memo(`X${kind}|${dim ? 1 : 0}|${v}|${tier}|${dread}|${calm ? 1 : 0}|${terrain}`, () => {
    const sz = [.82, 1, 1.18][tier], pk = stoneOf(terrain, kind), G = GRASS[terrain === 'ash' ? 2 : dread ? 1 : 0], frost = terrain === 'peaks';
    const sp = (SITE_ART[kind] || SITE_ART.crypt)({sz, tier, dread, calm, pk, G, v, terrain, frost});
    if (dim){ const g = sp.c.getContext('2d'), im = g.getImageData(0, 0, sp.w, sp.h), D = im.data;      // rumoured: seen only dimly, through the haze of hearsay
      for (let i = 0; i < D.length; i += 4){ const l = (D[i] + D[i + 1] + D[i + 2])/3; D[i] = l*.42 + 78; D[i + 1] = l*.42 + 84; D[i + 2] = l*.44 + 98; } g.putImageData(im, 0, 0); sp.lights = []; }      // (iq-m5-145: faded towards the map's fog, a cool grey, no longer near black; a veil of fog is laid over it, view/realmmap.js)
    return sp; });
}
/* the sights (iq-m5-309, sim/sights.js): places by the roads that are neither towns nor dungeons, each a small scene of
   its own, lit from the upper left with its cast and contact shadows (siteScene), never a dungeon's dread: the Ring of
   the Nine Maids (nine tall stones in a tight ring on a heathery rise, one leaning, the turf worn bare inside, a lone
   thorn), the Battle Field of Ashlow (rows of low grave mounds with their marker stones, a broken standard on a leaning
   pole, its rag in the wind), the Hermit of Kell Wood (a beehive cell of wattle and turf in a ring of trees, its spring,
   the bell on a post, a woodpile), the White Horse on the Down (a chalk down rising from the road, the horse cut white
   in its face). v: the sight's own seed. Cosmetic only */
const HEATH = ['#5a3a5a', '#8a5a8a', '#b07ab0'].map(rgbOf);
function horseAt(u, w){      // the White Horse's figure on the down's face: u across (-1 to 1), w up (0 to 1); long and thin, as the old ones are
  const ell = (cx, cy, rx, ry) => ((u - cx)/rx)**2 + ((w - cy)/ry)**2 <= 1;
  const bar = (x1, y1, x2, y2, t) => { const dx = x2 - x1, dy = y2 - y1, k = Math.max(0, Math.min(1, ((u - x1)*dx + (w - y1)*dy)/(dx*dx + dy*dy))); return Math.hypot(u - x1 - dx*k, w - y1 - dy*k) <= t; };
  return ell(-.02, .5, .42, .07) || bar(.3, .54, .52, .72, .045) || ell(.6, .74, .1, .04) || bar(.64, .78, .7, .84, .015)
    || bar(-.3, .47, -.42, .24, .028) || bar(-.18, .46, -.24, .24, .028) || bar(.2, .46, .27, .25, .028) || bar(.3, .47, .44, .27, .028) || bar(-.42, .52, -.66, .44, .022); }
const SIGHT_ART = {
  stones({v}){ const R = 15, E = R + 8;
    return siteScene(E, ({put, ground, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#4e6e34', .9); sprinkle(g, Q, R - 2, E - 1, 70, ['#5a3a5a', '#8a5a8a', '#3d6a2c'], v);      // heather on the rise
        ellipseQ(g, Q, 0, 0, R - 2, '#7a8a52', .85); ellipseQ(g, Q, 0, 0, R - 5, '#8a8a5a', .85); sprinkle(g, Q, 0, R - 5, 18, ['#9a9468', '#6a7a44'], v + 1);      // the turf worn bare inside the ring
        pathTo(g, Q, R*.7, R*.6, E - 2, E - 3, 2, '#6a5a3e'); });
      const rise = relief(`sgr${v}`, E - 3, (E - 3)*.85, 4, (x, y) => { const q = 1 - (x/(E - 3))**2 - (y/((E - 3)*.85))**2; return q <= 0 ? 0 : 4*Math.sqrt(q); },
        (x, y, z, lt) => { const P = hh(Math.round(x*1.3), Math.round(y*1.3) + v) < .3 ? HEATH : GRASS[0]; return toneOf(P, lt, x, y, .14); });
      put(rise, 0, 0, {d: -40, sh: false});
      for (let k = 0; k < 9; k++){ const a = k/9*Math.PI*2 + .35, x = Math.cos(a)*R, y = Math.sin(a)*R*.85, lean = k === 6;
        put(menhir(lean ? 6 : 7 + ((k*5 + v) % 3), v*11 + k*7, false), x, y, {z: 2}); }
      put(tree(0, 2, v + 3), -E + 4, -2, {d: -E});      // a lone thorn on the rise's edge
      meta.flag = [0, 0, 6]; meta.label = E*.6; }); },
  battlefield({v}){ const L = 22, E = L*.7 + 8;
    return siteScene(E, ({put, ground, over, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#5a7a3a', .85); for (let k = -2; k <= 2; k++) pathTo(g, Q, -L/2, k*4 - 1, L/2, k*4 + 1, 1, k % 2 ? '#6a7a3e' : '#62743a');      // old furrows across the field
        sprinkle(g, Q, 2, E - 1, 40, ['#c8b84a', '#e8e0c0', '#3d6a2c'], v); pathTo(g, Q, 0, L*.35, E - 2, E - 2, 2, '#6a5238'); });
      for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++){ const x = -L*.4 + i*L*.27 + (row % 2)*2, y = -L*.25 + row*6, k = row*4 + i;
        put(relief(`sgm${k % 3}`, 3.2, 2.4, 2.2, (a, b) => { const q = 1 - (a/3.2)**2 - (b/2.4)**2; return q <= 0 ? 0 : 2.2*Math.sqrt(q); }, (a, b, z, lt) => toneOf(GRASS[0], lt, a, b, .12)), x, y, {d: x + y});
        if ((k + v) % 3 === 0) put(grave(v + k), x + 2, y + 2, {d: x + y + 3}); }
      // the broken standard: a leaning pole with a crossbar and a tattered rag, its tip snapped
      const st = cv(14, 26), sg = st.getContext('2d'); sg.fillStyle = '#4a3420'; for (let k = 0; k < 20; k++) sg.fillRect(4 + Math.round(k*.15), 24 - k, 1, 1); sg.fillStyle = '#7a5a34'; for (let k = 6; k < 20; k++) sg.fillRect(3 + Math.round(k*.15), 24 - k, 1, 1);
      sg.fillStyle = '#5a4026'; sg.fillRect(4, 6, 7, 1); poly(sg, [[6, 7], [12, 7], [11, 12], [12, 15], [9, 13], [7, 16], [6, 12]], '#8a2a2a'); poly(sg, [[6, 7], [12, 7], [11, 9], [6, 9]], '#b03a32'); sg.fillStyle = '#3a1818'; sg.fillRect(8, 11, 1, 2);
      outline(st, OUT); put(S(st, 4, 24), L*.15, -L*.05, {d: L*.1});
      meta.flag = [L*.15, -L*.05, 20]; }); },
  hermit({v}){ const E = 20;
    return siteScene(E, ({put, ground, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#3e5e2a', .9); sprinkle(g, Q, 6, E - 1, 60, ['#2c4a22', '#55893a', '#7a6a3a'], v);      // the wood's floor, leaf litter
        ellipseQ(g, Q, 0, 0, 7, '#6a6040', .85); ellipseQ(g, Q, 5, 4, 2.2, '#4a8ab0', .7); ellipseQ(g, Q, 5, 4, 1.2, '#8ac0d8', .7);      // the clearing and its spring
        pathTo(g, Q, 3, 5, E - 2, E - 2, 2, '#6a5238'); });
      // the cell: a low beehive of wattle and daub under a turf cap, its dark doorway towards the spring
      const cell = relief(`sgh${v}`, 4.5, 4.5, 7, (x, y) => { const q = 1 - (x/4.5)**2 - (y/4.5)**2; return q <= 0 ? 0 : 7*Math.pow(q, .7); },
        (x, y, z, lt) => { if (z > 4.6) return toneOf(GRASS[0], lt, x, y, .1); const P = [[90, 70, 46], [124, 98, 62], [156, 128, 84], [184, 158, 110]]; return toneOf(P, lt, x, y, .22); });
      put(cell, -2, -2, {d: -2});
      const door = cv(5, 7), dg = door.getContext('2d'); dg.fillStyle = '#1a120c'; dg.fillRect(1, 1, 3, 6); dg.fillStyle = '#3a2a1a'; dg.fillRect(1, 1, 3, 1); put(S(door, 2, 6), 1.5, 1.5, {d: 2, sh: false});
      // the bell on its post, the woodpile, and the wood close round
      const bp = cv(7, 14), bg = bp.getContext('2d'); bg.fillStyle = '#4a3420'; bg.fillRect(3, 3, 1, 11); bg.fillStyle = '#6a4a2a'; bg.fillRect(1, 3, 5, 1); bg.fillStyle = '#b08a3a'; bg.fillRect(2, 4, 3, 3); bg.fillStyle = '#e0b860'; bg.fillRect(2, 4, 1, 2); outline(bp, OUT); put(S(bp, 3, 13), 6, -1, {d: 5});
      const wp = cv(8, 6), wg = wp.getContext('2d'); for (let k = 0; k < 3; k++){ wg.fillStyle = '#6a4a2a'; wg.fillRect(1, 1 + k*2, 6, 2); wg.fillStyle = '#c8a46e'; wg.fillRect(1, 1 + k*2, 1, 2); } outline(wp, OUT); put(S(wp, 4, 5), -6, 3, {d: -3});
      for (const [x, y, sz, pl] of [[-12, -6, 2, 0], [-6, -13, 2, 1], [5, -12, 1, 0], [-14, 4, 1, 1], [11, -4, 1, 0], [-10, 11, 0, 1]]) put(tree(sz, pl, v + x*3 + y), x, y, {d: x + y});
      light(-2, -2, 2, 6, '255,190,110', 'glow');      // his fire's glow in the doorway
      meta.flag = [-2, -2, 9]; }); },
  chalk({v}){ const Rx = 22, Ry = 14, H = 17, E = Rx + 6;
    return siteScene(E, ({put, ground, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#5a8034', .8); sprinkle(g, Q, Rx - 2, E - 1, 40, ['#3d6a2c', '#79ad4e', '#e8e0c8'], v); pathTo(g, Q, Rx*.5, Ry*.4, E - 2, E - 3, 1.6, '#c8c0a8'); });
      // the down: a long smooth rise, its face to the road cut with the horse in white chalk (on its near slope)
      const down = relief(`sgw${v}`, Rx, Ry, H, (x, y) => { const q = 1 - (x/Rx)**2 - (y/Ry)**2; return q <= 0 ? 0 : H*Math.pow(q, .55)*(1 - .25*Math.max(0, -(x + y)/(Rx + Ry))); },
        (x, y, z, lt, n) => { const u = (x - y)/(Rx*1.25), w = z/H; if (n[0] + n[1] > .12 && horseAt(u, w)) return [[214, 212, 200], [232, 230, 220], [242, 240, 232], [250, 250, 244]][lt > .9 ? 3 : lt > .66 ? 2 : lt > .36 ? 1 : 0];
          return toneOf(hh(Math.round(x*.8), Math.round(y*.8) + v) < .12 ? GRASS[1] : GRASS[0], lt*.92, x, y, .22); });
      put(down, 0, 0, {d: 0});
      for (const [x, y] of [[-Rx*.75, -2], [-Rx*.3, -Ry*.85], [Rx*.85, -Ry*.15]]) put(bush(2, v + Math.round(x)), x, y, {d: x + y});      // gorse on the down's flanks
      meta.flag = [0, 0, H + 2]; meta.label = E*.55; }); },
  /* SF2 to SF4 (iq-m5-309): Gullhaven Lighthouse (a white tower on a cliff-top rise, its red band, the gallery and the
     lantern lit, the keeper's whitewashed cottage under a slate roof), the Wreck on Black Sands (a ship's black ribs half
     sunk in a strand of dark sand, a broken mast, tide pools), the Old Beacon Hill (a round green hill, a ring of small
     stones on its crown round a stone beacon platform heaped with charred timber), the Drowned Church Tower (a square
     church tower standing alone in a black pool, its pyramid cap and louvred belfry, the churchyard wall's top just
     out of the water, reeds), the Slag Giant (a great man of slag blocks on his spoil heap, blue glass eyes, coal at
     his feet) */
  lighthouse({v}){ const E = 20, R0 = 3.4, R1 = 2.6, TH = 26;
    return siteScene(E, ({put, ground, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#4e6e34', .85); sprinkle(g, Q, 6, E - 1, 50, ['#6a8a44', '#e8e2c8', '#3d6a2c'], v); pathTo(g, Q, 2, 4, E - 2, E - 3, 1.6, '#7a6a4a'); });
      const rise = relief(`sglh${v}`, E - 4, (E - 4)*.8, 4, (x, y) => { const q = 1 - (x/(E - 4))**2 - (y/((E - 4)*.8))**2; return q <= 0 ? 0 : 4*Math.sqrt(q); }, (x, y, z, lt) => toneOf(GRASS[0], lt, x, y, .14));
      put(rise, 0, 0, {d: -40, sh: false});
      const WH = [[150, 150, 158], [196, 196, 202], [228, 228, 230], [248, 246, 240]].map(c => c), RED = [[96, 30, 30], [140, 44, 40], [176, 60, 52], [204, 86, 74]];
      const tower = relief(`sglt${v}`, R0 + .5, R0 + .5, TH, (x, y) => { const d = Math.hypot(x, y); if (d > R0) return 0; return d <= R1 ? TH : TH*(R0 - d)/(R0 - R1); },
        (x, y, z, lt) => { const band = z > TH*.42 && z < TH*.58; const P = band ? RED : WH; const c = P[lt > .8 ? 3 : lt > .5 ? 2 : lt > .2 ? 1 : 0]; return Math.floor(z) % 5 === 0 && !band ? [c[0] - 14, c[1] - 14, c[2] - 12] : c; });
      put(tower, -3, -3, {z: 3, d: -3});
      // the gallery and the lantern: an iron rail, the lit glass room and its cap
      const ln = cv(11, 12), lg = ln.getContext('2d'); lg.fillStyle = '#2a2a30'; lg.fillRect(0, 9, 11, 2); lg.fillStyle = '#5a5a64'; lg.fillRect(0, 9, 11, 1); lg.fillStyle = '#1a1a20'; for (let k = 0; k < 11; k += 2) lg.fillRect(k, 7, 1, 2);
      lg.fillStyle = '#e8c860'; lg.fillRect(2, 3, 7, 5); lg.fillStyle = '#fff0b0'; lg.fillRect(3, 4, 3, 3); lg.fillStyle = '#2a2a30'; lg.fillRect(5, 3, 1, 5); lg.fillRect(2, 3, 1, 5); lg.fillRect(8, 3, 1, 5);
      poly(lg, [[1, 3], [5.5, 0], [10, 3]], '#3a3a44'); lg.fillStyle = '#6a6a76'; lg.fillRect(2, 2, 3, 1); outline(ln, OUT); put(S(ln, 5, 11), -3, -3, {z: TH + 3, d: -2, sh: false});
      light(-3, -3, TH + 9, 18, '255,224,140', 'glow');
      // the keeper's cottage: a whitewashed box under a grey slate ridge roof, its door to the path
      const hs = relief(`sglc${v}`, 4, 3, 7, (x, y) => Math.abs(x) <= 4 && Math.abs(y) <= 2.6 ? 4 + Math.max(0, 2.6 - Math.abs(y))*1.15 : 0,
        (x, y, z, lt) => z <= 4.1 ? WH[lt > .7 ? 3 : lt > .4 ? 2 : 1] : toneOf([[52, 56, 66], [74, 80, 92], [98, 104, 118], [124, 130, 144]], lt, x, y, .1));
      put(hs, 6, 3, {z: 2, d: 9});
      for (const [x, y] of [[-E + 6, 2], [E - 7, -5]]) put(bush(2, v + x), x, y, {d: x + y});      // gorse on the cliff top
      meta.flag = [-3, -3, TH + 12]; meta.label = E*.6; }); },
  wreck({v}){ const L = 13, E = L + 8;
    return siteScene(E, ({put, ground, over, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#3a3632', .9); ellipseQ(g, Q, 2, 2, E - 4, '#2a2724', .85); sprinkle(g, Q, 4, E - 2, 60, ['#4a4640', '#1e1c1a', '#6a645a', '#8aa0aa'], v);      // the black sand, wet and dry
        for (const [x, y, r] of [[-L*.7, L*.5, 2.4], [L*.6, L*.7, 1.8], [-2, L*.85, 1.4]]){ ellipseQ(g, Q, x, y, r, '#4a6a7a', .7); ellipseQ(g, Q, x - .4, y - .3, r*.5, '#8ab0c0', .7); }      // tide pools
        pathTo(g, Q, -L*.2, -L*.4, -E + 2, -E + 3, 1.4, '#5a544a'); });
      // the hull, half sunk along the map's x: its ribs standing up out of the sand in a row, the keel's ridge, planking at the stern
      const TB = [[42, 36, 32], [80, 68, 58], [120, 104, 88], [160, 144, 124]];      // old timber, weathered silver-grey on its lit faces
      const hull = relief(`sgwk${v}`, L + .5, 5, 12, (x, y) => { const q = 1 - (x/L)**2; if (q <= 0) return 0; const half = 4.6*Math.sqrt(q), ay = Math.abs(y); if (ay > half) return 0;
          const rib = Math.abs(((x + L) % 2.4) - 1.2) < .45, side = ay > half - 1.1, stern = x > L*.55; if (ay < .6) return 2 + 1.2*q; if (side && (rib || stern)) return (stern ? 6 : 9.5)*Math.sqrt(q) + (rib ? 1.5 : 0); return 0; },
        (x, y, z, lt) => toneOf(TB, lt, x, y, .16));
      put(hull, 0, 0, {d: 0});
      // the broken mast, leaning off the wreck, a rag of rope
      const ms = cv(10, 22), mg = ms.getContext('2d'); for (let k = 0; k < 18; k++){ mg.fillStyle = '#2a2420'; mg.fillRect(2 + Math.round(k*.35), 20 - k, 2, 1); mg.fillStyle = '#5a4a3a'; mg.fillRect(2 + Math.round(k*.35), 20 - k, 1, 1); }
      mg.fillStyle = '#6a5a44'; mg.fillRect(4, 7, 5, 1); mg.fillStyle = '#8a7a5a'; mg.fillRect(7, 8, 1, 4); outline(ms, OUT); put(S(ms, 3, 20), -2, -1, {z: 2, d: 1});
      over((g, Q) => { for (let k = 0; k < 6; k++){ const [a, b] = Q(-L + k*4.5, 5.5 + (k % 2)); g.fillStyle = 'rgba(220,228,232,.45)'; g.fillRect(Math.round(a), Math.round(b), 4, 1); } });      // the foam's edge along her landward side
      meta.flag = [-2, -1, 20]; }); },
  beacon({v}){ const R = 18, E = R + 6, H = 9;
    return siteScene(E, ({put, ground, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#4a6e30', .85); sprinkle(g, Q, R - 3, E - 1, 50, ['#3d6a2c', '#79ad4e', '#c8b84a'], v); pathTo(g, Q, R*.5, R*.4, E - 2, E - 2, 1.6, '#7a6a48'); });
      const hill = relief(`sgbh${v}`, R, R*.85, H, (x, y) => { const q = 1 - (x/R)**2 - (y/(R*.85))**2; return q <= 0 ? 0 : H*Math.pow(q, .6); }, (x, y, z, lt) => toneOf(GRASS[0], lt*.95, x, y, .2));
      put(hill, 0, 0, {d: -40, sh: false});
      // the ring of small stones on the crown
      for (let k = 0; k < 11; k++){ const a = k/11*Math.PI*2, x = Math.cos(a)*6, y = Math.sin(a)*5; put(menhir(3 + (k*7 + v) % 2, v*13 + k, k === 4), x, y, {z: H - 1}); }
      // the beacon platform: a low drystone drum, its heap of charred timber, a stain of old soot
      const PL = [[58, 54, 58], [86, 82, 86], [114, 110, 112], [140, 136, 136]];
      const drum = relief(`sgbp${v}`, 3.2, 3.2, 5, (x, y) => { const d = Math.hypot(x, y); if (d > 3) return 0; return d > 2 ? 3 : 3 + (2 - d)*1.1; },
        (x, y, z, lt) => z > 3.1 ? toneOf([[26, 20, 18], [48, 34, 26], [74, 50, 34], [120, 70, 40]], lt, x, y, .4) : PL[lt > .7 ? 3 : lt > .45 ? 2 : lt > .2 ? 1 : 0]);
      put(drum, 0, 0, {z: H - .5, d: 1});
      light(0, 0, H + 4, 6, '220,110,50', 'glow');      // an ember deep in the heap
      meta.flag = [0, 0, H + 8]; meta.label = E*.55; }); },
  tower({v}){ const E = 20, TW = 6, TH = 26;
    return siteScene(E, ({put, ground, over, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#3e5a34', .85); sprinkle(g, Q, 9, E - 1, 60, ['#5a7a3a', '#2e4a26', '#a8a060'], v);      // the fen round about
        ellipseQ(g, Q, 0, 0, 10.5, '#5a6a4a', .8); ellipseQ(g, Q, 0, 0, 9.5, '#10181c', .8); ellipseQ(g, Q, -2, -1.5, 5, '#1a262c', .8);      // the black pool, its lip
        for (let k = 0; k < 9; k++){ const a = k/9*Math.PI*2 + .4, [x, y] = Q(Math.cos(a)*7.5, Math.sin(a)*7.5*.8); g.fillStyle = '#6a7068'; g.fillRect(Math.round(x), Math.round(y), 2, 1); g.fillStyle = '#8a9088'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }      // the churchyard wall's top just out of the water
        pathTo(g, Q, 9, 4, E - 2, E - 3, 1.2, '#6a5a3a'); });
      // the tower: coursed fen stone, damp-dark at its foot where it stands in the water, a louvred belfry near the top
      const ST = [[54, 58, 52], [80, 84, 74], [110, 112, 100], [140, 140, 126]];
      const tw = relief(`sgdt${v}`, TW/2 + .5, TW/2 + .5, TH, (x, y) => Math.abs(x) <= TW/2 && Math.abs(y) <= TW/2 ? TH : 0,
        (x, y, z, lt) => { if (z > TH - 7 && z < TH - 3 && (Math.abs(x) < .8 || Math.abs(y) < .8)) return [24, 22, 26]; const c = toneOf(ST, lt, x, y + z, .12); const damp = z < 4; return damp ? [c[0]*.55, c[1]*.65, c[2]*.6] : Math.floor(z) % 4 === 0 ? [c[0] - 10, c[1] - 10, c[2] - 10] : c; });
      put(tw, 0, 0, {d: 0});
      // its pyramid cap of lead, gone green, with a crooked weathercock
      const cp = cv(12, 11), cg = cp.getContext('2d'); poly(cg, [[0, 10], [6, 1], [12, 10], [6, 12]], '#4a6a5a'); poly(cg, [[0, 10], [6, 1], [6, 12]], '#6a9a82'); cg.fillStyle = '#2a2a2a'; cg.fillRect(6, 0, 1, 2); cg.fillRect(5, 0, 3, 1);
      outline(cp, OUT); put(S(cp, 6, 11), 0, 0, {z: TH, d: 1, sh: false});
      for (const [x, y] of [[-9, 4], [8, -6], [-6, -9], [10, 5]]) put(menhir(2, v + x, (x + v) % 3 === 0), x, y, {d: x + y});      // old gravestones of the drowned churchyard, standing and fallen, out in the fen
      over((g, Q) => { for (let k = 0; k < 4; k++){ const [a, b] = Q(-4 + k*2.6, 4 - k*.6); g.fillStyle = 'rgba(180,200,210,.35)'; g.fillRect(Math.round(a), Math.round(b), 3, 1); } });      // ripples round its foot
      meta.flag = [0, 0, TH + 12]; meta.label = E*.6; }); },
  // the explorable sights (SF5, iq-m5-353): small places the Company walks through, each its own shape
  manor({v}){ const E = 22, MW = 9, MD = 6, MH = 11;
    return siteScene(E, ({put, ground, over, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#4a6a32', .88); sprinkle(g, Q, 6, E - 1, 70, ['#3a5a2a', '#6a8a3e', '#8a7a4a'], v);      // the old park run to rough grass
        ellipseQ(g, Q, 0, 0, MW + 2, '#6a6450', .8); sprinkle(g, Q, 2, MW + 2, 30, ['#7a7060', '#5a5444'], v + 2);      // the rubble round the house
        pathTo(g, Q, 0, MD + 1, E - 2, E - 3, 2, '#6a5a3e'); pathTo(g, Q, -6, MD + 2, -6, E - 4, 1, '#5a6a3a'); });      // the drive, and a lost garden walk
      // the shell: coursed grey stone, its walls broken off to a ragged line, the near corner fallen, dark window holes
      const ST = [[62, 60, 58], [92, 90, 84], [124, 120, 110], [156, 150, 138]];
      const top = (x, y) => MH*(.55 + .45*hh(Math.round(x*1.7) + 3, Math.round(y*1.7) + v)) - (x > MW*.4 && y > MD*.3 ? 6 : 0);
      const shell = relief(`sgmn${v}`, MW + .5, MD + .5, MH, (x, y) => { const edge = Math.abs(x) > MW - 1.2 || Math.abs(y) > MD - 1.2, mid = Math.abs(x) < .6; return Math.abs(x) <= MW && Math.abs(y) <= MD && (edge || mid) ? Math.max(1, top(x, y)) : Math.abs(x) <= MW && Math.abs(y) <= MD ? .4 : 0; },
        (x, y, z, lt) => { if (z < .6) return toneOf([[70, 66, 54], [90, 84, 68], [110, 102, 82], [126, 118, 96]], lt, x, y, .2); if (z > 3 && z < 6.5 && Math.abs(Math.round(x) % 3) === 1 && Math.abs(x) < MW - 1) return [26, 24, 26];
          const c = toneOf(ST, lt, x, y + z, .12); return hh(Math.round(x*2), Math.round(z*2) + v) < .12 ? [c[0]*.6, c[1]*.85, c[2]*.55] : Math.floor(z) % 3 === 0 ? [c[0] - 8, c[1] - 8, c[2] - 8] : c; });      // ivy over the stone
      put(shell, 0, 0, {d: 0});
      // a tall chimney stack still standing at the west end, and rafters fallen across the hall
      const ch = relief(`sgmc${v}`, 1.3, 1.3, MH + 5, (x, y) => Math.abs(x) <= 1.2 && Math.abs(y) <= 1.2 ? MH + 5 : 0, (x, y, z, lt) => toneOf(ST, lt, x, y + z, .1));
      put(ch, -MW + 1, -MD + 2, {d: -2});
      over((g, Q) => { for (let k = 0; k < 3; k++){ const [a, b] = Q(-4 + k*3, -1 + k), [c, d] = Q(-1 + k*3, 2 + k); g.strokeStyle = k % 2 ? '#3a2a1a' : '#4a3420'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, b - 4); g.lineTo(c, d - 1); g.stroke(); } });
      put(tree(0, 1, v + 5), E - 6, -6, {d: E}); put(tree(0, 2, v + 9), -E + 5, 3, {d: -E});
      meta.flag = [0, 0, MH + 8]; meta.label = E*.6; }); },
  seacave({v}){ const E = 22, R = 14, H = 12;
    return siteScene(E, ({put, ground, over, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#3a6a8a', .85); ellipseQ(g, Q, -3, 4, E - 5, '#c8b890', .85); sprinkle(g, Q, 4, E - 6, 50, ['#9a8a6a', '#e0d4b0', '#6a6a6a'], v);      // the sea, the shingle cove
        for (let k = 0; k < 7; k++){ const a = k*.8 + .3, [x, y] = Q(Math.cos(a)*(E - 4), Math.sin(a)*(E - 4)*.8 + 3); g.fillStyle = 'rgba(240,248,255,.7)'; g.fillRect(Math.round(x), Math.round(y), 3, 1); }      // surf at the cove's edge
        pathTo(g, Q, -4, 6, -E + 3, E - 3, 1.4, '#a89a78'); });
      // the headland: dark sea rock in plates, the cave's black mouth at its foot facing the cove, weed below the tide line
      const RK = [[44, 46, 52], [70, 72, 78], [98, 98, 102], [128, 126, 124]];
      const head = relief(`sgsc${v}`, R, R*.8, H, (x, y) => { const q = 1 - (x/R)**2 - ((y + 3)/(R*.8))**2; return q <= 0 ? 0 : H*Math.pow(q, .55)*(.8 + .2*hh(Math.round(x), Math.round(y) + v)); },
        (x, y, z, lt) => { const mouth = Math.abs(x + 1) < 3 && y > 2 && z < 6; if (mouth) return [14, 16, 20]; if (z < 1.6) return [40, 70, 46]; const c = toneOf(RK, lt, x, y + z, .2); return hh(Math.round(x*2), Math.round(y*2) + v) < .08 ? [c[0] + 30, c[1] + 30, c[2] + 26] : c; });
      put(head, 2, -4, {d: -10});
      over((g, Q) => { const [a, b] = Q(1, 4); g.fillStyle = 'rgba(10,12,16,.55)'; g.fillRect(Math.round(a) - 2, Math.round(b) - 5, 5, 4); g.fillStyle = 'rgba(200,220,230,.3)'; g.fillRect(Math.round(a) - 2, Math.round(b), 5, 1); });      // deeper dark in the mouth, a wet glint
      for (const [x, y] of [[-10, 6], [9, 7], [-6, 10]]) put(menhir(2, v + x, true), x, y, {d: x + y});      // tumbled boulders on the shingle
      meta.flag = [2, -4, H + 6]; meta.label = E*.6; }); },
  chapel({v}){ const E = 20, CW = 4, CL = 7, CH = 7;
    return siteScene(E, ({put, ground, over, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#4e6e36', .88); sprinkle(g, Q, 6, E - 1, 60, ['#3a5a2a', '#7a8a48', '#c8c0a0'], v);      // the old yard, nettles and campion
        ellipseQ(g, Q, 0, 0, CL + 2, '#6a6450', .75); pathTo(g, Q, 0, CL, E - 3, E - 2, 1.6, '#6a5a3e'); });
      // the nave fallen in: two long walls broken off low, the east gable standing with its empty lancet, the west end a heap
      const ST = [[78, 72, 64], [108, 100, 88], [138, 128, 112], [168, 158, 138]];
      const nave = relief(`sgch${v}`, CW + .5, CL + .5, CH + 4, (x, y) => { const side = Math.abs(x) > CW - 1 && Math.abs(y) <= CL, gable = y < -CL + 1.2 && Math.abs(x) <= CW;
          if (gable) return Math.abs(x) < .7 ? 0 : (CH + 4) - Math.abs(x)*1.1; if (side) return Math.max(1, CH*(.35 + .5*hh(Math.round(y*1.5) + 5, Math.round(x) + v))); return Math.abs(x) <= CW && Math.abs(y) <= CL ? (y > CL - 3 ? 1.6*hh(Math.round(x*2), Math.round(y*2) + v) + .4 : .3) : 0; },
        (x, y, z, lt) => { if (z < .5) return toneOf([[74, 70, 58], [94, 88, 72], [112, 104, 86], [130, 122, 100]], lt, x, y, .2); const c = toneOf(ST, lt, x, y + z, .12); return hh(Math.round(x*3), Math.round(z*3) + v) < .1 ? [c[0]*.7, c[1]*.9, c[2]*.6] : c; });
      put(nave, 0, 0, {d: 0});
      // the bell-cote leaning on the gable, its bell long gone, and the graves of the yard
      const bc = cv(6, 9), bg = bc.getContext('2d'); poly(bg, [[0, 8], [1, 2], [3, 0], [5, 2], [6, 8]], '#8a8070'); bg.fillStyle = '#1a1614'; bg.fillRect(2, 3, 2, 3); bg.fillStyle = '#a89c88'; bg.fillRect(1, 2, 1, 6); outline(bc, OUT);
      put(S(bc, 3, 8), 1, -CL + .5, {z: CH + 3, d: -CL + 1, sh: false});
      for (const [x, y] of [[-9, -2], [-9, 3], [9, 1], [8, 6], [-7, 8]]) put(grave(v + x*3 + y), x, y, {d: x + y});
      put(tree(0, 2, v + 2), E - 5, -7, {d: E});      // a yew in the corner of the yard
      meta.flag = [0, -CL, CH + 9]; meta.label = E*.6; }); },
  slaggiant({v}){ const R = 15, E = R + 6, H = 7, GH = 20;
    return siteScene(E, ({put, ground, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#4a4642', .85); sprinkle(g, Q, R - 2, E - 1, 60, ['#2e2a28', '#5e5750', '#3a4a5a'], v); pathTo(g, Q, R*.4, R*.5, E - 2, E - 2, 1.6, '#5a5048'); });
      const heap = relief(`sgsh${v}`, R, R*.8, H, (x, y) => { const q = 1 - (x/R)**2 - (y/(R*.8))**2; return q <= 0 ? 0 : H*Math.pow(q, .7); },
        (x, y, z, lt) => { if (hh(Math.round(x*2), Math.round(y*2) + v) < .05) return [90, 130, 160]; return toneOf(ASHR, lt, x, y, .25); });
      put(heap, 0, 0, {d: -40, sh: false});
      // the giant: legs apart, arms down, a heavy head, built of slag blocks in the dark ramp with glassy blue in the joints
      const gc = cv(16, GH + 4), gg = gc.getContext('2d'), SL = ['#1e1c1c', '#34302e', '#4c4642', '#665e58'], R2 = (x, y, w, h, c) => { gg.fillStyle = c; gg.fillRect(x, y, w, h); };
      R2(3, 12, 3, 9, SL[1]); R2(3, 12, 1, 9, SL[2]); R2(10, 12, 3, 9, SL[0]); R2(10, 12, 1, 9, SL[1]);              // the legs, lit left
      R2(3, 5, 10, 8, SL[1]); R2(3, 5, 4, 8, SL[2]); R2(3, 5, 10, 1, SL[3]);                                         // the trunk
      R2(1, 6, 2, 8, SL[2]); R2(13, 6, 2, 8, SL[0]); R2(1, 13, 2, 2, SL[1]); R2(13, 13, 2, 2, '#3a3030');                 // the arms, an iron hand
      R2(5, 0, 6, 5, SL[2]); R2(5, 0, 3, 5, SL[3]); R2(6, 2, 1, 1, '#9ad0f0'); R2(9, 2, 1, 1, '#6aa0c8');               // the head, its blue glass eyes
      for (const [x, y] of [[4, 8], [9, 10], [11, 7], [4, 15], [11, 17]]) R2(x, y, 1, 1, '#5a8aaa');                  // blue slag glinting in the joints
      R2(2, 21, 12, 1, SL[0]); outline(gc, OUT); put(S(gc, 8, GH + 2), 0, 0, {z: H - 1, d: 2});
      const cl = cv(8, 4), cg2 = cl.getContext('2d'); for (const [x, y] of [[0, 2], [2, 1], [4, 2], [6, 1], [3, 0]]){ cg2.fillStyle = '#16141a'; cg2.fillRect(x, y, 2, 2); cg2.fillStyle = '#3a3640'; cg2.fillRect(x, y, 1, 1); } outline(cl, OUT); put(S(cl, 4, 3), 3, 3, {z: H - 1.5, d: 5});      // the carters' coal at his feet
      light(0, 0, H + GH - 4, 5, '140,200,240', 'glow');
      meta.flag = [0, 0, H + GH + 2]; meta.label = E*.6; }); }
};
Object.assign(SIGHT_ART, downSightArt({cv, S, hh, relief, toneOf, rgbOf, outline, OUT, poly, boxQ, bush, tree, sprinkle, pathTo, ellipseQ, siteScene, GRASS, mix: (...a) => mix(...a)}));      // the White Downs'
for (const f of [soundSightArt, meresSightArt]) Object.assign(SIGHT_ART, f({cv, S, hh, relief, toneOf, rgbOf, outline, OUT, poly, sprinkle, pathTo, ellipseQ, siteScene, GRASS, mix: (...a) => mix(...a)}));      // the Grey Sound's, the Hundred Meres'
/* a sight's picture on the realm map (sim/sights.js SIGHTS[].kind) */
export function sightSprite(kind, v){ return memo(`SG${kind}|${v}`, () => (SIGHT_ART[kind] || SIGHT_ART.stones)({v})); }
export const SIGHT_KINDS = Object.keys(SIGHT_ART);
const SITE_ART = {
  // ---------------------------------------------------------------- the Ashen Cult's web (iq-m5-346, sim/ashcult.js): its cells and a Herald's hold,
  // each on a ground of its own ash; tier is the cell's growth (more fires, more tents, wider grey)
  ashcamp({sz, tier, v}){ const E = Math.round(15*sz) + 4 + tier*2, CL = ['#8e8880', '#6e6a64'];
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#5a5650', .85); ellipseQ(g, Q, 0, 0, E*.7, '#47433f', .8); sprinkle(g, Q, 1, E - 2, 70 + tier*20, ['#3a3632', '#77716a', '#2a2624', '#8a5a3a'], v);
        for (let k = 0; k < 4 + tier; k++){ const [a, b] = Q((hh(k, v) - .5)*E*1.2, (hh(v, k) - .5)*E); g.fillStyle = '#2a2420'; g.fillRect(Math.round(a), Math.round(b), 3, 1); } });      // the burnt rings of old fires
      put(camptent(v, CL), -9, -6, {d: -12}); put(camptent(v + 1, CL), 4, -9, {d: -6}); if (tier >= 1) put(camptent(v + 2, ['#7a746c', '#5a5650']), -11, 4, {d: -4});
      put(campfire(0), 0, 2, {sh: false, d: 3}); light(0, 2, 2, 11 + tier*2, '255,130,60', 'torch');
      put(torchPost(), 7, 3, {d: 9}); light(7, 3, 9, 8, '255,150,70', 'torch');
      over((g, Q) => mist(g, Q, E, v, .12 + tier*.04)); meta.flag = [5, -6, 16]; }); },
  ashshrine({sz, tier, v}){ const E = Math.round(14*sz) + 4 + tier*2, R0 = Math.round(8*sz) + 2;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#4e4a46', .85); sprinkle(g, Q, 1, E - 2, 60 + tier*20, ['#36322e', '#6a645e', '#2a2624', '#9a4a2a'], v); ellipseQ(g, Q, 0, 0, R0*.6, '#2e2a28', .7); });
      for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2 + .3; put(menhir(6 + (k % 3)*2, v + k, k === 4 && tier < 1), Math.round(Math.cos(a)*R0), Math.round(Math.sin(a)*R0*.8), {d: Math.sin(a)*R0}); }
      put(sbox(4, 3, 4, 'dark', v, 6), -2, -1, {d: 0}); light(0, 0, 6, 10 + tier*2, '255,90,40', 'glow');      // the altar, its smoke and its ember light
      put(brazier(), -5, 4, {d: 5}); light(-5, 4, 7, 7, '255,140,60', 'torch'); if (tier >= 2){ put(brazier(), 5, 4, {d: 6}); light(5, 4, 7, 7, '255,140,60', 'torch'); }
      over((g, Q) => mist(g, Q, E, v, .16 + tier*.04)); meta.flag = [0, -3, 12]; }); },
  ashburnt({sz, tier, v}){ const E = Math.round(17*sz) + 4 + tier*2, hs = (n, lo, hi, s) => Array.from({length: n}, (_, i) => Math.round(lo + (hi - lo)*hh(i + s, v)));
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#504a44', .85); sprinkle(g, Q, 1, E - 2, 80 + tier*20, ['#2e2a26', '#6a625a', '#1e1a18', '#b05a2a'], v); pathTo(g, Q, 0, 0, E + 8, 3, 2.2, '#3e3830'); });
      put(ruinWall(9, hs(9, 3, 8, 1), 'dark', 0, [[3, 5, 2, 5]], v), -11, -9, {d: -16}); put(ruinWall(7, hs(7, 2, 7, 5), 'dark', 1, [], v + 1), -11, -9, {d: -15});      // a farmhouse's charred shell
      put(ruinWall(7, hs(7, 2, 6, 11), 'dark', 0, [], v + 2), 3, -4, {d: -1}); put(ruinWall(6, hs(6, 1, 5, 17), 'dark', 1, [[2, 4, 1, 4]], v + 3), 3, -4, {d: 0});
      put(camptent(v, ['#6e6862', '#4e4a46']), -6, 5, {d: 3}); put(campfire(0), 2, 7, {sh: false, d: 8}); light(2, 7, 2, 10, '255,120,50', 'torch');
      for (let k = 0; k < 2 + tier; k++) light(-8 + k*5, -5 + (k % 2)*6, 1, 4, '255,90,30', 'glow');      // embers still alight in the shells
      over((g, Q) => mist(g, Q, E, v, .14 + tier*.04)); meta.flag = [-9, -7, 12]; }); },
  ashhold({sz, tier, v}){ const L = Math.round(20*sz) + 4, E = Math.round(L*.9) + 7, hs = (n, lo, hi, s) => Array.from({length: n}, (_, i) => Math.round(lo + (hi - lo)*hh(i + s, v)));
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#46403c', .85); sprinkle(g, Q, 2, E - 2, 110, ['#2a2622', '#6a625a', '#1a1614', '#b04a22'], v);
        poly(g, [Q(-L/2, -L/2), Q(L/2, -L/2), Q(L/2, L/2), Q(-L/2, L/2)], '#36302c'); pathTo(g, Q, L/2 - 2, 0, E + 8, 4, 2.4, '#3a342e'); bones(g, Q, 2, 3, 5, v); });
      put(ruinWall(L, hs(L, 9, 14, 1), 'dark', 0, [[L*.3, L*.38, 6, 10]], v), -L/2, -L/2, {d: -L});
      put(ruinWall(L, hs(L, 8, 13, 9), 'dark', 1, [[L*.55, L*.63, 6, 10]], v + 1), -L/2, -L/2, {d: -L + 1});
      put(sbox(7, 7, 30, 'dark', v, 18), -L/2 + 1, -L/2 + 1, {d: -L + 2}); light(-L/2 + 4, -L/2 + 4, 28, 12, '255,80,40', 'glow');      // the burned keep, a fire high in its broken top
      put(ruinWall(L, hs(L, 2, 6, 17).map((h, i) => i > L*.4 && i < L*.6 ? 0 : h), 'dark', 1, [], v + 2), L/2 - 2, -L/2, {d: L*.4});
      put(brazier(), L/2 + 1, -3, {d: L}); light(L/2 + 1, -3, 7, 8, '255,140,60', 'torch'); put(brazier(), L/2 + 1, 3, {d: L + 1}); light(L/2 + 1, 3, 7, 8, '255,140,60', 'torch');
      over((g, Q) => mist(g, Q, E, v, .2)); meta.flag = [-L/2 + 4, -L/2 + 4, 36]; }); },
  // ---------------------------------------------------------------- the newer dungeons' settings (iq-m5-067, sim/settings.js)
  // a ruined border fort: a square of curtain walls broken low at the front, a round tower at its back corner, the gate gap
  fort({sz, tier, dread, calm, v, terrain}){ const L = Math.round(20*sz) + tier*2, E = Math.round(L*.9) + 6, pk = terrain === 'hills' ? 'stone' : 'sand', hs = (n, lo, hi, s) => Array.from({length: n}, (_, i) => Math.round(lo + (hi - lo)*hh(i + s, v)));
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, mix('#4a6a30', '#3a3a28', dread*.25), .85); sprinkle(g, Q, 2, E - 2, 60, ['#2c4a22', '#55893a', '#6a6050'], v);
        poly(g, [Q(-L/2, -L/2), Q(L/2, -L/2), Q(L/2, L/2), Q(-L/2, L/2)], mix('#7a7058', '#4a4638', dread*.3)); sprinkle(g, Q, 1, L*.6, 40, ['#5a5444', '#8a8068', '#3e6a2c'], v + 3);
        pathTo(g, Q, L/2 - 2, 0, E + 8, 4, 2.4, '#6a5238'); if (dread) bones(g, Q, 0, 2, 3 + dread*2, v); });
      const top = 10 + tier*2;
      put(ruinWall(L, hs(L, top - 3, top + 2, 1), pk, 0, [[L*.3, L*.38, 5, 9]], v), -L/2, -L/2, {d: -L});
      put(ruinWall(L, hs(L, top - 4, top + 1, 9), pk, 1, [[L*.55, L*.63, 5, 9]], v + 1), -L/2, -L/2, {d: -L + 1});
      put(ruinWall(L, hs(L, 1, 6, 17).map((h, i) => i > L*.4 && i < L*.6 ? 0 : h), pk, 1, [], v + 2), L/2 - 2, -L/2, {d: L*.4});      // the front walls, fallen low; the gate gap in the near one
      put(ruinWall(L, hs(L, 1, 5, 23), pk, 0, [], v + 3), -L/2, L/2 - 2, {d: L*.4 + 1});
      const tw = roundTower(Math.round(4*sz) + 1, 22 + tier*7, pk, v); put(tw, -L/2 + 1, -L/2 + 1, {d: -L + 2});
      put(torchPost(), L/2 + 2, -3, {d: L}); light(L/2 + 2, -3, 9, 8, '255,190,100', 'torch');
      if (dread){ light(-L/2 + 1, -L/2 + 1, 18 + tier*6, 10, '120,200,160', 'glow'); over((g, Q) => mist(g, Q, E, v, .14*dread)); }
      meta.flag = [-L/2 + 1, -L/2 + 1, 24 + tier*7]; }); },
  // an open quarry: terraces stepping down to a green pool, cut blocks stacked by the cart road, a crane over the edge
  quarry({sz, tier, dread, calm, v}){ const R = Math.round(16*sz) + tier*2, E = R + 8, T = ['#c8a676', '#a88a5e', '#88704a', '#6a5638', '#4e4028'];
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#5a7a34', .85); sprinkle(g, Q, R, E - 1, 40, ['#3d6a2c', '#79ad4e'], v);
        for (let k = 0; k < 5; k++){ ellipseQ(g, Q, k*.6, k*.5, R - k*3, T[k], .78); const [a, b] = Q(-(R - k*3)*.7, (R - k*3)*.4); g.fillStyle = '#e8d0a0'; g.fillRect(Math.round(a), Math.round(b), 4, 1); }
        ellipseQ(g, Q, 3, 2.5, Math.max(3, R - 15), dread ? '#2a4a3a' : '#3a6a7a', .7); ellipseQ(g, Q, 3.4, 2.5, Math.max(2, R - 17), dread ? '#3a5a48' : '#5a8a98', .6);
        pathTo(g, Q, R - 3, -2, E + 8, -4, 2.6, '#8a7048'); sprinkle(g, Q, 2, R, 30, ['#e0c896', '#6a5638'], v + 5); });
      const blk = (w, d, h, s) => sbox(w, d, h, 'sand', s, 4);
      put(blk(4, 3, 3, v), R - 2, 4, {d: R + 4}); put(blk(3, 3, 3, v + 1), R + 1, 7, {d: R + 8}); put(blk(3, 2, 2, v + 2), R - 1, 7, {d: R + 8.5});
      put(headframe(v), -R*.6, -R*.7, {d: -R}); put(oreCart(), R - 5, -1, {d: R - 2});
      if (dread){ for (let k = 0; k < 2 + dread; k++) put(menhir(5 + k, v + k, k % 2 === 0), -R*.3 + k*4, R*.2 - k*2, {d: 2 + k}); light(3, 2.5, 2, 10, '160,220,140', 'glow'); }
      meta.flag = [-R*.6, -R*.7, 18]; }); },
  // an overgrown temple court: pale paving split by grass, broken columns and a chancel arch, a guardian in ivy
  temple({sz, tier, dread, calm, v}){ const L = Math.round(18*sz) + tier*2, E = Math.round(L*.85) + 6;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#3a6228', .85); sprinkle(g, Q, 2, E - 1, 70, ['#2c4a22', '#55893a', '#79ad4e'], v);
        poly(g, [Q(-L/2, -L/2), Q(L/2, -L/2), Q(L/2, L/2), Q(-L/2, L/2)], '#c8c0aa'); for (let k = -L/2 + 3; k < L/2; k += 3){ const [a, b] = Q(k, -L/2), [c1, d1] = Q(k, L/2); g.strokeStyle = 'rgba(120,112,96,.6)'; g.beginPath(); g.moveTo(a, b); g.lineTo(c1, d1); g.stroke(); }
        sprinkle(g, Q, 1, L*.65, 60, ['#55893a', '#3d6a2c', '#a8a088'], v + 2); if (calm) sprinkle(g, Q, 2, L*.6, 20, ['#f0e070', '#ffffff', '#e86a8a'], v + 4); });
      const col = (h, s) => sbox(2, 2, h, 'stone', s, 14);
      for (let k = 0; k < 4; k++){ const h = 6 + Math.round(hh(k, v)*(10 + tier*3)); put(col(h, v + k), -L/2 + 2, -L/2 + 2 + k*(L - 4)/3, {d: -L/2 + k*(L - 4)/3}); }
      for (let k = 1; k < 3; k++){ const h = 4 + Math.round(hh(k + 9, v)*(9 + tier*2)); put(col(h, v + 9 + k), -L/2 + 2 + k*(L - 4)/3, -L/2 + 2, {d: -L/2 + k*(L - 4)/3}); }
      put(archY(Math.round(8*sz), 9 + tier*2, 'stone', v), -1, -L/2 + 3, {d: -L/2 + 2}); put(guardian(16 + tier*3, 'moss', v), 0, 0, {d: 1});
      put(menhir(9, v + 3, true), L*.2, L*.25, {d: L*.4}); put(tree(1, 0, v), -L/2 - 2, L/2 - 3, {d: L*.1}); put(tree(2, 1, v + 1), L/2 - 1, -L/2 - 3, {d: L*.1});
      if (dread){ light(0, 0, 10, 10, '170,240,140', 'glow'); over((g, Q) => mist(g, Q, E, v, .12*dread)); }
      meta.flag = [-L/2 + 2, -L/2 + 2, 16]; }); },
  // a ship broken on the shore at low tide: her hull half sunk in the sand, ribs bare at the stern, the mast snapped
  wreck({sz, tier, dread, calm, v}){ const Lh = Math.round(16*sz) + tier*2, Bh = Math.round(5*sz) + 1, Hh = 8 + tier*2, E = Lh + 6;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#c8b88c', .8); ellipseQ(g, Q, 4, 6, E*.7, '#a8a07a', .6);
        for (let k = 0; k < 4; k++) ellipseQ(g, Q, -8 + k*6, 9 + (k % 2)*3, 2.4 + k % 2, '#4a7a8a', .5);
        sprinkle(g, Q, 3, E - 2, 50, ['#8a8060', '#e8e0c8', '#3e6a3a'], v); pathTo(g, Q, -Lh*.4, 3, -E - 6, 6, 2, '#b0a07a'); if (dread) bones(g, Q, 6, 7, 3 + dread*2, v); });
      const WD = [[86, 58, 34], [118, 84, 52], [150, 112, 72], [176, 136, 92]].map(c => c);
      put(relief(`wrk${Lh}|${Bh}|${Hh}|${v}`, Lh, Bh + 2, Hh, (x, y) => { const q = 1 - (x/Lh)**2 - (y/(Bh + 1))**2; if (q <= 0) return 0; const rib = x > Lh*.35 && Math.floor(x*1.3) % 2 === 0; return x > Lh*.35 && !rib ? (Math.abs(y) > Bh*.6 ? Hh*Math.sqrt(q)*.5 : 0) : Hh*Math.sqrt(q)*(x < -Lh*.6 ? 1.15 : 1); },
        (x, y, z, lt) => { const plank = Math.floor(z/1.6) % 2 === 0; let c = toneOf(WD, lt - (plank ? .12 : 0), x, y, .1); if (z < 2 && hh(Math.round(x*2), Math.round(y*2)) < .4) c = [62, 106, 58]; return c; }), 0, 0, {d: 0});
      const mast = cv(5, 24), mg = mast.getContext('2d'); mg.fillStyle = '#5a3a20'; mg.fillRect(2, 2, 2, 22); mg.fillStyle = '#8a6238'; mg.fillRect(2, 2, 1, 22); mg.fillStyle = '#3a2410'; mg.fillRect(0, 7, 5, 1); mg.clearRect(3, 0, 2, 3); outline(mast, OUT); put(S(mast, 2, 23), -Lh*.15, 0, {d: 2, sh: true});
      put(sbox(2, 2, 3, 'stone', v, 6), Lh*.6, Bh + 4, {d: Lh}); if (tier) put(sbox(3, 2, 2, 'stone', v + 1, 6), -Lh*.5, Bh + 5, {d: Lh});
      if (dread){ light(Lh*.4, 0, 4, 10, '120,220,200', 'glow'); over((g, Q) => mist(g, Q, E, v, .16*dread)); }
      meta.flag = [-Lh*.15, 0, 20]; }); },
  // a giant's barrow open to the sky: a ring of standing stones as tall as houses round the fallen-in chamber, its capstone down
  giant({sz, tier, dread, calm, v}){ const R = Math.round(15*sz) + tier*2, E = R + 8;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, mix('#4a6a30', '#3a3a28', dread*.25), .85); ellipseQ(g, Q, 0, 0, R*.65, '#5a5040', .85); ellipseQ(g, Q, 0, 0, R*.45, '#1a1614', .8);
        sprinkle(g, Q, R*.6, E - 1, 60, ['#2c4a22', '#55893a', '#8a8068'], v); if (dread) bones(g, Q, R*.3, R*.4, 4 + dread*3, v); pathTo(g, Q, R*.6, R*.5, E + 8, E, 2.4, '#6a5238'); });
      const n = 9 + tier; for (let k = 0; k < n; k++){ const a = k/n*Math.PI*2 + .3, h = 14 + tier*4 + Math.round(hh(k, v)*6), x = Math.cos(a)*R*.8, y = Math.sin(a)*R*.8*.9;
        if (k === 2) put(menhir(h, v + k, true), x, y, {d: x + y}); else put(menhir(h, v + k), x, y, {d: x + y}); }
      put(sbox(Math.round(7*sz), Math.round(4*sz), 3, 'stone', v, 12), -2, -1, {d: -1});      // the capstone, fallen across the chamber's mouth
      if (dread){ light(0, 0, 3, 12, '170,190,255', 'glow'); over((g, Q) => mist(g, Q, E, v, .15*dread)); }
      meta.flag = [R*.8, 0, 22]; }); },
  // a sunken sewer: a brick outfall in a bank, black water running out of it past the reeds, its grate wrenched aside
  sewer({sz, tier, dread, calm, v}){ const E = Math.round(17*sz) + 4, CR = Math.round(10*sz), CH = Math.round(12 + tier*3);
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 3, E - 1, '#4a6a34', .85); sprinkle(g, Q, 3, E - 2, 50, ['#2c4a22', '#55893a', '#6a6a3a'], v);
        pathTo(g, Q, 2, 2, 6, E + 6, 5, dread ? '#1e2a24' : '#2a3e3a'); pathTo(g, Q, 2, 2, 6, E + 6, 2, dread ? '#2e4a3a' : '#4a6a62'); sprinkle(g, Q, 4, E - 2, 30, ['#7a9a48', '#a8b870'], v + 2); });
      put(relief(`swb${CR}|${CH}|${v}`, CR, CR*.75, CH, (x, y) => { const d = Math.hypot(x/CR, y/(CR*.75)); return d >= 1 ? 0 : CH*Math.pow(1 - d, .6) - (x + y > CR*.5 ? (x + y - CR*.5)*2 : 0); },
        (x, y, z, lt) => toneOf(GRASS[dread ? 1 : 0], lt, x, y, .18)), -3, -6, {d: -20});
      put(portal(10, 9 + tier, 'moss', v), 2, 1, {d: 10, sh: false}); if (dread) light(2, 1, 3, 8, '120,200,140', 'glow');
      const gr = cv(8, 9), gg = gr.getContext('2d'); gg.fillStyle = '#3a3a40'; for (let x = 0; x < 8; x += 2) gg.fillRect(x, 0, 1, 9); gg.fillRect(0, 2, 8, 1); gg.fillRect(0, 6, 8, 1); outline(gr, OUT); put(S(gr, 4, 8), 7, 4, {d: 14});
      meta.flag = [-4, -4, CH*.7]; }); },
  // an ashen forge: a black stone forge-house with a tall chimney spilling sparks, slag heaps glowing round it
  forge({sz, tier, dread, calm, v}){ const E = Math.round(18*sz) + 4, bw = Math.round(10*sz), bd = Math.round(8*sz), bh = 9 + tier*3;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 2, E - 1, '#3a3430', .85); sprinkle(g, Q, 3, E - 2, 70, ['#2a2624', '#5a524a', '#ff7a2a', '#7a6a5a'], v); pathTo(g, Q, bw*.5, bd, E + 6, E, 2.4, '#4a4038'); });
      put(sbox(bw, bd, bh, 'dark', v, 18, 'door'), -bw/2, -bd/2, {d: 0}); put(sbox(3, 3, bh + 14 + tier*4, 'dark', v + 1, 10), -bw/2 + 1, -bd/2 + 1, {d: -bd});
      light(-bw/2 + 2.5, -bd/2 + 2.5, bh + 16 + tier*4, 10, '255,120,40', 'glow'); light(0, bd/2, 3, 9, '255,140,50', 'torch');
      const heap = (R, H, s) => relief(`slag${R}|${H}|${s}`, R, R*.8, H, (x, y) => { const q = 1 - Math.hypot(x/R, y/(R*.8)); return q <= 0 ? 0 : H*q*(.85 + hh(Math.round(x), Math.round(y) + s)*.3); },
        (x, y, z, lt) => hh(Math.round(x*2) + s, Math.round(y*2)) < .08 ? [255, 122, 42] : toneOf(ASHR, lt, x, y, .2));
      put(heap(Math.round(5*sz), 5 + tier, v), bw*.9, -2, {d: 6}); put(heap(Math.round(4*sz), 4, v + 1), -bw*.9, bd*.8, {d: 12}); light(bw*.9, -2, 4, 8, '255,110,40', 'glow');
      put(brazier(), bw/2 + 2, bd/2 + 2, {d: bw}); light(bw/2 + 2, bd/2 + 2, 6, 8, '255,150,60', 'torch');
      meta.flag = [-bw/2 + 2, -bd/2 + 2, bh + 18]; }); },
  // a frost vault: a face of blue ice with a carved door in it, icicles over the lintel, drifts round its foot
  vault({sz, tier, dread, calm, v}){ const E = Math.round(19*sz) + 4, CR = Math.round(12*sz), CH = Math.round(18 + tier*5), IC = [[90, 120, 160], [140, 176, 210], [190, 216, 236], [232, 244, 252]];
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 3, E - 1, '#d8e4ee', .85); sprinkle(g, Q, 3, E - 2, 60, ['#ffffff', '#b8cce0', '#8aa4c0'], v); pathTo(g, Q, 2, 2, E + 6, E, 2.4, '#a8b8c8'); });
      put(relief(`icef${CR}|${CH}|${v}`, CR, CR*.75, CH, (x, y) => { const d = Math.hypot(x/CR, y/(CR*.75)); if (d >= 1) return 0; return CH*Math.pow(1 - d, .55)*(.85 + hh(Math.round(x/2) + v, Math.round(y/2))*.3) - (x + y > CR*.5 ? (x + y - CR*.5)*2.6 : 0); },
        (x, y, z, lt) => toneOf(IC, lt, x, y, .12)), -3, -6, {d: -20});
      put(portal(10, 11 + tier, 'frost', v), 2, 1, {d: 10, sh: false});
      over((g, Q) => { const [a, b] = Q(2, 1, 12 + tier); for (let k = -4; k <= 4; k += 2){ g.fillStyle = '#f4fbff'; g.fillRect(Math.round(a) + k, Math.round(b) - 1, 1, 2 + (k & 2)); } });
      if (dread) light(2, 1, 4, 9, '140,200,255', 'glow');
      meta.flag = [-4, -4, CH*.7]; }); },
  // the Old Folk's halls: a round green hill with a round door glowing in it, a ring of toadstools and small standing stones
  feyhall({sz, tier, dread, calm, v}){ const R = Math.round(12*sz) + tier, Hm = 10 + tier*3, E = R + 9;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#3a6a2c', .85); sprinkle(g, Q, R, E - 1, 60, ['#2c4a22', '#79ad4e', '#55893a'], v);
        for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*2, [x, y] = Q(R*.55 + Math.cos(a)*5, R*.55 + Math.sin(a)*4); g.fillStyle = k % 3 ? '#d84a3a' : '#f0e4c8'; g.fillRect(Math.round(x), Math.round(y) - 1, 2, 1); g.fillStyle = '#f0e4c8'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } });
      put(relief(`fhl${R}|${Hm}|${v}`, R, R*.85, Hm, (x, y) => { const q = 1 - (x/R)**2 - (y/(R*.85))**2; return q <= 0 ? 0 : Hm*Math.sqrt(q); }, (x, y, z, lt) => toneOf(GRASS[0], lt, x, y, .14)), 0, 0, {d: 0});
      const dr = cv(9, 9), dg = dr.getContext('2d'); dg.fillStyle = '#5a3a20'; dg.beginPath(); dg.arc(4.5, 4.5, 4.4, 0, Math.PI*2); dg.fill(); dg.fillStyle = dread ? '#1a2a24' : '#2a5a4a'; dg.beginPath(); dg.arc(4.5, 4.8, 3.2, 0, Math.PI*2); dg.fill(); dg.fillStyle = '#e8c860'; dg.fillRect(6, 5, 1, 1); outline(dr, OUT);
      put(S(dr, 4, 8), R*.62, R*.5, {d: 40, sh: false}); light(R*.62, R*.5, 3, 10, '140,240,200', 'glow');
      for (let k = 0; k < 5; k++){ const a = -1.2 + k*.55; put(menhir(5 + (k % 2), v + k), Math.cos(a)*(R + 4), Math.sin(a)*(R + 3)); }
      if (dread) over((g, Q) => mist(g, Q, E, v, .14*dread));
      meta.flag = [0, 0, Hm + 2]; }); },
  barrow({sz, tier, dread, calm, G, v}){ const R = Math.round(12*sz), Hm = Math.round(9 + tier*2.5), E = R + 9;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, R + 7, mix('#3d6a2c', '#2a3a20', dread*.3), .9); sprinkle(g, Q, R, R + 8, 50, ['#2c4a22', '#55893a'], v); pathTo(g, Q, R*.55, R*.5, R + 12, R + 9, 2.4, '#6a5238');
        if (calm) sprinkle(g, Q, R*.4, R + 6, 26, ['#f0e070', '#ffffff', '#e86a8a'], v + 3); if (dread) bones(g, Q, R*.7 + 3, R*.6 + 3, 3 + dread*3, v); });
      // the mound: a long low dome, a little lumpy, grassed, the turf worn on the crown
      const mound = relief(`brw${R}|${Hm}|${dread}|${v}`, R, R*.82, Hm, (x, y) => { const q = 1 - (x/R)**2 - (y/(R*.82))**2; return q <= 0 ? 0 : Hm*Math.sqrt(q)*(1 + (hh(Math.round(x/3), Math.round(y/3) + v) - .5)*.08); },
        (x, y, z, lt) => { const P = GRASS[dread ? 1 : 0]; let col = toneOf(P, lt, x, y, .16); if (hh(Math.round(x*1.7), Math.round(y*1.7) + 9) < .07) col = P[3]; return col; });
      put(mound, 0, 0, {d: 0});
      // the passage mouth on its front: two uprights and a lintel over the dark, kerb stones either side
      put(menhir(7 + tier, v + 1), R*.58 - 3, R*.48 + 1, {d: 40}); put(menhir(7 + tier, v + 2), R*.58 + 1, R*.48 - 3, {d: 40});
      const door = cv(12, 11), dg = door.getContext('2d'); dg.fillStyle = '#0c0808'; dg.fillRect(3, 3, 6, 8); dg.fillStyle = STONE.stone[1]; dg.fillRect(1, 1, 10, 3); dg.fillStyle = STONE.stone[3]; dg.fillRect(1, 1, 10, 1); dg.fillStyle = STONE.stone[0]; dg.fillRect(1, 3, 10, 1);
      outline(door, OUT); put(S(door, 6, 10), R*.6, R*.52, {d: 41, sh: false}); if (dread === 2) light(R*.6, R*.52, 3, 8, '255,70,40', 'glow');
      // the ring of stones, an avenue of two before the mouth, and one fallen
      const n = 9 + tier*3, RR = R + 5, mouth = Math.atan2(.52, .6);
      for (let k = 0; k < n; k++){ const a = k/n*Math.PI*2 + .2, off = Math.abs(((a - mouth + Math.PI*3) % (Math.PI*2)) - Math.PI); if (off < .3) continue;
        const x = Math.cos(a)*RR, y = Math.sin(a)*RR*.85, fallen = (k*7 + v) % 11 === 3; put(menhir(fallen ? 6 : 6 + ((k*5 + v) % 4) + tier, v*13 + k, fallen), x, y); }
      put(menhir(8 + tier, v + 5), R*.6 + 7, R*.52 + 2); put(menhir(8 + tier, v + 6), R*.6 + 2, R*.52 + 7);
      put(torchPost(), R*.6 + 4, R*.52 - 1, {d: 45}); light(R*.6 + 4, R*.52 - 1, 9, 9, calm ? '255,200,110' : '255,170,80', 'torch');
      if (dread){ put(bare(1, v, 0), -R*.9, -R*.2); if (dread === 2) put(deadTree(v + 3), R*.2, -R*.95); }
      if (dread === 2) over((g, Q) => mist(g, Q, E, v));
      meta.flag = [-R*.15, R*.15, Hm]; }); },
  crypt({sz, tier, dread, calm, pk, v, terrain}){ const E = Math.round(20*sz) + 4, bw = Math.round(11*sz), bd = Math.round(8*sz), bh = Math.round(9 + tier*2.5);
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 2, E - 1, terrain === 'ash' ? '#3a3430' : mix('#3d5a2a', '#2e3a26', .2 + dread*.25), .85); sprinkle(g, Q, 4, E - 2, 60, terrain === 'ash' ? ['#2a2624', '#5a524a'] : ['#2c4a22', '#4a6a34'], v);
        pathTo(g, Q, 0, bd/2 + 3, E*.5, E + 2, 2.6, STONE[pk][1]); for (let k = 0; k < 6; k++){ const [a, b] = Q(k*E*.09, bd/2 + 4 + k*E*.08); g.fillStyle = STONE[pk][3]; g.fillRect(Math.round(a) - 1, Math.round(b), 3, 1); }
        if (terrain === 'ash') sprinkle(g, Q, E*.5, E, 10, ['#ff7a2a', '#c8501a'], v + 7); if (dread) bones(g, Q, bw*.2, bd + 4, 2 + dread*2, v); });
      put(sbox(bw + 6, bd + 7, 2, pk, v, 20), -bw/2 - 3, -bd/2 - 3, {d: -50});                                                 // the stepped plinth
      put(sbox(bw, bd, bh, pk, v + 1, 16, dread ? 'ghost' : 'door'), -bw/2, -bd/2, {z: 2, d: -20});                           // the tomb house and its door
      // the portico: columns along its lit front with the entablature over them
      const cols = 4 + (tier === 2 ? 2 : 0), colH = bh - 1;
      for (let k = 0; k < cols; k++){ const x = -bw/2 + .8 + k*(bw - 1.6)/(cols - 1), broken = (k + v) % 5 === 2;
        put(relief(`col${colH}|${pk}|${broken ? 1 : 0}`, 1.1, 1.1, colH, (xx, yy) => Math.hypot(xx, yy) < 1.05 ? (broken ? colH*.55 : colH) : 0, (xx, yy, z, lt) => STONE[pk].map(rgbOf)[lt > .5 ? 4 : lt > .1 ? 3 : 1]), x, bd/2 + 2.2, {z: 2, d: x + bd/2 + 2.2 + 5}); }
      put(sbox(bw, 3, 2, pk, v + 2, 8), -bw/2, bd/2 + 1, {z: bh + 1, d: bd/2 + 9 + bw/2});
      // the dome, cracked through and a piece fallen out of it
      const dr = Math.round(bw*.38), dh = Math.round(dr*1.1);
      put(relief(`dome${dr}|${pk}|${v}`, dr, dr, dh, (x, y) => { const q = 1 - (x*x + y*y)/(dr*dr); return q <= 0 ? 0 : dh*Math.sqrt(q) - (x > dr*.2 && y < -dr*.1 && x - y > dr*.9 ? dh*.4 : 0); },
        (x, y, z, lt) => { const P = STONE[pk].map(rgbOf); if (Math.abs(x*.7 + y - dr*.1) < .5 && z > dh*.3) return [20, 18, 24]; return toneOf(P.slice(1), lt, x, y, .12); }), 0, 0, {z: bh + 2, d: 2});
      if (dread) light(0, bd/2, 5, 8 + dread*3, dread === 2 ? '150,255,170' : '120,220,160', 'glow');
      // the graveyard about it: headstones in rows, crosses, an obelisk at the bigger ones, a dead yew
      const rows = 2 + tier, per = 3;
      for (let r2 = 0; r2 < rows; r2++) for (let k = 0; k < per; k++) for (const side of [-1, 1]){ const x = side < 0 ? -bw/2 - 5 - k*3.2 : bw/2 + 4 + k*3.2, y = -bd/2 + 1 + r2*4.4 + (side < 0 ? 3 : -2); if (Math.hypot(x, y) > E - 3) continue; put(grave(v + r2*3 + k + (side > 0 ? 7 : 0)), x, y); }
      if (tier) put(sbox(2, 2, 12 + tier*3, pk, v + 3, 10), bw/2 + 4, -bd/2 - 5);
      if (dread || terrain === 'ash') put(bare(1, v, terrain === 'ash' ? 1 : 0), -bw/2 - 6, -bd/2 - 5); else put(tree(1, 4, v), -bw/2 - 6, -bd/2 - 5);
      if (dread === 2) over((g, Q) => mist(g, Q, E, v, .24));
      meta.flag = [bw/2 + 2, -bd/2, 2]; }); },
  tower({sz, tier, dread, calm, pk, G, v}){ const r = Math.round(5*sz), H = Math.round(34 + tier*8), E = Math.round(17*sz) + 2;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 2, mix('#4f5a32', '#3a3a2c', dread*.3), .9); sprinkle(g, Q, r, E - 2, 40, [STONE[pk][1], STONE[pk][3], '#61703c'], v);                         // rubble about the foot
        pathTo(g, Q, -.3*r, r, r + 2, E + 4, 2.2, '#6a5238'); });
      put(roundTower(r, H, pk, v), 0, 0, {d: 0});
      // a stub of the old curtain wall and a fallen stretch of it, a ruined outbuilding at the bigger towers
      put(ruinWall(Math.round(9*sz), [5, 6, 6, 5, 4, 4, 3, 2, 2, 1, 1].slice(0, Math.round(9*sz)).concat([1, 1, 1]), pk, 1, [], v), -r - 7, -r - 2, {d: -12});
      put(ruinWall(Math.round(7*sz), [3, 4, 4, 3, 2, 1, 1, 1, 1], pk, 0, [], v + 1), r + 1, -r - 5, {d: -6});
      if (tier) put(sbox(5, 4, 3, pk, v + 4, 30), -r - 8, r + 2);
      // stones drawn up off the broken top and turning in the air, and the glow about them
      if (tier) for (let k = 0; k < 2 + tier; k++){ const a = k*2.1 + v; put(rock(0, v + k), Math.cos(a)*r*.7, Math.sin(a)*r*.7, {z: H + 4 + k*3, sh: false, d: 30}); }
      light(0, 0, H + 2, 12 + tier*3, dread === 2 ? '220,90,255' : '170,140,255', 'glow');
      for (const [x, y] of [[r*.25, r*.97]]) for (let z = 12; z < H - 8; z += 9) if ((z + v) % 2) light(x, y, z - 1, 3, '190,160,255', 'glow');
      if (dread) put(bare(0, v + 2, 0), r + 6, r + 3); if (dread === 2) over((g, Q) => mist(g, Q, E, v));
      if (!dread) put(tree(0, 0, v), -r - 5, r + 6);
      meta.flag = [r + 2, r + 2, 0]; }); },
  abbey({sz, tier, dread, calm, v, terrain}){ const L = Math.round(26*sz), D = Math.round(11*sz), E = Math.round(L*.7) + 6, h0 = Math.round(11 + tier*2), pk = terrain === 'ash' ? 'dark' : 'stone';
    return siteScene(E, ({put, ground, over, light, meta}) => {
      const x0 = -L/2, y0 = -D/2;
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, mix('#3d5a2a', '#2e3a26', .15 + dread*.25), .8); sprinkle(g, Q, 5, E - 2, 50, [STONE[pk][1], STONE[pk][3]], v);
        // the nave's floor: worn flags with the grass coming through
        poly(g, [Q(x0, y0), Q(x0 + L, y0), Q(x0 + L, y0 + D), Q(x0, y0 + D)], STONE[pk][1]); for (let i = 0; i < L; i += 2) for (let j = 0; j < D; j += 2){ const [a, b] = Q(x0 + i + 1, y0 + j + 1); g.fillStyle = hh(i, j + v) < .3 ? '#4a6a34' : STONE[pk][hh(j, i) < .5 ? 2 : 3]; g.fillRect(Math.round(a), Math.round(b), 2, 1); }
        if (dread) bones(g, Q, L*.3, D, 2 + dread, v); });
      const jag = (n, base, seed, gap) => Array.from({length: n}, (_, i) => { const q = hh(i >> 1, seed); let h = base + Math.round((q - .5)*4); if (gap && i > n*.22 && i < n*.72) h = 1 + Math.round(hh(i, seed + 2)*2); return Math.max(1, h); });
      const lan = (n, z0, z1) => { const out = []; for (let i = 3; i + 2 < n; i += 5) out.push([i, i + 2, z0, z1]); return out; };
      // the far (north) wall, the west gable at the left end with its great window, the near wall broken open in the middle
      const back = jag(L, h0 + 3, v), front = jag(L, h0 - 2, v + 9, true);
      put(ruinWall(L, back, pk, 0, lan(L, 4, h0 - 2).filter(([i0, i1]) => back[i0] > h0 && back[i1] > h0), v), x0, y0 - 2, {d: -100});
      const gH = h0 + 8 + tier*2, gable = Array.from({length: D + 2}, (_, j) => Math.round(gH - Math.abs(j - (D + 1)/2)*1.6) - (j === D + 1 ? 6 : 0));
      put(ruinWall(D + 2, gable, pk, 1, [[D/2 - 1, D/2 + 2, 4, gH - 7]], v + 2), x0 - 2, y0 - 2, {d: -90});
      // the chancel arch standing alone at the east end
      put(archY(D + 2, h0 + 2, pk, v + 3), x0 + L - 1, y0 - 1, {d: x0 + L + y0 + D/2});
      put(ruinWall(L, front, pk, 0, lan(L, 3, h0 - 3).filter(([i0, i1]) => front[i0] > h0 - 2 && front[i1] > h0 - 2), v + 5), x0, y0 + D, {d: 100});
      // the bell tower rising behind the far corner, its top fallen; the bell still hangs in it
      const tH = h0 + 14 + tier*4, tw = 5;
      put(sbox(tw, tw, tH, pk, v + 6, 22, 'belfry'), x0 + L - tw, y0 - 2 - tw, {d: -120});
      // rubble, graves in the yard before it, a yew; crows on the wall heads where it is dreadful
      for (let k = 0; k < 3 + tier; k++) put(grave(v + k*5), x0 + 2 + k*3, y0 + D + 6 + (k % 2)*2);
      if (dread){ put(bare(1, v + 1, 0), x0 - 6, y0 + D + 2); over((g, Q) => { for (let k = 0; k < 3; k++){ const [a, b] = Q(x0 + 3 + k*7, y0 - 2, back[3 + k*7] + 1); g.fillStyle = '#141018'; g.fillRect(Math.round(a), Math.round(b) - 2, 2, 2); } }); }
      else put(tree(1, terrain === 'marsh' ? 4 : 0, v), x0 - 6, y0 + D + 2);
      if (dread === 2){ over((g, Q) => mist(g, Q, E, v)); light(x0 - 1, y0 + D/2, gH - 8, 9, '255,80,60', 'glow'); }
      meta.flag = [x0 + L - tw/2, y0 - 2 - tw/2, tH - 2]; }); },
  mine({sz, tier, dread, calm, v, terrain}){ const E = Math.round(19*sz) + 4, ash = terrain === 'ash', P = ash ? ASHR : ROCK;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 3, E - 1, ash ? '#3a3430' : '#5a5040', .85); sprinkle(g, Q, 3, E - 2, 60, ash ? ['#2a2624', '#5a524a', '#ff7a2a'] : ['#4a4234', '#6a5e48', '#3a3428'], v);
        // the rails out of the adit, sleepers across them
        for (let t = 0; t < 14; t++){ const y = 2 + t, [a, b] = Q(1.2, y), [c1, d1] = Q(3.2, y); g.fillStyle = '#4a3220'; g.fillRect(Math.round(Math.min(a, c1)) - 1, Math.round((b + d1)/2), Math.round(Math.abs(c1 - a)) + 3, 1); }
        for (const s of [1.4, 3]) for (let t = 0; t < 28; t++){ const [a, b] = Q(s, 2 + t/2); g.fillStyle = '#8a8494'; g.fillRect(Math.round(a), Math.round(b), 1, 1); } });
      // the crag the adit is cut into, behind
      const CR = Math.round(10*sz), CH = Math.round(16 + tier*4);
      put(relief(`crag${CR}|${CH}|${ash ? 1 : 0}|${v}`, CR, CR*.75, CH, (x, y) => { const d = Math.hypot(x/CR, y/(CR*.75)); if (d >= 1) return 0; const n = hh(Math.round(x/2.5) + v, Math.round(y/2.5)); return CH*Math.pow(1 - d, .7)*(.8 + n*.35) - (x + y > CR*.55 ? (x + y - CR*.55)*2.2 : 0); },
        (x, y, z, lt) => { const st = Math.floor(z/3) % 2 === 0 && hh(Math.round(x), Math.round(z)) < .3; return toneOf(P, lt - (st ? .2 : 0), x, y, .2); }), -3, -6, {d: -20});
      put(adit(), 2, 0, {d: 10, sh: false}); light(2, 0, 3, 8, ash ? '255,120,40' : '255,190,100', dread === 2 ? 'glow' : 'torch');
      put(torchPost(), 5, -1, {d: 12}); light(5, -1, 9, 8, '255,190,100', 'torch');
      // the headframe over the shaft, its wheel house; the spoil heaps; a cart on the rails
      put(headframe(v), 12*sz, -4, {d: 8}); put(house(6, 5, 6, 3, {wall: 'wood', roof: ash ? 'dark' : 'brown', chimney: true}, v), 13*sz, 2, {d: 18});
      const heap = (R, H, s) => relief(`spoil${R}|${H}|${ash ? 1 : 0}|${s}`, R, R*.8, H, (x, y) => { const q = 1 - Math.hypot(x/R, y/(R*.8)); return q <= 0 ? 0 : H*q*(.85 + hh(Math.round(x), Math.round(y) + s)*.3); },
        (x, y, z, lt) => hh(Math.round(x*2) + s, Math.round(y*2)) < .04 ? (ash ? [255, 122, 42] : [200, 160, 80]) : toneOf(ash ? ASHR : [[74, 62, 50], [98, 84, 66], [122, 106, 84], [146, 128, 100]], lt, x, y, .2));
      put(heap(Math.round(6*sz), 5 + tier, v), -11*sz, 7, {d: 4}); put(heap(Math.round(4*sz), 4, v + 1), 8*sz, 11, {d: 19}); if (tier) put(heap(5, 5, v + 2), -4, 13, {d: 17});
      put(oreCart(), 2.2, 8, {d: 14});
      if (dread){ put(bare(0, v, ash ? 1 : 0), -E*.6, -2); } if (ash) light(-11*sz, 7, 3, 8, '255,110,40', 'glow');
      meta.flag = [-6, -4, CH*.6]; }); },
  gate({sz, tier, dread, calm, pk, v, frost}){ const Rx = Math.round(24*sz), Ry = Math.round(15*sz), H = Math.round(38 + tier*8), E = Rx;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      // the mountainside: a massif with a sheer face cut into it where the door is, snow on its heights
      const face = 3, cut = Math.round(22*sz), gpk = pk === 'frost' ? 'stone' : pk, ph = Math.round(22*sz);
      const PEAKS = [[0, -2, 1, 1], [-Rx*.5, -Ry*.15, .62, .7], [Rx*.45, -Ry*.4, .7, .75], [-Rx*.15, -Ry*.55, .55, .85]];
      const mtn = (x, y) => { let h = 0; for (const [px0, py0, hk, rk] of PEAKS){ const d = Math.hypot((x - px0)/(Rx*rk), (y - py0)/(Ry*rk)); if (d < 1) h = Math.max(h, H*hk*Math.pow(1 - d, .85)); }
        return h*(.9 + hh(Math.round(x/2.5) + v, Math.round(y/2.5))*.2); };
      const inCut = (x, y) => x + y > face - 1 && Math.abs(x - y - 6) < cut + (x + y - face)*.8;
      put(relief(`gmtn${Rx}|${Ry}|${H}|${frost ? 1 : 0}|${v}|${cut}`, Rx, Ry, H, (x, y) => { const h = mtn(x, y); return inCut(x, y) ? Math.min(h, Math.max(0, (face + 1 - (x + y))*7)) : h; },
        (x, y, z, lt, n) => { const RK = ROCK.slice(1); if (z > H*((frost ? .42 : .55) + (hh(Math.round(x/2), v) - .5)*.16) && n[2] > .3) return toneOf(SNOWR, lt + .3, x, y, .1);
          if (n[2] < .25 && Math.abs(x - y - 6) < cut + 2 && x + y > face - 3 && z < ph + 8){ const st = Math.floor(z/3) % 2 === 0 && hh(Math.round(x - y), Math.round(z/3)) < .5; return RK[st ? 0 : 1]; }      // the face cut for the door, dressed in courses
          const gully = hh(Math.round((x - y)/2), v + 3) < .2; return toneOf(RK, lt - (gully ? .25 : 0), x, y, .2); }), 0, -6, {d: -40});
      ground((g, Q) => { poly(g, [Q(-3.5, .5), Q(6.5, -9.5), Q(11.5, -4.5), Q(1.5, 5.5)], STONE[pk][1]);          // the paved apron before the door
        sprinkle(g, Q, 6, E*.7, 40, frost ? ['#e8edf6', '#a8b2c4'] : ['#7a7484', '#4a4652'], v);
        // the stair up to the door, dressed stone
        for (let k = 0; k < 4; k++){ const [a, b] = Q(face/2 + .5 + k*1.5, face/2 - 5.5 + k*1.5); g.fillStyle = STONE[pk][3]; g.fillRect(Math.round(a) - 8 + k, Math.round(b) - 1, 17 - k*2, 1); g.fillStyle = STONE[pk][1]; g.fillRect(Math.round(a) - 8 + k, Math.round(b), 17 - k*2, 1); }
        if (dread) bones(g, Q, 6, 8, 2 + dread*2, v); });
      const pw = Math.round(15*sz);
      put(portal(pw, ph, gpk, v), face/2, face/2 - 6, {d: 20, sh: false});
      if (dread) light(face/2, face/2 - 6, 4, 10 + dread*3, dread === 2 ? '255,60,40' : '255,150,80', 'glow');
      // the guardians either side and the braziers at their feet
      const gh = Math.round(24*sz + tier*2), gx = pw*.5 + 7;
      put(guardian(gh, 'stone', v), face/2 - gx/2 + 1.5, face/2 - 4.5 + gx/2, {d: 22}); put(flip(guardian(gh, 'stone', v + 1)), face/2 + gx/2 + 1.5, face/2 - 4.5 - gx/2, {d: 21});
      for (const s of [-1, 1]){ const bx = face/2 + s*(gx/2 - 2) + 3, by = face/2 - 6 - s*(gx/2 - 2) + 3; put(brazier(), bx, by, {d: 30}); light(bx, by, 7, 10, dread === 2 ? '255,70,40' : '255,170,80', 'torch'); }
      if (dread === 2) over((g, Q) => mist(g, Q, E*.8, v, .18));
      meta.flag = [-Rx*.35, -Ry*.2, H*.45]; }); },
  den({sz, tier, dread, calm, v, terrain}){ const R = Math.round(10*sz), H = Math.round(10 + tier*3), E = R + 7, ash = terrain === 'ash';
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 2, E, ash ? '#3a3430' : '#4a5232', .85); for (let k = 0; k < 7; k++){ const [a, b] = Q(R*.4 + k, R*.5 + 3 + (k % 3)); g.fillStyle = '#5a4630'; g.fillRect(Math.round(a), Math.round(b), 4, 1); }      // the raked earth before the mouth
        bones(g, Q, R*.5 + 3, R*.5 + 3, 6 + tier*2, v); });
      put(relief(`knoll${R}|${H}|${ash ? 1 : 0}|${v}`, R, R*.85, H, (x, y) => { const d = Math.hypot(x/R, y/(R*.85)); if (d >= 1) return 0; return H*Math.pow(1 - d, .6)*(.75 + hh(Math.round(x/2) + v, Math.round(y/2))*.4); },
        (x, y, z, lt) => z < 3 && hh(Math.round(x), Math.round(y)) < .5 ? toneOf(GRASS[1], lt, x, y) : toneOf(ash ? ASHR : ROCK, lt, x, y, .22)), 0, 0, {d: 0});
      over((g, Q) => { const [a, b] = Q(R*.52, R*.46, 0); poly(g, [[a - 5, b], [a - 4, b - 4], [a - 1, b - 6], [a + 3, b - 5], [a + 5, b - 1], [a + 5, b]], '#0c0808'); if (dread){ g.fillStyle = '#ff3a2a'; g.fillRect(Math.round(a) - 2, Math.round(b) - 3, 1, 1); g.fillRect(Math.round(a) + 1, Math.round(b) - 3, 1, 1); } });
      if (dread === 2) light(R*.52, R*.46, 2, 8, '255,60,40', 'glow');
      put(deadTree(v), -R*.8, R*.3); put(bare(tier ? 1 : 0, v + 3, ash ? 1 : 0), R*.2, -R - 2); put(rock(1, v), R + 3, -2);
      if (dread === 2) over((g, Q) => mist(g, Q, E, v));
      meta.flag = [-R*.3, -R*.2, H*.8]; }); },
  // a cave (iq-m5-054: transient dungeons, opened by a rockfall, a rumour or chance, gone once cleared): a crag of the
  // country's rock, a dark mouth low in its face with scree fanned out before it, a boulder or two, bones when it is bad
  cave({sz, tier, dread, calm, v, terrain}){ const E = Math.round(17*sz) + 4, ash = terrain === 'ash', frost = terrain === 'peaks', P = ash ? ASHR : ROCK, CR = Math.round(11*sz), CH = Math.round(14 + tier*4);
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 3, E - 1, ash ? '#3a3430' : frost ? '#8a909a' : '#4e5634', .85); sprinkle(g, Q, 3, E - 2, 70, ash ? ['#2a2624', '#5a524a'] : frost ? ['#e8edf6', '#a8b2c4', '#6a6e78'] : ['#5a5a50', '#7a786a', '#3e4a2a'], v);
        for (let k = 0; k < 9; k++){ const [a, b] = Q(CR*.45 + (k % 3)*1.6, CR*.4 + 2 + Math.floor(k/3)*1.4); g.fillStyle = k % 2 ? '#6a6458' : '#4a463e'; g.fillRect(Math.round(a), Math.round(b), 2, 1); }      // the scree fanned out before the mouth
        if (dread) bones(g, Q, CR*.5 + 4, CR*.5 + 4, 3 + dread*3, v); if (calm) sprinkle(g, Q, 4, E - 3, 18, ['#f0e070', '#ffffff'], v + 5); });
      put(relief(`cavecrag${CR}|${CH}|${ash ? 1 : frost ? 2 : 0}|${v}`, CR, CR*.8, CH, (x, y) => { const d = Math.hypot(x/CR, y/(CR*.8)); if (d >= 1) return 0; const n = hh(Math.round(x/2.5) + v, Math.round(y/2.5));
          return CH*Math.pow(1 - d, .65)*(.75 + n*.4) - (x + y > CR*.7 ? (x + y - CR*.7)*1.8 : 0); },
        (x, y, z, lt) => { if (frost && z > CH*.6) return toneOf(SNOWR, lt + .2, x, y, .1); if (!ash && !frost && z < 2.5 && hh(Math.round(x), Math.round(y)) < .45) return toneOf(GRASS[dread ? 1 : 0], lt, x, y); const st = Math.floor(z/3) % 2 === 0 && hh(Math.round(x), Math.round(z)) < .25; return toneOf(P, lt - (st ? .18 : 0), x, y, .22); }), -2, -4, {d: -10});
      // the mouth, low in the crag's face: a ragged dark hole, an overhang of rock above it
      over((g, Q) => { const [a, b] = Q(CR*.55, CR*.42, 0), w0 = 5 + tier; poly(g, [[a - w0 - 1, b + 1], [a - w0, b - 4], [a - w0*.4, b - 7 - tier], [a + w0*.5, b - 6 - tier], [a + w0, b - 2], [a + w0 + 1, b + 1]], '#0a0808');
        g.fillStyle = '#2a2622'; g.fillRect(Math.round(a - w0*.4), Math.round(b - 8 - tier), Math.round(w0*.9), 1);
        if (dread){ g.fillStyle = dread === 2 ? '#ff3a2a' : '#ffb040'; g.fillRect(Math.round(a) - 2, Math.round(b) - 3, 1, 1); g.fillRect(Math.round(a) + 1, Math.round(b) - 3, 1, 1); } });
      if (dread === 2) light(CR*.55, CR*.42, 2, 8, '255,60,40', 'glow');
      put(rock(1, v), CR + 2, 3); put(rock(0, v + 2), CR*.2, CR + 3); if (!ash && !frost) put(bare(0, v + 1, 0), -CR - 2, CR*.2); else put(deadTree(v), -CR - 1, CR*.3);
      if (dread === 2) over((g, Q) => mist(g, Q, E, v));
      meta.flag = [-CR*.3, -CR*.3, CH*.7]; }); },
  // a Hollow Rift (M6.5): a ring of old standing stones leaning away from a tear in the air, a jagged seam of violet
  // light taller than a man with a white-hot heart, the grass about it burned grey and the stones lit on their inner faces
  rift({sz, tier, v, terrain}){ const E = Math.round(16*sz) + 5, R0 = Math.round(9*sz) + 2, TH = 18 + tier*5, ash = terrain === 'ash', P = ash ? ASHR : ROCK;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, ash ? '#3a3238' : '#4a5040', .85); ellipseQ(g, Q, 0, 0, R0 + 2, '#5e5468', .8); ellipseQ(g, Q, 0, 0, R0*.55, '#3a2e4a', .75);
        sprinkle(g, Q, R0*.5, R0 + 3, 50, ['#7a6a92', '#4a3e5e', '#9a8cb4'], v); sprinkle(g, Q, R0 + 3, E - 2, 40, ash ? ['#2a2624', '#5a524a'] : ['#3e4a2a', '#5a6a44', '#6a6458'], v + 3);
        for (let k = 0; k < 7; k++){ const a = k/7*Math.PI*2 + v, [x, y] = Q(Math.cos(a)*R0*.75, Math.sin(a)*R0*.75); g.fillStyle = '#c8a8f0'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } });      // motes caught in the grass
      for (let k = 0; k < 5; k++){ const a = (k/5)*Math.PI*2 + .4 + v*.3, x = Math.cos(a)*R0, y = Math.sin(a)*R0, h = 7 + Math.round(hh(k, v)*4) + tier;
        put(relief(`riftstone${h}|${k}|${v}|${ash ? 1 : 0}`, 2.2, 1.6, h, (px, py) => { const d = Math.hypot(px/2.2, py/1.6); return d >= 1 ? 0 : h*Math.pow(1 - d*d, .3); },
          (px, py, z, lt) => { const inner = (px*Math.cos(a) + py*Math.sin(a)) < 0; return toneOf(P, lt + (inner ? .25 : -.08), px, py, .2); }), x, y, {d: x + y}); }
      over((g, Q) => { const [a, b] = Q(0, 0, 0); const top = b - TH, pts = []; for (let y = 0; y <= TH; y += 2) pts.push([a + Math.round(Math.sin(y*.7 + v)*1.6 + (hh(y, v) - .5)*1.6), top + y]);
        for (const [w, col] of [[4, 'rgba(120,70,200,.35)'], [2, 'rgba(190,140,255,.85)'], [1, '#fbf2ff']]) for (let i = 0; i + 1 < pts.length; i++){ const [x, y] = pts[i]; g.fillStyle = col; g.fillRect(x - Math.floor(w/2), y, w, 2); } });
      light(0, 0, TH*.5, 16 + tier*4, '170,110,255', 'glow'); over((g, Q) => mist(g, Q, E, v, .12));
      meta.flag = [R0, -R0*.4, 10 + tier]; }); },
  dig({sz, tier, v}){ const E = Math.round(16*sz) + 4;
    return siteScene(E, ({put, ground, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#5a5040', .85); sprinkle(g, Q, 2, E - 2, 50, ['#6a5e48', '#4a4234', STONE.stone[2]], v);
        // the pit, shored with planks, a ladder down into it
        poly(g, [Q(-3, -1), Q(4, -1), Q(4, 5), Q(-3, 5)], '#1a1410'); poly(g, [Q(-3, 5), Q(4, 5), Q(4, 5.8), Q(-3, 5.8)], '#6a4a2a');
        const [a, b] = Q(1, 4); g.fillStyle = '#9a7040'; g.fillRect(Math.round(a), Math.round(b) - 6, 1, 7); g.fillRect(Math.round(a) + 3, Math.round(b) - 6, 1, 7); for (let k = 0; k < 3; k++) g.fillRect(Math.round(a), Math.round(b) - 5 + k*2, 4, 1); });
      put(found(14, 10, v, 4), -8, -9, {fw: 14, fd: 10, d: -10}); put(ruinWall(8, [6, 7, 7, 6, 4, 3, 2, 1], 'stone', 0, [[2, 4, 2, 5]], v), -9, -11, {d: -20});
      put(relief(`dspoil${v}`, 5, 4, 5, (x, y) => { const q = 1 - Math.hypot(x/5, y/4); return q <= 0 ? 0 : 5*q; }, (x, y, z, lt) => toneOf([[74, 62, 50], [98, 84, 66], [122, 106, 84], [146, 128, 100]], lt, x, y, .2)), 9, 4, {d: 13});
      put(tent(v), -9, 6, {d: 0}); put(campfire(0), -4, 9, {sh: false, d: 1}); light(-4, 9, 2, 9, '255,170,80', 'torch');
      meta.flag = [-9, 3, 0]; }); }
};

/* ---------------------------------------------------------------- craft on the water, to scale (30 Oct)
   The user, 30 Oct: "the realism engine needs to look at scaling of things, like a boat vs the river it's travelling on".
   Every craft is drawn on the map's own isometric ground, turned to the way it heads (16 bearings), at the realism
   engine's sizes (src/world/rules.js REALM_SCALE): a rowing boat a few paces long; a sailing barge narrower than half
   its river; a cog four times a rowing boat; a great carrack twice a riverboat's length and longer than any house, with
   its castles fore and aft. Hulls lit on the side facing the light, decks planked, square sails across the masts. */
export const headOf = (dx, dy) => ((Math.round(Math.atan2(dy, dx)/(Math.PI/8)) % 16) + 16) % 16;
const VESSEL = {rowboat: {fb: 1.2, house: null, masts: [], sail: 0}, raft: {fb: 1.4, house: null, masts: [], sail: 0, flat: true},      // (raft: the ferry boat, the road scenes' own, iq-m5-216)
  riverboat: {fb: 1.6, house: [-.5, -.22, 2.6], masts: [.05], sail: .75}, cog: {fb: 2.4, house: [-.5, -.28, 3.2], masts: [.02], sail: .8, fore: [.3, .5, 1.6]},
  carrack: {fb: 3, house: [-.5, -.24, 4.2], masts: [.16, -.14], sail: .82, fore: [.28, .5, 2.4], sprit: true}};
export function vessel(kind, v, head, furl){      /* furl: the sails brailed up to their yards (a riverboat poled upstream, view/wakeart.js, iq-m5-335g) */
  return memo(`ves${kind}|${v % 6}|${head}${furl ? '|f' : ''}`, () => {
    const D = REALM_SCALE[kind], K = VESSEL[kind], L = D.len, B = D.beam, mast = D.mast || 0, a = head*Math.PI/8, ca = Math.cos(a), sa = Math.sin(a);
    const ext = Math.ceil(L/2 + B/2 + 2), w = ext*2*2 + 6, h = ext*2 + mast + 14, c = cv(w, h), g = c.getContext('2d'), ox = Math.round(w/2), oy = Math.round(ext + mast + 8);
    const Q = (u, s, z) => { const x = u*ca - s*sa, y = u*sa + s*ca; return [ox + x - y, oy + (x + y)/2 - z]; };
    const nrm = (u1, s1, u2, s2) => { const du = u2 - u1, ds = s2 - s1, l = Math.hypot(du, ds) || 1, nu = ds/l, ns = -du/l; return [nu*ca - ns*sa, nu*sa + ns*ca]; };     // the outward normal on the map (deck outline runs clockwise)
    const wood = [['#4a2e1a', '#6a4428', '#8a5a32', '#a87a4a'], ['#3a2a20', '#5a4232', '#7a5a42', '#9a7a5a'], ['#4e3a24', '#70543a', '#92704c', '#b08c62']][v % 3];
    const shade = (n, P) => { const k = n[0] - n[1]; return k < -.35 ? P[2] : k > .35 ? P[0] : P[1]; };
    // a turned solid: its outline on the ground (in u, s) raised from z0 to z1, the faces towards the viewer, then its top
    const solid = (pts, z0, z1, P, top, inset = 1) => { const lo = pts.map(([u, s]) => [u*inset, s*inset]);
      for (let i = 0; i < pts.length; i++){ const j = (i + 1) % pts.length, n = nrm(pts[i][0], pts[i][1], pts[j][0], pts[j][1]); if (n[0] + n[1] <= 0) continue;
        poly(g, [Q(lo[i][0], lo[i][1], z0), Q(lo[j][0], lo[j][1], z0), Q(pts[j][0], pts[j][1], z1), Q(pts[i][0], pts[i][1], z1)], shade(n, P)); }
      poly(g, pts.map(([u, s]) => Q(u, s, z1)), top); };
    const box = (u0, u1, s0, s1, z0, z1, P, top) => solid([[u0, s0], [u1, s0], [u1, s1], [u0, s1]].reverse(), z0, z1, P, top);
    const hull = K.flat ? [[-L/2, -B/2], [L/2, -B/2], [L/2, B/2], [-L/2, B/2]].reverse() : [[-L/2, B*.42], [-L/2, -B*.42], [L*.18, -B/2], [L/2, 0], [L*.18, B/2]].reverse();
    solid(hull, 0, K.fb, ['#2a1a10', wood[0], wood[1]], wood[2], K.flat ? 1 : .82);
    // the planking along the deck
    for (let s = -B/2 + 1; s < B/2 - .5; s += 1.2){ const [a1, b1] = Q(-L/2 + .6, s, K.fb), [a2, b2] = Q(L*.3, s, K.fb), N = Math.max(1, Math.round(Math.hypot(a2 - a1, b2 - b1))); g.fillStyle = wood[1]; for (let k = 0; k <= N; k += 2) g.fillRect(Math.round(a1 + (a2 - a1)*k/N), Math.round(b1 + (b2 - b1)*k/N), 1, 1); }
    if (kind === 'rowboat'){ g.fillStyle = wood[3]; for (const u of [-.8, .9]){ const [a1, b1] = Q(u, -B/2 + .3, K.fb), [a2, b2] = Q(u, B/2 - .3, K.fb); g.fillRect(Math.round(Math.min(a1, a2)), Math.round((b1 + b2)/2), Math.max(1, Math.round(Math.abs(a2 - a1))), 1); } }
    // the ferry boat as the road scenes draw it (view/propart.js ferryboat, iq-m5-216): a flat-bottomed scow, its planked
    // sides standing up round an open well (the floor a shade down inside the gunwale), the gunwale capped, its ends raked
    // as aprons, the rope post amidships on the upstream side with its iron ring
    if (kind === 'raft'){ const fl = [[-L/2 + .9, -B/2 + .7], [L/2 - .9, -B/2 + .7], [L/2 - .9, B/2 - .7], [-L/2 + .9, B/2 - .7]].reverse(); poly(g, fl.map(([u, s]) => Q(u, s, K.fb - .2)), wood[0]);
      for (let u = -L/2 + 1.4; u < L/2 - 1; u += 1.3){ const [a1, b1] = Q(u, -B/2 + .8, K.fb - .2), [a2, b2] = Q(u, B/2 - .8, K.fb - .2), N = Math.max(1, Math.round(Math.hypot(a2 - a1, b2 - b1))); g.fillStyle = wood[1]; for (let k = 0; k <= N; k += 2) g.fillRect(Math.round(a1 + (a2 - a1)*k/N), Math.round(b1 + (b2 - b1)*k/N), 1, 1); }
      for (const u of [-L/2, L/2]){ const [a1, b1] = Q(u, -B/2, K.fb), [a2, b2] = Q(u, B/2, K.fb), N = Math.max(1, Math.round(Math.hypot(a2 - a1, b2 - b1))); g.fillStyle = wood[3]; for (let k = 0; k <= N; k++) g.fillRect(Math.round(a1 + (a2 - a1)*k/N), Math.round(b1 + (b2 - b1)*k/N), 1, 1); }      // the aprons' lit edge
      const [pa, pb] = Q(0, -B/2 + .5, K.fb), [qa, qb] = Q(0, -B/2 + .5, K.fb + 3.4); g.fillStyle = wood[0]; g.fillRect(Math.round(pa), Math.round(qb), 1, Math.max(1, Math.round(pb - qb))); g.fillStyle = '#5c606c'; g.fillRect(Math.round(qa) - 1, Math.round(qb), 1, 1); g.fillRect(Math.round(qa) + 1, Math.round(qb), 1, 1); }
    // the stern castle or deckhouse, the fore castle, the bowsprit
    const P2 = [wood[0], wood[1], wood[2]];
    if (K.house){ const [u0, u1, hz] = K.house; box(L*u0 + .3, L*u1, -B*.42, B*.42, K.fb, K.fb + hz, P2, wood[3]);
      const [wa, wb] = Q(L*(u0 + u1)/2, B*.42, K.fb + hz*.55); g.fillStyle = '#e8c870'; g.fillRect(Math.round(wa), Math.round(wb), 1, 1); }
    if (K.fore){ const [u0, u1, hz] = K.fore; box(L*u0, L*u1*.8, -B*.3, B*.3, K.fb, K.fb + hz, P2, wood[3]); }
    if (kind === 'riverboat'){ for (const [u, s] of [[.12, -.25], [.22, .2], [.3, -.1]]){ const [ba, bb] = Q(L*u, B*s, K.fb + 1); g.fillStyle = ['#c8b48a', '#a89a6a', '#b0a080'][(v + Math.round(u*10)) % 3]; g.fillRect(Math.round(ba) - 1, Math.round(bb) - 1, 3, 2); } }
    outline(c, OUT);
    /* in the water, not on it: no hard line along her foot but the wet of the planks, her sides broken up in the water under
       her, and one still shadow on it away from the light, as the houses cast theirs */
    { const I = g.getImageData(0, 0, w, h), D0 = I.data, foot = []; for (let x = 0; x < w; x++){ let y = h - 1; while (y >= 0 && D0[(y*w + x)*4 + 3] < 128) y--; foot.push(y); if (y < 0) continue; const k = (y*w + x)*4; D0[k] = 20; D0[k + 1] = 38; D0[k + 2] = 52; D0[k + 3] = 150; } g.putImageData(I, 0, 0); g.globalCompositeOperation = 'destination-over';
      for (let x = 0; x < w; x++) if (foot[x] >= 0) for (let q = 1; q <= Math.round(K.fb); q++) if ((x + q*2) % 5 > q - 1){ g.fillStyle = `rgba(58,40,30,${(.42 - q*.09).toFixed(2)})`; g.fillRect(x, foot[x] + q, 1, 1); }      /* (drawlint: painted once into the vessel's kept picture) */
      const cast = (P, z) => { const X = z*.9, Y = z*.27; for (const f of [1, .5]) poly(g, P.map(([u, s]) => { const [a0, b0] = Q(u, s, 0); return [a0 + (X - Y)*f, b0 + (X + Y)*f/2]; }), 'rgba(8,20,32,.26)'); };
      cast(hull, K.fb + 1); if (K.house){ const [u0, u1, hz] = K.house; cast([[L*u0, -B*.42], [L*u1, -B*.42], [L*u1, B*.42], [L*u0, B*.42]].reverse(), K.fb + hz); } g.globalCompositeOperation = 'source-over'; }
    // masts, yards and square sails across the ship (drawn after the outline, so the rigging stays one pixel)
    const SAIL = v % 2 ? ['#f0e8d0', '#d0c4a4'] : ['#e8dcc0', '#c4b48c'], facing = ca + sa > 0;
    for (const mu of K.masts){ const u = L*mu, top = K.fb + mast*(mu === K.masts[0] ? 1 : .8), [m1, n1] = Q(u, 0, K.fb), [m2, n2] = Q(u, 0, top);
      g.fillStyle = '#2a1a10'; g.fillRect(Math.round(m1), Math.round(n2), 1, Math.round(n1 - n2));
      const sw = B*K.sail*.9, z1 = top - 1.5, z2 = K.fb + mast*.28 + 1, belly = 1.5, H = (s, t) => Q(u + belly*Math.sin(Math.PI*(.12 + t*.8)), s*sw*(1 + .1*Math.sin(Math.PI*t) - .08*t), z1 + (z2 - z1)*t + (t === 1 ? 1.4*(1 - s*s) : 0)), side = (a, b) => [H(a, 0), H((a + b)/2, 0), H(b, 0), H(b, .3), H(b, .65), H(b, 1), H((a + b)/2, 1), H(a, 1), H(a, .65), H(a, .3)];      /* (canvas full of wind: its foot and its sides curved, one half in its own shade) */
      const [ya, yb] = Q(u, -sw - .4, z1 + .4), [yc, yd] = Q(u, sw + .4, z1 + .4); g.fillStyle = '#3a2416'; const N = Math.max(1, Math.round(Math.hypot(yc - ya, yd - yb))); for (let k = 0; k <= N; k++) g.fillRect(Math.round(ya + (yc - ya)*k/N), Math.round(yb + (yd - yb)*k/N), 1, 1);
      if (furl){ g.fillStyle = SAIL[1]; for (let k = 0; k <= N; k++){ const fx = Math.round(ya + (yc - ya)*k/N), fy = Math.round(yb + (yd - yb)*k/N); g.fillRect(fx, fy + 1, 1, 1); if (k % 3) g.fillRect(fx, fy + 2, 1, 1); } g.fillStyle = ['#a03a2a', '#2a5a9a', '#e8b04a'][v % 3]; g.fillRect(Math.round(m2), Math.round(n2) - 2, 3, 2); continue; }      // brailed up: a roll of canvas along the yard
      poly(g, side(-1, 1), facing ? SAIL[0] : SAIL[1]); { const [l0] = H(-1, .5), [r0] = H(1, .5), dk = r0 > l0 ? 1 : -1; poly(g, side(...(dk > 0 ? [.25, 1] : [-1, -.25])), facing ? mix(SAIL[0], SAIL[1], .6) : mix(SAIL[1], '#000000', .1)); } const [s1, t1] = Q(u + belly*.5, 0, (z1 + z2)/2); g.fillStyle = facing ? SAIL[1] : mix(SAIL[1], '#000000', .15); g.fillRect(Math.round(s1), Math.round(t1) - 2, 1, 4);
      if (kind === 'carrack' && v % 3 === 0 && mu === K.masts[0]){ g.fillStyle = '#a03a2a'; g.fillRect(Math.round(s1) - 1, Math.round(t1) - 1, 3, 2); }
      g.fillStyle = ['#a03a2a', '#2a5a9a', '#e8b04a'][v % 3]; g.fillRect(Math.round(m2), Math.round(n2) - 2, 3, 2); }
    if (K.sprit){ const [b1, c1] = Q(L/2 - .5, 0, K.fb + 1), [b2, c2] = Q(L/2 + 4, 0, K.fb + 4); g.fillStyle = '#3a2416'; const N = Math.max(1, Math.round(Math.hypot(b2 - b1, c2 - c1))); for (let k = 0; k <= N; k++) g.fillRect(Math.round(b1 + (b2 - b1)*k/N), Math.round(c1 + (c2 - c1)*k/N), 1, 1); }
    const [px0, py0] = Q(-L*.3, 0, 0); return Object.assign(S(c, ox, oy), {stern: [Math.round(px0) - ox, Math.round(py0) - oy], deck: K.fb}); });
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
    outline(c, OUT);
    // its shadow on the water (iq-m5-216, no flat sprite on any surface): the deck laid down on the water's face a little to
    // the lower right of it (the one sun), under everything drawn, so the jetty stands on its piles rather than lying on the stream
    g.save(); g.globalCompositeOperation = 'destination-over'; poly(g, [at(0, -W/2, 0), at(len, -W/2, 0), at(len, W/2, 0), at(0, W/2, 0)].map(([a, b]) => [a + 2, b + 1]), 'rgba(20,16,34,.34)'); g.restore();
    const [ax, ay] = Q(0, 0, 0); return S(c, Math.round(ax), Math.round(ay)); });
}
/* the stage coach, seen from the isometric camera like the wagons and at the same scale (30 Oct: its old side view had
   horses half the size of a rider's): a lacquered body slung between four wheels, its windows lit at night and filled
   with passengers when full, luggage lashed on the roof rail, the coachman on the box and a pair of horses in harness.
   dir is the map direction it travels (as the wagon's) */
/* the ground under a vehicle (the user's point 17, 31 Oct: "horse carriages seem to fly along the paths"): its own
   shadow, baked into the sprite behind everything drawn, the footprint of the body, the wheels and the team on the ground
   cast a little to the lower right (the one sun), darker under the wheels where they bear on the road */
function vehicleShadow(g, Q, u0, u1, w, wheels){
  g.save(); g.globalCompositeOperation = 'destination-over';
  const sh = pts => pts.map(([x, y]) => [x + 1.6, y + .9]);
  g.globalAlpha = .26; poly(g, sh([Q(u0, -w, 0), Q(u1, -w, 0), Q(u1, w, 0), Q(u0, w, 0)]), '#140e08');
  g.globalAlpha = .4; for (const [u, s0] of wheels){ const [x, y] = Q(u, s0, 0); g.fillStyle = '#140e08'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); }
  g.restore(); }
/* a wheel's spokes: four, so the four frames of a turn join up (a quarter turn, 22.5 degrees a frame) */
function spokes(g, Q, u, s, r, fr, col, hub){ const a0 = (fr & 3)*Math.PI/8;
  for (let k = 0; k < 4; k++){ const a = a0 + k*Math.PI/2, [sx, sy] = Q(u + Math.cos(a)*r*.62, s, r + Math.sin(a)*r*.62); g.fillStyle = col; g.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
  const [hx, hy] = Q(u, s, r); g.fillStyle = hub; g.fillRect(Math.round(hx), Math.round(hy), 1, 1); }
export function coach(v, fr = 0, full = false, dir = 0){ return memo(`C${v % 3}|${fr & 3}|${full ? 1 : 0}|${dir}`, () => {
  const c = cv(52, 44), g = c.getContext('2d'), ox = 26, oy = 30, [d0, d1] = WAGON_DIRS[dir], n0 = -d1, n1 = d0, SC = REALM_SCALE.coach, L = SC.len/2, Wd = SC.beam/2;
  const Q = (u, s, z) => [ox + (u*d0 + s*n0) - (u*d1 + s*n1), oy + ((u*d0 + s*n0) + (u*d1 + s*n1))/2 - z], depth = (u, s) => (u*d0 + s*n0) + (u*d1 + s*n1), toward = d0 + d1 > 0, right = d0 - d1 > 0;
  const body = [['#5a1616', '#7a2420', '#9a3a2e'], ['#18324e', '#24486e', '#36608a'], ['#223e22', '#305830', '#467a44']][v % 3], trim = '#c8a050', nearS = (n0 + n1) > 0 ? Wd : -Wd;
  const wheel = (u, s, r, near) => { const pts = []; for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*2; pts.push(Q(u + Math.cos(a)*r, s, r + Math.sin(a)*r)); } poly(g, pts, near ? '#3a2416' : '#2a1a10');
    if (near) spokes(g, Q, u, s, r, fr, '#8a6a3a', trim); };
  // the body rides on its springs: a little up and down with the trot (the wheels and the team stay on the road)
  const bob = (fr & 1) ? .7 : 0, Qb = (u, s, z) => Q(u, s, z + bob);
  // the pair of horses in front, the far one first; the pole between them
  const horses = () => { const hs = [Wd*.55, -Wd*.55].sort((p, q) => depth(L + 7, p) - depth(L + 7, q));
    { const [a1, b1] = Q(L, 0, 3), [a2, b2] = Q(L + 7, 0, 5); g.fillStyle = '#3a2416'; for (let k = 0; k <= 8; k++) g.fillRect(Math.round(a1 + (a2 - a1)*k/8), Math.round(b1 + (b2 - b1)*k/8), 1, 1); }
    for (const s of hs){ const sp0 = horse(v + (s > 0 ? 1 : 3), fr, null, 'collar'), sp = right ? sp0 : flip(sp0), [hx, hy] = Q(L + 6.5, s, 0); g.drawImage(sp.c, Math.round(hx - sp.ax), Math.round(hy - sp.ay)); } };
  if (!toward) horses();
  for (const u of [-L + 1.2, L - 1.4]) wheel(u, -nearS, u < 0 ? 2.6 : 2.1, false);
  // the body: a box on its springs, the far faces hidden; the near faces lacquered with windows, a gilt line, the roof
  const z0 = 2.6, z1 = 10.5, faces = [[[-L, -Wd], [L, -Wd]], [[L, -Wd], [L, Wd]], [[L, Wd], [-L, Wd]], [[-L, Wd], [-L, -Wd]]].map(([p1, p2]) => ({p1, p2, mid: depth((p1[0] + p2[0])/2, (p1[1] + p2[1])/2)})).sort((a, b) => a.mid - b.mid).slice(2);
  for (const f of faces){ const mu = (f.p1[0] + f.p2[0])/2, ms = (f.p1[1] + f.p2[1])/2, lit = mu*d1 + ms*n1 > mu*d0 + ms*n0, side = Math.abs(f.p1[1] - f.p2[1]) < .01;
    poly(g, [Qb(f.p1[0], f.p1[1], z0), Qb(f.p2[0], f.p2[1], z0), Qb(f.p2[0], f.p2[1], z1), Qb(f.p1[0], f.p1[1], z1)], lit ? body[2] : body[1]);
    const ln = (z, col) => { const [a1, b1] = Qb(f.p1[0], f.p1[1], z), [a2, b2] = Qb(f.p2[0], f.p2[1], z), N = Math.max(1, Math.round(Math.abs(a2 - a1))); g.fillStyle = col; for (let k = 0; k <= N; k++) g.fillRect(Math.round(a1 + (a2 - a1)*k/N), Math.round(b1 + (b2 - b1)*k/N), 1, 1); };
    ln(z0 + 1.5, trim);
    const wins = side ? [-L*.5, L*.4] : [0]; for (const t of wins){ const u = side ? t : f.p1[0], s0 = side ? f.p1[1] : 0, [wa, wb] = Qb(u, s0, z1 - 4.5), sk = full && side; g.fillStyle = '#e8d8a0'; g.fillRect(Math.round(wa) - 1, Math.round(wb) - 1, 3, 3);
      if (sk){ g.fillStyle = (t < 0) ? '#f0d0b0' : '#e2b890'; g.fillRect(Math.round(wa), Math.round(wb), 1, 2); g.fillStyle = '#3a2416'; g.fillRect(Math.round(wa), Math.round(wb) - 1, 1, 1); } } }
  poly(g, [Qb(-L, -Wd, z1), Qb(L, -Wd, z1), Qb(L, Wd, z1), Qb(-L, Wd, z1)], body[0]);
  // luggage on the roof rail, the coachman on his box at the front
  const bags = [[-L*.5, -Wd*.4, '#8a6a3a'], [-L*.1, Wd*.3, '#6a4a2a'], [-L*.55, Wd*.45, '#a08a5a']].map(([u, s, col]) => ({u, s, col, d: depth(u, s)})).sort((a, b) => a.d - b.d);
  for (const b of bags){ const [a, bb] = Qb(b.u, b.s, z1); g.fillStyle = b.col; g.fillRect(Math.round(a) - 1, Math.round(bb) - 2, 3, 2); g.fillStyle = mix(b.col, '#ffffff', .25); g.fillRect(Math.round(a) - 1, Math.round(bb) - 2, 3, 1); }
  { const p = person('carter|||' + (v + 2), 'sit', 'r', 0), sp = right ? p : flip(p), [dx, dy] = Qb(L - .6, 0, z1 - 1.5); g.drawImage(sp.c, Math.round(dx - sp.ax), Math.round(dy - sp.ay)); }
  for (const u of [-L + 1.2, L - 1.4]) wheel(u, nearS, u < 0 ? 2.6 : 2.1, true);
  if (toward) horses();
  outline(c, OUT);
  vehicleShadow(g, Q, -L - .4, L + 9, Wd + .6, [[-L + 1.2, nearS], [L - 1.4, nearS], [-L + 1.2, -nearS], [L - 1.4, -nearS]]);
  const lp = Q(L, nearS, z1 - 2 + bob); return Object.assign(S(c, ox, oy), {lamp: [Math.round(lp[0]) - ox, Math.round(lp[1]) - oy]}); }); }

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
      // iq-m5-066: the new callings on the map
      case 'paladin': return Object.assign(base, {head: 'helm', hc: ['#fff6dc', '#e8c870', '#a88a40'], plume: '#fff4c8', body: ['#f4f0e4', '#cfc6b0', '#8e8670'], tab: own ? c1 : '#f4ecd0', trim: '#e8c040', legs: [STEEL[1], STEEL[2], '#4a5060'], boots: '#5a4a30', cloak: tones(own ? mix(c1, '#ffffff', .3) : '#e8dcc0'), hold: 'mace', shield: ['#f4ecd0', '#e8b030']});
      case 'berserker': return Object.assign(base, {head: 'hair', hair: v % 2 ? '#b8441c' : '#d8a050', body: tones('#7a5638'), cloak: tones('#8a6a48'), trim: '#c8382a', legs: tones('#4a3a2a'), boots: '#3a2618', hold: 'axe', beard: v % 3 ? (v % 2 ? '#b8441c' : '#d8a050') : null, tab: own ? c1 : null});
      case 'rogue': return Object.assign(base, {head: 'hood', hc: tones('#3a3a46'), body: tones('#4a4a56'), cloak: tones(own ? mix(c1, '#000000', .4) : '#2a2a34'), trim: '#9a9aaa', legs: tones('#3a3440'), boots: '#1e1a20', hold: 'blade'});
      case 'warlock': return Object.assign(base, {head: 'hood', hc: tones('#2a4a2a'), body: tones('#2e3a2a'), robe: true, trim: '#8ad060', hold: 'staff', gem: '#9af07a'});
      case 'bard': return Object.assign(base, {head: 'hat', hc: tones(own ? c1 : '#8a2a5a'), plume: '#f0e0a0', body: tones(own ? c1 : '#a8386a'), trim: own ? c2 : '#e8c860', legs: tones('#5a3a4a'), boots: '#3a2618', hold: 'lute'});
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
  const o = opt || {}, L0 = look(name), wet = o.rain && (L0.head === 'hair' || L0.head === 'hat'), key = `P${name}|${pose}|${face}|${fr}|${o.hold || ''}|${o.flag ? o.flag.join('') : ''}|${wet ? 1 : 0}|${o.kit || ''}|${o.cloak || ''}`;      // (o.kit: a pack and bedroll on the road, view/travelkit.js mapKit, iq-m5-209)
  return memo(key, () => {
    const L = Object.assign({}, L0), W = 22, H = 28, ax = 10, ay = 25, c = cv(W, H), g = c.getContext('2d');
    if (o.hold) L.hold = o.hold; if (o.flag){ L.hold = 'banner'; L.flag = o.flag; }
    if (o.cloak) L.cloak = tones(o.cloak);      // a whole set's colour on the cloak (iq-m5-305)
    if (wet){ L.head = 'hood'; L.hc = L.cloak || tones(mix(L.body[1], '#3a3a40', .4)); }
    const R = (x, y, w, h, col) => { if (!col) return; g.fillStyle = col; g.fillRect(x, y, w, h); };
    const sit = pose === 'sit', walk = pose === 'walk', b = walk && (fr & 1) ? 1 : 0, Y = ay - b + (sit ? 2 : 0), hand = [];
    const lc = L.robe ? L.body : L.legs;
    if (face === 'r'){
      // behind the body: the cloak, the pack, the quiver
      if (o.kit) mapKit(R, o.kit, 'r', ax, Y, true);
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
      if (o.kit && !back) mapKit(R, o.kit, 'f', ax, Y, true);      // (the roll's ends past the shoulders)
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
      if (o.kit && back) mapKit(R, o.kit, 'b', ax, Y, false);      // (the pack and its roll on the back)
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
  if (h === 'axe'){ R(px2, hy - 3, 1, 4, wood); R(px2 + (side ? 1 : -1), hy - 3, 1, 2, STEEL[1]); R(px2 + (side ? 2 : -2), hy - 3, 1, 2, STEEL[0]); return; }
  if (h === 'lute'){ R(px2 - 1, hy, 2, 2, '#a86a3a'); R(px2, hy - 3, 1, 3, '#6a4422'); R(px2 - 1, hy + 1, 1, 1, '#3a2416'); return; }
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
  if (h === 'banner'){ const [c1, c2] = L.flag, dir = side ? -1 : face === 'b' ? 1 : -1, wave = fr & 1, big = L.flag[2] === 's', fw = big ? 8 : 6, fh = big ? 6 : 5;      // ('s': the Company's own standard, a size up with a gilt fringe, Treasury II)
    R(x, top - 1, 1, 1, '#e8c860');
    if (L.flag[2] === 'p'){ // a pennant: a long tapering tongue of cloth, the guild's blue over the squad's colours
      for (let i = 1; i <= 8; i++){ const xx = x + dir*i, hh = Math.max(1, 5 - Math.floor(i*4/8)), dy = (i > 3 && ((i + wave) & 1)) ? 1 : 0;
        R(xx, top + dy - 1, 1, hh + 2, OUT); const pa = armsOf(L.flag), g0 = L.flag[4] || GUILD[0], g1 = L.flag[5] || GUILD[1];
        if (pa && i <= 3){ for (let j = 0; j < hh; j++) R(xx, top + dy + j, 1, 1, toneAt(pa, i - 1, j, 3, 5) ? g1 : g0); continue; }      // the guild's banner at the hoist, the squad's colours down the tongue (iq-m5-066e)
        R(xx, top + dy, 1, hh, g0); if (hh > 2) R(xx, top + dy + hh - 2, 1, 2, c1); else R(xx, top + dy + hh - 1, 1, 1, c1); if (i === 2) R(xx, top + dy + 1, 1, 1, c2); }
      R(x + dir*9, top + 1 + wave, 1, 1, OUT); return; }
    // the cloth streams back from the pole, its free edge rippling and cut in a swallowtail; a band in the second colour
    const arms = armsOf(L.flag);      // the guild's design: each pixel in the colour its division and emblem give it
    for (let i = 1; i <= fw; i++){ const xx = x + dir*i, dy = (i > 2 && ((i + wave) & 1)) ? 1 : 0, tail = i === fw;
      R(xx, top + dy - 1, 1, fh + 2, OUT);
      if (arms){ const rows = big ? fh - 1 : fh; for (let j = 0; j < rows; j++){ const cc = toneAt(arms, i - 1, j, fw, rows) ? c2 : c1; R(xx, top + dy + j, 1, 1, i === 1 ? mix(cc, '#ffffff', .2) : i === fw ? mix(cc, '#1a1028', .2) : cc); } }
      else { R(xx, top + dy, 1, fh, i === 1 ? mix(c1, '#ffffff', .2) : c1); R(xx, top + dy + 2, 1, big ? 2 : 1, c2); }
      if (big) R(xx, top + dy + fh - 1, 1, 1, '#e8c860'); if (tail) R(xx, top + dy + 2, 1, 1, OUT); }
    R(x + dir*(fw + 1), top + 1 + ((fw + 1 + wave) & 1), 1, fh - 2, OUT); }
}

/* a horse, side on and heading right, walking (frames 0-3); with a rider (a look name) in the saddle, the saddlecloth in
   the rider's first colour; tack: 'collar' for one in harness */
const HORSE = [['#a46c3c', '#7c4a28', '#563220', '#2a1a12'], ['#4c4444', '#302a2a', '#1e1818', '#121010'], ['#d4d0ca', '#aaa6a0', '#7c7872', '#5a5650'],
  ['#ba7a40', '#96582a', '#6e3e1c', '#5a2e14'], ['#caa86c', '#a2844e', '#7a6034', '#3a2a1a']];
export function horse(v, fr, rider, tack, flag){
  return memo(`h${v}|${fr}|${rider || ''}|${tack || ''}|${flag ? flag.join('') : ''}`, () => {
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
    if (rider){ R(ax + 3, ay - 10, 2, 1, '#2a1a10'); const L = look(rider);
      // a rider carrying the guild's standard (the Company's lead on a colt, iq-m5-056): the pole up from the hand, the
      // cloth streaming back over the horse's quarters with a band in the second colour and a swallowtail
      if (flag){ const wv = fr & 1; R(ax + 2, ay - 23, 1, 15, '#5a3a20'); R(ax + 2, ay - 24, 1, 1, '#e8c860');
        const fa = armsOf(flag);
        for (let i = 1; i <= 6; i++){ const dy = i > 2 && ((i + wv) & 1) ? 1 : 0, xx = ax + 2 - i; R(xx, ay - 23 + dy, 1, 6, OUT);
          if (fa) for (let j = 0; j < 4; j++) R(xx, ay - 22 + dy + j, 1, 1, toneAt(fa, i - 1, j, 6, 4) ? flag[1] : flag[0]);      // the guild's design (iq-m5-066e)
          else { R(xx, ay - 22 + dy, 1, 4, flag[0]); R(xx, ay - 20 + dy, 1, 1, flag[1]); } if (i === 6) R(xx, ay - 20 + dy, 1, 1, OUT); }
        top = ay - 24; }
      else if (L.hold === 'spear'){ R(ax + 2, ay - 20, 1, 13, '#5a3a20'); R(ax + 2, ay - 22, 1, 2, STEEL[0]); R(ax + 1, ay - 19, 1, 2, L.trim || L.body[1]); R(ax, ay - 19, 1, 1, L.trim || L.body[1]); top = ay - 22; } }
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
/* a farmstead's beasts in its yard (iq-m5-145, iq-m5-087's proposal): a cow (frame 0 head up, 1 grazing), red, dun or
   pied black and white by v; a hen (frame 0 standing, 1 pecking), brown or white by v; drawn facing right, flipped by
   the map */
const COW = [['#b07a50', '#8a5a38', '#5e3c24'], ['#d8c49c', '#b8a07a', '#8a7454'], ['#3a3438', '#262226', '#161214']];
export function cow(v, fr){
  return memo(`cw${v % 3}|${fr}`, () => {
    const c = cv(12, 9), g = c.getContext('2d'), ax = 5, ay = 8, C = COW[v % 3], pied = v % 3 === 2, R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    for (const [lx, col] of [[ax - 3, C[2]], [ax - 2, C[1]], [ax + 2, C[2]], [ax + 3, C[1]]]){ R(lx, ay - 2, 1, 2, col); R(lx, ay - 1, 1, 1, '#1a1210'); }      // the legs, the far ones darker
    R(ax - 4, ay - 6, 8, 4, C[1]); R(ax - 4, ay - 6, 8, 1, C[0]); R(ax - 3, ay - 3, 6, 1, C[2]);      // the body, lit along its back
    if (pied){ R(ax - 2, ay - 5, 3, 2, '#e8e4dc'); R(ax + 2, ay - 6, 1, 2, '#e8e4dc'); }
    R(ax - 5, ay - 6, 1, 3, C[2]);      // the tail
    const hy = fr === 1 ? ay - 3 : ay - 6; R(ax + 4, hy, 2, 3, C[1]); R(ax + 6, hy + 1, 1, 2, pied ? '#e8e4dc' : C[0]); R(ax + 4, hy - 1, 1, 1, '#e8dcc0');      // the head, its muzzle, a horn
    R(ax + 1, ay - 2, 1, 1, '#e8b0a0');      // the udder
    outline(c, OUT); return S(c, ax, ay); });
}
export function hen(v, fr){
  return memo(`hn${v % 2}|${fr}`, () => { const c = cv(6, 6), g = c.getContext('2d'), ax = 2, ay = 5, W = v % 2 ? ['#f2eee4', '#cfc8b8'] : ['#b86a3a', '#8a4a26'], R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(ax - 1, ay - 3, 3, 2, W[1]); R(ax - 1, ay - 3, 2, 1, W[0]); R(ax, ay - 1, 1, 1, '#d8a030');
    const hy = fr ? ay - 2 : ay - 4; R(ax + 2, hy, 1, 2, W[0]); R(ax + 2, hy - 1, 1, 1, '#d83a2a'); R(ax + 3, hy + 1, 1, 1, '#e8b030');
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
    const depth = (u, s) => (u*d0 + s*n0) + (u*d1 + s*n1), covered = v % 3 !== 2, L = REALM_SCALE.wagon.len/2, Wd = REALM_SCALE.wagon.beam/2, toward = d0 + d1 > 0, right = d0 - d1 > 0;
    const wheel = (u, s, near) => { const pts = []; for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*2; pts.push(Q(u + Math.cos(a)*2.6, s, 2.6 + Math.sin(a)*2.6)); } poly(g, pts, near ? '#3a2416' : '#2a1a10');
      if (near) spokes(g, Q, u, s, 2.6, fr, '#8a6a3a', '#b08a52'); };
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
    vehicleShadow(g, Q, -L - .4, L + 9.5, Wd + .5, [[-3.2, nearS], [3.2, nearS], [-3.2, -nearS], [3.2, -nearS]]);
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
/* a hero asleep by the fire for the night (iq-m5-144, the user's point 10: sleepers lie properly in bedrolls): the roll
   in one of four cloths (green, red, ochre, blue: the bedrolls' own colours in the scenes), laid out flat and lit from
   the upper left (its lit top, its body, its shaded near side), its rolled end under the head as a pillow, the blanket
   flap turned back at the chest, the sleeper's head and hair on it and a hand on the blanket; no bandage (the wounded
   keep lying()). v: the cloth. Drawn like lying(): an 18 x 9 sprite with its coloured outline, set on the ground */
const ROLL = ['#6eaa56', '#d0584c', '#d8ae54', '#5e8ccc'];
export function sleeping(name, v){
  return memo(`zz${name}|${v & 3}`, () => { const c = cv(18, 9), g = c.getContext('2d'), ax = 8, ay = 7, L = look(name), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const base = ROLL[v & 3], lt = mix(base, '#fff2d0', .32), dk = mix(base, '#1a1030', .38), fold = mix(base, '#fff2d0', .55);
    R(ax - 6, ay - 3, 14, 3, base); R(ax - 6, ay - 3, 14, 1, lt); R(ax - 6, ay - 1, 14, 1, dk); R(ax + 7, ay - 3, 1, 3, dk);      // the roll laid out: lit top, body, shaded near edge and foot
    R(ax - 8, ay - 4, 3, 3, mix(base, '#2a1c12', .25)); R(ax - 8, ay - 4, 3, 1, lt); R(ax - 8, ay - 2, 3, 1, dk);                  // its rolled end, a pillow
    R(ax - 7, ay - 6, 3, 2, L.hair); R(ax - 7, ay - 5, 3, 2, L.skin); R(ax - 7, ay - 6, 1, 3, L.hair); R(ax - 5, ay - 4, 1, 1, mix(L.skin, '#2a1408', .5));      // the head on it: hair, a cheek, a closed eye
    R(ax - 4, ay - 4, 2, 2, fold); R(ax - 4, ay - 3, 2, 1, mix(base, '#fff2d0', .2));                                                // the blanket turned back at the chest
    R(ax - 2, ay - 4, 1, 1, L.skin);                                                                                                 // a hand on the blanket
    R(ax - 1, ay - 4, 8, 1, mix(base, '#fff2d0', .12)); R(ax + 2, ay - 4, 3, 1, lt);                                                 // the body's rise under it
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
/* ---------------------------------------------------------------- the country's lushness (iq-m5-195)
   What the open land between the places was missing (the user's lushness pass, agreed 27 Oct): the fields' bounds standing
   up out of the ground (hedgerows in the lowland, drystone walls in the uplands and the north, wattle hurdles in the fen),
   windmills out on the rises, wells in the farmyards, ruins in the open country (a broken tower, a roofless chapel, a ring
   of standing stones, a tumbled wall, a cairn on the tops) and the wild things (deer, hares, herons). Every one a lit solid:
   its faces to the light pale, the far faces dark, an outline in the map's own dark (not on the thin parts), and the cast
   and contact shadows the map lays under everything that stands (view/realmmap.js shadowOf). Sizes from REALM_SCALE.lush
   (src/world/rules.js), against a person 9 pixels tall. */
const LUSH = REALM_SCALE.lush || {};
// a hedge's leaves by the map's month (REALM_SEASON's leaf): summer's deep green, spring's fresh green and first leaves,
// autumn's russet and gold, winter's bare twigs (hawthorn and blackthorn without their leaves)
const HEDGE = {summer: [PAL.leaf[1]], fresh: [PAL.leaf[11]], bud: [PAL.leaf[14], PAL.leaf[1]], turn: [PAL.leaf[1], PAL.leaf[10]], autumn: [PAL.leaf[10], PAL.leaf[7]], fall: [PAL.leaf[10], ['#3a2e26', '#54443a', '#6e5c4c', '#8a7660']],
  bare: [['#2e2622', '#463a32', '#5e4e42', '#786654']]};
const WALLSTONE = {grey: STONE.stone, dark: STONE.dark, moss: STONE.moss, frost: STONE.frost};
/* a run's outline: the map's dark along its foot, a deep shade of what it wraps along its top, nothing at its two ends, so
   the pieces of a run join with no seam (the selective outline of the pixel-world-design rules) */
function runOutline(c, top){
  const g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, op = new Uint8Array(w*h), T = rgbOf(top), O = rgbOf(OUT);
  for (let i = 0; i < w*h; i++) op[i] = d[i*4 + 3] > 60 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const i = y*w + x; if (op[i]) continue; const below = y < h - 1 && op[i + w], above = y > 0 && op[i - w]; if (!below && !above) continue;
    const col = above ? O : T; d[i*4] = col[0]; d[i*4 + 1] = col[1]; d[i*4 + 2] = col[2]; d[i*4 + 3] = 255; }
  g.putImageData(im, 0, 0); return c;
}
/* a run of a field's bound, len map pixels along the map's x (axis 0) or y (axis 1), anchored at its middle on the ground:
   kind hedge (leaf: the month's look; bloom: the hawthorn in flower), wall (look grey, dark, moss, frost: drystone with
   its cope stones on edge; tumbled: a stretch fallen low, its stones in the grass), wattle (woven hurdles between posts);
   snow lying on its top where snow lies on the land */
export function bound(kind, axis, v, o = {}){
  const len = o.len || 8, leaf = o.leaf || 'summer', snow = !!o.snow, bloom = !!o.bloom, look = o.look || 'grey', tumbled = !!o.tumbled;
  return memo(`~bd${kind}|${axis}|${v % 6}|${len}|${kind === 'hedge' ? leaf + (bloom ? 'b' : '') : kind === 'wall' ? look + (tumbled ? 't' : '') : ''}|${snow ? 1 : 0}`, () => {
    const H = kind === 'hedge' ? (LUSH.hedge || [4, 5.5])[1] : kind === 'wall' ? LUSH.wall || 3 : LUSH.wattle || 3.5, r = rnd(v*7919 + axis*31 + len*7 + kind.length);
    const w = len + 8, h = Math.ceil(len/2 + H + 8), c = cv(w, h), g = c.getContext('2d'), ox = axis ? len + 4 : 4, oy = Math.ceil(H + 4), Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    const at = (t, s, z) => axis ? Q(s, t, z) : Q(t, s, z), mid = at(len/2, 0, 0);
    if (kind === 'hedge'){ // a mounded row of clumps: the dark mass, then the lit tops towards the light, flecks of light on the crown
      const pals = HEDGE[leaf] || HEDGE.summer, bare = leaf === 'bare', cl = [];
      for (let t = -.3; t < len + .3; t += .9){ const hz = H*(.62 + r()*.38), rr = (bare ? 1.4 : 1.8) + r()*.6, P = pals[Math.floor(r()*pals.length)]; cl.push({t, hz, rr, P}); }
      for (const q of cl){ const [a, b] = at(q.t, 0, q.hz*.5); disc(g, a, b, q.rr, q.P[0]); }
      for (const q of cl){ const [a, b] = at(q.t, 0, q.hz*.5); disc(g, a - .7, b - .9, q.rr - .6, q.P[1]); }
      for (const q of cl){ if (q.rr < 1.9) continue; const [a, b] = at(q.t, 0, q.hz*.5); disc(g, a - 1.1, b - 1.5, q.rr - 1.3, q.P[2]); }
      for (const q of cl){ const [a, b] = at(q.t, 0, q.hz*.5); if (r() < .7) px(g, Math.round(a - 1.2), Math.round(b - q.rr + .2), q.P[3]); if (bare && r() < .8) px(g, Math.round(a + (r() - .5)*3), Math.round(b + (r() - .5)*2), q.P[0]); }
      if (bloom) for (const q of cl){ if (r() < .75){ const [a, b] = at(q.t, 0, q.hz*.5); px(g, Math.round(a - 1 + r()*2), Math.round(b - q.rr + r()*1.5), r() < .7 ? '#fbf6ee' : '#f2d8e0'); } }
      runOutline(c, pals[0][0]); }
    else if (kind === 'wall'){ // drystone: a low box of stone, the long face to the light paler, its stones in courses, cope stones on edge
      const P = WALLSTONE[look] || WALLSTONE.grey, hs = []; for (let t = 0; t < len; t++) hs.push(tumbled && t > len*.25 && t < len*.8 ? 1 : H - (r() < .2 ? 1 : 0));
      for (let t = 0; t < len; t++){ const x = axis ? -.6 : t, y = axis ? t : -.6; boxQ(g, Q, x, y, axis ? 1.2 : 1, axis ? 1 : 1.2, 0, hs[t], [P[0], P[1], P[2]], P[3]); }
      for (let t = 0; t < len; t++) for (let z = .8; z < hs[t] - .3; z += 1.1){ if (r() < .45){ const [a, b] = at(t + .5 + (z % 2 ? .4 : 0), .6, z); px(g, Math.round(a), Math.round(b), P[0]); } }      // the joints between the stones
      for (let t = 0; t < len; t += 1){ const [a, b] = at(t + .5, 0, hs[t] + .6); if (hs[t] > 1) px(g, Math.round(a), Math.round(b), (t & 1) ? P[4] : P[2]); }      // the cope stones
      if (tumbled) for (let k = 0; k < 6; k++){ const [a, b] = at(len*.3 + r()*len*.5, .8 + r()*1.6, 0); px(g, Math.round(a), Math.round(b), P[r() < .5 ? 2 : 1]); }
      if (look === 'moss') for (let k = 0; k < len; k++){ const [a, b] = at(r()*len, 0, hs[0]); if (r() < .5) px(g, Math.round(a), Math.round(b), '#5e7a3a'); }
      runOutline(c, P[0]); }
    else { // wattle: hazel hurdles woven between stakes, the weave lit along its top (thin: no outline)
      const Wd = ['#3a2818', '#5e4428', '#8a6a40', '#a8865a'];
      for (let row = 0; row < 3; row++){ const z = .9 + row*.85; for (let t = 0; t < len; t += .5){ const [a, b] = at(t, 0, z); px(g, Math.round(a), Math.round(b), ((Math.floor(t*2) + row) & 1) ? Wd[row === 2 ? 3 : 2] : Wd[1]); } }
      for (let t = 0; t <= len + .01; t += len/3){ const [a, b] = at(t, 0, 0); g.fillStyle = Wd[0]; g.fillRect(Math.round(a), Math.round(b - H - .5), 1, Math.round(H + 1)); px(g, Math.round(a), Math.round(b - H - .5), Wd[3]); } }
    if (snow){ // snow along the top: the topmost pixel of each column, now and then the one under it
      const im = g.getImageData(0, 0, w, h), D = im.data; for (let x = 0; x < w; x++) for (let y = 0; y < h; y++){ const i = (y*w + x)*4; if (D[i + 3] < 200) continue; if (D[i] + D[i + 1] + D[i + 2] < 90 && y > 0 && D[i - w*4 + 3] < 200 && kind !== 'wattle') continue;
        const set = (k, col) => { D[k] = col[0]; D[k + 1] = col[1]; D[k + 2] = col[2]; }; set(i, [242, 245, 251]); if (hh(x, v) < .45 && y + 1 < h && D[i + w*4 + 3] > 200) set(i + w*4, [216, 223, 238]); break; }
      g.putImageData(im, 0, 0); }
    return Object.assign(S(c, Math.round(mid[0]), Math.round(mid[1])), {run: true}); });
}
/* a tower mill out on a rise (the country's own, not a village's): a round tapering tower, whitewashed in the lowland,
   of stone in the north, tarred black in the fen, its stone foot, door and windows, a boat-shaped cap; the sails turn and
   are drawn live by the map at hub (screen pixels from the anchor) */
const MILLWALL = {white: ['#9a8c76', '#cfc3aa', '#ece4d0'], stone: ['#5e5864', '#7e7884', '#a09aa6'], tar: ['#1e1a18', '#2e2a26', '#46403a']};
export function towerMill(v, look = 'white', snow = 0){
  return memo(`~tm${v % 4}|${look}|${snow ? 1 : 0}`, () => {
    const Hm = (LUSH.mill || 22) - 4, R0 = 3.8, R1 = 2.6, c = cv(16, Hm + 12), g = c.getContext('2d'), ax = 8, ay = Hm + 8, W = MILLWALL[look] || MILLWALL.white, base = STONE.stone, cap = look === 'tar' ? PAL.roofs.dark : PAL.roofs.brown;
    for (let z = 0; z <= Hm; z += .5){ const rr = R0 + (R1 - R0)*z/Hm; for (let sx = -Math.floor(rr); sx <= Math.floor(rr); sx++){ const u = sx/rr, y = Math.round(ay - z + Math.sqrt(Math.max(0, 1 - u*u))*rr*.45);
      const P = z < 2.5 ? [base[0], base[1], base[3]] : W, tone = u < -.3 ? 2 : u < .45 ? 1 : 0; px(g, ax + sx, y, z < 2.5 && ((sx + Math.floor(z)) & 1) ? P[Math.max(0, tone - 1)] : P[tone]); } }
    // the door at the foot facing the viewer, a window halfway up and one under the cap, a stage's rail round the waist
    g.fillStyle = '#1a1414'; g.fillRect(ax - 1, ay - 3, 2, 3); g.fillRect(ax - 2, ay - Math.round(Hm*.55), 1, 2); g.fillRect(ax, ay - Hm + 3, 1, 2);
    for (let sx = -4; sx <= 4; sx++) px(g, ax + sx, ay - Math.round(Hm*.35) + Math.round(Math.sqrt(Math.max(0, 1 - (sx/4.4)**2))*2), sx < 0 ? '#7a5432' : '#4a3220');
    // the cap: a boat-shaped hood over the top, lit on its left, its ridge along the sails' axle
    for (let k = 0; k < 4; k++){ const rr = R1 + .8 - k*.7, y = ay - Hm - k; for (let sx = -Math.round(rr); sx <= Math.round(rr); sx++) px(g, ax + sx, y, sx < -rr*.3 ? cap[3] : sx < rr*.4 ? cap[2] : cap[1]); }
    px(g, ax, ay - Hm - 4, cap[3]); if (snow) for (let sx = -2; sx <= 1; sx++) px(g, ax + sx, ay - Hm - 3 + (sx === -2 || sx === 1 ? 1 : 0), '#f2f5fb');
    outline(c, OUT); return Object.assign(S(c, ax, ay), {hub: [1, -Hm - 1]}); });
}
/* ruins out in the open country: tower a broken round tower; chapel a roofless chapel, its gable end standing with its
   window, the side wall with another, the near walls fallen to their footings; ring standing stones in a circle, one
   fallen; wall a tumbled stretch of an old field or boundary wall with its fallen blocks; cairn a heap of stones on the tops.
   pk the stone (stone, dark, moss, sand, frost) */
export function ruin(kind, v, pk = 'stone'){
  return memo(`~ru${kind}|${v % 5}|${pk}`, () => {
    const hs = (n, lo, hi, s) => { const a = Array.from({length: n}, (_, i) => lo + (hi - lo)*hh(i + s, v)); return a.map((q, i) => Math.round((q + (a[i - 1] ?? q) + (a[i + 1] ?? q))/3)); };
    if (kind === 'tower') return roundTower(3, 13 + (v % 3)*2, pk, v % 5);
    if (kind === 'chapel'){ const L = 11, D = 7, gable = Array.from({length: D}, (_, i) => Math.round(7 + (1 - Math.abs(i - (D - 1)/2)/((D - 1)/2))*4 - (i === D - 1 ? 3 : 0)));
      return compose([
        {s: ruinWall(D, gable, pk, 1, [[2.2, 4.6, 4, 8]], v), x: -L/2, y: -D/2},                                   // the gable end with its window, the east end
        {s: ruinWall(L, hs(L, 3, 8, 3).map((h, i) => i > L - 3 ? Math.min(h, 3) : h), pk, 0, [[4, 5.5, 3, 6]], v + 1), x: -L/2 + 2, y: -D/2},     // the far side wall
        {s: ruinWall(D, hs(D, 0, 3, 11), pk, 1, [], v + 2), x: L/2 - 2, y: -D/2},                                  // the west end, fallen low
        {s: ruinWall(L, hs(L, 0, 2, 17).map((h, i) => i > 3 && i < 6 ? 0 : h), pk, 0, [], v + 3), x: -L/2 + 2, y: D/2 - 2},     // the near wall to its footings, the door's gap
        {s: menhir(5, v + 4, true), x: L/2 + 2, y: D/2 + 1}]); }
    if (kind === 'ring'){ const n = 7 + (v % 3), R = 5.5, parts = [];
      for (let k = 0; k < n; k++){ const a = k/n*Math.PI*2 + v, fallen = k === (v % n); parts.push({s: menhir(4 + Math.round(hh(k, v)*3), v*7 + k, fallen), x: Math.cos(a)*R, y: Math.sin(a)*R*.95}); }
      parts.sort((p, q) => (p.x + p.y) - (q.x + q.y)); return compose(parts); }
    if (kind === 'wall'){ const L = 12, ax = v & 1;
      return compose([{s: ruinWall(L, hs(L, 0, 6, 5).map((h, i) => i > 4 && i < 7 ? 0 : h), pk, ax, [], v), x: ax ? 0 : -L/2, y: ax ? -L/2 : 0},
        {s: sbox(2, 2, 1, pk, v + 1, 20), x: ax ? 2.5 : -1, y: ax ? 0 : 2.5}, {s: sbox(1, 2, 1, pk, v + 2, 20), x: ax ? 3 : 1.5, y: ax ? -3 : 3.5}]); }
    // a cairn: courses of stones stepping in, a capstone
    return compose([{s: sbox(5, 5, 2, pk, v, 8), x: -2.5, y: -2.5}, {s: sbox(4, 4, 2, pk, v + 1, 8), x: -2, y: -2, z: 2}, {s: sbox(3, 3, 2, pk, v + 2, 8), x: -1.5, y: -1.5, z: 4},
      {s: sbox(2, 2, 2, pk, v + 3, 8), x: -1, y: -1, z: 6}, {s: sbox(1, 1, 1, pk, v + 4, 0), x: -.5, y: -.5, z: 8}]);
  });
}
/* the wild things, facing right (the map flips them): a red deer (frame 0 head up, 1 grazing; a stag with his antlers one
   in three), a hare (0 sat up, ears tall; 1 crouched), a heron (0 standing tall, 1 hunched to the water); v picks the coat */
export function deer(v, fr){
  return memo(`~dr${v % 3}|${fr}`, () => { const c = cv(12, 11), g = c.getContext('2d'), ax = 5, ay = 10, C = ['#b07a4a', '#8a5a36', '#5e3c24'], R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, stag = v % 3 === 0;
    for (const [lx, col] of [[ax - 3, C[2]], [ax - 2, C[1]], [ax + 2, C[2]], [ax + 3, C[1]]]) R(lx, ay - 3, 1, 3, col);      // the legs, slender, the far ones darker
    R(ax - 4, ay - 6, 8, 3, C[1]); R(ax - 4, ay - 6, 8, 1, C[0]); R(ax - 3, ay - 4, 6, 1, C[2]); R(ax - 4, ay - 6, 1, 2, '#e8d8bc');      // the body lit along its back, the pale rump
    if (fr === 1){ R(ax + 4, ay - 5, 1, 2, C[1]); R(ax + 5, ay - 3, 2, 2, C[1]); R(ax + 6, ay - 2, 1, 1, '#2a1a10'); }      // grazing: the neck down, the muzzle in the grass
    else { R(ax + 3, ay - 8, 2, 3, C[1]); R(ax + 3, ay - 8, 1, 3, C[0]); R(ax + 4, ay - 9, 3, 2, C[1]); R(ax + 6, ay - 8, 1, 1, '#2a1a10'); R(ax + 4, ay - 10, 1, 1, C[2]);      // the neck up, the head turned to look, an ear
      if (stag){ R(ax + 3, ay - 10, 1, 1, '#d8c8a8'); R(ax + 2, ay - 11, 1, 1, '#d8c8a8'); R(ax + 5, ay - 10, 1, 1, '#d8c8a8'); R(ax + 6, ay - 11, 1, 1, '#d8c8a8'); } }
    outline(c, OUT); return S(c, ax, ay); });
}
export function hare(v, fr){
  return memo(`~hr${v % 2}|${fr}`, () => { const c = cv(7, 7), g = c.getContext('2d'), ax = 3, ay = 6, C = v % 2 ? ['#e8ecf2', '#c4cad6', '#8a92a2'] : ['#a8845a', '#8a6a48', '#5e4630'], R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    if (fr === 1){ R(ax - 2, ay - 2, 4, 2, C[1]); R(ax - 2, ay - 2, 3, 1, C[0]); R(ax + 2, ay - 2, 1, 1, C[1]); R(ax, ay - 3, 2, 1, C[2]); }      // crouched in its form, the ears laid back
    else { R(ax - 2, ay - 2, 3, 2, C[1]); R(ax - 2, ay - 2, 2, 1, C[0]); R(ax, ay - 4, 2, 2, C[1]); R(ax, ay - 4, 1, 1, C[0]); R(ax, ay - 6, 1, 2, C[1]); R(ax + 1, ay - 6, 1, 2, C[2]); R(ax + 1, ay - 3, 1, 1, '#2a1a10'); }      // sat up, the long ears tall
    outline(c, OUT); return S(c, ax, ay); });
}
export function heron(fr){
  return memo(`~hn${fr}`, () => { const c = cv(8, 12), g = c.getContext('2d'), ax = 3, ay = 11, C = ['#c4ccd8', '#8e96a4', '#5a6270'], R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(ax - 1, ay - 3, 1, 3, '#b89a50'); R(ax + 1, ay - 3, 1, 3, '#8a7038');      // the long legs
    R(ax - 2, ay - 6, 4, 3, C[1]); R(ax - 2, ay - 6, 3, 1, C[0]); R(ax - 3, ay - 4, 2, 1, C[2]);      // the body, the folded wing's dark tips
    if (fr === 1){ R(ax + 2, ay - 6, 1, 2, C[0]); R(ax + 3, ay - 5, 1, 2, C[0]); R(ax + 4, ay - 4, 2, 1, '#d8b040'); }      // hunched, the bill at the water
    else { R(ax + 1, ay - 9, 1, 3, C[0]); R(ax + 2, ay - 10, 1, 2, C[0]); R(ax + 2, ay - 11, 2, 1, C[0]); R(ax + 1, ay - 11, 1, 1, '#2a2a34'); R(ax + 4, ay - 11, 2, 1, '#d8b040'); }      // the neck up, the crest, the dagger bill
    outline(c, OUT); return S(c, ax, ay); });
}
/* a soft shadow on the ground under a unit, w pixels wide */
export function shadow(w){ return memo(`s${w}`, () => { const c = cv(w + 2, 4), g = c.getContext('2d'); g.fillStyle = 'rgba(10,8,4,.22)'; g.fillRect(2, 0, w - 2, 3); g.fillRect(1, 1, w, 1); g.fillStyle = 'rgba(10,8,4,.16)'; g.fillRect(3, 1, w - 4, 1); return S(c, Math.floor((w + 2)/2), 1); }); }
/* the art kit lent to the fen's and the Cinder Reach's dressing (iq-m5-209, view/realmdress209.js): the same lit solids,
   palettes and outline, so its pieces read as one map with these */
export { memo, cv, S, px, disc, hh, boxQ, relief, toneOf, rgbOf, compose, runOutline, STONE, ASHR, LIGHT };
/* the guild's forward camp on the realm map (iq-m5-323, the user, 18 Nov: "a proper, nicer guild camp, not a simple
   campsite"), drawn once per livery as a small lit scene on a 36 x 28 map-pixel plot: a post-and-rail fence round it with
   its gate on the near (front-left) side; the great pavilion in the guild's colours, striped, with its conical roof, a
   valance, the door open and a pennant on its pole; the hands' ridge tent and the Company's; the horse line with two
   horses; the cooking fire's spit on its forked posts and the kettle on its tripod; the smith's field forge of stacked
   stone with its anvil; crates and barrels; a weapon rack; a handcart. The fire's flames, the gate's standards and the
   lanterns are drawn live over it (view/realmmap.js), at the points it returns: fire, flags [[x, y]], lamps, forge.
   One light from the upper left: tops lightest, the faces to the lower left lit, those to the lower right in shade */
export function guildCamp(cols, snow){
  cols = cols || ['#7a1e1e', '#e8c860'];
  return memo(`GC${cols.join('')}|${snow ? 1 : 0}`, () => {
    const W = 44, D = 32, ox = 34, oy = 34, c = cv(W + D + 8, (W + D)/2 + oy + 6), g = c.getContext('2d');
    const Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z], P = pts => pts.map(p => Q(...p));
    const quad = (pts, col) => poly(g, P(pts), col);
    const box = (x, y, z, w, d, h, col) => { const t = mix(col, '#fff4dc', .22), l = col, r = mix(col, '#1a1424', .32);
      quad([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], r); quad([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], l); quad([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], t); };
    const line = (a, b, col, wd = 1) => { const [x1, y1] = Q(...a), [x2, y2] = Q(...b), n = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)))); g.fillStyle = col; for (let k = 0; k <= n; k++) g.fillRect(Math.round(x1 + (x2 - x1)*k/n), Math.round(y1 + (y2 - y1)*k/n), wd, 1); };
    const post = (x, y, h, col = '#6a4a2c') => { const [a, b] = Q(x, y, 0); g.fillStyle = mix(col, '#1a1424', .3); g.fillRect(Math.round(a), Math.round(b) - h, 1, h + 1); g.fillStyle = mix(col, '#fff4dc', .25); g.fillRect(Math.round(a), Math.round(b) - h, 1, 1); };
    const ground = snow ? ['#e8eef6', '#cfd8e6'] : ['#b8a074', '#9c8660'];
    // the trampled ground inside the fence and the trodden way out of its gate
    quad([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], snow ? '#dfe6f0' : '#93955c'); quad([[3, 3, 0], [W - 3, 3, 0], [W - 3, D - 3, 0], [3, D - 3, 0]], ground[1]);
    quad([[16, 18, 0], [26, 18, 0], [26, D + 3, 0], [16, D + 3, 0]], ground[0]);
    const items = [];      // {d: depth, f: draw}
    const at = (x, y, f) => items.push({d: x + y, f});
    // the fence: the far sides now, the near ones last; posts every 4 px, two rails
    const rails = (a, b) => { line([...a, 2], [...b, 2], '#7a5a38'); line([...a, 5], [...b, 5], '#8e6c46'); };
    const fenceRun = (x1, y1, x2, y2, skip) => { const L = Math.hypot(x2 - x1, y2 - y1), n = Math.round(L/4); let s = null;
      for (let k = 0; k <= n; k++){ const x = x1 + (x2 - x1)*k/n, y = y1 + (y2 - y1)*k/n, gap = skip && skip(x, y); if (!gap){ if (s) rails(s, [x, y]); post(x, y, 6); s = [x, y]; } else s = null; } };
    fenceRun(0, 0, W, 0); fenceRun(0, 0, 0, D);
    // the pavilion: a round tent in the livery's stripes, its door to the front, a valance at the eaves, a pennant on top
    at(13, 11, () => { const cx = 13, cy = 11, R = 7.2, Hw = 10, Hr = 22, N = 16, cl = [cols[0], '#efe4c4'];
      const shade = (base, k) => k > .35 ? mix(base, '#fff4dc', .22) : k > -.25 ? base : mix(base, '#1a1424', .32);
      const segs = []; for (let i = 0; i < N; i++){ const a0 = i/N*Math.PI*2, a1 = (i + 1)/N*Math.PI*2, am = (a0 + a1)/2; segs.push({i, a0, a1, k: Math.sin(am)*.85 - Math.cos(am)*.35, dep: Math.cos(am) + Math.sin(am)}); }
      segs.sort((p, q) => p.dep - q.dep);
      for (const s of segs){ if (s.dep < -.2) continue; const col = shade(cl[s.i % 2], s.k);
        quad([[cx + Math.cos(s.a0)*R, cy + Math.sin(s.a0)*R, 0], [cx + Math.cos(s.a1)*R, cy + Math.sin(s.a1)*R, 0], [cx + Math.cos(s.a1)*R, cy + Math.sin(s.a1)*R, Hw], [cx + Math.cos(s.a0)*R, cy + Math.sin(s.a0)*R, Hw]], col); }
      // the door, tied back, facing the gate (+y)
      quad([[cx - 1.8, cy + R - .2, 0], [cx + 1.8, cy + R - .2, 0], [cx + .7, cy + R - .1, 7.5], [cx - .7, cy + R - .1, 7.5]], '#2a1e16');
      quad([[cx + 1.8, cy + R - .2, 0], [cx + 2.8, cy + R - .7, 0], [cx + .8, cy + R - .2, 7.4]], mix(cols[0], '#1a1424', .2));
      for (const s of segs){ const R2 = R + .6, col = shade(cl[s.i % 2], s.k + .35);
        quad([[cx + Math.cos(s.a0)*R2, cy + Math.sin(s.a0)*R2, Hw - .5], [cx + Math.cos(s.a1)*R2, cy + Math.sin(s.a1)*R2, Hw - .5], [cx, cy, Hr]], col); }
      for (const s of segs){ if (s.dep < -.2) continue; const R2 = R + .6;      // the valance: the livery's second colour, scalloped
        line([cx + Math.cos(s.a0)*R2, cy + Math.sin(s.a0)*R2, Hw - .5], [cx + Math.cos(s.a1)*R2, cy + Math.sin(s.a1)*R2, Hw - .5], shade(cols[1], s.k));
        if (s.i % 2) { const [a, b] = Q(cx + Math.cos((s.a0 + s.a1)/2)*R2, cy + Math.sin((s.a0 + s.a1)/2)*R2, Hw - .5); g.fillStyle = shade(cols[1], s.k - .3); g.fillRect(Math.round(a), Math.round(b) + 1, 1, 1); } }
      const [px0, py0] = Q(cx, cy, Hr); g.fillStyle = '#5a3a22'; g.fillRect(Math.round(px0), Math.round(py0) - 6, 1, 6); g.fillStyle = cols[1]; g.fillRect(Math.round(px0), Math.round(py0) - 7, 1, 1);
      // guy ropes to pegs round it
      for (const a of [.6, 1.6, 2.6, 3.9]) line([cx + Math.cos(a)*(R + .4), cy + Math.sin(a)*(R + .4), Hw - 1], [cx + Math.cos(a)*(R + 3.2), cy + Math.sin(a)*(R + 3.2), 0], 'rgba(70,50,32,.85)'); });
    // the hands' tent and the Company's
    at(33, 8, () => { const s = camptent(1), [a, b] = Q(33, 8, 0); g.drawImage(s.c, Math.round(a - s.ax), Math.round(b - s.ay)); });
    at(37, 19, () => { const s = camptent(0, cols), [a, b] = Q(37, 19, 0); g.drawImage(s.c, Math.round(a - s.ax), Math.round(b - s.ay)); });
    // a handcart by the back fence
    at(25, 3, () => { box(22.5, 1.5, 1.5, 5, 3, 2.5, '#8a643c'); for (const yy of [1.4, 4.6]){ const [a, b] = Q(25, yy, 1.5); g.fillStyle = '#3a2416'; g.fillRect(Math.round(a) - 1, Math.round(b) - 1, 3, 3); g.fillStyle = '#8a643c'; g.fillRect(Math.round(a), Math.round(b), 1, 1); } line([22.5, 3, 3], [19.5, 3, 1.5], '#6a4a2c'); });
    // crates and barrels
    at(25, 13, () => { box(23.5, 12, 0, 2.4, 2.4, 2.4, '#a8805a'); box(24, 12.4, 2.4, 1.8, 1.8, 1.8, '#b8905e'); box(25.9, 12.6, 0, 1.8, 1.8, 1.8, '#9a7450'); });
    at(28.5, 14, () => { for (const [x, y] of [[28, 13.4], [29, 14.8]]){ box(x - .8, y - .8, 0, 1.6, 1.6, 3, '#7a5a3a'); const [a, b] = Q(x, y + .8, 1.5); g.fillStyle = '#4a4650'; g.fillRect(Math.round(a) - 1, Math.round(b), 2, 1); } });
    // the weapon rack: two posts, a rail, spears and blades leaning in it
    at(11, 24, () => { line([9, 24, 0], [9, 24, 6], '#6a4a2c'); line([13, 24, 0], [13, 24, 6], '#6a4a2c'); line([9, 24, 5], [13, 24, 5], '#8e6c46'); for (let k = 0; k < 4; k++) line([9.6 + k, 24.3, 0], [9.6 + k, 23.9, 10 - (k % 2)*2], k % 2 ? '#a4a8b4' : '#7c6a50'); });
    // the horse line: a rail on two posts by the side fence, two horses tied to it
    at(3, 22, () => { line([3, 17, 0], [3, 17, 5], '#6a4a2c'); line([3, 29, 0], [3, 29, 5], '#6a4a2c'); line([3, 17, 4.5], [3, 29, 4.5], '#8e6c46'); });
    for (const [y, v] of [[20, 0], [26, 1]]) at(5, y + .1, () => { const s = horse(v, 0, null, null), [a, b] = Q(5, y, 0); g.drawImage(s.c, Math.round(a - s.ax), Math.round(b - s.ay)); });
    // the cooking fire's spit on its forked posts, the kettle on its tripod beside it (the flames drawn live)
    at(21, 23.8, () => { line([18.5, 23, 0], [18.5, 23, 6], '#5a3a22'); line([23.5, 23, 0], [23.5, 23, 6], '#5a3a22'); line([18, 23, 6], [24, 23, 6], '#4a4650');
      const [a, b] = Q(21, 23, 6); g.fillStyle = '#8a4a26'; g.fillRect(Math.round(a) - 1, Math.round(b) - 1, 3, 2); g.fillStyle = '#b86a3a'; g.fillRect(Math.round(a) - 1, Math.round(b) - 1, 2, 1); });
    at(26, 26, () => { for (const [x, y] of [[25, 25], [27, 25.4], [26, 27]]) line([x, y, 0], [26, 26, 5], '#3a3640'); const [a, b] = Q(26, 26, 2.5); g.fillStyle = '#2a2a30'; g.fillRect(Math.round(a) - 1, Math.round(b) - 1, 3, 2); g.fillStyle = '#5a5a64'; g.fillRect(Math.round(a) - 1, Math.round(b) - 1, 1, 1); });
    // the smith's field forge: a hearth of stacked stone, its coals (lit live), and the anvil on its stump
    at(33, 27.5, () => { box(31, 26, 0, 4, 3, 3, '#8a8290'); box(31.3, 26.3, 3, 3.4, 2.4, .4, '#3a2a26'); box(32.2, 25.6, 3, 1.6, .6, 4, '#7a7280'); });
    at(38, 28, () => { box(37.2, 27.4, 0, 1.4, 1.4, 1.6, '#6a4a2c'); box(36.8, 27.6, 1.6, 2.4, 1, 1, '#4a4c56'); });
    items.sort((p, q) => p.d - q.d); for (const it of items) it.f();
    // the near fence, the gate left open in its middle
    fenceRun(W, 0, W, D); fenceRun(0, D, W, D, (x) => x > 17 && x < 25);
    outline(c, OUT);
    const [ax, ay] = Q(W/2, D/2, 0), rel = (x, y, z) => { const [a, b] = Q(x, y, z); return [Math.round(a - ax), Math.round(b - ay)]; };
    return Object.assign(S(c, Math.round(ax), Math.round(ay)), {fire: rel(21, 23, 0), flags: [rel(17, D + .5, 0), rel(25, D + .5, 0)], lamps: [rel(17, D + .5, 10), rel(25, D + .5, 10), rel(13, 18.4, 6)], forge: rel(33, 27.5, 3.4), pennant: rel(13, 11, 29)}); });
}

/* ---------------------------------------------------------------- the north's dungeons on the map (M6.8; docs/designs/north-design.html,
   "Twelve northern settings"): each kind its own small lit scene by the same hand as the older sites (siteScene: cast
   and contact shadows, lit from the upper left), never a southern picture renamed:
   crater      a bowl of black glass with its lit rim, upthrust plates of red rock and skyiron spikes, a glow from below;
   rootdeep    great roots humped out of the forest floor round a dark way down, amber weeping from them;
   canopy      a giant's trunk with a fallen tree-hall in its crown, a rope ladder down to the ferns;
   eyrie       a crag in beds with ledges of nests, bones fallen below, the wind's streaks;
   icecity     a glacier's tongue with a carved hall front showing through the ice and a door cut into it;
   shiphowe    a long turfed mound in a ship-setting of standing stones, a carved prow-post at its end, a stone door;
   seacave     a skerry of wave-worn rock in its own water, a cave mouth at the tide line, weed and gulls;
   lightsring  a ring of frost-split stones on snow, green and violet light lying on the snow inside;
   karrow      a square-cut door in a mountain's foot, bronze lamp niches either side, the Mattock Kings' runes over it;
   icecave     a frozen waterfall hanging over a blue mouth;
   weald       a ruined forest hall held in grey roots, dead grey trees round it, the ash drifting;
   fells       bare bedded ledges with a cairn and a chain pinned up the rock. */
const RED = ['#5a2a22', '#7a3a2c', '#9a5038', '#c06a48', '#de9a72'].map(rgbOf), GLASS = ['#140e16', '#241a26', '#3a2c3c', '#5a4a5e'].map(rgbOf),
  ICEF = [[70, 104, 150], [110, 150, 196], [160, 200, 232], [226, 242, 252]], BARK = ['#3a2c22', '#5a4430', '#7a5e40', '#9c7c54'].map(rgbOf), GREYB = ['#3e3c3c', '#5c5a58', '#7c7a76', '#a09c96'].map(rgbOf);
const spike = (h, v) => memo(`nsp${h}|${v}`, () => { const c = cv(5, h + 3), g = c.getContext('2d'); for (let k = 0; k < h; k++){ const w = k < h*.4 ? 2 : 1; g.fillStyle = '#3a3c4e'; g.fillRect(2, h + 1 - k, w, 1); g.fillStyle = '#8a9ac4'; g.fillRect(1, h + 1 - k, 1, 1); } g.fillStyle = '#e8f0ff'; g.fillRect(2, 1, 1, 1); outline(c, OUT); return S(c, 2, h + 2); });
/* roots radiating from a middle: each a knee arching out of the ground, thick near the middle, tapering to its tip */
const radRoots = (key, R, n, H, v, ramp) => relief(key, R, R*.85, H, (x, y) => { let best = 0;
  for (let k = 0; k < n; k++){ const a = k/n*Math.PI*2 + hh(k, v)*.5, u = x*Math.cos(a) + y/.85*Math.sin(a), w = -x*Math.sin(a) + y/.85*Math.cos(a), t = u/R;
    if (t < .15 || t > 1) continue; const wid = 2.2*(1 - t*.6); if (Math.abs(w) > wid) continue;
    best = Math.max(best, H*Math.sin((t - .15)/.85*Math.PI)*(.6 + .4*(1 - t))*Math.sqrt(1 - (w/wid)**2)); }
  return best; }, (x, y, z, lt) => toneOf(ramp, lt, x, y, .12));
const plate = (h, v) => relief(`nplt${h}|${v}`, 2.6, 1.6, h, (x, y) => { if (Math.abs(x) > 2.4 || Math.abs(y) > 1.4) return 0; return h*(1 - Math.abs(x)/2.6)*(.8 + hh(v, Math.round(x))*.3) - (y > 0 ? y*2 : 0); }, (x, y, z, lt) => toneOf(RED.slice(1), lt, x, y, .1));
for (const f of [soundSiteArt, meresSiteArt]) Object.assign(SITE_ART, f({cv, S, hh, relief, toneOf, rgbOf, outline, OUT, poly, sprinkle, pathTo, ellipseQ, siteScene, GRASS, mist, mix: (...a) => mix(...a)}));
Object.assign(SITE_ART, {
  crater({sz, tier, dread, calm, v}){ const R = Math.round(15*sz) + tier*2, E = R + 8;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#6a4a3e', .85); sprinkle(g, Q, R, E - 1, 60, ['#8a5a44', '#4a3430', '#b07a5a'], v); ellipseQ(g, Q, 0, 0, R, '#2a1e2a', .9); ellipseQ(g, Q, 0, 0, R*.72, '#140e16', .9);
        for (let k = 0; k < 18; k++){ const a = k/18*Math.PI*2, [x, y] = Q(Math.cos(a)*R*.86, Math.sin(a)*R*.86*.9); g.fillStyle = a > 2.4 && a < 5.4 ? '#7a6a80' : '#3a2c3c'; g.fillRect(Math.round(x), Math.round(y), 2, 1); }      // the glassed rim, lit where it faces the sun
        sprinkle(g, Q, 2, R*.7, 26, ['#5a4a5e', '#9a8aa8', '#24181e'], v + 3); });
      over((g, Q) => { const [a, b] = Q(0, 0); g.fillStyle = 'rgba(255,140,60,.35)'; g.fillRect(Math.round(a) - 3, Math.round(b) - 1, 7, 2); g.fillStyle = '#ffd890'; g.fillRect(Math.round(a), Math.round(b), 1, 1); });
      for (let k = 0; k < 5 + tier; k++){ const a = hh(k, v)*Math.PI*2, d = R*(.95 + hh(v, k)*.25); put(plate(5 + Math.round(hh(k + 3, v)*5) + tier, v + k), Math.cos(a)*d, Math.sin(a)*d*.9); }
      for (let k = 0; k < 3 + tier; k++){ const a = hh(k + 9, v)*Math.PI*2, d = R*(.3 + hh(v, k + 9)*.4); put(spike(6 + k*2, v + k), Math.cos(a)*d, Math.sin(a)*d*.9, {z: 0}); }
      light(0, 0, 2, 10 + tier*2, '255,140,60', 'glow'); if (dread === 2) over((g, Q) => mist(g, Q, E, v, .12));
      meta.flag = [R*.8, -R*.5, 4]; }); },
  rootdeep({sz, tier, dread, calm, v}){ const R = Math.round(13*sz) + tier, E = R + 9, H0 = 5 + tier;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#2e3a22', .85); sprinkle(g, Q, 3, E - 1, 80, ['#3e5a2a', '#5a7a3a', '#26301c', '#6a5a3a'], v); ellipseQ(g, Q, 0, 2, 4 + tier, '#0c0806', .9); });
      put(radRoots(`nroot${R}|${tier}|${v}`, R, 6 + tier, H0, v, BARK), 0, 0, {d: 0});      // great roots knee out of the ground all round the way down
      put(tree(2, 1, v + 4), -2, -4, {d: -2}); put(tree(1, 2, v + 9), R*.7, -R*.6);      // the old tree itself, standing over the hole, and a younger one
      over((g, Q) => { for (let k = 0; k < 4 + tier*2; k++){ const a = hh(k, v)*Math.PI*2, [x, y] = Q(Math.cos(a)*R*.55, Math.sin(a)*R*.5, H0*.8); g.fillStyle = k % 2 ? '#ffb040' : '#ffd878'; g.fillRect(Math.round(x), Math.round(y), 1, 2); } });      // amber weeping from the roots
      light(0, 2, 2, 8 + tier*2, '255,170,60', 'glow'); meta.flag = [-R*.4, R*.3, 8]; }); },
  canopy({sz, tier, dread, calm, v}){ const R = Math.round(7*sz) + 1, H = 34 + tier*6, E = R + 14;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#22301c', .85); sprinkle(g, Q, R, E - 1, 90, ['#3e6a2c', '#55893a', '#2c4a22', '#79ad4e'], v); });
      put(relief(`ncbole${R}|${H}|${v}`, R, R, H, (x, y) => { const d = Math.hypot(x, y); return d > R ? 0 : d > R - 1.5 ? H*(1 - (d - R + 1.5)/3) : H; }, (x, y, z, lt) => toneOf(BARK, lt, x, y, .16)), 0, 0, {d: 0});
      const hall = sbox(14, 10, 7, 'sand', v, 18); put(hall, -7, -5, {z: H - 2, d: 4, sh: false});
      put(relief(`nccrown${R}|${v}`, R*2.6, R*2.2, 10, (x, y) => { const q = 1 - (x/(R*2.6))**2 - (y/(R*2.2))**2; return q <= 0 ? 0 : 10*Math.sqrt(q)*(.7 + hh(Math.round(x/2) + v, Math.round(y/2))*.4); }, (x, y, z, lt) => toneOf(GRASS[dread ? 1 : 0], lt, x, y, .2)), 4, 3, {z: H + 4, d: 30, sh: false});
      over((g, Q) => { const [a, b] = Q(R + 1, R, 0), [c2, d2] = Q(R + 1, R, H); g.strokeStyle = '#8a6a40'; g.beginPath(); g.moveTo(a + .5, b); g.lineTo(c2 + .5, d2); g.stroke(); for (let y = d2; y < b; y += 3){ g.fillStyle = '#6a4a28'; g.fillRect(Math.round(a) - 1, Math.round(y), 3, 1); } });      // the rope ladder
      light(-2, -2, H + 4, 9, '255,210,140', 'torch'); meta.flag = [-6, -4, H + 10]; meta.label = E*.6; }); },
  eyrie({sz, tier, dread, calm, v}){ const R = Math.round(12*sz) + tier, H = 28 + tier*6, E = R + 8;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 2, E - 1, '#7a7e84', .85); sprinkle(g, Q, R*.6, E - 1, 70, ['#e8edf2', '#5a5e66', '#a8acb4'], v); bones(g, Q, R*.6, R*.7, 4 + tier*2, v); });
      put(relief(`neyr${R}|${H}|${v}`, R, R*.75, H, (x, y) => { const d = Math.hypot(x/R, y/(R*.75)); if (d >= 1) return 0; const bed = Math.floor((1 - d)*6)/6; return H*bed*(.85 + hh(Math.round(x/3) + v, Math.round(y/3))*.3); },
        (x, y, z, lt, n) => n[2] > .92 ? (z > H*.6 ? [236, 240, 244] : [150, 140, 120]) : toneOf(GREYB, lt, x, y, .1)), 0, 0, {d: 0});
      over((g, Q) => { for (let k = 0; k < 3 + tier; k++){ const z = H*(.35 + k*.18), [a, b] = Q(R*.3 + k, R*.25, z); g.fillStyle = '#6a4e30'; g.fillRect(Math.round(a) - 3, Math.round(b), 7, 2); g.fillStyle = '#9a7848'; g.fillRect(Math.round(a) - 2, Math.round(b), 5, 1);
        if (dread) { g.fillStyle = '#e8e2d0'; g.fillRect(Math.round(a), Math.round(b) - 1, 1, 1); } }
        for (let k = 0; k < 6; k++){ const [a, b] = Q(-R + k*3, -R*.4 - k, H*.8); g.fillStyle = 'rgba(230,236,244,.35)'; g.fillRect(Math.round(a), Math.round(b), 8, 1); } });      // the nests on their ledges, the wind's streaks
      meta.flag = [-R*.3, -R*.2, H + 4]; meta.label = E*.6; }); },
  icecity({sz, tier, dread, calm, v}){ const R = Math.round(15*sz) + tier*2, H = 16 + tier*5, E = R + 7;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 2, E - 1, '#dce6f0', .85); sprinkle(g, Q, 3, E - 1, 70, ['#ffffff', '#b8cce0', '#90a8c4'], v); pathTo(g, Q, 2, R*.5, E, E, 2.4, '#a8b8c8'); });
      put(relief(`nicec${R}|${H}|${v}`, R, R*.7, H, (x, y) => { const d = Math.hypot(x/R, y/(R*.7)); if (d >= 1) return 0; return H*Math.pow(1 - d, .4)*(.9 + hh(Math.round(x/3) + v, Math.round(y/3))*.2) - (y > R*.35 ? (y - R*.35)*3 : 0); }, (x, y, z, lt) => toneOf(ICEF, lt + .1, x, y, .1)), 0, -2, {d: -10});
      over((g, Q) => { const [a, b] = Q(0, R*.38, 0), w = 10 + tier*2, h2 = 9 + tier*2;
        g.fillStyle = 'rgba(70,96,140,.55)'; g.fillRect(Math.round(a) - w, Math.round(b) - h2 - 3, w*2, h2);      // a hall front seen through the ice
        g.fillStyle = 'rgba(200,220,240,.7)'; for (let x = -w + 2; x < w; x += 4) g.fillRect(Math.round(a) + x, Math.round(b) - h2 - 2, 1, h2 - 3);
        g.fillStyle = 'rgba(160,190,226,.8)'; g.fillRect(Math.round(a) - w, Math.round(b) - h2 - 4, w*2, 1);
        g.fillStyle = '#0e1a28'; g.fillRect(Math.round(a) - 2, Math.round(b) - 6, 5, 6); g.fillStyle = '#e8f4ff'; g.fillRect(Math.round(a) - 3, Math.round(b) - 7, 7, 1); });      // the door cut into the ice
      if (dread) light(0, R*.38, 3, 8, '150,210,255', 'glow'); meta.flag = [-R*.5, -2, H]; }); },
  shiphowe({sz, tier, dread, calm, v}){ const L = Math.round(17*sz) + tier*2, Wd = Math.round(6*sz) + 1, E = L + 6;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#5a6a3e', .85); sprinkle(g, Q, 3, E - 1, 60, ['#7a8a52', '#4a5a32', '#9a9a6a'], v); pathTo(g, Q, L*.8, 2, E, E*.6, 2, '#6a5a3e'); });
      put(relief(`nhowe${L}|${Wd}|${v}`, L, Wd, 7 + tier, (x, y) => { const q = 1 - (x/L)**2 - (y/Wd)**2; return q <= 0 ? 0 : (7 + tier)*Math.sqrt(q); }, (x, y, z, lt) => toneOf(GRASS[dread ? 1 : 0], lt, x, y, .14)), 0, 0, {d: 0});
      for (let k = 0; k < 12; k++){ const t = k/11*2 - 1, x = t*(L + 3), y = (k % 2 ? 1 : -1)*(Wd + 2.5)*Math.sqrt(Math.max(0, 1 - t*t)) ; put(menhir(4 + (k % 3), v + k, false), x, y); }      // the ship-setting's stones
      put(menhir(9 + tier*2, v + 40, false), L + 4, 0);      // the prow-post, tallest
      over((g, Q) => { const [a, b] = Q(L*.4, Wd*.6, 0); g.fillStyle = '#16120e'; g.fillRect(Math.round(a) - 2, Math.round(b) - 5, 4, 5); g.fillStyle = '#8a8478'; g.fillRect(Math.round(a) - 3, Math.round(b) - 6, 6, 1); });
      if (dread) light(L*.4, Wd*.6, 2, 6, '140,180,255', 'glow'); meta.flag = [-L*.5, -1, 9]; }); },
  seacave({sz, tier, dread, calm, v}){ const R = Math.round(13*sz) + tier, H = 16 + tier*4, E = R + 9;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#3a5a6e', .85); ellipseQ(g, Q, 0, 0, E - 4, '#4a6e84', .8); sprinkle(g, Q, R, E - 1, 40, ['#d8e8f0', '#6a90a8'], v); ellipseQ(g, Q, 0, 0, R + 1, '#8a8a7a', .85); });
      put(relief(`nsea${R}|${H}|${v}`, R, R*.8, H, (x, y) => { const d = Math.hypot(x/R, y/(R*.8)); if (d >= 1) return 0; return H*Math.pow(1 - d, .7)*(.75 + hh(Math.round(x/2.5) + v, Math.round(y/2.5))*.45); },
        (x, y, z, lt) => z < 2.2 ? [46, 70, 48] : toneOf(GREYB, lt, x, y, .12)), 0, 0, {d: 0});
      over((g, Q) => { const [a, b] = Q(R*.5, R*.45, 0); poly(g, [[a - 6, b + 1], [a - 5, b - 5], [a, b - 8 - tier], [a + 5, b - 5], [a + 6, b + 1]], '#080c10'); g.fillStyle = '#c8d8e0'; g.fillRect(Math.round(a) - 6, Math.round(b) + 1, 12, 1);
        for (let k = 0; k < 4; k++){ const [x, y] = Q((hh(k, v) - .5)*E, (hh(v, k) - .5)*E*.6, 20 + k*3); g.fillStyle = '#f4f4f0'; g.fillRect(Math.round(x), Math.round(y), 2, 1); g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 1, 1); g.fillRect(Math.round(x) + 2, Math.round(y) - 1, 1, 1); } });      // the cave mouth at the tide line, gulls over it
      meta.flag = [-R*.4, -R*.3, H]; }); },
  // the White Downs: a white quarry-face cut in a green hill, black flint lying in its bands, a shaft with its ladder and
  // windlass, and the clean chalk tipped down the turf in a tongue
  chalk({sz, tier, dread, calm, v}){ const R = Math.round(14*sz) + tier, H = 13 + tier*3, E = R + 9, WHITE = ['#8e897c', '#b8b2a2', '#dcd6c5', '#f6f2e6'].map(rgbOf);
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, mix('#6a8a42', '#5a5a40', dread*.25), .85); sprinkle(g, Q, R*.6, E - 1, 50, ['#4e7030', '#8aa854', '#e6e0ce'], v); ellipseQ(g, Q, R*.55, R*.55, R*.52, '#d8d2c0', .8); ellipseQ(g, Q, R*.5, R*.5, R*.36, '#f0ecde', .8); pathTo(g, Q, R*.5, R*.5, E + 8, E + 2, 2.6, '#cfc8b4'); sprinkle(g, Q, R*.3, R, 14, ['#3a3844', '#6a6874'], v + 4); });
      put(relief(`chk${R}|${H}|${v}`, R, R*.85, H, (x, y) => { const d = Math.hypot(x/R, y/(R*.85)); if (d >= 1) return 0; const cut = x + y - R*(.02 + Math.sin((x - y)*.34 + v)*.07); return H*Math.pow(1 - d*d, .75)*(cut > -2 ? .97 : .92 + hh(Math.round(x/3) + v, Math.round(y/3))*.12) - (cut > 0 ? cut*3 : 0); },
        (x, y, z, lt) => { const cut = x + y - R*.02; if (cut > -1.6 && z > .6){ const b = Math.round(z + (hh(Math.round((x - y)/3), v + 9) - .5)*1.2); return (b === 4 || b === 9 || b === 14) && hh(Math.round(x - y), b + v) < .62 ? [58, 56, 68] : toneOf(WHITE, lt + .16, x, y, .14); } return toneOf(GRASS[dread ? 1 : 0], lt, x, y, .16); }), -2, -2, {d: -2});
      over((g, Q) => { const [a, b] = Q(R*.3, R*.12, 0); poly(g, [[a - 4, b + 1], [a - 4, b - 5], [a - 1, b - 8], [a + 3, b - 6], [a + 4, b + 1]], '#15121a'); g.fillStyle = '#8a6a44'; g.fillRect(Math.round(a) - 2, Math.round(b) - 7, 1, 8); g.fillRect(Math.round(a) + 1, Math.round(b) - 6, 1, 7); for (let k = 0; k < 3; k++) g.fillRect(Math.round(a) - 2, Math.round(b) - 5 + k*2, 4, 1); });
      put(headframe(v), R*.7, -R*.1, {d: R*.5}); if (dread) light(R*.3, R*.12, 3, 8 + tier, '190,220,255', 'glow'); meta.flag = [-R*.4, -R*.4, H]; }); },
  // a ring bank: two turf rings and the ditch between them, white where the sheep have worn them, one gap in, and what stands in the middle
  banks({sz, tier, dread, calm, v}){ const R = Math.round(15*sz) + tier*2, H = 5 + tier, E = R + 7, WHITE = ['#a49e8e', '#c8c2b0', '#e6e0ce', '#f8f4e8'].map(rgbOf);
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, mix('#6e8e44', '#5c5c42', dread*.25), .88); sprinkle(g, Q, 2, E - 1, 60, ['#547634', '#8eac58', '#a8b868'], v); ellipseQ(g, Q, 0, 0, R*.55, '#7c9a4c', .88); pathTo(g, Q, 1, 1, E + 6, E - 2, 3, '#d4ccb4'); });
      const gap = .78, ring = (r, h, w, k) => relief(`bnk${Math.round(r)}|${h}|${v}|${k}`, r + w + 1, (r + w + 1)*.88, h, (x, y) => { const q = Math.hypot(x, y/.88), a = Math.atan2(y/.88, x), wob = (hh(Math.round(a*5) + 40, v + k) - .5)*1.4, d = Math.abs(q - r - wob); if (d > w) return 0; let g0 = Math.abs(a - gap - (k ? .3 : 0)); if (g0 < .2) return 0; return h*(1 - (d/w)**2)*(.85 + hh(Math.round(a*9) + 60, v)*.25); },
        (x, y, z, lt) => { const n = hh(Math.round(x/2) + 50, Math.round(y/2) + v); return n < .16 || (z < 1.6 && n < .34) ? toneOf(WHITE, lt, x, y, .1) : toneOf(GRASS[dread ? 1 : 0], lt, x, y, .16); });
      put(ring(R*.92, H, 3.4, 0), 0, 0, {d: -3}); put(ring(R*.55, H - 1, 2.6, 1), 0, 0, {d: 0});
      if (tier) for (let k = 0; k < 2 + tier; k++) put(menhir(6 + (k + v) % 3 + tier, v*5 + k, k === 3), Math.cos(k*2.1 + v)*R*.22, Math.sin(k*2.1 + v)*R*.2, {d: 1 + k*.1}); else put(relief(`bkm${v}`, 4.4, 4, 4, (x, y) => { const d = Math.hypot(x/4.4, y/4); return d >= 1 ? 0 : 4*Math.sqrt(1 - d*d); }, (x, y, z, lt) => toneOf(GRASS[0], lt, x, y, .16)), 0, 0, {d: 1});
      if (dread){ light(0, 0, 3, 8 + tier, '200,215,255', 'glow'); over((g, Q) => mist(g, Q, E, v, .12*dread)); } meta.flag = [-R*.5, -R*.5, H]; }); },
  // where a star came down on the green down: the turf in rings about it, a rim heaved up, a bowl of black glass with the sky in it
  starbowl({sz, tier, dread, calm, v}){ const R = Math.round(13*sz) + tier, E = R + 11;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ['#64843c', '#80a04e', '#5a7a36', '#90ae5a', '#66863e'].forEach((c, k) => ellipseQ(g, Q, 0, 0, E - 1 - k*2.3, c, .88)); sprinkle(g, Q, R, E - 1, 40, ['#e6e0ce', '#4e7030', '#a8b868'], v); });
      put(relief(`stb${R}|${v}|${dread}`, R + 3, (R + 3)*.88, 5, (x, y) => { const q = Math.hypot(x, y/.88)/R, a = Math.atan2(y, x), w = 1 + Math.sin(a*3 + v)*.05; return q > 1.2*w ? 0 : q > .8*w ? (4 + Math.sin(a*5 + v)*.9)*(1 - ((q/w - 1)/.2)**2) : 0; }, (x, y, z, lt) => hh(Math.round(x/2) + 30, Math.round(y/2) + v) < .22 ? [222, 214, 196] : toneOf(GRASS[dread ? 1 : 0], lt, x, y, .16)), 0, 0, {d: -4});
      over((g, Q) => { ellipseQ(g, Q, 0, 0, R*.8, '#2a2838', .88); ellipseQ(g, Q, 0, 0, R*.7, '#161522', .88); ellipseQ(g, Q, R*.12, R*.12, R*.45, '#0d0d18', .88); g.fillStyle = '#6a7aa0'; for (let k = 0; k < 12; k++){ const [a, b] = Q(Math.cos(2.6 + k*.2)*R*.7, Math.sin(2.6 + k*.2)*R*.62); g.fillRect(Math.round(a), Math.round(b), 2, 1); } g.fillStyle = '#c8d8f0'; for (let k = 0; k < 5; k++){ const [a, b] = Q((hh(k, v) - .5)*R*.9, (hh(v, k) - .5)*R*.8); g.fillRect(Math.round(a), Math.round(b), 1, 1); } });
      light(0, 0, 2, 9 + tier*2, '150,180,255', 'glow'); meta.flag = [R*.8, -R*.6, 5]; }); },
  // a road sunk between its banks, the trees on either lip met over the top of it, the way in black
  sunkenlane({sz, tier, dread, calm, v}){ const R = Math.round(13*sz) + tier, E = R + 10;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#5e7e3a', .85); sprinkle(g, Q, 3, E - 1, 60, ['#4e7030', '#8aa854', '#a08a5a'], v); pathTo(g, Q, -E - 2, -1, E + 5, 1, 4.4, '#a89468'); pathTo(g, Q, -E*.8, -1, E*.8, 1, 2.4, '#5a4630'); });
      for (const q of [-1, 1]) put(relief(`snk${R}|${v}|${q}`, R, 4.6, 6, (x, y) => { const t = 1 - (x/R)**2, d = Math.abs(y)/(4.4 + Math.sin(x*.4 + v)*.5); return t <= 0 || d >= 1 ? 0 : 6*Math.sqrt(t)*(1 - d*d); }, (x, y, z, lt) => y*q < -1.6 && z < 4.6 ? (hh(Math.round(x), Math.round(z)) < .3 ? [92, 72, 48] : [190, 176, 146]) : toneOf(GRASS[dread ? 1 : 0], lt, x, y, .16)), 0, q*5.6, {d: q*6});
      for (let k = 0; k < 7; k++) for (const q of [-1, 1]) if (hh(k + 9, v + q) < .84) put(tree(0, k % 3 ? 0 : 2, v*3 + k + (q > 0 ? 20 : 0)), -R*.8 + k*R*.27 + hh(k, v)*2, q*(5.4 + hh(v, k)*2), {d: q*7 + k*.2, z: 4});
      over((g, Q) => { const [a, b] = Q(R*.92, 0); g.fillStyle = '#0e0c0a'; g.beginPath(); g.ellipse(a - 2, b - 2, 3.4, 4, 0, 0, 7); g.fill(); if (dread) mist(g, Q, E, v, .1*dread); }); meta.flag = [-R*.7, -8, 6]; }); },
  // the white cliff's top where a stair goes down inside it: a turf lip, the sheer white face with its flint bands, a door cut low, barrels
  cliffstair({sz, tier, dread, calm, v}){ const R = Math.round(13*sz) + tier, H = 15 + tier*3, E = R + 9, WHITE = ['#8e897c', '#b8b2a2', '#dcd6c5', '#f6f2e6'].map(rgbOf);
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#6a8a42', .85); ellipseQ(g, Q, R*.6, R*.6, R*.62, '#3a6a8a', .8); ellipseQ(g, Q, R*.42, R*.42, R*.5, '#d8d2c0', .8); sprinkle(g, Q, R*.4, R, 16, ['#f6f2e6', '#3a3844'], v); });
      put(relief(`cst${R}|${H}|${v}`, R, R*.9, H, (x, y) => { const q = Math.hypot(x/R, y/(R*.9)), cut = x + y - R*(.12 + Math.sin((x - y)*.3 + v)*.1); return q >= 1 || cut > 1 ? 0 : Math.min(H, H*(1 - q)*3)*(cut > 0 ? 1 - cut*.7 : 1); }, (x, y, z, lt) => { const cut = x + y - R*(.12 + Math.sin((x - y)*.3 + v)*.1); if (cut > -1.2 && z < H - 1.5){ const b = Math.round(z); return (b % 5 === 3) && hh(Math.round((x - y)/2), b + v) < .55 ? [58, 56, 68] : toneOf(WHITE, lt + .12, x, y, .14); } return toneOf(GRASS[dread ? 1 : 0], lt, x, y, .16); }), -1, -1, {d: -2});
      over((g, Q) => { const [a, b] = Q(R*.16, R*.16, 0); poly(g, [[a - 3, b + 1], [a - 3, b - 5], [a, b - 7], [a + 3, b - 5], [a + 3, b + 1]], '#12101a'); g.fillStyle = '#d8b060'; g.fillRect(Math.round(a) + 1, Math.round(b) - 3, 1, 1); for (const [x, y] of [[6, 1], [8, 2], [7, -2]]){ g.fillStyle = '#5a3a20'; g.fillRect(Math.round(a) + x, Math.round(b) + y, 2, 3); g.fillStyle = '#a07a4a'; g.fillRect(Math.round(a) + x, Math.round(b) + y, 2, 1); } });
      light(R*.16, R*.16, 3, 7, '255,190,100', 'glow'); meta.flag = [-R*.4, -R*.4, H]; }); },
  lightsring({sz, tier, dread, calm, v}){ const R = Math.round(13*sz) + tier, E = R + 7;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#e8eef4', .88); sprinkle(g, Q, 2, E - 1, 60, ['#ffffff', '#c0cede', '#9aaabc'], v);
        ellipseQ(g, Q, 0, 0, R - 2, 'rgba(110,230,170,.32)', .85); ellipseQ(g, Q, 0, 0, R*.55, 'rgba(170,120,240,.3)', .85); });
      for (let k = 0; k < 10; k++){ const a = k/10*Math.PI*2 + .2, fallen = k === 7 && tier < 2; put(menhir(fallen ? 7 : 8 + (k*3 + v) % 4 + tier, v*7 + k, fallen), Math.cos(a)*R, Math.sin(a)*R*.85); }
      over((g, Q) => { for (let k = 0; k < 3; k++){ const [a, b] = Q(0, 0, 18 + k*6); g.fillStyle = k % 2 ? 'rgba(170,120,240,.22)' : 'rgba(110,240,170,.25)'; g.fillRect(Math.round(a) - 14 + k*3, Math.round(b), 28 - k*6, 2); } });      // the lights coming down
      light(0, 0, 6, 12 + tier*2, '120,240,180', 'glow'); meta.flag = [0, 0, 10]; }); },
  karrow({sz, tier, dread, calm, v}){ const R = Math.round(14*sz) + tier, H = 24 + tier*5, E = R + 7;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 3, E - 1, '#7a7470', .85); sprinkle(g, Q, 3, E - 1, 60, ['#e8edf6', '#5a5650', '#9a948c'], v); pathTo(g, Q, 2, R*.5, E, E, 3, '#8a847c'); });
      put(relief(`nkmtn${R}|${H}|${v}`, R, R*.7, H, (x, y) => { const d = Math.hypot(x/R, y/(R*.7)); if (d >= 1) return 0; return H*Math.pow(1 - d, .6) - (y > R*.3 ? (y - R*.3)*3.2 : 0); },
        (x, y, z, lt) => z > H*.7 ? toneOf(SNOWR, lt + .2, x, y, .1) : toneOf(GREYB, lt, x, y, .1)), 0, -3, {d: -10});
      put(portal(12 + tier*2, 13 + tier*2, 'stone', v), 0, R*.36, {d: 12, sh: false});
      for (const s of [-1, 1]){ put(brazier(), s*(8 + tier), R*.36 + 1, {d: 14}); light(s*(8 + tier), R*.36 + 1, 7, 7, '255,190,90', 'torch'); }      // the bronze lamps either side, still lit
      meta.flag = [-R*.5, -3, H]; }); },
  icecave({sz, tier, dread, calm, v}){ const R = Math.round(12*sz) + tier, H = 20 + tier*5, E = R + 7;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 3, E - 1, '#d4e0ec', .85); sprinkle(g, Q, 3, E - 1, 60, ['#ffffff', '#a8c0d8'], v); ellipseQ(g, Q, R*.4, R*.5, 4, '#a8d0ee', .8); });
      put(relief(`nicv${R}|${H}|${v}`, R, R*.75, H, (x, y) => { const d = Math.hypot(x/R, y/(R*.75)); if (d >= 1) return 0; return H*Math.pow(1 - d, .55); }, (x, y, z, lt) => toneOf(SNOWR, lt + .1, x, y, .1)), 0, -2, {d: -8});
      over((g, Q) => { const [a, b] = Q(R*.4, R*.42, 0); poly(g, [[a - 5, b + 1], [a - 4, b - 7], [a + 4, b - 7], [a + 5, b + 1]], '#14263a');
        for (let k = -5; k <= 5; k++){ const L0 = 3 + Math.round(hh(k + 9, v)*(H*.5)); g.fillStyle = k % 2 ? '#e8f6ff' : '#9cc8ec'; g.fillRect(Math.round(a) + k, Math.round(b) - 7 - L0, 1, L0); } });      // the frozen fall hung over the mouth
      if (dread) light(R*.4, R*.42, 3, 7, '140,200,255', 'glow'); meta.flag = [-R*.4, -2, H]; }); },
  weald({sz, tier, dread, calm, v}){ const L = Math.round(14*sz) + tier, E = L + 7, hs = (n, lo, hi, s) => Array.from({length: n}, (_, i) => Math.round(lo + (hi - lo)*hh(i + s, v)));
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 0, E - 1, '#3a3a32', .85); sprinkle(g, Q, 2, E - 1, 90, ['#6a6a5e', '#4a4a40', '#8a8a7a', '#5a5a4a'], v); });
      put(ruinWall(L, hs(L, 4, 10 + tier*2, 2), 'stone', 0, [], v), -L/2, -L/2); put(ruinWall(L - 2, hs(L - 2, 3, 9 + tier*2, 7), 'stone', 1, [], v + 1), -L/2, -L/2);
      put(portal(9 + tier, 10 + tier, 'stone', v), 0, L*.1, {d: 6, sh: false});      // the hall's door, still standing
      put(radRoots(`nwroot${L}|${tier}|${v}`, L*.9, 7, 3 + tier, v + 2, GREYB), 0, 0, {d: 2});      // grey roots grown over it all
      put(deadTree(v), L*.6, -L*.3); put(deadTree(v + 3), -L*.7, L*.4); put(deadTree(v + 5), L*.2, L*.7);
      over((g, Q) => mist(g, Q, E, v, .16 + dread*.06)); meta.flag = [-L/2, -L/2, 12]; }); },
  fells({sz, tier, dread, calm, v}){ const R = Math.round(13*sz) + tier, H = 16 + tier*4, E = R + 7;
    return siteScene(E, ({put, ground, over, light, meta}) => {
      ground((g, Q) => { ellipseQ(g, Q, 0, 2, E - 1, '#8a8e94', .85); sprinkle(g, Q, 3, E - 1, 70, ['#e8edf2', '#6a6e76', '#a8acb4'], v); });
      put(relief(`nfell${R}|${H}|${v}`, R, R*.75, H, (x, y) => { const d = Math.hypot(x/R, y/(R*.75)); if (d >= 1) return 0; return Math.floor(H*(1 - d)/3)*3 + 1; }, (x, y, z, lt, n) => n[2] > .95 ? (z > H*.5 ? [234, 238, 242] : [170, 172, 168]) : toneOf(GREYB, lt, x, y, .1)), 0, 0, {d: 0});
      for (let k = 0; k < 3; k++) put(rock(0, v + k, true), -R*.6 + k*R*.6, R*.6);
      over((g, Q) => { const [a, b] = Q(R*.2, R*.3, 2), [c2, d2] = Q(-R*.2, -R*.2, H); g.strokeStyle = '#4a4a52'; g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d2); g.stroke(); for (let k = 0; k < 6; k++){ const t = k/5; g.fillStyle = '#8a8a96'; g.fillRect(Math.round(a + (c2 - a)*t), Math.round(b + (d2 - b)*t), 1, 1); }
        const [x, y] = Q(-R*.5, R*.1, 4); g.fillStyle = '#9a9a94'; g.fillRect(Math.round(x) - 2, Math.round(y) - 5, 4, 5); g.fillStyle = '#c8c8c2'; g.fillRect(Math.round(x) - 1, Math.round(y) - 7, 2, 2); g.fillStyle = '#c84a3a'; g.fillRect(Math.round(x) + 1, Math.round(y) - 6, 3, 1); });      // a chain pinned up the rock; a cairn with its ribbon
      meta.flag = [-R*.4, -2, H]; }); }});

/* the wild islands of the mere (MERE_ISLES in view/realmmap.js, which paints their ground): their trees and rocks, one drawing */
export function wildIsles(isles, snow = 0){ return memo(`wis${snow}`, () => { const ox = 84, oy = 62, c = cv(168, 112), g = c.getContext('2d'), items = [];
  const put = (sp, x, y) => items.push({d: y, f: () => { const X = Math.round(ox + x), Y = Math.round(oy + y); g.globalAlpha = .3; g.fillStyle = '#081008'; g.fillRect(X - 1, Y, Math.round(sp.w*.6), 2); g.globalAlpha = 1; g.drawImage(sp.c, X - sp.ax, Y - sp.ay); }});
  isles.forEach(([x, y, rx, ry, rocks, trees], i) => { for (let k = 0; k < rocks; k++) put(crag(k ? 0 : rx > 20 ? 1 : 0, i*3 + k, 'grey'), x + (hh(k, i + 60) - .5)*rx*.9, y + (hh(k, i + 70) - .7)*ry*.8);
    for (let k = 0; k < trees; k++){ const a = hh(k, i + 80)*6.283, r = .3 + Math.sqrt(hh(k, i + 90))*.45, v = i*5 + k; put(hh(v, 95) < .6 ? pine(k % 3 ? 0 : 1, 0, v, !!snow) : birch(0, snow ? 4 : 0, v), x + Math.cos(a)*rx*r, y + Math.sin(a)*ry*r); } });
  items.sort((a, b) => a.d - b.d).forEach(q => q.f()); return S(c, ox, oy); }); }
