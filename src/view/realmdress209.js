/* The fen's and the Cinder Reach's working country on the realm map (iq-m5-209; the user's answer (9) of 11 Nov: "dress the
   fen and the Cinder Reach, still the barest ground"), and the Heartland's hedges lighter (answer (10): "fewer hedges and
   more open fields between them").

   - The Gloamfen: peat cuttings on the fen's dry ground (a trench cut into the peat, its face to the light, black water
     standing in its bottom, the cut turves spread beside it to dry) with their peat stacks (loaves of turves built
     against the weather); eel traps laid out on the bank at the pools' edges, mouths to the water, a stake by them; withy
     fences (living willow woven between its stakes, shoots springing from their tops in leaf, the osiers red and gold in
     winter) round the fen's dry islands on the field grid.
   - The Cinder Reach: the old workings out in the ash and on its hills: slag tips (flat-topped, steep, blue-black clinker
     with rust in it, a rail run out along the top to the lip and a tub tipped over it), spoil heaps (grey-brown, scrub
     coming on the older ones), an adit cut into a knoll with its timbered mouth and the rails out of it to its spoil, a
     collapsed headframe over its shaft (one pair of legs leaning, the other down, the sheave wheel fallen), an overgrown
     pit (a round hollow, its inner slope lit on the far side, scrub and birch round its lip), rail stubs ending in the ash.

   Every piece is a lit solid in the map's one light (from the screen's left: realmart.js relief's LIGHT), its outline in the
   map's dark (not on the thin parts), cast and contact shadows laid by the map (realmmap.js shadowOf) like any other thing
   that stands; what is cut into the ground (the cuttings, the pit, the rails) is painted into the chunk's ground with its lit
   and shaded faces. Sizes from src/world/rules.js REALM_SCALE.work (SCALE_RULES fenWork, cinderWork). Seeded by position,
   laid inside the lushness pass (realmmap.js World.bake, LUSH_TUNE.on) before the trees, so the trees keep their room;
   never on a road, the water, a place, a site, a crossing, a farm or its track, a crag or another piece. View only: the sim
   never reads the map. DRESS209.on false gives the map as it was before (for before and after shots and timings). */
import { PAL, OUT, poly, outline, flip, bush, bracken, sapling,
  memo, cv, S, px, relief, toneOf, rgbOf, compose, runOutline, ASHR } from './realmart.js';
import { REALM_SCALE } from '../world/rules.js';

/* the odds: a peat ground in a fen cell, an eel trap at a pool's edge, a withy fence on a dry fen line; an old working in a
   Cinder cell; the share of the Heartland's field blocks still hedged (the rest of the country keeps .7) */
export const DRESS209 = {on: true, peat: .75, eel: .4, withy: .55, work: .8, heart: .4};
const WK = REALM_SCALE.work || {};
const hx = (a, b, c) => { let h = (a | 0)*374761393 + (b | 0)*668265263 + (c | 0)*2147483647; h = (h ^ (h >>> 13))*1274126177; h = h ^ (h >>> 16); return (h >>> 0)/4294967296; };

/* ---------------------------------------------------------------- the art */
// ramps, darkest first (toneOf's order), hue-shifted: peat's warm brown to a cool black-brown; slag blue-black; spoil grey-brown
const PEAT = [[36, 27, 24], [56, 41, 31], [80, 59, 40], [108, 82, 54]];
const SLAG = [[25, 24, 32], [42, 42, 53], [66, 68, 83], [100, 104, 122]];
const SPOIL = [[60, 54, 52], [84, 76, 69], [110, 100, 88], [138, 126, 108]];
const KNOLL = ASHR;
const TIMBER = ['#2a1e16', '#43301f', '#62482e', '#836444'];      // old timber, weathered and sooted
const IRON = ['#2a2a32', '#55565f', '#8c8d96'];
const GLINT = [146, 152, 172], SCRUB = [[58, 66, 38], [80, 90, 48]];

/* a peat stack (iq-m5-256, the user, 11 Nov: they read like loaves of bread at map scale): a low, square-cornered block of
   cut turves built in courses, flat on top with its top course set in a little, along the map's x (v even) or y. Its
   sides show the cut turf faces (dark peat, each turf's end with a darker seam round it, staggered course by course); its
   top the turves' dry brown backs with a fleck of the grass skin; snow on its top in the depth of winter */
