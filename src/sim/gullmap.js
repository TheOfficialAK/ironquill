/* Gull Rock's scene map (iq-m5-189, sm-island-run; sim/gullrock.js plays it, sim/scene.js buildArea hands the map
   'gullrock' here): open sea off Saltmere's coast, the end of the town's stone quay on the west edge with its landing
   stage, and Gull Rock a few hundred yards out: a ragged island of shingle and sea turf, a ridge of dark cliff along its
   north side with the sea cave's mouth at its foot, seals hauled out on the rocks of the south shore, a wreck broken on a
   reef at its south-west point and the hermit's beehive cell on the high ground. The smack sails from the quay's landing
   to the island's own (the scene's 'ferry' beat, sim/run.js ferryBeat, d.ferry with its boat and sail: drawn by
   view/crossart.js), so the Company only ever stands on the quay, the landings, the boat or the island.

   Everything is placed through the World Builder's placer (src/world/place.js) from the catalogue, so a seal, a wreck and
   a cell are the same things everywhere; the cliffs are natural rock (wall kind 4, view/cliffart.js); nothing stands in the
   water but the boat and the landings' piles. Seeded and deterministic: the sim walks it, the view only draws it. */
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { lightSpec, lightOf, faced } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';

const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};      // (sim/scene.js SFK)
export const GULL_MAP = {W: 46, H: 32, yc: 16, x0: 4, x1: 23, len: 4, isle: [34.5, 15.5], rx: 10.6, ry: 12.4};

