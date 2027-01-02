/* Open country's own ground (world growth, batch 2; the open-world atlas of 21 Dec, its ground roles and where each
   belongs). A road scene, a hunt and a camp were painted in one grass or one tan sand whatever the country; now each
   country lays its own over that ground, where the atlas says:
   - woods: leaf litter under the broad crowns, needles beneath the evergreens, root mats at the great trunks, moss on
     shaded banks and rock feet, bare loam in the clearings;
   - farmland: ploughed rows, stubble and fallow strips off the road, pasture between, a grass balk round each;
   - hills: scree below the crags, chalk breaking through, heather on the slopes, tan rough grass;
   - fen: peat on the hummocks, silt along the slow water, damp moss, peat pools, duckweed on still water;
   - ash: dark cinder ground, a cracked pale crust on undisturbed flats, black sand in ripples, red scoria round the
     vents, basalt chips below the outcrops; the Shatter its red grit and sheets of star-glass;
   - frost: blue ice with its cracks and blown snow on lakes and fjords, frost gravel and lichened stones at the slopes' feet;
   - coast: wet sand, the tide's wrack, shingle, shell grit.
   Every patch thins out by whole pieces (a leaf, a stone, a stub) or a wandering edge, never along a cell. View only,
   from the map's own data and hashes (no random stream), painted once into the ground's chunks by view/ground.js (and past
   the map's edge by the same brush), so a frame draws what it drew before. Towns, dungeons, the guild's grounds and the
   war's field are not open country and stay as they were. */
import { h2, vn, vor, V1, V2, VX, VY, VOX, VOY, B4, P, ramp, scale, mix, field, setOpenLand } from './ground.js';
import { T as TILE } from '../sim/dungeon.js';

export const OPENLAND = {on: true};
const M_STONE = 0, M_GRASS = 4, M_SAND = 5, M_WATER = 6;
const BUILT = /^(lists|oval|grounds|gallery|riverdeck|shipdeck|quay)/, LANE = /^(road|farm|ford|bridge|newbridge|bridgemend|ferry|crossroads|barn)/;
/* which country a map lies in (null: not open country) */
export function landOf(d){ if (!OPENLAND.on || !d || d.kind !== 'scene' || d.under || d.wear || d.sea || BUILT.test(d.map || '')) return null;
  const m = d.map || '', t = d.terrain, r = d.region;
  if (d.rock === 'ash') return r === 'shatter' || m === 'bf_crater' ? 'shatter' : r === 'cinder' || t === 'ash' || m === 'bf_vents' ? 'ash' : 'burnt';      // (burnt: a village or a perch fired in green country)
  if (d.rock === 'snow') return 'frost';
  if (d.coast || m === 'gullrock') return 'coast'; if (r === 'gloamfen' || t === 'marsh' || m === 'fen' || m === 'bf_mere') return 'fen';
  if (r === 'meres') return t === 'marsh' ? 'fen' : 'wood'; if (r === 'sound') return t === 'marsh' ? 'fen' : 'coast'; if (r === 'deepweald') return 'weald'; if (t === 'wood' || m === 'woods' || m === 'bf_clearing') return 'wood';
  if (t === 'hills' || m === 'pass' || /^bf_(ravine|cliff|eyrie|fort|arena)/.test(m)) return 'hills'; return 'farm'; }

const LITTER = {wood: [['#96623a', '#6e4429'], ['#ab7f45', '#7d5730'], ['#7c5232', '#573823'], ['#97843f', '#6c5c2e']], weald: [['#80603a', '#59402a'], ['#8f7a3e', '#64542c'], ['#684b31', '#463122'], ['#74753a', '#4f5128']]};
for (const k in LITTER) LITTER[k] = LITTER[k].map(ramp);
const LOAM = ramp(['#2f231b', '#3d2d21', '#4d3929', '#5f4833']), NEEDLE = ramp(['#3e2a1c', '#553a27', '#6e4b32', '#8c6642']), ROOT = ramp(['#8a7250', '#6e573c', '#4a3828']);
const MOSSY = ramp(['#80943a', '#647c30', '#4b642a', '#364a24']), PLOUGH = ramp(['#8a6440', '#6c4b31', '#523726', '#38261d']), STRAW = ramp(['#ecd488', '#cba858', '#97743c', '#6f5434']), FALLOW = ramp(['#8d7450', '#756042', '#5e4c36']);
const SCREE = [['#b0aba6', '#8a8688', '#5d5b64'], ['#a49c98', '#7d777a', '#54515a'], ['#bcb4a8', '#968e86', '#66606a']].map(ramp), CHALK = [['#f4f1e4', '#d8d3c4', '#a7a49c'], ['#e9e4d2', '#c9c2b0', '#9a958e']].map(ramp);
const HEATH = ramp(['#94688c', '#74506f', '#585244', '#404a32']), BLOOM = P('#c48ab8'), THYME = ramp(['#8a7a88', '#6c8444', '#4f6c34', '#3c5428']), COWSLIP = P('#ecd65a'), SCABIOUS = P('#a8a4dc'), FLAXWHITE = P('#f2f0e2'), RUFF = ramp(['#c9b268', '#a08a4a', '#706036']);
const PEAT = ramp(['#4e3e30', '#3b2e26', '#2a211e', '#1c1717']), SILT = ramp(['#94877a', '#7a6e63', '#61574f', '#4a4340']), POOL = ramp(['#8ea6a6', '#3c4a4c', '#26302f', '#1a2020']), WEED = ramp(['#a8bc4c', '#7c9636', '#54702c']), LILY = ramp(['#86a85c', '#5c8a48', '#3c663a']);
const ASHEN = ramp(['#3a353a', '#474146', '#554e52', '#625a5c', '#706768', '#7e7472']), CRUST = ramp(['#8a8381', '#746e6e', '#686264', '#464147']), BLACKS = ramp(['#5c5762', '#403c46', '#322e38']), BURNT = ramp(['#211b1b', '#2e2624', '#40332d', '#54453a', '#7a6c60']), SCORIA = [['#c65a3c', '#963a2c', '#5c2426'], ['#a84a34', '#7c3028', '#4a1f24'], ['#d2744a', '#a24630', '#662a28']].map(ramp), CHIP = [['#7a7a88', '#53535f', '#2f2e38'], ['#6c6c78', '#484853', '#292831']].map(ramp), EMBER = ramp(['#ffb04a', '#e8602a']);
const GRIT = ramp(['#4a2a28', '#643630', '#804538', '#9c5a44', '#b67254', '#cb8c68']), GLASS = [['#8f8cc4', '#4a4578', '#2c2850', '#1c1936'], ['#79a2c2', '#3d5078', '#262c50', '#181a34'], ['#a884bc', '#5b3e74', '#352649', '#201830']].map(ramp);
const ICE = ramp(['#e4f4fc', '#b8daee', '#93c1e0', '#74a8d0', '#5a8fbe', '#477aab']), SNOWY = ramp(['#fbfdff', '#e6eef8', '#ccd9ea']), RIMED = [['#c3cad4', '#959daa', '#666c7c'], ['#b2b5ba', '#878a94', '#5b5e6c'], ['#a5a698', '#7c7e78', '#565a5e']].map(ramp), LICHEN = ramp(['#c4b84c', '#94923c']);
const WETS = ramp(['#a48c66', '#8e7858', '#77654d']), SHINGLE = [['#d0cbbf', '#a29d96', '#6f6b6c'], ['#c2b290', '#968769', '#685d50'], ['#a9b0b4', '#7e858c', '#565a64'], ['#b89a86', '#8e7264', '#62504b']].map(ramp), WRACK = ramp(['#6c6a34', '#4c4a28', '#5e4230', '#332e22']), SHELL = ramp(['#fbf2e2', '#e8c6b0']);

