/* The Unending's bands as built (R10, the main session after U7: each band's own walls, floor and props, through the World
   Builder): a band's wall style (read by view/wallart.js wallStyle when the floor's `where.band` names it), its floor's
   tone and air (view/settinglook.js floorLook) and three pieces of its own standing in its rooms (view/dundress.js, the
   models in view/propart.js). A far band (sim/climb.js farBand) dresses as the first band of its pairing (`crest`).
   Pure data; view only. */
import { TOWER } from '../world/more/tower.js';      // twice the art (15 Dec): each band's three new pieces
const W = (ramp, o) => Object.assign({ramp, fp: .5, gap: 1, fxGlow: true}, o);
const glow = c => [0, 0, c];      // (a window's light, drawn over it: view/wallart.js)
/* each band's wall (R10, the user: "round walls, since it's a tower"): a thick wall of coursed masonry in the band's own
   stone, its character in what is set into it every block or two (fp, gap): tall windows of its glass, buttresses,
   banners of its colours, its device carved in a panel (EMBLEMS in view/wallart.js), slits, sconces and niches */
export const TOWER_WALLS = {
  // the Spire
  tw_oathstair: W(['#5a5258', '#443e44', '#322d33', '#231f25', '#151217'], {mortar: '#0e0b10', ch: 7, bl: [9, 14], soot: .4, ember: .45, cracks: .3, chips: .25, emblem: 'flame', emCol: [255, 150, 60], banner: [[130, 40, 34], [100, 28, 26], [64, 18, 18]], seamCol: glow('rgba(255,130,60,.25)'), fx: {emblem: 2, buttress: 2, banner: 1, sconce: 2}}),
  tw_belfries: W(['#c8bca6', '#a69a86', '#837966', '#625a4c', '#403a32'], {ch: 7, bl: [10, 15], lichen: .35, cracks: .3, chips: .35, emblem: 'bell', glass: [[180, 200, 220], [150, 170, 200]], seamCol: glow('rgba(220,235,255,.2)'), fx: {window: 3, buttress: 2, emblem: 2, slit: 1}}),
  tw_gardens: W(['#c6bea4', '#a49c84', '#807a66', '#5e5a4c', '#3e3b32'], {ch: 7, bl: [8, 13], moss: .7, ivy: .9, roots: .5, cracks: .5, chips: .5, emblem: 'leaf', fx: {niche: 2, emblem: 2, buttress: 1}}),
  tw_cloisters: W(['#f2ece0', '#d6cebc', '#b2a994', '#88806e', '#5e584c'], {ch: 8, bl: [9, 14], cracks: .15, chips: .15, emblem: 'star', glass: [[200, 40, 60], [40, 80, 190], [230, 180, 50], [60, 150, 80], [140, 60, 170]], seamCol: glow('rgba(255,210,170,.25)'), fx: {window: 4, buttress: 2, emblem: 1}}),
  tw_stormcrown: W(['#8aa49a', '#6c867c', '#526a62', '#3a4e48', '#24322e'], {ch: 6, bl: [8, 12], damp: .6, cracks: .4, emblem: 'bolt', emCol: [200, 240, 255], banner: [[60, 120, 150], [40, 90, 118], [26, 60, 80]], fx: {buttress: 2, emblem: 2, banner: 1, ring: 1, slit: 1}}),
  tw_heights: W(['#e4eef8', '#b8cce0', '#8ea8c6', '#6882a4', '#465c7e'], {ch: 7, bl: [9, 13], rime: true, icefall: true, snowjoint: .45, glaze: .3, cracks: .25, emblem: 'flake', glass: [[200, 230, 255], [160, 200, 240]], seamCol: glow('rgba(200,230,255,.25)'), fx: {window: 2, emblem: 2, buttress: 2}}),
  tw_orrery: W(['#b8a88c', '#96866c', '#74664e', '#544834', '#382e20'], {ch: 6, bl: [10, 16], cracks: .2, chips: .2, emblem: 'gear', emCol: [240, 200, 110], glass: [[40, 50, 110], [70, 60, 140]], seamCol: glow('rgba(255,240,180,.25)'), fx: {emblem: 3, window: 2, buttress: 1, lampniche: 1}}),
  tw_shattered: W(['#b8bcc4', '#9498a2', '#72767e', '#52565e', '#363a42'], {ch: 7, bl: [8, 13], lichen: .4, cracks: .8, chips: .6, breach: .07, cramps: .22, emblem: 'chain', fx: {emblem: 2, buttress: 2, ring: 2}}),
  tw_sunward: W(['#fff6dc', '#eadcae', '#cdb67a', '#a88c4e', '#76602e'], {ch: 8, bl: [10, 15], cracks: .12, chips: .1, emblem: 'sun', emCol: [255, 220, 110], banner: [[250, 236, 200], [232, 200, 120], [190, 150, 70]], glass: [[255, 220, 120], [250, 190, 90]], seamCol: glow('rgba(255,220,140,.28)'), fx: {window: 2, banner: 2, emblem: 2, buttress: 1}}),
  tw_crown: W(['#fbfaff', '#e6e4f0', '#c6c2d8', '#9c98b4', '#6e6a88'], {ch: 9, bl: [12, 18], emblem: 'crown', emCol: [240, 200, 90], banner: [[110, 60, 150], [84, 42, 120], [56, 28, 84]], glass: [[210, 220, 255], [180, 190, 240]], seamCol: glow('rgba(220,230,255,.3)'), fx: {window: 2, banner: 2, emblem: 2, buttress: 2}}),
  // the Roots
  tw_underash: W(['#6a5e58', '#4e4440', '#3a322f', '#282220', '#181413'], {mortar: '#100c0b', ch: 6, bl: [8, 12], soot: .7, ember: .4, cracks: .5, chips: .35, emblem: 'hammer', emCol: [255, 140, 50], seamCol: glow('rgba(255,130,50,.25)'), fx: {emblem: 2, buttress: 2, sconce: 2, ring: 1}}),
  tw_roothalls: W(['#9a9690', '#7a7670', '#5e5a56', '#44413e', '#2c2a28'], {ch: 7, bl: [8, 13], roots: .95, cracks: .7, chips: .4, moss: .3, emblem: 'root', fx: {emblem: 2, niche: 2, buttress: 1}}),
  tw_undercroft: W(['#7e927e', '#627662', '#4a5c4a', '#364436', '#222c22'], {ch: 6, bl: [7, 11], damp: .9, moss: .6, tide: true, emblem: 'wave', fx: {ring: 3, drain: 2, emblem: 1, buttress: 1}}),
  tw_orchards: W(['#e0d8c4', '#c0b6a0', '#9c927e', '#766e5e', '#4e4840'], {ch: 7, bl: [9, 14], ossuary: true, cracks: .3, chips: .3, emblem: 'skull', fx: {emblem: 2, buttress: 1}}),
  tw_lightless: W(['#5a5a64', '#46464f', '#34343c', '#24242b', '#16161b'], {ch: 6, bl: [7, 12], cracks: .6, chips: .5, emblem: 'eye', fx: {timber: 2, lamp: 2, emblem: 1}}),
  tw_lungs: W(['#a48a8e', '#866e72', '#6a5458', '#4e3c40', '#32262a'], {ch: 7, bl: [9, 14], damp: .6, emblem: 'rib', fx: {emblem: 3, niche: 1, buttress: 1}}),
  tw_veins: W(['#4e4448', '#3a3236', '#2a2428', '#1c181a', '#100d0e'], {mortar: '#2a1008', ch: 6, bl: [8, 13], ember: 1, cracks: .5, emblem: 'flame', emCol: [255, 140, 40], seamCol: glow('rgba(255,120,40,.3)'), fx: {emblem: 2, buttress: 2, sconce: 1}}),
  tw_mirror: W(['#4c4a5a', '#363444', '#262434', '#1a1826', '#0e0c18'], {ch: 10, bl: [12, 18], glaze: .1, cracks: .25, emblem: 'eye', emCol: [190, 170, 240], glass: [[30, 26, 50], [60, 50, 90]], seamCol: glow('rgba(180,160,255,.18)'), fx: {window: 3, emblem: 2, buttress: 1}}),
  tw_cistern: W(['#8a98a8', '#6c7a8c', '#525e70', '#3a4454', '#242c38'], {ch: 7, bl: [9, 14], damp: .8, tide: true, moss: .3, emblem: 'moon', emCol: [220, 230, 250], fx: {emblem: 2, ring: 2, niche: 1, buttress: 1}}),
  tw_heart: W(['#8a7e96', '#6c6078', '#52465e', '#3a3044', '#241c2c'], {ch: 7, bl: [8, 12], roots: .6, cracks: .5, emblem: 'heart', emCol: [230, 120, 220], seamCol: glow('rgba(200,110,255,.3)'), fx: {emblem: 3, niche: 1, buttress: 1}})};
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
/* twice the art (15 Dec): each band's three new pieces (src/world/more/tower.js, in the bands' order, three a band; models in
   view/more/tower.js) stand with its first three round the hall's wall and in its alcoves, taken in turn with them (old,
   new, old, new ...) so a hall shows both; TOWER_MORE is the density knob (how many of the three join: the later density
   step after WebGL may stand more a floor). View only: view/dundress.js towerPieces reads props as before */
