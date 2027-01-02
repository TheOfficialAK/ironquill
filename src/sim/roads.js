/* Roads, bridges and waystations (Treasury II, W4, iq-m5-046; the spec docs/m5-treasury-spec.md). The guild mends the
   roads it uses: a stretch of road is a road between two waypoints of the realm's road graph (sim/realm.js ROADS), and
   the stretches offered are those on the quickest roads from the hall to every town the Company knows, the busiest
   first. On a stretch the guild may:
     pave it    10% quicker on foot and 5% by coach for everyone who uses it (sim/travel.js reads roadK);
     bridge it  where the road crosses a river (the realm map's own rivers and widths, src/world/rules.js
                realmRivers): a stone bridge in place of the ferry on broad water, 7% quicker (no wait for the
                ferry), or of the old timber bridge on narrow water, 3.5% quicker (carts cross without unloading);
                (round 6, 31 Oct: trimmed from 15%, 8%, 10% and 5%, the Treasury II pace gain slowed a touch)
     raise an inn  a waystation on a long stretch (400 map paces or more, at most six): a journey whose road passes one
                meets dangers 40% less often (sim/events.js reads roadSafe); a little a day to keep, shut (its
                watch gone) while unpaid, never sold.
   Each is built over days by the road's own masons and carters (the realm map shows stone, a cart and builders on the
   stretch), paid at once; nothing changes before it is done. Faster roads are for everyone: couriers, squads, rivals and
   the household's errands plan over the same graph. Nothing here gives renown or levels.
   State: g.realm.roads[stretch] = {pave, bridge, inn}, each {start, until, done, by, cost} (inn also {shut, unpaid,
   paidDay}); g.realm.roadsV counts finished works (travel plans are cached by it). Seeded nothing: no dice. */
import { whole } from './numfmt.js';
import { causewayK, causewayOn } from './pastimes.js';
import { cairnK, cairnOn } from './puhooks.js';
import { yearRoadK, yearKey } from './year.js';      // the turning year (M6.4)      // the ash-road cairns (iq-m5-189)
import { NODES, ROADS, HOUR, dayNo, MAP_H } from './realm.js';
import { rawLine as roadLine } from './roadline.js';      // the roads' own lines (iq-m5-067): a bridge stands where the line meets the water (rawLine, iq-m5-067b: as reckoned before, so the bridges' speeds hold; the map lays the bridge on its own crossing)
import { PLACES, placeById, RIVERS, COAST } from './world.js';
import { realmRivers, coastLine, riverHalf, riverHalfAt, REALM_SCALE } from '../world/rules.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen, mayBack, letBe, LET_BE } from './treasury.js';

export const ROAD_TUNE = {pave: {base: 5000, per: 100, pace: 40, foot: .9, coach: .95, daily: 2}, bridge: {base: 60000, days: 18, k: .93, narrow: .965, daily: 15}, inn: {base: 50000, days: 14, daily: 40, min: 400, max: 6, safe: .4}};
export const ROAD_KINDS = {pave: 'Paving', bridge: 'A stone bridge', inn: 'A waystation'};
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => whole(v);

/* ---------------------------------------------------------------- the stretches */
let STRETCHES = null, WAYS_AT = null;
(globalThis.__IQ_ROAD_RESET || (globalThis.__IQ_ROAD_RESET = [])).push(() => { STRETCHES = WAYS_AT = null; });      // the seat moved (sim/newseat.js), in a game going on too
const keyOf = (a, b) => a < b ? a + '|' + b : b + '|' + a;
const cross = (A, B, C, D) => { const den = (B[0] - A[0])*(D[1] - C[1]) - (B[1] - A[1])*(D[0] - C[0]); if (!den) return null;
  const t = ((C[0] - A[0])*(D[1] - C[1]) - (C[1] - A[1])*(D[0] - C[0]))/den, u = ((C[0] - A[0])*(B[1] - A[1]) - (C[1] - A[1])*(B[0] - A[0]))/den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [A[0] + (B[0] - A[0])*t, A[1] + (B[1] - A[1])*t, t] : null; };
