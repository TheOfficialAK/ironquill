/* Ground overlays as organic patches (the art pass of 11 Dec, the user: "there should never be any environmental asset that
   is straight cut like the snow on the floor"). Snow, slush, earth, blood, puddles and mud were atlas sprites in the shape
   of their cell, a white diamond stamped on the floor; each is now a lobed blob with a broken edge that spills a little
   past its cell, its tones from a small ramp (lighter at the heart, a shade at its lower right where a drift has depth),
   its rim stepping out in a scatter of pixels, never a ruled line. Six shapes a kind, each made once into a small canvas
   (about 40 x 22 px) and stamped like the sprite it replaces, so a frame costs what it did. Pure: by kind and variant.

   SOFT_PATCH lists the kinds; view/world.js paints them with softPatch(g, type, x, y, seed) in place of the sprite, and the
   check "ground overlays are never cell-cut" (tools/police) holds every kind of the list to it. */

import { leafOn } from './marks.js';

const KINDS = {
  // [rx, ry, lobes, rough, ramp (heart to rim), heart alpha, rim alpha, drops, depth]
  d_snow0: {rx: 9, ry: 4.6, clumps: 3, lobes: 3, rough: .3, ramp: [[244, 248, 252], [226, 234, 244], [198, 210, 226]], a0: .95, a1: .55, drops: 6, depth: 1},      // a scatter of lying snow
  d_snow1: {rx: 16, ry: 8, lobes: 4, rough: .28, ramp: [[248, 251, 255], [232, 239, 248], [204, 216, 232]], a0: 1, a1: .7, drops: 4, depth: 1},        // a drift
  d_snow2: {rx: 12, ry: 6, clumps: 2, lobes: 5, rough: .32, ramp: [[214, 222, 232], [186, 196, 210], [150, 160, 176]], a0: .85, a1: .45, drops: 5, depth: 0},   // trodden slush
  d_stain: {rx: 7, ry: 3.6, lobes: 5, rough: .42, ramp: [[112, 22, 22], [92, 18, 20], [70, 14, 18]], a0: .85, a1: .55, drops: 5, depth: 0, spatter: true},      // blood
  d_puddle: {rx: 9.5, ry: 4.4, clumps: 3, lobes: 5, rough: .46, ramp: [[88, 104, 118], [66, 78, 90], [44, 44, 46]], a0: .8, a1: .55, drops: 1, depth: 0, glint: true},
  d_dirt:  {rx: 11, ry: 5, clumps: 3, lobes: 6, rough: .5, ramp: [[126, 102, 72], [116, 94, 66], [106, 86, 60]], a0: .4, a1: .16, drops: 5, depth: 0},      // scuffed earth (431: it lay on the tourney's sand as bare cells)
  d_mud:   {rx: 10, ry: 4.8, clumps: 3, lobes: 6, rough: .5, ramp: [[92, 70, 48], [74, 56, 40], [58, 44, 32]], a0: .85, a1: .45, drops: 3, depth: 0},
  d_leaves: {leaves: true},      // fallen leaves blown in, each its own (view/marks.js leafOn)
  d_straw: {straw: true},      // a few wisps of straw crossed where the wind left them
  d_spawet: {rx: 12, ry: 6, lobes: 3, rough: .22, ramp: [[150, 186, 204], [120, 158, 180], [94, 128, 150]], a0: .55, a1: .3, drops: 2, depth: 0, glint: true}};
export const SOFT_PATCH = Object.keys(KINDS);
const CACHE = new Map(), VARS = 6, PW = 44, PH = 24;

