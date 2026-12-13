/* The phoenix, a fire beast (iq-m5-337e; the phoenix design signed off 26 Nov "as recommended",
   docs/designs/phoenix-design.html: P1 C, P2 A, P3 A, P4 A, P5 A, P6 B, P7 A, P8 A, P9 A, P10 A, P12).

   Its signature: it does not stay dead. The great beasts' rules hold (sim/beasts.js: one roams at a time, the Company's
   first chance, nobody lost, renown capped); this file holds what is the phoenix's own, read by sim/beasts.js:
     the first comes once, in an elder beast's turn (rank B; P3 A), so a live save meets it in its turn;
     every death (the guild's kill, a rival's, or the Undying Flame burning down) leaves an ash nest where it fell (P5 A),
       warm until the bird rises again; while it is warm, Emberlings (P2 A) stir in the fire dungeons of the Reach
       (sim/trip.js emberRoster), from Grade III;
     it rises in its turn: at the first new beast's day at least three to five weeks after it fell, never twice running
       (one other beast between), and never before the dragon at rank S (the end game's mark keeps its place);
     it remembers every death, ours too (P6 B): each rebirth carries one answer to the way it last fell, the newest
       replacing the old, never more than one;
     a grown phoenix left unhunted about two weeks once the guild is rank S becomes the Undying Flame (P4 A), a great beast of
       its own; it never falls to a rival, and if nobody hunts it for about four weeks it burns down into its nest on its own
       (no prize, no kill), so the dragon is never kept waiting for good;
     its country (P1 C): the Cinder Reach's high crags until the Shatter exists, then the Shatter (SHATTER below).
   Deterministic: nothing here draws a die of its own; the beasts' day streams decide. Saves: g.realm.beasts.phx starts
   empty (the phoenix unhatched) and fills in as it comes. */
import { siteKindOf } from './puzzles.js';
import { regionsAt, REGIONS } from './world.js';

/* the knobs (rough on purpose) */
export const PHOENIX = {
  great: 14,          // days unhunted at rank S before a grown phoenix becomes the Undying Flame
  burn: 28,           // days the Undying Flame roams unhunted before it sinks back into its nest
  warm: [21, 35],     // the least days from a death to its rising (three to five weeks)
  between: 2};        // other beasts that roam between two phoenixes (its turn among the beasts: about one in three)
/* the Emberlings (P2 A): from Grade III, in the fire dungeons while a nest is warm; struck down one flares and lies in its
   ash `secs`, rising at `rise` of its health unless struck again; phoenix down off one in `downEvery` (a forge material) */
export const EMBERLING = {grade: 3, secs: 2, rise: .25, downEvery: 3};
/* the prizes (P9 A): the Ember Heart's rise once a contract; the Pinion's fires a little longer (zones by seconds, burns by a
   share) */
export const EMBER_HEART = .2;
export const PINION = {longer: 1.5, dots: 1.3};
/* its home once the Shatter is built (P1 C): a hook, read the day a region of that name exists on the map */
export const SHATTER = {region: 'shatter', homes: ['shatter', 'cinder', 'fells']};
export const homesOf = K => REGIONS[SHATTER.region] ? SHATTER.homes.filter(r => REGIONS[r]) : K.homes;

export const isPhx = kind => kind === 'phoenix' || kind === 'flame';
/* the phoenix's record in the beasts' (sim/beasts.js fixBeasts): seen (it has come), nest, the deaths and their ways, the
   guild's kills by form, the risings */
export function fixPhx(B){ const P = B.phx || (B.phx = {});
  if (P.seen == null) P.seen = 0; if (P.deaths == null) P.deaths = 0; if (P.rises == null) P.rises = 0; if (!P.falls) P.falls = {phoenix: 0, flame: 0};
  if (P.nest === undefined) P.nest = null; if (P.answer === undefined) P.answer = null; if (P.between == null) P.between = 0; return P; }
/* a death: the nest where it fell, its answer to the way it fell (one at most, the newest), the guild's kill counted */
export function phxFell(B, b, o){ const P = fixPhx(B), day = o.day;
  P.deaths++; if (o.ours) P.falls[b.kind] = (P.falls[b.kind] || 0) + 1; if (o.way) P.answer = o.way;
  P.nest = {pt: (o.pt || b.to).map(Math.round), region: b.region, near: b.near, day, from: b.kind, by: o.by || null, until: day + (o.warm || PHOENIX.warm[0])};
  P.between = 0; return P.nest; }
/* a nest warm (Emberlings stir) while it waits for its bird */
export const nestOf = B => (B && B.phx && B.phx.nest) || null;
/* may the phoenix come now (sim/beasts.js spawn): the first, once in its life, at an elder's turn; a rising from the nest
   once its days are past and another beast has roamed since */
export const riseDue = (B, day) => { const P = B && B.phx, N = P && P.nest; return !!(N && day >= N.until && P.between >= PHOENIX.between); };
export const firstMay = B => !(B && B.phx && B.phx.seen);
/* the way a beast fell, from the hand that did the most harm (the fight's ranking): blades, arrows or spells */
export function wayOf(cls, CLS_ANSWER){ return CLS_ANSWER[cls] || 'melee'; }

