/* Seeded dungeon floors: rooms placed on a grid, joined by a spanning tree of corridors (2 wide, wider in the big and
   grand places: widthsOf, iq-m5-126) plus a loop or two,
   a gated vault on a leaf room with its key elsewhere, stairs in the farthest room (or a boss arena on the last floor),
   then props, wall dressing, traps and enemies by a difficulty budget. */
import {VAST, vastOn, vastKind, vastPlan, layVast, vastMarks, SHOPS } from './vast.js';
import { rng, hashSeed } from './rng.js';
import { furn, faced, footOf, frontOf, entry } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';
import { stands } from '../world/placerules.js';      // what stands, as against what lies flat (place2)
import { sprawlFloor } from './sprawl.js';
import { KEYGUARD, keyRoomOf, keyStyle, keeperTitle } from './keyguard.js';
/* a Red Rift's rooms (sim/redrift.js RED.more: kept here as a number so the floor builder imports nothing new) */
export const RED_MORE = 1.5;

/* SEAL (iq-m5-057): a puzzle's barrier (sim/puzzles.js, sim/sprawl.js): shut until the puzzle is solved, forced or crossed */
export const T = { VOID: 0, FLOOR: 1, WATER: 2, STAIRS: 3, GATE: 4, SEAL: 5 };
/* the floor builder's version (the art pass of 11 Dec, the user: "stairs ... at least 2x2 ... like how you would really see a
   stairs down", "rooms with stairs then would need to be larger, since they also usually contain the level boss"): from 2 the
   way down is a stairwell two cells deep (its steps, then the drop into the dark) and the room that holds it, with the floor's
   lieutenant, is grown to STAIR_ROOM where the rock round it allows. A contract keeps the version it was started with
   (run.gen, saved in its options), so a floor already being played is laid as it was; a contract with none is version 1 */
export const DUNGEON_GEN = 8;      // (8: one vast floor in a dungeon marked for it: sim/vast.js; 7: the large dungeons truly large: LARGE; 6: the vault's chest back, holding one of its two heaps of gold: VCHEST; 5: deeper floors, a size larger with more foes, each lighter, their usual pay shared: DEEP, wishlist 1; 4: traps laid where the way must cross them, a field across a big hall's walking line: TRAPS, 412)
//      // (3: the vault key earned, in a chamber of its own with a keeper over it: sim/keyguard.js, the user 12 Dec)
//      // (2: the bigger dungeons of 11 Dec, back with the parties playing them right; iq-m5-402)
export const STAIR_ROOM = {w: 12, h: 11};
/* the traps of version 4 (412, laid in buildFloor's layTraps): wayMax the widest passage trapped wall to wall; room the
   halls big enough for a field (shortest side, cells), kinds the halls that take one, roomP the chance a hall is picked,
   rooms the share of a floor's traps that may lie in halls, deep the hall width from which the field is two rows deep */
export const TRAPS = {gen: 4, wayMax: 7, room: {min: 7, area: 56}, kinds: ['hall', 'guard', 'crypt'], roomP: .6, rooms: .5, deep: 9};
/* furniture: what blocks the way, what can be searched (and what it looks like afterwards), what gives light: the World
   Builder engine's catalogue (src/world/catalogue.js furn). A heap of rubble in a crypt (f_rubble_heap) blocks the way;
   loose stones elsewhere (f_rubble) are walked over. */
/* the dressing each kind of room gathers (laid last in buildFloor); DRESS.on false leaves floors exactly as they were
   without it, DRESS.skip(room) leaves out a room (both for balance tests) */
export const DRESS = {on: true};
const DRESS_BY = {
  works: [['f_orepile', 3], ['f_bucket', 2], ['f_orecart', 2], ['f_barrels', 1]],
  entrance: [['f_beam', 2], ['f_banner_torn', 2], ['f_web', 2], ['f_bones', 1], ['f_pillar_broken', 1]],
  crypt: [['f_bones', 3], ['f_sarc_broken', 2], ['f_web', 3], ['f_candles', 2], ['f_pillar_broken', 1]],
  library: [['f_web', 3], ['f_candles', 2], ['f_beam', 1]],
  armoury: [['f_rack_rust', 3], ['f_banner_torn', 2], ['f_beam', 1], ['f_web', 1]],
  guard: [['f_shackles', 2], ['f_cage', 2], ['f_rack_rust', 2], ['f_banner_torn', 1], ['f_brazier_stone', 1], ['f_bones', 1]],
  shrine: [['f_candles', 3], ['f_brazier_stone', 2], ['f_pillar_broken', 1], ['f_web', 1]],
  key: [['f_banner_torn', 2], ['f_brazier_stone', 2], ['f_candles', 1]],
  vault: [['f_web', 1]],
  stairs: [['f_beam', 2], ['f_stalag', 2], ['f_bones', 2], ['f_web', 2], ['f_pillar_broken', 1]],
  boss: [['f_cage', 2], ['f_shackles', 2], ['f_bones', 3], ['f_brazier_stone', 2], ['f_pillar_broken', 2], ['f_stalag', 1]],
  hall: [['f_bones', 1], ['f_web', 1], ['f_beam', 1]]
};

/* ---------------- grand dungeons and corridors that fit them (iq-m5-126; the user, 3 Nov: "dungeons can be as long as
   they need to be to keep it interesting and worth watching. grand dungeons are extra large and long with very intricate
   details and assets", and "larger dungeons also mean larger corridors right, not just more or longer. fitting to the
   size"). A corridor's width follows the place: 2 in the small, early and cramped ones (barrows, towers, sewers, wrecks,
   caves, dens, quarries, digs: the way they were built), the way on 3 in the big built places from Grade IV, and in the
   grand ones (the great places, sim/trip.js grandOf) the way on a nave or a processional way 4 wide (5 in the grandest,
   from Grade VI), the side passages 3; a mine's drifts stay 2 while its haulage way is 3 and its great gallery is a
   cavern; a giant's hall is built a size up for its makers. Grand floors are larger, with more and bigger rooms, rooms of
   other shapes (round, a cross, pillared, tiered), set pieces by the site's kind and country (a throne hall, an
   ossuary, a library, a great forge, a flooded cistern, a cavern with a lake, a mine's great gallery), broad stairs and
   processional ways with their columns. Test runs (no sprawl) and everything not grand keep their floors exactly. */
export const GRAND = {
  tight: new Set(['barrow', 'tower', 'sewer', 'wreck', 'cave', 'den', 'quarry', 'dig']),
  map: 8, rooms: [0, 2, 3], grow: [0, 1, 2], sets: [0, 1, 2], time: [0, .25, .4],
  // the set pieces each kind of place keeps (weights); the country leans them (a marsh floods, the ash forges, the peaks hollow)
  sets_by: {crypt: {ossuary: 3, throne: 1, library: 1, cistern: 1}, abbey: {library: 3, ossuary: 2, cistern: 1}, temple: {cistern: 2, library: 1, throne: 1, lake: 1},
    mine: {gallery: 3, forge: 2, lake: 1}, gate: {throne: 2, forge: 2, cistern: 1}, fort: {throne: 3, forge: 1, ossuary: 1}, vault: {cistern: 2, library: 1, throne: 1, ossuary: 1},
    forge: {forge: 3, throne: 1, gallery: 1}, feyhall: {lake: 3, throne: 2, library: 1}, giant: {throne: 3, ossuary: 1, lake: 1},
    // the north's own (M6.8): the ice-locked city's frozen halls and cisterns, the ship-howe's feast hall, the Mattock Kings' forges and galleries
    icecity: {throne: 2, library: 2, cistern: 2, lake: 1}, shiphowe: {throne: 3, ossuary: 2}, karrow: {gallery: 3, forge: 2, throne: 2, cistern: 1}, rootdeep: {lake: 2, gallery: 2, ossuary: 1},
    crater: {lake: 2, forge: 2, throne: 1}, canopy: {throne: 2, library: 1, gallery: 2}, seacave: {lake: 3, cistern: 2, throne: 1}, icecave: {lake: 3, throne: 2, gallery: 1}, weald: {throne: 2, lake: 1, library: 1}, fells: {gallery: 3, throne: 1},
    chalk: {gallery: 3, cistern: 2, ossuary: 1, throne: 1}, banks: {throne: 3, ossuary: 2, lake: 1}},
  lean: {marsh: {cistern: 2}, fen: {cistern: 2}, ash: {forge: 2}, peaks: {lake: 1.5, gallery: 1.3}},
  role: {throne: 'guard', ossuary: 'crypt', library: 'library', forge: 'armoury', cistern: 'shrine', lake: 'shrine', gallery: 'guard'}
};
/* the corridors' widths for a floor: {way (the way on, entrance to the stairs or the lair), side, loop, stair (the stairs'
   breadth), grand} */
/* a floor for a crowd (iq-m5-330b, the user: "dungeons built large enough to house the whole raid without crowding"): with
   several parties in (sim/parties.js crowdOf, 1 for seven to ten heroes, 2 for eleven and more) every way and side passage
   is widened by the crowd, even in the places built tight, and the floor is laid larger with more and bigger rooms
   (CROWD); a floor without a crowd is exactly what it was */
/* bigger, busier dungeons (wishlist item 1, Alastair 14 Dec: "i want dungeons to be even larger, have more monsters and be
   even more detailed"): a contract's floors from version DEEP.gen laid a size larger (big: added to the floor's own size, so a
   larger map and three more rooms a step) with more foes in each room (more: each room's budget); the Unending's tower floors
   as they were. Sized by the game work a monster costs (tools/dungeonwork.mjs) */
/* (share, by grade: how much of a heap the chest holds. At Grades I and II a heap on the floor was often left lying, two in three
   and four in five taken over 32 test contracts, where a chest never is; from Grade III every heap is taken. So a vault pays what it paid) */
export const VCHEST = {gen: 6, share: gr => gr <= 1 ? .7 : gr === 2 ? .8 : 1};
export const DEEP = {gen: 5, big: 1, more: 1.5, cap: 2, light: true};      // (light: each ordinary foe lighter by the north's rule, sim/run.js spawnFoe)      // (cap: the north's more and this together at most, the game work a phone carries)
/* the share of more foes a deeper floor holds, the north's own counted in (NORTH.more x this at most DEEP.cap) */
export const deepMore = opts => { const n = opts.where && opts.where.north ? (NORTH.more[Math.min(10, Math.max(4, opts.grade || 4))] || 1) : 1; return Math.max(1, Math.min(DEEP.more, DEEP.cap/n)); };
/* the large dungeons truly large (DUNGEON_GEN 7; the user, 26 Dec: "where ARE the larger dungeons when do they appear because
   i dont really notice"): until then a grand floor was wider, with hardly more in it. By grand step: that many rooms more on a
   map that much larger, more foes in each room, set pieces and side wings, a second secret room; light is how much more of them
   there are in all, each foe lighter by the north's rule for it, and the floor's usual pay is shared out as a deeper one's is
   (the reference floor, deepOff, is laid without any of this). A floor stays under LARGE.most cells a side */
export const LARGE = {gen: 7, rooms: [0, 10, 15], map: [0, 24, 38], more: [1, 1.1, 1.15], light: [1, 1.5, 1.7], sets: [0, 1, 2], wings: [0, 2, 3], secrets: 1, most: 188, time: [1, 1.5, 1.7],
  grow: [0, 1, 2], way: [0, 1, 1], side: [0, 0, 1],
  hall: [null, [19, 23, 13, 15], [25, 29, 16, 18], [28, 31, 20, 22]],      // the great hall every one of its floors has (the user, 26 Dec: "each floor room/hallways etc are larger", "the mines of moria type of vibe"): its length and breadth
  quiet: .22, hush: .2, host: 1.35, court: 1.7};      // monsters met in companies with quiet between: this share of its rooms nearly empty, the rest fuller, the great hall fullest
/* a contract's options for a dungeon laid truly large, before any floor is (the summary's time, the renown) */
export const laidLarge = o => !!(o && o.gen >= LARGE.gen && o.grand && !(o.where && o.where.band));
export const largeOf = opts => (opts.gen || 1) >= LARGE.gen && opts.sprawl && !opts.deepOff && !(opts.where && opts.where.band) ? Math.min(2, opts.grand || 0) : 0;
const deepOn = opts => (opts.gen || 1) >= DEEP.gen && opts.sprawl && !opts.deepOff && !(opts.where && opts.where.band) && (DEEP.big > 0 || DEEP.more !== 1);
/* the reward split (wishlist item 1, his words: "the balancing is just by default the typical amount gained to be split amongst
   the number of monsters"; the boss "on top", 15 Dec): a deeper floor is laid a second time as it would have been (deepOff),
   and its ordinary foes' worth (an elite four, any other one; the master and lieutenants none, they keep their own) set
   against the deeper floor's: d.share, what each ordinary kill pays of its usual XP, gold and finds, so the floor pays its
   usual total at any head count; d.roomShare the same for its rooms' XP. A floor not deeper: no share (1) */
export const worthOf = f => f.boss || f.lt ? 0 : f.elite ? 4 : 1;
const worthSum = d => d.foes.reduce((a, f) => a + worthOf(f), 0);
export const CROWD = {way: [0, 1, 2], side: [0, 1, 2], wayMax: 6, sideMax: 4, big: [0, 1, 2]};
/* the north's majesty (M6.8, the user, 29 Nov: "m6.8 onwards the dungeons should be more majestic, and the even larger
   dungeons above it EVEN larger: the corridors, the amount of monsters, and the decor and assets"): a northern floor's ways
   a pace wider than a southern one of its grade (two from Grade VI), its side passages too, its rooms grown and the floor
   larger, a grand one larger again; more foes in its rooms by grade (more: a share of each room's budget), each a little
   lighter so the at-level band holds (sim/run.js spawnFoe reads foeK); only where o.where.north */
export const NORTH = {on: true, way: g => g >= 6 ? 2 : 1, side: 1, grow: [1, 2, 3], map: [6, 10, 14], wayMax: 7,
  more: {4: 1.2, 5: 1.25, 6: 1.32, 7: 1.4, 8: 1.5, 9: 1.55, 10: 1.6}, foeK: m => 1/Math.pow(m, .55)};
const northOf = o => NORTH.on && o && o.sprawl && o.where && o.where.north;
const largeW = (W, l) => l ? Object.assign({}, W, {way: W.way + LARGE.way[l], side: W.side + LARGE.side[l], loop: W.loop + LARGE.side[l], stair: W.stair + 1}) : W;      // (a truly large floor's ways a pace wider again)
export function widthsOf(o){ const L0 = largeW(widthsOf0(o), largeOf(o || {})), W = northOf(o) ? northW(L0, o) : L0, c = (o && o.sprawl && o.crowd) || 0; if (!c) return W;
  return Object.assign({}, W, {way: Math.min(CROWD.wayMax, W.way + CROWD.way[c]), side: Math.min(CROWD.sideMax, W.side + CROWD.side[c]), loop: Math.min(CROWD.sideMax, W.loop + CROWD.side[c]), stair: Math.min(CROWD.wayMax, W.stair + CROWD.way[c]), crowd: c}); }
function northW(W, o){ const up = NORTH.way(o.grade || 1) + (W.grand >= 2 ? 1 : 0);
  return Object.assign({}, W, {way: Math.min(NORTH.wayMax, Math.max(3, W.way) + up), side: Math.max(3, W.side + NORTH.side), loop: Math.max(3, W.loop + NORTH.side), stair: Math.max(3, W.stair + 1), north: true}); }
