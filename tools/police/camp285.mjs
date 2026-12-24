// The camp framed, sleepers in their beds, sitters on their seats and the camp struck before the Company leaves
// (iq-m5-285, the user, 13 Nov: "instances the camera still pans centrally, can it be zoomed out or something so it's not
// just looking at nothing or at the heroes at a off angle?", "if you see the beds, they are clipping into it and not really
// 'in the bed'", the two by the fire "not actually sitting ON the logs/stumps", and "when camping they should also visually
// keep the camp and pack up not just walk off").
//   data    sleepers: every bed kind in every facing (src/world/catalogue.js inside3d): the sleeper's head on the pillow (the
//           bed's own cell), the feet short of the foot, the blanket inside the bed, the sleeper drawn after the bed's base
//           (view/bedlay.js); seats: every seat kind (src/world/seats.js SEATS) in every facing: the sitter's hips on the
//           seat's spot at its height, drawn over a seat with no back from either side, behind only a backrest turned to
//           the eye; the camera: every camp kit (road camps of four and six, lean-tos, tents, a dungeon's way in, the
//           forward camp) framed whole inside the space between the header and the foot on the iPhone 16 Pro and 17 Pro
//           Max shapes at a readable zoom, and held still (view/campframe.js)
//   static  view/world.js lays a sleeper at the bed (never their own cell), no ground shadow under them, the body before the
//           blanket; a sitter at the seat's own spot in the seat's order
//   sim     striking the camp (view/campstrike.js), every kit: everyone up, every bedroll rolled and carried, the fire out,
//           the tents and lean-tos struck, the load on, nobody set to leave before, within the cap
//   tools   (with PORT) tools/camp285.cjs: the camp in the browser on both phone shapes, every piece and person inside the
//           visible space, the camera still for three seconds
// Run on its own: [PORT=<port>] node tools/police/camp285.mjs
import { execSync } from 'child_process';
import { ROOT, F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

/* the phones the game is for (CLAUDE.md, Phones): CSS size and pixel ratio; the HUD's header and foot as the camp's card
   draws them (UI units: view/hud.js bivouacHud, campHud) */
export const PHONES = [{name: 'iPhone 16 Pro', w: 402, h: 874, dpr: 3, inset: 34}, {name: 'iPhone 17 Pro Max', w: 440, h: 956, dpr: 3, inset: 34}];
export function devOf(P, headerUi){ const W = Math.round(P.w*P.dpr), H = Math.round(P.h*P.dpr), ws = Math.max(2, Math.round(W/390)), us = Math.max(2, Math.round(W/293))*.8, uh = Math.ceil(H/us), bottom = Math.ceil(P.inset*P.dpr/us), navY = uh - 40 - bottom;
  return {W, H, ws, us, dpr: P.dpr, headerB: headerUi || 78, footerT: navY - 26}; }

/* -------------------------------------------------------------------- sleepers */
/* one bed laid by inside3d on an open floor with a wall on one side, so it lies along it in each facing */
export async function bedsEveryWay(){ const C = await imp('src/world/catalogue.js'), out = [];
  const kinds = Object.keys(C.CATALOGUE).filter(id => C.CATALOGUE[id].in3d && C.CATALOGUE[id].in3d[1] !== 1);
  for (const id of kinds) for (const [wx, wy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]){ const W = 9, H = 9, x = 4, y = 4, wall = (X, Y) => X === x + wx && Y === y + wy && (wx || wy);
    const isFloor = (X, Y) => X > 0 && Y > 0 && X < W - 1 && Y < H - 1 && !wall(X, Y), p = {type: id, x, y}, M = C.inside3d([p], isFloor);
    if (M.length && p.bed) out.push({id, prop: p, bed: p.bed, model: M[0]}); }
  return out; }
/* what must hold of one sleeper in one bed */
export function sleeperFaults(L, B){ const out = [], {bed, model, prop} = B, Ln = L.lieLine(bed), F0 = L.bedFoot(bed), eps = .02;
  const inside = ([x, y]) => x >= F0.x0 - eps && x <= F0.x0 + F0.w + eps && y >= F0.y0 - eps && y <= F0.y0 + F0.h + eps;
  if (F0.x0 !== model.x || F0.y0 !== model.y || F0.w !== model.w || F0.h !== model.h) out.push(`the bed's footprint is read wrong (${F0.x0},${F0.y0} ${F0.w}x${F0.h} against ${model.x},${model.y} ${model.w}x${model.h})`);
  if (!inside(Ln.head) || !inside(Ln.foot)) out.push('the sleeper lies past the bed\'s outline');
  for (const q of Ln.blanket) if (!inside(q)) { out.push('the blanket hangs past the bed'); break; }
  const own = [Math.floor(prop.x) + .5, Math.floor(prop.y) + .5]; if (Math.hypot(Ln.head[0] - own[0], Ln.head[1] - own[1]) > Math.hypot(Ln.foot[0] - own[0], Ln.foot[1] - own[1])) out.push('the head lies at the foot, not on the pillow');
  const kb = L.bedModelKey(bed), ks = L.sleeperKey(bed); if (!(ks > kb)) out.push(`the sleeper is drawn before the bed's base (${ks.toFixed(2)} against ${kb.toFixed(2)}): the bed would cover them`); if (ks - kb > .2) out.push('the sleeper is drawn far after the bed: things in front of the bed would fall behind them');
  return out; }
export async function sleepers(){ const L = await imp('src/view/bedlay.js'), B = await bedsEveryWay(), out = [];
  if (B.length < 12) return [F('error', 'world', `Sleepers in their beds: only ${B.length} beds could be laid to check (four kinds in four facings wanted).`, 'tools/police/camp285.mjs')];
  for (const b of B){ const bad = sleeperFaults(L, b); for (const t of bad) out.push(F('error', 'world', `A sleeper in a ${b.id} lying ${b.bed.dx},${b.bed.dy}: ${t}.`, 'src/view/bedlay.js', 'Lay the sleeper along the bed from its pillow to its foot, after its base, under its blanket.')); }
  if (!out.length) out.push(F('info', 'world', `Sleepers in their beds: ${B.length} beds (${[...new Set(B.map(b => b.id))].join(', ')}) in every facing, the head on the pillow, the body and blanket inside the bed, drawn after its base.`, 'src/view/bedlay.js'));
  return out; }

/* -------------------------------------------------------------------- seats */
export async function seatsEveryWay(){ const C = await imp('src/world/catalogue.js'), S = await imp('src/world/seats.js'), out = [];
  for (const id of Object.keys(S.SEATS)){ const e = C.CATALOGUE[id]; if (!e) continue; const model = e.k === 'model' || !id.startsWith('f_');
    for (let r = 0; r < 4; r++){ const W = 12, H = 12, tiles = new Uint8Array(W*H).fill(1), block = new Uint8Array(W*H), d = {W, H, tiles, block, props: []};
      let objs = []; if (model){ const v = C.faced(0, r), [w, h] = C.footOf(id, v); objs = [{type: id, x: 5, y: 5, v, w, h}]; for (let y = 5; y < 5 + h; y++) for (let x = 5; x < 5 + w; x++) block[y*W + x] = 1; }
      else d.props.push({type: id, x: 5, y: 5, face: r, solid: true});
      const focus = [[5.5, 8.5], [8.5, 5.5], [5.5, 2.5], [2.5, 5.5]][r];
      for (const s of S.seatsOf(d, objs, {foci: [[focus[0], focus[1], 'campfire']]})) out.push({id, r, model, s, thing: objs[0] || d.props[0]}); } }
  return out; }
export function seatFaults(S, q){ const out = [], s = q.s, T = q.thing, w = q.model ? T.w : 1, h = q.model ? T.h : 1, x0 = q.model ? T.x : Math.floor(T.x), y0 = q.model ? T.y : Math.floor(T.y), sp = S.SEAT_TUNE.fwd + .02;
  if (!(s.sx >= x0 - sp && s.sx <= x0 + w + sp && s.sy >= y0 - sp && s.sy <= y0 + h + sp)) out.push(`the sitter's hips (${s.sx.toFixed(2)},${s.sy.toFixed(2)}) off the seat`);
  if (Math.hypot(s.sx - s.x, s.sy - s.y) > sp) out.push('the sitter drawn more than a hair from the seat\'s own spot');
  if (!(s.h >= 5 && s.h <= 9)) out.push(`the seat's height ${s.h} not at a sitter's hip`);
  const key = s.sx + s.sy + s.dk, behind = s.back && s.rest;
  if (behind && !(key < s.key)) out.push('a sitter with their back to the eye drawn over the seat\'s backrest');
  if (!behind && !(key > s.key)) out.push(`a sitter drawn under the seat (${s.back ? 'seen from behind on a seat with no back' : 'facing the eye'}): it would cover them as if they sat beside or behind it`);
  return out; }
export async function seats(){ const S = await imp('src/world/seats.js'), Q = await seatsEveryWay(), out = [];
  if (Q.length < 20) return [F('error', 'world', `Sitters on their seats: only ${Q.length} seats could be laid to check.`, 'tools/police/camp285.mjs')];
  for (const q of Q) for (const t of seatFaults(S, q)) out.push(F('error', 'world', `A sitter on a ${q.id} (facing ${q.s.dir}): ${t}.`, 'src/world/seats.js', 'Sit them on the seat\'s own spot at its height, drawn over a seat with no back.'));
  if (!out.length) out.push(F('info', 'world', `Sitters on their seats: ${Q.length} spots on ${new Set(Q.map(q => q.id)).size} kinds of seat in every facing, the hips on the seat at its height, drawn over a seat with no back from either side, behind only a backrest.`, 'src/world/seats.js'));
  return out; }

/* -------------------------------------------------------------------- the camps' areas */
export const KITS = [{name: 'bedrolls, four', shelter: 'roll', n: 4}, {name: 'lean-tos, four, a cart', shelter: 'tarp', n: 4, cart: 'cart', mules: 1}, {name: 'tents, six, a wagon, two mules, a banner', shelter: 'tent', n: 6, cart: 'wagon', mules: 2, banner: true, fire: 2},
  {name: 'bedrolls, six, two carried', shelter: 'roll', n: 6, hurt: 2, banner: true}, {name: 'at a dungeon, a cave', shelter: 'roll', n: 4, site: 0}, {name: 'snow, tents, the overhang', shelter: 'tent', n: 4, loc: 'snow', snow: true}];
export async function campArea(K, seed){ const SC = await imp('src/sim/scene.js'), C = await imp('src/world/catalogue.js');
  const camp = {kit: {shelter: K.shelter, fire: K.fire || 1, banner: !!K.banner, cart: K.cart || null, mules: K.mules || 0}, loc: K.loc || 'meadow', n: K.n, hurt: K.hurt || 0, site: K.site != null ? K.site : -1, snow: !!K.snow};
  const d = SC.buildArea(seed, 'bivouac', {terrain: 'grass', region: K.loc === 'snow' ? 'frostspine' : 'vellmarch', camp});
  d._r3 = C.as3d(d.props, () => true).concat(C.inside3d(d.props, (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1, {blocked: (x, y) => !!d.block[y*d.W + x]}));
  return d; }
export async function forwardArea(seed){ const SC = await imp('src/sim/scene.js'), C = await imp('src/world/catalogue.js'), d = SC.buildArea(seed, 'base', {terrain: 'grass', region: 'vellmarch'});
  d._r3 = C.as3d(d.props, () => true).concat(C.inside3d(d.props, (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1)); return d; }
/* the people at a camp: one per bed, asleep in it (a tent's out of sight), one on watch, the carried on their litters */
export function campPeople(d, n){ const S = d.spots, H = [];
  for (let i = 0; i < n; i++){ const b = (S.beds || [])[i]; let at = S.fire;
    if (b){ if (b.type === 'tent') at = b.door || b.tent; else if (b.cx != null) at = [b.cx, b.cy]; else if (b.cell){ const p = d.props.find(q => q.bed && Math.floor(q.x) === b.cell[0] && Math.floor(q.y) === b.cell[1]); at = p ? [p.bed.cx, p.bed.cy] : [b.cell[0] + .5, b.cell[1] + .5]; } }
    else if (S.seats && S.seats.length) at = S.seats[i % S.seats.length];
    H.push({id: 'h' + i, name: ['Brann', 'Wren', 'Odrin', 'Brynja', 'Tamsin', 'Hale'][i] || 'X' + i, x: at[0], y: at[1], px: at[0], py: at[1], sleep: i > 0 && !!b, inTent: b && b.type === 'tent' && i > 0, bedI: i, anim: {walk: 0, work: null}, facing: 1}); }
  if (H[0]){ const w = S.watch || S.fire; H[0].x = H[0].px = w[0]; H[0].y = H[0].py = w[1]; }
  return H; }
const kitThings = d => d.objs.filter(o => !o.low).concat(d._r3).map(o => ({x: o.x, y: o.y, w: o.w || 1, h: o.h || 1, type: o.type, scenery: o.scenery, up: /tent|wagon|bannerpole|leanto|overhang|delvemouth|packmule|hitchrail/.test(o.type) ? (o.type === 'bannerpole' ? 60 : 34) : 14}));

/* -------------------------------------------------------------------- the camera */
export async function frames(o){ o = o || {}; const CF = await imp('src/view/campframe.js'), out = [], seen = [];
  const areas = []; for (const K of KITS) for (const seed of o.seeds || [11, 4097]) areas.push({name: K.name, d: await campArea(K, seed), n: K.n});
  for (const seed of o.seeds || [11, 4097]) areas.push({name: 'the forward camp', d: await forwardArea(seed), n: 4});
  for (const A of areas){ const things = kitThings(A.d), people = campPeople(A.d, A.n);
    for (const P of PHONES){ const dev = devOf(P), V = CF.visibleOf(dev, dev.headerB, dev.footerT), boxes = CF.campBoxes(A.d, things, people), Fr = CF.fitFrame(boxes, V, dev.ws);
      if (!Fr){ out.push(F('error', 'ui', `The camp (${A.name}) on the ${P.name}: nothing to frame.`, 'src/view/campframe.js')); continue; }
      const off = boxes.filter(q => !(q.opt && Fr.dropped) && CF.outside(q.box, Fr.cam, Fr.z, V, dev.ws) > 2);
      if (Fr.z < CF.CAMP_FRAME.zMin - 1e-6) out.push(F('error', 'ui', `The camp (${A.name}) on the ${P.name} framed at zoom ${Fr.z.toFixed(2)}, under the floor ${CF.CAMP_FRAME.zMin}: faces too small to read.`, 'src/view/campframe.js'));
      if (off.length) out.push(F('error', 'ui', `The camp (${A.name}) on the ${P.name} at zoom ${Fr.z.toFixed(2)}: ${off.length} of ${boxes.length} things outside the space between the header and the foot (${[...new Set(off.map(q => q.k))].slice(0, 5).join(', ')}).`, 'src/view/campframe.js', 'Frame the whole camp, zoomed out as far as it needs, never past the floor.'));
      // its middle in the space's middle
      const U = Fr.box, mid = CF.onScreen(...isoBack((U[0] + U[2])/2, (U[1] + U[3])/2), Fr.cam, Fr.z, V, dev.ws), vm = (V.top + V.bot)/2;
      if (Math.abs(mid[1] - vm) > dev.H*.04 || Math.abs(mid[0] - V.W/2) > dev.W*.04) out.push(F('error', 'ui', `The camp (${A.name}) on the ${P.name} sits off the middle of the space (${Math.round(mid[0] - V.W/2)}, ${Math.round(mid[1] - vm)} px).`, 'src/view/campframe.js'));
      // held still: the same people for three seconds, and one walking off: at most one re-frame a hold
      const CC = new CF.CampCam(); let c0 = null, moved = 0; for (let f = 0; f < 180; f++){ const r = CC.step('k', A.d, things, people, V, dev.ws, Fr.z, f*16.7); if (f > 60){ if (!c0) c0 = r.cam.slice(); else if (Math.hypot(r.cam[0] - c0[0], r.cam[1] - c0[1]) > 1e-6) moved++; } }
      if (moved) out.push(F('error', 'ui', `The camp's camera (${A.name}, ${P.name}) moved by itself while nobody stirred.`, 'src/view/campframe.js', 'Hold the frame still; re-frame only when someone would leave the space.'));
      const walker = Object.assign({}, people[0]), CC2 = new CF.CampCam(); let n0 = 0; for (let f = 0; f < 360; f++){ walker.x += .04; walker.y -= .01; const r = CC2.step('k', A.d, things, [walker, ...people.slice(1)], V, dev.ws, Fr.z, f*16.7); void r; n0 = CC2.n; }
      if (n0 > Math.ceil(360*16.7/1000/CF.CAMP_FRAME.hold) + 1) out.push(F('error', 'ui', `The camp's camera (${A.name}, ${P.name}) re-framed ${n0} times in six seconds after one walker: it drifts after people.`, 'src/view/campframe.js'));
      seen.push(Fr.z); } }
  if (!out.length) out.push(F('info', 'ui', `The camp framed: ${areas.length} camps on ${PHONES.length} phones, every piece and person inside the space between the header and the foot at zoom ${Math.min(...seen).toFixed(2)} to ${Math.max(...seen).toFixed(2)}, its middle in the middle, held still.`, 'src/view/campframe.js'));
  return out; }
const isoBack = (X, Y) => [(X/16 + Y/8)/2, (Y/8 - X/16)/2];

/* -------------------------------------------------------------------- the strike */
export async function strikePlay(d, H, o){ const CS = await imp('src/view/campstrike.js'), run = {d, heroes: H}, P = CS.planStrike(run, o); let t = 0, early = null;
  while (!P.done && t < 120){ CS.strikeStep(P, run, .05); t += .05; if (!early && P.done && P.t >= P.cap - 1e-6) early = 'cap'; }
  return {P, t, faults: CS.strikeFaults(P), capped: P.t >= P.cap - 1e-6, H}; }
export async function strikes(o){ o = o || {}; const out = [], rows = [];
  for (const K of KITS) for (const seed of o.seeds || [11, 4097, 9001]){ const d = await campArea(K, seed), H = campPeople(d, K.n); if (K.hurt) for (const h of H.slice(-K.hurt)){ h.carried = true; h.sleep = false; }
    const R = await strikePlay(d, H);
    for (const t of R.faults) out.push(F('error', 'world', `Striking the camp (${K.name}, seed ${seed}): ${t}.`, 'src/view/campstrike.js', 'Strike everything before they gather: every bedroll rolled and carried, the fire out, the canvas down, the load on.'));
    if (R.capped) out.push(F('error', 'world', `Striking the camp (${K.name}, seed ${seed}) ran to its cap (${R.P.cap} s): the rest packed at once.`, 'src/view/campstrike.js', 'Keep the jobs inside the cap.'));
    const up = R.P.log.filter(l => l.did === 'up').length; if (up < H.length) out.push(F('error', 'world', `Striking the camp (${K.name}): ${H.length - up} of ${H.length} never got up.`, 'src/view/campstrike.js'));
    const ownBeds = R.P.items.filter(it => it.k === 'bed'); if (!ownBeds.every(it => R.P.log.some(l => l.did === 'packed bed'))) out.push(F('error', 'world', `Striking the camp (${K.name}): a bedroll was rolled but never carried to the packs.`, 'src/view/campstrike.js'));
    rows.push(R.t); }
  { const d = await forwardArea(11), H = campPeople(d, 4); for (const h of H){ h.sleep = false; } const R = await strikePlay(d, H, {all: true});
    for (const t of R.faults) out.push(F('error', 'world', `The forward camp packing up: ${t}.`, 'src/view/campstrike.js')); rows.push(R.t); }
  if (!out.length) out.push(F('info', 'world', `Striking the camp: ${rows.length} camps struck before they go, ${Math.min(...rows).toFixed(0)} to ${Math.max(...rows).toFixed(0)} s at the scene's pace: everyone up, every bedroll rolled and carried, the fire doused, the canvas down, the load on.`, 'src/view/campstrike.js'));
  return out; }

/* -------------------------------------------------------------------- static */
export async function statics(){ const w = read('src/view/world.js'), out = [], sl = (w.match(/  sleeper\(g, e, layers, S, now\)\{[\s\S]*?\n  \}/) || [''])[0];
  if (!/const inBed = bedOf\(e\)/.test(w) || !/if \(inBed\)\{ x0 = kx = inBed\.cx; y0 = ky = inBed\.cy; \}/.test(w)) out.push(F('error', 'world', 'A sleeper is laid where their own body stands, not at the bed (view/world.js unit).', 'src/view/world.js', 'Lay the sleeper at the bed: x0, y0 the bed\'s middle.'));
  if (!/key0 = kx \+ ky \+ \(inBed \? (\(inBed\.after != null \? inBed\.after : )?BED_LAY\.after\)? :/.test(w)) out.push(F('error', 'world', 'A sleeper\'s draw order is no longer the bed\'s own (at the bed, BED_LAY.after past its middle: view/bedlay.js sleeperKey): the bed can cover them.', 'src/view/world.js'));
  const iS = w.indexOf('if (inBed && !e.art)'), iSh = w.indexOf('if (SHADE.on && !this.ulCell){ const k = e.small ? .7 : 1, cb = contactBlob');      /* (iq-m5-351: not in a person's lit cell) */
  if (iS < 0 || iSh < 0 || iS > iSh) out.push(F('error', 'world', 'A sleeper gets a standing person\'s shadow on the ground before their bed.', 'src/view/world.js'));
  const iBody = sl.search(/lyingOf\(still, ang, roll\)/), iBl = Math.min(sl.search(/crispFill\(g, P\)/), sl.search(/art\('bedcover'/)); if (iBody < 0 || iBl < 0 || iBody > iBl) out.push(F('error', 'world', 'The blanket is no longer drawn after the sleeper\'s body (view/world.js sleeper).', 'src/view/world.js'));
  if (!/else if \(onSeat\)\{ x0 = kx = onSeat\.sx; y0 = ky = onSeat\.sy; \}/.test(w)) out.push(F('error', 'world', 'A sitter is drawn where their walk left them, not on the seat\'s spot.', 'src/view/world.js'));
  if (!/onSeat\.back && !onSeat\.rest\) this\.seatCover/.test(w)) out.push(F('error', 'world', 'A sitter seen from behind on a seat with no back no longer has the seat\'s near side over their legs.', 'src/view/world.js'));
  const cw = read('src/view/campwatch.js'); if (!/this\.pack = planStrike\(run\)/.test(cw) || !/if \(P\.done\) this\.setOut\(\)/.test(cw)) out.push(F('error', 'world', 'The camp by the road is no longer struck before the Company gathers to leave.', 'src/view/campwatch.js'));
  if (!/packTick\(dt\)/.test(read('src/view/campmap.js'))) out.push(F('error', 'world', 'The forward camp no longer packs up on screen.', 'src/view/campmap.js'));
  const m = read('src/main.js'); if (!/bivouac\.cc\.step\(/.test(m) || !/campMap\.cc\.step\(/.test(m)) out.push(F('error', 'ui', 'A camp\'s camera is no longer framed by view/campframe.js.', 'src/main.js'));
  if (!out.length) out.push(F('info', 'world', 'Sleepers laid at their beds in the bed\'s own order with the blanket after; sitters on their seats; the camps struck before they go; framed by view/campframe.js.', 'src/view/world.js'));
  return out; }

/* -------------------------------------------------------------------- tools: the browser */
export async function tools(){
  const port = process.env.PORT; if (!port) return [F('info', 'ui', 'The camp\'s frame in the browser was not checked (serve the folder and set PORT to include it).', 'tools/camp285.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'ui', `No game server on port ${port}: the camp's frame in the browser was not checked.`, 'tools/camp285.cjs')]; }
  let txt = ''; try { txt = execSync(`node tools/camp285.cjs ${port}`, {cwd: ROOT, encoding: 'utf8', timeout: 900000, env: Object.assign({}, process.env)}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
  if (/the camps hold their frame/.test(txt)) return [F('info', 'ui', `the camp's frame in the browser: ${txt.trim().split('\n').filter(l => /^ok/.test(l)).length} camps framed and still`, 'tools/camp285.cjs')];
  const L = txt.trim().split('\n').filter(l => /^FAIL/.test(l));
  return L.length ? L.slice(0, 12).map(l => F('error', 'ui', `the camp's frame: ${l.replace(/^FAIL /, '')}`, 'tools/camp285.cjs')) : [F('error', 'ui', `the camp's frame check did not finish: ${txt.trim().split('\n').slice(-2).join(' ')}`, 'tools/camp285.cjs')]; }

/* -------------------------------------------------------------------- the canary: each part shown a broken case it must catch */
export async function canary(){ const L = await imp('src/view/bedlay.js'), S = await imp('src/world/seats.js'), CS = await imp('src/view/campstrike.js'), bad = [];
  const B = (await bedsEveryWay())[0]; if (!B) return ['no bed to break'];
  const flip = Object.assign({}, L, {lieLine: b => { const r = L.lieLine(b); return Object.assign({}, r, {head: r.foot, foot: r.head}); }}); if (!sleeperFaults(flip, B).length) bad.push('a sleeper laid head to foot was not caught');
  const under = Object.assign({}, L, {sleeperKey: b => L.bedModelKey(b) - .1}); if (!sleeperFaults(under, B).length) bad.push('a sleeper drawn under the bed was not caught');
  const off = Object.assign({}, L, {lieLine: b => { const r = L.lieLine(b); return Object.assign({}, r, {head: [r.head[0] + 1.4, r.head[1] + 1.4]}); }}); if (!sleeperFaults(off, B).length) bad.push('a sleeper lying beside the bed was not caught');
  const Q = (await seatsEveryWay()).find(q => !q.s.rest && q.s.back); if (!Q) bad.push('no seat without a back seen from behind to break');
  else { const s = Object.assign({}, Q.s, {dk: Q.s.key - .03 - (Q.s.sx + Q.s.sy)}); if (!seatFaults(S, Object.assign({}, Q, {s})).length) bad.push('a sitter drawn behind a stump with no back was not caught');
    const s2 = Object.assign({}, Q.s, {sx: Q.s.sx + 1.2}); if (!seatFaults(S, Object.assign({}, Q, {s: s2})).length) bad.push('a sitter beside the stump was not caught'); }
  const d = await campArea(KITS[0], 11), H = campPeople(d, 4), run = {d, heroes: H}, P = CS.planStrike(run); for (let k = 0; k < 40; k++) CS.strikeStep(P, run, .05); P.done = true;
  if (!CS.strikeFaults(P).length) bad.push('a camp left half struck when they set out was not caught');
  return bad; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await statics(), ...await sleepers(), ...await seats(), ...await frames(), ...await strikes(), ...await tools()];
  for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); const c = await canary(); console.log(c.length ? 'canary FAIL: ' + c.join('; ') : 'canary ok'); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
