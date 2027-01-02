/* Event scenes (the user, 28 Oct: "any quest small or otherwise should have a small instance map of the event, where
   i'm brought to an area view like i would to a dungeon ... bandits ambushing then a instance area appears where it
   happens and resolves ... not just a text line in the log. unless it's like finding gold on the ground").

   Every road event with people or beasts in it (and every story arc's road step) is played out on a small piece of
   the road: the area is built from the country it happens in (the verge, the trees, a ford, a shrine, a camp, a
   ruined chapel, a mountain pass, the fen), the people in it stand where they would, and the Company walks up the road
   into it. A fight is fought on the combat engine (sim/run.js newScene/sceneStep); anything else is staged in beats:
   who walks where, who says what (heroes in their own voices), who kneels, digs or pushes. Weather-only lines (fog,
   frost, an ash squall) and small finds stay text.

   Like a raid, a scene is settled from its own seed when the Company sets out (sim/events.js roadEvents), so watching
   it changes nothing: the view replays it in step with the hall clock while the Company stands on the road. The
   fight's hurts are what the party carries on (T.mods.hp); nobody dies in a scene (the downed are got up after).
   Seeded, deterministic; the area is sim data (the paths and the fight use it), its look is drawn by view/world.js. */
import { SIGHT_MAPS, sightMap } from './sightmap.js';
import { SIGHT_SCENES, SIGHT_SCENE_TITLES } from './sightscenes.js';
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { isSolid, lightSpec, lightOf, faced, isFaced, rotOf, CATALOGUE } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';
import { narrow, gapBlock } from './narrows.js';
import { sceneFlora, campFlora } from '../world/rules.js';
import { streamOf, streamS, streamX, roadY, ferryHw } from '../world/streams.js';
import { seatsOf } from '../world/seats.js';
import { buildIsle } from './gullmap.js';
import { buildKarnCamp } from './karncamp.js';
import { buildLanding } from './landingmap.js';      // a turn of the tower's stair, a Keepers' landing (iq-m5-450)
import { buildDelve } from './delvemap.js';
import { buildDeck, DECK_MAPS } from './deckmap.js';      // a riverboat's deck, a ship's, a quay (iq-m5-256)
import { countryDress } from '../world/scenedress209.js';      // (iq-m5-209: view only, on the margin)
import { buildField, FIELD_MAPS } from './battlefield.js';
import { buildArena, OVAL_MAPS } from './arenamap.js';      // the Guild Tourney's oval arena (iq-m5-404)

export const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};
export const SW = 46, SH = 32;      // big enough that the edge of the world is seldom on screen
/* what blocks, the 3D things' footprints (turned with their variant) and what is low enough to be painted into the
   ground all come from the World Builder engine's catalogue (src/world/catalogue.js); everything is placed through
   its placer (src/world/place.js) */
/* the country's trees and undergrowth (tools/art/flora.py), by kind of land: the World Builder engine's one nature
   table (src/world/rules.js NATURE), drawn here as sprites */
/* ------------------------------------------------------------------ the area */
/* map: road | woods | camp | ford | bridge (washed out) | ferry | shrine | crossroads | ruin | pass | fen | farm | battle | barn | base (a forward camp)
   land: {terrain, region}; night: a fire is lit at a camp */
/* (place5, 21 Dec) the camps (bivouac, base) laid with the open-world atlas's rules known to the placer (zone 'world',
   src/world/placerules.js): soft, each breach reported for the checks, the layout itself fixed by hand */
export const CAMP_LAY = {on: true};
/* (place6) the road scenes (every other map here) read the same way, soft */
export const ROAD_LAY = {on: true};
const RULE_WHY = new Set(['anchor', 'clearance', 'away', 'seat', 'doorway', 'split']);
/* what an outcrop beside a road is made of, by its country: great stones, middling, small, and what lies loose at their feet */
const OUTCROP = {
  plain: {great: ['fx_tor', 'fx_erratic', 'fx_boulderfield', 'fx_boulders'], mid: ['fx_boulders', 'fx_boulderfield', 'fx_splitrock'], small: ['f_rock_moss', 'f_rocks', 'f_rubble', 'f_bracken'], floor: ['d_rubble', 'd_weeds', 'd_leaves']},
  fen: {great: ['fx_erratic', 'fx_boulders', 'fx_boulderfield'], mid: ['fx_boulders'], small: ['f_rock_moss', 'f_rock_moss', 'f_rocks', 'f_reeds'], floor: ['d_rubble', 'd_weeds', 'd_mud']},
  snow: {great: ['fx_tor', 'fx_erratic', 'fx_boulderfield'], mid: ['fx_snowrock', 'fx_boulders', 'fx_snowrock'], small: ['f_rock_snow', 'f_rock_snow', 'fx_snowrock', 'f_rocks'], floor: ['d_snow0', 'd_snow1', 'd_rubble']},
  ash: {great: ['fx_basalt'], mid: ['fx_basalt'], small: ['f_rocks', 'f_rubble', 'f_deadbush'], floor: ['d_ash', 'd_rubble']}};
