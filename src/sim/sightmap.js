/* The sights' own places (457+, his ask: "a reason the company needs to visit such places ... life never even see the
   instance of the place"): each sight the Company stops at is a small map of its own here, one builder a sight, handed out
   by sim/scene.js buildArea by the map's name ('st_' and the sight's id). A new sight's place is a row in SIGHT_MAPS.

   Laid out by u (down the screen, sixteen pixels a step) and v (across it, thirty-two), so a place is drawn to the phone's
   shape: at(u, v) is the cell. Placed through the World Builder's placer from the catalogue; seeded, the sim walks it, the
   view only draws it. d.sight is what the view plays there (view/sightview.js): never read by the sim. */
import { LADDER, openAt } from './iceface.js';
import { BOWL, outAt, roadAt } from './glassbowl.js';
import { OAK, spotAt, shutAt, roundAt } from './oakstair.js';
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { hillAt, waterAt, DEEPS, beckAt, vn } from './whitehill.js';
import { lightSpec, lightOf, faced } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';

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

/* a place under the open sky: the same hands, turf underfoot, its middle at (u, v) = (34, 0) so the country runs past the screen */
/* the ways of a map that stand in water (view/overwater.js): the map's tiles as the water sees them, under every cell `on` says */
const overWaterOf = (G, on, wet) => { const W = G.W || 72, tiles = Uint8Array.from(G.tiles), M = new Uint8Array(tiles.length); for (let i = 0; i < tiles.length; i++) if (on(i)){ M[i] = 1; if (!wet || wet(i)) tiles[i] = T.WATER; } return {tiles, at: (x, y) => x >= 0 && y >= 0 && x < W && M[Math.floor(y)*W + Math.floor(x)] === 1}; };
const open = (seed, id, floor) => { const G = ground(seed, id, 72, 72, T.FLOOR); G.fk.fill(floor); G.wk.fill(2); G.sky.fill(1); return G; };
const wave = (r, a, b, c) => { const p = [r.range(0, 6.3), r.range(0, 6.3)]; return t => a*Math.sin(t*b + p[0]) + a*.55*Math.sin(t*c + p[1]); };
const each = (G, f) => { for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) f(x, y, (x + y + 1)/2, (x - y)/2, y*G.W + x); };

/* THE NINE MAIDS: a ring of tall leaning stones on its rise, bare ground in the middle where nothing grows, and a tenth
   stone long down in the grass outside it, the turf sunk beside her over a way down nobody had seen. */
function ninemaids(seed){
  const G = open(seed, 'ninemaids', SFK.grass), {r, fk, decals, at, set, PL, keepAt} = G, C = [34, 34], w = wave(r, .35, 1.9, 3.7), s = {};
  each(G, (x, y, u, v, i) => { const dx = x + .5 - C[0], dy = y + .5 - C[1], a = Math.atan2(dy, dx); if (Math.hypot(dx, dy) < 2.3 + w(a)) fk[i] = SFK.sand; });
  const spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); }; spot('start', 45, 1.6); spot('end', 45.4, 1.3); spot('mid', 38.6, .4); spot('set', 34, 0); spot('hole', 41, -3.6); spot('beside', 40.9, -2.3); spot('fold', 41.6, 2.6); spot('west', 37.4, -6.6); spot('east', 34.6, 6.8); spot('top', 25, .6);
  s.north = uv(29, 0); s.south = s.mid.slice(); for (let u = 34; u < 46; u += .5) keepAt(uv(u, .3 + Math.max(0, u - 39)*.2), 1);
  const ring = []; for (let k = 0; k < 9; k++){ const a = k/9*Math.PI*2 + .52, R = 6.3 + (k*5 % 3)*.25, q = PL.put('px_maid', Math.round(C[0] + Math.cos(a)*R - 1), Math.round(C[1] + Math.sin(a)*R - 1), k); if (q) ring.push([q.x + 1, q.y + 1]); }
  G.keep.clear(); for (const k in s) keepAt(s[k], 1);
  const hole = set('px_maidhollow', 39.4, -4.1, 0, {}, 30), tenth = set('px_maidfallen', 43.2, -3.9, 0, {}, 40);
  for (const [t, u, v, f] of [['ox_hurdles', 45.6, 4.4, faced(0, 0)], ['fx_gorse', 28, 5.4, 0], ['fx_gorse', 47.4, -3.4, 0], ['fx_blackthorn', 24.6, -5, 0], ['fx_erratic', 50.6, -1.6, 0], ['fx_boulders', 26, -1.4, 0], ['fx_outcrop', 24, 4.6, 0], ['fx_gorse', 49.6, 3.8, 0], ['fx_waycairn', 48.6, .2, 0]]) set(t, u, v, f, {}, 30);
  each(G, (x, y, u, v, i) => { const q = r(), dx = x + .5 - C[0], dy = y + .5 - C[1], R = Math.hypot(dx, dy); if (R < 2.8) return; if (G.clear(i) && q < (R < 8 ? .012 : .05)) PL.put(r() < .5 ? 'f_rocks' : 'f_rock_moss', x, y, 0); else if (q < .1 && R > 5) decals.push({c: x, r: y, type: 'd_moss'}); });
  s.cover = [uv(28, -5.4), uv(27.4, 3), uv(30, 6.4), uv(33, -7.2), uv(26.6, -1.2)].map(p => p);
  return G.done({spots: s, terrain: 'hills', crossing: null, bg: null, sight: {k: 'stonering', cam: uv(37.4, -.2), ring, hole: hole && [hole.x + 1, hole.y + 1], tenth: tenth && [tenth.x + 2, tenth.y + 1]}}); }

/* BLACK SANDS: the great black ship broken across the strand, bow to the south, her after hold tipped over and stove in; the
   tide on her seaward side, dunes and marram behind her. */
function blacksands(seed){
  const G = open(seed, 'blacksands', SFK.sand), {r, fk, tiles, used, decals, at, set, PL, keepAt} = G, w = wave(r, .7, .45, 1.3), g = wave(r, 1, .5, 1.2), s = {};
  each(G, (x, y, u, v, i) => { if (v < -6.6 + Math.max(0, u - 37)*.34 + Math.max(0, 27 - u)*-.25 + w(u)){ tiles[i] = T.WATER; } else if (u - v < 25.5 + g(u + v)*1.4) fk[i] = SFK.grass; });
  const X = 26, Y = 31, bits = [PL.put('px_blackhold', X, Y, 0), PL.put('px_blackribs', X + 4, Y, 0), PL.put('px_blackbow', X + 12, Y, 0)];
  const spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); }; spot('start', 46, 3.4); spot('end', 46.4, 3); spot('mid', 40.4, -.4); spot('set', 37.4, -2.6); s.hold = [X + 2, Y + 5.6]; keepAt(s.hold, 1); s.ribs = [X + 7, Y + 5.4]; keepAt(s.ribs, 1); spot('dunes', 41.4, 7.4); spot('shore', 48.6, -1.6); s.north = s.ribs.slice(); s.south = s.mid.slice();
  for (let u = 36; u < 47; u += .5) keepAt(uv(u, -3 + (u - 36)*.62), 1);
  set('barrelstack', 37.8, -.6, faced(0, 0)); set('strongbox', 35.6, -4.9, 0); set('fx_anchor', 42.6, 3.2, faced(0, 0)); set('fx_kelpheap', 41.2, -3.4); set('fx_kelpheap', 45.8, -1.1); set('fx_driftwood', 44.2, .8, faced(1, 0)); set('fx_rockpool', 47.6, 1); set('fx_gorse', 28.6, 6.6, 0); set('fx_blackthorn', 24.8, 3.4, 0); set('fx_gorse', 33.4, 8.4, 0); set('fx_driftwood', 40.4, 6.4, faced(0, 0)); set('fx_seastack', 27.4, -8.6, 0); set('fx_whalebones', 49, 5.4, 0); set('shellheap', 43.8, -.8);
  each(G, (x, y, u, v, i) => { if (tiles[i] !== T.FLOOR) return; const q = r(); if (G.clear(i) && q < .02) PL.put(r() < .5 ? 'f_rocks' : 'f_rock_moss', x, y, 0); else if (q < .06) decals.push({c: x, r: y, type: r.pick(['d_puddle', 'd_moss'])}); });
  s.cover = [s.hold, [X + .6, Y + 5], [X + 4.6, Y + 5], uv(30, 6), uv(28.6, 4.2)].map(p => p.slice());
  return G.done({spots: s, terrain: 'coast', coast: {}, crossing: null, bg: null, sight: {k: 'strand', black: true, cam: uv(37.6, -.6), hold: [X + 2, Y + 3.4], bow: [X + 15.6, Y + 2]}}); }

/* WYKE HALL: the great hall of a burnt manor with no roof on it. Its two back walls stand to their broken tops, the chimney
   stack and a stair to nowhere against them, the front fallen in, turf come through the flags, the cellar doors open. */
