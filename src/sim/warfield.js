/* The Ashfall War's field (AW1; the design docs/designs/war-design.html, section 3, W2 A): the ground before Highmoor,
   laid fresh from the war's own seed by the World Builder's rules, never a reused map. North is where the host comes from,
   south is Highmoor's walls. About 240 by 160 tiles (WF.W x WF.H), some fourteen times a great beast's battlefield.

   Laid in passes: the country (ground by the season and weather, a stream across the north with its ford, the road from
   the north to Highmoor's gate, broken ground, a burnt village, scorched patches); the two or three ways in (APPROACH
   kinds: broken ground, the burnt village, the ford, the road), kept clear as lanes from the north edge to the outer line;
   then the three lines across the field (each wanders by the seed), each with its six posts (POSTS: the flanks, the
   centres, the engines and the reserve behind); then the works of each line (the outer: palisade, ditch, stakes,
   braziers; the middle: an earth bank, wagons chained together, the ridge with the engines on it; the last: Highmoor's
   wall, towers and the gate where the road meets it) and the field's dressing (rocks, stumps, the village's ruins, carts,
   standards). Pure and seeded: the same seed lays the same field; the sim walks it, the view only draws it. */
import { rng, hashSeed } from './rng.js';

export const WF = {W: 240, H: 160, lines: [58, 96, 142], wob: 3, posts: 6};
/* the ground's kinds: what each costs to cross (1 open), 0 never (the host never crosses deep water or rock) */
export const G = {grass: 0, dirt: 1, mud: 2, road: 3, ash: 4, water: 5, ford: 6, rock: 7, wall: 8, snow: 9, ditch: 10, bank: 11, cobble: 12};
export const COST = [1, 1, .6, 1.15, .9, 0, .55, 0, 0, .85, .45, .7, 1.1];
/* each line's six posts: where across the field (0 to 1) and how far behind the line they stand */
export const POSTS = [
  {k: 'lflank', name: 'the left flank', x: .15, back: 0},
  {k: 'lcentre', name: 'the left centre', x: .37, back: 0},
  {k: 'rcentre', name: 'the right centre', x: .63, back: 0},
  {k: 'rflank', name: 'the right flank', x: .85, back: 0},
  {k: 'engines', name: 'the engines', x: .5, back: 15},      /* (far enough behind its line that a trebuchet five people tall stands clear of the works in front: the World Builder's spacing, held by the war's world check) */
  {k: 'reserve', name: 'the reserve', x: .5, back: 22}];
export const LINE_NAME = ['the outer line', 'the middle line', 'the last line'];
/* the ways in for the host: each its own lane and look, two or three of them on any one field */
export const APPROACH = {
  road: {name: 'the north road', g: 'road', w: 3},
  ford: {name: 'the ford', g: 'ford', w: 4},
  broken: {name: 'the broken ground', g: 'dirt', w: 4},
  village: {name: 'the burnt village', g: 'ash', w: 4}};

