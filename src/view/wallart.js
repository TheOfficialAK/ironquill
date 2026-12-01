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
const W = 32, TOP = 16, PER = 4;        // a block's width, its diamond top, the bond's repeat in blocks
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hh = (a, b, c, d) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177) + Math.imul(d | 0, 2246822519)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0)/4294967296; };
const mod = (a, n) => ((a % n) + n) % n;

/* the looks: ramp (five tones, lightest first), mortar (a hex, else the ramp's darkest), course height, block lengths
   (min, max), what weathers it, and the fixtures it keeps (weights) */
export const STYLES = {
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
  sodwall:  {ramp: ['#8a9460', '#6e7a4a', '#566038', '#3e4628', '#262c18'], ch: 4, bl: [5, 9], moss: .6, roots: .3, fx: {}},
  fellwall: {ramp: ['#9aa09a', '#7c827e', '#626864', '#4a4e4c', '#303432'], ch: 6, bl: [6, 11], moss: .4, lichen: .4, cracks: .3, chips: .3, fx: {ring: 1, sconce: 1}},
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
  seacave:  {ramp: ['#8a9aa0', '#6a7a82', '#4e5c66', '#36424c', '#222c34'], rock: true, moss: .65, tide: true, damp: .6, fx: {shell: 2}, fp: .14},
  lightsring: {ramp: ['#d8dcd6', '#b0b6b2', '#8a908e', '#666c6e', '#44484e'], ch: 14, bl: [12, 18], lichen: .7, rime: true, cracks: .55, chips: .35, seams: .4, seamCol: [[220, 255, 220], [110, 230, 170], 'rgba(120,240,190,.28)'], fx: {carve: 2}},
};
Object.assign(STYLES, TOWER_WALLS);
/* a northern place's inner walls by its style (src/world/rules.js PLACE_STYLE) */
export const NORTH_WALL = {fellstown: 'fellwall', fells: 'fellwall', fellslate: 'fellwall', refuge: 'fellwall', cloister: 'fellwall', rime: 'logwall', trapper: 'logwall', lodge: 'logwall',
  stockade: 'logwall', hollow: 'logwall', raft: 'logwall', boom: 'logwall', amber: 'tarplank', stave: 'tarplank', glasswork: 'redwall', redstone: 'redwall', whalebone: 'sodwall', weald: 'weald'};
/* the epics' settings by name (they have no wall sprites of their own: their walls are only ever built here) */
const EPIC_WALL = {karrow: 'karrow', rimeice: 'ice', weald: 'weald', fells: 'fells'};
/* which look a dungeon's walls take: the setting's walls, or a crypt-set site's by its kind and country; caves, dens and
   digs keep their rock (null here: view/cliffart.js); a barrow keeps its dry-stone (null) */
const BY_WALLS = {sewer: 'sewer', mine: 'mine', fey: 'fey', forge: 'cult', frost: 'frost', fort: 'fort', quarry: 'quarry', temple: 'temple', wreck: 'wreck', giant: 'giant',
  crater: 'crater', rootdeep: 'rootdeep', canopy: 'canopy', eyrie: 'eyrie', icecity: 'icecity', shiphowe: 'shiphowe', seacave: 'seacave', lightsring: 'lightsring'};      /* (the north's eight, M6.8) */