/* every stretch of the realm's roads: {id, a, b, len, river: {x, y, name, w, broad} | null} */
export function stretches(){
  if (STRETCHES) return STRETCHES; const out = new Map(), RV = realmRivers(RIVERS, coastLine(COAST), MAP_H);
  for (const road of ROADS) for (let i = 0; i + 1 < road.length; i++){ const a = road[i], b = road[i + 1], id = keyOf(a, b); if (out.has(id)) continue;
    const A = NODES[a], B = NODES[b], len = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1])); let river = null;
    // the river the road crosses (the broadest crossing, by ferry where the water is broad: the realm map's own rule)
    const line = roadLine(a, b);
    for (let q = 0; q + 1 < line.length; q++) for (const rv of RV) for (let j = 0; j + 1 < rv.pts.length; j++){ const p = cross(line[q], line[q + 1], rv.pts[j], rv.pts[j + 1]); if (!p || (q === 0 && p[2] < .01) || (q === line.length - 2 && p[2] > .99)) continue; const w = riverHalfAt(rv, j);
      if (!river || w > river.w) river = {x: Math.round(p[0]), y: Math.round(p[1]), name: rv.name, w, broad: w >= REALM_SCALE.ferryAt, dx: Math.round((line[q + 1][0] - line[q][0])*10)/10, dy: Math.round((line[q + 1][1] - line[q][1])*10)/10}; }
    out.set(id, {id, a, b, len, river}); }
  return (STRETCHES = out);
}
export const stretchById = id => stretches().get(id) || null;
/* the node-by-node way between two waypoints (the realm's own roads, by length) */
const ADJ = () => { if (WAYS_AT) return WAYS_AT; const m = {}; for (const road of ROADS) for (let i = 0; i + 1 < road.length; i++){ const p = road[i], q = road[i + 1]; (m[p] = m[p] || []).push(q); (m[q] = m[q] || []).push(p); } return (WAYS_AT = m); };
function nodeRoute(from, to){
  const dist = {[from]: 0}, prev = {}, todo = new Set(Object.keys(NODES)), A = ADJ();
  while (todo.size){ let u = null; for (const k of todo) if (dist[k] != null && (u === null || dist[k] < dist[u] || (dist[k] === dist[u] && k < u))) u = k; if (u === null) break; todo.delete(u); if (u === to) break;
    for (const v of A[u] || []){ const d = dist[u] + Math.hypot(NODES[v][0] - NODES[u][0], NODES[v][1] - NODES[u][1]); if (dist[v] == null || d < dist[v]){ dist[v] = d; prev[v] = u; } } }
  const out = []; for (let k = to; k != null; k = prev[k]){ out.unshift(k); if (k === from) break; } return out[0] === from ? out : [];
}
const nodeOf = id => id === 'hall' || id === 'town' ? id : (placeById(id) || {}).node || null;
/* the stretches the guild uses: on the quickest roads from the hall to every lasting town the Company has stayed in (and
   Greywater), each with how many of those roads use it; busiest first */
export function usedStretches(g){
  const known = Object.entries((g.life && g.life.places) || {}).filter(([id, rec]) => placeById(id) && !placeById(id).dyn && (rec.visits || 0) > 0).map(([id]) => id);
  if (!known.includes('town')) known.push('town');
  const use = new Map();
  for (const id of known.sort()){ const n = nodeOf(id); if (!n || !NODES[n]) continue; const R = nodeRoute('hall', n);
    for (let i = 0; i + 1 < R.length; i++){ const k = keyOf(R[i], R[i + 1]); if (stretches().has(k)) use.set(k, (use.get(k) || 0) + 1); } }
  return [...use.entries()].map(([id, n]) => Object.assign({use: n}, stretchById(id))).sort((a, b) => b.use - a.use || b.len - a.len || (a.id < b.id ? -1 : 1));
}
/* a stretch's name: between two places, or where it runs from the nearest town ("the road north of Millbrook") */
const PNAME = n => n === 'hall' ? 'the hall' : n === 'town' ? 'Greywater' : (PLACES.find(p => !p.dyn && p.node === n) || {}).name || null;
const DIRS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
export function stretchName(s){
  if (!s) return 'a road'; const a = PNAME(s.a), b = PNAME(s.b); if (a && b) return `the road from ${a} to ${b}`;
  const mx = (NODES[s.a][0] + NODES[s.b][0])/2, my = (NODES[s.a][1] + NODES[s.b][1])/2; let best = null, bd = Infinity;
  for (const p of PLACES){ if (p.dyn) continue; const q = p.x != null ? [p.x, p.y] : NODES[p.node] || NODES.town; const d = Math.hypot(q[0] - mx, q[1] - my); if (d < bd){ bd = d; best = [p, q]; } }
  if (!best) return 'a road'; const ang = Math.atan2(my - best[1][1], mx - best[1][0]), dir = DIRS[((Math.round(ang/(Math.PI/4)) % 8) + 8) % 8];
  return `the road ${dir} of ${best[0].id === 'town' ? 'Greywater' : best[0].name}`;
}

