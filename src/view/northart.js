/* The north's own art on the realm map (M6.7, iq-m5-352; the design's section 5, "the realm map's dressing", and the
   pixel-world-design rules: banded light from the upper left, coloured outlines, a contact shadow, never a flat sticker).
   Each piece its own, drawn once into a small canvas and kept:
   - plates: the Shatter's upthrust plates of red rock, two to four slabs tilted out of the ground, the lit face pale and
     glassy where the fall fused it, the far face dark, a seam of skyiron glinting;
   - shard: a cluster of star-glass spikes, cold blue-white lit along one edge, a glint that the map twinkles;
   - crater: a glassed bowl with its raised rim, its floor dark glass catching a highlight, scree on the lip;
   - tussock: the Hoarfast's tundra tussocks and heath, cotton-grass heads in summer, rimed in winter;
   - cairn: a stacked waymark cairn with its ribbons, on the high ways;
   - floe: a slab of sea ice adrift, its lit top and its blue underwater edge;
   - seal: a seal hauled out on a skerry;
   - stoneship: a standing stone with its runes (Steinholt's field);
   - shieling: a summer herder's hut of stone and turf on the high meadow, a hay rick beside it.
   Cosmetic only. */
import { poly, outline, OUT, rnd } from './realmart.js';
import { PixelLru } from '../gfx/lru.js';

