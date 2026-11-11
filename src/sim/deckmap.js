/* The water's scene maps (iq-m5-251, events on water journeys; sim/scene.js buildArea hands these maps here):
     riverdeck  a riverboat on a broad slow river: a flat planked deck between low sides, the master's deckhouse at the
                stern with its stovepipe, the mast stepped amidships with its sail furled, barrels and crates lashed
                forward, open water all round;
     shipdeck   a ship's deck out at sea: higher sides with a rail on posts, the captain's cabin aft, two masts, the
                hatch's cargo and the ship's boat lashed bottom up, the open sea all round;
     quay       a stone quay at the water's edge, the customs table and the harbour office, bollards, crates and barrels,
                with the vessel moored alongside and a gangway down to its deck (riverboat or ship by land.water).
   The deck is plank floor at the water's level (the sim walks it, the ground paints it); the hull round it is two 3D
   models from view/propart.js (riverboat, shipdeck: look 0 the far side and the stern, look 1 the near side and the bow),
   drawn by view/deckart.js behind and in front of the people on the deck, with the water lapping and rising and falling
   on its sides. Everything on the deck goes through the World Builder's placer; nothing stands in the water but the
   hull. Nobody walks on water: the only floor is the deck, the gangway and the quay. Seeded and deterministic. */
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { lightSpec, lightOf } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';

const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};      // (sim/scene.js SFK)
/* each vessel: the deck's length and beam in cells, the bow beyond it and the stern behind it (water under the hull) */
export const VESSEL = {riverboat: {L: 12, B: 4, bow: 2, stern: 1}, shipdeck: {L: 16, B: 5, bow: 3, stern: 1}};
export const DECK_MAPS = new Set(['riverdeck', 'shipdeck', 'quay']);
const W = 46, H = 32;