/* what the ground lies by, worked out once on the map as the painter reads it (V, with the country past its edge):
   leaf and pine how far under a crown of each kind, trunk the great trunks near a cell, vent how near a vent, slab the
   sheet of ice or glass, clear how open a cell is (no tree, road, water, rock or thing within a pace or two) */
const EVER = /pine|yew|krumm|juniper|fir|larch/, BARE = /dead|burnt|stump/, VENT = /vent|charbones|fumarole/;
const blur = (F, W, H, n) => { const Q = new Float32Array(F.length); for (let p = 0; p < n; p++){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; Q[i] = (F[x ? i - 1 : i] + F[i] + F[x < W - 1 ? i + 1 : i])/3; } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; F[i] = (Q[y ? i - W : i] + Q[i] + Q[y < H - 1 ? i + W : i])/3; } } return F; };
export function planLand(d, V, isTree){ const land = landOf(d); if (!land) return null;
  const W = V.W, H = V.H, N = W*H, leaf = new Float32Array(N), pine = new Float32Array(N), vent = new Float32Array(N), trunk = new Int16Array(N).fill(-1), trunks = [], T = V.tiles;
  const spot = (F, cx, cy, R, k) => { for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(H - 1, cy + R); y++) for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(W - 1, cx + R); x++){ const q = 1 - Math.hypot(x + .5 - cx, y + .5 - cy)/R; if (q > 0) F[y*W + x] = Math.max(F[y*W + x], Math.min(1, q*k)); } };
  const busy = new Float32Array(N);
  for (const o of [].concat(V.props || [], V.objs || [])){ const w = o.w || 1, h = o.h || 1, cx = o.x + w/2, cy = o.y + h/2;
    if (VENT.test(o.type)) spot(vent, cx, cy, 4.5, 1.5);
    if (!isTree(o.type)) continue; spot(busy, cx, cy, 2.6, 3); if (BARE.test(o.type)) continue;
    const ever = EVER.test(o.type); spot(ever ? pine : leaf, cx + .2, cy + .1, ever ? 2 : 2.3, 1.5);
    if (!ever && !/birch|willow/.test(o.type)){ const n = trunks.push([cx, cy]) - 1; for (let y = Math.floor(cy) - 2; y <= cy + 2; y++) for (let x = Math.floor(cx) - 2; x <= cx + 2; x++) if (x >= 0 && y >= 0 && x < W && y < H){ const q = trunk[y*W + x]; if (q < 0 || Math.hypot(x + .5 - trunks[q][0], y + .5 - trunks[q][1]) > Math.hypot(x + .5 - cx, y + .5 - cy)) trunk[y*W + x] = n; } } }
  let slab = null; if (land === 'frost' || land === 'shatter'){ let any = false; const F = new Float32Array(N); for (let i = 0; i < N; i++) if (T[i] === TILE.FLOOR && V.fk[i] === M_STONE){ F[i] = 1; any = true; } if (any) slab = blur(F, W, H, 2); }
  let clear = null; if (land === 'farm' && LANE.test(d.map || '')){ const P0 = V.P || 0, r = d.road; clear = new Float32Array(N);
    for (let i = 0; i < N; i++) if (T[i] !== TILE.FLOOR || V.fk[i] !== M_GRASS || V.road && V.road[i]) busy[i] = 1;
    for (const o of d.objs || []) spot(busy, o.x + P0 + (o.w || 1)/2, o.y + P0 + (o.h || 1)/2, 1.6 + (o.w || 1)/2, 3);
    for (const [x, y, q] of d.glade || []) spot(busy, x + P0, y + P0, q, 3);      // (grass where people meet by the road: nobody stops, or lights a fire, in a crop)
    blur(busy, W, H, 1); for (let i = 0; i < N; i++) clear[i] = 1 - Math.min(1, busy[i]*1.6); }
  // the feet of the rocks standing on the map (1 beside a face, fading in three cells), fading out towards the map's edge, where a face is only cut off
  const foot = new Float32Array(N), P1 = V.P || 0, face = (x, y) => x >= P1 && y >= P1 && x < P1 + d.W && y < P1 + d.H && T[y*W + x] === TILE.VOID;
  for (let y = P1; y < P1 + d.H; y++) for (let x = P1; x < P1 + d.W; x++){ if (face(x, y)) continue; let q = 9; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (face(x + a, y + b)) q = Math.min(q, Math.hypot(a, b));
    if (q < 3.5) foot[y*W + x] = Math.max(0, 1.3 - q*.38)*Math.min(1, Math.min(x - P1, y - P1, P1 + d.W - 1 - x, P1 + d.H - 1 - y)/4); }
  return {land, calm: d.region === 'meres', beds: d.sight && d.sight.beds || null, chalk: !!d.chalk, dry: d.dry || null, black: !!(d.sight && d.sight.black), foot: blur(foot, W, H, 1), leaf: blur(leaf, W, H, 1), pine: blur(pine, W, H, 1), vent: blur(vent, W, H, 1), trunk, trunks, slab, clear, green: land === 'wood' || land === 'weald' || land === 'farm' || land === 'hills' || land === 'coast' || land === 'fen'}; }

