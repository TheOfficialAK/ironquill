/* Getting about (iq-m5-017, the user's note, 28 Oct): nobody has to walk everywhere. A journey is planned over the
   roads (on foot, or faster on the guild's mounts), the coach lines on the main roads, the riverboats between river
   landings (quick downstream, slower up) and the ships between the ports, taking the quickest way the purse allows.
   Fares follow local prices; boarding takes a while. The plan is a path of map points with legs, each leg's mode and
   share of the time and of the distance, so the map can show the Company walking, in a coach, on a boat or a ship.
   Seeded nothing: a plan depends only on the map, the weather and the guild. */
import { NODES, ROADS, weatherAt, pathLen } from './realm.js';
import { RIVERS, SEA_LANES, COACH_LINES, TRAVEL, REGIONS, regionsAt, NORTH_ROADS, TRAILS, karrowWalked, WALK_PX } from './world.js';
import { hasPerk } from './houses.js';
import { roadK, roadsKey } from './roads.js';
import { roadWeigh, roadTrue, roadTalesKey } from './roadtales.js';      // tales of the roads (iq-m5-265)      // the guild's paved roads and bridges (Treasury II, W4)
import { roadLine, groundAt } from './roadline.js';
import { northWalk, northK, northKey, northOpen, riverFrozen, isNorthEdge, isNorthNode } from './northways.js';      // the north's ways (M6.7, iq-m5-352): open from rank C, the passes shut in winter, sleds, the ice road      // the roads' own lines (iq-m5-067): walked along the curve the map draws
import { LAND_ROADS, LAND_LANES, LAND_COACHES, isNewNode, isNewLand, newWalk, newGoing, landsKey } from './newlands.js';      // the lands west and south (Dec 2026)
import { touchK } from './touches.js';      // the Map Room's finishing touches (the owner, 12 Dec)
import { notItsSpur } from './highdungeons.js';      // a sealed door's spur is its own dungeon's way only

const FOOT = WALK_PX;                                               // map px an hour on foot
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/* the travel graph: edges [a, b, mode, pts, dir, hl, go] (dir: +1 downstream on a river, -1 up, 0 otherwise; hl: the
   length its hours are reckoned by; go: the going over its ground). A road's points follow its curve (sim/roadline.js),
   but its hours are still those of the old straight stretch (its chord) and its going is read at the chord's middle,
   so every journey takes the time it always did (iq-m5-067) */
