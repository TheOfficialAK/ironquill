/* A room of a dungeon as a scene's ground (sim/scene.js buildArea hands the map 'delve' here): a contract settled off the
   screen and shown again (view/workreel.js) plays in that dungeon's own halls, never in the woods outside it. The floor is
   the game's own (sim/dungeon.js generateFloor, with the place's setting, kind and country), and one room of it is kept with
   the passages that run into it: the way in's first hall, the master's lair, or a side room for the haul. Its walls, floor
   and light follow from d.where, as in a contract. Seeded and deterministic; nothing of a real contract reads it. */
import { generateFloor, T } from './dungeon.js';
import { hashSeed } from './rng.js';

export const DELVE = {pass: 9, floors: 3};      // how many cells of each passage are kept; the floors of the dungeon it is cut from (its size, never its real depth)
const AT = {way: 0, lair: 2, haul: 1};

export function buildDelve(seed, land){
  const part = (land && land.part) || 'way', where = (land && land.where) || {kind: 'crypt', terrain: 'farm', set: 'crypt'}, idx = AT[part] || 0;
  for (let k = 0; ; k++){ const d = cut(generateFloor(hashSeed('delve', seed, k) >>> 0, idx, {floors: DELVE.floors, grade: (land && land.grade) || 1, where, final: part === 'lair'}), part); if (d || k > 11) return Object.assign(d || cut(generateFloor(hashSeed('delve', part) >>> 0, 0, {floors: DELVE.floors, grade: 1, where}), 'any'), {where, part, floor: idx, seed: seed >>> 0}); } }

