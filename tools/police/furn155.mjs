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
//        yards), the Guild Quarter and a forward camp: furniture used naturally, coming and going, never forced (the
//        user, 7 Nov: "the furniture doesn't have to ALL be used and ALWAYS be used. just naturally so. comes and goes"):
//        most kinds present are used some time in the day, every workplace's own tools during its hours, never most of
//        the pieces in sight at once; each user standing beside their piece (never across the room, never floating).
//        Kinds nobody came to in the day are listed, not failed.
// Drawn in front (iq-m5-161, the user, 7 Nov: "ensure that the object itself doesn't appear ON TOP of the person"): in
//        the world layer, for every spot a user stands on to use every placed piece, their depth as view/world.js works
//        it out (view/steady.js useKey, from the cell they stand on, with the depth's slack either way) against the
//        piece's (a 3D piece's strips under the user wherever its columns fall, view/propart.js; one image for a piece of
//        up to two cells; a sprite's own): a user on the near side drawn after every part of it over them, a user behind
//        it before it. Live: an inn's common room full by half past seven of an evening; the watch at drill.
// Run on its own: node tools/police/furn155.mjs [secs]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/world/uses.js';
/* a natural rhythm (iq-m5-161): at least `used` of the kinds present are used some time in a played day; at most `busy`
   of the pieces in sight are in use at any one look */
export const NATURAL = {used: .6, busy: .5};

function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const usersOf = u => !!(u.by || u.folk || u.hall || u.camp || u.search || u.lighter || u.climb || u.hero || u.watch);
/* the depth order of a user at a piece (iq-m5-161): the keys view/world.js draws the piece at under the user (a 3D piece's
   strips a tile-column wide, sorted at the front-most footprint cell under each, view/propart.js paintModel, at every
   way its columns can fall; a piece of up to two cells one image at its front-most cell; a sprite at its own place), and
   the user's (view/steady.js useKey from the cell they stand on, the depth's slack STEADY.slack either way). Returns
   null when right, else a word on what is wrong */
