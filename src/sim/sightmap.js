/* The sights' own places (457+, his ask: "a reason the company needs to visit such places ... life never even see the
   instance of the place"): each sight the Company stops at is a small map of its own here, one builder a sight, handed out
   by sim/scene.js buildArea by the map's name ('st_' and the sight's id). A new sight's place is a row in SIGHT_MAPS.

   Laid out by u (down the screen, sixteen pixels a step) and v (across it, thirty-two), so a place is drawn to the phone's
   shape: at(u, v) is the cell. Placed through the World Builder's placer from the catalogue; seeded, the sim walks it, the
   view only draws it. d.sight is what the view plays there (view/sightview.js): never read by the sim. */
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { lightSpec, lightOf, faced } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';
import { downsMaps } from './downsightmaps.js';

const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};      // (sim/scene.js SFK)
const uv = (u, v) => [u + v, u - v];

/* a blank place and the hands to lay it with */
function ground(seed, id, W, H, fill){
  const r = rng(hashSeed('sightplace', id, seed)), tiles = new Uint8Array(W*H).fill(fill), fk = new Uint8Array(W*H).fill(SFK.sand), wk = new Uint8Array(W*H).fill(4), sky = new Uint8Array(W*H);
  const block = new Uint8Array(W*H), used = new Uint8Array(W*H).fill(fill === T.FLOOR ? 0 : 1), road = new Uint8Array(W*H), props = [], decals = [], objs = [], keep = new Set();
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x;
  const PL = placer({W, H, tiles, used, block, props, objs, road, view: 'scene'});
  const clear = i => i >= 0 && tiles[i] === T.FLOOR && !used[i] && !block[i] && !keep.has(i);
  /* a piece as near (u, v) as it will go, off the beats' spots */
  const set = (type, u, v, f, o, R = 40) => { const [x0, y0] = uv(u, v).map(Math.round); for (let k = 0; k < R; k++){ const a = k*2.4, m = Math.sqrt(k)*.8, x = x0 + Math.round(Math.cos(a)*m), y = y0 + Math.round(Math.sin(a)*m); if (!clear(at(x, y))) continue; const q = PL.put(type, x, y, f || 0, o); if (q) return q; } return null; };
  const keepAt = (p, R = 1) => { for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) keep.add(at(Math.floor(p[0]) + x, Math.floor(p[1]) + y)); };
  const done = (o, name) => { const d = Object.assign({W, H, tiles, block, fk, wk, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.slice(), hide: null, lastFloor: false, kind: 'scene', map: 'st_' + id, under: false, region: 'heartland', rock: 'plain', bg: '#0c0a10',
      rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}], roomOf: new Int16Array(W*H), stairs: null, exit: -1, road, line: null, ford: [], stream: null}, o); d.start = d.spots.start;
    d.olights = (o.olights || []); for (const q of objs){ const ls = lightSpec(q.type); if (ls) d.olights.push({type: q.type, x: q.x + q.w/2, y: q.y + q.h/2, light: lightOf(q.type) || ls.k, z: ls.z}); }
    keepLedger('scene', seed + '/' + id, PL, d); return d; };
  return {r, W, H, tiles, fk, wk, sky, block, used, props, decals, objs, at, PL, set, keep, keepAt, clear, done}; }

/* GULL HOLE: a great sea cave under the cliffs west of Gullhaven, open to the sea along its whole front. The tide comes in
   down its west side to a pool, under the hole in the roof that gives it its name (daylight, or the moon, and the gulls);
   shingle up its east side, bare rock at the back with a dry shelf over the pool, the wreckers' old rings and stores, and
   the foot of the stair they cut. */
