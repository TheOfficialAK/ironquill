/* The Guild Tourney's oval arena at Highmoor (iq-m5-404; the user, 12 Dec: "the oval arena should be large enough so we
   feel the depth. and perhaps have crowds and stuff overlooking"): the King's sand, an oval laid long across the eye, ringed
   by a stone podium wall and the tiers of the stands rising away behind it, a gate at each end where the fours come in.
   The sim's part is only the ground: the sand floor the fights walk on (FLOOR, sanded), the stands' ring (VOID: nobody
   walks there; the view draws the tiers along the true oval, view/arenabowl.js, never cell by cell) and the paved square
   outside it (cobble, out of reach). The oval is laid in the screen's own axes (u across, v into the picture: u = (x - y)/√2,
   v = (x + y)/√2), so it is drawn as an oval and its gates stand at the left and right ends.
   d.oval carries the measures the view needs. Seeded only for its floor marks: the same arena every time, as a real one is. */
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { lightSpec, lightOf } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';

const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};      // (sim/scene.js SFK)
/* A, B: the sand's half length and half depth in cells (the podium wall's foot); tiers of the stands and their depth in
   cells; the podium wall's height and each tier's rise in pixels (the view's); the map's size */
export const ARENA = {A: 17, B: 11, tiers: 7, tier: 1.15, podium: 18, rise: 9, M: 52, gate: 2.2};
export const OVAL_MAPS = new Set(['oval']);
const R2 = Math.SQRT2;
/* a point of the oval's own axes in the map's cells */
export const ovalXY = (o, u, v) => [o.cx + (u + v)/R2, o.cy + (v - u)/R2];
export const ovalUV = (o, x, y) => [((x - o.cx) - (y - o.cy))/R2, ((x - o.cx) + (y - o.cy))/R2];
/* how far out a cell is: 1 on the podium wall's foot, the stands beyond */
export const ovalR = (o, x, y) => { const [u, v] = ovalUV(o, x, y); return Math.hypot(u/o.A, v/o.B); };