function wykehall(seed){
  const G = open(seed, 'wykehall', SFK.grass), {r, fk, tiles, used, wk, decals, at, set, PL, keepAt} = G, X0 = 26, Y0 = 26, X1 = 43, Y1 = 40, w = wave(r, .8, .9, 2.1), e = t => -1.6 + 1.9*w(t) + (r() < .3 ? -1 : 0), bare = [X1 - 3.4, Y0 + 7.4, X0 + 10, Y1 - 3.2], s = {};
  const wall = (x, y) => { const i = at(x, y); tiles[i] = T.VOID; used[i] = 1; wk[i] = 2; };
  each(G, (x, y, u, v, i) => { if (x >= X0 && y >= Y0 && x < X1 + e(y) && y < Y1 + e(x + 31)) fk[i] = Math.hypot(x - bare[0], y - bare[1]) < 1.5 + w(x*2 + y) || Math.hypot(x - bare[2], y - bare[3]) < 1.2 + w(y*2) || r() < .012 ? SFK.grass : SFK.flag; if (Math.abs(v - (u - 40)*.12) < 1.1 + .2*w(u) && u > 38) fk[i] = fk[i] === SFK.flag ? SFK.flag : SFK.sand; });
  // the two back walls, two courses thick, with what has come down out of them lying where it fell
  const gapX = x => x === X0 + 11 || x === X0 + 12 || x === X1 - 3 || x === X1 - 2, gapY = y => y === Y0 + 5 || y === Y0 + 6 || y > Y1 - 5, thin = n => n % 5 === 2 || n % 7 === 3;
  for (let x = X0 - 2; x < X1 + 1; x++) if (!gapX(x)){ wall(x, Y0 - 1); if (!thin(x) || x < X0) wall(x, Y0 - 2); } for (let y = Y0; y < Y1 - 1; y++) if (!gapY(y)){ wall(X0 - 1, y); if (!thin(y)) wall(X0 - 2, y); }
  for (const [t, x, y] of [['ox_tumbled', X0 + 11, Y0 - 2], ['ox_tumbled', X0 - 2, Y0 + 5], ['fx_ruinfloor', X0 - 3, Y1 - 4], ['ox_tumbled', X1 - 3, Y0 - 1]]) PL.put(t, x, y, 0);
  const stack = PL.put('px_wykestack', X0 + 7, Y0, 0), stair = PL.put('px_wykestair', X0 + 1, Y0, 0), cellar = PL.put('px_wykecellar', X0 + 3, Y0 + 8, 0);
  const spot = (k, x, y, R) => { s[k] = [x, y]; keepAt(s[k], R === undefined ? 1 : R); }; s.start = uv(46, 1); s.end = uv(46.4, .8); keepAt(s.start, 1); spot('mid', 37.5, 36.5); spot('set', 34.5, 33.5); spot('hearth', X0 + 8.5, Y0 + 3.4); spot('cellar', X0 + 4.5, Y0 + 11.2); spot('stool', X0 + 10.6, Y0 + 2.7, 0); spot('west', X0 - 4.5, Y1 - 2.5); spot('wood', X1 + 3.5, Y0 + 2.5); s.north = s.hearth.slice(); s.south = s.mid.slice();
  for (let q = 0; q < 1; q += .05) keepAt([34.5 + (s.start[0] - 34.5)*q, 33.5 + (s.start[1] - 33.5)*q], 1);
  // what the fire left and what has moved in since
  const P2 = (t, x, y, f) => { if (G.clear(at(x, y))) PL.put(t, x, y, f || 0); }; P2('ux_burntbeams', X0 + 12, Y0 + 9); P2('ox_tumbled', X1 - 1, Y1 - 5); P2('fx_ruinwall', X1 - 3, Y1); P2('ox_ruincorner', X1 - 1, Y1 - 1); P2('ox_tumbled', X0 + 1, Y1 - 1); P2('fx_bramblebank', X0 + 7, Y1 + 1); P2('fx_burntstand', X1 + 4, Y0 - 1); P2('fx_ruinwell', X1 + 3, Y1 - 7); P2('fx_drums', X0 + 8, Y0 + 11);
  set('fx_bramblebank', 47, -5); set('ox_nettlebed', 45, 5.6); set('fx_fallenoak', 50, 3.6); set('fx_hollowoak', 23, 6.6); set('fx_snagstump', 48, -2.6); set('fx_fernbank', 24.4, -5.8); set('fx_blackthorn', 41, -7.6); set('fx_blackthorn', 29, 8.8);
  each(G, (x, y, u, v, i) => { if (tiles[i] !== T.FLOOR) return; const q = r(), ind = x >= X0 && y >= Y0 && x < X1 && y < Y1; if (G.clear(i) && q < (ind ? .03 : .025)) PL.put(r() < .5 ? 'f_rocks' : 'f_rock_moss', x, y, 0); else if (q < .13) decals.push({c: x, r: y, type: r.pick(ind ? ['d_crack', 'd_moss', 'd_moss', 'd_puddle'] : ['d_moss'])}); });
  s.cover = [[X0 + 4.5, Y0 + 10.8], [X0 + 3.4, Y0 + 11], [X0 + 5.8, Y0 + 11], [X0 + 2.6, Y0 + 9], [X0 + 6.6, Y0 + 9]];
  return G.done({spots: s, terrain: 'farm', crossing: null, bg: null, sight: {k: 'roofless', cam: uv(35.4, -.4), stack: stack && [stack.x + 1.5, stack.y + 1.6], stair: stair && [stair.x + 1.5, stair.y + .4], cellar: cellar && [cellar.x + 1.5, cellar.y + 1]}}); }

/* ASHLOW: the old battle field, grave mounds in two rows with their marker stones, the broken standard in its cairn between
   them, a drowned lane of a hedge along the top, and one mound somebody has been into. */
function ashlow(seed){
  const G = open(seed, 'ashlow', SFK.grass), {r, fk, decals, set, PL, keepAt} = G, w = wave(r, .5, .5, 1.3), s = {};
  each(G, (x, y, u, v, i) => { if (Math.abs(v - w(u)*.8) < .5 && u > 27) fk[i] = SFK.sand; });
  const spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); };
  spot('start', 49, 1); spot('end', 49, 1); spot('west', 39.6, -7.6); spot('east', 29.6, 7.6); spot('north', 21.4, 1.6); spot('mid', 36.6, .3); spot('set', 32.6, 1.5); spot('grave', 28.8, 1.9); spot('rowW', 34.4, -1.9); spot('rowE', 38.8, 1.9); spot('rowS', 41.6, -1.6); spot('dig', 42.4, 2.2); spot('digW', 44.4, .4);
  s.south = s.mid.slice(); for (let u = 22; u < 49; u += .5) keepAt(uv(u, .1), 0);
  const stand = set('px_ashstandard', 30.6, -.7, 0, {}, 12), mounds = []; for (const [u, v, f] of [[25.6, 4.1, 3], [31.6, 4.6, 2], [37, 4.9, 3], [42.4, 5.4, 3], [26.8, -3.7, 0], [32.8, -4.6, 0], [38.4, -4.5, 1], [44.2, -4.6, 0]]){ const q = set('px_ashmound', u - 1, v, faced(mounds.length, f), {}, 14); if (q) mounds.push([q.x + q.w/2, q.y + q.h/2]); }
  const open_ = set('ox_opengrave', 43.6, 2.8, faced(0, 0), {}, 20);
  for (const [t, u, v, f] of [['fx_wrack', 34.8, .9, 0], ['fx_wrack', 40.4, -1, 0], ['fx_wrack', 28, -1.4, 0], ['fx_lonegraves', 47.6, 3, 0], ['fx_lonegraves', 23.4, -1.6, 0], ['ox_headstones', 29.4, -2.4, 0], ['fx_swordgrave', 46.8, -2, 0], ['fx_blackthorn', 19.6, -3, 0], ['fx_blackthorn', 20, 4.6, 0], ['fx_gorse', 18.8, .6, 0], ['fx_blackthorn', 19.4, -6.4, 0], ['fx_brokenwheel', 48.8, -3, 0], ['fx_carcass', 52, 3.4, 0]]) set(t, u, v, f, {}, 24);
  each(G, (x, y, u, v, i) => { const q = r(); if (G.clear(i) && fk[i] === SFK.grass && q < .012) PL.put('f_rock_moss', x, y, 0); else if (q < .05) decals.push({c: x, r: y, type: 'd_moss'}); });
  s.cover = [uv(24, -3), uv(24, 3), uv(47, 4)];
  return G.done({spots: s, terrain: 'plain', crossing: null, bg: null, sight: {k: 'gravefield', cam: uv(35.4, 0), mounds, stand: stand && [stand.x + 1, stand.y + 1], grave: open_ && [open_.x + open_.w/2, open_.y + open_.h/2]}}); }

/* THE WHITE HORSE: a slope of down seen from over the valley, the great horse cut across it (the view paints it whole, to the
   pixel, view/sightview.js: its middle at (u, v) = (35, 0), its head to the west); the top of the down is up the screen. */
