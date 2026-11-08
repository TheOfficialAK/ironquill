// Furniture people use (iq-m5-155, the user, 7 Nov: "every furniture should be designed to be interacted with and have
// drawn with people using it"). Three layers, on src/world/uses.js (the registry), view/rigdata.js (the poses) and the
// views that walk people (view/perform.js and view/citymap.js in the towns, view/hallmap.js in the Guild Quarter,
// view/campmap.js at a forward camp):
//
// data:  every piece of furniture in the World Builder's catalogue (src/world/catalogue.js: furniture, decor, street
//        things, lights, animals' homes, vehicles, set pieces) is a seat, a bed, used (USES: a pose, a side, the height its
//        user's hands meet it, and who uses it) or exempt with its reason; every pose has frames in the rig and reaches
//        the height it is used at; a 3D piece is tall enough where its user's hands meet it; every use has someone who uses
//        it; the sat poses bring their stool.
// world: in five towns, the Guild Quarter and a forward camp as built, every piece somebody uses has a free cell beside
//        it on its working side, its user turned to it, on the same floor (never through a wall, never out of a shut
//        building to a thing in the street).
// live:  the towns ticked through a day (the camera at each of their buildings in turn and at their wells, pumps and
//        yards), the Guild Quarter and a forward camp: every kind of piece present with someone to use it is used at
//        least once, in its pose, by someone standing beside it (never across the room, never floating).
// Run on its own: node tools/police/furn155.mjs [secs]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/world/uses.js';

function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const usersOf = u => !!(u.by || u.folk || u.hall || u.camp || u.search || u.lighter || u.climb || u.hero);

export async function data(){
  const out = [], U = await imp(AT), C = await imp('src/world/catalogue.js'), RD = await imp('src/view/rigdata.js'), S = await imp('src/world/seats.js');
  let PA = null; try { PA = await imp('src/view/propart.js'); } catch (e){ PA = null; }
  const n = {seat: 0, bed: 0, use: 0, exempt: 0};
  for (const id of Object.keys(C.CATALOGUE)){ if (!U.isFurn(id)) continue; const c = U.useClass(id);
    if (!c){ out.push(F('error', 'furniture in use', `"${id}" (${C.CATALOGUE[id].g}) is neither used by anyone nor exempt: give it a use (src/world/uses.js USES: its pose, side, height and users) or say why it is only looked at (EXEMPT).`, AT)); continue; }
    n[c]++; }
  for (const [id, u] of Object.entries(U.USES)){
    if (!C.CATALOGUE[id]) out.push(F('error', 'furniture in use', `USES names "${id}", which the catalogue does not know.`, AT));
    const strike = u.pose === 'strike' || u.pose === 'shoot';
    if (!strike && !(RD.CYCLES[u.pose] && RD.CYCLES[u.pose].length && RD.WORK_POSE[u.pose])) out.push(F('error', 'furniture in use', `"${id}" is used in the pose "${u.pose}", which the rig has no frames for (view/rigdata.js CYCLES and WORK_POSE).`, AT));
    const R = U.REACH[u.pose]; if (!R) out.push(F('error', 'furniture in use', `The pose "${u.pose}" (used at "${id}") has no reach in REACH.`, AT));
    else if (u.h < R[0] || u.h > R[1]) out.push(F('error', 'furniture in use', `"${id}" is worked at ${u.h} of a person's height, out of the "${u.pose}" pose's reach (${R[0]} to ${R[1]}): the hands would not meet it.`, AT));
    if (!usersOf(u)) out.push(F('error', 'furniture in use', `"${id}" has a use but nobody to use it (no trade, errand, the Quarter's people, the camp's, the heroes or a search).`, AT));
    if (!u.what || /\.\.\.|  /.test(u.what)) out.push(F('error', 'furniture in use', `"${id}": its use is not said plainly ("${u.what}").`, AT));
    if (/^(weavesit|spinsit)$/.test(u.pose) && !RD.CYCLES[u.pose].every(f => f.sit && f.stool)) out.push(F('error', 'furniture in use', `"${id}" is used sat, but the pose "${u.pose}" does not bring its stool.`, 'src/view/rigdata.js'));
    if (PA && PA.MODELS && PA.MODELS[id] && C.CATALOGUE[id].k === 'model'){ let top = 0; try { for (const s of PA.MODELS[id](0).solids || []) if (s.bb) top = Math.max(top, s.bb[5]); } catch (e){ top = 0; }
      if (top && u.h > top/30 + .12 && !strike && u.pose !== 'look') out.push(F('error', 'furniture in use', `"${id}" stands ${(top/30).toFixed(2)} of a person tall, but its user's hands are put at ${u.h}: they would work in the air above it.`, AT)); } }
  for (const id of Object.keys(U.BEDS)) if (!C.CATALOGUE[id]) out.push(F('error', 'furniture in use', `BEDS names "${id}", which the catalogue does not know.`, AT));
  for (const id of Object.keys(U.EXEMPT)) if (!C.CATALOGUE[id]) out.push(F('error', 'furniture in use', `EXEMPT names "${id}", which the catalogue does not know.`, AT));
  if (!(U.USE_TUNE.lean > 0 && U.USE_TUNE.lean < .45)) out.push(F('error', 'furniture in use', `The lean towards a piece (${U.USE_TUNE.lean} of a tile) would carry a user off their own cell.`, AT));
  if (!S.SEATS.f_throne) out.push(F('error', 'furniture in use', 'The throne is no seat.', 'src/world/seats.js'));
  out.push(F('info', 'furniture in use', `Catalogue furniture: ${n.use} used at their work, ${n.seat} seats, ${n.bed} beds, ${n.exempt} only looked at (EXEMPT, each with its reason).`, AT));
  return out; }