export function drawnOver(SD, t, model, s){
  const w = model ? t.w || 1 : 1, h = model ? t.h || 1 : 1, x0 = Math.floor(t.x), y0 = Math.floor(t.y), L = s.lean || [0, 0];
  const e = {task: {lean: s.lean}}, sum = s.at[0] + s.at[1], keys = [-.06, .06].map(dv => SD.useKey(e, s.at[0], s.at[1], sum + dv));
  const lx = s.at[0] + L[0], ly = s.at[1] + L[1], px = ((lx - ly) - (x0 - y0))*16, span = [px - 15, px + 15];      // (the figure's width with what it holds, view/rig.js)
  let pk = [];
  if (!model) pk = [t.x + t.y - (t.flat ? .6 : 0)];
  else if (w + h <= 3) pk = [x0 + y0 + w + h - 1 - .01];
  else for (let a = 0; a < 16; a++) for (let sx = a - 16*(h + 3); sx < 16*(w + 3); sx += 16){ if (sx + 16 <= span[0] || sx >= span[1]) continue;
    const k = Math.max(-h, Math.min(w - 1, Math.round(sx/16))); let best = -1e9; for (const d of [k, k + 1]){ const j = Math.min(h - 1, w - 1 - d); if (j >= Math.max(0, -d)) best = Math.max(best, 2*j + d); }
    if (best < -1e8) best = w + h - 2; pk.push(x0 + y0 + best + 1 - .01); }
  if (!pk.length) return null; const sl = L[0] + L[1];
  if (sl < 0 && Math.min(...keys) <= Math.max(...pk)) return `drawn over the person using it from in front (their depth ${Math.min(...keys).toFixed(2)}, the piece's ${Math.max(...pk).toFixed(2)})`;
  if (sl > 0 && Math.max(...keys) >= Math.min(...pk)) return `drawn behind the person using it from behind it (their depth ${Math.max(...keys).toFixed(2)}, the piece's ${Math.min(...pk).toFixed(2)})`;
  return null; }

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
  // drawn in front (iq-m5-161): the renderer takes a person's depth from where they stand (never the lean) and through
  // view/steady.js useKey; the contact sheet orders its pieces the same way
  try { const fs = await import('fs'), R = new URL('../../', import.meta.url), W = fs.readFileSync(new URL('src/view/world.js', R), 'utf8'), Sh = fs.readFileSync(new URL('tools/furnstrip155.html', R), 'utf8');
    if (!/key0 = kx \+ ky\b/.test(W) || !/useKey\(e, kx, ky, depthOf\(e, key0\)\)/.test(W)) out.push(F('error', 'furniture in use', 'view/world.js no longer draws a person at a piece in the depth of the cell they stand on (kx, ky through view/steady.js useKey): the piece may be drawn over them.', 'src/view/world.js'));
    if (!/useKey\(/.test(Sh)) out.push(F('error', 'furniture in use', 'The contact sheet (tools/furnstrip155.html) does not order its pieces and users as the game does (view/steady.js useKey).', 'tools/furnstrip155.html')); } catch (e){ out.push(F('warn', 'furniture in use', `Could not read the renderer: ${e.message}`, 'src/view/world.js')); }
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
  o = o || {}; const out = [], U = await imp(AT), T = await imp('src/sim/dungeon.js'), SD = await imp('src/view/steady.js');
  const P = await places(o.towns || ['town', 'highmoor', 'saltmere', 'cinderhold', 'millbrook']), tally = {pieces: 0, reach: 0, kinds: new Map(), order: 0, over: 0};
  const judge = (name, d, things, owner, inScope) => {
    let own = -1; const free = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && (d.tiles[y*d.W + x] === (T.T ? T.T.FLOOR : 1) || d.tiles[y*d.W + x] === 1) && !d.block[y*d.W + x] && (!owner || owner[y*d.W + x] === own);      // (as the towns find them: a building's things from its own floor, the street's from the street, view/perform.js)
    for (const [t, model] of things){ const u = U.USES[t.type]; if (!u || !inScope(u)) continue; tally.pieces++; if (owner) own = owner[Math.floor(t.y)*d.W + Math.floor(t.x)];
      const S = U.useSpots(t, free, model), k = tally.kinds.get(t.type) || {n: 0, ok: 0}; k.n++; tally.kinds.set(t.type, k); if (!S.length) continue; k.ok++; tally.reach++;
      const [w, h] = model ? [t.w || 1, t.h || 1] : [1, 1], x0 = Math.floor(t.x), y0 = Math.floor(t.y);
      for (const s of S){ const inPiece = s.face.x >= x0 && s.face.x <= x0 + w && s.face.y >= y0 && s.face.y <= y0 + h;
        if (u.pose !== 'shoot'){ tally.order++; const bad = drawnOver(SD, t, model, s); if (bad){ tally.over++; if (tally.over <= 6) out.push(F('error', 'furniture in use', `${name}: the ${t.type} at ${x0},${y0} would be ${bad}, standing at ${s.at.map(v => v.toFixed(1)).join(',')}.`, 'src/view/steady.js')); } }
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
  if (tally.over > 6) out.push(F('error', 'furniture in use', `${tally.over} of ${tally.order} places users stand at a piece would draw the piece over them (or them over it from behind).`, 'src/view/steady.js'));
  out.push(F('info', 'furniture in use', `${tally.pieces} pieces people use in five towns, the Quarter and a camp; ${tally.reach} (${Math.round(sh*100)}%) with a free side, its user turned to it; ${tally.kinds.size} kinds; ${tally.order} places a user stands, ${tally.over} with the piece drawn over them.`, AT));
  return out; }

export async function live(o){
  o = o || {}; const out = [], U = await imp(AT), secs = o.secs || 40;
  // (the views time errands, marks and builds by performance.now too: a clock that moves a fifth of a millisecond a
  // reading here, so a day played is the same day every run, whatever the machine's load; iq-m5-156)
  const R0 = Math.random, P0 = performance.now.bind(performance); let fake = 1e6; Math.random = seeded(1550); performance.now = () => (fake += .2); U.USED.on = true; U.USED.by.clear();
  const present = new Map(), bad = {far: 0, n: 0, off: 0, offAt: []}, notePresent = (t, where) => { const u = U.USES[t] || (U.BEDS[t] ? {bed: true} : null); if (!u) return; let e = present.get(t); if (!e) present.set(t, e = new Set()); e.add(where); };
  // anyone at a piece: standing beside it (within reach of its cells), never across the room
  const eve = [], drilled = () => [...U.USED.by].some(([k, v]) => drillK.has(k) && v.who.has('watch'));
  const PF = await imp('src/view/perform.js'), drillK = new Set(PF.DRILL_USE.kinds), fighter = /arms master|sergeant|fencing|pit fighter|watch|guard|soldier|knight/, stray = new Map(), busy = {max: 0, at: '', n: 0};
  const check = (view, d, name) => { let inUse = 0; for (const w of view.walkers.values()){ const J = w.task || (w.job && !(w.path && w.path.length) ? w.job : null); const ty = J && (J.type || (J.spot && J.spot.type)); if (!ty || !U.USES[ty] || U.USES[ty].pose === 'shoot') continue;
      const at = J.at || (J.spot && J.spot.at), face = J.face || (J.spot && J.spot.face); if (!at || !face) continue; const off = Math.hypot(w.x - at[0], w.y - at[1]);
      if (off > .5){ if (off < 3 && J === w.task && !w.glide){ bad.off++; if (bad.off <= 3) bad.offAt.push(`${name}: the ${ty}'s user ${off.toFixed(2)} cells off their spot`); } continue; } bad.n++; inUse++;      // (pushed off their piece by the crowd, or stopped short of it: iq-m5-161)
      if (drillK.has(ty) && !w.hero && !w.rival && !fighter.test(w.role || '') && view.P) stray.set(w.role || '?', (stray.get(w.role || '?') || 0) + 1);      // (ordinary townsfolk leave the dummies, the rail and the heralds' board alone)
      if (Math.hypot(face.x - w.x, face.y - w.y) > 1.9) { bad.far++; if (bad.far < 4) out.push(F('error', 'furniture in use', `${name}: someone using the ${ty} stands ${Math.hypot(face.x - w.x, face.y - w.y).toFixed(1)} cells from it.`, 'src/view/perform.js')); } }
    return inUse; };
  // how much of what is in sight is in use at once (a town's pieces in the camera's window): a share, never most of it
  const busyNow = (c, things, name) => { let n = 0; const on = new Set(); for (const t of things) if (c.inWinRect(Math.floor(t.x), Math.floor(t.y), t.w || 1, t.h || 1, 0)) n++; if (n < 10) return;
    for (const w of c.walkers.values()){ const J = w.task; if (!J || !J.type || !U.USES[J.type] || !J.face || !c.inWin(w.x, w.y, 0) || Math.hypot(w.x - J.at[0], w.y - J.at[1]) > .5) continue; on.add(J.type + ':' + Math.floor(J.face.x) + ',' + Math.floor(J.face.y)); }      // (each piece once, however many at it)
    const k = on.size/n; busy.n++; if (k > busy.max){ busy.max = k; busy.at = `${name} (${on.size} of ${n} pieces in sight)`; } };
  try {
    const P = await places(o.towns || ['town', 'highmoor', 'saltmere', 'cinderhold', 'millbrook']), H = P.H, g = P.g;
    for (const c of P.towns){ if (c.err) continue; const d = c.L.d;
      for (const p of d.props || []){ const u = U.USES[p.type]; if (u && (u.by || u.folk) || U.BEDS[p.type] && /poorhouse/.test(((c.L.bld.find(b => p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h) || {}).svc) || '')) notePresent(p.type, c.P.name); }
      for (const q of (d.objs || []).concat(c.L.objs || [])){ const u = U.USES[q.type]; if (u && (u.by || u.folk)) notePresent(q.type, c.P.name); }
      const B = c.L.bld.filter(b => b.spec && b.svc !== 'home' && b.svc !== 'cemetery'), usable = []; for (const p of d.props || []) if (U.USES[p.type]) usable.push(p); for (const q of (d.objs || []).concat(c.L.objs || [])) if (U.USES[q.type]) usable.push(q);
      for (const hr of [7, 10, 13, 16, 19, 22]){ g.clock = Math.floor(g.clock/H.DAY)*H.DAY + hr/24*H.DAY;
        const stops = [c.L.square || [d.W/2, d.H/2]].concat(B.map(b => [b.x + b.w/2, b.y + b.h/2])); const per = Math.max(3, Math.round(secs*20/Math.max(1, stops.length)));
        for (const st of stops){ c.cam = st.slice(); c.setWin(); for (let k = 0; k < per; k++){ c.tick(g, .05); if (k % 8 === 0) check(c, d, c.P.name); if (k === per - 1) busyNow(c, usable, c.P.name); } } if (o.v) process.stderr.write(c.P.name + '@' + hr + ' '); } }
    // the watch at drill (iq-m5-161): the camera with each watchman, the gate guard and the captain on their rounds by day
    // (they drill when it suits them, now and then: view/perform.js drillGoal), until one has been seen at it
    for (const c of P.towns){ if (c.err || drilled()) continue; const W = [...c.walkers.values()].filter(w => /watch|guard/.test(w.role || '')); if (!W.length || !PF.drillGoal || !(c.L.d.props || []).concat(c.L.d.objs || [], c.L.objs || []).some(t => drillK.has(t.type))) continue;
      for (const hr of [9, 12, 15]){ g.clock = Math.floor(g.clock/H.DAY)*H.DAY + hr/24*H.DAY; for (const w of W){ for (let k = 0; k < secs*15 && !drilled(); k++){ c.cam = [w.x, w.y]; if (k % 20 === 0) c.setWin(); c.tick(g, .05); if (k % 8 === 0) check(c, c.L.d, c.P.name); } } } }
    // an inn's evening (iq-m5-161, the user: busy from dusk): a common room at half past seven, its patrons in
    for (const c of P.towns){ if (c.err || !c.pubs || !c.pubs.length) continue; const b = c.pubs[0], inB = w => w.x >= b.x && w.x < b.x + b.w && w.y >= b.y && w.y < b.y + b.h;
      g.clock = Math.floor(g.clock/H.DAY)*H.DAY + 19.5/24*H.DAY; c.cam = [b.x + b.w/2, b.y + b.h/2]; c.setWin(); for (let k = 0; k < 300; k++){ c.tick(g, .05); g.clock += .05*1.5; }
      const pats = [...c.walkers.values()].filter(w => w.pub === b && w.patron != null), inside = pats.filter(w => !w.gone && !w.away && inB(w)).length, all = [...c.walkers.values()].filter(w => !w.gone && !w.away && !w.outOfTown && inB(w)).length;
      eve.push(`${b.name || b.svc} in ${c.P.name}: ${inside} of ${pats.length} patrons in, ${all} in the room`);
      if (pats.length && (inside < .6*pats.length || all < 12)) out.push(F('error', 'furniture in use', `${b.name || 'The ' + b.svc} in ${c.P.name} at half past seven of an evening: ${inside} of its ${pats.length} patrons in, ${all} in the room; the user wants it busy from dusk (view/citymap.js PUB_EVE).`, 'src/view/citymap.js')); }
    // the Guild Quarter through a day
    if (P.hall && !P.hall.err){ const hm = P.hall, d = hm.L.d;
      for (const p of d.props || []){ const u = U.USES[p.type]; if (u && u.hall && !/^(strike|shoot)$/.test(u.pose) || U.BEDS[p.type]) notePresent(p.type, 'the Guild Quarter'); }
      for (const q of hm.objs || []){ const u = U.USES[q.type]; if (u && u.hall && !/^(strike|shoot)$/.test(u.pose)) notePresent(q.type, 'the Guild Quarter'); }
      for (const hr of [6.5, 9, 12, 15, 18, 20, 23]){ P.g2.clock = Math.floor(P.g2.clock/H.DAY)*H.DAY + hr/24*H.DAY; hm.sync(P.g2, new Set()); for (let k = 0; k < secs*100; k++){ hm.tick(P.g2, .05); if (k % 8 === 0) check(hm, d, 'The Guild Quarter'); } } }
    // a forward camp, its keeper, smith and messenger
    if (P.camp && !P.camp.err){ for (const q of P.camp.U || []) notePresent(q.type, 'a forward camp'); for (let k = 0; k < secs*40; k++){ P.camp.tick(P.g, .05); if (k % 8 === 0) check(P.camp, P.camp.d, 'A forward camp'); } }
  } finally { Math.random = R0; performance.now = P0; U.USED.on = false; }
  // used naturally, coming and going (the user, 7 Nov): most kinds present are used some time in a played day, a
  // workplace's own tools are, and the rest may stand idle that day; nothing is forced into use to pass a check
  const heroOnly = t => { const u = U.USES[t]; return u && u.hero && !u.by && !u.folk && !u.watch; };
  let used = 0, miss = 0, counted = 0; const idle = []; for (const [t, where] of present){ if (heroOnly(t)) continue; counted++; if (U.USED.by.has(t)){ used++; continue; } miss++; idle.push(t); }
  const share = counted ? used/counted : 1; if (share < NATURAL.used) out.push(F('error', 'furniture in use', `Only ${used} of ${counted} kinds of furniture present were used in a played day (${Math.round(share*100)}%): people should come and go to them (under ${Math.round(NATURAL.used*100)}% means they are not going to them at all).`, AT));
  for (const T0 of PF.TRADES){ if (T0[1] !== 'work' || !T0[3]) continue; const L = T0[3].filter(k => present.has(k)); if (L.length && !L.some(k => U.USED.by.has(k))) out.push(F('error', 'furniture in use', `Nobody worked at their own trade's things (${L.join(', ')}) in a played day: a workplace's tools are used while it is open.`, 'src/view/perform.js')); }
  if (busy.max > NATURAL.busy) out.push(F('error', 'furniture in use', `${Math.round(busy.max*100)}% of the pieces in sight were in use at once (${busy.at}): use comes and goes, a share stands idle.`, 'src/view/perform.js'));
  if (!drilled()) out.push(F('error', 'furniture in use', 'The town watch never drilled at a dummy, the tilt rail or the heralds\' board on its rounds (view/perform.js drillGoal).', 'src/view/perform.js'));
  for (const [r, n] of stray) out.push(F('error', 'furniture in use', `A ${r} was seen ${n} times at the dummies, the tilt rail or the heralds' board: ordinary townsfolk leave them alone (only heroes, the watch and the arms masters use them).`, 'src/view/perform.js'));
  if (idle.length) out.push(F('info', 'furniture in use', `Stood idle all of a played day (natural, never forced): ${idle.sort().join(', ')}.`, AT));
  if (eve.length) out.push(F('info', 'furniture in use', `Of an evening, half past seven: ${eve.join('; ')}.`, 'src/view/citymap.js'));
  if (bad.n && bad.off/(bad.n + bad.off) > .02) out.push(F('error', 'furniture in use', `${bad.off} of ${bad.n + bad.off} looks at people at a piece found them off their spot (pushed off by the crowd or stopped short of it), e.g. ${bad.offAt.join('; ')}.`, 'src/view/crowd.js'));
  if (bad.n && bad.far/bad.n > .02) out.push(F('error', 'furniture in use', `${bad.far} of ${bad.n} looks at people at a piece found them out of its reach.`, 'src/view/perform.js'));
  const by = {}; for (const e of U.USED.by.values()) for (const w of e.who) by[w] = (by[w] || 0) + 1;
  out.push(F('info', 'furniture in use', `A played day: ${used} of ${counted} kinds of furniture present were used (${miss} not); at most ${Math.round(busy.max*100)}% of the pieces in sight in use at once (${busy.n} looks); ${bad.n} looks at people at their piece, ${bad.far} out of reach, ${bad.off} off their spot. Kinds used by: ${Object.entries(by).map(([k, v]) => k + ' ' + v).join(', ')}.`, AT));
  if (o.tally) o.tally.used = U.USED.by, o.tally.present = present;
  return out; }

if (import.meta.url === 'file://' + process.argv[1]){
  const secs = +(process.argv[2] || 40), r = [...await data(), ...await world(), ...await live({secs})];
  for (const f of r) console.log(f.sev, f.text);
}
