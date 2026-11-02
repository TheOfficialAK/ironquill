/* Lodging by temperament (iq-m5-076b, moved here in iq-m5-077 so the feed can name where a hero actually sleeps): a lean
   towards the lively tavern (above 0) or the quieter inn (below 0) from the hero's traits and calling; lodgeChoice settles
   it, a tie by a seeded coin for the hero, the place and the stay. Read by view/citymap.js (who goes up which stair) and
   sim/life.js (the night's feed line). No random stream is touched. */
import { hashSeed } from './rng.js';
export const LODGE_LEAN = {cheerful: 2, brave: 1, glory: 1, greedy: .5, strong: .5, lazy: .5, cautious: -2, bookish: -2, pious: -2, vigilant: -1, superstitious: -.5, grumpy: -.5};
export const lodgeLean = h => (h.traits || []).reduce((s, t) => s + (LODGE_LEAN[t] || 0), 0) + (h.cls === 'bard' ? 1 : h.cls === 'cleric' ? -.5 : 0);
export const lodgeChoice = (h, name, place, stay) => { const v = lodgeLean(h || {}); return v > 0 ? 'tavern' : v < 0 ? 'inn' : hashSeed('lodge', name, place, stay || 0) % 2 ? 'tavern' : 'inn'; };
/* where a hero sleeps in a place, in words for the feed: the inn or the tavern they chose where both stand, else the one there is */
export function lodgeWord(g, h, name, P){
  const sv = (P && P.services) || [], T = g && g.realm && g.realm.trip, stay = T && T.phase === 'home' ? T.arrived || 0 : 0;
  if (sv.includes('inn') && sv.includes('tavern')) return lodgeChoice(h || {traits: []}, name, P.id, stay);
  return sv.includes('tavern') && !sv.includes('inn') ? 'tavern' : 'inn';
}