const CACHE = new PixelLru('north art', 6e5, s => s && s.c ? s.c.width*s.c.height : 1);
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const S = (c, ax, ay) => ({c, ax, ay, w: c.width, h: c.height});
const px = (g, x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
const memo = (k, f) => CACHE.take(k, f);
/* a soft contact shadow under a piece, on its own canvas (an ellipse of darker pixels at the foot) */
function foot(g, ax, ay, rx, ry){ g.fillStyle = 'rgba(20,14,18,.32)'; for (let y = -ry; y <= ry; y++){ const w = Math.round(rx*Math.sqrt(Math.max(0, 1 - (y*y)/(ry*ry + .01)))); g.fillRect(ax - w, ay + y, w*2 + 1, 1); } }

export const NPAL = {
  red: ['#2a1416', '#4a2022', '#6e302a', '#94483a', '#b8684e', '#d8946c'], fused: ['#3a2c34', '#5a4652', '#86707e', '#b6a4b0'],
  glass: ['#16242e', '#22384a', '#3a5a72', '#6a90aa', '#b4d4e4', '#f0fbff'], iron: ['#2a2830', '#4a4650', '#8a8692'],
  heath: ['#3e3a26', '#56502e', '#6e6a3a', '#8c8648'], cotton: ['#f2f0e6', '#d8d4c4'], lichen: ['#a8a878', '#c4c08a'],
  ice: ['#3a5e86', '#5a86ae', '#86b0d2', '#b4d4ec', '#e2f0fa', '#ffffff'], stone: ['#3e3a46', '#5a5662', '#7c7884', '#a09ca6', '#c6c2ca'],
  turf: ['#3a4a26', '#506432', '#6a7e40'], seal: ['#3a3634', '#58524c', '#7a7268', '#9a9286'], ribbon: ['#c8402e', '#2e6ab8', '#e8c040', '#f0ece0']};

export function plates(v, size = 1){
  return memo(`plates${v}|${size}`, () => { const r = rnd(v*911 + size*37), n = 2 + Math.floor(r()*2) + size, W = 18 + size*10, H = 20 + size*12, c = cv(W, H), g = c.getContext('2d'), ax = Math.floor(W/2), ay = H - 4, P = NPAL.red;
    foot(g, ax, ay, W*.38, 2);
    const slabs = []; for (let i = 0; i < n; i++) slabs.push({x: ax + (r() - .5)*W*.55, lean: (r() - .5)*.9, w: 3 + r()*3 + size, h: H*(.45 + r()*.45), d: r()});
    slabs.sort((a, b) => a.d - b.d);
    for (const s of slabs){ const b0 = [s.x - s.w, ay - 1], b1 = [s.x + s.w, ay], t0 = [s.x - s.w*.6 + s.lean*s.h*.5, ay - s.h], t1 = [s.x + s.w*.3 + s.lean*s.h*.5, ay - s.h*.9];
      poly(g, [b0, [s.x, ay + 1], [t1[0] - s.w*.3, t1[1] + 1], t0], P[3]);      // the lit face
      poly(g, [[s.x, ay + 1], b1, t1, [t1[0] - s.w*.3, t1[1] + 1]], P[1]);      // the far face
      for (let k = 0; k < s.h*.8; k++){ const t = k/(s.h*.8), x = b0[0] + (t0[0] - b0[0])*t, y = b0[1] + (t0[1] - b0[1])*t; px(g, x + 1, y, t > .55 ? NPAL.fused[3] : P[4]); }      // its lit edge, glassed near the top
      for (let k = 0; k < 3 + size; k++){ const t = r(), x = s.x - s.w*.4 + (r() - .5)*s.w*.6 + s.lean*s.h*t*.5, y = ay - s.h*t; px(g, x, y, r() < .5 ? P[2] : NPAL.fused[2]); }      // its strata
      if (r() < .5){ const t = .3 + r()*.4; px(g, s.x + s.lean*s.h*t*.5 - 1, ay - s.h*t, NPAL.iron[2]); px(g, s.x + s.lean*s.h*t*.5, ay - s.h*t, NPAL.glass[5]); } }      // a seam of skyiron glinting
    for (let k = 0; k < 6 + size*3; k++) px(g, ax + (r() - .5)*W*.8, ay - r()*2, P[r() < .5 ? 2 : 3]);      // scree
    outline(c, '#1e0c0e'); return S(c, ax, ay); });
}
export function shard(v){
  return memo(`shard${v}`, () => { const r = rnd(v*313 + 9), W = 14, H = 18, c = cv(W, H), g = c.getContext('2d'), ax = 7, ay = H - 3, P = NPAL.glass; foot(g, ax, ay, 4, 1);
    const n = 3 + Math.floor(r()*3), sp = []; for (let i = 0; i < n; i++) sp.push({x: ax + (r() - .5)*7, h: 5 + r()*10, lean: (r() - .5)*1.6, w: 1 + r()*1.4});
    sp.sort((a, b) => a.h - b.h);
    for (const s of sp){ const tip = [s.x + s.lean*s.h*.3, ay - s.h]; poly(g, [[s.x - s.w, ay], [s.x, ay + .5], tip], P[3]); poly(g, [[s.x, ay + .5], [s.x + s.w, ay], tip], P[1]);
      for (let k = 0; k < s.h; k++){ const t = k/s.h; px(g, s.x - s.w*(1 - t) + (tip[0] - s.x)*t, ay - s.h*t, t > .7 ? P[5] : P[4]); } }
    outline(c, '#0e1a24'); return S(c, ax, ay); });
}
export function crater(v, size = 1){
  return memo(`crater${v}|${size}`, () => { const r = rnd(v*577 + size*3), R = 9 + size*6, W = R*2 + 8, H = R + 10, c = cv(W, H), g = c.getContext('2d'), ax = Math.floor(W/2), ay = Math.floor(H/2) + 2;
    const ring = k => { const pts = []; for (let i = 0; i < 18; i++){ const a = i/18*Math.PI*2; pts.push([ax + Math.cos(a)*R*k*(1 + (r() - .5)*.12), ay + Math.sin(a)*R*k*.5]); } return pts; };
    poly(g, ring(1.15), NPAL.red[2]); poly(g, ring(1), NPAL.red[3]);      // the raised rim, its lit outer slope
    poly(g, ring(.82), NPAL.glass[1]); poly(g, ring(.6), NPAL.glass[2]);      // the glassed floor, darker to the far side
    for (let i = 0; i < R*1.2; i++){ const a = Math.PI*(1.05 + r()*.7), d = R*(.86 + r()*.12); px(g, ax + Math.cos(a)*d, ay + Math.sin(a)*d*.5, NPAL.red[5]); }      // the rim's lit lip (towards the light)
    for (let i = 0; i < R*.8; i++){ const a = r()*Math.PI*2, d = R*(.6 + r()*.3); px(g, ax + Math.cos(a)*d, ay + Math.sin(a)*d*.5, NPAL.glass[3]); }
    { const hx = ax - R*.25, hy = ay - R*.08; px(g, hx, hy, NPAL.glass[5]); px(g, hx + 1, hy, NPAL.glass[4]); px(g, hx - 1, hy + 1, NPAL.glass[4]); }      // a highlight on the glass
    for (let i = 0; i < R*1.5; i++){ const a = r()*Math.PI*2, d = R*(1.1 + r()*.35); px(g, ax + Math.cos(a)*d, ay + Math.sin(a)*d*.5, NPAL.red[r() < .5 ? 1 : 4]); }      // ejecta on the lip
    outline(c, '#1e0c0e'); return S(c, ax, ay + Math.round(R*.5)); });
}
export function tussock(v, rimed){      /* three sizes: a few stalks through the snow, a clump arching from its crown, a broad hummock */
  return memo(`tus${v}|${rimed ? 1 : 0}`, () => { const r = rnd(v*101 + 4), big = [0, 1, 2, 1, 0, 1, 1, 2][v % 8], W = [7, 13, 20][big], H = [7, 10, 12][big], c = cv(W, H), g = c.getContext('2d'), ax = W >> 1, ay = H - 3, P = NPAL.heath, hw = [1, 3, 7][big];
    if (big) for (let x = -hw - 2; x <= hw + 2; x++){ const t = 1 - Math.abs(x)/(hw + 2.5), h = Math.round(t*big*1.4); for (let k = -1; k <= h; k++) px(g, ax + x, ay + 1 - k, rimed ? (k === h ? '#f4f8fc' : x > 0 ? '#c2cfdf' : '#dde6f0') : P[k === h ? 1 : 0]); }      // the hummock it grows on
    for (let k = 0, n = [3, 9, 17][big]; k < n; k++){ const x0 = (r()*2 - 1)*hw, out = x0/(hw + .5) + (r() - .5)*.5, h = 2 + r()*[2, 4, 4.5][big]*(1 - Math.abs(x0)/(hw + 1.5)*.6), y0 = ay - Math.round(big*1.2*(1 - Math.abs(x0)/(hw + 2)));
      for (let i = 0; i < h; i++) px(g, Math.round(ax + x0 + out*i*i*.16), Math.round(y0 - i + (Math.abs(out) > .7 && i > 3 ? 1 : 0)), i >= h - 1 ? (rimed && r() < .5 ? '#eef3f8' : P[3]) : i < 1 ? P[0] : P[out < 0 ? 2 : 1]); }
    if (!rimed && r() < .5){ px(g, ax - 1, ay - 4, NPAL.cotton[0]); px(g, ax + 2, ay - 3, NPAL.cotton[1]); }      // cotton-grass heads
    if (big && r() < .4) px(g, ax + 3, ay, NPAL.lichen[r() < .5 ? 0 : 1]);
    return S(c, ax, ay); });
}
export function cairn(v){
  return memo(`cairn${v}`, () => { const r = rnd(v*71 + 2), c = cv(12, 16), g = c.getContext('2d'), ax = 6, ay = 13, P = NPAL.stone; foot(g, ax, ay, 4, 1);
    for (let k = 0; k < 6; k++){ const w = 4 - k*.55, y = ay - 1 - k*1.8, x = ax + (r() - .5); poly(g, [[x - w, y], [x + w, y], [x + w*.8, y - 1.8], [x - w*.8, y - 1.8]], P[k & 1 ? 2 : 3]); px(g, x - w + .5, y - 1, P[4]); px(g, x + w - 1, y - .5, P[1]); }
    // the ribbons tied to its top stone, blowing in the wind
    const tx = ax, ty = ay - 11; for (let k = 0; k < 3; k++){ const col = NPAL.ribbon[(v + k) % 4]; for (let i = 0; i < 3; i++) px(g, tx + 1 + i, ty + k + (i > 1 ? 1 : 0), col); }
    outline(c, OUT); return S(c, ax, ay); });
}
export function floe(v){
  return memo(`floe${v}`, () => { const r = rnd(v*29 + 5), W = 12 + Math.floor(r()*10), H = 8, c = cv(W, H), g = c.getContext('2d'), ax = Math.floor(W/2), ay = 5, P = NPAL.ice;
    const pts = []; for (let i = 0; i < 9; i++){ const a = i/9*Math.PI*2; pts.push([ax + Math.cos(a)*(W/2 - 1)*(.75 + r()*.3), ay + Math.sin(a)*2.4*(.7 + r()*.4)]); }
    poly(g, pts.map(([x, y]) => [x, y + 1.4]), P[1]); poly(g, pts, P[4]); for (let k = 0; k < W*.6; k++) px(g, ax + (r() - .6)*W*.6, ay - 1 + (r() - .5)*2, P[5]);
    return S(c, ax, ay); });
}
export function seal(v){
  return memo(`seal${v}`, () => { const r = rnd(v*7 + 1), c = cv(9, 5), g = c.getContext('2d'), P = NPAL.seal, f = r() < .5;
    poly(g, f ? [[1, 4], [7, 4], [8, 2], [5, 1], [2, 2]] : [[1, 4], [7, 4], [6, 2], [3, 1], [0, 2]], P[1]); px(g, f ? 7 : 1, 2, P[3]); px(g, f ? 4 : 4, 2, P[2]);
    outline(c, '#1a1614'); return S(c, 4, 4); });
}
export function runestone(v){
  return memo(`rune${v}`, () => { const r = rnd(v*53 + 3), H = 12 + Math.floor(r()*5), c = cv(8, H + 3), g = c.getContext('2d'), ax = 4, ay = H + 1, P = NPAL.stone; foot(g, ax, ay, 3, 1);
    poly(g, [[1, ay], [4, ay + 1], [4, 1], [2, 2]], P[3]); poly(g, [[4, ay + 1], [7, ay], [6, 2], [4, 1]], P[1]);
    for (let y = 4; y < ay - 1; y += 2) px(g, 2 + (y & 2 ? 1 : 0), y, '#8a2a20');      // the runes, picked out in red
    outline(c, OUT); return S(c, ax, ay); });
}
export function shieling(v, snow){
  return memo(`shiel${v}|${snow ? 1 : 0}`, () => { const r = rnd(v*19 + 8), c = cv(18, 14), g = c.getContext('2d'), ax = 8, ay = 11, P = NPAL.stone, T = NPAL.turf; foot(g, ax, ay, 7, 2);
    poly(g, [[2, ay - 1], [8, ay + 2], [8, ay - 4], [2, ay - 7]], P[3]); poly(g, [[8, ay + 2], [14, ay - 1], [14, ay - 7], [8, ay - 4]], P[1]);      // the walls
    poly(g, [[1, ay - 7], [8, ay - 4], [9, ay - 10], [3, ay - 12]], snow ? '#e6edf6' : T[2]); poly(g, [[8, ay - 4], [15, ay - 7], [9, ay - 10]], snow ? '#c4d0e2' : T[0]);      // the turf roof
    px(g, 6, ay - 3, '#1a120c'); px(g, 6, ay - 2, '#1a120c');      // the door
    if (!snow){ poly(g, [[14, ay + 1], [17, ay + 1], [16.5, ay - 4], [14.5, ay - 4]], '#c4a652'); px(g, 15, ay - 5, '#dcc46c'); }      // the hay rick
    outline(c, OUT); return S(c, ax, ay); });
}
/* the second pass (iq-m5-352, the coordinator: "a flat red field with one crystal shard sprite repeated as stickers ...
   little relief, no clustering, no variety, places as plain house clusters"): formations of several kinds and sizes, and
   the places' own forms on the map. Each lit from the upper left in bands, outlined, its contact shadow at its foot.
   - mesa: a butte of the red rock in strata, its lit face pale, its far face dark, scree fanned at its foot
   - spire: a great star-glass spire thrown up by an old fall, taller than a house, its facets catching the light
   - scrub: the Shatter's hardy rust-brush and grey thorn, low and clumped
   - scree: a fan of broken red stone and glass at a slope's foot
   - nunatak: a broken ridge of dark rock standing out of the ice sheet, snow along its ledges, no two alike
   - seastack: a stack of the Skerry Coast standing in the sea, birds' white on its ledges, surf at its foot
   - stake: one stake of a palisade, its point sharpened (boomtown's raw planks paler)
   - lavvu: a herder's tent of hides on its poles, smoke from its top
   - placeMark: a northern place's mark by its square (whale jawbones, the long fire, the steaming pools, the star-stone,
     a rune stone, a glass oven, sleds, a log stack, an ice carving)
   - sledrun / icepost: the sled runs' twin tracks are painted (realmmap.js); their poles, and the ice road's spruce poles */
export function mesa(v, size = 1){
  return memo(`mesa${v}|${size}`, () => { const r = rnd(v*977 + size*61), W = 26 + size*14, H = 18 + size*12, c = cv(W, H), g = c.getContext('2d'), ax = Math.floor(W/2), ay = H - 5, P = NPAL.red;
    foot(g, ax, ay + 1, W*.42, 3);
    const tw = W*(.26 + r()*.08), th = H*(.55 + r()*.2), bw = W*.42, skew = (r() - .5)*4;
    const L = [[ax - bw, ay], [ax - tw + skew, ay - th], [ax + skew, ay - th - 2], [ax, ay + 2]], Rr = [[ax, ay + 2], [ax + skew, ay - th - 2], [ax + tw + skew, ay - th], [ax + bw, ay]];
    poly(g, L, P[4]); poly(g, Rr, P[2]);
    poly(g, [[ax - tw + skew, ay - th], [ax + skew, ay - th - 2], [ax + tw + skew, ay - th], [ax + skew, ay - th + 3]], P[5]);      // the flat top, catching the sky
    for (let k = 1; k < 5 + size; k++){ const y = ay - th*k/(5 + size); for (let x = Math.ceil(ax - bw + (bw - tw)*k/(5 + size)); x < ax + bw - (bw - tw)*k/(5 + size); x++) if (r() < .8) px(g, x + skew*k/(5 + size), y + (x > ax ? 1 : 0), x > ax ? P[1] : (k & 1 ? P[3] : NPAL.fused[3])); }      // the strata
    for (let k = 0; k < 10 + size*6; k++){ const x = ax + (r() - .5)*W*.95, y = ay + 1 + r()*3; px(g, x, y, P[r() < .5 ? 2 : 3]); }      // scree
    outline(c, '#1e0c0e'); return S(c, ax, ay); });
}
export function spire(v){
  return memo(`spire${v}`, () => { const r = rnd(v*331 + 77), W = 20, H = 34, c = cv(W, H), g = c.getContext('2d'), ax = 10, ay = H - 4, P = NPAL.glass; foot(g, ax, ay, 7, 2);
    const parts = [[0, 26, 3.2, -.2], [-4, 14, 2.2, -.5], [4, 17, 2, .45], [-2, 9, 1.4, -.8], [6, 8, 1.3, .9]];
    for (const [dx, h, w, lean] of parts){ const x = ax + dx, tip = [x + lean*h*.3, ay - h]; poly(g, [[x - w, ay], [x, ay + 1], tip], P[3]); poly(g, [[x, ay + 1], [x + w, ay], tip], P[1]);
      for (let k = 0; k < h; k++){ const t = k/h; px(g, x - w*(1 - t)*.5 + (tip[0] - x)*t, ay - h*t, t > .8 ? P[5] : P[4]); } }
    for (let k = 0; k < 8; k++) px(g, ax + (r() - .5)*14, ay + r()*2, NPAL.red[r() < .5 ? 2 : 4]);
    outline(c, '#0e1a24'); return S(c, ax, ay); });
}
export function scrub(v){
  return memo(`scrub${v}`, () => { const r = rnd(v*41 + 13), c = cv(10, 7), g = c.getContext('2d'), ax = 5, ay = 5; foot(g, ax, ay, 3, 1);
    const C = r() < .5 ? ['#5a3a2a', '#7a4e34', '#9a6a44'] : ['#4a4a3a', '#6a6a52', '#8a8a6a'];
    for (let k = 0; k < 9; k++){ const x = ax + Math.round((r() - .5)*7), h = 1 + Math.floor(r()*3); for (let i = 0; i < h; i++) px(g, x, ay - i, C[i === h - 1 ? 2 : i ? 1 : 0]); }
    return S(c, ax, ay); });
}
export function scree(v){
  return memo(`scree${v}`, () => { const r = rnd(v*83 + 19), W = 18, c = cv(W, 8), g = c.getContext('2d'), ax = 9, ay = 4;
    for (let k = 0; k < 40; k++){ const t = r(), x = ax + (r() - .5)*W*t, y = ay - 2 + t*4; px(g, x, y, r() < .12 ? NPAL.glass[3] : NPAL.red[r() < .5 ? 2 : 3]); }
    return S(c, ax, ay); });
}
export function nunatak(v){
  return memo(`nun${v}`, () => { const r = rnd(v*211 + 3), W = 46, H = 32, c = cv(W, H), g = c.getContext('2d'), ay = H - 6, P = NPAL.stone, n = 2 + Math.floor(r()*2.6), R = [], flip = r() < .5; foot(g, 23, ay + 1, 15, 3);
    /* a ridge of two to four broken heads, the tallest off centre, each its own width; the line between them never smooth */
    let x0 = 23 - n*4.2; for (let i = 0; i < n; i++){ const w = 7 + r()*6, h = (i === (flip ? n - 1 : Math.min(1, n - 1)) ? 15 + r()*8 : 6 + r()*8); R.push([x0 + w*.5, h, w]); x0 += w*.72; }
    const top = x => { let t = 0; for (const [cx, h, w] of R){ const d = Math.abs(x - cx - (x > cx ? w*.06 : 0))/w; if (d < 1) t = Math.max(t, h*(1 - Math.pow(d, 1.25))); } return t ? t + Math.sin(x*2.3 + v*5)*.9 + Math.sin(x*.9 + v)*.9 : 0; };
    for (let x = 1; x < W - 1; x++){ const t = Math.round(top(x)); if (t < 2) continue; const sl = top(x - 1.5) - top(x + 1.5), far = sl > 0, lap = Math.round(Math.sin(x*.55 + v)*1.2 + Math.abs(x - 23)*.05);
      for (let k = 0; k <= t; k++){ const y = ay + lap - k, m = k/t, rib = Math.sin(x*1.35 + k*.33 + v*3) + Math.sin(x*.52 - k*.5 + v)*.7;      /* (ribs and gullies running down the face) */
        let col = far ? (rib > .7 ? P[1] : P[0]) : rib > .9 ? P[3] : rib < -.9 ? P[1] : P[2];
        const led = ((k + Math.round(x*(far ? -.35 : .35)) + v) % 6 + 6) % 6; if (led === 0 && rib > -.3 && m < .9 && r() < (far ? .45 : .8)) col = far ? NPAL.ice[3] : NPAL.ice[5];      /* (snow along its ledges) */
        if (k >= t - 1 && !far && t > 4) col = NPAL.ice[5]; if (k < 2 + (rib > 0 ? 1 : 0)) col = far ? NPAL.ice[3] : NPAL.ice[4]; px(g, x, y, col); } }
    /* stones it has shed, lying on the ice to its lee */
    for (let k = 0; k < 4; k++){ const x = Math.round(23 + (r() - .3)*26), y = ay + 2 + Math.floor(r()*3); px(g, x, y, P[1]); px(g, x + 1, y, P[0]); if (r() < .5) px(g, x, y - 1, P[2]); }
    return S(c, 23, ay); });
}
export function seastack(v){
  return memo(`stack${v}`, () => { const r = rnd(v*149 + 31), W = 16, H = 26 + Math.floor(r()*8), c = cv(W, H), g = c.getContext('2d'), ax = 8, ay = H - 3, P = NPAL.stone;
    const w = 4 + r()*2; poly(g, [[ax - w, ay], [ax - w + 1, 5], [ax, 3], [ax, ay + 1]], P[3]); poly(g, [[ax, ay + 1], [ax, 3], [ax + w - 1, 6], [ax + w, ay]], P[1]);
    for (let k = 0; k < 6; k++){ const y = 8 + k*(ay - 10)/6; px(g, ax - w + 2 + (k & 1), y, '#f0ece4'); }      // the birds' ledges
    poly(g, [[ax - w, 6], [ax, 2], [ax + w - 1, 6], [ax, 5]], '#5a6a3a');      // its grassy top
    for (let x = 0; x < W; x++) if (r() < .6) px(g, x, ay + 1 + (r() < .3 ? 1 : 0), '#e8f2f8');      // surf at its foot
    outline(c, '#141820'); return S(c, ax, ay); });
}
export function stake(v, raw){
  return memo(`stake${v}|${raw ? 1 : 0}`, () => { const c = cv(4, 11), g = c.getContext('2d'), C = raw ? ['#a88a5e', '#c8a878', '#6e5634'] : ['#5a4430', '#7a5e40', '#3a2c1e'], h = 5 + (v % 3);
    g.fillStyle = C[0]; g.fillRect(1, 10 - h, 1, h); g.fillStyle = C[1]; g.fillRect(2, 11 - h, 1, h - 1); px(g, 1, 9 - h, C[2]); px(g, 2, 9 - h, C[1]);
    return S(c, 2, 10); });
}
export function lavvu(v){
  return memo(`lavvu${v}`, () => { const r = rnd(v*91 + 5), c = cv(14, 17), g = c.getContext('2d'), ax = 7, ay = 14, H = r() < .5 ? ['#c8a87a', '#a8885a', '#7a6040'] : ['#8a6a4a', '#6a4e34', '#4a3424']; foot(g, ax, ay, 6, 1);
    poly(g, [[1, ay], [7, 3], [7, ay + 1]], H[0]); poly(g, [[7, ay + 1], [7, 3], [13, ay]], H[1]);
    for (const [x0, x1] of [[5, 6], [8, 9], [7, 7]]){ px(g, x0, 2, '#4a3420'); px(g, x1, 1, '#4a3420'); }      // the poles crossing out of the smoke hole
    px(g, 7, ay - 3, '#1a120c'); px(g, 7, ay - 2, '#1a120c'); px(g, 6, ay - 2, '#1a120c');      // the door flap
    for (let y = 6; y < ay; y += 4) for (let x = 7 - (y - 3)*.5; x < 7 + (y - 3)*.5; x += 1) if ((x | 0) % 3 === 0) px(g, x, y, H[2]);      // its lacings
    outline(c, OUT); return S(c, ax, ay); });
}
export function placeMark(kind, v){
  return memo(`pm${kind}${v}`, () => { const r = rnd(v*7 + kind.length*31), c = cv(24, 20), g = c.getContext('2d'), ax = 12, ay = 16; foot(g, ax, ay, 8, 2);
    if (kind === 'whalebones'){ for (const sd of [-1, 1]) for (let k = 0; k < 14; k++){ const t = k/13, x = ax + sd*(6 - 5.4*t*t), y = ay - Math.sin(t*Math.PI/2)*14; px(g, x, y, '#f0e8d4'); px(g, x + sd*.8, y, k > 9 ? '#d8ccb0' : '#b8aa8c'); } }
    else if (kind === 'longfire'){ g.fillStyle = '#5a5662'; g.fillRect(ax - 7, ay - 2, 14, 3); g.fillStyle = '#e8702a'; g.fillRect(ax - 6, ay - 3, 12, 2); for (let k = 0; k < 6; k++) px(g, ax - 5 + k*2, ay - 4 - (k & 1), '#ffd060'); }
    else if (kind === 'pools'){ for (const [dx, dy, rr] of [[-4, 0, 4], [4, 1, 3]]){ poly(g, Array.from({length: 10}, (_, i) => [ax + dx + Math.cos(i/10*6.28)*(rr + 1), ay + dy + Math.sin(i/10*6.28)*(rr + 1)*.5]), '#6a6670'); poly(g, Array.from({length: 10}, (_, i) => [ax + dx + Math.cos(i/10*6.28)*rr, ay + dy + Math.sin(i/10*6.28)*rr*.5]), '#7ab8d0'); }
      for (let k = 0; k < 10; k++) px(g, ax - 6 + r()*12, ay - 4 - r()*10, 'rgba(240,244,250,.7)'); }
    else if (kind === 'starstone'){ poly(g, [[ax - 6, ay], [ax - 3, ay - 7], [ax + 3, ay - 8], [ax + 6, ay]], '#3a3a4c'); poly(g, [[ax - 3, ay - 7], [ax + 3, ay - 8], [ax, ay - 4]], '#6a6a86'); px(g, ax - 1, ay - 6, '#c4ecfa'); for (const x of [-9, 9]){ g.fillStyle = '#6a4e30'; g.fillRect(ax + x, ay - 7, 1, 7); } g.fillStyle = '#c03a2a'; g.fillRect(ax + 2, ay - 14, 4, 2); g.fillStyle = '#5a4430'; g.fillRect(ax + 2, ay - 14, 1, 7); }
    else if (kind === 'runestone'){ poly(g, [[ax - 3, ay], [ax - 2, ay - 13], [ax, ay - 14], [ax, ay + 1]], '#a09ca6'); poly(g, [[ax, ay + 1], [ax, ay - 14], [ax + 3, ay - 12], [ax + 3, ay]], '#5a5662'); for (let y = ay - 11; y < ay - 1; y += 2) px(g, ax - 1, y, '#b83a2a'); }
    else if (kind === 'glassoven'){ poly(g, Array.from({length: 12}, (_, i) => [ax + Math.cos(i/12*6.28)*6, ay - 4 + Math.sin(i/12*6.28)*6*(i > 6 ? .4 : 1)]), '#a85a3a'); px(g, ax, ay - 3, '#ffb040'); px(g, ax + 1, ay - 3, '#ffd060'); g.fillStyle = '#8a4a30'; g.fillRect(ax - 1, ay - 13, 3, 4); }
    else if (kind === 'sleds'){ for (const dy of [-3, 1]){ g.fillStyle = '#6a4e34'; g.fillRect(ax - 7, ay + dy, 13, 1); g.fillStyle = '#a8885a'; g.fillRect(ax - 6, ay + dy - 2, 10, 2); px(g, ax + 6, ay + dy - 1, '#6a4e34'); } }
    else if (kind === 'logs'){ for (let k = 0; k < 3; k++){ g.fillStyle = '#5a4430'; g.fillRect(ax - 8 + k, ay - 2 - k*2, 16 - k*2, 2); g.fillStyle = '#d8b888'; g.fillRect(ax - 9 + k, ay - 2 - k*2, 1, 2); } }
    else if (kind === 'icecarve'){ g.fillStyle = '#e8eef6'; g.fillRect(ax - 3, ay - 2, 6, 3); poly(g, [[ax - 2, ay - 2], [ax - 1, ay - 11], [ax + 2, ay - 10], [ax + 2, ay - 2]], '#a8d8ec'); px(g, ax, ay - 9, '#f4fcff'); }
    outline(c, OUT); return S(c, ax, ay); });
}
export function icepost(v){
  return memo(`ipost${v}`, () => { const c = cv(5, 12), g = c.getContext('2d'); g.fillStyle = '#4a3a2a'; g.fillRect(2, 2, 1, 9); px(g, 1, 2, '#3a5a34'); px(g, 3, 3, '#3a5a34'); px(g, 2, 1, '#4a6a3a'); px(g, 3, 6, '#c03a2a');
    return S(c, 2, 10); });
}

/* A northern house in little (the look over, 2 Jan: "one green loaf copied twenty times, no doors, windows or smoke"): a
   turf longhouse as the north builds them, on the plot w x d a southern house would take: low walls of boulders, sods or
   planks, a boarded gable end with its door and crossed barge boards, a shaggy steep roof sagging a little between its
   posts, the smoke hole in it with its weather board. Six forms (a long hall, one with its byre built on lower, one with a
   porch, a farm of two or three gables in a row, a short old house slumped and half grown over, a hall with its wood
   stacked along it), the turf fresh, heathery, straw-brown or peat-dark by its age. Snow (0 to 3, by the month) lies
   deep to one end, thin to the other, and never by the smoke hole, where the hearth melts it. Returns win and smoke as
   realmart.js house does */
const TURFS = [['#35431f', '#4b5c2c', '#62753a', '#7f9150'], ['#433f22', '#5e5730', '#7a7040', '#968a54'], ['#4c3c22', '#6a5532', '#876e44', '#a4895a'], ['#2f2c20', '#45402c', '#5c553a', '#756c4c'], ['#3c4a2a', '#54653a', '#6c7e4a', '#8a9a62']];
const OTHER = {felt: ['#6e624e', '#94866c', '#b8a888', '#d4c6a6'], shingle: ['#4a4640', '#666058', '#847c72', '#a29a8e'], slate: ['#2e3040', '#424660', '#5a607e', '#7a809c'], dark: ['#242126', '#36313a', '#4a454e', '#5e5862'], brown: ['#4a3022', '#6a442c', '#8a5a3a', '#a8744c'], straw: ['#7a6230', '#a0843e', '#c4a652', '#dcc46c']};
const SNOWY = ['#aab8d0', '#ccd6e8', '#e8eef8', '#ffffff'], DOORS = ['#7a2e22', '#a8742c', '#3e5a72', '#5a4028', '#4e6a3a'], BOARDS = ['#55371f', '#7c5433', '#a0744a', '#d0a874'];
export function longhouse(w, d, hw, rh, style, wall, v, tone){
  const sn = style.snow === true ? 1 : style.snow | 0;
  return memo(`lh${w}|${d}|${hw}|${rh}|${style.roof}|${style.wall}|${sn}|${tone}|${v}`, () => { const r = rnd(v*7919 + tone*131 + w*17 + d*5 + 3); for (let i = 0; i < 4; i++) r();
    const R = OTHER[style.roof] && style.roof !== 'straw' ? OTHER[style.roof] : TURFS[tone % TURFS.length], turfy = !OTHER[style.roof] || style.roof === 'straw', pw = w + d + 16, c = cv(pw, (w + d)/2 + hw + rh + 18), g = c.getContext('2d'), ox = d + 7, oy = hw + rh + 10, win = []; let smoke = null;
    const Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z], nz = (a, b, s) => { const f = (i, j) => { let h = Math.imul(i + 57, 374761393) ^ Math.imul(j + 91, 668265263) ^ Math.imul(v*13 + s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; }, i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j; return (f(i, j)*(1 - p) + f(i + 1, j)*p)*(1 - q) + (f(i, j + 1)*(1 - p) + f(i + 1, j + 1)*p)*q; };
    const door = DOORS[Math.floor(r()*5)], drift = r() < .5 ? 1 : -1, warm = r();
    /* one roof on its walls: along x (ax 0: its long side lit, its gable end in shade) or along y (ax 1: the gable lit) */
    const block = (ax, x0, y0, L, D, H, Z, o = {}) => { const P = ax ? (u, t, z) => Q(x0 + t, y0 + u, z) : (u, t, z) => Q(x0 + u, y0 + t, z), sg = ax ? -1 : 1, lit = ax ? 0 : 1, W = wall, e = 1, drop = 1.4;
      poly(g, [P(0, D, 0), P(L, D, 0), P(L, D, H), P(0, D, H)], W[lit ? 2 : 1]);      /* the long wall, its stones or sods in courses */
      for (let u = 0; u < L; u++) for (let z = 1; z < H; z++) if ((u*2 + z*3 + v) % 5 < 2){ const [a, b] = P(u + .5, D, z); px(g, a, b, W[(u + z) % 3 === 0 ? (lit ? 1 : 0) : lit ? 1 : 2]); }
      const gT = H + Z, B = BOARDS, k0 = lit ? 0 : 1;      /* the gable end, boarded up to the ridge */
      poly(g, [P(L, 0, 0), P(L, D, 0), P(L, D, H), P(L, D/2, gT), P(L, 0, H)], o.stone ? W[lit ? 1 : 2] : B[k0 + 1]);
      if (!o.stone) for (let t = .5; t < D; t += 1){ const top = H + Z*(1 - Math.abs(t - D/2)/(D/2)); for (let z = 0; z < top; z++){ const [a, b] = P(L, t, z); if (Math.floor(t) % 2) px(g, a, b, B[k0 + (z > H ? 1 : 0)]); else if (nz(t, z, 4) > .72) px(g, a, b, B[k0 + 2]); } }
      for (let t = 0; t < D; t += 1){ const [a, b] = P(L, t + .5, .6); px(g, a, b, W[0]); }
      if (o.door){ const [a, b] = P(L, D/2, 0), x = Math.round(a) - 1, y = Math.round(b), h = Math.min(5, Math.round(H + Z*.45)); g.fillStyle = B[3]; g.fillRect(x - 1, y - h - 1, 4, h + 1); g.fillStyle = '#1c120e'; g.fillRect(x, y - h, 2, h); if (o.door > 1){ g.fillStyle = door; g.fillRect(x, y - h, 2, h); px(g, x + 1, y - h, '#1c120e'); } win.push([x, y - h + 1]); }
      else if (o.eye){ const [a, b] = P(L, D/2, H + Z*.28); g.fillStyle = '#1e1a22'; g.fillRect(Math.round(a), Math.round(b), 2, 2); px(g, a, b, '#8a7a52'); win.push([Math.round(a), Math.round(b)]); }
      /* the roof's near slope, pixel by pixel: u along the ridge, k from the ridge (0) to the eave (1) */
      const sag = (o.sag || .8)*.6, hu = L*(o.hole || .45), run = D/2 + e + Z + drop, xs = [P(-1, 0, 0), P(L + 1, 0, 0), P(-1, D + 1, 0), P(L + 1, D + 1, 0)].map(q => q[0]), snows = (u, k) => { if (!sn || o.hole && Math.hypot(u - hu, (k - .1)*run*.7) < 1.9 + warm*1.3) return false; const q = nz(u*.28, k*.9, 7), b = (u/L - .5)*drift*.55; return k < (sn > 2 ? .5 : sn > 1 ? .2 : -.06) + q*(sn > 2 ? .6 : .45) + b - warm*.2; };
      for (let sx = Math.floor(Math.min(...xs)) - 1; sx <= Math.max(...xs) + 1; sx++) for (let sy = 0; sy < c.height; sy++){ const X = (sx + .5 - ox)*sg - (x0 - y0)*sg, Y = sy + .5 - oy - (x0 + y0)/2, k = (Y - X/2 - D/2 + gT)/run, t = D/2 + k*(D/2 + e), u = X + t;
        if (u < -.9 || u > L + 1) continue; const s0 = Math.sin(Math.max(0, Math.min(1, u/L))*Math.PI)*sag/run, s1 = 1 + (turfy ? (nz(u*.8, 9, 5) - .5)*1.7/run : 0); if (k < s0 - .02 || k > s1) continue;
        const q = nz(u*.4, k*2.6, 1), course = turfy ? (k*run + u*.15) % 3.2 < .8 && q > .45 : Math.floor(k*run) % 2 === 1; let i = lit ? q > .74 ? 3 : 2 : q > .7 ? 2 : 1; if (course) i--; if (k > s1 - 1/run) i = 0; if (k < s0 + 1/run) i = Math.min(3, i + 1);
        let col = R[Math.max(0, i)]; if (snows(u, k)){ const edge = !snows(u, k + 1.1/run); col = edge ? SNOWY[0] : SNOWY[k < s0 + 1/run ? 3 : lit ? q > .5 ? 3 : 2 : q > .55 ? 2 : 1]; } px(g, sx, sy, col); }
      if (!o.stone){ for (const s of [0, 1]) for (let f = 0; f <= 1.001; f += 1/Math.max(4, D*1.5)){ const t = s ? D/2 + f*(D/2 + e) : D/2 - f*D/2, [a, b] = P(L + (s ? .9 : .1), t, gT - f*(Z + (s ? drop : 0))); px(g, a, b, B[s ? 3 : 2]); }      /* the barge boards down both slopes, crossed at the peak */
        if (o.horn){ const [a, b] = P(L + .9, D/2, gT); px(g, a - 1, b - 1, B[2]); px(g, a + 1, b - 1, B[2]); px(g, a - 2, b - 2, B[3]); px(g, a + 2, b - 2, B[3]); } }
      if (o.hole){ const [a, b] = P(hu, D/2, gT - .6), x = Math.round(a), y = Math.round(b); g.fillStyle = '#16100e'; g.fillRect(x - 1, y, 3, 1); g.fillStyle = B[2]; g.fillRect(x - 1, y - 1, 3, 1); px(g, x - 1, y, B[1]); smoke = smoke || [x, y - 2]; } };
    const ax = w >= d ? 0 : 1, L0 = Math.max(w, d) + 2, D0 = Math.min(w, d), D = Math.max(6, Math.min(7.4, D0*.72)), pad = (D0 - D)/2, at = (u, t) => ax ? [t, u] : [u, t], f = v % 6, pile = (u0, n, t) => { for (let i = 0; i < n; i++) for (let z = 0; z < 3; z++){ const [a, b] = Q(...at(u0 + i, t), z + .5); px(g, a, b, (i + z) % 2 ? '#c49a66' : '#7a5434'); } };
    if (f === 3 && w >= 9){ const n = w >= 12 ? 3 : 2, u = w/n; for (let i = 0; i < n; i++) block(1, i*u + .3, 1 + (i === 1 && n > 2 ? 0 : .8), d - 1, u - .4, hw, rh*.82, {door: i === (n > 2 ? 1 : v >> 3 & 1) ? 2 : 0, eye: 1, horn: i === 0, hole: i === n - 1 ? .5 : 0, sag: .4}); }
    else if (f === 1){ const a = L0*.64, [x, y] = at(0, pad); block(ax, x, y, a, D, hw, rh, {hole: .55, horn: 1}); const [x2, y2] = at(a, pad + D*.14); block(ax, x2, y2, L0 - a, D*.8, Math.max(2, hw - 1), rh*.66, {door: 1, sag: .3}); const [x3, y3] = at(a*.38, pad + D - 1); block(1 - ax, x3, y3, 2.8, 3.6, hw - .4, rh*.4, {door: 2, sag: 0}); }
    else if (f === 2){ const [x, y] = at(0, pad - .6); block(ax, x, y, L0, D, hw, rh, {hole: .35, horn: 1, eye: 1}); const [x3, y3] = at(L0*.5, pad + D - 1.4); block(1 - ax, x3, y3, 3.4, 4, hw, rh*.46, {door: 2, sag: 0}); }
    else if (f === 4){ const [x, y] = at(L0*.12, pad); block(ax, x, y, L0*.78, D, Math.max(2, hw - 1), rh*.86, {hole: .5, door: 1, stone: 1, sag: 1.8}); pile(L0*.2, 3, pad + D + 1); }
    else { const [x, y] = at(0, pad); block(ax, x, y, L0, D, hw, rh, {hole: f ? .6 : .4, door: 2, horn: 1, sag: f ? 1.2 : .7}); if (f) pile(L0*.15, Math.round(L0*.4), pad + D + 1); }
    outline(c, OUT); return Object.assign(S(c, ox, oy), {win, smoke: warm > .25 ? smoke : null}); });
}