const TURF = [[48, 42, 30], [70, 60, 40], [96, 82, 52], [124, 108, 70]];      // the turves' dried tops, a little of the grass skin in them
export function peatStack(v, snow){
  const ax = v & 1, big = (v >> 1) & 1, H = 3.1 + big*.9, L = 3.4 + big*.8, B = 2.8, C = 1;
  return relief(`pk3${v % 4}|${snow ? 1 : 0}`, ax ? B : L, ax ? L : B, H, (x, y) => { const a = Math.abs(ax ? y : x)/L, c = Math.abs(ax ? x : y)/B; if (a > 1 || c > 1) return 0;
      const top = a < .84 && c < .76; return Math.max(C, Math.ceil((top ? H : H - C)/C)*C); },      // square sides, the top course set in
    (x, y, z, lt, nn) => { const flat = nn[2] > .72;
      if (flat){ if (snow) return [236, 240, 248]; const fleck = hx(Math.floor(x*2), Math.floor(y*2), 433 + v) < .14; return fleck ? toneOf(SCRUB.map(q => q.slice()).concat([[96, 104, 58], [120, 128, 70]]), lt, x, y, .06) : toneOf(TURF, lt + .08, x, y, .07); }
      const along = ax ? y : x, row = Math.floor(z/C), k = along*1.15 + (row & 1)*.5, brick = Math.floor(k);
      const seam = Math.abs(z/C - Math.round(z/C)) < .2 || Math.abs(k - Math.round(k)) < .16;      // the cut turves' ends, a dark seam round each
      return toneOf(PEAT, lt - (seam ? .42 : 0) + (hx(brick, row, 431 + v) - .5)*.22, x, y, .1); });
}
/* eel traps laid out on the bank: two or three wicker cones lying, mouths to the water (the sprite's right: the map flips
   it), a stake driven in beside them; small, about a quarter of a person */
export function eelTraps(v){
  return memo(`~et2${v % 3}`, () => { const c = cv(11, 7), g = c.getContext('2d'), W = ['#3a2818', '#6a4a2a', '#9a7442', '#c49a5e'];
    const cone = (x, y) => { // a wicker cone lying, its narrow end to the left, the mouth (dark, ringed) to the right; withy bands across
      g.fillStyle = W[1]; g.fillRect(x, y + 1, 2, 1); g.fillRect(x + 2, y, 3, 3); g.fillStyle = W[2]; g.fillRect(x + 1, y, 4, 1); px(g, x, y + 1, W[2]);
      px(g, x + 2, y, W[3]); px(g, x + 4, y, W[3]); px(g, x + 3, y + 2, W[0]); px(g, x + 5, y, W[2]); px(g, x + 5, y + 1, '#160e08'); px(g, x + 5, y + 2, W[1]); };
    cone(1, 3); if (v % 3) cone(3, 0);
    g.fillStyle = W[0]; g.fillRect(9, 1, 1, 6); px(g, 9, 1, W[3]);      // the stake
    outline(c, OUT); return S(c, 5, 6); });
}
/* a withy fence: living willow woven between its stakes, len map pixels along the map's x (axis 0) or y (axis 1), anchored
   at its middle (as realmart.js bound): the weave lit along its rows, shoots springing from the stakes' tops in leaf, the
   osiers' red and gold in winter; a run outline, so the pieces join with no seam */
export function withy(axis, v, o = {}){
  const len = o.len || 8, leaf = o.leaf || 'summer', bare = leaf === 'bare' || leaf === 'fall';
  return memo(`~wy${axis}|${v % 4}|${len}|${bare ? 1 : leaf === 'turn' || leaf === 'autumn' ? 2 : 0}`, () => {
    const H = WK.withy || 4, w = len + 8, h = Math.ceil(len/2 + H + 9), c = cv(w, h), g = c.getContext('2d'), ox = axis ? len + 4 : 4, oy = Math.ceil(H + 6), Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z];
    const at = (t, z) => axis ? Q(0, t, z) : Q(t, 0, z), mid = at(len/2, 0);
    const Wv = bare ? ['#4a2018', '#7a3422', '#a8542c', '#d08a3a'] : ['#2e2a18', '#4e4628', '#6e643a', '#8c8450'];      // the osiers' stems
    for (let row = 0; row < 4; row++){ const z = .7 + row*.85; for (let t = 0; t < len; t += .5){ const [a, b] = at(t, z), wv = (Math.floor(t*2) + row) & 1; px(g, Math.round(a), Math.round(b), wv ? Wv[row === 3 ? 3 : 2] : Wv[1]); } }
    for (let t = 0; t <= len + .01; t += len/3){ const [a, b] = at(t, 0); g.fillStyle = Wv[0]; g.fillRect(Math.round(a), Math.round(b - H - .5), 1, Math.round(H + 1));
      const sh = (v + Math.round(t)) & 1; if (bare){ px(g, Math.round(a) - 1, Math.round(b - H - 1.5), Wv[3]); px(g, Math.round(a) + sh, Math.round(b - H - 2.5), Wv[2]); }
      else { const L = leaf === 'turn' || leaf === 'autumn' ? PAL.leaf[7] : leaf === 'fresh' || leaf === 'bud' ? PAL.leaf[11] : PAL.leaf[8];
        px(g, Math.round(a) - 1, Math.round(b - H - 1.5), L[1]); px(g, Math.round(a), Math.round(b - H - 2.5), L[2]); px(g, Math.round(a) + 1, Math.round(b - H - 1.5), L[1]); px(g, Math.round(a) - 1 + sh, Math.round(b - H - 3), L[3]); } }
    runOutline(c, Wv[0]); return Object.assign(S(c, Math.round(mid[0]), Math.round(mid[1])), {run: true}); });
}
export const tipLen = k => 11 + (k & 1)*3;      // (a tip's half length along its way: the rails come in at its root)
/* a slag tip: the clinker tipped from the old forges off the end of a tramway, a long bank rising from the ground at its root
   (the way the rails climbed it) to a flat top and a steep lip at its end, its sides at the clinker's own slope, scree
   streaked down them; blue-black with a little rust and a glint where it catches the light; the rails along the top to
   the lip and a tub tipped over it. Along the map's x (the lip at +x); v picks its size */
