/* Seeded dungeon floors: rooms placed on a grid, joined by a spanning tree of 2-wide corridors plus a loop or two,
   a gated vault on a leaf room with its key elsewhere, stairs in the farthest room (or a boss arena on the last floor),
   then props, wall dressing, traps and enemies by a difficulty budget. */
import { rng, hashSeed } from './rng.js';
import { furn } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';
import { sprawlFloor } from './sprawl.js';

/* SEAL (iq-m5-057): a puzzle's barrier (sim/puzzles.js, sim/sprawl.js): shut until the puzzle is solved, forced or crossed */
export const T = { VOID: 0, FLOOR: 1, WATER: 2, STAIRS: 3, GATE: 4, SEAL: 5 };
/* furniture: what blocks the way, what can be searched (and what it looks like afterwards), what gives light: the World
   Builder engine's catalogue (src/world/catalogue.js furn). A heap of rubble in a crypt (f_rubble_heap) blocks the way;
   loose stones elsewhere (f_rubble) are walked over. */
/* the dressing each kind of room gathers (laid last in buildFloor); DRESS.on false leaves floors exactly as they were
   without it, DRESS.skip(room) leaves out a room (both for balance tests) */
export const DRESS = {on: true};
const DRESS_BY = {
  entrance: [['f_beam', 2], ['f_banner_torn', 2], ['f_web', 2], ['f_bones', 1], ['f_pillar_broken', 1]],
  crypt: [['f_bones', 3], ['f_sarc_broken', 2], ['f_web', 3], ['f_candles', 2], ['f_pillar_broken', 1]],
  library: [['f_web', 3], ['f_candles', 2], ['f_beam', 1]],
  armoury: [['f_rack_rust', 3], ['f_banner_torn', 2], ['f_beam', 1], ['f_web', 1]],
  guard: [['f_shackles', 2], ['f_cage', 2], ['f_rack_rust', 2], ['f_banner_torn', 1], ['f_brazier_stone', 1], ['f_bones', 1]],
  shrine: [['f_candles', 3], ['f_brazier_stone', 2], ['f_pillar_broken', 1], ['f_web', 1]],
  key: [['f_banner_torn', 2], ['f_brazier_stone', 2], ['f_candles', 1]],
  vault: [['f_web', 1]],
  stairs: [['f_beam', 2], ['f_stalag', 2], ['f_bones', 2], ['f_web', 2], ['f_pillar_broken', 1]],
  boss: [['f_cage', 2], ['f_shackles', 2], ['f_bones', 3], ['f_brazier_stone', 2], ['f_pillar_broken', 2], ['f_stalag', 1]],
  hall: [['f_bones', 1], ['f_web', 1], ['f_beam', 1]]
};

