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
     Saltcote, the salt-boilers' hamlet on the strand north of Saltmere (SF2):
       the salt pans (the boiling house, by day)   a hero rakes and dries salt with the boilers over the lead pans: a
                                  share of the salt money, the hamlet's regard, a breath of experience; a scald now and then
       the first salt (from the boiling house to the shrine, mornings, once a stay)  the week's first salt carried in its
                                  box to the shrine of the strand and blessed: regard, spirits; now and then a legend heard
     Hythe Cross, at the landing on the mere west of Gullhaven (SF2):
       the cross market (the cross house, by day on market days)  a hero cries the drovers' wares at the cross: a coin or
                                  two, regard, spirits; now and then a light-fingered hand in the crowd
       the mere punt (out by the landing, by day)  a hero poles the drovers' punt across the mere with its sheep: a share of
                                  the fares, regard, experience; a ducking, now and then a kick; the drowned drover's legend
     Westmarch End, the shepherds' hamlet at the west end of Varrow's march (SF3):
       the shearing (the shearing barn, by day)    a hero takes a fleece off with the shearers: a share of the wool money,
                                  regard, experience; a nick of the shears now and then
       the sheep wash (out at the dammed brook, by day, once a stay)  the whole hamlet washes the flock in the brook pool, a
                                  hero in the water: regard, spirits, the Company a little closer; a soaking; a legend
     Withy Holme, the basket-makers' island in the fen west of Fenwick (SF4):
       cutting withies (out in the willow holts, by day)  a hero cuts and bundles willow rods with the holme folk: a share
                                  of the rods' price, regard, experience; a slip into the dyke, now and then a cut hand
       the basket house (the basket house, evenings)  a hero sits weaving with the basket-makers by the lamp: a coin, spirits,
                                  regard; now and then the tale of the weeping willow
   Every reward is small and capped: never renown, never more than a breath of experience; wounds of an hour or two. Draws
   only from the stream the life engine passes in, or seeded hashes, so a stay replays exactly. State lives in g.realm.pu
   and the stay's own record (L.pu*), made as it is needed (old saves load as they were). */
import { hashSeed } from './rng.js';
import { findCurioId } from './curios.js';
import { legendsOf } from './legends.js';
import { isFront } from './classes.js';
import { DAY } from './realm.js';      // (a market day by the realm's own day, read only in a building's line)

export const HAMLET_TUNE = {stone: {slip: .1, mark: .12}, bounds: {walker: .3, wand: .15}, vigil: {night: .55, carrier: .5, bell: .18, lamp: .12}, ford: {wet: .22, wheel: .08, penny: .12},
  pan: {scald: .1, cake: .12}, salt: {wife: .3, box: .15}, market: {day: .55, pick: .1, badge: .12}, punt: {duck: .18, kick: .06, drover: .2, whistle: .1},
  shear: {nick: .1, fleece: .12}, wash: {shepherd: .25, crook: .15}, withy: {dyke: .15, cut: .06, bundle: .12}, basket: {willow: .2, creel: .12}};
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

/* ------------------------------------------------------------------ the salt pans (sc-salt-pans) */
function saltPans(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.pan, done = [], h = g.heroes[name], careful = has(h, 'cautious') || has(h, 'vigilant'); (L.puPan || (L.puPan = {}))[name] = Math.floor(H/24);
  if (r() < (careful ? T.scald*.5 : T.scald)) return {fx: {wound: 1, mood: -.02, regard: 1}, luck: -1, done, text: 'A pan boils over in the boiling house at {place} and the brine catches {hero} across the wrist; the boilers rub goose grease on it and say everyone gets one.'};
  if (r() < T.cake) keep(g, 'pz_saltcake', place, name, `Given to ${name} by the salt-boilers of ${X.P.name}`, done);
  return {fx: {gold: .5, regard: 2, xp: .003, mood: .04}, luck: 1, done, text: r.pick([
    '{hero} spends the day in the boiling house at {place}, raking the crust off the lead pans as the brine boils down and shovelling the wet salt into the drying baskets.',
    'The boilers of {place} set {hero} to feeding the fire under the pans with driftwood and peat; by evening the cakes of white salt are stacked to the rafters, and {hero} smells of the sea.',
    '{hero} carries salt baskets from the boiling house at {place} to the carriers\' cart for the port, and earns a share of the salt money and a bowl of the boilers\' fish stew.'])};
}