/* the places as built: towns, the Quarter at a late rank, a forward camp */
async function places(ids){
  const CM = await imp('src/view/citymap.js'), HM = await imp('src/view/hallmap.js'), GU = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), CP = await imp('src/view/campmap.js');
  const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
  const towns = []; for (const id of ids){ try { const c = new CM.CityMap(id); c.sync(g, new Set()); c.ready = true; towns.push(c); } catch (e){ towns.push({err: e.message, id}); } }
  const rooms = {}; for (const id of Object.keys(H.ROOMS)) rooms[id] = 3; const g2 = Object.assign({}, g, {rooms, realm: Object.assign({}, g.realm, {rank: 'A'}), rank: 'A'});
  let hall = null; try { hall = new HM.HallMap(); hall.sync(g2, new Set()); } catch (e){ hall = {err: e.message}; }
  let camp = null; try { camp = new CP.CampMap({id: 'fc1', place: 'saltmere', at: 3}); camp.sync(g); } catch (e){ camp = {err: e.message}; }
  return {g, g2, towns, hall, camp, H}; }

export async function world(o){
  o = o || {}; const out = [], U = await imp(AT), T = await imp('src/sim/dungeon.js');
  const P = await places(o.towns || ['town', 'highmoor', 'saltmere', 'cinderhold', 'millbrook']), tally = {pieces: 0, reach: 0, kinds: new Map()};
  const judge = (name, d, things, owner, inScope) => {
    let own = -1; const free = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && (d.tiles[y*d.W + x] === (T.T ? T.T.FLOOR : 1) || d.tiles[y*d.W + x] === 1) && !d.block[y*d.W + x] && (!owner || owner[y*d.W + x] === own);      // (as the towns find them: a building's things from its own floor, the street's from the street, view/perform.js)
    for (const [t, model] of things){ const u = U.USES[t.type]; if (!u || !inScope(u)) continue; tally.pieces++; if (owner) own = owner[Math.floor(t.y)*d.W + Math.floor(t.x)];
      const S = U.useSpots(t, free, model), k = tally.kinds.get(t.type) || {n: 0, ok: 0}; k.n++; tally.kinds.set(t.type, k); if (!S.length) continue; k.ok++; tally.reach++;
      const [w, h] = model ? [t.w || 1, t.h || 1] : [1, 1], x0 = Math.floor(t.x), y0 = Math.floor(t.y);
      for (const s of S){ const inPiece = s.face.x >= x0 && s.face.x <= x0 + w && s.face.y >= y0 && s.face.y <= y0 + h;
        const near = u.pose === 'shoot' ? 6 : 1.01, gap = Math.max(x0 - (s.at[0] - .5) - 1, (s.at[0] - .5) - (x0 + w), y0 - (s.at[1] - .5) - 1, (s.at[1] - .5) - (y0 + h), -1) + 1;
        if (!inPiece) out.push(F('error', 'furniture in use', `${name}: a user of the ${t.type} at ${x0},${y0} would face away from it.`, AT));
        if (gap > near) out.push(F('error', 'furniture in use', `${name}: a user of the ${t.type} at ${x0},${y0} would stand ${gap.toFixed(1)} cells off it.`, AT));
        if (owner){ const a = owner[Math.floor(s.at[1])*d.W + Math.floor(s.at[0])], b = owner[y0*d.W + x0]; if (a !== b) out.push(F('error', 'furniture in use', `${name}: the ${t.type} at ${x0},${y0} would be used from ${a >= 0 && b < 0 ? 'inside a building, through its wall' : 'the street, through a building\'s wall'}.`, AT)); } } } };
  for (const c of P.towns){ if (c.err){ out.push(F('warn', 'furniture in use', `Could not build ${c.id}: ${c.err}`, 'src/view/citymap.js')); continue; }
    const d = c.L.d, things = []; for (const p of d.props || []) things.push([p, false]); for (const q of (d.objs || []).concat(c.L.objs || [])) things.push([q, true]);
    judge(c.P.name, d, things, c.owner, u => u.by || u.folk); }
  if (P.hall && !P.hall.err){ const d = P.hall.L.d, things = []; for (const p of d.props || []) things.push([p, false]); for (const q of P.hall.objs || []) things.push([q, true]); judge('The Guild Quarter', d, things, null, u => u.hall); }
  else out.push(F('warn', 'furniture in use', `Could not build the Guild Quarter: ${P.hall && P.hall.err}`, 'src/view/hallmap.js'));
  if (P.camp && !P.camp.err){ const d = P.camp.d, things = []; for (const p of d.props || []) things.push([p, false]); for (const q of d.objs || []) things.push([q, true]); judge('A forward camp', d, things, null, u => u.camp); }
  for (const [k, v] of tally.kinds) if (!v.ok) out.push(F('error', 'furniture in use', `No ${k} placed (${v.n} of them) has a free cell beside it on its working side: nobody can use one.`, AT));
  const sh = tally.pieces ? tally.reach/tally.pieces : 1; if (sh < .8) out.push(F('warn', 'furniture in use', `Only ${Math.round(sh*100)}% of the pieces people use have a free side to use them from.`, AT));
  out.push(F('info', 'furniture in use', `${tally.pieces} pieces people use in five towns, the Quarter and a camp; ${tally.reach} (${Math.round(sh*100)}%) with a free side, its user turned to it; ${tally.kinds.size} kinds.`, AT));
  return out; }