export function buildArena(seed, map, land){
  const {M} = ARENA, W = M, H = M, r = rng(hashSeed('arena', seed, map));
  const tiles = new Uint8Array(W*H).fill(T.VOID), fk = new Uint8Array(W*H).fill(SFK.cobble), wk = new Uint8Array(W*H).fill(2), sky = new Uint8Array(W*H).fill(1);
  const block = new Uint8Array(W*H), used = new Uint8Array(W*H), road = new Uint8Array(W*H), props = [], decals = [], objs = [];
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x;
  const o = {cx: W/2, cy: H/2, A: ARENA.A, B: ARENA.B, tiers: ARENA.tiers, tier: ARENA.tier, podium: ARENA.podium, rise: ARENA.rise, gate: ARENA.gate};
  const outA = o.A + o.tiers*o.tier, outB = o.B + o.tiers*o.tier;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y), [u, v] = ovalUV(o, x + .5, y + .5), e = Math.hypot(u/o.A, v/o.B), eo = Math.hypot(u/(outA + .8), v/(outB + .8));
    // the sand: every cell the oval's edge passes over is sand under the wall's foot (so no ragged cell edge ever shows
    // between the floor and the wall), but only the cells wholly inside it are walked on
    if (Math.hypot(u/(o.A + .75), v/(o.B + .75)) <= 1){ tiles[i] = T.FLOOR; fk[i] = SFK.sand; if (e > .97) block[i] = 1; }
    else if (eo > 1){ tiles[i] = T.FLOOR; fk[i] = SFK.cobble; block[i] = 1; used[i] = 1; }      // the square outside the stands: paved, out of reach
    else used[i] = 1; }
  const PL = placer({W, H, tiles, used, block, props, objs, road, view: 'scene'});
  const obj = (type, x, y, v, oo) => PL.put(type, x, y, v, oo);
  const P = (u, v) => ovalXY(o, u, v), cell = (u, v) => P(u, v).map(Math.floor);
  // the sand's marks: raked lines and old scuffs, never in rows
  for (let k = 0; k < 70; k++){ const a = r.range(0, 6.283), q = Math.sqrt(r()) * .9, [x, y] = cell(Math.cos(a)*o.A*q, Math.sin(a)*o.B*q), i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !block[i]) decals.push({c: x, r: y, type: r.pick(['d_dirt', 'd_dirt', 'd_stain', 'd_crack'])}); }
  // at each gate: a weapon rack and a brazier either side of the way in, set back against the wall
  for (const s of [-1, 1]){ for (const dv of [-3.2, 3.2]){ const [x, y] = cell(s*(o.A - 1.6), dv); obj(dv < 0 ? 'weaponrack' : 'brazier', x, y, s < 0 ? 0 : 2); } }
  const spots = {};
  spots.start = P(-(o.A - 2.2), .3); spots.end = spots.start.slice();
  spots.set = P(o.A - 3.2, .3);                      // the other side's gate
  spots.mid = P(-3, .8);                             // where ours draw up
  spots.board = P(0, -(o.B - 2.4));                  // the herald, below the King's box
  spots.north = P(-3.5, -(o.B - 2.6)); spots.south = P(1.5, o.B - 2.6);
  spots.pit = P(0, 0);                               // where a beast is loosed
  spots.cover = [P(o.A - 3.2, -2), P(o.A - 3.2, 2.4)];
  for (const k of Object.keys(spots)) if (Array.isArray(spots[k]) && typeof spots[k][0] === 'number') spots[k] = spots[k].map(z => Math.round(z*100)/100);
  // the near rows (the crowd the view draws as people, view/world.js d.crowd): along the near parapet, standing and
  // cheering; the rest of the stands is baked with the tiers (view/arenabowl.js)
  const crowd = [], LOOKS = ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_man_d', 'tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_woman_d', 'tf_merchant', 'tf_noble_m', 'tf_noble_f', 'tf_farmer', 'tf_elder', 'tf_child_a', 'tf_child_b', 'tf_scholar', 'tf_wench'];
  for (let k = 0; k < 64; k++){ const a = .25 + k/63*(Math.PI - .5), hz = (hashSeed('arenacrowd', k) % 1000)/1000; if (hz < .18) continue;
    const [x, y] = P(Math.cos(a)*(o.A + .55), Math.sin(a)*(o.B + .55)); crowd.push({x, y, z: Math.round(o.podium*.45), look: LOOKS[hashSeed('arenalook', k) % LOOKS.length], flip: Math.cos(a) > 0, ph: hz*6.3}); }
  const d = {W, H, tiles, block, fk, wk, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.slice(), hide: null, lastFloor: false, kind: 'scene', map, under: false, region: (land && land.region) || 'heartland',
    rock: 'plain', bg: '#2a2620', rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}], roomOf: new Int16Array(W*H), start: spots.start, stairs: null, exit: -1, spots, road, line: null, ford: [], stream: null,
    oval: o, crowd};
  d.olights = []; for (const q of objs){ const ls = lightSpec(q.type); if (ls) d.olights.push({type: q.type, x: q.x + q.w/2, y: q.y + q.h/2, light: lightOf(q.type) || ls.k, z: ls.z}); }
  keepLedger('scene', seed + '/' + map, PL, d);
  return d;
}
/* the arena's measures (the policing): the sand walked from our gate to theirs and to the middle; open cells; every spot on it */
export function arenaReport(d){ const {W, H} = d, ok = i => d.tiles[i] === T.FLOOR && !d.block[i], seen = new Uint8Array(W*H), q = [], s = d.spots;
  const id = p => Math.floor(p[1])*W + Math.floor(p[0]), i0 = id(s.start); if (ok(i0)){ seen[i0] = 1; q.push(i0); }
  while (q.length){ const i = q.pop(), x = i % W, y = (i - x)/W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny*W + nx; if (!seen[j] && ok(j)){ seen[j] = 1; q.push(j); } } }
  let open = 0; for (let i = 0; i < W*H; i++) if (seen[i]) open++;
  const bad = Object.entries(s).filter(([k, p]) => k !== 'cover' && Array.isArray(p) && typeof p[0] === 'number' && !seen[id(p)]).map(([k]) => k).concat((s.cover || []).filter(p => !seen[id(p)]).map(() => 'cover'));
  return {open, bad, outside: [...Array(W*H).keys()].some(i => seen[i] && ovalR(d.oval, i % W + .5, Math.floor(i/W) + .5) > 1.02)}; }
