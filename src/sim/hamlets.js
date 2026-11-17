/* The south's hamlets (iq-m5-309, the south filled, SF1; the design docs/designs/south-design.html section 5, D4A): two
   lasting hamlets near Highmoor where the land was bare (sim/world.js SOUTH_HAMLETS), each a handful of homes, an inn,
   a shrine or a stable, a notice board, a keeper and a thing or two of its own, built in the style of the trailhead
   hamlets (sim/pursuits2.js): a life-engine activity with {pu: 1} (sim/life.js), a building of its own (sim/places.js
   SIGS, BUILDINGS), a set piece (view/townstage3.js), the follow card's words (view/perform.js), tips with a HOW
   (view/placetips.js) and lines in THE GUILD'S HANDBOOK (sights).
     Stoneacre, the masons' hamlet on the rise north-west of the capital:
       dressing stone (the masons' yard, by day)    a hero works a block with the masons for Highmoor's walls: a share of
                                  the masons' pay, the hamlet's regard, a breath of experience; strong heroes and front
                                  fighters shine; a slip of the chisel costs an hour
       beating the bounds (out from the masons' yard, by day, once a stay)  a hero walks the parish bounds with the
                                  hamlet from stone to stone, the children bumped on each: regard, spirits, the whole
                                  Company's bonds a little; now and then the legend of the stone that walks heard
     Kellbridge, at the old packhorse bridge over the Kell south-east of the capital:
       the bridge lamp (the bridge chapel, by night, once a night)  a hero keeps the lamp in the little chapel on the
                                  bridge's end for the carriers still on the road: a late carrier's thanks and a coin or
                                  two, the hamlet's regard; now and then a bell heard under the arches, and its legend
       the carriers' ford (out by the ford below the bridge, by day)  the bridge is too narrow for the big wagons, so the
                                  carriers ford the Kell beside it, and a hero puts a shoulder to the wheel: a share of
                                  the carriage, regard, experience; a wetting, now and then a wheel on a foot
   Every reward is small and capped: never renown, never more than a breath of experience; wounds of an hour or two. Draws
   only from the stream the life engine passes in, or seeded hashes, so a stay replays exactly. State lives in g.realm.pu
   and the stay's own record (L.pu*), made as it is needed (old saves load as they were). */
import { hashSeed } from './rng.js';
import { findCurioId } from './curios.js';
import { legendsOf } from './legends.js';
import { isFront } from './classes.js';

export const HAMLET_TUNE = {stone: {slip: .1, mark: .12}, bounds: {walker: .3, wand: .15}, vigil: {night: .55, carrier: .5, bell: .18, lamp: .12}, ford: {wet: .22, wheel: .08, penny: .12}};
const has = (h, t) => !!h && (h.traits || []).includes(t);
const night = H => Math.floor((H - 12)/24);
const PU = g => g.realm.pu || (g.realm.pu = {});
function shared(L, key, day, make){ const S = L.pu || (L.pu = {}); for (const k of Object.keys(S)) if (S[k].day < day - 3) delete S[k]; return S[key] || (S[key] = Object.assign(make(), {day})); }
function keep(g, id, place, name, how, done){ const c = findCurioId(g, id, place, name, how); if (c) done.push(`${c.name.replace(/^./, m => m.toUpperCase())} goes in the Company's pack for the cabinet.`); return c; }
/* the place's own legend, heard (once) through the life engine's hook */
function hearOwn(g, X, id, done){ const P = X.P, lg = P ? legendsOf(P, g.realm.seed).find(q => q.id === id) : null;
  if (!lg || ((g.life || {}).legends || {})[lg.id] || !X.hearLegend) return false; if (X.hearLegend(lg)){ done.push(`The legend of ${lg.name.replace(/^The /, 'the ')} is in the quest book now.`); return true; } return false; }

/* ------------------------------------------------------------------ dressing stone (sa-mason-yard) */
function dressStone(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.stone, done = [], h = g.heroes[name], strong = has(h, 'strong') || isFront(h.cls); (L.puStone || (L.puStone = {}))[name] = Math.floor(H/24);
  if (r() < (strong ? T.slip*.6 : T.slip)) return {fx: {wound: 1, mood: -.02, regard: 1}, luck: -1, done, text: 'The chisel skids off a hard seam in the block {hero} is dressing in the masons\' yard at {place}; the masons bind the thumb, and laugh, kindly enough.'};
  if (r() < T.mark) keep(g, 'pz_masonmark', place, name, `Given to ${name} by the masons of ${X.P.name}`, done);
  return {fx: {gold: .5, regard: 2, xp: .003, mood: .04 + (strong ? .02 : 0)}, luck: 1, done, text: r.pick([
    '{hero} spends the day in the masons\' yard at {place} with a mallet and a claw chisel, squaring a block for Highmoor\'s walls until it rings true under the straight-edge.',
    'The masons of {place} set {hero} to the banker with a block of grey stone; by evening it has a face, a bed and the yard\'s grudging approval.',
    '{hero} helps the masons of {place} lever a dressed block onto the carriers\' cart for the capital, and earns a share of the money and a mug of their cider.'])};
}

/* ------------------------------------------------------------------ beating the bounds (sa-bounds) */
function beatBounds(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.bounds, R = PU(g), done = []; R.boundsStay = L.since;
  if (r() < T.walker) hearOwn(g, X, 'sa-walker', done);
  if (r() < T.wand) keep(g, 'pz_boundwand', place, name, `Given to ${name} by the parish of ${X.P.name} after the bounds were beaten`, done);
  return {fx: {regard: 3, mood: .05, bondAll: .01}, luck: 1, done, text: r.pick([
    '{hero} walks the bounds of {place} with the whole hamlet behind, from stone to stone across the down, and stands by while the children are bumped on each one so they will remember it.',
    'The parish of {place} beats its bounds with willow wands, {hero} at the front, and finds one of its stones moved a yard into the next parish. Words are had.',
    '{hero} carries the hamlet\'s cross round the bounds of {place}; at the last stone the masons\' wives have bread and ale waiting, and the walk back is slower.'])};
}

