/* The tower's surprise floors (iq-m5-450; the user, 27 Dec: "Yes, add both"): now and then an ordinary floor of the Unending
   is not what the stair promised. Which floor and which surprise come from the floor's own seed (sim/climb.js floorSeed), so
   a floor is the same for everyone in a season, and the same again when a climb is taken up from a save; what happens on it
   is fought and settled like anything else: never a roll for who wins, nothing extra paid.
     others   others on the stair: a guild's party when one truly climbs that way now, its temper by how it stands with us;
              else treasure hunters (sim/meet.js plays it, never beside allied wings: they are company enough)
     ambush   a pack lies in wait behind the party; who strikes first is the sharpest eye's doing (sim/delve.js)
     hunted   one of the floor's own stalks the party from room to room (Heat's Hunted, sim/delve.js)
     lost     the stair opens on another band's country: its look, its foes and its trouble
   Never a warden's hall, never a landing, never the first two floors. Hooked onto CLIMB so the epic engine need not import it. */
import { rng, hashSeed } from './rng.js';
import { CLIMB } from './ownhook.js';
import { tripsOf, tripIn, tripOut, partyOf, touchRival } from './rivals.js';
import { planMeet, meetSettle } from './meet.js';
import { dayNo } from './realm.js';

export const ODD = {p: .1, from: 3, kinds: ['others', 'ambush', 'hunted', 'lost'], days: 6};
/* the surprise on floor n of a way, or null: from the floor's seed alone */
export function oddAt(n, seed, not){ if (n < ODD.from || n % 10 === 0) return null; const r = rng(hashSeed('towerodd', seed >>> 0) >>> 0); if (r() >= ODD.p) return null;
  const L = ODD.kinds.filter(k => k !== not); return L[Math.floor(r()*L.length)]; }
/* a guild whose party is up (or down) that way at this hour, or null */
export function climbingNow(g, way){ const t = g.clock || 0; for (const q of ((g.realm || {}).rivals || {}).list || []) if (q.alive) for (const T of tripsOf(q)) if (T.climb && T.way === way && t >= tripIn(T) && t < tripOut(T)) return {q, T}; return null; }
/* what a surprise adds to a floor's contract (sim/epic.js epicDeepOpts): {odd, stage (the floor as it is), meet} */
export function oddPlan(g, way, S, seed, wings, bands){ const kind = S && S.k === 'deep' && S.n ? oddAt(S.n, seed, wings ? 'others' : null) : null; if (!kind) return null; const out = {odd: kind, stage: S, meet: null};
  if (kind === 'lost'){ const L = (bands || []).filter(B => B.key !== S.band && B.key !== S.crest && B.set !== S.set), r = rng(hashSeed('towerlost', seed >>> 0) >>> 0); if (!L.length) return null; const B = L[Math.floor(r()*L.length)];
    out.stage = Object.assign({}, S, {set: B.set, band: B.key, crest: undefined, fams: B.fams.slice(), hz: B.hz, country: B.country || S.country}); }
  if (kind === 'others'){ const C = climbingNow(g, way), site = {id: 'tower:' + way + ':' + S.n}, M = planMeet(g, site, seed, 1, S.level, {sure: true, inside: C ? [C] : []}); out.meet = M; if (!M) return null; }
  return out; }
/* once the floor is done with: who was met is remembered, and the odd floor talked of for a few days */
function oddAfter(g, way, S, run, name){ const R = (run && run.result) || {}, feed = g.realm.feed;
  if (R.meet && R.meet.met) meetSettle(g, R, `${name} at floor ${S.n}`, touchRival, (text, good, bad) => { feed.push({day: dayNo(g), text, good: !!good, bad: !!bad}); if (feed.length > 80) feed.splice(0, feed.length - 80); });
  const k = run && run.lad && run.lad.plan && run.lad.plan.odd; if (k && g.realm.unending) g.realm.unending.odd = {k, day: dayNo(g), n: S.n}; }
CLIMB.odd = oddPlan; CLIMB.oddAfter = oddAfter; CLIMB.oddAt = oddAt;
