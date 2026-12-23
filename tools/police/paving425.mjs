/* A dungeon's floor laid in its own stone (view/paving.js, world growth batch 1). Each built kind of dungeon is laid as
   the game lays it (view/settinglook.js floorLook), its floors read cell by cell:
     - every kind's own stone found for its sites, and the natural floors, a Rift and the Unending's bands left alone;
     - the laying never touches the sim's floor, and is the same each time;
     - a secret room, its door and a hidden way keep plain flags, no worn path and no inlay, so nothing gives them away;
     - a mosaic only on clear floor, never over a trap, a puzzle's piece, water or a chasm;
     - every floor cell painted whole (no hole in it).
   The canary: a path worn into a secret room must be caught. */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
globalThis.Image = globalThis.Image || class { set src(v){} addEventListener(){} };
const FAMS = ['crypt', 'barrow', 'tower', 'sewer', 'mine', 'karrow', 'frost', 'fey', 'flooded', 'cult', 'reliquary', 'forge', 'gate'];

export function hiddenFaults(d, pv, K){ const sec = new Set((d.secrets || []).map(s => s.room)); for (const r of d.rooms) if (r.type === 'secret') sec.add(r.id); let n = 0;
  for (let i = 0; i < d.tiles.length; i++) if (sec.has(d.roomOf[i]) || d.hidden && d.hidden[i]) if (pv.wear[i] > 0 || pv.moz[i] || pv.kind[i] && pv.kind[i] !== K.FLAG && pv.kind[i] !== K.BASE) n++;
  return n; }
const floorOf = async (site, seed) => { const D = await imp('src/sim/dungeon.js'), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js'), Z = await imp('src/sim/puzzles.js'), g = RL.GRADES[site.grade], where = Z.placeWhere(site);
  return {where, T: D.T, d: D.generateFloor(seed, 1, {floors: g.floors, grade: site.grade, final: g.final, lts: [], sprawl: true, grand: TR.grandOf(site), big: 0, where})}; };

export async function world(){ const out = [], bad = (m, f = 'src/view/paving.js') => out.push(F('error', 'world', m, f)), PV = await imp('src/view/paving.js'), G = await imp('src/view/ground.js'), SL = await imp('src/view/settinglook.js'), RL = await imp('src/sim/realm.js'), Z = await imp('src/sim/puzzles.js'), K = PV.PAVE_KIND;
  const by = new Map(); for (const s of RL.SITES) if (!s.dyn){ const f = PV.paveFamily(Z.placeWhere(s)); if (f) by.set(f, (by.get(f) || []).concat(s)); }
  for (const f of FAMS) if (!by.has(f) && f !== 'crypt') bad(`No dungeon is laid in the ${f} stone.`);      /* (the plain crypt's stone is the short-lived crypts', sim/changes.js) */
  if (PV.paveFamily({set: 'crypt', kind: 'crypt', terrain: 'hills'}) !== 'crypt') bad('A crypt opened in the hills has no stone of its own.');
  if (PV.paveFamily({set: 'crypt', kind: 'crypt', rift: true}) || PV.paveFamily({set: 'crypt', kind: 'cave'})) bad('A Rift or a cave is laid in a built floor.');
  let mosaics = 0, secrets = 0;
  for (const [f, sites] of by) for (const [k, seed] of [[0, 11], [sites.length >> 1, 29]]){ const s = sites[k], {where, d, T} = await floorOf(s, seed), was = JSON.stringify([[...d.tiles], [...d.roomOf], d.rooms, d.props]);
    SL.floorLook({where}, d); const pv = G.paveOf(d); if (!pv){ bad(`${s.name} (${f}) keeps the old floor.`, 'src/view/settinglook.js'); continue; }
    if (JSON.stringify([[...d.tiles], [...d.roomOf], d.rooms, d.props]) !== was) bad(`Laying ${s.name}'s floor changed the sim's floor.`);
    const two = PV.planPaving(d, f); if (two.kind.join() !== pv.kind.join() || two.moz.join() !== pv.moz.join()) bad(`${s.name}'s floor is laid differently the second time.`);
    const h = hiddenFaults(d, pv, K); if (h) bad(`${s.name}'s floor gives a secret away in ${h} cells.`); secrets += (d.secrets || []).length;
    const pz = new Set((d.puzzles || []).flatMap(p => p.cells || [])); mosaics += pv.mozs.length;
    for (let i = 0; i < d.tiles.length; i++) if (pv.moz[i] && (d.tiles[i] !== T.FLOOR || pz.has(i) || d.chasm && d.chasm[i])){ bad(`${s.name}'s mosaic is laid over something in the floor.`); break; }
    if (seed === 11){ const r = d.rooms[d.exit], c0 = Math.floor(r.cx/12)*12, r0 = Math.floor(r.cy/12)*12, [u0, v0, u1, v1] = G.chunkBox(c0, r0, 12), g = G.groundChunk(d, c0, r0, 12, u0, v0, u1 - u0, v1 - v0), px = g && (g.px || g.data || g); let hole = 0;
      if (px && px.length) for (let y = r0; y < Math.min(d.H, r0 + 12); y++) for (let x = c0; x < Math.min(d.W, c0 + 12); x++) if (d.tiles[y*d.W + x] === T.FLOOR){ const X = (x - y)*16 - u0, Y = (x + y)*8 + 8 - v0, o = Y*(u1 - u0) + X; if (px.BYTES_PER_ELEMENT === 4 ? !(px[o] >>> 24) : !px[o*4 + 3]) hole++; }
      if (!px || !px.length || hole) bad(`${s.name}'s floor has ${px ? hole + ' cells unpainted' : 'no paint'}.`); } }
  if (!mosaics) bad('No room of state has a mosaic.');
  out.push(F('info', 'world', `${by.size} stones over ${[...by.values()].flat().length} dungeons; ${mosaics} mosaics and ${secrets} secret rooms on the floors read.`, 'src/view/paving.js')); return out; }

export async function canary(){ const PV = await imp('src/view/paving.js'), d = {W: 4, H: 1, tiles: [1, 1, 1, 1], roomOf: [0, 0, 1, 1], rooms: [{id: 0, type: 'guard'}, {id: 1, type: 'secret'}]}, pv = {wear: [0, .5, .5, 0], moz: [0, 0, 0, 0], kind: [1, 1, 1, 1]};
  return hiddenFaults(d, pv, PV.PAVE_KIND) === 1; }