let EDGES = null;
(globalThis.__IQ_ROAD_RESET || (globalThis.__IQ_ROAD_RESET = [])).push(() => { EDGES = null; ADJ.m = null; PLANS.clear(); BESIDES.clear(); });      // the seat moved (sim/newseat.js)
function edges(){
  if (EDGES) return EDGES; EDGES = [];
  const add = (a, b, mode, pts, dir, chord) => { const hl = chord ? pathLen(chord) : pathLen(pts), go = goingOf(chord || pts); EDGES.push([a, b, mode, pts, dir || 0, hl, go]); EDGES.push([b, a, mode, pts.slice().reverse(), -(dir || 0), hl, go]); };
  for (const road of ROADS) for (let i = 0; i + 1 < road.length; i++) add(road[i], road[i + 1], 'foot', roadLine(road[i], road[i + 1]), 0, [NODES[road[i]], NODES[road[i + 1]]]);
  // the new country (iq-m5-187): its road walked as any road; its trails on foot or with mules only, their going from the
  // ground along them (trailGoing), never a coach, a boat or a mount's pace (carried as a going below 0: edgeHours)
  for (const road of NORTH_ROADS) for (let i = 0; i + 1 < road.length; i++) add(road[i], road[i + 1], 'foot', roadLine(road[i], road[i + 1]), 0, [NODES[road[i]], NODES[road[i + 1]]]);
  for (const T of TRAILS) for (let i = 0; i + 1 < T.ways.length; i++){ const a = T.ways[i], b = T.ways[i + 1], pts = roadLine(a, b), hl = pathLen([NODES[a], NODES[b]]), go = -trailGoing([NODES[a], NODES[b]], T);
    EDGES.push([a, b, 'foot', pts, 0, hl, go], [b, a, 'foot', pts.slice().reverse(), 0, hl, go]); }
  // the Underway (iq-m5-219): the Lamp Road under the mountains between Karrowdeep's gates, a lit road walked on foot once
  // the Company has walked The Long Dark of Karrowdeep (plan0 leaves it out for a guild that has not: karrowWalked)
  if (NODES.k_west && NODES.k_east){ const a = 'k_west', b = 'k_east', pts = [NODES[a], NODES[b]], hl = pathLen(pts), go = -UNDERWAY.going; EDGES.push([a, b, 'foot', pts, 0, hl, go, 'underway'], [b, a, 'foot', pts.slice().reverse(), 0, hl, go, 'underway']); }
  for (const line of COACH_LINES) for (let i = 0; i + 1 < line.length; i++) add(line[i], line[i + 1], 'coach', roadLine(line[i], line[i + 1]), 0, [NODES[line[i]], NODES[line[i + 1]]]);
  // a river's stretch between landings follows its bends: the points from one landing's nearest point to the next's
  const stretch = (pts, a, b) => { const ia = nearest(pts, NODES[a]), ib = nearest(pts, NODES[b]); const s = pts.slice(Math.min(ia, ib), Math.max(ia, ib) + 1); s[0] = NODES[ia < ib ? a : b]; s[s.length - 1] = NODES[ia < ib ? b : a]; return ia < ib ? s : s.reverse(); };
  for (const R of RIVERS) for (let i = 0; i + 1 < R.landings.length; i++){ const a = R.landings[i], b = R.landings[i + 1]; add(a, b, 'boat', stretch(R.pts, a, b), 1); if (R.north) EDGES[EDGES.length - 1][7] = EDGES[EDGES.length - 2][7] = 'nriver'; }
  for (const S of SEA_LANES) for (let i = 0; i + 1 < S.ports.length; i++){ const a = S.ports[i], b = S.ports[i + 1]; add(a, b, 'ship', stretch(S.pts, a, b)); if (S.north) EDGES[EDGES.length - 1][7] = EDGES[EDGES.length - 2][7] = 'nsea'; }
  // the new lands' ways (sim/newlands.js), last: their roads on foot, their ships, taken only on a journey that begins or ends there
  for (const [way, lands] of LAND_ROADS) for (let i = 0; i + 1 < way.length; i++){ const a = way[i], b = way[i + 1], pts = roadLine(a, b), hl = pathLen([NODES[a], NODES[b]]), go = newGoing(lands); EDGES.push([a, b, 'foot', pts, 0, hl, go, 'new'], [b, a, 'foot', pts.slice().reverse(), 0, hl, go, 'new']); }
  for (const [way] of LAND_COACHES) for (let i = 0; i + 1 < way.length; i++){ const a = way[i], b = way[i + 1]; add(a, b, 'coach', roadLine(a, b), 0, [NODES[a], NODES[b]]); EDGES[EDGES.length - 1][7] = EDGES[EDGES.length - 2][7] = 'new'; }
  for (const S of LAND_LANES){ add(S.ports[0], S.ports[1], 'ship', S.pts.map(q => q.slice())); EDGES[EDGES.length - 1][7] = EDGES[EDGES.length - 2][7] = 'new'; }
  return EDGES;
}
/* every line a journey can be laid along, with its mode (the policing: tools/police/route333.mjs, iq-m5-333) */
export const travelLines = () => edges().map(e => ({a: e[0], b: e[1], mode: e[2], pts: e[3], under: e[7] === 'underway', land: e[7] === 'new'}));
/* (14 Dec, iq-m5-407, the owner's shot of the Frostspine: the Company went past a Rift to the far end of its road, then
   cut straight back across the snow) a dungeon stands beside a road between two places: footOf is the nearest point of a
   line to a spot, roadBeside the walkable stretch a spot stands by (sim/company.js pathBetween goes in from whichever
   end is quicker), and roadWalk the walk from a place out along its own road to that point and off to the spot (the
   hours are still the old straight walk's, so no journey takes longer than it did) */
