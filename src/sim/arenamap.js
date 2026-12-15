/* The Guild Tourney's ground at Highmoor (iq-m5-404, the oval arena; the owner, 15 Dec: "no 2D like some previews ive seen
   before, if there is a jousting it should be all in the same instance design as a map or camp would"): one ground laid
   through the World Builder's placer like a camp or a town, its props in 3D: the ring (the King's sand, an oval laid long
   across the eye, inside a painted barrier) with the King's stand at its head and grandstands on its shoulders; the lists
   to the east with the tilt down the middle, their stands, the herald's box, the heralds' board and the horse lines; the
   guilds' pavilions in a row on the near side with the stalls between them; the squires' camp and the archery range to
   the west; footpaths (d.walks, smooth segments the ground painter lays, view/ground.js) and trees round about.
   The ring is laid in the screen's own axes (u across, v into the picture: u = (x - y)/√2, v = (x + y)/√2), so it is drawn
   as an oval and its gates stand at the left and right ends; d.ring carries its measures, d.ground the rest of the layout.
   Maps: 'oval' (the bouts and the beast round: only the ring's sand is walked, cell for cell as in the old oval arena, so
   every bout is fought exactly as before) and 'grounds', 'grounds_lists', 'grounds_range' (the day's other doings walk
   the whole ground, view/tourneyclips.js). Seeded only for its marks and dressing: the same ground every time. */
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { lightSpec, lightOf } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';
import { faced } from '../world/catalogue.js';

const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};      // (sim/scene.js SFK)
/* A, B: the sand's half length and half depth in cells (the podium wall's foot); tiers of the stands and their depth in
   cells; the podium wall's height and each tier's rise in pixels (the view's); the map's size */
export const ARENA = {A: 17, B: 11, tiers: 7, tier: 1.15, podium: 18, rise: 9, M: 52, gate: 2.2};
/* the tourney ground's measures (cells; in the ring's own axes u, v unless said): the map, the ring's middle on it (whole
   cells from the oval arena's, so a bout is fought cell for cell as it was there), the rail's distance past the sand, the
   lists' middle and half length, the horse line, the range, the pavilions, the stalls, the walk along the tents, the
   grandstands on the ring's shoulders [u, v, turn], the trees round about (at most; never where |v| < wood[0] between
   u wood[1] and wood[2]) */
export const GROUND = {W: 118, H: 120, cx: 54, cy: 60, rail: 1.4, lists: [35, -4], listLen: 13, horseLine: [25, 9.5], range: [-33, 3], walkV: 15.4,
  tents: [[-26, 19.6], [-18, 20.4], [-10, 20.8], [-2, 21], [6, 20.8], [14.4, 20.6], [22, 19.6], [30.5, 17.6]], stalls: [[-22.2, 16.9], [-6.2, 17.4], [9.8, 17.4], [25.8, 16.4]],
  ringStands: [[-15.5, -14, 1], [15.5, -14, 0]], king: [0, -17.6], squires: [-31, -11], trees: 80, wood: [25.5, -45, 53]};
/* the maps built here: 'oval' (the bouts and the beast round, fought in the ring) and the same ground walked whole for the
   day's other doings (view/tourneyclips.js), each starting the Company where its clip begins: 'grounds' at the «G»'s
   pavilion, 'grounds_lists' at the way into the lists, 'grounds_range' behind the archers' line */
export const GROUND_STARTS = {grounds: 'tent', grounds_lists: 'gapS', grounds_range: 'shootB'};
export const OVAL_MAPS = new Set(['oval', ...Object.keys(GROUND_STARTS)]);
const R2 = Math.SQRT2;
/* a point of the oval's own axes in the map's cells */
export const ovalXY = (o, u, v) => [o.cx + (u + v)/R2, o.cy + (v - u)/R2];
export const ovalUV = (o, x, y) => [((x - o.cx) - (y - o.cy))/R2, ((x - o.cx) + (y - o.cy))/R2];
/* how far out a cell is: 1 on the podium wall's foot, the stands beyond */
export const ovalR = (o, x, y) => { const [u, v] = ovalUV(o, x, y); return Math.hypot(u/o.A, v/o.B); };

