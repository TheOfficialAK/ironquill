/* The tower's landings (iq-m5-449; sim/scene.js buildArea hands the map 'landing' here): every scene of a climb between two
   floors plays on the stair itself, not on a mountainside. A small round hall in the band's own stone (view/towerring.js draws
   its curved wall and the gaps in it), the stair coming up into it on the near left and going on up on the near right:
     a turn of the stair   after a floor or on the way to the next: the hall bare but for what lies about;
     a Keepers' landing    after every fifth floor: a fire, cots, the rope lift's hatch and the Keeper's own place, one of
                           five a way (LAYOUTS), never the same twice running, with a Keeper of its own (keeperAt).
   All of it from the season's seed: nothing is saved, and a landing reads the same every time it is come to. The walks are
   as long as the old mountain scene's, so a landing takes as long as it did. Seeded and deterministic. */
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { lightSpec, lightOf } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';

export const LANDING = {R: 7, C: 11, stair: 12, max: 14};      // the hall's radius and middle, the stair's flight in cells, the most people on one
/* what each Keeper keeps there: [piece, east, south] in cells from the hall's middle; at: where the Keeper is (and does: the
   pose the view gives them until somebody comes, view/landing.js), to: what their pieces are turned to when not the fire */
export const LAYOUTS = {
  gallery: {at: [-3, -3], does: 'look', put: [['telescope', -4, -5], ['stonebench', -2, -6], ['hx_telescope', -6, -2], ['candlestand', 1, -6], ['planter', -5, -4]]},
  chapel: {at: [-3, -3], does: 'pray', to: [-4, -4], put: [['shrine', -4, -4], ['candlestand', -5, -3], ['candlestand', -3, -5], ['choirlectern', -1, -5], ['pew', -2, -2], ['ux_ashurn', -6, -2]]},
  workshop: {at: [-2, -4], does: 'mend', put: [['workbench2', -3, -6], ['toolrack', -5, -4], ['anvil', -4, -2], ['ropecoil', -6, -2], ['barrelstack', 0, -7], ['sacks', -4, -5]]},
  garden: {at: [-3, -3], does: 'scatter', put: [['gardenbed', -3, -5], ['gardenbed', -6, -3], ['trellis', -1, -7], ['trellis', -5, -5], ['loghive', 1, -6], ['planter', -4, -1], ['rainbarrel', -6, -1]]},
  watch: {at: [-2, -3], does: 'leanon', put: [['wartable', -4, -4], ['weaponrack', -5, -5], ['firebasket', -6, -2], ['hx_lanternshelf', -2, -6], ['stonebench', 1, -6]]},
  pump: {at: [-3, -4], does: 'pump', put: [['pump', -4, -5], ['trough', -5, -3], ['barrelstack', -6, -2], ['rainbarrel', -2, -6], ['ropecoil', 0, -7], ['toolrack', 1, -6]]},
  ossuary: {at: [-3, -3], does: 'brush', put: [['boneshelf', -5, -5], ['boneshelf', -3, -6], ['boneshelf', -6, -3], ['ux_ashurn', -4, -4], ['candlestand', -1, -6], ['candlestand', -5, -2], ['shrine', 1, -6]]},
  lamps: {at: [-3, -3], does: 'wipe', put: [['hx_lanternshelf', -3, -6], ['workbench2', -5, -4], ['oillamp', -6, -2], ['oillamp', 0, -6], ['barrelstack', -1, -7], ['crate', -4, -1]]},
  boats: {at: [-2, -2], does: 'mend', put: [['netrack', -1, -6], ['mooring', -2, -5], ['mooring', -4, -2], ['ropecoil', -5, 0], ['creels', 1, -5]], water: [-7, -7, -3, -3], boat: ['skiff', -6, -5]}};
