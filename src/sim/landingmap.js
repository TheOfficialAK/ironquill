/* The tower's landings (iq-m5-450; sim/scene.js buildArea hands the map 'landing' here): every scene of a climb between two
   floors plays on the stair itself, not on a mountainside. A small round hall in the band's own stone (view/towerring.js draws
   its curved wall and the gaps in it), the stair coming up into it on the near left and going on up on the near right:
     a turn of the stair   after a floor or on the way to the next: the hall bare but for what lies about;
     a Keepers' landing    after every fifth floor: a fire, bedrolls, the rope lift's hatch and the Keeper's own place, one of
                           five a way (LAYOUTS), never the same twice running, with a Keeper of its own (keeperAt).
   All of it from the season's seed: nothing is saved, and a landing reads the same every time it is come to. The walks are
   as long as the old mountain scene's, so a landing takes as long as it did. Seeded and deterministic. */
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { lightSpec, lightOf, faced } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';

export const LANDING = {R: 7, C: 11, stair: 12, max: 14};      // the hall's radius and middle, the stair's flight in cells, the most people on one
/* what each Keeper keeps there: [piece, east, south, way] in cells from the hall's middle; way: the way it faces (0 south, 1 east,
   2 north, 3 west), for what is lain on its quarter turns. Each Keeper's own things stand together along the far wall with
   their backs to it, in the light of its gaps (the user, 27 Dec: "the furniture in the tower looks misplaced.. beds??").
   at: where the Keeper is, does: the pose the view gives them until somebody comes (view/landing.js), to: the piece they are
   at; seat: what is drawn up to that landing's fire */
export const LAYOUTS = {
  gallery: {at: [-3, -4], does: 'look', to: [-4, -5], seat: 'stonebench', put: [['hx_telescope', -4, -5, 0], ['telescope', -2, -7], ['choirlectern', -5, -4, 1], ['candlestand', -6, -3]]},
  chapel: {at: [-2, -5], does: 'pray', to: [-2, -7], seat: 'pew', put: [['shrine', -2, -7, 0], ['candlestand', -3, -6], ['candlestand', -1, -7], ['choirlectern', -4, -6, 0], ['ux_ashurn', -5, -5]]},
  workshop: {at: [-3, -5], does: 'mend', to: [-3, -6], seat: 'trestlebench', put: [['workbench2', -4, -6, 0], ['toolrack', -2, -7, 0], ['anvil', -5, -4], ['barrelstack', -5, -5], ['ropecoil', -6, -3]]},
  garden: {at: [-3, -5], does: 'scatter', to: [-3, -6], seat: 'logseat', put: [['gardenbed', -4, -6, 0], ['gardenbed', -6, -4, 1], ['trellis', -5, -5], ['trellis', -2, -7], ['loghive', -1, -7, 0], ['rainbarrel', -6, -2]]},
  watch: {at: [-2, -5], does: 'leanon', to: [-3, -5], seat: 'trestlebench', put: [['wartable', -4, -5, 0], ['hx_lanternshelf', -4, -6, 0], ['weaponrack', -2, -7, 0], ['cx_spearstook', -6, -4], ['cx_shieldstake', -6, -3, 1]]},
  pump: {at: [-4, -4], does: 'pump', to: [-5, -5], seat: 'stonebench', put: [['pump', -5, -5, 0], ['trough', -6, -4, 1], ['rainbarrel', -4, -6], ['barrelstack', -3, -6], ['toolrack', -2, -7, 0], ['ropecoil', -6, -2]]},
  ossuary: {at: [-3, -5], does: 'brush', to: [-3, -6], seat: 'pew', put: [['boneshelf', -4, -6, 0], ['boneshelf', -3, -6, 0], ['boneshelf', -2, -7, 0], ['ux_ashurn', -5, -5], ['shrine', -6, -4, 1], ['candlestand', -6, -3]]},
  lamps: {at: [-5, -3], does: 'wipe', to: [-6, -3], seat: 'trestlebench', put: [['workbench2', -6, -4, 1], ['hx_lanternshelf', -4, -6, 0], ['oillamp', -5, -5, 0], ['barrelstack', -2, -7], ['crate', -6, -2]]},
  boats: {at: [-1, -5], does: 'mend', to: [-1, -6], seat: 'logseat', put: [['netrack', -1, -6, 0], ['creels', 1, -6], ['mooring', -2, -5], ['mooring', -4, -2], ['ropecoil', -5, -1]], water: [-7, -7, -3, -3], boat: ['skiff', -5, -5]}};
