/* The Unending's bands as built (R10, the main session after U7: each band's own walls, floor and props, through the World
   Builder): a band's wall style (read by view/wallart.js wallStyle when the floor's `where.band` names it), its floor's
   tone and air (view/settinglook.js floorLook) and three pieces of its own standing in its rooms (view/dundress.js, the
   models in view/propart.js). A far band (sim/climb.js farBand) dresses as the first band of its pairing (`crest`).
   Pure data; view only. */
const W = (ramp, o) => Object.assign({ramp}, o);
export const TOWER_WALLS = {
  // the Spire: black oath-stone with ember seams; bell-tower ashlar weathered by wind; garden terraces held in roots;
  // pale cloister stone with lit glass; copper-green stone streaked by storms; rimed choir stone; brass-banded orrery
  // masonry; broken sky-islands' bedded rock; gilded white court stone; the Crown's starlit marble
  tw_oathstair: W(['#5a5258', '#443e44', '#322d33', '#231f25', '#151217'], {mortar: '#0e0b10', ch: 7, bl: [9, 14], soot: .4, ember: .55, seams: .35, seamCol: [[255, 200, 140], [240, 110, 50], 'rgba(255,120,50,.25)'], cracks: .4, chips: .25, fx: {carve: 3, sigil: 2}}),
  tw_belfries: W(['#c8bca6', '#a69a86', '#837966', '#625a4c', '#403a32'], {ch: 7, bl: [10, 15], lichen: .45, cracks: .35, chips: .4, build: {k: 'timber', brace: true, louvre: true, rope: true}, fx: {}}),
  tw_gardens: W(['#c6bea4', '#a49c84', '#807a66', '#5e5a4c', '#3e3b32'], {ch: 7, bl: [8, 13], moss: .8, cracks: .6, chips: .5, build: {k: 'vines', crumble: true, planter: true, wide: 1.6, stem: [[96, 78, 44], [72, 56, 30], [50, 38, 20], [32, 24, 14]], leaf: [[118, 168, 70], [82, 132, 50], [56, 98, 38], [36, 66, 28]]}, fx: {}}),
  tw_cloisters: W(['#f2ece0', '#d6cebc', '#b2a994', '#88806e', '#5e584c'], {ch: 8, bl: [9, 14], cracks: .2, chips: .15, fxGlow: true, seamCol: [0, 0, 'rgba(255,220,170,.22)'], build: {k: 'arcade', point: true, spring: .42, fill: 'glass', glass: [[200, 40, 60], [40, 80, 190], [230, 180, 50], [60, 150, 80], [140, 60, 170]]}, fx: {}}),
  tw_stormcrown: W(['#8aa49a', '#6c867c', '#526a62', '#3a4e48', '#24322e'], {ch: 6, bl: [8, 12], damp: .6, cracks: .4, seams: .5, seamCol: [[220, 240, 255], [130, 190, 255], 'rgba(140,200,255,.25)'], build: {k: 'brass', rods: true, metal: [[150, 220, 190], [96, 176, 146], [62, 128, 104], [36, 80, 66]]}, fx: {}}),
  tw_heights: W(['#e4eef8', '#b8cce0', '#8ea8c6', '#6882a4', '#465c7e'], {ch: 7, bl: [9, 13], rime: true, glaze: .35, cracks: .3, fx: {niche: 3}}),
  tw_orrery: W(['#b8a88c', '#96866c', '#74664e', '#544834', '#382e20'], {ch: 6, bl: [10, 16], cracks: .2, chips: .2, fxGlow: true, seamCol: [0, 0, 'rgba(255,240,180,.3)'], build: {k: 'brass', gears: true, chart: true, metal: [[250, 216, 130], [206, 164, 82], [150, 112, 52], [92, 66, 30]]}, fx: {}}),
  tw_shattered: W(['#b8bcc4', '#9498a2', '#72767e', '#52565e', '#363a42'], {strata: true, lichen: .4, cracks: .6, fx: {}}),
  tw_sunward: W(['#fff6dc', '#eadcae', '#cdb67a', '#a88c4e', '#76602e'], {ch: 8, bl: [10, 15], cracks: .15, chips: .1, build: {k: 'arcade', spring: .5, fill: 'gold'}, fx: {}}),
  tw_crown: W(['#fbfaff', '#e6e4f0', '#c6c2d8', '#9c98b4', '#6e6a88'], {ch: 9, bl: [12, 18], build: {k: 'marble'}, fx: {}}),
  // the Roots: the Ash King's cinder-black works; split masonry held in grey roots; drowned green stone; bone-pale orchard
  // walls; raw lightless rock; flesh-veined stone that breathes; basalt with lava seams; black glass; wet moonlit stone;
  // the heart's living violet-veined stone
  tw_underash: W(['#6a5e58', '#4e4440', '#3a322f', '#282220', '#181413'], {mortar: '#100c0b', ch: 6, bl: [8, 12], soot: .7, ember: .6, cracks: .5, chips: .35, build: {k: 'brass', rods: true, metal: [[130, 124, 128], [92, 86, 92], [62, 56, 62], [36, 32, 36]]}, fx: {}}),
  tw_roothalls: W(['#9a9690', '#7a7670', '#5e5a56', '#44413e', '#2c2a28'], {ch: 7, bl: [8, 13], cracks: .7, chips: .4, moss: .3, build: {k: 'vines', crumble: true, twig: true, wide: 2.2, sway: 4, reach: 1.1, stem: [[150, 140, 126], [116, 106, 94], [82, 74, 64], [52, 46, 40]]}, fx: {}}),
  tw_undercroft: W(['#7e927e', '#627662', '#4a5c4a', '#364436', '#222c22'], {ch: 6, bl: [7, 11], damp: .9, moss: .6, tide: true, build: {k: 'chains'}, fx: {drain: 2}}),
  tw_orchards: W(['#e0d8c4', '#c0b6a0', '#9c927e', '#766e5e', '#4e4840'], {ch: 6, bl: [6, 10], cracks: .4, chips: .3, build: {k: 'ossuary'}, fx: {}}),
  tw_lightless: W(['#4a4a54', '#383842', '#2a2a32', '#1e1e24', '#121216'], {rock: true, build: {k: 'timber', wood: [[120, 92, 62], [90, 66, 42], [64, 46, 28], [42, 30, 18], [26, 18, 12]]}, fx: {lamp: 2}}),
  tw_lungs: W(['#a48a8e', '#866e72', '#6a5458', '#4e3c40', '#32262a'], {ch: 7, bl: [9, 14], damp: .5, build: {k: 'ribs', bone: [[232, 212, 200], [196, 170, 160], [150, 124, 118], [104, 82, 80]], vein: [150, 60, 110]}, fx: {}}),
  tw_veins: W(['#4e4448', '#3a3236', '#2a2428', '#1c181a', '#100d0e'], {rock: true, cracks: .5, fxGlow: true, build: {k: 'vines', glow: true, wide: 1.4, sway: 5, reach: .95, stem: [[255, 230, 140], [255, 150, 50], [210, 80, 24], [130, 40, 14]]}, fx: {}, fp: .2}),
  tw_mirror: W(['#4c4a5a', '#363444', '#262434', '#1a1826', '#0e0c18'], {ch: 10, bl: [12, 18], cracks: .25, build: {k: 'panes', frame: [[150, 130, 160], [104, 88, 116], [70, 58, 80], [44, 36, 52]]}, fx: {}}),
  tw_cistern: W(['#8a98a8', '#6c7a8c', '#525e70', '#3a4454', '#242c38'], {ch: 7, bl: [9, 14], damp: .8, moss: .3, build: {k: 'arcade', spring: .6, fill: 'water'}, fx: {}}),
  tw_heart: W(['#8a7e96', '#6c6078', '#52465e', '#3a3044', '#241c2c'], {rock: true, fxGlow: true, build: {k: 'vines', glow: 2, twig: true, wide: 2.6, sway: 2, reach: 1.1, stem: [[250, 200, 255], [200, 110, 240], [140, 60, 190], [80, 30, 120]]}, fx: {}, fp: .22})};
