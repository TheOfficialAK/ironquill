// Seats everywhere (iq-m5-068, the user's Round 12 notes: "anyone may sit on any seat"). Data: every seat in the World
// Builder's seat registry (src/world/seats.js) is a catalogued thing with sitting spots inside its footprint in every
// turn, a facing, and a seat at a sitter's hip (its model's own seat height); every catalogued thing that looks like a
// seat by its name is in the registry. Live: towns, the Guild Quarter and a forward camp ticked headless (their own
// clocks): two people never book or sit on one spot, a sitter faces the way the seat faces (its back to the eye where
// the seat turns away), sits at the seat (never inside other furniture or standing in its cell), and people do sit.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const SITW = (await import(new URL('../../src/view/rigdata.js', import.meta.url))).SIT_WORK;
const imp = f => import(path.join(ROOT, f));
const at = 'src/world/seats.js';

export async function data(){
  const out = [], S = await imp('src/world/seats.js'), C = await imp('src/world/catalogue.js'), PA = await imp('src/view/propart.js'), R = await imp('src/world/rules.js');
  const SEAT_PX = [R.PERSON*.17, R.PERSON*.34], CHILD_PX = [R.PERSON*.17, R.PERSON*.42];      // (iq-m5-137: a row over the shorter sitter's hip at most; a child's raised chair, s.child, higher on purpose, iq-m5-321)
  for (const [id, s] of Object.entries(S.SEATS)){ const e = C.CATALOGUE[id];
    if (!e){ out.push(F('error', 'seats', `The seat "${id}" is not in the catalogue.`, at)); continue; }
    if (!(s.spots && s.spots.length) && !s.ring) out.push(F('error', 'seats', `The seat "${id}" has no sitting spots.`, at));
    if (!['front', 'out', 'any'].includes(s.face)) out.push(F('error', 'seats', `The seat "${id}" has no facing (front, out or any).`, at));
    if (s.face === 'front' && e.front == null) out.push(F('error', 'seats', `The seat "${id}" faces its front, but the catalogue gives it none.`, at));
    { const B = s.child ? CHILD_PX : SEAT_PX; if (!(s.h >= B[0] && s.h <= B[1])) out.push(F('error', 'seats', `The seat "${id}" is ${s.h} pixels high: not at a sitter's hip (${B.map(v => v.toFixed(1)).join(' to ')}).`, at)); }
    if (e.k === 'model'){ const md = PA.buildModel(id, 0, 1), dz = md.dims && md.dims.seat; if (!s.ring && dz == null) out.push(F('error', 'seats', `The seat model "${id}" has no seat height of its own (dims.seat).`, 'src/view/propart.js'));
      else if (dz != null && Math.abs(dz - s.h) > 1.5) out.push(F('error', 'seats', `The seat "${id}" says ${s.h} pixels, its model's seat is ${dz}.`, at));
      for (let rot = 0; rot < 4; rot++){ const v = C.faced(0, rot), [w, h] = C.footOf(id, v), sp = S.spotsOf({type: id, x: 0, y: 0, v, w, h}, true);
        for (const q of sp){ if (q.x < 0 || q.y < 0 || q.x > w || q.y > h) out.push(F('error', 'seats', `"${id}" turned ${rot}: a spot at ${q.x.toFixed(2)},${q.y.toFixed(2)} lies off its ${w}x${h} footprint.`, at));
          if (s.face !== 'any' && (q.dir == null || q.dir < 0 || q.dir > 3)) out.push(F('error', 'seats', `"${id}" turned ${rot}: a spot with no facing.`, at));
          else if (s.face === 'front' && q.dir !== C.frontOf(id, v)) out.push(F('error', 'seats', `"${id}" turned ${rot}: a sitter faces ${q.dir}, the seat ${C.frontOf(id, v)}.`, at)); } } } }
  for (const id of Object.keys(C.CATALOGUE)) if (S.SEAT_LIKE.test(id) && !S.SEATS[id] && !C.CATALOGUE[id].unused) out.push(F('error', 'seats', `"${id}" looks like a seat but is not in the seat registry: nobody can sit on it.`, at, 'Give it its sitting spots and facing in src/world/seats.js.'));
  out.push(F('info', 'seats', `Seats in the registry: ${Object.keys(S.SEATS).length} kinds.`, at));
  return out; }

