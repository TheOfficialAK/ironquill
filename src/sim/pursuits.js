/* More to do in every place, the third batch (iq-m5-189; the spec docs/m5-places-spec.md and docs/m5-places-ideas.json,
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
import { wayfareDone, wayfareCtx } from './wayfare.js';      // (a hoisted function: a view may load wayfare.js before the life engine)
import { gullCtx } from './gullrock.js';
import { SEATS_DONE, seatsCtx } from './houseseats.js';
import { HAMLETS_DONE, hamletsCtx } from './hamlets.js';
import { NEW_DONE, NEW_IDEAS, newCtx } from './newplaces.js';      // the new places on today's map
import { NORTH_DONE, NORTH_IDEAS, northCtx, NHOOK } from './northplaces.js';      // the north's places (M6.7, iq-m5-352)
import { weatherAt as wxAt } from './realm.js';      // the south's hamlets (iq-m5-309)

/* put together on first use: the hamlets import back through the life engine, so their table is read only once every module
   has loaded (iq-m5-316) */
let DONE_ = null; const done = () => DONE_ || (DONE_ = Object.assign({}, PLACES_DONE, wayfareDone(), SEATS_DONE, HAMLETS_DONE, NORTH_DONE, NEW_DONE));
/* every idea of the third batch and the activities that play it (the policing holds each one reachable: tools/police/places.mjs batch3) */
export const IDEAS = {'hm-reading-room': ['threads'], 'hm-beggar-king': ['beggarking'], 'sm-island-run': ['gullrock'], 'sm-free-traders': ['freetrade'], 'ch-cutters-mark': ['cutters'],
  'ch-furnace-night': ['furnacenight'], 'hg-ice-fishing': ['icefish'], 'hg-holmgang': ['holmgang'], 'rm-knot-cords': ['knotcords'], 'rm-low-water': ['lowwater'], 'gw-militia': ['militia'],
  'mb-mill-wheel': ['millwheel'], 'th-hedge-laying': ['hedgelay'], 'th-drovers-night': ['drovers'], 'fw-thatching-bee': ['thatchbee'], 'fw-herb-wife': ['herbround'], 'ab-burners-eyes': ['burnerstale'],
  'ab-ash-cairns': ['cairns'], 'cw-pass-log': ['passlog'], 'cw-last-hearth': ['lasthearth'], 'gh-moon-tide': ['moontide'], 'gh-cliff-eggs': ['eggs'], 'fair-mummers': ['mummers'], 'fair-beast-show': ['beastshow'],
  'car-ride-along': ['signon'], 'car-far-tales': ['fartales'], 'war-sortie': ['sortie'], 'war-drill': ['housedrill'], 'nv-first-year': ['firstyear'], 'town-rivalries': ['challenge'], 'local-craft': ['localfit'],
  'house-seats': ['seatcourt', 'patronask', 'loafmass', 'roadfeast', 'holdnight', 'seathunt'],
  // the trailhead hamlets (iq-m5-208, sim/pursuits2.js through sim/pursuits1.js)
  'cf-fell-guides': ['fellguide'], 'cf-mule-string': ['mulestring'], 'cf-fell-lamp': ['felllamp'], 'fh-woodcutters': ['felling'], 'fh-first-loaf': ['firstloaf'], 'fh-weald-moot': ['wealdmoot'],
  // the south's hamlets (iq-m5-309, sim/hamlets.js)
  'sa-mason-yard': ['dressstone'], 'sa-bounds': ['bounds'], 'kb-bridge-lamp': ['bridgevigil'], 'kb-carriers-ford': ['kellford'],
  'sc-salt-pans': ['saltpan'], 'sc-first-salt': ['firstsalt'], 'hc-cross-market': ['crossmarket'], 'hc-mere-punt': ['merepunt'], 'we-shearing': ['shearing'], 'we-sheep-wash': ['sheepwash'], 'wh-withy-cut': ['withycut'], 'wh-basket-house': ['basketweave']};
Object.assign(IDEAS, NORTH_IDEAS, NEW_IDEAS);      // the north's (M6.7)
NHOOK.weatherAt = wxAt;
export const PURSUITS = new Proxy([], {get: (o, k) => { const a = Object.keys(done()); const v = Reflect.get(a, k); return typeof v === 'function' ? v.bind(a) : v; }, has: (o, k) => k in Object.keys(done()), ownKeys: () => Reflect.ownKeys(Object.keys(done())), getOwnPropertyDescriptor: (o, k) => Reflect.getOwnPropertyDescriptor(Object.keys(done()), k)});
/* what an activity of the third batch comes to for a hero: {fx, text, luck, done}. X: the life engine's helpers and the
   moment's facts ({P, U, step, top, party, population, placeRec, offerKind, spend, feed}), as for sim/pastimes.js */
export function pursuit(g, L, act, name, place, H, r, X){ const f = done()[act]; return f ? f(g, L, name, place, H, r, X) : null; }
/* may a hero take part now: the flags the activities' conditions read (c.pu) */
export function pursuitCtx(g, L, name, place, H){ return Object.assign({}, placesCtx(g, L, name, place, H), wayfareCtx(g, L, name, place, H), gullCtx(g, L, name, place, H), seatsCtx(g, L, name, place, H), hamletsCtx(g, L, name, place, H), northCtx(g, L, name, place, H), newCtx(g, L, name, place, H)); }
