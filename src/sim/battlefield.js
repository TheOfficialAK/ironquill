/* The great beasts' battlefields (iq-m5-277, M6.2; the M6 design's choice 10 as amended 13 Nov: "always on a battlefield map
   of its own, which every hero in the fight moves to. The World Builder lays it out large, from the beast's country and
   weather: a ravine with ledges, a burnt village, a ruined fort, a forest clearing with felled trunks, a frozen lake, a
   cliffside. Each has high ground, cover, rocks, wreckage and several ways in, with room for 12 heroes and allied parties to
   spread out. Never a plain field"; giant bosses' arenas follow the same rule: choice 12, the arena growing to fit; and the
   user's standing rule of 13 Nov: "ensure everything is designed so it's unique and detailed across all assets, the way
   locations are furnished": never a reused layout).

   Each is a scene map (sim/scene.js buildArea hands the maps 'bf_*' here), larger than a road's (FIELD.W x FIELD.H), laid in
   four passes: the land's bones (rock faces, ruined walls, the lake, the mere's channels, the vents' basalt ridges, the
   treeline), each drawn from the hunt's own seed (where the walls wander, how wide the ravine, the fort's size and which
   corner its keep fell in, the lake's shape and its islands, how many houses burned and where, mirrored or not), so no two
   fields of a kind are laid alike; then the ways in carved and kept clear (FIELD.ways at least, each a lane from an edge
   to the middle, so a hunting party and the parties that join it can come in from more than one side); then cover,
   wreckage and dressing through the World Builder's placer (src/world/place.js) from the catalogue; then the beast's own
   spoor (SPOOR: the Thornback's wallow and the trees it felled, Greymaw's lie-up and the bones, the Mirecoil's shed skin,
   the Rimehorn's trampled bed, the gryphon's eyrie, the Wealdfather's ring, the Behemoth's vents, the dragon's hoard and
   what its fire left) and the day's weather (a storm's windthrow, a wet day's standing pools, snow lying). Rock is natural
   rock (wall kind 4, view/cliffart.js); a fort's or a hall's walls are masonry (wall kind 2). High ground is the rock's
   ledges and shelves along the faces, the fort's walls and towers, the cliff's lip, the vents' ridges: what the party
   fights round and under. Seeded and deterministic: the sim walks it, the view only draws it. */
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { lightSpec, lightOf } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';

const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};      // (sim/scene.js SFK)
/* the size of every battlefield, the least ways in, and the least open ground a party of twelve needs to spread out */
/* (place6, 21 Dec) a great beast's battlefield laid by the open-world atlas's rows (zone 'world'): its scatter refused where a row says no */
export const FIELD_LAY = {on: true};
export const FIELD = {W: 62, H: 44, ways: 3, open: 900, start: 9};
export const FIELD_MAPS = new Set(['bf_ravine', 'bf_burnt', 'bf_fort', 'bf_clearing', 'bf_lake', 'bf_cliff', 'bf_mere', 'bf_vents', 'bf_eyrie', 'bf_arena', 'bf_icefall', 'bf_crater', 'bf_fjord', 'bf_ford']);      /* (the Ironshell's river ford, 2 Dec)      /* (the north's own three, N-ELD) */
/* each beast's own spoor (land.beast): its great piece (one or two, round its end of the field, off the hunters' ground)
   and the lesser signs of it scattered over the far half; checked by tools/police/beasts277.mjs (every kind's own) */
export const SPOOR = {
  thornback: {main: [['wallow', 2]], more: [['f_stump', 6], ['f_log', 4], ['f_rubble', 3]]},
  greymaw: {main: [['wolfden', 1]], more: [['f_bones', 6], ['f_deadbush', 4]], decals: ['d_bones', 10]},
  mirecoil: {main: [['shedskin', 2]], more: [['f_reeds', 10], ['f_willow', 2]]},
  rimehorn: {main: [['mammothbed', 1]], more: [['drift', 8], ['f_stump', 3]]},
  hornfather: {main: [['hornscrape', 1]], more: [['scree', 8], ['drift', 5], ['f_rock_snow', 3]]},      /* (the north's elder beasts, N-ELD) */
  oldtusk: {main: [['tuskrest', 1]], more: [['drift', 9], ['windcrust', 4]]},
  thunderelk: {main: [['stormtree', 1]], more: [['f_charred', 4], ['f_fern', 6], ['f_stump', 3]]},
  skerry: {main: [['serpentrock', 1]], more: [['f_rocks', 6], ['f_reeds', 3]]},
  gryphon: {main: [['eyrie', 1]], more: [['f_bones', 5], ['scree', 4]], decals: ['d_bones', 6]},
  wealdfather: {main: [['stagring', 1]], more: [['f_fern', 8], ['f_shrooms', 6], ['buttress', 1]]},
  behemoth: {main: [['ashvent', 5]], more: [['f_charred', 5], ['scree', 4]], decals: ['d_ash', 16]},
  dragon: {main: [['hoard', 1], ['charbones', 3], ['ashvent', 3]], more: [['f_charred', 4], ['f_bones', 4]], decals: ['d_ash', 18]},
  /* the four lesser beasts of 2 Dec (docs/designs/beasts-more.html): the drake's gibbet roost and its carrion, Old Bruin's
     den mouth and the trunks she scored, the Ironshell's clutch in a sandbar and the bank its shell scraped, Mother Loom's
     cocoons hung in web and the husks of what she ate */
  drake: {main: [['gibbetroost', 1]], more: [['f_bones', 6], ['f_charred', 3]], decals: ['d_bones', 8]},
  bruin: {main: [['denmouth', 1], ['clawtrunk', 2]], more: [['f_bones', 4], ['f_stump', 3]]},
  ironshell: {main: [['eggclutch', 1], ['shellscrape', 1]], more: [['f_reeds', 8], ['f_rocks', 3]]},
  loom: {main: [['cocoons', 3]], more: [['webframe', 4], ['f_bones', 5], ['f_deadtree', 2]], decals: ['d_bones', 6]},
  /* the phoenix's (iq-m5-337e, P8 A): its nest of charred trunks on the crag-top, scorched perches, its moulted feathers in
     the ash; stand-ins from the catalogue until the art build models its own (the nest 'pyrenest', 'scorchperch',
     'burnfeather': docs/m5-living.md, "The phoenix, art to draw") */
  phoenix: {main: [['pyrenest', 1], ['scorchperch', 2], ['burnfeather', 4]], more: [['charbones', 1], ['f_charred', 7], ['scree', 4], ['f_deadtree', 3]], decals: ['d_ash', 14], nest: true},
  flame: {main: [['pyrenest', 1], ['ashvent', 3], ['scorchperch', 2], ['burnfeather', 5]], more: [['charbones', 2], ['f_charred', 8], ['scree', 4]], decals: ['d_ash', 20], nest: true}};