const footOf = (pts, p) => { let best = null; for (let i = 0; i + 1 < pts.length; i++){ const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0])*dx + (p[1] - a[1])*dy)/L2)), q = [a[0] + dx*t, a[1] + dy*t], d = dist(q, p); if (!best || d < best.d) best = {d, i, q}; } return best; };
const BESIDE = 70;
const BESIDES = new Map();
export function roadBeside(p, id){ const ck = id ? id + '@' + p[0] + ',' + p[1] : null; if (ck && BESIDES.has(ck)) return BESIDES.get(ck); let best = null; for (const e of edges()){ if (e[2] !== 'foot' || e[7] === 'underway' || (e[7] === 'new' && !isNewLand(p[0], p[1])) || e[0] > e[1] || notItsSpur(e, p) || !NODES[e[0]] || !NODES[e[1]]) continue; const f = footOf(e[3], p); if (f && f.d < BESIDE && (!best || f.d < best.d)) best = {u: e[0], v: e[1], d: f.d}; } if (ck){ if (BESIDES.size > 2000) BESIDES.clear(); BESIDES.set(ck, best); } return best; }
function roadWalk(n, p){ let best = null;
  for (const e of ADJ().get(n) || []){ if (e[2] !== 'foot' || e[7] === 'underway' || (e[7] === 'new' && !isNewLand(p[0], p[1])) || notItsSpur(e, p) || !e[3] || e[3].length < 2) continue; const f = footOf(e[3], p); if (f && f.d < BESIDE && (!best || f.d < best.f.d)) best = {e, f}; }
  if (!best || dist(best.f.q, NODES[n]) < 2) return [NODES[n], p];
  const pts = best.e[3].slice(0, best.f.i + 1).map(q => q.slice()); pts[0] = NODES[n].slice(); pts.push(best.f.q, p.slice()); return pts; }
function nearest(pts, p){ let best = 0, bd = Infinity; pts.forEach((q, i) => { const d = dist(q, p); if (d < bd){ bd = d; best = i; } }); return best; }

/* the going by the ground a road crosses (the user's note, 28 Oct): fen tracks and mountain passes are slow, ash
   roads a little slow, farmland roads quick */
const GOING = {farm: 1, marsh: 1.3, ash: 1.15, peaks: 1.35};
function goingOf(pts){ const [x, y] = pts[Math.floor(pts.length/2)] || pts[0]; let best = 'farm', bd = Infinity;
  for (const R of regionsAt(x, y).map(e => e[1])){ const d = Math.hypot(x - R.at[0], y - R.at[1])/R.reach; if (d < bd){ bd = d; best = R.ground; } } return GOING[best] || 1; }
/* the Underway's going: a level road under the mountain, its lamps lit, slower than a road only for the dark between (iq-m5-219) */
export const UNDERWAY = {going: 1.1};
/* a trail's going (iq-m5-187): slower than any road over the same ground, and slower still over scree, snow and deep
   forest; read along its chord (eight points), a carved stair the slowest of all */