export const TOWER_MORE = 3;
{ const ids = Object.keys(TOWER), bands = Object.keys(TOWER_BANDS); if (ids.length !== bands.length*3) throw new Error('towerdress: three new pieces a band');
  bands.forEach((b, k) => { const T = TOWER_BANDS[b], more = ids.slice(k*3, k*3 + 3).slice(0, TOWER_MORE), old = T.props.slice(); T.more = more; T.props = [];
    for (let i = 0; i < Math.max(old.length, more.length); i++){ if (old[i]) T.props.push(old[i]); if (more[i]) T.props.push(more[i]); } }); }
/* each band's light inside its tower (R10, the user found the halls too dark to read): its air raised to a brightness by
   the way, keeping its tint; the Spire open to the sky's light, the Roots dim but readable, the Furnace Veins a red glow */
const AMB = {spire: 222, roots: 160}, SPIRE = ['oathstair', 'belfries', 'gardens', 'cloisters', 'stormcrown', 'heights', 'orrery', 'shattered', 'sunward', 'crown'];
for (const [k, B] of Object.entries(TOWER_BANDS)){ const c = B.air.match(/\d+/g).map(Number), t = AMB[SPIRE.includes(k) ? 'spire' : 'roots'], m = Math.max(...c);
  B.amb = k === 'veins' ? 'rgb(176,78,48)' : `rgb(${c.map(v => Math.round(v*t/m)).join(',')})`; }
/* a floor's band key: its own, or a far band's first band (its crest) */
export const bandKey = where => { const b = where && where.band; if (!b) return null; if (TOWER_BANDS[b]) return b; const k = String(b).split(':')[1]; return TOWER_BANDS[k] ? k : null; };