/* ---------------------------------------------------------------- the works on the roads */
export function fixRoads(g){ const R = g.realm; if (!R) return {}; if (!R.roads) R.roads = {}; if (R.roadsV == null) R.roadsV = 0; return R.roads; }
const rec = (g, id) => fixRoads(g)[id] || null;
export const roadDone = (g, id, k) => { const r = rec(g, id); return !!(r && r[k] && r[k].done != null && !(k === 'inn' && r[k].shut)); };
export const roadBusy = (g, id) => { const r = rec(g, id); return !!r && ['pave', 'bridge', 'inn'].some(k => r[k] && r[k].done == null); };
export const innsBuilt = g => Object.values(fixRoads(g)).filter(r => r.inn).length;
export const roadCost = (g, s, k) => k === 'pave' ? trePrice(g, ROAD_TUNE.pave.base*s.len/ROAD_TUNE.pave.per, 1, 500) : trePrice(g, ROAD_TUNE[k].base, 1, 500);
export const roadDays = (s, k) => k === 'pave' ? Math.max(3, Math.round(s.len/ROAD_TUNE.pave.pace)) : ROAD_TUNE[k].days;
export const innDaily = g => trePrice(g, ROAD_TUNE.inn.daily, 1, 2);
/* a road work's keep a day: menders for every 100 paces of paving, a mason for a bridge, a warden and a cook at an inn */
export const roadKeep = (g, s, k) => k === 'inn' ? innDaily(g) : k === 'bridge' ? trePrice(g, ROAD_TUNE.bridge.daily, 1, 1) : trePrice(g, ROAD_TUNE.pave.daily*s.len/ROAD_TUNE.pave.per, 1, 1);
/* what can be done on a stretch now: [kind] */
export function roadOffers(g, s){
  const r = rec(g, s.id) || {}, out = [];
  if (!r.pave) out.push('pave');
  if (s.river && !r.bridge) out.push('bridge');
  if (s.len >= ROAD_TUNE.inn.min && !r.inn && innsBuilt(g) < ROAD_TUNE.inn.max) out.push('inn');
  return out;
}
export function whyNotRoad(g, id, k){
  const s = stretchById(id); if (!s) return 'No such road.'; if (!treOpen(g, 'roads')) return 'The road\'s masons deal with guilds of rank C and up.';
  if (roadBusy(g, id)) return 'One work at a time on a stretch: the masons are busy.';
  if (!roadOffers(g, s).includes(k)) return k === 'inn' && innsBuilt(g) >= ROAD_TUNE.inn.max ? 'The guild keeps six waystations already.' : 'Not to be had on this stretch.';
  if ((g.gold || 0) < roadCost(g, s, k)) return 'Not enough gold.';
  return null;
}
/* fund a work on a stretch: 'you' or 'steward'; null when done, else why not */
export function fundRoad(g, id, k, by){
  const why = by === 'steward' && letBe(g, `road:${id}:${k}`) ? LET_BE : whyNotRoad(g, id, k); if (why) return why;
  const s = stretchById(id), cost = roadCost(g, s, k), R = fixRoads(g), r = R[id] || (R[id] = {}), H = nowHour(g), days = roadDays(s, k);
  trePay(g, cost, 'roads', `${ROAD_KINDS[k]} on ${stretchName(s)}`);
  r[k] = {start: H, until: H + days*24, done: null, by, cost, back: mayBack(g)};
  Object.assign(r[k], {shut: false, unpaid: 0, paidDay: dayNo(g)});      // (every road work has its keep: menders for the paving and the bridge, a warden and a cook at the inn)
  treFeed(g, `${by === 'steward' ? 'The Steward pays for' : 'The guild pays for'} ${k === 'pave' ? 'paving' : k === 'bridge' ? `a stone bridge over ${s.river.name}` : 'a waystation inn'} on ${stretchName(s)}: ${money(cost)} gold, about ${days} days of work.`, {good: true});
  return null;
}
/* each day: works finished; the inns' keep paid, or shut until it is */
export function roadsDay(g){
  const H = nowHour(g), day = dayNo(g);
  for (const [id, r] of Object.entries(fixRoads(g))){ const s = stretchById(id); if (!s) continue;
    for (const k of ['pave', 'bridge', 'inn']){ const w = r[k]; if (!w) continue;
      if (w.done == null && H >= w.until){ w.done = H; g.realm.roadsV++;
        treFeed(g, k === 'pave' ? `The paving of ${stretchName(s)} is finished: carts and coaches make better time on it.` : k === 'bridge' ? `A stone bridge carries ${stretchName(s)} over ${s.river.name} now: ${s.river.broad ? "no more waiting for the ferry" : "carts cross without unloading"}.` : `The guild's waystation on ${stretchName(s)} opens its doors: a lantern by the road, a warden and a fire for travellers.`, {good: true});
        treNote(g, 'roads', `${ROAD_KINDS[k]} on ${stretchName(s)} finished`); }
      if (w.done != null && w.paidDay !== day){ w.paidDay = day; const d = roadKeep(g, s, k), what = k === 'pave' ? `the paving of ${stretchName(s)}` : k === 'bridge' ? `the bridge on ${stretchName(s)}` : `the waystation on ${stretchName(s)}`;
        if ((g.gold || 0) >= d){ trePay(g, d, 'roads', null); if (w.shut){ w.shut = false; g.realm.roadsV++; treFeed(g, `The keep of ${what} is paid again: it is mended and in use.`); } w.unpaid = 0; }
        else if (!w.shut && ++w.unpaid >= 3){ w.shut = true; g.realm.roadsV++; treFeed(g, `The coffers cannot pay the keep of ${what}: ${k === 'inn' ? 'it is shut up' : 'it goes unmended and is no quicker'} until they can. Nothing is lost.`, {bad: true}); } } } }
}

