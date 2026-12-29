/* A dungeon's own pieces in the shape of its setting, view only (the art realism pass of 11 Dec 2026; the user: "redesigning
   the assets ... for realism", "single cell assets that should be recreated so it fills properly, or orientate so it facing
   realistically"; his pick: keep the floors as they are built and change what the view draws on them).
   The sim's rooms come from one list whatever the place (sim/dungeon.js roleOrder), so a sewer, a mine, a forge and a fey
   hall all held chest tombs, and a room's furniture stood as one-cell sprites never turned to its wall. Here:
   - furniture of every setting stands as its 3D model, its back to the nearest wall the eye sees (else facing the room's
     middle): racks, crates, casks and sacks, desks, lecterns, shelves, cages and stools (DUN3D). Searched pieces whose
     look changes once searched, and anything that gives light (its flame sits where the sprite's wick is), stay sprites;
   - the whole pieces (a chest tomb's or an altar's two cells) become what that setting keeps there (SKIN: a sewer's stone
     trough, a mine's ore bin, a forge's quench trough, a fey hall's bier), and the columns its own (a mine's pit props, a
     fey hall's root pillars, a frost vault's rimed stone).
   What the sim reads is untouched: the same cells block, are searched and are lit; only the models drawn change. */
import { entry, faced, rotOf, DIRS, rotToward } from '../world/catalogue.js';

/* a sprite stood as its 3D model in a dungeon room: [model, look] ('wall': its back to a wall when one is beside it) */
export const DUN3D = {f_rack: ['weaponrack', 0], f_rack_rust: ['weaponrack', 1], f_barrels: ['barrelstack', 0], f_kegs: ['barrelstack', 1], icrate: ['crate', 0],
  f_sacks: ['sacks', 0], f_desk: ['campdesk', 0], f_lectern: ['oathlectern', 0], f_bookcase_l: ['goodsshelf', 0], f_bookcase_r: ['goodsshelf', 0],
  f_cage: ['lockcage', 0], f_stool: ['stumpseat', 0], f_table: ['campdesk', 1], istand: ['armourstand', 0], f_dummy: ['dummy', 0], f_coffin: ['coffin', 0], f_coffin_open: ['coffin', 1]};
/* by setting: what a whole piece is there (by the sim's model), the column's model and look, the furniture changed */
export const SKIN = {
  sewer:   {big: {sarcophagus: 'trough', altar2: 'trough', bier: 'trough'}, flat: {f_coffin: ['eeltrap', 0], f_bookcase_l: ['culvert', 0], f_bookcase_r: ['culvert', 0]}},
  mine:    {big: {sarcophagus: 'orebin', altar2: 'orebin', bier: 'orebin'}, column: ['pitprop', 0], flat: {f_coffin: ['oretub', 0], f_bookcase_l: ['toolrack', 0], f_bookcase_r: ['toolrack', 0], f_desk: ['campdesk', 0]}},
  forge:   {big: {sarcophagus: 'quenchtrough', altar2: 'quenchtrough', bier: 'quenchtrough'}, flat: {f_coffin: ['coalbin', 0], f_bookcase_l: ['toolrack', 0], f_bookcase_r: ['toolrack', 0]}},
  feyhall: {big: {sarcophagus: 'bier', altar2: 'bier'}, column: ['rootpillar', 0], flat: {f_coffin: ['rooturn', 0], f_bookcase_l: ['rooturn', 0], f_bookcase_r: ['rooturn', 0], f_rack: ['rooturn', 0]}},
  frost:   {column: ['column', 3], flat: {}},
  rimeice: {column: ['column', 3], flat: {}},
  // nothing dressed in stone in a log works, a ship's grave or a hole among roots (the Hundred Meres)
  logworks: {column: ['pitprop', 0], flat: {}}, shiphowe: {column: ['pitprop', 0], flat: {}}, rootdeep: {column: ['rootpillar', 0], flat: {}}};
const SKIP = new Set(['gone']);
/* the turn that puts a model's back to a wall beside (x, y) (the two walls the eye sees first), else faces the room's middle */
function faceFor(m, d, x, y, isFloor){ const e = entry(m); if (!e || e.front == null) return 0;
  const rots = [0, 1, 2, 3];
  for (const [wx, wy, dir] of [[0, -1, 0], [-1, 0, 1], [0, 1, 2], [1, 0, 3]]) if (!isFloor(x + wx, y + wy)){ const [tx, ty] = DIRS[dir]; return rotToward(m, 0, tx, ty, rots); }
  const rm = d.rooms && d.roomOf ? d.rooms.find(r => r.id === d.roomOf[y*d.W + x]) : null; if (!rm) return 0;
  return rotToward(m, 0, rm.cx - (x + .5), rm.cy - (y + .5), rots); }
/* the floor's pieces as its setting has them: changes the 3D pieces (big, column) in place and returns the furniture to add
   as models (each marking its sprite p.r3 so it is not drawn flat) */
export function reskin(d, set, props, pieces, isFloor){ const S = SKIN[set] || null, out = [];
  for (const q of pieces){ const p = q.from; if (!p) continue;
    if (S && S.big && p.big && S.big[q.type]){ const m = S.big[q.type]; q.type = m; q.v = faced(0, rotOf(p.big, p.bv)); q.cond = null; continue; }
    if (S && S.column && q.type === 'column' && (p.type === 'ipillar') && !p.part){ q.type = S.column[0]; q.v = S.column[1]; q.cond = null; } }
  for (const p of props){ if (p.r3 || SKIP.has(p.type) || p.part || p.light || p.searched) continue; const e = entry(p.type); if (e && (e.after || e.light)) continue;
    const to = S && S.flat[p.type] || DUN3D[p.type]; if (!to) continue; const x = Math.floor(p.x), y = Math.floor(p.y);
    p.r3 = true; out.push({type: to[0], v: faced(to[1], faceFor(to[0], d, x, y, isFloor)), x, y, w: 1, h: 1, from: p}); }
  return out; }
