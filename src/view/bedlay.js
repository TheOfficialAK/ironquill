/* How a sleeper lies in a bed (iq-m5-285, the user, 13 Nov: "if you see the beds, they are clipping into it and not
   really 'in the bed'"). A bed {cx, cy, dx, dy, type} (src/world/catalogue.js inside3d, or a camp's own spot) is two cells
   long from its pillow (the -d end, where its model's head is) to its foot (+d); the sleeper lies along it from the
   pillow to the foot, on its mattress at its height (LIE, pixels), and the blanket is laid over them from the chest down.
   The order a frame draws them in: the bed's base (its 3D model, its own place in the depth order: bedModelKey), then the
   sleeper (just after it: sleeperKey), then the blanket, drawn with the sleeper; never the figure over the bed's far end,
   beside it or under it. Pure numbers, no drawing (view/world.js sleeper draws by them; tools/police/sleepers285.mjs
   checks them for every bed and facing). */
import { pieceKey } from './steady.js';      // a piece's depth as the view draws it (iq-m5-341)
export const LIE = {bed: 12.4, cot: 11.8, bedroll: 3, lairbed: 4.5, couch: 16, litter: 5, leanto: 3, bunkbed: 8.5, bunktop: 24.5, loftbed: 39.6, kingbed: 12.6, childbed: 8.6};      /* (loftbed: a pallet on the loft's boards, iq-m5-336a: view/propart.js LOFT_Z 34 + 5.6, its mattress's top) */      // (a two-tier bunk's lower and upper beds, iq-m5-334g: view/propart.js bunkbed)
export const BED_LAY = {head: -.72, foot: .66, blanket: [-.22, .86], half: .33, after: .52};      // along the bed from its middle (u), the blanket's span, its half width, the sleeper's order past the bed's middle
/* the bed's footprint in cells: its two cells along d (one across) */
export function bedFoot(b){ const ax = Math.abs(b.dx || 0), ay = Math.abs(b.dy || 0); return {x0: b.cx - .5 - ax/2, y0: b.cy - .5 - ay/2, w: 1 + ax, h: 1 + ay}; }
/* the bed's model in the depth order, as view/world.js draws a one- or two-cell 3D thing (base + w + h - 1 - .01) */
export function bedModelKey(b){ const F = bedFoot(b); return pieceKey(Math.round(F.x0), Math.round(F.y0), F.w, F.h, b.dk); }      /* (b.dk: a bed laid head to its wall, a hair earlier, iq-m5-335p) */
/* the sleeper's place in the order: just after the bed's model */
export const sleeperKey = b => b.cx + b.cy + (b.after != null ? b.after : BED_LAY.after);      // (a bunk's two sleepers between its parts: src/world/catalogue.js inside3d)
/* the turn of a bed's model by where its foot points (its head at x = 0 untouched, src/world/catalogue.js faced) */
export const bedRot = b => b.dx > 0 ? 0 : b.dx < 0 ? 2 : b.dy > 0 ? 3 : 1;
/* where the sleeper lies, in cells: the head on the pillow, the feet towards the foot, the blanket's four corners */
export function lieLine(b){ const at = u => [b.cx + b.dx*u, b.cy + b.dy*u], h = b.half || BED_LAY.half, px = -b.dy*h, py = b.dx*h, q = (u, w) => [b.cx + b.dx*u + px*w, b.cy + b.dy*u + py*w], [u0, u1] = b.blanket || BED_LAY.blanket;
  return {head: at(BED_LAY.head), foot: at(b.foot != null ? b.foot : BED_LAY.foot), blanket: [q(u0, -1), q(u0, 1), q(u1, 1), q(u1, -1)], z: (LIE[b.type] || 12)}; }
/* the loft's pallets each their own cover (iq-m5-336a): by the bed's make (look bits 6-7) and its colour (8-9), the model's
   material (view/propart.js loftbed) and the blanket laid over its sleeper (view/world.js sleeper) the same */
export const LOFT_COVER = [[['cred', '#844034'], ['ochre', '#d8ae54'], ['green', '#6eaa56'], ['navy', '#3e5288']], [['russet', '#a05c3a'], ['teal', '#46928c'], ['cpurple', '#644e70'], ['blue', '#5e8ccc']],
  [['olive', '#86844a'], ['crimson', '#bc3c4c'], ['cblue', '#4a5870'], ['saffron', '#f4c050']], [['ccream', '#9a9284'], ['cochre', '#8e6838'], ['cgreen', '#4c6240'], ['cred', '#844034']]];
export const loftCover = look => LOFT_COVER[(look >> 6) & 3][(look >> 8) & 3];
/* a camp's beds as they are drawn (24 Dec, the user: "the bed rolls looks weird designed and placed"): the sim keeps a
   sleeper's own spot by the fire, and the bed over its two cells is drawn the other way round, the feet to the warmth and
   the head out to the wall, with a mat under it by the kind of place (view/dungeoncamp.js campBuildings lays them,
   view/world.js bedOf reads them). View only: the run's own bed is never written */
const LAIN = new WeakMap();
export function lieOut(b, mat){ let L = LAIN.get(b); if (!L) LAIN.set(b, L = Object.assign({}, b, {cell: [b.cell[0] + b.dx, b.cell[1] + b.dy], dx: -b.dx, dy: -b.dy})); L.look = b.look % 4 + (mat << 2); return L; }
export const bedDrawn = b => LAIN.get(b) || b;