export const TRAIL_GOING = {farm: 1.15, wood: 1.3, hills: 1.4, marsh: 1.5, ash: 1.3, peaks: 1.6, fells: 1.55, snow: 1.9, weald: 1.45, stair: 1.8};
export function trailGoing(chord, T){ if (T && T.stair) return TRAIL_GOING.stair; const [A, B] = chord; let s = 0; for (let k = 0; k < 8; k++){ const t = (k + .5)/8; s += TRAIL_GOING[groundAt(A[0] + (B[0] - A[0])*t, A[1] + (B[1] - A[1])*t)] || 1.4; } return Math.round(s/8*100)/100; }
/* hours for an edge by its mode, in this weather, with the guild's mounts, over its ground (go: its going) */
function edgeHours(g, mode, len, dir, go){
  const W = weatherAt(g), M = TRAVEL[mode]; go = go || 1;
  const chart = 1 - touchK(g, 'footFast');      // (the Map Room's great chart of the realm: the Company's own pace, sim/touches.js)
  if (mode === 'foot' && go < 0) return len / FOOT * W.slow * -go * chart;      // (a trail: on foot or with mules, no mount's pace)
  if (mode === 'foot'){ const mounts = Math.min([1, .85, .72, .6][((g.realm || {}).stable) || 0], hasPerk(g, 'coach') ? .6 : 1); return len / FOOT * W.slow * mounts * go * chart; }
  const sp = mode === 'boat' && dir < 0 ? M.up : M.speed;
  const wx = mode === 'ship' ? (W.k === 'storm' ? 1.7 : W.shelter ? 1.3 : 1) : mode === 'coach' ? Math.sqrt(W.slow) * Math.sqrt(go) : 1;      // ships wait out storms; coaches mind the mud and the hills less
  return len / (FOOT*sp) * wx;
}
/* the quickest plan from node a to node b: {pts, legs: [{mode, t0, t1, l0, l1}], hours, fare}. paid: whether coaches,
   boats and ships may be used (a fare per hour of each, at local prices) */
const PLANS = new Map();
export function planTrip(g, a, b, paid, priceK, startPt, endPt, alts){
  const W = weatherAt(g), ck = [a, b, alts ? (alts.a || []).join(',') + '/' + (alts.b || []).join(',') : '', paid ? 1 : 0, W.k, W.sev, (g.realm || {}).stable || 0, hasPerk(g, 'coach') ? 1 : 0, touchK(g, 'footFast'), startPt || '', endPt || '', Math.round((priceK || 1)*100), roadsKey(g), karrowWalked(g) ? 'u' : '', roadTalesKey(g), northKey(g), landsKey(g)].join('|');
  if (PLANS.has(ck)) return PLANS.get(ck);
  const out = plan0(g, a, b, paid, priceK, startPt, endPt, null, alts); if (PLANS.size > 500) PLANS.clear(); PLANS.set(ck, out); return out;
}
/* the journey the guild takes (iq-m5-334, the user's shot of 24 Nov: the Company walked 60 hours from Saltmere to the hall
   under the Save Purse to spare a 10 gold fare): the quickest way the coffers can easily afford, under any Purse. Arm and
   Build pay the quickest way as before; under Save a fare is paid when it buys real time (FARE.save hours or more) and
   is a trifle against the gold (at most FARE.thrift of the coffers, never under FARE.floor gold); with less than
   FARE.min gold in hand, on foot. The plan
   carries why it goes as it does (plan.why: 'quick' paid for the time, 'cheap' on foot, the fare too dear, 'foot' no
   quicker way) */
export const FARE = {min: 40, save: 2, thrift: .02, floor: 25};
export function journeyPlan(g, a, b, priceK, startPt, endPt, alts){      /* (alts: {a: [...], b: [...]}, the other ends a roadside dungeon may be reached from, iq-m5-407: plan0) */
  const foot = planTrip(g, a, b, false, 1, startPt, endPt, alts), gold = g.gold || 0;
  if (gold < FARE.min) return foot && Object.assign(Object.create(foot), {why: 'poor'});
  const P = planTrip(g, a, b, true, (priceK || 1)*(1 - touchK(g, 'fare')), startPt, endPt, alts);      // (the Map Room's road books: fares a tenth less, sim/touches.js)
  if (!P || !P.fare || !foot) return P || foot;
  if (((g.charter || {}).purse || 'Arm') !== 'Save') return Object.assign(Object.create(P), {why: 'quick'});      /* (Arm and Build pay the quickest way as they always have) */
  const cap = Math.max(FARE.floor, gold*FARE.thrift);
  if (foot.hours - P.hours < FARE.save) return Object.assign(Object.create(foot), {why: 'foot'});
  return P.fare <= cap ? Object.assign(Object.create(P), {why: 'quick'}) : Object.assign(Object.create(foot), {why: 'cheap'});
}
/* a road tale in the Steward's reckoning (his weighing of the claim) and in the road's own hours (what is true) */
const rtK = (g, a, b, mode) => mode === 'foot' || mode === 'coach' ? roadWeigh(g, a, b)*roadTrue(g, a, b) : 1;
const ADJ = () => { if (ADJ.m) return ADJ.m; const m = new Map(); for (const e of edges()){ if (!m.has(e[0])) m.set(e[0], []); m.get(e[0]).push(e); } return (ADJ.m = m); };
/* the way round (iq-m5-136, the user's point 12: a toll the Company will not pay): the quickest plan on foot from node a
   to node b that never uses the road between avoid[0] and avoid[1], or null when there is none. Not cached */