export function slagTip(v){
  return memo(`~st${v % 4}`, () => { const k = v % 4, Lx = tipLen(k), Ry = 4.6 + (k >> 1)*.8, H = (WK.slag || [9, 13])[0] + (k >> 1) + (k & 1), tw = Ry*.56, sr = Ry*.44, root = Lx*.85, lip = 2;
    const hf = (x, y) => { if (x < -Lx || x > Lx) return 0; const c = Math.abs(y), wid = tw*(.8 + .25*(x + Lx)/(2*Lx)); if (c > wid + sr) return 0;
      const side = Math.min(1, (wid + sr - c)/sr), end = Math.min(1, (Lx - x)/lip), up = Math.min(1, (x + Lx)/root); return H*Math.min(side, end)*up*(.95 + hx(Math.round(x), Math.round(y*2), 401 + k)*.08); };
    const base = relief(`stip2${k}`, Lx, Ry + .5, H, hf, (x, y, z, lt, nn) => { const q = hx(Math.round(x*2), Math.round(y*2), 402 + k), flat = nn[2] > .9;
        if (q < .012) return [104, 70, 54]; if (q > .98 && lt > .55) return GLINT;
        if (flat) return toneOf([SLAG[1], SLAG[2], [84, 86, 98], [96, 98, 110]], lt, x, y, .12);      // the top, trodden flat
        const streak = (Math.floor((Math.abs(y) > Ry*.3 ? x : y)*1.4 + q*.6) & 1) === 0; return toneOf(SLAG, lt - (streak ? .16 : 0), x, y, .18); });
    const c = cv(base.w, base.h), g = c.getContext('2d'); g.drawImage(base.c, 0, 0); const Q = (x, y, z) => [base.ax + x - y, base.ay + (x + y)/2 - z];
    // the rails up the ramp and along the top to the lip, their sleepers; a tub tipped over the lip
    for (let t = -Lx + 1; t <= Lx - lip - .3; t += .5){ const z = hf(t, 0) + .2; for (const s of [-.7, .7]){ const [a, b] = Q(t, s, z); px(g, Math.round(a), Math.round(b), s < 0 ? IRON[2] : IRON[1]); }
      if (Math.round(t*2) % 3 === 0){ const [a, b] = Q(t, 0, z - .4); px(g, Math.round(a), Math.round(b) + 1, TIMBER[1]); } }
    { const z = hf(Lx - lip - .6, 0), [a, b] = Q(Lx - lip + .2, 0, z); g.fillStyle = IRON[0]; g.fillRect(Math.round(a) - 1, Math.round(b) - 2, 3, 2); px(g, Math.round(a) - 1, Math.round(b) - 2, IRON[2]); px(g, Math.round(a) + 2, Math.round(b) - 1, '#1a1414'); }
    return S(c, base.ax, base.ay); });
}
/* a spoil heap: the waste rock of a working, a cone of grey-brown chips, scrub coming on the older ones (v odd) */
export function spoilHeap(v){
  const k = v % 4, R = 4.5 + (k & 1)*1.5, H = (WK.spoil || [6, 9])[0] + (k >> 1)*2, old = v & 1;
  return relief(`spl${k}`, R, R*.82, H, (x, y) => { const d = Math.hypot(x/R, y/(R*.82)); if (d >= 1) return 0; return H*Math.pow(1 - d, .85)*(.86 + hx(Math.round(x), Math.round(y), 411 + k)*.26); },
    (x, y, z, lt) => { const q = hx(Math.round(x*2), Math.round(y*2), 412 + k); if (old && q < .12 && z < H*.7) return SCRUB[lt > .55 ? 1 : 0]; if (q > .96) return [168, 154, 130]; return toneOf(SPOIL, lt, x, y, .22); });
}
/* an old adit: a knoll of the Reach's dark rock with a sheer face cut into its front, the timbered mouth in it (two posts, a
   lintel half down), the dark beyond */