const WAY_LAY = {spire: ['gallery', 'chapel', 'workshop', 'garden', 'watch'], roots: ['pump', 'ossuary', 'lamps', 'boats', 'workshop']};
/* and at every one of them: the fire in the middle with two seats drawn up to it and the climbers' bedrolls laid out feet to it,
   their packs beside them; the stores by the lift that brought them up; water by the stair on; and the
   Keeper's own corner by the wall: a straw bed on the floor and a locker (never a made bed: nobody carries one up a stair) */
const COMMON = [['firepit', -1, -1], ['SEAT', -2, -3, 0], ['SEAT', -3, -2, 1], ['bedroll', 1, -1, 2], ['cx_bedrolls', 0, -4, 1], ['cx_campkit', 3, -1, 0], ['cx_campkit', 1, -4, 0],
  ['cratestack', -6, 1], ['sacks', -5, 4], ['crate', -4, 4], ['cx_waterbutt', 5, -4], ['STRAW', 2, -6, 2], ['locker', 2, -7, 0]];
/* a turn of the stair: a bench against the far wall with a fire basket before it, and what was set down beside them */
const TURN = ['cratestack', 'ropecoil', 'barrelstack', 'ux_ashurn', 'sacks', 'cx_bedrolls'], TURN_AT = [[[-1, -6, 0], [0, -4], [-3, -6], [-4, -6]], [[-6, -1, 1], [-4, 0], [-6, -3], [-6, -4]], [[2, -6, 0], [2, -4], [0, -7], [-1, -7]]];
export const HATCH = [-6, 2, 2, 2];      // the rope lift's: under it the shaft (the spire), over it the dark it is drawn up into (the roots)
/* the k-th landing's layout: each five in an order of their own, never the last one's again */
const layAt = (way, k, sn) => { const L = WAY_LAY[way] || WAY_LAY.spire, five = b => rng(hashSeed('landing', way, sn ?? 0, b) >>> 0).shuffle(L.slice()), b = Math.floor((k - 1)/5), O = five(b); if (b > 0 && five(b - 1)[4] === O[0]) O.push(O.shift()); return O[(k - 1) % 5]; };
const NAMES = ['Aldith', 'Bertram', 'Cuthwin', 'Dorrit', 'Edony', 'Fulk', 'Gunnora', 'Hob', 'Isolde', 'Jory', 'Kester', 'Lettice', 'Merrick', 'Nan', 'Osbert', 'Pernel', 'Quill', 'Rohese', 'Sabin', 'Tibb', 'Ursel', 'Wystan', 'Ysmay', 'Zeal'];
const LOOKS = {chapel: ['tf_priest', 'tf_nun'], workshop: ['tf_smith', 'tf_docker'], garden: ['tf_farmer', 'tf_woman_c'], watch: ['tf_guard'], pump: ['tf_miner', 'tf_docker'], ossuary: ['tf_nun', 'tf_elder'], lamps: ['tf_lamplighter'], gallery: ['tf_scholar', 'tf_elder'], boats: ['tf_docker', 'tf_man_c']};
/* the landing after floor n: {layout, keeper: {name, look, does}} */
export function landingAt(way, n, sn){ const k = Math.max(1, Math.round(n/5)), layout = layAt(way, k, sn), r = rng(hashSeed('keeper', way, sn ?? 0, k) >>> 0), A = LOOKS[layout];
  const N = rng(hashSeed('keepers', way, sn ?? 0) >>> 0).shuffle(NAMES.slice());      // (nobody met twice in a hundred and twenty floors)
  return {layout, keeper: {name: 'Keeper ' + N[(k - 1) % N.length], look: A[Math.floor(r()*A.length)], does: LAYOUTS[layout].does}}; }

