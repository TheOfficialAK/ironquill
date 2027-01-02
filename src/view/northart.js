/* The north's own art on the realm map (M6.7, iq-m5-352; the design's section 5, "the realm map's dressing", and the
   pixel-world-design rules: banded light from the upper left, coloured outlines, a contact shadow, never a flat sticker).
   Each piece its own, drawn once into a small canvas and kept:
   - plates: the Shatter's upthrust plates of red rock, two to four slabs tilted out of the ground, the lit face pale and
     glassy where the fall fused it, the far face dark, a seam of skyiron glinting;
   - shard: a cluster of star-glass spikes, cold blue-white lit along one edge, a glint that the map twinkles;
   - crater: a glassed bowl with its raised rim, its floor dark glass catching a highlight, scree on the lip;
   - tussock: the Hoarfast's tundra tussocks and heath, cotton-grass heads in summer, rimed in winter;
   - cairn: a stacked waymark cairn with its ribbons, on the high ways;
   - icecliff: a stretch of the ice sheet's front, blue banded ice with crevasses and a snow cap, meltwater at its foot;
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
/* what grows on the tundra, six sorts: a heath tussock, a tall sedge bent by the wind, a low mat of heather, cotton-grass (its
   bare stalks in winter), a stone with grass in its lee, a few stray blades. Under snow each has its own drift on the weather
   side, some of them buried to the tips */
