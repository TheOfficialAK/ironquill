/* Street furniture and yard things drawn in 3D (iq-m5-019): fountains, market crosses, statues, wells, troughs, the
   pillory and the gallows, carts, haywains and wagons (wheels in perspective, horses in harness when they move), the
   docks' cranes, dovecotes, beehives, kennels, privies and sheds, hedges, low walls and the lychgate, headstones and
   yews, fruit trees, wall towers and a windmill; inside, a baker's oven and bread racks, a tailor's dress forms and
   cloth, a spa's pools. Each is a handful of solids (boxes and slabs as planes, cylinders and cones, rods at any angle,
   ellipsoids) ray-cast once into its own small canvas, lit from the same side as the buildings (view/buildart.js) with
   a pixel-art ramp, outlined, with its own soft shadow on the ground; then cached by kind and variant. The ground's
   own art (vegetable rows, crops, flower beds, gravel) is painted the same way into flat decals. Since iq-m5-029 more
   kinds: oaks, birches, willows, poplars and cypresses, autumn and blossom trees, firs (snowy or not); striped market
   stalls with their goods, signposts, milestones, pumps, notice boards, rain barrels, planters and pots, barrows, inn
   signs, wayside shrines, stone benches, lamp posts, hitching rails (a horse tied up), tents and pavilions; and the
   guild's gear: weapon racks, armour stands, archery targets, training dummies, banner poles, the sparring ring's
   ropes, firewood, an anvil, a grindstone and long tables. Cosmetic only. */
import { boundProps } from './bounds.js';
import { hedgeProps } from './hedgeart.js';
import { hashSeed } from '../sim/rng.js';
import { northProps } from './northprops.js';
import { moreProps } from './more/index.js';      /* (twice the art, 15 Dec) */
import { longProps } from './longprops.js';
import { gateProps } from './gateart.js';
import { doorProps } from './doorart.js';      // the dungeons' doorways and the vault's chest (world growth 3)
import { estateGateProps } from './estategate.js';      /* the guild estate's stone gate by rank (12 Dec) */
import { trapProps } from './trapart.js';
import { dunProps } from './dunlong.js';
import { rangeModels } from './rangeart.js';      /* (R10b: a town building's ranges, view/buildart.js paintRanged) */      /* (the dungeons' pieces made whole, R1-B and R1-E) */      /* (traps as mechanisms, R1-C) */      /* (a barrier as one gate across its passage, R1-D) */      /* (furniture that spans cells, U9 in R1) */      /* (the north's own props, M6.7) */
import { footOf, modelOf, rotOf, lookOf } from '../world/catalogue.js';
import { PixelLru } from '../gfx/lru.js';
import { picture, pixPicture } from '../gfx/picture.js';
import { stripKey, segRects, segN } from './steady.js';      // a strip's depth, shared with the depth check (iq-m5-341)
import { stallDecode } from '../world/identity.js';      // a place's own stalls: cloth, shape, goods (iq-m5-269)
import { SHADE, blurA, shadeCanvas, shadeImage } from '../gfx/shade.js';
import { TROPHY_MAT } from './trophyart.js';
import { TROPHY_MODELS } from './trophy3d.js';      // the trophies as models (iq-m5-337b), looked up when built      // the trophies' own ramps, for their models (iq-m5-337b)

const TW = 16, TH = 8, K = 19.6;                  // K: a tile's length in z pixels, so round things stay round
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const pack = (r, g, b, a) => (((a == null ? 255 : a) << 24) | (Math.max(0, Math.min(255, b | 0)) << 16) | (Math.max(0, Math.min(255, g | 0)) << 8) | Math.max(0, Math.min(255, r | 0))) >>> 0;
const NLT = {noLine: true};
const hh = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul((c | 0) + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* ------------------------------------------------------------------ materials: five tones, light to dark, and a texture */
const R5 = (...h) => h.map(hexRGB);
export const matRGB = (m, i) => { const c = (MAT[m] || MAT.stone).r[i]; return `rgb(${c[0]},${c[1]},${c[2]})`; };      /* (a material's tone for flat drawing: R10b's stand-ins, view/buildart.js blockArt) */
const MAT = {
  stone: {r: R5('#e2d8c2', '#cdc0a6', '#b2a68c', '#938770', '#6e6452'), tex: 'block'}, pale: {r: R5('#f2ecde', '#e0d8c6', '#c8bea8', '#a89e88', '#80786a'), tex: 'block'},
  marble: {r: R5('#ffffff', '#eeeef2', '#d8d8e2', '#b4b4c4', '#868698')}, dark: {r: R5('#9a94a0', '#837d8b', '#6e6878', '#585262', '#3c3644'), tex: 'block'},
  bronze: {r: R5('#a8d8bc', '#7cbc9c', '#5c9a7e', '#457a62', '#2e5444')}, gold: {r: R5('#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14')},
  wood: {r: R5('#c49a6a', '#a87e50', '#8a643c', '#6c4c2c', '#46301a'), tex: 'grain'}, oak: {r: R5('#a8805a', '#8c6644', '#704e32', '#563a24', '#36240e'), tex: 'grain'},
  scrub: {r: R5('#e8cc9c', '#d2b07c', '#b08c5a', '#886640', '#583e24'), tex: 'grain'},      // a table's boards scrubbed pale with sand every day (437)
  grey: {r: R5('#c8c0b4', '#ada69a', '#918a80', '#757068', '#524e48'), tex: 'grain'}, iron: {r: R5('#a4a8b4', '#7c808c', '#5c606c', '#444852', '#2a2c34')},
  water: {r: R5('#c8eaff', '#7cc0ec', '#4c98d0', '#3a78b0', '#2a5a8c'), tex: 'water'}, dwater: {r: R5('#6a8ab0', '#4a6a90', '#3a5678', '#2c4460', '#1e3048')},
  hay: {r: R5('#f4dc8a', '#e2c26a', '#c8a44e', '#a6843a', '#7c6028'), tex: 'straw'}, straw: {r: R5('#e8c87a', '#d4ae5c', '#b89244', '#957234', '#6c5024'), tex: 'bands'},
  canvas: {r: R5('#fbf6e8', '#efe6cc', '#ddd0b0', '#c2b28e', '#988a6a')}, deskleather: {r: R5('#5e8a5a', '#4a7248', '#3a5c3a', '#2c482e', '#1e3222')}, burlap: {r: R5('#e0c896', '#ccb07c', '#b09462', '#8c744a', '#5e4c32'), tex: 'weave'}, sackcloth: {r: R5('#eee0c0', '#dccaa2', '#c2ae84', '#9c8a64', '#6c5e44'), tex: 'weave'}, tarcloth: {r: R5('#5a524a', '#443e38', '#34302c', '#262320', '#181614'), tex: 'weave'}, thatch: {r: R5('#e4c87e', '#ccac62', '#b4944e', '#94763c', '#6c5428'), tex: 'straw'},
  tile: {r: R5('#e08a66', '#c86c4e', '#ac563c', '#8c442e', '#62301e'), tex: 'tiles'}, slate: {r: R5('#98a2b6', '#7a8498', '#646e84', '#505870', '#363c50'), tex: 'tiles'},
  leaf: {r: R5('#9cd070', '#74b04e', '#56903a', '#3e722c', '#284e1e'), tex: 'leaf'}, yew: {r: R5('#5e9a5a', '#447e46', '#326436', '#244c2a', '#16341c'), tex: 'leaf'},
  hedge: {r: R5('#86c064', '#64a048', '#4c8238', '#38662a', '#244a1c'), tex: 'leaf'}, blossom: {r: R5('#ffffff', '#fbe4ee', '#f2c4d8', '#d89ab4', '#a86a88'), tex: 'leaf'},
  sootthatch: {r: R5('#a8957a', '#8d7a62', '#72624e', '#584a3c', '#3a3028'), tex: 'bands'},      // (thatch under years of the soot town's smoke, world growth 4)
  turf: {r: R5('#7aa85a', '#62904a', '#4e783c', '#3e602e', '#2c4420'), tex: 'leaf'}, earth: {r: R5('#a88a64', '#8e704e', '#76593c', '#5c442c', '#3e2c1c'), tex: 'soil'}, grass: {r: R5('#a8d47c', '#86b85c', '#6a9a46', '#527a36', '#3a5626')},
  brick: {r: R5('#dc9878', '#c47a5c', '#a86248', '#8a4e3a', '#5e3226'), tex: 'brick'}, plaster: {r: R5('#f6eedc', '#eadfc6', '#d8caa8', '#bcae8a', '#92866a')},
  rope: {r: R5('#e2cc9a', '#c8ae78', '#a68c5a', '#846c42', '#5a4a2c')}, leather: {r: R5('#a06a44', '#844f30', '#683c22', '#4e2c18', '#321a0e')},
  bread: {r: R5('#f4c47a', '#dca058', '#c07e3c', '#9a5e2a', '#6a3e1a')}, fire: {r: R5('#fff6c0', '#ffd860', '#ffa030', '#e86020', '#a03010'), glow: 1},
  lampglass: {r: R5('#e2dcc4', '#c4bea4', '#a49e86', '#827e6c', '#5a5850')},      // a lantern's glass by day, its candle out (iq-m5-086: the audit's lamps lit at noon)
  soot: {r: R5('#4a4450', '#3a3440', '#2c2832', '#201c26', '#141018')}, red: {r: R5('#f08070', '#d0584c', '#a83c36', '#802a28', '#561a1a')},
  blue: {r: R5('#8ab4e8', '#5e8ccc', '#4670ac', '#34568a', '#223c64')}, green: {r: R5('#9ad07a', '#6eaa56', '#50883e', '#3a6a2e', '#26481e')},
  ochre: {r: R5('#f2d07a', '#d8ae54', '#b88c3a', '#94702c', '#684c1c')}, purple: {r: R5('#c4a0e8', '#9c78c8', '#7a5aa6', '#5c4282', '#3c2a58')},
  cream: {r: R5('#fffaf0', '#f2ead8', '#ded2b8', '#c2b494', '#9a8c6e')}, black: {r: R5('#6a6474', '#4e4858', '#3a3644', '#2a2632', '#1a1620')},
  bay: {r: R5('#c4865a', '#a46a42', '#86522e', '#683c20', '#442612')}, chestnut: {r: R5('#e0a068', '#c4824a', '#a46634', '#824c24', '#583216')},
  dapple: {r: R5('#f2f0ec', '#dad6d0', '#bcb8b2', '#9a96a0', '#6e6a74'), tex: 'dapple'}, mane: {r: R5('#6a5040', '#4e3a2c', '#3a2a1e', '#281c12', '#18100a')},
  skin: {r: R5('#f6d2b0', '#e2b28c', '#c4906a', '#9c6c4c', '#6a4630')}, cabbage: {r: R5('#c8f09a', '#9ad070', '#74b04e', '#56903a', '#3a6a28'), tex: 'leaf'},
  apple: {r: R5('#ff9a7a', '#e85a48', '#c43a34', '#962a28', '#641a1a')}, flowers: {r: R5('#9ad070', '#74b04e', '#56903a', '#3e722c', '#284e1e'), tex: 'flowers'},
  pumpkin: {r: R5('#ffc070', '#f09a3a', '#d07a24', '#a45a1a', '#703c10')}, cloth: {r: R5('#f6eedc', '#eadfc6', '#d8caa8', '#bcae8a', '#92866a')},
  // trees by kind (iq-m5-029): birch bark and leaves, willow, a deep oak green, pine, autumn's orange, red and gold, white blossom, a dark bark
  birch: {r: R5('#f6f4ec', '#e4e0d4', '#cac4b6', '#a29c90', '#6e6a62'), tex: 'birch'}, birchleaf: {r: R5('#d2ec90', '#b0d46c', '#8eb852', '#6e963e', '#4c6c2a'), tex: 'leaf'},
  willow: {r: R5('#cce482', '#a8c860', '#88aa48', '#688838', '#466226'), tex: 'leaf'}, oakleaf: {r: R5('#8cbe5e', '#68a046', '#4e8436', '#3a682a', '#26481c'), tex: 'leaf'},
  pine: {r: R5('#6a9e70', '#4e8456', '#3a6a44', '#2a5234', '#1a3822'), tex: 'leaf'}, snow: {r: R5('#ffffff', '#f2f6fa', '#dde6f0', '#bccadc', '#8e9cb4')},
  autumn: {r: R5('#ffd27c', '#f4a64c', '#d67e30', '#aa5c22', '#743c14'), tex: 'leaf'}, rust: {r: R5('#f4966e', '#da6442', '#b2482e', '#863424', '#582016'), tex: 'leaf'},
  goldleaf: {r: R5('#fff2a4', '#f4d464', '#d6aa3c', '#aa802a', '#78581a'), tex: 'leaf'}, wblossom: {r: R5('#ffffff', '#f8f6f2', '#e8e4dc', '#cac4ba', '#9c968c'), tex: 'leaf'},
  bark: {r: R5('#8e6e56', '#725640', '#5a4230', '#423022', '#2a1c12'), tex: 'grain'}, clay: {r: R5('#f2ac7c', '#da8c5e', '#bc6e46', '#925232', '#62341e')},
  char: {r: R5('#7e6452', '#624c3c', '#4a382c', '#33261e', '#1e1610'), tex: 'grain'}, ember: {r: R5('#ffd27a', '#ff9a3a', '#e8602a', '#b03a18', '#6a2010'), glow: 1}, hoardgold: {r: R5('#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14'), tex: 'coins'}, glint: {r: R5('#ffffff', '#fffbe0', '#fff0a8', '#f4d870', '#d8b048'), glow: 1},      /* (a jewel's or a gold rim's glint, a hoard's: iq-m5-347) */
  ash: {r: R5('#8a847c', '#77716a', '#625d57', '#4f4a45', '#3c3835')},
  // the Cinder Reach's dark stone (iq-m5-085), as its buildings' (view/buildart.js darkstone)
  basalt: {r: R5('#7e7873', '#666160', '#534e51', '#413d44', '#28252d'), tex: 'block'}, rbasalt: {r: R5('#78726e', '#625d5b', '#4f4a4c', '#3e3a40', '#29262c'), tex: 'rough'},
  trimstone: {r: R5('#aea494', '#958c7e', '#7c7569', '#625c55', '#403b39'), tex: 'block'},
  // the Cinder Reach's own stall cloths (iq-m5-145, Cinderhold's proposal of iq-m5-085): dyes that keep in a soot-laden
  // air, madder, bottle green, woad, plum, rust and an ash-grey linen, a step or two darker than the lowland's (cindered)
  cred: {r: R5('#a4584a', '#844034', '#642e28', '#46201e', '#2c1416')}, cgreen: {r: R5('#6a8058', '#4c6240', '#384a30', '#283624', '#1a2418')},
  cblue: {r: R5('#64748e', '#4a5870', '#384256', '#282f40', '#1a1e2c')},
  // a place's own stall cloths (iq-m5-269, src/world/identity.js CLOTHS): a port's navy and sailcloth, the fen's olive and
  // russet, the north's undyed wool with madder and crimson, the capital's saffron and teal
  navy: {r: R5('#5a70a8', '#3e5288', '#2c3c68', '#1e2a4a', '#141c30')}, sail: {r: R5('#fbf8ee', '#ece6d4', '#d2c8b0', '#aa9e86', '#7a705e')},
  teal: {r: R5('#6ab4ac', '#46928c', '#32706c', '#22504e', '#163432')}, olive: {r: R5('#a6a466', '#86844a', '#666436', '#484626', '#2e2c18')},
  russet: {r: R5('#c27a52', '#a05c3a', '#7c442a', '#58301e', '#3a1e14')}, crimson: {r: R5('#e0606a', '#bc3c4c', '#902a3a', '#641c2a', '#40121c')},
  saffron: {r: R5('#ffe08a', '#f4c050', '#d89c30', '#a87420', '#744e14')}, cpurple: {r: R5('#82688c', '#644e70', '#4a3a54', '#34283c', '#221a28')},
  cochre: {r: R5('#b08650', '#8e6838', '#6c4e2a', '#4c3620', '#302214')}, ccream: {r: R5('#b8b0a2', '#9a9284', '#7c766a', '#5e5952', '#3e3b38')},
  // a forge's and a smelter's slag (iq-m5-145): glassy blue-black clinker, its cooled skin catching the light, and the
  // rust of the iron left in it
  // the fen's cut peat and the Cinder Reach's waste rock and its old timber (iq-m5-209): a peat brown going to black, a grey-brown
  // spoil of broken stone, weathered and sooted pit timber, the osiers of a withy fence (green-brown; red and gold in winter)
  peat: {r: R5('#8e6a48', '#6e5036', '#523a28', '#3a281e', '#241812'), tex: 'block'}, spoil: {r: R5('#a89a86', '#8a7e6e', '#6e6458', '#544c44', '#3a3430'), tex: 'rough'},
  pittimber: {r: R5('#8a6e52', '#6c543c', '#523e2c', '#3a2c20', '#241a12'), tex: 'grain'}, osier: {r: R5('#a8a060', '#8a8448', '#6c6838', '#4e4c2a', '#32301c')},
  slag: {r: R5('#7a7e8c', '#5a5c6a', '#42434e', '#2e2e37', '#1c1b22'), tex: 'rough'}, slagrust: {r: R5('#b8805a', '#94603e', '#70462e', '#4e3022', '#301c16'), tex: 'rough'},
  fish: {r: R5('#eef4f8', '#c8d6e0', '#9eb2c2', '#788ea0', '#4e6274')}, steel: {r: R5('#e6eaf2', '#c0c6d2', '#969cab', '#6e7482', '#484c58')},
  // the polish sweep (30 Oct): old dry stone in the tones of the ruined hall walls (tools/art/hallart.py RCORE), each stone
  // its own; the mortar and rubble core between them; moss; a weathered limestone for statues; fallen petals; a dark
  // gnarled bark for the orchard's and the blossom's trees
  rstone: {r: R5('#e4dac2', '#d4c8ac', '#b8ab8e', '#998c70', '#74684f'), tex: 'rough'}, rstone2: {r: R5('#dcd2b8', '#ccc0a2', '#ad9f82', '#8e8166', '#6a5f48'), tex: 'rough'},
  // fresh-sawn timber (iq-m5-216: the washed-out bridge mended): pale pine, not yet weathered grey
  newwood: {r: R5('#ecd29c', '#d8b67e', '#c09a62', '#9e7a48', '#6e5432'), tex: 'grain'},
  rstone3: {r: R5('#d6ccb2', '#c4b89c', '#a69a7e', '#877a60', '#645a44'), tex: 'rough'},
  // Gull Rock (iq-m5-189): a grey seal's mottled hide and a pup's pale fur, a smack's tan-barked sail, the island's dark wet shore rock
  seal: {r: R5('#a39c94', '#878079', '#6c6662', '#534e4d', '#3a3638'), tex: 'rough'}, sealpup: {r: R5('#f2ece0', '#ddd4c4', '#c2b8a6', '#a09684', '#7a7062')},
  tanbark: {r: R5('#d88c5a', '#c07446', '#a25c36', '#80462a', '#5c3220')}, searock: {r: R5('#948b80', '#7a7268', '#625c56', '#4b4746', '#343136'), tex: 'rough'}, rnew: {r: R5('#f0e8d6', '#e2d8c0', '#c8bca2', '#a89c82', '#80765e'), tex: 'rough'},
  mortar: {r: R5('#b0a286', '#9c8e72', '#867a60', '#6e634e', '#524a3a'), tex: 'soil'}, moss: {r: R5('#94b45c', '#7a9a4a', '#5a7a36', '#44602a', '#30461e'), tex: 'leaf'},
  lime: {r: R5('#eee8da', '#dcd4c2', '#c2b8a2', '#a09682', '#746c5c'), tex: 'rough'},
  bluetile: {r: R5('#a6b2c0', '#8492a6', '#66748a', '#4c586c', '#333c4c'), tex: 'tiles'}, browntile: {r: R5('#c27a52', '#a05c3a', '#7c442a', '#58301e', '#3a1e14'), tex: 'tiles'}, darktile: {r: R5('#64748e', '#4a5870', '#384256', '#282f40', '#1a1e2c'), tex: 'tiles'}, shingle: {r: R5('#b4a490', '#968670', '#78695a', '#5a4e44', '#3c342e')}, verdigris: {r: R5('#9ad6b6', '#74b898', '#56997c', '#3e7860', '#2a5644'), tex: 'tiles'}, hallstone: {r: R5('#d6cfc2', '#bcb3a4', '#a09687', '#80786c', '#5a544c'), tex: 'block'}, quarterstone: {r: R5('#c4c2c0', '#a8a6a6', '#8c8a8c', '#6e6c70', '#4c4a50'), tex: 'block'}, cinderstone: {r: R5('#64605e', '#504c4c', '#3e3b3d', '#2e2b2f', '#1d1b1f'), tex: 'block'}, cindertile: {r: R5('#565c68', '#424752', '#32363f', '#24272e', '#16181d'), tex: 'tiles'}, logs: {r: R5('#b88e62', '#9a7048', '#7c5634', '#5e3e24', '#3e2816'), tex: 'logs'}, whitewash: {r: R5('#ffffff', '#fdfcf9', '#f6f4ee', '#e8e4da', '#c6c0b2'), tex: 'patch'},      /* (R10b: a place's own roofs and limewash on the ranges, view/rangeart.js) */ petal: {r: R5('#ffeef4', '#f8d2e2', '#eab0c8', '#d08ea8', '#a86a88')},
  // knapped flint of the downs (iq-m5-276): blue-black cores, grey-white cortex at the edges
  flint: {r: R5('#dcdcdc', '#9a9aa8', '#6c6c7c', '#46465a', '#2c2c3a'), tex: 'rough'},
  gnarl: {r: R5('#8a7262', '#6e5a4a', '#584638', '#42342a', '#2a201a'), tex: 'grain'},
  ice: {r: R5('#f4fcff', '#d2ecfa', '#a8d2ee', '#7aaed6', '#5282b0')},
  brass: {r: R5('#fff0b0', '#f0cc6a', '#c89a40', '#8e6a26', '#5a4014')}};
/* the trophies' ramps (view/trophyart.js MAT, four tones) as five (iq-m5-337b: the heads modelled in the room's own angle,
   view/trophy3d.js), named tr_<ramp>; an eye lit from within a material of its own by its colour (trophyGlow) */
{ const mix = (a, b) => a.map((v, i) => Math.round((v + b[i])/2));
  for (const [k, r] of Object.entries(TROPHY_MAT)){ const R = r.map(hexRGB); MAT['tr_' + k] = {r: [R[0], mix(R[0], R[1]), R[1], R[2], R[3]], tex: /^(fur|furgrey|furdark|boar|elk|beard|hair|bark|wood)$/.test(k) ? 'grain' : undefined}; }
  MAT.tr_walnut = {r: R5('#a87048', '#8e5c38', '#664026', '#482c1a', '#2c1a10'), tex: 'grain'}; MAT.tr_bogoak = {r: R5('#6e5c56', '#5c4c48', '#403432', '#2c2222', '#1a1414'), tex: 'grain'};
  MAT.tr_bare = {r: R5('#7a5a3c', '#664a30', '#523a26', '#3e2c1c', '#281c12'), tex: 'grain'}; MAT.tr_velvet = {r: R5('#b04a58', '#9a3a48', '#7a2a38', '#561c2a', '#36121c')};
  MAT.tr_midnight = {r: R5('#4c5ca0', '#3c4a8c', '#2c3670', '#1e2652', '#141a38')}; MAT.tr_laurel = {r: R5('#c4e48c', '#a8d474', '#6e9a42', '#46682a', '#2c4418')};
  MAT.tr_ruby = {r: R5('#ff9a7a', '#ff6a44', '#c83a24', '#8a1a10', '#5a0e08')}; }
export function trophyGlow(rgb){ const k = 'tg_' + String(rgb).replace(/\D+/g, '_'); if (!MAT[k]){ const c = String(rgb).split(',').map(Number); MAT[k] = {r: [c, c, c.map(v => Math.min(255, v + 30)), c, c], glow: 1}; } return k; }
const FLOWERS = ['#f25a6a', '#f2d266', '#ffffff', '#e86aa8', '#9a6ae8', '#f29a4a', '#6ab0f2'].map(hexRGB);

/* ------------------------------------------------------------------ the solids (x, y in tiles, z in pixels) */
const V = (x, y, z) => [x*K, y*K, z];
/* a convex solid from planes n.p <= d (metric), with its bounding box (tiles, px) */
export function polyOf(planes, bb, m, o){ return Object.assign({k: 'poly', pl: planes, bb, m}, o || {}); }
export function box(x0, y0, z0, x1, y1, z1, m, o){ return polyOf([[1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [0, 1, 0, y1*K], [0, -1, 0, -y0*K], [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, y0, z0, x1, y1, z1], m, o); }
/* a gable roof (or any ridged prism): eaves at z0 along the long sides, the ridge at z1 along axis ax */
function gable(x0, y0, x1, y1, z0, z1, ax, m, o){
  const pl = [[0, 0, -1, -z0]];
  if (ax === 'x'){ const ym = (y0 + y1)/2*K, hw = (y1 - y0)/2*K, rs = (z1 - z0); const n1 = norm3([0, rs, hw]), n2 = norm3([0, -rs, hw]);
    pl.push([1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [n1[0], n1[1], n1[2], n1[1]*ym + n1[2]*z1], [n2[0], n2[1], n2[2], n2[1]*ym + n2[2]*z1]); }
  else { const xm = (x0 + x1)/2*K, hw = (x1 - x0)/2*K, rs = (z1 - z0); const n1 = norm3([rs, 0, hw]), n2 = norm3([-rs, 0, hw]);
    pl.push([0, 1, 0, y1*K], [0, -1, 0, -y0*K], [n1[0], n1[1], n1[2], n1[0]*xm + n1[2]*z1], [n2[0], n2[1], n2[2], n2[0]*xm + n2[2]*z1]); }
  return polyOf(pl, [x0, y0, z0, x1, y1, z1], m, o); }
/* a lean-to roof sloping down towards +dir */
function pent(x0, y0, x1, y1, zHi, zLo, ax, m, o){ const t = 2; let n;
  if (ax === 'y'){ n = norm3([0, zHi - zLo, (y1 - y0)*K]); return polyOf([[1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [0, 1, 0, y1*K], [0, -1, 0, -y0*K], [0, 0, -1, -(zLo - t)], [n[0], n[1], n[2], n[1]*y0*K + n[2]*zHi]], [x0, y0, zLo - t, x1, y1, zHi], m, o); }
  n = norm3([zHi - zLo, 0, (x1 - x0)*K]); return polyOf([[1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [0, 1, 0, y1*K], [0, -1, 0, -y0*K], [0, 0, -1, -(zLo - t)], [n[0], n[1], n[2], n[0]*x0*K + n[2]*zHi]], [x0, y0, zLo - t, x1, y1, zHi], m, o); }
/* an upright prism with n sides (an octagonal basin, steps, a tower), radius r (tiles) */
function prismN(cx, cy, r, z0, z1, m, n, o){ n = n || 8; const pl = [[0, 0, 1, z1], [0, 0, -1, -z0]];
  for (let k = 0; k < n; k++){ const a = (k + .5)/n*Math.PI*2, nx = Math.cos(a), ny = Math.sin(a); pl.push([nx, ny, 0, (nx*cx + ny*cy)*K + r*K*Math.cos(Math.PI/n)]); }
  return polyOf(pl, [cx - r, cy - r, z0, cx + r, cy + r, z1], m, o); }
/* an oriented box: centre c (tiles, px), unit axes u, v, w (metric) and half sizes (metric) */
function obox(c, u, v, w, hu, hv, hw, m, o){ const C = V(...c), pl = [];
  for (const [a, h] of [[u, hu], [v, hv], [w, hw]]){ const d = a[0]*C[0] + a[1]*C[1] + a[2]*C[2]; pl.push([a[0], a[1], a[2], d + h], [-a[0], -a[1], -a[2], -d + h]); }
  const e = Math.abs(u[0])*hu + Math.abs(v[0])*hv + Math.abs(w[0])*hw, f = Math.abs(u[1])*hu + Math.abs(v[1])*hv + Math.abs(w[1])*hw, g = Math.abs(u[2])*hu + Math.abs(v[2])*hv + Math.abs(w[2])*hw;
  return polyOf(pl, [c[0] - e/K, c[1] - f/K, c[2] - g, c[0] + e/K, c[1] + f/K, c[2] + g], m, o); }
/* an upright cone or cylinder (r0 at z0, r1 at z1, tiles) */
export function cone(cx, cy, r0, r1, z0, z1, m, o){ const r = Math.max(r0, r1); return Object.assign({k: 'cone', cx: cx*K, cy: cy*K, r0: r0*K, r1: r1*K, z0, z1, bb: [cx - r, cy - r, z0, cx + r, cy + r, z1], m}, o || {}); }
export const cyl = (cx, cy, r, z0, z1, m, o) => cone(cx, cy, r, r, z0, z1, m, o);
/* an ellipsoid (rx, ry tiles, rz px) */
export function ell(cx, cy, cz, rx, ry, rz, m, o){ return Object.assign({k: 'ell', c: V(cx, cy, cz), r: [rx*K, ry*K, rz], bb: [cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz], m}, o || {}); }
/* a rod from p to q (tiles, tiles, px) of radius r (px) */
/* the seams and folds of a tent's cloth down both sides of its ridged roof (447): thin rolls standing a little proud, every
   other one a fold that dies out part way down, so a guild's tent reads as cloth over a pole and not a slate roof */
function tentFolds(x0, y0, x1, y1, z0, z1, ax, m, n){ const s = [], X = ax === 'x', a0 = X ? x0 : y0, a1 = X ? x1 : y1, c0 = X ? y0 : x0, c1 = X ? y1 : x1, mid = (c0 + c1)/2;
  for (let k = 1; k < n*2; k++){ const a = a0 + (a1 - a0)*k/(n*2), f = k % 2 ? .45 + .3*(k*7 % 5)/5 : 1, dip = 1.5*Math.sin(Math.PI*k/(n*2)); for (const c of [c0, c1]){ const e = mid + (c - mid)*f, z = z1 + (z0 - z1)*f, p = (q, zz) => X ? [a, q, zz] : [q, a, zz], j = (k % 2 ? .1 : 0)*(k % 4 - 2);
    s.push(rod(p(mid + (c - mid)*.06, z1 - .6 - dip), X ? [a + j, e, z + .7] : [e, a + j, z + .7], k % 2 ? .6 : .8, m, {noLine: true, noShadow: true})); } }
  return s; }
export function rod(p, q, r, m, o){ const P = V(...p), Q = V(...q), a = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], L = Math.hypot(...a), rt = r/K;
  return Object.assign({k: 'rod', p: P, a: a.map(v => v/L), L, r, bb: [Math.min(p[0], q[0]) - rt, Math.min(p[1], q[1]) - rt, Math.min(p[2], q[2]) - r, Math.max(p[0], q[0]) + rt, Math.max(p[1], q[1]) + rt, Math.max(p[2], q[2]) + r], m}, o || {}); }
export const sph = (x, y, z, r, m, o) => ell(x, y, z, r/K, r/K, r, m, o);
/* a wedge of an upright n-gon prism between angles a0 and a1 (a round tent's wall in stripes, iq-m5-323), and its roof's
   gore: the pyramid's face between the same angles from radius r at z0 up to the apex at z1 */
function wedge(cx, cy, r, a0, a1, z0, z1, m, o){ const C = [cx*K, cy*K], am = (a0 + a1)/2, rr = r*K*Math.cos((a1 - a0)/2), n0 = [Math.sin(a0), -Math.cos(a0)], n1 = [-Math.sin(a1), Math.cos(a1)], no = [Math.cos(am), Math.sin(am)];
  return polyOf([[n0[0], n0[1], 0, n0[0]*C[0] + n0[1]*C[1]], [n1[0], n1[1], 0, n1[0]*C[0] + n1[1]*C[1]], [no[0], no[1], 0, no[0]*C[0] + no[1]*C[1] + rr], [0, 0, 1, z1], [0, 0, -1, -z0]], [cx - r, cy - r, z0, cx + r, cy + r, z1], m, o); }
function gore(cx, cy, r, a0, a1, z0, z1, m, o){ const C = [cx*K, cy*K], am = (a0 + a1)/2, rr = r*K*Math.cos((a1 - a0)/2), n0 = [Math.sin(a0), -Math.cos(a0)], n1 = [-Math.sin(a1), Math.cos(a1)], n = norm3([Math.cos(am)*(z1 - z0), Math.sin(am)*(z1 - z0), rr]);
  return polyOf([[n0[0], n0[1], 0, n0[0]*C[0] + n0[1]*C[1]], [n1[0], n1[1], 0, n1[0]*C[0] + n1[1]*C[1]], [n[0], n[1], n[2], n[0]*C[0] + n[1]*C[1] + n[2]*z1], [0, 0, -1, -z0]], [cx - r, cy - r, z0, cx + r, cy + r, z1], m, o); }
function norm3(v){ const l = Math.hypot(...v) || 1; return [v[0]/l, v[1]/l, v[2]/l]; }

/* where a ray O + tD meets a solid: [t0, t1, n0, n1] (entry and exit, outward normals) or null */
function hit(s, O, D){
  switch (s.k){
    case 'poly': { let t0 = -1e9, t1 = 1e9, n0 = null, n1 = null;
      for (const p of s.pl){ const dn = p[0]*D[0] + p[1]*D[1] + p[2]*D[2], num = p[3] - (p[0]*O[0] + p[1]*O[1] + p[2]*O[2]);
        if (Math.abs(dn) < 1e-9){ if (num < 0) return null; continue; }
        const t = num/dn; if (dn > 0){ if (t < t1){ t1 = t; n1 = p; } } else if (t > t0){ t0 = t; n0 = p; }
        if (t0 > t1) return null; }
      return [t0, t1, n0, n1]; }
    case 'ell': { const c = s.c, r = s.r, ox = (O[0] - c[0])/r[0], oy = (O[1] - c[1])/r[1], oz = (O[2] - c[2])/r[2], dx = D[0]/r[0], dy = D[1]/r[1], dz = D[2]/r[2];
      const A = dx*dx + dy*dy + dz*dz, B = 2*(ox*dx + oy*dy + oz*dz), C = ox*ox + oy*oy + oz*oz - 1, q = B*B - 4*A*C; if (q < 0) return null;
      const sq = Math.sqrt(q), t0 = (-B - sq)/(2*A), t1 = (-B + sq)/(2*A), nn = t => { const x = O[0] + t*D[0] - c[0], y = O[1] + t*D[1] - c[1], z = O[2] + t*D[2] - c[2]; return norm3([x/(r[0]*r[0]), y/(r[1]*r[1]), z/(r[2]*r[2])]); };
      return [t0, t1, nn(t0), nn(t1)]; }
    case 'rod': { const a = s.a, wx = O[0] - s.p[0], wy = O[1] - s.p[1], wz = O[2] - s.p[2], da = D[0]*a[0] + D[1]*a[1] + D[2]*a[2], wa = wx*a[0] + wy*a[1] + wz*a[2];
      const dx = D[0] - da*a[0], dy = D[1] - da*a[1], dz = D[2] - da*a[2], px = wx - wa*a[0], py = wy - wa*a[1], pz = wz - wa*a[2];
      const A = dx*dx + dy*dy + dz*dz, B = 2*(px*dx + py*dy + pz*dz), C = px*px + py*py + pz*pz - s.r*s.r;
      let t0, t1, n0 = 'side', n1 = 'side';
      if (A < 1e-9){ if (C > 0) return null; t0 = -1e9; t1 = 1e9; } else { const q = B*B - 4*A*C; if (q < 0) return null; const sq = Math.sqrt(q); t0 = (-B - sq)/(2*A); t1 = (-B + sq)/(2*A); }
      if (Math.abs(da) > 1e-9){ let ta = -wa/da, tb = (s.L - wa)/da, na = [-a[0], -a[1], -a[2]], nb = a; if (ta > tb){ [ta, tb] = [tb, ta]; [na, nb] = [nb, na]; }
        if (ta > t0){ t0 = ta; n0 = na; } if (tb < t1){ t1 = tb; n1 = nb; } }
      else if (wa < 0 || wa > s.L) return null;
      if (t0 > t1) return null;
      const side = t => { const x = wx + t*D[0], y = wy + t*D[1], z = wz + t*D[2], h = x*a[0] + y*a[1] + z*a[2]; return norm3([x - h*a[0], y - h*a[1], z - h*a[2]]); };
      return [t0, t1, n0 === 'side' ? side(t0) : n0, n1 === 'side' ? side(t1) : n1]; }
    case 'cone': { const b = (s.r1 - s.r0)/(s.z1 - s.z0), hx = O[0] - s.cx, hy = O[1] - s.cy, e = s.r0 + b*(O[2] - s.z0), g = b*D[2];
      const A = D[0]*D[0] + D[1]*D[1] - g*g, B = 2*(hx*D[0] + hy*D[1]) - 2*e*g, C = hx*hx + hy*hy - e*e;
      const za = (s.z0 - O[2])/D[2], zb = (s.z1 - O[2])/D[2];
      const nr = t => { const x = hx + t*D[0], y = hy + t*D[1], R = e + g*t; return norm3([x, y, -R*b]); };
      let lo, hi, nlo, nhi;
      if (Math.abs(A) < 1e-9){ if (Math.abs(B) < 1e-9){ if (C > 0) return null; lo = za; hi = zb; nlo = [0, 0, -1]; nhi = [0, 0, 1]; }
        else { const r = -C/B; if (B > 0){ lo = za; nlo = [0, 0, -1]; hi = Math.min(zb, r); nhi = hi === zb ? [0, 0, 1] : nr(r); } else { lo = Math.max(za, r); nlo = lo === za ? [0, 0, -1] : nr(r); hi = zb; nhi = [0, 0, 1]; } } }
      else { const q = B*B - 4*A*C;
        if (A > 0){ if (q < 0) return null; const sq = Math.sqrt(q), s1 = (-B - sq)/(2*A), s2 = (-B + sq)/(2*A);
          lo = Math.max(za, s1); nlo = lo === za ? [0, 0, -1] : nr(s1); hi = Math.min(zb, s2); nhi = hi === zb ? [0, 0, 1] : nr(s2); }
        else { if (q < 0){ lo = za; hi = zb; nlo = [0, 0, -1]; nhi = [0, 0, 1]; }
          else { const sq = Math.sqrt(q), s1 = (-B + sq)/(2*A), s2 = (-B - sq)/(2*A);         // A < 0: outside (s1, s2) is inside the cone
            if (zb >= s2){ lo = Math.max(s2, za); nlo = lo === za ? [0, 0, -1] : nr(s2); hi = zb; nhi = [0, 0, 1]; }
            else if (za <= s1){ lo = za; nlo = [0, 0, -1]; hi = Math.min(s1, zb); nhi = hi === zb ? [0, 0, 1] : nr(s1); } else return null; } } }
      if (lo > hi) return null; return [lo, hi, nlo, nhi]; }
  }
  return null;
}
/* the side of solid s a ray from the viewer sees: the largest t inside it (and not in any of its cuts) and the normal there */
function seen(s, O, D){
  const H = hit(s, O, D); if (!H) return null; let [a0, t, , n] = H;
  if (s.cut) for (let guard = 0; guard < 6; guard++){ let moved = false;
    for (const c of s.cut){ const C = hit(c, O, D); if (C && C[0] < t - 1e-6 && C[1] >= t - 1e-6){ t = C[0]; n = C[2] ? [-C[2][0], -C[2][1], -C[2][2]] : n; moved = true; } }
    if (t < a0) return null; if (!moved) break; }
  return [t, n];
}

/* ------------------------------------------------------------------ painting */
/* does the ray O + tD (t >= 0) pass through the box b = [x0, y0, z0, x1, y1, z1] (metric)? */
function rayBox(b, O, D){ let t0 = 0, t1 = 1e9;
  for (let k = 0; k < 3; k++){ const o = O[k], d = D[k], lo = b[k], hi = b[k + 3];
    if (d > -1e-9 && d < 1e-9){ if (o < lo || o > hi) return false; continue; }
    let ta = (lo - o)/d, tb = (hi - o)/d; if (ta > tb){ const q = ta; ta = tb; tb = q; } if (ta > t0) t0 = ta; if (tb < t1) t1 = tb; if (t0 > t1) return false; }
  return true; }
const LS = norm3([-K/24, -.3*K/24, 1]);          // towards the sun: shadows fall the way the buildings' do (view/world.js)
function shade(n){ return Math.max(.5, Math.min(1.1, .7 + .3*n[1] + .1*n[0] + .32*n[2])); }
function texIdx(m, x, y, z, n, i, sd){
  switch (m.tex){
    case 'block': { if (Math.abs(n[2]) > .7){ const u = x*16, v = y*16; return ((u | 0) % 7 === 0 || (v | 0) % 7 === 0) ? i + 1 : hh(u/7 | 0, v/7 | 0, sd) < .25 ? i + (i < 2 ? 1 : 0) : i; }
      const u = (x + y)*16, c = Math.floor(z/5), off = (c & 1)*4; if (z % 5 < .9 || (u + off) % 8 < .9) return i + 1; return hh((u + off)/8 | 0, c, sd) < .2 ? Math.max(0, i - 1) : i; }
    case 'logs': { const f = z % 4.5; return f < 1 ? i + 1 : f > 3.6 ? Math.max(0, i - 1) : hh(Math.floor((x - y)*16/9), Math.floor(z/4.5), sd + 2) < .12 ? i + 1 : i; }      // round logs laid course on course: the seam under each, its lit crown (R10b's north)
    case 'grain': { const u = Math.abs(n[2]) > .7 ? x*16 + y*3 : (x + y)*3 + z*.15; return hh(Math.floor(u), Math.floor(z/3) + (n[2] > .7 ? Math.floor(y*16/3) : 0), sd) < .16 ? i + 1 : i; }
    case 'straw': { const k = hh(Math.floor((x - y)*16/2), Math.floor(z/2 + (x + y)*4), sd); return k < .22 ? i + 1 : k > .9 ? Math.max(0, i - 1) : i; }
    case 'weave': { const top = Math.abs(n[2]) > .7, u = top ? x*16 : (x + y)*16, w = top ? y*16 : z, a = Math.floor(u/1.3), b = Math.floor(w/1.3); return ((a + b) & 1) ? (hh(a, b, sd) < .7 ? Math.min(4, i + 1) : i) : hh(a >> 2, b >> 2, sd + 9) < .1 ? Math.max(0, i - 1) : i; }      // coarse sacking: warp and weft in a fine check, a lighter slub here and there (R8)
    case 'bands': return Math.floor(z/3) % 2 ? i + 1 : i;
    case 'tiles': { const c = Math.floor(z/3); return z % 3 < .8 ? i + 1 : hh(Math.floor((x - y)*16/5 + (c & 1)*.5), c, sd) < .2 ? i + 1 : i; }
    case 'leaf': { const k = hh(Math.floor(x*16/2), Math.floor(y*16/2), Math.floor(z/2)); return k < .2 ? i + 1 : k > .86 ? Math.max(0, i - 1) : i; }
    case 'spray': { const top = Math.abs(n[2]) > .8, u = (top || Math.abs(n[1]) >= Math.abs(n[0]) ? x : y)*16, w = (top ? y*16 : z) + hh(Math.floor(u/3), 3, 77)*2.4, r = Math.floor(w/2.4), q = u + (r & 1)*2 + 64, c = Math.floor(q/4), k = hh(c, r, sd), f = q - c*4, g = w - r*2.4;      /* a clipped hedge's small leaves, sprig over sprig: each lit at its tip, dark in the gap under it */
      return k < .13 ? i + 1 : f < 1.2 ? i + (g < 1.2 ? 1 : 0) : g > 1.3 ? i - (top && k > .6 ? 2 : top || k > .4 ? 1 : 0) : g < .7 && k > .5 ? i + 1 : i; }
    case 'soil': return hh(Math.floor(x*16), Math.floor(y*16), Math.floor(z)) < .2 ? i + 1 : i;
    case 'brick': { const c = Math.floor(z/3), u = (x + y)*16 + (c & 1)*3; return z % 3 < .8 || u % 6 < .8 ? i + 1 : i; }
    case 'water': { const k = hh(Math.floor(x*16/3), Math.floor(y*16), 7); return k < .08 ? 0 : k < .3 ? Math.max(1, i - 1) : i; }
    case 'dapple': return hh(Math.floor(x*16/2), Math.floor(z/2), sd) < .25 ? i + 1 : i;
    case 'patch': { const u = (x - y)*16, w = Math.floor(z/5), k = hh(Math.floor((u + (w & 1)*4)/9), w, sd + 5); return z < 2.5 ? i + 1 : k < .09 ? i + 1 : i; }      // limewash and plaster laid in patches, renewed here and there, a damp foot; never salt and pepper
    case 'rough': { const k = hh(Math.floor((x + y)*16/1.5), Math.floor(z/1.5) + Math.floor((x - y)*16/1.5)*13, sd + 3); return k < .08 ? i + 1 : k > .95 ? Math.max(0, i - 1) : i; }      // weathered stone: pits and a lighter grain
    case 'coins': { const k = hh(Math.floor((x + y)*16/1.6) + Math.floor(z/1.3)*7, Math.floor((x - y)*16/1.6) + Math.floor(z/1.3)*3, sd + 5); return k < .2 ? Math.max(0, i - 1) : k > .76 ? Math.min(4, i + 1) : i; }      // a heap of loose coin: rims catching the light, the gaps between (iq-m5-347)
    case 'birch': { const k = hh(Math.floor((x - y)*16/1.5), Math.floor(z/1.4), sd); return k < .2 ? Math.min(4, i + 3) : k < .3 ? i + 1 : i; }
  }
  return i;
}
/* a roof's courses, painted pixel by pixel over its solid (R10b, the user: "less like a freaking warehouse"): q down the slope
   from the ridge and u along it give each pixel its course and its tile; a lit lip at the foot of every course and the
   shadow line under the one above, tiles staggered each a tone of its own, a few odd, chipped or replaced; moss and lichen
   creeping up the shaded face from the eaves, soot round the stacks, rain streaks below some tiles, the eave's thick edge
   wavering. Thatch its own: strands down the slope, its courses, the liggers by the ridge. Returns [colour, level] */
const ROOFT = {cindertile: [3, 7, .09, 'darktile'], tile: [4, 6, .13, 'browntile'], browntile: [4, 6, .14, 'tile'], slate: [3, 7, .07, 'darktile'], bluetile: [3.5, 6, .1, 'slate'], darktile: [3, 7, .07, 'slate'], shingle: [3.5, 4, .16, 'newwood']};
function roofPix(s, m, P, n, li, sd, soot, snowy){ const R = s.roof, ax = R.ax === 'x', x = P[0]/K, y = P[1]/K, z = P[2], rs = R.z1 - R.z0;
  let t, u, q;
  if (R.cone){ const [cx, cy, r] = R.cone; t = Math.max(0, Math.min(1, (R.z1 - z)/rs)); u = Math.atan2(y - cy, x - cx)*Math.max(.3, r*t)*16; q = t*Math.hypot(r*16, rs); }      /* (a spire or a turret's cone: courses round it, tiles along its girth) */
  else { t = Math.min(1, Math.abs((ax ? y : x) - R.a)/R.hw); u = (ax ? x : y)*16; q = t*Math.hypot(R.hw*16, rs); }
  const sh = n[0]*LS[0] + n[1]*LS[1] + n[2]*LS[2] < .25, at = k => Math.max(0, Math.min(4, k));
  let c = m.r, L = li;
  if (R.mat === 'thatch' || R.mat === 'sootthatch' || R.mat === 'turf'){ const v = hh(Math.floor(u/1.5), Math.floor(q/3), sd + 1); L += v < .26 ? 1 : v > .9 ? -1 : 0; if (q % 7 < 1) L += 1;
    if (t > .9 + .02*Math.sin(u*.3)) L += 1; if (t < .14 && ((Math.floor(u/4) + Math.floor(q/4)) & 1) && (u + q) % 4 < 1) L += 1;
    if (sh && t > .55 && hh(Math.floor(u/5), Math.floor(q/4), sd + 9) < (t - .55)*.5){ c = MAT.turf.r; L = Math.min(4, li + 1); } }
  else { const [ch, tw, va, alt] = ROOFT[R.mat] || ROOFT.tile, cc = Math.floor(q/ch), f = q/ch - cc, off = (cc & 1)*tw/2, ti = Math.floor((u + off)/tw), fx = (u + off)/tw - ti;
    const v = hh(ti, cc, sd), v2 = hh(ti*7 + 3, cc*5 + 1, sd + 4);
    if (f > .78) L -= 1; else if (f < .22) L += 1;      // the course's lit lip, the shadow under the course above
    if (fx < 1/tw && f > .22) L += 1;      // the joint between two tiles
    if (v < va) L += 1; else if (v > 1 - va*.6) L -= 1;      // each tile its own tone
    if (v2 < .03) c = (MAT[alt] || m).r;      // a replaced tile
    if (v2 > .975 && f > .5 && fx > .5) L += 2;      // a chip
    if (hh(ti, 77, sd) < .1 && fx > .38 && fx < .62 && hh(ti, 78, sd) < t) L += 1;      // a rain streak run down from a tile
    if (t > .94 + .025*Math.sin(u*.27 + sd)) L += 1;      // the eave's edge, not ruler-straight
    if (R.mat === 'cindertile' && hh(ti, 91, sd) < .3 && fx > .3 && fx < .7) L += 1;      // the soot town's slates streaked black down from tile to tile
    if (!snowy && R.mat !== 'cindertile' && sh && t > .55 && hh(Math.floor(u/5), Math.floor(q/4), sd + 9) < (t - .55)*.5 && hh(Math.floor(u/2), Math.floor(q/2), sd + 10) < .7){ c = MAT.turf.r; L = Math.min(4, li + 1); }      // a little moss low on the shaded face
    else if (!sh && hh(Math.floor(u/2), Math.floor(q/2), sd + 13) < .003) c = MAT.grey.r; }      // a fleck of lichen in the sun
  if (snowy && (R.mat === 'turf' || c === MAT.turf.r || c === MAT.grey.r)) c = R.mat === 'turf' || R.mat === 'thatch' ? MAT.shingle.r : m.r;      // (no moss or lichen where snow lies: between the snow, bare slate or a turf roof's bark edge)
  let col = pack(...c[at(L)]);
  if (soot) for (const [sx, sy, sr = .9] of soot){ const d = Math.hypot(x - sx, y - sy); if (d < sr){ const k = (1 - d/sr)*.55; col = pack((col & 255)*(1 - k) + 26*k, ((col >> 8) & 255)*(1 - k) + 22*k, ((col >> 16) & 255)*(1 - k) + 28*k); break; } }
  return [col, at(L)]; }
/* a town house's window painted pixel by pixel over its solid (s.win, view/rangeart.js light): the frame, the reveal's shade
   at its head and side, then what fills it: small leaded quarrels of uneven greenish glass, a wooden cross with a few
   panes, iron bars, oiled linen, bare bars; by day dark, a pane or two catching the sky; over it a drawn shutter or a
   curtain. Returns [colour, 1 a pane that lights at night, 2 part of the opening that does not, 0 neither] */
const PANE = [[20, 23, 26], [38, 50, 48], [56, 74, 66], [82, 106, 92], [140, 166, 156], [208, 226, 220]], LEAD = [30, 34, 36], LINEN = [[164, 144, 102], [142, 122, 84], [112, 94, 64]], DRAPE = [[172, 156, 126], [134, 118, 94]];
function winPix(s, P, n, f){ const W = s.win, b = s.bb, A = Math.abs(n[1]) >= Math.abs(n[0]), x = P[0]/K, y = P[1]/K, z = P[2], lit = Math.min(1.05, f), out = (c, g, k = 1) => [pack(Math.min(255, c[0]*lit*k), Math.min(255, c[1]*lit*k), Math.min(255, c[2]*lit*k)), g], of = (m, i) => (MAT[m] || MAT.oak).r[i];
  let u = A ? (x - b[0])*16 : (b[4] - y)*16, v = b[5] - z, L = (A ? b[3] - b[0] : b[4] - b[1])*16, H = b[5] - b[2]; const board = (m, i, j, h) => out(of(m, j === 1 || j === h - 2 ? 0 : i % 2 ? 2 : 1), 2, m === 'iron' ? .85 : 1.3);
  if (Math.abs(n[2]) > .7) return out(of(W.f || s.m, 1), 0);
  if (W.k === 'board') return board(s.m, Math.floor((A ? x : -y)*16), Math.floor(v), Math.round(H));
  if (W.k === 'leaf'){ if (u < .9 || u > L - .9 || v < 1 || v > H - 1) return out(of(W.f, 2), 0); return out(PANE[Math.floor(v) % 3 === 2 ? 1 : v < H*.6 ? 5 : 4], 0, .92); }      /* (an open leaf, turned to the sky) */
  const g = W.g; if (g){ if (v < g) return out(of(W.f, 1), 0); if (u < g) return out(of(W.f, 1), 0); if (u > L - g) return out(of(W.f, 2), 0); u -= g; v -= g; L -= 2*g; H -= g; }
  const nu = Math.max(1, Math.round(L)), nv = Math.max(1, Math.round(H)), i = Math.min(nu - 1, Math.floor(u)), j = Math.min(nv - 1, Math.floor(v)), big = nu >= 7;
  if (W.a && L > 3){ const r = L/2; if (v < r && Math.hypot(u - r, v - r) > r) return out(of(W.f, 2), 2); }
  if (W.st === 1 && i >= nu/2 || W.st === 2 && i < nu/2) return board(W.sh, i, j, nv);
  if (W.st === 3 && j >= nv*.5) return board(W.sh, i, j - Math.ceil(nv*.5), nv >> 1);
  if (!g && big && (i === 0 || i === nu - 1 || j === 0 || j === nv - 1)) return out(of(W.f, i === 0 || j === 0 ? 1 : 2), 2);
  if (j === (big ? 1 : 0) || nu > 3 && i === (big ? 1 : 0)) return out(PANE[0], 1);      /* (the reveal's shade) */
  if (W.st === 5 && i >= nu - 1 - (j < nv*.45 ? 1 : 0)) return out(DRAPE[(i + j) % 3 ? 0 : 1], 1, .8);
  if (W.k === 'bars') return i % 2 === 0 ? out(of('oak', 3), 2) : out(PANE[0], 1);
  if (W.k === 'linen'){ if (i === nu >> 1 || j === Math.round(nv*.45)) return out(of('oak', 3), 2); return out(LINEN[hh(i, j, W.s) < .3 ? 1 : j > nv*.6 ? 2 : 0], 1, .9); }
  if (W.st === 4 && i < nu/2) return out(PANE[0], 1);      /* (the half whose leaf stands open: the dark of the room) */
  /* the panes: pw by ph pixels, a lead between them in a wide window; in a narrow one the panes' own tones tell them apart */
  const cross = W.k === 'cross' || W.k === 'iron', lw = big ? Math.round(nu/Math.max(2, Math.round(nu/6))) : 0;
  if (big && i % lw === 0) return out(of(W.f, 2), 2); if (big && nv > 9 && j === Math.round(nv*.36)) return out(of(W.f, 1), 2);
  if (cross && !big && (i === nu >> 1 || j === Math.round(nv*.4))) return out(W.k === 'iron' ? of('iron', 3) : of(W.f, 2), i === nu >> 1 ? 2 : 1);      /* (by night the lit panes run on either side of the upright) */
  let a, c; if (cross && !big){ a = i > nu >> 1 ? 1 : 0; c = j < nv*.4 ? 0 : 1 + Math.floor((j - nv*.4)/3); }
  else if (big || nu > 5){ const d = (i + j) % 4, e = (i - j + 400) % 4; if (d === 0 || e === 0) return out(LEAD, 1); a = Math.floor((i + j)/4); c = Math.floor((i - j + 400)/4); }
  else { a = Math.floor((i + (j >> 1))/2); c = j >> 1; if (j % 4 === 3) return out(LEAD, 1, .8); }
  const q = hh(a + 3, c + 5, W.s), sky = hh(W.s, 9, 4) < .7 && (big ? q > .9 : a === (hh(W.s, 2, 8) < .5 ? 1 : 2) % (cross ? 2 : 3) && c === (hh(W.s, 5, 6) < .6 ? 1 : 0));
  return out(PANE[sky ? (hh(i, j, W.s) < .5 ? 5 : 4) : q < .3 ? 1 : q < .72 ? 2 : 3], 1, W.k === 'iron' ? .85 : 1); }
/* paints a model (a list of solids over a w x h footprint) into a canvas, with its strips for depth sorting, its shadow
   and the points its water jets and smoke come from */
const NB4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function paintModel(md){ const g = paintModelSteps(md); let r; while (!(r = g.next()).done); return r.value; }
/* the same painting a slice at a time (a great city's big things, a tower or the grand fountain, take a tenth of a
   second: view/citymap.js warmStep paints them a few milliseconds a frame behind the arrival's cover); pixel for pixel
   the same as paintModel */
/* how many models were painted (tools/townframe.cjs, iq-m5-404: a settled town paints none again; what is fixed is kept) */
export const PAINTED = globalThis.__IQ_PAINTED = {n: 0, trace: null, k: null, keys: new Map()};      /* (k: the painting's cache key, set by its caller just before; keys: how often each was painted, so a tool tells a first painting from one painted again) */      // (trace: a tool's list, each painting's caller)
/* a painting counted (tools: PAINTED), its key set by its caller just before */
export function notePaint(){ PAINTED.n++; const pk = PAINTED.k; PAINTED.k = null; if (pk) PAINTED.keys.set(pk, (PAINTED.keys.get(pk) || 0) + 1); if (PAINTED.trace && PAINTED.trace.length < 200) PAINTED.trace.push((pk ? pk + ' | ' : '') + String(new Error().stack || '').split('\n').slice(3, 6).map(l => l.replace(/^.*\/src\//, '').replace(/\)$/, '').trim()).join(' < ')); }
/* a model painted (the ray-caster): its pixels and everything read off them (modelPix, pure: no canvas, so a worker can
   paint it too, view/paintworker.js, iq-m5-405), then laid on canvases (modelFinish) */
export function* paintModelSteps(md){ notePaint(); const P = yield* modelPix(md); return modelFinish(P); }
export function* modelPix(md){
  const S = md.solids, fw = md.w, fh = md.h, sd = md.seed || 1;
  // the screen box: every solid's corners, projected
  let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9, hz = 0;
  const proj = (x, y, z) => [(x - y)*TW, (x + y)*TH - z];
  let np = 0; for (const s of S){ if ((++np & 255) === 0) yield; s.sb = [1e9, 1e9, -1e9, -1e9]; const b = s.bb; hz = Math.max(hz, b[5]);
    for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]){ const [u, v] = proj(x, y, z); s.sb[0] = Math.min(s.sb[0], u); s.sb[1] = Math.min(s.sb[1], v); s.sb[2] = Math.max(s.sb[2], u); s.sb[3] = Math.max(s.sb[3], v); }
    X0 = Math.min(X0, s.sb[0]); Y0 = Math.min(Y0, s.sb[1]); X1 = Math.max(X1, s.sb[2]); Y1 = Math.max(Y1, s.sb[3]); }
  const OX = Math.floor(X0) - 2, OY = Math.floor(Y0) - 2, CW = Math.ceil(X1) - OX + 3, CH = Math.ceil(Y1) - OY + 3;
  yield; const N = CW*CH, T = new Float32Array(N).fill(-1e9), id = new Int16Array(N).fill(-1), NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N);
  const D = [K/2, K/2, 8];
  /* a ray meets a solid no nearer than its box's nearest corner (t = x + y, in cells): a pixel already nearer is never
     tested again; a model of many parts (R10b's ranges, md.front) takes its parts front first so most are skipped */
  let vis = 0; const O = [0, 0, 0], order = S.map((s, i) => i); if (md.front) order.sort((a, b) => (S[b].bb[3] + S[b].bb[4]) - (S[a].bb[3] + S[a].bb[4]));
  for (const si of order){ const s = S[si]; if (s.ghost){ yield; continue; }      /* (a part kept only for the shadow it casts: a bunk's upper bed over its lower, iq-m5-334g) */
    const tmax = s.bb[3] + s.bb[4] + 1e-6;
    for (let py = Math.max(0, Math.floor(s.sb[1] - OY)); py <= Math.min(CH - 1, Math.ceil(s.sb[3] - OY)); py++)
      for (let px = Math.max(0, Math.floor(s.sb[0] - OX)); px <= Math.min(CW - 1, Math.ceil(s.sb[2] - OX)); px++){
        const i = py*CW + px; if (T[i] >= tmax) continue; if ((++vis & 1023) === 0) yield;      /* (a big part's rays in slices too: no frame waits on a whole roof, R10b) */
        const sx = px + .5 + OX; O[0] = K*sx/32; O[1] = -O[0]; O[2] = -(py + .5 + OY); const r = seen(s, O, D); if (!r) continue;
        if (r[0] <= T[i]) continue; T[i] = r[0]; id[i] = si; NX[i] = r[1][0]; NY[i] = r[1][1]; NZ[i] = r[1][2]; }
    yield; }
  // colour: light, the sun's shadow from the model's own parts, the material's tones and texture
  // a ray that misses a solid's box misses the solid: that is tested first, so the sun and shadow passes skip most solids cheaply
  for (const s of S){ const b = s.bb; s.mb = [b[0]*K - 1, b[1]*K - 1, b[2] - 1, b[3]*K + 1, b[4]*K + 1, b[5] + 1]; }
  const CAST = S.filter(s => !s.noShadow), sun = (P) => { for (const s of CAST){ if (!rayBox(s.mb, P, LS)) continue; const H = hit(s, P, LS); if (H && H[1] > .8 && H[0] < 1e8) return true; } return false; };
  const buf = new Uint32Array(N), lvl = new Int8Array(N).fill(-1), WF = S.some(s => s.win) ? new Uint8Array(N) : null;
  for (let i = 0; i < N; i++){ if ((i & 255) === 255) yield; if (id[i] < 0) continue; const s = S[id[i]], m = MAT[s.m] || MAT.stone, px = i % CW, py = (i / CW) | 0, t = T[i];
    const sx = px + .5 + OX, sy = py + .5 + OY, P = [K*sx/32 + t*D[0], -K*sx/32 + t*D[1], -sy + t*D[2]], n = [NX[i], NY[i], NZ[i]];
    if (m.glow){ const k = hh(px, py, 3); buf[i] = pack(...m.r[k < .3 ? 0 : k < .7 ? 1 : 2]); lvl[i] = 0; continue; }
    let f = shade(n); if (!s.noSelf && (n[0]*LS[0] + n[1]*LS[1] + n[2]*LS[2] < .05 || sun([P[0] + n[0]*.6, P[1] + n[1]*.6, P[2] + n[2]*.6]))) f *= .8;
    if (SHADE.on && P[2] < 7 && n[2] < .6 && !s.noShadow) f *= .8 + .2*Math.max(0, P[2])/7;      // a darker foot, where it meets the ground
    let li = f > 1.03 ? 0 : f > .93 ? 1 : f > .8 ? 2 : f > .66 ? 3 : 4; if (s.win){ const [c, g] = winPix(s, P, n, f); buf[i] = c; WF[i] = g; lvl[i] = 2; continue; }
    const x = P[0]/K, y = P[1]/K, z = P[2];
    if (m.tex === 'flowers' && n[2] > .6 && hh(Math.floor(x*16), Math.floor(y*16), 11) < .42){ const c = FLOWERS[Math.floor(hh(Math.floor(x*16/2), Math.floor(y*16/2), 5)*FLOWERS.length)]; buf[i] = pack(c[0]*(li < 2 ? 1 : .82), c[1]*(li < 2 ? 1 : .82), c[2]*(li < 2 ? 1 : .82)); lvl[i] = li; continue; }
    if (s.dots && hh(Math.floor(x*16/1.5), Math.floor(y*16/1.5) + Math.floor(z/1.5)*7, 13) < s.dots[1]){ const c = MAT[s.dots[0]].r[li < 2 ? 1 : 2]; buf[i] = pack(...c); lvl[i] = li; continue; }
    if (md.snowcap && n[2] > (s.roof ? .5 : .62) && !s.noSnow && s.m !== 'water' && hh(Math.floor(x*16/4), Math.floor(y*16/4) + Math.floor(z/3)*5, 17) < (s.roof ? .985 : .94)){ const c = MAT.snow.r[li < 2 ? 1 : li < 3 ? 2 : 3]; buf[i] = pack(...c); lvl[i] = li; continue; }      // snow lying on it (iq-m5-336k)
    if (s.roof){ const [cl, lv] = roofPix(s, m, P, n, li, sd, md.soot, md.snowcap); buf[i] = cl; lvl[i] = lv; continue; }
    li = Math.max(0, Math.min(4, texIdx(m, x, y, z, n, li, sd))); lvl[i] = li; buf[i] = pack(...m.r[li]); }
  // the outline: the edge of the silhouette darkest, a nearer part's edge over a farther one a step darker
  const out = new Uint32Array(buf);
  for (let i = 0; i < N; i++){ if ((i & 4095) === 4095) yield; if (id[i] < 0) continue; const px = i % CW, py = (i / CW) | 0, m = MAT[S[id[i]].m] || MAT.stone;
    if (m.glow || S[id[i]].noLine) continue;
    let edge = false, step = false;
    for (const [dx, dy] of NB4){ const x = px + dx, y = py + dy; if (x < 0 || y < 0 || x >= CW || y >= CH){ edge = true; continue; } const j = y*CW + x;
      if (id[j] < 0) edge = true; else if (T[j] - T[i] > .3 && (dy < 0 || dx < 0)) step = true; }
    /* (a hedge's leaves, view/hedgeart.js: no line where a length meets the next, a soft broken one round the rest) */
    if (S[id[i]].leafy){ const u = (px + .5 + OX)/32, t = T[i]/2, x = t + u, y = t - u; if (x < .07 || y < .07 || x > fw - .07 || y > fh - .07) continue; if (edge) out[i] = pack(...m.r[px > 0 && id[i - 1] >= 0 && (px + 1 < CW && id[i + 1] >= 0) && (py + 1 < CH && id[i + CW] >= 0) && hh(px, py, 5) < .35 ? 3 : 4]); else if (step && hh(px, py, 6) < .6) out[i] = pack(...m.r[Math.min(4, lvl[i] + 1)]); continue; }
    if (edge){ const c = m.r[4]; out[i] = pack(c[0]*.72, c[1]*.72, c[2]*.78 + 6); }
    else if (step){ const c = m.r[Math.min(4, lvl[i] + 2)]; out[i] = pack(...c); } }
  /* where two roofs meet, lead flashing down the valley; under an overhanging eave, its deep shadow on the wall (R10b) */
  if (md.front) for (let i = CW; i < N - 1; i++){ if ((i & 4095) === 4095) yield; const a = id[i]; if (a < 0) continue; const A = S[a];
    if (A.roof){ for (const j of [i + 1, i + CW]){ const b = id[j]; if (b >= 0 && b !== a && S[b].roof && Math.abs(T[j] - T[i]) < .12){ out[i] = pack(112, 118, 132); break; } } continue; }
    for (const j of [i - CW, i - 2*CW]) if (j >= 0 && id[j] >= 0 && S[id[j]].roof && T[j] >= T[i] - .3){ const c = out[i]; out[i] = pack((c & 255)*.72, ((c >> 8) & 255)*.72, ((c >> 16) & 255)*.78); break; } }
  yield;
  // window panes that light at night (a solid marked glass: R10b's ranges), and each pane's box for the street's glow
  yield; const glass = [], wr = new Map(); for (let i = 0; i < N; i++){ if ((i & 32767) === 32767) yield; if (id[i] < 0 || !out[i] || !S[id[i]].glass) continue; const w = S[id[i]].win ? WF[i] : 1; if (!w) continue; if (w === 1) glass.push(i); const x = i % CW, y = (i / CW) | 0, r = wr.get(id[i]);
    if (r){ r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); } else wr.set(id[i], [x, y, x, y]); }
  const winRects = [...wr.values()].map(([x0, y0, x1, y1]) => [x0, y0, x1 - x0 + 1, y1 - y0 + 1]);
  // the strips (as buildings: a tile-column wide, each sorted at its front-most footprint tile)
  const strips = [];
  for (let sx = 0; sx < CW; sx += TW){ if ((sx & 127) === 0) yield; let y0 = CH, y1 = -1; for (let x = sx; x < Math.min(CW, sx + TW); x++) for (let y = 0; y < CH; y++) if (out[y*CW + x]){ if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (y1 < 0) continue; strips.push({x: sx, y0, y1: y1 + 1, k: stripKey(fw, fh, Math.round((sx + OX)/TW))}); }      /* (view/steady.js stripKey, which the depth check reads too) */
  // a long feast board or bench in two-cell sections (412, view/steady.js segRects): every pixel to the section of the piece
  // its ray met, each section's pixels cut out on their own; painted whole first, so no seam or outline shows between them
  let segs = null;
  if (md.seg && fw + fh > 3){ const SR = segRects(fw, fh, md.seg), along = fh > fw, own = new Int8Array(N).fill(-1); yield;
    segs = SR.map(([dx, dy, w, h]) => ({fx: dx, fy: dy, fw: w, fh: h, x0: 1e9, y0: 1e9, x1: -1, y1: -1}));
    for (let i = 0; i < N; i++){ if (!out[i]) continue; const px = i % CW, py = (i / CW) | 0, sx = px + .5 + OX, t = T[i] > -1e8 ? T[i] : 0, a = (along ? -K*sx/32 + t*D[1] : K*sx/32 + t*D[0])/K;
      const k = Math.max(0, Math.min(SR.length - 1, Math.floor(a/md.seg))), q = segs[k]; own[i] = k; if (px < q.x0) q.x0 = px; if (px > q.x1) q.x1 = px; if (py < q.y0) q.y0 = py; if (py > q.y1) q.y1 = py; }
    yield; segs = segs.filter((q, k) => { if (q.x1 < 0) return false; q.cw = q.x1 - q.x0 + 1; q.ch = q.y1 - q.y0 + 1; q.ox = OX + q.x0; q.oy = OY + q.y0; q.px = new Uint32Array(q.cw*q.ch);
      for (let y = q.y0; y <= q.y1; y++) for (let x = q.x0; x <= q.x1; x++){ const i = y*CW + x; if (own[i] === k) q.px[(y - q.y0)*q.cw + x - q.x0] = out[i]; }
      delete q.x0; delete q.y0; delete q.x1; delete q.y1; return true; }); }
  // its shadow on the ground (drawn under everything that stands)
  let sh = null;      // (its pixels here, laid on a canvas by modelFinish: {sun, ao} soft or {px} plain, w, h, ox, oy)
  if (!md.noShadow && SHADE.on){
    /* depth everywhere (30 Oct): the sun's shadow from every part, soft at its edges, and the contact shadow (ambient
       occlusion) where the thing meets the ground, darkest under what stands on it or hangs low over it */
    /* (far: a tower's shade falls from high up, so its edge is wide and soft, never ruled across the grass, 447) */
    const far = hz > 120 ? Math.min(12, Math.round(hz/30)) : 1, reach = hz/24 + .2, pad = .32 + (far - 1)/10, gx0 = -pad, gy0 = -pad, gx1 = fw + reach + pad + .2, gy1 = fh + reach*.3 + pad + .2;
    const corners = [[gx0, gy0], [gx1, gy0], [gx0, gy1], [gx1, gy1]].map(([x, y]) => proj(x, y, 0));
    const SX0 = Math.floor(Math.min(...corners.map(c => c[0]))), SX1 = Math.ceil(Math.max(...corners.map(c => c[0]))), SY0 = Math.floor(Math.min(...corners.map(c => c[1]))), SY1 = Math.ceil(Math.max(...corners.map(c => c[1])));
    const sw = SX1 - SX0, shh = SY1 - SY0, SUNF = new Float32Array(sw*shh), AO = new Float32Array(sw*shh), UP = [0, 0, 1]; let any = false;
    const low = S.filter(s2 => !s2.noShadow && s2.bb[2] < 14);
    for (let py = 0; py < shh; py++){ if ((py & 7) === 7) yield; for (let px = 0; px < sw; px++){ const sx = px + .5 + SX0, sy = py + .5 + SY0, s = sy/8, x = (s + sx/16)/2, y = (s - sx/16)/2;
      if (x < gx0 || y < gy0 || x > gx1 || y > gy1) continue; const i = py*sw + px;
      const G = [x*K, y*K, .5]; for (const s2 of S){ if (s2.noShadow || s2.bb[5] <= 1 || !rayBox(s2.mb, G, LS)) continue; const H = hit(s2, G, LS); if (H && H[1] > 0 && H[0] < 1e8){ SUNF[i] = 1; any = true; break; } }
      // how low the nearest thing overhead is: right on the ground darkest, fading out by 14 px up
      let o = 0; for (const s2 of low){ if (x < s2.bb[0] - .02 || x > s2.bb[3] + .02 || y < s2.bb[1] - .02 || y > s2.bb[4] + .02) continue; const H = hit(s2, G, UP); if (H && H[1] > 0){ const z = Math.max(0, H[0] + .5); o = Math.max(o, 1 - z/14); if (o >= 1) break; } }
      if (o > 0){ AO[i] = o; any = true; } } }
    if (any){ blurA(SUNF, sw, shh, far, 2); blurA(AO, sw, shh, 2, 2); sh = {sun: SUNF, ao: AO, w: sw, h: shh, ox: SX0, oy: SY0}; } }
  else if (!md.noShadow){ const reach = hz/24 + .2, gx0 = -.1, gy0 = -.1, gx1 = fw + reach + .3, gy1 = fh + reach*.3 + .3;
    const corners = [[gx0, gy0], [gx1, gy0], [gx0, gy1], [gx1, gy1]].map(([x, y]) => proj(x, y, 0));
    const SX0 = Math.floor(Math.min(...corners.map(c => c[0]))), SX1 = Math.ceil(Math.max(...corners.map(c => c[0]))), SY0 = Math.floor(Math.min(...corners.map(c => c[1]))), SY1 = Math.ceil(Math.max(...corners.map(c => c[1])));
    const sw = SX1 - SX0, shh = SY1 - SY0, sb = new Uint32Array(sw*shh); let any = false; const SC = pack(20, 16, 34, 64);
    for (let py = 0; py < shh; py++) for (let px = 0; px < sw; px++){ const sx = px + .5 + SX0, sy = py + .5 + SY0, s = sy/8, x = (s + sx/16)/2, y = (s - sx/16)/2;
      if (x < gx0 || y < gy0 || x > gx1 || y > gy1) continue;
      const G = [x*K, y*K, .5]; for (const s2 of S){ if (s2.noShadow || s2.bb[5] <= 1 || !rayBox(s2.mb, G, LS)) continue; const H = hit(s2, G, LS); if (H && H[1] > 0 && H[0] < 1e8 && s2.bb[5] > 1){ sb[py*sw + px] = SC; any = true; break; } } }
    if (any) sh = {px: sb, w: sw, h: shh, ox: SX0, oy: SY0}; }
  const P2 = (x, y, z) => { const [u, v] = proj(x, y, z); return [Math.round(u - OX), Math.round(v - OY)]; };
  return {out, ox: OX, oy: OY, cw: CW, ch: CH, strips, sh, glass, winRects, chim: (md.chim || []).map(([x, y, z, k]) => [...P2(x, y, z), k]), furnAt: (md.furn || []).map(([x, y, z]) => [...P2(x, y, z), x, y]), jets: (md.jets || []).map(([x, y, z, k, r]) => [...P2(x, y, z), k, r || 0]),
    ridges: (md.perch || []).map(([x0, y0, z0, x1, y1, z1]) => [...P2(x0, y0, z0), ...P2(x1, y1, z1)]), px: CW*CH, w: fw, h: fh, hz, obj: true, segs};
}
/* a model's pixels (modelPix) laid on its canvas, its shadow on its own: the painting as it was always returned */
export function modelFinish(P){ const cv = pixPicture(P.out, P.cw, P.ch);      // (a picture with no context of its own: gfx/picture.js, iq-m5-409 memory)
  let sh = null; const S = P.sh;
  if (S && S.px){ sh = {cv: pixPicture(S.px, S.w, S.h), ox: S.ox, oy: S.oy}; }
  else if (S){ const im = shadeImage(S.sun, S.ao, S.w, S.h, .4, .62); if (im) sh = {cv: picture(im), ox: S.ox, oy: S.oy}; }
  const segs = P.segs ? P.segs.map(q => ({fx: q.fx, fy: q.fy, fw: q.fw, fh: q.fh, ox: q.ox, oy: q.oy, cw: q.cw, ch: q.ch, cv: pixPicture(q.px, q.cw, q.ch)})) : null;      // (a long board's sections, each its own picture: 412)
  const B = Object.assign({}, P, {cv, sh, segs}); delete B.out; return B; }

/* ------------------------------------------------------------------ the models */
const swapXY = s => {         // the same thing turned a quarter (x and y swapped), for things that lie along a street either way
  const t = Object.assign({}, s); t.bb = [s.bb[1], s.bb[0], s.bb[2], s.bb[4], s.bb[3], s.bb[5]];
  if (s.k === 'poly') t.pl = s.pl.map(p => [p[1], p[0], p[2], p[3]]);
  else if (s.k === 'cone'){ t.cx = s.cy; t.cy = s.cx; }
  else if (s.k === 'ell'){ t.c = [s.c[1], s.c[0], s.c[2]]; t.r = [s.r[1], s.r[0], s.r[2]]; }
  else if (s.k === 'rod'){ t.p = [s.p[1], s.p[0], s.p[2]]; t.a = [s.a[1], s.a[0], s.a[2]]; }
  if (s.cut) t.cut = s.cut.map(swapXY); return t; };
/* a wheel standing upright (redrawn 30 Oct): an iron tyre round a wooden felloe, spokes from a turned hub, an iron cap
   on the axle; its axle along ax ('x' or 'y'), centre (cx, cy) on the ground, radius r px */
function wheel(cx, cy, r, ax, m, out, turn){ /* turn: the spokes turned on by a share of a spoke's step (a cart on the move: its wheels roll) */ const t = r >= 7 ? .075 : .06, [dx, dy] = ax === 'x' ? [t, 0] : [0, t];
  const A = k => [cx - dx*k, cy - dy*k, r], B = k => [cx + dx*k, cy + dy*k, r];
  out.push(rod(A(1), B(1), r, 'iron', {cut: [rod(A(2), B(2), r - 1.1, 'iron')]}));                         // the tyre
  out.push(rod(A(.8), B(.8), r - 1, m || 'oak', {cut: [rod(A(2), B(2), r - 2.6, 'oak')]}));                // the felloe
  const n = r >= 9 ? 10 : r >= 6 ? 8 : 6, hub = Math.max(1.5, r*.22);
  for (let k = 0; k < n; k++){ const a = (k + .5 + (turn || 0))/n*Math.PI*2, c = Math.cos(a), s = Math.sin(a), at = rr => ax === 'x' ? [cx, cy + c*rr/K, r + s*rr] : [cx + c*rr/K, cy, r + s*rr];
    out.push(rod(at(hub*.7), at(r - 2), r >= 8 ? .7 : .55, 'wood', {noLine: true})); }                    // the spokes
  out.push(rod(A(1.6), B(1.6), hub, m || 'oak'), rod(A(2.3), B(2.3), hub*.55, 'iron')); }                    // the hub and its cap
/* a horse standing along +x (head at +x), feet on the ground at x0..x0 + 1.5, centred on y; frame swings its legs;
   p (iq-m5-324, the user: "the animals don't move"), a pose at its ease: k the head lowered to the grass (0 to 1), look
   the head turned to one side, tail swished to one side, cock a hind hoof rested on its toe, stamp a fore hoof lifted,
   ear the ears laid back; the feet that bear its weight never move */
function horse(x0, y, coat, frame, out, p){ const H = 22, L = 1.35, mx = x0 + L/2, sw = frame ? 3 : -3; p = p || {};
  const k = p.k || 0, ly0 = (p.look || 0)*.1, hx = x0 + L*(1.12 + .1*k), hz = H + 11 - 15*k + (p.look ? 1.5 : 0), hy = y + ly0;
  out.push(ell(mx, y, H, L*.48, .26, 7.5, coat));                                              // the body
  out.push(ell(x0 + L*.92, y, H + 8 - 4*k, .2, .15, 7, coat), rod([x0 + L*.8, y, H + 3], [x0 + L*(1.02 + .08*k), y + ly0*.6, H + 13 - 12*k], 4.2, coat));        // the neck, bowed when it grazes
  out.push(ell(hx, hy, hz, .24, .1, 3.6, coat), ell(hx + L*.08, hy, hz - 2 - 2*k, .1, .08, 2.6, coat));                    // the head and muzzle
  const ex = hx - L*.08 - (p.ear ? .05 : 0), ez = hz + 4, et = p.ear ? 1 : 2;
  out.push(rod([ex, hy - .06, ez], [ex + (p.ear ? -.06 : .02), hy - .06, ez + et], 1, coat), rod([ex, hy + .06, ez], [ex + (p.ear ? -.06 : .02), hy + .06, ez + et], 1, coat));   // ears
  out.push(rod([x0 + L*.82, y, H + 14 - 6*k], [x0 + L*(.98 + .06*k), y + ly0*.5, H + 6 - 8*k], 2.2, 'mane'), rod([x0 + .02, y, H + 4], [x0 - .18 + Math.abs(p.tail || 0)*.04, y + (p.tail || 0)*.16, H - 10 + Math.abs(p.tail || 0)*3], 2, 'mane'));    // mane and tail
  for (const [lx, ly, ph, i] of [[x0 + L*.2, y - .13, 1, 0], [x0 + L*.2, y + .13, -1, 1], [x0 + L*.8, y - .13, -1, 2], [x0 + L*.8, y + .13, 1, 3]]){ const d = sw*ph/K;
    if (p.cock && i === 1){ out.push(rod([lx, ly, H - 4], [lx + .02, ly, 9], 2, coat), rod([lx + .02, ly, 9], [lx + .1, ly, 4], 1.4, coat), box(lx + .06, ly - .05, 2.2, lx + .16, ly + .05, 4.2, 'black')); continue; }      // a hind hoof rested on its toe
    if (p.stamp && i === 3){ out.push(rod([lx, ly, H - 4], [lx + .06, ly, 10], 2, coat), rod([lx + .06, ly, 10], [lx + .02, ly, 5], 1.4, coat), box(lx - .03, ly - .05, 3.5, lx + .07, ly + .05, 5.5, 'black')); continue; }      // a fore hoof lifted to stamp
    out.push(rod([lx, ly, H - 4], [lx + d*.5, ly, 8], 2, coat), rod([lx + d*.5, ly, 8], [lx + d, ly, 1.5], 1.4, coat), box(lx + d - .05, ly - .05, 0, lx + d + .05, ly + .05, 2, 'black')); }
  out.push(rod([x0 + L*.62, y - .27, H + 2], [x0 + L*.62, y + .27, H + 2], 2.4, 'leather', {noLine: true}));         // the collar strap
  out.push(ell(x0 + L*.86, y, H + 5, .1, .27, 4, 'leather'));                                                         // the collar
  return out; }
/* an animal's poses at its ease, by index (p above), and the order it goes through them: each segment [pose, seconds];
   a tethered horse or mule picks its way through these on its own clock (idlePose), so no two move in step */
export const EASE_POSES = [{}, {tail: -1}, {tail: 1}, {k: .5}, {k: 1}, {k: 1, tail: 1}, {look: -1}, {look: 1}, {cock: 1}, {ear: 1}, {stamp: 1}, {k: 1, ear: 1}];
const EASE_RUN = [[0, 3], [1, .3], [2, .3], [1, .3], [0, 2.5], [3, .5], [4, 2.5], [5, .3], [4, .3], [5, .3], [4, 2], [11, .3], [4, 1.5], [3, .5], [0, 2], [6, 1.6], [0, .6], [7, 1.4], [0, 1.5], [9, .25], [0, 2],
  [8, 5], [0, 1.5], [2, .3], [1, .3], [0, 2], [10, .35], [0, .4], [10, .3], [0, 3], [3, .5], [4, 3.5], [3, .5], [0, 2.5], [6, 1.2], [0, 2]];
const EASE_LEN = EASE_RUN.reduce((a, q) => a + q[1], 0);
export function idlePose(now, ph){ const T = (now + ph*EASE_LEN) % EASE_LEN; let t = T; for (const [i, d] of EASE_RUN){ if (t < d) return i; t -= d; } return 0; }
/* the models with an animal standing in them, and whether this variant has one (view/world.js draws them at their ease) */
export const AT_EASE_MODELS = {hitchrail: v => lookOf(v) % 2 === 1, packmule: () => true};
/* (twice the art, 15 Dec, the user: "anything living is not static right, there are tiny movements etc?") the creatures
   in the new pieces (view/more): the pose being painted, which each creature drawn takes in turn by easeNext, so in a
   piece with several no two move alike and at any beat some keep still; pose 0 (the piece as first painted) is every
   creature at rest. A piece whose creatures are small on a big building paints fewer poses (EASE_FEW), its picture
   being large: the 12 poses folded onto 6 */
const EASE_NOW = {p: 0, i: 0};
export const EASE_FEW = [0, 1, 2, 4, 4, 4, 6, 7, 0, 1, 0, 4];
export function easeNext(){ const p = EASE_NOW.p, i = EASE_NOW.i++; if (!p) return {}; if (!i) return EASE_POSES[p] || {};
  const h = Math.imul(p*31 + i*7 + 3, 2654435761) >>> 0; return (h >>> 9) % 5 < 2 ? {} : EASE_POSES[(p + i*5) % EASE_POSES.length] || {}; }
export function easeLive(id, few){ AT_EASE_MODELS[id] = few ? () => EASE_FEW : () => true; }
/* a pack mule (iq-m5-100) along +x: shorter than a horse, long ears and a pale muzzle, a pack saddle with two panniers
   and a rolled bundle on top */
function mule(x0, y, coat, out, p){ const H = 16, L = 1.1, mx = x0 + L/2; p = p || {};
  const k = p.k || 0, ly0 = (p.look || 0)*.08, hx = x0 + L*(1.1 + .1*k), hz = H + 8 - 11*k + (p.look ? 1 : 0), hy = y + ly0;
  out.push(ell(mx, y, H, L*.47, .23, 6.2, coat), ell(x0 + L*.92, y, H + 6 - 3*k, .16, .12, 5.6, coat), rod([x0 + L*.8, y, H + 2], [x0 + L*(1.0 + .08*k), y + ly0*.6, H + 9 - 9*k], 3.4, coat));
  out.push(ell(hx, hy, hz, .21, .09, 3, coat), ell(hx + L*.09, hy, hz - 1.2 - 2*k, .09, .07, 2.2, 'cream'));
  const ex = hx - L*.07, ez = hz + 2, eb = p.ear ? -.09 : -.05;
  out.push(rod([ex, hy - .06, ez], [ex + eb, hy - .09, ez + (p.ear ? 5 : 7)], 1, coat), rod([ex, hy + .06, ez], [ex + eb, hy + .09, ez + (p.ear ? 5 : 7)], 1, coat));      // the long ears
  out.push(rod([x0 + L*.82, y, H + 10 - 5*k], [x0 + L*(.97 + .06*k), y + ly0*.5, H + 4 - 6*k], 1.4, 'mane'), rod([x0 + .02, y, H + 1], [x0 - .1, y + (p.tail || 0)*.12, H - 9 + Math.abs(p.tail || 0)*2], 1.1, 'mane'));
  [[x0 + L*.2, y - .12], [x0 + L*.2, y + .12], [x0 + L*.8, y - .12], [x0 + L*.8, y + .12]].forEach(([lx, ly], i) => {
    if (p.cock && i === 1) out.push(rod([lx, ly, H - 4], [lx + .08, ly, 3.5], 1.7, coat), box(lx + .03, ly - .05, 2, lx + .13, ly + .05, 4, 'black'));      // a hind hoof rested
    else if (p.stamp && i === 3) out.push(rod([lx, ly, H - 4], [lx + .04, ly, 4.5], 1.7, coat), box(lx - .01, ly - .05, 3, lx + .09, ly + .05, 5, 'black'));      // a fore hoof lifted
    else out.push(rod([lx, ly, H - 4], [lx, ly, 1.5], 1.7, coat), box(lx - .05, ly - .05, 0, lx + .05, ly + .05, 2, 'black')); });
  out.push(box(mx - .26, y - .25, H + 3, mx + .26, y + .25, H + 6.5, 'red', {noLine: true}));      // the saddle cloth
  for (const s of [-1, 1]) out.push(box(mx - .22, y + s*.26 - .07, H - 5, mx + .22, y + s*.26 + .07, H + 5, 'leather'));      // the panniers
  out.push(rod([mx - .24, y, H + 9], [mx + .24, y, H + 9], 3, 'canvas'), rod([mx - .1, y - .26, H + 9], [mx - .1, y + .26, H + 9], .4, 'rope', {noLine: true}));
  return out; }
/* goods (redrawn 30 Oct): a sack of grain or flour, tied at the neck, standing or lying (r tiles) */
function sack(x, y, z, r, up, m, out){      /* (447: a fat bag pulled in at the neck by its cord, the mouth flaring over it; it read as a pale spike) */
  if (up) out.push(ell(x, y, z + 4.4, r*1.1, r*1.05, 4.8, m), cone(x, y, r*.9, r*.36, z + 6.6, z + 10.4, m, {noLine: true}), cyl(x, y, r*.42, z + 10, z + 11.2, 'leather', {noLine: true}), cone(x, y, r*.34, r*.62, z + 11.2, z + 13.6, m));
  else out.push(ell(x, y, z + 3.8, r*1.3, r*.95, 4.2, m), rod([x + r*1.05, y, z + 4], [x + r*1.25, y, z + 4.2], r*7, 'leather', {noLine: true}), ell(x + r*1.6, y, z + 4.4, r*.4, r*.5, 2.2, m)); }
/* a felled log lying along y, its sawn end pale towards +y (447: dark ends made a wood pile read as a cupboard or a
   chair) */
function log(x, y0, y1, z, r, out){ out.push(rod([x, y0, z], [x, y1, z], r, 'bark'), rod([x, y1, z], [x, y1 + .015, z], r*.8, 'cloth', {noLine: true})); }
/* a small cask on its side along y, its head towards +y */
function keg(x, y0, y1, z, r, out){ const L = y1 - y0; out.push(rod([x, y0, z], [x, y1, z], r, 'wood'), rod([x, y1, z], [x, y1 + .012, z], r*.8, 'rope', {noLine: true})); for (const f of [.18, .78]) out.push(rod([x, y0 + L*f, z], [x, y0 + L*f + .05, z], r*1.06, 'iron', {noLine: true})); }
/* a wicker basket heaped with fruit, greens or loaves (r tiles) */
function basket(x, y, z, r, fm, sd, out){
  out.push(cone(x, y, r*.78, r, z, z + 5, 'straw', {cut: [cyl(x, y, r*.84, z + 2, z + 20, 'straw')]}), cyl(x, y, r*1.03, z + 4.2, z + 5.1, 'wood', {noLine: true}));
  if (fm === 'bread'){ for (let k = 0; k < 3; k++){ const a = k*2.1 + hh(k, sd, 3); out.push(ell(x + Math.cos(a)*r*.38, y + Math.sin(a)*r*.38, z + 5.4, r*.42, r*.26, 2.2, 'bread')); } return; }
  const fr = fm === 'pumpkin' ? 3 : fm === 'cabbage' ? 2.7 : 2;
  for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2 + hh(k, sd, 4), q = r*.5; out.push(sph(x + Math.cos(a)*q, y + Math.sin(a)*q, z + 4.6 + hh(k, sd, 5), fr, fm)); }
  out.push(sph(x, y, z + 6.8, fr, fm)); }
/* a slatted crate with a lid, or open with what it holds heaped in it */
function crate2(x0, y0, z, sx, sy, hgt, out, open, m){ const x1 = x0 + sx, y1 = y0 + sy;
  out.push(box(x0, y0, z, x1, y1, z + hgt, m || 'wood', open ? {cut: [box(x0 + .03, y0 + .03, z + 2, x1 - .03, y1 - .03, z + 30, 'wood')]} : null));
  for (const f of [.28, .72]) out.push(box(x0 - .008, y0 - .008, z + hgt*f - .5, x1 + .008, y1 + .008, z + hgt*f + .5, 'oak', {noLine: true}));
  if (open){ const fr = open === 'pumpkin' ? 2.8 : 2.2; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) out.push(sph(x0 + sx*(i + .5)/3, y0 + sy*(j + .5)/2, z + hgt - .6, fr, open)); }
  else out.push(box(x0 - .01, y0 - .01, z + hgt, x1 + .01, y1 + .01, z + hgt + 1, 'oak')); }
/* a cart's load (redrawn 30 Oct), on the bed from (x0, y0) to (x1, y1) at height z */
function load(kind, x0, y0, x1, y1, z, sd, out){ const xm = (x0 + x1)/2, ym = (y0 + y1)/2, L = x1 - x0, Wd = y1 - y0, h = k => hh(k, sd, 61);
  if (kind === 'hay'){        // hay piled over the racks, combed down the sides, wisps hanging loose
    out.push(ell(xm, ym, z + 9, L/2 + .1, Wd/2 + .16, 15, 'hay'), ell(xm - L*.18, ym - .04, z + 20, L*.3, Wd*.42, 8, 'hay'), ell(xm + L*.2, ym + .05, z + 19, L*.27, Wd*.4, 7.5, 'hay'));
    for (let k = 0; k < 8; k++){ const x = x0 + .08 + h(k)*(L - .16), up = h(k + 9) < .5, y = up ? y0 - .15 : y1 + .15;
      out.push(rod([x, y, z + 7 + h(k + 3)*8], [x + (h(k + 5) - .5)*.12, y + (up ? -.04 : .04), z + h(k + 4)*3], .6, 'straw', {noLine: true})); }
    return; }
  if (kind === 'logs'){ for (const [dy, dz] of [[.17, 3.4], [.39, 3.4], [.61, 3.4], [.83, 3.4], [.28, 9.6], [.5, 9.6], [.72, 9.6], [.39, 15.6], [.61, 15.6]]){ const y = y0 + dy*Wd;
      out.push(rod([x0 - .12, y, z + dz], [x1 + .12, y, z + dz], 3.3, 'bark'), rod([x1 + .1, y, z + dz], [x1 + .13, y, z + dz], 2.6, 'wood', {noLine: true})); }
    out.push(rod([xm, y0 - .02, z + 2], [xm, y0 - .02, z + 18], .7, 'iron', {noLine: true}), rod([xm, y1 + .02, z + 2], [xm, y1 + .02, z + 18], .7, 'iron', {noLine: true}));       // the chain over them
    return; }
  if (kind === 'barrels'){ const n = Math.max(1, Math.round(L/.38)), r = Math.min(.17, L/n*.44), rows = Wd > .45 ? [y0 + Wd*.27, y1 - Wd*.27] : [ym];
    for (let i = 0; i < n; i++) for (const y of rows) barrel(x0 + (i + .5)*L/n, y, z, r, 11, out);
    if (n > 2) barrel(xm, ym, z + 11.6, r*.9, 9, out); return; }
  if (kind === 'sacks'){ const n = Math.max(1, Math.round(L/.3));
    for (let i = 0; i < n; i++) for (const [j, y] of [[0, y0 + Wd*.28], [1, y1 - Wd*.28]]) sack(x0 + (i + .5)*L/n - (j ? 0 : .04), y, z, .12, h(i*3 + j + 20) < .45, h(i*2 + j) < .7 ? 'canvas' : 'cloth', out);
    if (n > 1) sack(xm - L*.12, ym, z + 7, .13, false, 'canvas', out); return; }
  if (kind === 'produce'){ const n = Math.max(1, Math.round(L/.32)), r = Math.min(.15, L/n*.44);
    for (let i = 0; i < n; i++) for (const [j, y] of [[0, y0 + Wd*.28], [1, y1 - Wd*.28]]){ const k = h(i*5 + j); basket(x0 + (i + .5)*L/n, y, z, r, k < .3 ? 'apple' : k < .55 ? 'cabbage' : k < .78 ? 'pumpkin' : 'bread', sd + i*2 + j, out); }
    return; }
  if (kind === 'crates'){ const n = Math.max(1, Math.round(L/.36)), cw = L/n;
    for (let i = 0; i < n; i++) for (const [yy, ww] of Wd > .45 ? [[y0 + .01, Wd/2 - .02], [ym + .01, Wd/2 - .02]] : [[y0 + .01, Wd - .02]]){ const k = h(i*7 + Math.round(yy*10));
      crate2(x0 + i*cw + .015, yy, z, cw - .03, ww, 7.5, out, k < .45 ? ['apple', 'cabbage', 'pumpkin'][i % 3] : null, k > .8 ? 'oak' : 'wood'); }
    if (n > 1) crate2(x0 + cw*.4, y0 + .04, z + 7.5, Math.min(cw, .32), Wd*.46, 6.5, out, null, 'oak'); return; }
  if (kind === 'cloth'){ const C = ['red', 'blue', 'ochre', 'green', 'purple', 'cream'], n = Math.max(2, Math.round(L/.16));
    for (let i = 0; i < n; i++) out.push(rod([x0 + (i + .5)*L/n, y0 + .03, z + 2.6], [x0 + (i + .5)*L/n, y1 - .03, z + 2.6], 2.5, C[Math.floor(h(i)*C.length)]));
    for (let i = 0; i < n - 2; i += 2) out.push(rod([x0 + (i + 1)*L/n, y0 + .08, z + 7], [x0 + (i + 1)*L/n, y1 - .08, z + 7], 2.4, C[Math.floor(h(i + 30)*C.length)])); return; }
}
/* a cart along +x (redrawn 30 Oct): sills and a planked bed at height bz, boarded sides on stakes (or hay racks), two or
   four spoked wheels (the front pair smaller), shafts forward to a horse, a pole or handles, or propped level on a
   stick; o.side: the height of the side boards above the bed */
function cart(o, out){ const {x0, len, y0, wid, kind, sd} = o, bz = o.bz || 12, wz = o.wheel || 10, x1 = x0 + len, y1 = y0 + wid, ym = (y0 + y1)/2, sh = o.side == null ? 5.5 : o.side, top = bz + 1.6 + sh;
  out.push(box(x0 + .03, y0 + .08, bz - 2.2, x1 - .02, y0 + .16, bz, 'oak'), box(x0 + .03, y1 - .16, bz - 2.2, x1 - .02, y1 - .08, bz, 'oak'));        // the sills
  const np = Math.max(3, Math.round(len/.17)); for (let k = 0; k < np; k++) out.push(box(x0 + k*len/np, y0, bz, x0 + (k + 1)*len/np, y1, bz + 1.6, k % 2 ? 'wood' : 'oak', {noLine: k > 0}));      // the bed's planks
  const racks = kind === 'hay' || kind === 'logs';
  if (!racks){       // boarded sides, two boards on stakes, a front board and a tailboard
    for (const [ya, yb] of [[y0, y0 + .05], [y1 - .05, y1]]){ out.push(box(x0, ya, bz + 1.6, x1, yb, bz + 1.6 + sh*.48, 'wood'), box(x0, ya, bz + 1.6 + sh*.55, x1, yb, top, 'wood'));
      for (let x = x0 + .04; x < x1; x += Math.max(.26, len/5)) out.push(box(x - .025, ya - .02, bz - 1.5, x + .025, yb + .02, top + 1.2, 'oak')); }
    out.push(box(x0, y0, bz + 1.6, x0 + .05, y1, top, 'wood'), box(x1 - .05, y0, bz + 1.6, x1, y1, top - 1, 'wood'), box(x1 - .055, y0 + .04, top - 3, x1 + .005, y1 - .04, top - 2.2, 'oak', {noLine: true})); }
  else {             // hay racks: rails on uprights along each side, a ladder leaning out at each end
    for (const y of [y0 - .02, y1 + .02]){ out.push(rod([x0 - .02, y, top + 2], [x1 + .02, y, top + 2], .9, 'wood'), rod([x0, y, bz + 5], [x1, y, bz + 5], .8, 'wood', {noLine: true}));
      for (let x = x0 + .05; x <= x1; x += len/5) out.push(rod([x, y, bz], [x, y, top + 2.6], .75, 'oak')); }
    for (const [xa, xb] of [[x0, x0 - .2], [x1, x1 + .18]]){ for (const y of [y0 + .06, y1 - .06]) out.push(rod([xa, y, bz + 1], [xb, y, bz + 24], .8, 'oak'));
      for (const z of [8, 14, 20]) out.push(rod([xa + (xb - xa)*(z - 1)/23, y0 + .06, bz + z], [xa + (xb - xa)*(z - 1)/23, y1 - .06, bz + z], .6, 'wood', {noLine: true})); } }
  // the wheels, the axles under the bed
  const wx = o.four ? [x0 + .3, x1 - .3] : [x0 + len*.5];
  for (const x of wx){ const r = o.four && x > x0 + len/2 ? wz*.84 : wz; for (const y of [y0 - .09, y1 + .09]) wheel(x, y, r, 'y', 'oak', out, o.horse && o.frame ? .5 : 0); out.push(rod([x, y0 - .04, r], [x, y1 + .04, r], 1.3, 'iron', {noLine: true}), box(x - .07, y0 + .1, Math.min(r, bz - 2.2), x + .07, y1 - .1, bz - 1.8, 'oak')); }
  if (kind === 'cover'){     // a canvas tilt on hoops: the hoops show through as ribs, the front laced open on the dark inside
    const R = wid*K*.5 + .6, zc = top + 6, below = [box(x0 - .5, y0 - .8, zc - 60, x1 + .5, y1 + .8, zc, 'canvas')], mouth = [rod([x1 - .07, ym, zc], [x1 + .2, ym, zc], R - 1.6, 'canvas'), box(x1 - .07, y0 + .07, top - 1, x1 + .2, y1 - .07, zc, 'canvas')];
    out.push(box(x0 + .02, y0 - .015, top - 2.5, x1 - .02, y1 + .015, zc, 'canvas', {cut: mouth}), rod([x0 + .02, ym, zc], [x1 - .02, ym, zc], R, 'canvas', {cut: below.concat(mouth)}));
    for (const f of [.03, .27, .51, .75, .97]){ const x = x0 + len*f; out.push(rod([x - .022, ym, zc], [x + .022, ym, zc], R + .6, 'cloth', {cut: below.concat([rod([x - .1, ym, zc], [x + .1, ym, zc], R - .4, 'cloth')]), noLine: true}),
      box(x - .022, y0 - .03, top - 2.5, x + .022, y0 + .01, zc, 'cloth', {noLine: true}), box(x - .022, y1 - .01, top - 2.5, x + .022, y1 + .03, zc, 'cloth', {noLine: true})); }
    out.push(box(x1 - .2, y0 + .05, top - 2, x1 - .17, y1 - .05, zc + R - 1, 'soot', {noLine: true}));                    // the dark inside, seen through the laced-back front
    for (const f of [.15, .39, .63, .87]) out.push(rod([x0 + len*f, y1 + .02, top + 1], [x0 + len*f + .05, y1 + .025, top - 1.5], .7, 'rope', {noLine: true}));      // the lashings down the side
    load('crates', x1 - .3, y0 + .08, x1 - .06, y1 - .08, bz + 1.6, sd, out); }
  else if (kind === 'market'){ load('produce', x0 + .06, y0 + .06, xm0(x0, x1), y1 - .06, bz + 1.6, sd, out); load('sacks', xm0(x0, x1) + .02, y0 + .06, x1 - .06, y1 - .06, bz + 1.6, sd, out); }
  else if (kind) load(kind, x0 + .06, y0 + .06, x1 - .06, y1 - .06, bz + 1.6, sd, out);
  // shafts: forward to a horse's collar, handles at a carter's hip, or down on the ground; o.prop: propped level on a stick
  if (o.pole && !o.horse){ out.push(rod([x1 - .05, ym, bz - 1], [x1 + .62, ym + .06, 1.4], 1.2, 'oak'), rod([x1 + .5, ym - .12, 2], [x1 + .5, ym + .2, 2.2], .7, 'oak', {noLine: true})); }
  else { const sx = o.horse ? x1 + 1.4 : o.hand ? x1 + .5 : x1 + .62, ez = o.horse ? 22 : o.hand ? 15 : o.prop ? bz - 2 : 1.2;
    for (const y of [ym - .27, ym + .27]){ const ey = o.horse ? ym + (y < ym ? -.24 : .24) : y; out.push(rod([x0 + .1, y, bz - 1], [x1, y, bz - 1], 1.1, 'oak', {noLine: true}), rod([x1 - .05, y, bz - 1], [sx, ey, ez], 1.1, 'wood'));
      if (o.hand) out.push(rod([sx - .08, ey, ez - .5], [sx + .02, ey, ez + .2], 1.4, 'leather', {noLine: true})); }
    out.push(rod([x1 + .3, ym - .27, (bz - 1)*.6 + ez*.4], [x1 + .3, ym + .27, (bz - 1)*.6 + ez*.4], .7, 'wood', {noLine: true}));
    if (o.prop) out.push(rod([sx - .08, ym, ez], [sx + .02, ym, 0], 1, 'oak'), rod([sx - .08, ym - .27, ez], [sx - .08, ym + .27, ez], .8, 'oak', {noLine: true})); }
  if (o.horse){ horse(x1 + .25, ym, o.coat || 'bay', o.frame || 0, out);
    for (const y of [ym - .22, ym + .22]) out.push(rod([x1 + .9, y, 21], [x1 + .02, y, bz + 2], .55, 'leather', {noLine: true})); }         // the traces
  if (o.driver){ const dx = x1 - .25; out.push(box(dx - .12, ym - .25, top, dx + .12, ym + .25, top + 2, 'wood'), ell(dx, ym, top + 8, .13, .12, 7, o.driver), sph(dx + .02, ym, top + 17.5, 3.4, 'skin'), cone(dx + .02, ym, .17, .1, top + 19.5, top + 23.5, 'straw'),
    rod([dx + .05, ym - .1, top + 7], [dx + .3, ym - .08, top + 5], 1, o.driver, {noLine: true}), rod([dx + .05, ym + .1, top + 7], [dx + .3, ym + .08, top + 5], 1, o.driver, {noLine: true})); }
}
const xm0 = (x0, x1) => x0 + (x1 - x0)*.58;
/* a striped awning on a frame over (x0, y0)-(x1, y1), high at the back (y0) and low at the front (y1), a scalloped
   valance along the front edge; colours m1 and m2 in stripes down the slope */
function awning(x0, y0, x1, y1, zHi, zLo, m1, m2, out, keep){ const n = Math.max(2, Math.round((x1 - x0)/.3)), sw = (x1 - x0)/n, o = keep ? {keep: 1} : null;
  for (let k = 0; k < n; k++){ const a = x0 + k*sw, b = a + sw, m = k % 2 ? m2 : m1;
    out.push(pent(a, y0, b, y1, zHi, zLo, 'y', m, o), box(a, y1 - .015, zLo - 4.6, b, y1 + .015, zLo, m, Object.assign({noLine: true}, o || {})));
    out.push(ell((a + b)/2, y1, zLo - 4.6, sw*.5, .02, 1.8, m, Object.assign({noLine: true, noShadow: true}, o || {}))); }
  out.push(rod([x0, y1 + .01, zLo - .4], [x1, y1 + .01, zLo - .4], .7, 'oak', {noLine: true})); }
/* every model is built facing as it was first drawn (its front, src/world/catalogue.js FRONT); its turns are made from
   that build by art() (turnModel), so old calls that built their own quarter-turn (turn(s, v >= 4)) keep it as built */
const turn = (list) => list;
/* a crown of leaves (iq-m5-029): a core and clumps round it and on top, each its own rounded mass so the crown reads as
   lumps of foliage lit from above with shade between them; (cx, cy) tiles, z px the crown's middle, R tiles, Rz px */
function crown(cx, cy, z, R, Rz, n, m, sd, out, o){ o = o || {};
  out.push(ell(cx, cy, z, R*.78, R*.78, Rz*.78, m, o.dots ? {dots: o.dots} : null));
  for (let k = 0; k < n; k++){ const a = (k + hh(k, sd, 1)*.7)/n*Math.PI*2 + (o.a0 || 0), rr = R*(.42 + .22*hh(k, sd, 2)), zz = z + (hh(k, sd, 3) - .45)*Rz*.9, s = R*(.36 + .16*hh(k, sd, 4));
    out.push(ell(cx + Math.cos(a)*rr, cy + Math.sin(a)*rr, zz, s, s, s*K*(o.flat || .8), m, o.dots ? {dots: o.dots} : null)); }
  const t = R*.44; out.push(ell(cx + (hh(9, sd, 5) - .5)*R*.3, cy + (hh(9, sd, 6) - .5)*R*.3, z + Rz*.62, t, t, t*K*(o.flat || .8), m, o.dots ? {dots: o.dots} : null)); }
/* leaves or petals fallen round a tree: flat flecks on the ground */
function fallen(cx, cy, R, m, sd, n, out){ for (let k = 0; k < n; k++){ const a = hh(k, sd, 7)*Math.PI*2, rr = R*(.3 + .6*hh(k, sd, 8)); out.push(ell(cx + Math.cos(a)*rr, cy + Math.sin(a)*rr, 0, .07, .05, .7, m, {noShadow: true, noLine: true})); } }
/* a low stone wall a tile long along x (the polish sweep, 30 Oct): stones laid in courses on their mortar and rubble
   core, each stone its own length and tone with the joints showing between, moss up from the foot and grass at it.
   look & 15: 0-7 whole (a town's garden or churchyard wall; the Guild Quarter's estate wall mended): a neat coping
   along the top; look % 4: 0 as built, 1 patched with new stones, 2 mossy, 3 ivy up its face. 8-15 broken (an old
   foundation's wall, the estate's wall in the ruin): the top broken down unevenly, a stone gone from the face here and
   there, moss over the top, grass and weeds rooted in it, a stone or two fallen out on the grass, as the ruined hall
   walls are drawn (tools/art/hallart.py worn). A broken wall's height at each end is the look's (bit 1 the start, bit 2
   the end: two courses or three) and bit 4 a dip in its middle, so src/sim/hallgrid.js, choosing each cell's ends from
   the cell boundaries it shares, lays a run that rises and falls along its length as one wall gone to ruin */
const WALL = {y0: .3, y1: .7}, STONES = ['rstone', 'rstone2', 'rstone3', 'rstone', 'rstone2'];
const smooth = t => t*t*(3 - 2*t);
function lowWall(look, s){ look &= 15; const ruin = look >= 8, k = look & 7, h = (a, b) => hh(a, b, 300 + look);
  const L = k & 1 ? 3.3 : 2.2, R = k & 2 ? 3.3 : 2.2, dip = k & 4, xs = .25 + h(7, 7)*.5;
  const prof = !ruin ? () => 3 : x => L + (R - L)*smooth(x) - (dip ? 1.25*Math.exp(-(((x - .5)/.16)**2)) : 0) + (L + R < 5 && !dip ? 1.1*Math.exp(-(((x - xs)/.12)**2)) : 0);
  const mos = ruin ? [.1, .03, 0, 0] : k % 4 === 2 ? [.18, .07, 0, 0] : [.06, 0, 0, 0], CH = 4, top = [];
  s.push(ell(.5, .5, 0, .5, .3, ruin || k % 4 === 2 ? 1.6 : 1.1, 'turf', {noShadow: true, noLine: true}));               // the grass grown up at its foot
  for (let c = 0; c < 4; c++){ const z0 = c ? c*CH + .9 : 0, z1 = (c + 1)*CH; let x = c % 2 ? -(.12 + h(c, 9)*.1) : 0, i = 0, run = null;
    const core = () => { if (run) s.push(box(run[0], WALL.y0 + .035, Math.max(0, z0 - 1), run[1], WALL.y1 - .035, z1 - .4, 'mortar', {noLine: true})); run = null; };
    while (x < 1 - 1e-6){ const len = .26 + .16*h(c, i), a = Math.max(0, x), b = Math.min(1, x + len), mid = (a + b)/2, n = prof(mid) + (ruin && c >= 2 ? (h(c, i + 40) - .5)*.6 : 0); x += len; i++;
      if (b - a < .05 || n < c + 1){ core(); continue; }
      const ga = a > 0 || c % 2 === 0 ? .022 : 0, gb = b < 1 || c % 2 === 0 ? .022 : 0, last = ruin && n < c + 2, hole = ruin && !last && c === 1 && h(c, i + 70) < .1;
      const m = !ruin && k % 4 === 1 && h(c, i + 90) < .3 ? 'rnew' : STONES[Math.floor(h(c, i + 20)*5)], j0 = h(c, i + 30)*.02, j1 = h(c, i + 50)*.02;
      const zt = z1 - (last ? h(c, i + 60)*1.1 : 0), dt = mos[c] || last ? {dots: ['moss', Math.max(mos[c], last ? .1 : 0)]} : null;
      if (hole) s.push(box(a + ga, WALL.y0 - j0 + .08, z0, b - gb, WALL.y1 - .1, zt, 'mortar'));                                // a stone gone from the face
      else s.push(box(a + ga, WALL.y0 - j0, z0, b - gb, WALL.y1 + j1, zt, m, dt));
      if (!run) run = [a, b]; else run[1] = b;
      if (last) top.push([mid, zt, b - a]); }
    core(); }
  if (!ruin){ for (let q = 0; q < 2; q++){ const a = q*.5 + .016, b = q*.5 + .484, m = k % 4 === 1 && q ? 'rnew' : 'rstone';      // the coping: slabs over the top, weathered round
      s.push(box(a - .016, .27, 12, b + .016, .73, 13.6, m, k % 4 === 2 ? {dots: ['moss', .12]} : null), box(a, .32, 13.6, b, .68, 14.6, m)); }
    if (k % 4 === 3) for (let i = 0; i < 9; i++){ const x = .08 + h(i, 111)*.84, z = 1 + h(i, 112)*9; s.push(ell(x, WALL.y1 + .03, z, .07, .025, 1.6 + h(i, 113), i % 3 ? 'hedge' : 'yew', {noLine: i % 2 === 1})); } }
  // grass and weeds at the foot, and (broken) rooted in the top; a stone or two fallen out of it lying on the grass
  for (let i = 0, n = ruin ? 3 : 2; i < n; i++){ const x = .1 + h(i, 121)*.8, y = h(i, 122) < .6 ? WALL.y1 + .06 : WALL.y0 - .06, l = 2.5 + h(i, 123)*2.5;
    s.push(rod([x, y, 0], [x + (h(i, 124) - .5)*.08, y + (y > .5 ? .05 : -.05), l], .5, i % 2 ? 'hedge' : 'moss', {noLine: true})); }
  if (ruin){ top.forEach(([x, z, w], i) => { const q = h(i, 131); if (q < .3) s.push(rod([x - w*.2, .5, z], [x - w*.2 + (h(i, 132) - .5)*.06, .5 + (h(i, 133) - .5)*.1, z + 2 + h(i, 134)*3], .5, 'hedge', {noLine: true}));
      else if (q < .55) s.push(ell(x, .5, z + .4, w*.3, .1, 1, 'moss', {noLine: true})); });
    for (let i = 0, nr = dip ? 2 : 1; i < nr; i++){ const a = h(i, 141)*Math.PI, x = .2 + h(i, 142)*.6, y = h(i, 143) < .7 ? .84 + h(i, 144)*.06 : .1 + h(i, 144)*.06, hu = (.08 + h(i, 145)*.04)*K, hv = (.05 + h(i, 146)*.02)*K, hw = 1.3 + h(i, 147)*.5;
      s.push(obox([x, y, hw - .3], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1], hu, hv, hw, STONES[i % 3], {dots: ['moss', .15]})); } }
  return s; }
/* a barrel standing (iron hoops, a lid) */
function barrel(x, y, z, r, h, out, m){ out.push(cone(x, y, r*.9, r, z, z + h/2, m || 'oak'), cone(x, y, r, r*.9, z + h/2, z + h, m || 'oak'), cyl(x, y, r*1.02, z + h*.18, z + h*.18 + 1.2, 'iron', {noLine: true}), cyl(x, y, r*1.02, z + h*.78, z + h*.78 + 1.2, 'iron', {noLine: true}), cyl(x, y, r*.86, z + h, z + h + .6, 'wood', {noLine: true})); }
/* a crate (planks, a darker frame) */
function crate(x0, y0, z0, s, hgt, out, m){ out.push(box(x0, y0, z0, x0 + s, y0 + s, z0 + hgt, m || 'wood'), box(x0 - .01, y0 - .01, z0 + hgt*.45, x0 + s + .01, y0 + s + .01, z0 + hgt*.55, 'oak', {noLine: true})); }
/* a sword standing point down in a rack: blade, guard, grip, pommel */
/* a sword stood point down, about 1.2 m hilt and all (iq-m5-403: it was 1.8 m, taller than its bearer) */
function sword(x, y, z, out, m){ out.push(box(x - .025, y - .008, z, x + .025, y + .008, z + 12, m || 'steel'), box(x - .09, y - .02, z + 12, x + .09, y + .02, z + 13.2, 'iron'), cyl(x, y, .025, z + 13.2, z + 16.2, 'leather'), sph(x, y, z + 17, 1.1, 'gold')); }
/* a market stall from x0 to x1 (redrawn 30 Oct, the user's note on the town's stalls and carts): trestles under a counter
   at a trader's waist (15 px), a cloth skirt hung in folds, a back shelf of stock, posts holding a striped awning high at
   the back (47) and a head over the counter at the front (35), a scalloped valance; g the trade. Burned (a Cult raid):
   the awning burned to scraps on blackened posts, one snapped and down, the goods spilt and charred, ash under it all */
const ST = {top: 49, low: 37, cz: 15};
const STALL_COL = [['red', 'cream'], ['green', 'cream'], ['blue', 'cream'], ['purple', 'ochre'], ['ochre', 'cream']];
function stallBody(s, x0, x1, g, v, sd, cond, cloth, shape){ const [m1, m2] = cloth || STALL_COL[g % 5], W = x1 - x0, xm = (x0 + x1)/2, z = ST.cz;
  if (cond === 'burned'){ const snap = hh(v, sd, 7) < .5 ? 0 : 1, zAt = y => ST.top - (y - .2)/.86*(ST.top - ST.low), sz = 24 + hh(v, sd, 8)*6;
    s.push(ell(xm, .62, 0, W/2 + .04, .42, .8, 'ash', {noShadow: true, noLine: true, keep: 1}), box(x0 + .04, .42, z - 2.4, x1 - .04, .88, z - 1, 'oak'), obox([xm, .66, 4], [.96, 0, .28], [0, 1, 0], [-.28, 0, .96], W*.3*K, .2*K, 1, 'oak'));
    for (const x of [x0 + .1, x1 - .1]) s.push(rod([x, .44, 0], [x, .62, z - 2.4], .9, 'oak'), rod([x, .86, 0], [x, .68, z - 2.4], .9, 'oak'));
    [x0 + .04, x1 - .04].forEach((x, i) => { s.push(box(x - .035, .28, 0, x + .035, .35, i === snap ? sz : ST.top - 1, 'oak'), box(x - .035, .9, 0, x + .035, .97, ST.low - 1, 'oak')); });
    const fx = snap ? x1 - .04 : x0 + .04; s.push(rod([fx, .5, 1.5], [fx + (snap ? -.45 : .45)*W, .95, 1.2], 1.6, 'oak'));
    s.push(rod([snap ? x0 + .04 : x1 - .04, .31, ST.top - 1], [fx, .31, sz], 1.1, 'oak'));
    const n = Math.max(2, Math.round(W/.3)), sw = W/n;
    for (let k = 0; k < n; k++){ if (hh(k, sd, 9) > .42) continue; const a = x0 + k*sw, b = a + sw, m = k % 2 ? m2 : m1, y1 = .36 + hh(k, sd, 10)*.3, sag = (snap ? a - x0 : x1 - b)/W*(ST.top - sz);
      s.push(pent(a, .2, b, y1, ST.top - sag, zAt(y1) - sag, 'y', m, {keep: 1}), pent(a - .02, .2, b + .02, y1 + .07, ST.top - .6 - sag, zAt(y1 + .07) - .6 - sag, 'y', 'soot', {keep: 1, noLine: true})); }
    for (let i = 0; i < Math.round(W*4); i++){ const x = x0 + .15 + hh(i, sd, 11)*(W - .3), y = .9 + hh(i, sd, 12)*.08; s.push(sph(x, y, 1.6, 2, g === 2 ? 'fish' : g === 3 ? 'red' : 'apple')); }
    s.push(obox([x0 + .3 + hh(1, sd, 13)*(W - .6), .82, 3], [.94, 0, .34], [0, 1, 0], [-.34, 0, .94], .2*K, .12*K, 3, 'wood'));
    return; }
  // the trestles and the counter's boards
  for (const x of [x0 + .1, x1 - .1]) s.push(rod([x, .44, 0], [x, .62, z - 1.6], .9, 'oak'), rod([x, .86, 0], [x, .68, z - 1.6], .9, 'oak'), rod([x, .5, 5], [x, .8, 5], .6, 'oak', {noLine: true}));
  s.push(box(x0 + .02, .4, z - 1.6, x1 - .02, .9, z, 'oak'), box(x0, .38, z - .4, x1, .92, z, 'wood'));
  // a trestle (iq-m5-269): no skirt, the legs seen, a plain cloth on the boards, a sunshade sloping from two poles behind
  if (shape === 'trestle'){ s.push(box(x0 + .04, .4, z, x1 - .04, .9, z + .4, m2, {noLine: true}), box(x0 + .04, .89, z - 3, x1 - .04, .905, z + .4, m1, {noLine: true}));
    for (const x of [x0 + .12, x1 - .12]) s.push(box(x - .03, .2, 0, x + .03, .26, 38, 'oak'));
    s.push(pent(x0 + .02, .16, x1 - .02, .82, 39, 31, 'y', m1), rod([x0 + .12, .82, 31], [x0 + .12, .82, 26], .3, 'rope', {noLine: true}), rod([x1 - .12, .82, 31], [x1 - .12, .82, 26], .3, 'rope', {noLine: true}));
    stallGoods(s, x0, x1, g, sd, z); return; }
  // a timber booth (iq-m5-269): a boarded back and sides, a pent roof of boards, the shutter propped up as a hood over the
  // counter, a painted board along its head in the cloth's colours
  if (shape === 'booth'){ s.push(box(x0, .14, 0, x1, .24, ST.top, 'wood'), box(x0, .24, 0, x0 + .06, .9, ST.low, 'wood'), box(x1 - .06, .24, 0, x1, .9, ST.low, 'wood'));
    // (iq-m5-290, the visual sweep: seen from behind across a market the booth was a plain brown slab) its back built of
    // upright boards with their seams, two battens across them and a brace, and the side boards' seams too
    { const n = Math.max(4, Math.round(W/.22)), bw = W/n; for (let k = 1; k < n; k++){ const xa = x0 + k*bw; s.push(box(xa - .012, .115, .5, xa + .012, .142, ST.top - .5, 'oak', {noLine: true})); }
      for (const zb of [6, ST.top - 7]) s.push(box(x0 + .03, .1, zb, x1 - .03, .142, zb + 2.2, 'oak'));
      { const bx = W*.86*K, bz = ST.top - 14, bl = Math.hypot(bx, bz); s.push(obox([xm, .12, ST.top/2], [bx/bl, 0, bz/bl], [0, 1, 0], [-bz/bl, 0, bx/bl], bl/2, .025*K, 1.1, 'oak')); }
      for (const x of [x0, x1 - .06]) for (const yy of [.45, .68]) s.push(box(x - .005, yy - .012, .5, x + .065, yy + .012, ST.low - 1, 'oak', {noLine: true})); }
    s.push(box(x0 + .02, .9, 0, x1 - .02, .93, z - .4, 'wood'), pent(x0 - .04, .1, x1 + .04, .98, ST.top + 2, ST.low + 1, 'y', 'oak'));
    s.push(obox([xm, 1.02, ST.low - 3], [1, 0, 0], [0, .5, .866], [0, -.866, .5], W*.48*K, .22*K, .6, 'wood'), box(x0 + .06, .9, ST.low - 7, x1 - .06, .93, ST.low - 3, m1, {noLine: true}), box(x0 + .06, .931, ST.low - 6, x1 - .06, .934, ST.low - 4, m2, {noLine: true}));
    s.push(box(x0 + .08, .26, 24, x1 - .08, .38, 25.4, 'wood')); stallStock(s, x0, x1, g, sd);
    // painted in its cloth's colours down the sides and along the back's head, a trade board on the back and each side
    // (iq-m5-436: from anywhere but the front a booth was bare boards, its trade not to be told)
    for (let k = 0, m = Math.round(W/.23); k < m; k++) s.push(box(x0 + .04 + k*(W - .08)/m, .925, 1.6, x0 + .04 + (k + 1)*(W - .08)/m, .944, z - 1.8, k % 2 ? m2 : m1, {noLine: true}));
    for (const x of [x0 - .008, x1 - .004]) s.push(box(x, .26, 1, x + .012, .88, 11, m1, {noLine: true}), box(x - .002, .26, 11, x + .014, .88, 12.6, m2, {noLine: true}));
    s.push(box(x0 + .02, .092, ST.top - 5.4, x1 - .02, .14, ST.top - 1, m1, {noLine: true}), box(x0 + .02, .088, ST.top - 6.6, x1 - .02, .14, ST.top - 5.4, m2, {noLine: true}));
    s.push(box(xm - .4, .07, 17, xm + .4, .1, 33, 'oak'), box(xm - .35, .058, 18.4, xm + .35, .1, 31.6, 'cream', {noLine: true})); tradeMark(s, g, xm, .05, 25, 1, 0);
    for (const [x, o] of [[x0 - .012, x0 - .03], [x1 - .012, x1 + .03]]){ s.push(box(x, .36, 15, x + .024, .8, 31, 'oak'), box(x - .006, .4, 16.4, x + .03, .76, 29.6, 'cream', {noLine: true})); tradeMark(s, g, o, .58, 23, 0, 1); }
    stallGoods(s, x0, x1, g, sd, z); return; }
  // the cloth hung down the front, in folds, and its hem in the stall's colour
  const nf = Math.max(4, Math.round(W/.13)); for (let k = 0; k < nf; k++){ const a = x0 + .03 + k*(W - .06)/nf, b = a + (W - .06)/nf, d = k % 2 ? .012 : 0;
    s.push(box(a, .905 + d, 3.5, b, .925 + d, z - .4, 'cream', {noLine: k > 0}), box(a, .907 + d, 3.5, b, .928 + d, 5.4, m1, {noLine: true})); }
  // the posts, a shelf of stock along the back, the awning
  for (const x of [x0 + .04, x1 - .04]) s.push(box(x - .035, .28, 0, x + .035, .35, ST.top - 1, 'oak'), box(x - .035, .9, 0, x + .035, .97, ST.low - 1, 'oak'));
  s.push(box(x0 + .08, .28, 24, x1 - .08, .4, 25.4, 'wood'), rod([x0 + .04, .31, 34], [x1 - .04, .31, 34], .7, 'oak', {noLine: true}));
  stallStock(s, x0, x1, g, sd);
  awning(x0 - .02, .2, x1 + .02, 1.06, ST.top, ST.low, m1, m2, s);
  stallGoods(s, x0, x1, g, sd, z);
}
/* the stock on a stall's back shelf, its own trade's (iq-m5-436; the user, 25 Dec: "ensure the stalls or shops have the
   realistically designed assets": every trade but fish and cloth kept the same row of clay jars): baskets heaped with fruit,
   strings of onions over cabbages, pots with loaves between, hammers and pans hung up, reed bundles, rolled furs, jars of
   coloured spice, sacks and cones of salt */
function stallStock(s, x0, x1, g, sd){ const W = x1 - x0, z = 25.4, n = Math.max(2, Math.round(W/(g === 0 || g === 9 ? .34 : .22)));
  for (let i = 0; i < n; i++){ const x = x0 + .17 + i*(W - .34)/Math.max(1, n - 1), k = hh(i, sd, 21), hang = (y, zb, r) => s.push(rod([x, y, 33.5], [x, y, zb], r || .3, 'rope', {noLine: true}));
    if (g === 3) s.push(rod([x, .31, z + 2], [x, .38, z + 2], 2.2, ['red', 'blue', 'ochre', 'green', 'purple'][i % 5]));
    else if (g === 2){ hang(.33, 27); s.push(ell(x, .33, 24.5, .03, .025, 3.5, 'fish')); }
    else if (g === 0){ s.push(cone(x, .34, .09, .125, z, z + 3.4, 'osier')); for (const [dx, dy, dz] of [[-.06, 0, 4], [.06, .02, 4], [0, -.04, 4.2], [0, .03, 5.8]]) s.push(sph(x + dx, .34 + dy, z + dz, 1.9, i % 3 === 1 ? 'green' : i % 3 === 2 ? 'pumpkin' : 'apple')); }
    else if (g === 1){ if (i % 2){ hang(.35, 26, .4); for (let q = 0; q < 3; q++) s.push(sph(x + (q % 2 ? .03 : -.03), .36, 32 - q*2.4, 1.5, 'ochre')); } else s.push(sph(x, .34, z + 2.6, 2.7, k < .5 ? 'cabbage' : 'green')); }
    else if (g === 5){ if (i % 2){ hang(.34, 31); s.push(cyl(x, .35, .085, 27, 31, 'iron'), box(x - .015, .33, 22.6, x + .015, .36, 27, 'iron', {noLine: true})); } else s.push(rod([x, .34, z], [x, .34, z + 7], .8, 'oak'), box(x - .075, .31, z + 5.4, x + .075, .37, z + 8, 'steel')); }
    else if (g === 6){ if (i % 2) s.push(cone(x, .34, .05, .1, z, z + 11, 'straw'), cyl(x, .34, .075, z + 4, z + 5, 'rope', {noLine: true})); else { hang(.34, 32); s.push(rod([x, .34, 32.5], [x + .02, .35, 27], .9, 'fish')); } }
    else if (g === 7) s.push(rod([x, .3, z + 2.2], [x, .39, z + 2.2], 2.5, ['leather', 'wool', 'bark'][i % 3]), rod([x + .02, .3, z + 6], [x + .02, .39, z + 6], 1.9, ['wool', 'leather', 'wool'][i % 3]));
    else if (g === 8) s.push(cyl(x, .34, .06, z, z + 4.6 + k*2, ['red', 'saffron', 'green', 'rust', 'ochre'][i % 5]), cyl(x, .34, .066, z + 4.6 + k*2, z + 5.8 + k*2, 'bronze', {noLine: true}));
    else if (g === 9){ if (i % 2) s.push(cone(x, .34, .1, .02, z, z + 7, 'snow')); else sack(x, .34, z, .09, false, 'canvas', s); }
    else if (i % 2) s.push(ell(x, .34, z + 2, .09, .055, 2.4, 'bread'), ell(x + .02, .34, z + 5, .07, .05, 1.8, 'bread')); else s.push(cone(x, .34, .045, .075, z, z + 4 + k*2, 'clay'), cyl(x, .34, .045, z + 4 + k*2, z + 5.4 + k*2, 'clay', {noLine: true})); } }
/* a trade's mark on a painted board, about (x, y, z): one big thing it sells, standing a finger out of the boards; ax, ay
   the way the board runs (1, 0 across x; 0, 1 across y) */
function tradeMark(s, g, x, y, z, ax, ay){ const at = (u, dz, r, h, m) => s.push(ell(x + ax*u, y + ay*u, z + dz, ax ? r : .03, ax ? .03 : r, h, m, {noLine: true})), bar = (u0, z0, u1, z1, r, m) => s.push(rod([x + ax*u0, y + ay*u0, z + z0], [x + ax*u1, y + ay*u1, z + z1], r, m, {noLine: true}));
  if (g === 0){ at(0, -.4, .19, 4.2, 'apple'); bar(0, 3.4, .06, 5.6, .6, 'green'); }
  else if (g === 1){ at(0, -.4, .2, 4.2, 'cabbage'); at(.02, .4, .1, 2.2, 'green'); }
  else if (g === 2 || g === 6){ at(-.03, 0, .2, 2.6, 'fish'); bar(.14, 0, .25, 2.6, .8, 'fish'); bar(.14, 0, .25, -2.6, .8, 'fish'); }
  else if (g === 3){ bar(-.2, 2.4, .2, 2.4, 1.7, 'purple'); bar(-.2, -2.4, .2, -2.4, 1.7, 'saffron'); }
  else if (g === 5){ bar(0, -4.6, 0, 3, .8, 'oak'); bar(-.13, 3, .13, 3, 1.6, 'iron'); }
  else if (g === 7){ at(0, -.6, .16, 4.4, 'leather'); bar(-.18, 3, .18, 3, .9, 'leather'); bar(-.15, -4, .15, -4, .8, 'leather'); }
  else if (g === 8){ at(-.12, -2, .1, 2.2, 'saffron'); at(.12, -2, .1, 2.2, 'red'); at(0, 2, .1, 2.2, 'green'); }
  else if (g === 9){ bar(-.18, -3.4, .18, -3.4, 1.2, 'stone'); bar(-.09, -1, .09, -1, 1.7, 'stone'); at(0, 2, .06, 2.4, 'stone'); }
  else { at(0, -1.4, .17, 3.4, 'clay'); bar(-.08, 3, .08, 3, 1.1, 'clay'); } }
/* the goods on a stall's counter by trade (g, src/world/identity.js GOODS): apples (0), greens (1), fish (2), cloth (3), pots
   and bread (4); iq-m5-269: ore and tools (5), eels and reed bundles (6), furs (7), spices in their dishes and fine cloth
   (8), salt in sacks and heaped (9) */
function stallGoods(s, x0, x1, g, sd, z){ const W = x1 - x0;
  if (g === 0){ const n = Math.max(1, Math.round(W/.62)); for (let i = 0; i < n; i++){ const x = x0 + W*(i + .5)/n; s.push(box(x - .24*Math.min(1, W/.8), .43, z, x + .24*Math.min(1, W/.8), .86, z + 4, 'wood', {cut: [box(x - .2*Math.min(1, W/.8), .47, z + 2, x + .2*Math.min(1, W/.8), .82, z + 20, 'wood')]}));
      for (const [dx, dy] of [[-.12, -.08], [.12, -.08], [0, .08], [-.13, .1], [.13, .1], [0, -.06]]) s.push(sph(x + dx*Math.min(1, W/.8), .64 + dy, z + 5, 2.3, i === 1 ? 'green' : 'apple')); } }
  else if (g === 1){ for (let x = x0 + .2; x < x1 - .1; x += .33){ s.push(sph(x, .55, z + 3, 3.3, 'cabbage'), sph(x + .12, .76, z + 2.6, 2.8, hh(x*10, sd, 2) < .5 ? 'pumpkin' : 'cabbage')); }
    s.push(rod([x0 + .15, .48, z + 1], [x0 + .15, .8, z + 1], 1, 'pumpkin', {noLine: true})); }
  else if (g === 2){ s.push(box(x0 + .06, .42, z, x1 - .06, .88, z + 1.2, 'pale', {noLine: true})); for (const y of [.52, .66, .8]) for (let x = x0 + .18; x < x1 - .1; x += .3) s.push(ell(x + (y === .66 ? .12 : 0), y, z + 2.4, .13, .045, 1.8, 'fish')); }
  else if (g === 3){ const C = ['red', 'blue', 'ochre', 'green', 'purple', 'cream']; for (let k = 0, n = Math.round(W/.21); k < n; k++) s.push(rod([x0 + .16 + k*.21, .44, z + 2.6], [x0 + .16 + k*.21, .84, z + 2.6], 2.6, C[k % 6]));
    for (let k = 0, n = Math.round(W/.4); k < n; k++) s.push(rod([x0 + .34 + k*.38, .48, z + 7.4], [x0 + .34 + k*.38, .8, z + 7.4], 2.6, C[(k + 3) % 6])); }
  else if (g === 4 || g > 9){ for (let x = x0 + .2; x < x1 - .1; x += .42){ s.push(cone(x, .56, .09, .12, z, z + 6, 'clay', {cut: [cyl(x, .56, .07, z + 3, z + 12, 'clay')]}), cyl(x, .56, .08, z + 6, z + 7, 'clay'), ell(x + .17, .77, z + 2, .09, .05, 2.4, 'bread')); } }
  else if (g === 5){ for (let x = x0 + .18; x < x1 - .1; x += .3){ s.push(sph(x, .55, z + 2.2, 2.4, hh(x*10, sd, 3) < .5 ? 'iron' : 'coal'), sph(x + .1, .7, z + 1.8, 1.9, 'rust')); }
    s.push(rod([x0 + .2, .8, z + 1], [x0 + .62, .76, z + 1], .7, 'steel'), rod([x0 + .58, .7, z + 1], [x0 + .62, .86, z + 1], .9, 'oak'), rod([x1 - .5, .8, z + 1], [x1 - .2, .82, z + 1], .7, 'steel')); }
  else if (g === 6){ for (let x = x0 + .2; x < x1 - .12; x += .34){ s.push(ell(x, .58, z + 1.4, .13, .1, 1.6, 'fish'), ell(x + .02, .6, z + 2.6, .08, .06, 1.2, 'fish')); }
    for (const x of [x0 + .14, x1 - .14]) s.push(rod([x, .82, z + 1], [x + (x < x0 + .5 ? .14 : -.14), .4, z + 13], 1.2, 'straw', {noLine: true}), rod([x + .03, .82, z + 1], [x + (x < x0 + .5 ? .16 : -.12), .42, z + 12], 1, 'osier', {noLine: true})); }
  else if (g === 7){ const C = ['leather', 'wool', 'bark', 'leather']; for (let k = 0, n = Math.max(2, Math.round(W/.38)); k < n; k++){ const x = x0 + .2 + k*(W - .4)/Math.max(1, n - 1); s.push(ell(x, .64, z + .6 + k*.5, .2, .2, .7, C[k % 4], {noLine: k > 0})); }
    s.push(rod([x0 + .14, .4, 26], [x1 - .14, .4, 26], .5, 'oak', {noLine: true})); for (let x = x0 + .3; x < x1 - .2; x += .44) s.push(box(x - .1, .36, 15, x + .1, .4, 25.5, x*7 % 2 < 1 ? 'leather' : 'wool')); }
  else if (g === 8){ const C = ['red', 'ochre', 'saffron', 'rust', 'green']; for (let k = 0, x = x0 + .2; x < x1 - .1; x += .26, k++){ s.push(cyl(x, .56, .1, z, z + 1.2, 'bronze'), cone(x, .56, .085, .02, z + 1.2, z + 4, C[k % 5])); }
    for (let k = 0, x = x0 + .25; x < x1 - .15; x += .4, k++) s.push(rod([x, .76, z + 1.8], [x + .26, .78, z + 1.8], 2.4, ['purple', 'saffron', 'crimson', 'teal'][k % 4])); }
  else if (g === 9){ for (let x = x0 + .22; x < x1 - .15; x += .5){ sack(x, .6, z, .13, true, 'canvas', s); s.push(cone(x + .22, .72, .11, .02, z, z + 4, 'snow')); } }
}
/* a statue's figure, H px tall from its feet at z (a man stands about 29): a knight with a raised sword (0), a robed sage
   with a book (1), a queen with an orb (2), a water-bearer pouring from a jar (3); in material m */
function figure(c, cy, z, H, kind, m, out){ const u = H/31;
  if (kind === 0){ out.push(rod([c - .1*u, cy, z], [c - .1*u, cy, z + 13*u], 2.2*u, m), rod([c + .1*u, cy, z], [c + .1*u, cy, z + 13*u], 2.2*u, m), ell(c, cy, z + 18*u, .2*u, .14*u, 7*u, m), sph(c, cy, z + 28*u, 3.2*u, m),
    cone(c, cy, .16*u, .05*u, z + 30*u, z + 33*u, m), rod([c + .18*u, cy, z + 22*u], [c + .3*u, cy, z + 32*u], 1.4*u, m), rod([c + .3*u, cy, z + 30*u], [c + .3*u, cy, z + 46*u], .9*u, 'marble'), box(c + .22*u, cy - .06*u, z + 29*u, c + .38*u, cy + .06*u, z + 30.4*u, m), ell(c - .22*u, cy + .05*u, z + 17*u, .05*u, .2*u, 7*u, m)); return; }
  if (kind === 1){ out.push(cone(c, cy, .3*u, .18*u, z, z + 20*u, m), ell(c, cy, z + 21*u, .2*u, .16*u, 3.6*u, m), sph(c, cy, z + 25*u, 3.2*u, m), cone(c, cy, .12*u, .04*u, z + 27*u, z + 30*u, m), rod([c + .12*u, cy + .1*u, z + 18*u], [c + .2*u, cy + .2*u, z + 15*u], 1.6*u, m), box(c + .12*u, cy + .14*u, z + 13*u, c + .28*u, cy + .3*u, z + 17*u, m === 'marble' ? 'stone' : 'oak')); return; }
  if (kind === 2){ out.push(cone(c, cy, .34*u, .16*u, z, z + 22*u, m), ell(c, cy, z + 22*u, .18*u, .14*u, 3*u, m), sph(c, cy, z + 27*u, 3.2*u, m), cone(c, cy, .12*u, .14*u, z + 29*u, z + 32*u, 'gold'), rod([c + .14*u, cy, z + 18*u], [c + .24*u, cy + .1*u, z + 21*u], 1.5*u, m), sph(c + .26*u, cy + .12*u, z + 23*u, 2*u, 'gold')); return; }
  out.push(cone(c, cy, .2*u, .12*u, z, z + 18*u, m), ell(c, cy, z + 19*u, .16*u, .12*u, 4*u, m), sph(c, cy, z + 25*u, 3*u, m), rod([c + .1*u, cy, z + 20*u], [c + .22*u, cy + .06*u, z + 24*u], 1.3*u, m), cone(c + .26*u, cy + .1*u, .1*u, .06*u, z + 22*u, z + 27*u, m)); }
/* a statue's figure on its plinth (statue_small, the polish sweep): life-size (a man is 29 px), facing +y, in
   weathered limestone; kind 0 a knight in armour, both hands on the pommel of his sword stood point down before him,
   pauldrons, a crested helm, a cloak down his back; kind 1 a hooded saint in a robe that falls in folds, a staff in
   one hand and a book held to the chest in the other. Each reads from every side: a shape at the front, a shape behind */
function statueFig(c, cy, z, kind, out){ const m = 'lime';
  if (kind === 0){
    for (const sx of [-1, 1]) out.push(box(c + sx*.075 - .045, cy - .03, z, c + sx*.075 + .045, cy + .1, z + 2.2, m), rod([c + sx*.075, cy + .02, z + 1.6], [c + sx*.07, cy, z + 11.5], 2.1, m));      // sabatons, greaves and thighs
    out.push(cone(c, cy, .15, .125, z + 7.5, z + 13.5, m), cyl(c, cy, .13, z + 12.6, z + 13.8, m), ell(c, cy, z + 18, .15, .11, 5.6, m));          // the tabard's skirt, the belt, the breastplate
    out.push(ell(c, cy - .09, z + 12.5, .17, .05, 10.5, m), ell(c, cy - .05, z + 21.5, .17, .08, 2.2, m));                                        // the cloak down his back, over the shoulders
    for (const sx of [-1, 1]){ out.push(ell(c + sx*.14, cy, z + 21.2, .1, .1, 2.2, m), rod([c + sx*.16, cy + .01, z + 20.5], [c + sx*.14, cy + .09, z + 16], 1.5, m), rod([c + sx*.14, cy + .09, z + 16], [c + sx*.04, cy + .17, z + 14.8], 1.3, m), sph(c + sx*.035, cy + .17, z + 14.7, 1.35, m)); }
    out.push(cyl(c, cy, .055, z + 22.5, z + 24, m), ell(c, cy, z + 26, .1, .1, 3.2, m), rod([c, cy - .08, z + 27.4], [c, cy + .05, z + 29.4], .8, m));   // the helm and its crest
    out.push(box(c - .022, cy + .158, z + .4, c + .022, cy + .182, z + 12.2, m), box(c - .09, cy + .152, z + 12.2, c + .09, cy + .188, z + 13.3, m), cyl(c, cy + .17, .022, z + 13.3, z + 15.6, m), sph(c, cy + .17, z + 16.1, 1.1, m));   // the sword
    return; }
  out.push(cone(c, cy, .17, .14, z + 1, z + 15, m), ell(c, cy, z + 1.4, .185, .17, 1.6, m), ell(c, cy, z + 18, .14, .105, 5, m));                    // the robe, its hem on the plinth, the body
  for (let k = 0; k < 6; k++){ const a = (k + .5)/6*Math.PI*2; out.push(rod([c + Math.cos(a)*.17, cy + Math.sin(a)*.16, z + 1], [c + Math.cos(a)*.14, cy + Math.sin(a)*.13, z + 14.5], .8, m, {noLine: true})); }   // its folds
  out.push(ell(c, cy, z + 21, .185, .125, 2.3, m), cyl(c, cy, .05, z + 22, z + 23.6, m), sph(c, cy + .015, z + 25.4, 2.6, m), ell(c, cy - .04, z + 25.8, .115, .1, 3.2, m));   // the mantle, the neck, the face, the hood behind it
  out.push(rod([c + .15, cy, z + 21], [c + .25, cy + .05, z + 18.5], 1.3, m), sph(c + .25, cy + .05, z + 18.5, 1.3, m), rod([c + .25, cy + .05, z], [c + .25, cy + .05, z + 32.5], .8, m), rod([c + .25, cy + .05, z + 32.5], [c + .2, cy + .05, z + 34], .7, m));   // the staff in the right hand, its crook
  out.push(rod([c - .15, cy, z + 21], [c - .07, cy + .15, z + 17.4], 1.3, m), box(c - .13, cy + .14, z + 16.2, c + .04, cy + .22, z + 17.6, m), sph(c - .04, cy + .17, z + 17.8, 1.1, m)); }   // the book held out open before it
/* solids widened (or narrowed) by f across the ground about (cx, cy) tiles, heights unchanged */
function scaleXY(S, f, cx, cy){ const X = cx*K, Y = cy*K; return S.map(q => { const t = Object.assign({}, q), b = q.bb; t.bb = [cx + (b[0] - cx)*f, cy + (b[1] - cy)*f, b[2], cx + (b[3] - cx)*f, cy + (b[4] - cy)*f, b[5]];
  if (q.k === 'poly') t.pl = q.pl.map(([a, b2, c, d]) => { const na = a/f, nb = b2/f, dd = d - a*X - b2*Y + na*X + nb*Y, l = Math.hypot(na, nb, c); return [na/l, nb/l, c/l, dd/l]; });
  else if (q.k === 'cone'){ t.cx = X + (q.cx - X)*f; t.cy = Y + (q.cy - Y)*f; t.r0 = q.r0*f; t.r1 = q.r1*f; }
  else if (q.k === 'ell'){ t.c = [X + (q.c[0] - X)*f, Y + (q.c[1] - Y)*f, q.c[2]]; t.r = [q.r[0]*f, q.r[1]*f, q.r[2]]; }
  else if (q.k === 'rod'){ const P = [X + (q.p[0] - X)*f, Y + (q.p[1] - Y)*f, q.p[2]], E = [q.p[0] + q.a[0]*q.L, q.p[1] + q.a[1]*q.L, q.p[2] + q.a[2]*q.L], Q = [X + (E[0] - X)*f, Y + (E[1] - Y)*f, E[2]], D = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], L = Math.hypot(...D);
    t.p = P; t.L = L; t.a = D.map(v => v/L); t.r = q.r*Math.sqrt(f); }
  if (q.cut) t.cut = scaleXY(q.cut, f, cx, cy); return t; }); }
/* every model: (variant, seed) -> {w, h, solids, jets?, chim?} (footprint in tiles) */
const creelIn = (x, y) => box(x - .14, y - .12, 3.5, x + .14, y + .12, 8, 'straw');
/* a hull's sides round a deck at the water's level (iq-m5-256, the riverboat and the ship's deck below): near 0 the far
   side, the stern and the bow's far half; near 1 the near side, the bow's near half and the stem */
function hullOf(near, o){ const s = [], {L, B, bow, stern, side} = o, x1 = stern + L, w = x1 + bow, top = side + 1.2, steps = bow*4, mid = B/2;
  const wallY = (y0, y1, xa, xb, z0, z1, m, op) => s.push(box(xa, y0, z0, xb, y1, z1, m, op));
  const sideRun = y => { const out = y > mid ? 1 : -1, ya = y - (out > 0 ? .14 : 0), yb = y + (out > 0 ? 0 : .14);
    wallY(ya, yb, stern, x1, 0, side, o.hull); wallY(ya - .02*out, yb + .02*out, stern, x1, 0, 2, o.tar, {noLine: true});
    wallY(ya - .01*out, yb + .01*out, stern, x1, side - 2.4, side - 1.3, o.band, {noLine: true}); wallY(ya - .03, yb + .03, stern - .05, x1, side, top, o.cap);
    if (o.rail){ for (let x = stern + .3; x < x1; x += .6) s.push(cyl(x, y, .045, top, top + o.rail, o.cap)); wallY(ya, yb, stern, x1, top + o.rail, top + o.rail + 1, o.cap); }
    if (o.ship) for (const x of [stern + 7.5, stern + 13.5]) for (const dx of [-.25, 0, .25]) s.push(rod([x + dx, y + out*.05, 3], [x + dx, y + out*.05, top + o.rail], .35, 'iron', {noLine: true})); };
  const bowRun = sg => { for (let k = 0; k < steps; k++){ const t0 = k/steps, t1 = (k + 1)/steps, xa = x1 + bow*t0, xb = x1 + bow*t1, ya = sg > 0 ? B - mid*t0*t0 : mid*t0*t0, rise = (o.ship ? 5 : 3)*t1;
      const y0 = sg > 0 ? ya - .16 : ya, y1 = sg > 0 ? ya : ya + .16; s.push(box(xa, y0, 0, xb, y1, side + rise, o.hull), box(xa, y0 - .02, side + rise, xb, y1 + .02, top + rise, o.cap), box(xa, y0 - .01, 0, xb, y1 + .01, 2, o.tar, {noLine: true})); } };
  if (!near){ sideRun(0); bowRun(-1);
    const tr = o.ship ? side + 8 : side + 2; s.push(box(stern - .4, 0, 0, stern, B, tr, o.hull), box(stern - .44, -.02, tr, stern + .04, B + .02, tr + 1.2, o.cap), box(stern - .42, 0, 0, stern - .38, B, 2, o.tar, {noLine: true}));      // the transom
    if (!o.quay) s.push(box(.08, mid - .06, 0, stern - .4, mid + .06, side + 2, 'oak'), rod([stern - .4, mid, side + 3], [.12, mid, side + 3.6], .9, 'oak'));      // the rudder and its head (look 2: moored stern to the quay, the gangway over it)
    if (o.ship) s.push(cyl(stern - .2, mid, .12, tr + 1.2, tr + 6, 'lampglass', {noLine: true}), cyl(stern - .2, mid, .15, tr + 6, tr + 7, 'iron')); }
  else { sideRun(B); bowRun(1);
    s.push(cyl(w - .12, mid, .13, 0, top + (o.ship ? 9 : 6), 'oak'));      // the stem post
    if (o.ship) s.push(rod([w - .14, mid, top + 6], [w - .02, mid, top + 13], 1.2, 'oak'));      // the bowsprit, rising
    else for (const x of [stern + 3, stern + 7, stern + 10]) s.push(ell(x, B + .06, side - 3.5, .16, .07, 1.6, 'rope', {noLine: true})); }      // rope fenders on the near side
  return {w, h: B, solids: s}; }
/* the raised floor's frame (iq-m5-336a, the loft and its storage; MODELS loftdeck and loftbed): its height a storey's to the
   boards (a grown man walks under it), its front beam and posts at x 1.82, the rail along its front on balusters; under its
   back the storage by v (bits 1-2) */
export const LOFT_Z = 34;
import { LOFT_COVER } from './bedlay.js';
/* the loft as one piece of joinery (iq-m5-336a, the user, 26 Nov: "too many single cell designs simply copied across"):
   each cell knows its place in the run (layLoft, sim/hallgrid.js), so the posts stand where a joiner would set them (every
   third cell and at the ends, set back under the beam, braced up to it on a pad stone), the beam runs the front unbroken,
   the boards run lengthways with their butt joints staggered and a few worn, the rail a plain one with a newel over each
   post, balusters only by the ladder and a gap where it lands. o: {stag, k (under the deck: 0-3 a kit, else bare), inner,
   post, rail (0 plain, 1 balusters, 2 the ladder's gap, 3 none), flip (a pallet's frame, head to the front)} */
const LOFT_SCUFF = ['oak', 'wood', 'oak', 'newwood', 'wood'];
function loftBase(s, o){ const Z = LOFT_Z, n0 = s.length;
  for (let i = 0; i < 5; i++){ const x0 = .02 + i*.39, x1 = x0 + .37, m = ((i + o.stag) % 2) ? 'wood' : ((i*3 + o.stag + o.k) % 7 === 0 ? 'newwood' : 'oak');      // the boards, lengthways
    if ((i + o.stag) % 3 === 0){ const jy = .3 + ((i*7 + o.stag*3) % 5)*.1; s.push(box(x0, 0, Z - 2.4, x1, jy - .01, Z, m), box(x0, jy + .01, Z - 2.4, x1, 1, Z, LOFT_SCUFF[(i + o.k + 1) % 5])); }
    else s.push(box(x0, 0, Z - 2.4, x1, 1, Z, m)); }
  s.push(box(0, .44, Z - 5.4, 1.96, .56, Z - 2.4, 'oak', {noLine: true}));      // a joist across under them
  s.push(box(1.82, 0, Z - 5, 1.96, 1, Z - 2.4, 'oak'));      // the beam along the front, unbroken from cell to cell: slim, a joist's depth (iq-m5-336b)
  if (o.post){ s.push(box(1.78, .41, 1, 1.94, .59, Z - 5, 'oak'), box(1.74, .37, 0, 1.97, .63, 1.2, 'stone'));      // a post on its pad stone, under the beam
    s.push(rod([1.86, .46, Z - 15], [1.86, .1, Z - 5.4], .6, 'oak'), rod([1.86, .54, Z - 15], [1.86, .9, Z - 5.4], .6, 'oak')); }      // braced up to the beam both ways
  if (!o.inner && o.rail !== 3){
    if (o.rail !== 2) s.push(box(1.82, 0, Z + 8.2, 1.98, 1, Z + 10.2, 'oak'), box(1.86, 0, Z + 4, 1.96, 1, Z + 5.2, 'oak'));      // the top rail and its middle rail
    if (o.post || o.rail === 2) for (const y of o.rail === 2 ? [.04, .96] : [.5]) s.push(box(1.84, y - .07, Z, 1.98, y + .07, Z + 11, 'oak'), box(1.83, y - .09, Z + 11, 1.99, y + .09, Z + 12, 'oak'));      // a newel over the post, two by the ladder's gap
    if (o.rail === 1) for (const y of [.25, .5, .75]) s.push(cyl(1.92, y, .035, Z + .8, Z + 8.6, 'oak', {noLine: true})); }      // turned balusters by the ladder only
  const k = o.k, m = 'oak';
  if (k === 0){ s.push(box(.1, .14, 0, .78, .86, 8, 'oak'), box(.09, .13, 6.6, .79, .87, 7.4, 'iron', {noLine: true}), ell(1.12, .32, 4, .22, .18, 4.2, 'rope'), ell(1.12, .7, 3.6, .2, .18, 3.8, 'straw')); }      // a chest and sacks
  else if (k === 1){ s.push(box(.06, .1, 0, .4, .9, 22, m)); for (const z of [7, 14.5, 22]) s.push(box(.06, .1, z - 1, .46, .9, z, m)); for (const [y, z] of [[.24, 7], [.5, 7], [.74, 14.5], [.32, 14.5], [.6, 22]]) s.push(cyl(.26, y, .08, z, z + 4.2, (y*10 | 0) % 2 ? 'clay' : 'pale')); }      // shelves of crocks
  else if (k === 2){ for (const y of [.28, .72]) s.push(cyl(.34, y, .2, 0, 11, 'oak'), cyl(.34, y, .21, 2.4, 3.4, 'iron', {noLine: true}), cyl(.34, y, .21, 8, 9, 'iron', {noLine: true})); }      // barrels
  else if (k === 3){ s.push(box(.1, .14, 0, .66, .6, 6, 'wood'), box(.14, .2, 6, .58, .54, 10.4, 'oak'), box(.1, .62, 0, .7, .9, 5, 'wood')); s.push(cyl(1.1, .5, .16, 0, 2.6, 'rope', {cut: [cyl(1.1, .5, .07, -1, 4, 'rope')]})); }      // boxes and a coil of rope
  else if (k === 6 && !o.post) s.push(box(1.8, .04, 0, 1.96, .96, 1.6, 'stone'));      // (a gallery's: the stone sill under its beam, its line on the floor)
  else if (!o.post) s.push(o.stag ? ell(.4, .3 + o.rail*.1, 2.4, .2, .16, 2.4, 'straw') : cyl(.36, .62, .12, 0, 5, 'clay'));      // (between posts something stored on the floor under it, never a span hung on nothing: a sack or a crock)
  if (o.flip) for (let i = n0; i < s.length; i++) s[i] = flipX2(s[i]);      // (a pallet laid head to the front: the deck's front at its head)
}
/* a loft cell's place in the run from its look (layLoft): bits 0 stagger, 1-3 under the deck, 4 an inner row, 5 a post,
   6-7 the rail */
const loftRun = v => ({stag: v & 1, k: (v >> 1) & 7, inner: (v & 16) !== 0, post: (v & 32) !== 0, rail: (v >> 6) & 3});
/* a pallet's place in ten bits (it is drawn turned, so its look keeps ten): 0-1 under the deck (3 bare), 2 an inner row, 3 a post,
   4-5 the rail, 6-7 the bed's make, 8-9 its cover's colour (view/bedlay.js loftCover) */
const bedRun = v => ({stag: (v >> 8) & 1, k: (v & 3) === 3 ? 7 : v & 3, inner: (v & 4) !== 0, post: (v & 8) !== 0, rail: (v >> 4) & 3});
/* a solid mirrored end to end along x over a two-cell piece (the loft's frame turned for a pallet laid head to the front) */
function flipX2(q){ return mirror(q, 0, 2); }
/* a hoard of open gold over a w x h footprint (iq-m5-347): see hoardpile in MODELS */
function hoardOf(v, w, d){ const n = Math.max(1, Math.min(15, v & 15)), grand = v & 16, turn = v >> 5, s = [], h = (a, b) => hh(a, b, 1300 + v + w*31), f = n/15;
  const cx = w/2, cy = d/2 + .04, rx = w*(.25 + .15*f), ry = d*(.25 + .14*f), H = (w > 2 ? 10 : 7) + (w > 2 ? 17 : 12)*f;
  // the heap in tiers of drift, each smaller and set a little off the last, so it rises to a crest rather than a dome
  const tiers = [[0, 0, 0, 1, .42], [.1, -.06, .28, .7, .45], [-.08, -.12, .55, .42, .45]], body = [];
  for (let k = 0; k < tiers.length; k++){ const [ox, oy, z0, r, hz] = tiers[k], a = turn + k*1.7, x = cx + ox*rx + Math.cos(a)*.03*w, y = cy + oy*ry + Math.sin(a)*.03*d; body.push([x, y, H*z0, rx*r, ry*r, H*hz]);
    s.push(ell(x, y, H*z0, rx*r, ry*r, H*hz, 'hoardgold', k ? {noLine: true} : null)); }
  const onSlope = (x, y) => { let z = 0; for (const [bx, by, bz, ax, ay, az] of body){ const q = ((x - bx)/ax)**2 + ((y - by)/ay)**2; if (q < 1) z = Math.max(z, bz + az*Math.sqrt(1 - q)); } return z; };
  s.push(ell(cx, cy + .03, 0, rx + .1, ry + .08, 1.2, 'hoardgold', {noLine: true}));      // the skirt of coin the heap stands in
  for (let k = 0; k < 12 + n*2; k++){ const a = h(k, 1)*Math.PI*2, r = Math.sqrt(h(k, 2))*.92, x = cx + Math.cos(a)*rx*r, y = cy + Math.sin(a)*ry*r, z = onSlope(x, y);      // lumps of coin on its face, its outline broken
    if (z > 1){ s.push(ell(x, y, z - .6, .05 + h(k, 3)*.06, .045 + h(k, 4)*.05, 1 + h(k, 5)*1.2, k % 5 ? 'hoardgold' : 'gold', {noLine: true})); if (k % 6 === 2) s.push(sph(x - .02, y + .02, z + .5, .3, 'glint', {noLine: true, noShadow: true})); } }      /* (a coin's rim catching the light now and then) */
  for (let k = 0; k < 12 + n*2; k++){ const a = h(k, 6)*Math.PI*2, r = 1.04 + h(k, 7)*.26, x = cx + Math.cos(a)*(rx + .04)*r, y = cy + Math.sin(a)*(ry + .03)*r;      // coins run off its foot onto the flags
    if (x > .04 && x < w - .04 && y > .04 && y < d - .04) s.push(ell(x, y, .25, .035, .03, .3, 'gold', {noLine: true, noShadow: true})); }
  for (let k = 0; k < Math.min(4, 1 + (n >> 2)); k++){ const a = Math.PI*(.15 + .7*h(k, 8)) + (k % 2 ? Math.PI : 0), x = Math.max(.12, Math.min(w - .12, cx + Math.cos(a)*(rx + .1))), y = Math.max(.12, Math.min(d - .12, cy + Math.sin(a)*(ry + .08))), t = 2 + h(k, 9)*3 + f*3;      // counted columns at its edge
    for (let z = 0; z < t; z += 1.1) s.push(cyl(x + (z % 2.2 < 1.1 ? 0 : .007), y, .06, z, Math.min(t, z + 1), 'gold', {noLine: z > 0})); }
  if (n >= 4){ const x0 = cx + rx*.35 - .2, y0 = Math.max(.06, cy - ry - .02), x1 = x0 + .42, y1 = y0 + .3, z1 = 6.5;      // a chest at its back too full to shut
    s.push(box(x0, y0, 0, x1, y1, z1, 'oak', {cut: [box(x0 + .03, y0 + .03, z1 - 1.2, x1 - .03, y1 - .03, z1 + 2, 'oak')]}));
    for (const [x, y] of [[x0, y0], [x1 - .04, y0], [x0, y1 - .04], [x1 - .04, y1 - .04]]) s.push(box(x - .005, y - .005, 0, x + .045, y + .045, z1, 'iron', {noLine: true}));
    s.push(box(x0 - .008, y0 - .008, 2.6, x1 + .008, y1 + .008, 3.4, 'iron', {noLine: true}), ell((x0 + x1)/2, (y0 + y1)/2, z1 - .6, .19, .13, 2.4, 'gold', {noLine: true}),      // the band, the gold heaped in it
      ell(x1 - .02, y1 + .02, 2, .05, .05, 2.4, 'gold', {noLine: true}));      // gold run over its lip
    /* its lid thrown back on its hinges (iq-m5-349; the user: the lid "shows as a dark slab"): leant back past the upright so
       its inside, lined in red cloth, faces up towards the light; an oak frame round the lining, an iron band across its
       top and down its middle, a hasp hanging from its edge */
    { const lean = .44, hv = 3.1, hw = .55, up = [0, -Math.sin(lean), Math.cos(lean)], inF = [0, Math.cos(lean), Math.sin(lean)], X = [1, 0, 0];
      const at = (p, d, k) => [p[0] + d[0]*k/K, p[1] + d[1]*k/K, p[2] + d[2]*k], hinge = [(x0 + x1)/2, y0 + .02, z1], c = at(hinge, up, hv), hw2 = .21*K;
      s.push(obox(c, X, up, inF, hw2, hv, hw, 'oak'), obox(at(c, inF, hw + .12), X, up, inF, hw2 - 1, hv - 1, .14, 'velvet', {noLine: true}),
        obox(at(at(c, up, hv - .45), inF, hw + .2), X, up, inF, hw2 + .1, .45, .2, 'iron', {noLine: true}), obox(at(c, inF, hw + .22), X, up, inF, .6, hv - .6, .14, 'iron', {noLine: true}),
        obox(at(at(c, up, hv + .2), inF, hw + .3), X, up, inF, .7, .9, .2, 'iron', {noLine: true})); }
    s.push(sph((x0 + x1)/2 - .06, (y0 + y1)/2, z1 + 1.2, .6, 'glint', {noLine: true, noShadow: true})); }
  const gob = n >= 3 ? 1 + (n >= 9 ? 1 : 0) + (w > 2 && n >= 12 ? 1 : 0) : 0;
  for (let k = 0; k < gob; k++){ const a = turn + 1.1 + k*2.3, x = cx + Math.cos(a)*rx*.55, y = cy + Math.sin(a)*ry*.55, z = onSlope(x, y)*.8;      // goblets half buried in the slope
    s.push(cyl(x, y, .035, z, z + 1.4, 'gold', {noLine: true}), cone(x, y, .03, .07, z + 1.4, z + 3.6, 'gold'), sph(x, y + .05, z + 2.4, .45, k % 2 ? 'blue' : 'red', {noLine: true, noShadow: true}), sph(x - .03, y, z + 3.5, .35, 'glint', {noLine: true, noShadow: true})); }
  if (n >= 7){ const x = cx - rx*.38, y = cy + ry*.2, z = onSlope(x, y)*.85;      // a ewer on its side
    s.push(obox([x, y, z + 1.2], [.8, .6, 0], [-.6, .8, 0], [0, 0, 1], .1*K, .06*K, 1.2, 'gold'), cone(x + .12, y + .09, .03, .015, z + 1.2, z + 2.8, 'gold', {noLine: true})); }
  if (n >= 10){ const x = cx - rx*.1, y = cy - ry*.12, z = onSlope(x, y) - .4;      // a jewelled crown at its top
    s.push(cyl(x, y, .085, z, z + 1.8, 'gold'), ...[0, 1, 2, 3, 4].map(k => cone(x + Math.cos(k*1.26)*.07, y + Math.sin(k*1.26)*.06, .02, .004, z + 1.8, z + 3.4, 'gold', {noLine: true})), sph(x, y + .08, z + 1, .55, 'red', {noLine: true, noShadow: true}), sph(x + .05, y + .07, z + 1, .4, 'green', {noLine: true, noShadow: true})); }
  for (let k = 0; k < 2 + (n >> 2); k++){ const a = h(k, 10)*Math.PI*2, r = .2 + h(k, 11)*.6, x = cx + Math.cos(a)*rx*r, y = cy + .25*ry + Math.sin(a)*ry*r*.6, z = onSlope(x, y);      // jewels and glints on its face
    if (z > .5) s.push(sph(x, y, z, .4, ['red', 'blue', 'green', 'purple'][k & 3], {noLine: true, noShadow: true}), sph(x - .02, y, z + .5, .25, 'glint', {noLine: true, noShadow: true})); }
  if (grand) for (let k = 0; k < 2 + (n >> 3); k++){ const a = turn*.7 + k*2.4, x = cx + Math.cos(a)*rx*.62, y = cy + Math.sin(a)*ry*.62, z = onSlope(x, y)*.7, c = Math.cos(a + 1.3), sn = Math.sin(a + 1.3);      // a grand vault's bars lying in the slope
    s.push(obox([x, y, z + .9], [c, sn, 0], [-sn, c, 0], [0, 0, 1], .13*K, .045*K, .9, 'gold')); }
  return {w, h: d, solids: s}; }
/* a sleeping bag's four cloths: bottle green, madder, ochre and woad, dyed at home and worn (bedroll, bedcover) */
const BAG = ['cgreen', 'cred', 'cochre', 'cblue'];
export const MODELS = {
  // the trophies modelled in the room's own angle (iq-m5-337b, view/trophy3d.js)
  trophyboard: v => TROPHY_MODELS.trophyboard(v), trophyroundel: v => TROPHY_MODELS.trophyroundel(v), trophyplaque: v => TROPHY_MODELS.trophyplaque(v), trophygreat: v => TROPHY_MODELS.trophygreat(v), trophycase: v => TROPHY_MODELS.trophycase(v), trophystand: v => TROPHY_MODELS.trophystand(v), shardcase: v => TROPHY_MODELS.shardcase(v), trophyplinth: v => TROPHY_MODELS.trophyplinth(v), trophyrack: v => TROPHY_MODELS.trophyrack(v), trophychest: v => TROPHY_MODELS.trophychest(v),

  // the grand fountain of a capital's square (6x6, 30 Oct: grander, "a realistic sense of grandeur"): a wide octagonal
  // basin on a step, a raised inner basin with four bronze spouts, a three-tiered centrepiece on a pedestal well over a
  // man's height, a bronze figure (v even) or a gilt finial (v odd) at the top, jets
  fountain_grand: (v) => { const s = [], c = 3, wm = 'pale', W = {noShadow: true, noLine: true};
    s.push(prismN(c, c, 2.98, 0, 2.4, 'stone'), prismN(c, c, 2.84, 2.4, 12, wm, 8, {cut: [prismN(c, c, 2.56, 6, 40, wm)]}), prismN(c, c, 2.9, 11, 13.4, 'stone', 8, {cut: [prismN(c, c, 2.5, 6, 40, wm)]}), prismN(c, c, 2.58, 2.4, 9.6, 'water', 8, W));
    s.push(prismN(c, c, 1.5, 2.4, 17, wm, 8, {cut: [prismN(c, c, 1.28, 11, 40, wm)]}), prismN(c, c, 1.56, 16, 18.4, 'stone', 8, {cut: [prismN(c, c, 1.24, 11, 40, wm)]}), prismN(c, c, 1.3, 2.4, 15.6, 'water', 8, W));
    s.push(prismN(c, c, .5, 15, 24, 'stone'), prismN(c, c, .58, 23, 25.6, wm), cyl(c, c, .3, 25, 40, wm), cone(c, c, .34, 1.12, 36, 43, wm, {cut: [cyl(c, c, 1, 40.6, 60, wm)]}), cyl(c, c, 1.02, 36, 42.4, 'water', W));
    s.push(cyl(c, c, .2, 43, 57, wm), cone(c, c, .22, .7, 54, 58.5, wm, {cut: [cyl(c, c, .6, 57, 70, wm)]}), cyl(c, c, .62, 54, 58, 'water', W));
    s.push(cyl(c, c, .13, 58.5, 66, wm), cone(c, c, .14, .38, 64, 67, wm, {cut: [cyl(c, c, .3, 66, 80, wm)]}), cyl(c, c, .32, 64, 66.6, 'water', W));
    if (v % 2 === 0) figure(c, c, 67, 17, 3, 'bronze', s); else s.push(cyl(c, c, .09, 67, 72, 'gold'), sph(c, c, 74, 2.8, 'gold'), cone(c, c, .06, 0, 76, 80, 'gold'));
    const sp = [0, 1, 2, 3].map(k => k*Math.PI/2 + Math.PI/4);
    for (const a of sp){ const x = c + Math.cos(a)*1.46, y = c + Math.sin(a)*1.46; s.push(ell(x, y, 19.6, .13, .13, 3, 'bronze'), sph(c + Math.cos(a)*1.6, c + Math.sin(a)*1.6, 18.6, 2.2, 'bronze'), ell(c + Math.cos(a)*1.32, c + Math.sin(a)*1.32, 22, .07, .07, 3, 'bronze')); }
    for (let k = 0; k < 8; k++){ const a = (k + .5)/8*Math.PI*2; s.push(sph(c + Math.cos(a)*.56, c + Math.sin(a)*.56, 22.4, 2, 'bronze')); }
    return {w: 6, h: 6, solids: s, jets: [[c, c, v % 2 ? 80 : 86, 0], [c, c, 67, 1, .38], [c, c, 58.5, 1, .7], [c, c, 43, 1, 1.12], ...sp.map(a => [c + Math.cos(a)*1.7, c + Math.sin(a)*1.7, 18.6, 2, a])]}; },
  // a port's fountain (5x5): a round basin with a moulded rim, a two-bowl column on a pedestal, a pine-cone finial
  fountain: (v) => { const s = [], c = 2.5, wm = v % 2 ? 'stone' : 'pale', W = {noShadow: true, noLine: true};
    s.push(cyl(c, c, 2.44, 0, 2.4, 'stone'), cyl(c, c, 2.3, 2.4, 11, wm, {cut: [cyl(c, c, 2.04, 6, 30, wm)]}), cyl(c, c, 2.38, 10, 12.4, 'stone', {cut: [cyl(c, c, 2.02, 6, 30, wm)]}), cyl(c, c, 2.06, 2.4, 8.6, 'water', W));
    s.push(prismN(c, c, .5, 2.4, 16, 'stone'), prismN(c, c, .58, 15, 17.4, wm), cyl(c, c, .26, 17, 36, wm), cone(c, c, .28, 1.02, 32, 38, wm, {cut: [cyl(c, c, .92, 36.2, 60, wm)]}), cyl(c, c, .94, 32, 37.4, 'water', W));
    s.push(cyl(c, c, .16, 38, 50, wm), cone(c, c, .18, .56, 47, 51, wm, {cut: [cyl(c, c, .47, 49.6, 70, wm)]}), cyl(c, c, .49, 47, 50.4, 'water', W), cone(c, c, .13, .04, 51, 58, wm), sph(c, c, 52.5, 2.4, wm));
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + Math.PI/4; s.push(sph(c + Math.cos(a)*.54, c + Math.sin(a)*.54, 18, 2.2, 'bronze')); }
    return {w: 5, h: 5, solids: s, jets: [[c, c, 58, 0], [c, c, 51, 1, .56], [c, c, 38, 1, 1.02], ...[0, 1, 2, 3].map(k => { const a = k*Math.PI/2 + Math.PI/4; return [c + Math.cos(a)*.64, c + Math.sin(a)*.64, 18, 2, a]; })]}; },
  fountain_small: (v) => { const s = [], c = 1; s.push(cyl(c, c, .95, 0, 7, 'stone', {cut: [cyl(c, c, .78, 4, 20, 'stone')]}), cyl(c, c, .8, 0, 5.6, 'water', {noShadow: true, noLine: true}), cyl(c, c, .16, 0, 16, 'pale'), sph(c, c, 18, 2.6, 'pale'));
    return {w: 2, h: 2, solids: s, jets: [[c, c, 20, 0]]}; },
  // a market cross: stepped octagonal base, a shaft, a cross; a town's has a roof over it (a buttercross)
  cross: () => { const s = [], c = 1; s.push(prismN(c, c, .95, 0, 3, 'stone'), prismN(c, c, .72, 3, 6, 'stone'), prismN(c, c, .5, 6, 9, 'stone'), prismN(c, c, .2, 9, 14, 'stone'), box(c - .08, c - .08, 14, c + .08, c + .08, 44, 'stone'), box(c - .08, c - .3, 34, c + .08, c + .3, 38.5, 'stone'), box(c - .1, c - .1, 44, c + .1, c + .1, 46, 'stone'));
    return {w: 2, h: 2, solids: s}; },
  // a market cross under a roof (a buttercross, 4x4, 30 Oct: a head of room under its eaves): a stepped octagon, eight
  // columns taller than a man, an octagonal entablature, a slate roof rising to a stone cross; the old cross inside
  buttercross: () => { const s = [], c = 2, R = 1.62; s.push(prismN(c, c, 1.96, 0, 2.4, 'stone'), prismN(c, c, 1.78, 2.4, 4.8, 'stone'), prismN(c, c, 1.62, 4.8, 6, 'pale'));
    for (let k = 0; k < 8; k++){ const a = (k + .5)/8*Math.PI*2, x = c + Math.cos(a)*R, y = c + Math.sin(a)*R; s.push(prismN(x, y, .14, 6, 8, 'stone', 4), cyl(x, y, .1, 8, 40, 'stone'), prismN(x, y, .15, 40, 42, 'stone', 4)); }
    s.push(prismN(c, c, 1.86, 42, 47, 'stone'), prismN(c, c, 1.94, 47, 48.6, 'pale'), cone(c, c, 2.04, .14, 48, 74, 'slate'), prismN(c, c, .2, 73, 78, 'stone'), box(c - .06, c - .06, 78, c + .06, c + .06, 90, 'stone'), box(c - .06, c - .24, 84, c + .06, c + .24, 86.5, 'stone'));
    s.push(prismN(c, c, .5, 6, 9, 'stone'), prismN(c, c, .3, 9, 12, 'stone'), box(c - .08, c - .08, 12, c + .08, c + .08, 34, 'stone'), box(c - .08, c - .26, 28, c + .08, c + .26, 31, 'stone'));
    return {w: 4, h: 4, solids: s, dims: {clear: 40}}; },
  well: (v) => { const s = [], c = .5; s.push(cyl(c, c, .42, 0, 10, 'stone', {cut: [cyl(c, c, .3, 4, 20, 'stone')]}), cyl(c, c, .32, 0, 5, 'dwater', {noShadow: true}));
    s.push(box(.08, .44, 0, .16, .56, 30, 'oak'), box(.84, .44, 0, .92, .56, 30, 'oak'), rod([.1, .5, 24], [.9, .5, 24], 1.8, 'wood'), gable(-.04, .14, 1.04, .86, 29, 39, 'x', v % 2 ? 'thatch' : 'tile'), rod([.5, .5, 23], [.5, .5, 14], .4, 'rope', {noLine: true}), cyl(.5, .5, .1, 11, 15, 'oak'));
    return {w: 1, h: 1, solids: s}; },
  /* the Unending's bands' pieces (R10, reworked to a person's scale and the catalogue's detail: a person stands 30 high):
     three a band, each built as the thing is built */
  // the Oathstair: the oath-lectern, the ash brazier, the oath-stone
  oathlectern: () => ({w: 1, h: 1, solids: [box(.12, .18, 0, .88, .82, 3, 'basalt'), box(.2, .26, 3, .8, .74, 6, 'basalt'), box(.36, .4, 6, .64, .6, 28, 'basalt'), ...[.36, .64].map(x => box(x - .03, .38, 6, x + .03, .62, 28, 'char')), box(.26, .3, 26, .74, .7, 29, 'basalt'),
    obox([.5, .5, 32], [.8, 0, .6], [0, 1, 0], [-.6, 0, .8], 7, 5, 1.2, 'basalt'), obox([.5, .5, 33.4], [.8, 0, .6], [0, 1, 0], [-.6, 0, .8], 6, 4.2, .5, 'cream'), rod([.36, .45, 34], [.62, .45, 32.4], .4, 'ember', {noLine: true}), rod([.36, .55, 34], [.62, .55, 32.4], .4, 'ember', {noLine: true}),
    ...[0, 1, 2, 3].map(k => ell(.24, .5, 24 - k*3, .03, .05, 1.4, 'iron', {cut: [ell(.24, .5, 24 - k*3, .02, .2, .8, 'iron')]})), ...[0, 1, 2, 3].map(k => ell(.76, .5, 24 - k*3, .03, .05, 1.4, 'iron', {cut: [ell(.76, .5, 24 - k*3, .02, .2, .8, 'iron')]}))]}),
  ashbrazier: () => ({w: 1, h: 1, solids: [ell(.5, .5, 0, .46, .44, 1.2, 'ash', {noLine: true}), ...[0, 1, 2].map(k => { const a = k*2.094 + .4; return rod([.5 + Math.cos(a)*.4, .5 + Math.sin(a)*.4, 0], [.5 + Math.cos(a)*.2, .5 + Math.sin(a)*.2, 24], 1, 'iron'); }),
    cyl(.5, .5, .24, 14, 15.2, 'iron', {cut: [cyl(.5, .5, .18, 13, 16, 'iron')]}), cone(.5, .5, .2, .4, 23, 31, 'iron', {cut: [cone(.5, .5, .16, .36, 25, 33, 'iron')]}), cyl(.5, .5, .42, 30, 32, 'iron', {cut: [cyl(.5, .5, .35, 29, 33, 'iron')]}),
    ell(.5, .5, 29, .33, .33, 3, 'ember', {noLine: true}), ...[[.42, .44, 0], [.6, .52, 1], [.48, .62, 2]].map(([x, y, k]) => cone(x, y, .09, 0, 30, 37 + k*2, 'fire', {noShadow: true, noLine: true})), ...[[.38, .55], [.62, .4]].map(([x, y]) => sph(x, y, 31.5, 1.3, 'char'))]}),
  oathstone: () => ({w: 1, h: 1, solids: [box(.15, .25, 0, .85, .75, 3, 'basalt'), obox([.5, .5, 26], [1, 0, 0], [0, 1, 0], [0, 0, 1], 11, 3.2, 24, 'basalt'), obox([.5, .5, 51], [1, 0, 0], [0, 1, 0], [0, 0, 1], 9, 2.8, 2, 'basalt'),
    ...[10, 16, 22, 28, 34, 40].map(z => obox([.5, .67, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], 7 - (z % 12 ? 1.5 : 0), .5, .45, 'ember', {noShadow: true, noLine: true})), obox([.5, .67, 45], [1, 0, 0], [0, 1, 0], [0, 0, 1], 2.5, .5, 2.5, 'ember', {noShadow: true, noLine: true}), ell(.3, .3, 1, .18, .12, 1, 'ash', {noLine: true})]}),
  // the Belfries: the great bell in its frame, the bell-ropes, the fallen bell
  towerbell: () => ({w: 2, h: 1, solids: [box(.05, .2, 0, 1.95, .8, 3, 'stone'), ...[.18, 1.82].map(x => box(x - .1, .38, 3, x + .1, .62, 64, 'oak')), ...[.18, 1.82].map(x => rod([x, .5, 12], [x + (x < 1 ? .42 : -.42), .5, 3], 1.6, 'oak')), ...[.18, 1.82].map(x => rod([x, .5, 50], [x + (x < 1 ? .3 : -.3), .5, 62], 1.4, 'oak')),
    box(0, .34, 61, 2, .66, 66, 'oak'), box(.75, .4, 55, 1.25, .6, 61, 'oak'), ...[.82, 1.18].map(x => box(x - .02, .38, 52, x + .02, .62, 61, 'iron')), cone(1, .5, .26, .2, 50, 55, 'brass'), cone(1, .5, .2, .62, 26, 50, 'brass'), cyl(1, .5, .66, 24, 27, 'brass'),
    cyl(1, .5, .64, 33, 34.2, 'gold', {noLine: true}), rod([1, .5, 50], [1, .5, 24], .7, 'iron'), sph(1, .5, 22.5, 2.2, 'iron'), rod([1, .5, 22], [1.3, .5, 2], .5, 'rope', {noLine: true})]}),
  ropepost: () => ({w: 1, h: 1, solids: [box(.3, .3, 0, .7, .7, 3, 'stone'), box(.4, .4, 3, .6, .6, 44, 'oak'), box(.34, .34, 42, .66, .66, 46, 'oak'), ...[.25, .5, .75].map(x => rod([x, .5, 46], [x, .5, 52], .5, 'rope', {noLine: true})),
    ...[.25, .75].map((x, k) => rod([x, .32, 52], [x, .32, 10 + k*6], .6, 'rope', {noLine: true})), ...[.25, .75].map((x, k) => ell(x, .32, 20 + k*6, .07, .07, 4.5, k ? 'cred' : 'cblue')), ...[.25, .75].map((x, k) => ell(x, .32, 20 + k*6, .072, .072, 1, 'cream', {noLine: true})),
    ...[0, 1, 2].map(k => ell(.5, .5, 8 + k*2.6, .3, .3, 1.4, 'rope', {cut: [cyl(.5, .5, .2, 0, 40, 'rope')]})), rod([.4, .4, 46], [.4, .4, 52], .4, 'iron')]}),
  fallenbell: () => ({w: 1, h: 1, solids: [cyl(.5, .5, .48, 0, 3, 'brass'), cone(.5, .5, .46, .34, 3, 10, 'brass'), cone(.5, .5, .34, .3, 10, 20, 'brass'), ell(.5, .5, 20, .3, .3, 6, 'brass'), cyl(.5, .5, .1, 25, 29, 'iron'), ...[4, 14].map(z => cyl(.5, .5, z < 10 ? .44 : .33, z, z + 1.2, 'gold', {noLine: true})),
    obox([.66, .3, 13], [.6, .8, 0], [-.8, .6, 0], [0, 0, 1], 1, .5, 9, 'black', {noShadow: true, noLine: true}), obox([.4, .9, 3], [1, -.2, 0], [.2, 1, 0], [0, 0, 1], 12, 2.6, 2.4, 'oak'), ...[[.15, .25], [.8, .85], [.22, .8]].map(([x, y]) => sph(x, y, 1.2, 2, 'stone'))]}),
  // the Hanging Gardens: the root-urn and its tree, the arch trellis, the raised bed
  rooturn: () => ({w: 1, h: 1, solids: [box(.15, .15, 0, .85, .85, 4, 'stone'), cone(.5, .5, .2, .34, 4, 12, 'clay'), ell(.5, .5, 17, .38, .38, 7, 'clay'), cone(.5, .5, .24, .3, 22, 26, 'clay', {cut: [cyl(.5, .5, .2, 24, 30, 'clay')]}),
    cyl(.5, .5, .2, 24.5, 25, 'earth', {noLine: true}), rod([.5, .5, 25], [.45, .5, 42], 1.4, 'bark'), rod([.46, .5, 34], [.22, .35, 44], .9, 'bark'), rod([.48, .5, 37], [.75, .6, 46], .9, 'bark'), rod([.5, .5, 18], [.9, .3, 2], .8, 'bark'), rod([.5, .5, 20], [.12, .7, 3], .7, 'bark'),
    ...[[.22, .35, 46, 4.5], [.75, .6, 48, 4.5], [.48, .48, 51, 5], [.35, .62, 44, 3.5], [.62, .35, 45, 3.5]].map(([x, y, z, r]) => sph(x, y, z, r, 'leaf')), ...[[.3, .4, 49], [.66, .55, 52], [.52, .3, 47]].map(([x, y, z]) => sph(x, y, z, 1, 'petal', {noLine: true}))]}),
  trellis: () => ({w: 1, h: 1, solids: [...[.12, .88].map(x => box(x - .04, .44, 0, x + .04, .56, 40, 'wood')), ...[8, 16, 24, 32].map(z => box(.12, .47, z, .88, .53, z + .8, 'wood')), ...[.3, .5, .7].map(x => box(x - .015, .47, 0, x + .015, .53, 40, 'wood')),
    ...Array.from({length: 7}, (_, k) => { const a = k/6*Math.PI; return box(.5 - Math.cos(a)*.38 - .04, .45, 40 + Math.sin(a)*12 - .6, .5 - Math.cos(a)*.38 + .04, .55, 40 + Math.sin(a)*12 + .6, 'wood'); }),
    ...[[.14, 6], [.18, 14], [.12, 22], [.2, 30], [.24, 40], [.4, 49], [.62, 50], [.8, 43], [.86, 33], [.84, 22], [.86, 12], [.5, 28], [.36, 18]].map(([x, z]) => sph(x, .5, z, 3, 'leaf', {noLine: true})), ...[[.22, 26], [.58, 51], [.84, 38], [.4, 14], [.7, 20]].map(([x, z]) => sph(x, .44, z, 1.3, 'flowers', {noLine: true}))]}),
  gardenbed: () => ({w: 2, h: 1, solids: [box(.1, .15, 0, 1.9, .85, 9, 'stone', {cut: [box(.2, .25, 7, 1.8, .75, 12, 'stone')]}), box(.2, .25, 6, 1.8, .75, 7.5, 'earth', {noLine: true}), ...[.4, .75, 1.1, 1.45].map((x, k) => sph(x, .4 + (k % 2)*.2, 9.5, 3, k % 2 ? 'cabbage' : 'leaf')),
    ...[.55, .95, 1.3, 1.65].map(x => cone(x, .62, .03, 0, 7, 17, 'grass', {noLine: true})), ...[.55, .95, 1.3].map(x => sph(x, .62, 17, 1.3, 'flowers', {noLine: true})), cyl(1.75, .3, .1, 9, 14, 'iron'), rod([1.75, .3, 13], [1.95, .2, 15], .5, 'iron')]}),
  // the Glass Cloisters: the eagle lectern, the stained-glass light, the candle-stand
  choirlectern: () => ({w: 1, h: 1, solids: [cone(.5, .5, .32, .24, 0, 3, 'gold'), ...[0, 1, 2].map(k => { const a = k*2.094; return sph(.5 + Math.cos(a)*.28, .5 + Math.sin(a)*.28, 1.4, 1.6, 'gold'); }), cyl(.5, .5, .06, 3, 28, 'gold'), cyl(.5, .5, .1, 14, 16, 'gold'), sph(.5, .5, 29, 2.6, 'gold'),
    ell(.5, .5, 33, .12, .1, 4, 'gold'), sph(.5, .62, 37, 1.6, 'gold'), cone(.5, .72, .04, 0, 36.5, 37.5, 'ochre'), obox([.32, .45, 35], [.5, .85, .2], [0, 0, 1], [.85, -.5, 0], 6, 4, .6, 'gold'), obox([.68, .45, 35], [-.5, .85, .2], [0, 0, 1], [-.85, -.5, 0], 6, 4, .6, 'gold'),
    obox([.5, .4, 38.5], [1, 0, 0], [0, .9, .4], [0, -.4, .9], 6, 3.6, .5, 'cream'), rod([.5, .36, 38], [.5, .1, 30], .3, 'cred', {noLine: true})]}),
  glasspane: () => ({w: 1, h: 1, solids: [box(.08, .38, 0, .92, .62, 4, 'stone'), ...[.12, .88].map(x => box(x - .05, .42, 4, x + .05, .58, 46, 'stone')), cone(.5, .5, .44, .02, 46, 64, 'stone', {cut: [box(-1, -1, -1, 2, .42, 99, 'stone'), box(-1, .58, -1, 2, 2, 99, 'stone')]}),
    ...[0, 1, 2].flatMap(i => [0, 1, 2, 3].map(j => box(.17 + i*.22, .49, 4 + j*10.5, .17 + (i + 1)*.22, .51, 4 + (j + 1)*10.5, ['cred', 'cblue', 'saffron', 'cgreen', 'cpurple'][(i*3 + j*2) % 5], {noLine: true}))),
    ...[.39, .61].map(x => box(x - .012, .48, 4, x + .012, .52, 46, 'black', {noLine: true})), ...[14.5, 25, 35.5, 46].map(z => box(.17, .48, z - .3, .83, .52, z + .3, 'black', {noLine: true})), cone(.5, .5, .3, .02, 46, 58, 'saffron', {noLine: true, cut: [box(-1, -1, -1, 2, .48, 99, 'saffron'), box(-1, .52, -1, 2, 2, 99, 'saffron')]})]}),
  candlestand: () => ({w: 1, h: 1, solids: [cone(.5, .5, .3, .2, 0, 3, 'iron'), cyl(.5, .5, .05, 3, 34, 'iron'), ...[5, 18, 30].map(z => sph(.5, .5, z, 1.3, 'iron')), rod([.14, .5, 34], [.86, .5, 34], .6, 'iron'), rod([.5, .2, 30], [.5, .8, 30], .6, 'iron'),
    ...[[.14, .5, 34], [.86, .5, 34], [.5, .2, 30], [.5, .8, 30], [.5, .5, 34]].flatMap(([x, y, z]) => [cyl(x, y, .07, z, z + 1, 'iron'), cyl(x, y, .04, z + 1, z + 6, 'cream'), cone(x, y, .03, 0, z + 6, z + 9, 'fire', {noShadow: true, noLine: true})])]}),
  // the Stormcrown: the lightning rod, the storm coil, the charged cage
  lightningrod: () => ({w: 1, h: 1, solids: [box(.15, .15, 0, .85, .85, 6, 'stone'), box(.25, .25, 6, .75, .75, 9, 'stone'), cyl(.5, .5, .08, 9, 70, 'bronze'), cone(.5, .5, .08, 0, 70, 78, 'bronze'), ...[0, 1, 2, 3].map(k => rod([.5, .5, 22 + k*12], [.5 + (k % 2 ? .3 : -.3), .5, 26 + k*12], .7, 'bronze')),
    ...[0, 1, 2, 3, 4, 5].map(k => ell(.5, .5, 12 + k*2, .14, .14, .9, 'gold', {cut: [cyl(.5, .5, .09, 0, 90, 'gold')]})), sph(.5, .5, 79, 1.6, 'lampglass', {noShadow: true, noLine: true}), rod([.5, .5, 70], [.4, .5, 82], .3, 'lampglass', {noShadow: true, noLine: true}), rod([.4, .5, 82], [.58, .5, 88], .3, 'lampglass', {noShadow: true, noLine: true})]}),
  coilpost: () => ({w: 1, h: 1, solids: [cyl(.5, .5, .36, 0, 4, 'stone'), cyl(.5, .5, .28, 4, 8, 'iron'), cyl(.5, .5, .12, 8, 40, 'iron'), ...Array.from({length: 10}, (_, k) => ell(.5, .5, 11 + k*2.8, .22, .22, 1, 'bronze', {cut: [cyl(.5, .5, .13, 0, 60, 'bronze')]})),
    ell(.5, .5, 44, .34, .34, 3, 'bronze', {cut: [ell(.5, .5, 44, .16, .16, 6, 'bronze')]}), sph(.5, .5, 44, 2.4, 'lampglass', {noShadow: true}), ...[[.14, .3, 47], [.84, .64, 49], [.3, .84, 46]].map(([x, y, z]) => sph(x, y, z, .9, 'lampglass', {noShadow: true, noLine: true}))]}),
  stormcage: () => ({w: 1, h: 1, solids: [cyl(.5, .5, .4, 0, 4, 'stone'), ...Array.from({length: 8}, (_, k) => { const a = k/8*6.283; return rod([.5 + Math.cos(a)*.32, .5 + Math.sin(a)*.32, 4], [.5 + Math.cos(a)*.18, .5 + Math.sin(a)*.18, 38], .6, 'iron'); }),
    cyl(.5, .5, .34, 4, 6, 'iron', {cut: [cyl(.5, .5, .28, 3, 7, 'iron')]}), cone(.5, .5, .22, .04, 38, 44, 'iron'), sph(.5, .5, 20, 5, 'lampglass', {noShadow: true}), sph(.5, .5, 20, 2.2, 'marble', {noShadow: true, noLine: true})]}),
  // the Frozen Heights: the choir stall, the ice column, the frozen chorister
  choirstall: () => ({w: 2, h: 1, solids: [box(.05, .15, 0, 1.95, .85, 3, 'stone'), box(.1, .2, 3, 1.9, .72, 13, 'oak'), box(.1, .66, 13, 1.9, .82, 40, 'oak'), ...[.1, .55, 1, 1.45, 1.9].map(x => box(x - .05, .2, 3, x + .05, .82, 20, 'oak')),
    box(.05, .2, 40, 1.95, .86, 44, 'oak'), ...[.32, .78, 1.22, 1.68].map(x => box(x - .14, .64, 22, x + .14, .66, 36, 'cream', {noLine: true})), box(.05, .18, 44, 1.95, .88, 47, 'snow', {noLine: true}), box(.1, .18, 12.5, 1.9, .72, 14, 'snow', {noLine: true}),
    ...[.2, .45, .7, 1.1, 1.35, 1.6, 1.85].map((x, k) => cone(x, .2, .04, 0, 40, 33 - (k % 3)*3, 'ice', {noShadow: true, noLine: true}))]}),
  iciclecol: () => ({w: 1, h: 1, solids: [cone(.5, .5, .4, .3, 0, 8, 'snow'), cone(.5, .5, .24, .2, 8, 56, 'ice'), cone(.5, .5, .3, .38, 54, 62, 'ice'), ...[[.3, .4, 18], [.7, .62, 28], [.6, .28, 40], [.34, .66, 46]].map(([x, y, z]) => cone(x, y, .08, 0, z, z - 10, 'ice', {noLine: true})),
    ...[[.25, .3], [.75, .7]].map(([x, y]) => cone(x, y, .1, 0, 0, 14, 'ice', {noLine: true})), ell(.5, .5, 63, .36, .36, 2, 'snow', {noLine: true})]}),
  frozenstatue: () => ({w: 1, h: 1, solids: [box(.18, .18, 0, .82, .82, 6, 'stone'), cone(.5, .5, .22, .14, 6, 26, 'marble'), sph(.5, .5, 30, 3.6, 'marble'), ell(.5, .5, 27, .2, .18, 2.2, 'marble'), rod([.38, .5, 24], [.5, .38, 20], 1.6, 'marble'), rod([.62, .5, 24], [.5, .38, 20], 1.6, 'marble'),
    box(.42, .3, 18, .58, .34, 23, 'cream'), cone(.5, .5, .32, .3, 6, 30, 'ice', {noLine: true, noShadow: true}), ell(.5, .5, 34, .34, .32, 3, 'snow', {noLine: true}), ...[.3, .7].map(x => cone(x, .22, .04, 0, 30, 22, 'ice', {noLine: true}))]}),
  // the Orrery: the great gear, the armillary, the brass telescope
  gearwheel: () => ({w: 1, h: 1, solids: [box(.15, .3, 0, .85, .7, 5, 'stone'), ...[.24, .76].map(x => box(x - .04, .42, 5, x + .04, .58, 26, 'iron')), rod([.24, .5, 26], [.76, .5, 26], 1, 'iron'),
    ell(.5, .5, 30, .44, .08, 22, 'brass', {cut: [ell(.5, .5, 30, .32, .3, 16, 'brass')]}), ...Array.from({length: 16}, (_, k) => { const a = k/16*6.283; return box(.5 + Math.cos(a)*.47 - .04, .45, 30 + Math.sin(a)*23.5 - 1.6, .5 + Math.cos(a)*.47 + .04, .55, 30 + Math.sin(a)*23.5 + 1.6, 'brass'); }),
    ...[0, 1, 2, 3, 4, 5].map(k => { const a = k/6*6.283; return rod([.5, .5, 30], [.5 + Math.cos(a)*.32, .5, 30 + Math.sin(a)*16], 1, 'brass'); }), cyl(.5, .5, .08, 26, 34, 'gold'), ell(.82, .5, 12, .14, .06, 7, 'brass')]}),
  orrerysphere: () => ({w: 1, h: 1, solids: [...[0, 1, 2].map(k => { const a = k*2.094 + .5; return rod([.5 + Math.cos(a)*.42, .5 + Math.sin(a)*.42, 0], [.5, .5, 14], 1.1, 'brass'); }), cyl(.5, .5, .07, 14, 26, 'brass'),
    ell(.5, .5, 42, .46, .46, 1.4, 'brass', {cut: [ell(.5, .5, 42, .4, .4, 3, 'brass')]}), ell(.5, .5, 42, .46, .05, 17, 'brass', {cut: [ell(.5, .5, 42, .4, .2, 14.6, 'brass')]}), ell(.5, .5, 42, .05, .46, 17, 'gold', {cut: [ell(.5, .5, 42, .2, .4, 14.6, 'gold')]}), cyl(.5, .5, .03, 24, 60, 'brass'),
    sph(.5, .5, 42, 4.5, 'lampglass', {noShadow: true}), ...[[.2, .3, 48, 1.8, 'cblue'], [.82, .62, 36, 2.2, 'cred'], [.3, .78, 54, 1.4, 'marble'], [.7, .25, 30, 1.6, 'saffron']].map(([x, y, z, r, m]) => sph(x, y, z, r, m)),
    ...[[.2, .3, 48], [.82, .62, 36], [.3, .78, 54], [.7, .25, 30]].map(([x, y, z]) => rod([.5, .5, 42], [x, y, z], .3, 'brass', {noLine: true}))]}),
  telescope: () => ({w: 1, h: 1, solids: [...[0, 1, 2].map(k => { const a = k*2.094 + .2; return rod([.5 + Math.cos(a)*.38, .5 + Math.sin(a)*.38, 0], [.5, .5, 26], 1, 'oak'); }), sph(.5, .5, 26, 2, 'brass'),
    rod([.22, .62, 20], [.78, .38, 40], 2.6, 'brass'), rod([.62, .45, 33], [.8, .37, 41.5], 3.4, 'brass'), rod([.18, .64, 18.5], [.24, .61, 21], 1.8, 'gold'), ...[.38, .58].map(t => ell(.22 + t*.56, .62 - t*.24, 20 + t*20, .07, .07, 3, 'gold', {cut: [ell(.22 + t*.56, .62 - t*.24, 20 + t*20, .05, .05, 6, 'gold')]})),
    box(.6, .7, 0, .9, .95, 8, 'oak'), box(.58, .68, 8, .92, .97, 9, 'cream', {noLine: true})]}),
  // the Shattered Sky: the chain bollard, the fallen planks, the hanging rock
  chainbollard: () => ({w: 1, h: 1, solids: [cyl(.5, .5, .38, 0, 4, 'stone'), cone(.5, .5, .28, .22, 4, 24, 'stone'), ell(.5, .5, 25, .3, .3, 4, 'stone'), cyl(.5, .5, .3, 10, 12, 'iron'), cyl(.5, .5, .25, 18, 20, 'iron'),
    ...Array.from({length: 7}, (_, k) => ell(.72 + k*.05, .5 - k*.06, 14 - k*2, k % 2 ? .04 : .09, k % 2 ? .09 : .04, 1.8, 'iron', {cut: [ell(.72 + k*.05, .5 - k*.06, 14 - k*2, k % 2 ? .02 : .06, k % 2 ? .06 : .02, 1.1, 'iron')]}))]}),
  plankpile: () => ({w: 2, h: 1, solids: [obox([.8, .5, 2], [.95, .3, 0], [-.3, .95, 0], [0, 0, 1], 30, 4, 2, 'wood'), obox([1.1, .55, 6], [.9, -.4, .15], [.4, .9, 0], [0, 0, 1], 28, 4, 2, 'newwood'), obox([1, .4, 10], [1, .1, -.1], [-.1, 1, 0], [0, 0, 1], 26, 3.4, 1.8, 'wood'),
    obox([1.2, .62, 4], [.2, .3, .93], [.98, -.2, 0], [-.3, .9, -.2], 18, 3, 1.6, 'wood'), rod([.2, .5, 3], [1.8, .4, 13], .7, 'rope', {noLine: true}), ...[[.4, .3], [1.6, .7]].map(([x, y]) => sph(x, y, 2, 3, 'stone'))]}),
  skyrock: () => ({w: 1, h: 1, solids: [ell(.5, .5, 0, .3, .26, 1, 'black', {noShadow: true, noLine: true}), cone(.5, .5, .1, .4, 18, 34, 'stone'), ell(.5, .5, 35, .42, .4, 3, 'grass'), sph(.36, .42, 39, 3, 'leaf'), cone(.66, .56, .04, 0, 36, 44, 'pine'),
    ...[[.3, .5], [.7, .5]].map(([x, y]) => rod([x, y, 34], [x, y, 58], .5, 'iron', {noLine: true})), ...[[.4, .6, 14], [.62, .36, 11]].map(([x, y, z]) => sph(x, y, z, 1.8, 'stone'))]}),
  // the Sunward Court: the empty throne, the gilded urn, the sun-standard
  emptythrone: () => ({w: 2, h: 1, solids: [box(0, .05, 0, 2, .95, 4, 'marble'), box(.2, .15, 4, 1.8, .85, 8, 'marble'), box(.5, .25, 8, 1.5, .75, 18, 'gold'), box(.55, .3, 18, 1.45, .7, 20, 'crimson'),
    box(.5, .62, 18, 1.5, .78, 52, 'gold'), box(.6, .6, 22, 1.4, .64, 48, 'crimson', {noLine: true}), ...[.42, 1.58].map(x => box(x - .08, .25, 8, x + .08, .78, 30, 'gold')), ...[.42, 1.58].map(x => sph(x, .3, 31.5, 2.4, 'gold')),
    ...Array.from({length: 9}, (_, k) => { const a = .2 + k/8*2.74; return rod([1, .7, 50], [1 + Math.cos(a)*.62, .7, 50 + Math.sin(a)*18], .8, 'gold'); }), sph(1, .7, 54, 4, 'gold'), sph(1, .64, 54, 2, 'cred', {noLine: true})]}),
  gildedurn: () => ({w: 1, h: 1, solids: [box(.18, .18, 0, .82, .82, 8, 'marble'), box(.14, .14, 8, .86, .86, 10, 'marble'), cyl(.5, .5, .22, 10, 13, 'gold'), cone(.5, .5, .14, .34, 13, 22, 'gold'), ell(.5, .5, 26, .38, .38, 7, 'gold'), cone(.5, .5, .24, .14, 31, 36, 'gold'),
    cone(.5, .5, .14, .26, 36, 40, 'gold'), ...[.12, .88].map(x => ell(x, .5, 30, .08, .05, 5, 'gold', {cut: [ell(x, .5, 30, .05, .2, 3.2, 'gold')]})), cyl(.5, .5, .385, 24, 26, 'crimson', {noLine: true})]}),
  sunstandard: () => ({w: 1, h: 1, solids: [box(.25, .25, 0, .75, .75, 4, 'marble'), cyl(.5, .5, .05, 4, 70, 'gold'), sph(.5, .5, 72, 2.2, 'gold'), rod([.5, .5, 66], [.95, .5, 66], .6, 'gold'),
    box(.52, .48, 38, .95, .52, 66, 'ccream'), box(.52, .47, 38, .95, .53, 40, 'saffron', {noLine: true}), ell(.735, .47, 54, .12, .02, 6, 'gold', {noLine: true}), ...Array.from({length: 8}, (_, k) => { const a = k/8*6.283; return rod([.735, .465, 54], [.735 + Math.cos(a)*.17, .465, 54 + Math.sin(a)*8.6], .4, 'saffron', {noLine: true}); })]}),
  // the Crown: the star lantern, the crown on its plinth, the King's statue
  starlantern: () => ({w: 1, h: 1, solids: [cone(.5, .5, .34, .22, 0, 5, 'marble'), cyl(.5, .5, .07, 5, 46, 'gold'), ...[14, 30].map(z => sph(.5, .5, z, 1.4, 'gold')), cone(.5, .5, .12, .3, 44, 48, 'gold'),
    box(.3, .3, 48, .7, .7, 62, 'lampglass', {noShadow: true}), ...[[.3, .3], [.7, .3], [.3, .7], [.7, .7]].map(([x, y]) => box(x - .03, y - .03, 48, x + .03, y + .03, 62, 'gold')), cone(.5, .5, .3, .04, 62, 70, 'gold'), sph(.5, .5, 71, 1.4, 'lampglass', {noShadow: true}), sph(.5, .5, 55, 2.6, 'marble', {noShadow: true, noLine: true})]}),
  cloudplinth: () => ({w: 1, h: 1, solids: [box(.12, .12, 0, .88, .88, 4, 'marble'), box(.2, .2, 4, .8, .8, 28, 'marble'), ...[.2, .8].flatMap(x => [.2, .8].map(y => cyl(x, y, .05, 4, 28, 'gold'))), box(.12, .12, 28, .88, .88, 31, 'marble'),
    ell(.5, .5, 33, .3, .3, 2.6, 'crimson'), cyl(.5, .5, .2, 35, 40, 'gold', {cut: [cyl(.5, .5, .16, 34, 42, 'gold')]}), ...Array.from({length: 6}, (_, k) => { const a = k/6*6.283; return cone(.5 + Math.cos(a)*.18, .5 + Math.sin(a)*.18, .05, 0, 40, 44, 'gold'); }),
    ...[[.32, .5], [.68, .5], [.5, .32]].map(([x, y]) => sph(x, y, 38, 1, 'cred', {noLine: true}))]}),
  kingstatue: () => ({w: 1, h: 1, solids: [box(.1, .1, 0, .9, .9, 5, 'marble'), box(.16, .16, 5, .84, .84, 10, 'marble'), cone(.5, .5, .3, .16, 10, 42, 'marble'), ell(.5, .5, 40, .24, .16, 3.4, 'marble'), sph(.5, .5, 47, 4.4, 'marble'),
    cyl(.5, .5, .2, 50, 53, 'gold', {cut: [cyl(.5, .5, .16, 49, 55, 'gold')]}), ...[0, 1, 2, 3, 4].map(k => { const a = k/5*6.283; return cone(.5 + Math.cos(a)*.18, .5 + Math.sin(a)*.18, .04, 0, 53, 57, 'gold'); }),
    rod([.3, .45, 38], [.24, .3, 14], 2, 'marble'), rod([.7, .45, 38], [.76, .36, 26], 2, 'marble'), cyl(.76, .36, .03, 10, 48, 'gold'), sph(.76, .36, 49, 1.4, 'gold')]}),
  // the Under-Ash: the ash anvil, the cinder heap, the quench trough
  ashanvil: () => ({w: 1, h: 1, solids: [cone(.5, .5, .4, .32, 0, 14, 'char'), box(.2, .36, 14, .8, .64, 17, 'iron'), box(.3, .4, 17, .7, .6, 20, 'iron'), box(.18, .34, 20, .82, .66, 24, 'iron'), cone(.86, .5, .12, 0, 21, 22.5, 'iron'), box(.14, .36, 21, .2, .64, 24, 'iron'),
    rod([.3, .45, 25], [.55, .42, 25.5], 1, 'oak'), box(.52, .36, 24, .62, .5, 28, 'iron'), sph(.4, .55, 24.5, 1.2, 'ember', {noShadow: true, noLine: true}), rod([.1, .2, 0], [.2, .4, 14], .5, 'iron'), rod([.15, .2, 0], [.22, .4, 14], .5, 'iron'), ell(.5, .5, 0, .5, .48, 1, 'ash', {noLine: true})]}),
  cinderheap: () => ({w: 1, h: 1, solids: [ell(.5, .5, 0, .48, .44, 14, 'ash'), ell(.36, .58, 3, .22, .2, 7, 'char'), ...[[.4, .45, 11], [.6, .55, 9], [.5, .35, 8], [.3, .6, 6], [.66, .38, 5]].map(([x, y, z]) => sph(x, y, z, 1.6, 'ember', {noShadow: true, noLine: true})),
    ...[[.62, .42, 12], [.48, .62, 10]].map(([x, y, z]) => sph(x, y, z, 2.2, 'char')), rod([.2, .3, 6], [.6, .2, 16], .7, 'iron')]}),
  quenchtrough: () => ({w: 2, h: 1, solids: [box(.1, .2, 0, 1.9, .8, 14, 'basalt', {cut: [box(.2, .3, 4, 1.8, .7, 20, 'basalt')]}), box(.2, .3, 4, 1.8, .7, 11, 'dwater', {noLine: true, noShadow: true}), ...[.4, 1.6].map(x => box(x - .08, .15, 14, x + .08, .85, 17, 'iron')),
    rod([.7, .5, 18], [1.3, .52, 6], .7, 'iron'), rod([.72, .55, 18], [1.32, .58, 6], .7, 'iron'), sph(1.3, .54, 6, 1.4, 'ember', {noShadow: true, noLine: true}), ...[[1, .5, 16], [1.2, .45, 22], [.9, .55, 26]].map(([x, y, z]) => sph(x, y, z, 2, 'ash', {noShadow: true, noLine: true}))]}),
  // the Root Halls: the root pillar, the egg sacs, the web frame
  rootpillar: () => ({w: 1, h: 1, solids: [cone(.5, .5, .46, .3, 0, 12, 'bark'), cone(.5, .5, .3, .24, 12, 66, 'bark'), cone(.5, .5, .24, .4, 60, 70, 'bark'), ...[0, 1, 2, 3].map(k => rod([.5 + Math.cos(k*1.6)*.26, .5 + Math.sin(k*1.6)*.26, 40 - k*8], [.5 + Math.cos(k*1.6)*.5, .5 + Math.sin(k*1.6)*.5, 0], 2, 'bark')),
    ...[0, 1, 2].map(k => rod([.5 + Math.cos(k*2.1 + .8)*.24, .5 + Math.sin(k*2.1 + .8)*.24, 66], [.5 + Math.cos(k*2.1 + .8)*.3, .5 + Math.sin(k*2.1 + .8)*.3, 14], .8, 'gnarl', {noLine: true})), box(.3, .66, 24, .7, .7, 32, 'stone', {noLine: true}), box(.26, .25, 44, .44, .3, 50, 'stone', {noLine: true})]}),
  eggsacs: () => ({w: 1, h: 1, solids: [ell(.38, .42, 7, .28, .26, 8, 'pale'), ell(.68, .6, 5, .22, .22, 6, 'pale'), ell(.5, .26, 12, .2, .2, 6, 'pale'), ell(.3, .72, 4, .16, .16, 4.4, 'pale'),
    ...[[.38, .42, 7], [.68, .6, 5], [.5, .26, 12]].map(([x, y, z]) => ell(x, y - .02, z + 2, .1, .06, 2, 'foxbell', {noLine: true, noShadow: true})), ...[0, 1, 2, 3].map(k => rod([.1 + k*.27, .1, 0], [.4 + k*.08, .45, 16], .4, 'marble', {noLine: true})), ell(.5, .5, 0, .48, .46, .8, 'marble', {noLine: true})]}),
  /* a web strung between two posts (R10, and Mother Loom's fields, 2 Dec): gnarled posts with a lashed crossbar, the web
     laid in layers (spokes, then rings round them, sagging), a thicker rim where it is anchored and a wrapped bundle
     caught in it, so it reads at a battlefield's zoom */
  webframe: () => { const s = [], cz = 26, R = 20, sp = 9, P = t => [.5 + t*.42, .5 - t*.42], ring = (k, z) => { const t = Math.cos(k/sp*6.283)*z/R; return [...P(t), cz + Math.sin(k/sp*6.283)*z]; };      /* (its face across the view, posts at opposite corners) */
    const A = P(-.95), B = P(.95);
    s.push(cyl(A[0], A[1], .09, 0, 46, 'bark'), cyl(B[0], B[1], .08, 0, 42, 'bark'), sph(A[0], A[1], 46, 1.6, 'char'), sph(B[0], B[1], 42, 1.5, 'char'), rod([A[0], A[1], 44], [B[0], B[1], 40], 1.4, 'bark'), rod([A[0], A[1], 6], [...P(-.7), 2], 1, 'bark'));      // the posts and their crossbar
    for (let k = 0; k < sp; k++) s.push(rod([.5, .5, cz], ring(k, R), .55, 'cream', {noLine: true}));      // the spokes
    for (const z of [6, 11, 16, 20]) for (let k = 0; k < sp; k++){ const a = ring(k, z), b = ring(k + 1, z); const m = [(a[0] + b[0])/2, (a[1] + b[1])/2, (a[2] + b[2])/2 - 1.2]; s.push(rod(a, m, .35, 'canvas', {noLine: true}), rod(m, b, .35, 'canvas', {noLine: true})); }      // the rings, each sagging between spokes
    for (const [a, b] of [[[A[0], A[1], 44], ring(4, R)], [[B[0], B[1], 40], ring(1, R)], [[A[0], A[1], 8], ring(5, R)], [[B[0], B[1], 8], ring(8, R)]]) s.push(rod(a, b, .8, 'cream'));      // anchor lines, thicker
    { const q = P(.25); s.push(ell(q[0], q[1], 20, .07, .07, 5, 'canvas'), rod([q[0], q[1], 25], [q[0], q[1], 27], .3, 'cream')); }      // a wrapped bundle caught in it
    return {w: 1, h: 1, solids: s}; },
  chaincoffin: () => ({w: 2, h: 1, solids: [box(0, .1, 0, 2, .9, 1.2, 'dwater', {noShadow: true, noLine: true}), ...[.12, 1.88].map(x => box(x - .07, .42, 0, x + .07, .58, 52, 'oak')), box(.05, .4, 50, 1.95, .6, 54, 'oak'),
    obox([1, .5, 18], [1, 0, 0], [0, 1, 0], [0, 0, 1], 13, 5.6, 4, 'oak'), obox([1, .5, 22.5], [1, 0, 0], [0, 1, 0], [0, 0, 1], 13.6, 6, 1, 'dark'), ...[.6, 1, 1.4].map(x => box(x - .02, .2, 14, x + .02, .8, 23, 'iron')),
    ...[.45, 1.55].flatMap(x => Array.from({length: 6}, (_, k) => ell(x, .5, 26 + k*4, k % 2 ? .02 : .05, k % 2 ? .05 : .02, 2.2, 'iron', {cut: [ell(x, .5, 26 + k*4, k % 2 ? .01 : .03, k % 2 ? .03 : .01, 1.4, 'iron')]})))]}),
  mooringpost: () => ({w: 1, h: 1, solids: [ell(.5, .5, 0, .34, .34, .6, 'dwater', {noShadow: true, noLine: true}), cyl(.5, .5, .15, 0, 40, 'oak'), cone(.5, .5, .15, .08, 40, 43, 'oak'), ...[0, 1, 2].map(k => ell(.5, .5, 16 + k*2.5, .21, .21, 1.1, 'rope', {cut: [cyl(.5, .5, .15, 0, 60, 'rope')]})),
    rod([.62, .5, 16], [.98, .62, 1], .5, 'rope', {noLine: true}), rod([.5, .5, 36], [.82, .5, 36], .6, 'iron'), rod([.82, .5, 36], [.82, .5, 32], .3, 'iron'), box(.75, .43, 24, .89, .57, 32, 'iron', {cut: [box(.77, .41, 25, .87, .59, 31, 'iron')]}), box(.77, .45, 25, .87, .55, 31, 'lampglass', {noShadow: true}),
    ...[0, 1, 2, 3].map(k => box(.36, .36, k*3, .64, .64, k*3 + .6, 'moss', {noLine: true}))]}),
  sunkboat: () => ({w: 2, h: 1, solids: [box(0, .05, 0, 2, .95, 1.2, 'dwater', {noShadow: true, noLine: true}), obox([1, .5, 2], [.95, .3, .1], [-.3, .95, 0], [0, 0, 1], 30, 10, 7, 'oak', {cut: [obox([1, .5, 5], [.95, .3, .1], [-.3, .95, 0], [0, 0, 1], 27, 8, 7, 'oak')]}),
    box(.7, .35, 3, 1.3, .65, 4.2, 'dwater', {noShadow: true, noLine: true}), ...[.8, 1.2].map(x => box(x - .06, .3, 4, x + .06, .7, 5.4, 'oak')), rod([.3, .8, 4], [1.6, .2, 9], .6, 'wood'), obox([1.6, .2, 9], [.9, -.4, 0], [.4, .9, 0], [0, 0, 1], 4, 2, .6, 'wood')]}),
  // the Bone Orchards: the bone tree, the bone basket, the skull cairn
  bonetree: () => ({w: 1, h: 1, solids: [ell(.5, .5, 0, .4, .36, 2, 'earth', {noLine: true}), cone(.5, .5, .16, .09, 0, 36, 'pale'), ...[[.18, .28, 50, 32], [.84, .36, 54, 30], [.56, .84, 56, 34], [.3, .7, 46, 28], [.72, .2, 48, 36]].map(([x, y, z, z0]) => rod([.5, .5, z0], [x, y, z], 1.3, 'pale')),
    ...[[.18, .28, 50], [.84, .36, 54], [.56, .84, 56], [.3, .7, 46], [.72, .2, 48]].map(([x, y, z]) => sph(x, y, z, 2, 'marble')), ...[[.2, .3, 47], [.82, .38, 51], [.56, .8, 53], [.7, .22, 45]].map(([x, y, z]) => sph(x, y, z - 4, 1.6, 'pale')),
    ...[[.82, .38, 47], [.3, .7, 42]].map(([x, y, z]) => rod([x, y, z], [x, y, z - 8], .3, 'rope', {noLine: true}))]}),
  bonebasket: () => ({w: 1, h: 1, solids: [cone(.5, .5, .28, .38, 0, 14, 'osier', {cut: [cyl(.5, .5, .3, 3, 24, 'osier')]}), ...[4, 9].map(z => cyl(.5, .5, .33 + z*.006, z, z + 1, 'oak', {noLine: true})), rod([.16, .5, 14], [.84, .5, 14], .6, 'osier', {noLine: true}),
    ...[[.42, .45, 15], [.58, .55, 15], [.5, .38, 16], [.45, .6, 14.5]].map(([x, y, z]) => sph(x, y, z, 2.4, 'pale')), ...[[.42, .4], [.58, .5]].map(([x, y]) => box(x - .03, y - .06, 15, x + .03, y - .05, 16.4, 'black', {noLine: true})), rod([.3, .4, 15], [.75, .62, 17], .9, 'pale')]}),
  skullcairn: () => ({w: 1, h: 1, solids: [...[[.3, .3, 3], [.6, .3, 3], [.75, .6, 3], [.4, .65, 3], [.45, .45, 9], [.65, .48, 9], [.55, .55, 15]].flatMap(([x, y, z]) => [sph(x, y, z, 3.4, 'pale'), box(x - .1, y - .2, z - .6, x - .02, y - .16, z + 1, 'black', {noLine: true}), box(x + .02, y - .2, z - .6, x + .1, y - .16, z + 1, 'black', {noLine: true})]),
    cyl(.55, .55, .04, 18, 30, 'pale'), sph(.55, .55, 31, 1.4, 'pale')]}),
  // the Lightless Deep: the miner's lamp, the ore cart, the pit props
  minerlamp: () => ({w: 1, h: 1, solids: [box(.25, .25, 0, .75, .75, 4, 'stone'), box(.42, .42, 4, .58, .58, 48, 'pittimber'), rod([.5, .5, 48], [.86, .5, 48], 1, 'pittimber'), rod([.5, .5, 40], [.76, .5, 48], .8, 'pittimber'), rod([.8, .5, 48], [.8, .5, 44], .4, 'iron'),
    cone(.8, .5, .04, .14, 41, 44, 'iron'), box(.68, .38, 30, .92, .62, 41, 'iron', {cut: [box(.7, .36, 31, .9, .64, 40, 'iron'), box(.66, .4, 31, .94, .6, 40, 'iron')]}), box(.71, .41, 31, .89, .59, 40, 'lampglass', {noShadow: true}),
    cone(.8, .5, .14, .1, 28.5, 30, 'iron'), sph(.8, .5, 35, 2, 'fire', {noShadow: true, noLine: true}), ell(.5, .5, 0, .46, .44, .8, 'ash', {noLine: true})]}),
  oretub: () => ({w: 1, h: 1, solids: [...[.3, .7].map(y => box(.02, y - .03, 0, .98, y + .03, 1, 'iron')), ...[.15, .5, .85].map(x => box(x - .05, .2, 0, x + .05, .8, .8, 'pittimber')),
    box(.18, .22, 6, .82, .78, 18, 'pittimber', {cut: [box(.22, .26, 9, .78, .74, 30, 'pittimber')]}), ...[9, 15].map(z => box(.17, .21, z, .83, .79, z + 1, 'iron', {noLine: true})),
    ...[[.25, .3], [.75, .3], [.25, .7], [.75, .7]].map(([x, y]) => ell(x, y, 4, .1, .02, 4, 'iron')), ...[[.35, .45], [.55, .55], [.65, .4], [.45, .62], [.5, .5]].map(([x, y], k) => sph(x, y, 17 + (k === 4 ? 3 : 0), 3, k % 2 ? 'basalt' : 'slag'))]}),
  pitprops: () => ({w: 2, h: 1, solids: [...[.15, 1.85].map(x => cyl(x, .5, .11, 0, 46, 'pittimber')), box(0, .36, 44, 2, .64, 50, 'pittimber'), ...[.15, 1.85].map(x => box(x - .1, .38, 41, x + .1, .62, 44, 'pittimber')),
    ...[.5, .9, 1.3].map(x => box(x - .08, .62, 50, x + .08, .66, 54, 'pittimber', {noLine: true})), rod([1.85, .5, 10], [1.4, .5, 0], 1.6, 'pittimber'), ...[[.4, .3], [1.1, .7], [1.6, .25]].map(([x, y]) => sph(x, y, 1.5, 3, 'basalt'))]}),
  // the Hollow's Lungs: the flesh pillar, the breathing vent, the rib arch
  fleshpillar: () => ({w: 1, h: 1, solids: [cone(.5, .5, .44, .3, 0, 10, 'stone'), cone(.5, .5, .3, .22, 10, 30, 'skin'), cone(.5, .5, .22, .3, 30, 56, 'skin'), ...[0, 1, 2, 3, 4, 5].map(k => ell(.5, .5, 13 + k*7, .32, .32, 1.4, 'red', {cut: [cyl(.5, .5, .2, 0, 70, 'red')]})),
    ...[0, 1, 2].map(k => rod([.5 + Math.cos(k*2.1)*.24, .5 + Math.sin(k*2.1)*.24, 10], [.5 + Math.cos(k*2.1 + .7)*.26, .5 + Math.sin(k*2.1 + .7)*.26, 54], .7, 'cpurple', {noLine: true})), cone(.5, .5, .3, .4, 56, 61, 'stone')]}),
  ventmouth: () => ({w: 1, h: 1, solids: [ell(.5, .5, 0, .48, .46, 14, 'skin', {cut: [ell(.5, .5, 14, .22, .22, 9, 'skin')]}), ell(.5, .5, 5, .22, .22, 4, 'rootglow', {noShadow: true, noLine: true}), ell(.5, .5, 12, .26, .26, 1.6, 'red', {cut: [ell(.5, .5, 12, .2, .2, 4, 'red')]}),
    ...[0, 1, 2, 3].map(k => rod([.5 + Math.cos(k*1.57)*.3, .5 + Math.sin(k*1.57)*.3, 12], [.5 + Math.cos(k*1.57)*.48, .5 + Math.sin(k*1.57)*.48, 0], .6, 'cpurple', {noLine: true})), ...[[.5, .5, 20, 3], [.45, .52, 27, 2.4]].map(([x, y, z, r]) => sph(x, y, z, r, 'ash', {noShadow: true, noLine: true}))]}),
  ribarch: () => ({w: 2, h: 1, solids: [...[.35, .65].flatMap(y => Array.from({length: 9}, (_, k) => { const a0 = k/9*Math.PI, a1 = (k + 1)/9*Math.PI; return rod([1 - Math.cos(a0)*.85, y, Math.sin(a0)*50], [1 - Math.cos(a1)*.85, y, Math.sin(a1)*50], 2, 'pale'); })),
    ...[.2, 1.8].map(x => ell(x, .5, 1, .14, .26, 3, 'skin')), ...[.35, .65].map(y => sph(1, y, 50, 2.6, 'pale')), rod([1, .35, 50], [1, .65, 50], 1.4, 'pale')]}),
  // the Furnace Veins: the vein forge, the lava crack, the magma vent
  veinforge: () => ({w: 2, h: 1, solids: [box(.1, .15, 0, 1.9, .85, 16, 'basalt', {cut: [box(.55, .05, 4, 1.45, .55, 13, 'basalt')]}), box(.57, .12, 4, 1.43, .55, 9, 'ember', {noShadow: true, noLine: true}), cone(1, .5, .44, .2, 16, 42, 'basalt'), cyl(1, .5, .2, 42, 56, 'basalt'),
    ...[[1.05, .5, 60], [.95, .45, 66]].map(([x, y, z]) => sph(x, y, z, 3, 'ash', {noShadow: true, noLine: true})), rod([.2, .5, 16], [.2, .5, 1], 2.4, 'ember', {noShadow: true, noLine: true}), rod([1.8, .3, 16], [1.8, .3, 4], 1.6, 'ember', {noShadow: true, noLine: true}),
    box(.1, .15, 16, 1.9, .85, 17, 'iron', {noLine: true}), ...[.3, 1.7].map(x => box(x - .06, .13, 2, x + .06, .17, 14, 'iron', {noLine: true}))]}),
  lavacrack: () => ({w: 1, h: 1, solids: [box(.02, .02, 0, .98, .98, 3, 'basalt', {cut: [box(.4, -.1, -1, .58, 1.1, 8, 'basalt'), box(-.1, .42, -1, 1.1, .6, 8, 'basalt')]}), box(.41, .02, 0, .57, .98, 1.4, 'ember', {noShadow: true, noLine: true}),
    box(.02, .43, 0, .98, .59, 1.4, 'ember', {noShadow: true, noLine: true}), ...[[.5, .5, 7], [.46, .3, 12], [.52, .7, 16], [.3, .5, 10]].map(([x, y, z]) => sph(x, y, z, .8, 'ember', {noShadow: true, noLine: true})), ...[[.2, .2], [.8, .75]].map(([x, y]) => sph(x, y, 3.5, 2.4, 'basalt'))]}),
  magmavent: () => ({w: 1, h: 1, solids: [cone(.5, .5, .48, .16, 0, 22, 'basalt', {cut: [cone(.5, .5, .04, .14, 12, 23, 'basalt')]}), cyl(.5, .5, .14, 18, 20, 'ember', {noShadow: true, noLine: true}), ...[[.3, .4], [.66, .6]].map(([x, y]) => rod([.5, .5, 20], [x, y, 4], .6, 'ember', {noShadow: true, noLine: true})),
    ...[[.5, .5, 28, 3], [.55, .48, 36, 2.4], [.48, .5, 43, 1.8]].map(([x, y, z, r]) => sph(x, y, z, r, 'ash', {noShadow: true, noLine: true})), sph(.5, .5, 22, 1.4, 'fire', {noShadow: true, noLine: true})]}),
  // the Mirror Dark: the black mirror, the glass shards, the veiled mirror
  blackmirror: () => ({w: 1, h: 1, solids: [box(.1, .35, 0, .9, .65, 4, 'black'), ...[.15, .85].map(x => box(x - .06, .42, 4, x + .06, .58, 58, 'black')), box(.09, .42, 56, .91, .58, 60, 'black'), cone(.5, .5, .24, .02, 60, 68, 'black', {cut: [box(-1, -1, -1, 2, .42, 99, 'black'), box(-1, .58, -1, 2, 2, 99, 'black')]}),
    box(.21, .48, 4, .79, .52, 56, 'navy', {noLine: true}), box(.3, .47, 22, .34, .48, 50, 'lampglass', {noShadow: true, noLine: true}), box(.38, .47, 36, .41, .48, 52, 'lampglass', {noShadow: true, noLine: true}), ...[.15, .85].map(x => sph(x, .4, 58, 1.6, 'pviolet')), sph(.5, .42, 66, 1.4, 'pviolet')]}),
  glassshards: () => ({w: 1, h: 1, solids: [...[[.3, .35, 26], [.6, .5, 34], [.45, .7, 18], [.75, .3, 14], [.22, .7, 10]].map(([x, y, h]) => cone(x, y, .14, 0, 0, h, 'black')), ...[[.3, .35, 26], [.6, .5, 34], [.45, .7, 18]].map(([x, y, h]) => cone(x - .03, y - .03, .05, 0, 3, h - 3, 'pviolet', {noShadow: true, noLine: true}))]}),
  veiledmirror: () => ({w: 1, h: 1, solids: [box(.1, .38, 0, .9, .62, 4, 'black'), ...[.16, .84].map(x => box(x - .05, .44, 4, x + .05, .56, 54, 'black')), box(.12, .44, 52, .88, .56, 56, 'black'),
    obox([.5, .4, 34], [1, 0, 0], [0, 1, 0], [0, 0, 1], 15, 1.2, 22, 'cpurple'), ...[.25, .5, .75].map(x => box(x - .03, .36, 12, x + .03, .4, 56, 'purple', {noLine: true})), ell(.5, .3, 1, .3, .1, 1.4, 'cpurple', {noLine: true})]}),
  // the Moon Cistern: the moon basin, the shell heap, the tide-marked column
  moonbasin: () => ({w: 1, h: 1, solids: [cone(.5, .5, .4, .46, 0, 12, 'stone', {cut: [cyl(.5, .5, .38, 8, 20, 'stone')]}), cyl(.5, .5, .38, 8, 10, 'dwater', {noShadow: true, noLine: true}), cyl(.5, .5, .08, 10, 26, 'stone'), cone(.5, .5, .1, .2, 26, 29, 'stone'),
    sph(.5, .5, 32, 3.4, 'marble', {noShadow: true}), ell(.5, .5, 32, .2, .2, 3.6, 'pblue', {noShadow: true, noLine: true, cut: [box(.44, -1, -1, 2, 2, 99, 'pblue')]}), ...[[.3, .4], [.7, .6]].map(([x, y]) => ell(x, y, 10.2, .08, .05, .4, 'marble', {noShadow: true, noLine: true}))]}),
  shellheap: () => ({w: 1, h: 1, solids: [ell(.5, .5, 0, .46, .42, 9, 'searock'), ...[[.38, .42, 8], [.6, .5, 8], [.48, .62, 7], [.55, .36, 9], [.3, .6, 5], [.7, .66, 5]].map(([x, y, z]) => ell(x, y, z, .12, .1, 2, 'cream')),
    ...[[.38, .42, 8], [.6, .5, 8]].map(([x, y, z]) => ell(x, y - .04, z + 1, .08, .02, 1, 'petal', {noLine: true})), cone(.68, .38, .1, .02, 6, 14, 'ccream'), ell(.5, .5, 0, .5, .48, .6, 'dwater', {noShadow: true, noLine: true})]}),
  tidecolumn: () => ({w: 1, h: 1, solids: [box(.15, .15, 0, .85, .85, 5, 'stone'), cyl(.5, .5, .26, 5, 66, 'stone'), box(.12, .12, 66, .88, .88, 70, 'stone'), ...[14, 22, 31].map(z => cyl(.5, .5, .265, z, z + 1.2, 'moss', {noLine: true})),
    cyl(.5, .5, .27, 5, 12, 'dwater', {noLine: true}), ...[0, 1, 2].map(k => cone(.5 + Math.cos(k*2.1)*.26, .5 + Math.sin(k*2.1)*.26, .04, 0, 40 - k*3, 30 - k*3, 'searock', {noLine: true})), ell(.5, .5, 0, .48, .48, .7, 'dwater', {noShadow: true, noLine: true})]}),
  // the Heart of the Hollow: the heart vein, the maw-stone, the heart sac
  heartvein: () => ({w: 1, h: 1, solids: [cone(.5, .5, .46, .28, 0, 10, 'stone'), cone(.5, .5, .28, .2, 10, 70, 'stone'), cone(.5, .5, .2, .36, 66, 74, 'stone'),
    ...Array.from({length: 4}, (_, k) => Array.from({length: 6}, (_, j) => { const a0 = k*1.571 + j*.5, a1 = k*1.571 + (j + 1)*.5, r0 = .3 - j*.012, r1 = .3 - (j + 1)*.012; return rod([.5 + Math.cos(a0)*r0, .5 + Math.sin(a0)*r0, 4 + j*11], [.5 + Math.cos(a1)*r1, .5 + Math.sin(a1)*r1, 4 + (j + 1)*11], 1.6, 'rootglow', {noLine: true}); })).flat(),
    ell(.5, .5, 38, .32, .32, 7, 'red'), ...[0, 1, 2].map(k => rod([.5, .5, 38], [.5 + Math.cos(k*2.1)*.48, .5 + Math.sin(k*2.1)*.48, 0], 1.4, 'red'))]}),
  mawstone: () => ({w: 1, h: 1, solids: [ell(.5, .5, 0, .46, .42, 26, 'stone'), ell(.5, .14, 12, .26, .12, 7, 'black', {noLine: true}), ...[[.3, 15], [.42, 17], [.58, 17], [.7, 15]].map(([x, z]) => cone(x, .1, .04, 0, z + 3, z - 3, 'pale', {noLine: true})),
    ...[[.36, 9], [.5, 8], [.64, 9]].map(([x, z]) => cone(x, .1, .04, 0, z - 2, z + 4, 'pale', {noLine: true})), ...[[.34, 22], [.66, 22]].map(([x, z]) => sph(x, .14, z, 1.4, 'rootglow', {noShadow: true, noLine: true})), ...[0, 1].map(k => rod([.2 + k*.6, .4, 20], [.1 + k*.8, .6, 0], .7, 'rootglow', {noLine: true}))]}),
  heartsac: () => ({w: 1, h: 1, solids: [ell(.5, .5, 14, .4, .36, 14, 'red'), ell(.42, .44, 18, .26, .24, 10, 'skin'), ell(.62, .4, 26, .14, .12, 5, 'red'), cyl(.62, .4, .08, 28, 36, 'red'), cyl(.36, .56, .06, 24, 32, 'skin'),
    ...[0, 1, 2, 3].map(k => rod([.5 + Math.cos(k*1.57 + .3)*.36, .5 + Math.sin(k*1.57 + .3)*.36, 20], [.5 + Math.cos(k*1.57 + .5)*.4, .5 + Math.sin(k*1.57 + .5)*.4, 6], .8, 'rootglow', {noLine: true})), ...[0, 1, 2].map(k => rod([.5, .5, 2], [.5 + Math.cos(k*2.1)*.5, .5 + Math.sin(k*2.1)*.5, 0], 1.2, 'red'))]}),
  /* the Roots' well-head in the Guild Quarter's square (R10 U8): a broad ring of dressed stone, an iron grate over its mouth
     in a lattice, and violet light rising from deep below; its rim's iron rings and a stone lip; grows no taller, only stands */
  rootwell: () => { const s = [], c = 1; s.push(cyl(c, c, .86, 0, 9, 'stone', {cut: [cyl(c, c, .66, 3, 20, 'stone')]}), cyl(c, c, .66, 0, 7.5, 'rootglow', {noShadow: true, noLine: true}), cyl(c, c, .92, 8, 10, 'stone', {cut: [cyl(c, c, .66, 7, 12, 'stone')]}));
    for (let k = -2; k <= 2; k++){ s.push(rod([c - .62, c + k*.25, 8.2], [c + .62, c + k*.25, 8.2], .5, 'iron', {noLine: true}), rod([c + k*.25, c - .62, 8.4], [c + k*.25, c + .62, 8.4], .5, 'iron', {noLine: true})); }
    for (let k = 0; k < 4; k++){ const a = k/4*6.283 + .785; s.push(sph(c + Math.cos(a)*.9, c + Math.sin(a)*.9, 7, 1, 'iron', {noLine: true})); }
    return {w: 2, h: 2, solids: s}; },
  trough: (v) => { const s = [box(.08, .2, 0, 1.92, .8, 7, v % 2 ? 'stone' : 'oak', {cut: [box(.18, .3, 2.5, 1.82, .7, 20, 'stone')]}), box(.18, .3, 0, 1.82, .7, 5.5, 'water', {noShadow: true, noLine: true})];
    return {w: 2, h: 1, solids: turn(s, v >= 4)}; },
  pillory: () => { const s = [box(.05, .05, 0, .95, .95, 4, 'oak'), box(.42, .42, 4, .58, .58, 30, 'oak'), box(.2, .44, 22, .8, .56, 27, 'oak'), box(.46, .4, 30, .54, .6, 32, 'oak')];
    return {w: 1, h: 1, solids: s}; },
  gallows: () => { const s = [box(.1, .1, 0, 1.9, 1.9, 9, 'oak'), box(.1, 1.9, 0, .5, 2.3, 3, 'oak'), box(.1, 2.3, 0, .5, 2.6, 1.5, 'oak'), box(.25, .9, 9, .4, 1.05, 52, 'oak'), box(1.6, .9, 9, 1.75, 1.05, 52, 'oak'), box(.2, .9, 49, 1.8, 1.05, 54, 'oak'),
    rod([.32, .97, 40], [.6, .97, 51], 1, 'oak'), rod([1.68, .97, 40], [1.4, .97, 51], 1, 'oak'), rod([1, .97, 49], [1, .97, 33], .5, 'rope', {noLine: true}), ell(1, .97, 31, .06, .02, 2.4, 'rope', {cut: [ell(1, .97, 31, .04, .5, 1.4, 'rope')]})];
    return {w: 2, h: 3, solids: s}; },
  // a monument (2x2, 30 Oct: raised so the figure stands over the crowd): a stepped base, a tall moulded plinth with an
  // inscribed panel, and a figure a head taller than life: a knight with a raised sword (0), a robed sage with a book
  // (1), a queen with an orb (2), in bronze or marble
  monument: (v) => { const s = [], c = 1, m = v % 3 === 2 ? 'marble' : 'bronze';
    s.push(box(.1, .1, 0, 1.9, 1.9, 2.4, 'stone'), box(.22, .22, 2.4, 1.78, 1.78, 4.8, 'stone'), box(.36, .36, 4.8, 1.64, 1.64, 7, 'pale'), box(.42, .42, 7, 1.58, 1.58, 27, 'pale'), box(.36, .36, 27, 1.64, 1.64, 29.4, 'stone'), box(.4, .4, 29.4, 1.6, 1.6, 31, 'pale'));
    s.push(box(.7, 1.585, 12, 1.3, 1.6, 21, 'stone', {noLine: true}), box(1.585, .7, 12, 1.6, 1.3, 21, 'stone', {noLine: true}));
    figure(c, c, 31, 36, v % 3, m, s);
    return {w: 2, h: 2, solids: s}; },
  /* the guild's town works in the town's own style (iq-m5-341, the user's 2A of 28 Nov): v the country (src/world/identity.js
     fitKey: 0 lowland, 1 port, 2 fen, 3 mine, 4 frost, 5 capital, 6 weald), each its own shape and stuff, never one
     piece renamed. A well on the green, a fountain for the square, a watchtower with its beacon (v + 8: a gatehouse's
     tower, no beacon), a statue on its plinth, and the plaque by every work that names the guild */
  townwell: (v) => { const s = [], c = .5, k = v % 8;
    if (k === 0){ s.push(cyl(c, c, .42, 0, 9, 'stone', {cut: [cyl(c, c, .3, 4, 20, 'stone')]}), cyl(c, c, .32, 0, 5, 'dwater', {noShadow: true}));
      for (const [x, y] of [[.1, .1], [.9, .1], [.1, .9], [.9, .9]]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, 28, 'oak'));
      s.push(rod([.1, .5, 21], [.9, .5, 21], 1.6, 'wood'), rod([.9, .5, 21], [1.02, .62, 18], .8, 'iron'), gable(-.06, -.06, 1.06, 1.06, 27, 37, 'x', 'tile'), rod([.5, .5, 20], [.5, .5, 12], .35, 'rope', {noLine: true}), cyl(.5, .5, .1, 9, 13, 'oak')); }
    else if (k === 1){ s.push(box(.08, .08, 0, .92, .92, 8, 'pale', {cut: [box(.2, .2, 4, .8, .8, 20, 'pale')]}), box(.2, .2, 0, .8, .8, 5, 'dwater', {noShadow: true}), box(.04, .04, 7, .96, .96, 9, 'stone'));
      s.push(rod([.14, .5, 9], [.14, .5, 26], .9, 'iron'), rod([.86, .5, 9], [.86, .5, 26], .9, 'iron'), rod([.14, .5, 26], [.5, .5, 31], .9, 'iron'), rod([.5, .5, 31], [.86, .5, 26], .9, 'iron'), cyl(.5, .5, .08, 27, 29.5, 'bronze'), rod([.5, .5, 27], [.5, .5, 14], .35, 'rope', {noLine: true}), cyl(.5, .5, .09, 10, 14, 'bronze')); }
    else if (k === 2){ s.push(box(.12, .12, 0, .88, .88, 7, 'oak', {cut: [box(.22, .22, 3, .78, .78, 20, 'oak')]}), box(.22, .22, 0, .78, .78, 4, 'dwater', {noShadow: true}), box(.06, .06, 0, .94, .94, 2, 'stone'));
      s.push(box(.08, .46, 0, .16, .54, 26, 'oak'), rod([.12, .5, 24], [.95, .2, 34], 1.2, 'wood'), rod([.12, .5, 24], [.02, .7, 18], 1.2, 'wood'), sph(.04, .7, 17, 2.4, 'stone'), rod([.95, .2, 34], [.6, .5, 12], .3, 'rope', {noLine: true}), cyl(.6, .5, .08, 9, 12, 'oak')); }
    else if (k === 3){ s.push(cyl(c, c, .42, 0, 8, 'basalt', {cut: [cyl(c, c, .3, 4, 20, 'basalt')]}), cyl(c, c, .32, 0, 4.4, 'dwater', {noShadow: true}), cyl(c, c, .45, 7, 8.6, 'iron'));
      s.push(box(.66, .4, 0, .86, .6, 22, 'iron'), cyl(.76, .5, .11, 22, 25, 'iron'), rod([.76, .5, 21], [.4, .5, 26], .9, 'iron'), sph(.4, .5, 26, 1.3, 'iron'), rod([.66, .5, 14], [.46, .5, 12.5], .7, 'iron')); }
    else if (k === 4){ for (let z = 0; z < 10; z += 2.5) s.push(box(.06, .06, z, .94, .2, z + 2.4, 'oak'), box(.06, .8, z, .94, .94, z + 2.4, 'oak'), box(.06, .2, z, .2, .8, z + 2.4, 'oak'), box(.8, .2, z, .94, .8, z + 2.4, 'oak'));
      s.push(box(.2, .2, 0, .8, .8, 5, 'dwater', {noShadow: true}), box(.04, .04, 10, .2, .96, 26, 'oak'), box(.8, .04, 10, .96, .96, 26, 'oak'), gable(-.08, -.04, 1.08, 1.04, 25, 42, 'x', 'oak'), rod([.2, .5, 20], [.8, .5, 20], 1.4, 'wood')); }
    else if (k === 5){ s.push(prismN(c, c, .48, 0, 2, 'marble'), prismN(c, c, .42, 2, 10, 'marble', 8, {cut: [cyl(c, c, .3, 5, 20, 'marble')]}), cyl(c, c, .32, 2, 6, 'dwater', {noShadow: true}), prismN(c, c, .46, 9, 10.6, 'pale'));
      s.push(rod([.12, .5, 10], [.12, .5, 30], .6, 'iron'), rod([.88, .5, 10], [.88, .5, 30], .6, 'iron'), rod([.12, .5, 30], [.5, .5, 36], .6, 'iron'), rod([.5, .5, 36], [.88, .5, 30], .6, 'iron'), sph(.5, .5, 37.5, 1.6, 'gold'), sph(.12, .5, 31, 1, 'gold'), sph(.88, .5, 31, 1, 'gold')); }
    else { for (let a = 0; a < 7; a++){ const t = a/7*Math.PI*2; s.push(sph(c + Math.cos(t)*.34, c + Math.sin(t)*.34, 3.5, 4.2, a % 2 ? 'stone' : 'trimstone')); }
      s.push(cyl(c, c, .22, 0, 2.5, 'dwater', {noShadow: true}), box(.82, .42, 0, .96, .58, 30, 'oak'), rod([.9, .5, 28], [.45, .5, 30], 1.1, 'oak'), rod([.45, .5, 30], [.45, .5, 17], .3, 'rope', {noLine: true}), cyl(.45, .5, .08, 13, 17, 'wood'), sph(.88, .2, 3, 1.4, 'turf')); }
    return {w: 1, h: 1, solids: s}; },
  townfount: (v) => { const s = [], c = 1, k = v % 8, W = {noShadow: true, noLine: true};
    if (k === 0){ s.push(prismN(c, c, .96, 0, 7, 'stone', 8, {cut: [prismN(c, c, .78, 3.5, 20, 'stone')]}), prismN(c, c, .8, 0, 5.4, 'water', 8, W), prismN(c, c, .22, 0, 18, 'stone', 8), cone(c, c, .2, .42, 18, 22, 'stone', {cut: [cyl(c, c, .34, 20.5, 30, 'stone')]}), cyl(c, c, .35, 18, 21.4, 'water', W), cyl(c, c, .06, 22, 30, 'stone'), box(c - .04, c - .16, 27, c + .04, c + .16, 28.6, 'stone'));
      return {w: 2, h: 2, solids: s, jets: [[c, c, 22, 1, .42]]}; }
    if (k === 1){ s.push(cyl(c, c, .96, 0, 6, 'pale', {cut: [cyl(c, c, .8, 3, 20, 'pale')]}), cyl(c, c, .82, 0, 4.6, 'water', W), ell(c, c, 6, .4, .34, 6, 'stone'));
      s.push(ell(c - .08, c, 15, .14, .14, 6, 'bronze'), ell(c + .12, c, 21, .24, .12, 4, 'bronze'), cone(c - .22, c, .14, .02, 22, 28, 'bronze'), box(c - .34, c - .14, 26, c - .22, c + .14, 29, 'bronze'), sph(c + .3, c, 21, 2, 'bronze'));
      return {w: 2, h: 2, solids: s, jets: [[c + .36, c, 21, 2, 0]]}; }
    if (k === 2){ s.push(box(.08, .08, 0, 1.92, 1.92, 3, 'stone'), box(.14, .14, 3, 1.86, 1.86, 9, 'oak', {cut: [box(.3, .3, 5, 1.7, 1.7, 20, 'oak')]}), box(.3, .3, 3, 1.7, 1.7, 7.6, 'water', W));
      s.push(box(.88, .88, 0, 1.12, 1.12, 26, 'oak'), ell(1, 1, 30, .16, .12, 5, 'wood'), rod([1, 1, 33], [1.3, 1, 31], .7, 'wood'), rod([1, 1, 20], [1.4, 1, 16], .5, 'wood'), box(1.3, .8, 7, 1.98, .95, 9, 'oak'));
      return {w: 2, h: 2, solids: s, jets: [[1.4, 1, 16, 2, 0]]}; }
    if (k === 3){ s.push(box(.1, .1, 0, 1.9, 1.9, 7, 'basalt', {cut: [box(.26, .26, 3.5, 1.74, 1.74, 20, 'basalt')]}), box(.26, .26, 0, 1.74, 1.74, 5.6, 'water', W), box(.04, .04, 6.6, 1.96, 1.96, 8, 'iron'));
      s.push(prismN(c, c, .2, 0, 24, 'iron', 6), prismN(c, c, .32, 24, 27, 'iron', 6), cone(c, c, .3, .04, 27, 34, 'iron'));
      for (const a of [0, 1, 2, 3]){ const t = a*Math.PI/2; s.push(rod([c + Math.cos(t)*.18, c + Math.sin(t)*.18, 17], [c + Math.cos(t)*.46, c + Math.sin(t)*.46, 15], .7, 'iron')); }
      return {w: 2, h: 2, solids: s, jets: [0, 1, 2, 3].map(a => [c + Math.cos(a*Math.PI/2)*.5, c + Math.sin(a*Math.PI/2)*.5, 15, 2, a*Math.PI/2])}; }
    if (k === 4){ s.push(cyl(c, c, .8, 0, 6, 'stone', {cut: [cyl(c, c, .64, 3, 20, 'stone')]}), cyl(c, c, .66, 0, 4.8, 'water', W), cyl(c, c, .14, 0, 14, 'stone'), sph(c, c, 14, 2, 'stone'));
      for (const [x, y] of [[.08, .08], [1.92, .08], [.08, 1.92], [1.92, 1.92]]) s.push(box(x - .06, y - .06, 0, x + .06, y + .06, 32, 'oak'));
      s.push(box(.02, .02, 30, 1.98, 1.98, 33, 'oak'), cone(c, c, 1.36, .06, 32, 58, 'oak'), cyl(c, c, .05, 58, 64, 'iron'));
      return {w: 2, h: 2, solids: s, jets: [[c, c, 16, 0]]}; }
    if (k === 5){ s.push(prismN(c, c, .98, 0, 2, 'stone'), prismN(c, c, .92, 2, 8, 'marble', 8, {cut: [prismN(c, c, .76, 4.5, 20, 'marble')]}), prismN(c, c, .78, 2, 6.6, 'water', 8, W), cyl(c, c, .16, 2, 22, 'marble'), cone(c, c, .16, .5, 20, 24, 'marble', {cut: [cyl(c, c, .42, 22.6, 40, 'marble')]}), cyl(c, c, .43, 20, 23.4, 'water', W));
      s.push(cyl(c, c, .1, 24, 32, 'marble'), cone(c, c, .1, .28, 30, 33, 'marble', {cut: [cyl(c, c, .22, 32, 40, 'marble')]}), cyl(c, c, .06, 33, 37, 'gold'), sph(c, c, 38.5, 2, 'gold'));
      return {w: 2, h: 2, solids: s, jets: [[c, c, 40, 0], [c, c, 33, 1, .28], [c, c, 24, 1, .5]]}; }
    for (let a = 0; a < 9; a++){ const t = a/9*Math.PI*2; s.push(sph(c + Math.cos(t)*.76, c + Math.sin(t)*.76, 4, 5.4, a % 3 ? 'stone' : 'trimstone')); }
    s.push(cyl(c, c, .64, 0, 3, 'water', W), box(1.2, .2, 0, 1.32, .32, 20, 'oak'), box(1.62, .2, 0, 1.74, .32, 20, 'oak'), box(1.2, .2, 20, 1.74, .44, 22, 'wood', {cut: [box(1.3, .26, 21, 1.64, .5, 30, 'wood')]}), rod([1.47, .44, 21], [1.47, .9, 15], 1, 'wood'), sph(.36, 1.62, 6, 2.4, 'turf'));
    return {w: 2, h: 2, solids: s, jets: [[1.47, .92, 15, 2, Math.PI/2]]}; },
  towntower: (v) => { const s = [], c = 1.5, k = v % 8, fire = v < 8; let top = null;
    if (k === 0 || k === 3){ const m = k === 3 ? 'basalt' : 'stone', cm = k === 3 ? 'iron' : m, Ht = 62; s.push(box(.12, .12, 0, 2.88, 2.88, 5, m), box(.2, .2, 5, 2.8, 2.8, Ht, m, {dots: ['soot', .004]}), box(.1, .1, Ht, 2.9, 2.9, Ht + 3, cm));
      for (let i = 0; i < 4; i++) for (const [x, y] of [[.1 + i*.72, .1], [.1 + i*.72, 2.62], [.1, .1 + i*.72], [2.62, .1 + i*.72]]) s.push(box(x, y, Ht + 3, x + .28, y + .28, Ht + 9, cm));
      for (const z of [20, 40]) s.push(box(c - .08, 2.79, z, c + .08, 2.82, z + 9, 'soot', {noLine: true}), box(2.79, c - .08, z + 5, 2.82, c + .08, z + 14, 'soot', {noLine: true}));
      top = [c, c, Ht + 3]; }
    else if (k === 1 || k === 5){ const m = k === 1 ? 'pale' : 'stone', R = 1.36, Ht = k === 5 ? 74 : 64; s.push(cyl(c, c, R + .08, 0, 5, 'stone'), cone(c, c, R, R - .14, 5, Ht, m, {dots: ['soot', .003]}), cyl(c, c, R + .04, Ht, Ht + 4, 'stone'));
      if (k === 5){ for (let i = 0; i < 12; i++){ const a = (i + .5)/12*Math.PI*2; s.push(box(c + Math.cos(a)*(R - .1) - .12, c + Math.sin(a)*(R - .1) - .12, Ht + 4, c + Math.cos(a)*(R - .1) + .12, c + Math.sin(a)*(R - .1) + .12, Ht + 9, 'stone')); }
        s.push(cone(c, c, R - .2, .05, Ht + 4, Ht + 44, 'slate'), cyl(c, c, .04, Ht + 44, Ht + 52, 'gold'), box(c - .02, c - .2, Ht + 50, c + .02, c + .2, Ht + 52, 'gold')); top = [c + R - .3, c, Ht + 9]; }
      else { s.push(cone(c, c, R - .08, .4, Ht + 4, Ht + 8, 'stone')); for (const [x, y] of [[c - .4, c - .4], [c + .4, c - .4], [c - .4, c + .4], [c + .4, c + .4]]) s.push(box(x - .03, y - .03, Ht + 8, x + .03, y + .03, Ht + 20, 'iron'));
        s.push(cone(c, c, .62, .04, Ht + 20, Ht + 30, 'slate')); top = [c, c, Ht + 8]; }
      for (const z of [22, 46]) s.push(box(c - .08, c + R - .04, z, c + .08, c + R + .02, z + 9, 'soot', {noLine: true})); }
    else if (k === 2 || k === 6){ const Hp = k === 2 ? 44 : 50;
      for (const [x, y] of [[.3, .3], [2.7, .3], [.3, 2.7], [2.7, 2.7]]) s.push(box(x - .1, y - .1, 0, x + .1, y + .1, Hp + 22, 'oak'));
      for (const z of [12, 30]){ s.push(rod([.3, .3, z], [2.7, .3, z + 14], .9, 'wood'), rod([.3, 2.7, z + 14], [2.7, 2.7, z], .9, 'wood'), rod([.3, .3, z + 14], [.3, 2.7, z], .9, 'wood'), rod([2.7, .3, z], [2.7, 2.7, z + 14], .9, 'wood')); }
      s.push(box(.1, .1, Hp, 2.9, 2.9, Hp + 3, 'oak'), box(.1, .1, Hp + 3, 2.9, .2, Hp + 10, 'wood'), box(.1, 2.8, Hp + 3, 2.9, 2.9, Hp + 10, 'wood'), box(.1, .2, Hp + 3, .2, 2.8, Hp + 10, 'wood'), box(2.8, .2, Hp + 3, 2.9, 2.8, Hp + 10, 'wood'));
      s.push(cone(c, c, 1.9, .06, Hp + 21, Hp + 44, k === 2 ? 'thatch' : 'turf'), rod([2.7, 2.7, 0], [2.86, 2.86, Hp], 1.4, 'wood')); top = [c, c, Hp + 3]; }
    else { const Ht = 52, a = .55, b = 2.45;      // the Frostspine's: a log tower, the logs' ends crossed at the corners, a gallery out over its sides, a steep shingled cap
      for (let z = 0; z < Ht; z += 4){ const ax = z % 8 ? 'x' : 'y'; s.push(box(a, a, z, b, b, z + 4, 'oak'));
        for (const [x, y] of [[a, a], [b, a], [a, b], [b, b]]) s.push(ax === 'x' ? rod([x - .22, y, z + 2], [x + .22, y, z + 2], 3.6, 'wood') : rod([x, y - .22, z + 2], [x, y + .22, z + 2], 3.6, 'wood')); }
      s.push(box(.08, .08, Ht, 2.92, 2.92, Ht + 2.5, 'oak'));
      for (const [x, y] of [[.12, .12], [2.88, .12], [.12, 2.88], [2.88, 2.88]]) s.push(box(x - .06, y - .06, Ht + 2.5, x + .06, y + .06, Ht + 20, 'oak'));
      s.push(box(.1, .1, Ht + 9, 2.9, .16, Ht + 10.5, 'wood'), box(.1, 2.84, Ht + 9, 2.9, 2.9, Ht + 10.5, 'wood'), box(.1, .16, Ht + 9, .16, 2.84, Ht + 10.5, 'wood'), box(2.84, .16, Ht + 9, 2.9, 2.84, Ht + 10.5, 'wood'));
      s.push(cone(c, c, 1.95, .05, Ht + 19, Ht + 52, 'oak'), cyl(c, c, .05, Ht + 52, Ht + 58, 'iron'));
      for (let z = 10; z < Ht; z += 6) s.push(box(b + .02, c - .2, z, b + .06, c + .2, z + .8, 'wood'));      // the ladder's rungs up its face
      top = [2.62, 2.62, Ht + 2.5]; }
    // the beacon: an iron fire basket kept ready on the top, lit (the watchtower's; a gatehouse's towers keep none)
    if (fire && top){ const [bx, by, bz] = top; s.push(cone(bx, by, .1, .3, bz, bz + 6, 'iron'), cone(bx, by, .26, .06, bz + 5, bz + 11, 'fire', {noShadow: true, noLine: true})); }
    return {w: 3, h: 3, solids: s}; },
  townstatue: (v) => { const s = [], c = 1, k = v % 8, M = ['stone', 'pale', 'oak', 'basalt', 'stone', 'marble', 'trimstone'][k] || 'stone', F = ['bronze', 'bronze', 'wood', 'iron', 'stone', 'marble', 'oak'][k] || 'bronze';
    if (k === 2){ for (const [x, y] of [[.2, .2], [1.8, .2], [.2, 1.8], [1.8, 1.8]]) s.push(box(x - .08, y - .08, 0, x + .08, y + .08, 6, 'oak')); s.push(box(.1, .1, 6, 1.9, 1.9, 8, 'oak'), box(.4, .4, 8, 1.6, 1.6, 24, 'stone'), box(.34, .34, 24, 1.66, 1.66, 26, 'oak')); figure(c, c, 26, 36, 0, F, s); }
    else if (k === 4){ s.push(box(.2, .2, 0, 1.8, 1.8, 3, 'stone'), box(.5, .5, 3, 1.5, 1.5, 30, 'stone', {dots: ['soot', .002]}), cone(c, c, .62, .4, 30, 34, 'stone')); for (let z = 6; z < 28; z += 5) s.push(box(.49, .8, z, .5, 1.2, z + 2, 'red', {noLine: true})); figure(c, c, 34, 34, 0, F, s); }
    else if (k === 6){ s.push(ell(c, c, 8, .86, .78, 10, 'trimstone'), sph(.5, 1.5, 4, 3, 'turf'), sph(1.6, .6, 3, 2.4, 'turf')); figure(c, c, 17, 36, 2, F, s); }
    else { const T = k === 5 ? 34 : 26; s.push(box(.08, .08, 0, 1.92, 1.92, 2.4, k === 3 ? 'basalt' : 'stone'), box(.22, .22, 2.4, 1.78, 1.78, 5, M), box(.4, .4, 5, 1.6, 1.6, T, M), box(.34, .34, T, 1.66, 1.66, T + 2.4, k === 5 ? 'gold' : M));
      if (k === 1) s.push(rod([1, 1.62, 10], [1, 1.62, 20], .8, 'iron'), rod([.86, 1.62, 11], [1.14, 1.62, 11], .8, 'iron'), box(.9, 1.6, 18, 1.1, 1.64, 19, 'iron'));
      if (k === 3) s.push(box(.7, 1.6, 12, 1.3, 1.62, 19, 'iron', {noLine: true}));
      figure(c, c, T + 2.4, 36, 0, F, s); }
    return {w: 2, h: 2, solids: s}; },
  worksplaque: (v) => { const s = [], k = v % 8, M = ['stone', 'pale', 'oak', 'basalt', 'oak', 'marble', 'trimstone'][k] || 'stone';
    if (k === 2) s.push(box(.42, .42, 0, .58, .58, 18, 'oak'), box(.2, .44, 9, .8, .5, 17, 'oak'), box(.28, .5, 10.5, .72, .52, 15.5, 'bronze', {noLine: true}));
    else if (k === 4){ s.push(box(.3, .38, 0, .7, .62, 16, 'stone', {dots: ['soot', .003]}), cone(.5, .5, .2, .14, 16, 17.5, 'stone')); for (let z = 3; z < 14; z += 3.5) s.push(box(.36, .62, z, .64, .64, z + 1.2, 'red', {noLine: true})); }
    else if (k === 6) s.push(ell(.5, .5, 6, .34, .26, 8, M), box(.32, .7, 6, .68, .74, 11, 'bronze', {noLine: true}));
    else s.push(box(.2, .3, 0, .8, .7, 2, k === 3 ? 'basalt' : 'stone'), box(.28, .4, 2, .72, .6, 14, M), box(.3, .6, 4.5, .7, .62, 11, k === 5 ? 'gold' : 'bronze', {noLine: true}), box(.24, .36, 14, .76, .64, 15.4, M));
    return {w: 1, h: 1, solids: s}; },
  // a statue on a pedestal (1x1, redrawn in the polish sweep, 30 Oct): a life-size figure in weathered limestone on a
  // moulded plinth to a man's chest, so it stands over the passers-by: an armoured knight resting on his sword, cloak
  // down his back (v even), or a hooded saint with a staff and a book (v odd); lichen on the plinth, grass at its foot
  statue_small: (v) => { const s = [], c = .5;
    s.push(ell(c, c, 0, .46, .46, 1.2, 'turf', {noShadow: true, noLine: true}), box(.1, .1, 0, .9, .9, 2.2, 'rstone2', {dots: ['moss', .12]}), box(.15, .15, 2.2, .85, .85, 3.6, 'lime', {dots: ['moss', .06]}),
      box(.21, .21, 3.6, .79, .79, 13, 'lime', {dots: ['moss', .025]}), box(.18, .18, 13, .82, .82, 14.2, 'lime'), box(.15, .15, 14.2, .85, .85, 15.6, 'lime'), box(.2, .2, 15.6, .8, .8, 17, 'lime'));
    s.push(box(.32, .786, 6, .68, .794, 10.6, 'rstone3', {noLine: true}), box(.786, .32, 6, .794, .68, 10.6, 'rstone3', {noLine: true}));      // the inscribed panels
    const f = []; statueFig(c, c, 17, v % 2, f); s.push(...scaleXY(f, 1.4, c, c));          // the figure broadened to a man's build on its plinth
    return {w: 1, h: 1, solids: s}; },
  // carts, standing: rot turns them along y
  // a costermonger's handcart (1x1): two wheels, a boarded bed at the hip, handles out behind; goods by v % 4
  handcart: (v, sd) => { const s = []; cart({x0: .1, len: .64, y0: .2, wid: .6, kind: ['crates', 'sacks', 'produce', 'barrels', 'cloth', 'market', 'crates', 'sacks'][v & 7], sd, bz: 9, wheel: 7.5, side: 4.5, hand: 1}, s); s.forEach(q => q.bb[3] = Math.min(q.bb[3], 1.4)); return {w: 1, h: 1, solids: turn(s, v >= 4), dims: {bed: 9 + 1.6 + 4.5}}; },
  // a haywain (2x1): four wheels, hay racks and end ladders, a load of hay (or logs chained down, v % 3 = 2); its pole down
  haywain: (v, sd) => { const s = []; cart({x0: .14, len: 1.42, y0: .16, wid: .68, kind: v % 3 === 2 ? 'logs' : 'hay', four: 1, sd, bz: 13, wheel: 11, side: 4, pole: 1}, s); return {w: 2, h: 1, solids: turn(s, v >= 4), dims: {bed: 13 + 1.6 + 4}}; },
  // a carrier's wagon (2x1): four wheels, boarded sides, a canvas tilt on hoops (or barrels, or crates) and its pole down
  wagon: (v, sd) => { const s = []; cart({x0: .08, len: 1.52, y0: .15, wid: .7, kind: ['cover', 'barrels', 'crates'][v % 3], four: 1, sd, bz: 13, wheel: 11, side: 6, pole: 1}, s); return {w: 2, h: 1, solids: turn(s, v >= 4), dims: {bed: 13 + 1.6 + 6}}; },
  // a market cart (2x1): a costermonger's barrow on two big wheels, its shafts propped level on a stick, goods set out in
  // baskets, crates and sacks under a striped canopy on four poles; goods by v % 3, the canopy's colours by v % 4
  marketcart: (v, sd) => { const s = [], x0 = .08, len = 1.28, y0 = .17, wid = .66, x1 = x0 + len, y1 = y0 + wid, [m1, m2] = [['red', 'cream'], ['green', 'cream'], ['blue', 'cream'], ['ochre', 'cream']][v % 4];
    cart({x0, len, y0, wid, kind: ['market', 'crates', 'cloth'][v % 3], sd, bz: 13, wheel: 10.5, side: 4.6, prop: 1}, s);
    for (const [x, y, z] of [[x0 + .03, y0 + .03, 45], [x1 - .03, y0 + .03, 45], [x0 + .03, y1 - .03, 37], [x1 - .03, y1 - .03, 37]]) s.push(box(x - .025, y - .025, 13, x + .025, y + .025, z, 'oak'));
    awning(x0 - .04, y0 - .06, x1 + .04, y1 + .12, 46, 36, m1, m2, s);
    s.push(box(x0 + .25, y0 + .02, 30, x0 + .7, y0 + .05, 37, 'cream'), box(x0 + .27, y0 + .015, 32, x0 + .68, y0 + .02, 35, m1, {noLine: true}));        // the trader's board
    return {w: 2, h: 1, solids: turn(s, v >= 4), dims: {bed: 13 + 1.6 + 4.6, clear: 36}}; },
  // the docks' treadwheel crane: a timber tower, the great wheel, a jib out over the water with a load on its rope
  crane: (v) => { const s = []; s.push(box(.1, .1, 0, 1.9, 1.9, 4, 'oak'));          // 30 Oct: as tall as the warehouses, the treadwheel a man's height and more
    for (const [x, y] of [[.3, .3], [1.7, .3], [.3, 1.7], [1.7, 1.7]]) s.push(box(x - .08, y - .08, 4, x + .08, y + .08, 64, 'oak'));
    for (const z of [20, 44]) s.push(rod([.3, .3, z - 12], [1.7, .3, z + 4], .9, 'oak', {noLine: true}), rod([.3, 1.7, z - 12], [.3, .3, z + 4], .9, 'oak', {noLine: true}));
    s.push(box(.2, .2, 62, 1.8, 1.8, 66, 'oak'), gable(.1, .1, 1.9, 1.9, 66, 80, 'x', 'tile'));
    s.push(rod([1, .7, 23], [1, 1.3, 23], 19, 'oak', {cut: [rod([1, .6, 23], [1, 1.4, 23], 16.4, 'oak')]}), rod([1, .7, 23], [1, 1.3, 23], 2.4, 'iron'));
    for (let k = 0; k < 5; k++){ const a = k*Math.PI/5; s.push(rod([1 - Math.cos(a)*.86, 1, 23 - Math.sin(a)*17], [1 + Math.cos(a)*.86, 1, 23 + Math.sin(a)*17], .8, 'wood', {noLine: true})); }
    s.push(rod([1, 1, 60], [3.3, 1, 74], 2.2, 'oak'), rod([1.3, 1, 46], [2.4, 1, 68], 1.2, 'oak'), rod([3.2, 1, 73], [3.2, 1, 24], .45, 'rope', {noLine: true}), box(2.92, .76, 12, 3.46, 1.24, 22, 'wood'), box(2.9, .74, 16, 3.48, 1.26, 17, 'iron', {noLine: true}));
    return {w: 2, h: 2, solids: s}; },
  dovecote: (v) => { const s = [], c = 1; s.push(cyl(c, c, .78, 0, 4, 'stone'), cyl(c, c, .72, 4, 36, v % 2 ? 'plaster' : 'stone', {dots: ['soot', .06]}), cone(c, c, .9, .14, 35, 52, v % 2 ? 'tile' : 'slate'), cyl(c, c, .16, 52, 56, 'wood'), cone(c, c, .24, 0, 56, 60, 'tile'));
    return {w: 2, h: 2, solids: s, perch: [[c - .6, c + .6, 37, c + .6, c + .6, 37]]}; },
  beehives: () => { const s = [box(.05, .3, 4, .95, .7, 6, 'wood'), box(.1, .35, 0, .18, .65, 4, 'wood'), box(.82, .35, 0, .9, .65, 4, 'wood')];
    for (const x of [.25, .5, .75]){ s.push(ell(x, .5, 9, .13, .13, 7, 'straw', {cut: [box(x - .3, .2, -10, x + .3, .8, 6, 'straw')]}), cyl(x, .5, .14, 6, 7.4, 'straw')); }
    return {w: 1, h: 1, solids: s}; },
  // a work site's things (iq-m5-034, src/world/works.js): a scaffold of poles and planks with a ladder; dressed stone
  // stacked on a pallet with a plank or two
  scaffold: (v) => { const s = [];
    for (const [x, y] of [[.12, .12], [.88, .12], [.12, .88], [.88, .88]]) s.push(box(x - .035, y - .035, 0, x + .035, y + .035, 44, 'wood'));
    for (const z of [15, 31]) s.push(box(.06, .06, z, .94, .94, z + 1.6, 'oak'), box(.06, .1, z + 1.6, .94, .14, z + 4, 'wood', {noLine: true}), box(.1, .06, z + 1.6, .14, .94, z + 4, 'wood', {noLine: true}));
    s.push(rod([.12, .12, 2], [.88, .12, 30], .8, 'wood', {noLine: true}), rod([.12, .88, 2], [.12, .12, 30], .8, 'wood', {noLine: true}));
    for (const x of [.42, .58]) s.push(rod([x, .96, 0], [x, .9, 32], .6, 'oak'));
    for (let z = 4; z < 32; z += 4) s.push(rod([.42, .95 - z*.002, z], [.58, .95 - z*.002, z], .5, 'oak', {noLine: true}));
    if (v % 2) s.push(box(.3, .3, 16.6, .55, .55, 21, 'stone'), cyl(.7, .4, .07, 16.6, 20, 'oak'));
    return {w: 1, h: 1, solids: s}; },
  stonepile: (v) => { const s = [box(.12, .2, 0, .88, .8, 1.6, 'oak')];
    for (let k = 0; k < (v % 3) + 4; k++){ const x = .2 + (k % 3)*.22, y = .3 + Math.floor(k/3)*.26, z = 1.6 + (k >= 3 && k < 5 ? 5.4 : 0); s.push(box(x - .1, y - .1, z, x + .1, y + .1, z + 5.2, k % 2 ? 'pale' : 'stone')); }
    if (v % 2) s.push(box(.1, .82, 0, .9, .9, 1.2, 'wood', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  /* the Guild Quarter's building site (iq-m5-198, view/buildsite.js): what lies about a room being raised, in the
     Quarter's grey stone and slate. Dressed blocks on a pallet; sawn beams stacked on bearers; slates stacked on edge;
     a mortar board on its stand with a trowel stuck in the heap; a lime tub; window frames leant on a trestle; the gin
     pole with its jib, block, rope and load and the windlass at its foot; a sawhorse with a timber across it; the
     setting-out line between its pegs */
  blockpile: (v) => { const s = [box(.08, .1, 0, .92, .9, 1.6, 'oak')];
    for (const [x, y] of [[.12, .14], [.52, .14], [.12, .54], [.52, .54]]) s.push(box(x, y, 1.6, x + .36, y + .32, 6.8, 'stone'));      // squared blocks in rows, a joint between each
    s.push(box(.3, .16, 6.8, .7, .48, 12, 'pale')); if (v & 1) s.push(box(.16, .56, 6.8, .5, .84, 12, 'stone'));
    return {w: 1, h: 1, solids: s}; },
  timberstack: (v) => { const s = []; for (const y of [.2, .8]) s.push(box(.06, y - .06, 0, .94, y + .06, 2, 'oak'));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++){ const x = .24 + k*.26 + r*.13, z = 2 + r*3.6; s.push(box(x - .115, .04, z, x + .115, .96, z + 3.3, 'newwood'), box(x - .07, .96, z + .8, x + .07, .965, z + 2.5, 'cream', {noLine: true})); }      // squared beams, their sawn ends to the light
    return {w: 1, h: 1, solids: turn(s, (v & 1) === 1)}; },
  slatestack: (v) => { const s = [box(.12, .14, 0, .88, .86, 1.4, 'oak')];
    for (const y0 of [.24, .58]) for (let k = 0; k < 6; k++){ const x = .2 + k*.11; s.push(box(x, y0, 1.4, x + .07, y0 + .22, 9 - (k === 5 ? 2 : 0), 'slate', {noLine: true})); }
    s.push(box(.2, .2, 9, .52, .46, 10.2, 'slate'));
    return {w: 1, h: 1, solids: turn(s, (v & 1) === 1)}; },
  mortarboard: (v) => { const s = []; for (const [x, y] of [[.3, .3], [.7, .3], [.3, .7], [.7, .7]]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, 10, 'oak'));
    s.push(box(.18, .18, 10, .82, .82, 11.4, 'wood'), ell(.5, .5, 12.6, .22, .2, 2.4, 'pale'), box(.58, .44, 13, .6, .54, 17, 'iron', {noLine: true}), box(.59, .47, 17, .61, .51, 20, 'oak', {noLine: true}));
    if (v & 1) s.push(cyl(.16, .86, .1, 0, 6, 'wood'), cyl(.16, .86, .07, 6, 6.3, 'pale', {noLine: true}));      // a bucket of water by it
    return {w: 1, h: 1, solids: s}; },
  limetub: (v) => { const s = [cyl(.42, .5, .3, 0, 9, 'wood'), cyl(.42, .5, .31, 2, 3, 'iron', {noLine: true}), cyl(.42, .5, .31, 6.5, 7.5, 'iron', {noLine: true}), cyl(.42, .5, .26, 8, 8.4, 'pale', {noLine: true})];
    s.push(rod([.66, .44, 7], [.86, .6, 0], .7, 'oak'), box(.82, .54, 0, .94, .68, 2.4, 'iron'));      // a shovel left leaning on it
    return {w: 1, h: 1, solids: turn(s, (v & 1) === 1)}; },
  framestack: (v) => { const s = [box(.12, .2, 0, .2, .8, 9, 'oak'), box(.8, .2, 0, .88, .8, 9, 'oak'), box(.1, .46, 8, .9, .54, 9.6, 'oak')];
    for (let k = 0; k < 2; k++){ const y = .58 + k*.1, x0 = .22 + k*.06, x1 = .76 - k*.04;
      s.push(box(x0, y, 0, x1, y + .05, 1.4, 'oak', {noLine: true}), box(x0, y, 15, x1, y + .05, 16.4, 'oak', {noLine: true}), box(x0, y, 0, x0 + .06, y + .05, 16.4, 'oak', {noLine: true}), box(x1 - .06, y, 0, x1, y + .05, 16.4, 'oak', {noLine: true}),
        box((x0 + x1)/2 - .02, y, 1.4, (x0 + x1)/2 + .02, y + .05, 15, 'oak', {noLine: true}), box(x0 + .06, y + .02, 1.4, x1 - .06, y + .03, 15, 'lampglass', {noLine: true, noShadow: true})); }
    return {w: 1, h: 1, solids: turn(s, (v & 1) === 1)}; },
  ginpole: (v) => { const s = [box(.44, .44, 0, .56, .56, 66, 'oak'), box(.4, .4, 0, .6, .6, 2, 'oak')];
    s.push(rod([.5, .5, 30], [.92, .5, 2], .9, 'oak'), rod([.5, .5, 30], [.5, .92, 2], .9, 'oak'));      // its stays
    s.push(box(.5, .46, 62, 1.2, .54, 64.4, 'oak'), box(1.1, .44, 57, 1.2, .56, 62, 'iron'));      // the jib out over the wall, the block at its head
    s.push(box(1.14, .49, 30, 1.16, .51, 57, 'rope', {noLine: true, noShadow: true}), box(1.04, .4, 24, 1.26, .6, 30, v & 1 ? 'oak' : 'dark'));      // the rope and its load
    s.push(box(.53, .55, 6, .55, .57, 62, 'rope', {noLine: true, noShadow: true}), box(.24, .62, 4, .76, .74, 7, 'wood'), box(.2, .6, 0, .26, .76, 8, 'oak'), box(.74, .6, 0, .8, .76, 8, 'oak'));      // the hauling end to the windlass
    return {w: 1, h: 1, solids: turn(s, (v & 1) === 1)}; },
  sawhorse: (v) => { const s = []; for (const x of [.24, .76]){ s.push(rod([x - .08, .3, 0], [x + .02, .5, 11], .7, 'oak'), rod([x + .08, .7, 0], [x - .02, .5, 11], .7, 'oak')); }
    s.push(box(.08, .44, 11, .92, .56, 14, 'wood'), box(.62, .4, 14, .66, .6, 18, 'iron', {noLine: true}), box(.64, .46, 18, .74, .54, 19.2, 'oak', {noLine: true}));      // the timber across it, the saw left in its cut
    s.push(ell(.5, .5, .2, .3, .22, .4, 'straw', {noShadow: true, noLine: true}));      // sawdust
    return {w: 1, h: 1, solids: turn(s, (v & 1) === 1)}; },
  setline: (v) => { const s = []; for (const x of [.1, .9]) s.push(rod([x, .5, 0], [x, .5, 9], 1.2, 'newwood'));
    s.push(rod([.1, .5, 7], [.9, .5, 7], .5, 'cream', {noLine: true, noShadow: true}), box(.3, .66, 0, .56, .84, 3, 'stone'), rod([.72, .84, 1], [.98, .72, 1], .7, 'wood', {noLine: true}), box(.64, .76, 0, .76, .94, 3, 'iron'));      // a string between two pegs, a squared block and a mallet by it
    return {w: 1, h: 1, solids: turn(s, (v & 1) === 1)}; },
  // a hen coop (iq-m5-034): a timber house on short legs, a nesting box at the side, a ramp up to its little door; the
  // yard's hens live round it (view/citymap.js, view/hallmap.js)
  coop: (v) => { const m = v % 2 ? 'grey' : 'wood', s = [];
    for (const [x, y] of [[.2, .26], [.8, .26], [.2, .74], [.8, .74]]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, 6, 'oak'));
    s.push(box(.14, .2, 6, .86, .8, 17, m), pent(.08, .14, .92, .86, 23, 16, 'y', v % 3 ? 'thatch' : 'wood'), box(.86, .3, 9, 1, .62, 15, m), box(.86, .28, 15, 1.02, .64, 16.4, 'oak'));
    s.push(box(.36, .8, 7, .56, .82, 13, 'soot', {noLine: true}), obox([.46, .98, 3.4], [1, 0, 0], [0, .87, .5], [0, -.5, .87], .1*K, .2*K, .6, 'oak'), ell(.3, .9, .8, .1, .07, 1.4, 'straw', {noShadow: true}));
    return {w: 1, h: 1, solids: s}; },
  kennel: () => ({w: 1, h: 1, solids: [box(.15, .2, 0, .85, .8, 9, 'wood', {cut: [box(.38, .7, 0, .62, 1, 6.5, 'wood')]}), box(.16, .22, 0, .84, .78, 1, 'soot'), gable(.08, .12, .92, .88, 8.5, 15, 'x', 'wood')]}),
  privy: (v) => ({w: 1, h: 1, solids: [box(.18, .18, 0, .82, .82, 31, v % 2 ? 'wood' : 'grey'), box(.38, .82, 1, .66, .84, 28, 'oak'), sph(.62, .85, 14, .6, 'iron'), pent(.12, .12, .88, .88, 37, 31, 'y', 'wood'), box(.48, .83, 23, .56, .845, 25, 'soot', {noLine: true})], dims: {door: 28}}),
  shed: (v) => { const s = [box(.08, .15, 0, 1.92, .85, 30, v % 2 ? 'wood' : 'grey'), pent(.02, .1, 1.98, .92, 39, 29, 'y', v % 3 ? 'wood' : 'thatch'), box(.3, .85, 0, .78, .87, 28, 'oak'), box(1.2, .85, 12, 1.6, .865, 20, 'soot', {noLine: true})];
    return {w: 2, h: 1, solids: turn(s, v >= 4), dims: {door: 28}}; },
  woodstack: (v) => { const s = [box(.04, .2, 0, .96, .3, 1, 'oak', {noLine: true}), box(.04, .7, 0, .96, .8, 1, 'oak', {noLine: true})];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - (r & 1); k++) log(.2 + k*.3 + (r & 1)*.15, .12, .82 + hh(r, k, 7)*.06, 3.8 + r*5.2, 2.9, s);
    for (const x of [.02, .98]) for (const y of [.24, .7]) s.push(rod([x, y, 0], [x, y, 19], .9, 'oak'));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  haystack: () => ({w: 1, h: 1, solids: [cyl(.5, .5, .44, 0, 12, 'hay'), cone(.5, .5, .46, .08, 11, 26, 'hay'), cyl(.5, .5, .04, 24, 29, 'oak')]}),
  // hedges and walls, a tile at a time, along u (x) or v (y)
  // (the hedges: view/hedgeart.js)
  wall_lo: (v) => ({w: 1, h: 1, solids: lowWall(v, [])}),          // whole or broken by its look (lowWall); its turn from the variant (art)
  // the Quarter's walls raised (iq-m5-276, the war chest's R1): coursed stone to a man's height, a coping and merlons
  // the Quarter's raised wall (iq-m5-276), laid as a run (12 Dec): look & 3 is the cell's place in it, 0 a buttressed pier
  // standing proud of both faces with its cap and merlon, 1 to 3 the curtain between with its walk, crenels and an arrow
  // slit told their place, the mortar's joints staggered; look & 4 an older, weathered stretch
  wall_hi: (v) => { const p = v & 3, old = v & 4, face = old ? 'dark' : 'stone', s = [box(0, .22, 0, 1, .78, 3, 'stone', {dots: ['moss', old ? .12 : .05]})];
    if (p === 0){ s.push(box(.06, .12, 3, .94, .88, 9, 'stone', {dots: ['moss', .04]}), box(.1, .15, 9, .9, .85, 26.5, face, {dots: ['soot', .01]}), box(.06, .12, 26.5, .94, .88, 28, 'pale'), box(.16, .2, 28, .84, .8, 32.5, 'stone'));
      for (const z of [13, 19]) s.push(box(.11, .14, z, .89, .86, z + .6, 'mortar', {noLine: true})); }
    else { s.push(box(0, .27, 3, 1, .73, 24, face, {dots: ['soot', .01]}), box(-.02, .22, 24, 1.02, .78, 26.5, 'pale'));
      for (const z of [8, 14, 20]) s.push(box(.005, .265, z, .995, .735, z + .7, 'mortar', {noLine: true}));
      for (const [z, x] of [[3, .3 + .2*p], [8.7, .55 - .15*p], [14.7, .15 + .25*p]]) s.push(box(x, .262, z, x + .04, .738, z + 5.3, 'mortar', {noLine: true}));
      if (p === 2) s.push(box(.46, .26, 11, .54, .74, 18.5, 'dark', {noLine: true}));      // the arrow slit
      for (const [a, b] of p === 1 ? [[.06, .42], [.62, .94]] : p === 2 ? [[.18, .4], [.6, .82]] : [[.04, .36], [.56, .9]]) s.push(box(a, .25, 26.5, b, .75, 31.5, 'stone')); }
    return {w: 1, h: 1, solids: s}; },
  // the War Room's table (iq-m5-276, the M6 design's addition 26): the target's hall carved in little on a board, the road
  // laid in cord, the scouts' pins stuck in it, candles at the corners
  wartable: (v) => { const T = 11, s = [box(.06, .08, T - 1.8, 1.94, 1.92, T, 'oak')];
    for (const x of [.14, 1.86]) for (const y of [.16, 1.84]) s.push(box(x - .06, y - .06, 0, x + .06, y + .06, T - 1.8, 'oak'));
    s.push(box(.18, .2, T, 1.82, 1.8, T + .6, 'pale', {noLine: true}));                                                       // the board, chalked
    s.push(box(.7, .55, T + .6, 1.3, .95, T + 3.2, 'stone'), gable(.66, .5, 1.34, 1.0, T + 3.2, T + 5.4, 'x', 'slate'));        // the great hall in little
    for (const [x, y] of [[.45, .7], [1.55, .65], [.5, 1.25], [1.5, 1.3]]) s.push(box(x - .1, y - .1, T + .6, x + .1, y + .1, T + 2, 'stone'), box(x - .12, y - .12, T + 2, x + .12, y + .12, T + 2.6, 'slate'));
    for (let k = 0; k < 6; k++){ const x = 1.0 + .5*Math.sin(k*1.7), y = 1.45 + .12*Math.cos(k*2.3); s.push(box(x - .05, y - .02, T + .6, x + .05, y + .02, T + .9, 'iron', {noLine: true})); }      // the road, laid in cord
    for (const [x, y, m] of [[.8, 1.15, 'velvet'], [1.2, 1.2, 'velvet'], [1.0, .4, 'gold'], [.35, .35, 'velvetb']]) s.push(cyl(x, y, .015, T + .6, T + 3.4, 'iron'), sph(x, y, T + 3.6, .9, m));      // the scouts' pins
    for (const [x, y] of [[.16, .18], [1.84, 1.82]]) s.push(cyl(x, y, .05, T, T + 2.6, 'pale'), sph(x, y, T + 3, .5, 'gold', {noLine: true}));
    return {w: 2, h: 2, solids: s}; },
  // ---- other guilds' halls (iq-m5-276; the user, 13 Nov: "ensure everything is designed so it's unique and detailed across
  // all assets, the way locations are furnished"): each guild's hall walled by its home country, its yard by its ways, its
  // great hall's head by what it values (src/sim/rivalhall.js)
  // a stockade of split pine with sharpened tops, two lashings of rope, its foot banked with earth (the woods)
  palisade: (v, sd) => { const s = [];
    for (let k = 0; k < 6; k++){ const x = .085 + k*.166, hgt = 30 + hh(k, sd, 3)*8, r = .07 + hh(k, sd, 4)*.018; s.push(cyl(x, .5, r, 0, hgt, 'bark'), cone(x, .5, r, .008, hgt, hgt + 5 + hh(k, sd, 5)*2, 'wood'));
      if (hh(k, sd, 6) < .3) s.push(box(x - .02, .5 - r - .005, hgt*.4, x + .02, .5 - r + .005, hgt*.4 + 6, 'char', {noLine: true})); }
    for (const z of [9, 23]) s.push(box(0, .41, z, 1, .45, z + 1.6, 'rope', {noLine: true}));
    s.push(box(0, .58, 0, 1, .74, 3.5, 'earth', {noLine: true}), box(0, .26, 0, 1, .4, 2.5, 'earth', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a dry-stone wall of the high fells: courses of flat stones laid without mortar, battered in, a through-stone, its
  // coping of upright stones (cock and hen), lichen and moss
  drystone: (v, sd) => { const s = []; let z = 0;
    for (let c = 0; c < 5; c++){ const hgt = 3 + hh(c, sd, 5)*1.4, n = 3 + ((c + v) % 2), in_ = c*.014;
      for (let k = 0; k < n; k++){ const x0 = k/n + (k ? hh(c*7 + k, sd, 6)*.05 : 0), x1 = (k + 1)/n - .015; s.push(box(x0, .27 + in_, z, x1, .73 - in_, z + hgt - .5, ['rstone', 'rstone2', 'rstone3'][(c + k + v) % 3], {dots: ['moss', c < 2 ? .07 : .02]})); }
      z += hgt; if (c === 2) s.push(box(.44, .2, z - 2.4, .6, .8, z - .6, 'rstone')); }
    for (let k = 0; k < 8; k++){ const x = .06 + k*.125, up = k % 2 ? 4.2 : 5.6 + hh(k, sd, 8)*1.2; s.push(box(x - .045, .34, z, x + .045, .66, z + up, k % 3 ? 'rstone3' : 'rstone', {dots: ['moss', .06]})); }
    return {w: 1, h: 1, solids: s}; },
  // a wall of knapped flint laced with brick courses, a brick pier and a tiled coping (the downs)
  flintwall: (v, sd) => { const s = [box(0, .3, 0, 1, .7, 21, 'flint', {dots: ['lime', .05]})];
    for (const z of [6.5, 14]) s.push(box(-.005, .295, z, 1.005, .705, z + 1.6, 'brick', {noLine: true}));
    const px = v % 2 ? .82 : 0; s.push(box(px, .26, 0, px + .18, .74, 23, 'brick'), gable(px - .01, .24, px + .19, .76, 23, 25.5, 'y', 'tile'));
    s.push(gable(-.02, .27, 1.02, .73, 21, 24, 'x', 'tile'));
    return {w: 1, h: 1, solids: s}; },
  // a wall of the Cinder Reach's black basalt in its own hexagonal columns, bound with iron straps, slag at its foot
  basaltwall: (v, sd) => { const s = [];
    for (let k = 0; k < 5; k++){ const x = .1 + k*.2, hgt = 25 + hh(k, sd, 9)*9; s.push(prismN(x, .5, .105, 0, hgt, 'basalt', 6), prismN(x, .5, .1, hgt, hgt + 1.4, 'rbasalt', 6, {noLine: true})); }
    for (const z of [9, 19]) s.push(box(0, .38, z, 1, .62, z + 1.3, 'iron', {noLine: true}));
    for (let k = 0; k < 3; k++) s.push(sph(.2 + k*.3, .36, 1.5 + k*.6, 1.6, 'slag', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a turf bank with a wattle hurdle along its crest, the withies woven in and out between stakes (the fen)
  turfbank: (v, sd) => { const s = [box(0, .18, 0, 1, .82, 5, 'earth'), ell(.5, .5, 5, .56, .3, 3.4, 'turf', {noLine: true})];
    for (let k = 0; k < 7; k++){ const x = .07 + k*.143; s.push(cyl(x, .5, .022, 6, 22 + hh(k, sd, 10)*2, 'osier')); }
    for (let r = 0; r < 6; r++){ const z = 8 + r*2.3, off = r % 2 ? .015 : -.015; s.push(box(0, .48 + off, z, 1, .52 + off, z + 1.5, 'osier', {noLine: true})); }
    for (let k = 0; k < 4; k++) s.push(cone(.15 + k*.24, .76, .05, .005, 3, 10 + hh(k, sd, 11)*4, 'osier', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a coped ashlar wall in the Heartland's warm stone, a stepped buttress, a plinth and a moulded coping
  ashlarwall: (v, sd) => { const s = [box(0, .26, 0, 1, .74, 3, 'trimstone'), box(0, .3, 3, 1, .7, 19, 'stone', {dots: ['moss', .03]}), box(-.02, .26, 19, 1.02, .74, 20.4, 'pale'), gable(-.02, .28, 1.02, .72, 20.4, 23, 'x', 'pale')];
    for (const z of [8, 13.5]) s.push(box(0, .295, z, 1, .705, z + .5, 'mortar', {noLine: true}));
    if (v % 2 === 0) s.push(box(.42, .16, 0, .58, .3, 12, 'stone'), pent(.42, .12, .58, .3, 14, 9, 'y', 'pale'));
    return {w: 1, h: 1, solids: s}; },
  // a gate forced in a raid on our hall (iq-m5-276, the M6 design's addition 31): an oak leaf torn off its hinges and
  // thrown down, its iron straps bent, the bar snapped in two, splinters and charred boards about it, until the masons mend it
  gatewreck: (v, sd) => { const s = [obox([.95, .5, 3.2], [Math.cos(.35), Math.sin(.35), 0], [-Math.sin(.35), Math.cos(.35), 0], [0, 0, 1], .78*K, .3*K, 2, 'oak')];
    for (const t of [-.5, .1, .6]) s.push(obox([.95 + t*Math.cos(.35)*.8, .5 + t*Math.sin(.35)*.8, 5.4], [Math.cos(.35), Math.sin(.35), 0], [-Math.sin(.35), Math.cos(.35), 0], [0, 0, 1], .06*K, .31*K, .5, 'iron', {noLine: true}));
    s.push(rod([.15, .18, 1], [.62, .3, 4], 1.3, 'oak'), rod([1.42, .82, 1], [1.8, .7, 3.5], 1.3, 'char'));
    for (let k = 0; k < 7; k++){ const x = .2 + hh(k, sd, 21)*1.6, y = .15 + hh(k, sd, 22)*.7; s.push(rod([x, y, .5], [x + .12, y + (hh(k, sd, 23) - .5)*.2, .9], .5, k % 3 ? 'wood' : 'char', {noLine: true})); }
    s.push(box(1.3, .1, 0, 1.36, .16, 18, 'oak'), obox([1.33, .2, 14], [0, 1, 0], [1, 0, 0], [0, 0, 1], .05*K, .2*K, 3, 'oak', {noLine: true}), box(1.28, .14, 15, 1.38, .2, 16, 'iron', {noLine: true}));
    return {w: 2, h: 1, solids: s}; },
  // a piece of furniture smashed by monsters (view/wreckart.js), four ways: a table split across its middle, a crate burst
  // with its staves out, a chair on its side among its splinters, a shelf thrown down with what stood on it
  wreckage: (v, sd) => { const s = [], k0 = v % 4;
    if (k0 === 0) s.push(obox([.32, .42, 5], [.9, .2, -.42], [-.2, .97, 0], [.42, 0, .9], .24*K, .26*K, 1, 'oak'), obox([.72, .6, 4.4], [.86, -.26, .44], [.28, .95, 0], [-.44, 0, .9], .2*K, .25*K, 1, 'wood'), rod([.2, .8, .6], [.5, .92, 1.2], .9, 'oak'), rod([.86, .2, .6], [.98, .4, 4], .9, 'oak'));
    else if (k0 === 1){ s.push(box(.3, .32, 0, .68, .7, 3, 'wood'), box(.3, .32, 3, .36, .7, 9, 'oak'), obox([.66, .5, 6], [.35, 0, .94], [0, 1, 0], [.94, 0, -.35], .14*K, .19*K, .7, 'oak')); for (let k = 0; k < 4; k++){ const a = k*1.7 + .4; s.push(rod([.5 + Math.cos(a)*.24, .5 + Math.sin(a)*.24, .6], [.5 + Math.cos(a)*.44, .5 + Math.sin(a)*.42, 1.4], .8, k % 2 ? 'wood' : 'oak')); } }
    else if (k0 === 2) s.push(obox([.44, .5, 4], [.96, .1, .26], [-.1, .99, 0], [-.26, 0, .96], .16*K, .16*K, 1, 'wood'), obox([.66, .52, 7], [.3, 0, .95], [0, 1, 0], [.95, 0, -.3], .17*K, .16*K, .8, 'oak'), rod([.3, .38, 5], [.12, .34, 9], .8, 'oak'), rod([.3, .64, 5], [.1, .7, 8], .8, 'oak'));
    else s.push(obox([.5, .5, 3], [.95, .3, 0], [-.3, .95, .1], [0, -.1, 1], .42*K, .17*K, 1.1, 'oak'), obox([.44, .36, 6], [.95, .3, 0], [-.3, .9, .4], [0, -.4, .9], .38*K, .05*K, 1.2, 'wood'), sph(.76, .8, 1.6, 1.7, 'leather'), box(.2, .74, 0, .34, .86, 2, 'red'));
    for (let k = 0; k < 6; k++){ const x = .08 + hh(k, sd, 31)*.8, y = .08 + hh(k, sd, 32)*.8; s.push(rod([x, y, .4], [x + .06 + hh(k, sd, 33)*.1, y + (hh(k, sd, 34) - .5)*.2, .8], .45, k % 3 ? 'wood' : 'oak', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // a raider guild's spoil-pole: taken shields hung on a crossed post, a horned helm on its top, a ribbon in a taken colour
  spoilpole: (v, sd) => { const s = [cyl(.5, .5, .06, 0, 44, 'bark'), box(.18, .47, 34, .82, .53, 35.6, 'oak')], C = ['red', 'blue', 'green', 'ochre', 'black', 'purple', 'cream'];
    for (let k = 0; k < 3; k++){ const x = .22 + k*.28, z = 22 + (k % 2)*6, m = C[Math.floor(hh(k, sd, 12)*C.length)]; s.push(ell(x, .44, z, .13, .025, 6, m), sph(x, .41, z, 1.2, 'iron', {noLine: true}), rod([x, .46, z + 5.5], [x, .5, 34], .35, 'rope', {noLine: true})); }
    s.push(sph(.5, .5, 46.5, 3.2, 'iron'), rod([.42, .5, 47], [.3, .5, 51], .9, 'pale'), rod([.58, .5, 47], [.7, .5, 51], .9, 'pale'));
    s.push(box(.47, .47, 36, .53, .53, 42, C[Math.floor(hh(9, sd, 13)*C.length)], {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // chevaux de frise: a beam set with crossed sharpened stakes, to break a rush at the gate (a raider guild)
  chevaux: (v, sd) => { const s = [rod([0, .5, 4], [1, .5, 4], 2.4, 'bark')];
    for (const x of [.15, .5, .85]){ s.push(rod([x, .18, 0], [x + .02, .82, 13], 1.3, 'wood'), rod([x, .82, 0], [x - .02, .18, 13], 1.3, 'wood'), cone(x + .02, .82, .025, .002, 12.5, 15, 'char', {noLine: true}), cone(x - .02, .18, .025, .002, 12.5, 15, 'char', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // a merchant guild's beam scales in their yard: an oak frame, the beam, two pans with goods, the weights stacked by it
  tradescales: (v, sd) => { const s = [box(.12, .44, 0, .2, .56, 30, 'oak'), box(.8, .44, 0, .88, .56, 30, 'oak'), box(.1, .43, 30, .9, .57, 32, 'oak'), cyl(.5, .5, .03, 22, 30, 'iron'), box(.16, .48, 21, .84, .52, 22.4, 'iron')];
    for (const x of [.22, .78]){ s.push(rod([x, .5, 21], [x, .5, 13], .3, 'rope', {noLine: true}), cone(x, .5, .11, .14, 11, 13, 'bronze')); }
    s.push(sph(.22, .5, 14.5, 2.4, 'canvas'), box(.72, .44, 13, .84, .56, 15.5, 'wood'));
    for (let k = 0; k < 3; k++) s.push(cyl(.5, .25, .07 - k*.015, k*1.6, k*1.6 + 1.5, 'iron'));
    return {w: 1, h: 1, solids: s}; },
  // bales of wool and cloth under a tarred tarpaulin, corded crates and a tun, ready for the road (a merchant guild)
  tradebales: (v, sd) => { const s = [];
    for (let k = 0; k < 3; k++){ const x0 = .08 + k*.34; s.push(box(x0, .14, 0, x0 + .3, .5, 9, k === 1 ? 'sail' : 'canvas'), box(x0 - .005, .135, 3, x0 + .305, .505, 4, 'rope', {noLine: true}), box(x0 + .13, .135, 0, x0 + .17, .505, 9, 'rope', {noLine: true})); }
    s.push(box(.2, .18, 9, .52, .48, 17, 'cream'), box(.195, .175, 12.5, .525, .485, 13.4, 'rope', {noLine: true}));
    crate(1.12, .2, 0, .34, 10, s); crate(1.5, .24, 0, .3, 8, s); barrel(1.65, .7, 0, .17, 13, s);
    s.push(pent(.02, .08, 1.08, .56, 20, 11, 'y', 'soot'), box(.04, .1, 0, .07, .13, 20, 'oak'), box(1.02, .1, 0, 1.05, .13, 20, 'oak'));
    return {w: 2, h: 1, solids: s}; },
  // a merchants' trading floor's own large pieces (R8 N-RIV, the user, 1 Dec: "the blocks of bale and other items need
  // not be using a single cell design"), each one whole piece over its cells:
  // a lot of bales (2x2): a bottom course of four corded bales, three on them crosswise, one on top, a tarred cloth over half
  balelot: (v, sd) => { const s = [], M = ['burlap', 'sackcloth', 'canvas'], mt = k => M[(k + v) % 3], MK = ['soot', 'red', 'navy'];
    /* a bale: a corded block of sacking bulging at its sides, its cords knotted on top, now and then a merchant's mark
       stencilled on its face (R8, the main session's note of 1 Dec: "plain pale cubes") */
    const bale = (x, y, z, w, d, h, k) => { const m = mt(k), cx = x + w/2, cy = y + d/2;
      s.push(box(x + .05, y + .05, z, x + w - .05, y + d - .05, z + h, m), ell(cx, cy, z + h/2, w/2, d/2 - .03, h/2 + .4, m), ell(cx, cy, z + h/2, w/2 - .03, d/2, h/2 + .4, m));
      for (const f of [.3, .7]){ const yy = y + d*f; s.push(box(x - .015, yy - .025, z, x + w + .015, yy + .025, z + h + .25, 'rope', {noLine: true})); }
      const xx = x + w/2; s.push(box(xx - .025, y - .015, z + h*.2, xx + .025, y + d + .015, z + h + .25, 'rope', {noLine: true}), sph(xx, y + d*.3, z + h + .5, .8, 'rope', {noLine: true}), sph(xx, y + d*.7, z + h + .5, .8, 'rope', {noLine: true}));
      if (hh(k, sd + Math.round(x*7 + y*3), 21) < .55){ const mk = MK[Math.floor(hh(k + 3, sd, 22)*3)], fy = y + d + .01, z0 = z + h*.3; s.push(box(x + w*.32, fy, z0, x + w*.68, fy + .015, z0 + 1, mk, {noLine: true}), box(x + w*.48, fy, z0, x + w*.54, fy + .015, z0 + h*.4, mk, {noLine: true}), box(x + w*.32, fy, z0 + h*.4 - 1, x + w*.68, fy + .015, z0 + h*.4, mk, {noLine: true})); } };
    for (const [x, y, k] of [[.06, .08, 0], [1.02, .08, 1], [.06, 1.02, 2], [1.02, 1.02, 0]]) bale(x, y, 0, .9, .88, 10.5, k);
    for (const [x, k] of [[.12, 1], [.76, 2], [1.4, 0]]) bale(x, .16, 11, .56, 1.66, 9.5, k);
    bale(.5, .42, 21, 1, .96, 8, 1);
    /* a tarred cloth thrown over some of the lot, its hem hanging down the near side, weighted by a rope */
    if (v % 2 === 0){ s.push(pent(.04, .06, 1.98, 1.0, 22, 9, 'x', 'tarcloth'), box(1.9, .1, 8, 1.99, .95, 20, 'tarcloth', {noLine: true}), box(.04, .98, 9, 1.0, 1.04, 13, 'tarcloth', {noLine: true}), rod([.5, .5, 22.4], [1.5, .55, 22.4], .5, 'rope', {noLine: true})); }
    else s.push(box(1.0, 1.0, 21, 1.6, 1.6, 21.8, 'tarcloth', {noLine: true}));
    return {w: 2, h: 2, solids: s}; },
  // the Counting House's own pieces (RAID-HALL, the user's choice of 1 Dec): a wall-high run of ledger shelves (2x1)
  // against the back wall, the guild's day books by the year in their leather, rolled accounts tied in red tape and
  // bundles of receipts, a brass rail along its top and the rolling ladder hooked on it
  ledgershelf: (v, sd) => { const s = [], zs = [1, 9.5, 18, 26.5, 35, 43.5], top = 50, BK = ['leather', 'red', 'navy', 'green', 'leather', 'wood'];
    s.push(box(.04, .04, 0, 1.96, .1, top, 'wood'), box(.04, .04, 0, .12, .5, top, 'oak'), box(1.88, .04, 0, 1.96, .5, top, 'oak'), box(.96, .04, 0, 1.04, .48, top, 'oak'));
    s.push(box(0, .02, top, 2, .54, top + 2.2, 'oak'), box(.02, .46, top - 1.4, 1.98, .54, top, 'wood', {noLine: true}));
    for (const z of zs) s.push(box(.08, .08, z - 1, 1.92, .5, z, 'oak'));
    for (let j = 0; j < zs.length - 1; j++){ const z = zs[j];
      for (const [a, b] of [[.14, .94], [1.06, 1.86]]){ let x = a; const kind = Math.floor(hh(j, a*10 + v, sd + 31)*3);
        if (kind === 2){ for (let r = 0; r < 3; r++) for (let k = 0; x + k*.13 < b - .1 && k < 6; k++) s.push(rod([x + k*.13, .14, z + 1 + r*1.8], [x + k*.13, .44, z + 1 + r*1.8], .85, r % 2 ? 'cream' : 'sackcloth'), box(x + k*.13 - .02, .28, z + .2 + r*1.8, x + k*.13 + .02, .3, z + 1.9 + r*1.8, 'red', {noLine: true})); continue; }
        while (x < b - .06){ const w = .055 + hh(Math.round(x*100), j, sd)*.05, h = 5.4 + hh(j, Math.round(x*100), sd + 3)*2.4, m = BK[Math.floor(hh(Math.round(x*97), j + 9, sd)*BK.length)], lean = kind === 1 && x > b - .26;
          if (lean){ s.push(box(x, .12, z, x + h/16, .44, z + w*16*.8, m)); break; }
          s.push(box(x, .12, z, x + w, .44, z + h, m), box(x + .005, .435, z + h*.62, x + w - .005, .445, z + h*.72, 'gold', {noLine: true})); x += w + .008; } } }
    s.push(rod([.08, .62, top - 3], [1.92, .62, top - 3], .45, 'bronze'));
    const lx = .62 + (v % 2)*.62; s.push(rod([lx, .66, top - 2], [lx - .02, 1.0, 0], .55, 'oak'), rod([lx + .3, .66, top - 2], [lx + .28, 1.0, 0], .55, 'oak'));
    for (let z = 4; z < top - 4; z += 5){ const t = z/(top - 2), y = 1.0 - t*.34; s.push(rod([lx, y, z], [lx + .3, y, z], .35, 'oak', {noLine: true})); }
    s.push(sph(lx - .01, 1.0, .8, .9, 'iron'), sph(lx + .29, 1.0, .8, .9, 'iron'), box(lx - .03, .6, top - 3.6, lx + .33, .66, top - 2.2, 'iron', {noLine: true}));
    return {w: 2, h: 1, solids: s}; },
  // pigeonholes (1x1): a tall rack of square cells against a wall, a rolled letter or a tied bundle in each, a few empty,
  // little brass name plates under the rows
  pigeonholes: (v, sd) => { const s = [], n = 6, top = 40, c = (top - 2)/n;
    s.push(box(.06, .06, 0, .94, .12, top, 'wood'), box(.06, .06, 0, .12, .46, top, 'oak'), box(.88, .06, 0, .94, .46, top, 'oak'), box(.02, .02, top, .98, .5, top + 1.6, 'oak'));
    for (let r = 0; r <= n; r++) s.push(box(.08, .08, 1 + r*c - .5, .92, .46, 1 + r*c, 'oak'));
    for (const x of [.36, .64]) s.push(box(x - .02, .08, 1, x + .02, .46, top, 'oak'));
    for (let r = 0; r < n; r++) for (let k = 0; k < 3; k++){ const cx = .24 + k*.28, z = 1 + r*c, h = hh(r*3 + k, v, sd + 41);
      if (h < .12) continue; if (h < .6) for (let q = 0; q < 2 + (h < .35 ? 1 : 0); q++) s.push(sph(cx - .06 + q*.06, .44, z + 1.4 + (q % 2)*1.4, 1.1, q % 2 ? 'sackcloth' : 'cream', {noLine: true}));
      else s.push(box(cx - .09, .14, z, cx + .09, .44, z + 2.6, h < .85 ? 'cream' : 'sackcloth'), box(cx - .01, .14, z + .2, cx + .01, .445, z + 2.8, 'red', {noLine: true}));
      if (r % 2 === 0) s.push(box(cx - .05, .465, z - .5, cx + .05, .47, z, 'bronze', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // the Steward's desk (2x1): a heavy carved oak desk on two pedestals of drawers with linenfold panels, its top laid with
  // green leather; the open day book, the inkwell and his quills, the guild's seal on its block, the coin scales and a lamp
  stewarddesk: (v, sd) => { const s = [];
    for (const [a, b] of [[.08, .62], [1.38, 1.92]]){ s.push(box(a, .12, 0, b, .88, 12, 'oak'), box(a - .02, .1, 0, b + .02, .9, 1, 'wood'));
      for (let k = 0; k < 3; k++){ const z = 1.6 + k*3.4; s.push(box(a + .05, .885, z, b - .05, .9, z + 2.8, 'wood'), sph((a + b)/2, .91, z + 1.4, .55, 'bronze', {noLine: true})); }
      for (const x of [a + .02, b - .04]) s.push(box(x, .885, 1, x + .02, .9, 12, 'wood', {noLine: true})); }
    s.push(box(.62, .14, 8, 1.38, .86, 12, 'wood'), box(.66, .86, 8.6, 1.34, .89, 11.4, 'oak'));
    s.push(box(.02, .06, 12, 1.98, .94, 13.8, 'oak'), box(.1, .14, 13.8, 1.9, .86, 14, 'deskleather', {noLine: true}));
    s.push(pent(.62, .3, 1.0, .74, 15.6, 14, 'x', 'cream'), pent(1.0, .3, 1.38, .74, 14, 15.6, 'x', 'cream'), box(.99, .3, 14, 1.01, .74, 15.8, 'leather', {noLine: true}));
    for (let k = 0; k < 4; k++) s.push(box(.68 + (k % 2)*.38, .4 + Math.floor(k/2)*.14, 15.5, .94 + (k % 2)*.38, .42 + Math.floor(k/2)*.14, 15.9, 'grey', {noLine: true}));
    s.push(cyl(.3, .32, .06, 14, 15.6, 'black'), cyl(.3, .32, .035, 15.6, 16.1, 'black'), rod([.3, .32, 15.4], [.2, .2, 21], .3, 'cream'), rod([.32, .33, 15.4], [.42, .22, 20.5], .3, 'cream'));
    s.push(box(.18, .6, 14, .4, .8, 15, 'wood'), cyl(.29, .7, .05, 15, 17.4, 'bronze'), sph(.29, .7, 18, 1.2, 'bronze'), cyl(.46, .74, .05, 14, 14.5, 'red', {noLine: true}));
    s.push(cyl(1.62, .52, .03, 14, 20, 'bronze'), rod([1.46, .52, 20], [1.78, .52, 20], .35, 'bronze'), cone(1.46, .52, .02, .07, 17.6, 18.4, 'bronze'), cone(1.78, .52, .02, .07, 18.2, 19, 'bronze'));
    for (let k = 0; k < 3; k++) s.push(cyl(1.5 + k*.08, .74, .04, 14, 14.6 + k*.6, 'gold'));
    s.push(cyl(1.82, .24, .07, 14, 14.8, 'bronze'), cyl(1.82, .24, .045, 14.8, 18.6, 'lampglass', {noLine: true}), cone(1.82, .24, .06, .02, 18.6, 19.6, 'bronze'));
    return {w: 2, h: 1, solids: s}; },
  // a hold's carved timber post (a northern great hall's in place of a southern pillar): a squared pine trunk on a stone
  // pad, cut in bands of knotwork, a beast's head at its top under the beam it carries (R8)
  carvedpost: (v, sd) => { const s = [box(.18, .18, 0, .82, .82, 3, 'basalt', {dots: ['rime', .03]}), box(.3, .3, 3, .7, .7, 50, 'pittimber')];
    for (const z of [10, 22, 34]){ s.push(box(.28, .28, z, .72, .72, z + 3.5, 'bark')); for (let k = 0; k < 4; k++) s.push(box(.29 + k*.11, .275, z + .6, .34 + k*.11, .285, z + 2.9, 'soot', {noLine: true})); }
    s.push(box(.27, .27, 50, .73, .73, 52, 'bark'), ell(.5, .62, 55, .2, .3, 4, 'pittimber'), sph(.5, .85, 54, 1.6, 'pittimber'), sph(.42, .8, 56.5, .5, 'soot', {noLine: true}), sph(.58, .8, 56.5, .5, 'soot', {noLine: true}));
    s.push(rod([.36, .45, 58], [.3, .3, 63], .7, 'pittimber'), rod([.64, .45, 58], [.7, .3, 63], .7, 'pittimber'), box(.1, .3, 59, .9, .7, 62, 'bark'));
    return {w: 1, h: 1, solids: s}; },
  // a figure-post: an ancestor carved in a pine trunk, arms folded, a horned helm, by a northern hold's door (R8)
  figurepost: (v, sd) => { const s = [box(.2, .2, 0, .8, .8, 2.5, 'basalt'), cyl(.5, .5, .25, 2.5, 22, 'pittimber')];
    s.push(rod([.28, .52, 26], [.72, .52, 26], 1.6, 'pittimber'), ell(.5, .5, 30, .22, .2, 9, 'pittimber'), box(.33, .3, 24, .67, .72, 27, 'bark'));
    s.push(sph(.5, .52, 42, 3.2, 'pittimber'), sph(.44, .68, 43, .45, 'soot', {noLine: true}), sph(.56, .68, 43, .45, 'soot', {noLine: true}), ell(.5, .72, 38.5, .1, .05, 2.4, 'bark'));
    s.push(ell(.5, .5, 45, .23, .23, 2.6, 'iron'), rod([.3, .5, 45], [.16, .48, 52], 1, 'pale'), rod([.7, .5, 45], [.84, .48, 52], 1, 'pale'));
    for (const z of [6, 12, 18]) s.push(cyl(.5, .5, .27, z, z + 1.2, 'bark', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a pallet of crates (2x2): crates of three sizes stacked on a slatted pallet, a corded sack and a coil of rope on top
  cratepallet: (v, sd) => { const s = [box(.04, .04, 0, 1.96, 1.96, 2.2, 'oak')];
    for (let k = 0; k < 5; k++) s.push(box(.04, .1 + k*.4, 2.2, 1.96, .3 + k*.4, 3, 'oak', {noLine: true}));
    crate(.1, .1, 3, .85, 12, s); crate(1.02, .1, 3, .85, 12, s); crate(.1, 1.02, 3, .85, 12, s); crate(1.06, 1.06, 3, .8, 10, s);
    crate(.2, .2, 15, .7, 10, s); crate(1.1, .2, 15, .72, 9, s); crate(.35, .35, 25, .55, 8, s);
    s.push(ell(1.45, 1.45, 15, .3, .3, 4, 'canvas'), cyl(1.4, .6, .2, 24, 26.5, 'rope'));
    return {w: 2, h: 2, solids: s}; },
  // the counting bench (4x1): a long board on trestles, ledgers open and shut, an iron-bound coin box, stacks of coin, a
  // brass balance for the coin, an ink horn and a lamp at each end
  tallyboard: (v, sd) => { const s = [];
    for (const x of [.2, 1.4, 2.6, 3.8]) s.push(box(x - .06, .2, 0, x + .06, .8, 14, 'oak'));
    s.push(box(.05, .12, 14, 3.95, .88, 16.5, 'oak'));
    for (const [x, c] of [[.3, 'cred'], [.9, 'navy'], [2.7, 'cred']]) s.push(box(x, .3, 16.5, x + .42, .62, 17.5, 'cream'), box(x - .02, .28, 16.5, x + .44, .64, 16.9, c, {noLine: true}));
    s.push(box(1.5, .28, 16.5, 1.95, .66, 19, 'oak'), box(1.5, .27, 17.3, 1.95, .67, 17.8, 'iron', {noLine: true}), box(1.5, .27, 18.4, 1.95, .67, 18.9, 'iron', {noLine: true}));
    for (let k = 0; k < 5; k++) s.push(cyl(2.15 + k*.1, .45 + (k % 2)*.12, .045, 16.5, 16.5 + 1 + (k % 3), 'goldleaf'));
    s.push(box(3.2, .45, 16.5, 3.24, .49, 22, 'bronze'), box(3.02, .46, 22, 3.42, .48, 22.6, 'bronze'), cyl(3.04, .47, .08, 19, 19.6, 'bronze'), cyl(3.4, .47, .08, 19, 19.6, 'bronze'));
    s.push(cyl(2.45, .72, .06, 16.5, 18.2, 'soot'));
    for (const x of [.12, 3.85]) s.push(cyl(x, .5, .07, 16.5, 17.5, 'iron'), cyl(x, .5, .055, 17.5, 20.5, 'lampglass', {glow: 1}));
    return {w: 4, h: 1, solids: s}; },
  // the scale bench (3x1): a heavy trestle with a great beam balance at its middle, pans on chains, its weights in a row
  // stepping down, a sack on the pan, more sacks waiting at the bench's end
  weighbeam: (v, sd) => { const s = [];
    for (const x of [.25, 1.5, 2.75]) s.push(box(x - .08, .2, 0, x + .08, .8, 12, 'oak'));
    s.push(box(.1, .14, 12, 2.9, .86, 14.5, 'oak'));
    s.push(box(1.44, .44, 14.5, 1.56, .56, 34, 'oak'), box(.75, .47, 33, 2.25, .53, 34.2, 'bronze'));
    for (const x of [.85, 2.15]){ for (let k = 0; k < 3; k++) s.push(box(x + (k - 1)*.12 - .01, .49, 22, x + (k - 1)*.12 + .01, .51, 33, 'iron', {noLine: true})); s.push(cone(x, .5, .26, .3, 20.5, 22, 'bronze')); }
    s.push(ell(.85, .5, 24.5, .2, .2, 3, 'canvas'));
    for (let k = 0; k < 5; k++) s.push(cyl(1.85 + k*.16, .74, .07 - k*.008, 14.5, 14.5 + 3 - k*.4, 'iron'));
    for (const [x, z] of [[2.55, 14.5], [2.75, 14.5], [2.65, 18]]) s.push(ell(x, .4, z + 2, .14, .16, 2.2, 'canvas'));
    return {w: 3, h: 1, solids: s}; },
  // a merchants' round board (2x2, R8): a heavy round top of planks on a turned pedestal with four claw feet, a brass-cornered
  // tray of tallies at its middle, tankards, a candle in a dish and a dice cup where the factors sit at their ease
  roundboard: (v, sd) => { const s = [];
    for (const a of [0, 1.57, 3.14, 4.71]) s.push(rod([1 + Math.cos(a)*.15, 1 + Math.sin(a)*.15, 1], [1 + Math.cos(a)*.55, 1 + Math.sin(a)*.55, 0], .9, 'oak'));
    s.push(cyl(1, 1, .16, 0, 13, 'oak'), cyl(1, 1, .3, 6, 8, 'oak', {noLine: true}));
    s.push(cyl(1, 1, .86, 13, 15.5, 'oak'), cyl(1, 1, .88, 13.6, 14.2, 'iron', {noLine: true}));
    s.push(box(.78, .82, 15.5, 1.22, 1.18, 16.4, 'oak'), box(.76, .8, 15.5, .84, .88, 16.6, 'bronze', {noLine: true}), box(1.16, 1.12, 15.5, 1.24, 1.2, 16.6, 'bronze', {noLine: true}));
    for (const [x, y] of [[.45, .7], [1.5, .55], [1.45, 1.45], [.55, 1.4]]) s.push(cyl(x, y, .08, 15.5, 18.5, v % 2 ? 'grey' : 'oak'), cyl(x + .09, y, .025, 16.5, 18, 'iron', {noLine: true}));
    s.push(cyl(1.3, .95, .1, 15.5, 16, 'bronze'), cyl(1.3, .95, .035, 16, 19, 'cream'), cyl(.75, 1.25, .07, 15.5, 17.5, 'leather'));
    return {w: 2, h: 2, solids: s}; },
  // an ore bin (2x1): a timber bin of planks and corner posts, heaped over its top with red Shatter ore and a few
  // splinters of star-glass catching the light, a shovel in it
  orebin: (v, sd) => { const s = [];
    for (const [x, y] of [[.08, .1], [1.92, .1], [.08, .9], [1.92, .9]]) s.push(box(x - .06, y - .06, 0, x + .06, y + .06, 11, 'oak'));
    s.push(box(.06, .08, 0, 1.94, .14, 10, 'oak'), box(.06, .86, 0, 1.94, .92, 10, 'oak'), box(.06, .08, 0, .12, .92, 10, 'oak'), box(1.88, .08, 0, 1.94, .92, 10, 'oak'));
    for (let k = 0; k < 7; k++) s.push(ell(.3 + k*.23, .5 + (k % 2 ? .12 : -.1), 8 + (k % 3), .22, .22, 4 + (k % 2)*2, k % 3 ? 'rstone' : 'basalt'));
    for (let k = 0; k < 3; k++) s.push(rod([.5 + k*.5, .45, 12], [.55 + k*.5, .5, 15], .35, 'stormglass', {noLine: true}));
    s.push(rod([1.6, .3, 9], [1.85, .2, 22], .3, 'oak'), box(1.52, .28, 7, 1.72, .38, 10, 'iron'));
    return {w: 2, h: 1, solids: s}; },
  // a mason's banker: a stone on a timber trestle, a capital half carved out of it, mallet and chisels, a heap of chippings
  bankerstone: (v, sd) => { const s = [box(.12, .2, 0, .2, .8, 13, 'oak'), box(.8, .2, 0, .88, .8, 13, 'oak'), box(.08, .16, 13, .92, .84, 15, 'oak'), box(.22, .26, 15, .78, .74, 21, 'lime')];
    s.push(cyl(.5, .5, .16, 21, 26, 'lime'), cone(.5, .5, .16, .21, 26, 29, 'lime'), box(.3, .3, 29, .7, .7, 30.5, 'lime'));
    s.push(cyl(.3, .78, .05, 15, 17.5, 'oak'), box(.27, .74, 17.5, .33, .82, 20, 'oak'), box(.66, .76, 15, .8, .79, 15.6, 'steel', {noLine: true}), box(.64, .82, 15, .74, .85, 15.6, 'steel', {noLine: true}));
    for (let k = 0; k < 6; k++) s.push(sph(.18 + hh(k, sd, 14)*.64, .88 + hh(k, sd, 15)*.08, .6, .8 + hh(k, sd, 16), 'lime', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // the Unending's record stone (R10, FN-U2; the user, 2 Dec: read as the tower's record stone): a tall dressed standing
  // stone on stepped footings, tapering as it rises, its faces cut in bands of names and tallies (a guild's best climb at
  // each height), an iron cap riveted over its crown, a bronze plaque at its foot lit by a lamp on a post beside it
  recordstone: (v, sd) => { const s = [box(.02, .02, 0, .98, .98, 3, 'trimstone'), box(.12, .12, 3, .88, .88, 6.5, 'stone')];
    for (let k = 0; k < 10; k++){ const z = 6.5 + k*8, i0 = .26 + k*.012, i1 = .74 - k*.012; s.push(box(i0, i0, z, i1, i1, z + 8, 'pale'));      // the shaft in courses, stepping in
      if (k > 0 && k < 9) for (let n = 0; n < 5; n++){ const x = i0 + .05 + n*(i1 - i0 - .1)/4; s.push(box(x - .012, i1 - .004, z + 2, x + .012, i1 + .004, z + 6, 'stone', {noLine: true}), box(i1 - .004, x - .012, z + 2.5, i1 + .004, x + .012, z + 5.5, 'stone', {noLine: true})); }      // the names and tallies cut in its two faces
      s.push(box(i0 - .01, i0 - .01, z + 7.4, i1 + .01, i1 + .01, z + 8, 'trimstone', {noLine: true})); }
    s.push(pent(.33, .33, .67, .67, 92, 86.5, 'x', 'iron'), box(.33, .33, 86, .67, .67, 87, 'iron'));      // the iron cap
    for (const [x, y] of [[.36, .67], [.64, .67], [.67, .36], [.67, .64]]) s.push(sph(x, y, 86.6, .5, 'steel', {noLine: true}));      // its rivets
    s.push(box(.36, .74, 9, .64, .78, 15, 'bronze'), box(.39, .78, 10, .61, .785, 14, 'goldleaf', {noLine: true}));      // the plaque at its foot
    s.push(cyl(.88, .88, .03, 0, 16, 'iron'), box(.83, .83, 16, .93, .93, 20, 'lampglass'), pent(.82, .82, .94, .94, 22, 20, 'x', 'iron'));      // its lamp on a post
    return {w: 1, h: 1, solids: s}; },
  // a victory stele: a carved slab on stepped footings, bands of relief, a bronze plate with the deed, a laurel wreath
  stele: (v, sd) => { const s = [box(.06, .14, 0, .94, .86, 3, 'trimstone'), box(.16, .24, 3, .84, .76, 6, 'stone'), box(.3, .38, 6, .7, .62, 44, 'pale')];
    for (const z of [12, 22, 32]) s.push(box(.29, .37, z, .71, .63, z + 1.2, 'stone', {noLine: true}), box(.36, .365, z + 2, .64, .38, z + 7, 'lime', {noLine: true}));
    s.push(pent(.28, .36, .72, .64, 48, 44, 'x', 'pale'), box(.4, .355, 38, .6, .37, 42, 'bronze', {noLine: true}));
    for (let k = 0; k < 10; k++){ const a = k/10*6.283; s.push(sph(.5 + Math.cos(a)*.08, .35, 17 + Math.sin(a)*3.4, .9, 'leaf', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // the great hall's head, by what a guild values: a raider guild's long hearth down the nave with a spit over its embers
  longhearth: (v, sd) => { const s = [box(0, .22, 0, 3, .78, 1, 'soot', {noLine: true})];
    for (let k = 0; k < 14; k++){ const x = .1 + k*.215, side = k % 2 ? .22 : .78; s.push(ell(x, side, 1.4, .11, .08, 2, 'rstone', {noLine: true})); }
    for (let k = 0; k < 4; k++) s.push(rod([.4 + k*.6, .38, 1.6], [.7 + k*.6, .62, 2.8], 1.4, 'char'));
    for (let k = 0; k < 3; k++) s.push(cone(.7 + k*.8, .5, .18, .02, 1.5, 11 + hh(k, sd, 17)*3, 'fire', {noShadow: true, noLine: true}), cone(.75 + k*.8, .48, .1, .01, 2, 7, 'ember', {noShadow: true, noLine: true}));
    for (const x of [.2, 2.8]) s.push(rod([x, .5, 0], [x - .05, .5, 16], .8, 'iron'), rod([x, .5, 0], [x + .05, .5, 16], .8, 'iron'));
    s.push(rod([.15, .5, 15], [2.85, .5, 15], .7, 'iron'));
    return {w: 3, h: 1, solids: s}; },
  // a merchant guild's counting table: green baize, the ledgers, stacks of coin, an abacus and a small pair of scales
  countingtable: (v, sd) => { const s = [box(.06, .1, 11, 1.94, .9, 12.6, 'oak')];
    for (const x of [.12, 1.88]) for (const y of [.16, .84]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, 11, 'oak'));
    s.push(box(.12, .16, 12.6, 1.88, .84, 13, 'green', {noLine: true}));
    s.push(box(.2, .24, 13, .55, .5, 14.8, 'red'), box(.22, .26, 14.8, .53, .48, 15.3, 'cream', {noLine: true}), box(.3, .55, 13, .62, .78, 14.2, 'leather'));
    for (let k = 0; k < 5; k++){ const x = .8 + (k % 3)*.12, y = .3 + Math.floor(k/3)*.14, n = 2 + Math.floor(hh(k, sd, 18)*4); s.push(cyl(x, y, .045, 13, 13 + n*.8, 'gold')); }
    s.push(box(1.3, .25, 13, 1.32, .75, 17, 'oak'), box(1.7, .25, 13, 1.72, .75, 17, 'oak'), box(1.3, .25, 17, 1.72, .75, 17.6, 'oak'));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) s.push(sph(1.38 + k*.09 + (r % 2)*.03, .32 + r*.12, 14 + r*.7, .9, r % 2 ? 'red' : 'cream', {noLine: true}));
    s.push(cyl(1.0, .72, .02, 13, 17, 'bronze'), box(.9, .7, 17, 1.1, .74, 17.5, 'bronze'), cone(.92, .72, .04, .05, 15, 15.8, 'bronze'), cone(1.08, .72, .04, .05, 15, 15.8, 'bronze'));
    return {w: 2, h: 1, solids: s}; },
  // a builders' guild's pride: a model of a keep on a plinth, its towers and curtain wall, a square and dividers by it
  hallmodel: (v, sd) => { const s = [box(.15, .15, 0, 1.85, 1.85, 9, 'trimstone'), box(.1, .1, 9, 1.9, 1.9, 10.4, 'pale')];
    for (const [x, y] of [[.4, .4], [1.6, .4], [.4, 1.6], [1.6, 1.6]]) s.push(cyl(x, y, .14, 10.4, 19, 'stone'), cone(x, y, .17, .02, 19, 25, 'slate'));
    s.push(box(.42, .34, 10.4, 1.58, .46, 15, 'stone'), box(.42, 1.54, 10.4, 1.58, 1.66, 15, 'stone'), box(.34, .42, 10.4, .46, 1.58, 15, 'stone'), box(1.54, .42, 10.4, 1.66, 1.58, 15, 'stone'));
    s.push(box(.8, .8, 10.4, 1.2, 1.2, 21, 'stone'), gable(.76, .76, 1.24, 1.24, 21, 25, 'x', 'slate'), box(.95, .76, 10.4, 1.05, .79, 13.5, 'oak'));
    s.push(rod([.25, 1.75, 10.6], [.6, 1.78, 10.6], .5, 'iron', {noLine: true}), rod([.25, 1.75, 10.6], [.27, 1.45, 10.6], .5, 'iron', {noLine: true}));
    return {w: 2, h: 2, solids: s}; },
  // a glory-seeking guild's high seat: carved and raised on a step under a canopy, standards either side
  gloryseat: (v, sd) => { const s = [box(.1, .1, 0, 1.9, .9, 1.6, 'trimstone'), box(.6, .35, 1.6, 1.4, .85, 7, 'oak'), box(.6, .7, 7, 1.4, .85, 30, 'oak'), box(.55, .35, 7, .65, .8, 12, 'oak'), box(1.35, .35, 7, 1.45, .8, 12, 'oak')];
    s.push(box(.65, .4, 7, 1.35, .8, 8, 'velvet', {noLine: true}), sph(1, .74, 31.5, 2.2, 'gold'));
    for (const x of [.25, 1.75]) s.push(cyl(x, .8, .04, 3, 40, 'oak'), sph(x, .8, 41, 1.4, 'gold'));
    s.push(box(.22, .76, 38, 1.78, .84, 39.5, 'oak'), pent(.22, .3, 1.78, .84, 40, 34, 'y', 'velvet'));
    for (const x of [.1, 1.9]) s.push(cyl(x, .2, .03, 0, 34, 'oak'), box(x - .01, .2, 22, x + .01, .5, 33, 'velvetb'));
    return {w: 2, h: 1, solids: s, dims: {seat: 8}}; },
  wall_post: () => ({w: 1, h: 1, solids: [box(.28, .28, 0, .72, .72, 15, 'stone'), box(.24, .24, 15, .76, .76, 17.5, 'pale'), sph(.5, .5, 20, 2.6, 'pale')]}),
  fence: (v) => { const s = [];
    if (v < 128){ const r = v >= 4; for (const x of [.1, .9]) s.push(box(x - .05, .45, 0, x + .05, .55, 11, 'grey')); s.push(box(0, .47, 4, 1, .53, 5.5, 'grey', {noLine: true}), box(0, .47, 8, 1, .53, 9.5, 'grey', {noLine: true})); return {w: 1, h: 1, solids: turn(s, r)}; }
    /* a fence laid as one run (iq-m5-336b, world/place.js RUN_RING): its posts only where a carpenter sets them (bit 3 at the
       cell's start, bit 4 at its end; a stout squared post sunk a little, its top weathered), two rails running on through the
       cell into the next, each length its own (bits 5-6: grey oak, a fresher rail, one mended with a lashing, one sagging
       and split); along y by bit 2 */
    const r = (v & 4) !== 0, k = (v >> 5) & 3, m = k === 1 ? 'wood' : 'grey', sag = k === 3 ? .9 : 0;
    for (const [on, x] of [[v & 8, .04], [v & 16, .96]]) if (on) s.push(box(x - .06, .44, 0, x + .06, .56, 11.5, 'grey'), box(x - .07, .43, 11.5, x + .07, .57, 12, 'dark', {noLine: true}));
    s.push(box(0, .465, 4.2, 1, .535, 5.6, m, {noLine: true}), box(0, .465, 8.2 - sag, .5, .535, 9.6 - sag, m, {noLine: true}), box(.5, .465, 8.2 - sag*.4, 1, .535, 9.6 - sag*.4, k === 3 ? 'wood' : m, {noLine: true}));
    if (k === 2) s.push(box(.44, .45, 7.6, .56, .55, 10.2, 'rope', {noLine: true}));      // a split rail mended with a lashing
    return {w: 1, h: 1, solids: turn(s, r)}; },
  paling: (v) => { const s = [], r = v >= 4; for (let x = .06; x < 1; x += .16) s.push(box(x - .04, .46, 0, x + .04, .54, 10 + (x * 10 % 2), 'wood', {noLine: true})); s.push(box(0, .44, 6, 1, .46, 7.5, 'oak', {noLine: true})); return {w: 1, h: 1, solids: turn(s, r)}; },
  /* the treasure room's door (the user, 2 Dec): a double door of oak in the great hall's back wall where it opens to the
     treasure house, laid over the doorway's two cells deep (y 0 to 1 the treasure house's wall, 1 to 2 the great hall's):
     dressed stone jambs and a lintel, each leaf of edge-on planks with three iron straps ending in fleurs, studs between,
     a ring pull and a lock plate. Look 0 shut, 1 open (both leaves back against the jambs, swung into the treasure house),
     2 forced (a raid: the left leaf flung back, the right torn off its hinges and down on the flags, splinters about),
     3 straining (a raider's shoulder to it: the leaves sprung in at the bar) */
  treasuredoor: (v) => { const s = [], L = v % 4, jamb = 'stone', top = 42;
    s.push(box(0, 1.28, 0, .14, 1.72, top, jamb), box(1.86, 1.28, 0, 2, 1.72, top, jamb), box(0, 1.26, top - 4, 2, 1.74, top, jamb), box(.9, 1.25, top - 4.6, 1.1, 1.75, top + .4, 'pale'));      // the jambs, lintel and keystone
    const leaf = (x0, y0, x1, y1, z0, ax) => {      // a leaf: planks edge-on (a groove between each), its straps and studs on the face towards +y (shut) or +x/-x (open)
      const n = 4; for (let k = 0; k < n; k++){ const a = k/n, b = (k + 1)/n; if (ax === 'x') s.push(box(x0 + (x1 - x0)*a + .004, y0, z0, x0 + (x1 - x0)*b - .004, y1, z0 + 34, k % 2 ? 'oak' : 'wood')); else s.push(box(x0, y0 + (y1 - y0)*a + .004, z0, x1, y0 + (y1 - y0)*b - .004, z0 + 34, k % 2 ? 'oak' : 'wood')); }
      for (const z of [5, 16.5, 28]){ if (ax === 'x') s.push(box(x0, y1, z0 + z, x1, y1 + .03, z0 + z + 2, 'iron', {noLine: true})); else s.push(box(x1, y0, z0 + z, x1 + .03, y1, z0 + z + 2, 'iron', {noLine: true})); }
      for (const z of [10.5, 22]) for (const f of [.25, .75]){ if (ax === 'x') s.push(sph(x0 + (x1 - x0)*f, y1 + .02, z0 + z, .7, 'iron', {noLine: true})); else s.push(sph(x1 + .02, y0 + (y1 - y0)*f, z0 + z, .7, 'iron', {noLine: true})); } };
    if (L === 3){ leaf(.14, 1.34, .97, 1.46, 0, 'x'); leaf(1.03, 1.36, 1.86, 1.48, 0, 'x'); for (const [x, z] of [[.98, 30], [1.02, 18], [.96, 8]]) s.push(sph(x, 1.5, z, .9, 'wood', {noLine: true})); }      // straining under a shoulder: both leaves sprung in at the bar, a split showing between, splinters starting
    else if (L === 0){ leaf(.14, 1.44, 1, 1.56, 0, 'x'); leaf(1, 1.44, 1.86, 1.56, 0, 'x');
      s.push(box(.9, 1.56, 13, 1.1, 1.6, 20, 'dark'), cyl(.82, 1.6, .06, 14, 14.8, 'iron'), cyl(1.18, 1.6, .06, 14, 14.8, 'iron'), box(.99, 1.4, 0, 1.01, 1.6, 34, 'dark', {noLine: true})); }      // the lock plate, two rings, the meeting stiles' shadow line
    else if (L === 1){ leaf(.14, .5, .26, 1.4, 0, 'y'); leaf(1.74, .5, 1.86, 1.4, 0, 'y'); }
    else { leaf(.14, .5, .26, 1.4, 0, 'y'); s.push(box(1.02, .62, 0, 1.84, 1.42, 2.6, 'oak'), box(1.1, .68, 2.6, 1.76, .74, 3.4, 'iron', {noLine: true}), box(1.1, 1.28, 2.6, 1.76, 1.34, 3.4, 'iron', {noLine: true}));      // the right leaf down flat, its straps up
      for (const [x, y, l] of [[1.3, 1.55, .3], [1.6, 1.62, .22], [.6, 1.6, .18], [1.75, 1.2, .26]]) s.push(box(x, y, 0, x + l, y + .05, 1, 'wood', {noLine: true}));      // splinters on the flags
      s.push(box(1.84, 1.3, 9, 1.86, 1.36, 13, 'iron'), box(1.84, 1.3, 24, 1.86, 1.36, 28, 'iron')); }      // the hinges left on the jamb
    return {w: 2, h: 2, solids: s, gate: true, dims: {clear: top - 4}}; },
  /* the Garrison Ward's gate (iq-m5-378): an arch over the lane between the ward's two towers, its walk and crenels on top,
     two oak leaves hung on it. Look 0 shut (the leaves across the lane, barred), 1 open (each swung in against the arch's
     side, along the ward's wall). Footprint 3 x 4: the lane runs down y, the wall's line at x 1.5; walked through */
  wardgate: (v) => { const s = [], top = 46, m = 'stone';
    s.push(box(1.2, 0, 0, 1.8, .3, top, m), box(1.2, 3.7, 0, 1.8, 4, top, m));      // the piers, in the towers' stone
    s.push(box(1.15, 0, top - 8, 1.85, 4, top, m, {dots: ['soot', .004]}), box(1.1, -.05, top, 1.9, 4.05, top + 2, 'pale'));      // the arch's head and its walk
    for (let k = 0; k < 4; k++) s.push(box(1.1, .1 + k, top + 2, 1.3, .55 + k, top + 7, m), box(1.7, .1 + k, top + 2, 1.9, .55 + k, top + 7, m));      // crenels both faces
    s.push(box(1.18, 1.85, top - 10, 1.22, 2.15, top - 7, 'pale'), box(1.78, 1.85, top - 10, 1.82, 2.15, top - 7, 'pale'));      // keystones
    const leaf = (x0, y0, x1, y1, ax) => { for (let k = 0; k < 4; k++){ const a = k/4, b = (k + 1)/4;
        s.push(ax === 'y' ? box(x0, y0 + (y1 - y0)*a + .006, 0, x1, y0 + (y1 - y0)*b - .006, 32, k % 2 ? 'oak' : 'wood') : box(x0 + (x1 - x0)*a + .006, y0, 0, x0 + (x1 - x0)*b - .006, y1, 32, k % 2 ? 'oak' : 'wood')); }
      for (const z of [4, 15, 26]) s.push(ax === 'y' ? box(x1, y0, z, x1 + .03, y1, z + 2, 'iron', {noLine: true}) : box(x0, y1, z, x1, y1 + .03, z + 2, 'iron', {noLine: true})); };
    if (v % 2 === 0){ leaf(1.42, .3, 1.58, 2, 'y'); leaf(1.42, 2, 1.58, 3.7, 'y'); s.push(box(1.6, .5, 15, 1.68, 3.5, 17.5, 'oak'), box(1.6, 1.96, 0, 1.62, 2.04, 32, 'dark', {noLine: true})); }      // shut: the bar across inside
    else { leaf(1.8, .3, 2.95, .44, 'x'); leaf(1.8, 3.56, 2.95, 3.7, 'x'); }      // open: swung in against the wall either side
    return {w: 3, h: 4, solids: s, gate: true, dims: {clear: top - 10}}; },
  lychgate: (v) => { const s = []; for (const [x, y] of [[.15, .15], [1.85, .15], [.15, .85], [1.85, .85]]) s.push(box(x - .07, y - .07, 0, x + .07, y + .07, 35, 'oak'));      // 30 Oct: a head of room under the beam
    s.push(box(.05, .08, 33, 1.95, .92, 35.5, 'oak'), gable(-.1, -.12, 2.1, 1.12, 35, 52, 'x', v % 2 ? 'slate' : 'tile'), box(.7, .47, 0, 1.3, .53, 12, 'oak', {noLine: true}));
    return {w: 2, h: 1, solids: turn(s, v >= 4), gate: true, dims: {clear: 33}}; },
  // the churchyard: a headstone (rounded or square), a cross, a tomb chest, a mound
  grave: (v) => { const s = [], k = v % 6, m = k === 4 ? 'dark' : 'stone';
    /* (447: read as a post by a green cushion: a broad stone with its arched head and cut lines, and before it a long low
       bed of turned earth the grass is coming back over) */
    if (k !== 3) s.push(ell(.5, .66, 0, .23, .32, 2.6, 'earth', {noLine: true, dots: ['turf', .3]}), ell(.42, .74, 1, .14, .18, 1.6, 'turf', {noLine: true, noShadow: true}));
    const cut = (y, ...R) => { for (const [x0, x1, z] of R) s.push(box(x0, y, z, x1, y + .012, z + .9, 'rstone3', {noLine: true, noShadow: true})); };
    if (k === 0 || k === 4){ s.push(box(.21, .18, 0, .79, .31, 9, m), rod([.5, .18, 9], [.5, .31, 9], .29*K, m), box(.17, .15, 0, .83, .34, 1.6, m)); cut(.31, [.33, .67, 10], [.3, .7, 7.4], [.36, .64, 5]); }
    else if (k === 1){ s.push(box(.22, .18, 0, .78, .31, 14, m), box(.18, .15, 14, .82, .34, 15.6, m)); cut(.31, [.31, .69, 11], [.31, .69, 8.6], [.31, .58, 6.2]); }
    else if (k === 2) s.push(box(.28, .14, 0, .72, .36, 2.4, m), box(.42, .19, 2.4, .58, .31, 18, m), box(.23, .19, 10.4, .77, .31, 13.8, m));
    else if (k === 3){ s.push(box(.14, .16, 0, .86, .84, 1.6, 'rstone2'), box(.2, .22, 1.6, .8, .78, 8, 'pale'), box(.14, .16, 8, .86, .84, 10.5, 'stone'), box(.17, .19, 10.5, .83, .81, 11.3, 'stone', {noLine: true}));
      for (const [x0, x1] of [[.27, .47], [.53, .73]]) s.push(box(x0, .77, 3, x1, .79, 6.6, 'rstone3', {noLine: true}));      // the side's sunk panels
      s.push(box(.47, .3, 11.3, .53, .7, 12, 'pale', {noLine: true}), box(.36, .44, 11.3, .64, .5, 12, 'pale', {noLine: true}));      // a cross cut on the lid
      for (const [x, y, z] of [[.24, .8, 4], [.8, .5, 6], [.62, .25, 9]]) s.push(ell(x, y, z, .07, .05, 1.2, 'moss', {noLine: true, noShadow: true})); }
    else { s.push(obox([.5, .25, 5], [1, 0, .12], [0, 1, 0], [-.12, 0, 1], 5.2, 1.2, 5.6, 'dark')); cut(.31, [.36, .6, 7], [.38, .64, 4.8]); }      /* (a small one, sunk to one side) */
    return {w: 1, h: 1, solids: s}; },
  yew: (v) => ({w: 1, h: 1, solids: [cyl(.5, .5, .1, 0, 8, 'oak'), ell(.5, .5, 18, .42, .42, 14, 'yew'), ell(.5, .5, 30, .3, .3, 10, 'yew'), ell(.5, .5, 39, .16, .16, 6, 'yew')]}),
  // an orchard tree (redrawn in the polish sweep, 30 Oct): a short gnarled trunk that splits low into crooked boughs,
  // a wide low crown of clumps with apples (v odd) or pears (v even) among the leaves and hanging under them, windfalls
  // in the grass; in blossom (v % 4 = 3) with its petals fallen
  fruittree: (v, sd) => { const s = [], c = .5, k4 = v % 4, bl = k4 === 3, m = bl ? 'blossom' : 'leaf', fr = v % 2 ? 'apple' : 'ochre', h = (a, b) => hh(a, b, 400 + k4), d = bl ? null : [fr, .07];
    s.push(ell(c, c, 0, .44, .44, 1, 'turf', {noShadow: true, noLine: true}), ell(c, c, .6, .13, .11, 1.8, 'gnarl'));
    const t1 = [c + (h(1, 1) - .5)*.08, c + (h(1, 2) - .5)*.08, 5], t2 = [c + (h(2, 1) - .5)*.06, c + (h(2, 2) - .5)*.06, 9];
    s.push(rod([c, c, 0], t1, 2.7, 'gnarl'), rod(t1, t2, 2.4, 'gnarl'), ell(t1[0] + .05, t1[1] + .04, 6, .05, .04, 1.4, 'gnarl'));                  // the trunk, a burr on it
    const n = 5; for (let k = 0; k < n; k++){ const a = (k + .2 + h(k, 3)*.6)/n*Math.PI*2, r = .34 + h(k, 4)*.08, bz = 18 + h(k, 5)*4, mid = [c + Math.cos(a)*.17, c + Math.sin(a)*.17, 12 + h(k, 6)*2], tip = [c + Math.cos(a)*r, c + Math.sin(a)*r, bz];
      s.push(rod(t2, mid, 1.8, 'gnarl'), rod(mid, tip, 1.2, 'gnarl'));
      crown(tip[0], tip[1], bz + 5, .28, 6, 4, m, sd + k*17, s, {flat: .7, dots: d});
      if (!bl) for (let j = 0; j < 2; j++) s.push(sph(tip[0] + (h(k, 7 + j) - .5)*.2, tip[1] + (h(k, 9 + j) - .5)*.2, bz - .5 - j*1.5, 1.3, fr)); }      // fruit hanging under the leaves
    crown(c, c, 32, .38, 7, 6, m, sd + 91, s, {flat: .7, dots: d});
    if (bl) fallen(c, c, .6, 'petal', sd, 12, s);
    else for (let k = 0; k < 4; k++){ const a = h(k, 20)*Math.PI*2, r = .2 + h(k, 21)*.24; s.push(sph(c + Math.cos(a)*r, c + Math.sin(a)*r, 1.1, 1.15, fr, {noShadow: true})); }      // windfalls
    return {w: 1, h: 1, solids: s}; },
  flowerbed: (v) => { const s = [box(.06, .06, 0, .94, .94, 3, v % 2 ? 'stone' : 'oak', {cut: [box(.14, .14, 2, .86, .86, 9, 'stone')]}), box(.12, .12, 0, .88, .88, 3.4, 'flowers', {noShadow: true, noLine: true})];
    for (let k = 0; k < 6; k++){ const x = .22 + hh(k, v, 1)*.56, y = .22 + hh(k, v, 2)*.56; s.push(sph(x, y, 5, 1.8, 'flowers', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  topiary: (v) => ({w: 1, h: 1, solids: [box(.22, .22, 0, .78, .78, 7, 'brick'), cyl(.5, .5, .06, 7, 11, 'oak'), v % 2 ? cone(.5, .5, .3, 0, 10, 32, 'hedge') : sph(.5, .5, 18, 7.4, 'hedge')]}),
  // a park bench two cells long (iq-m5-065, the user's point 13: "benches are tiny and not proportional to the heroes'
  // size"): room for two to sit, the seat at a sitter's hip (src/world/rules.js BODY), slats, a back to the shoulder blades,
  // iron ends and a middle leg; a settle is the one-cell bench by an inn's door or a camp's fire (the outdoor f_bench)
  bench: (v) => { const s = [box(.06, .36, 5.6, 1.94, .64, 7, 'oak'), box(.06, .62, 7, 1.94, .67, 10.5, 'oak'), box(.06, .62, 11.5, 1.94, .67, 15, 'oak'),
    box(.12, .62, 0, .2, .68, 15, 'iron'), box(1.8, .62, 0, 1.88, .68, 15, 'iron'), box(.12, .36, 0, .2, .44, 5.6, 'iron'), box(1.8, .36, 0, 1.88, .44, 5.6, 'iron'), box(.96, .4, 0, 1.04, .6, 5.6, 'iron')];
    return {w: 2, h: 1, solids: turn(s, v >= 4), dims: {seat: 7}}; },
  settle: (v) => { const s = [box(.04, .36, 5.6, .96, .64, 7, 'oak'), box(.04, .62, 7, .96, .67, 15, 'oak'), box(.08, .4, 0, .16, .6, 5.6, 'iron'), box(.84, .4, 0, .92, .6, 5.6, 'iron')];
    return {w: 1, h: 1, solids: turn(s, v >= 4), dims: {seat: 7}}; },
  lamp: () => ({w: 1, h: 1, solids: [box(.42, .42, 0, .58, .58, 3, 'iron'), cyl(.5, .5, .05, 3, 34, 'iron'), box(.4, .4, 34, .6, .6, 41, 'fire', {noLine: true}), cone(.5, .5, .16, .02, 41, 46, 'iron')]}),
  cargo: (v) => { const s = []; const k = v % 4;
    if (k === 0){ s.push(box(.05, .05, 0, .55, .55, 10, 'wood'), box(.5, .1, 0, .95, .5, 8, 'grey'), box(.12, .1, 10, .5, .48, 18, 'wood'), box(.1, .55, 0, .5, .95, 9, 'wood')); }
    else if (k === 1){ barrel(.27, .27, 0, .21, 14, s, 'wood'); barrel(.74, .25, 0, .21, 14, s, 'wood'); barrel(.26, .74, 0, .21, 14, s, 'wood'); keg(.74, .58, .94, 4.4, 4.2, s); }
    else if (k === 2){ sack(.28, .3, 0, .18, true, 'burlap', s); sack(.72, .28, 0, .18, true, 'sackcloth', s); sack(.3, .72, 0, .18, true, 'sackcloth', s); sack(.68, .74, 0, .15, false, 'burlap', s); }
    else { s.push(box(.06, .06, 0, .94, .94, 1.6, 'oak')); for (const [x, y, z, m] of [[.08, .1, 1.6, 'burlap'], [.52, .1, 1.6, 'sackcloth'], [.3, .16, 9, 'burlap']]){ s.push(box(x, y, z, x + .4, y + .76, z + 7.4, m));
      for (const q of [.2, .56]) s.push(box(x - .008, y + q, z - .1, x + .408, y + q + .05, z + 7.6, 'leather', {noLine: true})); } }
    return {w: 1, h: 1, solids: s}; },
  // a corner or gate tower on the town wall: round, crenellated, a cone of slate
  tower: (v, sd) => { const own = (v >> 3) - 1; v &= 7; const s = [], c = 1.5, R = 1.42, Ht = 66, m = own < 0 ? v % 2 ? 'dark' : 'stone' : ['lime', 'whitewash', 'basalt', 'flint'][own], tr = ['trimstone', 'trimstone', 'char', 'slate'][own];
    if (own >= 0){      /* (a walled city's, in its wall's stone, world growth 6: string courses, corbels under the top, a few stones worn or mended, ivy, damp or rime at its foot) */
      for (const z of [21, 45]) s.push(cyl(c, c, R + .05, z, z + 1.8, tr, NLT)); for (let k = 0; k < 16; k++){ const a = (k + .5)/16*Math.PI*2; s.push(box(c + Math.cos(a)*(R + .02) - .06, c + Math.sin(a)*(R + .02) - .06, Ht - 4, c + Math.cos(a)*(R + .02) + .06, c + Math.sin(a)*(R + .02) + .06, Ht, tr, NLT)); }
      for (let k = 0; k < 9; k++){ const a = -.5 + hh(k, sd, 3)*2.5, z = 8 + hh(k, sd, 4)*50; s.push(ell(c + Math.cos(a)*(R - .02), c + Math.sin(a)*(R - .02), z, .13, .13, 1.6, k % 3 ? tr : own > 1 ? 'grey' : 'rstone3', NLT)); }
      for (let k = 0; k < (own === 0 ? 22 : 9); k++){ const a = .25 + hh(k, sd, 5)*(own === 0 ? .8 : 1.6), z = own === 0 ? hh(k, sd, 6)**1.6*38 : 1 + hh(k, sd, 6)*4; s.push(ell(c + Math.cos(a)*(R + .02), c + Math.sin(a)*(R + .02), z, .16, .16, 2.4, own === 3 ? 'snow' : own === 2 ? 'soot' : k % 2 ? 'hedge' : 'moss', NLT)); } }
    s.push(cyl(c, c, R + .06, 0, 6, m), cyl(c, c, R, 6, Ht, m, {dots: ['soot', .004]}), cyl(c, c, R + .1, Ht, Ht + 4, m));
    for (let k = 0; k < 10; k++){ const a = (k + .5)/10*Math.PI*2; s.push(box(c + Math.cos(a)*(R - .02) - .14, c + Math.sin(a)*(R - .02) - .14, Ht + 4, c + Math.cos(a)*(R - .02) + .14, c + Math.sin(a)*(R - .02) + .14, Ht + 10, m)); }
    if (v < 2) s.push(cone(c, c, R - .1, .05, Ht + 2, Ht + 46, own === 1 ? 'tile' : 'slate'), cyl(c, c, .04, Ht + 46, Ht + 54, 'iron'));
    if (v === 2) s.push(box(2.3, 0, 0, 2.7, 1.2, 12, m), box(2.3, 1.8, 0, 2.7, 3, 12, m));      /* (iq-m5-379) the ward's gate towers: the low wall's run carried in to the round wall, flush both ends */
    for (const z of [22, 46]) s.push(box(c + .3, c + R - .05, z, c + .45, c + R + .02, z + 9, 'soot', {noLine: true}), box(c + R - .05, c + .1, z + 6, c + R + .02, c + .25, z + 15, 'soot', {noLine: true}));
    return {w: 3, h: 3, solids: s, perch: v < 2 ? [] : [[c - R, c + R, Ht + 10, c + R, c + R, Ht + 10]]}; },
  // a northern hold's wall tower (R8 N-RIV, the Rime Oath): a fellstone foot, a square body of dark pine logs laid
  // corner over corner, a fighting gallery of planks round its top under a steep pyramid of turf-and-shingle with a
  // carved finial, its arrow slits shuttered
  holdtower: (v) => { const s = [], c = 1.5, R = 1.25, H = 54;
    s.push(box(c - R - .1, c - R - .1, 0, c + R + .1, c + R + .1, 9, 'basalt', {dots: ['rime', .02]}));
    for (let z = 9, k = 0; z < H; z += 4, k++) s.push(box(c - R - (k % 2 ? .08 : 0), c - R - (k % 2 ? 0 : .08), z, c + R + (k % 2 ? .08 : 0), c + R + (k % 2 ? 0 : .08), z + 4, k % 3 ? 'bark' : 'pittimber'));
    s.push(box(c - R - .22, c - R - .22, H, c + R + .22, c + R + .22, H + 2, 'pittimber'));
    for (const [x, y] of [[c - R - .2, c - R - .2], [c + R + .1, c - R - .2], [c - R - .2, c + R + .1], [c + R + .1, c + R + .1]]) s.push(box(x, y, H + 2, x + .1, y + .1, H + 10, 'bark'));
    s.push(cone(c, c, R + .5, .06, H + 9, H + 40, v % 2 ? 'turf' : 'bark', {sides: 4}), cyl(c, c, .06, H + 40, H + 47, 'pittimber'));
    for (const z of [20, 36]) s.push(box(c + .25, c + R - .02, z, c + .45, c + R + .04, z + 8, 'soot', {noLine: true}), box(c + R - .02, c - .2, z + 4, c + R + .04, c, z + 12, 'soot', {noLine: true}));
    return {w: 3, h: 3, solids: s}; },
  // a lighthouse at the head of a great port's mole (3x3, view/citymap.js METRO): a round tapering tower of whitewashed
  // stone banded red, its door at the foot, a gallery with an iron rail, the lantern lit inside its iron frame, a slate
  // cap and a vane; taller than any wall tower, so it is seen from the whole harbour
  lighthouse: () => { const s = [], c = 1.5, H0 = 96, rAt = z => 1.18 - .36*(z - 5)/(H0 - 5);
    s.push(cyl(c, c, 1.42, 0, 5, 'stone'), cone(c, c, 1.18, .82, 5, H0, 'pale', {dots: ['soot', .003]}));
    for (const [z0, z1] of [[26, 36], [58, 68]]) s.push(cone(c, c, rAt(z0) + .03, rAt(z1) + .03, z0, z1, 'red', {noLine: true}));
    s.push(box(c - .22, c + .9, 0, c + .22, c + 1.21, 14, 'oak'));
    s.push(cyl(c, c, 1.04, H0, H0 + 3, 'stone'));
    for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2; s.push(rod([c + Math.cos(a)*.98, c + Math.sin(a)*.98, H0 + 3], [c + Math.cos(a)*.98, c + Math.sin(a)*.98, H0 + 8], .5, 'iron', {noLine: true})); }
    s.push(cyl(c, c, .58, H0 + 3, H0 + 16, 'fire', {noLine: true}));
    for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2; s.push(box(c + Math.cos(a)*.6 - .04, c + Math.sin(a)*.6 - .04, H0 + 3, c + Math.cos(a)*.6 + .04, c + Math.sin(a)*.6 + .04, H0 + 16, 'iron', {noLine: true})); }
    s.push(cone(c, c, .74, .06, H0 + 16, H0 + 28, 'slate'), cyl(c, c, .04, H0 + 28, H0 + 34, 'iron'));
    return {w: 3, h: 3, solids: s}; },
  windmill: (v) => { const s = [], c = 1.5;
    s.push(cone(c, c, 1.15, .82, 0, 56, v % 2 ? 'plaster' : 'stone'), cone(c, c, .95, .3, 55, 70, 'thatch'), box(c + .3, c + .7, 0, c + .7, c + 1.16, 18, 'oak'));
    const hub = [c + .62, c + .62, 60], r2 = Math.SQRT1_2; s.push(rod([c + .2, c + .2, 60], hub, 2.4, 'oak'));
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + .35 + v*.2, dx = Math.cos(a), dz = Math.sin(a), A = 42, u = [dx*r2, -dx*r2, dz], vv = [-dz*r2, dz*r2, dx], w = [r2, r2, 0];
      s.push(rod(hub, [hub[0] + u[0]*A/K, hub[1] + u[1]*A/K, hub[2] + u[2]*A], 1, 'oak'));
      const at = 24, ctr = [hub[0] + (u[0]*at + vv[0]*5)/K + .04, hub[1] + (u[1]*at + vv[1]*5)/K + .04, hub[2] + u[2]*at + vv[2]*5];
      s.push(obox(ctr, u, vv, w, 15, 5, .5, 'canvas')); }
    return {w: 3, h: 3, solids: s}; },
  // inside: a baker's oven, a bread rack, a dress form, bolts of cloth, a spa's pool
  oven: () => ({w: 1, h: 1, solids: [box(.05, .05, 0, .95, .95, 8, 'brick'), ell(.5, .5, 8, .44, .44, 13, 'brick', {cut: [box(0, 0, -20, 1, 1, 8, 'brick')]}), box(.38, .9, 8, .62, .96, 15, 'fire', {noShadow: true}), cyl(.3, .3, .1, 14, 30, 'brick')]}),
  breadrack: () => { const s = []; for (const x of [.1, .9]) s.push(box(x - .05, .3, 0, x + .05, .7, 26, 'oak')); for (const z of [6, 14, 22]){ s.push(box(.08, .32, z, .92, .68, z + 1.4, 'wood'));
      for (let k = 0; k < 4; k++) s.push(ell(.2 + k*.2, .5, z + 3.4, .08, .13, 2.2, 'bread')); } return {w: 1, h: 1, solids: s}; },
  dressform: (v) => ({w: 1, h: 1, solids: [cyl(.5, .5, .2, 0, 1.5, 'oak'), cyl(.5, .5, .04, 1.5, 14, 'oak'), cone(.5, .5, .24, .16, 13, 24, ['red', 'blue', 'purple', 'green', 'ochre'][v % 5]), ell(.5, .5, 26, .17, .12, 4, ['red', 'blue', 'purple', 'green', 'ochre'][v % 5]), cyl(.5, .5, .05, 28, 31, 'oak')]}),
  // (iq-m5-195: the board's top at a person's belt, 10 px of a 25 px person, src/world/rules.js TABLE_TOP; was 11)
  clothtable: (v) => { const T = 10, s = [box(.06, .2, T - 2, .94, .8, T, 'oak')]; for (const x of [.12, .88]) for (const y of [.26, .74]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, T - 2, 'oak'));
    ['red', 'blue', 'ochre', 'green', 'purple', 'cream'].slice(0, 4).forEach((m, k) => s.push(rod([.18 + k*.2, .26, T + 3], [.18 + k*.2, .74, T + 3], 3, m))); s.push(rod([.3, .3, T + 8.5], [.3, .7, T + 8.5], 3, 'cream'), rod([.62, .3, T + 8.5], [.62, .7, T + 8.5], 3, 'red'));
    return {w: 1, h: 1, solids: s, dims: {top: T}}; },
  spapool: (v) => { const s = [box(0, 0, 0, 2, 2, 4, 'pale', {cut: [box(.25, .25, 1.5, 1.75, 1.75, 20, 'pale')]}), box(.25, .25, 0, 1.75, 1.75, 3, 'water', {noShadow: true, noLine: true})];
    return {w: 2, h: 2, solids: s, chim: [[1, 1, 4, 2]]}; },
  hotspring: () => { const s = [cyl(1, 1, .95, 0, 3, 'dark', {cut: [cyl(1, 1, .8, 1.5, 20, 'dark')]}), cyl(1, 1, .82, 0, 2.4, 'water', {noShadow: true, noLine: true})]; for (let k = 0; k < 7; k++){ const a = k/7*Math.PI*2; s.push(sph(1 + Math.cos(a)*.98, 1 + Math.sin(a)*.98, 2.5, 3.2 + (k % 3), 'dark')); }
    return {w: 2, h: 2, solids: s, chim: [[.8, 1, 3, 2], [1.25, 1.1, 3, 2]]}; },
  // a column: a spa's marble (v even), a crypt's dark stone with a worn capital (v odd: the dungeons' first 3D piece)
  // (v 3: a frost vault's column, its cold blue-grey stone rimed, snow on the capital and icicles under it; the art pass of
  // 11 Dec: the vaults stood the crypt's warm stone)
  column: (v) => v === 3 ? {w: 1, h: 1, solids: [box(.18, .18, 0, .82, .82, 5, 'slag'), cyl(.5, .5, .24, 5, 52, 'bluetile', {dots: ['ice', .12]}), box(.2, .2, 52, .8, .8, 55, 'slag'), box(.14, .14, 55, .86, .86, 58, 'bluetile'),
      box(.14, .14, 58, .86, .86, 60, 'ice', {noLine: true}), ...[[.24, .3], [.7, .22], [.5, .78], [.8, .62]].map(([x, y], k) => cone(x, y, 0, .035, 55 - 5 - k % 2*3, 55, 'ice', {noLine: true, noShadow: true})), cyl(.5, .5, .3, 0, 3, 'ice', {noLine: true, noShadow: true})]}
    : v % 2 ? {w: 1, h: 1, solids: [box(.18, .18, 0, .82, .82, 5, 'dark'), cyl(.5, .5, .24, 5, 52, 'stone', {dots: ['dark', .08]}), box(.2, .2, 52, .8, .8, 55, 'dark'), box(.14, .14, 55, .86, .86, 58, 'stone')]}
    : {w: 1, h: 1, solids: [box(.2, .2, 0, .8, .8, 4, 'pale'), cyl(.5, .5, .22, 4, 50, 'marble'), box(.18, .18, 50, .82, .82, 55, 'pale')]},
  strongbox: () => ({w: 1, h: 1, solids: [box(.2, .25, 0, .8, .75, 10, 'iron'), box(.18, .23, 10, .82, .77, 12, 'dark'), box(.46, .74, 4, .54, .78, 8, 'gold')]}),
  // the signatures' furniture (iq-m5-042): the night fish market's iced slabs (a trestle, a tray of crushed ice and the
  // catch laid on it, a crate at its foot), the eel weirs' wicker traps (two tapering baskets on their sides and a coil
  // of net), a weir across a channel (oak stakes, wattle hurdles between them, a lantern on the middle stake), and the
  // archive's cabinet of curiosities (an oak cabinet with a cornice and three shelves, the curios on them by how many the
  // guild has: v's low bits)
  fishslab: (v) => { const s = []; for (const x of [.14, .86]) for (const y of [.26, .74]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, 11, 'oak'));
    s.push(box(.08, .2, 11, .92, .8, 13, 'wood'), box(.12, .24, 13, .88, .76, 15, 'snow', {dots: ['water', .12]}));
    /* (looks 3 to 5, iq-m5-436, so a market's rows are never one tray over and over: flatfish overlapping with a knife
       beside them, crabs, and eels coiled in two tubs) */
    if (v === 3) for (let k = 0; k < 5; k++) s.push(ell(.24 + k*.13, .42 + (k % 2)*.17, 15.6 + k*.12, .11, .13, .9, k % 2 ? 'sand' : 'wood', {noLine: true}), ell(.24 + k*.13, .28 + (k % 2)*.46, 15.6, .04, .04, .7, 'fish', {noLine: true}));
    else if (v === 4) for (const [x, y] of [[.24, .38], [.5, .36], [.76, .4], [.36, .62], [.64, .63]]) s.push(ell(x, y, 16.2, .08, .06, 1.7, 'red'), ell(x - .08, y + .07, 15.8, .035, .03, .9, 'red', {noLine: true}), ell(x + .08, y + .07, 15.8, .035, .03, .9, 'red', {noLine: true}));
    else if (v === 5) for (const x of [.3, .7]){ s.push(cyl(x, .5, .17, 15, 17.4, 'wood'), cyl(x, .5, .13, 17.4, 17.6, 'soot', {noLine: true})); for (let k = 0; k < 5; k++){ const q = k*1.3 + x; s.push(ell(x + Math.cos(q)*.06, .5 + Math.sin(q)*.06, 17.9, .06, .035, .6, k % 2 ? 'fish' : 'slate', {noLine: true})); } }
    else { const n = 3 + v % 3; for (let k = 0; k < n; k++){ const x = .22 + k*(.56/(n - 1)); s.push(ell(x, .5 + (k % 2 ? .09 : -.09), 16, .06, .2, 1.5, k % 4 === 3 ? 'red' : 'fish', {noLine: true})); } }
    s.push(box(.06, .82, 0, .34, .98, 7, 'wood'), box(.1, .85, 7, .3, .95, 8, 'fish', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // an eel trap: a long wicker cone on its side, its willow ribs over a dark hollow, a black mouth at the wide end, a
  // coil of net beside the pair (built as a cage, not a lump: ribs and a mouth, so it never reads as a loaf)
  eeltrap: (v) => { const s = [];
    for (const [y, z, R] of [[.32, 5, 4.2], [.7, 4.4, 3.8]]){
      s.push(rod([.14, y, z], [.86, y, z - 1.2], R*.62, 'soot', {noLine: true}));      // the hollow seen between the ribs
      for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2, dy = Math.cos(a)*R/19.6, dz = Math.sin(a)*R; s.push(rod([.12, y + dy, z + dz], [.9, y + dy*.25, z - 1.2 + dz*.25], .8, 'wood', {noLine: true})); }
      for (const t of [.06, .4, .7]){ const x = .12 + t*.78, rr = R*(1 - t*.75), zc = z - t*1.2, P = k => { const a = k/8*Math.PI*2; return [x, y + Math.cos(a)*rr/19.6, zc + Math.sin(a)*rr]; };
        for (let k = 0; k < 8; k++) s.push(rod(P(k), P(k + 1), .9, 'straw', {noLine: true})); }      // the hoops
      s.push(ell(.11, y, z, .015, R*.8/19.6, R*.8, 'black', {noLine: true})); }      // the mouth
    s.push(ell(.3, .92, 1.2, .16, .06, 1.2, 'rope', {noLine: true}), ell(.3, .92, 2.4, .12, .05, .9, 'rope', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  weir: (v) => { const s = []; for (const x of [.08, .5, .92]) s.push(box(x - .04, .46, -6, x + .04, .54, 14, 'oak'));
    s.push(box(.08, .47, -4, .92, .53, 8, 'straw', {noLine: true}), box(.08, .45, 8, .92, .55, 9, 'oak', {noLine: true}));
    s.push(box(.46, .44, 14, .54, .56, 17, 'fire', {noLine: true}), box(.45, .43, 17, .55, .57, 18, 'iron'));
    return {w: 1, h: 1, solids: s}; },
  /* a town's bridge (round 6, the user: "bridges in towns ... the World Builder makes sure they look right"), built a
     cell at a time along each side of the deck so the people crossing walk between its parapets: look bits i (0-3, the
     cell along the span), n (4-7, the span in cells), ax (8: 0 the deck runs along y, 1 along x), far (9: the side away
     from the eye, a parapet only), mat (10-11: 0 dressed stone, 1 timber, 2 dark stone, 3 pale stone). The near side
     hangs its face down to the water: the arches cut out of it (one for a short span, two or three for a long one, on
     cutwater piers), the vault's dark under each, the first and last cells a pier at the bank with a capped newel. The
     parapet stands at a man's hip, its coping a little proud; a timber footbridge has posts, a rail and trestle legs */
  bridgewall: (v) => { const i = v & 15, n = Math.max(1, (v >> 4) & 15), ax = (v >> 8) & 1, far = (v >> 9) & 1, mat = (v >> 10) & 3, s = [], D = 18;
    const m = ['stone', 'oak', 'dark', 'pale'][mat], end0 = i === 0, end1 = i === n - 1, P = (x, y, z) => ax ? [y, x, z] : [x, y, z];
    const B = (x0, y0, z0, x1, y1, z1, mm, o) => ax ? box(y0, x0, z0, y1, x1, z1, mm, o) : box(x0, y0, z0, x1, y1, z1, mm, o);
    if (mat === 1){ // a timber footbridge: a post at each end of the cell, the rail, the stringer along the deck's edge
      for (const y of [.12, .88]) if (y < .5 ? true : end1) s.push(B(.4, y - .06, 0, .56, y + .06, 16, 'oak'));
      s.push(B(.42, 0, 12.5, .54, 1, 15, 'wood'), B(.44, 0, 6, .52, 1, 7.6, 'wood', {noLine: true}));
      if (!far){ s.push(B(.3, 0, -4, .62, 1, 0, 'oak'));      // the stringer
        if (n > 1 && i % 2 === 1 || n === 1) s.push(B(.36, .44, -D, .5, .56, -4, 'oak'), B(.36, .1, -D + 2, .5, .9, -D + 4, 'wood', {noLine: true}));      // a trestle leg and its brace
        s.push(B(.62, 0, -D, .64, 1, -D + 1, 'dwater', {noShadow: true, noLine: true})); }
      return {w: 1, h: 1, solids: s}; }
    // stone: the parapet with its coping
    const pz = 13, cap = {noLine: false};
    s.push(B(.16, 0, 0, .84, 1, pz, m), B(.1, 0, pz, .9, 1, pz + 2.4, m === 'dark' ? 'stone' : 'pale', cap));
    if (end0 || end1){ const y0 = end0 ? 0 : .64, y1 = end0 ? .36 : 1; s.push(B(.08, y0, 0, .92, y1, pz + 5, m), B(.04, y0 - .02, pz + 5, .96, y1 + .02, pz + 7, m === 'dark' ? 'stone' : 'pale'));
      const yc = (y0 + y1)/2; s.push(ax ? sph(yc, .5, pz + 9.4, 2.6, m === 'dark' ? 'stone' : 'pale') : sph(.5, yc, pz + 9.4, 2.6, m === 'dark' ? 'stone' : 'pale')); }
    if (far) return {w: 1, h: 1, solids: s};
    // the face down to the water, the arches cut from it
    const k = n <= 3 ? 1 : n <= 6 ? 2 : 3, pier = .62, abut = .32, a = (n - 2*abut - (k - 1)*pier)/k, cuts = [];
    for (let j = 0; j < k; j++){ const c = abut + a/2 + j*(a + pier), hw = a/2*K, sg = D - 4, Rr = (hw*hw + sg*sg)/(2*sg), zc = -4 - Rr;
      if (c + a/2 < i - .05 || c - a/2 > i + 1.05) continue;
      const yc = c - i; cuts.push(rod(P(-.2, yc, zc), P(1.2, yc, zc), Rr, 'soot'));
      // the vault's dark under the arch (seen through it), and the cutwater's point at the pier
      s.push(B(.18, Math.max(0, yc - a/2), -D, .2, Math.min(1, yc + a/2), -3, 'soot', {noShadow: true, noLine: true}));
      if (j < k - 1){ const py = c + a/2 + pier/2 - i; if (py > -.3 && py < 1.3) s.push(obox(P(.84, py, -D/2 - 1), [.707, .707, 0], [-.707, .707, 0], [0, 0, 1], 4.4, 4.4, D/2 - 1, m)); } }
    s.push(B(.16, 0, -D, .84, 1, 0, m, cuts.length ? {cut: cuts} : null));
    // a string course along the face at the deck's level
    s.push(B(.84, 0, -2.2, .9, 1, 0, m === 'dark' ? 'stone' : 'pale', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  /* the district buildings' things outside (round 6, the new districts): Cinderhold's bellfoundry shows a new bell hung
     in a timber frame, Hrimgard's tannery its hides stretched on frames to dry */
  bellframe: (v) => { const s = [], m = v % 2 ? 'bronze' : 'gold';
    for (const x of [.14, .86]){ s.push(box(x - .06, .4, 0, x + .06, .6, 40, 'oak'), rod([x, .2, 0], [x, .45, 26], 1.1, 'oak', {noLine: true}), rod([x, .8, 0], [x, .55, 26], 1.1, 'oak', {noLine: true})); }
    s.push(box(.04, .38, 40, .96, .62, 44, 'oak'), box(.46, .46, 33, .54, .54, 40, 'iron'));
    s.push(cone(.5, .5, .4, .26, 11, 18, m), cone(.5, .5, .26, .2, 18, 27, m), sph(.5, .5, 27, 3.9, m), cyl(.5, .5, .42, 10, 12, m), ell(.5, .5, 11, .06, .06, 2.4, 'iron'));      // a bell's flared lip, waist and shoulder
    s.push(box(.1, .2, 0, .9, .8, 2, 'stone', {noLine: true}));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // the glassworks' cone (a bottle kiln): a brick cone over the furnace, banded with iron, its stoke hole glowing, smoke
  // from its mouth; twice a man's height and more
  /* the new districts' own structures (round 6, iq-m5-049b: "make each one unmistakable at a glance"). The glassworks'
     cone: a great brick bottle kiln on a stone plinth, three arched furnace mouths glowing at its foot, iron bands, smoke
     from its mouth, well over the roofs round it */
  kiln: (v) => { const s = [], c = 1.5, m = v % 2 ? 'clay' : 'brick', Hk = 84;
    s.push(prismN(c, c, 1.46, 0, 10, 'stone', 8), cone(c, c, 1.34, .46, 10, Hk, m), cyl(c, c, .5, Hk, Hk + 4, 'soot'), cyl(c, c, .54, Hk - 1, Hk + 1, 'iron', {noLine: true}));
    for (const z of [24, 42, 60]) { const r = 1.34 - (z - 10)/(Hk - 10)*.88 + .03; s.push(cone(c, c, r, r - .02, z, z + 1.8, 'iron', {noLine: true})); }
    for (const [ax, ay] of [[1, 0], [0, 1], [.707, .707]]){ const cx = c + ax*1.36, cy = c + ay*1.36;      // the furnace mouths, on the sides the street sees
      s.push(box(cx - .2 - ay*.1, cy - .2 - ax*.1, 0, cx + .2 + ay*.1, cy + .2 + ax*.1, 8, 'soot', {noLine: true}), box(cx - .13, cy - .13, 1, cx + .13, cy + .13, 6, 'fire', {noLine: true, noShadow: true})); }
    return {w: 3, h: 3, solids: s, chim: [[c, c, Hk + 4, 1]]}; },
  /* the bellfoundry's casting pit: a kerb of dressed stone round a sunken pit, the loam mould of a great bell standing in
     it, the molten bronze running down its channel from the crucible on its tripod */
  castpit: (v) => { const s = [];
    for (const [x0, y0, x1, y1] of [[.05, .05, 1.95, .35], [.05, 1.65, 1.95, 1.95], [.05, .35, .35, 1.65], [1.65, .35, 1.95, 1.65]]) s.push(box(x0, y0, -10, x1, y1, 3, 'stone'));
    s.push(box(.35, .35, -12, 1.65, 1.65, -10, 'soot', {noLine: true}), cone(1, 1, .58, .22, -10, 12, 'clay'), sph(1, 1, 12, 4.2, 'clay'), cyl(1, 1, .6, -10, -6, 'earth', {noLine: true}));
    s.push(box(1.1, .15, 3, 1.9, .3, 3.8, 'fire', {noLine: true, noShadow: true}));      // the channel of molten bronze along the kerb
    for (const a of [0, 2.1, 4.2]) s.push(rod([1.6 + Math.cos(a)*.18, .3 + Math.sin(a)*.12, 3], [1.6, .3, 15], .7, 'iron', {noLine: true}));
    s.push(cone(1.6, .3, .1, .16, 12, 19, 'iron'), cyl(1.6, .3, .13, 18.6, 19.4, 'fire', {noLine: true}));
    return {w: 2, h: 2, solids: s}; },
  /* a foundry's tall brick chimney: square, tapering a little, a cap of stone, smoke from its top */
  stack: (v) => { const s = [], H = 104; s.push(box(.12, .12, 0, .88, .88, 8, 'stone'), box(.18, .18, 8, .82, .82, H - 6, v % 2 ? 'clay' : 'brick'), box(.14, .14, H - 6, .86, .86, H - 2, 'stone'), box(.22, .22, H - 2, .78, .78, H, 'soot', {noLine: true}));
    for (const z of [34, 64]) s.push(box(.17, .17, z, .83, .83, z + 2, 'iron', {noLine: true}));
    return {w: 1, h: 1, solids: s, chim: [[.5, .5, H, 1]]}; },
  /* the assay house's strongroom tower: square dressed stone, battlements, arrow-slit windows, an iron-bound door */
  strongtower: (v) => { const s = [], m = v % 2 ? 'dark' : 'stone', H = 76;
    s.push(box(.1, .1, 0, 1.9, 1.9, H, m), box(.04, .04, H, 1.96, 1.96, H + 3, m));
    for (let k = 0; k < 4; k++){ const t = .1 + k*.5; s.push(box(t, 1.78, H + 3, t + .3, 1.96, H + 10, m), box(1.78, t, H + 3, 1.96, t + .3, H + 10, m), box(t, .04, H + 3, t + .3, .22, H + 10, m), box(.04, t, H + 3, .22, t + .3, H + 10, m)); }
    for (const z of [26, 50]) for (const t of [.7, 1.3]){ s.push(box(t - .05, 1.89, z, t + .05, 1.92, z + 10, 'soot', {noLine: true}), box(1.89, t - .05, z, 1.92, t + .05, z + 10, 'soot', {noLine: true})); }
    s.push(box(.7, 1.89, 0, 1.3, 1.93, 27, 'oak'), box(.68, 1.92, 8, 1.32, 1.95, 9.4, 'iron', {noLine: true}), box(.68, 1.92, 18, 1.32, 1.95, 19.4, 'iron', {noLine: true}));
    return {w: 2, h: 2, solids: s}; },
  /* the chandler's yard under its awning: an anchor, oars, a coil of hawser, a barrel of tar, lanterns for sale */
  shipgoods: (v) => { const s = [], [m1, m2] = [['blue', 'cream'], ['red', 'cream']][v % 2];
    for (const [x, y] of [[.1, .1], [2.9, .1], [.1, 1.9], [2.9, 1.9]]) s.push(box(x - .05, y - .05, 0, x + .05, y + .05, 38, 'oak'));
    awning(0, .05, 3, 1.95, 44, 36, m1, m2, s);
    // the anchor: shank, stock, arms and flukes
    // a great anchor stood up at the front of the yard, as tall as a man, so it reads from the street
    s.push(rod([1.1, 1.72, 2], [1.18, 1.76, 31], 2.6, 'iron'), rod([.84, 1.75, 27], [1.48, 1.75, 27], 1.9, 'oak'), cyl(1.18, 1.76, .1, 31, 34, 'iron', {noLine: true}));
    s.push(rod([.62, 1.74, 12], [.82, 1.74, 3], 2.2, 'iron'), rod([.82, 1.74, 3], [1.1, 1.72, 2], 2.4, 'iron'), rod([1.1, 1.72, 2], [1.4, 1.74, 3], 2.4, 'iron'), rod([1.4, 1.74, 3], [1.6, 1.74, 12], 2.2, 'iron'));
    s.push(box(.54, 1.68, 9, .7, 1.8, 15, 'iron'), box(1.52, 1.68, 9, 1.68, 1.8, 15, 'iron'));      // its flukes
    for (let k = 0; k < 3; k++) s.push(rod([2.55 + k*.12, 1.62, 0], [2.4 + k*.12, 1.8, 36], 1.1, 'oak', {noLine: true}), box(2.5 + k*.12, 1.58, 1, 2.6 + k*.12, 1.7, 11, 'pale', {noLine: true}));      // oars leant on the front post, blades down
    s.push(ell(1.9, 1.1, 2, .46, .42, 2.2, 'rope'), ell(1.9, 1.1, 5.6, .4, .36, 2, 'rope'), ell(1.9, 1.1, 8.8, .32, .28, 1.7, 'rope'), ell(1.9, 1.1, 11.2, .2, .18, 1.2, 'rope'));
    barrel(2.35, .55, 0, .3, 14, s, 'oak'); s.push(cyl(2.35, .55, .25, 14, 14.6, 'soot', {noLine: true}));
    for (const x of [.8, 1.6, 2.4]) s.push(rod([x, 1.88, 36], [x, 1.88, 31], .3, 'iron', {noLine: true}), box(x - .07, 1.81, 25, x + .07, 1.95, 31, 'iron'), box(x - .04, 1.84, 26, x + .04, 1.92, 30, 'fire', {noLine: true}));
    return {w: 3, h: 2, solids: s, dims: {clear: 36 - 4.6}}; },
  /* the ropewalk, built a bay at a time down its length (look 0 a bay, 1 the head with its spinning wheel and hooks, 2
     the far end with the coils of finished rope): a low roof on posts open at the sides, the strands of hemp stretched
     along it at a man's waist, carried on T-stakes */
  ropebay: (v) => { const k = v & 3, s = [], post = (v >> 2) & 1, H0 = 25, H1 = 33;
    if (post || k){ for (const y of [.12, 2.88]) s.push(box(.42, y - .06, 0, .58, y + .06, H0, 'oak')); }
    s.push(gable(-.01, -.12, 1.01, 3.12, H0, H1, 'x', v & 16 ? 'thatch' : 'wood'), box(-.01, 1.47, H1 - 1, 1.01, 1.53, H1 + .5, 'oak', {noLine: true}));
    // the strands run along the open front of the bays, where they are worked and where the street sees them
    for (const y of [2.22, 2.5, 2.78]) s.push(rod([0, y, 12], [1, y, 12.3], 1.1, 'rope'));
    if (!k && post) s.push(box(.46, 2.46, 0, .54, 2.54, 11, 'oak'), box(.44, 2.08, 10.2, .56, 2.92, 11.4, 'oak'));      // a T-stake carrying the strands
    if (k === 1){ s.push(box(.08, 1.9, 0, .26, 3.0, 22, 'oak'), rod([.28, 2.5, 13], [.56, 2.5, 13], 1.2, 'oak'));      // the head: its frame, the spinning wheel on its axle
      for (let a = 0; a < 6.28; a += .52) s.push(rod([.62, 2.5 + Math.cos(a)*.36, 13 + Math.sin(a)*7], [.62, 2.5 + Math.cos(a + .52)*.36, 13 + Math.sin(a + .52)*7], .8, 'wood', {noLine: true}));
      for (let a = 0; a < 6.28; a += 1.05) s.push(rod([.62, 2.5, 13], [.62, 2.5 + Math.cos(a)*.34, 13 + Math.sin(a)*6.6], .45, 'oak', {noLine: true})); }
    if (k === 2) for (const [y, n] of [[.6, 3], [2.4, 3]]) for (let i = 0; i < n; i++) s.push(ell(.5, y, 1.6 + i*3, .34 - i*.04, .3 - i*.04, 1.6, 'rope'));      // coils of finished rope
    return {w: 1, h: 3, solids: s}; },
  /* a great ship's anchor stood on its crown as the chandler's sign (iq-m5-049b): iron shank, oak stock, curved arms
     ending in broad flukes, the ring at its head; look 0 broadside along x, turned from 4 */
  anchor: (v) => { const s = [], a = 'iron';
    s.push(box(.2, .32, 0, .8, .68, 2.5, 'stone'));      // a dressed stone it stands on
    s.push(rod([.5, .5, 3], [.5, .5, 45], 2, a), rod([.5, .06, 38], [.5, .94, 38], 2.3, 'oak'), cyl(.5, .06, .05, 36.5, 39.5, a, {noLine: true}), cyl(.5, .94, .05, 36.5, 39.5, a, {noLine: true}));      // the shank and its oak stock across it
    for (let k = 0; k < 8; k++){ const t0 = k/8*6.283, t1 = (k + 1)/8*6.283; s.push(rod([.5 + Math.sin(t0)*.08, .5, 48 + Math.cos(t0)*3], [.5 + Math.sin(t1)*.08, .5, 48 + Math.cos(t1)*3], .9, a, {noLine: true})); }      // the ring
    const N = 7; for (let k = 0; k < N; k++) for (const sg of [-1, 1]){ const t0 = k/N*1.3, t1 = (k + 1)/N*1.3;      // the arms, one sweep of a circle from the crown
      s.push(rod([.5 + sg*Math.sin(t0)*.44, .5, 21 - Math.cos(t0)*18], [.5 + sg*Math.sin(t1)*.44, .5, 21 - Math.cos(t1)*18], 2.2, a)); }
    for (const sg of [-1, 1]){ const x = .5 + sg*.43; s.push(box(x - .06, .41, 12, x + .06, .59, 20, a), cone(x + sg*.01, .5, .07, .01, 20, 25, a, {noLine: true})); }      // the flukes and their bills
    return {w: 1, h: 1, solids: s}; },
  /* the tannery's vats: two great tubs of oak, hooped in iron, full of dark tan liquor, a paddle across one */
  tanvat: (v) => { const s = [];
    for (const x of [.5, 1.5]){ s.push(cone(x, .5, .42, .46, 0, 14, 'oak', {cut: [cyl(x, .5, .38, 12, 30, 'oak')]}), cyl(x, .5, .4, 0, 12.4, v % 2 ? 'leather' : 'bark', {noShadow: true, noLine: true}));
      for (const z of [3, 10]) s.push(cyl(x, .5, .465, z, z + 1.2, 'iron', {noLine: true})); }
    s.push(rod([1.1, .2, 15], [1.95, .75, 13], .6, 'oak', {noLine: true}), box(1.82, .62, 12, 1.98, .82, 13, 'oak', {noLine: true}));
    return {w: 2, h: 1, solids: s}; },
  /* the mead hall's fire pit before its door: a ring of stones, split logs burning, embers */
  firepit: (v) => { const s = [];
    for (let k = 0; k < 8; k++){ const a = k/8*6.283; s.push(ell(.5 + Math.cos(a)*.38, .5 + Math.sin(a)*.38, 1.6, .1, .1, 2, 'stone', {noLine: true})); }
    s.push(cyl(.5, .5, .3, 0, 1, 'soot', {noLine: true}), rod([.28, .4, 2], [.72, .62, 3.2], 1.3, 'char'), rod([.3, .66, 3], [.7, .36, 2], 1.3, 'char'), cone(.5, .5, .18, .02, 2, 13, 'fire', {noShadow: true, noLine: true}), cone(.46, .54, .1, .01, 3, 9, 'ember', {noShadow: true, noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  hiderack: (v) => { const s = [], H = ['leather', 'bay', 'cream', 'chestnut'];
    for (const x of [.08, .92]) s.push(box(x - .04, .46, 0, x + .04, .54, 30, 'oak'));
    s.push(box(.04, .47, 28, .96, .53, 30.5, 'oak'), box(.04, .47, 3, .96, .53, 5, 'oak', {noLine: true}));
    for (let k = 0; k < 2; k++){ const x0 = .14 + k*.38, m = H[(v + k) % 4]; s.push(box(x0, .49, 7, x0 + .32, .51, 26, m)); for (const zz of [8, 25]) for (const xx of [x0 + .02, x0 + .3]) s.push(rod([xx, .5, zz], [xx + (xx < x0 + .1 ? -.02 : .02), .5, zz + (zz < 10 ? -3 : 3)], .4, 'rope', {noLine: true})); }
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  curio_cabinet: (v) => { const s = [], n = Math.min(12, v & 31);
    s.push(box(.1, .26, 0, .9, .6, 3, 'oak'), box(.12, .26, 3, .88, .36, 36, 'oak'), box(.1, .26, 3, .16, .6, 36, 'oak'), box(.84, .26, 3, .9, .6, 36, 'oak'), box(.06, .22, 36, .94, .64, 39, 'oak'), box(.06, .62, 36.5, .94, .65, 38, 'gold', {noLine: true}), cyl(.24, .44, .04, 39, 43, 'cream', {noLine: true}), box(.22, .42, 43, .26, .46, 45.5, 'fire', {noLine: true}));      // a gilt beading along the cornice's front; a candle on top that lights the shelves a gilt beading along the cornice's front
    const shelves = [3, 13, 23]; for (const z of shelves.slice(1)) s.push(box(.16, .36, z - 1, .84, .58, z, 'wood', {noLine: true}));      // open to the front (+y), its back to the wall
    const MATS = ['gold', 'red', 'blue', 'green', 'purple', 'fish', 'pale', 'ochre', 'bronze', 'snow', 'clay', 'iron'];
    for (let k = 0; k < n; k++){ const sh = shelves[Math.floor(k/4)], x = .24 + (k % 4)*.17, m = MATS[(k*5 + 3) % MATS.length];
      s.push(k % 3 === 0 ? sph(x, .47, sh + 2.6, 2.4, m, {noLine: true}) : k % 3 === 1 ? box(x - .05, .43, sh, x + .05, .51, sh + 5.5, m, {noLine: true}) : ell(x, .47, sh + 1.8, .06, .05, 1.8, m, {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // the places' own scenes (iq-m5-043): a pit prop in the deep seam's gallery (a stout post, its cap reaching out over the
  // gallery, a wedge driven under it and a lantern on its hook; look 1 a pick leant on it, look 2 a bucket and a coil
  // of rope), the hunt lodge's game pole (a timber frame with pelts and the day's hares hung on it), the tiltyard's tilt
  // barrier (a run of planked barrier under a painted cloth, red or gold by look), its stands (three tiers of benches
  // under a striped canopy), the heralds' great board of champions (sixteen name plates in two columns under a little
  // roof, a gilt crown on top), and the deep seam's headframe (four raking legs of timber, braces, the winding wheel
  // high on its axle, the rope down the shaft); all built to face +y and turned by the placer
  pitprop: (v) => { const k = v % 3, s = [box(.36, .16, 0, .64, .44, 37, 'oak'), box(.32, .12, 0, .68, .48, 3, 'stone', {noLine: true}), box(.28, .1, 34, .72, .58, 39, 'oak'), obox([.5, .5, 33.5], [1, 0, 0], [0, .8, .6], [0, -.6, .8], 4, 1.6, 1.2, 'wood')];
    s.push(rod([.5, .44, 26], [.5, .52, 26], .5, 'iron', {noLine: true}), box(.44, .48, 18, .56, .6, 25, 'iron'), box(.46, .5, 19, .54, .58, 24, 'fire', {noLine: true}), cone(.5, .54, .07, .02, 25, 27, 'iron', {noLine: true}));
    if (k === 1) s.push(rod([.7, .44, 0], [.64, .46, 24], 1, 'oak'), obox([.64, .52, 24], [0, 1, 0], [1, 0, 0], [0, 0, 1], .16*K, 1, 1.4, 'steel'));
    if (k === 2) s.push(cone(.76, .66, .1, .13, 0, 7, 'wood', {cut: [cyl(.76, .66, .09, 2, 12, 'wood')]}), cyl(.76, .66, .1, 0, 5, 'dwater', {noShadow: true, noLine: true}), ell(.22, .68, 1.4, .14, .1, 1.4, 'rope', {noLine: true}), ell(.22, .68, 2.8, .1, .08, 1.1, 'rope', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  gamepole: (v) => { const s = [box(.1, .44, 0, .2, .56, 38, 'oak'), box(.8, .44, 0, .9, .56, 38, 'oak'), rod([.06, .5, 36], [.94, .5, 36], 1.6, 'oak'), rod([.15, .5, 26], [.3, .5, 36], .8, 'oak', {noLine: true}), rod([.85, .5, 26], [.7, .5, 36], .8, 'oak', {noLine: true})];
    const pelt = (x, m) => s.push(box(x - .1, .52, 14, x + .1, .56, 35, m), ell(x, .55, 13, .1, .03, 2.4, m, {noLine: true}));
    pelt(.34, v % 2 ? 'snow' : 'leather'); pelt(.56, 'bay');
    for (const x of [.72]) s.push(rod([x, .52, 35], [x, .52, 30], .4, 'rope', {noLine: true}), ell(x, .53, 24, .045, .045, 6, 'grey'), ell(x, .53, 17.5, .025, .03, 2, 'grey', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  tiltrail: (v) => { const m = v % 2 ? 'gold' : 'red', s = [box(0, .44, 0, 1, .56, 15, 'oak'), box(0, .42, 15, 1, .58, 17, 'wood'), box(-.01, .41, 4, 1.01, .59, 13, m, {noLine: true})];
    for (const x of [.25, .75]) s.push(box(x - .02, .405, 4, x + .02, .595, 13, m === 'red' ? 'gold' : 'red', {noLine: true}));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  stand: (v) => { const s = [], [m1, m2] = [['red', 'cream'], ['blue', 'cream'], ['green', 'gold'], ['purple', 'gold']][v % 4];
    for (const [y0, y1, z] of [[1.3, 1.95, 7], [.7, 1.3, 14], [.1, .7, 21]]){ s.push(box(.02, y0, 0, 2.98, y1, z - 2, 'oak'), box(0, y0 + .08, z - 2, 3, y1, z, 'wood')); }
    for (const x of [.06, 1.5, 2.94]){ s.push(box(x - .05, .02, 0, x + .05, .12, 46, 'oak'), box(x - .04, 1.86, 0, x + .04, 1.94, 34, 'oak')); }
    awning(0, .05, 3, 1.95, 47, 37, m1, m2, s);
    for (const x of [.06, 2.94]) s.push(rod([x, .07, 46], [x, .07, 56], .5, 'oak', {noLine: true}), obox([x + .12, .07, 54], [1, 0, 0], [0, 1, 0], [0, 0, 1], .12*K, .3, 2, m1));
    return {w: 3, h: 2, solids: s}; },
  /* a tourney's grandstand (iq-m5-404; the user, 12 Dec: "in-town events should be worth watching"): four tiers of benches
     stepping up from a railed front, a plank back wall, cloth screens at the ends in the house's colours, a canopied box
     for the gentry in the middle of the top tiers, pennants at the back corners, the house's shields hung on the front
     rail, and townsfolk sat along the benches (a seat in three or so left empty, by its place, the same every time). Its
     front is +y; the lists' far stand is the same turned about (faced(v, 2)) */
  grandstand: (v) => { const s = [], [m1, m2] = [['red', 'cream'], ['blue', 'cream'], ['green', 'gold'], ['purple', 'gold']][v % 4], W = 5;
    const CLOTH = ['cred', 'cgreen', 'cblue', 'navy', 'teal', 'olive', 'russet', 'crimson', 'saffron', 'cpurple', 'cochre', 'ccream'];
    const T = [[1.75, 2.35, 7], [1.15, 1.75, 13], [.55, 1.15, 19], [.05, .55, 25]];      // (a tier's front and back, and its seat's height)
    for (const [y0, y1, z] of T){ s.push(box(.06, y0, 0, W - .06, y1, z - 2.4, 'oak'), box(0, y0 + .04, z - 2.4, W, y1, z, 'wood'), box(.02, y0, z - 2.4, W - .02, y0 + .05, z - .6, 'oak', {noLine: true})); }
    s.push(box(0, 0, 0, W, .07, 38, 'oak'), box(0, 0, 38, W, .09, 40, 'wood'));      // the back wall and its capping
    for (const x of [0, W - .07]) s.push(box(x, .07, 0, x + .07, 2.35, 7, 'oak'), box(x, .07, 7, x + .07, 1.75, 13, 'oak'), box(x, .07, 13, x + .07, 1.15, 19, 'oak'), box(x, .07, 19, x + .07, .55, 25, 'oak'),
      box(x - .005, .1, 25, x + .075, .5, 34, m1, {noLine: true}), box(x - .005, .5, 19, x + .075, 1.1, 28, m2, {noLine: true}), box(x - .005, 1.1, 13, x + .075, 1.7, 22, m1, {noLine: true}));      // the ends: stepped boards, cloth screens above them
    for (const x of [.1, 1.3, 2.5, 3.7, 4.9]) s.push(box(x - .05, 2.78, 0, x + .05, 2.88, 12, 'oak'));      // the front rail on its posts
    s.push(box(0, 2.79, 10, W, 2.87, 12, 'wood'), box(0, 2.8, 4, W, 2.86, 5, 'oak', {noLine: true}));
    for (const x of [.7, 1.9, 3.1, 4.3]){ const a = (x*10 | 0) % 2 ? m1 : m2; s.push(box(x - .17, 2.88, 3, x + .17, 2.92, 10.5, a), box(x - .05, 2.92, 3.4, x + .05, 2.93, 10.1, a === m1 ? m2 : m1, {noLine: true}), box(x - .17, 2.88, 10.5, x + .17, 2.92, 11, 'gold', {noLine: true})); }
    for (const x of [1.75, 3.25]) s.push(box(x - .05, .08, 25, x + .05, .16, 54, 'oak'), box(x - .05, 1.12, 19, x + .05, 1.2, 46, 'oak'));      // the gentry's box: four posts, a striped canopy
    awning(1.7, .08, 3.3, 1.22, 55, 46, m1, m2, s);
    for (const x of [.05, W - .05]) s.push(rod([x, .04, 40], [x, .04, 60], .5, 'oak', {noLine: true}), obox([x + (x < 1 ? .14 : -.14), .04, 57], [1, 0, 0], [0, 1, 0], [0, 0, 1], .14*K, .3, 2.4, m1));
    let n = 0; T.forEach(([y0, y1, z], t) => { const yc = (y0 + y1)/2 + .06; for (let k = 0; k < 8; k++){ const x = .42 + k*.59 + (t % 2)*.12; if (x > W - .3 || (t === 3 || t === 2) && x > 1.6 && x < 3.4 && k % 3 === 1) continue;
        const h = hashSeed('gs', v & 3, t, k); if (h % 7 < 2) continue; const c = CLOTH[(h >>> 3) % CLOTH.length]; n++;      // (a seat or so in three left empty)
        s.push(ell(x, yc + .06, z + 1.6, .13, .09, 1.6, c, {noLine: true}), ell(x, yc, z + 6.2, .12, .08, 4.6, c), ell(x, yc - .01, z + 12.6, .075, .075, 2.9, 'skin'));      // lap, body, head
        if (h % 5 === 0) s.push(ell(x, yc - .02, z + 14.6, .085, .085, 1.4, ['straw', 'black', 'cred', 'navy'][(h >>> 7) % 4], {noLine: true})); } });      // (a hat here and there)
    return {w: W, h: 3, solids: s}; },
  /* the King's stand at the tourney ground (the owner, 15 Dec: the joust "all in the same instance design as a map or camp
     would"): a dressed-stone plinth with two steps up at its front, a plank gallery on it, the cloth of estate in purple
     hung behind a gilt throne and two lesser chairs, the King sat in purple and crowned and his lady beside him, a front
     rail hung with purple cloths fringed in gold under a crowned shield, four posts carrying a striped purple-and-gold
     canopy with a gilt crown on its ridge, and the royal standards on tall poles at its back corners. Front +y (6x4) */
  kingstand: (v) => { const s = [], W = 6, D = 3.2;
    s.push(box(0, .2, 0, W, D, 9, 'trimstone'), box(-.04, .16, 8, W + .04, D + .04, 10, 'trimstone', {noLine: true}));      // the plinth and its coping
    s.push(box(2.2, D, 0, 3.8, D + .38, 6, 'trimstone'), box(2.2, D + .38, 0, 3.8, D + .76, 3, 'trimstone'));      // two steps up at its front
    s.push(box(.06, .24, 10, W - .06, D - .04, 11.5, 'wood'));      // the gallery's planks
    s.push(box(.3, .22, 11, W - .3, .32, 50, 'cpurple'), box(.3, .22, 48, W - .3, .34, 50.5, 'gold', {noLine: true}));      // the cloth of estate behind
    for (let k = 0; k < 6; k++) s.push(box(.6 + k*.9, .32, 20, .64 + k*.9, .33, 46, 'gold', {noLine: true}));      // its gold seams
    // the throne: a high gilt back, a purple cushion, arms; a lesser chair each side
    s.push(box(2.62, .45, 11, 3.38, .62, 36, 'gold'), cone(3, .54, .16, .02, 36, 42, 'gold'), box(2.56, .5, 11, 3.44, 1.24, 18, 'gold'), box(2.62, .56, 18, 3.38, 1.2, 19.5, 'cpurple', {noLine: true}));
    for (const x of [2.56, 3.36]) s.push(box(x, .6, 18, x + .08, 1.24, 23, 'gold'));
    for (const x of [1.35, 4.65]) s.push(box(x - .3, .5, 11, x + .3, .64, 28, 'oak'), box(x - .32, .52, 11, x + .32, 1.1, 17, 'oak'), box(x - .28, .58, 17, x + .28, 1.06, 18.2, 'crimson', {noLine: true}));
    // the King, crowned, and his lady (sat, as the grandstand's folk are)
    s.push(ell(3, .98, 21, .16, .12, 1.8, 'cpurple', {noLine: true}), ell(3, .8, 25.6, .17, .11, 5.2, 'cpurple'), box(2.86, .7, 22, 3.14, .74, 29, 'gold', {noLine: true}), ell(3, .78, 33, .1, .1, 3.2, 'skin'), cyl(3, .78, .1, 35, 37.6, 'gold'));
    for (let k = 0; k < 5; k++){ const a = k/5*Math.PI*2; s.push(sph(3 + Math.cos(a)*.09, .78 + Math.sin(a)*.09, 38.4, .9, 'gold', {noLine: true})); }
    s.push(ell(4.65, .92, 20, .17, .12, 1.8, 'crimson', {noLine: true}), ell(4.65, .76, 24.8, .15, .1, 5, 'crimson'), ell(4.65, .74, 31.8, .09, .09, 3, 'skin'), ell(4.65, .7, 33.6, .1, .09, 1.6, 'straw', {noLine: true}), cyl(4.65, .74, .07, 34.6, 35.6, 'gold', {noLine: true}));
    // the front rail on its posts, hung with purple cloths fringed in gold, a crowned shield in the middle
    for (const x of [.08, 1.5, 3, 4.5, W - .08]) s.push(box(x - .05, D - .14, 10, x + .05, D - .04, 21, 'oak'));
    s.push(box(0, D - .16, 19, W, D - .02, 21, 'wood'));
    for (const [x0, x1] of [[.14, 1.44], [1.56, 2.94], [3.06, 4.44], [4.56, W - .14]]) s.push(box(x0, D - .01, 8.5, x1, D + .01, 19, 'cpurple', {noLine: true}), box(x0, D, 8, x1, D + .02, 9, 'gold', {noLine: true}));
    s.push(ell(3, D + .03, 14, .3, .03, 5.2, 'gold'), ell(3, D + .05, 14, .22, .02, 3.8, 'purple', {noLine: true}), box(2.84, D + .02, 19, 3.16, D + .05, 21.5, 'gold', {noLine: true}));
    // the canopy: four posts, a striped purple and gold roof, a gilt crown on its ridge
    for (const [x, y] of [[.12, .3], [W - .12, .3], [.12, D - .1], [W - .12, D - .1]]) s.push(box(x - .05, y - .05, 10, x + .05, y + .05, 58, 'gold'));
    awning(0, .2, W, D + .1, 66, 55, 'purple', 'gold', s);
    s.push(box(-.02, D + .06, 52.5, W + .02, D + .12, 55.5, 'gold', {noLine: true}));
    s.push(cyl(3, 1.7, .22, 64, 68, 'gold'), cone(3, 1.7, .22, .04, 68, 73, 'gold'), sph(3, 1.7, 74, 1.6, 'red', {noLine: true}));
    // the royal standards at its back corners
    for (const x of [.1, W - .1]) s.push(rod([x, .12, 10], [x, .12, 92], .6, 'oak', {noLine: true}), sph(x, .12, 93, 1.2, 'gold', {noLine: true}), obox([x + (x < 1 ? .3 : -.3), .12, 84], [1, 0, 0], [0, 1, 0], [0, 0, 1], .3*K, .3, 6, 'purple'), obox([x + (x < 1 ? .3 : -.3), .1, 84], [1, 0, 0], [0, 1, 0], [0, 0, 1], .1*K, .32, 2, 'gold', {noLine: true}));
    return {w: W, h: 4, solids: s}; },
  /* a jousting destrier (the owner, 15 Dec: the joust played in the tourney ground itself): a heavy horse along +x,
     barded for the lists: a caparison over its back and quarters hanging to its knees in the rider's livery (red and gold
     here, laid again in a guild's colours by view/bannerart.js liveryCloth), a crinet down its neck, a steel chanfron on
     its face, a high-backed war saddle; its legs by the gallop's four beats (v & 3) or standing square (v & 4), the
     cloth swinging with the stride; its coat by (v >> 3) & 3. Never placed: drawn moving by view/tourneyground.js
     (destrierArt below) */
  destrier: (v) => { const s = [], fr = v & 3, still = !!(v & 4), coat = ['bay', 'chestnut', 'dapple', 'black'][(v >> 3) & 3], H = 25, L = 2, x0 = .3, y = .5, mx = x0 + L/2;
    const G = still ? [[0, 0], [0, 0], [0, 0], [0, 0]] : [[[-.32, -.1], [.12, .3], [.34, .26], [-.1, -.3]], [[-.18, .18], [.3, .1], [.1, -.2], [-.3, .14]], [[.2, .3], [.1, -.24], [-.28, -.1], [.22, .26]], [[.32, .06], [-.22, -.3], [-.16, .2], [.3, .3]]][fr];      // [thigh, cannon] swing of hind near, hind far, fore near, fore far
    const lift = still ? 0 : [1.5, 3, 2, .5][fr], z = H + lift, sw = still ? 0 : [.05, -.03, -.06, .02][fr];
    for (const [lx, ly, i] of [[x0 + L*.16, y - .15, 0], [x0 + L*.16, y + .15, 1], [x0 + L*.82, y - .15, 2], [x0 + L*.82, y + .15, 3]]){ const [a, b] = G[i], kx = lx + a*.6, kz = 10 + lift*.4, fx = kx + b*.6, fz = Math.max(0, (still ? 0 : 1.6 + Math.abs(b)*5) - lift*.2);
      s.push(rod([lx, ly, z - 6], [kx, ly, kz], 3, coat), rod([kx, ly, kz], [fx, ly, fz + 1.6], 1.8, coat), box(fx - .07, ly - .06, fz, fx + .08, ly + .06, fz + 2, 'black'), ell(fx, ly, fz + 2.8, .08, .07, 1.3, 'cream', {noLine: true})); }      // legs, feathered at the fetlock
    s.push(ell(mx, y, z, L*.48, .3, 9, coat));                                                                    // the barrel
    const hx = x0 + L*1.1, hz = z + 15;
    s.push(rod([x0 + L*.84, y, z + 3], [x0 + L*1.0, y, z + 15], 6, coat), ell(hx, y, hz, .3, .12, 4, coat), ell(hx + .22, y, hz - 2.8, .13, .1, 3, coat));      // neck, head, muzzle
    s.push(ell(hx + .04, y, hz + 1, .27, .135, 3.4, 'steel'), rod([hx - .12, y, hz + 4], [hx - .2, y, hz + 8.5], 1.6, 'red', {noLine: true}));      // the chanfron and its plume
    for (const dy of [-.07, .07]) s.push(rod([hx - .14, y + dy, hz + 3], [hx - .16, y + dy, hz + 6], 1, coat));      // ears
    s.push(rod([x0 + L*.72, y, z + 10], [x0 + L*.98, y, z + 19], 4, 'red', {noLine: true}), rod([x0 + L*.74, y, z + 6.5], [x0 + L*.96, y, z + 14], 2.4, 'gold', {noLine: true}));      // the crinet down its neck
    s.push(rod([x0 + .04, y, z + 4], [x0 - .42, y + sw*2, z - 7 - lift], 2.4, 'mane'));                          // the tail streaming
    // the caparison: a drape over its back and quarters to the knees, swinging with the stride, a gold hem and a gold band round it
    const hem = 10 + lift*.5, cut = [box(x0 - 1, y - 1, -20, x0 + L + 1, y + 1, hem, 'red')];
    s.push(ell(mx - .02, y + sw, z - 3, L*.55, .34, 14, 'red', {cut}), ell(mx - .02, y + sw, z - 3, L*.555, .345, 14.1, 'gold', {noLine: true, cut: [box(x0 - 1, y - 1, -20, x0 + L + 1, y + 1, hem - .5, 'red'), box(x0 - 1, y - 1, hem + 1.6, x0 + L + 1, y + 1, 60, 'red')]}));
    s.push(box(mx - .1, y - .36 + sw, hem, mx + .1, y + .36 + sw, z + 5, 'gold', {noLine: true, cut: [ell(mx - .02, y + sw, z - 3, L*.5, .3, 12.5, 'red')]}));
    s.push(box(x0 + L*.44, y - .22, z + 8, x0 + L*.62, y + .22, z + 10, 'leather'), box(x0 + L*.4, y - .15, z + 9, x0 + L*.45, y + .15, z + 15, 'leather'), box(x0 + L*.61, y - .13, z + 9, x0 + L*.66, y + .13, z + 12, 'leather'));      // the war saddle: seat, high cantle, pommel
    for (const sd of [-1, 1]) s.push(rod([x0 + L*.53, y + sd*.34, z + 8], [x0 + L*.53, y + sd*.36, z - 3], .5, 'leather', {noLine: true}), box(x0 + L*.5, y + sd*.36 - .03, z - 4, x0 + L*.56, y + sd*.36 + .03, z - 3, 'steel', {noLine: true}));      // stirrups
    return {w: 3, h: 1, solids: s}; },
  /* the herald's box at the top of the ring's far arc: a booth raised on four posts with a ladder up its side, a half-wall
     at its front hung with blue cloth and a gold trumpet-banner, a shingled peaked roof, a pennant on its gable. Front +y (3x2) */
  heraldbox: (v) => { const s = [];
    for (const [x, y] of [[.2, .3], [2.8, .3], [.2, 1.7], [2.8, 1.7]]) s.push(box(x - .07, y - .07, 0, x + .07, y + .07, 24, 'oak'));
    s.push(rod([.2, 1.7, 2], [2.8, .3, 20], .6, 'oak', {noLine: true}), rod([.2, .3, 2], [2.8, 1.7, 20], .6, 'oak', {noLine: true}));      // the braces
    s.push(box(.05, .15, 22, 2.95, 1.85, 24.5, 'wood'), box(.1, .2, 24.5, 2.9, .3, 46, 'oak'), box(.1, 1.72, 24.5, 2.9, 1.82, 34, 'oak'), box(.1, 1.83, 25, 2.9, 1.85, 33.4, 'cblue', {noLine: true}));
    s.push(box(.06, .2, 24.5, .16, 1.8, 34, 'oak'), box(2.84, .2, 24.5, 2.94, 1.8, 34, 'oak'));
    for (const x of [.4, 2.6]) s.push(box(x - .05, 1.76, 34, x + .05, 1.84, 46, 'oak'));
    s.push(box(1.2, 1.85, 22, 1.8, 1.88, 33.6, 'gold', {noLine: true}), box(1.3, 1.87, 24, 1.7, 1.9, 32, 'cblue', {noLine: true}));      // the trumpet-banner
    s.push(gable(-.12, .02, 3.12, 1.98, 46, 58, 'x', 'shingle'));
    for (const y of [.55, 1.45]) s.push(rod([3.25, y, 0], [3.25, y, 24], .5, 'oak', {noLine: true})); for (let k = 1; k < 6; k++) s.push(rod([3.25, .55, k*4], [3.25, 1.45, k*4], .4, 'oak', {noLine: true}));      // the ladder
    s.push(rod([1.5, 1, 56], [1.5, 1, 70], .5, 'oak', {noLine: true}), obox([1.75, 1, 67], [1, 0, 0], [0, 1, 0], [0, 0, 1], .25*K, .3, 2.6, 'cblue'));
    return {w: 3, h: 2, solids: s}; },
  heraldboard: (v, sd) => { const s = [box(.08, .44, 0, .2, .56, 50, 'oak'), box(1.8, .44, 0, 1.92, .56, 50, 'oak'), box(.12, .5, 12, 1.88, .58, 48, 'oak'), box(.14, .58, 13, 1.86, .6, 47, 'blue', {noLine: true}), gable(-.02, .3, 2.02, .8, 49, 58, 'x', 'slate')];
    for (let k = 0; k < 16; k++){ const col = k >> 3, row = k & 7, x0 = col ? 1.05 : .22, z = 43 - row*3.6; s.push(box(x0, .6, z - 2.6, x0 + .72, .61, z, k < 3 ? 'gold' : 'cream', {noLine: true})); }
    s.push(box(.9, .56, 58, 1.1, .6, 62, 'gold'), cone(1, .58, .12, .02, 62, 66, 'gold'));
    return {w: 2, h: 1, solids: s}; },
  headframe: (v) => { const s = [box(.2, .2, 0, 2.8, 2.8, 3, 'basalt'), box(.9, .9, 3, 2.1, 2.1, 4, 'soot', {noLine: true})];      // (its collar in the Cinder Reach's dark stone, iq-m5-085)
    for (const [x, y] of [[.35, .35], [2.65, .35], [.35, 2.65], [2.65, 2.65]]) s.push(rod([x, y, 3], [1.5 + (x - 1.5)*.32, 1.5 + (y - 1.5)*.32, 86], 1.9, 'oak'));
    for (const z of [26, 52]){ const f = 1 - (z - 3)/83*.68; s.push(rod([1.5 - 1.15*f, 1.5 - 1.15*f, z], [1.5 + 1.15*f, 1.5 - 1.15*f, z], 1.1, 'oak', {noLine: true}), rod([1.5 - 1.15*f, 1.5 + 1.15*f, z], [1.5 + 1.15*f, 1.5 + 1.15*f, z], 1.1, 'oak', {noLine: true}), rod([1.5 - 1.15*f, 1.5 - 1.15*f, z], [1.5 - 1.15*f, 1.5 + 1.15*f, z], 1.1, 'oak', {noLine: true}), rod([1.5 + 1.15*f, 1.5 - 1.15*f, z], [1.5 + 1.15*f, 1.5 + 1.15*f, z], 1.1, 'oak', {noLine: true})); }
    s.push(box(1.05, 1.05, 84, 1.95, 1.95, 88, 'oak'), rod([1.5, 1.2, 96], [1.5, 1.8, 96], 13, 'iron', {cut: [rod([1.5, 1.1, 96], [1.5, 1.9, 96], 11, 'iron')]}), rod([1.5, 1.2, 96], [1.5, 1.8, 96], 2, 'iron'));
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/4; s.push(rod([1.5 - Math.cos(a)*.56, 1.5, 96 - Math.sin(a)*11], [1.5 + Math.cos(a)*.56, 1.5, 96 + Math.sin(a)*11], .7, 'iron', {noLine: true})); }
    s.push(rod([1.5 + .66, 1.5, 96], [1.5 + .66, 1.5, 4], .45, 'rope', {noLine: true}), rod([1.5, 1.5, 96], [3.3, 1.5, 30], .45, 'rope', {noLine: true}), box(1.84, 1.32, 10, 2.36, 1.68, 18, 'iron'));
    return {w: 3, h: 3, solids: s}; },
  // a mine's shaft head under the cliff (iq-m5-085, Cinderhold: "heavy timber headframes"; the old flat f_minehead drawn
  // in 3D outdoors): a collar of dark stone round the shaft's black mouth, four squared timbers raking in to a cap two
  // and a half people up, braced twice, the winding wheel on its iron axle, the rope down into the dark, a back-stay
  minehead: (v) => { const s = [box(.04, .04, 0, .96, .96, 4, 'basalt'), box(.24, .24, 3, .76, .76, 4.4, 'soot', {noLine: true})];
    for (const [x, y] of [[.1, .1], [.9, .1], [.1, .9], [.9, .9]]) s.push(rod([x, y, 4], [.5 + (x - .5)*.36, .5 + (y - .5)*.36, 66], 1.5, 'oak'));
    for (const z of [24, 46]){ const f = .4*(1 - (z - 4)/62*.64); for (const [a, b] of [[[-1, -1], [1, -1]], [[-1, 1], [1, 1]], [[-1, -1], [-1, 1]], [[1, -1], [1, 1]]]) s.push(rod([.5 + a[0]*f, .5 + a[1]*f, z], [.5 + b[0]*f, .5 + b[1]*f, z], .9, 'oak', {noLine: true})); }
    s.push(rod([.5 - .36*.4, .5 + .36*.4, 6], [.5 + .4*.36, .5 - .4*.36, 44], .7, 'oak', {noLine: true}));      // a cross brace
    s.push(box(.34, .34, 64, .66, .66, 68, 'oak'), rod([.5, .38, 74], [.5, .62, 74], 9, 'iron', {cut: [rod([.5, .34, 74], [.5, .66, 74], 7.4, 'iron')]}), rod([.5, .4, 74], [.5, .6, 74], 1.6, 'iron'));
    for (let k = 0; k < 3; k++){ const a = k*Math.PI/3; s.push(rod([.5 - Math.cos(a)*.33, .5, 74 - Math.sin(a)*7.4], [.5 + Math.cos(a)*.33, .5, 74 + Math.sin(a)*7.4], .5, 'iron', {noLine: true})); }
    s.push(rod([.5 + .4, .5, 74], [.5 + .4, .5, 4], .35, 'rope', {noLine: true}), rod([.5, .5, 74], [1.3, .5, 18], .35, 'rope', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // the second batch (iq-m5-047), all built with their bow or front to +x (a hull and a boat) or +y (a barrow's door), and
  // turned by the placer or the set piece: a ship's hull (look 0 afloat, just launched and not yet rigged; 1 on the stocks
  // with only its ribs up and the lower strakes planked; 2 finished on the stocks, the props under her), a rowing boat
  // (look 0 tarred, 1 the cove's lifeboat in blue and white, 2 the guild's in blue and gold, 3 the millers' red), a
  // charcoal clamp (a turf mound with its vent smoking and soot down its sides), and a barrow on the downs (a long grassy
  // mound with its stone door)
  hull: (v) => { const k = Math.min(2, v & 3), s = [], up = k ? 7 : -3, paint = ['red', 'blue', 'green'][(v >> 2) % 3];
    const keel = [0.3, 1, up + 2], stem = [3.9, 1, up + 2];
    s.push(rod(keel, stem, 1.6, 'oak'), rod([3.82, 1, up + 2], [4.02, 1, up + 34], 1.8, 'oak'), rod([.2, 1, up + 2], [.12, 1, up + 30], 1.8, 'oak'));
    if (k === 1){ for (let i = 0; i < 9; i++){ const x = .55 + i*.38, w = .78*Math.sin(Math.PI*(x - .1)/3.9); for (const sd of [-1, 1]) s.push(rod([x, 1, up + 3], [x, 1 + sd*w*.85, up + 14], 1.1, 'oak', {noLine: true}), rod([x, 1 + sd*w*.85, up + 14], [x, 1 + sd*w, up + 28], 1.1, 'oak', {noLine: true})); }
      s.push(ell(2.05, 1, up + 14, 1.86, .76, 13, 'wood', {cut: [box(-1, -1, up + 9, 5, 3, 80, 'wood'), ell(2.05, 1, up + 15, 1.7, .62, 12, 'wood')]})); }
    else { s.push(ell(2.05, 1, up + 30, 1.95, .8, 30, 'wood', {cut: [box(-1, -1, up + 30, 5, 3, 120, 'wood'), ell(2.05, 1, up + 32, 1.8, .66, 27, 'wood')]}));
      s.push(ell(2.05, 1, up + 30, 1.97, .82, 30, 'black', {noLine: true, cut: [box(-1, -1, up + 30, 5, 3, 120, 'wood'), box(-1, -1, -20, 5, 3, up + 23, 'wood'), ell(2.05, 1, up + 32, 1.82, .68, 27, 'wood')]}));
      s.push(ell(2.05, 1, up + 30, 1.96, .81, 30, paint, {noLine: true, cut: [box(-1, -1, up + 27, 5, 3, 120, 'wood'), box(-1, -1, -20, 5, 3, up + 24, 'wood'), ell(2.05, 1, up + 32, 1.82, .68, 27, 'wood')]}));
      s.push(box(.42, .5, up + 28, 3.6, 1.5, up + 30, 'oak', {noLine: true}), box(.3, .42, up + 30, 1.1, 1.58, up + 42, 'wood'), box(.28, .4, up + 42, 1.12, 1.6, up + 44, paint), cyl(2.2, 1, .07, up + 28, up + 36, 'oak'));
      if (k === 2) for (const x of [.8, 1.6, 2.4, 3.2]) for (const sd of [-1, 1]) s.push(rod([x, 1 + sd*1.05, 0], [x, 1 + sd*.62, up + 12], 1.2, 'oak', {noLine: true}));
    }
    if (k) for (const x of [.9, 2, 3.1]) s.push(box(x - .2, .55, 0, x + .2, 1.45, up, 'oak'));
    return {w: 4, h: 2, solids: s}; },
  skiff: (v) => { const k = v & 3, s = [], [hm, bm] = [['black', 'oak'], ['blue', 'cream'], ['blue', 'gold'], ['red', 'cream']][k];
    s.push(ell(1, .5, 9, .96, .4, 9, hm, {cut: [box(-1, -1, 9, 3, 2, 40, 'wood'), ell(1, .5, 10, .86, .32, 8, 'wood')]}), ell(1, .5, 9, .97, .41, 9, bm, {noLine: true, cut: [box(-1, -1, 9, 3, 2, 40, 'wood'), box(-1, -1, -5, 3, 2, 7, 'wood'), ell(1, .5, 10, .87, .33, 8, 'wood')]}));
    s.push(box(.2, .2, 3, 1.8, .8, 4, 'wood', {noLine: true}), box(.66, .14, 5, .82, .86, 6.5, 'oak'), box(1.22, .14, 5, 1.38, .86, 6.5, 'oak'), rod([1.92, .5, 8], [2.02, .5, 13], 1, 'oak'));
    for (const x of [.74, 1.3]) for (const sd of [-1, 1]) s.push(rod([x, .5 + sd*.34, 8.5], [x - .3, .5 + sd*1.05, 2], .55, 'oak', {noLine: true}), obox([x - .32, .5 + sd*1.08, 1.6], [.42, sd*.9, 0], [-sd*.9, .42, 0], [0, 0, 1], .1*K, .03*K, .6, 'oak', {noLine: true}));
    return {w: 2, h: 1, solids: s}; },
  /* the waterside (iq-m5-143, the user, 7 Nov: "Gullhaven's jetty and Reedmarsh look poorly and unrealistically built"):
     a fisher's net hung to dry on its rack (two posts, a pole, the mesh with its cork floats and its lead line), a stack of
     wicker creels, an open boathouse of timber and thatch with a boat drawn up inside on its slip, a fen punt with its pole */
  /* a mooring post (iq-m5-195, the lushness pass: depth at the water's edge): a stout oak post at the edge of a bank or a
     quay, its head rounded and weathered dark, an iron band below it, a rope taken twice round it with its end hanging
     and a coil of it at its foot; look 1 a stone one, a mooring stone with its iron ring */
  mooring: (v) => { const s = [];
    if (v % 2){ s.push(box(.33, .33, 0, .67, .67, 12, 'stone'), box(.31, .31, 12, .69, .69, 13.4, 'pale'), rod([.5, .3, 9.5], [.5, .25, 6.5], 1.1, 'iron', {noLine: true}), rod([.5, .25, 6.5], [.5, .3, 4], 1.1, 'iron', {noLine: true})); return {w: 1, h: 1, solids: s}; }
    s.push(cyl(.5, .5, .15, 0, 15, 'oak'), sph(.5, .5, 15, 2.3, 'wood'), cyl(.5, .5, .158, 12, 13.2, 'iron', {noLine: true}));
    for (const z of [8.2, 9.6]) s.push(cyl(.5, .5, .175, z, z + 1, 'rope', {noLine: true}));
    s.push(rod([.36, .58, 9], [.3, .66, 3], .7, 'rope', {noLine: true}), cyl(.72, .7, .13, 0, 1.2, 'rope', {noLine: true, cut: [cyl(.72, .7, .06, -1, 3, 'rope')]}));
    return {w: 1, h: 1, solids: s}; },
  netrack: (v) => { const s = [], m = v % 2 ? 'oak' : 'wood';
    for (const x of [.14, 1.86]) s.push(rod([x, .5, 0], [x, .5, 27], 1.3, m));
    s.push(rod([.06, .5, 25.5], [1.94, .5, 25.5], .9, m));
    // the mesh: strands down from the pole, a few across, sagging between the posts (thin: no outline)
    for (let i = 0; i <= 9; i++){ const x = .2 + i*.16, sag = Math.sin(Math.PI*i/9)*2.2; s.push(rod([x, .5, 25], [x + .03, .52, 6 + sag], .45, 'rope', {noLine: true, noShadow: true})); }
    for (const z of [21, 16, 11]) for (let i = 0; i < 9; i++){ const x0 = .2 + i*.16, x1 = x0 + .16, sg = Math.sin(Math.PI*(i + .5)/9)*(26 - z)*.08; s.push(rod([x0, .51, z + sg*.2], [x1, .51, z - sg*.2], .4, 'rope', {noLine: true, noShadow: true})); }
    for (let i = 0; i < 6; i++) s.push(ell(.3 + i*.28, .5, 7 + Math.sin(Math.PI*i/5)*2, .06, .05, 1.2, 'ochre', {noLine: true}));      // the corks
    if (v & 2) s.push(ell(1.55, .82, 1.4, .24, .14, 1.6, 'rope', {noLine: true}));      // a coil of rope at the post's foot
    return {w: 2, h: 1, solids: s}; },
  creels: (v) => { const s = [], n = 2 + (v % 3);
    const pot = (x, y, z) => { s.push(box(x - .17, y - .14, z, x + .17, y + .14, z + 5.5, 'straw', {noLine: false}), ell(x, y, z + 5.5, .17, .14, 2.4, 'straw', {cut: [box(x - 1, y - 1, z - 20, x + 1, y + 1, z + 5.5, 'straw')]}), box(x - .05, y - .15, z + 2, x + .05, y - .13, z + 4, 'soot', {noLine: true})); };
    pot(.3, .32, 0); pot(.68, .34, 0); if (n > 2) pot(.48, .7, 0); if (n > 3) pot(.48, .38, 7.4);
    if (v & 4) s.push(ell(.78, .76, 1, .16, .14, 1.4, 'rope', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  boatshed: (v) => { const s = [], rf = v % 2 ? 'thatch' : 'wood', H0 = 30;
    // posts along the sides and the back, a back wall of boards, the gable roof over, the front open to the water (+y)
    for (const y of [.2, 1.5, 2.8]) for (const x of [.12, 2.88]) s.push(box(x - .07, y - .07, 0, x + .07, y + .07, H0, 'oak'));
    s.push(box(.06, .06, 0, 2.94, .2, H0, 'wood'), box(.06, .2, 0, .14, 2.86, 11, 'wood'), box(2.86, .2, 0, 2.94, 2.86, 11, 'wood'));
    s.push(gable(-.12, -.12, 3.12, 3.02, H0, H0 + 18, 'y', rf));
    s.push(box(.3, .3, 0, 2.7, 2.95, 1, 'oak', {noLine: true}));      // the slip's boards
    // the boat on its slip, bow to the water, oars across it; nets and a lantern on the back wall
    s.push(ell(1.5, 1.6, 7, .4, .95, 7, 'black', {cut: [box(0, 0, 7, 3, 3, 40, 'wood'), ell(1.5, 1.6, 8, .32, .86, 6, 'wood')]}), ell(1.5, 1.6, 7, .41, .96, 7, v & 2 ? 'blue' : 'red', {noLine: true, cut: [box(0, 0, 7, 3, 3, 40, 'wood'), box(0, 0, -5, 3, 3, 5, 'wood'), ell(1.5, 1.6, 8, .33, .87, 6, 'wood')]}));
    s.push(rod([1.1, 1.4, 8], [1.95, 1.9, 9], .7, 'oak'));
    for (let i = 0; i < 5; i++) s.push(rod([.5 + i*.18, .22, 22], [.55 + i*.18, .24, 10], .45, 'rope', {noLine: true}));
    return {w: 3, h: 3, solids: s}; },
  punt: (v) => { const s = [], m = v % 2 ? 'oak' : 'wood';
    s.push(box(.08, .2, 0, 1.92, .8, 3.5, m), box(.14, .26, 2.5, 1.86, .74, 3.6, 'soot', {noLine: true}), box(.2, .3, 1, 1.8, .7, 3, m, {noLine: true}));
    s.push(rod([.3, .64, 4], [1.9, .3, 6], .6, 'oak', {noLine: true}));
    if (v & 2) s.push(creelIn(1.2, .5));
    return {w: 2, h: 1, solids: s}; },
  /* the pick of a shop's goods on show (iq-m5-143, the user's point 8): a stone plinth with a cushion for a piece, a
     timber stand with a crossbar for a blade, a glazed case on legs for small things; what stands on it is drawn by the
     town (view/citymap.js showGoods) from the shop's own shelf */
  plinth: (v) => { const m = v % 2 ? 'marble' : 'stone';
    return {w: 1, h: 1, solids: [box(.24, .24, 0, .76, .76, 2.5, m), box(.3, .3, 2.5, .7, .7, 14, m), box(.22, .22, 14, .78, .78, 16.5, m), box(.32, .32, 16.5, .68, .68, 18, v & 2 ? 'blue' : 'red', {noLine: true})]}; },
  showstand: (v) => ({w: 1, h: 1, solids: [box(.14, .34, 0, .86, .66, 2, 'oak'), box(.2, .44, 2, .8, .5, 22, ['cred', 'cblue', 'cgreen'][v % 3]), rod([.18, .5, 1], [.18, .5, 24], 1.2, 'wood'), rod([.82, .5, 1], [.82, .5, 24], 1.2, 'wood'), rod([.12, .5, 23], [.88, .5, 23], 1.2, 'wood'), box(.2, .5, 9, .8, .6, 10.5, 'wood', {noLine: true})]}),
  showcase: (v) => ({w: 1, h: 1, solids: [box(.14, .2, 0, .24, .3, 11, 'oak'), box(.76, .2, 0, .86, .3, 11, 'oak'), box(.14, .7, 0, .24, .8, 11, 'oak'), box(.76, .7, 0, .86, .8, 11, 'oak'),
    box(.1, .16, 11, .9, .84, 13, 'oak'), box(.12, .18, 13, .88, .82, 19, 'lampglass', {noLine: true}), box(.1, .16, 19, .9, .84, 20, 'oak'), box(.16, .22, 13, .84, .78, 13.6, v % 2 ? 'blue' : 'red', {noLine: true})]}),
  clamp: (v) => { const s = [ell(1, 1, 0, .88, .88, 15, 'earth', {cut: [box(-1, -1, -30, 3, 3, 0, 'earth')]})];
    for (let i = 0; i < 7; i++){ const a = i*.9 + (v & 3)*.7, r = .3 + (i % 3)*.18, z = 13 - (i % 3)*3.6; s.push(ell(1 + Math.cos(a)*r, 1 + Math.sin(a)*r, z, .26, .22, 2.2, i % 4 === 3 ? 'soot' : 'turf', {noLine: true})); }
    for (let i = 0; i < 3; i++){ const a = i*2.1 + 1 + (v & 1); s.push(ell(1 + Math.cos(a)*.74, 1 + Math.sin(a)*.74, 3.5, .14, .12, 2.6, 'soot', {noLine: true})); }
    s.push(cyl(1, 1, .09, 13.5, 16.5, 'char'), cyl(1, 1, .06, 16, 16.8, 'ember', {noLine: true}));
    return {w: 2, h: 2, solids: s, chim: [[1, 1, 17, 1]]}; },
  /* a road scene's crossings (iq-m5-146, the user, 7 Nov: "the bridge is just some plank... the World Builder is not doing
     its job"), built with the bank at x = 0 and the water towards +x, turned by the crossing for the far bank; a person
     stands 30 high, the water at z 0:
     - a ferry's landing stage: a stone-filled crib at the bank, two rows of piles out into the water (tarred dark where
       the river wets them, the outer pair standing proud as mooring posts), bearers and deck boards across them, a coil
       of rope; and the tall post the ferry rope runs from, with its iron ring (look 1: the post on the other side);
     - a washed-out bridge's stub: the stone abutment, one trestle bent still standing, the stringers snapped off, the
       last deck boards hanging into the stream, two poles crossed over the way to say it is out;
     - the ferry boat: a flat-bottomed scow with raised planked sides and raked ends (the aprons let down onto a landing),
       a tarred wet band at the waterline, a rubbing strake, the gunwale capped, a floor of planks, knees inside, the rope
       post amidships on the upstream side with its iron ring the ferry rope runs through; look 1 its pole stowed */
  // reeds at the water's edge (iq-m5-146: the old flat sprite stood like a block of green posts): a clump of thin stems at
  // their own heights and leans, green and some dry, a few bulrush heads, and the tuft they grow from
  reeds: (v) => { const grass = v & 8, s = [ell(.5, .5, .8, .3, .24, 1.6, 'turf', {noLine: true})], n = (grass ? 16 : 13) + (v & 3);      // (look 8 on: tall grass, the same way: more blades, lower, arching, no heads)
    for (let k = 0; k < n; k++){ const a = k*2.39996 + (v & 3)*.7, r = .06 + ((k*37 + v*11) % 10)/10*.22, x = .5 + Math.cos(a)*r, y = .5 + Math.sin(a)*r*.8, h = 12 + ((k*53 + v*7) % 11), lean = .05 + r*.35;
      const hh = grass ? h*.62 : h, tx = x + Math.cos(a)*lean*(grass ? 2.2 : 1), ty = y + Math.sin(a)*lean*.8*(grass ? 2.2 : 1), m = k % 5 === 4 ? (grass ? 'hay' : 'straw') : k % 3 === 1 ? 'willow' : grass && k % 2 ? 'turf' : 'grass';
      if (grass){ const mx = (x + tx)/2, my = (y + ty)/2; s.push(rod([x, y, 1], [mx, my, hh*.8], .55, m, {noLine: true}), rod([mx, my, hh*.8], [tx, ty, hh], .45, m, {noLine: true})); }
      else s.push(rod([x, y, 1], [tx, ty, h], .5, m, {noLine: true}));
      if (!grass && k % 4 === 2) s.push(ell(x + (tx - x)*.86, y + (ty - y)*.86, h*.86, .04, .04, 2.4, 'leather', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  landing: (v) => { const s = [], py = (v & 1) ? 1.86 : .14, D = 5;
    s.push(box(0, .06, 0, .4, 1.94, D - .8, 'rstone2'), box(0, .04, D - 2, .42, 1.96, D - .8, 'oak', {noLine: true}));
    for (const [x, y, z] of [[.18, .4, D - .4], [.3, 1.5, D - .5], [.12, 1.1, D - .6]]) s.push(ell(x, y, z - 1, .1, .08, 1.4, 'rstone3', {noLine: true}));
    for (const x of [.95, 1.84]) for (const y of [.16, 1.84]){ const tall = x > 1.5; s.push(cyl(x, y, .085, 0, D + (tall ? 5 : 0), 'oak'), cyl(x, y, .094, 0, 1.8, 'soot', {noLine: true})); if (tall) s.push(cyl(x, y, .1, D + 5, D + 6, 'oak')); }
    for (const x of [.95, 1.84]) s.push(box(x - .07, .08, D - 2.4, x + .07, 1.92, D - 1.2, 'oak', {noLine: true}));
    for (const y of [.42, 1.58]) s.push(box(.36, y - .06, D - 2.4, 1.96, y + .06, D - 1.2, 'oak', {noLine: true}));
    for (let k = 0; k < 9; k++){ const x = .24 + k*.195; s.push(box(x, .08, D - 1.2, x + .17, 1.92, D, k % 4 === 1 ? 'grey' : k % 3 === 2 ? 'oak' : 'wood')); }
    s.push(ell(.66, 1.5, D + .9, .2, .17, 1.1, 'rope', {cut: [cyl(.66, 1.5, .07, 0, 20, 'rope')]}));
    s.push(cyl(.28, py, .1, 0, 34, 'oak'), cyl(.28, py, .12, 34, 35.4, 'iron', {noLine: true}), rod([.28, py - .1, 31], [.28, py + .1, 31], 2.6, 'iron', {cut: [rod([.28, py - .2, 31], [.28, py + .2, 31], 1.5, 'iron')]}), cyl(.28, py, .115, 0, 2.2, 'soot', {noLine: true}));
    s.push(rod([.28, py, 20], [.62, py + (py < 1 ? .3 : -.3), D], .55, 'wood', {noLine: true}));      // a stay
    return {w: 2, h: 2, solids: s}; },
  bridgestub: (v) => { const s = [], D = 11;
    s.push(box(0, .02, 0, .52, 1.98, D - 1.4, 'rstone'), box(-.02, 0, D - 1.4, .54, 2, D, 'rstone2'));
    for (const y of [.22, 1.78]) s.push(box(.02, y - .1, D, .14, y + .1, D + 5, 'rstone3'));      // the abutment's end stones
    // look 2 (iq-m5-216): mended a week on, in fresh timber: a new bent, the stringers whole to the next span, boarded to
    // its end, rails on posts along both sides (the abutment's old stones kept, a new course of mortar along its top)
    if ((v & 2) === 2){ s.push(box(-.01, .01, D - 1.6, .53, 1.99, D - 1.3, 'lime', {noLine: true}));
      for (const y of [.32, 1.68]) s.push(cyl(1.2, y, .09, 0, D - 2.4, 'newwood'), cyl(1.2, y, .1, 0, 2, 'soot', {noLine: true}));
      s.push(box(1.1, .14, D - 2.4, 1.3, 1.86, D - 1.1, 'newwood'), rod([1.2, .32, 1.6], [1.2, 1.68, D - 2.6], .5, 'newwood', {noLine: true}));
      for (const y of [.48, 1.52]) s.push(box(.45, y - .06, D - 1.1, 2, y + .06, D, 'newwood', {noLine: true}));
      for (let k = 0; k < 9; k++){ const x = .54 + k*.162; s.push(box(x, .14, D, x + .148, 1.86, D + 1.1, k % 4 === 2 ? 'wood' : 'newwood')); }
      for (const y of [.16, 1.84]){ for (const x of [.6, 1.3]) s.push(box(x - .04, y - .04, D + 1, x + .04, y + .04, D + 13, 'newwood')); s.push(box(.56, y - .03, D + 11, 2, y + .03, D + 12.4, 'newwood', {noLine: true})); }
      return {w: 2, h: 2, solids: s}; }
    for (const y of [.32, 1.68]) s.push(cyl(1.2, y, .09, 0, D - 2.4, 'oak'), cyl(1.2, y, .1, 0, 2, 'soot', {noLine: true}));
    s.push(box(1.1, .14, D - 2.4, 1.3, 1.86, D - 1.1, 'oak'), rod([1.2, .32, 1.6], [1.2, 1.68, D - 2.6], .5, 'oak', {noLine: true}));
    s.push(rod([.45, .48, D - .6], [1.86, .48, D - 1.4], 1, 'oak'), rod([.45, 1.52, D - .6], [1.52, 1.52, D - .9], 1, 'oak'));      // the stringers, snapped off
    for (let k = 0; k < 7; k++){ const x = .56 + k*.17, y1 = k > 4 ? 1.1 + (k - 5)*.2 : 1.86; if (k === 3) continue; s.push(box(x, .14, D, x + .15, y1, D + 1.1, k % 2 ? 'grey' : 'wood')); }
    s.push(obox([1.68, 1.1, D - 4], [.62, 0, -.785], [0, 1, 0], [.785, 0, .62], 4.6, 6, .55, 'grey'), obox([1.6, .5, D - 5.5], [.4, .1, -.91], [-.24, .97, 0], [.88, .21, .42], 5.5, 3.2, .55, 'wood', {noLine: true}));      // boards hanging into the stream
    s.push(rod([.66, .3, D + 1], [.66, 1.7, D + 16], .7, 'wood'), rod([.66, 1.7, D + 1], [.66, .3, D + 16], .7, 'wood'), rod([.62, .3, D + 13], [.7, 1.7, D + 4], .2, 'rope', {noLine: true}));      // the way barred
    return {w: 2, h: 2, solids: s}; },
  ferryboat: (v) => { const s = [], T = 9, inner = box(.56, .33, 2.4, 2.44, 1.67, 60, 'oak');
    s.push(box(.45, .22, 0, 2.55, 1.78, T, 'oak', {cut: [inner]}));
    for (const sg of [-1, 1]){ const x0 = sg > 0 ? 2.55 : .45, dx = .4*sg, dz = 6.4, L = Math.hypot(dx*K, dz), u = [dx*K/L, 0, dz/L];
      s.push(obox([x0 + dx/2, 1, 1.3 + dz/2], u, [0, 1, 0], [-u[2], 0, u[0]], L/2, .74*K, .9, 'wood'));
      s.push(obox([x0 + dx/2, 1, 1.3 + dz/2 - .9], u, [0, 1, 0], [-u[2], 0, u[0]], L/2, .78*K, .6, 'soot', {noLine: true})); }
    s.push(box(.44, .21, 0, 2.56, 1.79, 2, 'soot', {noLine: true, cut: [box(.54, .31, -1, 2.46, 1.69, 60, 'soot')]}));      // the tarred band, wet
    s.push(box(.42, .19, 5.2, 2.58, 1.81, 6.3, 'char', {noLine: true, cut: [box(.5, .27, 0, 2.5, 1.73, 60, 'char')]}));      // the rubbing strake
    s.push(box(.43, .2, T, 2.57, 1.8, T + 1.1, 'wood', {cut: [box(.58, .35, 0, 2.42, 1.65, 60, 'wood')]}));      // the gunwale's cap
    s.push(box(.56, .33, 2.4, 2.44, 1.67, 3.1, 'wood', {noLine: true}));      // the floor boards
    for (const x of [.95, 1.5, 2.05]) for (const y of [.36, 1.6]) s.push(box(x - .04, y, 3, x + .04, y + .04, T, 'oak', {noLine: true}));      // knees
    s.push(cyl(1.5, .3, .07, 3, 20, 'oak'), rod([1.5, .22, 20], [1.5, .38, 20], 2.6, 'iron', {cut: [rod([1.5, .14, 20], [1.5, .46, 20], 1.5, 'iron')]}));      // the rope post and its ring
    for (const x of [.62, 2.38]) s.push(box(x - .05, 1.5, T + 1, x + .05, 1.62, T + 2.4, 'iron', {noLine: true}));      // cleats
    if (v & 1) s.push(rod([.62, 1.55, T + 1.8], [2.7, 1.5, T + 2.6], .6, 'wood', {noLine: true}));      // the pole, stowed
    return {w: 3, h: 2, solids: s}; },
  /* the crossings' proposals of iq-m5-146, built (iq-m5-216; the user: yes to all four), each with its front to +y as
     built and turned to its road by the placer (src/world/place.js face); a person stands about 25 high, water at z 0:
     - the ferryman's hut (2x2): plank walls on a stone footing, a reed-thatched roof (look 1: stone slates, for the hard
       country) with its ridge roll, a squat stone chimney at the back, a shuttered window, a plank door, a bench by it,
       a spare pole and an oar against the wall, a coil of rope on a peg;
     - the ferry bell (1x1): two posts and a crossbeam under a little lean-to hood, a bronze bell hung from the beam with
       its clapper and its pull rope down the front, a stone footing; looks 2 and 4 the bell swung one way and the other
       (drawn by view/crossart.js while it is rung);
     - a ford's depth post (1x1, in the water): a squared oak post set in the bed, tarred where it is wet, white bands
       painted up it a foot apart with black notches between, the flood's mark in red near the top, an iron cap, weed
       caught at its foot;
     - a wayside cross (1x1): a timber cross on a stepped stone plinth under a small gabled hood, a posy and a candle
       stub at its foot, a ribbon tied to the arm;
     - the washed-out bridge a week on: the stub mended (bridgestub look 2: a new trestle bent, the stringers whole, the
       deck boarded to its end, rails on posts, in fresh timber), the span between (bridgedeck, 1x2: a bent of two piles
       and its cap in the stream, stringers, boards and rails), the work while it is mended (bridgework, 1x2: a new bent
       raised in the stream, scaffold poles lashed to it, a plank across, a block and tackle on shear legs), and the
       timber at the bank (banktimber, 2x1: sawn baulks on bearers under planks, a sawhorse with a half-sawn log) */
  ferryhut: (v) => { const s = [], rf = v & 1 ? 'slate' : 'thatch';
    s.push(box(.1, .14, 0, 1.9, 1.76, 3, 'rstone'), box(.16, .2, 3, 1.84, 1.7, 29, 'grey', {cut: [box(.82, 1.5, 3, 1.22, 1.9, 25, 'grey')]}));
    for (const x of [.16, 1.78]) for (const y of [.2, 1.64]) s.push(box(x, y, 3, x + .06, y + .06, 29, 'oak', {noLine: true}));      // the corner posts
    s.push(box(.84, 1.62, 3, 1.2, 1.66, 25, 'oak'), box(.84, 1.66, 13, 1.2, 1.68, 14.4, 'iron', {noLine: true}), cyl(1.12, 1.69, .03, 15, 16.4, 'iron', {noLine: true}));      // the plank door, its strap and latch
    s.push(box(.3, 1.69, 13, .62, 1.71, 20, 'soot', {noLine: true}), box(.22, 1.7, 13, .3, 1.78, 20, 'wood'), box(.28, 1.68, 20, .64, 1.74, 21.4, 'oak'));      // the window, its shutter open, its lintel
    s.push(gable(0, .04, 2, 1.88, 28, 47, 'x', rf), rod([0, .96, 47.5], [2, .96, 47.5], 1.8, rf === 'thatch' ? 'straw' : 'rstone3'));
    s.push(box(1.36, .3, 33, 1.66, .6, 54, 'rstone2'), box(1.32, .26, 54, 1.7, .64, 56, 'rstone3'));
    s.push(box(.26, 1.8, 0, .7, 1.96, 5, 'oak'), box(.28, 1.82, 0, .34, 1.94, 4, 'oak', {noLine: true}), box(.62, 1.82, 0, .68, 1.94, 4, 'oak', {noLine: true}));      // the bench by the door
    s.push(rod([1.5, 1.84, 0], [1.62, 1.76, 36], .7, 'wood'), rod([1.74, 1.84, 0], [1.8, 1.77, 27], .7, 'oak'), obox([1.74, 1.83, 4], [0, 0, 1], [1, 0, 0], [0, 1, 0], 4, 1.6, .5, 'oak'));      // a spare pole and an oar
    s.push(ell(.6, 1.74, 23, .14, .05, 2.4, 'rope', {cut: [ell(.6, 1.74, 23, .07, .1, 1.2, 'rope')]}));      // a coil of rope on its peg
    return {w: 2, h: 2, solids: s, chim: [[1.51, .45, 56]], dims: {door: 25}}; },
  ferrybell: (v) => { const s = [], sw = (v & 6) === 2 ? -1 : (v & 6) === 4 ? 1 : 0, bx = .5 + sw*.07, bz = Math.abs(sw)*1.2;
    s.push(box(.12, .3, 0, .88, .7, 2.2, 'rstone2', {noLine: true}));
    for (const x of [.2, .8]) s.push(box(x - .05, .45, 2, x + .05, .55, 38, 'oak'), rod([x, .32, 2], [x, .46, 16], .9, 'oak', {noLine: true}));
    s.push(box(.12, .42, 36, .88, .58, 39, 'oak'), pent(.08, .3, .92, .74, 44, 39, 'y', 'wood'));
    s.push(box(.47, .47, 31, .53, .53, 36, 'iron'));      // the hanger
    s.push(cone(bx, .5, .19, .12, 21 + bz, 26 + bz, 'gold'), cone(bx, .5, .12, .09, 26 + bz, 30 + bz, 'gold'), sph(bx, .5, 30 + bz, 2.4, 'gold'), cyl(bx, .5, .2, 20.4 + bz, 21.6 + bz, 'gold'));      // (a working bell kept bright: the green bronze of the foundry's read as a lump)
    s.push(sph(bx + sw*.06, .5, 21 + bz, 1.1, 'iron', {noLine: true}));      // the clapper below the lip
    s.push(rod([bx, .58, 21 + bz], [.52, .7, 6], .35, 'rope', {noLine: true}), ell(.52, .7, 5.2, .03, .03, 1.4, 'rope', {noLine: true}));      // the pull rope
    return {w: 1, h: 1, solids: s}; },
  depthpost: (v) => { const s = [], H = 34;
    s.push(box(.42, .42, 0, .58, .58, H, 'oak'), box(.415, .415, 0, .585, .585, 4, 'soot', {noLine: true}));
    for (let k = 0; k < 4; k++){ const z = 6 + k*5.5; s.push(box(.41, .41, z, .59, .59, z + 2.8, 'cream', {noLine: true})); }
    s.push(box(.41, .41, 28, .59, .59, 31, 'red', {noLine: true}), box(.4, .4, H, .6, .6, H + 1.4, 'iron'));
    s.push(ell(.5, .58, .6, .16, .08, 1.2, 'turf', {noLine: true, noShadow: true}), rod([.44, .6, .4], [.36, .66, 2.4], .5, 'willow', {noLine: true}));      // weed caught at its foot
    return {w: 1, h: 1, solids: s}; },
  waycross: (v) => { const s = [];
    s.push(box(.24, .26, 0, .76, .74, 3, 'rstone2'), box(.32, .34, 3, .68, .66, 6, 'rstone'));
    s.push(box(.44, .45, 6, .56, .57, 37, 'oak'), box(.22, .45, 25, .78, .57, 29, 'oak'));
    for (const x of [.24, .76]) s.push(rod([x, .51, 31], [.5, .51, 36.5], .6, 'oak', {noLine: true}));      // the braces under the hood
    s.push(gable(.14, .34, .86, .7, 36.5, 42, 'x', 'wood'), box(.47, .56, 26, .53, .58, 28.2, 'gold', {noLine: true}));      // the hood over it, broader than the arms; a small boss on the crossing
    s.push(sph(.4, .7, 7, 1.6, 'flowers', {noLine: true}), cyl(.6, .66, .03, 6, 8.4, 'cream', {noLine: true}));      // a posy and a candle stub on the step
    s.push(rod([.68, .56, 27.6], [.72, .6, 20], .4, 'red', {noLine: true}));      // a ribbon tied to the arm
    return {w: 1, h: 1, solids: s}; },
  bridgedeck: (v) => { const s = [], D = 11;
    for (const y of [.32, 1.68]) s.push(cyl(.5, y, .09, 0, D - 2.4, 'newwood'), cyl(.5, y, .1, 0, 2, 'soot', {noLine: true}));
    s.push(box(.4, .14, D - 2.4, .6, 1.86, D - 1.1, 'newwood'), rod([.5, .32, 1.6], [.5, 1.68, D - 2.6], .5, 'newwood', {noLine: true}));
    for (const y of [.48, 1.52]) s.push(box(0, y - .06, D - 1.1, 1, y + .06, D, 'newwood', {noLine: true}));
    for (let k = 0; k < 6; k++){ const x = .015 + k*.165; s.push(box(x, .14, D, x + .15, 1.86, D + 1.1, k % 3 === 1 ? 'wood' : 'newwood')); }
    for (const y of [.16, 1.84]){ s.push(box(.46, y - .04, D + 1, .54, y + .04, D + 13, 'newwood'), box(0, y - .03, D + 11, 1, y + .03, D + 12.4, 'newwood', {noLine: true})); }
    return {w: 1, h: 2, solids: s}; },
  bridgework: (v) => { const s = [], D = 11;
    for (const y of [.32, 1.68]) s.push(cyl(.5, y, .09, 0, D - 2.4, 'newwood'), cyl(.5, y, .1, 0, 2, 'soot', {noLine: true}));
    s.push(box(.4, .14, D - 2.4, .6, 1.86, D - 1.1, 'newwood'), rod([.5, .32, 1.6], [.5, 1.68, D - 2.6], .5, 'newwood', {noLine: true}));
    s.push(box(.2, .2, 5, .8, .44, 6, 'grey'));      // a plank laid across from the bank to stand on
    for (const [p, q] of [[[.2, .2, 0], [.36, .9, 30]], [[.2, 1.8, 0], [.36, 1.1, 30]]]) s.push(rod(p, q, .7, 'grey'));      // shear legs over the bent
    s.push(sph(.36, 1, 30, 1.2, 'rope', {noLine: true}), rod([.36, 1, 29], [.38, 1, 16], .3, 'rope', {noLine: true}), box(.32, .96, 13.6, .42, 1.04, 16, 'oak'));      // the lashing, the tackle's rope and its block
    s.push(obox([.82, 1, D - .4], [1, 0, 0], [0, 1, 0], [0, 0, 1], .18*K, .07*K, .9, 'newwood'), obox([.5, .6, 7], [0, .8, .6], [1, 0, 0], [0, -.6, .8], 6, .05*K, .5, 'newwood', {noLine: true}));      // a stringer laid ready, a brace pegged on
    return {w: 1, h: 2, solids: s}; },
  banktimber: (v) => { const s = [];
    for (const y of [.24, .72]) s.push(box(.02, y - .05, 0, 1.4, y + .05, 1.4, 'oak', {noLine: true}));
    for (const [x, z] of [[.24, 5], [.68, 5], [1.12, 5], [.46, 11.4], [.9, 11.4]]) log(x, .12, .84, z, 3.9, s);      // trimmed trunks, their cut ends to the light
    for (const [x, sg] of [[1.6, -1], [1.9, 1]]) for (const y of [.3, .7]) s.push(rod([x, y, 0], [x + sg*-.08, .5, 9], .9, 'oak', {noLine: true}));      // the sawhorse's legs
    log(1.75, .24, .84, 11, 2.4, s); s.push(box(1.56, .52, 8, 1.96, .54, 17, 'steel', {noLine: true}));      // its log, half sawn, the saw in the cut
    s.push(ell(1.75, .5, .2, .28, .2, .5, 'hay', {noLine: true, noShadow: true}));      // sawdust
    return {w: 2, h: 1, solids: s}; },
  /* Gull Rock (iq-m5-189, sm-island-run), built bow or front to +x / +y like the second batch's boats:
     - a fishing smack (look 0 under sail: the tan-barked lugsail set on its yard; 1 moored, the sail furled on the boom):
       a clinker hull tarred below and painted along its sheer strake, its floor at a hand above the water (the deck the
       Company sits on, view/crossart.js DECK), two thwarts, the mast stepped forward, the tiller and rudder astern, a heap
       of nets and a creel in the bows;
     - a grey seal hauled out on the rocks (look 0 lying flat, 1 its head up, 2 a pale pup), two cells long, a person's
       length and more;
     - the wreck on the rocks: a broken hull heeled on a reef, its far side's ribs and strakes still standing, the near side
       stove in to stubs, the stem post up, the snapped mast lying across, weed and barnacles at the waterline;
     - the hermit's cell: a beehive hut of unmortared stone, each course corbelled in over the last, its low doorway
       (dark inside) on its front with a lintel stone, a small stone cross beside it */
  gullsmack: (v) => { const s = [], k = v & 1, T = 10, inner = ell(2, 1, T + 1, 1.78, .64, 8, 'wood'), top = box(-1, -1, T, 5, 3, 80, 'wood'), under = box(-1, -1, -40, 5, 3, 0, 'wood');
    s.push(ell(2, 1, T, 1.96, .8, 12, 'wood', {cut: [top, under, inner]}));
    s.push(ell(2, 1, T, 1.97, .81, 12, 'black', {noLine: true, cut: [box(-1, -1, 5, 5, 3, 80, 'wood'), under, inner]}));      // tarred below the wale
    s.push(ell(2, 1, T, 1.975, .815, 12, 'red', {noLine: true, cut: [top, box(-1, -1, -40, 5, 3, 7.6, 'wood'), inner]}));     // the painted sheer strake
    s.push(box(.55, .45, 3, 3.45, 1.55, 3.6, 'wood', {noLine: true}));      // the floor boards
    for (const x of [1.35, 2.35]) s.push(box(x - .1, .32, 6, x + .1, 1.68, 6.9, 'oak', {noLine: true}));      // thwarts
    s.push(cyl(2.95, 1, .075, 3, 74, 'oak'), cyl(2.95, 1, .085, 70, 72, 'iron', {noLine: true}));      // the mast
    if (!k){ s.push(box(1.05, .975, 19, 2.88, 1.025, 62, 'tanbark'));      // the sail set: a lugsail aft of the mast
      for (const z of [27, 35]) s.push(box(1.08, .96, z, 2.86, 1.04, z + .6, 'oak', {noLine: true, noShadow: true}));      // reef bands
      s.push(rod([3.1, 1, 61], [.95, 1, 68], 1.1, 'oak'), rod([2.95, 1, 19], [1.0, 1, 18.5], 1, 'oak'), rod([2.95, 1, 72], [.6, 1, 11], .3, 'rope', {noLine: true})); }
    else s.push(rod([2.95, 1, 16], [.9, 1, 14], 1.1, 'oak'), ell(1.9, 1, 16.5, .95, .12, 1.8, 'tanbark'), rod([2.95, 1, 72], [.6, 1, 11], .3, 'rope', {noLine: true}));      // furled on the boom
    s.push(rod([3.92, 1, 10], [3.98, 1, 15], 1.2, 'oak'), rod([.12, 1, 2], [.06, 1, 12], 1.6, 'oak'), box(.0, .94, 0, .14, 1.06, 9, 'oak'), rod([.1, 1, 11], [.75, 1, 12.5], .8, 'oak'));      // stem head, sternpost, rudder, tiller
    s.push(ell(3.3, 1.05, 4.6, .32, .3, 2, 'rope', {noLine: true}), box(3.0, .55, 3.6, 3.25, .8, 7, 'straw'));      // the nets in the bows, a creel
    return {w: 4, h: 2, solids: s}; },
  /* the water's own scenes (iq-m5-256, sim/deckmap.js): the hull round a deck whose planks lie at the water's level (the
     deck is the scene's floor, painted by view/ground.js), so the model is the sides and the ends, in two looks drawn in
     the scene's depth order (view/deckart.js): look 0 the far side, the stern and the bow's far half (behind everyone on
     the deck), look 1 the near side and the bow's near half with the stem (in front of them). Built stern at x = 0, the
     deck from x = stern to stern + L, the bow beyond it to +x; a person stands 25 high:
     - riverboat: a broad river barge, its sides of tarred oak to a man's knee with a capping rail, a painted strake, rope
       fenders on the near side, a transom stern with its rudder, the bow raked to a stem post;
     - shipdeck: a ship's waist, its black sides higher with a rail on turned posts above the bulwark, a gilt band, chain
       plates for the shrouds, a tall transom with the stern lantern, the bow's sweep to the stem and the bowsprit;
     - mast: stepped through the deck, its yard across with the sail furled on it, a shroud or two down to the side
       (look 0 a riverboat's, 1 a ship's mainmast with its top, 2 the foremast);
     - deckhouse: the master's cabin aft, planked, a door with a small window, a pitched tarred roof and a stovepipe
       (look 1 a ship's, painted and lettered with a brass lamp by the door) */
  riverboat: (v) => hullOf(v & 1, {quay: v & 2, L: 12, B: 4, bow: 2, stern: 1, side: 7, rail: 0, hull: 'oak', band: 'red', tar: 'soot', cap: 'wood'}),
  shipdeck: (v) => hullOf(v & 1, {quay: v & 2, L: 16, B: 5, bow: 3, stern: 1, side: 9, rail: 6, hull: 'black', band: 'gold', tar: 'char', cap: 'wood', ship: true}),
  mast: (v) => { const k = v % 3, H = k === 0 ? 58 : k === 1 ? 96 : 82, s = [], sail = k ? 'cream' : 'tanbark';
    s.push(cyl(.5, .5, k ? .11 : .085, 0, H, 'oak'), cyl(.5, .5, k ? .14 : .1, 0, 3, 'iron', {noLine: true}));      // the mast, its partners at the deck
    const yz = H*.82; s.push(rod([.5, .02, yz], [.5, .98, yz], k ? 1.3 : 1, 'oak'), ell(.5, .5, yz - 2.2, .07, .44, 2.6, sail));      // the yard across the beam, the sail furled under it
    if (k === 1) s.push(box(.3, .3, H*.66, .7, .7, H*.66 + 2.4, 'wood'));      // the top
    for (const y of [.04, .96]) s.push(rod([.5, .5, H*.75], [.5, y, 2], .35, 'rope', {noLine: true}));      // shrouds down to the sides
    s.push(rod([.5, .5, H], [.56, .5, H + 6], .6, k ? 'red' : 'blue', {noLine: true}));      // a pennant
    return {w: 1, h: 1, solids: s}; },
  deckhouse: (v) => { const k = v & 1, s = [], wall = k ? 'cream' : 'wood', roof = k ? 'wood' : 'soot', Hh = 26;
    s.push(box(.08, .1, 0, 1.92, 1.9, Hh, wall), box(.04, .06, Hh, 1.96, 1.94, Hh + 1.4, 'oak'));
    s.push(pent(.0, .02, 2, 1.98, Hh + 7, Hh + 1.4, 'x', roof));
    s.push(box(1.92, .55, 0, 1.96, 1.2, 21, 'oak'), box(1.95, .68, 13, 1.97, 1.07, 18, 'lampglass', {noLine: true}));      // the door and its little window, forward
    s.push(cyl(.5, 1.4, .07, Hh + 3, Hh + 14, 'iron'), cyl(.5, 1.4, .09, Hh + 13, Hh + 14.5, 'iron', {noLine: true}));      // the stovepipe
    if (k) s.push(box(1.94, 1.3, 15, 2, 1.45, 19, 'gold', {noLine: true}), box(1.92, .12, 20, 1.95, .5, 23, 'red', {noLine: true}));      // the brass lamp, a painted board
    return {w: 2, h: 2, solids: s}; },
  seal: (v) => { const k = v % 3, m = k === 2 ? 'sealpup' : 'seal', f = k === 2 ? .68 : 1, s = [], cut = {cut: [box(-1, -1, -20, 3, 2, 0, m)]};
    const X = x => 1 - (1 - x)*f;
    s.push(ell(X(.9), .5, 3.4*f, .78*f, .26*f, 3.8*f, m, cut));      // the body, fat and tapering
    s.push(ell(X(.3), .5, 2*f, .3*f, .17*f, 2.2*f, m, cut));      // the hindquarters
    if (k === 1) s.push(ell(X(1.66), .5, 8.6*f, .17*f, .14*f, 3.6*f, m), ell(X(1.82), .5, 9*f, .1*f, .09*f, 1.6*f, 'dark', {noLine: true}));      // the head up, looking about
    else s.push(ell(X(1.72), .5, 3.2*f, .2*f, .16*f, 2.6*f, m, cut), ell(X(1.9), .5, 3.1*f, .1*f, .09*f, 1.5*f, 'dark', {noLine: true}));      // the head laid down
    for (const sd of [-1, 1]) s.push(rod([X(.08), .5 + sd*.05*f, 1*f], [X(-.08), .5 + sd*.2*f, .8*f], 1.1*f, m, {noLine: true}), ell(X(1.25), .5 + sd*.27*f, 1.2*f, .14*f, .06*f, .8*f, m, {noLine: true}));      // the tail's flippers, the fore-flippers
    if (k !== 2) for (const [x, y] of [[.7, .32], [1.05, .3], [.9, .38]]) s.push(ell(X(x), y, 5.6*f, .05, .04, .6, 'dark', {noLine: true, noShadow: true}));      // its mottling
    return {w: 2, h: 1, solids: s}; },
  wreck: (v) => { const s = [], tilt = x => .9 + (x - 2)*.05;
    s.push(ell(2, 1, 0, 1.95, .9, 5, 'searock', {cut: [box(-1, -1, -20, 5, 3, 0, 'searock')]}), ell(.7, 1.5, 0, .55, .4, 7, 'searock', {cut: [box(-1, -1, -20, 5, 3, 0, 'searock')]}));      // the reef she broke on
    s.push(rod([.35, 1.1, 5], [3.6, .95, 6.5], 1.8, 'char'), rod([3.6, .95, 6.5], [3.92, .9, 26], 1.8, 'char'));      // keel and stem post
    for (let i = 0; i < 8; i++){ const x = .6 + i*.4, h = 22 - Math.abs(i - 3.5)*2.2, y0 = tilt(x);
      s.push(rod([x, y0, 6], [x, .3, 12], 1.1, 'wood', {noLine: true}), rod([x, .3, 12], [x, .22, h], 1.1, 'wood', {noLine: true}));      // the far side's ribs, standing
      if (i % 2 === 0) s.push(rod([x, y0, 6], [x, 1.5, 9 + (i % 3)], 1, 'wood', {noLine: true})); }      // the near side's, stove in to stubs
    for (const [z, a, b] of [[10, .5, 2.4], [10, 2.8, 3.5], [15, .9, 3.2], [19, 1.6, 2.6]]) s.push(box(a, .18, z, b, .3, z + 2.6, 'wood'));      // the far side's strakes, with their gaps
    s.push(rod([.5, 1.75, 2.5], [3.4, 1.35, 6], 1.4, 'oak'), rod([3.4, 1.35, 6], [3.75, 1.3, 6.6], .9, 'oak', {noLine: true}));      // the mast, snapped and lying across
    for (const [x, y, r] of [[.9, 1.3, .3], [2.6, 1.55, .35], [1.8, .4, .25], [3.2, .7, .2]]) s.push(ell(x, y, 3.5, r, r*.6, 1.4, 'moss', {noLine: true}));      // weed at the waterline
    for (const [x, y] of [[1.2, .3], [2.2, .28], [3, .32]]) s.push(ell(x, y, 8, .08, .03, .8, 'pale', {noLine: true, noShadow: true}));      // barnacles
    return {w: 4, h: 2, solids: s}; },
  // the sea cave's mouth under Gull Rock's cliff: a shoulder of the same dark shore rock, a tall black mouth, a tide pool
  // before it, weed and wrack along the wet line (the cliff itself is the scene's natural rock either side)
  seacave: (v) => { const s = [], under = box(-1, -1, -40, 4, 3, 0, 'searock');
    s.push(ell(1.5, .95, 0, 1.5, .95, 40, 'searock', {cut: [under]}), ell(.35, 1.2, 0, .5, .6, 24, 'searock', {cut: [under]}), ell(2.7, 1.15, 0, .45, .65, 28, 'searock', {cut: [under]}));
    s.push(ell(1.5, 1.72, 0, .62, .22, 26, 'soot', {noLine: true, cut: [under]}), ell(1.5, 1.86, 0, .5, .1, 18, 'dark', {noLine: true, noShadow: true, cut: [under]}));      // the mouth, black within
    s.push(ell(1.5, 1.93, .2, .6, .07, .5, 'dwater', {noLine: true, noShadow: true}));      // the tide pool's skin at its foot
    for (const [x, y, r] of [[.6, 1.7, .22], [2.4, 1.75, .25], [1.0, 1.9, .14]]) s.push(ell(x, y, 2, r, r*.7, 2.6, 'searock'));
    for (const [x, y] of [[.85, 1.78], [2.1, 1.82], [1.5, 1.98]]) s.push(ell(x, y, 1, .2, .06, 1, 'moss', {noLine: true}));
    return {w: 3, h: 2, solids: s}; },
  hermitcell: (v) => { const s = [], c = 1, door = box(.82, 1.3, 0, 1.18, 2.2, 12.5, 'searock');
    for (let k = 0; k < 10; k++){ const z = k*3.5, r = .86*(1 - Math.pow(k/10.5, 1.7)); s.push(cyl(c, c, r, z, z + 3.5, k % 2 ? 'rstone3' : 'rstone2', {cut: [door]})); }
    s.push(cyl(c, c, .14, 35, 37.5, 'searock'));      // the capstone
    s.push(box(.84, 1.3, 0, 1.16, 1.36, 12, 'soot', {noLine: true}), box(.76, 1.74, 12, 1.24, 1.9, 14, 'searock'));      // dark within, the lintel
    s.push(box(1.62, .2, 0, 1.94, .5, 2.5, 'rstone3'), box(1.74, .3, 2.5, 1.82, .38, 20, 'rstone2'), box(1.74, .2, 13, 1.82, .48, 15.5, 'rstone2'));      // a little stone cross on its step
    return {w: 2, h: 2, solids: s}; },
  barrowmound: (v) => { const pass = box(1.3, 1.45, -1, 1.7, 2.4, 11, 'turf'), s = [ell(1.5, 1, 0, 1.46, .86, 21, 'turf', {cut: [box(-1, -1, -40, 4, 3, 0, 'turf'), pass]}), box(1.3, 1.45, 0, 1.7, 1.52, 11, 'soot', {noLine: true})];
    for (let i = 0; i < 5; i++){ const x = .5 + i*.5, y = .45 + (i % 2)*.12; s.push(ell(x, y, 19 - Math.abs(i - 2)*3.5, .3, .2, 2.4, i % 2 ? 'moss' : 'grass', {noLine: true})); }
    s.push(box(1.16, 1.76, 0, 1.3, 1.92, 13, 'dark'), box(1.7, 1.76, 0, 1.84, 1.92, 13, 'dark'), box(1.1, 1.72, 12.5, 1.9, 1.96, 16, 'dark'));
    for (const [x, y] of [[.3, 1.35], [.85, 1.8], [2.15, 1.8], [2.72, 1.3]]) s.push(ell(x, y, 1.5, .1, .08, 2.2, (x*7 | 0) % 2 ? 'rstone' : 'rstone2'));
    if (v & 1) s.push(box(2.55, .35, 0, 2.7, .5, 10, 'rstone'));
    return {w: 3, h: 2, solids: s}; },
  /* a common room's snug (iq-m5-269): a high-backed panelled screen of dark oak, its top rail and a post at each end,
     shutting a corner table off from the room; front to +y, turned by the placer */
  snugscreen: (v) => { const s = [box(0, .44, 0, 1, .56, 11, 'oak'), box(-.02, .42, 22, 1.02, .58, 24, 'wood'), box(0, .42, 11, 1, .58, 12.4, 'wood')];
    for (const x of [0, .455, .91]) s.push(box(x, .42, 0, x + .09, .58, 25, 'wood'));
    for (const x of [.27, .73]) s.push(rod([x, .5, 12], [x, .5, 22], 1, 'newwood', {noLine: true}));      // open spindles above, so it reads as a screen and not a door
    for (const x of [.13, .59]) s.push(box(x, .56, 2.5, x + .28, .58, 9, 'newwood', {noLine: true}));
    return {w: 1, h: 1, solids: turn(s, v >= 4), dims: {top: 24}}; },
  /* the cellar's trap in a common room's floor (iq-m5-269): oak boards in an iron-bound frame, its ring, flush with the
     floor; the barrels are stacked beside it by the room */
  cellartrap: (v) => { const s = [box(.04, .04, 0, .96, .96, 1.2, 'stone'), box(.12, .12, 1.2, .88, .88, 1.3, 'soot', {noLine: true})];
    for (const [a, b, h] of [[.13, .48, .2], [.52, .87, .8]]) s.push(box(a, .13, 1.2, b, .87, 2.2, 'wood'), ...[.24, .68].map(y => box(Math.min(h, a + .17) - .06, y, 2.2, Math.min(h, a + .17) + .12, y + .08, 2.5, 'iron', {noLine: true})));      // two leaves in a stone kerb, strapped and hinged
    for (const x of [.42, .58]) s.push(cyl(x, .5, .055, 2.2, 2.7, 'gold', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  counter: (v) => ({w: 1, h: 1, solids: turn([box(0, .3, 0, 1, .7, 14, 'oak'), box(-.02, .26, 14, 1.02, .74, 16, 'wood'), box(.3, .38, 16, .5, .6, 18, 'gold'), box(.6, .36, 16, .72, .5, 20, 'gold')], v >= 4)}),
  // a road coach on the move (iq-m5-196, the user's point 4: a road scene met by coach has the coach in it): a lacquered
  // body hung between big rear and smaller front wheels, glazed windows and a door each side, a luggage rail and the
  // baggage on the roof, the coachman up on his box with the reins, a pair of horses on a pole; along +x like cartgo
  coachgo: (v, sd) => { const s = [], fr = v & 1, body = ['red', 'blue', 'green', 'black'][(v >> 1) % 4], coat = ['bay', 'chestnut', 'dapple', 'black'][(v >> 3) % 4], y0 = .2, y1 = .8, ym = .5, x0 = .06, x1 = 1.5;
    for (const [x, r] of [[x0 + .3, 12], [x1 - .22, 9.5]]){ for (const y of [y0 - .07, y1 + .07]) wheel(x, y, r, 'y', 'oak', s, fr ? .5 : 0); s.push(rod([x, y0 - .03, r], [x, y1 + .03, r], 1.3, 'iron', {noLine: true})); }
    s.push(box(x0 + .02, ym - .08, 9, x1 + .08, ym + .08, 11.5, 'oak'));                                                     // the perch under it all
    s.push(box(x0 + .1, y0, 13, x1 - .12, y1, 20, 'oak'), box(x0 + .08, y0 + .01, 20, x1 - .1, y1 - .01, 37, body));          // the body: its boot below, the lacquered box above
    s.push(box(x0 + .05, y0 - .02, 37, x1 - .07, y1 + .02, 39.5, 'black'), box(x0 + .2, y0 + .06, 39.5, x1 - .3, y1 - .06, 45, 'canvas'), box(x0 + .5, y0 + .14, 45, x0 + .8, y1 - .14, 48.5, 'leather'));      // the roof, the baggage under its cloth
    for (const y of [y0 - .015, y1 + .015]){ const ys = y < ym ? y - .012 : y + .012;
      s.push(box(x0 + .22, ys - .006, 26, x0 + .58, ys + .006, 34, 'soot', {noLine: true}), box(x0 + .9, ys - .006, 26, x1 - .26, ys + .006, 34, 'soot', {noLine: true}));      // the windows, dark glass
      s.push(box(x0 + .64, ys - .008, 21, x0 + .84, ys + .008, 35.5, 'black', {noLine: true}), box(x0 + .8, ys - .012, 27, x0 + .82, ys + .012, 28.5, 'gold', {noLine: true}));      // the door and its handle
      s.push(rod([x0 + .6, y < ym ? y - .05 : y + .05, 16], [x0 + .84, y < ym ? y - .05 : y + .05, 16], .8, 'iron', {noLine: true})); }      // the step
    s.push(box(x1 - .14, y0 + .06, 31, x1 + .14, y1 - .06, 33, 'wood'), box(x1 + .1, y0 + .06, 22, x1 + .14, y1 - .06, 31, 'oak'));      // the coachman's box and its footboard
    { const dx = x1; s.push(ell(dx, ym, 39, .13, .12, 7, 'blue'), sph(dx + .02, ym, 48.5, 3.4, 'skin'), cone(dx + .02, ym, .15, .1, 50.5, 55, 'black'), rod([dx + .05, ym - .1, 38], [dx + .32, ym - .08, 35], 1, 'blue', {noLine: true}), rod([dx + .05, ym + .1, 38], [dx + .32, ym + .08, 35], 1, 'blue', {noLine: true})); }
    s.push(rod([x1 + .08, ym, 11], [x1 + 1.5, ym, 20], 1.3, 'oak'));                                                          // the pole between the pair
    for (const y of [ym - .2, ym + .2]){ horse(x1 + .3, y, coat, fr, s); s.push(rod([x1 + .95, y, 21], [x1 + .1, y, 14], .55, 'leather', {noLine: true}), rod([x1 + 1.3, y, 33], [x1 + .4, y, 36], .45, 'leather', {noLine: true})); }      // the traces and the reins
    for (const y of [y0 - .02, y1 + .02]) s.push(sph(x1 - .1, y, 34, 1.6, 'lampglass'));                                       // the lamps by the box
    return {w: 4, h: 1, solids: s, noShadow: false}; },
  // a horse and cart on the move (frame: legs, and the wheels turned half a spoke), along +x; the caller turns it for the other ways
  cartgo: (v, sd) => { const s = [], kind = ['hay', 'barrels', 'cover', 'produce', 'sacks', 'crates'][(v >> 1) % 6]; cart({x0: 0, len: 1.4, y0: .18, wid: .66, kind, four: kind === 'hay' || kind === 'cover', sd, bz: 12, wheel: 10, side: kind === 'hay' ? 3 : 5, horse: 1, coat: ['bay', 'chestnut', 'dapple', 'black'][(v >> 3) % 4], frame: v & 1, driver: ['blue', 'red', 'green', 'ochre'][(v >> 2) % 4]}, s);
    return {w: 4, h: 1, solids: s, noShadow: false}; },  /* ---- more variety (iq-m5-029): trees by kind, the street's and the yard's things, the guild's training gear ---- */
  // a broad oak: a stout trunk and boughs under a crown of lumpy foliage (2x2)
  oak: (v, sd) => { const s = [], c = 1, m = ['oakleaf', 'leaf', 'oakleaf', 'hedge'][v % 4], big = v % 2 === 0;
    s.push(cone(c, c, .21, .13, 0, 26, 'bark'));
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + .5 + hh(k, sd, 11)*.6; s.push(ell(c + Math.cos(a)*.16, c + Math.sin(a)*.16, 1, .14, .14, 2.6, 'bark'));
      if (k < 3) s.push(rod([c, c, 18 + k*2], [c + Math.cos(a)*.5, c + Math.sin(a)*.5, 34 + k*2], 2.4 - k*.3, 'bark')); }
    crown(c, c, big ? 41 : 37, big ? 1 : .86, big ? 15 : 13, 8, m, sd, s);
    return {w: 2, h: 2, solids: s}; },
  // a birch: a slim white trunk (two from v 1), a light airy crown; gold in autumn (v 2, 3)
  birch: (v, sd) => { const s = [], c = .5, m = v >= 2 ? 'goldleaf' : 'birchleaf';
    s.push(cone(c, c, .09, .055, 0, 36, 'birch'), rod([c, c, 22], [c + .16, c - .08, 30], 1, 'birch'));
    if (v % 2){ s.push(rod([c + .04, c + .04, 0], [c + .22, c + .16, 32], 2, 'birch')); crown(c + .2, c + .15, 32, .24, 8, 3, m, sd + 7, s, {flat: .9}); }
    crown(c, c, 33, .44, 14, 7, m, sd, s, {flat: .95});
    if (v >= 2) fallen(c, c, .55, 'goldleaf', sd, 8, s);
    return {w: 1, h: 1, solids: s}; },
  // a weeping willow by the water: a short trunk, a dome, curtains of hanging fronds (2x2)
  willow: (v, sd) => { const s = [], c = 1;
    s.push(cone(c, c, .22, .15, 0, 16, 'bark'));
    for (let k = 0; k < 3; k++){ const a = k*2.1 + .3; s.push(rod([c, c, 12], [c + Math.cos(a)*.45, c + Math.sin(a)*.45, 30], 2, 'bark')); }
    s.push(ell(c, c, 33, .66, .66, 11, 'willow'), ell(c, c, 40, .4, .4, 8, 'willow'));
    const n = 14 + (v % 2)*2; for (let k = 0; k < n; k++){ const a = (k + hh(k, sd, 1)*.6)/n*Math.PI*2, rr = .6 + .14*hh(k, sd, 2); s.push(ell(c + Math.cos(a)*rr, c + Math.sin(a)*rr, 22 + hh(k, sd, 3)*5, .13, .13, 13 + hh(k, sd, 4)*3, 'willow')); }
    for (let k = 0; k < 6; k++){ const a = (k + .5)/6*Math.PI*2; s.push(ell(c + Math.cos(a)*.34, c + Math.sin(a)*.34, 25, .14, .14, 11, 'willow')); }
    return {w: 2, h: 2, solids: s}; },
  // tall and narrow: a Lombardy poplar (v even) or a dark cypress (v odd)
  poplar: (v, sd) => { const s = [], c = .5;
    s.push(cyl(c, c, .05, 0, 9, 'bark'));
    if (v % 2 === 0){ s.push(ell(c, c, 34, .25, .25, 27, 'leaf'), ell(c + .07, c - .05, 20, .19, .19, 12, 'leaf'), ell(c - .06, c + .07, 44, .16, .16, 13, 'leaf'), ell(c + .02, c + .02, 58, .1, .1, 8, 'leaf')); }
    else s.push(ell(c, c, 30, .24, .24, 22, 'yew'), cone(c, c, .19, .02, 40, 64, 'yew'), ell(c + .06, c + .05, 22, .17, .17, 11, 'yew'), ell(c - .05, c - .04, 44, .14, .14, 11, 'yew'));
    return {w: 1, h: 1, solids: s}; },
  // an autumn tree: orange (v 0), red (1) or gold (2), leaves fallen round it
  autumntree: (v, sd) => { const s = [], c = .5, m = ['autumn', 'rust', 'goldleaf'][v % 3];
    s.push(cone(c, c, .09, .06, 0, 18, 'bark'), rod([c, c, 13], [c - .2, c + .1, 24], 1.5, 'bark'), rod([c, c, 15], [c + .2, c - .05, 26], 1.5, 'bark'));
    crown(c, c, 31, .56, 12, 6, m, sd, s, {dots: [['rust', 'goldleaf', 'autumn'][v % 3], .07]});
    fallen(c, c, .55, m, sd, 10, s);
    return {w: 1, h: 1, solids: s}; },
  // a blossom tree in spring (redrawn in the polish sweep, 30 Oct, as the oaks and birches are): a flared foot, a
  // crooked dark trunk that forks into two leaders, boughs out to a layered crown of blossom in clumps (a clump at each
  // bough's end, one over the top), the new leaves showing among the flowers; pink (v even) or white (v odd); petals
  // fallen in the grass beneath
  blossomtree: (v, sd) => { const s = [], c = .5, m = v % 2 ? 'wblossom' : 'blossom', h = (a, b) => hh(a, b, 500 + v % 2);
    for (let k = 0; k < 3; k++){ const a = k*2.1 + .5; s.push(ell(c + Math.cos(a)*.08, c + Math.sin(a)*.08, .8, .08, .08, 1.8, 'bark')); }
    s.push(cone(c, c, .1, .08, 0, 7, 'bark'));
    const L = [[c + .12, c + .05, 14], [c - .1, c - .06, 15]];
    s.push(rod([c, c, 6], L[0], 2.1, 'bark'), rod([c, c, 6], L[1], 2, 'bark'));
    const tips = []; for (let k = 0; k < 6; k++){ const a = (k + h(k, 1)*.5)/6*Math.PI*2, r = .36 + h(k, 2)*.14, z = 19 + h(k, 3)*6, from = L[k % 2], tip = [c + Math.cos(a)*r, c + Math.sin(a)*r, z];
      s.push(rod(from, tip, 1.2, 'bark'), rod(tip, [tip[0] + Math.cos(a)*.08, tip[1] + Math.sin(a)*.08, z + 2.5], .6, 'bark', {noLine: true})); tips.push(tip); }
    tips.forEach((t, k) => crown(t[0], t[1], t[2] + 3.5, .27 + h(k, 4)*.06, 5.5, 4, m, sd + k*7, s, {flat: .72, dots: [k % 2 ? 'leaf' : m === 'blossom' ? 'petal' : 'blossom', .06]}));
    crown(c, c, 28, .36, 6.5, 6, m, sd + 50, s, {flat: .72, dots: ['leaf', .05]});
    fallen(c, c, .9, 'petal', sd, 22, s);
    return {w: 1, h: 1, solids: s}; },
  // a fir: tiers of boughs; snow on them (v odd)
  fir: (v, sd) => { const s = [], c = .5, snow = v % 2 === 1, tall = (v >> 1) % 2;
    s.push(cyl(c, c, .06, 0, 8, 'bark'));
    const T = tall ? [[.44, 4, 22], [.37, 14, 33], [.3, 25, 44], [.22, 36, 55], [.13, 47, 66]] : [[.46, 4, 24], [.37, 16, 36], [.27, 28, 47], [.16, 40, 57]];
    for (const [r, z0, z1] of T) s.push(cone(c, c, r, .03, z0, z1, 'pine', snow ? {dots: ['snow', .42]} : null));
    if (snow){ const [r, z0, z1] = T[T.length - 1]; s.push(cone(c, c, r*.55, .02, z0 + (z1 - z0)*.45, z1 + 1, 'snow')); }
    return {w: 1, h: 1, solids: s}; },

  // a signpost where roads meet: arms pointing two or three ways
  signpost: (v, sd) => { const s = [], c = .5;
    s.push(ell(c, c, 0, .16, .16, 3, 'stone'), box(c - .05, c - .05, 0, c + .05, c + .05, 38, 'oak'), cone(c, c, .08, 0, 38, 42, 'oak'));
    const arms = [[[-.5, 34], [2.4, 28]], [[.2, 35], [1.7, 30], [3.5, 25]], [[.9, 34], [-1.2, 29]]][v % 3];
    for (const [a, z] of arms){ const u = [Math.cos(a), Math.sin(a), 0], w = [-Math.sin(a), Math.cos(a), 0];
      s.push(obox([c + u[0]*.24, c + u[1]*.24, z], u, w, [0, 0, 1], .25*K, .55, 2.6, 'wood'), obox([c + u[0]*.47, c + u[1]*.47, z], [Math.SQRT1_2*(u[0] - w[0]), Math.SQRT1_2*(u[1] - w[1]), 0], [Math.SQRT1_2*(u[0] + w[0]), Math.SQRT1_2*(u[1] + w[1]), 0], [0, 0, 1], 1.9, 1.9, 2.6, 'wood')); }
    return {w: 1, h: 1, solids: s}; },
  // a milestone by the road: squat (v 0), mossy (1), or a tall marker (2)
  milestone: (v) => { const s = [ell(.5, .5, 0, .26, .24, 2, 'turf', {noShadow: true})], k = v % 3;
    if (k < 2) s.push(box(.32, .34, 0, .68, .66, 10, 'stone', k ? {dots: ['green', .14]} : null), ell(.5, .5, 10, .18, .16, 5, 'stone', k ? {dots: ['green', .2]} : null), box(.42, .655, 4, .58, .665, 7, 'soot', {noLine: true}));
    else s.push(box(.38, .38, 0, .62, .62, 18, 'pale'), prismN(.5, .5, .17, 18, 20, 'pale', 4), cone(.5, .5, .12, .01, 20, 25, 'pale'), box(.43, .615, 9, .57, .625, 14, 'soot', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a market stall (2x1, redrawn 30 Oct): boards on trestles at a trader's waist, a cloth hung down the front in folds, a
  // shelf of stock at the back, a striped awning with a scalloped valance on posts a head above the people at the counter;
  // goods by trade: apples (0), greens (1), fish (2), cloth (3), pots and bread (4); v >= 5 turned
  stall: (v, sd, cond) => { const D = stallDecode(v), s = []; stallBody(s, .06, 1.94, D.trade, v, sd, cond, D.cloth); return {w: 2, h: 1, solids: turn(s, D.rot), dims: {counter: ST.cz, clear: ST.low - 4.6}}; },
  // a place's other stalls (iq-m5-269, src/world/identity.js STALL_SHAPES): a bare trestle under a sunshade, a timber booth
  // with its boarded roof and propped shutter; v as a stall's (its goods and cloth from 10 on)
  trestle: (v, sd, cond) => { const D = stallDecode(v), s = []; stallBody(s, .06, 1.94, D.trade, v, sd, cond, D.cloth, cond === 'burned' ? null : 'trestle'); return {w: 2, h: 1, solids: turn(s, D.rot), dims: {counter: ST.cz, clear: 31 - 4.6}}; },
  tradebooth: (v, sd, cond) => { const D = stallDecode(v), s = []; stallBody(s, .06, 1.94, D.trade, v, sd, cond, D.cloth, cond === 'burned' ? null : 'booth'); return {w: 2, h: 1, solids: turn(s, D.rot), dims: {counter: ST.cz, clear: ST.low - 4.6}}; },
  // a single trader's booth (1x1): the same stall made small, for the fairs' and the fish market's rows; trade by v % 4
  // (apples on red, greens on green, fish on blue, pots and bread on yellow), as the old flat stalls were coloured
  booth: (v, sd, cond) => { const D = v >= 10 ? stallDecode(v) : null, s = []; stallBody(s, .08, .92, D ? D.trade : [0, 1, 2, 4][v % 4], v, sd, cond, D && D.cloth); return {w: 1, h: 1, solids: s, dims: {counter: ST.cz, clear: ST.low - 4.6}}; },
  // goods stood about a town (30 Oct: the old flat sprites outdoors drawn in 3D, src/world/catalogue.js as3d): a heap of
  // sacks (f_sacks), a slatted crate (icrate), a washing line (f_washline), a mooring bollard (f_bollard), an ore tub on rails
  sacks: (v, sd) => { const s = [], k = v % 3;
    if (k === 0){ sack(.3, .3, 0, .19, true, 'burlap', s); sack(.74, .34, 0, .18, true, 'sackcloth', s); sack(.36, .74, 0, .15, false, 'sackcloth', s); }
    else if (k === 1){ for (const [x, y, m] of [[.28, .28, 'sackcloth'], [.74, .3, 'burlap'], [.3, .74, 'burlap'], [.74, .74, 'sackcloth']]) sack(x, y, 0, .18, true, m, s); }
    else { sack(.3, .32, 0, .19, true, 'burlap', s); sack(.72, .4, 0, .15, false, 'sackcloth', s); s.push(cone(.42, .76, .15, .19, 0, 7, 'burlap'), cyl(.42, .76, .2, 6, 7.6, 'sackcloth'), ell(.42, .76, 7.4, .15, .14, 2, 'hay', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // baskets of a market stall's goods, set down behind it (the round market, 30 Oct): apples (0), greens and turnips (1), fish (2)
  baskets: (v) => { const s = [], k = v % 3, fill = [['apple', 'pumpkin', 'apple'], ['cabbage', 'cabbage', 'pumpkin'], ['fish', 'fish', 'fish']][k];
    for (const [x, y, r, h, i] of [[.3, .32, .17, 8, 0], [.68, .42, .15, 7, 1], [.42, .7, .16, 7.5, 2]]){
      s.push(cone(x, y, r*.78, r, 0, h, 'straw', {cut: [cyl(x, y, r*.84, h - 2.2, h + 9, 'straw')]}), cyl(x, y, r + .012, h - 1.1, h, 'oak', {noLine: true}));
      for (let j = 0; j < 4; j++){ const a = j*1.7 + i, rr = r*.42; s.push(fill[i] === 'fish' ? ell(x + Math.cos(a)*rr*.5, y + Math.sin(a)*rr*.7, h - .5, r*.48, r*.17, 1.3, 'fish') : sph(x + Math.cos(a)*rr, y + Math.sin(a)*rr, h - .3, 2.1, fill[i])); } }
    s.push(rod([.17, .32, 7.6], [.3, .32, 13.2], .5, 'straw', {noLine: true}), rod([.3, .32, 13.2], [.43, .32, 7.6], .5, 'straw', {noLine: true}));      // the big one's handle
    return {w: 1, h: 1, solids: s}; },
  crate: (v) => { const s = [], k = v % 3; crate2(.2, .2, 0, .58, .58, 12, s, k === 2 ? 'apple' : null); if (k === 1) crate2(.28, .26, 13, .4, .4, 9, s, null, 'oak'); return {w: 1, h: 1, solids: s}; },
  washline: (v, sd) => { const s = [], C = ['cream', 'blue', 'red', 'ochre', 'cloth', 'green', 'cream'];
    for (const x of [.06, .94]) s.push(box(x - .035, .465, 0, x + .035, .535, 34, 'oak'), box(x - .035, .4, 31, x + .035, .6, 33, 'oak'));
    s.push(rod([.06, .5, 32], [.5, .5, 29.6], .45, 'rope', {noLine: true}), rod([.5, .5, 29.6], [.94, .5, 32], .45, 'rope', {noLine: true}));
    let x = .12; for (let k = 0; x < .86; k++){ const w = .12 + hh(k, sd, 31)*.12, l = 7 + hh(k, sd, 32)*7, zl = 32 - Math.sin((x + w/2)*Math.PI)*2.4, m = C[(k + v) % C.length];
      s.push(box(x, .49, zl - l, Math.min(.88, x + w), .51, zl, m)); if (hh(k, sd, 33) < .5) s.push(box(x - .03, .49, zl - 3.6, x + .03, .51, zl, m, {noLine: true}), box(x + w - .03, .49, zl - 3.6, x + w + .03, .51, zl, m, {noLine: true})); x += w + .04; }
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  bollard: (v) => ({w: 1, h: 1, solids: v % 2 ? [box(.32, .32, 0, .68, .68, 14, 'stone'), box(.3, .3, 14, .7, .7, 15.6, 'pale')] :
    [cyl(.5, .5, .18, 0, 2, 'iron'), cone(.5, .5, .13, .11, 2, 11, 'iron'), cyl(.5, .5, .17, 11, 12.6, 'iron'), sph(.5, .5, 13.6, 2.6, 'iron'), rod([.3, .58, 4], [.42, .58, 6], 1, 'rope', {noLine: true})]}),
  orecart: (v) => { const s = []; for (const y of [.26, .74]) s.push(box(0, y - .025, 0, 1, y + .025, 1.2, 'iron')); for (const x of [.12, .38, .62, .88]) s.push(box(x - .05, .16, 0, x + .05, .84, .7, 'oak', {noLine: true}));
    for (const x of [.28, .72]) for (const y of [.26, .76]) wheel(x, y, 3.2, 'y', 'iron', s);
    s.push(box(.1, .26, 5.6, .9, .7, 6.4, 'oak'), box(.06, .16, 6.4, .94, .84, 13.5, 'wood', {cut: [box(.12, .22, 9, .88, .78, 30, 'oak')]}));      // a plank tub on a frame, its wheels in sight
    for (const x of [.08, .84]) s.push(box(x, .84, 6.4, x + .08, .855, 13.6, 'iron', {noLine: true}));
    for (const [x, y, z, r, m] of [[.32, .36, 14, 3.6, 'grey'], [.62, .38, 14.4, 3.8, 'stone'], [.46, .56, 14.6, 3.4, 'grey'], [.74, .58, 13.8, 2.8, 'grey'], [.26, .58, 13.6, 2.6, 'stone']]) s.push(sph(x, y, z, r, m));
    s.push(sph(.5, .62, 17, 1.3, 'gold', {noLine: true}), sph(.68, .5, 17.2, 1.1, 'gold', {noLine: true}), sph(.3, .48, 16.6, 1.1, 'gold', {noLine: true}));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // barrels: stood and stacked (0), lying on a rack (1), kegs and a bucket (2)
  barrelstack: (v) => { const s = [], k = v % 3;
    if (k === 0){ barrel(.28, .3, 0, .2, 13, s); barrel(.72, .3, 0, .2, 13, s); barrel(.3, .72, 0, .2, 13, s); barrel(.42, .44, 13.6, .19, 12, s); }
    else if (k === 1){ s.push(box(.1, .15, 0, .9, .25, 3, 'oak'), box(.1, .75, 0, .9, .85, 3, 'oak'));
      for (const [y, z] of [[.3, 5], [.7, 5], [.5, 12.4]]){ s.push(rod([.12, y, z], [.88, y, z], 4.8, 'oak')); for (const x of [.24, .76]) s.push(rod([x, y, z], [x + .05, y, z], 5.1, 'iron', {noLine: true})); } }
    else { barrel(.3, .3, 0, .14, 9, s); barrel(.62, .28, 0, .14, 9, s); barrel(.34, .64, 0, .14, 9, s); barrel(.46, .44, 9.4, .13, 8, s); s.push(cone(.74, .7, .09, .12, 0, 6, 'oak', {cut: [cyl(.74, .7, .09, 2, 12, 'oak')]}), cyl(.74, .7, .09, 0, 4.6, 'water', {noShadow: true, noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // crates: stacked (0), a tall stack (1), an open crate of apples with its lid against it (2)
  cratestack: (v) => { const s = [], k = v % 3;
    if (k === 0){ crate(.06, .08, 0, .44, 9, s); crate(.52, .12, 0, .4, 8, s, 'oak'); crate(.1, .54, 0, .4, 8, s); crate(.14, .14, 9, .36, 8, s, 'oak'); s.push(ell(.72, .72, 4, .16, .14, 5, 'canvas'), ell(.7, .7, 9, .12, .1, 4, 'canvas')); }
    else if (k === 1){ crate(.16, .16, 0, .62, 10, s); crate(.22, .2, 10, .5, 9, s, 'oak'); crate(.27, .26, 19, .4, 8, s); }
    else { s.push(box(.12, .2, 0, .66, .7, 9, 'wood', {cut: [box(.16, .24, 2, .62, .66, 20, 'wood')]})); for (const [x, y] of [[.25, .33], [.4, .33], [.53, .35], [.28, .5], [.45, .5], [.55, .55], [.3, .6], [.42, .62]]) s.push(sph(x, y, 8, 2.2, 'apple'));
      s.push(obox([.78, .45, 6], [0, 1, 0], [.94, 0, .34], [-.34, 0, .94], .25*K, .8, 6, 'wood')); }
    return {w: 1, h: 1, solids: s}; },
  // a town pump: iron (v even) or a wooden case (v odd), its handle up, the spout over a stone basin
  pump: (v) => { const s = [box(.12, .52, 0, .88, .94, 6, 'stone', {cut: [box(.2, .6, 2, .8, .86, 20, 'stone')]}), box(.2, .6, 0, .8, .86, 4.6, 'water', {noShadow: true, noLine: true})];
    if (v % 2) s.push(box(.36, .2, 0, .62, .46, 27, 'oak'), gable(.33, .17, .65, .49, 27, 31, 'x', 'wood')); else s.push(prismN(.49, .33, .14, 0, 4, 'iron', 8), cyl(.49, .33, .1, 4, 27, 'iron'), cyl(.49, .33, .12, 27, 29, 'iron'), sph(.49, .33, 30.5, 2.2, 'iron'));
    s.push(rod([.49, .42, 21], [.49, .66, 17], 1.7, 'iron'), rod([.49, .33, 27], [.18, .16, 35], 1.1, 'iron'), sph(.17, .15, 35.4, 1.5, 'iron'));
    return {w: 1, h: 1, solids: s}; },
  // a notice board: two posts, a little roof, notices pinned up; v >= 4 turned
  noticeboard: (v, sd) => { const s = [box(.12, .44, 0, .2, .54, 33, 'oak'), box(.8, .44, 0, .88, .54, 33, 'oak'), box(.1, .47, 13, .9, .55, 31, 'oak'), gable(.02, .3, .98, .74, 32, 39, 'x', v % 2 ? 'slate' : 'tile')];
    for (let k = 0; k < 7; k++){ const px = .2 + hh(k, sd, 1)*.6, pz = 15 + hh(k, sd, 2)*11; s.push(box(px - .08, .55, pz, px + .08, .56, pz + 6.5, ['cream', 'canvas', 'pale'][k % 3], {noLine: true})); if (k % 3 === 0) s.push(box(px - .015, .559, pz + 4.4, px + .015, .564, pz + 5.4, 'red', {noLine: true})); }
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // a rain barrel with its bucket; a lid half over it (v odd)
  rainbarrel: (v) => { const s = []; s.push(cone(.4, .4, .23, .27, 0, 8, 'wood'), cone(.4, .4, .27, .23, 8, 15.5, 'wood', {cut: [cyl(.4, .4, .19, 13, 30, 'oak')]}), cyl(.4, .4, .2, 12, 14.4, 'water', {noShadow: true, noLine: true}));
    for (const z of [2.6, 11.5]) s.push(cyl(.4, .4, .275, z, z + 1.4, 'iron', {noLine: true}));
    if (v % 2) s.push(box(.2, .24, 15.5, .4, .58, 16.5, 'newwood'));
    s.push(cone(.86, .42, .09, .12, 0, 6, 'newwood', {cut: [cyl(.86, .42, .09, 4, 12, 'oak')]}), cyl(.86, .42, .115, 3.6, 4.6, 'iron', {noLine: true}));      // a pail beside it
    return {w: 1, h: 1, solids: s}; },
  // planters: a stone box of flowers (0), a half barrel with a shrub (1), clay pots of herbs (2), an urn (3)
  planter: (v, sd) => { const s = [], k = v % 4;
    if (k === 0){ s.push(box(.1, .25, 0, .9, .75, 7, 'stone', {cut: [box(.16, .31, 4, .84, .69, 20, 'stone')]}), box(.16, .31, 0, .84, .69, 5.6, 'earth', {noLine: true}));
      for (let i = 0; i < 7; i++) s.push(sph(.22 + hh(i, sd, 1)*.56, .36 + hh(i, sd, 2)*.28, 8, 2.4, i % 3 ? 'flowers' : 'hedge', {noLine: i % 3 !== 0})); }
    else if (k === 1){ s.push(cone(.5, .5, .28, .32, 0, 8, 'oak'), cyl(.5, .5, .325, 2, 3.2, 'iron', {noLine: true}), cyl(.5, .5, .3, 6, 7.2, 'iron', {noLine: true}), ell(.5, .5, 14, .3, .3, 9, 'hedge', {dots: ['flowers', .05]})); }
    else if (k === 2){ for (const [x, y, r, h] of [[.3, .32, .14, 8], [.66, .38, .12, 7], [.42, .68, .13, 9]]) s.push(cone(x, y, r*.75, r, 0, h, 'clay', {cut: [cyl(x, y, r*.8, h - 2, h + 9, 'clay')]}), ell(x, y, h + 2.5, r*.9, r*.9, 4, k === 2 && x < .4 ? 'green' : 'hedge')); }
    else { s.push(prismN(.5, .5, .2, 0, 3, 'stone', 6), cone(.5, .5, .08, .06, 3, 9, 'pale'), cone(.5, .5, .1, .27, 9, 17, 'pale', {cut: [cyl(.5, .5, .23, 15, 30, 'pale')]}), ell(.5, .5, 18, .24, .24, 5, 'flowers'));
      for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + .4; s.push(rod([.5 + Math.cos(a)*.22, .5 + Math.sin(a)*.22, 17], [.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, 9], 1.4, 'hedge')); } }
    return {w: 1, h: 1, solids: s}; },
  // a potted plant indoors: a fern (0), a little bay tree (1), flowers (2), a tall leafy plant (3)
  pot: (v, sd) => { const s = [], k = v % 4, pr = k === 3 ? .2 : .16, ph = k === 3 ? 10 : 8;
    s.push(cone(.5, .5, pr*.75, pr, 0, ph, 'clay'), cyl(.5, .5, pr + .02, ph - 1.4, ph, 'clay'), cyl(.5, .5, pr - .02, ph - 1, ph + .3, 'earth', {noLine: true}));
    if (k === 0){ for (let i = 0; i < 9; i++){ const a = i/9*Math.PI*2 + hh(i, sd, 1)*.4; s.push(rod([.5, .5, ph + 1], [.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, ph + 5 + (i % 3)*2.4], 1.7, 'green')); } s.push(ell(.5, .5, ph + 3, .14, .14, 4, 'green')); }
    else if (k === 1) s.push(cyl(.5, .5, .025, ph, ph + 12, 'bark'), sph(.5, .5, ph + 17, 6.2, 'hedge'), sph(.56, .46, ph + 21, 3.6, 'hedge'));
    else if (k === 2) s.push(ell(.5, .5, ph + 3, .2, .2, 5, 'flowers'), sph(.44, .56, ph + 6, 2.2, 'flowers'));
    else { for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2 + .3, h2 = ph + 14 + (i % 2)*6; s.push(rod([.5, .5, ph], [.5 + Math.cos(a)*.12, .5 + Math.sin(a)*.12, h2], .8, 'green', {noLine: true}), ell(.5 + Math.cos(a)*.2, .5 + Math.sin(a)*.2, h2 + 1, .14, .14, 3, 'leaf')); } }
    return {w: 1, h: 1, solids: s}; },
  // a wheelbarrow: sacks (0), earth (1), logs (2), turnips (3); v >= 4 turned
  barrow: (v, sd) => { const s = [], k = v % 4;
    wheel(.8, .5, 4.6, 'y', 'oak', s);
    s.push(box(.16, .28, 6, .7, .72, 11.5, 'wood', {cut: [box(.2, .32, 8, .66, .68, 20, 'wood')]}), box(.2, .3, 0, .25, .35, 6, 'oak'), box(.2, .65, 0, .25, .7, 6, 'oak'));
    for (const y of [.31, .69]) s.push(rod([.78, y, 5], [.03, y, 13], 1.1, 'oak'));
    if (k === 0) s.push(ell(.36, .5, 13, .15, .17, 5, 'canvas'), ell(.54, .48, 13, .14, .16, 5, 'canvas'));
    else if (k === 1) s.push(ell(.43, .5, 11, .25, .2, 4.4, 'earth'), rod([.46, .56, 14.5], [.1, .74, 17], .9, 'newwood', {noLine: true}), box(.44, .46, 14, .62, .6, 15.4, 'steel', {noLine: true}));      // a spade laid across the earth
    else if (k === 2) for (const [y, z] of [[.4, 11], [.6, 11], [.5, 14.4]]) s.push(rod([.18, y, z], [.7, y, z], 2.2, 'oak'));
    else for (const [x, y] of [[.3, .4], [.45, .38], [.58, .44], [.34, .58], [.5, .6], [.42, .5]]) s.push(sph(x, y, 11.5, 2.2, 'cream'), rod([x, y, 13], [x, y, 16], .6, 'cabbage', {noLine: true}));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // an inn's sign hanging from a post on two chains, the board painted (v % 4); v >= 4 turned
  innsign: (v) => { const m = ['red', 'blue', 'green', 'black'][v % 4], s = [ell(.44, .5, 0, .14, .14, 2, 'stone'), box(.38, .44, 0, .5, .56, 44, 'oak'), box(.44, .47, 40, .98, .53, 42.5, 'oak'), rod([.44, .5, 31], [.72, .5, 41], 1, 'oak')];
    for (const x of [.62, .92]) s.push(rod([x, .5, 40], [x, .5, 35], .35, 'iron', {noLine: true}));
    s.push(box(.54, .48, 20, 1, .52, 35.5, 'oak'), box(.57, .475, 21.5, .97, .525, 34, m), rod([.77, .525, 27.7], [.77, .535, 27.7], 4, 'gold'), sph(.77, .54, 27.7, 1.4, m));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // a wayside shrine: a stone niche with a saint and candles (v even), or a little wooden one on a post (v odd)
  shrine: (v) => { const s = [];
    if (v % 2 === 0){ s.push(box(.2, .18, 0, .8, .8, 6, 'stone'), box(.26, .22, 6, .74, .72, 26, 'stone', {cut: [box(.32, .36, 9, .68, .8, 23, 'stone')]}), gable(.18, .16, .82, .78, 26, 34, 'y', 'slate'), cone(.5, .48, .07, .04, 9, 17, 'marble'), sph(.5, .48, 19, 1.8, 'marble')); }
    else s.push(box(.44, .44, 0, .56, .56, 22, 'oak'), box(.3, .34, 22, .7, .66, 34, 'oak', {cut: [box(.34, .4, 24, .66, .8, 32, 'oak')]}), pent(.26, .28, .74, .72, 38, 33, 'y', 'wood'), box(.44, .5, 24, .56, .52, 31, 'gold'));
    for (const [x, h] of [[.3, 4], [.4, 6], [.62, 5], [.72, 3.5]]) s.push(cyl(x, .9, .025, 0, h, 'cream'), box(x - .015, .885, h, x + .015, .915, h + 2, 'fire', {noShadow: true}));
    s.push(sph(.52, .88, 1.6, 1.8, 'flowers', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a plain stone bench (pale, or dark v odd); v >= 4 turned
  stonebench: (v) => { const m = v % 2 ? 'dark' : 'stone'; return {w: 2, h: 1, solids: turn([box(.14, .38, 0, .3, .62, 5, m), box(.92, .38, 0, 1.08, .62, 5, m), box(1.7, .38, 0, 1.86, .62, 5, m), box(.04, .34, 5, 1.96, .66, 7, v % 2 ? 'dark' : 'pale')], v >= 4), dims: {seat: 7}}; },
  // a lamp post: two lanterns on a crossarm (v even) or one tall caged lantern on a stone foot (v odd)
  lamppost: (v) => { const s = [];
    if (v % 2 === 0){ s.push(prismN(.5, .5, .12, 0, 4, 'iron', 8), cyl(.5, .5, .045, 4, 40, 'iron'), rod([.2, .5, 40], [.8, .5, 40], 1, 'iron'), sph(.5, .5, 42, 1.8, 'iron'));
      for (const x of [.22, .78]) s.push(rod([x, .5, 40], [x, .5, 37], .4, 'iron', {noLine: true}), box(x - .07, .43, 30, x + .07, .57, 36.5, 'fire', {noLine: true}), cone(x, .5, .1, .02, 36.5, 39, 'iron'), box(x - .075, .425, 29, x + .075, .575, 30, 'iron', {noLine: true})); }
    else { s.push(prismN(.5, .5, .18, 0, 4, 'stone', 6), prismN(.5, .5, .12, 4, 8, 'stone', 6), cyl(.5, .5, .05, 8, 36, 'iron'), cyl(.5, .5, .08, 35, 37, 'iron'), box(.41, .41, 37, .59, .59, 46, 'fire', {noLine: true}));
      for (const [x, y] of [[.41, .41], [.59, .41], [.41, .59], [.59, .59]]) s.push(box(x - .02, y - .02, 37, x + .02, y + .02, 46, 'iron', {noLine: true}));
      s.push(cone(.5, .5, .15, .02, 46, 51, 'iron'), sph(.5, .5, 52, 1.2, 'iron')); }
    return {w: 1, h: 1, solids: s}; },
  // the great hall's interior by its condition (BC4, iq-m5-308, view/hallrooms.js greatHall): a clustered pier of dressed
  // grey stone on a moulded base, four shafts round its core and a carved capital (v 1: the capital's foliage gilt and a
  // banner bracket); a chandelier hung on its chains, an iron ring of candles with a cross of straps (the candles 'fire',
  // put out by day); and the carved great hearth, a hooded chimneypiece with its jambs, mantel and the fire in it
  hallcolumn: (v) => { const s = [box(.12, .12, 0, .88, .88, 3, 'dark'), box(.18, .18, 3, .82, .82, 6, 'stone')];
    /* (iq-m5-336b) the arcade's piers alternate as a mason sets them down a nave: a clustered pier of four shafts (v bit 1
       clear), then a great drum, its shaft cut with a spiral groove (bit 1 set); never the one pier copied down the hall */
    if (v & 2){ s.push(cyl(.5, .5, .3, 6, 60, 'stone', {dots: ['pale', .04]})); for (let k = 0; k < 9; k++){ const z = 8 + k*5.6; s.push(rod([.5 + .29*Math.cos(k*1.1), .5 + .29*Math.sin(k*1.1), z], [.5 + .29*Math.cos(k*1.1 + 1.1), .5 + .29*Math.sin(k*1.1 + 1.1), z + 5.6], .6, 'dark', {noLine: true})); } }
    else { s.push(cyl(.5, .5, .2, 6, 60, 'stone', {dots: ['pale', .05]})); for (const [x, y] of [[.3, .5], [.7, .5], [.5, .3], [.5, .7]]) s.push(cyl(x, y, .07, 6, 60, 'pale')); }
    s.push(box(.16, .16, 60, .84, .84, 64, v % 2 ? 'gold' : 'stone'), box(.1, .1, 64, .9, .9, 67, 'stone'));
    if (v % 2) s.push(rod([.84, .5, 54], [1.02, .5, 54], .5, 'iron', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  chandelier: () => { const s = [];
    for (const [x, y] of [[.2, .5], [.8, .5], [.5, .2], [.5, .8]]) s.push(rod([x, y, 44], [.5, .5, 70], .3, 'iron', {noLine: true}));
    s.push(rod([.5, .5, 70], [.5, .5, 84], .4, 'iron', {noLine: true}), ell(.5, .5, 42, .34, .34, 2.4, 'iron', {cut: [ell(.5, .5, 41, .26, .26, 4, 'iron')]}), rod([.2, .5, 43], [.8, .5, 43], .5, 'iron', {noLine: true}), rod([.5, .2, 43], [.5, .8, 43], .5, 'iron', {noLine: true}), sph(.5, .5, 41, 1.1, 'gold', {noLine: true}));
    for (let k = 0; k < 8; k++){ const a = k/8*Math.PI*2, x = .5 + Math.cos(a)*.3, y = .5 + Math.sin(a)*.3; s.push(cyl(x, y, .025, 44, 47, 'cream', {noLine: true}), box(x - .012, y - .012, 47, x + .012, y + .012, 49, 'fire', {noShadow: true, noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  greathearth: () => ({w: 1, h: 1, solids: [box(.04, .1, 0, .96, .9, 2, 'dark'), box(.04, .1, 2, .24, .62, 26, 'stone'), box(.76, .1, 2, .96, .62, 26, 'stone'), box(.24, .14, 2, .76, .58, 16, 'soot', {noLine: true}),
    box(.3, .2, 2, .7, .5, 7, 'fire', {noLine: true, noShadow: true}), box(.0, .06, 26, 1, .7, 30, 'pale'), box(.04, .1, 30, .96, .52, 44, 'stone'), box(.08, .14, 44, .92, .48, 52, 'stone'), box(.36, .2, 32, .64, .54, 40, 'gold', {noLine: true})]}),
  // the Guild Quarter's door lantern (BC1, iq-m5-306, view/quarterlights.js): a dressed grey-stone foot with a chamfered
  // cap, a square iron post, a crook arm with its scroll reaching out (+x before its turn) and a glazed lantern hung from
  // it on a short chain: iron corner bars, a base plate with its drip, a hipped iron cap and a ring finial; lit from dusk
  // (its glass the 'fire' material, put out by the look 'unlit')
  doorlantern: () => { const s = [prismN(.5, .5, .2, 0, 3, 'stone', 4), prismN(.5, .5, .15, 3, 5, 'pale', 4), box(.46, .46, 5, .54, .54, 35, 'iron'),
      rod([.5, .5, 34], [.86, .5, 34.5], .7, 'iron'), rod([.54, .5, 30], [.72, .5, 34], .5, 'iron', {noLine: true}), sph(.5, .5, 36, 1, 'iron'), sph(.88, .5, 34.6, .7, 'iron', {noLine: true}),
      rod([.84, .5, 34.2], [.84, .5, 31.6], .35, 'iron', {noLine: true}),
      box(.77, .43, 25.5, .91, .57, 30.5, 'fire', {noLine: true}), box(.755, .415, 24.6, .925, .585, 25.5, 'iron', {noLine: true}), cone(.84, .5, .02, .01, 23.4, 24.6, 'iron', {noLine: true}),
      cone(.84, .5, .11, .02, 30.5, 32, 'iron')];
    for (const [x, y] of [[.77, .43], [.91, .43], [.77, .57], [.91, .57]]) s.push(box(x - .012, y - .012, 25.5, x + .012, y + .012, 30.5, 'iron', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a hitching rail (2x1): a horse tied to it, saddled (v odd; coat by v), or a bucket and hay; v >= 8 turned
  hitchrail: (v, sd, c, pose) => { const s = [box(.08, .08, 0, .2, .2, 19, 'oak'), box(1.8, .08, 0, 1.92, .2, 19, 'oak'), rod([.02, .14, 16.5], [1.98, .14, 16.5], 1.7, 'wood')], rot = v >= 8;
    if (v % 2){ const coat = ['bay', 'chestnut', 'dapple', 'black'][(v >> 1) % 4], P = EASE_POSES[pose | 0] || {}; horse(.16, .56, coat, 0, s, P); s.push(ell(.8, .56, 30.5, .24, .28, 2.6, 'leather'), box(.66, .27, 22, .94, .29, 30, 'red', {noLine: true}), rod([1.66 + .1*(P.k || 0), .5 + (P.look || 0)*.1, 31 - 15*(P.k || 0)], [1.5, .14, 17.5], .4, 'leather', {noLine: true})); }      /* (the rein to the rail follows the head) */
    else s.push(box(.42, .42, 0, 1.58, .86, 6.5, 'stone', {cut: [box(.5, .5, 3, 1.5, .78, 20, 'stone')]}), box(.5, .5, 2, 1.5, .78, 5.4, 'water', {noShadow: true, noLine: true}), ell(.62, .14, 17.6, .2, .15, 3, 'leather'), box(.52, .28, 9, .72, .3, 16, 'leather', {noLine: true}));      // a trough of water below it, a saddle over the rail
    return {w: 2, h: 1, solids: turn(s, rot)}; },
  // a tent (2x2): a ridge tent (v < 4) or a round pavilion with a pennant (v >= 4), its cloth by v % 4
  tent: (v) => { const s = [], m = ['canvas', 'red', 'blue', 'ochre'][v % 4];
    if (v < 4){      /* (the user, 12 Dec: "outside should be realistically designed tentages": a soldier's ridge tent, iq-m5-356's sagging panels made whole: one canvas run over the ridge pole that dips a little between its two uprights, seamed in three widths, a sod cloth of muddied hide round its foot, the front flaps tied back on a dark inside with a bedroll's end in it, the poles' heads over the ridge, guy ropes out to pegs at both ends and both sides) */
      s.push(gable(.12, .3, 1.88, 1.7, 0, 3, 'x', 'leather', {noLine: true}));
      s.push(gable(.14, .22, 1.86, 1.78, 0, 29, 'x', m, {cut: [ell(1, 1, 33.6, .62, .5, 5.4, m)]}));
      for (const x of [.72, 1.28]) for (const y of [.25, 1.75]) s.push(rod([x, y, 1.6], [x, 1, 29.4], .55, m, {noLine: true, noShadow: true}));      /* (the seams between its widths, a fold standing proud) */
      s.push(gable(1.85, .66, 1.9, 1.34, 0, 20, 'x', 'dark', {noLine: true}), box(1.5, .86, 0, 1.86, 1.14, 2.4, 'green', {noLine: true}), ell(1.62, 1, 2.6, .1, .12, 1.4, 'cream', {noLine: true}));
      s.push(rod([1.9, .64, 1], [1.95, .5, 19], 2.2, m, {noLine: true}), rod([1.9, 1.36, 1], [1.95, 1.5, 19], 2.2, m, {noLine: true}), rod([1.96, .44, 10], [1.96, .62, 10], .35, 'rope', {noLine: true}), rod([1.96, 1.56, 10], [1.96, 1.38, 10], .35, 'rope', {noLine: true}));      /* (the flaps rolled and tied back) */
      s.push(rod([.06, 1, 29.6], [1.94, 1, 29.6], .9, 'oak'), rod([1.9, 1, 0], [1.9, 1, 33], .9, 'oak'), rod([.1, 1, 0], [.1, 1, 33], .9, 'oak'), sph(1.9, 1, 33.4, 1.1, 'oak', {noLine: true}), sph(.1, 1, 33.4, 1.1, 'oak', {noLine: true}));
      for (const [x, y, ex, ey, z] of [[.1, 1, -.34, 1, 32], [1.9, 1, 2.34, 1, 32], [.45, .5, .45, .04, 14], [1.55, .5, 1.55, .04, 14], [.45, 1.5, .45, 1.96, 14], [1.55, 1.5, 1.55, 1.96, 14]]) s.push(rod([x, y, z], [ex, ey, 0], .3, 'rope', {noLine: true}), box(ex - .025, ey - .025, 0, ex + .025, ey + .025, 2.6, 'oak', {noLine: true}));
      s.push(rod([.12, 1.74, .4], [1.86, 1.78, .4], .9, 'earth', {noLine: true, noShadow: true}), ell(.4, .28, .6, .18, .06, .8, 'earth', {noLine: true, noShadow: true})); }
    else { s.push(cyl(1, 1, .84, 0, 2, 'leather', {noLine: true}));      /* (a bell tent, 12 Dec: its roof seamed in gores, a muddied hem, the door's flaps rolled and tied) */
      for (let k = 0; k < 10; k++){ const a = k/10*Math.PI*2 + .3; s.push(rod([1 + Math.cos(a)*.99, 1 + Math.sin(a)*.99, 17.4], [1 + Math.cos(a)*.1, 1 + Math.sin(a)*.1, 39.4], .5, m, {noLine: true, noShadow: true})); }
      s.push(rod([.78, 1.8, 1], [.74, 1.82, 13], 1.8, 'canvas', {noLine: true}), rod([1.22, 1.8, 1], [1.26, 1.82, 13], 1.8, 'canvas', {noLine: true}));
      s.push(cyl(1, 1, .82, 0, 18, 'canvas'), cone(1, 1, .98, .06, 16, 40, m), cyl(1, 1, .99, 13.5, 17, m), box(.82, 1.76, 0, 1.18, 1.84, 13, 'soot', {noLine: true}), rod([1, 1, 40], [1, 1, 52], .8, 'oak'), obox([1.16, 1, 49], [1, 0, 0], [0, 1, 0], [0, 0, 1], .16*K, .4, 2.4, m === 'canvas' ? 'red' : m));
      for (let k = 0; k < 8; k++){ const a = (k + .5)/8*Math.PI*2; s.push(rod([1 + Math.cos(a)*.9, 1 + Math.sin(a)*.9, 15], [1 + Math.cos(a)*.99, 1 + Math.sin(a)*.99, 0], .35, 'rope', {noLine: true})); } }
    return {w: 2, h: 2, solids: s}; },

  /* the guild's forward camp (iq-m5-323, the user, 18 Nov: "a proper, nicer guild camp, not a simple campsite"): the
     great pavilion (3x3): a sixteen-sided round tent, its walls and its roof's gores in alternate stripes of red and
     cream canvas (the red laid again in the guild's livery by view/bannerart.js liveryCloth), a scalloped valance in gold
     at the eaves, the door open to the front (+y) with its flaps tied back, the king pole through the roof's peak with a
     pennant, guy ropes to pegs all round; v % 2 the stripes the other way about */
  pavilion: (v) => { const s = [], c = 2.5, R = 2.2, N = 16, Hw = 34, Hr = 74, alt = v % 2, mOf = i => (i + alt) % 2 ? 'canvas' : 'red';
    for (let i = 0; i < N; i++){ const a0 = i/N*Math.PI*2, a1 = (i + 1)/N*Math.PI*2; s.push(wedge(c, c, R, a0, a1, 0, Hw, mOf(i)), gore(c, c, R + .1, a0, a1, Hw - 2, Hr, mOf(i)));
      if (i % 2) s.push(sph(c + Math.cos((a0 + a1)/2)*(R + .1), c + Math.sin((a0 + a1)/2)*(R + .1), Hw - 4, 2, 'gold', {noLine: true})); }
    s.push(cyl(c, c, R + .12, Hw - 3, Hw - 1, 'gold', {noLine: true}));      // the valance's band
    s.push(box(c - .5, c + R - .06, 0, c + .5, c + R + .03, 29, 'soot', {noLine: true}), rod([c - .62, c + R + .02, 1], [c - .44, c + R + .04, 28], 2.6, mOf(0), {noLine: true}), rod([c + .62, c + R + .02, 1], [c + .44, c + R + .04, 28], 2.6, mOf(0), {noLine: true}));      // the door, its flaps tied back
    s.push(cyl(c, c, .04, Hr - 2, Hr + 12, 'oak'), sph(c, c, Hr + 13, 1.6, 'gold'), obox([c + .2, c, Hr + 9], [1, 0, 0], [0, 1, 0], [0, 0, 1], .2*K, .3, 2.2, 'red'));
    for (let k = 0; k < 8; k++){ const a = (k + .5)/8*Math.PI*2; if (Math.sin(a) > .85) continue; s.push(rod([c + Math.cos(a)*(R + .05), c + Math.sin(a)*(R + .05), Hw - 2], [c + Math.cos(a)*2.46, c + Math.sin(a)*2.46, 0], .35, 'rope', {noLine: true}), box(c + Math.cos(a)*2.46 - .03, c + Math.sin(a)*2.46 - .03, 0, c + Math.cos(a)*2.46 + .03, c + Math.sin(a)*2.46 + .03, 3, 'oak', {noLine: true})); }
    return {w: 5, h: 5, solids: s}; },
  /* the other guilds' pavilions at the Foot of the Unending (R10 U6), each by the guild's ways (sim/rivalhall.js WAYS),
     on the great pavilion's plot (5x5), its red cloth and gold laid again in that guild's livery (view/bannerart.js
     liveryCloth). A raiders' longtent: low hide walls under a long ridged roof, crossed poles at both ends carved into
     beasts' heads, round shields hung along its side, a spoil-pole with a skull by its door and a ring of stones for a fire */
  raidtent: (v) => { const s = [], alt = v % 2;
    s.push(box(.5, 1.3, 0, 4.5, 3.7, 11, 'leather'), gable(.3, 1.1, 4.7, 3.9, 10, 46, 'x', 'red', {cut: [ell(2.5, 2.5, 52, 1.9, 1.2, 9, 'red')]}), ...tentFolds(.3, 1.1, 4.7, 3.9, 10, 46, 'x', 'red', 6), rod([.3, 2.5, 46], [1.2, 2.5, 44.6], 1.6, 'leather', {noLine: true}), rod([3.8, 2.5, 44.6], [4.7, 2.5, 46], 1.6, 'leather', {noLine: true}));
    s.push(box(4.5, 2.15, 0, 4.58, 2.85, 26, 'soot', {noLine: true}), rod([4.62, 2.1, 1], [4.66, 2.25, 26], 1.6, 'leather', {noLine: true}));      // the door in its gable, a flap thrown back
    for (const x of [.22, 4.78]){ s.push(rod([x, 1.8, 0], [x, 2.95, 60], 1.3, 'oak'), rod([x, 3.2, 0], [x, 2.05, 60], 1.3, 'oak'));
      s.push(ell(x, 2.98, 62, .07, .14, 3, 'oak'), ell(x, 2.02, 62, .07, .14, 3, 'oak'), sph(x, 3.08, 62, 1.1, 'gold', {noLine: true}), sph(x, 1.92, 62, 1.1, 'gold', {noLine: true})); }      // the poles' heads carved as beasts, eyes in gold
    for (let k = 0; k < 4; k++){ const x = .95 + k*.95 + (alt ? .2 : 0); s.push(ell(x, 3.76, 17, .3, .05, 6.5, k % 2 ? 'red' : 'oak'), ell(x, 3.79, 17, .22, .04, 4.6, k % 2 ? 'gold' : 'leather', {noLine: true}), sph(x, 3.84, 17, 1.4, 'iron')); }      // shields along its side, rim, face and boss
    s.push(rod([4.75, 4.35, 0], [4.75, 4.35, 46], .9, 'oak'), rod([4.45, 4.35, 40], [5.05, 4.35, 40], .7, 'oak'), sph(4.75, 4.35, 48, 2.6, 'pale'), box(4.62, 4.3, 26, 4.88, 4.4, 39, 'leather', {noLine: true}));      // the spoil-pole: a skull, a pelt on its crossbar
    for (let k = 0; k < 7; k++){ const a = k/7*Math.PI*2; s.push(sph(3.4 + Math.cos(a)*.42, 4.45 + Math.sin(a)*.3, 1.4, 1.8, 'dark')); } s.push(rod([3.1, 4.4, 1.5], [3.7, 4.5, 2], 1.1, 'char', {noLine: true}), rod([3.4, 4.2, 1.5], [3.45, 4.7, 2.2], 1.1, 'char', {noLine: true}));      // the fire's ring of stones and its burnt logs
    for (const [x, y] of [[1.2, 1.3], [2.5, 1.3], [3.8, 1.3], [1.2, 3.7], [2.5, 3.7], [3.8, 3.7]]){ const o = y < 2 ? -.55 : .55; s.push(rod([x, y, 10], [x, y + o, 0], .35, 'rope', {noLine: true})); }
    return {w: 5, h: 5, solids: s}; },
  /* a merchants' marquee: a square tent of striped panels under a pyramid roof with a gold finial and a pennant, a scalloped
     valance at its eaves, an awning on two poles over a trading counter with its bales and a pair of scales */
  tradetent: (v) => { const s = [], x0 = .6, y0 = .5, x1 = 4.1, y1 = 4.0, cx = (x0 + x1)/2, cy = (y0 + y1)/2, Hw = 26, Hr = 62, alt = v % 2;
    s.push(box(x0, y0, 0, x1, y1, Hw, 'canvas'));
    for (let i = 0; i < 7; i++){ const m = (i + alt) % 2 ? 'red' : 'canvas'; s.push(box(x0 + i*(x1 - x0)/7, y1 - .02, 0, x0 + (i + 1)*(x1 - x0)/7, y1 + .02, Hw, m, {noLine: true}), box(x1 - .02, y0 + i*(y1 - y0)/7, 0, x1 + .02, y0 + (i + 1)*(y1 - y0)/7, Hw, m, {noLine: true})); }      // its panels striped
    { const hx = (x1 - x0)/2*K + 4, hy = (y1 - y0)/2*K + 4, rs = Hr - Hw, X = cx*K, Y = cy*K, nx = norm3([rs, 0, hx]), ny = norm3([0, rs, hy]);      // the pyramid roof, a little over the walls
      s.push(polyOf([[0, 0, -1, -(Hw - 2)], [nx[0], 0, nx[2], nx[0]*X + nx[2]*Hr], [-nx[0], 0, nx[2], -nx[0]*X + nx[2]*Hr], [0, ny[1], ny[2], ny[1]*Y + ny[2]*Hr], [0, -ny[1], ny[2], -ny[1]*Y + ny[2]*Hr]], [x0 - .3, y0 - .3, Hw - 2, x1 + .3, y1 + .3, Hr], 'red'));
      for (let i = 1; i < 8; i++){ const t = i/8, f = i % 2 ? .6 : .98, X1 = x1 + .24, Y1 = y1 + .24, px = x0 - .24 + t*(x1 - x0 + .48), py = y0 - .24 + t*(y1 - y0 + .48), z = Hr + (Hw - Hr)*f + .6, o = {noLine: true, noShadow: true}; s.push(rod([cx, cy, Hr], [cx + (px - cx)*f, cy + (Y1 - cy)*f, z], i % 2 ? .5 : .75, 'red', o), rod([cx, cy, Hr], [cx + (X1 - cx)*f, cy + (py - cy)*f, z], i % 2 ? .5 : .75, 'red', o)); } }      // its gores drawn up to the pole, a fold between each two (447)
    for (let i = 0; i < 9; i++){ const t = (i + .5)/9; s.push(sph(x0 + t*(x1 - x0), y1 + .2, Hw - 3, 2.2, 'gold', {noLine: true}), sph(x1 + .2, y0 + t*(y1 - y0), Hw - 3, 2.2, 'gold', {noLine: true})); }      // the valance's scallops
    s.push(rod([cx, cy, Hr - 2], [cx, cy, Hr + 12], 1, 'oak'), sph(cx, cy, Hr + 13, 2, 'gold'), obox([cx + .25, cy, Hr + 9], [1, 0, 0], [0, 1, 0], [0, 0, 1], .26*K, .3, 2.4, 'gold'));
    s.push(pent(1.0, y1, 3.7, 4.85, Hw - 2, 18, 'y', 'red'), rod([1.08, 4.8, 0], [1.08, 4.8, 18], 1, 'oak'), rod([3.62, 4.8, 0], [3.62, 4.8, 18], 1, 'oak'));      // the awning on its poles
    s.push(box(1.4, 4.15, 0, 3.3, 4.55, 11, 'wood'), box(1.5, 4.2, 11, 2.1, 4.5, 17, 'burlap'), box(2.15, 4.2, 11, 2.55, 4.5, 15, 'sackcloth'), rod([2.95, 4.35, 11], [2.95, 4.35, 19], .6, 'brass'), rod([2.7, 4.35, 19], [3.2, 4.35, 19], .5, 'brass'), cone(2.72, 4.35, .1, .06, 14, 15.5, 'brass'), cone(3.18, 4.35, .1, .06, 14.5, 16, 'brass'));      // the counter: bales, a sack, the scales
    s.push(box(1.7, y1 - .04, 0, 2.6, y1 + .05, 22, 'soot', {noLine: true}));      // its door behind the counter
    for (const [x, y, dx, dy] of [[x0, y0, -.5, -.3], [x1, y0, .4, -.4], [x0, y1, -.5, .2]]) s.push(rod([x, y, Hw], [x + dx, y + dy, 0], .35, 'rope', {noLine: true}));
    return {w: 5, h: 5, solids: s}; },
  /* a builders' lodge-tent: canvas walls on a squared timber frame (corner posts, plates, braces), a ridged roof running to
     the front over a porch on posts and a lintel, a plank floor before it, and the craft at its door: sawn timber stacked
     on bearers and a mason's banker with a block half dressed */
  buildtent: (v) => { const s = [], alt = v % 2;
    s.push(box(.75, .7, 0, 4.25, 4.1, 26, 'canvas'), gable(.55, .5, 4.45, 4.3, 25, 56, 'y', 'red', {cut: [ell(2.5, 2.4, 61, 1.2, 1.6, 8, 'red')]}), ...tentFolds(.55, .5, 4.45, 4.3, 25, 56, 'y', 'red', 5), gable(1.25, 4.05, 3.75, 4.95, 24, 44, 'y', 'red'));
    for (const [x, y] of [[.75, .7], [4.25, .7], [.75, 4.1], [4.25, 4.1], [1.3, 4.9], [3.7, 4.9]]) s.push(box(x - .07, y - .07, 0, x + .07, y + .07, x > 1 && x < 4 ? 24 : 27, 'oak'));      // posts at its corners and the porch's
    s.push(box(.68, 4.04, 24, 4.32, 4.16, 27, 'oak'), box(4.18, .64, 24, 4.32, 4.16, 27, 'oak'), box(1.22, 4.86, 21, 3.78, 4.96, 24, 'oak'));      // the plates and the porch's lintel
    for (const x of [1.3, 3.7]) s.push(rod([x, 4.9, 15], [x + (x < 2 ? .45 : -.45), 4.9, 22], .7, 'oak'));      // the lintel's braces
    for (const y of [1.4, 2.4, 3.4]) s.push(rod([4.27, y - .35, 2], [4.27, y + .35, 22], .6, 'oak', {noLine: true}));      // the frame's braces on its side
    s.push(box(1.0, 4.12, 0, 4.0, 4.98, 2, 'newwood'), box(2.05, 4.08, 0, 2.95, 4.13, 21, 'soot', {noLine: true}));      // the plank floor; its door
    for (let k = 0; k < 4; k++) s.push(box(4.5, .9 + k*.18, 1.5 + (k % 2)*3, 4.95, 1.05 + k*.18, 4.5 + (k % 2)*3, 'newwood'));      // sawn timber on its bearers
    s.push(box(4.42, .85, 0, 4.5, 1.7, 1.6, 'oak'), box(4.92, .85, 0, 5, 1.7, 1.6, 'oak'));
    s.push(box(.1, 2.6 + (alt ? .3 : 0), 0, .55, 3.1 + (alt ? .3 : 0), 12, 'stone'), box(.14, 2.68 + (alt ? .3 : 0), 12, .5, 3.0 + (alt ? .3 : 0), 18, 'pale'), rod([.2, 3.2 + (alt ? .3 : 0), 18], [.42, 3.25 + (alt ? .3 : 0), 19], .6, 'iron'));      // the banker, a block on it, a chisel
    for (const [x, y, dx, dy] of [[.75, 1.3, -.5, 0], [.75, 3.2, -.5, 0], [4.25, 1.3, .5, 0]]) s.push(rod([x, y, 26], [x + dx, y + dy, 0], .35, 'rope', {noLine: true}));
    return {w: 5, h: 5, solids: s}; },
  // (iq-m5-323b, the user: "the size of the land and tents should be realistically proportional to the hero size") a
  // wall tent for the forward camp (2x3): canvas walls a little over half a person high under a ridge roof about a person
  // and a half at the ridge, its door in the gable end to the front (+y), poles out at both ends, guy ropes to pegs; its
  // cloth by v % 4 (canvas, red laid again in the livery by view/campmap.js, blue, ochre)
  /* (the user, 12 Dec: "fairs and/or travelling fairs ... should look like polished tents") a fair's booth (2x2, open to
     the front +y): a striped canvas booth under a peaked roof with a scalloped valance, open at the front over a counter,
     its back shelf of prizes (jars, a doll, a ribbon), a string of pennants across the front between its poles, a lantern
     at the corner; v % 4 its stripe, v & 4 the game: prizes (0) or a coconut shy's balls and a bucket (4) */
  fairbooth: (v) => { const s = [], m = ['red', 'blue', 'green', 'purple'][v % 4], shy = v & 4, Hw = 26, Hr = 44;
    for (let i = 0; i < 6; i++){ const x0 = .14 + i*.287, x1 = x0 + .287, mm = i % 2 ? 'canvas' : m; s.push(box(x0, .14, 0, x1, .2, Hw, mm, {noLine: true}), gable(x0 - (i ? 0 : .06), .06, x1 + (i === 5 ? .06 : 0), 1.94, Hw, Hr, 'x', mm, {noLine: i > 0 && i < 5})); }
    for (const x of [.14, 1.86]) s.push(box(x - .03, .14, 0, x + .03, 1.9, Hw, m, {noLine: true}));      // its side walls
    for (let i = 0; i < 9; i++) s.push(sph(.12 + i*.22, 1.96, Hw - 1.6, 2, i % 2 ? 'gold' : m, {noLine: true}));
    for (const [x, y] of [[.12, 1.9], [1.88, 1.9], [.12, .14], [1.88, .14]]) s.push(rod([x, y, 0], [x, y, Hw + 1], .9, 'oak'));
    s.push(rod([1, 1, Hr], [1, 1, Hr + 8], .7, 'oak'), obox([1.16, 1, Hr + 6], [1, 0, 0], [0, 1, 0], [0, 0, 1], .16*K, .3, 2, 'gold'));
    s.push(box(.24, 1.5, 0, 1.76, 1.82, 11, 'wood'), box(.2, 1.46, 11, 1.8, 1.86, 12.4, 'oak'), box(.26, 1.8, 2, 1.74, 1.84, 9.6, m, {noLine: true}));      // the counter, skirted
    s.push(box(.3, .24, 12, 1.7, .5, 13.2, 'wood'), box(.3, .24, 19, 1.7, .5, 20.2, 'wood'));      // the back shelves
    if (!shy){ for (let i = 0; i < 5; i++){ const x = .42 + i*.29; s.push(cyl(x, .37, .06, 13.2, 17, 'glass'), cyl(x, .37, .065, 17, 18, i % 2 ? 'red' : 'gold', {noLine: true})); }
      s.push(ell(.6, .37, 23, .1, .08, 2.6, 'cloth'), sph(.6, .37, 26.4, 1.6, 'skin'), ell(1.4, .37, 22.4, .12, .08, 2, 'red'), rod([1.1, .37, 20.2], [1.1, .37, 24], 1.4, 'gold', {noLine: true})); }
    else { for (let i = 0; i < 4; i++) s.push(rod([.5 + i*.33, .37, 13.2], [.5 + i*.33, .37, 17], .4, 'oak', {noLine: true}), sph(.5 + i*.33, .37, 18.4, 1.9, 'bark'));
      s.push(cyl(1.5, 1.66, .1, 12.4, 15.4, 'wood'), sph(1.46, 1.64, 15.6, 1, 'cream', {noLine: true}), sph(1.54, 1.68, 15.6, 1, 'red', {noLine: true})); }
    for (let i = 0; i < 7; i++){ const t = (i + .5)/7, x = .12 + t*1.76, z = Hw - 3 - Math.sin(t*Math.PI)*3; s.push(obox([x, 1.98, z - 1.6], [1, 0, 0], [0, 1, 0], [0, 0, 1], .06*K, .2, 1.6, ['red', 'gold', 'blue', 'green'][i % 4], {noLine: true})); }
    s.push(rod([1.88, 1.9, Hw - 1], [2.02, 2.02, Hw - 2], .4, 'iron', {noLine: true}), box(1.97, 1.97, Hw - 8, 2.07, 2.07, Hw - 3, 'gold'));
    return {w: 2, h: 2, solids: s}; },
  /* the fair's maypole (1x1): a tall pole wound in a ribbon, a garland at its crown, ribbons in the fair's colours fanned
     out to pegs round it */
  maypole: (v) => { const s = [], C = ['red', 'gold', 'blue', 'green', 'purple', 'cream'];
    s.push(cyl(.5, .5, .06, 0, 66, 'cream'), sph(.5, .5, 68, 2.4, 'gold'), cyl(.5, .5, .2, 60, 62.4, 'leaf', {noLine: true}));
    for (let k = 0; k < 11; k++) s.push(rod([.5 + .06, .5, k*6], [.5 - .06, .5, k*6 + 3], .5, C[k % 2 ? 0 : 1], {noLine: true}));
    for (let k = 0; k < 6; k++){ const a = (k + (v % 3)*.3)/6*Math.PI*2; s.push(rod([.5, .5, 61], [.5 + Math.cos(a)*.48, .5 + Math.sin(a)*.48, .4], .45, C[k], {noLine: true})); }
    for (let k = 0; k < 5; k++){ const a = k/5*Math.PI*2; s.push(sph(.5 + Math.cos(a)*.2, .5 + Math.sin(a)*.2, 61.2, 1.1, k % 2 ? 'red' : 'cream', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  /* (the user, 12 Dec: "for forward camps be even larger tents and related NPCs") the forward camp's mess tent (4x3, along
     x, open to the front +y): a long marquee on six poles, its roof in striped widths under a scalloped valance, its sides
     left open; under it a trestle table laid with bowls, a loaf and a jug, a bench each side, a water barrel and a kettle
     on its trivet by the back pole, a lantern hung from the ridge; guy ropes out to pegs at its corners */
  messtent: (v) => { const s = [], m = ['red', 'blue', 'green', 'ochre'][v % 4], Hw = 22, Hr = 42, alt = v & 4 ? 1 : 0;
    for (let i = 0; i < 8; i++){ const x0 = .1 + i*.475, x1 = x0 + .475; s.push(gable(x0, .1, x1, 2.9, Hw, Hr, 'x', (i + alt) % 2 ? 'canvas' : m, {noLine: i > 0 && i < 7})); }
    for (let i = 0; i < 12; i++){ const x = .2 + i*.3; for (const y of [.06, 2.94]) s.push(sph(x, y, Hw - 1.6, 2, i % 2 ? 'gold' : m, {noLine: true})); }
    for (const [x, y, h] of [[.2, .2, Hw], [3.8, .2, Hw], [.2, 2.8, Hw], [3.8, 2.8, Hw], [.2, 1.5, Hr], [3.8, 1.5, Hr]]) s.push(rod([x, y, 0], [x, y, h + (h === Hr ? 6 : 0)], 1, 'oak'));
    s.push(obox([4.06, 1.5, Hr + 3], [1, 0, 0], [0, 1, 0], [0, 0, 1], .2*K, .3, 2.2, m));      // a pennant from the front pole
    s.push(box(.9, 1.2, 10, 3.1, 1.8, 11.4, 'wood'), box(1, 1.3, 0, 1.12, 1.7, 10, 'oak'), box(2.88, 1.3, 0, 3, 1.7, 10, 'oak'), rod([1.06, 1.5, 3], [2.94, 1.5, 3], .7, 'oak', {noLine: true}));      // the trestle table
    for (const y of [.86, 2.14]){ s.push(box(.95, y - .09, 5.6, 3.05, y + .09, 6.8, 'wood'), box(1.05, y - .06, 0, 1.15, y + .06, 5.6, 'oak', {noLine: true}), box(2.85, y - .06, 0, 2.95, y + .06, 5.6, 'oak', {noLine: true})); }
    for (const [x, y] of [[1.3, 1.36], [1.9, 1.64], [2.5, 1.36], [2.8, 1.64]]) s.push(ell(x, y, 12, .08, .07, 1.2, 'wood', {noLine: true}));
    s.push(ell(2.1, 1.42, 12.6, .16, .08, 1.6, 'bread'), cyl(1.6, 1.58, .06, 11.4, 15, 'clay'), cyl(1.6, 1.58, .03, 15, 16.2, 'clay', {noLine: true}));
    s.push(cyl(3.5, .55, .2, 0, 12, 'oak'), cyl(3.5, .55, .21, 2, 3, 'iron', {noLine: true}), cyl(3.5, .55, .21, 9, 10, 'iron', {noLine: true}), cyl(.6, .5, .12, 0, 3.4, 'iron'), ell(.6, .5, 5.4, .13, .11, 2.4, 'iron'), rod([.6, .5, 7.6], [.72, .46, 8.4], .5, 'iron', {noLine: true}));      // the water barrel; the kettle on its trivet
    s.push(rod([2, 1.5, Hr - 1], [2, 1.5, Hr - 8], .3, 'iron', {noLine: true}), box(1.94, 1.44, Hr - 12, 2.06, 1.56, Hr - 8, 'gold'));      // the lantern from the ridge
    for (const [x, y, ex, ey] of [[.2, .2, -.2, -.2], [3.8, .2, 4.2, -.2], [.2, 2.8, -.2, 3.2], [3.8, 2.8, 4.2, 3.2], [.2, 1.5, -.35, 1.5]]) s.push(rod([x, y, x === .2 && y === 1.5 ? Hr + 2 : Hw], [ex, ey, 0], .35, 'rope', {noLine: true}), box(ex - .025, ey - .025, 0, ex + .025, ey + .025, 2.6, 'oak', {noLine: true}));
    return {w: 4, h: 3, solids: s}; },
  bigtent: (v) => { const s = [], m = ['canvas', 'red', 'blue', 'ochre'][v % 4], Hw = 15, Hr = 38;      /* (the user, 12 Dec: "polished tents ... in proper scale": a fly sheet over the roof standing out past the eaves, a porch over the door on two poles, the walls in seamed widths with a muddied hem, one side's wall rolled up to show a cot and a chest inside, a stovepipe through the fly) */
    s.push(box(.18, .12, 0, 1.82, 2.88, Hw, m), gable(.18, .12, 1.82, 2.88, Hw - .5, Hr - 1, 'y', m, {noLine: true}));
    s.push(gable(-.02, .02, 2.02, 2.98, Hw - 2.5, Hr + 1.5, 'y', m), box(.16, .1, 0, 1.84, 2.9, 2.2, 'leather', {noLine: true}));
    for (const y of [.72, 1.32, 1.92, 2.5]){ s.push(rod([.17, y, 2.4], [.17, y, Hw - 2.6], .5, m, {noLine: true, noShadow: true}), rod([1.83, y, 2.4], [1.83, y, Hw - 2.6], .5, m, {noLine: true, noShadow: true}), rod([.02, y, Hw - 2], [1, y, Hr + 1.6], .5, m, {noLine: true, noShadow: true}), rod([1.98, y, Hw - 2], [1, y, Hr + 1.6], .5, m, {noLine: true, noShadow: true})); }
    s.push(box(1.8, .9, 2.2, 1.84, 2.1, Hw - 3, 'dark', {noLine: true}), rod([1.86, .86, Hw - 2.4], [1.86, 2.14, Hw - 2.4], 1.8, m, {noLine: true}), box(1.5, 1.1, 2.2, 1.78, 1.9, 6, 'wood', {noLine: true}), box(1.6, 1.12, 6, 1.78, 1.5, 7.4, 'cream', {noLine: true}));      /* (the side rolled up: a cot and a blanket inside) */
    s.push(box(.7, 2.88, 0, 1.3, 2.91, 26, 'soot', {noLine: true}), rod([.62, 2.92, 1], [.74, 2.94, 25], 2.2, m, {noLine: true}), rod([1.38, 2.92, 1], [1.26, 2.94, 25], 2.2, m, {noLine: true}));
    s.push(pent(.4, 2.9, 1.6, 3.32, 30, 24, 'y', m), rod([.44, 3.28, 0], [.44, 3.28, 25], .9, 'oak'), rod([1.56, 3.28, 0], [1.56, 3.28, 25], .9, 'oak'));      /* (the porch over the door) */
    for (const y of [-.1, 3.1]) s.push(rod([1, y, 0], [1, y, Hr + 5], 1, 'oak'));
    s.push(cyl(1.42, .7, .06, Hr - 14, Hr + 6, 'iron'), cyl(1.42, .7, .1, Hr + 6, Hr + 7.4, 'iron', {noLine: true}));
    for (const [x0, y0, x1, y1] of [[0, .7, -.3, .7], [0, 2.3, -.3, 2.3], [2, .7, 2.3, .7], [2, 2.3, 2.3, 2.3]]) s.push(rod([x0, y0, Hw - 2], [x1, y1, 0], .35, 'rope', {noLine: true}), box(x1 - .025, y1 - .025, 0, x1 + .025, y1 + .025, 2.6, 'oak', {noLine: true}));
    return {w: 2, h: 3, solids: turn(s, false), chim: [[1.42, .7, Hr + 7.4, 3]]}; },      // (the stove's smoke rising from its pipe, the user, 12 Dec: "things that should be animated, should be")
  // a camp's post-and-rail fence (1x1, along x; v >= 4 along y): stout posts and two rails, the top one at a person's waist
  railfence: (v) => { const s = [], r = v >= 4; for (const x of [.08, .92]) s.push(box(x - .06, .44, 0, x + .06, .56, 16, 'oak')); s.push(box(0, .47, 6, 1, .53, 7.6, 'wood', {noLine: true}), box(0, .47, 12.4, 1, .53, 14, 'wood', {noLine: true})); return {w: 1, h: 1, solids: turn(s, r)}; },
  // the keeper's camp desk (1x1): a folding trestle table, the camp's ledger open on it with an inkpot and a quill, a
  // shuttered lantern and a small coffer, a stool behind it; its front (where the keeper sits to it) is -y
  campdesk: (v) => { const s = [], top = 12;
    for (const [x, y] of [[.12, .22], [.88, .22], [.12, .78], [.88, .78]]) s.push(rod([x, y, 0], [x + (x < .5 ? .1 : -.1), .5, top], .9, 'oak', {noLine: true}));
    s.push(box(.06, .16, top, .94, .84, top + 1.6, 'wood'), box(.2, .3, top + 1.6, .62, .62, top + 2.4, 'cream'), box(.4, .3, top + 1.6, .42, .62, top + 2.6, 'leather', {noLine: true}), cyl(.72, .36, .05, top + 1.6, top + 3.4, 'soot'), rod([.72, .36, top + 3], [.82, .3, top + 8], .3, 'cream', {noLine: true}));
    s.push(box(.66, .6, top + 1.6, .86, .8, top + 6, 'iron'), box(.68, .62, top + 2.6, .84, .78, top + 5, 'fire', {noLine: true}), box(.14, .58, top + 1.6, .36, .8, top + 4.6, 'oak'), box(.14, .58, top + 4.6, .36, .8, top + 5.2, 'gold', {noLine: true}));
    s.push(cyl(.5, -.08, .14, 0, 9, 'oak'), cyl(.5, -.08, .17, 9, 10.4, 'wood'));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // the cooking fire's spit (1x1, set over the camp's fire, reason 'over'): two forked posts either side of the fire, the
  // spit across them with a joint on it and its crank, a dripping pan beneath
  spit: (v) => { const s = [], z = 14;
    for (const x of [.06, .94]){ s.push(rod([x, .5, 0], [x, .5, z], 1.2, 'oak')); s.push(rod([x, .5, z - 1], [x - .06, .5, z + 3], .7, 'oak', {noLine: true}), rod([x, .5, z - 1], [x + .06, .5, z + 3], .7, 'oak', {noLine: true})); }
    s.push(rod([.02, .5, z], [1.02, .5, z], .6, 'iron'), rod([1.02, .5, z], [1.02, .5, z - 4], .5, 'iron', {noLine: true}), ell(.5, .5, z, .2, .12, 4, 'bread'), ell(.5, .5, z + 1.5, .12, .08, 2, 'leather', {noLine: true}));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // the smith's furnace (1x1, its mouth to +y; the user, 24 Dec: "forge furnace looks weird"): a brick-lined mouth in a block of
  // coursed stone under an iron-bound breast, a hood drawn in to its stack; the bed of coals in the mouth, its flames the
  // view's own (md.furn: where they burn, view/world.js), an iron lip before it and the poker leant by it
  smithforge: (v, sd) => { const s = [], NL = {noLine: true}, NN = {noLine: true, noShadow: true};
    s.push(box(.02, .02, 0, .98, .98, 1.6, 'granite'), box(.05, .05, 1.6, .95, .94, 5, 'granite', {dots: ['soot', .03]}));      // the footing and the sill
    s.push(box(.05, .05, 5, .95, .4, 17, 'granite'), box(.05, .4, 5, .18, .94, 17, 'granite', {dots: ['soot', .02]}), box(.82, .4, 5, .95, .94, 17, 'granite', {dots: ['soot', .02]}));      // the back and the cheeks
    s.push(box(.18, .4, 5, .82, .44, 17, 'soot', NN), box(.18, .44, 5, .2, .9, 16, 'brick', NN), box(.8, .44, 5, .82, .9, 16, 'brick', NN));      // the sooted back, the brick lining
    s.push(box(.18, .42, 5, .82, .9, 6.4, 'ember', NN)); for (let k = 0; k < 5; k++) s.push(ell(.28 + k*.11, .8 + .05*hh(sd, k, 1), 6.2, .06, .05, 1.1 + .7*hh(sd, k, 2), k & 1 ? 'char' : 'ember', NN));      // the coals
    s.push(box(.18, .78, 15, .82, .95, 17, 'brick'), box(.18, .8, 13.4, .33, .94, 15, 'brick', NL), box(.67, .8, 13.4, .82, .94, 15, 'brick', NL));      // the arch over the mouth, its springers
    s.push(box(.2, .93, 4.4, .8, .99, 5.4, 'iron', NL));      // the iron lip
    s.push(box(.01, .01, 17, .99, .99, 19, 'trimstone'), box(.04, .96, 11.2, .18, .965, 12.4, 'iron', NN), box(.82, .96, 11.2, .96, .965, 12.4, 'iron', NN));      // the shelf over it, the iron bands
    s.push(box(.08, .05, 19, .92, .86, 24, 'granite', {dots: ['soot', .02]}), box(.16, .05, 24, .84, .74, 29, 'granite', {dots: ['soot', .03]}), box(.24, .05, 29, .76, .6, 43, 'granite', {dots: ['soot', .02]}), box(.2, .02, 43, .8, .64, 45, 'trimstone'), box(.32, .14, 45, .68, .5, 45.3, 'soot', NN));      // the hood drawn in, the stack and its cap
    s.push(rod([.93, .99, 0], [.9, .95, 14], .45, 'iron', NN), box(.3, .8, 19, .36, .86, 21, 'iron', NL), cyl(.68, .9, .05, 19, 20.6, 'iron', NL));      // the poker, a tool and a pot on the shelf
    return {w: 1, h: 1, solids: s, furn: [[.5, .84, 6]]}; },
  // the smith's field forge (2x1): a hearth of stacked stone at a working height, its bed of glowing coals under a small
  // iron hood and flue, a leather bellows worked from the side, a quench tub and a rack of tongs
  fieldforge: (v) => { const s = [];
    s.push(box(.08, .14, 0, 1.18, .86, 13, 'stone', {dots: ['soot', .02]}), box(.06, .12, 13, 1.2, .88, 14.4, 'dark'), box(.2, .26, 14.4, 1.06, .74, 15.2, 'ember', {noLine: true, noShadow: true}));
    s.push(box(.3, .3, 30, .96, .7, 33, 'iron'), cyl(.63, .5, .1, 33, 48, 'iron'), box(.3, .3, 22, .34, .34, 30, 'iron', {noLine: true}), box(.92, .3, 22, .96, .34, 30, 'iron', {noLine: true}));
    s.push(ell(1.48, .5, 9, .22, .2, 4, 'leather'), rod([1.3, .5, 9], [1.16, .5, 10], .8, 'oak', {noLine: true}), rod([1.6, .5, 11], [1.78, .5, 20], .6, 'oak', {noLine: true}));
    s.push(cyl(1.7, .2, .16, 0, 8, 'oak'), cyl(1.7, .2, .13, 7, 7.6, 'water', {noLine: true}), rod([1.84, .78, 0], [1.84, .78, 14], .5, 'iron', {noLine: true}), rod([1.9, .74, 0], [1.88, .8, 13], .5, 'iron', {noLine: true}));
    return {w: 2, h: 1, solids: turn(s, v >= 4)}; },
  // a city's wall seen from outside it (1x1, along x): ashlar on a battered plinth, a string course, the wall-walk's
  // parapet with its merlons, the odd arrow slit; v >= 4 along y
  citywall: (v, sd) => { const s = [], H = 58, m = v % 2 ? 'stone' : 'pale';
    s.push(box(0, .1, 0, 1, .9, 5, 'stone', {dots: ['moss', .04]}), box(0, .16, 5, 1, .84, H, m, {dots: ['soot', .006]}), box(-.02, .12, H - 12, 1.02, .88, H - 10, 'trimstone'));
    for (const x of [0, .5]) s.push(box(x + .04, .16, H, x + .3, .84, H + 8, m));
    if (hh(v, sd, 1) < .5) s.push(box(.46, .83, 26, .54, .86, 36, 'soot', {noLine: true}));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // the city's gate (3x1, along x): two square towers with their crenels and slits, the arch between them with its
  // gates open and the portcullis drawn up, the city's banner over the arch
  citygate: (v) => { const s = [], H = 74, A = 46, m = 'pale';
    for (const x0 of [0, 2]){ s.push(box(x0 - .06, 0, 0, x0 + 1.06, 1, 6, 'stone'), box(x0, .04, 6, x0 + 1, .96, H, m, {dots: ['soot', .006]}), box(x0 - .04, 0, H - 12, x0 + 1.04, 1, H - 10, 'trimstone'));
      for (const x of [x0, x0 + .4, x0 + .8]) s.push(box(x + .02, .04, H, x + .2, .96, H + 9, m));
      s.push(box(x0 + .44, .95, 30, x0 + .56, .98, 42, 'soot', {noLine: true})); }
    s.push(box(1, .08, A, 2, .92, H - 6, m), box(1, .06, A - 4, 2, .94, A, 'trimstone'), box(1.04, .1, H - 6, 1.96, .9, H - 4, 'trimstone'));
    s.push(box(1.1, .5, 0, 1.12, .9, A - 4, 'oak', {noLine: true}), box(1.88, .5, 0, 1.9, .9, A - 4, 'oak', {noLine: true}), box(1.08, .86, A - 12, 1.92, .9, A - 5, 'iron', {noLine: true}));
    s.push(box(1.3, .92, A + 2, 1.7, .95, H - 10, v % 2 ? 'blue' : 'red', {noLine: true}), box(1.3, .95, A + 8, 1.7, .96, A + 12, 'gold', {noLine: true}));
    return {w: 3, h: 1, solids: s, gate: true, dims: {clear: A - 6}}; },
  // the gate guard's post at the forward camp (iq-m5-323, the user: "their own set of basic stuff"): a sentry box of
  // boards (1x1, open to the front, +y) under a pent roof, a horn hung on a peg on its side; a brazier on its iron tripod
  // with its bed of coals; a spear rack with a spare spear and a round shield hung on it
  sentrybox: (v) => { const s = [];
    s.push(box(.1, .1, 0, .9, .2, 44, 'wood'), box(.1, .1, 0, .2, .86, 44, 'wood'), box(.8, .1, 0, .9, .86, 44, 'wood'), box(.2, .2, 0, .8, .86, 1.5, 'oak', {noLine: true}));
    s.push(pent(.02, .02, .98, .98, 50, 42, 'y', 'slate'), box(.84, .84, 0, .9, .9, 44, 'oak'), box(.1, .84, 0, .16, .9, 44, 'oak'));
    s.push(rod([.9, .5, 30], [.95, .5, 30], .5, 'iron', {noLine: true}), rod([.96, .38, 31], [.96, .6, 27], 1.6, 'bone'), rod([.96, .6, 27], [.96, .64, 29], 1.2, 'gold', {noLine: true}));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  gatebrazier: (v) => { const s = [];
    for (const a of [0, 2.09, 4.19]) s.push(rod([.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, 0], [.5 + Math.cos(a)*.14, .5 + Math.sin(a)*.14, 12], .7, 'iron'));
    s.push(cone(.5, .5, .14, .26, 11, 16, 'iron'), cone(.5, .5, .22, .14, 15.4, 17.4, 'ember', {noLine: true, noShadow: true}), cone(.5, .5, .1, .02, 17, 21, 'fire', {noLine: true, noShadow: true}));
    return {w: 1, h: 1, solids: s}; },
  spearrack: (v) => { const s = [box(.08, .4, 0, .92, .6, 2, 'oak'), box(.1, .44, 2, .18, .56, 30, 'oak'), box(.82, .44, 2, .9, .56, 30, 'oak'), box(.08, .45, 27, .92, .55, 30, 'oak')];
    for (const x of [.34, .56]) s.push(rod([x, .52, 2], [x, .48, 50], .8, 'oak'), cone(x, .48, .035, 0, 50, 56, 'steel'));
    s.push(rod([.74, .58, 16], [.74, .62, 16], 7, v % 2 ? 'blue' : 'red'), rod([.74, .62, 16], [.74, .64, 16], 2, 'gold'), rod([.74, .62, 16], [.74, .625, 16], 7.6, 'iron', {cut: [rod([.74, .57, 16], [.74, .67, 16], 6.6, 'iron')]}));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // a weapon rack: swords (0), spears (1), swords, spears and an axe (2), swords and a round shield (3); v >= 4 turned
  weaponrack: (v) => { const s = [box(.04, .3, 0, .96, .7, 1.6, 'oak'), box(.08, .4, 1.6, .15, .5, 14, 'oak'), box(.85, .4, 1.6, .92, .5, 14, 'oak'), box(.04, .4, 11.6, .96, .52, 14, 'wood')], k = v % 4;
    /* (447: it read as a leaded window, its blades shut in a frame: now a low rail the arms lean on, their heads clear
       above it, each the breadth of a hand so it can be told; iq-m5-403's heights kept, a spear 2.5 m) */
    const spear = x => s.push(rod([x, .64, 1.6], [x, .5, 30], .8, 'wood'), cone(x, .5, .03, .1, 28, 30.6, 'steel'), cone(x, .49, .1, 0, 30.6, 36.4, 'steel'));
    const blade = x => s.push(box(x - .07, .53, 1.6, x + .07, .57, 14.6, 'steel'), box(x - .13, .52, 14.6, x + .13, .58, 16, 'gold'), cyl(x, .55, .03, 16, 19.4, 'leather'), sph(x, .55, 20.2, 1.3, 'gold'));
    const axe = x => s.push(rod([x, .6, 1.6], [x, .53, 25], .8, 'wood'), box(x - .02, .51, 18.6, x + .17, .55, 24, 'steel'), box(x + .12, .51, 17.4, x + .19, .55, 25.2, 'steel'));
    if (k === 0) for (const x of [.24, .5, .76]) blade(x);
    else if (k === 1) for (const x of [.22, .5, .78]) spear(x);
    else if (k === 2){ blade(.24); axe(.46); spear(.78); }
    else { blade(.24); s.push(rod([.6, .54, 9], [.6, .6, 9], 6.8, 'iron'), rod([.6, .6, 9], [.6, .62, 9], 5.8, 'red', {noLine: true}), rod([.6, .62, 9], [.6, .65, 9], 1.9, 'gold')); spear(.9); }
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // an armour stand: steel with a red plume (0), dark iron and leather (1), gilded parade armour (2); a shield against it
  armourstand: (v) => { const k = v % 3, m = ['steel', 'iron', 'gold'][k], t = ['red', 'leather', 'blue'][k], A = d => [.5 - d, .5 + d], s = [box(.16, .44, 0, .84, .56, 2, 'oak'), box(.44, .16, 0, .56, .84, 2, 'oak'), cyl(.5, .5, .05, 2, 34, 'wood')];
    s.push(cone(.5, .5, .27, .2, 11, 16, t), cyl(.5, .5, .2, 16, 17.4, 'leather', {noLine: true}), cone(.5, .5, .19, .3, 17.4, 25, m), ell(.5, .5, 25, .3, .3, 3.8, m), box(.64, .64, 18, .69, .69, 27, 'pale', {noLine: true}));
    for (const d of [-.27, .27]) s.push(ell(...A(d), 25.5, .13, .13, 3.6, m));      // the shoulder plates
    s.push(cyl(.5, .5, .1, 29, 32.4, 'soot', {noLine: true}), cyl(.5, .5, .2, 32.4, 36, m), ell(.5, .5, 36, .2, .2, 4.6, m), box(.5, .5, 34, .665, .665, 35.4, 'soot', {noLine: true}));      // the helm, its eye slit
    if (k !== 1) s.push(ell(.47, .47, 40.6, .06, .1, 3, k ? 'gold' : 'red'));
    return {w: 1, h: 1, solids: s}; },
  // an archery target: a straw boss on a tripod, painted rings, arrows in it; v >= 4 turned (faces +x)
  target: (v, sd) => { const s = [rod([.24, .58, 0], [.42, .5, 25], 1.2, 'oak'), rod([.76, .58, 0], [.58, .5, 25], 1.2, 'oak'), rod([.5, .16, 0], [.5, .46, 26], 1.2, 'oak')], old = (v & 3) === 2;      /* (v 2: an old butt, its face faded and patched, iq-m5-336b) */
    s.push(rod([.5, .44, 20], [.5, .52, 20], 9, v % 2 ? 'hay' : 'straw'), rod([.5, .52, 20], [.5, .525, 20], 7.2, old ? 'cblue' : 'blue', {noLine: true}), rod([.5, .525, 20], [.5, .53, 20], 4.8, old ? 'cred' : 'red', {noLine: true}), rod([.5, .53, 20], [.5, .535, 20], 2.4, old ? 'ochre' : 'gold', {noLine: true}));
    if (old) s.push(box(.56, .53, 15, .7, .545, 18.6, 'canvas', {noLine: true}), rod([.36, .52, 26], [.64, .52, 26], .7, 'rope', {noLine: true}));      // a patch of sacking stitched on, a cord at its top
    for (let k = 0; k < 3; k++){ const x = .45 + hh(k, sd, 1)*.12, z = 17 + hh(k, sd, 2)*7; s.push(rod([x, .53, z], [x + .02, .68, z + 1], .45, 'oak', {noLine: true}), sph(x + .02, .68, z + 1, .9, 'cream', {noLine: true})); }
    return {w: 1, h: 1, solids: turn(s, (v & 7) >= 4)}; },
  // a training dummy: straw on a crossbar (0), padded leather with a shield (1), or a hacked pell post (2)
  dummy: (v) => { const k = v % 3, s = [box(.22, .45, 0, .78, .55, 2.4, 'oak'), box(.45, .22, 0, .55, .78, 2.4, 'oak')];
    if (k === 2){ s.push(cyl(.5, .5, .12, 0, 30, 'oak'), cone(.5, .5, .12, .06, 30, 33, 'oak')); for (const z of [12, 18, 23]) s.push(box(.4, .615, z, .6, .625, z + .8, 'soot', {noLine: true})); return {w: 1, h: 1, solids: s}; }
    const m = k ? 'leather' : 'straw';
    s.push(cyl(.5, .5, .05, 2, 18, 'oak'), ell(.5, .5, 22, .16, .13, 8, m), rod([.24, .5, 26], [.76, .5, 26], 1.8, 'oak'), sph(.5, .5, 33, 4.2, k ? 'leather' : 'canvas'), cyl(.5, .5, .06, 28.5, 29.6, 'rope', {noLine: true}));
    if (!k) s.push(ell(.24, .5, 26, .07, .07, 2.6, 'straw'), ell(.76, .5, 26, .07, .07, 2.6, 'straw')); else s.push(rod([.26, .52, 22], [.26, .6, 22], 5.4, 'wood'), sph(.26, .61, 22, 1.5, 'iron'));
    return {w: 1, h: 1, solids: s}; },
  // a banner pole: a standard in the guild's colours, red and gold (v 0), blue (1), green (2), purple (3)
  bannerpole: (v) => { const [m1, m2] = [['red', 'gold'], ['blue', 'cream'], ['green', 'gold'], ['purple', 'gold']][v % 4], r2 = Math.SQRT1_2;
    const s = [prismN(.5, .5, .18, 0, 4, 'stone', 6), cone(.5, .5, .1, .05, 4, 7, 'iron'), cyl(.5, .5, .035, 4, 72, 'oak'), sph(.5, .5, 74, 2.2, 'gold'), rod([.5, .5, 67], [.97, .5, 67], 1, 'oak')];      /* (the cloth hung from a crossbar beside the pole, the pole at its hoist, broad side to the viewer, iq-m5-373) */
    s.push(box(.53, .49, 38, .95, .52, 66, m1, {cut: [obox([.74, .505, 38], [r2, 0, r2], [0, 1, 0], [-r2, 0, r2], 4, 2, 4, m1)]}), box(.53, .52, 57, .95, .525, 61, m2, {noLine: true}), rod([.74, .52, 49], [.74, .53, 49], 3.2, m2, {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a toll chain across a road (iq-m5-116; the audit: "the toll without a chain"): two stout posts either side of the
  // way, iron-capped, a ring on each, a heavy chain sagging between them in links, a board on the first; v >= 4 along x
  tollchain: (v) => { const s = [], Y0 = .3, Y1 = 3.7, ZT = 17, ZM = 10.5;
    for (const y of [Y0, Y1]){ s.push(cyl(.5, y, .1, 0, 22, 'oak'), cone(.5, y, .11, .04, 22, 25, 'iron'), cyl(.5, y, .11, 15.5, 17.5, 'iron')); }
    const at = t => [.5, Y0 + (Y1 - Y0)*t, ZM + (ZT - ZM)*Math.pow(2*t - 1, 2)];
    for (let k = 0; k < 14; k++){ const a = at(k/14), b = at((k + 1)/14); s.push(rod(a, b, .8, 'iron', {noLine: true})); if (k % 2) s.push(sph(...at((k + .5)/14), 1.3, 'iron', {noLine: true})); }
    s.push(box(.42, Y0 + .1, 18, .44, Y0 + .62, 22, 'oak'), box(.41, Y0 + .14, 18.6, .42, Y0 + .58, 21.4, 'cream', {noLine: true}));
    return {w: 1, h: 4, solids: turn(s, v >= 4)}; },
  /* a mining and forge town's industry (iq-m5-145, Cinderhold's proposal of iq-m5-085), set by the World Builder in the
     mine yards and the forges' yards (view/citymap.js industry), never on a street:
     a slag heap (2x2): the clinker tipped from the forges and the smelters, a mound of lumps fused into a ragged crest
     a little over a man's height, a cooled tongue run down its front, rusted lumps in its skin, loose clinker about its
     foot; v % 4 its lumps and height */
  slagheap: (v, sd) => { const s = [], k = v % 4;
    s.push(ell(1, 1.02, 0, .86, .78, 1.6, 'slag', {noShadow: true, noLine: true, keep: 1}));      // the clinker spread at its foot
    const hi = k === 3 ? .82 : 1; s.push(ell(1, 1.02, 0, .8, .72, 24*hi, 'slag', {cut: [box(-.5, -.5, -60, 2.5, 2.5, 0, 'slag')]}));      // the mound, broad and low (its dome above the ground only)
    const lumps = [[.84, .9, 20, .36, .32, 11], [1.16, 1.08, 17, .34, .36, 9], [.98, .96, 27, .22, .2, 7], [1.3, .76, 8, .3, .26, 8], [.68, 1.28, 6, .3, .26, 7], [1.32, 1.3, 6, .26, .24, 6]];
    lumps.forEach(([x, y, z, rx, ry, rz], i) => s.push(ell(x + (hh(i, sd, 41) - .5)*.1, y + (hh(i, sd, 42) - .5)*.1, z*hi, rx, ry, rz*hi, 'slag')));
    for (let i = 0; i < 5; i++){ const a = hh(i, sd, 47)*Math.PI*2, d = .2 + hh(i, sd, 48)*.4, z = 24*hi*Math.sqrt(Math.max(0, 1 - d*d/.55)); s.push(sph(1 + Math.cos(a)*d, 1.02 + Math.sin(a)*d*.9, z, 1.6 + hh(i, sd, 49), 'slagrust', {noLine: true})); }      // rusted lumps in its skin
    s.push(ell(1.2, 1.56, 3.5, .34, .2, 4, 'slag'), ell(1.34, 1.78, 1.5, .2, .12, 2, 'slag', {noLine: true}));      // the tongue of slag that ran down its front and cooled
    for (let i = 0; i < 9; i++){ const a = hh(i, sd, 43)*Math.PI*2, d = .74 + hh(i, sd, 44)*.18, x = 1 + Math.cos(a)*d*.95, y = 1.02 + Math.sin(a)*d*.85; if (x < .08 || x > 1.92 || y < .08 || y > 1.92) continue;
      s.push(sph(x, y, 1.4, 1.6 + hh(i, sd, 45)*1.4, hh(i, sd, 46) < .25 ? 'slagrust' : 'slag', {noLine: true})); }
    return {w: 2, h: 2, solids: s}; },
  /* a hand winch (1x1) at a mine's head or a forge's door: two timber cheeks on a sill, an iron drum wound with chain on
     its axle, a crank each side, the chain run down to a heavy coil on the ground with its hook. Turned to its work */
  chainwinch: (v, sd) => { const s = [], dz = 15, dy = .5;
    s.push(box(.12, .22, 0, .88, .3, 2.6, 'oak'), box(.12, .7, 0, .88, .78, 2.6, 'oak'));      // the sill
    for (const x of [.2, .8]) s.push(box(x - .05, .22, 2.6, x + .05, .78, 4.6, 'oak'), rod([x, .26, 2.6], [x, dy, dz + 2], 1.4, 'oak'), rod([x, .74, 2.6], [x, dy, dz + 2], 1.4, 'oak'));      // the cheeks, A-framed
    s.push(rod([.18, dy, dz], [.82, dy, dz], 1.8, 'iron'), rod([.28, dy, dz], [.72, dy, dz], 4.6, 'newwood'));      // the axle and the drum
    for (let k = 0; k < 3; k++){ const x = .33 + k*.13; s.push(rod([x, dy, dz], [x + .06, dy, dz], 5.8, 'dark', {noLine: true})); }      // the chain wound on it, turn by turn
    for (const [x, sgn] of [[.12, -1], [.88, 1]]) s.push(rod([x, dy, dz], [x, dy - .16, dz - 4.5], .6, 'iron', {noLine: true}), rod([x, dy - .16, dz - 4.5], [x + sgn*.06, dy - .16, dz - 4.5], .7, 'oak', {noLine: true}));      // the cranks
    const at = t => [.5 + .02*Math.sin(t*9), dy + .06 + t*.3, dz - 2 - t*(dz - 3)];      // the chain hung down to its coil
    for (let k = 0; k < 6; k++){ const a = at(k/6), b = at((k + 1)/6); s.push(rod(a, b, .7, 'iron', {noLine: true})); if (k % 2) s.push(sph(...at((k + .5)/6), 1, 'iron', {noLine: true})); }
    for (let r = 0; r < 3; r++) for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2 + r*.3, rr = .22 - r*.06; s.push(sph(.5 + Math.cos(a)*rr, .86 + Math.sin(a)*rr*.55, 1.1 + r*1.5, 1.3, k % 2 ? 'dark' : 'iron', {noLine: true})); }      // the coil on the ground, three turns
    s.push(rod([.66, .9, 1.4], [.74, .94, 1.4], .9, 'iron', {noLine: true}), sph(.76, .95, 2, 1.1, 'iron', {noLine: true}));      // its hook
    return {w: 1, h: 1, solids: s}; },
  /* the fen's and the Cinder Reach's working country round their towns and in their road scenes (iq-m5-209, the user's
     answer (9) of 11 Nov; laid by the World Builder: view/outskirts209.js, sim/scene.js sceneDress): */
  // a peat stack (1x1): cut turves built up in courses into a ridged loaf, each turf its own block, a little to the chin
  peatstack: (v, sd) => { const s = [], H = [4, 5, 4, 5][v % 4];
    for (let r = 0; r < H; r++){ const inset = r*.09, n = 4 - (r > 1 ? 1 : 0); for (let k = 0; k < n; k++){ const x0 = .1 + inset + k*(.8 - 2*inset)/n, x1 = x0 + (.8 - 2*inset)/n - .02, j = (hh(r, k, sd) - .5)*.03;
      s.push(box(x0, .24 + inset*1.3 + j, r*4.2, x1, .76 - inset*1.3 + j, r*4.2 + 4, 'peat')); } }
    s.push(box(.36, .44, H*4.2, .64, .56, H*4.2 + 1.6, 'turf', {noLine: true}));      // a turf laid along the ridge against the rain
    return {w: 1, h: 1, solids: turn(s, (v & 4) > 0)}; },
  // a peat bank (2x1): the cutting's face, a low step of black peat under its turf, the cut turves stood in little foots to
  // dry before it, the slane (the peat spade) left stuck in the bank; its face to +y
  peatbank: (v, sd) => { const s = [box(0, .05, 0, 2, .48, 7, 'peat'), box(0, .05, 7, 2, .48, 8.4, 'turf', {noLine: true}), box(0, .48, 0, 2, .56, .6, 'black', {noLine: true, noShadow: true})];
    for (let k = 0; k < 5; k++){ const x = .2 + k*.38 + (hh(k, sd, 1) - .5)*.06, y = .78 + (hh(k, sd, 2) - .5)*.1;
      s.push(rod([x - .06, y, .4], [x, y, 5], 2.1, 'peat', {noLine: true}), rod([x + .06, y, .4], [x, y, 5], 2.1, 'peat', {noLine: true}), rod([x, y - .06, .4], [x, y, 5.2], 2, 'peat', {noLine: true})); }
    if (v % 2 === 0) s.push(rod([1.7, .3, 6], [1.76, .36, 18], .7, 'oak', {noLine: true}), box(1.64, .26, 2, 1.78, .34, 7, 'iron', {noLine: true}));
    return {w: 2, h: 1, solids: s}; },
  // a withy fence (1x1, along x): living willow woven between three stakes, the osiers' stems lit along their rows, shoots
  // springing from the stakes' tops; to the chest
  withyfence: (v, sd) => { const s = [];
    for (const x of [.08, .5, .92]) s.push(rod([x, .5, 0], [x + (hh(x*9, sd, 3) - .5)*.04, .5, 18], 1.1, 'osier'));
    for (let r = 0; r < 5; r++){ const z = 3 + r*2.9; for (let k = 0; k < 4; k++){ const x0 = k*.25, x1 = x0 + .25, w = ((k + r) & 1 ? .03 : -.03); s.push(rod([x0, .5 + w, z], [x1, .5 - w, z + .3], 1, 'osier', {noLine: true})); } }
    for (const x of [.08, .5, .92]) for (let k = 0; k < 3; k++){ const a = (k - 1)*.6 + hh(k, x*7, sd); s.push(ell(x + Math.sin(a)*.08, .5 + Math.cos(a)*.03, 20 + k*1.5, .06, .04, 2.4, 'willow', {noLine: true})); }
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // a spoil heap (2x2): the waste rock of an old working, a cone of broken grey-brown stone, a few stones rolled to its foot,
  // scrub coming on its flanks
  spoilheap: (v, sd) => { const s = [], hi = [1, .9, .82, .95][v % 4];
    s.push(ell(1, 1, 0, .86, .78, 4, 'spoil', {noLine: true, keep: 1}), cone(1, 1, .8, .1, 0, 26*hi, 'spoil'), ell(1, 1, 26*hi - 1, .12, .1, 2.2, 'spoil', {noLine: true}));      // the scree's foot, the cone tipped from the top
    for (let i = 0; i < 6; i++){ const a = hh(i, sd, 51)*Math.PI*2, d = .3 + hh(i, sd, 52)*.4, z = 26*hi*(1 - d/.8); s.push(ell(1 + Math.cos(a)*d, 1 + Math.sin(a)*d*.9, z, .13, .11, 3, 'turf', {noLine: true})); }
    for (let i = 0; i < 7; i++){ const a = hh(i, sd, 53)*Math.PI*2, d = .82 + hh(i, sd, 54)*.12, x = 1 + Math.cos(a)*d, y = 1 + Math.sin(a)*d*.9; if (x < .08 || x > 1.92 || y < .08 || y > 1.92) continue; s.push(sph(x, y, 1.2, 1.6 + hh(i, sd, 55)*1.2, 'spoil', {noLine: true})); }
    return {w: 2, h: 2, solids: s}; },
  // an old adit (2x2): a hump of the Reach's dark rock cut back to a face, the timbered mouth driven into it (two posts and a
  // sagging lintel), the dark beyond, fallen stone at its foot; its mouth to +y
  oldadit: (v, sd) => { const s = [ell(1, .78, 0, .98, .8, 34, 'rbasalt', {cut: [box(-.5, 1.18, -10, 2.5, 3, 60, 'rbasalt'), box(-.5, -.5, -60, 2.5, 2.5, 0, 'rbasalt')]})];
    s.push(box(.6, 1.06, 0, 1.4, 1.2, 19, 'black', {noLine: true}));      // the dark mouth
    for (const x of [.56, 1.44]) s.push(box(x - .05, 1.14, 0, x + .05, 1.26, 21, 'pittimber'));
    s.push(rod([.48, 1.22, 21], [1.52, 1.22, 19], 2.2, 'pittimber'));      // the lintel, sagging
    for (let i = 0; i < 4; i++) s.push(sph(.7 + hh(i, sd, 61)*.6, 1.4 + hh(i, sd, 62)*.3, 1.4, 1.4 + hh(i, sd, 63), 'rbasalt', {noLine: true}));
    for (let i = 0; i < 5; i++){ const a = hh(i, sd, 64)*Math.PI*2; s.push(ell(1 + Math.cos(a)*.45, .7 + Math.sin(a)*.35, 22 + hh(i, sd, 65)*8, .12, .1, 3, 'turf', {noLine: true})); }      // scrub on its back
    return {w: 2, h: 2, solids: s}; },
  // a fallen headframe (2x2): the shaft's collar of dark stone round its black mouth, one pair of legs still leaning over it,
  // the other pair down across the ground, the sheave wheel fallen against them
  fallenframe: (v, sd) => { const s = [box(.5, .5, 0, 1.5, 1.5, 3, 'basalt'), box(.7, .7, 2.6, 1.3, 1.3, 3.2, 'black', {noLine: true})];
    s.push(rod([.45, .45, 3], [1.2, .9, 30], 1.8, 'pittimber'), rod([.45, 1.55, 3], [1.2, 1.1, 29], 1.8, 'pittimber'), rod([.75, .7, 16], [.75, 1.3, 16], 1, 'pittimber', {noLine: true}), rod([1.2, .88, 30], [1.22, 1.12, 29], 1.3, 'pittimber'));
    s.push(rod([1.55, .5, 1.2], [1.95, .2, 1.2], 1.6, 'pittimber'), rod([1.55, 1.5, 1.2], [1.96, 1.85, 1.6], 1.6, 'pittimber'), rod([1.7, .4, 1.6], [1.75, 1.65, 1.6], 1.1, 'pittimber', {noLine: true}));
    for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*2, b = (k + 1)/14*Math.PI*2, P = t => [1.55 + Math.cos(t)*.32, 1.15, 7 + Math.sin(t)*6.3]; s.push(rod(P(a), P(b), .9, 'slagrust', {noLine: true})); }      // the sheave wheel on its edge
    for (let k = 0; k < 3; k++){ const a = k*Math.PI/3; s.push(rod([1.55 - Math.cos(a)*.3, 1.15, 7 - Math.sin(a)*6], [1.55 + Math.cos(a)*.3, 1.15, 7 + Math.sin(a)*6], .5, 'slagrust', {noLine: true})); }
    return {w: 2, h: 2, solids: s}; },
  // a wedding's arch of green boughs and white blossom over the way the couple walk, ribbons hanging from it; v >= 4 along x
  weddingarch: (v) => { const s = [], Y0 = .15, Y1 = 1.85;
    for (const y of [Y0, Y1]) s.push(cyl(.5, y, .06, 0, 34, 'oak'), cyl(.5, y, .1, 4, 32, 'leaf', {dots: ['cream', .3]}));
    const at = t => [.5, Y0 + (Y1 - Y0)*t, 32 + 11*Math.sin(Math.PI*t)];
    for (let k = 0; k < 10; k++) s.push(rod(at(k/10), at((k + 1)/10), 3.4, 'leaf', {dots: ['cream', .42]}));
    for (const [t, m] of [[.3, 'red'], [.5, 'cream'], [.7, 'red']]){ const [x, y, z] = at(t); s.push(box(x - .01, y - .03, z - 16, x + .01, y + .03, z - 2, m, {noLine: true})); }
    return {w: 1, h: 2, solids: turn(s, v >= 4)}; },
  // the sparring ring's ropes along a side (v even), with a padded post (v odd); v >= 4 along y
  ringrope: (v) => { const s = []; for (const z of [7, 12, 17]) s.push(rod([0, .5, z], [1, .5, z], .7, 'rope', {noLine: true}));
    if (v % 2) s.push(cyl(.5, .5, .07, 0, 20, 'oak'), ell(.5, .5, 21, .08, .08, 2.6, 'red'));
    return {w: 1, h: 1, solids: turn(s, v >= 4)}; },
  // firewood: split logs piled by a chopping block with the axe in it (v even), a bigger pile and a sawhorse (v odd)
  firewood: (v, sd) => { const s = [], end = z => .62 + hh(z | 0, v, 5)*.05;
    if (v % 2) for (const [x, z] of [[.19, 2.7], [.49, 2.7], [.79, 2.7], [.34, 7.6], [.64, 7.6], [.49, 12.4]]) log(x, .14, end(z + x*9), z, 2.75, s);
    else { for (const [x, z] of [[.17, 2.7], [.46, 2.7], [.315, 7.6]]) log(x, .06, end(z + x*9) - .1, z, 2.75, s);
      s.push(cyl(.83, .62, .15, 0, 5.4, 'bark'), cyl(.83, .62, .135, 5.4, 6, 'rope'), rod([.86, .62, 8.4], [1.02, .3, 14.4], .7, 'wood'), box(.74, .6, 5.6, .9, .64, 9.8, 'steel')); }
    for (let k = 0; k < 5; k++) s.push(ell(.24 + hh(k, sd, 1)*.4, .76 + hh(k, sd, 2)*.18, 0, .06, .03, .7, 'rope', {noShadow: true, noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // an anvil on its stump, a hammer on it; a quench bucket and tongs beside it (v odd)
  // (iq-m5-403: its face at a smith's knuckles, about 80 cm; it stood at his chest, 1.35 m)
  anvil: (v) => { const s = [cyl(.48, .5, .22, 0, 5, 'bark'), cyl(.48, .5, .21, 5, 5.4, 'wood'), box(.36, .4, 5.4, .6, .6, 7, 'iron'), box(.41, .44, 7, .55, .56, 9.4, 'iron'), box(.28, .39, 9.4, .66, .61, 11.6, 'iron'), rod([.66, .5, 10.6], [.86, .5, 11], 1.2, 'iron'), box(.24, .44, 10.6, .28, .56, 11.6, 'iron')];
    s.push(rod([.36, .46, 12.2], [.12, .38, 12.5], .7, 'oak'), box(.34, .42, 11.6, .42, .52, 14, 'steel'));
    if (v % 2) s.push(cone(.82, .2, .1, .13, 0, 7, 'oak', {cut: [cyl(.82, .2, .1, 2, 14, 'oak')]}), cyl(.82, .2, .1, 0, 6.4, 'dwater', {noShadow: true, noLine: true}), rod([.78, .22, 5.4], [.74, .3, 13], .5, 'iron'), rod([.84, .22, 5.4], [.8, .32, 13], .5, 'iron'));
    return {w: 1, h: 1, solids: s}; },
  // a grindstone: the stone wheel in its frame over a water trough, a crank
  // (iq-m5-403: its axle at a man's hip and its wheel under a metre across; it stood 2 m, the wheel 1.4 m)
  grindstone: (v) => { const A = 10.4, R = 7.6, s = [];
    for (const y of [.26, .7]) s.push(rod([.16, y, 0], [.36, y, A - 1], 1.2, 'oak'), rod([.84, y, 0], [.64, y, A - 1], 1.2, 'oak'));      // a splayed trestle either side, the wheel standing well clear of it
    s.push(rod([.5, .4, A], [.5, .58, A], R, v % 2 ? 'grey' : 'pale'), rod([.5, .58, A], [.5, .59, A], R*.62, 'stone', {noLine: true}), rod([.5, .2, A], [.5, .8, A], 1.3, 'iron'), rod([.5, .8, A], [.62, .8, A + 5], 1, 'iron'), rod([.62, .8, A + 5], [.62, .95, A + 5], 1.2, 'wood'));      // the crank
    s.push(box(.28, .34, 0, .72, .64, 3, 'oak'), box(.32, .38, 3, .68, .6, 3.2, 'water', {noLine: true, noShadow: true}));
    return {w: 1, h: 1, solids: s}; },
  // a long table (2x1) with benches either side, laid: plates, tankards, bread, a candle; a red runner (v odd); v >= 4 turned
  // (iq-m5-195: the board's top at a person's belt, T = 10 px of a 25 px person (src/world/rules.js TABLE_TOP; was 13.4,
  // the chest), its benches' seats at the sitter's hip, B = 6 (BODY.seat; were 9). What lies on it moves down with it)
  longtable: (v, sd) => { const T = 10, B = 6, D = T - 13.4, s = [box(.06, .27, T - 2.4, 1.94, .73, T, 'scrub'), box(.18, .36, 0, .28, .64, T - 2.4, 'oak'), box(1.72, .36, 0, 1.82, .64, T - 2.4, 'oak'), rod([.28, .5, 3], [1.72, .5, 3], 1.2, 'oak')];
    for (const [y0, y1] of [[.04, .22], [.78, .96]]) s.push(box(.12, y0, B - 1.8, 1.88, y1, B, 'oak'), box(.2, y0 + .03, 0, .26, y1 - .03, B - 1.8, 'oak'), box(1.74, y0 + .03, 0, 1.8, y1 - .03, B - 1.8, 'oak'));
    if (v % 2) s.push(box(.1, .42, T, 1.9, .58, T + .5, 'red', {noLine: true}));
    for (let k = 0; k < 4; k++){ const x = .35 + k*.42; for (const y of [.37, .63]) s.push(cyl(x, y, .07, T, T + .8, 'pale', {noLine: true})); s.push(cyl(x + .14, k % 2 ? .4 : .6, .035, T, T + 3.6, k % 2 ? 'pale' : 'iron')); }
    s.push(ell(.95, .5, 15.5 + D, .14, .07, 2.4, 'bread'), cyl(1.18, .5, .025, T + .5, 19 + D, 'cream'), box(1.165, .485, 19 + D, 1.195, .515, 21 + D, 'fire', {noShadow: true}));
    return {w: 2, h: 1, solids: turn(s, v >= 4), dims: {top: T, seat: B}}; },
  /* the things a person lies on (iq-m5-055, the user: "the beds' sizes are not proportionate to the size of the persons"):
     two cells long, so a grown man lies in one with a pillow at his head and room at his feet (src/world/rules.js SCALE
     bed, cot, bedroll, couch: about one person and a fifth long). Built along x with the head at x = 0; turned by the
     placer (src/world/catalogue.js inside3d) to lie along its wall. v: the blanket's colour */
  bed: (v) => { const B = ['blue', 'red', 'green', 'ochre'][v % 4], s = [];
    for (const [x, zt] of [[.1, 21], [1.84, 14]]) for (const y of [.12, .8]) s.push(box(x, y, 0, x + .08, y + .08, zt, 'oak'));      // the corner posts, taller at the head
    s.push(box(.12, .14, 13, .16, .86, 20, 'oak'), box(.12, .14, 4, .16, .86, 6, 'oak'), box(1.86, .14, 7, 1.9, .86, 13, 'oak'));      // the headboard's rails and the footboard
    s.push(box(.16, .12, 4, 1.86, .16, 8, 'oak'), box(.16, .84, 4, 1.86, .88, 8, 'oak'), box(.16, .16, 6, 1.86, .84, 8, 'wood', {noLine: true}));      // the side rails and the slats
    s.push(box(.17, .17, 8, 1.85, .83, 11, 'straw'), ell(.38, .5, 12.2, .15, .25, 2.2, 'cloth'));      // the straw mattress and the pillow
    s.push(box(.64, .15, 10.6, 1.86, .85, 12.4, B), box(.6, .15, 10.8, .74, .85, 12.8, 'cream'), box(1.86, .15, 6.5, 1.88, .85, 12.4, B, {noLine: true}));      // the blanket, its sheet turned down, hanging over the foot
    return {w: 2, h: 1, solids: s, dims: {long: (1.92 - .1)*K, lie: 12.4}}; },
  // an infirmary's cot: an iron frame, white sheets and a pale blanket, the head rail arched
  cot: (v) => { const B = ['cream', 'blue', 'cloth', 'cream'][v % 4], s = [];
    for (const x of [.14, 1.84]) for (const y of [.16, .82]) s.push(rod([x, y, 0], [x, y, x < 1 ? 18 : 12], 1, 'iron'));
    s.push(rod([.14, .16, 18], [.14, .82, 18], 1, 'iron'), rod([.14, .16, 13], [.14, .82, 13], .7, 'iron'), rod([1.84, .16, 12], [1.84, .82, 12], 1, 'iron'));
    s.push(rod([.14, .16, 7], [1.84, .16, 7], 1, 'iron'), rod([.14, .82, 7], [1.84, .82, 7], 1, 'iron'), box(.16, .18, 6.5, 1.82, .8, 7.5, 'iron', {noLine: true}));
    s.push(box(.17, .18, 7.5, 1.81, .8, 10.5, 'cloth'), ell(.38, .49, 11.6, .15, .24, 2.1, 'cloth'), box(.66, .16, 10, 1.83, .82, 11.8, B), box(.62, .16, 10.2, .74, .82, 12.1, 'cloth'));
    return {w: 2, h: 1, solids: s, dims: {long: (1.86 - .12)*K, lie: 11.8}}; },
  // a bedroll laid on the ground: a blanket on a hide, the rolled cloak for a pillow
  /* (the user, 12 Dec: "in dungeons should get realistically designed sleeping bags"; 24 Dec: "the bed rolls looks weird
     designed and placed") a sleeping bag on what the ground asks for (2x1, along x, the head at x = 0): the quilted bag open
     at the top with its lining turned back, a stuffed pillow, the foot rounded. v % 4 the bag's cloth (BAG); v >> 2 what
     it lies on: 0 a waxed groundsheet, 1 furs, 2 duckboards, 3 reeds and leaves, 4 straw. Whoever sleeps in it is covered
     by its top (bedcover), painted after them */
  bedroll: (v) => { const B = BAG[v % 4], s = [], mat = (v >> 2) % 5, sd = 61 + v, NN = {noLine: true, noShadow: true}, NL = {noLine: true};
    if (mat === 0) s.push(ell(.98, .5, .2, .95, .43, .7, 'leather', NN), ell(.5, .52, .25, .46, .46, .7, 'leather', NN), ell(1.5, .47, .25, .45, .44, .7, 'leather', NN));
    else if (mat === 1) for (const [x, y, rx, ry, m] of [[.52, .52, .5, .46, 'mane'], [1.42, .48, .54, .45, 'bay'], [.98, .54, .42, .46, 'chestnut']]) s.push(ell(x, y, .4, rx, ry, 1.2, m, NN));
    else if (mat === 2){ for (const y of [.2, .8]) s.push(box(.04, y - .03, 0, 1.96, y + .03, 1, 'oak', NL)); for (let k = 0; k < 11; k++){ const x = .04 + k*.176, o = (hh(sd, k, 1) - .5)*.07; s.push(box(x, .07 + o, 1, x + .13, .93 + o*.6, 1.8, k % 3 ? 'wood' : 'oak', NL)); } }
    else for (let k = 0; k < 22; k++){ const x = .1 + hh(sd, k, 1)*1.8, y = .12 + hh(sd, k, 2)*.76, a = hh(sd, k, 3)*3.14, l = .12 + hh(sd, k, 4)*.1; s.push(rod([x - Math.cos(a)*l, y - Math.sin(a)*l, .5], [x + Math.cos(a)*l, y + Math.sin(a)*l, .9], .8, mat === 4 ? k % 3 ? 'straw' : 'hay' : ['osier', 'olive', 'russet', 'moss'][k % 4], NN)); }
    const z = mat === 2 ? 1.6 : mat > 2 ? .8 : .4;
    s.push(ell(1.02, .5, z + 1, .74, .33, 2, B), ell(1.6, .5, z + 1, .3, .27, 1.9, B, NL), ell(.62, .5, z + 1.5, .3, .29, 1.9, 'cloth', NL));      /* the bag, and the lining where it lies open */
    s.push(ell(.27, .5, z + 2.2, .15, .27, 2.4, 'cream'), ell(.27, .27, z + 2, .07, .06, 1.6, 'cloth', NL), ell(.27, .73, z + 2, .07, .06, 1.6, 'cloth', NL));      /* the pillow, pinched at its corners */
    return {w: 2, h: 1, solids: s, dims: {long: (1.9 - .1)*K, lie: 3}}; },
  /* the top of a sleeping bag drawn up over whoever is asleep in it: shoulder, hip, knee and foot under the quilt, the
     stitched folds across it, the lining turned down at the chest. v % 4 the cloth, v >> 2 how they lie (0 on the back, 1
     curled to one side, 2 to the other); pose 0 to 2 a slow breath */
  bedcover: (v, sd, c, p) => { const B = BAG[v % 4], s = [], lie = (v >> 2) % 3, y = lie === 0 ? 0 : lie === 1 ? .07 : -.07, br = (p | 0)*.55, NL = {noLine: true}, NN = {noLine: true, noShadow: true};
    s.push(ell(1.16, .5, .8, .72, .35, 2.1, B));      /* the quilt where it lies on the ground */
    s.push(ell(.84, .5, 2.8, .32, .32, 3.7 + br, B, NL), ell(1.16, .5 + y*.6, 2.6, .34, .29, 3.5 + br*.4, B, NL));
    if (lie) s.push(ell(1.42, .5 + y*2.2, 2.4, .25, .2, 3.3, B, NL), ell(1.68, .5 + y*.4, 1.8, .2, .17, 2.9, B, NL));
    else s.push(ell(1.44, .43, 2.2, .34, .15, 2.7, B, NL), ell(1.44, .58, 2.2, .34, .15, 2.6, B, NL), ell(1.76, .5, 2.4, .12, .2, 3.3, B, NL));
    for (const [x, w, h] of [[.98, .3, 6.2 + br*.7], [1.28, .27, 5.1], [1.56, .22, 4.3]]) s.push(rod([x - .02, .5 - w, 1.6], [x + .01, .5 - w*.45 + y, h], .3, B, NN), rod([x + .01, .5 - w*.45 + y, h], [x + .02, .5 + w*.5 + y, h], .3, B, NN), rod([x + .02, .5 + w*.5 + y, h], [x - .01, .5 + w, 1.6], .3, B, NN));      /* the baffles' seams */
    s.push(ell(.6, .5, 2.7 + br*.5, .09, .31, 2.6 + br*.6, 'cloth'));      /* the lining turned down over it */
    return {w: 2, h: 1, solids: s}; },
  // the spa's massage couch: a padded top on turned legs, a folded towel at its foot
  couch: () => { const s = [];
    for (const x of [.2, 1.72]) for (const y of [.22, .7]) s.push(box(x, y, 0, x + .08, y + .08, 13, 'oak'));
    s.push(box(.16, .2, 11, 1.84, .8, 13, 'oak'), box(.18, .22, 13, 1.82, .78, 16, 'leather'), box(.26, .3, 16, .5, .7, 17, 'cloth'), box(1.5, .3, 16, 1.76, .7, 17.6, 'cloth'));
    return {w: 2, h: 1, solids: s, dims: {long: (1.84 - .16)*K, lie: 16}}; },
  /* seats and a home's things (iq-m5-068, the user's Round 12 notes: "anyone may sit on any seat, and more furniture in
     towns and homes"), at a person's scale (src/world/rules.js SCALE, BODY: the seat at a sitter's hip, 7 of 30 pixels).
     Seats are built facing -y (their backs at +y) like the bench; a home's pieces stand with their backs to -y, their
     fronts +y, and the placer turns them to their wall or their table. v: the wood's or the cloth's look */
  // a plain chair: four legs, a rush seat at the hip, a ladder back to the shoulder blades
  chair: (v) => { const m = v % 2 ? 'wood' : 'oak', s = [];
    for (const x of [.24, .7]) for (const y of [.3, .64]) s.push(box(x, y, 0, x + .06, y + .06, 6.2, m));
    s.push(box(.2, .28, 6.2, .8, .72, 7.2, v % 3 === 2 ? 'straw' : m), box(.24, .64, 7.2, .3, .7, 15.4, m), box(.7, .64, 7.2, .76, .7, 15.4, m));
    s.push(box(.24, .645, 13.2, .76, .695, 14.6, m), box(.24, .645, 10.2, .76, .695, 11.2, m), box(.26, .32, 2.2, .74, .36, 2.8, m, {noLine: true}));
    return {w: 1, h: 1, solids: s, dims: {seat: 7.2}}; },
  // the Guild Master's chair at the high table (iq-m5-321, the user: "a slightly less fancy chair ... still clearly above the
  // others"): a chair's build in dark oak, a taller panelled back with turned and gilded finials, arms, a cushion in the
  // guild's band; plainer than the high seat beside it, finer than every other chair at the board
  masterchair: (v) => { const band = ['crimson', 'navy', 'green', 'purple'][v & 3], s = [];
    for (const x of [.2, .74]) for (const y of [.26, .66]) s.push(box(x, y, 0, x + .07, y + .07, 6.2, 'oak'));
    s.push(box(.16, .24, 6.2, .84, .74, 7, 'oak'), box(.2, .26, 7, .8, .64, 7.8, band));      // the seat and its cushion
    s.push(box(.18, .66, 7, .26, .74, 19, 'oak'), box(.74, .66, 7, .82, .74, 19, 'oak'), box(.26, .68, 8, .74, .72, 18, 'oak', {noLine: true}), box(.3, .665, 10, .7, .685, 16.6, band, {noLine: true}));      // the panelled back, its panel in the band
    s.push(box(.18, .66, 18.4, .82, .74, 19.4, 'oak'), sph(.22, .7, 20, .6, 'gold'), sph(.78, .7, 20, .6, 'gold'));      // the top rail and its gilt finials
    for (const x of [.16, .78]) s.push(box(x, .28, 10.6, x + .06, .7, 11.2, 'oak'), box(x, .28, 7, x + .06, .34, 10.6, 'oak'));      // the arms on their posts
    s.push(box(.22, .3, 2.2, .78, .34, 2.8, 'oak', {noLine: true}));
    return {w: 1, h: 1, solids: s, dims: {seat: 7.8}}; },
  // a child's raised chair at table (iq-m5-321, for Jovane): long splayed legs and a footrest, a seat at the table's height,
  // a low back and rails either side so she cannot slide out, a little painted heart on its back
  highchair: (v) => { const s = [], m = v % 2 ? 'wood' : 'oak';
    for (const x of [.24, .7]) for (const y of [.28, .66]) s.push(box(x, y, 0, x + .06, y + .06, 9.4, m));
    s.push(box(.24, .28, 4, .76, .32, 4.6, m, {noLine: true}), box(.24, .62, 4, .76, .66, 4.6, m, {noLine: true}));      // the stretchers
    s.push(box(.26, .22, 5.4, .74, .3, 6, m));      // the footrest
    s.push(box(.22, .28, 9.4, .78, .72, 10.2, m), box(.26, .32, 10.2, .74, .66, 10.7, 'red'));      // the seat and a red cushion
    s.push(box(.24, .66, 10.2, .76, .72, 15.6, m), sph(.5, .7, 13.4, .5, 'red', {noLine: true}));      // the low back, its painted heart
    for (const x of [.22, .72]) s.push(box(x, .3, 12.2, x + .06, .68, 12.8, m), box(x, .3, 10.2, x + .06, .36, 12.2, m));      // the side rails
    return {w: 1, h: 1, solids: s, dims: {seat: 10.2}}; },
  // a chapel pew: a boxed seat for two with a high back and carved ends, a kneeler along the front
  pew: (v) => { const m = v % 2 ? 'wood' : 'oak', s = [box(.06, .3, 5.8, 1.94, .66, 7, m), box(.06, .62, 7, 1.94, .7, 17, m), box(.06, .6, 16.4, 1.94, .74, 17.6, m),
    box(.02, .26, 0, .1, .74, 12.5, m), box(1.9, .26, 0, 1.98, .74, 12.5, m), box(.1, .3, 0, 1.9, .34, 5.8, m, {noLine: true}), box(.12, .06, 0, 1.88, .18, 1.6, v % 3 === 1 ? 'red' : 'leather')];
    return {w: 2, h: 1, solids: s, dims: {seat: 7}}; },
  // a log rolled up to sit on by a camp's fire: bark, the sawn ends pale, a stub of a branch
  logseat: (v) => { const s = [rod([.1, .5, 3.6], [1.9, .5, 3.6], 3.4, 'bark')];
    s.push(ell(.08, .5, 3.6, .03, .16, 3.2, 'wood', {noLine: true}), ell(1.92, .5, 3.6, .03, .16, 3.2, 'wood', {noLine: true}), rod([1.3, .42, 5.4], [1.42, .2, 7.6], 1, 'bark'));
    if (v % 2) s.push(sph(.7, .62, 6.6, 1.2, 'turf', {noLine: true}));      // a tuft of moss on it
    return {w: 2, h: 1, solids: s, dims: {seat: 7}}; },
  // a sawn stump to sit on: bark, the rings on top, a root or two
  stumpseat: (v) => { const s = [cyl(.5, .5, .26, 0, 6.2, 'bark'), cyl(.5, .5, .24, 6.2, 6.8, 'wood', {noLine: true}), ell(.26, .58, .6, .1, .06, 1.4, 'bark'), ell(.7, .32, .6, .08, .06, 1.2, 'bark')];
    if (v % 2) s.push(cyl(.5, .5, .06, 6.8, 7, 'wood', {noLine: true}));
    return {w: 1, h: 1, solids: s, dims: {seat: 6.8}}; },
  // a weaver's loom against a wall: two uprights, the beams, the warp and the cloth woven so far, in the household's colour
  loom: (v) => { const C = ['red', 'blue', 'ochre', 'green'][v % 4], s = [];
    for (const x of [.1, .82]) s.push(box(x, .32, 0, x + .08, .44, 24, 'oak'), box(x - .02, .18, 0, x + .1, .78, 1.6, 'oak'));
    s.push(box(.1, .3, 22, .9, .46, 24.6, 'oak'), box(.1, .56, 9, .9, .66, 10.6, 'oak'), box(.2, .36, 11, .8, .4, 22, 'cream', {noLine: true}), box(.2, .36, 10.4, .8, .42, 15, C, {noLine: true}));
    s.push(rod([.14, .6, 7.6], [.86, .6, 7.6], 1.8, C), rod([.18, .5, 17], [.82, .5, 17], .7, 'wood'));
    return {w: 1, h: 1, solids: s}; },
  // a spinning wheel: the slanted bench, its wheel on two posts, the treadle, a distaff with its wool
  spinwheel: (v) => { const s = [box(.18, .36, 3, .82, .64, 4.6, 'oak')];
    for (const [x, y] of [[.22, .4], [.78, .4], [.5, .62]]) s.push(rod([x, y, 3], [x + (x - .5)*.2, y + (y - .5)*.3, 0], .8, 'oak'));
    s.push(box(.56, .44, 4.6, .6, .48, 13, 'oak'), box(.56, .56, 4.6, .6, .6, 13, 'oak'));
    const cx = .58, cz = 12, r = .28*19.6, P = []; for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2; P.push([cx + Math.cos(a)*.28, cz + Math.sin(a)*r]); }
    for (let k = 0; k < 12; k++){ const [x0, z0] = P[k], [x1, z1] = P[(k + 1) % 12]; s.push(rod([x0, .52, z0], [x1, .52, z1], .8, 'wood')); }
    for (let k = 0; k < 6; k++){ const [x0, z0] = P[k], [x1, z1] = P[k + 6]; s.push(rod([x0, .52, z0], [x1, .52, z1], .35, 'oak', {noLine: true})); }
    s.push(rod([.28, .5, 4.6], [.24, .5, 16], .6, 'oak'), ell(.24, .5, 15, .06, .06, 2.6, v % 2 ? 'cream' : 'cloth'), box(.3, .3, .3, .7, .4, 1, 'oak', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a wash stand: a little table with a basin and a jug on it, a towel on its rail, a shelf below
  washstand: (v) => { const m = v % 2 ? 'wood' : 'oak', s = [];
    for (const x of [.14, .8]) for (const y of [.24, .7]) s.push(box(x, y, 0, x + .06, y + .06, 8.4, m));
    s.push(box(.1, .2, 8.4, .9, .8, 9.6, m), cone(.38, .5, .13, .27, 9.6, 13, 'cream'), cyl(.38, .5, .2, 12.9, 13.05, 'water', {noLine: true}));      /* (a broad white bowl of water: it was lost on the board) */
    s.push(ell(.76, .38, 11.6, .11, .11, 2.2, v % 3 ? 'blue' : 'cream'), cone(.76, .38, .05, .08, 13, 15, v % 3 ? 'blue' : 'cream'), box(.5, .8, 2.6, .84, .83, 9.2, 'cream'), box(.5, .831, 3.6, .84, .835, 4.6, 'red', {noLine: true}));      /* (its ewer, a towel over the edge) */
    return {w: 1, h: 1, solids: s}; },
  // a cooking pot hung from a tripod over the hearth's side (cold: it takes no fire of its own)
  cookpot: () => { const s = [];
    for (const [x, y] of [[.12, .22], [.9, .28], [.5, .92]]) s.push(rod([x, y, 0], [.5, .48, 15], .45, 'iron', {noLine: true}));
    s.push(rod([.5, .48, 15], [.5, .48, 9.4], .3, 'iron', {noLine: true}), ell(.5, .48, 5.6, .25, .22, 4, 'iron'), cyl(.5, .48, .18, 8.4, 9.4, 'iron'), ell(.5, .48, 9.4, .12, .1, .4, 'soot', {noLine: true}), ell(.5, .48, .4, .26, .24, .6, 'ash', {noLine: true, noShadow: true}));
    return {w: 1, h: 1, solids: s}; },
  /* the Company's camp (iq-m5-100, the user, 3 Nov: "if they are on tents or sleeping bags or whatever"). Built with their
     fronts to +y (the open side of a lean-to, a cave's mouth); the placer turns them to the fire */
  // a lean-to: an oiled tarp on a ridge pole between two forked poles, its open side high (a man ducks under it) and its
  // back pegged to the ground, two bedrolls laid under it; the tarp's colour by v % 4
  leanto: (v) => { const m = ['canvas', 'ochre', 'green', 'grey'][v % 4], B = ['green', 'red', 'ochre', 'blue'], s = [];
    s.push(pent(.12, .22, .62, 1.86, 21, 2, 'y', m), pent(.6, .3, 1.4, 1.86, 15, 1, 'y', m), pent(1.38, .22, 1.88, 1.86, 21, 2, 'y', m), rod([.08, .2, 22], [1.92, .2, 22], .9, 'oak'));      /* (a tarp, not a board: it sags between its poles, iq-m5-356) */
    for (const x of [.14, 1.86]) s.push(box(x - .025, -.13, 0, x + .025, -.08, 2.6, 'oak', {noLine: true}));      // the guy lines' pegs
    for (const x of [.14, 1.86]){ s.push(rod([x, .2, 0], [x, .2, 24], .8, 'oak'), rod([x, .2, 23], [x + (x < 1 ? -.08 : .08), .2, 26], .5, 'oak', {noLine: true}), rod([x, .2, 22], [x + (x < 1 ? -.3 : .3), -.1, 0], .3, 'rope', {noLine: true})); }
    for (const x of [.3, 1, 1.7]) s.push(box(x - .03, 1.84, 0, x + .03, 1.92, 3, 'oak', {noLine: true}));      // the pegs along its back
    for (const [k, y] of [[0, .45], [1, 1.12]]){ const b = B[(v + k*3) % 4]; s.push(ell(1, y + .25, .3, .8, .26, .6, 'leather', {noLine: true, noShadow: true}), ell(1.12, y + .25, 1.8, .6, .2, 2, b), ell(.58, y + .25, 2, .13, .2, 2.2, 'cream'), ell(.3, y + .25, 2, .12, .2, 2, 'cloth')); }      /* (sleeping bags, 12 Dec) */
    return {w: 2, h: 2, solids: s, dims: {clear: 21}}; },
  // a litter: two ash poles with a canvas slung between them on short cross-legs, a folded blanket at its foot (the
  // wounded the Company carries lie on it by the fire)
  litter: (v) => { const s = [];
    for (const y of [.26, .74]) s.push(rod([0, y, 4.2], [2, y, 4.2], .9, 'oak'));
    for (const x of [.32, 1.68]) s.push(rod([x, .2, 0], [x, .8, 4], .6, 'oak', {noLine: true}), rod([x, .8, 0], [x, .2, 4], .6, 'oak', {noLine: true}));
    s.push(box(.2, .26, 3.6, 1.8, .74, 4.6, 'canvas'), box(1.4, .3, 4.6, 1.74, .7, 6, ['blue', 'red', 'green', 'ochre'][v % 4]));
    return {w: 2, h: 1, solids: s, dims: {long: 1.75*K, lie: 4.6}}; },
  // a pack mule tethered to a picket: shorter than a horse, long ears, a pack saddle with panniers and a rolled bundle
  packmule: (v, sd, c, pose) => { const s = [], coat = ['bay', 'dapple', 'black', 'chestnut'][v % 4]; mule(.3, .52, coat, s, EASE_POSES[pose | 0]);
    s.push(rod([1.92, .5, 0], [1.92, .5, 14], .8, 'oak'), rod([1.48, .52, 21], [1.92, .5, 12], .3, 'rope', {noLine: true}));
    return {w: 2, h: 1, solids: s}; },
  // a rock overhang: a shelf of the country's stone over a dry hollow (the mountains and the Frostspine; basalt in the
  // Reach); v 0 grey stone, 1 basalt, 2 snow lying on its top
  overhang: (v) => { const k = v % 3, m = k === 1 ? 'rbasalt' : 'rstone2', m2 = k === 1 ? 'basalt' : 'rstone3', s = [];
    const J = [.04, -.06, .08, -.03, .05, -.07, .02];      // each course's own jag (no die: the same rock every time)
    for (let c = 0; c < 6; c++){ const z0 = c*7, y0 = 1.25 + J[c] + (c > 3 ? .12 : 0); s.push(box(.08 + J[c + 1]*2, y0, z0, 2.92 - J[c]*2, 1.98, z0 + 7.4, c % 2 ? m2 : m)); }      // the crag's back face, laid in strata
    for (const [x0, x1, top] of [[0, .82, 24], [2.2, 3, 29]]) for (let c = 0; c*6 < top; c++) s.push(box(x0 + (x0 ? 0 : c*.05), .7 + c*.05, c*6, x1 - (x0 ? c*.05 : 0), 1.4, Math.min(top, c*6 + 6.4), c % 2 ? m : m2));      // its shoulders, stepping back as they rise
    s.push(box(.18, .55, 33, 2.82, 1.62, 38, m), box(.34, .42, 34, 1.05, .6, 37.4, m2), box(1.6, .38, 33.6, 2.4, .58, 37.8, m2), box(1.05, .5, 32.2, 1.6, .62, 33.4, m2));      // the shelf jutting out over the hollow, its front broken
    s.push(ell(1.5, 1.45, 0, 1.05, .25, 2, 'soot', {noLine: true, noShadow: true}));      // the dry, dark ground under it
    for (const [x, y, r] of [[.6, .4, .16], [2.4, .3, .2], [1.9, .75, .12]]) s.push(ell(x, y, 1.6, r, r*.8, 3, m2));
    if (k === 2) s.push(box(.24, .6, 38, 2.76, 1.6, 39.6, 'snow', {noLine: true}), box(.2, 1.3, 42, 2.8, 1.96, 43.6, 'snow', {noLine: true}));      // snow lying on the shelf and the crag's top
    return {w: 3, h: 2, solids: s, dims: {clear: 31}}; },
  // a dungeon's way in, seen from its camp, by the site's kind (v): 0 a cave mouth in a rock bank, 1 a barrow's stone door
  // in its mound, 2 a crypt's stair house, 3 a mine's timbered adit, 4 a ruined tower's door, 5 a broken arch over steps
  delvemouth: (v) => { const k = v % 6, s = [], dark = 'soot';
    if (k === 0) s.push(ell(1.5, 1.1, 0, 1.45, .9, 30, 'rstone2', {cut: [box(-1, -1, -40, 4, 3, 0, 'rstone2')]}), ell(1.5, .3, 0, .46, .3, 18, dark, {noLine: true, cut: [box(-1, -1, -40, 4, 3, 0, dark)]}), ell(.5, .4, 3, .3, .25, 6, 'rstone3'), ell(2.6, .5, 2, .25, .2, 4, 'rstone3'), ell(1.1, .9, 26, .5, .3, 4, 'moss', {noLine: true}));
    else if (k === 1) s.push(ell(1.5, 1.1, 0, 1.45, .9, 20, 'turf', {cut: [box(-1, -1, -40, 4, 3, 0, 'turf')]}), box(1.25, .26, 0, 1.75, .34, 11, dark, {noLine: true}), box(1.1, .16, 0, 1.24, .36, 13, 'dark'), box(1.76, .16, 0, 1.9, .36, 13, 'dark'), box(1.02, .12, 12.5, 1.98, .4, 16, 'dark'));
    else if (k === 2){ s.push(box(.7, .5, 0, 2.3, 1.8, 16, 'stone'), gable(.62, .42, 2.38, 1.88, 16, 28, 'x', 'slate'), box(1.25, .44, 0, 1.75, .52, 11, dark, {noLine: true}), box(1.15, .4, 0, 1.25, .56, 13, 'pale'), box(1.75, .4, 0, 1.85, .56, 13, 'pale'), box(1.1, .38, 11, 1.9, .58, 14, 'pale'));
      for (const x of [.4, 2.6]) s.push(box(x - .1, .3, 0, x + .1, .5, 7, 'dark'), ell(x, .4, 7, .12, .12, 2, 'dark')); }
    else if (k === 3) s.push(box(0, .9, 0, 3, 2, 24, 'rstone2'), ell(1.5, 1.45, 24, 1.5, .55, 6, 'turf'), box(1.1, .82, 0, 1.9, .9, 16, dark, {noLine: true}), box(1, .7, 0, 1.12, .84, 17, 'oak'), box(1.88, .7, 0, 2, .84, 17, 'oak'), box(.94, .66, 16, 2.06, .88, 19, 'oak'),
      rod([1.3, .8, 1], [1.3, -.2, 1], .5, 'iron', {noLine: true}), rod([1.7, .8, 1], [1.7, -.2, 1], .5, 'iron', {noLine: true}), box(2.3, .2, 0, 2.8, .6, 5, 'rstone3'));
    else if (k === 4) s.push(cyl(1.5, 1.1, .82, 0, 34, 'stone'), box(1.28, .24, 0, 1.72, .32, 14, dark, {noLine: true}), box(1.2, .2, 13, 1.8, .36, 16, 'pale'), ell(.4, .5, 2, .3, .25, 4, 'rstone'), ell(2.6, .6, 2, .25, .2, 4, 'rstone2'));
    else { for (const x of [.85, 2.15]) s.push(box(x - .18, .9, 0, x + .18, 1.26, 28, 'rstone')); s.push(box(.6, .86, 26, 1.7, 1.3, 32, 'rstone'), box(1.08, .5, 0, 1.92, 1.6, 1, dark, {noLine: true, noShadow: true}), box(1.08, .5, 0, 1.92, .7, 1.4, 'rstone3'), ell(2.6, .4, 2, .2, .2, 4, 'rstone2'), ell(.3, 1.6, 1.5, .25, .2, 3, 'rstone')); }
    return {w: 3, h: 2, solids: s}; },
  /* the Unending's own foot (the art pass of 11 Dec, the user's pick: "the Unending stands visible over the camp"): the
     tower's base in the camp's back corner, the palisade run up to it. A plinth of dark basalt in two steps, the body a
     barely tapering drum banded in trimstone every sixty pixels, arrow slits on the sides the camp sees, the great door with
     its stair to the south (+y), and a collar of cloud round it where the eye loses it (it goes on: the Spire) */
  unendbase: (v) => { const s = [], c = 5, R0 = 4.25, R1 = 3.7, Z0 = 14, Z1 = 330, Rz = z => R0 + (R1 - R0)*(z - Z0)/(Z1 - Z0);
    s.push(cyl(c, c, 4.95, 0, 7, 'basalt'), cyl(c, c, 4.62, 7, Z0, 'rbasalt'), cone(c, c, R0, R1, Z0, Z1, 'basalt', {dots: ['soot', .002]}));
    for (const z of [62, 122, 182, 242, 302]) s.push(cyl(c, c, Rz(z) + .1, z, z + 5, 'trimstone'));
    for (const z of [44, 96, 156, 214, 274]) for (const a of [.18, .62, 1.1, 1.48]){ const r = Rz(z) - .02; if (z === 44 && a > 1.3) continue; s.push(box(c + Math.cos(a)*r - .1, c + Math.sin(a)*r - .1, z, c + Math.cos(a)*r + .1, c + Math.sin(a)*r + .1, z + 11, 'soot', {noLine: true, noShadow: true})); }
    const dy = c + Rz(Z0);      // the door to the south, in a deep frame, its stair down the plinth to the ground
    s.push(box(c - .62, dy - .3, Z0, c - .4, dy + .12, Z0 + 46, 'trimstone'), box(c + .4, dy - .3, Z0, c + .62, dy + .12, Z0 + 46, 'trimstone'), box(c - .62, dy - .3, Z0 + 46, c + .62, dy + .12, Z0 + 52, 'trimstone'),
      box(c - .4, dy - .22, Z0, c + .4, dy - .02, Z0 + 46, 'soot', {noLine: true, noShadow: true}));
    for (let k = 0; k < 4; k++) s.push(box(c - .7, dy - .1 + k*.18, 0, c + .7, dy + .1 + k*.18, Z0 - k*3.5, 'rbasalt'));
    for (const x of [c - 1.05, c + 1.05]) s.push(box(x - .12, dy - .02, Z0, x + .12, dy + .22, Z0 + 20, 'basalt'), cone(x, dy + .1, .16, .06, Z0 + 20, Z0 + 26, 'iron'));      // braziers' stands each side of the door
    for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*2 + .2, rr = Rz(318) + .4 + (k % 3)*.25; s.push(ell(c + Math.cos(a)*rr, c + Math.sin(a)*rr, 318 + (k % 4)*5, 1.5 + (k % 2)*.4, 1.2, 14 + (k % 3)*3, 'snow', {noLine: true, noShadow: true})); }
    s.push(ell(c, c, 334, R1 + .6, R1 + .6, 20, 'snow', {noLine: true, noShadow: true}));
    return {w: 10, h: 10, solids: s}; },
  /* the Guild Quarter's rooms (iq-m5-073, the user, 2 Nov: "nicely drawn and detailed inner furniture"), at a person's
     scale (src/world/rules.js SCALE). Built with their fronts to +y and their backs to a wall; the placer turns them */
  // the smith's quench tub: a cut-down cask of dark water in iron hoops, tongs and a poker leaning in it
  quench: (v) => { const s = [cyl(.5, .5, .32, 0, 12, 'oak', {cut: [cyl(.5, .5, .27, 2, 20, 'oak')]}), cyl(.5, .5, .27, 0, 10.6, 'dwater', {noShadow: true, noLine: true}),
    cyl(.5, .5, .335, 2.4, 3.6, 'iron', {noLine: true}), cyl(.5, .5, .335, 8.2, 9.4, 'iron', {noLine: true}), rod([.36, .56, 10], [.26, .72, 16.4], .55, 'iron'), rod([.42, .6, 10], [.37, .76, 15.6], .55, 'iron')];      // (iq-m5-403: tongs a man's arm long, no longer 1.6 m)
    if (v % 2) s.push(ell(.5, .5, 11, .2, .16, .3, 'cream', {noLine: true, noShadow: true}));      // steam's skin on the water
    return {w: 1, h: 1, solids: s}; },
  // a shield rack: a frame of oak with three round shields stood in it, each in a colour with a gilt boss
  shieldrack: (v) => { const C = [['red', 'blue', 'green'], ['blue', 'ochre', 'red'], ['green', 'red', 'purple']][v % 3], s = [box(.06, .34, 0, .94, .66, 2, 'oak'), box(.08, .6, 2, .15, .68, 22, 'oak'), box(.85, .6, 2, .92, .68, 22, 'oak'), box(.06, .6, 19, .94, .68, 21.4, 'oak'), box(.08, .38, 2, .92, .44, 5, 'oak')];
    [.27, .5, .73].forEach((x, k) => { s.push(rod([x, .48, 12.5], [x, .56, 13], 6.2, C[k]), rod([x, .45, 12.4], [x, .48, 12.5], 2, 'gold'), rod([x, .56, 13], [x, .58, 13], 6.6, 'iron', {cut: [rod([x, .55, 13], [x, .6, 13], 5.6, 'iron')]})); });
    return {w: 1, h: 1, solids: s}; },
  // a chest bound in iron: a domed lid, straps and a hasp (the barracks' footlockers, the armoury's spare gear)
  gearchest: (v) => { const m = v % 2 ? 'wood' : 'oak', R0 = .2*K, s = [box(.16, .3, 0, .84, .7, 8, m), rod([.16, .5, 8], [.84, .5, 8], R0, m, {cut: [box(.1, .2, -12, .9, .8, 8, m)]})];
    for (const x of [.24, .76]) s.push(box(x - .03, .29, 0, x + .03, .71, 8.4, 'iron', {noLine: true}), rod([x, .5, 8], [x + .001, .5, 8], R0 + .5, 'iron', {cut: [box(x - .1, .2, -12, x + .1, .8, 8, 'iron'), rod([x - .1, .5, 8], [x + .1, .5, 8], R0 - .3, 'iron')]}));
    s.push(box(.46, .7, 4, .54, .72, 9, 'iron', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  /* the chests of homes, inns and shops (row 17 of the look over: the sprite was read as "a red book"): boarded oak on feet or
     on its own slab ends, a lid with a lip, iron and a lock on the front, its back to the wall. By look: 0 a sailor's plain
     chest, two boards high, rope at its ends; 1 a painted dower chest; 2 a small iron-bound coffer with a round lid;
     3 an old blanket chest of six boards, one of them new, a blanket on it; 4 one ajar on its linen; 5 one with the
     evening's things set down on it */
  homechest: (v) => { const k = v % 6, s = [], NL = {noLine: true}, Y0 = .2, Y1 = .6, F = Y1 + .004;
    const lid = (x0, x1, z, m, t = 1.7) => s.push(box(x0 - .03, Y0 - .01, z, x1 + .03, Y1 + .035, z + t, m)), strap = (x, z0, z1, m = 'iron', w = .026) => s.push(box(x - w, Y0 - .015, z1 - .6, x + w, F + .036, z1 + .5, m, NL), box(x - w, Y1, z0, x + w, F + .008, z1 - 1, m, NL));
    const lock = (x, z, m = 'iron') => s.push(box(x - .055, Y1, z - 3, x + .055, F + .014, z, m, NL), box(x - .02, Y1, z - 2.2, x + .02, F + .02, z - 1, 'soot', NL), box(x - .025, Y1, z - .6, x + .025, F + .045, z + 1.2, m, NL)), feet = (x0, x1, m, h = 1.6) => { for (const x of [x0 + .07, x1 - .07]) for (const y of [Y0 + .06, Y1 - .05]) s.push(box(x - .06, y - .05, 0, x + .06, y + .05, h, m)); };
    if (k === 0){ s.push(box(.07, Y0, 0, .93, Y1 + .02, 1.4, 'oak'), box(.1, Y0, 1.4, .9, Y1, 4.9, 'wood'), box(.115, Y0, 5.3, .885, Y1 - .008, 9, 'wood'), box(.12, Y0 + .02, 4, .88, Y1 - .02, 6, 'bark', NL)); lid(.09, .91, 9, 'wood', 1.8);
      for (const x of [.24, .76]) strap(x, 1.6, 10.8); for (const a of [-1, 1]) s.push(rod([.5 + a*.41, .28, 6.6], [.5 + a*.435, .33, 4], .8, 'rope', NL), rod([.5 + a*.435, .33, 4], [.5 + a*.435, .47, 4], .8, 'rope', NL), rod([.5 + a*.435, .47, 4], [.5 + a*.41, .52, 6.6], .8, 'rope', NL)); lock(.5, 8.6); }
    else if (k === 1){ feet(.1, .9, 'oak', 2.2); s.push(box(.1, Y0, 1.6, .9, Y1, 9, 'blue'), box(.085, Y0 - .01, 1.4, .915, Y1 + .02, 2.8, 'red', NL)); for (const x of [.27, .73]){ s.push(box(x - .12, Y1, 3.8, x + .12, F + .004, 8, 'cream', NL)); for (const [dx, z, m] of [[0, 6.6, 'red'], [-.055, 5.5, 'ochre'], [.055, 5.5, 'ochre']]) s.push(ell(x + dx, F + .006, z, .036, .012, .85, m, NL)); s.push(box(x - .01, Y1, 4, x + .01, F + .008, 5.8, 'green', NL)); }
      s.push(box(F + .296, .3, 3.8, F + .302, .5, 8, 'cream', NL)); lid(.1, .9, 9, 'blue'); s.push(box(.2, Y0 + .08, 10.7, .8, Y1 - .07, 10.9, 'cream', NL), box(.24, Y0 + .11, 10.9, .76, Y1 - .1, 11.05, 'red', NL)); lock(.5, 8.8, 'brass'); }
    else if (k === 2){ const R = .185*K, c = [.5, .4]; s.push(box(.2, .215, 0, .8, .585, 6, 'oak')); const dome = (a, b, r, m, o) => rod([a, .4, 5.4], [b, .4, 5.4], r, m, Object.assign({cut: [box(a - .2, 0, -9, b + .2, 1, 6.2, m)]}, o)); s.push(dome(.19, .81, R + .3, 'oak'), box(.19, .2, 5.7, .81, .605, 6.6, 'iron', NL));
      for (const x of [.24, .5, .76]) s.push(dome(x - .03, x + .03, R + .9, 'iron', NL), box(x - .03, .2, 0, x + .03, .6, 5.8, 'iron', NL)); s.push(box(.42, .58, 2.2, .58, .625, 6.4, 'iron', NL), box(.48, .6, 3, .52, .632, 4.6, 'soot', NL), rod([.82, .33, 3.6], [.835, .4, 2.4], .6, 'iron', NL), rod([.835, .4, 2.4], [.82, .47, 3.6], .6, 'iron', NL)); for (const x of [.32, .4, .6, .68]) s.push(sph(x, .59, 1.4, .55, 'steel', NL)); }
    else if (k === 3){ for (const x of [.1, .86]) s.push(box(x, Y0, 0, x + .05, Y1, 9.4, 'grey', {cut: [box(x - .1, .33, -1, x + .2, .47, 1.8, 'grey')]})); s.push(box(.11, Y0 + .02, 1.8, .9, Y1 + .012, 5.6, 'grey'), box(.11, Y0 + .02, 6, .9, Y1 + .012, 9.4, 'wood'), box(.13, Y0 + .05, 2, .88, Y1, 9, 'bark', NL)); s.push(box(.07, Y0 - .01, 9.4, .94, .39, 10.9, 'grey'), box(.07, .405, 9.4, .94, Y1 + .035, 10.8, 'grey', {dots: ['bark', .05]}));
      s.push(box(.3, Y1, 5.4, .4, F + .03, 9.6, 'iron', NL), box(.46, Y0 + .02, 10.8, .84, Y1 - .02, 12.4, 'crimson'), box(.46, Y0 + .02, 12.5, .84, Y1 - .04, 13.8, 'cream'), box(.6, Y0 + .02, 10.9, .68, Y1 - .012, 14, 'ochre', NL)); }
    else if (k === 4){ feet(.12, .88, 'oak'); s.push(box(.12, Y0, 1.4, .88, Y1, 5, 'wood', NL), box(.12, Y0, 5.3, .88, Y1, 9, 'wood', {cut: [box(.16, Y0 + .04, 6, .84, Y1 - .04, 20, 'oak')]}), box(.13, Y0 + .02, 1.6, .87, Y1 - .012, 6, 'bark', NL));
      const a = .5, C = Math.cos(a), S = Math.sin(a), w = (Y1 - Y0 + .04)*K/2; s.push(obox([.5, Y0 + C*w/K, 9.4 + S*w], [1, 0, 0], [0, C, S], [0, -S, C], .41*K, w, .85, 'wood')); for (const x of [.26, .74]) s.push(obox([x, Y0 + C*w/K, 9.4 + S*w], [1, 0, 0], [0, C, S], [0, -S, C], .55, w + .2, 1.2, 'iron', NL), box(x - .028, Y1, 2, x + .028, F + .006, 8.6, 'iron', NL));
      s.push(ell(.42, .42, 9, .24, .15, 2.6, 'cream', NL), ell(.66, .4, 9, .16, .14, 2.2, 'blue', NL)); for (const [x, w2, z] of [[.36, .1, 4.4], [.47, .07, 6], [.68, .055, 5.6]]) s.push(box(x - w2, Y1 - .03, z, x + w2, F + .03, 9.6, x > .6 ? 'blue' : 'cream', NL), box(x - w2, Y1 - .03, z + .4, x + w2, F + .034, z + 1.1, x > .6 ? 'cream' : 'red', NL)); }
    else { feet(.08, .92, 'oak', 2); s.push(box(.08, Y0, 1.6, .92, Y1, 9.2, 'oak')); for (const x of [.24, .5, .76]) s.push(box(x - .1, Y1, 3, x + .1, F + .004, 7.6, 'wood', NL), box(x - .07, Y1, 3.8, x + .07, F + .008, 6.8, 'oak', NL)); s.push(box(.915, .28, 3, .925, .52, 7.6, 'wood', NL)); lid(.08, .92, 9.2, 'oak'); lock(.5, 9);
      s.push(box(.16, .26, 10.9, .42, .52, 12, 'cream'), box(.17, .27, 12.1, .41, .5, 13, 'teal'), cone(.6, .36, .055, .075, 10.9, 13.6, 'clay'), cone(.6, .36, .075, .035, 13.6, 15.6, 'clay'), cyl(.6, .36, .05, 15.6, 16.4, 'clay', NL), rod([.655, .36, 15.4], [.68, .36, 12.8], .5, 'clay', NL), cyl(.79, .44, .06, 10.9, 11.6, 'brass'), cyl(.79, .44, .028, 11.6, 14.4, 'cream', NL)); }
    return {w: 1, h: 1, solids: s}; },
  /* an inn's stair to the rooms upstairs (iq-m5-076, the user: "the tavern is also where heroes would stay"): a closed
     flight of nine oak treads on a boarded body against the side wall, a stringer, balusters and a handrail on the open
     side with a newel post at its foot, a landing at the back wall and the door to the rooms on it (iron straps and a
     ring). Built with its foot to +y and its landing at y = 0, one cell wide and three long; a person stands 30 high */
  // a ladder up to a loft (iq-m5-168, the Guild Quarter's lodge): two rails leant against the back wall from a pace out,
  // rungs a hand apart, up to an open hatch framed in oak in the wall above head height (its dark mouth the loft beyond)
  loftladder: (v) => { const m = v % 2 ? 'wood' : 'oak', s = [], top = 50, foot = .86, head = .1;
    for (const x of [.24, .76]) s.push(rod([x, foot, 0], [x, head, top], .9, m));
    for (let z = 7; z < top - 2; z += 6.5){ const y = foot + (head - foot)*z/top; s.push(rod([.24, y, z], [.76, y, z], .55, 'wood', {noLine: true})); }
    s.push(box(.1, 0, top - 6, .9, .06, top + 16, 'iron'), box(.06, 0, top - 8, .94, .1, top - 6, m), box(.06, 0, top + 16, .94, .1, top + 18, m), box(.06, 0, top - 6, .14, .1, top + 16, m), box(.86, 0, top - 6, .94, .1, top + 16, m));      // the hatch: a dark mouth in an oak frame
    return {w: 1, h: 1, solids: s}; },
  innstair: (v) => { const m = v % 2 ? 'wood' : 'oak', s = [], N = 9, top = 33, y0 = .42, step = (3 - y0)/N;
    for (let k = 0; k < N; k++){ const ya = 3 - (k + 1)*step, z = (k + 1)*top/N; s.push(box(.04, ya, 0, .92, ya + step, z - 1.2, 'wood'), box(.02, ya - .02, z - 1.2, .94, ya + step, z, m)); }
    s.push(box(.04, 0, 0, .92, y0, top - 1.2, 'wood'), box(.02, 0, top - 1.2, .94, y0, top, m));      // the landing
    s.push(box(.9, .4, 0, .98, 3, 3, 'wood', {noLine: true}));      // the stringer's foot
    for (let k = 0; k <= N; k += 2){ const y = 3 - k*step - step/2, z = Math.min(top, (k + 1)*top/N); s.push(rod([.93, y, z], [.93, y, z + 11], .45, 'oak', {noLine: true})); }
    s.push(rod([.93, 2.9, 15], [.93, .1, top + 11], .7, m), box(.88, 2.86, 0, .99, 2.98, 16, m), box(.87, 2.85, 16, 1, 2.99, 17.4, m));      // the handrail and the newel post
    s.push(box(.14, 0, top, .22, .1, top + 31, m), box(.78, 0, top, .86, .1, top + 31, m), box(.12, 0, top + 31, .88, .11, top + 34, m));      // the door frame
    s.push(box(.22, .02, top, .78, .08, top + 31, 'oak'), box(.22, .07, top + 8, .78, .09, top + 9.2, 'iron', {noLine: true}), box(.22, .07, top + 22, .78, .09, top + 23.2, 'iron', {noLine: true}), cyl(.66, .1, .03, top + 14, top + 16, 'iron', {noLine: true}));
    return {w: 1, h: 3, solids: s}; },
  // a dresser against the wall: a cupboard below, two shelves of plates and jugs above under a cornice
  /* the family's grand round dining table in their house (iq-m5-336m; the user, 26 Nov: "a grand round dining table"; it
     takes the place of iq-m5-321's small breakfast table): two cells across, a thick polished oak top with a gilt band
     round its edge over a deep apron, carried on one great turned pedestal with a gilt collar, a swelling urn and four
     carved lion's-paw feet reaching out to the corners; a round lace cloth in its middle, a place laid at each of eight
     (a pewter plate and a gilt goblet), a bowl of fruit, and a five-branched gilt candelabrum with its candles lit */
  famtable: (v) => { const T = 10.4, C = 1, R = .94, s = [];
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + Math.PI/4, fx = C + Math.cos(a)*.62, fy = C + Math.sin(a)*.62, mx = C + Math.cos(a)*.34, my = C + Math.sin(a)*.34;
      s.push(rod([C + Math.cos(a)*.14, C + Math.sin(a)*.14, 3.2], [mx, my, 2.6], 1.5, 'oak'), rod([mx, my, 2.6], [fx, fy, .9], 1.3, 'oak'), sph(fx, fy, .9, 1.2, 'oak'), sph(fx + Math.cos(a)*.05, fy + Math.sin(a)*.05, .6, .7, 'oak')); }      // the four carved paws on their sweeping legs
    s.push(cyl(C, C, .2, 1.2, 3.4, 'oak'), cyl(C, C, .22, 3.4, 3.9, 'gold', {noLine: true}), ell(C, C, 5.2, .2, .2, 1.6, 'oak'), cyl(C, C, .1, 5, T - 2.6, 'oak'));      // the plinth, its gilt collar, the urn and the column
    s.push(cyl(C, C, .14, T - 3.6, T - 2.9, 'gold', {noLine: true}), cyl(C, C, .24, T - 2.9, T - 2.2, 'oak'));      // the capital
    s.push(cyl(C, C, R - .08, T - 2.4, T - 1.1, 'oak'), cyl(C, C, R - .07, T - 1.9, T - 1.6, 'gold', {noLine: true}), cyl(C, C, R, T - 1.1, T - .3, 'oak'), cyl(C, C, R + .01, T - .5, T - .2, 'gold', {noLine: true}), cyl(C, C, R - .02, T - .3, T, 'oak'));      // the apron, the top and its gilt band
    s.push(cyl(C, C, .5, T, T + .12, 'cream', {noLine: true}));      // the lace cloth in the middle
    for (let k = 0; k < 8; k++){ const a = k*Math.PI/4 + Math.PI/8, px = C + Math.cos(a)*.72, py = C + Math.sin(a)*.72;
      s.push(cyl(px, py, .1, T, T + .35, 'steel', {noLine: true}), cyl(px + Math.cos(a + 1.3)*.13, py + Math.sin(a + 1.3)*.13, .028, T, T + 1.9, 'gold', {noLine: true})); }      // a plate and a goblet at each place
    s.push(cyl(C + .3, C - .14, .13, T + .1, T + 1, 'gold', {noLine: true}), sph(C + .27, C - .16, T + 1.4, 1, 'red', {noLine: true}), sph(C + .34, C - .1, T + 1.4, .9, 'bread', {noLine: true}));      // a gilt bowl of fruit
    s.push(cyl(C, C, .1, T + .1, T + .7, 'gold'), cyl(C, C, .025, T + .7, T + 6.4, 'gold', {noLine: true}), box(C - .24, C - .015, T + 5.8, C + .24, C + .015, T + 6.3, 'gold', {noLine: true}), box(C - .015, C - .24, T + 5.8, C + .015, C + .24, T + 6.3, 'gold', {noLine: true}));      // the candelabrum's foot, stem and arms
    for (const [x, y, h] of [[C, C, 7.6], [C - .24, C, 6.3], [C + .24, C, 6.3], [C, C - .24, 6.3], [C, C + .24, 6.3]]) s.push(cyl(x, y, .03, T + h, T + h + 2.2, 'cream', {noLine: true}), ell(x, y, T + h + 2.8, .014, .014, .6, 'fire', {noLine: true}));      // five candles, lit
    return {w: 2, h: 2, solids: s, dims: {top: T}}; },
  /* a chair to match the family's table: carved oak, a high curved back with a crest rail, a cushion in the guild's blue */
  famchair: (v) => { const s = [];
    for (const x of [.22, .72]) for (const y of [.28, .66]) s.push(box(x, y, 0, x + .06, y + .06, 6.2, 'oak'));
    s.push(box(.18, .26, 6.2, .82, .72, 7, 'oak'), box(.22, .28, 7, .78, .64, 7.8, 'navy'), box(.22, .28, 7.6, .78, .3, 7.9, 'gold', {noLine: true}));      // the seat and its cushion, gold-piped
    s.push(box(.22, .64, 7, .28, .72, 14.6, 'oak'), box(.72, .64, 7, .78, .72, 14.6, 'oak'), box(.3, .665, 8.8, .7, .695, 13.6, 'oak', {noLine: true}));      // the back's stiles and its carved splat (iq-m5-403: to the sitter's shoulder, no longer a man's height)
    s.push(box(.34, .66, 9.8, .66, .7, 12.4, 'navy', {noLine: true}), box(.2, .62, 14.2, .8, .74, 15.4, 'oak'), ell(.5, .68, 15.9, .14, .04, .8, 'oak'), sph(.5, .68, 16.5, .45, 'gold'));      // a blue inlay, the crest rail and its gilt boss
    s.push(box(.24, .3, 2.2, .76, .34, 2.8, 'oak', {noLine: true}));
    return {w: 1, h: 1, solids: s, dims: {seat: 7.8}}; },
  /* the hearth corner of the Master Emeritus's house (iq-m5-336m; the user, 26 Nov: "a nice sofa facing the fireplace"):
     - sofa: two cells long, built with its back to +y and its front to -y like the chair (the placer turns it to the
       hearth): a carved oak frame on four turned legs with bun feet and a gilt-moulded apron, the seat stuffed and covered
       in royal blue velvet with two loose cushions, a deep buttoned back under a carved oak crest rail with a gilt boss,
       rolled arms with carved scrolls at their fronts, and crimson cushions thrown in its corners
     - teatable: a low oval table on four cabriole legs, its top banded in gilt; v even a silver tray with a teapot and two
       cups and a plate of cakes on it (before the sofa), v odd a gilt candlestick lit and a book laid by it (at the sofa's end) */
  sofa: (v) => { const F = 'oak', U = 'velvetb', s = [];
    for (const x of [.14, 1.86]) for (const y of [.3, .7]) s.push(cyl(x, y, .045, 1, 3, F), sph(x, y, .8, .9, F));      // the turned legs on their bun feet
    s.push(box(.08, .24, 2.6, 1.92, .78, 4.4, F), box(.1, .22, 3, 1.9, .24, 3.6, 'gold', {noLine: true}));      // the apron and its gilt moulding
    s.push(box(.14, .26, 4.4, 1.86, .74, 6.2, U));      // the stuffed seat
    for (const [x0, x1] of [[.18, .99], [1.01, 1.82]]) s.push(box(x0, .27, 6.2, x1, .68, 7.6, U));      // its two loose cushions
    s.push(box(.12, .66, 6.2, 1.88, .8, 13.4, U), box(.08, .68, 13.2, 1.92, .82, 14.4, F), ell(1, .76, 15, .3, .05, 1.4, F), sph(1, .74, 15.4, .6, 'gold'));      // the buttoned back, its carved crest rail and gilt boss (iq-m5-403: a settee's back, no longer a wardrobe's height)
    for (const x of [.4, .7, 1, 1.3, 1.6]) for (const z of [9.4, 11.8]) s.push(sph(x + (z > 11 ? .15 : 0), .655, z, .3, 'gold', {noLine: true, noShadow: true}));      // the buttons
    for (const x of [.04, 1.8]){ s.push(box(x, .24, 4.4, x + .16, .8, 9.6, U), rod([x + .08, .24, 10], [x + .08, .8, 10], 1.6, U)); s.push(ell(x + .08, .23, 8.6, .07, .02, 2.2, F, {noLine: true})); }      // the rolled arms, their carved scrolls
    s.push(ell(.36, .6, 9.6, .14, .06, 2.6, 'velvet'), ell(1.64, .6, 9.6, .14, .06, 2.6, 'velvet'), ell(.52, .58, 9, .1, .05, 2, 'ochre'));      // crimson cushions in its corners, a gold one by them
    return {w: 2, h: 1, solids: s, dims: {seat: 7.6}}; },
  teatable: (v) => { const T = 6.4, s = [];
    for (const [x, y] of [[.26, .3], [.74, .3], [.26, .7], [.74, .7]]){ const ox = x < .5 ? -.06 : .06, oy = y < .5 ? -.04 : .04; s.push(rod([x, y, T - 1.4], [x + ox, y + oy, .6], .9, 'oak'), sph(x + ox, y + oy, .5, .7, 'oak')); }      // the cabriole legs and their feet
    s.push(box(.2, .26, T - 1.6, .8, .74, T - .6, 'oak'), ell(.5, .5, T - .3, .36, .3, .3, 'oak'), ell(.5, .5, T - .45, .37, .31, .15, 'gold', {noLine: true}));      // the apron, the oval top, its gilt band
    if (v % 2 === 0){ s.push(box(.3, .34, T, .7, .66, T + .3, 'steel', {noLine: true}), cyl(.44, .5, .08, T + .3, T + 1.9, 'pale'), ell(.44, .5, T + 2.1, .05, .05, .3, 'pale', {noLine: true}), rod([.5, .5, T + 1.1], [.58, .5, T + 1.8], .4, 'pale', {noLine: true}));      // a silver tray, the teapot and its spout
      for (const [x, y] of [[.6, .4], [.62, .6]]) s.push(cyl(x, y, .04, T + .3, T + .9, 'pale', {noLine: true}));      // two cups
      s.push(cyl(.32, .62, .07, T + .3, T + .45, 'pale', {noLine: true}), sph(.32, .62, T + .8, .4, 'bread', {noLine: true})); }      // a plate of cakes
    else { s.push(cyl(.4, .46, .06, T, T + .4, 'gold'), cyl(.4, .46, .02, T + .4, T + 2.4, 'gold', {noLine: true}), cyl(.4, .46, .028, T + 2.4, T + 4.4, 'cream', {noLine: true}), ell(.4, .46, T + 5, .012, .012, .6, 'fire', {noLine: true}));      // a gilt candlestick, lit
      s.push(box(.48, .44, T, .72, .66, T + .5, 'velvet'), box(.49, .45, T + .1, .71, .65, T + .4, 'cream', {noLine: true})); }      // a book laid by it
    return {w: 1, h: 1, solids: s, dims: {top: T}}; },
  /* the Master Emeritus's house (iq-m5-321, sim/alastair.js): their own furniture, none of it anyone else's. The king-sized
     four-poster (the user, 18 Nov: "an actual king-size bed and grander"): one piece two cells across and two long, raised
     on a low oak dais with a step, four carved posts with gilt finials to a full canopy, its gilded valance all round and
     crimson hangings gathered at each post; a tall carved headboard with a crest in the guild's blue; a thick mattress on
     its frame, two pillows each side and a gold bolster, a deep blue coverlet with a gold border and the sheet turned
     down; a carved chest at its foot. Its sleepers lie in its two halves (sim/hallgrid.js lays two beds; the second only
     keeps its cells, world/catalogue.js inside3d) */
  kingbed: (v) => { const s = [], over = [], part = (v >> 2) & 3, L = .1, R = 1.9, F = 1.62;      /* (x: head at 0 to the foot; y: across, 0 to 2) */
    const base = s; s.push(box(0, 0, 0, 2, 2, 1.6, 'oak'), box(1.96, .2, 0, 2.06, 1.8, .9, 'oak', {noLine: true}));      // the dais and its step
    for (const [x, y] of [[.06, .06], [.06, 1.86], [F, .06], [F, 1.86]]){ const t = x < .5 ? 31 : 30, s = y > 1 ? over : base;      // (iq-m5-403: the canopy at about 2.2 m; it stood 2.7 m)
      s.push(box(x, y, 1.6, x + .1, y + .08, t, 'oak'), box(x - .01, y - .01, 1.6, x + .11, y + .09, 4, 'oak'), box(x - .01, y - .01, 17.4, x + .11, y + .09, 18.6, 'gold', {noLine: true}));      // a post, its plinth, a gilt band
      s.push(ell(x + .05, y + .04, t + 1.4, .07, .06, 1.6, 'gold')); }      // its finial
    s.push(box(.06, .1, 12, .16, 1.9, 25.6, 'oak'), box(.07, .3, 16.4, .15, 1.7, 23.4, 'navy', {noLine: true}), box(.05, .08, 25.6, .17, 1.92, 26.8, 'gold', {noLine: true}));      // the headboard, its blue panel, the gilt rail
    s.push(ell(.11, 1, 21.2, .03, .26, 2.4, 'gold'), ell(.12, 1, 21.2, .03, .16, 1.5, 'crimson', {noLine: true}));      // the crest on it
    s.push(box(F - .02, .12, 4, F + .06, 1.88, 11, 'oak'), box(F - .02, .12, 11, F + .06, 1.88, 12, 'gold', {noLine: true}));      // the footboard
    s.push(box(.16, .12, 4, F - .02, 1.88, 7, 'oak', {noLine: true}), box(.17, .14, 7, F - .04, 1.86, 9.6, 'cream'), box(.17, .14, 9.6, F - .04, 1.86, 12.4, 'cloth'));      // the frame, the under-mattress and the mattress
    for (const y of [.5, 1.5]) s.push(ell(.36, y - .14, 13.4, .14, .18, 2, 'cream'), ell(.36, y + .14, 13.4, .14, .18, 2, 'cream'));      // two pillows each side
    s.push(ell(.26, 1, 13, .08, .78, 1.6, 'gold', {noLine: true}));      // the bolster across the head
    s.push(box(.64, .1, 12.4, F - .04, 1.9, 14, 'navy'), box(.58, .12, 12.6, .74, 1.88, 14.4, 'cream'), box(.64, .1, 13.6, F - .04, .2, 14.1, 'gold', {noLine: true}), box(.64, 1.8, 13.6, F - .04, 1.9, 14.1, 'gold', {noLine: true}));      // the coverlet, the sheet turned down, its gold border
    s.push(box(.64, .06, 6, F - .04, .1, 14, 'navy', {noLine: true}), box(.64, 1.9, 6, F - .04, 1.94, 14, 'navy', {noLine: true}), box(.64, 1.9, 6, F - .04, 1.95, 7.2, 'gold', {noLine: true}));      // hanging over the sides
    over.push(box(L - .04, .02, 30, F + .14, 1.98, 31.4, 'navy'), box(L - .05, .01, 27.6, F + .15, .04, 30, 'gold', {noLine: true}), box(L - .05, 1.96, 27.6, F + .15, 1.99, 30, 'gold', {noLine: true}), box(F + .12, .01, 27.6, F + .15, 1.99, 30, 'gold', {noLine: true}));      // the canopy and its valance
    for (const [x, y] of [[F - .04, .02], [F - .04, 1.86], [.16, .02], [.16, 1.86]]) (y > 1 ? over : s).push(box(x, y, 6, x + .12, y + .12, 27.6, 'crimson', {noLine: true}), box(x - .01, y - .01, 17.4, x + .13, y + .13, 18.6, 'gold', {noLine: true}));      // the hangings gathered at the posts, tied with gold
    s.push(box(F + .08, .3, 1.6, R + .06, 1.7, 9, 'oak'), box(F + .07, .28, 9, R + .07, 1.72, 10.4, 'oak'), box(F + .08, .3, 4, R + .06, 1.7, 4.8, 'gold', {noLine: true}), cyl(R + .07, 1, .06, 5.6, 7.2, 'gold', {noLine: true}));      // the chest at its foot, banded, its lock
    return {w: 2, h: 2, solids: part === 1 ? s : part === 2 ? over : s.concat(over), noShadow: part === 2, rides: part === 2, dims: {long: (F - .16)*K, lie: 14.4}}; },
  /* a soldier's locker (iq-m5-334g; the user: "is it normal to have bunks literally side by side"): a tall narrow press
     of oak between one bunk and the next, two plank doors with iron hinges and a hasp, a cornice and a plinth; its back
     to the wall, its doors to +y */
  locker: (v) => { const m = v % 2 ? 'wood' : 'oak', s = [box(.2, .24, 0, .8, .72, 2, m), box(.22, .26, 2, .78, .7, 27, m), box(.18, .22, 27, .82, .76, 29, m)];
    for (const [a, b] of [[.25, .485], [.515, .75]]) s.push(box(a, .7, 3.5, b, .73, 25.5, v % 2 ? 'newwood' : 'wood'));      // its two doors, paler than the frame, a dark gap between
    for (const z of [7, 20]) for (const [a, b] of [[.25, .4], [.6, .75]]) s.push(box(a, .73, z, b, .74, z + 1.6, 'iron', {noLine: true}));      // the strap hinges
    s.push(box(.42, .73, 12.5, .465, .76, 15.5, 'gold', {noLine: true}), box(.535, .73, 12.5, .58, .76, 15.5, 'gold', {noLine: true}));      // a handle to each
    /* what its owner leaves by it (iq-m5-336b: each locker its own, never one copied down the row): v 2-3 boots at its foot
       and a belt on the hasp, 4-5 a cloak folded on top, 0-1 nothing */
    const top = (v >> 1) % 3; if (top === 1) s.push(box(.3, .76, 0, .42, .9, 3, 'leather', {noLine: true}), box(.56, .76, 0, .68, .9, 3, 'leather', {noLine: true}));      // boots at its foot
    else if (top === 2) s.push(box(.3, .32, 29, .7, .64, 30.5, v % 2 ? 'cblue' : 'cred'));      // a cloak folded on top
    return {w: 1, h: 1, solids: s}; },
  /* the breastplate broad across the screen and hollow at the waist, its bare post and cross foot plain to see (447) */
  /* a two-tier bunk (iq-m5-334g; the user, 24 Nov: "two-tier bunk beds"): four oak posts, a lower bed a little off the
     floor and an upper one at a man's chest, each a straw mattress, a pillow and a blanket on slats in a rail; a guard
     rail along the upper bed, a ladder up its open side by the foot, an iron-bound footlocker at the foot. Built along x
     with the heads at x = 0, across y; two cells long like any bed (src/world/rules.js SCALE bunkbed). v: the blankets
     (bits 0-1), the part (bits 2-3: 0 the whole; 1 what lies behind the lower sleeper, the rest kept only for its shadow;
     2 the upper bed, drawn after the lower sleeper; 3 the open side's posts, rails and ladder, drawn after the upper
     sleeper: src/world/catalogue.js inside3d lays the three, view/bedlay.js the sleepers between) and the turn it is laid
     at (bits 4-5), so each part knows its near side and end. Never drawn over its sleepers, never under them */
  bunkbed: (v) => { const c = v & 3, part = (v >> 2) & 3, rot = (v >> 4) & 3, hi = rot < 2, nearFoot = rot === 0 || rot === 3;
    const B = ['blue', 'red', 'green', 'ochre'][c], B2 = ['ochre', 'green', 'red', 'blue'][c], s = [], tag = (q, t) => { q.tag = t; s.push(q); };
    const yN = hi ? .86 : .06, yF = hi ? .06 : .86, xH = .06, xF = 1.58, T = 30, L0 = 5, L1 = 8.5, U0 = 18.5, U1 = 21.5, U2 = 24.5;
    const near = y => (hi ? y > .5 : y < .5), endTag = (atHead, lowT) => (atHead ? !nearFoot : nearFoot) ? 'f' : lowT;
    // the posts, taller at the head
    for (const x of [xH, xF]) for (const y of [yF, yN]) tag(box(x, y, 0, x + .08, y + .08, x === xH ? T + 2 : T, 'oak'), near(y) ? 'f' : 'b');
    // the lower bed: its rails, slats, the straw mattress, a pillow and its blanket
    for (const y of [yF, yN]) tag(box(xH + .08, y + .01, L0 - 2, xF, y + .07, L0 + 1, 'oak'), near(y) ? 'f' : 'b');
    tag(box(xH + .08, .14, L0 - 1, xF, .86, L0, 'wood', {noLine: true}), 'b');
    tag(box(.15, .15, L0, xF - .01, .85, L1, 'straw'), 'b'); tag(ell(.36, .5, L1 + .9, .14, .24, 1.9, 'cloth'), 'b');
    tag(box(.66, .14, L1 - .3, xF - .01, .86, L1 + 1.1, B), 'b'); tag(box(.62, .14, L1 - .2, .72, .86, L1 + 1.4, 'cream'), 'b');
    // the end boards, low and high: the head's and the foot's, in front of the sleepers at the near end
    tag(box(xH + .01, .14, 2, xH + .06, .86, L1 + 2.5, 'oak'), endTag(true, 'b')); tag(box(xF + .02, .14, 2, xF + .07, .86, L0 + 3, 'oak'), endTag(false, 'b'));
    tag(box(xH + .01, .14, U1, xH + .06, .86, T, 'oak'), endTag(true, 'm')); tag(box(xF + .02, .14, U1, xF + .07, .86, T - 2.5, 'oak'), endTag(false, 'm'));
    // the upper bed: its rails, slats, mattress, pillow and blanket
    for (const y of [yF, yN]) tag(box(xH + .08, y + .01, U0, xF, y + .07, U1 + .5, 'oak'), near(y) ? 'f' : 'm');
    tag(box(xH + .08, .14, U0 + 1, xF, .86, U1, 'wood', {noLine: true}), 'm');
    tag(box(.15, .15, U1, xF - .01, .85, U2, 'straw'), 'm'); tag(ell(.36, .5, U2 + .9, .14, .24, 1.9, 'cloth'), 'm');
    tag(box(.66, .14, U2 - .3, xF - .01, .86, U2 + 1.1, B2), 'm'); tag(box(.62, .14, U2 - .2, .72, .86, U2 + 1.4, 'cream'), 'm');
    // the guard rails above the upper bed: the wall side whole, the open side from the head to the ladder
    tag(box(xH + .08, yF + .02, T - 3.2, xF, yF + .06, T - 1.8, 'oak'), 'm');
    tag(box(xH + .08, yN + .02, T - 3.2, 1.06, yN + .06, T - 1.8, 'oak'), 'f'); tag(box(.6, yN + .02, U1 + .5, .64, yN + .06, T - 3.2, 'oak'), 'f');
    // the ladder on the open side by the foot: two stiles and its rungs
    const yl = hi ? .95 : .01; for (const x of [1.12, 1.46]) tag(box(x, yl, 0, x + .05, yl + .04, T - 1, 'oak'), 'f');
    for (let z = 4; z < T - 2; z += 4.6) tag(box(1.13, yl + .005, z, 1.5, yl + .035, z + .9, 'wood'), 'f');
    // the footlocker at its foot: iron-bound, the lid shut
    const fk = nearFoot ? 'f' : 'b'; tag(box(1.68, .2, 0, 1.96, .8, 6.5, 'oak'), fk); tag(box(1.67, .19, 5.2, 1.97, .81, 6.1, 'iron', {noLine: true}), fk); tag(box(1.67, .44, 1, 1.97, .56, 6.1, 'iron', {noLine: true}), fk);
    const show = {0: 'bmf', 1: 'b', 2: 'm', 3: 'f'}[part];
    for (const q of s) if (!show.includes(q.tag)){ if (part === 1) q.ghost = true; else q.drop = true; }
    return {w: 2, h: 1, solids: s.filter(q => !q.drop), noShadow: part >= 2, rides: part >= 2, dims: {long: (xF + .08 - xH)*K, lie: L1, top: U2}}; },
  /* Jovane's own bed: low and carved, spindle rails both sides so she cannot roll out, a patchwork quilt and her rag doll */
  childbed: (v) => { const Q = ['crimson', 'ochre', 'teal', 'blue'][v % 4], s = [];
    for (const x of [.3, 1.6]) for (const y of [.2, .8]) s.push(box(x, y - .04, 0, x + .07, y + .04, x < 1 ? 15 : 11, 'wood'));
    s.push(box(.3, .16, 3, 1.67, .84, 6, 'wood', {noLine: true}), box(.32, .2, 6, 1.65, .8, 8.4, 'cloth'), box(.3, .16, 9, .37, .84, 15, 'wood'));
    for (let k = 0; k < 6; k++){ const x = .48 + k*.19; for (const y of [.18, .82]) s.push(box(x, y - .015, 6, x + .03, y + .015, 11, 'wood', {noLine: true})); }      // the spindles
    s.push(box(.42, .16, 10.6, 1.62, .2, 11.4, 'wood'), box(.42, .8, 10.6, 1.62, .84, 11.4, 'wood'));      // the rails
    s.push(ell(.52, .5, 9.6, .1, .16, 1.6, 'cream'), box(.72, .22, 8.2, 1.6, .78, 9.6, Q));
    for (let k = 0; k < 4; k++) s.push(box(.78 + k*.2, .3, 9.6, .86 + k*.2, .38, 9.9, k % 2 ? 'cream' : 'gold', {noLine: true}));      // the quilt's patches
    s.push(ell(.66, .62, 10.6, .05, .05, 1.4, 'skin', {noLine: true}), ell(.74, .62, 10.2, .07, .06, 1, 'crimson', {noLine: true}));      // the rag doll on the pillow
    return {w: 2, h: 1, solids: s, dims: {long: (1.67 - .3)*K, lie: 9.9}}; },
  /* a tall carved wardrobe: two doors with gilded rings, a cornice, the family's blue below it; its back to a wall */
  wardrobe: (v) => { const m = v % 2 ? 'oak' : 'wood', s = [box(.08, .18, 0, .92, .62, 2, m), box(.1, .2, 2, .9, .6, 30, m), box(.06, .16, 30, .94, .64, 32, m), box(.1, .58, 27, .9, .62, 29, 'navy', {noLine: true})];
    s.push(box(.12, .6, 4, .49, .62, 26, m), box(.51, .6, 4, .88, .62, 26, m), box(.495, .6, 3, .505, .63, 27, 'oak', {noLine: true}));      // the two doors
    for (const x of [.2, .6]) for (const z of [7, 16]) s.push(box(x, .615, z, x + .2, .625, z + 7, m === 'oak' ? 'wood' : 'oak', {noLine: true}));      // the doors' raised panels
    s.push(cyl(.45, .63, .02, 14, 15.5, 'gold', {noLine: true}), cyl(.55, .63, .02, 14, 15.5, 'gold', {noLine: true}));      // the rings
    s.push(box(.1, .2, 32, .9, .6, 33.4, 'gold', {noLine: true}));      // the gilt crest
    return {w: 1, h: 1, solids: s}; },
  /* Jovane's toy chest, painted crimson with gold bands, its lid propped up on its hinges and a wooden horse and a ball inside */
  toychest: (v) => { const m = v % 2 ? 'crimson' : 'teal', s = [box(.18, .26, 0, .82, .7, 9, m), box(.16, .24, 2, .84, .72, 3, 'gold', {noLine: true}), box(.16, .24, 7, .84, .72, 8, 'gold', {noLine: true})];
    s.push(box(.18, .24, 9, .82, .3, 17, m), box(.18, .22, 16, .82, .32, 17.4, 'gold', {noLine: true}));      // the lid, propped open against its back
    s.push(ell(.36, .5, 10.4, .1, .1, 2.6, 'ochre'), box(.56, .44, 9, .74, .56, 13, 'wood'), ell(.6, .5, 14, .07, .05, 1.8, 'wood'));      // a ball and a wooden horse's head over the rim
    return {w: 1, h: 1, solids: s}; },
  /* a rocking horse: curved rockers, a dappled body, a dark mane and a red saddle */
  rockinghorse: (v) => { const s = [];
    for (const y of [.36, .64]) for (let k = 0; k < 6; k++){ const t = k/5, x = .12 + t*.76, z = 1.6*Math.pow((t - .5)*2, 2); s.push(box(x - .06, y - .02, z, x + .07, y + .02, z + 1.2, 'wood', {noLine: true})); }      // the rockers' curve
    for (const x of [.32, .68]) for (const y of [.38, .62]) s.push(box(x - .02, y - .02, 1.5, x + .02, y + .02, 7, 'wood'));      // the legs
    s.push(ell(.5, .5, 9, .22, .1, 2.6, 'dapple'), ell(.78, .5, 12, .08, .06, 3.4, 'dapple'), ell(.86, .5, 14, .08, .05, 1.8, 'dapple'));      // the body, the neck, the head
    s.push(box(.7, .48, 11, .82, .52, 15.6, 'mane', {noLine: true}), box(.4, .4, 10.8, .58, .6, 12, 'red'), box(.12, .49, 8, .2, .51, 11, 'mane', {noLine: true}));      // the mane, the saddle, the tail
    return {w: 1, h: 1, solids: s}; },
  /* Truehold's stand: a broad oak foot, an upright and two padded arms the greatsword lies across at night (the blade
     itself drawn by view/emeritusart.js when it is there) */
  swordstand: (v) => { const s = [box(.2, .3, 0, .8, .7, 2.4, 'oak'), box(.44, .44, 2.4, .56, .56, 30, 'oak'), box(.3, .42, 14, .7, .58, 15.6, 'oak'), box(.3, .42, 24, .7, .58, 25.6, 'oak')];
    s.push(box(.3, .41, 15.6, .38, .59, 16.6, 'crimson', {noLine: true}), box(.62, .41, 15.6, .7, .59, 16.6, 'crimson', {noLine: true}), box(.42, .42, 30, .58, .58, 31.4, 'gold', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  dresser: (v) => { const m = v % 2 ? 'wood' : 'oak', s = [box(.1, .2, 0, .9, .56, 9, m), box(.1, .2, 9, .9, .28, 26, m), box(.1, .2, 9, .16, .46, 26, m), box(.84, .2, 9, .9, .46, 26, m),
    box(.1, .2, 15, .9, .44, 15.8, m), box(.1, .2, 21, .9, .44, 21.8, m), box(.06, .18, 26, .94, .5, 27.4, m), box(.48, .56, 2, .52, .58, 7, m, {noLine: true})];
    for (const [x, z] of [[.3, 15.8], [.5, 15.8], [.7, 15.8], [.38, 21.8], [.62, 21.8]]) s.push(ell(x, .3, z + 2.6, .08, .02, 2.5, (x*10 | 0) % 2 ? 'cream' : 'blue', {noLine: true}));
    s.push(cyl(.24, .38, .05, 9, 12.4, 'clay'), cyl(.76, .38, .05, 9, 11.6, 'pale'));
    return {w: 1, h: 1, solids: s}; },
  /* the living rooms' furniture (iq-m5-336a; the user, 26 Nov: "those single chairs and stuff for the living area look
     kinda lame"): built as a joiner builds them, each with its back to +y and its front to -y like the chair, turned by the
     placer to its table or its hearth:
     - hisettle: the high-backed settle, two cells long: a boarded box seat (the household's linen kept in it), a long cushion,
       a panelled back to over a sitter's head with its top rail, and wings at both ends against the draught with their arms
     - armchair: a high-backed chair with arms, its back panelled, turned finials, a cushion
     - firebench: a fireside bench, low and broad on splayed legs, a fleece thrown over one end
     - hearthchair: a wing chair for the hearth, its sides and seat stuffed and covered in cloth, studded, on short legs
     - trestleboard: a long trestle table, a thick board of two planks on two trestles braced by a stretcher pegged through
       them, a jug and two bowls on it now and then (v)
     - trestlebench: its bench, a plank seat on trestle ends and a stretcher, at the sitter's hip */
  hisettle: (v) => { const m = v % 2 ? 'wood' : 'oak', c = ['crimson', 'green', 'navy', 'ochre'][v & 3], s = [];
    s.push(box(.06, .3, 0, 1.94, .66, 5.4, m), box(.1, .29, .8, 1.9, .31, 4.6, m, {noLine: true}));      // the box seat, its front boarded and moulded
    for (const x of [.66, 1.34]) s.push(box(x - .02, .28, .8, x + .02, .3, 4.6, m, {noLine: true}));
    s.push(box(.08, .28, 5.4, 1.92, .66, 6.2, m), box(.14, .32, 6.2, 1.86, .62, 7.2, c));      // the seat board and its cushion
    s.push(box(.06, .62, 6.6, 1.94, .7, 18.4, m));      // the high back, to a sitter's crown (about 1.35 m, iq-m5-403: it stood 1.7 m, a man's height)
    for (const x of [.5, 1, 1.5]) s.push(box(x - .03, .6, 8.6, x + .03, .62, 17.2, m, {noLine: true}));      // the muntins between its panels
    s.push(box(.06, .6, 12.6, 1.94, .62, 13.4, m, {noLine: true}), box(.03, .58, 18.2, 1.97, .73, 19.4, m));      // a rail across the panels, the top rail
    for (const x of [.04, 1.89]) s.push(box(x, .26, 5.4, x + .07, .7, 15.4, m), box(x - .01, .25, 10.4, x + .08, .36, 11.4, m));      // the wings and their arms
    return {w: 2, h: 1, solids: s, dims: {seat: 7.2}}; },
  armchair: (v) => { const m = v % 2 ? 'wood' : 'oak', c = ['crimson', 'green', 'navy', 'ochre'][v & 3], s = [];
    for (const x of [.2, .72]) for (const y of [.26, .64]) s.push(box(x, y, 0, x + .08, y + .08, 5.6, m));
    s.push(box(.17, .24, 5.6, .83, .74, 6.4, m), box(.21, .27, 6.4, .79, .68, 7.2, c));      // the seat and its cushion
    s.push(box(.2, .66, 7.1, .28, .74, 15.4, m), box(.72, .66, 7.1, .8, .74, 15.4, m), box(.28, .68, 8.6, .72, .72, 14.6, m, {noLine: true}), box(.32, .665, 9.6, .68, .685, 13.4, c, {noLine: true}));      // the panelled back, to a sitter's shoulder (iq-m5-403: it stood a man's height over its table)
    s.push(box(.18, .64, 14.8, .82, .76, 15.8, m), sph(.24, .7, 16.4, .55, m), sph(.76, .7, 16.4, .55, m));      // the top rail and its finials
    for (const x of [.17, .75]) s.push(box(x, .24, 10.4, x + .08, .72, 11.2, m), box(x + .01, .26, 7.1, x + .07, .32, 10.4, m));      // the arms on their posts
    s.push(box(.24, .3, 2.2, .76, .34, 2.8, m, {noLine: true}));      // a stretcher
    return {w: 1, h: 1, solids: s, dims: {seat: 7.2}}; },
  firebench: (v) => { const m = v % 2 ? 'wood' : 'oak', s = [];
    for (const x of [.22, 1.78]) for (const y of [.34, .66]) s.push(rod([x, y, 0], [x + (x < 1 ? .06 : -.06), y + (y < .5 ? .04 : -.04), 5.6], .9, m));      // splayed legs
    s.push(box(.08, .3, 5.6, 1.92, .7, 7.2, m), box(.1, .32, 3.4, 1.9, .36, 4.2, m, {noLine: true}));      // the broad plank, a rail under it
    s.push(box(1.2, .28, 7.2, 1.86, .72, 8.4, 'cream'), ell(1.52, .72, 6.4, .3, .04, 2.2, 'cream', {noLine: true}));      // a fleece thrown over one end
    return {w: 2, h: 1, solids: s, dims: {seat: 7.2}}; },
  hearthchair: (v) => { const c = ['crimson', 'green', 'navy', 'russet'][v & 3], s = [];
    for (const x of [.18, .74]) for (const y of [.22, .68]) s.push(box(x, y, 0, x + .08, y + .08, 3, 'oak'));
    s.push(box(.14, .2, 3, .86, .76, 6.2, c), box(.2, .24, 6.2, .8, .66, 7.2, c));      // the stuffed seat and its cushion
    s.push(box(.14, .62, 6.6, .86, .78, 15.6, c), ell(.5, .7, 15.6, .36, .08, 1.8, c));      // the back, rounded over its top, to a sitter's ears (iq-m5-403: it stood 1.65 m)
    for (const x of [.12, .78]) s.push(box(x, .2, 6.6, x + .1, .78, 10.2, c), box(x - .01, .2, 9.8, x + .11, .44, 14.2, c), ell(x + .05, .28, 10, .06, .08, 1.4, c));      // the arms and the wings
    for (const x of [.2, .35, .5, .65, .8]) s.push(sph(x, .19, 5.2, .35, 'gold', {noLine: true}));      // brass studs along the front
    return {w: 1, h: 1, solids: s, dims: {seat: 7.2}}; },
  /* (437, the user of his tavern and mess hall: "all of these types ... need rework"; the board and its bench were one
     width, one height and one wood, so a row of them read as loose planks: the board now nearly a cell deep, of thick
     pale scrubbed planks on dark trestles, laid with bowls, mugs and a jug; the bench narrow, dark, lower, drawn up to the
     board at its front, -y, its sitters with it, src/world/seats.js) */
  trestleboard: (v, sd) => { const T = 10.6, s = [], k0 = sd | 0;
    s.push(box(.05, .1, T - 3, 1.95, .9, T - 1.8, 'pittimber', {noLine: true}));      // the bearer under the planks, dark in their joints
    for (const [y0, y1, d] of [[.04, .34, 0], [.355, .645, .05], [.66, .96, .02]]) s.push(box(.02 + d, y0, T - 1.8, 1.98 - (.05 - d), y1, T, 'scrub'));      // three thick planks, their ends uneven
    for (const x of [.36, 1.64]){ s.push(rod([x, .14, 0], [x, .42, T - 3], 1.5, 'oak'), rod([x, .86, 0], [x, .58, T - 3], 1.5, 'oak'), box(x - .07, .08, 0, x + .07, .92, 1.2, 'oak'), box(x - .07, .12, T - 4, x + .07, .88, T - 2.8, 'oak')); }      // the trestles, splayed, on their feet
    s.push(rod([.3, .5, 3.4], [1.7, .5, 3.4], 1.3, 'oak'));      // the stretcher
    tableLaid(s, 2, T, k0, v & 2 ? 1 : 0);
    return {w: 2, h: 1, solids: s, dims: {top: T}}; },
  trestlebench: (v) => { const m = v % 2 ? 'wood' : 'oak', s = [], Y = .3, B = 6.4;      /* (drawn up to its board: its middle at .3 of the cell from the board's side) */
    for (const x of [.24, 1.76]) s.push(rod([x, Y - .17, 0], [x, Y - .07, B - 1.4], 1.2, 'oak'), rod([x, Y + .17, 0], [x, Y + .07, B - 1.4], 1.2, 'oak'));
    s.push(box(.06, Y - .14, B - 1.5, 1.94, Y + .14, B, m), rod([.24, Y, 2.4], [1.76, Y, 2.4], .9, 'oak', {noLine: true}));      // the one narrow plank, the stretcher
    return {w: 2, h: 1, solids: s, dims: {seat: B}}; },
  /* the raised floor (iq-m5-336a; the user, 26 Nov: the lodge's staff "climb a ladder into nothing"): a loft on posts,
     reusable wherever a room wants a floor above (the household lodge's sleeping loft; the trophy hall's gallery to come).
     Two cells long like a bed, built along x with its back at x = 0 (against the wall, on a ledger) and its open front at
     x = 2: its boards at LOFT_Z on joists, a beam across the front on two posts, a rail along the front edge on turned
     balusters; under it (v bits 1-2) the household's storage: a chest and sacks, shelves of crocks, barrels, a pile of
     boxes with a coil of rope. loftbed: the same with a low pallet bed on its boards (its mattress at LIE.loftbed, view/bedlay.js),
     head to the wall. deckladder: a ladder from the floor a pace out up to the loft's front edge (its top at -y). A person on it is
     drawn at its height (view/hallmap.js loftStep; view/world.js e.lift) */
  loftdeck: (v) => { const s = [], Z = LOFT_Z, o = loftRun(v), it = (v >> 8) & 3; loftBase(s, o);
    // what stands on the boards between the household's beds (bits 8-9): a chest at the wall, a basket under clothes on pegs, a screen
    if (it === 1) s.push(box(.12, .18, Z, .7, .82, Z + 6.4, 'oak'), box(.11, .17, Z + 5, .71, .83, Z + 5.8, 'iron', {noLine: true}), box(.11, .46, Z + 3, .13, .54, Z + 4.4, 'iron', {noLine: true}), ell(1.1, .5, Z + 1.6, .2, .16, 1.6, 'cream'));
    else if (it === 2){ s.push(cyl(.5, .5, .2, Z, Z + 5, 'osier'), ell(.5, .5, Z + 5.4, .16, .16, 1.4, 'cblue'), box(.02, .08, Z + 18, .08, .92, Z + 19.4, 'oak'));
      for (const [y, c, h] of [[.24, 'cred', 9], [.52, 'cream', 7], [.78, 'olive', 10]]) s.push(cyl(.06, y, .03, Z + 18, Z + 19, 'oak', {noLine: true}), box(.03, y - .09, Z + 18 - h, .11, y + .09, Z + 18.2, c)); }
    else if (it === 3){ for (const x of [.1, 1.7]) s.push(cyl(x, .5, .04, Z, Z + 15, 'oak')); s.push(box(.1, .47, Z + 14.2, 1.7, .53, Z + 15.2, 'oak', {noLine: true}));
      const cs = ((v >> 1) & 1) ? 'cochre' : 'ccream', cd = ((v >> 1) & 1) ? 'russet' : 'canvas'; for (let q = 0; q < 6; q++){ const x0 = .14 + q*.26, dy = (q % 2) ? .04 : 0; s.push(box(x0, .46 + dy, Z + 1.6, x0 + .26, .52 + dy, Z + 14.2, q % 2 ? cd : cs, {noLine: q > 0})); } }      // a curtain on its pole between two groups of beds
    return {w: 2, h: 1, solids: s, dims: {deck: Z}}; },
  /* a pallet on the loft, each its own (its look, bedRun: its place in the run, the bed's make and its cover; the makes:
     a pallet frame with the blanket folded back, a straw tick on the boards under a patched quilt, a pallet with the quilt
     pulled up and a spare folded at its foot, a pallet under a plain sheet and a rug; what is by it from the three: nothing, a
     stool with a candle stub, clothes folded on its foot, a bundle and shoes). Its mattress at LIE.loftbed, head to the wall */
  loftbed: (v) => { const s = [], Z = LOFT_Z, o = bedRun(v); loftBase(s, o);      // (iq-m5-336b: laid head to the wall, set back from the deck's edge, wider and fuller, so its sleeper reads from below)
    const lc = LOFT_COVER[(v >> 6) & 3], B = lc[(v >> 8) & 3][0], B2 = lc[((v >> 8) + 2) & 3][0], st = (v >> 6) & 3, ex = ((v >> 6) + (v >> 8) + (v & 3)) & 3;
    const w = [.33, .35, .34, .33][st], y0 = .5 - w + (st === 1 ? .03 : 0), y1 = .5 + w - (st === 3 ? .02 : 0), X0 = .06, X1 = 1.62, T = Z + 5.6;      // (iq-m5-403: 90 to 96 cm wide, as a pallet is, so a hand's breadth or more of boards shows between two beds; a little gap on either side: the boards seen between the beds; the front .2 of the deck clear before the rail)
    if (st === 1) s.push(box(X0, y0, Z, X1, y1, T, 'straw'), box(X0, y0 + .02, T, X1, y0 + .06, T + .1, 'cream', {noLine: true}));      // a straw tick laid on the boards
    else s.push(box(X0, y0, Z, X1, y1, Z + 2.6, (v >> 8) & 1 ? 'oak' : 'wood'), box(X0 + .02, y0 + .02, Z + 2.6, X1 - .02, y1 - .02, T, 'straw'));      // the pallet and its mattress
    s.push(ell(.28, .5, T + .8, .15, w*.74, 2, st === 3 ? 'ccream' : 'cloth'));      // the pillow, against the wall
    if (st === 0) s.push(box(.96, y0, T - .5, X1, y1, T + 1, B), box(.9, y0, T - .4, 1.06, y1, T + 2, B), box(.92, y0 + .02, T + 2, 1.04, y1 - .02, T + 2.4, 'cream', {noLine: true}));      // the blanket thrown back in a roll
    else if (st === 1) for (let q = 0; q < 3; q++){ const xa = .96 + q*.22; s.push(box(xa, y0, T - .5, xa + .22, .5, T + 1, q % 2 ? B : B2, {noLine: true}), box(xa, .5, T - .5, xa + .22, y1, T + 1, q % 2 ? B2 : B, {noLine: true})); }      // a quilt of patches
    else if (st === 2) s.push(box(.96, y0, T - .5, X1, y1, T + 1, B), box(1.36, y0 + .04, T + 1, X1 - .02, y1 - .04, T + 2.8, B2), box(.9, y0, T - .4, 1, y1, T + 1.3, 'cream'));      // the quilt pulled up, a spare folded at its foot
    else s.push(box(.96, y0, T - .5, X1, y1, T + 1, 'ccream'), box(1.28, y0 - .02, T - .2, X1, y1 + .02, T + 1.2, B));      // a plain sheet and a rug over the legs
    const side = y1 + .01;
    if (ex === 1) s.push(cyl(.4, Math.min(.93, side + .06), .06, Z, Z + 5, 'wood'), cyl(.4, Math.min(.93, side + .06), .022, Z + 5, Z + 6.6, 'pale', {noLine: true}));      // a stool with a candle stub, by its head
    else if (ex === 2) s.push(box(1.4, y0 + .06, T + 1, 1.6, y1 - .06, T + 2.2, lc[((v >> 8) + 1) & 3][0]));      // clothes folded on its foot
    else if (ex === 3) s.push(ell(1.7, .5, Z + 1.6, .1, .2, 1.6, 'canvas'), box(1.66, .78, Z, 1.76, .9, Z + 1.2, 'leather', {noLine: true}));      // a bundle and shoes at its foot, on the deck before the rail
    return {w: 2, h: 1, solids: s, dims: {deck: Z, lie: T, long: (X1 - X0)*K}}; },
  deckladder: (v) => { const m = v % 2 ? 'wood' : 'oak', s = [], top = LOFT_Z + 7, foot = .9, head = -.02;
    for (const x of [.26, .74]) s.push(rod([x, foot, 0], [x, head, top], .9, m));
    for (let z = 5.5; z < top - 4; z += 5.6){ const y = foot + (head - foot)*z/top; s.push(rod([.26, y, z], [.74, y, z], .55, 'wood', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  /* the Quarter's buildings grown (iq-m5-336a, the user's Q1 A of 25 Nov: each tier something seen from outside):
     - hallsteps: the great hall's broad steps, four cells across: three treads of dressed stone, worn hollow in the middle,
       with a stone cheek at each end (walked up, never in the way)
     - workshelter: the forge's covered work yard: a slate lean-to on oak posts over a workbench with its vice and tools, a
       cooling trough and a bar on the bench, three cells by two, open on its front
     - armsawning: the armoury's racks under an awning: a slated lean-to on two posts over a rack of polearms and a row of
       shields hung on its back rail
     - cloisterbay: a bay of the infirmary's cloister walk: two columns and their round arch in the Quarter's stone under a
       slated lean-to, walked through */
  hallsteps: (v) => { const s = []; for (let k = 0; k < 3; k++){ const y0 = .1 + k*.28, z = (3 - k)*1.6;
      s.push(box(.3, y0, 0, 3.7, y0 + .3, z, k % 2 ? 'pale' : 'stone'), box(1.5, y0 + .02, z - .2, 2.5, y0 + .28, z + .01, 'dark', {noLine: true, noShadow: true})); }
    s.push(box(0, 0, 0, .3, .96, 7.2, 'stone'), box(3.7, 0, 0, 4, .96, 7.2, 'stone'), box(-.02, -.02, 7.2, .32, .98, 8.4, 'pale'), box(3.68, -.02, 7.2, 4.02, .98, 8.4, 'pale'));
    return {w: 4, h: 1, solids: s}; },
  workshelter: (v) => { const s = [], Z = 30;
    for (const [x, y] of [[.1, .1], [2.8, .1], [.1, 1.8], [2.8, 1.8]]) s.push(box(x, y, 0, x + .12, y + .12, x < 1 && y < 1 || x > 2 && y < 1 ? Z + 6 : Z, 'oak'));
    s.push(box(0, .08, Z + 4, 3, .2, Z + 6, 'oak'), box(0, 1.78, Z - 2, 3, 1.9, Z, 'oak'), pent(-.08, -.08, 3.08, 2.06, Z + 8, Z - 1, 'y', 'slate'));      // the plates and the lean-to's slates
    s.push(box(.3, .2, 0, 2.2, .7, 9.4, 'oak'), box(.3, .2, 9.4, 2.2, .72, 10.6, 'wood'), box(1.7, .3, 10.6, 1.9, .5, 13, 'iron'), rod([1.68, .46, 12.4], [1.92, .46, 12.4], .7, 'iron', {noLine: true}));      // the workbench and its vice
    s.push(rod([.5, .4, 10.8], [1.2, .5, 10.8], .8, 'ember', {noLine: true}), box(.4, .21, 13, 1.4, .26, 24, 'oak', {noLine: true}));      // a bar cooling on the bench, the tool board behind it
    for (const x of [.55, .8, 1.05, 1.3]) s.push(rod([x, .25, 22], [x, .26, 15.5], .6, 'iron', {noLine: true}));
    s.push(box(2.3, .3, 0, 2.8, .9, 7, 'oak', {cut: [box(2.36, .36, 2, 2.74, .84, 9, 'oak')]}), box(2.36, .36, 0, 2.74, .84, 5.8, 'dwater', {noShadow: true, noLine: true}));      // the trough
    return {w: 3, h: 2, solids: s}; },
  armsawning: (v) => { const s = [], Z = 26;
    for (const x of [.08, 1.8]) s.push(box(x, .74, 0, x + .12, .86, Z, 'oak'), box(x, .06, 0, x + .12, .18, Z + 6, 'oak'));
    s.push(pent(-.06, -.06, 2.06, 1.06, Z + 8, Z - 1, 'y', 'slate'), box(0, .06, Z + 4, 2, .18, Z + 6, 'oak'));
    s.push(box(.2, .2, 0, 1.8, .4, 2, 'oak'), box(.2, .22, 17, 1.8, .34, 18.4, 'oak'), box(.2, .22, 7, 1.8, .34, 8.4, 'oak', {noLine: true}));      // the rack's foot and rails
    if ((v & 1023) % 2 === 0) for (let k = 0; k < 6; k++){ const x = .32 + k*.26; s.push(rod([x, .3, 1.6], [x + .02, .3, 27 + (k % 2)*2], .6, 'oak', {noLine: true}), cone(x + .02, .3, .05, 0, 27 + (k % 2)*2, 31 + (k % 2)*2, 'steel', {noLine: true})); }
    else { for (let k = 0; k < 4; k++){ const x = .36 + k*.36; s.push(rod([x, .3, 1.6], [x, .3, 15], .8, 'oak', {noLine: true}), box(x - .04, .27, 15, x + .04, .33, 21, 'steel', {noLine: true})); } s.push(box(.3, .5, 0, 1.7, .84, 7, 'oak'), box(.4, .56, 7, .9, .8, 8.4, 'iron')); }      /* (the second awning its own: swords on the rack and a mending bench, iq-m5-336a) */      // the polearms and their heads
    for (const x of [.5, 1.1, 1.6]) s.push(cyl(x, .16, .17, 19, 20.2, ['red', 'blue', 'ochre'][(x*10 | 0) % 3], {noLine: true}));      // shields on the back rail (seen as discs)
    return {w: 2, h: 1, solids: s}; },
  cloisterbay: (v) => { const s = [], Z = 26, lv = v & 1023, end = (lv & 2) !== 0, k = (lv >> 2) & 3;      /* (a run, iq-m5-336a: a column at each bay's west, one more at the last; bits 2-3 what stands under it) */
    for (const x of end ? [.08, .92] : [.08]) s.push(cyl(x + .02, .8, .07, 0, Z - 6, 'stone'), box(x - .06, .72, Z - 6, x + .1, .88, Z - 4, 'pale'));      // the columns and their capitals
    s.push(box(0, .72, Z - 4, 1, .88, Z + 1, 'stone', {cut: [cyl(.5, .8, .34, -1, Z - 4, 'stone')]}));      // the arch over the bay, joined to the next
    s.push(box(0, .06, 0, 1, .14, Z + 8, 'stone', {noShadow: true}), pent(-.02, 0, 1.02, 1, Z + 9, Z, 'y', 'slate'));      // its back wall's coping and the slates
    if (k === 1) s.push(box(.2, .2, 0, .8, .4, 4.6, 'stone'));      // a stone seat at the back wall
    else if (k === 2) s.push(cyl(.5, .3, .14, 0, 5, 'clay'), sph(.5, .3, 8, 4, 'leaf'));      // a tub of bay
    else if (k === 3) s.push(cyl(.5, .4, .02, Z - 8, Z - 2, 'iron', {noLine: true}), box(.45, .35, Z - 12, .55, .45, Z - 8, 'lampglass'));      // a lantern hung in the arch
    return {w: 1, h: 1, solids: s}; },
  /* the third batch's buildings (iq-m5-189), dressed with the things of their trades, each built as the real thing is:
     - a gem-cutter's bench: the bench on its legs, the flat lap turning on its spindle, the treadle below and its drive
       wheel at the end, a bowl of water and the stone on its dop stick (its back to the wall, worked from the front);
     - an ice-fisher's hole: a disc of lake ice, the black hole cut in it with the chips round its lip, a three-legged
       stool beside it and a short rod propped over the hole (look 1: a catch laid on the ice);
     - the holmgang ground: a cloak pegged out on the ground inside its hazel poles, a rope run from pole to pole;
     - a length of Furnace Night's channel: a trough dug in sand with banked sides (look 0 the slag cooled grey in it,
       look 1 the iron still glowing), run along x and turned by the caller;
     - a cairn of the ash road: field stones piled up, the biggest at the foot, a capstone;
     - the beast show's cage wagon: a four-wheeled wagon with an iron-barred cage on its bed under a painted roof board,
       the beast crouched in the dark of it with its eyes catching the light (its front, +y, the barred side to the crowd);
     - the mummers' stage wagon: its bed boarded out as a stage, a painted backcloth on a frame at the back, a valance,
       the canvas dragon folded along the top;
     - a fishing smack: a decked hull three paces long, its mast and the red sail furled on its boom (bow towards +x);
     - a drovers' pen: hurdles round two beasts standing in the straw (looks by coat);
     - a sluice gate: the board in its grooved posts, the cross beam and the winding wheel that lifts it;
     - a stack of cut reed: bundles laid in courses, tied, the butts out (along x) */
  cutwheel: (v) => { const s = [], m = v % 2 ? 'oak' : 'wood';
    for (const [x, y] of [[.16, .28], [.84, .28], [.16, .7], [.84, .7]]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, 15, m));
    s.push(box(.1, .22, 15, .9, .76, 17.5, m), box(.12, .26, 4, .88, .32, 5.5, m, {noLine: true}));          // the bench, its stretcher
    s.push(cyl(.42, .5, .03, 17.5, 19.5, 'iron'), cyl(.42, .5, .2, 19.5, 20.6, 'iron'), cyl(.42, .5, .17, 20.6, 21, 'pale', {noLine: true}));      // the lap on its spindle
    s.push(rod([.9, .47, 9], [.9, .53, 9], 4.6, 'oak'), cyl(.9, .5, .03, 0, 9, 'iron', {noLine: true}), rod([.9, .5, 9], [.42, .5, 18], .4, 'leather', {noLine: true}));        // the drive wheel and its belt
    s.push(box(.3, .5, .6, .72, .82, 1.6, 'oak'), rod([.5, .78, 1.2], [.86, .5, 8.5], .7, 'oak', {noLine: true}));             // the treadle
    s.push(cyl(.72, .36, .08, 17.5, 19.6, 'clay'), cyl(.72, .36, .06, 19, 19.7, 'water', {noLine: true}));
    s.push(rod([.42, .64, 18.5], [.46, .5, 21.4], .5, 'oak', {noLine: true}), sph(.45, .52, 21.8, 1.1, ['blue', 'red', 'green'][v % 3], {noLine: true}));      // the stone on its dop stick
    return {w: 1, h: 1, solids: s}; },
  icehole: (v) => { const s = [];
    s.push(ell(.5, .5, 0, .48, .46, 1.4, 'snow', {noShadow: true, keep: 1}), ell(.42, .48, 1.2, .17, .15, .5, 'dwater', {noLine: true, noShadow: true}));      // the ice and the hole in it
    for (let i = 0; i < 6; i++){ const a = i*1.05 + .3; s.push(sph(.42 + Math.cos(a)*.22, .48 + Math.sin(a)*.2, 1.6, .9, 'snow', {noLine: true})); }      // the chips round its lip
    for (const [x, y] of [[.7, .74], [.86, .72], [.78, .88]]) s.push(rod([x, y, 0], [.79 + (x - .79)*.3, .78 + (y - .78)*.3, 8], .7, 'oak', {noLine: true}));
    s.push(cyl(.79, .78, .13, 8, 9.6, 'oak'));                                                                 // the stool
    s.push(rod([.66, .64, 2], [.36, .44, 12], .45, 'oak', {noLine: true}), rod([.36, .44, 12], [.4, .47, 2], .2, 'rope', {noLine: true, noShadow: true}));      // the rod over the hole, its line
    if (v % 2) s.push(ell(.22, .76, 2, .13, .04, 1.3, 'pale', {noLine: true}), ell(.18, .7, 2, .11, .04, 1.2, 'grey', {noLine: true}));      // the catch on the ice
    return {w: 1, h: 1, solids: s}; },
  hazelring: (v) => { const s = [], P = [[.2, .2], [1.5, .14], [2.8, .2], [2.86, 1.5], [2.8, 2.8], [1.5, 2.86], [.2, 2.8], [.14, 1.5]];
    s.push(box(.7, .7, 0, 2.3, 2.3, .6, v % 2 ? 'blue' : 'red', {noShadow: true, noLine: true}), box(.76, .76, .6, 2.24, 2.24, .8, v % 2 ? 'cloth' : 'ochre', {noShadow: true, noLine: true}));      // the cloak, pegged out
    for (const [x, y] of [[.72, .72], [2.28, .72], [.72, 2.28], [2.28, 2.28]]) s.push(cyl(x, y, .03, 0, 2.4, 'oak', {noLine: true}));
    P.forEach(([x, y], i) => { s.push(rod([x, y, 0], [x + (i % 2 ? 0 : .02), y, 26], .9, 'birch'), sph(x, y, 26.4, .9, 'bark', {noLine: true})); });
    for (let i = 0; i < P.length; i++){ const [a, b] = [P[i], P[(i + 1) % P.length]]; s.push(rod([a[0], a[1], 22], [(a[0] + b[0])/2, (a[1] + b[1])/2, 19.5], .35, 'rope', {noLine: true, noShadow: true}), rod([(a[0] + b[0])/2, (a[1] + b[1])/2, 19.5], [b[0], b[1], 22], .35, 'rope', {noLine: true, noShadow: true})); }
    return {w: 3, h: 3, solids: s}; },
  slagrun: (v) => { const s = [], hot = v % 2;
    s.push(box(0, .12, 0, 1, .32, 2.2, 'earth', {noShadow: true}), box(0, .68, 0, 1, .88, 2.2, 'earth', {noShadow: true}));      // the banked sides
    s.push(box(0, .3, 0, 1, .7, .7, hot ? 'ember' : 'slag', {noLine: true, noShadow: true, keep: 1}));
    if (hot) s.push(box(.05, .4, .7, .95, .6, 1, 'fire', {noLine: true, noShadow: true})); else for (let i = 0; i < 3; i++) s.push(sph(.2 + i*.3, .5 + (i % 2 ? .08 : -.06), 1, 1.1, 'slagrust', {noLine: true, noShadow: true}));
    return {w: 1, h: 1, solids: s}; },
  cagewagon: (v, sd) => { const s = [], x0 = .08, len = 1.52, y0 = .15, wid = .7, x1 = x0 + len, y1 = y0 + wid, top = 13 + 1.6 + 2.5, roofC = ['red', 'blue', 'green', 'purple'][v % 4];
    cart({x0, len, y0, wid, kind: null, four: 1, sd, bz: 13, wheel: 11, side: 2.5, pole: 1}, s);
    s.push(ell((x0 + x1)/2 - .1, (y0 + y1)/2, top + 7, .42, .22, 7, ['black', 'bay', 'dapple', 'chestnut'][(v >> 2) % 4]), sph((x0 + x1)/2 + .26, (y0 + y1)/2 + .06, top + 10, 4.2, ['black', 'bay', 'dapple', 'chestnut'][(v >> 2) % 4]));      // the beast, crouched
    s.push(sph((x0 + x1)/2 + .3, y1 - .2, top + 11, .8, 'gold', {noLine: true}), sph((x0 + x1)/2 + .38, y1 - .22, top + 11, .8, 'gold', {noLine: true}));      // its eyes
    for (let k = 0; k <= 10; k++){ const x = x0 + .03 + k*(len - .06)/10; for (const y of [y0 + .03, y1 - .03]) s.push(rod([x, y, top], [x, y, top + 21], .45, 'iron', {noLine: true})); }
    for (let k = 0; k <= 4; k++){ const y = y0 + .03 + k*(wid - .06)/4; for (const x of [x0 + .03, x1 - .03]) s.push(rod([x, y, top], [x, y, top + 21], .45, 'iron', {noLine: true})); }
    for (const z of [top + 1, top + 11]) for (const y of [y0 + .03, y1 - .03]) s.push(rod([x0 + .02, y, z], [x1 - .02, y, z], .55, 'iron', {noLine: true}));
    s.push(box(x0 - .03, y0 - .04, top + 21, x1 + .03, y1 + .04, top + 23, 'oak'), box(x0 - .01, y0 - .02, top + 23, x1 + .01, y1 + .02, top + 24.4, roofC));        // the roof board
    s.push(box(x0 + .3, y1 + .05, top + 15, x1 - .3, y1 + .07, top + 21, 'cream'), box(x0 + .36, y1 + .07, top + 16.4, x1 - .36, y1 + .08, top + 19.6, roofC, {noLine: true}));        // the painted board
    return {w: 2, h: 1, solids: s, dims: {bed: 13 + 1.6 + 2.5}}; },
  stagewagon: (v, sd) => { const s = [], x0 = .08, len = 1.6, y0 = .1, wid = .8, x1 = x0 + len, y1 = y0 + wid, top = 13 + 1.6 + 1.5, cl = ['blue', 'purple', 'green', 'red'][v % 4];
    cart({x0, len, y0, wid, kind: null, four: 1, sd, bz: 13, wheel: 10, side: 1.5}, s);
    for (const x of [x0 + .04, x1 - .04]) s.push(box(x - .04, y0 + .02, top, x + .04, y0 + .1, top + 34, 'oak'));               // the frame's posts
    s.push(box(x0 + .04, y0 + .03, top + 2, x1 - .04, y0 + .07, top + 31, cl), sph((x0 + x1)/2 + .3, y0 + .08, top + 23, 4.6, 'gold', {noLine: true}), box(x0 + .2, y0 + .075, top + 5, x0 + .7, y0 + .085, top + 12, 'green', {noLine: true}));      // the backcloth: a sun, a hill
    s.push(box(x0, y0 + .02, top + 31, x1, y0 + .14, top + 34, 'red'));                                       // the valance's rail
    for (let k = 0; k < 8; k++){ const x = x0 + .1 + k*(len - .2)/7; s.push(ell(x, y0 + .14, top + 30.5, .09, .02, 2.2, k % 2 ? 'gold' : 'red', {noLine: true})); }
    s.push(ell((x0 + x1)/2, y0 + .12, top + 37, .7, .1, 3.4, 'green'), sph(x1 - .08, y0 + .12, top + 38, 3.2, 'green'), sph(x1 + .02, y0 + .12, top + 37.6, 1.6, 'red', {noLine: true}));      // the canvas dragon folded on top, its head
    for (let k = 0; k < 4; k++) s.push(cone(x0 + .3 + k*.32, y0 + .12, .06, .01, top + 39, top + 43, 'green', {noLine: true}));      // its spines
    s.push(box(x0 + .1, y1 - .2, top, x0 + .3, y1 - .06, top + 5, 'wood'), cyl(x1 - .2, y1 - .16, .08, top, top + 6, 'oak'));      // a prop chest, a stool
    return {w: 2, h: 1, solids: s, dims: {bed: top}}; },
  smack: (v) => { const s = [], [hm, bm] = [['black', 'oak'], ['black', 'red'], ['dark', 'blue'], ['black', 'green']][v & 3];
    s.push(ell(1.5, .5, 12, 1.46, .44, 12, hm, {cut: [box(-1, -1, 12, 4, 2, 40, 'wood'), ell(1.5, .5, 13, 1.36, .36, 11, 'wood')]}), ell(1.5, .5, 12, 1.47, .45, 12, bm, {noLine: true, cut: [box(-1, -1, 12, 4, 2, 40, 'wood'), box(-1, -1, -5, 4, 2, 10, 'wood'), ell(1.5, .5, 13, 1.37, .37, 11, 'wood')]}));
    s.push(box(.3, .2, 9, 2.7, .8, 10.5, 'wood', {noLine: true}), box(1.9, .3, 10.5, 2.5, .7, 15, 'oak'));    // the deck, the hatch
    s.push(rod([1.2, .5, 10], [1.2, .5, 58], 1.2, 'oak'), rod([1.16, .5, 16], [2.6, .5, 15], .9, 'oak'), rod([1.2, .5, 17.5], [2.5, .5, 16.5], 2.6, 'red', {noLine: true}));      // the mast, the boom, the furled sail
    s.push(rod([1.2, .5, 56], [2.96, .5, 12], .3, 'rope', {noLine: true, noShadow: true}), rod([1.2, .5, 56], [.08, .5, 12], .3, 'rope', {noLine: true, noShadow: true}));      // the stays
    s.push(ell(.6, .5, 11.5, .18, .14, 2, 'rope', {noLine: true}), box(.4, .34, 10.5, .8, .5, 13, 'straw'));   // a coil, a basket of fish
    return {w: 3, h: 1, solids: s}; },
  cattlepen: (v) => { const s = [];
    for (const [xa, ya, xb, yb] of [[.1, .1, 1.9, .1], [1.9, .1, 1.9, 1.9], [.1, 1.9, .8, 1.9], [1.3, 1.9, 1.9, 1.9], [.1, .1, .1, 1.9]]){ const n = Math.max(2, Math.round(Math.hypot(xb - xa, yb - ya)/.45));
      for (let k = 0; k <= n; k++){ const x = xa + (xb - xa)*k/n, y = ya + (yb - ya)*k/n; s.push(rod([x, y, 0], [x, y, 14], .8, 'oak')); }
      for (const z of [5, 9.5, 13]) s.push(rod([xa, ya, z], [xb, yb, z], .55, 'wood', {noLine: true})); }
    s.push(box(.2, .2, 0, 1.8, 1.8, .4, 'hay', {noShadow: true, noLine: true}));
    const cow = (x, y, dir, coat) => { s.push(ell(x, y, 15, .34, .16, 6.4, coat), sph(x + dir*.42, y, 17, 3.4, coat), cone(x + dir*.5, y - .1, .03, .01, 19.5, 22, 'pale', {noLine: true}), cone(x + dir*.5, y + .1, .03, .01, 19.5, 22, 'pale', {noLine: true}));
      for (const [dx, dy] of [[-.22, -.08], [-.22, .08], [.22, -.08], [.22, .08]]) s.push(rod([x + dx, y + dy, 11], [x + dx, y + dy, 0], 1.2, coat, {noLine: true})); };
    const coats = [['bay', 'black'], ['chestnut', 'cream'], ['black', 'dapple']][v % 3]; cow(.72, .62, 1, coats[0]); cow(1.24, 1.34, -1, coats[1]);
    s.push(box(1.4, .3, 0, 1.8, .55, 5, 'wood'));      // the water trough
    return {w: 2, h: 2, solids: s}; },
  sluicegate: (v) => { const s = [];
    for (const x of [.14, .86]) s.push(box(x - .08, .38, 0, x + .08, .62, 34, 'oak'));
    s.push(box(.22, .44, 0, .78, .56, 18, 'wood'), box(.2, .43, 9, .8, .57, 10.5, 'iron', {noLine: true}));      // the board, its iron band
    s.push(box(.04, .36, 34, .96, .64, 37, 'oak'), rod([.5, .5, 18], [.5, .5, 40], .7, 'iron', {noLine: true}));   // the cross beam, the rack
    s.push(rod([.5, .62, 40], [.5, .68, 40], 7.5, 'iron'), rod([.5, .69, 34], [.5, .69, 46], .6, 'oak', {noLine: true}), rod([.32, .69, 40], [.68, .69, 40], .6, 'oak', {noLine: true}), rod([.5, .5, 40], [.5, .7, 40], .8, 'iron', {noLine: true}));      // the winding wheel and its handle
    return {w: 1, h: 1, solids: s}; },
  reedstack: (v) => { const s = [], m = v % 2 ? 'thatch' : 'straw';
    for (let row = 0; row < 3; row++){ const n = 3 - (row === 2 ? 1 : 0); for (let k = 0; k < n; k++){ const y = .28 + k*(.44/(n - 1 || 1)) + (row === 2 ? .11 : 0), z = 3.2 + row*5.6;
      s.push(rod([.1, y, z], [1.9, y, z], 3.2, m, k ? {noLine: false} : null)); for (const x of [.5, 1.5]) s.push(rod([x, y - .02, z], [x + .04, y + .02, z], 3.5, 'rope', {noLine: true})); } }
    return {w: 2, h: 1, solids: s}; },
};

/* trees stood taller (30 Oct, the user: "the realism engine needs to look at scaling of things"): a grown tree tops a
   cottage's eaves, a fruit tree is half again a man; the trunks and crowns are stretched upwards (girths unchanged), the
   heights checked against SCALE in src/world/rules.js by the policing */

/* ------------------------------------------------------------------ the new country (iq-m5-187, the epic quests' E3)
   The props the treks, the havens and Larkspire are dressed with, in 3D like every other, built as drawn facing +y (each
   facing is the same solids turned and lit again, turnModel) and measured against a person (src/world/rules.js SCALE).
   Materials of their own: glacier ice, the Wealdkin's living timber, carved pale stone and leaf shingles, their lanterns'
   coloured glass (a glow: it skips the ramp's shade and lights the night), the Mattock Kings' dressed granite and
   meteoric iron, larch needles and the Deepweald's dark leaves. */
Object.assign(MAT, {
  fleece: {r: R5('#f0ebe0', '#d8d0c0', '#b8ae9c', '#948a7a', '#6c6458'), tex: 'rough'}, ivoryrub: {r: R5('#e8dcc0', '#d2c29e', '#b8a47c', '#94825e', '#6c5c42')},      /* (the elder beasts' spoor, N-ELD) */
  stormglass: {r: R5('#a8c4ec', '#7896c8', '#566ea0', '#3c4e7a', '#262f52')}, barnacle: {r: R5('#e4ded2', '#c8c0b2', '#a69e90', '#827a6e', '#5c564e'), tex: 'rough'},
  horn: {r: R5('#efe2c4', '#d4c09c', '#b09a76', '#8a7456', '#5e4c38'), tex: 'grain'}, kelp: {r: R5('#9a9a5a', '#7a7c44', '#5e6034', '#444826', '#2e3018')}, seascale: {r: R5('#b8d0c4', '#8cb0a2', '#6a8e82', '#4c6c62', '#324844')},
  ice: {r: R5('#f4fbff', '#cfe8f6', '#9cc8e4', '#6a9cc4', '#40709a'), tex: 'rough'}, dice: {r: R5('#9cc4dc', '#6e9cbc', '#4c7698', '#345474', '#223852')},
  livewood: {r: R5('#c8a476', '#a8845a', '#866642', '#644a30', '#402e1e'), tex: 'grain'}, carved: {r: R5('#f0ead8', '#dcd4bc', '#c0b69a', '#9a9078', '#6e6656'), tex: 'block'},
  leafshingle: {r: R5('#b2c870', '#8aa84e', '#68883a', '#4a6a2c', '#30481e'), tex: 'tiles'}, wealdleaf: {r: R5('#7cae5a', '#5a8e44', '#407034', '#2e5428', '#1c381a'), tex: 'leaf'},
  larchleaf: {r: R5('#c4e07a', '#9cc45a', '#78a444', '#588234', '#3a5e24'), tex: 'leaf'}, granite: {r: R5('#c2bcb4', '#a49e98', '#86807c', '#686462', '#48464a'), tex: 'block'},
  skyiron: {r: R5('#b8c4dc', '#8a96b4', '#66708e', '#4a5270', '#30364c')}, lichen: {r: R5('#d8d49a', '#bab47a', '#9a9460', '#787448', '#545032'), tex: 'rough'},
  fungus: {r: R5('#f2d8a0', '#dcb878', '#bc9458', '#94703e', '#664c28')}, foxbell: {r: R5('#f4b8e0', '#de88c4', '#bc62a4', '#904682', '#622e5a')},
  glassamber: {r: R5('#fff4c0', '#ffd878', '#f4ae44', '#d07e24', '#9a5214'), glow: 1}, glassrose: {r: R5('#ffe0ec', '#ffaacc', '#f478a8', '#d04c84', '#962c5a'), glow: 1},
  crag: {r: R5('#b4ada4', '#968f88', '#79736e', '#5c5855', '#3e3c3e'), tex: 'rough'},
  glassteal: {r: R5('#d8fff4', '#98f0dc', '#5ad0bc', '#30a494', '#1a7266'), glow: 1}, wool: {r: R5('#f2ece0', '#ddd4c2', '#c2b6a0', '#9c907c', '#72685a')}});
const GLASS = ['glassamber', 'glassrose', 'glassteal'];
/* a stone of a dry wall or a cairn: a flattened rounded block */
const flag = (x, y, z, rx, ry, rz, m, o) => ell(x, y, z, rx, ry, rz, m, o);
Object.assign(MODELS, {
  // a giant tree of the Deepweald (4x4): thirty people tall. A bole as wide as a cottage, fluted, flaring into buttress
  // roots that run out over the ground; bare of boughs for its first two thirds, then great limbs and a high dark crown in
  // masses; moss up its north side, a bracket fungus or two, a hollow at the foot (look 1). Look 2, 3 a little leaner
  gianttree: (v, sd) => { const s = [], c = 2, lean = v & 2 ? .9 : 1, h = (a, b) => hh(a, b, 700 + (v & 3));
    s.push(cone(c, c, 1.25*lean, .78*lean, 0, 120, 'bark'), cone(c, c, .78*lean, .6*lean, 120, 380, 'bark'), cone(c, c, .6*lean, .34*lean, 380, 640, 'bark'), cone(c, c, .34*lean, .1, 640, 735, 'bark'));
    for (let k = 0; k < 7; k++){ const a = k/7*Math.PI*2 + h(k, 1)*.5, L = 1.55 + h(k, 2)*.35, ux = Math.cos(a), uy = Math.sin(a);      // buttress roots, each a slab leaning out
      const u = [ux, uy, 0], w = [0, 0, 1], vv = [-uy, ux, 0]; s.push(obox([c + ux*L*.62, c + uy*L*.62, 22], u, vv, w, L*.62*K, 2.6, 22, 'bark'));
      s.push(rod([c + ux*.9, c + uy*.9, 40], [c + ux*L, c + uy*L, 2], 3.4, 'bark', {noLine: true})); }
    for (let k = 0; k < 6; k++){ const z = 60 + k*62, a = 2.2 + (h(k, 3) - .5)*.6, r = (1.02 - z/900)*lean; s.push(ell(c + Math.cos(a)*r, c + Math.sin(a)*r, z, .09, .09, 26, 'moss', {noLine: true})); }      // moss in a streak up its wet side
    s.push(ell(c - .72*lean, c + .62*lean, 96, .2, .14, 2.4, 'fungus'), ell(c - .5*lean, c + .74*lean, 132, .16, .12, 2, 'fungus'));      // bracket fungus
    if (v & 1) s.push(box(c - .34, c + .6, 0, c + .34, c + 1.4, 46, 'soot', {noLine: true, noShadow: true}));      // a hollow at the foot
    // the crown: great limbs out from the bole in its upper third, each carrying a mass of leaves, in tiers narrowing to the top
    const T = [[450, 2.1, 7], [530, 1.8, 6], [610, 1.4, 5], [690, .9, 4]];
    T.forEach(([z, R, n], t) => { for (let k = 0; k < n; k++){ const a = (k + h(k, 10 + t)*.6)/n*Math.PI*2 + t*.7, rr = R*lean*(.8 + h(k, 20 + t)*.3), x = c + Math.cos(a)*rr, y = c + Math.sin(a)*rr, zz = z + (h(k, 30 + t) - .5)*30;
      s.push(rod([c + Math.cos(a)*.3, c + Math.sin(a)*.3, zz - 50], [c + Math.cos(a)*rr*.85, c + Math.sin(a)*rr*.85, zz - 6], 6 - t, 'bark'));
      s.push(ell(x, y, zz, .78 - t*.1, .74 - t*.1, 30 - t*3, 'wealdleaf'), ell(x + .2, y - .15, zz + 14, .5 - t*.06, .48 - t*.06, 18, 'wealdleaf')); }
      s.push(ell(c, c, z + 10, R*.7*lean, R*.7*lean, 40, 'wealdleaf')); });
    s.push(ell(c, c, 740, .5, .5, 22, 'wealdleaf'));
    return {w: 4, h: 4, solids: s}; },
  // a larch (1x1): a straight trunk and whorls of soft needles, light green; gold in autumn and bare in winter
  larch: (v, sd) => { const s = [], c = .5, tall = v & 1; s.push(cyl(c, c, .055, 0, tall ? 62 : 52, 'bark'));
    const T = tall ? [[.38, 8, 20], [.33, 18, 30], [.27, 28, 40], [.2, 38, 50], [.12, 48, 62], [.05, 58, 70]] : [[.36, 8, 19], [.3, 17, 29], [.23, 27, 39], [.15, 37, 50], [.06, 47, 58]];
    for (const [r, z0, z1] of T) s.push(cone(c, c, r, .05, z0, z1, 'larchleaf', {dots: ['birchleaf', .2]}));
    return {w: 1, h: 1, solids: s}; },
  // krummholz (2x1): dwarf pine flattened and combed by the wind, a mat of twisted boughs hugging the scree
  krummholz: (v, sd) => { const s = [], h = (a, b) => hh(a, b, 710 + v);
    for (let k = 0; k < 4; k++){ const x = .3 + k*.45, y = .5 + (h(k, 1) - .5)*.2; s.push(rod([x, y, 0], [x + .32, y + (h(k, 2) - .5)*.3, 4], 1.4, 'bark', {noLine: true})); }
    for (let k = 0; k < 6; k++){ const x = .25 + k*.3, y = .5 + (h(k, 3) - .5)*.25; s.push(ell(x, y, 5 + h(k, 4)*4, .27, .24, 7 - Math.abs(k - 2.5)*.8, 'pine', {dots: ['larchleaf', .15]})); }
    return {w: 2, h: 1, solids: s}; },
  // juniper (1x1): a low dark bush of the screes, its blue-black berries
  juniper: (v, sd) => { const s = []; s.push(ell(.5, .5, 5, .36, .32, 6, 'yew', {dots: ['blue', .12]}), ell(.36, .58, 9, .2, .18, 4, 'yew'), ell(.62, .42, 10, .18, .16, 3.6, 'yew', {dots: ['blue', .1]}));
    if (v & 1) s.push(ell(.5, .5, 2, .44, .4, 2.4, 'yew', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // an alpine meadow's flowers (1x1): tufts of grass and gentian, campion and globe flowers knee-low
  meadow: (v) => { const s = [], cols = ['blue', 'purple', 'ochre', 'red', 'cream'];
    for (let k = 0; k < 9; k++){ const a = k*2.4 + v, r = .1 + (k % 4)*.09, x = .5 + Math.cos(a)*r, y = .5 + Math.sin(a)*r*.8, z = 3 + (k*7 % 4);
      s.push(rod([x, y, 0], [x + .02, y, z], .35, 'grass', {noLine: true})); if (k % 2 === 0) s.push(sph(x + .02, y, z + .6, 1, cols[(k + v) % 5], {noLine: true})); }
    s.push(ell(.5, .5, .5, .4, .34, 1.2, 'grass', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a scree fan (1x1): loose broken stones run down from the crags, larger ones at the toe
  scree: (v) => { const s = [];
    for (let k = 0; k < 14; k++){ const a = k*2.17 + v*.7, r = (k % 5)*.09, x = .5 + Math.cos(a)*r, y = .5 + Math.sin(a)*r, big = k % 5 === 4;
      s.push(flag(x, y, big ? 2.6 : 1.4, big ? .1 : .06, big ? .08 : .05, big ? 2.6 : 1.4, ['rstone', 'rstone2', 'rstone3', 'granite'][k % 4], {noLine: !big})); }
    return {w: 1, h: 1, solids: s}; },
  // a cairn (1x1): flat stones laid in a rising pile to a man's chest, lichen on them; a pole with weathered prayer
  // ribbons (look 1), snow on its top (look 2)
  cairn: (v) => { const s = []; let z = 0;
    for (let k = 0; k < 7; k++){ const r = .34 - k*.04, rz = 1.7; z += k ? 3 : 1.7; s.push(flag(.5 + ((k*37) % 7 - 3)*.012, .5 + ((k*23) % 5 - 2)*.012, z, r, r*.85, rz, k % 3 === 1 ? 'lichen' : k % 2 ? 'rstone2' : 'granite')); }
    if (v & 1){ s.push(rod([.5, .5, z], [.5, .5, z + 12], .5, 'oak'), rod([.5, .5, z + 11], [.82, .7, z + 2], .25, 'rope', {noLine: true}));
      for (let k = 0; k < 4; k++){ const t = (k + .5)/4, x = .5 + .32*t, y = .5 + .2*t, zz = z + 11 - 9*t; s.push(box(x - .02, y - .015, zz - 3.2, x + .02, y + .015, zz, ['red', 'blue', 'ochre', 'cream'][k], {noLine: true, noShadow: true})); } }
    if (v & 2) s.push(ell(.5, .5, z + 1, .14, .12, 1.6, 'snow', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // snow lying deep (1x1): a drift with its smooth lee slope and a sharper windward crest; look 1 two
  drift: (v) => ({w: 1, h: 1, solids: [ell(.5, .55, 0, .48, .4, 8 + (v & 3), 'snow', {noLine: true}), ...(v & 1 ? [ell(.3, .34, 0, .24, .2, 5, 'snow', {noLine: true})] : [])]}),
  // wind crust (1x1): sastrugi, the snow carved into low ridges along the wind
  windcrust: (v) => { const s = []; for (let k = 0; k < 4; k++){ const y = .18 + k*.22; s.push(obox([.5, y, .6], [.92, .38, 0], [-.38, .92, 0], [0, 0, 1], .4*K, 1.5, 1.4 + (k % 2), 'snow', {noLine: true})); } return {w: 1, h: 1, solids: s}; },
  // a serac (2x2): a tower of glacier ice split off the ice fall, leaning, its faces blue in the cracks, snow on its top
  serac: (v) => { const s = [], t = (v & 1) ? -.12 : .12;
    s.push(obox([1, 1, 24], [Math.cos(.3), Math.sin(.3), 0], [-Math.sin(.3), Math.cos(.3), t], [0, -t, 1], .5*K, .42*K, 24, 'ice'), obox([.72, 1.22, 14], [1, 0, 0], [0, 1, 0], [0, 0, 1], .26*K, .3*K, 14, 'ice'));
    s.push(box(.92, .7, 0, .98, 1.3, 40, 'dice', {noLine: true, noShadow: true}), ell(1, 1, 49, .44, .36, 3, 'snow'), ell(1.3, .8, 2, .3, .24, 3, 'snow', {noLine: true}));
    return {w: 2, h: 2, solids: s}; },
  // a crevasse (2x1): a crack in the glacier, its lips of snow overhanging the blue-black depth inside
  crevasse: (v) => { const s = [box(.06, .38, 0, 1.94, .62, 1.2, 'dice', {noLine: true, noShadow: true}), box(.2, .44, 0, 1.8, .56, .9, 'soot', {noLine: true, noShadow: true})];
    for (const y of [.3, .7]) s.push(ell(1, y, 1.2, .98, .1, 2.2, 'snow', {noLine: true}));
    return {w: 2, h: 1, solids: s}; },
  // a cornice (2x1): the snow's lip overhanging a ridge's lee, drawn as a curling wave of snow on its rock
  cornice: (v) => ({w: 2, h: 1, solids: [box(.1, .1, 0, 1.9, .8, 7, 'crag'), ell(1, .45, 9, .96, .44, 6, 'snow'), ell(1, .86, 12, .92, .2, 4, 'snow'), ell(1, 1, 9, .8, .08, 3, 'snow', {noLine: true})]}),
  // an ice fall (2x2): blocks of ice stacked down a broken step of the glacier, blue in the gaps, icicles
  icefall: (v) => { const s = [], h = (a, b) => hh(a, b, 720 + v);
    // the step of the glacier: a broken mass of ice rising to the back, its blocks leaning and split, blue in the gaps
    for (let k = 0; k < 9; k++){ const col = k % 3, row = Math.floor(k/3), x = .38 + col*.62 + (h(k, 1) - .5)*.12, y = .4 + row*.6, top = 62 - row*20 - (h(k, 2))*10, a = (h(k, 3) - .5)*.5;
      s.push(obox([x, y, top/2], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1], .3*K, .3*K, top/2, (k + row) % 3 ? 'ice' : 'dice'), ell(x, y, top, .26, .24, 2.6, 'snow', {noLine: true})); }
    for (let k = 0; k < 5; k++) s.push(cone(.35 + k*.33, 1.92, .04, 0, 6, 18 - (k % 3)*3, 'ice', {noLine: true}));
    s.push(ell(1, 1.75, 0, .9, .24, 3, 'snow', {noLine: true}));
    return {w: 2, h: 2, solids: s}; },
  // ---- the great beasts' own spoor on their battlefields (iq-m5-277, sim/battlefield.js SPOOR): what each kind leaves
  // where it lies up, so no two beasts' grounds read alike. Every piece a solid with its own shadow, lit by the sun.
  // the Thornback's wallow (2x2): a churned mud hollow with standing water in its bottom, a rubbing stump plastered with
  // mud and stripped of its bark, shed quills driven into the ground round it
  wallow: (v) => { const s = [], h = (a, b) => hh(a, b, 770 + v);
    s.push(ell(1, 1.05, 0, .92, .78, 1.3, 'peat', {noShadow: true, keep: 1}), ell(1.05, 1.1, .9, .52, .4, .5, 'dwater', {noLine: true, noShadow: true}));
    for (let k = 0; k < 9; k++){ const a = k/9*6.283 + h(k, 1), r = .78 + h(k, 2)*.12; s.push(ell(1 + Math.cos(a)*r, 1.05 + Math.sin(a)*r*.85, .6, .14 + h(k, 3)*.08, .1, 1.4 + h(k, 4)*1.2, k % 3 ? 'earth' : 'spoil', {noLine: true})); }      // the churned rim, trotter-deep
    s.push(cyl(.32, .3, .16, 0, 15, 'char'), box(.15, .14, 0, .49, .46, 7, 'peat', {noLine: true}), ell(.32, .3, 15, .17, .17, 1.4, 'newwood'));      // the rubbing stump, its bark gone, mud to the knee
    for (let k = 0; k < 4; k++) s.push(rod([.18 + k*.09, .44, 8 + k*1.6], [.12 + k*.1, .62, 1], .5, 'bark', {noLine: true}));      // torn bark hanging
    for (let k = 0; k < 7; k++){ const x = .2 + h(k, 5)*1.6, y = .2 + h(k, 6)*1.6; if (Math.hypot(x - 1, y - 1.05) < .7) continue; s.push(rod([x, y, 0], [x + (h(k, 7) - .5)*.18, y - .06, 9 + h(k, 8)*5], .45, 'bone', {noLine: true}), cone(x + (h(k, 7) - .5)*.18, y - .06, .03, .005, 9 + h(k, 8)*5, 12 + h(k, 8)*5, 'soot', {noLine: true})); }      // quills, banded pale, their black points up
    return {w: 2, h: 2, solids: s}; },
  // the four lesser beasts of 2 Dec (docs/designs/beasts-more.html), each its own spoor: the Gallows Drake's gibbet roost
  // (2x2): an old gibbet post and arm, its chain and empty cage hanging, the post scored by talons, a carrion heap of
  // bones and dark earth under it
  gibbetroost: (v) => { const s = [], h = (a, b) => hh(a, b, 900 + v);
    s.push(ell(1.1, 1.15, 0, .78, .6, 1.2, 'earth', {noShadow: true, noLine: true}), box(.22, .22, 0, .42, .42, 56, 'char'), box(.22, .22, 52, 1.5, .4, 56, 'char'), rod([.3, .3, 40], [.9, .3, 54], .9, 'char'));      // the post and its arm
    for (let k = 0; k < 6; k++) s.push(box(.2, .26 + k*.02, 18 + k*5, .44, .28 + k*.02, 19 + k*5, 'newwood', {noLine: true}));      // talon scores, pale wood under the char
    s.push(rod([1.38, .32, 52], [1.38, .32, 40], .4, 'iron'), cyl(1.38, .32, .16, 24, 40, 'iron', {noLine: true}), cyl(1.38, .32, .13, 25, 39, 'soot', {noLine: true}));      // the chain and the empty cage
    for (let k = 0; k < 7; k++){ const x = .7 + h(k, 1)*.9, y = .8 + h(k, 2)*.7; s.push(rod([x, y, .6], [x + (h(k, 3) - .5)*.5, y + .18, .8], .8, 'bone'), sph(x, y, 1, 1, 'bone', {noLine: true})); }      // the carrion heap
    s.push(sph(1.3, 1.2, 1.8, 2.2, 'bone'), ell(1.42, 1.22, 1.4, .1, .07, 1, 'soot', {noLine: true}));      // a cow's skull, its sockets dark
    return {w: 2, h: 2, solids: s}; },
  // Old Bruin's den mouth (2x2): a hump of mossed rock over a black hole, the earth before it trodden bare, gnawed bones
  denmouth: (v) => { const s = [], h = (a, b) => hh(a, b, 910 + v);
    s.push(ell(.95, .5, 0, 1, .55, 15, 'rstone3'), ell(.35, .7, 0, .4, .35, 9, 'rstone3'), ell(1.6, .7, 0, .38, .3, 7, 'rstone3'), ell(.85, .4, 12, .62, .34, 3, 'moss', {noLine: true}), ell(1, .98, 1, .42, .1, 10, 'soot', {noLine: true, noShadow: true}), ell(1.05, 1.35, 0, .72, .5, 1, 'earth', {noShadow: true, noLine: true}));
    for (let k = 0; k < 6; k++){ const x = .5 + h(k, 1)*1.2, y = 1.15 + h(k, 2)*.65; s.push(rod([x, y, .8], [x + (h(k, 3) - .5)*.4, y + .12, .8], .8, 'bone')); }
    s.push(ell(1.6, 1.5, .6, .14, .1, 1, 'tanbark', {noLine: true}), ell(.4, 1.55, .6, .12, .09, 1, 'tanbark', {noLine: true}));      // fur rubbed off at the mouth
    return {w: 2, h: 2, solids: s}; },
  // a trunk Old Bruin scored (1x1): a standing oak bole stripped where it reared, four deep claw rakes down the pale wood
  clawtrunk: (v) => { const s = [];
    s.push(cyl(.5, .5, .3, 0, 40, 'bark'), cyl(.5, .5, .2, 40, 46, 'char'), cone(.5, .5, .38, .3, 0, 4, 'bark'));      // the bole, broken off at the top
    for (let k = 0; k < 4; k++) s.push(box(.36 + k*.075, .78, 14 + k, .4 + k*.075, .82, 34 - k*2, 'newwood', {noLine: true}));      // the rakes
    return {w: 1, h: 1, solids: s}; },
  // the Ironshell's clutch (2x1): a sandbar mound dug open, a dozen leathery eggs half in the sand
  eggclutch: (v) => { const s = [], h = (a, b) => hh(a, b, 920 + v);
    s.push(ell(1, .5, 0, .95, .42, 3, 'hay', {noShadow: true}), ell(1, .5, 2, .6, .26, 1, 'earth', {noShadow: true, noLine: true}));
    for (let k = 0; k < 12; k++){ const x = .55 + h(k, 1)*.9, y = .34 + h(k, 2)*.32; s.push(ell(x, y, 3, .09, .08, 2.2, 'cream')); }
    return {w: 2, h: 1, solids: s}; },
  // the bank the Ironshell hauls out on (2x1): a cut earth bank scraped smooth by its shell, claw gouges up it, weed dragged
  shellscrape: (v) => { const s = [];
    s.push(box(0, 0, 0, 2, .45, 8, 'earth'), box(.6, .45, 0, 1.4, .9, 1.4, 'spoil', {noShadow: true}));
    for (let k = 0; k < 5; k++) s.push(box(.66 + k*.15, .3, 2, .7 + k*.15, .9, 2.4, 'soot', {noLine: true}));      // the gouges
    for (let k = 0; k < 4; k++) s.push(rod([.5 + k*.35, .5, 2], [.6 + k*.35, .85, .5], .6, 'olive', {noLine: true}));      // weed dragged out of the water
    return {w: 2, h: 1, solids: s}; },
  // Mother Loom's larder (1x1): a dead sapling strung with web, three cocoons hanging, wrapped tight round what they hold
  cocoons: (v) => { const s = [], h = (a, b) => hh(a, b, 930 + v);
    s.push(cyl(.5, .5, .1, 0, 44, 'bark'), cone(.5, .5, .16, .1, 0, 5, 'bark'), sph(.52, .5, 44, 1.4, 'char'));      // a dead sapling, its bark split
    s.push(rod([.52, .5, 38], [.95, .42, 46], 1.6, 'bark'), rod([.5, .5, 30], [.06, .56, 38], 1.4, 'bark'), rod([.5, .5, 20], [.9, .58, 24], 1.1, 'bark'));      // its boughs
    for (const [x, z0, big] of [[.9, 44, 1], [.12, 36, .8], [.86, 22, .7]]){ const L = 9*big; s.push(rod([x, .5, z0], [x, .5, z0 - 3], .45, 'cream', {noLine: true}), ell(x, .5, z0 - 3 - L/2, .11*big + .03, .1*big + .03, L/2, 'canvas'));      // each cocoon on its thread
      for (let k = 1; k < 4; k++) s.push(ell(x, .5, z0 - 3 - L*k/4, .12*big + .035, .11*big + .035, .5, 'cream', {noLine: true})); }      // wound round and round
    for (let k = 0; k < 8; k++){ const a = k/8*6.283; s.push(rod([.5, .5, 34 - (k % 3)*6], [.5 + Math.cos(a)*.46, .5 + Math.sin(a)*.42, 4 + h(k, 1)*22], .5, 'cream', {noLine: true})); }      // strands down to the ground
    s.push(ell(.5, .5, 0, .48, .44, .6, 'cream', {noShadow: true, noLine: true}));      // a skirt of web over the roots
    return {w: 1, h: 1, solids: s}; },
  // Greymaw's lie-up (2x2): bracken flattened under an overhang of rock, a deer's carcass picked to the ribs, gnawed long
  // bones and tufts of grey fur caught on the stones
  wolfden: (v) => { const s = [], h = (a, b) => hh(a, b, 780 + v);
    s.push(ell(.45, .3, 0, .5, .32, 13, 'rstone2'), ell(.6, .22, 13, .42, .26, 4, 'moss', {noLine: true}), ell(1.05, 1.05, 0, .82, .7, 1.4, 'autumn', {noShadow: true, noLine: true}));      // the overhang and the flattened bed
    s.push(rod([.7, 1.3, 3], [1.6, 1.15, 3.4], 1.1, 'bone'), sph(1.68, 1.12, 3.6, 2.2, 'bone'), ell(1.82, 1.1, 2.6, .12, .07, 1.2, 'bone'));      // the spine and the skull
    for (let k = 0; k < 6; k++){ const x = .82 + k*.13; for (const sg of [-1, 1]) s.push(rod([x, 1.26 - k*.02, 3.2], [x + .03, 1.26 - k*.02 + sg*.2, 7 - k*.4], .55, 'bone', {noLine: true}), rod([x + .03, 1.26 - k*.02 + sg*.2, 7 - k*.4], [x + .05, 1.26 - k*.02 + sg*.28, 1.5], .45, 'bone', {noLine: true})); }      // the ribs, arched and broken
    for (let k = 0; k < 4; k++){ const x = .3 + h(k, 1)*1.4, y = .9 + h(k, 2)*.9; s.push(rod([x, y, .8], [x + .3*(h(k, 3) - .5), y + .2, .8], .9, 'bone'), sph(x, y, 1, 1.2, 'bone', {noLine: true})); }      // gnawed long bones
    for (let k = 0; k < 5; k++) s.push(ell(.25 + h(k, 4)*1.5, .6 + h(k, 5)*1.2, .8, .07, .05, 1.2, 'grey', {noLine: true}));      // fur caught on the stones
    return {w: 2, h: 2, solids: s}; },
  // the Mirecoil's shed skin (3x1): a whole skin it sloughed, papery and pale, lying in loops along the ground with the
  // ghost of its fin-crest along the back
  shedskin: (v) => { const s = [], n = 22;
    for (let k = 0; k < n; k++){ const t = k/(n - 1), x = .15 + t*2.7, y = .5 + Math.sin(t*9.4 + v)*.26, r = .17 - t*.1; s.push(ell(x, y, r*7, .1, r, r*7.5, k % 4 ? 'cream' : 'lime', {noLine: k % 4 !== 0}));
      if (k % 2 === 0 && k < n - 3) s.push(cone(x, y - .02, .04, .005, r*13, r*13 + 3.4, 'ochre', {noLine: true})); }
    s.push(ell(.12, .5 + Math.sin(v)*.26, 1.6, .16, .16, 1.7, 'cream'), sph(.06, .5 + Math.sin(v)*.26, 2.2, .7, 'soot', {noLine: true}));      // the head's empty mask, its eye a hole
    return {w: 3, h: 1, solids: s}; },
  // the Rimehorn's bed (2x2): a hollow trampled in the snow where it lay, tufts of its shaggy coat, a birch snapped off
  // and stripped where it rubbed its tusks, the bark rimed
  mammothbed: (v) => { const s = [], h = (a, b) => hh(a, b, 790 + v);
    s.push(ell(1, 1, 0, .9, .8, 1.2, 'snow', {noShadow: true, keep: 1}), ell(1.05, 1.02, .6, .58, .5, .7, 'rime', {noLine: true, noShadow: true}));
    for (let k = 0; k < 10; k++){ const a = k/10*6.283 + h(k, 1)*.4; s.push(ell(1 + Math.cos(a)*.86, 1 + Math.sin(a)*.76, .6, .16, .12, 2.6 + h(k, 2)*1.5, 'snow', {noLine: true})); }      // the trampled rim
    for (let k = 0; k < 5; k++) s.push(ell(.6 + h(k, 3)*.9, .6 + h(k, 4)*.9, 1, .09, .06, 1.6, 'chestnut', {noLine: true}));      // tufts of its coat
    s.push(cyl(1.7, .3, .1, 0, 13, 'birch'), cone(1.7, .3, .1, .02, 13, 15, 'newwood', {noLine: true}), rod([1.7, .42, 3], [.9, .4, 2.5], 2.4, 'birch'));      // the snapped birch, its top fallen
    for (const [x, z] of [[1.2, 3], [1.05, 3]]) s.push(rod([x, .4, z], [x - .1, .14, z + 6], .5, 'bark', {noLine: true}));
    for (let k = 0; k < 3; k++) s.push(box(1.62 + k*.03, .2, 4 + k*3, 1.66 + k*.03, .24, 6.5 + k*3, 'rime', {noLine: true}));      // tusk gouges in the trunk, rimed
    return {w: 2, h: 2, solids: s}; },
  // the gryphon's eyrie (2x2): a stack of broken rock with a great nest of branches on its top, bones and a horse's ribs
  // in the twigs, a long flight feather fallen against the stone
  eyrie: (v) => { const s = [], h = (a, b) => hh(a, b, 800 + v);
    s.push(ell(1, 1, 0, .8, .72, 34, 'rstone3'), ell(.82, .84, 18, .52, .42, 18, 'rstone'), ell(1.22, 1.26, 6, .5, .4, 12, 'rstone2'), ell(1.05, .9, 30, .5, .44, 4, 'lichen', {noLine: true}));      // the stack, twice a man's height
    for (let k = 0; k < 16; k++){ const a = k/16*6.283, a2 = a + .9 + h(k, 1); s.push(rod([1 + Math.cos(a)*.62, 1 + Math.sin(a)*.56, 33 + (k % 3)], [1 + Math.cos(a2)*.62, 1 + Math.sin(a2)*.56, 35 + (k % 2)*2], 1.1, k % 2 ? 'bark' : 'osier', {noLine: true})); }      // the nest's rim of branches
    s.push(ell(1, 1, 33.5, .5, .44, 2.2, 'straw', {noLine: true}), sph(.9, .95, 36, 1.8, 'pale'), sph(1.12, 1.06, 35.8, 1.6, 'cream'));      // its lining and two eggs
    for (let k = 0; k < 3; k++) s.push(rod([.5 + k*.2, .6, 35], [.62 + k*.2, .8, 38], .7, 'bone', {noLine: true}));      // a horse's ribs in the twigs
    s.push(rod([1.7, 1.6, 0], [1.5, 1.45, 14], .6, 'cream'), ell(1.6, 1.52, 7, .1, .05, 6, 'pale', {noLine: true}), ell(1.62, 1.54, 4, .07, .04, 2.6, 'soot', {noLine: true}));      // a flight feather, barred dark at its tip
    return {w: 2, h: 2, solids: s}; },
  // the Wealdfather's ring (2x2): a fairy ring of pale toadstools in deep moss, and in it a shed crown of antler-boughs
  // still in leaf
  stagring: (v) => { const s = [ell(1, 1, 0, .95, .9, .9, 'moss', {noShadow: true, noLine: true})], h = (a, b) => hh(a, b, 810 + v);
    for (let k = 0; k < 11; k++){ const a = k/11*6.283 + h(k, 1)*.2, x = 1 + Math.cos(a)*.78, y = 1 + Math.sin(a)*.7, H = 2.4 + h(k, 2)*2.4;
      s.push(cyl(x, y, .03, 0, H, 'cream', {noLine: true}), ell(x, y, H, .08, .07, 1.2, k % 3 ? 'fungus' : 'red')); }
    const br = [[[.6, 1.1, 1.5], [1.3, .95, 2.5]], [[1.3, .95, 2.5], [1.5, .7, 7]], [[1.3, .95, 2.5], [1.55, 1.2, 8]], [[1.0, 1.02, 2], [.9, .72, 6]], [[1.45, .78, 5.5], [1.7, .6, 9]], [[1.5, 1.15, 6], [1.3, 1.35, 9.5]]];
    for (const [p, q] of br) s.push(rod(p, q, 1.1, 'bark'));      // the shed crown, lying on its side
    for (const [x, y, z] of [[1.7, .6, 9.5], [1.3, 1.35, 10], [.9, .72, 6.5], [1.55, 1.2, 8.5]]) s.push(ell(x, y, z, .14, .12, 2.2, 'wealdleaf', {noLine: true}));
    return {w: 2, h: 2, solids: s}; },
  // the north's elder beasts' spoor (N-ELD, R8), each its own:
  // the Hornfather's scrape (2x2): a frost-split boulder battered white where his horns struck it, its shards at its foot,
  // hanks of grey fleece caught on the rock and a broken spiral of shed horn on the snow
  hornscrape: (v) => { const s = [ell(1, 1, .3, .92, .86, .3, 'snow', {noShadow: true, noLine: true})], h = (a, b) => hh(a, b, 840 + v);
    s.push(ell(1.05, .95, 9, .62, .52, 9, 'granite'), ell(.9, 1.1, 15, .4, .34, 5, 'rstone'), ell(1.08, .82, 17.5, .3, .22, 1.2, 'rime', {noLine: true}));      // the boulder, a man's height
    for (let k = 0; k < 4; k++) s.push(ell(.98 + k*.06, .5, 6 + k*2.4, .16, .05, 1.2, 'pale', {noLine: true}));      // the horn-scars, battered white
    for (let k = 0; k < 7; k++) s.push(ell(.4 + h(k, 1)*1.3, .2 + h(k, 2)*.5, .9, .1 + h(k, 3)*.08, .08, .9, k % 2 ? 'granite' : 'rstone'));      // shards at its foot
    for (let k = 0; k < 4; k++) s.push(ell(.6 + h(k, 4)*.9, 1.2 + h(k, 5)*.5, 3 + h(k, 6)*8, .12, .06, 1.4, 'fleece', {noLine: true}));      // hanks of fleece on the rock
    for (let k = 0; k < 9; k++){ const a = k*.62, r = .26 - k*.018; s.push(ell(1.62 + Math.cos(a)*r, 1.55 + Math.sin(a)*r, .5 + k*.12, .07, .06, .9, 'horn')); }      // a broken spiral of shed horn
    return {w: 2, h: 2, solids: s}; },
  // Old Tusk's resting ground (2x2): boulders on the plateau rubbed smooth and stained where it leans to sleep, the shaft
  // of an old spear frozen upright in the drift with a rag of a hunter's pennant, and stripped willow it has fed on
  tuskrest: (v) => { const s = [ell(1, 1, .4, .94, .9, .4, 'snow', {noShadow: true, noLine: true})], h = (a, b) => hh(a, b, 850 + v);
    for (const [x, y, r, z] of [[.5, .6, .34, 9], [1.4, .55, .3, 7], [1.5, 1.45, .36, 10]]) s.push(ell(x, y, z/2, r, r*.9, z/2, 'granite'), ell(x + .04, y - .05, z*.8, r*.6, r*.45, z*.15, 'ivoryrub', {noLine: true}));      // rubbing stones, worn smooth
    s.push(rod([.9, 1.3, 0], [.84, 1.28, 22], .55, 'bark'), rod([.84, 1.28, 22], [.83, 1.27, 24], .7, 'iron', {noLine: true}));      // the old spear, frozen upright
    s.push(obox([.98, 1.28, 19], [1, 0, 0], [0, 1, 0], [0, 0, 1], .2*K, .02*K, 2.4, 'cred', {noLine: true}));      // a rag of a hunter's pennant
    for (let k = 0; k < 6; k++) s.push(rod([.2 + h(k, 1)*.4, 1.5 + h(k, 2)*.4, 0], [.3 + h(k, 3)*.5, 1.6 + h(k, 4)*.3, 3 + h(k, 5)*3], .4, 'willow', {noLine: true}));      // stripped willow
    for (let k = 0; k < 5; k++) s.push(ell(.4 + h(k, 6)*1.2, .3 + h(k, 7)*1.4, .8, .1, .07, .9, 'chestnut', {noLine: true}));      // shed hair in the snow
    return {w: 2, h: 2, solids: s}; },
  // the Thunder Elk's tree (2x2): a great pine split down its middle by lightning, both halves charred and the heartwood
  // still smoking, a crust of blue-black glass fused in the sand at its foot and a shed antler tine against it
  stormtree: (v) => { const s = [ell(1, 1, .3, .9, .84, .3, 'moss', {noShadow: true, noLine: true})], h = (a, b) => hh(a, b, 860 + v);
    s.push(rod([.9, 1, 0], [.6, .9, 30], 3.6, 'bark'), rod([1.1, 1.02, 0], [1.44, 1.15, 26], 3.4, 'bark'));      // the two halves, leaning apart
    s.push(rod([.97, 1.04, 4], [.68, .95, 28], 2, 'char', {noLine: true}), rod([1.04, 1.05, 4], [1.38, 1.18, 24], 1.9, 'char', {noLine: true}));      // the charred heartwood
    s.push(ell(1, 1, .3, .4, .36, .3, 'stormglass', {noLine: true, noShadow: true}));      // the fused glass at its foot
    for (let k = 0; k < 4; k++) s.push(ell(.6 + h(k, 1)*.8, .4 + h(k, 2)*1.2, 1, .12, .1, .8, 'char', {noLine: true}));      // charred branches
    const br = [[[1.55, .5, 0], [1.7, .55, 6]], [[1.6, .52, 3], [1.82, .4, 7]], [[1.65, .54, 5], [1.5, .3, 9]]]; for (const [p, q] of br) s.push(rod(p, q, .7, 'horn'));      // a shed tine
    return {w: 2, h: 2, solids: s, chim: [[.8, .95, 28, 1]]}; },
  // the Skerry Serpent's rock (2x2): a skerry stone in the shallows crusted with barnacles and wrack, a great shed scale
  // leaning against it and the sea ice broken into floes round its foot
  serpentrock: (v) => { const s = [], h = (a, b) => hh(a, b, 870 + v);
    for (let k = 0; k < 5; k++) s.push(ell(.3 + h(k, 1)*1.4, .3 + h(k, 2)*1.4, .35, .22 + h(k, 3)*.12, .18, .35, 'ice', {noLine: true, noShadow: true}));      // floes round it
    s.push(ell(1, 1, 7, .58, .5, 7, 'basalt'), ell(.92, 1.08, 13, .4, .32, 3.5, 'rstone3'));      // the skerry stone
    for (let k = 0; k < 12; k++) s.push(sph(.6 + h(k, 4)*.8, .6 + h(k, 5)*.8, 2 + h(k, 6)*9, 1.1, 'barnacle'));      // barnacles
    for (let k = 0; k < 6; k++) s.push(rod([.5 + h(k, 7)*1, .5 + h(k, 8)*1, 2 + h(k, 9)*6], [.5 + h(k, 10)*1, .5 + h(k, 11)*1, 1], 1, 'kelp', {noLine: true}));      // wrack hanging off it
    for (let k = 0; k < 5; k++) s.push(rod([1.66 - k*.05, 1.5 - k*.07, k*2.2], [1.52 - k*.05, 1.36 - k*.07, 3 + k*2.2], 4.2 - k*.6, k % 2 ? 'seascale' : 'dice'));      // a great shed scale, leant on the stone: curved, its growth rings banded
    return {w: 2, h: 2, solids: s}; },
  // an ash vent (1x1): a cracked crust of cooled ash heaved into a mound, the fire showing in its splits and a thread of
  // smoke going up; the Cinder Behemoth's and the dragon's ground
  ashvent: (v) => { const s = [ell(.5, .5, 0, .46, .42, 5.4, 'basalt'), ell(.5, .5, 4.6, .3, .26, 1.6, 'ash', {noLine: true})];
    for (let k = 0; k < 3; k++){ const a = k*2.1 + v, c = Math.cos(a), sn = Math.sin(a); s.push(obox([.5 + c*.16, .5 + sn*.16, 5], [c, sn, 0], [-sn, c, 0], [0, 0, 1], .2*K, .02*K, .6, 'ember', {noLine: true, noShadow: true})); }
    s.push(cone(.5, .5, .06, .01, 5.2, 7.4, 'fire', {noLine: true, noShadow: true}));
    return {w: 1, h: 1, solids: s, chim: [[.5, .5, 6, 1]]}; },
  // the dragon's hoard (2x2): coin heaped in drifts, a chest burst open, a crown and a helm, a shield melted at its rim,
  // a sword stood in the gold and the skull of someone who came for it
  hoard: (v) => { const s = [], h = (a, b) => hh(a, b, 820 + v);
    s.push(ell(1, 1.05, 0, .88, .74, 5, 'gold'), ell(.7, .8, 3, .44, .36, 4, 'gold'), ell(1.35, 1.25, 2, .42, .34, 3.6, 'gold'));      // the drifts of coin
    for (let k = 0; k < 14; k++) s.push(ell(.2 + h(k, 1)*1.6, .25 + h(k, 2)*1.5, .4, .04, .035, .4, 'gold', {noLine: true}));      // coins spilled about
    s.push(box(1.2, .22, 0, 1.75, .6, 6, 'oak'), box(1.18, .2, 2.6, 1.77, .62, 3.4, 'iron', {noLine: true}), box(1.22, .22, 6, 1.73, .3, 13, 'oak'), ell(1.48, .42, 6, .22, .14, 1.6, 'gold', {noLine: true}));      // the chest, its lid thrown back
    s.push(cyl(.66, .76, .1, 7, 9, 'gold'), ...[0, 1, 2, 3, 4].map(k => cone(.66 + Math.cos(k*1.26)*.09, .76 + Math.sin(k*1.26)*.08, .025, .005, 9, 11, 'gold', {noLine: true})), sph(.66 + .1, .76, 9.2, .6, 'red', {noLine: true}));      // a crown
    s.push(sph(1.38, 1.3, 6.6, 2.4, 'steel'), box(1.32, 1.42, 4.6, 1.44, 1.48, 6.2, 'soot', {noLine: true}));      // a helm, its visor dark
    s.push(ell(.42, 1.42, 3.4, .3, .06, 3.6, 'crimson'), ell(.42, 1.39, 3.4, .1, .04, 1, 'gold', {noLine: true}), ell(.42, 1.46, .8, .24, .05, 1, 'soot', {noLine: true}));      // a shield, its foot melted black
    s.push(rod([1.02, 1.0, 4], [1.0, .98, 18], .5, 'steel'), box(.96, .94, 15, 1.06, 1.04, 15.8, 'gold', {noLine: true}));      // a sword stood in the gold
    s.push(sph(.4, .4, 1.6, 1.8, 'bone'), sph(.36, .48, 1.6, .5, 'soot', {noLine: true}));
    return {w: 2, h: 2, solids: s}; },
  // the treasure room filled by what it truly holds (iq-m5-311, view/vaultdress.js; the user, 17 Nov: "does it ever get
  // filled? it looks barren half the time"). The open gold (1x1, v & 7 its size 0 to 4, v & 8 a grand vault's): an oak
  // pallet, and on it a drift of loose coin with stacked columns of counted coin about it, a few coins run off the edge;
  // size 0 the pallet swept nearly bare, a handful left in its cracks; a grand vault's adds gold bars stacked crosswise
  coinheap: (v) => { const n = v & 7, gild = v & 8, s = [0, 1, 2, 3].map(k => box(.1, .14 + k*.185, .9, .9, .285 + k*.185, 1.8, 'newwood')), h = (a, b) => hh(a, b, 900 + v);      /* a pallet of four boards, the gaps between them open */
    for (const x of [.18, .82]) s.push(box(x - .05, .14, 0, x + .05, .86, 1.5, 'oak', {noLine: true}));      // the pallet's runners
    if (!n){ for (let k = 0; k < 6; k++) s.push(ell(.2 + h(k, 1)*.6, .22 + h(k, 2)*.56, 1.9, .035, .03, .35, 'gold', {noLine: true})); return {w: 1, h: 1, solids: s}; }
    const hi = 1.8, R = .1 + .04*n, H = 1.6 + 1.3*n; s.push(ell(.5, .52, hi, R + .04, R, H, 'gold'), ell(.42, .44, hi + H*.55, R*.55, R*.5, H*.45, 'gold', {noLine: true}));      // the drift, a shoulder of it higher
    for (let k = 0; k < 1 + n; k++){ const a = k*2.1 + (v >> 4) + h(k, 3)*.6, r = R + .12 + h(k, 4)*.05, x = Math.max(.2, Math.min(.8, .5 + Math.cos(a)*r)), y = Math.max(.22, Math.min(.78, .52 + Math.sin(a)*r*.9)), t = 2 + (k % 3)*1.4 + n*.6;      // the counted columns
      for (let z = hi; z < hi + t; z += 1.1) s.push(cyl(x + (z % 2.2 < 1.1 ? 0 : .006), y, .065, z, Math.min(hi + t, z + 1), 'gold', {noLine: z > hi})); s.push(cyl(x, y, .045, hi + t - .1, hi + t + .05, 'gold', {noLine: true, noShadow: true})); }
    for (let k = 0; k < 4 + n*2; k++) s.push(ell(.14 + h(k, 5)*.72, .16 + h(k, 6)*.68, hi + .2, .035, .03, .35, 'gold', {noLine: true}));      // loose coin
    for (let k = 0; k < Math.min(3, n); k++) s.push(ell(.08 + h(k, 7)*.84, k % 2 ? .1 : .9, .3, .035, .03, .3, 'gold', {noLine: true, noShadow: true}));      // run off the edge onto the flags
    if (gild) for (let k = 0; k < 3; k++){ const z = hi + k*1.3; s.push(k % 2 ? box(.66, .2, z, .74, .42, z + 1.3, 'gold') : box(.6, .26, z, .82, .34, z + 1.3, 'gold')); }      // gold bars stacked crosswise
    return {w: 1, h: 1, solids: s}; },
  // the open gold as a hoard (iq-m5-347; the user: "the gold/items should not be single cell. should look like a proper
  // pile"): hoardpile (2x2) and hoardmound (3x2), v & 15 how many units of coin it holds (1 to 15), v & 16 a grand vault's,
  // v >> 5 its own turn of the drifts. A broad drift of loose coin heaped on the flags, shouldered higher towards its back,
  // coins run off its foot onto the floor, counted columns stood at its edge; as it grows, a chest at its back so full its
  // lid will not shut, gold spilling over its lip, goblets and a ewer half buried, a jewelled crown or circlet near its top
  // and jewels catching the light; a grand vault's with bars lying in the slope. More coin, a wider and higher heap
  hoardpile: (v) => hoardOf(v, 2, 2),
  hoardmound: (v) => hoardOf(v, 3, 2),
  // the safe reserve (1x1, v & 7 its coffers 1 to 4, v & 8 a grand vault's): iron-bound oak coffers stacked two and two,
  // each strapped across and down, a hasp and padlock at its front and the guild's red wax seal over the lock: counted,
  // sealed and never handled (a grand vault's bound in gilt)
  reservecoffer: (v) => { const n = Math.max(1, Math.min(4, v & 7)), band = v & 8 ? 'gold' : 'iron', s = [box(.08, .12, 0, .92, .88, 1, 'dark', {noLine: true})];
    const coffer = (x0, y0, z0) => { const x1 = x0 + .38, y1 = y0 + .34, z1 = z0 + 7.5;
      s.push(box(x0, y0, z0, x1, y1, z1 - 1.6, 'oak'), box(x0 - .01, y0 - .01, z1 - 1.6, x1 + .01, y1 + .01, z1, 'oak'));      // its body and its lid
      for (const x of [x0 + .06, x1 - .08]) s.push(box(x, y0 - .015, z0, x + .03, y1 + .015, z1 + .2, band, {noLine: true}));      // straps over it front to back
      s.push(box(x0 - .015, y0 - .015, z0 + 2.6, x1 + .015, y1 + .015, z0 + 3.4, band, {noLine: true}), box(x0 + .16, y1, z1 - 2.6, x0 + .22, y1 + .03, z1 - .4, band, {noLine: true}),      // the band round it, the hasp
        box(x0 + .155, y1 + .02, z1 - 4.4, x0 + .225, y1 + .05, z1 - 2.4, 'iron'), sph(x0 + .19, y1 + .05, z1 - 4.9, .7, 'red', {noLine: true})); };      // the padlock, the wax seal hanging from it
    const at = [[.1, .5, 1], [.52, .5, 1], [.1, .14, 1], [.52, .14, 1]];
    if (n >= 3){ coffer(.1, .5, 1); coffer(.52, .5, 1); coffer(.31, .5, 8.5); if (n === 4) coffer(.31, .14, 1); }
    else for (let k = 0; k < n; k++) coffer(at[k][0] + (n === 1 ? .21 : 0), at[k][1], at[k][2]);
    return {w: 1, h: 1, solids: s}; },
  // chests stacked (1x1, v & 3 how many, 1 to 3; v & 4 broken open after a raid): oak chests with dome lids and iron
  // corners, the smaller on top; the raided one's lid wrenched back off one hinge, its hasp hanging, empty inside
  chestpile: (v) => { const n = Math.max(1, Math.min(3, v & 3)), open = v & 4, s = [];
    const chest = (x0, y0, z0, w, d, ht, broke) => { const x1 = x0 + w, y1 = y0 + d, z1 = z0 + ht;
      s.push(box(x0, y0, z0, x1, y1, z1, 'wood', broke ? {cut: [box(x0 + .03, y0 + .03, z0 + 1.2, x1 - .03, y1 - .03, z1 + 1, 'wood')]} : null));
      for (const [x, y] of [[x0, y0], [x1 - .04, y0], [x0, y1 - .04], [x1 - .04, y1 - .04]]) s.push(box(x - .005, y - .005, z0, x + .045, y + .045, z1, 'iron', {noLine: true}));
      s.push(box(x0 - .008, y0 - .008, z0 + ht*.42, x1 + .008, y1 + .008, z0 + ht*.42 + .8, 'iron', {noLine: true}));      // an iron band round it
      if (!broke){ s.push(box(x0 - .012, y0 - .012, z1, x1 + .012, y1 + .012, z1 + 1.6, 'oak'), box(x0 + .02, y0 + .03, z1 + 1.6, x1 - .02, y1 - .03, z1 + 2.4, 'oak', {noLine: true}), box((x0 + x1)/2 - .045, y1, z1 - 2.6, (x0 + x1)/2 + .045, y1 + .025, z1 + .8, 'iron'), sph((x0 + x1)/2, y1 + .03, z1 - 1.4, .4, 'gold', {noLine: true, noShadow: true})); }      // its lid, the lock plate and keyhole
      else s.push(obox([(x0 + x1)/2, y0 - .02, z1 + 3], [1, 0, 0], [0, .1, .995], [0, -.995, .1], w/2*K, 3.2, .7, 'wood'), box((x0 + x1)/2 - .03, y1, z0 + 2, (x0 + x1)/2 + .03, y1 + .03, z0 + 4.4, 'iron', {noLine: true})); };
    chest(.1, .46, 0, .46, .36, 6.5, open); if (n >= 2) chest(.5, .12, 0, .4, .34, 6, false); if (n >= 3) chest(.16, .5, 6.5, .36, .28, 5, false);
    if (open) for (let k = 0; k < 3; k++) s.push(ell(.18 + k*.1, .92, .3, .035, .03, .3, 'gold', {noLine: true, noShadow: true}));      // a few coins dropped on the way out
    return {w: 1, h: 1, solids: s}; },
  // a piece in a lock slot (1x1, v & 3 what it is: a blade, a suit, a shield, a jewel; v >> 2 its rarity's colour): on a
  // dressed stone plinth inside an iron cage of bars, its frame riveted, a heavy padlock on its door; what is locked here
  // no raider can carry off
  lockcage: (v) => { const k = v & 3, acc = ['blue', 'purple', 'gold', 'crimson'][(v >> 2) & 3], s = [box(.14, .16, 0, .86, .84, 4, 'stone'), box(.12, .14, 4, .88, .86, 5, 'pale', {noLine: true})];
    if (k === 0){ s.push(rod([.5, .5, 5], [.5, .5, 22], .55, 'steel'), box(.38, .47, 19, .62, .53, 20, acc), rod([.5, .5, 20], [.5, .5, 24], .4, 'leather', {noLine: true}), sph(.5, .5, 24.6, .7, acc, {noLine: true})); }
    else if (k === 1){ s.push(rod([.5, .5, 5], [.5, .5, 26], .5, 'oak'), ell(.5, .5, 17, .2, .12, 5.6, 'steel'), ell(.5, .54, 17, .08, .04, 3, acc, {noLine: true}), sph(.5, .5, 25, 2.2, 'steel'), rod([.3, .5, 21], [.7, .5, 21], .7, 'steel', {noLine: true})); }
    else if (k === 2){ s.push(rod([.5, .4, 5], [.5, .4, 12], .5, 'oak', {noLine: true}), ell(.5, .52, 15, .2, .04, 8, 'steel'), ell(.5, .56, 15, .12, .02, 5, acc, {noLine: true}), sph(.5, .58, 15, .8, 'gold', {noLine: true})); }
    else { s.push(box(.3, .3, 5, .7, .7, 7.5, 'velvet'), sph(.5, .5, 8.6, 1.3, acc, {noLine: true}), ...[0, 1, 2, 3, 4, 5].map(i => sph(.5 + Math.cos(i)*.12, .5 + Math.sin(i)*.1, 7.8, .45, 'gold', {noLine: true, noShadow: true}))); }
    for (let i = 0; i <= 4; i++){ const t = i/4; for (const [x, y] of [[.14 + t*.72, .16], [.14 + t*.72, .84]]) s.push(rod([x, y, 5], [x, y, 28], .4, 'iron', {noLine: true})); if (i > 0 && i < 4) for (const [x, y] of [[.14, .16 + t*.68], [.86, .16 + t*.68]]) s.push(rod([x, y, 5], [x, y, 28], .4, 'iron', {noLine: true})); }
    for (const [a0, b0] of [[[.12, .14], [.88, .14]], [[.12, .86], [.88, .86]], [[.12, .14], [.12, .86]], [[.88, .14], [.88, .86]], [[.5, .14], [.5, .86]]]) s.push(rod([a0[0], a0[1], 28.4], [b0[0], b0[1], 28.4], .8, 'iron'));      // the frame's top, open between its straps
    s.push(sph(.5, .5, 28.6, .9, 'iron', {noLine: true}), box(.12, .14, 5, .88, .18, 6, 'iron', {noLine: true}), box(.44, .84, 12, .56, .9, 15.5, 'iron'), cyl(.5, .88, .03, 15.5, 16.8, 'iron', {noLine: true}));      // the frame, its foot, the padlock and its shackle
    return {w: 1, h: 1, solids: s}; },
  // the stash's best on show (1x1, v & 3 what it is, v >> 2 its rarity): an oak stand draped in velvet, the piece on its
  // rest or form, a little brass label at its foot to say what it is; open to look at, in the treasure house where the
  // guild shows what it has
  treasurestand: (v) => { const k = v & 3, acc = ['blue', 'purple', 'gold', 'crimson'][(v >> 2) & 3], s = [box(.2, .3, 0, .8, .7, 1.4, 'oak'), box(.26, .34, 1.4, .74, .66, 11, 'oak'), box(.22, .3, 11, .78, .7, 12.4, 'oak')];
    s.push(obox([.5, .7, 9], [1, 0, 0], [0, .196, .981], [0, -.981, .196], .26*K, 3.4, .3, 'velvet', {noLine: true}), box(.22, .3, 12.4, .78, .7, 13, 'velvet', {noLine: true}), box(.4, .69, 3, .6, .72, 5, 'gold', {noLine: true}));      // the drape, the label
    if (k === 0) s.push(rod([.42, .5, 13], [.48, .52, 25.5], .8, 'steel'), box(.34, .46, 16.4, .6, .58, 17.6, acc), rod([.4, .5, 13], [.42, .5, 16.4], .6, 'leather', {noLine: true}), sph(.4, .5, 12.8, .9, acc, {noLine: true}), cone(.48, .52, .03, .005, 25.5, 27, 'steel', {noLine: true}));      // a blade stood on its pommel
    else if (k === 1) s.push(rod([.5, .5, 13], [.5, .5, 22], .5, 'oak'), sph(.5, .5, 18.6, 3.4, 'steel'), ell(.5, .58, 17.4, .1, .04, 2.2, acc, {noLine: true}), box(.44, .42, 20.4, .56, .56, 21, 'soot', {noLine: true}));      // a helm on its form
    else if (k === 2) s.push(ell(.5, .56, 20, .28, .05, 8, 'steel'), ell(.5, .61, 20, .17, .02, 5, acc, {noLine: true}), rod([.5, .42, 13], [.5, .5, 18], .5, 'oak', {noLine: true}));
    else s.push(box(.36, .38, 13, .64, .62, 14.6, 'velvetb'), sph(.5, .5, 15.6, 1.2, acc, {noLine: true}), ...[0, 1, 2, 3, 4, 5, 6].map(i => sph(.5 + Math.cos(i*.9)*.11, .48 + Math.sin(i*.9)*.08, 14.8, .4, 'gold', {noLine: true, noShadow: true})));
    return {w: 1, h: 1, solids: s}; },
  // raid spoils (1x1, v & 3 the heap's make-up, v >> 2 its furled banners 0 to 3): what the warband carried home and the
  // raiders left behind: a rival's strongbox forced open, sacks of their coin and plate, a dented helm and a stand of their
  // spears, and their banners taken down and furled on their poles, laid across the heap
  raidspoils: (v) => { const m = v & 3, nb = (v >> 2) & 3, s = [], h = (a, b) => hh(a, b, 940 + v), cloth = ['red', 'blue', 'green', 'purple'];
    s.push(ell(.34, .66, 0, .18, .14, 6.4, 'canvas'), cyl(.34, .66, .06, 5.8, 7.2, 'rope', {noLine: true}), ell(.62, .7, 0, .16, .13, 5.6, 'leather'), cyl(.62, .7, .05, 5, 6.4, 'rope', {noLine: true}));      // their sacks, tied off
    s.push(box(.48, .2, 0, .86, .46, 5.4, 'oak', {cut: [box(.52, .24, 1.4, .82, .42, 7, 'oak')]}), box(.46, .18, 2.4, .88, .48, 3.2, 'iron', {noLine: true}), obox([.67, .16, 7.4], [1, 0, 0], [0, .243, .97], [0, -.97, .243], .19*K, 2.4, .6, 'oak'));      // a strongbox forced, its lid wrenched back
    for (let k = 0; k < 3; k++) s.push(ell(.56 + h(k, 1)*.26, .26 + h(k, 2)*.14, 1.6, .04, .035, .4, 'gold', {noLine: true, noShadow: true}));
    if (m & 1) s.push(sph(.24, .3, 2.2, 2.2, 'steel'), box(.18, .34, 1.6, .3, .38, 2.6, 'soot', {noLine: true}), ell(.27, .27, 3.4, .05, .03, .8, 'steel', {noLine: true}));      // a dented helm
    else s.push(ell(.24, .3, .6, .16, .1, 1.2, 'steel'), ell(.24, .3, 1.6, .1, .06, .8, 'iron', {noLine: true}));      // a breastplate laid down
    if (m & 2) for (let k = 0; k < 3; k++){ const x = .12 + k*.05; s.push(rod([x, .12, 0], [x + .02, .16, 26 - k*2], .4, 'oak', {noLine: true}), cone(x + .02, .16, .025, .002, 26 - k*2, 29 - k*2, 'steel', {noLine: true})); }      // a stand of their spears against the wall
    for (let k = 0; k < nb; k++){ const y = .38 + k*.16, z = 6.2 + k*1.6, c = cloth[(k + m) % 4]; s.push(rod([.06, y, z], [.94, y + .06, z + .8], .5, 'oak', {noLine: true}), rod([.2, y + .01, z + .4], [.78, y + .05, z + 1], 1.5, c), sph(.06, y, z, .6, 'gold', {noLine: true})); }      // banners furled on their poles
    return {w: 1, h: 1, solids: s}; },
  // the treasure room as a grand vault (iq-m5-342, the user's 13A; view/vaultdress.js). Gold bars (1x1, v & 7 its courses 1
  // to 5, v & 8 a second, shorter stack beside it): ingots cast in the guild's mould, each a tapered bar with its stamp,
  // laid three to a course and turned crosswise course by course on a low iron-shod skid, a brass tally plate at its foot
  ingotstack: (v) => { const n = Math.max(1, Math.min(5, v & 7)), two = v & 8, s = [box(.12, .16, 0, .88, .84, 1.2, 'oak'), box(.1, .14, 0, .9, .18, 1.4, 'iron', {noLine: true}), box(.1, .82, 0, .9, .86, 1.4, 'iron', {noLine: true})];
    const bar = (x0, y0, z0, along) => { const L = .26, Wd = .085, H = 1.7;
      if (along){ s.push(box(x0, y0, z0, x0 + L, y0 + Wd, z0 + H, 'gold'), box(x0 + .025, y0 + .012, z0 + H, x0 + L - .025, y0 + Wd - .012, z0 + H + .55, 'gold', {noLine: true}), box(x0 + .11, y0 + .03, z0 + H + .55, x0 + .15, y0 + .055, z0 + H + .7, 'copper', {noLine: true, noShadow: true})); }
      else { s.push(box(x0, y0, z0, x0 + Wd, y0 + L, z0 + H, 'gold'), box(x0 + .012, y0 + .025, z0 + H, x0 + Wd - .012, y0 + L - .025, z0 + H + .55, 'gold', {noLine: true}), box(x0 + .03, y0 + .11, z0 + H + .55, x0 + .055, y0 + .15, z0 + H + .7, 'copper', {noLine: true, noShadow: true})); } };
    const stack = (ox, oy, m) => { for (let c = 0; c < m; c++){ const z = 1.2 + c*2.25, along = c % 2 === 0;
      for (let k = 0; k < 3; k++){ if (along) bar(ox, oy + k*.1, z, true); else bar(ox + k*.1, oy, z, false); } } };
    stack(two ? .16 : .3, two ? .22 : .32, n); if (two) stack(.56, .5, Math.max(1, n - 2));
    s.push(box(.42, .84, 1.6, .58, .87, 3.4, 'copper', {noLine: true}));      // the tally plate on the skid's front
    return {w: 1, h: 1, solids: s}; },
  // the coffers' rack (1x1, v & 3 its shelves filled 0 to 3, v & 4 gilt): an iron-framed rack of three oak shelves against
  // the wall, bags of coin tied and sealed on them, gold bars between, a heavier shelf the fuller the coffers
  goldrack: (v) => { const n = v & 3, band = v & 4 ? 'gold' : 'iron', s = [], h = (a, b) => hh(a, b, 960 + v);
    for (const [x, y] of [[.12, .16], [.88, .16], [.12, .5], [.88, .5]]) s.push(box(x - .025, y - .02, 0, x + .025, y + .02, 26, band, {noLine: y > .2}));      // the uprights
    for (let k = 0; k < 3; k++){ const z = 2 + k*8; s.push(box(.1, .14, z, .9, .52, z + 1.2, 'oak'), box(.1, .5, z - .4, .9, .53, z + 1.2, band, {noLine: true}));      // a shelf and its iron lip
      if (k >= n) { if (k === n) s.push(ell(.3 + h(k, 1)*.4, .34, z + 1.6, .05, .04, .5, 'gold', {noLine: true, noShadow: true})); continue; }
      for (let b = 0; b < 3; b++){ const x = .24 + b*.26, w = .09 + h(k, b)*.02; s.push(ell(x, .32, z + 1.2 + 2.2, w, w*.9, 2.4, b % 2 ? 'leather' : 'canvas'), cyl(x, .32, .03, z + 4.6, z + 5.6, 'rope', {noLine: true}), sph(x + .05, .41, z + 3.2, .4, 'red', {noLine: true, noShadow: true})); }      // the bags, tied and sealed
      s.push(box(.37, .18, z + 1.2, .5, .26, z + 2.6, 'gold'), box(.4, .2, z + 2.6, .47, .25, z + 3.2, 'gold', {noLine: true})); }      // a bar between them
    s.push(box(.08, .12, 26, .92, .56, 27.2, band));      // the rack's head
    return {w: 1, h: 1, solids: s}; },
  // the best blade on show (1x1, v & 3 its rarity, v & 4 a second weapon crossed behind it): a carved oak rack on a stone
  // step, the piece laid across its gilt hooks under a little canopy, its grip wrapped, its pommel and guard in the
  // rarity's colour; behind it a spear or a second sword crossed
  vaultrack: (v) => { const acc = ['blue', 'purple', 'gold', 'crimson'][v & 3], s = [box(.1, .2, 0, .9, .7, 2, 'stone'), box(.08, .18, 2, .92, .72, 2.8, 'pale', {noLine: true})];
    for (const x of [.16, .84]) s.push(box(x - .05, .24, 2.8, x + .05, .36, 27, 'oak'), sph(x, .3, 27.6, .9, 'gold', {noLine: true}));      // the posts and their finials
    s.push(box(.12, .22, 25, .88, .38, 27, 'oak'), box(.12, .22, 27, .88, .38, 27.6, acc, {noLine: true}));      // the canopy's beam, its cloth edge
    for (const z of [12, 17]) for (const x of [.24, .76]) s.push(box(x - .02, .36, z - 1, x + .02, .44, z + .4, 'gold', {noLine: true}));      // the gilt hooks
    if (v & 4) s.push(rod([.18, .28, 4], [.82, .3, 24], .45, 'oak', {noLine: true}), cone(.82, .3, .03, .004, 24, 27, 'steel', {noLine: true}));      // a spear crossed behind
    s.push(rod([.14, .42, 17], [.8, .42, 17], .7, 'steel'), cone(.8, .42, .035, .004, 16.5, 17.5, 'steel', {noLine: true}), box(.2, .36, 15, .26, .48, 19, acc), rod([.08, .42, 17], [.2, .42, 17], .6, 'leather', {noLine: true}), sph(.07, .42, 17, .8, acc, {noLine: true}));      // the sword on its hooks: blade, guard, grip, pommel
    s.push(rod([.22, .42, 12], [.78, .42, 12], .5, 'oak', {noLine: true}), box(.7, .38, 10.6, .8, .46, 13.4, 'steel'));      // a hand axe on the lower hooks
    s.push(box(.4, .7, .6, .6, .73, 1.6, 'copper', {noLine: true}));      // its label on the step
    return {w: 1, h: 1, solids: s}; },
  // the best harness on show (1x1, v & 3 its rarity): a full suit on its dummy on a stone step: greaves, the breastplate
  // with its tabard in the rarity's colour, pauldrons, the helm with its crest, a shield hung at its side
  vaultarmour: (v) => { const acc = ['blue', 'purple', 'gold', 'crimson'][v & 3], s = [box(.18, .22, 0, .82, .78, 2, 'stone'), box(.16, .2, 2, .84, .8, 2.8, 'pale', {noLine: true})];
    for (const x of [.42, .58]) s.push(cyl(x, .5, .055, 2.8, 12, 'steel'), cyl(x, .52, .062, 7, 9, 'steel', {noLine: true}));      // the greaves, the knees
    s.push(ell(.5, .5, 12.6, .15, .11, 2.2, 'steel'), ell(.5, .5, 17, .17, .12, 5, 'steel'), ell(.5, .57, 15, .1, .04, 5.4, acc, {noLine: true}), box(.44, .6, 9.6, .56, .63, 14, acc, {noLine: true}));      // the tassets, the breastplate, its tabard
    for (const x of [.3, .7]) s.push(sph(x, .5, 20.6, 2.2, 'steel'), cyl(x, .5, .045, 13, 19.5, 'steel', {noLine: true}));      // the pauldrons, the arms
    s.push(sph(.5, .5, 24.4, 2.6, 'steel'), box(.44, .56, 23.6, .56, .6, 24.6, 'soot', {noLine: true}), ell(.5, .48, 27.6, .05, .14, 1.6, acc, {noLine: true}), sph(.5, .5, 22, .6, 'gold', {noLine: true, noShadow: true}));      // the helm, its visor slit, its crest, a gorget stud
    s.push(ell(.8, .56, 14, .03, .14, 4.4, 'oak'), ell(.81, .56, 14, .02, .09, 3, acc, {noLine: true}), sph(.82, .56, 14, .5, 'gold', {noLine: true}));      // the shield hung at its side
    s.push(box(.42, .78, .6, .58, .81, 1.6, 'copper', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a jewel under glass (1x1, v & 3 its rarity, v & 4 a ring rather than an amulet): a turned marble plinth, a velvet
  // cushion on its head, the piece on it, and over it a glass bell with a gilt knob; lit from below (view/world.js
  // lights it), a little brass label on its front
  vaultplinth: (v) => { const acc = ['blue', 'purple', 'gold', 'crimson'][v & 3], s = [];
    s.push(cyl(.5, .5, .24, 0, 1.6, 'marble'), cyl(.5, .5, .18, 1.6, 2.4, 'marble', {noLine: true}), cyl(.5, .5, .12, 2.4, 11, 'marble'), cyl(.5, .5, .13, 5, 5.6, 'gold', {noLine: true}), cyl(.5, .5, .2, 11, 12.4, 'marble'));      // base, shaft with its gilt ring, head
    s.push(box(.36, .36, 12.4, .64, .64, 13.6, v & 2 ? 'velvetb' : 'velvet'));      // the cushion
    if (v & 4) s.push(ell(.5, .5, 14.4, .06, .02, .9, 'gold'), sph(.5, .48, 15.4, .7, acc, {noLine: true}));      // a ring, its stone up
    else s.push(...[0, 1, 2, 3, 4, 5, 6].map(i => sph(.5 + Math.cos(i*.9)*.1, .5 + Math.sin(i*.9)*.07, 13.9, .35, 'gold', {noLine: true, noShadow: true})), sph(.5, .55, 14.2, 1.1, acc, {noLine: true}));      // an amulet's chain coiled round its stone
    s.push(ell(.5, .5, 13.4, .17, .17, 6, 'glass', {noLine: true, noShadow: true}), sph(.5, .5, 19.6, .5, 'gold', {noLine: true}));      // the glass bell, its knob
    s.push(box(.44, .62, 8, .56, .64, 9.4, 'copper', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // the great vault door (1x1, against the wall beside the iron door it stands open from; v & 1 gilt): a round door of
  // plate as tall as two men, swung back on its hinge post, its rim of bolt-heads, the locking bars run out of its edge,
  // the wheel at its middle and the guild's boss over the wheel
  vaultdoor: (v) => { const rim = v & 1 ? 'gold' : 'steel', s = [box(.1, .14, 0, .9, .3, 1, 'stone')];
    s.push(rod([.5, .2, 1], [.5, .2, 44], 1.6, 'iron'));      // the hinge post
    s.push(ell(.5, .3, 23, .36, .05, 21, 'iron'), ell(.5, .33, 23, .3, .03, 17.5, 'dark', {noLine: true}));      // the door's plate and its face
    for (let k = 0; k < 16; k++){ const a = k/16*Math.PI*2; s.push(sph(.5 + Math.cos(a)*.33, .35, 23 + Math.sin(a)*19.5, .7, rim, {noLine: true, noShadow: true})); }      // the bolt-heads round its rim
    for (const a of [0, Math.PI/2, Math.PI, Math.PI*1.5]){ const x = .5 + Math.cos(a)*.37, z = 23 + Math.sin(a)*21.6; s.push(box(x - .035, .27, z - 1.4, x + .035, .33, z + 1.4, 'steel')); }      // the locking bars run out of its edge
    s.push(ell(.5, .36, 23, .14, .02, 8, rim, {noLine: true}));      // the wheel's rim
    for (let k = 0; k < 6; k++){ const a = k/6*Math.PI; s.push(rod([.5 - Math.cos(a)*.13, .37, 23 - Math.sin(a)*7.6], [.5 + Math.cos(a)*.13, .37, 23 + Math.sin(a)*7.6], .4, rim, {noLine: true, noShadow: true})); }      // its spokes
    s.push(sph(.5, .38, 23, 1.6, 'gold'), sph(.5, .4, 23.4, .6, 'red', {noLine: true, noShadow: true}));      // the boss, its red stone
    return {w: 1, h: 1, solids: s}; },
  // the phoenix's pyre-nest (2x2; iq-m5-350, the map's ash nest at the ground's own scale): charred trunks laid in a ring
  // and leaning in, black on their lit faces, a bed of warm ash in their hollow with embers breathing in it and a burnt
  // flight feather standing up from the heart, its tip alight, a thread of smoke going up
  pyrenest: (v) => { const s = [ell(1, 1, 0, .98, .9, .7, 'ash', {noShadow: true, noLine: true})], h = (a, b) => hh(a, b, 820 + v);
    for (let k = 0; k < 9; k++){ const a = k/9*6.283 + h(k, 1)*.3, a2 = a + 1.2 + h(k, 2)*.4, r0 = .78, r1 = .4;
      s.push(rod([1 + Math.cos(a)*r0, 1 + Math.sin(a)*r0*.92, 1.5], [1 + Math.cos(a2)*r1, 1 + Math.sin(a2)*r1*.92, 6 + h(k, 3)*4], 2.4 + h(k, 4), k % 3 ? 'char' : 'soot'));
      if (h(k, 5) < .5) s.push(sph(1 + Math.cos(a2)*r1, 1 + Math.sin(a2)*r1*.92, 6.5 + h(k, 3)*4, .9, 'ember', {noLine: true, noShadow: true})); }      // a trunk's end still glowing
    s.push(ell(1, 1, .6, .44, .38, 2.2, 'ash', {noLine: true}));      // the bed of ash in the hollow
    for (let k = 0; k < 6; k++) s.push(sph(.8 + h(k, 6)*.4, .8 + h(k, 7)*.4, 2.6, .7 + h(k, 8)*.5, 'ember', {noLine: true, noShadow: true}));      // embers breathing in it
    s.push(rod([1, .98, 2.4], [1.06, .92, 12], .5, 'gold', {noLine: true}), ell(1.07, .92, 11, .05, .04, 4, 'red', {noLine: true}), cone(1.08, .92, .04, .01, 14, 17.5, 'fire', {noLine: true, noShadow: true}));      // the feather at the heart
    return {w: 2, h: 2, solids: s, chim: [[1, 1, 4, 1]]}; },
  // a scorched perch (1x1): a dead tree burnt to a black snag, its last bough a perch, claw-gouges on the bough with the
  // wood still red in them, ash drifted at its foot
  scorchperch: (v) => { const s = [ell(.5, .5, 0, .4, .36, .6, 'ash', {noShadow: true, noLine: true})], h = (a, b) => hh(a, b, 830 + v);
    s.push(cone(.5, .5, .14, .08, 0, 30, 'char'), rod([.5, .5, 22], [.86, .44, 30], 1.6, 'char'), rod([.5, .5, 14], [.2, .62, 20], 1.2, 'soot', {noLine: true}));      // the snag and its boughs
    for (let k = 0; k < 4; k++) s.push(box(.72 + k*.03, .43, 27 + k*.6, .75 + k*.03, .47, 27.6 + k*.6, 'ember', {noLine: true, noShadow: true}));      // claw-gouges
    s.push(cone(.5, .5, .09, .02, 30, 33, 'soot', {noLine: true}), sph(.5 + h(1, 1)*.1, .5, 31, .7, 'ember', {noLine: true, noShadow: true}));
    return {w: 1, h: 1, solids: s}; },
  // a fallen feather of the phoenix (1x1): one long flight feather on the ground, gold at the quill reddening to its tip,
  // the tip still burning, a scorch fanned out from it on the earth
  burnfeather: (v) => { const s = [ell(.5, .5, 0, .34, .2, .3, 'soot', {noShadow: true, noLine: true})], a = (v % 4)*.8;
    const c = Math.cos(a), sn = Math.sin(a), P = t => [.5 + c*(t - .5)*.8, .5 + sn*(t - .5)*.5, .6 + Math.sin(t*3)*.4];
    s.push(rod(P(0), P(.45), .6, 'gold', {noLine: true}), rod(P(.45), P(.9), .9, 'red', {noLine: true}), cone(P(.95)[0], P(.95)[1], .05, .01, .6, 4, 'fire', {noLine: true, noShadow: true}));
    return {w: 1, h: 1, solids: s}; },
  // what the fire left (2x1): a knight and his horse burned where they stood, the horse's ribs black, a scorched shield
  // and a helm run out of shape, ash round them in a fan away from where the fire came from
  charbones: (v) => { const s = [ell(1, .55, 0, .95, .42, .6, 'ash', {noShadow: true, noLine: true})];
    s.push(rod([.3, .5, 4], [1.5, .48, 4.4], 1.2, 'char'), ell(1.7, .45, 3.6, .22, .1, 2.2, 'char'), sph(1.86, .44, 3.4, .5, 'soot', {noLine: true}));      // the horse's spine and skull
    for (let k = 0; k < 7; k++){ const x = .45 + k*.14; s.push(rod([x, .5, 4.2], [x + .02, .74, 8 - k*.35], .6, 'char', {noLine: true}), rod([x + .02, .74, 8 - k*.35], [x + .03, .82, 1], .5, k % 2 ? 'soot' : 'char', {noLine: true})); }
    s.push(ell(.5, .2, 1.4, .22, .06, 2.4, 'soot'), ell(.5, .2, 1.6, .07, .03, .8, 'rust', {noLine: true}), sph(1.25, .22, 1.8, 1.9, 'iron'), ell(1.25, .22, .8, .16, .12, .6, 'iron', {noLine: true}));      // the shield, the melted helm
    for (const x of [.2, .9, 1.5]) s.push(rod([x, .82, .5], [x + .2, .9, .5], .7, 'bone', {noLine: true}));
    return {w: 2, h: 1, solids: s}; },
  // a fern (1x1): fronds arching out from a crown, chest-high in the Deepweald's shade
  fern: (v) => { const s = []; const n = 8 + (v & 3);
    for (let k = 0; k < n; k++){ const a = k/n*Math.PI*2 + v*.4, L = .34 + (k % 3)*.05, x = .5 + Math.cos(a)*L, y = .5 + Math.sin(a)*L*.8;
      s.push(rod([.5, .5, 1], [.5 + Math.cos(a)*L*.55, .5 + Math.sin(a)*L*.44, 14 + (k % 2)*3], .7, 'leaf', {noLine: true}), rod([.5 + Math.cos(a)*L*.55, .5 + Math.sin(a)*L*.44, 14 + (k % 2)*3], [x, y, 5], .6, 'leaf', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // a foxglove (1x1): two or three spikes of purple bells over a rosette of leaves
  foxglove: (v) => { const s = [ell(.5, .5, 1.4, .26, .22, 2, 'leaf', {noLine: true})];
    for (const [x, y, H] of [[.5, .5, 17], [.36, .58, 13], [.62, .4, 15]].slice(0, 2 + (v & 1))){ s.push(rod([x, y, 1], [x, y, H], .45, 'leaf', {noLine: true}));
      for (let k = 0; k < 5; k++) s.push(ell(x + .03, y + .02, H - 1.6 - k*2.2, .045, .04, 1.2, 'foxbell', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // buttress roots (2x2) of a giant out of sight: roots arching out of the leaf litter, mossy on top
  buttress: (v) => { const s = [ell(.3, .3, 0, .6, .6, 8, 'earth', {noLine: true})];
    for (let k = 0; k < 4; k++){ const a = .15 + k*.42 + v*.2, ux = Math.cos(a), uy = Math.sin(a), L = 1.5 + (k % 2)*.2;      // a root's slab out of the corner, tapering as it goes, moss along its spine
      s.push(obox([.1 + ux*L*.4, .1 + uy*L*.4, 9], [ux, uy, -.18], [-uy, ux, 0], [.18*ux, .18*uy, 1], L*.42*K, 2.6, 9, 'bark'), obox([.1 + ux*L*.78, .1 + uy*L*.78, 3], [ux, uy, -.1], [-uy, ux, 0], [0, 0, 1], L*.22*K, 1.8, 3.4, 'bark'), rod([.1 + ux*.4, .1 + uy*.4, 18], [.1 + ux*L*.7, .1 + uy*L*.7, 6], 1.4, 'moss', {noLine: true})); }
    return {w: 2, h: 2, solids: s}; },
  // a nurse log (3x1): a fallen giant's trunk rotting into the floor, moss over it, bracket fungus down its side and
  // saplings rooted along its back
  nurselog: (v) => { const s = [rod([.1, .5, 6], [2.9, .5, 5], 6.4, 'bark'), ell(1.5, .5, 11, 1.3, .2, 2.4, 'moss', {noLine: true}), ell(.1, .5, 6, .06, .3, 6, 'livewood', {noLine: true})];
    for (const x of [.6, 1.3, 2.2]) s.push(ell(x, .78, 6, .14, .1, 1.6, 'fungus'));
    for (const [x, H] of [[.9, 22], [1.9, 16]]) s.push(cyl(x, .5, .025, 11, H, 'bark', {noLine: true}), ell(x, .5, H, .14, .14, 4, 'wealdleaf'));
    return {w: 3, h: 1, solids: s}; },
  // a waterfall (3x2): a rock step with the falls pouring off its lip in a sheet, white where it breaks, into a pool
  waterfall: (v) => { const s = [];
    // the rock step: crag masses either side of the falls' notch, ledged and mossy on top
    for (const [x0, x1, z] of [[0, .95, 92], [2.05, 3, 86]]){ s.push(box(x0, 0, 0, x1, .9, z - 10, 'crag')); for (let k = 0; k < 3; k++){ const x = x0 + (x1 - x0)*(k + .5)/3; s.push(ell(x, .45, z - 10, (x1 - x0)/3*.75, .44, 10 + (k % 2)*3, 'crag')); } s.push(ell((x0 + x1)/2, .4, z, (x1 - x0)*.45, .36, 3, 'moss', {noLine: true})); }
    s.push(box(.95, 0, 0, 2.05, .7, 80, 'crag'), ell(1.5, .4, 80, .56, .3, 4, 'crag'));
    // the falls: a sheet of water over the lip, broken white down its length, spray and the pool at its foot
    s.push(box(.92, .7, 2, 2.08, .84, 82, 'water', {noShadow: true, dots: ['snow', .35]}), box(1.05, .82, 4, 1.95, .9, 78, 'snow', {noLine: true, noShadow: true, dots: ['water', .55]}));
    s.push(ell(1.5, 1.4, 0, 1.3, .56, 1.6, 'water', {noShadow: true, noLine: true}), ell(1.5, 1.05, 3, .7, .24, 4, 'snow', {noLine: true, noShadow: true}));
    for (const [x, y] of [[.3, 1.3], [2.7, 1.25], [.6, 1.8]]) s.push(ell(x, y, 3, .28, .24, 4, 'rstone2'));
    return {w: 3, h: 2, solids: s}; },
  // a storm hut (2x2): a refuge of mortared stone below the high passes, a stone-slab roof weighted with rocks against
  // the wind, a low iron-bound door, a chimney and a stack of firewood under the eave; snow on the roof (look 1)
  stormhut: (v) => { const s = [];
    s.push(box(.12, .12, 0, 1.88, 1.88, 30, 'rstone', {cut: [box(.76, 1.6, 0, 1.24, 2, 26, 'rstone')]}), box(.78, 1.84, 0, 1.22, 1.86, 25, 'oak'), box(.78, 1.86, 9, 1.22, 1.87, 10.4, 'iron', {noLine: true}), box(.78, 1.86, 18, 1.22, 1.87, 19.4, 'iron', {noLine: true}));
    s.push(gable(0, .02, 2, 1.98, 30, 46, 'x', 'slate'));
    for (const [x, y] of [[.5, .7], [1.4, .6], [.9, 1.3], [1.5, 1.4]]) s.push(sph(x, y, 40 + (y < 1 ? -2 : -2), 2.2, 'rstone3'));
    s.push(box(1.42, .34, 30, 1.7, .62, 54, 'rstone2'), box(1.38, .3, 54, 1.74, .66, 56, 'rstone3'));
    s.push(box(.18, 1.9, 0, .62, 2, 14, 'oak', {noLine: true}));
    if (v & 1) s.push(gable(.02, .06, 1.98, 1.94, 41, 47, 'x', 'snow'));
    return {w: 2, h: 2, solids: s, chim: [[1.56, .48, 56]], dims: {door: 25}}; },
  // a shieling (2x2): a shepherd's summer hut of drystone, turf-roofed, a sheep pen of stone against its side
  shieling: (v) => { const s = [];
    s.push(box(.2, .2, 0, 1.5, 1.6, 24, 'rstone2', {cut: [box(.6, 1.3, 0, 1, 1.8, 24, 'rstone2')]}), box(.62, 1.56, 0, .98, 1.58, 23, 'grey'));
    s.push(gable(.12, .12, 1.58, 1.68, 24, 40, 'x', 'turf'), ell(.8, .9, 37, .3, .3, 3, 'grass', {noLine: true}));
    for (let k = 0; k < 5; k++) s.push(box(1.56, .2 + k*.34, 0, 1.94, .5 + k*.34, 9 - (k % 2), k % 2 ? 'rstone' : 'rstone3'));      // the pen's wall
    s.push(box(.24, .24, 24, .36, .36, 30, 'rstone3'));
    return {w: 2, h: 2, solids: s, chim: [[.3, .3, 30]], dims: {door: 23}}; },
  // a rope bridge (3x1, along x): a sagging deck of planks on two rope stringers, hand ropes at the waist on posts sunk
  // at each end with their stays, slats missing here and there
  ropebridge: (v) => { const s = [], sag = z => (x) => z - 5*Math.sin(Math.PI*x/3);
    for (const x of [.08, 2.92]) for (const y of [.18, .82]) s.push(cyl(x, y, .07, 0, 24, 'oak'), rod([x, y, 22], [x + (x < 1 ? -.1 : .1), y, 0], .4, 'rope', {noLine: true}));
    const N = 14; for (let k = 0; k < N; k++){ const x = .14 + k*(2.72/N), z = sag(6)(x); if (k === 5 && (v & 1)) continue; s.push(box(x, .24, z - 1.1, x + .15, .76, z, k % 3 ? 'wood' : 'grey', {noLine: true})); }
    for (const y of [.24, .76]) for (let k = 0; k < 6; k++){ const xa = .08 + k*.47, xb = xa + .47; s.push(rod([xa, y, sag(5.4)(xa)], [xb, y, sag(5.4)(xb)], .55, 'rope', {noLine: true})); }
    for (const y of [.18, .82]) for (let k = 0; k < 6; k++){ const xa = .08 + k*.47, xb = xa + .47; s.push(rod([xa, y, sag(20)(xa) + 2], [xb, y, sag(20)(xb) + 2], .5, 'rope', {noLine: true})); }
    for (let k = 1; k < 6; k++){ const x = .08 + k*.47; for (const y of [.2, .8]) s.push(rod([x, y, sag(20)(x) + 2], [x, y + (y < .5 ? .04 : -.04), sag(6)(x)], .25, 'rope', {noLine: true})); }
    return {w: 3, h: 1, solids: s}; },
  // a chained cliff path (1x1): a narrow ledge on the rock with iron pins driven in and a chain slung between them at the
  // hip, the rock face rising behind (its back to the wall, +y the way off the edge)
  chainpath: (v) => { const s = [box(0, 0, 0, 1, .42, 34, 'granite'), box(0, .42, 0, 1, .9, 4, 'rstone3'), ell(.5, .2, 34, .5, .2, 2, 'lichen', {noLine: true})];
    for (const x of [.08, .92]) s.push(rod([x, .36, 16], [x, .54, 14], 1.2, 'iron'), sph(x, .54, 14, 1.4, 'iron'));
    for (let k = 0; k < 6; k++){ const xa = .08 + k*.14, xb = xa + .14, za = 15 - 3*Math.sin(Math.PI*(xa - .08)/.84), zb = 15 - 3*Math.sin(Math.PI*(xb - .08)/.84); s.push(rod([xa, .5, za], [xb, .5, zb], .9, 'iron', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // a pillar of the Mattock Kings' halls (2x2): dressed granite on a stepped plinth, banded with carved knotwork, a
  // flared capital under the rock; look 1 cracked, a block fallen from it
  minepillar: (v) => { const s = [prismN(1, 1, .98, 0, 6, 'granite', 8), prismN(1, 1, .86, 6, 12, 'granite', 8), prismN(1, 1, .66, 12, 128, 'granite', 8, v & 1 ? {cut: [box(1.3, 1.3, 70, 2, 2, 92, 'granite')]} : null)];
    for (const z of [30, 62, 94]) s.push(prismN(1, 1, .7, z, z + 4, 'carved', 8));
    s.push(prismN(1, 1, .82, 128, 136, 'granite', 8), prismN(1, 1, .98, 136, 144, 'granite', 8));
    if (v & 1) s.push(box(1.5, 1.4, 0, 1.9, 1.8, 7, 'granite'));
    return {w: 2, h: 2, solids: s}; },
  // a lamp niche (1x1): a block of the wall's dressed stone with an arched recess, a skyiron lamp burning in it (look 1
  // cold and dark, as the deep is before the Company relights it); its back to the wall
  lampniche: (v) => { const lit = !(v & 1), s = [box(.1, 0, 0, .9, .5, 32, 'granite', {cut: [box(.3, .26, 10, .7, .6, 26, 'granite'), cyl(.5, .5, .2, 24, 30, 'granite')]}), box(.06, 0, 30, .94, .54, 33, 'carved')];
    s.push(cyl(.5, .38, .1, 10, 12, 'skyiron'), cone(.5, .38, .08, .04, 12, 17, 'skyiron'), box(.46, .34, 17, .54, .42, 22, lit ? 'glassamber' : 'skyiron', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // an ore boat (3x1, along x): a flat iron-bound barge of the flooded workings, heaped with ore, a pole stowed along it
  oreboat: (v) => { const s = [], T = 10, inner = box(.24, .2, 2, 2.76, .8, 40, 'oak');
    s.push(box(.12, .1, 0, 2.88, .9, T, 'oak', {cut: [inner]}), box(.11, .09, 0, 2.89, .91, 2, 'soot', {noLine: true, cut: [box(.2, .18, -1, 2.8, .82, 40, 'soot')]}));
    for (const x of [.4, 1.5, 2.6]) s.push(box(x - .04, .08, 0, x + .04, .92, T + .5, 'skyiron', {noLine: true}));
    for (let k = 0; k < 9; k++){ const x = .5 + (k % 5)*.5, y = .38 + Math.floor(k/5)*.24; s.push(sph(x, y, T - 1 + (k % 3), 3.2, k % 3 ? 'slag' : 'skyiron')); }
    if (v & 1) s.push(rod([.2, .3, T + 3], [2.8, .4, T + 3], .5, 'wood', {noLine: true}));
    return {w: 3, h: 1, solids: s}; },
  // a water-wheel bellows (3x2): an undershot wheel turning in its race (+y side), its shaft into a timber frame where
  // cams work two great leather bellows feeding the forge's tuyere
  bellows: (v) => { const s = [], wx = 1.5, wy = 1.62;
    s.push(box(.1, 1.36, 0, 2.9, 1.96, 3, 'rstone', {cut: [box(.3, 1.42, 1, 2.7, 1.9, 6, 'rstone')]}), box(.3, 1.42, 0, 2.7, 1.9, 1.6, 'water', {noShadow: true, noLine: true}));
    const cz = 34, r = 28; for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2, b = (k + 1)/12*Math.PI*2; s.push(rod([wx + Math.cos(a)*r/K, wy, cz + Math.sin(a)*r], [wx + Math.cos(b)*r/K, wy, cz + Math.sin(b)*r], 1.4, 'oak', {noLine: true}));
      s.push(rod([wx, wy, cz], [wx + Math.cos(a)*r/K, wy, cz + Math.sin(a)*r], .7, 'oak', {noLine: true}), obox([wx + Math.cos(a)*r/K, wy, cz + Math.sin(a)*r], [Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)], 3, .2*K, .5, 'wood', {noLine: true})); }
    s.push(rod([wx, wy, cz], [wx, .5, cz], 2.2, 'skyiron'));
    for (const [x, y] of [[.3, .2], [2.7, .2], [.3, 1.2], [2.7, 1.2]]) s.push(box(x - .07, y - .07, 0, x + .07, y + .07, 50, 'oak'));
    s.push(box(.2, .12, 50, 2.8, 1.28, 54, 'oak'));
    for (const x of [.8, 2.2]){ s.push(obox([x, .7, 26], [1, 0, 0], [0, 1, 0], [0, -.2, .98], .44*K, .36*K, 7, 'leather'), box(x - .46, .3, 18, x + .46, 1.1, 20, 'oak'), box(x - .46, .3, 32, x + .46, 1.1, 34, 'oak')); }
    s.push(rod([1.5, .3, 22], [1.5, -.1, 8], 2, 'skyiron'));
    return {w: 3, h: 2, solids: s}; },
  // a Wealdkin tree-hall (3x3): a hall of living timber raised on its platform among the giant trees, posts like trunks
  // with their roots, a carved rail round the deck, a stair up the front, a leaf-shingle roof with curled eaves and
  // coloured-glass lanterns at its corners
  treehall: (v) => { const s = [], P = 40, gl = GLASS[v % 3];
    for (const [x, y] of [[.3, .3], [2.7, .3], [.3, 2.7], [2.7, 2.7], [1.5, .3], [1.5, 2.7]]){ s.push(cone(x, y, .2, .14, 0, P, 'livewood'));
      for (let k = 0; k < 3; k++){ const a = k*2.1 + x; s.push(rod([x, y, 6], [x + Math.cos(a)*.34, y + Math.sin(a)*.34, 0], 1.6, 'livewood', {noLine: true})); } }
    s.push(box(.12, .12, P, 2.88, 2.88, P + 4, 'livewood'));
    for (const y of [.14, 2.86]) s.push(rod([.14, y, P + 13], [2.86, y, P + 13], 1, 'livewood', {noLine: true}));
    s.push(rod([.14, .14, P + 13], [.14, 2.86, P + 13], 1, 'livewood', {noLine: true}), rod([2.86, .14, P + 13], [2.86, 2.86, P + 13], 1, 'livewood', {noLine: true}));
    s.push(box(.5, .5, P + 4, 2.5, 2.5, P + 34, 'livewood', {cut: [box(1.25, 2.4, P + 4, 1.75, 2.7, P + 30, 'livewood')]}), box(1.27, 2.46, P + 4, 1.73, 2.48, P + 29, 'oak'));
    for (const z of [P + 10, P + 22]) s.push(box(.48, .48, z, 2.52, 2.52, z + 1.6, 'carved', {noLine: true}));
    s.push(gable(.2, .3, 2.8, 2.7, P + 34, P + 64, 'x', 'leafshingle'), gable(.12, .24, .32, 2.76, P + 31, P + 38, 'x', 'leafshingle', {noLine: true}), gable(2.68, .24, 2.88, 2.76, P + 31, P + 38, 'x', 'leafshingle', {noLine: true}));
    for (let k = 0; k < 9; k++){ const y = 2.9 - k*.12, z = P + 2 - k*4.4; if (z < 0) break; s.push(box(1.3, y + .3, Math.max(0, z - 4.4), 1.7, y + .42, z, 'livewood', {noLine: true})); }      // the stair down the front
    for (const [x, y] of [[.2, .2], [2.8, .2], [.2, 2.8], [2.8, 2.8]]) s.push(rod([x, y, P + 34], [x, y, P + 28], .4, 'iron', {noLine: true}), ell(x, y, P + 26, .07, .07, 3, gl, {noLine: true, noShadow: true}));
    return {w: 3, h: 3, solids: s, dims: {door: 26}}; },
  // a walkway (1x1, along x): a span of the rope walkways between the tree-halls: planks on a stringer at a man and a
  // half's height, hand ropes at the waist, a post at its end (look 1 a span with no post, laid between two that have)
  walkway: (v) => { const s = [], Z = 46;
    for (let k = 0; k < 5; k++){ const x = .02 + k*.2; s.push(box(x, .3, Z - 1.4, x + .18, .7, Z, k % 2 ? 'livewood' : 'wood', {noLine: true})); }
    for (const y of [.3, .7]) s.push(rod([0, y, Z - 2], [1, y, Z - 2], .9, 'livewood', {noLine: true}), rod([0, y - .02, Z + 14], [1, y - .02, Z + 13], .5, 'rope', {noLine: true}));
    if (!(v & 1)) for (const y of [.28, .72]) s.push(cyl(.06, y, .06, 0, Z + 16, 'livewood'), rod([.06, y, Z + 15], [.06, y + (y < .5 ? .02 : -.02), Z], .3, 'rope', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a lantern post (1x1): a carved post of living timber, a crook at its top hung with a lantern of coloured glass
  lanternpost: (v) => { const gl = GLASS[v % 3]; return {w: 1, h: 1, solids: [ell(.5, .5, 1, .14, .14, 2, 'carved'), cyl(.5, .5, .05, 0, 46, 'livewood'), rod([.5, .5, 44], [.72, .5, 48], .7, 'livewood', {noLine: true}),
    rod([.72, .5, 47], [.72, .5, 42], .25, 'iron', {noLine: true}), cone(.72, .5, .06, .02, 41.5, 43, 'skyiron'), ell(.72, .5, 38.5, .07, .07, 3.4, gl, {noLine: true, noShadow: true}), cone(.72, .5, .03, .06, 34, 35.6, 'skyiron')]}; }
});
/* the Brothers of the Bell's great bell-frame on Whitecrown's ridge (bellframe from look 8): two A-frames of squared
   timber braced and pinned to the rock, a heavy beam with the great bronze bell under it and its wheel for the rope;
   looks below 8 are the bellfoundry's frame as it always was */
{ const small = MODELS.bellframe; MODELS.bellframe = (v, sd) => { if (v < 8) return small(v, sd); const s = [], m = 'gold', Z = 60;
  for (const x of [.06, .94]){ s.push(rod([x, .08, 0], [x, .5, Z], 2.2, 'oak'), rod([x, .92, 0], [x, .5, Z], 2.2, 'oak'), rod([x, .25, 20], [x, .75, 20], 1.2, 'oak', {noLine: true}), box(x - .06, .02, 0, x + .06, .98, 3, 'granite')); }
  s.push(box(0, .42, Z - 2, 1, .58, Z + 4, 'oak'), box(.45, .45, Z - 8, .55, .55, Z - 2, 'iron'));
  s.push(cone(.5, .5, .4, .28, 22, 31, m), cone(.5, .5, .28, .22, 31, 43, m), sph(.5, .5, 43, 4.6, m), cyl(.5, .5, .42, 20.5, 23, m), ell(.5, .5, 21, .05, .05, 2.6, 'iron'));
  for (let k = 0; k < 8; k++){ const a = k/8*Math.PI*2; s.push(rod([.78, .5, Z + 1], [.78, .5 + Math.cos(a)*.2, Z + 1 + Math.sin(a)*4], .35, 'oak', {noLine: true})); }
  s.push(rod([.78, .7, Z + 1], [.9, .95, 0], .3, 'rope', {noLine: true}));
  if (v & 1) s.push(ell(.5, .5, Z + 5, .5, .1, 1.8, 'snow', {noLine: true}));
  return {w: 1, h: 1, solids: s}; }; }

/* ------------------------------------------------------------------ a dungeon room's standing dressing (iq-m5-209, the
   user's (12) of 11 Nov: "more standing furniture in dungeon rooms by the room's kind"; view/dundress.js). What a room of
   that kind gathers along its walls and has no sprite or model yet: an ossuary's shelves of bones, a bier with its
   shrouded dead, a forge's coal bin, a frost vault's rimed urns, a wreck's ribs, a coil of rope, a den's nest and a
   sewer's culvert with its grate. Built as drawn with their backs to -y and their fronts to +y (turned and lit again for
   the other walls by turnModel), measured against a person (src/world/rules.js SCALE). */
Object.assign(MAT, {
  bone: {r: R5('#fbf4e2', '#eadcbc', '#d2c09a', '#ac9876', '#7a6a52')}, slime: {r: R5('#b8c47a', '#96a85a', '#748a42', '#566a30', '#3a4a20'), tex: 'rough'},
  rime: {r: R5('#f8fcff', '#e0eef8', '#bcd6ea', '#8eb2d0', '#5e82a6'), tex: 'rough'}, coal: {r: R5('#6e6a72', '#55525a', '#403e46', '#2e2c34', '#1e1c24'), tex: 'rough'}});
const skull = (x, y, z, r, s) => { s.push(sph(x, y, z, r, 'bone'), ell(x, y + .03, z - r*.55, r*.75/K, r*.5/K, r*.42, 'bone', {noLine: true}),
  sph(x - .045, y + r/K*.86, z + .2, r*.3, 'soot', {noLine: true, noShadow: true}), sph(x + .045, y + r/K*.86, z + .2, r*.3, 'soot', {noLine: true, noShadow: true})); };
const longbone = (x0, y0, x1, y1, z, s) => s.push(rod([x0, y0, z], [x1, y1, z], .7, 'bone', {noLine: true}), sph(x0, y0, z, 1.1, 'bone', {noLine: true}), sph(x1, y1, z, 1.1, 'bone', {noLine: true}));
Object.assign(MODELS, {
  // an ossuary's shelves (1x1, its back to the wall): a stone frame of three shelves, skulls in a row on each with the long
  // bones stacked under them, ends out (as a charnel house keeps them); v odd a shelf fallen in, its bones on the floor
  boneshelf: (v) => { const s = [], y0 = .08, y1 = .44, broke = v & 1;
    s.push(box(.06, y0, 0, .94, y0 + .06, 34, 'dark'), box(.06, y0, 0, .14, y1, 34, 'stone'), box(.86, y0, 0, .94, y1, 34, 'stone'), box(.04, y0 - .02, 34, .96, y1 + .03, 36.5, 'stone'));
    [1.5, 12.5, 23.5].forEach((z, k) => { if (broke && k === 1) return; s.push(box(.14, y0, z - 1.5, .86, y1, z, 'stone'));
      for (let i = 0; i < 4; i++) longbone(.2, .2 + i*.05, .8, .2 + i*.05, z + 1 + (i & 1)*1.2, s);
      for (const x of [.27, .5, .73]) skull(x, .36, z + 5.6, 2.3, s); });
    if (broke){ longbone(.22, .62, .66, .74, 1, s); longbone(.4, .58, .78, .62, 1.6, s); skull(.34, .78, 2.2, 2.2, s); s.push(box(.18, y0 + .02, 11, .5, y1, 12.6, 'stone')); }
    return {w: 1, h: 1, solids: s}; },
  // a bier (2x1, along its wall: a grown man's length): a low stone plinth, a slab, the dead laid out under a shroud (the
  // head, the hands folded, the feet), a cold candle stub at the head and the foot
  /* a coffin on the floor of a crypt (the art pass of 11 Dec: it was a flat sprite in a room of 3D tombs): planks of oak
     narrowing to the foot, a lid of darker wood with an iron band at the head and foot; bit 0 the lid off, leant against
     it, the dark inside showing */
  coffin: (v) => { const s = [], m = v & 2 ? 'wood' : 'oak', lid = v & 2 ? 'oak' : 'wood',
      hex = (dx, dy, g, z0, z1, mt, o) => { const P = [[.1 - g, .34 - g], [.34, .26 - g], [.92 + g, .37 - g], [.92 + g, .63 + g], [.34, .74 + g], [.1 - g, .66 + g]].map(([x, y]) => [x + dx, y + dy]), pl = [];
        for (let i = 0; i < 6; i++){ const [ax, ay] = P[i], [bx, by] = P[(i + 1)%6]; let nx = by - ay, ny = ax - bx; const L = Math.hypot(nx, ny); nx /= L; ny /= L; if (nx*(.5 + dx - ax) + ny*(.5 + dy - ay) > 0){ nx = -nx; ny = -ny; } pl.push([nx, ny, 0, (nx*ax + ny*ay)*K]); }
        pl.push([0, 0, 1, z1], [0, 0, -1, -z0]); const xs = P.map(q => q[0]), ys = P.map(q => q[1]);
        return polyOf(pl, [Math.min(...xs), Math.min(...ys), z0, Math.max(...xs), Math.max(...ys), z1], mt, o); };
    s.push(hex(0, 0, 0, 0, 6, m));                                         // the shouldered six-sided coffin, wide at the shoulders, narrow at the foot
    if (v & 1){ s.push(hex(0, 0, -.04, 5.2, 6.05, 'soot', {noLine: true, noShadow: true}), hex(.08, .2, .015, 6, 7.4, lid)); }       // the lid slid aside: the dark inside shows at the head
    else { s.push(hex(0, 0, .015, 6, 7.6, lid)); s.push(box(.36, .485, 7.6, .74, .515, 8.1, 'iron', {noLine: true}), box(.46, .42, 7.6, .49, .58, 8.1, 'iron', {noLine: true})); }   // the lid and its iron cross
    return {w: 1, h: 1, solids: s}; },
  bier: (v) => { const s = [], m = v % 2 ? 'dark' : 'stone', sh = v % 3 === 2 ? 'canvas' : 'cream';
    s.push(box(.18, .22, 0, 1.82, .78, 3, m), box(.24, .27, 3, 1.76, .73, 9, m, {dots: ['moss', .05]}), box(.14, .2, 9, 1.86, .8, 11.4, m));
    s.push(ell(1.05, .5, 13, .62, .2, 3.4, sh), sph(.4, .5, 14.6, 3, sh), ell(1.02, .5, 16.2, .12, .11, 1.4, sh, {noLine: true}), ell(1.62, .44, 14.2, .06, .05, 1.8, sh, {noLine: true}), ell(1.62, .56, 14.2, .06, .05, 1.8, sh, {noLine: true}));
    for (const [x, y] of [[.2, .26], [1.8, .74]]) s.push(cyl(x, y, .07, 11.4, 12, 'cream', {noLine: true}), cyl(x, y, .04, 12, 16, 'cream', {noLine: true}));
    return {w: 2, h: 1, solids: s}; },
  // a coal bin against a forge's wall (1x1): three plank sides, the coal heaped in it and spilled at its mouth, a shovel
  coalbin: (v) => { const s = [], m = v % 2 ? 'char' : 'oak';
    s.push(box(.08, .1, 0, .92, .18, 13, m), box(.08, .18, 0, .16, .74, 11, m), box(.84, .18, 0, .92, .74, 11, m), box(.16, .18, 0, .84, .72, 1.2, m, {noLine: true}));
    for (const z of [3, 8]) s.push(box(.07, .09, z, .93, .19, z + 1.1, 'iron', {noLine: true}));
    s.push(ell(.5, .42, 4, .32, .26, 8.5, 'coal'), ell(.44, .66, .6, .26, .14, 2.2, 'coal', {noShadow: true}), ell(.66, .78, .3, .1, .07, 1.2, 'coal', {noShadow: true}));
    s.push(rod([.7, .62, 1.4], [.78, .3, 17], .6, 'oak'), obox([.68, .7, 1.2], [1, 0, 0], [0, .97, -.24], [0, .24, .97], 1.6, 2.2, .35, 'iron'));
    return {w: 1, h: 1, solids: s}; },
  // a frost vault's urns (1x1): a great urn of dark stone and a small one beside it, rimed white on their shoulders and
  // rims, ice at their feet; v odd the small one lies broken
  rimeurn: (v) => { const s = [], urn = (x, y, h, r) => { s.push(cone(x, y, r*.5, r*.8, 0, h*.22, 'dark', {dots: ['rime', .12]}), ell(x, y, h*.5, r, r, h*.32, 'dark', {dots: ['rime', .22]}), cone(x, y, r*.42, r*.36, h*.76, h*.9, 'dark'), cone(x, y, r*.4, r*.62, h*.9, h, 'dark'),
      ell(x, y, h*.66, r*.86, r*.86, h*.14, 'rime', {noLine: true}), cyl(x, y, r*.58, h - .6, h + .6, 'rime', {noLine: true})); };
    urn(.4, .38, 22, .22); if (v & 1){ s.push(obox([.72, .66, 3], [.8, .6, 0], [-.6, .8, 0], [0, 0, 1], 4.6, 3.2, 3, 'dark', {dots: ['rime', .3]}), ell(.58, .78, .6, .06, .05, 1.2, 'dark')); } else urn(.72, .66, 13, .14);
    s.push(ell(.52, .52, .2, .4, .34, .9, 'ice', {noShadow: true, noLine: true}), cone(.2, .56, .04, 0, 0, 4, 'ice', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a wreck's ribs (2x1, along its wall): the keel half sunk in the sand, the ribs of one side rising and curving in, a
  // few planks still nailed on, the far side broken off short; grey weathered timber
  hullribs: (v) => { const s = [], m = v % 2 ? 'grey' : 'oak';
    s.push(ell(1, .52, 0, .95, .32, 1.6, 'earth', {noShadow: true, noLine: true}), obox([1, .52, 1.2], [1, 0, 0], [0, 1, 0], [0, 0, 1], .92*K, .06*K, 1.8, m), rod([1.88, .52, 1], [1.96, .48, 30], 1.8, m));
    for (let i = 0; i < 5; i++){ const x = .26 + i*.36, t = i === 4 ? .62 : 1 - (i % 2)*.14;
      s.push(rod([x, .52, 1.5], [x, .3, 11*t], 1.6, m), rod([x, .3, 11*t], [x, .22, 22*t], 1.5, m), rod([x, .22, 22*t], [x, .28, 30*t], 1.3, m), rod([x, .52, 1.5], [x, .68, 6 + (i % 2)*3], 1.4, m)); }
    s.push(box(.2, .27, 13, 1.4, .31, 16, m), box(.6, .21, 21, 1.1, .25, 23.6, m), rod([.3, .78, .6], [1.2, .86, .6], 1, 'rope', {noLine: true}));
    return {w: 2, h: 1, solids: s}; },
  // a coil of rope on the floor (1x1): three turns laid flat, one on another, its end trailing; a pulley block beside it
  ropecoil: (v) => { const s = [], x = .44, y = .46;
    [[.32, 0], [.3, 2], [.25, 4]].forEach(([r, z]) => s.push(cyl(x, y, r, z, z + 1.9, 'rope', {cut: [cyl(x, y, r - .085, z - 1, z + 4, 'rope')]})));
    s.push(rod([x + .2, y + .14, .9], [.86, .8, .7], .85, 'rope', {noLine: true}));
    if (!(v & 1)) s.push(box(.74, .18, 0, .88, .3, 4.6, 'oak'), cyl(.81, .24, .05, 1.4, 3.4, 'iron', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // a beast's nest in a den (1x1): a ring of sticks and old bones round a hollow of straw and fur, a gnawed skull at its lip
  /* (the user, 12 Dec: "why do dungeons have regular beds? if its monsters it should be something else than beds, or at
     least dirty nasty beds") where a monster sleeps (2x1, along x, the head at x = 0), by its kind (src/main.js lairLook):
     0 a heap of soiled straw with a hide thrown over it and gnawed bones about it (beasts, trolls, broods); 1 a pile of
     pelts (raiders, giants' hounds); 2 a nest of rotting kelp and rags in a puddle (the drowned, lurkers); 3 a nest of roots
     and moss sprouting toadstools (fey, sylvan, fungal, hags); 4 a filthy pallet on bricks, its straw tick stained, a chain
     and a candle stub by it (cultists, demons, the bound); 5 a rotted plank pallet under a grave-cloth, bones about it
     (the dead, gloom, constructs' keepers). Low and lumpy, nothing a person would call a bed */
  lairbed: (v) => { const look = v % 6, s = [], k = (v/6 | 0) % 4; let lie = 4;
    if (look === 0){      /* (447: the hide humped over it read as a beetle: a ring of trodden straw round a dark hollow, bones at its edge) */
      s.push(ell(1, .5, .6, .9, .46, 4.6, 'straw', {dots: ['soot', .04], cut: [ell(1, .5, 6, .66, .3, 5, 'straw')]}), ell(1, .5, 1.4, .56, .25, .9, 'mane', {noLine: true, noShadow: true}));
      for (let i = 0; i < 16; i++){ const a = i/16*Math.PI*2 + k*.2, x = 1 + Math.cos(a)*.78, y = .5 + Math.sin(a)*.38; s.push(rod([x, y, 3 + (i % 3)*.6], [x - Math.sin(a)*.22 + Math.cos(a)*.06, y + Math.cos(a)*.13 + Math.sin(a)*.04, 1.2 + (i % 2)*2], .7, i % 3 ? 'hay' : 'straw', {noLine: true})); }
      longbone(1.5, .96, 1.86, .84, .9, s); longbone(.12, .78, .4, .98, .9, s); skull(1.02, .97, 1.6, 2.6, s); lie = 5; }
    else if (look === 1){      /* (447: a brown log: now a beast's hide spread out, legs and all, on a bed of straw and paler furs) */
      s.push(ell(1, .5, .4, .92, .46, 1.8, 'straw', {noLine: true}), ell(.5, .5, 1.2, .38, .4, 1.8, 'dapple'));
      for (const [x, y] of [[.62, .1], [.62, .9], [1.46, .1], [1.46, .9]]) s.push(ell(x, y, 1.2, .13, .15, 1.2, 'bay'));
      s.push(ell(1.04, .5, 1.8, .6, .34, 1.8, 'bay'), ell(1.04, .5, 2.9, .46, .1, .9, 'mane', {noLine: true}), ell(1.74, .5, 2.2, .16, .15, 1.9, 'mane'), sph(1.66, .36, 3.6, .9, 'bay', {noLine: true}), sph(1.66, .64, 3.6, .9, 'bay', {noLine: true}));
      longbone(1.4, 1, 1.8, .9, .8, s); lie = 3.6; }
    else if (look === 2){ s.push(ell(1, .5, .2, .96, .46, .5, 'dwater', {noLine: true, noShadow: true}), ell(1, .5, 1, .8, .38, 2.2, 'kelp', {cut: [ell(1, .5, 3.2, .56, .24, 2)]}));
      for (let i = 0; i < 10; i++){ const a = i/10*Math.PI*2, r = .7 + (i % 3)*.06; s.push(rod([1 + Math.cos(a)*r, .5 + Math.sin(a)*r*.48, 2.2 + (i % 2)], [1 + Math.cos(a + .7)*(r - .1), .5 + Math.sin(a + .7)*(r - .1)*.48, .6], .9, i % 3 ? 'kelp' : 'grey', {noLine: true})); }
      s.push(ell(.9, .5, 1.6, .4, .2, .9, 'grey', {noLine: true}), ell(1.3, .44, 1.7, .22, .14, .8, 'slime', {noLine: true}), sph(1.75, .2, 1.2, 1.6, 'barnacle')); lie = 2.6; }
    else if (look === 3){ s.push(ell(1, .5, .6, .92, .44, 2.4, 'moss', {dots: ['lichen', .1]}), ell(1, .5, 2.4, .62, .28, 1, 'leaf', {noLine: true}));
      for (const [x0, y0, x1, y1] of [[.06, .2, .6, .02], [.1, .82, .7, .98], [1.3, .02, 1.94, .3], [1.4, .98, 1.96, .66]]) s.push(rod([x0, y0, 2.6], [x1, y1, .4], 1.3, 'bark'));
      for (const [x, y, h] of [[.24, .18, 5], [1.82, .84, 6.4], [1.64, .14, 4.4], [.32, .86, 4], [1.95, .58, 3.2]]){ s.push(cyl(x, y, .03, 0, h, 'cream', {noLine: true}), cyl(x, y, .045, h - 1, h, 'cream', {noLine: true}), cone(x, y, .15, .03, h - .6, h + 2.6, k % 2 ? 'red' : 'ochre', {dots: ['cream', .25]})); }
      lie = 3.2; }
    else if (look === 4){ for (const [x, y] of [[.12, .2], [.12, .8], [1.86, .2], [1.86, .8]]) s.push(box(x - .08, y - .07, 0, x + .08, y + .07, 1.8, 'brick'));
      s.push(box(.04, .12, 1.8, 1.94, .88, 2.8, 'wood', {dots: ['soot', .08]}), ell(1, .5, 3.8, .9, .36, 1.5, 'sackcloth', {dots: ['soot', .12]}), ell(1.2, .56, 4.7, .36, .2, .5, 'char', {noLine: true, noShadow: true}), ell(.24, .5, 5, .16, .26, 1.3, 'burlap'));
      s.push(rod([1.9, .9, .4], [2.08, .5, .3], .8, 'iron', {noLine: true}), cyl(2.08, .5, .07, 0, .9, 'iron', {noLine: true}), cyl(.06, .98, .05, 0, 2.2, 'cream', {noLine: true}), cyl(.06, .98, .08, 0, .6, 'soot', {noLine: true}));
      lie = 5.4; }
    else { s.push(box(.08, .16, 0, .66, .84, 2, 'wood', {dots: ['moss', .1]}), box(.7, .16, 0, 1.3, .84, 1.6, 'wood', {dots: ['moss', .1]}), obox([1.62, .5, 1.6], norm3([1, 0, .16]), [0, 1, 0], norm3([-.16, 0, 1]), .3*K, .34*K, 1, 'wood'));
      s.push(ell(.9, .5, 3, .74, .32, 1.6, 'grey', {dots: ['soot', .14]}), ell(.36, .5, 3.6, .12, .2, 1, 'grey', {noLine: true}));
      longbone(1.4, .9, 1.9, .98, .7, s); longbone(.1, .04, .4, .16, .7, s); skull(1.84, .16, 1.8, 2, s); lie = 4; }
    return {w: 2, h: 1, solids: s, dims: {long: 1.84*K, lie}}; },
  nest: (v) => { const s = []; s.push(cone(.5, .52, .32, .4, 0, 5, 'bark', {cut: [ell(.5, .52, 6.4, .29, .25, 4.4, 'bark')]}), ell(.5, .52, 2.2, .28, .24, 1.2, v % 2 ? 'mane' : 'straw', {noLine: true}));
    for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2 + (v % 3)*.3, r0 = .32 + (k % 3)*.03, r1 = .48 - (k % 2)*.05; s.push(rod([.5 + Math.cos(a)*r0, .52 + Math.sin(a)*r0*.9, 4 + (k % 3)], [.5 + Math.cos(a + .9)*r1, .52 + Math.sin(a + .9)*r1*.9, .8 + (k % 4)], .9, k % 3 ? 'bark' : 'straw')); }
    for (const [x, y] of [[.4, .5], [.58, .44], [.53, .62]]) s.push(ell(x, y, 3.8, .085, .085, 3.2, 'cream'));      // a clutch of pale eggs in it
    return {w: 1, h: 1, solids: s}; },
  // a culvert in a sewer's wall (1x1, its back to the wall): an arched outlet in dressed stone at the floor, iron bars
  // across it, a trickle of dark water out over a slimed lip into a puddle
  culvert: (v) => { const s = [], y0 = .06, y1 = .3;
    s.push(box(.06, y0, 0, .94, y1, 24, 'stone', {cut: [box(.24, 0, 0, .76, y1 + .1, 10, 'stone'), rod([.24, .5*y1, 10], [.76, .5*y1, 10], 6.6, 'stone', {cut: []})], dots: ['moss', .07]}));
    s.push(box(.04, y0, 24, .96, y1 + .04, 26.6, 'stone'), box(.24, y0, 0, .76, y0 + .04, 16, 'dark', {noLine: true}));
    for (const x of [.32, .44, .56, .68]) s.push(cyl(x, y1 - .04, .02, 0, 15.5, 'iron', {noLine: true}));
    s.push(box(.26, y1 - .06, 9, .74, y1 - .02, 10.2, 'iron', {noLine: true}), box(.2, y1, 0, .8, y1 + .12, 1.4, 'slime'), ell(.5, .58, .1, .3, .2, .5, 'dwater', {noShadow: true, noLine: true}), box(.44, y1 - .02, .4, .56, .52, 1, 'dwater', {noShadow: true, noLine: true}));
    return {w: 1, h: 1, solids: s}; }});

/* ------------------------------------------------------------------ the trades' goods on show (iq-m5-273)
   The user, 12 Nov: "places get displays like a blacksmith or armour shop would ... stuff on display. or in an apothecary
   have potions or scientific stuff". Each trade's room shows what it sells, read at a glance from the peek and when heroes
   are inside: the armourer's full harness on stands, a table with a helm and a breastplate, shelves of helms and
   gauntlets, polearms, hammers and axes racked, a barrel of swords; the smith's finished tools hung and racked and his
   pieces cooling on a bench, one still glowing; the apothecary's shelves of coloured bottles and jars, a still with its
   glass over a coal, the bench with its mortar, scale and skull; the jeweller's velvet trays under a propped glass lid;
   the tailor's bolts in their pigeonholes and garments on a rail; the baker's table of baskets; the trader's shelves of
   goods by kind. Each 1x1, built as drawn with its back to -y and its front to +y (turned and lit again for the west wall
   by turnModel), measured against a person (src/world/rules.js SCALE), placed by view/citymap.js enrich (DISPLAY). */
Object.assign(MAT, {
  copper: {r: R5('#f6c08a', '#e09260', '#bc6c40', '#8e4c2c', '#5e301c')},
  velvet: {r: R5('#c4506a', '#9a3450', '#74223c', '#52162a', '#340c1c')}, velvetb: {r: R5('#6a78c4', '#4a589e', '#343e7a', '#242a58', '#161a3a')},
  glass: {r: R5('#f2fbff', '#cfe8f4', '#a4cce2', '#78a4c4', '#4e7698')},
  pgreen: {r: R5('#c8f4a0', '#86d866', '#4ea844', '#2e7a34', '#1c5026')}, pred: {r: R5('#ffb0a8', '#f06a6a', '#c4384a', '#8e2238', '#5a1428')},
  pblue: {r: R5('#c0e4ff', '#7ab4f4', '#4a7ed6', '#3054a4', '#1e3470')}, pviolet: {r: R5('#e6c4ff', '#b888ee', '#8a5ac8', '#603c9a', '#3e2468')}, rootglow: {r: R5('#f4e4ff', '#d0a8ff', '#a070f0', '#7044c8', '#44208a'), glow: 1},
  pamber: {r: R5('#fff0b0', '#f6c860', '#d8962e', '#a46a1e', '#6c4412')}, hotiron: {r: R5('#fff0b0', '#ffc04a', '#f27a2a', '#c04418', '#7a2410'), glow: 1}});
const TABARD = ['red', 'blue', 'green', 'purple', 'ochre', 'crimson', 'navy', 'teal'];
const POTION = ['pgreen', 'pred', 'pblue', 'pviolet', 'pamber', 'pgreen', 'clay', 'pred', 'cream', 'pblue'];
/* a standing set of shelves (1x1, its back to the wall): two sides, a back, the boards at the heights given */
const shelves = (zs, m, s) => { const top = zs[zs.length - 1] + 1.4; s.push(box(.06, .06, 0, .94, .11, top, m), box(.06, .06, 0, .12, .44, top, m), box(.88, .06, 0, .94, .44, top, m));
  for (const z of zs) s.push(box(.06, .1, z, .94, .44, z + 1.4, m)); return top + 1.4; };
/* a bottle, flask or jar standing at (x, y, z), by its kind; the cork or lid on it */
const bottle = (x, y, z, k, m, s) => { const cork = (z1) => s.push(cyl(x, y, .02, z1, z1 + 1, 'leather', {noLine: true}));
  if (k === 0){ s.push(sph(x, y, z + 2.1, 2.1, m), cyl(x, y, .02, z + 4, z + 5.6, 'glass', {noLine: true})); cork(z + 5.6); }
  else if (k === 1){ s.push(cyl(x, y, .045, z, z + 4.6, m), cone(x, y, .045, .02, z + 4.6, z + 6, m, {noLine: true})); cork(z + 6); }
  else if (k === 2){ s.push(cyl(x, y, .06, z, z + 3.6, m), cyl(x, y, .066, z + 3.6, z + 4.4, m === 'clay' ? 'oak' : 'clay', {noLine: true})); }
  else { s.push(box(x - .04, y - .04, z, x + .04, y + .04, z + 4, m), cyl(x, y, .018, z + 4, z + 5.2, 'glass', {noLine: true})); cork(z + 5.2); } };
/* a horseshoe hung on a peg or laid flat: three short rods in a U */
const shoe = (x, y, z, flat, s) => { if (flat){ s.push(rod([x - .05, y + .05, z], [x - .05, y - .04, z], .7, 'iron', {noLine: true}), rod([x + .05, y + .05, z], [x + .05, y - .04, z], .7, 'iron', {noLine: true}), rod([x - .05, y - .05, z], [x + .05, y - .05, z], .7, 'iron', {noLine: true})); }
  else s.push(rod([x - .05, y, z + 3.4], [x - .05, y, z + .6], .7, 'iron', {noLine: true}), rod([x + .05, y, z + 3.4], [x + .05, y, z + .6], .7, 'iron', {noLine: true}), rod([x - .05, y, z + .4], [x + .05, y, z + .4], .7, 'iron', {noLine: true})); };
/* a helm by its kind: a kettle hat with its brim (0), a pointed bascinet with its visor's slit (1), a great helm (2) */
const helm = (x, y, z, k, m, s) => { if (k === 0) s.push(cyl(x, y, .12, z, z + .9, m), ell(x, y, z + .9, .08, .08, 3.4, m, {cut: [box(x - .2, y - .2, z - 6, x + .2, y + .2, z + .9, m)]}));
  else if (k === 1) s.push(cone(x, y, .085, .02, z, z + 6, m), box(x - .05, y + .07, z + 2.2, x + .05, y + .09, z + 2.9, 'soot', {noLine: true}));
  else s.push(cyl(x, y, .08, z, z + 5, m), ell(x, y, z + 5, .08, .08, 1.2, m), box(x - .055, y + .065, z + 2.8, x + .055, y + .085, z + 3.5, 'soot', {noLine: true})); };
Object.assign(MODELS, {
  // a full harness on its stand (1x1, its back to the wall): sabatons, greaves and knees, the cuisses under a fauld, the
  // tabard in a colour, the breastplate, pauldrons, arms and gauntlets, the gorget and a helm with its slit; the metal by v
  // & 3 (bright steel with a plume, blackened iron, steel trimmed in gilt, latten), the tabard by v >> 2
  suitstand: (v) => { const k = v & 3, m = ['steel', 'iron', 'steel', 'copper'][k], t = TABARD[(v >> 2) % TABARD.length], s = [box(.22, .36, 0, .78, .64, 1.6, 'oak'), cyl(.5, .44, .03, 1.6, 30, 'oak')];
    for (const x of [.41, .59]) s.push(box(x - .05, .44, 1.6, x + .05, .64, 3.4, m), cyl(x, .5, .05, 3.4, 12, m), sph(x, .53, 12.4, 1.5, m), cyl(x, .5, .06, 13, 18, m));
    s.push(cone(.5, .5, .2, .16, 16.5, 20.5, m), box(.41, .6, 9.5, .59, .63, 20.5, t, {noLine: true}), cone(.5, .5, .14, .17, 20, 24.5, m), ell(.5, .5, 25, .17, .12, 5, m));
    s.push(box(.33, .38, 20, .67, .62, 21.2, 'leather', {noLine: true}), sph(.5, .62, 20.6, .9, 'gold', {noLine: true}));
    for (const x of [.3, .7]) s.push(ell(x, .5, 28.6, .09, .1, 2.6, m), rod([x, .5, 27.5], [x + (x < .5 ? -.02 : .02), .54, 19.5], 1.4, m), sph(x + (x < .5 ? -.02 : .02), .55, 18.6, 1.6, m));
    s.push(cyl(.5, .5, .07, 29.5, 31.5, m)); helm(.5, .5, 31.5, 1 + (k & 1), m, s);
    if (k === 0) s.push(ell(.5, .47, 39.6, .035, .11, 2.6, t === 'red' ? 'cream' : 'red', {noLine: true}));
    if (k === 2) s.push(box(.36, .61, 23, .64, .63, 24, 'gold', {noLine: true}), cone(.5, .5, .03, .005, 37.5, 40, 'gold', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // the armourer's display table (1x1, free): a board at a belt's height under a cloth, a helm, a breastplate on its little
  // stand and a pair of gauntlets laid by them
  armstable: (v) => { const T = 10, s = [box(.06, .14, T - 1.6, .94, .86, T, 'oak')]; for (const x of [.12, .88]) for (const y of [.2, .8]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, T - 1.6, 'oak'));
    s.push(box(.1, .3, T, .9, .7, T + .4, v % 2 ? 'velvetb' : 'velvet', {noLine: true}), box(.1, .66, T - 3, .9, .7, T, v % 2 ? 'velvetb' : 'velvet', {noLine: true}));
    helm(.28, .48, T + .4, v % 3, 'steel', s);
    s.push(cyl(.66, .46, .02, T + .4, T + 3, 'oak'), ell(.66, .46, T + 7.4, .15, .08, 4.6, 'steel'), box(.56, .53, T + 5.6, .76, .55, T + 6.2, 'gold', {noLine: true}));
    for (const [x, y] of [[.44, .72], [.54, .76]]) s.push(box(x - .04, y - .05, T + .4, x + .04, y + .05, T + 2, 'iron'));
    return {w: 1, h: 1, solids: s, dims: {top: T}}; },
  // shelves of helms and gauntlets (1x1, its back to the wall): helms of three kinds on the upper boards, gauntlets and a
  // mail coif below
  helmshelf: (v) => { const s = [], zs = [1, 12, 23]; shelves(zs, 'oak', s);
    for (let i = 0; i < 3; i++){ const x = .24 + i*.26, k = (i + v) % 3; helm(x, .27, 24.4, k, i === 1 && v % 2 ? 'iron' : 'steel', s); helm(x, .27, 13.4, (k + 1) % 3, 'steel', s); }
    for (const x of [.26, .44, .62, .78]) s.push(box(x - .05, .2, 2.4, x + .05, .36, 4.6, x > .5 ? 'iron' : 'steel'));
    return {w: 1, h: 1, solids: s}; },
  // a rack of polearms (1x1, its back to the wall): a halberd, a glaive, a bill and a spear stood in it, and on the front
  // rail a warhammer and two axes hung by their hafts
  polerack: (v) => { const s = [box(.06, .3, 0, .94, .62, 2, 'oak'), box(.08, .3, 2, .14, .38, 24, 'oak'), box(.86, .3, 2, .92, .38, 24, 'oak'), box(.06, .3, 21.6, .94, .38, 24, 'oak'), box(.08, .54, 13, .92, .6, 14.6, 'oak')];
    const pole = (x, h) => s.push(rod([x, .36, 2], [x, .32, h], .75, 'oak'));
    // (iq-m5-403: halberds and bills about 2.3 m, the spear 2.4 m; they stood 3.4 m)
    pole(.22, 30); s.push(obox([.27, .32, 27.4], [1, 0, 0], [0, 1, 0], [0, 0, 1], .09*K, .5, 2.8, 'steel'), cone(.22, .32, .02, 0, 30, 33.6, 'steel'), box(.15, .31, 27.6, .2, .33, 28.4, 'steel', {noLine: true}));
    pole(.4, 29); s.push(obox([.42, .32, 31.2], [0, 0, 1], [0, 1, 0], [1, 0, 0], 3.6, .5, .05*K, 'steel'));
    pole(.58, 28); s.push(obox([.6, .32, 29.6], [0, 0, 1], [0, 1, 0], [1, 0, 0], 2.6, .35, .04*K, 'steel'), cone(.58, .32, .016, 0, 31, 32.6, 'steel', {noLine: true}));
    pole(.76, 30); s.push(cone(.76, .32, .03, 0, 30, 34.4, 'steel'));
    s.push(rod([.3, .62, 14], [.3, .64, 4], .7, 'oak'), box(.25, .6, 14, .35, .66, 17, 'iron'), rod([.5, .62, 14], [.5, .64, 4.5], .7, 'oak'), obox([.53, .64, 15], [1, 0, 0], [0, 1, 0], [0, 0, 1], .05*K, .4, 2.4, 'steel'));
    s.push(rod([.7, .62, 14], [.7, .64, 5], .7, 'oak'), obox([.73, .64, 15.4], [1, 0, 0], [0, 1, 0], [0, 0, 1], .05*K, .4, 2, v % 2 ? 'iron' : 'steel'));
    return {w: 1, h: 1, solids: s}; },
  // a barrel of swords (1x1, free): an open cask, its hoops, five swords stood in it hilt up and a little askew
  swordbarrel: (v) => { const s = [cyl(.5, .5, .24, 0, 14, 'oak', {cut: [cyl(.5, .5, .2, 1.5, 30, 'oak')]}), cyl(.5, .5, .25, 2, 3, 'iron', {noLine: true}), cyl(.5, .5, .25, 11, 12, 'iron', {noLine: true}), cyl(.5, .5, .2, 0, 10, 'dark', {noShadow: true, noLine: true})];
    for (const [x, y, lean] of [[.4, .42, -.04], [.58, .44, .03], [.48, .56, .0], [.36, .58, -.03], [.62, .6, .05]]){ const tx = x + lean, ty = y - .02, z0 = 8;
      s.push(rod([x, y, z0], [tx, ty, 17], .55, 'steel', {noLine: true}), obox([tx, ty, 17.4], [1, 0, 0], [0, 1, 0], [0, 0, 1], .08*K, .5, .6, 'iron'), rod([tx, ty, 18], [tx + lean*.4, ty, 22], .7, 'leather'), sph(tx + lean*.5, ty, 22.8, 1.1, v % 2 ? 'iron' : 'gold')); }
    return {w: 1, h: 1, solids: s}; },
  // the smith's rack of finished work (1x1, its back to the wall): a frame of two rails, hammers, tongs, a sickle and an
  // axe hung from the top rail, horseshoes on pegs along the lower
  toolrack: (v) => { const s = [box(.06, .08, 0, .12, .2, 32, 'oak'), box(.88, .08, 0, .94, .2, 32, 'oak'), box(.06, .1, 29, .94, .2, 31, 'oak'), box(.06, .1, 15, .94, .2, 16.6, 'oak')];
    s.push(rod([.22, .24, 29], [.22, .24, 19], .7, 'oak'), box(.17, .21, 17.6, .27, .27, 19.6, 'iron'));
    s.push(rod([.36, .24, 29], [.33, .24, 18], .5, 'iron', {noLine: true}), rod([.38, .24, 29], [.41, .24, 18], .5, 'iron', {noLine: true}));
    s.push(rod([.54, .24, 29], [.54, .24, 21], .6, 'oak'), obox([.58, .24, 21], [.7, 0, -.7], [0, 1, 0], [.7, 0, .7], .1*K, .3, .7, 'steel'));
    s.push(rod([.74, .24, 29], [.74, .24, 19], .7, 'oak'), obox([.78, .25, 20], [1, 0, 0], [0, 1, 0], [0, 0, 1], .05*K, .4, 2.2, 'steel'));
    for (const x of [.24, .42, .6, .78]) shoe(x, .22, 10.5 + (x*10 % 2), false, s);
    if (v % 2) s.push(box(.2, .12, 0, .8, .36, 5, 'wood'), box(.24, .14, 5, .5, .34, 6.2, 'iron'));
    return {w: 1, h: 1, solids: s}; },
  // the cooling bench (1x1, free): a low iron-topped bench, a new blade and horseshoes laid out, one bar still glowing
  cooltable: (v) => { const T = 8, s = [box(.08, .2, T - 1.4, .92, .8, T, 'oak'), box(.1, .22, T, .9, .78, T + .5, 'iron', {noLine: true})];
    for (const x of [.14, .86]) for (const y of [.26, .74]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, T - 1.4, 'oak'));
    s.push(box(.18, .34, T + .5, .74, .4, T + 1.3, 'steel'), box(.74, .32, T + .5, .82, .42, T + 1.5, 'iron'));
    shoe(.3, .6, T + .9, true, s); shoe(.5, .62, T + .9, true, s);
    s.push(box(.64, .54, T + .5, .86, .62, T + 1.4, 'hotiron', {noShadow: true}));
    if (v % 2) s.push(rod([.16, .7, T + 1], [.4, .74, T + 1], .6, 'iron', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // the apothecary's shelves (1x1, its back to the wall): three boards of bottles, flasks and jars in their colours
  potionshelf: (v) => { const s = [], zs = [1, 12, 23, 33], m0 = v % 2 ? 'oak' : 'wood';
    s.push(box(.06, .08, 0, .12, .42, 34.4, m0), box(.88, .08, 0, .94, .42, 34.4, m0)); for (const z of zs) s.push(box(.06, .1, z, .94, .42, z + 1.2, m0));      // (open-backed: the bottles stand out against the wall)
    for (let j = 1; j < zs.length; j++){ let x = .22; for (let i = 0; x < .8; i++){ const h = hh(i, j, v + 7), k = [0, 0, 1, 2, 3][Math.floor(h*5)], m = POTION[(i*3 + j*5 + v) % POTION.length];
      if (k === 0) s.push(sph(x, .27, zs[j - 1] + 3.8, 2.6, m), cyl(x, .27, .022, zs[j - 1] + 6, zs[j - 1] + 7.8, 'glass', {noLine: true}), cyl(x, .27, .026, zs[j - 1] + 7.8, zs[j - 1] + 8.8, 'leather', {noLine: true}));
      else bottle(x, .27, zs[j - 1] + 1.2, k, m, s); x += .19; } }
    return {w: 1, h: 1, solids: s}; },
  // the still (1x1, free): a squat stone hearth with a coal glowing in its mouth, the copper pot on it, the glass head,
  // the long arm down to the receiving flask on its stand, a drop in it
  alembic: (v) => { const s = [box(.18, .26, 0, .58, .66, 9, 'stone'), box(.3, .64, 2, .46, .67, 6, 'hotiron', {noShadow: true, noLine: true}), cyl(.38, .46, .16, 9, 10.4, 'iron')];
    s.push(ell(.38, .46, 14.6, .16, .16, 4.8, 'copper', {cut: [box(-1, -1, -20, 2, 2, 10.4, 'copper')]}), cyl(.38, .46, .045, 19, 21, 'copper'), ell(.38, .46, 22.6, .065, .065, 2.2, 'glass'));
    s.push(rod([.42, .47, 23], [.72, .5, 15.4], .5, 'copper', {noLine: true}), cyl(.78, .52, .08, 0, 9, 'oak'), box(.68, .42, 9, .88, .62, 10, 'oak'), sph(.78, .52, 12.4, 2.4, v % 2 ? 'pgreen' : 'pamber'), cyl(.78, .52, .02, 14.4, 16.4, 'glass', {noLine: true}));
    return {w: 1, h: 1, solids: s}; },
  // the apothecary's bench (1x1, free): its board at a belt's height, the mortar and pestle, a brass scale with its pans,
  // a skull, flasks and an open book
  herbtable: (v) => { const T = 10, s = [box(.06, .14, T - 1.6, .94, .86, T, 'wood')]; for (const x of [.12, .88]) for (const y of [.2, .8]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, T - 1.6, 'wood'));
    s.push(cone(.24, .64, .07, .09, T, T + 3, 'stone', {cut: [cone(.24, .64, .05, .07, T + 1, T + 6, 'stone')]}), rod([.24, .64, T + 1.5], [.3, .58, T + 6], .7, 'pale'));
    s.push(cyl(.5, .34, .06, T, T + .6, 'gold'), cyl(.5, .34, .012, T + .6, T + 8, 'gold', {noLine: true}), rod([.38, .34, T + 8], [.62, .34, T + 8], .45, 'gold', {noLine: true}),
      cyl(.38, .34, .05, T + 4.4, T + 5, 'gold', {noLine: true}), cyl(.62, .34, .05, T + 4.8, T + 5.4, 'gold', {noLine: true}));
    skull(.76, .32, T + 2.1, 2.2, s);
    bottle(.42, .66, T, 0, v % 2 ? 'pblue' : 'pred', s); bottle(.56, .7, T, 1, 'pgreen', s);
    s.push(box(.64, .56, T, .78, .78, T + .8, 'cream'), box(.78, .56, T, .9, .78, T + .9, 'cream'), box(.76, .58, T + .8, .8, .76, T + 1.1, 'leather', {noLine: true}));
    return {w: 1, h: 1, solids: s, dims: {top: T}}; },
  // the jeweller's case (1x1, its back to the wall): an oak case at a counter's height, velvet trays of rings, gems and a
  // gold chain, its glass lid propped open behind them
  jewelcase: (v) => { const T = 13, vel = v % 2 ? 'velvetb' : 'velvet', s = [box(.08, .16, 0, .92, .84, T, 'oak'), box(.06, .14, T, .94, .86, T + 1.2, 'oak')];
    s.push(box(.12, .2, T + 1.2, .5, .8, T + 1.8, vel, {noLine: true}), box(.52, .2, T + 1.2, .88, .8, T + 1.8, vel === 'velvet' ? 'velvetb' : 'velvet', {noLine: true}));
    for (const [x, y] of [[.2, .34], [.32, .34], [.44, .34], [.2, .56], [.32, .56], [.44, .56]]) s.push(cyl(x, y, .03, T + 1.8, T + 2.6, 'gold', {noLine: true, cut: [cyl(x, y, .015, T, T + 4, 'gold')]}));
    const G = ['glassrose', 'glassteal', 'glassamber'];
    for (let i = 0; i < 6; i++){ const x = .6 + (i % 3)*.1, y = .34 + Math.floor(i/3)*.18; s.push(sph(x, y, T + 2.6, 1, G[(i + v) % 3], {noLine: true})); }
    for (let i = 0; i < 7; i++){ const a = i/6*Math.PI; s.push(sph(.32 + Math.cos(a)*.16, .72 - Math.sin(a)*.06, T + 2.1, .5, 'gold', {noLine: true, noShadow: true})); }
    s.push(obox([.5, .2, T + 5], [1, 0, 0], [0, -.4, .92], [0, -.92, -.4], .38*K, 3.8, .3, 'lampglass', {noLine: true}), box(.12, .1, T + 1.2, .88, .16, T + 1.8, 'oak', {noLine: true}));
    return {w: 1, h: 1, solids: s, dims: {counter: T}}; },
  // the tailor's bolts (1x1, its back to the wall): pigeonholes of oak, a bolt of cloth lying in each in its colour
  boltrack: (v) => { const s = [], zs = [1, 10, 19, 28]; shelves(zs, 'oak', s); for (const x of [.36, .64]) s.push(box(x - .02, .08, 1, x + .02, .42, 28, 'oak', {noLine: true}));
    const C = ['red', 'blue', 'cream', 'green', 'ochre', 'purple', 'crimson', 'teal', 'navy', 'saffron', 'wool', 'russet'];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++){ const x = .235 + i*.265, z = zs[j] + 1.4, m = C[(i + j*3 + v*5) % C.length]; s.push(rod([x, .14, z + 2.3], [x, .42, z + 2.3], 2.2, m)); }
    return {w: 1, h: 1, solids: s}; },
  // a rail of garments (1x1, its back to the wall): two posts and a pole, cloaks and a tunic hung from it on pegs
  garmentrail: (v) => { const s = [box(.08, .3, 0, .14, .4, 32, 'oak'), box(.86, .3, 0, .92, .4, 32, 'oak'), box(.06, .28, 0, .16, .42, 1.4, 'oak'), box(.84, .28, 0, .94, .42, 1.4, 'oak'), rod([.1, .35, 30], [.9, .35, 30], .9, 'oak')];
    const C = ['red', 'green', 'blue', 'ochre', 'purple', 'cream', 'russet', 'navy'];
    for (let i = 0; i < 3; i++){ const x = .28 + i*.22, m = C[(i + v*3) % C.length];
      if (i === 1) s.push(box(x - .08, .31, 14, x + .08, .4, 28.6, m), box(x - .13, .31, 22, x + .13, .4, 28, m));
      else s.push(cone(x, .36, .1, .05, 8, 28.6, m)); s.push(cyl(x, .35, .015, 28.6, 30, 'iron', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; },
  // the baker's table (1x1, free): its board at a belt's height, a basket of loaves, a cob, a pie and a row of buns
  breadtable: (v) => { const T = 10, s = [box(.06, .14, T - 1.6, .94, .86, T, 'wood'), box(.08, .16, T, .92, .84, T + .3, 'cream', {noLine: true})]; for (const x of [.12, .88]) for (const y of [.2, .8]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, T - 1.6, 'wood'));
    s.push(cyl(.3, .4, .17, T + .3, T + 3.6, 'straw', {cut: [cyl(.3, .4, .14, T + 1.2, T + 8, 'straw')]})); for (const [x, y] of [[.24, .36], [.36, .38], [.3, .46]]) s.push(ell(x, y, T + 3.4, .08, .05, 1.8, 'bread'));
    s.push(ell(.7, .36, T + 1.6, .12, .12, 2.6, 'bread'), cyl(.66, .64, .13, T + .3, T + 2, v % 2 ? 'pumpkin' : 'bread'), box(.6, .6, T + 2, .72, .68, T + 2.3, 'cream', {noLine: true}));
    for (let i = 0; i < 3; i++) s.push(sph(.24 + i*.11, .7, T + 1.2, 1.2, 'bread'));
    return {w: 1, h: 1, solids: s, dims: {top: T}}; },
  // a trader's shelves (1x1, its back to the wall): goods by kind on three boards: pots and jars, coils of rope and folded
  // cloth, lanterns and small crates (v picks the order)
  goodsshelf: (v) => { const s = [], zs = [1, 12, 23]; shelves(zs, 'wood', s); const row = (k, z) => {
      if (k === 0) for (const x of [.22, .42, .62, .8]) s.push(sph(x, .26, z + 2.4, 2.4, 'clay'), cyl(x, .26, .03, z + 4.4, z + 5.4, 'clay', {noLine: true}));
      else if (k === 1){ for (const x of [.24, .46]) s.push(cyl(x, .26, .09, z, z + 2.4, 'rope', {cut: [cyl(x, .26, .04, z - 1, z + 5, 'rope')]})); s.push(box(.58, .16, z, .84, .38, z + 1.6, 'red'), box(.6, .17, z + 1.6, .82, .37, z + 3.2, 'blue'), box(.58, .16, z + 3.2, .84, .38, z + 4.4, 'cream')); }
      else { for (const x of [.24, .48]) s.push(box(x - .06, .2, z, x + .06, .32, z + 4.6, 'iron'), box(x - .045, .21, z + .8, x + .045, .31, z + 3.8, 'lampglass', {noLine: true}), cone(x, .26, .07, .02, z + 4.6, z + 6, 'iron', {noLine: true})); crate(.62, .16, z, .22, 6.6, s); } };
    for (let j = 0; j < 3; j++) row((j + v) % 3, zs[j] + 1.4);
    return {w: 1, h: 1, solids: s}; }});


function scaleZ(S, f){ return S.map(q => { const t = Object.assign({}, q); t.bb = [q.bb[0], q.bb[1], q.bb[2]*f, q.bb[3], q.bb[4], q.bb[5]*f];
  if (q.k === 'poly') t.pl = q.pl.map(([a, b, c, d]) => { const l = Math.hypot(a, b, c/f); return [a/l, b/l, c/f/l, d/l]; });
  else if (q.k === 'cone'){ t.z0 = q.z0*f; t.z1 = q.z1*f; }
  else if (q.k === 'ell'){ t.c = [q.c[0], q.c[1], q.c[2]*f]; t.r = [q.r[0], q.r[1], q.r[2]*f]; }
  else if (q.k === 'rod'){ const P = [q.p[0], q.p[1], q.p[2]*f], Q = [q.p[0] + q.a[0]*q.L, q.p[1] + q.a[1]*q.L, (q.p[2] + q.a[2]*q.L)*f], D = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], L = Math.hypot(...D);
    t.p = P; t.L = L; t.a = D.map(v => v/L); }
  if (q.cut) t.cut = scaleZ(q.cut, f); return t; }); }
/* long tables for a feast (iq-m5-320; the user, 18 Nov: "can we have grand big long tables or something"): one board of
   any length, 2 to 8 cells, on trestles, laid down its whole length; benches of the same length for either side; and the
   high table across the head of a great hall, its linen hanging to the floor on the side it faces. Built along x, one
   cell deep, so a placer turns them a quarter to run along y (v >= 4, or the faced turns: four facings, lit after the
   turn like everything else). The board at a person's belt (src/world/rules.js TABLE_TOP), a bench's seat at the hip.
   look (v's low bits): a feast table's 1 laid for a feast (a crimson runner down its middle, pewter at every place), 2 bare scrubbed boards (a mess hall's), else a cloth runner down its middle; a high table's its band's
   colour.
   Redrawn as real trestle boards (412; the user, 19 Dec, of the great hall: "the seats(?) look ridiculous", long flat white
   slabs with dots scattered on them): the board three planks wide, laid in staggered lengths a hair apart so the plank
   lines and the butt joints show, on a dark bearer; an A-frame trestle at each end and every two cells with its foot and
   the stretcher between, all in plain sight under the board's edge now no cloth hangs over it; only a runner down the
   middle (the hall's crimson); each place set as one group at its own edge of the board (a plate with its portion, a
   tankard with its handle beside it), the shared dishes down the runner between the candles. A bench is two planks on splayed legs.
   Both are drawn in two-cell sections (view/steady.js segRects, segN): md.seg */
const PLANK_LEN = [[2.6, 1.9, 2.4, 2.2], [1.4, 2.5, 2.1, 2.7], [2.2, 2.3, 1.8, 2.6]];      // each plank row's board lengths, staggered so no two joints line up
function planks(n, y0s, z0, z1, m, s, gap){ y0s.forEach(([y0, y1], r) => { let x = 0, j = 0; while (x < n - .02){ const L = PLANK_LEN[r % 3][j++ % 4], x1 = n - x - L < .9 ? n : x + L;
  s.push(box(x + (x > 0 ? gap/2 : .02), y0, z0, x1 - (x1 < n ? gap/2 : .02), y1, z1, m)); x = x1; } }); }
/* one table laid as people leave it (437): a bowl or a trencher and a mug at each place, by its own edge of the board, a
   place here and there empty; down the middle a jug, a loaf on its board, a candle; full 1 a full table, every place set */
function tableLaid(s, n, T, sd, full){ for (let k = 0; k < n; k++) for (const f of [0, 1]){ if (hh(k*2 + f, sd, 91) < (full ? .06 : .28)) continue;
    const x = k + .5 + (hh(k, f + 4, sd) - .5)*.12, y = f ? .8 : .2, sx = f ? 1 : -1, r = hh(k + 9, f, sd);
    if (r < .6) s.push(cyl(x, y, .115, T, T + 1.5, r < .3 ? 'pale' : 'clay', {cut: [cyl(x, y, .085, T + .8, T + 3, 'clay')]}), ell(x, y, T + .9, .08, .08, .5, 'russet', {noLine: true}));
    else s.push(cyl(x, y, .14, T, T + .6, 'pale', {noLine: true}), ell(x, y, T + 1.2, .08, .06, 1, 'bread'));
    s.push(cyl(x + .24*sx, y - .03*sx, .058, T, T + 2.8, k % 2 ? 'iron' : 'clay')); }
  const j = .34 + hh(sd, 3, 92)*.2; s.push(cyl(j, .5, .085, T, T + 3.6, 'clay'), cyl(j, .5, .055, T + 3.6, T + 4.3, 'clay', {noLine: true}));      // the jug
  s.push(box(1, .4, T, 1.4, .6, T + .5, 'oak'), ell(1.2, .5, T + 1.9, .15, .08, 1.7, 'bread'));      // the loaf on its board
  if (hh(sd, 5, 93) < .5) s.push(cyl(.86, .52, .07, T, T + .5, 'iron', {noLine: true}), cyl(.86, .52, .028, T + .5, T + 2.8, 'cream'), box(.845, .505, T + 2.8, .875, .535, T + 4.3, 'fire', {noShadow: true, noLine: true})); }
function feastTable(n, v, sd){ const T = 10, s = [], feast = v & 1, bare = v & 2, top = T, M = bare ? 'scrub' : 'oak';
  // the trestles: an A-frame across the board at each end and every two cells, a foot under it, a bearer under the board
  const legs = [.42]; for (let x = 2; x < n - .9; x += 2) legs.push(x); legs.push(n - .42);
  for (const x of legs){ s.push(rod([x, .2, 0], [x, .44, T - 2.6], 1.6, 'oak'), rod([x, .8, 0], [x, .56, T - 2.6], 1.6, 'oak'), box(x - .08, .12, 0, x + .08, .88, 1.4, 'oak'), box(x - .07, .14, T - 3.8, x + .07, .86, T - 2.6, 'oak')); }
  s.push(rod([.42, .5, 3.4], [n - .42, .5, 3.4], 1.3, 'oak'));      // the stretcher between the trestles
  s.push(box(.06, .1, T - 2.6, n - .06, .9, T - .5, 'pittimber', {noLine: true}));      // the bearer the planks lie on (dark in their joints)
  planks(n, [[.06, .35], [.36, .64], [.65, .94]], T - 2, T, M, s, .07);      // the board: three planks, butted in staggered lengths
  // the runner down the middle, hung over both ends (never a cloth over the whole board)
  const RM = feast ? 'crimson' : (sd & 1) ? 'red' : 'cloth';
  if (!bare){ s.push(box(-.03, .37, T, n + .03, .63, T + .3, RM, {noLine: true}));
    for (const x of [-.06, n + .03]) s.push(box(x, .37, T - 3, x + .03, .63, T + .3, RM, {noLine: true})); }
  // every place set as one group at its own edge: a plate with its portion, a tankard with its handle at the right hand, a knife
  const plate = bare ? 'wood' : feast ? 'steel' : 'pale', mug = k => feast ? 'steel' : ['pale', 'iron', 'clay'][k % 3];
  for (let k = 0; k < n; k++) for (const f of [0, 1]){ if (hh(k*2 + f, sd, 61) < (bare ? .4 : feast ? 0 : .12)) continue;
    const y = f ? .79 : .21, x = k + .5 + (hh(k, f, sd) - .5)*.08, sx = f ? 1 : -1, r = hh(k*3 + f, sd, 62);
    s.push(cyl(x, y, .13, top, top + .5, plate, {noLine: true}));
    if (r < .35) s.push(ell(x, y, top + 1.4, .08, .06, 1.2, 'bread')); else if (r < .7) s.push(ell(x, y, top + 1.2, .09, .06, 1, 'russet')); else s.push(sph(x, y, top + 1.5, 1.2, 'apple'));
    const mx = x + .24*sx, my = y - .05*sx; s.push(cyl(mx, my, .055, top, top + 2.6, mug(k + f)), box(mx + .05*sx - .015, my - .012, top + .8, mx + .08*sx + .015, my + .012, top + 2.2, mug(k + f), {noLine: true})); }      // the tankard and its handle
  // the shared dishes on the runner: a candle between every second pair of places, bread on its board, a bowl of fruit, the roast at the middle
  for (let k = 0; k < n; k++){ const x = k + .5;
    if (bare){ if (k % 3 === 1) s.push(cyl(x, .5, .1, top, top + 2.6, 'clay')); continue; }
    if (k % 2 === 1 && k < n - 1){ s.push(cyl(k + 1, .5, .07, top + .3, top + .9, 'steel'), cyl(k + 1, .5, .028, top + .9, top + 5.2, 'cream'), box(k + .985, .485, top + 5.2, k + 1.015, .515, top + 7, 'fire', {noShadow: true, noLine: true})); }
    if (k === Math.floor(n/2) && n >= 3) continue;
    if (k % 3 === 0) s.push(box(x - .2, .42, top + .3, x + .2, .58, top + .8, 'wood'), ell(x, .5, top + 2, .14, .06, 1.8, 'bread'));
    else if (k % 3 === 2) s.push(cyl(x, .5, .12, top + .3, top + 1.4, 'clay', {cut: [cyl(x, .5, .09, top + .9, top + 3, 'clay')]}), sph(x - .04, .5, top + 1.8, 1.3, 'apple'), sph(x + .05, .47, top + 1.9, 1.2, 'apple'), sph(x, .55, top + 2.4, 1.2, 'cabbage')); }
  if (n >= 3 && !bare){ const x = Math.floor(n/2) + .5; s.push(cyl(x, .5, .2, top + .3, top + .9, feast ? 'steel' : 'pale', {noLine: true}), ell(x, .5, top + 2.4, .15, .1, 2.8, 'bread'), ell(x + .06, .5, top + 3.6, .07, .05, 1.2, 'russet'), rod([x - .14, .5, top + 2.6], [x - .26, .44, top + 4.8], .8, 'pale', {noLine: true})); }      // the roast on its platter
  return {w: n, h: 1, solids: s, dims: {top: T}, seg: segN('feasttable' + n, n, 1)}; }
function feastBench(n, v){ const B = 6, m = v & 1 ? 'wood' : 'oak', s = [];
  // two planks for the seat on a dark bearer, on splayed legs at each end and every two cells, a foot board under each, a stretcher
  s.push(box(.06, .33, B - 2.4, n - .06, .67, B - .4, 'pittimber', {noLine: true}));
  planks(n, [[.28, .49], [.51, .72]], B - 1.4, B, m, s, .06);
  const legs = [.3]; for (let x = 2; x < n - .9; x += 2) legs.push(x); legs.push(n - .3);
  for (const x of legs) s.push(rod([x, .27, 0], [x, .39, B - 1.4], 1.3, m), rod([x, .73, 0], [x, .61, B - 1.4], 1.3, m), box(x - .06, .24, 0, x + .06, .76, .8, m, {noLine: true}));
  s.push(rod([.3, .5, 1.8], [n - .3, .5, 1.8], 1, m, {noLine: true}));
  return {w: n, h: 1, solids: s, dims: {seat: B}, seg: segN('feastbench' + n, n, 1)}; }
function highTable(n, v, sd){ const T = 10.5, top = T + .35, band = ['crimson', 'navy', 'green', 'purple'][v & 3], s = [box(.04, .08, T - 2.2, n - .04, .92, T, 'oak')];
  for (const x of [.24, n - .24]) for (const y of [.18, .82]) s.push(cyl(x, y, .055, 0, T - 2.2, 'oak'), sph(x, y, 1.4, 1.6, 'oak'));      // turned legs on bun feet
  s.push(box(.02, .04, T, n - .02, .96, top, 'cream', {noLine: true}), box(.02, .94, .3, n - .02, .97, top, 'cream'), box(.02, .965, T - 3.4, n - .02, .978, T - 1.8, band, {noLine: true}));      // the linen, hung to the floor in front with its band
  for (const x of [.02, n - .05]) s.push(box(x, .04, .3, x + .03, .97, top, 'cream', {noLine: true}));
  for (let k = 0; k < n; k++){ const x = k + .5; s.push(cyl(x, .28, .11, top, top + .6, 'steel', {noLine: true}), cyl(x + .24, .34, .04, top, top + 2.6, 'gold'), cyl(x + .24, .34, .065, top + 2.6, top + 3.8, 'gold', {noLine: true})); }      // silver plates and gilt cups at every place
  const cand = n >= 6 ? [n/2 - 2, n/2 + 2] : [Math.max(1, Math.round(n/2))];      /* (between two places, never in front of a face: the user, 18 Nov, iq-m5-321) */
  for (const x of cand){ s.push(cyl(x, .62, .09, top, top + .8, 'gold'), rod([x, .62, top], [x, .62, top + 6], .9, 'gold'), rod([x - .16, .62, top + 5.4], [x + .16, .62, top + 5.4], .7, 'gold', {noLine: true}));
    for (const dx of [-.16, 0, .16]){ s.push(cyl(x + dx, .62, .026, top + 5.6 + (dx ? 0 : 1), top + 8.6 + (dx ? 0 : 1), 'cream'), box(x + dx - .015, .605, top + 8.6 + (dx ? 0 : 1), x + dx + .015, .635, top + 10.2 + (dx ? 0 : 1), 'fire', {noShadow: true, noLine: true})); } }
  const mx = n/2 + (n >= 6 ? 0 : .7); s.push(cyl(mx, .6, .22, top, top + .6, 'steel', {noLine: true}), ell(mx, .6, top + 2.2, .16, .1, 3, 'bread'), ell(mx + .12, .55, top + 1.6, .05, .05, 1.2, 'apple'));      // the roast, a boar's head or a swan, on a silver charger
  void sd; return {w: n, h: 1, solids: s, dims: {top: T}}; }
export const FEAST = {table: [2, 8], bench: [2, 8], high: [2, 8]};      /* (a high table of two: the family's side table, iq-m5-321) */
for (let n = FEAST.table[0]; n <= FEAST.table[1]; n++) MODELS['feasttable' + n] = (v, sd) => feastTable(n, v, sd);
for (let n = FEAST.bench[0]; n <= FEAST.bench[1]; n++) MODELS['feastbench' + n] = (v) => feastBench(n, v);
for (let n = FEAST.high[0]; n <= FEAST.high[1]; n++) MODELS['hightable' + n] = (v, sd) => highTable(n, v, sd);

/* the whole solid list grown or shrunk by f about a point on the ground (cx, cy in tiles): the same piece at another
   size, its footprint with it (iq-m5-403) */
function scaleU(S, f, cx, cy){ const C = [cx*K, cy*K, 0], at = p => [C[0] + (p[0] - C[0])*f, C[1] + (p[1] - C[1])*f, p[2]*f];
  return S.map(q => { const t = Object.assign({}, q); t.bb = [cx + (q.bb[0] - cx)*f, cy + (q.bb[1] - cy)*f, q.bb[2]*f, cx + (q.bb[3] - cx)*f, cy + (q.bb[4] - cy)*f, q.bb[5]*f];
    if (q.k === 'poly') t.pl = q.pl.map(([a, b, c, d]) => [a, b, c, f*(d - (a*C[0] + b*C[1])) + a*C[0] + b*C[1]]);
    else if (q.k === 'cone'){ t.cx = C[0] + (q.cx - C[0])*f; t.cy = C[1] + (q.cy - C[1])*f; t.r0 = q.r0*f; t.r1 = q.r1*f; t.z0 = q.z0*f; t.z1 = q.z1*f; }
    else if (q.k === 'ell'){ t.c = at(q.c); t.r = q.r.map(v => v*f); }
    else if (q.k === 'rod'){ t.p = at(q.p); t.L = q.L*f; t.r = q.r*f; }
    if (q.cut) t.cut = scaleU(q.cut, f, cx, cy); return t; }); }
/* pieces built for a bigger person than a hero as now drawn, brought to a hero's size against the table of sizes
   (src/world/sizes.js, iq-m5-403; the user, 12 Dec: "the chair is obviously not scaled or the right size for the table"):
   u the whole piece about its middle (a figure-shaped stand, a toy, a bench tool: their footprint shrinks with them), z its
   height alone (a cabinet or a shelf against the wall: its footprint already right) */
export const FIT = {armourstand: {u: .7}, suitstand: {u: .7}, dummy: {u: .72}, dressform: {u: .76}, swordstand: {u: .7}, rockinghorse: {u: .78}, cutwheel: {u: .72},
  curio_cabinet: {z: .68}, wardrobe: {z: .86}, potionshelf: {z: .84}};
for (const [id, f] of Object.entries(FIT)){ const fn = MODELS[id]; MODELS[id] = (v, sd, c, p) => { const md = fn(v, sd, c, p);
  md.solids = f.u ? scaleU(md.solids, f.u, md.w/2, md.h/2) : scaleZ(md.solids, f.z);
  if (md.dims) for (const k of Object.keys(md.dims)) md.dims[k] *= f.u || f.z; return md; }; }
export const TALLER = {oak: 1.25, birch: 1.3, willow: 1.3, poplar: 1.1, autumntree: 1.35, blossomtree: 1.35, fir: 1.25, yew: 1.25, larch: 1.15};
for (const [id, f] of Object.entries(TALLER)){ const fn = MODELS[id]; MODELS[id] = (v, sd, c) => { const md = fn(v, sd, c); md.solids = scaleZ(md.solids, f); return md; }; }

/* the cache: one painting per model and variant, kept within a pixel budget (about 6 million pixels, 24 MB; the
   least recently drawn painted again when it is wanted again. 4 million until the art pass of 11 Dec, the user's pick: the
   dungeons' reskins, the Foot's guild plots and the Unending's foot need about 2 million more, Saltmere alone holding 3) */
const ART = new PixelLru('props 3D', 6e6, A => A.px + (A.sh ? A.sh.cv.width*A.sh.cv.height : 0));
export function art(type, v, cond, season, pose){ const g = artSteps(type, v, cond, season, pose); let r; while (!(r = g.next()).done); return r.value; }
/* the same, a slice at a time (artSteps yields while it paints; done, it returns the painting, cached as art's) */
export function* artSteps(type, v, cond, season, pose){ v = v | 0; const season0 = season; pose = pose | 0; type = modelOf(type); const off = unlitOf(season); if (off) season = season.replace(UNLIT, '') || null;
  const c = cond === 'burned' || cond === 'ruined' ? cond : '', cin = season === 'cinder', se = !cin && season && SEASONAL.has(type) && season !== 'summer' ? season : '';
  const nb = noBloom(type, v, season), cap = snowCapped(type, season, c);
  const k = artKey(type, v) + (c ? ':' + c : '') + (se ? '~' + se : '') + (cin ? '#c' : '') + (off ? '!u' : '') + (pose ? '%' + pose : '') + (nb ? '^g' : '') + (cap ? '*s' : ''); let A = ART.get(k);      /* (an animal's pose at its ease, iq-m5-324) */      // one painting per look and turn, however the variant says it
  if (!A){ const lk = lookOf(v); EASE_NOW.p = pose; EASE_NOW.i = 0; let md; try { md = MODELS[type](type === 'fir' && se === 'winter' ? lk | 1 : lk, hashSeed('prop', type, lk), c, pose); } finally { EASE_NOW.p = 0; } md.seed = hashSeed(type, lk); if (c) md.solids = aged(md.solids, c, md.seed, md.w, md.h); if (nb) md.solids = unbloomed(md.solids); if (se) md.solids = seasonal(md.solids, se, md.seed); if (cin) md.solids = cindered(md.solids, CLOTHED.has(type)); if (off) md.solids = unlit(md.solids, type); if (cap) md.snowcap = true;
    turnModel(md, rotOf(type, v)); PAINTED.k = 'art ' + k; A = yield* paintModelSteps(md); const B = ART.get(k); if (B) return B;      // (painted meanwhile by a frame that could not wait)
    A.type = type; A.gate = !!md.gate; A.cond = c; A.season = se; A.rot = rotOf(type, v); A.v = v; A.look = season0; A.pose = pose; ART.set(k, A); }
  return A; }
/* a model turned rot quarters about its footprint (30 Oct, the user: "there should be more than 1 direction it faces"):
   one quarter takes +y to +x, +x to -y and so on round (a true turn, not a mirror), its footprint swapped; its water jets,
   smoke and perches turn with it. The light, the shade, the outline and the shadow are all painted after the turn, so
   every facing is lit from the same sun as everything else (depth everywhere) */
export { K as PROP_K };
export function turnModel(md, rot){ rot &= 3; if (!rot) return md; const W = md.w, H = md.h;
  const P = rot === 1 ? (x, y) => [y, W - x] : rot === 2 ? (x, y) => [W - x, H - y] : (x, y) => [H - y, x];
  md.solids = md.solids.map(s => rot === 1 ? mirror(swapXY(s), 1, W) : rot === 2 ? mirror(mirror(s, 0, W), 1, H) : mirror(swapXY(s), 0, H));
  const da = -rot*Math.PI/2;
  if (md.jets) md.jets = md.jets.map(j => { const [x, y] = P(j[0], j[1]), q = [x, y, ...j.slice(2)]; if (j[3] === 2 && j[4] != null) q[4] = j[4] + da; return q; });
  if (md.chim) md.chim = md.chim.map(c => [...P(c[0], c[1]), ...c.slice(2)]);
  if (md.furn) md.furn = md.furn.map(c => [...P(c[0], c[1]), ...c.slice(2)]);
  if (md.perch) md.perch = md.perch.map(r => [...P(r[0], r[1]), r[2], ...P(r[3], r[4]), r[5]]);
  if (rot & 1){ md.w = H; md.h = W; } return md; }
/* the model as placed: built as drawn, then turned (the policing and the scale checks read it) */
export function buildModel(type, v, sd){ type = modelOf(type); const md = MODELS[type](lookOf(v), sd || 1); return turnModel(md, rotOf(type, v)); }
/* the seasons on the living things (ready for M6, src/world/rules.js SEASON): autumn's reds and golds, winter's bare
   boughs with snow on them (the firs snowy), spring's blossom on the green */
export const SEASONAL = new Set(['oak', 'birch', 'willow', 'poplar', 'autumntree', 'blossomtree', 'fir', 'yew', 'fruittree', 'hedge', 'hedgetall', 'topiary', 'flowerbed', 'larch']);
const LEAVES = new Set(['leaf', 'oakleaf', 'birchleaf', 'willow', 'hedge', 'yew', 'blossom', 'wblossom', 'autumn', 'goldleaf', 'rust', 'flowers', 'turf', 'larchleaf', 'hleaf', 'hloose', 'hivy', 'hshoot']), HEDGES = new Set(['yew', 'hedge', 'hleaf', 'hloose', 'hivy']);      /* (larch: gold in autumn, bare in winter, iq-m5-187) */
function seasonal(S, se, sd){ const out = [];
  S.forEach((q, i) => { const t = Object.assign({}, q), r = hh(i, sd, 51);
    if (LEAVES.has(q.m)){ if (q.dots && q.dots[0] === 'hbloom' && se !== 'spring') t.dots = ['hberry', se === 'winter' ? .035 : .08]; else if (q.dots && q.dots[0] === 'hrose' && se !== 'spring') t.dots = ['hberry', .03];      /* (the may's and the rose's haws and hips) */
      else if (se === 'autumn'){ if (HEDGES.has(q.m)) t.dots = ['rust', .1]; else t.m = r < .4 ? 'autumn' : r < .7 ? 'rust' : 'goldleaf'; }      // (12 Dec: the hedges and yews stay green in autumn, a fleck of russet: turned all gold they read as bales of hay down the lanes)
      else if (se === 'winter'){ if (HEDGES.has(q.m)){ /* evergreen: green under the snow that lies on its top (snowCapped, iq-m5-336k) */ } else { if (r < .7) return; t.m = 'bark'; t.dots = ['snow', .18]; } }      // (bare boughs; the hedges and yews keep their green, iq-m5-336k: half-bare hedges read as spotted white blocks)
      else if (se === 'spring'){ if (HEDGES.has(q.m)){ if (r < .5 && !q.dots) t.dots = ['leaf', .1]; } else if (r < .35 && q.m !== 'hshoot') t.dots = ['wblossom', .3]; } }      /* (a clipped hedge has no blossom: white dots over a third of it read as frost in spring, the owner's photo of 25 Dec; a little new green instead) */
    out.push(t); });
  return out; }
/* a thing's condition (iq-m5-034, src/world/rules.js): burned (a Cult raid: cloth burned through, wood charred, goods
   blackened, embers in the ashes) or ruined (fallen in: a part of it gone, its wood weathered grey) */
const CLOTHS = new Set(['red', 'green', 'blue', 'ochre', 'purple', 'cream', 'canvas', 'cloth']), WOODS = new Set(['wood', 'oak', 'grey', 'straw', 'hay', 'thatch', 'bark', 'leather', 'rope']);
const GOODS = new Set(['cabbage', 'apple', 'pumpkin', 'bread', 'fish', 'clay', 'flowers', 'leaf', 'oakleaf', 'birchleaf', 'willow', 'hedge', 'hleaf', 'hloose', 'hivy', 'hshoot', 'blossom', 'wblossom', 'autumn', 'goldleaf', 'rust', 'pine']);
function aged(S, c, sd, w, h){ const out = [];
  S.forEach((q, i) => { const r = hh(i, sd, 41), t = Object.assign({}, q);
    if (q.keep) t.m = q.m === 'ash' || q.m === 'soot' ? q.m : q.m + '_burnt';      // made for the burned look (a scrap of awning keeps its colour, scorched)
    else if (c === 'burned' && q.k === 'cone' && (q.m === 'hay' || q.m === 'straw' || q.m === 'thatch')){ t.m = r < .3 ? 'soot' : 'char'; t.z0 = q.z0*.45; t.z1 = q.z1*.45; t.r0 = q.r0*1.1; t.r1 = Math.max(q.r1, q.r0*.5); const R = Math.max(t.r0, t.r1)/K; t.bb = [q.cx/K - R, q.cy/K - R, t.z0, q.cx/K + R, q.cy/K + R, t.z1]; }      // a rick burned down to a black heap
    else if (c === 'burned'){ if (CLOTHS.has(q.m)){ if (q.bb[5] > 14 && r < .75) return; t.m = 'soot'; } else if (WOODS.has(q.m)){ if (q.bb[2] >= 20 && q.bb[3] - q.bb[0] < .12 && S.some(o => o.k === 'cone' && o.m === 'hay')) return; t.m = 'char'; } else if (GOODS.has(q.m)) t.m = 'char'; else if (q.m === 'fire') t.m = 'soot'; }
    else { if (r < .28 && q.bb[2] > 4) return; if (WOODS.has(q.m) || CLOTHS.has(q.m)) t.m = 'grey'; if (GOODS.has(q.m)) return; }
    out.push(t); });
  if (c === 'burned' && !S.some(q => q.keep)) out.unshift(ell(w/2, h/2, 0, w*.5, h*.42, .8, 'ash', {noShadow: true, noLine: true}));      // ash under it
  return out; }
/* the scorched cloths a burned thing keeps (a scrap of awning): its own colour, darkened */
for (const m of ['red', 'green', 'blue', 'ochre', 'purple', 'cream', 'canvas', 'cloth']) MAT[m + '_burnt'] = {r: MAT[m].r.map(([r, g, b]) => [r*.62 + 8, g*.56 + 6, b*.54 + 6]), tex: MAT[m].tex};
export const hasArt = type => !!MODELS[modelOf(type)];
/* the footprint a model takes (tiles): the catalogue's (src/world/catalogue.js), turned with its variant. The model's own
   w and h must agree (the policing checks every variant: tools/police/world.mjs) */
export function footprint(type, v){ return footOf(type, v); }
/* the model's own footprint, as it builds itself (for the check) */
export function modelFoot(type, v){ const md = buildModel(type, v | 0, 1); return [md.w, md.h]; }

/* a cart on the move: the four ways it can face, two strides each. dir: 0 +x, 1 +y, 2 -x, 3 -y. Returns {cv, ax, ay}
   with (ax, ay) the point of the canvas on the ground under the cart's middle */
const GO = new PixelLru('carts 3D', 2.5e6, A => A.cv.width*A.cv.height);      // (room for every cart's eight pictures in a big town: at 0.6 million pixels they were painted again every frame, the user's point 27)
export function cartArt(v, dir, frame){ const g = cartSteps(v, dir, frame); let r; while (!(r = g.next()).done); return r.value; }
/* the same, a slice at a time (iq-m5-404: a great city's carts were painted ahead one whole picture a frame, about 35ms
   each on a slow phone, a hitch every frame for the first half minute in Highmoor; view/citymap.js now paints them a
   few milliseconds a frame); pixel for pixel cartArt's */
export function* cartSteps(v, dir, frame){ const k = v + ':' + dir + ':' + frame; let A = GO.get(k); if (A) return A;
  const md = MODELS.cartgo((v << 1 | frame) & 255, 7), mid = 1.6;
  // turn the model: +x as built; +y swaps; the reverse ways mirror about the middle
  let S = md.solids; if (dir === 1 || dir === 3) S = S.map(swapXY);
  if (dir === 2 || dir === 3){ const ax = dir === 2 ? 0 : 1; S = S.map(s => mirror(s, ax, mid*2)); }
  PAINTED.k = 'cart ' + k; const P = yield* paintModelSteps({w: dir % 2 ? 1 : 4, h: dir % 2 ? 4 : 1, solids: S, seed: 9, noShadow: false}); { const B = GO.get(k); if (B) return B; }      // (painted meanwhile by a frame that could not wait)
  const cx = dir % 2 ? .5 : mid, cy = dir % 2 ? mid : .5; A = {cv: P.cv, ax: (cx - cy)*TW - P.ox, ay: (cx + cy)*TH - P.oy, sh: P.sh, shx: P.sh ? (cx - cy)*TW - P.sh.ox : 0, shy: P.sh ? (cx + cy)*TH - P.sh.oy : 0};
  GO.set(k, A); return A; }
/* a jousting destrier on the move (view/tourneyground.js): look as MODELS.destrier's v, facing dir (0 +x as built, 1 +y,
   2 -x, 3 -y; the reverse ways mirrored about the middle, as cartArt), painted once and kept; anchor (ax, ay) the horse's
   middle on the ground, its shadow apart. destrierSteps paints it a slice at a time */
export function destrierArt(look, dir){ const g = destrierSteps(look, dir); let r; while (!(r = g.next()).done); return r.value; }
export function* destrierSteps(look, dir){ const k = 'ds' + look + ':' + dir; let A = GO.get(k); if (A) return A;
  const md = MODELS.destrier(look & 255), mid = 1.5; let S = md.solids; if (dir === 1 || dir === 3) S = S.map(swapXY);
  if (dir === 2 || dir === 3){ const ax = dir === 2 ? 0 : 1; S = S.map(q => mirror(q, ax, mid*2)); }
  PAINTED.k = 'destrier ' + k; const P = yield* paintModelSteps({w: dir % 2 ? 1 : 3, h: dir % 2 ? 3 : 1, solids: S, seed: 11, noShadow: false}); { const B = GO.get(k); if (B) return B; }
  const cx = dir % 2 ? .5 : mid, cy = dir % 2 ? mid : .5; A = {cv: P.cv, ax: (cx - cy)*TW - P.ox, ay: (cx + cy)*TH - P.oy, sh: P.sh, shx: P.sh ? (cx - cy)*TW - P.sh.ox : 0, shy: P.sh ? (cx + cy)*TH - P.sh.oy : 0};
  GO.set(k, A); return A; }
export const destrierReady = (look, dir) => GO.has('ds' + look + ':' + dir);
/* a coach on the move (iq-m5-196): the four ways it can face, two strides each, as cartArt */
export function coachArt(v, dir, frame){ const k = 'coach:' + v + ':' + dir + ':' + frame; let A = GO.get(k); if (A) return A;
  const md = MODELS.coachgo((v << 1 | frame) & 255, 7), mid = 1.6;
  let S = md.solids; if (dir === 1 || dir === 3) S = S.map(swapXY);
  if (dir === 2 || dir === 3){ const ax = dir === 2 ? 0 : 1; S = S.map(s => mirror(s, ax, mid*2)); }
  const P = paintModel({w: dir % 2 ? 1 : 4, h: dir % 2 ? 4 : 1, solids: S, seed: 9, noShadow: false});
  const cx = dir % 2 ? .5 : mid, cy = dir % 2 ? mid : .5; A = {cv: P.cv, ax: (cx - cy)*TW - P.ox, ay: (cx + cy)*TH - P.oy, sh: P.sh, shx: P.sh ? (cx - cy)*TW - P.sh.ox : 0, shy: P.sh ? (cx + cy)*TH - P.sh.oy : 0};
  GO.set(k, A); return A; }
function mirror(s, ax, L){ const t = Object.assign({}, s), m = L*K;            // reflect x (ax 0) or y (ax 1) about L/2
  const b = s.bb.slice(); if (ax === 0){ b[0] = L - s.bb[3]; b[3] = L - s.bb[0]; } else { b[1] = L - s.bb[4]; b[4] = L - s.bb[1]; } t.bb = b;
  if (s.k === 'poly') t.pl = s.pl.map(p => ax === 0 ? [-p[0], p[1], p[2], p[3] - p[0]*m] : [p[0], -p[1], p[2], p[3] - p[1]*m]);
  else if (s.k === 'cone'){ if (ax === 0) t.cx = m - s.cx; else t.cy = m - s.cy; }
  else if (s.k === 'ell'){ t.c = s.c.slice(); t.c[ax] = m - s.c[ax]; }
  else if (s.k === 'rod'){ t.p = s.p.slice(); t.p[ax] = m - s.p[ax]; t.a = s.a.slice(); t.a[ax] = -s.a[ax]; }
  if (s.cut) t.cut = s.cut.map(c => mirror(c, ax, L)); return t; }

/* ------------------------------------------------------------------ ground art: decals painted flat into the floor */
const GROUND = {
  veg: (x, y, h) => { const row = Math.floor(y*16/4) % 2, k = hh(Math.floor(x*16/3), Math.floor(y*16/4), h); return row ? (k < .5 ? ['#74b04e', '#9ad070', '#56903a'][Math.floor(k*6) % 3] : k < .6 ? '#c8a050' : null) : (k < .7 ? '#7a5a3a' : '#8e6c48'); },
  crop: (x, y, h) => { const k = hh(Math.floor(x*16/2), Math.floor((x + y)*4), h); return (Math.floor((x - y)*16/3) & 1) ? (k < .5 ? '#e8c860' : '#d4b048') : (k < .6 ? '#c8a040' : '#b08a34'); },
  green: (x, y, h) => { const k = hh(Math.floor(x*16/2), Math.floor((x + y)*4), h); return (Math.floor((x - y)*16/3) & 1) ? (k < .5 ? '#8ec060' : '#78a84c') : (k < .6 ? '#6a9a40' : '#5e8a3a'); },
  plough: (x, y, h) => { const k = hh(Math.floor(x*16), Math.floor(y*16), h); return (Math.floor((x - y)*16/3) & 1) ? (k < .3 ? '#8a6a48' : '#7a5a3a') : '#5e4430'; },
  gravel: (x, y, h) => { const k = hh(Math.floor(x*16), Math.floor(y*16), h); return k < .2 ? '#c8bca4' : k < .5 ? '#dcd2bc' : k < .55 ? '#9a907c' : null; },
  flowers: (x, y, h) => { const k = hh(Math.floor(x*16/2), Math.floor(y*16/2), h); return k < .35 ? ['#f25a6a', '#f2d266', '#ffffff', '#e86aa8', '#9a6ae8'][Math.floor(k*14) % 5] : k < .8 ? '#5a9a3e' : '#447a30'; },
  mound: (x, y, h) => { const dx = x - .5, dy = y - .55; return dx*dx/.06 + dy*dy/.12 < 1 ? (hh(Math.floor(x*16), Math.floor(y*16), h) < .3 ? '#6a9a46' : '#7aaa52') : null; },
  path: (x, y, h) => { const k = hh(Math.floor(x*16), Math.floor(y*16), h); return k < .5 ? '#b89a6a' : k < .8 ? '#a88a5c' : k < .86 ? '#8e744c' : null; },
};
export const GROUND_KINDS = Object.keys(GROUND);
const GD = new Map();
/* a ground decal 'g_<kind>' (variant v): a canvas the size of a tile, drawn with its top corner at the tile's top corner */
export function groundArt(type, v){ const k = type + ':' + (v | 0); let C = GD.get(k); if (C) return C;
  const fn = GROUND[type.slice(2)]; if (!fn) return null; const cv = document.createElement('canvas'); cv.width = 32; cv.height = 16; const q = cv.getContext('2d'), im = q.createImageData(32, 16), u = new Uint32Array(im.data.buffer);
  for (let py = 0; py < 16; py++) for (let px = 0; px < 32; px++){ const sx = px - 16 + .5, sy = py + .5, x = (sy/8 + sx/16)/2, y = (sy/8 - sx/16)/2; if (x < 0 || y < 0 || x >= 1 || y >= 1) continue;
    const c = fn(x, y, v | 0); if (c){ const [r, g, b] = hexRGB(c); u[py*32 + px] = pack(r, g, b); } }
  q.putImageData(im, 0, 0); GD.set(k, cv); return cv; }
const artKey = (type, v) => { const r = rotOf(type, v); return type + ':' + lookOf(v) + (r ? '@' + r : ''); };
export const artReady = (type, v, cond, season, pose) => { const off = unlitOf(season); if (off) season = season.replace(UNLIT, '') || null;
  const t = modelOf(type), c = cond === 'burned' || cond === 'ruined' ? cond : '';
  return ART.has(artKey(t, v) + (c ? ':' + c : '') + (season && season !== 'cinder' && SEASONAL.has(t) && season !== 'summer' ? '~' + season : '') + (season === 'cinder' ? '#c' : '') + (off ? '!u' : '') + (pose ? '%' + pose : '') + (noBloom(t, v | 0, season) ? '^g' : '') + (snowCapped(t, season, c) ? '*s' : '')); };
/* a model's solids as art() would paint them in a season, unpainted (the policing: tools/police/snow336k.mjs) */
export function seasonSolids(type, v, season){ type = modelOf(type); v = v | 0; const se = season && season !== 'cinder' && SEASONAL.has(type) && season !== 'summer' ? season : '', lk = lookOf(v), md = MODELS[type](type === 'fir' && se === 'winter' ? lk | 1 : lk, hashSeed('prop', type, lk), '', 0);
  let S = md.solids; if (noBloom(type, v, season)) S = unbloomed(S); if (se) S = seasonal(S, se, hashSeed(type, lk)); return {solids: S, cap: snowCapped(type, season, '')}; }
/* blossom only in spring (iq-m5-336k, the user: blossom trees flowered pink in Deepwinter): a blossom tree, and a fruit
   tree drawn in flower, out of spring in green leaf (autumn and winter then turn it as they turn the rest) */
const BLOOMS = new Set(['blossom', 'wblossom', 'petal']);
function noBloom(type, v, season){ if (season === 'spring') return false; return type === 'blossomtree' || (type === 'fruittree' && (v | 0) % 4 === 3); }
function unbloomed(S){ return S.map(q => { if (!BLOOMS.has(q.m) && !(q.dots && BLOOMS.has(q.dots[0]))) return q; const t = Object.assign({}, q); if (BLOOMS.has(q.m)) t.m = 'leaf'; if (q.dots && BLOOMS.has(q.dots[0])) t.dots = ['leaf', q.dots[1]]; return t; }); }
/* snow on what stands out of doors in winter (iq-m5-336k): every surface that faces up (a wall's coping, a lamp's cap, a
   cart's bed, a well's roof, a bench, a hedge's top, a bare bough) white, broken a little; never on what is alight, nor
   on what is burned */
const NO_CAP = new Set(['fire', 'firepit', 'campfire', 'brazier', 'bonfire', 'forge', 'furnace', 'oven', 'pond', 'fountain', 'well_water']);
function snowCapped(type, season, c){ return !!season && /(^|\s)winter(\s|$)/.test(season) && !c && !NO_CAP.has(type); }
/* a lamp put out (iq-m5-086, the audit: "street lamps lit at noon"): the look 'unlit' (or 'cinder unlit'), its flame's
   glowing glass as cold glass by day, an oven's fire mouth dark; the same model otherwise (a material swap) */
const UNLIT = /\s?unlit$/;
const unlitOf = season => typeof season === 'string' && UNLIT.test(season);
export const unlitLook = unlitOf;      // (the policing checks the lamps have it: tools/police/towns86.mjs)
function unlit(S, type){ const to = /lamp|lantern/.test(type) ? 'lampglass' : 'soot'; return S.map(q => q.m === 'fire' ? Object.assign({}, q, {m: to}) : q); }
/* the Cinder Reach's look on a town's things (iq-m5-085, Cinderhold: "dark stone, slate and iron"): its stone the dark
   stone its houses are built of, its limestone the paler dressed stone of their quoins, mortar and rubble grey with ash,
   a tiled roof slated; the same model otherwise (the state is a material swap, never a redrawing) */
const CINDER_MAT = {stone: 'basalt', pale: 'trimstone', lime: 'trimstone', rstone: 'rbasalt', rstone2: 'rbasalt', rstone3: 'rbasalt', rnew: 'rbasalt', mortar: 'ash', tile: 'slate'};
/* (iq-m5-145) the stalls', booths' and market carts' cloths in the Reach's own darker dyes: their awnings, skirts, hems
   and trader's boards; the goods on them keep their colours */
const CINDER_CLOTH = Object.assign({red: 'cred', green: 'cgreen', blue: 'cblue', purple: 'cpurple', ochre: 'cochre', cream: 'ccream'}, CINDER_MAT), CLOTHED = new Set(['stall', 'booth', 'marketcart', 'trestle', 'tradebooth']);
function cindered(S, cloth){ const T = cloth ? CINDER_CLOTH : CINDER_MAT; return S.map(q => { const m = T[q.m]; if (!m && !q.cut) return q; const t = Object.assign({}, q); if (m) t.m = m; if (q.cut) t.cut = cindered(q.cut, cloth); return t; }); }
export const cartReady = (v, dir, frame) => GO.has(v + ':' + dir + ':' + frame);

/* the north's own props (M6.7, iq-m5-352): view/northprops.js */
export const DUN_BUILD = dunProps(MODELS, {box, cyl, cone, ell, rod, sph, hh});
export const TRAP_BUILD = trapProps(MODELS, {box, cyl, cone, ell, rod, sph});
export const GATE_BUILD = gateProps(MODELS, {box, cyl, cone, ell, rod, sph, MAT, R5});
export const DOOR_BUILD = doorProps(MODELS, {box, cyl, cone, rod, sph});
export const ESTATE_GATE_BUILD = estateGateProps(MODELS, {box});
hedgeProps(MODELS, MAT, {polyOf, box, rod, ell, R5, hh, K});
boundProps(MODELS, {box, cyl, cone, ell, rod, obox, hh, K});      /* (the yards' boundaries by country, world growth 6) */
export const LONG_BUILD = longProps(MODELS, {box, cyl, cone, ell, rod, sph, hh, MAT, R5});
/* a material from a colour of the guild's livery (R10b's banners, sim/livery.js guildCols): its five tones, made once */
export function hexMat(hex){ const k = 'hx' + hex; if (!MAT[k]){ const [r, g, b] = hexRGB(hex); MAT[k] = {r: [1.18, 1, .82, .64, .46].map(f => [Math.min(255, r*f), Math.min(255, g*f), Math.min(255, b*f)])}; } return k; }
export const RANGE_BUILD = rangeModels({box, cyl, cone, rod, polyOf, ell, obox, K, hexMat});
export const NORTH_BUILD = northProps(MODELS, MAT, {box, cyl, cone, ell, rod, sph, gable, obox, R5, hh, K});
/* twice the art (15 Dec): every zone's new pieces, src/view/more/ */
export const MORE_BUILD = moreProps(MODELS, MAT, {box, cyl, cone, ell, rod, sph, gable, pent, prismN, obox, wedge, gore, R5, hh, K, easeNext, easeLive});      /* (and the herders' felt and hide dwellings, view/buildart.js paintRound) */
/* The Unending's centrepieces (R10, the main session: "the band's centrepiece ... each its own large 3D piece"): one great
   piece in the middle of each band's round hall, five cells by five, three or four people tall over the people round it, each made as the
   band's own thing (a bell pit, an orrery, a pool, a forge, a heart ...): tc_<band>, placed solid by sim/dungeon.js at the
   hall's middle and drawn by view/dundress.js towerPieces */
{ const SX = 5/3, SZ = 2, C0 = 1.5*SX;      /* (drawn on a 5 by 5 footprint and twice as tall: laid out at 3 by 3, scaled by the helpers below; the main session: "a true centrepiece") */
  const cone5 = (x, y, r0, r1, z0, z1, m, o) => cone(x*SX, y*SX, r0*SX, r1*SX, z0*SZ, z1*SZ, m, o), cyl5 = (x, y, r, z0, z1, m, o) => cone5(x, y, r, r, z0, z1, m, o);
  const ell5 = (x, y, z, rx, ry, rz, m, o) => ell(x*SX, y*SX, z*SZ, rx*SX, ry*SX, rz*SZ, m, o), sph5 = (x, y, z, r, m, o) => ell(x*SX, y*SX, z*SZ, r*SX/K, r*SX/K, r*SZ, m, o);
  const rod5 = (p, q, r, m, o) => rod([p[0]*SX, p[1]*SX, p[2]*SZ], [q[0]*SX, q[1]*SX, q[2]*SZ], r*SX, m, o), box5 = (x0, y0, z0, x1, y1, z1, m, o) => box(x0*SX, y0*SX, z0*SZ, x1*SX, y1*SX, z1*SZ, m, o);
  const C3 = 1.5, TAU = Math.PI*2, ring = (n, r, f) => Array.from({length: n}, (_, k) => f(C3 + Math.cos(k/n*TAU)*r, C3 + Math.sin(k/n*TAU)*r, k, k/n*TAU));
const dais = (m, r = 1.35, z = 6) => [cyl5(C, C, r + .1, 0, z*.5, m), cyl5(C, C, r, z*.5, z, m)];
const ln = {noLine: true}, lt = {noShadow: true, noLine: true};
const P = solids => () => ({w: 5, h: 5, solids}), C = C3;
const CENTRES = {
  // the Spire
  oathstair: P([...dais('basalt'), cone5(C, C, .9, .7, 6, 22, 'basalt'), cyl5(C, C, .62, 18, 23, 'ember', lt), ...ring(6, .78, (x, y) => rod5([x, y, 6], [x, y, 46], 1.6, 'iron')), ...ring(6, .78, (x, y) => cone5(x, y, .06, .02, 46, 52, 'fire', lt)), sph5(C, C, 36, 5, 'fire', lt)]),
  belfries: P([cyl5(C, C, 1.3, 0, 4, 'stone', {cut: [cyl5(C, C, 1.05, 1, 20, 'stone')]}), cyl5(C, C, 1.05, 0, 1.2, 'black', lt), ...[[.4, .4], [2.6, .4], [.4, 2.6], [2.6, 2.6]].map(([x, y]) => box5(x - .12, y - .12, 0, x + .12, y + .12, 78, 'oak')),
    box5(.3, 1.4, 76, 2.7, 1.6, 82, 'oak'), box5(1.4, .3, 76, 1.6, 2.7, 82, 'oak'), cone5(C, C, .18, .78, 70, 30, 'bronze'), ell5(C, C, 30, .8, .8, 2.5, 'bronze'), sph5(C, C, 26, 3, 'iron'), rod5([C, C, 76], [C, C, 70], 1.2, 'iron'), ...ring(12, 1.32, (x, y) => rod5([x, y, 4], [x, y, 13], .5, 'iron', ln)), cone5(C, C, 1.33, 1.33, 12.6, 13.4, 'iron', {cut: [cyl5(C, C, 1.27, 10, 16, 'iron')]})]),      // (a railed pit under the bell)
  gardens: P([cyl5(C, C, 1.35, 0, 5, 'stone', {cut: [cyl5(C, C, 1.1, 2, 9, 'stone')]}), cyl5(C, C, 1.1, 2, 4.5, 'earth', ln), cone5(C, C, .32, .22, 4, 40, 'bark'), ...ring(5, .3, (x, y, k, a) => rod5([C, C, 34], [C + Math.cos(a)*.9, C + Math.sin(a)*.9, 50 + k*2], 2, 'bark')),
    ...ring(7, .85, (x, y, k) => ell5(x, y, 52 + (k % 3)*4, .45, .45, 12, k % 2 ? 'oakleaf' : 'blossom')), ell5(C, C, 62, .7, .7, 14, 'oakleaf')]),
  cloisters: P([...dais('marble'), box5(.75, 1.05, 6, 2.25, 1.95, 22, 'marble'), box5(.7, 1, 22, 2.3, 2, 25, 'gold'), box5(1.1, 1.2, 25, 1.9, 1.8, 38, 'marble'), cone5(C, C, .32, 0, 38, 56, 'gold'),
    ...ring(8, 1.2, (x, y) => cyl5(x, y, .05, 6, 14, 'cream')), ...ring(8, 1.2, (x, y) => sph5(x, y, 15, 1, 'fire', lt)), box5(1.2, 1.02, 10, 1.8, 1.04, 20, 'cred', lt)]),
  stormcrown: P([...dais('stone'), cyl5(C, C, .45, 6, 70, 'iron'), ...Array.from({length: 12}, (_, j) => cyl5(C, C, .62 - j*.018, 10 + j*5, 12 + j*5, 'brass')), sph5(C, C, 76, 7, 'pblue', lt), ...ring(4, 1.15, (x, y) => rod5([x, y, 6], [x, y, 40], 1.4, 'iron')), ...ring(4, 1.15, (x, y) => rod5([x, y, 40], [C, C, 66], .6, 'brass', ln))]),
  heights: P([cyl5(C, C, 1.35, 0, 7, 'ice', {cut: [cyl5(C, C, 1.15, 3, 12, 'ice')]}), cyl5(C, C, 1.15, 3, 5, 'pblue', lt), cone5(C, C, .5, .18, 5, 34, 'ice'), ell5(C, C, 36, .55, .55, 5, 'ice'), cone5(C, C, .14, 0, 40, 62, 'ice'),
    ...ring(8, .5, (x, y) => cone5(x, y, .06, 0, 33, 22, 'ice', ln)), ...ring(6, 1.05, (x, y, k) => cone5(x, y, .14, 0, 5, 16 + (k % 3)*6, 'ice'))]),
  orrery: P([...dais('brass', 1.35, 5), cyl5(C, C, .1, 5, 60, 'brass'), sph5(C, C, 60, 9, 'lampglass', lt), ell5(C, C, 60, 1.25, 1.25, 1.4, 'brass', {cut: [ell5(C, C, 60, 1.15, 1.15, 3, 'brass')]}),
    ell5(C, C, 60, 1.25, .12, 22, 'gold', {cut: [ell5(C, C, 60, 1.15, .02, 20, 'gold')]}), ...[[.4, .9, 64, 3, 'cblue'], [2.5, 1.9, 54, 3.6, 'cred'], [1.2, 2.6, 70, 2.4, 'marble'], [2.2, .5, 50, 2.6, 'saffron']].map(([x, y, z, r, m]) => sph5(x, y, z, r, m)),
    ...[[.4, .9, 64], [2.5, 1.9, 54], [1.2, 2.6, 70], [2.2, .5, 50]].map(([x, y, z]) => rod5([C, C, 60], [x, y, z], .4, 'brass', ln))]),
  shattered: P([...ring(5, 1.05, (x, y, k) => ell5(x, y, 2, .3, .26, 3 + k, 'stone')), ell5(C, C, 44, .95, .85, 14, 'stone'), cone5(C, C, .7, .1, 34, 12, 'stone'), box5(1.1, 1.1, 56, 1.9, 1.9, 74, 'stone'), box5(1.05, 1.05, 72, 1.95, 1.95, 76, 'stone'),
    ...ring(4, 1.25, (x, y) => rod5([x, y, 0], [C + (x - C)*.5, C + (y - C)*.5, 46], .8, 'iron', ln)), ell5(C, C, 30, .9, .9, 1, 'black', lt)]),
  sunward: P([...dais('marble', 1.35, 8), box5(.55, .55, 8, 2.45, 2.45, 12, 'cred'), box5(1, 1.3, 12, 2, 2.1, 24, 'gold'), box5(1, 2, 24, 2, 2.2, 66, 'gold'), box5(.95, 1.3, 24, 1.1, 2.1, 36, 'gold'), box5(1.9, 1.3, 24, 2.05, 2.1, 36, 'gold'),
    ell5(C, 2.15, 70, .65, .1, 10, 'goldleaf'), ...ring(12, .72, (x, y, k, a) => rod5([C, 2.15, 66], [C + Math.cos(a)*.7, 2.15, 66 + Math.sin(a)*14], .5, 'gold', ln))]),
  crown: P([...dais('marble'), cone5(C, C, .9, .55, 6, 20, 'marble'), cyl5(C, C, .55, 20, 26, 'gold'), ...ring(8, .5, (x, y) => cone5(x, y, .1, 0, 26, 40, 'gold')), sph5(C, C, 34, 6, 'lampglass', lt), ...ring(5, 1.2, (x, y) => cone5(x, y, .12, .04, 6, 30, 'marble')), ...ring(5, 1.2, (x, y) => sph5(x, y, 32, 2, 'pblue', lt))]),
  // the Roots
  underash: P([box5(.2, .5, 0, 2.8, 2.5, 18, 'basalt', {cut: [box5(.8, .3, 4, 2.2, 1.4, 15, 'basalt')]}), box5(.85, .5, 4, 2.15, 1.4, 9, 'ember', lt), cone5(C, 1.5, .7, .3, 18, 52, 'basalt'), cyl5(C, 1.5, .3, 52, 60, 'soot'), cyl5(C, 1.5, .26, 60, 110, 'basalt'),      /* (the chimney up into the dark) */ box5(.2, 2.3, 18, 1, 2.9, 30, 'iron'), box5(2.1, 2.4, 0, 2.8, 2.9, 12, 'iron'), box5(1.9, 2.3, 12, 3, 2.95, 15, 'iron')]),
  roothalls: P([...ring(7, .9, (x, y, k, a) => rod5([C + Math.cos(a)*1.4, C + Math.sin(a)*1.4, 0], [C + Math.cos(a + .5)*.3, C + Math.sin(a + .5)*.3, 60], 4, 'bark')), ell5(C, C, 46, .55, .55, 16, 'bark'), ...ring(4, .4, (x, y) => sph5(x, y, 26, 4, 'cream', ln)), ell5(C, C, 0, 1.3, 1.3, 2, 'earth', lt)]),
  undercroft: P([cyl5(C, C, 1.35, 0, 8, 'stone', {cut: [cyl5(C, C, 1.15, 3, 12, 'stone')]}), cyl5(C, C, 1.15, 3, 6.5, 'dwater', lt), box5(.95, .9, 6, 2.05, 2.1, 16, 'stone'), box5(1, .95, 16, 2, 2.05, 22, 'wood'), ...ring(4, 1.25, (x, y) => rod5([x, y, 8], [x, y, 60], 1.6, 'iron')), ...ring(4, 1.25, (x, y) => rod5([x, y, 56], [C, C, 22], .6, 'iron', ln)), ...ring(8, 1.25, (x, y) => ell5(x, y, 7, .12, .08, 1, 'moss', ln))]),
  orchards: P([ell5(C, C, 0, 1.25, 1.2, 6, 'cream'), cone5(C, C, .32, .18, 4, 44, 'pale'), ...ring(6, .3, (x, y, k, a) => rod5([C, C, 36], [C + Math.cos(a)*1.1, C + Math.sin(a)*1.1, 50 + (k % 2)*8], 2, 'pale')), ...ring(6, 1.1, (x, y, k, a) => sph5(C + Math.cos(a)*1.1, C + Math.sin(a)*1.1, 48 + (k % 2)*8, 2.6, 'cream')), ...ring(5, .9, (x, y) => sph5(x, y, 5, 2.4, 'pale'))]),
  lightless: P([cyl5(C, C, 1.3, 0, 5, 'stone', {cut: [cyl5(C, C, 1.05, 1, 10, 'stone')]}), cyl5(C, C, 1.05, 0, 1.2, 'black', lt), ...[[.35, .35], [2.65, .35], [.35, 2.65], [2.65, 2.65]].map(([x, y]) => rod5([x, y, 0], [C, C, 72], 2, 'pittimber')), cyl5(C, C, .3, 64, 72, 'iron'), rod5([C, C, 68], [C, C, 14], .4, 'rope', ln), box5(1.25, 1.25, 8, 1.75, 1.75, 14, 'pittimber'), sph5(2.3, .9, 8, 2, 'lampglass', lt)]),
  lungs: P([ell5(C, C, 0, 1.3, 1.2, 8, 'skin'), ...ring(7, 1, (x, y, k, a) => rod5([C + Math.cos(a)*1.25, C + Math.sin(a)*1.25, 2], [C + Math.cos(a)*.35, C + Math.sin(a)*.35, 62], 2.4, 'cream')), ell5(C, C, 30, .6, .5, 16, 'red'), ell5(C, C, 30, .5, .42, 13, 'skin')]),
  veins: P([ell5(C, C, 0, 1.35, 1.3, 3, 'basalt'), cone5(C, C, 1.1, .45, 0, 30, 'basalt', {cut: [cone5(C, C, .35, .5, 22, 32, 'basalt')]}), cyl5(C, C, .45, 28, 30, 'ember', lt), sph5(C, C, 40, 5, 'fire', lt), ...ring(5, 1.05, (x, y, k, a) => rod5([C + Math.cos(a)*.4, C + Math.sin(a)*.4, 10], [x, y, .5], 1.4, 'ember', lt))]),
  mirror: P([...dais('basalt'), box5(.7, 1.3, 6, 2.3, 1.7, 10, 'basalt'), box5(.75, 1.4, 10, .95, 1.6, 74, 'basalt'), box5(2.05, 1.4, 10, 2.25, 1.6, 74, 'basalt'), box5(.75, 1.4, 70, 2.25, 1.6, 78, 'basalt'), box5(.95, 1.47, 10, 2.05, 1.53, 70, 'black', ln), box5(1, 1.44, 14, 1.2, 1.46, 66, 'cpurple', lt)]),
  cistern: P([cyl5(C, C, 1.35, 0, 7, 'stone', {cut: [cyl5(C, C, 1.15, 3, 12, 'stone')]}), cyl5(C, C, 1.15, 3, 6, 'dwater', lt), cyl5(C, C, .22, 5, 30, 'stone'), ell5(C, C, 30, .7, .7, 4, 'stone', {cut: [ell5(C, C, 33, .6, .6, 3, 'stone')]}), ell5(C, C, 31, .58, .58, 1, 'pblue', lt), sph5(C, C, 48, 5, 'marble'), ell5(C + .08, C, 48, .1, .1, 5.2, 'pblue', lt)]),
  heart: P([ell5(C, C, 0, 1.3, 1.25, 6, 'stone'), ...ring(6, 1.05, (x, y, k, a) => rod5([x, y, 2], [C, C, 36], 2.2, 'rootglow', ln)), ell5(C, C, 38, .62, .55, 18, 'red'), ell5(C - .15, C - .1, 44, .3, .26, 8, 'skin'), ...ring(3, .6, (x, y, k, a) => rod5([C, C, 50], [C + Math.cos(a)*.6, C + Math.sin(a)*.6, 70], 1.8, 'red'))])};
for (const [b, f] of Object.entries(CENTRES)) MODELS['tc_' + b] = f; }