function whitehorse(seed){
  const G = open(seed, 'whitehorse', SFK.grass), {r, decals, set, PL, keepAt} = G, s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); };
  spot('start', 50, 1.8); spot('end', 50, 1.8); spot('north', 20.6, 1.4); spot('west', 40.6, -8); spot('east', 28.6, 8); spot('mid', 28.6, .6); spot('eye', 32.6, -4.4); spot('back', 33.6, .4); spot('tail', 34.4, 4.8); spot('chest', 36, -2.6); spot('hind', 38, 2.6); spot('set', 41.4, -1.5); spot('hoof', 39.6, -2.7, 0); spot('bank', 45.6, 1.4); spot('cart', 45.2, 4.2);
  s.south = s.set.slice(); G.keep.clear();      // (nothing but the horse on the horse)
  const drop = PL.put('px_chalkdrop', ...uv(38.6, -2.7).map(q => Math.round(q - .5)), 0); for (const k in s) keepAt(s[k], 1); for (let u = 30.5; u < 41; u += .5) for (let v = -5.8; v < 6; v += .25) G.keep.add(G.at(Math.floor(u + v), Math.floor(u - v)));
  for (const [t, u, v, f] of [['fx_wreckcart', 46.6, 5, 0], ['ox_reapersrest', 46.4, 2.8, 0], ['ox_hurdles', 24.6, -4.6, 0], ['fx_gorse', 23, 5.4, 0], ['fx_gorse', 48.6, -4.4, 0], ['fx_flatrock', 47.6, -.8, 0], ['fx_blackthorn', 19.4, -2, 0], ['ox_shepherdhut', 22.4, -5.6, 0], ['fx_gorse', 52.6, 4.8, 0], ['fx_blackthorn', 53, -2.4, 0], ['fx_waycairn', 19.6, 3.2, 0]]) set(t, u, v, f, {}, 24);
  each(G, (x, y, u, v, i) => { const q = r(); if (G.clear(i) && q < .008) PL.put('f_rocks', x, y, 0); else if (G.clear(i) && q < .04) decals.push({c: x, r: y, type: 'd_moss'}); });
  s.cover = [uv(24, -4), uv(23, 4), uv(27, 6)];
  return G.done({spots: s, terrain: 'hills', crossing: null, bg: null, sight: {k: 'chalkhorse', cam: uv(35.6, 0), at: uv(35, 0), drop: drop && [drop.x + 1.5, drop.y + 1]}}); }

/* THE OLD BEACON HILL: the round crown of a hill and nothing else to stand on, the great hearth in the middle of it in a ring
   of low stones, its cellar steps; the ground drops away all round, and past the bank the view paints the three counties. */
function beaconhill(seed){
  const G = open(seed, 'beaconhill', SFK.grass), {r, fk, block, set, PL, keepAt} = G, C = [34, 34], w = wave(r, .3, 2, 5), s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); };
  each(G, (x, y, u, v, i) => { const dx = x + .5 - C[0], dy = y + .5 - C[1], R = Math.hypot(dx, dy); if (R < 2.9 + w(Math.atan2(dy, dx))) fk[i] = SFK.sand; });
  spot('start', 41.2, .8); spot('end', 41.2, .8); spot('west', 36.2, -5.9); spot('east', 32.6, 7.1); spot('north', 26.8, .6); spot('mid', 37.5, -.6); spot('set', 37.4, 1.4); spot('trap', 39.2, -1.7); spot('edgeW', 35, -4.7); spot('edgeE', 33.4, 4.9); spot('edgeN', 29.2, -.6); spot('wood', 31.4, 3); spot('bench', 37.2, .4);
  s.south = s.mid.slice(); G.keep.clear();
  const hearth = PL.put('px_beaconhearth', 32, 32, 0); for (const k in s) keepAt(s[k], 1);
  const trap = set('px_beacontrap', 37.2, -2.9, 0, {}, 16); set('fx_logpile', 30, 3.2, faced(0, 0), {}, 14); set('ox_cordwood', 31, 4.4, faced(1, 0), {}, 14);
  for (let k = 0; k < 11; k++){ const a = k/11*Math.PI*2 + .3, R = 6.5 + (k*7 % 3)*.2; if (k % 5 === 3) continue; PL.put(k % 3 ? 'fx_erratic' : 'fx_menhir', Math.round(C[0] + Math.cos(a)*R - .5), Math.round(C[1] + Math.sin(a)*R - .5), k % 4); }
  each(G, (x, y, u, v, i) => { const R = Math.hypot(x + .5 - C[0], y + .5 - C[1]); if (R > 11.4) block[i] = 1; else if (R > 3 && R < 8 && G.clear(i) && r() < .03) PL.put('f_rock_moss', x, y, 0); });
  s.cover = trap ? [[trap.x + 1, trap.y + 2.4], [trap.x + 2.5, trap.y + 1.5], [trap.x - .5, trap.y + 1.5], [trap.x + 2.4, trap.y + 2.6]] : [s.trap.slice()];
  return G.done({spots: s, terrain: 'hills', crossing: null, bg: null, sight: {k: 'beaconcrown', cam: uv(34.6, 0), at: C.slice(), crown: 8, trap: trap && [trap.x + 1, trap.y + 1]}}); }

/* THE DROWNED CHURCH TOWER: all that stands of a church the fen took, out in its black pool. The eel men's boards go out to
   its door from the south bank and the east, and an old walk runs in behind it from the north; under the water lies the rest. */
function drownedtower(seed){
  const G = open(seed, 'drownedtower', SFK.grass), {r, fk, tiles, used, decals, at, set, PL, keepAt} = G, C = [34, 34], w = wave(r, .7, 2, 5), s = {}, spot = (k, x, y, R) => { s[k] = [x, y]; keepAt(s[k], R === undefined ? 1 : R); }, wet = i => { tiles[i] = T.WATER; used[i] = 1; }, dry = (x, y) => { const i = at(x, y); if (tiles[i] === T.WATER){ tiles[i] = T.FLOOR; used[i] = 0; } fk[i] = SFK.plank; };
  each(G, (x, y, u, v, i) => { const dx = x + .5 - C[0], dy = y + .5 - C[1], R = Math.hypot(dx, dy) - w(Math.atan2(dy, dx)); if (R < 11.5) wet(i); else if (R < 13) fk[i] = SFK.sand; });
  for (let y = 30; y < 33; y++) for (let x = 31; x < 34; x++){ const i = at(x, y); tiles[i] = T.FLOOR; used[i] = 0; fk[i] = SFK.stone; }
  const pool = Uint8Array.from(tiles, t => t === T.WATER ? 1 : 0), deck = (x0, y0, x1, y1, till) => { const up = y1 - y0 > x1 - x0, ok = k => { for (let q = 0; q < 2; q++) for (const e of [0, -1, 1]) if (pool[up ? at(x0 + q, y0 + k + e) : at(x0 + k + e, y0 + q)]) return true; return false; };
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!till || ok(up ? y - y0 : x - x0)) dry(x, y); };      /* (a walk ends square, a board's length up the bank at either end) */
  deck(29, 33, 37, 37); deck(29, 38, 30, 47, true); deck(38, 35, 47, 36, true); deck(36, 21, 37, 32, true);
  spot('start', 29.9, 49.5); spot('end', 29.9, 49.5); s.south = s.start.slice(); spot('east', 49.5, 35.9); spot('back', 36.9, 20); spot('mid', 33.6, 35.6); spot('set', 31.8, 34.6); spot('door', 32.5, 33.7); spot('edgeE', 36.9, 35.4); spot('edgeS', 30, 37.2); spot('moor', 30, 43.4, 0); spot('lampS', 30, 41.6, 0); spot('lampE', 41.6, 35.9, 0); spot('lampN', 36.9, 29.4, 0); s.north = s.lampN.slice();
  const over = overWaterOf(G, i => fk[i] === SFK.plank, i => pool[i]);      /* (the boards on their piles, view/overwater.js) */
  const tower = PL.put('px_drownedtower', 31, 30, 0), boat = PL.put('skiff', 31, 43, faced(1, 0), {water: true});
  PL.put('fx_sunkpunt', 42, 31, 0, {water: true});
  for (const [x, y] of [[29, 33], [37, 37], [37, 33]]) PL.put('lanternpost', x, y, 0);
  for (const [t, u, v] of [['fx_bogstumps', 47, 3.4], ['fx_bogoak', 22, -4.4], ['ox_reedstooks', 47, -.4], ['fx_bogstumps', 24, -7.4], ['tx_reedlean', 48.4, 6]]) set(t, u, v, r.int(0, 3), {}, 24);
  each(G, (x, y, u, v, i) => { const dx = x + .5 - C[0], dy = y + .5 - C[1], R = Math.hypot(dx, dy) - w(Math.atan2(dy, dx)), q = r(); if (tiles[i] === T.WATER && R > 9.2 && q < .34) PL.put('reeds', x, y, r.int(0, 3), {water: true}); else if (G.clear(i) && fk[i] !== SFK.plank && R < 16 && q < .2) PL.put('reeds', x, y, r.int(0, 3)); else if (G.clear(i) && fk[i] === SFK.grass && q < .22) decals.push({c: x, r: y, type: r() < .4 ? 'd_puddle' : 'd_moss'}); });
  s.cover = [[29.8, 35.8], [37.3, 34.2], [34.6, 37.2], [36.7, 37.2], [29.6, 34.2]];
  return G.done({spots: s, over: {...over, kind: 'boards', dir: (x, y) => x >= 38 && y < 37 || x >= 29 && x < 38 && y >= 33 && y < 38, bank: (x, y) => (11.6 - Math.hypot(x - C[0], y - C[1]) + w(Math.atan2(y - C[1], x - C[0])))/1.4, rail: [[29.1, 38.2, 29.1, 47.4], [38.3, 35.1, 47.3, 35.1], [36.1, 21.8, 36.1, 32.6], [29.1, 33.2, 29.1, 38.2]]}, terrain: 'fen', crossing: null, bg: null, sight: {k: 'drownedpool', cam: [33.6, 33.4], tower: tower && [tower.x + 1.5, tower.y + 1.5], at: C.slice(), door: s.door.slice(), boat: boat && [boat.x + 1, boat.y + .5], lamps: [[29.5, 33.5], [37.5, 37.5], [37.5, 33.5]], hung: [s.lampS, s.lampE, s.lampN].map(p => p.slice())}}); }