export async function live(o){
  o = o || {}; const out = [], U = await imp(AT), secs = o.secs || 40;
  // (the views time errands, marks and builds by performance.now too: a clock that moves a fifth of a millisecond a
  // reading here, so a day played is the same day every run, whatever the machine's load; iq-m5-156)
  const R0 = Math.random, P0 = performance.now.bind(performance); let fake = 1e6; Math.random = seeded(1550); performance.now = () => (fake += .2); U.USED.on = true; U.USED.by.clear();
  const present = new Map(), bad = {far: 0, n: 0}, notePresent = (t, where) => { const u = U.USES[t] || (U.BEDS[t] ? {bed: true} : null); if (!u) return; let e = present.get(t); if (!e) present.set(t, e = new Set()); e.add(where); };
  // anyone at a piece: standing beside it (within reach of its cells), never across the room
  const check = (view, d, name) => { for (const w of view.walkers.values()){ const J = w.task || (w.job && !(w.path && w.path.length) ? w.job : null); const ty = J && (J.type || (J.spot && J.spot.type)); if (!ty || !U.USES[ty] || U.USES[ty].pose === 'shoot') continue;
      const at = J.at || (J.spot && J.spot.at), face = J.face || (J.spot && J.spot.face); if (!at || !face || Math.hypot(w.x - at[0], w.y - at[1]) > .5) continue; bad.n++;
      if (Math.hypot(face.x - w.x, face.y - w.y) > 1.9) { bad.far++; if (bad.far < 4) out.push(F('error', 'furniture in use', `${name}: someone using the ${ty} stands ${Math.hypot(face.x - w.x, face.y - w.y).toFixed(1)} cells from it.`, 'src/view/perform.js')); } } };
  try {
    const P = await places(o.towns || ['town', 'highmoor', 'saltmere', 'cinderhold', 'millbrook']), H = P.H, g = P.g;
    for (const c of P.towns){ if (c.err) continue; const d = c.L.d;
      for (const p of d.props || []){ const u = U.USES[p.type]; if (u && (u.by || u.folk) || U.BEDS[p.type] && /poorhouse/.test(((c.L.bld.find(b => p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h) || {}).svc) || '')) notePresent(p.type, c.P.name); }
      for (const q of (d.objs || []).concat(c.L.objs || [])){ const u = U.USES[q.type]; if (u && (u.by || u.folk)) notePresent(q.type, c.P.name); }
      const B = c.L.bld.filter(b => b.spec && b.svc !== 'home' && b.svc !== 'cemetery');
      for (const hr of [7, 10, 13, 16, 19, 22]){ g.clock = Math.floor(g.clock/H.DAY)*H.DAY + hr/24*H.DAY;
        const stops = [c.L.square || [d.W/2, d.H/2]].concat(B.map(b => [b.x + b.w/2, b.y + b.h/2])); const per = Math.max(3, Math.round(secs*20/Math.max(1, stops.length)));
        for (const st of stops){ c.cam = st.slice(); c.setWin(); for (let k = 0; k < per; k++){ c.tick(g, .05); if (k % 8 === 0) check(c, d, c.P.name); } } if (o.v) process.stderr.write(c.P.name + '@' + hr + ' '); } }
    // the pieces nobody came to in the day: the camera at each (its nearest people come to it), a day hour, a while
    for (const c of P.towns){ if (c.err) continue; const d = c.L.d, things = []; for (const p of d.props || []) things.push(p); for (const q of (d.objs || []).concat(c.L.objs || [])) things.push(q);
      const want = new Set([...present.keys()].filter(t => !U.USED.by.has(t))); if (!want.size) break;
      const tries = new Map(); for (const t of things){ if (!want.has(t.type) || U.USED.by.has(t.type) || (tries.get(t.type) || 0) >= 3) continue; tries.set(t.type, (tries.get(t.type) || 0) + 1); for (const hr of U.BEDS[t.type] ? [22, 23.5] : [9, 12, 15]){ g.clock = Math.floor(g.clock/H.DAY)*H.DAY + hr/24*H.DAY; c.cam = [t.x, t.y]; c.setWin(); c.choreBias = U.FOLK.has(t.type) ? t.type : null; for (let k = 0; k < secs*60 && !U.USED.by.has(t.type); k++){ c.tick(g, .05); if (k % 8 === 0) check(c, d, c.P.name); } } } }
    for (const c of P.towns) if (!c.err) c.choreBias = null;
    // the Guild Quarter through a day
    if (P.hall && !P.hall.err){ const hm = P.hall, d = hm.L.d;
      for (const p of d.props || []){ const u = U.USES[p.type]; if (u && u.hall && !/^(strike|shoot)$/.test(u.pose) || U.BEDS[p.type]) notePresent(p.type, 'the Guild Quarter'); }
      for (const q of hm.objs || []){ const u = U.USES[q.type]; if (u && u.hall && !/^(strike|shoot)$/.test(u.pose)) notePresent(q.type, 'the Guild Quarter'); }
      for (const hr of [6.5, 9, 12, 15, 18, 20, 23]){ P.g2.clock = Math.floor(P.g2.clock/H.DAY)*H.DAY + hr/24*H.DAY; hm.sync(P.g2, new Set()); for (let k = 0; k < secs*100; k++){ hm.tick(P.g2, .05); if (k % 8 === 0) check(hm, d, 'The Guild Quarter'); } } }
    // a forward camp, its keeper, smith and messenger
    if (P.camp && !P.camp.err){ for (const q of P.camp.U || []) notePresent(q.type, 'a forward camp'); for (let k = 0; k < secs*40; k++){ P.camp.tick(P.g, .05); if (k % 8 === 0) check(P.camp, P.camp.d, 'A forward camp'); } }
  } finally { Math.random = R0; performance.now = P0; U.USED.on = false; }
  const heroOnly = t => { const u = U.USES[t]; return u && u.hero && !u.by && !u.folk; };
  let used = 0, miss = 0; for (const [t, where] of present){ if (U.USED.by.has(t)){ used++; continue; } if (heroOnly(t)) continue; miss++;
    out.push(F('error', 'furniture in use', `Nobody used a ${t} in a played day (present in ${[...where].join(', ')}): ${U.USES[t] ? `it is for ${U.USES[t].what}` : 'it is slept in'}, but no one came to it.`, AT)); }
  if (bad.n && bad.far/bad.n > .02) out.push(F('error', 'furniture in use', `${bad.far} of ${bad.n} looks at people at a piece found them out of its reach.`, 'src/view/perform.js'));
  const by = {}; for (const e of U.USED.by.values()) for (const w of e.who) by[w] = (by[w] || 0) + 1;
  out.push(F('info', 'furniture in use', `A played day: ${used} of ${present.size} kinds of furniture present were used (${miss} not); ${bad.n} looks at people at their piece, ${bad.far} out of reach. Kinds used by: ${Object.entries(by).map(([k, v]) => k + ' ' + v).join(', ')}.`, AT));
  if (o.tally) o.tally.used = U.USED.by, o.tally.present = present;
  return out; }

if (import.meta.url === 'file://' + process.argv[1]){
  const secs = +(process.argv[2] || 40), r = [...await data(), ...await world(), ...await live({secs})];
  for (const f of r) console.log(f.sev, f.text);
}
