// The Guild Quarter grown tier by tier (iq-m5-336a; the user's Q1 A and Q2 A of 25 Nov, and of 26 Nov the lodge's loft
// and the living rooms' furniture):
//   plots    every room of sim/hallgrid.js ROOM_GROW (and the Barracks) at every tier stands inside the estate's wall,
//            never over a lane, the square, the open grounds, another building, another room's ground at its top tier or
//            the Master Emeritus's house; its wings share a wall with it, their doorways on both
//   grows    each tier adds something seen from outside (a foot, a wing, a yard, a prop or a storey: the view's UP)
//   built    the Quarter laid at sampled mixes of tiers: no two buildings on the same ground, every door and every wing's
//            doorway walked to from the gate
//   loft     the household lodge's living floor has no bed on it; every bed in it stands on the loft, its ladder at the
//            loft's front, the loft reusable (layLoft) for any room
//   pieces   the new living furniture and the raised floor catalogued, scaled, seated or used, never a flat sprite
// canary(): a wing over a lane and a bed on the living floor must be caught
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the Guild Quarter grown tier by tier (iq-m5-336a)', AT = 'src/sim/hallgrid.js', STAFF_ABED = 16;      // (STAFF_ABED: the Quarter's staff who sleep in the lodge at most, view/hallmap.js STAFF)
const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inner = q => ({x: q.x + 1, y: q.y + 1, w: q.w - 2, h: q.h - 2});
const edge = (q, x, y) => x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h && (x === q.x || y === q.y || x === q.x + q.w - 1 || y === q.y + q.h - 1);

/* the faults of a growth table (pure: the canary hands it a bad one) */
export async function plotFaults(GROW){ const G = await imp('src/sim/guild.js'), HG = await imp(AT), H = await imp('src/sim/hall.js'), AL = await imp('src/sim/alastair.js'), out = [];
  const g = G.newGuild(); g.realm.rank = 'S'; g.rank = 'S'; for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier(id);
  const L = HG.buildHall(g), R = L.rooms, W = HG.WALL_RING, gy = W.y + W.h - 1;
  const open = ['court', 'yard', 'range', 'orchard', 'garden', 'pond', 'paddock'].map(id => R[id]).filter(Boolean).map(r => ({id: r.id, x: r.x, y: r.y, w: r.w, h: r.h}));
  const lanes = HG.LANES.map(([x, y, w, h]) => ({id: 'lane', x, y, w, h}));
  const others = [...Object.entries(HG.GROUNDS_B).map(([id, f]) => [id, id === 'lodge' ? HG.lodgeFoot(3) : f]), ...Object.entries(HG.WINGS_B)].map(([id, f]) => ({id, x: f.x, y: f.y, w: f.w, h: f.h})).concat([Object.assign({id: 'quarters'}, AL.QUARTERS)]);
  const top = id => id === 'barracks' ? H.ROOMS.barracks.cost.length : id === 'great' ? 5 : H.maxTier(id);
  const ids = [...new Set(Object.keys(HG.PLAN).concat(Object.keys(GROW)))];
  const piecesOf = (id, t) => { const P = id === 'barracks' ? Object.assign({}, HG.PLAN.barracks, HG.growFoot('barracks', t)) : (() => { const G0 = GROW[id]; let f = null; if (G0 && G0.feet) for (const k of Object.keys(G0.feet).map(Number).sort((a, b) => a - b)) if (t >= k) f = G0.feet[k]; return Object.assign({}, HG.PLAN[id], f || {}); })();
    const out2 = [{k: 'foot', id, x: P.x, y: P.y, w: P.w, h: P.h}];
    for (const a of (GROW[id] || {}).adds || []) if (a.t <= t) out2.push({k: a.k, id: a.id || a.type, x: a.x, y: a.y, w: a.k === 'prop' ? (a.type === 'hallsteps' ? 4 : a.type === 'crane' ? 2 : a.type === 'fieldforge' || a.type === 'armsawning' ? 2 : 1) : a.k === 'row' ? (a.dx ? a.n : 1) : a.w, h: a.k === 'prop' ? (a.type === 'crane' ? 2 : 1) : a.k === 'row' ? (a.dy ? a.n : 1) : a.h, join: a.join || null, a});
    return out2; };
  const topPieces = Object.fromEntries(ids.map(id => [id, piecesOf(id, top(id))]));
  for (const id of ids){ for (let t = 1; t <= top(id); t++){ const P = piecesOf(id, t), foot = P[0], name = `${id} at tier ${t}`;
      for (const q of P){ const what = q.k === 'foot' ? 'its own footprint' : `its ${q.k} ${q.id}`;
        if (q.x <= W.x || q.y <= W.y || q.x + q.w > W.x + W.w - 1 || q.y + q.h > gy) out.push(F('error', NAME, `${name}: ${what} reaches the estate's wall or past it.`, AT));
        if (q.k !== 'prop' && q.k !== 'row') for (const l of lanes) if (over(q, l)) out.push(F('error', NAME, `${name}: ${what} lies over a lane at (${l.x}, ${l.y}).`, AT));
        for (const o of open) if (over(q, o)) out.push(F('error', NAME, `${name}: ${what} lies over the ${o.id}.`, AT));
        for (const o of others) if (o.id !== id && over(q, o)) out.push(F('error', NAME, `${name}: ${what} lies over the ${o.id}.`, AT));
        for (const [oid, OP] of Object.entries(topPieces)) if (oid !== id) for (const o of OP) if (over(q, o)) out.push(F('error', NAME, `${name}: ${what} lies over ${oid}'s ${o.k === 'foot' ? 'footprint' : o.id} at its top tier.`, AT));
        if (q.k === 'wing'){ if (over(inner(q), inner(foot)) || over(inner(q), foot)) out.push(F('error', NAME, `${name}: its wing ${q.id} stands inside the room itself.`, AT));
          if (q.join) for (const [x, y] of q.join) if (!edge(q, x, y) || !P.some(o => o !== q && (o.k === 'foot' || o.k === 'wing') && edge(o, x, y))) out.push(F('error', NAME, `${name}: its wing ${q.id}'s doorway at (${x}, ${y}) is not on a wall it shares with the room or its other wings.`, AT));
          if (!q.join && !q.a.door) out.push(F('error', NAME, `${name}: its wing ${q.id} has no way in.`, AT)); }
        for (const q2 of P) if (q2 !== q && q2.k !== 'foot' && q.k !== 'foot' && over(q.k === 'wing' ? inner(q) : q, q2.k === 'wing' ? inner(q2) : q2) && !(q.k === 'yard' || q2.k === 'yard')) out.push(F('error', NAME, `${name}: its ${q.id} and ${q2.id} stand on the same ground.`, AT)); } } }
  // each tier something seen outside: a foot, a wing, a yard, a prop, or the view's storey or masses for that tier
  return out; }