/* ------------------------------------------------------------------ the bridge lamp (kb-bridge-lamp) */
/* a night the carriers are late on the road below Kellbridge: seeded per night */
export const lateNight = (g, n) => hashSeed('kellvigil', g.realm.seed, n) % 1000 < HAMLET_TUNE.vigil.night*1000;
function bridgeVigil(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.vigil, done = [], n = night(H); shared(L, 'vigil:' + n, Math.floor(H/24), () => ({by: name}));
  const w = r.weighted([['carrier', T.carrier], ['quiet', 1 - T.carrier - T.bell], ['bell', T.bell]]);
  if (w === 'bell'){ hearOwn(g, X, 'kb-bell', done);
    return {fx: {mood: .04, xp: .002}, luck: 0, done, text: 'Keeping the bridge lamp at {place} past midnight, {hero} hears a bell ring once, deep and slow, from under the arches where there is nothing but water.'}; }
  if (w === 'quiet') return {fx: {mood: .03, regard: 1}, luck: 0, done, text: '{hero} keeps the lamp burning in the bridge chapel at {place} till the small hours; nobody comes, and the Kell talks to itself under the arches.'};
  if (r() < T.lamp) keep(g, 'pz_bridgelamp', place, name, `Given to ${name} by the carriers of ${X.P.name} after a night at the bridge lamp`, done);
  return {fx: {gold: .3, mood: .06, regard: 2}, luck: 1, done, text: r.pick([
    'A carrier caught out late on the road sees the lamp {hero} keeps in the bridge chapel at {place} and brings his team over the bridge by it; he presses a coin on {hero} for the chapel box.',
    'Near midnight two carts come down to {place} out of the dark, steering by the bridge lamp {hero} keeps; the carriers share their supper on the parapet.'])};
}

/* ------------------------------------------------------------------ the carriers' ford (kb-carriers-ford) */
function kellFord(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.ford, done = [], h = g.heroes[name], strong = has(h, 'strong') || isFront(h.cls); (L.puFord || (L.puFord = {}))[name] = Math.floor(H/24);
  if (r() < (strong ? T.wheel*.5 : T.wheel)) return {fx: {wound: 1, mood: -.02, regard: 1}, luck: -1, done, text: 'A wagon slews in the ford below the bridge at {place} and its wheel comes down on {hero}\'s foot; nothing broken, the carriers say, though {hero} disagrees.'};
  if (r() < T.wet) return {fx: {gold: .4, regard: 2, mood: -.01}, luck: 0, done, text: '{hero} puts a shoulder to a carrier\'s wheel in the ford below the bridge at {place}, slips on the stones and goes in to the waist. The wagon gets across; {hero} squelches.'};
  if (r() < T.penny) keep(g, 'pz_kellpenny', place, name, `Given to ${name} by the carriers of ${X.P.name}`, done);
  return {fx: {gold: .6, regard: 2, xp: .003, mood: .03 + (strong ? .02 : 0)}, luck: 1, done, text: r.pick([
    '{hero} spends the day at the ford below the bridge at {place}, leading the carriers\' teams over the stones where the big wagons cannot take the bridge.',
    'The Kell is up after the rain, and {hero} wades out with the carriers of {place} to set the marker poles and see the wagons over one by one.'])};
}

/* ------------------------------------------------------------------ the life engine's hooks (sim/pursuits.js) */
export const HAMLETS_DONE = {dressstone: dressStone, bounds: beatBounds, bridgevigil: bridgeVigil, kellford: kellFord};
export const HAMLET_PLACES = ['stoneacre', 'kellbridge'];
export function hamletsCtx(g, L, name, place, H){
  if (!HAMLET_PLACES.includes(place)) return {};
  const R = g.realm.pu || {}, day = Math.floor(H/24), nt = night(H), pu = L.pu || {}, since = L.since, out = {};
  const other = id => Object.entries(L.acts || {}).some(([n, a]) => n !== name && a && a.id === id && a.until > H);
  if (place === 'stoneacre'){ out.stoneOk = !(L.puStone && L.puStone[name] === day); out.boundsOk = R.boundsStay !== since && !other('bounds'); }
  else { out.vigilOk = lateNight(g, nt) && !pu['vigil:' + nt] && !other('bridgevigil'); out.fordOk = !(L.puFord && L.puFord[name] === day); }
  return out;
}
/* what the buildings' sheets say (view/lifesheet.js through sim/pursuits1.js placesLines) */
export function hamletLines(g, P, svc){ const out = [];
  if (svc === 'masonyard'){ out.push({text: 'By day a hero may dress stone with the masons for Highmoor\'s walls.', col: 'faint', tip: 'sig:sa-mason-yard'});
    out.push({text: 'Once a stay the hamlet beats its bounds from here, and a hero walks at the front.', col: 'faint', tip: 'sig:sa-bounds'}); }
  if (svc === 'bridgechapel'){ out.push({text: 'On nights the carriers are late, a hero keeps the lamp in the chapel on the bridge.', col: 'faint', tip: 'sig:kb-bridge-lamp'});
    out.push({text: 'By day a hero may help the big wagons through the ford below the bridge.', col: 'faint', tip: 'sig:kb-carriers-ford'}); }
  return out; }