/* a piece lying on the ground (a stone, a leaf, a plate) about the last point vor() found: lit on its upper left, dark
   at its lower right, a gap of shade round it */
const face = R => { const q = VOX + VOY*.4; return R[q < -.13 ? 0 : q > .17 ? 2 : 1]; };
/* what changes slowly over the ground is worked out at a cell's corners once and blended across it (as ground.js does):
   near(id, F) a field of the plan, slow(id, f, s) a low noise. The painter goes cell by cell, so each corner is read once
   a cell, not once a pixel */
const NEARS = 8, SLOTS = 24, CV = new Float32Array(SLOTS*4), CK = new Int32Array(SLOTS); let CI = null, CX = 0, CY = 0, CN = 1;
const cell = (I, wc, wr) => { const x = Math.floor(wc), y = Math.floor(wr); if (x !== CX || y !== CY || I !== CI){ CI = I; CX = x; CY = y; CN++; } };
const lerp4 = (k, wc, wr) => { const u = wc - CX, v = wr - CY, j = k*4; return (CV[j]*(1 - u) + CV[j + 1]*u)*(1 - v) + (CV[j + 2]*(1 - u) + CV[j + 3]*u)*v; };
const near = (k, I, F, wc, wr) => { if (CK[k] !== CN){ CK[k] = CN; const j = k*4; CV[j] = field(I, F, CX, CY); CV[j + 1] = field(I, F, CX + 1, CY); CV[j + 2] = field(I, F, CX, CY + 1); CV[j + 3] = field(I, F, CX + 1, CY + 1); } return lerp4(k, wc, wr); };
const slow = (k, wc, wr, f, s, ox = 0, oy = 0) => { k += NEARS; if (CK[k] !== CN){ CK[k] = CN; const j = k*4, x = (CX + ox)*f, y = (CY + oy)*f; CV[j] = vn(x, y, s); CV[j + 1] = vn(x + f, y, s); CV[j + 2] = vn(x, y + f, s); CV[j + 3] = vn(x + f, y + f, s); } return lerp4(k, wc, wr); };
/* a wandering patch, 0 to 1: a broad swell and a finer one over it */
const patch = (k, wc, wr, f, s, ox = 0, oy = 0) => slow(k, wc, wr, f, s, ox, oy)*.72 + slow(k + 1, wc, wr, f*3.3, s + 1, ox, oy)*.28;
/* stones thrown thicker or thinner (k 0 to 1) over col */
function stones(col, wc, wr, sc, k, Rs, s){ if (k <= .02) return col; if (k > .12 && sc > 2){ const c = stones(col, wc, wr, sc*.42, k*.3, Rs, s + 3); if (c !== col) return c; }      // (a few big ones among them)
  vor(wc*sc, wr*sc, s); const h = h2(VX, VY, s + 5); if (h > k) return col; const r = .3 + h2(VX, VY, s + 6)*.22, e = Math.min(r - V1, (V2 - V1)*.6);
  if (e < 0) return VOX > .1 && e > -.12 ? scale(col, .7) : col; return face(Rs[Math.floor(h2(VX, VY, s + 7)*Rs.length)]); }
/* low cushions of moss, heath or peat: swelling humps, each lit on its upper left, ragged at the patch's rim (k 0 at
   the rim to 1 within); R four tones, light to dark; -1 where the ground shows between them */
function cushion(wc, wr, k, R, X, Y, s, f = 1.9){ if (k <= 0) return -1; const hum = (x, y) => vn(x*f, y*f, s)*.6 + vn(x*f*2.3, y*f*2.3, s + 1)*.4, a = hum(wc, wr); if (a < .62 - Math.min(1, k)*.5) return -1;
  const lit = a - hum(wc - .16, wr - .05), B = B4[(Y & 3)*4 + (X & 3)]; if (a < .66 - Math.min(1, k)*.5) return R[3]; return R[lit > .035 + B*.03 ? 0 : lit > -.035 + B*.03 ? 1 : lit > -.1 ? 2 : 3]; }