export function buildArea(seed, map, land, lay){
  if (land && land.own) return land.own;      // a bout on the hall's own yard (sim/tryout.js): the ground is there already
  if (OVAL_MAPS.has(map)) return buildArena(seed, map, land);      // the Guild Tourney's oval arena at Highmoor (iq-m5-404, sim/arenamap.js)
  if (FIELD_MAPS.has(map)) return buildField(seed, map, land);      // a great beast's battlefield (iq-m5-277, sim/battlefield.js)
  if (map === 'gullrock') return buildIsle(seed, land);
  if (SIGHT_MAPS[map]) return sightMap(seed, map);      // a sight's own place (sim/sightmap.js)
  if (map === 'karncamp') return buildKarnCamp(seed, land);      // the first legendary dungeon's two camps
  if (map === 'delve') return buildDelve(seed, land);      // a room of a dungeon, for a contract shown again (457, sim/delvemap.js)
  if (map === 'landing') return buildLanding(seed, land);      // the tower's (iq-m5-450, sim/landingmap.js)
  if (DECK_MAPS.has(map)) return buildDeck(seed, map, land);      // the water's own scenes (iq-m5-256, sim/deckmap.js)      // Gull Rock: the sea and the island (iq-m5-189, sim/gullmap.js)
  const W = map === 'bivouac' || map === 'base' ? 56 : SW, H = map === 'bivouac' || map === 'base' ? 44 : lay && lay.H || SH, r = rng(hashSeed('area', seed, map));      // (the Company's camp a little bigger, so its country runs off past the screen's edge)
  const tiles = new Uint8Array(W*H).fill(T.FLOOR), fk = new Uint8Array(W*H), wk = new Uint8Array(W*H).fill(2), sky = new Uint8Array(W*H).fill(1), block = new Uint8Array(W*H), used = new Uint8Array(W*H);
  const props = [], decals = [], objs = [], at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x;
  const terrain = (land && land.terrain) || 'farm', region = (land && land.region) || 'vellmarch';
  const snowy = region === 'frostspine' || terrain === 'peaks', ashy = region === 'cinder' || terrain === 'ash', fen = region === 'gloamfen' || terrain === 'marsh' || map === 'fen';
  const ground = snowy || ashy ? SFK.sand : SFK.grass; fk.fill(ground);
  // the road: two cells wide, wandering a little, from the left edge (where the Company comes in) to the right
  const s00 = r.range(0, 6), s0 = land && land.ph != null ? land.ph : s00, mid = Math.floor(W/2), LF = map === 'ferry' && land && land.ferry, St = streamOf(map, mid, s0, LF ? ferryHw(LF.w) : 0), RL = Object.assign({y0: H/2, amp: 1.3, f: .21, ph: s0, flat: St ? {x: mid + .5, r: St.flat} : null}, lay ? {amp: lay.amp, f: lay.f, m: lay.m || 0, x0: mid + .5} : null), ry = x => Math.round(roadY(RL, x + .5) - 1);      // (a river's crossing: the road runs straight and square to the water near it, iq-m5-146)
  const road = new Uint8Array(W*H);
  for (let x = 0; x < W; x++){ const y = ry(x); for (const yy of [y, y + 1]){ const i = at(x, yy); if (i >= 0 && !(lay && (lay.glade || lay.x1 != null && x >= lay.x1 - 2))){ road[i] = 1; fk[i] = map === 'pass' || snowy ? SFK.sand : SFK.sand; } } }
  if (map === 'crossroads') for (let y = 0; y < H; y++) for (const xx of [mid, mid + 1]){ const i = at(xx, y); road[i] = 1; fk[i] = SFK.sand; }
  const onRoad = (x, y) => { const i = at(x, y); return i >= 0 && road[i]; };
  const roadD = (x, y) => { let d = 99; for (let k = -4; k <= 4; k++){ const xx = x + k; if (xx < 0 || xx >= W) continue; const yy = ry(xx); d = Math.min(d, Math.hypot(k, Math.max(0, yy - y, y - yy - 1))); }
    if (map === 'crossroads') d = Math.min(d, Math.max(0, mid - x, x - mid - 1)); return d; };
  const camp = map === 'bivouac' || map === 'base', PL = placer({W, H, tiles, used, block, props, objs, road, view: 'scene', zone: (camp ? CAMP_LAY.on : ROAD_LAY.on) ? 'world' : null, ruleSoft: true});      // (place5: a camp's pieces read by the open-world atlas's rows; soft: the camp is laid by hand and its breaches fixed in the layout, never moved here)
  const put = (type, x, y, o) => PL.put(type, x, y, 0, o);
  const obj = (type, x, y, v, o) => PL.put(type, x, y, v, o);
  const decal = (type, x, y) => decals.push({c: x, r: y, type});
  const water = (x, y) => { const i = at(x, y); if (i < 0 || road[i]) return; tiles[i] = T.WATER; used[i] = 1; };
  const wall = (x, y) => { const i = at(x, y); if (i < 0 || road[i]) return; tiles[i] = T.VOID; used[i] = 1; wk[i] = map === 'ruin' ? 2 : 4; };      // (4: natural rock, view/cliffart.js; a ruin's walls are its masonry, iq-m5-116)
  const spots = {}, ford = [], d0 = {};          // ford: the road's cells in the stream (shallow water over stones, drawn by view/ground.js)
  // the set piece, beside the road at the middle
  const sideY = (x, k) => ry(x) + (k < 0 ? k : k + 1);           // k cells off the road: negative above (north), positive below
  // a river across the road (iq-m5-146, the user, 7 Nov: "the bridge is just some plank"): its cells from the same course
  // the ground paints (src/world/streams.js), so what is water to the sim is the water you see; its banks kept clear of
  // trees and rocks (only reeds grow at the water's edge); and a real crossing: a ford's stepping stones, a washed-out
  // bridge's stubs at both banks with a ford upstream for the long way round, or a ferry boat between two landing stages
  // on its rope (3D models from view/propart.js, the boat itself played by the 'ferry' beat in sim/run.js)
  if (St){
    const bank = new Float32Array(W*H), sd = (x, y) => streamS(St, x + .5, y + .5);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y), e = Math.abs(sd(x, y)) - St.hw; bank[i] = e;      // (e: cells from the water's edge, < 0 in it)
      if (e >= .1) continue; if (road[i] && map === 'ford'){ ford.push(i); continue; } tiles[i] = T.WATER; used[i] = 1; }
    PL.G.soil = (i, E) => E.wet ? bank[i] > -.45 : bank[i] > (E.tree ? 1.8 : 1.1);      // (nothing but reeds at the water's edge; a tree's crown stands back from it)
    d0.bank = bank; d0.crossing = map;
    const yc = ry(mid) + 1, cx = streamX(St, yc), xWe = cx - St.hw, xEe = cx + St.hw, land = (x, y) => { const i = at(x, y); if (i >= 0){ tiles[i] = T.FLOOR; used[i] = 0; fk[i] = ground; } };
    // reeds along both banks, here and there, off the road and its landings
    for (let y = 0; y < H && !ashy; y++) for (const sg of [-1, 1]){ if (Math.abs(y - yc + .5) < 3) continue;      // (no reed beds in the Cinder Reach's ash)
      const x = Math.floor(streamX(St, y + .5) + sg*(St.hw + .2)); if (hashSeed('reed', seed, y*2 + (sg > 0 ? 1 : 0)) % 5 < 2) put('f_reeds', x, y); }
    if (map === 'ford'){ spots.set = [mid + .5, yc]; for (let y = yc - 3; y <= yc + 2; y++) for (let x = Math.floor(xWe) - 2; x <= Math.ceil(xEe) + 1; x++){ const i = at(x, y); if (i >= 0 && !road[i] && tiles[i] === T.FLOOR) used[i] = 1; } }
    if (map === 'ferry'){
      // the landing stages: each two cells square, its bank end on dry ground and its head out over the water; the boat
      // moored at the west one's head; the ferry rope from the post on one landing to the post on the other
      const x0 = Math.round(xWe - .5), x1 = Math.round(xEe + .5) - 2;
      for (let y = yc - 1; y <= yc; y++) for (let x = x0; x < x0 + 2; x++) land(x, y); for (let y = yc - 1; y <= yc; y++) for (let x = x1; x < x1 + 2; x++) land(x, y);
      obj('landing', x0, yc - 1, faced(0, 0), {road: true, why: 'crossing'}); obj('landing', x1, yc - 1, faced(1, 2), {road: true, why: 'crossing'});
      const L = 3, a = [x0 + 2 + L/2 - .05, yc], b = [x1 - L/2 + .05, yc];
      d0.ferry = {a, b, len: L, beam: 1.5, posts: [[x0 + .3, yc - .9], [x1 + 1.7, yc - .9]], rope: 26};
      spots.set = [x0 + 1.1, yc]; spots.boat = a.slice(); spots.land = [x1 + 1.2, yc]; spots.mid = [x0 - 1.5, yc];
      const keep = (xa, ya, xb, yb) => { const cells = []; for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) cells.push([x, y]); PL.reserve(cells, 'set'); }; keep(x0 - 3, yc - 2, x0 - 1, yc + 1); keep(x1 + 2, yc - 2, x1 + 4, yc + 1);
      // (iq-m5-216, the crossings' proposals of iq-m5-146) the ferryman's hut by a landing (on the bank the realm map's own
      // ferry has it, land.ferry.hut: near, the Company's, or far across the water), and a bell on its frame at the bank
      // end of each landing, north of the road; the near one is rung (drawn by view/crossart.js), so the boat waits at the
      // far landing with the ferryman aboard until it is (the 'bell' and 'fetch' beats, sim/run.js)
      const dry = (x, y, w, h, m) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0 || tiles[i] !== T.FLOOR || bank[i] < m) return 'wet'; } return null; };
      const tryPut = (type, cands, o) => { for (const [x, y] of cands){ const q = obj(type, x, y, 0, Object.assign({test: (a, b, w, h) => dry(a, b, w, h, o.m || .6)}, o)); if (q) return q; } return null; };
      const bells = [tryPut('ferrybell', [[x0 - 1, yc - 2], [x0 - 2, yc - 2], [x0 - 1, yc - 3]], {why: 'setpiece', m: .3}), tryPut('ferrybell', [[x1 + 2, yc - 2], [x1 + 3, yc - 2], [x1 + 2, yc - 3]], {why: 'setpiece', m: .3})];
      const far = LF && LF.hut === 'far', hx = far ? x1 + 3 : x0 - 4, hut = tryPut('ferryhut', [[hx, yc - 5], [hx + (far ? 1 : -1), yc - 5], [hx, yc - 6], [hx + (far ? 1 : -1), yc - 6], [hx + (far ? 2 : -2), yc - 5]], {m: .9});
      if (bells[0]){ bells[0].live = true; d0.ferry.bell = {x: bells[0].x, y: bells[0].y, v: bells[0].v}; spots.bell = [bells[0].x + .5, bells[0].y + 1.42]; }
      if (hut) d0.ferry.hut = {x: hut.x, y: hut.y, side: far ? 'far' : 'near'};
      d0.ferry.call = !!bells[0]; spots.far = [b[0] + 1.35, b[1]]; if (LF) d0.ferry.name = LF.name; }
    if (map === 'ford'){
      // (iq-m5-216) a depth post standing in the water just below the ford's stones, marked a foot at a time with the flood's
      // line near its top, and a wayside cross on the far bank a cell off the road, where those who are over give thanks
      const wet = (x, y) => { const i = at(x, y); return i >= 0 && tiles[i] === T.WATER && !road[i]; };
      for (const [dy, dx] of [[1, -1], [1, 0], [-2, -1], [-2, 0], [2, -1], [-3, 0]]){ const y = yc + dy, x = Math.floor(streamX(St, y + .5)) + dx; if (!wet(x, y)) continue; if (obj('depthpost', x, y, 0, {water: true, why: 'crossing'})){ d0.depth = [x, y]; break; } }
      for (const [x, y] of [[Math.ceil(xEe) + 2, yc - 2], [Math.ceil(xEe) + 3, yc - 2], [Math.ceil(xEe) + 2, yc + 1], [Math.ceil(xEe) + 3, yc + 1], [Math.ceil(xEe) + 4, yc - 2]]){ const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR || bank[i] < .9) continue; const q = obj('waycross', x, y, 0, {}); if (q){ spots.cross = [x + .5, y + (y < yc ? 1.2 : -.25)]; break; } }
      if (!spots.cross) spots.cross = [Math.ceil(xEe) + 2.5, yc]; }
    if (map === 'newbridge'){
      // (iq-m5-216) the washed-out bridge a week on, mended: the stubs at both banks mended in fresh timber (bridgestub look 2)
      // and a new span between them on its own bent in the stream (bridgedeck), the road over it on dry boards; what is
      // left of the timber stacked on the bank
      const x0 = Math.round(xWe - .5), x1 = Math.round(xEe + .5) - 2;
      for (let y = yc - 1; y <= yc; y++) for (let x = x0; x < x1 + 2; x++){ const i = at(x, y); if (i >= 0){ tiles[i] = T.FLOOR; used[i] = 0; } }
      obj('bridgestub', x0, yc - 1, faced(2, 0), {road: true, why: 'crossing'}); obj('bridgestub', x1, yc - 1, faced(2, 2), {road: true, why: 'crossing'});
      for (let x = x0 + 2; x < x1; x++) obj('bridgedeck', x, yc - 1, faced(0, 0), {road: true, why: 'crossing'});
      for (const [x, y] of [[x0 - 4, yc - 3], [x0 - 5, yc - 3], [x0 - 4, yc + 2], [x0 - 5, yc + 2]]){ const i = at(x, y), j = at(x + 1, y); if (i < 0 || j < 0 || bank[i] < .9 || bank[j] < .9) continue; if (obj('banktimber', x, y, 0, {})) break; }
      spots.mid = [x0 - .8, yc]; spots.set = spots.mid; spots.deck = [(x0 + x1 + 2)/2, yc]; }
    if (map === 'bridge' || map === 'bridgemend'){
      // the bridge the flood took: a stub at each bank (an abutment, a trestle, the stringers broken off), a ford upstream
      const x0 = Math.round(xWe - .5), x1 = Math.round(xEe + .5) - 2, yF = Math.max(3, yc - 8);
      obj('bridgestub', x0, yc - 1, faced(0, 0), {road: true, why: 'crossing'}); obj('bridgestub', x1, yc - 1, faced(1, 2), {road: true, why: 'crossing'});
      for (let y = yF - 1; y <= yF; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.WATER){ tiles[i] = T.FLOOR; fk[i] = ground; ford.push(i); } }
      // the long way round: a trodden track up the west bank to the ford and back down the east to the road
      for (let y = yF - 1; y <= yc - 1; y++) for (const xx of [Math.floor(streamX(St, y + .5) - St.hw - 1.6), Math.floor(streamX(St, y + .5) + St.hw + 1.2)]){ const i = at(xx, y); if (i >= 0 && tiles[i] === T.FLOOR){ used[i] = 1; if ((y + xx) % 3 === 0) decal('d_mud', xx, y); } }
      for (let x = Math.floor(xWe) - 2; x <= Math.ceil(xEe) + 2; x++){ const i = at(x, yF - 1); if (i >= 0 && tiles[i] === T.FLOOR) used[i] = 1; const j = at(x, yF); if (j >= 0 && tiles[j] === T.FLOOR) used[j] = 1; }
      d0.fordAt = yF; spots.mid = [x0 - .6, yc]; spots.set = spots.mid; spots.north = [Math.floor(xWe) - 1.5, yF - .5];
      // (iq-m5-216) being mended: a new bent raised in the stream off the near stub with its scaffold and tackle, the timber
      // stacked on the bank, the carpenters at work on both banks (the scene's people, at 'work' and 'work2')
      if (map === 'bridgemend'){ obj('bridgework', x0 + 2, yc - 1, faced(0, 0), {water: true, road: true, why: 'crossing'});
        for (const [x, y] of [[x0 - 4, yc - 3], [x0 - 5, yc - 3], [x0 - 4, yc + 2], [x0 - 5, yc + 2], [x0 - 3, yc + 2]]){ const i = at(x, y), j = at(x + 1, y); if (i < 0 || j < 0 || bank[i] < .9 || bank[j] < .9) continue; if (obj('banktimber', x, y, 0, {})) break; }
        spots.work = [x0 - .2, yc - 2.2]; spots.work2 = [x1 + 2.6, yc - 2.2]; } }
  }
  // a layout of its own (sim/staging.js), off the road and its verge: a pool, its shore in and out; or an outcrop, the
  // country's own rocks lying as rocks do, the great ones together at its heart and smaller ones thinning out into the grass
  // (never wall cells: cell by cell they were square blocks with hard corners)
  const poolIn = k => { const c0 = mid + r.int(-5, 5), L = r.range(9, 13); for (let x = Math.max(0, Math.floor(c0 - L - 3)); x < Math.min(W, c0 + L + 3); x++){ const e = Math.max(0, 1 - Math.abs(x + .5 - c0)/L), y = ry(x), off = 6 + Math.sin(x*.8 + s0)*.9 + Math.sin(x*.31 + s0*2)*1.1 + (1 - Math.min(1, e*2.4))*5, deep = 1.5 + e*4.2;
      for (let yy = 0; yy < H; yy++){ const q = k < 0 ? y - yy : yy - y - 1; if (q > off && q < off + deep && Math.abs(x + .5 - c0) < L) water(x, yy); } } };
  const rocksIn = k => { const c0 = mid + r.int(-4, 4), R = ashy ? OUTCROP.ash : snowy ? OUTCROP.snow : fen ? OUTCROP.fen : OUTCROP.plain;
    for (const [n, L, near, far, pool] of [[7, 5, 6.5, 10, R.great], [9, 8, 5, 11, R.mid], [34, 13, 3.6, 13, R.small]]) for (let i = 0; i < n; i++){
      const x = Math.round(c0 + (r() + r() - 1)*L), q = Math.round(near + (far - near)*r()), y = k < 0 ? ry(Math.max(0, Math.min(W - 1, x))) - q : ry(Math.max(0, Math.min(W - 1, x))) + 1 + q, id = r.pick(pool); obj(id, x, y, id.startsWith('fx_') ? faced(0, r.int(0, 3)) : 0); }
    for (let i = 0; i < 26; i++){ const x = Math.round(c0 + (r() + r() - 1)*14), q = 3 + r()*9; decal(r.pick(R.floor), x, Math.round(k < 0 ? ry(Math.max(0, Math.min(W - 1, x))) - q : ry(Math.max(0, Math.min(W - 1, x))) + 1 + q)); } };
  // the set piece's ground is kept for it (iq-m5-034): no tree grows in a camp's clearing, a ruined chapel or a shrine's
  // little green, and nothing stands where the scene is staged
  const keepFor = (x0, y0, x1, y1) => { const cells = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) cells.push([x, y]); PL.reserve(cells, 'set'); };
  if (map === 'shrine'){ const y = sideY(mid, -3); obj('cross', mid, y - 1, 0); put('f_flowers', mid - 1, y); put('f_flowers', mid + 2, y); decal('d_weeds', mid + 1, y + 1); spots.set = [mid + 1, y + 1.6]; keepFor(mid - 2, y - 2, mid + 3, y + 2); }
  if (map === 'crossroads'){ const y = sideY(mid - 3, -3); obj('gallows', mid - 4, y - 2, 0); decal('d_bones', mid - 3, y + 1); spots.set = [mid - 2.5, y + 1.6]; keepFor(mid - 5, y - 3, mid - 1, y + 2); }
  if (map === 'camp' || map === 'barn'){ const cy = sideY(mid, 4), cx = mid;
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 3; x <= cx + 3; x++){ const i = at(x, y); if (i >= 0 && !road[i]){ fk[i] = SFK.sand; used[i] = 0; } }
    if (map === 'camp'){ put('campfire', cx, cy, {light: 1}); for (const [dx, dy] of [[-2, -1], [2, -1], [-2, 1], [2, 1]]) put('f_bedroll', cx + dx, cy + dy); obj('woodstack', cx + 3, cy - 2, 0); put('f_sacks', cx - 3, cy + 2); }
    else { obj('shed', cx - 1, cy + 2, 1); obj('haystack', cx + 2, cy + 2, 0); obj('haystack', cx + 3, cy + 1, 1); put('f_hay', cx - 2, cy); obj('trough', cx - 3, cy - 1, 0); }
    spots.set = [cx + .5, cy - .5]; spots.camp = [cx + .5, cy + .5]; keepFor(cx - 3, cy - 2, cx + 3, cy + 2); }
  // a forward camp (sim/camps.js, iq-m5-035): a trampled clearing beside the road with the guild's tent and the hands'
  // tent, the banner, a fire ringed with bedrolls, the supply wagon and the camp's small stash, the travelling smith's
  // anvil and grindstone, and the messenger's horse at the rail; every piece through the World Builder's placer
  // (iq-m5-323, the user, 18 Nov: "a proper, nicer guild camp, not a simple campsite"; iq-m5-323b, the user: "why not just
  // be surrounded by trees", and "the size of the land and tents should be realistically proportional to the hero size"):
  // a clearing beside the road with the country's own woods and open ground all round it (the scatter below, the margin
  // past the edge), the camp at a person's true scale: fenced post and rail at waist height with its gate to the road
  // between the guild's two standards and two lamps; the great pavilion in the livery (5x5, about three people high at its
  // peak, the keeper's desk before its door), the Company's wall tent and the hands' (a person and a half at the ridge),
  // the weapon rack, the horse line, the fire with its spit, the seats and the kettle, the smith's field forge with the
  // anvil and the grindstone, the wagon, crates, barrels, sacks and the strongbox, the gate guard's post. Every piece
  // through the World Builder's placer
  if (map === 'base'){ const xL = mid - 11, xR = mid + 9, yB = 5;
    const yF = Math.min(...Array.from({length: xR - xL + 1}, (_, k) => ry(xL + k))) - 3, cx = mid - 1, cy = yF - 5;
    // the camp's ground, trodden, and its fence: the back row, the sides, the front row with its gate in the middle
    for (let y = yB; y <= yF; y++) for (let x = xL; x <= xR; x++){ const i = at(x, y); if (i >= 0 && !road[i]){ used[i] = 0; if (y > yB && y < yF && x > xL && x < xR) fk[i] = Math.hypot((x - cx)*.55, y - cy) < 5.2 ? SFK.sand : fk[i]; } }
    for (let y = yF + 1; y < ry(cx); y++) for (const x of [cx, cx + 1]){ const i = at(x, y); if (i >= 0 && !road[i]){ fk[i] = SFK.sand; used[i] = 1; } }      // the trodden way from the gate to the road
    for (let x = xL; x <= xR; x++){ obj('railfence', x, yB, faced(0, 0)); if (x < cx - 2 || x > cx + 3) obj('railfence', x, yF, faced(0, 0)); }
    for (let y = yB + 1; y < yF; y++){ obj('railfence', xL, y, faced(0, 1)); obj('railfence', xR, y, faced(0, 1)); }
    obj('bannerpole', cx - 1, yF, 0); obj('bannerpole', cx + 2, yF, 0); obj('lamp', cx - 2, yF, 0); obj('lamp', cx + 3, yF, 0);
    // the tents along the back
    obj('pavilion', xL + 2, yB + 1, faced(0, 0)); obj('bigtent', cx, yB + 1, faced(1, 0)); obj('bigtent', cx + 4, yB + 1, faced(0, 0)); obj('weaponrack', xL + 7, yB + 1, faced(2, 0));
    // (the user, 12 Dec: "for forward camps be even larges tents and related NPCs ... like horses") the mess tent open to
    // the yard beside the hands' tent, a second horse line by the smith's forge where the farrier shoes them, a pack mule
    // at the wagon, each only where the clearing has room for it
    const mess = obj('messtent', cx + 6, yB + 3, faced(0, 0)); if (mess) spots.mess = [cx + 8, yB + 6.3];      // (two rows forward of the back fence so the camp still frames whole on the phone)
    if (obj('hitchrail', xR - 3, cy, faced(5, 0))) spots.line = [xR - 2.5, cy + .9];
    if (obj('packmule', xL + 3, cy + 2, faced(0, 0))) spots.mule = [xL + 3.5, cy + 3.2];
    obj('hitchrail', xR - 3, cy + 2, faced(1, 0)); obj('hitchrail', xR - 3, cy + 4, faced(3, 0));
    obj('campdesk', xL + 7, yB + 5, faced(0, 0)); obj('strongbox', xL + 1, yB + 7, 0);
    // the fire with its spit, the seats round it, the kettle
    put('campfire', cx, cy, {light: 1}); obj('spit', cx, cy, faced(0, 0), {why: 'over'});
    obj('logseat', cx - 1, cy - 1, 0); obj('stumpseat', cx - 1, cy + 1, 1); obj('stumpseat', cx + 1, cy + 1, 0); obj('cookpot', cx + 2, cy, 0);
    // the smith's corner, the stores
    obj('fieldforge', xR - 6, cy - 1, faced(0, 0)); obj('anvil', xR - 4, cy + 1, 0); obj('grindstone', xR - 2, cy - 1, 0); obj('firewood', xR - 1, yF - 1, 0);
    // the gate guard's post just inside the gate (iq-m5-323): the sentry box, the brazier, a stool, the spear rack with a
    // spare spear and shield, the water barrel (the horn hangs on the box)
    obj('sentrybox', cx - 4, yF - 1, faced(0, 0)); obj('gatebrazier', cx - 3, yF - 1, 0); obj('stumpseat', cx - 5, yF - 1, faced(0, 2));      /* (place5: the gate guard's stool faces the yard, never the fence) */ obj('spearrack', cx + 4, yF - 1, faced(0, 0)); obj('rainbarrel', cx + 5, yF - 1, 0);
    spots.post = [cx - .6, yF - .3]; spots.patrol = [[xL + 1.5, yB + 1.5], [xR - .5, yB + 1.5], [xR - .5, yF - .5], [cx + 3.5, yF - .5], [xL + 1.5, yF - .5]];
    obj('wagon', xL + 1, cy + 1, 0); obj('barrelstack', xL + 1, yB + 1, 0); obj('cratestack', xL + 1, yB + 2, 1); put('f_sacks', xL + 1, yB + 3);
    spots.fire = [cx + .5, cy + .5]; spots.seats = [[cx - .6, cy - .4], [cx + 1.6, cy - .5], [cx - .6, cy + 1.6], [cx + 1.6, cy + 1.6], [cx + .5, cy - 1.2], [cx + .5, cy + 2.2]];      // (six for a Company of six, iq-m5-093)
    spots.anvil = [xR - 3.4, cy + 1.6]; spots.wagon = [xL + 2, cy + 2.6]; spots.horse = [xR - 1.4, cy + 3.6]; spots.rail = [xR - 3.5, cy + 3.6];
    spots.tentA = [xL + 4.5, yB + 6.4]; spots.tentC = [cx + 1, yB + 4.4]; spots.tentB = [cx + 5, yB + 4.4]; spots.desk = [xL + 7.5, yB + 5.2]; spots.set = [cx + .5, cy + .5]; spots.camp = [cx + .5, cy + 1.5];
    keepFor(xL, yB, xR, yF); }
  // the Company's own camp (iq-m5-100, the user, 3 Nov: "the locales should change depending on where they are, and if
  // they are on tents or sleeping bags or whatever"): a clearing beside the road in the country where the Company really
  // is (land.camp from sim/campnight.js campLand), its kit by what the guild has: bedrolls round the fire, lean-tos over
  // them, or a tent to each pair; the cook pot on its tripod, the firewood, the banner, the cart or the mules, the colt at
  // its rail, a litter by the fire for each of the carried wounded. The fen's camp stands on a dry hummock in the water,
  // the coast's in the dunes above the sea, the mountains' under a rock overhang; at a dungeon's camp its way in stands
  // across the road. Everything through the World Builder's placer; beds and seats are the scene's spots
  if (map === 'bivouac'){ const C = (land && land.camp) || {}, K = C.kit || {}, loc = C.loc || 'meadow', cx = mid - 1, cy = sideY(mid - 1, 6), n = Math.max(1, Math.min(8, C.n || 4)), hurt = Math.min(3, C.hurt || 0);
    const ringOK = (x, y) => { const i = at(x, y); return i >= 0 && !road[i] && tiles[i] === T.FLOOR; };
    if (loc === 'fen'){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const dd = roadD(x, y), hm = Math.hypot((x - cx)*.8, (y - cy)*1.05), wob = Math.sin(x*.9 + s0)*.6 + Math.cos(y*1.3 + s0)*.5;
        if (dd > 1.6 + wob*.4 && hm > 7.6 + wob && !(Math.abs(x - cx) < 2 && y > ry(cx) && y < cy)) water(x, y); } }
    if (loc === 'coast'){ for (let x = 0; x < W; x++){ const sea = ry(x) - 7 + Math.round(Math.sin(x*.3 + s0)*1.2); for (let y = 0; y < H; y++){ const i = at(x, y); if (road[i]) continue; if (y < sea) water(x, y); else if (y < ry(x)) fk[i] = SFK.sand; } } }
    if (C.water && loc !== 'fen' && loc !== 'coast'){ const wx = cx + 11, wy = cy + 1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (Math.hypot((x - wx)*.9, (y - wy)*1.3 + Math.sin(x*.7 + s0)*.6) < 2.6 && roadD(x, y) > 2) water(x, y); } spots.water = [wx - 3.2, wy + .5]; }
    // the clearing: trampled ground round the fire, kept for the camp
    for (let y = cy - 4; y <= cy + 5; y++) for (let x = cx - 7; x <= cx + 7; x++){ const i = at(x, y); if (i < 0 || road[i] || tiles[i] !== T.FLOOR) continue; used[i] = 0; if (Math.hypot((x - cx)*.85, y - cy) < 3.4) fk[i] = loc === 'fen' || loc === 'coast' ? SFK.sand : SFK.sand; }
    for (let y = ry(cx) + 2; y < cy; y++){ const i = at(cx, y); if (i >= 0 && tiles[i] === T.FLOOR) fk[i] = SFK.sand; }      // the trodden way from the road
    const clean = (id, list, v) => list.find(([x, y]) => !PL.fits(id, x, y, v | 0) && !PL.ruleWhy(id, x, y, v | 0)) || list[0];      // (place5: a camp's piece on the first spot of its few that meets its atlas row)
    PL.within({centre: [cx + .5, cy + .5], tag: 'camp'}, () => {
      if (K.fire === 2) obj('firepit', cx, cy, 0); else put('campfire', cx, cy, {light: 1});
      obj('cookpot', cx + 1, cy - 1, 0); obj('firewood', cx + 3, cy + 3, 0);
      // where they sit by the fire, and lie down to sleep
      // a log each side of the fire and stumps between, to sit on facing it (src/world/seats.js says where on each a person
      // sits and which way they face); the scene walks them to each seat's approach, the view sits them on it
      obj('logseat', cx - 1, cy - 2, 0); obj('logseat', cx - 1, cy + 2, 0); for (const dx of [-2, 2]) obj('logseat', cx + dx, cy, faced(0, 1)) || obj('stumpseat', cx + dx, cy, (dx + 3) & 3);      /* (a log each side of the fire too, where two stumps stood in a line: one long seat, U9 in R1) */
      const beds = [], shelter = K.shelter || 'roll';
      const bedAt = (bx, by, dx, dy, o) => beds.push(Object.assign({cx: bx, cy: by, dx, dy, look: beds.length % 4, type: 'bedroll'}, o || {}));
      const turnPt = (q, rot, ox, oy) => { const [x, y] = q, P = rot === 1 ? [y, 2 - x] : rot === 2 ? [2 - x, 2 - y] : rot === 3 ? [2 - y, x] : [x, y]; return [ox + P[0], oy + P[1]]; };
      const turnD = (d, rot) => rot === 1 ? [d[1], -d[0]] : rot === 2 ? [-d[0], -d[1]] : rot === 3 ? [-d[1], d[0]] : d;
      const SLOTS = [[-6, -2], [3, -2], [-6, 2], [3, 2], [-2, 3], [-2, -4]];
      if (shelter === 'roll'){ const RING = [[-3, -1], [3, -1], [-3, 2], [3, 2], [-1, 3], [1, -3], [-4, 1], [4, 0]];
        for (const [dx, dy] of RING){ if (beds.length >= n) break; const x = cx + dx, y = cy + dy; if (put('f_bedroll', x, y)) beds.push({cell: [x, y], look: beds.length % 4, type: 'bedroll'}); } }
      else if (shelter === 'tarp'){ for (const [dx, dy] of SLOTS){ if (beds.length >= n) break; const q = obj('leanto', cx + dx, cy + dy, beds.length/2 | 0, {face: [cx + .5, cy + .5]}); if (!q) continue; const rot = (q.v >> 10) & 3;
          for (const yk of [.7, 1.37]){ if (beds.length >= n) break; const [bx, by] = turnPt([1.05, yk], rot, q.x, q.y), [ddx, ddy] = turnD([1, 0], rot); bedAt(bx, by, ddx, ddy, {shelter: 'leanto'}); } } }
      else { for (const [dx, dy] of SLOTS){ if (beds.length >= n) break; const q = obj('tent', cx + dx, cy + dy, beds.length/2 % 4 | 0, {face: [cx + .5, cy + .5]}); if (!q) continue;
          const door = [q.x + 1 + Math.sign(cx + .5 - q.x - 1)*1.4, q.y + 1 + Math.sign(cy + .5 - q.y - 1)*.6];
          for (let k = 0; k < 2 && beds.length < n; k++) beds.push({tent: [q.x + 1, q.y + 1], door, type: 'tent', look: beds.length % 4}); } }
      // anyone without a place under canvas (more than the kit holds) sleeps in a bedroll by the fire
      for (const [dx, dy] of [[-2, 3], [2, 3], [-3, -1], [3, -1], [0, 4], [-4, 2]]){ if (beds.length >= n) break; const x = cx + dx, y = cy + dy; if (put('f_bedroll', x, y)) beds.push({cell: [x, y], look: beds.length % 4, type: 'bedroll'}); }
      const litters = []; for (const [dx, dy] of [[-4, 3], [1, 4], [-5, -2], [3, -3], [-6, 0], [4, 4]]){ if (litters.length >= hurt) break; const q = obj('litter', cx + dx, cy + dy, litters.length); if (q) litters.push({cx: q.x + 1, cy: q.y + .5, dx: 1, dy: 0, look: litters.length, type: 'litter'}); }
      if (K.banner) obj('bannerpole', cx - 4, cy - 3, 0);
      if (K.cart){ const ct = K.cart === 'wagon' ? 'wagon' : 'handcart', [qx, qy] = clean(ct, [[cx + 5, cy + 4], [cx + 4, cy + 4], [cx + 5, cy + 3], [cx + 4, cy + 3]]); if (obj(ct, qx, qy, 0)) spots.cartAt = [qx - .4, qy - .6]; }      // (place5: the first of its spots its atlas row allows, turning room round it; a fen's hummock may have water there)
      for (let k = 0; k < (K.mules || 0); k++) obj('packmule', cx - 7, cy + 2 + k*2, k);
      if (K.colt) obj('hitchrail', cx + 5, cy - 3, 1 + 2*((K.colt - 1) % 4));
      if (K.grand){ obj('tent', cx - 9, cy - 1, 4 + (s0*4 | 0) % 4, {face: [cx + .5, cy + .5]}) || obj('tent', cx + 7, cy + 2, 4, {face: [cx + .5, cy + .5]}); obj('spit', cx, cy, 0); }      /* the Guild Master's pavilion and a spit over the fire (iq-m5-355) */
      if (K.grand || K.stable >= 2) obj('hitchrail', cx + 6, cy - 1, 3);      /* a picket line, a horse tied */
      if (K.stable >= 3) obj('coachgo', cx + 2, cy + 6, 0); else if (K.stable === 2 && K.cart !== 'wagon') obj('wagon', cx + 2, cy + 6, 0); else if (K.stable === 1 && !K.mules) obj('packmule', cx - 7, cy + 2, 0);      /* the guild's own mount or carriage */
      if (!K.cart) put('f_sacks', cx - 4, cy + 3);
      if (loc === 'mountain' || loc === 'snow' || (loc === 'cinder' && C.overhang)) obj('overhang', cx - 1, cy + 5, loc === 'cinder' ? 1 : loc === 'snow' ? 2 : 0, {face: [cx + .5, cy + .5]});
      const SP = seatsOf({W, H, tiles, block, props, objs}, objs.filter(o => o.type === 'logseat' || o.type === 'stumpseat')).sort((p, q) => Math.atan2(p.y - cy - .5, p.x - cx - .5) - Math.atan2(q.y - cy - .5, q.x - cx - .5));
      const seats = SP.map(q => q.ap.slice()); spots.seatSpots = SP.map(q => ({ap: q.ap, sx: q.sx, sy: q.sy, fc: q.fc, back: q.back, dk: q.dk, h: q.h, rest: q.rest, type: q.type, of: {type: q.of.type, x: q.of.x, y: q.of.y}}));      // (the seat itself, for the view: a sitter on it, iq-m5-285)
      spots.fire = [cx + .5, cy + .5]; spots.seats = seats; spots.beds = beds; spots.litters = litters; spots.pot = [cx + 1.6, cy - .2]; spots.wood = [cx + 3.2, cy + 2.6]; spots.cart = spots.cartAt || [cx + 4.6, cy + 3.4]; delete spots.cartAt;
      spots.horse = [cx + 4.4, cy - 2.2]; spots.watch = [cx + .5, cy - 2.2]; spots.set = spots.fire; spots.camp = spots.fire; spots.tentA = [cx - 4.5, cy - .5]; spots.tentB = [cx + 3.5, cy - .5];
      spots.edge = [cx + 8.5, cy + 1.5]; spots.edgeW = [cx - 8.5, cy + .5]; spots.dark = [Math.min(W - 2, cx + 15.5), cy + 2.5]; spots.across = [cx - 8.5, ry(cx - 9) - 3];      /* (place9, the user: "what cannot be seen… doesnt exist": another guild's pitch up the road to the left, where the camp's own view takes it in; at cx + 7.5 it sat past the right edge of the screen) */ spots.lane = [cx + .5, ry(cx) + 1];
      spots.drill = [cx + .5, cy - 3.2]; spots.sky = [cx + .5, cy - 6];
    });
    keepFor(cx - 7, cy - 4, cx + 7, cy + 5);
    if (C.site != null && C.site >= 0){ const mx = cx + 6, my = ry(mx) - 6; for (let y = my - 1; y < my + 4; y++) for (let x = mx - 1; x < mx + 5; x++){ const i = at(x, y); if (i >= 0 && !road[i] && tiles[i] !== T.FLOOR && loc !== 'coast'){ tiles[i] = T.FLOOR; } if (i >= 0 && !road[i]) used[i] = 0; }
      const q = obj('delvemouth', mx, my, C.site, {face: [mx + 1.5, ry(mx + 1) + 1]}); if (q){ spots.mouth = [q.x + 1.5, q.y + 2.6]; keepFor(mx - 1, my - 1, mx + 4, my + 3); } }
    if (C.snow){ const sn = new Uint8Array(W*H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; sn[i] = road[i] || Math.hypot((x - cx)*.85, y - cy) < 3.6 || (x === cx && y > ry(cx) && y < cy) ? 2 : 1; } d0.snow = sn; }      // (lying deep, trodden on the road and round the fire)
    if (loc === 'cinder'){ d0.cinder = true; const ash = new Uint8Array(W*H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; ash[i] = road[i] ? 1 : (x*7 + y*13 + s0*10 | 0) % 5 === 0 ? 2 : 1; } d0.ash = ash; }
    d0.camp = C; }
  if (map === 'ruin'){ const y0 = sideY(mid, -9), x0 = mid - 3;
    for (let y = y0; y < y0 + 7; y++) for (let x = x0; x < x0 + 8; x++){ const edge = x === x0 || y === y0 || x === x0 + 7 || y === y0 + 6, i = at(x, y); if (i < 0) continue;
      if (edge && !(y === y0 + 6 && (x === x0 + 3 || x === x0 + 4)) && r() < .82) wall(x, y); else { fk[i] = SFK.flag; if (!edge && r() < .25) decal(r.pick(['d_rubble', 'd_moss', 'd_crack', 'd_leaves']), x, y); } }
    put('f_altar', x0 + 3, y0 + 1); put('f_rubble', x0 + 1, y0 + 4); put('f_rubble', x0 + 6, y0 + 2); put('f_urn_broken', x0 + 6, y0 + 4);
    for (let k = 0; k < 4; k++) obj('grave', x0 - 2 + k*3, y0 + 8 + (k & 1), k);
    spots.set = [x0 + 3.5, y0 + 2.6]; spots.door = [x0 + 3.5, y0 + 6.5]; keepFor(x0 - 2, y0, x0 + 9, y0 + 9); }
  if (map === 'pass'){ for (let x = 0; x < W; x++){ const y = ry(x); for (let yy = 0; yy < H; yy++){ if (yy < y - 4 - Math.round(Math.sin(x*.7 + s0)*1.5) || yy > y + 5 + Math.round(Math.cos(x*.6 + s0)*1.5)) wall(x, yy); } }
    for (let k = 0; k < 10; k++){ const x = r.int(1, W - 2), y = ry(x) + r.pick([-3, -2, 3, 4]); put(r() < .6 ? r.pick(['boulder', snowy ? 'f_rock_snow' : ashy ? 'f_rocks' : 'f_rock_moss', 'f_rocks']) : 'f_rubble', x, y); }
    spots.set = [mid + .5, ry(mid) - 2]; }
  if (map === 'fen' || fen && map === 'road'){ for (let k = 0; k < 9; k++){ const cx = r.int(2, W - 3), cy = r.int(1, H - 2); if (roadD(cx, cy) < 3) continue; const rr = r.range(1.2, 2.6);
      for (let y = Math.floor(cy - rr); y <= cy + rr; y++) for (let x = Math.floor(cx - rr); x <= cx + rr; x++) if (Math.hypot(x - cx, y - cy) < rr && roadD(x, y) >= 2) water(x, y); }
    for (let k = 0; k < 22; k++){ const x = r.int(0, W - 1), y = r.int(0, H - 1); if (roadD(x, y) >= 1.5) put(ashy ? 'f_deadbush' : 'f_reeds', x, y); } }      // a bog in the Reach grows only dead scrub
  if (map === 'farm'){ for (let x = 1; x < W - 1; x++){ if (r() < .8) obj(x % 9 === 4 ? 'wall_post' : r() < .5 ? 'hedge' : 'fence', x, ry(x) - 2, x); if (r() < .7) obj(r() < .5 ? 'hedge' : 'fence', x, ry(x) + 3, x + 1); }
    for (let y = sideY(mid, 5); y < Math.min(H, sideY(mid, 5) + 5); y++) for (let x = mid - 6; x < mid + 6; x++){ const i = at(x, y); if (i >= 0 && !used[i]){ fk[i] = SFK.sand; if ((x + y) % 2 === 0) decal('d_dirt', x, y); } }
    obj('haystack', mid - 8, sideY(mid, -6), 0); obj('haywain', mid + 5, sideY(mid, -5), 0); spots.set = [mid + .5, ry(mid) + 1]; keepFor(mid - 6, sideY(mid, 5), mid + 5, sideY(mid, 5) + 4); }
  if (map === 'battle'){ for (let k = 0; k < 26; k++){ const x = r.int(1, W - 2), y = r.int(1, H - 2); if (roadD(x, y) < 1.5) continue; const q = r();
      if (q < .35) decal('d_bones', x, y); else if (q < .55) put('f_rubble', x, y); else if (q < .7) put('f_dead_looted', x, y); else if (q < .78) put('f_standard', x, y); else decal('d_weeds', x, y); }
    spots.set = [mid + .5, sideY(mid, -2)]; }
  if (map === 'woods') spots.set = [mid + .5, ry(mid) + 1];
  // the sea all along one side: a beach, its tideline in and out, and what the tide leaves on it
  const seaIn = k => { for (let x = 0; x < W; x++){ const y = ry(x), off = 7 + Math.sin(x*.27 + s0)*1.7 + Math.sin(x*.71 + s0*2)*.8, turf = 2.2 + Math.sin(x*.45 + s0*3)*1.1 + Math.sin(x*1.3 + s0)*.5;
      for (let yy = 0; yy < H; yy++){ const q = k < 0 ? y - yy : yy - y - 1, i = at(x, yy); if (q > off) water(x, yy); else if (q > turf && !road[i]) fk[i] = SFK.sand; } }
    for (const [id, n] of [['fx_driftwood', 3], ['f_rocks', 7], ['f_rock_moss', 3]]) for (let i = 0; i < n; i++){ const x = r.int(2, W - 4), q = r.int(4, 6), y = ry(x); obj(id, x, k < 0 ? y - q : y + 1 + q, id.startsWith('fx_') ? faced(0, r.int(0, 3)) : 0); } };
  if (lay && lay.bank) (lay.bank === 'pool' ? poolIn : lay.bank === 'sea' ? seaIn : rocksIn)(lay.side);
  // ---- the places' own scenes (iq-m5-043): the deep seam's gallery, the Long Hunt's valley, the King's tiltyard
  // the deep seam: a gallery cut through the rock under Cinderhold, timbered every few paces, lamps on the props, an ore
  // tub on its rails by the shaft foot; the working face at the far end, and beyond it (land.open: a breakthrough) the old
  // tunnel the miners broke into, its flagstones from another age
  const isGal = map === 'gallery';
  if (isGal){ const face = mid + 7, open = !!(land && land.open);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++){ const i = at(x, y), d0 = roadD(x, y), cham = Math.hypot((x - (face - 2))*.8, y - ry(face - 2) - .5) < 3.6, shaft = Math.hypot(x - 5, y - ry(5) - .5) < 2.6;
      if (x > face + 1 && !open){ if (!road[i] || x > face + 2) { tiles[i] = T.VOID; used[i] = 1; road[i] = 0; } continue; }
      if (d0 > 1.7 && !cham && !shaft) wall(x, y); else fk[i] = x > face + 1 ? SFK.flag : SFK.sand; }
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++){ const i = at(x, y); if (tiles[i] === T.FLOOR) fk[i] = x > face + 1 ? SFK.flag : SFK.sand; }
    for (let x = 9; x < Math.min(W - 2, open ? W - 2 : face); x += 4){ for (const k of [-2, 2]){ const y = ry(x) + (k < 0 ? -1 : 2), i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR || road[i]) continue; obj('pitprop', x, y, faced((x >> 2) % 3, k < 0 ? 0 : 2)); } }
    obj('orecart', 4, ry(4) + 3, 4); put('f_sacks', 3, ry(3) - 1); put('f_barrels', 7, ry(7) - 1);
    for (let k = 0; k < 7; k++){ const x = face - 4 + r.int(0, 3), y = ry(face - 2) + r.int(-3, 3), i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !road[i] && !used[i]) put(r() < .5 ? 'f_rocks' : 'f_rubble', x, y); }
    for (let k = 0; k < 18; k++){ const x = r.int(1, W - 2), y = r.int(1, H - 2), i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR) decal(r.pick(['d_rubble', 'd_crack', 'd_puddle', 'd_stain']), x, y); }
    spots.set = [face - .5, ry(face) + 1]; spots.shaft = [5.5, ry(5) + 1]; spots.camp = [face - 3.5, ry(face - 3) + 1.4];
    spots.beyond = open ? [Math.min(W - 6, face + 8) + .5, ry(Math.min(W - 6, face + 8)) + 1] : spots.shaft; }
  // the Long Hunt: a snowbound valley in the Frostspine, cliffs either side; the hunters' night camp at its foot and the
  // beast at bay under a crag at its head, a jumble of boulders round it
  if (map === 'hunt'){ for (let x = 0; x < W; x++){ const y = ry(x); for (let yy = 0; yy < H; yy++){ if (yy < y - 7 - Math.round(Math.sin(x*.5 + s0)*1.6) || yy > y + 8 + Math.round(Math.cos(x*.45 + s0)*1.6)) wall(x, yy); } }
    const cx = mid - 9, cy = sideY(cx, 3);
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 3; x <= cx + 3; x++){ const i = at(x, y); if (i >= 0 && !road[i] && tiles[i] === T.FLOOR){ fk[i] = SFK.sand; used[i] = 0; } }
    put('campfire', cx, cy, {light: 1}); for (const [dx, dy] of [[-2, -1], [2, -1], [-2, 1]]) put('f_bedroll', cx + dx, cy + dy); obj('woodstack', cx + 3, cy + 1, 0); obj('gamepole', cx - 3, cy + 1, 0);
    keepFor(cx - 3, cy - 2, cx + 3, cy + 2);
    const bx = mid + 9, by = sideY(bx, -3); for (const [dx, dy] of [[-1, -2], [1, -2], [2, -1], [-2, -1], [0, -3]]){ const i = at(bx + dx, by + dy); if (i >= 0 && tiles[i] === T.FLOOR && !road[i]) put(r() < .5 ? 'boulder' : 'f_rock_snow', bx + dx, by + dy); }
    keepFor(bx - 2, by - 1, bx + 3, by + 3);
    spots.camp = [cx + .5, cy - .2]; spots.set = [bx + .5, by + .6]; spots.track = [mid + .5, ry(mid) + 1]; }
  // the King's Lists: the tiltyard, sanded, inside its palings; the tilt barrier down the middle, the stands along the
  // north side facing it, the heralds' great board of champions by the gate, banners and a pavilion
  if (map === 'lists'){ road.fill(0); const x0 = 6, x1 = W - 7, y0 = 7, y1 = H - 8, cyy = Math.floor((y0 + y1)/2);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); fk[i] = x >= x0 && x <= x1 && y >= y0 && y <= y1 ? SFK.sand : SFK.cobble; }
    for (let x = x0 - 1; x <= x1 + 1; x++){ obj('paling', x, y0 - 1, 0); if (Math.abs(x - mid) > 1) obj('paling', x, y1 + 1, 0); }
    for (let y = y0; y <= y1; y++){ obj('paling', x0 - 1, y, 4); obj('paling', x1 + 1, y, 4); }
    for (let x = mid - 9; x <= mid + 9; x++) obj('tiltrail', x, cyy, x & 1);
    for (let x = x0 + 1; x <= x1 - 3; x += 3) obj('stand', x, y0, x % 4);
    // the crowd (iq-m5-116; the audit: "the Lists' stands nearly empty"): the stands full along their three tiers, folk
    // standing along the south palings either side of the gate; drawn by the view (d.crowd), never in the sim's way
    { const C = [], LOOKS = ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_man_d', 'tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_woman_d', 'tf_merchant', 'tf_noble_m', 'tf_noble_f', 'tf_farmer', 'tf_elder', 'tf_child_a', 'tf_child_b', 'tf_scholar', 'tf_wench'], hz = k => (hashSeed('crowd', seed, k) % 1000)/1000;
      for (let x = x0 + 1; x <= x1 - 3; x += 3) for (const [yl, z] of [[1.62, 7], [1.0, 14], [.4, 21]]) for (let k = 0; k < 6; k++){ const id = x*97 + z*7 + k; if (hz(id) < .14) continue; C.push({x: x + .32 + k*.47, y: y0 + yl, z, look: LOOKS[Math.floor(hz(id + 1)*LOOKS.length)], flip: hz(id + 2) < .5, ph: hz(id + 3)*6.3}); }
      for (let x = x0; x <= x1; x++){ if (Math.abs(x - mid) < 3 || x === mid + 3 || x === mid + 4) continue; for (const k of [0, 1]){ const id = 5000 + x*13 + k; if (hz(id) < .3) continue; C.push({x: x + .2 + k*.5, y: y1 + 2.1 + (k ? .45 : 0), z: 0, look: LOOKS[Math.floor(hz(id + 1)*LOOKS.length)], flip: hz(id + 2) < .5, ph: hz(id + 3)*6.3}); } }
      d0.crowd = C; }
    obj('heraldboard', mid + 3, y1 + 3, 0); obj('bannerpole', mid - 3, y1 + 3, 0); obj('bannerpole', x0 + 1, y0 + 3, 1); obj('bannerpole', x1 - 1, y0 + 3, 2); obj('tent', x1 - 4, y1 - 3, 4); obj('weaponrack', x0 + 2, y1 - 1, 0);
    keepFor(mid - 10, cyy - 4, mid + 10, cyy + 4);
    spots.start = [mid + .5, y1 + 4.5]; spots.mid = [mid + .5, cyy + 2.5]; spots.set = [mid + 3.5, cyy + 2.5]; spots.north = [mid - 2.5, y0 + 2.8]; spots.south = [mid - 1.5, y1 - 1.5]; spots.end = [mid + .5, y1 + 4.5]; spots.board = [mid + 3.5, y1 + 5]; }
  // the country round about: groves of one kind (an oak wood, a stand of birch, willows by the water, charred trunks in
  // the Reach) running into each other, with bushes, bracken, logs and mossy rocks between; thicker in woods, thin in the
  // pass and the fen
  const CC = map === 'bivouac' && land && land.camp ? land.camp : null;
  const shore = lay && lay.bank === 'sea', dens = CC ? CC.dens || .1 : shore ? .035 : {woods: .2, road: .12, camp: .14, shrine: .1, crossroads: .08, ford: .1, bridge: .1, ruin: .1, pass: .05, fen: .05, farm: .03, battle: .04, barn: .06}[map] ?? .1;
  const country = CC && CC.country ? CC.country : land && land.flora ? land.flora : snowy ? 'snow' : ashy ? 'ash' : fen ? 'fen' : terrain === 'hills' ? 'hills' : shore || region === 'heartland' ? 'field' : 'wood';      // (an epic's trek names its own: alpine, glacier, weald; iq-m5-219)
  const FL = CC ? campFlora(country, CC.month) : sceneFlora(country), TR = FL.trees, UN = FL.under, UNSOFT = UN.filter(([k]) => !isSolid(k));
  const gr = rng(hashSeed('grove', seed, map)), groves = Array.from({length: 14}, () => ({x: gr.range(0, W), y: gr.range(0, H), t: gr.weighted(TR), u: gr.weighted(UN)}));
  const grove = (x, y) => { let b = groves[0], bd = 1e9; for (const g of groves){ const dd = (g.x - x)**2 + ((g.y - y)*1.4)**2; if (dd < bd){ bd = dd; b = g; } } return b; };
  const tree = (x, y) => r() < .8 ? grove(x, y).t : r.weighted(TR);
  // where the scene plays out only what can be walked through grows (no rock or log in the middle of a fight)
  const under = (x, y, open) => { const t = r() < .55 ? grove(x, y).u : r.weighted(UN); return open < 1 && isSolid(t) ? r.weighted(UNSOFT) : t; };
  const lush = country === 'wood' || country === 'fen' || country === 'field' ? .05 : .03;
  const wild = !isGal && map !== 'lists';      // no country underground or in the tiltyard
  for (let y = 0; y < H && wild; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (used[i] || tiles[i] !== T.FLOOR || road[i]) continue; const d0 = roadD(x, y);
    if (d0 < (map === 'woods' ? 2 : 3) || lay && lay.glade && Math.hypot((x - mid)*.8, y - ry(mid)) < 7.5 + Math.sin(x*.9 + y*.6 + s0)) { if (r() < .05) decal(r.pick(['d_weeds', 'd_leaves', 'd_mud']), x, y); continue; }
    // where the scene plays out (the middle of the road and a few cells either side) the trees stand back, so nothing in
    // it is hidden behind a trunk; further off the country is as thick as it is
    const open = Math.abs(x - mid) < 10 && d0 < 6 ? .25 : 1;
    const q = r(); if (shore && fk[i] === SFK.sand && !snowy && !ashy){ if (q < .04) put('f_tallgrass', x, y); } else if (q < dens*open) put(tree(x, y), x, y);
    else if (q < dens + lush){ let t = under(x, y, open);
      if (PL.G.zone && isSolid(t) && UNSOFT.length && RULE_WHY.has(PL.ruleWhy(t, x, y))) t = UNSOFT[hashSeed('undersoft', seed, x, y) % UNSOFT.length][0];      // (place5: a log or rock its atlas row refuses there, a fallen log with no way round it, gives way to soft growth; a hash, so the scene's dice run on as before)
      put(t, x, y); }
    else if (q < dens + lush + .055 && !(CC && CC.snow)) decal(snowy ? r.pick(['d_snow0', 'd_snow1', 'd_snow2']) : ashy ? r.pick(['d_ash', 'd_dirt']) : r.pick(['d_weeds', 'd_leaves', 'd_moss', 'd_dirt']), x, y); }
  for (let x = 0; x < W && map !== 'lists'; x++) if (r() < .3){ const y = ry(x) + (r() < .5 ? 0 : 1); if (tiles[at(x, y)] !== T.FLOOR || ford.includes(at(x, y))) continue; decal(isGal ? r.pick(['d_rubble', 'd_puddle']) : snowy ? 'd_snow1' : ashy ? 'd_ash' : r.pick(['d_mud', 'd_dirt', 'd_puddle']), x, y); }
  // where people stand: the way in and out, the middle of the road, the verges, cover by the road for an ambush
  if (map !== 'lists'){ spots.start = [7.5, ry(7) + 1]; spots.end = isGal ? spots.beyond : [W - 7.5, ry(W - 8) + 1]; spots.mid = (St && map !== 'ford' && spots.mid) || [mid + .5, ry(mid) + 1]; }
  spots.set = spots.set || spots.mid;
  if (map !== 'lists'){ spots.north = ((map === 'bridge' || map === 'bridgemend') && spots.north) || [mid + .5, ry(mid) - (isGal ? -.4 : 2.5)]; spots.south = [mid + .5, ry(mid) + (isGal ? 2.2 : 3.5)]; }
  const cover = []; for (let y = 1; y < H - 1; y++) for (let x = mid - 7; x < mid + 8; x++){ const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR || block[i] || road[i]) continue; const d0 = roadD(x, y); if (d0 >= 2 && d0 < 5.5) cover.push([x + .5, y + .5]); }
  // underground, what breaks through comes from the dark beyond the face; in the tiltyard, nobody hides
  if (isGal){ cover.length = 0; for (let y = 1; y < H - 1; y++) for (let x = mid + 10; x < W - 2; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !block[i]) cover.push([x + .5, y + .5]); } }
  r.shuffle(cover); spots.cover = cover.slice(0, 16);
  if (isGal){ sky.fill(0); wk.fill(4); }      // underground: no sky, and the walls are the dark rough rock of the deep (iq-m5-116: rock, not the crypt's brick)
  const d = {W, H, tiles, block, fk, wk, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.slice(), hide: null, lastFloor: false, kind: 'scene', map, under: isGal, region, terrain, coast: !!(CC && CC.loc === 'coast' || lay && lay.bank === 'sea'), rock: isGal ? 'deep' : snowy ? 'snow' : ashy ? 'ash' : fen || map === 'woods' || terrain === 'forest' ? 'moss' : 'plain',
    bg: isGal ? '#0c0a10' : snowy ? '#3c4048' : ashy ? '#2a2420' : fen ? '#18241c' : '#1c2816',
    rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}], roomOf: new Int16Array(W*H), start: spots.start, stairs: null, exit: -1, spots, road,
    // how the road looks (cosmetic, view/ground.js): ry's wander unrounded, so it is drawn as a smooth band at any angle
    // while the sim walks the rounded cells; a crossroads' second road runs down the middle
    line: isGal || map === 'lists' || lay && lay.glade ? null : lay ? Object.assign({}, RL, {hw: 1.05, cross: map === 'crossroads' ? mid + 1 : null, ground}, lay.x1 != null ? {x1: lay.x1} : null) : {y0: H/2, amp: 1.3, f: .21, ph: s0, hw: 1.05, cross: map === 'crossroads' ? mid + 1 : null, ground, flat: RL.flat}, ford,
    stream: St};
  // snow lying on a snowbound scene, soft over the ground (view/ground.js d.snow: 1 lying, 2 trodden on the road and the
  // camp), in place of the old flat drifts stamped as diamonds (iq-m5-116; the audit: "the Long Hunt ... flat snow")
  if (snowy && !isGal && !d0.snow){ const sn = new Uint8Array(W*H), keep = new Set(Object.values(spots).filter(p => Array.isArray(p) && typeof p[0] === 'number').map(p => Math.floor(p[1])*W + Math.floor(p[0])));
    for (let i = 0; i < W*H; i++) sn[i] = road[i] || keep.has(i) || fk[i] === SFK.sand && !road[i] && hashSeed('snow', seed, i) % 7 === 0 ? 2 : 1; d0.snow = sn;
    for (let k = decals.length - 1; k >= 0; k--) if (/^d_snow/.test(decals[k].type)) decals.splice(k, 1); }
  PL.spanRuns({});      /* (stumps and logs sat on in a line laid as one long log, U9 in R1: what sits on them reads d's objects after) */
  Object.assign(d, d0);
  // the 3D things that give light (a lantern on a pit prop): lit, like a town's (view/world.js d.olights)
  d.olights = []; for (const o of objs){ const ls = lightSpec(o.type); if (ls) d.olights.push({type: o.type, x: o.x + o.w/2, y: o.y + o.h/2, light: lightOf(o.type) || ls.k, z: ls.z}); }
  keepLedger('scene', seed + '/' + map, PL, d);
  if (land && land.gap) narrow(d, land.gap, seed, TR);      // (a road somebody bars: sim/narrows.js)
  return lay && lay.turn ? turnArea(d, lay.turn) : d;
}

