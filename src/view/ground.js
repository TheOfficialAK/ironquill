/* The ground, painted (the user, 28 Oct: "the paths seem a bit too unrealistic where it's angled"; "the grass looks
   weird like a carpet, same for the dungeons").

   Every floor used to be one small tile stamped cell by cell (a 4x4 set per kind), so grass, sand and stone repeated
   like a carpet and a road laid cell by cell showed as a staircase of diamonds. Here each pixel's colour comes from its
   own place in the world: an iso pixel maps linearly to world (u, v) inside its cell, so neighbouring cells join with
   no seam and nothing repeats.
   - grass: broad lighter and darker patches, yellower and bluer greens, clumps, blades, clover, dry patches and flowers
     in drifts of one colour; darker under and beside trees, worn near paths and roads;
   - dirt and sand: packed, scuffed, with pebbles; a road has two wheel ruts, a crown that grass creeps onto, and soft
     edges where the verge grows in;
   - stone (the dungeons' cobbles, the hall's flags, the courtyard's cobbles) keeps the tiles' own patterns and palettes
     (tools/art/iso_sprites.py, hallart.py) but every stone has its own tone, and the floor varies across the room:
     wear in the open, damp and grime along the walls, moss in the joints of corners, stains and the odd crack. Each
     stone is lit on its upper left and shaded on its lower right (look C's bevel, per stone instead of per cell);
   - planks: boards of their own lengths and tones, with grain;
   - water: depth, ripples and glints; a ford is shallow water over stepping stones.
   Where soft ground meets soft ground (grass, sand, cobbles, water) the border is taken from a blend of the four
   nearest cells at a slightly warped point, so a path or a pond has a natural, irregular edge rather than a staircase.
   In the Guild Quarter (sim/hallgrid.js) the old flags meet the grass the same way (the polish sweep, 30 Oct): each
   flag is kept or gone by how much of the floor round it is still paved, so the edge runs slab by slab, never along the
   cells; grass grows in the joints near it, a slab here and there lifted to bare earth or sunk a shade darker.
   A scene's road (sim/scene.js d.line) is drawn from its smooth centreline, at any angle; the grid cells the sim walks
   on are unchanged.

   Pixel art: every colour comes from the tiles' palettes (or a few shades next to them), steps are dithered with a 4x4
   ordered pattern, never blended. Painted once per chunk of cells into a pixel buffer (cached, least recently used
   first out), never per frame. Cosmetic only: reads the map, never changes it. */
import { T as TILE } from '../sim/dungeon.js';
import { isTree, isBush } from '../world/catalogue.js';
import { flatK } from '../world/streams.js';
import { LRU_CLOCK, lruFresh } from '../gfx/lru.js';
import { snowLay } from './snowlie.js';

/* on: painted ground (off: the old tiles); budget: milliseconds a frame for painting ground, first: the first frame a
   place is seen; bufPx, cvPx: the pixels kept painted (ground) and stamped (world.js chunks) before the oldest go;
   ride: a little more kept painted, only while another guild's hall is held ready for a raid (view/ridepaint.js) */
export const GROUND = {on: true, budget: 7, first: 140, bufPx: 6e6, cvPx: 10e6, ride: 0};
const STATS = globalThis.__IQ_GROUND = {bakes: 0, ms: 0, px: 0, maxMs: 0, bufPx: 0, cvPx: 0};

/* ------------------------------------------------------------------ the iso tile's pixels */
/* a 32x16 diamond with its top vertex at (16, 0): which pixels are in it, and where each sits in its cell (u along +c,
   v along +r); the same test as the tiles' (tools/art/hallart.py tile_from), so cells tile the screen exactly */
const TIN = [], TU = new Float32Array(512), TV = new Float32Array(512);
for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++){ if (Math.abs(x + .5 - 16)/16 + Math.abs(y + .5 - 8)/8 > 1) continue;
  const a = (x + .5 - 16)/16, b = (y + .5)/8, k = y*32 + x; TU[k] = (a + b)/2; TV[k] = (b - a)/2; TIN.push(k); }
const TINA = Int16Array.from(TIN);
/* each pixel's weights for blending what is worked out at the cell's corners (c, r) (c+1, r) (c, r+1) (c+1, r+1) */
const QA = new Float32Array(512), QB = new Float32Array(512), QC = new Float32Array(512), QD = new Float32Array(512);
for (const k of TIN){ const u = TU[k], v = TV[k]; QA[k] = (1 - u)*(1 - v); QB[k] = u*(1 - v); QC[k] = (1 - u)*v; QD[k] = u*v; }

/* ------------------------------------------------------------------ noise */
export function h2(x, y, s){ let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0)/4294967296; }
/* value noise on a 256-periodic lattice of random values (a table, not a hash: it is the inner loop), each seed s
   reading its own far-off part of the lattice */
const PERM = new Uint8Array(512), RV = new Float32Array(256);
{ let z = 0x2545f491; const nx = () => { z ^= z << 13; z ^= z >>> 17; z ^= z << 5; return (z >>> 0)/4294967296; };
  const p = Array.from({length: 256}, (_, i) => i); for (let i = 255; i > 0; i--){ const j = Math.floor(nx()*(i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; for (let i = 0; i < 256; i++) RV[i] = nx(); }
export function vn(x, y, s){ const o = Math.imul(s | 0, 0x9e3779b1) >>> 22; x += o*.7316; y += o*.5171;
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx*fx*(3 - 2*fx); fy = fy*fy*(3 - 2*fy);
  const X0 = xi & 255, X1 = (xi + 1) & 255, Y0 = yi & 255, Y1 = (yi + 1) & 255, pa = PERM[X0], pb = PERM[X1];
  const a = RV[PERM[pa + Y0]], b = RV[PERM[pb + Y0]], c = RV[PERM[pa + Y1]], e = RV[PERM[pb + Y1]];
  return a + (b - a)*fx + (c - a)*fy + (a - b - c + e)*fx*fy; }
export const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5)/16 - .5);       // ordered dither, -.5..+.5
/* Voronoi in a grid of one jittered point per unit: the nearest and second nearest, the nearest's cell and offset */
export let V1 = 0, V2 = 0, VX = 0, VY = 0, VOX = 0, VOY = 0;
export function vor(gx, gy, s){ const ix = Math.floor(gx), iy = Math.floor(gy); let d1 = 9, d2 = 9;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const cx = ix + dx, cy = iy + dy, px = cx + .15 + h2(cx, cy, s)*.7, py = cy + .15 + h2(cx, cy, s + 1)*.7, ox = gx - px, oy = gy - py, dd = Math.sqrt(ox*ox + oy*oy);
    if (dd < d1){ d2 = d1; d1 = dd; VX = cx; VY = cy; VOX = ox; VOY = oy; } else if (dd < d2) d2 = dd; }
  V1 = d1; V2 = d2; }

/* ------------------------------------------------------------------ colours */
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const pack = (r, g, b) => (0xff000000 | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
export const P = s => { const [r, g, b] = hex(s); return pack(r, g, b); };
export const ramp = a => a.map(P);
/* a colour scaled by f (stone tones), rounded to steps so a stone stays one flat tone */
/* the north's ground (M6.7, iq-m5-352, the coordinator: the northern towns "look southern"): the same earth and grass
   recoloured by their country, keeping each pixel's light: dark peaty earth and short olive grass on the Fells, grey
   shingle-earth and salt-burnt grass on the Skerry Coast, black loam and deep green under the Weald, red grit on the
   Shatter, frost-grey earth and tawny tundra grass on the ice (d.north from view/citymap.js) */
const NEARTH = {fells: [104, 92, 76], skerry: [118, 112, 104], weald: [92, 74, 58], shatter: [176, 98, 72], frost: [126, 124, 128]};
const NGRASS = {fells: [118, 128, 76], skerry: [124, 132, 92], weald: [72, 112, 58], shatter: [150, 120, 78], frost: [150, 140, 104]};
function northTone(c, t, k){ if (!t) return c; const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255, L = (r*.3 + g*.55 + b*.15)/150;
  return pack(r*(1 - k) + t[0]*L*k, g*(1 - k) + t[1]*L*k, b*(1 - k) + t[2]*L*k); }
/* the north's earth worn and stony, never flat paint (the coordinator's third pass): broad darker damp hollows, tufts
   of the country's grass where few feet go (sea grass on the coast, heath in the fells, moss in the weald, frost-burnt
   tussock on the tundra, none on the red grit), stones and gravel lying about, each lit on its upper left */
const NTUFT = {fells: [96, 112, 58], skerry: [128, 138, 88], weald: [64, 98, 48], frost: [136, 128, 96]};
function northWear(I, c, wc, wr, X, Y){ const s = I.seed, damp = vn(wc*.35, wr*.35, s + 61), tuft = vn(wc*.8, wr*.8, s + 63), h = h2(X, Y, s + 65), T = NTUFT[I.north];
  if (damp < .3) c = scale(c, .86 + damp*.4);
  if (T && tuft > .5){ const k = Math.min(1, (tuft - .5)*3), blade = h2(X, Y >> 1, s + 68);      // tussocks: blades two pixels tall, lit tips and dark roots
    if (blade < .22 + k*.5){ const top = (Y & 1) === 0, g = top ? 1.25 : .72; return pack(T[0]*g, T[1]*g, T[2]*g); } }
  { const sx = X >> 2, sy = Y >> 2, st = h2(sx, sy, s + 67); if (st < .06){ const ox = X & 3, oy = Y & 3, r = st < .02 ? 2 : 1;      // stones lying in the earth, two to four pixels, lit on their upper left
    if (ox < r + 1 && oy < r){ const lit = ox + oy < r; return lit ? pack(196, 190, 178) : pack(132, 126, 118); } if (ox < r + 1 && oy === r) return scale(c, .62); } }
  if (h > .965) return scale(c, h > .985 ? 1.18 : .8);      // gravel
  return c; }
/* the Skerry Coast's shore (the coordinator, 29 Nov: "a shingle and wet-sand strip with sea-wrack along its shore"):
   by the soft bank's distance from the water: dark wet sand at the edge with a sheen, a wavy line of the tide's wrack
   (olive and brown weed, a bleached shell or bit of driftwood), then the shingle bank of rounded grey and buff stones,
   each lit on its upper left, thinning into the worn earth */
function northShore(I, c, wc, wr, X, Y){ const e = field(I, I.wdist, wc, wr) + (vn(wc*1.4, wr*1.4, I.seed + 171) - .5)*.5, s = I.seed;
  if (e > 2.6) return northWear(I, c, wc, wr, X, Y);
  if (e < .75){ const k = .62 + vn(wc*2, wr*2, s + 173)*.12; let r = 112*k, g = 104*k, b = 92*k; if (h2(X, Y >> 1, s + 175) < .05){ r += 40; g += 42; b += 44; } return pack(r, g, b); }      // wet sand, a glint of the sheen
  if (e < 1.2){ const h = h2(X, Y, s + 177); if (h < .7) return h < .2 ? pack(84, 92, 46) : h < .4 ? pack(104, 84, 50) : pack(62, 70, 38); if (h > .985) return pack(226, 220, 206); }      // the wrack line: weed, a shell
  const px = X >> 1, py = Y >> 1, st = h2(px, py, s + 179), dense = Math.max(0, Math.min(1, (2.6 - e)/1.4));
  if (st < .55*dense){ const tone = h2(px, py, s + 181), base = tone < .4 ? [150, 146, 140] : tone < .7 ? [172, 160, 136] : [118, 116, 114], lit = (X & 1) === 0 && (Y & 1) === 0, low = (X & 1) && (Y & 1);
    const f = lit ? 1.22 : low ? .72 : 1; return pack(base[0]*f, base[1]*f, base[2]*f); }      // a rounded stone of the shingle
  return scale(c, .9); }
export const scale = (c, f) => pack((c & 255)*f, ((c >>> 8) & 255)*f, ((c >>> 16) & 255)*f);
export const mix = (c, d, k) => pack((c & 255)*(1 - k) + (d & 255)*k, ((c >>> 8) & 255)*(1 - k) + ((d >>> 8) & 255)*k, ((c >>> 16) & 255)*(1 - k) + ((d >>> 16) & 255)*k);

// grass: the tiles' greens (#3c652c #4a7a36 #5a9040 #6fa64a) with a shade either side, a yellower and a bluer run, and dry grass
const GRASS = [ramp(['#33572a', '#3c652c', '#4a7a36', '#5a9040', '#6fa64a', '#80b456']),        // the tiles' own
  ramp(['#3c5626', '#4a662c', '#5b7a34', '#6e8e3c', '#84a246', '#98b252']),                      // yellower (sun, meadow)
  ramp(['#2c5030', '#355e36', '#427242', '#4f854e', '#62995a', '#76aa68']),                      // bluer (shade, damp)
  ramp(['#4e5a30', '#5e6a36', '#727c40', '#87904a', '#9ca456', '#b0b462'])];                     // dry
const FLOWER = ramp(['#f2e6a0', '#e8a0b8', '#f0eee4', '#a8bce8', '#e07a5a', '#d8c8f0']);
const SOIL = ramp(['#3a2e22', '#4e3e2c']);
// dirt and sand: the tiles' sand (#c8ae7e #d4bc8c #e6d2a4, specks #9a8460) and the packed earth of a road below it
const DIRT = ramp(['#5e4c36', '#74604a', '#8a7456', '#9a8460', '#b09670', '#c8ae7e', '#d4bc8c', '#e6d2a4']);
const PEB = ramp(['#6a5e4c', '#b4ac9c', '#d8d0c0']);
// dungeon cobbles (iso_sprites.py COB, light/mid/dark per tone) and grout
const COB = [['#8a8790', '#6f6c75', '#55525b'], ['#85827f', '#6b6865', '#524f4d'], ['#7f8590', '#666b76', '#4d525c'], ['#8e8a86', '#74706b', '#5a5652']].map(ramp);
const GROUT = P('#2a282d'), MOSS = ramp(['#2e3e24', '#3c5228', '#4f6a34', '#5e7a3c']);
// the hall's flags (hallart.py FLAG) and mortar
const FLAG = [['#c9b48e', '#b49e78', '#9a8462'], ['#c3ad8a', '#ad9774', '#937d5d'], ['#cdb996', '#b8a27e', '#9d8766'], ['#bfa985', '#a8926f', '#8e7858']].map(ramp);
const MORTAR = P('#6e5e48'), MORTAR_D = P('#5a4c3a');
// planks (hallart.py PLANK)
const PLANK = [['#b07a4a', '#966236', '#7a4c28'], ['#a87244', '#8e5a32', '#724424'], ['#b88252', '#9c683c', '#80502c']].map(ramp);
const GAP = P('#4e3018'), JOINT = P('#5e3a1e');
// courtyard cobbles (hallart.py CC) and their joints
const CC = [['#a39a8c', '#8a8174', '#6e665b'], ['#9c958c', '#837c73', '#686259'], ['#a89e8e', '#8e8476', '#72695d'], ['#958f86', '#7c766e', '#625d56']].map(ramp);
const CJ = ramp(['#4f6a34', '#3c5228', '#5a5246', '#4a443a']);
// water (the iwater tile: #1c4060 #24506f #2e5f86) and the shallows
const WATER = ramp(['#183856', '#1c4060', '#24506f', '#2e5f86', '#3a6e94', '#5a8cb4', '#a8d0ec']);
const SHALLOW = ramp(['#2e5a72', '#3a6c80', '#4a7e8e', '#6a9aa0', '#8eb4b0']);

/* the Cinder Reach's ground (iq-m5-085, Cinderhold: "cinder paths, cobbles worn by carts, ash drifts"): basalt setts
   with black grit in their joints, sooted flags in its squares, cinder and clinker underfoot between, pale ash drifted
   against the walls and in the corners */
const CCI = [['#7a7680', '#605c66', '#48454e'], ['#7c7470', '#625a56', '#4a4440'], ['#6c727c', '#545a64', '#3e434c'], ['#827a70', '#686058', '#4e4842']].map(ramp);
const CJI = ramp(['#262224', '#302a2a', '#3c3634', '#4a4440']);
const FLC = [['#9a9284', '#827a6e', '#686256'], ['#948e86', '#7c766e', '#625e58'], ['#a0968a', '#867e72', '#6c645a'], ['#8e8880', '#76706a', '#5c5852']].map(ramp);
const MORC = P('#3a3532'), MORC_D = P('#2c2826');
const DIRTC = ramp(['#2a2626', '#353030', '#403a38', '#4c4542', '#58504a', '#645a52', '#70665c', '#7c7266']), CLINK = ramp(['#7a4c34', '#5e6270', '#8a8c96', '#1c1818']);
const CHALK = P('#e6e2d2'), TAR = P('#3a3634'), ASH = ramp(['#6a6662', '#76726e', '#84807a', '#928e88']);
/* snow lying in the Frostspine's towns (iq-m5-086, Hrimgard: never white tiles stamped over the ground): white in its
   lights, cooling to blue in its hollows and against the walls, trodden to grey-brown slush down the streets */
const SNOW = ramp(['#fbfdff', '#eef3fa', '#dfe7f2', '#cbd6e8', '#b2c0d8']), SLUSH = ramp(['#c2c0bc', '#a6a29c', '#8a847c', '#6e665e']);
/* materials: the floor kinds (sim/scene.js SFK, sim/hallgrid.js FK) and water, a ford and a road */
const M_STONE = 0, M_FLAG = 1, M_PLANK = 2, M_COBBLE = 3, M_GRASS = 4, M_SAND = 5, M_WATER = 6, M_FORD = 7, M_ROAD = 8, M_RING = 9;
const SOFT = [false, false, false, true, true, true, true, true, true, false];
const TREE = {test: isTree}, BUSH = {test: isBush};          // from the World Builder engine's catalogue

/* ------------------------------------------------------------------ what a map gives the painter */
const INFO = new WeakMap();
/* the ground past a map's edge (423's photos, the user: "there should never be any environmental asset that is straight
   cut"): a hunt, a camp, a road scene and a guild's grounds are pieces of country cut out to be played on. What lay past
   the cut was painted by another, coarser brush (view/margin.js), so the cut showed as a dead straight line. Now the same
   painter paints on: the map is read with PAD cells more about it (V below), each of them what lies as far inside the
   edge (so a pond, a patch of earth or a paved yard closes in a shape of its own), giving way at a ragged 1 to 6 cells to
   the country's own ground, which runs on for ever; a road and a river run on by their own middle lines (outTile) */
const PAD = 14, PADT = 24, DEEPI = new WeakMap(), OUTI = new WeakMap();
const padOf = d => d && d.fk && (d.kind === 'scene' && !d.wear || d.estate && d.raid) ? PAD : d && d.outland ? PADT : 0;      // (a town's outland: view/citymap.js; the war's field has its own far country, view/warview.js)
/* the cells of map d that are open country's (a guild's grounds: not the vault level laid beside them) */
const landW = d => d.estate && d.raid && d.raid.zoneX != null ? Math.min(d.W, d.raid.zoneX) : d.W;
/* the first column past a guild's own grounds: the bare rock from there to the vault level is country above, never a wall */
const ENDS = new WeakMap();
export function landEnd(d){ let e = ENDS.get(d); if (e === undefined){ e = landW(d); if (d.estate && e < d.W) while (e > 0 && !Array.from({length: d.H}, (_, r) => d.tiles[r*d.W + e - 1]).some(t => t !== TILE.WALL && t !== TILE.VOID)) e--; ENDS.set(d, e); } return e; }
/* past the edge of a road scene by the sea: what the nearest cell of the edge is, its line in and out, so the shore runs on
   and the sea lies only on its own side (-1: the country's own ground) */
export function shoreOut(d, c, r){ if (!(d.coast && d.kind === 'scene')) return -1; const w = k => Math.round((vn(c*.33, r*.33, k) - .5)*5), x = Math.max(0, Math.min(d.W - 1, c + (r >= 0 && r < d.H ? 0 : w(431)))), y = Math.max(0, Math.min(d.H - 1, r + (c >= 0 && c < d.W ? 0 : w(433)))), i = y*d.W + x;
  return d.tiles[i] === TILE.WATER ? M_WATER : d.tiles[i] === TILE.FLOOR && d.fk[i] === M_SAND && !d.snow && !d.ash && d.rock !== 'ash' && !(d.road && d.road[i]) ? M_SAND : -1; }
function padded(d, seed){ const P = padOf(d), O = d.outland ? townOut(d, seed, P) : null, W0 = landW(d), H0 = d.H, W = W0 + 2*P, H = H0 + 2*P, N = W*H, src = new Int32Array(N).fill(-1), T0 = d.tiles, K0 = d.fk;
  const fordS = d.ford ? new Set(d.ford) : null, LnR = d.line || (d.estate ? wayOut(d) : null);
  const soft = i => T0[i] === TILE.WATER ? M_WATER : T0[i] === TILE.FLOOR && SOFT[K0[i]] && !(d.sky && !d.sky[i]) ? K0[i] : -1, plain = i => { const m = soft(i); return m >= 0 && !(m === M_WATER && d.stream) && !(d.road && d.road[i]) && !(fordS && fordS.has(i)) && !(O && (d.outland.street[i] || m === M_WATER && !O.fen)) ? m : -1; };      // (a town's streets and rivers are carried on by townOut, never turned back on themselves)
  // the country's own ground: what the map's edge is mostly made of (the open sea round a ship, a road scene's verge)
  const cnt = [0, 0, 0, 0, 0, 0, 0]; if (!d.estate) for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++){ const m = plain(y*d.W + x); if (m >= 0) cnt[m] += x && y && x < W0 - 1 && y < H0 - 1 ? .02 : 1; }
  let base = d.sea ? M_WATER : d.base || M_GRASS; if (!d.sea && !d.base) for (let m = 3; m < 6; m++) if (cnt[m] > cnt[base] && !(d.coast && m === M_SAND)) base = m;
  const tiles = new T0.constructor(N).fill(d.under ? TILE.VOID : base === M_WATER ? TILE.WATER : TILE.FLOOR), fk = new Uint8Array(N).fill(base === M_WATER ? M_GRASS : base), snow = new Uint8Array(N).fill(1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const c = x - P, r = y - P, i = y*W + x;
    if (c >= 0 && r >= 0 && c < W0 && r < H0){ src[i] = r*d.W + c; tiles[i] = T0[src[i]]; fk[i] = K0[src[i]]; continue; }
    if (d.marginLand && d.marginLand.some(([c0, r0, c1, r1]) => c >= c0 && c < c1 && r >= r0 && r < r1)){ tiles[i] = TILE.FLOOR; fk[i] = M_COBBLE; continue; }      // (a town's paving past a quay)
    const away = Math.max(-c, -r, c - W0 + 1, r - H0 + 1), on = O ? O.at(c, r, away) : shoreOut(d, c, r);
    if (on >= 0){ if (on === M_WATER){ tiles[i] = TILE.WATER; fk[i] = M_GRASS; } else { tiles[i] = TILE.FLOOR; fk[i] = on; snow[i] = on === M_SAND ? 2 : 3; } continue; }
    if (base !== M_WATER && away < P - 3 && away <= 1 + vn(c*.31, r*.31, seed + 401)*5.5){ const mc = c < 0 ? -c - 1 : c >= W0 ? 2*W0 - 1 - c : c, mr = r < 0 ? -r - 1 : r >= H0 ? 2*H0 - 1 - r : r, j = mr*d.W + mc, m = mc >= 0 && mr >= 0 && mc < W0 && mr < H0 ? (d.under ? T0[j] === TILE.FLOOR ? K0[j] : -1 : plain(j)) : -1;
      if (m >= 0){ src[i] = j; tiles[i] = m === M_WATER ? TILE.WATER : TILE.FLOOR; fk[i] = m === M_WATER ? M_GRASS : m; } }
    if (O && src[i] < 0 && O.pool(c, r, away)){ tiles[i] = TILE.WATER; fk[i] = M_GRASS; }
    if (LnR){ roadAt(LnR, c + .5, r + .5, seed); if (Math.abs(ROADS) < ROADHW) snow[i] = 2; } }
  // underground, only floor joined to the map's own runs on past it: a room near the edge left squares of floor alone in the rock (452)
  if (d.under){ const on = new Uint8Array(N), q = []; for (let r = 0; r < H0; r++) for (let c = 0; c < W0; c++) if (T0[r*d.W + c] === TILE.FLOOR) q.push((r + P)*W + c + P);
    while (q.length){ const i = q.pop(); if (on[i]) continue; on[i] = 1; const x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !on[j] && tiles[j] === TILE.FLOOR) q.push(j); }
    for (let i = 0; i < N; i++) if (tiles[i] === TILE.FLOOR && !on[i]){ tiles[i] = TILE.VOID; fk[i] = base; src[i] = -1; } }
  const pad = (A, fill) => { if (!A) return null; const B = new A.constructor(N).fill(fill); for (let i = 0; i < N; i++) if (src[i] >= 0) B[i] = A[src[i]]; return B; };
  // the trees that shade the ground, and their fellows across the edge as far as the ground is the map's own: the woods' shade gives way as raggedly
  const near = A => { const L = []; for (const o of A || []){ if (!(TREE.test(o.type) || BUSH.test(o.type) || o.type === 'ashvent') || o.x >= W0) continue; const {type, x, y, w, h} = o; L.push({type, x: x + P, y: y + P, w, h});
      for (const [x1, y1] of [[-x - 1, y], [2*W0 - 1 - x, y], [x, -y - 1], [x, 2*H0 - 1 - y]]){ const c = Math.floor(x1) + P, r = Math.floor(y1) + P; if ((x1 < 0 || x1 >= W0 || y1 < 0 || y1 >= H0) && c >= 0 && r >= 0 && c < W && r < H && src[r*W + c] >= 0) L.push({type, x: c, y: r, w: 1, h: 1}); } }
    return L; };
  return {W, H, tiles, fk, base, line: LnR, out: snow, pad, kind: d.kind, stream: d.stream, cinder: d.cinder, chalk: d.chalk, ash: pad(d.ash, 0), props: near(d.props), objs: near(d.objs), sky: pad(d.sky, 1), road: d.road ? inside(pad(d.road, 0)) : null,
    ford: d.ford ? d.ford.map(i => (Math.floor(i/d.W) + P)*W + i % d.W + P) : null, walks: d.walks, P, north: d.north, hole: O && O.hole, waterside: d.waterside && {...d.waterside, span: pad(d.waterside.span, 0)}};
  function inside(A){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < P || y < P || x >= P + W0 || y >= P + H0) A[y*W + x] = 0; return A; } }