export function buildField(seed, map, land){
  const {W, H} = FIELD, r = rng(hashSeed('field', seed, map));
  const tiles = new Uint8Array(W*H).fill(T.FLOOR), fk = new Uint8Array(W*H), wk = new Uint8Array(W*H).fill(4), sky = new Uint8Array(W*H).fill(map === 'bf_arena' ? 0 : 1);
  const block = new Uint8Array(W*H), used = new Uint8Array(W*H), road = new Uint8Array(W*H), keep = new Uint8Array(W*H), shallow = new Uint8Array(W*H), props = [], decals = [], objs = [];
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x;
  const region = (land && land.region) || 'heartland', terrain = (land && land.terrain) || 'farm', wx = (land && land.wx) || 'clear', beast = (land && land.beast) || null;
  const snowy = map === 'bf_lake' || map === 'bf_icefall' || map === 'bf_fjord' || region === 'hoarfast' || region === 'skerry' || region === 'frostspine' || region === 'rimefields' || region === 'fells' || terrain === 'peaks' || terrain === 'snow';
  const ashy = !snowy && (map === 'bf_crater' || region === 'shatter' || region === 'cinder' || terrain === 'ash' || map === 'bf_burnt' || map === 'bf_vents' || map === 'bf_eyrie');
  const fen = !snowy && !ashy && (region === 'gloamfen' || map === 'bf_mere');
  const under = map === 'bf_arena';
  fk.fill(under ? SFK.flag : snowy || ashy ? SFK.sand : SFK.grass);
  // the layout's own hand: the bones mirrored north for south or east for west by the seed, never the hunters' ways
  const flipY = r() < .5, flipX = r() < .5, MY = y => flipY ? H - 1 - y : y, MX = x => flipX ? W - 1 - x : x;
  const rock = (x, y, kind) => { const i = at(MX(x), MY(y)); if (i < 0 || keep[i]) return; tiles[i] = T.VOID; used[i] = 1; wk[i] = kind || 4; };
  const wet = (x, y) => { const i = at(MX(x), MY(y)); if (i < 0 || keep[i]) return; tiles[i] = T.WATER; used[i] = 1; };
  const ground = (x, y, k) => { const i = at(MX(x), MY(y)); if (i >= 0 && tiles[i] === T.FLOOR) fk[i] = k; };
  const floor = (x, y, k) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.FLOOR; used[i] = 0; if (k != null) fk[i] = k; };
  const decal = (type, x, y) => decals.push({c: x, r: y, type});
  const cy = Math.floor(H/2), cx = Math.floor(W/2), ph = r.range(0, 6.283), wob = (x, f, a) => Math.sin(x*f + ph + seed % 7)*a;
  const spots = {start: [FIELD.start + .5, cy + .5], mid: [cx - 3.5, cy + .5], set: [cx + 3.5, cy + .5], end: [W - 4.5, cy + .5]};
  // ---- the ways in: lanes from the edges to the middle, kept clear of everything (the west way is the hunters' own); the
  // north and south ways come in where this field's seed puts them
  const ways = [], nX = cx - 10 + r.int(-5, 4), sX = cx + 10 + r.int(-4, 5);
  const lane = (pts, w) => { for (let k = 0; k < pts.length - 1; k++){ const [ax, ay] = pts[k], [bx, by] = pts[k + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay)*2);
      for (let s = 0; s <= n; s++){ const x = ax + (bx - ax)*s/n, y = ay + (by - ay)*s/n; for (let dy = -w; dy <= w; dy++) for (let dx = -w; dx <= w; dx++){ const i = at(Math.floor(x + dx), Math.floor(y + dy)); if (i >= 0){ keep[i] = 1; if (tiles[i] !== T.FLOOR) floor(Math.floor(x + dx), Math.floor(y + dy)); } } } }
    ways.push(pts[0]); };
  const waysIn = (east) => { lane([[0, cy + (east ? 0 : 0)], spots.mid, spots.set, [W - 1, cy + (east || 0)]], 1); lane([[nX, 0], [nX + 1, 8], spots.mid], 1); lane([[sX, H - 1], [sX - 1, H - 8], spots.set], 1); };
  // ---- the land's bones, by kind, each from the seed
  if (map === 'bf_ravine'){
    // two rock walls, north and south, wandering; shelves (ledges) jut from them, scree at their feet; side gullies cut in
    // its course bends where the seed says (the walls follow a centre line that swings, and the width breathes along it)
    const nb = r.int(6, 10), sb = r.int(7, 11), A = r.range(2, 4.5), fb = r.range(.06, .13), pb = r.range(0, 6.283), wb = r.range(.05, .11), bend = x => Math.round(A*Math.sin(x*fb + pb)*Math.min(1, Math.abs(x - cx)/9)), wide = x => Math.round(1.6*Math.sin(x*wb + pb*2));
    const n0 = x => nb + bend(x) - wide(x) + Math.round(wob(x, .19, 1.6)), s0 = x => H - sb + bend(x) + wide(x) + Math.round(wob(x, .23, 1.4));
    for (let x = 0; x < W; x++){ for (let y = 0; y < n0(x); y++) rock(x, y); for (let y = s0(x); y < H; y++) rock(x, y); }
    const shelves = r.int(5, 9); for (let k = 0; k < shelves; k++){ const x = 6 + Math.floor((W - 12)*(k + .5)/shelves) + r.int(-2, 2), north = (k + (flipY ? 1 : 0)) % 2 === 0, d = r.int(2, 4);
      for (let dx = 0; dx < r.int(3, 5); dx++) for (let dd = 0; dd < d; dd++) rock(x + dx, north ? n0(x + dx) + dd : s0(x + dx) - 1 - dd); }
    for (let k = 0; k < r.int(1, 3); k++){ const x = r.int(8, W - 9), y = r() < .5 ? n0(x) + r.int(3, 5) : s0(x) - r.int(4, 6); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) rock(x + dx, y + dy); }      // a fallen block in the bed
    waysIn(1);
  } else if (map === 'bf_cliff'){
    // a cliff face with a ledge path up its foot, the drop on the far side (natural rock falling away), a shelf of broken
    // ground between with boulders and scree, buttresses of the face and a fallen tower of rock in the middle
    const nb = r.int(7, 13), sb = r.int(5, 9), A = r.range(1.5, 4), fb = r.range(.05, .12), pb = r.range(0, 6.283), lean = r.range(-.08, .08);      // (the face's line and its tilt across the field the seed's)
    const n0 = x => nb + Math.round(A*Math.sin(x*fb + pb) + (x - cx)*lean + wob(x, .15, 1.6)), s0 = x => H - sb + Math.round(wob(x, .21, 1.6) + A*.5*Math.cos(x*fb*1.7 + pb));
    for (let x = 0; x < W; x++){ for (let y = 0; y < n0(x); y++) rock(x, y); for (let y = s0(x); y < H; y++) rock(x, y); }
    const bt = r.int(4, 6); for (let k = 0; k < bt; k++){ const x = 6 + Math.floor((W - 12)*(k + .5)/bt) + r.int(-2, 2), dd = r.int(2, 4); for (let dx = 0; dx < 3; dx++) for (let dy = 0; dy < dd; dy++) rock(x + dx, n0(x + dx) + dy); }
    { const x = cx + r.int(-12, 10), y = cy + r.int(5, 8); for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3 - (dy === 2 ? 1 : 0); dx++) rock(x + dx, y + dy); }
    waysIn(2);
  } else if (map === 'bf_icefall'){
    // a glacier's tongue coming down out of the fells: its ice (pale stone under snow) across the middle, broken into
    // seracs, crevasses running across it where the seed lays them, the valley's rock walls north and south
    const nb = r.int(5, 9), sb = r.int(5, 8), f1 = r.range(.08, .14), p1 = r.range(0, 6.3);
    const n0 = x => nb + Math.round(2*Math.sin(x*f1 + p1) + wob(x, .2, 1.3)), s0 = x => H - sb + Math.round(1.6*Math.cos(x*f1*1.3 + p1) + wob(x, .17, 1.2));
    for (let x = 0; x < W; x++){ for (let y = 0; y < n0(x); y++) rock(x, y); for (let y = s0(x); y < H; y++) rock(x, y); for (let y = n0(x) + 2; y < s0(x) - 2; y++) if (Math.abs(x - cx) < 20 + wob(y, .3, 3)) ground(x, y, SFK.stone); }
    const cv = r.int(3, 5); for (let k = 0; k < cv; k++){ const x = 14 + Math.floor((W - 24)*(k + .5)/cv) + r.int(-2, 2), y0 = n0(x) + 3 + r.int(0, 3), len = r.int(5, 9); for (let d = 0; d < len; d++) rock(x + (d % 3 === 2 ? 1 : 0), y0 + d, 4); }      // the crevasses, across the ice
    waysIn(0);
  } else if (map === 'bf_crater'){
    // a glass crater on the Shatter: a bowl of black glass (stone) with its rim of thrown-up rock, a gap in the rim where
    // the hunters come down, red plates thrust up out of the floor and a hot pit at its heart
    const R0 = r.int(16, 19), Rr = R0 + 3, ox = cx + r.int(-2, 3), oy = cy + r.int(-1, 2), gapA = r.range(2.6, 3.6);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const d = Math.hypot((x + .5 - ox)*.8, y + .5 - oy) + wob(x + y, .25, .7), a = Math.atan2(y - oy, x - ox), gap = Math.abs(((a - gapA + 9.42) % 6.283) - 3.14) < .45;
      if (d < R0) ground(x, y, SFK.stone); else if (d < Rr && !gap) rock(x, y, 3); }
    const np = r.int(5, 8); for (let k = 0; k < np; k++){ const a = r.range(0, 6.283), dd = r.range(6, R0 - 3), x = Math.round(ox + Math.cos(a)*dd/.8), y = Math.round(oy + Math.sin(a)*dd); for (let q = 0; q < 2; q++) rock(x + q, y + (q ? r.int(-1, 1) : 0), 3); }      // the upthrust plates
    waysIn(0);
  } else if (map === 'bf_fjord'){
    // the sea ice of a fjord: cliffs north and south, the frozen sound between them (pale stone), leads of open black
    // water cutting across it where the tide has worked, floes thrown up along them
    const nb = r.int(6, 10), sb = r.int(6, 10), f1 = r.range(.06, .11), p1 = r.range(0, 6.3);
    const n0 = x => nb + Math.round(2.4*Math.sin(x*f1 + p1) + wob(x, .23, 1.5)), s0 = x => H - sb + Math.round(2*Math.cos(x*f1 + p1*1.3) + wob(x, .19, 1.4));
    for (let x = 0; x < W; x++){ for (let y = 0; y < n0(x); y++) rock(x, y); for (let y = s0(x); y < H; y++) rock(x, y); for (let y = n0(x) + 1; y < s0(x) - 1; y++) ground(x, y, SFK.stone); }
    const nl = r.int(2, 3); for (let k = 0; k < nl; k++){ const x0 = 12 + Math.floor((W - 22)*(k + .5)/nl) + r.int(-3, 3), sl = r.range(-.5, .5); for (let y = n0(x0) + 2; y < s0(x0) - 2; y++){ const x = Math.round(x0 + (y - cy)*sl + wob(y, .4, 1)); wet(x, y); if (r() < .5) wet(x + 1, y); } }      // the leads of open water
    waysIn(0);
  } else if (map === 'bf_fort'){
    // a ruined fort: a square of masonry with towers at its corners, breaches in its faces, its keep fallen in one corner
    const x0 = 11 + r.int(0, 5), x1 = W - 7 - r.int(0, 5), y0 = 5 + r.int(0, 3), y1 = H - 6 - r.int(0, 3);
    for (let x = x0; x <= x1; x++){ rock(x, y0, 2); rock(x, y0 + 1, 2); rock(x, y1, 2); rock(x, y1 - 1, 2); }
    for (let y = y0; y <= y1; y++){ rock(x0, y, 2); rock(x0 + 1, y, 2); rock(x1, y, 2); rock(x1 - 1, y, 2); }
    for (const [tx, ty] of [[x0 - 1, y0 - 1], [x1 - 2, y0 - 1], [x0 - 1, y1 - 2], [x1 - 2, y1 - 2]]) if (r() < .85) for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) rock(tx + dx, ty + dy, 2);
    const kx = r() < .5 ? x1 - 9 : x0 + 4, ky = r() < .5 ? y0 + 4 : y1 - 8;
    for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 5; dx++) if ((dx + dy + seed) % 3) rock(kx + dx, ky + dy, 2);      // the keep's broken shell
    for (let k = 0; k < r.int(1, 3); k++){ const y = r.int(y0 + 3, y1 - 3); for (let dx = 0; dx < r.int(3, 6); dx++) rock(x0 + 4 + r.int(0, 10) + dx, y, 2); }      // a fallen inner wall
    lane([[0, cy], [x0 - 2, cy], spots.mid, spots.set], 1);                 // the gate, west
    lane([[nX, 0], [nX, y0 + 3], spots.mid], 1); lane([[sX, H - 1], [sX, y1 - 3], spots.set], 1); lane([[W - 1, cy + 3], [x1 + 2, cy + 3], spots.set], 1);
  } else if (map === 'bf_arena'){
    // the hall beyond a cleared dungeon: a vast oval vault in the rock, pillars down it, a dais at its far end, a broken
    // stair down from the dungeon (west) and two side passages
    const ex = (x, y) => Math.hypot((x + .5 - cx)/(W/2 - 2.5), (y + .5 - cy)/(H/2 - 3));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ex(x, y) > 1) rock(x, y, 2);
    const np = r.int(5, 7), gap = 8 + r.int(0, 2); for (let k = 0; k < np; k++) for (const sy of [-1, 1]){ const px = 12 + k*Math.floor(40/np), py = cy + sy*(gap + (k % 2)); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) rock(px + dx, py + dy, 2); }
    lane([[0, cy], spots.mid, spots.set], 1); lane([[cx, 0], [cx, 6], spots.set], 1); lane([[cx - 6, H - 1], [cx - 6, H - 6], spots.mid], 1);
  } else if (map === 'bf_lake'){
    // a frozen lake in a snow basin: the ice (pale stone under trodden snow), its shape and islands the seed's, a ring of
    // pines on the shore, seracs of pressure ice thrown up on it, the open water of an ice hole or two
    const rx = r.int(15, 22), ry = r.int(9, 13), lx = cx + r.int(-3, 5), ly = cy + r.int(-2, 2), isl = [];
    for (let k = 0; k < r.int(1, 3); k++) isl.push([lx + r.int(-rx + 5, rx - 5), ly + r.int(-ry + 4, ry - 4), r.range(1.4, 2.6)]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const e = Math.hypot((x + .5 - lx)/rx, (y + .5 - ly)/ry) + wob(x + y, .3, .06); if (e < 1 && !isl.some(([ix, iy, ir]) => Math.hypot(x - ix, y - iy) < ir)) ground(x, y, SFK.stone); }
    for (const [ix, iy] of isl) for (let k = 0; k < 3; k++) rock(ix + (k % 2), iy + (k >> 1), 4);      // a rock island in the ice
    waysIn(-1);
  } else if (map === 'bf_mere'){
    // a fen mere: open black water in winding channels and pools, peat banks and islands of reed between, a causeway's old
    // stones half drowned; the fen's own hand on every one (the channels' run the seed's)
    const f1 = r.range(.16, .26), f2 = r.range(.18, .3), p1 = r.range(0, 6.3), p2 = r.range(0, 6.3), th = r.range(.42, .58);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const n = Math.sin(x*f1 + p1)*Math.cos(y*f2 + p2) + Math.sin((x + y)*.11 + p2)*.55 + Math.cos((x - y)*.09 + p1)*.35;
      if (n > th) wet(x, y); else if (n > th - .22) ground(x, y, SFK.sand); }
    for (let k = 0; k < r.int(9, 12); k++){ const x = r.int(6, W - 7), y = r.int(4, H - 5), rr = r.range(1.5, 2.6);      // knolls of old rock standing out of the fen
      for (let yy = Math.floor(y - rr); yy <= y + rr; yy++) for (let xx = Math.floor(x - rr); xx <= x + rr; xx++) if (Math.hypot(xx - x, (yy - y)*1.3) < rr) rock(xx, yy); }
    waysIn(1);
  } else if (map === 'bf_vents'){
    // a field of cinder and cooling ash where the ground has split: ridges of black basalt heaved up across it (the high
    // ground), slag spilled from the vents, the ash lying in drifts; where the seed lays its ridges
    const ridges = r.int(7, 10); for (let k = 0; k < ridges; k++){ let x = r.int(6, W - 8), y = r.int(4, H - 6); const a = r.range(0, 3.14), len = r.int(8, 14);
      for (let s = 0; s < len; s++){ x += Math.cos(a) + r.range(-.4, .4); y += Math.sin(a)*.7 + r.range(-.4, .4); rock(Math.round(x), Math.round(y)); if (s % 3 === 1) rock(Math.round(x) + 1, Math.round(y)); } }
    waysIn(2);
  } else if (map === 'bf_eyrie'){
    // the phoenix's eyrie (iq-m5-337e): a burnt crag-top, the drop on either side wandering where the seed says, split
    // rock thrown across the top for cover, and at the beast's end a broken crown of rock round the high ground where the
    // nest sits, with gaps to come at it from more than one side
    const nb = r.int(5, 9), sb = r.int(5, 9), A = r.range(1.5, 3.5), fb = r.range(.07, .14), pb = r.range(0, 6.283);
    const n0 = x => nb + Math.round(A*Math.sin(x*fb + pb) + wob(x, .27, 1.4)), s0 = x => H - sb + Math.round(A*Math.cos(x*fb*1.3 + pb) + wob(x, .31, 1.4));
    for (let x = 0; x < W; x++){ for (let y = 0; y < n0(x); y++) rock(x, y); for (let y = s0(x); y < H; y++) rock(x, y); }
    const splits = r.int(5, 8); for (let k = 0; k < splits; k++){ const x = 12 + Math.floor((W - 26)*(k + .5)/splits) + r.int(-2, 2), y = cy + r.int(-9, 9), w = r.int(2, 3), h = r.int(2, 4);
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) if ((dx + dy + k) % 4) rock(x + dx, y + dy); }
    { const ex = W - 9 + r.int(-2, 1), rr = r.range(5.5, 7), gaps = [r.range(0, 6.283), r.range(0, 6.283), Math.PI];      // the crown round the nest's high ground
      for (let a = 0; a < 6.283; a += .09){ if (gaps.some(gp => Math.abs(((a - gp + 9.42) % 6.283) - 3.14) < .42)) continue; rock(Math.round(ex + Math.cos(a)*rr), Math.round(cy + Math.sin(a)*rr*.8)); } }
    waysIn(0);
  } else if (map === 'bf_ford'){
    // a river ford (2 Dec): a broad shallow river across the field north to south, its course and width the seed's, a deep
    // channel in its bed broken by gravel where the ford crosses, sandbars standing dry in it; the water slows the feet
    // (d.shallow, sim/run.js moveToward)
    const x0 = cx - r.int(2, 6), A = r.range(2, 4), f1 = r.range(.08, .15), p1 = r.range(0, 6.3), wd = r.int(8, 11), ch = r.range(.38, .6);
    const mid = y => x0 + A*Math.sin(y*f1 + p1) + wob(y, .3, .8);
    const nb = r.int(3, 6), sb = r.int(3, 6), n0 = x => nb + Math.round(1.5*Math.sin(x*.13 + p1) + wob(x, .27, 1.2)), s0 = x => H - sb + Math.round(1.5*Math.cos(x*.11 + p1) + wob(x, .23, 1.2));      // the river's valley sides, rock
    for (let x = 0; x < W; x++){ for (let y = 0; y < n0(x); y++) rock(x, y); for (let y = s0(x); y < H; y++) rock(x, y); }
    for (let k = 0; k < r.int(4, 7); k++){ const x = r.int(6, W - 7), y = r.int(8, H - 9), rr = r.range(1.2, 2.2); if (Math.abs(x - mid(y)) < wd/2 + 2) continue;      // rock knolls on the banks
      for (let yy = Math.floor(y - rr); yy <= y + rr; yy++) for (let xx = Math.floor(x - rr); xx <= x + rr; xx++) if (Math.hypot(xx - x, (yy - y)*1.3) < rr) rock(xx, yy); }
    for (let y = 0; y < H; y++){ const m = mid(y); for (let x = Math.floor(m - wd/2); x <= m + wd/2; x++){ const i = at(MX(x), y); if (i < 0) continue; const deep = Math.abs(x - m) < 1.2 && (Math.sin(y*ch + p1*3) > -.2);
      if (deep) wet(x, MY(y)); else { shallow[i] = 1; fk[i] = SFK.sand; } } }
    for (let k = 0; k < r.int(2, 4); k++){ const y = r.int(4, H - 5), x = Math.round(mid(y)) + (r() < .5 ? -3 : 3), rr = r.range(1.2, 2);      // sandbars standing dry
      for (let yy = Math.floor(y - rr); yy <= y + rr; yy++) for (let xx = Math.floor(x - rr); xx <= x + rr; xx++){ const i = at(MX(xx), yy); if (i >= 0 && Math.hypot(xx - x, (yy - y)*1.3) < rr && tiles[i] === T.FLOOR){ shallow[i] = 0; fk[i] = SFK.sand; } } }
    waysIn(1);
  } else if (map === 'bf_burnt'){
    // a burnt village: the lane through it and its own lanes in (the houses laid after, below)
    waysIn(0);
  } else {      // bf_clearing
    waysIn(2);
  }
  // the hunters' ground: room for twelve at the way in and round the middle, kept clear
  for (const [px, py, rr] of [[spots.start[0], spots.start[1], 3], [spots.mid[0], spots.mid[1], 4], [spots.set[0], spots.set[1], 4]])
    for (let y = Math.floor(py - rr); y <= py + rr; y++) for (let x = Math.floor(px - rr); x <= px + rr; x++){ const i = at(x, y); if (i < 0 || Math.hypot(x + .5 - px, y + .5 - py) > rr) continue; keep[i] = 1; if (tiles[i] !== T.FLOOR) floor(x, y); }
  for (let x = 0; x < spots.start[0] + 4; x++) for (let y = cy - 4; y <= cy + 4; y++){ const i = at(x, y); if (i >= 0){ keep[i] = 1; if (tiles[i] !== T.FLOOR) floor(x, y); } }
  // a wet day: rain lying in the hollows (pools of standing water, never on the hunters' ground)
  if ((wx === 'rain' || wx === 'storm') && !under && !snowy && !ashy) for (let k = 0; k < r.int(3, 6); k++){ const px = r.int(4, W - 5), py = r.int(3, H - 4), rr = r.range(1, 2.2);
    for (let y = Math.floor(py - rr); y <= py + rr; y++) for (let x = Math.floor(px - rr); x <= px + rr; x++){ const i = at(x, y); if (i >= 0 && !keep[i] && tiles[i] === T.FLOOR && Math.hypot(x - px, y - py) < rr){ tiles[i] = T.WATER; used[i] = 1; } } }
  const PL = placer({W, H, tiles, used, block, props, objs, road, keep, view: 'scene', zone: FIELD_LAY.on ? 'world' : null});      // (place6: the open-world atlas's rows: a scattered piece its row refuses, a log with no way round it, a fire against cover, is tried elsewhere)
  const put = (type, x, y, o) => PL.put(type, x, y, 0, o), obj = (type, x, y, v, o) => PL.put(type, x, y, v, o);
  const open = (x, y) => { const i = at(x, y); return i >= 0 && tiles[i] === T.FLOOR && !keep[i] && !used[i]; };
  const tryPut = (type, x, y, v, R) => { for (let k = 0; k < (R || 12); k++){ const dx = k ? Math.round(Math.cos(k*2.4)*Math.ceil(k/5)) : 0, dy = k ? Math.round(Math.sin(k*2.4)*Math.ceil(k/5)) : 0; if (!open(x + dx, y + dy)) continue; const q = obj(type, x + dx, y + dy, v || 0); if (q) return q; } return null; };
  // ---- cover, wreckage and the dressing of each kind
  const tree = snowy ? ['f_pine_snow', 'f_pine_snow', 'fir', 'f_birch_snow'] : ashy ? ['f_charred', 'f_deadtree', 'f_charred'] : region === 'deepweald' ? ['oak', 'f_oak', 'f_spruce', 'larch'] : fen ? ['f_willow', 'f_birch', 'f_deadtree'] : ['f_oak', 'f_tree', 'birch', 'f_pine', 'f_autumn'];
  const stone = snowy ? 'f_rock_snow' : region === 'deepweald' || fen ? 'f_rock_moss' : 'f_rocks';
  const scatter = (list, n, test) => { let k = 0; for (let a = 0; a < n*8 && k < n; a++){ const x = r.int(1, W - 2), y = r.int(1, H - 2); if (!open(x, y) || (test && !test(x, y))) continue; if (obj(r.pick(list), x, y, r.int(0, 3))) k++; } return k; };
  const nearT = (x, y, t) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]){ const i = at(x + dx, y + dy); if (i >= 0 && tiles[i] === t) return true; } return false; };
  const nearRock = (x, y) => nearT(x, y, T.VOID), nearWet = (x, y) => nearT(x, y, T.WATER);
  if (map === 'bf_ravine' || map === 'bf_cliff'){
    scatter(['boulder', stone, 'boulder'], 30 + r.int(0, 10), (x, y) => nearRock(x, y) || r() < .25);
    scatter(['scree', 'scree', 'f_rubble'], 34 + r.int(0, 12), nearRock); scatter([snowy ? 'krummholz' : 'f_deadbush', 'f_bush', tree[0]], 14 + r.int(0, 8), nearRock);
    if (map === 'bf_cliff') scatter(['cairn'], r.int(1, 3));
    if (snowy) scatter(['drift', 'windcrust'], 24);
  } else if (map === 'bf_fort'){
    scatter(['f_rubble_heap', 'f_rubble_heap', 'boulder'], 22 + r.int(0, 8), nearRock); scatter(['column', 'column'], r.int(4, 8), (x, y) => x > 12 && x < W - 8 && y > 6 && y < H - 7);
    scatter(['f_rubble', 'f_bones', 'scree'], 26 + r.int(0, 8)); scatter(['wagon', 'f_cart'], r.int(2, 4), (x, y) => x > 13); scatter([tree[0], 'f_deadbush', 'f_bush'], 12 + r.int(0, 6), (x, y) => x < 11 || x > W - 7 || y < 5 || y > H - 6);
    scatter(['brazier'], r.int(1, 3), (x, y) => x > 16 && x < W - 12 && y > 9 && y < H - 10);
  } else if (map === 'bf_arena'){
    scatter(['f_rubble_heap', 'column', 'boulder'], 16 + r.int(0, 6), nearRock); scatter(['f_bones', 'f_rubble', 'f_skulls'], 22 + r.int(0, 8)); scatter(['brazier'], 6 + r.int(0, 4), nearRock); scatter(['f_urn_broken', 'f_bonepile'], 4 + r.int(0, 4));
  } else if (map === 'bf_lake'){
    scatter(tree, 40 + r.int(0, 12), (x, y) => fk[at(x, y)] !== SFK.stone && (x < 10 || x > W - 9 || y < 7 || y > H - 7 || r() < .2));
    scatter(['serac', 'f_rock_snow', 'boulder'], 7 + r.int(0, 5), (x, y) => fk[at(x, y)] === SFK.stone);
    scatter(['icehole'], r.int(2, 5), (x, y) => fk[at(x, y)] === SFK.stone); scatter(['drift', 'windcrust', 'krummholz', 'f_rock_snow'], 36 + r.int(0, 10), (x, y) => fk[at(x, y)] !== SFK.stone);
  } else if (map === 'bf_icefall'){
    scatter(['serac', 'serac', 'f_rock_snow'], 14 + r.int(0, 6), (x, y) => fk[at(x, y)] === SFK.stone); scatter(['drift', 'windcrust', 'f_rock_snow', 'krummholz'], 30 + r.int(0, 10), (x, y) => fk[at(x, y)] !== SFK.stone); scatter(['scree', 'boulder'], 16 + r.int(0, 6), nearRock);
  } else if (map === 'bf_crater'){
    scatter(['starshard', 'starshard', 'starstone'], 10 + r.int(0, 6), (x, y) => fk[at(x, y)] === SFK.stone); scatter(['scree', 'f_rocks', 'f_rubble'], 30 + r.int(0, 10), nearRock); scatter(['boulder', 'f_charred'], 8 + r.int(0, 4), (x, y) => fk[at(x, y)] !== SFK.stone);
  } else if (map === 'bf_fjord'){
    scatter(['serac', 'f_rock_snow', 'icehole'], 12 + r.int(0, 6), (x, y) => fk[at(x, y)] === SFK.stone && !nearWet(x, y)); scatter(['drift', 'windcrust'], 20 + r.int(0, 8), (x, y) => fk[at(x, y)] !== SFK.stone); scatter(['boulder', 'f_rocks', 'scree'], 18 + r.int(0, 6), nearRock);
  } else if (map === 'bf_mere'){
    scatter(['f_reeds', 'f_reeds', 'reeds'], 60 + r.int(0, 20), nearWet); scatter(tree, 18 + r.int(0, 8), (x, y) => !nearWet(x, y));
    scatter(['peatstack', 'peatbank', 'withyfence'], r.int(3, 6), (x, y) => !nearWet(x, y)); scatter(['eeltrap', 'f_log', stone], r.int(5, 9), nearWet); scatter(['boulder', stone, 'boulder'], r.int(8, 12), (x, y) => !nearWet(x, y)); scatter(['f_tallgrass', 'f_shrooms', 'f_fern'], 26);
  } else if (map === 'bf_eyrie'){
    scatter(['boulder', 'f_rocks', 'boulder'], 20 + r.int(0, 8), (x, y) => nearRock(x, y) || r() < .2); scatter(['scree', 'scree', 'f_rubble'], 30 + r.int(0, 10), nearRock);
    scatter(['f_charred', 'f_deadtree', 'f_charred'], 12 + r.int(0, 6)); scatter(['drift'], snowy ? 14 : 0);
  } else if (map === 'bf_ford'){
    const sh = (x, y) => shallow[at(x, y)], bank = (x, y) => !sh(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const i = at(x + dx, y + dy); return i >= 0 && (shallow[i] || tiles[i] === T.WATER); });
    scatter(['f_reeds', 'f_reeds', 'reeds', 'f_tallgrass'], 46 + r.int(0, 14), bank); scatter([tree[0], 'f_willow', 'f_bush'], 18 + r.int(0, 8), (x, y) => !sh(x, y) && !bank(x, y));
    scatter(['f_rocks', 'boulder', stone], 10 + r.int(0, 6), (x, y) => !sh(x, y)); scatter(['f_log', 'nurselog'], r.int(2, 4), bank);
    const ly = r() < .5 ? r.int(6, 12) : r.int(H - 13, H - 7); for (const lx of [cx - 9, cx + 7]) tryPut('bridgestub', lx + r.int(-1, 1), ly, 0, 6);      // the broken ferry landing, its stubs either bank
  } else if (map === 'bf_vents'){
    scatter(['ashvent'], r.int(5, 9)); scatter(['slagheap', 'spoilheap', 'boulder'], r.int(6, 10), nearRock); scatter(['scree', 'f_rubble'], 30 + r.int(0, 10), nearRock); scatter(['f_charred', 'f_deadtree'], 10 + r.int(0, 6));
  } else if (map === 'bf_burnt'){
    // the houses' shells: low walls round a plot, a door's gap; inside, rubble and a charred beam; the well on its green
    const nh = r.int(6, 10), cols = Math.ceil(nh/2);
    for (let k = 0; k < nh; k++){ const north = k < cols, hx = 5 + (k % cols)*Math.floor((W - 10)/cols) + r.int(-1, 2), hy = north ? 4 + r.int(0, 4) : H - 12 + r.int(0, 4), w = r.int(5, 7), h = r.int(4, 6), door = r.int(1, w - 2);
      for (let x = hx; x < hx + w; x++) for (const y of [hy, hy + h - 1]){ if (y === hy + h - 1 && x === hx + door && north) continue; if (y === hy && x === hx + door && !north) continue; if (open(x, y) && r() < .82) put('wall_lo', x, y, {why: 'setpiece'}); }
      for (let y = hy + 1; y < hy + h - 1; y++) for (const x of [hx, hx + w - 1]) if (open(x, y) && r() < .82) put('wall_lo', x, y, {why: 'setpiece'});
      tryPut('f_rubble_heap', hx + 2, hy + 2, 0, 4); if (r() < .6) tryPut('f_rubble', hx + w - 3, hy + h - 3, 0, 4); }
    tryPut('well', cx + r.int(-6, 6), cy + (r() < .5 ? -4 : 4), 0, 6); scatter(['wagon', 'haywain', 'f_cart'], r.int(3, 5), (x, y) => Math.abs(y - cy) < 7); scatter(['f_charred', 'f_deadtree', 'f_charred'], 14 + r.int(0, 8));
    scatter(['campfire'], r.int(2, 4), (x, y) => Math.abs(y - cy) > 4); scatter(['woodstack', 'f_rubble', 'f_bones'], 10 + r.int(0, 6));
  } else {      // bf_clearing
    const ex = W/2 - r.int(5, 8), ey = H/2 - r.int(4, 7);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const e = Math.hypot((x + .5 - cx)/ex, (y + .5 - cy)/ey) + wob(x*1.7 + y, .4, .08); if (e > 1 && open(x, y) && r() < .5) obj(r.pick(tree), x, y, 0); }
    scatter(['nurselog', 'f_log', 'f_log', 'nurselog'], 10 + r.int(0, 8), (x, y) => Math.hypot((x + .5 - cx)/ex, (y + .5 - cy)/ey) < .95);
    scatter(['f_stump', 'f_stump', 'boulder', stone], 14 + r.int(0, 8)); scatter(['woodstack'], r.int(1, 3)); scatter(['f_fern', 'f_bush', 'f_tallgrass'], 26 + r.int(0, 10));
  }
  // ---- the beast's own spoor: its great piece at its end of the field, the lesser signs over the far half
  const SP = beast && SPOOR[beast];
  if (SP && !under){ const [bx, by] = spots.set, far = (x, y) => x > cx - 6;
    for (const [type, n] of SP.main) for (let k = 0, got = 0; k < 60 && got < n; k++){ const a = r.range(0, 6.283), d = r.range(5.5, 12), x = Math.round(bx + Math.cos(a)*d), y = Math.round(by + Math.sin(a)*d*.8);
      if (open(x, y) && obj(type, x, y, r.int(0, 3))) got++; }
    for (const [type, n] of SP.more) scatter([type], n, far);
    if (SP.decals){ const [t, n] = SP.decals; for (let k = 0, got = 0; k < n*6 && got < n; k++){ const x = r.int(cx - 4, W - 2), y = r.int(1, H - 2), i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !used[i]){ decal(t, x, y); got++; } } } }
  // Mother Loom's fields strung with web (2 Dec): web frames between the trunks and stones round her end of the field
  if (beast === 'loom' && !under) scatter(['webframe'], 5 + r.int(0, 3), (x, y) => x > cx - 2 && (nearRock(x, y) || objs.some(o => Math.abs(o.x - x) + Math.abs(o.y - y) < 3)));
  // a storm's windthrow: trees down across the field, roots and all
  if (wx === 'storm' && !under) scatter(['f_log', 'nurselog', 'f_log'], r.int(4, 7), (x, y) => !nearRock(x, y));
  // everywhere out of doors: a little undergrowth, ground marks by the weather and the country
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (tiles[i] !== T.FLOOR || used[i]) continue; const q = r();
    if (under){ if (q < .05) decal(r.pick(['d_rubble', 'd_crack', 'd_bones', 'd_stain']), x, y); continue; }
    if (q < .03 && !keep[i]) put(snowy ? 'drift' : ashy ? 'f_deadbush' : fen ? r.pick(['f_reeds', 'f_tallgrass']) : r.pick(['f_tallgrass', 'f_fern', 'f_bush']), x, y);
    else if (q < .09) decal(snowy ? r.pick(['d_snow0', 'd_snow1']) : ashy ? r.pick(['d_ash', 'd_ash', 'd_dirt']) : fen ? r.pick(['d_moss', 'd_weeds', 'd_leaves']) : r.pick(['d_weeds', 'd_leaves', 'd_dirt', 'd_moss']), x, y); }
  // where the beast's pack comes from: the ways in that are not the hunters' own, near their edge
  spots.cover = ways.slice(1).map(p => [Math.max(1.5, Math.min(W - 1.5, p[0] + .5)), Math.max(1.5, Math.min(H - 1.5, p[1] + .5))]);
  if (!spots.cover.length) spots.cover = [spots.end.slice()];
  spots.north = [spots.mid[0] + 2, spots.mid[1] - 4]; spots.south = [spots.mid[0] + 2, spots.mid[1] + 4]; spots.ways = ways.map(p => p.slice());
  const d = {W, H, tiles, block, fk, wk, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.slice(), hide: null, lastFloor: false, kind: 'scene', map, under, region, terrain, field: true, beast, wx,
    rock: under ? 'deep' : snowy ? 'snow' : ashy ? 'ash' : region === 'deepweald' || fen ? 'moss' : 'plain',
    bg: under ? '#0c0a10' : snowy ? '#3c4048' : ashy ? '#2a2420' : fen ? '#1a2418' : '#1c2816',
    rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}], roomOf: new Int16Array(W*H), start: spots.start, stairs: null, exit: -1, spots, road, line: null, ford: [], stream: null};
  if (map === 'bf_ford'){ for (let i = 0; i < W*H; i++) if (shallow[i] && tiles[i] === T.FLOOR) d.ford.push(i); d.shallow = shallow; }
  if (snowy && !under){ const sn = new Uint8Array(W*H); for (let i = 0; i < W*H; i++) sn[i] = keep[i] || fk[i] === SFK.stone ? 2 : 1; d.snow = sn; }
  d.olights = []; for (const o of objs){ const ls = lightSpec(o.type); if (ls) d.olights.push({type: o.type, x: o.x + o.w/2, y: o.y + o.h/2, light: lightOf(o.type) || ls.k, z: ls.z}); }
  keepLedger('scene', seed + '/' + map, PL, d);
  return d;
}
/* the battlefield's measures (the policing, tools/police/beasts277.mjs): walkable from the hunters' way in to the beast and
   to every way in, how much open ground, how much cover (solid things and rock faces beside open ground), how many ways in */