/* one map watched: every frame, the book and the sitters */
async function watch(name, map, g, secs, sync, out, tally){
  const C = await imp('src/world/catalogue.js'), dt = 1/30, W = map.L ? map.L.d : map.d; let sat = 0, bad = 0, maxSat = 0;
  const say = (text, w) => { bad++; if (bad <= 6) out.push(F('error', 'seats', `${name}: ${text}`, 'src/view/seating.js', w ? `${w.id} at ${w.x.toFixed(1)},${w.y.toFixed(1)}` : '')); };
  const solidAt = new Map(); for (const o of [...(W.objs || []), ...((map.L && map.L.r3) || []), ...(map.r3 || []), ...(W._r3 || [])]) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) if (C.isSolid(o.type)) solidAt.set(y*W.W + x, o);
  for (const p of W.props || []) if (p.solid) solidAt.set(Math.floor(p.y)*W.W + Math.floor(p.x), p);
  const seen = new Set();
  for (let i = 0; i < secs/dt; i++){ if (sync && i % 30 === 0) sync(); map.tick(g, dt); const book = map.seats; if (!book) continue;
    const by = new Map(); let n = 0;
    for (const w of map.walkers.values()){ for (const s of [w.seated, w.seatGo]){ if (!s) continue; const o = by.get(s.id); if (o && o !== w){ say(`${o.id} and ${w.id} both have the seat at ${s.x.toFixed(1)},${s.y.toFixed(1)}.`, w); } by.set(s.id, w);
        if (book.by.get(s.id) !== w.id) say(`${w.id} sits or walks to a seat the book gives to ${book.by.get(s.id) || 'nobody'}.`, w); }
      if (!w.seated || w.glide) continue; n++; const s = w.seated; seen.add(w.id);
      if (Math.hypot(w.x - s.sx, w.y - s.sy) > .05) say(`${w.id} sits ${Math.hypot(w.x - s.sx, w.y - s.sy).toFixed(2)} of a tile off its seat.`, w);
      if (w.facing !== s.fc || (s.back ? w.seatView !== 'back' : w.seatView != null)) say(`${w.id} does not face the way its ${s.type} faces.`, w);
      if (!SITW.has(w.anim.work)) say(`${w.id} is on a seat but not sat (${w.anim.work}).`, w);
      const o = solidAt.get(Math.floor(w.y)*W.W + Math.floor(w.x)); if (o && o !== s.of && !(s.of && s.of.from === o)) say(`${w.id} sits inside a ${o.type} on its ${s.type}.`, w); }
    sat += n; maxSat = Math.max(maxSat, n); }
  tally.seats += map.seats ? map.seats.size : 0; tally.sitters += seen.size;
  out.push(F(seen.size ? 'info' : 'warn', 'seats', `${name}: ${map.seats ? map.seats.size : 0} seats, ${seen.size} people sat down in ${secs} s (at most ${maxSat} at once).`, 'src/view/seating.js'));
  return bad; }

export async function live(o){
  o = o || {}; const out = [], CM = await imp('src/view/citymap.js'), HM = await imp('src/view/hallmap.js'), GU = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js');
  const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0; const tally = {seats: 0, sitters: 0};
  const secs = o.secs || 60; let bad = 0;
  for (const [id, hr] of o.towns || [['town', 13], ['saltmere', 19], ['highmoor', 15], ['millbrook', 11]]){ g.clock = Math.floor(g.clock/H.DAY)*H.DAY + hr/24*H.DAY;
    let c; try { c = new CM.CityMap(id); c.sync(g, new Set()); } catch (e){ out.push(F('warn', 'seats', `Could not build ${id}: ${e.message}`, 'src/view/citymap.js')); continue; }
    const sq = c.L.square || [c.L.d.W/2, c.L.d.H/2]; c.cam = sq.slice(); c.setWin();
    bad += await watch(`In ${c.P.name}`, c, g, secs, () => c.sync(g, new Set()), out, tally); }
  // the Guild Quarter at a rank with its rooms raised, so its tavern and square have seats
  { const rooms = {}; for (const id of Object.keys(H.ROOMS)) rooms[id] = 2; const g2 = Object.assign({}, g, {rooms, realm: Object.assign({}, g.realm, {rank: 'B'}), rank: 'B'}); g2.clock = Math.floor(g.clock/H.DAY)*H.DAY + 19/24*H.DAY;
    try { const h = new HM.HallMap(); h.sync(g2, new Set()); bad += await watch('In the Guild Quarter', h, g2, secs, () => h.sync(g2, new Set()), out, tally); } catch (e){ out.push(F('warn', 'seats', `Could not build the Guild Quarter: ${e.message}`, 'src/view/hallmap.js')); } }
  // a forward camp (its view paints on a canvas, so its ground is read here): a log and stumps round the fire, each with a
  // way to it, turned to the fire
  { const SC = await imp('src/sim/scene.js'), S = await imp('src/world/seats.js'), RG = await imp('src/sim/rng.js');
    for (const k of [1, 2, 3]){ const d = SC.buildArea(RG.hashSeed('forwardcamp', 'saltmere', k) >>> 0, 'base', {terrain: 'farm', region: 'vellmarch'}), fire = d.spots.fire, sp = S.seatsOf(d, d.objs).filter(q => Math.hypot(q.x - fire[0], q.y - fire[1]) < 3);
      if (sp.length < 3) out.push(F('error', 'seats', `A forward camp (#${k}) has ${sp.length} seats by its fire (wants the log and two stumps).`, 'src/sim/scene.js'));
      for (const q of sp){ const fx = fire[0] - q.x, fy = fire[1] - q.y, [dx, dy] = (await imp('src/world/catalogue.js')).DIRS[q.dir]; if (dx*fx + dy*fy <= 0) out.push(F('error', 'seats', `A forward camp (#${k}): a sitter on the ${q.type} turns their back on the fire.`, 'src/world/seats.js')); } } }
  out.push(F('info', 'seats', `Seats watched: ${tally.seats}; people who sat down: ${tally.sitters}; faults: ${bad}.`, 'src/view/seating.js'));
  return out; }

if (import.meta.url === 'file://' + process.argv[1]){
  const r = [...await data(), ...await live({secs: +(process.argv[2] || 60)})]; for (const f of r) console.log(f.sev, f.text, f.fix || '', f.fix ? '' : '');
}