/* GULLHAVEN LIGHTHOUSE: a rock just off the coast road with the tower standing on it, the keeper's cottage and the oil store in
   its lee, a wall against the sea behind them and a slip on the sheltered side. At low water a causeway of old slabs runs out
   to it, and that is how anybody comes. LIGHTROCK is how far the rock runs from its middle on a bearing on the screen (1 is du
   rows down, dv across), the same every visit, and the causeway's two ends: the painter reads them too. */
export const LIGHTROCK = {u: 41.6, v: .1, du: 9.6, dv: 4.75, way: [49.2, 2.2, 60, 6.6], at: a => 1 + .05*Math.sin(3*a + 1) + .035*Math.sin(5*a + 2.4) + .025*Math.sin(9*a + .6)};
/* where a point of the map lies on the causeway: [pixels along it from the rock, pixels off its middle] */
export function causeAt(x, y){ const [a, b, c, d] = LIGHTROCK.way, X = (x - y - 2*b)*16, Y = (x + y + 1 - 2*a)*8, bx = (d - b)*32, by = (c - a)*16, L = Math.hypot(bx, by); return [(X*bx + Y*by)/L, (X*by - Y*bx)/L]; }
function gulllighthouse(seed){
  const G = open(seed, 'gulllighthouse', SFK.grass), {r, tiles, fk, decals, set, PL, keepAt} = G, K = LIGHTROCK, s = {}, spot = (k, u, v, R = 1) => { s[k] = uv(u, v); keepAt(s[k], R); };
  const w = wave(r, .3, .18, 1.1), near = (u, v, [a, b, c, d]) => { const t = Math.max(0, Math.min(1, ((u - a)*(c - a) + 4*(v - b)*(d - b))/((c - a)**2 + 4*(d - b)**2))); return Math.hypot(u - a - (c - a)*t, 2*(v - b - (d - b)*t)); };
  const paths = [[49.4, 2.2, 43.6, .9], [43.6, .9, 40.2, -1.6], [43.6, .9, 41.6, 2.4], [40.2, -1.6, 41.4, -3.4], [43.6, .9, 47.6, -1.8]];
  each(G, (x, y, u, v, i) => { const p = (u - K.u)/K.du, q = (v - K.v)/K.dv, D = Math.hypot(p, q)/K.at(Math.atan2(p, q)); if (D > .97 && near(u, v, K.way) > 1.05) tiles[i] = T.WATER; else if (D > .97) fk[i] = SFK.flag; else if (D < .9 && paths.some(P => near(u, v, P) < 1 + w(u + v))) fk[i] = SFK.sand; else if (D < .85 && r() < .1) decals.push({c: x, r: y, type: 'd_moss'}); });
  const cz = (x, y) => { const u = (x + y + 1)/2, v = (x - y)/2, p = (u - K.u)/K.du, q = (v - K.v)/K.dv; return Math.hypot(p, q)/K.at(Math.atan2(p, q)); }, cw = m => { const k = Math.floor(m/19), b = m/19 - k, h = n => ((Math.imul(n + 7, 374761393) >>> 9) % 997)/997; return 25 + 5*h(k) - (h(k*3) > .7 ? 5 : 0) - (b < .08 ? 3 : 0) - (m > 130 && h(k*5) > .35 ? 9*h(k*7) : 0); };
  const over = {...overWaterOf(G, i => fk[i] === SFK.flag), kind: 'stone', at: (x, y) => { const [m, n] = causeAt(x, y); return m > -30 && Math.abs(n) < cw(m) && cz(x, y) > .925; }, edge: (x, y) => { const [m, n] = causeAt(x, y); return (cw(m) - Math.abs(n))/11; }};
  const tower = PL.put('px_lighttower', 35, 36, 0); PL.put('px_keepercot', 40, 34, 0); PL.put('px_oilstore', 34, 41, 0);
  spot('start', 57.4, 5.5); spot('land', 48.6, 2); spot('mid', 44.4, 1.1); spot('crank', 40.1, -1.7); spot('keeper', 41.2, -.7, 0); spot('hearth', 41.9, 2.1); spot('west', 46.2, -2.9); spot('look', 49.2, -.9); spot('east', 45.6, 3.6);
  s.end = s.start.slice(); s.set = s.crank.slice(); s.north = s.crank.slice(); s.south = s.look.slice();
  set('ox_upboat', 47.4, -2.7, faced(1, 0)); set('creels', 43.8, 3.6); set('ropecoil', 48.2, -3.2); set('tx_quaybarrels', 42.9, -3.3, 0); set('fx_rockpool', 47.6, .5);
  s.cover = [[54.6, 4.4], [55.8, 4.9], [57, 5.4], [58.2, 5.9]].map(q => uv(...q));
  return G.done({spots: s, over, terrain: 'coast', crossing: null, bg: null, sight: {k: 'searock', sea: true, cam: uv(36.6, .1), tower: tower && [37, 38]}}); }

/* ST BREDE'S CHAPEL: a small nave open to the sky, its east gable standing with the empty window, the altar under it, a
   side wall down to a sill and the other gone; the yard of leaning stones before it, with a lych gate on the road. */
function stbrede(seed){
  const G = open(seed, 'stbrede', SFK.grass), {r, fk, tiles, decals, set, PL, keepAt} = G, X0 = 29, X1 = 36, Y0 = 25, Y1 = 37, w = wave(r, .8, .9, 2.3), s = {}, spot = (k, x, y, R) => { s[k] = [x, y]; keepAt(s[k], R === undefined ? 1 : R); };
  each(G, (x, y, u, v, i) => { if (x >= X0 && x < X1 + (r() < .4 ? 1 : 0) && y >= Y0 && y < Y1 + w(x)) fk[i] = r() < .07 || Math.hypot(x - 34.6, y - 34.4) < 1.4 + w(y) ? SFK.grass : SFK.flag; else if (Math.abs(y - 34.6 - w(x*.5)) < 1 && x >= X1 && x < 56) fk[i] = SFK.sand; });
  spot('start', 50, 34.8); spot('end', 50, 34.8); s.south = s.start.slice(); spot('west', 32.4, 48); spot('north', 24.4, 27.4); spot('gate', 45.4, 34.6); spot('dug', 41.6, 36.6); spot('digE', 43.4, 38.4); spot('mid', 32.5, 33.4); spot('set', 32.5, 30.4); spot('altar', 32.4, 28.8); spot('altW', 30.4, 28.6); spot('altE', 34.6, 28.8); spot('naveS', 32.4, 36); spot('wallE', 35.4, 32.4); spot('stones', 40.4, 32.6); spot('door', 32.4, 39.4);
  for (let x = 36; x < 50; x++) keepAt([x + .5, 34.6], 0); for (let y = 37; y < 48; y++) keepAt([32.4, y + .5], 0);
  const gable = PL.put('px_bredegable', X0, Y0 - 1, 0), altar = PL.put('px_bredealtar', 31, 27, 0);
  for (const [t, x, y, f] of [['ox_ruinwall', X0 - 1, Y0 + 1, 4], ['ox_ruinwall', X0 - 1, Y0 + 8, 4], ['ox_ruincorner', X1, Y1 - 1, 0], ['ox_tumbled', X1, Y0 + 2, 0], ['ox_tumbled', X0 - 2, Y0 + 5, 0], ['fx_fallenstone', 38, 29, 0], ['ox_opengrave', 42, 35, 0]]) for (const k of [f, f ^ 4]) if (PL.put(t, x, y, k)) break;
  for (const [x, y] of [[X1 - 1, Y0 + 1], [X1 - 1, Y0 + 4], [X1 - 1, Y1 - 2], [X0, Y1 - 1], [X0 + 5, Y1]]) PL.put('px_bredepier', x, y, 0);
  // the yard's own wall, down here and there, with a yew at each corner that still has one, and the gate over the lane
  const down = (a, b) => Math.sin(a*1.9 + b) + Math.sin(a*.83 + b*2) > 1.25 || r() < .04; for (let x = 25; x < 51; x++) for (const y of [22, 44]) if (!down(x, y) && Math.abs(x - 32.4) > 2) PL.put('drystone', x, y, 0); for (let y = 23; y < 44; y++) for (const x of [25, 50]) if (!down(y, x) && (x < 40 || Math.abs(y - 34.4) > 2)) PL.put('drystone', x, y, 4);
  PL.put('ox_lychgate', 48, 31, 4); for (const [x, y] of [[47, 24], [47, 41], [27, 41], [38, 23], [40, 42]]) PL.put('yew', x, y, 0);
  const yard = []; for (const [x, y] of [[38, 31], [40, 30], [42, 31], [44, 30], [39, 37], [40, 39], [43, 40], [46, 38], [37, 40], [46, 32], [44, 42], [39, 27], [42, 27], [38, 43], [45, 28], [41, 25], [44, 25], [47, 30], [41, 41], [46, 40], [36, 41], [35, 40], [29, 40], [28, 42], [44, 37], [47, 37]]){ const t = r.pick(['ox_headstones', 'ox_gravecross', 'dx_mossstone', 'fx_lonegraves', 'ox_headstones']), q = PL.put(t, x, y, 0); if (q) yard.push([q.x + q.w/2, q.y + q.h/2]); }
  for (const [t, u, v] of [['fx_blackthorn', 23.4, -5], ['ox_nettlebed', 39, -5.6], ['fx_bramblebank', 27, 9], ['fx_hollowoak', 22, 3], ['ox_nettlebed', 44, 6.6], ['ox_tombchest', 41, 7.4]]) set(t, u, v, 0, {}, 24);
  const cand = [[33.6, 27.5], [30.5, 27.5], [30.2, 31.4], [35.2, 30.4], [30.2, 34.2], [35.4, 34], [31.5, 37.2], [33.5, 37.3], [29.6, 29.5], [34.4, 36.4]];
  each(G, (x, y, u, v, i) => { if (tiles[i] !== T.FLOOR) return; const q = r(), ind = x >= X0 && x < X1 && y >= Y0 && y < Y1; if (G.clear(i) && q < (ind ? .012 : .005)) PL.put(r() < .5 ? 'f_rocks' : 'f_rock_moss', x, y, 0); else if (q < .12) decals.push({c: x, r: y, type: r.pick(ind ? ['d_crack', 'd_moss', 'd_moss'] : ['d_moss'])}); else if (!ind && x > 25 && x < 50 && y > 22 && y < 44 && q < .24 && G.clear(i)) PL.put(r.pick(['f_flowers', 'f_weeds', 'f_fern', 'f_weeds2']), x, y, 0); });
  s.cover = [[31, 29.6], [33.8, 29.6], [32.4, 30.2], [30.2, 30.4], [34.6, 30.4]];
  return G.done({spots: s, terrain: 'farm', crossing: null, bg: null, sight: {k: 'opennave', cam: uv(33.4, 1.6), gable: gable && [gable.x + 3.5, gable.y + 1.2], altar: altar && [altar.x + 1, altar.y + .5], candles: cand, yard}}); }