/* a tomb (iq-m5-116): the crypt setting's sites but its watchtowers, and the giants' barrows; nobody sleeps in bunks there */
const OPENAIR = o => { const w = o && o.where; return !!w && ['fort', 'quarry', 'temple', 'wreck'].includes(w.set); };
const TOMB = o => { const w = o && o.where; return !!w && (w.set === 'giant' || (w.set || 'crypt') === 'crypt' && w.kind !== 'tower'); };
export function generateFloor(seed, floor, opts){
  for (let attempt = 0; attempt < 40; attempt++){
    const d = buildFloor(seed, floor, opts || {}, attempt);
    // sprawling floors (iq-m5-057, real contracts only: opts.sprawl): side wings, a secret room, a chasm and its bridge,
    // a dais, and the floor's puzzles, laid over the finished floor (sim/sprawl.js); a floor they cannot fit stays as it is
    if (d && connected(d)) return opts && opts.sprawl ? sprawlFloor(d, seed, floor, opts, attempt) : d;
  }
  throw new Error('could not build a connected floor');
}
function connected(d){
  const seen = new Uint8Array(d.W*d.H), q = [[Math.floor(d.start[0]), Math.floor(d.start[1])]];
  seen[q[0][1]*d.W + q[0][0]] = 1;
  while (q.length){ const [x, y] = q.pop(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = x + dx, ny = y + dy, i = ny*d.W + nx;
    if (seen[i]) continue; const t = d.tiles[i]; if ((t === T.FLOOR || t === T.STAIRS) && !d.block[i]){ seen[i] = 1; q.push([nx, ny]); } } }
  // every room the party must walk into has to be reachable around solid props, not just on paper
  for (const rm of d.rooms){ if (rm.type === 'vault') continue; let ok = false;
    for (let y = rm.y; y < rm.y + rm.h && !ok; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (seen[y*d.W + x]){ ok = true; break; }
    if (!ok) return false; }
  if (d.stairs && !seen[Math.floor(d.stairs[1])*d.W + Math.floor(d.stairs[0])]) return false;
  for (const p of d.props) if ((p.key || p.search) && d.roomOf[Math.floor(p.y)*d.W + Math.floor(p.x)] !== d.vault &&
    ![[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].some(([dx, dy]) => seen[(Math.floor(p.y) + dy)*d.W + Math.floor(p.x) + dx])) return false;
  if (d.vault >= 0 && !d.gates.length) return false;
  return true;
}
function buildFloor(seed, floor, opts, attempt){
  const r = rng(hashSeed(seed, 'floor', floor, attempt));
  const W = 58 + floor*6, H = 58 + floor*6;
  const tiles = new Uint8Array(W*H), roomOf = new Int16Array(W*H).fill(-1);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.VOID : tiles[y*W + x];
  const set = (x, y, v) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) tiles[y*W + x] = v; };
  const lastFloor = floor === (opts.floors || 3) - 1;

  // ---------------- rooms
  const rooms = [];
  const want = r.int(12, 14) + floor*2;
  const fits = (x, y, w, h) => { if (x < 3 || y < 3 || x + w > W - 3 || y + h > H - 3) return false;
    for (const o of rooms) if (x < o.x + o.w + 3 && x + w + 3 > o.x && y < o.y + o.h + 3 && y + h + 3 > o.y) return false; return true; };
  for (let tries = 0; rooms.length < want && tries < 4000; tries++){
    const big = lastFloor && rooms.length === 0;
    // rooms the way a crypt is built: cramped cells and side chambers, ordinary rooms, long galleries, broad halls, and
    // now and then a great vaulted hall; the boss's arena is the largest room of all
    const shape = big ? 'arena' : r.weighted([['cell', 18], ['room', 38], ['gallery', 14], ['broad', 16], ['great', 14]]);
    let w, h;
    if (shape === 'arena'){ w = r.int(10, 12); h = r.int(10, 12); }
    else if (shape === 'cell'){ w = r.int(3, 4); h = r.int(3, 5); }
    else if (shape === 'room'){ w = r.int(5, 7); h = r.int(5, 7); }
    else if (shape === 'gallery'){ const L = r.int(9, 12), N = r.int(3, 4); if (r.chance(.5)){ w = L; h = N; } else { w = N; h = L; } }
    else if (shape === 'broad'){ const L = r.int(8, 10), N = r.int(5, 6); if (r.chance(.5)){ w = L; h = N; } else { w = N; h = L; } }
    else { w = r.int(9, 11); h = r.int(8, 10); }
    const x = r.int(3, W - 3 - w), y = r.int(3, H - 3 - h);
    if (!fits(x, y, w, h)) continue;
    rooms.push({id: rooms.length, x, y, w, h, cx: x + w/2, cy: y + h/2, type: 'hall', links: [], shape});
  }
  for (const rm of rooms) for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ set(x, y, T.FLOOR); roomOf[y*W + x] = rm.id; }
  // not every room is a box: some ordinary rooms and broad halls lose a corner (an L), great halls get cut corners
  for (const rm of rooms){ if (rm.shape === 'arena' || rm.shape === 'cell' || rm.shape === 'gallery') continue;
    const corner = (cx, cy, cw, ch) => { rm.notch = rm.notch || []; for (let y = cy; y < cy + ch; y++) for (let x = cx; x < cx + cw; x++){ tiles[y*W + x] = T.VOID; roomOf[y*W + x] = -1; rm.notch.push([x, y]); } };
    if (rm.shape === 'great' && r.chance(.6)){ for (const [cx, cy] of [[rm.x, rm.y], [rm.x + rm.w - 2, rm.y], [rm.x, rm.y + rm.h - 2], [rm.x + rm.w - 2, rm.y + rm.h - 2]]) corner(cx, cy, 2, 2); }
    else if (rm.w >= 6 && rm.h >= 6 && r.chance(.35)){ const cw = r.int(2, Math.floor(rm.w/2) - 1), ch = r.int(2, Math.floor(rm.h/2) - 1), q = r.int(0, 3);
      corner(q & 1 ? rm.x + rm.w - cw : rm.x, q & 2 ? rm.y + rm.h - ch : rm.y, cw, ch); } }

  // ---------------- spanning tree (Prim) + a couple of loops
  const dist = (a, b) => Math.abs(a.cx - b.cx) + Math.abs(a.cy - b.cy);
  const inTree = new Set([0]), edges = [];
  while (inTree.size < rooms.length){
    let best = null;
    for (const i of inTree) for (const rm of rooms){ if (inTree.has(rm.id)) continue; const d = dist(rooms[i], rm); if (!best || d < best[2]) best = [i, rm.id, d]; }
    inTree.add(best[1]); edges.push([best[0], best[1]]);
  }
  for (const [a, b] of edges){ rooms[a].links.push(b); rooms[b].links.push(a); }

  // entrance: room 0 unless it is the boss arena; exit: farthest by tree distance
  const bfs = start => { const d = Array(rooms.length).fill(-1); d[start] = 0; const q = [start]; while (q.length){ const c = q.shift(); for (const n of rooms[c].links) if (d[n] < 0){ d[n] = d[c] + 1; q.push(n); } } return d; };
  let entrance = lastFloor ? 1 : 0;
  // put the entrance at the room farthest from the boss on the last floor
  if (lastFloor){ const d = bfs(0); entrance = d.indexOf(Math.max(...d)); }
  const dE = bfs(entrance);
  let exit = lastFloor ? 0 : dE.indexOf(Math.max(...dE));
  // vault: a leaf that is neither entrance nor exit
  const leaves = rooms.filter(rm => rm.links.length === 1 && rm.id !== entrance && rm.id !== exit);
  const vault = leaves.length ? r.pick(leaves).id : -1;
  if (vault >= 0) for (const [x, y] of rooms[vault].notch || []){ tiles[y*W + x] = T.FLOOR; roomOf[y*W + x] = vault; }      // the vault stays a whole room, so its gate is the only way in
  // a loop or two between non-vault rooms; a sprawling floor (iq-m5-057) branches and loops more: three tries, a little
  // further apart, and past Grade II always one loop at least (the nearest pair not yet joined)
  const SPR = !!opts.sprawl, nTree = edges.length;
  for (let k = 0; k < (SPR ? 3 : 2); k++){
    const a = r.pick(rooms), b = r.pick(rooms);
    if (a.id === b.id || a.id === vault || b.id === vault || a.links.includes(b.id) || dist(a, b) > (SPR ? 26 : 22)) continue;
    edges.push([a.id, b.id]); a.links.push(b.id); b.links.push(a.id);
  }
  if (SPR && (opts.grade || 1) > 2 && edges.length === nTree){ let best = null;
    for (const a of rooms) for (const b of rooms) if (a.id < b.id && a.id !== vault && b.id !== vault && !a.links.includes(b.id) && (!best || dist(a, b) < best[2])) best = [a, b, dist(a, b)];
    if (best){ edges.push([best[0].id, best[1].id]); best[0].links.push(best[1].id); best[1].links.push(best[0].id); } }
  // carve corridors 2 wide, L-shaped
  // (each corridor keeps the cells it carved, for the sprawl's puzzles and side wings: sim/sprawl.js)
  const carve = (x0, y0, x1, y1) => {
    const hFirst = r.chance(.5), got = [];
    const line = (ax, ay, bx, by) => { const dx = Math.sign(bx - ax), dy = Math.sign(by - ay); let x = ax, y = ay;
      for (;;){ for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (at(x + i, y + j) === T.VOID){ set(x + i, y + j, T.FLOOR); got.push((y + j)*W + x + i); } if (x === bx && y === by) break; x += dx; y += dy; } };
    if (hFirst){ line(x0, y0, x1, y0); line(x1, y0, x1, y1); } else { line(x0, y0, x0, y1); line(x0, y1, x1, y1); }
    return got;
  };
  const edgeList = [];
  for (let e = 0; e < edges.length; e++){ const [a, b] = edges[e], A = rooms[a], B = rooms[b];
    edgeList.push({a, b, loop: e >= nTree, cells: carve(Math.floor(A.cx) - 1, Math.floor(A.cy) - 1, Math.floor(B.cx) - 1, Math.floor(B.cy) - 1)}); }

  // ---------------- the vault's gate: every way into the vault becomes a gate cell
  const gates = [];
  if (vault >= 0){
    const v = rooms[vault];
    // open interior cells of other corridors that clipped through the vault become part of the vault
    for (let y = v.y - 1; y <= v.y + v.h; y++) for (let x = v.x - 1; x <= v.x + v.w; x++){
      const inside = x >= v.x && x < v.x + v.w && y >= v.y && y < v.y + v.h;
      if (inside || at(x, y) !== T.FLOOR) continue;
      // outside ring cell that is floor and touches the room: gate it
      tiles[y*W + x] = T.GATE; gates.push([x, y]);
    }
    v.type = 'vault';
  }

  // ---------------- room roles
  rooms[entrance].type = 'entrance';
  if (lastFloor){ rooms[exit].type = 'boss'; } else rooms[exit].type = 'stairs';
  const free = rooms.filter(rm => rm.type === 'hall');
  r.shuffle(free);
  const keyRoom = vault >= 0 && free.length ? free.shift() : null; if (keyRoom) keyRoom.type = 'key';
  // each room's use suits its size: crypts and guard halls in the big rooms, a shrine, an armoury or a library in a
  // modest one; the same mix as before, matched to size
  const roleOrder = ['shrine', 'armoury', 'crypt', 'guard', 'guard', 'crypt', 'library', 'guard'], roles = free.map((rm, i) => roleOrder[i % roleOrder.length]);
  const roomy = q => q === 'crypt' || q === 'guard' ? 1 : 0;
  roles.sort((a, b) => roomy(b) - roomy(a)); free.slice().sort((a, b) => b.w*b.h - a.w*a.h).forEach((rm, i) => rm.type = roles[i]);

  // stairs down
  let stairs = null;
  if (!lastFloor){ const s = rooms[exit]; const sx = Math.floor(s.cx) - 1, sy = Math.floor(s.cy) - 1; set(sx, sy, T.STAIRS); set(sx + 1, sy, T.STAIRS); stairs = [sx + .5, sy + .5]; }

  // ---------------- furnishing: each room type gets its own furniture, wall dressing and floor wear
  const props = [], deco = [], decals = [], traps = [], foes = [], loot = [];
  // the cells taken, the cells blocked and the cells kept clear, shared with the World Builder engine's placer
  // (src/world/place.js), which puts every piece of furniture on the floor by the catalogue
  const occ = new Uint8Array(W*H), sol = new Uint8Array(W*H), res = new Uint8Array(W*H), key = (x, y) => y*W + x;
  const cellSet = a => ({has: k => !!a[k], add: k => { a[k] = 1; }, delete: k => { a[k] = 0; }});
  const occupied = cellSet(occ), solid = cellSet(sol), reserved = cellSet(res);
  const PL = placer({W, H, tiles, used: occ, block: sol, keep: res, props, deco, decals, view: 'dungeon'});
  const ex = (type, extra) => { const f = furn(type); return f.search ? Object.assign({search: f.search, after: f.after}, extra || {}) : extra; };
  // a piece placed where its own rule chose (why: a reason from src/world/rules.js); (x, y) may lie between cells
  const place = (type, x, y, extra, why) => PL.put(type, Math.floor(x), Math.floor(y), 0, {why: why || 'loose', fx: x, fy: y, extra: ex(type, extra), solid: extra && extra.solid ? true : undefined});
  const inRoom = (rm, x, y) => x >= rm.x && x < rm.x + rm.w && y >= rm.y && y < rm.y + rm.h;
  const isOpen = (x, y) => { const t = at(x, y); return t === T.FLOOR || t === T.STAIRS || t === T.GATE || t === T.WATER; };
  // doorways: room cells with open floor just outside; they and the cells in front of them stay clear
  const doorsOf = rm => { const out = [];
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++)
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if (!inRoom(rm, x + dx, y + dy) && isOpen(x + dx, y + dy)){ out.push([x, y]); break; }
    return out; };
  // a room stays walkable: every open cell can still reach a doorway around the furniture
  const roomOk = (rm, doors) => { const seen = new Set(), q = doors.filter(([x, y]) => !solid.has(key(x, y))).map(([x, y]) => [x, y]);
    q.forEach(([x, y]) => seen.add(key(x, y)));
    while (q.length){ const [x, y] = q.pop(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (!inRoom(rm, nx, ny) || seen.has(k) || solid.has(k) || at(nx, ny) !== T.FLOOR && at(nx, ny) !== T.STAIRS) continue; seen.add(k); q.push([nx, ny]); } }
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const k = key(x, y); if ((at(x, y) === T.FLOOR || at(x, y) === T.STAIRS) && !solid.has(k) && !seen.has(k)) return false; }
    return true; };
  // a solid here would leave a one-cell gap between two blocked cells: heroes squeeze and jam in those
  const blockedAt = (x, y) => solid.has(key(x, y)) || !isOpen(x, y);
  const pinches = (x, y) => { for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){ const nx = x + dx, ny = y + dy; if (blockedAt(nx, ny)) continue;
    if ((blockedAt(nx - 1, ny) && blockedAt(nx + 1, ny)) || (blockedAt(nx, ny - 1) && blockedAt(nx, ny + 1))){ const gx = nx - x, gy = ny - y; if (Math.abs(gx) + Math.abs(gy) === 2 || at(nx + gx, ny + gy) !== T.VOID) return true; } } return false; };
  const tryPut = (rm, doors, type, x, y, extra) => {
    if (!inRoom(rm, x, y)) return null;
    const p = PL.put(type, x, y, 0, {extra: ex(type, extra), solid: extra && extra.solid ? true : undefined}); if (!p) return null;
    if (p.solid && (!roomOk(rm, doors) || pinches(x, y))){ PL.undo(p); return null; }
    return p; };
  const anyCell = (rm, m) => { for (let t = 0; t < 30; t++){ const x = r.int(rm.x + m, rm.x + rm.w - 1 - m), y = r.int(rm.y + m, rm.y + rm.h - 1 - m); if (at(x, y) === T.FLOOR && !occupied.has(key(x, y)) && !reserved.has(key(x, y))) return [x, y]; } return null; };
  const putAny = (rm, doors, type, m, extra) => { for (let t = 0; t < 8; t++){ const c = anyCell(rm, m || 0); if (!c) return null; const p = tryPut(rm, doors, type, c[0], c[1], extra); if (p) return p; } return null; };
  /* wall dressing along a room's back walls, placed the way a builder would: torches spread out along the wall (never
     bunched), other pieces spaced with a gap between them and never the same piece twice in a row. Its own random stream,
     so the dressing never shifts anything else on the floor. */
  const wall = (rm, weights, chanceN, chanceW) => {
    const dr = rng(hashSeed(seed, floor, attempt, 'walls', rm.x, rm.y));
    // through the World Builder engine's placer: torches spread out along the wall, other pieces with a gap either side
    // and never the same piece twice running (src/world/place.js wallDeco)
    const line = (cells, face, density) => PL.wallDeco(cells.filter(([x, y]) => at(x, y) === T.VOID), face, weights, density, dr);
    line(Array.from({length: rm.w}, (_, i) => [rm.x + i, rm.y - 1]), 'L', chanceN);
    line(Array.from({length: rm.h}, (_, i) => [rm.x - 1, rm.y + i]), 'R', chanceW);
  };
  const scatter = (rm, types, frac) => { for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++)
    if (at(x, y) === T.FLOOR && !occupied.has(key(x, y)) && r.chance(frac)) decals.push({c: x, r: y, type: r.weighted(types)}); };

  for (const rm of rooms){
    const doors = doorsOf(rm);
    for (const [x, y] of doors){ reserved.add(key(x, y)); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if (inRoom(rm, x + dx, y + dy)) reserved.add(key(x + dx, y + dy)); }
    if (stairs && rm.id === exit){ const [sx, sy] = [Math.floor(stairs[0]), Math.floor(stairs[1])]; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 2; dx++) reserved.add(key(sx + dx, sy + dy)); }
    const cx = Math.floor(rm.cx), cy = Math.floor(rm.cy), N = rm.y, Wc = rm.x, E = rm.x + rm.w - 1, S2 = rm.y + rm.h - 1;
    if (rm.type === 'entrance') for (let dy = -2; dy <= 1; dy++) for (let dx = -2; dx <= 1; dx++) reserved.add(key(cx + dx, cy + dy));   // where the party arrives
    const corners = [[Wc, N], [E, N], [Wc, S2], [E, S2]];
    switch (rm.type){
      case 'entrance':
        tryPut(rm, doors, 'brazier', Wc, N) || putAny(rm, doors, 'brazier', 0);
        putAny(rm, doors, 'f_sacks', 0); putAny(rm, doors, 'f_rubble_heap', 0);
        if (r.chance(.4)) putAny(rm, doors, 'f_dead', 1);
        wall(rm, [['itorch', 3], ['ibanner', 2], ['web', 1]], .3, .3);
        scatter(rm, [['d_crack', 3], ['d_rubble', 2], ['d_stain', 1]], .14); break;
      case 'crypt': {
        const rows = rm.h >= 5 ? [N + 1, S2 - 1] : [N + 1];
        for (const y of rows) for (let x = Wc + 1; x <= E - 1; x += 2) if (r.chance(.85)) tryPut(rm, doors, r.chance(.65) ? 'f_sarc' : 'f_coffin', x, y);
        for (const [x, y] of corners) if (r.chance(.45)) tryPut(rm, doors, 'f_candelabra', x, y);
        for (let x = Wc; x <= E; x++) if (r.chance(.3)) tryPut(rm, doors, r.chance(.7) ? 'f_urn' : 'f_urn_s', x, N);
        if (r.chance(.3)) putAny(rm, doors, 'f_skulls', 0);
        if (r.chance(.2)) putAny(rm, doors, 'f_dead', 0);
        wall(rm, [['niche', 3], ['web', 2], ['itorch', 1], ['chains', .6]], .45, .4);
        scatter(rm, [['d_bones', 3], ['d_crack', 2], ['d_stain', 1], ['d_rubble', 1], ['d_moss', 1]], .18); break; }
      case 'library':
        for (let x = Wc; x <= E; x++) if (r.chance(.8)) tryPut(rm, doors, 'f_bookcase_l', x, N);
        for (let y = N + 1; y <= S2; y++) if (r.chance(.6)) tryPut(rm, doors, 'f_bookcase_r', Wc, y);
        { const p = tryPut(rm, doors, 'f_desk', cx, cy) || putAny(rm, doors, 'f_desk', 1); if (p) tryPut(rm, doors, 'f_stool', Math.floor(p.x) + 1, Math.floor(p.y)); }
        putAny(rm, doors, 'f_lectern', 1);
        tryPut(rm, doors, 'f_candelabra', E, S2) || putAny(rm, doors, 'f_candelabra', 0);
        decals.push({c: cx, r: cy + 1, type: 'd_rug'});
        wall(rm, [['itorch', 2], ['web', 1]], .25, .25);
        scatter(rm, [['d_papers', 4], ['d_crack', 1]], .16); break;
      case 'armoury':
        for (let x = Wc + 1; x <= E; x += 2) if (r.chance(.75)) tryPut(rm, doors, 'f_rack', x, N);
        for (let y = N + 1; y <= S2; y += 2) if (r.chance(.6)) tryPut(rm, doors, 'istand', Wc, y);
        putAny(rm, doors, 'ianvil', 1); putAny(rm, doors, 'f_barrels', 0); putAny(rm, doors, 'icrate', 0); if (r.chance(.5)) putAny(rm, doors, 'icrate', 0);
        tryPut(rm, doors, 'brazier', E, S2);
        wall(rm, [['iswords', 3], ['ibanner', 2], ['itorch', 2]], .45, .4);
        scatter(rm, [['d_rubble', 2], ['d_crack', 2], ['d_ash', 1]], .12); break;
      case 'guard': {
        // (iq-m5-116; the audit: "neat bunks in tombs"): in a tomb the guard room is the dead's own, coffins along its wall
        for (let x = Wc; x <= E; x += 2) if (r.chance(.7)) tryPut(rm, doors, TOMB(opts) ? (x & 2 ? 'f_coffin' : 'f_sarc') : OPENAIR(opts) ? (x & 2 ? 'f_rack' : 'f_barrels') : 'f_bunk', x, N);      // (a roofless ruin under the sky keeps no beds out in the rain)
        const t = tryPut(rm, doors, 'f_table', cx, cy) || putAny(rm, doors, 'f_table', 1);
        if (t){ const tx = Math.floor(t.x), ty = Math.floor(t.y); tryPut(rm, doors, 'f_stool', tx + 1, ty); tryPut(rm, doors, 'f_stool', tx, ty + 1); }
        tryPut(rm, doors, r.chance(.5) ? 'f_barrels' : 'f_sacks', E, S2) || putAny(rm, doors, 'f_sacks', 0);
        if (r.chance(.6)) tryPut(rm, doors, 'f_rack', Wc, S2);
        putAny(rm, doors, 'brazier', 1);
        wall(rm, [['ibanner', 2], ['itorch', 3], ['iswords', 1], ['chains', 1]], .4, .35);
        scatter(rm, [['d_straw', 4], ['d_stain', 1], ['d_bones', 1]], .2); break; }
      case 'shrine': {
        for (const [dx, dy] of [[-1, 0], [0, 0]]){ const wx = cx + dx, wy = cy + dy + 1; if (at(wx, wy) === T.FLOOR && !reserved.has(key(wx, wy)) && inRoom(rm, wx, wy)){ set(wx, wy, T.WATER); occupied.add(key(wx, wy)); if (!roomOk(rm, doors)){ set(wx, wy, T.FLOOR); occupied.delete(key(wx, wy)); } } }
        const ax = cx; tryPut(rm, doors, 'f_altar', ax, N);
        tryPut(rm, doors, 'f_candelabra', ax - 2, N); tryPut(rm, doors, 'f_candelabra', ax + 2, N);
        tryPut(rm, doors, 'statue', Wc, S2) || putAny(rm, doors, 'statue', 0);
        if (at(ax, N + 1) === T.FLOOR) decals.push({c: ax, r: N + 1, type: 'd_circle'});
        // a cluster of candles on the floor before the altar; in a small shrine, where that spot is wall, the nearest floor
        // of the room instead (it takes no cell: it is walked round, never fought over)
        if (!place('candles', cx - 1.5, cy + 2.4)) for (let rr = 1, done = false; rr <= 3 && !done; rr++) for (let dy = -rr; dy <= rr && !done; dy++) for (let dx = -rr; dx <= rr && !done; dx++){
          const x = cx - 2 + dx, y = cy + 2 + dy; if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr || !inRoom(rm, x, y)) continue;
          done = !!PL.put('candles', x, y, 0, {why: 'loose', fx: x + .5, fy: y + .4, noUse: true}); }
        wall(rm, [['ibanner', 2], ['itorch', 2], ['niche', 1]], .3, .3);
        scatter(rm, [['d_moss', 2], ['d_puddle', 2], ['d_crack', 1]], .12); break; }
      case 'key':
        place('pedestal', cx + .5, cy + .5, {key: true, solid: true}, 'centrepiece');
        tryPut(rm, doors, 'f_candelabra', cx - 1, cy - 1); tryPut(rm, doors, 'f_candelabra', cx + 1, cy - 1);
        decals.push({c: cx, r: cy + 1, type: 'd_rug'});
        for (let x = Wc; x <= E; x++) if (r.chance(.25)) tryPut(rm, doors, 'f_urn', x, N);
        wall(rm, [['ibanner', 3], ['itorch', 2]], .4, .3); break;
      case 'vault':
        place('ichest', cx + .5, cy + .5, {chest: true, solid: true}, 'centrepiece');
        putAny(rm, doors, 'f_gold', 0); putAny(rm, doors, 'f_gold', 0);
        for (let k = 0; k < 2; k++) putAny(rm, doors, 'f_urn_s', 0);
        wall(rm, [['ibanner', 2], ['itorch', 2]], .4, .4);
        scatter(rm, [['d_coins', 3], ['d_crack', 1]], .3); break;
      case 'stairs':
        putAny(rm, doors, 'f_rubble_heap', 0); putAny(rm, doors, 'f_candelabra', 0);
        if (r.chance(.25)) putAny(rm, doors, 'f_dead', 0);
        wall(rm, [['itorch', 3], ['web', 1], ['chains', 1]], .3, .3);
        scatter(rm, [['d_ash', 2], ['d_crack', 2], ['d_rubble', 1]], .15); break;
      case 'boss':
        for (const [x, y] of corners) tryPut(rm, doors, 'f_candelabra', x, y);
        putAny(rm, doors, 'f_skulls', 0); putAny(rm, doors, 'f_skulls', 0); putAny(rm, doors, 'f_rubble_heap', 0);
        decals.push({c: cx, r: cy, type: 'd_circle'});
        wall(rm, [['chains', 3], ['niche', 2], ['itorch', 2]], .5, .5);
        scatter(rm, [['d_stain', 3], ['d_bones', 3], ['d_crack', 2]], .2); break;
    }
    // pillars in big halls
    if (rm.w >= 7 && rm.h >= 6 && ['armoury', 'guard', 'boss', 'entrance', 'stairs'].includes(rm.type)) for (const [px, py] of [[Wc + 1, N + 1], [E - 1, N + 1], [Wc + 1, S2 - 1], [E - 1, S2 - 1]]) if (r.chance(.6)) tryPut(rm, doors, 'ipillar', px, py);
  }
  // corridors: a little wear and the odd cobweb
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){
    if (tiles[y*W + x] !== T.FLOOR || roomOf[y*W + x] >= 0) continue;
    if (r.chance(.07)) decals.push({c: x, r: y, type: r.weighted([['d_crack', 3], ['d_moss', 2], ['d_puddle', 1], ['d_bones', 1], ['d_stain', 1]])});
    if (at(x, y - 1) === T.VOID && r.chance(.04) && !deco.some(q => Math.abs(q.c - x) + Math.abs(q.r - (y - 1)) < 4)) deco.push({c: x, r: y - 1, face: 'L', type: r.pick(['web_l', 'chains_l', 'itorch'])});      // spaced from any other piece
  }
  // traps in corridor cells
  const corridor = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (tiles[y*W + x] === T.FLOOR && roomOf[y*W + x] < 0) corridor.push([x, y]);
  r.shuffle(corridor);
  for (let k = 0; k < Math.min(corridor.length, 2 + floor); k++){ const [x, y] = corridor[k]; traps.push({type: 'spikes', x: x + .5, y: y + .5, seen: false, sprung: 0}); }

  const freeCell = (rm, m) => anyCell(rm, m);
  // enemies by difficulty budget
  const grade = opts.grade || 1;
  for (const rm of rooms){
    if (rm.type === 'entrance' || rm.type === 'vault') continue;
    let budget = rm.type === 'boss' ? 0 : rm.type === 'stairs' ? 0 : rm.type === 'guard' ? 6 : rm.type === 'crypt' ? 5 : 3;
    budget += floor * 1.5;
    while (budget > 0){
      const kind = r.weighted([['skel', 4], ['skel_archer', 2], ['skel_elite', floor > 0 ? 1 + floor : .4]]);
      const cost = kind === 'skel_elite' ? 4 : kind === 'skel_archer' ? 2 : 1.5;
      const p = freeCell(rm, 0); if (!p) break;
      occupied.add(key(p[0], p[1]));
      foes.push({kind, x: p[0] + .5, y: p[1] + .5, room: rm.id, elite: kind === 'skel_elite'});
      budget -= cost;
    }
    // a lieutenant holds the way down on every floor above the last
    if (rm.type === 'stairs' && !lastFloor){ let p = anyCell(rm, 1) || anyCell(rm, 0);
      if (!p) for (let y = rm.y; y < rm.y + rm.h && !p; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (at(x, y) === T.FLOOR && !occupied.has(key(x, y))){ p = [x, y]; break; }
      if (p){ occupied.add(key(p[0], p[1])); foes.push({kind: (opts.lts && opts.lts[floor]) || (floor === 0 ? 'gravecaller' : 'sentinel'), x: p[0] + .5, y: p[1] + .5, room: rm.id, lt: true}); }
      const q = anyCell(rm, 0); if (q){ occupied.add(key(q[0], q[1])); foes.push({kind: 'skel', x: q[0] + .5, y: q[1] + .5, room: rm.id}); } }
    if (rm.type === 'boss'){
      foes.push({kind: opts.final || 'boss', x: rm.cx, y: rm.cy, room: rm.id, boss: true});
      for (const [dx, dy] of [[-2, 1], [2, 1], [0, 2.5]]) foes.push({kind: 'skel', x: rm.cx + dx, y: rm.cy + dy, room: rm.id});
    }
  }
  // hidden caches: a loose flagstone under a wall niche, found only by a hero who spots it (a perception check)
  const niches = r.shuffle(deco.filter(dc => dc.type.startsWith('niche')));
  let caches = 0;
  for (const dc of niches){ if (caches >= 1 + Math.min(2, floor)) break;
    const [c, rr] = dc.face === 'L' ? [dc.c, dc.r + 1] : [dc.c + 1, dc.r];
    if (at(c, rr) !== T.FLOOR || occupied.has(key(c, rr)) || reserved.has(key(c, rr))) continue;
    if (PL.put('gone', c, rr, 0, {extra: {hidden: true, cache: true}})) caches++; }
  // a wandering elite in a corridor on deeper floors
  if (floor > 0 && corridor.length > 10){ const [x, y] = corridor[corridor.length - 1]; foes.push({kind: 'skel_elite', x: x + .5, y: y + .5, room: -1, elite: true}); }

  const done = () => { const block = new Uint8Array(W*H);
    for (const p of props) if (p.solid) block[Math.floor(p.y)*W + Math.floor(p.x)] = 1;
    props.forEach((p, i) => p.id = i);
    return { seed, floor, W, H, tiles, roomOf, block, rooms, entrance, exit, vault, gates, stairs, props, deco, decals, traps, foes, loot, lastFloor, edges: edgeList,
      start: [rooms[entrance].cx, rooms[entrance].cy] }; };
  /* ---------------- dressing: bones, webs, a broken column, a cage, candles heaped on a drum... laid last, from its own
     random stream, so the layout, the foes, the traps and the loot are exactly what they were without it. Solid pieces
     stand only against a back wall, clear of doors, foes and other furniture, and only where the room stays walkable;
     if the floor would no longer pass the connection check, it goes back to how it was. */
  const bare = done();
  if (!DRESS.on || !connected(bare)){ keepLedger('dungeon', seed + '/' + floor, PL, bare); return bare; }
  const n0 = props.length, L0 = PL.ledger.length, dr = rng(hashSeed(seed, floor, attempt, 'dress'));
  const foeAt = new Set(foes.map(f => key(Math.floor(f.x), Math.floor(f.y)))), propAt = new Set(props.filter(p => p.search || p.key || p.chest || p.light).map(p => key(Math.floor(p.x), Math.floor(p.y))));      // keep clear of what is searched, and of other lights
  const lights = props.filter(p => p.light).map(p => [p.x, p.y]);
  const freeAt = (rm, x, y) => inRoom(rm, x, y) && at(x, y) === T.FLOOR && !occupied.has(key(x, y)) && !reserved.has(key(x, y)) && !foeAt.has(key(x, y));
  const crowded = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (propAt.has(key(x + dx, y + dy)) || foeAt.has(key(x + dx, y + dy))) return true; return false; };
  for (const rm of rooms){ if (DRESS.skip && DRESS.skip(rm)) continue;
    const pool = (DRESS_BY[rm.type] || DRESS_BY.hall).slice(), most = 1 + Math.floor(rm.w*rm.h/22), want = dr.int(Math.max(0, most - 1), most), doors = doorsOf(rm);
    for (let k = 0; k < want && pool.length; k++){
      const type = dr.weighted(pool); pool.splice(pool.findIndex(([t]) => t === type), 1);
      const spec = furn(type), cells = [];
      for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){
        if (!freeAt(rm, x, y) || crowded(x, y)) continue;
        const backN = at(x, y - 1) === T.VOID, backW = at(x - 1, y) === T.VOID;
        if (type === 'f_web'){ if (backN && backW) cells.push([x, y]); continue; }          // a web hangs in a back corner
        // solid pieces stand only in a room's corners (dead space nobody fights through; along a wall they cost the party
        // fights, tools/gradetest.mjs), webs in its back corners
        const vN = backN, vS = at(x, y + 1) === T.VOID, vW = backW, vE = at(x + 1, y) === T.VOID;
        if (spec.solid && !((vN || vS) && (vW || vE))) continue;
        if (spec.light && lights.some(([lx, ly]) => Math.hypot(lx - x - .5, ly - y - .5) < 4)) continue;
        cells.push([x, y]); }
      for (const [x, y] of dr.shuffle(cells).slice(0, 6)){
        const p = PL.put(type, x, y, 0, {why: 'dressing'}); if (!p) continue;
        if (p.solid && (!roomOk(rm, doors) || pinches(x, y))){ PL.undo(p); continue; }
        propAt.add(key(x, y)); if (p.light) lights.push([p.x, p.y]); break; } } }
  if (props.length === n0){ keepLedger('dungeon', seed + '/' + floor, PL, bare); return bare; }
  const dressed = done();
  if (connected(dressed)){ keepLedger('dungeon', seed + '/' + floor, PL, dressed); return dressed; }
  props.length = n0; PL.ledger.length = L0; const back = done(); keepLedger('dungeon', seed + '/' + floor, PL, back); return back;
}

/* walkable for pathing; gates are walls until opened */
export { connected };
export function walkable(d, x, y){ const t = d.tiles[y*d.W + x]; return t === T.FLOOR || t === T.STAIRS; }