/* what a town's streets, rivers and shore do past the edge of its map (427, the user: "town edges"; the land stopped at a
   straight black cut): a street narrows to a lane that wanders on, its setts giving way to earth, a boardwalk runs on
   whole, a river keeps its breadth and winds, the sea lies open with the shore wandering; a fen breaks up into pools.
   at(c, r, away): what lies there (-1: open country); pool: a fen's; hole: the cells of the map itself with nothing in
   them that are open to its edge (the hill behind Cinderhold's cliff), painted as country too */
function townOut(d, seed, P){ const W = d.W, H = d.H, T = d.tiles, K = d.fk, ST = d.outland.street, fen = !!(d.waterside && d.waterside.stilt), SIDES = [];
  for (let q = 0; q < 4; q++){ const n = q < 2 ? W : H, cell = k => q === 0 ? k : q === 1 ? (H - 1)*W + k : q === 2 ? k*W : k*W + W - 1, kind = k => { const i = cell(k); return T[i] === TILE.WATER ? 2 : T[i] === TILE.FLOOR && ST[i] ? 1 : 0; }, runs = [];
    for (let k = 0; k < n;){ const v = kind(k); let e = k; while (e < n && kind(e) === v) e++;
      if (v === 1 && e - k > 2) runs.push({way: K[cell((k + e) >> 1)], a: k, b: e, m: (k + e)/2, hw: (e - k)/2, s: seed + q*37 + k}); else if (v === 2 && !fen && e - k > 3) runs.push({a: k ? k : -1e6, b: e < n ? e : 1e6, sea: !k || e === n, s: seed + q*37 + k}); k = e; }
    SIDES.push(runs); }
  const corner = (c, r) => (c < 0 || c >= W) && (r < 0 || r >= H) && !fen && T[(r < 0 ? 0 : H - 1)*W + (c < 0 ? 0 : W - 1)] === TILE.WATER;
  let hole = null; { const q = []; for (let x = 0; x < W; x++) q.push(x, (H - 1)*W + x); for (let y = 0; y < H; y++) q.push(y*W, y*W + W - 1);
    while (q.length){ const i = q.pop(); if (T[i] !== TILE.VOID || hole && hole[i]) continue; (hole || (hole = new Uint8Array(W*H)))[i] = 1; const x = i % W; if (x) q.push(i - 1); if (x < W - 1) q.push(i + 1); if (i >= W) q.push(i - W); if (i < W*(H - 1)) q.push(i + W); } }
  return {fen, hole,
    at(c, r, away){ if (corner(c, r)) return M_WATER; const q = away === -r ? 0 : away === r - H + 1 ? 1 : away === -c ? 2 : 3, k = q < 2 ? c : r, n = q < 2 ? W : H; let way = -1;
      for (const R of SIDES[q]){ const t = away, go = (vn(t*.1, R.s*.13, seed + 421) - .5)*Math.min(9, t*.7);
        if (R.way == null){ const g = R.sea ? go : go*.7; if (k >= R.a + g && k < R.b + g) return M_WATER; continue; }
        if (R.way === M_PLANK){ if (k >= R.a && k < R.b) way = M_PLANK; continue; }
        const hw = R.hw + (1.9 - R.hw)*Math.min(1, t/7); if (Math.abs(k + .5 - R.m - go) < hw) way = R.way === M_SAND || !d.cinder && t > 2 + vn(k*.4, t*.4, seed + 422)*5 ? M_SAND : M_COBBLE; }
      return k < 0 || k >= n ? -1 : way; },
    pool: (c, r, away) => fen && vn(c*.15, r*.15, seed + 423)*.7 + vn(c*.4, r*.4, seed + 424)*.3 > .4 + Math.max(0, away - 9)*.05}; }
/* the lane out of a guild's gate, running on into the country: a road by its
   middle line like a scene's, from a few cells inside the grounds' edge */
function wayOut(d){ const E = d.raid && d.raid.entry; return E ? {lane: true, x: E[0] + .5, y: E[1] - 1, H: d.H, hw: 1.45, ground: M_GRASS} : null; }
const wayX = (L, wr) => L.x + Math.sin(Math.max(0, wr - L.H)*.09)*Math.min(1.6, Math.max(0, wr - L.H)*.12);
/* the middle of that lane at the row y: the gate's own middle inside the grounds, the painted lane's past their foot (who walks it: view/raidroad.js, view/hallmap.js) */
export function laneMid(d, y){ const L = wayOut(d); if (!L) return null; const G = d.raid.gate, m = G ? G.x + G.w/2 : L.x, k = Math.max(0, Math.min(1, (y - d.H + 8)/8)); return m + (wayX(L, y) - m)*k; }
/* the cell (c, r)'s place in the painter's arrays: past the padded country's rim, the rim's (the same ground runs on);
   with no pad, -1 */
const at = (I, c, r) => { c += I.P; r += I.P; if (c < 0 || r < 0 || c >= I.W || r >= I.H){ if (!I.P) return -1; c = c < 0 ? 0 : c >= I.W ? I.W - 1 : c; r = r < 0 ? 0 : r >= I.H ? I.H - 1 : r; } return r*I.W + c; };
/* a dungeon's setting's own ground (iq-m5-067, sim/settings.js): set by view/world.js before the first chunk is painted,
   never on the map itself (the sim's own): fk, the floor kinds under the open sky (paving in the rooms, turf or sand
   between); tint, [r, g, b, share], the tone of the setting's stone laid over it (slimed brick, ember-scorched, rimed) */