/* a scene's ground turned by quarter turns (k 1 to 3), as view/propart.js turnModel turns a model: every cell, piece, spot
   and the road's line with it, so its way in can be any corner of the screen. A new ground; the one laid is kept beside it
   for what the view dresses it with */
const ROT = [null, (x, y, W) => [y, W - x], (x, y, W, H) => [W - x, H - y], (x, y, W, H) => [H - y, x]];
function turnObjs(L, k, W, H, seen){ return L.map(o => { const [ax, ay] = ROT[k](o.x, o.y, W, H), [bx, by] = ROT[k](o.x + o.w, o.y + o.h, W, H), base = rotOf(o.type, o.v), q = Object.assign({}, o, {x: Math.min(ax, bx), y: Math.min(ay, by), w: k & 1 ? o.h : o.w, h: k & 1 ? o.w : o.h, v: faced(base && !isFaced(o.v) ? o.v - (CATALOGUE[o.type] || {}).turn : o.v, base + k & 3)}); if (seen) seen.set(o, q); return q; }); }
export function turnArea(d, k){
  k &= 3; if (!k) return d; const W = d.W, H = d.H, W2 = k & 1 ? H : W, H2 = k & 1 ? W : H, n = W*H, to = new Int32Array(n), P = p => ROT[k](p[0], p[1], W, H), seen = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const [a, b] = ROT[k](x + .5, y + .5, W, H); to[y*W + x] = Math.floor(b)*W2 + Math.floor(a); }
  const grid = G => { const q = new G.constructor(n); for (let i = 0; i < n; i++) q[to[i]] = G[i]; return q; };
  const spot = v => Array.isArray(v) ? (typeof v[0] === 'number' ? P(v) : v.map(spot)) : v;
  const out = Object.assign({}, d, {W: W2, H: H2});
  for (const key in d) if (ArrayBuffer.isView(d[key]) && d[key].length === n) out[key] = grid(d[key]);
  out.decals = d.decals.map(q => { const i = to[q.r*W + q.c]; return i == null ? q : Object.assign({}, q, {c: i % W2, r: Math.floor(i/W2)}); });
  out.props = d.props.map(q => { const [x, y] = P([q.x, q.y]); return Object.assign({}, q, {x, y}); });
  out.objs = turnObjs(d.objs, k, W, H, seen); out.low = d.low.map(o => seen.get(o) || o);
  out.olights = (d.olights || []).map(q => { const [x, y] = P([q.x, q.y]); return Object.assign({}, q, {x, y}); });
  out.spots = {}; for (const s in d.spots) out.spots[s] = spot(d.spots[s]); out.start = out.spots.start;
  out.ford = (d.ford || []).map(i => to[i]); out.rooms = [{id: 0, x: 0, y: 0, w: W2, h: H2, cx: W2/2, cy: H2/2}];
  if (d.line) out.line = Object.assign({}, d.line, {turn: k, W0: W, H0: H});
  if (d.gap) out.gap = Object.assign({}, d.gap, {at: P(d.gap.at)});
  out.turned = {k, d}; return out; }