export function buildArena(seed, map, land){
  const G = GROUND, W = G.W, H = G.H, r = rng(hashSeed('arena', seed, 'oval'));      // (the sand's marks by the same stream whatever the map: one ground)
  const tiles = new Uint8Array(W*H).fill(T.FLOOR), fk = new Uint8Array(W*H).fill(SFK.grass), wk = new Uint8Array(W*H).fill(2), sky = new Uint8Array(W*H).fill(1);
  const block = new Uint8Array(W*H), used = new Uint8Array(W*H), road = new Uint8Array(W*H), props = [], decals = [], objs = [];
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x;
  const o = {cx: G.cx, cy: G.cy, A: ARENA.A, B: ARENA.B, tiers: ARENA.tiers, tier: ARENA.tier, podium: ARENA.podium, rise: ARENA.rise, gate: ARENA.gate, rail: GROUND.rail};
  const sand = new Uint8Array(W*H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y), [u, v] = ovalUV(o, x + .5, y + .5), e = Math.hypot(u/o.A, v/o.B);
    // the ring's sand: every cell the oval's edge passes over is sand under the rail's foot (so no ragged cell edge shows
    // between the sand and the rail), but only the cells wholly inside it are walked on (as the oval arena's was)
    if (Math.hypot(u/(o.A + .75), v/(o.B + .75)) <= 1){ fk[i] = SFK.sand; sand[i] = 1; if (e > .97) block[i] = 1; }
    else if (Math.hypot(u/(o.A + o.rail + 1.2), v/(o.B + o.rail + 1.2)) <= 1){ used[i] = 1; block[i] = 1; } }      // the ring's rail and the folk along it: nobody's way
  const PL = placer({W, H, tiles, used, block, props, objs, road, view: 'scene'});
  const obj = (type, x, y, v, oo) => PL.put(type, x, y, v, Object.assign({face: null}, oo || {}));
  const P = (u, v) => ovalXY(o, u, v), cell = (u, v) => P(u, v).map(Math.floor);
  // the sand's marks: raked lines and old scuffs, never in rows
  for (let k = 0; k < 70; k++){ const a = r.range(0, 6.283), q = Math.sqrt(r()) * .9, [x, y] = cell(Math.cos(a)*o.A*q, Math.sin(a)*o.B*q), i = at(x, y); if (i >= 0 && sand[i] && !block[i]) decals.push({c: x, r: y, type: r.pick(['d_dirt', 'd_dirt', 'd_stain', 'd_crack'])}); }
  // at each gate: a weapon rack and a brazier either side of the way in, against the rail
  for (const s of [-1, 1]){ for (const dv of [-3.2, 3.2]){ const [x, y] = cell(s*(o.A - 1.6), dv); PL.put(dv < 0 ? 'weaponrack' : 'brazier', x, y, s < 0 ? 0 : 2); } }
  const spots = {};
  spots.start = P(-(o.A - 2.2), .3); spots.end = spots.start.slice();
  spots.set = P(o.A - 3.2, .3);                      // the other side's gate
  spots.mid = P(-3, .8);                             // where ours draw up
  spots.board = P(0, -(o.B - 2.4));                  // the herald, below his box
  spots.north = P(-3.5, -(o.B - 2.6)); spots.south = P(1.5, o.B - 2.6);
  spots.pit = P(0, 0);                               // where a beast is loosed
  spots.cover = [P(o.A - 3.2, -2), P(o.A - 3.2, 2.4)];
  const gd = layGround(seed, o, {W, H, at, tiles, fk, block, used, sand, decals, objs, PL, obj, P, road});
  // the bouts and the beast round ('oval'): the ring alone is walked, everything past its rail is out of the fight's reach,
  // so a bout is fought exactly as it was in the oval arena; the day's other doings ('grounds', view/tourneyclips.js) walk
  // the whole ground, in and out of the ring by its two gates
  spots.king = P(0, -(o.B - 1.9));                   // before the King's stand, where the champions are crowned
  if (map !== 'oval'){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (!sand[i] && used[i] && !gd.foot[i]) { used[i] = 0; block[i] = gd.foot[i] ? 1 : 0; } }
    for (const s of [-1, 1]) for (let du = -2.6; du <= GROUND.rail + 2.6; du += .25) for (let dv = -1.3; dv <= 1.3; dv += .25){ const [x, y] = cell(s*(o.A - 1 + du), dv), i = at(x, y); if (i >= 0 && !gd.foot[i]) block[i] = 0; }
    Object.assign(spots, gd.spots); spots.start = spots.end = (spots[GROUND_STARTS[map]] || spots.tent).slice(); }
  else for (let i = 0; i < W*H; i++) if (!sand[i]){ block[i] = 1; used[i] = 1; }
  for (const k of Object.keys(spots)) if (Array.isArray(spots[k]) && typeof spots[k][0] === 'number') spots[k] = spots[k].map(z => Math.round(z*100)/100);
  const d = {W, H, tiles, block, fk, wk, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.filter(q => q.low), hide: null, lastFloor: false, kind: 'scene', map, under: false, region: (land && land.region) || 'heartland',
    rock: 'plain', bg: '#2a3a22', rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}], roomOf: new Int16Array(W*H), start: spots.start, stairs: null, exit: -1, spots, road, line: null, ford: [], stream: null,
    ring: o, ground: gd.ground, walks: gd.ground.walks};
  d.olights = []; for (const q of objs){ const ls = lightSpec(q.type); if (ls) d.olights.push({type: q.type, x: q.x + q.w/2, y: q.y + q.h/2, light: lightOf(q.type) || ls.k, z: ls.z}); }
  keepLedger('scene', seed + '/' + map, PL, d);
  return d;
}
/* Highmoor's tourney ground round the ring (the owner, 15 Dec: "if there is a jousting it should be all in the same
   instance design as a map or camp would"): in the ring's own axes (u across the eye, v into it; the ring's middle 0, 0)
   - the lists to the east: the tilt barrier down the middle of a sanded strip along the map's x, palings along its sides,
     the King's stand and two grandstands on its far side facing the tilt, the heralds' board of champions at its near
     corner, a lance rack and a mounting block at each end;
   - the ring's far arc: grandstands on both shoulders facing the sand, the herald's box at the top of the arc;
   - the guilds' pavilions in a row along the near side, eight, each with its banner pole (the view hangs each guild's
     colours on its own, view/tourneyground.js), the «G»'s nearest the ring's west gate;
   - the horse lines by the lists' west end: hitching rails, a trough and hay; the archery butts to the west: four straw
     butts at the end of a mown range, its shooting line marked;
   - food stalls along the walk between the ring and the pavilions, the walks themselves trodden to bare earth, trees and
     bushes round the edges of the ground.
   Everything placed through the World Builder's placer (src/world/place.js). The people, the horses and what moves are
   the view's (view/tourneyground.js), drawn where this says: g.ground. foot: the cells something stands on */
