/* The road's crossings in the sim (iq-m5-216, the crossings' proposals of iq-m5-146; the user: yes to all four). What the
   road scenes at a river need to know of the realm, read from the map's own crossings (src/world/crossings.js
   mapCrossings: pure geometry from the world's fixed tables, the same on every machine) and the guild's realm state:
     - the ferries on a journey: where the Company's planned road (sim/travel.js planTrip's points, the roads' own lines)
       goes over a ferry of the realm map, how far along the journey it is, its name (the nearest place's, "Fenwick
       Ferry") and river, and which bank the Company comes to first (the ferryman's hut stands on the map's first bank,
       'a'); the ferryman's road event happens only there and is played at that ferry (sim/events.js), so the scene and
       the map are the same crossing;
     - the bridges washed out: where a 'bridge' road event was met (a point on the road, rounded), on what day and by
       what place (g.realm.washouts, written only when one is met, so a save from before has none and reads as none):
       the stretch's bridge is being mended for WASH.mend days (the Company coming that way again takes the long way
       round past the carpenters at work, met once), then it stands again, new, and the Company crosses it once to see it (a scene
       of its own), and no bridge washes out there again until the record is forgotten after WASH.keep days.
   No random numbers here; nothing else in the sim reads the records. */
import { mapCrossings, waterAt } from '../world/crossings.js';
import { PLACES } from './world.js';
import { NODES, dayNo } from './realm.js';

export const WASH = {mend: 7, keep: 42, near: 4, max: 12};
export const FERRY_NEAR = 4;      // map pixels: a ferry the road goes over lies on its line (the crossing's middle is on the road)
const r1 = v => Math.round(v*10)/10;

/* the nearest point of a path (its points) to (x, y): {d, s} with s the share of the path's length */
export function nearOnPath(pts, x, y){
  if (!pts || pts.length < 2) return {d: Infinity, s: 0};
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let best = Infinity, bs = 0, acc = 0;
  for (let i = 1; i < pts.length; i++){ const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy, l = Math.sqrt(l2);
    const t = l2 ? Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)) : 0, d = Math.hypot(x - x1 - t*dx, y - y1 - t*dy);
    if (d < best){ best = d; bs = L ? (acc + l*t)/L : 0; } acc += l; }
  return {d: best, s: bs};
}
/* the share of a journey's time at which it has come a share s of its length (its legs, sim/travel.js): on the ground,
   never in a night's halt (a halt covers no ground) */
export function timeAt(legs, s){
  if (!legs || !legs.length) return s;
  for (const L of legs){ if (L.l1 <= L.l0) continue; if (s <= L.l1 + 1e-9) return L.t0 + (L.t1 - L.t0)*Math.max(0, Math.min(1, (s - L.l0)/(L.l1 - L.l0))); }
  return legs[legs.length - 1].t1;
}
/* a ferry's name, from the place nearest it on the map, and its river */
const NAMES = new Map();
export function ferryName(c){
  let o = NAMES.get(c.id); if (o) return o;
  let best = null, bd = Infinity; for (const P of PLACES){ if (P.dyn || P.late) continue; const n = NODES[P.node]; if (!n) continue; const d = Math.hypot(n[0] - c.x, n[1] - c.y); if (d < bd){ bd = d; best = P; } }
  const w = waterAt(c.x, c.y), river = w && w.name && w.name !== 'lake' ? w.name : 'the river';
  o = {name: `${best ? best.name : 'The'} Ferry`, river, place: best ? best.id : null}; NAMES.set(c.id, o); return o;
}
/* every ferry of the realm map as the road scenes know it */
export const mapFerries = () => mapCrossings().filter(c => c.k === 'ferry');
/* the ferries a planned journey goes over: [{id, name, river, w, s, at, from}], nearest the start first; a ferry the
   guild has bridged (its stone bridge on the stretch, sim/roads.js) takes nobody over now */
export function ferriesOn(g, path){
  const out = []; if (!path || !path.length) return out; const roads = (g && g.realm && g.realm.roads) || {};
  for (const c of mapFerries()){ const q = nearOnPath(path, c.x, c.y); if (q.d > FERRY_NEAR) continue;
    const rd = roads[c.road]; if (rd && rd.bridge && rd.bridge.done != null && !rd.bridge.shut) continue;
    const a = nearOnPath(path, c.a[0], c.a[1]).s, b = nearOnPath(path, c.b[0], c.b[1]).s, N = ferryName(c);
    out.push({id: c.id, name: N.name, river: N.river, w: c.w, s: q.s, at: timeAt(path.legs, q.s), from: a <= b ? 'a' : 'b'}); }
  return out.sort((p, q) => p.s - q.s);
}
/* what a road scene's ferry is told of its map ferry (sim/scene.js buildArea land.ferry): its name and river, how broad
   it is (the scene's river a little broader or narrower with it), and where the ferryman's hut stands: on the bank the
   Company comes to first ('near') when that is the map's hut bank, else across the water ('far') */