export function buildLanding(seed, land){
  const w = (land && land.tower) || {way: 'spire', n: 5, band: null}, lay = LAYOUTS[land && land.layout] || null, R = LANDING.R, C = LANDING.C, W = C + R + LANDING.stair + 5, H = W, r = rng(hashSeed('landing', seed, w.n) >>> 0);
  const tiles = new Uint8Array(W*H).fill(T.VOID), block = new Uint8Array(W*H), used = new Uint8Array(W*H).fill(1), road = new Uint8Array(W*H), sky = new Uint8Array(W*H), roomOf = new Int16Array(W*H).fill(-1), props = [], decals = [], objs = [];
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x, floor = (x, y, id) => { const i = at(x, y); if (i < 0 || tiles[i] === T.FLOOR) return; tiles[i] = T.FLOOR; used[i] = 0; roomOf[i] = id; };
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (Math.hypot(x, y) <= R + .3) floor(C + x, C + y, 0);
  // the stair: a flight two cells wide in from the near left (south), another on from the near right (east), each with its turn
  const end = C + R + LANDING.stair, rooms = [{id: 0, x: C - R, y: C - R, w: 2*R + 1, h: 2*R + 1, cx: C + .5, cy: C + .5, type: 'hall', links: [1, 2], shape: 'great', round: R, mass: 1},
    {id: 1, x: C, y: end - 1, w: 2, h: 3, cx: C + 1, cy: end + .5, type: 'hall', links: [0], shape: 'cell'}, {id: 2, x: end - 1, y: C, w: 3, h: 2, cx: end + .5, cy: C + 1, type: 'hall', links: [0], shape: 'cell'}];
  for (let t = C + R - 1; t <= end + 1; t++) for (const o of [0, 1]){ floor(C + o, t, 1); floor(t, C + o, 2); }
  const spots = {start: [C + 1, end + .5], end: [end + .5, C + 1], mid: [C + 2.4, C + 2.4], north: [C + 1.5, C - 2.5], south: [C + 3.5, C + 1.5]};
  const S = lay ? lay.at : [-1, -2]; spots.set = [C + S[0] + .5, C + S[1] + .5]; spots.camp = spots.mid;
  const PL = placer({W, H, tiles, used, block, props, objs, road, view: 'scene'}), keep = []; for (const p of [spots.set, spots.mid, spots.north]) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (p === spots.mid || !x && !y) keep.push([Math.floor(p[0]) + x, Math.floor(p[1]) + y]);
  if (lay && lay.water){ const [x0, y0, x1, y1] = lay.water; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const i = at(C + x, C + y); if (i >= 0 && tiles[i] === T.FLOOR && x + y < -7 + (r() < .4 ? 1 : 0)){ tiles[i] = T.WATER; used[i] = 1; } } }
  PL.reserve(keep, 'set'); let hatch = null;
  if (lay){ hatch = {x: C + HATCH[0], y: C + HATCH[1], w: HATCH[2], h: HATCH[3]}; for (let y = 0; y < hatch.h; y++) for (let x = 0; x < hatch.w; x++){ const i = at(hatch.x + x, hatch.y + y); block[i] = used[i] = 1; } }
  const lay1 = ([t0, x, y, way]) => { const t = t0 === 'SEAT' ? lay.seat : t0 === 'STRAW' ? 'bedroll' : t0, lain = t === 'bedroll', look = lain ? r.int(0, 3) + (t0 === 'STRAW' ? 16 : 4) : t === 'cx_campkit' ? r.int(0, 8) : r.int(0, 2);
    return PL.put(t, C + x, C + y, lain ? faced(look, way) : look, way != null && !lain ? {face: way} : {}); };
  PL.within({centre: [C + .5, C + .5], tag: 'landing'}, () => { if (lay){ COMMON.forEach(lay1); lay.put.forEach(lay1); return; }
    const K = r.shuffle(TURN.slice()), [B, F, ...at2] = TURN_AT[r.int(0, 2)]; lay1(['stonebench', ...B]); lay1(['firebasket', ...F]); at2.forEach((q, k) => lay1([K[k], ...q])); });
  // what wear and passing feet leave
  for (let k = 0; k < (lay ? 7 : 12); k++){ const a = r()*Math.PI*2, q = 2 + r()*(R - 2), x = Math.floor(C + .5 + Math.cos(a)*q), y = Math.floor(C + .5 + Math.sin(a)*q), i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !used[i]) decals.push({c: x, r: y, type: r.pick(lay ? ['d_straw', 'd_dirt'] : ['d_crack', 'd_rubble', 'd_dirt', 'd_moss'])}); }
  const cover = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (tiles[i] === T.FLOOR && !block[i] && roomOf[i] === 0 && Math.hypot(x - C, y - C) > 4) cover.push([x + .5, y + .5]); }
  r.shuffle(cover); spots.cover = cover.slice(0, 12);
  const d = {W, H, tiles, block, fk: null, wk: null, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.slice(), hide: null, lastFloor: false, kind: 'scene', map: 'landing', under: true, region: 'frostspine', rock: 'plain',
    rooms, roomOf, start: spots.start, stairs: null, exit: -1, spots, road, line: null, ford: [], stream: null, seed: seed >>> 0, floor: w.n,
    where: {tower: true, kind: w.kind, terrain: w.terrain, region: w.region, way: w.way, n: w.n, band: w.band, crest: w.crest, set: w.set}, landing: lay ? {layout: land.layout, hatch, does: lay.does, to: lay.to} : {}};
  d.olights = []; for (const o of objs){ const ls = lightSpec(o.type); if (ls) d.olights.push({type: o.type, x: o.x + o.w/2, y: o.y + o.h/2, light: lightOf(o.type) || ls.k, z: ls.z}); }
  keepLedger('scene', seed + '/landing', PL, d);
  if (lay && lay.boat) objs.push({type: lay.boat[0], x: C + lay.boat[1], y: C + lay.boat[2], w: 2, h: 1, v: 0});      // afloat: on nobody's floor, so never the placer's
  return d;
}