/* THE HERMIT OF KELL WOOD: a clearing no bigger than a farmyard with the wood close all round it, his turf cell with its door to
   the south, the spring, his bell on its post, his fire. Where the ground went through is by the spring; the view draws the hole, or
   the hatch that is on it since. Nobody walks over it either way. */
function kellwood(seed){
  const G = open(seed, 'kellwood', SFK.grass), {r, fk, block, decals, set, PL, keepAt} = G, w = wave(r, .7, .7, 1.9), edge = wave(r, .7, 2, 5), s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); }, line = (a, b) => { for (let t = 0; t <= 1; t += .03) keepAt([a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t], 0); };
  each(G, (x, y, u, v, i) => { const lane = u > 33 && Math.abs(v - .9 - w(u*.5)*Math.min(1, (u - 33)/8)) < .75, well = Math.abs(v - .8 - (34 - u)*.05) < .6 && u > 32 && u < 35; if (lane || well || Math.hypot(u - 34.6, (v + 1.5)*1.6) < 2 + edge(u + v)*.5) fk[i] = SFK.sand; });
  spot('start', 46.5, 1.2); spot('end', 46.5, 1.2); spot('west', 35.6, -8.4); spot('north', 22.6, 1.8); spot('east', 31.4, 8.6);
  spot('mid', 36.6, .4); spot('set', 34.6, -1.4, 0); spot('fireS', 36.7, -1.7); spot('fireE', 34.5, .1); spot('fireW', 34.4, -3.1); spot('fireN', 32.4, -1); spot('door', 31.5, -2.2); spot('wood', 30.6, 1.7); spot('hens', 38.8, -2.4); spot('spring', 33.6, 2.5); spot('bell', 37.9, -3.5);
  spot('pit', 37.4, 3.2, 0); spot('pitN', 35.3, 2.9); spot('pitS', 39.6, 3); spot('pitW', 37.3, 1.4); spot('pitE', 37.4, 5);
  s.south = s.mid.slice(); for (const k of ['west', 'north', 'east', 'start']) line(s[k], s.mid); G.keep.clear();
  const P0 = uv(37.4, 3.2).map(q => Math.round(q - 1.5)); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++){ const i = G.at(P0[0] + x, P0[1] + y); G.used[i] = 1; block[i] = 1; }
  for (const k in s) keepAt(s[k], k === 'pit' ? 0 : 1); for (const k of ['west', 'north', 'east', 'start']) line(s[k], s.mid); s.pit = [P0[0] + 1.5, P0[1] + 1.5];
  const cell = PL.put('px_hermitcell', ...uv(29, -2.1).map(q => Math.round(q - 2)), 0), spring = set('px_hermitspring', 33.4, 4.3, 0, {}, 14), post = set('px_bellpost', 37.4, -4.4, 0, {}, 10);
  set('firepit', 34.2, -1.5, 0, {}, 8); set('logseat', 33.2, -.1, faced(0, 0), {}, 12); set('logseat', 35.9, -3.3, faced(1, 0), {}, 12); set('stumpseat', 36, .1, 0, {}, 10); set('ox_cordwood', 29.8, 2.6, faced(0, 0), {}, 12); set('fx_logpile', 31.2, 3.2, faced(1, 0), {}, 12); set('fx_hollowoak', 27.4, 4.6, 0, {}, 24); set('ox_hurdles', 40.6, -4.6, faced(1, 0), {}, 16); set('fx_bramblebank', 42.6, 5, 0, {}, 24); set('fx_erratic', 27, 1.4, 0, {}, 12);
  // the wood: oak and birch close about, thinning a little at the lane, brambles and bracken under them
  each(G, (x, y, u, v, i) => { const dx = (u - 34.6)/7.6, dy = v/5.5, R = Math.hypot(dx, dy) + edge(Math.atan2(dy, dx)*2)*.09, q = r(); if (R > 2.6) return; if (R > 1){ if (G.clear(i) && q < (R < 1.35 ? .3 : .21)) PL.put(r.pick(['f_oak', 'f_oak', 'f_tree', 'f_birch', 'f_birch', 'f_tree2']), x, y, 0); else if (G.clear(i) && q < .45) PL.put(r.pick(['f_bush', 'f_fern', 'f_bracken', 'f_fern']), x, y, 0); }
    else if (G.clear(i) && q < .1 + .16*R) PL.put(r.pick(['f_fern', 'f_weeds', 'f_flowers', 'f_fern', 'f_weeds2']), x, y, 0); else if (q > .93) decals.push({c: x, r: y, type: 'd_moss'}); });
  s.cover = [s.pitN, s.pitS, s.pitW, s.pitE].map(p => [s.pit[0] + (p[0] - s.pit[0])*.95, s.pit[1] + (p[1] - s.pit[1])*.95]);
  const mid = q => q && [q.x + q.w/2, q.y + q.h/2]; return G.done({spots: s, terrain: 'wood', crossing: null, bg: null, sight: {k: 'hermitwood', cam: uv(33.6, .2), cell: mid(cell), spring: mid(spring), post: mid(post), pit: P0, fire: uv(34.7, -1.5)}}); }

/* THE SLAG GIANT: he stands on the tip above the furnaces with a foot either side of the cart road, so that everything that goes
   to Cinderhold goes between his boots. Heaps of old slag all about, the iron hand he lost with the carters' coal in it, and in
   the foot of the tip at his heel a door of iron plate. */
function slaggiant(seed){
  const G = open(seed, 'slaggiant', SFK.grass), {r, fk, decals, set, PL, keepAt} = G, w = wave(r, .7, .42, 1.1), s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); };
  const way = u => w(u)*Math.min(1, Math.abs(u - 31)/6); each(G, (x, y, u, v, i) => { if (Math.abs(v - way(u)) < .62 + .14*Math.sin(u*1.7)) fk[i] = SFK.sand; });
  spot('start', 47, way(47)); spot('end', 47, way(47)); spot('north', 19, way(19)); spot('set', 31.2, 0); spot('mid', 34.8, 0); spot('back', 27, .2); spot('hideW', 39.4, -5.1); spot('hideE', 40.6, 4.7); spot('hideS', 43.4, .9); spot('heel', 35.6, -3.5); spot('hand', 37.6, 3.1); spot('footL', 33.6, -1.9); spot('footR', 33.6, 1.7); spot('cart', 39.4, 1.1); spot('fireS', 39, -.9); spot('warmW', 36.4, -1.6); spot('warmE', 36.3, 1.2);
  s.south = s.mid.slice(); for (let u = 18; u < 49; u += .5) keepAt(uv(u, way(u)), 0); G.keep.delete(-1);
  const leg = (t, v) => { const [x, y] = uv(31, v), o = PL.put(t, Math.floor(x), Math.floor(y), 0); if (o) o.nofade = true; return o; }; leg('px_giantlegl', -1.5); leg('px_giantlegr', 1.5);
  const heel = set('px_giantheel', 33.7, -4, 0, {}, 16), hand = set('px_ironhand', 35.8, 3.5, 1, {}, 16);
  for (const [t, u, v, f] of [['slagheap', 37.4, -6], ['fx_cinderhill', 37.9, -4.6], ['slagheap', 38.7, 5.8], ['slagheap', 42, 2.6], ['fx_cinderhill', 41.6, -.6], ['slagheap', 29.4, 4.6], ['slagheap', 28, -4.4], ['slagheap', 24.6, -2.6], ['fx_cinderhill', 25.4, 2.9], ['slagheap', 22, 4.8], ['slagheap', 45, -4.6], ['slagheap', 45.6, 5.6], ['fallenframe', 22.6, -6.2], ['oldadit', 20, 2.6], ['coalbin', 40.2, 3.1], ['fx_wreckcart', 32, 6.4], ['slagheap', 33, -7.6], ['slagheap', 34, 8], ['fx_cinderhill', 43.4, -6.6]]) set(t, u, v, f || 0, {}, 20);
  each(G, (x, y, u, v, i) => { const q = r(), R = Math.hypot((u - 33)/2, v); if (R > 12 || !G.clear(i)) return; if (q < .035) PL.put(r() < .7 ? 'f_rocks' : 'f_charred', x, y, 0); else if (R > 6.5 && q < .075) PL.put(r() < .3 ? 'slagheap' : 'fx_cinderhill', x, y, 0); else if (q < .11) decals.push({c: x, r: y, type: 'd_crack'}); });
  s.cover = heel ? [[heel.x + 1.6, heel.y + 2.5], [heel.x + 2.5, heel.y + 1.6], [heel.x + 2.5, heel.y + 2.7], [heel.x + .4, heel.y + 2.6]] : [s.heel.slice()];
  return G.done({spots: s, terrain: 'hills', region: 'cinder', rock: 'ash', crossing: null, bg: null, sight: {k: 'slagman', cam: uv(29.6, 0), at: uv(31, 0), heel: heel && [heel.x + 1, heel.y + 1], hand: hand && [hand.x + 1, hand.y + 1], heaps: G.objs.filter(q => q.type === 'slagheap').map(q => [q.x + 1, q.y + 1])}}); }