/* what a scene brings to its piece of road for the eye (iq-m5-116; the audit: "the toll without a chain, the wedding without
   wedding things"): 3D things laid by the view only (d.vobjs, drawn with the scene's own; nothing in the sim's way: no cell
   is blocked, the beats walk where they always walked) */
export function sceneDress(id, d){
  if (d.turned) return turnObjs(sceneDress(id, d.turned.d), d.turned.k, d.turned.d.W, d.turned.d.H);      // (dressed as it was laid, then turned with it)
  const S = d.spots || {}, out = [], mid = d.x0 != null ? d.x0 + (SW >> 1) : Math.floor(d.W/2), lane = S.mid ? Math.floor(S.mid[1]) : Math.floor(d.H/2), o = (type, x, y, v) => out.push({type, x: Math.floor(x), y: Math.floor(y), w: 1, h: 1, v: v || 0, low: false, view: true});
  if (d.gap){ if (id === 'toll') out.push(...gapBlock(d.gap)); }
  else if (id === 'toll'){ o('tollchain', mid + 2, lane - 2, 0); o('barrelstack', mid + 3, lane - 3, 1); o('signpost', mid + 1, lane + 2, 0); }
  if (id === 'harbourtoll' && S.gang){ const x = Math.floor(S.gang[0]) - 1, y = Math.floor(S.gang[1]) - 2; d.gap = {kind: 'quay', by: 'bar', x, y, end: y + 3, at: [x + .5, y + 2]}; out.push({type: 'tollchain', x, y, w: 1, h: 4, v: 2, low: false, view: true}); }      // (the customs men's bar over the foot of the gangway, the only way aboard)
  if (id === 'wedding'){ const y = lane + 3; o('weddingarch', mid + 4, lane - 1, 0); o('longtable', mid - 3, y + 1, 1); o('longtable', mid - 3, y + 3, 1); o('barrelstack', mid, y + 1, 1); o('flowerbed', mid + 2, y, 0); o('flowerbed', mid + 6, y, 0); o('bannerpole', mid - 5, y - 1, 2); o('bannerpole', mid + 1, y + 4, 1); }
  if (d.x0 == null) for (const o of countryDress(d)) out.push(o);      // the fen's peat and withies, the Reach's old workings, out on the margin past the scene's edge (iq-m5-209); a scene on a stretch of the long road (view/roadstrip.js areaOf) has x0, where its stretch begins, and no margin of its own
  return out; }

/* ------------------------------------------------------------------ the scenes */
/* what each road event looks like when it happens. map: the area; foes: who fights ({kind, n} or a function of the
   outcome); npcs: the people in it ({look, at, name}); beats: the staging, by outcome (ok / bad / 0, 1 for weighted
   outcomes / any). A beat: ['walk', spot] the Company goes there; ['say', who, line]; ['act', who, kind, secs];
   ['npc', i, spot] someone moves; ['wait', secs]; ['fx', kind, spot]; ['fight'] the fight starts; ['duel'] single
   combat; ['flee', i] someone runs off. who: hero (the one the event falls to), cleric, lead, other, npc0, npc1... */
const B = (...a) => a;
/* the crossings' talk (iq-m5-216): what is said at the ferry's bell and to the ferryman, at the ford's depth post and its
   wayside cross, and at the washed-out bridge a week on; each a handful to pick from (sim/run.js sceneSay picks one from
   the scene's own talk stream and says it in the hero's voice, sim/voices.js) */
const FERRY_SAY = {
  heard: ['He heard. Look, he\'s casting off.', 'There he goes. Took his time.', 'That\'ll fetch him.', 'Someone\'s stirring over there.', 'Ring it again if he dawdles.'],
  hail: ['Easy now. One at a time, and mind the gunwale.', 'You rang? Course you did. Who else would.', 'Didn\'t expect anyone this side today.', 'Heard you the first time. And the second.', 'Don\'t lean on the rope. It bites.'],
  ask: ['How much to cross?', 'What\'s the fare, friend?', 'Room for all of us?', 'What do we owe you for the crossing?'],
  fair: ['A fair coin and a long story.', 'A coin each. The story comes free.', 'Same as ever. And you listen to me talk.', 'A coin, and you keep your feet still.'],
  greedy: ['Halfway over, the price goes up.', 'Depends how wet you mind getting.', 'Water\'s high. So\'s the fare.'],
  sore: ['You will be remembered for this.', 'Robbed on a ferry. That\'s a first.', 'I\'ll be telling folk about your prices.']};
const FORD_SAY = {
  spate: ['The ford is in spate.', 'Look at the post. Knee-deep and rising.', 'Water\'s up past the second mark on the post.', 'Fast today. Read the post before you step.'],
  high: ['The ford is in spate.', 'It\'s over the top mark on that post.', 'Look at the post. Nobody\'s crossing that.'],
  cross: ['A word at the cross, for the next ones over.', 'Thanks given. We\'re all across.', 'Someone left flowers. Good folk round here.', 'All over, all dry. Near enough.']};
const MEND_SAY = {
  carpenter: ['Not yet, friends! A few more days and she\'ll take a cart.', 'Mind the timber. Ford\'s upstream, if you\'re in a hurry.', 'She\'ll be done by the week\'s end, if the rain holds off.', 'Back again? Still the ford for you, I\'m afraid.'],
  hero: ['Good to see someone at it.', 'Looks sturdier than the old one already.', 'Still the long way, then.', 'They\'ve made a start, at least.'],
  lead: ['Upstream to the ford again.', 'The ford, then. Same as last time.', 'Wet boots again. Come on.'],
  see: ['New timber. Someone\'s been busy.', 'They\'ve put her back up. Smell that? Fresh pine.', 'Look at that. A bridge where there wasn\'t one.', 'They finished it. Good.'],
  recall: ['Last time we were wading the ford for this.', 'Better than the old one, I\'d say.', 'Walk soft. Let the new boards settle.', 'I half expected to get my feet wet.'],
  praise: ['Built to last, this.', 'Whoever mended this knew their trade.', 'Good honest work. Not a creak in it.'],
  over: ['Straight over. No wet boots today.', 'That\'s saved us an hour.', 'Dry feet. I could get used to that.']};