/* the fire dungeons (P2 A): the Ashen forge setting, the old forges and the Cinder Reach's mines */
const regionOf = s => { let best = 'vellmarch', bd = 1e9; for (const [k, R] of regionsAt(s.x, s.y)){ const d = Math.hypot(s.x - R.at[0], s.y - R.at[1])/R.reach; if (d < bd){ bd = d; best = k; } } return best; };
export const fireSite = s => !!s && (s.set === 'forge' || siteKindOf(s) === 'forge' || (siteKindOf(s) === 'mine' && regionOf(s) === 'cinder'));
/* Emberlings in a contract's roster (sim/trip.js contractOpts): while a nest is warm, in a fire dungeon of Grade III and up,
   the third of the five slots (a front one of the second family) is theirs; nothing drawn from any stream, so the rest of
   the roster stays as it was */
export const EMBER_SPEC = {fam: 'beast', look: 'ember', role: 'skirmisher', el: 'fire', head: 0};
export function emberRoster(g, site, list){
  const B = g && g.realm && g.realm.beasts; if (!nestOf(B) || !site || (site.grade || 1) < EMBERLING.grade || !fireSite(site) || !Array.isArray(list) || list.length < 3) return list;
  const out = list.slice(); out[2] = Object.assign({}, EMBER_SPEC); return out; }

/* the words (the feed, the card, the Hall of Fame) */
export const NEST_WORDS = {
  name: 'An ash nest', what: 'Where a phoenix fell: a ring of charred trunks and warm grey ash that never quite goes cold.',
  warm: 'Warm. Emberlings stir in the fire dungeons of the Cinder Reach while it waits for its bird.'};
export function fameLine(P){ if (!P) return null; const n = (P.falls.phoenix || 0) + (P.falls.flame || 0); if (!n) return null;
  const times = n === 1 ? 'once' : n === 2 ? 'twice' : n === 3 ? 'three times' : `${n} times`;
  return `The phoenix fell to «G» ${times}.${P.rises ? ` Each time it rose.` : ''}`; }
export const PHOENIX_TIPS = {
  phoenix: {title: 'The phoenix', forWhat: 'A fire beast that comes back: a hunt you can take again and again, and a choice of when.', what: 'A great bird of living fire, an elder beast from rank B, nesting on the Cinder Reach\'s high crags and roaming the Reach and its neighbours. It does not stay dead: every death leaves an ash nest, and in time a bird rises from it.',
    how: 'Hunt it like any great beast: tap it on the realm map, or GUILD, then HUNTS. Hunt the grown bird for the Phoenix Pinion, or leave it alone at rank S and it grows into the Undying Flame, a greater hunt with a greater prize.', page: 'phoenix'},
  ashNest: {title: 'An ash nest', forWhat: 'Shows where a phoenix fell and that it will rise again.', what: 'The warm nest a phoenix leaves where it falls. While it is warm, Emberlings stir in the fire dungeons of the Cinder Reach. After three to five weeks, in its turn among the beasts, a grown phoenix rises from it.',
    how: 'Nothing to do but wait. The bird that rises remembers how the last one fell and answers it, so a change in how the Company fights it pays.', page: 'phoenix'},
  emberling: {title: 'Emberlings', forWhat: 'The phoenix in small: a sign a nest is warm, and phoenix down for the forge.', what: 'Small long-tailed birds of fire, met in the fire dungeons of the Cinder Reach from Grade III while an ash nest is warm. Struck down, one flares and lies in its ash for two seconds, then rises at a quarter of its health.',
    how: 'Strike an Emberling again while it lies in its ash and it stays down. Now and then one leaves phoenix down behind.', page: 'phoenix'},
  undyingFlame: {title: 'The Undying Flame', forWhat: 'A second great hunt at rank S beside the dragon, with a prize of its own.', what: 'A grown phoenix left alone about two weeks once the guild is rank S grows into the Undying Flame, a great beast. No other guild can take it. Left alone about four weeks more, it burns down into its nest of its own accord.',
    how: 'Hunt it with the Company and every squad you can call. Bring it down for the Ember Heart.', page: 'phoenix'},
  phoenixRebirth: {title: 'Rebirth from flame', forWhat: 'The phoenix\'s moment in a fight: what the party does next decides how strong it rises.', what: 'Once a fight, at a fifth of its health, the phoenix falls into a pyre of its own fire for four seconds and cannot be killed. Then it rises with a quarter to a half of its health.',
    how: 'Strike the pyre: the more harm the party does to it, the less the bird rises with.', page: 'phoenix'},
  phoenixDown: {title: 'Phoenix down', forWhat: 'A rare material from the phoenix\'s young.', what: 'Soft feathers that stay warm, left now and then by an Emberling struck down for good.',
    how: 'Fight Emberlings in the fire dungeons of the Cinder Reach while an ash nest is warm. The guild keeps it with its materials; the forge turns it into an ash-feather lining (two, on IMPROVE A PIECE) or the Phoenix Ember for Brann (five, on MAKE NEW).', page: 'phoenix'}};
