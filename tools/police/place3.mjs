// The hall's placement (place3, 21 Dec; the user: "All items"): the great hall, its rooms and the Guild Quarter, at three
// ranks and three conditions, everything that stands (the hall's own layout, sim/hallgrid.js, and its dressing,
// view/hallmap.js) checked together: nothing on another's cell, no room's open floor cut in two by what stands (each part
// 3 cells or more), and no seat facing the side of something that is neither what it is sat at nor another seat (a settle
// faced a door lantern, a hearth chair a woodstack). The rules: src/world/placerules.js, zone 'town' (the guild hall's sheets).
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
export async function world({quick} = {}){
  const out = [], C = await imp('src/world/catalogue.js'), HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js'), PR = await imp('src/world/placerules.js');
  const say = (t, where) => { if (out.length < 40) out.push(F('error', 'world', t, where, 'Lay it through the hall\'s placers with the zone named (sim/hallgrid.js, view/hallmap.js): they move a refused piece to the nearest cell that takes it.')); };
  const ids = Object.keys(H.ROOMS); let rooms = 0, pieces = 0, seats = 0;
  for (const rank of quick ? ['F', 'S'] : ['F', 'C', 'S']) for (const t of quick ? [1, 5] : [1, 3, 5]){
    const R = {}; ids.forEach((id, k) => R[id] = Math.min(H.maxTier ? H.maxTier(id) : 3, Math.floor(t*(k % 3 === 0 ? 1 : .8)))); R.vault = Math.min(5, t);
    const g = {rooms: R, realm: {rank}, rank, heroes: {}, clock: 5000, relics: {owned: [], shown: []}, trophies: [], vault: {trophies: []}};
    const HV = new HM.HallMap(); HV.sync(g, new Set()); const d = HV.L.d, W = d.W, at = `the hall at rank ${rank}, condition ${t}`, owner = new Map(), face = new Map(), things = [];
    for (const p of d.props || []) if (p.type !== 'gone' && !p.hung && PR.parts(p.type)) things.push({id: p.type, cells: [[Math.floor(p.x), Math.floor(p.y)]], f: p.face != null ? p.face : C.frontOf(p.type, p.v | 0)});
    for (const o of HV.objs || []) if (!o.hung && !o.walk && PR.parts(o.type)){ const cells = []; for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) cells.push([x, y]); things.push({id: o.type, cells, f: C.frontOf(o.type, o.v | 0)}); }
    const run = new Set(); for (const p of d.props || []) if (PR.stands(p.type) && !PR.parts(p.type)) run.add(Math.floor(p.y)*W + Math.floor(p.x)); for (const o of HV.objs || []) if (PR.stands(o.type) && !PR.parts(o.type)) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) run.add(y*W + x);
    for (const t0 of things){ pieces++; for (const [x, y] of t0.cells){ const k = y*W + x, o = owner.get(k); if (o && o !== t0) say(`${at}: ${t0.id} stands on ${o.id} at ${x},${y}.`, at); else owner.set(k, t0); } }
    for (let r = 0; r < d.rooms.length; r++){ const rm = d.rooms[r]; if (rm.w == null) continue; rooms++;
      const inR = (x, y) => x >= 0 && y >= 0 && x < W && y < d.H && d.roomOf[y*W + x] === r, free = (x, y) => inR(x, y) && d.tiles[y*W + x] === 1 && !owner.has(y*W + x) && (!d.block[y*W + x] || run.has(y*W + x)), seen = new Set(), parts = [];
      for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const k = y*W + x; if (seen.has(k) || !free(x, y)) continue; let n = 0; const q = [[x, y]]; seen.add(k);
        while (q.length){ const [a, b] = q.pop(); n++; for (const [dx, dy] of C.DIRS){ const xx = a + dx, yy = b + dy, kk = yy*W + xx; if (!seen.has(kk) && free(xx, yy)){ seen.add(kk); q.push([xx, yy]); } } }
        if (n >= 4) parts.push(n); }
      if (parts.length > 1) say(`${at}: the ${rm.id} (${rm.w}x${rm.h}) is cut in ${parts.length} by what stands in it (${parts.join(' + ')} cells).`, at); }
    for (const t0 of things){ if (!PR.SEATY.test(t0.id) || t0.f == null) continue; seats++; const [dx, dy] = C.DIRS[t0.f];
      const nook = (cx, cy) => C.DIRS.every(([ax, ay]) => { const j = (cy + ay)*W + cx + ax; return d.tiles[j] === 0 || d.block[j] || owner.has(j); });      // (a filler walled in on every side: nobody's way, as the placer allows)
      const bad = (xx, yy) => { const o = owner.get(yy*W + xx); return o && o !== t0 && !(o.cells.length === 1 && nook(xx, yy)) && !PR.FOCUSY.test(o.id) && !PR.SEATY.test(o.id) && !/cookpot|loom|spinwheel|well|fountain/.test(o.id) ? o : null; };
      if (/^logseat/.test(t0.id) && t0.cells.every(([x, y]) => !bad(x - dx, y - dy))) continue;      // (a log is sat from either side, src/world/seats.js face 'any': it faults only where both sides are taken, as the towns' check, place5)
      for (const [x, y] of t0.cells){ const o = bad(x + dx, y + dy); if (o){ say(`${at}: the ${t0.id} at ${x},${y} faces the side of a ${o.id}.`, at); break; } } } }
  if (!out.length) out.push(F('info', 'world', `the hall's placement: ${rooms} rooms, ${pieces} standing pieces, ${seats} seats: none on another, no room cut in two, no seat facing the side of a thing.`, 'tools/police/place3.mjs'));
  return out; }
