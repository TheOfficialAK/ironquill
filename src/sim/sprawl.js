/* Sprawling floors (iq-m5-057; the user's round 2 sign-off, 28 Oct): over a finished floor (sim/dungeon.js) this lays
   side wings that can be skipped (a branch of two to four rooms off the way, with a stash at its end), a secret room
   behind a hidden door, a chasm across a big room with its bridge, a raised dais in the lair and a gallery along a great
   hall's back wall (cosmetic levels: view/world.js lifts what stands on them), and the floor's puzzles (sim/puzzles.js)
   on the way on, across a loop (a shortcut), at the doorways of a sealed side room, or on the chasm's bridge.
   Its own random stream, so the rooms, corridors, furniture and foes beneath are what they were. Every placement is
   checked and undone if it would break the floor: the way down (or to the lair) stays open once the 'way' and 'bridge'
   barriers are passed (they always are: solved, forced or crossed), every room stays reachable with every barrier
   open, and a lost key lies where the party can reach it. A floor nothing fits stays as it was. */
import { rng, hashSeed } from './rng.js';
import { T, LARGE, largeOf } from './dungeon.js';
import { furn } from '../world/catalogue.js';
import { PUZZLES, PZ, planPuzzles, takenBefore, perFloor, pzDC, RIDDLES } from './puzzles.js';

const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
export const SPRAWL = {wingKeep: 3, wingMin: 2, wingMax: 4, secretP: [0, 0, .5, .55, .65, .7, .75, .8, .8, .85, .85], chasmP: .3, chasmKinds: {mine: .75, cave: .8, gate: .65, den: .7}};

function empty(d){ const N = d.W*d.H;
  return Object.assign(d, {elev: d.elev || new Uint8Array(N), chasm: d.chasm || new Uint8Array(N), bridge: d.bridge || new Uint8Array(N), hidden: d.hidden || new Uint8Array(N), thin: d.thin || new Uint8Array(N),
    mouth: d.mouth || new Int8Array(N), puzzles: d.puzzles || [], secrets: d.secrets || [], wings: d.wings || [], chasms: d.chasms || []}); }
function clone(d){ return Object.assign({}, d, {tiles: d.tiles.slice(), roomOf: d.roomOf.slice(), block: d.block.slice(), rooms: d.rooms.map(q => Object.assign({}, q, {links: q.links.slice()})),
  props: d.props.map(p => Object.assign({}, p)), foes: d.foes.map(f => Object.assign({}, f)), traps: d.traps.map(t => Object.assign({}, t)), decals: d.decals.slice(), deco: d.deco.slice(), edges: d.edges}, d.elev ? {elev: d.elev.slice()} : {}); }      // (a grand floor's dais and tiers come with it, iq-m5-126)

export function sprawlFloor(d0, seed, floor, opts, attempt){
  if (!d0.edges) return empty(d0);
  for (let k = 0; k < 3; k++){ const d = empty(clone(d0)); try { if (sprawl(d, seed, floor, opts, attempt, k)) return d; } catch (e){ if (globalThis.__IQ_SPRAWL_THROW) throw e; } }
  return empty(d0);
}

