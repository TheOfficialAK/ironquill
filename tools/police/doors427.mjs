/* A dungeon's doorways, its vault's chest and a trap made safe (view/dundoors.js, view/doorart.js, view/trapart.js; world
   growth batch 3), over floors of every lasting site:
     - built places have doorways and natural ones, a Rift and the Unending have none;
     - planned the same each time, the sim's floor untouched;
     - a doorway spans its mouth, rock at both its ends; never at a secret room, a hidden way, a puzzle's barrier, a trap,
       a chasm, a stair or on another doorway; its leaves lie on passage floor with a wall behind them;
     - no leaf in the walk: swung back, each keeps to the wall's side of its cells, clear of a hero down the middle;
     - the chest and the traps show what was done to them (opened, emptied; made safe).
   The canary: a doorway set at a secret room's mouth must be caught. */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
globalThis.Image = globalThis.Image || class { set src(v){} addEventListener(){} };
export function doorFaults(d, L, T){ const W = d.W, out = [], used = new Set(), sec = new Set((d.secrets || []).map(s => s.room)); for (const r of d.rooms) if (r.type === 'secret') sec.add(r.id);
  const pz = new Set((d.puzzles || []).flatMap(p => p.cells || [])), tr = new Set((d.traps || []).map(t => Math.floor(t.y)*W + Math.floor(t.x)));
  for (const D of L){ const say = m => out.push(`a doorway at ${D.x},${D.y} ${m}`);
    if (sec.has(D.room)) say('gives a secret room away'); const all = D.kind === 'leaves' || D.kind === 'broken' ? D.cells.concat(D.back) : D.cells;
    for (const i of all){ if (used.has(i)) say('stands on another'); used.add(i); if (d.tiles[i] !== T.FLOOR || d.roomOf[i] >= 0) say('is not in the passage'); if (pz.has(i) || tr.has(i)) say('stands on a puzzle\'s barrier or a trap'); for (const k of ['hidden', 'chasm', 'bridge', 'thin', 'elev', 'block']) if (d[k] && d[k][i]) say(`stands on ${k}`); }
    for (const rows of all.length > D.n ? [D.cells, D.back] : [D.cells]) for (const [i, s] of [[rows[0], -1], [rows[D.n - 1], 1]]) if (d.tiles[i + s*(D.ay*W + D.ax)] !== T.VOID) say('has no wall at its end'); }
  return out; }
export async function world(){ const out = [], bad = (m, f = 'src/view/dundoors.js') => out.push(F('error', 'world', m, f));
  const DD = await imp('src/view/dundoors.js'), A = await imp('src/view/doorart.js'), TA = await imp('src/view/trapart.js'), DR = await imp('src/view/dundress.js'), D = await imp('src/sim/dungeon.js'), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js'), Z = await imp('src/sim/puzzles.js');
  let floors = 0, n = 0; const kinds = {}, by = new Map(); for (const s of RL.SITES) if (!s.dyn){ const k = DR.dressKind(Z.placeWhere(s)); by.set(k, (by.get(k) || []).concat(s)); }
  for (const [k, sites] of by) for (const [j, seed] of [[0, 11], [sites.length >> 1, 29]]){ const s = sites[j], g = RL.GRADES[s.grade], where = Z.placeWhere(s), d = D.generateFloor(seed, 1, {floors: g.floors, grade: s.grade, final: g.final, lts: [], sprawl: true, grand: TR.grandOf(s), big: 0, where}), was = JSON.stringify([[...d.tiles], [...d.roomOf], d.rooms, d.props]);
    const L = DD.planDoors(d, where); if (JSON.stringify([[...d.tiles], [...d.roomOf], d.rooms, d.props]) !== was) bad(`Planning ${s.name}'s doorways changed the sim's floor.`);
    if (JSON.stringify(DD.planDoors(d, where)) !== JSON.stringify(L)) bad(`${s.name}'s doorways are planned differently the second time.`);
    if (!DD.DOORED.has(k)){ if (L.length) bad(`${s.name} (${k}) is no built place and has doorways.`); continue; } if (!L.length) bad(`${s.name} (${k}) has no doorway.`);
    if (DD.planDoors(d, {...where, rift: true}).length) bad('A Rift\'s floor has doorways.');
    for (const m of doorFaults(d, L, D.T)) bad(`${s.name}: ${m}.`); floors++; n += L.length; for (const q of L) kinds[q.kind] = (kinds[q.kind] || 0) + 1; }
  for (const k of A.DOOR_KINDS) if (!kinds[k]) bad(`No doorway is ${k}.`);
  // a leaf swung back keeps to its wall's side (a hero's body is .28 wide each way and walks clear of the jambs)
  for (const side of [0, 1]){ const most = Math.max(...A.leafReach(side).map(q => side ? 1 - q : q)); if (most > .35) bad(`A leaf swung back stands ${most.toFixed(2)} of a cell into the passage.`, 'src/view/doorart.js'); }
  if (TA.trapFrame({disarmed: true, sprung: 999}) !== TA.TRAP_SAFE || TA.trapFrame({sprung: 0}) !== 0) bad('A trap made safe is drawn as an armed one.', 'src/view/trapart.js');
  out.push(F('info', 'world', `${n} doorways on ${floors} floors: ${Object.entries(kinds).map(([k, v]) => v + ' ' + k).join(', ')}.`, 'src/view/dundoors.js')); return out; }
export async function canary(){ const D = await imp('src/sim/dungeon.js'), T = D.T, W = 6, H = 5, tiles = Array(W*H).fill(T.VOID), roomOf = Array(W*H).fill(-1); for (const x of [2, 3]) for (const y of [1, 2, 3]){ tiles[y*W + x] = T.FLOOR; if (y === 3) roomOf[y*W + x] = 0; }
  const door = {x: 2, y: 2, n: 2, ax: 1, ay: 0, room: 0, kind: 'leaves', cells: [2*W + 2, 2*W + 3], back: [W + 2, W + 3]}, d = {W, H, tiles, roomOf, rooms: [{id: 0, type: 'secret'}]};
  return doorFaults(d, [door], T).length === 1; }
