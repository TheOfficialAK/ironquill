/* The other guilds keep forward camps by the same rules as the guild's own (14 Dec, the user: forward camps that last while a
   guild works a country, kept up by carriers; "same camps and carrier rules for rival guilds"). A guild setting out for a
   dungeon far from its home (CAMP_TUNE.far hours and more on foot) and with the gold sets up a camp at the major place
   nearest that dungeon; its parties then set out from the camp and come back to it while they work that country (a dungeon
   nearer the camp than home by CAMP_TUNE.reach). The camp costs what the guild's own does to set up and keep, its stores used
   a day at a time and brought out from home by its carriers as they run low; what a party wins rides home with a carrier
   (the gold is the guild's once it gets there). Carriers are always guarded and always arrive (the user: "skip the attacks").
   The camp comes down when the guild sets out for work outside its country, when no party has used it for IDLE
   days, or when its stores run out with no carrier coming. Nothing here rolls dice: every choice is read from the guild's
   state and the map, so the realm replays exactly. Their carriers are drawn on the realm map (view/realmmap.js). */
import { WALK_PX, PLACES } from './world.js';
import { DAY, HOUR, NODES, route } from './realm.js';
import { CAMP_TUNE, CAMP_KINDS, campCost } from './camps.js';
const IDLE = 4;      // days a guild pays for a camp none of its parties uses (ours now waits longer, sim/camps.js, 24 Dec; theirs still leaves with them)

const plen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
const hrs = (a, b) => a === b ? 0 : Math.max(1, plen(route(a, b)) / WALK_PX);
/* where a guild's party sets out from now: its camp, else where it last came back to, else home */
export const RCAMP = {on: true};      /* (off: every party from home and back, as before, for the tools' before-and-after) */
export const baseNode = q => (q.camp && q.camp.node) || q.at || q.home;
export const campOf = q => q.camp || null;

/* the trip's two ends for a party bound for site s, setting up or striking the camp as the rules say:
   {from, to, out (hours on foot), back}; called once as the party sets out */
export function tripEnds(g, q, s){
  const from = baseNode(q), C = q.camp, toHome = hrs(q.home, s.node); if (!RCAMP.on) return {from, to: q.home, out: hrs(from, s.node), back: toHome};
  if (C){ if (hrs(C.node, s.node) < toHome*CAMP_TUNE.reach){ C.last = g.clock || 0; return {from, to: C.node, out: hrs(from, s.node), back: hrs(s.node, C.node)}; }
    q.camp = null; }      // (work outside its country: the camp comes down as they set out, and they go home after)
  else if (toHome >= CAMP_TUNE.far){ const P = campPlace(q, s, toHome), cost = P ? campCost(g, P.id) : null;
    if (P && q.gold >= cost.setup + 7*cost.daily){ q.gold -= cost.setup; q.camp = {place: P.id, node: P.node, at: g.clock || 0, last: g.clock || 0, sup: CAMP_TUNE.sup, daily: cost.daily};
      return {from, to: P.node, out: hrs(from, s.node), back: hrs(s.node, P.node)}; } }
  return {from, to: q.home, out: hrs(from, s.node), back: toHome};
}
/* the major place a camp would go up at for work at s: the nearest to it (on the map) that is well nearer than home */
const MAJOR = () => PLACES.filter(P => !P.dyn && CAMP_KINDS.has(P.kind) && P.node && NODES[P.node]);      /* (410: read each time, never kept from the first realm that asked: which places have a node on the map follows the realm, the north's once it is open) */
function campPlace(q, s, toHome){ const M = MAJOR(), key = `${q.home}>${s.id}@${s.node}:${Math.round(s.x || 0)},${Math.round(s.y || 0)}:${toHome.toFixed(2)}:${M.length}:${M.map(P => P.id).join(',')}`, K = campPlace.K || (campPlace.K = new Map()); if (K.has(key)) return K.get(key);      /* (worked out once a pair. 410: the key is the place itself, where it stands and the road home, never its id alone: a Rift or camp
     of one realm shares its id with another's somewhere else, and a second guild in the same page, the checks' or two saves', took the first one's camp; run 49643734184) */
  if (K.size > 400) K.clear();
  const L = M.filter(P => P.node !== q.home).map(P => ({P, d: Math.hypot((P.x || 0) - s.x, (P.y || 0) - s.y)})).sort((a, b) => a.d - b.d || (a.P.id < b.P.id ? -1 : 1));
  let out = null; for (const {P} of L.slice(0, 4)) if (hrs(P.node, s.node) < toHome*CAMP_TUNE.reach){ out = P; break; }      /* (the nearest of the four nearest on the map that is well nearer by road than home) */
  K.set(key, out); return out; }