const moss = (col, wc, wr, k, X, Y, s) => { const c = cushion(wc, wr, k, MOSSY, X, Y, s); return c < 0 ? col : c; };

const treeFloor = (I, G, col, wc, wr, X, Y, s) => { const land = G.land, lf = near(1, I, G.leaf, wc, wr), pn = near(2, I, G.pine, wc, wr); if (lf + pn < .04) return col;
  const n = vn(wc*1.2, wr*1.2, s + 301) - .5;
  if (pn > lf){ const k = pn*1.05 + n*.8; if (k < .3) return h2(X, Y, s + 303) < pn*.3 ? NEEDLE[1] : col;      // needles: short strokes lying every way over their own brown
    const h = h2((X + (Y & 1)) >> 1, Y, s + 304), g = vn(wc*3.1, wr*3.1, s + 305); if (h2(X >> 1, Y, s + 306) > (k - .3)*1.5 + (g - .5)*.5) return col; return NEEDLE[h < .3 - g*.2 ? 0 : h < .62 ? 1 : h < .95 ? 2 : 3]; }      /* (a thin brown scatter the grass shows through, thickest by the trunk, never laid like bricks) */
  const k = lf*(land === 'farm' ? .5 : .8) + n*.7, i = Math.floor(wr + I.P)*I.W + Math.floor(wc + I.P), t = G.trunk[i];
  if (t >= 0){ const [tx, ty] = G.trunks[t], dx = wc + I.P - tx, dy = wr + I.P - ty, q = Math.hypot(dx, dy); if (q < 1.3){ const u = (Math.atan2(dy, dx) + (vn(wc*1.5, wr*1.5, s + 306) - .5)*1.3)*1.115 + t, v = Math.abs(u - Math.round(u)), w = .2*(1 - q/1.3);      // roots: thick at the trunk, wandering out
      if (v < w) return ROOT[u < Math.round(u) ? 0 : 1]; if (v < w + .07 && q < 1.1) return ROOT[2]; } }
  if (k < .22) return col; const L4 = LITTER[G.land === 'weald' ? 'weald' : 'wood']; vor(wc*4.6, wr*4.6, s + 307); const h = h2(VX, VY, s + 308);
  if (h > k*1.1) return k > .6 && h2(X, Y, s + 309) < .7 ? LOAM[3] : col; if (V2 - V1 < .13) return k > .42 ? LOAM[3] : scale(col, .8); const R = L4[Math.floor(h2(VX, VY, s + 310)*4)]; return R[VOX + VOY*.3 < .06 ? 0 : 1]; };

/* the sheet of ice on a lake or a fjord, or the crater's star-glass: 1 when this point lies in it */
export function onSlab(I, wc, wr){ const G = I.land; if (!G || !G.slab) return 0; cell(I, wc, wr); const f = near(5, I, G.slab, wc, wr); return f < .1 ? 0 : f > .9 ? 1 : f + (vn(wc*.9, wr*.9, I.seed + 321) - .5)*.5 + (vn(wc*3, wr*3, I.seed + 322) - .5)*.22 > .5 ? 1 : 0; }
export function slab(I, wc, wr, X, Y){ cell(I, wc, wr); const G = I.land, s = I.seed, f = near(5, I, G.slab, wc, wr), n = slow(0, wc, wr, .32, s + 323), n2 = vn(wc*1.4, wr*1.4, s + 324), B = B4[(Y & 3)*4 + (X & 3)];
  if (G.land === 'shatter'){ vor(wc*.42 + n2*.3, wr*.42 + n*.4, s + 325); const R = GLASS[Math.floor(h2(VX, VY, s + 326)*3)], e = V2 - V1; if (e < .018) return GRIT[0]; if (e < .04) return VOX < 0 ? R[0] : R[3];      // plates of glass, each its own sheen
    const g = (wc - wr)*.42 + h2(VX, VY, s + 327)*9 + n2*.5, b = g - Math.floor(g); if (b < .035) return R[0]; if (h2(X, Y, s + 334) < .003) return R[0]; return R[b < .3 + B*.12 ? 1 : V1 + (n2 - .5)*.3 + B*.14 < .45 ? 2 : 3]; }
  // blown snow lies in long streaks and gathers at the shore
  const wind = vn(wc*.35 + wr*.1, wr*1.5 - wc*.45, s + 328)*.7 + n2*.3, sn = wind + Math.max(0, 1 - f)*.95 + (n - .5)*.35;
  if (sn > .78 + B*.04) return SNOWY[sn > .9 ? 0 : 1]; if (sn > .72 + B*.05) return mix(ICE[1], SNOWY[2], .6);
  // cracks: long ones with a white lip, hair cracks off them; trapped bubbles; deeper water showing blue through clear ice
  vor(wc*.3 + (n2 - .5)*.22, wr*.3 + (vn(wc*1.1, wr*1.1, s + 329) - .5)*.25, s + 330); const c = V2 - V1; if (c < .016) return ICE[0]; if (c < .032) return ICE[5]; const far = c;
  vor(wc*.95 + n*.4, wr*.95 + n2*.35, s + 331); if (V2 - V1 < .022 && far < .3 + n*.3) return ICE[1];
  const h = h2(X >> 1, Y, s + 332); if (h < .006) return ICE[0];
  const t = (1 - n)*3.4 + (n2 - .5)*1.6 + 1 + B*.75; return ICE[Math.max(1, Math.min(5, Math.floor(t)))]; }

