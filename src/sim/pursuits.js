/* More to do in every place, the third batch (iq-m5-193; the spec docs/m5-places-spec.md and docs/m5-places-ideas.json,
   signed off in rounds 4 and 5, 30 Oct: "all the other ideas after the first batch, plus many more special buildings and
   things heroes can do in town that gently move the guild, the hero or the story"). The rest of the place ideas: the
   lasting places' own here, the fairs', the caravans', the war camps', the new villages' and the realm-wide ones in
   sim/wayfare.js; each with its building (sim/places.js SIGS, BUILDINGS), chosen by the life engine (sim/life.js, the
   activities with {pu: 1}) and worked out here, as sim/pastimes.js does for the second batch.

   The life engine calls pursuitCtx (who may take part now: c.pu.<flag> in the activities' conditions) and pursuit (what an
   activity comes to: {fx, text, luck, done}). Every reward is small and capped: renown and levels stay on the three-month
   road; wounds are of an hour or two. Everything draws only from the stream the life engine passes in, or its own seeded
   ones, so a stay replays exactly. */
import { PLACES_DONE, placesCtx } from './pursuits1.js';
import { WAYFARE_DONE, wayfareCtx } from './wayfare.js';
import { gullCtx } from './gullrock.js';

const DONE = Object.assign({}, PLACES_DONE, WAYFARE_DONE);
export const PURSUITS = Object.keys(DONE);
/* what an activity of the third batch comes to for a hero: {fx, text, luck, done}. X: the life engine's helpers and the
   moment's facts ({P, U, step, top, party, population, placeRec, offerKind, spend, feed}), as for sim/pastimes.js */
export function pursuit(g, L, act, name, place, H, r, X){ const f = DONE[act]; return f ? f(g, L, name, place, H, r, X) : null; }
/* may a hero take part now: the flags the activities' conditions read (c.pu) */
export function pursuitCtx(g, L, name, place, H){ return Object.assign({}, placesCtx(g, L, name, place, H), wayfareCtx(g, L, name, place, H), gullCtx(g, L, name, place, H)); }
