/* Buildings drawn as buildings (iq-m5-018). Every house, shop, inn, temple, hall and keep in a city, town, village,
   camp or fair is drawn closed, as the street sees it: walls of their place's stuff (Greywater and Highmoor plaster and
   timber over stone, Saltmere whitewash, Cinderhold dark stone, Hrimgard logs, Reedmarsh planks, villages wattle and
   daub), one to three storeys by use, windows with frames and shutters, doors on the street, steep roofs of tile,
   slate, thatch or snow with ridges and gable ends, chimneys, dormers, flower boxes, hanging signs on shops, banners on
   the great buildings, awnings, towers and spires on the temple, the keep and the guild halls; tents at camps and fairs.
   Each is painted once, in 3D with a depth buffer, into its own canvas (kept in a small cache, the least used dropped
   first), with what the city needs to draw it: the strips it is cut into for depth sorting (`strips`), its windows
   (lit at night), its chimneys (smoke), its ridges (birds) and its ground shadow. Cosmetic only. */
import { hashSeed } from '../sim/rng.js';
import { PLACE_SIGS } from '../sim/newplaces.js';      // the north's places (M6.7, iq-m5-352)
import { toneAt } from './bannerart.js';      // the guild's banner design (iq-m5-066e): sp.arms {div, em}
import { PLACE_STYLE as STYLE, styleOf } from '../world/rules.js';
import { buildingLook, BOARDS } from '../world/identity.js';
import { massesOf, massTop, townMassesOf } from '../world/masses.js';      // the mass grammar (BC2, iq-m5-307)      // each place's own forms and signs (iq-m5-269)
import { SHADE, SUN, blurA, shadeCanvas, shadeImage, fillPoly, hull } from '../gfx/shade.js';
import { picture } from '../gfx/picture.js';
import { LRU_CLOCK, lruFresh } from '../gfx/lru.js';
import { NORTH_BUILD, RANGE_BUILD, paintModel, paintModelSteps, matRGB, notePaint, modelFinish } from './propart.js';
import { stripKey } from './steady.js';
import { rangeOf, rangeMats, quarterRange, SZ as RSZ, COUNTRIES as RCOUNTRY } from './rangeart.js';      // R10b: town buildings as ranges      // the herders' round dwellings (M6.7, iq-m5-352)

export const SH = 30;                                        // a storey, in pixels (a townsman is about 30 tall)
/* doors (30 Oct, the scale rules in src/world/rules.js SCALE): a man walks in under the lintel, a great door and a
   stable door stand taller (they were 22, 26 and 20: shorter than the people going in) */
export const DOOR = {h: 28, great: 30, stable: 28};      // a person (src/world/rules.js PERSON, measured 30 px since iq-m5-065, 25 since iq-m5-137) walks in under the lintel
const TW = 16, TH = 8;

/* ------------------------------------------------------------------ colours */
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const pack = (r, g, b) => ((255 << 24) | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
const PC = new Map();
/* a ramp's colours under light f (1 lit, below 1 in shade: darker and a little cooler, as shadow is) */
function ramp(hexes, f){ const k = hexes.join() + f; let v = PC.get(k); if (v) return v;
  v = new Uint32Array(hexes.map(h => { const [r, g, b] = hexRGB(h); return f >= 1 ? pack(r*f, g*f, b*f) : pack(r*f, g*f, b*f + (1 - f)*26); })); PC.set(k, v); return v; }
const col = (h, f) => ramp([h], f || 1)[0];
/* a sign board's ramp from its paint (iq-m5-269): [lit edge, field, shade, frame] */
function boardRamp(hex){ const [r, g, b] = hexRGB(hex), t = k => '#' + [r, g, b].map(c => Math.max(0, Math.min(255, Math.round(c*k))).toString(16).padStart(2, '0')).join(''); return ramp([t(1.25), hex, t(.78), t(.5)], 1); }

const MAT = {
  // Cinderhold's dark stone (iq-m5-085, the user: "looks cheaply drawn"): no longer a flat lavender, a sooty basalt grey,
  // warm in its lights and cool in its darks; cindertrim, the paler dressed stone of its quoins, sills and lintels
  stone: ['#dcd0b8', '#c8baa0', '#b0a288', '#94866c', '#706450'], darkstone: ['#7e7873', '#666160', '#534e51', '#413d44', '#28252d'],
  cindertrim: ['#aea494', '#958c7e', '#7c7569', '#625c55', '#403b39'], sootbrick: ['#94604c', '#7c4e3e', '#663f33', '#52332b', '#5a4e4a'], iron: ['#7c7a84', '#5a5862', '#44424c', '#302e36', '#1e1c22'],
  plaster: ['#f4ead2', '#eadec2', '#ddd0b2', '#c9ba98', '#a89a7a'], whitewash: ['#ffffff', '#f6f4ee', '#eae6dc', '#d6d0c4', '#b8b2a2'],
  brick: ['#d48e6e', '#bc7256', '#a45e46', '#884a38', '#d8c8b0'], logs: ['#c0905c', '#a07246', '#845a36', '#644226', '#3a2614'],
  planks: ['#ae8a5e', '#947048', '#7a5a3a', '#60462c', '#3e2c1a'], timber: ['#70503a', '#5e4028', '#4c321e', '#3c2616', '#2a180c'],
  canvas: ['#f6eedc', '#ebe0c6', '#dccfb0', '#c4b490', '#9e8e6c'], wattle: ['#eadcba', '#ddcca6', '#ccb990', '#b4a07a', '#8e7c5c'],
  tile: ['#d67e5c', '#be6448', '#a65038', '#88402c', '#5e2a1e'], tilebrown: ['#c88866', '#ac6c4e', '#92563c', '#76442e', '#4e2c1c'],
  slate: ['#8e98ac', '#727c90', '#5e687c', '#4c5468', '#323848'], blue: ['#80aadc', '#5e8ac4', '#4c72ac', '#3c5c90', '#28406a'],
  darkslate: ['#706c7a', '#5c5866', '#4e4a58', '#403c4a', '#2a2630'], thatch: ['#e4c87e', '#ccac62', '#b4944e', '#94763c', '#6c5428'],
  snow: ['#ffffff', '#f0f6fe', '#dee8f6', '#c6d2e8', '#9eaccc'], copper: ['#8ec6ac', '#6caa90', '#568e76', '#42745e', '#2c5242'],
  flag: ['#c8c0b0', '#b4ac9a', '#a09886', '#888070', '#686050'],
  // a mining town's oak gone black with soot (iq-m5-269): its jettied storey's bressumer and brackets
  sootbeam: ['#5a4e4a', '#463c3a', '#36302e', '#282222', '#181414'],
  // the mead hall's turf roof, snow lying on its lit slopes (iq-m5-049b)
  turf: ['#eef4f6', '#b8cc9a', '#8aa268', '#66804a', '#465c32'],
  // the guild's own estate (iq-m5-036): mid-grey dressed stone and dark blue-grey slate, as the chosen look (B, grey)
  greystone: ['#aaa4b0', '#8a8490', '#7e7884', '#726c78', '#5a5562'], guildslate: ['#545a76', '#464c66', '#3e425a', '#2e3144', '#24263a'],
  // the Wealdkin's (iq-m5-187, Larkspire): living timber (whole trunks grown into walls, warm and silver-grey where old),
  // carved pale stone at the foot, and roofs of leaf-shaped shingles in moss and leaf greens
  livewood: ['#c8a476', '#a8845a', '#866642', '#644a30', '#402e1e'], carved: ['#f0ead8', '#dcd4bc', '#c0b69a', '#9a9078', '#6e6656'],
  leafshingle: ['#b2c870', '#8aa84e', '#68883a', '#4a6a2c', '#30481e'],
  // the north (M6.7, iq-m5-352): each northern country's own walls and roofs, never a southern piece renamed.
  // The High Fells: rounded fell boulders laid dry; split slate in thin courses (Slatebridge); turf roofs weighted with stones
  fellstone: ['#c4c0b4', '#a6a296', '#8a867c', '#6c685f', '#3e3b36'], slatewall: ['#8c94a2', '#747c8a', '#5e6674', '#4a5060', '#2a2e38'],
  stoneturf: ['#a8b884', '#86a062', '#6a8448', '#506636', '#344422'],
  // the Rimefields: felt hung over the sledge-houses' frames, lashed with rope; trappers' bark shingles
  felt: ['#d8ccb4', '#c0b294', '#a49476', '#82745c', '#4e4436'], bark: ['#8e7a62', '#76624c', '#5e4c3a', '#46382a', '#2a2018'], barkroof: ['#7c6c58', '#665844', '#524636', '#3e3428', '#241e16'],
  // the Deepweald's port: weatherboards painted ox-blood and ochre, under silvered shingles
  clapboard: ['#c46a4a', '#a8543a', '#8c442e', '#6e3424', '#3a1c14'], shingle: ['#b8b0a2', '#9a9284', '#7e7668', '#625a4e', '#3a342c'],
  // the Shatter: fresh-sawn pale planks, black tar paper, red sandstone of the plates
  rawplank: ['#e4c894', '#d0b27c', '#b89866', '#987a50', '#5e4a30'], tarpaper: ['#4a4650', '#3a3640', '#2e2a32', '#221f26', '#141216'], redstone: ['#d88a66', '#bc6e50', '#9e583e', '#7e4430', '#4a261a'],
  // the Hoarfast: stacked turf walls ribbed with whalebone
  sod: ['#8a9460', '#6e7a4a', '#566038', '#3e4628', '#262c18'], whalebone: ['#f2ecdc', '#e0d8c2', '#c8bea4', '#a49a82', '#6e6656'],
  // the Skerry Coast: tarred upright timber, glossy black-brown
  tarred: ['#6a5040', '#4e3a2e', '#3a2a22', '#2a1e18', '#140e0a'],
  // the White Downs (Dec 2026): flints knapped flat and set in white lime, some grey as smoke, some near black
  flint: ['#dcd8cc', '#a4a6a8', '#7e828a', '#5a5e68', '#3a3d46'],
  // the Grey Sound (Dec 2026): boards laid lengthways, tarred, and silvered by the salt where the tar has worn
  tideboard: ['#7c8280', '#565c5c', '#40464a', '#2e3338', '#1a1d22'],
  // the Hundred Meres (Dec 2026): upright boards and battens in the mine's red ochre, gone brown and pink where the sun has had it
  redboard: ['#c87058', '#a8503e', '#8c3e32', '#6e2e28', '#3e1a1a']};
/* the north's (M6.7): ramps its patterns borrow (the fieldstones on a turf roof, a whale's rib in a turf wall, canvas) */
const MAT_RAMP_FS = ramp(MAT.fellstone, 1), MAT_RAMP_WB = ramp(MAT.whalebone, 1), MAT_RAMP_CV = ramp(MAT.canvas, 1), MAT_RAMP_BR = ramp(MAT.brick, 1);
const SHUTTER = ['#4a7a5a', '#4a6a9a', '#9a4a3a', '#6a5a3a', '#3a6a6a', '#7a5a8a'];
const BANNER = [['#b83a3a', '#f2c55e'], ['#3a5aa8', '#f2e8d0'], ['#2e7a4e', '#f2c55e'], ['#6a3a8a', '#e8dcc0'], ['#1e1e2a', '#c8402e'], ['#c8962e', '#3a2414']];
const STRIPE = [['#d8483c', '#f4ecd8'], ['#3a6ab8', '#f2d266'], ['#3a8a5a', '#f4ecd8'], ['#8a4aa8', '#f2d266'], ['#e08a2a', '#7a2a2a']];

/* ------------------------------------------------------------------ the look of each place: the World Builder engine's
   rules (src/world/rules.js PLACE_STYLE, styleOf), shared with the realm map so a town looks the same on the map */
export { styleOf };
const STYLE_KEY = new Map(Object.entries(STYLE).map(([k, v]) => [v, k]));
/* every town up to Cinderhold's bar (iq-m5-086, the user, 3 Nov): what a sill, a lintel and a door's head are made of by
   the walls (a timber frame's oak, a whitewashed or a stone house's dressed stone), the chinking between logs, and each
   kind of place's weather on its walls: the damp, the splashed earth, the salt or the frost at a wall's foot (foot: its
   colour, how high it climbs, how strong), the streaks run down from the eaves (streak, streakK), broad stains (stain),
   and how often a patch of plaster has fallen to show the wattle or the stone under it (fall) */
export const TRIM_OF = {plaster: 'timber', wattle: 'timber', logs: 'timber', planks: 'timber', whitewash: 'stone', stone: 'stone', brick: 'stone', darkstone: 'cindertrim', livewood: 'carved', carved: 'carved',
  fellstone: 'stone', slatewall: 'slate', felt: 'timber', bark: 'timber', clapboard: 'timber', rawplank: 'planks', redstone: 'stone', sod: 'whalebone', tarred: 'tarred', flint: 'stone', tideboard: 'whitewash', redboard: 'whitewash'};
const CHINK = [pack(166, 152, 124), pack(112, 120, 84)];      // (the logs' chinking: clay, and moss in it)
export const WEATHERING = {
  town: {foot: [92, 96, 62], footH: 10, footK: .42, streak: [58, 56, 60], streakK: .5, stain: .26, fall: .6},
  capital: {foot: [96, 90, 80], footH: 8, footK: .36, streak: [50, 48, 56], streakK: .62, stain: .34, fall: .25},
  port: {foot: [66, 102, 90], footH: 11, footK: .44, salt: [236, 234, 222], streak: [92, 100, 96], streakK: .45, stain: .2, fall: .55},
  hold: {foot: [226, 232, 244], footH: 7, footK: .5, streak: [62, 52, 46], streakK: .4, stain: .3, fall: 0},
  stilt: {foot: [56, 88, 50], footH: 16, footK: .56, streak: [52, 60, 48], streakK: .5, stain: .42, fall: 0},
  sound: {foot: [70, 92, 78], footH: 12, footK: .42, salt: [214, 216, 208], streak: [126, 132, 128], streakK: .3, stain: .16, fall: 0},
  meres: {foot: [58, 70, 52], footH: 9, footK: .44, streak: [70, 40, 36], streakK: .34, stain: .2, fall: 0},      /* (the ochre run down and gone green by the water) */
  /* (the Sound: weed-green where the big tides reach, salt above it) */
  downs: {foot: [212, 208, 190], footH: 7, footK: .34, streak: [84, 88, 78], streakK: .34, stain: .18, fall: 0},      /* (chalk splashed up from the lanes) */
  village: {foot: [116, 92, 62], footH: 9, footK: .4, streak: [66, 62, 54], streakK: .4, stain: .28, fall: .8},
  // Merchants' Rise (world-growth/new-places.md): limewash kept up by its owners: garden damp at the foot, a little of the tile's red run down
  rise: {foot: [104, 108, 74], footH: 7, footK: .3, streak: [120, 78, 58], streakK: .28, stain: .16, fall: .15},
  // the new country (iq-m5-187): Larkspire's living walls greened with moss at the foot and streaked by the drip from the
  // leaves; the fells' stone with lichen and the snow's damp; the forest's edge earthy and mossy
  weald: {foot: [74, 104, 58], footH: 12, footK: .46, streak: [56, 70, 48], streakK: .5, stain: .3, fall: 0},
  fells: {foot: [176, 172, 128], footH: 8, footK: .4, streak: [70, 70, 66], streakK: .4, stain: .26, fall: 0},
  wealdedge: {foot: [86, 96, 58], footH: 11, footK: .44, streak: [60, 62, 50], streakK: .45, stain: .3, fall: .3},
  // other guilds' halls by their country (BC7, iq-m5-306): the Heartland's road dust, the woods' moss, the fen's green
  // damp, the downs' chalk, the fells' lichen and snow-damp (the Cinder Reach's soot is the mining style's)
  rival_heart: {foot: [112, 96, 70], footH: 9, footK: .38, streak: [62, 58, 56], streakK: .45, stain: .24, fall: .2},
  rival_weald: {foot: [72, 102, 56], footH: 12, footK: .46, streak: [56, 68, 48], streakK: .5, stain: .3, fall: .1},
  rival_fen: {foot: [58, 90, 52], footH: 15, footK: .54, streak: [52, 62, 50], streakK: .5, stain: .38, fall: .1},
  rival_downs: {foot: [196, 192, 176], footH: 8, footK: .36, streak: [92, 92, 88], streakK: .4, stain: .22, fall: .3},
  rival_cinder: {foot: [40, 36, 38], footH: 10, footK: .5, streak: [34, 32, 34], streakK: .6, stain: .36, fall: .1},
  rival_fells: {foot: [180, 176, 134], footH: 8, footK: .4, streak: [70, 70, 66], streakK: .4, stain: .26, fall: 0},
  rival_hoarfast: {foot: [222, 230, 240], footH: 9, footK: .46, streak: [60, 64, 72], streakK: .4, stain: .22, fall: 0}, rival_shatter: {foot: [190, 110, 80], footH: 8, footK: .4, streak: [80, 50, 40], streakK: .45, stain: .3, fall: .2},      /* (the Hoarfast's frost, the Shatter's red dust, R8) */
  // the north's (M6.7, iq-m5-352): snow-damp and lichen on the fells; snow banked against the Rimefields' felt; the weald
  // port's salt and moss; the Shatter's red dust; the Hoarfast's frost; the fjords' salt and tar
  fellstown: {foot: [214, 222, 232], footH: 8, footK: .44, streak: [64, 66, 64], streakK: .38, stain: .24, fall: 0}, fellslate: {foot: [200, 206, 216], footH: 7, footK: .4, streak: [50, 54, 62], streakK: .5, stain: .2, fall: 0},
  cloister: {foot: [210, 216, 228], footH: 6, footK: .36, streak: [70, 70, 72], streakK: .34, stain: .2, fall: 0}, refuge: {foot: [232, 238, 246], footH: 12, footK: .55, streak: [66, 66, 64], streakK: .3, stain: .22, fall: 0},
  rime: {foot: [236, 242, 250], footH: 16, footK: .6, streak: [96, 86, 70], streakK: .3, stain: .22, fall: 0}, trapper: {foot: [230, 236, 246], footH: 12, footK: .5, streak: [52, 42, 34], streakK: .42, stain: .3, fall: 0},
  amber: {foot: [70, 100, 80], footH: 10, footK: .42, salt: [230, 228, 214], streak: [70, 60, 52], streakK: .45, stain: .24, fall: 0}, raft: {foot: [52, 80, 70], footH: 9, footK: .5, streak: [56, 60, 50], streakK: .45, stain: .3, fall: 0},
  hollow: {foot: [70, 96, 54], footH: 12, footK: .46, streak: [54, 64, 44], streakK: .45, stain: .3, fall: 0}, stockade: {foot: [120, 118, 112], footH: 10, footK: .44, streak: [50, 48, 46], streakK: .5, stain: .34, fall: 0},
  lodge: {foot: [80, 98, 58], footH: 10, footK: .44, streak: [56, 60, 48], streakK: .42, stain: .28, fall: 0},
  boom: {foot: [140, 70, 50], footH: 12, footK: .5, streak: [96, 60, 46], streakK: .4, stain: .32, fall: 0}, glasswork: {foot: [150, 80, 58], footH: 10, footK: .46, streak: [60, 50, 50], streakK: .5, stain: .3, fall: 0},
  redstone: {foot: [156, 86, 60], footH: 9, footK: .42, streak: [90, 60, 50], streakK: .36, stain: .24, fall: 0},
  whalebone: {foot: [226, 234, 244], footH: 9, footK: .5, streak: [70, 64, 52], streakK: .3, stain: .2, fall: 0},
  stave: {foot: [188, 196, 196], footH: 9, footK: .44, salt: [226, 226, 216], streak: [30, 24, 20], streakK: .4, stain: .22, fall: 0}};
/* how each kind of building is built: storeys [min, max], roof shape, a tower, chimneys, a sign, an awning, a banner */
const USE = {
  home: {st: [1, 2], chim: 1}, inn: {st: [2, 3], chim: 2, sign: 'bed', flowers: 1}, tavern: {st: [2, 2], chim: 1, sign: 'mug'},
  smithy: {st: [1, 1], chim: 1, big: 1, sign: 'anvil', soot: 1}, forge: {st: [1, 2], chim: 2, big: 1, soot: 1}, temple: {st: [2, 2], imp: 1, tower: 'spire', tall: 1.35, arched: 1},
  shrine: {st: [1, 1], imp: 1, tower: 'bell', arched: 1}, arms: {st: [1, 2], sign: 'sword', banner: 1}, barracks: {st: [2, 2], roof: 'crenel', banner: 1, imp: 1},
  library: {st: [2, 3], imp: 1, roof: 'hip', dormers: 1, chim: 1}, manor: {st: [2, 3], imp: 1, roof: 'hip', chim: 2, banner: 1, flowers: 1, dormers: 1},
  castle: {st: [3, 3], imp: 1, roof: 'crenel', towers: 4, banner: 1}, guild: {st: [2, 3], imp: 1, tower: 'pyramid', banner: 1, chim: 1},
  stables: {st: [1, 1], sign: 'shoe', wide: 1}, apothecary: {st: [2, 2], sign: 'bottle', awning: 1, flowers: 1, chim: 1}, jeweller: {st: [2, 2], sign: 'gem', awning: 1},
  bathhouse: {st: [1, 1], chim: 2, steam: 1}, poorhouse: {st: [2, 2], poor: 1, chim: 1}, longhouse: {st: [1, 1], tall: 1.5, chim: 2, steep: 1.3, banner: 1},
  market: {st: [2, 2], sign: 'scales', awning: 1, chim: 1}, tradepost: {st: [2, 2], sign: 'scales', awning: 2, chim: 1, banner: 1},
  armoury: {st: [2, 2], sign: 'shield', banner: 1, chim: 1, soot: 1}, spa: {st: [1, 2], chim: 2, steam: 1, roof: 'hip', flowers: 1, imp: 1}, tailor: {st: [2, 3], sign: 'shears', awning: 1, flowers: 1, chim: 1},
  bakery: {st: [2, 2], sign: 'bread', chim: 2, awning: 1}, bank: {st: [2, 3], imp: 1, roof: 'hip', sign: 'coin', banner: 1, chim: 1}, store: {st: [2, 3], wide: 1},
  // the signatures' own buildings (iq-m5-042, the user: "ensure there are also new unique buildings"): the night fish
  // market's long hall on the quays (tall and open-fronted under two awnings, no chimney: it is kept cold), the eel
  // weirs' keeper's house with its smoke-hole, the Drowned Lantern's tale room (a lantern for a sign), Millbrook's
  // travellers' parlour (the coach horn over the door), a village's great harvest barn (steep, tall, a sheaf over its
  // doors) and the fortune-teller's striped tent at a fair
  fishhall: {st: [1, 1], tall: 1.5, roof: 'hip', sign: 'fish', awning: 2, chim: 0, wide: 1, steep: .9},
  weirs: {st: [1, 1], tall: 1.15, chim: 1, steam: 1, sign: 'eel', wide: 1},
  taleroom: {st: [1, 2], tall: 1.1, chim: 2, sign: 'lantern', flowers: 1},
  parlour: {st: [2, 2], chim: 2, sign: 'horn', flowers: 1, dormers: 1},
  barn: {st: [1, 1], tall: 1.75, steep: 1.3, sign: 'sheaf', chim: 0, wide: 1},
  fortune: {st: [1, 1], sign: 'eye'},
  // part 2 (iq-m5-043): the deep seam's pithead (a stone winding house, its engine's great chimney and soot, crossed picks
  // over the door), the hunt lodge (low and long under a steep roof, smoke from two hearths, antlers over the door, the
  // hold's banner); the King's tiltyard is open-air lists since round 6 (view/citymap.js lists)
  pithead: {st: [1, 2], tall: 1.3, chim: 1, big: 1, soot: 1, sign: 'picks', wide: 1},
  lodge: {st: [1, 1], tall: 1.35, steep: 1.3, chim: 2, sign: 'antlers', banner: 1, wide: 1},
  // the second batch (iq-m5-047): the Hall of Petitions (two tall storeys under a hip roof, arched doors, the royal banner and
  // a scroll over the door), the shipwrights' long hall (one tall storey, an anchor), the Anvil Hall (soot and
  // three chimneys, a hammer), the skald's saga-house (steep, carved, a harp), the stilt-makers' loft (two storeys, crossed
  // stilts), the rowing club's boathouse (low and wide, crossed oars), the barrow-watch hut (a lantern), the colt barn
  // (tall and steep, a horse's head), the causeway-keeper's cottage (a wisp of light), the burners' bothy (soot, a flame),
  // the herders' fold (steep, a goat), the lifeboat house (wide, a lifebuoy), a village's church house (an ale cup,
  // flowers), and the fair's prize ring (a fist)
  courthall: {st: [2, 2], tall: 1.2, imp: 1, roof: 'hip', sign: 'scroll', banner: 1, arched: 1, chim: 1},
  shipwrights: {st: [1, 1], tall: 1.7, wide: 1, steep: 1.1, sign: 'anchor', chim: 1, awning: 2},
  anvilhall: {st: [1, 2], tall: 1.4, chim: 3, big: 1, soot: 1, sign: 'hammer', banner: 1, imp: 1},
  sagahouse: {st: [1, 1], tall: 1.35, steep: 1.4, chim: 1, sign: 'harp', banner: 1},
  stiltloft: {st: [2, 2], chim: 1, sign: 'stilts', wide: 1},
  boathouse: {st: [1, 1], tall: 1.25, wide: 1, steep: 1.1, sign: 'oars', chim: 0},
  watchhut: {st: [1, 1], chim: 1, sign: 'lamp'},
  coltbarn: {st: [1, 1], tall: 1.45, steep: 1.2, wide: 1, sign: 'horse', chim: 0},
  wisphouse: {st: [1, 1], chim: 1, sign: 'wisp', flowers: 1},
  bothy: {st: [1, 1], chim: 1, soot: 1, sign: 'flame'},
  fold: {st: [1, 1], tall: 1.1, steep: 1.25, sign: 'goat', chim: 1},
  lifeboathouse: {st: [1, 1], tall: 1.3, wide: 1, steep: 1.1, sign: 'buoy', chim: 0},
  churchhouse: {st: [2, 2], chim: 2, sign: 'ale', flowers: 1},
  prizebooth: {st: [1, 1], tall: 1.2, sign: 'fist', awning: 1},
  // the third batch (iq-m5-189): Highmoor's rolls room (the library's old wing: two storeys of dressed stone under a hip
  // roof, dormers, a bundle of rolls over the door) and the Rag Court (one low storey patched with sailcloth, a beggar's
  // bowl); Saltmere's smack-masters' house (a net) and the Customs House (stone, the Crown's banner, a crown, barred);
  // Cinderhold's Cutters' Hall (a cut stone) and its great furnace house (one tall storey under a great stack, soot, a
  // ladle); Hrimgard's ice-fishers' hut (a turf roof, a hook) and the lawspeaker's house (steep, carved gable horns, an
  // axe); Reedmarsh's knot-cord house (steep, a knot) and the bell boatman's house (a bell); Greywater's militia hall
  // (long, a bell cote, crossed pikes); Millbrook's sluice house (a mill wheel); Thornby's hedgers' shed (low and wide, a
  // billhook) and the drovers' bothy (an ox); Fenwick's reed store (tall and steep, a sheaf of reed) and the herb-wife's
  // cottage (flowers, a leaf); Ashby's carters' shelter (wide, a wheel); Coldwater's pass-keeper's house (two storeys, a
  // horn) and the refuge (thick, two chimneys, a flame); Gullhaven's driftwood store (low, a shell) and the cliff-men's
  // hut (an egg); at a fair the mummers' tent (a mask) and the beast show (a paw), a caravan master's pavilion (scales), a
  // war camp's command tent (a sword), a new village's common hut (an axe), and the fitters' shop (its place's craft:
  // FITTER_SIGN)
  rollsroom: {st: [2, 2], imp: 1, roof: 'hip', dormers: 1, chim: 1, sign: 'rolls', quoins: 1},
  ragcourt: {st: [1, 1], tall: 1.1, poor: 1, chim: 1, sign: 'bowl', awning: 1},
  smackhouse: {st: [1, 2], chim: 1, sign: 'net', wide: 1},
  customhouse: {st: [2, 2], imp: 1, roof: 'hip', banner: 1, quoins: 1, chim: 1, sign: 'crown', barred: 1},
  cuttershall: {st: [2, 2], tall: 1.15, chim: 1, sign: 'facet', banner: 1, quoins: 1},
  furnacehouse: {st: [1, 1], tall: 1.55, big: 1, soot: 1, chim: 1, bigChim: 1, sign: 'ladle', wide: 1},
  icehut: {st: [1, 1], chim: 1, sign: 'hook', roofMat: 'turf'},
  lawhouse: {st: [1, 1], tall: 1.35, steep: 1.35, chim: 1, sign: 'axe', banner: 1, horns: 1},
  cordhouse: {st: [1, 1], tall: 1.2, steep: 1.3, chim: 1, sign: 'knot'},
  // the houses' seats (iq-m5-189): the house's great hall, tall under a hip roof, arched doors and its banner in the house's colours (b.cols)
  seathall: {st: [1, 1], tall: 1.45, imp: 1, roof: 'hip', banner: 1, arched: 1, chim: 2, quoins: 1, wide: 1},
  bellhut: {st: [1, 1], chim: 1, sign: 'bell'},
  militiahall: {st: [1, 1], tall: 1.35, wide: 1, chim: 1, sign: 'lances', banner: 1, tower: 'bell'},
  sluicehouse: {st: [1, 2], chim: 1, sign: 'wheel'},
  hedgeshed: {st: [1, 1], tall: .95, wide: 1, steep: .9, sign: 'bill', chim: 0},
  droveyard: {st: [1, 1], chim: 1, sign: 'ox'},
  reedstore: {st: [1, 1], tall: 1.4, steep: 1.3, wide: 1, sign: 'sheaf', chim: 0},
  herbhouse: {st: [1, 1], chim: 1, sign: 'leaf', flowers: 1},
  cartyard: {st: [1, 1], tall: 1.1, wide: 1, sign: 'wheel', chim: 1},
  passhouse: {st: [2, 2], chim: 1, sign: 'horn', quoins: 1},
  refuge: {st: [1, 1], tall: 1.15, chim: 2, sign: 'flame', quoins: 1},
  driftstore: {st: [1, 1], wide: 1, steep: .95, sign: 'shell', chim: 0},
  eggerhut: {st: [1, 1], chim: 1, sign: 'egg'},
  mummerscart: {st: [1, 1], tall: 1.2, sign: 'mask', awning: 1},
  beastwagon: {st: [1, 1], tall: 1.15, sign: 'paw', awning: 1},
  masterwagon: {st: [1, 1], tall: 1.2, sign: 'scales', banner: 1},
  commandtent: {st: [1, 1], tall: 1.3, sign: 'sword', banner: 1},
  settlerhut: {st: [1, 1], chim: 1, sign: 'axe'},
  fitter: {st: [2, 2], chim: 1, sign: 'shears', awning: 1, flowers: 1},
  // the trailhead hamlets (iq-m5-208), in their places' own stone and timber (src/world/rules.js PLACE_STYLE fells,
  // wealdedge): Cragfoot's guides' hut (rubble stone under turf, low against the wind, a coil of rope) and its mule fold
  // (low and wide, a horse); Fernhythe's woodcutters' lodge (long logs, two chimneys for the oven, an axe) and the
  // moot-lodge (the Wealdkin's living timber and leaf-shingle, a leaf)
  guidehut: {st: [1, 1], tall: .95, chim: 1, sign: 'rope', roofMat: 'turf', quoins: 1},
  mulefold: {st: [1, 1], tall: .9, wide: 1, steep: .9, sign: 'horse', chim: 0, roofMat: 'turf'},
  fellerslodge: {st: [1, 1], tall: 1.1, wide: 1, chim: 2, sign: 'axe'},
  mootlodge: {st: [1, 1], tall: 1.15, steep: 1.25, chim: 1, sign: 'leaf', wall: 'livewood', roofMat: 'leafshingle'},
  // the south's hamlets (iq-m5-309), in the Heartland's own grey stone: Stoneacre's masons' yard (a long low lodge of
  // dressed ashlar with quoins, wide, no chimney, a mallet over the door) and Kellbridge's bridge chapel (a tiny steep
  // gabled cell with quoins and a lamp-niche, a lantern for its sign)
  masonyard: {st: [1, 1], tall: .95, wide: 1, chim: 0, sign: 'hammer', quoins: 1},
  bridgechapel: {st: [1, 1], tall: 1.2, steep: 1.35, chim: 0, sign: 'lantern', quoins: 1},
  // SF2 to SF4's hamlets (iq-m5-309): Saltcote's boiling house (long and low, two chimneys for the pans' smoke, a ladle for its sign, a turf roof
  // against the sea wind), Hythe Cross's cross house (short, steep, open-looking, a cross for its sign), Westmarch End's
  // shearing barn (wide and tall, no chimney, the shears for its sign) and Withy Holme's basket house (long, low, thatched with the fen's reed)
  boilinghouse: {st: [1, 1], tall: .85, wide: 1, chim: 2, sign: 'ladle', roofMat: 'turf'},
  crosshouse: {st: [1, 1], tall: 1.05, steep: 1.3, chim: 0, sign: 'cross', quoins: 1},
  shearbarn: {st: [1, 1], tall: 1.25, wide: 1, steep: 1.1, chim: 0, sign: 'shears', quoins: 1},
  baskethouse: {st: [1, 1], tall: .9, wide: 1, chim: 1, sign: 'net', roofMat: 'thatch'},
  // the new districts (round 6, sim/districts.js), each city its own: Highmoor's Merchant Companies' Hall (three storeys,
  // a pyramid tower and the companies' banner, a bale-mark over the door) and glassworks (one tall storey, a great
  // smoking chimney, a goblet sign); Saltmere's ship chandler's (two storeys, an awning, a lantern) and ropewalk (long,
  // low and narrow, a coil of rope); Cinderhold's assay house (stone, hip roof, the scales over a crucible) and
  // bellfoundry (soot and two great chimneys, a bell); Hrimgard's mead hall (long, steep and carved, smoke from two
  // hearths, a drinking horn, the hold's banner) and tannery (low and wide, steaming, a stretched hide)
  // (iq-m5-049b, "make each one unmistakable": the hall's ground-floor arcade, dressed quoins and banners between its
  // windows; the glassworks' and the bellfoundry's sooty brick under their great stacks; the assay house's barred
  // windows and iron-bound door; the mead hall's carved gable horns over a turf roof; and each yard's own things,
  // view/citymap.js dressDistrict. The ropewalk is open bays, not a house: ropebay in view/propart.js)
  mcompanies: {st: [3, 3], imp: 1, tower: 'pyramid', banner: 1, chim: 2, sign: 'bale', roof: 'hip', arcade: 1, quoins: 1},
  glassworks: {st: [1, 1], tall: 1.5, big: 1, soot: 1, chim: 1, sign: 'glass', wide: 1, bigChim: 1, wall: 'brick'},
  chandlery: {st: [2, 2], chim: 1, sign: 'lantern', awning: 1, flowers: 1},
  ropewalk: {st: [1, 1], tall: .95, wide: 1, steep: .9, sign: 'rope', chim: 0},
  assayhouse: {st: [2, 2], imp: 1, roof: 'hip', sign: 'assay', chim: 1, barred: 1, ironDoor: 1, quoins: 1},
  bellfoundry: {st: [1, 1], tall: 1.5, big: 1, soot: 1, chim: 2, sign: 'bell', wide: 1, bigChim: 1},
  meadhall: {st: [1, 1], tall: 1.5, steep: 1.35, chim: 0, sign: 'horn', banner: 1, wide: 1, horns: 1, louvre: 1, roofMat: 'turf'},
  tannery: {st: [1, 1], tall: 1.1, wide: 1, steam: 1, chim: 1, sign: 'hide'}};
for (const S of PLACE_SIGS) USE[S.bld] = S.use;      // the north's places' own buildings (M6.7, iq-m5-352)

/* a great city's landmarks (view/citymap.js METRO, the user, 30 Oct: "being expansive ... creates a sense of awe"):
   Highmoor's cathedral (its west tower and a spire seen from across the city, the tallest thing in the realm), its
   palace (four storeys and tall corner turrets over the bailey), a guild hall's tower (the mining guilds' great hall):
   storeys, storey height, a tower, a banner and the towers' measures (tw: s the tower's side in tiles, up how far it
   rises over the roof, cap the spire's or cap's height; ts, tup, tcap the same for corner turrets) */
const GRAND = {cathedral: {st: 2, tall: 1.6, tw: {s: 4.4, up: 60, cap: 120}}, palace: {st: 4, banner: 1, tw: {ts: 3, tup: 60, tcap: 40}}, guildhall: {st: 3, tower: 'pyramid', banner: 1, tw: {up: 30, cap: 34}}};
/* a tower's measures (the spire, the guild's pyramid tower, a bell cote) and the corner turrets', a grand building's by
   its tw; everything else as it always was */
const towerOf = (sp, w, h, hz, rise) => { const T = sp.tw || {}, s = T.s || (sp.tower === 'bell' ? 1.6 : Math.min(3.2, Math.max(2.4, Math.min(w, h)*.32)));
  return {s, tz: sp.tower === 'spire' ? hz + rise + (T.up || 34) : sp.tower === 'pyramid' ? hz + rise + (T.up || 24) : hz + rise + 8, cap: sp.tower === 'spire' ? T.cap || 64 : sp.tower === 'pyramid' ? T.cap || 26 : 14}; };
const turretsOf = (sp, w, h, hz) => { const T = sp.tw || {}; return {s: T.ts || Math.min(3, Math.max(2, Math.floor(Math.min(w, h)/4))), tz: hz + (T.tup || 34), cap: T.tcap || 30}; };
/* how tall a building stands at its highest (px over the ground): its roof's ridge, a tower's spire, its turrets */
export function tallOf(sp){ const {w, h, hz} = sp, run = sp.ridge === 'x' ? h/2 : w/2, rise = sp.roof === 'crenel' ? 6 : Math.round(Math.min(sp.kind === 'tent' ? 40 : sp.guild ? 72 : 50, run*11*sp.steep) + (sp.kind === 'tent' ? 6 : 4));
  const T = sp.tower ? towerOf(sp, w, h, hz, rise) : null, U = sp.towers ? turretsOf(sp, w, h, hz) : null; return Math.max(hz + rise, T ? T.tz + T.cap : 0, U ? U.tz + U.cap : 0); }

/* the guild's own buildings (iq-m5-036), one per hall room in the Guild Quarter, grey stone and slate (P.kind 'guild').
   b.tier (1..5) adds finish as the room rises, never changing the footprint: banners, a cupola, lamps by the door,
   flowers. Fields: st storeys, tall (storey height), roof, ridge ('y': the gable to the front), steep, chim (n, or by
   length), hearth (its smoke always rises), vent (a steam vent, from that tier), big (a smithy's chimney and soot),
   bigChim (great chimneys), banner (from that tier), gallery (banners between the windows), cupola (from that tier),
   cote (a bell cote on the front gable), rose (a round window in the gable, from that tier), lancet (tall arched
   windows), arched (stained glass), flag (a banner on the cap), heavy (big blocks), rough (rubble), quoins (dressed
   corners), barred (iron bars), ironDoor, stalls (stable doors along the front), win [width (tiles), height, sill] */
const GUILD = {
  // iq-m5-055, each by its use: buttress (stepped buttresses down the long walls), ivy, roses (climbing roses with it),
  // porch (a slated hood over the front door), ws / wsg (the upper / ground storeys' windows: 'mull' mullioned and leaded,
  // 'round' round-headed, 'pair' two round lights); every guild building has dressed quoins, a plinth and string courses
  g_great: {st: [2, 2], tall: 1.15, imp: 1, roof: 'hip', steep: 1.25, chim: 2, bigChim: 1, hearth: 1, banner: 1, cupola: 3, quoins: 1, lamps: 1, buttress: 1, porch: 1, ws: 'round', ivy: 1},
  g_barracks: {st: [2, 2], chim: -5, banner: 2, lamps: 1, buttress: 1, porch: 1, ws: 'pair', ivy: 1},
  g_tavern: {st: [2, 2], chim: 2, hearth: 1, sign: 'mug', flowers: 1, shutters: 1, lamps: 1, porch: 1, ws: 'mull', ivy: 1, roses: 1},
  g_infirmary: {st: [2, 2], chim: 1, vent: 2, sign: 'cross', flowers: 1, shutters: 1, lamps: 1, roof: 'hip', porch: 1, ws: 'round', ivy: 1, roses: 1},
  g_chapel: {st: [1, 1], tall: 1.6, imp: 1, ridge: 'y', steep: 1.2, cote: 1, rose: 2, lancet: 1, arched: 1, quoins: 1, lamps: 1, buttress: 1, ivy: 1},
  g_archive: {st: [2, 2], imp: 1, roof: 'hip', dormers: 1, chim: 1, quoins: 1, lamps: 1, ws: 'round', ivy: 1},
  g_forge: {st: [1, 1], tall: 1.2, chim: 1, big: 1, soot: 1, sign: 'anvil', rough: 1, wide: 1, lamps: 1},
  g_armoury: {st: [1, 1], tall: 1.3, imp: 1, roof: 'hip', steep: .9, sign: 'shield', banner: 2, quoins: 1, barred: 1, win: [.24, 9, 16], lamps: 1, buttress: 1, ivy: 1},      // (iq-m5-073) a stout stone store beside the forge, its window barred
  g_maproom: {st: [3, 3], tall: 1.05, imp: 1, roof: 'pyramid', steep: 1.7, flag: 1, quoins: 1, win: [.24, 13, 0], lamps: 1, ivy: 1},
  g_vault: {st: [1, 1], tall: 1.3, imp: 1, roof: 'hip', steep: .75, heavy: 1, quoins: 1, barred: 1, ironDoor: 1, win: [.26, 8, 20], lamps: 1, buttress: 1},
  g_trophy: {st: [1, 1], tall: 1.55, imp: 1, roof: 'hip', lancet: 1, arched: 1, gallery: 1, quoins: 1, ironDoor: 1, lamps: 1, buttress: 1},      // (11 Dec, the user: "a proper gate door": iron-bound, as the treasure house's)
  g_gatelodge: {st: [2, 2], imp: 1, chim: 1, steep: 1.15, quoins: 1, win: [.26, 10, 0], lamps: 1, ivy: 1},
  g_lodge: {st: [1, 2], chim: 1, shutters: 1, flowers: 1, lamps: 1, porch: 1, ws: 'mull', ivy: 1, roses: 1},
  g_stables: {st: [1, 1], tall: 1.1, wide: 1, stalls: 1, lamps: 1, ivy: 1},
  g_guest: {st: [2, 2], chim: 2, shutters: 1, flowers: 1, dormers: 1, lamps: 1, porch: 1, ws: 'mull', ivy: 1, roses: 1},
  // the staff house (iq-m5-349): two storeys of plainer coursed stone, paired lights, shutters, a washing line's worth of
  // homeliness (flowers at the sills), its two great end stacks the mass grammar's (world/masses.js)
  g_counting: {st: [2, 2], tall: .9, hearth: 1, shutters: 1, lamps: 1, porch: 1, ws: 'mull', quoins: 1},      // (RAID-HALL: the Counting House, the Steward's office: mullioned windows, a porch over its door)
  g_staffhouse: {st: [2, 2], tall: .96, hearth: 1, shutters: 1, flowers: 1, lamps: 1, porch: 1, ws: 'pair', ivy: 1},
  // the Treasury's new wings (Treasury II, H1; sim/wings.js, plots in sim/hallgrid.js WINGS_B), in the same grey stone
  g_library: {st: [2, 2], imp: 1, roof: 'hip', dormers: 1, lancet: 1, quoins: 1, chim: 1, lamps: 1, banner: 1, buttress: 1, ivy: 1},
  g_observatory: {st: [3, 3], tall: 1.1, imp: 1, roof: 'pyramid', steep: 1.9, flag: 1, quoins: 1, win: [.22, 12, 0], lamps: 1},
  g_heroes: {st: [1, 1], tall: 1.6, imp: 1, roof: 'hip', lancet: 1, arched: 1, gallery: 1, quoins: 1, banner: 1, lamps: 1, buttress: 1},
  g_menagerie: {st: [1, 1], tall: 1.15, wide: 1, stalls: 1, barred: 1, rough: 1, lamps: 1, ivy: 1},
  g_bathhouse: {st: [1, 1], tall: 1.25, roof: 'hip', vent: 1, chim: 1, hearth: 1, shutters: 1, flowers: 1, lamps: 1, porch: 1, ws: 'round', roses: 1, ivy: 1},
  // the Garrison Ward (iq-m5-218, the guild growth's G4; sim/hallgrid.js WARD_B), new work in the same grey stone: the mess
  // hall low and long with its hearths; the Bunkhouse a long house that takes its second floor at tier III; Captains' Row a
  // terrace of small houses, a pennant over each door; the Long Barracks two storeys of coursed ashlar; the Garrison Keep a
  // tall gate tower with its flag, banners and a beacon at rank S (its tier III)
  g_mess: {st: [1, 1], tall: 1.3, chim: 2, hearth: 1, lamps: 1, porch: 1, ws: 'round', ivy: 1, roses: 1},
  g_bunkhouse: {st: [1, 2], chim: -6, hearth: 1, shutters: 1, lamps: 1, porch: 2, ws: 'mull'},
  g_captains: {st: [2, 2], chim: -3, hearth: 1, shutters: 1, flowers: 1, lamps: 1, banner: 1, gallery: 1, ws: 'mull', ivy: 1},
  g_longbarracks: {st: [2, 2], tall: 1.05, imp: 1, roof: 'hip', chim: -5, quoins: 1, buttress: 1, banner: 2, lamps: 1, ws: 'pair'},
  // the Dormer House (12 Dec, sim/hall.js ROOMS.dormer): a tall house of bunks in the same grey stone, its attic of beds
  // lit by dormers along a steep roof, mullioned lights and shutters below, a slated porch over its west door
  g_dormer: {st: [2, 2], tall: 1.04, steep: 1.25, chim: -4, hearth: 1, dormers: 1, shutters: 1, quoins: 1, lamps: 1, porch: 1, ws: 'mull', ivy: 1},
  // the Master Emeritus's house (iq-m5-321, sim/alastair.js): a fine house of two storeys and its attics in the same grey stone,
  // a hipped roof with dormers and two great stacks, mullioned windows with shutters, a porch over the door, the family's
  // banner and a lantern cupola, roses and ivy on its walls: the grandest home in the Quarter, and nobody's but theirs
  g_emeritus: {st: [2, 2], tall: 1.18, imp: 1, roof: 'hip', steep: 1.1, chim: 2, bigChim: 1, hearth: 1, dormers: 1, banner: 1, cupola: 1, quoins: 1, lamps: 1, buttress: 1, porch: 1, ws: 'mull', shutters: 1, flowers: 1, ivy: 1, roses: 1},
  // what the rooms' tiers add outside (iq-m5-336a, sim/hallgrid.js ROOM_GROW), each its own build in the Quarter's stone: the
  // tavern's barrel store a low lean-to and its guests' stable with stall doors; the great hall's side aisles low under hips
  // with tall arched lights and buttresses; the Barracks' wash-house with its copper's chimney and steam; the infirmary's ward
  // wing two storeys with round-headed lights, its bath house steaming; the forge's charcoal store of rubble, sooted, and its
  // foundry tall with a great stack; the armoury's barred store of heavy blocks, its door iron
  g_store: {st: [1, 1], tall: .85, roof: 'hip', steep: .8, wide: 1, rough: 1, lamps: 1, ivy: 1},
  g_gueststable: {st: [1, 1], tall: .95, wide: 1, stalls: 1, lamps: 1, ivy: 1},
  g_aisle: {st: [1, 1], tall: 1.05, imp: 1, roof: 'hip', steep: .75, lancet: 1, arched: 1, quoins: 1, buttress: 1, lamps: 1},
  g_washhouse: {st: [1, 1], tall: 1, roof: 'hip', chim: 1, vent: 1, hearth: 1, ws: 'round', shutters: 1, lamps: 1, ivy: 1},
  g_ward: {st: [2, 2], roof: 'hip', chim: 1, ws: 'round', shutters: 1, flowers: 1, lamps: 1, porch: 0, ivy: 1, roses: 1},
  g_bathwing: {st: [1, 1], tall: 1.1, roof: 'hip', vent: 1, chim: 1, hearth: 1, ws: 'round', lamps: 1, roses: 1},
  g_coalstore: {st: [1, 1], tall: .9, roof: 'hip', steep: .8, rough: 1, soot: 1, wide: 1, lamps: 1},
  g_foundry: {st: [1, 1], tall: 1.3, rough: 1, big: 1, soot: 1, chim: 1, wide: 1, lamps: 1},
  g_armstore: {st: [1, 1], tall: 1.1, imp: 1, roof: 'hip', steep: .8, heavy: 1, quoins: 1, barred: 1, ironDoor: 1, win: [.24, 8, 18], lamps: 1},
  // (iq-m5-336b) the trophy hall's beast hall (tall, lancet lights, buttressed), the archive's muniment room (a narrow
  // stone strongroom, barred), the treasure house's guardroom (low and heavy), the training yard's kit shed (timber)
  g_beasthall: {st: [1, 1], tall: 1.45, imp: 1, roof: 'hip', lancet: 1, arched: 1, quoins: 1, buttress: 1, lamps: 1, ivy: 1},
  g_muniment: {st: [1, 1], tall: 1.15, imp: 1, roof: 'hip', steep: .9, heavy: 1, quoins: 1, barred: 1, win: [.22, 8, 16], lamps: 1},
  g_guardroom: {st: [1, 1], tall: .95, imp: 1, roof: 'hip', steep: .7, heavy: 1, quoins: 1, barred: 1, lamps: 1},
  g_yardshed: {st: [1, 1], tall: .85, roof: 'hip', steep: .8, rough: 1, wide: 1, lamps: 1},
  // the guild's chapter house in a town (CQ5, sim/chapter.js): the Quarter's grey stone and slate on a hall-house, its
  // tier its stage (I to III, UP below), its city's touch laid over it (CHAPTER_TOUCH by the town's kind)
  g_chapter: {st: [1, 1], tall: 1.15, imp: 1, roof: 'hip', steep: 1.05, chim: 1, hearth: 1, quoins: 1, lamps: 1, porch: 1, ws: 'mull', shutters: 1, ivy: 1},
  g_keep: {st: [3, 3], tall: 1.1, imp: 1, roof: 'pyramid', steep: 1.6, flag: 1, heavy: 1, quoins: 1, barred: 1, banner: 3, cupola: 3, win: [.24, 10, 0], lamps: 1, buttress: 1}};
/* tiers IV and V outside (iq-m5-218, G4; the design: "tiers IV and V change the outside (a storey, a wing, a tower, finer
   windows and banners), so the Quarter at rank S no longer looks like the Quarter at rank C"): what each use gains at
   tier 4 and at 5, laid over its own spec (st a storey more, tall a raised roof, the rest the fields above). A lodging's
   tiers are 1 to 3: its 'up' is read by its own tier (the Bunkhouse's second floor at 3) */
const UP = {
  g_barracks: {3: {st: 3}, 4: {dormers: 1}, 5: {banner: 1, cupola: 1}},              // III an upper storey (iq-m5-336a: the design's table); IV dormers over its drill yard; V its banner and lantern (the wash-house range, sim/hallgrid.js ROOM_GROW)
  g_tavern: {3: {st: 3}, 4: {gallery: 1}, 5: {banner: 1, cupola: 1}},                             // III a storey with rooms (iq-m5-336a); IV a gallery upstairs; V the brewhouse's louvre
  g_infirmary: {4: {buttress: 1, tall: 1.08}, 5: {cupola: 1, banner: 1}},                    // IV a herb cloister; V a second ward
  g_yard: {},
  g_archive: {4: {lancet: 1, tall: 1.1}, 5: {cupola: 1, banner: 1}},             // IV a scriptorium's tall lights; V a lantern over the map table
  g_vault: {4: {tall: 1.42}, 5: {banner: 1, cupola: 1}},                        // IV a strongroom's raised roof (iq-m5-336b); V the guild's banner over its door
  g_maproom: {4: {banner: 1, cupola: 1}},                                       // IV the War Room's lantern and its banner (iq-m5-336b)
  g_forge: {4: {bigChim: 1, chim: 2}, 5: {vent: 1, banner: 1}},                              // IV a second hearth; V the trip hammer's steam
  g_armoury: {3: {st: 2, tall: 1.05}, 4: {tall: 1.1}, 5: {gallery: 1, cupola: 1}},      // III a stone storey (iq-m5-336a); V the gallery of arms over its door (src/world/masses.js)
  g_chapel: {4: {cupola: 1, tall: 1.75}, 5: {rose: 1, banner: 1}},                           // IV a bell tower; V the rose window's stained glass
  g_trophy: {4: {tall: 1.75}, 5: {cupola: 1, banner: 1}},                                    // IV a gallery; V a great hall for the largest beasts
  g_bunkhouse: {3: {st: 2}, 5: {banner: 1}},      // (V, 12 Dec: the guild's banner over the longest range; IV the range longer, sim/hallgrid.js growFoot)
  g_keep: {3: {banner: 1, cupola: 1}},
  g_dormer: {3: {tall: 1.1}, 4: {buttress: 1}, 5: {banner: 1, cupola: 1}},      // (12 Dec: III a higher roof for its attic, IV buttresses down its long walls, V the guild's banner and a lantern; the range longer each tier, sim/hallgrid.js growFoot)
  g_chapter: {2: {st: 2, banner: 1, flowers: 1}, 3: {cupola: 1, gallery: 1, tall: 1.22, flag: 1, buttress: 1}}};      // (CQ5: II a storey and the guild's banner; III its lantern, gallery and flag)
/* each city's own touch on its chapter house (CQ5): the capital's tall lights and buttresses, the port's shutters and
   flag, the mining town's heavy sooted blocks and barred windows, the hold's steep roof and great hearths */
const CHAPTER_TOUCH = {capital: {lancet: 1, arched: 1, buttress: 1, roses: 1}, port: {roof: 'gable', ridge: 'y', steep: 1.2, shutters: 1, cote: 1, ws: 'round', flowers: 1}, mining: {heavy: 1, soot: 1, big: 1, barred: 1, ivy: 0, rough: 1}, hold: {roof: 'gable', steep: 1.6, chim: 2, bigChim: 1, ws: 'pair', ivy: 0}};
const upOf = (svc, tier) => { const U = UP[svc] || {}, o = {}; for (let t = 1; t <= tier; t++) Object.assign(o, U[t] || {}); return o; };
export const GUILD_USES = Object.keys(GUILD);
const GUILD_COLOURS = ['#2c3a78', '#f2c55e'];       // the guild's banner: deep blue and gold, as on the hall's flag
const GUILD_SHUTTER = '#46586e';

/* Cinderhold's buildings that work with fire (iq-m5-085): a furnace mouth glowing at the foot of a wall, its soot fanned
   up the stone above it, sparks at the mouth, its light on the street at night */
const HOT = {smithy: 1, forge: 1, anvilhall: 1, bellfoundry: 1, glassworks: 1, pithead: 1, bothy: 1, furnacehouse: 1, cuttershall: 1};
/* the fitters' shop reads its place's own craft (iq-m5-189): furs in Hrimgard, oilcloth in Reedmarsh, ash veils in
   Cinderhold, sharkskin in Saltmere, silk in Highmoor */
export const FITTER_SIGN = {hrimgard: 'hide', reedmarsh: 'drop', cinderhold: 'veil', saltmere: 'shark', highmoor: 'spool'};
/* where a hot building's furnace mouth goes: on the front (A) or side (B) wall, as far from its doors as it can be, at
   least a pace and a half off them and a tile in from the corners; null when no wall has room */
function furnOf(b, doors){ for (const side of b.w >= 4 ? ['A', 'B'] : ['B', 'A']){ const len = side === 'A' ? b.w : b.h; if (len < 3) continue; let best = null, bd = -1;
    for (let at = 1.2; at <= len - 1.2; at += .5){ const dd = Math.min(9, ...doors.filter(d => d.side === side).map(d => Math.abs(d.at - at))); if (dd >= 1.5 && dd > bd + .01){ bd = dd; best = at; } }
    if (best != null) return {side, at: best}; }
  return null; }
/* the north's building forms by style (M6.7): low (storey height), steep (roof), sparse windows, horns (a home's chance of
   carved gable horns; halls always), gable (no hipped roofs), base (the plinth's stone) */
const NORTH_FORM = {whalebone: {low: .78, steep: 1.25, sparse: 2, horns: .5, gable: 1}, stave: {low: .92, steep: 1.3, sparse: 1.5, horns: .35, gable: 1, base: 'fellstone'},
  fellstown: {low: .9, steep: 1.15, sparse: 1.6, horns: 0, gable: 1}, fells: {low: .82, steep: 1.2, sparse: 2, horns: 0, gable: 1}, fellslate: {low: .9, steep: 1.1, sparse: 1.6, horns: 0, gable: 1},
  rime: {low: .72, steep: 1.1, sparse: 2.4, horns: 0, gable: 1}, trapper: {low: .78, steep: 1.2, sparse: 2.4, horns: .2, gable: 1}, refuge: {low: .8, steep: 1.2, sparse: 2.2, horns: 0, gable: 1},
  stockade: {low: .85, steep: 1.2, sparse: 2, horns: .2, gable: 1}, lodge: {low: .85, steep: 1.25, sparse: 1.8, horns: .4, gable: 1}, hollow: {low: .85, steep: 1.2, sparse: 1.8, horns: 0, gable: 1},
  amber: {low: .95, steep: 1.2, sparse: 1.3, horns: .15, gable: 1}, raft: {low: .82, steep: 1.1, sparse: 1.8, horns: 0, gable: 1}, boom: {low: .95, steep: 1, sparse: 1.3, horns: 0},
  glasswork: {low: .9, steep: 1.1, sparse: 1.5, horns: 0, gable: 1}, redstone: {low: .88, steep: 1.1, sparse: 1.8, horns: 0, gable: 1}, cloister: {low: .95, steep: 1.2, sparse: 1.6, horns: 0, gable: 1}};
/* the north's cottages, each its own (the coordinator's third pass): walls, roofs and how many keep a stone plinth, by style */
const NORTH_HOME = {stave: {walls: ['tarred', 'tarred', 'planks', 'sod'], roofs: ['turf', 'turf', 'shingle', 'thatch'], plinth: .3}, whalebone: {walls: ['sod', 'sod', 'fellstone', 'tarred'], roofs: ['turf', 'turf', 'stoneturf'], plinth: .2},
  fells: {walls: ['fellstone', 'fellstone', 'sod', 'logs'], roofs: ['stoneturf', 'turf', 'slate'], plinth: .5}, fellstown: {walls: ['fellstone', 'fellstone', 'logs'], roofs: ['stoneturf', 'slate', 'turf'], plinth: .5},
  fellslate: {walls: ['fellstone', 'logs'], roofs: ['slate', 'stoneturf'], plinth: .5}, amber: {walls: ['tarred', 'planks', 'logs', 'bark'], roofs: ['shingle', 'shingle', 'barkroof', 'turf'], plinth: .35},
  lodge: {walls: ['logs', 'logs', 'bark'], roofs: ['barkroof', 'shingle', 'turf'], plinth: .2}, stockade: {walls: ['logs', 'logs', 'bark'], roofs: ['barkroof', 'shingle'], plinth: .2},
  hollow: {walls: ['logs', 'bark', 'clapboard'], roofs: ['shingle', 'barkroof', 'turf'], plinth: .2}, trapper: {walls: ['logs', 'logs', 'bark'], roofs: ['barkroof', 'turf', 'snow'], plinth: .1},
  refuge: {walls: ['fellstone', 'logs'], roofs: ['stoneturf', 'snow'], plinth: .4}, cloister: {walls: ['fellstone', 'fellstone', 'logs'], roofs: ['slate', 'stoneturf'], plinth: .6}};
/* the plan of a building (b: its footprint and doors from the layout; P: its place); seeded, so it never changes */
export const USES = Object.keys(USE);
export function makeSpec(b, P){
  const st = styleOf(P), u = USE[b.svc] || USE.home, G = b.grand && GRAND[b.grand] || null, seed = hashSeed('bld', P.id, b.x, b.y), h0 = n => ((seed >>> (n % 24)) ^ (seed * (n + 7))) >>> 0;
  const rf = k => (h0(k) % 1000) / 1000;
  if (P.kind === 'guild' && GUILD[b.svc]) return guildSpec(b, P, st, seed, h0);
  if (b.chapter) return guildSpec(Object.assign({}, b, {svc: 'g_chapter', tier: b.cstage || 1, retier: b.craise || 0}), P, STYLE.guild, seed, h0);      /* (the guild's chapter house in a town, CQ5) */
  if (st.tent || (P.moving && STYLE_KEY.get(st) === 'rime')) return tentSpec(b, P, st, seed, u, rf);      /* (Hearthwain's sledge-houses and great tents of felt, iq-m5-352) */
  const imp = !!u.imp, poor = b.poor || u.poor;
  const look = imp ? st.imp : poor ? st.poor : {wall: st.wall, roof: st.roofs[h0(1) % st.roofs.length]};
  const area = b.w*b.h, small = area < 30;
  let storeys = u.st[0] + Math.floor(rf(2)*(u.st[1] - u.st[0] + 1));
  if (b.svc === 'home'){ storeys = poor || small ? 1 : P.kind === 'capital' ? 2 + (rf(3) < .3 ? 1 : 0) : P.kind === 'village' ? 1 + (rf(3) < .25 ? 1 : 0) : 1 + (rf(3) < .55 ? 1 : 0); }
  if (P.kind === 'hold' || P.kind === 'stilt') storeys = Math.min(storeys, b.svc === 'castle' ? 2 : 2);
  if (P.kind === 'stilt' && b.svc === 'home') storeys = 1;                    // fishers' huts on the fen
  if (G) storeys = G.st; else if (b.st && !poor) storeys = b.st;          // a great city's: a landmark's storeys, a quarter's (its merchants' three)
  if (b.low) storeys = b.svc === 'home' ? 1 : Math.min(storeys, 2);          // on the near side of a square: low, so the square is seen
  const hz = Math.round(storeys*SH*(G && G.tall || u.tall || 1)) + 4;
  const roof = u.roof || (area >= 120 && b.svc !== 'longhouse' && b.svc !== 'temple' ? 'hip' : 'gable');
  const ridge = b.svc === 'temple' ? (b.w >= b.h ? 'x' : 'y') : b.w >= b.h ? 'x' : 'y';
  const steep = (st.steep || 1)*(u.steep || 1)*(look.roof === 'thatch' ? 1.12 : 1);
  const SPEC = ownLook(b, P, {kind: 'house', w: b.w, h: b.h, svc: b.svc, seed, storeys, hz, roof, ridge, steep, imp, poor, rich: !!b.rich, style: STYLE_KEY.get(st) || 'town', grandPalace: b.grand === 'palace',
    wall: u.wall || look.wall, base: u.wall || (imp || poor ? look.wall : st.base || look.wall), timber: !u.wall && !!st.timber && !imp && !(poor && look.wall === 'wattle' && rf(4) < .5), roofMat: u.roofMat || look.roof,
    soot: !!(st.soot || u.soot), chim: b.chim || (u.chim != null ? u.chim : 0), big: !!u.big, sign: b.svc === 'fitter' && FITTER_SIGN[P.id] || u.sign, awning: u.awning, banner: G && G.banner || u.banner, flowers: u.flowers || (b.svc === 'home' && !poor && rf(5) < .45 && st.wall !== 'logs'),
    dormers: u.dormers || (b.svc === 'home' && storeys >= 2 && rf(6) < .35), tower: G && G.tower || u.tower, towers: u.towers, ...(G ? {tw: G.tw, grand: b.grand} : {}), arched: u.arched, wide: u.wide, steam: u.steam,
    ...(u.arcade ? {arcade: 1} : {}), ...(u.barred ? {barred: 1, ironDoor: 1} : {}), ...(u.quoins ? {quoins: 1} : {}), ...(u.horns ? {horns: 1} : {}), ...(u.louvre ? {louvre: 1} : {}), ...(u.bigChim ? {bigChim: 1} : {}),
    shutter: SHUTTER[h0(7) % SHUTTER.length], bannerC: b.cols || BANNER[h0(8) % BANNER.length], doors: (b.doors || []).map(([dx, dy, sx, sy]) => ({side: sy === 1 ? 'A' : sx === 1 ? 'B' : null, at: sy === 1 ? dx - b.x + (b.w >= 8 ? 1 : .5) : dy - b.y + (b.h >= 8 ? 1 : .5), two: sy === 1 ? b.w >= 8 : b.h >= 8})).filter(d => d.side),
    snow: !u.roofMat && look.roof === 'snow', ...(st.soot ? cinderOf(b, u) : {}),
    ...(b.greatWork ? {work: b.greatWork, fit: b.fit || null, ...(b.greatWork === 'markethall' && b.fit !== 'frost' && b.fit !== 'fen' ? {arcade: 1} : {}), quoins: 1} : {})});      // (the guild's own town works in the town's style: its landmark's form, the market hall's open arcade, iq-m5-341)
  /* the north's forms (M6.7, iq-m5-352, the coordinator: "Holds should read as holds (palisades, longhouses, turf)"):
     homes one storey and low under long steep roofs that come down near the ground, a few small windows deep in thick
     walls (the cold kept out), carved gable horns on the halls of the stave and hold styles, no flower boxes or dormers;
     the sledge-houses and trappers' cabins lower still. Each style's own measure, read from NORTH_FORM */
  const NF = NORTH_FORM[STYLE_KEY.get(st)];
  if (NF && !G && P.north){ if (b.svc === 'home' || NF.allLow) SPEC.storeys = Math.min(SPEC.storeys, b.svc === 'home' ? 1 : 2);
    SPEC.hz = Math.round(SPEC.storeys*SH*NF.low*(u.tall || 1)) + 4; SPEC.steep = (SPEC.steep || 1)*NF.steep; SPEC.sparse = NF.sparse; SPEC.flowers = false; SPEC.dormers = false;
    if (NF.horns && (b.svc !== 'home' || rf(9) < NF.horns)) SPEC.horns = 1; if (SPEC.roof === 'hip' && NF.gable) SPEC.roof = 'gable'; if (SPEC.horns && /^(longhouse|meadhall|sagahouse|lawhouse)$/.test(b.svc)) SPEC.longhall = 1; if (NF.base) SPEC.base = NF.base; if (/^(smithy|forge)$/.test(b.svc) && SPEC.doors){ SPEC.furn = furnOf(b, SPEC.doors); SPEC.hot = true; SPEC.forgeNorth = 1; }      /* (a northern smithy shows its forge's glowing mouth in the wall, iq-m5-353, after the stave smithy on docs/art/north/12_buildings.png) */
    const NS = /^(boom|glasswork|redstone)$/.test(STYLE_KEY.get(st)) ? 'redstone' : 'fellstone'; if (SPEC.base === 'stone') SPEC.base = NS; if (SPEC.wall === 'stone') SPEC.wall = NS;
    if (/brick/.test(SPEC.wall) && NS !== 'redstone') SPEC.wall = st.wall; if (/brick/.test(SPEC.base) && NS !== 'redstone') SPEC.base = st.base || st.wall;      /* (no southern brick warehouses in the north: its own timber, sod or stone) */
    /* never a row of the same box (the coordinator's third pass): each home its own silhouette by its seed: a low cot
       with its roof near the ground and no plinth, a narrow net-loft or store of two storeys under a steep roof, or the
       plain longhouse; a third with the gable turned to the lane; its height a little more or less */
    if (b.svc === 'home'){ const V = rf(12), HW = NORTH_HOME[STYLE_KEY.get(st)];
      if (HW){ SPEC.wall = HW.walls[h0(16) % HW.walls.length]; SPEC.roofMat = HW.roofs[h0(17) % HW.roofs.length]; SPEC.base = rf(18) < HW.plinth ? SPEC.base : SPEC.wall; SPEC.timber = false; }      /* (each cottage its own walls and roof from its country's: tarred boards, weathered grey boards, sod; turf, shingle, reed thatch) */
      if (V < .34){ SPEC.hz = Math.round(SPEC.hz*.8); SPEC.steep *= 1.18; SPEC.base = SPEC.wall; SPEC.chim = rf(14) < .7 ? 1 : 0; }
      else if (V < .58 && b.w*b.h <= 25){ SPEC.storeys = 2; SPEC.hz = Math.round(2*SH*NF.low) + 4; SPEC.steep *= 1.3; }
      else SPEC.hz = Math.round(SPEC.hz*(.92 + rf(15)*.2));
      if (rf(13) < .34 && Math.min(b.w, b.h) >= 4) SPEC.ridge = SPEC.ridge === 'x' ? 'y' : 'x'; } }      /* (no pale southern ashlar in the north: its own stone) */
  /* a town's landmark shaped by its country (BC6, src/world/masses.js townMassesOf); homes and shops keep the old box */
  const TM = b.grand || b.cond ? [] : townMassesOf(Object.assign({cond: b.cond}, SPEC)); if (TM.length) SPEC.masses = TM;
  /* R10b (signed off 1 Dec): a town's homes, inns, shops, temples and guildhalls as ranges and bays (view/rangeart.js), its
     eaves and roof from the model; a burned or ruined one keeps the old painting, which knows how to burn */
  const RG = !b.cond || b.cond === 'new' ? rangeOf(SPEC) : null;
  if (RG) SPEC.range = Object.assign(RG, {st: SPEC.storeys, v: seed % 97}, rangeMats(SPEC));
  return SPEC;
}
/* a key building's own form and sign (iq-m5-269, src/world/identity.js): an inn's or tavern's gable to the street or its
   ridge along it, a jettied upper storey, a porch, a coaching arch, a bay window, an outside stair, a hipped roof, a
   storey more, lanterns, window boxes; its sign's device and board; a shop's frontage the same way, a temple's tower */
function ownLook(b, P, sp){ if (!P || P.kind === 'guild' || b.grand || sp.poor) return sp; const nth = Math.max(0, (+String(b.id || '').split('-')[1] || 1) - 1);
  const L = buildingLook(P, b.svc, nth); if (!L || !L.form) return sp; const F = L.form, two = sp.storeys >= 2;
  if (F.gable) sp.ridge = 'y'; else if (F.hip || b.svc === 'inn' || b.svc === 'tavern') sp.ridge = b.w >= b.h ? 'x' : 'y';
  const pub = b.svc === 'inn' || b.svc === 'tavern', imp = sp.imp;
  if (F.hip && sp.roof === 'gable') sp.roof = 'hip'; else if (!F.hip && pub && sp.roof === 'hip') sp.roof = 'gable';      // (a big house hipped only when its form says so)
  if (F.up && sp.storeys < 3 && !b.low){ sp.storeys++; sp.hz += SH; }
  if (F.porch) sp.porch = 1; if (F.dormers && Math.min(b.w, b.h) >= 6) sp.dormers = 1; if (F.lamps) sp.lamps = 1; if (F.flowers && !imp) sp.flowers = 1;
  if (F.awning != null && sp.awning != null && !imp) sp.awning = F.awning;
  if (F.jetty && (two || F.up) && !imp) sp.jetty = 1; if (F.bay && !imp) sp.bay = 1;      /* (a temple, a guild hall or a bank keeps its dressed stone: no jetty, bay or window boxes) */ if (F.arch && b.w >= 7) sp.yardArch = 1; if (F.stair && (two || F.up) && b.h >= 5) sp.outStair = 1;
  if (L.device) sp.sign = L.device; if (L.board && BOARDS[L.board]) sp.board = BOARDS[L.board];
  if (b.svc === 'temple' && L.tower && !b.grand) sp.tower = L.tower;
  sp.own = (F.id || '') + ':' + (L.device || '') + ':' + (L.board || ''); return sp; }
export const OWN_LOOK = ownLook;
/* a building of the Cinder Reach (iq-m5-085): its stone dressed and sooted, iron at its doors and windows, a furnace mouth
   where it works with fire */
function cinderOf(b, u){ const doors = (b.doors || []).map(([dx, dy, sx, sy]) => ({side: sy === 1 ? 'A' : sx === 1 ? 'B' : null, at: sy === 1 ? dx - b.x + (b.w >= 8 ? 1 : .5) : dy - b.y + (b.h >= 8 ? 1 : .5)})).filter(d => d.side);
  return {cinder: 1, furn: HOT[b.svc] ? furnOf(b, doors) : null, hot: !!HOT[b.svc]}; }
/* a guild building's plan (iq-m5-036). b.tier 1..5, b.raising (0, 1]: being built, its walls that far up (rounded to
   quarters; 1: the walls up and the roof's bare rafters on); b.cond 'worn': the great hall only patched up (moss and
   weather streaks, odd slates, no banners). P.banner [c0, c1] the guild's colours (else deep blue and gold) */
/* the stages of a room being raised (iq-m5-198, the user, 11 Nov: "building in the guild hall should have interim stages
   of construction so it looks WIP"): b.stage 1 the footings and first courses set out, 2 the walls to about half height
   in scaffolding with a hoist, 3 the walls up and the roof's timbers on, 4 the roof being slated and the windows going
   in, the scaffolding coming down (view/buildsite.js reads the stage from the project); b.retier a new tier going on a
   standing building: scaffolding up one face and the materials by its door */
const STAGE_RAISE = {1: .12, 2: .5, 3: 1, 4: 1};
function guildSpec(b, P, st, seed, h0){
  const stage = b.stage >= 1 && b.stage <= 4 ? b.stage | 0 : 0;
  const tier0 = Math.max(1, Math.min(5, b.tier | 0 || 1)), u = Object.assign({}, GUILD[b.svc], b.touch && CHAPTER_TOUCH[b.touch], upOf(b.svc, tier0)), tier = tier0, raising = stage ? STAGE_RAISE[stage] : b.raising > 0 && b.raising < 1.0001 ? Math.max(.25, Math.min(1, Math.round(b.raising*4)/4)) : 0;
  const cond = b.cond || null, worn = cond === 'worn', area = b.w*b.h, at = n => n != null && tier >= n && !worn && !raising;
  const storeys = b.svc === 'g_lodge' ? (area >= 30 ? 2 : 1) : typeof u.st === 'number' ? u.st : u.st[0];
  const hz = Math.round(storeys*SH*(u.tall || 1)) + 4, len = Math.max(b.w, b.h);
  const roof = u.roof || 'gable', ridge = u.ridge || (b.w >= b.h ? 'x' : 'y');
  const chim = u.chim < 0 ? Math.max(2, Math.round(len/-u.chim)) : u.chim || 0;
  const SP = {kind: 'house', guild: true, w: b.w, h: b.h, svc: b.svc, seed, tier, storeys, hz, roof, ridge, steep: (u.steep || 1)*(st.steep || 1), imp: !!u.imp, poor: false,
    wall: st.wall, base: st.base, timber: false, roofMat: st.roofs[0], soot: !!u.soot, chim, big: !!u.big, bigChim: !!u.bigChim, hearth: !!u.hearth, vent: at(u.vent),
    spire: b.spire | 0, sign: u.sign, awning: 0, banner: at(u.banner), gallery: !!u.gallery && !worn, cupola: b.spire ? 1 : at(u.cupola), cote: !!u.cote, rose: at(u.rose), lancet: !!u.lancet, arched: !!u.arched,
    flag: !!u.flag && !worn, heavy: !!u.heavy, rough: !!u.rough, quoins: !u.rough, barred: !!u.barred, ironDoor: !!u.ironDoor, stalls: !!u.stalls, shutters: !!u.shutters,
    flowers: at(u.flowers), dormers: !!u.dormers && Math.min(b.w, b.h) >= 7, lamps: at(u.lamps), win: u.win || null, tower: null, towers: null, wide: !!u.wide, steam: false,
    shutter: GUILD_SHUTTER, bannerC: P.banner || GUILD_COLOURS, arms: P.arms || null, cond, worn, raising, stage: stage || (raising ? (raising >= .8 ? 3 : 2) : 0), retier: !raising && b.retier ? Math.max(1, Math.min(4, b.retier | 0)) : 0, snow: !!P.snow,      /* (a northern guild's hall under its country's snow, R8) */
    buttress: !!u.buttress, porch: !!u.porch && !worn && !raising, ws: u.ws || null, wsg: u.wsg || null, ivy: !!u.ivy && !raising && (worn || tier >= 2 || ((seed >>> 5) & 1) === 1), roses: !!u.roses && !worn && tier >= 2,
    doors: (b.doors || []).map(([dx, dy, sx, sy]) => ({side: sy === 1 ? 'A' : sx === 1 ? 'B' : null, at: sy === 1 ? dx - b.x + (b.w >= 8 ? 1 : .5) : dy - b.y + (b.h >= 8 ? 1 : .5), two: sy === 1 ? b.w >= 8 : b.h >= 8})).filter(d => d.side)};
  /* a northern guild's own forms (R8 N-RIV): a longhall and steep-roofed outbuildings of timber on stone, carved gable
     horns, no southern quoins, ivy, roses, flower boxes, dormers or buttresses (st.hold the Hoarfast's, st.frontier the Shatter's) */
  if (st.hold || st.frontier){ Object.assign(SP, {quoins: false, ivy: false, roses: false, flowers: false, dormers: false, buttress: false, porch: false, gallery: false, lamps: false, lancet: false, arched: false, rose: false, cupola: false, ws: 'mull', wsg: 'mull', roof: 'gable', rough: true, timber: !!st.hold});
    SP.hz = Math.round(SP.hz*(st.hold ? .8 : .9)); if (st.hold){ SP.horns = 1; if (b.svc === 'g_great') SP.longhall = 1; } }
  /* the building's masses (BC2, src/world/masses.js), and what its main range gives up to them */
  const MM = massesOf(SP); if (MM.masses.length || Object.keys(MM.over).length){ SP.masses = MM.masses; Object.assign(SP, MM.over); }
  if (st.hold || st.frontier) Object.assign(SP, {lancet: false, arched: false, rose: false, cupola: false, gallery: false});      /* (the masses' southern glass undone again, R8) */
  /* R10b: our own Quarter's buildings through the range composer (view/rangeart.js quarterRange), whole when zoomed out; a building
     being raised, worn or re-tiered keeps the old painting, which knows its scaffolding */
  if (st === STYLE.guild && !SP.raising && !SP.worn){ const QR = quarterRange(SP), CM = HALL_LAND[P.country || String(P.style || '').replace('rival_', '')]; if (QR) SP.range = Object.assign(QR, {st: SP.storeys, v: seed % 97, livery: SP.bannerC}, CM); }      /* (BLD-RE: a rival's hall, or our seat moved to another country, in that country's walls and roofs) */      /* (its banners in the guild's livery: guildKey carries P.banner, so a new livery repaints) */
  if (st.hold && SP.masses) SP.masses = SP.masses.map(m => m.k === 'tower' ? Object.assign({}, m, {roof: 'pyr', roofMat: 'turf', clock: false, bell: false}) : m);      /* (a hold's towers under steep turf, never crenels or a southern spire, R8) */
  return SP;
}
/* the cache key for a guild building: its place, plot, use, tier, condition and how far it is raised (quarters) */
/* a guild's hall by its country (rival halls, sim/rivalhall.js COUNTRY; the moved seat, sim/newseat.js): the range's walls and roofs */
const HALL_LAND = {weald: {wall: 'wood', base: 'stone', roof: 'shingle'}, fen: {wall: 'brick', base: 'brick', roof: 'thatch'}, downs: {wall: 'pale', base: 'pale', roof: 'slate'}, cinder: {wall: 'cinderstone', base: 'cinderstone', roof: 'cindertile'},
  fells: {wall: 'rstone2', base: 'rstone2', roof: 'slate'}, hoarfast: {wall: 'logs', base: 'rstone2', roof: 'turf'}, shatter: {wall: 'rstone', base: 'rstone', roof: 'shingle'}};
export function guildKey(b, P){ const sp = makeSpec(b, P);
  return (P.id || 'hall') + (P.country ? '@' + P.country : '') + ':' + b.x + ',' + b.y + ':' + b.svc + ':' + b.w + 'x' + b.h + ':t' + (sp.tier || 1) + (sp.spire ? ':sp' + sp.spire : '') + (sp.raising ? ':r' + sp.raising + 's' + sp.stage : '') + (sp.retier ? ':n' + sp.retier : '') + (sp.cond ? ':' + sp.cond : '') + ':' + (sp.doors || []).map(d => d.side + d.at).join('') + (P.banner ? ':' + P.banner.join('') : '') + (P.arms ? ':' + P.arms.div + '/' + P.arms.em : ''); }      // (the guild's livery: new colours, new banners, sim/livery.js)
const FOOT_CANVAS = [{r: ['#c8a678', '#a88458', '#86643e', '#644828', '#3e2c18']}, {r: ['#e2c27a', '#caa45a', '#a8843e', '#82642a', '#56421a']},      /* oiled brown, ochre */
  {r: ['#d8a090', '#bc7c6c', '#9a5c50', '#784238', '#4c2822']}, {r: ['#ddd6c6', '#c6bda9', '#a69c86', '#7e7460', '#4e4638'], patch: 5}, {r: ['#ece2c8', '#dcd0b0', '#c4b690', '#a29270', '#76684e']}];      /* faded red, patched linen, plain */
function tentSpec(b, P, st, seed, u, rf){
  const big = b.w*b.h >= 30, stripes = st.stripes || b.svc === 'market' || b.svc === 'tavern' || b.svc === 'stage' || b.svc === 'fortune' || b.svc === 'mummerscart' || b.svc === 'beastwagon';
  const ground = P.region === 'frostspine';
  const round = P.moving ? {round: true, dwell: b.svc === 'home' && rf(11) < .4 ? 'lavvu' : 'yurt', look: (seed >>> 3) & 7, chief: b.svc !== 'home' && b.w*b.h >= 30} : {};      /* (the herders' town: round felt yurts and hide lavvus, never sheds, the coordinator's third pass) */
  /* the Foot of the Unending's tents (the user, 2 Dec: rows of near-identical grey canvas): each its own cloth by its plot
     (oiled brown, ochre, faded red, patched grey, plain; never a neighbour's: the plot's place picks it), its own pitch,
     height and roof, some patched (FOOT_CANVAS) */
  const foot = P.foot && !P.moving ? FOOT_CANVAS[((b.x/5 | 0) + 2*(b.y/5 | 0) + (b.svc === 'home' ? 0 : 3)) % FOOT_CANVAS.length] : null;
  const fx = foot ? {canvas: foot.r, patch: foot.patch || (rf(13) < .3 ? 3 : 0), steep: [1.05, 1.3, 1.55][(seed >>> 9) % 3], hz: big ? 14 : [6, 8, 10][(seed >>> 11) % 3], roof: rf(14) < .4 ? 'hip' : 'gable', ridge: rf(15) < .3 ? (b.w >= b.h ? 'y' : 'x') : (b.w >= b.h ? 'x' : 'y')} : {};
  return {...round, kind: 'tent', w: b.w, h: b.h, svc: b.svc, seed, hz: big ? 14 : 8, roof: big && rf(1) < .5 ? 'hip' : 'gable', ridge: b.w >= b.h ? 'x' : 'y', steep: big ? 1.15 : 1.3, storeys: 1, ...fx,
    ...(P.moving ? {hz: big ? 18 : 10} : {}), wall: P.moving ? 'felt' : 'canvas', base: P.moving ? 'felt' : 'canvas', roofMat: P.moving ? 'felt' : 'canvas', stripes: P.moving ? null : stripes ? (b.svc === 'fortune' ? STRIPE[3] : STRIPE[(seed >>> 4) % STRIPE.length]) : null, snow: ground, pennant: BANNER[(seed >>> 6) % BANNER.length],
    doors: (b.doors || []).map(([dx, dy, sx, sy]) => ({side: sy === 1 ? 'A' : sx === 1 ? 'B' : null, at: sy === 1 ? dx - b.x + .5 : dy - b.y + .5})).filter(d => d.side), chim: b.svc === 'smithy' || b.svc === 'inn' ? 1 : 0, imp: false};
}

/* a big tent's cloth as one hung surface (447, the user of the Foot's tents: "looks nice but the tent shading looks weird":
   they were a house's flat roof planes ruled into boards): held up by poles along its ridge, dipping between them, its
   sides bellying in under their own weight, drawn down between the pegs at the eaves, folds running out from each pole's
   head. z(x, y) its height in px, tone(x, y) how it takes the one light (0 bright to 4 dark: a cloth ramp's steps), from
   its own slope there; gore(x, y) which sewn width a point is in and how far across it; x, y in tiles, eave z at `ze` */
export function clothOf({w, h, zr, ze, oh, ox, hip, along, seed, stripes}){
  const L = along ? w : h, D = along ? h : w, hr = D/2, r0 = hip ? Math.min(hr, L/2) : 0, r1 = L - r0, bays = Math.max(1, Math.round((r1 - r0)/3.4)), bay = (r1 - r0)/bays;
  const poles = Array.from({length: r1 - r0 < .4 ? 1 : bays + 1}, (_, k) => r1 - r0 < .4 ? L/2 : r0 + k*bay), N = 6, rise = zr - ze, dip = Math.min(5.5, bay*1.5), belly = Math.min(6.5, rise*.17);
  const tOf = (a, c) => { const tc = Math.abs(c - hr)/(hr + oh); return Math.min(1, hip ? Math.max(tc, a < r0 ? (r0 - a)/(r0 + oh) : a > r1 ? (a - r1)/(r0 + oh) : 0) : tc); };
  const raw = (a, c) => { const t = tOf(a, c), end = hip && t > Math.abs(c - hr)/(hr + oh) + 1e-6, b = a > r0 && a < r1 ? (a - r0)/bay % 1 : 0;
    let da = 1e9; for (const q of poles) if (Math.abs(a - q) < Math.abs(da)) da = a - q;
    const dc = c - hr, r = Math.hypot(da, dc), ang = Math.atan2(da, Math.abs(dc) + .001), peg = ((end ? c : a) + 40.8)/1.6 % 1;
    return zr - rise*t - (poles.length > 1 ? dip*4*b*(1 - b)*(1 - t*.75) : 0) - belly*4*t*(1 - t)*(.75 + .5*t) - 2.2*4*peg*(1 - peg)*t*t*t
      + .95*Math.sin(ang*(end ? 9 : 7) + (seed & 7) + (dc < 0 ? 2 : 0))*Math.min(1, r/.8)*Math.max(0, 1 - r/(hr*1.5)); };
  const x0 = along ? -ox : -oh, y0 = along ? -oh : -ox, X1 = w - x0, Y1 = h - y0, z = along ? (x, y) => raw(x, y) : (x, y) => raw(y, x), nx = Math.ceil((X1 - x0)*N) + 1, ny = Math.ceil((Y1 - y0)*N) + 1, T = new Float32Array(nx*ny), PT = 17;
  const Z = new Float32Array(nx*ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) Z[j*nx + i] = z(Math.min(X1, x0 + i/N), Math.min(Y1, y0 + j/N));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++){ const i0 = Math.max(0, i - 1), i1 = Math.min(nx - 2, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(ny - 2, j + 1);
    const gx = (Z[j*nx + i0] - Z[j*nx + i1])*N/(i1 - i0)/PT, gy = (Z[j0*nx + i] - Z[j1*nx + i])*N/(j1 - j0)/PT, d = (gx*.26 + gy*.66 + .7)/Math.hypot(gx, gy, 1); T[j*nx + i] = 3 - 2.35*d; }
  const tone = (x, y) => { const u = Math.max(0, Math.min(nx - 1.001, (x - x0)*N)), v = Math.max(0, Math.min(ny - 1.001, (y - y0)*N)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j*nx + i; return (T[k]*(1 - f) + T[k + 1]*f)*(1 - g) + (T[k + nx]*(1 - f) + T[k + nx + 1]*f)*g; };
  /* the sewn widths: straight down a ridge tent's sides, drawn in to the ridge on a hipped one */
  const gW = stripes ? .5 : .95, nL = Math.max(3, Math.round(L/gW)) | 1, nD = Math.max(3, Math.round(D/gW)) | 1;
  const gore = (x, y) => { const a = along ? x : y, c = along ? y : x, t = tOf(a, c), tc = Math.abs(c - hr)/(hr + oh); if (!hip) return a/L*nL + 20;
    if (t > tc + 1e-6) return ((c - hr)/Math.max(.02, t*(hr + oh)) + 1)/2*nD + 200; const l0 = r0*(1 - t) - oh*t, l1 = L - l0; return (a - l0)/Math.max(.02, l1 - l0)*nL + 20; };
  return {z, tone, gore, tOf: along ? tOf : (x, y) => tOf(y, x), poles: poles.map(q => along ? [q, h/2] : [w/2, q]), along, hip, L, hr, r0, r1}; }
/* a colour from a cloth ramp's hexes at a tone between its steps, held to half steps so it stays pixel art */
const CLOTHC = new Map();
function clothCol(R, v){ const q = Math.max(0, Math.min(8, Math.round(v*2))); let L = CLOTHC.get(R); if (!L) CLOTHC.set(R, L = []); if (L[q]) return L[q];
  const i = q >> 1, a = hexRGB(R[i]), b = hexRGB(R[Math.min(4, i + (q & 1))]); return L[q] = pack((a[0] + b[0])/2, (a[1] + b[1])/2, (a[2] + b[2])/2 + (q > 3 ? 3 : 0)); }
const TENTIN = ['#8a6a4a', '#6e5238', '#543c2a', '#3e2c20', '#2a1d18'];      // the dark inside a doorway
/* a stripe's cloth as a ramp of its own, shaded as the small pavilions' are */
const STRIPER = new Map();
function stripeRamp(hex){ let r = STRIPER.get(hex); if (!r){ const [R, G, B] = hexRGB(hex), hx = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); r = [1.05, .97, .83, .66, .46].map(k => '#' + hx(R*k + (k > 1 ? 6 : 0)) + hx(G*k + (k > 1 ? 6 : 0)) + hx(B*k + (1 - k)*30)); STRIPER.set(hex, r); } return r; }

/* ------------------------------------------------------------------ painting in 3D */
const hh = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul((c | 0) + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const ICON = {
  mug: ['.###..', '#####.', '.###.#', '.###.#', '.###..', '.###..'], bed: ['#.....', '#..##.', '######', '######', '#....#', '......'],
  anvil: ['......', '######', '.####.', '..##..', '.####.', '######'], sword: ['....#.', '...#..', '..#...', '##....', '.#....', '#.#...'],
  shoe: ['.####.', '#....#', '#....#', '#....#', '##..##', '......'], bottle: ['..##..', '..##..', '.####.', '######', '######', '.####.'],
  gem: ['.####.', '######', '.####.', '..##..', '......', '......'], scales: ['..#...', '######', '#.#..#', '#.#..#', '..#...', '.###..'],
  shield: ['######', '######', '######', '.####.', '.####.', '..##..'], shears: ['#....#', '.#..#.', '..##..', '..##..', '.#..#.', '##..##'],
  bread: ['......', '.####.', '######', '#.#.##', '######', '.####.'], coin: ['.####.', '##..##', '#.##.#', '#.##.#', '##..##', '.####.'],
  cross: ['..##..', '..##..', '######', '######', '..##..', '..##..'],
  fish: ['......', '.##..#', '######', '######', '.##..#', '......'], eel: ['.###..', '#.....', '.##...', '...##.', '.....#', '..###.'],
  lantern: ['..##..', '.####.', '.#..#.', '.#..#.', '.####.', '..##..'], horn: ['#.....', '##....', '.###..', '..####', '..####', '...##.'],
  sheaf: ['#.##.#', '.####.', '..##..', '..##..', '.####.', '#.##.#'], eye: ['......', '.####.', '#.##.#', '#.##.#', '.####.', '......'],
  picks: ['##..##', '.#..#.', '..##..', '..##..', '.#..#.', '#....#'], antlers: ['#.##.#', '#.##.#', '.####.', '..##..', '..##..', '......'], lances: ['#....#', '.#..#.', '..##..', '..##..', '.#..#.', '#....#'],
  // the second batch (iq-m5-047)
  scroll: ['.#####', '#.#..#', '.#.##.', '.#.##.', '.#...#', '#####.'], anchor: ['..##..', '.####.', '..##..', '..##..', '#.##.#', '.####.'], hammer: ['####..', '####..', '.##...', '..##..', '...##.', '....##'],
  harp: ['#####.', '#..#..', '#.#...', '##....', '#.....', '######'], stilts: ['.#..#.', '.#..#.', '##..##', '.#..#.', '.#..#.', '.#..#.'], oars: ['##..##', '.#..#.', '..##..', '..##..', '.#..#.', '#....#'],
  lamp: ['..##..', '.#..#.', '.####.', '.####.', '.####.', '..##..'], horse: ['..##..', '.###..', '####..', '..###.', '..#.#.', '..#.#.'], wisp: ['..#...', '.###..', '#####.', '.###..', '..#...', '......'],
  flame: ['..#...', '.##...', '.###..', '#####.', '#####.', '.###..'], goat: ['#...#.', '.#.#..', '.###..', '#####.', '.#.#..', '.#.#..'], buoy: ['.####.', '##..##', '#....#', '#....#', '##..##', '.####.'],
  ale: ['######', '#####.', '.####.', '.####.', '..##..', '.####.'], fist: ['.####.', '######', '######', '#####.', '.####.', '..##..'],
  // the new districts (round 6)
  bale: ['######', '#.##.#', '##..##', '##..##', '#.##.#', '######'], glass: ['######', '#....#', '.#..#.', '..##..', '..##..', '.####.'], rope: ['.####.', '#....#', '#.##.#', '#.##.#', '#....#', '.####.'],
  assay: ['#.##.#', '######', '#.##.#', '......', '.####.', '..##..'], bell: ['..##..', '.####.', '.####.', '.####.', '######', '..##..'], hide: ['#....#', '.####.', '.####.', '######', '.####.', '#....#'],
  // the third batch (iq-m5-189)
  rolls: ['.####.', '#....#', '.####.', '.####.', '#....#', '.####.'], bowl: ['......', '#....#', '#....#', '.####.', '..##..', '.####.'], net: ['#.#.#.', '.#.#.#', '#.#.#.', '.#.#.#', '#.#.#.', '.#.#.#'],
  crown: ['#.##.#', '#.##.#', '######', '######', '.####.', '......'], facet: ['..##..', '.#..#.', '######', '#.##.#', '.#..#.', '..##..'], ladle: ['#.....', '.#....', '..#...', '..####', '..####', '...##.'],
  hook: ['..##..', '...#..', '...#..', '#..#..', '#..#..', '.##...'], axe: ['.###..', '#####.', '.####.', '..#...', '..#...', '..#...'], knot: ['.##...', '#..#..', '#.##.#', '.##..#', '...#.#', '....#.'],
  ox: ['#....#', '.####.', '######', '.####.', '.#..#.', '.#..#.'], bill: ['.###..', '#..#..', '...#..', '...#..', '...#..', '...#..'], leaf: ['...###', '..####', '.####.', '####..', '.#....', '#.....'],
  wheel: ['.####.', '#.##.#', '######', '######', '#.##.#', '.####.'], shell: ['.####.', '#.##.#', '#.##.#', '######', '.####.', '..##..'], egg: ['..##..', '.####.', '.####.', '######', '######', '.####.'],
  mask: ['######', '#.##.#', '######', '######', '#....#', '.####.'], paw: ['#.#.#.', '......', '.###..', '#####.', '#####.', '.###..'], drop: ['..#...', '.###..', '.###..', '#####.', '#####.', '.###..'],
  veil: ['######', '######', '#.##.#', '######', '.#..#.', '..##..'], shark: ['...#..', '..##..', '.###..', '####..', '######', '......'], spool: ['######', '.####.', '.#..#.', '.####.', '.####.', '######'],
  // the inns' and taverns' own devices (iq-m5-269, src/world/identity.js DEVICES)
  fox: ['#...#.', '##.##.', '#####.', '.###..', '..#...', '......'], ship: ['..#...', '.##...', '###...', '..#...', '######', '.####.'], stag: ['#.#.#.', '.###..', '..#...', '.###..', '.#.#..', '.#.#..'],
  boar: ['......', '.####.', '######', '#####.', '.#..#.', '......'], swan: ['.##...', '#.#...', '..#...', '..####', '.#####', '..###.'], moon: ['..###.', '.##...', '##....', '##....', '.##...', '..###.'],
  sun: ['#.#.#.', '.###..', '#####.', '.###..', '#.#.#.', '......'], key: ['.##...', '#..#..', '.##...', '..#...', '..##..', '..#.#.'], rose: ['.###..', '#####.', '##.##.', '.###..', '..#...', '.##...'],
  bear: ['#...#.', '#####.', '##.##.', '#####.', '.###..', '......'], owl: ['#...#.', '#####.', '#.#.#.', '#####.', '.###..', '.#.#..'], cock: ['.#....', '###...', '.###.#', '.####.', '..##..', '..#.#.'],
  plough: ['#.....', '.#....', '..####', '..##..', '.#..#.', '#.....'], heron: ['.##...', '..#...', '..#...', '.###..', '..#...', '..#.#.'], wolf: ['#.....', '##...#', '#####.', '.####.', '.#..#.', '......'],
  gull: ['......', '#....#', '.#..#.', '..##..', '......', '......'], star: ['..#...', '..#...', '#####.', '.###..', '.#.#..', '#...#.']};

/* paints spec sp into a canvas: returns {cv, ox, oy (the canvas's top-left relative to the footprint's top corner on
   screen), strips [{x, y0, y1, k}], wins [x, y, w, h], glass, chim [x, y, soot], ridges [[x0, y0, x1, y1]], px} */
export function paint(sp){
  if (sp.round) return paintRound(sp);
  if (sp.range) return paintRanged(sp);
  const {w, h} = sp, hz = sp.hz;
  const MX = sp.canvas ? Object.assign({}, MAT, {canvas: sp.canvas}) : MAT;      /* (a Foot tent's own canvas: oiled, ochre, faded red, patched grey, tentSpec) */
  // the roof's rise and the tallest thing, so the canvas fits
  const run = sp.ridge === 'x' ? h/2 : w/2, rise = sp.roof === 'crenel' ? 6 : Math.round(Math.min(sp.kind === 'tent' ? 40 : sp.guild ? 72 : 50, run*11*sp.steep) + (sp.kind === 'tent' ? 6 : 4));
  const TW0 = sp.tower ? towerOf(sp, w, h, hz, rise) : null, TU0 = sp.towers ? turretsOf(sp, w, h, hz) : null;
  const towerH = Math.max(TU0 ? TU0.tz + TU0.cap : TW0 ? TW0.tz + TW0.cap : sp.cupola ? hz + rise + 46 : 0, ...(sp.masses || []).map(m => massTop(m, sp)));      // (and the masses', BC2)
  /* a guild building being raised (iq-m5-036): its walls only this far up (zt), scaffolding round them, no roof until the
     walls are up (then its bare rafters); worn: the great hall only patched up */
  const ST = sp.raising ? sp.stage || (sp.raising >= .8 ? 3 : 2) : 0, ROOFING = ST === 4, RETIER = !sp.raising && sp.retier ? sp.retier : 0;      // (iq-m5-198: the stages; stage 4 has its walls whole, its roof half slated)
  const RAISE = ST && !ROOFING ? sp.raising : 0, zt = RAISE ? (ST === 1 ? 8 : Math.max(9, Math.round(hz*Math.min(1, RAISE)))) : hz, WORN = !!sp.worn, RAFT = RAISE >= .8;
  const top = Math.max(hz + rise + 26, towerH + 6) + 6;
  const OX = -(h*TW + 16), OY = -top, CW = (w + h)*TW + 32, CH = (w + h)*TH + top + 14;
  const buf = new Uint32Array(CW*CH), zb = new Float32Array(CW*CH).fill(-1e9), glassAt = [], wins = [];
  // what each pixel belongs to (1 wall, 2 roof, 3 window, 4 chimney), for the building's condition (iq-m5-034)
  const tb = new Uint8Array(CW*CH); let TAG = 1;
  /* a burned building (iq-m5-035): how badly it burned, and for each pixel where on which wall it is (side 1 the south
     face, 2 the east; u along the wall and z up, px), what it is (1 timber, 2 the stone base) and whether it is part of
     the roof's hole (1 the dark inside, 2 a charred rafter): the walls' soot, the fallen plaster and the embers need them */
  const BURN = sp.cond === 'burned' ? burnPlan(sp) : null, CIN = !!sp.cinder && sp.kind !== 'tent', NPX = BURN || CIN || (!sp.guild && sp.kind !== 'tent' && !sp.cinder) ? CW*CH : 0;      /* (and every other town's: its weathering, iq-m5-086) */      // (a Cinder Reach building keeps where each wall pixel is too: its soot, iq-m5-085)
  /* a jettied upper storey (iq-m5-269, the user's "the jetty for real"): the storeys above the ground floor stand out J
     tiles over the street on the side of the front door, on a bressumer and brackets (ownDress), the overhang's shadow
     on the wall below; their windows go out with them */
  const JS = sp.jetty && sp.storeys >= 2 && !ST && !(BURN && BURN.lv > 1) ? (sp.doors.some(d => d.side === 'A') ? 'A' : sp.doors.some(d => d.side === 'B') ? 'B' : null) : null, J = JS ? .32 : 0, JZ = SH;
  const jp = (side, z, plane) => side === JS && z >= JZ - 1 ? plane + J : plane;      // a window's or a sill's plane on the jettied side
  const TRIM = CIN ? 'cindertrim' : sp.guild || sp.kind === 'tent' ? sp.wall : TRIM_OF[sp.wall] || 'stone';      // (the Cinder Reach's sills and lintels in its paler dressed stone, iq-m5-085)
  /* every other town's buildings weathered by their place (iq-m5-086, the user: "get the world builder to take a pass at
     every town"): WX, and the place's weather (WEA: the damp or dust at a wall's foot, the streaks, the salt, the frost) */
  const WX = !sp.guild && !CIN && sp.kind !== 'tent', WEA = WX ? WEATHERING[sp.style] || WEATHERING.town : null;
  const SOOT = [], hotAt = [], FURN = [], WINW = []; let HOTREC = false;
  const REV = [col('#1c2230'), col('#181d2a')];
  const ASHS = CIN ? (() => { const a = new Float32Array(64*64); for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) a[i*64 + j] = vnoise(i*1.4, j*2.2, 3, sp.seed + 91); return a; })() : null;      /* (the Cinder Reach's slates: the ash on each, drifting across them, iq-m5-085); the openings soot rises from {side, u0, u1, z1, hot}; a furnace's glowing pixels (index, colour) */
  const ws = NPX ? new Uint8Array(NPX) : null, wu = NPX ? new Float32Array(NPX) : null, wz = NPX ? new Float32Array(NPX) : null, sub = NPX && !CIN ? new Uint8Array(NPX) : null, hl = BURN ? new Uint8Array(NPX) : null;      // (sub and hl only for a burned one's fire damage)
  let WSIDE = 0, RU = 0, RZ = 0, SUB = 0, HOLE = 0; const OPEN = [];
  const P = (x, y, z) => [(x - y)*TW - OX, (x + y)*TH - z - OY];
  /* a flat convex polygon (3D points), each pixel coloured by fn(x, y, z) (0: leave it); bias lifts decals off their wall */
  const face = (pts, fn, bias, glass) => {
    const S = pts.map(p => P(p[0], p[1], p[2])), n = S.length, A = pts[0], s0 = S[0];
    let bi = 1, bj = n - 1, bd = 0;                 // the two corners that span the face best (a corner may repeat)
    for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++){ const d = (S[i][0] - s0[0])*(S[j][1] - s0[1]) - (S[j][0] - s0[0])*(S[i][1] - s0[1]); if (Math.abs(d) > Math.abs(bd)){ bd = d; bi = i; bj = j; } }
    const B = pts[bi], C = pts[bj], s1 = S[bi], s2 = S[bj];
    const m00 = s1[0] - s0[0], m01 = s2[0] - s0[0], m10 = s1[1] - s0[1], m11 = s2[1] - s0[1], det = m00*m11 - m01*m10; if (Math.abs(det) < 1e-4) return;
    const e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    let minx = 1e9, maxx = -1e9; for (const s of S){ if (s[0] < minx) minx = s[0]; if (s[0] > maxx) maxx = s[0]; }
    const b0 = bias || 0;
    for (let cx = Math.max(0, Math.floor(minx)); cx < Math.min(CW, Math.ceil(maxx)); cx++){
      const xs = cx + .5; let lo = 1e9, hi = -1e9;
      for (let i = 0; i < n; i++){ const p = S[i], q = S[(i + 1) % n]; if ((p[0] <= xs && q[0] > xs) || (q[0] <= xs && p[0] > xs)){ const y = p[1] + (xs - p[0])*(q[1] - p[1])/(q[0] - p[0]); if (y < lo) lo = y; if (y > hi) hi = y; } }
      if (lo > hi) continue;
      const ya = Math.max(0, Math.round(lo)), yb = Math.min(CH - 1, Math.round(hi) - 1);
      for (let cy = ya; cy <= yb; cy++){
        const dx = xs - s0[0], dy = cy + .5 - s0[1], al = (dx*m11 - m01*dy)/det, be = (m00*dy - dx*m10)/det;
        const x = A[0] + al*e1[0] + be*e2[0], y = A[1] + al*e1[1] + be*e2[1], z = A[2] + al*e1[2] + be*e2[2];
        const i = cy*CW + cx, dep = x + y + b0; if (dep < zb[i]) continue;
        const c = fn(x, y, z); if (!c){ if (HOLE === 3 && hl) hl[i] = 3; HOLE = 0; continue; } buf[i] = c; zb[i] = dep; tb[i] = TAG; if (glass && c === glass) glassAt.push(i, c); if (HOTREC) hotAt.push(i, c);
        if (ws){ ws[i] = WSIDE; if (hl) hl[i] = HOLE; HOLE = 0; if (WSIDE){ wu[i] = RU; wz[i] = RZ; if (sub) sub[i] = SUB; } }
      } } };
  const quad = (x0, y0, z0, x1, y1, z1, fn, bias) => {          // an upright rectangle from (x0, y0) to (x1, y1), z0 up to z1
    face([[x0, y0, z1], [x1, y1, z1], [x1, y1, z0], [x0, y0, z0]], fn, bias); };
  const sd = sp.seed;
  /* the mass grammar (BC2, iq-m5-307, the buildings design D1A): a building put together from masses, each with its own
     walls and roof, joined where they meet, all inside the footprint the sim uses (src/world/masses.js picks them): a
     cross wing with its gable to the front, a tower, a gatehouse porch over the door, a raised clerestory; the main
     range's roof is left out wherever a mass stands over it, so the roofs meet in valleys and the walls rise through */
  const MS = sp.masses && sp.masses.length && !RAISE && !ROOFING && !BURN && sp.kind !== 'tent' ? sp.masses : null;
  const MAINOFF = !!(MS && sp.mainOff);      // (the masses are the whole building: the Map Room's round tower)
  const inMass = (x, y) => !!MS && MS.some(m => !m.low && x > m.x0 + .03 && x < m.x1 - .03 && y > m.y0 + .03 && y < m.y1 - .03);

  // ---------------- wall stuff: what a pixel at u (along the wall, px) and z (up, px) on a wall is
  const baseTop = sp.kind === 'tent' ? 0 : sp.storeys >= 2 && sp.base !== sp.wall ? SH - 1 : 5;
  /* depth everywhere (30 Oct): a wall darkens towards its foot, where the ground's shade and the damp meet it */
  const wallFn = (mat, f, u0, len, zTop, frame) => { const fn = wallFn0(mat, f, u0, len, zTop, frame); if (!SHADE.on) return fn;
    return (u, z) => { const c = fn(u, z); if (z >= 10 || z < 1.2) return c; const k = .74 + .26*Math.pow(z/10, .75); return pack((c & 255)*k, ((c >> 8) & 255)*k, ((c >> 16) & 255)*k + (1 - k)*14); }; };
  const wallFn0 = (mat, f, u0, len, zTop, frame) => { const R = ramp(MX[mat], f), T = ramp(MX.timber, f), Bs = ramp(MX[sp.base] || MX[mat], f), Rq = CIN ? ramp(MX.cindertrim, f*.92) : R;
    return (u, z) => {
      SUB = 2; if (z < 1.2 && sp.kind !== 'tent') return Bs[4];
      if (sp.soot && !CIN && z < 10 && hh(u | 0, z | 0, sd) < .25*(1 - z/10)) return R[4];      // (the Cinder Reach's soot is laid after, in broad stains: sootWalls)
      const eave = z > zTop - 4 && !frame;
      let c;
      if (z < baseTop && frame !== 'no') c = sp.base === 'whitewash' || sp.base === 'planks' || sp.base === 'logs' ? matAt(sp.base, Bs, u, z) : stoneAt(Bs, u, z, 7, 5);
      else { SUB = 0; c = matAt(mat, R, u, z); if (sp.timber && frame !== 'no'){ const t = timberAt(u, z, len, zTop); if (t >= 0){ c = T[t]; SUB = 1; } } }
      if ((sp.quoins || CIN && mat === 'darkstone') && !frame && z >= baseTop - 1 && z < zTop - 3){ const q = quoinAt(Rq, u, z, len); if (q) c = q; }      // the dressed corner stones (iq-m5-036; the Cinder Reach's paler, iq-m5-085)
      if (CIN && mat === 'darkstone' && !frame && z < 7){ const pc = plinthAt(R, u, z); if (pc) c = pc; }      // its plinth of big dark blocks
      if (sp.guild && !frame && sp.kind !== 'tent'){ const g2 = guildBands(R, u, z, zTop); if (g2) c = g2; }      // the plinth, the string courses and the cornice (iq-m5-055)
      if (WORN) c = wornWall(c, u, z, zTop);
      if (eave && sp.roof !== 'crenel') return dark(c);
      if (u > len - 1 && f >= 1) return R[0];                     // the near corner catches the light
      return c; }; };
  /* a guild building's mouldings (iq-m5-055): a plinth of big dark blocks with a lit chamfer on top, a string course
     between the storeys (a lit band with its shadow under it) and a cornice under the eaves */
  const guildBands = (R, u, z, zTop) => { if (z < 6){ if (z >= 5) return R[0]; if (z % 6 < 1 || (u + (Math.floor(z/6) & 1)*8) % 16 < 1) return R[4]; return mulc(R[hh(Math.floor(u/16), 3, sd + 77) < .5 ? 2 : 3], .9); }
    const SHs = (hz - 4)/sp.storeys; for (let k = 1; k < sp.storeys; k++){ const zs = Math.round(k*SHs) + 2; if (z >= zs && z < zs + 1) return R[0]; if (z >= zs + 1 && z < zs + 2) return R[1]; if (z >= zs - 1 && z < zs) return mulc(R[3], .8); }
    if (zTop < 1e8 && z >= zTop - 7 && z < zTop - 4) return z >= zTop - 5 ? R[0] : mulc(R[3], .8);
    return 0; };
  /* a guild building's dressed corners: long and short blocks in turn, a shade lighter than the walling */
  const quoinAt = (R, u, z, len) => { const course = Math.floor((z - 1)/8), qw = course & 1 ? 12 : 7, d = Math.min(u, len - u); if (d >= qw) return 0;
    if ((z - 1) % 8 < 1 || Math.abs(d - qw) < 1) return R[4]; return R[hh(course, u < len/2 ? 1 : 2, sd + 40) < .5 ? 0 : 1]; };
  /* the great hall only patched up (iq-m5-036): moss and damp up from the ground, rain streaks down from the eaves,
     a little pale lichen */
  const wornWall = (c, u, z, zTop) => { const cu = Math.floor(u/3), mz = 3 + hh(u >> 2, 7, sd + 44)*8 + vnoise(u, 0, 9, sd + 47)*6;
    if (z < mz && hh(u | 0, z | 0, sd + 44) < .78) return tintc(c, 70, 100, 46, z < mz*.5 ? .58 : .4);
    if (z < mz + 3 && hh(u | 0, z | 0, sd + 48) < .3) return tintc(c, 80, 96, 60, .25);
    if (hh(u | 0, z | 0, sd + 46) < .014) return tintc(c, 190, 192, 160, .55);
    if (hh(cu, 1, sd + 45) < .32){ const zs = zTop - 2 - hh(cu, 2, sd + 45)*zTop*.15, L = 10 + hh(cu, 3, sd + 45)*zTop*.6; if (z < zs && z > zs - L) return mulc(c, .7 + .24*(zs - z)/L); }
    return c; };
  /* the Cinder Reach's plinth (iq-m5-085): a course of big dark blocks at the wall's foot, their tops chamfered and lit */
  const plinthAt = (R, u, z) => { if (z >= 6) return z < 7 ? R[0] : 0; const bw = 18 + Math.floor(hh(1, 9, sd)*6), bi = Math.floor((u + 5)/bw);
    if ((u + 5) % bw < 1 || z < 1) return R[4]; return mulc(R[hh(bi, 3, sd + 79) < .5 ? 3 : 2], .92); };
  /* the Cinder Reach's walling (iq-m5-085): coursed blocks of a dark stone of a few quarries: courses of differing
     heights (ashlarAt), now and then a rust-stained block (iron in the stone) or a near-black one; a poor house's or a
     home's rougher rubble */
  const cinderAt = (R, u, z) => { let c = sp.imp || sp.big || sp.hot ? ashlarAt(R, u, z) : roughAt(R, u, z); const zi = Math.max(0, Math.min(399, z | 0));
    const k = sp.imp || sp.big || sp.hot ? hh(Math.floor((u + 3)/13), CRS.zc[zi], sd + 78) : hh(Math.floor(u/7), Math.floor(z/5), sd + 78);
    return k < .07 ? tintc(c, 150, 92, 60, .22) : k > .94 ? mulc(c, .82) : c; };
  const stoneAt = (R, u, z, bw, bh) => { const course = Math.floor(z/bh), off = (course & 1)*(bw >> 1), bu = Math.floor((u + off)/bw);
    if (z % bh < 1 || (u + off) % bw < 1) return R[4]; const t = hh(bu, course, sd); return R[t < .2 ? 1 : t < .75 ? 2 : 3]; };
  /* the guild's coursed ashlar (iq-m5-055, the user: "it should look nicer on the exterior instead of plain walls and
     windows"): courses of differing heights, blocks of differing lengths (now and then a half block), each stone its own
     tone a step either way on the ramp and a breath warmer or cooler, its upper edge catching the light, the mortar
     between in the ramp's darkest */
  const CRS = (() => { const zc = new Int16Array(400), zb = new Int16Array(400); let z = 0, k = 0; while (z < 400){ const ch = 5 + Math.floor(hh(k, 71, sd)*3); for (let j = 0; j < ch && z < 400; j++, z++){ zc[z] = k; zb[z] = j + (j === ch - 1 ? 100 : 0); } k++; } return {zc, zb}; })();
  const ashlarAt = (R, u, z) => { const zi = Math.max(0, Math.min(399, z | 0)), course = CRS.zc[zi], lz = CRS.zb[zi], top = lz >= 100, bw = 10 + Math.floor(hh(course, 72, sd)*7), off = Math.floor(hh(course, 74, sd)*bw);
    let bi = Math.floor((u + off)/bw), bu = (u + off) - bi*bw; if (hh(bi, course, sd + 75) < .22){ const half = bw >> 1; if (bu >= half){ bu -= half; bi += 5000; } }
    if ((lz % 100) < 1 || bu < 1) return R[4];
    const t = hh(bi, course, sd + 73); let c = R[t < .07 ? 0 : t < .38 ? 1 : t < .82 ? 2 : 3];
    if (top || bu < 2) c = R[Math.max(0, (t < .07 ? 0 : t < .38 ? 1 : t < .82 ? 2 : 3) - 1)];      // the stone's upper and left edges lit
    const w2 = hh(bi, course, sd + 76); return w2 < .18 ? tintc(c, 176, 150, 120, .1) : w2 > .84 ? tintc(c, 120, 132, 168, .09) : c; };
  /* rubble walling (the guild's forge): courses of stones of uneven length */
  const roughAt = (R, u, z) => { const course = Math.floor(z/5), bw = 5 + Math.floor(hh(course, 5, sd)*6), off = Math.floor(hh(course, 6, sd)*bw), bu = Math.floor((u + off)/bw);
    if (z % 5 < 1 || (u + off) % bw < 1) return R[4]; const t = hh(bu, course, sd + 1); return R[t < .15 ? 0 : t < .45 ? 1 : t < .8 ? 2 : 3]; };
  const matAt = (mat, R, u, z) => {
    switch (mat){
      case 'stone': return sp.imp && WX ? ashlarAt(R, u, z) : stoneAt(R, u, z, 9, 6);      // (a town's great buildings in coursed ashlar, iq-m5-086)
      case 'darkstone': return CIN ? cinderAt(R, u, z) : stoneAt(R, u, z, 11, 7);
      case 'greystone': return sp.heavy ? stoneAt(R, u, z, 14, 8) : sp.rough ? roughAt(R, u, z) : sp.guild ? ashlarAt(R, u, z) : stoneAt(R, u, z, 9, 6);
      case 'sootbrick': case 'brick': { const course = Math.floor(z/3), off = (course & 1)*3; if (z % 3 < 1 || (u + off) % 6 < 1) return R[4]; return R[hh(Math.floor((u + off)/6), course, sd) < .3 ? 1 : 2]; }
      case 'logs': { if (!WX){ const lz = z % 5; return lz < 1 ? R[4] : lz < 2 ? R[1] : lz < 4 ? R[2] : R[3]; }
        /* round logs (iq-m5-086, Hrimgard): each one lit along its top and rolling into shade under it, the bark's grain
           along it, now and then a knot, the clay and moss chinking pressed into the seam between */
        const lz = z % 6, li = Math.floor(z/6), g = hh(Math.floor(u/3), li, sd + 151);
        if (lz < 1) return hh(u | 0, li, sd + 152) < .3 ? CHINK[1] : CHINK[0];
        const kx = (u + li*37) % 41; if (kx < 2.6 && lz > 1.5 && lz < 4.5 && hh(Math.floor((u + li*37)/41), li, sd + 153) < .5) return kx < 1.2 ? R[4] : R[3];      // a knot
        return lz < 1.8 ? R[g < .3 ? 0 : 1] : lz < 3.2 ? R[g < .6 ? 1 : 2] : lz < 4.6 ? R[g < .5 ? 2 : 3] : R[3]; }
      case 'carved': return ashlarAt(R, u, z);
      /* the north's walls (M6.7, iq-m5-352) */
      case 'fellstone': { /* rounded fell boulders laid dry, each lit on its upper left and dark in the gaps between, lichen
           pale on a few, a through-stone jutting now and then */
        const ch = 7, row = Math.floor(z/ch), off = hh(row, 31, sd)*9, bw = 7 + Math.floor(hh(row, 32, sd)*5), bi = Math.floor((u + off)/bw), pu = (u + off) - bi*bw, pz = z - row*ch, rr = hh(bi, row, sd + 301);
        const dx = (pu - bw/2)/(bw/2), dz = (pz - ch/2)/(ch/2), e = dx*dx + dz*dz*1.3; if (e > .92 - rr*.1) return R[4];
        let c = R[dx + dz < -.5 ? 0 : dx + dz < .3 ? 1 : dx + dz < .9 ? 2 : 3]; if (rr > .86 && e < .4) c = tintc(c, 196, 196, 150, .35); if (rr < .04 && e < .5) c = tintc(c, 120, 140, 80, .3); return c; }
      case 'flint': { /* the Downs' flint: small knapped faces, no two of a size, set close in white lime, laced every storey
           or so with three thin courses of red brick that carry the wall's weight */
        const lz = z % 15; if (lz < 4){ const c = Math.floor(lz/2); if (lz % 2 < .5 || (u + c*3 + Math.floor(z/15)*2) % 6 < 1) return MAT_RAMP_BR[4]; return MAT_RAMP_BR[hh(Math.floor((u + c*3)/6), c + Math.floor(z/15)*7, sd + 310) < .35 ? 1 : 2]; }
        const row = Math.floor(lz/2.75) + Math.floor(z/15)*4, off = hh(row, 35, sd)*5, bw = 3.2 + hh(row, 36, sd)*1.4, bi = Math.floor((u + off)/bw), pu = (u + off) - bi*bw, pz = lz % 2.75, rr = hh(bi, row, sd + 311);
        if (pu < .7 || pz < .6) return R[rr < .5 ? 0 : 1]; if (rr > .93) return R[0]; return R[pz > 1.9 && rr < .5 ? 1 : rr < .34 ? 2 : rr < .74 ? 3 : 4]; }
      case 'slatewall': { /* split slate laid flat in thin courses, the long edges catching the light, a darker bed between */
        const row = Math.floor(z/2.5), pz = z - row*2.5, off = hh(row, 33, sd)*14, bw = 9 + Math.floor(hh(row, 34, sd)*8), bi = Math.floor((u + off)/bw);
        if (pz < .7 || (u + off) % bw < .8) return R[4]; return R[hh(bi, row, sd + 302) < .2 ? 0 : pz < 1.4 ? 1 : hh(bi, row, sd + 303) < .5 ? 2 : 3]; }
      case 'felt': { /* felt hung over a sledge-house's frame: soft folds down it, rope lashings round it every half storey, a
           knot where they cross, the hem dark with snow-damp */
        const fold = Math.sin(u*.55 + hh(Math.floor(u/9), 2, sd)*3), band = (z | 0) % (SH/2 | 0);
        if (band === 0 || band === 1) return (u | 0) % 7 < 2 ? R[4] : R[3];      // the rope round it
        if (z < 3) return R[3]; return R[fold > .55 ? 0 : fold > -.2 ? 1 : 2]; }
      case 'bark': { /* bark slabs pinned upright, their rough fissured faces, a lighter lichen patch here and there */
        const sw = 6, si = Math.floor(u/sw), pu = u - si*sw; if (pu < .8) return R[4]; const fz = hh(si, Math.floor(z/3), sd + 304);
        if (fz < .14) return R[3]; return R[pu < 2 ? 1 : fz > .9 ? 0 : 2]; }
      case 'clapboard': { /* weatherboards in ox-blood paint, each board's lower edge throwing a shadow on the next, the paint
           worn back to grey wood in streaks */
        const bz = 3.2, row = Math.floor(z/bz), pz = z - row*bz; if (pz < .8) return R[4]; let c = R[pz > 2.6 ? 0 : pz > 1.6 ? 1 : 2];
        if (hh(Math.floor(u/5), row, sd + 305) < .07) c = tintc(c, 150, 140, 128, .55); return c; }
      case 'tideboard': { /* the Sound's boards: broad ones laid lengthways, each lapped over the next and throwing a line of shade, the
           tar worn through to silver in long streaks along the grain, an iron nail rusting here and there */
        const bz = 4, row = Math.floor(z/bz), pz = z - row*bz; if (pz < .9) return R[4]; if (Math.floor(u + hh(row, 41, sd)*23) % 23 === 0) return R[3];
        const k = hh(Math.floor((u + row*5)/9), row, sd + 320); if (pz > 1.6 && pz < 2.6 && hh(Math.floor(u), row, sd + 321) < .025) return tintc(R[2], 150, 84, 52, .6);
        return R[pz > 3 ? (k < .3 ? 0 : 1) : k < .16 ? 0 : k < .42 ? 1 : 2]; }
      case 'redboard': { /* the Meres' boards: set upright, a narrow batten nailed over every joint and throwing its line of shade, the red
           ochre chalked paler on some boards, a grey one where it has worn off, a new one not yet faded */
        const bw = 7, bi = Math.floor(u/bw), pu = u - bi*bw, t = hh(bi, 3, sd + 330); if (pu < 1) return R[0]; if (pu < 1.9) return R[1]; if (pu < 2.7) return R[4];
        const g = hh(u | 0, Math.floor(z/8), sd + 331); let c = R[g < .1 ? 3 : t < .3 ? 1 : 2];
        if (t > .94) c = tintc(c, 142, 134, 124, .5); else if (hh(bi, Math.floor(z/5), sd + 332) < .05) c = tintc(c, 208, 160, 144, .3); return c; }
      case 'rawplank': { /* fresh-sawn planks nailed upright, pale and raw, a knot, the odd gap and a resin run */
        const bw = 6, bi = Math.floor(u/bw), pu = u - bi*bw, t2 = hh(bi, 5, sd + 306); if (pu < .9) return R[t2 < .2 ? 4 : 3];
        if (hh(bi, Math.floor(z/11), sd + 307) < .05 && pu > 2 && pu < 4) return R[4]; return R[pu < 2 ? 0 : t2 < .5 ? 1 : 2]; }
      case 'redstone': return roughAt(R, u, z);      // (the plates' red sandstone in rough courses)
      case 'sod': { /* turf walls: cut sods stacked in herringbone courses, green tops and earth faces, ribbed with whalebone */
        const row = Math.floor(z/4), pz = z - row*4, dir = row & 1 ? 1 : -1, d = ((u + dir*pz*1.2) % 5 + 5) % 5;
        if ((u | 0) % 28 === 13 || (u | 0) % 28 === 14) return MAT_RAMP_WB[(u | 0) % 28 === 13 ? 1 : 2];      // a whale's rib set in the wall
        return R[d < 1 ? 4 : pz < 1 ? 0 : d < 2.5 ? 1 : d < 4 ? 2 : 3]; }
      case 'tarred': { /* tarred upright timber, the boards' edges dark, a glossy run of tar catching the light */
        const bw = 5, bi = Math.floor(u/bw), pu = u - bi*bw; if (pu < .8) return R[4]; if (pu > 1 && pu < 1.8 && hh(bi, Math.floor(z/6), sd + 308) < .4) return R[0];
        return R[hh(bi, Math.floor(z/9), sd + 309) < .5 ? 1 : 2]; }      // (the Wealdkin's dressed pale stone, iq-m5-187)
      case 'livewood': { /* living timber (iq-m5-187, Larkspire): upright trunks grown side by side, each rounded (lit on its
           left, shaded to its right), the grain running up it in long streaks, a band of carved knotwork every storey and,
           now and then, a living twig of leaves breaking out of the wall */
        const tw = 8, ti = Math.floor(u/tw), pu = u - ti*tw, tt = hh(ti, 7, sd + 191);
        if (pu < .9) return R[4]; if ((z | 0) % SH === SH - 3 || (z | 0) % SH === SH - 1) return R[pu < 3 ? 1 : 2];      // the carved band
        if ((z | 0) % SH === SH - 2) return ((u | 0) + ((z / SH) | 0)) % 3 ? R[3] : R[1];
        const gr = hh(u | 0, Math.floor(z/7), sd + 192); let c = R[pu < 2.4 ? 0 : pu < 5.2 ? 1 : pu < 7 ? 2 : 3]; if (gr < .1) c = R[Math.min(4, (pu < 2.4 ? 0 : pu < 5.2 ? 1 : 2) + 1)];
        if (tt > .86) c = tintc(c, 176, 172, 160, .25);      // an older trunk, gone silver
        if (hh(ti, Math.floor(z/9), sd + 193) < .025 && pu > 2 && pu < 6) return pack(98, 142, 68);      // a living twig
        return c; }
      case 'planks': { if (!WX){ const pu = u % 5; return pu < 1 ? R[4] : pu < 2 ? R[1] : R[hh(Math.floor(u/5), 0, sd) < .4 ? 2 : 3]; }
        /* boards and battens (iq-m5-086, Reedmarsh): broad boards of their own tones with their grain running up them, a
           batten over each seam lit on its edge, the nails' heads, now and then a board newer than the rest */
        const bw = 7, bi = Math.floor(u/bw), pu = u - bi*bw, bt = hh(bi, 3, sd + 154);
        if (pu < 1) return R[0]; if (pu < 2) return R[2]; if (pu >= bw - 1) return R[4];
        if ((z | 0) % 15 === 7 && (pu | 0) === 1) return R[4];      // nails through the batten
        const gr = hh(u | 0, Math.floor(z/5), sd + 155); let c = R[bt < .25 ? 1 : bt < .75 ? 2 : 3]; if (gr < .12) c = R[Math.min(4, (bt < .25 ? 1 : bt < .75 ? 2 : 3) + 1)];
        return bt > .95 ? tintc(c, 196, 160, 110, .28) : c; }
      case 'canvas': { if (sp.stripes){ const S2 = R === CAN1 ? STR1 : STR8; return S2[Math.floor(u/6) & 1]; }
        if (sp.patch && hh(Math.floor(u/9), Math.floor(z/7), sd + 301) < sp.patch){ const pu = u % 9, pz = z % 7; return pu < 1 || pz < 1 ? R[3] : R[hh(Math.floor(u/9), Math.floor(z/7), sd + 302) < .5 ? 0 : 2]; }      // a patch sewn on, its stitched edge
        if (u % 12 < 1) return R[3]; if (z < 3 + hh(Math.floor(u/3), 2, sd + 172)*2) return R[3];      // its seams, and the mud splashed up its hem (iq-m5-086)
        const fold = Math.sin((u % 12)/12*Math.PI); return R[fold < .4 ? 2 : hh(u | 0, z >> 2, sd) < .1 ? 2 : 1]; }
      default: { const t = hh(u | 0, z | 0, sd); if (!WX) return t < .06 ? R[3] : t < .2 ? R[2] : R[1];
        /* lime plaster and wash (iq-m5-086, never the old speckle): broad soft patches where the wash lies thicker or
           thinner, a pinhole or a hair crack now and then */
        const v = plv(u, z); return t < .015 ? R[3] : v > .64 ? R[t < .3 ? 2 : 1] : v < .3 ? R[t < .2 ? 0 : 1] : R[t < .05 ? 2 : 1]; } } };
  const PLV = WX ? new Float32Array(256*80).fill(-1) : null;
  const plv = (u, z) => { const a = Math.max(0, Math.min(255, u >> 2)), b = Math.max(0, Math.min(79, z >> 2)), i = a*80 + b; let v = PLV[i]; if (v < 0) v = PLV[i] = vnoise(a*4, b*4*1.6, 14, sd + 156); return v; };
  /* timber framing: posts a tile apart, a beam at each floor, braces in some bays */
  const timberAt = (u, z, len, zTop) => {
    const pu = u % 16; if (pu < 1.6 || u > len - 1.6) return 1;
    for (let s = 1; s <= sp.storeys; s++){ const zl = s*SH*1; if (Math.abs(z - zl) < 1.1) return 2; }
    if (zTop - z < 2) return 2;
    const bay = Math.floor(u/16), st = Math.floor(z/SH), t = hh(bay, st, sd);
    { if (t < .3){ const v = pu/16, zz = (z - st*SH)/SH; if (Math.abs(v - zz) < .07) return 2; } else if (t < .45){ const v = pu/16, zz = (z - st*SH)/SH; if (Math.abs(1 - v - zz) < .07) return 2; } }
    return -1; };
  const CAN1 = ramp(MX.canvas, 1), STR1 = sp.stripes ? ramp([sp.stripes[0], sp.stripes[1]], 1) : null, STR8 = sp.stripes ? ramp([sp.stripes[0], sp.stripes[1]], .8) : null;
  const dark = c => { const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255; return pack(r*.8, g*.8, b*.82 + 4); };

  // ---------------- the walls: A (the south face, lit) and B (the east face, in shade); the backs are never seen
  const fA = 1, fB = .8;
  if (sp.kind === 'tent'){ /* a tent's low side walls */ }
  const T0 = .3;          // a wall's thickness, seen while it is being raised
  if (RAISE){ /* being raised (iq-m5-036): thick walls only zt high, their tops dressed, a course being laid here and there;
     inside, the far walls' inner faces and a floor of trodden earth and stone chips, a stack or two of dressed blocks */
    const wA = wallFn(sp.wall, fA, 0, w*16, 1e9), wB = wallFn(sp.wall, fB, 0, h*16, 1e9), wI = wallFn(sp.wall, .74, 0, 1e9, 1e9, 'no'), wJ = wallFn(sp.wall, .6, 0, 1e9, 1e9, 'no'), Tp = ramp(MX[sp.wall], 1.08);
    quad(0, h, 0, w, h, zt, (x, y, z) => wA(x*16, z)); quad(w, h, 0, w, 0, zt, (x, y, z) => wB((h - y)*16, z));
    quad(T0, T0, 0, w - T0, T0, zt, (x, y, z) => wI(x*16, z)); quad(T0, h - T0, 0, T0, T0, zt, (x, y, z) => wJ(y*16, z));
    const topFn = (x, y) => { const a = x*16, b = y*16; if ((a | 0) % 10 < 1 || (b | 0) % 10 < 1) return Tp[3]; return Tp[hh(a/10 | 0, b/10 | 0, sd + 31) < .4 ? 1 : 2]; };
    for (const [a, b, c, d] of [[0, h - T0, w, h], [w - T0, 0, w, h], [0, 0, w, T0], [0, 0, T0, h]]) face([[a, b, zt], [c, b, zt], [c, d, zt], [a, d, zt]], topFn);
    const E = [col('#7a6a54'), col('#6a5c48'), col('#8e8a86'), col('#5a4e3e'), col('#a09aa2')];
    face([[T0, T0, .5], [w - T0, T0, .5], [w - T0, h - T0, .5], [T0, h - T0, .5]], (x, y) => { const n = vnoise(x*16, y*16, 6, sd + 33), k = hh(x*16 | 0, y*16 | 0, sd + 34); return k < .07 ? E[4] : k < .14 ? E[2] : n > .7 ? E[1] : n < .22 ? E[3] : E[0]; });
    if (zt < hz){ for (let k = 0; k < 3 + ((w + h) >> 2); k++){ const side = k % 4, L = side & 1 ? h : w, p = .3 + hh(k, 1, sd + 35)*(L - 1.3), ln = .45 + hh(k, 2, sd + 35)*.5, hgt = 5 + (hh(k, 3, sd + 35) < .3 ? 5 : 0);
      if (side === 0) box(p, h - T0, p + ln, h, zt, zt + hgt, sp.wall, {quiet: 1}); else if (side === 1) box(w - T0, p, w, p + ln, zt, zt + hgt, sp.wall, {quiet: 1});
      else if (side === 2) box(p, 0, p + ln, T0, zt, zt + hgt, sp.wall, {quiet: 1}); else box(0, p, T0, p + ln, zt, zt + hgt, sp.wall, {quiet: 1}); } }
    // dressed blocks stacked inside, a mortar trough
    for (let k = 0; k < 2 + (w*h > 50 ? 1 : 0); k++){ const bx = .8 + hh(k, 4, sd + 36)*Math.max(.2, w - 2.6), by = .8 + hh(k, 5, sd + 36)*Math.max(.2, h - 2.6);
      for (let j = 0; j < 3; j++){ const dx = (j % 2)*.62, dz = j === 2 ? 6 : 0, ox2 = j === 2 ? .3 : dx; box(bx + ox2, by, bx + ox2 + .56, by + .42, .5 + dz, 6.5 + dz, sp.wall, {quiet: 1}); } }
    { const tx = w - T0 - 1.3, ty = T0 + .25; if (tx > T0 + .2) box(tx, ty, tx + .9, ty + .45, .5, 4, 'planks', {quiet: 1, top: 'flag'}); }
  } else if (!MAINOFF) {
  const wallA = wallFn(sp.wall, fA, 0, w*16, hz), wallB = wallFn(sp.wall, fB, 0, h*16, hz);
  const under = (c, z) => { if (!J || z < JZ - 7 || z >= JZ) return c; const k = .58 + .42*(JZ - z)/7; return pack((c & 255)*k, ((c >> 8) & 255)*k, ((c >> 16) & 255)*k + (1 - k)*10); };      // (the overhang's shadow on the wall below it)
  if (JS === 'A'){ WSIDE = 1; quad(0, h, 0, w, h, JZ, (x, y, z) => under(wallA(RU = x*16, RZ = z), z)); quad(0, h + J, JZ, w, h + J, hz, (x, y, z) => wallA(RU = x*16, RZ = z));
    WSIDE = 2; quad(w, h, 0, w, 0, hz, (x, y, z) => wallB(RU = (h - y)*16, RZ = z)); quad(w, h + J, JZ, w, h, hz, (x, y, z) => wallB(RU = 0, RZ = z)); WSIDE = 0; }
  else if (JS === 'B'){ WSIDE = 1; quad(0, h, 0, w, h, hz, (x, y, z) => wallA(RU = x*16, RZ = z)); quad(w, h, JZ, w + J, h, hz, (x, y, z) => wallA(RU = w*16, RZ = z));
    WSIDE = 2; quad(w, h, 0, w, 0, JZ, (x, y, z) => under(wallB(RU = (h - y)*16, RZ = z), z)); quad(w + J, h, JZ, w + J, 0, hz, (x, y, z) => wallB(RU = (h - y)*16, RZ = z)); WSIDE = 0; }
  else {
  /* (iq-m5-349) where a square mass (a tower, a wing) stands out to the same face and rises past the eaves, its own wall is
     the face there: the range's wall, with its dark eave band and cornice, is left out behind it (it lay over the tower's
     foot on the same plane, a line across its base when zoomed right out) */
  const CWA = massCuts('A', true), CWB = massCuts('B', true), cutAt = (C, a) => C.some(([c0, c1]) => a > c0 + .04 && a < c1 - .04);
  WSIDE = 1; quad(0, h, 0, w, h, hz, (x, y, z) => cutAt(CWA, x) ? 0 : wallA(RU = x*16, RZ = z));
  WSIDE = 2; quad(w, h, 0, w, 0, hz, (x, y, z) => cutAt(CWB, h - y) ? 0 : wallB(RU = (h - y)*16, RZ = z)); WSIDE = 0; }
  const bz = sp.kind === 'tent' ? hz - 5 : hz, wallN = wallFn(sp.wall, .7, 0, w*16, hz), wallW = wallFn(sp.wall, .7, 0, h*16, hz);
  if (BURN && BURN.open) WSIDE = 3;                              // seen through a burned roof: their inner faces
  quad(0, 0, 0, w, 0, bz, (x, y, z) => wallN(RU = x*16, RZ = z));        // the back walls (seen only past a corner)
  quad(0, h, 0, 0, 0, bz, (x, y, z) => wallW(RU = y*16, RZ = z)); WSIDE = 0;
  }
  if (WX && sp.wall === 'logs' && !RAISE) logEnds();
  /* the log ends at the corners (iq-m5-086, Hrimgard): the logs of the two walls crossing at each corner a course
     about, their round cut ends standing out past it with the end grain's rings, the bark round them */
  function logEnds(){ const e = .3, c = .34, ENDG = [col('#e2c08a'), col('#caa26a'), col('#a87c4a'), col('#7a5634')], ENDs = ENDG.map(q => mulc(q, .8)), RA = ramp(MX.logs, fA), RB = ramp(MX.logs, fB);
    const side = (R) => (lu, lz) => { const dz = Math.abs(lz - 3.5); if (dz > 2.8) return 0; return dz > 2.2 ? R[3] : lz > 4.4 ? R[1] : lz > 2.6 ? R[2] : R[3]; };
    const end = (E) => (lu, lz) => { const d = Math.hypot(lu - c*8, lz - 3.5); if (d > 2.9) return 0; return d > 2.3 ? E[3] : d < .8 ? E[2] : Math.abs(d - 1.6) < .35 ? E[1] : E[0]; };
    const qx = (X, y0, y1, z0, fn) => face([[X, y0, z0 + 6], [X, y1, z0 + 6], [X, y1, z0], [X, y0, z0]], (x, y, z) => fn(Math.abs(y - y0)*16, z - z0), .01);
    const qy = (Y, x0, x1, z0, fn) => face([[x0, Y, z0 + 6], [x1, Y, z0 + 6], [x1, Y, z0], [x0, Y, z0]], (x, y, z) => fn(Math.abs(x - x0)*16, z - z0), .01);
    for (let k = 0; k*6 + 6 <= hz - 3; k++){ const z0 = k*6, p = k & 1;
      if (!p){ qy(h, w, w + e, z0, side(RA)); qx(w + e, h - c, h, z0, end(ENDs)); qy(h, -e, 0, z0, side(RA)); qx(w + e, 0, c, z0, end(ENDs)); qy(c, w, w + e, z0, side(RA)); }
      else { qx(w, h, h + e, z0, side(RB)); qy(h + e, w - c, w, z0, end(ENDG)); qy(h + e, 0, c, z0, end(ENDG)); qx(c, h, h + e, z0, side(RB)); qx(w, -e, 0, z0, side(RB)); } } }
  if (BURN && BURN.open){ /* the floor of a house burned out, seen through its roof: ash, charred joists fallen across it */
    TAG = 6; const FL = [col('#2e2824'), col('#423b36'), col('#1a1410'), col('#3e2e22'), col('#241c18')], bm = [];
    for (let k = 0; k < 3 + BURN.lv; k++){ const ax = hh(k, sd, 61)*w, ay = hh(k, sd, 62)*h, an = hh(k, sd, 63)*Math.PI, ln = .8 + hh(k, sd, 64)*1.4; bm.push([ax, ay, Math.cos(an), Math.sin(an), ln]); }
    face([[.02, .02, 1], [w - .02, .02, 1], [w - .02, h - .02, 1], [.02, h - .02, 1]], (x, y) => { HOLE = 1;
      for (const [ax, ay, ux, uy, ln] of bm){ const px = x - ax, py = y - ay, al = px*ux + py*uy; if (al < -ln/2 || al > ln/2) continue; const pr = px*uy - py*ux; if (Math.abs(pr) < .07) return pr < -.03 ? FL[3] : FL[2]; }
      const n = vnoise(x*16, y*16, 7, sd + 51); return n > .6 ? FL[1] : n < .28 ? FL[4] : FL[0]; });
    TAG = 1; }

  // ---------------- the roof
  TAG = 2;
  const rmat = sp.roofMat, Zr = hz + rise, oh = sp.kind === 'tent' ? .1 : J ? J + .14 : .32, ox = sp.kind === 'tent' ? .05 : J ? J + .14 : .16, Ze = hz - (sp.kind === 'tent' ? 0 : 3);
  /* (iq-m5-349) the main roof left out over a square mass that rises past the eaves, and its overhang with it where the mass
     stands out to the building's own front or side: the eave's edge ran in front of a corner tower's foot, a dark line
     across its base when zoomed right out */
  const CLOTH = sp.kind === 'tent' && rmat === 'canvas' && !RAISE && !ROOFING && !BURN ? clothOf({w, h, zr: Zr, ze: Ze, oh, ox, hip: sp.roof === 'hip', along: sp.roof === 'hip' ? w >= h : sp.ridge === 'x', seed: sd, stripes: !!sp.stripes}) : null;
  const RH = MS ? MS.filter(m => !m.low && !m.round && (m.z || 0) > hz).map(m => [m.x0 + .02, m.x1 >= w - .05 ? w + oh + .3 : m.x1 - .02, m.y0 + .02, m.y1 >= h - .05 ? h + oh + .3 : m.y1 - .02]) : null;
  const roofHole = (x, y) => !!RH && RH.some(([a, b, c, d]) => x > a && x < b && y > c && y < d);
  const roofFn = (f, len, toS, toT) => { const R = ramp(MX[rmat], f), slopeLen = Math.hypot(run*12, rise), RC = ramp(MX[rmat], f*.9)[rmat === 'thatch' ? 3 : 2];
    return (x, y, z) => { if (RH && roofHole(x, y)) return 0; const s = toS(x, y), t = toT(x, y), q = t*slopeLen;
      if (RAFT) return rafterAt(s, q, t, slopeLen, f);
      if (ROOFING && !slated(s, q, slopeLen)) return sarkAt(s, q, t, slopeLen, f);
      if (BURN) return burnRoof(x, y, s, q, t, slopeLen, f, t < .035 && sp.kind !== 'tent' ? RC : roofAt(R, s, q, t, slopeLen, f));
      if (t < .035 && sp.kind !== 'tent' && !sp.guild && !(WX && rmat === 'thatch')) return RC;                 // the ridge (the guild's: its crest of ridge tiles, roofAt; thatch: its ridge roll, thatchAt)
      return roofAt(R, s, q, t, slopeLen, f); }; };
  const RS1 = sp.stripes ? ramp([sp.stripes[0], sp.stripes[1], '#2a2420'], 1) : null, RS8 = sp.stripes ? ramp([sp.stripes[0], sp.stripes[1], '#2a2420'], .84) : null, RS7 = sp.stripes ? ramp([sp.stripes[0], sp.stripes[1], '#2a2420'], .7) : null;
  const PL3 = ramp(MX.planks, .9)[3];
  /* a roof's bare frame while the building is raised (iq-m5-036): fresh rafters, two purlins, the ridge beam, the plate */
  const RAFC = ['#caa06a', '#ae8452', '#8e6a40', '#6c4e2e', '#4a3420'];
  const rafterAt = (s, q, t, L, f) => { const T = ramp(RAFC, f), rs = (s + 3) % 16;
    if (t < .045) return T[3]; if (t > .955) return T[2];
    for (const qp of [L*.36, L*.7]) if (Math.abs(q - qp) < 1.1) return q > qp ? T[3] : T[1];
    if (rs < 2.2) return rs < 1.1 ? T[1] : T[2]; return 0; };
  /* a roof being slated (iq-m5-198, stage 4): the slaters work up from the eaves in courses, the lower half laid, the
     course they are on part done; above it the boarding nailed over the rafters with the battens across it, fresh wood */
  const slated = (s, q, L) => { const line = L*(.46 + .06*hh(1, 2, sd + 207)), c = Math.floor(q/4), cl = Math.floor(line/4);
    return c > cl || (c === cl && Math.floor((s + 400)/9) % 7 < 3 + (hh(3, 4, sd + 207)*3 | 0)); };
  const SARK = ['#c2a87e', '#a68e66', '#8a7452', '#6a583e', '#4a3e2c'];      // fresh deal, paler and greyer than the rafters' oak
  const sarkAt = (s, q, t, L, f) => { const T = ramp(SARK, f), qq = q % 4;
    if (t < .04) return T[3];                                                         // the ridge board
    if (qq < 1) return T[0]; if (qq < 1.6) return T[3];                                // a batten, lit on top, its shadow under
    const row = Math.floor(q/7), bj = (s + (row & 1)*23 + 600) % 46; if (bj < 1) return T[3];      // the boarding's joints
    return T[hh(Math.floor((s + 600)/46), row, sd + 208) < .4 ? 1 : 2]; };
  const roofAt = (R, s, q, t, L, f) => {
    switch (rmat){
      case 'thatch': return thatchAt(R, s, q, t, L, f);
      case 'snow': { if (t > .965) return PL3; if (!WX){ const n = hh(Math.floor(s/3), Math.floor(q/3), sd); return n < .08 ? R[3] : n < .3 ? R[2] : R[f < .9 ? 2 : 1]; }
        /* snow lying on shingles (iq-m5-086, Hrimgard; never the old blotches): soft drifts, the shingles' courses showing
           as faint ridges under it, a crest along the ridge, a cornice of snow over the eave with its blue shade under, and
           here and there a patch slid off to show the dark wet shingles */
        const v = gv(THV, s, q), m = gv(THM, s, q), dth = (((s | 0) & 3) * 4 + ((q | 0) & 3)) % 16/16 - .5;
        if (t > .7 && m > .9){ const cs = Math.floor(q/4), off = (cs & 1)*3; return (s + off) % 6 < 1 || q % 4 < 1 ? MELT2[2] : MELT2[hh(Math.floor((s + off)/6), cs, sd + 69) < .5 ? 0 : 1]; }      // slid off: the wet shingles
        if (t < .05) return R[0]; if (t > .92) return t > .95 ? R[3] : R[1];
        if (q % 6 < 1 && hh(s | 0, Math.floor(q/6), sd + 70) < .5) return R[f < .9 ? 2 : 1];
        const k = v + dth*.12; return R[k > .6 ? 0 : k < .34 ? 2 : (f < .9 ? 2 : 1)]; }
      case 'canvas': { if (sp.stripes){ const S2 = f >= 1 ? RS1 : f > .8 ? RS8 : RS7; if (t > .97) return S2[2]; return S2[Math.floor((s + 3)/6) & 1]; }
        /* a tent's cloth (iq-m5-086, the camps and fairs: never flat boards): sewn widths, each sagging between its seams
           (lighter where it is pulled taut at the seams and the ridge, a fold of shade down its middle), weathered and
           stained low down where the rain splashes */
        if (sp.patch && hh(Math.floor(s/10), Math.floor(q/8), sd + 303) < sp.patch){ const ps = ((s % 10) + 10) % 10, pq = ((q % 8) + 8) % 8; return ps < 1 || pq < 1 ? R[3] : R[hh(Math.floor(s/10), Math.floor(q/8), sd + 304) < .5 ? 0 : 2]; }      // a patch sewn on
        const pw = 12, pu = ((s % pw) + pw) % pw; if (pu < 1) return R[3]; if (t > .97) return R[4];
        const sag = Math.sin(pu/pw*Math.PI)*(.35 + t*.65), k = sag + (hh(Math.floor(s/pw), 1, sd + 171) - .5)*.25 + (t > .82 ? (t - .82)*1.6 : 0);
        return R[k < .35 ? 0 : k < .72 ? 1 : 2]; }
      /* the north's roofs (M6.7, iq-m5-352) */
      case 'stoneturf': { /* turf grown over birch bark, weighted with rows of fieldstones against the wind; snow-white where
           it lies */
        if (t < .04) return R[0]; if (t > .97) return R[4]; const sr = (q | 0) % 9; if (sr < 2 && hh(Math.floor(s/4), Math.floor(q/9), sd + 310) < .55) return sr < 1 ? MAT_RAMP_FS[0] : MAT_RAMP_FS[2];
        const n = hh(s | 0, q | 0, sd + 311); return R[n < .1 ? 0 : n < .55 ? 1 : n < .9 ? 2 : 3]; }
      case 'turf': { /* a sod roof (iq-m5-352, the coordinator: "green tiles"): living turf over birch bark, shaggy, never in
           courses: grass in soft clumps lit on their tops, darker hollows between, longer grass hanging over the eave's
           edge in tufts with the bark's grey line under it, a few flowers and a weighting stone or two; the ridge a
           rounded roll of turf */
        if (t > .985) return MAT_RAMP_FS[3];                                                  // the birch bark's edge under the eave
        if (t > .93){ const tuft = hh(Math.floor(s/2), 7, sd + 320); return tuft < .55 ? R[3] : tuft < .8 ? R[2] : R[4]; }      // grass hanging over the eave
        if (t < .045) return R[(s | 0) % 5 < 3 ? 1 : 2];                                         // the ridge roll
        const qq = q + hh(Math.floor(s/5), 9, sd + 326)*2.6, cl = Math.floor(qq/3.2), off = hh(cl, 3, sd + 325)*4, tf = ((s + off) % 4 + 4) % 4, blade = hh(Math.floor((s + off)/4), cl, sd + 321), up = qq - cl*3.2;
        const n = (up < 1 ? .85 : up > 2.4 ? .15 : .5) + (blade - .5)*.5 + (tf < 1 ? -.2 : 0), m = vnoise(s, q, 9, sd + 322), f2 = hh(s | 0, q | 0, sd + 323);      /* (tussocks in rows down the slope, each lit on its crown) */
        if (f2 < .006) return tintc(R[1], 244, 236, 200, .7);      // a flower in the grass
        if (m > .86 && hh(Math.floor(s/5), Math.floor(q/5), sd + 324) < .3) return MAT_RAMP_FS[n > .5 ? 1 : 2];      // a weighting stone
        return R[n > .66 ? 1 : n > .38 ? 2 : n > .2 ? 3 : 4 - (m > .5 ? 1 : 0)]; }
      case 'felt': { /* felt drawn over the hoops: broad widths sagging between the hoops, ropes pegged across */
        const pw = 10, pu = ((s % pw) + pw) % pw; if (pu < 1) return R[3]; if (t > .97) return R[4]; if ((q | 0) % 11 === 0) return R[4];
        const sag = Math.sin(pu/pw*Math.PI); return R[sag > .8 ? 0 : sag > .4 ? 1 : 2]; }
      case 'shingle': case 'barkroof': { /* small riven shingles in close courses, silvered by the weather, each lit on its
           butt end; moss creeping low down */
        const cw = rmat === 'barkroof' ? 5 : 3.5, course = Math.floor(q/2.5), r = q - course*2.5, off = (course & 1)*cw/2, ti = Math.floor((s + off)/cw);
        if (t < .05) return R[0]; if (t > .97) return R[4]; if ((s + off) % cw < .7) return R[4]; if (r > 1.9) return R[3];
        let c = R[hh(ti, course, sd + 312) < .25 ? 0 : r < .8 ? 1 : 2]; if (t > .8 && hh(ti, course, sd + 313) < (t - .8)*2) c = tintc(c, 96, 118, 66, .4); return c; }
      case 'tarpaper': { /* black tar paper in strips down the slope, nailed under laths; a torn corner, a patch of canvas */
        const pw = 8, pu = ((s % pw) + pw) % pw; if (t > .97) return R[4]; if (pu < 1.2) return R[0];
        if (hh(Math.floor(s/pw), Math.floor(q/14), sd + 314) < .04) return MAT_RAMP_CV[1]; return R[hh(s | 0, q | 0, sd + 315) < .15 ? 1 : 2]; }
      case 'guildslate': { /* the guild's slates: long courses, the joints staggered, a few odd ones; worn: some slipped,
           mismatched patches and moss along the lower courses (iq-m5-036) */
        const course = Math.floor(q/4), r = q % 4, off = (course & 1)*5, ti = Math.floor((s + off)/10), n = hh(ti, course, sd);
        if (WORN){ const m = hh(ti, course, sd + 41); if (m < .03) return r >= 3 ? R[4] : ramp([m < .012 ? '#6e5e4e' : '#20222e'], f)[0];
          if (m < .09) return (s + off) % 10 < 1 || r >= 3.1 ? R[4] : ramp([m < .06 ? '#6c7288' : '#5a5462'], f)[0];
          if (t > .72 && vnoise(s, q, 5, sd + 42) > .6 + (1 - t)*.8) return r >= 3.1 ? R[4] : tintc(R[1], 92, 108, 60, .5); }
        if (t > .97) return R[3];      // the eave's clean edge
        if (t < .06){ const rt = Math.floor(s/6); return (s % 6) < 1 ? R[4] : t < .03 ? R[rt & 1 ? 0 : 1] : R[3]; }      // the ridge tiles, a crest of rolled stones (iq-m5-055)
        if ((s + off) % 10 < 1 && r < 3) return R[3]; if (r >= 3.1) return R[4];
        let c = r < .9 ? R[n < .2 ? 0 : 1] : R[n < .1 ? 0 : n < .75 ? 1 : 2];
        const pv = vnoise(s, q, 14, sd + 88); if (pv > .7) c = tintc(c, 120, 110, 130, .12); else if (pv < .25) c = tintc(c, 70, 84, 112, .1);      // slates of a few quarries, in broad patches
        if (t > .8 && vnoise(s, q, 4, sd + 89) > .8 - (t - .8)*.8) c = tintc(c, 104, 128, 70, .45);      // moss on the lowest courses
        return c; }
      case 'leafshingle': { /* leaf shingles (iq-m5-187): rows of pointed leaf-shaped shingles, each overlapping the row
           below, lit along its midrib and darker at its point's shadow; the greens of a few seasons in broad patches */
        const course = Math.floor(q/4), r = q % 4, off = (course & 1)*3, li = Math.floor((s + off)/6), lu = (s + off) - li*6, n = hh(li, course, sd + 194);
        if (t > .97) return R[3]; if (t < .05) return R[(s | 0) % 4 < 2 ? 1 : 2];
        const tip = Math.abs(lu - 3) + r*.9; if (tip > 4.2) return R[4]; if (r >= 3.3) return R[3];
        let c = R[lu > 2.5 && lu < 3.5 ? 0 : n < .3 ? 1 : 2]; const pv = WX ? nAt(THV, s, q) : .5; if (pv > .7) c = tintc(c, 150, 170, 80, .2); else if (pv < .26) c = tintc(c, 90, 110, 60, .18);
        return c; }
      case 'slate': case 'darkslate': case 'blue': { const course = Math.floor(q/3), r = q % 3, off = (course & 1)*4, ti = Math.floor((s + off)/7);
        if ((s + off) % 7 < 1) return R[4]; if (r >= 2.2) return R[3]; const n = hh(ti, course, sd); let c = R[n < .15 ? 0 : n < .8 ? 1 : 2];
        if (CIN){ /* the Cinder Reach's slates (iq-m5-085): ash settled in broad drifts on their upper edges and thicker
             down the lower courses, soot blackening a few, a slate or two of another quarry */
          const ash = ASHS[(ti & 63)*64 + (course & 63)] + t*.22 - (r > 1.4 ? .12 : 0); if (ash > .72) c = tintc(c, 160, 156, 150, ash > .84 ? .42 : .26);
          else if (ash < .16) c = mulc(c, .8); else if (hh(ti, course, sd + 93) < .05) c = tintc(c, 120, 96, 84, .2); }
        else if (WX){ const pv = nAt(THV, s, q);      // slates of a few quarries in broad patches, moss low down (iq-m5-086)
          if (pv > .68) c = tintc(c, 120, 110, 130, .12); else if (pv < .28) c = tintc(c, 70, 84, 112, .1);
          if (t > .78 && nAt(THM, s, q) > .8 - (t - .78)*.7) c = tintc(c, 96, 118, 66, .38); }
        return c; }
      default: { const course = Math.floor(q/4), r = q % 4, off = (course & 1)*3, ti = Math.floor((s + off)/6);
        if ((s + off) % 6 < 1) return R[3]; if (r >= 3) return R[4]; if (r < 1) return R[0]; const n = hh(ti, course, sd); let c = R[n < .1 ? 3 : n < .7 ? 1 : 2];
        if (WX && rmat !== 'canvas') c = tileAge(c, s, q, t, ti, course); return c; } } };
  /* thatch as it is laid (iq-m5-086, the audit: "thatch drawn as planks"): bundles of reed or straw in courses, each
     course's butt ends catching the light at its foot and casting a ragged shadow on the course under it, the straw's
     strands down the slope; a ridge roll across the top, held by crossed hazel liggers, its lower edge cut in points; a
     thick eave of cut ends; old thatch greyed in broad patches, moss where it stays damp. Seeded by the building */
  /* a roof's two noises (its age in broad patches, the damp where moss takes), on a grid every 3 px along and down the
     slope, worked out as they are first needed */
  const GX = 240, GY = 72, THV = WX ? {a: new Float32Array(GX*GY).fill(-1), sc: 13, sd: sd + 61} : null;
  const THM = WX ? {a: new Float32Array(GX*GY).fill(-1), sc: 7, sd: sd + 62} : null;
  const gAt = (G, i, j) => { const k = i*GY + j; let v = G.a[k]; if (v < 0) v = G.a[k] = vnoise(i*3, j*3, G.sc, G.sd); return v; };
  const nAt = (G, s, q) => gAt(G, Math.max(0, Math.min(GX - 1, (s/3) | 0)), Math.max(0, Math.min(GY - 1, (q/3) | 0)));
  /* a roof's noise read smoothly between its grid points (s, q in px; the grid every 3 px) */
  const gv = (G, s, q) => { const x = Math.max(0, Math.min(GX - 1.01, s/3)), y = Math.max(0, Math.min(GY - 1.01, q/3)), x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0;
    return (gAt(G, x0, y0)*(1 - fy) + gAt(G, x0, y0 + 1)*fy)*(1 - fx) + (gAt(G, x0 + 1, y0)*(1 - fy) + gAt(G, x0 + 1, y0 + 1)*fy)*fx; };
  const SPAR = ramp(['#b8a684', '#8a7a5c', '#5e5240'], 1), MELT2 = ramp(['#5e4a3a', '#4c3c30', '#2e2620'], 1);
  const thatchAt = (R, s, q, t, L, f) => {
    const RL = 7 + (sp.big ? 1 : 0);      // the ridge roll's depth (px down the slope)
    if (q < RL){ const sc = Math.abs(((s + 400) % 10) - 5)/5, edge = RL - 2.2 + sc*2;      // the roll's lower edge cut in points
      if (q > edge + 1.1) return R[3]; if (q > edge) return R[4];
      if (q < 1.4) return R[hh(s | 0, 1, sd) < .4 ? 0 : 1];      // its crown catching the light
      if (q > 1.8 && q < edge - .6 && (Math.abs(((s + q*1.7 + 900) % 9) - 4.5) < .6 || Math.abs(((s - q*1.7 + 900) % 9) - 4.5) < .6)) return q < 3 ? SPAR[0] : SPAR[1];      // the crossed liggers
      return R[hh(s | 0, q > 3.5 ? 3 : 2, sd + 63) < .5 ? 1 : 2]; }
    if (t > .955){ const cut = hh(s | 0, 5, sd + 64); return t > .99 ? R[4] : cut < .22 ? R[3] : cut < .7 ? R[0] : R[1]; }      // the eave: the cut ends, a gap or two
    const qq = q - RL, wav = (hh(Math.floor(s/5), Math.floor(qq/6), sd + 65) - .5)*1.6, cq = qq + wav, course = Math.floor(cq/6), lz = cq - course*6;
    const strand = hh(s | 0, course, sd + 66), bun = hh(Math.floor((s + course*3)/5), course, sd + 67);
    let c;
    if (lz > 4.9 + (strand < .3 ? -.7 : 0)) c = R[strand < .4 ? 4 : 3];      // the shadow under the course above's butt ends
    else if (lz < 1.2) c = R[0];                           // this course's butt ends, lit
    else { const k = bun*.5 + strand*.5 + (lz > 3.8 ? .22 : 0); c = R[k < .3 ? 0 : k < .72 ? 1 : 2]; }
    const age = nAt(THV, s, q), moss = nAt(THM, s, q);
    if (age > .66) c = tintc(c, 120, 108, 88, Math.min(.38, (age - .66)*1.5));      // old thatch, greyed
    if (t > .55 && moss > .7 - (t - .55)*.4 && lz > 1) c = tintc(c, 92, 116, 58, .42);      // moss where it stays damp
    return c; };
  /* a tiled or slated roof weathered (iq-m5-086): lichen in patches, moss along the lowest courses, a tile or two
     replaced and newer; one stream of noise worked out once a roof (WX) */
  const tileAge = (c, s, q, t, ti, course) => { const v = nAt(THV, s, q), m = nAt(THM, s, q), k = hh(ti, course, sd + 68);
    if (k < .025) return tintc(c, 214, 124, 84, .3);      // a newer tile
    if (v > .7 && k < .55) c = tintc(c, 190, 176, 110, .28);      // lichen
    if (t > .72 && m > .78 - (t - .72)*.6) c = tintc(c, 96, 118, 62, .4);      // moss on the low courses
    return c; };
  /* a burned roof (iq-m5-035): a hole where it fell in, its edge broken along the courses of tiles or slates (whole
     tiles gone) or wavering through the thatch; the charred rafters and a purlin across it, a few burned through; what
     is behind (the floor, the far walls, the underside of the far slope) shows through it. Round the hole the covering
     is sooted in a few broad bands, reaching further up the slope (fire climbs), and a few tiles are gone near its edge */
  const RAF = [col('#5e4636'), col('#46342a'), col('#33261e')], RAFs = [col('#3a2b22'), col('#2c2119'), col('#211813')];
  const MELT = [col('#6a5442'), col('#4e3c2e'), col('#2e231b')], BAT = [col('#2a1f19'), col('#45342a')], EDGE = col('#150f0d'), SLATE = rmat === 'slate' || rmat === 'darkslate' || rmat === 'blue' || rmat === 'guildslate';
  const burnRoof = (x, y, s, q, t, L, f, c) => {
    const B = BURN, mr = Math.min(B.rx, B.ry), lit = f >= 1 ? 0 : f > .8 ? 1 : 2; let j, TI, CO;
    if (B.thatch){ j = .07*Math.sin(s*.19 + B.ph) + .05*Math.sin(s*.47 + B.ph*2) + .04*Math.sin(q*.31 + B.ph*3); TI = Math.floor(s/5); CO = Math.floor(q/7); }
    else { const ch = SLATE ? 3 : 4, cw = SLATE ? 7 : 6; CO = Math.floor(q/ch); TI = Math.floor((s + (CO & 1)*(SLATE ? 4 : 3))/cw); j = (hh(CO, 31, sd) - .5)*.18 + (hh(TI, CO, sd + 3) - .5)*.26; }
    const dX = x*16 - B.hx, dY = y*16 - B.hy, near = (B.along ? y*16 - h*8 : x*16 - w*8)*B.ridgeTo < 1;      // near: on the slope the hole is in
    const e = Math.min(Math.hypot(dX/B.rx, dY/B.ry), Math.hypot((x*16 - B.hx2)/B.rx2, (y*16 - B.hy2)/B.ry2)) + j;
    if (e < 1 && near){ const din = (1 - e)*mr;
      if (!B.open){ if (hh(TI, CO, sd + 11) < .45) return mulc(c, .3); return B.thatch ? BAT[Math.floor(q/3) & 1] : q % (SLATE ? 3 : 4) < 1 ? BAT[1] : BAT[0]; }      // a patch scorched: some tiles fallen, the battens bare
      if (din < 1) return EDGE;                                                     // the broken edge
      if (t < .035 && sp.kind !== 'tent') return RAF[lit];                          // the ridge beam, charred
      const rs = (s + B.roff) % 12, ri = Math.floor((s + B.roff)/12);
      if (rs < 2 && !(hh(ri, 7, sd) < .4 && t > .25 + hh(ri, 8, sd)*.45)){ HOLE = 2; return rs < 1 ? RAF[lit] : RAFs[lit]; }      // the rafters, a few burned through
      const pq = q - L*.52; if (pq >= 0 && pq < 2){ HOLE = 2; return pq < 1 ? RAF[lit] : RAFs[lit]; }      // a purlin along the slope
      if (B.thatch && q % 14 < 1 && q > 4 && hh(Math.floor((s + B.roff)/12), Math.floor(q/14), sd) > .45){ HOLE = 2; return RAFs[lit]; }      // the thatch's battens
      HOLE = 3; return 0; }
    const up = (B.along ? dY : dX)*B.ridgeTo > 0, d = Math.max(0, (e - 1)*mr)*(up ? .45 : 1) + (near ? 0 : 6);
    if (!B.thatch && B.open && d < 6 && hh(TI, CO, sd + 9) < .2) return q % (SLATE ? 3 : 4) < 1 ? BAT[1] : BAT[0];      // a tile slipped off
    if (rmat === 'snow' && d < (B.lv === 1 ? 7 : 12)) return d < 2 ? EDGE : (s + (CO & 1)*3) % 6 < 1 ? MELT[2] : MELT[d < 5 ? 1 : 0];      // the snow melted off round the fire: wet shingles
    let k = B.lv === 1 ? (d < 3 ? .45 : d < 8 ? .66 : d < 14 ? .84 : 1) : d < 1.5 ? .3 : d < 5 ? .5 : d < 10 ? .7 : d < 17 ? .85 : 1;
    if (B.lv === 3 && B.thatch && near) k = Math.min(k, .3);           // what is left of the thatch, blackened
    return mulc(c, k*(B.lv > 1 ? .93 : 1)); };
  /* a tent of canvas is hung, not built (clothOf): its side cloths in soft folds from the eaves, its ends following the
     cloth's own sagging edge, its ridge heads, ropes and pegs */
  function hungTent(){ const C = CLOTH, RC = MX.canvas, SA = sp.stripes && stripeRamp(sp.stripes[0]), SB = sp.stripes && stripeRamp(sp.stripes[1]);
    const PT = Array.from({length: sp.patch || 0}, (_, k) => { const a = hh(k, 1, sd + 303), side = hh(k, 2, sd + 303) < .6; return [side ? .8 + a*(w - 1.6) : w*.62 + hh(k, 3, sd + 303)*w*.3, side ? h*.62 + hh(k, 3, sd + 303)*h*.3 : .8 + a*(h - 1.6), .24 + hh(k, 4, sd + 303)*.16, .2 + hh(k, 5, sd + 303)*.16, hh(k, 6, sd + 303) < .5 ? -.5 : .5]; });
    const roof = (x, y) => { const g = C.gore(x, y), gf = g - Math.floor(g), t = C.tOf(x, y); let v = C.tone(x, y);
      if (sp.stripes) return clothCol(Math.floor(g) & 1 ? SA : SB, v);
      const px = (C.along ? w : h)*16/(C.L/.95), d = Math.min(gf, 1 - gf); if (d*px < .5) v += .5; else if (gf*px < 1.6) v -= .25;      // a seam: its shade and the lip of the cloth beside it
      for (const [a, b, ra, rb, dv] of PT){ const u = Math.abs(x - a), q = Math.abs(y - b); if (u < ra && q < rb){ v += (ra - u)*16 < 1 || (rb - q)*16 < 1 ? ((x*16 | 0) + (y*16 | 0) & 1 ? 1 : dv) : dv; break; } }      // a patch sewn on, its stitches
      if (t > .78) v += (t - .78)*3.2*vnoise(x*16, y*16, 11, sd + 171);      // the splash and the damp low down
      return clothCol(RC, v); };
    /* the side cloths: folds hanging from the eaves, deeper towards the foot, mud along the hem */
    const side = f => (u, z) => { const top = hz, k = Math.min(1, Math.max(.35, 1.15 - z/(top + 8))), v = f + .62*k*Math.sin(u*.62 + 1.6*Math.sin(u*.13 + (sd & 15))) + (z < 2 + 2.5*vnoise(u, 3, 7, sd + 172) ? 1 : 0) + (z < 8 ? (8 - z)*.05 : 0);
      if (sp.stripes) return clothCol(Math.floor(u/8) & 1 ? SA : SB, v); return clothCol(RC, v + (u % 40 < 1 ? .5 : 0)); };
    const wA = side(1.15), wB = side(1.95), eA = z => C.hip || C.along ? (hz - z < 5 ? .5 : 0) : 0, eB = z => C.hip || !C.along ? (hz - z < 5 ? .5 : 0) : 0;
    TAG = 1; const wa = side(1.65), wb = side(2.45);
    quad(0, h, 0, w, h, hz, (x, y, z) => (eA(z) ? wa : wA)(x*16, z)); quad(w, h, 0, w, 0, hz, (x, y, z) => (eB(z) ? wb : wB)((h - y)*16, z));      // the shade under an eave
    if (!C.hip) if (C.along) quad(w, h, hz, w, 0, Zr, (x, y, z) => z > C.z(w, y) ? 0 : (z > C.z(w, y) - 4 ? wb : wB)((h - y)*16, z)); else quad(0, h, hz, w, h, Zr, (x, y, z) => z > C.z(x, h) ? 0 : (z > C.z(x, h) - 4 ? wa : wA)(x*16, z));
    TAG = 2; const X0 = C.along ? -ox : -oh, Y0 = C.along ? -oh : -ox, nx = Math.ceil((w - 2*X0)*3), ny = Math.ceil((h - 2*Y0)*3), sx = (w - 2*X0)/nx, sy = (h - 2*Y0)/ny, V = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push([X0 + i*sx, Y0 + j*sy, C.z(X0 + i*sx, Y0 + j*sy)]);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++){ const a = V[j*(nx + 1) + i], b = V[j*(nx + 1) + i + 1], c = V[(j + 1)*(nx + 1) + i + 1], d = V[(j + 1)*(nx + 1) + i]; face([a, b, c], roof); face([a, c, d], roof); }
    ridges.push(C.along ? [C.hip ? C.r0 : 0, h/2, Zr, C.hip ? C.r1 : w, h/2, Zr] : [w/2, C.hip ? C.r0 : 0, Zr, w/2, C.hip ? C.r1 : h, Zr]); }
  /* its doorway: the cloth held up over it on two short poles where the eave is low, the flaps drawn back either side of the
     dark inside, a mat trodden before it */
  function tentDoors(){ const C = CLOTH, RC = sp.stripes ? stripeRamp(sp.stripes[0]) : MX.canvas, ZT = hz < 12 ? 25 : 28; TAG = 1;
    for (const d of sp.doors){ const A = d.side === 'A', eaves = C.hip || (A ? C.along : !C.along), y0 = A ? h : w, W = .52, p = (u, o, z) => A ? [d.at + u, y0 + o, z] : [y0 + o, h - d.at - u, z];
      const lu = A ? (x, y) => x - d.at : (x, y) => h - y - d.at, out = eaves ? .3 : .02, bias = .25;
      face([p(-W, out - .02, ZT - 8), p(0, out - .02, ZT), p(W, out - .02, ZT - 8), p(W, out - .02, 0), p(-W, out - .02, 0)], (x, y, z) => { const u = lu(x, y), au = Math.abs(u), open = .06 + .34*Math.min(1, (ZT - 1 - z)/15) - (z < 7 ? .05 : 0);
        if (au < open) return clothCol(TENTIN, 4 - (z < 5 ? .5 : 0)); return clothCol(RC, (u < 0 ? .5 : 1.5) + (A ? 0 : .5) + (au - open < .07 ? 1 : 0) + (z > ZT - 5 ? .5 : 0)); }, bias);
      if (!eaves) continue; TAG = 2; const e0 = .42, e1 = -1.3, w1 = W + .1, lo = ZT - 6;
      face([p(0, e0, ZT + 1), p(0, e1, ZT + 1), p(-w1, e1, lo), p(-w1, e0, lo)], (x, y, z) => clothCol(RC, (A ? 1.6 : .6) + (z < lo + 1.4 ? .5 : 0)), bias); face([p(0, e0, ZT + 1), p(0, e1, ZT + 1), p(w1, e1, lo), p(w1, e0, lo)], (x, y, z) => clothCol(RC, (A ? 1 : 2) + (z < lo + 1.4 ? .5 : 0)), bias);
      TAG = 1; const Po = col('#6a4a2e'); for (const u of [-w1 + .04, w1 - .04]) face([p(u - .035, e0 - .03, lo), p(u + .035, e0 - .03, lo), p(u + .035, e0 - .03, 0), p(u - .035, e0 - .03, 0)], () => Po, bias + .02); } }
  /* the poles' heads over the ridge, and the ropes from the eaves to their pegs, short and clear of the door */
  function guys(Po){ const C = CLOTH, Rp = col('#c8b48a'), Pg = col('#5a4028');
    for (const [x, y] of C.poles){ const [px, py] = P(x, y, C.z(x, y)); for (let k = 0; k < 5; k++) setPx(Math.round(px), Math.round(py) - k, Po); }
    const rope = (A, B) => { const [ax, ay] = P(...A), [bx, by] = P(...B), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))); for (let k = 0; k <= n; k++) setPx(Math.round(ax + (bx - ax)*k/n), Math.round(ay + (by - ay)*k/n + Math.sin(k/n*Math.PI)*1.2), Rp); const X = Math.round(bx), Y = Math.round(by); setPx(X, Y, Pg); setPx(X, Y - 1, Pg); setPx(X, Y - 2, Pg); };
    const clear = (s2, at) => !sp.doors.some(d => d.side === s2 && Math.abs(d.at - at) < 1.1);
    for (let a = .8; a < w - .3; a += 1.6) if (clear('A', a)) rope([a, h + (C.hip || C.along ? oh : 0), Ze - 1], [a + .1, h + .62, 0]);
    for (let a = .8; a < h - .3; a += 1.6) if (clear('B', h - a)) rope([w + (C.hip || !C.along ? oh : 0), a, Ze - 1], [w + .62, a + .1, 0]); }
  const gableFn = (f, along) => { const W0 = wallFn(sp.wall, f, 0, along*16, 1e9, sp.kind === 'tent' ? 'no' : null), T = ramp(MX.timber, f), Cp = sp.guild ? ramp(MX[sp.wall], f*1.06) : null;
    return (u, z, edge) => edge < 1.5 && sp.kind !== 'tent' ? (SUB = 1, Cp ? (edge < .7 ? Cp[3] : Cp[0]) : T[2]) : W0(u, z); };      // a guild gable: stone coping, no barge boards
  const ridges = [];
  if ((BURN && BURN.open || RAFT) && sp.roof !== 'hip' && sp.roof !== 'crenel' && sp.roof !== 'pyramid'){ const Gb = gableFn(.7, 1); WSIDE = 3;      // the far gable, seen from inside through the hole
    if (sp.ridge === 'x') face([[0, 0, hz], [0, h, hz], [0, h/2, Zr]], (x, y, z) => Gb(RU = y*16, RZ = z, 9)); else face([[0, 0, hz], [w, 0, hz], [w/2, 0, Zr]], (x, y, z) => Gb(RU = x*16, RZ = z, 9));
    WSIDE = 0; }
  if (CLOTH) hungTent();
  else if (RAISE && !RAFT){ /* walls still going up: no roof yet */ }
  else if (MAINOFF){ /* the masses roof it */ }
  else if (sp.roof === 'pyramid'){ /* a square tower's cap (the guild's Map Room), its eaves well out */
    const apex = pyramid(0, 0, w, h, hz, rise, rmat, RAFT, .3); ridges.push([w/2, h, hz, w/2, h/2, hz + rise*.8]);
    if (sp.flag && !RAFT) flagAt(apex); }
  else if (sp.roof === 'crenel' && sp.grand === 'palace' && !RAISE) palaceRoof();
  else if (sp.roof === 'crenel'){
    // a flat roof of flags behind a parapet with merlons
    const Fl = ramp(MX.flag, 1.02), pz = hz + 5;
    face([[.3, .3, hz], [w - .3, .3, hz], [w - .3, h - .3, hz], [.3, h - .3, hz]], (x, y) => ((x*16 | 0) % 12 < 1 || (y*16 | 0) % 12 < 1) ? Fl[3] : Fl[hh(x*16/12 | 0, y*16/12 | 0, sd) < .3 ? 1 : 2]);
    const Wa = wallFn(sp.wall, fA, 0, 1e9, 1e9, 'no'), Wb = wallFn(sp.wall, fB, 0, 1e9, 1e9, 'no'), Wc = wallFn(sp.wall, .92, 0, 1e9, 1e9, 'no'), Wd = wallFn(sp.wall, .8, 0, 1e9, 1e9, 'no');
    quad(0, h, hz, w, h, pz, (x, y, z) => Wa(x*16, z)); quad(w, h, hz, w, 0, pz, (x, y, z) => Wb((h - y)*16, z));
    quad(.3, .3, hz, w - .3, .3, pz, (x, y, z) => Wc(x*16, z)); quad(.3, h - .3, hz, .3, .3, pz, (x, y, z) => Wd(y*16, z));
    const topF = ramp(MX[sp.wall], 1.05);
    for (const [a, b, c, d] of [[0, 0, w, .3], [0, h - .3, w, h], [0, 0, .3, h], [w - .3, 0, w, h]]) face([[a, b, pz], [c, b, pz], [c, d, pz], [a, d, pz]], () => topF[1]);
    for (let x = .1; x < w - .3; x += .7) for (const y of [0, h - .3]) box(x, y, x + .35, y + .3, pz, pz + 5, sp.wall);
    for (let y = .1; y < h - .3; y += .7) for (const x of [0, w - .3]) box(x, y, x + .3, y + .35, pz, pz + 5, sp.wall);
  } else if (sp.roof === 'hip'){
    const ax = w >= h, hr = (ax ? h : w)/2, ym = h/2, xm = w/2, rz = Zr;
    if (ax){ // ridge along x from (hr, ym) to (w - hr, ym)
      const sl = (y) => Math.abs(y - ym)/(hr + oh);
      face([[hr, ym, rz], [w - hr, ym, rz], [w + oh, -oh, Ze], [-oh, -oh, Ze]], roofFn(.72, w, (x) => x*16, (x, y) => sl(y)));
      face([[hr, ym, rz], [-oh, -oh, Ze], [-oh, h + oh, Ze]], roofFn(.68, h, (x, y) => y*16, (x) => (hr - x)/(hr + oh)));
      face([[hr, ym, rz], [w - hr, ym, rz], [w + oh, h + oh, Ze], [-oh, h + oh, Ze]], roofFn(1, w, (x) => x*16, (x, y) => sl(y)));
      face([[w - hr, ym, rz], [w + oh, -oh, Ze], [w + oh, h + oh, Ze]], roofFn(.84, h, (x, y) => y*16, (x) => (x - (w - hr))/(hr + oh)));
      ridges.push([hr, ym, rz, w - hr, ym, rz]);
    } else {
      const sl = (x) => Math.abs(x - xm)/(hr + oh);
      face([[xm, hr, rz], [xm, h - hr, rz], [-oh, h + oh, Ze], [-oh, -oh, Ze]], roofFn(.7, h, (x, y) => y*16, (x) => sl(x)));
      face([[xm, hr, rz], [w + oh, -oh, Ze], [-oh, -oh, Ze]], roofFn(.68, w, (x) => x*16, (x, y) => (hr - y)/(hr + oh)));
      face([[xm, hr, rz], [xm, h - hr, rz], [w + oh, h + oh, Ze], [w + oh, -oh, Ze]], roofFn(.86, h, (x, y) => y*16, (x) => sl(x)));
      face([[xm, h - hr, rz], [-oh, h + oh, Ze], [w + oh, h + oh, Ze]], roofFn(1, w, (x) => x*16, (x, y) => (y - (h - hr))/(hr + oh)));
      ridges.push([xm, hr, rz, xm, h - hr, rz]);
    }
  } else if (sp.ridge === 'x'){
    const ym = h/2;
    face([[-ox, ym, Zr], [w + ox, ym, Zr], [w + ox, -oh, Ze], [-ox, -oh, Ze]], roofFn(.72, w, (x) => (x + ox)*16, (x, y) => (ym - y)/(ym + oh)));
    const G = gableFn(fB, h), gx = JS === 'B' ? w + J : w; WSIDE = 2; face([[gx, 0, hz], [gx, h, hz], [gx, ym, Zr]], (x, y, z) => G(RU = (h - y)*16, RZ = z, (Zr - z) - Math.abs(y - ym)*(rise/ym), x - .05, y)); WSIDE = 0;
    face([[-ox, ym, Zr], [w + ox, ym, Zr], [w + ox, h + oh, Ze], [-ox, h + oh, Ze]], roofFn(1, w, (x) => (x + ox)*16, (x, y) => (y - ym)/(h - ym + oh)));
    if (sp.kind !== 'tent' && !sp.guild) bargeX(w + ox, ym, Zr, h, oh, Ze);
    if (sp.horns && !RAISE){ hornsX(w + ox, ym, Zr); hornsX(-ox, ym, Zr); if (sp.louvre || sp.longhall){ const df = dragon(), z1 = Zr + 25; for (const [gx, fl] of [[w + ox, 0], [-ox, 1]]) face([[gx + .07, ym - .8, z1], [gx + .07, ym + .8, z1], [gx + .07, ym + .8, Zr - 2], [gx + .07, ym - .8, Zr - 2]], (x, y, z) => df((y - ym + .8)*11, (z - Zr + 2)*.68, fl), .08); } }
    ridges.push([-ox, ym, Zr, w + ox, ym, Zr]);
  } else {
    const xm = w/2;
    face([[xm, -ox, Zr], [xm, h + ox, Zr], [-oh, h + ox, Ze], [-oh, -ox, Ze]], roofFn(.7, h, (x, y) => (y + ox)*16, (x) => (xm - x)/(xm + oh)));
    const G = gableFn(fA, w), gy = JS === 'A' ? h + J : h; WSIDE = 1; face([[0, gy, hz], [w, gy, hz], [xm, gy, Zr]], (x, y, z) => G(RU = x*16, RZ = z, (Zr - z) - Math.abs(x - xm)*(rise/xm), x, y - .05)); WSIDE = 0;
    face([[xm, -ox, Zr], [xm, h + ox, Zr], [w + oh, h + ox, Ze], [w + oh, -ox, Ze]], roofFn(.86, h, (x, y) => (y + ox)*16, (x) => (x - xm)/(w - xm + oh)));
    if (sp.kind !== 'tent' && !sp.guild) bargeY(xm, h + ox, Zr, w, oh, Ze);
    if (sp.horns && !RAISE){ hornsY(xm, h + ox, Zr); hornsY(xm, -ox, Zr); if (sp.louvre || sp.longhall){ const df = dragon(), z1 = Zr + 25; for (const [gy, fl] of [[h + ox, 0], [-ox, 1]]) face([[xm - .8, gy + .07, z1], [xm + .8, gy + .07, z1], [xm + .8, gy + .07, Zr - 2], [xm - .8, gy + .07, Zr - 2]], (x, y, z) => df((x - xm + .8)*11, (z - Zr + 2)*.68, fl), .08); } }
    ridges.push([xm, -ox, Zr, xm, h + ox, Zr]);
  }
  /* Highmoor's palace (iq-m5-086, the audit: "the palace a blank box"): four ranges round a flagged court, each under its
     own hipped slate roof (the roof broken where they meet), the court's seen walls with their windows; a gatehouse rising
     over the front range at its door with an arched gateway, a ring of voussoirs, merlons and two tall lights over it;
     the chapel's slender spire over the back range with its cross; the four corner turrets (sp.towers) fly the banner */
  function palaceRoof(){ const D = Math.max(3, Math.min(5, Math.round(Math.min(w, h)*.3))), Rr = Math.round(Math.min(40, D/2*11*1.15) + 4), Zb = hz - 3, o = .28, rz = Zb + Rr;
    const Fl = ramp(MX.flag, 1); TAG = 1;
    face([[D, D, .6], [w - D, D, .6], [w - D, h - D, .6], [D, h - D, .6]], (x, y) => ((x*16 | 0) % 10 < 1 || (y*16 | 0) % 10 < 1) ? Fl[3] : Fl[hh(x*16/10 | 0, y*16/10 | 0, sd + 171) < .3 ? 1 : 2]);
    const wI = wallFn(sp.wall, .94, 0, (w - 2*D)*16, hz), wJ = wallFn(sp.wall, .76, 0, (h - 2*D)*16, hz);
    quad(D, D, 0, w - D, D, hz, (x, y, z) => wI((x - D)*16, z)); quad(D, h - D, 0, D, D, hz, (x, y, z) => wJ((y - D)*16, z));
    for (let s2 = 0; s2 < sp.storeys; s2++){ for (let a = D + 1; a < w - D - .6; a += 1.8) win('A', a, s2*SH + 10, .38, 11, D); for (let y = D + 1; y < h - D - .6; y += 1.8) win('B', h - y, s2*SH + 10, .38, 11, D); }
    TAG = 2;
    const rf = (f, hr, toS, toT) => { const R = ramp(MX[rmat], f), RC = ramp(MX[rmat], f*.9)[2], SL = Math.hypot(hr*12, Rr); return (x, y) => { const t = Math.max(0, Math.min(1, toT(x, y))); if (t < .035) return RC; return roofAt(R, toS(x, y), t*SL, t, SL, f); }; };
    const range = (x0, y0, x1, y1) => { const ax = x1 - x0 >= y1 - y0, hr = (ax ? y1 - y0 : x1 - x0)/2, ym = (y0 + y1)/2, xm = (x0 + x1)/2;
      if (ax){ face([[x0 + hr, ym, rz], [x1 - hr, ym, rz], [x1 + o, y0 - o, Zb], [x0 - o, y0 - o, Zb]], rf(.72, hr, x => x*16, (x, y) => (ym - y)/(hr + o)));
        face([[x0 + hr, ym, rz], [x0 - o, y0 - o, Zb], [x0 - o, y1 + o, Zb]], rf(.68, hr, (x, y) => y*16, x => (x0 + hr - x)/(hr + o)));
        face([[x0 + hr, ym, rz], [x1 - hr, ym, rz], [x1 + o, y1 + o, Zb], [x0 - o, y1 + o, Zb]], rf(1, hr, x => x*16, (x, y) => (y - ym)/(hr + o)));
        face([[x1 - hr, ym, rz], [x1 + o, y0 - o, Zb], [x1 + o, y1 + o, Zb]], rf(.84, hr, (x, y) => y*16, x => (x - (x1 - hr))/(hr + o))); ridges.push([x0 + hr, ym, rz, x1 - hr, ym, rz]); }
      else { face([[xm, y0 + hr, rz], [xm, y1 - hr, rz], [x0 - o, y1 + o, Zb], [x0 - o, y0 - o, Zb]], rf(.7, hr, (x, y) => y*16, x => (xm - x)/(hr + o)));
        face([[xm, y0 + hr, rz], [x1 + o, y0 - o, Zb], [x0 - o, y0 - o, Zb]], rf(.68, hr, x => x*16, (x, y) => (y0 + hr - y)/(hr + o)));
        face([[xm, y0 + hr, rz], [xm, y1 - hr, rz], [x1 + o, y1 + o, Zb], [x1 + o, y0 - o, Zb]], rf(.86, hr, (x, y) => y*16, x => (x - xm)/(hr + o)));
        face([[xm, y1 - hr, rz], [x0 - o, y1 + o, Zb], [x1 + o, y1 + o, Zb]], rf(1, hr, x => x*16, (x, y) => (y - (y1 - hr))/(hr + o))); ridges.push([xm, y0 + hr, rz, xm, y1 - hr, rz]); } };
    range(0, 0, w, D); range(0, D, D, h - D); range(w - D, D, w, h - D); range(0, h - D, w, h);
    TAG = 1;
    // the chapel's spire over the back range, its cross gilded
    { const s0 = 1.5, cx0 = w - D - 3.4, cy0 = D/2 - s0/2, tz = rz + 16; box(cx0, cy0, cx0 + s0, cy0 + s0, Zb, tz, sp.wall);
      win('A', cx0 + s0/2, tz - 16, .3, 11, cy0 + s0, true); win('B', h - cy0 - s0/2, tz - 16, .3, 11, cx0 + s0, true);
      const apex = pyramid(cx0, cy0, cx0 + s0, cy0 + s0, tz, 46, 'copper'); finial(apex, 'cross'); }
    // the gatehouse at the door: rising over the front range, an arched gateway (the door behind it), merlons, two lights
    const gd = sp.doors.find(d => d.side === 'A'), gx = gd ? gd.at : w/2, gw = 1.8, gy0 = h - D + .4, gy1 = h + .14, gz = rz + 12, dw = (gd && gd.two ? 1.25 : .76) + .5, ah = 36, Wg = wallFn(sp.wall, fA, 0, gw*32, gz), Wh = wallFn(sp.wall, fB, 0, 99, gz);
    const TQa = ramp(MX.stone, 1.12), TQb = ramp(MX.stone, .9), Dk = col('#3a3034');      // its dressed corners paler than the walling
    quad(gx - gw, gy1, 0, gx + gw, gy1, gz - 7, (x, y, z) => { const lu = (x - gx)*16, r = dw*8, cz = ah - r; if (z < ah && Math.abs(lu) < r && (z < cz || lu*lu + (z - cz)*(z - cz) < r*r)) return 0; const u = (x - gx + gw)*16; return quoinAt(TQa, u, z, gw*32) || Wg(u, z); });
    quad(gx + gw, gy1, 0, gx + gw, gy0, gz - 7, (x, y, z) => { const u = (gy1 - y)*16; return quoinAt(TQb, (gy1 - gy0)*16 - u, z, (gy1 - gy0)*16) || Wh(u, z); });
    // the parapet stood out on its corbels (machicolations: the shadow between them), the merlons on it
    { const po = .14, x0 = gx - gw - po, x1 = gx + gw + po, y0 = gy0 - po, y1 = gy1 + po;
      quad(gx - gw, gy1 + .01, gz - 7, gx + gw, gy1 + .01, gz - 4, (x, y, z) => ((((x - gx)*16) | 0) % 5 < 2 ? Wg((x - gx + gw)*16, z) : Dk), .01);
      quad(gx + gw + .01, gy1, gz - 7, gx + gw + .01, gy0, gz - 4, (x, y, z) => ((((gy1 - y)*16) | 0) % 5 < 2 ? Wh((gy1 - y)*16, z) : Dk), .01);
      box(x0, y0, x1, y1, gz - 4, gz, sp.wall, {top: 'flag'});
      for (let x = x0 + .05; x < x1 - .2; x += .62) box(x, y1 - .3, x + .32, y1, gz, gz + 6, sp.wall);
      for (let y = y0 + .05; y < y1 - .3; y += .62) box(x1 - .3, y, x1, y + .32, gz, gz + 6, sp.wall); }
    ring('A', gx - dw/2, gx + dw/2, 0, ah, gy1 + .01);
    { const Pt = col('#2a2830'); quad(gx - dw/2 + .04, h + .05, ah - 6, gx + dw/2 - .04, h + .05, ah - 1, (x, y, z) => (((x - gx)*16 | 0) % 3 === 0 || (z | 0) % 3 === 0) ? Pt : 0, .02); }      // the portcullis drawn up in the arch's head
    for (const dx of [-.7, .7]) win('A', gx + dx, ah + 10, .32, 16, gy1, true);
    // the royal arms over the gate: a banner on its rod between the two lights
    { const [c0, c1] = sp.bannerC, B0 = ramp([c0, c1], 1), z1 = ah + 28, z0 = ah + 8; face([[gx - .3, gy1 + .03, z1], [gx + .3, gy1 + .03, z1], [gx + .3, gy1 + .03, z0], [gx - .3, gy1 + .03, z0]], (x, y, z) => { const lu = (x - gx + .3)*16, lz = z - z0; if (lz < 4 && Math.abs(lu - 4.8) > lz*1.2) return 0; return lu < 1 || lu > 8.6 ? B0[1] : Math.abs(lu - 4.8) < 1 && lz > 6 ? B0[1] : B0[0]; }, .04);
      face([[gx - .38, gy1 + .04, z1 + 1], [gx + .38, gy1 + .04, z1 + 1], [gx + .38, gy1 + .04, z1 - 1], [gx - .38, gy1 + .04, z1 - 1]], () => col('#3a2414'), .05); } }
  function bargeX(x, ym, Zr, h, oh, Ze){ const T = ramp(MX.timber, .85); // the barge boards along a gable's roof edge
    face([[x, ym, Zr + .5], [x, h + oh, Ze + .5], [x, h + oh, Ze - 1.5], [x, ym, Zr - 1.5]], () => T[1], .02); face([[x, ym, Zr + .5], [x, -oh, Ze + .5], [x, -oh, Ze - 1.5], [x, ym, Zr - 1.5]], () => T[2], .02); }
  function bargeY(xm, y, Zr, w, oh, Ze){ const T = ramp(MX.timber, 1);
    face([[xm, y, Zr + .5], [-oh, y, Ze + .5], [-oh, y, Ze - 1.5], [xm, y, Zr - 1.5]], () => T[1], .02); face([[xm, y, Zr + .5], [w + oh, y, Ze + .5], [w + oh, y, Ze - 1.5], [xm, y, Zr - 1.5]], () => T[2], .02); }
  /* a box (a merlon, a chimney, a tower): its top and its two seen faces */
  function box(x0, y0, x1, y1, z0, z1, mat, opts){ opts = opts || {};
    const RA = wallFn(mat, fA, 0, (x1 - x0)*16, z1, 'no'), RB = wallFn(mat, fB, 0, (y1 - y0)*16, z1, 'no'), RK = wallFn(mat, .7, 0, 99, z1, 'no'), Tp = ramp(MX[opts.top || mat], 1.05);
    quad(x0, y1, z0, x1, y1, z1, (x, y, z) => RA((x - x0)*16, z - z0));
    quad(x1, y1, z0, x1, y0, z1, (x, y, z) => RB((y1 - y)*16, z - z0));
    quad(x0, y0, z0, x1, y0, z1, (x, y, z) => RK((x - x0)*16, z - z0));
    quad(x0, y1, z0, x0, y0, z1, (x, y, z) => RK((y - y0)*16, z - z0));
    if (!opts.open) face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], opts.topFn || (() => Tp[2])); }
  /* a pointed roof on a square (a spire when tall, a pyramid when not) */
  function pyramid(x0, y0, x1, y1, z0, hgt, mat, raf, oo){ const cx = (x0 + x1)/2, cy = (y0 + y1)/2, apex = [cx, cy, z0 + hgt], o = oo != null ? oo : .12;
    const a = [x0 - o, y0 - o, z0 - 2], b = [x1 + o, y0 - o, z0 - 2], c = [x1 + o, y1 + o, z0 - 2], d = [x0 - o, y1 + o, z0 - 2];
    const R = f => ramp(MX[mat], f), sl = Math.hypot((x1 - x0)/2*12, hgt);
    const fn = (f, axis) => { const Rr = R(f); return (x, y, z) => { const t = 1 - (z - z0)/hgt, s = (axis ? y : x)*16, q = t*sl; return raf ? rafterAt(s, q, t, sl, f) : ROOFING && !slated(s, q, sl) ? sarkAt(s, q, t, sl, f) : roofAt(Rr, s, q, t, sl, f); }; };
    const t0 = TAG; TAG = 2; face([a, b, apex], fn(.7, 0)); face([d, a, apex], fn(.66, 1)); face([d, c, apex], fn(1, 0)); face([c, b, apex], fn(.84, 1)); TAG = t0;
    return apex; }

  /* ---------------- the masses (BC2, iq-m5-307): each its walls (lit south and east faces, the back faces in shade where
     they rise over the main roof), its windows above the main range's eaves, and its own roof: a gable along x or y, a
     hip, a pyramid, a spire, a flat roof behind battlements, a round tower's cone, a lantern; the roofs meet the main
     range's in valleys (the main roof is left out under a mass) */
  const MCHIM = [];      // (the masses' stacks smoke too: joined to the chimneys below)
  if (MS) for (const m of MS){ if (m.low) continue; const {x0, y0, x1, y1} = m, mz = m.z, mw = x1 - x0, mh = y1 - y0, wmat = m.mat || sp.wall, rm = m.roofMat || rmat;
    TAG = 1;
    if (m.round){ /* a round tower: eight faces, each lit by the way it faces */ const cx = (x0 + x1)/2, cy = (y0 + y1)/2, r = Math.min(mw, mh)/2, n = 8, Rc = r/Math.cos(Math.PI/n);      // (an octagon with its faces flat on the footprint's sides)
      for (let k = 0; k < n; k++){ const a0 = (k - .5)/n*Math.PI*2, a1 = (k + .5)/n*Math.PI*2, am = (a0 + a1)/2, nx = Math.cos(am), ny = Math.sin(am); if (nx + ny < -.35) continue;
        const f = Math.max(.62, Math.min(1.04, .8 + ny*.22 + nx*.06)), Wf = wallFn(wmat, f, 0, 99, mz, 'no'), P0 = [cx + Math.cos(a0)*Rc, cy + Math.sin(a0)*Rc], P1 = [cx + Math.cos(a1)*Rc, cy + Math.sin(a1)*Rc];
        face([[P0[0], P0[1], mz], [P1[0], P1[1], mz], [P1[0], P1[1], 0], [P0[0], P0[1], 0]], (x, y, z) => Wf(Math.hypot(x - P0[0], y - P0[1])*16 + k*13, z));
        if (ny > .3 && m.main) for (let s = 0; s < sp.storeys; s++){ const wx = (P0[0] + P1[0])/2 + nx*.02, wy = (P0[1] + P1[1])/2 + ny*.02, wz = Math.round(s*(hz - 4)/sp.storeys) + 10, G = col('#2c3648'), Fr = ramp(MX[TRIM], f*1.05), g0 = glassAt.length;
          if (s === 0 && sp.doors.some(d => d.side === 'A' && Math.abs(d.at - wx) < 1)) continue;
          face([[wx - ny*.11, wy + nx*.11, wz + 13], [wx + ny*.11, wy - nx*.11, wz + 13], [wx + ny*.11, wy - nx*.11, wz], [wx - ny*.11, wy + nx*.11, wz]], (x, y, z) => z > wz + 11.5 || z < wz + 1 ? Fr[1] : G, .03, G); wins.push({n0: g0, n1: glassAt.length, lit: hh(sd, k*7 + s, 312) < .55}); }
        if (ny > .3 && mz - hz > 18){ const wx = (P0[0] + P1[0])/2, wy = (P0[1] + P1[1])/2, wz = Math.max(hz + 4, mz - 20), G = col('#2c3648'), Fr = ramp(MX[TRIM], f*1.05), g0 = glassAt.length;
          face([[wx - nx*.0 - ny*.09 + nx*.03, wy + nx*.09 + ny*.03, wz + 11], [wx + ny*.09 + nx*.03, wy - nx*.09 + ny*.03, wz + 11], [wx + ny*.09 + nx*.03, wy - nx*.09 + ny*.03, wz], [wx - ny*.09 + nx*.03, wy + nx*.09 + ny*.03, wz]], (x, y, z) => z > wz + 9.5 || z < wz + 1 ? Fr[1] : G, .03, G);
          wins.push({n0: g0, n1: glassAt.length, lit: hh(sd, k, 311) < .6}); } }
      TAG = 2; const cap = m.cap || Math.round(r*16*1.1), Rr = f => ramp(MX[rm], f), sl = Math.hypot(r*12, cap), apex = [cx, cy, mz + cap], o = .14;
      for (let k = 0; k < n; k++){ const a0 = (k - .5)/n*Math.PI*2, a1 = (k + .5)/n*Math.PI*2, am = (a0 + a1)/2, nx = Math.cos(am), ny = Math.sin(am); if (nx + ny < -.6) continue; const f = Math.max(.62, Math.min(1.04, .82 + ny*.2 + nx*.06)), R = Rr(f);
        face([[cx + Math.cos(a0)*(Rc + o), cy + Math.sin(a0)*(Rc + o), mz - 2], [cx + Math.cos(a1)*(Rc + o), cy + Math.sin(a1)*(Rc + o), mz - 2], apex], (x, y, z) => { const tt = 1 - (z - mz + 2)/(cap + 2), s = Math.atan2(y - cy, x - cx)*r*16; return roofAt(R, s, tt*sl, tt, sl, f); }); }
      if (m.vane) finial(apex, m.vane); else if (m.flag) flagAt(apex); TAG = 1; continue; }
    // walls: the two seen faces from the ground, the back faces from the main eaves up
    const WA = wallFn(wmat, fA, 0, mw*16, mz), WB = wallFn(wmat, fB, 0, mh*16, mz), WN = wallFn(wmat, .72, 0, mw*16, mz), WW = wallFn(wmat, .66, 0, mh*16, mz);
    WSIDE = 1; quad(x0, y1, 0, x1, y1, mz, (x, y, z) => WA(RU = (x - x0)*16, RZ = z)); WSIDE = 2; quad(x1, y1, 0, x1, y0, mz, (x, y, z) => WB(RU = (y1 - y)*16, RZ = z)); WSIDE = 0;      // (weathered as the main walls are)
    if (mz > hz){ quad(x0, y0, hz - 4, x1, y0, mz, (x, y, z) => WN((x - x0)*16, z)); quad(x0, y1, hz - 4, x0, y0, mz, (x, y, z) => WW((y - y0)*16, z)); }
    // its windows over the main range's eaves (a tower's belfry, a wing's upper lights, a clerestory's row)
    if (m.roof === 'stack'){ TAG = 4; const o = .08, cx = (x0 + x1)/2, cy = (y0 + y1)/2; box(x0 - o, y0 - o, x1 + o, y1 + o, mz - 3, mz, wmat, {topFn: (x, y) => (Math.abs(x - cx) < mw*.3 && Math.abs(y - cy) < mh*.3) ? col('#141018') : ramp(MX[wmat], 1.05)[1]});
      const [tx, ty] = P(cx, cy, mz); MCHIM.push([Math.round(tx), Math.round(ty), 1]); TAG = 1; continue; }
    if (mz - hz >= 14){ const wz = hz + Math.max(3, Math.round((mz - hz - 14)/2)), ht = Math.min(16, mz - hz - 6), arc = m.k === 'clerestory' || m.k === 'tower' || sp.lancet ? 'round' : false;
      for (const [side, len, plane, a00] of [['A', mw, y1, x0], ['B', mh, x1, h - y1]]){ const step = m.k === 'clerestory' ? 1.6 : 1.8, nW = Math.max(1, Math.floor((len - .5)/step)), s0 = (len - (nW - 1)*step)/2;
        for (let k = 0; k < nW; k++){ const at = a00 + s0 + k*step, wd = m.k === 'tower' ? .3 : .34; win(side, at, wz, wd, ht, plane, arc); if (TRIM){ sill(side, at - wd/2 - .05, at + wd/2 + .05, wz, plane); if (arc) ring(side, at - wd/2, at + wd/2, wz, ht, plane); else lintel(side, at - wd/2 - .06, at + wd/2 + .06, wz + ht, plane); } } } }
    if (m.bell && mz - hz >= 16){ const Bk = col('#2a2228'), Br = col('#c8962e'); for (const [side, len, plane, a00] of [['A', mw, y1, x0], ['B', mh, x1, h - y1]]){ const at = a00 + len/2;
        onFace(side, at - .26, at + .26, mz - 14, mz - 3, plane + .02, (lu, lz) => lz > 8 && Math.abs(lu - 4.2) > 4.2 - (lz - 8)*1.2 ? 0 : Bk, .02);
        onFace(side, at - .12, at + .12, mz - 12, mz - 7, plane + .03, (lu, lz) => lz > 3.5 ? (lu > 1 && lu < 3 ? Br : 0) : Br, .03); } }
    if (m.clock){ const at = x0 + mw/2, zc = mz - 6 - (m.bell ? 16 : 0), r = Math.min(5, mw*16*.22), Fc = col('#f2ecd8'), Rim = col('#c8962e'), Hd = col('#1e1e28');
      onFace('A', at - r/16, at + r/16, zc - r, zc + r, y1 + .02, (lu, lz) => { const du = lu - r, dz = lz - r, d = Math.hypot(du, dz); if (d > r) return 0; if (d > r - 1.1) return Rim; if (Math.abs(du) < .6 && dz > 0 && dz < r*.7) return Hd; if (Math.abs(dz) < .6 && du > 0 && du < r*.5) return Hd; return Fc; }, .03); }
    if (m.arms){ /* the guild's arms carved over the gatehouse arch, a shield in the stone in its colours */ const at = (x0 + x1)/2, z1 = mz - 4, z0 = mz - 17, hw = .34, B0 = ramp(sp.bannerC || GUILD_COLOURS, 1.02), St = ramp(MX[wmat], 1.1);
      onFace('A', at - hw - .06, at + hw + .06, z0 - 1, z1 + 1, y1 + .02, (lu, lz) => { const W2 = (hw + .06)*16, u = lu - W2, zz = lz - 1, H = z1 - z0, inS = Math.abs(u) <= hw*16*(zz > H*.4 ? 1 : .35 + .65*zz/(H*.4)) && zz >= 0 && zz <= H;
        if (!inS) return Math.abs(u) <= hw*16 + 1 && lz >= 0 && lz <= H + 2 ? St[0] : 0; if (sp.arms) return B0[toneAt(sp.arms, Math.max(0, Math.min(8, Math.floor((u + hw*16)/(hw*32)*9))), Math.max(0, Math.min(H - 1, Math.floor(H - zz))), 9, H, {top: .4})];
        return Math.abs(u) < 1.2 || Math.abs(zz - H*.6) < 1 ? B0[1] : B0[0]; }, .03); }
    // its roof
    TAG = 2; const oh = .2, ox = .1, E = mz - 3, rise2 = m.rise || Math.round(Math.min(64, (m.roof === 'gx' ? mh : mw)/2*11*(m.steep || sp.steep || 1)) + 4), Z = mz + rise2;
    const mroof = (f, toS, toT, L) => { const R = ramp(MX[rm], f); return (x, y, z) => { const s = toS(x, y), tt = toT(x, y); return roofAt(R, s, tt*L, tt, L, f); }; };
    const Gf = (f, len) => { const W0 = wallFn(wmat, f, 0, len*16, 1e9, null), Cp = ramp(MX[wmat], f*1.06); return (u, z, edge) => edge < 1.5 ? (edge < .7 ? Cp[3] : Cp[0]) : W0(u, z); };
    if (m.roof === 'gx'){ const ym = (y0 + y1)/2, L = Math.hypot(mh/2*12, rise2);
      face([[x0 - ox, ym, Z], [x1 + ox, ym, Z], [x1 + ox, y0 - oh, E], [x0 - ox, y0 - oh, E]], mroof(.72, x => (x + ox)*16, (x, y) => (ym - y)/(ym - y0 + oh), L));
      const G = Gf(fB, mh); face([[x1, y0, mz], [x1, y1, mz], [x1, ym, Z]], (x, y, z) => G((y1 - y)*16, z, (Z - z) - Math.abs(y - ym)*(rise2/(mh/2))));
      face([[x0 - ox, ym, Z], [x1 + ox, ym, Z], [x1 + ox, y1 + oh, E], [x0 - ox, y1 + oh, E]], mroof(1, x => (x + ox)*16, (x, y) => (y - ym)/(y1 - ym + oh), L));
      ridges.push([x0 - ox, ym, Z, x1 + ox, ym, Z]); }
    else if (m.roof === 'gy'){ const xm = (x0 + x1)/2, L = Math.hypot(mw/2*12, rise2);
      face([[xm, y0 - ox, Z], [xm, y1 + ox, Z], [x0 - oh, y1 + ox, E], [x0 - oh, y0 - ox, E]], mroof(.7, (x, y) => (y + ox)*16, x => (xm - x)/(xm - x0 + oh), L));
      const G = Gf(fA, mw); face([[x0, y1, mz], [x1, y1, mz], [xm, y1, Z]], (x, y, z) => G((x - x0)*16, z, (Z - z) - Math.abs(x - xm)*(rise2/(mw/2))));
      face([[xm, y0 - ox, Z], [xm, y1 + ox, Z], [x1 + oh, y1 + ox, E], [x1 + oh, y0 - ox, E]], mroof(.86, (x, y) => (y + ox)*16, x => (x - xm)/(x1 - xm + oh), L));
      if (m.rose){ const zc = mz + rise2*.38, rr = Math.max(3.5, Math.min(6, rise2*.2)), St = ['#c8402e', '#3a6ab8', '#f2c55e', '#3a8a5a', '#8a4aa8'].map(c => col(c, .9)), Fr = ramp(MX[wmat], 1.08);
        onFace('A', xm - rr/16, xm + rr/16, zc - rr, zc + rr, y1 + .01, (lu, lz) => { const du = lu - rr, dz = lz - rr, d = Math.hypot(du, dz); if (d > rr) return 0; if (d > rr - 1.1 || d < .9) return d < .9 ? col('#f2c55e') : Fr[1]; return St[(Math.floor((Math.atan2(dz, du) + Math.PI)/(Math.PI/4))) % St.length]; }, .03); }
      ridges.push([xm, y0 - ox, Z, xm, y1 + ox, Z]); }
    else if (m.roof === 'hip'){ const ax = mw >= mh, hr = (ax ? mh : mw)/2, xm = (x0 + x1)/2, ym = (y0 + y1)/2, L = Math.hypot(hr*12, rise2);
      if (ax){ face([[x0 + hr, ym, Z], [x1 - hr, ym, Z], [x1 + oh, y0 - oh, E], [x0 - oh, y0 - oh, E]], mroof(.72, x => x*16, (x, y) => Math.abs(y - ym)/(hr + oh), L)); face([[x0 + hr, ym, Z], [x0 - oh, y0 - oh, E], [x0 - oh, y1 + oh, E]], mroof(.68, (x, y) => y*16, x => (x0 + hr - x)/(hr + oh), L));
        face([[x0 + hr, ym, Z], [x1 - hr, ym, Z], [x1 + oh, y1 + oh, E], [x0 - oh, y1 + oh, E]], mroof(1, x => x*16, (x, y) => Math.abs(y - ym)/(hr + oh), L)); face([[x1 - hr, ym, Z], [x1 + oh, y0 - oh, E], [x1 + oh, y1 + oh, E]], mroof(.84, (x, y) => y*16, x => (x - x1 + hr)/(hr + oh), L)); }
      else { face([[xm, y0 + hr, Z], [xm, y1 - hr, Z], [x0 - oh, y1 + oh, E], [x0 - oh, y0 - oh, E]], mroof(.7, (x, y) => y*16, x => Math.abs(x - xm)/(hr + oh), L)); face([[xm, y0 + hr, Z], [x1 + oh, y0 - oh, E], [x0 - oh, y0 - oh, E]], mroof(.68, x => x*16, (x, y) => (y0 + hr - y)/(hr + oh), L));
        face([[xm, y0 + hr, Z], [xm, y1 - hr, Z], [x1 + oh, y1 + oh, E], [x1 + oh, y0 - oh, E]], mroof(.86, (x, y) => y*16, x => Math.abs(x - xm)/(hr + oh), L)); face([[xm, y1 - hr, Z], [x0 - oh, y1 + oh, E], [x1 + oh, y1 + oh, E]], mroof(1, x => x*16, (x, y) => (y - y1 + hr)/(hr + oh), L)); } }
    else if (m.roof === 'crenel'){ const Fl = ramp(MX.flag, 1.02), pz = mz + 5, Tp = ramp(MX[wmat], 1.05);
      face([[x0 + .25, y0 + .25, mz], [x1 - .25, y0 + .25, mz], [x1 - .25, y1 - .25, mz], [x0 + .25, y1 - .25, mz]], (x, y) => ((x*16 | 0) % 12 < 1 || (y*16 | 0) % 12 < 1) ? Fl[3] : Fl[hh(x*16/12 | 0, y*16/12 | 0, sd) < .3 ? 1 : 2]);
      quad(x0, y1, mz, x1, y1, pz, (x, y, z) => WA((x - x0)*16, z)); quad(x1, y1, mz, x1, y0, pz, (x, y, z) => WB((y1 - y)*16, z));
      for (let x = x0 + .08; x < x1 - .25; x += .62) for (const y of [y0, y1 - .25]) box(x, y, x + .3, y + .25, pz, pz + 5, wmat);
      for (let y = y0 + .08; y < y1 - .25; y += .62) for (const x of [x0, x1 - .25]) box(x, y, x + .25, y + .3, pz, pz + 5, wmat);
      void Tp; if (m.pinnacles) for (const [px, py] of [[x0, y0], [x1 - .3, y0], [x0, y1 - .3], [x1 - .3, y1 - .3]]){ box(px, py, px + .3, py + .3, pz, pz + 8, wmat); finial(pyramid(px, py, px + .3, py + .3, pz + 8, 9, rm, false, .03), 'ball'); }
      if (m.flag) flagAt([(x0 + x1)/2, (y0 + y1)/2, pz + 4]); }
    else { const cap = m.roof === 'spire' ? Math.round(Math.max(mw, mh)*16*2.2) : rise2, apex = pyramid(x0, y0, x1, y1, mz, cap, m.roof === 'spire' && rm === 'guildslate' ? 'guildslate' : rm, false, .16);
      if (m.lantern){ /* a lantern on the cap: a little open stage with its own cap */ } if (m.vane) finial(apex, m.vane); else if (m.flag) flagAt(apex); }
    TAG = 1; }

  TAG = 1;
  // ---------------- dormers on the street slope of a big roof (a shallow roof has no room for one: it would sink into the slope)
  if (sp.dormers && sp.roof !== 'crenel' && sp.kind !== 'tent' && !RAISE){
    const along = sp.ridge === 'x' || (sp.roof === 'hip' && w >= h) ? 'x' : 'y', len = along === 'x' ? w : h, depth = along === 'x' ? h : w;
    if (depth >= 7 && len >= 5) for (let k = 1.5; k < len - 1.5; k += 3){ const p0 = k - .5, p1 = k + .5, front = sp.guild ? depth - .03 : depth - .08, back = depth/2 + .3, dz0 = hz - 2, dz1 = hz + 13;
      if (along === 'x'){ box(p0, back, p1, front, dz0, dz1, sp.wall, {open: 1});
        const R = ramp(MX[rmat], 1); face([[p0 - .1, front + .12, dz1 - 1], [k, front + .12, dz1 + 7], [k, back, dz1 + 7], [p0 - .1, back, dz1 - 1]], () => R[2]); face([[k, front + .12, dz1 + 7], [p1 + .1, front + .12, dz1 - 1], [p1 + .1, back, dz1 - 1], [k, back, dz1 + 7]], () => R[3]);
        { const Wq = wallFn(sp.wall, 1, 0, 99, 1e9, 'no'), Tm = ramp(MX.timber, 1)[1]; face([[p0, front, dz1], [p1, front, dz1], [k, front, dz1 + 7]], (x, y, z) => Math.abs(x - k)*16 > (dz1 + 7 - z)*16*.5/7 - 1.3 || z < dz1 + 1 ? Tm : Wq(x*16, z)); }
        win('A', k, dz0 + 3, .38, 8, front); }
      else { box(back, p0, front, p1, dz0, dz1, sp.wall, {open: 1});
        const R = ramp(MX[rmat], .86); face([[front + .12, p0 - .1, dz1 - 1], [front + .12, k, dz1 + 7], [back, k, dz1 + 7], [back, p0 - .1, dz1 - 1]], () => R[2]); face([[front + .12, k, dz1 + 7], [front + .12, p1 + .1, dz1 - 1], [back, p1 + .1, dz1 - 1], [back, k, dz1 + 7]], () => R[3]);
        { const Wq = wallFn(sp.wall, fB, 0, 99, 1e9, 'no'), Tm = ramp(MX.timber, .85)[1]; face([[front, p1, dz1], [front, p0, dz1], [front, k, dz1 + 7]], (x, y, z) => Math.abs(y - k)*16 > (dz1 + 7 - z)*16*.5/7 - 1.3 || z < dz1 + 1 ? Tm : Wq((h - y)*16, z)); }
        win('B', h - k, dz0 + 3, .38, 8, front); } } }

  // ---------------- towers: a spire on the temple's west front, a bell-cote on a shrine, the guild's tower, the keep's corners
  const chim = MCHIM.slice();
  if (sp.towers){ const {s, tz, cap} = TU0;
    for (const [x0, y0] of [[0, 0], [w - s, 0], [0, h - s], [w - s, h - s]]){ box(x0 - .2, y0 - .2, x0 + s + .2, y0 + s + .2, 0, tz, sp.wall); const ap = pyramid(x0 - .2, y0 - .2, x0 + s + .2, y0 + s + .2, tz, cap, 'slate'); if (sp.grand === 'palace' && y0 > 0) flagAt(ap);      // (the palace's front turrets fly the banner, iq-m5-086)
      win('A', x0 + s/2, tz - 16, .3, 9, y0 + s + .2); win('B', h - y0 - s/2, tz - 16, .3, 9, x0 + s + .2); } }
  if (sp.tower){ const {s, tz, cap} = TW0, x0 = sp.tower === 'pyramid' ? w - s - .3 : .3, y0 = sp.tower === 'pyramid' ? .3 : h - s, base = sp.tower === 'bell' ? hz + rise - 14 : 0;
    box(x0, y0, x0 + s, y0 + s, base, tz, sp.tower === 'bell' || CIN ? sp.wall : 'stone');      // (the Cinder Reach's towers in its own dark stone, iq-m5-085)
    if (sp.tower === 'bell'){ const Bk = col('#2a2228'); quad(x0 + .4, y0 + s, tz - 12, x0 + s - .4, y0 + s, tz - 3, () => Bk, .02); const Br = col('#c8962e'); quad(x0 + .6, y0 + s, tz - 10, x0 + s - .6, y0 + s, tz - 6, () => Br, .03); }
    else { const sw = sp.tower === 'spire'; win('A', x0 + s/2, tz - 20, .32, 12, y0 + s, sw); win('B', h - y0 - s/2, tz - 20, .32, 12, x0 + s, sw); if (sp.tower === 'spire'){ win('A', x0 + s/2, SH + 6, .32, 14, y0 + s, true); } }
    if (sp.grand === 'cathedral') for (let z = SH*2 + 20; z < tz - 30; z += 34){ win('A', x0 + s/2, z, .4, 18, y0 + s, true); win('B', h - y0 - s/2, z, .4, 18, x0 + s, true); }      // the great tower's belfry and lancets, stage over stage
    const apex = pyramid(x0, y0, x0 + s, y0 + s, tz, cap, sp.tower === 'spire' && sp.roofMat === 'slate' ? 'copper' : sp.roofMat === 'thatch' ? 'slate' : sp.roofMat);
    if (sp.tower !== 'bell'){ const G = col('#f2c55e'); const [ax, ay] = P(apex[0], apex[1], apex[2]); for (let k = 1; k < 7; k++) setPx(Math.round(ax - .5), Math.round(ay) - k, G); setPx(Math.round(ax) - 2, Math.round(ay) - 4, G); setPx(Math.round(ax) + 1, Math.round(ay) - 4, G); }
    if (sp.tower === 'pyramid' || sp.tower === 'spire'){ ridges.push([x0, y0 + s, tz, x0 + s, y0 + s, tz]); } }
  function setPx(x, y, c){ if (x >= 0 && y >= 0 && x < CW && y < CH){ buf[y*CW + x] = c; zb[y*CW + x] = 1e9; } }

  TAG = 4;
  // ---------------- chimneys: on the ridge, stone or brick, a dark mouth (smoke rises from it)
  const nCh = RAISE || sp.roof === 'pyramid' ? 0 : sp.chim || 0;
  for (let k = 0; k < nCh; k++){ const along = sp.ridge === 'x' || (sp.roof === 'hip' && w >= h), len = along ? w : h, p = len*(nCh === 1 ? (hh(sd, 3, 0) < .5 ? .3 : .7) : (k + .5)/nCh), cs = sp.big ? .9 : sp.bigChim ? .8 : .55;
    const cx = along ? p : w/2 + (sp.roof === 'hip' ? 0 : -.6), cy = along ? h/2 - .6 : p; if (MS && inMass(cx, cy)) continue; const ZZ0 = 0, z1 = Zr + (sp.big || sp.bigChim ? 12 : 8) + (CIN ? (sp.hot ? 10 : 4) : 0), mat = sp.sparse ? (MX.fellstone ? 'fellstone' : 'stone') : sp.kind === 'tent' ? 'darkstone' : CIN && sp.hot ? 'sootbrick' : sp.wall === 'logs' || sp.wall === 'planks' || sp.wall === 'wattle' ? (CIN ? 'darkstone' : 'stone') : sp.wall === 'darkstone' ? 'darkstone' : sp.wall === 'greystone' ? 'greystone' : 'brick';
    if (CLOTH){ /* (a tent has no hearth stack: a stove's iron pipe up through a stitched collar, its cap, 447) */ const o = .11, zc = CLOTH.z(cx, cy); box(cx - .3, cy - .3, cx + .3, cy + .3, zc - 6, zc + 2.5, 'iron'); box(cx - o, cy - o, cx + o, cy + o, zc, zc + 17, 'iron'); box(cx - o - .06, cy - o - .06, cx + o + .06, cy + o + .06, zc + 18, zc + 20, 'iron', {topFn: () => ramp(MX.iron, 1)[1]});
      const [tx, ty] = P(cx, cy, zc + 20); chim.push([Math.round(tx), Math.round(ty), sp.soot || sp.big ? 1 : 0]); continue; }
    box(cx - cs/2, cy - cs/2, cx + cs/2, cy + cs/2, hz - 4, z1, mat, {topFn: (x, y) => (Math.abs(x - cx) < cs*.3 && Math.abs(y - cy) < cs*.3) ? col('#141018') : ramp(MX.darkstone, 1)[1]});
    if (sp.guild){ const o = .07; box(cx - cs/2 - o, cy - cs/2 - o, cx + cs/2 + o, cy + cs/2 + o, z1 - 3, z1 - 1, sp.wall, {topFn: (x, y) => (Math.abs(x - cx) < cs*.3 && Math.abs(y - cy) < cs*.3) ? col('#141018') : ramp(MX[sp.wall], 1.05)[1]});      // its cap stone
      if (!sp.sparse) for (const dx of cs > .7 ? [-.18, .18] : [0]){ const px = cx + dx; box(px - .08, cy - .08, px + .08, cy + .08, z1 - 1, z1 + 3, 'brick', {topFn: () => col('#141018')}); } }      // and its pots
    if (CIN){ const o = .06; box(cx - cs/2 - o, cy - cs/2 - o, cx + cs/2 + o, cy + cs/2 + o, z1 - 2.5, z1, 'iron', {topFn: (x, y) => (Math.abs(x - cx) < cs*.3 && Math.abs(y - cy) < cs*.3) ? col('#141018') : ramp(MX.iron, 1)[1]});      // (iq-m5-085: an iron band round its crown; a forge's stack in brick, taller)
      if (sp.hot) box(cx - cs/2 - o, cy - cs/2 - o, cx + cs/2 + o, cy + cs/2 + o, z1 - 12, z1 - 10.5, 'iron', {open: 1}); }
    const [tx, ty] = P(cx, cy, z1 + (sp.guild ? 3 : 0)); chim.push([Math.round(tx), Math.round(ty), CIN ? (sp.hot ? 1 : 4) : sp.soot || sp.big ? 1 : sp.steam ? 2 : sp.hearth ? 3 : sp.style === 'stilt' ? 5 : sp.style === 'hold' || sp.sparse ? 6 : 0]); }      // 5: the fen's peat, 6: the north's pine (iq-m5-086)      // 3: a hearth that is always lit (its smoke always rises); 4: a coal fire's brown-grey smoke (iq-m5-085)
  if (sp.vent && !RAISE){ /* the infirmary's baths: a squat vent on the ridge, steam rising from it */
    const along = sp.ridge === 'x' || (sp.roof === 'hip' && w >= h), len = along ? w : h, p = len*(hh(sd, 3, 0) < .5 ? .72 : .28), cx = along ? p : w/2, cy = along ? h/2 : p, cs = .5, z1 = Zr + 2;
    box(cx - cs/2, cy - cs/2, cx + cs/2, cy + cs/2, hz - 4, z1, sp.wall, {topFn: (x, y) => (Math.abs(x - cx) < cs*.3 && Math.abs(y - cy) < cs*.3) ? col('#141018') : ramp(MX[sp.wall], 1)[1]});
    const [tx, ty] = P(cx, cy, z1); chim.push([Math.round(tx), Math.round(ty), 2]); }
  if (sp.louvre && !RAISE){ /* the mead hall's smoke louvre (iq-m5-049b): no chimney, a little gabled vent on the ridge over the
       long hearth, its slatted sides glowing with the fire below, the smoke always rising */
    const along = sp.ridge === 'x' || (sp.roof === 'hip' && w >= h), len = along ? w : h, xm = along ? len/2 : w/2, ym = along ? h/2 : len/2, c = .5, z0 = Zr - 8, z1 = Zr + 9;
    const Gl = [col('#ffc860'), col('#f08a30'), col('#b8501c')], Dk = col('#1c1410'), T = ramp(MX.timber, 1);
    const lx = along ? .9 : c, ly = along ? c : .9;
    box(xm - lx, ym - ly, xm + lx, ym + ly, z0, z1, 'logs');
    const slat = (u, z) => { const zz = z - z0; if (zz < 2 || zz > z1 - z0 - 1.5) return T[1]; if ((zz | 0) % 3 === 0) return T[2]; const k = Math.abs(u - .5); return k > .44 ? T[1] : zz < 6 ? Gl[0] : zz < 9 ? Gl[1] : Gl[2]; };
    face([[xm - lx + .05, ym + ly, z1], [xm + lx - .05, ym + ly, z1], [xm + lx - .05, ym + ly, z0], [xm - lx + .05, ym + ly, z0]], (x, y, z) => slat((x - xm + lx)/(2*lx), z), .03);
    face([[xm + lx, ym + ly - .05, z1], [xm + lx, ym - ly + .05, z1], [xm + lx, ym - ly + .05, z0], [xm + lx, ym + ly - .05, z0]], (x, y, z) => slat((ym + ly - y)/(2*ly), z), .03);
    // its own little turf roof, pitched along the ridge, a gable board at each end
    const rz = z1 + 7, Tf = ramp(MX.turf, 1), x0 = xm - lx - .12, x1 = xm + lx + .12, y0 = ym - ly - .16, y1 = ym + ly + .16;
    const tuft = (a, b) => (hh(sd, (a*7) | 0, (b*5) | 0) < .3 ? 2 : 3);
    if (along){ face([[x0, ym, rz], [x1, ym, rz], [x1, y1, z1 - 1], [x0, y1, z1 - 1]], (x, y, z) => Tf[tuft(x, z) - 1], .02); face([[x0, y0, z1 - 1], [x1, y0, z1 - 1], [x1, ym, rz], [x0, ym, rz]], (x, y, z) => Tf[tuft(x, z)], .02);
      face([[x1 - .02, y0, z1 - 1], [x1 - .02, ym, rz], [x1 - .02, y1, z1 - 1]], () => T[2], .01); }
    else { face([[xm, y0, rz], [xm, y1, rz], [x1, y1, z1 - 1], [x1, y0, z1 - 1]], (x, y, z) => Tf[tuft(y, z) - 1], .02); face([[x0, y0, z1 - 1], [x0, y1, z1 - 1], [xm, y1, rz], [xm, y0, rz]], (x, y, z) => Tf[tuft(y, z)], .02);
      face([[x0, y1 - .02, z1 - 1], [xm, y1 - .02, rz], [x1, y1 - .02, z1 - 1]], () => T[2], .01); }
    const [tx, ty] = P(xm, ym, rz); chim.push([Math.round(tx), Math.round(ty), 3]); void Dk; }
  if (sp.guild && !RAISE) guildTops();
  /* the guild's buildings' crowns (iq-m5-036): the great hall's cupola, the chapel's bell cote and rose window */
  function guildTops(){
    const Zr2 = hz + rise, Dk = col('#1a1820'), Dk2 = col('#141218'), Lv = ramp(MX.timber, 1);
    const arch = (lu, lz, lw, lh) => { const r = lw/2, cz = lh - r; if (lz > cz){ const dx = lu - r, dz = lz - cz; return dx*dx + dz*dz <= r*r; } return lu >= 0 && lu <= lw && lz >= 0; };
    if (sp.cupola){ const xm = w/2, ym = h/2, c = Math.max(.6, Math.min(.9, Math.min(w, h)*.085)), z0 = Zr2 - 8, z1 = Zr2 + 17, R0 = ramp(MX[sp.wall], 1.04);
      box(xm - c, ym - c, xm + c, ym + c, z0, z1, sp.wall, {open: 1});
      for (const side of ['A', 'B']){ const o0 = .25, o1 = c*2 - .25, oz0 = Zr2 + 1, oz1 = z1 - 3, lw = (o1 - o0)*16;
        const fn = (lu, z) => { const lz = z - oz0; if (!arch(lu, lz, lw, oz1 - oz0)) return 0; return lz > 1 && (lz | 0) % 3 === 0 ? (side === 'A' ? Lv[2] : Lv[3]) : side === 'A' ? Dk : Dk2; };
        if (side === 'A') face([[xm - c + o0, ym + c, oz1], [xm - c + o1, ym + c, oz1], [xm - c + o1, ym + c, oz0], [xm - c + o0, ym + c, oz0]], (x, y, z) => fn((x - xm + c - o0)*16, z), .03);
        else face([[xm + c, ym + c - o0, oz1], [xm + c, ym + c - o1, oz1], [xm + c, ym + c - o1, oz0], [xm + c, ym + c - o0, oz0]], (x, y, z) => fn((ym + c - o0 - y)*16, z), .03); }
      face([[xm - c - .06, ym + c + .06, z1], [xm + c + .06, ym + c + .06, z1], [xm + c + .06, ym + c + .06, z1 - 1.5], [xm - c - .06, ym + c + .06, z1 - 1.5]], () => R0[0], .04);      // the cornice
      let apex = pyramid(xm - c, ym - c, xm + c, ym + c, z1, 16 + c*4, sp.roofMat, false, .14);
      if (sp.spire){ const n = .22 + .03*sp.spire; apex = pyramid(xm - n, ym - n, xm + n, ym + n, apex[2] - 6, 14 + sp.spire*10, sp.roofMat, false, .14); }      /* (a needle spire rising from the cupola's roof, taller for each of the Spire's titles, a star at its tip, R10 U8) */
      finial(apex, sp.spire ? 'star' : sp.tier >= 4 ? 'vane' : 'ball'); }
    if (sp.cote && sp.ridge === 'y'){ const xm = w/2, y1 = h + .02, y0 = h - .82, c = .44, z0 = Zr2 - 16, z1 = Zr2 + 10, Bz = col('#b0802e'), Bd = col('#7a5420');
      box(xm - c, y0, xm + c, y1, z0, z1, sp.wall, {open: 1});
      { const o0 = .18, o1 = c*2 - .18, oz0 = Zr2 - 2, oz1 = z1 - 2, lw = (o1 - o0)*16;
        face([[xm - c + o0, y1, oz1], [xm - c + o1, y1, oz1], [xm - c + o1, y1, oz0], [xm - c + o0, y1, oz0]], (x, y, z) => { const lu = (x - xm + c - o0)*16, lz = z - oz0; if (!arch(lu, lz, lw, oz1 - oz0)) return 0;
          const bu = Math.abs(lu - lw/2), bz = lz - 2; if (bz > 0 && bz < 7 && bu < 1.2 + bz*.35) return bu > .5 + bz*.3 || bz < 1 ? Bd : Bz; if (bz >= 7 && bz < 8.5 && bu < 1) return Bd; return Dk; }, .03); }
      const apex = pyramid(xm - c, y0, xm + c, y1, z1, 11, sp.roofMat, false, .1); finial(apex, 'cross'); }
    if (sp.rose && sp.ridge === 'y'){ const xm = w/2, zc = hz + rise*.38, r = Math.max(4, Math.min(7, rise*.2)), St = ['#c8402e', '#3a6ab8', '#f2c55e', '#3a8a5a', '#8a4aa8'].map(c => col(c, .9)), Fr = ramp(MX[sp.wall], 1.08);
      face([[xm - r/16, h, zc + r], [xm + r/16, h, zc + r], [xm + r/16, h, zc - r], [xm - r/16, h, zc - r]], (x, y, z) => { const du = (x - xm)*16, dz = z - zc, d = Math.hypot(du, dz); if (d > r) return 0; if (d > r - 1.2 || d < 1) return d < 1 ? col('#f2c55e') : Fr[0];
        const a = Math.atan2(dz, du), sec = Math.floor((a + Math.PI)/(Math.PI/4)); if (Math.abs(((a + Math.PI) % (Math.PI/4)) - Math.PI/8) > Math.PI/8 - .18) return Fr[1]; return St[sec % St.length]; }, .03);
      wins.push({stained: true, side: 'A', a0: xm - r/16, a1: xm + r/16, z0: zc - r, ht: r*2, plane: h, lit: true}); }
  }
  /* a gilded finial: a ball, a cross, or (when the guild is grand) a weather vane */
  function finial(apex, kind){ const G = col('#f2c55e'), Gd = col('#b08a30'), [ax0, ay0] = P(apex[0], apex[1], apex[2]), ax = Math.round(ax0 - .5), ay = Math.round(ay0);
    for (let k = 1; k < 6; k++) setPx(ax, ay - k, k < 3 ? Gd : G);
    if (kind === 'ball'){ setPx(ax - 1, ay - 6, G); setPx(ax + 1, ay - 6, Gd); setPx(ax, ay - 7, G); setPx(ax, ay - 6, G); }
    else if (kind === 'star'){ const W = col('#fff6d8'), Gl = col('#bcd8ff'); setPx(ax, ay - 9, W); setPx(ax, ay - 8, W); setPx(ax - 1, ay - 7, Gl); setPx(ax, ay - 7, W); setPx(ax + 1, ay - 7, Gl); setPx(ax - 2, ay - 7, Gl); setPx(ax + 2, ay - 7, Gl); setPx(ax, ay - 6, W); setPx(ax - 1, ay - 5, Gl); setPx(ax + 1, ay - 5, Gl); }      /* (the Spire's star, R10 U8) */
    else if (kind === 'cross'){ setPx(ax, ay - 6, G); setPx(ax, ay - 7, G); setPx(ax - 1, ay - 5, G); setPx(ax + 1, ay - 5, G); }
    else { for (let k = -3; k <= 3; k++) setPx(ax + k, ay - 6, k > 1 ? G : Gd); setPx(ax + 3, ay - 7, G); setPx(ax + 2, ay - 5, Gd); setPx(ax, ay - 7, G); } }
  /* the guild's banner on a pole over a tower's cap, stirring a little in the wind */
  function flagAt(apex){ const [ax0, ay0] = P(apex[0], apex[1], apex[2]), ax = Math.round(ax0 - .5), ay = Math.round(ay0), Po = col('#3a2c22'), F0 = col(sp.bannerC[0]), F1 = col(sp.bannerC[1]), Fs = mulc(col(sp.bannerC[0]), .78);
    for (let k = 1; k < 18; k++) setPx(ax, ay - k, Po); setPx(ax, ay - 18, col('#f2c55e'));
    for (let i = 1; i <= 10; i++){ const wv = Math.round(Math.sin(i*.7 + sd % 7)*.9); for (let j = 0; j < 6; j++){ const y = ay - 17 + j + wv;
      if (sp.arms){ const t = toneAt(sp.arms, i - 1, j, 10, 6); setPx(ax + i, y, t ? (j === 5 || i === 10 ? mulc(F1, .8) : F1) : j === 5 || i === 10 ? Fs : F0); continue; }      // the guild's design (view/bannerart.js)
      const em = (i === 5 || i === 6) && (j === 2 || j === 3); setPx(ax + i, y, em ? F1 : j === 5 || i === 10 ? Fs : F0); } } }

  TAG = 1;
  // ---------------- doors, windows, shutters, flower boxes
  function win(side, at, z0, wd, ht, plane, arched0){ /* a window on face side at 'at' tiles along it, z0 up, wd wide (tiles), ht tall (px); arched0 'round': a round head over plain leaded glass (the guild's, iq-m5-055) */
    if (ROOFING && hh(Math.round(at*10), Math.round(z0), sd + 209) < .5) return hole(side, at, z0, wd, ht, plane);      // (iq-m5-198, stage 4: the glazing going in, about half the windows still open holes)
    const ROUND = arched0 === 'round', arched = ROUND ? false : arched0, LEAD = !!sp.guild, Ld = col(side === 'A' ? '#3e4250' : '#363a46');
    const G = sp.arched || arched ? null : col('#2c3648'), Gh = col('#8ea6c6'), Fr = side === 'A' ? ramp(MX.timber, 1) : ramp(MX.timber, .8), Fw = ramp(sp.wall === 'whitewash' ? ['#4a6ea8', '#3a5a8c', '#2c4670', '#223858', '#182840'] : sp.wall === 'greystone' ? MX.greystone : MX.stone, side === 'A' ? 1 : .8);
    const IRf = ramp(MX.iron, 1), glassCol = sp.arched || arched ? null : (side === 'A' ? col('#2c3648') : col('#283244'));
    const Bar = col('#26262e');
    const stained = ['#c8402e', '#3a6ab8', '#f2c55e', '#3a8a5a', '#8a4aa8'].map(c => col(c, side === 'A' ? .85 : .7));
    const a0 = at - wd/2, a1 = at + wd/2, frameC = CIN ? ramp(MX.cindertrim, side === 'A' ? 1.04 : .84)[1] : sp.wall === 'whitewash' ? Fw[1] : sp.wall === 'stone' || sp.wall === 'darkstone' || sp.wall === 'greystone' ? Fw[0] : Fr[0];
    const gHot = CIN && sp.hot && z0 < 20 && glassCol ? col(side === 'A' ? '#5c3020' : '#4c2a1e') : 0, gCol = gHot || glassCol;      // (a forge's ground-floor windows: the fire's dull glow behind the glass by day)
    if (CIN && !(sp.arched || arched) && !BURN) SOOT.push({side, u0: a0*16, u1: a1*16, z1: z0 + ht, hot: 0});
    if (WX && !BURN) WINW.push({side, u0: a0*16, u1: a1*16, z0});      // (the dirt washed down from its sill, iq-m5-086)
    // burned: the glass gone, a shard or two left in the frame, the frame charred (iq-m5-035)
    const brk = BURN && (BURN.lv >= 3 || hh(sd, Math.round(at*10), Math.round(z0) + 5) < (BURN.lv === 2 ? .75 : .4)), shp = Math.floor(hh(sd, Math.round(at*10), Math.round(z0) + 9)*3);
    const VOID = col(side === 'A' ? '#171113' : '#120e10'), SHD = [col('#7a8aa2', side === 'A' ? 1 : .8), col('#a8bcd4', side === 'A' ? 1 : .8)], frameB = brk && BURN.lv > 1 ? col('#2e221b', side === 'A' ? 1 : .8) : null;
    if (BURN) OPEN.push({side, u0: a0*16, u1: a1*16, z0, z1: z0 + ht, brk});
    const fn = (u, z) => { const lu = u - a0*16, lw = wd*16, lz = z - z0;
      if (brk){ const fr = frameB || frameC;
        if ((sp.arched || arched)){ const r = lw/2, cz = ht - r; if (lz > cz){ const dx = lu - r, dz = lz - cz; if (dx*dx + dz*dz > r*r) return 0; if (dx*dx + dz*dz > (r - 1)*(r - 1)) return fr; } }
        if (lu < 1 || lu > lw - 1 || lz < 1 || lz > ht - 1) return fr;
        if (shp !== 2 && Math.abs(lz - ht*.55) < .6) return fr;
        if (shp === 0 && (lu - 1) + (ht - 1 - lz) < 3.6) return (lu - 1) + (ht - 1 - lz) > 2.4 ? SHD[1] : SHD[0];
        if (shp === 1 && ((lw - 1 - lu) + (lz - 1) < 3.2 || (lw - 1 - lu) + (ht - 1 - lz) < 2)) return SHD[0];
        if (shp === 2 && lz - 1 < 1 + ((lu | 0)*7 % 3)) return SHD[0];
        return VOID; }
      if ((sp.arched || arched || ROUND)){ const r = lw/2, cz = ht - r; if (lz > cz){ const dx = lu - r, dz = lz - cz; if (dx*dx + dz*dz > r*r) return 0; if (dx*dx + dz*dz > (r - 1)*(r - 1)) return frameC; } }
      if (lu < 1 || lu > lw - 1 || lz < 1 || lz > ht - 1) return frameC;
      if (LEAD && !(sp.arched || arched) && !sp.barred){ const a = (lu + lz) % 4, b = (lu - lz + 400) % 4; if (a < .8 || b < .8) return Ld; }      // leaded panes, a diamond lattice
      if (CIN && !(sp.arched || arched)){ if (Math.abs(lu - lw/2) < .6 || Math.abs(lz - ht*.6) < .6) return IRf[side === 'A' ? 3 : 4]; if (lz < 2) return IRf[4]; if (lu < 2.2 && lz > ht - 3.4 && !gHot) return Gh; return gCol; }      // four panes in an iron frame, the sill's shadow under them (iq-m5-085)
      if (sp.arched || arched){ return stained[(Math.floor(lu/2) + Math.floor(lz/3)) % stained.length]; }
      if (Math.abs(lu - lw/2) < .6 && wd > .45 || Math.abs(lz - ht*.55) < .6) return frameC;
      if (sp.barred && (lu | 0) % 3 === 1) return Bar;      // the treasure house's iron bars
      if (WX){ if (lz > ht - 2.6 || lu < 2) return side === 'A' ? REV[0] : REV[1];      // the reveal: the wall's thickness in shadow at the head and the side (iq-m5-086)
        if (lu < 3.6 && lz > ht - 4.6) return Gh; return glassCol; }
      if (lu < 2.2 && lz > ht - 3) return Gh;
      return glassCol; };
    const n0 = glassAt.length, t0 = TAG; TAG = 3;
    if (side === 'A'){ face([[a0, plane, z0 + ht], [a1, plane, z0 + ht], [a1, plane, z0], [a0, plane, z0]], (x, y, z) => fn(x*16, z), .03, gCol); }
    else { face([[plane, h - a0, z0 + ht], [plane, h - a1, z0 + ht], [plane, h - a1, z0], [plane, h - a0, z0]], (x, y, z) => fn((h - y)*16, z), .03, gCol); }
    if (glassCol && !(sp.arched || arched)) wins.push({n0, n1: glassAt.length, lit: gHot || hh(sd, Math.round(at*10), Math.round(z0)) < (sp.svc === 'home' ? .55 : sp.guild ? .5 : .8)});      // (the guild's: about half lit at night, never a wall of lit slits)
    else if (sp.arched || arched) wins.push({stained: true, side, a0, a1, z0, ht, plane, lit: true});
    TAG = t0;
    // shutters each side on homes and shops; a flower box under some
    if (!(sp.arched || arched) && !ROUND && sp.kind !== 'tent' && (sp.svc === 'home' || sp.flowers || sp.sign || sp.shutters) && wd < .6 && !sp.imp){
      const Sc = CIN ? ramp(['#56525a', '#34313a', '#8a8690'], side === 'A' ? 1 : .8) : ramp([sp.shutter, '#2a2420'], side === 'A' ? 1 : .8), sw = .17;
      // (the Cinder Reach's: iron plates, a riveted band top and bottom, iq-m5-085)
      const shc = (lu, lz) => CIN ? (lz < 1 || lz > ht - 1 || Math.abs(lz - ht/2) < .6 ? ((lu | 0) % 2 === 0 && lz > .5 && lz < ht - .5 ? Sc[2] : Sc[1]) : Sc[0]) : (lz % 4 < 1 ? Sc[1] : Sc[0]);
      const sh = (b0, b1) => side === 'A' ? face([[b0, plane, z0 + ht], [b1, plane, z0 + ht], [b1, plane, z0], [b0, plane, z0]], (x, y, z) => shc((x - b0)*16, z - z0), .025)
        : face([[plane, h - b0, z0 + ht], [plane, h - b1, z0 + ht], [plane, h - b1, z0], [plane, h - b0, z0]], (x, y, z) => shc((h - b0 - y)*16, z - z0), .025);
      if (!brk){ sh(a0 - sw, a0); sh(a1, a1 + sw); }
      else { /* burned: one shutter gone, the other charred and hanging from its lower hinge */
        const Cs = ramp(['#4a3a30', '#2a201a'], side === 'A' ? 1 : .8), left = hh(sd, Math.round(at*10), 7) < .5, b0 = left ? a0 - sw : a1, b1 = left ? a0 : a1 + sw, dz = BURN.lv > 1 ? 3 : 0;
        const pt = (a, zz) => side === 'A' ? [a, plane, zz] : [plane, h - a, zz], out = left ? b0 : b1, inn = left ? b1 : b0;
        face([pt(inn, z0 + ht), pt(out, z0 + ht - dz), pt(out, z0 - dz), pt(inn, z0)], (x, y, z) => (z - z0) % 4 < 1 ? Cs[1] : Cs[0], .025); }
      if (sp.flowers && !(BURN && BURN.lv > 1) && hh(sd, Math.round(at*7), z0) < .7){ const Bx = ramp(MX.timber, side === 'A' ? 1 : .8), FL = ['#e84a5a', '#f2c55e', '#e86aa8', '#ffffff', '#8a5ae0'].map(c => col(c, side === 'A' ? 1 : .85)), Lf = col('#4e8a3a', side === 'A' ? 1 : .8);
        const fb = (u, z) => { const lz = z - (z0 - 4); if (lz < 2) return Bx[1]; const k = hh(u | 0, z | 0, sd); return k < .4 ? FL[(u | 0) % 5] : k < .85 ? Lf : 0; };
        if (side === 'A') face([[a0 - .05, plane + .02, z0], [a1 + .05, plane + .02, z0], [a1 + .05, plane + .02, z0 - 4], [a0 - .05, plane + .02, z0 - 4]], (x, y, z) => fb(x*16, z), .04);
        else face([[plane + .02, h - a0 + .05, z0], [plane + .02, h - a1 - .05, z0], [plane + .02, h - a1 - .05, z0 - 4], [plane + .02, h - a0 + .05, z0 - 4]], (x, y, z) => fb((h - y)*16, z), .04); } }
  }
  const door = (side, at, two, arched) => { const dw = two ? 1.25 : .76, dh = arched || two ? DOOR.great : DOOR.h, a0 = at - dw/2, a1 = at + dw/2, Dw = ramp(MX.timber, side === 'A' ? 1.1 : .88), Fr = ramp(MX[sp.guild ? sp.wall : CIN ? 'cindertrim' : 'stone'], side === 'A' ? 1 : .8), Ir = col('#2a2a30');
    if (CIN && !BURN) SOOT.push({side, u0: a0*16, u1: a1*16, z1: dh, hot: 0, door: 1});
    /* burned (iq-m5-035): the door charred; or gone in, boarded up with fresh planks; or hanging open off one hinge */
    const mode = !BURN ? null : BURN.lv < 2 ? 'char' : hh(sd, Math.round(at*10), 3) < .5 ? 'board' : 'hang';
    if (BURN) OPEN.push({side, u0: a0*16, u1: a1*16, z0: 0, z1: dh, brk: BURN.lv > 1, door: true});
    const Ch = ramp(['#5a4436', '#46352a', '#382a21', '#2a1f19'], side === 'A' ? 1 : .85), Pk = ramp(['#d8b07c', '#b48c5c', '#8a6640'], side === 'A' ? 1 : .85), VD = col(side === 'A' ? '#161012' : '#120e10');
    const fn = (u, z) => { const lu = u - a0*16, lw = dw*16;
      if (arched){ const r = lw/2, cz = dh - r; if (z > cz){ const dx = lu - r, dz = z - cz; if (dx*dx + dz*dz > r*r) return 0; if (dx*dx + dz*dz > (r - 1.4)*(r - 1.4)) return Fr[1]; } }
      if (mode === 'board' || mode === 'hang'){ const edge = lu < 1.2 || lu > lw - 1.2 || z > dh - 1.2;
        if (mode === 'board'){ const pz = [6, dh - 9], dg = 6 + (lu/lw)*(dh - 15);
          for (const c0 of pz) if (z >= c0 && z < c0 + 3) return z >= c0 + 2 ? Pk[0] : (lu | 0) % 9 === 2 && z < c0 + 1 ? col('#2a2a30') : Pk[1];
          if (Math.abs(z - dg) < 1.3) return z > dg + .4 ? Pk[0] : Pk[2];
          return edge ? (arched ? Fr[1] : Ch[3]) : VD; }
        if (edge) return arched ? Fr[1] : Ch[3];
        const l2 = lu - 1.2, top = dh - 1.6 - l2*.28, bot = 1 + l2*.5;
        if (l2 < lw*.56 && z < top && z > bot) return (lu | 0) % 3 === 0 ? Ch[2] : z > top - 1 ? Ch[0] : Ch[1];
        return VD; }
      if (lu < 1.2 || lu > lw - 1.2 || z > dh - 1.2) return arched ? Fr[1] : mode ? Ch[3] : Dw[3];
      if (mode) return Math.abs(z - 8) < .6 || Math.abs(z - dh + 6) < .6 ? Ir : (lu | 0) % 3 === 0 ? Ch[2] : Ch[1];
      if (sp.ironDoor){ const zz = z % 7; if (zz > 2.2 && zz < 3.8) return (lu | 0) % 4 === 1 ? col('#6a6a74') : Ir; if (Math.abs(lu - lw/2) < .7) return Ir; }      // the treasure house: iron-bound, studded
      if (two && Math.abs(lu - lw/2) < .7) return Dw[3];
      if ((sp.guild || CIN) && (lu | 0) % 4 === 2 && ((z | 0) % 7 === 3) && z > 3) return col('#8a8a94');      // iron studs (the Cinder Reach's doors iron-bound too, iq-m5-085)
      if ((sp.guild || CIN) && (Math.abs(z - 6) < 1.2 || Math.abs(z - dh + 9) < 1.2) && lu < lw*.62) return Ir;      // the strap hinges
      if (Math.abs(z - 8) < .6 || Math.abs(z - dh + 6) < .6) return Ir;
      if ((Math.abs(lu - lw*.72) < .7 || two && Math.abs(lu - lw*.28) < .7) && Math.abs(z - 12) < 1) return col('#d8b860');
      return (lu | 0) % 3 === 0 ? Dw[2] : Dw[1]; };
    if (side === 'A') face([[a0, h, dh], [a1, h, dh], [a1, h, 0], [a0, h, 0]], (x, y, z) => fn(x*16, z), .03);
    else face([[w, h - a0, dh], [w, h - a1, dh], [w, h - a1, 0], [w, h - a0, 0]], (x, y, z) => fn((h - y)*16, z), .03);
    // a stone step
    if (sp.kind !== 'tent'){ const St = ramp(MX.stone, 1); const sm = sp.guild ? sp.wall : CIN ? 'cindertrim' : 'stone'; if (side === 'A') box(a0 - .1, h, a1 + .1, h + .22, 0, 2, sm); else box(w, h - a1 - .1, w + .22, h - a0 + .1, 0, 2, sm); } };

  if (sp.kind === 'tent'){
    // a tent: the flap door, a pole and pennant on top
    if (CLOTH) tentDoors(); else for (const d of sp.doors){ const dw = .9, a0 = d.at - dw/2, a1 = d.at + dw/2, D = col('#3a2a20'), Fl = ramp(MX.canvas, .9);
      if (d.side === 'A') face([[a0, h + .01, hz + 8], [d.at, h + .01, hz + 13], [a1, h + .01, hz + 8], [a1, h + .01, 0], [a0, h + .01, 0]], (x, y, z) => Math.abs(x - d.at) < .12 ? Fl[2] : D, .03);
      else face([[w + .01, h - a0, hz + 8], [w + .01, h - d.at, hz + 13], [w + .01, h - a1, hz + 8], [w + .01, h - a1, 0], [w + .01, h - a0, 0]], (x, y, z) => Math.abs(h - y - d.at) < .12 ? Fl[2] : D, .03); }
    const [rx, ry, rz] = sp.ridge === 'x' ? [w/2, h/2, Zr] : [w/2, h/2, Zr]; const Po = col('#5a3a24'), Pn = sp.pennant;
    const pk = CLOTH ? CLOTH.poles[CLOTH.poles.length - 1] : [rx, ry], [px, py] = P(pk[0], pk[1], rz); if (CLOTH) guys(Po); for (let k = 0; k < 12; k++) setPx(Math.round(px), Math.round(py) - k, Po);
    for (let k = 0; k < 6; k++) for (let j = 0; j < 4 - (k >> 1); j++) setPx(Math.round(px) + 1 + k, Math.round(py) - 11 + j + (k >> 1), col(Pn[0]));
  } else {
    for (const d of sp.doors){ if (RAISE){ const two = d.two || sp.wide; hole(d.side, d.at, 0, two ? 1.25 : .72, Math.min(zt - 1, sp.imp || two ? 26 : 22), d.side === 'A' ? h : w); continue; }
      door(d.side, d.at, d.two || sp.wide, sp.imp || sp.wide || sp.guild);
      if (sp.guild && !sp.stalls){ const dw = d.two || sp.wide ? 1.25 : .76, dh = DOOR.great; ring(d.side, d.at - dw/2, d.at + dw/2, 0, dh, d.side === 'A' ? h : w); }
      else if (CIN && sp.wall === 'darkstone' && !BURN){ const dw = d.two || sp.wide ? 1.25 : .76, arc = sp.imp || sp.wide, dh = arc || d.two ? DOOR.great : DOOR.h, pl = d.side === 'A' ? h : w;      // (iq-m5-085: a ring of voussoirs over an arched door, a lintel over a plain one)
        if (arc) ring(d.side, d.at - dw/2, d.at + dw/2, 0, dh, pl); else lintel(d.side, d.at - dw/2 - .08, d.at + dw/2 + .08, dh, pl); }
      else if (WX && !BURN && !sp.timber && sp.wall !== 'planks'){ const two = d.two || sp.wide, dw = two ? 1.25 : .76, arc = sp.imp || sp.wide, dh = arc || two ? DOOR.great : DOOR.h, pl = d.side === 'A' ? h : w;      // (every town's stone and whitewashed houses too, iq-m5-086)
        if (arc && TRIM === 'stone') ring(d.side, d.at - dw/2, d.at + dw/2, 0, dh, pl); else lintel(d.side, d.at - dw/2 - .08, d.at + dw/2 + .08, dh, pl); } }      // the guild's doors: round-headed, under a ring of voussoirs
    // windows: on every storey of both seen faces, a tile and a half apart, never over a door
    const LAN = sp.svc === 'temple' || sp.lancet, wwd = LAN ? .5 : .38, SHs = sp.guild ? (hz - 4)/sp.storeys : SH, gal = [], bays = [];
    for (const [side, len, plane0] of MAINOFF ? [] : [['A', w, h], ['B', h, w]]){ let plane = plane0;
      const step = (LAN ? 2.2 : len >= 8 ? 1.7 : 1.5)*(sp.sparse || 1), n = Math.max(1, Math.floor((len - .8)/step)), s0 = (len - (n - 1)*step)/2;
      for (let s = 0; s < (LAN ? 1 : sp.storeys); s++) for (let k = 0; k < n; k++){ const at = s0 + k*step;
        if (LAN){ if (sp.doors.some(d => d.side === side && Math.abs(d.at - at) < 1.3)) continue; if (RAISE){ if (zt > 14) hole(side, at, 10, .5, Math.min(Math.min(36, hz - 18), zt - 11), plane); continue; }
          win(side, at, 10, .5, Math.min(36, hz - 18), plane, true); gal.push([side, at]); continue; }
        if (s === 0 && sp.doors.some(d => d.side === side && Math.abs(d.at - at) < (d.two || sp.wide ? 1.3 : 1))) continue;
        if (sp.tower && sp.tower !== 'bell' && side === 'A' && at < 3.6 && sp.tower === 'spire') continue;
        if ((sp.svc === 'stables' || sp.stalls) && s === 0 && side === 'A') continue;
        if (sp.arcade && s === 0) continue;
        const W3 = sp.win, wz = W3 && W3[2] ? W3[2] + s*SHs : Math.round(s*SHs) + (s === 0 ? 9 : 10), wd2 = W3 ? W3[0] : sp.sparse ? .3 : wwd, wh = W3 ? W3[1] : sp.sparse ? 8 : s === 0 ? 10 : 11; plane = jp(side, wz, plane0);
        if (RAISE){ if (wz < zt - 3) hole(side, at, wz, wd2, Math.min(wh, zt - wz - 1), plane); continue; }
        if (sp.guild && !W3){ gwin(side, at, s, wz, plane); if (s === 0) bays.push([side, at]); continue; }
        if ((CIN || sp.forgeNorth) && sp.furn && s === 0 && sp.furn.side === side && Math.abs(sp.furn.at - at) < 1.1) continue;      // never over the furnace mouth
        if (WX && !(sp.arched || LAN) && !BURN){ win(side, at, wz, wd2, wh, plane, false); sill(side, at - wd2/2 - .06, at + wd2/2 + .06, wz, plane); if (!sp.timber && sp.wall !== 'logs' && sp.wall !== 'planks') lintel(side, at - wd2/2 - .06, at + wd2/2 + .06, wz + wh, plane); continue; }      // (every town's: a sill under each window, a lintel over it in stone, iq-m5-086)
        if (CIN && sp.wall === 'darkstone' && !(sp.arched || LAN)){ win(side, at, wz, wd2, wh, plane, false); sill(side, at - wd2/2 - .05, at + wd2/2 + .05, wz, plane); lintel(side, at - wd2/2 - .06, at + wd2/2 + .06, wz + wh, plane); continue; }      // (iq-m5-085: a stone sill and a lintel with its keystone)
        win(side, at, wz, wd2, wh, plane, false); } }
    if (sp.guild && !RAISE && !MAINOFF) guildDress(bays);
    if ((CIN || sp.forgeNorth) && !RAISE){ if (sp.furn && !BURN) furnace(sp.furn.side, sp.furn.at); if (sp.wall === 'darkstone') gutters(ramp(MX.iron, 1)); }
    if (sp.stalls) stalls();
    if (sp.arcade && !RAISE) arcade();
    if (sp.lamps) for (const d of sp.doors){ const off = (d.two || sp.wide ? 1.25 : .72)/2 + .28; lamp(d.side, d.at - off); if (sp.tier >= 4) lamp(d.side, d.at + off); }
    if (sp.gallery && !RAISE){ /* the trophy gallery: the guild's banners hung between its tall windows */
      for (const side of sp.tier >= 3 ? ['A', 'B'] : ['A']){ const ats = gal.filter(g2 => g2[0] === side).map(g2 => g2[1]).sort((a, b) => a - b);
        for (let k = 0; k + 1 < ats.length; k++) if (ats[k + 1] - ats[k] < 3) hang(side, (ats[k] + ats[k + 1])/2, hz - 6, Math.max(10, hz - 36)); } }
    // the shop's sign hangs by its door; an awning over its window
    const fd = sp.doors.find(d => d.side === 'A') || sp.doors[0];
    if (sp.awning && fd && !(BURN && BURN.lv > 1)){ const cols = sp.stripes || STRIPE[(sd >>> 3) % STRIPE.length], S2 = ramp([cols[0], cols[1]], BURN ? .55 : 1), S3 = ramp([cols[0], cols[1]], BURN ? .45 : .8), z1 = 25;
      const spans = sp.awning === 2 ? [[.3, fd.at - .6], [fd.at + .6, (fd.side === 'A' ? w : h) - .3]] : [[Math.max(.3, fd.at - 2.2), fd.at - .6]];
      for (const [a0, a1] of spans){ if (a1 - a0 < .6) continue;
        if (fd.side === 'A'){ face([[a0, h, z1], [a1, h, z1], [a1, h + .9, z1 - 7], [a0, h + .9, z1 - 7]], (x) => S2[Math.floor(x*16/5) & 1], .05);
          face([[a0, h + .9, z1 - 7], [a1, h + .9, z1 - 7], [a1, h + .9, z1 - 10], [a0, h + .9, z1 - 10]], (x, y, z) => { const u = x*16 % 5; return z < z1 - 9 && (u < 1 || u > 4) ? 0 : S3[Math.floor(x*16/5) & 1]; }, .05); }
        else { face([[w, h - a0, z1], [w, h - a1, z1], [w + .9, h - a1, z1 - 7], [w + .9, h - a0, z1 - 7]], (x, y) => S3[Math.floor((h - y)*16/5) & 1], .05); } } }
    ownDress();
    if (sp.sign && fd && !RAISE){ const at = fd.at + (fd.two || sp.wide ? 1.1 : .75), Wd = BURN ? ramp(['#4a382c', '#3a2c22', '#2e231c', '#221913'], 1) : sp.board ? boardRamp(sp.board[0]) : ramp(MX.timber, 1), Ir = col('#2a2a30'), Ic = col(BURN ? '#8a7448' : sp.board ? sp.board[1] : '#f2d266'), icon = ICON[sp.sign] || ICON.mug;
      if (fd.side === 'A'){ face([[at, h, 29], [at, h + .9, 29], [at, h + .9, 28], [at, h, 28]], () => Ir, .05);
        face([[at, h + .2, 27], [at, h + .85, 27], [at, h + .85, 17], [at, h + .2, 17]], (x, y, z) => { const lu = (y - h - .2)*16, lz = 27 - z; if (lu < 1 || lu > 9.4 || lz < 1 || lz > 9) return Wd[3]; const ix = Math.floor(lu - 2), iy = Math.floor(lz - 2); return icon[iy] && icon[iy][ix] === '#' ? Ic : Wd[1]; }, .05); }
      else { face([[w, h - at, 29], [w + .9, h - at, 29], [w + .9, h - at, 28], [w, h - at, 28]], () => Ir, .05);
        face([[w + .2, h - at, 27], [w + .85, h - at, 27], [w + .85, h - at, 17], [w + .2, h - at, 17]], (x, y, z) => { const lu = (x - w - .2)*16, lz = 27 - z; if (lu < 1 || lu > 9.4 || lz < 1 || lz > 9) return Wd[3]; const ix = Math.floor(lu - 2), iy = Math.floor(lz - 2); return icon[iy] && icon[iy][ix] === '#' ? Ic : Wd[1]; }, .05); } }
    /* round painted shields along the long walls under the eaves (iq-m5-353, after the user's north buildings sheet,
       docs/art/north/12_buildings.png, the longhall): red and gold, blue and white by turns, a boss in each */
    if ((sp.louvre || sp.longhall) && !RAISE && !(BURN && BURN.lv > 1)){ const PAL = [['#b02c2c', '#e0b040'], ['#2c4c9c', '#e8e8e0']], r = .27, c = r*16, zc = hz - 9, Bs = col('#8a8070'), Rm = col('#3a2414');
      const shield = (k) => (lu, lz) => { const d = Math.hypot(lu - c, lz - c); if (d > c) return 0; if (d > c - 1) return Rm; if (d < 1.4) return Bs; const P2 = PAL[k % 2]; return col((lu < c) !== (lz < c) ? P2[0] : P2[1]); };
      for (let at = 1.3, k = 0; at < w - .6; at += .95, k++){ if (sp.doors.some(d => d.side === 'A' && Math.abs(d.at - at) < 1.2)) continue; const f = shield(k);
        face([[at - r, h + .06, zc + r*16], [at + r, h + .06, zc + r*16], [at + r, h + .06, zc - r*16], [at - r, h + .06, zc - r*16]], (x, y, z) => f((x - at + r)*16, zc + c - z), .06); }
      for (let at = 1.3, k = 1; at < h - .6; at += .95, k++){ if (sp.doors.some(d => d.side === 'B' && Math.abs(d.at - at) < 1.2)) continue; const f = shield(k);
        face([[w + .06, h - at + r, zc + r*16], [w + .06, h - at - r, zc + r*16], [w + .06, h - at - r, zc - r*16], [w + .06, h - at + r, zc - r*16]], (x, y, z) => f((h - at + r - y)*16, zc + c - z), .06); } }
    /* turf hanging over the eaves in shaggy tufts (iq-m5-353, the turf cottage on docs/art/north/12_buildings.png) */
    if ((sp.roofMat === 'turf' || sp.roofMat === 'stoneturf') && !RAISE && sp.kind !== 'tent'){ const Tf = ramp(MX.turf, 1), x = sp.ridge === 'x', len = x ? w + 2*ox : h + 2*ox, fn = (lu, z) => { const d = 1.5 + 3*hh(lu | 0, 7, sd + 353) + 1.5*hh((lu/3) | 0, 9, sd), top = Ze + 1; return z > top || z < top - d ? 0 : z < top - d + 1.5 ? Tf[0] : Tf[(lu | 0) % 3 ? 1 : 2]; };
      if (x) face([[-ox, h + oh + .02, Ze + 1], [w + ox, h + oh + .02, Ze + 1], [w + ox, h + oh + .02, Ze - 6], [-ox, h + oh + .02, Ze - 6]], (xx, y, z) => fn((xx + ox)*16, z), .04);
      else face([[w + oh + .02, h + ox, Ze + 1], [w + oh + .02, -ox, Ze + 1], [w + oh + .02, -ox, Ze - 6], [w + oh + .02, h + ox, Ze - 6]], (xx, y, z) => fn((h + ox - y)*16, z), .04); }
    // banners down the front of the great buildings
    if ((sp.banner && sp.roof !== 'crenel' || sp.banner && sp.towers) && !(BURN && BURN.lv > 1) && !MAINOFF){ const [c0, c1] = sp.bannerC, B0 = ramp([c0, c1], 1), z1 = hz - 4, z0 = Math.max(8, hz - 34);
      const spots = w >= 7 ? [1.1, w - 1.1] : [w/2]; for (const at of spots){ if (sp.doors.some(d => d.side === 'A' && Math.abs(d.at - at) < 1)) continue;
        face([[at - .35, h + .06, z1], [at + .35, h + .06, z1], [at + .35, h + .06, z0], [at - .35, h + .06, z0]], (x, y, z) => { const lu = (x - at + .35)*16, lz = z - z0; if (lz < 5 && Math.abs(lu - 5.6) > lz*1.12) return 0; if (lu < 1 || lu > 10.2) return B0[1];
          if (sp.arms){ const Hb = Math.round(z1 - z0); return B0[toneAt(sp.arms, Math.max(0, Math.min(8, Math.floor(lu - 1.2))), Math.max(0, Math.min(Hb - 1, Math.floor(z1 - z))), 9, Hb, {top: .4})]; }      // the guild's design
          return Math.abs(lu - 5.6) < 1.2 && lz > 10 && lz < 22 || Math.abs(lz - 16) < 1 && lu > 3 && lu < 8.2 ? B0[1] : B0[0]; }, .06);
        face([[at - .45, h + .07, z1 + 1], [at + .45, h + .07, z1 + 1], [at + .45, h + .07, z1 - 1], [at - .45, h + .07, z1 - 1]], () => col('#3a2414'), .07); } } }

  if (RAISE || ROOFING || RETIER) scaffold();
  if (ST || RETIER) siteGoods();
  /* ---------------- the guild's exteriors (iq-m5-055, the user: "it should look nicer on the exterior instead of plain
     walls and windows"): windows by storey and building (mullioned and leaded below, round-headed or paired lights
     above, each with its stone sill and a lintel with a keystone or a ring of voussoirs), stepped buttresses down the
     long walls, gutters and downpipes, ivy or climbing roses on some walls, a hood over the door */
  function onFace(side, a0, a1, z0, z1, plane, fn, bias){ if (side === 'A') face([[a0, plane, z1], [a1, plane, z1], [a1, plane, z0], [a0, plane, z0]], (x, y, z) => fn((x - a0)*16, z - z0), bias);
    else face([[plane, h - a0, z1], [plane, h - a1, z1], [plane, h - a1, z0], [plane, h - a0, z0]], (x, y, z) => fn((h - a0 - y)*16, z - z0), bias); }
  function sill(side, a0, a1, z, plane){ if (CIN || WX){ /* (the Cinder Reach's many: only the faces that show, its lit top and its front) */ const R = ramp(MX[TRIM], side === 'A' ? 1.08 : .86);
      if (side === 'A'){ face([[a0, plane, z], [a1, plane, z], [a1, plane + .1, z], [a0, plane + .1, z]], () => R[0], .035); face([[a0, plane + .1, z], [a1, plane + .1, z], [a1, plane + .1, z - 2], [a0, plane + .1, z - 2]], () => R[2], .035); }
      else { face([[plane, h - a0, z], [plane, h - a1, z], [plane + .1, h - a1, z], [plane + .1, h - a0, z]], () => R[0], .035); face([[plane + .1, h - a0, z], [plane + .1, h - a1, z], [plane + .1, h - a1, z - 2], [plane + .1, h - a0, z - 2]], () => R[2], .035); } return; }
    if (side === 'A') box(a0, plane, a1, plane + .1, z - 2, z, TRIM); else box(plane, h - a1, plane + .1, h - a0, z - 2, z, TRIM); }
  function lintel(side, a0, a1, z, plane){ const R = ramp(MX[TRIM], side === 'A' ? 1.06 : .86), mid = (a1 - a0)*8;
    onFace(side, a0, a1, z, z + 4, plane, (lu, lz) => { const key = TRIM !== 'timber' && Math.abs(lu - mid) < 2; if (lz >= 2.5 && !key) return 0; if (key) return lz >= 3 ? R[0] : (Math.abs(lu - mid) > 1.2 ? R[4] : R[1]); return lz >= 1.5 ? R[0] : lz < .8 ? R[4] : R[1]; }, .028); }
  function ring(side, a0, a1, z0, ht, plane){ const R = ramp(MX[TRIM], side === 'A' ? 1.06 : .86), lw = (a1 - a0)*16, r = lw/2, cz = ht - r;
    onFace(side, a0 - .14, a1 + .14, z0 + cz - 2, z0 + ht + 3, plane, (lu, lz) => { const dx = lu - (r + 2.24), dz = lz - 2, d = Math.hypot(dx, dz); if (dz < 0 || d < r || d > r + 2.6) return 0;
      const sec = Math.floor((Math.atan2(dz, dx) + .01)/(Math.PI/7)); if (Math.abs(((Math.atan2(dz, dx) + .01) % (Math.PI/7))) < .09) return R[4]; return sec === 3 ? R[0] : sec & 1 ? R[1] : R[2]; }, .028); }
  function gwin(side, at, s, wz, plane){ const st = s === 0 ? (sp.wsg || 'mull') : (sp.ws || 'round'), v = hh(sd, Math.round(at*10), s + 40);
    if (st === 'mull'){ const wd = sp.imp ? .46 : .42, ht = 12, a0 = at - wd/2, a1 = at + wd/2; win(side, at, wz, wd, ht, plane, false); sill(side, a0 - .05, a1 + .05, wz, plane); lintel(side, a0 - .06, a1 + .06, wz + ht, plane); return; }
    if (st === 'pair' || (st === 'round' && v < .2 && sp.storeys > 1)){ const wd = .19, ht = 13, z = wz - 1;
      for (const o of [-.12, .12]) win(side, at + o, z, wd, ht, plane, 'round'); sill(side, at - .27, at + .27, z, plane); ring(side, at - .23, at + .23, z, ht + 1, plane); return; }
    const wd = .34, ht = 15, z = wz - 2, a0 = at - wd/2, a1 = at + wd/2; win(side, at, z, wd, ht, plane, 'round'); sill(side, a0 - .05, a1 + .05, z, plane); ring(side, a0, a1, z, ht, plane); }
  /* a gutter along each seen eave and a downpipe near each front corner with its brackets and a shoe at its foot (the
     guild's slate-grey; the Cinder Reach's iron, IR, iq-m5-085) */
  /* (iq-m5-349; the user: zoomed right out "the eave line crosses the tower's base"): the main range's gutter and its
     downpipes run only where the range's own wall is the front: never across a tower, a wing, a stack or a porch that
     stands out to the same face and rises past the eaves (src/world/masses.js), whose own wall is there instead */
  function massCuts(side, square){ return (MS || []).filter(m => !m.low && !(square && m.round) && (m.z || 0) > (square ? hz : hz - 4) && (side === 'A' ? m.y1 >= h - .05 : m.x1 >= w - .05)).map(m => side === 'A' ? [m.x0 - .04, m.x1 + .04] : [h - m.y1 - .04, h - m.y0 + .04]); }
  function uncut(len, cuts){ return cuts.reduce((segs, [c0, c1]) => segs.flatMap(([a, b]) => c1 <= a || c0 >= b ? [[a, b]] : [[a, c0], [c1, b]].filter(([p, q]) => q - p > .05)), [[0, len]]); }
  function gutters(IR){ const SL = IR ? IR[2] : col('#3a3d48'), SL2 = IR ? IR[3] : col('#2a2c36'), SLh = IR ? IR[0] : col('#6a6e7c'), CA = massCuts('A'), CB = massCuts('B');
    for (const [a0, a1] of uncut(w, CA)) onFace('A', a0, a1, hz - 4, hz - 2, h + .03, (lu, lz) => lz >= 1.4 ? SLh : SL, .04);
    for (const [a0, a1] of uncut(h, CB)) onFace('B', a0, a1, hz - 4, hz - 2, w + .03, (lu, lz) => lz >= 1.4 ? SLh : SL2, .04);
    for (const [side, at] of [['A', .22], ['B', h - .22]]){ if ((side === 'A' ? CA : CB).some(([c0, c1]) => at > c0 - .1 && at < c1 + .1)) continue;
      if (sp.doors.some(d => d.side === side && Math.abs(d.at - at) < .9) || sp.furn && sp.furn.side === side && Math.abs(sp.furn.at - at) < 1) continue; const pl = side === 'A' ? h + .05 : w + .05;
      onFace(side, at - .05, at + .05, 0, hz - 3, pl, (lu, lz) => (lz | 0) % 17 === 8 ? SL2 : lz < 2 ? SL2 : lu < .8 ? SLh : side === 'A' ? SL : SL2, .045); } }
  /* a furnace mouth at the foot of a hot building's wall (iq-m5-085, Cinderhold: "ember-lit forges and furnace mouths
     glowing"): an arched opening in a ring of sooted brick, the fire bed white-hot at its foot and darkening to red up
     its throat, an iron door swung back on its hinges beside it, an iron hood over it; its glowing pixels kept (hotAt)
     to flicker by day and blaze at night, its place kept (furn) for the light it throws on the street */
  function furnace(side, at){ const plane = side === 'A' ? h : w, wd = 1.0, ht = 16, a0 = at - wd/2, a1 = at + wd/2, lw = wd*16, r = lw/2, cz = ht - r;
    const HC = ['#fff4c4', '#ffd660', '#ffa036', '#e8641e', '#b0381a', '#6a2014', '#2e100e'].map(c => col(c)), Br = ramp(MX.brick, side === 'A' ? .62 : .52), Ir = ramp(MX.iron, side === 'A' ? 1 : .8), BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const inArch = (lu, lz, R0, CZ, LW) => { if (lu < 0 || lu > LW || lz < 0) return false; if (lz > CZ){ const dx = lu - LW/2, dz = lz - CZ; return dx*dx + dz*dz <= R0*R0; } return true; };
    // the brick ring round the opening, three pixels wide, its bricks laid as voussoirs, sooted
    onFace(side, a0 - .19, a1 + .19, 0, ht + 3, plane, (lu, lz) => { const L2 = lw + 6, R2 = L2/2; if (!inArch(lu, lz, R2, ht + 3 - R2, L2) || inArch(lu - 3, lz, r, cz, lw)) return 0;
      const dx = lu - R2, dz = lz - (ht + 3 - R2), a = Math.atan2(Math.max(0, dz), dx), seg = lz > ht + 3 - R2 ? Math.floor(a/(Math.PI/9)) : Math.floor(lz/3);
      if ((lz > ht + 3 - R2 ? Math.abs((a % (Math.PI/9))) < .07 : lz % 3 < 1)) return Br[4]; return Br[hh(seg, lu < R2 ? 1 : 2, sd + 120) < .4 ? 3 : 2]; }, .028);
    // the fire inside
    HOTREC = true;
    onFace(side, a0, a1, 0, ht, plane, (lu, lz) => { if (!inArch(lu, lz, r, cz, lw)) return 0; const x = lu | 0, y = lz | 0, dth = (BD[(y & 3)*4 + (x & 3)] + .5)/16 - .5;
      if (lz < 2.5){ const k = hh(x, y, sd + 121); return k < .3 ? HC[0] : k < .6 ? HC[1] : k < .85 ? HC[2] : HC[4]; }      // the fire bed: coals and flame
      if (lz < 4 && (x % 4 === 1)) return Ir[3];      // the grate's bars
      const d = Math.hypot((lu - r)/r*.85, (lz - 2)/(ht*.95)); return HC[Math.max(0, Math.min(6, Math.floor(d*5.2 + dth*.9)))]; }, .03);
    HOTREC = false;
    // the iron door swung back against the wall beside it, riveted, on two strap hinges
    const da = side === 'A' ? a0 - .62 : a1 + .02, db = da + .58;
    onFace(side, da, db, 0, ht - 2, plane + .02, (lu, lz) => { if (lu < .6 || lu > 8.6 || lz > ht - 2.6) return Ir[3]; if (Math.abs(lz - 3.5) < .8 || Math.abs(lz - ht + 6) < .8) return Ir[4]; if ((lu | 0) % 3 === 1 && ((lz | 0) % 4 === 1)) return Ir[0]; return lu < 2 ? Ir[1] : Ir[2]; }, .04);
    // an iron hood over the mouth, catching the light on its top
    const hz0 = ht + 4, hz1 = ht + 8, o = .34;
    if (side === 'A'){ face([[a0 - .2, plane, hz1], [a1 + .2, plane, hz1], [a1 + .2, plane + o, hz0], [a0 - .2, plane + o, hz0]], (x, y) => ((x*16) | 0) % 5 === 0 ? Ir[2] : Ir[1], .05); face([[a0 - .2, plane + o, hz0], [a1 + .2, plane + o, hz0], [a1 + .2, plane + o, hz0 - 1.5], [a0 - .2, plane + o, hz0 - 1.5]], () => Ir[3], .05); }
    else { face([[plane, h - a0 + .2, hz1], [plane, h - a1 - .2, hz1], [plane + o, h - a1 - .2, hz0], [plane + o, h - a0 + .2, hz0]], (x, y) => (((h - y)*16) | 0) % 5 === 0 ? Ir[3] : Ir[2], .05); face([[plane + o, h - a0 + .2, hz0], [plane + o, h - a1 - .2, hz0], [plane + o, h - a1 - .2, hz0 - 1.5], [plane + o, h - a0 + .2, hz0 - 1.5]], () => Ir[4], .05); }
    SOOT.push({side, u0: a0*16 - 2, u1: a1*16 + 2, z1: hz1, hot: 1});
    const [cx, cy] = side === 'A' ? P(at, plane, ht*.4) : P(plane, h - at, ht*.4); FURN.push({x: Math.round(cx), y: Math.round(cy), tx: side === 'A' ? at : plane + .45, ty: side === 'A' ? plane + .45 : h - at, side}); }
  /* the Cinder Reach's soot (iq-m5-085): never the old speckle; broad stains laid over the finished walls, quantised to
     a few steps with an ordered dither: grime splashed up from the cinder street, streaks run down from the eaves, a fan
     of soot over every window and door, and a great black plume up the stone over a furnace mouth */
  function sootWalls(){ const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], hot = sp.hot ? .1 : 0;
    // what only depends on where along a wall (a column of pixels): the grime's and the streaks' strength, the openings near it
    const cols = {}; for (const [side, len] of [[1, w*16], [2, h*16]]){ const n = Math.ceil(len) + 2, G = new Float32Array(n), Sv = new Float32Array(n), SL = new Float32Array(n), near = [];
      for (let u = 0; u < n; u++){ G[u] = .3 + .45*vnoise(u, 0, 6, sd + 101 + side); const sv = vnoise(u, 0, 3.5, sd + 103 + side); Sv[u] = sv > .52 ? (sv - .52)*2.1*.6 : 0; SL[u] = 7 + 28*vnoise(u, 0, 13, sd + 105);
        near.push(SOOT.filter(o => o.side === (side === 1 ? 'A' : 'B') && Math.abs(u - (o.u0 + o.u1)/2) < (o.u1 - o.u0)/2 + 1 + (o.hot ? 44*2.6*.42 : 14*2.6*.26))); }
      const sw = (n >> 2) + 2, sh2 = (Math.ceil(hz) >> 2) + 2, St = new Float32Array(sw*sh2); for (let a = 0; a < sw; a++) for (let b = 0; b < sh2; b++) St[a*sh2 + b] = Math.max(0, vnoise(a*4, b*4*.6, 22, sd + 109) - .55)*.5;
      cols[side] = {G, Sv, SL, near, St, sh2}; }
    for (let i = 0; i < buf.length; i++){ const side = ws[i]; if ((side !== 1 && side !== 2) || tb[i] !== 1 || !buf[i]) continue;
      const u = wu[i], z = wz[i], C = cols[side], ui = Math.max(0, Math.min(C.G.length - 1, u | 0)); let k = hot*(1 - z/hz) + C.St[(ui >> 2)*C.sh2 + Math.max(0, Math.min(C.sh2 - 1, z >> 2))];      // (and broad weathered stains, a stretch of wall darker than the next)
      if (z < 18) k += Math.pow(1 - z/18, 1.5)*C.G[ui];
      if (C.Sv[ui]) k += C.Sv[ui]*Math.exp(-(hz - z)/C.SL[ui]);
      const nr = C.near[ui]; if (nr.length){ let pv = -1; for (const o of nr){ if (z < o.z1 - 1) continue; const dz = z - o.z1, Ld = o.hot ? 44 : o.door ? 9 : 14; if (dz > Ld*2.6) continue;
        const cu = (o.u0 + o.u1)/2, hw = (o.u1 - o.u0)/2 + 1 + dz*(o.hot ? .42 : .26), du = Math.abs(u - cu); if (du >= hw) continue; if (pv < 0) pv = .72 + .28*vnoise(u, z, 3, sd + 107);
        k += Math.pow(1 - du/hw, 1.25)*Math.exp(-dz/Ld)*(o.hot ? 1.05 : o.door ? .32 : .5)*pv; } }
      if (k <= .04) continue; const x = i % CW, y = (i / CW) | 0, q = Math.floor(Math.min(.95, k + ((BD[(y & 3)*4 + (x & 3)] + .5)/16 - .5)*.22)*4)/4; if (q <= 0) continue;
      const c = buf[i], m = q*.72; buf[i] = pack((c & 255)*(1 - m) + 22*m, ((c >> 8) & 255)*(1 - m) + 17*m, ((c >> 16) & 255)*(1 - m) + 19*m); } }
  /* every other town's walls weathered by its place (iq-m5-086, laid like the Cinder Reach's soot: broad stains quantised
     to a few steps with an ordered dither, never a speckle): the damp, splashed earth, salt or frost climbing a wall's
     foot (WEA.foot), streaks run down from the eaves, the dirt washed down from each sill, stretches of wall darker than
     the next, and on plastered walls a patch or two fallen to show the wattle (or under whitewash, the stone) */
  function weatherWalls(){ const BD = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], E = WEA, FC = E.foot, SC = E.streak, SA = E.salt;
    const plas = sp.wall === 'plaster' || sp.wall === 'wattle' || sp.wall === 'whitewash', fallK = plas ? E.fall*(sp.poor ? 1.8 : sp.svc === 'home' ? 1 : sp.imp ? 0 : .5) : 0;
    const WT = [col('#9a7c56'), col('#7a5e40'), col('#4a3826')], ST2 = ramp(MX.stone, .92), ST3 = ramp(MX.stone, .74);
    const cols = {}; for (const [side, len] of [[1, w*16], [2, h*16]]){ const n = Math.ceil(len) + 2, FH = new Float32Array(n), Sv = new Float32Array(n), SL = new Float32Array(n), near = [];
      for (let u = 0; u < n; u++){ FH[u] = E.footH*(.45 + .9*vnoise(u, 0, 7, sd + 131 + side)); const sv = vnoise(u, 0, 4, sd + 133 + side); Sv[u] = sv > .55 ? (sv - .55)*2.2 : 0; SL[u] = 6 + 22*vnoise(u, 0, 11, sd + 135 + side);
        near.push(WINW.filter(o => o.side === (side === 1 ? 'A' : 'B') && u > o.u0 - 1 && u < o.u1 + 1)); }
      const sw = (n >> 2) + 2, sh2 = (Math.ceil(hz + 80) >> 2) + 2, St = new Float32Array(sw*sh2).fill(-1), Fa = fallK ? new Float32Array(sw*sh2).fill(-1) : null;      // (worked out as they are first needed)
      cols[side] = {FH, Sv, SL, near, St, Fa, sh2, side}; }
    const stAt = (C, gi) => { let v = C.St[gi]; if (v < 0){ const a = (gi / C.sh2) | 0, b = gi - a*C.sh2; v = C.St[gi] = Math.max(0, vnoise(a*4, b*4*.6, 20, sd + 137 + C.side) - .56)*E.stain*2.2; } return v; };
    const faAt = (C, gi) => { let v = C.Fa[gi]; if (v < 0){ const a = (gi / C.sh2) | 0, b = gi - a*C.sh2; v = C.Fa[gi] = vnoise(a*4, b*4*1.4, 10, sd + 139 + C.side); } return v; };
    const fallAt = 1 - .045*fallK;
    for (let i = 0; i < buf.length; i++){ const side = ws[i]; if ((side !== 1 && side !== 2) || tb[i] !== 1 || !buf[i]) continue;
      const u = wu[i], z = wz[i], C = cols[side], ui = Math.max(0, Math.min(C.FH.length - 1, u | 0)), gi = (ui >> 2)*C.sh2 + Math.max(0, Math.min(C.sh2 - 1, z >> 2)), x = i % CW, y = (i / CW) | 0, dth = ((BD[(y & 3)*4 + (x & 3)] + .5)/16 - .5)*.22;
      let c = buf[i];
      // plaster fallen away: the wattle (woven rods on stakes) or the stone under it, its broken edge in shadow
      if (C.Fa && sub[i] === 0 && z > 12 && z < hz - 6){ const fv = faAt(C, gi); if (fv > fallAt){ if (fv < fallAt + .012) c = mulc(c, .72);
          else c = sp.wall === 'whitewash' ? stoneAt(side === 2 ? ST3 : ST2, u, z, 7, 5) : (u | 0) % 8 === 0 ? WT[2] : WT[(Math.floor(z/2) + Math.floor(u/4)) & 1]; } }
      let dk = stAt(C, gi); if (C.Sv[ui] && hz - z < C.SL[ui]*3) dk += C.Sv[ui]*Math.exp(-(hz - z)/C.SL[ui])*E.streakK;
      for (const o of C.near[ui]){ const dz = o.z0 - z; if (dz <= 0 || dz > 12) continue; const cu = (o.u0 + o.u1)/2, hw = (o.u1 - o.u0)/2*(1 - dz/16); if (Math.abs(u - cu) < hw) dk += .32*(1 - dz/12); }
      const ft = z < C.FH[ui] ? (1 - z/C.FH[ui])*E.footK : 0;
      const qd = Math.floor(Math.min(.95, dk + dth)*4)/4, qf = Math.floor(Math.min(.95, ft + dth)*4)/4;
      if (qd > 0) c = tintc(c, SC[0], SC[1], SC[2], qd*.55);
      if (qf > 0) c = tintc(c, FC[0], FC[1], FC[2], qf);
      if (SA && z < 2.5 + 2*vnoise(u, 0, 5, sd + 141)) c = tintc(c, SA[0], SA[1], SA[2], .32);      // the salt's crust at a port wall's foot
      buf[i] = c; } }
  function guildDress(bays){ const SL = col('#3a3d48'), SL2 = col('#2a2c36'), SLh = col('#6a6e7c');
    // stepped buttresses between the bays of the long walls, never at a door
    if (sp.buttress) for (const [side, len, plane] of [['A', w, h], ['B', h, w]]){ if (len < 6) continue; const ats = bays.filter(b => b[0] === side).map(b => b[1]).sort((a, b) => a - b);
      for (let k = 0; k + 1 < ats.length; k++){ const m = (ats[k] + ats[k + 1])/2; if (sp.doors.some(d => d.side === side && Math.abs(d.at - m) < (d.two || sp.wide ? 1.1 : .8))) continue;
        const z1 = Math.round(hz*.55), z2 = hz - 9, T = .17;
        if (side === 'A'){ box(m - T, h, m + T, h + .42, 0, z1, sp.wall); box(m - T*.85, h, m + T*.85, h + .26, z1, z2, sp.wall); }
        else { box(w, h - m - T, w + .42, h - m + T, 0, z1, sp.wall); box(w, h - m - T*.85, w + .26, h - m + T*.85, z1, z2, sp.wall); } } }
    gutters(null);
    // ivy, or climbing roses on the homelier houses, up from the ground on one or two stretches of wall
    if (sp.ivy && !sp.raising){ const LV = (sp.worn ? ['#4e6a34', '#3a5428', '#2a3e1e'] : ['#6a9a46', '#4e7a36', '#36582a']).map(c => col(c)), LVb = LV.map(c => mulc(c, .8)), RO = [col('#e86a8a'), col('#f2a0b8'), col('#c84a6a')];
      for (let k = 0; k < (sp.w*sp.h > 50 ? 2 : 1); k++){ const side = hh(sd, k, 81) < .6 ? 'A' : 'B', len = side === 'A' ? w : h, c0 = .6 + hh(sd, k, 82)*(len - 1.6), wide = .8 + hh(sd, k, 83)*1.2, top = hz*(.45 + hh(sd, k, 84)*.4), pl = side === 'A' ? h + .02 : w + .02;
        if (sp.doors.some(d => d.side === side && Math.abs(d.at - c0) < wide/2 + .5)) continue;
        onFace(side, c0 - wide/2, c0 + wide/2, 0, top + 6, pl, (lu, lz) => { const L = wide*16, fx = Math.abs(lu - L/2)/(L/2), reach = top*(1 - fx*fx*.7) + vnoise(lu, 0, 5, sd + k)*8 - 4;
          if (lz > reach) return 0; const n = vnoise(lu, lz, 3, sd + 85 + k), n2 = hh(lu | 0, lz | 0, sd + 86 + k); if (n < .38 && lz > 4) return 0;
          if (sp.roses && n2 < .07 && lz > 3) return RO[(lu + lz | 0) % 3];
          const c = n > .72 ? LV[0] : n > .52 ? LV[1] : LV[2]; return side === 'A' ? c : LVb[n > .72 ? 0 : n > .52 ? 1 : 2]; }, .02); } }
    // a hood over the front door on its brackets, slated
    if (sp.porch){ const fd = sp.doors.find(d => d.side === 'A'); if (fd){ const dw = (fd.two || sp.wide ? 1.25 : .76) + .4, a0 = fd.at - dw/2, a1 = fd.at + dw/2, dh = (sp.imp || fd.two || sp.wide ? DOOR.great : DOOR.h) + 5, Rr = ramp(MX[sp.roofMat], 1), Rd = ramp(MX[sp.roofMat], .8), Tb = ramp(MX.timber, 1);
      for (const a of [a0 + .06, a1 - .06]) face([[a - .04, h + .02, dh], [a + .04, h + .02, dh], [a + .04, h + .4, dh], [a - .04, h + .4, dh]], () => Tb[2], .05);
      for (const a of [a0 + .06, a1 - .06]) quad(a - .03, h + .05, dh - 6, a + .03, h + .05, dh, () => Tb[3], .05);
      face([[a0, h, dh + 7], [a1, h, dh + 7], [a1, h + .5, dh + 1], [a0, h + .5, dh + 1]], (x, y, z) => { const q = (h + .5 - y)*20; return (q | 0) % 3 === 0 ? Rr[3] : (x*16 | 0) % 6 === 0 ? Rr[2] : Rr[1]; }, .06);
      face([[a0, h + .5, dh + 1], [a1, h + .5, dh + 1], [a1, h + .5, dh - 1], [a0, h + .5, dh - 1]], () => Rd[3], .06); } } }
  /* a place's own key building (iq-m5-269, src/world/identity.js): its jettied upper storey on a bressumer and brackets,
     a coaching arch through to the yard, a bay window by the door, an outside stair up the side wall, and the porch's
     hood a town house may have too; each built of real solids (box: lit faces, its seams) in the house's own timber or
     stone, its glass lit at night */
  function ownDress(){ if (sp.guild || sp.kind === 'tent' || RAISE || ST) return; const fd = sp.doors.find(d => d.side === 'A'), TM = sp.timber || /plaster|wattle|logs|planks/.test(sp.wall) ? 'timber' : TRIM;
    const BAD = BURN && BURN.lv > 1;
    if (JS){ const z = JZ, Tm = sp.cinder ? 'sootbeam' : 'timber', d0 = sp.doors.find(d => d.side === JS), L = JS === 'A' ? w : h;
      // the bressumer the upper storey stands on, the joists' ends under it, a curved bracket down to the wall every bay
      if (JS === 'A'){ box(0, h, w + .02, h + J + .04, z - 3, z + 1, Tm); for (let x = .25; x < w - .1; x += .5) box(x - .05, h, x + .05, h + J, z - 4.5, z - 3, Tm);
        for (let x = .55; x < w - .3; x += 1.55) if (!d0 || Math.abs(x - d0.at) > .75){ box(x - .06, h, x + .06, h + .08, z - 12, z - 3, Tm); box(x - .06, h + .08, x + .06, h + .17, z - 8, z - 3, Tm); box(x - .06, h + .17, x + .06, h + J, z - 5, z - 3, Tm); } }
      else { box(w, -.02, w + J + .04, h, z - 3, z + 1, Tm); for (let y = .25; y < h - .1; y += .5) box(w, y - .05, w + J, y + .05, z - 4.5, z - 3, Tm);
        for (let a = .55; a < L - .3; a += 1.55) if (!d0 || Math.abs(a - d0.at) > .75){ const y = h - a; box(w, y - .06, w + .08, y + .06, z - 12, z - 3, Tm); box(w + .08, y - .06, w + .17, y + .06, z - 8, z - 3, Tm); box(w + .17, y - .06, w + J, y + .06, z - 5, z - 3, Tm); } }
      if (sp.storeys >= 3){ if (JS === 'A') box(0, h + J, w, h + J + .1, 2*SH - 1, 2*SH + 1, Tm); else box(w + J, 0, w + J + .1, h, 2*SH - 1, 2*SH + 1, Tm); } }
    if (sp.porch && fd){ const dw = (fd.two || sp.wide ? 1.25 : .76) + .4, a0 = fd.at - dw/2, a1 = fd.at + dw/2, dh = (sp.imp || fd.two || sp.wide ? DOOR.great : DOOR.h) + 5, Rr = ramp(MX[sp.roofMat] || MX.slate, 1), Rd = ramp(MX[sp.roofMat] || MX.slate, .8), Tb = ramp(MX.timber, 1);
      for (const a of [a0 + .06, a1 - .06]) quad(a - .03, h + .05, dh - 6, a + .03, h + .05, dh, () => Tb[3], .05);
      face([[a0, h, dh + 7], [a1, h, dh + 7], [a1, h + .5, dh + 1], [a0, h + .5, dh + 1]], (x, y, z) => { const q = (h + .5 - y)*20; return (q | 0) % 3 === 0 ? Rr[3] : (x*16 | 0) % 6 === 0 ? Rr[2] : Rr[1]; }, .06);
      face([[a0, h + .5, dh + 1], [a1, h + .5, dh + 1], [a1, h + .5, dh - 1], [a0, h + .5, dh - 1]], () => Rd[3], .06); }
    // the coaching arch at the end of the front away from the door, dark through to the yard, a ring of dressed stone
    let archAt = null; if (sp.yardArch && w >= 7){ archAt = fd && fd.at < w/2 ? w - 1.25 : 1.25; const aw = 1.5, ah = Math.min(30, (sp.storeys >= 2 ? SH : SH*.8) + 1), r = aw*8, spr = ah - r, Dk = col('#221c22'), Dk2 = col('#34282c'), Cb = col('#4a4044'), Rg = ramp(MX.stone, 1.1);
      const a0 = archAt - aw/2; face([[a0, h + .015, ah], [a0 + aw, h + .015, ah], [a0 + aw, h + .015, 0], [a0, h + .015, 0]], (x, y, z) => { const lu = (x - a0)*16, dx = lu - r, dz = z - spr, d2 = z > spr ? Math.sqrt(dx*dx + dz*dz) : Math.abs(dx);
        if (d2 > r + 2.2) return 0; if (d2 > r) return z > spr && Math.abs(dx) < 1.6 && z > ah - 3 ? Rg[0] : Rg[((lu*1.3 + z*.7) | 0) % 3 ? 1 : 2]; if (z < 3) return Cb; return lu < 3 || z > ah - 4 ? Dk2 : Dk; }, .07); }
    // a bay window by the door: a box of the house's timber or stone standing out from the wall, its leaded glass, a lead-capped top
    if (sp.bay && fd){ let at = fd.at + 1.95; if (at + .7 > w - .1 || (archAt != null && Math.abs(at - archAt) < 1.5)) at = fd.at - 1.95; if (at - .7 > .1 && (archAt == null || Math.abs(at - archAt) >= 1.5)){
      const a0 = at - .6, a1 = at + .6, z0 = 3, z1 = 21, Gl = col('#f0d488'), G0 = col('#2c3648'), G1 = col('#3a4a62'), Ld = col('#1e2430'), n0 = glassAt.length;
      box(a0, h, a1, h + .34, 0, z0 + 4, TM); box(a0, h, a1, h + .34, z1, z1 + 2.5, TM, {topFn: () => ramp(MX.iron, 1.1)[1]});
      for (const x of [a0, a0 + .08, a1 - .08]) box(x, h + .02, x + .08, h + .34, z0 + 4, z1, 'timber');
      face([[a0 + .08, h + .345, z1], [a1 - .08, h + .345, z1], [a1 - .08, h + .345, z0 + 4], [a0 + .08, h + .345, z0 + 4]], (x, y, z) => { const lu = (x - a0 - .08)*16, lz = z - z0 - 4; if (Math.abs(lu - 8) < .6 || Math.abs(lz - 9) < .5) return Ld; if ((lu + lz) % 4 < .7) return G1; return lu < 2.5 && lz > 11 ? col('#8ea6c6') : G0; }, .08, Gl);
      wins.push({n0, n1: glassAt.length, lit: hh(sd, 77, 3) < .85}); } }
    // an outside stair up the side wall to a door on the upper floor, on its stepped stone or timber base, a rail
    if (sp.outStair && sp.storeys >= 2 && h >= 5 && !sp.doors.some(d => d.side === 'B' && d.at < 4)){ const n = 7, run = .34, y0 = h - .25, rise = SH/n;
      for (let k = 0; k < n; k++) box(w, y0 - (k + 1)*run, w + .44, y0 - k*run, 0, (k + 1)*rise, TM === 'timber' ? 'timber' : TRIM);
      const yl = y0 - n*run; box(w, yl - .7, w + .44, yl, SH - 2, SH, TM === 'timber' ? 'timber' : TRIM); box(w + .34, yl - .7, w + .44, yl - .6, 0, SH - 2, 'timber');
      const Dr = ramp(MX.timber, .8); face([[w + .012, yl - .12, SH + DOOR.h - 4], [w + .012, yl - .62, SH + DOOR.h - 4], [w + .012, yl - .62, SH], [w + .012, yl - .12, SH]], (x, y, z) => (((yl - y)*16) | 0) % 3 === 0 ? Dr[3] : Dr[1], .07);
      const Ra = ramp(MX.timber, .9); for (let k = 0; k <= n; k += 2){ const yy = y0 - k*run; box(w + .38, yy - .05, w + .44, yy, k*rise, k*rise + 9, 'timber'); }
      face([[w + .43, y0, 9], [w + .43, yl - .7, SH + 9], [w + .43, yl - .7, SH + 8], [w + .43, y0, 8]], () => Ra[1], .09); } }
  /* an opening in a wall still being raised: no frame or glass yet, the sill catching the light */
  function hole(side, at, z0, wd, ht, plane){ if (ht < 2) return; const D = col(side === 'A' ? '#26222c' : '#1e1a24'), D2 = ramp(MX[sp.wall], side === 'A' ? 1.05 : .85)[1], a0 = at - wd/2, a1 = at + wd/2;
    const fn = (z) => z - z0 < 1.4 ? D2 : D;
    if (side === 'A') face([[a0, plane, z0 + ht], [a1, plane, z0 + ht], [a1, plane, z0], [a0, plane, z0]], (x, y, z) => fn(z), .03);
    else face([[plane, h - a0, z0 + ht], [plane, h - a1, z0 + ht], [plane, h - a1, z0], [plane, h - a0, z0]], (x, y, z) => fn(z), .03); }
  /* a lantern on an iron bracket beside a door, its glass lit at night */
  function lamp(side, at){ const L = side === 'A' ? w : h; if (at < .15 || at > L - .15) return; const Ir = col('#24222a'), Gl = col(side === 'A' ? '#f0d488' : '#d8bc74'), z0 = 16, z1 = 23, a0 = at - .1, a1 = at + .1, n0 = glassAt.length;
    const fn = (lu, lz) => lu < .9 || lu > 2.3 || lz < 1 || lz > 5.6 ? Ir : Gl;
    if (side === 'A'){ face([[a0, h + .14, z1], [a1, h + .14, z1], [a1, h + .14, z0], [a0, h + .14, z0]], (x, y, z) => fn((x - a0)*16, z - z0), .08, Gl); face([[at - .02, h, z1 + 1.5], [at - .02, h + .15, z1 + 1.5], [at - .02, h + .15, z1 + .5], [at - .02, h, z1 + .5]], () => Ir, .07); }
    else { face([[w + .14, h - a0, z1], [w + .14, h - a1, z1], [w + .14, h - a1, z0], [w + .14, h - a0, z0]], (x, y, z) => fn((h - a0 - y)*16, z - z0), .08, Gl); face([[w, h - at, z1 + 1.5], [w + .15, h - at, z1 + 1.5], [w + .15, h - at, z1 + .5], [w, h - at, z1 + .5]], () => Ir, .07); }
    wins.push({n0, n1: glassAt.length, lit: true}); }
  /* a banner hung on the wall (the trophy gallery) */
  function hang(side, at, z1, z0){ const [c0, c1] = sp.bannerC, B0 = ramp([c0, c1], side === 'A' ? 1 : .8), Rod = col('#3a2414'), hw = .3;
    const fn = (lu, lz) => { if (lz < 5 && Math.abs(lu - hw*16) > lz*1.0) return 0; if (lu < 1 || lu > hw*32 - 1) return B0[1];
      if (sp.arms){ const Hb = Math.round(z1 - z0); return B0[toneAt(sp.arms, Math.max(0, Math.min(6, Math.floor(lu - 1.4))), Math.max(0, Math.min(Hb - 1, Math.floor(Hb - lz))), 7, Hb, {top: .4})]; }      // the guild's design
      return Math.abs(lu - hw*16) < 1 && lz > 9 && lz < z1 - z0 - 4 ? B0[1] : B0[0]; };
    if (side === 'A'){ face([[at - hw, h + .06, z1], [at + hw, h + .06, z1], [at + hw, h + .06, z0], [at - hw, h + .06, z0]], (x, y, z) => fn((x - at + hw)*16, z - z0), .06); face([[at - hw - .08, h + .07, z1 + 1], [at + hw + .08, h + .07, z1 + 1], [at + hw + .08, h + .07, z1 - 1], [at - hw - .08, h + .07, z1 - 1]], () => Rod, .07); }
    else { face([[w + .06, h - at + hw, z1], [w + .06, h - at - hw, z1], [w + .06, h - at - hw, z0], [w + .06, h - at + hw, z0]], (x, y, z) => fn((h - at + hw - y)*16, z - z0), .06); face([[w + .07, h - at + hw + .08, z1 + 1], [w + .07, h - at - hw - .08, z1 + 1], [w + .07, h - at - hw - .08, z1 - 1], [w + .07, h - at + hw + .08, z1 - 1]], () => Rod, .07); } }
  /* an arcade along the ground floor (iq-m5-049b, the Merchant Companies' Hall): round arches on piers, dark under
     them, a moulded impost and arch ring of paler stone; the companies' banners hung between the windows above */
  function arcade(){ const Im = ramp(MX.stone, 1.12), Dk = col('#2a2026'), Dk2 = col('#3e3238'), aw = 1.06, ah = 23, spr = ah - 8;
    for (const side of ['A', 'B']){ const len = side === 'A' ? w : h, step = 1.55, n = Math.max(2, Math.floor((len - .5)/step)), s0 = (len - (n - 1)*step)/2;
      for (let k = 0; k < n; k++){ const at = s0 + k*step; if (sp.doors.some(d => d.side === side && Math.abs(d.at - at) < 1.1)) continue; const a0 = at - aw/2, a1 = at + aw/2, c = aw*8;
        const fn = (lu, z) => { const dx = (lu - c)/c, top = z <= spr ? 1 : 1 - dx*dx - ((z - spr)/8)**2;
          if (top > .12) return lu < 2.2 || (z > spr && top < .3) ? Dk2 : Dk;
          if (top > -.22 && z > spr - 1) return Im[top > -.08 ? 2 : 1];
          if (Math.abs(z - spr) < 1.2) return Im[1];
          return 0; };
        if (side === 'A') face([[a0, h + .02, ah + 3], [a1, h + .02, ah + 3], [a1, h + .02, 0], [a0, h + .02, 0]], (x, y, z) => fn((x - a0)*16, z), .03);
        else face([[w + .02, h - a0, ah + 3], [w + .02, h - a1, ah + 3], [w + .02, h - a1, 0], [w + .02, h - a0, 0]], (x, y, z) => fn((h - a0 - y)*16, z), .03); } }
    // a string course over the arcade, and the banners between the windows of the storeys above
    face([[0, h + .03, ah + 5], [w, h + .03, ah + 5], [w, h + .03, ah + 3.5], [0, h + .03, ah + 3.5]], () => Im[1], .03);
    face([[w + .03, h, ah + 5], [w + .03, 0, ah + 5], [w + .03, 0, ah + 3.5], [w + .03, h, ah + 3.5]], () => Im[2], .03);
    { const step = w >= 8 ? 1.7 : 1.5, n = Math.max(1, Math.floor((w - .8)/step)), s0 = (w - (n - 1)*step)/2; for (let k = 0; k + 1 < n; k += 2) hang('A', s0 + (k + .5)*step, hz - 6, Math.max(ah + 8, hz - 34)); } }
  /* carved gable horns (iq-m5-049b, the mead hall): the barge boards run on past the ridge and cross, ending in carved
     heads, on both gables */
  /* a carved dragon's head rising from the ridge end (iq-m5-353, the longhall on docs/art/north/12_buildings.png): neck, head, snout, an eye; u runs along the gable, z up */
  function dragon(){ const Hd = ramp(['#e0aa48', '#b07c2c', '#7c5420'], 1), Ey = col('#1e1410'), W = 17;
    return (lu0, lz, flip) => { const lu = flip ? W - lu0 : lu0, neck = Math.abs(lu - (9 - lz*.25)) < 2.4 - lz*.05 && lz < 11, head = ((lu - 7)/4.6)**2 + ((lz - 13.5)/3)**2 < 1, snout = lu < 6 && lu > 1 && lz > 11 && lz < 14.5 - (6 - lu)*.35;
      if (!(neck || head || snout)) return 0; if (Math.abs(lu - 6.5) < .6 && Math.abs(lz - 14.5) < .6) return Ey; return Hd[lz > 12 ? 0 : lu > 8 ? 2 : 1]; }; }
  function hornsX(x, ym, Zr){ const T = ramp(MX.timber, .95), Hd = ramp(['#d8a040', '#a87428'], 1);
    for (const sg of [-1, 1]){ const y0 = ym - sg*1.05, z0 = Zr - 9, y1 = ym + sg*.62, z1 = Zr + 11;
      face([[x + .03, y0, z0 + 1.4], [x + .03, y1, z1 + 1.4], [x + .03, y1, z1 - 1.4], [x + .03, y0, z0 - 1.4]], () => T[1], .05);
      face([[x + .04, y1 - sg*.05, z1 + 3], [x + .04, y1 + sg*.28, z1 + 1], [x + .04, y1 + sg*.2, z1 - 2], [x + .04, y1 - sg*.12, z1 - 1]], () => Hd[0], .06); } }
  function hornsY(xm, y, Zr){ const T = ramp(MX.timber, 1.05), Hd = ramp(['#e0aa48', '#b07c2c'], 1);
    for (const sg of [-1, 1]){ const x0 = xm - sg*1.05, z0 = Zr - 9, x1 = xm + sg*.62, z1 = Zr + 11;
      face([[x0, y + .03, z0 + 1.4], [x1, y + .03, z1 + 1.4], [x1, y + .03, z1 - 1.4], [x0, y + .03, z0 - 1.4]], () => T[1], .05);
      face([[x1 - sg*.05, y + .04, z1 + 3], [x1 + sg*.28, y + .04, z1 + 1], [x1 + sg*.2, y + .04, z1 - 2], [x1 - sg*.12, y + .04, z1 - 1]], () => Hd[0], .06); } }
  /* the stables' front: a row of stable doors, split in two, the top halves of some open on the dark stalls; a loft door in the gable */
  function stalls(){ const Dw = ramp(['#9a7048', '#84603c', '#6e4e30', '#523822'], 1), Ir = col('#2a2a30'), Dk = col('#1e1a1c'), dw = .74, dh = DOOR.stable, n = Math.max(1, Math.floor((w - .6)/1.5)), s0 = (w - (n - 1)*1.5)/2;
    for (let k = 0; k < n; k++){ const at = s0 + k*1.5; if (sp.doors.some(d => d.side === 'A' && Math.abs(d.at - at) < 1.1)) continue; const a0 = at - dw/2, open = hh(k, 9, sd) < .5;
      if (RAISE){ hole('A', at, 0, dw, Math.min(dh, zt - 1), h); continue; }
      face([[a0, h, dh], [a0 + dw, h, dh], [a0 + dw, h, 0], [a0, h, 0]], (x, y, z) => { const lu = (x - a0)*16; if (lu < 1 || lu > dw*16 - 1 || z > dh - 1.2) return Dw[3]; if (Math.abs(z - 10.5) < .7) return Dw[3];
        if (open && z > 11) return Dk; if (z < 10 && Math.abs((lu - 1) - (z - 1)*(dw*16 - 2)/9) < .9) return Dw[2]; if (Math.abs(z - 6) < .5 || Math.abs(z - 16) < .5) return Ir; return (lu | 0) % 3 === 0 ? Dw[2] : Dw[1]; }, .03); }
    if (sp.ridge === 'x' && !RAISE){ const ym = h/2, a0 = ym - .4, a1 = ym + .4, z0 = hz + 2, z1 = hz + 14, L0 = col('#6e4e30', .8), L1 = col('#84603c', .8); if (z1 < hz + rise - 6) face([[w, h - a0, z1], [w, h - a1, z1], [w, h - a1, z0], [w, h - a0, z0]], (x, y, z) => { const lu = (h - a0 - y)*16; return lu < 1 || lu > 11.8 || z > z1 - 1 ? L0 : (lu | 0) % 3 === 0 ? L0 : L1; }, .03); } }
  /* scaffolding round a building being raised: poles a pace out from the walls, ledgers lashed across at each lift, a
     plank walk at the working height, a ladder up to it. By the stage (iq-m5-198): none while the footings are set out;
     round both seen faces to a lift over the walls as they rise (2) and to the eaves once they are up (3), with a gin
     pole hoisting stone or timber at the near corner; coming down while the roof is slated (4): one face's poles and
     lower lifts left; a new tier on a standing building: one face scaffolded to the eaves */
  function scaffold(){ const Pw = [col('#a08056'), col('#7e6240'), col('#5e472e')], PL = ramp(['#caa676', '#b08c5e', '#8a6a44', '#5e462e'], 1.02), PLb = ramp(['#caa676', '#b08c5e', '#8a6a44', '#5e462e'], .82);
    if (ST === 1) return;
    const sA = !ROOFING && !(RETIER && hh(5, 6, sd + 210) >= .5), sB = !RETIER || !sA, wz = RAISE ? zt : hz;
    const top = Math.min(hz + 8, wz + 14), lifts = []; for (let z = 13; z < wz - 2; z += 13) lifts.push(z); const off = .42;
    if (ROOFING && lifts.length > 1) lifts.length = Math.max(1, lifts.length - 1);      // (the top lift struck first)
    const stick = (x, y, z0, z1) => { quad(x - .05, y + .05, z0, x + .05, y + .05, z1, (xx, yy, z) => (z | 0) % 9 === 0 ? Pw[2] : Pw[0], .02); quad(x + .05, y + .05, z0, x + .05, y - .05, z1, () => Pw[1], .02); };
    const spots = L => { const n = Math.max(1, Math.round((L - .5)/2)), out = []; for (let k = 0; k <= n; k++) out.push(.25 + (L - .5)*k/n); return out; };
    const xs = spots(w), ys = spots(h), ptop = ROOFING ? lifts[lifts.length - 1] + 10 : top;
    if (sA) for (const x of xs) stick(x, h + off, 0, ptop); if (sB) for (const y of ys) stick(w + off, h - y, 0, ptop);
    if (ROOFING && !sA) for (const x of [xs[0], xs[xs.length - 1]]) stick(x, h + off, 0, 6 + (hh(x*7 | 0, 8, sd) * 6 | 0));      // (the other face's poles pulled, their stubs left)
    for (const z of lifts){ if (sA) quad(xs[0], h + off + .06, z, xs[xs.length - 1], h + off + .06, z + 1.5, () => Pw[0], .03); if (sB) quad(w + off + .06, h - ys[0], z, w + off + .06, h - ys[ys.length - 1], z + 1.5, () => Pw[1], .03); }
    if (!lifts.length) return;
    const z = lifts[lifts.length - 1] + 1.5;
    if (sA){ face([[xs[0], h + .04, z], [xs[xs.length - 1], h + .04, z], [xs[xs.length - 1], h + off + .12, z], [xs[0], h + off + .12, z]], (x) => (x*16 | 0) % 14 < 1 ? PL[3] : PL[hh(x*16/14 | 0, 1, sd) < .5 ? 0 : 1], .04);
      quad(xs[0], h + off + .12, z - 1.5, xs[xs.length - 1], h + off + .12, z, () => PL[2], .04); }
    if (sB){ face([[w + .04, h - ys[0], z], [w + .04, h - ys[ys.length - 1], z], [w + off + .12, h - ys[ys.length - 1], z], [w + off + .12, h - ys[0], z]], (x, y) => ((h - y)*16 | 0) % 14 < 1 ? PLb[3] : PLb[hh((h - y)*16/14 | 0, 2, sd) < .5 ? 0 : 1], .04);
      quad(w + off + .12, h - ys[0], z - 1.5, w + off + .12, h - ys[ys.length - 1], z, () => PLb[2], .04); }
    // a ladder up to the walk
    const lz = z + 7;
    if (sA){ const lx = xs.length > 2 ? (xs[1] + xs[2])/2 : (xs[0] + xs[xs.length - 1])/2, ly = h + off + .2;
      for (const rx of [lx - .14, lx + .14]) quad(rx - .03, ly, 0, rx + .03, ly, lz, () => Pw[0], .05);
      quad(lx - .14, ly, 0, lx + .14, ly, lz, (x, y, zz) => (zz | 0) % 4 === 2 ? Pw[1] : 0, .045); }
    else { const ly = ys.length > 2 ? (ys[1] + ys[2])/2 : (ys[0] + ys[ys.length - 1])/2, lx = w + off + .2;
      for (const ry of [ly - .14, ly + .14]) quad(lx, h - ry - .03, 0, lx, h - ry + .03, lz, () => Pw[1], .05);
      quad(lx, h - ly + .14, 0, lx, h - ly - .14, lz, (x, y, zz) => (zz | 0) % 4 === 2 ? Pw[2] : 0, .045); }
    // mortar boards on the walk, a heap of grey mortar on each, a trowel stuck in one
    const Mo = ramp(['#c4c0b6', '#aaa69c', '#8e8a82', '#6e6a64'], 1);
    const board = (x, y) => { box(x - .2, y - .2, x + .2, y + .2, z, z + 1.2, 'planks'); box(x - .1, y - .1, x + .1, y + .1, z + 1.2, z + 3.2, 'stone', {topFn: (xx, yy) => Mo[hh(xx*40 | 0, yy*40 | 0, sd) < .5 ? 0 : 1]}); };
    if (!ROOFING){ if (sA) board(xs[0] + .7, h + .24); if (sB && h > 3) board(w + .24, h - ys[ys.length - 1] + .8); }
    // the gin pole at the near corner: a post lashed to the scaffold, its jib out over the wall, the rope through a block
    // at its head down to a load on its sling, the other end to a windlass at its foot (a stone to the walls; timber once
    // they are up)
    if ((ST === 2 || ST === 3) || RETIER >= 2){ const onA = sA, px = onA ? Math.min(w - .6, xs[0] + .75) : w + off + .3, py = onA ? h + off + .34 : h - Math.min(h - .6, ys[0] + .75), pz = top + 18, Tm = ramp(MX.timber, 1), Rp = col('#b8a070'), Rp2 = col('#8a7450');
      stick(px, py, 0, pz); stick(px + .02, py + .06, 0, pz - 2);
      const jx = onA ? px : w - .5, jy = onA ? h - .5 : py;      // the jib's head over the wall top (on the lit face where it is scaffolded, so it is seen)
      box(Math.min(px, jx) - .04, Math.min(py, jy) - .04, Math.max(px, jx) + .04, Math.max(py, jy) + .04, pz - 3, pz - 1.4, 'timber');
      box(jx - .07, jy - .07, jx + .07, jy + .07, pz - 6, pz - 3, 'iron');      // the block
      const lz0 = Math.max(wz + 4, ST === 3 || RETIER >= 3 ? hz - 6 : wz + 6), lz1 = pz - 6;
      quad(jx - .015, jy + .015, lz0 + 4, jx + .015, jy + .015, lz1, () => Rp, .06);
      if (ST === 3 || RETIER >= 3){ box(jx - .5, jy - .06, jx + .5, jy + .06, lz0 - 1, lz0 + 1.6, 'timber'); }      // a rafter going up
      else box(jx - .16, jy - .12, jx + .16, jy + .12, lz0 - 3, lz0 + 2, sp.wall);      // a dressed block going up
      quad(px - .015, py + .07, 5, px + .015, py + .07, pz - 2, () => Rp2, .06);
      box(px - .25, py + .08, px + .25, py + .3, 3, 6, 'timber'); for (const dx of [-.28, .28]) box(px + dx - .03, py + .08, px + dx + .03, py + .3, 0, 7, 'timber');      // the windlass on its frame
      void Tm; } }
  /* what lies about the plot while it is built (iq-m5-198): string lines and pegs round the footings (1), dressed stone
     stacked on pallets (1-3), a timber stack (1, 3), a lime tub and a mortar board on the ground (2), slates stacked on
     edge and a window frame or two waiting by the wall (4); for a new tier, stone, timber and slates by the door */
  function siteGoods(){ const Mo = ramp(['#c4c0b6', '#aaa69c', '#8e8a82', '#6e6a64'], 1), fdA = (sp.doors || []).filter(d => d.side === 'A').map(d => d.at);
    const clear = (x0, x1) => !fdA.some(a => x1 > a - .85 && x0 < a + .85);
    const lots = []; for (let x = .45; x + .6 < w - .2; x += .78) if (clear(x, x + .6)) lots.push(x);
    const pick = k => lots.length ? lots[(k + (sd >>> 3)) % lots.length] : null, Y0 = h + .52, Y1 = h + .88;
    const stone = x => { if (x == null) return; box(x, Y0, x + .62, Y1, 0, 1.4, 'timber'); for (let k = 0; k < 4; k++){ const bx = x + .04 + (k & 1)*.3, bz = 1.4 + (k >> 1)*5; box(bx, Y0 + .04, bx + .27, Y1 - .04, bz, bz + 5, sp.wall); } };
    const timber = x => { if (x == null) return; for (let k = 0; k < 3; k++){ const by = Y0 + .02 + k*.11; box(x - .1, by, x + .72, by + .09, 0, 1.6 + 0, 'timber'); }
      for (let k = 0; k < 2; k++){ const by = Y0 + .07 + k*.11; box(x - .1, by, x + .72, by + .09, 1.6, 3.2, 'timber'); } };
    const slates = x => { if (x == null) return; box(x, Y0, x + .62, Y1, 0, 1.2, 'timber'); for (let k = 0; k < 5; k++){ const by = Y0 + .03 + k*.065; box(x + .04, by, x + .58, by + .045, 1.2, 8, 'guildslate'); } };
    const tub = x => { if (x == null) return; box(x + .08, Y0 + .02, x + .5, Y1 - .02, 0, 5, 'timber', {topFn: (xx, yy) => Mo[hh(xx*40 | 0, yy*40 | 0, sd + 3) < .5 ? 1 : 2]}); box(x + .5, Y0 + .1, x + .7, Y1 - .1, 0, 1, 'planks', {topFn: () => Mo[0]}); };
    const frame = x => { if (x == null) return; const T = ramp(MX.timber, 1), Gl = col('#6a8aa0'); face([[x, h + .1, 16], [x + .45, h + .1, 16], [x + .45, h + .26, 0], [x, h + .26, 0]], (xx, yy, zz) => { const lu = (xx - x)*16, lz = zz; return lu < 1.2 || lu > 6 || lz < 1.2 || lz > 14.6 || Math.abs(lu - 3.6) < .5 ? T[1] : Gl; }, .05); };
    if (RETIER){ const a = fdA.length ? fdA[0] : w/2, xa = Math.min(w - .8, a + .9), xb = Math.max(.3, a - 1.6); if (xa + .6 < w) stone(xa); if (xb > .2) (RETIER >= 3 ? slates : timber)(xb); return; }
    if (ST === 1){ const Pg = col('#8a6a44'), Ln = col('#e8e0c8');
      for (const [px, py] of [[-.24, h + .24], [w + .24, h + .24], [w + .24, -.2]]) quad(px - .03, py, 0, px + .03, py, 6, () => Pg, .05);
      quad(-.24, h + .24, 3.6, w + .24, h + .24, 4.1, () => Ln, .04); quad(w + .24, h + .24, 3.6, w + .24, -.2, 4.1, () => Ln, .04);
      stone(pick(0)); stone(pick(2)); timber(pick(4)); return; }
    if (ST === 2){ stone(pick(0)); tub(pick(3)); stone(pick(5)); return; }
    if (ST === 3){ timber(pick(1)); stone(pick(4)); return; }
    if (ST === 4){ slates(pick(0)); slates(pick(2)); frame(pick(4)); } }

  // ---------------- snow on the eaves: icicles
  if (sp.snow && sp.kind !== 'tent' && !BURN && !winterOf(sp)){ const Ic = ramp(['#ffffff', '#d4e2f4', '#a8bcd8'], 1);
    if (sp.ridge === 'x' || sp.roof === 'hip') face([[-ox, h + oh, Ze], [w + ox, h + oh, Ze], [w + ox, h + oh, Ze - 7], [-ox, h + oh, Ze - 7]], (x, y, z) => { const u = Math.floor(x*16), l = 2 + Math.floor(hh(u, 1, sd)*6); return Ze - z <= l && hh(u, 2, sd) < .5 ? Ic[Ze - z > l - 1.5 ? 2 : 1] : 0; }, .05);
    if (sp.ridge === 'y' || sp.roof === 'hip') face([[w + oh, h + ox, Ze], [w + oh, -ox, Ze], [w + oh, -ox, Ze - 7], [w + oh, h + ox, Ze - 7]], (x, y, z) => { const u = Math.floor(y*16), l = 2 + Math.floor(hh(u, 3, sd)*6); return Ze - z <= l && hh(u, 4, sd) < .5 ? Ic[Ze - z > l - 1.5 ? 2 : 1] : 0; }, .05); }

  if (CIN && !RAISE) sootWalls();
  if (WX && !RAISE) weatherWalls();
  // ---------------- its condition: burned (a raid's fire), ruined (fallen in), worn (old and weathered)
  let burn = null, scar = null;
  if (ROOFING){ for (const wv of wins) wv.lit = false; chim.length = 0; }      // (iq-m5-198: nobody lives in it yet: no lamp lit, no fire in the hearth)
  if (BURN){ burn = burnWalls(); scar = scarOf(sp, BURN, MX[rmat] || MX.tile); for (const wv of wins) wv.lit = false; if (BURN.lv > 1){ chim.length = 0; ridges.length = 0; } }
  else if (sp.cond){ aged(buf, tb, CW, sp.cond, sd); if (sp.cond === 'ruined'){ for (const wv of wins) wv.lit = false; chim.length = 0; } }      // (a fallen-in roof has no hearth under it: no smoke, iq-m5-062)
  if (sp.season) seasoned(buf, tb, CW, sp.season, sd, sp.roofMat);
  { const W = winterOf(sp); if (W && !BURN && sp.cond !== 'ruined' && !RAISE) snowLying(buf, tb, zb, CW, CH, W, sd, chim.length > 0, sp.kind === 'tent'); }

  /* a burned building's walls, after everything is painted (iq-m5-035): soot rising from the windows and doors the fire
     came out of, in two or three soft-edged bands; the timbers charred, a wooden house's planks burned black above a
     ragged line; plaster fallen in a patch or two to show the lath (or the stone under whitewash); cracks from the
     corners of a few windows. What shows through the roof's hole is darkened: the far slope's underside, the far
     walls' inner faces. Returns where its smoke rises and the floor's pixels that glow with embers for a while */
  function burnWalls(){
    const B = BURN, lv = B.lv, wood = sp.wall === 'planks' || sp.wall === 'logs', stone = sp.wall === 'stone' || sp.wall === 'darkstone', plas = !wood && !stone && sp.kind !== 'tent';
    const patches = [];
    if (plas && lv > 1) for (const side of [1, 2]){ const len = (side === 1 ? w : h)*16;
      for (let k = 0, n = 0; k < 14 && n < lv - 1; k++){ const pu = 6 + hh(side*31 + k, sd, 71)*(len - 12), pz = 8 + hh(side*31 + k, sd, 72)*Math.max(4, hz - 20), ru = 4 + hh(k, sd, 73)*4, rz = 3 + hh(k, sd, 74)*3;
        if (OPEN.some(o => (o.side === 'A' ? 1 : 2) === side && pu + ru + 3 > o.u0 && pu - ru - 3 < o.u1 && pz + rz + 3 > o.z0 && pz - rz - 3 < o.z1 + 10)) continue;
        patches.push({side, pu, pz, ru, rz, ph: hh(k, sd, 75)*6.28}); n++; } }
    const cracks = [];
    for (const o of OPEN) if (o.brk && !o.door && hh(o.u0 | 0, o.z0 | 0, sd + 77) < (lv > 2 ? .6 : .35)){ const left = hh(o.u0 | 0, 1, sd) < .5, dir = left ? -1 : 1; let u = left ? o.u0 - .5 : o.u1 + .5, z = o.z1 + .5; const segs = [];
      for (let k = 0; k < 3; k++){ const du = dir*(1 + hh(k, o.u0 | 0, sd + 78)*2.5), dz = 2 + hh(k, o.z0 | 0, sd + 79)*3; segs.push([u, z, u + du, z + dz]); u += du; z += dz; } cracks.push({side: o.side === 'A' ? 1 : 2, segs}); }
    const plumes = OPEN.filter(o => o.brk).map(o => ({side: o.side === 'A' ? 1 : 2, uc: (o.u0 + o.u1)/2, hw: (o.u1 - o.u0)/2 + 1, z1: o.z1, z0: o.z0, H: (o.door ? 13 : 11) + lv*5 + hh(o.u0 | 0, o.z0 | 0, sd + 80)*6, lean: (hh(o.u0 | 0, 2, sd) - .5)*.5}));
    const LATH = [col('#8e6c4a'), col('#6e5038'), col('#2c2018')], LATHs = [col('#76593c'), col('#5a422e'), col('#241a14')], STn = ramp(MX.stone, 1), STs = ramp(MX.stone, .8);
    const UNDER = [col('#241b16'), col('#1a1411')], INNER = [col('#1a1411'), col('#181210'), col('#28201b')];
    let sx = 0, sy = 0, sn = 0; const emb = [];
    for (let i = 0; i < buf.length; i++){ const c = buf[i]; if (!c) continue; const t = tb[i];
      if (hl[i] === 3){
        if (t === 2){ buf[i] = UNDER[((i / CW) | 0) % 3 ? 0 : 1]; continue; }       // the far slope's underside, its boards charred
        if (t === 1 && ws[i] === 3){ buf[i] = INNER[wz[i] > hz*.45 ? 0 : (sub[i] === 1 ? 1 : 2)]; if (wz[i] < 5) emb.push(i*2); continue; }      // the far walls' inner faces, blackened; ash banked at their foot
        if (t === 6){ const l = (c & 255)*.3 + ((c >> 8) & 255)*.59 + ((c >> 16) & 255)*.11; if (l < 36) emb.push(i*2 + (l < 24 ? 1 : 0)); continue; } }
      if (hl[i] === 2){ sx += i % CW; sy += (i / CW) | 0; sn++; }
      if (t !== 1 || !ws[i] || ws[i] === 3) continue;
      const side = ws[i], u = wu[i], z = wz[i], s0 = sub[i]; let v = c;
      if (s0 === 0) for (const p of patches){ if (p.side !== side) continue; const du = (u - p.pu)/p.ru, dz = (z - p.pz)/p.rz, e = Math.hypot(du, dz) + .16*Math.sin(Math.atan2(dz, du)*3 + p.ph); if (e >= 1) continue;
        if (e > 1 - 1.3/Math.min(p.ru, p.rz)) v = mulc(c, .55);      // the broken edge
        else if (sp.wall === 'whitewash') v = stoneAt(side === 2 ? STs : STn, u, z, 7, 5);
        else { const lz = Math.floor(z) % 3; v = (side === 2 ? LATHs : LATH)[lz === 2 ? 2 : (Math.floor(u/9) & 1)]; }
        break; }
      if (s0 === 1 && lv > 1) v = charOf(v);
      if (wood && lv > 1){ const line = hz*(lv > 2 ? .35 : .6) + Math.sin(u*.21 + B.ph)*4 + (hh(Math.floor(u/5), 9, sd) - .5)*4; if (z > line) v = charOf(v); else if (z > line - 3) v = mulc(v, .6); }
      let lev = 0;
      for (const p of plumes){ if (p.side !== side) continue; const dz = z - p.z1;
        if (dz < -(p.z1 - p.z0) - 1 || dz > p.H) continue;
        let I;
        if (dz < 0){ const du = Math.abs(u - p.uc) - p.hw; I = du < 1.5 && du > -1 ? .35 : 0; }      // a sooty rim round the opening
        else { const f = dz/p.H, hw = p.hw*(1 + f*.9)*(1 - f*f*.6) + 1.5, du = Math.abs(u - p.uc - p.lean*dz); I = (1 - du/hw)*(1 - f*.85)*1.6; }
        if (I > lev) lev = I; }
      if (lv > 1){ const de = hz - z; if (de < 4) lev = Math.max(lev, .7); else if (de < 9) lev = Math.max(lev, .32); }
      if (lev > .06) v = mulc(v, lev > .6 ? .3 : lev > .26 ? .5 : .72);
      else if (lv > 1) v = mulc(v, .92);
      if (s0 === 0) for (const cr of cracks){ if (cr.side !== side) continue; let hit = false;
        for (const [u0, z0, u1, z1] of cr.segs){ const L2 = (u1 - u0)**2 + (z1 - z0)**2, tt = Math.max(0, Math.min(1, ((u - u0)*(u1 - u0) + (z - z0)*(z1 - z0))/L2)); if (Math.hypot(u - u0 - tt*(u1 - u0), z - z0 - tt*(z1 - z0)) < .55){ hit = true; break; } }
        if (hit){ v = mulc(v, .42); break; } }
      buf[i] = v; }
    return {lv, smoke: sn && B.smoke ? [Math.round(sx/sn), Math.round(sy/sn)] : null, at: sn ? [Math.round(sx/sn), Math.round(sy/sn)] : null, emb: emb.length ? Int32Array.from(emb) : null, ph: B.ph};
  }

  // ---------------- out to a canvas; the strips it is cut into, each with the depth of the front-most tile it covers
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const q = cv.getContext('2d'), im = q.createImageData(CW, CH);
  new Uint32Array(im.data.buffer).set(buf); q.putImageData(im, 0, 0);
  const strips = [];
  for (let sx = 0; sx < CW; sx += TW){ let y0 = CH, y1 = -1; for (let x = sx; x < Math.min(CW, sx + TW); x++) for (let y = 0; y < CH; y++) if (buf[y*CW + x]){ if (y < y0) y0 = y; break; }
    for (let x = sx; x < Math.min(CW, sx + TW); x++) for (let y = CH - 1; y >= 0; y--) if (buf[y*CW + x]){ if (y > y1) y1 = y; break; }
    if (y1 < 0) continue;
    // the strip covers u = x - y in [k, k + 1] (tiles); its front-most footprint tile: the most x + y with x - y = k or k + 1
    const k = Math.max(-h, Math.min(w - 1, Math.round((sx + OX)/TW)));
    let best = -1e9; for (const d of [k, k + 1]){ const j = Math.min(h - 1, w - 1 - d); if (j >= Math.max(0, -d)) best = Math.max(best, 2*j + d); }
    strips.push({x: sx, y0, y1: y1 + 1, k: best + 1}); }
  // the lit windows' glass (at night): only what is still glass after everything in front of it was painted
  const glass = []; for (const wv of wins){ if (!wv.lit || wv.stained) continue; for (let i = wv.n0; i < wv.n1; i += 2){ const idx = glassAt[i]; if (buf[idx] === glassAt[i + 1]) glass.push(idx); } }
  // a furnace's glowing pixels still showing (iq-m5-085): blazing in the night layer, flickering by day (view/world.js)
  const hot = []; for (let i = 0; i < hotAt.length; i += 2) if (buf[hotAt[i]] === hotAt[i + 1]) hot.push(hotAt[i], hotAt[i + 1]);
  { const gc = new Set(glass.concat(hot.filter((v, j) => !(j & 1))).map(i => Math.floor((i % CW)/TW))); for (const st of strips) st.g = gc.has(st.x/TW); }      // strips with lit glass (the night layer is drawn only there)
  const winRects = []; for (const wv of wins) if (wv.lit && !wv.stained && wv.n1 > wv.n0){ let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let i = wv.n0; i < wv.n1; i += 2){ const idx = glassAt[i], x = idx % CW, y = (idx / CW) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } winRects.push([x0, y0, x1 - x0 + 1, y1 - y0 + 1]); }
  if (hot.length){ let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let j = 0; j < hot.length; j += 2){ const x = hot[j] % CW, y = (hot[j] / CW) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } winRects.push([x0, y0, x1 - x0 + 1, y1 - y0 + 1]); }      // (the furnace mouth lights up at night like a window, iq-m5-085)
  for (const wv of wins) if (wv.stained){ const pts = wv.side === 'A' ? [P(wv.a0, wv.plane, wv.z0), P(wv.a1, wv.plane, wv.z0 + wv.ht)] : [P(wv.plane, h - wv.a0, wv.z0), P(wv.plane, h - wv.a1, wv.z0 + wv.ht)];
    const x0 = Math.min(pts[0][0], pts[1][0]), x1 = Math.max(pts[0][0], pts[1][0]), y0 = Math.min(pts[0][1], pts[1][1]), y1 = Math.max(pts[0][1], pts[1][1]); winRects.push([Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0), 1]); }
  const rid = ridges.map(([x0, y0, z0, x1, y1, z1]) => [...P(x0, y0, z0), ...P(x1, y1, z1)]);
  /* what throws the building's shadow (depth everywhere, 30 Oct): its body to the eaves, the roof's ridge or apex, its
     towers; points in tiles with their height in px (shadeOf lays them on the ground along the sun) */
  const sv = []; { const tent = sp.kind === 'tent', Zr = hz + rise, ox = tent ? .05 : .16, Ze = hz - (tent ? 0 : 3), F = [[0, 0], [w, 0], [0, h], [w, h]], body = F.map(([x, y]) => [x, y, 0]).concat(F.map(([x, y]) => [x, y, zt]));
    if (!RAISE){ body.push(...[[-ox, -ox], [w + ox, -ox], [-ox, h + ox], [w + ox, h + ox]].map(([x, y]) => [x, y, Ze]));
      if (sp.roof === 'crenel') body.push(...F.map(([x, y]) => [x, y, hz + 6]));
      else if (sp.roof === 'pyramid') body.push([w/2, h/2, Zr]);
      else if (sp.roof === 'hip'){ const r = Math.min(w, h)/2; if (w >= h) body.push([r, h/2, Zr], [w - r, h/2, Zr]); else body.push([w/2, r, Zr], [w/2, h - r, Zr]); }
      else if (sp.ridge === 'x') body.push([-ox, h/2, Zr], [w + ox, h/2, Zr]); else body.push([w/2, -ox, Zr], [w/2, h + ox, Zr]); }
    if (CLOTH){ const C = CLOTH, n = Math.round(C.L*2), at = (a, z0) => C.along ? [[a, 0, z0], [a, h, z0]] : [[0, a, z0], [w, a, z0]];      // (a tent's by slices along its ridge, so the dips between its poles show in it, 447)
      for (let k = 0; k < n; k++){ const S = []; for (const a of [k/n*C.L, (k + 1)/n*C.L]){ const [m0, m1] = C.along ? [a, h/2] : [w/2, a]; S.push(...at(a, 0), ...at(a, Ze - 2), [m0, m1, C.z(m0, m1)]); } sv.push(S); } }
    else sv.push(body);
    const tower = (x0, y0, x1, y1, tz, cap) => { const T = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]; sv.push(T.map(([x, y]) => [x, y, 0]).concat(T.map(([x, y]) => [x, y, tz]), [[(x0 + x1)/2, (y0 + y1)/2, tz + cap]])); };
    if (sp.towers && !RAISE){ const {s, tz, cap} = TU0; for (const [x0, y0] of [[0, 0], [w - s, 0], [0, h - s], [w - s, h - s]]) tower(x0 - .2, y0 - .2, x0 + s + .2, y0 + s + .2, tz, cap); }
    if (sp.tower && !RAISE){ const {s, tz, cap} = TW0, x0 = sp.tower === 'pyramid' ? w - s - .3 : .3, y0 = sp.tower === 'pyramid' ? .3 : h - s; tower(x0, y0, x0 + s, y0 + s, tz, cap); }
    if (sp.cupola && !RAISE) tower(w/2 - .7, h/2 - .7, w/2 + .7, h/2 + .7, Zr + 17, 12); }
  return {cv, ox: OX, oy: OY, cw: CW, ch: CH, strips, glass, hot, furn: FURN, winRects, chim, ridges: rid, px: CW*CH + (scar ? scar.cv.width*scar.cv.height : 0), w, h, hz, rise, burn, scar, sv};
}

/* a round dwelling (the herders' yurts and lavvus, M6.7): its solids from view/northprops.js, painted by the props'
   ray-caster (true round walls and cones, lit, outlined, its own shadow), handed back in a building's shape */
function paintRound(sp){
  const W = winterOf(sp), md = NORTH_BUILD.tentHouse({w: sp.w, h: sp.h, kind: sp.dwell, look: sp.look, chief: sp.chief, seed: sp.seed, snow: !!W && W.q >= 2});
  const B = paintModel(md), R = Math.min(sp.w, sp.h)/2 - .2, cx = sp.w/2, cy = sp.h/2, hz = 18, ring = [];
  for (let k = 0; k < 8; k++){ const a = k/8*Math.PI*2; ring.push([cx + Math.cos(a)*R, cy + Math.sin(a)*R]); }
  const sv = [ring.map(([x, y]) => [x, y, 0]).concat(ring.map(([x, y]) => [x, y, hz]), [[cx, cy, B.hz || 40]])];
  const foot = []; for (let k = 0; k < 16; k++){ const a = k/16*Math.PI*2; foot.push([cx + Math.cos(a)*(R + .15), cy + Math.sin(a)*(R + .15)]); }
  return Object.assign(B, {foot, furn: [], hot: [], ridges: [], w: sp.w, h: sp.h, hz, rise: Math.max(4, (B.hz || 40) - hz), burn: null, scar: null, sv, sh: null}); }

/* a town building as ranges (R10b, view/rangeart.js): its solids painted by the props' ray-caster, handed back in a
   building's shape; its eaves the lowest range's, its shadow from its body to the ridge */
function paintRanged(sp){ const g = paintRangedSteps(sp); let r; while (!(r = g.next()).done); return r.value; }
function rangedModel(sp){ const R = sp.range; return RANGE_BUILD(R.kind, R.land, R.o, sp.w, sp.h, {doors: sp.doors || [], v: R.v, st: R.st, wall: R.wall, base: R.base, roof: R.roof, winter: winterOf(sp), svc: sp.svc, tier: R.tier, retier: sp.retier, livery: R.livery, furn: sp.furn}); }
function* paintRangedSteps(sp){ const md = rangedModel(sp); yield; return rangedFinish(sp, yield* paintModelSteps(md)); }
/* a ranged house's painting, painted here or in the worker (paintStep), made ready to stand in its street */
function rangedFinish(sp, B){ const R = sp.range, w = sp.w, h = sp.h, top = B.hz || 60, hz = Math.min(top - 8, Math.max(RSZ, (R.st || 1)*RSZ));
  const gc = new Set(B.glass.map(i => Math.floor((i % B.cw)/TW))); for (const st of B.strips) st.g = gc.has(st.x/TW);
  const F = [[0, 0], [w, 0], [0, h], [w, h]], sv = [F.map(([x, y]) => [x, y, 0]).concat(F.map(([x, y]) => [x, y, hz]), [[0, h/2, top], [w, h/2, top]])];
  const furn = (B.furnAt || []).map(([x, y, tx, ty]) => ({x: Math.round(x), y: Math.round(y), tx: tx + (tx >= w ? .35 : 0), ty: ty + (ty >= h ? .35 : 0), side: tx >= w ? 'B' : 'A'}));
  return Object.assign(B, {furn, hot: [], ridges: [], w, h, hz, rise: top - hz, burn: null, scar: null, sv, sh: null, px: B.cw*B.ch}); }

/* ------------------------------------------------------------------ fire damage (iq-m5-035) */
/* soot: a colour darkened by k towards a warm black */
/* a colour mixed towards (r, g, b) by k */
function tintc(c, r, g, b, k){ return pack((c & 255)*(1 - k) + r*k, ((c >> 8) & 255)*(1 - k) + g*k, ((c >> 16) & 255)*(1 - k) + b*k); }
function mulc(c, k){ const s = (1 - k)*.5; return pack((c & 255)*k + 24*s, ((c >> 8) & 255)*k + 18*s, ((c >> 16) & 255)*k + 16*s); }
/* charred wood: the same light and shade, the colour burned out of it */
function charOf(c){ const l = (c & 255)*.3 + ((c >> 8) & 255)*.59 + ((c >> 16) & 255)*.11; return pack(l*.5 + 10, l*.42 + 7, l*.38 + 6); }
/* how a building burned, by its own seed: only scorched (a patch of roof, soot over a window or two), holed (the roof
   fallen in over one room, its windows out) or gutted (thatch burned away to the frame, a tiled roof with a great hole,
   every window out, timbers charred); where the hole is (on the slope the street sees, in plan pixels) and its size */
export function burnPlan(sp){
  const sd = sp.seed, r = k => hh(sd, k, 913), w = sp.w, h = sp.h, W = w*16, H = h*16, roll = r(1), lv = sp.burnLv || (roll < .3 ? 1 : roll < .72 ? 2 : 3);
  const along = sp.ridge === 'x' || (sp.roof === 'hip' && w >= h), thatch = sp.roofMat === 'thatch' || sp.roofMat === 'canvas' || sp.kind === 'tent';
  const L = along ? W : H, D = along ? H : W;
  let pa = L*(.3 + r(2)*.4), pd = D/2 + D/2*(lv === 1 ? .8 : .3 + r(3)*.25), ra, rd;
  if (lv === 1){ ra = 5 + r(4)*3; rd = 4 + r(5)*2; }
  else if (lv === 2){ ra = Math.min(L*.2, 22) + 5 + r(4)*4; rd = D*.15 + 4 + r(5)*3; }
  else if (thatch){ ra = L*.6; rd = D*.6; pa = L/2; pd = D/2 + 3; }
  else { ra = Math.min(L*.26, 32) + 5; rd = D*.22 + 5; }
  const hx = along ? pa : pd, hy = along ? pd : pa, sa = (r(9) < .5 ? -1 : 1)*ra*(.45 + r(10)*.3), sdd = (r(11) - .3)*rd*.5, ra2 = ra*(.5 + r(12)*.25), rd2 = rd*(.6 + r(13)*.3);
  return {lv, along, thatch, hx, hy, rx: along ? ra : rd, ry: along ? rd : ra, hx2: hx + (along ? sa : sdd), hy2: hy + (along ? sdd : sa), rx2: along ? ra2 : rd2, ry2: along ? rd2 : ra2, ridgeTo: along ? Math.sign(H/2 - hy) : Math.sign(W/2 - hx), open: lv > 1,
    roff: Math.floor(r(6)*12), ph: r(7)*6.28, smoke: lv === 3 ? r(8) < .8 : lv === 2 ? r(8) < .45 : false};
}
/* the ground round a burned building, drawn under everything: a scorched halo on the cobbles and grass, ash and charred
   timbers fallen at the foot of its walls, tiles slid off its roof, puddles where the bucket line stood. In the
   building's own screen frame (ox, oy from the footprint's top corner) */
function scarOf(sp, B, RM){
  const w = sp.w, h = sp.h, sd = sp.seed, lv = B.lv, m = lv === 1 ? .8 : 1.3, proj = (x, y) => [(x - y)*TW, (x + y)*TH];
  const cs = [[-m, -m], [w + m, -m], [-m, h + m], [w + m, h + m]].map(([x, y]) => proj(x, y));
  const X0 = Math.floor(Math.min(...cs.map(c => c[0]))), X1 = Math.ceil(Math.max(...cs.map(c => c[0]))), Y0 = Math.floor(Math.min(...cs.map(c => c[1]))), Y1 = Math.ceil(Math.max(...cs.map(c => c[1]))) + 3;
  const cw = X1 - X0, ch = Y1 - Y0, out = new Uint32Array(cw*ch), r = k => hh(sd, k, 517);
  const beams = [], puddles = [], bits = [];
  for (let k = 0; k < (lv === 1 ? 1 : lv === 2 ? 2 : 4); k++){ const side = (k + (r(1) < .5 ? 0 : 1)) % 2, p = .3 + r(10 + k)*((side ? h : w) - .6), off = .12 + r(20 + k)*.32, an = (r(30 + k) - .5)*.8 + (side ? Math.PI/2 : 0), ln = .45 + r(40 + k)*.7;
    beams.push([side ? w + off : p, side ? p : h + off, Math.cos(an), Math.sin(an), ln/2]); }
  if (lv > 1) for (let k = 0; k < (lv > 2 ? 2 : 1); k++){ const side = (k + (r(2) < .5 ? 1 : 0)) % 2, p = .4 + r(50 + k)*((side ? h : w) - .8), off = .7 + r(60 + k)*.35;
    puddles.push([side ? w + off : p, side ? p : h + off, side ? .18 + r(70 + k)*.08 : .34 + r(70 + k)*.16, side ? .34 + r(80 + k)*.16 : .18 + r(80 + k)*.08, r(90 + k)*6.28]); }
  if (lv > 1 && !B.thatch){ const side = B.along ? 0 : 1, cx = B.hx/16, cy = B.hy/16;
    for (let k = 0; k < 4 + lv*2; k++){ const p = (side ? cy : cx) + (r(100 + k) - .5)*1.6, off = .06 + r(110 + k)*.42; bits.push([side ? w + off : Math.max(.1, Math.min(w - .1, p)), side ? Math.max(.1, Math.min(h - .1, p)) : h + off]); } }
  const C = (hex, a) => { const [R, G, Bb] = hexRGB(hex); return ((pack(R, G, Bb) & 0xffffff) | (a << 24)) >>> 0; };
  const HALO = [C('#1e1612', 140), C('#1e1612', 76)], ASH = [C('#8c8680', 235), C('#6e6862', 235)], BM = [C('#4e3a2c', 255), C('#241a14', 255), C('#16100c', 255)];
  const PU = [C('#4a6078', 205), C('#6a849e', 215), C('#b6c8da', 200)], TL = [pack(...hexRGB(RM[1])), pack(...hexRGB(RM[3]))];
  const plan = (sx, sy) => { const s = sy/8; return [(s + sx/16)/2, (s - sx/16)/2]; };
  const inBeam = (x, y) => { for (const [bx, by, ux, uy, hl2] of beams){ const px = x - bx, py = y - by, al = px*ux + py*uy; if (al < -hl2 || al > hl2) continue; if (Math.abs(px*uy - py*ux) < .05) return true; } return false; };
  const ph1 = r(3)*6.28, ph2 = r(4)*6.28;
  for (let py = 0; py < ch; py++) for (let px = 0; px < cw; px++){ const sx = px + .5 + X0, sy = py + .5 + Y0, [x, y] = plan(sx, sy);
    let v = 0;
    // a charred timber lying on the ground (its top 2 px above the ground, its side below)
    if (inBeam(...plan(sx, sy + 2))) v = BM[(px + py) % 7 ? 0 : 1];
    else if (inBeam(x, y) || inBeam(...plan(sx, sy + 1))) v = BM[2];
    if (!v && x > 0 && y > 0 && x < w && y < h) continue;          // under the building
    if (!v){ for (const [bx, by] of bits){ const dx = Math.abs(x - bx), dy = Math.abs(y - by); if (dx + dy*1.6 < .07){ v = dx + dy*1.6 > .045 && y > by ? TL[1] : TL[0]; break; } } }
    if (!v) for (const [cx, cy, rx, ry, pp] of puddles){ const dx = (x - cx)/rx, dy = (y - cy)/ry, e = Math.hypot(dx, dy) + .1*Math.sin(Math.atan2(dy, dx)*3 + pp); if (e >= 1) continue;
      v = e > .78 && dx + dy < -.2 ? PU[2] : e < .5 && dx - dy > -.1 && dx - dy < .35 ? PU[1] : PU[0]; break; }
    if (!v){ const dx = Math.max(0, -x, x - w), dy = Math.max(0, -y, y - h), d = Math.hypot(dx, dy), an = Math.atan2(y - h/2, x - w/2);
      if (d < .13 + .06*Math.sin(an*7 + ph1) && lv > 1) v = ASH[vnoise(sx, sy*2, 5, sd + 3) > .55 ? 1 : 0];
      else { const R = m*(.62 + .22*Math.sin(3*an + ph1) + .12*Math.sin(5*an + ph2)); if (d < R*.45) v = HALO[0]; else if (d < R) v = HALO[1]; } }
    if (v) out[py*cw + px] = v; }
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const q = cv.getContext('2d'), im = q.createImageData(cw, ch); new Uint32Array(im.data.buffer).set(out); q.putImageData(im, 0, 0);
  return {cv, ox: X0, oy: Y0};
}
/* the embers in a burned-out house's ashes, glowing for the first hours: the floor's dark ash and fallen joists, seen
   through the roof */
export function emberLayer(B){
  const cv = document.createElement('canvas'); cv.width = B.cw; cv.height = B.ch; const q = cv.getContext('2d'), im = q.createImageData(B.cw, B.ch), u = new Uint32Array(im.data.buffer);
  const C = [pack(132, 44, 20), pack(226, 112, 40)];
  for (const e of B.burn.emb) u[e >> 1] = C[e & 1];
  q.putImageData(im, 0, 0); return cv;
}
export function cachedEmber(B){ if (!B.ember){ B.ember = emberLayer(B); PX += B.px; } return B.ember; }

/* a building's condition laid over its painting (iq-m5-034, src/world/rules.js CONDITIONS): burned roofs are charred
   and holed through to the rafters with embers in the ashes, the walls streaked with soot and the windows black;
   a ruined one has holes and grey, mossy stone; a worn one a weathered roof */
/* smooth noise over the canvas (a few pixels to a cell), so a burned roof falls in in patches, not specks */
const vnoise = (x, y, s, sd) => { const gx = x/s, gy = y/s, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy);
  const a = hh(x0, y0, sd), b = hh(x0 + 1, y0, sd), c = hh(x0, y0 + 1, sd), d = hh(x0 + 1, y0 + 1, sd); return a + (b - a)*u + (c - a)*v + (a - b - c + d)*u*v; };
function aged(buf, tb, CW, cond, sd){
  for (let i = 0; i < buf.length; i++){ const c = buf[i]; if (!c) continue; const t = tb[i], x = i % CW, y = (i / CW) | 0; let r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255; const l = r*.3 + g*.59 + b*.11;
    if (cond === 'burned'){
      if (t === 2){ const n = vnoise(x, y*1.6, 9, sd + 5) + vnoise(x, y, 4, sd + 11)*.25;
        if (n < .42){ const edge = n > .37, rafter = (x + 2*y) % 11 < 1.2 && n > .2; buf[i] = edge && hh(x, y, sd + 6) < .22 ? pack(250, 140 + hh(y, x, sd)*90, 46) : rafter ? pack(62, 44, 32) : pack(20, 15, 14); continue; }      // fallen in: the rafters, embers at the edge
        const k = .3 + vnoise(x, y, 3, sd + 7)*.16; r = l*k + 26; g = l*k*.86 + 20; b = l*k*.8 + 18; }
      else if (t === 3){ buf[i] = (x + y) % 5 ? pack(18, 14, 16) : pack(46, 34, 30); continue; }
      else { const k = .5 + vnoise(x, y*.4, 3, sd + 7)*.32; r *= k; g *= k*.97; b *= k*.95; } }      // soot streaking down the walls
    else if (cond === 'ruined'){
      if (t === 2){ const n = vnoise(x, y*1.6, 9, sd + 8); if (n < .38){ buf[i] = (x + 2*y) % 11 < 1.2 ? pack(92, 74, 56) : pack(30, 26, 28); continue; } r = l*.62 + 26; g = l*.62 + 30; b = l*.6 + 26; }
      else if (t === 3){ buf[i] = pack(26, 22, 26); continue; }
      else { const m = hh(x >> 1, y >> 1, sd + 9); r = l*.7 + 14; g = l*.72 + 16; b = l*.68 + 14; if (m < .1){ r *= .7; g *= .9; b *= .66; } } }
    else if (cond === 'new'){ const k = t === 2 ? 1.1 : 1.06; r = (r - l)*1.15 + l; g = (g - l)*1.15 + l; b = (b - l)*1.15 + l; r *= k; g *= k; b *= k; }      // fresh thatch and timber, clean walls
    else { if (t === 2){ r = r*.86 + l*.14; g = g*.86 + l*.14; b = b*.86 + l*.14; if (hh(x, y, sd + 10) < .05){ r = r*.7; g = g*.86; b = b*.62; } } }
    buf[i] = pack(r, g, b); } }
/* the season on a building (ready for M6): snow lying on the roofs in winter, wet dark roofs in autumn, the lighter
   green of spring moss on old thatch; summer is as painted */
function seasoned(buf, tb, CW, season, sd, roofMat){
  if (season === 'summer' || roofMat === 'snow') return;
  for (let i = 0; i < buf.length; i++){ const c = buf[i]; if (!c || tb[i] !== 2) continue; const x = i % CW, y = (i / CW) | 0; let r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255; const l = r*.3 + g*.59 + b*.11;
    if (season.startsWith('winter')) continue;      // (the snow itself is laid by snowLying, iq-m5-352)
    else if (season === 'autumn'){ r = r*.82 + l*.08; g = g*.8 + l*.08; b = b*.84 + l*.1; }
    else if (season === 'spring' && roofMat === 'thatch' && vnoise(x, y, 3, sd + 22) < .2){ r = r*.7; g = g*.95; b = b*.6; }
    buf[i] = pack(r, g, b); } }

/* ------------------------------------------------------------------ snow lying on a building (M6.7, iq-m5-352; the
   user, 29 Nov: "for snow on buildings it has to look real not just the roof shaded or washed white"). Before, a winter
   roof was one flat white-grey wash with the roof's own colour showing in dark blotches. Now, after everything else
   is painted, in the building's own canvas (so the scene's light, the lamps and the windows still fall on it):
     - the cap has thickness: a crisp lit ridge line, a rounded lit front edge along the eaves that overhangs them by a
       pixel or two (more where the wind has piled a cornice), its underside in blue shade on the wall below
     - it lies unevenly: soft drifts across each plane, deeper by the eaves and banked on the windward (west) side of
       chimneys and walls rising through the roof, thinner on the sun-facing planes where the roof's own covering shows
       through in irregular patches and streaks, never in round blotches; melted round a warm chimney, the roofing dark
       and wet at the melt edge
     - icicles of varied length under the eaves, more on a lived-in house (a lit hearth); snow on the sills, lintels,
       porch tops and ledges that jut from the walls
     - each plane shaded by its own light (the lit slope near white, the far one cool blue), a faint sparkle by day
   How deep by the calendar's month and the country (view/snowlie.js snowBase): a dusting at a long winter's turn, deep
   in Deepwinter, patchy and wet at the thaw (winterOf, seasonTag). View only. */
import { snowBase } from './snowlie.js';
import { SEASON, viewSeason } from '../world/rules.js';
const NORTH_SNOW = new Set(['fells', 'rimefields', 'hoarfast', 'skerry', 'frostspine']);      // (the long winters: the Shatter's and the Deepweald's come with the lowland's, a month or two)
/* the season a building is painted in, with its snow: 'winter<q>' (q 1 a dusting to 4 deep) and 't' at the thaw */
export function seasonTag(season, region, month){ if (season !== 'winter') return season;
  const m = (((month ?? SEASON.month) | 0) % 12 + 12) % 12, reg = region || SEASON.region || 'vellmarch', lv = snowBase(m, reg);
  let q = lv <= 0 ? 1 : lv < .3 ? 2 : lv < .6 ? 3 : 4; const was = viewSeason((m + 11) % 12, reg) === 'winter', next = viewSeason((m + 1) % 12, reg) === 'winter';
  if (!was && NORTH_SNOW.has(reg)) q = Math.min(q, 1);      // (a long winter's first month: a dusting)
  return 'winter' + q + (!next ? 't' : ''); }
/* {q, thaw} for a building's spec, or null: its season's tag, or a place's own lying snow (Hrimgard's, sp.snow) */
export function winterOf(sp){ const s = sp.season; if (s && s.startsWith('winter')){ const q = +s[6] || 3; return {q, thaw: s.endsWith('t')}; }
  return sp.snow || sp.roofMat === 'snow' ? {q: 4, thaw: false} : null; }
const SNOWR = ['#ffffff', '#f1f5fb', '#dfe7f3', '#c4d1e6', '#9eb0cf', '#7c8eb4'].map(h => col(h));
const ICE = [col('#f4faff'), col('#cfe0f2'), col('#9fb8d6')], BAYER = [0, .5, .75, .25];
export const SNOW_LOG = {n: 0}, SNOW_PAL = () => SNOWR.slice();
function snowLying(buf, tb, zb, CW, CH, W, sd, warm, tent){
  const N = CW*CH, q = W.q, thaw = W.thaw; let roofN = 0;
  for (let i = 0; i < N; i++) if (tb[i] === 2 && buf[i]) roofN++;
  if (!roofN) return; SNOW_LOG.n++;
  if (SNOW_LOG.flat){ for (let i = 0; i < N; i++) if (tb[i] === 2 && buf[i]) buf[i] = SNOWR[2]; return; }      // (the check's canary: the old flat wash)
  const isR = i => tb[i] === 2 && buf[i] !== 0, lum = c => (c & 255)*.3 + ((c >> 8) & 255)*.59 + ((c >> 16) & 255)*.11;
  const L0 = new Float32Array(N); for (let i = 0; i < N; i++) if (isR(i)) L0[i] = lum(buf[i]);
  /* each plane's own light: the roof's luminance blurred wide (its tiles, slates and old blotches smoothed away) */
  const LB = new Float32Array(N), M = new Uint8Array(N); for (let i = 0; i < N; i++) M[i] = isR(i) ? 1 : 0;
  { const r = 4, IS = new Float64Array((CW + 1)*(CH + 1)), IC = new Float64Array((CW + 1)*(CH + 1));
    for (let y = 0; y < CH; y++){ let a = 0, b = 0; for (let x = 0; x < CW; x++){ const i = y*CW + x; a += L0[i]; b += M[i]; const k = (y + 1)*(CW + 1) + x + 1; IS[k] = IS[k - CW - 1] + a; IC[k] = IC[k - CW - 1] + b; } }
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++){ const i = y*CW + x; if (!M[i]) continue; const x0 = Math.max(0, x - r), x1 = Math.min(CW, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(CH, y + r + 1);
      const A = (p, X, Y) => p[Y*(CW + 1) + X], c = A(IC, x1, y1) - A(IC, x0, y1) - A(IC, x1, y0) + A(IC, x0, y0); LB[i] = (A(IS, x1, y1) - A(IS, x0, y1) - A(IS, x1, y0) + A(IS, x0, y0))/Math.max(1, c); } }
  let mu = 0; for (let i = 0; i < N; i++) if (M[i]) mu += LB[i]; mu /= roofN; let sp2 = 0; for (let i = 0; i < N; i++) if (M[i]) sp2 += (LB[i] - mu)**2; const sdv = Math.max(10, Math.sqrt(sp2/roofN));
  /* how far each roof pixel is from the roof's edge below (the eave), above (the ridge or the top), to the left and right */
  const dn = new Uint8Array(N), up = new Uint8Array(N), lf = new Uint8Array(N), rt = new Uint8Array(N);
  for (let x = 0; x < CW; x++){ let d = 0; for (let y = CH - 1; y >= 0; y--){ const i = y*CW + x; d = M[i] ? Math.min(250, d + 1) : 0; dn[i] = d; } d = 0; for (let y = 0; y < CH; y++){ const i = y*CW + x; d = M[i] ? Math.min(250, d + 1) : 0; up[i] = d; } }
  for (let y = 0; y < CH; y++){ let d = 0; for (let x = 0; x < CW; x++){ const i = y*CW + x; d = M[i] ? Math.min(250, d + 1) : 0; lf[i] = d; } d = 0; for (let x = CW - 1; x >= 0; x--){ const i = y*CW + x; d = M[i] ? Math.min(250, d + 1) : 0; rt[i] = d; } }
  /* the chimneys and the walls that rise through the roof: snow drifts on their windward (west, left) side, melts on
     the lee side of a warm chimney */
  const obst = []; { const seen = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (tb[i] === 4 && !seen[i]){ let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; const st = [i]; seen[i] = 1;
      while (st.length){ const j = st.pop(), x = j % CW, y = (j/CW) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (const k of [j - 1, j + 1, j - CW, j + CW]) if (k >= 0 && k < N && !seen[k] && tb[k] === 4){ seen[k] = 1; st.push(k); } }
      obst.push({x0, x1, y0, y1}); } }
  const thr = [0, 0, .28, .14, .05][q] + (thaw ? .16 : 0), out = new Uint32Array(buf);
  for (let i = 0; i < N; i++){ if (!M[i]) continue; const x = i % CW, y = (i/CW) | 0;
    const k = Math.max(-1, Math.min(1, (LB[i] - mu)/(1.6*sdv))), ridge = up[i] === 1, eave = dn[i];
    let cover = vnoise(x*.8, y*1.7, 38, sd + 301)*.75 + vnoise(x*.9, y*1.5, 12, sd + 302)*.17 + vnoise(x, y*1.5, 4, sd + 303)*.08;      // where it lies thick or thin: broad, longer along the courses than up the slope (never small blotches)
    cover += Math.min(.22, .5/Math.max(1, eave)) - Math.max(0, k)*(thaw ? .22 : .12);      // deeper at the eaves, thinner on the sun's side
    let drift = 0, melt = 0;
    for (const o of obst){ if (y > o.y1 + 4 || y < o.y0 - 2) continue;
      if (x < o.x0 && o.x0 - x <= 4) drift = Math.max(drift, 1 - (o.x0 - x)/5);
      if (warm && x >= o.x0 - 1 && x <= o.x1 + 3 && y >= o.y1 - 1 && y <= o.y1 + 3 + (q < 3 ? 1 : 0)) melt = Math.max(melt, 1 - Math.max(0, x - o.x1)/4); }
    if (!drift){ for (let d = 1; d <= 3; d++){ const j = i + d; if (x + d < CW && tb[j] === 1 && zb[j] > zb[i] + .02){ drift = 1 - d/4; break; } } }      // a wall rising through the roof to the east: banked against it
    cover += drift*.6;
    const bare = !ridge && eave > 2 && (melt > .3 || (q >= 2 && cover < thr));
    if (bare){      /* the roof's own covering showing, wet and darker; streaks of snow left in its courses; the melt's wet edge */
      const c = buf[i], wet = melt > .3 ? .62 : thaw ? .74 : .84, streak = !melt && (y + (x >> 1)) % 4 === 0 && hh(x >> 2, y, sd + 305) < .55;
      if (streak && q >= 2) { out[i] = SNOWR[3]; continue; }
      const rim = !melt && cover > thr - .06, r0 = (c & 255)*wet, g0 = ((c >> 8) & 255)*wet, b0 = ((c >> 16) & 255)*(wet + .06), S2 = SNOWR[thaw ? 3 : 2], f = rim ? (hh(x, y, sd + 323) < .5 ? .7 : .45) : 0;      // the thin rim where it gives out: slushy, the covering through it
      out[i] = pack(r0*(1 - f) + (S2 & 255)*f, g0*(1 - f) + ((S2 >> 8) & 255)*f, b0*(1 - f) + ((S2 >> 16) & 255)*f); continue; }
    if (q === 1 && !ridge && eave > 1){      /* a dusting: the covering through it, the snow caught in its courses and on the high places */
      const c = buf[i], f = hh(x, y, sd + 307) < .2 + cover*.3 ? .78 : .38, s = SNOWR[k > .2 ? 1 : 2];
      out[i] = pack((c & 255)*(1 - f) + (s & 255)*f, ((c >> 8) & 255)*(1 - f) + ((s >> 8) & 255)*f, ((c >> 16) & 255)*(1 - f) + ((s >> 16) & 255)*f); continue; }
    /* the plane's own light (the lit slope near white, the far one blue-grey), then broad soft swells of drift across
       it, laid on the snow's ramp with a 2x2 ordered dither where one tone gives way to the next (never blobs) */
    let v = 1.1 - k*1.7 + (vnoise(x*.7, y*1.5, 16, sd + 309) - .5)*1.35 + (vnoise(x, y*1.3, 6, sd + 319) - .5)*.4 - drift*.5 + (thaw && cover < thr + .1 ? .9 : 0);
    if (eave <= 3 && eave >= 2) v -= .5; else if (eave === 1) v += 1.1;      // the rounded front edge: lit along its top, rolling under
    if (ridge) v -= .9;      // the crisp ridge
    if ((lf[i] === 1 || rt[i] === 1) && eave > 1) v -= .45;      // the lip along a verge
    let t = Math.floor(v + BAYER[(y & 1)*2 + (x & 1)]); t = Math.max(0, Math.min(5, t));
    if (t <= 1 && !thaw && hh(x, y, sd + 311) < .01) t = 0;      // a faint sparkle
    out[i] = SNOWR[t]; }
  /* over the eaves: the cap rolling over by a pixel or two (a cornice where the wind piled it), its underside in blue
     shade on the wall below, icicles hanging from it */
  if (q >= 2) for (let x = 0; x < CW; x++) for (let y = 1; y < CH - 1; y++){ const i = y*CW + x; if (!M[i - CW] || M[i]) continue;
    const a = i - CW, run = up[a]; if (run < 3) continue;      // (the foot of a slope, not the foot of a sliver)
    if (out[a] !== SNOWR[0] && out[a] !== SNOWR[1] && out[a] !== SNOWR[2] && out[a] !== SNOWR[3] && out[a] !== SNOWR[4] && out[a] !== SNOWR[5]) continue;      // (bare there)
    const over = (thaw ? 0 : 1) + (q >= 3 && vnoise(x, 0, 6, sd + 313) > .62 ? 1 : 0);      // the cornice
    let yy = y; for (let o = 0; o < over && yy < CH; o++, yy++){ const j = yy*CW + x; out[j] = SNOWR[o === over - 1 ? 3 : 2]; tb[j] = 2; zb[j] = Math.max(zb[j], zb[a]); }
    const sh = yy*CW + x; if (yy < CH && out[sh] && tb[sh] === 1){ const c = out[sh]; out[sh] = pack((c & 255)*.62, ((c >> 8) & 255)*.68, ((c >> 16) & 255)*.82 + 18); }      // the cap's shadow under it
    if (!tent && hh(x, y, sd + 315) < (warm ? .3 : .14) + (thaw ? .15 : 0)){ const len = 1 + Math.floor(hh(x, y, sd + 317)*(warm ? 6 : 3.5));      // icicles, longer under a warm roof
      for (let d = 0; d < len && yy + d < CH; d++){ const j = (yy + d)*CW + x; out[j] = ICE[d === len - 1 ? 2 : d ? 1 : 0]; if (!buf[j]){ tb[j] = 2; zb[j] = zb[a]; } } } }
  /* the ledges that jut from the walls (sills, lintels, a porch's top, a string course): a line of snow on top */
  if (q >= 2 && !thaw) for (let i = CW; i < N; i++){ if (tb[i] !== 1 || !buf[i]) continue; const a = i - CW; if (tb[a] === 2 || !buf[a] || tb[a] === 3) continue;
    if (zb[i] - zb[a] > .1 && zb[i] - zb[a] < 3) out[i] = SNOWR[(i % CW + ((i/CW) | 0)) % 5 ? 1 : 2]; }
  buf.set(out); }

/* the night layer: the lit windows' glass, warm */
export function nightLayer(B, shut){
  const cv = document.createElement('canvas'); cv.width = B.cw; cv.height = B.ch; const q = cv.getContext('2d'), im = q.createImageData(B.cw, B.ch), u = new Uint32Array(im.data.buffer);
  const C = shut ? [pack(27, 34, 50), pack(22, 28, 43), pack(33, 42, 60)] : [pack(255, 214, 130), pack(255, 196, 104), pack(255, 228, 160)];      // (a house shut up for the night: dark panes with a little sky in them, never the day's pale glass)
  for (const i of B.glass){ const x = i % B.cw, y = (i / B.cw) | 0; u[i] = C[shut ? ((x + y) >> 2) % 5 === 0 ? 2 : (x + y >> 1) & 1 : (x + y*3) % 7 === 0 ? 2 : (y & 1)]; }
  if (B.hot && !shut) for (let j = 0; j < B.hot.length; j += 2){ const c = B.hot[j + 1]; u[B.hot[j]] = pack((c & 255)*1.1 + 12, ((c >> 8) & 255)*1.08 + 8, ((c >> 16) & 255)*1.05); }      // a furnace mouth blazing in the dark (iq-m5-085)
  q.putImageData(im, 0, 0); return cv;
}

/* ------------------------------------------------------------------ the cache: painted when first seen, the least
   recently drawn dropped when the painted pixels pass the budget (about 6 million: some 24 MB) */
const CACHE = new Map(); let PX = 0; const BUDGET = 8e6;      // (433: six held a grown Guild Quarter by night and nothing of the next town painted ahead)
/* a painting let go has its canvases emptied a few seconds later (iq-m5-406): let go it waited for the garbage collector,
   which on a long watch left some three hundred of them (twenty million pixels) alive while the cache held eighty; on the
   phone it is canvas memory that runs out and closes the page. A few seconds' grace: a frame already holding it draws it */
const DYING = []; export const LETGO = globalThis.__IQ_BLETGO = {on: true, after: 3, n: 0};
const empty = c => { if (c && c.width && !c.close) { c.width = 0; c.height = 0; } };      // (a picture with no context, gfx/picture.js, is let go as it is: its pixels go with it, and a list still holding it can still draw it)
function letGo(B){ if (LETGO.on) DYING.push([B, LRU_CLOCK.t]); }
function sweepGone(){ const t = LRU_CLOCK.t; while (DYING.length && t - DYING[0][1] >= LETGO.after){ const [B] = DYING.shift(); empty(B.cv); empty(B.night); empty(B.shut); empty(B.ember); if (B.sh) empty(B.sh.cv); if (B._shade) empty(B._shade.cv); LETGO.n++; } }
export function painted(key, sp){
  let B = CACHE.get(key);
  if (B){ CACHE.delete(key); CACHE.set(key, B); B._t = LRU_CLOCK.t; return B; }
  const t0 = PAINT_COST.on ? performance.now() : 0; B = paint(sp); if (PAINT_COST.on){ const d = performance.now() - t0; PAINT_COST.ms += d; if (d > PAINT_COST.big[1]) PAINT_COST.big = [key, d]; } return keep(key, B); }
export function keep(key, B){ B._t = LRU_CLOCK.t; CACHE.set(key, B); PX += B.px;
  for (const [k, v] of CACHE){ if (PX <= BUDGET || lruFresh(v._t)) break; if (k === key) continue; CACHE.delete(k); PX -= v.px + (v.night ? v.px : 0) + (v.shut ? v.px : 0) + (v.ember ? v.px : 0); letGo(v); }
  sweepGone(); return B;
}
export function cachedNight(B, shut){ const k = shut ? 'shut' : 'night'; if (!B[k]){ B[k] = nightLayer(B, shut); PX += B.px; } return B[k]; }
export const isPainted = key => CACHE.has(key);
/* a building in ranges (R10b) painted a slice at a time (the user, 1 Dec: no frame over budget when a town opens or
   pans): paintStep goes on with its painting until the clock passes `until` and says true once it is in the cache;
   meanwhile the view draws the old box art as its stand-in (standIn) and eases it out. RANGE_SPREAD.on false: all at once.
   PAINT_COST: the milliseconds spent painting, for tools/paint10b.cjs */
export const RANGE_SPREAD = {on: true, ease: .35}, PAINT_COST = {on: false, ms: 0, big: ['', 0]};
const JOBS = new Map();
/* a house painted in the worker (view/paintworker.js, iq-m5-405): a few at a time, its model sent and its pixels back;
   one that fails or is not back within ms is painted here as before, and the worker given up after a few such (a phone
   that closes it). Tools read the counts and may turn it off */
export const PAINT_WORKER = globalThis.__IQ_PAINTWORKER = {on: true, broken: false, max: 4, ms: 8000, sent: 0, back: 0, failed: 0, here: 0};
let PW = null, PWN = 0; const WJ = new Map(), WFAIL = new Set(), WBYID = new Map();
function workerOf(){ if (PW || PAINT_WORKER.broken || !PAINT_WORKER.on || typeof Worker === 'undefined' || typeof document === 'undefined') return PW && !PAINT_WORKER.broken && PAINT_WORKER.on ? PW : null;
  try { PW = new Worker(new URL('./paintworker.js', import.meta.url), {type: 'module'}); }
  catch (e){ PAINT_WORKER.broken = true; return null; }
  PW.onmessage = ev => { const m = ev.data; if (m.ready) return; const key = WBYID.get(m.id); WBYID.delete(m.id); const w = key && WJ.get(key); if (!w || w.id !== m.id) return;
    if (m.err){ w.state = 'err'; PAINT_WORKER.failed++; } else { w.state = 'back'; w.P = m.P; PAINT_WORKER.back++; } };
  PW.onerror = () => giveUp();
  return PW; }
function giveUp(){ PAINT_WORKER.broken = true; for (const w of WJ.values()) if (w.state === 'sent') w.state = 'err'; try { if (PW) PW.terminate(); } catch (e) {} }
function inFlight(){ let n = 0; const t = performance.now(); for (const w of WJ.values()) if (w.state === 'sent'){ if (t - w.t > PAINT_WORKER.ms){ w.state = 'err'; PAINT_WORKER.failed++; if (PAINT_WORKER.failed >= 3) giveUp(); } else n++; } return n; }
/* the worker's part of paintStep: true painted, false waiting on the worker, null painted here instead */
function byWorker(key, sp){ if (JOBS.has(key) || WFAIL.has(key)) return null; let w = WJ.get(key);
  if (!w){ const W = workerOf(); if (!W) return null; if (inFlight() >= PAINT_WORKER.max) return false;
    let md; try { md = rangedModel(sp); } catch (e){ WFAIL.add(key); return null; }
    const id = ++PWN; notePaint();
    try { W.postMessage({id, md, shade: {on: SHADE.on, sun: SHADE.sun, ao: SHADE.ao, foot: SHADE.foot, rgb: SHADE.rgb}}); } catch (e){ WFAIL.add(key); return null; }      // (a model that cannot be sent: painted here)
    WJ.set(key, {id, state: 'sent', t: performance.now()}); WBYID.set(id, key); PAINT_WORKER.sent++; return false; }
  if (w.state === 'sent') return false;
  WJ.delete(key); if (w.state === 'err'){ WFAIL.add(key); if (WFAIL.size > 512) WFAIL.clear(); return null; }
  keep(key, rangedFinish(sp, modelFinish(w.P))); return true; }
export function paintStep(key, sp, until){ if (CACHE.has(key)) return true;
  if (!sp.range || sp.round || !RANGE_SPREAD.on){ painted(key, sp); return true; }
  { const r = byWorker(key, sp); if (r !== null) return r; PAINT_WORKER.here++; }
  let j = JOBS.get(key); if (!j) JOBS.set(key, j = paintRangedSteps(sp));
  const t0 = performance.now();
  try { for (;;){ if (performance.now() >= until) return false; const r = j.next(); if (r.done){ JOBS.delete(key); if (!r.value) return false; keep(key, r.value); return true; } if (performance.now() >= until) return false; } }
  catch (e) { JOBS.delete(key); return false; }      /* (a painting that failed, a phone short of memory for canvases: begun again on a later frame, never a dead job that stands in for good, iq-m5-404) */
  finally { if (PAINT_COST.on){ const d = performance.now() - t0; PAINT_COST.ms += d; if (d > PAINT_COST.big[1]) PAINT_COST.big = ['step:' + key, d]; } } }
export function standIn(key, sp){ const k = key + ':stand'; let B = CACHE.get(k); if (B){ CACHE.delete(k); CACHE.set(k, B); B._t = LRU_CLOCK.t; return B; } return keep(k, blockArt(sp)); }
/* the stand-in itself: its walls and plain ridged roofs drawn flat in its own stuff's tones (a millisecond or two, never
   the ray-caster), in a building's shape so the view draws it as any other */
function blockArt(sp){ const R = sp.range, C = Object.assign({}, RCOUNTRY[R.land] || RCOUNTRY.heart), w = sp.w, h = sp.h; for (const k of ['wall', 'roof']) if (R[k]) C[k] = R[k];
  const H = Math.max(1, R.st || 1)*RSZ, ax = w >= h ? 'x' : 'y', across = ax === 'x' ? h : w, n = Math.max(1, Math.ceil(across/5)), rise = Math.round(across/n/2*19.6*1.2);
  const OX = -h*TW - 2, OY = -(H + rise) - 2, CW = (w + h)*TW + 4, CH = (w + h)*TH + H + rise + 4, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
  const q = cv.getContext('2d'), P = (x, y, z) => [(x - y)*TW - OX, (x + y)*TH - z - OY], poly = (pts, c) => { q.fillStyle = c; q.beginPath(); pts.forEach((p, i) => { const [u, v] = P(...p); i ? q.lineTo(u, v) : q.moveTo(u, v); }); q.closePath(); q.fill(); };
  poly([[0, h, 0], [w, h, 0], [w, h, H], [0, h, H]], matRGB(C.wall, 1)); poly([[w, 0, 0], [w, h, 0], [w, h, H], [w, 0, H]], matRGB(C.wall, 2));
  for (let i = 0; i < n; i++){ const a = across*i/n, b = across*(i + 1)/n, m = (a + b)/2, T = H + rise;
    if (ax === 'x'){ poly([[0, a, H], [w, a, H], [w, m, T], [0, m, T]], matRGB(C.roof, 2)); poly([[0, m, T], [w, m, T], [w, b, H], [0, b, H]], matRGB(C.roof, 1)); poly([[w, a, H], [w, b, H], [w, m, T]], matRGB(C.wall, 2)); }
    else { poly([[a, 0, H], [a, h, H], [m, h, T], [m, 0, T]], matRGB(C.roof, 1)); poly([[m, 0, T], [m, h, T], [b, h, H], [b, 0, H]], matRGB(C.roof, 2)); poly([[a, h, H], [b, h, H], [m, h, T]], matRGB(C.wall, 1)); } }
  const strips = []; for (let sx = 0; sx < CW; sx += TW) strips.push({x: sx, y0: 0, y1: CH, k: stripKey(w, h, Math.round((sx + OX)/TW))});
  const F = [[0, 0], [w, 0], [0, h], [w, h]], sv = [F.map(([x, y]) => [x, y, 0]).concat(F.map(([x, y]) => [x, y, H]))];
  return {cv, ox: OX, oy: OY, cw: CW, ch: CH, strips, sh: null, glass: [], winRects: [], chim: [], jets: [], ridges: [], furn: [], hot: [], px: CW*CH, w, h, hz: H, rise, sv, burn: null, scar: null, obj: true}; }
export const spreads = sp => !!(sp.range && !sp.round && RANGE_SPREAD.on);
/* buildings not drawn in the last `age` seconds let go (view/memtrim.js, iq-m5-325); the pixels freed */
export function trimPainted(age){ const before = LRU_CLOCK.t - age; let px = 0;
  for (const [k, v] of CACHE){ if ((v._t ?? -1e9) >= before) break; CACHE.delete(k); const n = v.px + (v.night ? v.px : 0) + (v.ember ? v.px : 0); PX -= n; px += n; letGo(v); }
  sweepGone(); return px; }
export const paintedStats = () => ({n: CACHE.size, px: PX, budget: BUDGET});

/* ------------------------------------------------------------------ the building's shadow on the ground */
/* depth everywhere (30 Oct, the user: "very painted on and no sense of depth"): each building's own soft shadow, cast
   along the sun (src/gfx/shade.js SUN) from its body, roof and towers, and a contact shadow along its foot where the
   walls meet the ground; laid at half size (it is soft) and kept with the building's painting.
   Returns {cv, ox, oy, k}: drawn at the footprint's top corner + (ox, oy), scaled up k times */
let SID = 0;
export function shadeOf(B){ if (B._shade !== undefined) return B._shade; B._shade = null; if (!B.sv || typeof document === 'undefined') return null;
  const k = 2, gp = ([x, y, z]) => { const gx = x + z*SUN.x, gy = y + z*SUN.y; return [(gx - gy)*TW, (gx + gy)*TH]; };
  const hulls = B.sv.map(v => hull(v.map(gp))), w = B.w, h = B.h, e = .2, foot = (B.foot || [[-e, -e], [w + e, -e], [w + e, h + e], [-e, h + e]]).map(([x, y]) => gp([x, y, 0]));      /* (a round tent's own round foot, iq-m5-352) */
  let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9; for (const H of hulls.concat([foot])) for (const [x, y] of H){ if (x < X0) X0 = x; if (y < Y0) Y0 = y; if (x > X1) X1 = x; if (y > Y1) Y1 = y; }
  const pad = 8; X0 = Math.floor(X0) - pad; Y0 = Math.floor(Y0) - pad; X1 = Math.ceil(X1) + pad; Y1 = Math.ceil(Y1) + pad;
  const fw = Math.ceil((X1 - X0)/k), fh = Math.ceil((Y1 - Y0)/k), sun = new Float32Array(fw*fh), ao = new Float32Array(fw*fh), at = H => H.map(([x, y]) => [(x - X0)/k, (y - Y0)/k]);
  for (const H of hulls) fillPoly(sun, fw, fh, at(H), 1);
  fillPoly(ao, fw, fh, at(foot), 1);
  blurA(sun, fw, fh, 2, 2); blurA(ao, fw, fh, 2, 2);
  const im = shadeImage(sun, ao, fw, fh, .48, .58), cv = im && picture(im); B._shade = cv ? {cv, ox: X0, oy: Y0, k, id: ++SID} : null; return B._shade; }