/* ------------------------------------------------------------------ the first salt (sc-first-salt) */
function firstSalt(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.salt, R = PU(g), done = []; R.saltStay = L.since;
  if (r() < T.wife) hearOwn(g, X, 'sc-saltwife', done);
  if (r() < T.box) keep(g, 'pz_saltbox', place, name, `Given to ${name} by the boilers of ${X.P.name} after the first salt was blessed`, done);
  return {fx: {regard: 3, mood: .05}, luck: 1, done, text: r.pick([
    '{hero} carries the week\'s first salt from the boiling house at {place} in its little oak box, the whole hamlet behind, along the strand to the shrine to be blessed.',
    'At the shrine of the strand above {place} the old boiler sprinkles the first salt on the threshold and on {hero}\'s boots, for the road; the gulls come down for the crumbs of the blessing bread.',
    '{hero} holds the first salt of {place} while the boilers\' children sing it into the shrine; afterwards a pinch of it goes into every pot in the hamlet.'])};
}

/* ------------------------------------------------------------------ the cross market (hc-cross-market) */
/* market day at Hythe Cross: seeded per day */
export const marketDay = (g, d) => hashSeed('hythemarket', g.realm.seed, d) % 1000 < HAMLET_TUNE.market.day*1000;
function crossMarket(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.market, done = []; (L.puMarket || (L.puMarket = {}))[name] = Math.floor(H/24);
  if (r() < T.pick) return {fx: {mood: -.02, regard: 1}, luck: -1, done, text: 'In the crowd round the cross house at {place} somebody lightens {hero}\'s purse of a coin or two; the drovers swear it was a Gullhaven man.'};
  if (r() < T.badge) keep(g, 'pz_crossbadge', place, name, `Given to ${name} by the stallholders of ${X.P.name}`, done);
  return {fx: {gold: .4, regard: 2, mood: .04}, luck: 1, done, text: r.pick([
    '{hero} stands on the steps of the cross house at {place} and cries the drovers\' beasts for sale, and gets better prices for them than they would have got themselves.',
    'It is market day at {place}: {hero} helps a widow sell her cheeses under the cross house\'s roof and is paid in cheese, and a coin, and a great deal of news.',
    'The drovers come in off the mere to the cross at {place}, and {hero} settles a quarrel over a heifer\'s age before it comes to blows, to cheers from the cross house.'])};
}

/* ------------------------------------------------------------------ the mere punt (hc-mere-punt) */
function merePunt(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.punt, done = [], h = g.heroes[name], strong = has(h, 'strong') || isFront(h.cls); (L.puPunt || (L.puPunt = {}))[name] = Math.floor(H/24);
  if (r() < (strong ? T.kick*.5 : T.kick)) return {fx: {wound: 1, mood: -.02, regard: 1}, luck: -1, done, text: 'A ram on the punt at {place} takes against {hero} halfway over the mere and kicks out; {hero} keeps the pole and the sheep, but limps off at the landing.'};
  if (r() < T.duck) return {fx: {gold: .3, regard: 2, mood: -.01}, luck: 0, done, text: '{hero} leans too hard on the pole in the soft bottom of the mere at {place} and goes in after it. The drovers fish {hero} out, laughing, and the punt drifts in by itself.'};
  if (r() < T.drover) hearOwn(g, X, 'hc-drover', done);
  if (r() < T.whistle) keep(g, 'pz_ferrywhistle', place, name, `Given to ${name} by the punt-men of ${X.P.name}`, done);
  return {fx: {gold: .5, regard: 2, xp: .003, mood: .03 + (strong ? .02 : 0)}, luck: 1, done, text: r.pick([
    '{hero} spends the day poling the drovers\' punt across the mere from the landing at {place}, a score of sheep at a time, and learns to keep the pole out of the weed.',
    'The mere at {place} is flat as a plate; {hero} takes a drover, his dog and his flock over to the far bank and comes back with the fare and a bag of apples.'])};
}