/* a setting whose walls are only ever built here (the policing reads it in place of the old wall sprites) */
export const builtWalls = (set, walls) => !!(BY_WALLS[walls] || EPIC_WALL[set]);
export function wallStyle(where, setWalls){
  if (!where) return 'crypt';
  if (where.rift) return 'rift';      // a Hollow Rift's own stone (M6.5)
  { const b = bandKey(where); if (b && STYLES['tw_' + b]) return 'tw_' + b; }      // a band of the Unending (view/towerdress.js)
  if (where.set && where.set !== 'crypt') return BY_WALLS[setWalls] || EPIC_WALL[where.set] || null;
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
export function wallBlock(style, c, r, tall, faceL, faceR, fixAt){
  const S = STYLES[style]; if (!S) return null;
  const mk = ((r*4096 + c)*2 + (tall ? 1 : 0))*4 + (faceL ? 2 : 0) + (faceR ? 1 : 0), mkey = MEMO.get(mk);
  if (mkey !== undefined && mkey.s === style){ const got = CACHE.get(mkey.k); if (got !== undefined) return got; }
  const h = tall ? 44 : 8, pc = mod(c, PER), pr = mod(r, PER), dress = Math.floor(hh(c, r, 5, 7)*4);
  const fx = tall ? fixtureAt(style, c, r, faceL, faceR, fixAt) : null;
  const key = style + (tall ? 'T' : 'l') + pc + pr + dress + (fx ? fx.k + fx.f : ''); MEMO.set(mk, {s: style, k: key});
  const got = CACHE.get(key); if (got !== undefined) return got;
  if (WALLART.left <= 0) return null;      // painted on a later frame: the old sprite stands in till then
  const t0 = performance.now(), cv = paint(S, style, pc, pr, h, dress, fx), dt = performance.now() - t0;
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
function paint(S, style, pc, pr, h, dress, fx){
  const H = TOP + h, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), img = g.createImageData(W, H), px = img.data, R = S.ramp.map(hx), MORT = S.mortar ? hx(S.mortar) : R[4];
  const solid = new Uint8Array(W*H), glow = new Uint8Array(W*H);
  const put = (x, y, col, a = 255) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y*W + x)*4; px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; px[o + 3] = a; solid[y*W + x] = 1; };
  const get = (x, y) => { const o = (y*W + x)*4; return [px[o], px[o + 1], px[o + 2]]; };
  const mix = (a, b, k) => [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k];
  const tone = i => R[Math.max(0, Math.min(4, i))];
  const sd = style.length*131 + dress*977;
  // where each face pixel lies: face, u along the wall's run (counted in the run, so the bond carries on), v up from the foot
  const faceOf = (x, y) => { if (x < 16){ const top = 8 + x*.5, v = top + h - (y + .5); if (y + .5 >= top && v >= 0) return {f: 'L', u: pc*16 + x, lu: x, v, k: y + .5 - top}; return null; }
    const top = 16 - (x - 16)*.5, v = top + h - (y + .5); if (y + .5 >= top - .5 && v >= -.5) return {f: 'R', u: mod(-pr, PER)*16 + (x - 16), lu: x - 16, v: Math.max(0, v), k: y + 1 - top}; return null; };
  const RUN = PER*16;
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
    } else if (S.strata){      // a quarry's face: beds of stone, each its own tone, the cut steps between them
      const band = Math.floor(F.v / 4), t = hh(band, F.f === 'L' ? 1 : 2, 51, 1); let i0 = base + (t < .3 ? -1 : t > .7 ? 1 : 0);
      if (F.v % 4 < .9) i0 = base + 2; else if (F.v % 4 > 3.1 && F.f === 'L') i0 -= 1;
      if (hh(F.u, Math.floor(F.v), 53, dress) < .03) i0 += 1;      // pick marks
      col = tone(i0);
    } else if (S.planks){      // a hull's planking: strakes staggered, caulked seams, nail heads
      const course = Math.floor(F.v / 4), hv = F.v % 4, off = course % 2 ? 5 : 0, seg = Math.floor((F.u + off)/13), t = hh(course, seg, 57, F.f === 'L' ? 1 : 2);
      let i0 = base + (t < .3 ? -1 : t > .75 ? 1 : 0) + (hv < 1.2 ? 1 : 0); if (hv < .9) i0 = 4; else if (mod(F.u + off, 13) === 0) i0 = 3; else if (hv > 3 && F.f === 'L') i0 -= 1;
      if (mod(F.u + off, 13) === 2 && Math.floor(hv) === 2) i0 = 4;      // a nail
      if ((nz(F.u, Math.floor(F.v)*2, 59) > .72)) i0 += 1;      // the grain darker in streaks
      col = tone(i0);
    } else {      // coursed stone
      const st = stoneAt(F.f, F.u, F.v), joint = st.cv < 1 || st.a === 0;
      if (joint){ col = MORT; if (st.cv < 1 && st.a > 0 && F.f === 'L' && hh(st.id, 3, 61, 1) < .2) col = mix(MORT, R[3], .35); }      // a joint, recessed; now and then lime left in it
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
      }
    }
    // the coping's lip throws its shadow on the face's top rows; the wall darkens towards its foot
    if (F.k < 1.4 && h > 10) col = mix(col, [20, 16, 34], .32);
    const fk = F.v < 7 ? (7 - F.v)/7 : 0; if (fk) col = mix(col, [24, 20, 34], .26*fk);
    if (h > 10){ const f = y/H, b = f < .5 ? 0 : f < .68 ? .07 : f < .84 ? .14 : .2; if (b) col = mix(col, [24, 20, 34], b); }      // banded towards its foot, as the old walls were (gfx/depth.js)
    put(x, y, col);
  }
  // the arris at the front corner: the lit face's last column worn bright, now and then chipped
  for (let y = 0; y < H; y++){ const x = 15; if (!solid[y*W + x] || y < 16) continue; const F = faceOf(x, y); if (!F) continue; const c0 = get(x, y);
    put(x, y, hh(y, dress, 73, 1) < .12 ? mix(MORT, R[3], .3) : mix(c0, R[0], .22)); }

  // ---- the top: coping stones seen from above, the back rim lit, the front lip in shade
  for (let y = 0; y < TOP; y++) for (let x = 0; x < W; x++){ const e = Math.abs(x + .5 - 16)/16 + Math.abs(y + .5 - 8)/8; if (e > 1) continue;
    const back = y < 8 || (y < 9 && Math.abs(x + .5 - 16) > 14), rim = e > .86;
    let col;
    // (the coping: a stone or two to a block, laid along the wall, a joint across it where the blocks meet; a little wear)
    // (the top in the dark above the torchlight, as the rock it meets: view/rockart.js; its stones a step apart)
    if (S.rock){ const t = nz(x*2, y*3, 81 + dress); col = tone(t > .62 ? 2 : t < .3 ? 4 : 3); }
    else { const half = x + 2*y < 32 ? 0 : 1, t = hh(pc*2 + half, pr, 83, style.length), wear = nz(x + pc*32, y*2 + pr*16, 85); col = mix(tone(3), tone(t < .4 ? 2 : 3), .55); if (wear < .2) col = mix(col, R[4], .4);
      if (Math.abs(x + 2*y - 32) < 1) col = R[4]; }
    if (rim && !back) col = R[3];
    put(x, y, col); }
  for (let x = 0; x < 16; x++){ put(x, Math.floor(8 - x*.5), R[1]); put(31 - x, Math.floor(8 - x*.5), R[2]); }      // the back rim, lit
  for (let x = 0; x < 16; x++) put(x, Math.floor(8 + x*.5), mix(R[0], [255, 250, 240], .12));      // the lit edge where top meets the lit face
  for (let x = 16; x < 32; x++) put(x, Math.floor(16 - (x - 15)*.5), R[2]);

  const faces = []; for (let y = TOP; y < H; y++) for (let x = 0; x < W; x++) if (solid[y*W + x]){ const F = faceOf(x, y); if (F) faces.push([x, y, F]); }
  const pick = s => faces.length ? faces[Math.floor(hh(s, dress, 91, style.length)*faces.length)] : null;
  const ON = (x, y) => x >= 0 && y >= 0 && x < W && y < H && solid[y*W + x] && y >= TOP - 2;
  const tint = (x, y, to, k) => { if (!ON(x, y)) return; put(x, y, mix(get(x, y), to, k)); };
  const foot = x => x < 16 ? Math.floor(8 + x*.5 + h) : Math.floor(16 - (x - 16)*.5 + h);
  const topY = x => x < 16 ? Math.ceil(8 + x*.5) : Math.ceil(16 - (x - 15)*.5);
  if (h > 10){
    // damp running down from a joint, darker where it starts
    const nd = Math.round((S.damp || 0)*3*(dress === 3 ? 1.5 : 1));
    for (let k = 0; k < nd; k++){ const x = 1 + Math.floor(hh(k, dress, 101, sd)*30), y0 = topY(x) + 2 + Math.floor(hh(k, dress, 103, sd)*12), L = 6 + Math.floor(hh(k, dress, 107, sd)*18);
      for (let d = 0; d < L; d++){ const y = y0 + d; if (y >= foot(x)) break; tint(x, y, style === 'sewer' ? [40, 60, 34] : [30, 32, 44], .32*(1 - d/L)); if (d > 2 && hh(k, d, 109, 1) < .3) tint(x + (x < 15 ? 1 : -1), y, [30, 32, 44], .15); } }
    // cracks across the stones, a lit lip on their upper side
    if (S.cracks && hh(dress, 1, 111, sd) < S.cracks){ const p = pick(113); if (p){ let [x, y] = p; for (let d = 0; d < 7 + dress*2; d++){ if (!ON(x, y) || y < TOP + 1) break; put(x, y, R[4]); if (ON(x - 1, y - 1) && x < 16) tint(x - 1, y - 1, R[0], .35); x += hh(d, dress, 115, sd) < .5 ? 1 : hh(d, dress, 117, sd) < .5 ? -1 : 0; y += 1; } } }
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
    // rime on the lip and icicles under it
    if (S.rime){ for (let x = 0; x < W; x++){ const y = topY(x); tint(x, y, [255, 255, 255], .8); if (hh(x, dress, 191, 1) < .3) for (let d = 1; d < 2 + Math.floor(hh(x, 2, 193, dress)*5); d++) tint(x, y + d, [240, 250, 255], .75 - d*.1); } }
    // a glaze of ice over carved stone (the ice-locked city, M6.8): paler and bluer, a bright run down each block's lit edge
    if (S.glaze){ for (const [x, y, F] of faces) tint(x, y, [214, 238, 255], S.glaze*(F.f === 'L' ? 1 : .6)); for (let y = TOP; y < H; y++){ if (ON(14, y)) tint(14, y, [255, 255, 255], .35); } }
    // the floor's grime at the foot, a step up the wall
    for (let x = 0; x < W; x++){ const y = foot(x); if (hh(x, dress, 197, 1) < .45) tint(x, y - 1, [40, 34, 30], .35); }
  }
  if (S.build && h > 10) built(S.build, faces, h, put, get, mix, R, glow, nz, dress);
  if (fx) fixture(fx, S, style, h, faceOf, ON, put, get, mix, tint, R, MORT, glow, dress);
  g.putImageData(img, 0, 0);
  // embers and glow-moss light themselves (drawn bright over the stone)
  if (S.ember || S.glowmoss || S.lampglow || S.seams || S.fxGlow){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (glow[y*W + x]){ g.fillStyle = glow[y*W + x] === 3 ? (S.seamCol || [0, 0, 'rgba(255,170,60,.28)'])[2] : glow[y*W + x] === 2 ? 'rgba(190,120,255,.3)' : 'rgba(255,140,50,.25)'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } }
  return cv;
}