function hs(a, b, k){ let h = Math.imul(a + 31 + k*101, 374761393) ^ Math.imul(b + 17, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; }
// a smooth value noise round the rim, so the edge wanders in lobes rather than jitters
function rimNoise(a, k, n){ let v = 0, amp = 1, tot = 0; for (let o = 0; o < 3; o++){ const f = n*(1 << o), t = a/(Math.PI*2)*f, i = Math.floor(t), u = t - i, s = u*u*(3 - 2*u);
  v += amp*((hs(i % f, o, k)*(1 - s)) + hs((i + 1) % f, o, k)*s); tot += amp; amp *= .5; } return v/tot - .5; }

/* the patch's pixels (RGBA) for a kind and a variant, PW x PH, its cell's top corner at (PW/2, PH/2 - 8) */
export function patchPixels(type, v){ const K = KINDS[type]; if (!K) return null; const k = v*37 + type.length*11 + type.charCodeAt(2)*3;
  const p = new Uint8ClampedArray(PW*PH*4), cx = PW/2 - .5 + (hs(v, 1, k) - .5)*3, cy = PH/2 + (hs(v, 2, k) - .5)*1.5, set = (x, y, c, a) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return; const o = (y*PW + x)*4; if (p[o + 3] >= a*255) return; p[o] = c[0]; p[o + 1] = c[1]; p[o + 2] = c[2]; p[o + 3] = Math.round(a*255); };
  if (K.leaves){ for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++){ const f = Math.hypot((x - cx)/17, (y - cy)/8.5) + rimNoise(Math.atan2((y - cy)*2, x - cx), k, 5)*.6; if (f > 1) continue; const c = leafOn(0, x, y, Math.min(.75, (1 - f)*1.1), 900 + k); if (c) set(x, y, [c & 255, c >> 8 & 255, c >> 16 & 255], (c & 0xffffff) ? 1 : .3); }
    return p; }
  if (K.straw){ const W = [[214, 188, 122], [190, 160, 98], [156, 128, 76]], ax = cx + (hs(v, 50, k) - .5)*6, ay = cy + 1 + (hs(v, 51, k) - .5)*3, n = 5 + v % 3, lean = (hs(v, 52, k) - .5)*1.1;      // (each stalk a line, one pixel of shade under it, blown along much one way in a loose drift, never crossed at one spot like a star, one or two strayed)
    for (let i = 0; i < n; i++){ const far = i >= n - 1 - (v & 1), a = lean + (hs(i, 53, k) - .5)*(far ? 2.4 : .9), l = 1.8 + hs(i, 54, k)*2.4, ox = ax + ((i + .5)/n - .5)*21 + (hs(i, 55, k) - .5)*(far ? 9 : 5), oy = ay + ((i*3 % n)/n - .4)*12 + (hs(i, 56, k) - .5)*3, m = Math.ceil(l*2); for (let j = -m; j <= m; j++){ const u = j/m*l, x = Math.round(ox + Math.cos(a)*u), y = Math.round(oy + Math.sin(a)*u*.5 + u*u*.02*(i & 1 ? 1 : -1)); set(x, y, W[j > m*.5 ? 0 : i % 3 === 2 ? 2 : 1], .95); set(x, y + 1, [52, 42, 34], .34); } }
    return p; }
  const tilt = (hs(v, 3, k) - .5)*.5, CL = Array.from({length: K.clumps || 1}, (_, j) => j ? [cx + (hs(v, 20 + j, k) - .5)*K.rx*2.2, cy + (hs(v, 30 + j, k) - .5)*K.ry*1.8, .55 + hs(v, 40 + j, k)*.35] : [cx, cy, 1]);
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++){
    let f = 9, dx = 0, dy = 0, ex = 0;
    for (const [qx, qy, sc] of CL){ const ddx = (x - qx)/(K.rx*sc), ddy = (y - qy)/(K.ry*sc), eex = ddx + ddy*tilt, r = Math.hypot(eex, ddy), a = Math.atan2(ddy, eex);
      const edge = 1 + rimNoise(a, k + qx, K.lobes)*K.rough*2 + (hs(x, y, k) - .5)*.06;      // the lobed rim, with a pixel's breakup on it
      if (r/edge < f){ f = r/edge; dx = ddx; dy = ddy; ex = eex; } }      // (patchy snow: a few clumps, each its own lobed shape)
    if (f > 1) continue;
    const tone = f < .45 ? 0 : f < .8 ? 1 : 2, col = K.ramp[tone];
    if (f > .9 && hs(x + 7, y + 3, k) < (f - .9)*5) continue;      // (the rim crumbles into the floor: a dither of misses, not a line)
    let c = col; if (K.depth && dy > .25 && ex > -.1 && f > .55) c = K.ramp[2].map(q => q - 14);      // (a drift's lower right in its own shade)
    if (K.glint && f < .5 && y === Math.round(cy - K.ry*.3) && Math.abs(x - cx + 2) < K.rx*.34) c = K.ramp[0].map(q => Math.min(255, q + 22));      // (the sky lying on it in one soft level streak)
    set(x, y, c, f < .6 ? K.a0 : K.a0 + (K.a1 - K.a0)*(f - .6)/.4); }
  // the loose flecks round it: a few single pixels and pairs beyond the rim (snow blown off, blood's spatter)
  for (let n = 0; n < K.drops + (K.spatter ? 4 : 0); n++){ const a = hs(n, 5, k)*Math.PI*2, d0 = 1.08 + hs(n, 6, k)*(K.spatter ? .9 : .45), x = Math.round(cx + Math.cos(a)*K.rx*d0), y = Math.round(cy + Math.sin(a)*K.ry*d0);
    set(x, y, K.ramp[1], K.a1 + .1); if (hs(n, 7, k) < .4) set(x + 1, y, K.ramp[2], K.a1); }
  return p; }

/* paint a kind's patch at a cell whose top corner is (x, y); false where the kind is not one of these */
export function softPatch(g, type, x, y, sd){ if (!KINDS[type]) return false; const v = ((sd % VARS) + VARS) % VARS, key = type + v; let c = CACHE.get(key);
  if (!c && typeof document !== 'undefined'){ c = document.createElement('canvas'); c.width = PW; c.height = PH; const q = c.getContext('2d'), im = q.createImageData(PW, PH); im.data.set(patchPixels(type, v)); q.putImageData(im, 0, 0); CACHE.set(key, c); }
  if (c) g.drawImage(c, Math.round(x - PW/2), Math.round(y + 8 - PH/2));
  return true; }
