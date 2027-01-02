/* Dungeon walls that are built, not painted (iq-m5-142; the user's point 11, 7 Nov: "dungeon walls with more detail, so
   they don't look painted"). Drawn in the World Builder's language (.claude/skills/pixel-world-design): one light from
   the upper left (the south-west face lit, the south-east face in shade, the top brightest), hue-shifted ramps of five
   tones, never pure black, texture that only steps a tone along its ramp, detail from structure.
   Each wall block (the cell's diamond top and its two faces, as the old sprites, 32 px wide) is laid in courses of
   stones with recessed joints, the bond running on from block to block along a wall (the stones are counted in the
   wall's own run, so a joint never breaks at a block's edge), each stone a tone of its own with a lit top arris and a
   shaded foot, some chipped at a corner or worn round; a coping on top with its lit back rim and the shadow of its lip
   on the faces below; the wall darkening towards its foot. Over the stone, by the site's kind and country: damp running
   down from the joints, moss in the low joints, roots from above, cracks across the stones, soot, rime, ivy, lichen;
   and now and then a fixture (an iron ring, an empty sconce, a niche, a carved panel, a drain), spaced at least three
   blocks apart and never beside a torch, banner or niche the floor's dressing hung (src/world/place.js wallDeco).
   The looks: a crypt's coursed grey stone with its carvings, a tower's dressed ashlar, an abbey's pale stone, the
   great gates' slabs, a fen crypt's and a sewer's green-damp brick, a mine's raw rock in timber sets, the Old Folk's
   rooted stone, the Cult's ash-black stone with embers in its joints (the Ashen forges, and the crypts of the Cinder
   Reach), the frost vaults' rimed blocks, a fort's, a quarry's, a temple court's, a wreck's planks, a giant's howe. A
   cave, a den and a dig's raw hollows keep the natural rock (view/cliffart.js).
   Cheap: each block painted once into a cached canvas keyed by its look, its place in a four-block repeat, its
   dressing and its fixture, then drawn as a sprite was. View only: nothing here touches the run. */
import { TOWER_WALLS, bandKey } from './towerdress.js';      // the Unending's bands' own stone (R10)
import { PixelLru } from '../gfx/lru.js';

export const WALLART = {on: true, budget: 3, left: 3};      // on false brings back the old wall sprites (tools: before and after from the same frame); budget: the milliseconds a frame may spend painting new blocks (the rest drawn as the old sprites until a later frame, world.js resets left)
const W = 32, TOP0 = 16, PER = 4;        // a block's width, its diamond top, the bond's repeat in blocks
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hh = (a, b, c, d) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177) + Math.imul(d | 0, 2246822519)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0)/4294967296; };
const mod = (a, n) => ((a % n) + n) % n;

/* the looks: ramp (five tones, lightest first), mortar (a hex, else the ramp's darkest), course height, block lengths
   (min, max), what weathers it, and the fixtures it keeps (weights) */
export const STYLES = {
  tenement: {ramp: ['#8e8894', '#6c6674', '#524d5c', '#3b3745', '#262331'], ch: 8, bl: [10, 17], damp: .45, soot: .5, cracks: .35, chips: .3, fx: {ring: 2, drain: 2}},      // the Crucible's dressed blocks (the first legendary dungeon)
  crypt:  {ramp: ['#a9a7ad', '#8e8c94', '#75737c', '#5b5963', '#3b3943'], ch: 6, bl: [6, 11], damp: .5, moss: 0, cracks: .5, chips: .3, fx: {ring: 2, niche: 3, carve: 3, sconce: 1}},
  ashlar: {ramp: ['#c2b8a6', '#a39a8a', '#857d70', '#686257', '#47433c'], ch: 7, bl: [10, 15], damp: .25, cracks: .3, chips: .2, fx: {ring: 2, sconce: 2, slit: 2}},
  temple: {ramp: ['#efe8d8', '#d0c7b2', '#aba28e', '#827b6c', '#5b564b'], ch: 7, bl: [9, 14], damp: .3, ivy: .35, cracks: .3, chips: .25, fx: {niche: 2, carve: 3, sconce: 1}},
  giant:  {ramp: ['#cfd0c6', '#a9aba1', '#85877f', '#62645d', '#41433e'], ch: 14, bl: [12, 18], lichen: .6, cracks: .5, chips: .35, fx: {carve: 2, ring: 1}},
  sewer:  {ramp: ['#8d9a7c', '#728061', '#5b684d', '#46513c', '#2e372a'], ch: 5, bl: [6, 9], damp: .8, moss: .7, cracks: .3, chips: .3, tide: true, fx: {drain: 3, ring: 2}},
  mine:   {ramp: ['#9a8670', '#7a6852', '#5c4c3c', '#43372c', '#2a221c'], rock: true, ore: ['#e8c060', '#c88a4a', '#b8c8d0'], fx: {timber: 6, lamp: 1}, fp: .6, gap: 1},
  fey:    {ramp: ['#e3e9d6', '#bfc9b0', '#97a58e', '#6e7c6e', '#4a564c'], ch: 8, bl: [8, 13], roots: .7, moss: .5, glowmoss: true, fx: {niche: 2, carve: 2}},
  cult:   {ramp: ['#5f5755', '#48413f', '#352f2f', '#262122', '#18141a'], mortar: '#120f13', ch: 6, bl: [8, 12], soot: .6, ember: .5, cracks: .5, chips: .3, fx: {sigil: 3, ring: 2, niche: 1}},
  frost:  {ramp: ['#dce8f4', '#aac1da', '#809dc0', '#5d799e', '#3f5577'], ch: 7, bl: [9, 13], rime: true, cracks: .35, chips: .2, fx: {niche: 2, ring: 1}},
  fort:   {ramp: ['#d8caac', '#b0a286', '#887c66', '#625846', '#423a2e'], ch: 6, bl: [8, 12], moss: .5, ivy: .2, cracks: .45, chips: .45, fx: {slit: 2, ring: 2}},
  quarry: {ramp: ['#e8c896', '#c8a274', '#a07e56', '#765c3e', '#4e3c28'], strata: true, fx: {}},
  wreck:  {ramp: ['#b48a5c', '#8e6842', '#6c4c2c', '#4e341c', '#32200e'], planks: true, fx: {}},
  // the epic quests' own (E4): the Mattock Kings' halls cut in great squared blocks with lamp niches, a glacier's blue
  // ice (raw plates, rimed), a blighted weald's ruin held in roots and grey moss, the High Fells' bedded rock with snow
  karrow: {ramp: ['#b4aca4', '#938b84', '#746d69', '#57514f', '#383336'], ch: 9, bl: [12, 18], damp: .2, cracks: .25, chips: .15, lampglow: true, fx: {lampniche: 4, carve: 2, ring: 1}, fp: .24},
  ice:    {ramp: ['#e8f6ff', '#b4daf2', '#82b4dc', '#5a86b4', '#3a5a86'], rock: true, rime: true, fx: {}},
  weald:  {ramp: ['#a8a496', '#86827a', '#68655f', '#4c4a48', '#323134'], ch: 7, bl: [7, 12], roots: .95, moss: .55, cracks: .55, chips: .45, lichen: .3, fx: {niche: 1, carve: 1}},
  // a Hollow Rift's halls (M6.5): stone not of this world, cold violet, split by seams that glow from somewhere behind
  rift:   {ramp: ['#bcaed6', '#9384b4', '#6e6090', '#4c406a', '#2e2646'], mortar: '#1a1430', ch: 7, bl: [6, 13], cracks: .9, chips: .45, seams: .7, fx: {carve: 2, niche: 1}},
  fells:  {ramp: ['#d4d6d8', '#acb0b6', '#868c96', '#626874', '#424852'], strata: true, rime: true, fx: {}},
  // the north's towns' own inner walls (M6.7, iq-m5-352: a peek inside a northern building shows its own walls, never the
  // south's dressed stone): tarred staves, logs, stacked sod, dark fell-stone and the Shatter's red stone
  tarplank: {ramp: ['#7a6858', '#5e4e40', '#46382e', '#302620', '#1c1612'], planks: true, fx: {}},
  logwall:  {ramp: ['#c4a47c', '#a4845e', '#826444', '#5e462e', '#3a2a1a'], planks: true, fx: {}},
  merelog:  {ramp: ['#c09a6e', '#99764f', '#765738', '#543c28', '#33241a'], logs: true, moss: .2, fx: {}},      /* (the Hundred Meres: whole pine logs, one on another, the grain along them) */
  sodwall:  {ramp: ['#8a9460', '#6e7a4a', '#566038', '#3e4628', '#262c18'], ch: 4, bl: [5, 9], moss: .6, roots: .3, fx: {}},
  fellwall: {ramp: ['#9aa09a', '#7c827e', '#626864', '#4a4e4c', '#303432'], ch: 6, bl: [6, 11], moss: .4, lichen: .4, cracks: .3, chips: .3, fx: {ring: 1, sconce: 1}},
  // the four walled cities' own walls (world growth 6, view/bounds.js planRampart): the capital's pale dressed limestone,
  // ivy in its joints; the port's lime-washed rubble, the wash worn thin over the damp; the mining town's sooted basalt
  // in cyclopean blocks; the hold's fell-stone under rime
  rp_city: {ramp: ['#e6dcc6', '#c8bca4', '#a49984', '#7c7364', '#554e46'], ch: 7, bl: [9, 15], ivy: .3, lichen: .25, damp: .25, cracks: .3, chips: .3, fx: {slit: 3, ring: 1}, fp: .12},
  rp_port: {ramp: ['#f2ece0', '#dcd5c8', '#b8b2aa', '#8c8886', '#625f62'], mortar: '#a8a29a', ch: 6, bl: [7, 12], damp: .55, moss: .25, lichen: .25, cracks: .4, chips: .3, fx: {slit: 2, ring: 2}, fp: .12},
  rp_soot: {ramp: ['#8c8684', '#6e6968', '#545052', '#3d3a40', '#282630'], mortar: '#242028', ch: 9, bl: [8, 16], soot: .55, damp: .2, cracks: .35, chips: .4, fx: {slit: 2, ring: 2}, fp: .12},
  rp_hold: {ramp: ['#b4bcc0', '#929a9e', '#727a80', '#545a62', '#383c46'], ch: 8, bl: [7, 14], rime: true, lichen: .5, cracks: .3, chips: .35, fx: {slit: 2, ring: 1}, fp: .12},
  redwall:  {ramp: ['#c87c64', '#a8604a', '#884a38', '#683628', '#42221a'], ch: 6, bl: [8, 12], cracks: .35, chips: .3, fx: {sconce: 1}},
  // the north's dungeons (M6.8), each its own: a starfall crater's glassed basalt split by seams of star-fire with skyiron
  // spikes standing out of it; the rootdeep's earth bound in roots with amber weeping from it; a canopy hall's living
  // timber, mossed; an eyrie's weathered cliff in beds with nests on its ledges; the ice-locked city's carved stone under a
  // glaze of blue ice; a ship-howe's tarred strakes hung with round shields; sea caves' wave-worn rock with its weed and
  // tide line; the lights ring's frost-split menhir stone, lichened, its runes lit green by the lights
  crater:   {ramp: ['#7a6a74', '#584a54', '#3e3240', '#2a2230', '#1a141e'], rock: true, seams: .55, seamCol: [[255, 222, 170], [255, 140, 70], 'rgba(255,140,60,.3)'], cracks: .5, fx: {spike: 4}, fp: .2},
  rootdeep: {ramp: ['#9a7c5a', '#7a5e40', '#5c442c', '#40301e', '#281c12'], rock: true, roots: .95, seams: .35, seamCol: [[255, 214, 120], [230, 150, 50], 'rgba(255,170,60,.28)'], glowmoss: true, moss: .45, fx: {amber: 3}, fp: .2},
  canopy:   {ramp: ['#b49a6c', '#937a50', '#725c3a', '#524028', '#342818'], planks: true, moss: .55, roots: .5, fx: {}},
  eyrie:    {ramp: ['#c4c2bc', '#a09e98', '#7e7c7a', '#5c5c5e', '#3c3c42'], strata: true, lichen: .5, fx: {nest: 4}, fp: .22},
  icecity:  {ramp: ['#d4e4f4', '#a6c0dc', '#7e9cc0', '#5c789e', '#3e5476'], ch: 8, bl: [10, 15], rime: true, glaze: .3, cracks: .3, chips: .2, fx: {carve: 3, niche: 2}},
  shiphowe: {ramp: ['#6e5a48', '#544434', '#3e3228', '#2a221c', '#1a1410'], planks: true, damp: .3, roots: .25, fx: {shield: 5}, fp: .26},
  // the White Downs' two (sim/downs.js): chalk cut by hand, the flint lying in it in black bands; and a turf bank, its
  // grass hanging over a white face of rammed chalk held in here and there by old posts
  chalk:    {ramp: ['#f6f2e4', '#e2dccb', '#c4bdac', '#9a9488', '#6a665f'], chalk: true, cracks: .3, damp: .15, fx: {niche: 3}, fp: .16},
  banks:    {ramp: ['#ece6d2', '#cfc7b0', '#aba38c', '#7f7866', '#524d42'], chalk: true, turf: true, fx: {}},
  // the Hundred Meres' two (sim/meres.js): a parlour with the lake standing over it, papered above and panelled below; cribs of whole logs
  undermere: {ramp: ['#cfdcc6', '#a9bda9', '#81998b', '#586f69', '#364648'], house: true, damp: .5, moss: .3, fx: {sconce: 4, niche: 2}, fp: .2},
  logworks:  {ramp: ['#e2b97c', '#c0935a', '#966e42', '#694a30', '#3e2c22'], logs: true, moss: .16, fx: {ring: 2, sconce: 3}, fp: .16},
  // the Grey Sound's two (sim/sound.js): a landing's piles and boards, green to the tide mark; salt cut in beds, white to rose
  staithe:  {ramp: ['#a29888', '#7f7566', '#5e564c', '#443e3a', '#2c2a2c'], planks: true, piles: true, damp: .4, moss: .35, fx: {ring: 4}, fp: .22},
  saltern:  {ramp: ['#fbf4f0', '#e6dad8', '#c8babe', '#a0949e', '#6e6472'], strata: true, cracks: .2, fx: {niche: 3, sconce: 4}, fp: .18},
  seacave:  {ramp: ['#8a9aa0', '#6a7a82', '#4e5c66', '#36424c', '#222c34'], rock: true, moss: .65, tide: true, damp: .6, fx: {shell: 2}, fp: .14},
  lightsring: {ramp: ['#d8dcd6', '#b0b6b2', '#8a908e', '#666c6e', '#44484e'], ch: 14, bl: [12, 18], lichen: .7, rime: true, cracks: .55, chips: .35, seams: .4, seamCol: [[220, 255, 220], [110, 230, 170], 'rgba(120,240,190,.28)'], fx: {carve: 2}},
};
Object.assign(STYLES, TOWER_WALLS);
/* a northern place's inner walls by its style (src/world/rules.js PLACE_STYLE) */
export const NORTH_WALL = {fellstown: 'fellwall', fells: 'fellwall', fellslate: 'fellwall', refuge: 'fellwall', cloister: 'fellwall', rime: 'logwall', trapper: 'logwall', lodge: 'logwall',
  stockade: 'logwall', hollow: 'logwall', raft: 'logwall', boom: 'logwall', amber: 'tarplank', stave: 'tarplank', glasswork: 'redwall', redstone: 'redwall', whalebone: 'sodwall', weald: 'weald'};