/* the road through a country whose earth is not the south's tan: its light kept, its colour the country's */
export function roadTone(I, col){ const G = I.land; const R = {ash: ASHEN, shatter: GRIT}[G.land]; if (!R) return col; const l = ((col & 255)*.35 + ((col >>> 8) & 255)*.5 + ((col >>> 16) & 255)*.15 - 70)/140; return R[Math.max(1, Math.min(5, Math.floor(1 + l*4.6)))]; }

/* over the snow of a frozen country: gravel and lichened stones standing out of it at the slopes' feet and on the ridges
   the wind has scoured, each with a little snow in its lee, and the long low ridges the wind leaves in the open */
export function frost(I, col, wc, wr, X, Y){ cell(I, wc, wr); const s = I.seed, foot = near(0, I, I.land.foot, wc, wr), ridge = patch(8, wc, wr, .15, s + 461), k = foot*.55 + Math.max(0, ridge - .64)*3.2;
  if (k > .02){ vor(wc*3.1, wr*3.1, s + 463); const h = h2(VX, VY, s + 464); if (h < k){ const r = .27 + h2(VX, VY, s + 465)*.2, e = Math.min(r - V1, (V2 - V1)*.6); if (e > 0){ const R = RIMED[Math.floor(h2(VX, VY, s + 466)*3)], q = VOX + VOY*.4; if (q < -.12) return e > .06 ? SNOWY[1] : R[0]; if (q < .16 && h2(X, Y, s + 467) < .35 && h2(VX, VY, s + 468) < .4) return LICHEN[h2(X, Y, s + 469) < .5 ? 0 : 1]; return R[q > .17 ? 2 : 1]; } if (VOX > .1 && e > -.13) return scale(col, .84); } }
  const lum = (col >>> 8) & 255; if (lum > 205){ const on = patch(10, wc, wr, .2, s + 472, 30); if (on > .52){ const n = slow(12, wc, wr, .5, s + 470), z0 = wc*.62 - wr*.2 + slow(13, wc, wr, .3, s + 471)*1.5, z = z0 - Math.floor(z0); const w = Math.min(1, (on - .52)*8)*(.5 + n*.6); if (z < .1*w) return SNOWY[0]; if (z < .3*w) return mix(col, SHADE, z < .2*w ? .3 : .15); } }
  return col; }
const SHADE = P('#9fb4d6');

/* the strand north of Saltmere (d.sight.black): black sand ribbed by the tide, wet and shining at its edge, glints of iron */
const STRAND = ['#2a2632', '#36313f', '#443e4e', '#544d5d', '#686071'].map(P), STRANDWET = ['#1a1a26', '#22222f', '#2c2d3b'].map(P), IRONGLINT = P('#a9a4b8');
function blackStrand(I, col, wc, wr, X, Y){ const s = I.seed, e = I.wdist ? near(6, I, I.wdist, wc, wr) + (vn(wc*1.1, wr*1.1, s + 371) - .5)*.7 : 9, B = B4[(Y & 3)*4 + (X & 3)], n = vn(wc*1.3, wr*1.3, s + 415), h = h2(X, Y, s + 416);
  if (e < 1){ if (h2(X >> 1, Y, s + 372) < .05) return SHALLOWGLINT; return STRANDWET[Math.max(0, Math.min(2, Math.floor(e*2.2 + n*1.3 + B*.4 - .3)))]; }
  if (e < 1.4 && vn(wc*2.6, wr*2.6, s + 374) > .38 && h < .66) return WRACK[Math.floor(h*5.5)];
  const q = (wc + wr)*1.55 + (vn(wc*.7, wr*.7, s + 417) - .5)*3.2, z = q - Math.floor(q), rib = z < .3 ? 1 : z < .55 ? .4 : z > .86 ? -.7 : 0;
  if (h < .006) return IRONGLINT; if (h > .994) return SHELL[1];
  const c = STRAND[Math.max(0, Math.min(4, Math.floor(1.35 + rib + (n - .5)*2 + B*.8)))]; return stones(c, wc, wr, 3.4, Math.max(0, patch(4, wc, wr, .2, s + 418, 0, 60) - .62)*2.2, SHINGLE, s + 419); }