/* EYRE FORCE: a beck coming off the fell over a great slate cliff, clear of the rock, into a round pool. The cliff stands round it
   in a half ring and is worn back behind the water, so there is a wet ledge right through from one bank to the other, a
   hollow with room for a few people, and at the back of it a doorway somebody cut. Banks and a path either side below. */
const FORCE = {foot: v => Math.abs(v) < 3.3 ? 29.6 + 1.92*Math.pow(Math.abs(v)/3.3, 3) : 30.1 + .13*v*v, pool: [36.9, 0], lip: 144};
export { FORCE };
function eyreforce(seed){
  const G = open(seed, 'eyreforce', SFK.grass), {r, tiles, fk, used, block, decals, set, PL, keepAt} = G, w = wave(r, .7, .5, 1.3), bw = wave(r, .7, .34, .9), s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); };
  const beck = u => bw(u)*Math.min(1, Math.max(0, (u - 39)/5)), side = (u, k) => u < 41 ? k*(5.2 - Math.max(0, u - 38)*.35) + (k > 0 ? .3 : -.2)*Math.sin(u) : beck(u) + k*(3.4 + .5*w(u));
  const ph = r()*6;
  each(G, (x, y, u, v, i) => { const R = Math.hypot((u - FORCE.pool[0])/3, v/3.9) + .07*Math.sin(3*Math.atan2(v, u - FORCE.pool[0]) + ph) + .04*Math.sin(7*Math.atan2(v, u - FORCE.pool[0]));
    if (u < FORCE.foot(v)){ used[i] = 1; block[i] = 1; fk[i] = u < FORCE.foot(v) - 3 ? SFK.grass : SFK.stone; return; }
    if (R < 1 || u > 38.6 && Math.abs(v - beck(u)) < 1.02 + .24*Math.sin(u*1.3 + ph)){ tiles[i] = T.WATER; used[i] = 1; return; }
    if (u < 32.7 - .06*v*v + .3*Math.sin(v*2.3 + ph)) fk[i] = SFK.stone; else if (u < 34.4 && Math.abs(v) < 5.8 || R < 1.17 + .1*Math.sin(5*Math.atan2(v, u - FORCE.pool[0]) + ph) || u > 33 && Math.min(Math.abs(v - side(u, -1)), Math.abs(v - side(u, 1))) < .62) fk[i] = SFK.sand; });
  spot('start', 47, side(47, 1)); spot('end', 47, side(47, -1)); spot('south', 46.5, side(46.5, 1)); spot('up', 47, side(47, -1));
  spot('bank', 40.4, 4.9); spot('bankS', 42, 3.7); spot('lip', 36.6, 5.1); spot('ledgeE', 33, 4.7); spot('hollowE', 31.9, 2.1); spot('hollow', 31.6, .2); spot('door', 30.5, 0); spot('hollowW', 31.8, -1.9); spot('ledgeW', 33, -4.6); spot('lipW', 36.6, -5.1); spot('west', 40.2, -4.9); spot('westS', 42.2, -3.6); spot('sitE', 38.6, 5.4); spot('sitW', 38.4, -5.5);
  s.set = s.hollow.slice(); s.mid = s.bank.slice(); s.north = s.ledgeE.slice(); s.east = s.bank.slice(); for (let u = 29; u < 34.4; u += .5) for (let v = -5; v <= 5; v += .5) keepAt(uv(u, v), 0);
  for (let u = 34; u < 49; u += .5) for (const k of [-1, 1]) keepAt(uv(u, side(u, k)), 0); G.keep.delete(-1);
  for (const [t, u, v, f] of [['slatestack', 43.4, 6.2], ['slatestack', 42.2, 6.8, 1], ['sledge', 45, 6.4, 1], ['f_bucket', 40, 6.2], ['fx_boulders', 35.2, -6.7], ['fx_outcrop', 35.6, 7.2], ['fx_boulders', 39.4, -7.2], ['fx_waycairn', 44.6, -5.6], ['fx_outcrop', 42.6, -7], ['f_rock_moss', 45.6, 1.6], ['f_rocks', 43.4, -1.9], ['fx_boulders', 34.7, 3.3], ['f_rocks', 34.5, -3.4], ['f_rock_moss', 34.9, -4.3]]) set(t, u, v, f || 0, {}, 18);
  each(G, (x, y, u, v, i) => { const q = r(), R = Math.hypot((u - 38)/2, v); if (R > 13 || !G.clear(i)) return; const near = Math.hypot((u - 36.9)/3, v/3.9) < 1.7; if (near && q < .16) PL.put(r.pick(['f_fern', 'f_rocks', 'f_fern']), x, y, 0); else if (R > 6 && q < .05) PL.put(r.pick(['f_rock_moss', 'f_birch', 'f_rock_moss', 'fx_outcrop']), x, y, 0); else if (q < .2) PL.put(r() < .6 ? 'f_tallgrass' : 'f_bracken', x, y, 0); else if (near && q > .7) decals.push({c: x, r: y, type: 'd_moss'}); });
  s.cover = [s.bank.slice(), s.west.slice(), s.lip.slice(), s.lipW.slice()];
  return G.done({spots: s, terrain: 'hills', region: 'fells', crossing: null, bg: null, sight: {k: 'force', cam: uv(31.4, 0)}}); }

/* THE WHITECROWN POOLS: the place is the hillside. White steps come down across the whole of it, each brimming into the
   next (whitehill.js has its shape); the lowest big pool is the one people bathe in, and the herders camp below on the warm soil. */
function whitepools(seed){
  const G = open(seed, 'whitepools', SFK.grass), {r, tiles, fk, used, block, set, PL, keepAt} = G, s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); };
  each(G, (x, y, u, v, i) => { const h = hillAt(u, v), w = waterAt(u, v), white = Math.abs(v) < 8 && u < 41; if (white && (u < 36.2 - .16*Math.max(0, Math.abs(v) - 4) && Math.abs(v) < 6.8 || w > DEEPS && h.P)){ used[i] = 1; block[i] = 1; } else if (!h.P && w > .12){ tiles[i] = T.WATER; used[i] = 1; } });
  spot('rimS', 39.85, 2.2); spot('rimN', 37.25, 2.15); spot('camp', 47.4, 2.6); spot('campW', 47.6, 1); spot('n', 37.9, 2); spot('nw', 37.4, 1.3); spot('ne', 37.1, 4.7); spot('w', 39.1, .05); spot('e', 37.7, 5.4); spot('sw', 39, 1.3); spot('se', 39.2, 3); spot('s', 38.9, 2.4); spot('in5', 38, .4); spot('in6', 38.8, 2.45); spot('drain', 38.6, 2.6, 0); spot('sluice', 37.7, -.3, 0); spot('slabE', 37.9, .35); spot('slabW', 38.2, -1.4);
  spot('trail', 36.6, 8.4); spot('trailW', 37, -8); spot('look', 41.2, -6); spot('fire', 46.4, 1.9, 0); spot('lie', 46.6, 3.4); spot('tent', 50.3, 4.1); s.start = s.camp.slice(); s.end = s.trailW.slice(); spot('south', 49, -.6); s.north = s.trail.slice(); s.west = s.look.slice(); s.east = s.trail.slice(); s.mid = s.s.slice(); s.set = s.n.slice();
  for (let u = 39.4; u < 50; u += .4) for (const v of [2.4, 3.2]) keepAt(uv(u, v), 0); for (let q = 0; q <= 1; q += .06){ keepAt(uv(36.6 + 1.8*q, 8.4 - 2.7*q), 0); keepAt(uv(37 + 3*q, -8 + 9.2*q), 0); }
  for (const [t, u, v, f] of [['firepit', 46.4, 1.9], ['lavvu', 48.2, 5], ['sledge', 48.9, 3.3, 1], ['logseat', 47.9, 1.2], ['lavvu', 52, 1, 1], ['furbale', 50.6, 2.9], ['fx_boulders', 40.8, 9.2], ['fx_outcrop', 33.6, -10.2], ['fx_boulders', 46.6, -6.6], ['f_rock_moss', 42.4, 8.2], ['f_birch', 38, 10], ['f_birch', 45, -8.8], ['f_birch', 31, -10.4]]) set(t, u, v, f || 0, {}, 18);
  for (let u = 43.4; u < 55; u += .4){ const [v, w] = beckAt(u); for (const e of [-w - .4, 0, w + .4]) keepAt(uv(u, v + e), 0); }
  each(G, (x, y, u, v, i) => { const q = r(), R = Math.hypot((u - 39.5)/1.2, v); if (R > 15 || !G.clear(i) || q >= .045 && vn(v*.55 + 3, u*.6 + 11) < .46 || u < 47 && Math.abs(v) < 6.6 || u < 32 && Math.abs(v) < 9) return; if (q < .045) PL.put(r.pick(['f_rock_moss', 'f_rocks', 'f_rock_moss']), x, y, 0); else if (q < .24) PL.put(r.pick(['f_tallgrass', 'f_bracken', 'f_tallgrass']), x, y, 0); });
  s.cover = [s.w.slice(), s.e.slice(), s.sw.slice(), s.se.slice()];
  return G.done({spots: s, terrain: 'peaks', region: 'rimefields', crossing: null, bg: null, sight: {k: 'whitepools', moor: true, warm: true, cam: uv(37, 1)}}); }