/* the epics' settings by name (they have no wall sprites of their own: their walls are only ever built here) */
const EPIC_WALL = {tenement: 'tenement', karrow: 'karrow', rimeice: 'ice', weald: 'weald', fells: 'fells'};
/* which look a dungeon's walls take: the setting's walls, or a crypt-set site's by its kind and country; caves, dens and
   digs keep their rock (null here: view/cliffart.js); a barrow keeps its dry-stone (null) */
const BY_WALLS = {sewer: 'sewer', mine: 'mine', fey: 'fey', forge: 'cult', frost: 'frost', fort: 'fort', quarry: 'quarry', temple: 'temple', wreck: 'wreck', giant: 'giant',
  crater: 'crater', rootdeep: 'rootdeep', canopy: 'canopy', eyrie: 'eyrie', icecity: 'icecity', shiphowe: 'shiphowe', seacave: 'seacave', lightsring: 'lightsring', chalk: 'chalk', banks: 'banks', staithe: 'staithe', saltern: 'saltern', undermere: 'undermere', logworks: 'logworks'};      /* (the north's eight, M6.8) */
/* a setting whose walls are only ever built here (the policing reads it in place of the old wall sprites) */
export const builtWalls = (set, walls) => !!(BY_WALLS[walls] || EPIC_WALL[set]);
export function wallStyle(where, setWalls){
  if (!where) return 'crypt';
  if (where.rift) return 'rift';      // a Hollow Rift's own stone (M6.5)
  { const b = bandKey(where); if (b && STYLES['tw_' + b]) return 'tw_' + b; }      // a band of the Unending (view/towerdress.js)
  if (where.set && where.set !== 'crypt') return BY_WALLS[setWalls] || EPIC_WALL[where.set] || BY_WALLS[where.set] || null;      // (the north's eight have no wall sprites, so no setWalls: they stood in the crypt's grey brick until world growth 5)
  const k = where.kind, t = where.terrain;
  if (k === 'barrow' || k === 'cave' || k === 'den') return null;
  if (k === 'tower') return 'ashlar';
  if (k === 'abbey') return 'temple';
  if (k === 'gate') return 'giant';
  if (k === 'crypt' && (t === 'marsh' || t === 'fen')) return 'sewer';
  if (t === 'ash') return 'cult';      // the Cinder Reach's crypts and digs: the Cult's ash-black stone
  return 'crypt';
}
/* the natural rock of a cave, a den or a dig's hollow, by the country (view/cliffart.js looks) */
export function caveRock(where){ if (!where || !['cave', 'den'].includes(where.kind)) return null; const t = where.terrain; return t === 'ash' ? 'ash' : t === 'peaks' ? 'snow' : t === 'marsh' || t === 'fen' || t === 'wood' ? 'moss' : 'deep'; }

const CACHE = new PixelLru('dungeon walls', 1.6e6, c => c ? c.width*c.height : 1);
export const wallStats = {painted: 0, ms: 0};

/* the block for wall cell (c, r) in look `style`: tall (a full wall) or the low stub; L/R: which faces open onto the
   floor (a fixture goes on one of those); fixAt(c, r): whether the floor's own dressing hangs there (none of ours near) */
let MEMO = new Map(), MEMO_D = null;
/* the floor being drawn: each cell's key is worked out once a floor (view/world.js calls this every frame) */
export function wallFloor(d){ if (d !== MEMO_D){ MEMO_D = d; MEMO = new Map(); } }
/* where a wall has given way (view/paving.js planFaults), by code: 1 and 2 cracked, 3 to 6 the left and right half of a
   breach two blocks wide; odd pairs on the lit face, then the shaded one */
export const FAULT = [null, {f: 'L'}, {f: 'R'}, {f: 'L', gap: 16}, {f: 'L', gap: 0}, {f: 'R', gap: 16}, {f: 'R', gap: 0},
  {f: 'L', gap: 16, mend: 1}, {f: 'L', gap: 0, mend: 1}, {f: 'R', gap: 16, mend: 1}, {f: 'R', gap: 0, mend: 1}];      /* (7 to 10: such a hole built up again in fresh stone, world growth 6) */
export function wallBlock(style, c, r, tall, faceL, faceR, fixAt, fault = 0){
  const S = STYLES[style]; if (!S) return null; if (!tall || S.rock || S.strata || S.planks || S.house || S.logs || S.ossuary || S.breach || S.chalk) fault = 0;
  const mk = ((r*4096 + c)*2 + (tall ? 1 : 0))*4 + (faceL ? 2 : 0) + (faceR ? 1 : 0), mkey = MEMO.get(mk);
  if (mkey !== undefined && mkey.s === style && mkey.f === fault){ const got = CACHE.get(mkey.k); if (got !== undefined) return got; }
  const h = tall ? 44 : 8, pc = mod(c, PER), pr = mod(r, PER), dress = Math.floor(hh(c, r, 5, 7)*4);
  const fx = tall && !fault ? fixtureAt(style, c, r, faceL, faceR, fixAt) : null;
  const key = style + (tall ? 'T' : 'l') + pc + pr + dress + (fx ? fx.k + fx.f : '') + (fault ? '!' + fault : ''); MEMO.set(mk, {s: style, k: key, f: fault});
  const got = CACHE.get(key); if (got !== undefined) return got;
  if (WALLART.left <= 0) return null;      // painted on a later frame: the old sprite stands in till then
  const t0 = performance.now(), cv = paint(S, style, pc, pr, h, dress, fx, null, FAULT[fault]), dt = performance.now() - t0;
  wallStats.painted++; wallStats.ms += dt; WALLART.left -= dt;
  return CACHE.set(key, cv);
}
/* a fixture here? candidates are scattered by a hash; one stands only where it is the first among the candidates within
   two blocks either way (so they are three blocks apart or more), on a face open to the floor, never beside the floor's
   own dressing; its kind by a second hash */