const SCENE_TITLE_MORE = {};
export const SCENES = {
  ambush: {map: 'woods', foes: c => [{kind: c.cult ? 'cultist' : 'bandit', n: 3 + (c.grade >= 4 ? 1 : 0) + (c.grade >= 7 ? 1 : 0)}],
    beats: {any: [B('walk', 'mid'), B('say', 'npc', 'Now! Take them!'), B('fight'), B('say', 'lead', 'Anyone hurt? Check the packs.'), B('say', 'other', 'They knew we were coming.')]}},
  wolves: {map: 'camp', night: true, foes: c => [{kind: 'wolf', n: c.luck > 0 ? 3 : 4 + (c.grade >= 5 ? 1 : 0)}],
    beats: {ok: [B('walk', 'camp'), B('say', 'hero', 'Eyes in the trees. Stay close.'), B('fight', {flee: .25}), B('say', 'hero', 'They will not be back tonight.')],
      bad: [B('walk', 'camp'), B('wait', 2), B('say', 'other', 'Is the fire low?'), B('fight', {surprise: true}), B('say', 'cleric', 'Hold still. Let me see the bite.')]}},
  bear: {map: 'woods', foes: c => c.luck > 0 ? [] : [{kind: 'bear', n: 1}], npcs: c => c.luck > 0 ? [{look: 'bear', at: 'set'}] : [],
    beats: {ok: [B('walk', 'mid'), B('say', 'hero', 'Easy... nobody move.'), B('say', 'hero', 'Back. One step at a time.'), B('npc', 0, 'south'), B('wait', 2), B('say', 'other', 'I did not breathe the whole time.')],
      bad: [B('walk', 'mid'), B('say', 'hero', 'Easy... nobody move.'), B('fight', {flee: .6}), B('say', 'lead', 'Up the bank! Now she is gone.')]}},
  highwayman: {map: 'road', foes: () => [{kind: 'highwayman', n: 1, at: 'set'}],
    beats: {any: [B('walk', 'mid'), B('say', 'foe0', 'Your best blade against mine. Purses on it.'), B('say', 'hero', 'Your best blade, then.'), B('duel'), B('say', 'other', 'What a fight. Who taught him that?')]}},
  banditcamp: {map: 'camp', night: true, foes: c => c.luck > 0 ? [{kind: 'bandit', n: 3, at: 'camp', asleep: true}] : [], npcs: c => c.luck > 0 ? [] : [{look: 'tf_man_b', at: 'camp'}, {look: 'tf_man_c', at: 'camp'}],
    beats: {ok: [B('walk', 'north'), B('say', 'hero', 'Campfires. Quiet now.'), B('say', 'lead', 'On my word. Now!'), B('fight'), B('act', 'hero', 'rummage', 3), B('say', 'hero', 'A merchant\'s strongbox. Still locked.')],
      bad: [B('walk', 'north'), B('say', 'hero', 'Campfires. Quiet now.'), B('say', 'lead', 'Too many of them. Round, slowly.'), B('walk', 'end')]}},
  rivalblock: {map: 'road', foes: c => c.branch === 1 ? [{kind: 'rival', n: 3, at: 'set'}] : [], npcs: c => c.branch === 1 ? [] : [0, 1, 2].map(i => ({look: 'rival', at: 'bar' + i, exact: 1})),
    beats: {0: [B('walk', 'mid'), B('say', 'npc0', 'Road\'s closed. You can wait.'), B('say', 'lead', 'Out of our way.'), B('say', 'npc1', 'Make us.'), B('say', 'lead', 'Not worth it. After you, then.'), B('npc', 2, [-1, 2.4]), B('wait', .7), B('npc', 1, [-1, 2.4]), B('wait', .7), B('npc', 0, [-1, 2.4]), B('wait', 1.8), B('npc', 2, 'start'), B('wait', .7), B('npc', 1, 'start'), B('wait', .7), B('npc', 0, 'start'), B('wait', 2.5), B('walk', 'end')],
      1: [B('walk', 'mid'), B('say', 'foe0', 'Road\'s closed, «G».'), B('say', 'lead', 'Out of our way.'), B('fight', {fists: true, flee: .5}), B('say', 'other', 'Their guild will hear of this.')]}},
  deserters: {map: 'road', foes: c => c.branch === 1 ? [{kind: 'deserter', n: 3, at: 'set'}] : [], npcs: c => c.branch === 1 ? [] : [{look: 'tf_beggar', at: 'set'}, {look: 'tf_man_d', at: 'set'}, {look: 'tf_man_a', at: 'set'}],
    beats: {0: [B('walk', 'mid'), B('say', 'npc0', 'Bread? Anything? We have not eaten in days.'), B('say', 'hero', 'Here. Eat something.'), B('act', 'hero', 'rummage', 2), B('say', 'npc1', 'Bless you. Bless your guild.'), B('npc', 0, 'south')],
      1: [B('walk', 'mid'), B('say', 'foe0', 'Bread? Anything?'), B('say', 'hero', 'Here. Eat something.'), B('say', 'foe1', 'We will take the packs too!'), B('fight', {fists: true, flee: .4}), B('say', 'lead', 'Run, then. And do not come back.')]}},
  wreck: {map: 'road', foes: () => [{kind: 'looter', n: 3, at: 'set'}], npcs: () => [{look: 'tf_farmer', at: 'north', name: 'Carter'}], props: [['f_cart', 'set'], ['f_crate_broken', 'set'], ['f_sacks', 'set']],
    beats: {any: [B('walk', 'mid'), B('say', 'npc0', 'Help! They are taking everything!'), B('say', 'hero', 'Leave that cart alone!'), B('fight', {flee: .4}), B('say', 'npc0', 'Thank you. It is not much, but take it.')]}},
  // staged: no fight
  shrine: {map: 'shrine', beats: {any: [B('walk', 'set'), B('say', 'lead', 'A shrine. Let us pray a moment.'), B('act', 'all', 'pray', 4), B('say', 'cleric', 'Light keep the road behind us.'), B('say', 'other', 'I feel lighter. Strange.')]}},
  pedlar: {map: 'road', npcs: () => [{look: 'tf_merchant', at: 'set'}], props: [['f_cart', 'set']],
    beats: {ok: [B('walk', 'mid'), B('say', 'npc0', 'Draughts! Fresh draughts! Good for what ails you!'), B('say', 'hero', 'How fresh?'), B('say', 'npc0', 'Brewed this week. Mostly.'), B('say', 'hero', 'Two, and a third thrown in, or we walk on.'), B('say', 'npc0', 'You will ruin me. Done.'), B('act', 'hero', 'rummage', 2)],
      bad: [B('walk', 'mid'), B('say', 'npc0', 'Draughts! Fresh draughts! Good for what ails you!'), B('say', 'hero', 'How fresh?'), B('say', 'npc0', 'Brewed this week. Mostly.'), B('act', 'hero', 'rummage', 2), B('say', 'hero', 'Fresh draughts, at his price. Sold.')]}},
  // a caravan escorted together with an ally (iq-m5-291, sim/together.js): the merchant's wagons in the middle of the road,
  // the ally's riders and the Company on the flanks, and the bandits out of the trees for the wagons
  /* the north's together events (R8 N-TOG): a sledge train on the snow with its dogs, wolves out of the drifts; Greyhedge's
     firebreak, the villagers with axes and beaters, the Blight's briar hounds and husks out of the grey woods */
  jointsledge: {map: 'road', branches: ['sledge'], npcs: () => [{look: 'tf_n_trapper', at: 'start', name: 'Sledge-master'}, {look: 'tf_n_herder', at: 'start', name: 'Dog-driver'}, {look: 'a_dog', at: 'start'}, {look: 'a_dog', at: 'start'}], props: [['sledge', 'start'], ['sledge', 'start'], ['furbale', 'start']],
    foes: c => [{kind: 'snowwolf', n: 4 + (c.grade >= 4 ? 1 : 0) + (c.grade >= 6 ? 1 : 0)}],
    beats: {sledge: [B('say', 'npc0', 'Two guilds by my sledges. The wolves can count, they say.'), B('say', 'lead', 'Sledges in a line. Keep the dogs moving.'), B('npc', 0, 'mid'), B('npc', 1, 'mid'), B('walk', 'mid'), B('say', 'other', 'In the drifts! Wolves!'), B('fight', {flee: .5}), ['if', 'won', ['say', 'npc0', 'Every dog still in harness. I owe you both.']], B('npc', 0, 'end'), B('npc', 1, 'end'), B('walk', 'end')]}},
  jointfirebreak: {map: 'woods', branches: ['line'], npcs: () => [{look: 'tf_n_guard', at: 'start', name: 'Firebreak warden'}, {look: 'tf_n_man_a', at: 'start', name: 'Villager'}, {look: 'tf_n_woman_b', at: 'start', name: 'Villager'}], props: [['woodstack', 'mid'], ['boulder', 'set']],
    foes: c => [{kind: 'blighthound', n: 3 + (c.grade >= 5 ? 1 : 0), spec: {mon: {fam: 'blight', look: 'briar', role: 'skirmisher', el: 'poison'}, hp: 2.8, dmg: 1.15, name: 'Briar hound'}}, {kind: 'blighthusk', n: 1 + (c.grade >= 6 ? 1 : 0), spec: {mon: {fam: 'blight', look: 'husk', role: 'brute', el: 'poison'}, hp: 3.8, dmg: 1.2, name: 'Barkhusk'}}]      /* (the Blight's own, as the Greenway's: sim/epic.js ensureFoes) */,
    beats: {line: [B('say', 'npc0', 'The break\'s cut. We need it held while we fire it.'), B('say', 'lead', 'Hold the line. Nothing grey crosses the break.'), B('walk', 'mid'), B('npc', 1, 'mid'), B('npc', 2, 'mid'), B('say', 'other', 'Out of the grey! Here they come!'), B('fight', {flee: .5}), ['if', 'won', ['say', 'npc0', 'Fire it now! Back to the stockade, all of it!']], B('walk', 'end')]}},
  jointcaravan: {map: 'woods', branches: ['caravan'], npcs: () => [{look: 'tf_merchant', at: 'start', name: 'Merchant'}, {look: 'tf_porter', at: 'start'}, {look: 'tf_man_b', at: 'start', name: 'Carter'}], props: [['f_wagon', 'start'], ['f_wagon', 'start']],
    foes: c => [{kind: 'bandit', n: 4 + (c.grade >= 4 ? 1 : 0) + (c.grade >= 6 ? 1 : 0)}],
    beats: {caravan: [B('say', 'npc0', 'Two guilds\' banners on my wagons. Let them try.'), B('say', 'lead', 'Wagons in the middle. Riders on the flanks.'), B('npc', 0, 'mid'), B('npc', 1, 'mid'), B('npc', 2, 'mid'), B('walk', 'mid'), B('say', 'other', 'In the trees! Both sides!'), B('fight', {flee: .5}), ['if', 'won', ['say', 'npc0', 'Not a wagon lost, and two guilds to thank for it.']], B('npc', 0, 'end'), B('npc', 1, 'end'), B('npc', 2, 'end'), B('walk', 'end')]}},
  // an ambush the guild laid for a rival guild's party (iq-m5-054, sim/rivals.js layAmbush): the Company waits in the
  // trees by the road and falls on them when they come up it
  waylay: {map: 'woods', branches: ['ambush'], foes: () => [{kind: 'rival', n: 4, at: 'end'}],
    beats: {ambush: [B('walk', 'mid'), B('say', 'lead', 'Into the trees. Not a sound until I say.'), B('walk', 'north'), B('wait', 2), B('say', 'other', 'Here they come. Their banner.'), B('say', 'foe0', '«G»?! What is this?'), B('say', 'hero', 'This is for the board, and the road.'), B('fight', {flee: .5}), B('say', 'lead', 'Enough. Let them run home and tell it.'), B('walk', 'end')]}},
  // the poachers (iq-m5-054): a choice the Charter makes (sim/events.js POACH)
  poachers: {map: 'woods', branches: ['hand', 'shelter', 'fight'],
    npcs: c => [{look: 'tf_man_d', at: 'north', name: 'Poacher'}, {look: 'tf_woman_c', at: 'north', name: 'Poacher\'s wife'}, {look: 'tf_child_a', at: 'north'}].concat(c.branch === 'fight' ? [] : [{look: 'tf_guard', at: 'cover', name: 'Gamekeeper'}, {look: 'tf_guard_b', at: 'cover', name: 'Gamekeeper'}]),
    foes: c => c.branch === 'fight' ? [{kind: 'keeper', n: 2, at: 'north'}] : [],
    beats: {hand: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'Please! It was one hare! The children were hungry!'), B('npc', 3, 'mid'), B('npc', 4, 'mid'), B('say', 'npc3', 'Stand aside, in the lord\'s name.'), B('say', 'lead', 'Stand aside. It is not our quarrel.'), B('say', 'cleric', 'Light forgive us.'), B('npc', 3, 'north'), B('npc', 0, 'north'), B('walk', 'end')],
      shelter: [B('walk', 'mid'), B('npc', 0, 'south'), B('npc', 1, 'south'), B('npc', 2, 'south'), B('npc', 3, 'mid'), B('npc', 4, 'mid'), B('say', 'npc3', 'Stand aside, in the lord\'s name.'), B('say', 'hero', 'A hare is not worth a hanging. Go home.'), B('say', 'npc4', 'On your head be it, then.'), B('npc', 3, 'north'), B('npc', 4, 'north'), B('walk', 'end')],
      fight: [B('walk', 'mid'), B('npc', 0, 'south'), B('npc', 1, 'south'), B('npc', 2, 'south'), B('say', 'foe0', 'Out of the way, or you go in the stocks with them!'), B('say', 'hero', 'No.'), B('fight', {fists: true, flee: .4}), B('say', 'other', 'Run, all of you! Into the woods!'), B('npc', 0, 'end'), B('npc', 1, 'end'), B('npc', 2, 'end'), B('walk', 'end')]}},
  lost: {map: 'woods', npcs: () => [{look: 'tf_woman_c', at: 'cover', name: 'Lost traveller'}],
    beats: {any: [B('walk', 'mid'), B('say', 'npc0', 'Hello? Is someone there? I cannot find the road.'), B('npc', 0, 'mid'), B('say', 'hero', 'This way, friend. The road is safe.'), B('say', 'npc0', 'I have been walking in circles since dawn.'), B('npc', 0, 'end')]}},
  rivals: {map: 'road', npcs: () => [{look: 'rival', at: 'end'}, {look: 'rival', at: 'end'}, {look: 'rival', at: 'end'}],
    beats: {any: [B('npc', 0, 'start'), B('npc', 1, 'start'), B('npc', 2, 'start'), B('walk', 'mid'), B('say', 'npc0', '«G».'), B('say', 'lead', 'Another guild. Keep walking.'), B('walk', 'end')]}},
  master: {map: 'camp', night: true, npcs: () => [{look: 'tf_smith', at: 'camp'}],
    beats: {any: [B('walk', 'camp'), B('say', 'lead', 'A craftsman, travelling alone?'), B('say', 'npc0', 'Sit. The fire is big enough for all.'), B('say', 'npc0', 'I have worked steel forty years.'), B('say', 'hero', 'Our hall has a forge, if you want work.')]}},
  book: {map: 'road', npcs: () => [{look: 'tf_elder', at: 'set', name: 'Hermit'}],
    beats: {any: [B('walk', 'mid'), B('say', 'npc0', 'You. Yes, you. This is yours now.'), B('act', 'hero', 'rummage', 2), B('say', 'hero', 'A skill book! Thank you, old one.'), B('say', 'npc0', 'Read it slowly.'), B('npc', 0, 'south')]}},
  shelter: {map: 'barn', npcs: () => [{look: 'tf_farmer', at: 'camp'}, {look: 'tf_woman_a', at: 'camp'}, {look: 'tf_child_a', at: 'camp'}],
    beats: {any: [B('walk', 'camp'), B('say', 'lead', 'In here, quick, out of this.'), B('say', 'npc0', 'Come in, come in. There is bread.'), B('say', 'npc1', 'You heard about the mill? Terrible business.'), B('say', 'other', 'What business?'), B('wait', 2)]}},
  mud: {map: 'farm', npcs: () => [{look: 'tf_farmer', at: 'set', name: 'Carter'}], props: [['f_cart', 'set']],
    beats: {ok: [B('walk', 'set'), B('say', 'npc0', 'Stuck to the axles. Two hours now.'), B('say', 'hero', 'Put your back into it!'), B('act', 'hero', 'smash', 3), B('fx', 'dust', 'set'), B('say', 'npc0', 'Ha! She is out! I will tell this for years.')],
      bad: [B('walk', 'set'), B('say', 'npc0', 'Stuck to the axles. Two hours now.'), B('say', 'hero', 'Put your back into it!'), B('act', 'hero', 'smash', 3), B('say', 'hero', 'It will not budge. Unload it.'), B('act', 'all', 'rummage', 4)]}},
  wisps: {map: 'fen', night: true, beats: {ok: [B('walk', 'mid'), B('fx', 'wisp', 'south'), B('say', 'other', 'Lights, out on the water...'), B('say', 'hero', 'Marsh-fire. Stay on the causeway.')],
    bad: [B('walk', 'mid'), B('fx', 'wisp', 'south'), B('say', 'other', 'Lights, out on the water...'), B('say', 'lead', 'Someone with a lantern? This way.'), B('walk', 'south'), B('say', 'hero', 'We are lost. Wonderful.')]}},
  rockfall: {map: 'pass', beats: {ok: [B('walk', 'mid'), B('say', 'hero', 'Back! The slope!'), B('walk', 'start'), B('fx', 'rocks', 'mid'), B('say', 'other', 'That was where we stood.')],
    bad: [B('walk', 'mid'), B('fx', 'rocks', 'mid'), B('say', 'lead', 'Back! The slope!'), B('act', 'all', 'smash', 3), B('say', 'other', 'We climb round. Slowly.')]}},
  // the toll chain (iq-m5-054): bargained by the dice and the guild's standing, or broken in a fight (sim/events.js TOLL)
  // round (iq-m5-136, the user's point 12): no deal, no fight and no toll paid: the Company turns back the way it came and
  // goes round by another road (sim/trip.js tollRound); beaten by the toll men it turns back too, never walking past them
  toll: {map: 'road', branches: ['free', 'bargain', 'deal', 'pay', 'fight', 'refused', 'greed', 'round'], turnBack: ['round'], backLost: true, line: 1.2,      // (round 8: a fight under any Charter; refused under a Steady one, greed under a Careful one)
    foes: c => ['fight', 'refused', 'greed'].includes(c.branch) ? [{kind: 'tollman', n: 3, at: 'set'}] : [],
    npcs: c => c.branch === 'fight' ? [{look: 'tf_noble_m', at: 'north'}] : [{look: 'tf_guard', at: 'set'}, {look: 'tf_guard_b', at: 'set'}, {look: 'tf_noble_m', at: 'north'}],
    beats: {free: [B('walk', 'mid'), B('say', 'npc0', 'Toll. Two silver a head.'), B('say', 'hero', 'Two silver? You know whose banner this is?'), B('say', 'hero', 'Your lord owes our guild for the barrows. Ask him.'), B('say', 'npc2', 'The «G»? Let them through. Let them through!'), B('npc', 0, 'south'), B('walk', 'end')],
      bargain: [B('walk', 'mid'), B('say', 'npc0', 'Toll. Two silver a head.'), B('say', 'hero', 'One. And we say nothing of the state of this road.'), B('say', 'npc0', 'One and a half.'), B('say', 'hero', 'One.'), B('say', 'npc0', 'One. Fine. Move along.'), B('act', 'lead', 'rummage', 2), B('walk', 'end')],
      deal: [B('walk', 'mid'), B('say', 'npc0', 'Toll. Two silver a head.'), B('say', 'npc2', 'Wait. You are the guild my house speaks of.'), B('say', 'npc2', 'Carry this writ to the next town. The road is yours, and coin for it.'), B('say', 'hero', 'Done. Hand it over.'), B('act', 'hero', 'rummage', 2), B('walk', 'end')],
      pay: [B('walk', 'mid'), B('say', 'npc0', 'Toll. Two silver a head.'), B('say', 'hero', 'A toll? On this road?'), B('say', 'npc0', 'Pay or turn round.'), B('act', 'lead', 'rummage', 2), B('say', 'lead', 'Not worth the blood.'), B('walk', 'end')],
      fight: [B('walk', 'mid'), B('say', 'foe0', 'Toll. Two silver a head.'), B('say', 'hero', 'No.'), B('say', 'foe1', 'Then you do not pass.'), B('fight', {fists: true, flee: .5}), B('if', 'held', B('say', 'lead', 'Leave the chain down. Walk on.'))],
      refused: [B('walk', 'mid'), B('say', 'foe0', 'Toll. Two silver a head.'), B('say', 'hero', 'Half that, or nothing. Your choice.'), B('say', 'foe0', 'Nothing, is it?'), B('say', 'foe1', 'Take it off them, lads!'), B('fight', {fists: true, flee: .5}), B('if', 'held', B('say', 'lead', 'They drew first. Walk on.'))],
      greed: [B('walk', 'mid'), B('say', 'foe0', 'Toll. Two silver a head.'), B('say', 'lead', 'Here. Every coin of it.'), B('act', 'lead', 'rummage', 2), B('say', 'foe1', 'That purse looks heavy. We will have the lot.'), B('say', 'hero', 'You will not.'), B('fight', {fists: true, flee: .5}), B('if', 'held', B('say', 'lead', 'Take our toll back off the post.'))],
      round: [B('walk', 'mid'), B('say', 'npc0', 'Toll. Two silver a head.'), B('say', 'hero', 'Two silver for a king\'s road? No.'), B('say', 'npc0', 'Then you do not pass. Turn round.'), B('say', 'lead', 'Then we go round. Come on.')]}},
  escort: {map: 'road', npcs: () => [{look: 'tf_merchant', at: 'start', name: 'Merchant'}, {look: 'tf_porter', at: 'start'}], props: [['f_wagon', 'start']],
    foes: c => c.branch === 1 ? [{kind: 'bandit', n: 3 + (c.grade >= 5 ? 1 : 0)}] : [],
    beats: {0: [B('say', 'npc0', 'You go our way? Under your banner, we pay.'), B('say', 'lead', 'We go your way. Stay close.'), B('npc', 0, 'end'), B('npc', 1, 'end'), B('walk', 'end')],
      1: [B('say', 'npc0', 'You go our way? Under your banner, we pay.'), B('say', 'lead', 'We go your way. Stay close.'), B('npc', 0, 'mid'), B('npc', 1, 'mid'), B('walk', 'mid'), B('say', 'other', 'Movement in the trees!'), B('fight', {flee: .5}), B('say', 'npc0', 'Not a wagon lost! Double the fee, I swear it.'), B('npc', 0, 'end'), B('npc', 1, 'end'), B('walk', 'end')]}},
  pilgrims: {map: 'road', npcs: () => [{look: 'tf_nun', at: 'start'}, {look: 'tf_priest', at: 'start'}, {look: 'tf_elder', at: 'start'}, {look: 'tf_woman_b', at: 'start'}],
    beats: {any: [B('say', 'npc1', 'Walk with us a while.'), B('npc', 0, 'mid'), B('npc', 1, 'mid'), B('npc', 2, 'mid'), B('npc', 3, 'mid'), B('walk', 'mid'), B('act', 'cleric', 'pray', 4), B('say', 'cleric', 'Light go with you all.'), B('say', 'npc0', 'And with you.')]}},
  hurtknight: {map: 'road', npcs: () => [{look: 'hurt', at: 'set'}], foes: c => c.branch === 1 ? [{kind: 'bandit', n: 3}] : [],
    beats: {1: [B('walk', 'set'), B('say', 'npc0', 'Help... a crossbow, from the trees.'), B('say', 'cleric', 'Easy. Let me see the wound.'), B('act', 'cleric', 'pray', 2), B('say', 'other', 'They are coming back for him!'), B('fight', {flee: .5}), B('act', 'cleric', 'pray', 2), B('fx', 'heal', 'set'), B('say', 'npc0', 'My house will hear of this. I swear it.')],
      0: [B('walk', 'set'), B('say', 'npc0', 'Help... a crossbow, from the trees.'), B('say', 'cleric', 'Easy. Let me see the wound.'), B('act', 'cleric', 'pray', 4), B('fx', 'heal', 'set'), B('say', 'npc0', 'My house will hear of this. I swear it.')]}},
  chapel: {map: 'ruin', beats: {ok: [B('walk', 'door'), B('say', 'hero', 'Someone hid something here.'), B('walk', 'set'), B('act', 'hero', 'pry', 3), B('fx', 'gold', 'set'), B('say', 'hero', 'A smuggler\'s purse! Under the flag.')],
    bad: [B('walk', 'door'), B('say', 'hero', 'Someone hid something here.'), B('walk', 'set'), B('act', 'hero', 'pry', 3), B('say', 'hero', 'Owls. Only owls.')]}},
  hanged: {map: 'crossroads', night: true, npcs: () => [{look: 'shade', at: 'set'}],
    beats: {ok: [B('walk', 'mid'), B('say', 'other', 'Something is standing at the crossroads.'), B('say', 'hero', 'Rest. Your road is done.'), B('act', 'hero', 'pray', 4), B('fx', 'heal', 'set'), B('flee', 0)],
      bad: [B('walk', 'mid'), B('say', 'other', 'Something is standing at the crossroads.'), B('act', 'hero', 'pray', 3), B('say', 'hero', 'It will not go. Walk on. Do not look back.'), B('npc', 0, 'mid'), B('walk', 'end')]}},
  wedding: {map: 'farm', npcs: () => [{look: 'tf_woman_d', at: 'set'}, {look: 'tf_man_a', at: 'set', name: 'Groom'}, {look: 'tf_bard', at: 'north', name: 'Fiddler'}, {look: 'tf_child_b', at: 'set'}, {look: 'tf_farmer', at: 'set', name: 'Bride\'s father'}],
    beats: {any: [B('walk', 'mid'), B('say', 'npc4', 'A wedding! Come, you are our guests!'), B('say', 'lead', 'A wedding! We are guests!'), B('act', 'all', 'dance', 5), B('say', 'npc0', 'May your roads be dry!'), B('say', 'other', 'I have not danced in a year.')]}},
  // (iq-m5-216: the depth post by the stones read before they cross; a word at the wayside cross on the far bank after)
  ford: {map: 'ford', beats: {ok: [B('walk', 'set'), B('say', 'other', FORD_SAY.spate), B('say', 'hero', 'Rope. I go first.'), B('act', 'hero', 'smash', 3), B('walk', 'cross')],
    bad: [B('walk', 'set'), B('say', 'other', FORD_SAY.high), B('say', 'hero', 'My pack! The draughts!'), B('fx', 'splash', 'set'), B('say', 'lead', 'We wait for the water to drop.'), B('wait', 3)]}},
  waystone: {map: 'road', props: [['boulder', 'set']], beats: {any: [B('walk', 'set'), B('say', 'lead', 'Cult marks. Scrub them off.'), B('act', 'all', 'rummage', 4), B('say', 'hero', 'The marks go on. A mile that way.')]}},
  rivalcamp: {map: 'camp', npcs: () => [{look: 'rival', at: 'camp'}, {look: 'rival', at: 'camp'}],
    beats: {any: [B('walk', 'camp'), B('say', 'lead', 'Room at your fire?'), B('say', 'npc0', 'Always, for the «G».'), B('say', 'npc1', 'Trade you a map of the fen for news.'), B('say', 'hero', 'Done.')]}},
  players: {map: 'road', npcs: () => [{look: 'tf_bard', at: 'set'}, {look: 'tf_man_c', at: 'set'}, {look: 'tf_woman_b', at: 'set'}], props: [['campfire', 'set']],
    beats: {any: [B('walk', 'mid'), B('say', 'npc0', 'Hear now the death of King Oswin!'), B('say', 'npc1', 'Alas! The Hollow takes me!'), B('fx', 'fire', 'set'), B('say', 'other', 'Real fire! Bravo!'), B('say', 'lead', 'Give them a coin.')]}},
  courier: {map: 'road', npcs: () => [{look: 'tf_guard_b', at: 'set', name: 'Courier'}, {look: 'horse', at: 'set'}],
    beats: {any: [B('walk', 'mid'), B('say', 'npc0', 'My horse is lame. This letter must go on.'), B('say', 'hero', 'A letter for the next town? Gladly.'), B('act', 'hero', 'rummage', 2), B('say', 'npc0', 'The house will remember.')]}},
  battlefield: {map: 'battle', beats: {any: [B('walk', 'mid'), B('say', 'lead', 'Old bones. Old war.'), B('act', 'hero', 'rummage', 3), B('say', 'other', 'Whose banner was that?'), B('say', 'hero', 'Nobody remembers.')]}},
  defiled: {map: 'shrine', beats: {any: [B('walk', 'set'), B('say', 'cleric', 'This shrine was defiled.'), B('act', 'cleric', 'pray', 5), B('fx', 'heal', 'set'), B('say', 'lead', 'Clean again. Let them come back and see it.')]}},
  hunter: {map: 'camp', night: true, npcs: () => [{look: 'tf_man_b', at: 'camp', name: 'Hunter'}, {look: 'dog', at: 'camp'}],
    beats: {any: [B('walk', 'camp'), B('say', 'npc0', 'Venison. Too much for one.'), B('say', 'hero', 'Venison! Bless you.'), B('say', 'other', 'Best meal in a month.')]}},
  seer: {map: 'road', npcs: () => [{look: 'tf_elder', at: 'set', name: 'Blind seer'}],
    beats: {0: [B('walk', 'set'), B('say', 'npc0', 'Your hands, children. Let me see.'), B('say', 'npc0', 'You will laugh. The rest... will not.'), B('say', 'hero', 'Ha! Did you hear that?')],
      1: [B('walk', 'set'), B('say', 'npc0', 'Your hands, children. Let me see.'), B('say', 'npc0', 'Glory. I see glory. Go on.'), B('say', 'other', 'Glory. She said glory.')]}},
  dog: {map: 'road', npcs: () => [{look: 'dog', at: 'cover'}],
    beats: {any: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'hero', 'He likes you. Come on, boy.'), B('say', 'lead', 'We are not keeping a dog.'), B('npc', 0, 'end'), B('say', 'other', 'We are keeping the dog.')]}},
  // (someone met before, met again: who, how and what is said come whole from sim/roadfolk.js; this only stands in for it)
  again: {map: 'road', npcs: () => [{look: 'tf_farmer', at: 'set', name: 'A friend from the road'}], beats: {any: [B('walk', 'set'), B('act', 'npc0', 'wave', 1.5)]}},
  oldsoldier: {map: 'road', npcs: () => [{look: 'tf_elder', at: 'set', name: 'Old soldier'}],
    beats: {any: [B('walk', 'set'), B('say', 'npc0', 'You are the guild. I know the look.'), B('say', 'npc0', 'A dungeon took my leg. Listen.'), B('say', 'hero', 'Tell us about it, old man.'), B('wait', 3)]}},
  // (iq-m5-146: a broad river and a real ferry: the Company boards at the landing, the ferryman poles them over on his rope)
  // (iq-m5-216: the ferry of the realm map, its hut and its bells: the boat waits at the far landing with the ferryman
  // aboard; the Company rings the bell on the near bank, he poles over to fetch them, then takes them across)
  ferryman: {map: 'ferry', npcs: () => [{look: 'tf_sailor', at: 'far', name: 'Ferryman', exact: true}],
    beats: {0: [B('walk', 'mid'), B('bell', 'near'), B('say', 'other', FERRY_SAY.heard), B('fetch'), B('say', 'npc0', FERRY_SAY.hail), B('say', 'hero', FERRY_SAY.ask), B('say', 'npc0', FERRY_SAY.fair), B('ferry'), B('walk', 'end')],
      1: [B('walk', 'mid'), B('bell', 'near'), B('say', 'other', FERRY_SAY.heard), B('fetch'), B('say', 'npc0', FERRY_SAY.hail), B('say', 'hero', FERRY_SAY.ask), B('say', 'npc0', FERRY_SAY.greedy), B('ferry'), B('say', 'lead', FERRY_SAY.sore), B('walk', 'end')]}},
  // story arcs on the road (sim/arcs.js), staged by arc
  'arc:main3': {map: 'pass', beats: {any: [B('walk', 'mid'), B('say', 'hero', 'Did you hear that?'), B('fx', 'ash', 'mid'), B('say', 'other', 'The gate. It breathed.'), B('say', 'lead', 'Sleep. We go on at dawn.')]}},
  'arc:v_roots': {map: 'woods', npcs: () => [{look: 'tf_man_d', at: 'set', name: 'Woodcutter'}], beats: {any: [B('walk', 'mid'), B('say', 'npc0', 'The old oak has roots that move.'), B('say', 'npc0', 'My brother went to look.'), B('say', 'hero', 'We will find him.')]}},
  'arc:f_debt': {map: 'fen', npcs: () => [{look: 'tf_sailor', at: 'set', name: 'Boatman'}], beats: {any: [B('walk', 'set'), B('say', 'npc0', 'In. No charge.'), B('say', 'hero', 'Why so kind?'), B('say', 'npc0', 'You know why.'), B('walk', 'end')]}},
  'arc:c_pyre': {map: 'pass', beats: {any: [B('walk', 'mid'), B('fx', 'ash', 'north'), B('say', 'hero', 'Smoke. Straight up into still air.'), B('say', 'lead', 'The Black Pyre. That way.')]}},
  'arc:s_veil': {map: 'pass', beats: {any: [B('walk', 'mid'), B('say', 'hero', 'Hm hm hmm... the skald\'s song.'), B('say', 'other', 'Hm hm hmm...'), B('walk', 'end')]}},
  'arc:house_ashcombe': {map: 'road', npcs: () => [{look: 'tf_nun', at: 'start'}, {look: 'tf_priest', at: 'start'}, {look: 'tf_woman_a', at: 'start'}, {look: 'tf_elder', at: 'start'}],
    beats: {any: [B('npc', 0, 'mid'), B('npc', 1, 'mid'), B('npc', 2, 'mid'), B('npc', 3, 'mid'), B('walk', 'end'), B('say', 'npc1', 'Sing, all of you! The saint goes home!')]}},
  'arc:cult_preacher': {map: 'road', props: [['boulder', 'set']], beats: {any: [B('walk', 'set'), B('say', 'hero', 'Ash handprints. On every milestone.'), B('say', 'lead', 'Pointing east. So we go east.')]}},
  'arc:rival_feud': {map: 'road', npcs: () => [{look: 'rival', at: 'set'}, {look: 'rival', at: 'set'}, {look: 'rival', at: 'set'}],
    beats: {any: [B('walk', 'mid'), B('say', 'npc0', '«G». We have waited.'), B('say', 'lead', 'Then say it.'), B('say', 'npc0', 'Your hall will burn.'), B('say', 'lead', 'Come and try.'), B('walk', 'end')]}}
};
/* ---- the places' own scenes (iq-m5-043, sim/placescenes.js and sim/legends.js settle them while the Company stays in a
   place, the way a road scene is settled when it sets out). Their beats are picked by branch (the shift's turn, the
   legend's truth); ['if', 'won' | 'lost', beat] plays a beat only when the fight or the bout went that way */