function aditMouth(){
  return memo('~adm', () => { const c = cv(9, 9), g = c.getContext('2d'); g.fillStyle = '#0c0a0c'; g.fillRect(2, 2, 5, 6); g.fillStyle = '#1e1a1c'; g.fillRect(2, 2, 5, 1);
    g.fillStyle = TIMBER[1]; g.fillRect(1, 1, 1, 7); g.fillRect(7, 2, 1, 6); px(g, 1, 1, TIMBER[3]); px(g, 7, 2, TIMBER[2]);      // the posts, the near one lit
    poly(g, [[0, 1], [8, 2], [8, 3], [0, 2]], TIMBER[2]); px(g, 0, 1, TIMBER[3]); px(g, 3, 1, TIMBER[3]);      // the lintel, sagging to the right
    px(g, 3, 7, '#3a3434'); px(g, 5, 7, '#3a3434');      // fallen stone in the mouth
    outline(c, OUT); return S(c, 4, 8); });
}
export function adit(v){
  return memo(`~ad2${v % 3}`, () => { const k = v % 3, Rx = 6 + k, Ry = 10 + k, CH = 9 + k;
    // a rise of the Reach's dark rock, long along the map's y, its front (+x) cut back to a sheer face where the mouth was driven in
    const knoll = relief(`akn2${k}`, Rx, Ry, CH, (x, y) => { const d = Math.hypot(x/Rx, y/Ry); if (d >= 1) return 0; const nz = hx(Math.round(x/2), Math.round(y/2.5), 421 + k);
        const h = CH*Math.pow(1 - d, .6)*(.82 + nz*.3); return x > Rx*.12 && Math.abs(y) < Ry*.5 ? Math.min(h, Math.max(0, (Rx*.12 + 1.2 - x)*CH)) : h; },
      (x, y, z, lt, nn) => { const face = nn[2] < .3, st = Math.floor(z/2) % 2 === 0 && hx(Math.round(y), Math.round(z), 422) < .35;
        if (!face && hx(Math.round(x*2), Math.round(y*2), 423) < .1 && nn[2] > .6) return SCRUB[lt > .6 ? 1 : 0]; return toneOf(KNOLL, lt - (face && st ? .22 : 0), x, y, .2); });
    return compose([{s: knoll, x: 0, y: 0}, {s: aditMouth(), x: Rx*.12 + 1.2, y: 0}]); });
}
/* a collapsed headframe over its shaft: the shaft's dark mouth with its broken collar, one pair of legs still leaning over it,
   the other down in the ash, the sheave wheel fallen against them, a beam across */
export function fallenFrame(v){
  return memo(`~ff${v % 2}`, () => { const Hf = WK.frame || 9, c = cv(26, Hf + 14), g = c.getContext('2d'), ox = 12, oy = Hf + 8, Q = (x, y, z) => [ox + x - y, oy + (x + y)/2 - z], m = v & 1 ? -1 : 1;
    const line = (p, q, col, col2) => { const [a, b] = Q(...p), [e, f] = Q(...q), n = Math.ceil(Math.max(Math.abs(e - a), Math.abs(f - b))*1.5) + 1; for (let i = 0; i <= n; i++){ const t = i/n, X = Math.round(a + (e - a)*t), Y = Math.round(b + (f - b)*t); px(g, X, Y, col); if (col2) px(g, X, Y + 1, col2); } };
    // the shaft: a dark square mouth in the ground with its timber collar, one side broken in
    poly(g, [Q(-2, -2, 0), Q(2, -2, 0), Q(2, 2, 0), Q(-2, 2, 0)], '#0a0809'); poly(g, [Q(-2, -2, 0), Q(2, -2, 0), Q(2, -1.4, 0), Q(-2, -1.4, 0)], '#2a2024');
    line([-2.6, -2.6, .5], [2.6, -2.6, .5], TIMBER[2], TIMBER[0]); line([-2.6, -2.6, .5], [-2.6, 2.6, .5], TIMBER[3], TIMBER[0]); line([2.6, 2.6, .5], [-.4, 2.6, .5], TIMBER[1]);
    // the fallen pair of legs, lying out in the ash, and the beam that joined them
    line([2.8, -2*m, .4], [10, -4.4*m, .4], TIMBER[1], TIMBER[0]); line([2.8, 2*m, .4], [10.4, 0, .4], TIMBER[2], TIMBER[0]); line([7, -3.4*m, .5], [7.2, .4*m, .5], TIMBER[1]);
    // the standing pair, leaning over the shaft towards the fallen, a brace between them; the cross-head broken
    line([-3, -3, 0], [.4, -.6, Hf], TIMBER[3], TIMBER[1]); line([-3, 3, 0], [.4, .6, Hf - .6], TIMBER[2], TIMBER[0]); line([-1.8, -1.6, Hf*.45], [-1.8, 1.6, Hf*.45], TIMBER[1]);
    line([.4, -1.2, Hf], [.6, 1.6, Hf - 1.2], TIMBER[2]);
    // the sheave wheel down against the fallen legs: a rusted ring on its edge, its spokes
    { const cx = 5.6, cy = 2.2*m, R = 2.2; for (let k = 0; k < 18; k++){ const a = k/18*Math.PI*2, [x0, y0] = Q(cx + Math.cos(a)*R*.35, cy + Math.cos(a)*R*.35*m, 1.6 + Math.sin(a)*R); px(g, Math.round(x0), Math.round(y0), Math.sin(a) > .2 ? '#a0603c' : '#6a3a24'); }
      line([cx, cy, 1.6], [cx + .8, cy + .8*m, 1.6 + R*.9], '#5a3420'); line([cx, cy, 1.6], [cx - .8, cy - .8*m, .2], '#5a3420'); }
    outline(c, OUT); return S(c, ox, oy); });
}
/* a mine tub: on its rails, or toppled on its side at a rail's end */
export function tub(toppled){
  return memo(`~tb${toppled ? 1 : 0}`, () => { const c = cv(8, 6), g = c.getContext('2d');
    if (toppled){ g.fillStyle = IRON[0]; g.fillRect(1, 2, 5, 3); g.fillStyle = IRON[1]; g.fillRect(1, 2, 5, 1); px(g, 6, 2, '#1a1414'); px(g, 6, 3, '#1a1414'); px(g, 2, 5, '#5a5a62'); px(g, 4, 1, '#6a5a4a'); }
    else { g.fillStyle = IRON[0]; g.fillRect(1, 1, 6, 3); g.fillStyle = IRON[1]; g.fillRect(1, 1, 6, 1); px(g, 3, 0, '#5e5750'); px(g, 4, 0, '#7a7166'); px(g, 2, 4, '#1a1414'); px(g, 5, 4, '#1a1414'); }
    outline(c, OUT); return S(c, 4, 5); });
}