function widthsOf0(o){
  o = o || {}; const grand = o.sprawl ? (o.grand || 0) : 0, kind = (o.where && o.where.kind) || 'crypt', g = o.grade || 1;
  if (!o.sprawl) return {way: 2, side: 2, loop: 2, stair: 2, grand: 0};
  if (GRAND.tight.has(kind) && !grand) return {way: 2, side: 2, loop: 2, stair: 2, grand: 0};
  if (!grand) return g >= 4 && kind !== 'mine' ? {way: 3, side: 2, loop: 2, stair: 2, grand: 0} : {way: 2, side: 2, loop: 2, stair: 2, grand: 0};
  if (kind === 'mine') return {way: 3, side: 2, loop: 2, stair: 3, grand};      // the drifts narrow, the haulage way broader
  const up = kind === 'giant' ? 1 : 0;      // a giant's hall is built a size up
  return {way: 4 + (grand >= 2 ? 1 : 0) + up, side: 3 + up, loop: 3 + up, stair: 3 + (grand >= 2 ? 1 : 0), grand};
}
/* the set pieces a grand floor keeps, by the site's kind and country (seeded by the floor: sim stream) */
function setsFor(o, n, r){ const kind = (o.where && o.where.kind) || 'crypt', base = GRAND.sets_by[kind] || {throne: 1, library: 1, ossuary: 1}, lean = GRAND.lean[(o.where && o.where.terrain) || ''] || {};
  const out = []; for (let k = 0; k < n; k++){ const pool = Object.entries(base).filter(([s]) => !out.includes(s)).map(([s, w]) => [s, w*(lean[s] || 1)]); if (!pool.length) break; out.push(r.weighted(pool)); }
  return out; }

/* a grand floor's rooms beyond boxes (iq-m5-126): a great hall or a set piece round (its corners cut on the diagonal),
   a cross, pillared (columns down its length, laid with the furniture) or tiered (its back rows raised); an ordinary
   room may still lose a corner (an L) */
function roomShapes(rooms, r, tiles, roomOf, W){
  for (const rm of rooms){ if (rm.shape === 'arena' || rm.shape === 'cell' || rm.shape === 'gallery' || rm.court) continue;
    const cut = (x, y) => { const i = y*W + x; if (roomOf[i] !== rm.id) return; tiles[i] = T.VOID; roomOf[i] = -1; (rm.notch = rm.notch || []).push([x, y]); };
    const big = rm.w >= 9 && rm.h >= 9;
    rm.form = big ? r.weighted([['round', rm.shape === 'set' ? 3 : 2], ['cross', 2], ['pillared', 2], ['tiered', 1], ['plain', 1]]) : rm.w >= 6 && rm.h >= 6 && r.chance(.35) ? 'L' : 'plain';
    if (rm.form === 'round'){ const k = Math.max(2, Math.round(Math.min(rm.w, rm.h)*.3));
      for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (Math.min(x - rm.x, rm.x + rm.w - 1 - x) + Math.min(y - rm.y, rm.y + rm.h - 1 - y) < k) cut(x, y); }
    else if (rm.form === 'cross'){ const cw = Math.floor(rm.w/3), ch = Math.floor(rm.h/3);
      for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const ex = x < rm.x + cw || x >= rm.x + rm.w - cw, ey = y < rm.y + ch || y >= rm.y + rm.h - ch; if (ex && ey) cut(x, y); } }
    else if (rm.form === 'L'){ const cw = r.int(2, Math.floor(rm.w/2) - 1), ch = r.int(2, Math.floor(rm.h/2) - 1), q = r.int(0, 3), x0 = q & 1 ? rm.x + rm.w - cw : rm.x, y0 = q & 2 ? rm.y + rm.h - ch : rm.y;
      for (let y = y0; y < y0 + ch; y++) for (let x = x0; x < x0 + cw; x++) cut(x, y); } }
}

/* the floor's end is its last room (iq-m5-142): no other room is reached only through it, and no room lies deeper than its
   door by the walk from the way in (the vault and its gate counted as open) */
export const END_TRIES = 30;
function endLast(rooms, entrance, exit, vault, tiles, W, H){
  const X = rooms[exit], E = rooms[entrance], N = W*H, inX = i => { const x = i % W, y = (i / W) | 0; return x >= X.x && x < X.x + X.w && y >= X.y && y < X.y + X.h; };
  const walk = skip => { const D = new Int32Array(N).fill(-1), s = Math.floor(E.cy)*W + Math.floor(E.cx), q = [s]; D[s] = 0;
    for (let qi = 0; qi < q.length; qi++){ const i = q[qi]; for (const j of [i + 1, i - 1, i + W, i - W]){ if (j < 0 || j >= N || D[j] >= 0 || (skip && inX(j))) continue; const v = tiles[j]; if (v !== T.FLOOR && v !== T.STAIRS && v !== T.GATE) continue; D[j] = D[i] + 1; q.push(j); } }
    return D; };
  const near = (D, q) => { let m = 1e9; for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++){ const v = D[y*W + x]; if (v >= 0 && v < m) m = v; } return m; };
  const A = walk(false), B = walk(true), door = near(A, X);
  for (const q of rooms){ if (q.id === exit || q.id === entrance || q.id === vault) continue;
    if (near(B, q) >= 1e9) return false;                     // reached only through the end
    if (near(A, q) > door) return false; }                    // deeper than the end's door
  return true;
}
/* the Unending's round hall (R10): the hall a circle of radius R about the floor's middle (room 0), alcoves (3 or 4 cells)
   set into the wall round it, each opened to the hall by a short passage that counts as the alcove's; the way in an alcove,
   the way on the alcove across from it (on a floor's last, a larger one, the lair); a warden's floor (where.warden) the hall
   alone, the arena, and its way in. Returns {entrance, exit} */
/* the bands whose halls have a centrepiece of their own (view/towercentre.js; a far band takes its first band's) */
export const TOWER_BANDS_SIM = ['oathstair', 'belfries', 'gardens', 'cloisters', 'stormcrown', 'heights', 'orrery', 'shattered', 'sunward', 'crown', 'underash', 'roothalls', 'undercroft', 'orchards', 'lightless', 'lungs', 'veins', 'mirror', 'cistern', 'heart'];
export const TOWER_HALL = {R: 15, arena: 17, alcoves: 6, ring: .58};
function towerRooms(r, W, H, tiles, roomOf, rooms, arena, lastFloor){
  const cx = W >> 1, cy = H >> 1, R = arena ? TOWER_HALL.arena : TOWER_HALL.R;
  rooms.push({id: 0, x: cx - R, y: cy - R, w: 2*R + 1, h: 2*R + 1, cx: cx + .5, cy: cy + .5, type: 'hall', links: [], shape: arena ? 'arena' : 'great', round: R, mass: arena ? 1 : 6});
  for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) if (Math.hypot(x - cx, y - cy) <= R + .3){ tiles[y*W + x] = T.FLOOR; roomOf[y*W + x] = 0; }
  const n = arena ? 1 : TOWER_HALL.alcoves, a0 = r()*Math.PI*2;
  for (let k = 0; k < n; k++){ const a = a0 + k/n*Math.PI*2 + (r() - .5)*.3, big = k === 0 || k === (n >> 1), s = lastFloor && k === (n >> 1) ? 7 : big ? 4 : 3, d = R + 1 + s/2,
      ax = Math.round(cx + Math.cos(a)*d - s/2), ay = Math.round(cy + Math.sin(a)*d - s/2), id = rooms.length;
    rooms.push({id, x: ax, y: ay, w: s, h: s, cx: ax + s/2, cy: ay + s/2, type: 'hall', links: [0], shape: 'cell'}); rooms[0].links.push(id);
    for (let y = ay; y < ay + s; y++) for (let x = ax; x < ax + s; x++){ tiles[y*W + x] = T.FLOOR; roomOf[y*W + x] = id; }
    // the passage through the wall: two cells wide from the hall's rim to the alcove
    for (let t = R - 1; t <= d; t += .5) for (const o of [-.5, .5]){ const x = Math.round(cx + Math.cos(a)*t - Math.sin(a)*o), y = Math.round(cy + Math.sin(a)*t + Math.cos(a)*o);
      if (tiles[y*W + x] !== T.FLOOR){ tiles[y*W + x] = T.FLOOR; roomOf[y*W + x] = id; } } }
  return arena ? {entrance: 1, exit: 0} : {entrance: 1, exit: 1 + (n >> 1)};
}
/* the atlas's placement rules on the sim's own furniture (place2, 21 Dec; the user: "All items"): off only to compare */
export const DUN_RULES = {on: true};
export function generateFloor(seed, floor, opts){
  const d = generateFloor0(seed, floor, opts), red = opts && opts.red;
  /* a Red Rift's floor (sim/redrift.js) set against the floor as the place usually is (its own size, no rift): its ordinary
     foes share that floor's usual total, and the rift's richer pay (RED.pay) and its lieutenants and master come on top */
  if (opts && (deepOn(opts) || red)){ const U = generateFloor0(seed, floor, Object.assign({}, opts, {deepOff: true}, red ? {red: null, grand: red.grand0 || 0} : null)), w = worthSum(d), wu = worthSum(U);
    if (deepOn(opts)) d.deep = deepMore(opts)*LARGE.light[largeOf(opts)]; d.share = w > 0 && wu > 0 ? wu/w : 1; d.roomShare = d.rooms.length ? Math.min(1, U.rooms.length/d.rooms.length) : 1;
    if (largeOf(opts)){ d.large = largeOf(opts); sameFinds(d, U, hashSeed(seed, floor, 'finds')); } }
  return d;
}
/* a large floor holds the finds its usual size would (its reward split, as its foes' pay is: the rates and the rarities of
   what lies in a tomb or an urn untouched): what is hidden away or locked keeps all of its own, and the rest of what can be
   searched is thinned, by a draw of its own, to what is left; the others stand there as furniture */
const FIND_WORTH = {tomb: .45, coffin: .35, urn: .2, dead: .75, rack: .45, stand: .45, cache: 1, stash: .65, gold: 1, crate: .06, barrel: .04, desk: .04, bunk: .06}, KEPT = new Set(['stash', 'cache', 'gold', 'altar']);
function sameFinds(d, U, seed){
  const rich = q => q.props.reduce((a, p) => a + (p.chest || KEPT.has(p.search) ? 1 : 0), 0); d.goldShare = Math.min(1, Math.max(1, rich(U))/Math.max(1, rich(d)));      // (more hiding places, the usual gold shared among them: sim/run.js hoardOf, chestGold)
  const sum = q => q.props.reduce((a, p) => a + (p.search ? FIND_WORTH[p.search] || 0 : 0), 0); let over = sum(d) - sum(U); if (over <= 0) return;
  const r = rng(seed), rest = d.props.filter(p => p.search && FIND_WORTH[p.search] && !KEPT.has(p.search) && p.pzKey == null).map(p => [r(), p]).sort((a, b) => a[0] - b[0]);
  for (const [, p] of rest){ const w = FIND_WORTH[p.search]; if (over < w/2) continue; over -= w; delete p.search; delete p.after; }
}
function generateFloor0(seed, floor, opts){
  for (let attempt = 0; attempt < 40; attempt++){
    const d = buildFloor(seed, floor, opts || {}, attempt);
    // sprawling floors (iq-m5-057, real contracts only: opts.sprawl): side wings, a secret room, a chasm and its bridge,
    // a dais, and the floor's puzzles, laid over the finished floor (sim/sprawl.js); a floor they cannot fit stays as it is
    if (!d || !connected(d)) continue;
    const KG = (opts && opts.gen || 1) >= KEYGUARD.gen;      // (from version 3 the vault's gate is always reached, every barrier open: sim/keyguard.js)
    if (KG && attempt < 39 && !vaultReached(d)) continue;
    const out = opts && opts.sprawl ? sprawlFloor(d, seed, floor, opts, attempt) : d;
    if (KG && attempt < 39 && !vaultReached(out)) continue;
    return out;
  }
  throw new Error('could not build a connected floor');
}
/* the vault's gate reached from the way in, round solid pieces, every puzzle's barrier open (a floor with no vault: yes) */
export function vaultReached(d){
  if (d.vault < 0 || !d.gates || !d.gates.length) return d.vault < 0;
  const W = d.W, seen = new Uint8Array(W*d.H), st = Math.floor(d.start[1])*W + Math.floor(d.start[0]), q = [st]; seen[st] = 1;
  while (q.length){ const i = q.pop(); for (const j of [i + 1, i - 1, i + W, i - W]){ if (seen[j] || d.block[j]) continue; const t = d.tiles[j]; if (t === T.FLOOR || t === T.STAIRS || t === T.SEAL){ seen[j] = 1; q.push(j); } } }
  return d.gates.some(([x, y]) => seen[y*W + x + 1] || seen[y*W + x - 1] || seen[(y + 1)*W + x] || seen[(y - 1)*W + x]); }