export function fixtureAt(style, c, r, faceL, faceR, fixAt){
  const S = STYLES[style], kinds = Object.entries(S.fx || {}); if (!kinds.length || (!faceL && !faceR)) return null;
  const P = S.fp || .16, G = S.gap || 2, cand = (x, y) => hh(x, y, 11, 3) < P;      // (a mine's timber sets close together: every other block or so)
  if (!cand(c, r)) return null;
  const me = hh(c, r, 13, 1);
  for (let dy = -G; dy <= G; dy++) for (let dx = -G; dx <= G; dx++){ if (!dx && !dy) continue; if (cand(c + dx, r + dy) && hh(c + dx, r + dy, 13, 1) < me) return null; }
  if (fixAt) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (fixAt(c + dx, r + dy)) return null;
  const tot = kinds.reduce((a, [, w]) => a + w, 0); let u = hh(c, r, 17, 9)*tot, k = kinds[0][0]; for (const [n, w] of kinds){ if ((u -= w) < 0){ k = n; break; } }
  const f = faceL && faceR ? (hh(c, r, 19, 2) < .5 ? 'L' : 'R') : faceL ? 'L' : 'R';
  return {k, f};
}

/* ---------------------------------------------------------------- the painting */
function paint(S, style, pc, pr, h, dress, fx, flat, FT){
  const TOP = flat ? 0 : TOP0, H = TOP + h, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), img = g.createImageData(W, H), px = img.data, R = S.ramp.map(hx), MORT = S.mortar ? hx(S.mortar) : R[4];
  const solid = new Uint8Array(W*H), glow = new Uint8Array(W*H);
  const put = (x, y, col, a = 255) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y*W + x)*4; px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; px[o + 3] = a; solid[y*W + x] = 1; };
  const get = (x, y) => { const o = (y*W + x)*4; return [px[o], px[o + 1], px[o + 2]]; };
  const mix = (a, b, k) => [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k];
  const tone = i => R[Math.max(0, Math.min(4, i))];
  const sd = style.length*131 + dress*977;
  // where each face pixel lies: face, u along the wall's run (counted in the run, so the bond carries on), v up from the foot
  const faceOf = flat ? (x, y) => { const v = h - (y + .5); return v >= 0 ? {f: 'L', u: flat.u0 + x, lu: x, v, k: y + .5} : null; } : (x, y) => { if (x < 16){ const top = 8 + x*.5, v = top + h - (y + .5); if (y + .5 >= top && v >= 0) return {f: 'L', u: pc*16 + x, lu: x, v, k: y + .5 - top}; return null; }
    const top = 16 - (x - 16)*.5, v = top + h - (y + .5); if (y + .5 >= top - .5 && v >= -.5) return {f: 'R', u: mod(-pr, PER)*16 + (x - 16), lu: x - 16, v: Math.max(0, v), k: y + 1 - top}; return null; };
  const RUN = flat ? flat.run : PER*16;
  // the joints along a course: lengths drawn by the course and the face, summing to the repeat
  const jcache = new Map();
  const joints = (f, course) => { const key = f + course; let J = jcache.get(key); if (J) return J; J = []; let u = Math.floor(hh(course, f === 'L' ? 1 : 2, 3, style.length)*S.bl[1]);
    const starts = []; let a = -u; while (a < RUN){ starts.push(a); a += S.bl[0] + Math.floor(hh(course, a + 999, f === 'L' ? 5 : 6, style.length)*(S.bl[1] - S.bl[0] + 1)); }
    // wrap: the repeat ends where it began
    J = starts.map(s => mod(s, RUN)).sort((p, q) => p - q); jcache.set(key, J); return J; };
  const stoneAt = (f, u, v) => { const course = Math.floor(v / S.ch), cv0 = v - course*S.ch, J = joints(f, course);
    let i = J.length - 1; for (let k = 0; k < J.length; k++){ if (J[k] > u){ i = k - 1; break; } }
    const s0 = i >= 0 ? J[i] : J[J.length - 1] - RUN, s1 = i + 1 < J.length ? J[i + 1] : J[0] + RUN;
    return {course, cv: cv0, a: u - s0, b: s1 - 1 - u, id: (course*97 + mod(i, 99))|0, len: s1 - s0}; };
  const nz = (x, y, s) => { const xi = x >> 2, yi = y >> 2, fx2 = (x & 3)/4, fy2 = (y & 3)/4, A = hh(xi, yi, s, 1), B = hh(xi + 1, yi, s, 1), C = hh(xi, yi + 1, s, 1), D = hh(xi + 1, yi + 1, s, 1); return A + (B - A)*fx2 + (C - A)*fy2 + (A - B - C + D)*fx2*fy2; };

  /* a breach: the stones gone from the coping down, course by course, the hole ragged as they lay (never into the block next
     door: a stone goes only if it lies whole within the two); behind it the wall's packed core, earth and broken stone */
  const HOLE = FT && FT.gap != null ? FT : null, GAP = HOLE && !HOLE.mend ? HOLE : null, goneAt = (F, dx = 0) => { if (!HOLE || F.f !== HOLE.f || F.v < 0) return false; const st = stoneAt(F.f, F.u + dx, F.v), x0 = F.lu + dx + 16 - HOLE.gap - st.a, x1 = x0 + st.len, top = Math.ceil(h/S.ch) - 1, k = Math.min(1, st.course/top);
    return x0 > 1 && x1 < 31 && Math.abs((x0 + x1)/2 - 16) < 4 + k*14 + (hh(st.id, 3, 231, style.length) - .5)*6 && st.course*S.ch > 7; };
  const core = (x, y, F) => { const cu = F.lu + 16 - GAP.gap, ci = Math.floor(cu/4), cj = Math.floor(F.v/3); let a = 9, b = 9, id = 0, ox = 0, oy = 0;
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++){ const qx = (i + hh(i, j, 233, 1))*4 - cu, qy = ((j + hh(i, j, 235, 1))*3 - F.v)*1.25, q = Math.hypot(qx, qy); if (q < a){ b = a; a = q; id = i*31 + j; ox = qx; oy = qy; } else if (q < b) b = q; }
    const t = hh(id, 5, 237, 1), EARTH = R[2][0] < 70 ? [78, 54, 44] : mix([46, 36, 32], mix(R[4], [12, 10, 16], .5), .55), deep = .34 + .3*(1 - F.v/h); let q = b - a < .8 || t < .3 ? EARTH : mix(tone((F.f === 'L' ? 2 : 3) + (ox > .5 && oy < 0 ? -1 : ox < -.8 ? 1 : 0)), EARTH, deep);
    if (goneAt(F) && !goneAt(F, -2)) q = mix(q, [16, 12, 22], .6); else if (!goneAt(F, 2)) q = mix(tone(F.f === 'L' ? 1 : 2), EARTH, .25);      // its left side in the dark, the reveal on its right lit
    return q; };
  // ---- the faces
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const F = faceOf(x, y); if (!F) continue; const base = F.f === 'L' ? 1 : 2; let col;
    if (S.rock){      // raw rock: plates, a tone each, cracks between them darker
      const pu = F.u*.34, pv = F.v*.62, ci = Math.floor(pu/3.2), cj = Math.floor(pv/3.4); let a = 9, b = 9, id = 0;
      for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++){ const qx = (i + hh(mod(i, 10), j, 31, F.f === 'L' ? 1 : 2))*3.2, qy = (j + hh(mod(i, 10), j, 37, 3))*3.4, d2 = Math.hypot(qx - pu, qy - pv); if (d2 < a){ b = a; a = d2; id = i*31 + j; } else if (d2 < b) b = d2; }
      const t = hh(id, 7, 41, 1), e = b - a; let i0 = base + (t < .3 ? -1 : t > .75 ? 1 : 0);
      if (e < .45) i0 += 2; else if (e < .9) i0 += 1; else if (e < 1.3 && F.f === 'L' && t < .6) i0 -= 1;
      col = tone(i0);
      if (S.ore && hh(F.u, Math.floor(F.v), 43, dress) < .004) { col = hx(S.ore[Math.floor(hh(F.u, F.v | 0, 47, 1)*3)]); }
    } else if (S.chalk){      // chalk: broad soft faces the pick left, scored slantwise, and the flint in it by the band
      const sL = F.f === 'L' ? 1 : 2, u0 = mod(F.u, RUN), q = F.u*.21 + F.v*.11, fc = Math.floor(q), t = hh(mod(fc, 34), Math.floor(F.v/9), 301, sL), soft = nz(F.u, Math.floor(F.v*1.3), 303);
      let i0 = base - (S.turf ? 0 : .5) + (t < .3 ? -.6 : t > .78 ? .7 : 0) + (soft > .7 ? .6 : soft < .25 ? -.5 : 0); if (mod(F.u + Math.floor(F.v), 5) === 0 && hh(Math.floor(F.u/3), Math.floor(F.v/3), 305, dress) < .3) i0 += 1;      // (a pick's score)
      col = tone(Math.round(i0));
      if (S.turf){ const lump = hh(Math.floor(u0/3), Math.floor(F.v/2), 307, sL); if (lump < .2) col = tone(3); else if (lump > .9) col = mix(col, [122, 98, 66], .55);      // rubble rammed in with earth
        const post = mod(u0, 80) - 34; if (h > 10 && post >= 0 && post < 3 && F.v < h - 5) col = post === 0 ? [150, 116, 76] : post === 1 ? [118, 88, 56] : [70, 50, 34]; }
      else for (const [b, w] of [[12, .78], [28, .6]]){ const wob = b + Math.round(Math.sin(u0/RUN*Math.PI*6 + b)*1.6), d = F.v - wob; if (d < -1.5 || d > 3) continue; const cell = Math.floor((u0 + b)/4), a = mod(u0 + b, 4), on = hh(cell, b, 311, sL); if (on > w) continue; const H1 = 1 + Math.floor(hh(cell, b, 313, 1)*2.4), L1 = 2 + Math.floor(hh(cell, b, 315, 1)*2);
        if (d >= -.5 && d < H1 && a < L1) col = d >= H1 - 1 ? [118, 116, 126] : a === 0 ? [84, 82, 92] : [44, 42, 52]; else if (d < -.5 && a < L1) col = mix(col, R[4], .35); }      // a nodule: its top lit, its foot throwing a little shade on the chalk
    } else if (S.house){      // a drowned house: panels to the height of a chair's back, paper above it, a picture still hung here and there, the damp risen up it all
      const v = Math.floor(F.v), u0 = Math.floor(F.u), sL = F.f === 'L' ? 1 : 2, W0 = 15;
      if (h < 12 || v < W0 - 1){ const p = mod(u0, 10), e = p === 0 || v < 3 || v > W0 - 4, in0 = p === 2 || v === W0 - 4, in1 = p === 9 || v === 3; col = mix(tone(base + (e ? 0 : in0 ? 1 : in1 ? -1 : hh(Math.floor(mod(u0, RUN)/10), 1, 321, sL) < .3 ? 1 : 0)), [52, 92, 84], .5); }
      else if (v < W0 + 1) col = mix(tone(v === W0 ? base - 2 : base + 1), [70, 104, 90], .35);
      else { const st = mod(u0, 8), z = v - W0, sp = mod(u0 + (Math.floor(z/7) % 2)*4, 8), zz = z % 7; col = tone(base + (st < 1 ? 1 : 0)); if (zz === 3 && (sp === 3 || sp === 5) || zz === 4 && sp === 4) col = mix(col, [150, 76, 84], .6); else if (zz === 2 && sp === 4 || zz === 1 && sp === 5) col = mix(col, [58, 96, 70], .6);      // (sprigs of something red, once)
        const cell = Math.floor(mod(u0, RUN)/26), a = mod(mod(u0, RUN), 26) - 6 - Math.floor(hh(cell, 2, 323, sL)*6), w = 9 + Math.floor(hh(cell, 3, 325, sL)*3), b = z - 8 - Math.floor(hh(cell, 4, 327, sL)*3) - (hh(cell, 6, 327, sL) < .3 ? Math.floor(a/5) : 0), H2 = 9;
        if (hh(cell, 5, 329, sL) < .46 && a >= -1 && a <= w && b >= -1 && b <= H2){ if (b === -1) col = mix(col, R[4], .5); else if (a <= 0 || a === w || b === 0 || b === H2) col = b === H2 || a <= 0 ? [214, 178, 96] : [138, 100, 52]; else { const k = hh(cell, 7, 331, sL), m = a - w/2, n = b - 4; col = k < .5 ? (Math.hypot(m, n - 1.4) < 1.9 ? [206, 172, 142] : n < 0 && Math.abs(m) < 3.2 ? [74, 56, 72] : [66, 78, 70]) : (n < Math.sin(a*.9)*1.1 ? [74, 108, 92] : n > 2.6 ? [178, 194, 176] : [138, 164, 158]); } }      // a face, or a view of a lake
        const tide = 10 + Math.round(nz(u0, 3, 333)*7); if (z < tide) col = mix(col, [70, 92, 72], .16 + (z === tide - 1 ? .2 : 0)); }
    } else if (S.logs){      // whole logs laid one on another, moss packed between; every so often the end of one that ties the crib through
      const v = Math.floor(F.v), u0 = mod(F.u, RUN), sL = F.f === 'L' ? 1 : 2, LH = 6, c0 = Math.floor(v/LH), z = v - c0*LH, bow = hh(c0, Math.floor(u0/40), 341, sL), t = hh(c0, Math.floor(u0/40), 343, sL);
      const tie = mod(u0 + 12, 40), dx = tie - 3, dz = z - 2.6; let i0 = [3.4, 1.6, .4, -.4, -.1, 1][z] + base - .6 + (t < .3 ? .7 : t > .72 ? -.6 : 0); if (z === 0 && bow > .5) i0 -= .8;
      if (nz(u0*.5, c0*7 + z, 345) > .7) i0 += .8;      // bark and grain
      col = tone(Math.round(i0)); if (z === 0) col = mix(col, hh(Math.floor(u0/2), c0, 347, sL) < .4 ? [104, 112, 62] : [58, 50, 40], .5);
      if (h > 10 && c0 % 2 === 1 && dx*dx + dz*dz < 9.6){ const rr = Math.sqrt(dx*dx + dz*dz); col = rr > 2.6 ? [70, 48, 32] : rr > 1.7 ? [214, 170, 112] : rr > .8 ? [178, 130, 80] : [226, 186, 130]; }      // the cut end, its rings
      else if (hh(Math.floor(u0), v, 349, dress) < .004) col = [232, 176, 74];      // a bead of resin
    } else if (S.strata){      // a quarry's face: beds of stone, each its own tone, the cut steps between them
      const band = Math.floor(F.v / 4), t = hh(band, F.f === 'L' ? 1 : 2, 51, 1); let i0 = base + (t < .3 ? -1 : t > .7 ? 1 : 0);
      if (F.v % 4 < .9) i0 = base + 2; else if (F.v % 4 > 3.1 && F.f === 'L') i0 -= 1;
      if (hh(F.u, Math.floor(F.v), 53, dress) < .03) i0 += 1;      // pick marks
      col = tone(i0);
    } else if (S.planks){      // a hull's planking: strakes staggered, caulked seams, nail heads
      const course = Math.floor(F.v / 4), hv = F.v % 4, off = course % 2 ? 5 : 0, seg = Math.floor((F.u + off)/13), t = hh(course, seg, 57, F.f === 'L' ? 1 : 2);
      let i0 = base + (t < .3 ? -1 : t > .75 ? 1 : 0) + (hv < 1.2 ? 1 : 0); if (hv < .9) i0 = 4; else if (mod(F.u + off, 13) === 0) i0 = 3; else if (hv > 3 && F.f === 'L') i0 -= 1;
      if (mod(F.u + off, 13) === 2 && Math.floor(hv) === 2) i0 = 4;      // a nail
      if (S.piles){ const pile = mod(F.u, 20); if (pile < 5) i0 = pile < 1 ? 0 : pile > 3 ? 3 : base; }      // a pile every pace or so, standing proud of the boards
      if ((nz(F.u, Math.floor(F.v)*2, 59) > .72)) i0 += 1;      // the grain darker in streaks
      col = tone(i0);
    } else if (S.ossuary && F.v >= 7 && F.v < h - 3){      // an ossuary (the Bone Orchards, R10): long bones stacked end-on in staggered rows, a row of
      // skulls every so often, each its own width and tone; the gaps a bone's own shade, never a dark hole, so it never reads as a checker in poor light
      const z = F.v - 7, cyc = Math.floor(z/17), w0 = z - cyc*17, skull = w0 >= 6 && w0 < 11, rowTop = cyc*17 + (skull ? 11 : w0 < 6 ? Math.floor(w0/3)*3 + 3 : 11 + Math.floor((w0 - 11)/3)*3 + 3);
      const ly = Math.floor(rowTop - z - .01), BONE = [[236, 226, 200], [214, 202, 174], [186, 172, 144], [150, 136, 112], [112, 100, 82]], GAP = [104, 92, 76];
      if (skull){ const row = cyc*7 + 3, uu = mod(F.u + Math.floor(hh(row, F.f === 'L' ? 1 : 2, 211, 3)*7), 400); let a0 = 0, sw = 6, cell = 0; for (;;){ sw = 6 + (hh(cell, row, 213, 1) < .35 ? 1 : 0); if (a0 + sw > uu || cell > 80) break; a0 += sw; cell++; } const lx = uu - a0, t = hh(cell, row, 215, 1);
        const M = ['.###.', '#####', '#o#o#', '##.##', '.#.#.'], ch2 = lx < 5 ? M[Math.min(4, ly)][lx] : '.';      /* (a skull's gap the bone shade below) */
        if (t < .2){ const kx = mod(uu, 3), ky = mod(ly, 3); col = kx === 2 || ky === 2 ? GAP : BONE[1 + (kx + ky > 1 ? 1 : 0) + (hh(cell, ly, 217, 1) < .3 ? 1 : 0)]; }      // (now and then a skull gone, its place packed with bones)
        else if (ch2 === '#'){ let i0 = (t < .45 ? 0 : t < .8 ? 1 : 2) + (lx > 2 ? 1 : 0) + (ly > 2 ? 1 : 0); if (ly === 0 && lx < 3) i0 -= 1; col = BONE[Math.max(0, Math.min(4, i0))]; }
        else if (ch2 === 'o') col = mix(GAP, [60, 52, 44], .45); else col = mix(GAP, BONE[3], ly === 4 ? .5 : .25); }
      else { const row = Math.floor(rowTop/3) + cyc*31, uu = F.u + Math.floor(hh(row, F.f === 'L' ? 1 : 2, 219, 5)*11);
        if (hh(row, 3, 243, 1) < .45){      // long bones laid lengthwise: a shaft between two knuckled ends, each its own length
          let a0 = 0, L = 0, i = 0; for (;;){ L = 8 + Math.floor(hh(i, row, 245, 1)*7); if (a0 + L > mod(uu, 400) || i > 80) break; a0 += L; i++; } const a = mod(uu, 400) - a0, t = hh(i, row, 247, 1);
          const end = a < 2 || a > L - 3, gap = a === L - 1; col = gap ? GAP : end ? BONE[Math.max(0, Math.min(4, (t < .5 ? 0 : 1) + ly))] : ly === 1 ? BONE[(t < .5 ? 1 : 2)] : ly === 0 ? BONE[t < .5 ? 2 : 3] : mix(GAP, BONE[3], .5); }
        else { let a0 = 0, Wd = 3, i = 0; for (;;){ Wd = 3 + (hh(i, row, 249, 1) < .4 ? 1 : 0); if (a0 + Wd > mod(uu, 400) || i > 140) break; a0 += Wd; i++; } const kx = mod(uu, 400) - a0, t = hh(i, row, 221, 1);      // bones end-on: round knuckles, a little gap between
          if (kx === Wd - 1 || (ly === 2 && (kx === 0 || kx === Wd - 2))) col = mix(GAP, BONE[3], .45); else { let i0 = (t < .35 ? 0 : t < .75 ? 1 : 2) + (kx > 1 ? 1 : 0) + (ly > 1 ? 1 : 0); col = BONE[Math.max(0, Math.min(4, i0))]; } } }
      if (F.f === 'R') col = mix(col, [70, 62, 56], .22);
    } else {      // coursed stone
      const st = stoneAt(F.f, F.u, F.v), joint = st.cv < 1 || st.a === 0;
      const topC = F.v >= h - 2*S.ch, gone = S.breach && st.course > 1 && (topC ? F.v - st.cv + S.ch > h - .5 || hh(st.id, 9, 223, style.length) < S.breach*5 : hh(st.id, 9, 223, style.length) < S.breach);      /* (more gone near the top: its line broken against the sky) */      // (the Shattered Sky: a block fallen out of the wall, the sky through it)
      if (gone){ const sk = F.v/h; col = st.cv > S.ch - 1.6 ? R[4] : st.a < 2 ? R[1] : st.b < 1 ? R[3] : nz(F.u*2, Math.floor(F.v)*3, 225) > .7 ? [236, 240, 246] : mix([186, 206, 232], [138, 168, 210], sk); }      // the soffit in shadow, the reveal lit, the far sky through it
      else if (joint){ col = MORT; if (st.cv < 1 && st.a > 0 && F.f === 'L' && hh(st.id, 3, 61, 1) < .2) col = mix(MORT, R[3], .35);      // a joint, recessed; now and then lime left in it
        if (S.snowjoint && st.cv < 1 && st.a > 0 && hh(st.id, 4, 227, 1) < S.snowjoint) col = F.f === 'L' ? [238, 244, 252] : [200, 214, 232];      // snow lodged along a course (the Frozen Heights)
        if (S.cramps && st.a === 0 && Math.abs(st.cv - S.ch/2) < 1 && hh(st.id, 7, 229, 1) < S.cramps) col = st.cv > S.ch/2 ? [118, 120, 130] : [66, 68, 78]; }      // an iron cramp across a joint (the Shattered Sky: the wall chained together)
      else {
        const t = hh(st.id, F.f === 'L' ? 1 : 2, 63, style.length); let i0 = base + (t < .28 ? -1 : t > .78 ? 1 : 0);
        const topRow = st.cv > S.ch - 1.3, foot = st.cv < 2, right = st.b === 0, left = st.a === 1;
        if (topRow) i0 -= 1;                                  // the arris under the joint above catches the light
        if (foot && !topRow) i0 += F.f === 'L' ? 0 : 1;       // the stone's foot in its own shade
        if (right) i0 += 1;                                   // the side away from the light
        if (left && F.f === 'L' && !topRow) i0 -= .5;
        // a chipped corner: the arris knocked away, its broken face lit
        const chip = S.chips && hh(st.id, 5, 67, F.f === 'L' ? 1 : 2) < S.chips;
        if (chip && ((st.a <= 2 && st.cv > S.ch - 2.3) || (st.b <= 1 && st.cv < 2.2 && hh(st.id, 6, 69, 1) < .5))){ col = mix(MORT, R[3], .3); }
        else { const n = nz(F.u + (st.id & 3)*5, Math.floor(F.v), 71); if (n > .8 && !topRow) i0 -= 1; else if (n < .16) i0 += 1;      // a little relief over the face of the stone, in broad patches
          col = tone(Math.round(i0)); }
        if (S.cramps && Math.abs(st.cv - S.ch/2) < 1){ const cid = st.a <= 3 ? st.id : st.b <= 2 ? st.id + 1 : -1;      // the cramp's iron bar either side of its joint, lit along its top, a rivet at each end
          if (cid >= 0 && hh(cid, 7, 229, 1) < S.cramps){ const up = st.cv > S.ch/2, rivet = st.a === 3 || st.b === 2; col = rivet ? (up ? [176, 178, 186] : [92, 94, 102]) : up ? [118, 120, 130] : [66, 68, 78]; } }
      }
    }
    if (HOLE && HOLE.mend && goneAt(F)){ const st = stoneAt(F.f, F.u, F.v), J = st.cv < 1 || st.a === 0; col = J ? mix(R[1], [206, 198, 184], .5) : mix(mix(col, R[F.f === 'L' ? 0 : 1], .5), [214, 190, 158], hh(st.id, 11, 241, 1)*.3); }      // (mended: fresh stone in pale new mortar)
    if (GAP && goneAt(F)){ const under = goneAt({f: F.f, u: F.u, lu: F.lu, v: F.v - 1.6}); put(x, y, under ? core(x, y, F) : tone(F.f === 'L' ? 0 : 1)); continue; }      // (the ledge the hole ends on catches the light)
    // the coping's lip throws its shadow on the face's top rows; the wall darkens towards its foot
    if (F.k < 1.4 && h > 10) col = mix(col, [20, 16, 34], .32);
    const fk = F.v < 7 ? (7 - F.v)/7 : 0; if (fk) col = mix(col, [24, 20, 34], .26*fk);
    if (h > 10){ const f = y/H, b = f < .5 ? 0 : f < .68 ? .07 : f < .84 ? .14 : .2; if (b) col = mix(col, [24, 20, 34], b); }      // banded towards its foot, as the old walls were (gfx/depth.js)
    put(x, y, col);
  }
  // the arris at the front corner: the lit face's last column worn bright, now and then chipped
  if (!flat) for (let y = 0; y < H; y++){ const x = 15; if (!solid[y*W + x] || y < 16) continue; const F = faceOf(x, y); if (!F) continue; const c0 = get(x, y);
    put(x, y, hh(y, dress, 73, 1) < .12 ? mix(MORT, R[3], .3) : mix(c0, R[0], .22)); }

  // ---- the top: coping stones seen from above, the back rim lit, the front lip in shade
  if (!flat) for (let y = 0; y < TOP; y++) for (let x = 0; x < W; x++){ const e = Math.abs(x + .5 - 16)/16 + Math.abs(y + .5 - 8)/8; if (e > 1) continue;
    const back = y < 8 || (y < 9 && Math.abs(x + .5 - 16) > 14), rim = e > .86;
    let col;
    // (the coping: a stone or two to a block, laid along the wall, a joint across it where the blocks meet; a little wear)
    // (the top in the dark above the torchlight, as the rock it meets: view/rockart.js; its stones a step apart)
    if (S.turf){ const t = nz(x*2 + pc*5, y*3 + pr*7, 81), n = hh(x, y, 321, dress); col = t > .6 ? [128, 152, 74] : t < .3 ? [88, 114, 54] : [108, 134, 62]; if (n < .06) col = [168, 184, 104]; else if (n > .985) col = [236, 232, 214]; }      // (cropped turf, a daisy or two)
    else if (S.rock){ const t = nz(x*2, y*3, 81 + dress); col = tone(t > .62 ? 2 : t < .3 ? 4 : 3); }
    else { const half = x + 2*y < 32 ? 0 : 1, t = hh(pc*2 + half, pr, 83, style.length), wear = nz(x + pc*32, y*2 + pr*16, 85); col = mix(tone(3), tone(t < .4 ? 2 : 3), .55); if (wear < .2) col = mix(col, R[4], .4);
      if (Math.abs(x + 2*y - 32) < 1 && !S.chalk) col = R[4]; }
    if (rim && !back) col = S.turf ? (hh(x, y, 323, dress) < .4 ? [96, 122, 56] : [116, 142, 68]) : S.chalk ? mix(col, R[2], .4) : R[3];
    // (over a breach the coping is gone too, from the lip inward, as deep as the hole is wide there)
    if (GAP && (GAP.f === 'L' ? x < 16 && y >= 8 : x >= 16 && y >= 8)){ const X2 = x < 16 ? x : x - 16, lip2 = GAP.f === 'L' ? 8 + X2*.5 : 16 - X2*.5, in2 = lip2 - y, F = {f: GAP.f, u: (GAP.f === 'L' ? pc*16 : mod(-pr, PER)*16) + X2, lu: X2, v: h - 1};
      if (in2 >= 0 && in2 < 4 + nz(X2*3, 5, 239)*4 && goneAt(F)) col = mix(core(x, y, {...F, v: h + in2*1.6}), [20, 16, 24], .25); }
    put(x, y, col); }
  if (!flat && !S.turf) for (let x = 0; x < 16; x++){ put(x, Math.floor(8 - x*.5), R[1]); put(31 - x, Math.floor(8 - x*.5), R[2]); }      // the back rim, lit
  if (!flat) for (let x = 0; x < 16; x++) if (!(GAP && GAP.f === 'L' && goneAt({f: 'L', u: pc*16 + x, lu: x, v: h - 1}))) put(x, Math.floor(8 + x*.5), mix(R[0], [255, 250, 240], .12));      // the lit edge where top meets the lit face
  if (!flat) for (let x = 16; x < 32; x++) if (!(GAP && GAP.f === 'R' && goneAt({f: 'R', u: mod(-pr, PER)*16 + x - 16, lu: x - 16, v: h - 1}))) put(x, Math.floor(16 - (x - 15)*.5), R[2]);

  const faces = []; for (let y = TOP; y < H; y++) for (let x = 0; x < W; x++) if (solid[y*W + x]){ const F = faceOf(x, y); if (F) faces.push([x, y, F]); }
  const pick = s => faces.length ? faces[Math.floor(hh(s, dress, 91, style.length)*faces.length)] : null;
  const ON = (x, y) => x >= 0 && y >= 0 && x < W && y < H && solid[y*W + x] && y >= TOP - 2;
  const tint = (x, y, to, k) => { if (!ON(x, y)) return; put(x, y, mix(get(x, y), to, k)); };
  const foot = flat ? () => h : x => x < 16 ? Math.floor(8 + x*.5 + h) : Math.floor(16 - (x - 16)*.5 + h);
  const topY = flat ? () => 0 : x => x < 16 ? Math.ceil(8 + x*.5) : Math.ceil(16 - (x - 15)*.5);
  if (h > 10){
    // damp running down from a joint, darker where it starts
    const nd = Math.round((S.damp || 0)*3*(dress === 3 ? 1.5 : 1));
    for (let k = 0; k < nd; k++){ const x = 1 + Math.floor(hh(k, dress, 101, sd)*30), y0 = topY(x) + 2 + Math.floor(hh(k, dress, 103, sd)*12), L = 6 + Math.floor(hh(k, dress, 107, sd)*18);
      for (let d = 0; d < L; d++){ const y = y0 + d; if (y >= foot(x)) break; tint(x, y, style === 'sewer' ? [40, 60, 34] : [30, 32, 44], .32*(1 - d/L)); if (d > 2 && hh(k, d, 109, 1) < .3) tint(x + (x < 15 ? 1 : -1), y, [30, 32, 44], .15); } }
    // cracks across the stones, a lit lip on their upper side
    if (S.cracks && hh(dress, 1, 111, sd) < S.cracks){ const p = pick(113); if (p){ let [x, y] = p; for (let d = 0; d < 7 + dress*2; d++){ if (!ON(x, y) || y < TOP + 1) break; put(x, y, R[4]); if (ON(x - 1, y - 1) && x < 16) tint(x - 1, y - 1, R[0], .35); x += hh(d, dress, 115, sd) < .5 ? 1 : hh(d, dress, 117, sd) < .5 ? -1 : 0; y += 1; } } }
    // the wall beside a breach split from its coping down, the crack forking once, its far side lit (world growth 5)
    if (FT && !HOLE){ const x0 = FT.f === 'L' ? 0 : 16, walk = (x, y, n, s2, lean) => { for (let d = 0; d < n; d++){ if (x <= x0 || x >= x0 + 15 || y >= foot(x) - 2) break; put(x, y, [22, 17, 26]); if (d < n*.6 && x > x0 + 1) put(x - 1, y, mix(R[4], [22, 17, 26], .5)); tint(x + 1, y, R[0], .5);
        if (s2 < 9 && d === (n >> 1)) walk(x, y, Math.round(n*.45), 9, -lean); const j = hh(d, s2, 245, sd); x += j < .3 + lean ? 1 : j > .72 + lean ? -1 : 0; if (hh(d, s2, 247, sd) > .18) y++; } };
      const x = x0 + 5 + Math.floor(hh(dress, 3, 249, sd)*6); walk(x, topY(x) + 1, h - 8, dress, .08); }
    // a Rift's seams: a jagged line of violet light down the face, brightest at its heart, lighting itself (M6.5)
    if (S.seams && hh(dress, 7, 201, sd) < S.seams){ let x = 3 + Math.floor(hh(dress, 8, 203, sd)*26), y = topY(x) + 1; const L = Math.max(6, h - 6);
      const SC = S.seamCol;      /* (a seam's own colours: star-fire, amber, the lights; a Rift's violet else, M6.8) */
      for (let d = 0; d < L; d++){ if (y >= foot(x) - 1) break; if (ON(x, y)){ const hot = d > L*.3 && d < L*.7; put(x, y, hot ? (SC ? SC[0] : [246, 226, 255]) : (SC ? SC[1] : [196, 150, 255])); glow[y*W + x] = SC ? 3 : 2; if (ON(x + 1, y)) tint(x + 1, y, SC ? SC[1] : [150, 96, 230], .5); if (ON(x - 1, y)) tint(x - 1, y, SC ? SC[1] : [120, 70, 200], .35); }
        x += hh(d, dress, 205, sd) < .33 ? 1 : hh(d, dress, 207, sd) < .5 ? -1 : 0; y++; } }
    // moss in the low joints and at the foot
    if (S.moss){ const MS = S.glowmoss ? [[150, 220, 170], [110, 170, 120], [70, 120, 84]] : [[122, 146, 74], [92, 116, 54], [64, 86, 42]];
      for (const [x, y, F] of faces){ const near = F.v < 10 + 6*S.moss, j = get(x, y), dark = j[0] + j[1] + j[2] < (MORT[0] + MORT[1] + MORT[2]) + 30;
        if (near && (dark || F.v < 2.5) && hh(x, y, 121, dress) < S.moss*(1 - F.v/18)) put(x, y, MS[F.f === 'L' ? (hh(x, y, 123, 1) < .4 ? 0 : 1) : 2]); } }
    // roots down from the top
    if (S.roots){ const n = 1 + (dress & 1) + (S.roots > .6 ? 1 : 0); for (let k = 0; k < n; k++){ let x = 2 + Math.floor(hh(k, dress, 131, sd)*28), y = topY(x) - 1; const L = 10 + Math.floor(hh(k, dress, 133, sd)*(h - 8));
      for (let d = 0; d < L; d++){ if (!ON(x, y)) { y++; continue; } put(x, y, d % 5 === 0 ? [138, 106, 66] : [100, 74, 44]); if (x < 16 && ON(x + 1, y)) tint(x + 1, y, [40, 28, 20], .35); if (hh(k, d, 135, 1) < .22) x += hh(k, d, 137, 1) < .5 ? 1 : -1; y++; } } }
    // ivy up from the foot
    if (S.ivy && hh(dress, 2, 141, sd) < S.ivy*2){ let x = 3 + Math.floor(hh(dress, 3, 143, sd)*26), y = foot(x) - 1; const L = 12 + Math.floor(hh(dress, 4, 145, sd)*(h - 4)), IV = [[86, 136, 58], [62, 106, 42], [44, 78, 30]];
      for (let d = 0; d < L; d++){ for (let dx = -1; dx <= 1; dx++) if (hh(x + dx, y, 147, 1) < .5) tint(x + dx, y, IV[x + dx < 16 ? (dx < 0 ? 0 : 1) : 2], .92); if (hh(d, x, 149, 1) < .25) x += hh(d, 1, 151, x) < .5 ? 1 : -1; y--; } }
    // lichen on the great slabs
    if (S.lichen) for (let k = 0; k < 6; k++){ const p = pick(161 + k); if (p && hh(k, dress, 163, 1) < S.lichen){ const [x, y] = p; tint(x, y, [200, 192, 80], .75); tint(x + 1, y, [168, 160, 64], .7); tint(x, y + 1, [168, 160, 64], .5); } }
    // soot climbing from the foot (the Cult's fires), and embers in the joints
    if (S.soot && hh(dress, 5, 171, sd) < S.soot){ const cx = 3 + Math.floor(hh(dress, 6, 173, sd)*26); for (const [x, y, F] of faces){ const d = Math.abs(x - cx); if (d < 6) tint(x, y, [14, 10, 12], .4*(1 - d/6)*(F.v < h*.8 ? 1 : .4)); } }
    if (S.ember) for (const [x, y, F] of faces){ const j = get(x, y); if (j[0] + j[1] + j[2] < 70 && F.v > 3 && hh(x, y, 181, dress) < .025*S.ember){ put(x, y, hh(x, y, 183, 1) < .4 ? [255, 210, 96] : [255, 132, 40]); glow[y*W + x] = 1; } }
    // a sewer's tide line
    if (S.tide) for (let x = 0; x < W; x++){ const y = foot(x) - 6; tint(x, y, [140, 150, 110], .45); for (let d = 1; d < 6; d++) tint(x, y + d, [34, 48, 30], .28); }
    // a bank's turf hanging over its lip, tuft by tuft
    if (S.turf) for (let x = 0; x < W; x++){ const y = topY(x), L1 = 2 + Math.floor(nz(x + pc*32, dress*5, 317)*5) + (hh(x, dress, 319, sd) < .3 ? 2 : 0); for (let d = -1; d < L1; d++) if (ON(x, y + d)) put(x, y + d, d < 1 ? (x < 16 ? [150, 172, 88] : [116, 142, 68]) : d === L1 - 1 ? [58, 76, 40] : x < 16 ? [110, 138, 62] : [82, 108, 50]); }
    // rime on the lip and icicles under it
    if (S.rime){ for (let x = 0; x < W; x++){ const y = topY(x); tint(x, y, [255, 255, 255], .8); if (hh(x, dress, 191, 1) < .3) for (let d = 1; d < 2 + Math.floor(hh(x, 2, 193, dress)*5); d++) tint(x, y + d, [240, 250, 255], .75 - d*.1); } }
    // the Frozen Heights: falls of ice frozen down the masonry from the coping, each its own width and length, clear at the
    // middle, a bright lit edge and a cold blue shadowed one, the stone showing through; a drift banked at the foot
    if (S.icefall){ const n = 1 + Math.floor(hh(dress, 11, 231, sd)*3);
      for (let k = 0; k < n; k++){ const x0 = 2 + Math.floor(hh(k, dress, 233, sd)*26), w = 4 + Math.floor(hh(k, dress, 235, sd)*5), L = Math.round(h*(.35 + hh(k, dress, 237, sd)*.55));
        for (let x = x0; x < x0 + w && x < W; x++){ const e = (x - x0)/(w - 1 || 1), len = L*(1 - .35*Math.abs(e - .4)) - (hh(x, k, 239, dress) < .3 ? 3 : 0), y0 = topY(x);
          for (let d = 0; d < len; d++){ const y = y0 + d; if (!ON(x, y)) continue; const tip = d > len - 3, c = e < .25 ? [246, 252, 255] : e > .75 ? [128, 168, 212] : [196, 224, 250]; tint(x, y, c, tip ? .5 : e < .25 || e > .75 ? .85 : .62); } } }
      for (let x = 0; x < W; x++){ const dh = 2 + Math.round(nz(x + dress*32, 3, 241)*4), f0 = foot(x); for (let d = 1; d <= dh; d++){ const y = f0 - d; if (ON(x, y)) tint(x, y, d === dh ? [255, 255, 255] : x < 16 ? [232, 242, 252] : [196, 212, 234], .9); } } }
    // a glaze of ice over carved stone (the ice-locked city, M6.8): paler and bluer, a bright run down each block's lit edge
    if (S.glaze){ for (const [x, y, F] of faces) tint(x, y, [214, 238, 255], S.glaze*(F.f === 'L' ? 1 : .6)); for (let y = TOP; y < H; y++){ if (ON(14, y)) tint(14, y, [255, 255, 255], .35); } }
    // the floor's grime at the foot, a step up the wall
    for (let x = 0; x < W; x++){ const y = foot(x); if (hh(x, dress, 197, 1) < .45) tint(x, y - 1, [40, 34, 30], .35); }
  }
  if (fx) fixture(fx, S, style, h, faceOf, ON, put, get, mix, tint, R, MORT, glow, dress, flat);
  g.putImageData(img, 0, 0);
  // embers and glow-moss light themselves (drawn bright over the stone)
  if (S.ember || S.glowmoss || S.lampglow || S.seams || S.fxGlow){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (glow[y*W + x]){ g.fillStyle = glow[y*W + x] === 3 ? (S.seamCol || [0, 0, 'rgba(255,170,60,.28)'])[2] : glow[y*W + x] === 2 ? 'rgba(190,120,255,.3)' : 'rgba(255,140,50,.25)'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } }
  return cv;
}