const LOOKS = new WeakMap();
/* open country's own ground (view/openland.js, which hands itself in here as it loads: it paints with this file's brushes) */
let LAND = null; export const setOpenLand = api => { LAND = api; };
export function setGroundLook(d, look){ if (!d || LOOKS.has(d)) return; LOOKS.set(d, look || null); INFO.delete(d); DEEPI.delete(d); OUTI.delete(d); }
export const paveOf = d => (LOOKS.get(d) || {}).pave || null;      // (a built dungeon's laid floor, view/paving.js)
/* deep: a guild's vault level, laid beside its grounds, read as it is */
function info(d0, deep){
  const store = deep ? DEEPI : INFO; let I = store.get(d0); if (I) return I;
  const LK = LOOKS.get(d0) || null;
  const key = d0; if (d0.over) d0 = Object.assign(Object.create(d0), {tiles: d0.over.tiles});      /* (a boardwalk or a causeway standing in water: the water runs on under it, view/overwater.js) */
  let seed = 7; { const N0 = d0.W*d0.H; for (let i = 0; i < N0; i += 7) seed = (Math.imul(seed, 31) + d0.tiles[i] + (d0.fk ? d0.fk[i] : 0)) | 0; } seed = (seed ^ Math.imul(d0.W, 977) ^ Math.imul(d0.H, 1013)) | 0;
  const d = !deep && padOf(d0) ? padded(d0, seed) : d0, P = d.P || 0;
  const W = d.W, H = d.H, N = W*H, tiles = d.tiles;
  const flo = i => { const t = tiles[i]; return t === TILE.FLOOR || t === TILE.STAIRS || t === TILE.GATE || t === TILE.SEAL; };      // (a puzzle's barrier stands on floor, iq-m5-057)
  // how far each cell is from a wall (8-way, in cells, up to 4) and how many of its 8 neighbours are wall: damp, grime, moss
  const wd = new Float32Array(N), wn = new Uint8Array(N);
  for (let i = 0; i < N; i++) wd[i] = flo(i) || tiles[i] === TILE.WATER || P && !d0.outland && tiles[i] === TILE.VOID ? 4 : 0;      // (the empty rim of a map with country round it is no wall)
  for (let pass = 0; pass < 2; pass++){
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; let v = wd[i]; if (!v) continue;
      if (x > 0) v = Math.min(v, wd[i - 1] + 1); if (y > 0) v = Math.min(v, wd[i - W] + 1); if (x > 0 && y > 0) v = Math.min(v, wd[i - W - 1] + 1.41); if (x < W - 1 && y > 0) v = Math.min(v, wd[i - W + 1] + 1.41); wd[i] = v; }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--){ const i = y*W + x; let v = wd[i]; if (!v) continue;
      if (x < W - 1) v = Math.min(v, wd[i + 1] + 1); if (y < H - 1) v = Math.min(v, wd[i + W] + 1); if (x < W - 1 && y < H - 1) v = Math.min(v, wd[i + W + 1] + 1.41); if (x > 0 && y < H - 1) v = Math.min(v, wd[i + W - 1] + 1.41); wd[i] = v; } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ if (!dx && !dy) continue; const xx = x + dx, yy = y + dy;
    if (xx < 0 || yy < 0 || xx >= W || yy >= H || tiles[yy*W + xx] === TILE.VOID) n++; } wn[y*W + x] = n; }
  // the shade of trees (and a little of bushes), cast a touch to the lower right like their shadows
  const sh = new Float32Array(N), add = (tx, ty, R, k) => { for (let y = Math.max(0, Math.floor(ty - R - 1)); y <= Math.min(H - 1, ty + R + 1); y++) for (let x = Math.max(0, Math.floor(tx - R - 1)); x <= Math.min(W - 1, tx + R + 1); x++){
    const dd = Math.hypot(x + .5 - tx, y + .5 - ty); if (dd < R) sh[y*W + x] = Math.min(1, sh[y*W + x] + k*Math.pow(1 - dd/R, 1.3)); } };
  for (const p of d.props || []) if (TREE.test(p.type)) add(p.x + .35, p.y + .1, 2.1, .85); else if (BUSH.test(p.type)) add(p.x + .2, p.y, 1.1, .35);
  for (const o of d.objs || []) if (TREE.test(o.type)){ const w = o.w || 1, h = o.h || 1; add(o.x + w/2 + .35, o.y + h/2 + .1, 1.6 + w*.6, .85); }
  const ford = d.ford ? new Uint8Array(N) : null; if (ford) for (const i of d.ford) ford[i] = 1;
  // the Cinder Reach's ash (view/citymap.js d.ash: where the layout scattered ash and dirt): spread soft over its
  // neighbours, and each street's way and middle (the carts wear two tracks along it)
  let ashF = null, axis = null, mid = null, half = null;
  if (d.cinder){ ashF = new Float32Array(N); if (d.ash) for (let i = 0; i < N; i++) ashF[i] = d.ash[i] === 2 ? 1 : d.ash[i] ? .45 : 0;
    const tmp = new Float32Array(N); for (let pass = 0; pass < 2; pass++){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ let a = 0, n = 0; for (let dx = -2; dx <= 2; dx++){ const xx = x + dx; if (xx < 0 || xx >= W) continue; a += ashF[y*W + xx]; n++; } tmp[y*W + x] = a/n; }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ let a = 0, n = 0; for (let dy = -2; dy <= 2; dy++){ const yy = y + dy; if (yy < 0 || yy >= H) continue; a += tmp[yy*W + x]; n++; } ashF[y*W + x] = Math.min(1, a/n*2.2); } }
    const fkd = d.fk, cob = i => fkd && fkd[i] === M_COBBLE && flo(i); axis = new Uint8Array(N); mid = new Float32Array(N); half = new Float32Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; if (!cob(i)) continue;
      let l = 0, r = 0, u = 0, dn = 0; while (l < 9 && x - l - 1 >= 0 && cob(i - l - 1)) l++; while (r < 9 && x + r + 1 < W && cob(i + r + 1)) r++; while (u < 9 && y - u - 1 >= 0 && cob(i - (u + 1)*W)) u++; while (dn < 9 && y + dn + 1 < H && cob(i + (dn + 1)*W)) dn++;
      const wx = l + r + 1, wy = u + dn + 1; if (wx >= 14 && wy >= 3 && wy <= 12){ axis[i] = 1; mid[i] = y + .5 + (dn - u)/2; half[i] = wy/2; } else if (wy >= 14 && wx >= 3 && wx <= 12){ axis[i] = 2; mid[i] = x + .5 + (r - l)/2; half[i] = wx/2; } } }
  // the snow (view/citymap.js d.snow, or a winter's lay, view/snowlie.js): its fields made when first painted (snowFields)
  // a road scene's pools and shores (a fen's pools, a camp's lake or sea; not a river, which has its own course): a signed
  // distance from the water's edge at each cell, so their banks get the same relief as a river's (iq-m5-146)
  let wdist = null;
  /* (and a dungeon's pools, the user, 11 Dec: "there should never be any environmental asset that is straight cut": a
     pool's edge drawn by the same field, never along its cells' sides; the ground it leaves is the stone round it, dryOf) */
  const dunPool = !d.kind && !!d.rooms && d.exit != null; let dryOf = null;
  if ((d.kind === 'scene' || dunPool) && !d.stream && !d.waterside){ let any = false; for (let i = 0; i < N; i++) if (tiles[i] === TILE.WATER){ any = true; break; }
    if (any){ const dl = new Float32Array(N), dw = new Float32Array(N); for (let i = 0; i < N; i++){ const w = tiles[i] === TILE.WATER; dl[i] = w ? 0 : 4; dw[i] = w ? 4 : 0; }
      for (const D of [dl, dw]) for (let pass = 0; pass < 2; pass++){
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; let v = D[i]; if (!v) continue; if (x > 0) v = Math.min(v, D[i - 1] + 1); if (y > 0) v = Math.min(v, D[i - W] + 1); if (x > 0 && y > 0) v = Math.min(v, D[i - W - 1] + 1.41); if (x < W - 1 && y > 0) v = Math.min(v, D[i - W + 1] + 1.41); D[i] = v; }
        for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--){ const i = y*W + x; let v = D[i]; if (!v) continue; if (x < W - 1) v = Math.min(v, D[i + 1] + 1); if (y < H - 1) v = Math.min(v, D[i + W] + 1); if (x < W - 1 && y < H - 1) v = Math.min(v, D[i + W + 1] + 1.41); if (x > 0 && y < H - 1) v = Math.min(v, D[i + W - 1] + 1.41); D[i] = v; } }
      wdist = new Float32Array(N); for (let i = 0; i < N; i++) wdist[i] = tiles[i] === TILE.WATER ? -(dw[i] - .5) : dl[i] - .5; { const A = wdist.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; if (Math.abs(A[i]) > 2) continue; let q = 0, k = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (x + u >= 0 && y + v >= 0 && x + u < W && y + v < H){ const w = (2 - Math.abs(u))*(2 - Math.abs(v)); q += A[i + v*W + u]*w; k += w; } wdist[i] = .5*A[i] + .5*q/k; } }      // (its corners rounded: a small pool laid on the cells showed as a square)
      if (dunPool){ dryOf = new Int8Array(N).fill(-1); const fk0 = d.fk || null;
        for (let i = 0; i < N; i++) if (tiles[i] === TILE.WATER) for (const j of [i - 1, i + 1, i - W, i + W]){ if (j < 0 || j >= N) continue; const t = tiles[j]; if (t === TILE.FLOOR || t === TILE.STAIRS || t === TILE.GATE){ dryOf[i] = fk0 ? fk0[j] : M_STONE; break; } } } } }
  // a town's waterside (iq-m5-195): its soft banks' distance field, from the soft ground (grass, earth) only, kept off what
  // is built (a quay, a deck, a wall, a bridge: those have their faces, townFace); softN, the earth a bank's lip is of
  const ws = WSIDE.on && d.waterside && d.fk ? d.waterside : null; let softN = null;
  if (ws && !wdist){ const fkk = d.fk, span = ws.span, wet = i => tiles[i] === TILE.WATER, soft = i => tiles[i] === TILE.FLOOR && (fkk[i] === M_GRASS || fkk[i] === M_SAND) && !(span && span[i]);
    const dl = new Float32Array(N), dw = new Float32Array(N); let any = false;
    for (let i = 0; i < N; i++){ const w = wet(i), sf = !w && soft(i); dl[i] = w ? 0 : sf ? 4 : 99; dw[i] = sf ? 0 : w ? 4 : 99; if (w) any = true; }
    if (any){ for (const D of [dl, dw]) for (let pass = 0; pass < 2; pass++){
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; let v = D[i]; if (!v || v >= 99) continue; if (x > 0) v = Math.min(v, D[i - 1] + 1); if (y > 0) v = Math.min(v, D[i - W] + 1); if (x > 0 && y > 0) v = Math.min(v, D[i - W - 1] + 1.41); if (x < W - 1 && y > 0) v = Math.min(v, D[i - W + 1] + 1.41); D[i] = v; }
        for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--){ const i = y*W + x; let v = D[i]; if (!v || v >= 99) continue; if (x < W - 1) v = Math.min(v, D[i + 1] + 1); if (y < H - 1) v = Math.min(v, D[i + W] + 1); if (x < W - 1 && y < H - 1) v = Math.min(v, D[i + W + 1] + 1.41); if (x > 0 && y < H - 1) v = Math.min(v, D[i + W - 1] + 1.41); D[i] = v; } }
      wdist = new Float32Array(N); softN = new Uint8Array(N);
      for (let i = 0; i < N; i++){ wdist[i] = wet(i) ? -(Math.min(4, dw[i]) - .5) : dl[i] < 99 && soft(i) ? Math.min(4, dl[i]) - .5 : 9;
        if (wet(i)){ const x = i % W, y = (i / W) | 0; for (let k = 0; k < 8 && !softN[i]; k++){ const xx = x + [-1, 1, 0, 0, -1, 1, -1, 1][k], yy = y + [0, 0, -1, 1, -1, -1, 1, 1][k]; if (xx >= 0 && yy >= 0 && xx < W && yy < H && soft(yy*W + xx)) softN[i] = fkk[yy*W + xx] + 1; } } } } }
  if (P && mid) for (let i = 0; i < N; i++) mid[i] -= P;
  const SO = d0.snow || (LK && LK.snow) || null;
  I = {pave: LK && LK.pave || null, land: LAND && d0.kind === 'scene' && !deep ? LAND.planLand(d0, d, isTree) : null, ws, softN, wdist, dryOf, d: d0, V: d, P, cut: P ? landW(d0) : 1e9, W, H, tiles, sky: d.sky || null, cobF: cobField(d, flo), fk: d.fk || (LK && LK.fk) || null, cinder: !!d.cinder, chalk: !!d.chalk, north: d.north || null, ashF, snowOwn: SO, axis, mid, half, tint: LK && LK.tint ? LK.tint[3] : 0, tintC: LK && LK.tint ? pack(LK.tint[0], LK.tint[1], LK.tint[2]) : 0, stream: d.stream || null, wd, wn, sh, ford, road: d.road || null, line: deep ? null : d.line || null, plaza: d0.plaza || null, ground: d.line ? d.line.ground : M_GRASS, seed, dungeon: !d0.fk, scene: d0.kind === 'scene', ragged: !!(d0.raid && d0.fk), walks: walksOf(d)};
  store.set(key, I); return I;
}
/* the material of cell i (-1: no floor) */
function matOf(I, i){ const t = I.tiles[i]; if (t === TILE.WATER) return M_WATER; if (t !== TILE.FLOOR && t !== TILE.STAIRS && t !== TILE.GATE && t !== TILE.SEAL) return -1;
  if (I.ford && I.ford[i]) return M_FORD; const m = I.fk ? I.fk[i] : M_STONE; return I.line && I.road && I.road[i] && m === M_SAND ? I.ground : m; }
/* a per-cell field at a world point, blended between cell centres */
export function field(I, F, x, y){ x += I.P - .5; y += I.P - .5; const W = I.W, H = I.H; let x0 = Math.floor(x), y0 = Math.floor(y); const fx = x - x0, fy = y - y0;
  const xa = Math.max(0, Math.min(W - 1, x0)), xb = Math.max(0, Math.min(W - 1, x0 + 1)), ya = Math.max(0, Math.min(H - 1, y0)), yb = Math.max(0, Math.min(H - 1, y0 + 1));
  return (F[ya*W + xa]*(1 - fx) + F[ya*W + xb]*fx)*(1 - fy) + (F[yb*W + xa]*(1 - fx) + F[yb*W + xb]*fx)*fy; }
const VOTE = new Float32Array(9);
/* how far dry ground's borders wander (cells) and how ragged a cobbled way's edge is, stone by stone */
export const WARP = {on: true, k: 1.5, stone: .5, drift: .42};
/* a cobbled way's edge (the hall photo: "the cobbled road ends in a sharp straight corner on the dirt"): how much of the
   ground about each cell is cobbled, spread over its neighbours (walls count as cobbled: a street runs up to them) */
function cobField(d, flo){ if (!d.fk || !WARP.on) return null; const W = d.W, H = d.H, N = W*H; let any = false; const F = new Float32Array(N);
  for (let i = 0; i < N; i++){ const f = flo(i), c = f && d.fk[i] === M_COBBLE; if (c) any = true; F[i] = c || !f ? 1 : 0; } if (!any) return null;
  const tmp = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; tmp[i] = (F[x ? i - 1 : i] + 2*F[i] + F[x < W - 1 ? i + 1 : i])/4; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; F[i] = .55*F[i] + .45*(tmp[y ? i - W : i] + 2*tmp[i] + tmp[y < H - 1 ? i + W : i])/4; }      // (half its own cell's, so a one-cell path keeps its stones)
  return F; }
/* is the stone under this point there? the edge breaks up stone by stone, a few lying loose past it, the odd one gone */
let NEARC = 0;      // (how near the cobbles this point lies, 0 to 1: the grass is trodden there)
function stoneKept(I, wc, wr){ const s = I.seed; vor(wc*2.1, wr*2.1, s + 81); const x = wc - VOX/2.1, y = wr - VOY/2.1;
  NEARC = field(I, I.cobF, wc, wr); return field(I, I.cobF, x + (vn(x*.33, y*.33, s + 89) - .5)*.8, y + (vn(x*.33, y*.33, s + 90) - .5)*.8) + (h2(VX, VY, s + 87) - .5)*WARP.stone + (vn(x*.5, y*.5, s + 88) - .5)*WARP.drift > .5 ? V2 - V1 < .1 ? 1 : 2 : 0; }      // 0 gone, 1 a joint between, 2 the stone
/* soft ground meeting soft ground: the material most of the four nearest cells have, at a gently warped point */
function softMat(I, own, wc, wr, wet){
  const s = I.seed, amp = own === M_WATER || own === M_FORD ? .32 : .42;
  if (!wet && WARP.on){ const k = WARP.k; const a = (vn(wc*.42, wr*.42, s + 65) - .5)*k, b = (vn(wc*.42, wr*.42, s + 66) - .5)*k; wc += a; wr += b; }      // (dry ground on dry ground: the border wanders a cell or so either way over a few cells, so a patch laid along the cells never shows a straight side; never at the water, which has its banks)
  const wx = wc + (vn(wc*1.15, wr*1.15, s + 61) - .5)*amp*2 + (vn(wc*3.1, wr*3.1, s + 63) - .5)*.18, wy = wr + (vn(wc*1.15, wr*1.15, s + 62) - .5)*amp*2 + (vn(wc*3.1, wr*3.1, s + 64) - .5)*.18;
  const x = wx - .5, y = wy - .5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  VOTE.fill(0); let other = 0;
  for (let k = 0; k < 4; k++){ const cx = x0 + (k & 1), cy = y0 + (k >> 1), w = ((k & 1) ? fx : 1 - fx)*((k >> 1) ? fy : 1 - fy);
    const j = at(I, cx, cy); let m = j < 0 ? -1 : matOf(I, j); if (m < 0 || !SOFT[m] || (I.ws || I.d.kind === 'scene') && m !== own && (m === M_WATER || own === M_WATER) && (m === M_COBBLE || own === M_COBBLE)) m = own; VOTE[m] += w; if (m !== own) other += w; }      // (I.ws: a town's cobbled quay meets its water on a built edge, never a ragged one, iq-m5-195)
  let best = own, bw = VOTE[own]; for (let m = 3; m < 8; m++) if (VOTE[m] > bw + 1e-6){ bw = VOTE[m]; best = m; }
  WEAR = other; return best;
}
let WEAR = 0;
/* the old flags breaking up into the grass (the Guild Quarter): how much of the floor about (x, y) is flagged, blended
   between cell centres (walls count as paved, the flags' own edge) */
const isFlagged = (I, cx, cy) => { const j = at(I, cx, cy); if (j < 0) return 0; const m = matOf(I, j); return m === M_FLAG || m < 0 ? 1 : 0; };
function flagFrac(I, x, y){ x -= .5; y -= .5; const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  return (isFlagged(I, x0, y0)*(1 - fx) + isFlagged(I, x0 + 1, y0)*fx)*(1 - fy) + (isFlagged(I, x0, y0 + 1)*(1 - fx) + isFlagged(I, x0 + 1, y0 + 1)*fx)*fy; }
/* a pixel where flags and grass meet: the flag's colour if its slab is still there, else -1 (soft ground: grass with
   wear) or -2 (grass grown up in the joint of a slab that is there) */
function flagEdge(I, wc, wr, X, Y){
  const s = I.seed; flagSlab(s, wc, wr);
  const id = SLAB_ID, row = SLAB_ROW, w = (vn(SLAB_C*1.7, SLAB_R*1.7, s + 92) - .5)*.5;
  const f = flagFrac(I, SLAB_C + w*.6, SLAB_R - w*.6), n = h2(id, row, s + 90), keep = f + (n - .5)*.6 + w*.5;
  if (keep <= .5) return f > .25 && h2(id, row, s + 91) < .35 ? dirt(I, wc, wr, X, Y, .08, 0) : -1;          // a slab gone: bare earth where it was lifted, else grass
  const c = flag(I, wc, wr, X, Y); if (FLAGJ && f < .9 && h2(X, Y, s + 93) < 1.4 - f) return -2;
  return keep < .62 && h2(id, row, s + 94) < .5 ? scale(c, .9) : c; }                                         // one sunk at the edge, a shade darker

/* ------------------------------------------------------------------ the scene's road */
/* signed distance (cells) across the nearest road from its centreline, and the band's half width there; ROADN: along */
let ROADS = 0, ROADHW = 0;
function roadAt(L, wc, wr, s){
  if (L.lane){ if (wr < L.y - 2){ ROADS = 9; ROADHW = 0; return; } ROADS = wc - wayX(L, wr); ROADHW = L.hw*Math.min(1, (wr - L.y + 2)/2) + (vn(wr*.55, 3.7, s + 71) - .5)*.5 + (vn(wr*2.3, 9.1, s + 72) - .5)*.18; return; }      // (the lane out of a guild's gate: wayOut)
  if (L.turn){ const c0 = wc, r0 = wr; if (L.turn === 1){ wc = L.W0 - r0; wr = c0; } else if (L.turn === 2){ wc = L.W0 - c0; wr = L.H0 - r0; } else { wc = r0; wr = L.H0 - c0; } }      // (a scene turned a quarter or more, sim/scene.js turnArea: read back as it was laid)
  const a = (wc - .5)*L.f + L.ph, k = flatK(L, wc), cy = L.y0 + Math.sin(a)*L.amp*k + (L.m ? L.m*(wc - L.x0) : 0), slope = Math.cos(a)*L.amp*L.f*k + (L.m || 0);      // (straight and square to a river near its crossing, iq-m5-146)
  let sd = (wr - cy)/Math.sqrt(1 + slope*slope), along = wc;
  if (L.cross != null){ const b = wr*.3 + L.ph*1.7, cx = L.cross + Math.sin(b)*.22, s2 = (wc - cx)/Math.sqrt(1 + (Math.cos(b)*.066)**2); if (Math.abs(s2) < Math.abs(sd)){ sd = s2; along = wr + 500; } }
  ROADS = sd; ROADHW = L.hw + (vn(along*.55, 3.7, s + 71) - .5)*.34 + (vn(along*2.3, 9.1, s + 72) - .5)*.14;
  if (L.x1 != null) ROADHW *= Math.max(0, Math.min(1, (L.x1 - wc + (vn(wr*.9, 5.3, s + 73) - .5)*2.4)/4));      // (a road that peters out: thinner over its last few paces, then only grass)
}

/* footpaths trodden across grass at any angle (the Guild Tourney's ground, iq-m5-408: sim/arenamap.js d.walks, each
   [x0, y0, x1, y1, half width] in cells): drawn from their smooth middle lines like the road, so a path that runs across
   the cells never shows as a staircase of diamonds; packed earth with the grass creeping in at its edges, no wheel ruts.
   near: the cells within reach of one, worked out once a map */
function walksOf(d){ const L = d.walks; if (!L || !L.length) return null; const W = d.W, H = d.H, P = d.P || 0, near = new Uint8Array(W*H);
  for (const [x0, y0, x1, y1, hw] of L.map(q => [q[0] + P, q[1] + P, q[2] + P, q[3] + P, q[4]])){ const r = hw + 1.6, a = Math.max(0, Math.floor(Math.min(x0, x1) - r)), b = Math.min(W - 1, Math.ceil(Math.max(x0, x1) + r)), c = Math.max(0, Math.floor(Math.min(y0, y1) - r)), e = Math.min(H - 1, Math.ceil(Math.max(y0, y1) + r));
    for (let y = c; y <= e; y++) for (let x = a; x <= b; x++) if (segD(x0, y0, x1, y1, x + .5, y + .5) < r) near[y*W + x] = 1; }
  return {L, near}; }
const segD = (x0, y0, x1, y1, x, y) => { const dx = x1 - x0, dy = y1 - y0, l2 = dx*dx + dy*dy || 1e-9, t = Math.max(0, Math.min(1, ((x - x0)*dx + (y - y0)*dy)/l2)); return Math.hypot(x - x0 - dx*t, y - y0 - dy*t); };
/* how far inside the nearest footpath a point is (cells; negative outside it), its edge wavering a little along its length */
function walkIn(Wk, wc, wr, s){ let best = -9; for (const [x0, y0, x1, y1, hw] of Wk.L){ const e = hw + (vn(wc*.6, wr*.6, s + 81) - .5)*.36 + (vn(wc*2.2, wr*2.2, s + 82) - .5)*.14 - segD(x0, y0, x1, y1, wc, wr); if (e > best) best = e; } return best; }

/* ------------------------------------------------------------------ fields at a cell's corners */
/* the slowly changing fields (broad patches, the green's hue, dry grass, drifts of flowers, tree shade, how near the
   walls) are worked out at the four corners of a cell and blended across it: the same at a shared corner, so they run
   on unbroken from cell to cell, and a cell costs four looks instead of one for each of its 256 pixels */