export function buildIsle(seed, land){
  const {W, H, yc, x0, x1, len: L} = GULL_MAP, r = rng(hashSeed('gullisle', seed));
  const tiles = new Uint8Array(W*H).fill(T.WATER), fk = new Uint8Array(W*H).fill(SFK.sand), wk = new Uint8Array(W*H).fill(4), sky = new Uint8Array(W*H).fill(1);
  const block = new Uint8Array(W*H), used = new Uint8Array(W*H), road = new Uint8Array(W*H), props = [], decals = [], objs = [];
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x;
  const floor = (x, y, k) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.FLOOR; fk[i] = k; used[i] = 0; };
  const PL = placer({W, H, tiles, used, block, props, objs, road, view: 'scene'});
  const put = (type, x, y, o) => PL.put(type, x, y, 0, o), obj = (type, x, y, v, o) => PL.put(type, x, y, v, o);
  const decal = (type, x, y) => decals.push({c: x, r: y, type});
  // ---- the quay's end at Saltmere: dressed stone, a few creels and a net drying, its landing stage out over the water
  for (let y = yc - 5; y <= yc + 4; y++) for (let x = 0; x < x0 - (Math.abs(y - yc + .5) > 3 ? 1 : 0); x++) floor(x, y, SFK.cobble);
  for (let y = yc - 1; y <= yc; y++) for (let x = x0; x < x0 + 2; x++) floor(x, y, SFK.plank);
  // ---- the island: its outline from a few slow waves round an ellipse, so every seed's rock is its own but always whole
  const [cx, cy] = GULL_MAP.isle, ph = [r.range(0, 6.3), r.range(0, 6.3), r.range(0, 6.3)];
  const rad = a => 1 + .09*Math.sin(3*a + ph[0]) + .06*Math.sin(5*a + ph[1]) + .04*Math.sin(7*a + ph[2]);
  const nd = (x, y) => { const dx = (x + .5 - cx)/GULL_MAP.rx, dy = (y + .5 - cy)/GULL_MAP.ry, a = Math.atan2(dy, dx); return Math.hypot(dx, dy)/rad(a); };
  for (let y = 1; y < H - 1; y++) for (let x = 0; x < W - 1; x++){ const n = nd(x, y); if (n < 1) floor(x, y, n > .8 ? SFK.sand : SFK.grass); }
  // the west shore runs out to the island's landing stage, so the smack ties up beside dry ground
  for (let x = x1; x < Math.floor(cx); x++) for (let y = yc - 2; y <= yc + 1; y++){ const i = at(x, y); if (i >= 0 && tiles[i] !== T.FLOOR) floor(x, y, x < x1 + 2 ? SFK.plank : SFK.sand); }
  for (let y = yc - 1; y <= yc; y++) for (let x = x1; x < x1 + 2; x++) floor(x, y, SFK.plank);
  for (const y of [yc - 2, yc + 1]) for (let x = x1; x < x1 + 2; x++){ const i = at(x, y); tiles[i] = T.WATER; }      // (the stage stands clear of the shingle either side)
  for (let y = yc - 2; y <= yc + 1; y++) for (let x = x1 - L - 1; x < x1; x++){ const i = at(x, y); tiles[i] = T.WATER; used[i] = 0; }      // (open water where the smack ties up)
  // the cliff along the north: natural rock from the turf up to the shore, with the sea cave's mouth at its foot
  const cave = [cx + .5, cy - 6.5];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (tiles[i] !== T.FLOOR) continue; const n = nd(x, y), dy = y + .5 - cy, dx = x + .5 - cx;
    if (dy < -4.2 - Math.sin(dx*.55 + ph[0])*1.1 && n > .32 && dx > -7.5 && !(Math.abs(x + .5 - cave[0]) < 2 && y + .5 > cave[1] - 1.4)){ tiles[i] = T.VOID; used[i] = 1; } }
  // a tor of the same dark rock out on the turf, the island's high point (the hermit's cell in its lee)
  { const tx = Math.round(cx + 5 + r.range(-1, 1)), ty = Math.round(cy + 1 + r.range(-1, 1));
    for (let y = ty - 2; y <= ty + 2; y++) for (let x = tx - 2; x <= tx + 2; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && Math.hypot((x - tx)/1.6, (y - ty)/1.2) < 1 + .25*Math.sin(x*1.7 + y + ph[1])){ tiles[i] = T.VOID; used[i] = 1; } } }
  // the headland's top: the cliff is a band of rock a couple of cells deep along its faces, its top behind them the island's
  // sea turf (out of reach, never walked; the view sees the faces and the turf above them, not a hollow in the rock)
  { const top = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (tiles[at(x, y)] !== T.VOID) continue; let inner = true;
      for (let yy = y - 2; yy <= y + 2 && inner; yy++) for (let xx = x - 2; xx <= x + 2; xx++){ const j = at(xx, yy); if (j < 0 || tiles[j] !== T.VOID){ inner = false; break; } }
      if (inner) top.push(at(x, y)); }
    for (const i of top){ tiles[i] = T.FLOOR; fk[i] = SFK.grass; used[i] = 1; } }
  // the reef the wreck broke on: the rocks of the south-west point run out a few paces into the sea
  const wr = [Math.round(cx - 7), Math.round(cy + 8)];
  for (let y = wr[1] - 1; y <= wr[1] + 2; y++) for (let x = wr[0] - 2; x <= wr[0] + 4; x++){ const i = at(x, y); if (i < 0) continue; if (tiles[i] !== T.FLOOR && Math.hypot((x - wr[0] - 1)/3.4, (y - wr[1] - .5)/1.9) < 1) floor(x, y, SFK.stone); }
  // ---- the things on the rock, through the placer
  // the landings (their bank end on dry ground, their head out over the water), the smack moored at the quay's
  obj('landing', x0, yc - 1, faced(0, 0), {road: true, why: 'crossing'}); obj('landing', x1, yc - 1, faced(1, 2), {road: true, why: 'crossing'});
  const a = [x0 + 2 + L/2 - .05, yc], b = [x1 - L/2 + .05, yc];
  // the quay's own: creels and a net rack against its back, barrels for the catch
  obj('creels', 1, yc - 4, 1); obj('netrack', 0, yc + 3, 0); put('f_barrels', 2, yc - 3); obj('creels', 2, yc + 3, 2);
  // the wreck on its reef, the seals on the south shore's rocks, the hermit's cell on the high ground, the cave's mouth
  const tryAt = (type, x, y, v, o, R) => { for (let k = 0; k < (R || 30); k++){ const dx = k ? Math.round(Math.cos(k*2.4)*Math.ceil(k/6)) : 0, dy = k ? Math.round(Math.sin(k*2.4)*Math.ceil(k/6)) : 0;
    const q = obj(type, x + dx, y + dy, v, o); if (q) return q; } return null; };
  const W0 = tryAt('wreck', wr[0], wr[1], faced(0, 0)), C0 = tryAt('hermitcell', Math.round(cx - 3), Math.round(cy - 3), faced(0, 0)), M0 = tryAt('seacave', Math.round(cave[0] - 1.5), Math.round(cave[1] - 1), faced(0, 0));
  const seals = []; for (const [dx, dy, v] of [[0, 0, 0], [3, 1, 1], [-2, 2, 2], [5, -1, 0], [1, 3, 1]]){ const q = tryAt('seal', Math.round(cx + 2 + dx), Math.round(cy + 7 + dy), faced(v, (dx + dy) & 1 ? 2 : 0), {}, 12); if (q) seals.push(q); }
  // rock and stone: boulders on the turf, loose stones on the shingle, thrift and sea campion in the turf (never in the water,
  // never on the landing or round the beats' spots)
  const spots = {};
  spots.start = [1.5, yc]; spots.set = [x0 + 1.1, yc]; spots.boat = a.slice(); spots.land = [x1 + 1.2, yc];
  spots.mid = [cx - 3, cy + 1]; spots.end = [x1 + 4.2, yc + .4];
  const near = (q, dx, dy) => q ? [q.x + q.w/2 + dx, q.y + q.h + dy] : null;
  spots.wreck = near(W0, -.2, .9) || [wr[0] + 2, wr[1] - 1]; spots.cell = near(C0, 0, 1.1) || [cx - 2, cy - 1]; spots.cavemouth = near(M0, 0, 1.6) || [cave[0], cave[1] + 2];
  spots.seals = seals.length ? [seals[0].x + 1, seals[0].y - 1.2] : [cx + 2, cy + 5];
  spots.north = spots.cell.slice(); spots.south = spots.seals.slice();
  // where the cave's dwellers come from: the shingle right before its mouth, hidden in its dark until they come out
  const cover = []; if (M0) for (let y = M0.y + M0.h; y <= M0.y + M0.h + 1; y++) for (let x = M0.x; x < M0.x + M0.w; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !block[i]) cover.push([x + .5, y + .5]); }
  spots.cover = cover.length ? cover : [spots.cavemouth.slice()];
  const keep = new Set(); for (const p of [spots.start, spots.set, spots.land, spots.end, spots.mid, spots.wreck, spots.cell, spots.cavemouth, spots.seals]) for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) keep.add(at(Math.floor(p[0]) + xx, Math.floor(p[1]) + yy));
  for (let y = yc - 2; y <= yc + 2; y++) for (let x = x1; x < x1 + 6; x++) keep.add(at(x, y));      // the walk up from the landing
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (tiles[i] !== T.FLOOR || used[i] || keep.has(i) || fk[i] === SFK.cobble || fk[i] === SFK.plank) continue;
    let wet = false; for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = at(x + ex, y + ey); if (j < 0 || tiles[j] === T.WATER) wet = true; }
    const q = r(); if (fk[i] === SFK.grass){ if (q < .03 && !wet) put('f_rocks', x, y); else if (q < .11) decal(r.pick(['d_weeds', 'd_moss', 'd_weeds', 'd_leaves']), x, y); }
    else if (fk[i] === SFK.stone){ if (q < .3 && !wet) put('f_rocks', x, y); else if (q < .5) decal('d_moss', x, y); }
    else if (q < .06 && !wet) put('f_rocks', x, y); else if (q < .12) decal(r.pick(['d_dirt', 'd_moss']), x, y); }
  const d = {W, H, tiles, block, fk, wk, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.slice(), hide: null, lastFloor: false, kind: 'scene', map: 'gullrock', reef: true, under: false, region: (land && land.region) || 'heartland', rock: 'plain',
    bg: '#1c4060', rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}], roomOf: new Int16Array(W*H), start: spots.start, stairs: null, exit: -1, spots, road, line: null, ford: [], stream: null,
    crossing: 'ferry', sea: true, marginLand: [[-16, yc - 5, 0, yc + 5]],      // (past the west edge the quay runs on into the town: view/margin.js)
    // the smack's run: the quay's landing to the island's (sim/run.js ferryBeat), its boat the gullsmack under sail
    ferry: {a, b, len: L, beam: 1.5, posts: [[x0 + .3, yc - .9], [x1 + 1.7, yc - .9]], rope: 26, boat: 'gullsmack', sail: true}};
  d.olights = []; for (const o of objs){ const ls = lightSpec(o.type); if (ls) d.olights.push({type: o.type, x: o.x + o.w/2, y: o.y + o.h/2, light: lightOf(o.type) || ls.k, z: ls.z}); }
  keepLedger('scene', seed + '/gullrock', PL, d);
  return d;
}
