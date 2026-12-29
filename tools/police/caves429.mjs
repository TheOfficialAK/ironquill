/* The natural floors and the broken walls (view/cavefloor.js, view/paving.js planFaults, view/wallart.js FAULT; world
   growth batch 5):
     - every unbuilt kind of dungeon has a ground of its own, and no underground place is left with the old grey cobble;
     - painting it whole, the same each time, the sim's floor untouched, no secret given away by a worn path;
     - a setting with no wall sprites of its own has its walls built (view/wallart.js), never the crypt's brick;
     - a breach only in a plain stretch of a built wall that still stands in the way: four wall cells in line, floor before
       them, none behind; never near a secret room or hidden way, the vault, a torch or banner; ten cells from the next;
   The canary: a breach beside a hidden way must be caught. */
import { F } from './lib.mjs';
import { hiddenFaults } from './paving425.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
globalThis.Image = globalThis.Image || class { set src(v){} addEventListener(){} };
const CAVES = ['cave', 'glade', 'slag', 'hoar', 'den', 'ice', 'roots', 'sea', 'howe', 'crater', 'ledge', 'heath', 'chalk', 'banks', 'starbowl'];

export function wallFaults(d, at, T){ let n = 0; const W = d.W, sec = new Set((d.secrets || []).map(s => s.room)), open = i => [T.FLOOR, T.STAIRS, T.GATE, T.SEAL].includes(d.tiles[i]), secret = i => d.hidden && d.hidden[i] || sec.has(d.roomOf[i]);
  for (const [i, k] of at){ const f = k < 3 ? k - 1 : k > 4 ? 1 : 0, front = f ? 1 : W; if (open(i) || !open(i + front) || open(i - front)) n++;
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (secret(i + y*W + x)){ n++; y = 9; break; } }
  return n; }

export async function world(){ const out = [], bad = (m, f = 'src/view/cavefloor.js') => out.push(F('error', 'world', m, f)), PV = await imp('src/view/paving.js'), CF = await imp('src/view/cavefloor.js'), G = await imp('src/view/ground.js'), SL = await imp('src/view/settinglook.js'), RL = await imp('src/sim/realm.js'), Z = await imp('src/sim/puzzles.js'), D = await imp('src/sim/dungeon.js'), T = D.T;
  const by = new Map([['cave', {set: 'crypt', kind: 'cave', terrain: 'hills'}], ['glade', {set: 'crypt', kind: 'cave', terrain: 'wood'}], ['slag', {set: 'crypt', kind: 'cave', terrain: 'ash'}], ['hoar', {set: 'crypt', kind: 'cave', terrain: 'peaks'}], ['den', {set: 'crypt', kind: 'den', terrain: 'hills'}]]), built = [];
  for (const s of RL.SITES) if (!s.dyn){ const w = Z.placeWhere(s), f = PV.paveFamily(w), n = CF.caveFamily(w); if (f) built.push([s, w]); else if (n) by.set(n, w); }
  for (const f of CAVES) if (!by.has(f)) bad(`No dungeon has the ${f} ground.`);
  const lay = (where, seed, grade = 4) => { const g = RL.GRADES[grade], d = D.generateFloor(seed, 1, {floors: g.floors, grade, final: g.final, lts: [], sprawl: true, big: 0, where}), was = JSON.stringify([[...d.tiles], [...d.roomOf], d.props]); SL.floorLook({where}, d); if (JSON.stringify([[...d.tiles], [...d.roomOf], d.props]) !== was) bad('Laying the ground changed the sim\'s floor.'); return d; };
  for (const [f, w] of by){ const d = lay(w, 17), pv = G.paveOf(d); if (!pv || pv.fam !== f){ bad(`The ${f} keeps the old floor.`, 'src/view/settinglook.js'); continue; }
    const h = hiddenFaults(d, {...pv, moz: pv.moz, kind: new Uint8Array(pv.kind.length)}, PV.PAVE_KIND); if (h) bad(`The ${f}'s worn path gives a secret away in ${h} cells.`); if (pv.faults) bad(`The ${f}, never built, has a broken wall.`);
    const r = d.rooms[d.exit], c0 = Math.floor(r.cx/12)*12, r0 = Math.floor(r.cy/12)*12, [u0, v0, u1, v1] = G.chunkBox(c0, r0, 12), px = G.groundChunk(d, c0, r0, 12, u0, v0, u1 - u0, v1 - v0), tones = new Set(); let hole = 0;
    for (let y = r0; y < Math.min(d.H, r0 + 12); y++) for (let x = c0; x < Math.min(d.W, c0 + 12); x++) if (d.tiles[y*d.W + x] === T.FLOOR) for (let k = -6; k < 7; k++){ const q = px[((x + y)*8 + 8 - v0)*(u1 - u0) + (x - y)*16 - u0 + k]; if (!(q >>> 24)) hole++; else tones.add(q); }
    if (hole) bad(`The ${f}'s ground has ${hole} holes.`); if (tones.size < 12) bad(`The ${f}'s ground is flat (${tones.size} tones).`); }
  let n = 0, none = 0; for (let k = 0; k < built.length; k += 5){ const [s, w] = built[k], d = lay(w, 31 + k, s.grade), pv = G.paveOf(d); if (!pv || !pv.faults) continue; const e = wallFaults(d, pv.faults, T); if (e) bad(`${s.name} has ${e} broken stretches of wall where none should be.`, 'src/view/paving.js'); const m = [...pv.faults.values()].filter(v => v === 3 || v === 5).length; n += m; if (!m) none++;
    if ([...PV.planPaving(d, pv.fam).faults].join() !== [...pv.faults].join()) bad(`${s.name}'s walls are broken differently the second time.`, 'src/view/paving.js'); }
  const A = await imp('src/view/wallart.js'), ST = await imp('src/sim/settings.js'); for (const k of Object.keys(ST.SETTINGS)) if (k !== 'crypt' && !A.wallStyle({set: k, kind: k}, null) && !['sewer', 'mine', 'feyhall', 'forge', 'frost'].includes(k)) bad(`The ${k}'s walls stand in the crypt's grey brick.`, 'src/view/wallart.js');
  if (!n) bad('No built dungeon has a broken wall.', 'src/view/paving.js');
  out.push(F('info', 'world', `${by.size} natural grounds; ${n} breaches on ${Math.ceil(built.length/5)} built floors (${none} with none).`, 'src/view/cavefloor.js')); return out; }

export async function canary(){ const T = (await imp('src/sim/dungeon.js')).T, W = 12, tiles = new Array(W*12).fill(T.VOID), hidden = new Uint8Array(W*12); for (let x = 1; x < 11; x++) for (let y = 6; y < 9; y++) tiles[y*W + x] = T.FLOOR; const d = {W, H: 12, tiles, hidden, secrets: [], roomOf: new Int16Array(W*12)}, at = new Map([[5*W + 4, 3], [5*W + 5, 4]]);
  const clean = wallFaults(d, at, T); hidden[5*W + 7] = 1; return clean === 0 && wallFaults(d, at, T) > 0; }