/* ---------------------------------------------------------------- what the roads do (sim/travel.js, sim/events.js) */
/* the factor on an edge's hours by mode: paved and bridged stretches are quicker */
export function roadK(g, a, b, mode){
  const cw = a != null && b != null ? causewayK(g, a, b, mode)*cairnK(g, a, b, mode)*yearRoadK(g, a, b, mode) : 1;      // (the turning year: winter roads, high fords in the thaw, sim/year.js, M6.4)      // an old causeway the wisps showed (sim/pastimes.js, iq-m5-047); the ash-road cairns raised (sim/puhooks.js, iq-m5-189)
  if (!g || !g.realm || !g.realm.roads || (mode !== 'foot' && mode !== 'coach') || a == null || b == null) return cw;
  const r = g.realm.roads[keyOf(a, b)]; if (!r) return cw; let k = cw;
  if (r.pave && r.pave.done != null && !r.pave.shut) k *= mode === 'foot' ? ROAD_TUNE.pave.foot : ROAD_TUNE.pave.coach;
  if (r.bridge && r.bridge.done != null && !r.bridge.shut){ const s = stretchById(keyOf(a, b)); k *= s && s.river && s.river.broad ? ROAD_TUNE.bridge.k : ROAD_TUNE.bridge.narrow; }
  return k;
}
/* the roads' state for the travel plans' cache */
export const roadsKey = g => ((g && g.realm && g.realm.roadsV) || 0) + (causewayOn(g) ? ':c' : '') + (cairnOn(g) ? ':a' : '') + yearKey(g);
/* does a journey's way pass an open waystation (1) or not (0): both ends of the inn's stretch on the path */
export function roadSafe(g, pts){
  if (!g || !g.realm || !g.realm.roads || !pts || pts.length < 2) return 0;
  const has = new Set(pts.map(p => Math.round(p[0]) + ',' + Math.round(p[1])));
  for (const [id, r] of Object.entries(g.realm.roads)){ if (!r.inn || r.inn.done == null || r.inn.shut) continue; const s = stretchById(id); if (!s) continue;
    const A = NODES[s.a], B = NODES[s.b]; if (has.has(Math.round(A[0]) + ',' + Math.round(A[1])) && has.has(Math.round(B[0]) + ',' + Math.round(B[1]))) return 1; }
  return 0;
}
/* the works on the roads, for the realm map: [{s, k, done, shut}] */
export function roadWorks(g){ const out = []; for (const [id, r] of Object.entries((g && g.realm && g.realm.roads) || {})){ const s = stretchById(id); if (!s) continue;
  for (const k of ['pave', 'bridge', 'inn']) if (r[k]) out.push({s, k, done: r[k].done != null && r[k].start <= nowHour(g), building: r[k].done == null, shut: !!r[k].shut}); } return out; }

/* ---------------------------------------------------------------- the Steward (Build) */
/* the busiest stretch's next work: paving first, then bridges, then inns */
export function stewardRoads(g){
  if (!treOpen(g, 'roads')) return false; const used = usedStretches(g); if (Object.values(fixRoads(g)).some(r => ['pave', 'bridge', 'inn'].some(k => r[k] && r[k].done == null && r[k].by === 'steward'))) return false;      // one at a time
  const rest = [...stretches().values()].filter(s => !used.some(u => u.id === s.id)).sort((a, b) => b.len - a.len || (a.id < b.id ? -1 : 1));      // (then the realm's other roads, the longest first)
  for (const set of [used, rest]) for (const k of ['pave', 'bridge', 'inn']) for (const s of set){ if (roadBusy(g, s.id) || !roadOffers(g, s).includes(k)) continue; const cost = roadCost(g, s, k) + (k === 'inn' ? 30*innDaily(g) : 0);
    if (!stewardMay(g, 'roads', cost)) return false; if (fundRoad(g, s.id, k, 'steward')) return false; stewardActed(g); return true; }
  return false;
}
