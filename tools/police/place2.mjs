// Dungeon placement (place2, 21 Dec; the user: "once we fix the logic on how things are placed, THEN we expand the world
// and the new assets, otherwise it'll be all over the place"; "All items"): everything drawn on a dungeon floor, the
// sim's furniture and the view's dressing (view/dundress.js) together, checked as the eye and the foot meet it: nothing
// stands on another's cell, nothing stands on a room's doorway (but what the atlas sets there), no room's open floor cut
// in two by what stands (each part 4 cells or more), and every piece the atlas anchors to a wall or a corner stands
// against one (docs/atlas, src/world/placerules.js). Every kind of dungeon, two floors each.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const WHERE = {crypt: {set: 'crypt'}, cult: {terrain: 'ash'}, sewer: {terrain: 'marsh'}, cave: {kind: 'cave'}, den: {kind: 'den'}, mine: {kind: 'mine'}, fey: {set: 'feyhall'}, forge: {set: 'forge'}, frost: {terrain: 'snow'}, fort: {kind: 'tower'}, temple: {kind: 'abbey'}, quarry: {set: 'quarry'}, wreck: {set: 'wreck'}};
export async function world({quick} = {}){
  const out = [], DG = await imp('src/sim/dungeon.js'), DD = await imp('src/view/dundress.js'), C = await imp('src/world/catalogue.js'), PR = await imp('src/world/placerules.js'), A = await imp('src/world/atlasrules.js');
  const say = (t, where) => { if (out.length < 40) out.push(F('error', 'world', t, where, 'Lay it through the placer with the zone named (src/world/place.js placer({zone}), floorPlacer): it refuses each of these and says why.')); };
  let floors = 0, rooms = 0, pieces = 0;
  for (const [kind, where] of Object.entries(WHERE)) for (let s = 1; s <= (quick ? 2 : 5); s++) for (let f = 0; f < 2; f++){
    const seed = s*131 + kind.length*7 + 3, d = DG.generateFloor(seed, f, {floors: 2, grade: 1 + (s % 8)}); if (!d) continue; floors++;
    const D = DD.dungeonDress(d, where), W = d.W, H = d.H, at = `${kind} floor ${seed}/${f}`, owner = new Map(), things = [];
    for (const p of d.props || []) if (p.type !== 'gone' && PR.parts(p.type)) things.push({id: p.type, src: 'the sim', cells: [[Math.floor(p.x), Math.floor(p.y)]]});
    for (const p of D.props) if (PR.parts(p.type)) things.push({id: p.type, src: 'the dressing', cells: [[Math.floor(p.x), Math.floor(p.y)]]});
    for (const o of D.models){ if (!PR.parts(o.type)) continue; const cells = []; for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) cells.push([x, y]); things.push({id: o.type, src: 'the dressing', cells}); }
    const run = new Set(); for (const p of (d.props || []).concat(D.props)) if (PR.stands(p.type) && !PR.parts(p.type)) run.add(Math.floor(p.y)*W + Math.floor(p.x));
    for (const t of things){ pieces++; for (const [x, y] of t.cells){ const k = y*W + x, o = owner.get(k); if (o && o !== t) say(`${at}: ${t.id} (${t.src}) stands on ${o.id} (${o.src}) at ${x},${y}.`, at); else owner.set(k, t); } }
    const wallAt = (x, y) => x < 0 || y < 0 || x >= W || y >= H || d.tiles[y*W + x] === 0;
    for (const t of things){ const R = A.pieceRules(t.id, 'dun'); if (!R.length) continue; const touch = (dx, dy) => t.cells.some(([x, y]) => wallAt(x + dx, y + dy) && !t.cells.some(([a, b]) => a === x + dx && b === y + dy));
      for (const r of R){ if (r.anchor === 'wall' && !(touch(0, -1) || touch(-1, 0) || touch(0, 1) || touch(1, 0))) say(`${at}: ${t.id} (${t.src}) at ${t.cells[0]} stands clear of every wall, but the atlas sets a ${r.role} against one ("${r.text}").`, at);
        if (r.anchor === 'corner' && !((touch(0, -1) || touch(0, 1)) && (touch(-1, 0) || touch(1, 0)))) say(`${at}: ${t.id} (${t.src}) at ${t.cells[0]} is not in a corner ("${r.text}").`, at); } }
    for (const rm of d.rooms){ rooms++; const inR = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d.roomOf[y*W + x] === rm.id;
      const thr = id => A.pieceRules(id, 'dun').some(r => r.anchor === 'threshold') || /door|gate|portcullis/.test(id);
      for (let y = rm.y - 1; y <= rm.y + rm.h; y++) for (let x = rm.x - 1; x <= rm.x + rm.w; x++){ if (!inR(x, y)) continue;
        const wl = (a, b) => a < 0 || b < 0 || a >= W || b >= H || d.tiles[b*W + a] === 0, door = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < W && yy < H && d.tiles[yy*W + xx] === 1 && !inR(xx, yy) && wl(xx + dy, yy + dx) && wl(xx - dy, yy - dx); });      // (a way in through a wall, as src/world/placerules.js reads it)
        const o = owner.get(y*W + x); if (door && o && !thr(o.id)) say(`${at}: ${o.id} (${o.src}) stands on room ${rm.id}'s doorway at ${x},${y}.`, at); }
      const free = (x, y) => inR(x, y) && d.tiles[y*W + x] === 1 && !owner.has(y*W + x) && (!d.block[y*W + x] || run.has(y*W + x)), seen = new Set(), parts = [];
      for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const k = y*W + x; if (seen.has(k) || !free(x, y)) continue; let n = 0; const q = [[x, y]]; seen.add(k);
        while (q.length){ const [a, b] = q.pop(); n++; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const xx = a + dx, yy = b + dy, kk = yy*W + xx; if (!seen.has(kk) && free(xx, yy)){ seen.add(kk); q.push([xx, yy]); } } }
        if (n >= 4) parts.push(n); }
      if (parts.length > 1) say(`${at}: room ${rm.id} (${rm.type}, ${rm.w}x${rm.h}) is cut in ${parts.length} by what stands in it (${parts.join(' + ')} cells).`, at); } }
  if (!out.length) out.push(F('info', 'world', `dungeon placement: ${floors} floors, ${rooms} rooms, ${pieces} standing pieces: none on another, none on a doorway, no room cut in two, every wall piece against its wall.`, 'tools/police/place2.mjs'));
  return out; }
