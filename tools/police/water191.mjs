// iq-m5-193, the lushness pass: depth at every water's edge in towns (agreed 2 Nov; the standing rule "Crossings and
// water", 7 Nov). The policing's pass:
//   world  every town with water: every side where its water meets something has its face or bank drawn (a built edge's
//          face hangs into the water, an edge turned away has its lit arris and lap, a soft bank its relief, a bridge its
//          own art; never a bare flat edge), and a sample of faces really painted (the pixels below the edge are stone or
//          timber, not water); the mooring things (posts, stones, bollards) stand on the edge, never in the water, a post
//          never on a street; every boat afloat wholly on water (a rowing boat may be drawn up ashore); every mooring
//          line runs from the edge or a post to a boat on the water, short; nothing of the waterside on a door's step
//   data   the lap and lines layer in the offline shell, its settings, the faces' settings
// Run on its own: node tools/police/water191.mjs
import { F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const WATER_TOWNS = ['saltmere', 'town', 'highmoor', 'cinderhold', 'coldwater', 'gullhaven', 'reedmarsh'];

export async function data(){
  const out = [], sw = read('sw.js'), G = await imp('src/view/ground.js'), WL = await imp('src/view/waterlap.js');
  if (!/'src\/view\/waterlap\.js'/.test(sw)) out.push(F('error', 'the waterside', 'view/waterlap.js is not in the offline shell.', 'sw.js SHELL'));
  if (!G.WSIDE || !G.WSIDE.on) out.push(F('error', 'the waterside', 'The town waterside faces are off.', 'src/view/ground.js WSIDE'));
  else for (const k of ['quay', 'wall', 'piles', 'stilt']) if (!(G.WSIDE[k] >= 5 && G.WSIDE[k] <= 14)) out.push(F('warn', 'the waterside', `WSIDE.${k} (${G.WSIDE[k]}) is not a face a person would read beside a quay (5 to 14 pixels).`, 'src/view/ground.js WSIDE'));
  if (!WL.LAP || !WL.LAP.on) out.push(F('warn', 'the waterside', 'The water lapping at the edges is off.', 'src/view/waterlap.js LAP'));
  if (!/lapGround\(SV\.ground\)/.test(read('src/view/citymap.js'))) out.push(F('error', 'the waterside', 'A town does not draw the lap and the mooring lines on its ground.', 'src/view/citymap.js view'));
  return out;
}

export async function world({quick} = {}){
  const out = [], CM = await imp('src/view/citymap.js'), G = await imp('src/view/ground.js'), { T } = await imp('src/sim/dungeon.js'), W0 = await imp('src/sim/world.js');
  const at = 'src/view/citymap.js, src/view/ground.js townFace';
  for (const id of quick ? ['saltmere', 'town', 'gullhaven'] : WATER_TOWNS){
    const P = W0.placeById(id), name = P ? P.name : id, L = CM.buildCity(id), d = L.d, W = d.W, H = d.H, wet = i => d.tiles[i] === T.WATER, floor = i => d.tiles[i] === T.FLOOR;
    if (!d.waterside){ out.push(F('error', 'the waterside', `${name} has water but no waterside (its edges are bare).`, at)); continue; }
    // ---- every side drawn
    const S = G.waterSides(d), n = {}; for (const q of S) n[q[3]] = (n[q[3]] || 0) + 1;
    if (n.bare) out.push(F('error', 'the waterside', `${name}: ${n.bare} sides where its water meets the town are bare flat edges (no face, bank or bridge).`, at, 'Give the material a face kind (ground.js edgeKind) or a bank.'));
    const soft = (n.bank || 0) + (n.junction || 0); if (soft && (n.junction || 0) > soft*.2) out.push(F('warn', 'the waterside', `${name}: ${n.junction} of ${soft} soft banks meet something built and keep only their soft edge, no relief.`, at));
    if (!n.face && !n.bank) out.push(F('error', 'the waterside', `${name}: no water's edge has a face or a bank.`, at));
    // ---- a sample of faces really painted: the pixels below the edge are stone or timber, not water
    const faces = S.filter(q => q[3] === 'face'); let painted = 0, tried = 0; const doc = globalThis.document; globalThis.document = undefined;      // (the pixels themselves, not a canvas: another check may have left a document about)
    try { for (let k = 0; k < faces.length && tried < 6; k += Math.max(1, Math.floor(faces.length/6))){ const [c, r] = faces[k], [u0, v0, u1, v1] = G.chunkBox(c, r, 1); tried++;
      const buf = G.groundChunk(d, c, r, 1, u0, v0, u1 - u0, v1 - v0, 191, null); let solid = 0;
      for (const p of buf){ if (!(p >>> 24)) continue; const R = p & 255, B = (p >>> 16) & 255; if (R >= B*.9) solid++; }
      if (solid >= 12) painted++; } } finally { globalThis.document = doc; }
    if (tried && painted < tried) out.push(F('error', 'the waterside', `${name}: ${tried - painted} of ${tried} sampled built edges show no face in the water below them.`, at));
    // ---- mooring things on the edge, never in the water; a post off the street; nothing on a door's step
    const near = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && wet(yy*W + xx)) return true; } return false; };
    const doors = new Set(); for (const b of L.bld || []) if (b.door) doors.add(b.door[1]*W + b.door[0]);
    const things = (d.objs || []).filter(o => o.type === 'mooring' || o.type === 'bollard').map(o => [o.type, o.x, o.y]).concat((d.props || []).filter(p => p.type === 'f_bollard').map(p => [p.type, Math.floor(p.x), Math.floor(p.y)]));
    let off = 0, inWet = 0, onSt = 0, step = 0;
    for (const [t, x, y] of things){ const i = y*W + x; if (wet(i)) inWet++; else if (!near(x, y)) off++; if (t === 'mooring' && L.street && L.street[i]) onSt++; if (doors.has(i)) step++; }
    if (inWet) out.push(F('error', 'the waterside', `${name}: ${inWet} mooring posts or bollards stand in the water.`, at));
    if (off) out.push(F('warn', 'the waterside', `${name}: ${off} of ${things.length} mooring posts or bollards stand back from the water's edge.`, at));
    if (onSt) out.push(F('error', 'the waterside', `${name}: ${onSt} mooring posts stand on a street, in the way of people walking.`, at));
    if (step) out.push(F('error', 'the waterside', `${name}: ${step} mooring posts or bollards stand on a door's step.`, at));
    // ---- boats afloat on water; a rowing boat on water or drawn up on a beach
    const cells = o => { const a = []; for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) a.push(y*W + x); return a; };
    let dry = 0, half = 0;
    for (const o of d.objs || []){ if (!/^(skiff|punt|hull)$/.test(o.type)) continue; const c = cells(o), w = c.filter(wet).length; if (w && w < c.length) half++; else if (!w && !c.every(floor)) dry++; }      // (a rowing boat drawn up on a beach, a slip or a yard is right; half on a deck is not)
    for (const p of d.props || []) if ((p.type === 'f_boat' || p.type === 'f_ship') && !wet(Math.floor(p.y)*W + Math.floor(p.x))) dry++;
    if (half) out.push(F('error', 'the waterside', `${name}: ${half} boats lie half on land, half on water.`, at));
    if (dry) out.push(F('error', 'the waterside', `${name}: ${dry} boats stand out of the water and off any beach.`, at));
    // ---- the mooring lines: from the edge or a post to a boat on the water, short
    for (const [A, B] of d.waterside.moor || []){ const ia = Math.floor(A[1])*W + Math.floor(A[0]), ib = Math.floor(B[1])*W + Math.floor(B[0]), len = Math.hypot(A[0] - B[0], A[1] - B[1]);
      if (!wet(ib)) out.push(F('error', 'the waterside', `${name}: a mooring line at (${B[0].toFixed(1)}, ${B[1].toFixed(1)}) ends on land, not at a boat.`, at));
      if (wet(ia)) out.push(F('error', 'the waterside', `${name}: a mooring line at (${A[0].toFixed(1)}, ${A[1].toFixed(1)}) is made fast to nothing (its end in the water).`, at));
      if (len > 3.6) out.push(F('warn', 'the waterside', `${name}: a mooring line ${len.toFixed(1)} cells long.`, at)); }
  }
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await data(), ...await world()]; for (const f of r) console.log(f.sev, f.area, f.text, f.where); console.log(r.length ? `${r.length} findings` : 'all clear'); }