/* a flat run of wall (the Unending's round hall, view/towerring.js): tile k of a strip `run` px long, 32 px wide and h
   high, its courses carried on from tile to tile and round to the start; a fixture {k, f: 'L'} in its middle or none */
export function ringTile(style, k, run, h, fx){ const S = STYLES[style]; if (!S) return null; const key = 'ring' + style + k + ':' + run + (fx ? fx.k : '');
  const got = CACHE.get(key); if (got !== undefined) return got; return CACHE.set(key, paint(S, style, 0, 0, h, Math.floor(hh(k, run, 5, 7)*4), fx, {u0: k*W, run})); }
export const fixtureKinds = style => Object.entries((STYLES[style] || {}).fx || {});
export const ringHash = hh;

/* the Unending's bands' devices (R10), 7 by 7, read top row first: carved into their walls' emblem panels */
const EMBLEMS = {
  flame: ['...#...', '..##...', '..###..', '.####..', '.#####.', '#######', '.#####.'], bell: ['..###..', '.#####.', '.#####.', '.#####.', '#######', '...#...', '.......'],
  leaf: ['...#...', '..###..', '.#####.', '.##.##.', '..###..', '...#...', '...#...'], star: ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '##...##'],
  bolt: ['...##..', '..##...', '.#####.', '...##..', '..##...', '.##....', '#......'], flake: ['...#...', '#..#..#', '.#.#.#.', '###.###', '.#.#.#.', '#..#..#', '...#...'],
  gear: ['.#.#.#.', '#######', '.##.##.', '###.###', '.##.##.', '#######', '.#.#.#.'], chain: ['.##....', '#..#...', '.####..', '...#..#', '...####', '.....#.', '.......'],
  sun: ['#..#..#', '.#.#.#.', '..###..', '###.###', '..###..', '.#.#.#.', '#..#..#'], crown: ['#..#..#', '#.###.#', '#######', '#######', '.#####.', '.......', '.......'],
  hammer: ['#####..', '#####..', '..#....', '..#....', '..#....', '..#....', '..#....'], root: ['...#...', '..###..', '.#.#.#.', '#..#..#', '..#.#..', '.#...#.', '#.....#'],
  wave: ['.......', '.##..##', '#..##..', '.......', '.##..##', '#..##..', '.......'], skull: ['.#####.', '#######', '#.###.#', '#######', '.##.##.', '.#.#.#.', '.......'],
  eye: ['.......', '..###..', '.#...#.', '#..#..#', '.#...#.', '..###..', '.......'], rib: ['#.....#', '.#...#.', '#.#.#.#', '.#.#.#.', '#.#.#.#', '.#...#.', '#.....#'],
  moon: ['..###..', '.##....', '##.....', '##.....', '##.....', '.##....', '..###..'], heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...', '.......']};