const ifW = (...b) => ['if', 'won', b], ifL = (...b) => ['if', 'lost', b];
const SEAM_IN = [B('walk', 'camp'), B('say', 'npc0', 'Lamps up. Mind the props, and mind me.'), B('npc', 1, 'set'), B('act', 'all', 'smash', 5)];
Object.assign(SCENES, {
  seam: {map: 'gallery', place: true, land: {terrain: 'ash', region: 'cinder', open: true}, branches: ['shift', 'prop', 'ore', 'geode', 'tunnel', 'breach'], vars: {site: 'Emberdeep'},
    foes: c => c.branch === 'breach' ? [{kind: 'burrower', n: 3}] : [], npcs: () => [{look: 'tf_miner', at: 'camp', name: 'Mine captain'}, {look: 'tf_miner', at: 'shaft', name: 'Miner'}],
    beats: {shift: [...SEAM_IN, B('say', 'hero', 'Good rock today. It comes away clean.'), B('act', 'all', 'smash', 4), B('say', 'npc0', 'That is the shift. Up we go.'), B('walk', 'shaft')],
      prop: [...SEAM_IN, B('fx', 'rocks', 'camp'), B('say', 'other', 'The prop! It is going!'), B('say', 'npc0', 'Out from under it! Dig them out!'), B('act', 'all', 'rummage', 3), B('say', 'hero', 'I am all right. Mostly.'), B('walk', 'shaft')],
      ore: [...SEAM_IN, B('say', 'hero', 'Wait. Look at the colour of that.'), B('act', 'hero', 'pry', 3), B('fx', 'gold', 'set'), B('say', 'npc0', 'A pocket! Rich ore, from wall to wall!'), B('act', 'all', 'rummage', 3), B('walk', 'shaft')],
      geode: [...SEAM_IN, B('say', 'hero', 'This rock rings hollow when I strike it.'), B('act', 'hero', 'pry', 3), B('fx', 'gold', 'set'), B('say', 'npc0', 'A geode! Crystal from end to end.'), B('say', 'other', 'It is like looking into ice.'), B('walk', 'shaft')],
      tunnel: [...SEAM_IN, B('fx', 'rocks', 'set'), B('say', 'other', 'The face fell through! There is air beyond!'), B('walk', 'end'), B('say', 'npc0', 'Old work. Older than the town.'), B('say', 'lead', 'Mark it. That runs towards {site}.')],
      breach: [...SEAM_IN, B('fx', 'rocks', 'set'), B('say', 'npc0', 'Back! Something is moving in there!'), B('fight', {flee: .8}), ifW('say', 'lead', 'Seal it with timber. Now.'), ifL('say', 'npc0', 'Up the shaft, all of you! We will wall it off!'), B('walk', 'shaft')]}},
  longhunt: {map: 'hunt', place: true, land: {terrain: 'peaks', region: 'frostspine'}, foes: () => [{kind: 'cavebear', n: 1, at: 'set'}], npcs: () => [{look: 'tf_noble_m', at: 'start', name: 'The jarl'}, {look: 'tf_man_b', at: 'start', name: 'Hunter'}, {look: 'tf_man_d', at: 'start', name: 'Hunter'}, {look: 'dog', at: 'start'}],
    beats: {any: [B('npc', 0, 'track'), B('npc', 1, 'track'), B('npc', 3, 'track'), B('walk', 'track'), B('say', 'npc1', 'Tracks. Fresh. It came down in the night.'), B('act', 'hero', 'rummage', 3), B('say', 'hero', 'Big. Bigger than a horse.'),
      B('npc', 0, 'camp'), B('npc', 1, 'camp'), B('npc', 2, 'camp'), B('npc', 3, 'camp'), B('walk', 'camp'), B('say', 'npc0', 'We rest here. It will not go far in this snow.'), B('wait', 3), B('say', 'npc2', 'Up! It is at bay under the crag!'),
      B('walk', 'mid'), B('say', 'lead', 'Spread out. Let it come to us.'), B('fight', {flee: 2}), ifW('say', 'npc0', 'A beast for the songs! Well hunted, «G»!'), ifW('act', 'all', 'rummage', 3),
      ifL('say', 'npc0', 'It is away into the rocks. Next month, then.'), B('walk', 'start')]}},
  lists: {map: 'lists', place: true, land: {terrain: 'farm', region: 'heartland'}, vars: {foe: 'Ser Aldric of the Palace', spot: 'twelfth place'}, foes: () => [{kind: 'champion', n: 1, at: 'set', name: 'Ser Aldric of the Palace'}], npcs: () => [{look: 'tf_noble_m', at: 'board', name: 'Herald'}, {look: 'tf_man_a', at: 'north'}, {look: 'tf_woman_b', at: 'north'}, {look: 'tf_noble_f', at: 'north'}, {look: 'tf_man_c', at: 'north'}, {look: 'tf_child_a', at: 'south'}, {look: 'tf_guard', at: 'south'}],
    beats: {any: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'Hear ye! The King\'s Lists!'), B('say', 'npc0', '{hero} against {foe}, for {spot}!'), B('say', 'foe0', 'Come, then. The crowd is waiting.'), B('say', 'hero', 'For the guild.'),
      B('duel'), ifW('say', 'npc0', '{hero} takes the place! Change the board!'), ifL('say', 'npc0', '{foe} holds the place! A fine bout!'), ifW('act', 'hero', 'dance', 2), B('npc', 0, 'board'), B('walk', 'end')]}},
  // a local legend looked into (sim/legends.js): its map is the legend's own (woods, ruin, fen, shrine, pass)
  legend: {map: 'woods', place: true, branches: ['beast', 'find', 'way', 'relic', 'hoax', 'stranger'], vars: {legend: 'the bog wyrm', site: 'Reedmarsh Crypt'},
    foes: c => c.branch === 'beast' ? [{kind: 'greyboar', n: 1, at: 'set', name: 'The grey boar'}] : [], beats: {
    beast: [B('walk', 'mid'), B('say', 'hero', '{legend}... it was here. Look at the ground.'), B('act', 'hero', 'rummage', 3), B('say', 'other', 'Something is watching us.'), B('fight', {flee: 2}), ifW('say', 'lead', 'So the old tale was true.'), ifL('say', 'lead', 'Gone. But it was real. We all saw it.'), B('walk', 'end')],
    find: [B('walk', 'set'), B('say', 'hero', 'If {legend} is more than talk, it is here.'), B('act', 'hero', 'pry', 4), B('fx', 'gold', 'set'), B('say', 'hero', 'There! Just as they said!'), B('say', 'other', 'I will never doubt an old wife again.'), B('walk', 'end')],
    way: [B('walk', 'set'), B('say', 'hero', '{legend}. If it is true, there is a way in here.'), B('act', 'all', 'pry', 4), B('fx', 'dust', 'set'), B('say', 'other', 'A door! Under all that!'), B('say', 'lead', 'It runs towards {site}. We will remember it.'), B('walk', 'end')],
    relic: [B('walk', 'set'), B('say', 'hero', 'Something is carved here, under the moss.'), B('act', 'hero', 'pry', 4), B('say', 'hero', 'A name... and a place. Something holy lay here once.'), B('say', 'lead', 'Then we follow it. Write it down.'), B('walk', 'end')],
    hoax: [B('walk', 'set'), B('say', 'hero', 'So this is where {legend} lives.'), B('act', 'all', 'rummage', 4), B('say', 'other', 'It is a goat. It was always a goat.'), B('say', 'lead', 'Somebody in town is laughing at us right now.'), B('walk', 'end')],
    stranger: [B('walk', 'set'), B('fx', 'wisp', 'set'), B('say', 'other', 'Did the air just go cold?'), B('say', 'hero', 'There is nothing here. And yet.'), B('wait', 3), B('fx', 'wisp', 'north'), B('say', 'lead', 'We go. Now. Do not look back.'), B('walk', 'end')]}}});
// a day's sail to Gull Rock (iq-m5-189, sm-island-run; sim/gullrock.js settles it): the smack takes the Company over from
// Saltmere's quay (the 'ferry' beat, under sail), then the island: the seals on the rocks, the wreck searched, the hermit's
// cell, the sea cave; the branch is the day's turn (calm, the cave's dwellers, the hermit's lead), r: a rough crossing
const GULL = {in: [B('walk', 'set'), B('say', 'npc0', 'In you get. Mind the gunwale.'), B('ferry'), B('say', 'npc0', 'Gull Rock. We go back on the evening tide.')],
  rough: [B('walk', 'set'), B('say', 'npc0', 'She will be lively past the point. Hold on.'), B('ferry'), B('say', 'other', 'Solid ground. Thank every saint.'), B('act', 'other', 'kneel', 2), B('say', 'npc0', 'Gull Rock. We go back on the evening tide.')],
  seals: [B('walk', 'seals'), B('say', 'hero', 'Seals! Look at them all.'), B('act', 'all', 'sit', 3), B('say', 'other', 'That big one is staring at me.')],
  wreck: [B('walk', 'wreck'), B('act', 'hero', 'rummage', 3), B('act', 'other', 'pry', 3), B('fx', 'gold', 'wreck'), B('say', 'hero', 'Something wedged under the ribs!')],
  cell: [B('walk', 'cell'), B('say', 'npc1', 'Few come out to the rock. Sit a while.'), B('act', 'all', 'sit', 3)],
  lead: [B('say', 'npc1', 'Something holy was kept here once.'), B('say', 'lead', 'What became of it?'), B('say', 'npc1', 'Raiders. Ask in the harbour who remembers.')],
  empty: [B('walk', 'cavemouth'), B('act', 'hero', 'search', 2), B('say', 'other', 'Nothing in there but the sea.')],
  cave: [B('walk', 'cavemouth'), B('say', 'hero', 'Back! Something in the water!'), B('fight', {flee: .8}), ifW('say', 'lead', 'That is the last of them.'), ifW('act', 'all', 'rummage', 2), ifL('say', 'lead', 'To the boat! Leave the cave be!')],
  // the evening tide home (iq-m5-216, the history audit: the return crossing shown, not only told): back down to the island's
  // landing, aboard the smack again and over to Saltmere's quay, ashore where the day began (the scene's leave walks to the
  // start, SCENES.gullrock.turnBack): nobody is home without the crossing
  home: [B('walk', 'land'), B('say', 'npc0', 'Tide is on the turn. Aboard, all of you.'), B('ferry', 'back'), B('say', 'npc0', 'Saltmere. Mind the step, it is slippery.'), B('say', 'lead', 'Home on the evening tide. Good day.')],
  homeRough: [B('walk', 'land'), B('say', 'npc0', 'Wind is behind us going home. Easier, I promise.'), B('ferry', 'back'), B('say', 'other', 'I will kiss these cobbles. Nobody stop me.'), B('say', 'npc0', 'Saltmere. You did well, for landsmen.')],
  homeCave: [B('walk', 'land'), ifL('say', 'npc0', 'In, in! Push off!'), ifW('say', 'npc0', 'Something good to tell the harbour tonight. Aboard.'), B('ferry', 'back'), ifL('say', 'other', 'Nobody ask me about that cave.'), ifW('say', 'other', 'The fishers will want to hear all of it.'), B('say', 'npc0', 'Saltmere. Safe home.')]};
const GULL_DAY = {calm: ['seals', 'wreck', 'cell', 'empty'], cave: ['seals', 'wreck', 'cave'], lead: ['seals', 'wreck', 'cell', 'lead']};
const gullBeats = () => { const o = {}; for (const [k, parts] of Object.entries(GULL_DAY)) for (const rough of [false, true]) o[(rough ? 'r' : '') + k] = [...GULL[rough ? 'rough' : 'in'], ...parts.flatMap(p => GULL[p]), ...GULL[k === 'cave' ? 'homeCave' : rough ? 'homeRough' : 'home']]; return o; };
Object.assign(SCENES, {gullrock: {map: 'gullrock', place: true, land: {terrain: 'farm', region: 'heartland'}, branches: ['calm', 'cave', 'lead', 'rcalm', 'rcave', 'rlead'], turnBack: ['calm', 'cave', 'lead', 'rcalm', 'rcave', 'rlead'], cap: 240,      // (iq-m5-216: the day ends back on the quay it began from, over the water twice: a longer limit)
  foes: c => /cave/.test(String(c.branch)) ? [{kind: 'lurker', n: 1 + (c.grade >= 4 ? 1 : 0)}, {kind: 'lurkfry', n: 2}] : [],
  npcs: () => [{look: 'tf_sailor', at: 'set', name: 'Skipper'}, {look: 'tf_elder', at: 'cell', name: 'The hermit'}], beats: gullBeats()}});
// the guild's Games' tourney final (round 6, 31 Oct; sim/games.js stageFinal): fought in the tiltyard like a bout of the
// King's Lists, settled by the Games' own dice first and shown ending the same way. {hero} is the finalist on the near
// side (the guild's, when one of its heroes made the final), {foe} the other
Object.assign(SCENES, {gamesfinal: {map: 'lists', place: true, land: {terrain: 'farm', region: 'heartland'}, vars: {foe: 'Ser Aldric of the Palace', host: 'Highmoor'},
  foes: () => [{kind: 'champion', n: 1, at: 'set', name: 'Ser Aldric of the Palace'}],
  npcs: () => [{look: 'tf_noble_m', at: 'board', name: 'Herald'}, {look: 'tf_noble_f', at: 'north'}, {look: 'tf_man_a', at: 'north'}, {look: 'tf_woman_b', at: 'north'}, {look: 'tf_man_c', at: 'north'}, {look: 'tf_child_a', at: 'south'}, {look: 'tf_woman_a', at: 'south'}, {look: 'tf_guard', at: 'south'}],
  beats: {any: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'The final of the tourney! {hero} against {foe}!'), B('say', 'foe0', 'One more bout, and the laurel is mine.'), B('say', 'hero', 'We will see.'),
    B('duel'), ifW('say', 'npc0', '{hero} wins the tourney of the «G» Games!'), ifL('say', 'npc0', '{foe} wins the tourney of the «G» Games!'), ifW('act', 'hero', 'dance', 2), ifL('say', 'hero', 'Well fought. Next year.'), B('npc', 0, 'board'), B('walk', 'end')]}}});
/* the Guild Tourney (iq-m5-344, design 10A; sim/tourney.js): a party of four against another guild's four in Highmoor's
   tiltyard, before the crowd; the beaten throw down their weapons and kneel (nobody hurt for long) */
Object.assign(SCENES, {tourney: {map: 'oval', place: true, yields: 4, land: {terrain: 'farm', region: 'heartland'}, vars: {foe: 'the other guild', round: 'the first round'},
  foes: () => [{kind: 'tourneyer', n: 4, at: 'set', spare: true}],
  npcs: () => [{look: 'tf_noble_m', at: 'board', name: 'Herald'}, {look: 'tf_noble_f', at: 'north'}, {look: 'tf_man_a', at: 'north'}, {look: 'tf_woman_b', at: 'north'}, {look: 'tf_man_c', at: 'north'}, {look: 'tf_child_a', at: 'south'}, {look: 'tf_woman_a', at: 'south'}, {look: 'tf_guard', at: 'south'}],
  beats: {any: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'The Guild Tourney! The «G» against {foe}, for {round}!'), B('say', 'foe0', 'Four against four. Come on, then.'), B('say', 'lead', 'Together, and keep your feet.'),
    B('fight', {flee: .7, max: 90}), ifW('say', 'npc0', 'The «G» take the bout!'), ifL('say', 'npc0', 'The bout goes to {foe}!'), ifW('act', 'all', 'dance', 2), ifL('say', 'lead', 'Well fought. Up, all of you.'), B('npc', 0, 'board'), B('walk', 'end')]},
  /* (a bout between two other guilds, the build after 409: the same bout, the herald naming whose four are on the party's
     side, vars.side; sim/tourney.js sideOpts) */
  side: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'The Guild Tourney! {side} against {foe}, for {round}!'), B('say', 'foe0', 'Four against four. Come on, then.'), B('say', 'lead', 'Together, and keep your feet.'),
    B('fight', {flee: .7, max: 90}), ifW('say', 'npc0', 'The bout goes to {side}!'), ifL('say', 'npc0', 'The bout goes to {foe}!'), ifW('act', 'all', 'dance', 2), ifL('say', 'lead', 'Well fought. Up, all of you.'), B('npc', 0, 'board'), B('walk', 'end')]}});
/* the Guild Tourney's beast round and its joust (iq-m5-404; the user, 12 Dec, on the coordinator's plan: "yes, go ahead"; "a
   joust can be part of it as well hero 1 on 1, but as a separate event in the tourney"): every guild still in before the
   final faces the same great beast on the sand, one at a time (its strength fixed by the lists' level, the same for all);
   it is beaten or it knocks them down, nobody killed. The joust is fought in the King's tiltyard, one rider of each guild
   against another's, one on one, to a yield (the same fair bout as the four's, sim/run.js boutEnd) */
Object.assign(SCENES, {tourneybeast: {map: 'oval', place: true, land: {terrain: 'farm', region: 'heartland'}, vars: {beast: 'the beast', foe: 'the beast'},
  foes: () => [{kind: 'arenatroll', n: 1, at: 'pit', spare: true}],
  npcs: () => [{look: 'tf_noble_m', at: 'board', name: 'Herald'}, {look: 'tf_guard', at: 'north'}, {look: 'tf_guard', at: 'south'}],
  beats: {any: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'Before the final, the beast! The «G» against {foe}!'), B('say', 'lead', 'Spread out. Do not stand in front of it.'), B('npc', 0, 'board'),
    B('fight', {flee: .8, max: 100, judge: true}), ['if', 'held', ['say', 'npc0', 'The «G» drive {foe} back to its pen! The King\'s purse, and they ride into the final fresh!']], ['if', 'fell', ['say', 'npc0', 'Still standing! The keepers drive {foe} back to its pen.']], ['if', 'held', ['act', 'all', 'dance', 2]], ['if', 'fell', ['say', 'lead', 'Up. Nobody stays down.']], B('walk', 'end')]},
  side: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'Before the final, the beast! {side} against {foe}!'), B('say', 'lead', 'Spread out. Do not stand in front of it.'), B('npc', 0, 'board'),
    B('fight', {flee: .8, max: 100, judge: true}), ['if', 'held', ['say', 'npc0', '{side} drive {foe} back to its pen! The King\'s purse, and they ride into the final fresh!']], ['if', 'fell', ['say', 'npc0', 'Still standing! The keepers drive {foe} back to its pen.']], ['if', 'held', ['act', 'all', 'dance', 2]], ['if', 'fell', ['say', 'lead', 'Up. Nobody stays down.']], B('walk', 'end')]},
  joust: {map: 'lists', place: true, land: {terrain: 'farm', region: 'heartland'}, vars: {foe: 'the other rider', guild: 'the other guild'},
  foes: () => [{kind: 'tourneyer', n: 1, at: 'set', spare: true}],
  npcs: () => [{look: 'tf_noble_m', at: 'board', name: 'Herald'}, {look: 'tf_noble_f', at: 'north'}, {look: 'tf_man_a', at: 'north'}, {look: 'tf_child_a', at: 'south'}, {look: 'tf_guard', at: 'south'}],
  beats: {any: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'The joust! {hero} for the «G», against {foe} of {guild}!'), B('say', 'foe0', 'One pass, then. Keep your seat.'), B('say', 'hero', 'After you.'), B('npc', 0, 'board'),
    B('fight', {max: 60}), ifW('say', 'npc0', '{hero} unseats {foe}!'), ifL('say', 'npc0', 'Down goes {hero}, and {foe} takes the pass!'), ifW('act', 'hero', 'dance', 2), ifL('say', 'hero', 'Well ridden.'), B('walk', 'end')]},
  /* (a pass between two other guilds' riders, after 23f3096: the same pass, the herald naming both riders and their
     guilds, vars.ridera and riderb; sim/tourney.js sideOpts) */
  side: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'The joust! {ridera}, against {riderb}!'), B('say', 'foe0', 'One pass, then. Keep your seat.'), B('say', 'hero', 'After you.'), B('npc', 0, 'board'),
    B('fight', {max: 60}), ifW('say', 'npc0', '{hero} unseats {foe}!'), ifL('say', 'npc0', 'Down goes {hero}, and {foe} takes the pass!'), ifW('act', 'hero', 'dance', 2), ifL('say', 'hero', 'Well ridden.'), B('walk', 'end')]}});
/* the Guild Tourney's archery and melee (15 Dec; the owner: "the archery and the melee run as real fights on the combat
   engine ... same rules for every guild, gear/skills/level decide, no dice"; sim/tourneyevents.js). The archery: each
   guild's best shot or caster steps up to the second lane of the range and looses at the straw butt before it, the same
   butt at the same strength for every archer; the judges time it from the herald's word to the butt down, and at their
   time a butt still standing is taken down by the keepers and the straw left is marked. The melee: one on one in the
   great ring, each guild's best fighter against another's, to a yield or the judges' time (the same fair bout as the
   four's, sim/run.js boutEnd) */
Object.assign(SCENES, {tourneybutts: {map: 'grounds_range', place: true, land: {terrain: 'farm', region: 'heartland'}, vars: {hero: 'the archer', guild: 'the guild'},
  foes: () => [{kind: 'strawbutt', n: 1, at: 'butt1'}],
  npcs: () => [{look: 'tf_noble_m', at: 'shoot', name: 'Herald'}, {look: 'tf_man_a', at: 'shootB'}, {look: 'tf_child_a', at: 'shootB'}, {look: 'tf_woman_b', at: 'shootB'}],
  beats: {any: [B('walk', 'lane1'), B('say', 'npc0', 'The archery! {hero} of {guild} to the line!'), B('say', 'hero', 'Ready.'),
    B('fight', {flee: 1, max: 45, judge: true, stand: true, judgeSay: 'Time! {F} still stands; the judges mark the straw left.'}), ifW('say', 'npc0', '{hero} brings the butt down!'), ifW('act', 'hero', 'dance', 2), ifL('say', 'hero', 'Not quick enough.'), B('walk', 'shootB')]}},
  tourneymelee: {map: 'oval', place: true, land: {terrain: 'farm', region: 'heartland'}, vars: {hero: 'the fighter', hguild: 'the guild', foe: 'the other', guild: 'the other guild'},
  foes: () => [{kind: 'tourneyer', n: 1, at: 'set', spare: true}],
  npcs: () => [{look: 'tf_noble_m', at: 'board', name: 'Herald'}, {look: 'tf_noble_f', at: 'north'}, {look: 'tf_man_a', at: 'north'}, {look: 'tf_child_a', at: 'south'}, {look: 'tf_guard', at: 'south'}],
  beats: {any: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'The melee! {hero} of {hguild} against {foe} of {guild}!'), B('say', 'foe0', 'Have at you.'), B('say', 'hero', 'Come on, then.'), B('npc', 0, 'board'),
    B('fight', {max: 60}), ifW('say', 'npc0', '{hero} takes the bout!'), ifL('say', 'npc0', '{foe} takes the bout!'), ifW('act', 'hero', 'dance', 2), ifL('say', 'hero', 'Well fought.'), B('walk', 'end')]}}});
/* beyond the dungeon (iq-m5-067, sim/beyond.js): what the sim settled elsewhere, staged to be watched, ending as it ended */
const BYD_CLOSE = {held: [B('say', 'lead', 'Count heads. Then on.')], fell: [B('say', 'lead', ['Back to the road. Carry who cannot walk.', 'Up. All of you. We carry them out.', 'Nobody stays here. Lift them.'])]};
Object.assign(SCENES, {
  beyond_squad: {map: 'ruin', foes: c => [{kind: 'm_' + (c.fam || 'undead'), n: 3 + (c.grade >= 4 ? 1 : 0) + (c.luck < 0 ? 2 : 0)}],
    beats: {ok: [B('walk', 'mid'), B('say', 'lead', 'Steady. The guards of the place. Here they come.'), B('fight', {flee: .6}), B('say', 'other', 'The way in is clear.'), B('act', 'all', 'rummage', 2), B('walk', 'start')],
      bad: [B('walk', 'mid'), B('say', 'lead', 'Steady. The guards of the place. Here they come.'), B('fight'), ifL('say', 'lead', 'Fall back! Back to the road!'), B('walk', 'start')]}, close: {any: BYD_CLOSE}},
  beyond_lend: {map: 'woods', carry: true, foes: c => [{kind: 'bandit', n: 3 + (c.grade >= 4 ? 1 : 0)}],
    beats: {any: [B('walk', 'mid'), B('say', 'hero', 'For {rival}, then. Today, at least.'), B('fight', {flee: .5}), ifW('say', 'other', 'Not bad, for one of the «G».'), B('walk', 'start')]}, close: {any: BYD_CLOSE}},
  // a Company that all went down, carried out (iq-m5-289, the user, 14 Nov: "should depict it as such. not just them
  // strolling out"): they lie where they fell; whoever came (view/beyondscene.js: the village's bearers with their litters
  // and the herbwife, or a rival party or the guild's squad) finds them, the toughest come round, the rest are lifted onto
  // litters or over shoulders, and all go out slowly, the risen limping (sim/run.js carryBeat, carryStep)
  beyond_rescue: {map: 'ruin', fallen: true, carry: true, foes: () => [], npcs: () => [{look: 'tf_woman_b', at: 'end', name: 'The village herbwife'}, {look: 'tf_man_a', at: 'end', name: 'A bearer', bearer: true}, {look: 'tf_man_d', at: 'end', name: 'A bearer', bearer: true}],
    beats: {any: [B('wait', 2.5), B('npcs', 'start'), B('say', 'npc0', ['Here! They are here, and alive!', 'Over here! Bring the lanterns!', 'I have them. Breathing, all of them.']), B('act', 'npc0', 'bandage', 3),
      B('rouse'), B('say', 'lead', ['We owe you our lives.', 'How long were we down there?', 'The others... get the others.']), B('takeup'), B('say', 'npc0', ['Slowly now. Mind their heads.', 'Out, and slowly. No rush now.']), B('bear', 'end')]},
    close: {any: [B('say', 'npc0', ['Easy, now. One step at a time.', 'Nearly out. Keep breathing for me.'])]}},
  beyond_cultraid: {map: 'farm', night: true, carry: true, foes: c => [{kind: 'cultist', n: 3 + (c.grade >= 4 ? 1 : 0) + (c.grade >= 7 ? 1 : 0) + (c.luck < 0 ? 2 : 0)}],
    beats: {ok: [B('walk', 'mid'), B('say', 'lead', 'To the gate! They are in the lanes!'), B('fight', {flee: .8}), B('say', 'lead', 'Put out the fires. Then count the hurt.'), B('walk', 'start')],
      bad: [B('walk', 'mid'), B('say', 'lead', 'Hold them at the barn! Hold!'), B('fight'), B('say', 'lead', 'The granary is burning... we cannot hold.'), B('walk', 'start')]}, close: {any: BYD_CLOSE}}});