export async function check(){ const out = [], G = await imp('src/sim/guild.js'), HG = await imp(AT), H = await imp('src/sim/hall.js'), C = await imp('src/world/catalogue.js'), S = await imp('src/world/seats.js'), U = await imp('src/world/uses.js'), R = await imp('src/world/rules.js'), BA = await imp('src/view/buildart.js');
  out.push(...await plotFaults(HG.ROOM_GROW));
  // each tier adds something seen from outside (ROOM_GROW, or the view's UP or the mass grammar for that tier)
  const BS = await import('fs').then(fs => fs.readFileSync(new URL('../../src/view/buildart.js', import.meta.url), 'utf8')), MS = await import('fs').then(fs => fs.readFileSync(new URL('../../src/world/masses.js', import.meta.url), 'utf8'));
  for (const [id, G0] of Object.entries(HG.ROOM_GROW)){ const svc = id === 'great' ? 'g_great' : (HG.PLAN[id] || {svc: 'g_' + id}).svc, up = [...BS.matchAll(new RegExp(`  ${svc}: \\{([^\\n]*)`, 'g'))].map(m => m[1]).join(' ');
    const topT = id === 'great' || id === 'barracks' ? 5 : Math.min(5, H.maxTier(id));      /* (a room of fewer tiers, the Map Room's four: only its own, iq-m5-336b) */
    for (let t = 2; t <= topT; t++){ const added = (G0.adds || []).some(a => a.t === t) || (G0.feet && G0.feet[t]) || (G0.door2 && G0.door2.t === t) || new RegExp(`\\b${t}: \\{`).test(up) || (id === 'great' && /g_great/.test(MS)) || (id === 'barracks' && t <= 5);
      if (!added) out.push(F('error', NAME, `${id}: tier ${t} adds nothing seen from outside.`, AT)); } }
  // the Quarter laid at sampled mixes of tiers: no two buildings on the same ground, every door walked to from the gate
  let seed = 336; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
  for (let k = 0; k < 14; k++){ const g = G.newGuild(); g.realm.rank = ['E', 'D', 'C', 'B', 'A', 'S'][k % 6]; g.rank = g.realm.rank;
    for (const id of Object.keys(H.ROOMS)) g.rooms[id] = Math.floor(rnd()*(H.maxTier(id) + 1));
    if (k % 3 === 1){ const ids = Object.keys(HG.ROOM_GROW).filter(id => id !== 'great'), id = ids[k % ids.length]; if (g.rooms[id] < H.maxTier(id)) g.project = {room: id, tier: g.rooms[id] + 1, days: 4, done: 2}; }
    let L; try { L = HG.buildHall(g); } catch (e){ out.push(F('error', NAME, `The Quarter could not be laid (${JSON.stringify(g.rooms)}): ${e.message}`, AT)); continue; }
    const d = L.d, B = (L.bld || []).filter(b => b.state !== 'plot');
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (over(inner(B[i]), inner(B[j]))) out.push(F('error', NAME, `${B[i].id} and ${B[j].id} stand on the same ground (${JSON.stringify(g.rooms)}).`, AT));
    const seen = new Uint8Array(d.W*d.H), Q = [], gate = d.raid.gate, push = (x, y) => { const i = y*d.W + x; if (x < 0 || y < 0 || x >= d.W || y >= d.H || seen[i] || d.tiles[i] !== 1 || d.block[i]) return; seen[i] = 1; Q.push(i); };
    push(gate.x + 1, gate.y); push(gate.x + 1, gate.y - 1); while (Q.length){ const i = Q.pop(), x = i % d.W, y = (i / d.W) | 0; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
    for (const b of B) if (b.state === 'built' && (b.doors || []).length && !(b.doors || []).some(([x, y]) => seen[y*d.W + x])) out.push(F('error', NAME, `${b.id}'s doors cannot be walked to from the gate (${JSON.stringify(g.rooms)}).`, AT));
    if (L.rooms.lodge && L.rooms.lodge.state === 'built'){ const HH = await imp('src/sim/household.js'); L.wantBeds = Math.min(HH.beds(g), HG.LODGE_SEEN); if (String(HH.HOUSE_TUNE.beds) !== String(HG.LODGE_BEDS)) out.push(F('error', NAME, 'The lodge\'s beds (LODGE_BEDS) no longer match the household\'s (HOUSE_TUNE.beds).', AT)); out.push(...loftFaults(L, 'the lodge')); } }
  // the new pieces: catalogued, scaled, seated or used, drawn in 3D
  for (const id of ['hisettle', 'armchair', 'firebench', 'hearthchair', 'trestleboard', 'trestlebench', 'loftdeck', 'loftbed', 'deckladder', 'hallsteps', 'workshelter', 'armsawning', 'cloisterbay']){
    if (!C.CATALOGUE[id] || C.CATALOGUE[id].k !== 'model') out.push(F('error', NAME, `"${id}" is not a 3D model in the catalogue.`, 'src/world/catalogue.js'));
    if (!R.SCALE[id]) out.push(F('error', NAME, `"${id}" has no scale against a person.`, 'src/world/rules.js'));
    if (!S.SEATS[id] && !U.USES[id] && !U.BEDS[id] && !U.EXEMPT[id]) out.push(F('error', NAME, `"${id}" is neither sat on, used, slept in nor only looked at.`, 'src/world/uses.js')); }
  for (const svc of ['g_store', 'g_gueststable', 'g_aisle', 'g_washhouse', 'g_ward', 'g_bathwing', 'g_coalstore', 'g_foundry', 'g_armstore']) if (!BA.GUILD_USES.includes(svc)) out.push(F('error', NAME, `The wing "${svc}" has no build of its own in the Quarter's stone.`, 'src/view/buildart.js'));
  // the raised floor laid in any room (reusable): a dry run on a room of its own
  { const put = () => true, L0 = HG.layLoft({x: 0, y: 0, w: 9, h: 6}, 5, {put, putV: put, K: () => {}, keepEast: 1}); if (L0.beds.length !== 5 || !L0.ladder || L0.ladder.y !== HG.LOFT.deep) out.push(F('error', NAME, 'The raised floor (layLoft) does not lay its beds and its ladder in a room of its own.', AT)); }
  { const src = (await import('fs')).readFileSync(new URL('../../src/view/hallmap.js', import.meta.url), 'utf8'), m = src.match(/const HH_SEEN = (\d+)/); if (!m || HG.LODGE_SEEN < +m[1]) out.push(F('error', NAME, `The lodge's loft is sized for ${HG.LODGE_SEEN} of the household about at once, fewer than the Quarter shows (HH_SEEN ${m && m[1]}).`, AT)); }
  out.push(F('info', NAME, `${Object.keys(HG.ROOM_GROW).length} rooms grow tier by tier on their own ground; the lodge sleeps on its loft.`, AT));
  return out; }

/* the lodge's living floor and its loft (pure over a laid Quarter) */
export function loftFaults(L, name){ const out = [], d = L.d, rm = L.rooms.lodge, lf = rm && rm.loft; if (!rm) return out;
  if (!lf) return [F('error', NAME, `${name} has no loft.`, AT)];
  const inR = (x, y) => x >= rm.x && x < rm.x + rm.w && y >= rm.y && y < rm.y + rm.h, onLoft = (x, y) => x >= rm.x && x < rm.x + rm.w && y >= lf.y && y < lf.y + lf.h;
  for (const p of d.props){ const x = Math.floor(p.x), y = Math.floor(p.y); if (!inR(x, y)) continue;
    if (/^(f_bunk|f_cot|f_bedroll)$/.test(p.type)){ if (!onLoft(x, y) || p.m3 !== 'loftbed') out.push(F('error', NAME, `${name} has a bed on its living floor at (${x - rm.x}, ${y - rm.y}).`, AT)); } }
  if (!lf.ladder || lf.ladder.y !== lf.y + lf.h) out.push(F('error', NAME, `${name}'s loft has no ladder at its front edge.`, AT));
  if (!lf.beds.length) out.push(F('error', NAME, `${name}'s loft has no beds on it.`, AT));
  if (L.wantBeds != null && lf.beds.length > L.wantBeds + 3) out.push(F('error', NAME, `${name}'s loft holds ${lf.beds.length} pallets for ${L.wantBeds} helpers: a hall of empty beds, not a home.`, AT));
  if (L.wantBeds != null && lf.beds.length < L.wantBeds) out.push(F('error', NAME, `${name}'s loft holds ${lf.beds.length} pallets for the ${L.wantBeds} who sleep there: some would sleep out of sight.`, AT));
  // the ladder's foot walked to from the room's door
  if (lf.foot && d.tiles){ const W = d.W, seen = new Set(), Q = [], ok = (x, y) => x >= 0 && y >= 0 && x < W && y < d.H && d.tiles[y*W + x] === 1 && !d.block[y*W + x];
    for (const B of L.bld || []) if (B.id === 'lodge') for (const [x, y] of B.doors || []) if (ok(x, y)){ seen.add(x + ',' + y); Q.push([x, y]); }
    while (Q.length){ const [x, y] = Q.pop(); for (const [a, c] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (ok(a, c) && !seen.has(a + ',' + c)){ seen.add(a + ',' + c); Q.push([a, c]); } }
    const fx = Math.floor(lf.foot[0]), fy = Math.floor(lf.foot[1]); if (!seen.has(fx + ',' + fy)) out.push(F('error', NAME, `${name}'s ladder cannot be walked to from its door.`, AT)); }
  return out; }

export async function canary(){ await imp('src/sim/guild.js'); const HG = await imp(AT), bad = JSON.parse(JSON.stringify(HG.ROOM_GROW));
  bad.tavern.adds.push({t: 3, id: 'bad_wing', k: 'wing', x: 16, y: 20, w: 5, h: 6, svc: 'g_store', name: 'Bad', join: [[18, 25]]});
  const a = (await plotFaults(bad)).some(f => /lane/.test(f.text));
  const fake = {d: {props: [{type: 'f_bunk', x: 20.5, y: 44.5, m3: null}]}, rooms: {lodge: {x: 16, y: 41, w: 10, h: 5, loft: {x: 16, y: 41, w: 8, h: 2, beds: [{x: 16, y: 41}], ladder: {x: 17, y: 43}}}}};
  const b = loftFaults(fake, 'a lodge').some(f => /living floor/.test(f.text));
  return a && b; }