/* ------------------------------------------------------------------ the shearing (we-shearing) */
function shearing(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.shear, done = [], h = g.heroes[name], deft = has(h, 'cautious') || has(h, 'strong'); (L.puShear || (L.puShear = {}))[name] = Math.floor(H/24);
  if (r() < (deft ? T.nick*.6 : T.nick)) return {fx: {wound: 1, mood: -.02, regard: 1}, luck: -1, done, text: 'The ewe {hero} is shearing in the barn at {place} kicks at the wrong moment and the shears nick {hero}\'s thumb instead; the shepherds tar it as they tar the sheep.'};
  if (r() < T.fleece) keep(g, 'pz_fleece', place, name, `Given to ${name} by the shearers of ${X.P.name}`, done);
  return {fx: {gold: .5, regard: 2, xp: .003, mood: .04}, luck: 1, done, text: r.pick([
    '{hero} spends the day on the boards of the shearing barn at {place}, rolling fleeces for the shearers and tying them for the wool cart, greasy to the elbows.',
    'The shearers of {place} let {hero} take a fleece off a patient old ewe in one piece, slowly, with the whole barn calling advice; it is rolled and kept as {hero}\'s own.',
    '{hero} catches and drags the sheep to the shearers at {place} all morning, and in the afternoon is trusted with the shears; the wool money is shared at the end of the day.'])};
}

/* ------------------------------------------------------------------ the sheep wash (we-sheep-wash) */
function sheepWash(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.wash, R = PU(g), done = []; R.washStay = L.since;
  if (r() < T.shepherd) hearOwn(g, X, 'we-shepherd', done);
  if (r() < T.crook) keep(g, 'pz_crook', place, name, `Given to ${name} by the shepherds of ${X.P.name} after the wash`, done);
  return {fx: {regard: 3, mood: .05, bondAll: .01}, luck: 1, done, text: r.pick([
    '{hero} stands waist-deep in the dammed brook below {place} while the whole hamlet throws the flock in one by one, and ducks each sheep under as it swims past.',
    'The sheep wash at {place} is half work and half a feast: {hero} hauls ewes through the brook pool all morning and eats with the shepherds on the bank all afternoon.',
    '{hero} holds the hurdle gate at the brook pool below {place} as the flock comes through; a tup knocks {hero} into the water, and the shepherds\' cheers carry to the Grey.'])};
}

/* ------------------------------------------------------------------ cutting withies (wh-withy-cut) */
function withyCut(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.withy, done = []; (L.puWithy || (L.puWithy = {}))[name] = Math.floor(H/24);
  if (r() < T.cut) return {fx: {wound: 1, mood: -.02, regard: 1}, luck: -1, done, text: 'The billhook turns on a knot in the willow holt at {place} and opens {hero}\'s palm; the basket-makers bind it with a cobweb and a strip of bark.'};
  if (r() < T.dyke) return {fx: {gold: .3, regard: 2, mood: -.01}, luck: 0, done, text: '{hero} steps back for a better swing in the willow holt at {place} and goes straight into the dyke behind; the holme folk say it is how they know a newcomer.'};
  if (r() < T.bundle) keep(g, 'pz_withybundle', place, name, `Given to ${name} by the withy-cutters of ${X.P.name}`, done);
  return {fx: {gold: .5, regard: 2, xp: .003, mood: .03}, luck: 1, done, text: r.pick([
    '{hero} spends the day in the willow holts round {place}, cutting the year\'s rods at the stool and binding them in bundles for the boats.',
    'The withy-cutters of {place} put {hero} to stripping the bark off a heap of rods with the iron brake; by dusk the yard is white with peeled willow drying in the wind.'])};
}

/* ------------------------------------------------------------------ the basket house (wh-basket-house) */
function basketHouse(g, L, name, place, H, r, X){
  const T = HAMLET_TUNE.basket, done = []; (L.puBasket || (L.puBasket = {}))[name] = Math.floor(H/24);
  if (r() < T.willow) hearOwn(g, X, 'wh-willow', done);
  if (r() < T.creel) keep(g, 'pz_creel', place, name, `Given to ${name} by the basket-makers of ${X.P.name}`, done);
  return {fx: {gold: .2, regard: 1, mood: .06}, luck: 1, done, text: r.pick([
    '{hero} sits on the floor of the basket house at {place} with the makers, the wet rods across the knees, and by lamplight turns out a lopsided creel they kindly call a good first one.',
    'In the basket house at {place} the old makers weave without looking, talking all the while; {hero} holds the stakes and listens to the fen\'s gossip until the lamp burns low.',
    '{hero} sorts rods by length for the basket-makers of {place} while they weave eel hives for Fenwick, and is paid with a coin and a song about the holme.'])};
}

