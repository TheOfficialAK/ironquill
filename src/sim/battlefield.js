/* The great beasts' battlefields (iq-m5-277, M6.2; the M6 design's choice 10 as amended 13 Nov: "always on a battlefield map
   of its own, which every hero in the fight moves to. The World Builder lays it out large, from the beast's country and
   weather: a ravine with ledges, a burnt village, a ruined fort, a forest clearing with felled trunks, a frozen lake, a
   cliffside. Each has high ground, cover, rocks, wreckage and several ways in, with room for 12 heroes and allied parties to
   spread out. Never a plain field"; giant bosses' arenas follow the same rule: choice 12, the arena growing to fit).

   Each is a scene map (sim/scene.js buildArea hands the maps 'bf_*' here), larger than a road's (FIELD.W x FIELD.H), laid in
   three passes: the land's bones (rock faces, ruined walls, the lake, the treeline), then the ways in carved and kept clear
   (FIELD.ways at least, each a lane from an edge to the middle, so a hunting party and the parties that join it can come
   in from more than one side), then cover, wreckage and dressing through the World Builder's placer (src/world/place.js)
   from the catalogue, so nothing stands where it should not and every piece is the catalogue's own. Rock is natural rock
   (wall kind 4, view/cliffart.js); a fort's or a hall's walls are masonry (wall kind 2). High ground is the rock's ledges and
   shelves along the faces, the fort's walls and towers, the cliff's lip: what the party fights round and under. Seeded and
   deterministic: the sim walks it, the view only draws it. */
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { lightSpec, lightOf } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';

const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};      // (sim/scene.js SFK)
/* the size of every battlefield, the least ways in, and the least open ground a party of twelve needs to spread out */
export const FIELD = {W: 62, H: 44, ways: 3, open: 900, start: 9};
export const FIELD_MAPS = new Set(['bf_ravine', 'bf_burnt', 'bf_fort', 'bf_clearing', 'bf_lake', 'bf_cliff', 'bf_arena']);

