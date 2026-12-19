// Traps where the way must cross them (412; Alastair, 16-18 Dec: "the trap was on the right of the big room, trap was
// single cell asset, and the heroes purposely walked to it instead of just using the empty space on the left. this is the
// type of poor illogical dungeon design. larger rooms means larger traps?"). Floors laid as DUNGEON_GEN 4 (sim/dungeon.js
// TRAPS, layTraps), every kind of place, grades I to VIII, plain and grand:
//   - no lone plate in the open: every trap but the key's pedestal plates is a row or a field of plates;
//   - a passage's trap runs wall to wall across it (no way past beside it), never wider than TRAPS.wayMax;
//   - a hall's field lies across the hall in a row or two, at least three plates, a ledge along the walls;
//   - a floor laid as version 3 is laid as it was (a contract begun before keeps its floors).
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'traps where the way must cross them (412)', AT = 'src/sim/dungeon.js';

/* what is wrong with one floor's traps: [text] */
export function faults(d, DG){ const out = [], T = DG.T, W = d.W, walk = (x, y) => { const t = d.tiles[y*W + x]; return t === T.FLOOR || t === T.STAIRS || t === T.GATE || t === T.WATER || t === T.SEAL; };
  const G = new Map(); for (const t of d.traps){ if (t.keyPlate) continue; const k = t.grp == null ? 'lone' + t.x + ',' + t.y : 'g' + t.grp; if (!G.has(k)) G.set(k, []); G.get(k).push(t); }
  for (const [, L] of G){ const at = `(${Math.floor(L[0].x)}, ${Math.floor(L[0].y)})`;
    if (L.length < 2){ const [x, y] = [Math.floor(L[0].x), Math.floor(L[0].y)];      // (one plate is whole only across a passage one cell wide)
      if (d.roomOf[y*W + x] >= 0 || !((!walk(x - 1, y) && !walk(x + 1, y)) || (!walk(x, y - 1) && !walk(x, y + 1)))) out.push(`a lone trap plate at ${at}`); continue; }
    if (L.filter(t => t.lead).length !== 1){ out.push(`a trap at ${at} with ${L.filter(t => t.lead).length} lead plates`); continue; }
    const C = L.map(t => [Math.floor(t.x), Math.floor(t.y)]), xs = new Set(C.map(c => c[0])), ys = new Set(C.map(c => c[1]));
    if (L[0].field){ if (L.length < 3) out.push(`a hall's field at ${at} of ${L.length} plates`); if (Math.min(xs.size, ys.size) > 2) out.push(`a hall's field at ${at} more than two rows deep`);
      if (C.some(([x, y]) => d.roomOf[y*W + x] < 0)) out.push(`a hall's field at ${at} off the hall's floor`); continue; }
    if (C.some(([x, y]) => d.roomOf[y*W + x] >= 0)){ out.push(`a passage trap at ${at} on a room's floor`); continue; }
    const rows = xs.size <= ys.size ? [...xs].map(x => C.filter(c => c[0] === x)) : [...ys].map(y => C.filter(c => c[1] === y)), vert = xs.size <= ys.size;
    if (rows.length > 2) out.push(`a passage trap at ${at} more than two plates deep`);
    for (const R of rows){ R.sort((a, b) => vert ? a[1] - b[1] : a[0] - b[0]); const [a, b] = [R[0], R[R.length - 1]];
      const before = vert ? [a[0], a[1] - 1] : [a[0] - 1, a[1]], after = vert ? [b[0], b[1] + 1] : [b[0] + 1, b[1]];
      if (walk(...before) || walk(...after)) out.push(`a passage trap at ${at} with a way past it beside it`); } }
  return out; }

export async function world(){ const out = [], err = t => out.push(F('error', AREA, t, AT)), DG = await imp('src/sim/dungeon.js');
  const kinds = ['crypt', 'mine', 'cave', 'fort', 'temple', 'sewer', 'forge', 'den']; let floors = 0, groups = 0, fields = 0;
  for (const [k, kind] of kinds.entries()) for (const grade of [1, 3, 5, 8]) for (const grand of [0, 2]) for (const f of [0, 2]){ const seed = 4120 + k*131 + grade*17 + grand;
    const d = DG.generateFloor(seed, f, {floors: 3, grade, grand, gen: DG.DUNGEON_GEN, where: {kind, terrain: 'farm'}}); floors++;
    for (const t of faults(d, DG)) err(`${kind} grade ${grade}${grand ? ' grand' : ''} floor ${f + 1} (seed ${seed}): ${t}.`);
    groups += new Set(d.traps.filter(t => !t.keyPlate).map(t => t.grp)).size; fields += new Set(d.traps.filter(t => t.field).map(t => t.grp)).size; }
  if (!fields) err(`No hall laid a field across its walking line in ${floors} floors.`);
  // a floor laid as version 3 is laid as it was: its traps the old way (TRAPS.gen gates the new laying)
  for (let s = 1; s <= 6; s++){ const o = {floors: 3, grade: 4, where: {kind: 'crypt', terrain: 'farm'}}, a = DG.generateFloor(s*613, 1, Object.assign({gen: 3}, o));
    if (a.traps.some(t => t.field || t.gx != null)) err(`A floor laid as version 3 (seed ${s*613}) has traps laid the new way: a contract begun before would change under the party.`); }
  if (!out.length) out.push(F('info', AREA, `${floors} floors: ${groups} traps, ${fields} of them fields across a hall; none a lone plate, every passage trap wall to wall.`, AT));
  return out; }

/* the canary: a lone plate in the open, and a passage row with a way past it, must be caught */
export async function canary(){ const DG = await imp('src/sim/dungeon.js');
  const d = DG.generateFloor(4120, 0, {floors: 3, grade: 3, gen: DG.DUNGEON_GEN, where: {kind: 'crypt', terrain: 'farm'}}); if (faults(d, DG).length) return false;
  const rm = d.rooms.find(r => r.w >= 5 && r.h >= 5); if (!rm) return false;
  const lone = Object.assign({}, d, {traps: d.traps.concat([{type: 'spikes', x: rm.x + 2.5, y: rm.y + 2.5, seen: false, sprung: 0}])}); if (!faults(lone, DG).some(t => /lone/.test(t))) return false;
  const g = d.traps.find(t => t.lead && !t.field && !t.keyPlate); if (!g) return true;
  const cut = Object.assign({}, d, {traps: d.traps.filter(t => !(t.grp === g.grp && !t.lead))}); return faults(cut, DG).some(t => /lone|way past/.test(t)); }