const segD = (x0, y0, x1, y1, x, y) => { const dx = x1 - x0, dy = y1 - y0, l2 = dx*dx + dy*dy || 1e-9, t = Math.max(0, Math.min(1, ((x - x0)*dx + (y - y0)*dy)/l2)); return Math.hypot(x - x0 - dx*t, y - y0 - dy*t); };
function layGround(seed, o, M){ const {W, H, at, fk, block, used, sand, decals, objs, PL, obj, P} = M, r = rng(hashSeed('tourneyground', seed)), foot = new Uint8Array(W*H);
  const put = (type, x, y, v, oo) => { const q = obj(type, x, y, v, oo); if (q) for (let yy = q.y; yy < q.y + q.h; yy++) for (let xx = q.x; xx < q.x + q.w; xx++){ const i = at(xx, yy); if (i >= 0) foot[i] = 1; } return q; };
  const R = (u, v) => P(u, v).map(Math.round), soil = (x, y, k) => { const i = at(x, y); if (i >= 0 && !sand[i]) fk[i] = k; };
  // a trodden walk: a smooth footpath from a to b (drawn from its middle line by view/ground.js, never cell by cell, so a
  // walk across the cells is no staircase); the cells under it stay grass for the sim, which walks anywhere on the ground
  const walks = [], walk = (a, b, w) => walks.push([+a[0].toFixed(2), +a[1].toFixed(2), +b[0].toFixed(2), +b[1].toFixed(2), +(w*.75 + .35).toFixed(2)]);
  const g = {lists: null, butts: [], tents: [], stands: [], stalls: [], rails: [], king: null, herald: null, board: null, horses: [], trees: 0, walks: null};
  // the lists: a sanded strip along x, the tilt down its middle
  const [lx, ly] = R(GROUND.lists[0], GROUND.lists[1]), L = GROUND.listLen, x0 = lx - L, x1 = lx + L;
  for (let y = ly - 4; y <= ly + 4; y++) for (let x = x0 - 6; x <= x1 + 6; x++){ const e = Math.max(0, x0 - 1 - x, x - x1 - 1); if (Math.hypot(e*1.1, (y - ly)*(e ? 1.05 : 1)) <= 4.6) soil(x, y, SFK.sand); }      // (its ends rounded off where the horses turn)
  for (let x = lx - L + 3; x <= lx + L - 3; x++) put('tiltrail', x, ly, x & 1);
  for (let x = x0 - 2; x <= x1 + 2; x++){ put('paling', x, ly - 5, 0); if (Math.abs(x - lx) > 1) put('paling', x, ly + 5, 0); }      // (a gap in the near paling: the way in from the walk)
  g.lists = {lx, ly, x0, x1, y0: ly - 4, y1: ly + 4, tilt: [lx - L + 3, lx + L - 3]};
  put('weaponrack', x0 - 1, ly + 2, 0); put('weaponrack', x1 + 1, ly - 3, 0);      // the lance racks at each end
  // the far side: the King's stand in the middle, a grandstand each side, all facing the tilt (+y)
  g.herald = put('heraldbox', lx - 1, ly - 9, faced(0, 0)); for (const dx of [-8, 3]){ const q = put('grandstand', lx + dx, ly - 9, faced(dx < 0 ? 1 : 2, 0)); if (q) g.stands.push({x: q.x, y: q.y, w: q.w, h: q.h, rot: 0, k: 'lists'}); }
  g.board = put('heraldboard', x1 - 1, ly + 7, faced(0, 0));
  // the ring's far arc: grandstands on its shoulders facing the sand, the herald's box at its top
  for (const [u, v, rot] of GROUND.ringStands){ const [x, y] = R(u, v), w = rot & 1 ? 3 : 5, h = rot & 1 ? 5 : 3, q = put('grandstand', x - (w >> 1), y - (h >> 1), faced(u < 0 ? 2 : 3, rot)); if (q) g.stands.push({x: q.x, y: q.y, w: q.w, h: q.h, rot, k: 'ring'}); }
  { const [x, y] = R(GROUND.king[0], GROUND.king[1]); g.king = put('kingstand', x - 3, y - 2, faced(0, 0)); }      // the King's stand at the top of the ring's far arc
  // the guilds' pavilions, ours first (nearest the west gate), each with its banner pole
  GROUND.tents.forEach(([u, v], slot) => { const [x, y] = R(u, v), q = put('pavilion', x - 2, y - 2, faced(slot & 1, 0));
    if (q){ const pole = put('bannerpole', q.x + 5, q.y + 4, 0); g.tents.push({slot, x: q.x, y: q.y, door: [q.x + 2.5, q.y + 5.6], pole: pole ? [pole.x + .5, pole.y + .5] : null}); } });
  // the horse lines by the lists' west end, the trough and the hay
  { const [hx, hy] = R(GROUND.horseLine[0], GROUND.horseLine[1]); for (let k = 0; k < 3; k++){ const q = put('hitchrail', hx + k*3, hy, faced(0, 0)); if (q) g.rails.push({x: q.x, y: q.y}); }
    put('trough', hx + 1, hy + 3, faced(0, 0)); put('haystack', hx + 9, hy - 1, 0); g.horses = [[hx + 1, hy + 1.6], [hx + 4, hy + 1.6], [hx + 7, hy + 1.6]]; }
  // the archery butts to the west: four butts at the end of the range, the line twelve paces off
  { const [ax, ay] = R(GROUND.range[0], GROUND.range[1]); for (let k = 0; k < 4; k++){ const q = put('target', ax + 7, ay - 3 + k*2, faced(0, 2))      /* (turned so its round straw boss reads as a butt from the stands, its painted face toward the range; edge-on it read as a deer) */; if (q) g.butts.push([q.x + .5, q.y + .5]); }
    for (let x = ax - 8; x <= ax + 8; x++){ put('paling', x, ay - 5, 0); put('paling', x, ay + 5, 0); } for (let y = ay - 3; y <= ay + 3; y++) soil(ax - 6, y, SFK.sand);
    g.range = {ax, ay, line: ax - 6, x0: ax - 8, x1: ax + 8, y0: ay - 4, y1: ay + 4}; }
  // the food stalls along the walk between the ring and the pavilions
  for (const [u, v] of GROUND.stalls){ const [x, y] = R(u, v), q = put('stall', x, y, faced(Math.abs(Math.round(u*7)) % 5, 0)); if (q) g.stalls.push({x: q.x, y: q.y}); }
  // the squires' and grooms' camp behind the ring's west shoulder: ridge tents round a cook fire, a baggage wagon, firewood and stores
  { const [sx, sy] = R(GROUND.squires[0], GROUND.squires[1]); g.camp = {x: sx, y: sy};
    for (const [dx, dy, v] of [[-4, -3, 0], [1, -4, 1], [-5, 2, 2], [3, 1, 3]]) put('tent', sx + dx, sy + dy, faced(v, dx < 0 ? 1 : 0));
    put('campfire', sx - 1, sy, 0); put('wagon', sx + 1, sy + 4, faced(1, 0)); put('firewood', sx - 2, sy + 3, 0); put('barrelstack', sx + 4, sy - 1, 1); put('cratestack', sx - 6, sy - 1, 2);
    for (let y = sy - 4; y <= sy + 5; y++) for (let x = sx - 6; x <= sx + 5; x++) if (Math.hypot((x - sx + .5)/6, (y - sy - .5)/5) <= 1) soil(x, y, SFK.sand); }      // (the camp's trodden ground, its edge softened by the ground's painter)
  // the walks trodden to bare earth: from each pavilion to the ring's near gate, along the front of the tents, to the lists' gap and to the butts' line
  const gw = R(-(o.A + 3), 1.2), ge = R(o.A + 3, 1.2), wkN = R(0, GROUND.walkV);
  walk(gw, R(-(o.A + 3), GROUND.walkV), 1); walk(ge, R(o.A + 3, GROUND.walkV), 1); walk(R(GROUND.tents[0][0] - 6, GROUND.walkV), R(GROUND.tents[GROUND.tents.length - 1][0] + 4, GROUND.walkV), 1.2);
  for (const t of g.tents) walk(t.door, [t.door[0], t.door[1] + 1.5], 1); walk(R(GROUND.lists[0] - 6, GROUND.walkV), [lx, ly + 5.5], 1); walk([lx, ly + 5.5], [lx, ly + 4], 1);
  walk(R(GROUND.range[0] + 4, GROUND.walkV), [g.range.line - 1, g.range.ay + 5.5], 1); walk(R(-6, -(o.B + o.rail + 1.6)), R(6, -(o.B + o.rail + 1.6)), .8);
  for (let k = 0; k < 160; k++){ const x = Math.floor(r.range(2, W - 2)), y = Math.floor(r.range(2, H - 2)), i = at(x, y); if (i < 0 || sand[i] || used[i] || foot[i]) continue; decals.push({c: x, r: y, type: fk[i] === SFK.sand ? r.pick(['d_dirt', 'd_mud', 'd_straw']) : r.pick(['d_weeds', 'd_moss', 'd_leaves', 'd_dirt'])}); }
  // trees and bushes round the edges of the ground, kept off the walks and the crowd's places
  const busy = (x, y) => { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++){ const i = at(x + dx, y + dy); if (i < 0) continue; if (sand[i] || used[i] || foot[i] || fk[i] === SFK.sand) return true; } return walks.some(([x0, y0, x1, y1, hw]) => segD(x0, y0, x1, y1, x + .5, y + .5) < hw + 2.5); };
  for (let k = 0; k < 260 && g.trees < GROUND.trees; k++){ const x = Math.floor(r.range(1, W - 3)), y = Math.floor(r.range(1, H - 3)), [u, v] = ovalUV(o, x + .5, y + .5);
    if (Math.abs(v) < GROUND.wood[0] && u > GROUND.wood[1] && u < GROUND.wood[2] && (k % 9 || Math.abs(v) < 14) || busy(x, y)) continue;      /* (a tree here and there among the tents, never by the ring) */ if (put(r.pick(['oak', 'oak', 'birch', 'willow']), x, y, r.int ? r.int(0, 3) : 0)) g.trees++; }
  // where the clips walk (view/tourneyclips.js): from our pavilion's door to the west gate, into the ring and out; to the
  // horse line and the lists' ends; before the King's stand; to the archers' line
  const t0 = g.tents[0] || {door: R(-26, 16)}, A = g.range;
  const spots = {tent: [t0.door[0], t0.door[1] + .8], gate: P(-(o.A + 3.4), .6), ring: P(-(o.A - 2.2), .3), mid: P(-(o.A + 3.4), .6),
    mount: [g.horses[0][0] + .5, g.horses[0][1] + 1.2], board: [lx + 3.5, ly + 6.2], north: [lx - 6, ly + 6.5], south: [lx + 6, ly + 6.5],
    gapS: [lx + .5, ly + 6.6], lwest: [x0 + 1.5, ly + 2.2], least: [x1 - 1.5, ly - 2.2], shoot: [A.line + .5, A.ay + .5], shootB: [A.line - 2.5, A.ay + 4]};
  for (let k = 0; k < 4; k++) spots['lane' + k] = [A.line + .2, A.ay - 2.5 + 2*k];      // (the archers' four lanes, one butt each)
  g.butts.forEach((b, k) => { spots['butt' + k] = [b[0] - .9, b[1]]; });      // (before each butt's painted face: where the archery's straw is struck, sim/tourneyevents.js, 15 Dec)
  g.walks = walks; return {foot, spots, ground: g}; }
/* the arena's measures (the policing): the sand walked from our gate to theirs and to the middle; open cells; every spot on it */
export function arenaReport(d){ const {W, H} = d, ok = i => d.tiles[i] === T.FLOOR && !d.block[i], seen = new Uint8Array(W*H), q = [], s = d.spots;
  const id = p => Math.floor(p[1])*W + Math.floor(p[0]), i0 = id(s.start); if (ok(i0)){ seen[i0] = 1; q.push(i0); }
  while (q.length){ const i = q.pop(), x = i % W, y = (i - x)/W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny*W + nx; if (!seen[j] && ok(j)){ seen[j] = 1; q.push(j); } } }
  let open = 0; for (let i = 0; i < W*H; i++) if (seen[i]) open++;
  const bad = Object.entries(s).filter(([k, p]) => k !== 'cover' && Array.isArray(p) && typeof p[0] === 'number' && !seen[id(p)]).map(([k]) => k).concat((s.cover || []).filter(p => !seen[id(p)]).map(() => 'cover'));
  return {open, bad, outside: [...Array(W*H).keys()].some(i => seen[i] && ovalR(d.ring, i % W + .5, Math.floor(i/W) + .5) > 1.02)}; }