/* ---------------------------------------------------------------- what is cut into the ground (painted into the chunk) */
const LXY = (() => { const L = [-.4, .6], n = Math.hypot(...L); return L.map(v => v/n); })();      // the light across the ground (realmart.js LIGHT)
const C = a => `rgb(${a[0]},${a[1]},${a[2]})`;
const CUT = {lip: C([118, 96, 62]), face: C([102, 76, 50]), shade: C([34, 25, 20]), floor: C([46, 34, 27]), water: C([38, 50, 54]), sheen: C([92, 110, 116]),
  turf: C([66, 48, 33]), turfLit: C([104, 80, 54]), rail: [C([52, 50, 56]), C([96, 96, 106])], sleeper: C([44, 34, 26]),
  pitLit: [C([80, 72, 64]), C([98, 88, 76])], pitDark: [C([30, 27, 26]), C([44, 40, 38])], pitFloor: C([40, 44, 32]), pitWater: C([38, 52, 58]), rim: C([96, 86, 74])};
/* a painter for one chunk's ground canvas: map points inside the chunk's own square, rounded as the farm tracks are */
export function painter(K){ const {gg, X0, Y0, CH, minIX, minIY} = K;
  return (x, y, col) => { if (x < X0 || x >= X0 + CH || y < Y0 || y >= Y0 + CH) return; gg.fillStyle = col; gg.fillRect(Math.round(x - y - minIX), Math.round((x + y)/2 - minIY), 1, 1); }; }
/* a peat cutting along u (a unit map vector), L long: its floor wet, its two cut faces (the one facing the light lit, the
   other in shade, a lit lip along the bank above the shaded face), turves spread to dry along its far side (w > 0) */
export function paintCutting(dot, x0, y0, u, L, seed){
  const w = [-u[1], u[0]], litW = -(w[0]*LXY[0] + w[1]*LXY[1]) > 0;      // the face at +w looks along -w
  for (let s = 0; s <= L; s += .5) for (let t = -2.8; t <= 2.8; t += .5){ const x = x0 + u[0]*s + w[0]*t, y = y0 + u[1]*s + w[1]*t, end = s < .8 || s > L - .8, at = Math.abs(t), lit = t > 0 ? litW : !litW;
    if (at <= .9 && !end) dot(x, y, hx(Math.round(s*2), Math.round(t*2), seed) < .1 ? CUT.sheen : CUT.water);
    else if (at <= 2.1) dot(x, y, end ? CUT.floor : lit ? (at > 1.6 ? CUT.turfLit : CUT.face) : CUT.shade);
    else if (!end && !lit) dot(x, y, CUT.lip); }
  for (let s = .8; s < L; s += 1.5){ const t = 4.2 + (hx(Math.round(s), 7, seed) < .5 ? 0 : 1), x = x0 + u[0]*s + w[0]*t, y = y0 + u[1]*s + w[1]*t; dot(x, y, CUT.turf); dot(x + u[0]*.5, y + u[1]*.5, CUT.turf); dot(x - w[0]*.5, y - w[1]*.5, CUT.turfLit); }
}
/* rails along u from (x0, y0), L long: two rails on sleepers; broken off at the far end */
export function paintRails(dot, x0, y0, u, L){ const w = [-u[1], u[0]];
  for (let s = 0; s <= L; s += .5){ const x = x0 + u[0]*s, y = y0 + u[1]*s; if (Math.round(s*2) % 4 === 0) for (let t = -1.4; t <= 1.4; t += .5) dot(x + w[0]*t, y + w[1]*t, CUT.sleeper);
    if (s > L - 1.5 && Math.round(s*2) & 1) continue; dot(x + w[0]*.8, y + w[1]*.8, CUT.rail[1]); dot(x - w[0]*.8, y - w[1]*.8, CUT.rail[0]); } }
