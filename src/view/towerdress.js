/* The Unending's bands as built (R10, the main session after U7: each band's own walls, floor and props, through the World
   Builder): a band's wall style (read by view/wallart.js wallStyle when the floor's `where.band` names it), its floor's
   tone and air (view/settinglook.js floorLook) and two pieces of its own standing in its rooms (view/dundress.js, the
   models in view/propart.js). A far band (sim/climb.js farBand) dresses as the first band of its pairing (`crest`).
   Pure data; view only. */
const W = (ramp, o) => Object.assign({ramp}, o);
export const TOWER_WALLS = {
  // the Spire: black oath-stone with ember seams; bell-tower ashlar weathered by wind; garden terraces held in roots;
  // pale cloister stone with lit glass; copper-green stone streaked by storms; rimed choir stone; brass-banded orrery
  // masonry; broken sky-islands' bedded rock; gilded white court stone; the Crown's starlit marble
  tw_oathstair: W(['#5a5258', '#443e44', '#322d33', '#231f25', '#151217'], {mortar: '#0e0b10', ch: 7, bl: [9, 14], soot: .4, ember: .55, seams: .35, seamCol: [[255, 200, 140], [240, 110, 50], 'rgba(255,120,50,.25)'], cracks: .4, chips: .25, fx: {carve: 3, sigil: 2}}),
  tw_belfries: W(['#c8bca6', '#a69a86', '#837966', '#625a4c', '#403a32'], {ch: 7, bl: [10, 15], lichen: .45, cracks: .35, chips: .4, fx: {slit: 3, ring: 2}}),
  tw_gardens: W(['#d6d0b8', '#b4ae96', '#8f8a76', '#6a6656', '#46433a'], {ch: 7, bl: [8, 13], roots: .8, moss: .55, ivy: .6, cracks: .4, fx: {niche: 2}}),
  tw_cloisters: W(['#f2ece0', '#d6cebc', '#b2a994', '#88806e', '#5e584c'], {ch: 8, bl: [9, 14], cracks: .2, chips: .15, seams: .25, seamCol: [[255, 230, 200], [210, 120, 220], 'rgba(220,150,255,.22)'], fx: {niche: 3, carve: 3, sconce: 1}}),
  tw_stormcrown: W(['#8aa49a', '#6c867c', '#526a62', '#3a4e48', '#24322e'], {ch: 6, bl: [8, 12], damp: .6, cracks: .4, seams: .3, seamCol: [[220, 240, 255], [130, 190, 255], 'rgba(140,200,255,.25)'], fx: {ring: 3, slit: 1}}),
  tw_heights: W(['#e4eef8', '#b8cce0', '#8ea8c6', '#6882a4', '#465c7e'], {ch: 7, bl: [9, 13], rime: true, glaze: .35, cracks: .3, fx: {niche: 3}}),
  tw_orrery: W(['#b8a88c', '#96866c', '#74664e', '#544834', '#382e20'], {ch: 6, bl: [10, 16], cracks: .2, chips: .2, lampglow: true, fx: {lampniche: 3, ring: 2}}),
  tw_shattered: W(['#b8bcc4', '#9498a2', '#72767e', '#52565e', '#363a42'], {strata: true, lichen: .4, cracks: .6, fx: {}}),
  tw_sunward: W(['#fff6dc', '#eadcae', '#cdb67a', '#a88c4e', '#76602e'], {ch: 8, bl: [10, 15], cracks: .15, chips: .1, fx: {carve: 4, sconce: 2}}),
  tw_crown: W(['#f4f2fa', '#d4d0e4', '#ada8c8', '#8682a6', '#5c5a7c'], {ch: 9, bl: [12, 18], seams: .3, seamCol: [[255, 255, 240], [200, 210, 255], 'rgba(220,230,255,.3)'], fx: {carve: 2}}),
  // the Roots: the Ash King's cinder-black works; split masonry held in grey roots; drowned green stone; bone-pale orchard
  // walls; raw lightless rock; flesh-veined stone that breathes; basalt with lava seams; black glass; wet moonlit stone;
  // the heart's living violet-veined stone
  tw_underash: W(['#6a5e58', '#4e4440', '#3a322f', '#282220', '#181413'], {mortar: '#100c0b', ch: 6, bl: [8, 12], soot: .7, ember: .6, cracks: .5, chips: .35, fx: {sigil: 2, ring: 2}}),
  tw_roothalls: W(['#9a9690', '#7a7670', '#5e5a56', '#44413e', '#2c2a28'], {ch: 7, bl: [8, 13], roots: .95, cracks: .7, chips: .4, moss: .3, fx: {niche: 1}}),
  tw_undercroft: W(['#7e927e', '#627662', '#4a5c4a', '#364436', '#222c22'], {ch: 6, bl: [7, 11], damp: .9, moss: .6, tide: true, fx: {ring: 3, drain: 2}}),
  tw_orchards: W(['#e0d8c4', '#c0b6a0', '#9c927e', '#766e5e', '#4e4840'], {ch: 6, bl: [6, 10], cracks: .4, chips: .3, fx: {niche: 4}}),
  tw_lightless: W(['#4a4a54', '#383842', '#2a2a32', '#1e1e24', '#121216'], {rock: true, fx: {}}),
  tw_lungs: W(['#a48a8e', '#866e72', '#6a5458', '#4e3c40', '#32262a'], {ch: 7, bl: [9, 14], seams: .6, seamCol: [[240, 200, 255], [180, 110, 230], 'rgba(190,120,240,.28)'], damp: .5, fx: {}}),
  tw_veins: W(['#4e4448', '#3a3236', '#2a2428', '#1c181a', '#100d0e'], {rock: true, seams: .7, seamCol: [[255, 220, 150], [255, 120, 40], 'rgba(255,120,40,.32)'], cracks: .5, fx: {}, fp: .2}),
  tw_mirror: W(['#4c4a5a', '#363444', '#262434', '#1a1826', '#0e0c18'], {ch: 10, bl: [12, 18], glaze: .12, cracks: .25, fx: {}}),
  tw_cistern: W(['#8a98a8', '#6c7a8c', '#525e70', '#3a4454', '#242c38'], {ch: 7, bl: [9, 14], damp: .8, tide: true, moss: .3, fx: {ring: 2, niche: 1}}),
  tw_heart: W(['#8a7e96', '#6c6078', '#52465e', '#3a3044', '#241c2c'], {rock: true, seams: .8, seamCol: [[240, 210, 255], [170, 90, 240], 'rgba(180,100,255,.32)'], roots: .6, fx: {}, fp: .22})};