export function buildField(seed, map, land){
  const {W, H} = FIELD, r = rng(hashSeed('field', seed, map));
  const tiles = new Uint8Array(W*H).fill(T.FLOOR), fk = new Uint8Array(W*H), wk = new Uint8Array(W*H).fill(4), sky = new Uint8Array(W*H).fill(map === 'bf_arena' ? 0 : 1);
  const block = new Uint8Array(W*H), used = new Uint8Array(W*H), road = new Uint8Array(W*H), keep = new Uint8Array(W*H), props = [], decals = [], objs = [];
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x;
  const region = (land && land.region) || 'heartland', terrain = (land && land.terrain) || 'farm';
  const snowy = map === 'bf_lake' || region === 'frostspine' || region === 'rimefields' || region === 'fells' || terrain === 'peaks' || terrain === 'snow';
  const ashy = !snowy && (region === 'cinder' || terrain === 'ash' || map === 'bf_burnt');
  const under = map === 'bf_arena';
  fk.fill(under ? SFK.flag : snowy || ashy ? SFK.sand : SFK.grass);
  const rock = (x, y, kind) => { const i = at(x, y); if (i < 0 || keep[i]) return; tiles[i] = T.VOID; used[i] = 1; wk[i] = kind || 4; };
  const floor = (x, y, k) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.FLOOR; used[i] = 0; if (k != null) fk[i] = k; };
  const decal = (type, x, y) => decals.push({c: x, r: y, type});
  const cy = Math.floor(H/2), cx = Math.floor(W/2), wob = (x, f, a) => Math.sin(x*f + r.range(0, .01) + seed % 7)*a;
  const spots = {start: [FIELD.start + .5, cy + .5], mid: [cx - 3.5, cy + .5], set: [cx + 3.5, cy + .5], end: [W - 4.5, cy + .5]};
  // ---- the ways in: lanes from the edges to the middle, kept clear of everything (the west way is the hunters' own)
  const ways = [];
  const lane = (pts, w) => { for (let k = 0; k < pts.length - 1; k++){ const [ax, ay] = pts[k], [bx, by] = pts[k + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay)*2);
      for (let s = 0; s <= n; s++){ const x = ax + (bx - ax)*s/n, y = ay + (by - ay)*s/n; for (let dy = -w; dy <= w; dy++) for (let dx = -w; dx <= w; dx++){ const i = at(Math.floor(x + dx), Math.floor(y + dy)); if (i >= 0){ keep[i] = 1; if (tiles[i] !== T.FLOOR) floor(Math.floor(x + dx), Math.floor(y + dy)); } } } }
    ways.push(pts[0]); };
  const midPts = [spots.mid, spots.set];
  // ---- the land's bones, by kind
  if (map === 'bf_ravine'){
    // two rock walls, north and south, wandering; shelves (ledges) jut from them, scree at their feet; side gullies cut in
    const n0 = x => 8 + Math.round(wob(x, .19, 2.2) + Math.sin(x*.07 + seed)*1.4), s0 = x => H - 9 + Math.round(wob(x, .23, 2) + Math.cos(x*.09 + seed)*1.4);
    for (let x = 0; x < W; x++){ for (let y = 0; y < n0(x); y++) rock(x, y); for (let y = s0(x); y < H; y++) rock(x, y); }
    for (let k = 0; k < 7; k++){ const x = 6 + Math.floor((W - 12)*(k + .5)/7) + r.int(-2, 2), north = k % 2 === 0, d = r.int(2, 4);
      for (let dx = 0; dx < r.int(3, 5); dx++) for (let dd = 0; dd < d; dd++) rock(x + dx, north ? n0(x + dx) + dd : s0(x + dx) - 1 - dd); }
    lane([[0, cy], spots.mid, spots.set, [W - 1, cy + 1]], 1);
    lane([[cx - 10, 0], [cx - 9, n0(cx - 9) + 2], spots.mid], 1);
    lane([[cx + 12, H - 1], [cx + 11, s0(cx + 11) - 2], spots.set], 1);
  } else if (map === 'bf_cliff'){
    // a cliff face along the north with a ledge path up its foot, the drop to the south (natural rock falling away), a
    // shelf of broken ground between with boulders and scree; a gully in from the north-east
    const n0 = x => 10 + Math.round(wob(x, .15, 2.4)), s0 = x => H - 7 + Math.round(wob(x, .21, 1.6));
    for (let x = 0; x < W; x++){ for (let y = 0; y < n0(x); y++) rock(x, y); for (let y = s0(x); y < H; y++) rock(x, y); }
    for (let k = 0; k < 5; k++){ const x = 8 + k*11 + r.int(-2, 2); for (let dx = 0; dx < 3; dx++) for (let dy = 0; dy < 3; dy++) rock(x + dx, n0(x + dx) + dy); }      // buttresses of the face, its ledges between
    lane([[0, cy + 2], spots.mid, spots.set, [W - 1, cy + 3]], 1);
    lane([[cx + 16, 0], [cx + 14, n0(cx + 14) + 2], spots.set], 1);
    lane([[cx - 14, H - 1], [cx - 13, s0(cx - 13) - 2], spots.mid], 1);
  } else if (map === 'bf_fort'){
    // a ruined fort: a square of masonry with towers at its corners and breaches in every face, a fallen keep inside
    const x0 = 14, x1 = W - 10, y0 = 7, y1 = H - 8;
    for (let x = x0; x <= x1; x++){ rock(x, y0, 2); rock(x, y0 + 1, 2); rock(x, y1, 2); rock(x, y1 - 1, 2); }
    for (let y = y0; y <= y1; y++){ rock(x0, y, 2); rock(x0 + 1, y, 2); rock(x1, y, 2); rock(x1 - 1, y, 2); }
    for (const [tx, ty] of [[x0 - 1, y0 - 1], [x1 - 2, y0 - 1], [x0 - 1, y1 - 2], [x1 - 2, y1 - 2]]) for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) rock(tx + dx, ty + dy, 2);
    for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 5; dx++) if ((dx + dy) % 3) rock(x1 - 9 + dx, y0 + 4 + dy, 2);      // the keep's broken shell, in the courtyard's corner
    lane([[0, cy], [x0 - 2, cy], spots.mid, spots.set], 1);                 // the gate, west
    lane([[cx + 3, 0], [cx + 3, y0 + 3], spots.set], 1);                   // a breach in the north wall
    lane([[cx - 4, H - 1], [cx - 4, y1 - 3], spots.mid], 1);              // a breach in the south wall
    lane([[W - 1, cy + 3], [x1 + 2, cy + 3], spots.set], 1);              // and the east
  } else if (map === 'bf_arena'){
    // the hall beyond a cleared dungeon: a vast oval vault in the rock, pillars down it, a dais at its far end, a broken
    // stair down from the dungeon (west) and two side passages
    const ex = (x, y) => Math.hypot((x + .5 - cx)/(W/2 - 2.5), (y + .5 - cy)/(H/2 - 3));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ex(x, y) > 1) rock(x, y, 2);
    for (let k = 0; k < 6; k++) for (const sy of [-1, 1]){ const px = 14 + k*7, py = cy + sy*(9 + (k % 2)); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) rock(px + dx, py + dy, 2); }
    lane([[0, cy], spots.mid, spots.set], 1);
    lane([[cx, 0], [cx, 6], spots.set], 1);
    lane([[cx - 6, H - 1], [cx - 6, H - 6], spots.mid], 1);
  } else if (map === 'bf_lake'){
    // a frozen lake in the middle of a snow basin: the ice (pale stone under trodden snow), drifts and a ring of pines on
    // the shore, seracs of pressure ice thrown up on it; ways in round the shore
    const rx = 19, ry = 12;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const e = Math.hypot((x + .5 - cx - 2)/rx, (y + .5 - cy)/ry) + wob(x + y, .3, .05); if (e < 1) fk[at(x, y)] = SFK.stone; }
    lane([[0, cy], spots.mid, spots.set, [W - 1, cy - 1]], 1);
    lane([[cx - 8, 0], spots.mid], 1); lane([[cx + 10, H - 1], spots.set], 1);
  } else if (map === 'bf_burnt'){
    // a burnt village: the lane through it, the shells of its houses (low walls of charred stone round their plots, a gap
    // for each door), a well on its green, wagons overturned
    lane([[0, cy], spots.mid, spots.set, [W - 1, cy]], 1);
    lane([[cx - 2, 0], [cx - 2, cy]], 1); lane([[cx + 4, H - 1], [cx + 4, cy]], 1);
  } else {      // bf_clearing
    // a clearing in old forest: a treeline all round, felled trunks lying across it where the woodcutters left them
    lane([[0, cy], spots.mid, spots.set, [W - 1, cy + 2]], 1);
    lane([[cx - 7, 0], spots.mid], 1); lane([[cx + 8, H - 1], spots.set], 1);
  }
  // the hunters' ground: room for twelve at the way in and round the middle, kept clear
  for (const [px, py, rr] of [[spots.start[0], spots.start[1], 3], [spots.mid[0], spots.mid[1], 4], [spots.set[0], spots.set[1], 4]])
    for (let y = Math.floor(py - rr); y <= py + rr; y++) for (let x = Math.floor(px - rr); x <= px + rr; x++){ const i = at(x, y); if (i < 0 || Math.hypot(x + .5 - px, y + .5 - py) > rr) continue; keep[i] = 1; if (tiles[i] !== T.FLOOR) floor(x, y); }
  for (let x = 0; x < spots.start[0] + 4; x++) for (let y = cy - 4; y <= cy + 4; y++){ const i = at(x, y); if (i >= 0){ keep[i] = 1; if (tiles[i] !== T.FLOOR) floor(x, y); } }
  const PL = placer({W, H, tiles, used, block, props, objs, road, keep, view: 'scene'});
  const put = (type, x, y, o) => PL.put(type, x, y, 0, o), obj = (type, x, y, v, o) => PL.put(type, x, y, v, o);
  const open = (x, y) => { const i = at(x, y); return i >= 0 && tiles[i] === T.FLOOR && !keep[i] && !used[i]; };
  const tryPut = (type, x, y, v, R) => { for (let k = 0; k < (R || 12); k++){ const dx = k ? Math.round(Math.cos(k*2.4)*Math.ceil(k/5)) : 0, dy = k ? Math.round(Math.sin(k*2.4)*Math.ceil(k/5)) : 0; if (!open(x + dx, y + dy)) continue; const q = obj(type, x + dx, y + dy, v || 0); if (q) return q; } return null; };
  // ---- cover, wreckage and the dressing of each kind
  const tree = snowy ? ['f_pine_snow', 'f_pine_snow', 'fir', 'f_birch_snow'] : ashy ? ['f_charred', 'f_deadtree', 'f_charred'] : region === 'deepweald' ? ['oak', 'f_oak', 'f_spruce', 'larch'] : region === 'gloamfen' ? ['f_willow', 'f_birch', 'f_deadtree'] : ['f_oak', 'f_tree', 'birch', 'f_pine', 'f_autumn'];
  const stone = snowy ? 'f_rock_snow' : region === 'deepweald' || region === 'gloamfen' ? 'f_rock_moss' : 'f_rocks';
  const scatter = (list, n, test) => { let k = 0; for (let a = 0; a < n*8 && k < n; a++){ const x = r.int(1, W - 2), y = r.int(1, H - 2); if (!open(x, y) || (test && !test(x, y))) continue; if (obj(r.pick(list), x, y, r.int(0, 3))) k++; } return k; };
  const nearRock = (x, y) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]){ const i = at(x + dx, y + dy); if (i >= 0 && tiles[i] === T.VOID) return true; } return false; };
  if (map === 'bf_ravine' || map === 'bf_cliff'){
    scatter(['boulder', stone, 'boulder'], 34, (x, y) => nearRock(x, y) || r() < .25);
    scatter(['scree', 'scree', 'f_rubble'], 40, nearRock); scatter([snowy ? 'krummholz' : 'f_deadbush', 'f_bush', tree[0]], 18, nearRock);
    if (map === 'bf_cliff') scatter(['cairn'], 2);
    if (snowy) scatter(['drift', 'windcrust'], 24);
  } else if (map === 'bf_fort'){
    scatter(['f_rubble_heap', 'f_rubble_heap', 'boulder'], 26, nearRock); scatter(['f_pillar_broken', 'column'], 6, (x, y) => x > 15 && x < W - 11 && y > 8 && y < H - 9);
    scatter(['f_rubble', 'f_bones', 'scree'], 30); scatter(['wagon', 'f_cart'], 3, (x, y) => x > 15); scatter([tree[0], 'f_deadbush', 'f_bush'], 14, (x, y) => x < 13 || x > W - 9 || y < 6 || y > H - 7);
    scatter(['brazier'], 2, (x, y) => x > 18 && x < W - 14 && y > 10 && y < H - 11);
  } else if (map === 'bf_arena'){
    scatter(['f_rubble_heap', 'f_pillar_broken', 'boulder'], 18, nearRock); scatter(['f_bones', 'f_rubble', 'f_skulls'], 26); scatter(['brazier'], 8, nearRock); scatter(['f_urn_broken', 'f_bonepile'], 6);
  } else if (map === 'bf_lake'){
    scatter(tree, 46, (x, y) => fk[at(x, y)] !== SFK.stone && (x < 10 || x > W - 9 || y < 7 || y > H - 7 || r() < .2));
    scatter(['serac', 'f_rock_snow', 'boulder'], 9, (x, y) => fk[at(x, y)] === SFK.stone);
    scatter(['icehole'], 4, (x, y) => fk[at(x, y)] === SFK.stone); scatter(['drift', 'windcrust', 'krummholz', 'f_rock_snow'], 40, (x, y) => fk[at(x, y)] !== SFK.stone);
  } else if (map === 'bf_burnt'){
    // the houses' shells: low walls round a plot, a door's gap; inside, rubble and a charred beam; the well on its green
    for (let k = 0; k < 9; k++){ const hx = 6 + (k % 5)*11 + r.int(-1, 2), hy = k < 5 ? 5 + r.int(0, 3) : H - 12 + r.int(0, 3), w = r.int(5, 7), h = r.int(4, 6), door = r.int(1, w - 2);
      for (let x = hx; x < hx + w; x++) for (const y of [hy, hy + h - 1]){ if (y === hy + h - 1 && x === hx + door && k < 5) continue; if (y === hy && x === hx + door && k >= 5) continue; if (open(x, y) && r() < .82) put('wall_lo', x, y, {why: 'setpiece'}); }
      for (let y = hy + 1; y < hy + h - 1; y++) for (const x of [hx, hx + w - 1]) if (open(x, y) && r() < .82) put('wall_lo', x, y, {why: 'setpiece'});
      tryPut('f_rubble_heap', hx + 2, hy + 2, 0, 4); if (r() < .6) tryPut('f_rubble', hx + w - 3, hy + h - 3, 0, 4); }
    tryPut('well', cx + 1, cy - 3, 0, 6); scatter(['wagon', 'haywain', 'f_cart'], 4, (x, y) => Math.abs(y - cy) < 7); scatter(['f_charred', 'f_deadtree', 'f_charred'], 18);
    scatter(['campfire'], 3, (x, y) => Math.abs(y - cy) > 4); scatter(['woodstack', 'f_rubble', 'f_bones'], 12);
  } else {      // bf_clearing
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const e = Math.hypot((x + .5 - cx)/(W/2 - 6), (y + .5 - cy)/(H/2 - 5)); if (e > 1 && open(x, y) && r() < .5) obj(r.pick(tree), x, y, 0); }
    scatter(['nurselog', 'f_log', 'f_log', 'nurselog'], 14, (x, y) => Math.hypot((x + .5 - cx)/(W/2 - 6), (y + .5 - cy)/(H/2 - 5)) < .95);
    scatter(['f_stump', 'f_stump', 'boulder', stone], 18); scatter(['woodstack'], 2); scatter(['f_fern', 'f_bush', 'f_tallgrass'], 30);
  }
  // everywhere out of doors: a little undergrowth, ground marks by the weather and the country
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (tiles[i] !== T.FLOOR || used[i]) continue; const q = r();
    if (under){ if (q < .05) decal(r.pick(['d_rubble', 'd_crack', 'd_bones', 'd_stain']), x, y); continue; }
    if (q < .03 && !keep[i]) put(snowy ? 'drift' : ashy ? 'f_deadbush' : r.pick(['f_tallgrass', 'f_fern', 'f_bush']), x, y);
    else if (q < .09) decal(snowy ? r.pick(['d_snow0', 'd_snow1']) : ashy ? r.pick(['d_ash', 'd_ash', 'd_dirt']) : r.pick(['d_weeds', 'd_leaves', 'd_dirt', 'd_moss']), x, y); }
  // where the beast's pack comes from: the ways in that are not the hunters' own, near their edge
  spots.cover = ways.slice(1).map(p => [Math.max(1.5, Math.min(W - 1.5, p[0] + .5)), Math.max(1.5, Math.min(H - 1.5, p[1] + .5))]);
  if (!spots.cover.length) spots.cover = [spots.end.slice()];
  spots.north = [spots.mid[0] + 2, spots.mid[1] - 4]; spots.south = [spots.mid[0] + 2, spots.mid[1] + 4]; spots.ways = ways.map(p => p.slice());
  const d = {W, H, tiles, block, fk, wk, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.slice(), hide: null, lastFloor: false, kind: 'scene', map, under, region, field: true,
    rock: under ? 'deep' : snowy ? 'snow' : ashy ? 'ash' : region === 'deepweald' || region === 'gloamfen' ? 'moss' : 'plain',
    bg: under ? '#0c0a10' : snowy ? '#3c4048' : ashy ? '#2a2420' : '#1c2816',
    rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}], roomOf: new Int16Array(W*H), start: spots.start, stairs: null, exit: -1, spots, road, line: null, ford: [], stream: null};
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