/* the room kept, and the passages that lead out of it: [[cells outward from its doorway]...] */
function cut(f, part){
  const W = f.W, H = f.H, floor = i => f.tiles[i] === T.FLOOR || f.tiles[i] === T.STAIRS, free = i => i >= 0 && f.tiles[i] === T.FLOOR && !f.block[i], area = q => q.w*q.h;
  const rooms = part === 'lair' ? f.rooms.filter(q => q.shape === 'arena') : f.rooms.filter(q => q.id !== f.vault && q.type !== 'vault' && Math.min(q.w, q.h) >= (part === 'haul' ? 5 : 6) && (part === 'any' || q.links.length >= 1)).sort((a, b) => part === 'haul' ? Math.abs(area(a) - 50) - Math.abs(area(b) - 50) : Math.abs(area(a) - 90) - Math.abs(area(b) - 90));
  const rm = rooms[0]; if (!rm) return null;
  // outward from the room along what is nobody else's: the passages, each to its own length
  const dist = new Int16Array(W*H).fill(-1), way = new Int16Array(W*H).fill(-1), q = []; let ways = 0;
  for (let i = 0; i < W*H; i++) if (floor(i) && f.roomOf[i] === rm.id){ dist[i] = 0; q.push(i); }
  const near = i => [i + 1, i - 1, i + W, i - W];
  while (q.length){ const i = q.shift(); if (dist[i] >= DELVE.pass) continue; for (const j of near(i)) if (dist[j] < 0 && floor(j) && f.roomOf[j] === -1){ dist[j] = dist[i] + 1; q.push(j); } }
  for (let i = 0; i < W*H; i++) if (dist[i] > 0 && way[i] < 0){ const s = [i], id = ways++; way[i] = id; while (s.length) for (const j of near(s.pop())) if (dist[j] > 0 && way[j] < 0){ way[j] = id; s.push(j); } }
  const tiles = f.tiles, roomOf = f.roomOf; for (let i = 0; i < W*H; i++) if (dist[i] < 0){ if (tiles[i] !== T.WATER || !near(i).some(j => roomOf[j] === rm.id && dist[j] === 0)) tiles[i] = T.VOID; roomOf[i] = -1; }
  const kept = p => { const i = Math.floor(p.y)*W + Math.floor(p.x); return dist[i] >= 0; };
  // where they walk: open cells reached on foot from the room's middle
  const C = [rm.x + rm.w/2, rm.y + rm.h/2], open = []; let o0 = -1, b0 = 1e9; for (let i = 0; i < W*H; i++) if (free(i) && dist[i] === 0){ const D = Math.hypot(i % W + .5 - C[0], (i / W | 0) + .5 - C[1]); if (D < b0){ b0 = D; o0 = i; } } if (o0 < 0) return null;
  const seen = new Uint8Array(W*H), s = [o0]; seen[o0] = 1; while (s.length){ const i = s.pop(); open.push(i); for (const j of near(i)) if (!seen[j] && dist[j] >= 0 && free(j)){ seen[j] = 1; s.push(j); } }
  const pt = i => [i % W + .5, (i / W | 0) + .5], room = i => near(i).concat(i + W + 1, i + W - 1, i - W + 1, i - W - 1).filter(j => seen[j]).length;
  const inn = open.filter(i => dist[i] === 0), mouths = []; for (let k = 0; k < ways; k++){ const c = open.filter(i => way[i] === k); if (c.length > 7) mouths.push(c.sort((a, b) => Math.abs(dist[a] - 5) - Math.abs(dist[b] - 5) || room(b) - room(a))[0]); }
  if (!mouths.length || inn.length < 24) return null;
  // in from the passage nearest the screen's foot, on by the one farthest from it (or back the way they came)
  mouths.sort((a, b) => (b % W + (b / W | 0)) - (a % W + (a / W | 0))); const A = pt(mouths[0]), B0 = mouths.slice(1).sort((a, b) => Math.hypot(pt(b)[0] - A[0], pt(b)[1] - A[1]) - Math.hypot(pt(a)[0] - A[0], pt(a)[1] - A[1]))[0], B = B0 != null ? pt(B0) : A;
  const best = (x, y) => pt(inn.slice().sort((a, b) => Math.hypot(pt(a)[0] - x, pt(a)[1] - y) - room(a)*.12 - Math.hypot(pt(b)[0] - x, pt(b)[1] - y) + room(b)*.12)[0]);
  const v = [C[0] - A[0], C[1] - A[1]], L = Math.hypot(v[0], v[1]) || 1, u = [v[0]/L, v[1]/L], rad = Math.min(rm.w, rm.h)/2;
  const mid = best(C[0] - u[0]*rad*.35, C[1] - u[1]*rad*.35), set = best(C[0] + u[0]*rad*.62, C[1] + u[1]*rad*.62), cover = inn.filter(i => room(i) >= 5).map(pt).filter(p => Math.hypot(p[0] - mid[0], p[1] - mid[1]) > Math.min(3.4, rad*.8)).sort((a, b) => hashSeed('cover', a[0], a[1]) - hashSeed('cover', b[0], b[1]));
  const spots = {start: A, end: B, mid, set, camp: mid, file: open.filter(i => way[i] === way[mouths[0]] || dist[i] === 0).sort((a, b) => Math.hypot(pt(a)[0] - A[0], pt(a)[1] - A[1]) - Math.hypot(pt(b)[0] - A[0], pt(b)[1] - A[1])).slice(0, 8).map(pt), north: best(mid[0], mid[1] - 2), south: best(mid[0], mid[1] + 2), cover: (cover.length ? cover : inn.map(pt)).slice(0, 16)};
  return Object.assign(f, {kind: 'delve', map: 'delve', under: true, props: f.props.filter(kept), decals: f.decals.filter(p => dist[p.r*W + p.c] >= 0), deco: (f.deco || []).filter(p => near(Math.floor(p.r != null ? p.r : p.y)*W + Math.floor(p.c != null ? p.c : p.x)).some(j => dist[j] >= 0)), traps: [], gates: [], loot: [], foes: [],
    objs: [], low: [], road: new Uint8Array(W*H), sky: null, line: null, ford: [], stream: null, stairs: null, vault: -1, edges: (f.edges || []).filter(e => e.a === rm.id || e.b === rm.id), start: A, spots, lastFloor: part === 'lair'}); }