function connected(d){
  const seen = new Uint8Array(d.W*d.H), q = [[Math.floor(d.start[0]), Math.floor(d.start[1])]];
  seen[q[0][1]*d.W + q[0][0]] = 1;
  while (q.length){ const [x, y] = q.pop(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = x + dx, ny = y + dy, i = ny*d.W + nx;
    if (seen[i]) continue; const t = d.tiles[i]; if ((t === T.FLOOR || t === T.STAIRS) && !d.block[i]){ seen[i] = 1; q.push([nx, ny]); } } }
  // every room the party must walk into has to be reachable around solid props, not just on paper
  for (const rm of d.rooms){ if (rm.type === 'vault') continue; let ok = false;
    for (let y = rm.y; y < rm.y + rm.h && !ok; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (seen[y*d.W + x]){ ok = true; break; }
    if (!ok) return false; }
  if (d.stairs && !seen[Math.floor(d.stairs[1])*d.W + Math.floor(d.stairs[0])]) return false;
  for (const p of d.props) if ((p.key || p.search) && d.roomOf[Math.floor(p.y)*d.W + Math.floor(p.x)] !== d.vault &&
    ![[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].some(([dx, dy]) => seen[(Math.floor(p.y) + dy)*d.W + Math.floor(p.x) + dx])) return false;
  if (d.vault >= 0 && !d.gates.length) return false;
  return true;
}
/* a room grown a strip at a time (east, south, west, north in turn) towards size {w, h} (DUNGEON_GEN 2: the stairs' room). A
   strip is taken only where every cell of it is rock or a corridor running into the room, and nothing beyond it or at its
   ends is another room or a corridor running past: so no new doorway opens and no two rooms meet */
function growRoom(rm, size, tiles, roomOf, W, H){
  const free = (x, y) => x >= 3 && y >= 3 && x < W - 3 && y < H - 3, at = (x, y) => tiles[y*W + x];
  const ok = side => { const cells = [];
    if (side === 0 || side === 2){ const x = side === 0 ? rm.x + rm.w : rm.x - 1, ox = side === 0 ? x + 1 : x - 1; for (let y = rm.y - 1; y <= rm.y + rm.h; y++) cells.push([x, y, ox, y, y < rm.y || y >= rm.y + rm.h]); }
    else { const y = side === 1 ? rm.y + rm.h : rm.y - 1, oy = side === 1 ? y + 1 : y - 1; for (let x = rm.x - 1; x <= rm.x + rm.w; x++) cells.push([x, y, x, oy, x < rm.x || x >= rm.x + rm.w]); }
    for (const [x, y, ox, oy, end] of cells){ if (!free(x, y) || !free(ox, oy)) return null; const t = at(x, y), to = at(ox, oy), mine = roomOf[y*W + x] === -1;
      if (t !== T.VOID && !(t === T.FLOOR && mine)) return null;      // rock, or a corridor (no room's cell)
      if (end){ if (t !== T.VOID) return null; continue; }      // the strip's ends: rock, so nothing runs past its corners
      if (to !== T.VOID && !(to === T.FLOOR && roomOf[oy*W + ox] === -1 && t === T.FLOOR)) return null; }      // beyond it: rock, or the corridor that runs into it
    return cells.filter(c => !c[4]); };
  for (let pass = 0; pass < 8 && (rm.w < size.w || rm.h < size.h); pass++){ let grew = false;
    for (const side of [0, 1, 2, 3]){ if ((side % 2 === 0 ? rm.w >= size.w : rm.h >= size.h)) continue; const cells = ok(side); if (!cells) continue;
      for (const [x, y] of cells){ tiles[y*W + x] = T.FLOOR; roomOf[y*W + x] = rm.id; }
      if (side === 0) rm.w++; else if (side === 1) rm.h++; else if (side === 2){ rm.x--; rm.w++; } else { rm.y--; rm.h++; }
      rm.cx = rm.x + rm.w/2; rm.cy = rm.y + rm.h/2; grew = true; }
    if (!grew) break; }
  return rm; }
const side = (n, lg) => lg ? Math.max(n, Math.min(LARGE.most, n + LARGE.map[lg])) : n;
function buildFloor(seed, floor, opts, attempt){
  const r = rng(hashSeed(seed, 'floor', floor, attempt));
  const WD = widthsOf(opts), GR = WD.grand;      // corridors that fit the place, and a grand floor (iq-m5-126)
  const NO = WD.north ? NORTH.map[GR] : 0;      // (a northern floor laid larger, a grand one larger again: NORTH, M6.8)
  const DP = deepOn(opts);      // (a larger floor, more foes: DEEP)
  const BG = (opts.big || 0) + (opts.sprawl && opts.crowd ? CROWD.big[opts.crowd] || 0 : 0) + (DP ? DEEP.big : 0), LG = largeOf(opts), VP = vastOn(opts, floor) ? vastPlan(hashSeed(seed, floor, 'vast') & 7, vastKind(opts), hashSeed(seed, 'homes', floor), opts.where.set === 'works') : null, full = !!(LG && (BG > DEEP.big || northOf(opts))), W = VP ? VP.W : side(58 + floor*6 + BG*10 + GR*GRAND.map + NO, LG), H = VP ? VP.H : W;      // (VP: one vast floor laid by its own plan, sim/vast.js)      // (full: a floor already grown for more heroes, or the north's: its halls grow, its head count hardly) (a Company of five or six in a great place: a larger floor, iq-m5-093)
  const tiles = new Uint8Array(W*H), roomOf = new Int16Array(W*H).fill(-1);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.VOID : tiles[y*W + x];
  const set = (x, y, v) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) tiles[y*W + x] = v; };
  const lastFloor = floor === (opts.floors || 3) - 1;

  // ---------------- rooms
  const rooms = [];
  /* a floor of the Unending (R10, the user: "round walls, since it's a tower, laid out large like an arena"): one great round
     hall inside the tower's curved wall, alcoves set into the wall's thickness, the way up or down in one of them; a warden's
     floor one open arena (towerRooms) */
  const TWR = !!(opts.where && opts.where.band);
  let entrance, exit, vault = -1, gates = [], edgeList = [];
  if (TWR) ({entrance, exit} = towerRooms(r, W, H, tiles, roomOf, rooms, lastFloor && !!opts.where.warden, lastFloor));
  else if (VP){ layVast(VP, W, T, tiles, roomOf, rooms); entrance = VP.entrance; exit = VP.exit; }
  else {
  const want = r.int(12, 14) + floor*2 + BG*3 + GRAND.rooms[GR] + LARGE.rooms[LG]*(full ? .4 : 1);
    const gap = GR ? Math.max(3, WD.side + 1) : 3;      // (wider corridors want the rooms a little further apart)
    const fits = (x, y, w, h) => { if (x < 3 || y < 3 || x + w > W - 3 || y + h > H - 3) return false;
      for (const o of rooms) if (x < o.x + o.w + gap && x + w + gap > o.x && y < o.y + o.h + gap && y + h + gap > o.y) return false; return true; };
    let setRooms = GR ? GRAND.sets[GR] + LARGE.sets[LG] : 0;      // a grand floor's set pieces want its biggest rooms: laid first
    for (let tries = 0; rooms.length < want && tries < 4000; tries++){
      /* (a truly large floor's great hall, laid about its middle before the rest crowd it, so the way on runs through it) */
      if (LG && rooms.length === (lastFloor ? 2 : 1) && tries < 900){ const [a, b, c, e] = LARGE.hall[LG >= 2 && opts.where && opts.where.wits >= 3 ? 3 : LG], L = r.int(a, b), M = r.int(c, e), flip = r.chance(.5), w = flip ? M : L, h = flip ? L : M, x = Math.floor(W/2 - w/2) + r.int(-9, 9), y = Math.floor(H/2 - h/2) + r.int(-9, 9);
        if (fits(x, y, w, h)) rooms.push({id: rooms.length, x, y, w, h, cx: x + w/2, cy: y + h/2, type: 'hall', links: [], shape: 'set', court: true}); continue; }
      const big = lastFloor && rooms.length === 0, grandSet = GR && !big && setRooms > 0 && rooms.length > 0;      // (never room 0: the way in, or the lair on the last floor)
      // rooms the way a crypt is built: cramped cells and side chambers, ordinary rooms, long galleries, broad halls, and
      // now and then a great vaulted hall; the boss's arena is the largest room of all
      const shape = big ? 'arena' : grandSet ? 'set' : r.weighted([['cell', 18], ['room', 38], ['gallery', 14], ['broad', 16], ['great', 14]]);
      let w, h;
      if (shape === 'arena'){ w = r.int(10, 12); h = r.int(10, 12); }
      else if (shape === 'set'){ w = r.int(13, 16); h = r.int(11, 14); if (r.chance(.5)){ const t = w; w = h; h = t; } }      // a grand floor's set piece (iq-m5-126)
      else if (shape === 'cell'){ w = r.int(3, 4); h = r.int(3, 5); }
      else if (shape === 'room'){ w = r.int(5, 7); h = r.int(5, 7); }
      else if (shape === 'gallery'){ const L = r.int(9, 12), N = r.int(3, 4); if (r.chance(.5)){ w = L; h = N; } else { w = N; h = L; } }
      else if (shape === 'broad'){ const L = r.int(8, 10), N = r.int(5, 6); if (r.chance(.5)){ w = L; h = N; } else { w = N; h = L; } }
      else { w = r.int(9, 11); h = r.int(8, 10); }
      if (BG && (shape === 'room' || shape === 'broad' || shape === 'great' || shape === 'arena')){ w += BG; h += BG; }      // (bigger rooms for a bigger Company)
      if (GR && (shape === 'room' || shape === 'broad' || shape === 'great' || shape === 'arena' || shape === 'gallery')){ w += GRAND.grow[GR] + LARGE.grow[LG]; h += GRAND.grow[GR] + LARGE.grow[LG]; }      // (and in a grand place, iq-m5-126)
      if (WD.north && shape !== 'cell'){ w += NORTH.grow[GR]; h += NORTH.grow[GR]; }      // (the north's halls, M6.8)
      const x = r.int(3, W - 3 - w), y = r.int(3, H - 3 - h);
      if (!fits(x, y, w, h)){ if (grandSet && tries > 600) setRooms = 0; continue; }
      if (grandSet) setRooms--;
      rooms.push({id: rooms.length, x, y, w, h, cx: x + w/2, cy: y + h/2, type: 'hall', links: [], shape});
    }
    for (const rm of rooms) for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ set(x, y, T.FLOOR); roomOf[y*W + x] = rm.id; }
    // not every room is a box: some ordinary rooms and broad halls lose a corner (an L), great halls get cut corners
    // (a grand floor's great halls and set pieces are round, a cross, pillared or tiered: roomShapes, iq-m5-126)
    if (GR) roomShapes(rooms, r, tiles, roomOf, W);
    else for (const rm of rooms){ if (rm.shape === 'arena' || rm.shape === 'cell' || rm.shape === 'gallery') continue;
      const corner = (cx, cy, cw, ch) => { rm.notch = rm.notch || []; for (let y = cy; y < cy + ch; y++) for (let x = cx; x < cx + cw; x++){ tiles[y*W + x] = T.VOID; roomOf[y*W + x] = -1; rm.notch.push([x, y]); } };
      if (rm.shape === 'great' && r.chance(.6)){ for (const [cx, cy] of [[rm.x, rm.y], [rm.x + rm.w - 2, rm.y], [rm.x, rm.y + rm.h - 2], [rm.x + rm.w - 2, rm.y + rm.h - 2]]) corner(cx, cy, 2, 2); }
      else if (rm.w >= 6 && rm.h >= 6 && r.chance(.35)){ const cw = r.int(2, Math.floor(rm.w/2) - 1), ch = r.int(2, Math.floor(rm.h/2) - 1), q = r.int(0, 3);
        corner(q & 1 ? rm.x + rm.w - cw : rm.x, q & 2 ? rm.y + rm.h - ch : rm.y, cw, ch); } }

    // ---------------- spanning tree (Prim) + a couple of loops
    const dist = (a, b) => Math.abs(a.cx - b.cx) + Math.abs(a.cy - b.cy);
    // the floor's end at the end of the way (iq-m5-142; the user's point 4, 7 Nov: "boss rooms should not sit in the middle
    // of a dungeon you walk past"): on a contract's floor (the sprawl) the lair is a leaf of the tree, hung off its nearest
    // room once the rest is joined, and the way in is the room that leaves the fewest rooms deeper than it (by the walk
    // along the tree), so the lair is the deepest room; above it the guardian's stair room is the farthest walk from the
    // way in, not the most rooms. Test runs (no sprawl) keep their floors exactly.
    const SPR = !!opts.sprawl, LEND = SPR && lastFloor && rooms.length > 2;
    const inTree = new Set([LEND ? 1 : 0]), edges = [];
    while (inTree.size < rooms.length - (LEND ? 1 : 0)){
      let best = null;
      for (const i of inTree) for (const rm of rooms){ if (inTree.has(rm.id) || (LEND && rm.id === 0)) continue; const d = dist(rooms[i], rm); if (!best || d < best[2]) best = [i, rm.id, d]; }
      inTree.add(best[1]); edges.push([best[0], best[1]]);
    }
    if (LEND){ let best = null; for (const rm of rooms) if (rm.id !== 0 && (!best || dist(rooms[0], rm) < dist(rooms[0], best))) best = rm; edges.push([best.id, 0]); }
    for (const [a, b] of edges){ rooms[a].links.push(b); rooms[b].links.push(a); }

    // entrance: room 0 unless it is the boss arena; exit: farthest by tree distance
    const bfs = start => { const d = Array(rooms.length).fill(-1); d[start] = 0; const q = [start]; while (q.length){ const c = q.shift(); for (const n of rooms[c].links) if (d[n] < 0){ d[n] = d[c] + 1; q.push(n); } } return d; };
    // (the walk along the tree from a room: corridors' lengths between rooms' middles, iq-m5-142)
    const walkT = start => { const d = Array(rooms.length).fill(-1); d[start] = 0; const q = [start]; while (q.length){ const c = q.shift(); for (const n of rooms[c].links) if (d[n] < 0){ d[n] = d[c] + dist(rooms[c], rooms[n]); q.push(n); } } return d; };
    entrance = lastFloor ? 1 : 0;
    // put the entrance at the room farthest from the boss on the last floor
    if (LEND){ let best = null; for (const rm of rooms){ if (rm.id === 0) continue; const d = walkT(rm.id), deeper = d.filter((v, i) => i !== 0 && v > d[0]).length;
        if (!best || deeper < best[1] || (deeper === best[1] && d[0] > best[2])) best = [rm.id, deeper, d[0]]; }
      entrance = best[0]; }
    else if (lastFloor){ const d = bfs(0); entrance = d.indexOf(Math.max(...d)); }
    const dE = bfs(entrance);
    exit = lastFloor ? 0 : dE.indexOf(Math.max(...dE));
    if (SPR && !lastFloor){ const w = walkT(entrance); exit = w.indexOf(Math.max(...w)); }
    // vault: a leaf that is neither entrance nor exit
    const leaves = rooms.filter(rm => rm.links.length === 1 && rm.id !== entrance && rm.id !== exit && !(GR && rm.shape === 'set'));      // (a grand floor's set piece is never the vault)
    vault = leaves.length ? r.pick(leaves).id : -1;
    if (vault >= 0) for (const [x, y] of rooms[vault].notch || []){ tiles[y*W + x] = T.FLOOR; roomOf[y*W + x] = vault; }      // the vault stays a whole room, so its gate is the only way in
    // a loop or two between non-vault rooms; a sprawling floor (iq-m5-057) branches and loops more: three tries, a little
    // further apart, and past Grade II always one loop at least (the nearest pair not yet joined)
    // (no loop runs through the floor's end on a contract's floor: it stays a dead end, iq-m5-142)
    const nTree = edges.length, endOk = q => !SPR || q.id !== exit;
    for (let k = 0; k < (SPR ? 3 : 2); k++){
      const a = r.pick(rooms), b = r.pick(rooms);
      if (a.id === b.id || a.id === vault || b.id === vault || !endOk(a) || !endOk(b) || a.links.includes(b.id) || dist(a, b) > (SPR ? 26 : 22)) continue;
      edges.push([a.id, b.id]); a.links.push(b.id); b.links.push(a.id);
    }
    if (SPR && (opts.grade || 1) > 2 && edges.length === nTree){ let best = null;
      for (const a of rooms) for (const b of rooms) if (a.id < b.id && a.id !== vault && b.id !== vault && endOk(a) && endOk(b) && !a.links.includes(b.id) && (!best || dist(a, b) < best[2])) best = [a, b, dist(a, b)];
      if (best){ edges.push([best[0].id, best[1].id]); best[0].links.push(best[1].id); best[1].links.push(best[0].id); } }
    // carve corridors L-shaped, as wide as the place wants (widthsOf: 2 in the small ones, the way on wider in the big and
    // grand ones; iq-m5-126). The way on is the tree's path from the entrance to the stairs or the lair.
    // (each corridor keeps the cells it carved, for the sprawl's puzzles and side wings: sim/sprawl.js)
    const wayE = new Set(); { const prev = new Map([[entrance, -1]]), q = [entrance];
      while (q.length){ const c = q.shift(); for (let e = 0; e < nTree; e++){ const [a, b] = edges[e]; const o = a === c ? b : b === c ? a : -1; if (o >= 0 && !prev.has(o)){ prev.set(o, e); q.push(o); } } }
      for (let c = exit; prev.has(c) && prev.get(c) >= 0; ){ const e = prev.get(c); wayE.add(e); c = edges[e][0] === c ? edges[e][1] : edges[e][0]; } }
    // (on a contract's floor the corridors keep clear of the floor's end, a cell off its walls, so none runs through it or
    // opens into its side; the end's own corridor is carved last, the way that crosses the fewest other passages: iq-m5-142)
    const XR = rooms[exit], offEnd = (x, y) => !SPR || x < XR.x - 1 || x > XR.x + XR.w || y < XR.y - 1 || y > XR.y + XR.h;
    const carve = (x0, y0, x1, y1, cw, mode) => {
      const hFirst = r.chance(.5), got = [];
      const cellsL = h => { const out = []; const line = (ax, ay, bx, by) => { const dx = Math.sign(bx - ax), dy = Math.sign(by - ay); let x = ax, y = ay;
          for (;;){ for (let i = 0; i < cw; i++) for (let j = 0; j < cw; j++) out.push([x + i, y + j]); if (x === bx && y === by) break; x += dx; y += dy; } };
        if (h){ line(x0, y0, x1, y0); line(x1, y0, x1, y1); } else { line(x0, y0, x0, y1); line(x0, y1, x1, y1); } return out; };
      let pick = hFirst;
      if (mode === 'avoid'){ const ok = h => cellsL(h).every(([x, y]) => offEnd(x, y)); if (!ok(pick) && ok(!pick)) pick = !pick; }
      else if (mode && mode.end){ const A0 = rooms[mode.a], B0 = rooms[mode.b], own = (x, y) => [A0, B0].some(q => x >= q.x - 1 && x <= q.x + q.w && y >= q.y - 1 && y <= q.y + q.h);
        const cross = h => cellsL(h).filter(([x, y]) => !own(x, y) && at(x, y) !== T.VOID).length; if (cross(!pick) < cross(pick)) pick = !pick; }
      for (const [x, y] of cellsL(pick)) if (at(x, y) === T.VOID){ set(x, y, T.FLOOR); got.push(y*W + x); }
      return got;
    };
    edgeList = []; const toEnd = e => SPR && (edges[e][0] === exit || edges[e][1] === exit);
    for (const last of [false, true]) for (let e = 0; e < edges.length; e++){ if (toEnd(e) !== last) continue; const [a, b] = edges[e], A = rooms[a], B = rooms[b], cw = e >= nTree ? WD.loop : wayE.has(e) ? WD.way : WD.side, o = cw >> 1;
      edgeList[e] = {a, b, loop: e >= nTree, way: wayE.has(e), w: cw, cells: carve(Math.floor(A.cx) - o, Math.floor(A.cy) - o, Math.floor(B.cx) - o, Math.floor(B.cy) - o, cw, !SPR ? null : last ? {end: true, a, b} : 'avoid')}; }

    // ---------------- the vault's gate: every way into the vault becomes a gate cell
    gates = [];
    if (vault >= 0){
      const v = rooms[vault];
      // open interior cells of other corridors that clipped through the vault become part of the vault
      for (let y = v.y - 1; y <= v.y + v.h; y++) for (let x = v.x - 1; x <= v.x + v.w; x++){
        const inside = x >= v.x && x < v.x + v.w && y >= v.y && y < v.y + v.h;
        if (inside || at(x, y) !== T.FLOOR) continue;
        // outside ring cell that is floor and touches the room: gate it
        tiles[y*W + x] = T.GATE; gates.push([x, y]);
      }
      v.type = 'vault';
    }
    // (a contract's floor whose end still lets the way through it, or opens off the way with rooms beyond it, is laid
    // again: the end must be the floor's last room, iq-m5-142; past END_TRIES any floor will do, so one is always built)
    if (SPR && attempt < END_TRIES && !endLast(rooms, entrance, exit, vault, tiles, W, H)) return null;
    if ((opts.gen || 1) >= 2 && !lastFloor) growRoom(rooms[exit], STAIR_ROOM, tiles, roomOf, W, H);      // (the stairs' room big enough for the stairwell and its lieutenant's fight)

  }
  // ---------------- room roles
  rooms[entrance].type = 'entrance';
  if (lastFloor){ rooms[exit].type = 'boss'; } else rooms[exit].type = 'stairs';
  const free = rooms.filter(rm => rm.type === 'hall');
  r.shuffle(free);
  const KG = (opts.gen || 1) >= KEYGUARD.gen;      // (the key earned: a chamber big enough, its keeper, sim/keyguard.js)
  const keyRoom = vault >= 0 && free.length ? (KG ? keyRoomOf(free, GR) : free.shift()) : null; if (keyRoom) keyRoom.type = 'key';
  const kStyle = KG && keyRoom ? keyStyle(seed, floor, attempt) : null;
  // each room's use suits its size: crypts and guard halls in the big rooms, a shrine, an armoury or a library in a
  // modest one; the same mix as before, matched to size
  const roleOrder = ['shrine', 'armoury', 'crypt', 'guard', 'guard', 'crypt', 'library', 'guard'], roles = free.map((rm, i) => roleOrder[i % roleOrder.length]);
  const roomy = q => q === 'crypt' || q === 'guard' ? 1 : 0;
  roles.sort((a, b) => roomy(b) - roomy(a)); free.slice().sort((a, b) => b.w*b.h - a.w*a.h).forEach((rm, i) => rm.type = roles[i]);
  if (VP) for (const rm of rooms){ if (rm.id === entrance || rm.id === exit) continue; rm.type = rm.vuse; if (rm.court) rm.set = VP.kind === 'row' ? 'row' : 'court'; }      // (each room of a vast floor has its use from the plan)
  if (VP) for (const [i, R] of VP.rooms.entries()) rooms[i].mass = R.mass || 1;
  // a grand floor's set pieces take its biggest halls, each with the use it stands for (iq-m5-126)
  if (GR && !TWR && !VP){ const pool = rooms.filter(rm => !['entrance', 'stairs', 'boss', 'vault', 'key'].includes(rm.type) && !rm.court && rm.w >= 9 && rm.h >= 8).sort((a, b) => b.w*b.h - a.w*a.h || a.id - b.id);
    setsFor(opts, GRAND.sets[GR] + LARGE.sets[LG], r).forEach((k, i) => { const rm = pool[i]; if (rm){ rm.set = k; rm.type = GRAND.role[k]; } });
    for (const rm of rooms) if (rm.court){ if (rm.type === 'stairs' || rm.type === 'entrance' || rm.type === 'boss') rm.court = false; else { rm.set = 'court'; rm.type = 'guard'; } }
    if (LG) for (const rm of rooms) if (!rm.set && !['entrance', 'stairs', 'boss', 'vault', 'key'].includes(rm.type)) rm.mass = r.chance(LARGE.quiet) ? LARGE.hush : full ? 1 : LARGE.host; else if (rm.court) rm.mass = LARGE.court; }

  /* the works under Karn: every room of theirs is a shop, its larger ones floors of the foundry (sim/vast.js SHOPS) */
  if (opts.where && opts.where.set === 'works' && !VP){ let n = Math.floor(r.next ? r.next()*SHOPS.length : 0); for (const rm of rooms){ if (['entrance', 'stairs', 'boss', 'vault', 'key'].includes(rm.type) || rm.court) continue; rm.set = null; rm.home = Math.min(rm.w, rm.h) >= 8 && Math.max(rm.w, rm.h) >= 11 ? 'landing' : SHOPS[n++ % SHOPS.length]; } }

  // stairs down
  let stairs = null;
  // (broad stairs in the grand places, iq-m5-126: as broad as the room allows)
  const SW = Math.max(2, Math.min(WD.stair, rooms[exit].w - 1));
  const SD = (opts.gen || 1) >= 2 && !TWR ? 2 : 1;      // (the stairwell's depth: its steps and the drop beyond, DUNGEON_GEN)
  if (!lastFloor){ const s = rooms[exit]; const sx = Math.floor(s.cx) - (SW >> 1), sy = Math.floor(s.cy) - 1; for (let dy = 0; dy < SD; dy++) for (let k = 0; k < SW; k++) set(sx + k, sy + dy, T.STAIRS); stairs = [sx + .5, sy + .5]; }

  // ---------------- furnishing: each room type gets its own furniture, wall dressing and floor wear
  const props = [], deco = [], decals = [], traps = [], foes = [], loot = [];
  // the cells taken, the cells blocked and the cells kept clear, shared with the World Builder engine's placer
  // (src/world/place.js), which puts every piece of furniture on the floor by the catalogue
  const occ = new Uint8Array(W*H), sol = new Uint8Array(W*H), res = new Uint8Array(W*H), key = (x, y) => y*W + x;
  const cellSet = a => ({has: k => !!a[k], add: k => { a[k] = 1; }, delete: k => { a[k] = 0; }});
  const occupied = cellSet(occ), solid = cellSet(sol), reserved = cellSet(res);
  const PL = placer({W, H, tiles, used: occ, block: sol, keep: res, props, deco, decals, view: 'dungeon', zone: DUN_RULES.on ? 'dun' : null, roomOf, roomBox: id => rooms.find(q => q.id === id)});      // (zone: the atlas's placement rules, src/world/placerules.js, place2)
  const ex = (type, extra) => { const f = furn(type); return f.search ? Object.assign({search: f.search, after: f.after}, extra || {}) : extra; };
  // a piece placed where its own rule chose (why: a reason from src/world/rules.js); (x, y) may lie between cells
  const onStanding = (x, y) => { const o = PL.G.own.get(y*W + x); return o && stands(o) ? 'taken' : null; };      // (place2: a loose thing lies between cells, never on top of what stands there: candles were set on a statue's cell)
  const place = (type, x, y, extra, why) => PL.put(type, Math.floor(x), Math.floor(y), 0, {why: why || 'loose', fx: x, fy: y, extra: ex(type, extra), solid: extra && extra.solid ? true : undefined, test: onStanding});
  const inRoom = (rm, x, y) => x >= rm.x && x < rm.x + rm.w && y >= rm.y && y < rm.y + rm.h;
  const isOpen = (x, y) => { const t = at(x, y); return t === T.FLOOR || t === T.STAIRS || t === T.GATE || t === T.WATER; };
  // doorways: room cells with open floor just outside; they and the cells in front of them stay clear
  const doorsOf = rm => { const out = [];
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++)
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if (!inRoom(rm, x + dx, y + dy) && isOpen(x + dx, y + dy)){ out.push([x, y]); break; }
    return out; };
  // a room stays walkable: every open cell can still reach a doorway around the furniture
  // (a set piece's hall, iq-m5-130: also one piece, walked from one doorway over its own floor alone, never joined up
  // through a corridor that runs past a cut corner: the stacks of a library or a lake never part it in two; only grand
  // floors have set pieces, so every other room is laid exactly as before)
  const ownCell = (rm, x, y) => inRoom(rm, x, y) && (!rm.set || roomOf[y*W + x] === rm.id);
  const roomOk = (rm, doors) => { const seen = new Set(); let q = doors.filter(([x, y]) => !solid.has(key(x, y)) && ownCell(rm, x, y)).map(([x, y]) => [x, y]);
    if (rm.set) q = q.slice(0, 1);
    q.forEach(([x, y]) => seen.add(key(x, y)));
    while (q.length){ const [x, y] = q.pop(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (!ownCell(rm, nx, ny) || seen.has(k) || solid.has(k) || at(nx, ny) !== T.FLOOR && at(nx, ny) !== T.STAIRS) continue; seen.add(k); q.push([nx, ny]); } }
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const k = key(x, y); if (ownCell(rm, x, y) && (at(x, y) === T.FLOOR || at(x, y) === T.STAIRS) && !solid.has(k) && !seen.has(k)) return false; }
    return true; };
  // a solid here would leave a one-cell gap between two blocked cells: heroes squeeze and jam in those
  const blockedAt = (x, y) => solid.has(key(x, y)) || !isOpen(x, y);
  const pinches = (x, y) => { for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){ const nx = x + dx, ny = y + dy; if (blockedAt(nx, ny)) continue;
    if ((blockedAt(nx - 1, ny) && blockedAt(nx + 1, ny)) || (blockedAt(nx, ny - 1) && blockedAt(nx, ny + 1))){ const gx = nx - x, gy = ny - y; if (Math.abs(gx) + Math.abs(gy) === 2 || at(nx + gx, ny + gy) !== T.VOID) return true; } } return false; };
  const tryPut = (rm, doors, type, x, y, extra) => {
    if (!inRoom(rm, x, y)) return null;
    const p = PL.put(type, x, y, 0, {extra: ex(type, extra), solid: extra && extra.solid ? true : undefined}); if (!p) return null;
    if (p.solid && (!roomOk(rm, doors) || pinches(x, y))){ PL.undo(p); PL.why = !roomOk(rm, doors) ? 'room' : 'pinch'; return null; }
    return p; };
  const anyCell = (rm, m) => { for (let t = 0; t < 30; t++){ const x = r.int(rm.x + m, rm.x + rm.w - 1 - m), y = r.int(rm.y + m, rm.y + rm.h - 1 - m); if (at(x, y) === T.FLOOR && !occupied.has(key(x, y)) && !reserved.has(key(x, y))) return [x, y]; } return null; };
  const putAny = (rm, doors, type, m, extra) => { for (let t = 0; t < 8; t++){ const c = anyCell(rm, m || 0); if (!c) return null; const p = tryPut(rm, doors, type, c[0], c[1], extra); if (p) return p; } return null; };
  /* a piece whole across its footprint (R1-B; the user, 1 Dec): its head where the one-cell piece stood, carrying the model,
     its look and its size (p.big, p.bv, p.bw, p.bh, read by world/catalogue.js dungeonPieces); every other cell a solid part
     (p.part), never searched, drawn under the model. All of it or nothing: a part that cannot stand takes the rest back out */
  const bigPut = (rm, doors, type, x, y, big, look, rot, extra) => { const v = faced(look | 0, rot | 0), [w, h] = footOf(big, v), got = [];
    const E0 = entry(type), pt = E0 && E0.solo || ex(type) && ex(type).search ? 'ipillar' : type;      /* (a part of a piece that stands alone or is searched: a plain solid cell, drawn under the model) */
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++){ const q = tryPut(rm, doors, dx || dy ? pt : type, x + dx, y + dy, Object.assign({solid: true}, extra || {})); if (!q){ for (const g of got) PL.undo(g); return null; } got.push(q); }
    const head = got[0]; Object.assign(head, {big, bv: v, bw: w, bh: h}); for (const q of got.slice(1)){ q.part = [x, y]; q.search = null; q.after = null; } return head; };
  /* a chest tomb laid along its row first, else upright from it (and from the row above): 'x', 'y' or null */
  const tomb = (rm, doors, x, y, look) => { const H = rotTo('sarcophagus', 'x'), V = rotTo('sarcophagus', 'y');
    for (const [dy, rot, k] of [[0, H, 'x'], [-1, H, 'x'], [0, V, 'y'], [-1, V, 'y']]) if (bigPut(rm, doors, 'f_sarc', x, y + dy, 'sarcophagus', look, rot)) return k; return null; };
  const faceIn = (rm, x, y) => { const dx = rm.cx - (x + .5), dy = rm.cy - (y + .5); return Math.abs(dy) >= Math.abs(dx) ? (dy >= 0 ? 0 : 2) : (dx >= 0 ? 1 : 3); };      // a turn (world/catalogue.js DIRS) towards the room's middle
  const rotTo = (big, along, front) => { for (let r = 0; r < 4; r++){ const v = faced(0, r), [w] = footOf(big, v); if ((along === 'x') === (w > 1) && (front == null || frontOf(big, v) === front)) return r; } return 0; };
  /* wall dressing along a room's back walls, placed the way a builder would: torches spread out along the wall (never
     bunched), other pieces spaced with a gap between them and never the same piece twice in a row. Its own random stream,
     so the dressing never shifts anything else on the floor. */
  const wall = (rm, weights, chanceN, chanceW) => {
    const dr = rng(hashSeed(seed, floor, attempt, 'walls', rm.x, rm.y));
    // through the World Builder engine's placer: torches spread out along the wall, other pieces with a gap either side
    // and never the same piece twice running (src/world/place.js wallDeco)
    const line = (cells, face, density) => PL.wallDeco(cells.filter(([x, y]) => at(x, y) === T.VOID), face, weights, density, dr);
    line(Array.from({length: rm.w}, (_, i) => [rm.x + i, rm.y - 1]), 'L', chanceN);
    line(Array.from({length: rm.h}, (_, i) => [rm.x - 1, rm.y + i]), 'R', chanceW);
  };
  const scatter = (rm, types, frac) => { for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++)
    if (at(x, y) === T.FLOOR && !occupied.has(key(x, y)) && r.chance(frac)) decals.push({c: x, r: y, type: r.weighted(types)}); };

  /* ---------------- a grand floor's set pieces and halls (iq-m5-126): dense, varied dressing by the room's purpose, through
     the World Builder's placer (every solid piece checked to keep the room walkable and never pinch a gap), water where
     the room stays whole round it */
  const elev = GR ? new Uint8Array(W*H) : null;
  // the Unending's hall (R10): a ring of pillars round its middle; a warden's arena tiered stone ledges round its edge
  if (TWR){ const H0 = rooms[0], R = H0.round, cx = Math.floor(H0.cx), cy = Math.floor(H0.cy), mouths = rooms.slice(1).map(q => Math.atan2(q.cy - cy, q.cx - cx));
    const AR = H0.shape === 'arena', n = AR ? 8 : 12, rr = AR ? R - 4 : Math.round(R*TOWER_HALL.ring);
    { const b0 = String(opts.where.band), b = TOWER_BANDS_SIM.includes(b0) ? b0 : b0.split(':')[1]; if (!AR && TOWER_BANDS_SIM.includes(b)) PL.put('tc_' + b, cx - 2, cy - 2, 0, {why: 'centrepiece'}); }      // the band's great piece in the hall's middle (view/towercentre.js)
    for (let k = 0; k < n; k++){ const a = (k + .5)/n*Math.PI*2; if (!AR && mouths.some(m => Math.abs(Math.atan2(Math.sin(a - m), Math.cos(a - m))) < .3)) continue;
      const x = Math.round(cx + Math.cos(a)*rr), y = Math.round(cy + Math.sin(a)*rr); if (at(x, y) === T.FLOOR && !(stairs && Math.hypot(x - stairs[0], y - stairs[1]) < 3)) PL.put(AR && k % 2 ? 'f_brazier_stone' : 'ipillar', x, y, 0, {why: 'loose'}); }      // (a ring of pillars round the middle; an arena's pillars and braziers in turn)
    if (AR && elev) for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++){ const d0 = Math.hypot(x - cx, y - cy); if (d0 > R - 2.2 && d0 <= R + .3 && roomOf[y*W + x] === 0 && Math.abs(Math.atan2(y - cy, x - cx) - mouths[0]) > .35) elev[y*W + x] = 1; } }
  const whole = (rm, doors) => { const st = doors.find(([x, y]) => at(x, y) === T.FLOOR && !solid.has(key(x, y)) && ownCell(rm, x, y)); if (!st) return false;      // one door reaches every floor cell (water never cuts a room in two), over the room's own floor (iq-m5-130)
    const seen = new Set([key(st[0], st[1])]), q = [st];
    while (q.length){ const [x, y] = q.pop(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = x + dx, ny = y + dy, k = key(nx, ny); if (!ownCell(rm, nx, ny) || seen.has(k) || solid.has(k) || (at(nx, ny) !== T.FLOOR && at(nx, ny) !== T.STAIRS)) continue; seen.add(k); q.push([nx, ny]); } }
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (ownCell(rm, x, y) && (at(x, y) === T.FLOOR || at(x, y) === T.STAIRS) && !solid.has(key(x, y)) && !seen.has(key(x, y))) return false;
    return doors.every(([x, y]) => at(x, y) !== T.FLOOR || !ownCell(rm, x, y) || seen.has(key(x, y))); };
  const flood = (rm, doors, cells) => { const done = [];
    for (const [x, y] of cells){ const k = key(x, y); if (!inRoom(rm, x, y) || at(x, y) !== T.FLOOR || reserved.has(k) || occupied.has(k)) continue;
      if ([[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dy]) => !inRoom(rm, x + dx, y + dy))) continue;      // never against a doorway's ring
      set(x, y, T.WATER); done.push([x, y]); }
    if (done.length && !whole(rm, doors)){ for (const [x, y] of done) set(x, y, T.FLOOR); return []; }
    return done; };
  const colonnade = (rm, doors, step) => { const along = rm.w >= rm.h, L = along ? rm.w : rm.h, M = along ? rm.h : rm.w; if (L < 8 || M < 7) return 0; let n = 0;
    for (const off of [2, M - 3]) for (let a = 2; a <= L - 3; a += step || 3){ const x = along ? rm.x + a : rm.x + off, y = along ? rm.y + off : rm.y + a; if (tryPut(rm, doors, 'ipillar', x, y)) n++; }
    return n; };
  const hang = (rm, types, density) => wall(rm, types, density, density*.8);
  const runner = (x0, y0, x1, y1, along) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(x, y) === T.FLOOR) decals.push({c: x, r: y, type: along ? 'd_runner_u' : 'd_runner'}); };
  function setPiece(rm, doors){
    const cx = Math.floor(rm.cx), cy = Math.floor(rm.cy), N = rm.y, Wc = rm.x, E = rm.x + rm.w - 1, S2 = rm.y + rm.h - 1, corners = [[Wc, N], [E, N], [Wc, S2], [E, S2]];
    switch (rm.set){
      case 'row': {      // the Long Row: a street cut along the mountain's inside. Fires down its middle, washing hung across it, the pump, what was left out on the setts; the terrace itself is the wall's (view/karnstreet.js)
        const along = rm.w >= rm.h, L = along ? rm.w : rm.h, M = along ? rm.h : rm.w, cell = (a, b) => along ? [Wc + a, N + b] : [Wc + b, N + a], rot = along ? 0 : 1; let k = 0;
        const LR = Math.max(1, Math.round((M - 11)/10));      // the lamps in rows about ten apart, each row's standing between the last one's
        for (let q = 0; q <= LR; q++) for (let a = 5 + (q & 1)*6; a < L - 4; a += 12){ const [x, y] = cell(a, 6 + Math.round(q*(M - 11)/LR)); bigPut(rm, doors, 'ipillar', x, y, 'kx_lamp', k, 0); k++; }
        /* what people own stands by their own step, out of the way (b from the terrace's foot); the pump is where the street meets, its tubs and lines round it */
        const YARD = [['kx_shift', 1], ['kx_coal', 1], ['kx_pigeons', 2], ['kx_pram', 2], ['kx_bell', 3], ['kx_coal', 1], ['kx_garden', 2]], PUMP = [['kx_pump', 0, 0], ['kx_tub', 2, 1], ['kx_washline', -3, 3], ['kx_washline', 3, 4], ['kx_tub', -2, 0]];
        const lay = (id, a, b, v, slack) => { for (const [da, db] of slack){ const [x, y] = cell(a + da, Math.max(1, Math.min(M - 3, b + db))); if (bigPut(rm, doors, 'ipillar', x, y, id, v, rot)) return true; } return false; };
        YARD.forEach(([id, b], i) => lay(id, 4 + Math.round(i*(L - 9)/YARD.length) + r.int(0, 3), b, i + r.int(0, 2)*16, [[0, 0], [1, 0], [-1, 0], [2, 0], [0, 1]]));
        for (let a = 9 + r.int(0, 3), i = 0; a < L - 6; a += 13 + r.int(0, 6), i++) lay('kx_cart', a, 4, i*3 + r.int(0, 2)*16, [[0, 0], [2, 0], [-2, 0]]);      // (ore tubs left standing on the line, view/paving.js street)
        [[.27, 11], [.72, 15]].forEach(([u, b], n) => { const a0 = Math.round(L*u) + r.int(-2, 2); PUMP.forEach(([id, da, db], i) => { if (n && i === 4) return; lay(id, a0 + (n ? -da : da), b + db, n*7 + i + r.int(0, 2)*16, [[0, 0], [1, 1], [-1, 1], [0, 2]]); }); });
        scatter(rm, [['d_puddle', 2], ['d_ash', 3], ['d_crack', 1]], .04); break; }
      case 'court': {      // the great hall of a truly large floor: two rows of tall columns down its length, its far side raised above a long flight of steps, fires far apart between the columns, what fell from the roof in its corners
        const along = rm.w >= rm.h; if (VP) for (const c of VP.cols){ let ok = true; for (let dy = 0; dy < c.h; dy++) for (let dx = 0; dx < c.w; dx++) if (at(c.x + dx, c.y + dy) !== T.FLOOR) ok = false; if (ok) bigPut(rm, doors, 'ipillar', c.x, c.y, opts.where && opts.where.set === 'works' ? 'kx_pier' : 'dx_vastcolumn', 0, 0); VP.cols.forEach((c, i) => { if ((i >> 1) % 2 === i % 2) return; const mx = Math.sign(cx - c.x - 1), my = Math.sign(cy - c.y - 1); tryPut(rm, doors, 'f_brazier_stone', along ? c.x + 1 : c.x + 1 + mx*2, along ? c.y + 1 + my*2 : c.y + 1); }); } else colonnade(rm, doors, 4);
        if (elev) for (let y = N; y < N + Math.max(3, Math.floor(rm.h/4)); y++) for (let x = Wc; x <= E; x++) if (at(x, y) === T.FLOOR && ownCell(rm, x, y)) elev[y*W + x] = 1;
        for (const off of [2, (along ? rm.h : rm.w) - 3]) for (let a = 4; a <= (along ? rm.w : rm.h) - 5; a += VP ? 16 : 8) tryPut(rm, doors, 'f_brazier_stone', along ? Wc + a : Wc + off, along ? N + off : N + a);
        for (const [x, y] of corners) if (r.chance(.5)) tryPut(rm, doors, r.chance(.5) ? 'f_rubble_heap' : 'f_pillar_broken', x, y);
        hang(rm, opts.where && opts.where.set === 'works' ? [['itorch', 2], ['chains', 3]] : [['ibanner', 3], ['itapestry', 2], ['itorch', 1], ['chains', 1]], .35);
        scatter(rm, [['d_crack', 3], ['d_rubble', 2], ['d_bones', 1]], .06); break; }
      case 'throne': {      // the old lord's hall: the throne on a dais at its head, a runner up to it, columns down its length, braziers and the house's banners
        if (elev) for (let y = N; y <= N + 1; y++) for (let x = cx - 2; x <= cx + 2; x++) if (inRoom(rm, x, y) && at(x, y) === T.FLOOR) elev[y*W + x] = 1;
        { const D = GR ? 'dais4' : 'dais3'; let x0 = GR ? cx - 2 : cx - 1; const at0 = [[x0, N], [x0, N + 1], [x0 - 1, N], [x0 + 1, N], [x0 - 1, N + 1], [x0 + 1, N + 1]].find(([x, y]) => bigPut(rm, doors, 'f_throne', x, y, D, 0, 0)); if (at0) x0 = at0[0]; else tryPut(rm, doors, 'f_throne', cx, N) || putAny(rm, doors, 'f_throne', 1);      // the throne on its dais, whole (R1-E)
          tryPut(rm, doors, 'statue', x0 - 1, N, {plinth: true, prot: faceIn(rm, x0 - 1, N)}); tryPut(rm, doors, 'statue', x0 + (GR ? 4 : 3), N, {plinth: true, prot: faceIn(rm, x0 + (GR ? 4 : 3), N)});
          if (GR) [[E - 1, S2 - 1], [Wc, S2 - 1], [cx + 3, cy + 1], [cx - 4, cy + 1], [cx + 3, cy - 1], [cx - 4, cy - 1]].find(([x, y]) => bigPut(rm, doors, 'f_rubble_heap', x, y, 'fallen', 0, rm.w >= rm.h ? 0 : 1))      /* (lying along the hall's vault, its long way) */; }      // a vault rib come down in a corner of the grandest
        tryPut(rm, doors, 'brazier', cx - 3, N + 2); tryPut(rm, doors, 'brazier', cx + 3, N + 2);
        runner(cx, N + 2, cx, S2, false);
        colonnade(rm, doors);
        for (const [x, y] of [[Wc, S2], [E, S2]]) if (r.chance(.6)) tryPut(rm, doors, r.chance(.5) ? 'f_banner_torn' : 'f_rack_rust', x, y);
        hang(rm, [['itapestry', 3], ['ibanner', 3], ['itorch', 2], ['iswords', 1]], .6);
        scatter(rm, [['d_crack', 3], ['d_rubble', 2], ['d_stain', 1]], .08); break; }
      case 'ossuary': {      // the bone-house: the dead stacked in the walls, coffins in rows, the charnel heaps in the corners
        for (let y = N + 2; y <= S2 - 2; y += 3) for (let x = Wc + 2; x <= E - 2; x += 2) if (r.chance(.75)){ const sarc = r.chance(.6), T2 = sarc && tomb(rm, doors, x, y, 6); if (T2 === 'x') x += 2; else if (!T2) tryPut(rm, doors, 'f_coffin', x, y);      /* (no room for a tomb whole: a coffin, never a tomb cut to one cell) */ }      // a chest tomb at a body's length (R1-B)
        for (const [x, y] of corners) if (r.chance(.8)) tryPut(rm, doors, 'f_bonepile', x, y);
        for (let k = 0; k < 2; k++) putAny(rm, doors, 'f_skulls', 1);
        for (let k = 0; k < 3; k++) putAny(rm, doors, 'f_bones', 0);
        for (const [x, y] of [[cx - 1, N], [cx + 1, S2]]) tryPut(rm, doors, 'f_candelabra', x, y);
        hang(rm, [['niche', 5], ['web', 1], ['itorch', 1], ['icross', 1]], .8);
        scatter(rm, [['d_bones', 4], ['d_crack', 2], ['d_stain', 1], ['d_moss', 1]], .26); break; }
      case 'library': {      // the old house's books: cases round the walls and free-standing stacks with aisles, readers' desks
        for (let x = Wc; x <= E; x++) if (r.chance(.85)) tryPut(rm, doors, 'f_bookcase_l', x, N);
        for (let y = N + 1; y <= S2; y++) if (r.chance(.7)) tryPut(rm, doors, 'f_bookcase_r', Wc, y);
        for (let y = N + 3; y <= S2 - 2; y += 3) for (let x = Wc + 2; x <= E - 2; x++) if (Math.abs(x - cx) > 1 && r.chance(.8)) tryPut(rm, doors, 'f_bookcase_l', x, y);
        for (let k = 0; k < 2; k++){ const p = putAny(rm, doors, 'f_desk', 1); if (p) tryPut(rm, doors, 'f_stool', Math.floor(p.x) + 1, Math.floor(p.y)); }
        putAny(rm, doors, 'f_lectern', 1); putAny(rm, doors, 'f_lectern', 1); putAny(rm, doors, 'f_globe', 1); if (r.chance(.6)) putAny(rm, doors, 'f_maptable', 1);
        tryPut(rm, doors, 'f_candelabra', E, S2) || putAny(rm, doors, 'f_candelabra', 0); putAny(rm, doors, 'f_candelabra', 1);
        runner(cx - 1, N + 1, cx, S2, false);
        hang(rm, [['ishelf', 3], ['itorch', 2], ['web', 1]], .5);
        scatter(rm, [['d_papers', 4], ['d_crack', 1]], .18); break; }
      case 'forge': {      // the great forge: hearths at its head, anvils before them, a quench tub, ore and coal, the smiths' racks
        { const fx = [cx - 2, cx - 1, cx - 3, cx, Wc + 1].find(x => bigPut(rm, doors, 'iforge', x, N, 'greatforge', 3, 0)); if (fx == null) tryPut(rm, doors, 'iforge', cx - 1, N) || putAny(rm, doors, 'iforge', 0);
          if (![cx + 2, cx + 3, cx + 1, E - 2].some(x => (fx == null || x >= fx + 3) && bigPut(rm, doors, 'iforge', x, N, 'greatforge', 3, 0))) tryPut(rm, doors, 'iforge', cx + 2, N); }      // the great hearths under their hoods (R1-B)
        for (const x of [cx - 1, cx + 2]) tryPut(rm, doors, 'ianvil', x, N + 3) || putAny(rm, doors, 'ianvil', 1);
        putAny(rm, doors, 'itable0', 1); if (r.chance(.6)) putAny(rm, doors, 'itable1', 1);      // the smiths' benches
        tryPut(rm, doors, 'f_quench', cx + 4, N + 1) || putAny(rm, doors, 'f_quench', 1);
        for (const [x, y] of [[Wc, S2], [E, S2]]) tryPut(rm, doors, 'f_orepile', x, y) || putAny(rm, doors, 'f_orepile', 0);
        tryPut(rm, doors, 'f_kegs', Wc, N) || putAny(rm, doors, 'f_barrels', 0); putAny(rm, doors, 'icrate', 0); putAny(rm, doors, 'f_sacks', 0);
        for (let y = N + 2; y <= S2 - 1; y += 2) if (r.chance(.6)) tryPut(rm, doors, 'f_rack', Wc, y);
        putAny(rm, doors, 'brazier', 1);
        hang(rm, [['chains', 2], ['iswords', 2], ['itorch', 2], ['irack', 1]], .55);
        scatter(rm, [['d_ash', 4], ['d_rubble', 2], ['d_crack', 1]], .2); break; }
      case 'cistern': {      // a flooded cistern: dark water between a walk round the walls and a causeway across, columns standing in it
        const m = 2, cells = [];
        for (let y = N + m; y <= S2 - m; y++) for (let x = Wc + m; x <= E - m; x++) if (Math.abs(x + .5 - rm.cx) > 1.1 && Math.abs(y + .5 - rm.cy) > 1.1) cells.push([x, y]);
        const wet = flood(rm, doors, cells);
        for (const [x, y] of wet) if ((x - Wc) % 3 === 0 && (y - N) % 3 === 0) PL.put('ipillar', x, y, 0, {water: true, why: 'centrepiece'});
        for (const [x, y] of corners) if (r.chance(.7)) tryPut(rm, doors, 'f_brazier_stone', x, y);
        for (const [x, y] of [[Math.floor(rm.cx) - 2, N + 1], [Math.floor(rm.cx) + 2, S2 - 1]]) tryPut(rm, doors, 'statue', x, y, {plinth: true, prot: faceIn(rm, x, y)});      // a figure keeping the water
        putAny(rm, doors, 'f_urn', 0); putAny(rm, doors, 'f_rubble', 0);
        hang(rm, [['niche', 2], ['itorch', 2], ['chains', 1]], .45);
        scatter(rm, [['d_moss', 3], ['d_puddle', 3], ['d_crack', 1]], .2); break; }
      case 'lake': {      // a cavern with a still lake, a shore of stone round it, stalagmites, a skiff drawn up
        const rx = rm.w/2 - 2.4, ry = rm.h/2 - 2.4, cells = [];
        for (let y = N; y <= S2; y++) for (let x = Wc; x <= E; x++){ const ux = (x + .5 - rm.cx)/rx, uy = (y + .5 - rm.cy)/ry, wob = .16*Math.sin(x*1.7 + y*.9 + floor) + .1*Math.cos(y*2.3 - x*.7); if (ux*ux + uy*uy < 1 + wob) cells.push([x, y]); }
        let wet = flood(rm, doors, cells);
        if (!wet.length) wet = flood(rm, doors, cells.filter(([x, y]) => Math.hypot((x + .5 - rm.cx)/rx, (y + .5 - rm.cy)/ry) < .7));
        if (wet.length > 6){ const [bx, by] = wet[Math.floor(wet.length/2)]; PL.put('f_boat', bx, by, 0, {water: true, why: 'centrepiece'}); }
        for (let k = 0; k < 4; k++) putAny(rm, doors, 'f_stalag', 0);
        for (let k = 0; k < 2; k++) putAny(rm, doors, 'f_rubble', 0);
        hang(rm, [['web', 2], ['niche', 1], ['itorch', 1]], .35);
        scatter(rm, [['d_moss', 3], ['d_puddle', 2], ['d_rubble', 1]], .2); break; }
      case 'gallery': {      // a mine's great gallery: rails across it, ore carts, timber props, ore heaps and the miners' stores
        const along = rm.w >= rm.h;
        if (along) runRails(cy, Wc, E, true); else runRails(cx, N, S2, false);
        if (along){ tryPut(rm, doors, 'f_orecart', Wc + 1, cy); tryPut(rm, doors, 'f_orecart', E - 2, cy); } else { tryPut(rm, doors, 'f_orecart', cx, N + 1); tryPut(rm, doors, 'f_orecart', cx, S2 - 2); }
        for (const [x, y] of corners) if (r.chance(.75)) tryPut(rm, doors, r.chance(.5) ? 'f_orepile' : 'f_beam', x, y);
        colonnade(rm, doors, 4);
        for (let k = 0; k < 2; k++) putAny(rm, doors, 'f_stalag', 1);
        putAny(rm, doors, 'f_sacks', 0); putAny(rm, doors, 'icrate', 0); putAny(rm, doors, 'f_barrels', 0); putAny(rm, doors, 'brazier', 1);
        hang(rm, [['itorch', 3], ['chains', 1], ['web', 1]], .45);
        scatter(rm, [['d_rubble', 3], ['d_crack', 2], ['d_ash', 1]], .16); break; }
    }
  }
  const runRails = (fixed, a0, a1, alongX) => { for (let a = a0; a <= a1; a++){ const x = alongX ? a : fixed, y = alongX ? fixed : a; if (at(x, y) === T.FLOOR) decals.push({c: x, r: y, type: alongX ? 'd_rails_u' : 'd_rails_v'}); } };

  for (const rm of rooms){
    const doors = doorsOf(rm);
    for (const [x, y] of doors){ reserved.add(key(x, y)); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if (inRoom(rm, x + dx, y + dy)) reserved.add(key(x + dx, y + dy)); }
    if (stairs && rm.id === exit){ const [sx, sy] = [Math.floor(stairs[0]), Math.floor(stairs[1])]; for (let dy = -1; dy <= SD; dy++) for (let dx = -1; dx <= SW; dx++) reserved.add(key(sx + dx, sy + dy)); }
    const cx = Math.floor(rm.cx), cy = Math.floor(rm.cy), N = rm.y, Wc = rm.x, E = rm.x + rm.w - 1, S2 = rm.y + rm.h - 1;
    if (rm.type === 'entrance') for (let dy = -2; dy <= 1; dy++) for (let dx = -2; dx <= 1; dx++) reserved.add(key(cx + dx, cy + dy));   // where the party arrives
    const corners = [[Wc, N], [E, N], [Wc, S2], [E, S2]];
    if (rm.set) setPiece(rm, doors);      // a grand floor's set piece (iq-m5-126)
    else if (rm.home) homeKit(rm, doors, bigPut, r, opts.where && opts.where.set === 'works' ? opts.where.id === 'lofts' ? 'lofts' : 'works' : null);
    else switch (rm.type){
      case 'entrance':
        tryPut(rm, doors, 'brazier', Wc, N) || putAny(rm, doors, 'brazier', 0);
        putAny(rm, doors, 'f_sacks', 0); putAny(rm, doors, 'f_rubble_heap', 0);
        if (r.chance(.4)) putAny(rm, doors, 'f_dead', 1);
        wall(rm, [['itorch', 3], ['ibanner', 2], ['web', 1]], .3, .3);
        scatter(rm, [['d_crack', 3], ['d_rubble', 2], ['d_stain', 1]], .14); break;
      case 'crypt': {
        const rows = rm.h >= 5 ? [N + 1, S2 - 1] : [N + 1];
        for (const y of rows) for (let x = Wc + 1; x <= E - 1; x += 2) if (r.chance(.85)){ const sarc = r.chance(.65), T2 = sarc && tomb(rm, doors, x, y, 0); if (T2 === 'x') x += 2; else if (!T2) tryPut(rm, doors, 'f_coffin', x, y);      /* (no room for a tomb whole: a coffin, never a tomb cut to one cell) */ }
        for (const [x, y] of corners) if (r.chance(.45)) tryPut(rm, doors, 'f_candelabra', x, y);
        for (let x = Wc; x <= E; x++) if (r.chance(.3)) tryPut(rm, doors, r.chance(.7) ? 'f_urn' : 'f_urn_s', x, N);
        if (r.chance(.3)) putAny(rm, doors, 'f_skulls', 0);
        if (r.chance(.2)) putAny(rm, doors, 'f_dead', 0);
        wall(rm, [['niche', 3], ['web', 2], ['itorch', 1], ['chains', .6]], .45, .4);
        scatter(rm, [['d_bones', 3], ['d_crack', 2], ['d_stain', 1], ['d_rubble', 1], ['d_moss', 1]], .18); break; }
      case 'library':
        for (let x = Wc; x <= E; x++) if (r.chance(.8)) tryPut(rm, doors, 'f_bookcase_l', x, N);
        for (let y = N + 1; y <= S2; y++) if (r.chance(.6)) tryPut(rm, doors, 'f_bookcase_r', Wc, y);
        { const p = tryPut(rm, doors, 'f_desk', cx, cy) || putAny(rm, doors, 'f_desk', 1); if (p) tryPut(rm, doors, 'f_stool', Math.floor(p.x) + 1, Math.floor(p.y)); }
        putAny(rm, doors, 'f_lectern', 1);
        tryPut(rm, doors, 'f_candelabra', E, S2) || putAny(rm, doors, 'f_candelabra', 0);
        decals.push({c: cx, r: cy + 1, type: 'd_rug'});
        wall(rm, [['itorch', 2], ['web', 1]], .25, .25);
        scatter(rm, [['d_papers', 4], ['d_crack', 1]], .16); break;
      case 'armoury':
        for (let x = Wc + 1; x <= E; x += 2) if (r.chance(.75)) tryPut(rm, doors, 'f_rack', x, N);
        for (let y = N + 1; y <= S2; y += 2) if (r.chance(.6)) tryPut(rm, doors, 'istand', Wc, y);
        putAny(rm, doors, 'ianvil', 1); putAny(rm, doors, 'f_barrels', 0); putAny(rm, doors, 'icrate', 0); if (r.chance(.5)) putAny(rm, doors, 'icrate', 0);
        tryPut(rm, doors, 'brazier', E, S2);
        wall(rm, [['iswords', 3], ['ibanner', 2], ['itorch', 2]], .45, .4);
        scatter(rm, [['d_rubble', 2], ['d_crack', 2], ['d_ash', 1]], .12); break;
      case 'guard': {
        for (let x = Wc; x <= E; x += 2) if (r.chance(.7)) tryPut(rm, doors, 'f_bunk', x, N);      // (in a tomb or a roofless ruin the view draws them as coffins or racks: view/world.js BUNK_AS, iq-m5-116)      // (a roofless ruin under the sky keeps no beds out in the rain)
        const t = tryPut(rm, doors, 'f_table', cx, cy) || putAny(rm, doors, 'f_table', 1);
        if (t){ const tx = Math.floor(t.x), ty = Math.floor(t.y); tryPut(rm, doors, 'f_stool', tx + 1, ty); tryPut(rm, doors, 'f_stool', tx, ty + 1); }
        tryPut(rm, doors, r.chance(.5) ? 'f_barrels' : 'f_sacks', E, S2) || putAny(rm, doors, 'f_sacks', 0);
        if (r.chance(.6)) tryPut(rm, doors, 'f_rack', Wc, S2);
        putAny(rm, doors, 'brazier', 1);
        wall(rm, [['ibanner', 2], ['itorch', 3], ['iswords', 1], ['chains', 1]], .4, .35);
        scatter(rm, [['d_straw', 4], ['d_stain', 1], ['d_bones', 1]], .2); break; }
      case 'shrine': {
        /* (DUNGEON_GEN 2, the user: "likewise for any ... flooded areas": the shrine's pool a basin two cells by two, whole
           or not at all, never a lone wet tile; where it cannot be laid, the old two-cell pool; the art pass of 11 Dec) */
        let basin = false;
        if (SD > 1){ const B = [[-1, 1], [0, 1], [-1, 2], [0, 2]].map(([dx, dy]) => [cx + dx, cy + dy]);
          if (B.every(([wx, wy]) => at(wx, wy) === T.FLOOR && !reserved.has(key(wx, wy)) && !occupied.has(key(wx, wy)) && inRoom(rm, wx, wy))){ for (const [wx, wy] of B){ set(wx, wy, T.WATER); occupied.add(key(wx, wy)); }
            if (roomOk(rm, doors)) basin = true; else for (const [wx, wy] of B){ set(wx, wy, T.FLOOR); occupied.delete(key(wx, wy)); } } }
        if (!basin) for (const [dx, dy] of [[-1, 0], [0, 0]]){ const wx = cx + dx, wy = cy + dy + 1; if (at(wx, wy) === T.FLOOR && !reserved.has(key(wx, wy)) && inRoom(rm, wx, wy)){ set(wx, wy, T.WATER); occupied.add(key(wx, wy)); if (!roomOk(rm, doors)){ set(wx, wy, T.FLOOR); occupied.delete(key(wx, wy)); } } }
        if (!basin && SD > 1){ const P2 = [[cx - 1, cy + 1], [cx, cy + 1]]; if (P2.filter(([wx, wy]) => at(wx, wy) === T.WATER).length === 1) for (const [wx, wy] of P2) if (at(wx, wy) === T.WATER){ set(wx, wy, T.FLOOR); occupied.delete(key(wx, wy)); } }      // (and never half of it: a lone wet tile is taken up again)
        const ax = cx; bigPut(rm, doors, 'f_altar', ax - 1, N, 'altar2', (opts.where && (opts.where.set === 'cult' || opts.where.terrain === 'ash')) ? 8 : 0, 0) || tryPut(rm, doors, 'f_altar', ax, N);      // a long altar (R1-B)
        tryPut(rm, doors, 'f_candelabra', ax - 2, N); tryPut(rm, doors, 'f_candelabra', ax + 2, N);
        tryPut(rm, doors, 'statue', Wc, S2) || putAny(rm, doors, 'statue', 0);
        if (at(ax, N + 1) === T.FLOOR) decals.push({c: ax, r: N + 1, type: 'd_circle'});
        // a cluster of candles on the floor before the altar; in a small shrine, where that spot is wall, the nearest floor
        // of the room instead (it takes no cell: it is walked round, never fought over)
        if (!place('candles', cx - 1.5, cy + 2.4)) for (let rr = 1, done = false; rr <= 3 && !done; rr++) for (let dy = -rr; dy <= rr && !done; dy++) for (let dx = -rr; dx <= rr && !done; dx++){
          const x = cx - 2 + dx, y = cy + 2 + dy; if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr || !inRoom(rm, x, y)) continue;
          done = !!PL.put('candles', x, y, 0, {why: 'loose', fx: x + .5, fy: y + .4, noUse: true, test: onStanding}); }
        wall(rm, [['ibanner', 2], ['itorch', 2], ['niche', 1]], .3, .3);
        scatter(rm, [['d_moss', 2], ['d_puddle', 2], ['d_crack', 1]], .12); break; }
      case 'key':
        place('pedestal', cx + .5, cy + .5, {key: true, solid: true}, 'centrepiece');
        if (kStyle === 'trap'){ const sides = r.shuffle([[0, 1], [1, 0], [-1, 0], [0, -1]]); let n = 0;      // spike plates on two of the pedestal's sides (never all four: there is a way in that is clean)
          for (const [dx, dy] of sides){ const x = cx + dx, y = cy + dy; if (n >= KEYGUARD.plates || at(x, y) !== T.FLOOR || occupied.has(key(x, y)) || reserved.has(key(x, y)) || !inRoom(rm, x, y)) continue;
            traps.push({type: 'spikes', x: x + .5, y: y + .5, seen: false, sprung: 0, keyPlate: true}); occupied.add(key(x, y)); n++; } }
        tryPut(rm, doors, 'f_candelabra', cx - 1, cy - 1); tryPut(rm, doors, 'f_candelabra', cx + 1, cy - 1);
        decals.push({c: cx, r: cy + 1, type: 'd_rug'});
        for (let x = Wc; x <= E; x++) if (r.chance(.25)) tryPut(rm, doors, 'f_urn', x, N);
        wall(rm, [['ibanner', 3], ['itorch', 2]], .4, .3); break;
      case 'vault':
        if ((opts.gen || 1) < VCHEST.gen) place('ichest', cx + .5, cy + .5, {chest: true, solid: true}, 'centrepiece');
        { const heap = putAny(rm, doors, 'f_gold', 0) || null, heap2 = putAny(rm, doors, 'f_gold', 0);
          for (let k = 0; k < 2; k++) putAny(rm, doors, 'f_urn_s', 0);
          /* (the chest, the user 23 Dec: "Same total gold": the atlas's rules had refused the middle of the room since 416, so no
             vault held one. It stands by a back wall, on the cell nearest the middle that they take, and one of the two heaps of gold lies in it) */
          const g = heap || heap2; if (g && (opts.gen || 1) >= VCHEST.gen){ const near = [];
            for (let y = N; y <= S2; y++) for (let x = Wc; x <= E; x++) near.push([x, y]);
            const back = q => q[1] === N ? 0 : q[0] === Wc ? 1 : 2;      // (a back wall first, where its lid and its gold face the eye)
            near.sort((p, q) => back(p) - back(q) || Math.hypot(p[0] - cx, p[1] - cy) - Math.hypot(q[0] - cx, q[1] - cy) || p[1] - q[1] || p[0] - q[0]);
            PL.undo(g); if (!near.some(([x, y]) => at(x, y) === T.FLOOR && tryPut(rm, doors, 'ichest', x, y, {chest: true, solid: true, heap: true}))) tryPut(rm, doors, 'f_gold', Math.floor(g.x), Math.floor(g.y)); } }      // (a cupboard of a vault with no wall free for it keeps both heaps)
        wall(rm, [['ibanner', 2], ['itorch', 2]], .4, .4);
        scatter(rm, [['d_coins', 3], ['d_crack', 1]], .3); break;
      case 'stairs':
        putAny(rm, doors, 'f_rubble_heap', 0); putAny(rm, doors, 'f_candelabra', 0);
        if (r.chance(.25)) putAny(rm, doors, 'f_dead', 0);
        wall(rm, [['itorch', 3], ['web', 1], ['chains', 1]], .3, .3);
        scatter(rm, [['d_ash', 2], ['d_crack', 2], ['d_rubble', 1]], .15); break;
      case 'boss':
        for (const [x, y] of corners) tryPut(rm, doors, 'f_candelabra', x, y);
        putAny(rm, doors, 'f_skulls', 0); putAny(rm, doors, 'f_skulls', 0); putAny(rm, doors, 'f_rubble_heap', 0);
        decals.push({c: cx, r: cy, type: 'd_circle'});
        wall(rm, [['chains', 3], ['niche', 2], ['itorch', 2]], .5, .5);
        scatter(rm, [['d_stain', 3], ['d_bones', 3], ['d_crack', 2]], .2); break;
    }
    // pillars in big halls
    if (!rm.set && rm.w >= 7 && rm.h >= 6 && ['armoury', 'guard', 'boss', 'entrance', 'stairs'].includes(rm.type)) for (const [px, py] of [[Wc + 1, N + 1], [E - 1, N + 1], [Wc + 1, S2 - 1], [E - 1, S2 - 1]]) if (r.chance(.6)) tryPut(rm, doors, 'ipillar', px, py);
    // a grand floor's pillared hall: two rows of columns down its length; a tiered hall: its back rows raised (iq-m5-126)
    if (GR && !rm.set && rm.form === 'pillared') colonnade(rm, doors);
    if (elev && !rm.set && rm.form === 'tiered' && rm.type !== 'boss') for (let y = N; y < N + 2; y++) for (let x = Wc; x <= E; x++) if (at(x, y) === T.FLOOR && roomOf[y*W + x] === rm.id) elev[y*W + x] = 1;
  }
  // corridors: a little wear and the odd cobweb
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){
    if (tiles[y*W + x] !== T.FLOOR || roomOf[y*W + x] >= 0) continue;
    if (r.chance(.07)) decals.push({c: x, r: y, type: r.weighted([['d_crack', 3], ['d_moss', 2], ['d_puddle', 1], ['d_bones', 1], ['d_stain', 1]])});
    if (at(x, y - 1) === T.VOID && r.chance(.04) && !deco.some(q => Math.abs(q.c - x) + Math.abs(q.r - (y - 1)) < 4)) deco.push({c: x, r: y - 1, face: 'L', type: r.pick(['web_l', 'chains_l', 'itorch'])});      // spaced from any other piece
  }
  // a grand floor's naves and processional ways (iq-m5-126): torches, banners and tapestries along both walls, and in the
  // broadest columns against the walls every few paces and braziers between them (their own stream: grand floors only)
  if (GR){ const nr = rng(hashSeed(seed, floor, attempt, 'nave'));
    for (const e of edgeList){ if (e.w < 4) continue; const S = new Set(e.cells);
      for (const [face, dx, dy] of [['L', 0, -1], ['R', -1, 0]]){      // the walls the eye sees: their runs, in order
        const slots = e.cells.filter(i => roomOf[i] < 0 && at((i % W) + dx, ((i / W) | 0) + dy) === T.VOID).map(i => [(i % W) + dx, ((i / W) | 0) + dy]).sort((a, b) => face === 'L' ? a[1] - b[1] || a[0] - b[0] : a[0] - b[0] || a[1] - b[1]);
        let run = []; const flush = () => { if (run.length >= 3) PL.wallDeco(run.filter(([x, y]) => !deco.some(q => q.c === x && q.r === y)), face, [['itorch', 3], ['ibanner', 2], ['itapestry', 2], ['chains', 1]], .4, nr); run = []; };
        for (const c of slots){ const l = run[run.length - 1]; if (l && (face === 'L' ? !(c[1] === l[1] && c[0] === l[0] + 1) : !(c[0] === l[0] && c[1] === l[1] + 1))) flush(); run.push(c); } flush(); }
      if (e.w >= 5) for (const i of e.cells){ const x = i % W, y = (i / W) | 0; if (roomOf[i] >= 0 || occupied.has(i)) continue;
        const hz = at(x - 1, y) === T.FLOOR && at(x + 1, y) === T.FLOOR && (at(x, y - 1) === T.VOID || at(x, y + 1) === T.VOID), vt = at(x, y - 1) === T.FLOOR && at(x, y + 1) === T.FLOOR && (at(x - 1, y) === T.VOID || at(x + 1, y) === T.VOID);
        if (!(hz && x % 4 === 0 || vt && y % 4 === 0) || !S.has(i)) continue;
        const kind = (hz ? x : y) % 8 === 0 && nr.chance(.5) ? 'f_brazier_stone' : 'ipillar';
        const p = PL.put(kind, x, y, 0, {why: 'loose'}); if (p && pinches(x, y)) PL.undo(p); } } }
  // traps in corridor cells (never under what stands there)
  const corridor = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (tiles[y*W + x] === T.FLOOR && roomOf[y*W + x] < 0 && !(GR && occ[y*W + x])) corridor.push([x, y]);
  r.shuffle(corridor);
  /* (DUNGEON_GEN 2, the user: "likewise for any floor traps": a trap is laid right across its passage, one plate a cell over
     its width (three at most), so it fills the way and is not a single tile beside an open one; the plates are one trap,
     sim/run.js; the art pass of 11 Dec) */
  const corr = (x, y) => at(x, y) === T.FLOOR && roomOf[y*W + x] < 0 && !(VP && VP.span && x >= VP.span.x - 1 && x <= VP.span.x + VP.span.w && y >= VP.span.y - 1 && y <= VP.span.y + VP.span.h), trapped = new Set();
  if ((opts.gen || 1) >= TRAPS.gen) layTraps();
  else for (let k = 0; k < Math.min(corridor.length, 2 + floor); k++){ const [x, y] = corridor[k];
    if (SD < 2){ traps.push({type: 'spikes', x: x + .5, y: y + .5, seen: false, sprung: 0}); continue; }
    if (trapped.has(key(x, y))) continue;      // (a plate of a trap already laid across this cell)
    const reach = (dx, dy) => { let n = 0; while (n < 6 && corr(x + dx*(n + 1), y + dy*(n + 1))) n++; return n; };
    const across = reach(1, 0) + reach(-1, 0) <= reach(0, 1) + reach(0, -1) ? [1, 0] : [0, 1];      // the narrow way is across the passage
    const cells = [[x, y]]; for (const sg of [1, -1]) for (let n = 1; n <= 2 && cells.length < 3 && corr(x + across[0]*sg*n, y + across[1]*sg*n) && !trapped.has(key(x + across[0]*sg*n, y + across[1]*sg*n)); n++) cells.push([x + across[0]*sg*n, y + across[1]*sg*n]);
    for (const [cx, cy] of cells) trapped.add(key(cx, cy));
    cells.forEach(([cx, cy], j) => traps.push(Object.assign({type: 'spikes', x: cx + .5, y: cy + .5, seen: false, sprung: 0}, cells.length > 1 ? {grp: k, lead: j === 0} : {}))); }
  /* (412, the user, 16-18 Dec: "the trap was on the right of the big room, trap was single cell asset, and the heroes
     purposely walked to it instead of just using the empty space on the left. this is the type of poor illogical dungeon
     design. larger rooms means larger traps?") from version TRAPS.gen a trap is laid where the way must cross it, never as a
     lone plate beside open floor:
     - in a passage only at a choke: its plates run across the whole way, wall to wall (a way wider than TRAPS.wayMax is
       never trapped), a way four wide or more laid two plates deep; never where the passage opens sideways into a room;
     - in a big hall (TRAPS.room) a field across the walking line between its two farthest doorways, as wide as the hall
       less a ledge a cell wide along each wall, two rows deep in the broadest halls (TRAPS.deep): the bigger the room the
       bigger the trap. Seen, the party walks the ledge round it; unseen, the line takes them over it;
     - the same number of traps a floor as before (2 and one more a floor down), some of them in the halls (TRAPS.rooms);
       the plates of one trap are one trap (sim/run.js), drawn as one mechanism (view/trapart.js). Its own random stream, so
       the rest of the floor is laid as it was. */
  function layTraps(){
    const tr = rng(hashSeed(seed, 'traps', floor)), N = 2 + floor; let grp = 0, laid = 0;
    const walkT = (x, y) => { const t = at(x, y); return t === T.FLOOR || t === T.STAIRS || t === T.GATE || t === T.WATER || t === T.SEAL; };
    const put = (cells, extra) => { const g0 = grp++; cells.forEach(([cx, cy], j) => { trapped.add(key(cx, cy));
      traps.push(Object.assign({type: 'spikes', x: cx + .5, y: cy + .5, seen: false, sprung: 0}, cells.length > 1 ? {grp: g0, lead: j === 0, gx: cells[0][0], gy: cells[0][1]} : {}, extra || {})); }); laid++; };
    // the halls: a field across the walking line
    const halls = tr.shuffle(rooms.filter(rm => !rm.set && !VP && TRAPS.kinds.includes(rm.type) && Math.min(rm.w, rm.h) >= TRAPS.room.min && rm.w*rm.h >= TRAPS.room.area));
    for (const rm of halls){ if (laid >= Math.floor(N*TRAPS.rooms)) break; if (!tr.chance(TRAPS.roomP)) continue; const F = hallField(rm); if (F) put(F, {field: true}); }
    // the passages: across a choke, wall to wall
    for (const [x, y] of corridor){ if (laid >= N) break; if (trapped.has(key(x, y))) continue; const C = chokeRow(x, y); if (C) put(C); }
    function chokeRow(x, y){
      const reach = (dx, dy) => { let n = 0; while (n < 8 && corr(x + dx*(n + 1), y + dy*(n + 1))) n++; return n; };
      const across = reach(1, 0) + reach(-1, 0) <= reach(0, 1) + reach(0, -1) ? [1, 0] : [0, 1], along = [across[1], across[0]];
      const row = (ox, oy) => { if (!corr(ox, oy)) return null; const out = [[ox, oy]];
        for (const sg of [1, -1]){ let n = 1; while (corr(ox + across[0]*sg*n, oy + across[1]*sg*n)){ out.push([ox + across[0]*sg*n, oy + across[1]*sg*n]); if (out.length > TRAPS.wayMax) return null; n++; }
          if (walkT(ox + across[0]*sg*n, oy + across[1]*sg*n)) return null; }      // (it must end on the wall each side: no way past beside it)
        return out.some(([a, b]) => trapped.has(key(a, b)) || (GR && occ[b*W + a])) ? null : out.sort((p, q) => (p[0] - q[0]) + (p[1] - q[1])); };
      const A = row(x, y); if (!A) return null;
      if (A.length < 4) return A;
      for (const sg of [1, -1]){ const B = row(x + along[0]*sg, y + along[1]*sg); if (B && B.length === A.length) return A.concat(B); }      // (a broad way: two plates deep)
      return A; }
    function hallField(rm){
      const own = (x, y) => inRoom(rm, x, y) && roomOf[y*W + x] === rm.id && at(x, y) === T.FLOOR && !solid.has(key(x, y));
      // its doorways, gathered into openings, and the two farthest apart
      const D = doorsOf(rm), ops = [];
      for (const [x, y] of D){ const o = ops.find(O => O.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) <= 1)); if (o) o.push([x, y]); else ops.push([[x, y]]); }
      if (ops.length < 2) return null;
      const mid = O => O[O.length >> 1]; let best = null;
      for (let i = 0; i < ops.length; i++) for (let j = i + 1; j < ops.length; j++){ const a = mid(ops[i]), b = mid(ops[j]), dd = Math.hypot(a[0] - b[0], a[1] - b[1]); if (!best || dd > best[2]) best = [a, b, dd]; }
      // the walking line between them, over the hall's own floor
      const [a, b] = best, came = new Map([[key(a[0], a[1]), -1]]); let q = [a], hit = false;
      while (q.length && !hit){ const nq = []; for (const [x, y] of q) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (came.has(k) || !own(nx, ny)) continue; came.set(k, key(x, y)); if (nx === b[0] && ny === b[1]){ hit = true; break; } nq.push([nx, ny]); } q = nq; }
      if (!hit) return null;
      const line = []; for (let k = key(b[0], b[1]); k !== -1; k = came.get(k)) line.push([k % W, (k/W) | 0]);
      if (line.length < 6) return null;
      const m = line.length >> 1, [mx, my] = line[m], dx = line[m + 1][0] - line[m - 1][0], dy = line[m + 1][1] - line[m - 1][1];
      const across = Math.abs(dx) >= Math.abs(dy) ? [0, 1] : [1, 0], along = [across[1], across[0]];
      // the row across, as wide as the hall less a ledge along each wall (or a piece standing there)
      const rowAt = (ox, oy) => { if (!own(ox, oy)) return []; const out = [[ox, oy]];
        for (const sg of [1, -1]){ let n = 1; while (own(ox + across[0]*sg*n, oy + across[1]*sg*n)){ out.push([ox + across[0]*sg*n, oy + across[1]*sg*n]); n++; } }
        out.sort((p, q2) => (p[0] - q2[0]) + (p[1] - q2[1])); return out.length >= 5 ? out.slice(1, -1) : out; };
      const R0 = rowAt(mx, my); if (R0.length < 3) return null;
      let cells = R0; const wide = R0.length + 2 >= TRAPS.deep;
      if (wide){ const R1 = rowAt(mx + along[0], my + along[1]); if (R1.length >= 3) cells = R0.concat(R1); }
      cells = cells.filter(([x, y]) => !occupied.has(key(x, y)) && !reserved.has(key(x, y)) && !trapped.has(key(x, y)));
      if (cells.length < 3) return null;
      const lead = cells.findIndex(([x, y]) => x === mx && y === my); if (lead > 0) cells.unshift(cells.splice(lead, 1)[0]);
      for (const [x, y] of cells) occupied.add(key(x, y));
      return cells; }
  }
  const freeCell = (rm, m) => anyCell(rm, m);
  // enemies by difficulty budget
  const grade = opts.grade || 1;
  for (const rm of rooms){
    if (rm.type === 'entrance' || rm.type === 'vault') continue;
    let budget = rm.type === 'boss' ? 0 : rm.type === 'stairs' ? 0 : rm.type === 'guard' ? 6 : rm.type === 'crypt' ? 5 : rm.type === 'key' && kStyle ? KEYGUARD.budget : 3;
    budget += floor * 1.5;
    budget *= rm.mass || 1;      /* (the Unending's round hall holds what a floor's rooms would, towerRooms) */
    if (WD.north) budget *= NORTH.more[Math.min(10, Math.max(4, grade))] || 1;      // (more of them in the north's halls, each lighter: NORTH)
    if (opts.red && !opts.crowd && opts.red.grand0) budget *= RED_MORE;      // (a Red Rift's rooms crowded: sim/redrift.js RED.more; an ordinary place's rift is already laid large, which about doubles its foes, and other parties along bring their own crowd)
    if (DP) budget *= deepMore(opts)*(full ? 1 : LARGE.more[LG]);      // (more of them in a deeper dungeon's rooms: DEEP)
    while (budget > 0){
      const kind = r.weighted([['skel', 4], ['skel_archer', 2], ['skel_elite', floor > 0 ? 1 + floor : .4]]);
      const cost = kind === 'skel_elite' ? 4 : kind === 'skel_archer' ? 2 : 1.5;
      const p = freeCell(rm, 0); if (!p) break;
      occupied.add(key(p[0], p[1]));
      foes.push({kind, x: p[0] + .5, y: p[1] + .5, room: rm.id, elite: kind === 'skel_elite'});
      budget -= cost;
    }
    // the key's keeper: a named elite of the floor at the pedestal's side, kept at its post (sim/keyguard.js)
    if (rm.type === 'key' && kStyle){ let p = null; for (let rr = 1; rr <= 3 && !p; rr++) for (let dy = -rr; dy <= rr && !p; dy++) for (let dx = -rr; dx <= rr; dx++){ const x = Math.floor(rm.cx) + dx, y = Math.floor(rm.cy) + dy;
        if (Math.max(Math.abs(dx), Math.abs(dy)) === rr && inRoom(rm, x, y) && at(x, y) === T.FLOOR && !occupied.has(key(x, y)) && !reserved.has(key(x, y))){ p = [x, y]; break; } }
      if (!p) p = anyCell(rm, 0);
      /* (a chamber too crowded for a random cell, its dressing's spots held: the nearest free floor cell to its centre, held or
         not; failing that the guard nearest the pedestal takes up the post. Never a key without its keeper; no draw taken, so a
         floor that found a cell above is laid exactly as before) */
      if (!p){ const cx = Math.floor(rm.cx), cy = Math.floor(rm.cy); let bd = 1e9;
        for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const dd = Math.abs(x - cx) + Math.abs(y - cy); if (dd && dd < bd && inRoom(rm, x, y) && at(x, y) === T.FLOOR && !occupied.has(key(x, y))){ bd = dd; p = [x, y]; } } }
      const kt = keeperTitle(opts.where);
      if (p){ occupied.add(key(p[0], p[1])); foes.push({kind: 'skel_elite', x: p[0] + .5, y: p[1] + .5, room: rm.id, elite: true, keeper: kt}); }
      else { let best = null, bd = 1e9; for (const q of foes) if (q.room === rm.id && !q.lt && !q.boss){ const dd = Math.hypot(q.x - rm.cx, q.y - rm.cy); if (dd < bd){ bd = dd; best = q; } }
        if (best) Object.assign(best, {kind: 'skel_elite', elite: true, keeper: kt}); } }
    // a lieutenant holds the way down on every floor above the last
    if (rm.type === 'stairs' && !lastFloor){ let p = anyCell(rm, 1) || anyCell(rm, 0);
      if (!p) for (let y = rm.y; y < rm.y + rm.h && !p; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (at(x, y) === T.FLOOR && !occupied.has(key(x, y))){ p = [x, y]; break; }
      if (p){ occupied.add(key(p[0], p[1])); foes.push({kind: (opts.lts && opts.lts[floor]) || (floor === 0 ? 'gravecaller' : 'sentinel'), x: p[0] + .5, y: p[1] + .5, room: rm.id, lt: true}); }
      for (let k = 0; k < (SD > 1 ? 2 : 1); k++){ const q = anyCell(rm, 0); if (q){ occupied.add(key(q[0], q[1])); foes.push({kind: 'skel', x: q[0] + .5, y: q[1] + .5, room: rm.id}); } }
      if (opts.red || opts.where && opts.where.wits >= 3){ let q = anyCell(rm, 1) || anyCell(rm, 0), lk = (opts.lts && opts.lts[floor]) === 'gravecaller' ? 'sentinel' : 'gravecaller';      // a Red Rift: a second lieutenant at the way down, the rift's own (sim/redrift.js)
        if (!q) for (let y = rm.y; y < rm.y + rm.h && !q; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (at(x, y) === T.FLOOR && !occupied.has(key(x, y))){ q = [x, y]; break; }
        if (q){ occupied.add(key(q[0], q[1])); foes.push({kind: lk, x: q[0] + .5, y: q[1] + .5, room: rm.id, lt: true, redLt: true}); } } }      // (two at its side in the grown room, DUNGEON_GEN 2, the user: "fill it with more monsters if necessary")
    if (rm.type === 'boss'){
      foes.push({kind: opts.final || 'boss', x: rm.cx, y: rm.cy, room: rm.id, boss: true});
      for (const [dx, dy] of [[-2, 1], [2, 1], [0, 2.5]]) foes.push({kind: 'skel', x: rm.cx + dx, y: rm.cy + dy, room: rm.id});
      if (opts.red) for (const [dx, dy, lk] of [[-3, -.5, 'gravecaller'], [3, -.5, 'sentinel']]){ const x = Math.floor(rm.cx + dx), y = Math.floor(rm.cy + dy);      // a Red Rift: two of the rift's lieutenants at the master's side
        const q = at(x, y) === T.FLOOR && !occupied.has(key(x, y)) ? [x, y] : anyCell(rm, 0); if (q){ occupied.add(key(q[0], q[1])); foes.push({kind: lk, x: q[0] + .5, y: q[1] + .5, room: rm.id, lt: true, redLt: true}); } }
    }
  }
  // hidden caches: a loose flagstone under a wall niche, found only by a hero who spots it (a perception check)
  const niches = r.shuffle(deco.filter(dc => dc.type.startsWith('niche')));
  let caches = 0;
  for (const dc of niches){ if (caches >= 1 + Math.min(2, floor)) break;
    const [c, rr] = dc.face === 'L' ? [dc.c, dc.r + 1] : [dc.c + 1, dc.r];
    if (at(c, rr) !== T.FLOOR || occupied.has(key(c, rr)) || reserved.has(key(c, rr))) continue;
    if (PL.put('gone', c, rr, 0, {extra: {hidden: true, cache: true}})) caches++; }
  // a wandering elite in a corridor on deeper floors
  if (floor > 0 && corridor.length > 10){ const [x, y] = corridor[corridor.length - 1]; foes.push({kind: 'skel_elite', x: x + .5, y: y + .5, room: -1, elite: true}); }

  const done = () => VP ? vastMarks(done0(), VP) : done0(), done0 = () => { const block = new Uint8Array(W*H); joinCases();
    for (const p of props) if (p.solid) block[Math.floor(p.y)*W + Math.floor(p.x)] = 1;
    props.forEach((p, i) => p.id = i);
    return Object.assign({ seed, floor, W, H, tiles, roomOf, block, rooms, entrance, exit, vault, gates, stairs, props, deco, decals, traps, foes, loot, lastFloor, edges: VP ? null : edgeList, ...(SD > 1 && stairs ? {stairsD: SD} : {}),
      start: [rooms[entrance].cx, rooms[entrance].cy] }, GR ? {grand: GR, elev, widths: WD, stairsW: SW} : WD.way > 2 ? {widths: WD} : {}); };
  /* bookcases standing in a line laid as long cases of 4, 3 and 2 (R1-B, U9): each case's cells stay as they were, solid and
     searched where they were; the first carries the long case (p.big), the rest are drawn under it (p.part) */
  function joinCases(){ const at2 = new Map(); for (const p of props){ if (p.cased){ delete p.big; delete p.part; delete p.cased; } if (/^f_bookcase_[lr]$/.test(p.type) && !p.part) at2.set(key(Math.floor(p.x), Math.floor(p.y)), p); }
    for (const [dx, dy, t] of [[1, 0, 'f_bookcase_l'], [0, 1, 'f_bookcase_r']]) for (const p of at2.values()){ if (p.type !== t || p.cased) continue; const x = Math.floor(p.x), y = Math.floor(p.y), pv = at2.get(key(x - dx, y - dy)); if (pv && pv.type === t && !pv.cased) continue;
      const run = [p]; for (;;){ const q = at2.get(key(x + dx*run.length, y + dy*run.length)); if (!q || q.type !== t || q.cased) break; run.push(q); } if (run.length < 2) continue;
      for (let i = 0; i < run.length;){ const n = run.length - i === 5 ? 3 : Math.min(4, run.length - i); if (n < 2) break; const id = 'bookcase' + n, x0 = Math.floor(run[i].x), y0 = Math.floor(run[i].y), shut = dx ? !isOpen(x0, y0 + 1) : !isOpen(x0 + 1, y0), rot = rotTo(id, dx ? 'x' : 'y', dx ? (shut ? 2 : 0) : (shut ? 3 : 1));      /* (its front away from a wall: a stack's last row by the far wall turns to the room) */
        Object.assign(run[i], {big: id, bv: faced(0, rot), bw: dx ? n : 1, bh: dx ? 1 : n, cased: true}); for (let k = 1; k < n; k++) Object.assign(run[i + k], {part: [Math.floor(run[i].x), Math.floor(run[i].y)], cased: true}); i += n; } } }
  /* ---------------- dressing: bones, webs, a broken column, a cage, candles heaped on a drum... laid last, from its own
     random stream, so the layout, the foes, the traps and the loot are exactly what they were without it. Solid pieces
     stand only against a back wall, clear of doors, foes and other furniture, and only where the room stays walkable;
     if the floor would no longer pass the connection check, it goes back to how it was. */
  const bare = done();
  if (!DRESS.on || !connected(bare)){ keepLedger('dungeon', seed + '/' + floor, PL, bare); return bare; }
  const n0 = props.length, L0 = PL.ledger.length, dr = rng(hashSeed(seed, floor, attempt, 'dress'));
  const foeAt = new Set(foes.map(f => key(Math.floor(f.x), Math.floor(f.y)))), propAt = new Set(props.filter(p => p.search || p.key || p.chest || p.light).map(p => key(Math.floor(p.x), Math.floor(p.y))));      // keep clear of what is searched, and of other lights
  const lights = props.filter(p => p.light).map(p => [p.x, p.y]);
  const freeAt = (rm, x, y) => inRoom(rm, x, y) && at(x, y) === T.FLOOR && !occupied.has(key(x, y)) && !reserved.has(key(x, y)) && !foeAt.has(key(x, y));
  const crowded = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (propAt.has(key(x + dx, y + dy)) || foeAt.has(key(x + dx, y + dy))) return true; return false; };
  for (const rm of rooms){ if (DRESS.skip && DRESS.skip(rm)) continue;
    const pool = (DRESS_BY[opts.where && opts.where.set === 'works' && rm.home ? 'works' : rm.type] || DRESS_BY.hall).slice(), most = 1 + Math.floor(rm.w*rm.h/22), want = dr.int(Math.max(0, most - 1), most), doors = doorsOf(rm);
    for (let k = 0; k < want && pool.length; k++){
      const type = dr.weighted(pool); pool.splice(pool.findIndex(([t]) => t === type), 1);
      const spec = furn(type), cells = [];
      for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){
        if (!freeAt(rm, x, y) || crowded(x, y)) continue;
        const backN = at(x, y - 1) === T.VOID, backW = at(x - 1, y) === T.VOID;
        if (type === 'f_web'){ if (backN && backW) cells.push([x, y]); continue; }          // a web hangs in a back corner
        // solid pieces stand only in a room's corners (dead space nobody fights through; along a wall they cost the party
        // fights, tools/gradetest.mjs), webs in its back corners
        const vN = backN, vS = at(x, y + 1) === T.VOID, vW = backW, vE = at(x + 1, y) === T.VOID;
        if (spec.solid && !((vN || vS) && (vW || vE))) continue;
        if (spec.light && lights.some(([lx, ly]) => Math.hypot(lx - x - .5, ly - y - .5) < 4)) continue;
        cells.push([x, y]); }
      for (const [x, y] of dr.shuffle(cells).slice(0, 6)){
        const p = PL.put(type, x, y, 0, {why: 'dressing'}); if (!p) continue;
        if (p.solid && (!roomOk(rm, doors) || pinches(x, y))){ PL.undo(p); continue; }
        propAt.add(key(x, y)); if (p.light) lights.push([p.x, p.y]); break; } } }
  if (props.length === n0){ keepLedger('dungeon', seed + '/' + floor, PL, bare); return bare; }
  const dressed = done();
  if (connected(dressed)){ keepLedger('dungeon', seed + '/' + floor, PL, dressed); return dressed; }
  props.length = n0; PL.ledger.length = L0; const back = done(); keepLedger('dungeon', seed + '/' + floor, PL, back); return back;
}