/* (place6, 21 Dec; the user: "All items") how far each kind of the field's things reaches, in cells: nothing stands on another */
export const RAD = {tree: .8, stump: .5, boulder: .7, charred: .7, ruin: 2.5, palisade: .6, stakes: .6, brazier: .5, wagon: 1.2, trebuchet: 2.5, ballista: 1.5, standard: .5, tower: 2, gatehouse: 3};
const clearOf = (q, list) => list.every(p => Math.abs(p.y - q.y) > 6 || Math.hypot(p.x - q.x, p.y - q.y) >= (RAD[p.k] || 1) + (RAD[q.k] || 1) - .3);
export function buildWarField(seed, land){
  const {W, H} = WF, r = rng(hashSeed('warfield', seed)), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : (y|0)*W + (x|0);
  const g = new Uint8Array(W*H), keep = new Uint8Array(W*H), props = [];
  const season = (land && land.season) || 'summer', wx = (land && land.wx) || 'clear';
  const base = season === 'winter' ? G.snow : G.grass;
  g.fill(base);
  const put = (x, y, k) => { const i = at(x, y); if (i >= 0 && !keep[i]) g[i] = k; };
  const blob = (cx, cy, rad, k, p) => { for (let y = cy - rad; y <= cy + rad; y++) for (let x = cx - rad; x <= cx + rad; x++){ const d = Math.hypot(x - cx, y - cy)/rad; if (d < 1 && r() < (p == null ? 1.1 - d*.5 : p)) put(Math.round(x), Math.round(y), k); } };
  // the lines' courses (each wanders a little by the seed), read by everything below
  const ph = r.range(0, 6.28), lineY = WF.lines.map((y0, i) => { const a = r.range(1.5, WF.wob), f = r.range(.02, .045), p = ph + i*1.7; return x => Math.round(y0 + a*Math.sin(x*f + p)); });
  // the ways in: two or three of the four kinds, each meeting the outer line at its own place
  const kinds = r.shuffle(['road', 'ford', 'broken', 'village']), nWays = r() < .55 ? 3 : 2;
  if (!kinds.slice(0, nWays).includes('road')) kinds.splice(nWays - 1, 0, 'road');      // the north road always comes (it runs on to the gate)
  const pick = kinds.slice(0, nWays), slots = r.shuffle([.18, .38, .62, .82]).slice(0, pick.length).sort((a, b) => a - b);
  const ways = pick.map((k, i) => { const x1 = Math.round(W*slots[i] + r.range(-6, 6)), x0 = Math.round(Math.max(12, Math.min(W - 12, x1 + r.range(-34, 34))));
    const pts = [[x0, 0], [Math.round((x0*2 + x1)/3 + r.range(-8, 8)), Math.round(lineY[0](x1)*.35)], [Math.round((x0 + x1*2)/3 + r.range(-6, 6)), Math.round(lineY[0](x1)*.7)], [x1, lineY[0](x1) - 4]];
    return {k, name: APPROACH[k].name, pts, x: x1}; });
  // the stream across the north, its ford where the ford way crosses it (or a bridge on the road)
  const sy0 = Math.round(r.range(20, 30)), sA = r.range(2, 5), sF = r.range(.02, .05), streamY = x => Math.round(sy0 + sA*Math.sin(x*sF + ph*2));
  const hasFord = pick.includes('ford');
  if (hasFord || r() < .6) for (let x = 0; x < W; x++){ const y = streamY(x); for (let d = -2; d <= 2; d++) put(x, y + d, G.water); put(x, y - 3, G.mud); put(x, y + 3, G.mud); }
  // the lanes: carved from the north edge to the outer line, kept clear; the road runs on to Highmoor's gate
  const lane = (pts, w, k) => { for (let s = 0; s < pts.length - 1; s++){ const [ax, ay] = pts[s], [bx, by] = pts[s + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay)*2);
      for (let t = 0; t <= n; t++){ const x = ax + (bx - ax)*t/n, y = ay + (by - ay)*t/n; for (let dy = -w; dy <= w; dy++) for (let dx = -w; dx <= w; dx++){ if (dx*dx + dy*dy > w*w + 1) continue; const i = at(x + dx, y + dy); if (i < 0) continue;
          g[i] = g[i] === G.water ? (k === 'road' ? G.cobble : G.ford) : APPROACH[k] ? G[APPROACH[k].g] : g[i]; keep[i] = 1; } } } };
  const road = ways.find(w => w.k === 'road'), gateX = Math.round(W*.5 + r.range(-14, 14));
  for (const w of ways) lane(w.pts, APPROACH[w.k].w >> 1, w.k);
  lane([[road.x, lineY[0](road.x)], [Math.round((road.x + gateX)/2), lineY[1](gateX) + 2], [gateX, WF.lines[2] - 1]], 1, 'road');
  // the country round the ways: broken ground's rock and ruts, the burnt village, scorched patches, a few rocky knolls
  for (const w of ways){ const [mx, my] = w.pts[1];
    if (w.k === 'broken') for (let i = 0; i < 14; i++) blob(mx + r.range(-14, 14), my + r.range(-8, 18), r.int(1, 3), r() < .45 ? G.rock : G.dirt, .9);
    if (w.k === 'village'){ for (let i = 0; i < 7; i++){ const hx = Math.round(mx + r.range(-12, 12)), hy = Math.round(my + r.range(-4, 16)); blob(hx, hy, 3, G.ash, .95); const q = {k: 'ruin', x: hx + .5, y: hy + .5, f: r.int(0, 3), v: r.int(0, 5)}; if (clearOf(q, props)) props.push(q); } } }
  for (let i = 0; i < 18; i++) blob(r.range(4, W - 4), r.range(6, WF.lines[0] - 8), r.int(2, 6), G.ash, .5);
  for (let i = 0; i < 9; i++) blob(r.range(4, W - 4), r.range(6, WF.lines[1] - 8), r.int(1, 3), G.rock, 1);
  if (wx === 'rain' || wx === 'storm' || season === 'spring') for (let i = 0; i < 22; i++) blob(r.range(4, W - 4), r.range(4, H - 30), r.int(2, 5), G.mud, .55);
  // the lines: posts and works; each post a place a company holds
  const lines = lineY.map((Y, li) => {
    const posts = POSTS.map((P, pi) => { const x = Math.round(W*P.x + (P.back ? 0 : r.range(-5, 5))), y = (li === 2 ? WF.lines[2] - 4 : Y(x)) + P.back; return {id: li*6 + pi, line: li, k: P.k, name: P.name, x: x + .5, y: y + .5}; });
    return {i: li, name: LINE_NAME[li], y: Y, posts}; });
  // works: the outer line (ditch, palisade, stakes, braziers), the middle (bank, wagons chained, the ridge), the last (the wall)
  for (let x = 2; x < W - 2; x++){ const y = lineY[0](x); put(x, y - 3, G.ditch); put(x, y - 2, G.ditch);
    if (x % 2 === 0) props.push({k: 'palisade', x: x + .5, y: y - .5, f: 0, hp: 1});
    if (x % 5 === 2 && r() < .8) props.push({k: 'stakes', x: x + .5, y: y - 4.5, f: r.int(0, 3)});
    if (x % 23 === 11) props.push({k: 'brazier', x: x + .5, y: y + .8, f: 0, light: 1}); }
  for (let x = 2; x < W - 2; x++){ const y = lineY[1](x); put(x, y - 1, G.bank); put(x, y - 2, G.bank);
    if (x % 6 === 3 && r() < .7){ const q = {k: 'wagon', x: x + .5, y: y + .5, f: r() < .5 ? 1 : 3, chained: 1}; if (!lines[1].posts.some(P => Math.hypot(P.x + 1.5 - q.x, P.y + 1 - q.y) < RAD.wagon + RAD.standard)) props.push(q); } }      // (place6: never chained across a post's standard)
  const ridge = lines[1].posts[4]; blob(ridge.x, ridge.y, 6, G.bank, 1);
  for (let x = 0; x < W; x++){ const y = WF.lines[2]; for (let d = 0; d < 3; d++) if (Math.abs(x - gateX) > 3) put(x, y + d, G.wall); }
  for (let x = 6; x < W; x += 28) if (Math.abs(x - gateX) >= 6) props.push({k: 'tower', x: x + .5, y: WF.lines[2] + 1, f: 0});      // (place6: the gate's own gatehouse below, never a second on it)
  props.push({k: 'gatehouse', x: gateX + .5, y: WF.lines[2] + 1, f: 0});
  for (let y = WF.lines[2] + 3; y < H; y++) for (let x = 0; x < W; x++) put(x, y, G.cobble);      // Highmoor beyond the wall
  // the engines on the middle ridge and behind the outer line, the reserve's banners; trees and rocks on the open ground
  for (const li of [0, 1]){ const E = lines[li].posts[4]; props.push({k: 'trebuchet', x: E.x - 4, y: E.y, f: 0}, {k: 'ballista', x: E.x + 4, y: E.y - 1, f: 0}, {k: 'ballista', x: E.x - 9, y: E.y - 1, f: 0}); }
  for (const L of lines) for (const P of L.posts) props.push({k: 'standard', x: P.x + 1.5, y: P.y + 1, f: 0, post: P.id});
  const free = (x, y) => { const i = at(x, y); return i >= 0 && !keep[i] && (g[i] === base || g[i] === G.ash || g[i] === G.dirt); };
  for (let n = 0; n < 160; n++){ const x = r.range(3, W - 3), y = r.range(3, WF.lines[2] - 6); if (!free(x, y)) continue;
    if (lines.some(L => Math.abs(y - L.y(Math.round(x))) < 6)) continue;
    const q = {k: g[at(x, y)] === G.ash ? 'charred' : r() < .5 ? 'tree' : r() < .5 ? 'stump' : 'boulder', x, y, f: r.int(0, 3), v: r.int(0, 3)}; if (clearOf(q, props)) props.push(q); }      // (place6: a tree, stump or rock never on another thing, an engine or a ruin)
  props.sort((a, b) => a.y - b.y || a.x - b.x);
  const wall = WF.lines[2];
  return {W, H, seed, g, keep, props, lines, ways, gateX, wall, season, wx, streamY: hasFord ? streamY : null};
}

/* the cost to cross a cell (0 none) and whether a cell is in the open (the host's own walk) */
export function costAt(F, x, y){ const i = (y|0)*F.W + (x|0); return x < 0 || y < 0 || x >= F.W || y >= F.H ? 0 : COST[F.g[i]]; }

/* how alike two fields are (0 to 1, by the ground): the unique-and-detailed check */
export function fieldLike(A, B){ let s = 0; for (let i = 0; i < A.g.length; i += 7) if (A.g[i] === B.g[i]) s++; return s/Math.ceil(A.g.length/7); }