/* THE WHALE STRAND: dunes above, the sea below, and at the tide's edge a whale the tide has left. The old whalers' slip runs
   down to the same place under the sand, because whales have always come in here. */
export const STRAND = {sea: v => 42.6 + .9*Math.sin(v*.42 + .6) + .4*Math.sin(v*1.1), whale: [40.2, 0], half: 3.5};
function whalestrand(seed){
  const G = open(seed, 'whalestrand', SFK.sand), {r, tiles, fk, used, block, set, PL, keepAt} = G, s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); }, crest = v => 31.6 + 1.1*Math.sin(v*.5 + 2) + .5*Math.sin(v*1.3), W = STRAND.whale;
  each(G, (x, y, u, v, i) => { if (u > STRAND.sea(v)){ tiles[i] = T.WATER; used[i] = 1; return; } if (Math.hypot((u - W[0])/1.15, (v - W[1])/STRAND.half) < 1){ used[i] = 1; block[i] = 1; return; } if (u < crest(v) + .5*r()) fk[i] = SFK.grass; });
  spot('crest', 30.8, 1.4); spot('crestW', 30.6, -4.4); spot('crestE', 30.4, 6); spot('back', 38.4, -.4); spot('backW', 38.5, -2.2); spot('backE', 38.5, 1.8); spot('head', 39.6, -4.2); spot('tail', 39.8, 4.3); spot('trench', 38.1, 3.2); spot('eye', 40.8, -4.5); spot('fluke', 40.9, 4.6); spot('slip', 37, 5); spot('high', 36, 1); spot('highW', 36.2, -3.4); spot('surf1', 40.2, -5.2); spot('surf2', 41.7, 6.8); spot('surfN', 37.4, -5.6); spot('surfM', 39.8, 0);
  s.line = []; for (const v of [-3.4, -1.8, -.2, 1.5, 3.2, 4.9]) s.line.push(uv(STRAND.sea(v) - 1.1, v)); ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'].forEach((k, n) => { s[k] = s.line[n]; keepAt(s[k]); }); delete s.line;
  spot('dune', 33.6, -1); s.start = s.crest.slice(); s.end = s.crestE.slice(); s.south = uv(41, 8.4); keepAt(s.south); s.north = s.crest.slice(); s.west = s.crestW.slice(); s.east = s.crestE.slice(); s.mid = s.high.slice(); s.set = s.back.slice();
  for (let q = 0; q <= 1; q += .06) for (const [a, b] of [[[30.8, 1.4], [38.4, -.4]], [[30.6, -4.4], [38.5, -2.2]], [[30.4, 6], [38.1, 3.2]]]) keepAt(uv(a[0] + (b[0] - a[0])*q, a[1] + (b[1] - a[1])*q), 0);
  for (const [t, u, v, f] of [['upboat', 34.4, 8.6, 1], ['fx_whalebones', 35, -8.4], ['whaleribs', 32.6, 10.6], ['fx_driftwood', 37.6, -8.2, 1], ['fx_wrack', 39.4, 7.8], ['fx_kelpheap', 38.6, -7.2], ['fx_wrack', 36.8, 8], ['creelheap', 33.8, 6.8], ['netrack', 30.6, 9.4, 1], ['fx_outcrop', 33, -11], ['fx_boulders', 38.4, 11], ['f_tub', 36.8, -2.4], ['fx_rockpool', 40.4, -8.8], ['fx_driftwood', 34.2, -5.4]]) set(t, u, v, f || 0, {}, 18);
  each(G, (x, y, u, v, i) => { const q = r(), R = Math.hypot((u - 37)/1.3, v); if (R > 15 || !G.clear(i)) return; const c = crest(v); if (u < c + 1.4 && q < .07 + .3*Math.max(0, Math.sin(v*.9 + u*.7)*Math.sin(u*1.3 - v*.35))) PL.put(q < .02 ? r.pick(['f_bush', 'f_rocks']) : 'f_tallgrass', x, y, 0); else if (u > 37 && u < 41.4 && q > .985) PL.put('fx_wrack', x, y, 0); });
  s.cover = [s.high.slice(), s.highW.slice(), s.trench.slice(), s.head.slice()];
  return G.done({spots: s, terrain: 'coast', region: 'skerry', crossing: null, bg: null, sight: {k: 'whalestrand', cam: uv(38.6, 0)}}); }

/* THE STAIR OAK: a clearing no bigger than the oak's own crown. Its stair climbs across the front of it from the right (oakstair.js has the treads), the forest's letters lie in the hollow at
   its foot, and a great limb on the left leans on a pole. Nobody walks under the stair, nor through its rail: on by the foot of it, or off the end of the landing. */
function stairoak(seed){
  const G = open(seed, 'stairoak', SFK.grass), {r, fk, used, block, decals, set, PL, keepAt} = G, edge = wave(r, .7, 2, 5), w = wave(r, .7, .7, 1.9), s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); }, line = (a, b) => { for (let t = 0; t <= 1; t += .03) keepAt([a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t], 0); };
  each(G, (x, y, u, v, i) => { if (shutAt(u, v)) block[i] = 1; if (roundAt(u, v).r < OAK.out + .6) used[i] = 1;
    if (Math.abs(v + .7 - w(u*.5)*Math.min(1, Math.max(0, u - 39)/8)) < .8 && u > 38.2 || Math.hypot((u - 38.8)/1.3, v - .6) < 2.2 + edge(u + v)*.4) fk[i] = SFK.sand; });
  spot('start', 47.5, -.6); spot('end', 47.5, -.6); spot('west', 38.6, -6.1); spot('north', 30, -7.6); spot('east', 37.4, 9.4); spot('foot', 39.3, 2.7); spot('hidA', 40.3, 3.9); spot('hidB', 38.5, 4.4); spot('hidC', 39.5, 5.3); spot('mid', 40.8, -.6); spot('set', 39, -.3, 0);
  [256, 226, 200, 96, 58, 14].forEach((a, n) => spot('t' + (n + 1), ...spotAt(a), 0));      /* (from the landing down: three come out on the left, three still going up on the right) */
  spot('post', 39, -.3); spot('postW', 39.8, -2.1); spot('postS', 40.3, -1.7); spot('postE', 40.3, .4); spot('ropeW', 39.5, -5.6); spot('ropeW2', 40.9, -5.3); spot('ropeE', 41, -2.3); spot('ropeE2', 42.2, -3); spot('butt', 39.9, -4); spot('butt2', 38.2, -5); spot('bench', 42.6, 2.6); spot('bench2', 43, 1.2); spot('bench3', 42.2, 4);
  s.south = s.mid.slice(); for (const k of ['west', 'north', 'east', 'start', 'foot', 'bench']) line(s[k], s.mid); line(s.east, s.foot); line(s.foot, uv(...spotAt(6))); line(s.west, s.butt);
  set('logseat', 42.4, 1.8, faced(0, 0), {}, 12); set('logseat', 41.6, 3.9, faced(1, 0), {}, 12); set('stumpseat', 43.4, 3.4, 0, {}, 10); set('ox_cordwood', 33.4, 6.2, faced(0, 0), {}, 14); set('fx_logpile', 35.4, 7.4, faced(1, 0), {}, 14); set('fx_hollowoak', 31, -9.6, 0, {}, 24); set('fx_bramblebank', 45, -6.4, 0, {}, 24); set('fx_erratic', 43.6, 7.4, 0, {}, 14); set('f_log', 44.6, -3.9, 0, {}, 14);
  each(G, (x, y, u, v, i) => { const dx = (u - 37.5)/8.4, dy = v/6.6, R = Math.hypot(dx, dy) + edge(Math.atan2(dy, dx)*2)*.08, q = r(); if (R > 2.5) return; if (R > 1){ const near = u > 37.5; if (G.clear(i) && q < (near ? (R < 1.3 ? .04 : .11) : R < 1.35 ? .2 : .18)) PL.put(r.pick(['f_oak', 'f_tree', 'f_birch', 'f_oak', 'f_tree2', 'f_birch']), x, y, 0); else if (G.clear(i) && q < .5) PL.put(r.pick(['f_bush', 'f_fern', 'f_bracken', 'f_fern', 'f_fern']), x, y, 0); }
    else if (G.clear(i) && q < .05 + .2*R) PL.put(r.pick(['f_fern', 'f_bracken', 'f_flowers', 'f_fern', 'f_weeds2', 'f_rock_moss']), x, y, 0); else if (q > .9) decals.push({c: x, r: y, type: 'd_moss'}); });
  s.cover = [s.postW.slice(), s.postE.slice(), s.bench.slice(), s.butt.slice()];
  return G.done({spots: s, terrain: 'wood', region: 'deepweald', crossing: null, bg: null, sight: {k: 'stairoak', cam: uv(32.6, -.2)}}); }