/* walkable for pathing; gates are walls until opened */
export { connected };
export function walkable(d, x, y){ const t = d.tiles[y*d.W + x]; return t === T.FLOOR || t === T.STAIRS; }
/* a home in the Crucible's tenements furnished by what it is (sim/vast.js HOMES): what stands along its two back walls,
   turned into the room, and what makes its aisles, each piece with a number of its own so no two are drawn alike */
const HOME_KIT = {
  /* a floor of the foundry: ladles, sand beds and castings in rows with ways between them */
  works: [['tools', 'chains', 'patterns', 'quench', 'ingots', 'scales', 'gear'], ['sand', 'ladle', 'anvil', 'sand', 'ingots', 'ladle', 'scrap', 'sand', 'gear']],
  /* the lofts over it: shelf on shelf of wooden shapes, aisle after aisle */
  lofts: [['rack', 'rack', 'rack', 'patterns', 'rack', 'rack', 'tools'], ['rack', 'patterns', 'rack', 'rack', 'sand', 'rack']],
  toolstore: [['tools', 'anvil', 'tools', 'chains', 'tools'], ['anvil', 'scrap', 'ingots']],
  chainlocker: [['chains', 'chains', 'tools', 'chains'], ['chains', 'gear', 'ladle']],
  sandfloor: [['patterns', 'tools', 'ladle', 'quench'], ['sand', 'ladle', 'sand', 'ingots']],
  coreroom: [['patterns', 'ingots', 'patterns', 'tools'], ['sand', 'patterns', 'ingots']],
  weighhouse: [['scales', 'rent', 'ingots', 'scales'], ['ingots', 'scales', 'ingots']],
  mess: [['range', 'tools', 'coal', 'clogs', 'shift'], ['mess', 'mess', 'mess']],
  patternroom: [['patterns', 'patterns', 'tools', 'patterns'], ['patterns', 'gear', 'patterns']],
  scrapyard: [['scrap', 'coal', 'scrap', 'ingots'], ['scrap', 'gear', 'scrap', 'ladle']],
  quenchroom: [['quench', 'tools', 'quench', 'ingots'], ['quench', 'ingots', 'anvil']],
  smithy: [['range', 'tools', 'quench', 'coal', 'tools'], ['anvil', 'quench', 'anvil', 'ingots']],
  castings: [['ingots', 'ingots', 'scales', 'ingots'], ['ingots', 'ladle', 'ingots']],
  wheelpit: [['gear', 'chains', 'gear', 'tools'], ['gear', 'scrap', 'gear']],
  kitchen: [['range', 'laid', 'tub', 'bunks', 'mangle', 'landshrine'], ['laid', 'washline', 'laid', 'pram']],
  bunks: [['bunks', 'bunks', 'bunks', 'landshrine', 'bunks'], ['bunks', 'bunks', 'laid', 'bunks', 'toys']],
  washhouse: [['range', 'pump', 'mangle', 'tub', 'mangle', 'coal'], ['washline', 'tub', 'washline', 'tub', 'washline']],
  school: [['school', 'range', 'toys', 'school', 'letters'], ['laid', 'laid', 'laid', 'laid']],
  cobbler: [['cobbler', 'range', 'bunks', 'cobbler'], ['cobbler', 'laid', 'rent']],
  pawn: [['pawn', 'pawn', 'pawn', 'pawn'], ['pawn', 'rent', 'pram', 'mangle']],
  sickroom: [['sick', 'range', 'sick', 'landshrine', 'sick'], ['sick', 'sick', 'tub', 'sick']],
  shrine: [['landshrine', 'garden', 'landshrine', 'laid', 'landshrine'], ['wake', 'laid', 'garden']],
  coal: [['coal', 'coal', 'tub', 'coal', 'pump'], ['coal', 'pram', 'coal']],
  pigeons: [['pigeons', 'pigeons', 'coal', 'pigeons'], ['pigeons', 'washline', 'garden']],
  rent: [['rent', 'letters', 'letters', 'pawn'], ['rent', 'laid', 'rent']],
  wake: [['range', 'landshrine', 'laid', 'bunks'], ['wake', 'laid', 'garden']],
  garden: [['garden', 'pump', 'garden', 'garden'], ['garden', 'garden', 'tub', 'garden']],
  barber: [['barber', 'range', 'barber', 'letters', 'tub'], ['barber', 'barber', 'laid']],
  toys: [['toys', 'range', 'bunks', 'toys', 'cobbler'], ['toys', 'laid', 'pram', 'toys']],
  letters: [['letters', 'letters', 'letters', 'letters'], ['rent', 'pram', 'laid']]};
function homeKit(rm, doors, bigPut, r, works){ const K = HOME_KIT[works && rm.home === 'landing' ? works : rm.home]; if (!K) return; let n = 64 + (rm.id % 29)*32;      /* (a landing is dressed by the view: view/dundress.js) */
  const near = (x, y) => doors.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 3), set = (id, x, y, rot) => !near(x, y) && bigPut(rm, doors, 'ipillar', x, y, 'kx_' + id, n++, rot);
  const L = K[0].concat(K[0]); let k = 0; for (let x = rm.x + 1; x < rm.x + rm.w - 1 && k < L.length; x++) if (set(L[k], x, rm.y, 0)){ k++; x += 2; }
  for (let y = rm.y + 3; y < rm.y + rm.h - 1 && k < L.length; y++) if (set(L[k], rm.x, y, 1)){ k++; y += 2; }
  const M = K[1]; let m = 0; for (let y = rm.y + 4; y < rm.y + rm.h - 2; y += 3) for (let x = rm.x + 3 + (y & 1); x < rm.x + rm.w - 3; x += 4) if (set(M[m % M.length], x, y, (m & 3) === 3 ? 1 : 0)) m++; }
