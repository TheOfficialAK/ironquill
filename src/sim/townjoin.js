/* Joining a town's happening (iq-m5-403; the user, 12 Dec: "likewise for in-town events should be worth watching or
   interacting with"). While a tourney, a fire or rats at the granary plays in the town the Company is staying in, the
   player may send one of the Company into it from the WATCH chip (JOIN). What happens is settled here, never by dice (the
   user, 12 Dec: "it's not about odds right it's about equipment and skills"):
     tourney  the Company's best fighter for the lists takes the challenger's place against the host house's champion, a
              knight of the Company's own level in plain good kit; level, gear against that level, calling and learned
              skills decide it (the same measure both sides). The bouts on screen follow the result: a clear win 3-0,
              a close one 3-2.
     fire     the strongest of the Company carries buckets at the head of the line: the fire is out sooner.
     rats     the Company's best hunter clears the granary.
   What it gives: the town's regard (more for a win), and a line in the feed. Once per happening, recorded in
   g.life.joined (the last 30), so a reload never pays it twice. Older saves have no g.life.joined: it is made on first
   use, nothing else changes. */
import { addRegard } from './places.js';
import { companyPlace } from './company.js';
import { dayNo, powerAt } from './realm.js';
import { injured } from './hall.js';
import { busyWord } from './attend.js';      // who is working, not free (iq-m5-404)

export const JOIN = {
  tourney: {word: 'ENTER THE LISTS', cls: {knight: 3, paladin: 2, berserker: 2, ranger: 0, rogue: 1, cleric: 0, mage: -1, warlock: -1, bard: 0}, won: 8, lost: 3},
  fire: {word: 'JOIN THE BUCKET LINE', cls: {berserker: 2, knight: 1, paladin: 1, cleric: 1}, won: 5, lost: 5},
  rats: {word: 'CLEAR THE GRANARY', cls: {ranger: 3, rogue: 2, berserker: 1}, won: 4, lost: 4}};

const gearK = h => { const L = Object.values(h.gear || {}).filter(Boolean); if (!L.length) return .8; const avg = L.reduce((a, it) => a + (it.power || 0), 0)/L.length; return Math.max(.7, Math.min(1.3, avg/Math.max(1, powerAt(h.lv || 1)))); };
/* a hero's measure for one kind of happening: level, kit against that level, calling, learned skills */
export const joinScore = (h, ev) => { const J = JOIN[ev]; return (h.lv || 1)*(.85 + .3*gearK(h)) + ((J && J.cls[h.cls]) || 0) + Math.min(4, (h.perks || []).length*.5); };
/* the house champion: a knight of the Company's level (its average), in kit right for that level, two skills */
const champion = lv => lv*(.85 + .3) + JOIN.tourney.cls.knight + 1;

const party = (g, avail, key) => { const T = g.realm && g.realm.trip, H = (g.realm && g.realm.lastHour) || 0, acts = (g.life && g.life.acts) || {}; return ((T && T.party) || []).filter(n => g.heroes && g.heroes[n] && !injured(g, g.heroes[n]) && (!avail || avail.has(n)) && !(acts[n] && H < acts[n].until && acts[n].hk !== key && busyWord(acts[n]))); };      /* (avail: those of them walking in the town now; never one on a quest step or with the smith, iq-m5-404) */
const fix = g => { const L = g.life || (g.life = {}); return L.joined || (L.joined = {}); };
/* may the player send someone into this happening (q a record of sim/happen.js, key its happenKey)? */
export function canJoin(g, q, key, avail){ if (!q || !JOIN[q.ev] || !(q.at === 'town' || q.at === 'street')) return false;
  if (companyPlace(g) !== q.place || !party(g, avail, key).length) return false; return !fix(g)[key]; }
export const joined = (g, key) => (g.life && g.life.joined && g.life.joined[key]) || null;
/* send the Company's best for it in: returns the record {who, ev, won, score: [ours, theirs]} for the town scene to play */
export function joinHappen(g, q, key, avail){ if (!canJoin(g, q, key, avail)) return joined(g, key);
  const ns = party(g, avail, key), best = ns.map(n => ({n, s: joinScore(g.heroes[n], q.ev)})).sort((a, b) => b.s - a.s || (a.n < b.n ? -1 : 1))[0];
  let won = true, score = null;
  if (q.ev === 'tourney'){ const lv = ns.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/ns.length, them = champion(lv), m = best.s - them;
    won = m >= 0; score = won ? [3, m > 2 ? 0 : m > .8 ? 1 : 2] : [m < -2 ? 0 : m < -.8 ? 1 : 2, 3]; }
  const J = fix(g), rec = {who: best.n, ev: q.ev, won, score, day: dayNo(g)}; J[key] = rec;
  const ks = Object.keys(J); if (ks.length > 30) for (const k of ks.slice(0, ks.length - 30)) delete J[k];
  const PL = (g.life.places || (g.life.places = {})), P = PL[q.place] || (PL[q.place] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); addRegard(P, won ? JOIN[q.ev].won : JOIN[q.ev].lost);
  const F = g.realm && g.realm.feed; if (F){ F.push({day: dayNo(g), text: line(rec)}); if (F.length > 80) F.splice(0, F.length - 80); }
  return rec; }
export const line = r => r.ev === 'tourney' ? (r.won ? `${r.who} unhorsed the house champion at the tourney, ${r.score[0]} bouts to ${r.score[1]}. The town cheered the Company.` : `${r.who} rode against the house champion at the tourney and lost, ${r.score[0]} bouts to ${r.score[1]}. The town liked the nerve of it.`)
  : r.ev === 'fire' ? `${r.who} led the bucket line at the fire. It was out before it reached the next roof.` : `${r.who} cleared the rats from the granary. The miller won't forget it.`;
