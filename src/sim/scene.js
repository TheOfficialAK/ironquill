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
import { T } from './dungeon.js';
import { rng, hashSeed } from './rng.js';
import { isSolid, lightSpec, lightOf, faced } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';
import { sceneFlora } from '../world/rules.js';

export const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};
export const SW = 46, SH = 32;      // big enough that the edge of the world is seldom on screen
/* what blocks, the 3D things' footprints (turned with their variant) and what is low enough to be painted into the
   ground all come from the World Builder engine's catalogue (src/world/catalogue.js); everything is placed through
   its placer (src/world/place.js) */
/* the country's trees and undergrowth (tools/art/flora.py), by kind of land: the World Builder engine's one nature
   table (src/world/rules.js NATURE), drawn here as sprites */
/* ------------------------------------------------------------------ the area */
/* map: road | woods | camp | ford | bridge | shrine | crossroads | ruin | pass | fen | farm | battle | barn | base (a forward camp)
   land: {terrain, region}; night: a fire is lit at a camp */
export function buildArea(seed, map, land){
  const W = SW, H = SH, r = rng(hashSeed('area', seed, map));
  const tiles = new Uint8Array(W*H).fill(T.FLOOR), fk = new Uint8Array(W*H), wk = new Uint8Array(W*H).fill(2), sky = new Uint8Array(W*H).fill(1), block = new Uint8Array(W*H), used = new Uint8Array(W*H);
  const props = [], decals = [], objs = [], at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x;
  const terrain = (land && land.terrain) || 'farm', region = (land && land.region) || 'vellmarch';
  const snowy = region === 'frostspine' || terrain === 'peaks', ashy = region === 'cinder' || terrain === 'ash', fen = region === 'gloamfen' || terrain === 'marsh' || map === 'fen';
  const ground = snowy || ashy ? SFK.sand : SFK.grass; fk.fill(ground);
  // the road: two cells wide, wandering a little, from the left edge (where the Company comes in) to the right
  const s0 = r.range(0, 6), mid = Math.floor(W/2), ry = x => Math.round(H/2 - 1 + Math.sin(x*.21 + s0)*1.3 + (map === 'crossroads' && x > mid ? 0 : 0));
  const road = new Uint8Array(W*H);
  for (let x = 0; x < W; x++){ const y = ry(x); for (const yy of [y, y + 1]){ const i = at(x, yy); if (i >= 0){ road[i] = 1; fk[i] = map === 'pass' || snowy ? SFK.sand : SFK.sand; } } }
  if (map === 'crossroads') for (let y = 0; y < H; y++) for (const xx of [mid, mid + 1]){ const i = at(xx, y); road[i] = 1; fk[i] = SFK.sand; }
  const onRoad = (x, y) => { const i = at(x, y); return i >= 0 && road[i]; };
  const roadD = (x, y) => { let d = 99; for (let k = -4; k <= 4; k++){ const xx = x + k; if (xx < 0 || xx >= W) continue; const yy = ry(xx); d = Math.min(d, Math.hypot(k, Math.max(0, yy - y, y - yy - 1))); }
    if (map === 'crossroads') d = Math.min(d, Math.max(0, mid - x, x - mid - 1)); return d; };
  const PL = placer({W, H, tiles, used, block, props, objs, road, view: 'scene'});
  const put = (type, x, y, o) => PL.put(type, x, y, 0, o);
  const obj = (type, x, y, v, o) => PL.put(type, x, y, v, o);
  const decal = (type, x, y) => decals.push({c: x, r: y, type});
  const water = (x, y) => { const i = at(x, y); if (i < 0 || road[i]) return; tiles[i] = T.WATER; used[i] = 1; };
  const wall = (x, y) => { const i = at(x, y); if (i < 0 || road[i]) return; tiles[i] = T.VOID; used[i] = 1; wk[i] = 2; };
  const spots = {}, ford = [];          // ford: the road's cells in the stream (shallow water over stones, drawn by view/ground.js)
  // the set piece, beside the road at the middle
  const sideY = (x, k) => ry(x) + (k < 0 ? k : k + 1);           // k cells off the road: negative above (north), positive below
  if (map === 'ford' || map === 'bridge'){
    // a stream across the road: the road fords it on stepping stones, or crosses on planks
    for (let y = 0; y < H; y++){ const xc = mid + Math.round(Math.sin(y*.5 + s0)*.8); for (const xx of [xc - 1, xc, xc + 1]){ const i = at(xx, y); if (i < 0) continue;
      if (road[i]){ if (map === 'bridge') fk[i] = SFK.plank; else ford.push(i); } else water(xx, y); } }
    for (let k = 0; k < 8; k++){ const y = r.int(0, H - 1), xx = mid + r.int(-3, 3); if (!onRoad(xx, y) && tiles[at(xx, y)] === T.FLOOR) put('f_reeds', xx, y); }
    spots.set = [mid + .5, ry(mid) + 1];
  }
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
  if (map === 'base'){ const cy = sideY(mid, 3), cx = mid;
    for (let y = cy - 2; y <= cy + 4; y++) for (let x = cx - 8; x <= cx + 8; x++){ const i = at(x, y); if (i >= 0 && !road[i]){ used[i] = 0; if (Math.abs(x - cx) + Math.abs(y - cy - 1)*1.6 < 7) fk[i] = SFK.sand; } }
    const clear = (x, w) => Math.max(cy - 2, ...Array.from({length: w + 2}, (_, k) => ry(x - 1 + k) + 2));      // the road wanders: the back row keeps a cell off it
    obj('tent', cx - 6, clear(cx - 6, 2), 0); obj('tent', cx + 4, clear(cx + 4, 2), 1); obj('bannerpole', cx - 2, clear(cx - 2, 1), 0); obj('hitchrail', cx + 1, clear(cx + 1, 2), 0);
    put('campfire', cx, cy + 1, {light: 1}); for (const [dx, dy] of [[-2, 0], [2, 0], [-2, 2], [2, 2]]) put('f_bedroll', cx + dx, cy + 1 + dy);
    obj('wagon', cx - 7, cy + 3, 0); obj('barrelstack', cx - 4, cy + 4, 0); put('f_sacks', cx - 5, cy + 2); obj('strongbox', cx - 3, cy + 3, 0);
    obj('anvil', cx + 5, cy + 2, 0); obj('grindstone', cx + 6, cy + 4, 0); obj('firewood', cx + 3, cy + 4, 0);
    spots.fire = [cx + .5, cy + 1.5]; spots.seats = [[cx - 1.4, cy + .6], [cx + 2.4, cy + .6], [cx - 1.4, cy + 2.6], [cx + 2.4, cy + 2.6]];
    spots.anvil = [cx + 4.6, cy + 2.6]; spots.wagon = [cx - 4.4, cy + 3.6]; spots.horse = [cx + 3.4, cy - .9]; spots.rail = [cx + 1.5, cy - .8];
    spots.tentA = [cx - 4.6, cy + .6]; spots.tentB = [cx + 4.4, cy + .6]; spots.set = [cx + .5, cy + .5]; spots.camp = [cx + .5, cy + 1.5];
    keepFor(cx - 8, cy - 2, cx + 8, cy + 4); }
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
  // ---- the places' own scenes (iq-m5-043): the deep seam's gallery, the Long Hunt's valley, the King's tiltyard
  // the deep seam: a gallery cut through the rock under Cinderhold, timbered every few paces, lamps on the props, an ore
  // tub on its rails by the shaft foot; the working face at the far end, and beyond it (land.open: a breakthrough) the old
  // tunnel the miners broke into, its flagstones from another age
  const isGal = map === 'gallery';
  if (isGal){ const face = mid + 7, open = !!(land && land.open);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++){ const i = at(x, y), d0 = roadD(x, y), cham = Math.hypot((x - (face - 2))*.8, y - ry(face - 2) - .5) < 3.6, shaft = Math.hypot(x - 5, y - ry(5) - .5) < 2.6;
      if (x > face + 1 && !open){ if (!road[i] || x > face + 2) { tiles[i] = T.VOID; used[i] = 1; road[i] = 0; } continue; }
      if (d0 > 1.7 && !cham && !shaft) wall(x, y); else fk[i] = x > face + 1 ? SFK.flag : SFK.stone; }
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++){ const i = at(x, y); if (tiles[i] === T.FLOOR) fk[i] = x > face + 1 ? SFK.flag : SFK.stone; }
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
    obj('heraldboard', mid + 3, y1 + 3, 0); obj('bannerpole', mid - 3, y1 + 3, 0); obj('bannerpole', x0 + 1, y0 + 3, 1); obj('bannerpole', x1 - 1, y0 + 3, 2); obj('tent', x1 - 4, y1 - 3, 4); obj('weaponrack', x0 + 2, y1 - 1, 0);
    keepFor(mid - 10, cyy - 4, mid + 10, cyy + 4);
    spots.start = [mid + .5, y1 + 4.5]; spots.mid = [mid + .5, cyy + 2.5]; spots.set = [mid + 3.5, cyy + 2.5]; spots.north = [mid - 2.5, y0 + 2.8]; spots.south = [mid - 1.5, y1 - 1.5]; spots.end = [mid + .5, y1 + 4.5]; spots.board = [mid + 3.5, y1 + 5]; }
  // the country round about: groves of one kind (an oak wood, a stand of birch, willows by the water, charred trunks in
  // the Reach) running into each other, with bushes, bracken, logs and mossy rocks between; thicker in woods, thin in the
  // pass and the fen
  const dens = {woods: .2, road: .12, camp: .14, shrine: .1, crossroads: .08, ford: .1, bridge: .1, ruin: .1, pass: .05, fen: .05, farm: .03, battle: .04, barn: .06}[map] ?? .1;
  const country = snowy ? 'snow' : ashy ? 'ash' : fen ? 'fen' : terrain === 'hills' ? 'hills' : region === 'heartland' ? 'field' : 'wood';
  const FL = sceneFlora(country), TR = FL.trees, UN = FL.under, UNSOFT = UN.filter(([k]) => !isSolid(k));
  const gr = rng(hashSeed('grove', seed, map)), groves = Array.from({length: 14}, () => ({x: gr.range(0, W), y: gr.range(0, H), t: gr.weighted(TR), u: gr.weighted(UN)}));
  const grove = (x, y) => { let b = groves[0], bd = 1e9; for (const g of groves){ const dd = (g.x - x)**2 + ((g.y - y)*1.4)**2; if (dd < bd){ bd = dd; b = g; } } return b; };
  const tree = (x, y) => r() < .8 ? grove(x, y).t : r.weighted(TR);
  // where the scene plays out only what can be walked through grows (no rock or log in the middle of a fight)
  const under = (x, y, open) => { const t = r() < .55 ? grove(x, y).u : r.weighted(UN); return open < 1 && isSolid(t) ? r.weighted(UNSOFT) : t; };
  const lush = country === 'wood' || country === 'fen' || country === 'field' ? .05 : .03;
  const wild = !isGal && map !== 'lists';      // no country underground or in the tiltyard
  for (let y = 0; y < H && wild; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (used[i] || tiles[i] !== T.FLOOR || road[i]) continue; const d0 = roadD(x, y);
    if (d0 < (map === 'woods' ? 2 : 3)) { if (r() < .05) decal(r.pick(['d_weeds', 'd_leaves', 'd_mud']), x, y); continue; }
    // where the scene plays out (the middle of the road and a few cells either side) the trees stand back, so nothing in
    // it is hidden behind a trunk; further off the country is as thick as it is
    const open = Math.abs(x - mid) < 10 && d0 < 6 ? .25 : 1;
    const q = r(); if (q < dens*open) put(tree(x, y), x, y);
    else if (q < dens + lush) put(under(x, y, open), x, y);
    else if (q < dens + lush + .055) decal(snowy ? r.pick(['d_snow0', 'd_snow1', 'd_snow2']) : ashy ? r.pick(['d_ash', 'd_dirt']) : r.pick(['d_weeds', 'd_leaves', 'd_moss', 'd_dirt']), x, y); }
  for (let x = 0; x < W && map !== 'lists'; x++) if (r() < .3){ const y = ry(x) + (r() < .5 ? 0 : 1); decal(isGal ? r.pick(['d_rubble', 'd_puddle']) : snowy ? 'd_snow1' : ashy ? 'd_ash' : r.pick(['d_mud', 'd_dirt', 'd_puddle']), x, y); }
  // where people stand: the way in and out, the middle of the road, the verges, cover by the road for an ambush
  if (map !== 'lists'){ spots.start = [7.5, ry(7) + 1]; spots.end = isGal ? spots.beyond : [W - 7.5, ry(W - 8) + 1]; spots.mid = [mid + .5, ry(mid) + 1]; }
  spots.set = spots.set || spots.mid;
  if (map !== 'lists'){ spots.north = [mid + .5, ry(mid) - (isGal ? -.4 : 2.5)]; spots.south = [mid + .5, ry(mid) + (isGal ? 2.2 : 3.5)]; }
  const cover = []; for (let y = 1; y < H - 1; y++) for (let x = mid - 7; x < mid + 8; x++){ const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR || block[i] || road[i]) continue; const d0 = roadD(x, y); if (d0 >= 2 && d0 < 5.5) cover.push([x + .5, y + .5]); }
  // underground, what breaks through comes from the dark beyond the face; in the tiltyard, nobody hides
  if (isGal){ cover.length = 0; for (let y = 1; y < H - 1; y++) for (let x = mid + 10; x < W - 2; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !block[i]) cover.push([x + .5, y + .5]); } }
  r.shuffle(cover); spots.cover = cover.slice(0, 16);
  if (isGal){ sky.fill(0); wk.fill(0); }      // underground: no sky, and the walls are the dark rough rock of the deep (the crypt's stone)
  const d = {W, H, tiles, block, fk, wk, sky, decals, props, deco: [], traps: [], gates: [], objs, low: objs.slice(), hide: null, lastFloor: false, kind: 'scene', map, under: isGal,
    bg: isGal ? '#0c0a10' : snowy ? '#3c4048' : ashy ? '#2a2420' : fen ? '#18241c' : '#1c2816',
    rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}], roomOf: new Int16Array(W*H), start: spots.start, stairs: null, exit: -1, spots, road,
    // how the road looks (cosmetic, view/ground.js): ry's wander unrounded, so it is drawn as a smooth band at any angle
    // while the sim walks the rounded cells; a crossroads' second road runs down the middle
    line: isGal || map === 'lists' ? null : {y0: H/2, amp: 1.3, f: .21, ph: s0, hw: 1.05, cross: map === 'crossroads' ? mid + 1 : null, ground}, ford,
    stream: map === 'ford' || map === 'bridge' ? {x0: mid + .5, amp: .8, f: .5, ph: s0, hw: 1.5} : null};
  // the 3D things that give light (a lantern on a pit prop): lit, like a town's (view/world.js d.olights)
  d.olights = []; for (const o of objs){ const ls = lightSpec(o.type); if (ls) d.olights.push({type: o.type, x: o.x + o.w/2, y: o.y + o.h/2, light: lightOf(o.type) || ls.k, z: ls.z}); }
  keepLedger('scene', seed + '/' + map, PL, d);
  return d;
}