/* THE RINGING BOWL: a bowl of black glass as wide as the screen (glassbowl.js has its shape). You go down into it by the front, where the rim has fallen and sand has made a slope; over the sides at a pinch. */
function ringingbowl(seed){
  const G = open(seed, 'ringingbowl', SFK.grass), {r, fk, used, block, decals, set, PL, keepAt} = G, edge = wave(r, .7, 2, 5), s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); }, line = (a, b) => { for (let t = 0; t <= 1; t += .03) keepAt([a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t], 0); };
  each(G, (x, y, u, v, i) => { const q = outAt(u, v); if (q < 1.2) used[i] = 1; if (q < 1.08) fk[i] = SFK.stone; if (q > .97 && q < 1.16 && !(u > BOWL.u && Math.abs(v) < 1.3) && !(Math.abs(u - 36.2) < .9 && v < 0) && !(Math.abs(u - 34) < .9 && v > 0)) block[i] = 1; if (q >= 1 && u > BOWL.u && Math.abs(v - roadAt(u)) < 1 + .3*edge(u*2)) fk[i] = SFK.sand; });
  spot('start', 46.5, .2); spot('end', 46.5, .2); spot('west', 36.4, -6.6); spot('east', 34, 6.6); spot('north', 27, 1.5); spot('mid', 37.2, .2); spot('set', 34.6, -.4, 0);
  spot('hole', 33.5, 0.9); spot('holeW', 33.7, -0.5); spot('holeE', 33.9, 2.2); spot('holeS', 34.9, 1); spot('holeN', 32.5, 0.5); spot('rope', 36.3, 0.4); spot('by', 36.9, 1.9); spot('by2', 35.6, 2.6); spot('by3', 35, -1);
  spot('heap', 33.8, 1.3); spot('eatW', 34.6, -.6); spot('eatS', 35.9, .5); spot('eatE', 35.4, 2.2); spot('eatS2', 36.3, 1.9); spot('eatW2', 35.5, -1.6); spot('eatN', 33.2, -.4); spot('stone', 33.4, -.2);
  s.south = s.mid.slice(); for (const k of ['west', 'east', 'start']) line(s[k], s.mid); G.keep.clear(); for (const k in s) keepAt(s[k], 1); for (const k of ['west', 'east', 'start']) line(s[k], s.mid);
  for (const [t, u, v, f] of [ ['fx_outcrop', 27.6, -8.6, 0], ['claimstake', 41.4, 2.6, 0], ['claimstake', 27.4, 2.8, 1], ['fx_boulders', 24.6, 5.2, 1]]) set(t, u, v, f, {}, 18);
  each(G, (x, y, u, v, i) => { const q = outAt(u, v), t = r(); if (q > 1.2 && q < 3 && G.clear(i)){ if (t < .05) PL.put(r.pick(['f_rocks', 'f_tallgrass', 'f_tallgrass']), x, y, 0); else if (t < .058 && q > 1.7) PL.put('f_deadtree', x, y, 0); } });
  s.cover = [s.heap.slice(), [s.heap[0] + .9, s.heap[1] + .2]];
  return G.done({spots: s, terrain: 'ash', region: 'shatter', rock: 'ash', crossing: null, bg: null, sight: {k: 'ringingbowl', swept: true, cam: uv(33.6, 0)}}); }

/* THE ICE FACE: the foot of the great ice, and the pool the cutters have sawn out of the lake under it (iceface.js has its cells). A ladder's row across the water can be walked, but nobody is ever sent there until there is a ladder. */
function iceface(seed){
  const G = open(seed, 'iceface', SFK.grass), {r, tiles, fk, used, block, set, PL, keepAt} = G, s = {}, spot = (k, u, v, R) => { s[k] = uv(u, v); keepAt(s[k], R); }, line = (a, b) => { for (let t = 0; t <= 1; t += .03) keepAt([a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t], 0); };
  each(G, (x, y, u, v, i) => { if (Math.hypot((x - 36.5)/9, (y - 37.5)/9) < 1) fk[i] = SFK.stone; if (u < 30.9){ used[i] = 1; block[i] = 1; } if (openAt(x, y)){ used[i] = 1; if (!(y === LADDER.y && x >= LADDER.x0 - 1 && x < LADDER.x1)) block[i] = 1; } });
  s.floe = [34.5, 36.5]; s.rung = [36.5, 36.5]; spot('start', 47.5, 2.6); spot('end', 47.5, 2.6); spot('west', 40.4, -7.6); spot('east', 36.4, 7.6); spot('north', 33, 6); spot('mid', 40.4, 1.2); spot('set', 37.7, 1.6, 0);
  s.shore = [38.7, 36.5]; s.shoreN = [39, 34.3]; s.shoreS = [38.9, 38.9]; s.shoreW = [36.6, 40.5]; s.shoreW2 = [38.5, 41.7]; s.shoreE = [40.8, 35.2]; for (const k of ['shore', 'shoreN', 'shoreS', 'shoreW', 'shoreW2', 'shoreE']) keepAt(s[k], 1);
  spot('dig', 31.7, 1.2); spot('digE', 32.1, 2.5); spot('digW', 31.8, .1); spot('wall', 32.9, 1.3); spot('wallE', 33, 3.1); spot('wallW', 32.1, -.2); spot('wallS', 34.4, 2.5); spot('wallL', 31.9, -1.9); spot('wallR', 33.6, 4.9); set('firebasket', 42.3, 1.8, 0, {}, 8); spot('fire', 42.3, 1.8, 2); spot('fireW', 42.6, .3); spot('fireS', 44, 1.6); spot('fireE', 42.4, 3.4); spot('fireN', 41, 2.4); spot('saw', 36.6, 4.2); spot('sled', 37.8, 5.4);
  s.south = s.mid.slice(); for (const k of ['west', 'east', 'start', 'north', 'shore', 'wall']) line(s[k], s.mid); line(s.wall, s.wallE); line(s.wallL, s.wall); line(s.wallE, s.wallR); line(s.wallR, s.east); line(s.west, s.shoreW2);
  set('logseat', 43.6, .4, faced(1, 0), {}, 12); set('logseat', 43.4, 3.4, faced(0, 0), {}, 12); set('sledge', 37.6, 6.6, faced(0, 0), {}, 18); for (const [t, u, v, f] of [['fx_snowrock', 45.6, -5.6, 0], ['fx_drift', 35.4, -7.4, 0], ['fx_drift', 33.8, 8.4, 1], ['fx_snowpines', 47, 7.6, 0], ['fx_snowrock', 41.6, 8.2, 1], ['fx_drift', 46.6, -2.6, 1], ['fx_waycairn', 46, 4.4, 0]]) set(t, u, v, f, {}, 20);
  each(G, (x, y, u, v, i) => { const q = r(); if (u > 43 + 1.5*Math.sin(v*.6) && !(u < 46.5 && v < 1 && v > -4.5) && G.clear(i) && Math.hypot((u - 38)/12, v/11) < 2.2){ if (q < .1) PL.put(r.pick(['f_pine_snow', 'f_spruce', 'f_pine_snow', 'f_birch_snow']), x, y, 0); else if (q < .14) PL.put('f_rock_snow', x, y, 0); } });
  const lying = new Uint8Array(tiles.length).fill(1); each(G, (x, y, u, v, i) => { if (Math.abs(u - 43 - .5*Math.abs(v - 1.5)) < 1.2 && v > -4 && v < 6 || u > 42 && Math.abs(v - 2.2 - .6*Math.sin(u*.5)) < 1.5) lying[i] = 2; });      /* (trodden round the fire, and down the way they come) */
  s.cover = [s.dig, s.digE, s.digW].map(p => p.slice());
  return G.done({spots: s, terrain: 'peaks', region: 'hoarfast', rock: 'snow', snow: lying, crossing: null, bg: null, sight: {k: 'iceface', cold: true, cam: uv(34, .2)}}); }

export const SIGHT_MAPS = {st_gullhole: gullhole, st_ninemaids: ninemaids, st_blacksands: blacksands, st_wykehall: wykehall, st_ashlow: ashlow, st_whitehorse: whitehorse, st_beaconhill: beaconhill, st_drownedtower: drownedtower, st_gulllighthouse: gulllighthouse, st_stbrede: stbrede, st_kellwood: kellwood, st_slaggiant: slaggiant, st_eyreforce: eyreforce, st_whitepools: whitepools, st_whalestrand: whalestrand, st_stairoak: stairoak, st_ringingbowl: ringingbowl, st_iceface: iceface};
/* what grows wild there is kept apart from the props: each is drawn on its own (view/wildplants.js), and nothing stands in anybody's way */
const WILD_PROP = /^f_(tallgrass|weeds2?|fern|bracken|bush|reeds|flowers|rocks|rock_moss|rock_snow)$/;
export const sightMap = (seed, map) => { const d = SIGHT_MAPS[map](seed); d.wild = d.props.filter(p => WILD_PROP.test(p.type)); d.props = d.props.filter(p => !WILD_PROP.test(p.type)); return d; };