export function fieldReport(d){
  const {W, H} = d, ok = i => d.tiles[i] === T.FLOOR && !d.block[i], seen = new Uint8Array(W*H), q = [], s = d.spots;
  const i0 = Math.floor(s.start[1])*W + Math.floor(s.start[0]); if (ok(i0)){ seen[i0] = 1; q.push(i0); }
  while (q.length){ const i = q.pop(), x = i % W, y = (i - x)/W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny*W + nx; if (!seen[j] && ok(j)){ seen[j] = 1; q.push(j); } } }
  const reach = p => !!seen[Math.floor(p[1])*W + Math.floor(p[0])];
  let open = 0, cover = 0; for (let i = 0; i < W*H; i++){ if (seen[i]) open++; else if (d.tiles[i] === T.VOID || d.block[i]){ const x = i % W, y = (i - x)/W; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < W && ny < H && seen[ny*W + nx]; })) cover++; } }
  return {W, H, open, cover, ways: (s.ways || []).length, waysReached: (s.ways || []).filter(p => reach([p[0] + .5, p[1] + .5].map((v, k) => Math.max(.5, Math.min((k ? H : W) - .5, v))))).length, toBeast: reach(s.set), toMid: reach(s.mid), solid: d.objs.filter(o => o.solid !== false).length + d.props.length};
}
/* how alike two battlefields are (the policing's "never a reused layout"): the share of cells whose ground (rock, water,
   open, a thing placed) is the same in both, 0 to 1 */
export function fieldLikeness(a, b){
  const cell = (d, i) => d.tiles[i] === T.VOID ? 1 : d.tiles[i] === T.WATER ? 2 : d.block[i] ? 3 : 0;
  let same = 0, n = 0; for (let i = 0; i < a.W*a.H; i++){ const p = cell(a, i), q = cell(b, i); if (!p && !q) continue; n++; if (p === q) same++; }
  return n ? same/n : 1; }
