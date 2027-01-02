/* A dungeon's doorways as the party finds them, its vault's chest as they leave it (world growth 3; the user, 23 Dec:
   "more in each place"), view only: read from the run, never changing it. A built dungeon's rooms take a doorway
   (view/doorart.js) at some of their mouths, seeded by the floor and the cell, the same on a replay: a store or a vault
   was broken into, a guard room or the hall before the lair keeps a portcullis, the lair its two leaves, a mine only its
   props. The sim sees and walks through every mouth, so no leaf is ever drawn shut: they stand ajar, and swing back flat
   along the passage's walls as the first hero or foe comes near. Natural places have none, nor the Unending's bands.
   Never at a secret room or a hidden way (nothing gives them away), a puzzle's barrier, a trap, a chasm, a stair or a
   ledge; a night's camp's barricade stands in its place (dundress.js giveWay). */
import { seenCells } from './lairlife.js';
import { T } from '../sim/dungeon.js';
import { faced } from '../world/catalogue.js';
import { art, artReady, artSteps } from './propart.js';
import { doorLook, leafLook, DOOR_FRAMES, CHEST_FRAMES, DOOR_N } from './doorart.js';
import { GATE_STYLES, gateStyle } from './gateart.js';
import { dressKind, roomRole, isDungeon, giveWay } from './dundress.js';
export const DUNDOORS = {on: true, share: .55, near: 2.4, secs: .7, chest: .6, budget: 3};
/* the kinds of place built with doors (view/dundress.js dressKind); every other is natural, or a band of the Unending */
export const DOORED = new Set(['crypt', 'cult', 'sewer', 'mine', 'fey', 'forge', 'frost', 'fort', 'temple']);
const hv = (x, y, k) => { let h = Math.imul(x + 53, 374761393) ^ Math.imul(y + 29, 668265263) ^ Math.imul((k | 0) + 11, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
/* outward from the room by the doorway's turn: its face (+y as built) is to the room */
const OUT = [[0, -1], [-1, 0], [0, 1], [1, 0]];
const PLANS = new WeakMap(), SWUNG = new WeakMap(), LID = new WeakMap(), PAINTING = new Map();
function kindFor(role, n, dk, u){ if (dk === 'mine') return 'bare'; if (n > 3) return u < .6 ? 'raised' : 'bare'; if (role === 'boss') return 'leaves';
  const w = role === 'store' || role === 'vault' ? [.35, .5, 0, .15] : role === 'guard' || role === 'ante' ? [.45, .1, .4, .05] : [.5, .2, .1, .2];
  let q = u; for (let i = 0; i < 4; i++){ q -= w[i]; if (q < 0) return ['leaves', 'broken', 'raised', 'bare'][i]; } return 'leaves'; }
/* every doorway of a floor: {x, y (its frame's corner), n, rot, room, kind, cells, back (the cells its leaves lie in)} */
export function planDoors(d, where){ const out = [], dk = dressKind(where); if (!DOORED.has(dk) || (where && where.rift)) return out;
  const W = d.W, H = d.H, at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? T.VOID : d.tiles[y*W + x], bad = new Set(), taken = new Set(), mark = (x, y, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) bad.add((Math.floor(y) + b)*W + Math.floor(x) + a); };
  for (const t of d.traps || []) mark(t.x, t.y, 0); for (const p of d.puzzles || []) for (const c of p.cells || []) mark(c % W, (c/W) | 0, 1); for (const [x, y] of d.gates || []) mark(x, y, 1);
  for (const s of [d.stairs, d.start]) if (s) mark(s[0], s[1], 1); for (const p of d.props || []) mark(p.x, p.y, 0);
  const no = i => bad.has(i) || taken.has(i) || ['chasm', 'bridge', 'thin', 'elev', 'hidden', 'block'].some(k => d[k] && d[k][i]);
  const secret = new Set((d.secrets || []).map(s => s.room)), free = (x, y) => at(x, y) === T.FLOOR && !no(y*W + x);
  for (const rm of d.rooms){ if (rm.type === 'secret' || secret.has(rm.id)) continue; const role = roomRole(d, rm);
    for (let rot = 0; rot < 4; rot++){ const [ox, oy] = OUT[rot], ax = oy ? 1 : 0, ay = ox ? 1 : 0;      // along the wall
      const mouth = (x, y) => at(x, y) === T.FLOOR && d.roomOf[y*W + x] < 0 && at(x - ox, y - oy) === T.FLOOR && d.roomOf[(y - oy)*W + x - ox] === rm.id;
      for (let y = Math.max(1, rm.y - 1); y <= Math.min(H - 2, rm.y + rm.h); y++) for (let x = Math.max(1, rm.x - 1); x <= Math.min(W - 2, rm.x + rm.w); x++){
        if (!mouth(x, y) || mouth(x - ax, y - ay)) continue; let n = 1; while (mouth(x + ax*n, y + ay*n)) n++;
        if (n < DOOR_N[0] || n > DOOR_N[1] || at(x - ax, y - ay) !== T.VOID || at(x + ax*n, y + ay*n) !== T.VOID) continue;
        let ok = true, deep = true; const cells = [], back = [];
        for (let k = 0; k < n; k++){ const cx = x + ax*k, cy = y + ay*k; cells.push(cy*W + cx); back.push((cy + oy)*W + cx + ox); if (!free(cx, cy)) ok = false; if (!free(cx + ox, cy + oy) || d.roomOf[(cy + oy)*W + cx + ox] >= 0) deep = false; }
        if (!ok || role !== 'boss' && hv(x, y, d.seed | 0) >= DUNDOORS.share) continue;
        if (at(x - ax + ox, y - ay + oy) !== T.VOID || at(x + ax*n + ox, y + ay*n + oy) !== T.VOID) deep = false;      // (no wall for the leaves to lie on: the passage turns at once)
        let kind = kindFor(role, n, dk, hv(x, y, (d.seed | 0) + 1)); if (!deep && (kind === 'leaves' || kind === 'broken')) kind = n > 2 ? 'raised' : 'bare';
        for (const i of cells.concat(back)) taken.add(i);
        out.push({x, y, n, rot, room: rm.id, kind, cells, back, ax, ay, ox, oy}); } } }
  return out; }
export function doorsOf(d, where){ let L = PLANS.get(d); if (!L) PLANS.set(d, L = planDoors(d, where)); return L; }
/* a doorway's two leaves: [corner x, y, side, form], the left one (built on the wall at x 0) where its turn takes it */
export function leavesOf(D){ const back = Math.min(0, D.ox + D.oy), last = D.n - 1, leftAt = D.rot === 0 || D.rot === 3 ? 0 : last;
  return [0, 1].map(side => { const k = side ? last - leftAt : leftAt; return [D.x + D.ax*k + (D.ox ? back : 0), D.y + D.ay*k + (D.oy ? back : 0), side, D.kind === 'leaves' ? 'whole' : side ? 'boards' : 'torn', k]; }); }
/* a painting asked for a few milliseconds a frame; until it is done, the one before it (so a door never blinks) */
function painted(t0, id, v, pose){ if (artReady(id, v, null, null, pose)) return art(id, v, null, null, pose); const k = id + ':' + v + ':' + pose; let it = PAINTING.get(k); if (!it) PAINTING.set(k, it = artSteps(id, v, null, null, pose));
  while (performance.now() - t0 < DUNDOORS.budget) if (it.next().done){ PAINTING.delete(k); return art(id, v, null, null, pose); }
  for (let p = pose - 1; p >= 0; p--) if (artReady(id, v, null, null, p)) return art(id, v, null, null, p); return null; }
/* the doorways and the vault's chest this frame, as the dungeon's buildings (src/main.js); chest: the prop drawn here, so
   view/world.js leaves its old picture out */
/* what frightened monsters heaped across a doorway (sim/cowed.js), a piece less for every few blows it takes; a table on its
   side, crates and sacks, each doorway its own */
/* the bars of a floor of two ways (sim/split.js): down, or wound up, each facing the floor it is worked from */
function splitBars(run){ const d = run.d, X = d.split, out = []; for (const s of [1, 2]){ const [x, y] = X.bars[s], i = (y | 0)*d.W + (x | 0); if (run.explored[i]) out.push({x: x | 0, y: y | 0, B: art('kx_bar', faced(X.up[s] ? 1 : 0, X.face[s])), a: 1, birds: 0}); } return out; }
/* what a master of the legendary dungeon has set going, where somebody must see to it (sim/karnmasters.js) */
const POST_LOOK = {door: 0, chain: 1, sluice: 2};
export function postBuildings(run){ return (run.posts || []).map(p => ({x: p.x | 0, y: p.y | 0, B: art('kx_post', faced(POST_LOOK[p.kind]*4 + (p.done ? 3 : Math.min(2, Math.floor(p.held/p.hold*3))), p.side === 1 ? 1 : 0)), a: 1, birds: 0, nofade: true})); }
export function barBuildings(run){ if (run.d && run.d.split && run.explored) return splitBars(run); const d = run.d, out = [], C = run.cow; if (!C || !C.bars.length || !run.explored) return out; const ex = seenCells(run);
  for (const b of C.bars) if (b.floor === run.floorIdx && b.state !== 'open') b.cells.forEach((i, k) => { if (!ex[i] || (k*7 + b.room) % 5 < b.hit*4 - .5) return; const v = (i*13 + b.room) % 4, F = painted(performance.now(), v === 3 ? 'sacks' : 'crate', v === 3 ? i % 3 : i % 2, 0); if (F) out.push({x: i % d.W, y: (i/d.W) | 0, B: F, a: 1, birds: 0}); });
  return out; }
export function doorBuildings(run, now){ const d = run && run.d, out = []; if (!DUNDOORS.on || !isDungeon(d, run) || !run.explored) return {out, chest: null};
  const st = GATE_STYLES[Math.max(0, GATE_STYLES.indexOf(gateStyle(run.where)))], t0 = performance.now(), ex = seenCells(run), sw = SWUNG.get(d) || SWUNG.set(d, new Map()).get(d), gw = giveWay(run); let units = null;
  for (const D of doorsOf(d, run.where)){ if (!D.cells.some(i => ex[i] && !(d.hide && d.hide[i])) || gw && D.cells.concat(D.back).some(i => gw.has(i))) continue;
    const F = painted(t0, 'door' + D.n, faced(doorLook(st, D.kind), D.rot), 0); if (F) out.push({x: D.x, y: D.y, B: F, a: 1, birds: 0, strips: true, nofade: true});      /* (sorted a strip at a time, so whoever is in it stands under its lintel; never faded for them: they show through its opening) */
    if (D.kind !== 'leaves' && D.kind !== 'broken') continue;
    if (D.kind === 'leaves' && !sw.has(D)){ units = units || (run.heroes || []).concat(run.foes || []).filter(u => u.hp > 0 || u.hp == null); const mx = D.x + (D.ax*D.n + D.ay)/2, my = D.y + (D.ay*D.n + D.ax)/2, r = DUNDOORS.near + D.n/2; if (units.some(u => Math.hypot(u.x - mx, u.y - my) < r)) sw.set(D, now); }
    const pose = D.kind === 'leaves' ? sw.has(D) ? Math.max(0, Math.min(DOOR_FRAMES, Math.ceil((now - sw.get(D))/DUNDOORS.secs*DOOR_FRAMES))) : 0 : 0;
    // the leaf on the passage's far side (from the eye) behind whoever walks through, the near one before them
    for (const [x, y, side, form, k] of leavesOf(D)){ const B = painted(t0, 'doorleaf', faced(leafLook(st, side, form, D.n), D.rot), pose); if (B) out.push({x, y, B, a: 1, birds: 0, dk: k ? .3 : -1.25}); } }
  const c = (d.props || []).find(p => p.chest); let chest = null;
  if (c && ex[Math.floor(c.y)*d.W + Math.floor(c.x)] && !(d.hide && d.hide[Math.floor(c.y)*d.W + Math.floor(c.x)])){ if (c.opened && !LID.has(c)) LID.set(c, now);
    const q = c.opened ? (now - LID.get(c))/DUNDOORS.chest : -1, f = q < 0 ? 0 : q < 4 ? Math.min(CHEST_FRAMES - 1, 1 + Math.floor(q*3)) : CHEST_FRAMES;      // its lid up, the gold seen a moment, then taken
    const wall = (dx, dy) => !d.tiles[(Math.floor(c.y) + dy)*d.W + Math.floor(c.x) + dx], turn = wall(0, -1) ? 0 : wall(-1, 0) ? 1 : wall(0, 1) ? 2 : 3;      // its back to the wall it stands by
    const B = painted(t0, 'dunchest', faced(GATE_STYLES.indexOf(st), turn), f); if (B){ out.push({x: Math.floor(c.x), y: Math.floor(c.y), B, a: 1, birds: 0}); chest = c; } }
  return {out, chest}; }