export const F_N1 = 0, F_N2 = 1, F_HUE = 2, F_DRY = 3, F_FP = 4, F_SH = 5, F_FC = 6, F_NEAR = 7, F_CORN = 8, F_MOSS = 9, F_STAIN = 10, F_TONE = 11, F_DIRT = 12, F_WAT = 13, F_JNT = 14, F_RL = 15, NF = 16;
const CF = new Float32Array(NF*4);
let Q0 = 0, Q1 = 0, Q2 = 0, Q3 = 0;
export const L = f => CF[f*4]*Q0 + CF[f*4 + 1]*Q1 + CF[f*4 + 2]*Q2 + CF[f*4 + 3]*Q3;
const GRASS_F = [F_N1, F_N2, F_HUE, F_DRY, F_FP, F_SH, F_FC, F_RL], DIRT_F = [F_DIRT, F_RL], STONE_F = [F_NEAR, F_CORN, F_MOSS, F_STAIN, F_TONE], WOOD_F = [F_NEAR, F_TONE, F_STAIN], COB_F = [F_TONE, F_JNT], WAT_F = [F_WAT];
const NEEDS = [STONE_F, WOOD_F, WOOD_F, COB_F, GRASS_F, DIRT_F, WAT_F, WAT_F, DIRT_F, STONE_F.concat(COB_F)];
function cornerField(I, f, x, y){ const s = I.seed;
  switch (f){
    case F_N1: return vn(x*.085, y*.085, s + 1);
    case F_N2: return vn(x*.3, y*.3, s + 2);
    case F_HUE: return vn(x*.05, y*.05, s + 4);
    case F_DRY: return vn(x*.13, y*.13, s + 5);
    case F_FP: return vn(x*.16, y*.16, s + 6);
    case F_SH: return field(I, I.sh, x, y);
    case F_FC: return vn(x*.09, y*.09, s + 7);
    case F_NEAR: return Math.max(0, Math.min(1, (2.1 - field(I, I.wd, x, y))/1.6));
    case F_CORN: return Math.max(0, field(I, I.wn, x, y) - 3)/5;
    case F_MOSS: return vn(x*.45, y*.45, s + 33);
    case F_STAIN: return vn(x*.32, y*.32, s + 40);
    case F_TONE: return vn(x*.15, y*.15, s + 38);
    case F_DIRT: return vn(x*.35, y*.35, s + 21);
    case F_WAT: return vn(x*.4, y*.4, s + 95);
    case F_JNT: return vn(x*.5, y*.5, s + 83);
    case F_RL: return relief(x, y, s);
  } return 0; }
/* the lie of the land (depth everywhere, 30 Oct): soft ground rises and falls a little, lit from the upper left like
   everything else: a slope facing the sun a touch lighter, one turned away and the hollows a touch darker. A gentle
   swell over a few cells, worked out at the cells' corners like the other fields, so it costs next to nothing */
export const RELIEF = {on: true};
const hgt = (x, y, s) => vn(x*.11, y*.11, s + 130)*.65 + vn(x*.29, y*.29, s + 131)*.35;
function relief(x, y, s){ const e = .5, sl = (hgt(x - e, y, s) - hgt(x + e, y, s)) + .3*(hgt(x, y - e, s) - hgt(x, y + e, s)), h = hgt(x, y, s);
  return Math.max(-.08, Math.min(.07, sl*1.5 + (h - .5)*.1)); }
const NEED = new Uint8Array(NF);
function corners(I, c, r, list){ for (const f of list){ if (NEED[f]) continue; NEED[f] = 1; CF[f*4] = cornerField(I, f, c, r); CF[f*4 + 1] = cornerField(I, f, c + 1, r); CF[f*4 + 2] = cornerField(I, f, c, r + 1); CF[f*4 + 3] = cornerField(I, f, c + 1, r + 1); } }

/* a scene's stream (sim/scene.js d.stream): signed distance (cells) across it from its winding middle, and its half width */
let STRS = 0, STRHW = 0;
function streamAt(St, wc, wr, s){ const a = (wr - .5)*St.f + St.ph, cx = St.x0 + Math.sin(a)*St.amp, sl = Math.cos(a)*St.amp*St.f;
  STRS = (wc - cx)/Math.sqrt(1 + sl*sl); STRHW = St.hw + (vn(wr*.7, 5.3, s + 101) - .5)*.4 + (vn(wr*2.6, 1.9, s + 102) - .5)*.16; }

/* ------------------------------------------------------------------ the materials */
function grass(I, wc, wr, X, Y, wear){
  const s = I.seed, B = h2(X, Y, s + 8) - .5, sh = L(F_SH), n2 = L(F_N2), n3 = vn(wc*1.3, wr*1.3, s + 3);
  // the odd bare spot, darker earth under the trees, a path's wear
  const hp = h2(X, Y, s + 12);
  if (wear > 0 && hp < wear*.3*(1.2 - n3)) return DIRT[hp < wear*.08 ? 4 : 5];
  if (sh > .35 && hp < (sh - .35)*.08) return SOIL[hp < (sh - .35)*.035 ? 0 : 1];
  let t = .62 + (L(F_N1) - .5)*.7 + (n2 - .5)*.45 + (n3 - .5)*.4 - sh*.5 - wear*.1 + B*.3;
  // the green: the tiles' own, yellower in sun and meadow, bluer in shade and damp; dry where it is open and worn
  const hu = L(F_HUE) + (n2 - .5)*.35 - sh*.3 + B*.16, dry = L(F_DRY) + wear*.2 - sh*.6 + (n3 - .5)*.2 + B*.1;
  const R = dry > .86 ? GRASS[3] : hu < .3 ? GRASS[2] : hu > .7 ? GRASS[1] : GRASS[0];
  // clover: small round light leaves in patches
  const cl = vn(wc*.85, wr*.85, s + 11); if (cl > .76 && sh < .5 && ((X + (Y >> 1)) % 3) !== 0) t = Math.max(t, .62 + B*.1);
  let lv = Math.max(0, Math.min(5, Math.floor(t*6)));
  // blades: a light tip, the blade, a dark root, three pixels standing up
  const bl = .07 + (n3 - .5)*.05; if (h2(X, Y, s + 9) < bl) lv = Math.min(5, lv + 2); else if (h2(X, Y - 1, s + 9) < bl) lv = Math.min(5, lv + 1); else if (h2(X, Y - 2, s + 9) < bl) lv = Math.max(0, lv - 1);
  // flowers in drifts of one colour; white clover heads in the clover
  if (sh < .4){ const fp = L(F_FP), hf = h2(X, Y, s + 10);
    if (fp > .6 && hf < (fp - .6)*.15) return FLOWER[Math.min(FLOWER.length - 1, Math.floor(L(F_FC)*FLOWER.length))];
    if (cl > .8 && hf > .985) return FLOWER[2];
    if (hf > .9965) return FLOWER[(hf*1e5 | 0) % 2]; }
  return R[lv];
}
function dirt(I, wc, wr, X, Y, lift, rut){
  const s = I.seed, B = h2(X, Y, s + 14) - .5;
  const t = .5 + lift + (L(F_DIRT) - .5)*.5 + (vn(wc*1.7, wr*1.7, s + 22) - .5)*.32 + B*.2 - rut;
  const hp = h2(X, Y, s + 13);
  if (hp < .011) return PEB[hp < .004 ? 2 : 1];                            // a pebble: lit on its upper left, a shadow below right
  if (h2(X - 1, Y - 1, s + 13) < .011) return PEB[0];
  if (hp > .985) return DIRT[Math.max(0, Math.min(7, Math.floor(t*8) - 1))];    // scuffs and specks
  return DIRT[Math.max(0, Math.min(7, Math.floor(t*8)))];
}
/* how the long road lies, stretch by stretch (view/roadchange.js): 'mud' in the soft months, 'paved' where the guild paid */
function road(I, wc, wr, X, Y){
  const s = I.seed, a = Math.abs(ROADS), edge = ROADHW - a, GO = I.d && I.d.going, go = GO && GO[Math.max(0, Math.min(GO.length - 1, Math.floor((wc + (vn(wc*.3, wr*.8, s + 69) - .5)*9 + (h2(X, Y, s + 70) - .5)*1.6)/46)))];
  // the verge creeps in at the edges in tufts
  if (edge < .3){ const n = vn(wc*2.4, wr*2.4, s + 74)*.65 + h2(X, Y, s + 75)*.35; if (n < (1 - edge/.3)*.95) return -1; }
  if (go === 'paved') return edge < .16 && vn(wc*3, wr*3, s + 73) > .45 ? GROUT : cobble(I, wc, wr, X, Y);
  // two wheel ruts, a little darker, with a lighter lip; the crown between them greens over in places
  const rd = Math.abs(a - .4 - (vn(wc*.7, wr*.7, s + 76) - .5)*.08); let rut = rd < .05 ? .19 : rd < .085 ? .07 : rd < .12 ? -.04 : 0;
  if (a < .14){ const g = vn(wc*1.6, wr*1.6, s + 77); if (g > .64 && h2(X, Y, s + 78) < (g - .64)*2) return -1; }
  return dirt(I, wc, wr, X, Y, (I.ground === M_SAND ? .04 : .1) - Math.max(0, .3 - edge)*.2 - (go === 'mud' ? .2 + vn(wc*1.1, wr*1.1, s + 72)*.16 : 0), go === 'mud' ? rut*2.1 : rut);
}
/* which stone the last pixel painted lies in (a, b), or whether it is the joint between two (j): so a mark left on the floor
   can go by the stones it fell on (view/blowmarks.js) */
export const AT = {j: 0, a: 0, b: 0};
function stone(I, wc, wr, X, Y){
  // the dungeon's cobbles: about three stones a cell (iso_sprites.py cobble), each with its own tone
  const s = I.seed; vor(wc*3, wr*3, s + 31); const edge = V2 - V1, sx = VX, sy = VY; AT.a = sx; AT.b = sy; AT.j = edge < .09 ? 1 : 0;
  const near = L(F_NEAR), moss = near*.55 + L(F_CORN)*.9 + (L(F_MOSS) - .5)*.7;
  if (edge < .09){ const hm = h2(X, Y, s + 34); return moss > .62 && hm < (moss - .62)*2.4 ? MOSS[hm < .3 ? 1 : 2] : moss > .45 && hm < .2 ? MOSS[0] : GROUT; }
  const T = COB[Math.floor(h2(sx, sy, s + 35)*4)], k = (-VOX - VOY)/(Math.sqrt(VOX*VOX + VOY*VOY) + 1e-6);
  let c = edge < .22 && k > .35 ? T[0] : edge < .22 && k < -.35 ? T[2] : T[1];
  // a crack across some stones
  if (h2(sx, sy, s + 36) < .09){ const an = h2(sx, sy, s + 37)*3.14, px = sx + .5, py = sy + .5; if (Math.abs((wc*3 - px)*Math.sin(an) - (wr*3 - py)*Math.cos(an)) < .045 && edge > .13) return GROUT; }
  // the stone's own tone: worn lighter out in the open, darker and damp by the walls, in broad drifts across the room
  let f = 1 + (L(F_TONE) - .5)*.3 + (h2(sx, sy, s + 39) - .5)*.16 - near*.14 + (1 - near)*.03;
  f = Math.round(f/.05)*.05; c = scale(c, f);
  // stains: dark blots that run over several stones, dithered at their edge
  const st = L(F_STAIN) + B4[(Y & 3)*4 + (X & 3)]*.08; if (st > .74) c = scale(c, st > .8 ? .8 : .88);
  if (moss > .7 && edge < .14 && h2(X, Y, s + 41) < .5) c = mix(c, MOSS[2], .45);
  return c;
}
/* a round market (view/citymap.js ROUND): flags laid in rings round its middle, courses of slabs each set off from the
   next, every few courses a band of darker setts, and at the rim a kerb of dark granite setts on end; past the rim the
   town's cobbles. Each slab its own tone, lit on the side towards the light and shaded on the other (look C's bevel, as
   the hall's flags), worn paler where the crowd walks between the stalls and the fountain */
const KERB = [['#8c8892', '#6e6a76', '#55515c'], ['#86828a', '#69656f', '#4f4c56']].map(ramp), KJ = P('#2e2c32');
const SETT = [['#a8a29a', '#8e8880', '#726d66'], ['#a29a90', '#878077', '#6c665e']].map(ramp);
function ring(I, wc, wr, X, Y){
  const s = I.seed, Pz = I.plaza, dx = wc - Pz.x, dy = wr - Pz.y, rho = Math.hypot(dx, dy), R = Pz.R;
  if (rho >= R) return cobble(I, wc, wr, X, Y);
  const th = Math.atan2(dy, dx), ux = rho ? dx/rho : 1, uy = rho ? dy/rho : 0;
  // which way a stone's offset (radial, along) from its middle faces the light: up and to the left, as the bevels elsewhere
  const lit = (orad, oalong) => { const ox = orad*ux - oalong*uy, oy = orad*uy + oalong*ux; return (-ox - oy)/(Math.hypot(ox, oy) + 1e-6); };
  if (rho > R - .42){ // the kerb: setts on end, about two to a cell along the rim
    const fv = (R - rho)/.42, n = Math.max(8, Math.round(R*Math.PI*2/.5)), ga = (th/(Math.PI*2) + .5)*n, id = Math.floor(ga), fu = ga - id;
    if (fv < .06 || fv > .93 || fu < .07) return KJ;
    const T = KERB[Math.floor(h2(id, 3, s + 201)*2)], k = lit((.5 - fv)*.42, (fu - .5)*.5);
    let c = k > .45 && (fv > .74 || fu < .22) ? T[0] : k < -.45 && (fv < .26 || fu > .8) ? T[2] : T[1];
    const f = Math.round((1 + (h2(id, 5, s + 202) - .5)*.16 + (L(F_TONE) - .5)*.12)/.04)*.04; return scale(c, f); }
  // the courses inside it, from the middle out
  const W0 = .62, rr = R - .42 - rho, n = Math.floor(rr/W0), fv = rr/W0 - n, band = n % 4 === 2;
  const rmid = R - .42 - (n + .5)*W0, len = band ? .34 : .78, cnt = Math.max(5, Math.round(Math.max(.3, rmid)*Math.PI*2/len));
  const ga = (th/(Math.PI*2) + .5)*cnt + h2(n, 9, s + 203)*cnt, id = ((Math.floor(ga) % cnt) + cnt) % cnt, fu = ga - Math.floor(ga), ju = .05/len;
  if (fv < .07 || fu < ju) return h2(X, Y, s + 204) < L(F_MOSS)*.25 ? MOSS[1] : MORTAR;
  const T = band ? SETT[Math.floor(h2(id, n, s + 205)*2)] : FLAG[Math.floor(h2(id, n, s + 206)*4)], k = lit((fv - .5)*W0, (fu - .5)*len);
  let c = k > .45 && (fv < .2 || fv > .8 || fu < .18 || fu > .82) ? T[0] : k < -.45 && (fv < .2 || fv > .8 || fu < .18 || fu > .82) ? T[2] : T[1];
  if (h2(X, Y, s + 207) < .025) c = T[2];                                  // wear and specks
  // the walk worn pale between the stalls and the middle, the odd slab a shade off, stains
  const walk = Math.max(0, 1 - Math.abs(rho - R*.5)/(R*.28));
  let f = 1 + (L(F_TONE) - .5)*.16 + (h2(id, n, s + 208) - .5)*.1 + walk*.05; f = Math.round(f/.04)*.04; c = scale(c, f);
  if (L(F_STAIN) + B4[(Y & 3)*4 + (X & 3)]*.08 > .79) c = scale(c, .9);
  return c;
}
/* which slab of the flags (wc, wr) is on: its id, course and middle (SLAB_*), and where in it (SLAB_FU, SLAB_FV) */
let SLAB_ID = 0, SLAB_ROW = 0, SLAB_C = 0, SLAB_R = 0, SLAB_FU = 0, SLAB_FV = 0, SLAB_HALF = false, FLAGJ = false;
function flagSlab(s, wc, wr){ const row = Math.floor(wr*1.5), o = h2(row, 7, s + 41), gu = wc + o, col = Math.floor(gu); let fu = gu - col, id = col*2, cu = col + .5;
  const half = h2(col, row, s + 42) < .22; if (half){ if (fu >= .5){ id++; fu = (fu - .5)*2; cu = col + .75; } else { fu *= 2; cu = col + .25; } }
  SLAB_ID = id; SLAB_ROW = row; SLAB_C = cu - o; SLAB_R = (row + .5)/1.5; SLAB_FU = fu; SLAB_FV = wr*1.5 - row; SLAB_HALF = half; }
function flag(I, wc, wr, X, Y){
  // the hall's flags (hallart.py flag): courses of slabs, each course set off by its own amount, some slabs halved
  const s = I.seed, row = Math.floor(wr*1.5), fv = wr*1.5 - row, gu = wc + h2(row, 7, s + 41), col = Math.floor(gu); let fu = gu - col;
  let id = col*2; const half = h2(col, row, s + 42) < .22; FLAGJ = true;
  AT.a = id; AT.b = row; AT.j = 1; if (half){ if (Math.abs(fu - .5) < .025) return MORTAR; if (fu >= .5){ id++; fu = (fu - .5)*2; AT.a = id; } else fu *= 2; }
  const near = L(F_NEAR), lu = half ? .2 : .1, ru = half ? .9 : .95;
  if (fu < .05 || fv < .07) return near > .5 && h2(X, Y, s + 43) < .4 ? MORTAR_D : MORTAR;
  FLAGJ = false; AT.j = 0;
  const T = FLAG[Math.floor(h2(id, row, s + 44)*4)];
  let c = fv < .16 || fu < lu ? T[0] : fv > .9 || fu > ru ? T[2] : T[1];
  if (h2(X, Y, s + 45) < .03) c = T[2];                                     // wear and specks
  if (h2(id, row, s + 46) < .05){ const an = h2(id, row, s + 47)*3.14, along = (fu - .5)*Math.cos(an) + (fv - .5)*.67*Math.sin(an); if (Math.abs(along) < .28 && Math.abs((fu - .5)*Math.sin(an) - (fv - .5)*.67*Math.cos(an)) < .03) return MORTAR; }
  let f = 1 + (L(F_TONE) - .5)*.18 + (h2(id, row, s + 49) - .5)*.1 - near*.1;
  f = Math.round(f/.04)*.04; c = scale(c, f);
  if (L(F_STAIN) + B4[(Y & 3)*4 + (X & 3)]*.08 > .78) c = scale(c, .9);
  return c;
}
function plank(I, wc, wr, X, Y){
  const s = I.seed, board = Math.floor(wr*3), fv = wr*3 - board, gu = wc*.75 + h2(board, 3, s + 51)*4, joint = Math.floor(gu), fu = gu - joint;
  AT.a = board; AT.b = joint; AT.j = fv < .1 || fu < .03 ? 1 : 0; if (fv < .1) return GAP; if (fu < .03) return JOINT;
  const T = PLANK[Math.floor(h2(board, joint, s + 52)*3)];
  const g = Math.sin(wc*31 + board*2.3 + h2(board, joint, s + 53)*5 + Math.sin(wc*2.1 + board)*1.5)*.5 + .5;
  let c = fv < .22 ? T[0] : fv > .86 ? T[2] : g > .93 ? T[2] : T[1];
  if (h2(board, joint, s + 54) < .12 && Math.abs(fu - h2(board, joint, s + 55)*.8 - .1) < .012) c = T[2];      // a knot
  let f = 1 + (L(F_TONE) - .5)*.16 + (h2(board, joint, s + 57) - .5)*.08 - L(F_NEAR)*.08;
  f = Math.round(f/.04)*.04; return scale(c, f);
}
function cobble(I, wc, wr, X, Y){
  // the courtyard's rounder cobbles (hallart.py cob2), grass and moss in the joints
  const s = I.seed; vor(wc*2.1, wr*2.1, s + 81); const edge = V2 - V1, sx = VX, sy = VY; AT.a = sx; AT.b = sy; AT.j = edge < .1 ? 1 : 0;
  if (edge < .1){ const h = h2(X, Y, s + 82), m = L(F_JNT); return CJ[h < m*.7 ? (h < m*.3 ? 1 : 0) : h < .8 ? 2 : 3]; }
  const T = CC[Math.floor(h2(sx, sy, s + 84)*4)], k = (-VOX - VOY)/(Math.sqrt(VOX*VOX + VOY*VOY) + 1e-6);
  const c = edge < .24 && k > .35 ? T[0] : edge < .24 && k < -.35 ? T[2] : T[1];
  let f = 1 + (L(F_TONE) - .5)*.2 + (h2(sx, sy, s + 86) - .5)*.14;
  f = Math.round(f/.05)*.05; return scale(c, f);
}
/* the Cinder Reach's setts (iq-m5-085): basalt and dark stone of a few quarries, black grit and ash in the joints,
   two tracks worn smooth and dark along a street by the ore carts */