/* the guild's carriers on the roads (stores out to the camp, a party's winnings home): {q (guild id), kind, from, to, start,
   end, gold?, days?} */
export const carriersOf = g => ((g.realm && g.realm.rivals) || {}).carriers || [];
function carrier(g, q, kind, from, to, o){ const R = g.realm.rivals, L = R.carriers || (R.carriers = []), h = hrs(from, to)*.6;      /* (a rider's pace, as the guild's own: sim/couriers.js COURIER.pace) */
  L.push(Object.assign({q: q.id, kind, from, to, start: g.clock || 0, end: (g.clock || 0) + h*HOUR}, o || {})); }
/* a party back at the camp with winnings: they ride home with a carrier (sim/rivals.js finishTrip's gain held back) */
export function haulHome(g, q, gold){ if (!(gold > 0) || !q.camp) return false; carrier(g, q, 'haul', q.camp.node, q.home, {gold}); return true; }

/* every hour: carriers arrive (sim/rivals.js rivalsHour) */
export function rivalCarriersHour(g){ const R = g.realm.rivals; if (!R || !R.carriers) return; const now = g.clock || 0;
  for (const c of R.carriers.slice()){ if (now < c.end) continue; R.carriers.splice(R.carriers.indexOf(c), 1); const q = R.list.find(z => z.id === c.q); if (!q) continue;
    if (c.kind === 'haul') q.gold = (q.gold || 0) + c.gold;
    else if (c.kind === 'supply' && q.camp && q.camp.node === c.to) q.camp.sup = (q.camp.sup || 0) + c.days; } }
/* once a day: the camp's hands paid and a day of its stores used, more sent for, the camp struck when it is no longer used */
export function rivalCampsDay(g){ const R = g.realm.rivals; if (!R) return; const now = g.clock || 0;
  for (const q of R.list){ const C = q.camp; if (!C) continue; if (!q.alive){ q.camp = null; continue; }
    if (q.trip) C.last = now;
    const coming = (R.carriers || []).some(c => c.q === q.id && c.kind === 'supply');
    if (now - C.last > IDLE*DAY){ q.at = C.node; q.camp = null; continue; }      // (unused: struck; the party sets out from there next and goes home after)
    q.gold -= Math.max(1, Math.round(C.daily*(1 - CAMP_TUNE.supShare))); C.sup = Math.max(0, (C.sup || 0) - 1);
    if (C.sup <= 0 && !coming){ q.at = C.node; q.camp = null; continue; }
    if (C.sup <= CAMP_TUNE.low && !coming){ const fee = Math.max(1, Math.round(CAMP_TUNE.load*C.daily*CAMP_TUNE.supShare)); if (q.gold >= fee){ q.gold -= fee; carrier(g, q, 'supply', q.home, C.node, {days: CAMP_TUNE.load}); } } } }

/* where a carrier is: {path nodes, f} for the map */
export const carrierF = (g, c) => Math.max(0, Math.min(1, ((g.clock || 0) - c.start)/Math.max(1, c.end - c.start)));
/* a guild's party is away from home (on a trip, at its camp, or where its camp stood): its best four are not at the hall */
export const awayFromHome = q => !!(q.camp || (q.at && q.at !== q.home));