/* ------------------------------------------------------------------ the scenes */
/* what each road event looks like when it happens. map: the area; foes: who fights ({kind, n} or a function of the
   outcome); npcs: the people in it ({look, at, name}); beats: the staging, by outcome (ok / bad / 0, 1 for weighted
   outcomes / any). A beat: ['walk', spot] the Company goes there; ['say', who, line]; ['act', who, kind, secs];
   ['npc', i, spot] someone moves; ['wait', secs]; ['fx', kind, spot]; ['fight'] the fight starts; ['duel'] single
   combat; ['flee', i] someone runs off. who: hero (the one the event falls to), cleric, lead, other, npc0, npc1... */
const B = (...a) => a;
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
  rivalblock: {map: 'road', foes: c => c.branch === 1 ? [{kind: 'rival', n: 3, at: 'set'}] : [], npcs: c => c.branch === 1 ? [] : [{look: 'rival', at: 'set'}, {look: 'rival', at: 'set'}, {look: 'rival', at: 'set'}],
    beats: {0: [B('walk', 'mid'), B('say', 'npc0', 'Road\'s closed. Go round.'), B('say', 'lead', 'Out of our way.'), B('say', 'npc1', 'Make us.'), B('say', 'lead', 'Not worth it. Round we go.'), B('walk', 'end')],
      1: [B('walk', 'mid'), B('say', 'foe0', 'Road\'s closed, Ironquill.'), B('say', 'lead', 'Out of our way.'), B('fight', {fists: true, flee: .5}), B('say', 'other', 'Their guild will hear of this.')]}},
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
  // an ambush the guild laid for a rival guild's party (iq-m5-054, sim/rivals.js layAmbush): the Company waits in the
  // trees by the road and falls on them when they come up it
  waylay: {map: 'woods', branches: ['ambush'], foes: () => [{kind: 'rival', n: 4, at: 'end'}],
    beats: {ambush: [B('walk', 'mid'), B('say', 'lead', 'Into the trees. Not a sound until I say.'), B('walk', 'north'), B('wait', 2), B('say', 'other', 'Here they come. Their banner.'), B('say', 'foe0', 'Ironquill?! What is this?'), B('say', 'hero', 'This is for the board, and the road.'), B('fight', {flee: .5}), B('say', 'lead', 'Enough. Let them run home and tell it.'), B('walk', 'end')]}},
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
    beats: {any: [B('npc', 0, 'start'), B('npc', 1, 'start'), B('npc', 2, 'start'), B('walk', 'mid'), B('say', 'npc0', 'Ironquill.'), B('say', 'lead', 'Another guild. Keep walking.'), B('walk', 'end')]}},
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
  toll: {map: 'road', branches: ['free', 'bargain', 'deal', 'pay', 'fight', 'refused', 'greed'],      // (round 8: a fight under any Charter; refused under a Steady one, greed under a Careful one)
    foes: c => ['fight', 'refused', 'greed'].includes(c.branch) ? [{kind: 'tollman', n: 3, at: 'set'}] : [],
    npcs: c => c.branch === 'fight' ? [{look: 'tf_noble_m', at: 'north'}] : [{look: 'tf_guard', at: 'set'}, {look: 'tf_guard_b', at: 'set'}, {look: 'tf_noble_m', at: 'north'}],
    beats: {free: [B('walk', 'mid'), B('say', 'npc0', 'Toll. Two silver a head.'), B('say', 'hero', 'Two silver? You know whose banner this is?'), B('say', 'hero', 'Your lord owes our guild for the barrows. Ask him.'), B('say', 'npc2', 'The Ironquill? Let them through. Let them through!'), B('npc', 0, 'south'), B('walk', 'end')],
      bargain: [B('walk', 'mid'), B('say', 'npc0', 'Toll. Two silver a head.'), B('say', 'hero', 'One. And we say nothing of the state of this road.'), B('say', 'npc0', 'One and a half.'), B('say', 'hero', 'One.'), B('say', 'npc0', 'One. Fine. Move along.'), B('act', 'lead', 'rummage', 2), B('walk', 'end')],
      deal: [B('walk', 'mid'), B('say', 'npc0', 'Toll. Two silver a head.'), B('say', 'npc2', 'Wait. You are the guild my house speaks of.'), B('say', 'npc2', 'Carry this writ to the next town. The road is yours, and coin for it.'), B('say', 'hero', 'Done. Hand it over.'), B('act', 'hero', 'rummage', 2), B('walk', 'end')],
      pay: [B('walk', 'mid'), B('say', 'npc0', 'Toll. Two silver a head.'), B('say', 'hero', 'A toll? On this road?'), B('say', 'npc0', 'Pay or turn round.'), B('act', 'lead', 'rummage', 2), B('say', 'lead', 'Not worth the blood.'), B('walk', 'end')],
      fight: [B('walk', 'mid'), B('say', 'foe0', 'Toll. Two silver a head.'), B('say', 'hero', 'No.'), B('say', 'foe1', 'Then you do not pass.'), B('fight', {fists: true, flee: .5}), B('say', 'lead', 'Leave the chain down. Walk on.'), B('walk', 'end')],
      refused: [B('walk', 'mid'), B('say', 'foe0', 'Toll. Two silver a head.'), B('say', 'hero', 'Half that, or nothing. Your choice.'), B('say', 'foe0', 'Nothing, is it?'), B('say', 'foe1', 'Take it off them, lads!'), B('fight', {fists: true, flee: .5}), B('say', 'lead', 'They drew first. Walk on.'), B('walk', 'end')],
      greed: [B('walk', 'mid'), B('say', 'foe0', 'Toll. Two silver a head.'), B('say', 'lead', 'Here. Every coin of it.'), B('act', 'lead', 'rummage', 2), B('say', 'foe1', 'That purse looks heavy. We will have the lot.'), B('say', 'hero', 'You will not.'), B('fight', {fists: true, flee: .5}), B('say', 'lead', 'Take our toll back off the post.'), B('walk', 'end')]}},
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
  ford: {map: 'ford', beats: {ok: [B('walk', 'set'), B('say', 'other', 'The ford is in spate.'), B('say', 'hero', 'Rope. I go first.'), B('act', 'hero', 'smash', 3), B('walk', 'end')],
    bad: [B('walk', 'set'), B('say', 'other', 'The ford is in spate.'), B('say', 'hero', 'My pack! The draughts!'), B('fx', 'splash', 'set'), B('say', 'lead', 'We wait for the water to drop.'), B('wait', 3)]}},
  waystone: {map: 'road', props: [['boulder', 'set']], beats: {any: [B('walk', 'set'), B('say', 'lead', 'Cult marks. Scrub them off.'), B('act', 'all', 'rummage', 4), B('say', 'hero', 'The marks go on. A mile that way.')]}},
  rivalcamp: {map: 'camp', npcs: () => [{look: 'rival', at: 'camp'}, {look: 'rival', at: 'camp'}],
    beats: {any: [B('walk', 'camp'), B('say', 'lead', 'Room at your fire?'), B('say', 'npc0', 'Always, for Ironquill.'), B('say', 'npc1', 'Trade you a map of the fen for news.'), B('say', 'hero', 'Done.')]}},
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
  oldsoldier: {map: 'road', npcs: () => [{look: 'tf_elder', at: 'set', name: 'Old soldier'}],
    beats: {any: [B('walk', 'set'), B('say', 'npc0', 'You are the guild. I know the look.'), B('say', 'npc0', 'A dungeon took my leg. Listen.'), B('say', 'hero', 'Tell us about it, old man.'), B('wait', 3)]}},
  ferryman: {map: 'bridge', npcs: () => [{look: 'tf_sailor', at: 'set'}],
    beats: {0: [B('walk', 'set'), B('say', 'hero', 'How much to cross?'), B('say', 'npc0', 'A fair coin and a long story.'), B('walk', 'end')],
      1: [B('walk', 'set'), B('say', 'hero', 'How much to cross?'), B('say', 'npc0', 'Halfway over, the price goes up.'), B('say', 'lead', 'You will be remembered for this.'), B('walk', 'end')]}},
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
    beats: {any: [B('walk', 'mid'), B('say', 'npc0', 'Ironquill. We have waited.'), B('say', 'lead', 'Then say it.'), B('say', 'npc0', 'Your hall will burn.'), B('say', 'lead', 'Come and try.'), B('walk', 'end')]}}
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
      B('npc', 0, 'camp'), B('npc', 1, 'camp'), B('npc', 2, 'camp'), B('walk', 'camp'), B('say', 'npc0', 'We rest here. It will not go far in this snow.'), B('wait', 3), B('say', 'npc2', 'Up! It is at bay under the crag!'),
      B('walk', 'mid'), B('say', 'lead', 'Spread out. Let it come to us.'), B('fight', {flee: 2}), ifW('say', 'npc0', 'A beast for the songs! Well hunted, Ironquill!'), ifW('act', 'all', 'rummage', 3),
      ifL('say', 'npc0', 'It is away into the rocks. Next month, then.'), B('walk', 'start')]}},
  lists: {map: 'lists', place: true, land: {terrain: 'farm', region: 'heartland'}, vars: {foe: 'Ser Aldric of the Palace', spot: 'twelfth place'}, foes: () => [{kind: 'champion', n: 1, at: 'set', name: 'Ser Aldric of the Palace'}], npcs: () => [{look: 'tf_noble_m', at: 'board', name: 'Herald'}, {look: 'tf_man_a', at: 'north'}, {look: 'tf_woman_b', at: 'north'}, {look: 'tf_noble_f', at: 'north'}, {look: 'tf_man_c', at: 'north'}, {look: 'tf_child_a', at: 'south'}, {look: 'tf_guard', at: 'south'}],
    beats: {any: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'The King\'s Lists! {hero} against {foe}, for {spot}!'), B('say', 'foe0', 'Come, then. The crowd is waiting.'), B('say', 'hero', 'For the guild.'),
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
// the Ironquill Games' tourney final (round 6, 31 Oct; sim/games.js stageFinal): fought in the tiltyard like a bout of the
// King's Lists, settled by the Games' own dice first and shown ending the same way. {hero} is the finalist on the near
// side (the guild's, when one of its heroes made the final), {foe} the other
Object.assign(SCENES, {gamesfinal: {map: 'lists', place: true, land: {terrain: 'farm', region: 'heartland'}, vars: {foe: 'Ser Aldric of the Palace', host: 'Highmoor'},
  foes: () => [{kind: 'champion', n: 1, at: 'set', name: 'Ser Aldric of the Palace'}],
  npcs: () => [{look: 'tf_noble_m', at: 'board', name: 'Herald'}, {look: 'tf_noble_f', at: 'north'}, {look: 'tf_man_a', at: 'north'}, {look: 'tf_woman_b', at: 'north'}, {look: 'tf_man_c', at: 'north'}, {look: 'tf_child_a', at: 'south'}, {look: 'tf_woman_a', at: 'south'}, {look: 'tf_guard', at: 'south'}],
  beats: {any: [B('walk', 'mid'), B('npc', 0, 'mid'), B('say', 'npc0', 'The final of the tourney! {hero} against {foe}!'), B('say', 'foe0', 'One more bout, and the laurel is mine.'), B('say', 'hero', 'We will see.'),
    B('duel'), ifW('say', 'npc0', '{hero} wins the tourney of the Ironquill Games!'), ifL('say', 'npc0', '{foe} wins the tourney of the Ironquill Games!'), ifW('act', 'hero', 'dance', 2), ifL('say', 'hero', 'Well fought. Next year.'), B('npc', 0, 'board'), B('walk', 'end')]}}});
Object.assign(SCENE_TITLE_MORE, {seam: 'THE DEEP SEAM', longhunt: 'THE LONG HUNT', lists: 'THE KING\'S LISTS', legend: 'A LOCAL LEGEND', gamesfinal: 'THE TOURNEY FINAL'});
/* weather lines, trivial finds and passing moments stay text (the user's "unless it's like finding gold") */
export const TEXT_ONLY = new Set(['ashsquall', 'fog', 'frost', 'shadow', 'pass', 'herbs', 'shoe', 'bridge']);
export const sceneSpec = id => SCENES[id] || null;
/* the title shown over a scene */
export const SCENE_TITLE = {ambush: 'AMBUSH ON THE ROAD', wolves: 'WOLVES IN THE NIGHT', bear: 'A SHE-BEAR', highwayman: 'THE HIGHWAYMAN', banditcamp: 'BANDITS\' FIRES', rivalblock: 'THE ROAD BLOCKED',
  deserters: 'DESERTERS', wreck: 'LOOTERS AT A WRECK', shrine: 'A WAYSIDE SHRINE', pedlar: 'A PEDLAR', lost: 'A LOST TRAVELLER', rivals: 'ANOTHER GUILD', master: 'A CRAFTSMAN\'S FIRE', book: 'THE HERMIT',
  shelter: 'SHELTER FROM THE RAIN', mud: 'A WAGON IN THE MUD', wisps: 'LIGHTS ON THE FEN', rockfall: 'ROCKFALL', toll: 'A TOLL CHAIN', escort: 'MERCHANT WAGONS', pilgrims: 'PILGRIMS',
  hurtknight: 'A WOUNDED KNIGHT', chapel: 'A ROOFLESS CHAPEL', hanged: 'THE GALLOWS CROSSROADS', wedding: 'A VILLAGE WEDDING', ford: 'THE FORD', waystone: 'CULT MARKS', rivalcamp: 'A SHARED FIRE',
  players: 'TRAVELLING PLAYERS', courier: 'A COURIER', battlefield: 'AN OLD BATTLEFIELD', defiled: 'A DEFILED SHRINE', hunter: 'A HUNTER\'S FIRE', seer: 'THE BLIND SEER', dog: 'A STRAY DOG',
  oldsoldier: 'AN OLD SOLDIER', ferryman: 'THE FERRYMAN', poachers: 'THE POACHERS', waylay: 'AN AMBUSH LAID'};
export const sceneTitle = id => id.startsWith('arc:') ? 'ON THE STORY\'S TRAIL' : SCENE_TITLE[id] || SCENE_TITLE_MORE[id] || 'ON THE ROAD';
/* the places' own scenes, which the Company watches in a town rather than on the road */
export const PLACE_SCENES = ['seam', 'longhunt', 'lists', 'legend', 'gamesfinal'];