/* an overgrown pit: a round hollow R across, its inner slope lit on the side facing the light, dark on the other; standing
   water or scrub in its bottom; a pale rim of old spoil on the lit side */
export function paintPit(dot, cx, cy, R, wet, seed){
  for (let y = cy - R - 1.5; y <= cy + R + 1.5; y += .5) for (let x = cx - R - 1.5; x <= cx + R + 1.5; x += .5){ const dx = x - cx, dy = (y - cy)/.86, d = Math.hypot(dx, dy); if (d > R + 1.2) continue;
    const q = hx(Math.round(x*2), Math.round(y*2), seed), toC = d > 0 ? -(dx*LXY[0] + dy*LXY[1])/d : 0;
    if (d < R*.42) dot(x, y, wet ? (q < .1 ? CUT.sheen : CUT.pitWater) : q < .4 ? C(SCRUB[0]) : CUT.pitFloor);
    else if (d < R){ const k = (d - R*.42)/(R*.58), lit = toC > .15; dot(x, y, lit ? CUT.pitLit[k > .6 || q < .2 ? 1 : 0] : toC < -.25 ? CUT.pitDark[0] : CUT.pitDark[k > .7 ? 1 : 0]); }
    else if (toC < 0 && q < .45) dot(x, y, CUT.rim); }
}

/* ---------------------------------------------------------------- the placing, inside one chunk's bake */
/* K: the bake's own helpers (view/realmmap.js World.bake): {X0, Y0, CH, gg, minIX, minIY, kAt, regionAt, n2, poolN, field,
   blockedAt, clear, keep, place, lushK, lush, LEAF, nearStead, wetAt}. Returns nothing; what it lays goes in K.lush (the
   policing's eyes) and K.place (the chunk's things) */