function cinderCobble(I, wc, wr, X, Y){
  const s = I.seed; vor(wc*2.1, wr*2.1, s + 81); const edge = V2 - V1, sx = VX, sy = VY; AT.a = sx; AT.b = sy; AT.j = edge < .1 ? 1 : 0;
  if (edge < .1){ const h = h2(X, Y, s + 82); return h < .16 ? CJI[3] : h < .55 ? CJI[1] : h < .8 ? CJI[0] : CJI[2]; }
  const T = CCI[Math.floor(h2(sx, sy, s + 84)*4)], k = (-VOX - VOY)/(Math.sqrt(VOX*VOX + VOY*VOY) + 1e-6);
  let rut = 0; const ci = Math.max(0, at(I, Math.floor(wc), Math.floor(wr))), ax = I.axis ? I.axis[ci] : 0;
  if (ax){ const dd = Math.abs((ax === 1 ? wr : wc) - I.mid[ci]), tr = Math.min(1.1, I.half[ci]*.42), q = Math.abs(dd - tr); rut = q < .2 ? 1 : q < .32 ? .5 : 0; }
  const c = rut >= 1 ? (k > .5 && edge < .2 ? T[0] : T[1]) : edge < .24 && k > .35 ? T[0] : edge < .24 && k < -.35 ? T[2] : T[1];      // (worn smooth in a track: no shaded edge, a polished lit one)
  let f = 1 + (L(F_TONE) - .5)*.2 + (h2(sx, sy, s + 86) - .5)*.14 - rut*.12; f = Math.round(f/.05)*.05; return scale(c, f);
}
/* its squares' flags, sooted, their mortar black */
function cinderFlag(I, wc, wr, X, Y){
  const s = I.seed, row = Math.floor(wr*1.5), fv = wr*1.5 - row, gu = wc + h2(row, 7, s + 41), col = Math.floor(gu); let fu = gu - col;
  let id = col*2; const half = h2(col, row, s + 42) < .22;
  if (half){ if (Math.abs(fu - .5) < .025) return MORC; if (fu >= .5){ id++; fu = (fu - .5)*2; } else fu *= 2; }
  const near = L(F_NEAR), lu = half ? .2 : .1, ru = half ? .9 : .95;
  if (fu < .05 || fv < .07) return near > .5 && h2(X, Y, s + 43) < .4 ? MORC_D : MORC;
  const T = FLC[Math.floor(h2(id, row, s + 44)*4)];
  let c = fv < .16 || fu < lu ? T[0] : fv > .9 || fu > ru ? T[2] : T[1];
  if (h2(X, Y, s + 45) < .03) c = T[2];
  let f = 1 + (L(F_TONE) - .5)*.18 + (h2(id, row, s + 49) - .5)*.12 - near*.12; f = Math.round(f/.04)*.04; c = scale(c, f);
  if (L(F_STAIN) + B4[(Y & 3)*4 + (X & 3)]*.08 > .74) c = scale(c, .82);      // soot and oil stains
  return c;
}
/* cinder underfoot: packed black cinder and grey ash, clinker and slag in it */
function cinderDirt(I, wc, wr, X, Y){
  const s = I.seed, B = h2(X, Y, s + 14) - .5, t = .5 + (L(F_DIRT) - .5)*.5 + (vn(wc*1.7, wr*1.7, s + 22) - .5)*.34 + B*.2, hp = h2(X, Y, s + 13);
  if (hp < .014) return CLINK[hp < .004 ? 0 : hp < .009 ? 1 : 2];      // a clinker, a lump of slag, a lit chip
  if (h2(X - 1, Y - 1, s + 13) < .014) return CLINK[3];
  return DIRTC[Math.max(0, Math.min(7, Math.floor(t*8)))];
}
/* ash drifted on the ground: where the layout put it, against the walls and in the corners, in soft drifts */
function ashOver(I, col, wc, wr, X, Y){
  const a = field(I, I.ashF, wc, wr)*.55 + (L(F_NEAR) > .6 ? (L(F_NEAR) - .6)*1.1 : 0) + (vn(wc*1.3, wr*1.3, I.seed + 131) - .5)*.62 + (vn(wc*4.1, wr*4.1, I.seed + 132) - .5)*.26 + B4[(Y & 3)*4 + (X & 3)]*.1;
  if (a < .6) return col; if (a < .7) return mix(col, ASH[1], .35);
  return ASH[a > .92 ? 3 : a > .8 ? 2 : h2(X, Y, I.seed + 133) < .5 ? 0 : 1];
}
/* snow over the ground (iq-m5-086; redrawn as real snow in iq-m5-336k, the user: "why is the ground white"): S, the
   snow this chunk is painted with (snowFields, curSnow): its fields from the lay (F lying, T trodden, P paving, K banked
   against what stands: walls, hedges, fences, buildings) and how much lies (lv) and how wet it is (slush). Banked deep
   against what stands, thinner out on the open and under the trees, broken by a smooth noise so grass and earth show
   through in patches (more as it thins), a few tones by the ordered dither, bluer in the hollows and the lee, a glint
   here and there; the setts' joints filled and their tops dusted; the ways trodden to slush and printed with feet beside
   them; in rain the snow greys, the patches open and the paving and the trodden ways go dark and wet */
const WETSETT = P('#3c4656'), SHEEN = P('#9aa8bc');
function snowOver(I, S, col, wc, wr, X, Y, i){
  if (!S.A[i]) return col;      // (no snow within a cell of here: nothing to work out)
  const f = field(I, S.F, wc, wr), p = field(I, S.P, wc, wr), t = field(I, S.T, wc, wr); if (f + p + t < .02) return col;
  const s = I.seed, lv = S.lv, sl = S.slush, n = vn(wc*1.1, wr*1.1, s + 141), n2 = vn(wc*3.3, wr*3.3, s + 142), B = B4[(Y & 3)*4 + (X & 3)];
  const near = field(I, S.N, wc, wr), shd = field(I, I.sh, wc, wr);
  const cover = (f + t)*(.4 + .64*lv) + p*(.16 + .3*lv) + (n - .5)*(.3 + .45*(1 - lv)) + (n2 - .5)*.14 + near*(.3 + .25*lv) - shd*.22 + B*.05 - sl*.22;
  const lum = ((col & 255) + ((col >>> 8) & 255) + ((col >>> 16) & 255))/3;
  // trodden down the middle of the way: slush, greyer and darker with the wet; wheel and foot marks in it
  const tr = t*1.1 - near*.5 + (n - .5)*.25;
  if (tr > .55){ const k = Math.max(0, Math.min(3, Math.floor((.45 + (n - .5)*1.1 + (n2 - .5)*.35 + B*.4 + sl*.3)*4)));
    if (sl > .4 && h2(X, Y, s + 152) < .03) return SHEEN;      // (a wet sheen)
    return cover < .62 ? mix(sl > .2 ? scale(col, .8) : col, SLUSH[k], .5 - sl*.15) : mix(SNOW[2], SLUSH[k], .7 + sl*.2); }
  // the paving: snow in the setts' joints and banked at its walls, the tops only dusted; wet and dark in the rain
  if (p > f + t){ const jt = lum < 108;
    if (cover > .64 + sl*.12) return mix(SNOW[Math.max(0, Math.min(4, Math.floor((1 - n)*2 + near*1.4 + B*.7 + .8)))], SLUSH[0], sl*.4);      // banked at its walls
    if (sl > .15){ if (jt && cover > .3) return mix(col, mix(SNOW[3], SLUSH[1], sl*.6), .5); if (h2(X, Y, s + 153) < .02*sl) return SHEEN; return mix(col, WETSETT, .22 + .2*sl); }      // wet setts, the joints holding it longest
    if (cover > .42) return jt ? mix(col, SNOW[3], .62) : mix(col, SNOW[2], .55);      // thin snow over the setts, their pattern faint through it
    return jt ? mix(col, SNOW[3], .45) : mix(col, SNOW[3], .16); }
  // footprints off the trodden way, where people step aside
  if (t > .1 && cover > .5 && h2(Math.floor(wc*5), Math.floor(wr*5), s + 151) < t*.32) return mix(SNOW[4], SLUSH[1], .3 + sl*.3);
  if (cover < .5){ return sl > .15 ? scale(col, 1 - .12*sl) : col; }      // the ground showing through, wet in the thaw
  if (cover < .57) return mix(col, SNOW[3], .55);      // its thin edge, the ground just showing
  if (lv < .95 && cover < .62 + .2*(1 - lv) && vn(wc*9, wr*9, s + 144) > .74) return mix(col, SNOW[4], .3);      // grass tufts through it
  if (!sl && h2(X, Y, s + 143) < .005) return SNOW[0];
  const c = SNOW[Math.max(0, Math.min(4, Math.floor((1 - n)*2.4 + near*1.6 + B*.7 + .6)))]; return sl ? mix(c, SLUSH[0], .35*sl) : c; }
/* the snow's fields of a map, made once (soft over their neighbours like the ash): from its own (d.snow, an epic
   dungeon's look) or its winter lay (view/snowlie.js snowLay) */
function snowFields(I){ if (I.snowFs) return I.snowFs; const d = I.d, W = I.W, H = I.H, N = W*H, V = I.V, S0 = I.snowOwn || snowLay(d), SNW = I.P ? V.pad(S0, 1) : S0, BK = I.P ? V.pad(d.block, 0) : d.block;
  if (I.P) for (let i = 0; i < N; i++) if (I.tiles[i] === TILE.VOID && !d.outland) SNW[i] = 1; else if (V.out[i] > 1 && SNW[i]) SNW[i] = V.out[i];      // (the road out trodden, as inside; a map's empty rim is the country's ground too, or a bare strip ran straight through the snow, 462)
  const F = new Float32Array(N), T = new Float32Array(N), Pv = new Float32Array(N), K = new Float32Array(N);
  for (let i = 0; i < N; i++){ const v = SNW[i]; F[i] = v === 1 ? 1 : 0; T[i] = v === 2 ? 1 : 0; Pv[i] = v === 3 ? 1 : 0; }
  // what stands on the ground (hedges, fences, walls, buildings' feet: d.block) banks the snow against it
  if (BK) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; if (!SNW[i]) continue; let b = 0;
    for (let dy = -1; dy <= 1 && !b; dy++) for (let dx = -1; dx <= 1; dx++){ const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && BK[yy*W + xx]){ b = dx || dy ? .75 : 1; break; } } K[i] = b; }
  const tmp = new Float32Array(N); for (const Fq of [F, T, Pv, K]) for (let pass = 0; pass < 2; pass++){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ let a = 0, n = 0; for (let dx = -1; dx <= 1; dx++){ const xx = x + dx; if (xx < 0 || xx >= W) continue; a += Fq[y*W + xx]; n++; } tmp[y*W + x] = a/n; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ let a = 0, n = 0; for (let dy = -1; dy <= 1; dy++){ const yy = y + dy; if (yy < 0 || yy >= H) continue; a += tmp[yy*W + x]; n++; } Fq[y*W + x] = a/n; } }
  // how near what stands (a wall, a hedge, a building's foot): the snow banks there; and where there is any snow at all
  const Nr = new Float32Array(N), A = new Uint8Array(N); for (let i = 0; i < N; i++) Nr[i] = Math.max(Math.max(0, (2 - I.wd[i])/2), K[i]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ let a = 0; for (let dy = -1; dy <= 1 && !a; dy++) for (let dx = -1; dx <= 1; dx++){ const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && SNW[yy*W + xx]){ a = 1; break; } } A[y*W + x] = a; }
  return I.snowFs = {F, T, P: Pv, K, N: Nr, A}; }
/* the snow a map's ground is painted with now (view/snowlie.js snowNow, set by view/world.js): {lv, slush, key} or null;
   a place's own snow lies whatever is set (lv 1) */
const SNOWST = new WeakMap(), OWN_KEY = 41;
export function setGroundSnow(d, st){ if (!d) return; if (st) SNOWST.set(d, st); else SNOWST.delete(d); }
const ownSnow = d => !!(d.snow || (LOOKS.get(d) || {}).snow);
/* how much snow lies on this map's ground now, 0 to 1 */
export function groundSnowLv(d){ const st = SNOWST.get(d); return st ? st.lv : ownSnow(d) ? 1 : 0; }
export function groundSnowKey(d){ const st = SNOWST.get(d); return st ? st.key : ownSnow(d) ? OWN_KEY : 0; }
function curSnow(I){ const st = SNOWST.get(I.d) || (I.snowOwn ? {lv: 1, slush: 0, key: OWN_KEY} : null); if (!st) return null; const Fs = snowFields(I); return {lv: st.lv, slush: st.slush, key: st.key, F: Fs.F, T: Fs.T, P: Fs.P, N: Fs.N, A: Fs.A}; }
function water(I, wc, wr, X, Y, shallow){
  const s = I.seed, B = B4[(Y & 3)*4 + (X & 3)];
  if (shallow){ vor(wc*1.6, wr*1.6, s + 91);
    // stepping stones (iq-m5-146: stood up out of the water, not pasted on it): a wet dark rim, the top lit on its upper
    // left and shaded on its lower right; white water breaking just below each, where the stream runs past it
    if (V2 - V1 > .16 && V1 < .3){ if (V1 > .25) return PEB[0]; const lt = -VOX - VOY; return lt > .04 ? PEB[2] : lt < -.1 ? PEB[0] : PEB[1]; }
    vor(wc*1.6, (wr - .2)*1.6, s + 91); if (V2 - V1 > .16 && V1 < .3 && h2(X, Y, s + 92) < .7) return V1 < .2 ? SHALLOW[4] : SHALLOW[3];
    vor(wc*1.6, wr*1.6, s + 91);
    const t = .45 + (L(F_WAT) - .5)*.5 + B*.3; if (Math.sin((wc + wr)*7 + L(F_WAT)*8) > .88 && vn(wc*2, wr*2, s + 93) > .5 && h2(X, Y, s + 94) < .6) return SHALLOW[4];
    return SHALLOW[Math.max(0, Math.min(3, Math.floor(t*4)))]; }
  const t = .5 + (L(F_WAT) - .5)*.6 + (vn(wc*1.5, wr*1.5, s + 96) - .5)*.3 + B*.25;
  // glints: short level streaks (the light on ripples), broken up
  if (Math.sin((wc + wr)*6.5 + L(F_WAT)*9) > .9 && vn(wc*1.8, wr*1.8, s + 97) > .58 && h2(X, Y, s + 98) < .75) return WATER[5];
  if (h2(X, Y, s + 99) < .004 && !I.d.mere) return WATER[6];      /* (the mere's own light moves: view/lakeseat.js) */
  return WATER[Math.max(0, Math.min(4, Math.floor(t*5)))];
}

/* ------------------------------------------------------------------ decks and quays over water (iq-m5-143)
   The user (7 Nov): "Gullhaven's jetty and Reedmarsh look poorly and unrealistically built". A boardwalk, a jetty or a
   house's platform over the water stands on piles, its deck a hand above the water; a quay is a wall of dressed stone.
   Painted into the water just below the edge it meets (the faces that look towards the eye: the deck up-left or
   up-right of the water), so it costs nothing a frame: the deck's lit lip, the face of its edge board (in shade where it
   looks away from the sun), a post every pace going down into the water with its ripple, and the deck's shadow on the
   water under it. A quay's face is coursed stone with a weed line. Off with EDGES.on = false. */
export const EDGES = {on: true, face: 3, piles: 9, shade: 10, quay: 5};
const deckKind = m => m === M_PLANK ? 1 : m === M_STONE || m === M_FLAG || m === M_COBBLE || m === M_RING ? 2 : -1;
const PILE = ramp(['#6a4c34', '#4e3624', '#3a281c', '#2a1d16']), QUAYS = ramp(['#9a968a', '#7e7a70', '#625f58', '#4a4844']), WEED = P('#3e5a3a');
function deckFace(I, c, r, fu, fv, dW, dN, col){
  // which edge is straight above this pixel (the deck up-left across the west edge, or up-right across the north edge)
  const west = fu <= fv, kind = west ? dW : dN; if (kind < 0) return col;
  const d = (west ? fu : fv)*16, t = west ? fv - fu : fu - fv, lit = west ? .66 : .86, along = west ? c*7 + r*131 + t : r*7 + c*131 + t, s = I.seed;
  if (kind === 2){ const H = EDGES.quay;
    if (d < 1) return scale(QUAYS[0], lit + .1);
    if (d < H){ const row = Math.floor(d/2.5), bw = 1.1 + h2(row, Math.floor(along), s + 301)*.5, u = (along + row*.47)/bw, fr = u - Math.floor(u);
      if (fr < .06 || (d % 2.5) < .5) return scale(QUAYS[3], lit); return scale(QUAYS[1 + Math.floor(h2(Math.floor(u), row, s + 302)*2)], lit); }
    if (d < H + 1) return mix(scale(col, .7), WEED, .55);
    if (d < H + EDGES.shade*.6) return scale(col, .72 + (d - H)/(EDGES.shade*.6)*.22);
    return col; }
  const T = PLANK[Math.floor(h2(Math.floor(along*.5), 7, s + 303)*3)];
  if (d < 1) return scale(T[0], lit + .12);                                // the deck's lip, catching the light
  if (d < EDGES.face) return scale(d < 2 ? T[1] : T[2], lit*.86);          // the edge board
  const pp = along - Math.floor(along), post = pp < .14 || (h2(Math.floor(along), 9, s + 304) < .45 && Math.abs(pp - .55) < .07);
  if (post && d < EDGES.piles){ const k = (d - EDGES.face)/(EDGES.piles - EDGES.face), sh = pp < .07 || (pp > .5 && pp < .55) ? 0 : 1;
    if (d > EDGES.piles - 1.2) return mix(col, WATER[5], .4);             // the ripple round the post
    return mix(scale(PILE[Math.min(3, sh + Math.floor(k*2))], lit + .1), col, k*.35); }
  if (d < EDGES.shade) return scale(col, .62 + (d - EDGES.face)/(EDGES.shade - EDGES.face)*.34);      // the deck's shadow on the water
  return col;
}
/* ------------------------------------------------------------------ a town's waterside (iq-m5-195)
   The lushness pass (agreed 2 Nov): depth at every water's edge in towns. Where a town's water meets something built (a
   map with d.waterside, view/citymap.js), the face that looks towards the eye hangs down into the water below the edge,
   by its kind (WSIDE.kind):
   1 a timber wharf, jetty or deck on piles: the lit lip, the edge board, fenders standing down it, the dark under the
     deck with the piles going down into the water, cross-braced between, a ladder now and then, weed at the waterline;
   2 a stone quay, embankment or mole: the coping with its lit top and its nose, coursed blocks in a running bond, an
     iron ring here and there, a flight of steps cut into it now and then going down into the water, the wet line and a
     green weed band above the waterline;
   3 a wall's foot in the water (a town wall, a building against the river): coursed stone, damp and weed at the foot;
   4 a house on stilts (the fen): the dark under its floor and the stilts down into the water.
   Below the face the water holds its reflection (the face mirrored, darkened and broken by ripples), the face's shadow,
   and a pale line where it laps at the foot (view/waterlap.js moves a lap along it each frame). Where the built edge
   looks away from the eye (the water beyond it, up the screen), the edge's arris catches the light and the water laps
   pale along it. The water stands one metre down whatever is built (460, the user, 29 Dec: "id expect some stilts for the
   wooden walkways or something"), so a wharf, a quay and a house's stilts beside each other meet it on one line; the face
   hangs plumb over as many cells of water as it needs (upTo). A town's soft banks (grass and earth meeting water) take a scene's cut banks (bankAt) from their own
   distance field, kept off what is built. Baked with the ground, so it costs nothing a frame. Off with WSIDE.on. */