export function buildDeck(seed, map, land){
  const r = rng(hashSeed('deck', seed, map)), sea = map === 'shipdeck' || (map === 'quay' && land && land.water === 'sea');
  const kind = sea ? 'shipdeck' : 'riverboat', V = VESSEL[kind];
  const tiles = new Uint8Array(W*H).fill(T.WATER), fk = new Uint8Array(W*H).fill(SFK.sand), wk = new Uint8Array(W*H).fill(2), sky = new Uint8Array(W*H).fill(1);
  const block = new Uint8Array(W*H), used = new Uint8Array(W*H), road = new Uint8Array(W*H), props = [], decals = [], objs = [];
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x;
  const floor = (x, y, k) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.FLOOR; fk[i] = k; used[i] = 0; };
  const PL = placer({W, H, tiles, used, block, props, objs, road, view: 'scene'});
  const obj = (type, x, y, v, o) => PL.put(type, x, y, v, o), decal = (type, x, y) => decals.push({c: x, r: y, type});
  const quay = map === 'quay', qx = 19;      // (the quay's edge: land west of it)
  // the deck: plank floor between the hull's sides, at the water's level
  const x0 = quay ? qx + 2 : Math.floor((W - V.L)/2) - 1, y0 = Math.floor((H - V.B)/2);
  for (let y = y0; y < y0 + V.B; y++) for (let x = x0; x < x0 + V.L; x++) floor(x, y, SFK.plank);
  const cx = x0 + V.L/2, cy = y0 + V.B/2, spots = {};
  const keep = (xa, ya, xb, yb) => { const cells = []; for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) cells.push([x, y]); PL.reserve(cells, 'set'); };
  // ---- what stands on the deck (each on its own cells, blocked, so the deck stays walkable round it)
  PL.within({centre: [cx, cy], tag: 'deck'}, () => {
    if (kind === 'riverboat'){
      obj('deckhouse', x0 + (quay ? 3 : 0), y0 + 1, 0); obj('mast', x0 + 6, y0 + 1, 0);      // (moored stern to the quay: the cabin forward of the gangway)
      obj('barrelstack', x0 + 9, y0, r.int(0, 2)); obj('cratestack', x0 + 10, y0 + 3, r.int(0, 2));
      for (const [x, y] of [[x0 + 3, y0 + 3], [x0 + 8, y0 + 2], [x0 + 11, y0 + 1]]) decal(r.pick(['d_straw', 'd_stain', 'd_dirt']), x, y);
    } else {
      obj('deckhouse', x0 + (quay ? 2 : 0), y0 + 1, 1); obj('mast', x0 + 7, y0 + 2, 1); obj('mast', x0 + 13, y0 + 2, 2);
      obj('cratestack', x0 + 10, y0 + 1, r.int(0, 2)); obj('barrelstack', x0 + 10, y0 + 3, r.int(0, 2)); obj('skiff', x0 + 4, y0, 1);
      for (const [x, y] of [[x0 + 5, y0 + 3], [x0 + 9, y0 + 2], [x0 + 12, y0 + 4], [x0 + 15, y0 + 2]]) decal(r.pick(['d_straw', 'd_stain', 'd_dirt']), x, y);
    } });
  // ---- the quay: dressed stone to its edge, a gangway down to the deck, the customs table and the harbour office
  if (quay){
    for (let y = 2; y < H - 2; y++) for (let x = 0; x <= qx + (Math.abs(y - cy) > 9 ? -1 : 0); x++) floor(x, y, x > qx - 3 ? SFK.stone : SFK.cobble);
    const gy = Math.floor(cy); floor(qx + 1, gy, SFK.plank); floor(qx + 1, gy - 1, SFK.plank);      // the gangway, two planks wide
    keep(qx - 4, gy - 2, qx + 1, gy + 1);
    PL.within({centre: [qx - 6, cy], tag: 'quay'}, () => {
      obj('shed', qx - 9, gy - 5, 0); obj('longtable', qx - 6, gy - 3, 1); obj('barrelstack', qx - 3, gy - 6, 1); obj('cratestack', qx - 2, gy + 4, 0);
      obj('mooring', qx, gy - 4, 0); obj('mooring', qx, gy + 4, 1); obj('lamppost', qx - 4, gy + 3, 0); obj('crane', qx - 3, gy + 6, 0);
      obj('cratestack', qx - 12, gy + 2, 2); obj('barrelstack', qx - 13, gy - 2, 0); });
    for (let k = 0; k < 14; k++){ const x = r.int(1, qx - 1), y = r.int(3, H - 4), i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !used[i]) decal(r.pick(['d_stain', 'd_puddle', 'd_straw', 'd_dirt']), x, y); }
    spots.start = [4.5, gy + .5]; spots.mid = [qx - 4.5, gy + .5]; spots.set = [qx - 5.5, gy - 1.6]; spots.north = [qx - 6.5, gy - 3.4]; spots.south = [qx - 5.5, gy + 2.6];
    spots.gang = [qx + 1.5, gy]; spots.end = [x0 + 5.5, cy]; spots.camp = spots.mid; spots.bow = [x0 + V.L - 2, cy];
  } else {
    spots.start = [x0 + 3.5, cy]; spots.end = [x0 + 2.5, y0 + .6]; spots.mid = [cx + .5, cy]; spots.set = [cx + 2.5, cy]; spots.north = [cx + .5, y0 + .6]; spots.south = [cx + .5, y0 + V.B - .5];
    spots.bow = [x0 + V.L - 1.5, cy]; spots.rail = [cx + 1.5, y0 + V.B - .5]; spots.camp = spots.mid; spots.stern = [x0 + 2.5, y0 + V.B - .5]; }
  // cover (who comes aboard comes over the far rail or the bow): open deck cells off the spots
  const cover = []; for (let y = y0; y < y0 + V.B; y++) for (let x = x0 + 2; x < x0 + V.L; x++){ const i = at(x, y); if (tiles[i] === T.FLOOR && !block[i] && (y === y0 || x >= x0 + V.L - 2)) cover.push([x + .5, y + .5]); }
  r.shuffle(cover); spots.cover = cover.slice(0, 12);
  const d = {W, H, tiles, block, fk, wk, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.slice(), hide: null, lastFloor: false, kind: 'scene', map, under: false, region: (land && land.region) || 'vellmarch', rock: 'plain',
    bg: sea ? '#14243a' : '#1a2c2a', rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}], roomOf: new Int16Array(W*H), start: spots.start, stairs: null, exit: -1, spots, road, line: null, ford: [], stream: null,
    afloat: sea ? 'sea' : 'river', sea: true, ...(quay ? {marginLand: [[-30, 2, 0, H - 2]]} : {}),      // (open water past the map's edge; the quay runs on into the town: view/margin.js)
    // the hull round the deck (view/deckart.js): its model, where its footprint starts, the deck's own cells
    vessel: {kind, x: x0 - V.stern, y: y0, w: V.stern + V.L + V.bow, h: V.B, deck: [x0, y0, x0 + V.L, y0 + V.B], quay: quay ? qx + 1 : null}};
  d.olights = []; for (const o of objs){ const ls = lightSpec(o.type); if (ls) d.olights.push({type: o.type, x: o.x + o.w/2, y: o.y + o.h/2, light: lightOf(o.type) || ls.k, z: ls.z}); }
  keepLedger('scene', seed + '/' + map, PL, d);
  return d;
}