/* a point of open country: col the grass or sand painted there, what its country lays over it */
export function over(I, i, m, col, wc, wr, X, Y){ cell(I, wc, wr); const G = I.land, s = I.seed, land = G.land, foot = near(0, I, I.land.foot, wc, wr);      // (foot: 1 at a rock face's foot, gone two cells off)
  if (land === 'ash' || land === 'shatter'){ const glassy = land === 'shatter', R = glassy ? GRIT : ASHEN, a = patch(0, wc, wr, .16, s + 341), b = vn(wc*.6, wr*.6, s + 343), h = h2(X, Y, s + 344), B = B4[(Y & 3)*4 + (X & 3)];
    const v = near(3, I, G.vent, wc, wr) + (b - .5)*.5; let c = R[Math.max(0, Math.min(5, Math.floor(2.2 + (a - .5)*4 + (b - .5)*2.2 + B*.7)))];
    if (h < .012) c = R[5]; else if (h2(X - 1, Y - 1, s + 344) < .012) c = R[0];
    // the undisturbed flats: a pale crust cracked in plates, its rim broken plate by plate
    if (!glassy && a > .6 && v < .3){ vor(wc*1.1 + b*.9, wr*1.1 + vn(wc*.7, wr*.7, s + 340)*.9, s + 345); if (h2(VX, VY, s + 346) < (a - .6)*9){ const e = V2 - V1; return e < .05 ? CRUST[3] : e < .1 && VOX < -.1 ? CRUST[0] : h < .05 ? CRUST[3] : CRUST[b*.6 + VOX*.5 + B*.25 > .42 ? 2 : 1]; } }
    // the dry washes: black sand combed by the wind
    const w = patch(2, wc, wr, .13, s + 347, 40); if (w > .56 && v < .4){ const k = Math.min(1, (w - .56)*9), q = wr*2.3 - wc*1.1 + vn(wc*.8, wr*.8, s + 349)*2.4, z = q - Math.floor(q); if (k > .5 + B*.8){ if (glassy) c = scale(c, z < .24 ? 1.2 : z < .5 ? .84 : 1); else c = BLACKS[z < .22 ? 0 : z < .62 ? 1 : 2]; } }
    if (!glassy){ if (v > .25) c = stones(c, wc, wr, 3.6, (v - .25)*1.5, SCORIA, s + 351); else c = stones(c, wc, wr, 3.6, Math.max(0, patch(4, wc, wr, .14, s + 353, 0, 60) - .66)*3, SCORIA, s + 351);
      if (v > .75 && h2(X >> 1, Y, s + 355) < .03) return EMBER[h < .4 ? 0 : 1]; }
    return stones(c, wc, wr, 2.9, foot*.8 + .035, glassy ? GLASS : CHIP, s + 356); }
  if (land === 'burnt'){ const a = patch(0, wc, wr, .17, s + 341), h = h2(X, Y, s + 344), n = vn(wc*1.7, wr*1.7, s + 343), B = B4[(Y & 3)*4 + (X & 3)], g = a + (n - .5)*.35;      // scorched earth, soot in its hollows, embers dying in it, the grass left singed where the fire passed by
    if (g < .33) return h < .22 ? RUFF[2] : h < .6 ? SINGED : BURNT[3]; if (g < .4 + B*.05 && h < .35) return SINGED;
    if (g > .66 && n > .55 && h2(X >> 1, Y, s + 355) < .02) return EMBER[h < .5 ? 0 : 1]; if (h < .02) return BURNT[4]; if (h2(X - 1, Y - 1, s + 344) < .02) return BURNT[0];
    return stones(BURNT[Math.max(0, Math.min(3, Math.floor((1 - g)*4 + (n - .5)*1.4 + B*.6 + .3)))], wc, wr, 3.3, foot*.6 + Math.max(0, g - .6)*.5, CHIP, s + 356); }
  if (land === 'frost'){      // under the snow: frozen soil and gravel (the snow is laid over this)
    const c = mix(col, P('#6d6a70'), .62); return stones(c, wc, wr, 4, .3 + foot*.4, RIMED, s + 361); }
  if (m === M_SAND && land === 'coast' && G.black) return blackStrand(I, col, wc, wr, X, Y);
  if (m === M_SAND && land === 'coast' && I.wdist){ const e = near(6, I, I.wdist, wc, wr) + (vn(wc*1.1, wr*1.1, s + 371) - .5)*.7;
    if (e < .75) return h2(X, Y >> 1, s + 372) < .035 ? SHALLOWGLINT : WETS[Math.min(2, Math.floor(e*2.6 + vn(wc*3, wr*3, s + 373)*1.2))];
    if (e < 1.15 && vn(wc*2.6, wr*2.6, s + 374) > .34){ const h = h2(X >> 1, Y, s + 375); if (h < .72) return WRACK[Math.floor(h*5.5)]; if (h > .985) return SHELL[0]; }
    let c = stones(col, wc, wr, 3.4, Math.max(0, 1 - Math.abs(e - 2)/.9)*.75, SHINGLE, s + 376); if (c === col && h2(X, Y, s + 377) < .014) c = SHELL[h2(X, Y, s + 378) < .6 ? 0 : 1]; return c; }
  let c = col;
  if (land === 'fen' && m !== M_WATER){ const a = patch(0, wc, wr, .19, s + 381), B = B4[(Y & 3)*4 + (X & 3)], h = h2(X, Y, s + 382);
    const e = I.wdist ? near(6, I, I.wdist, wc, wr) + (vn(wc*1.3, wr*1.3, s + 383) - .5)*.9 : 9;
    if (e < .55 + slow(11, wc, wr, .5, s + 380)*.5){ const t = 2.1 - e*1.7 + (vn(wc*2.2, wr*2.2, s + 384) - .5)*1.4 + B*.5; const E = G.beds && G.beds.some(([x, y, n]) => wc > x - 1.6 && wc < x + n + 1.6 && wr > y - 1.6 && wr < y + 4.6) ? PEAT : SILT; if (h2(X, Y >> 1, s + 385) < .025) return E[0]; return E[Math.max(0, Math.min(3, Math.floor(t + .6)))]; }
    const D = G.dry, pool = patch(2, wc, wr, .33, s + 386, 17, 9) - (D ? Math.max(0, Math.min(1, (D[2] - Math.hypot(wc - D[0], (wr - D[1])*1.3))/2.5))*.6 : 0);      /* (dry: where a camp was pitched on purpose) */
    if (pool > .715 && e > 2 && !G.calm){ const k = pool - .715; return k < .01 ? PEAT[2] : h2(X >> 2, Y, s + 387) < .05 ? POOL[0] : POOL[k < .045 ? 1 : 2]; }
    const a0 = G.calm ? .8 : .56; if (a > a0){ const k = (a - a0)*7;      /* (by the meres no black pools and less bare peat: the water is beside it) */ const p = cushion(wc, wr, k, PEAT, X, Y, s + 388, 1.5); if (p >= 0) return h2(X, Y >> 1, s + 390) < .06 ? RUFF[Y & 1 ? 2 : 1] : p; }
    else if (m === M_SAND) c = mix(col, SILT[2], .7);
    c = moss(c, wc, wr, (patch(4, wc, wr, .24, s + 391, 0, 33) - (G.calm ? .7 : .52))*3.4, X, Y, s + 392); if (c !== col && m === M_GRASS) return c; }
  if (m === M_SAND) return c;
  if (land === 'farm' && G.clear){ const wx = wc + (slow(8, wc, wr, .35, s + 401) - .5)*2 + (vn(wc*1.6, wr*1.6, s + 402) - .5)*.5, wy = wr + (slow(9, wc, wr, .35, s + 403) - .5)*2 + (vn(wc*1.6, wr*1.6, s + 404) - .5)*.5;
    const o = near(4, I, G.clear, wc, wr) + (vn(wc*1.3, wr*1.3, s + 405) - .5)*.5; if (o > .5){ vor(wx*.105, wy*.13, s + 406); const u = h2(VX, VY, s + 407), e = V2 - V1;
      if (u < .56 && e > .1 + (h2(X, Y, s + 408) - .5)*.05){ const along = h2(VX, VY, s + 409) < .5, q = (along ? wr : wc)*2.7 + (slow(10, wc, wr, .4, s + 410) - .5)*.9, z = q - Math.floor(q), h = h2(X, Y, s + 411), rim = e < .14 || o < .6;
        if (rim && h < .35) return c;
        if (u < .22) return PLOUGH[h < .05 ? (z < .5 ? 1 : 3) : z < .2 ? 0 : z < .5 ? 1 : z < .74 ? 2 : 3];      // turned earth: each ridge lit on its near side, its furrow in shade
        if (u < .42){ const t = h2(along ? X >> 1 : X >> 1, Math.floor(q), s + 412); if (z < .34 && t < .72) return STRAW[(Y & 1) ? 1 : 0]; if (z < .5 && t < .72) return STRAW[3]; return h < .1 ? STRAW[1] : FALLOW[h < .5 ? 1 : 0]; }      // stubble in its drills, chaff between
        const w = vn(wc*1.8, wr*1.8, s + 413); return w > .58 ? c : FALLOW[Math.min(2, Math.floor(w*3.4 + (h - .5)*.8))]; } } }      // fallow, the weeds coming back
  if (land === 'hills'){ const a = patch(0, wc, wr, .17, s + 421), h = h2(X, Y, s + 422);
    if (G.chalk){      // the White Downs: turf bitten short over chalk, thyme in cushions, cowslips and scabious scattered through it
      if (a > .74){ const p = cushion(wc, wr, (a - .74)*6, THYME, X, Y, s + 423, 3.1); if (p >= 0) return h < .12 ? BLOOM : p; } else if (a < .3 && vn(wc*1.9, wr*1.9, s + 425) > .5 && h < .4) c = RUFF[h < .1 ? 0 : 1];
      const fl = patch(3, wc, wr, .24, s + 429, 7, 31), q = h2(X >> 1, Y >> 1, s + 431); if (fl > .5 && q < (fl - .5)*.09) return (X & 1) && (Y & 1) ? c : q < (fl - .5)*.055 ? COWSLIP : (Y & 1) ? SCABIOUS : FLAXWHITE; }
    else if (a > .6){ const p = cushion(wc, wr, (a - .6)*7, HEATH, X, Y, s + 423, 2.3); if (p >= 0) return h < .1 ? BLOOM : p; }      // heather in cushions
    else if (a < .34){ const n = vn(wc*1.9, wr*1.9, s + 425); if (n > .45 && h < .55) c = RUFF[(Y & 1) + (h < .2 ? 0 : 1)]; }
    const ch = patch(2, wc, wr, .2, s + 427, 21, 50); c = stones(c, wc, wr, 2.7, Math.max(0, ch - (G.chalk ? .68 : .62))*(G.chalk ? 3.4 : 5), CHALK, s + 428); c = stones(c, wc, wr, 3.3, foot*.6, G.chalk ? CHALK : SCREE, s + 430); }
  if (land === 'wood' || land === 'weald'){ const a = patch(0, wc, wr, .18, s + 441), k = land === 'weald' ? .06 : G.calm ? -.13 : 0;      // (calm: the lake country's floor, mostly one green, its bare earth and moss here and there)
    if (a > .62 - k){ const q = (a - .62 + k)*9 + (vn(wc*2.8, wr*2.8, s + 443) - .5)*.8, h = h2(X, Y, s + 444); if (q > .4) c = h < .03 ? LITTER.wood[1][0] : LOAM[Math.max(0, Math.min(3, Math.floor(vn(wc*1.6, wr*1.6, s + 445)*3.2 + (h - .5)*.9 + .3)))]; else if (q > .1 && h < q*1.6) c = LOAM[2]; }
    c = moss(c, wc, wr, (patch(2, wc, wr, .21, s + 446, 11) - .56 + k)*3 + foot*.75, X, Y, s + 447); }
  else if (foot > 0 && land !== 'hills') c = moss(stones(c, wc, wr, 3.3, foot*.5, SCREE, s + 430), wc, wr, foot*.3, X, Y, s + 447);
  return treeFloor(I, G, c, wc, wr, X, Y, s); }