export const WSIDE = {on: true, quay: 14, wall: 14, piles: 14, board: 4, stilt: 14, steps: 9, ladder: 7, ring: .3, refl: .8, lap: 1.2};
const IRON = ramp(['#6e6a6a', '#4a4646', '#2e2a2c']), QF = ramp(['#c4bcaa', '#aaa290', '#908878', '#746d62', '#544f48']), WETQ = ramp(['#5a5850', '#46443e', '#36352f']), ALGAE = ramp(['#4e6a3a', '#3e5a32', '#2e4628']);
const wsH = k => k === 1 ? WSIDE.piles : k === 2 ? WSIDE.quay : k === 3 ? WSIDE.wall : WSIDE.stilt;
/* what a built edge's face shows at a pixel: al along the edge (in cells), d pixels below its edge, ln the edge's line
   (for the hashes), lit by the face's side; -1 below the face (the water) */
function faceAt(kind, al, d, ln, lit, s, col){
  const H = wsH(kind), k = Math.floor(al), t = al - k;
  if (d >= H) return -1;
  if (kind === 2 || kind === 3){
    const coping = kind === 2 ? 2.2 : 0;
    // a flight of steps built out from the quay's face, going down along it to the water: each tread lit, the flight's
    // own side below it; above a tread the face behind
    if (kind === 2 && h2(k, ln, s + 313) < 1/WSIDE.steps && t > .08 && t < .92){ const n = 4, j = Math.floor((t - .08)/.84*n), tk = 1 + j*(H - 2)/n;
      if (d >= tk){ if (d < tk + 1.2) return scale(QF[0], lit + .16);              // a tread, lit
        if (d < tk + 2) return scale(QF[3], lit);                                   // the shadow under its nose
        if (d > H - 2) return mix(scale(WETQ[1], lit), ALGAE[1], .4);               // the bottom of the flight wet and green
        const u = (t - .08)/.84*n*1.6; return u - Math.floor(u) < .12 ? scale(QF[4], lit) : scale(QF[1], lit + .06); }      // the flight's side, its blocks
      if (Math.abs(t - .08 - (j + 1)*.84/n) < .03) return scale(QF[4], lit*.9); }   // the riser's edge
    if (d < 1 && kind === 2) return scale(QF[0], lit + .22);                          // the coping's lit top
    if (d < coping){ const u = al*2.2 + ln*.37; return u - Math.floor(u) < .07 ? scale(QF[3], lit) : scale(QF[1], lit); }      // its nose, a joint now and then
    if (kind === 2 && d < coping + 1) return scale(QF[4], lit*.85);                   // the nose's shadow on the face
    // an iron ring set in the face, on its staple
    if (kind === 2 && h2(k, ln, s + 311) < WSIDE.ring){ const dx = (t - .5)*16, dy = d - H*.42, rr = Math.hypot(dx, dy*1.25);
      if (rr > 1.15 && rr < 2.2) return scale(IRON[dy < 0 ? 0 : 1], lit + .1);
      if (Math.abs(dx) < .6 && dy > -3.2 && dy < -1.6) return IRON[2];
      if (Math.abs(dx) < .7 && dy > 2 && d < H - 1.5 && h2(k, ln, s + 312) < .6) return mix(scale(QUAYS[2], lit), P('#6a4a34'), .35); }      // rust run down from it
    const dd = d - coping, row = Math.floor(dd/4), bw = .4 + h2(row, k, s + 301)*.22, u = (al + row*.47 + ln*.13)/bw, fr = u - Math.floor(u), bt = h2(Math.floor(u), row + ln*3, s + 302);
    const joint = fr < .06 || dd - row*4 < .9;
    let c0 = joint ? scale(QF[4], lit*.82) : scale(QF[1 + Math.floor(bt*2.4)], lit*(kind === 3 ? .92 : 1));
    if (!joint && dd - row*4 < 1.9) c0 = scale(c0, 1.09);               // a block's worn upper corner catching the light
    if (d > H - 4.2 + vn(al*3.1, ln*1.7, s + 324)*1.6){ const w = vn(al*5, ln*1.3, s + 314); c0 = mix(scale(c0, .62), ALGAE[w > .55 ? 0 : 1], .3 + (d - (H - 4.2))*.09); }      // the wet band, weed in it
    if (d > H - 1.1) c0 = mix(scale(WETQ[2], lit), ALGAE[2], .55);                    // the waterline
    else if (d > H - 7 && vn(al*9, d*.4, s + 316) > .7) c0 = mix(c0, ALGAE[1], .34);      // weed reaching up the joints
    return c0; }
  if (kind === 4) return underDeck(al*2, k, ln, d, 0, H, lit, s, col, .11);      // the stilts under a house in the fen, two to a pace
  // 1: a timber wharf on piles
  const T = PLANK[Math.floor(h2(Math.floor(al*2.2), ln, s + 303)*3)], B = WSIDE.board;
  // a ladder down to the water now and then
  if (h2(k, ln, s + 317) < 1/WSIDE.ladder){ const x = (t - .5)*16; if (Math.abs(Math.abs(x) - 2.4) < .6) return d > H - 3 ? mix(scale(PILE[1], lit), ALGAE[1], .5) : scale(PILE[0], lit + .3); if (Math.abs(x) < 2.2 && d > B && (d % 3) < .9) return scale(PILE[0], lit + .22); }
  if (d < 1) return scale(T[0], lit + .16);                                           // the planks' cut ends, catching the light
  if (d < 2) return (al*5.3 % 1) < .16 ? scale(PILE[2], lit) : scale(T[1], lit*.8);      // a dark gap between them
  if (d < B) return scale(d < 3 ? PILE[0] : PILE[1], lit + (d < 3 ? .12 : 0));      // the edge beam they lie on
  return underDeck(al, k, ln, d, B, H, lit, s, col, .1); }
/* what stands under a deck d pixels below its edge, from the beam at B down to the water at H: a round pile every pace
   (u along the edge in paces, w half a pile's width), lit up its left side, dark, wet and weedy towards the water; its
   fellow of the pair at the back, further in the dark; a brace across between most; between them the pool in the deck's
   shade, a little paler where the light comes in low */
function underDeck(u, k, ln, d, B, H, lit, s, col, w){
  const j = Math.floor(u + .5), x = u - j + (h2(j, ln, s + 304) - .5)*.08, top = d - B;
  if (Math.abs(x) < w){ const sh = x < -w*.35 ? 0 : x < w*.4 ? 1 : 2, c = scale(PILE[sh], lit + (sh ? .16 : .4));
    if (top < 1.2) return scale(c, .6);                                              // in the beam's own shade
    return d > H - 1.6 ? mix(scale(PILE[2], lit), ALGAE[2], .55) : d > H - 5 ? mix(scale(c, .62), ALGAE[1], .4 + (h2(j, Math.floor(d), s + 325) < .4 ? .25 : 0)) : c; }
  const q = u - Math.floor(u), span = (d - B - 1.5)/Math.max(1, H - B - 4.5);      // (how far down the braces' reach)
  if (span > -.1 && span < 1.05 && h2(Math.floor(u), ln, s + 315) < .8){ const n = h2(Math.floor(u), ln, s + 319), a = n < .5 ? q : 1 - q;
    if (Math.abs(a - span)*(H - B - 4.5) < .8 || n > .7 && Math.abs(1 - a - span)*(H - B - 4.5) < .8) return scale(PILE[1], lit*.98); }
  const xb = u + .34 - Math.floor(u + .84); if (Math.abs(xb) < w*.7 && d < H - 3) return scale(PILE[3], lit*.9);      // the back pile, its foot further in
  const f = top/(H - B); return d > H - 3.4 ? scale(col, .46 + f*.2) : scale(P('#171420'), .9 + f*.5); }
/* the built edge straight up the screen from water pixel (fu, fv) of cell (c, r), over open water only, no more than max
   pixels off: its kind, the side its face is on, how far below it the pixel lies, and where along it. Null with none */
const UP = {kind: 0, west: false, d: 0, al: 0, ln: 0};
function upTo(I, c, r, fu, fv, max, kindAt){
  let t = 0; for (let n = 0; n < 6; n++){ const west = fu <= fv, q = west ? fu : fv; t += q; if (t*16 > max) return null;
    const x = west ? c - 1 : c, y = west ? r : r - 1, k = kindAt(x, y);
    if (k >= 0){ UP.kind = k; UP.west = west; UP.d = t*16; UP.al = west ? r + fv - q : c + fu - q; UP.ln = west ? c : r; return UP; }
    const j = at(I, x, y); if (j < 0 || I.tiles[j] !== TILE.WATER || I.ws && I.ws.span && I.ws.span[j]) return null;      // (soft ground or a bridge first)
    if (west){ fv -= q; fu = 1; } else { fu -= q; fv = 1; } c = x; r = y; }
  return null; }
const DEEP = 14*1.85;      // (the tallest face and its reflection)
/* a water pixel below a built edge E (upTo): the face, then the reflection, the shadow and the lap at its foot. al is read
   straight up the screen to the edge, so the face hangs plumb: its joints, posts and ladders stand upright */
function townFace(I, E, col, Y){
  const {kind, west, d, al, ln} = E, s = I.seed, lit = west ? .8 : .96, H = wsH(kind);
  const F = faceAt(kind, al, d, ln, lit, s, col); if (F >= 0) return F;
  const dd = d - H, R = H*WSIDE.refl;
  let out = col;
  if (dd < R){ const rip = Math.sin(dd*1.9 + al*7.3)*.05 + (vn(al*4, dd*.6, s + 321) - .5)*.06, m = faceAt(kind, al + rip, H - 1 - dd*1.15, ln, lit, s, col);      // the face mirrored, broken by ripples
    if (m >= 0 && (Y + Math.floor(al*3)) % 3) out = mix(scale(col, .84), scale(m, .78), .42*(1 - dd/R)); }
  out = scale(out, (west ? .7 : .8) + Math.min(1, dd/(H*.9))*(west ? .3 : .2));      // the face's shadow on the water
  if (dd < WSIDE.lap && vn(al*6, ln, s + 322) > .25) out = mix(out, SHALLOW[4], .5 - dd*.25);      // the lap at its foot
  // a submerged step under a flight going down
  if (kind === 2 && dd < 3.5 && h2(Math.floor(al), ln, s + 313) < 1/WSIDE.steps){ const t = al - Math.floor(al); if (t > .55 && t < .9) out = mix(out, QUAYS[1], .25 - dd*.06); }
  return out; }
/* the town's edge kind of cell j beside water: 1 timber, 2 stone, 3 a wall, 4 a stilted house; -1 nothing built (soft
   ground, water, a bridge, which draws its own) */
function edgeKind(I, j){ const ws = I.ws; if (ws.span && ws.span[j]) return -1; const t = I.tiles[j];
  if (t === TILE.WATER) return -1; if (t === TILE.FLOOR || t === TILE.STAIRS || t === TILE.GATE) return deckKind(matOf(I, j));
  return ws.stilt ? 4 : 3; }
/* a town's built water edges, for the lap each frame (view/waterlap.js) and the policing: [c, r, side, H, kind], side 0
   the face of what stands west of water cell (c, r), 1 north of it (the face hangs H pixels into the water), 2 the edge
   to its east, 3 to its south (turned away: the lap runs along the edge itself); cached per map */
const EDGE_LIST = new WeakMap();
export function waterEdges(d){
  let L = EDGE_LIST.get(d); if (L) return L; L = []; EDGE_LIST.set(d, L);
  if (!WSIDE.on || !d.waterside || !d.fk) return L; const I = info(d), W = d.W, H = d.H, kindAt = (c, r) => c >= 0 && r >= 0 && c < W && r < H ? edgeKind(I, at(I, c, r)) : -1;
  for (let i = 0; i < W*H; i++){ if (d.tiles[i] !== TILE.WATER) continue; const c = i % W, r = (i / W) | 0;
    const kW = kindAt(c - 1, r), kN = kindAt(c, r - 1), kE = kindAt(c + 1, r), kS = kindAt(c, r + 1);
    if (kW >= 0) L.push([c, r, 0, wsH(kW), kW]); if (kN >= 0) L.push([c, r, 1, wsH(kN), kN]); if (kE >= 0) L.push([c, r, 2, 0, kE]); if (kS >= 0) L.push([c, r, 3, 0, kS]); }
  return L; }
/* how each side of a town's water meets what is beside it, for the policing (tools/police/water191.mjs): [c, r, side
   (0 west, 1 north, 2 east, 3 south), as]: 'face' (a built edge's face hangs into the water), 'away' (a built edge turned
   from the eye: its arris and the lap), 'bank' (a soft bank's relief from its field), 'junction' (soft ground where a
   built edge meets it: the soft edge only), 'bridge' (a bridge's own art), 'bare' (nothing drawn: a flat edge) */
export function waterSides(d){
  const out = []; if (!d.waterside || !d.fk) return out; const I = info(d), W = d.W, H = d.H, span = I.ws && d.waterside.span;
  if (!I.ws) return out;
  const soft = j => d.tiles[j] === TILE.FLOOR && (d.fk[j] === M_GRASS || d.fk[j] === M_SAND);
  for (let i = 0; i < W*H; i++){ if (d.tiles[i] !== TILE.WATER) continue; const c = i % W, r = (i / W) | 0;
    let built = false; for (let dy = -1; dy <= 1 && !built; dy++) for (let dx = -1; dx <= 1; dx++){ const x = c + dx, y = r + dy; if ((dx || dy) && x >= 0 && y >= 0 && x < W && y < H && (edgeKind(I, at(I, x, y)) >= 0 || span && span[y*W + x])){ built = true; break; } }
    [[c - 1, r], [c, r - 1], [c + 1, r], [c, r + 1]].forEach(([x, y], side) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const j = y*W + x; if (d.tiles[j] === TILE.WATER) return;
      const k = edgeKind(I, at(I, x, y)), as = span && span[j] ? 'bridge' : k >= 0 ? (side < 2 ? 'face' : 'away') : soft(j) ? (I.wdist && !built ? 'bank' : 'junction') : 'bare';
      out.push([c, r, side, as]); }); }
  return out; }
/* where the water meets a soft bank, as the ground draws it (iq-m5-209, the user's answer (8) of 11 Nov: "water laps
   gently at soft banks"): points along the drawn waterline of every soft bank (earth, grass, reeds, shingle, sand) in a
   town or a road scene, for the lap each frame (view/waterlap.js bankLap). A town's and a scene pool's banks follow their
   own distance field with its wobble (the same e as the ground's), a scene river's its course; the cut face's foot on the
   side that looks to the eye (side -1), the lit edge across the water (side 1). Never where something built meets the
   water (a quay, a deck, a wall: those have their faces and their own lap, waterEdges), never under a roof, never by a
   ford or where the road wades. [wx, wy, nx, ny, side, k]: the point in cells, the way up the bank (towards the land),
   and a hash for its phase; about four to a cell's side, worked out once per map. `past`: a town's banks beyond its edge (427). */
const BANK_LINE = new WeakMap();
const wsBuilt = (I, i) => { if (!I.ws || I.tiles[i] !== TILE.WATER) return false; const W = I.W, H = I.H, c = i % W, r = (i / W) | 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const x = c + dx, y = r + dy; if ((dx || dy) && x >= 0 && y >= 0 && x < W && y < H && (edgeKind(I, y*W + x) >= 0 || I.ws.span && I.ws.span[y*W + x])) return true; } return false; };
export function bankLine(d){
  let L = BANK_LINE.get(d); if (L) return L; L = []; BANK_LINE.set(d, L);
  L.past = [];
  if (!d || !d.tiles || !d.W) return L; const I = info(d), P = I.P, W = I.W, H = I.H, s = I.seed, sky = I.sky;
  const ok = (wc, wr, wet) => { const c = Math.floor(wc) + P, r = Math.floor(wr) + P; if (c < 0 || r < 0 || c >= W || r >= H) return false; const i = r*W + c, m = matOf(I, i);
    if (m === M_FORD || I.ford && I.ford[i]) return false; if (sky && !sky[i] && m !== M_WATER) return false;
    return wet ? m === M_WATER || m === M_GRASS || m === M_SAND : SOFT[m] && m !== M_PLANK; };
  if (I.wdist && I.fk){
    const eAt = (x, y) => field(I, I.wdist, x, y) + (vn(x*1.3, y*1.3, s + 161) - .5)*(I.ws || I.dryOf ? .5 : .85) + (vn(x*3.1, y*3.1, s + 162) - .5)*.16;
    const sideAt = (x, y) => field(I, I.wdist, x + .3, y) - field(I, I.wdist, x - .3, y) + field(I, I.wdist, x, y + .3) - field(I, I.wdist, x, y - .3) < 0 ? -1 : 1;
    const soft = j => I.tiles[j] === TILE.FLOOR && (I.fk[j] === M_GRASS || I.fk[j] === M_SAND) && !(I.ws && I.ws.span && I.ws.span[j]);
    const N4 = [[-1, 0], [0, -1], [1, 0], [0, 1]];
    for (let i = 0; i < W*H; i++){ if (I.tiles[i] !== TILE.WATER) continue; const c = i % W, r = (i / W) | 0;
      if (!N4.some(([dx, dy]) => { const x = c + dx, y = r + dy; return x >= 0 && y >= 0 && x < W && y < H && soft(y*W + x); }) || wsBuilt(I, i)) continue;      // (a soft bank beside it, nothing built about it)
      for (const [dx, dy] of N4){ const x = c + dx, y = r + dy; if (x < 0 || y < 0 || x >= W || y >= H || !soft(y*W + x)) continue;
        for (const t of [.125, .375, .625, .875]){ const ex = (dx ? c + .5 + dx*.5 : c + t) - P, ey = (dy ? r + .5 + dy*.5 : r + t) - P, side = sideAt(ex, ey), tg = side < 0 ? -(BANK.face + .015) : -.035;
          let a = -.9, ga = eAt(ex + dx*a, ey + dy*a) - tg; if (ga >= 0) continue; let b = null;
          for (let k = 1; k <= 9; k++){ const q = -.9 + k*.2, gq = eAt(ex + dx*q, ey + dy*q) - tg; if (gq >= 0){ b = q; break; } a = q; }
          if (b == null) continue;
          for (let k = 0; k < 6; k++){ const m = (a + b)/2; if (eAt(ex + dx*m, ey + dy*m) - tg < 0) a = m; else b = m; }
          const px = ex + dx*a, py = ey + dy*a, e0 = field(I, I.wdist, px, py); if (Math.abs(e0) > 1.5 || !ok(px, py, true)) continue;
          const pc = Math.floor(px) + P, pr = Math.floor(py) + P; if (pc >= 0 && pr >= 0 && pc < W && pr < H && wsBuilt(I, pr*W + pc)) continue;
          (P && (px < 0 || py < 0 || px >= d.W || py >= d.H) && d.outland ? L.past : L).push([px, py, dx, dy, side, h2(c*4 + Math.round(t*8), r*4 + dx + 2*dy, s + 209)]); } } } }
  else if (I.stream){ const St = I.stream, Ln = I.line;
    for (let wr = .125 - P; wr < H - P; wr += .25){ const a = (wr - .5)*St.f + St.ph, cx = St.x0 + Math.sin(a)*St.amp, sl = Math.cos(a)*St.amp*St.f, k = Math.sqrt(1 + sl*sl);
      streamAt(St, cx, wr, s); const hw = STRHW;
      for (const side of [-1, 1]){ const wc = cx + side*(hw - (side < 0 ? BANK.face : 0) - .02)*k; if (!ok(wc, wr, false)) continue;
        if (Ln){ roadAt(Ln, wc, wr, s); if (Math.abs(ROADS) < ROADHW + .6) continue; }
        L.push([wc, wr, side/k, -side*sl/k, side, h2(Math.round(wr*4), side + 5, s + 211)]); } } }
  return L; }