/* each band's floor tone [r, g, b, a] and air, and its three pieces (models in view/propart.js) with the dressing kind its
   loose litter is drawn from (view/dundress.js KINDS) */
export const TOWER_BANDS = {
  oathstair: {floor: [70, 60, 62, .3], air: 'rgb(62,48,46)', props: ['oathlectern', 'ashbrazier', 'oathstone'], base: 'cult'},
  belfries: {floor: [120, 110, 96, .2], air: 'rgb(84,80,78)', props: ['towerbell', 'ropepost', 'fallenbell'], base: 'fort'},
  gardens: {floor: [92, 110, 72, .26], air: 'rgb(74,86,70)', props: ['rooturn', 'trellis', 'gardenbed'], base: 'fey'},
  cloisters: {floor: [150, 140, 128, .18], air: 'rgb(90,82,96)', props: ['choirlectern', 'glasspane', 'candlestand'], base: 'temple'},
  stormcrown: {floor: [76, 98, 92, .26], air: 'rgb(60,74,84)', props: ['lightningrod', 'coilpost', 'stormcage'], base: 'fort'},
  heights: {floor: [160, 180, 204, .26], air: 'rgb(84,96,120)', props: ['choirstall', 'iciclecol', 'frozenstatue'], base: 'frost'},
  orrery: {floor: [118, 100, 74, .24], air: 'rgb(82,70,54)', props: ['gearwheel', 'orrerysphere', 'telescope'], base: 'fort'},
  shattered: {floor: [112, 116, 124, .22], air: 'rgb(90,100,118)', props: ['chainbollard', 'plankpile', 'skyrock'], base: 'fort'},
  sunward: {floor: [190, 168, 110, .24], air: 'rgb(110,100,72)', props: ['emptythrone', 'gildedurn', 'sunstandard'], base: 'temple'},
  crown: {floor: [176, 172, 200, .22], air: 'rgb(80,82,112)', props: ['starlantern', 'cloudplinth', 'kingstatue'], base: 'temple'},
  underash: {floor: [60, 52, 48, .32], air: 'rgb(64,46,40)', props: ['ashanvil', 'cinderheap', 'quenchtrough'], base: 'cult'},
  roothalls: {floor: [92, 86, 76, .26], air: 'rgb(62,58,52)', props: ['rootpillar', 'eggsacs', 'webframe'], base: 'crypt'},
  undercroft: {floor: [62, 80, 66, .3], air: 'rgb(50,64,58)', props: ['chaincoffin', 'mooringpost', 'sunkboat'], base: 'sewer'},
  orchards: {floor: [138, 128, 108, .22], air: 'rgb(72,68,62)', props: ['bonetree', 'bonebasket', 'skullcairn'], base: 'crypt'},
  lightless: {floor: [40, 40, 48, .4], air: 'rgb(22,22,30)', props: ['minerlamp', 'oretub', 'pitprops'], base: 'mine'},
  lungs: {floor: [110, 84, 92, .3], air: 'rgb(70,52,64)', props: ['fleshpillar', 'ventmouth', 'ribarch'], base: 'crypt'},
  veins: {floor: [62, 48, 46, .34], air: 'rgb(82,44,30)', props: ['veinforge', 'lavacrack', 'magmavent'], base: 'cult'},
  mirror: {floor: [44, 42, 58, .36], air: 'rgb(40,38,58)', props: ['blackmirror', 'glassshards', 'veiledmirror'], base: 'crypt'},
  cistern: {floor: [70, 84, 100, .3], air: 'rgb(54,64,84)', props: ['moonbasin', 'shellheap', 'tidecolumn'], base: 'sewer'},
  heart: {floor: [86, 64, 104, .34], air: 'rgb(60,40,80)', props: ['heartvein', 'mawstone', 'heartsac'], base: 'crypt'}};
/* a floor's band key: its own, or a far band's first band (its crest) */
export const bandKey = where => { const b = where && where.band; if (!b) return null; if (TOWER_BANDS[b]) return b; const k = String(b).split(':')[1]; return TOWER_BANDS[k] ? k : null; };
