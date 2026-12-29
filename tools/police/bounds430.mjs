/* The yards' boundaries and the walled cities' walls by country (view/bounds.js; world growth batch 6), over every
   lasting place as built:
     - nothing moved: the same pieces on the same cells, each along the line it ran;
     - a length ends in a post, and a gate's leaf hangs only where one empty cell parts two lengths of a kind;
     - each country's yards in its own make, each make standing somewhere, whole and worn and mended and broken;
     - a walled city's wall all of wall cells in its one stone, its towers with it, a crack or a mend only in a plain
       straight stretch of it.
   The canary: a gate hung where a wheelbarrow stands must be caught. */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
globalThis.Image = globalThis.Image || class { set src(v){} addEventListener(){} };
const KIND = /^(hedge|fence|paling|wall_lo)$/;
export function yardFaults(objs, rotOf){ const at = new Map(), all = new Set(), out = []; for (const o of objs){ for (let y = 0; y < (o.h || 1); y++) for (let x = 0; x < (o.w || 1); x++) all.add((o.x + x) + ',' + (o.y + y)); if (KIND.test(o.type) && o.v & 256) at.set(o.x + ',' + o.y, o); }
  for (const o of at.values()){ const r = rotOf(o.type, o.v) & 1, [dx, dy] = r ? [0, 1] : [1, 0], of = k => { const q = at.get((o.x + dx*k) + ',' + (o.y + dy*k)); return !!q && q.type === o.type && !((q.v ^ o.v) & (o.v & 512 ? 0x200 : 0x2e0)) && (rotOf(q.type, q.v) & 1) === r; };
    if (!of(-1) && !(o.v & 4) || !of(1) && !(o.v & 8)) out.push(`${o.type} at ${o.x},${o.y} ends with no post`); if (o.v & 16 && (of(1) || !of(2) || all.has((o.x + dx) + ',' + (o.y + dy)))) out.push(`${o.type} at ${o.x},${o.y} has a gate and no way through`); }
  return out; }
export async function world(){ const out = [], bad = m => out.push(F('error', 'world', m, 'src/view/bounds.js')), B = await imp('src/view/bounds.js'), CM = await imp('src/view/citymap.js'), C = await imp('src/world/catalogue.js'), WD = await imp('src/sim/world.js'), T = (await imp('src/sim/dungeon.js')).T, A = await imp('src/view/wallart.js');
  const seen = {}, kept = [0, 0, 0, 0]; let walls = 0, marks = 0, gates = 0;
  for (const P of WD.PLACES.filter(p => !p.dyn)){ let was; try { B.BOUNDS.on = false; was = CM.buildCity(P.id); } finally { B.BOUNDS.on = true; } const L = CM.buildCity(P.id), d = L.d;
    const cut = o => [o.type, o.x, o.y, KIND.test(o.type) ? C.rotOf(o.type, o.v) & 1 : 0].join(); if (L.objs.map(cut).join() !== was.objs.map(cut).join()) bad(`${P.name}: a yard's boundary moved or turned.`);
    const e = yardFaults(L.objs, C.rotOf); if (e.length) bad(`${P.name}: ${e.length} boundaries laid wrong (${e[0]}).`);
    for (const o of L.objs) if (KIND.test(o.type) && o.v & 256){ const m = o.v & 512 ? o.type : B.MAKES[(o.v >> 5) & 7]; seen[m] = (seen[m] || 0) + 1; kept[o.v & 3]++; if (o.v & 16) gates++; }
    const R = d.rampart; if (!R) continue; walls += R.set.size; marks += R.faults.size; if (!A.STYLES[R.look]) bad(`${P.name}: its wall is of a stone nobody drew (${R.look}).`);
    for (const i of R.set) if (d.tiles[i] !== T.VOID){ bad(`${P.name}: a length of its wall is not a wall.`); break; }
    for (const [i, k] of R.faults){ const s = k > 8 || k === 2 ? d.W : 1, f = s === 1 ? d.W : 1; if (!R.set.has(i) || !(R.set.has(i + s) || R.set.has(i - s)) || R.set.has(i + f)){ bad(`${P.name}: its wall is mended at a corner.`); break; } }
    if (L.objs.some(o => o.type === 'tower' && !((o.v & 1023) >> 3))) bad(`${P.name}: a tower stands in another stone than its wall.`); }
  for (const m of [...B.MAKES, 'hedge', 'fence', 'paling', 'wall_lo']) if (!seen[m]) bad(`No yard anywhere is kept in by ${m}.`); if (kept.some(n => !n)) bad('Every yard is kept the same.'); if (!walls || !marks) bad('No city wall stands in its own stone.');
  out.push(F('info', 'world', `${Object.entries(seen).map(([k, v]) => v + ' ' + k).join(', ')}; ${gates} gates; ${walls} cells of city wall, ${marks} cracked or mended.`, 'src/view/bounds.js')); return out; }
export async function canary(){ const C = await imp('src/world/catalogue.js'), fence = (x, v) => ({type: 'fence', x, y: 4, v: 4096 | 256 | v}), line = [fence(2, 4), fence(3, 24), fence(5, 12)];
  return !yardFaults(line, C.rotOf).length && yardFaults([...line, {type: 'barrow', x: 4, y: 4, v: 0}], C.rotOf).length > 0; }