/* the great beasts (iq-m5-277, M6.2): the hunt on a battlefield of its own (sim/battlefield.js), a giant beyond a cleared
   dungeon in the hall past its lair, and a beast falling on a village or a rival guild's hunt watched from the realm card
   (sim/beyond.js, view/beyondscene.js); each fight fought to the end, or to the fall back (sim/beastfight.js) */
const ifS = (...b) => ['if', 'slew', b], ifE = (...b) => ['if', 'escaped', b], ifF = (...b) => ['if', 'fell', b];
Object.assign(SCENES, {
  beasthunt: {map: 'bf_clearing', place: true, backLost: true, cap: 420, foes: () => [{kind: 'wb_thornback', n: 1, at: 'set'}],      /* (the hunt's own foe comes in its options, sim/beasts.js huntBegin) */
    beats: {any: [B('walk', 'mid'), B('say', 'lead', ['There it is. Spread out, and keep moving.', 'Wide, all of you. Do not bunch up for it.', 'Make your peace. Here it comes.']), B('fight', {flee: 9, stand: true, max: 330}), B('walk', 'start')]},
    close: {any: [ifS('say', 'lead', ['It is down. It is really down.', 'Done. Sit, before you fall.']), ifS('act', 'all', 'cheer', 3), ifE('say', 'lead', 'It is away, and bleeding. It will remember us.'),
      ifF('say', 'lead', 'Back, and bring everyone. We go again another day.')]}},
  giantboss: {map: 'bf_arena', place: true, backLost: true, cap: 420, foes: () => [{kind: 'wb_rimehorn', n: 1, at: 'set'}],      /* (the giant itself comes in the options, sim/beasts.js giantBegin) */
    beats: {any: [B('walk', 'mid'), B('say', 'lead', ['Something bigger than the master. Steady.', 'That was not the end of the place. Steady now.']), B('fight', {flee: 9, stand: true, max: 330}), B('walk', 'start')]},
    close: {any: [ifS('say', 'lead', 'Now the place is ours.'), ifS('act', 'all', 'cheer', 3), ifE('say', 'lead', 'It is gone into the dark. Let it go.'), ifF('say', 'lead', 'Out, the way we came. Carry them.')]}},
  beyond_beast: {map: 'bf_burnt', backLost: true, cap: 260, foes: () => [{kind: 'wb_thornback', n: 1, at: 'set'}],
    beats: {any: [B('walk', 'mid'), B('say', 'lead', 'Get the people clear! To the lane!'), B('fight', {flee: 9, stand: true, max: 120}), B('walk', 'start')]},
    close: {any: [ifS('say', 'lead', 'Down! The village is saved!'), ifE('say', 'lead', 'It has the village. Get them away.'), ifF('say', 'lead', 'It has the village. Get them away.'), ifF('act', 'all', 'mourn', 2)]}},
  beyond_beasthunt: {map: 'bf_clearing', backLost: true, cap: 420, foes: () => [{kind: 'wb_thornback', n: 1, at: 'set'}],
    beats: {any: [B('walk', 'mid'), B('fight', {flee: 9, stand: true, max: 300}), B('walk', 'start')]},
    close: {any: [ifS('act', 'all', 'cheer', 3), ifS('say', 'lead', 'Take its head. The «G» will hear of this.'), ifE('say', 'lead', 'Gone. And it took our best with it.'), ifF('say', 'lead', 'Away! Carry who cannot walk!')]}}});
Object.assign(SCENE_TITLE_MORE, {beasthunt: 'A GREAT BEAST AT BAY', giantboss: 'A GIANT BEYOND THE LAIR', beyond_beast: 'A BEAST FALLS ON A VILLAGE', beyond_beasthunt: 'ANOTHER GUILD\'S HUNT'});
/* the explorable sights (SF5, iq-m5-353, sim/sights.js): a ruin walked through, its beasts met on the spot, its cache found */
const XP_CLOSE = {held: [B('say', 'lead', ['That is the last of them. Look about, then on.', 'Clear. Mind your feet in here.', 'Done. See what they were guarding.'])], fell: [B('say', 'lead', ['Out. Back to the road. Help who cannot walk.', 'Leave it. Back to the road, all of you.'])]};
Object.assign(SCENES, {
  explore_manor: {map: 'ruin', foes: c => [{kind: 'm_beast', n: 2 + (c.grade >= 4 ? 1 : 0) + (c.luck < 0 ? 1 : 0)}],
    beats: {ok: [B('walk', 'mid'), B('say', 'hero', 'Something has been denning in the cellars.'), B('fight', {flee: .5}), B('act', 'all', 'rummage', 2), B('say', 'other', 'Under the hearth. Someone hid this.'), B('walk', 'start')],
      bad: [B('walk', 'mid'), B('say', 'hero', 'Something has been denning in the cellars.'), B('fight'), ifL('say', 'lead', 'Back out! Back to the drive!'), B('walk', 'start')]}, close: {any: XP_CLOSE}},
  explore_seacave: {map: 'gallery', foes: c => [{kind: 'm_drowned', n: 2 + (c.grade >= 4 ? 1 : 0) + (c.luck < 0 ? 1 : 0)}],
    beats: {ok: [B('walk', 'mid'), B('say', 'hero', 'The drowned. They come in with the tide.'), B('fight', {flee: .5}), B('act', 'all', 'rummage', 2), B('say', 'other', 'Wreckers\' coin, in a crack in the rock.'), B('walk', 'start')],
      bad: [B('walk', 'mid'), B('say', 'hero', 'The drowned. They come in with the tide.'), B('fight'), ifL('say', 'lead', 'Out before the tide turns! Go!'), B('walk', 'start')]}, close: {any: XP_CLOSE}},
  explore_chapel: {map: 'ruin', foes: c => [{kind: 'm_undead', n: 2 + (c.grade >= 4 ? 1 : 0) + (c.luck < 0 ? 1 : 0)}],
    beats: {ok: [B('walk', 'mid'), B('say', 'hero', 'The yard is waking. Stand together.'), B('fight', {flee: .5}), B('act', 'all', 'kneel', 2), B('say', 'other', 'A little left in the poor box, after all.'), B('walk', 'start')],
      bad: [B('walk', 'mid'), B('say', 'hero', 'The yard is waking. Stand together.'), B('fight'), ifL('say', 'lead', 'Leave them be! Back to the road!'), B('walk', 'start')]}, close: {any: XP_CLOSE}}
});
Object.assign(SCENE_TITLE_MORE, {explore_manor: 'THE RUIN OF WYKE HALL', explore_seacave: 'INTO GULL HOLE', explore_chapel: 'ST BREDE\'S CHAPEL'});
Object.assign(SCENE_TITLE_MORE, {beyond_squad: 'A SQUAD AT THE DUNGEON\'S MOUTH', beyond_lend: 'A HERO LENT TO ANOTHER GUILD', beyond_rescue: 'CARRIED OUT', beyond_cultraid: 'THE CULT FALLS ON A TOWN'});
Object.assign(SCENE_TITLE_MORE, {tourneybeast: 'THE BEAST ROUND', joust: 'THE JOUST', tourneybutts: 'THE ARCHERY', tourneymelee: 'THE MELEE', gullrock: 'A DAY\'S SAIL TO GULL ROCK', seam: 'THE DEEP SEAM', longhunt: 'THE LONG HUNT', lists: 'THE KING\'S LISTS', legend: 'A LOCAL LEGEND', gamesfinal: 'THE TOURNEY FINAL', tourney: 'THE GUILD TOURNEY'});
Object.assign(SCENES, SIGHT_SCENES); Object.assign(SCENE_TITLE_MORE, SIGHT_SCENE_TITLES);      // the sights with a place of their own (sim/sightscenes.js)
/* weather lines, trivial finds and passing moments stay text (the user's "unless it's like finding gold") */
/* ------------------------------------------------------------------ the closings (iq-m5-064, the user's point 4: "every
   road event has a definite ending and fitting animation, a meaningful conclusion"). Each scene ends on what it came to:
   the bandits run, or one kneels and is bound; the toll keeper lifts the bar; the cart rolls on; the shrine is lit; the
   pedlar waves; the wounded are bandaged; the loot is picked up and the coins counted. By outcome, as the beats are; a
   fight's by how it went (held: the Company stood; fell: it went down). New actions for it: kneel, bind, give (hand
   over), lift, bandage, wave, salute, cheer, mourn, search (a body or a pack), light (a shrine), sit (by a fire); 'go'
   walks one to another; fx 'candle' (a light left burning), 'coins' (a purse counted out), 'ash'. A road event with
   nobody in it (an ash squall, fog, frost, the shadow, the view from the pass, a lame horse, herbs by the road, a bridge
   out) is a small scene too, so that nothing on the road is only a line in the feed. Then the HUD's closing card says
   what was gained or lost, who was hurt and what it means (view/hud.js sceneCard). */