const SHALLOWGLINT = P('#c8c0a8'), SINGED = P('#5e5634');
/* duckweed on a fen's still water, thick in the corners and by the banks */
export function weedOn(I, col, wc, wr, X, Y){ if (I.land.land !== 'fen' || I.stream) return col; cell(I, wc, wr); const s = I.seed, e = I.wdist ? -near(6, I, I.wdist, wc, wr) : 1, k = patch(6, wc, wr, .42, s + 451) + Math.max(0, 1.4 - e)*.12; if (k < .6) return col; const L = I.land.calm, f = L ? 2.9 : 5.2; vor(wc*f, wr*f, s + 452);      /* (by the meres lily leaves, broad and green, each with its lit edge and its vein) */
  if (L){ if (h2(VX, VY, s + 453) > (k - .58)*5 || V1 > .4) return col; return LILY[V1 > .33 ? (VOY > 0 ? 2 : 0) : V1 > .27 ? 1 : Math.abs(VOX) < .03 && VOY < 0 ? 2 : h2(VX, VY, s + 454) < .4 ? 0 : 1]; } if (h2(VX, VY, s + 453) > (k - .56)*6) return col; return V1 > .42 ? col : WEED[VOX < -.05 ? 0 : V1 > .3 ? 2 : 1]; }