export const planAround = (g, a, b, avoid, startPt, endPt) => plan0(g, a, b, false, 1, startPt, endPt, avoid);
function plan0(g, a, b, paid, priceK, startPt, endPt, avoid, alts){
  const newEnd = isNewNode(a) || isNewNode(b);      /* (nor by the new lands' ways, sim/newlands.js) */
  /* the hall counts as the north's where every road from its gate runs into the north (the Slowwater seat, sim/newseat.js): from there no journey south had a plan, only the bare walk */
  const northEnd = id => isNorthNode(id) || (id === 'hall' && (ADJ().get('hall') || []).every(e => isNorthNode(e[1])));
  const north = northEnd(a) || northEnd(b);      /* (a journey between two older places never goes by the north's new ways, so none of them changes: M6.7) */
  const best = new Map(), key = (n, m) => n + '|' + m, Q = [[0, a, 'foot', null]];
  best.set(key(a, 'foot'), {h: 0, prev: null});
  // (iq-m5-407) a roadside dungeon may be left or reached by either end of its road: each other end starts (or ends) the
  // search with the walk to it counted, and the quicker wins; a tie keeps the dungeon's own node
  const walkH = (n, pt, out) => { const d = dist(pt, NODES[n]); return d > .5 ? edgeHours(g, 'foot', d, 0, goingOf(out ? [NODES[n], pt] : [pt, NODES[n]]))*(out ? roadK(g, n, null, 'foot')*northK(g, n, null, 'foot') : roadK(g, null, n, 'foot')*northK(g, null, n, 'foot')) : 0; };
  const altA = startPt && alts && alts.a ? alts.a.filter(n => n !== a && NODES[n]) : [], altB = endPt && alts && alts.b ? alts.b.filter(n => n !== b && NODES[n]) : [];
  if (altA.length){ const h0 = walkH(a, startPt); best.get(key(a, 'foot')).h = h0; Q[0][0] = h0; for (const n of altA){ const h = walkH(n, startPt), k0 = key(n, 'foot'); if (!best.has(k0) || h < best.get(k0).h){ best.set(k0, {h, prev: null}); Q.push([h, n, 'foot', null]); } } }
  const goals = new Set([b, ...altB]), seen = new Set();
  while (Q.length){
    let k = 0; for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[k][0]) k = i; const [h, n, m] = Q.splice(k, 1)[0];
    const cur = best.get(key(n, m)); if (!cur || h > cur.h + 1e-9) continue; if (goals.has(n)){ seen.add(n); if (seen.size === goals.size) break; }
    for (const e of ADJ().get(n) || []){ const [, to, mode, , dir, hl, go] = e; if (mode !== 'foot' && !paid) continue; if (e[7] === 'underway' && !karrowWalked(g)) continue; if ((e[7] === 'nsea' || e[7] === 'nriver') && (!northOpen(g) || !north)) continue; if (!north && isNorthEdge(n, to)) continue; if (e[7] === 'new' && (!newEnd || !newWalk(g, n, to, mode))) continue; if (e[7] === 'nriver' && riverFrozen(g)) continue; if (!northWalk(g, n, to)) continue; if (avoid && ((n === avoid[0] && to === avoid[1]) || (n === avoid[1] && to === avoid[0]))) continue;
      const hh = h + edgeHours(g, mode, hl, dir, go)*roadK(g, n, to, mode)*rtK(g, n, to, mode)*northK(g, n, to, mode) + (mode !== m && mode !== 'foot' ? TRAVEL[mode].board : 0), kk = key(to, mode);
      if (!best.has(kk) || hh < best.get(kk).h - 1e-9){ best.set(kk, {h: hh, prev: [n, m, e]}); Q.push([hh, to, mode]); } }
  }
  let end = null; for (const t of [b, ...altB]){ const wh = altB.length ? walkH(t, endPt, true) : 0; for (const m of Object.keys(TRAVEL)){ const v = best.get(key(t, m)); if (v && (!end || v.h + wh < end.h - 1e-9)) end = {m, v, t, h: v.h + wh}; } }
  if (!end) return null; b = end.t;
  // walk back to the start, gathering the edges
  const steps = []; let n = b, m = end.m; while (true){ const v = best.get(key(n, m)); if (!v.prev) break; steps.unshift(v.prev[2]); [n, m] = v.prev; }
  a = n;      /* (the end it set out by: its own node, or the other end of a roadside dungeon's road) */
  // the short walk from where they are to the first node, and from the last node to where they are going
  if (startPt && dist(startPt, NODES[a]) > .5) steps.unshift([null, a, 'foot', roadWalk(a, startPt).reverse(), 0, dist(startPt, NODES[a]), goingOf([startPt, NODES[a]])]);      /* (along its road while the road runs by, iq-m5-407: roadWalk) */
  if (endPt && dist(endPt, NODES[b]) > .5) steps.push([b, null, 'foot', roadWalk(b, endPt), 0, dist(NODES[b], endPt), goingOf([NODES[b], endPt])]);
  const pts = [steps.length ? steps[0][3][0] : NODES[a]], line = [pts[0]], legs = []; let hours = 0, fare = 0, len = 0;      /* (line: the same with every join kept, a road's bank to its landing's waypoint, for the map's drawing only, iq-m5-333) */
  for (const e of steps){ const [ea, eb, mode, epts, dir, hl, go] = e, el = pathLen(epts), eh = edgeHours(g, mode, hl, dir, go)*roadK(g, ea, eb, mode)*northK(g, ea, eb, mode)*(mode === 'foot' || mode === 'coach' ? roadTrue(g, ea, eb) : 1) + (legs.length && legs[legs.length - 1].mode !== mode && mode !== 'foot' ? TRAVEL[mode].board : !legs.length && mode !== 'foot' ? TRAVEL[mode].board : 0);
    for (let i = 1; i < epts.length; i++) pts.push(epts[i]);
    { const L0 = line[line.length - 1]; if (epts.length && dist(L0, epts[0]) > .5) line.push(epts[0]); for (let i = 1; i < epts.length; i++) line.push(epts[i]); }
    const last = legs[legs.length - 1];
    if (last && last.mode === mode){ last.h += eh; last.l += el; } else legs.push({mode, h: eh, l: el});
    hours += eh; len += el; fare += mode === 'foot' ? 0 : eh*TRAVEL[mode].fare*(priceK || 1); }
  // each leg's share of the time and of the distance, so the map can place the Company and show how it travels
  let th = 0, tl = 0; for (const L of legs){ L.t0 = hours ? th/hours : 0; L.l0 = len ? tl/len : 0; th += L.h; tl += L.l; L.t1 = hours ? th/hours : 1; L.l1 = len ? tl/len : 1; L.h = Math.round(L.h*10)/10; delete L.l; }
  return {pts, line, legs, hours: Math.round(hours*10)/10, fare: Math.round(fare)};
}
/* where along the path (a share of its length) the Company is at a share f of the trip's time, and how it travels */
export function legAt(legs, f){
  if (!legs || !legs.length) return {l: f, mode: 'foot'};
  for (const L of legs) if (f <= L.t1 || L === legs[legs.length - 1]){ const k = L.t1 > L.t0 ? (f - L.t0)/(L.t1 - L.t0) : 1; return {l: L.l0 + (L.l1 - L.l0)*Math.max(0, Math.min(1, k)), mode: L.mode}; }
  return {l: f, mode: 'foot'};
}
export const modeName = m => (TRAVEL[m] || TRAVEL.foot).name;

