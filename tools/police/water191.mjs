// iq-m5-195, the lushness pass: depth at every water's edge in towns (agreed 2 Nov; the standing rule "Crossings and
// water", 7 Nov). The policing's pass:
//   world  every town with water: every side where its water meets something has its face or bank drawn (a built edge's
//          face hangs into the water, an edge turned away has its lit arris and lap, a soft bank its relief, a bridge its
//          own art; never a bare flat edge), and a sample of faces really painted (the pixels below the edge are stone or
//          timber, not water); the mooring things (posts, stones, bollards) stand on the edge, never in the water, a post
//          never on a street; every boat afloat wholly on water (a rowing boat may be drawn up ashore); every mooring
//          line runs from the edge or a post to a boat on the water, short; nothing of the waterside on a door's step
//   data   the lap and lines layer in the offline shell, its settings, the faces' settings
// iq-m5-209 (the user's answer (8) of 11 Nov: "water laps gently at soft banks, and moored boats bob, in towns and on the
// realm map"; view only):
//   lap       data: the settings in reason (a lap a pixel up the bank, a bob of a pixel), the wiring (a town's ground, a
//             road scene's, the realm map's under its standing things, the towns' boats through view/world.js, the
//             shell); the bob bounded (-1, 0 or 1), the same at the same moment, never more than a pixel a frame and
//             never fidgeting (a change at most every few frames), still under the system's reduce motion; the lap's
//             wave never more than one step of its light a frame (no flicker)
//   lapWorld  every town with water: the lap's points along its soft banks, each on water or a soft bank at the water's
//             edge, never on a deck or a quay, never under a roof, never by something built; most soft banks lapped; the
//             same frame drawn under two cameras the same pixels moved by the pan (whole pixels from the world: no
//             shimmer on a pan); the boats it bobs wholly afloat, every boat's mooring line following its boat; the realm
//             map: a stretch of chunks' lap points on the waterline (water under, a bank beyond), none on the sea, and
//             the same twice
// Run on its own: node tools/police/water191.mjs
import { F, read } from './lib.mjs';
import { stubCanvas } from './lush191stub.mjs';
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
/* the lap and the bob, from their own tables (no map needed) */
export async function lap(){
  const out = [], err = (t, w) => out.push(F('error', 'the water lapping', t, w)), WL = await imp('src/view/waterlap.js'), at = 'src/view/waterlap.js', atR = 'src/view/realmlap.js';
  const undo = stubCanvas();
  try {
    const RL = await imp('src/view/realmlap.js'), { LAP } = WL, { RLAP } = RL;
    if (!LAP.bank) err('The lap at the soft banks is off.', at); if (!RLAP.on) err('The realm map\'s lap and its bobbing boats are off.', atR);
    for (const [k, v, lo, hi, w] of [['LAP.bob', LAP.bob, .5, 1.49, at], ['RLAP.bob', RLAP.bob, .5, 1.49, atR], ['LAP.bobSpeed', LAP.bobSpeed, .6, 2.4, at], ['RLAP.bobSpeed', RLAP.bobSpeed, .6, 2.4, atR], ['LAP.bankA', LAP.bankA, .3, .95, at], ['RLAP.alpha', RLAP.alpha, .3, .95, atR], ['LAP.bankSpeed', LAP.bankSpeed, .3, 2, at], ['RLAP.speed', RLAP.speed, .3, 2, atR]])
      if (!(v >= lo && v <= hi)) err(`${k} (${v}) is out of a gentle lap's or a bob's range (${lo} to ${hi}).`, w);
    // the wiring
    if (!/'src\/view\/realmlap\.js'/.test(read('sw.js'))) err('view/realmlap.js is not in the offline shell.', 'sw.js SHELL');
    const map = read('src/view/realmmap.js');
    if (!/drawRealmLap\([^)]*\); drawLandingBoats\([^)]*false\);[^\n]*\n\s*(?:if \(LY\) c\.drawImage\(LY\.s[^\n]*\n\s*else )?for \(const ch of got\) if \(ch\) c\.drawImage\(ch\.s/.test(map)) err('The realm map does not draw the lap and the landings\' boats on the water under its standing things (bridges, jetties, trees).', 'src/view/realmmap.js draw');
    if (!/if \(!RLAP\.on\)\{[^\n]*rowboat/.test(map)) err('The landings\' rowing boats are baked still with the lap on (they would be drawn twice).', 'src/view/realmmap.js bake');
    if ((read('src/main.js').match(/stageGround: withSceneLap\(d, XS\.stageGround\)/g) || []).length < 2) err('A road scene does not draw the lap at its soft banks.', 'src/main.js sceneFrame');
    if (!/b\.bob \? boatBob\(b\.bob, now\)/.test(read('src/view/world.js'))) err('The towns\' boats afloat are not drawn bobbing.', 'src/view/world.js');
    if (!/bob: floats\.has\(o\) \? o : null/.test(read('src/view/citymap.js'))) err('A town does not mark its boats afloat to bob.', 'src/view/citymap.js view');
    // the bob: a pixel, the same at the same moment, smooth (a frame is a twentieth of a second), still under reduce motion
    LAP.still = false; const boats = [{x: 3, y: 7}, {x: 40, y: 12}, {x: 91, y: 66}, {x: 5, y: 130}], rb = [0, 1, 2].map(i => RL.landingBoat({x: 300 + i*90, y: 900 + i*40, ux: i ? 1 : 0, uy: i ? 0 : 1, len: 7}));
    for (const [name, f, set, w] of [['a town\'s boat', WL.boatBob, boats, at], ['a landing\'s boat', RL.rowBob, rb, atR]]) for (const o of set){ let prev = f(o, 0), changes = 0, run = 0, minRun = 1e9, bad = 0;
      for (let k = 1; k < 1200; k++){ const t = k/20, v = f(o, t); if (v !== f(o, t)) bad++; if (Math.abs(v) > 1) bad++; if (Math.abs(v - prev) > 1) bad++;
        if (v !== prev){ changes++; if (changes > 1) minRun = Math.min(minRun, run); run = 0; } else run++; prev = v; }
      if (bad) err(`${name}'s bob leaves a pixel or jumps (${bad} frames of 1,200).`, w);
      if (!changes) err(`${name} never bobs.`, w);
      else if (minRun < 3) err(`${name}'s bob fidgets: it changes again after ${minRun + 1} frames.`, w); }
    LAP.still = true; if (boats.some(o => WL.boatBob(o, 3.3)) || rb.some(o => RL.rowBob(o, 3.3))) err('Under reduce motion a boat still bobs.', at);
  } finally { WL.LAP.still = null; undo(); }
  // the lap's wave: one step of its light a frame at most
  const step = (1 - WL.LAP.bankK)/6; let worst = 0;
  for (let i = 0; i < 400; i++){ const p = [i*.37 % 90, i*.61 % 70]; for (let k = 0; k < 200; k++) worst = Math.max(worst, Math.abs(WL.lapAt(p, k/20) - WL.lapAt(p, (k + 1)/20))); }
  if (worst > step) err(`The lap flickers: its light moves ${worst.toFixed(3)} in a frame, more than a step (${step.toFixed(3)}).`, at);
  return out;
}

/* the lap's points on the maps: the towns' soft banks, a pan, the boats; the realm map's waterlines */
export async function lapWorld({quick} = {}){
  const out = [], err = (t, w) => out.push(F('error', 'the water lapping', t, w));
  const CM = await imp('src/view/citymap.js'), G = await imp('src/view/ground.js'), WL = await imp('src/view/waterlap.js'), { T } = await imp('src/sim/dungeon.js'), W0 = await imp('src/sim/world.js');
  const at = 'src/view/ground.js bankLine, src/view/waterlap.js', DECK = new Set([0, 1, 2, 3, 9]);      // (stone, flag, plank, cobble, ring: what is built)
  for (const id of quick ? ['town', 'reedmarsh', 'gullhaven'] : WATER_TOWNS){
    const P0 = W0.placeById(id), name = P0 ? P0.name : id, L = CM.buildCity(id), d = L.d, W = d.W, H = d.H; if (!d.waterside) continue;
    const P = G.bankLine(d), wet = i => d.tiles[i] === T.WATER, soft = i => d.tiles[i] === T.FLOOR && (d.fk[i] === 4 || d.fk[i] === 5), built = i => d.tiles[i] !== T.WATER && (d.tiles[i] !== T.FLOOR || DECK.has(d.fk[i]));
    let onDeck = 0, roof = 0, byBuilt = 0, far = 0;
    for (const p of P){ const c = Math.floor(p[0]), r = Math.floor(p[1]); if (c < 0 || r < 0 || c >= W || r >= H){ far++; continue; } const i = r*W + c;
      if (built(i)) onDeck++; else if (!wet(i) && d.sky && !d.sky[i]) roof++;
      let nb = false, nw = false, ns = false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const x = c + dx, y = r + dy; if (x < 0 || y < 0 || x >= W || y >= H) continue; const j = y*W + x; if (wet(j)) nw = true; if (soft(j)) ns = true; if (built(j)) nb = true; }
      if (wet(i) && nb) byBuilt++; if (!nw || !ns) far++; }
    if (onDeck) err(`${name}: ${onDeck} of the lap's points lie on a deck, a quay or a wall.`, at);
    if (roof) err(`${name}: ${roof} of the lap's points lie under a roof.`, at);
    if (byBuilt) err(`${name}: ${byBuilt} of the lap's points lie in water beside something built (that has its own face and lap).`, at);
    if (far) err(`${name}: ${far} of the lap's points lie away from the water's edge or from a soft bank.`, at);
    // most soft banks lapped
    const banks = G.waterSides(d).filter(q => q[3] === 'bank'); let hit = 0;
    for (const [c, r, side] of banks){ const mx = c + .5 + [-.5, 0, .5, 0][side], my = r + .5 + [0, -.5, 0, .5][side]; if (P.some(p => Math.abs(p[0] - mx) < .9 && Math.abs(p[1] - my) < .9)) hit++; }
    if (banks.length >= 8 && hit < banks.length*.8) err(`${name}: only ${hit} of ${banks.length} soft banks have the lap at their waterline.`, at);
    if (!P.length && banks.length) err(`${name} has soft banks but no lap.`, at);
    // a pan moves the lap with the ground, pixel for pixel (a recording canvas wide enough to hold the whole map)
    const fn = WL.lapLayer(d); if (fn){
      const rec = () => { const R = [], g = {canvas: {width: 1e7, height: 1e7}, getTransform: () => ({a: 1, d: 1, e: 0, f: 0}), fillStyle: '', strokeStyle: '', lineWidth: 1, beginPath(){}, fill(){}, stroke(){}, moveTo(){}, lineTo(){}, quadraticCurveTo(){}, setLineDash(){}};
        g.fillRect = (x, y, w, h) => R.push(['f', x, y, w, h, g.fillStyle]); g.rect = (x, y, w, h) => R.push(['r', x, y, w, h, g.fillStyle]); return [g, R]; };
      const iso = (x, y) => [(x - y)*16, (x + y)*8], frame = (ox, oy, t) => { const [g, R] = rec(); fn(g, t, {S: (x, y) => { const [a, b] = iso(x, y); return [a + ox, b + oy]; }}); return R; };
      const A = frame(5e5, 3e5, 7.35), B = frame(5e5 + 37, 3e5 - 19, 7.35); let moved = A.length === B.length && A.some(q => q[0] === 'r');
      for (let k = 0; moved && k < A.length; k++){ const a = A[k], b = B[k]; if (a[0] !== b[0] || a[1] + 37 !== b[1] || a[2] - 19 !== b[2] || a[3] !== b[3] || a[5] !== b[5]) moved = false; }
      if (P.length && !moved) err(`${name}: the lap is not the same pixels moved by a pan (it would shimmer as the view moves).`, at);
      const C = frame(5e5, 3e5, 7.35); if (C.length !== A.length || C.some((q, k) => q.join() !== A[k].join())) err(`${name}: the lap drawn twice at the same moment differs.`, at); }
    // the boats it bobs: wholly afloat; each line on a boat follows it
    const F2 = WL.floating(d); for (const o of F2){ let all = true; for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) if (!wet(y*W + x)) all = false; if (!all) err(`${name}: a ${o.type} at (${o.x}, ${o.y}) bobs though it is not wholly afloat.`, at); }
    let lost = 0; for (const [, B2] of d.waterside.moor || []){ const x = Math.floor(B2[0]), y = Math.floor(B2[1]), on = (d.objs || []).find(o => /^(skiff|punt)$/.test(o.type) && x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1)); if (on && !F2.has(on)) lost++; }
    if (lost) err(`${name}: ${lost} mooring lines end on a boat that does not bob with them.`, at);
  }
  // the realm map: a stretch of chunks laid out in Node (nothing drawn), their lap on the waterline
  const undo = stubCanvas();
  try { const M = await imp('src/view/realmmap.js'), RL = await imp('src/view/realmlap.js'), Wd = new M.World(1, 0), atR = 'src/view/realmlap.js chunkLap';
    const segDist = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)); return Math.hypot(x - x1 - t*dx, y - y1 - t*dy); };
    const water = (x, y) => Wd.lakeAt(x, y) < .88 || Wd.rivers.some(([x1, y1, x2, y2, w]) => segDist(x, y, x1, y1, x2, y2) < w);
    let n = 0, dry = 0, wetBeyond = 0, sea = 0, again = 0;
    for (let cj = 2; cj < 19; cj += quick ? 3 : 2) for (let ci = 1; ci < 22; ci += quick ? 3 : 2){ const P = RL.chunkLap(Wd, ci*192, cj*192, 192);
      for (const p of P){ n++; if (!water(p[0], p[1])) dry++; else if (water(p[0] + p[2]*2.5, p[1] + p[3]*2.5)) wetBeyond++; if (Wd.kindAt(p[0], p[1]) === 'sea') sea++; }
      if (RL.chunkLap(Object.create(Wd), ci*192, cj*192, 192).map(p => p.join()).join() !== P.map(p => p.join()).join()) again++; }
    if (!n) err('The realm map has no lap on any river or lake.', atR);
    if (dry > n*.02) err(`The realm map: ${dry} of ${n} lap points lie on dry land.`, atR);
    if (wetBeyond > n*.05) err(`The realm map: ${wetBeyond} of ${n} lap points have water, not a bank, beyond them.`, atR);
    if (sea) err(`The realm map: ${sea} lap points lie on the sea (it has its own surf).`, atR);
    if (again) err(`The realm map: ${again} chunks lay their lap differently the second time.`, atR);
    out.push(F('info', 'the water lapping', `The realm map: ${n} lap points on its rivers and lakes over the chunks looked at; ${(Wd.landings || []).length} landings' boats bobbing.`, atR));
  } finally { undo(); }
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await data(), ...await world(), ...await lap(), ...await lapWorld()]; for (const f of r) console.log(f.sev, f.area, f.text, f.where); console.log(r.length ? `${r.length} findings` : 'all clear'); }
