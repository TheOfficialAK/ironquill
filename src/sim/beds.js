/* Who sleeps where, and the beds within reach (the player, 12 Dec: "can we increase the beds, or that are easier to
   reach?"). One plan for the sim and the Quarter alike: the heroes at home tonight shared out among the lodgings, the
   nearest first, so nobody walks across the grounds to a far bunk while a nearer one is free:
     - the Company's own in the Barracks (the founders' first home), as many as its beds hold;
     - each captain in a room of their own on Captains' Row (the user, 26 Nov: the captains' alone, nobody else ever);
     - each squad together, the largest first, in the nearest lodging with room for all of it;
     - everyone else one by one to the nearest lodging with a bed free.
   Near: the Barracks by the great hall first, then the Garrison Ward's lodgings by the walk from the ward's gate to each
   one's door, as each stands at its tier. A hero left over has no bed: they sleep where they can (the guest house, a
   pallet by the great hall's hearth) and let stress out more slowly at home (sim/stress.js NO_BED). Pure and deterministic: the same guild and names
   give the same plan, no dice. Every guild by the same rules. */
import { BEDS } from './hall.js';
import { growFoot, WARD, WARD_GATE } from './hallgrid.js';

/* the lodgings a hero may be given (Captains' Row apart: the captains' alone) */
export const SLEEP_IN = ['barracks', 'bunkhouse', 'longbarracks', 'keep'];
/* a hero at home with no bed lets stress out at this share of a bedded hero's rate */
export const NO_BED = .75;
const tierOf = (g, id) => (((g && g.rooms) || {})[id] || 0) | 0;
/* the beds a lodging gives: its tier's and one for each of its perks (as sim/hall.js guildBeds counts them) */
export const bedsIn = (g, id) => { const B = BEDS[id]; if (!B) return 0; return B[Math.min(tierOf(g, id), B.length - 1)] + ((((g && g.perks) || {})[id]) || 0); };
/* the walk from the ward's gate to a lodging's door, as it stands at tier t */
const nearMemo = new Map();
function walk(id, t){ const k = id + ':' + t; if (nearMemo.has(k)) return nearMemo.get(k);
  const f = growFoot(id, Math.max(1, t)), gx = WARD.x, gy = WARD_GATE.y + WARD_GATE.h/2;
  const d = !f ? 1e3 : (([x, y]) => Math.hypot(x - gx, y - gy))(f.door === 'E' ? [f.x + f.w, f.y + f.h/2] : f.door === 'W' ? [f.x, f.y + f.h/2] : f.door === 'N' ? [f.x + f.w/2, f.y] : [f.x + f.w/2, f.y + f.h]);
  nearMemo.set(k, d); return d; }
/* the lodgings nearest first: the Barracks, then the ward's by the walk from its gate */
export const nearOrder = g => ['barracks', ...SLEEP_IN.slice(1).sort((a, b) => walk(a, tierOf(g, a)) - walk(b, tierOf(g, b)) || (a < b ? -1 : 1))];
/* the plan: {name: room} for the names at home (the rest have no bed tonight). bedsOf(room): the beds there (the sim's
   bedsIn by default; the Quarter passes the bunks it draws) */
export function bedPlan(g, home, bedsOf){ bedsOf = bedsOf || (id => bedsIn(g, id)); const out = {}, beds = {}, got = {};
  const order = nearOrder(g); for (const r of order){ beds[r] = bedsOf(r) | 0; got[r] = 0; }
  const left = new Set(home), room = r => beds[r] - got[r], give = (n, r) => { out[n] = r; got[r]++; left.delete(n); };
  for (const n of ((g.company && g.company.members) || [])) if (left.has(n) && room('barracks') > 0) give(n, 'barracks');
  const squads = ((g.squads && g.squads.list) || []).slice().sort((a, b) => (a.id || 0) - (b.id || 0));
  const capBeds = bedsOf('captains') | 0; let caps = 0;
  if (capBeds) for (const q of squads) if (q.leader && left.has(q.leader) && caps < capBeds){ out[q.leader] = 'captains'; left.delete(q.leader); caps++; }
  const groups = squads.map(q => (q.members || []).filter(n => left.has(n))).filter(m => m.length).sort((a, b) => b.length - a.length || (a[0] < b[0] ? -1 : 1));
  for (const m of groups){ const r = order.find(q => room(q) >= m.length); if (r) for (const n of m) give(n, r); }
  for (const n of [...left].sort()){ const r = order.find(q => room(q) > 0); if (!r) break; give(n, r); }
  return out; }
/* the names at home with no bed tonight, by the sim's beds */
export const bedless = (g, home) => { const P = bedPlan(g, home); return home.filter(n => !P[n]); };