/* nights on the road (the user's note, 28 Oct): on foot, by coach and by riverboat the Company travels from 06:00 to
   21:00 and makes camp by the road between; ships sail through the night. Takes a planned path (pts with .legs and
   .hours) and the hour of day it sets out, and returns the legs and hours with the night halts in them (legs of mode
   'camp' that cover no ground), so the map shows the Company camped by the road at night */
const DAWN = 6, DUSK = 21;
export const PRESS_ON = 1.5;      // hours from the end within which a group on the road presses on after dark
/* the night halts for a journey of `hours` on foot set out at startHour, as {legs, hours} (for travellers with no
   planned path: squads and the other guilds' parties); every group on the road keeps the same hours */
export function nightLegs(hours, startHour){ const w = withNights(Object.assign([], {legs: [{mode: 'foot', t0: 0, t1: 1, l0: 0, l1: 1}], hours}), startHour); return {legs: w.legs, hours: w.hours}; }
export const hourOfClock = clock => (((clock || 0) % 1800) / 75);
/* a planned path walked the other way (a squad's road home): its points and legs mirrored */
export function reversePath(path){ const o = path.slice().reverse(); o.hours = path.hours; o.fare = path.fare;
  if (path.legs) o.legs = path.legs.slice().reverse().map(L => Object.assign({}, L, {t0: 1 - L.t1, t1: 1 - L.t0, l0: 1 - L.l1, l1: 1 - L.l0})); return o; }
