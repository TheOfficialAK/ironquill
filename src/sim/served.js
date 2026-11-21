/* Resources first (iq-m5-324b; the user, 21 Nov, a standing rule): any resource of the guild goes first to the Company's
   four founders, then to the Company's other heroes (seats 5 and 6), and only then to anyone else. servedTier gives a
   hero's place in that order (0 a founder of the Company, 1 seats 5 and 6, 2 the rest); byServed orders names by it,
   keeping the order they came in within a tier; servedFirst sorts [name, hero] pairs the same, then by a tie-break.
   Nothing here changes an amount: only who is served first. No imports but the founders, so every module may use it */
import { FOUNDERS } from './people.js';
const FN = new Set(FOUNDERS.map(f => f.name));
export const servedTier = (g, n) => { const M = ((g && g.company) || {}).members || []; return M.includes(n) ? (FN.has(n) ? 0 : 1) : 2; };
export const byServed = (g, names) => names.map((n, i) => [n, i]).sort((a, b) => servedTier(g, a[0]) - servedTier(g, b[0]) || a[1] - b[1]).map(q => q[0]);
export const servedEntries = g => byServed(g, Object.keys((g && g.heroes) || {})).map(n => [n, g.heroes[n]]);