function sprawl(d, seed, floor, opts, attempt, k){
  const LG = largeOf(opts);      // (a truly large floor, from version 7: more side wings, a second secret room)
  const r = rng(hashSeed(seed >>> 0, 'sprawl', floor, attempt, k)), W = d.W, H = d.H, N = W*H, grade = opts.grade || 1, where = opts.where || {kind: 'crypt', terrain: 'farm'};
  const t = d.tiles, xy = i => [i % W, (i / W) | 0], id = (x, y) => y*W + x, inB = (x, y) => x > 1 && y > 1 && x < W - 2 && y < H - 2;
  const R = d.rooms, ent = d.entrance, exit = d.exit, keyRoom = R.findIndex(q => q.type === 'key'), boss = R.findIndex(q => q.type === 'boss');
  const special = q => ['entrance', 'stairs', 'boss', 'vault', 'key', 'secret'].includes(q.type);
  const startI = id(Math.floor(d.start[0]), Math.floor(d.start[1]));
  const solidAt = new Uint8Array(N); for (const p of d.props) if (p.solid) solidAt[id(Math.floor(p.x), Math.floor(p.y))] = 1;
  const busy = () => { const s = new Set(); for (const p of d.props) s.add(id(Math.floor(p.x), Math.floor(p.y))); for (const f of d.foes) s.add(id(Math.floor(f.x), Math.floor(f.y)));
    if (d.stairs) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= (d.stairsW || 2); dx++) s.add(id(Math.floor(d.stairs[0]) + dx, Math.floor(d.stairs[1]) + dy)); return s; };      // (broad stairs in a grand place, iq-m5-126)
  /* the grid's reach from a cell: open floor, and the barriers the test lets through */
  const reach = (from, lets) => { const seen = new Uint8Array(N), q = [from]; seen[from] = 1;
    while (q.length){ const i = q.pop(), x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of N4){ const j = id(x + dx, y + dy); if (seen[j] || solidAt[j]) continue; const v = t[j];
        if (v === T.FLOOR || v === T.STAIRS || (v === T.SEAL && lets(j))){ seen[j] = 1; q.push(j); } } }
    return seen; };
  const sealRole = new Map();      // a barrier cell -> its puzzle
  const roomReached = (seen, q) => { for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (seen[id(x, y)]) return true; return false; };
  /* the floor still works: the way down open past the way and the bridge, every room reachable with all barriers open,
     each lost key where the party can reach it */
  const sound = () => {
    const ways = reach(startI, j => { const p = sealRole.get(j); return p && (p.role === 'way' || p.role === 'bridge'); });
    if (d.stairs){ if (!ways[id(Math.floor(d.stairs[0]), Math.floor(d.stairs[1]))]) return false; }
    else if (boss >= 0 && !roomReached(ways, R[boss])) return false;
    const all = reach(startI, () => true);
    for (const q of R) if (q.type !== 'vault' && q.type !== 'secret' && !roomReached(all, q)) return false;
    if ((opts.gen || 1) >= 3 && d.vault >= 0 && !d.gates.some(([gx, gy]) => N4.some(([dx, dy]) => all[id(gx + dx, gy + dy)]))) return false;      /* (from version 3 nothing laid over the floor cuts the vault off, a chasm across its passage above all: sim/keyguard.js) */
    for (const p of d.puzzles) if (p.keyAt != null){ const own = reach(startI, j => { const o = sealRole.get(j); return o && o !== p && (o.role === 'way' || o.role === 'bridge'); });
      const [kx, ky] = xy(p.keyAt); if (!N8.some(([dx, dy]) => own[id(kx + dx, ky + dy)])) return false; }
    for (const p of d.puzzles){ const a = id(Math.floor(p.at[0]), Math.floor(p.at[1])), b = id(Math.floor(p.far[0]), Math.floor(p.far[1])); if (!all[a] && !all[b]) return false; }
    return true; };
  const put = (type, x, y, extra) => { const f = furn(type), p = Object.assign({type, x: x + .5, y: y + .5}, f.solid ? {solid: true} : {}, f.search ? {search: f.search, after: f.after} : {}, f.light ? {light: f.light} : {}, extra || {}); d.props.push(p); if (p.solid) solidAt[id(x, y)] = 1; return d.props.length - 1; };
  const unput = n => { while (d.props.length > n){ const p = d.props.pop(); if (p.solid) solidAt[id(Math.floor(p.x), Math.floor(p.y))] = 0; } };
  const moveFoes = (cells, home) => { const S = new Set(cells), B = busy(); for (const f of d.foes){ const i = id(Math.floor(f.x), Math.floor(f.y)); if (!S.has(i)) continue;
    let best = null; for (let rr = 1; rr < 6 && !best; rr++) for (let dy = -rr; dy <= rr && !best; dy++) for (let dx = -rr; dx <= rr; dx++){ const j = id(Math.floor(f.x) + dx, Math.floor(f.y) + dy); if (t[j] === T.FLOOR && !S.has(j) && !B.has(j) && !solidAt[j] && (home < 0 || d.roomOf[j] === home || d.roomOf[j] < 0)){ best = j; break; } }
    if (best != null){ const [x, y] = xy(best); f.x = x + .5; f.y = y + .5; B.add(best); } } };
  const clearOn = cells => { const S = new Set(cells); d.traps = d.traps.filter(tp => !S.has(id(Math.floor(tp.x), Math.floor(tp.y))) && !N8.some(([dx, dy]) => S.has(id(Math.floor(tp.x) + dx, Math.floor(tp.y) + dy))));
    d.decals = d.decals.filter(dc => !S.has(id(dc.c, dc.r))); for (let i = d.props.length - 1; i >= 0; i--) if (S.has(id(Math.floor(d.props[i].x), Math.floor(d.props[i].y))) && !d.props[i].key && !d.props[i].chest){ if (d.props[i].solid) solidAt[id(Math.floor(d.props[i].x), Math.floor(d.props[i].y))] = 0; d.props.splice(i, 1); } };
  const freeCell = (q, B, wallSide) => { const out = []; for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++){ const i = id(x, y); if (t[i] !== T.FLOOR || B.has(i) || d.roomOf[i] !== q.id) continue;
      if (wallSide && !N4.some(([dx, dy]) => t[id(x + dx, y + dy)] === T.VOID)) continue; out.push(i); } return out; };
  // the room graph, and the tree from the entrance
  const adj = R.map(() => []); for (const e of d.edges){ adj[e.a].push(e); adj[e.b].push(e); }
  const other = (e, a) => e.a === a ? e.b : e.a;
  const graphReach = (skip) => { const seen = new Set([ent]), q = [ent]; while (q.length){ const a = q.pop(); for (const e of adj[a]) if (e !== skip){ const b = other(e, a); if (!seen.has(b)){ seen.add(b); q.push(b); } } } return seen; };

  /* ---------------- side wings: a branch off the way, its rooms beyond one corridor (its mouth) */
  { const tree = d.edges.filter(e => !e.loop), par = new Map([[ent, null]]), q = [ent], kids = R.map(() => []);
    while (q.length){ const a = q.shift(); for (const e of tree) if (e.a === a || e.b === a){ const b = other(e, a); if (!par.has(b)){ par.set(b, e); kids[a].push(b); q.push(b); } } }
    const sub = a => { const out = [a]; for (let i = 0; i < out.length; i++) out.push(...kids[out[i]]); return out; };
    const loopTouch = new Set(); for (const e of d.edges) if (e.loop){ loopTouch.add(e.a); loopTouch.add(e.b); }
    const cands = []; for (const [a, e] of par){ if (!e || a === ent) continue; const S = sub(a);
      if (S.length < SPRAWL.wingMin || S.length > SPRAWL.wingMax + (opts.big || 0) + (LG ? 1 : 0) || S.some(b => special(R[b]) || loopTouch.has(b)) || !e.cells.length) continue; cands.push({root: a, rooms: S, e}); }
    r.shuffle(cands); const want = (grade >= 5 && R.length >= 16 ? 2 : grade >= 2 ? 1 : 0) + (opts.big || 0) + LARGE.wings[LG], used = new Set();      // (one more for each step of a bigger Company's floor, iq-m5-093)
    const cx0 = R.reduce((s, q) => s + q.cx, 0)/R.length, cy0 = R.reduce((s, q) => s + q.cy, 0)/R.length;
    for (const c of cands){ if (d.wings.length >= want) break; if (c.rooms.some(b => used.has(b))) continue;
      const wid = d.wings.length, mx = c.rooms.reduce((s, b) => s + R[b].cx, 0)/c.rooms.length - cx0, my = c.rooms.reduce((s, b) => s + R[b].cy, 0)/c.rooms.length - cy0;
      const dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'east' : 'west') : (my > 0 ? 'south' : 'north');
      for (const i of c.e.cells) d.mouth[i] = wid + 1; for (const b of c.rooms){ R[b].wing = wid; used.add(b); }
      // a side wing is quieter than the way on: a third of its foes are kept (SPRAWL.wingKeep) (its fights are the price of its stash,
      // not a second floor's worth: tools/gradetest.mjs)
      { let k = 0; const keep = SPRAWL.wingKeep; d.foes = d.foes.filter(f => !(f.room >= 0 && c.rooms.includes(f.room) && !f.lt && !f.boss && (!keep || (k++ % keep !== 0)))); }
      // the wing's end keeps a stash: what makes the side passage worth the time
      const end = R[c.rooms[c.rooms.length - 1]], cells = freeCell(end, busy(), true), n0 = d.props.length;
      if (cells.length){ const [x, y] = xy(r.pick(cells)); put('pz_stash', x, y, {search: 'stash', after: 'pz_stash_open', wingStash: wid}); }
      d.wings.push({id: wid, rooms: c.rooms, mouth: c.e.cells.slice(), dir, stash: d.props.length > n0}); } }

  /* ---------------- a secret room behind a hidden door, found by sharp eyes (or by a puzzle's mechanism) */
  if (r() < Math.min(.95, (SPRAWL.secretP[grade] || 0) + .1*(opts.big || 0) + (LG ? .4 : 0))){ const want = 1 + ((opts.big || 0) >= 2 ? 1 : 0) + (LG ? LARGE.secrets : 0);
    for (let tries = 0; tries < 90 && d.secrets.length < want; tries++){
      const q = R[r.int(0, R.length - 1)]; if (q.type === 'vault' || q.type === 'secret' || q.type === 'boss' || q.wing != null) continue;
      const sw = r.int(3, 4), sh = r.int(3, 4), side = r.int(0, 3); let dx0, dy0, rx, ry;
      if (side === 0){ dx0 = r.int(q.x + 1, q.x + q.w - 2); dy0 = q.y - 1; rx = dx0 - (sw >> 1); ry = q.y - 1 - sh; }
      else if (side === 1){ dx0 = r.int(q.x + 1, q.x + q.w - 2); dy0 = q.y + q.h; rx = dx0 - (sw >> 1); ry = q.y + q.h + 1; }
      else if (side === 2){ dy0 = r.int(q.y + 1, q.y + q.h - 2); dx0 = q.x - 1; ry = dy0 - (sh >> 1); rx = q.x - 1 - sw; }
      else { dy0 = r.int(q.y + 1, q.y + q.h - 2); dx0 = q.x + q.w; ry = dy0 - (sh >> 1); rx = q.x + q.w + 1; }
      const door = id(dx0, dy0), inner = side === 0 ? id(dx0, dy0 + 1) : side === 1 ? id(dx0, dy0 - 1) : side === 2 ? id(dx0 + 1, dy0) : id(dx0 - 1, dy0);
      if (!inB(rx - 1, ry - 1) || !inB(rx + sw, ry + sh) || t[door] !== T.VOID || t[inner] !== T.FLOOR || d.roomOf[inner] !== q.id) continue;
      let ok = true; for (let y = ry - 1; y <= ry + sh && ok; y++) for (let x = rx - 1; x <= rx + sw; x++){ const i = id(x, y); if (i === door) continue; if (t[i] !== T.VOID){ ok = false; break; } }
      for (const [dx, dy] of N8){ const j = id(dx0 + dx, dy0 + dy); if (j !== inner && d.roomOf[j] !== q.id && t[j] !== T.VOID && !(j >= 0 && ((j % W) >= rx && (j % W) < rx + sw && ((j / W) | 0) >= ry && ((j / W) | 0) < ry + sh))) ok = false; }
      if (!ok) continue;
      const sid = R.length, cells = [];
      for (let y = ry; y < ry + sh; y++) for (let x = rx; x < rx + sw; x++){ const i = id(x, y); t[i] = T.FLOOR; d.roomOf[i] = sid; d.hidden[i] = 1; cells.push(i); }
      d.hidden[door] = 1; d.deco = d.deco.filter(dc => id(dc.c, dc.r) !== door);
      R.push({id: sid, x: rx, y: ry, w: sw, h: sh, cx: rx + sw/2, cy: ry + sh/2, type: 'secret', links: [], shape: 'cell'});
      const mid = id(rx + (sw >> 1), ry + (sh >> 1)), [mx, my] = xy(mid); put('pz_stash', mx, my, {search: 'stash', after: 'pz_stash_open', secret: true});
      for (const [x, y] of [[rx, ry], [rx + sw - 1, ry + sh - 1]]) if (r() < .7 && id(x, y) !== mid) put(r() < .5 ? 'f_urn' : 'f_urn_s', x, y);
      if (r() < .6) d.decals.push({c: rx + sw - 1, r: ry, type: 'd_bones'}); d.decals.push({c: mx, r: my + (my + 1 < ry + sh ? 1 : 0), type: 'd_coins'});
      d.secrets.push({id: d.secrets.length, room: sid, door, inner, from: q.id, cells, found: false}); } }

  /* ---------------- the floor's puzzles (planned first: a bridge wants a chasm) */
  const plan = planPuzzles({seed, floor, grade, floors: opts.floors || 1, where, weather: opts.weather, avoid: opts.pzAvoid || [], big: opts.big || 0,
    taken: takenBefore({seed, floor, grade, floors: opts.floors || 1, where, weather: opts.weather, avoid: opts.pzAvoid || [], big: opts.big || 0})});
  const n = perFloor(grade, floor, opts.floors || 1, opts.big || 0), wantBridge = plan.slice(0, n + 1).some(q => q.kind === 'bridge');

  /* ---------------- a chasm across a big room, with its bridge */
  let chasm = null;
  if (grade >= 2 && opts.film !== 'water' && (wantBridge || (LG && where.kind !== 'tower') || r() < (SPRAWL.chasmKinds[where.kind] || SPRAWL.chasmP))){
    // (a grand place's chasm is wider, and its bridge longer: BW cells across, iq-m5-126)
    const BW = 2 + (d.grand || 0) + (LG ? 1 : 0), bs = [...Array(BW).keys()];
    const pool = r.shuffle(R.filter(q => !special(q) && q.type !== 'shrine' && q.wing == null && q.shape !== 'cell' && (!q.set || q.court) && !q.round && ((q.w >= 6 + BW && q.h >= 5) || (q.h >= 6 + BW && q.w >= 5))));
    if (LG && r() < .7) pool.sort((a, b) => (b.court ? 1 : 0) - (a.court ? 1 : 0));      // (more often than not the great hall itself is parted by it, and the way on goes over its long bridge)
    for (const q of pool){ const across = q.w >= q.h, band = [], bridge = [];
      const b0 = across ? q.x + (q.w >> 1) - (BW >> 1) : q.y + (q.h >> 1) - (BW >> 1), m0 = across ? Math.floor(q.cy) - 1 : Math.floor(q.cx) - 1;
      for (let a = (across ? q.y : q.x); a < (across ? q.y + q.h : q.x + q.w); a++) for (const b of bs.map(k => b0 + k)){ const i = across ? id(b, a) : id(a, b);
        if (t[i] !== T.FLOOR || d.roomOf[i] !== q.id) continue; (a === m0 || a === m0 + 1 ? bridge : band).push(i); }
      if (bridge.length !== 2*BW || band.length < 2*BW) continue;
      const keep = band.map(i => [i, t[i], d.roomOf[i]]), n0 = d.props.length, foes0 = d.foes.map(f => [f.x, f.y]), tr0 = d.traps.slice(), dc0 = d.decals.slice(), pr0 = d.props.slice(), sol0 = solidAt.slice();
      const endCells = across ? [id(b0 - 1, m0), id(b0 - 1, m0 + 1), id(b0 + BW, m0), id(b0 + BW, m0 + 1)] : [id(m0, b0 - 1), id(m0 + 1, b0 - 1), id(m0, b0 + BW), id(m0 + 1, b0 + BW)];      // where the bridge is stepped onto: kept clear
      if (endCells.some(i => t[i] !== T.FLOOR)) continue;
      clearOn([...band, ...bridge, ...endCells]); moveFoes([...band, ...bridge, ...endCells], q.id);
      for (const i of band){ t[i] = T.VOID; d.roomOf[i] = -1; d.chasm[i] = 1; } for (const i of bridge){ d.bridge[i] = 1; d.thin[i] = 1; }
      if (!sound()){ for (const [i, v, ro] of keep){ t[i] = v; d.roomOf[i] = ro; d.chasm[i] = 0; } for (const i of bridge){ d.bridge[i] = 0; d.thin[i] = 0; }
        d.props.length = 0; d.props.push(...pr0); d.traps = tr0; d.decals = dc0; d.foes.forEach((f, j) => { [f.x, f.y] = foes0[j]; }); solidAt.set(sol0); void n0; continue; }
      const mA = across ? [b0 - 1 + .5, m0 + 1] : [m0 + 1, b0 - 1 + .5], mB = across ? [b0 + BW + .5, m0 + 1] : [m0 + 1, b0 + BW + .5];
      chasm = {room: q.id, band, bridge, ends: [mA, mB], across}; d.chasms.push(chasm); q.chasm = true; break; } }

  /* ---------------- a dais in the lair and a gallery along a great hall's back wall (cosmetic: view/world.js) */
  if (boss >= 0){ const q = R[boss], cx = Math.floor(q.cx), cy = Math.floor(q.cy); for (let y = cy - 2; y <= cy + 1; y++) for (let x = cx - 2; x <= cx + 1; x++) if (t[id(x, y)] === T.FLOOR) d.elev[id(x, y)] = 1; }
  for (const q of R) if (q.shape === 'great' && q.type !== 'vault' && q.type !== 'boss' && !q.chasm && !q.set && q.form !== 'tiered' && r() < .7){ const rows = q.h >= 10 ? 2 : 1;
    for (let y = q.y; y < q.y + rows; y++) for (let x = q.x; x < q.x + q.w; x++) if (t[id(x, y)] === T.FLOOR && d.roomOf[id(x, y)] === q.id) d.elev[id(x, y)] = 1; q.gallery = true; }

  /* ---------------- placing each puzzle */
  const dist0 = (() => { const D = new Int32Array(N).fill(-1), q = [startI]; D[startI] = 0; for (let qi = 0; qi < q.length; qi++){ const i = q[qi], x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of N4){ const j = id(x + dx, y + dy); if (D[j] < 0 && (t[j] === T.FLOOR || t[j] === T.STAIRS || t[j] === T.SEAL)){ D[j] = D[i] + 1; q.push(j); } } } return D; })();
  // a cut straight across a corridor this edge carved, wall to wall (the corridor's whole width: 2 in the small places,
  // up to 5 or 6 in the grand ones, iq-m5-126), with corridor either side
  const cutOf = e => { const S = new Set(e.cells), F = i => t[i] === T.FLOOR && d.roomOf[i] < 0, V = i => t[i] === T.VOID, out = [];
    const cw = e.w || 2, span = (x, y, dx, dy) => { const c = []; let k = 0; for (; k <= cw; k++){ const j = id(x + dx*k, y + dy*k); if (!F(j) || !S.has(j)) break; c.push(j); } return c.length === cw && V(id(x + dx*k, y + dy*k)) ? c : null; };
    for (const i of e.cells){ const [x, y] = xy(i);
      if (F(i) && V(id(x, y - 1))){ const c = span(x, y, 0, 1); if (c && c.every(j => F(j - 1) && F(j + 1))){ const m = y + c.length/2;
        out.push({cells: c, A: [x - 1 + .5, m], B: [x + 1 + .5, m], F: [x + .5, m], ax: [1, 0]}); } }
      if (F(i) && V(id(x - 1, y))){ const c = span(x, y, 1, 0); if (c && c.every(j => F(j - W) && F(j + W))){ const m = x + c.length/2;
        out.push({cells: c, A: [m, y - 1 + .5], B: [m, y + 1 + .5], F: [m, y + .5], ax: [0, 1]}); } } }
    return out.length ? out[out.length >> 1] : null; };
  const pathRooms = (() => { const goal = d.stairs ? exit : boss; const prev = new Map([[ent, null]]), q = [ent];
    while (q.length){ const a = q.shift(); for (const e of adj[a]){ const b = other(e, a); if (!prev.has(b)){ prev.set(b, e); q.push(b); } } }
    const out = []; let c = goal; while (c != null && prev.get(c)){ const e = prev.get(c); out.push(e); c = other(e, c); } return out; })();
  const wayEdges = pathRooms.filter(e => !graphReach(e).has(d.stairs ? exit : boss)), lairDoor = !d.stairs && boss >= 0 && !!opts.sprawl;      // (pathRooms runs from the end back to the way in)
  const loopEdges = d.edges.filter(e => e.loop && !(R[e.a].wing != null || R[e.b].wing != null));
  const leaves = R.filter(q => !special(q) && !q.chasm && adj[q.id].length === 1 && q.shape !== 'arena');
  const usedE = new Set(), usedR = new Set();
  const pref = i => grade <= 1 ? ['room', 'way'] : i === 0 ? ['way', 'room', 'shortcut'] : i === 1 ? ['room', 'shortcut', 'way'] : ['shortcut', 'room', 'way'];
  let ways = 0;
  const near = (p, mk) => { // devices on the approach side, near the barrier: levers and the sluice on walls, statues in a room against a wall
    const [ax, ay] = [Math.floor(p.at[0]), Math.floor(p.at[1])], cut = new Set(p.cells), B = busy(), seen = new Map([[id(ax, ay), 0]]), q = [id(ax, ay)], out = [];
    for (let qi = 0; qi < q.length; qi++){ const i = q[qi], [x, y] = xy(i), dd = seen.get(i); if (dd > 6) continue;
      for (const [dx, dy] of N4){ const j = id(x + dx, y + dy); if (seen.has(j) || cut.has(j) || !(t[j] === T.FLOOR)) continue; seen.set(j, dd + 1); q.push(j); } }
    for (const [i, dd] of seen){ if (dd < 2 || B.has(i) || solidAt[i] || d.hidden[i] || d.bridge[i]) continue; const [x, y] = xy(i);
      if (!N4.some(([dx, dy]) => t[id(x + dx, y + dy)] === T.VOID && !d.chasm[id(x + dx, y + dy)])) continue;
      if (mk === 'statue' && d.roomOf[i] < 0) continue;
      if (N8.some(([dx, dy]) => cut.has(id(x + dx, y + dy)))) continue;
      out.push([i, dd]); }
    return out.sort((a, b) => a[1] - b[1]).map(([i]) => i); };
  // a statue in a grand floor's set piece never parts its hall in two (iq-m5-130): the hall's own floor still one piece
  const splits = (i, more) => { const rm = R[d.roomOf[i]]; if (!rm || !rm.set) return false; const off = new Set([i, ...more]), cells = [];
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const k = id(x, y); if (d.roomOf[k] === rm.id && (t[k] === T.FLOOR || t[k] === T.STAIRS) && !solidAt[k] && !off.has(k)) cells.push(k); }
    if (!cells.length) return false; const S = new Set(cells), seen = new Set([cells[0]]), st = [cells[0]];
    while (st.length){ const k = st.pop(); for (const j of [k + 1, k - 1, k + W, k - W]) if (S.has(j) && !seen.has(j)){ seen.add(j); st.push(j); } }
    return seen.size < cells.length; };
  const tryPlace = (q, role, slot) => {
    const P = PUZZLES[q.kind], pid = d.puzzles.length, p = {id: pid, kind: q.kind, variant: q.variant, role, look: P.look, state: 'shut', dc: pzDC(grade, floor), cells: [], devs: []};
    if (q.riddle != null) p.riddle = (q.riddle + floor*5) % RIDDLES.length;
    const wx = opts.weather && opts.weather.k; if (wx === 'frost' && ['levers', 'bars', 'statues'].includes(q.kind)) p.wxHard = 2; if ((wx === 'fog' || wx === 'mist') && q.kind === 'plates') p.wxHard = 2;
    if (role === 'way' || role === 'shortcut'){ const c = cutOf(slot); if (!c) return null; p.cells = c.cells;
      const dA = dist0[id(Math.floor(c.A[0]), Math.floor(c.A[1]))], dB = dist0[id(Math.floor(c.B[0]), Math.floor(c.B[1]))], aFirst = dA >= 0 && (dB < 0 || dA <= dB);
      p.at = aFirst ? c.A : c.B; p.far = aFirst ? c.B : c.A; p.front = c.F; }
    else if (role === 'room'){ const rm = slot, ring = []; for (let y = rm.y - 1; y <= rm.y + rm.h; y++) for (let x = rm.x - 1; x <= rm.x + rm.w; x++){ const inside = x >= rm.x && x < rm.x + rm.w && y >= rm.y && y < rm.y + rm.h; if (!inside && t[id(x, y)] === T.FLOOR && d.roomOf[id(x, y)] < 0) ring.push(id(x, y)); }
      if (!ring.length || ring.length > Math.max(4, ((d.widths && d.widths.side) || 2) + 2)) return null; p.cells = ring; p.room = rm.id;      // (a wider doorway in a grand place, iq-m5-126: the barrier spans it all)
      let ok = false; for (const s of ring){ const [x, y] = xy(s); for (const [dx, dy] of N4){ const o = id(x + dx, y + dy), [ox, oy] = xy(o); const inside = ox >= rm.x && ox < rm.x + rm.w && oy >= rm.y && oy < rm.y + rm.h;
          if (!inside && t[o] === T.FLOOR && !ring.includes(o) && dist0[o] >= 0){ const iin = id(x - dx, y - dy); p.at = [ox + .5, oy + .5]; p.front = [x + .5, y + .5]; p.far = [x - dx + .5, y - dy + .5]; ok = t[iin] === T.FLOOR || true; break; } } if (p.at) break; }
      if (!ok) return null; }
    else if (role === 'bridge'){ if (!chasm) return null; p.cells = chasm.bridge.slice(); const [A, B] = chasm.ends, dA = dist0[id(Math.floor(A[0]), Math.floor(A[1]))], dB = dist0[id(Math.floor(B[0]), Math.floor(B[1]))];
      const aFirst = dA >= 0 && (dB < 0 || dA <= dB); p.at = aFirst ? A : B; p.far = aFirst ? B : A; p.front = [(A[0] + B[0])/2, (A[1] + B[1])/2]; p.room = chasm.room; }
    if (!p.at) return null;
    const away = [p.far[0] - p.at[0], p.far[1] - p.at[1]], al = Math.hypot(...away) || 1; p.away = [away[0]/al, away[1]/al];
    const n0 = d.props.length, keep = p.cells.map(i => [i, t[i]]), tr0 = d.traps.slice(), dc0 = d.decals.slice(), pr0 = d.props.slice(), sol0 = solidAt.slice(), fo0 = d.foes.map(f => [f.x, f.y]);
    const undo = () => { for (const [i, v] of keep){ t[i] = v; sealRole.delete(i); d.thin[i] = d.bridge[i] ? 1 : 0; } d.props.length = 0; d.props.push(...pr0); d.traps = tr0; d.decals = dc0; solidAt.set(sol0); d.foes.forEach((f, j) => { [f.x, f.y] = fo0[j]; }); d.puzzles.length = pid; return null; };
    clearOn(p.cells); moveFoes(p.cells, -1);
    for (const i of p.cells){ t[i] = T.SEAL; sealRole.set(i, p); if (P.look === 'water' || P.look === 'bridge') d.thin[i] = 1; }
    d.puzzles.push(p);
    // the devices: three levers or statues, a sluice wheel
    if (P.device){ const want = P.device === 'pz_sluice' ? 1 : (grade >= 5 ? 4 : 3) - (P.device === 'statue' ? 1 : 0), spots = near(p, P.device), got = [];
      for (const i of spots){ if (got.length >= want) break; if (got.some(j => Math.abs((j % W) - (i % W)) + Math.abs(((j / W) | 0) - ((i / W) | 0)) < 2)) continue; if (P.device === 'statue' && splits(i, got)) continue; got.push(i); }
      if (got.length < want) return undo();
      for (const i of got){ const [x, y] = xy(i); p.devs.push(put(P.device, x, y, {dev: pid, i: p.devs.length})); } }
    // a lost key: on a dead warden in a room the party can reach before it
    if (P.how === 'key'){ const own = reach(startI, j => { const o = sealRole.get(j); return o && o !== p && (o.role === 'way' || o.role === 'bridge'); }), B = busy();
      const rooms = R.filter(qq => qq.type !== 'vault' && qq.type !== 'secret' && qq.id !== p.room && roomReached(own, qq) && qq.id !== ent), cells = [];
      for (const qq of r.shuffle(rooms.slice())){ for (const i of freeCell(qq, B, false)) if (own[i]){ cells.push(i); break; } if (cells.length) break; }
      if (!cells.length) return undo(); const [x, y] = xy(cells[0]); const ki = put(P.variants[q.variant].holder || 'f_dead', x, y, {pzKey: pid}); d.props[ki].search = 'dead'; p.keyAt = cells[0]; p.keyProp = ki; }
    // a sealed side room keeps a stash
    if (role === 'room'){ const rm = R[p.room], cells = freeCell(rm, busy(), false); if (cells.length){ const [x, y] = xy(r.pick(cells)); put('pz_stash', x, y, {search: 'stash', after: 'pz_stash_open', pzRoom: pid}); } }
    if (!sound()) return undo();
    return p; };
  let placed = 0;
  for (let qi = 0; qi < plan.length && placed < n; qi++){ const q = plan[qi], P = PUZZLES[q.kind];
    const roles = (P.roles.includes('bridge') ? ['bridge'] : pref(placed)).filter(ro => P.roles.includes(ro) && !(ro === 'way' && ways >= 1));
    let got = null;
    for (const role of roles){
      // (on the lair's floor a barrier on the way stands at the lair's door, the nearest the lair it can be cut, so the party
      // meets it last with the rest of the floor behind it, never sent back across the floor: iq-m5-142)
      const slots = role === 'way' ? (lairDoor ? wayEdges.filter(e => !usedE.has(e)) : r.shuffle(wayEdges.filter(e => !usedE.has(e)))) : role === 'shortcut' ? r.shuffle(loopEdges.filter(e => !usedE.has(e))) : role === 'room' ? r.shuffle(leaves.filter(q2 => !usedR.has(q2.id))) : chasm && !usedR.has('bridge') ? ['bridge'] : [];
      for (const s of slots){ got = tryPlace(q, role, s); if (got){ if (role === 'room') usedR.add(s.id); else if (role === 'bridge') usedR.add('bridge'); else usedE.add(s); if (role === 'way') ways++; break; } }
      if (got) break; }
    if (got) placed++; }
  // a wing's own puzzle: none; a puzzle inside a wing's rooms is fine (it is found only if the party goes in)
  d.props.forEach((p, i) => p.id = i);
  d.block = new Uint8Array(N); for (const p of d.props) if (p.solid) d.block[Math.floor(p.y)*W + Math.floor(p.x)] = 1;
  return sound();
}