export function dress209(K){
  if (!DRESS209.on) return;
  const {X0, Y0, CH, kAt, regionAt, blockedAt, clear, keep, place, lushK, lush, LEAF, nearStead, wetAt} = K, dot = painter(K), D = DRESS209;
  // only where the fen or the Reach comes into the chunk (its corners and middle asked)
  const rs = new Set(); for (const [fx, fy] of [[.1, .1], [.9, .1], [.1, .9], [.9, .9], [.5, .5]]) rs.add(regionAt(X0 + CH*fx, Y0 + CH*fy));
  const pool = (x, y) => K.n2(x/22, y/22, 2);      // (the fen's pools, as the ground paints them: water past .585, its bank from .56)
  /* (place7, the atlas: peat on raised hummocks, never in the wet) */
  const dryFen = (x, y) => regionAt(x, y) === 'gloamfen' && (kAt(x, y) === 'marsh' ? pool(x, y) < .535 && !wetAt(x, y) : kAt(x, y) === 'farm' && !K.field(x, y).k && !wetAt(x, y));
  if (rs.has('gloamfen')){
    // peat grounds: a cutting (or two side by side), its stacks along the bank behind the spread turves
    const GP = 40;
    for (let j = Math.floor(Y0/GP); j < (Y0 + CH)/GP; j++) for (let i = Math.floor(X0/GP); i < (X0 + CH)/GP; i++){
      if (hx(i, j, 501) > D.peat) continue; const x = i*GP + 12 + hx(i, j, 502)*(GP - 24), y = j*GP + 12 + hx(j, i, 503)*(GP - 24), ax = hx(i, j, 504) < .5, u = ax ? [0, 1] : [1, 0], w = [-u[1], u[0]], L = 9 + Math.floor(hx(i, j, 505)*7);
      if (x < X0 + 4 || y < Y0 + 4 || x + u[0]*L + 8 >= X0 + CH || y + u[1]*L + 8 >= Y0 + CH) continue;
      const pts = []; for (let s = -1; s <= L + 1; s += 2) for (const t of [-3.5, 0, 5, 9]) pts.push([x + u[0]*s + w[0]*t, y + u[1]*s + w[1]*t]);
      if (!pts.every(([px2, py2]) => dryFen(px2, py2) && !blockedAt(px2, py2, 2) && !lushK.hit(px2, py2)) || nearStead(x, y, 14)) continue;
      const two = hx(i, j, 506) < .35 && [-7, -10].every(t => [0, L/2, L - 3].every(s0 => { const px2 = x + u[0]*s0 + w[0]*t, py2 = y + u[1]*s0 + w[1]*t; return dryFen(px2, py2) && !blockedAt(px2, py2, 2) && !lushK.hit(px2, py2); })); paintCutting(dot, x, y, u, L, i*31 + j); if (two) paintCutting(dot, x - w[0]*7, y - w[1]*7, u, L - 3, i*37 + j);
      for (let s = 0; s <= L; s += 2) for (const t of two ? [-9.5, -7, -3, 0, 2.5, 5] : [-2.5, 0, 2.5, 5]) lushK.push([x + u[0]*s + w[0]*t, y + u[1]*s + w[1]*t, 2.2]);
      lush.push(['peat:cut', x + u[0]*L/2, y + u[1]*L/2, 2]);
      const ns = 1 + Math.floor(hx(j, i, 507)*3);
      for (let k = 0; k < ns; k++){ const s = L*(.2 + .6*k/Math.max(1, ns - 1)) + (hx(k, i + j, 508) - .5)*2, t = 9.4 + hx(i + k, j, 509)*1.2, sx = x + u[0]*s + w[0]*t, sy = y + u[1]*s + w[1]*t;
        if (!dryFen(sx, sy) || !clear(sx, sy, 2.4)) continue; place(sx, sy, peatStack(Math.floor(hx(i, j + k, 510)*4) & 2 | (ax ? 1 : 0), false)); keep('peat:stack', sx, sy, 3.4); } }
    // eel traps at the pools' edges, laid out on the bank, mouths to the water
    const GE = 32;
    for (let j = Math.floor(Y0/GE); j < (Y0 + CH)/GE; j++) for (let i = Math.floor(X0/GE); i < (X0 + CH)/GE; i++){
      if (hx(i, j, 521) > D.eel) continue;
      for (let k = 0; k < 10; k++){ const x = i*GE + 4 + hx(i*10 + k, j, 522)*(GE - 8), y = j*GE + 4 + hx(j, i*10 + k, 523)*(GE - 8); if (x < X0 + 4 || x >= X0 + CH - 4 || y < Y0 + 4 || y >= Y0 + CH - 4) continue;
        if (kAt(x, y) !== 'marsh' || regionAt(x, y) !== 'gloamfen') continue; const pv = pool(x, y); if (pv < .53 || pv > .552 || !clear(x, y, 2)) continue;
        const toR = pool(x + 2, y - 2) > pool(x - 2, y + 2), sp = eelTraps(Math.floor(hx(i, j, 524)*3)); place(x, y, toR ? sp : flip(sp)); keep('eeltrap', x, y, 3); break; } }
    // withy fences round the fen's dry islands, on the field grid, a gateway in most
    const F = 40, BL = 8;
    for (let j = Math.floor(Y0/F); j < (Y0 + CH)/F; j++) for (let i = Math.floor(X0/F); i < (X0 + CH)/F; i++) for (const axis of [0, 1]){
      if (hx(i*2 + axis, j, 531) > D.withy) continue; const fix = axis ? i*F + 1.1 : j*F + 1.1, from = axis ? j*F : i*F, np = Math.round(F/BL), gate = Math.floor(hx(i, j*3 + axis, 532)*np);
      const good = []; for (let q = 0; q < np; q++){ const c0 = from + (q + .5)*BL, x = axis ? fix : c0, y = axis ? c0 : fix; let ok = q !== gate && x >= X0 && x < X0 + CH && y >= Y0 && y < Y0 + CH;
        const e1 = axis ? [x, y - BL/2 + .5] : [x - BL/2 + .5, y], e2 = axis ? [x, y + BL/2 - .5] : [x + BL/2 - .5, y];
        if (ok) ok = [[x, y], e1, e2].every(([px2, py2]) => dryFen(px2, py2) && kAt(px2, py2) === 'marsh' && !lushK.hit(px2, py2)) && !blockedAt(x, y, BL/2 + 1); good.push(ok ? [x, y] : null); }
      // only runs of three pieces or more (a fence that encloses something; a lone stretch would read as a crate)
      for (let q = 0; q < np; q++){ if (!good[q]) continue; let e = q; while (e + 1 < np && good[e + 1]) e++; if (e - q >= 2) for (let r = q; r <= e; r++){ const [x, y] = good[r];
          place(x, y, withy(axis, Math.floor(hx(Math.round(x), Math.round(y), 533)*97), {len: BL, leaf: LEAF}), x + y + (axis ? 0 : .01)); lush.push(['withy', x, y, BL/2]);
          for (let e2 = -1; e2 <= 1; e2++) lushK.push([x + (axis ? 0 : e2*3), y + (axis ? e2*3 : 0), 2.5]); } q = e; } }
  }
  if (rs.has('cinder')){
    // the old workings out in the ash and on the Reach's hills: one at most in a 48-pixel cell
    const GC = 48, open = (x, y) => regionAt(x, y) === 'cinder' && (kAt(x, y) === 'ash' || kAt(x, y) === 'hills');
    const ok = (pts, r) => pts.every(([px2, py2]) => open(px2, py2) && clear(px2, py2, r));
    for (let j = Math.floor(Y0/GC); j < (Y0 + CH)/GC; j++) for (let i = Math.floor(X0/GC); i < (X0 + CH)/GC; i++){
      if (hx(i, j, 541) > D.work) continue; const x = i*GC + 16 + hx(i, j, 542)*(GC - 32), y = j*GC + 16 + hx(j, i, 543)*(GC - 32); if (x < X0 + 14 || x >= X0 + CH - 22 || y < Y0 + 14 || y >= Y0 + CH - 22) continue;
      if (!open(x, y) || nearStead(x, y, 30)) continue;
      const u = hx(i, j, 544), kind = u < .3 ? 'tip' : u < .52 ? 'adit' : u < .7 ? 'frame' : u < .86 ? 'pit' : 'spoil', v = Math.floor(hx(j, i, 545)*8);
      if (kind === 'tip'){ // a slag tip off the end of its old tramway, the rails run in to its root; a spoil heap beside it now and then
        const Lx = tipLen(v % 4); if (!ok([[x, y], [x + Lx, y], [x - Lx, y], [x + Lx*.5, y + 5], [x - Lx*.5, y - 5], [x, y + 5], [x, y - 5]], 5)) continue;
        place(x, y, slagTip(v), x + y + Lx*.3); keep('work:tip', x, y, Lx); for (const s0 of [-Lx*.6, Lx*.6]) lushK.push([x + s0, y, 6]);
        if (ok([[x - Lx - 11, y], [x - Lx - 5, y]], 2)){ paintRails(dot, x - Lx + 1, y, [-1, 0], 11); for (let s0 = 1; s0 <= 12; s0 += 3) lushK.push([x - Lx - s0 + 1, y, 2.5]); lush.push(['work:rails', x - Lx - 5, y, 2]); }
        if (hx(i, j, 546) < .5){ const bx = x + 3, by = y + 11; if (ok([[bx, by]], 5)){ place(bx, by, spoilHeap(v + 1)); keep('work:spoil', bx, by, 6); } } }
      else if (kind === 'adit'){ // a knoll with its mouth to the front, the rails out of it to the spoil heap
        if (!ok([[x, y], [x + 8, y], [x - 6, y], [x, y - 10], [x, y + 10], [x + 19, y + 2]], 5)) continue;
        place(x, y, adit(v), x + y - 4); keep('work:adit', x, y, 10);
        paintRails(dot, x + 3, y, [1, 0], 12); for (let s = 4; s <= 15; s += 3) lushK.push([x + s, y, 2.5]); lush.push(['work:rails', x + 9, y, 2]);
        place(x + 19, y + 2, spoilHeap(v)); keep('work:spoil', x + 19, y + 2, 6);
        if (v & 1){ place(x + 13, y + 3, tub(true)); keep('work:tub', x + 13, y + 3, 2); } }
      else if (kind === 'frame'){ // the headframe down over its shaft, its spoil beside it, rails broken off in the ash
        if (!ok([[x, y], [x + 10, y], [x - 4, y - 4], [x, y + 6], [x - 10, y + 10]], 5)) continue;
        place(x, y, fallenFrame(v)); keep('work:frame', x, y, 8); place(x - 10, y + 10, spoilHeap(v + 2)); keep('work:spoil', x - 10, y + 10, 6);
        if (ok([[x + 5, y + 12], [x + 16, y + 12]], 2)){ paintRails(dot, x + 5, y + 12, [1, 0], 9); lush.push(['work:rails', x + 9, y + 12, 2]); for (let s = 5; s <= 14; s += 3) lushK.push([x + s, y + 12, 2.5]); } }
      else if (kind === 'pit'){ // an overgrown pit: the hollow painted, scrub and birch round its lip
        const R = 5 + (v % 3); if (!ok([[x, y], [x + R + 2, y], [x - R - 2, y], [x, y + R + 2], [x, y - R - 2]], 3)) continue;
        paintPit(dot, x, y, R, hx(i, j, 547) < .4, i*41 + j); lushK.push([x, y, R + 1.5]); lush.push(['work:pit', x, y, R]);
        for (let k = 0; k < 7; k++){ const a = k/7*Math.PI*2 + hx(i, j, 548)*2, sx = x + Math.cos(a)*(R + 1.6), sy = y + Math.sin(a)*(R + 1.6)*.86; if (hx(k, i + j, 549) < .3 || !open(sx, sy) || blockedAt(sx, sy, 1)) continue;
          const q = hx(j, k + i, 550), sp = q < .45 ? bush(2, k + v) : q < .75 ? bracken(LEAF === 'bare' || LEAF === 'fall' ? 10 : 2, k) : sapling(LEAF === 'bare' ? -1 : 5, k + v); place(sx, sy, sp); lush.push(['work:scrub', sx, sy, 1]); } }
      else { // spoil heaps, two or three in a row along an old way
        const pts = [[x, y], [x + 10, y + 3], [x + 19, y + 1]], n = 2 + (v % 2); if (!ok(pts.slice(0, n), 6)) continue;
        for (let k = 0; k < n; k++){ place(pts[k][0], pts[k][1], spoilHeap(v + k)); keep('work:spoil', pts[k][0], pts[k][1], 6); } } }
  }
}
/* the Heartland's hedges lighter (the user's answer (10)): the share of its field blocks hedged; every other region keeps
   the old .7. Cached by block (World.field reads it a pixel at a time) */
export function hedgeOdds(W, i, j){ if (!DRESS209.on) return .7; const M = W._hodds || (W._hodds = new Map()), k = i*65536 + j; let o = M.get(k);
  if (o == null){ o = W.regionAt(i*W.FS + W.FS/2, j*W.FS + W.FS/2) === 'heartland' ? DRESS209.heart : .7; M.set(k, o); } return o; }