/* the plain tone of a country's ground (its stand-in while a chunk is painted; null: the old one) */
export const landTone = d => ({ash: '#574f53', shatter: '#8a4c3c', burnt: '#3c312c'})[landOf(d)] || null;
setOpenLand({planLand, onSlab, slab, over, frost, weedOn, roadTone, landTone, lie});

/* the lie of the land round a dungeon under the open sky (456; it was one flat sheet): low ledges wandering over the
   country, each a face of its own rock towards the eye with a lit lip and a soft foot, dying away into the slope, and
   the slopes between them lit from the upper left. One field of the plane, so pieces join with no seam and nothing is
   told of the rooms. Laid once over a piece as its painting ends (view/ground.js outTile), a few rows at a time: a frame draws what it drew.
   tall the face in pixels, face its rock (lit to dark), lip and foot the ground's own light and shade */
const LIE = {frost: {tall: 15, face: ['#a3aab8', '#848c9e', '#666e84', '#4b5268'], lip: 1.1, foot: .8}, shatter: {tall: 14, face: ['#8a4a40', '#643236', '#45242c', '#2c1a24'], lip: 1.28, foot: .66}, ash: {tall: 13, face: ['#6a6570', '#514d58', '#3b3842', '#29262e'], lip: 1.2, foot: .72},
  hills: {tall: 13, face: ['#a39e98', '#7f7b7c', '#605d66', '#45434d'], lip: 1.12, foot: .78}, coast: {tall: 9, face: ['#c4a578', '#a58860', '#86694a', '#6a5139'], lip: 1.1, foot: .84}, green: {tall: 10, face: ['#8f6f4c', '#6f5439', '#543e2c', '#3e2e23'], lip: 1.12, foot: .8}};
for (const k in LIE) LIE[k].face = ramp(LIE[k].face);
const lieAt = (x, y, s) => vn(x*.0062, y*.0124, s + 481)*.7 + vn(x*.0171, y*.0342, s + 482)*.23 + vn(x*.058, y*.116, s + 483)*.07;
export function* lie(I, px, S, X0, Y0){ const G = I.land; if (!G) return; const K = LIE[G.land] || LIE.green, s = I.seed, Q = 4, up = 20, gw = S/Q + 3, gh = (S + up)/Q + 3, F = new Float32Array(gw*gh), M = new Float32Array(gw*gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++){ const x = X0 + (i - 1)*Q, y = Y0 - up + (j - 1)*Q; F[j*gw + i] = lieAt(x, y, s)*7; M[j*gw + i] = Math.max(0, Math.min(1, (vn(x*.008, y*.016, s + 484) - .4)*5)); }
  const get = (A, x, y) => { const u = x/Q + 1, v = (y + up)/Q + 1, i = u | 0, j = v | 0, a = u - i, b = v - j, o = j*gw + i; return (A[o]*(1 - a) + A[o + 1]*a)*(1 - b) + (A[o + gw]*(1 - a) + A[o + gw + 1]*a)*b; };
  const LV = new Int8Array(S*(S + up)); yield; for (let y = -up, o = 0; y < S; y++){ for (let x = 0; x < S; x++, o++) LV[o] = Math.floor(get(F, x, y)); if (!(y & 63)) yield; }
  for (let y = 0, o = 0; y < S; y++){ if (y && !(y & 15)) yield; for (let x = 0; x < S; x++, o++){ const X = X0 + x, Y = Y0 + y, q = (y + up)*S + x, l = LV[q], B = B4[(Y & 3)*4 + (X & 3)], c = px[o], m = get(M, x, y);
    let t = 0; if (m > .05) for (let k = 1; k <= up - 1; k++) if (LV[q - k*S] > l){ t = k; break; }      // (how far below the lip of the ledge behind)
    let tall = K.tall*m*(.75 + vn(X*.09, 7, s + 485)*.5); if (tall < 5.5) tall = 0;      // (no ledge too low to have a face: it read as a crack)
    if (t && t <= tall){ const crag = vn(X*.21 + vn(X*.05, Y*.1, s + 486)*3, Y*.13, s + 487), r = t/tall*2.1 + (crag - .5)*2.6 + B*.5; if (t <= 2 && tall > 4){ px[o] = scale(c, K.lip); continue; }      // (the lip hangs over in the ground's own colour)
      px[o] = K.face[Math.max(0, Math.min(3, Math.floor(r + .7)))]; continue; }
    if (t && t < tall + 6 && tall > 2){ px[o] = scale(c, K.foot + (1 - K.foot)*Math.min(1, (t - tall)/6 + B*.35)); continue; }
    if (tall && y < S - 1 && LV[q + S] < l){ px[o] = scale(c, K.lip); continue; }
    const d = (get(F, Math.min(S, x + 6), Math.min(S, y + 5)) - get(F, Math.max(0, x - 6), Math.max(0, y - 5)))*1.1 + B*.04; if (d > .05) px[o] = scale(c, 1.05); else if (d < -.05) px[o] = scale(c, d < -.12 ? .9 : .95); } } }