export function withNights(path, startHour){
  const legs = path && path.legs; if (!legs || !legs.length) return path;
  const out = []; let hr = ((startHour % 24) + 24) % 24, total = 0;
  // (an hour a hair short of dusk or dawn is still moved on: left where it was, the loop stood on it and the whole journey
  // came out no hours long, the Company home from a camp in a moment; 27 Dec)
  const push = (mode, h, l0, l1) => { if (h <= 1e-6){ hr = (hr + Math.max(0, h)) % 24; return; } const last = out[out.length - 1]; if (last && last.mode === mode && last.l1 === l0){ last.h += h; last.l1 = l1; } else out.push({mode, h, l0, l1}); total += h; hr = (hr + h) % 24; };
  const hrsOf = L => Math.max(0, (L.t1 - L.t0) * (path.hours || 0)); let after = legs.reduce((a, L) => a + hrsOf(L), 0);
  for (const L of legs){ let left = hrsOf(L); after -= left; const span = L.l1 - L.l0, all = left || 1; let done = 0;
    if (L.mode === 'ship'){ push('ship', left, L.l0, L.l1); continue; }
    for (let k = 0; left > 1e-6 && k < 40; k++){
      // never camp just short of where it is going (the user, 31 Oct): within PRESS_ON hours of the end, press on and
      // make camp there (at a dungeon, at the site itself)
      if (left + after <= PRESS_ON){ const a = L.l0 + span*done/all; done += left; push(L.mode, left, a, L.l1); left = 0; break; }
      if (hr >= DAWN && hr < DUSK){ const take = Math.min(left, DUSK - hr), a = L.l0 + span*done/all; done += take; left -= take; push(L.mode, take, a, L.l0 + span*done/all); }
      else { const wait = hr >= DUSK ? 24 - hr + DAWN : DAWN - hr, at = L.l0 + span*done/all; push('camp', wait, at, at); } } }
  let th = 0; for (const L of out){ L.t0 = total ? th/total : 0; th += L.h; L.t1 = total ? th/total : 1; L.h = Math.round(L.h*10)/10; }
  const o = path.slice(); o.legs = out; o.hours = Math.round(total*10)/10; o.fare = path.fare; return o;
}