/* a band's own build over its face (R10, the Unending's bands: "unique and detailed"): what the wall is made as, laid along
   the wall's run (u, so it carries on block to block) and up from its foot (v). B.k: timber (a timber frame over stone,
   louvres and bell-rope slots), vines (thick stems and leaves, or roots, veins or lava without), arcade (an arcade of
   arches, pointed or round, filled with stained glass, gold tracery or black water), brass (riveted bands, gears and star
   charts, or verdigris and rods), marble (veined marble with gold ribs), ribs (a ribcage's curve), ossuary (skulls and
   long bones stacked), panes (framed black glass), chains (iron chains hung from the top). */
function built(B, faces, h, put, get, mix, R, glow, nz, dress){
  const sh = F => F.f === 'L' ? 0 : 1, ramp = (c, i) => c[Math.max(0, Math.min(c.length - 1, i))];
  const OAK = [[150, 108, 66], [118, 82, 48], [86, 58, 34], [56, 36, 22], [34, 22, 14]];
  for (const [x, y, F] of faces){ const u = F.u, v = F.v, s = sh(F), k = F.f === 'L' ? 0 : 1; let c = null, gl = 0;
    switch (B.k){
      case 'timber': {      // posts every block, a rail at mid height and a sole plate, braces in the bays; louvres and rope slots
        const T = B.wood || OAK, q = u % 16, rail = h*.55;
        if (q < 2) c = ramp(T, q + s*2);
        else if (v < 2.5 || (v >= rail && v < rail + 2)) c = ramp(T, (v < 1.5 || v >= rail + 1 ? 2 : 0) + s);
        else if (v > h - 2.5) c = ramp(T, 1 + s);
        else if (B.brace && v < rail && Math.abs((q - 2) - (v - 2.5)*13/(rail - 2.5)) < 1) c = ramp(T, 1 + s);
        else if (B.louvre && (u % 32) >= 4 && (u % 32) <= 13 && v > rail + 4 && v < h - 5){ const r = Math.floor(v - rail - 4) % 3; c = r === 0 ? ramp(T, 1 + s) : r === 1 ? ramp(T, 3 + s) : [14, 12, 16];      // louvre boards, dark gaps
          if ((u % 32) === 4 || (u % 32) === 13) c = ramp(T, 2 + s); }
        else if (B.rope && (u % 32) >= 22 && (u % 32) <= 24 && v > 5 && v < rail - 1){ const m = u % 32; c = m === 23 ? (Math.floor(v) % 3 ? [196, 164, 112] : [150, 120, 78]) : [16, 12, 14]; }      // a slot cut for the bell-rope, the rope through it
        break; }
      case 'vines': {      // stems up the face (a sway of their own), leaves round them, a canopy hung from the top; crumbling stone behind
        const P = Math.floor(u/32), base = P*32;
        if (B.crumble && v > h*.45 && v < h - 4 && nz(u*2, Math.floor(v)*2, 211 + P) > .74){ c = mix(R[4], [10, 8, 12], .5); if (nz(u*2, Math.floor(v + 1)*2, 211 + P) <= .74) c = R[0]; }      // a stone fallen out, its lip lit
        for (let j = 0; j < 2; j++){ const uc = base + 8 + 16*j + (B.sway || 3)*Math.sin(v*.21 + j*2.1 + P*1.7), d = Math.abs(u - uc), top = h*(.72 + .25*j)*(B.reach || 1), wd = B.wide || 1.2;
          if (v > top) continue;
          if (d < wd){ c = ramp(B.stem, (d < wd*.5 ? 0 : 1) + s); if (B.glow) gl = B.glow === true ? 1 : B.glow; break; }
          if (B.leaf && d < 4.8 && hh(Math.floor(u), Math.floor(v), 221 + j, 1) < .62*(1 - d/5.5) + .12){ c = ramp(B.leaf, (hh(Math.floor(u), Math.floor(v), 223, 1) < .4 ? 0 : 1) + s); break; }
          if (B.twig && d < 3.4 && Math.abs(Math.sin(v*.9 + uc)) > .93){ c = ramp(B.stem, 1 + s); break; } }
        if (!c && B.leaf && v > h - 7 && hh(Math.floor(u), Math.floor(v), 225, 1) < .5 + (v - (h - 7))*.07) c = ramp(B.leaf, (v > h - 3 ? 0 : 1) + s);      // the canopy over the top
        if (!c && B.planter && (u % 32) >= 20 && (u % 32) <= 29 && v < 7){ const m = u % 32; c = v > 5 ? ramp(B.leaf || B.stem, 0 + s) : v > 4.2 ? [58, 42, 30] : ramp([[196, 120, 80], [164, 94, 60], [124, 70, 46], [84, 46, 30]], (m === 20 ? 0 : m === 29 ? 2 : 1) + s + (v < 1 ? 1 : 0)); }      // a terracotta planter, its soil, a tuft
        break; }
      case 'arcade': {      // piers every block with capitals and bases; the openings round- or point-headed, filled
        const q = u % 16, half = 6.5, du = q - 9, vs = h*(B.spring || .5);
        if (q < 3){ c = ramp(R, q === 0 ? 0 : 1 + s); if (Math.abs(v - vs) < 1.2 || v < 2) c = ramp(R, 0 + s); break; }
        let inside = false, ring = false;
        if (v < vs){ inside = Math.abs(du) < half - 1; ring = !inside && Math.abs(du) < half; }
        else { const r2 = B.point ? Math.hypot(Math.abs(du) + half*.6, v - vs)/(half*1.6) : Math.hypot(du, v - vs)/half; inside = r2 < .86; ring = !inside && r2 < 1.05; }
        if (ring) c = ramp(R, (du < 0 ? 0 : 2) + s);      // the voussoirs and reveal: lit on one side, shaded on the other
        else if (inside){
          if (B.fill === 'glass'){ const lu = Math.floor((u + 1)/3), lv = Math.floor(v/3), lead = (u + 1) % 3 === 0 || Math.floor(v) % 3 === 0;
            c = lead ? [30, 26, 36] : mix(B.glass[Math.floor(hh(lu, lv, 231, 1)*B.glass.length)], [0, 0, 0], s*.3); if (!lead && !s) gl = 3; }
          else if (B.fill === 'gold'){ const r = Math.hypot(du, v - vs + 2), a = Math.atan2(v - vs + 2, du);
            c = (Math.abs(r - 3.2) < .6 || (r > 4 && Math.abs(Math.sin(a*4)) < .18)) ? ramp([[255, 236, 150], [228, 186, 80], [170, 128, 40]], s + (du > 0 ? 1 : 0)) : mix(R[4], [20, 14, 10], .5); }
          else { c = v < 6 ? (Math.floor(v + u*.3) % 3 === 0 ? [120, 150, 180] : [30, 44, 62]) : mix(R[4], [6, 8, 14], .6); }      // black water in the arch's foot
        }
        break; }
      case 'brass': {      // riveted bands round the wall; gears let in and star charts between them; or rods
        const BR = B.metal, b1 = h*.28, b2 = h*.72, q = u % 32;
        for (const b0 of [b1, b2]) if (v >= b0 && v < b0 + 2.5){ c = ramp(BR, (v < b0 + 1 ? 0 : v > b0 + 2 ? 2 : 1) + s); if (Math.floor(u) % 6 === 2 && v >= b0 + .8 && v < b0 + 1.8) c = ramp(BR, 3); }
        if (c) break;
        if (B.rods && (u % 16) >= 7 && (u % 16) <= 8 && v > 2){ c = ramp(BR, (u % 16) - 7 + s); break; }
        if (B.gears && q >= 4 && q <= 16){ const du = q - 10, dv = v - h*.5, r = Math.hypot(du, dv), a = Math.atan2(dv, du);
          if (r < 1.4) c = ramp(BR, 0 + s); else if (r < 3.3 && Math.abs(Math.sin(a*3)) < .3) c = ramp(BR, 1 + s); else if (r >= 3.3 && r < 4.6) c = ramp(BR, (dv < 0 ? 0 : 1) + s);
          else if (r >= 4.6 && r < 6 && Math.cos(a*10) > .2) c = ramp(BR, 1 + s); else if (r < 6.2) c = ramp(R, 4); }
        else if (B.chart && q >= 19 && q <= 29 && v > b1 + 4 && v < b2 - 2){ const e = q === 19 || q === 29 || v < b1 + 5 || v > b2 - 3;
          c = e ? ramp(BR, 1 + s) : [26 - s*6, 30 - s*6, 58 - s*10]; const fu = Math.floor(u), fv = Math.floor(v);
          if (!e && hh(fu, fv, 241, 1) < .09){ c = [255, 244, 190]; gl = 3; } else if (!e && (fu + fv*2) % 7 === 0 && hh(fu >> 2, fv >> 2, 243, 1) < .5) c = [96, 104, 150]; }      // stars and the chart's lines
        break; }
      case 'marble': {      // veined marble, a slab joint now and then, gold ribs up it and a gold band at foot and head
        const G = [[255, 236, 150], [232, 190, 84], [176, 132, 44], [120, 86, 28]], q = u % 16;
        if (q >= 7 && q <= 8) c = ramp(G, q - 7 + s);
        else if (v < 2 || v > h - 2.5) c = ramp(G, (v < 1 || v > h - 1.5 ? 1 : 0) + s);
        else { const n = nz(Math.floor(u), Math.floor(v), 251), vein = Math.abs(Math.sin(u*.31 + v*.17 + n*5)) < .07 && (u % 64) < 40;
          c = vein ? ramp(R, 3) : mix(ramp(R, 0 + s), [255, 255, 255], s ? 0 : .12); if (Math.floor(v) % 22 === 0 || (u % 32) === 0) c = ramp(R, 2 + s); }
        break; }
      case 'ribs': {      // the great ribs bowing out of the wall, the wet membrane between them, a vein along it
        const q = u % 16, cu = 8 + 2.4*Math.sin(v*.12), d = q - cu;
        if (Math.abs(d) < 2) c = ramp(B.bone, (d < -.6 ? 0 : d > .6 ? 2 : 1) + s);
        else { c = mix(ramp(R, 2 + s), [40, 10, 24], .2); if (Math.abs(Math.sin(v*.35 + u*.4)) < .08) c = B.vein; if (Math.abs(d) < 3) c = mix(c, [0, 0, 0], .3); }
        break; }
      case 'ossuary': {      // skulls set in rows, long bones laid between the rows
        if (v < 3 || v > h - 3) break;
        const BN = [[236, 226, 200], [206, 194, 166], [160, 148, 124], [110, 100, 84]], du = Math.floor(u) % 8, dv = Math.floor(v - 3) % 8;
        if (dv <= 1){ c = du === 0 || du === 7 ? ramp(BN, 1 + s) : ramp(BN, dv + s); if (dv === 1 && (du === 0 || du === 7)) c = ramp(BN, 2 + s); }      // a long bone, its knuckles at the ends
        else if (du >= 1 && du <= 5 && dv >= 2 && dv <= 6){ c = ramp(BN, (du === 1 || dv === 2 ? 0 : du === 5 ? 2 : 1) + s);
          if (dv === 4 && (du === 2 || du === 4)) c = [24, 18, 16]; if (dv === 5 && du === 3) c = [44, 34, 30]; if (dv === 6) c = (du % 2) ? ramp(BN, 1 + s) : [44, 34, 30]; }      // the eyes, the nose, the teeth
        else c = [26, 22, 22];
        break; }
      case 'panes': {      // framed panes of black glass, a sheen across each
        const q = u % 16, rowH = h*.5, fv = v % rowH, fr = q < 2 || fv < 1.5 || v < 2;
        if (fr) c = ramp(B.frame, (q === 0 || fv < .8 ? 0 : 1) + s);
        else { c = [14 + s*0, 12, 22 - s*6]; const sh2 = (q + fv*.7) % 11; if (sh2 < 1.2 && !s) c = [180, 170, 220]; else if (sh2 < 2.4) c = [52, 46, 80 - s*20]; }
        break; }
      case 'chains': {      // iron chains hung from the top in every block, their links turning, a shadow on the stone beside them
        const q = u % 16, top = h - 1, low = h*.22 + (Math.floor(u/16) % 2)*6, IR = [[168, 170, 180], [116, 118, 128], [70, 72, 82], [34, 34, 40]];
        if (v > low && v < top){ const n = Math.floor((top - v)/4), L = Math.floor(top - v) % 4;
          if (n % 2 === 0){ if (q === 6) c = IR[0 + s]; else if (q === 8) c = IR[2 + s]; else if (q === 7 && (L === 0 || L === 3)) c = IR[1 + s]; }
          else if (q === 7) c = IR[(L === 0 ? 0 : 1) + s]; else if (q === 8 && L > 0) c = IR[3];
          if (!c && q === 9) c = mix(get(x, y), [10, 12, 10], .45); }
        else if (v <= low && v > low - 3 && q >= 5 && q <= 9) c = IR[(q === 5 ? 0 : q === 9 ? 2 : 1) + s];      // the shackle at its foot
        break; } }
    if (c){ put(x, y, c); if (gl) glow[y*32 + x] = gl; else glow[y*32 + x] = 0; } }
}

/* a fixture on face f, about chest height, made as the thing is made */
function fixture(fx, S, style, h, faceOf, ON, put, get, mix, tint, R, MORT, glow, dress){
  const L = fx.f === 'L', cxF = 8;      // the face's middle (face-local u)
  // a point on face f at face-local u and height v above the foot
  const at = (u, v) => { if (L){ const x = Math.round(u), y = Math.floor(8 + x*.5 + h - v - .5); return [x, y]; } const x = 16 + Math.round(u), y = Math.floor(16 - (x - 16)*.5 + h - v - .5); return [x, y]; };
  const P = (u, v, col) => { const [x, y] = at(u, v); if (ON(x, y)) put(x, y, col); };
  const T = (u, v, col, k) => { const [x, y] = at(u, v); tint(x, y, col, k); };
  const IRON = [[92, 90, 98], [60, 58, 66], [36, 34, 42]], RUST = [120, 70, 40];
  const lit = L ? 0 : 1;      // the shaded face's things a tone darker
  switch (fx.k){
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