/* ------------------------------------------------------------------ the life engine's hooks (sim/pursuits.js) */
export const HAMLETS_DONE = {dressstone: dressStone, bounds: beatBounds, bridgevigil: bridgeVigil, kellford: kellFord,
  saltpan: saltPans, firstsalt: firstSalt, crossmarket: crossMarket, merepunt: merePunt, shearing, sheepwash: sheepWash, withycut: withyCut, basketweave: basketHouse};
export const HAMLET_PLACES = ['stoneacre', 'kellbridge', 'saltcote', 'hythecross', 'westmarch', 'withyholme'];
export function hamletsCtx(g, L, name, place, H){
  if (!HAMLET_PLACES.includes(place)) return {};
  const R = g.realm.pu || {}, day = Math.floor(H/24), nt = night(H), pu = L.pu || {}, since = L.since, out = {};
  const other = id => Object.entries(L.acts || {}).some(([n, a]) => n !== name && a && a.id === id && a.until > H);
  if (place === 'stoneacre'){ out.stoneOk = !(L.puStone && L.puStone[name] === day); out.boundsOk = R.boundsStay !== since && !other('bounds'); }
  else if (place === 'kellbridge'){ out.vigilOk = lateNight(g, nt) && !pu['vigil:' + nt] && !other('bridgevigil'); out.fordOk = !(L.puFord && L.puFord[name] === day); }
  else if (place === 'saltcote'){ out.panOk = !(L.puPan && L.puPan[name] === day); out.saltOk = R.saltStay !== since && !other('firstsalt'); }
  else if (place === 'hythecross'){ out.marketOk = marketDay(g, day) && !(L.puMarket && L.puMarket[name] === day); out.puntOk = !(L.puPunt && L.puPunt[name] === day); }
  else if (place === 'westmarch'){ out.shearOk = !(L.puShear && L.puShear[name] === day); out.washOk = R.washStay !== since && !other('sheepwash'); }
  else if (place === 'withyholme'){ out.withyOk = !(L.puWithy && L.puWithy[name] === day); out.basketOk = !(L.puBasket && L.puBasket[name] === day); }
  return out;
}
/* what the buildings' sheets say (view/lifesheet.js through sim/pursuits1.js placesLines) */
export function hamletLines(g, P, svc){ const out = [];
  if (svc === 'masonyard'){ out.push({text: 'By day a hero may dress stone with the masons for Highmoor\'s walls.', col: 'faint', tip: 'sig:sa-mason-yard'});
    out.push({text: 'Once a stay the hamlet beats its bounds from here, and a hero walks at the front.', col: 'faint', tip: 'sig:sa-bounds'}); }
  if (svc === 'bridgechapel'){ out.push({text: 'On nights the carriers are late, a hero keeps the lamp in the chapel on the bridge.', col: 'faint', tip: 'sig:kb-bridge-lamp'});
    out.push({text: 'By day a hero may help the big wagons through the ford below the bridge.', col: 'faint', tip: 'sig:kb-carriers-ford'}); }
  if (svc === 'boilinghouse'){ out.push({text: 'By day a hero may rake and dry salt with the boilers over the pans.', col: 'faint', tip: 'sig:sc-salt-pans'});
    out.push({text: 'Once a stay, of a morning, the week\'s first salt is carried from here to the shrine to be blessed.', col: 'faint', tip: 'sig:sc-first-salt'}); }
  if (svc === 'crosshouse'){ out.push({text: marketDay(g, Math.floor((g.clock || 0)/DAY)) ? 'It is market day: the drovers\' beasts are cried at the cross.' : 'On market days a hero may cry the drovers\' wares at the cross.', col: 'faint', tip: 'sig:hc-cross-market'});
    out.push({text: 'By day a hero may pole the drovers\' punt across the mere from the landing.', col: 'faint', tip: 'sig:hc-mere-punt'}); }
  if (svc === 'shearbarn'){ out.push({text: 'By day a hero may work the flock with the shearers on the barn\'s boards.', col: 'faint', tip: 'sig:we-shearing'});
    out.push({text: 'Once a stay the hamlet washes its flock in the dammed brook, and a hero goes in the water.', col: 'faint', tip: 'sig:we-sheep-wash'}); }
  if (svc === 'baskethouse'){ out.push({text: 'By day a hero may cut and bundle willow rods in the holts round the holme.', col: 'faint', tip: 'sig:wh-withy-cut'});
    out.push({text: 'Of an afternoon or evening a hero may sit weaving with the basket-makers by the lamp.', col: 'faint', tip: 'sig:wh-basket-house'}); }
  return out; }
