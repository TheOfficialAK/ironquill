/* Who is together today, and how warm two heroes sound with each other. For the talk alone: no number the player sees, and
   nothing here helps or hinders a fight, a squad or the hall (his word, 28 Dec: no bonds between heroes).
     - whereKeys: where each hero is, for who is really together (jokes pass between them, sim/jokes.js).
     - warmth(g, a, b): 0 for people who hardly know each other, .25 friends, .6 close, below 0 a pair who rub each other
       the wrong way. Read from the dungeons done together and the days
       both have been with the guild; nothing of its own is saved.
     - warmMap / warmIn: the same, handed into a contract with its party (sim/guild.js startOf) and read there. */
import { hashSeed } from './rng.js';
import { hasTrait, pairKey } from './people.js';
import { FOUNDER_PART } from './classes.js';
import { jokesTogether } from './jokes.js';
import { ranWith } from './newtalk.js';

export const WARM = {friend: .25, close: .6, founders: .7, days: 84, top: .75, ran: [2, 6], cold: -.3, prickly: 5};      /* days: how long two take to grow as close as they will; prickly: one pair in so many, with a grumpy one in it, never warms; ran: dungeons done side by side with the Company that make friends, and close ones (sim/newtalk.js ranWith) */
const dayOf = g => Math.floor((g.clock || 0)/1800) + 1;
/* days the two have both been with the guild */
const known = (g, h) => h.hired != null ? Math.max(0, dayOf(g) - h.hired) : h.joined != null ? Math.max(0, Math.floor(((g.clock || 0) - h.joined)/1800)) : WARM.days;
export function warmth(g, a, b){
  const H = (g && g.heroes) || {}, A = H[a], B = H[b]; if (!A || !B || a === b) return 0;
  if (FOUNDER_PART[a] && FOUNDER_PART[b]) return WARM.founders;
  const x = hashSeed('fellows', pairKey(a, b)) >>> 0;
  if ((hasTrait(A, 'grumpy') || hasTrait(B, 'grumpy')) && x % WARM.prickly === 0) return WARM.cold;
  const ran = Math.min(ranWith(g, a), ranWith(g, b)), side = ran >= WARM.ran[1] ? WARM.close : ran >= WARM.ran[0] ? WARM.friend : 0;
  return Math.max(side, Math.round(Math.min(1, Math.min(known(g, A), known(g, B))/WARM.days)*(.2 + (WARM.top - .2)*((x >>> 8) % 100)/100)*1000)/1000); }
export function warmMap(g, names){ const out = {}, N = (names || []).filter(n => g.heroes[n]);
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++){ const v = warmth(g, N[i], N[j]); if (v) out[pairKey(N[i], N[j])] = v; } return out; }
export const warmIn = (run, a, b) => (a && b && run.warm && run.warm[pairKey(a.name, b.name)]) || 0;
/* the one a hero is warmest with, past what friends are, or null (up false: the one they get on with least) */
export function mateOf(g, n, up = true, not = []){ let best = null, v = up ? WARM.friend : -.2;
  for (const o of Object.keys(g.heroes || {}).sort()){ if (not.includes(o)) continue; const w = warmth(g, n, o); if (up ? w > v : w < v){ v = w; best = o; } } return best; }

/* a key a hero: 'co' (with the Company in the field), 'hall' (at home), 'sq:<id>' (out with a squad), 'f:<guild>:<site>'
   (on a Party Finder run with others of ours), or null (alone: mending away, on the road alone, lent alone) */
export function whereKeys(g){
  const out = {}, T = g.realm && g.realm.trip, coOut = T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall');
  for (const n of Object.keys(g.heroes || {})) out[n] = 'hall';
  if (coOut) for (const n of [...T.party, ...(T.carry || [])]) if (out[n]) out[n] = 'co';
  for (const q of (g.squads && g.squads.list) || []) if (q.trip) for (const n of q.trip.party || q.members) if (out[n]) out[n] = 'sq:' + q.id;
  for (const L of (g.realm && g.realm.loans) || []) if (out[L.name]) out[L.name] = L.kind === 'finder' || L.kind === 'together' ? `f:${L.from}:${L.site}` : null;
  for (const q of (g.realm && g.realm.rejoin) || []) if (out[q.name] && !(q.to === 'hall' && (q.phase === 'mend' || q.phase === 'wait'))) out[q.name] = null;
  return out; }
/* once a day (sim/changes.js worldDay): jokes pass between those who are together (24 Dec) */
export function fellowsDay(g){
  if (!g || !g.heroes || !g.realm) return; const R = g.realm, day = dayOf(g); if (R.fellowsDay === day) return; R.fellowsDay = day;
  const W = whereKeys(g), by = {}; for (const n of Object.keys(W)) if (W[n] && W[n] !== 'co') (by[W[n]] || (by[W[n]] = [])).push(n);
  jokesTogether(g, Object.keys(by).sort().map(k => by[k]), 'day', true); }