/* a scene's river banks (iq-m5-146, the user, 7 Nov: the river's banks were flat edges): the light comes from the upper
   left, so the bank on the water's west side shows its cut face to the eye: earth in the shade, roots and stones in it,
   darker down to a wet line where it meets the water, and the bank's shadow lying on the water beside it; the east bank's
   face is turned away, its lip catching the light, a thin bright line of wet where the water laps it. Gravel and the odd
   stone at the edge on both sides; the water darker towards its deep middle. where: 1 a water pixel, 2 a land pixel at
   the edge; side: -1 west, 1 east; e: cells from the water's edge (< 0 in the water) */
const BANK = {face: .32, wet: .07, shadow: .5, lip: .08, gravel: .16, deep: 1.6};
function bankAt(I, col, where, side, e, wc, wr, X, Y){
  const s = I.seed, B = B4[(Y & 3)*4 + (X & 3)];
  if (where === 1){ const d = -e;
    if (side < 0 && d < BANK.face){ const t = d/BANK.face;      // the cut face: lit a little at its top, dark at its foot
      if (I.pave) return I.pave.lip(I, t, wc, wr, X, Y);      // (a laid floor's pool has a kerb of its own stone)
      vor(wc*5.2, wr*5.2, s + 151); if (V1 < .2 && V2 - V1 > .1) return PEB[V1 < .1 && (-VOX - VOY) > 0 ? 1 : 0];      // stones in the face
      if (h2(X, Y, s + 152) < .05) return DIRT[0];                                                                  // a root, a crack
      if (t > 1 - BANK.wet/BANK.face) return mix(DIRT[0], WATER[1], .35);                                          // the wet line
      return DIRT[Math.max(0, Math.min(3, Math.floor((1 - t)*3.2 + B*.8 + (vn(wc*3, wr*3, s + 153) - .5)*.8)))]; }
    if (side < 0 && d < BANK.face + BANK.shadow) return scale(col, .72 + Math.min(1, (d - BANK.face)/BANK.shadow)*.28 + B*.04);      // the bank's shadow on the water
    if (side > 0 && d < BANK.wet && vn(wc*4, wr*4, s + 154) > .3) return SHALLOW[4];      // the lit side's wet line, lapping
    if (side > 0 && d < .28 && !I.pave){ vor(wc*4.6, wr*4.6, s + 155); if (V1 < .14 && V2 - V1 > .12) return PEB[V1 < .07 ? 1 : 0]; }      // stones in the shallows
    if (I.d.mere){ const k = Math.max(0, 1 - d/3.3); return mix(col, SHALLOW[k > .6 + B*.2 ? 2 : 1], Math.round((k*.75 + B*.1)*6)/6); }      // (a lake pales over its shallows)
    const k = Math.min(1, Math.max(0, (d - .2)/BANK.deep)); return k > .02 ? scale(col, 1 - k*.2 + B*.03) : col; }      // deeper in the middle
  // the edge on land: the lit lip of the east bank, the turf's dark edge over the west one's face, gravel at the water's edge
  if (side > 0 && e < BANK.lip) return scale(col, 1.2);
  if (side < 0 && e < BANK.lip*.7) return scale(col, .72);
  if (e < BANK.gravel && !I.pave){ vor(wc*6, wr*6, s + 156); if (V1 < .17 && V2 - V1 > .08 && vn(wc*1.4, wr*1.4, s + 157) > .4) return PEB[V1 < .08 && (-VOX - VOY) > 0 ? 2 : 1]; }
  return col; }

/* ------------------------------------------------------------------ chunks */
/* a small least-recently-used store with a pixel budget; drop(entry) frees what it holds */
/* (iq-m5-325: each entry stamped when last used, LRU_CLOCK.t, so ground not drawn for a while is let go, trimIdle) */
class Lru { constructor(budget, stat){ this.map = new Map(); this.px = 0; this.budget = budget; this.stat = stat; }
  get(k){ const e = this.map.get(k); if (e){ this.map.delete(k); this.map.set(k, e); e._t = LRU_CLOCK.t; } return e; }
  set(k, e, px, drop){ const o = this.map.get(k); if (o){ this.px -= o._px; this.map.delete(k); if (o !== e && o._drop) o._drop(o); }
    e._px = px; e._drop = drop; e._t = LRU_CLOCK.t; this.map.set(k, e); this.px += px;
    for (const [k2, e2] of this.map){ if (this.px <= this.budget() || k2 === k || lruFresh(e2._t)) break; this.map.delete(k2); this.px -= e2._px; if (e2._drop) e2._drop(e2); }
    STATS[this.stat] = this.px; }
  trimIdle(age){ const before = LRU_CLOCK.t - age; let px = 0;
    for (const [k, e] of this.map){ if (e._t >= before) break; this.map.delete(k); this.px -= e._px; px += e._px; if (e._drop) e._drop(e); }
    STATS[this.stat] = this.px; return px; } }
const BUF = new Lru(() => GROUND.bufPx + GROUND.ride, 'bufPx'), dropGround = e => { if (e.cv){ e.cv.width = 0; e.cv.height = 0; } e.px = null; };
export const CANVAS = new Lru(() => GROUND.cvPx, 'cvPx');
/* the ground not drawn in the last `age` seconds let go (view/memtrim.js, iq-m5-325): its painted pixels and stamped chunks */
export const trimGround = age => BUF.trimIdle(age) + CANVAS.trimIdle(age);
const IDS = new WeakMap(); let NEXT = 1; const idOf = d => { let k = IDS.get(d); if (!k){ k = NEXT++; IDS.set(d, k); } return k; };

/* what lies under a cobbled way's lost stones at cell (c, r): the soft ground nearest it */
function under(I, c, r){ for (const [x, y] of RING1){ const j = at(I, c + x, r + y); if (j < 0) continue; const m = matOf(I, j); if (m === M_GRASS || m === M_SAND) return m; } return I.ground === M_SAND ? M_SAND : M_GRASS; }
const RING1 = [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [-2, 0], [0, -2], [2, 0], [0, 2]];
/* one cell's pixels into buf (w wide), (bx, by) the top left of its 32x16 box in buf, (X0, Y0) the same on the iso plane */
let PROBE = null;
function paintCell(I, c, r, buf, w, h, bx, by, X0, Y0){
  const W = I.W, H = I.H, i = at(I, c, r), own = matOf(I, i); if (own < 0) return;
  // soft ground with other soft ground within reach of the warp: each pixel votes; else the cell is all its own
  let edge = false, wet = own === M_WATER, cob = own === M_COBBLE;
  if (SOFT[own]) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++){ const j = at(I, c + dx, r + dy); if (j < 0) continue; const m = matOf(I, j); if (m === M_WATER) wet = true; else if (m === M_COBBLE) cob = true; if (m >= 0 && m !== own && SOFT[m] && !(I.ws && (m === M_WATER || own === M_WATER) && (m === M_COBBLE || own === M_COBBLE))){ edge = true; if (wet || !I.cobF && !I.P) break; } }
  const stones = edge && cob && !wet && !!I.cobF;
  // the old flags breaking up into the grass (the Guild Quarter): flags and grass or earth within reach of each other
  let rag = false;
  if (I.ragged && (own === M_FLAG || own === M_GRASS || own === M_SAND)){ let fl = own === M_FLAG, gr = !fl;
    for (let dy = -1; dy <= 1 && !(fl && gr); dy++) for (let dx = -1; dx <= 1; dx++){ const j = at(I, c + dx, r + dy); if (j < 0) continue; const m = matOf(I, j); if (m === M_FLAG) fl = true; else if (m === M_GRASS || m === M_SAND) gr = true; }
    rag = fl && gr; }
  // the road: only cells near enough to it look
  let nearRoad = false; const Ln = I.line;
  if (Ln && (own === M_GRASS || own === M_SAND || edge)){ roadAt(Ln, c + .5, r + .5, I.seed); nearRoad = Math.abs(ROADS) < Ln.hw + 2.4; }
  const nearWalk = !!(I.walks && I.walks.near[i] && (own === M_GRASS || own === M_SAND));      // (a footpath across the grass, iq-m5-408)
  // the stream: its banks follow its winding middle rather than the cells
  let nearStream = false; const St = I.stream;
  if (St && own !== M_PLANK && SOFT[own]){ streamAt(St, c + .5, r + .5, I.seed); nearStream = Math.abs(STRS) < St.hw + 2.2; if (nearStream){ edge = true; if (Ln && !nearRoad){ roadAt(Ln, c + .5, r + .5, I.seed); nearRoad = Math.abs(ROADS) < Ln.hw + 2.4; } } }
  // a deck or a quay up against this water (iq-m5-143): its face shows, standing above the water on its piles
  let deckW = -1, deckN = -1; if (EDGES.on && own === M_WATER && I.fk && !I.ws){ deckW = c > -I.P ? deckKind(matOf(I, i - 1)) : -1; deckN = r > -I.P ? deckKind(matOf(I, i - W)) : -1;
    if (I.d.kind === 'scene'){ if (deckW !== 1 || !I.d.vessel) deckW = -1; if (deckN !== 1 || !I.d.vessel) deckN = -1; } }
  // a town's waterside (iq-m5-195): what is built about this water (west and north: its face shows; east and south: its
  // lit arris and the lap along it), or about this built cell (the water west or north of it: its arris catches the light)
  let kW = -1, kN = -1, kE = -1, kS = -1, arW = false, arN = false;
  if (I.ws){ if (own === M_WATER){ const k = (x, y) => { const j = at(I, x, y); return j < 0 ? -1 : edgeKind(I, j); }; kW = k(c - 1, r); kN = k(c, r - 1); kE = k(c + 1, r); kS = k(c, r + 1); }
    else if (deckKind(own) >= 0 && !(I.ws.span && I.ws.span[i])){ const wj = at(I, c - 1, r), nj = at(I, c, r - 1); arW = wj >= 0 && I.tiles[wj] === TILE.WATER; arN = nj >= 0 && I.tiles[nj] === TILE.WATER; } }
  // (460) a town's or a road scene's water with something built up the screen from it, near enough for its face or its reflection
  const laidKind = j => { const m = matOf(I, j); return m === M_STONE && I.d.reef ? -1 : deckKind(m); };      // (Gull Rock's reef is rock, never a quay)
  const inWs = !!I.ws, kindOf = (x, y) => { const j = at(I, x, y); if (j < 0) return -1; if (inWs) return edgeKind(I, j); const q = laidKind(j); return q === 1 && I.d.vessel ? -1 : q; };      // (a vessel's planks have her own sides, view/deckart.js, and a gangway no piles)
  let deep = false; if (own === M_WATER && (inWs || EDGES.on && I.fk && I.d.kind === 'scene')) for (let dy = 0; dy <= 2 && !deep; dy++) for (let dx = 0; dx <= 2; dx++) if ((dx || dy) && kindOf(c - dx, r - dy) >= 0){ deep = true; break; }
  // (a soft bank's relief only where nothing built is about: a quay or a deck has its own face)
  let built = false; if (I.ws){ if (deckKind(own) >= 0) built = true; else if (own === M_WATER) for (let dy = -1; dy <= 1 && !built; dy++) for (let dx = -1; dx <= 1; dx++){ const j = at(I, c + dx, r + dy); if ((dx || dy) && j >= 0 && (edgeKind(I, j) >= 0 || I.ws.span && I.ws.span[j])){ built = true; break; } } }
  else if (I.d.kind === 'scene' && I.fk && EDGES.on){ if (laidKind(i) >= 0) built = true; else if (own === M_WATER) for (let dy = -1; dy <= 1 && !built; dy++) for (let dx = -1; dx <= 1; dx++){ const j = at(I, c + dx, r + dy); if ((dx || dy) && j >= 0 && laidKind(j) >= 0){ built = true; break; } } }
  NEED.fill(0); corners(I, c, r, NEEDS[own]); if (I.cinder){ corners(I, c, r, STONE_F); corners(I, c, r, DIRT_F); } if (rag){ corners(I, c, r, STONE_F); corners(I, c, r, GRASS_F); corners(I, c, r, DIRT_F); }
  if (edge || nearRoad || nearWalk || I.land && own === M_STONE){ corners(I, c, r, GRASS_F); corners(I, c, r, DIRT_F); corners(I, c, r, WAT_F); corners(I, c, r, COB_F); }
  for (let n = 0; n < TINA.length; n++){ const k = TINA[n], px = k & 31, py = k >> 5, x = bx + px, y = by + py; if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const wc = c + TU[k], wr = r + TV[k], X = X0 + px, Y = Y0 + py; Q0 = QA[k]; Q1 = QB[k]; Q2 = QC[k]; Q3 = QD[k];
    let m = own, wear = 0; if (PROBE) AT.j = AT.a = AT.b = 0;
    if (edge){ m = softMat(I, own, wc, wr, wet); if (m === M_GRASS) wear = Math.min(1, WEAR*1.3);
      if (stones){ const q = stoneKept(I, wc, wr); if (q === 2 || q && m === M_COBBLE) m = M_COBBLE; else { if (m === M_COBBLE) m = under(I, c, r); if (m === M_GRASS) wear = Math.max(wear, Math.min(.75, NEARC*1.6)); } } }
    let bank = 0, bankE = 0, bankS = 0;      // (iq-m5-146: the cut bank, the lip, the bank's shadow on the water)
    if (I.wdist && !built && (m === M_WATER || m === M_GRASS || m === M_SAND)){ const e0 = field(I, I.wdist, wc, wr); if (e0 < 1.6 && e0 > (I.d.mere ? -3.4 : -1.6)){      // a pool's or a shore's edge, by its own distance field
      const e = e0 + (vn(wc*1.3, wr*1.3, I.seed + 161) - .5)*(I.ws || I.dryOf ? .5 : .85) + (vn(wc*3.1, wr*3.1, I.seed + 162) - .5)*.16 + (I.dryOf ? (vn(wc*6.2, wr*6.2, I.seed + 163) - .5)*.3 : 0);      // (a dungeon's pools a finer, more broken edge)
      if (e < 0){ m = M_WATER; bank = 1; } else { if (m === M_WATER) m = I.softN && I.softN[i] ? I.softN[i] - 1 : I.dryOf && I.dryOf[i] >= 0 ? I.dryOf[i] : I.pave ? M_STONE : I.ground; bank = e < .2 ? 2 : 0; }
      bankE = e; bankS = I.d.mere ? 1 : field(I, I.wdist, wc + .3, wr) - field(I, I.wdist, wc - .3, wr) + field(I, I.wdist, wc, wr + .3) - field(I, I.wdist, wc, wr - .3) < 0 ? -1 : 1; } }
    if (nearStream){ streamAt(St, wc, wr, I.seed); const a = Math.abs(STRS), fc = I.ford ? I.ford[at(I, Math.floor(wc), Math.floor(wr))] || 0 : 0;
      let onRoad = false; if (Ln){ roadAt(Ln, wc, wr, I.seed); onRoad = Math.abs(ROADS) < ROADHW; }
      bankS = STRS < 0 ? -1 : 1; bankE = a - STRHW;
      if (a < STRHW){ m = fc || onRoad && I.d.map === 'ford' ? M_FORD : M_WATER; bank = m === M_WATER ? 1 : 0; }      // (only a ford's road wades; a ferry's and a broken bridge's road meets deep water at its landing)
      else { if (m === M_WATER || m === M_FORD) m = I.ground; if (m === M_GRASS) wear = Math.max(wear, a < STRHW + .3 ? .55 : 0); bank = bankE < .2 && !(onRoad && I.d.map === 'ford') && !fc ? 2 : 0; } }
    let col = -1;
    if (rag){ const q = flagEdge(I, wc, wr, X, Y);
      if (q >= 0) col = q;
      else { if (m === M_FLAG) m = softMat(I, M_GRASS, wc, wr); if (m === M_GRASS) wear = Math.max(wear, q === -2 ? .25 : .5*(1 - flagFrac(I, wc, wr))); } }
    if (nearRoad && (m === M_GRASS || m === M_SAND)){ roadAt(Ln, wc, wr, I.seed); const a = Math.abs(ROADS);
      if (a < ROADHW) col = road(I, wc, wr, X, Y);
      else if (a < ROADHW + .55 && m === M_GRASS) wear = Math.max(wear, (1 - (a - ROADHW)/.55)*.7); }
    if (col < 0 && nearWalk && m === M_GRASS){ const e = walkIn(I.walks, wc, wr, I.seed);      // a footpath: packed earth, the grass creeping in at its edges in tufts, worn grass beside it
      if (e > 0){ const n = e < .3 ? vn(wc*2.4, wr*2.4, I.seed + 83)*.65 + h2(X, Y, I.seed + 84)*.35 : 1; if (n >= (1 - e/.3)*.95) col = dirt(I, wc, wr, X, Y, .06 + Math.min(.08, e*.06), 0); else wear = Math.max(wear, .8); }
      else if (e > -.6) wear = Math.max(wear, (1 + e/.6)*.7); }
    let slabbed = false;
    if (I.land && (m === M_STONE || m === M_SAND || m === M_GRASS)){ if (LAND.onSlab(I, wc, wr)){ slabbed = true; col = LAND.slab(I, wc, wr, X, Y); } else { if (m === M_STONE && I.land.slab) m = M_SAND; if (col >= 0) col = LAND.roadTone(I, col); } }      // (open country's ice and glass, its road's own earth, view/openland.js)
    if (col < 0 && I.cinder && (m === M_COBBLE || m === M_STONE || m === M_FLAG || m === M_SAND)){ col = m === M_COBBLE || m === M_STONE ? cinderCobble(I, wc, wr, X, Y) : m === M_FLAG ? cinderFlag(I, wc, wr, X, Y) : cinderDirt(I, wc, wr, X, Y); if (!I.sky || I.sky[i]) col = ashOver(I, col, wc, wr, X, Y); }      // (iq-m5-085; never ash drifted indoors)
    const laid = col >= 0;      // (a road, a path, an old floor: already its own)
    if (col < 0) switch (m){
      case M_GRASS: col = grass(I, wc, wr, X, Y, wear); if (I.north) col = northTone(col, NGRASS[I.north], .7); break;
      case M_SAND: col = dirt(I, wc, wr, X, Y, .16, 0); if (I.north){ col = northTone(col, NEARTH[I.north], .85); col = I.north === 'skerry' && I.wdist ? northShore(I, col, wc, wr, X, Y) : northWear(I, col, wc, wr, X, Y); } break;
      case M_STONE: col = I.pave ? I.pave.paint(I, i, wc, wr, X, Y) : stone(I, wc, wr, X, Y); break;      // (a built dungeon's own paving, view/paving.js)
      case M_FLAG: col = flag(I, wc, wr, X, Y); break;
      case M_PLANK: col = plank(I, wc, wr, X, Y); break;
      case M_COBBLE: col = cobble(I, wc, wr, X, Y); break;
      case M_RING: col = I.plaza ? ring(I, wc, wr, X, Y) : flag(I, wc, wr, X, Y); break;
      case M_WATER: col = water(I, wc, wr, X, Y, false); break;
      case M_FORD: col = water(I, wc, wr, X, Y, true); break;
      default: col = 0; }
    if (I.land && col && !slabbed && !laid){ if (m === M_GRASS || m === M_SAND) col = LAND.over(I, i, m, col, wc, wr, X, Y); else if (m === M_WATER) col = LAND.weedOn(I, col, wc, wr, X, Y); }
    if ((deckW >= 0 || deckN >= 0) && m === M_WATER && col) col = deckFace(I, c, r, TU[k], TV[k], deckW, deckN, col);
    if (!I.ws && deep && m === M_WATER && col){ const E = upTo(I, c, r, TU[k], TV[k], DEEP, kindOf); if (E) col = townFace(I, E, col, Y); }
    if (I.ws && col){ const fu = TU[k], fv = TV[k];
      if (own === M_WATER && m === M_WATER){
        if (deep){ const E = upTo(I, c, r, fu, fv, DEEP, kindOf); if (E) col = townFace(I, E, col, Y); }
        if ((kE >= 0 && fu > 1 - WSIDE.lap/16) || (kS >= 0 && fv > 1 - WSIDE.lap/16)) col = mix(col, SHALLOW[4], vn(wc*5, wr*5, I.seed + 323) > .3 ? .5 : .2); }      // the lap along an edge turned away
      else if ((arW && fu < 1/16) || (arN && fv < 1/16)) col = scale(col, 1.22);      // the arris of an edge turned away, catching the light
      else if ((arW && fu < 2/16) || (arN && fv < 2/16)) col = scale(col, .9); }
    if (bank && col) col = bankAt(I, col, bank, bankS, bankE, wc, wr, X, Y);
    if (m === M_FORD && nearStream && Ln){ const t = (Math.abs(ROADS) - (ROADHW - .4))/.55; if (t > 0 && t + B4[(Y & 3)*4 + (X & 3)]*.9 > .45) col = water(I, wc, wr, X, Y, false); }      // the ford's shallows run off into the deep at its sides, never a hard edge
    if (I.chalk && (m === M_SAND || m === M_COBBLE || m === M_STONE) && col && (!I.sky || I.sky[i])) col = m === M_SAND ? mix(col, CHALK, .5 + vn(X*.03, Y*.06, 611)*.2) : mix(col, CHALK, .1 + vn(X*.02, Y*.04, 612)*.24);      // the White Downs: chalk paths, chalk dust over the setts
    if (I.cinder && m === M_PLANK && col && (!I.sky || I.sky[i])) col = mix(scale(col, .7), TAR, .28);      // the Cinder Reach's bridge decks, weathered dark and tarred (iq-m5-085)
    if (I.cur && col && !slabbed && m !== M_WATER && m !== M_FORD && (!I.sky || I.sky[i])) { col = snowOver(I, I.cur, col, wc, wr, X, Y, i); if (I.land && I.land.land === 'frost') col = LAND.frost(I, col, wc, wr, X, Y); else if (I.pave && I.pave.F.over) col = I.pave.F.over(I, col, wc, wr, X, Y); }      // (never snow indoors, iq-m5-086; never on water)
    if (RELIEF.on && (m === M_GRASS || m === M_SAND) && !slabbed && col) col = scale(col, 1 + L(F_RL));
    if (I.d.wear && col && m !== M_WATER && m !== M_FORD) col = battleWorn(I, col, wc, wr, X, Y);      // a battlefield's trampled and burned ground, after the relief (its shading steps cell to cell, hidden on grass, plain on a smooth wash) (view/warfx.js wornOf)
    if (I.tint && col && m !== M_GRASS) col = mix(col, I.tintC, I.tint);      // the setting's own stone (iq-m5-067)
    buf[y*w + x] = col; if (PROBE){ const o = y*w + x; PROBE.m[o] = m + 1; PROBE.id[o] = AT.j ? 1 : AT.a || AT.b ? (h2(AT.a, AT.b, 77)*4294967290 | 2) >>> 0 : 0; } }
}
/* one cell of the ground again, by the same painter, into P's own small picture {px, m the ground under each pixel (one more
   than its number), id its stone (1 a joint, 0 no stones here), w, h, u0, v0} (view/blowmarks.js) */