/* each band's floor tone [r, g, b, a] and air, and its two pieces (models in view/propart.js) with the dressing kind its
   loose litter is drawn from (view/dundress.js KINDS) */
export const TOWER_BANDS = {
  oathstair: {floor: [70, 60, 62, .3], air: 'rgb(62,48,46)', props: ['oathlectern', 'ashbrazier'], base: 'cult'},
  belfries: {floor: [120, 110, 96, .2], air: 'rgb(84,80,78)', props: ['towerbell', 'ropepost'], base: 'fort'},
  gardens: {floor: [92, 110, 72, .26], air: 'rgb(74,86,70)', props: ['rooturn', 'trellis'], base: 'fey'},
  cloisters: {floor: [150, 140, 128, .18], air: 'rgb(90,82,96)', props: ['choirlectern', 'glasspane'], base: 'temple'},
  stormcrown: {floor: [76, 98, 92, .26], air: 'rgb(60,74,84)', props: ['lightningrod', 'coilpost'], base: 'fort'},
  heights: {floor: [160, 180, 204, .26], air: 'rgb(84,96,120)', props: ['choirstall', 'iciclecol'], base: 'frost'},
  orrery: {floor: [118, 100, 74, .24], air: 'rgb(82,70,54)', props: ['gearwheel', 'orrerysphere'], base: 'fort'},
  shattered: {floor: [112, 116, 124, .22], air: 'rgb(90,100,118)', props: ['chainbollard', 'plankpile'], base: 'fort'},
  sunward: {floor: [190, 168, 110, .24], air: 'rgb(110,100,72)', props: ['emptythrone', 'gildedurn'], base: 'temple'},
  crown: {floor: [176, 172, 200, .22], air: 'rgb(80,82,112)', props: ['starlantern', 'cloudplinth'], base: 'temple'},
  underash: {floor: [60, 52, 48, .32], air: 'rgb(64,46,40)', props: ['ashanvil', 'cinderheap'], base: 'cult'},
  roothalls: {floor: [92, 86, 76, .26], air: 'rgb(62,58,52)', props: ['rootpillar', 'eggsacs'], base: 'crypt'},
  undercroft: {floor: [62, 80, 66, .3], air: 'rgb(50,64,58)', props: ['chaincoffin', 'mooringpost'], base: 'sewer'},
  orchards: {floor: [138, 128, 108, .22], air: 'rgb(72,68,62)', props: ['bonetree', 'bonebasket'], base: 'crypt'},
  lightless: {floor: [40, 40, 48, .4], air: 'rgb(22,22,30)', props: ['minerlamp', 'oretub'], base: 'mine'},
  lungs: {floor: [110, 84, 92, .3], air: 'rgb(70,52,64)', props: ['fleshpillar', 'ventmouth'], base: 'crypt'},
  veins: {floor: [62, 48, 46, .34], air: 'rgb(82,44,30)', props: ['veinforge', 'lavacrack'], base: 'cult'},
  mirror: {floor: [44, 42, 58, .36], air: 'rgb(40,38,58)', props: ['blackmirror', 'glassshards'], base: 'crypt'},
  cistern: {floor: [70, 84, 100, .3], air: 'rgb(54,64,84)', props: ['moonbasin', 'shellheap'], base: 'sewer'},
  heart: {floor: [86, 64, 104, .34], air: 'rgb(60,40,80)', props: ['heartvein', 'mawstone'], base: 'crypt'}};
/* a floor's band key: its own, or a far band's first band (its crest) */
export const bandKey = where => { const b = where && where.band; if (!b) return null; if (TOWER_BANDS[b]) return b; const k = String(b).split(':')[1]; return TOWER_BANDS[k] ? k : null; };