const WAY_LAY = {spire: ['gallery', 'chapel', 'workshop', 'garden', 'watch'], roots: ['pump', 'ossuary', 'lamps', 'boats', 'workshop']};
const COMMON = [['firepit', -1, -1], ['cot', 3, -6], ['cot', 4, -4], ['cot', 5, -2], ['cratestack', -5, 4], ['sacks', -4, 5], ['stonebench', 0, -3], ['stonebench', -3, 1]];
/* a turn of the stair: two or three things set down against the far wall, and somewhere to sit */
const TURN = ['firebasket', 'cratestack', 'ropecoil', 'candlestand', 'barrelstack', 'ux_ashurn', 'sacks'], TURN_AT = [[-6, -1], [-5, -4], [-3, -5], [0, -6], [3, -5]];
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
  const spots = {start: [C + 1, end + .5], end: [end + .5, C + 1], mid: [C + 2.6, C + 2.6], north: [C - 1.5, C - 3.5], south: [C + 3.5, C + 1.5]};
  const S = lay ? lay.at : [-1, -2]; spots.set = [C + S[0] + .5, C + S[1] + .5]; spots.camp = spots.mid;
  const PL = placer({W, H, tiles, used, block, props, objs, road, view: 'scene'}), keep = []; for (const p of [spots.set, spots.mid, spots.north]) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (p === spots.mid || !x && !y) keep.push([Math.floor(p[0]) + x, Math.floor(p[1]) + y]);
  if (lay && lay.water){ const [x0, y0, x1, y1] = lay.water; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const i = at(C + x, C + y); if (i >= 0 && tiles[i] === T.FLOOR && x + y < -7 + (r() < .4 ? 1 : 0)){ tiles[i] = T.WATER; used[i] = 1; } } }
  PL.reserve(keep, 'set'); let hatch = null;
  if (lay){ hatch = {x: C + HATCH[0], y: C + HATCH[1], w: HATCH[2], h: HATCH[3]}; for (let y = 0; y < hatch.h; y++) for (let x = 0; x < hatch.w; x++){ const i = at(hatch.x + x, hatch.y + y); block[i] = used[i] = 1; } }
  PL.within({centre: [C + .5, C + .5], tag: 'landing'}, () => { for (const [t, x, y] of lay ? COMMON : []) PL.put(t, C + x, C + y, r.int(0, 2)); });
  if (lay) PL.within({centre: [C + .5 + (lay.to ? lay.to[0] : 0), C + .5 + (lay.to ? lay.to[1] : 0)], tag: 'keeper'}, () => { for (const [t, x, y] of lay.put) PL.put(t, C + x, C + y, r.int(0, 2)); });
  if (!lay) PL.within({centre: [C + .5, C + .5], tag: 'landing'}, () => { const K = r.shuffle(TURN.slice()), Q = r.shuffle(TURN_AT.slice()); for (let k = 0; k < 3; k++) PL.put(K[k], C + Q[k][0], C + Q[k][1], r.int(0, 2)); PL.put('stonebench', C + Q[3][0], C + Q[3][1], 0); });
  // what wear and passing feet leave
  for (let k = 0; k < (lay ? 7 : 12); k++){ const a = r()*Math.PI*2, q = 2 + r()*(R - 2), x = Math.floor(C + .5 + Math.cos(a)*q), y = Math.floor(C + .5 + Math.sin(a)*q), i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !used[i]) decals.push({c: x, r: y, type: r.pick(lay ? ['d_straw', 'd_dirt'] : ['d_crack', 'd_rubble', 'd_dirt', 'd_moss'])}); }
  const cover = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (tiles[i] === T.FLOOR && !block[i] && roomOf[i] === 0 && Math.hypot(x - C, y - C) > 4) cover.push([x + .5, y + .5]); }
  r.shuffle(cover); spots.cover = cover.slice(0, 12);
  const d = {W, H, tiles, block, fk: null, wk: null, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.slice(), hide: null, lastFloor: false, kind: 'scene', map: 'landing', under: true, region: 'frostspine', rock: 'plain',
    rooms, roomOf, start: spots.start, stairs: null, exit: -1, spots, road, line: null, ford: [], stream: null, seed: seed >>> 0, floor: w.n,
    where: {tower: true, kind: w.kind, terrain: w.terrain, region: w.region, way: w.way, n: w.n, band: w.band, crest: w.crest, set: w.set}, landing: lay ? {layout: land.layout, hatch, does: lay.does, to: lay.to || lay.put[0].slice(1)} : {}};
  d.olights = []; for (const o of objs){ const ls = lightSpec(o.type); if (ls) d.olights.push({type: o.type, x: o.x + o.w/2, y: o.y + o.h/2, light: lightOf(o.type) || ls.k, z: ls.z}); }
  keepLedger('scene', seed + '/landing', PL, d);
  if (lay && lay.boat) objs.push({type: lay.boat[0], x: C + lay.boat[1], y: C + lay.boat[2], w: 2, h: 1, v: 0});      // afloat: on nobody's floor, so never the placer's
  return d;
}