const CLOSE = {
  ambush: {any: {held: [B('if', 'yield', B('go', 'hero', 'yield')), B('if', 'yield', B('act', 'hero', 'bind', 2.5)), B('if', 'yield', B('say', 'yield', 'Mercy! We only wanted the packs.')), B('act', 'other', 'search', 2.5), B('fx', 'coins', 'mid'), B('say', 'lead', 'Leave the bound one for the reeve. On we go.')],
    fell: [B('act', 'cleric', 'bandage', 3), B('say', 'other', 'They took the spare coin. Not the swords.')]}},
  wolves: {ok: {held: [B('act', 'all', 'sit', 3), B('say', 'other', 'I will take first watch.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'lead', 'Build up the fire. Nobody sleeps.')]},
    bad: {held: [B('act', 'cleric', 'bandage', 3), B('act', 'all', 'sit', 2), B('say', 'lead', 'Build up the fire. Nobody sleeps.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'lead', 'Up. We walk till dawn.')]}},
  bear: {ok: [B('act', 'hero', 'wave', 2), B('say', 'lead', 'Quietly now. Round her den.')], bad: {held: [B('act', 'cleric', 'bandage', 3), B('say', 'other', 'Claw marks. Deep ones. We were lucky.')], fell: [B('act', 'cleric', 'bandage', 4), B('say', 'lead', 'Up the bank, all of you. Slowly.')]}},
  highwayman: {any: [B('if', 'won', B('fx', 'coins', 'mid')), B('if', 'won', B('act', 'hero', 'search', 2)), B('if', 'won', B('say', 'other', 'He threw his purse down. An honest thief.')), B('if', 'lost', B('act', 'hero', 'give', 2)), B('if', 'lost', B('say', 'hero', 'Worth every coin, that lesson.')), B('act', 'hero', 'salute', 1.5)]},
  banditcamp: {ok: {held: [B('if', 'yield', B('go', 'hero', 'yield')), B('if', 'yield', B('act', 'hero', 'bind', 2.5)), B('act', 'other', 'search', 3), B('fx', 'coins', 'camp'), B('say', 'lead', 'Their loot goes to the road wardens. Most of it.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'lead', 'Too many. Back to the road.')]},
    bad: [B('act', 'all', 'kneel', 2), B('say', 'other', 'Not a twig snapped. Well done, all.')]},
  rivalblock: {0: [B('say', 'other', 'Next time they will not be smiling.')], 1: {held: [B('act', 'other', 'cheer', 2), B('say', 'lead', 'Leave them their pride. Barely.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'lead', 'Their guild will crow about this.')]}},
  deserters: {0: [B('act', 'npc0', 'kneel', 2), B('say', 'npc0', 'We will go home. We swear it.'), B('npc', 1, 'end'), B('npc', 2, 'end')],
    1: {held: [B('if', 'yield', B('go', 'hero', 'yield')), B('if', 'yield', B('act', 'hero', 'bind', 2)), B('if', 'yield', B('say', 'yield', 'We were soldiers once.')), B('say', 'lead', 'Then be soldiers again, and walk.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'other', 'Robbed by deserters. Do not tell the hall.')]}},
  wreck: {any: {held: [B('act', 'all', 'lift', 3), B('fx', 'dust', 'set'), B('say', 'npc0', 'She rolls! Off we go before they come back.'), B('npc', 0, 'end')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'You tried. That is more than most.')]}},
  shrine: {any: [B('act', 'cleric', 'light', 2), B('fx', 'candle', 'set'), B('say', 'lead', 'Leave it burning for the next ones.')]},
  pedlar: {ok: [B('act', 'hero', 'give', 1.5), B('fx', 'coins', 'mid'), B('act', 'npc0', 'wave', 2), B('say', 'npc0', 'Come back when the purse is heavier!')], bad: [B('act', 'hero', 'give', 1.5), B('fx', 'coins', 'mid'), B('act', 'npc0', 'wave', 2), B('say', 'other', 'Robbed in broad daylight, and smiling about it.')]},
  jointsledge: {sledge: {held: [B('act', 'npc0', 'give', 2), B('fx', 'coins', 'mid'), B('act', 'all', 'cheer', 2), B('say', 'lead', 'Good running, all of you. Sledges on.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'They took two of the dogs. Not you, at least.')]}},
  jointfirebreak: {line: {held: [B('fx', 'fire', 'set'), B('act', 'npc1', 'cheer', 2), B('say', 'npc0', 'Look at it go. The grey\'s burning back.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'They got through. We\'ll cut it again.')]}},
  jointcaravan: {caravan: {held: [B('act', 'npc0', 'give', 2), B('fx', 'coins', 'mid'), B('act', 'all', 'cheer', 2), B('say', 'lead', 'Good riding, all of you. Wagons on.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'Some of the wagons are gone. Not your lives, at least.')]}},
  waylay: {ambush: {held: [B('act', 'other', 'search', 2.5), B('fx', 'coins', 'mid'), B('act', 'all', 'cheer', 2), B('say', 'lead', 'Their purses, and the road is ours.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'lead', 'They will boast about this for a year.')]}},
  poachers: {hand: [B('act', 'cleric', 'mourn', 3), B('say', 'other', 'We could have done something.')], shelter: [B('act', 'npc1', 'wave', 2), B('act', 'hero', 'salute', 1.5), B('say', 'npc1', 'Bless you, all of you.')],
    fight: {held: [B('act', 'other', 'cheer', 1.5), B('say', 'lead', 'The lord will hear of this. Let him.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'lead', 'Up. The family got away, at least.')]}},
  lost: {any: [B('act', 'hero', 'wave', 2), B('say', 'npc0', 'Thank you! I would have walked all night.')]},
  rivals: {any: [B('act', 'lead', 'salute', 1.5), B('act', 'npc0', 'salute', 1.5), B('say', 'other', 'Polite, for once.')]},
  master: {any: [B('act', 'all', 'sit', 3), B('fx', 'candle', 'camp'), B('say', 'npc0', 'Your forge, then. I will think on it.')]},
  book: {any: [B('act', 'hero', 'sit', 2.5), B('say', 'other', 'Read us a page tonight.')]},
  shelter: {any: [B('act', 'all', 'sit', 3), B('say', 'npc0', 'The rain has eased. Go safely.'), B('act', 'npc0', 'wave', 2)]},
  mud: {ok: [B('act', 'npc0', 'wave', 2), B('say', 'npc0', 'A drink on me in town, all of you!'), B('npc', 0, 'end')], bad: [B('act', 'all', 'lift', 3), B('fx', 'dust', 'set'), B('say', 'npc0', 'Light as a feather now. Thank you.'), B('npc', 0, 'end')]},
  wisps: {ok: [B('say', 'lead', 'Single file. Feel for the stones.'), B('act', 'other', 'salute', 1.5)], bad: [B('walk', 'mid'), B('act', 'cleric', 'bandage', 2), B('say', 'other', 'Found the causeway. Wet to the knees.')]},
  rockfall: {ok: [B('act', 'other', 'cheer', 1.5), B('say', 'hero', 'Not a scratch. On we go.')], bad: [B('act', 'cleric', 'bandage', 3), B('say', 'lead', 'Cuts and bruises. Nothing broken.')]},
  toll: {free: [B('act', 'npc1', 'lift', 2.5), B('fx', 'dust', 'set'), B('say', 'npc1', 'Go on, go on through.')],
    bargain: [B('act', 'lead', 'give', 2), B('fx', 'coins', 'mid'), B('act', 'npc1', 'lift', 2.5), B('say', 'other', 'One silver, well spent.')],
    deal: [B('act', 'npc2', 'give', 2), B('act', 'npc1', 'lift', 2.5), B('say', 'hero', 'Writ in hand. Through we go.')],
    pay: [B('act', 'lead', 'give', 2), B('fx', 'coins', 'mid'), B('act', 'npc1', 'lift', 2.5), B('say', 'other', 'Highway robbery, with a uniform.')],
    fight: {held: [B('if', 'yield', B('go', 'hero', 'yield')), B('if', 'yield', B('act', 'hero', 'bind', 2.5)), B('act', 'other', 'lift', 2.5), B('say', 'lead', 'The chain stays down, for everyone.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'other', 'We pay next time, then.'), B('say', 'lead', 'Back the way we came. We go round.')]},
    refused: {held: [B('if', 'yield', B('go', 'hero', 'yield')), B('if', 'yield', B('act', 'hero', 'bind', 2.5)), B('act', 'other', 'lift', 2.5), B('say', 'lead', 'Bar up. Nobody pays here today.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'other', 'Should have paid the half.'), B('say', 'lead', 'Back the way we came. We go round.')]},
    greed: {held: [B('if', 'yield', B('go', 'hero', 'yield')), B('if', 'yield', B('act', 'hero', 'bind', 2.5)), B('act', 'lead', 'search', 2), B('fx', 'coins', 'set'), B('act', 'other', 'lift', 2.5), B('say', 'lead', 'Our toll, back where it belongs.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'other', 'They took the lot.'), B('say', 'lead', 'Back the way we came. We go round.')]},
    round: [B('act', 'npc1', 'salute', 2), B('say', 'other', 'The long way, then. At least it is free.')]},
  escort: {0: [B('act', 'npc0', 'give', 2), B('fx', 'coins', 'end'), B('act', 'npc0', 'wave', 2)], 1: {held: [B('act', 'other', 'search', 2), B('act', 'npc0', 'give', 2), B('fx', 'coins', 'mid'), B('act', 'npc0', 'cheer', 2)], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'The wagons are safe. That is what matters.')]}},
  pilgrims: {any: [B('act', 'all', 'kneel', 2), B('act', 'npc0', 'wave', 2), B('say', 'npc0', 'Light keep your road.')]},
  hurtknight: {0: [B('go', 'cleric', 'npc0'), B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'I can stand. Help me to my horse.'), B('npc', 0, 'end')],
    1: {held: [B('go', 'cleric', 'npc0'), B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'I can stand. Help me to my horse.'), B('npc', 0, 'end')], fell: [B('go', 'cleric', 'npc0'), B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'Alive, all of us. That is something.')]}},
  chapel: {ok: [B('act', 'hero', 'search', 2), B('fx', 'coins', 'set'), B('act', 'cleric', 'light', 2), B('fx', 'candle', 'set')], bad: [B('act', 'cleric', 'light', 2), B('fx', 'candle', 'set'), B('say', 'other', 'Nothing but dust. And now a light.')]},
  hanged: {ok: [B('act', 'all', 'mourn', 3), B('say', 'cleric', 'Rest now.')], bad: [B('act', 'all', 'mourn', 2), B('say', 'lead', 'Faster. Nobody look back.')]},
  wedding: {any: [B('act', 'all', 'cheer', 2.5), B('act', 'npc0', 'wave', 2), B('say', 'npc4', 'Come back for the christening!')]},
  ford: {ok: [B('act', 'all', 'cheer', 1.5), B('say', 'hero', 'Rope off. Everyone over.'), B('act', 'cleric', 'kneel', 2), B('say', 'cleric', FORD_SAY.cross), B('walk', 'end')], bad: [B('act', 'other', 'search', 2.5), B('say', 'other', 'Dried out by supper, maybe.'), B('walk', 'end')]},
  waystone: {any: [B('act', 'hero', 'search', 2), B('say', 'lead', 'We follow the marks, then.')]},
  rivalcamp: {any: [B('act', 'all', 'sit', 3), B('act', 'hero', 'give', 2), B('act', 'npc1', 'give', 2), B('say', 'npc1', 'Safe roads, friends.')]},
  players: {any: [B('act', 'all', 'cheer', 2.5), B('act', 'lead', 'give', 1.5), B('fx', 'coins', 'mid'), B('act', 'npc0', 'salute', 2)]},
  courier: {any: [B('act', 'npc0', 'salute', 2), B('npc', 0, 'end')]},
  battlefield: {any: [B('act', 'all', 'mourn', 3), B('say', 'other', 'We take nothing. Let them lie.')]},
  defiled: {any: [B('act', 'cleric', 'light', 2), B('fx', 'candle', 'set'), B('act', 'all', 'kneel', 2)]},
  hunter: {any: [B('act', 'all', 'sit', 3), B('act', 'npc0', 'wave', 2)]},
  seer: {0: [B('act', 'hero', 'give', 1.5), B('fx', 'coins', 'set'), B('act', 'npc0', 'wave', 2)], 1: [B('act', 'hero', 'give', 1.5), B('fx', 'coins', 'set'), B('act', 'other', 'cheer', 1.5)]},
  dog: {any: [B('act', 'hero', 'kneel', 2), B('act', 'other', 'cheer', 1.5)]},
  again: {any: [B('act', 'hero', 'wave', 1)]},
  oldsoldier: {any: [B('act', 'hero', 'salute', 2), B('act', 'npc0', 'salute', 2), B('say', 'npc0', 'Mind the left flank. Always the left.')]},
  ferryman: {0: [B('act', 'lead', 'give', 1.5), B('fx', 'coins', 'land'), B('act', 'npc0', 'wave', 2)], 1: [B('act', 'lead', 'give', 2), B('fx', 'coins', 'land'), B('say', 'npc0', 'Pleasure doing business.')]}};
for (const [id, c] of Object.entries(CLOSE)) if (SCENES[id]) SCENES[id].close = c;
// the foes who kneel when the fight turns, instead of running (a bandit, a deserter, a toll man)
for (const id of ['toll', 'rivalblock']) SCENES[id].bars = 1;      // (stood where the land closes the road in, sim/narrows.js)
for (const id of ['ambush', 'banditcamp', 'deserters', 'toll']) SCENES[id].yields = 1;
// the story's road steps: the Company gathers itself and goes on
for (const id of Object.keys(SCENES)) if (id.startsWith('arc:') && !SCENES[id].close) SCENES[id].close = {any: [B('act', 'lead', 'wave', 1.5), B('say', 'other', 'On, then. The tale goes on.')]};
// the road events that were only a line in the feed, as small scenes of their own
Object.assign(SCENES, {
  bridge: {map: 'bridge', beats: {any: [B('walk', 'mid'), B('say', 'hero', 'Bridge is out. Long way round.'), B('act', 'all', 'search', 2), B('fx', 'dust', 'mid'), B('say', 'lead', 'Upstream, then. There is a ford.'), B('walk', 'north'), B('walk', 'end')]}},
  // the washed-out bridge a week on (iq-m5-216, sim/roadcross.js): the Company back that way while the carpenters are at
  // it (the long way round again), then once more when it stands again in new timber (straight over it)
  bridgemend: {map: 'bridgemend', npcs: () => [{look: 'tf_smith', at: 'work', name: 'Carpenter'}, {look: 'tf_porter', at: 'work2', name: 'Carpenter'}],
    beats: {any: [B('walk', 'mid'), B('say', 'npc0', MEND_SAY.carpenter), B('say', 'hero', MEND_SAY.hero), B('act', 'npc0', 'pry', 2.5), B('say', 'lead', MEND_SAY.lead), B('walk', 'north'), B('walk', 'end')]}},
  newbridge: {map: 'newbridge', beats: {any: [B('walk', 'mid'), B('say', 'hero', MEND_SAY.see), B('say', 'other', MEND_SAY.recall), B('walk', 'deck'), B('say', 'lead', MEND_SAY.praise), B('say', 'other', MEND_SAY.over), B('walk', 'end')]}},
  ashsquall: {map: 'road', beats: {any: [B('walk', 'mid'), B('fx', 'ash', 'mid'), B('say', 'hero', 'Cover your faces!'), B('act', 'all', 'kneel', 3), B('fx', 'ash', 'mid'), B('say', 'other', 'It is in my teeth. All of it.'), B('act', 'all', 'search', 1.5)]}},
  shoe: {map: 'road', npcs: () => [{look: 'horse', at: 'mid'}, {look: 'tf_smith', at: 'set', name: 'Smith'}],
    beats: {any: [B('walk', 'mid'), B('say', 'hero', 'Lame. We walk the rest.'), B('act', 'hero', 'kneel', 2), B('walk', 'set'), B('say', 'npc1', 'Hold her still. This will not take long.'), B('act', 'npc1', 'smash', 3), B('act', 'hero', 'give', 1.5), B('fx', 'coins', 'set'), B('say', 'npc1', 'Good as new.')]}},
  herbs: {map: 'woods', beats: {any: [B('walk', 'mid'), B('say', 'hero', 'Hold. Bloodwort.'), B('act', 'hero', 'search', 3), B('act', 'cleric', 'search', 2), B('fx', 'heal', 'mid'), B('say', 'cleric', 'Into the pot tonight. Draughts by morning.')]}},
  fog: {map: 'fen', beats: {ok: [B('walk', 'mid'), B('say', 'hero', 'Stay on the road. Stay together.'), B('act', 'hero', 'search', 2), B('say', 'hero', 'Ruts. The road bends here. This way.'), B('walk', 'end')],
    bad: [B('walk', 'mid'), B('say', 'hero', 'Stay on the road. Stay together.'), B('walk', 'south'), B('say', 'other', 'This is a drovers\' track.'), B('say', 'lead', 'Back. We have lost an hour.'), B('walk', 'mid')]}},
  frost: {map: 'pass', beats: {any: [B('walk', 'mid'), B('say', 'other', 'My fingers... I cannot feel them.'), B('act', 'all', 'sit', 3), B('fx', 'candle', 'mid'), B('act', 'cleric', 'bandage', 2), B('say', 'lead', 'Up. Keep moving or we freeze.')]}},
  shadow: {map: 'road', beats: {any: [B('walk', 'mid'), B('act', 'all', 'kneel', 2), B('say', 'other', 'What... was that?'), B('wait', 2), B('say', 'lead', 'Nobody speaks of it. Walk on.')]}},
  pass: {map: 'pass', beats: {any: [B('walk', 'mid'), B('say', 'hero', 'The view from up here...'), B('act', 'all', 'sit', 3), B('act', 'other', 'cheer', 1.5), B('walk', 'end')]}}});
// (their last beats are their closing: how the squall passes, the horse shod, the long way round taken)
for (const id of ['bridge', 'bridgemend', 'newbridge', 'ashsquall', 'shoe', 'herbs', 'fog', 'frost', 'shadow', 'pass']){ const S = SCENES[id]; S.close = {}; for (const [k, bs] of Object.entries(S.beats)){ S.close[k] = bs.slice(-2); S.beats[k] = bs.slice(0, -2); } }
Object.assign(SCENE_TITLE_MORE, {bridgemend: 'MENDING THE BRIDGE', newbridge: 'THE BRIDGE MENDED', bridge: 'A BRIDGE WASHED OUT', ashsquall: 'AN ASH SQUALL', shoe: 'A THROWN SHOE', herbs: 'BLOODWORT BY THE ROAD', fog: 'FOG ON THE ROAD', frost: 'A KILLING FROST', shadow: 'A SHADOW OVER THE VALLEY', pass: 'THE TOP OF THE PASS'});
/* the water's own scenes (iq-m5-256, sim/events.js WATER): on a riverboat's deck, a ship's or the quay as the Company
   boards (sim/deckmap.js); the map follows where the event fell (sim/events.js stageScenes), these are each one's usual */
const MASTER = n => ({look: 'tf_sailor', at: 'stern', name: n || 'Master'});
Object.assign(SCENES, {
  pirates: {map: 'riverdeck', foes: c => c.branch === 0 ? [{kind: 'pirate', n: 3 + (c.grade >= 4 ? 1 : 0) + (c.grade >= 7 ? 1 : 0)}] : [], npcs: () => [MASTER()],
    beats: {0: [B('walk', 'mid'), B('say', 'other', 'Boats in the reeds! Steel out!'), B('say', 'lead', 'Hold the rail. Nobody comes aboard.'), B('fight', {flee: .4})],
      1: [B('walk', 'mid'), B('say', 'other', 'Boats in the reeds.'), B('say', 'lead', 'Let them see the steel.'), B('act', 'all', 'cheer', 1.5), B('say', 'npc0', 'They are turning off. Good.')]},
    close: {0: {held: [B('act', 'other', 'cheer', 1.5), B('say', 'npc0', 'No fare from you lot. Not today.')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'They took the strongbox. Not your fault.')]},
      1: [B('act', 'all', 'sit', 2), B('say', 'other', 'Not even a scratch.')]}},
  overboard: {map: 'riverdeck', npcs: () => [MASTER(), {look: 'tf_porter', at: 'bow', name: 'Deckhand'}],
    beats: {ok: [B('walk', 'mid'), B('fx', 'splash', 'rail'), B('say', 'npc0', 'Man overboard!'), B('walk', 'rail'), B('act', 'hero', 'lift', 3), B('npc', 1, 'rail'), B('say', 'npc1', 'I thought I was gone.')],
      bad: [B('walk', 'mid'), B('fx', 'splash', 'rail'), B('say', 'npc0', 'Man overboard!'), B('walk', 'rail'), B('fx', 'splash', 'rail'), B('say', 'lead', 'Bring her about!'), B('wait', 2), B('act', 'hero', 'lift', 3), B('npc', 1, 'rail'), B('say', 'npc1', 'Cold... so cold.')]},
    close: {ok: [B('act', 'all', 'cheer', 1.5), B('say', 'npc0', 'A drink for whoever threw that line.')], bad: [B('act', 'all', 'sit', 3), B('say', 'other', 'Dry clothes. Now. By the stove.')]}},
  fogbank: {map: 'riverdeck', npcs: () => [MASTER()],
    beats: {ok: [B('walk', 'bow'), B('say', 'other', 'I cannot see the bank.'), B('act', 'hero', 'search', 3), B('say', 'hero', 'Hear that? Water on stones. Bear left.'), B('say', 'npc0', 'Left it is.')],
      bad: [B('walk', 'mid'), B('say', 'other', 'I cannot see the bank.'), B('say', 'npc0', 'We tie up. Nobody moves till it lifts.'), B('act', 'all', 'sit', 4)]},
    close: {ok: [B('act', 'npc0', 'wave', 1.5), B('say', 'other', 'Where did you learn that?')], bad: [B('wait', 2), B('say', 'npc0', 'Lifting. Cast off!')]}},
  passenger: {map: 'riverdeck', npcs: c => [MASTER(), c.branch === 1 ? {look: 'tf_merchant', at: 'set', name: 'Apothecary'} : {look: 'tf_elder', at: 'set', name: 'Passenger'}],
    beats: {0: [B('walk', 'set'), B('say', 'npc1', 'Long way to go yet. Sit, tell us yours.'), B('act', 'all', 'sit', 3), B('say', 'npc1', 'There is a place up there the old folk will not go near.'), B('say', 'hero', 'Tell us more.')],
      1: [B('walk', 'set'), B('say', 'npc1', 'News from the road? I pay in draughts.'), B('say', 'lead', 'Done. Where to begin...'), B('act', 'lead', 'sit', 3)]},
    close: {0: [B('act', 'npc1', 'wave', 2), B('say', 'other', 'Worth the fare, that.')], 1: [B('act', 'npc1', 'give', 2), B('act', 'lead', 'rummage', 1.5), B('say', 'other', 'Two draughts for a bit of gossip.')]}},
  fishing: {map: 'riverdeck', npcs: () => [MASTER()],
    beats: {ok: [B('walk', 'rail'), B('say', 'hero', 'Lend me a line?'), B('act', 'hero', 'sit', 4), B('say', 'hero', 'Something is biting!'), B('act', 'hero', 'lift', 2), B('fx', 'splash', 'rail')],
      bad: [B('walk', 'rail'), B('say', 'hero', 'Lend me a line?'), B('act', 'hero', 'sit', 5), B('act', 'hero', 'lift', 2), B('say', 'other', 'Is that... a boot?')]},
    close: {ok: [B('act', 'all', 'cheer', 1.5), B('say', 'npc0', 'Into the pan with it.')], bad: [B('act', 'other', 'cheer', 1.2), B('say', 'hero', 'A good boot, mind.')]}},
  squall: {map: 'shipdeck', npcs: () => [MASTER('Captain')],
    beats: {ok: [B('walk', 'mid'), B('say', 'hero', 'Squall coming! Lash it down!'), B('act', 'all', 'lift', 3), B('fx', 'splash', 'north'), B('say', 'npc0', 'Well called. Hold on!')],
      bad: [B('walk', 'mid'), B('fx', 'splash', 'north'), B('say', 'lead', 'Squall! Hold on to something!'), B('act', 'all', 'kneel', 3), B('fx', 'splash', 'south'), B('say', 'other', 'The barrel! Mind the barrel!')]},
    close: {ok: [B('wait', 2), B('say', 'other', 'Wet to the bone. Is that all?')], bad: [B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'Bruises. Nobody over the side. We were lucky.')]}},
  stowaway: {map: 'shipdeck', npcs: c => [MASTER('Captain'), {look: c.branch === 1 ? 'tf_man_d' : 'tf_child_a', at: 'bow', name: 'Stowaway'}],
    beats: {0: [B('walk', 'mid'), B('say', 'other', 'There is someone in the hold.'), B('npc', 1, 'set'), B('say', 'npc0', 'Irons for him!'), B('say', 'lead', 'His passage is paid. By us.'), B('act', 'lead', 'give', 2)],
      1: [B('walk', 'mid'), B('say', 'other', 'There is someone in the hold.'), B('npc', 1, 'set'), B('say', 'hero', 'That purse is not yours.'), B('act', 'hero', 'bind', 2.5)]},
    close: {0: [B('act', 'npc1', 'wave', 2), B('say', 'npc1', 'I will not forget this.')], 1: [B('act', 'npc0', 'give', 2), B('fx', 'coins', 'mid'), B('say', 'npc0', 'For your honesty.')]}},
  seabeast: {map: 'shipdeck', foes: c => c.branch === 1 ? [{kind: 'seabeast', n: 1}] : [], npcs: () => [MASTER('Captain')],
    beats: {0: [B('walk', 'north'), B('say', 'other', 'What is that, in the water?'), B('fx', 'splash', 'north'), B('act', 'all', 'search', 2), B('say', 'npc0', 'Do not look it in the eye.'), B('wait', 2), B('fx', 'splash', 'north')],
      1: [B('walk', 'mid'), B('say', 'other', 'What is that, in the water?'), B('fx', 'splash', 'north'), B('say', 'lead', 'It is coming aboard! Steel!'), B('fight', {flee: .5})]},
    close: {0: [B('say', 'other', 'Did you see the size of it?'), B('say', 'lead', 'Nobody will believe us.')],
      1: {held: [B('act', 'other', 'cheer', 1.5), B('say', 'npc0', 'Back to the deep with you!')], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'npc0', 'Gone. Get them below.')]}}},
  harbourtoll: {map: 'quay', branches: ['free', 'bargain', 'deal', 'pay', 'fight', 'refused', 'greed'], yields: 1,
    foes: c => ['fight', 'refused', 'greed'].includes(c.branch) ? [{kind: 'customs', n: 3, at: 'set'}] : [],
    npcs: c => ['fight', 'refused', 'greed'].includes(c.branch) ? [{look: 'tf_noble_m', at: 'north', name: 'Harbour master'}] : [{look: 'tf_guard', at: 'set', name: 'Customs man'}, {look: 'tf_guard_b', at: 'set', name: 'Customs man'}, {look: 'tf_noble_m', at: 'north', name: 'Harbour master'}],
    beats: {free: [B('walk', 'mid'), B('say', 'npc0', 'Customs. What is in the packs?'), B('say', 'hero', 'Guild business. For the crown, as it happens.'), B('say', 'npc2', 'The «G»? Let them aboard.'), B('walk', 'end')],
      bargain: [B('walk', 'mid'), B('say', 'npc0', 'Customs. A silver a pack.'), B('say', 'hero', 'Half that, and we say nothing of your table.'), B('say', 'npc0', 'Half, then. Move along.'), B('act', 'lead', 'give', 2), B('walk', 'end')],
      deal: [B('walk', 'mid'), B('say', 'npc0', 'Customs. A silver a pack.'), B('say', 'npc2', 'Wait. You are the guild my house speaks of.'), B('say', 'npc2', 'Carry this letter on. No duty, and coin for it.'), B('act', 'hero', 'rummage', 2), B('walk', 'end')],
      pay: [B('walk', 'mid'), B('say', 'npc0', 'Customs. A silver a pack.'), B('say', 'hero', 'A duty on our own gear?'), B('say', 'npc0', 'Pay or stay ashore.'), B('act', 'lead', 'give', 2), B('walk', 'end')],
      fight: [B('walk', 'mid'), B('say', 'foe0', 'Customs. A silver a pack.'), B('say', 'hero', 'No. Not a bribe with a stamp on it.'), B('fight', {fists: true, flee: .5})],
      refused: [B('walk', 'mid'), B('say', 'foe0', 'Customs. A silver a pack.'), B('say', 'hero', 'Half, or nothing.'), B('say', 'foe1', 'Take the packs, lads!'), B('fight', {fists: true, flee: .5})],
      greed: [B('walk', 'mid'), B('say', 'foe0', 'Customs. A silver a pack.'), B('act', 'lead', 'give', 2), B('say', 'foe1', 'That purse looks heavy. The lot.'), B('say', 'hero', 'You will not.'), B('fight', {fists: true, flee: .5})]},
    close: {free: [B('act', 'npc2', 'wave', 2), B('act', 'npc0', 'lift', 1.2), B('say', 'other', 'Aboard, then. Mind the gangway.')], bargain: [B('fx', 'coins', 'set'), B('act', 'npc0', 'lift', 1.2), B('say', 'other', 'Half a robbery is still a robbery.')], deal: [B('act', 'npc2', 'give', 2), B('act', 'npc0', 'lift', 1.2), B('say', 'hero', 'Letter in hand. Aboard.')],
      pay: [B('fx', 'coins', 'set'), B('act', 'npc0', 'lift', 1.2), B('say', 'other', 'Robbery, with a stamp.')],
      fight: {held: [B('if', 'yield', B('go', 'hero', 'yield')), B('if', 'yield', B('act', 'hero', 'bind', 2.5)), B('say', 'lead', 'Aboard. Before the watch comes.'), B('act', 'other', 'lift', 1.2)], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'lead', 'Aboard, at least. What is left of us.'), B('act', 'other', 'lift', 1.2)]},
      refused: {held: [B('if', 'yield', B('go', 'hero', 'yield')), B('if', 'yield', B('act', 'hero', 'bind', 2.5)), B('say', 'lead', 'They started it. Aboard.'), B('act', 'other', 'lift', 1.2)], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'other', 'Should have paid the half.'), B('act', 'other', 'lift', 1.2)]},
      greed: {held: [B('if', 'yield', B('go', 'hero', 'yield')), B('act', 'lead', 'search', 2), B('fx', 'coins', 'set'), B('say', 'lead', 'Our duty, back where it belongs.'), B('act', 'other', 'lift', 1.2)], fell: [B('act', 'cleric', 'bandage', 3), B('say', 'other', 'They took the lot.'), B('act', 'other', 'lift', 1.2)]}}},
  stranded: {map: 'quay', npcs: c => [c.branch === 1 ? {look: 'tf_guard_b', at: 'mid', name: 'Rider'} : {look: 'tf_woman_b', at: 'mid', name: 'Traveller'}],
    beats: {0: [B('walk', 'mid'), B('say', 'npc0', 'Please, is there room aboard?'), B('say', 'lead', 'We have room. Come on.'), B('act', 'lead', 'give', 2), B('npc', 0, 'end'), B('walk', 'end')],
      1: [B('walk', 'mid'), B('say', 'npc0', 'Please, is there room aboard? My house will pay.'), B('say', 'lead', 'Room for one more. Come aboard.'), B('npc', 0, 'end'), B('walk', 'end')]},
    close: {0: [B('act', 'npc0', 'wave', 2), B('say', 'npc0', 'Bless you, all of you.')], 1: [B('act', 'npc0', 'salute', 2), B('say', 'npc0', 'My house will hear of this.')]}}});
Object.assign(SCENE_TITLE_MORE, {pirates: 'RIVER PIRATES', overboard: 'MAN OVERBOARD', fogbank: 'FOG ON THE RIVER', passenger: 'A FELLOW PASSENGER', fishing: 'FISHING OVER THE RAIL', squall: 'A SQUALL AT SEA',
  stowaway: 'A STOWAWAY', seabeast: 'SOMETHING IN THE WATER', harbourtoll: 'CUSTOMS ON THE QUAY', stranded: 'STRANDED ON THE QUAY'});
export const WATER_SCENES = ['pirates', 'overboard', 'fogbank', 'passenger', 'fishing', 'squall', 'stowaway', 'seabeast', 'harbourtoll', 'stranded'];
/* the closing card's meaning line: what a scene's end means for the Company, by how it went (view/hud.js) */
export const SCENE_MEANS = {good: 'A good turn on the road: the Company walks on in better heart.', water: {good: 'A good turn on the water: the Company sails on in better heart.', bad: 'A setback, nothing worse: the boat goes on.', none: 'A moment on the water, and the boat goes on.', lost: 'Beaten, but nobody lost and nothing over the side for good: they mend aboard and at the next stop.'}, bad: 'A setback, nothing worse: the Company presses on.', none: 'A moment on the road, and the Company walks on.',
  lost: 'Beaten and robbed, but nobody lost: they limp on to the next stop, and mend there.', detour: h => `The way round costs about ${h} hour${h === 1 ? '' : 's'}.`};
export const TEXT_ONLY = new Set();      // (every road event is a scene now: iq-m5-064)
export const sceneSpec = id => SCENES[id] || null;
/* the title shown over a scene */
export const SCENE_TITLE = {ambush: 'AMBUSH ON THE ROAD', wolves: 'WOLVES IN THE NIGHT', bear: 'A SHE-BEAR', highwayman: 'THE HIGHWAYMAN', banditcamp: 'BANDITS\' FIRES', rivalblock: 'THE ROAD BLOCKED',
  deserters: 'DESERTERS', wreck: 'LOOTERS AT A WRECK', shrine: 'A WAYSIDE SHRINE', pedlar: 'A PEDLAR', lost: 'A LOST TRAVELLER', rivals: 'ANOTHER GUILD', master: 'A CRAFTSMAN\'S FIRE', book: 'THE HERMIT',
  shelter: 'SHELTER FROM THE RAIN', mud: 'A WAGON IN THE MUD', wisps: 'LIGHTS ON THE FEN', rockfall: 'ROCKFALL', toll: 'A TOLL CHAIN', escort: 'MERCHANT WAGONS', pilgrims: 'PILGRIMS',
  hurtknight: 'A WOUNDED KNIGHT', chapel: 'A ROOFLESS CHAPEL', hanged: 'THE GALLOWS CROSSROADS', wedding: 'A VILLAGE WEDDING', ford: 'THE FORD', waystone: 'CULT MARKS', rivalcamp: 'A SHARED FIRE',
  players: 'TRAVELLING PLAYERS', courier: 'A COURIER', battlefield: 'AN OLD BATTLEFIELD', defiled: 'A DEFILED SHRINE', hunter: 'A HUNTER\'S FIRE', seer: 'THE BLIND SEER', dog: 'A STRAY DOG',
  again: 'MET AGAIN', oldsoldier: 'AN OLD SOLDIER', ferryman: 'THE FERRYMAN', poachers: 'THE POACHERS', waylay: 'AN AMBUSH LAID', jointcaravan: 'A CARAVAN, TWO GUILDS', jointsledge: 'A SLEDGE TRAIN, TWO GUILDS', jointfirebreak: 'THE FIREBREAK, TWO GUILDS'};
export const sceneTitle = id => id.startsWith('arc:') ? 'ON THE STORY\'S TRAIL' : SCENE_TITLE[id] || SCENE_TITLE_MORE[id] || 'ON THE ROAD';
/* the places' own scenes, which the Company watches in a town rather than on the road */
export const PLACE_SCENES = ['seam', 'longhunt', 'lists', 'legend', 'gamesfinal', 'gullrock', 'beasthunt', 'giantboss', 'tourney', 'tourneybeast', 'joust', 'tourneybutts', 'tourneymelee'];      /* (a great beast's hunt at its village, a giant beyond a dungeon's lair: watched from the town or the camp, iq-m5-277) */
