// Towns' placement (place4, 21 Dec; the user: "All items"): every town, village and city drawn by view/citymap.js, all
// that stands checked together. Errors: something standing on another's cell; a seat facing the side of a thing that is
// neither what it is sat at nor another seat; and the town's placer failing to use the atlas's rules (zone 'town', src/
// world/placerules.js): with the rules on, an outdoor piece whose spot breaks its rule takes the nearest spot within two
// cells that meets it (G.preferClean in src/world/place.js), so the town must break fewer rules than with that search off,
// and lose next to nothing for it (at most 1 piece in 1,000). What still breaks its rule, with no clean spot near, is
// reported as information, piece by piece.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
/* what was laid out of doors standing on a house's own ring of wall and door cells */
export function inDoorways(L){ const out = [], d = L.d, on = (b, x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h && (x === b.x || y === b.y || x === b.x + b.w - 1 || y === b.y + b.h - 1);
  for (const b of L.bld){ if (b.open) continue;
    for (const o of L.objs) if (!o.in && !o.hung){ let hit = false; for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) if (on(b, x, y)) hit = true; if (hit) out.push(`${o.type} at ${o.x},${o.y}`); }
    for (const p of d.props) if (p.solid && !p.hung && p.type !== 'gone' && on(b, Math.floor(p.x), Math.floor(p.y))) out.push(`${p.type} at ${Math.floor(p.x)},${Math.floor(p.y)}`); }
  return out; }
export async function world({quick} = {}){
  const out = [], C = await imp('src/world/catalogue.js'), CM = await imp('src/view/citymap.js'), W0 = await imp('src/sim/world.js'), PR = await imp('src/world/placerules.js'), P = await imp('src/world/place.js');
  const say = (t, where, fix) => { if (out.length < 40) out.push(F('error', 'world', t, where, fix || 'Lay it through the town\'s placer (view/citymap.js, PLG) with the zone named, so a piece whose spot breaks its rule takes the nearest clean spot.')); };
  const every = W0.PLACES.filter(p => !p.dyn), places = every.slice(0, quick ? 4 : 14), rest = quick ? [] : every.slice(14), was = P.LEDGERS.on;      /* (447: the places past the first fourteen are read too, once: three benches faced a cart or a candle there, and carts, hedges and a rick stood in doorways) */ P.LEDGERS.on = true;
  let pieces = 0, seats = 0; const tally = {}, count = [0, 0], broke = [0, 0];
  try {
    for (const pref of [false, true]){ CM.TOWN_RULES.on = true; CM.TOWN_RULES.prefer = pref;
      for (const pl of pref ? places.concat(rest) : places){ P.LEDGERS.list.length = 0; const counted = places.includes(pl); const L = CM.buildCity(pl.id), d = L.d, W = d.W, at = pl.name;
        if (counted) count[+pref] += L.objs.length + (d.props || []).length;
        if (counted) for (const l of P.LEDGERS.list) for (const b of l.breaches || []){ broke[+pref]++; if (pref){ const k = `${b.id} (${b.why})`; tally[k] = (tally[k] || 0) + 1; } }
        if (!pref) continue;
        for (const t of inDoorways(L)) say(`${at}: ${t} stands in a house's doorway.`, at, 'What is laid out of doors is kept off the houses\' own cells (view/citymap.js: `outdoors`, and the sweep before the props are numbered).');
        const owner = new Map(), things = [];
        for (const p of d.props || []) if (p.type !== 'gone' && !p.hung && PR.parts(p.type)) things.push({id: p.type, cells: [[Math.floor(p.x), Math.floor(p.y)]], f: p.face != null ? p.face : C.frontOf(p.type, p.v | 0)});
        for (const o of L.objs || []) if (!o.hung && !o.walk && PR.parts(o.type)){ const cells = []; for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) cells.push([x, y]); things.push({id: o.type, cells, f: o.face != null ? o.face : C.frontOf(o.type, o.v | 0)}); }
        for (const t0 of things){ pieces++; for (const [x, y] of t0.cells){ const k = y*W + x, o = owner.get(k); if (o && o !== t0) say(`${at}: ${t0.id} stands on ${o.id} at ${x},${y}.`, at); else owner.set(k, t0); } }
        for (const t0 of things){ if (!PR.SEATY.test(t0.id) || t0.f == null || !C.DIRS[t0.f]) continue; seats++; const [dx, dy] = C.DIRS[t0.f];
          const nook = (cx, cy) => C.DIRS.every(([ax, ay]) => { const j = (cy + ay)*W + cx + ax; return d.tiles[j] !== 1 || d.block[j] || owner.has(j); });
          const sideOK = (x, y, sx, sy) => { const o = owner.get((y + sy)*W + x + sx); return !o || o === t0 || PR.FOCUSY.test(o.id) || PR.SEATY.test(o.id) || (o.cells.length === 1 && nook(x + sx, y + sy)); };
          if (/^logseat/.test(t0.id) && t0.cells.every(([x, y]) => sideOK(x, y, -dx, -dy))) continue;      // (a log is sat from either side: it faults only where both sides are taken)
          for (const [x, y] of t0.cells){ const o = owner.get((y + dy)*W + x + dx); if (o && o.cells.length === 1 && nook(x + dx, y + dy)) continue;
            if (o && o !== t0 && !PR.FOCUSY.test(o.id) && !PR.SEATY.test(o.id) && !/cookpot|loom|spinwheel|well|fountain/.test(o.id)){ say(`${at}: the ${t0.id} at ${x},${y} faces the side of a ${o.id}.`, at, 'Turn the seat to the open ground or move what stands before it (view/citymap.js).'); break; } } } } }
  } finally { CM.TOWN_RULES.prefer = true; P.LEDGERS.on = was; }
  const n = places.length;
  if (broke[1] >= broke[0] && broke[0] > 0) say(`the towns break the atlas's rules ${broke[1]} times with the nearby search on and ${broke[0]} with it off: the search for a clean spot is not working.`, 'src/world/place.js', 'G.preferClean in src/world/place.js: an outdoor piece whose spot breaks its rule takes the nearest clean spot within two cells.');
  if (count[0] - count[1] > count[0]/1000) say(`the nearby search loses ${count[0] - count[1]} of ${count[0]} pieces in ${n} towns (more than 1 in 1,000).`, 'src/world/place.js', 'A moved piece must not take the spot a later piece was laid for: keep the search to open ground (view/citymap.js, preferClean).');
  if (!out.length){ const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${v}`).join(', ');
    out.push(F('info', 'world', `towns' placement: ${n + rest.length} towns (the rules counted in ${n}), ${pieces} standing pieces, ${seats} seats: none on another, no seat facing a thing's side; rule breaks ${broke[0]} -> ${broke[1]} with the nearby search, ${count[0] - count[1]} pieces lost of ${count[0]}. Still breaking, with no clean spot near: ${top}.`, 'tools/police/place4.mjs')); }
  return out; }

/* the canary: a haywain put back on a barn's own doorway must be read as standing in it */
export async function canary(){ const CM = await imp('src/view/citymap.js'), W0 = await imp('src/sim/world.js'), L = CM.buildCity(W0.PLACES.find(p => p.name === 'Saltcote').id), b = L.bld.find(b => b.svc === 'barn');
  if (inDoorways(L).length) return 'the town as built already has something in a doorway.'; const [x, y] = b.doors[0]; L.objs.push({type: 'haywain', v: 0, x, y, w: 2, h: 1});
  return inDoorways(L).length ? null : 'a haywain in the barn\'s doorway went unseen.'; }