export function tussock(v, rimed, n = 0, k = v % 6){
  return memo(`tus${v}|${n}|${rimed ? 1 : 0}`, () => { const r = rnd(v*101 + n*37 + 4), c = cv(24, 16), g = c.getContext('2d'), ax = 11, ay = 12, snow = '#f2f6fd', mid = '#d5deef', shade = '#b4c0dc';
    const P = rimed ? ['#5f4d3c', '#86704f', '#b0966a', '#d9c69a'] : NPAL.heath, wind = .5 + r()*.4;
    /* blades fanning from one root, the long ones in the midst, all leaning a little from the wind */
    const clump = (x0, w, h, y0 = ay) => { const N = Math.round(w*2.4); for (let i = 0; i < N; i++){ const u = N > 1 ? i/(N - 1)*2 - 1 : 0, L = Math.max(2, Math.round(h*(1 - u*u*.6)*(.72 + r()*.42))), lean = u*w*.62 + wind*L*.22; for (let j = 0; j < L; j++){ const q = j/L; px(g, Math.round(x0 + u*w*.42 + lean*q*q), y0 - j, P[j === 0 ? 0 : Math.min(3, Math.floor(q*2.6 + r()*1.2))]); } } };
    const drift = (x0, w, h) => { for (let i = -w; i <= w; i++){ const t = Math.round(h*(1 - i*i/w/w) + .3 + (r() - .5)*.5); for (let j = 0; j < t; j++) px(g, x0 + i, ay - j, i > w*.45 ? mid : snow); } };
    if (k === 0){ clump(ax, 4.6 + r(), 6 + r()*2); if (rimed) drift(ax - 3, 4, 2.2); }
    else if (k === 1){ clump(ax - 2, 3, 8 + r()*2); clump(ax + 3, 2.4, 5 + r()*2, ay - 1); if (rimed) drift(ax - 1, 5, 1.5); }
    else if (k === 2){ const w = 3 + Math.floor(r()*2), Q = rimed ? ['#5c5a4c', '#7c7a62', '#a08fa0'] : ['#4d5638', '#6f7a4c', '#b08ca6']; for (let i = -w; i <= w; i++) if (r() < .86){ const h = Math.max(2, Math.round((5 - Math.abs(i)*.6)*(.6 + r()*.6))), x = ax + Math.round(i*1.25); for (let j = 0; j < h; j++) px(g, x + (j > 2 && i > 0 ? 1 : j > 2 && i < 0 ? -1 : 0), ay - j, j === h - 1 ? Q[2] : Q[j ? 1 : 0]); } if (rimed) drift(ax - 2, 4, 1.4); }      // heather: a few wiry sprigs, the dead bells at their tips
    else if (k === 3){ clump(ax, 3.4, 4); for (let i = 0; i < 4 + n; i++){ const x = ax - 4 + i*2 + Math.floor(r()*2), h = 6 + Math.floor(r()*4); for (let j = 2; j < h; j++) px(g, x + (j > 5 ? 1 : 0), ay - j, P[1]); px(g, x + 1, ay - h, NPAL.cotton[0]); px(g, x + 2, ay - h, NPAL.cotton[rimed ? 0 : 1]); px(g, x + 1, ay - h + 1, NPAL.cotton[1]); } if (rimed) drift(ax + 1, 4, 1.4); }
    else if (k === 4){ const T = NPAL.stone, m = T.length - 1, w = 3.4 + r()*2.8, h = 3 + r()*3, sk = (r() - .5)*2; for (let i = -Math.ceil(w); i <= w; i++) for (let j = 0; j <= h; j++){ const u = (i - sk*j/h)/w, q = j/h; if (u*u + q*q > 1.02) continue; const l = q*.7 - u*.5 + (r() - .5)*.16; px(g, ax + i, ay - j, rimed && q > .62 && u < .45 ? (l > .62 ? snow : mid) : T[l > .5 ? m : l > .18 ? m - 1 : l > -.14 ? Math.max(1, m - 2) : 1]); } if (n) clump(ax + w + 1, 1.8, 4 + r()*2); if (rimed) drift(ax - 4, 4, 1.4); }
    else { clump(ax - 1, 2, 3.4 + r()*2); if (rimed) drift(ax - 2, 3 + Math.floor(r()*3), 1.6); }
    /* (drawlint: painted once a kind, kept by memo) */ { const im = g.getImageData(0, 0, 24, 16).data, on = (x, y) => x >= 0 && y >= 0 && im[(y*24 + x)*4 + 3] > 0; g.fillStyle = rimed ? shade : 'rgba(38,46,84,.26)'; g.globalAlpha = rimed ? .8 : 1; for (let x = 2; x < 24; x++){ if (on(x - 1, ay) && !on(x, ay + 1)) g.fillRect(x, ay + 1, 1, 1); if (on(x - 3, ay - 1) && !on(x, ay)) g.fillRect(x, ay, 1, 1); } g.globalAlpha = 1; }      // its own small shade to the lee: a disc under each made them all look like stepping stones
    const s = S(c, ax, ay); s.low = true; return s; });
}
export function cairn(v){
  return memo(`cairn${v}`, () => { const r = rnd(v*71 + 2), c = cv(12, 16), g = c.getContext('2d'), ax = 6, ay = 13, P = NPAL.stone; foot(g, ax, ay, 4, 1);
    for (let k = 0; k < 6; k++){ const w = 4 - k*.55, y = ay - 1 - k*1.8, x = ax + (r() - .5); poly(g, [[x - w, y], [x + w, y], [x + w*.8, y - 1.8], [x - w*.8, y - 1.8]], P[k & 1 ? 2 : 3]); px(g, x - w + .5, y - 1, P[4]); px(g, x + w - 1, y - .5, P[1]); }
    // the ribbons tied to its top stone, blowing in the wind
    const tx = ax, ty = ay - 11; for (let k = 0; k < 3; k++){ const col = NPAL.ribbon[(v + k) % 4]; for (let i = 0; i < 3; i++) px(g, tx + 1 + i, ty + k + (i > 1 ? 1 : 0), col); }
    outline(c, OUT); return S(c, ax, ay); });
}
export function icecliff(v){
  return memo(`ice${v}`, () => { const r = rnd(v*433 + 7), W = 40, H = 26, c = cv(W, H), g = c.getContext('2d'), ax = 20, ay = H - 4, P = NPAL.ice;
    const top = []; for (let i = 0; i <= 8; i++) top.push([i*W/8, 6 + (r() - .5)*4]);
    poly(g, [[0, ay], [W, ay - 4], ...top.slice().reverse().map(([x, y]) => [x, y + (x/W)*-4 + 4])], P[2]);
    poly(g, [[0, ay], [W*.55, ay - 2], [W*.55, 9], ...top.slice(0, 5).reverse()], P[3]);      // the face to the light
    for (let k = 0; k < 4; k++){ const y = 10 + k*3.5; for (let x = 1; x < W - 1; x++) if (r() < .7) px(g, x, y + Math.sin(x*.4 + k)*.8 + (x/W)*-3, k & 1 ? P[1] : P[4]); }      // the ice's bands
    for (let k = 0; k < 4; k++){ const x = 4 + r()*(W - 8); for (let y = 8; y < ay - 2; y++) if (r() < .85) px(g, x + Math.sin(y*.5)*.6, y, P[0]); }      // crevasses down the face
    for (const [x, y] of top){ px(g, x, y - 1, P[5]); px(g, x + 1, y - 1, P[5]); px(g, x, y, P[4]); }      // the snow cap
    for (let x = 0; x < W; x++) if (r() < .5) px(g, x, ay + 1 - (x/W)*4, '#2a4a6a');      // meltwater at the foot
    outline(c, '#1a2a40'); return S(c, ax, ay); });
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
   - nunatak: a black rock peak standing out of the ice sheet, snow in its ledges
   - pressure: a pressure ridge of the ice, blocks heaved up along a line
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
  return memo(`nun${v}`, () => { const r = rnd(v*211 + 3), W = 28, H = 26, c = cv(W, H), g = c.getContext('2d'), ax = 14, ay = H - 5, P = NPAL.stone; foot(g, ax, ay, 11, 2);
    const pk = [ax + (r() - .5)*6, 3 + r()*4]; poly(g, [[2, ay], pk, [ax, ay + 2]], P[2]); poly(g, [[ax, ay + 2], pk, [W - 2, ay - 1]], P[0]);
    for (let k = 0; k < 14; k++){ const t = .2 + r()*.7, x = 2 + (pk[0] - 2)*t + r()*4, y = ay - (ay - pk[1])*t; px(g, x, y, NPAL.ice[5]); px(g, x + 1, y, NPAL.ice[4]); }      // snow in its ledges
    for (let x = 0; x < W; x++) if (r() < .7) px(g, x, ay + (x > ax ? -1 : 0), NPAL.ice[4]);      // the ice lapping its foot
    outline(c, '#141420'); return S(c, ax, ay); });
}
export function pressure(v){
  return memo(`pres${v}`, () => { const r = rnd(v*67 + 23), W = 30, H = 10, c = cv(W, H), g = c.getContext('2d'), ax = 15, ay = 7, P = NPAL.ice;
    for (let k = 0; k < 9; k++){ const x = 2 + k*3.2 + r(), h = 2 + r()*4; poly(g, [[x - 2, ay + 1 - k*.3], [x, ay - h - k*.3], [x + 2, ay - k*.3]], r() < .5 ? P[4] : P[3]); px(g, x - 1, ay - h + 1 - k*.3, P[5]); }
    outline(c, '#2a4060'); return S(c, ax, ay); });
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