/* a fixture on face f, about chest height, made as the thing is made */
function fixture(fx, S, style, h, faceOf, ON, put, get, mix, tint, R, MORT, glow, dress, flat){
  const L = fx.f === 'L', cxF = 8;      // the face's middle (face-local u)
  // a point on face f at face-local u and height v above the foot
  const at = flat ? (u, v) => [Math.round(u) + 8, Math.floor(h - v - .5)] : (u, v) => { if (L){ const x = Math.round(u), y = Math.floor(8 + x*.5 + h - v - .5); return [x, y]; } const x = 16 + Math.round(u), y = Math.floor(16 - (x - 16)*.5 + h - v - .5); return [x, y]; };
  const P = (u, v, col) => { const [x, y] = at(u, v); if (ON(x, y)) put(x, y, col); };
  const T = (u, v, col, k) => { const [x, y] = at(u, v); tint(x, y, col, k); };
  const IRON = [[92, 90, 98], [60, 58, 66], [36, 34, 42]], RUST = [120, 70, 40];
  const lit = L ? 0 : 1;      // the shaded face's things a tone darker
  switch (fx.k){
    case 'window': {      // a tall round-headed window set deep in the wall (R10, the Unending): its reveal, sill and leaded lights
      const u0 = cxF - 2, v0 = 12, w = 5, hW = 22, GL = S.glass || [[150, 170, 210]];
      for (let dv = -1; dv <= hW + 2; dv++) for (let du = -1; du <= w; du++){ const arch = dv >= hW - 2 ? Math.hypot(du - 2, dv - (hW - 2)) : 0, inner = dv >= 0 && dv < hW + 1 && du >= 0 && du < w && arch <= 2.6, ring = !inner && arch <= 3.6 && dv >= -1;
        if (ring || (dv === -1 && du >= -1 && du <= w)) P(u0 + du, v0 + dv, dv === -1 ? R[0] : du < 2 ? R[L ? 0 : 1] : R[3]);
        else if (inner){ const lead = du === 2 || (dv % 5) === 0; P(u0 + du, v0 + dv, lead ? [26, 22, 30] : mix(GL[(du + Math.floor(dv/5)) % GL.length], [0, 0, 0], du === w - 1 ? .45 : L ? 0 : .3)); if (!lead && L){ const [x, y] = at(u0 + du, v0 + dv); if (ON(x, y)) glow[y*W + x] = 3; } } }
      for (let d = 1; d < 4; d++) T(cxF, v0 - 1 - d, [16, 14, 20], .25*(1 - d/4)); break; }
    case 'buttress': {      // a buttress standing proud of the wall, foot to coping, stepped back twice, its lit face and its shadow
      const u0 = cxF - 3, w = 6;
      for (let dv = 0; dv < h - 1; dv++){ const step = dv > h*.7 ? 2 : dv > h*.38 ? 1 : 0, a = u0 + step, b = u0 + w - step;
        for (let du = a; du < b; du++) P(du, dv, du === a ? R[0] : du === b - 1 ? R[3] : mix(R[L ? 1 : 2], R[4], (dv % 7 === 0 ? .35 : 0)));
        P(b, dv, mix(R[4], [8, 6, 12], .4)); if ((dv === Math.floor(h*.38) || dv === Math.floor(h*.7)) ) for (let du = a - 1; du <= b; du++) P(du, dv, R[0]); }
      break; }
    case 'banner': {      // a long banner of the band's colours hung from an iron rod under the coping, its folds, a swallowtail and its device
      const BN = S.banner || [[170, 50, 50], [130, 34, 38], [90, 22, 28]], u0 = cxF - 3, w = 7, top = h - 4, bot = 12;
      for (let du = -1; du <= w; du++) P(u0 + du, top + 1, [70, 70, 80]);
      for (let dv = bot; dv <= top; dv++) for (let du = 0; du < w; du++){ if (dv < bot + 3 && Math.abs(du - 3) < (bot + 3 - dv)) continue;
        P(u0 + du, dv, BN[du === 0 ? 0 : du === w - 1 ? 2 : (du % 2 ? 1 : 0)]); }
      for (const [du, dv] of [[3, top - 5], [2, top - 6], [4, top - 6], [3, top - 7], [3, top - 6]]) P(u0 + du, dv, [236, 196, 90]);
      for (let du = 0; du < w; du++) T(u0 + du + 1, bot - 1, [10, 8, 12], .3); break; }
    case 'emblem': {      // the band's own device carved in relief in a sunk square panel: lit above and left, its shadow below and right
      const E = EMBLEMS[S.emblem] || EMBLEMS.star, u0 = cxF - 4, v0 = 20, n = 9;
      for (let dv = 0; dv < n; dv++) for (let du = 0; du < n; du++){ const edge = du === 0 || dv === n - 1 ? 0 : du === n - 1 || dv === 0 ? 4 : -1; P(u0 + du, v0 + dv, edge >= 0 ? R[edge === 0 ? (L ? 0 : 1) : 4] : mix(R[L ? 2 : 3], [0, 0, 0], .15)); }
      for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (E[j][i] === '#'){ const du = 1 + i, dv = n - 2 - j; if (!(E[j + 1] && E[j + 1][i] === '#')) P(u0 + du + 1, v0 + dv - 1, R[4]);
        P(u0 + du, v0 + dv, (j === 0 || E[j - 1][i] !== '#' || i === 0 || E[j][i - 1] !== '#') ? R[0] : R[L ? 1 : 2]); if (S.emCol && L && (i + j) % 3 === 0) P(u0 + du, v0 + dv, S.emCol); }
      break; }
    case 'ring': {      // an iron ring hanging from a staple, a rust stain below
      const u0 = cxF, v0 = 26; P(u0, v0 + 1, IRON[2]); P(u0, v0, IRON[1 + lit]);
      for (const [du, dv] of [[-1, -1], [1, -1], [-2, -2], [2, -2], [-2, -3], [2, -3], [-1, -4], [1, -4], [0, -4]]) P(u0 + du, v0 + dv, IRON[(du < 0 && dv > -3 ? 0 : 1) + lit]);
      for (let d = 5; d < 11; d++) T(u0, v0 - d, RUST, .3*(1 - (d - 5)/6)); break; }
    case 'sconce': {      // an empty iron sconce: a back plate, an arm, a cup black with old soot
      const u0 = cxF, v0 = 24; for (let dv = 0; dv < 4; dv++) P(u0, v0 + dv, IRON[1 + lit]);
      P(u0 + 1, v0 + 1, IRON[2]); P(u0 - 1, v0 + 4, IRON[0 + lit]); P(u0, v0 + 4, IRON[0 + lit]); P(u0 + 1, v0 + 4, IRON[1 + lit]);
      for (let d = 5; d < 14; d++) T(u0, v0 + d, [16, 12, 16], .38*(1 - (d - 5)/9)); break; }
    case 'lamp': {      // a miner's hook with a dead lamp
      const u0 = cxF, v0 = 28; P(u0, v0, IRON[1]); P(u0, v0 - 1, IRON[1]); P(u0 - 1, v0 - 2, [140, 110, 60]); P(u0, v0 - 2, [110, 84, 44]); P(u0 + 1, v0 - 2, [80, 60, 32]); P(u0, v0 - 3, [70, 52, 30]); break; }
    case 'lampniche': {      // the Mattock Kings' lamp niche (E4): a square-cut recess, a squat bronze lamp on its sill, a small flame and the soot of centuries above it
      const u0 = cxF - 3, v0 = 18, w = 6, hN = 8;
      for (let dv = 0; dv < hN; dv++) for (let du = 0; du < w; du++) P(u0 + du, v0 + dv, mix(R[4], [12, 10, 16], dv > hN - 3 ? .45 : .25));
      for (let du = -1; du <= w; du++) P(u0 + du, v0 - 1, R[0]);      // the sill, proud of the face
      for (let du = -1; du <= w; du++) P(u0 + du, v0 + hN, R[3]);       // the lintel's shade
      for (let dv = 0; dv < hN; dv++) P(u0 + w, v0 + dv, R[L ? 1 : 2]);
      const BZ = [[200, 150, 80], [150, 104, 52], [96, 64, 36]]; P(u0 + 1, v0, BZ[1]); P(u0 + 2, v0, BZ[0]); P(u0 + 3, v0, BZ[1]); P(u0 + 4, v0, BZ[2]); P(u0 + 2, v0 + 1, BZ[1]); P(u0 + 3, v0 + 1, BZ[2]);
      for (let d = 0; d < 5; d++) T(u0 + 3, v0 + 4 + d, [18, 14, 18], .3*(1 - d/5));      // soot over it
      if (dress !== 3){ const [fx0, fy0] = at(u0 + 3, v0 + 2), [fx1, fy1] = at(u0 + 3, v0 + 3); if (ON(fx0, fy0)){ put(fx0, fy0, [255, 196, 90]); glow[fy0*W + fx0] = 1; } if (ON(fx1, fy1)){ put(fx1, fy1, [255, 240, 180]); glow[fy1*W + fx1] = 1; } }      // a flame still burning (most of them)
      break; }
    case 'niche': {      // a round-headed niche cut into the stone: dark within, its sill lit, its head shading the back
      const u0 = cxF - 3, v0 = 16, w = 6, hN = 10;
      for (let dv = 0; dv < hN; dv++) for (let du = 0; du < w; du++){ const arch = dv >= hN - 2 && (du === 0 || du === w - 1); if (arch) continue; P(u0 + du, v0 + dv, mix(R[4], [10, 8, 14], dv > hN - 4 ? .5 : .3)); }
      for (let du = 0; du < w; du++) P(u0 + du, v0 - 1, R[0]);      // the sill
      for (let dv = 0; dv < hN - 1; dv++) P(u0 + w, v0 + dv, R[L ? 1 : 2]);      // the jamb on the lit side
      if (style === 'crypt' || style === 'cult' || style === 'temple'){ const c = style === 'cult' ? [170, 160, 150] : [218, 210, 190];      // a skull or an urn kept in it
        if (dress & 1){ P(u0 + 2, v0 + 2, c); P(u0 + 3, v0 + 2, c); P(u0 + 2, v0 + 3, c); P(u0 + 3, v0 + 3, mix(c, R[3], .4)); P(u0 + 2, v0 + 1, mix(c, R[3], .5)); }
        else { const U = [150, 110, 80]; P(u0 + 2, v0, U); P(u0 + 3, v0, U); P(u0 + 2, v0 + 1, mix(U, [255, 220, 180], .3)); P(u0 + 3, v0 + 1, U); P(u0 + 2, v0 + 2, U); P(u0 + 3, v0 + 2, mix(U, [0, 0, 0], .3)); P(u0 + 2, v0 + 3, U); } }
      break; }
    case 'carve': {      // a carved panel in relief: its frame lit above and left, shaded below and right, a figure in it
      const u0 = cxF - 5, v0 = 14, w = 11, hP = 13;
      for (let dv = 0; dv < hP; dv++) for (let du = 0; du < w; du++){ const edge = du === 0 || dv === hP - 1 ? 0 : du === w - 1 || dv === 0 ? 4 : -1; if (edge >= 0) P(u0 + du, v0 + dv, R[edge === 0 ? (L ? 0 : 1) : 4]); else P(u0 + du, v0 + dv, mix(R[L ? 2 : 3], [20, 16, 34], .18)); }
      // the figure stands proud: its lit face, and its shadow a pixel below and to the right
      const m = (du, dv, hi) => { const [sx, sy] = at(u0 + du + 1, v0 + dv - 1); if (ON(sx, sy) && du + 1 < w - 1 && dv - 1 > 0) put(sx, sy, R[4]); P(u0 + du, v0 + dv, R[hi ? 0 : (L ? 1 : 2)]); };
      if (style === 'crypt' || style === 'fey' && (dress & 1)){      // a skull over crossed bones
        for (const [a, b] of [[4, 9], [5, 9], [6, 9], [4, 8], [6, 8], [5, 7]]) m(a, b, b > 8 || a === 4);
        P(u0 + 4, v0 + 8, R[4]); P(u0 + 6, v0 + 8, R[4]);
        for (let k = 0; k < 5; k++){ m(3 + k, 2 + k, true); m(7 - k, 2 + k, false); } }
      else if (style === 'giant'){      // a giant's rune
        for (let k = 0; k < 9; k++) m(5, 2 + k, true); for (let k = 0; k < 3; k++){ m(5 + k, 9 - k, true); m(5 - k, 6 - k, false); } }
      else {      // a sun cross (temple, abbey, the Old Folk's knot)
        for (let k = 1; k < 10; k++) m(5, 1 + k, true); for (let k = 2; k < 9; k++) m(k + 1, 6, true);
        for (const [a, b] of [[4, 5], [6, 5], [4, 7], [6, 7]]) m(a, b, false); }
      break; }
    case 'sigil': {      // the Cult's eye cut into the black stone, its cuts smouldering
      const u0 = cxF, v0 = 22, E = [[-3, 0], [-2, 1], [-1, 2], [0, 2], [1, 2], [2, 1], [3, 0], [-2, -1], [-1, -2], [0, -2], [1, -2], [2, -1], [0, 0]];
      for (const [du, dv] of E){ const [x, y] = at(u0 + du, v0 + dv); if (ON(x, y)){ put(x, y, du === 0 && dv === 0 ? [255, 220, 120] : [220, 90, 40]); glow[y*32 + x] = 1; } }
      for (let d = 4; d < 10; d++) T(u0, v0 + d, [10, 8, 10], .35); break; }
    case 'drain': {      // a culvert's mouth low in the wall, a green trickle from it
      const u0 = cxF - 2, v0 = 3; for (let dv = 0; dv < 4; dv++) for (let du = 0; du < 5; du++) P(u0 + du, v0 + dv, dv === 3 ? R[0] : du === 0 || du === 4 ? IRON[1] : [16, 20, 18]);
      for (let du = 1; du < 4; du++) P(u0 + du, v0 + 1, IRON[1]);
      for (let d = 1; d < 4; d++) T(u0 + 2, v0 - d, [120, 160, 90], .6); break; }
    case 'spike': {      // a skyiron spike driven out of the glass (the starfall crater, M6.8): dark iron, a cold blue sheen up its lit side, its tip glinting
      const u0 = cxF, v0 = 10, len = 14 + (dress & 3)*3; for (let dv = 0; dv < len; dv++){ const wd = dv < len*.4 ? 1 : 0; P(u0, v0 + dv, dv > len - 3 ? [190, 210, 240] : [58, 60, 78]); P(u0 - 1, v0 + dv, [96, 110, 150]); if (wd) P(u0 + 1, v0 + dv, [30, 30, 44]); }
      for (let d = 1; d < 5; d++) T(u0 + 1, v0 - d, [10, 8, 12], .35); break; }
    case 'amber': {      // amber weeping from a root (the rootdeep, M6.8): a glowing drop with a thing caught in it
      const u0 = cxF, v0 = 18, A = [[255, 220, 120], [236, 166, 56], [180, 110, 34]];
      for (const [du, dv, k] of [[0, 0, 1], [1, 0, 2], [-1, 1, 1], [0, 1, 0], [1, 1, 1], [0, 2, 1], [0, 3, 2], [0, -1, 2]]){ const [x, y] = at(u0 + du, v0 + dv); if (ON(x, y)){ put(x, y, A[k]); glow[y*W + x] = 3; } }
      P(u0, v0 + 1, [70, 40, 20]); for (let d = 1; d < 7; d++) T(u0, v0 - d - 1, [200, 130, 40], .3*(1 - d/7)); break; }
    case 'nest': {      // a ledge nest (the eyrie, M6.8): woven sticks on a shelf, a bone or two hanging over its lip, droppings streaking below
      const u0 = cxF - 4, v0 = 20, ST = [[150, 118, 76], [110, 84, 52], [74, 56, 36]];
      for (let du = 0; du < 9; du++){ P(u0 + du, v0, ST[(du + dress) % 3]); P(u0 + du, v0 + 1, ST[(du*2 + 1) % 3]); if (du > 1 && du < 7) P(u0 + du, v0 + 2, ST[du % 2]); }
      P(u0 + 3, v0 - 1, [226, 220, 204]); P(u0 + 4, v0 - 1, [226, 220, 204]); P(u0 + 4, v0 - 2, [200, 194, 178]);
      for (let d = 1; d < 9; d++) T(u0 + 2 + (d % 3), v0 - d, [236, 236, 228], .3*(1 - d/9)); break; }
    case 'shield': {      // a round shield hung on the strakes (the ship-howe, M6.8): painted halves, an iron boss, the rim darker
      const u0 = cxF, v0 = 22, C = [[[178, 48, 40], [210, 190, 120]], [[40, 74, 120], [220, 210, 180]], [[200, 160, 60], [60, 50, 40]]][dress % 3];
      for (let dv = -3; dv <= 3; dv++) for (let du = -3; du <= 3; du++){ const r = Math.hypot(du, dv); if (r > 3.3) continue; P(u0 + du, v0 + dv, r > 2.6 ? IRON[1 + lit] : mix((du + dv) % 2 ? C[0] : C[(du > 0) === (dv > 0) ? 0 : 1], [0, 0, 0], lit*.2)); }
      P(u0, v0, IRON[0]); P(u0, v0 + 1, IRON[1]); for (let d = 4; d < 8; d++) T(u0 + 1, v0 - d, [12, 10, 10], .3); break; }
    case 'shell': {      // barnacles and a mussel bed at the tide line (sea caves, M6.8)
      const u0 = cxF - 3, v0 = 7; for (let k = 0; k < 9; k++){ const du = Math.floor(hh(k, dress, 211, 1)*7), dv = Math.floor(hh(k, dress, 213, 1)*4); P(u0 + du, v0 + dv, k % 3 ? [40, 44, 70] : [214, 210, 196]); }
      break; }
    case 'slit': {      // an arrow slit: deep and dark, splayed, its sill lit
      const u0 = cxF, v0 = 18; for (let dv = 0; dv < 11; dv++){ P(u0, v0 + dv, [14, 12, 18]); if (dv > 1 && dv < 9) P(u0 + 1, v0 + dv, R[4]); P(u0 - 1, v0 + dv, R[L ? 0 : 1]); }
      P(u0, v0 - 1, R[0]); P(u0 + 1, v0 - 1, R[1]); break; }
    case 'timber': {      // a mine's timber set: a squared post at the block's front corner on both faces, a cap beam over the open face, wedges
      const POST = [[156, 112, 64], [122, 86, 46], [90, 60, 32], [60, 40, 22]], top = h - 3;
      for (let v = 0; v < top; v++){ for (const [u, k] of [[12, 0], [13, 0], [14, 1], [15, 1]]){ const [x, y] = [u, Math.floor(8 + u*.5 + h - v - .5)]; if (ON(x, y)) put(x, y, POST[k + (v % 9 === 4 ? 1 : 0)]); }
        for (const [u, k] of [[0, 2], [1, 2], [2, 3]]){ const x = 16 + u, y = Math.floor(16 - u*.5 + h - v - .5); if (ON(x, y)) put(x, y, POST[k]); } }
      if (L) for (let u = 0; u < 16; u++) for (const [dv, k] of [[top + 2, 0], [top + 1, 1], [top, 1], [top - 1, 2]]){ const [x, y] = at(u, dv); if (ON(x, y)) put(x, y, POST[Math.min(3, k + (u % 8 === 5 ? 1 : 0))]); }
      else for (let u = 0; u < 16; u++) for (const [dv, k] of [[top + 2, 1], [top + 1, 2], [top, 2], [top - 1, 3]]){ const [x, y] = at(u, dv); if (ON(x, y)) put(x, y, POST[Math.min(3, k + (u % 8 === 5 ? 1 : 0))]); }
      for (let u = 0; u < 16; u++) T(u, top - 2, [20, 14, 10], .45);      // the beam's shadow on the rock
      for (let v = 0; v < top; v++){ const [x, y] = [11, Math.floor(8 + 11*.5 + h - v - .5)]; tint(x, y, [20, 14, 10], .35); }
      break; }
  }
}