export function probeCell(d, c, r, P){ const I0 = info(d), I = c < I0.cut ? I0 : info(d, true); I.cur = I === I0 && groundSnowKey(d) ? curSnow(I) : null; const X0 = (c - r)*16 - 16, Y0 = (c + r)*8; P.snow = !!I.cur; PROBE = P; paintCell(I, c, r, P.px, P.w, P.h, X0 - P.u0, Y0 - P.v0, X0, Y0); PROBE = null; }
/* a battlefield's wear (the war's field, view/warfx.js wornOf: d.wear trampled 0 to 1, d.burn burned 0 to 1): grass
   flattened and yellowed, then torn to mud with wet ruts where the companies stood and the host came on; burned ground grey
   with ash at its edge and black at its heart; broken up by the ground's own noise and dithered, never a flat wash */
const STRAW = pack(150, 136, 78), MUD = pack(96, 74, 50), MUDW = pack(66, 52, 40), ASHG = pack(112, 106, 100), CHAR = pack(38, 33, 30);
const grain = (x, y) => { let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h & 1023)/1024 - .5; };      /* (mixed: the top bits of the two products alone ran in blocks) */
function battleWorn(I, col, wc, wr, X, Y){
  const dt = B4[(Y & 3)*4 + (X & 3)], n2 = grain(X >> 1, Y >> 1);      /* (the broad noise is in the fields themselves, view/warfx.js: only a fine grain here, so the bake stays quick) */
  const u = (X + 16.5)/16, v = (Y + .5)/8, cc = (u + v)/2, rr = (v - u)/2;      /* (where this pixel is on the ground, from its own place on the screen: a cell paints past its edges, so its own wc, wr would step there) */
  const w = field(I, I.d.wear, cc, rr) + n2*.15, b = field(I, I.d.burn, cc, rr) + n2*.18;
  if (w > .12) col = mix(col, STRAW, Math.min(.7, (w - .12)*1.6));
  if (w > .5 + dt*.18) col = mix(col, n2 > .1 ? MUDW : MUD, Math.min(.72, (w - .5)*2.4));
  if (b > .2 + dt*.15) col = mix(col, b > .62 ? CHAR : ASHG, Math.min(.9, (b - .2)*2.2));
  return col; }
/* the painted ground of cells [c0, c0 + CH) x [r0, r0 + CH) of map d, as pixels of a w x h buffer whose (0, 0) is
   iso point (u0, v0); sig: the chunk's tiles' signature (a door opened, a wall fell: painted again). Painted a row of
   cells at a time until performance.now() passes the deadline, then carried on next time: null until it is done.
   Cached, least recently used let go first. */
export function groundChunk(d, c0, r0, CH, u0, v0, w, h, sig, deadline){
  const key = idOf(d) + ':' + c0 + ',' + r0, sk = groundSnowKey(d); let e = BUF.get(key);
  if (e && e.sig === sig && e.sk === sk && e.w === w && e.h === h && e.done) return e.cv || e.px;
  if (!e || e.sig !== sig || e.sk !== sk || e.w !== w || e.h !== h){ e = {px: new Uint32Array(w*h), cv: null, sig, sk, w, h, row: r0, done: false, ms: 0}; BUF.set(key, e, w*h, dropGround); }
  const t0 = performance.now(), I = info(d), buf = e.px, rEnd = Math.min(d.H, r0 + CH), cEnd = Math.min(d.W, c0 + CH), J = cEnd > I.cut ? info(d, true) : null;
  I.cur = sk ? curSnow(I) : null; if (J) J.cur = null;      // (the snow this chunk is painted with: view/snowlie.js, set by view/world.js)
  while (e.row < rEnd){ const r = e.row++;
    for (let c = c0; c < cEnd; c++){ const X0 = (c - r)*16 - 16, Y0 = (c + r)*8; paintCell(c < I.cut ? I : J, c, r, buf, w, h, X0 - u0, Y0 - v0, X0, Y0); }
    if (deadline != null && performance.now() > deadline) break; }
  const ms = performance.now() - t0; e.ms += ms; STATS.ms += ms;
  if (e.row < rEnd) return null;
  e.done = true; STATS.bakes++; STATS.px += w*h; STATS.maxMs = Math.max(STATS.maxMs, e.ms);
  // done: kept as a canvas (stamped with drawImage), the pixels let go
  if (typeof document !== 'undefined'){ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf.buffer), w, h), 0, 0); e.cv = cv; e.px = null; return cv; }
  return buf;
}
/* the ground past map d's edge (and in a scene under what has no floor of its own), in screen-shaped pieces of S x S pixels
   of the iso plane, piece (tx, ty): painted by the same painter as the map's own chunks, so the two join with no seam, and
   kept like them (view/world.js); in a mine, the dark rock of the deep. False where the map's own ground covers the piece;
   null until it is painted (a few rows a frame, as groundChunk) */
export const OUT = {S: 320};
export const hasOut = d => padOf(d) > 0;
const DEEPR = ramp(['#342d28', '#2b2521', '#231e1b', '#1b1715']);
export function outTile(d, tx, ty, deadline){
  const S = OUT.S, I = info(d), under = !!d.under, sk = under ? 0 : groundSnowKey(d), key = idOf(d) + ':out' + tx + ',' + ty; let e = BUF.get(key);
  if (e && e.none) return false; if (e && e.sk === sk && e.done) return e.cv || e.px;
  const X0 = tx*S, Y0 = ty*S, s0 = Math.floor(Y0/8) - 2, s1 = Math.ceil((Y0 + S)/8), k0 = Math.floor(X0/16) - 1, k1 = Math.ceil((X0 + S)/16) + 1, W0 = landW(d);
  const inMap = (c, r) => c >= 0 && r >= 0 && c < W0 && r < d.H, HO = d.outland ? I.V.hole : null, empty = (c, r) => HO ? HO[r*d.W + c] : !d.outland && d.tiles[r*d.W + c] === TILE.VOID;
  if (!e){ let any = false; const holes = !d.estate; for (let q = s0; q <= s1 && !any; q++) for (let k = k0 + ((k0 + q) & 1); k <= k1; k += 2){ const c = (q + k)/2, r = (q - k)/2; if (!inMap(c, r) || holes && empty(c, r)){ any = true; break; } }      /* (a guild's walls stand over their own cells) */
    if (!any){ BUF.set(key, {none: true, done: true}, 0, () => {}); return false; } }
  if (!e || e.sk !== sk){ e = {px: new Uint32Array(S*S), cv: null, sk, row: s0, done: false}; BUF.set(key, e, S*S, dropGround);
    if (under) for (let y = 0, o = 0; y < S; y++) for (let x = 0; x < S; x++, o++){ const X = X0 + x, Y = Y0 + y, n = vn(X*.045, Y*.09, 411)*.55 + vn(X*.13, Y*.26, 412)*.3 + h2(X, Y, 413)*.15; e.px[o] = DEEPR[Math.max(0, Math.min(3, Math.floor((1 - n)*5.2 - .6)))]; } }
  { I.cur = sk ? curSnow(I) : null; let F = OUTI.get(d); if (!F){ F = Object.assign({}, I, {tiles: I.tiles.map(t => t === TILE.VOID ? TILE.FLOOR : t)}); F.fk = I.fk.map((m, i) => I.tiles[i] === TILE.VOID ? I.V.base === M_WATER ? M_GRASS : I.V.base : m); OUTI.set(d, F); } F.cur = I.cur; F.snowFs = I.snowFs;
    while (e.row <= s1){ const q = e.row++; for (let k = k0 + ((k0 + q) & 1); k <= k1; k += 2){ const c = (q + k)/2, r = (q - k)/2, m = inMap(c, r); if (m && (under || !empty(c, r))) continue;
        paintCell(m ? F : I, c, r, e.px, S, S, k*16 - 16 - X0, q*8 - Y0, k*16 - 16, q*8); }
      if (deadline != null && performance.now() > deadline) break; }
    if (e.row <= s1) return null; }
  if (d.map === 'skyland' && I.land){ if (!e.lie) e.lie = LAND.lie(I, e.px, S, X0, Y0); while (!e.lie.next().done) if (deadline != null && performance.now() > deadline) return null; e.lie = null; }      // (round a dungeon under the open sky the country has its ledges and slopes, 456)
  e.done = true; STATS.bakes++; STATS.px += S*S;
  if (typeof document !== 'undefined'){ const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(e.px.buffer), S, S), 0, 0); e.cv = cv; e.px = null; return cv; }      // (drawlint: once a piece as its painting ends, copied into the kept piece and let go)
  return e.px; }
export function releaseOut(d, tx, ty){ const k = idOf(d) + ':out' + tx + ',' + ty, e = BUF.map.get(k); if (e && e.done && !e.none){ BUF.map.delete(k); BUF.px -= e._px; STATS.bufPx = BUF.px; if (e._drop) e._drop(e); } }
/* the plain tone the country past the edge stands in till its piece is painted */
export function outTone(d){ if (d.under) return '#2b2521'; const I = info(d), b = I.V.base; if (b === M_WATER) return '#24506f'; const st = SNOWST.get(d); if (groundSnowKey(d) && (!st || st.lv > .5)) return '#dfe7f2'; if (I.land && LAND.landTone(d)) return LAND.landTone(d); if (b === M_SAND) return I.cinder ? '#4c4542' : '#c0a678'; if (b === M_COBBLE) return '#857c70'; const t = I.north && NGRASS[I.north]; return t ? `rgb(${t.join()})` : '#50823a'; }
/* does a road or a stream run by here, past the edge? (the woods keep off it, view/margin.js) */
export function wayBy(d, c, r){ const I = info(d); if (d.outland){ for (const [x, y] of RING1.slice(0, 9)){ const j = at(I, Math.floor(c) + x, Math.floor(r) + y); if (I.V.out[j] > 1 || I.tiles[j] === TILE.WATER) return true; } return false; } if (I.line){ roadAt(I.line, c, r, I.seed); if (Math.abs(ROADS) < ROADHW + 1) return true; } if (I.stream){ streamAt(I.stream, c, r, I.seed); if (Math.abs(STRS) < STRHW + 1) return true; } return false; }
/* where world.js puts chunk (c0, r0) of CH cells on the iso plane: [u0, v0, u1, v1] */
export const chunkBox = (c0, r0, CH) => [(c0 - (r0 + CH - 1))*16 - 24, (c0 + r0)*8 - 48, ((c0 + CH - 1) - r0)*16 + 24, (c0 + CH - 1 + r0 + CH - 1)*8 + 40];
/* paint ahead the ground of the chunks a phone's screen round cell (cx, cy) shows (a city's first-open pause), nearest
   first, until the deadline: true when they are all done */
export function warmGround(d, cx, cy, deadline, CH = 24, hw = 300, hh = 520, on = null){      // (on: cells the camera moves by next: the same window there painted after this one, no more in all than is kept with room for a piece or two of the screen's own, and the farthest let go first)
  if (!GROUND.on) return true; const X = (cx - cy)*16, Y = (cx + cy)*8, todo = [], U = on ? (on[0] - on[1])*16 : 0, V = on ? (on[0] + on[1])*8 : 0;
  for (let r0 = 0; r0 < d.H; r0 += CH) for (let c0 = 0; c0 < d.W; c0 += CH){ const [u0, v0, u1, v1] = chunkBox(c0, r0, CH);
    const past = u1 < X - hw || u0 > X + hw || v1 < Y - hh || v0 > Y + hh; if (past && (!on || u1 < X + U - hw || u0 > X + U + hw || v1 < Y + V - hh || v0 > Y + V + hh)) continue;
    if (past){ let any = false; for (let r = r0; r < Math.min(d.H, r0 + CH) && !any; r++) for (let c = c0; c < Math.min(d.W, c0 + CH) && !any; c++) any = d.tiles[r*d.W + c] !== 0; if (!any) continue; }
    todo.push([Math.hypot((u0 + u1)/2 - X, (v0 + v1)/2 - Y) + (past ? 1e4 : 0), c0, r0, u0, v0, u1, v1]); }
  todo.sort((a, b) => a[0] - b[0]);
  if (on){ let px = 0; const n = todo.findIndex(t => (px += (t[5] - t[3])*(t[6] - t[4])) > GROUND.bufPx + GROUND.ride/4); if (n >= 0) todo.length = n; }
  for (const [, c0, r0, u0, v0, u1, v1] of todo){ if (performance.now() > deadline) return false;
    let sig = 0; for (let r = r0; r < Math.min(d.H, r0 + CH); r++) for (let c = c0; c < Math.min(d.W, c0 + CH); c++) sig = (Math.imul(sig, 31) + d.tiles[r*d.W + c]) | 0;
    if (!groundChunk(d, c0, r0, CH, u0, v0, u1 - u0, v1 - v0, sig, deadline)) return false; }
  if (on) for (let i = todo.length; i--;) BUF.get(idOf(d) + ':' + todo[i][1] + ',' + todo[i][2]);
  return true;
}
/* a chunk's painted ground let go once it is laid into its floor piece on the graphics chip (412, view/world.js GROUND_412.free):
   held there, it is not kept a second time as a canvas; painted again only if the piece is let go. The pixels freed */
export function releaseGround(d, c0, r0){ const k = idOf(d) + ':' + c0 + ',' + r0, e = BUF.map.get(k); if (!e || !e.done) return 0;
  BUF.map.delete(k); BUF.px -= e._px; STATS.bufPx = BUF.px; if (e._drop) e._drop(e); return e._px; }
/* is this chunk's ground already painted (nothing to compute)? */
export function groundReady(d, c0, r0, sig){ const e = BUF.map.get(idOf(d) + ':' + c0 + ',' + r0); return !!e && e.sig === sig && e.sk === groundSnowKey(d) && e.done; }
/* a cell's diamond, exactly the pixels it paints, in white: a mask to stamp the explored cells of a chunk */
let DIAMOND = null;
export function diamond(){ if (DIAMOND) return DIAMOND; const c = document.createElement('canvas'); c.width = 32; c.height = 16; const q = c.getContext('2d'), im = q.createImageData(32, 16);
  for (const k of TIN) im.data.fill(255, k*4, k*4 + 4); q.putImageData(im, 0, 0); return (DIAMOND = c); }
export const groundStats = () => STATS;