function gullhole(seed){
  const W = 70, H = 70, G = ground(seed, 'gullhole', W, H, T.VOID), {r, tiles, fk, used, decals, at, set, keepAt} = G;
  const ph = [0, 1, 2, 3].map(() => r.range(0, 6.3)), BACK = 14, MOUTH = 31, POOL = [21.4, -2.7];
  const wob = (u, k) => .55*Math.sin(u*.62 + ph[k]) + .35*Math.sin(u*1.37 + ph[k + 1]);
  const half = u => u < MOUTH ? 2.9 + 2.9*Math.sin(Math.min(1, (u - BACK)/9)*Math.PI/2) - (u > 25 ? (u - 25)*.12 : 0) : 5.1 + (u - MOUTH)*1.25;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const u = (x + y + 1)/2, v = (x - y)/2, i = at(x, y); { const X = (x >> 1)*2 + 1, Y = (y >> 1)*2 + 1, U = (X + Y)/2, V = (X - Y)/2; if (U < BACK + Math.abs(V)*.45) continue; }
    { const X = (x >> 1)*2 + 1, Y = (y >> 1)*2 + 1, U = (X + Y)/2, V = (X - Y)/2; if (V < -half(U) + wob(U, 0) || V > half(U) + wob(U, 1)) continue; }      // (the rock's faces run two cells at least, never a saw's teeth)
    // the tide's edge: down the west side as far as the pool, slack round it, and across the whole front outside
    const pool = Math.hypot((u - POOL[0])/2.5, (v - POOL[1])/1.75) + .16*Math.sin(3*Math.atan2(u - POOL[0], v - POOL[1]) + ph[3]) < 1;
    const race = u > POOL[0] && v < -2.3 + .55*Math.sin(u*.8 + ph[1]) + Math.max(0, u - 27)*.42 && v > -half(u) + wob(u, 0) + (u < 27 ? .7 : -9);
    const open = u > 37.2 + .8*Math.sin(v*.9 + ph[0]) + .5*Math.sin(v*2.1 + ph[2]) - Math.max(0, 2.4 - v)*.75;
    used[i] = 0; if (pool || race || open) tiles[i] = T.WATER; else { tiles[i] = T.FLOOR; fk[i] = u < 19.4 + .7*Math.sin(v*1.3 + ph[1]) ? SFK.stone : SFK.sand; } }
  // ---- where things happen
  const s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); };
  spot('start', 35.2, 3.1); spot('end', 35.6, 2.7); spot('set', 28.6, 1.9); spot('mid', 24, 1.6); spot('ledge', 17.3, -2.1); spot('cache', 20.8, 3); spot('stair', 16, .7); spot('pool', 22.6, .3);
  s.north = s.stair.slice(); s.south = s.set.slice();
  for (let u = 16; u < 36; u += .5) keepAt(uv(u, 1.7 + Math.max(0, u - 28)*.18), 1);      // the way in, always walkable
  // the drowned rise at the water's edge, all round the pool
  const cover = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){ const u = (x + y + 1)/2, v = (x - y)/2; if (tiles[at(x, y)] !== T.FLOOR || u < 18.5 || u > 27 || v > 1.4) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => tiles[at(x + a, y + b)] === T.WATER)) cover.push([x + .5, y + .5]); }
  s.cover = cover.length ? cover : [s.pool.slice()]; for (const c of s.cover) G.keep.add(at(Math.floor(c[0]), Math.floor(c[1])));
  // ---- the wreckers' leavings along the east wall, their rings and ropes, the stair at the back
  const stair = set('dx_brokenstair', 14.9, .4, faced(0, 0), {}, 24);
  const box = set('strongbox', 19.9, 4.3, 0), kegs = set('barrelstack', 18.4, 3.9, faced(1, 0)); set('tx_tarpcrates', 21.6, 4.9, faced(0, 0)); set('f_kegs', 20.6, 5.1); set('ropecoil', 22.8, 4.6); set('dx_netdrape', 24.6, 5.2, faced(0, 1)); set('f_barrels', 23.4, 5.3);
  set('fx_anchor', 26.2, 5, faced(0, 0)); set('lanternpost', 19.2, 2.3, 0);
  // ---- the sea's own: the shelf, columns where roof and floor have met, wrack along the tideline, rock pools, a boat drawn up
  set('dx_rockshelf', 15.6, -2.5, faced(0, 0)); set('dx_clawrock', 18.9, -4.4); set('dx_clawrock', 25.4, 3.6); set('dx_drippool', 17.2, 2.3);
  set('fx_rockpool', 30.4, 3.6); set('fx_kelpheap', 26.8, .1); set('fx_kelpheap', 32.8, .9); set('fx_driftwood', 29.4, .3, faced(0, 0)); set('dx_clawrock', 28.2, 4.6); set('fx_wreckribs', 33.2, 5.3, faced(0, 0)); set('shellheap', 24.9, -.2); set('fx_creels', 31.2, 1.1, faced(0, 0));
  const boat = set('skiff', 33.6, 1, faced(1, 0));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y), u = (x + y + 1)/2; if (tiles[i] !== T.FLOOR || used[i]) continue; const q = r();
    if (G.clear(i) && q < (u < 20 ? .05 : .035)) G.PL.put(r() < .5 ? 'f_rocks' : 'f_rock_moss', x, y, 0); else if (q < .11) decals.push({c: x, r: y, type: r.pick(u < 20 ? ['d_puddle', 'd_crack', 'd_moss'] : ['d_moss', 'd_moss', 'd_puddle'])}); }
  const day = (u, v) => ({x: uv(u, v)[0], y: uv(u, v)[1], z: 0, light: 'day'});
  return G.done({spots: s, under: true, bg: null, fk: null, wk: null, sky: null, cliff: 'sea', crossing: null, olights: [day(38, -4), day(38, 4), day(34, 0), {...day(43, 0), r: 230}, {...day(51, 0), r: 230}, day(30, 1), {...day(21.6, -2.4), z: 6, r: 200, k: 1.15}, {...day(21, .6), z: 4, r: 120, k: .8}],
    sight: {k: 'seacave', where: {set: 'seacave', kind: 'seacave', terrain: 'coast'}, cam: uv(25.4, .4), hole: uv(POOL[0], POOL[1]), mouth: uv(MOUTH + 2, 0), gulls: 7, box: box && [box.x, box.y], boat: boat && [boat.x, boat.y], stair: stair && [stair.x, stair.y], kegs: !!kegs}}); }

export const SIGHT_MAPS = {st_gullhole: gullhole, ...downsMaps({ground, uv, SFK})};
export const sightMap = (seed, map) => SIGHT_MAPS[map](seed);