export const sceneFerry = F => F ? {id: F.id, name: F.name, river: F.river, w: F.w, hut: F.from === 'a' ? 'near' : 'far'} : null;

/* ---------------------------------------------------------------- the bridges washed out */
/* the place nearest a point, by name (for the feed and the keepers) */
export function nearName(x, y){ let best = null, bd = Infinity; for (const P of PLACES){ if (P.dyn || P.late) continue; const n = NODES[P.node]; if (!n) continue; const d = Math.hypot(n[0] - x, n[1] - y); if (d < bd){ bd = d; best = P; } } return best ? best.name : 'the road'; }
export const washouts = g => (g && g.realm && g.realm.washouts) || [];
/* a record's state on the day: 'mending' (still out, carpenters at it), 'mended' (stands again), or 'gone' (forgotten) */
export function washState(g, w){ const a = dayNo(g) - w.day; return a < WASH.mend ? 'mending' : a < WASH.keep ? 'mended' : 'gone'; }
/* the record near a point on the road, or null */
export function washAt(g, x, y){ for (const w of washouts(g)) if (washState(g, w) !== 'gone' && Math.hypot(w.x - x, w.y - y) <= WASH.near) return w; return null; }
/* a bridge met washed out at (x, y): written once (the record near it kept), the forgotten ones let go */
export function noteWash(g, at){
  if (!g || !g.realm || !at) return null; const R = g.realm, L = (R.washouts || []).filter(w => washState(g, w) !== 'gone');
  const had = L.find(w => Math.hypot(w.x - at.x, w.y - at.y) <= WASH.near); if (had){ R.washouts = L; return had; }
  const w = {x: r1(at.x), y: r1(at.y), day: dayNo(g), near: at.near || nearName(at.x, at.y)}; L.push(w); while (L.length > WASH.max) L.shift(); R.washouts = L; return w;
}
export const washKey = w => `${w.day}:${w.x}:${w.y}`;
/* the records a journey passes: [{w, state, s, at}] (state mending, not yet met so; or mended, not yet seen: met once
   while it is mended, after that the Company knows and takes the ford without a word) */
export function washesOn(g, path){
  const out = []; if (!path || !path.length) return out;
  for (const w of washouts(g)){ const st = washState(g, w); if (st === 'gone' || (st === 'mended' && w.seen) || (st === 'mending' && w.met)) continue; const q = nearOnPath(path, w.x, w.y); if (q.d > WASH.near) continue;
    out.push({w, state: st, s: q.s, at: timeAt(path.legs, q.s)}); }
  return out;
}
/* the Company has passed the bridge being mended (its scene met): once is enough */
export function sawMending(g, key){ for (const w of washouts(g)) if (washKey(w) === key){ w.met = dayNo(g); return w; } return null; }
/* the Company has crossed the new bridge (its scene met): the record seen, kept until forgotten */
export function sawMended(g, key){ for (const w of washouts(g)) if (washKey(w) === key){ w.seen = dayNo(g); return w; } return null; }
/* the records near a place on the map (the keepers' rumour, the heroes' talk in town): [{w, state}] within r map pixels */
export function washesNear(g, x, y, r = 260){ return washouts(g).map(w => ({w, state: washState(g, w)})).filter(q => q.state !== 'gone' && Math.hypot(q.w.x - x, q.w.y - y) <= r); }
/* faults, for the policing: a record past its keep still held, a seen record not yet mended, numbers that are not */
export function washFaults(g){ const out = [];
  for (const w of washouts(g)){ if (![w.x, w.y, w.day].every(Number.isFinite)) out.push(`a washed-out bridge with broken numbers: ${JSON.stringify(w)}`);
    if (w.seen != null && w.seen - w.day < WASH.mend) out.push(`the bridge near ${w.near} was crossed new ${w.seen - w.day} days after it washed out, before it was mended`); }
  if (washouts(g).length > WASH.max) out.push(`${washouts(g).length} washed-out bridges kept (at most ${WASH.max})`);
  return out; }
