/* The Events and Quest Engine, step 1 and 2 (round 2, signed off 28 Oct: "make everything more robust and detailed").
   One library for everything that happens outside dungeons, and one director that paces it.

   The library (EVENTS): every event says where it can happen (on the road, in the street, as a town's event of the
   day), when (day or night, the weather), in what country (terrain, region, the kind of place and what it has), who
   it needs (a class, a trait, the guild's rank, the Cult's threat, a rival guild), how often it is chosen (w), how
   long before it may come again (cool, in days), and what it does: one outcome, weighted outcomes, or a test of a
   hero's knack decided by the dice and told in plain words (SPOTTED IT, LUCKY, or not). Outcomes carry a line of
   story and effects (fx) on the party, the guild, the place, a noble house, a rival, the Cult, the road ahead.

   The director: an event is likelier after a quiet stretch (tension), the realm has busy days and quiet days (a
   phase that turns every few days), nothing repeats before its cool-down and an event seen lately is less likely
   again, each region leans to its own events, and the dangers grow with the guild's rank.

   Entry points: roadEvents(g, dest, leg) when the Company sets out (fired along the way by fireRoad), streetEvent(...)
   each hour the Company is in a place, townEvent(...) once a day for each known place. Seeded and deterministic. */
import { companyKeeps, KEEP_POWERS } from './keepsakes.js';      // the epics' keepsakes (R8 G24)
import { markDeed } from './deeds.js';
import { like, isHealer } from './classes.js';
import { touchRival, ambushFor, ambushAfter, ambushParty, AMBUSH, stolenK } from './rivals.js';
import { houseOf } from './houses.js';
import { openBy } from './changes.js';      // something on the road or a rumour opens a transient dungeon (iq-m5-054)
import { rng, hashSeed } from './rng.js';
import { caravanFor, caravanDone, fireFor, fireDone } from './together.js';      // a caravan escorted together (iq-m5-291)
import { dayNo, weatherAt, rankIndex, siteById, HOUR, DAY, NODES, along } from './realm.js';
const ptOf = P => !P ? null : P.x != null ? [P.x, P.y] : NODES[P.node] || null;
import { placeById, REGIONS, regionsAt, COAST } from './world.js';
import { roadMult, shiftThreat } from './cult.js';
import { HOUSES, addRep, fixHouses, repTier } from './houses.js';
import { offerMaster } from './forge.js';
import { gainBook, rareFor } from './skills.js';
import { resolveScene, sceneSteps } from './run.js';
import { sceneSpec, TEXT_ONLY } from './scene.js';
import { placePast, noteHeard } from './placetalk.js';      // people talking at the places (461)
import { stagesFor, sameEnd, CAUSE, STAGE, trodden } from './staging.js';      // how a road fight begins, moves and ends
import { arcRoad, arcRoadDone } from './arcs.js';
import { traitsOf } from './people.js';
import { noteHappen } from './happen.js';
import { onRiver, feastsAhead, addRegard, saintOf } from './places.js';
import { move, spend } from './ledger.js';
import { robPack } from './pack.js';
import { piecesStolen, ambushWonBack, holdersIn } from './theft.js';      // stolen pieces won back (413)
import { the } from './words.js';
import { legAt } from './travel.js';      // how the Company travels where each event falls (iq-m5-196)
import { ferriesOn, sceneFerry, washAt, washesOn, washKey, noteWash, sawMended, sawMending } from './roadcross.js';      // the road's crossings (iq-m5-216)
import { roadSafe, ROAD_TUNE } from './roads.js';
import { roadDangerK } from './puhooks.js';
import { colourRoadK } from './colours.js';      /* bandits and rivals read the guild's colours (L1A, iq-m5-345) */
import { folkOn, noteFolk, metAgain } from './roadfolk.js';      /* people met again on the road */
import { mayStop } from './sights.js';
import { roadTaleDanger } from './roadtales.js';      // true bandits on the way (iq-m5-265)      // the guild's waystations (Treasury II, W4)
import { gapFor } from './narrows.js';
import { wingOn } from './wings.js';      // the observatory's forecasts (Treasury II, H1)
import { titleOn } from './houses.js';      // the Warden of the Ashcombe Roads (Treasury II, P1)

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* ---------------------------------------------------------------- the library */
export const EVENTS = [];
const ev = o => { EVENTS.push(Object.assign({w: 1, cool: 2, tod: 'any'}, o)); };
const CULT = g => (g.realm.cult && g.realm.cult.threat) || 0;
const RIV = (g, f) => ((g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive && (!f || f(q)));
const has = (c, s) => c.P && c.P.services && c.P.services.includes(s);
const inParty = (c, cls) => c.party.some(n => like((c.g.heroes[n] || {}).cls, [cls]) > 0);      // (a paladin counts as a cleric here, a rogue as a ranger: sim/classes.js KIN)

// ---- on the road (the eight that were there before, and thirty-four more)
ev({id: 'ambush', at: 'road', w: 12, cool: 1, danger: true, say: 'Bandits! Swords out!',
  out: c => ({text: c.cultOut ? 'Cultists ambush the Company on the road to {dest}. They are driven off, but not cleanly.' : 'Bandits jump the Company on the road to {dest}. They are seen off, but not cleanly.', fx: {hp: .85, mood: -.05}})});
ev({id: 'shrine', at: 'road', w: 14, cool: 2, say: 'A shrine. Let us pray a moment.', out: {text: 'A wayside shrine on the road to {dest}. The Company stops to pray; spirits lift.', fx: {mood: .1}}});
ev({id: 'pedlar', at: 'road', w: 14, cool: 2, say: 'Fresh draughts, cheap. Sold.', test: {who: ['ranger', 'cleric'], trait: ['greedy', 'cheerful'], dc: 11, kind: 'luck'},
  ok: {text: 'HAGGLED HIM DOWN! A pedlar on the road sells the Company fresh draughts, and {hero} talks him into throwing in a third for nothing.', fx: {buyPot: 2, pot: 1}},
  bad: {text: 'A pedlar on the road sells the Company fresh draughts at his own price.', fx: {buyPot: 2}}});
ev({id: 'lost', at: 'road', w: 8, cool: 3, say: 'This way, friend. The road is safe.', out: {text: 'The Company walks a lost traveller back to the road. Word gets around.', fx: {renown: 1}}});
ev({id: 'bridge', at: 'road', w: 7, cool: 3, say: 'Bridge is out. Long way round.', out: {text: 'A bridge is washed out. The Company takes the long way round.', fx: {detour: 1.5}}});
// the washed-out bridge mended (iq-m5-216, the crossings' proposals of iq-m5-146): never chosen by the dice; met where a
// bridge the Company found washed out lies on its road again (sim/roadcross.js washesOn, placeCrossings below): still
// down with the carpenters at work on it for about a week, then standing again in new timber, crossed once to see it
ev({id: 'bridgemend', at: 'road', w: 0, cool: 0, need: () => false, say: 'Still out. They are at it, though.', out: {text: 'The bridge near {near} is still down on the way to {dest}; carpenters are at work on it. The Company takes the long way round again.', fx: {detour: 1.5}}});
ev({id: 'newbridge', at: 'road', w: 0, cool: 0, need: () => false, say: 'New timber. They did a fine job.', out: {text: 'The bridge near {near} stands again on the way to {dest}, new timber on the old stones. The Company walks straight over it.', fx: {mood: .02}}});
ev({id: 'rivals', at: 'road', w: 10, cool: 2, need: c => RIV(c.g).length > 0, say: 'Another guild. Keep walking.', out: {text: "Another guild's party passes, heading the other way. Nods are exchanged.", fx: {}}});
ev({id: 'master', at: 'road', w: 3, cool: 6, need: c => (c.g.rooms || {}).forge && !(c.g.forge || {}).offer && ((c.g.forge || {}).masters || []).length < 4, say: 'A craftsman, travelling alone?',
  out: {text: 'The Company shares a fire on the road to {dest} with a travelling craftsman.', fx: {master: 1}}});
ev({id: 'book', at: 'road', w: 2, cool: 10, say: 'A skill book! Thank you, old one.', out: {text: 'An old hermit on the road to {dest} presses a worn book into the Company\'s hands.', fx: {book: 1}}});
ev({id: 'shelter', at: 'road', w: 9, cool: 2, wx: ['storm', 'downpour', 'rain'], say: 'In here, quick, out of this.',
  out: {text: 'Rain drives the Company into a farmer\'s barn on the road to {dest}. His family share their bread and their gossip.', fx: {detour: 1, mood: .04, rumour: 1}}});
ev({id: 'mud', at: 'road', w: 8, cool: 2, wx: ['rain', 'downpour', 'drizzle'], say: 'Put your back into it!',
  test: {who: ['knight'], trait: ['strong'], dc: 10, kind: 'luck'},
  ok: {text: 'A carter\'s wagon sits to its axles in mud on the road to {dest}. {hero} sets a shoulder to it and it comes free with a sucking groan; the carter will tell the story for years.', fx: {renown: 1, mood: .03}},
  bad: {text: 'A carter\'s wagon sits to its axles in mud. {hero} strains at it until both are coated, and in the end they unload it sack by sack.', fx: {detour: .6, mood: -.03}}});
ev({id: 'wolves', at: 'road', w: 7, cool: 3, danger: true, terrain: ['peaks', 'farm'], region: ['frostspine', 'vellmarch'], tod: 'night', say: 'Eyes in the trees. Stay close.',
  test: {who: ['ranger'], trait: ['vigilant'], dc: 11, kind: 'spot'},
  ok: {text: 'SPOTTED IT! {hero} sees the wolves circling before they close and sends two arrows into the dark. The pack melts away.', fx: {mood: .04}},
  bad: {text: 'A wolf pack shadows the Company through the night and darts in where the fire is thin. Bites, torn cloaks, little sleep.', fx: {hp: .9, mood: -.04}}});
ev({id: 'wisps', at: 'road', w: 7, cool: 3, terrain: ['marsh'], region: ['gloamfen'], tod: 'night', say: 'Lights, out on the water...',
  test: {who: ['mage', 'cleric'], trait: ['bookish', 'cautious'], dc: 11, kind: 'spot'},
  ok: {text: 'SPOTTED IT! Pale lights bob over the fen. {hero} knows them for marsh-fire and keeps the Company on the causeway.', fx: {mood: .02}},
  bad: {text: 'Pale lights bob over the fen and the Company follows them off the causeway. Dawn finds them thigh-deep and miles out of the way.', fx: {detour: 1.5, mood: -.05}}});
ev({id: 'ashsquall', at: 'road', w: 7, cool: 2, terrain: ['ash'], region: ['cinder'], say: 'Cover your faces!', out: {text: 'An ash squall rolls down off the Cinder Reach. The Company walks blind with cloths over their mouths.', fx: {detour: .5, mood: -.02}}});
ev({id: 'rockfall', at: 'road', w: 6, cool: 3, danger: true, terrain: ['peaks'], region: ['frostspine'], say: 'Back! The slope!',
  test: {who: ['ranger'], trait: ['vigilant'], dc: 12, kind: 'spot'},
  ok: {text: 'SPOTTED IT! {hero} hears the scree shift above the pass and pulls the Company back as the slope comes down where they would have been.', fx: {mood: .03}},
  bad: {text: 'Rocks come down the pass ahead of the Company. Nobody is crushed, but the road is buried and they climb round it.', fx: {detour: 2, hp: .95}}});
/* the toll chain (the user, 31 Oct: "tolls that can turn into fights or real bargaining"): the Company's best talker
   bargains, the dice and the guild's standing with the lordling's house deciding it (told in plain words: TALKED THEM
   DOWN, A BARGAIN, A DEAL, NO DEAL); with no deal, it may come to blows under any Charter (round 8, the user: "a toll can
   turn into a fight under any Charter"): likeliest when Bold (the Company cuts the chain), less when Steady (it will not
   pay in full, and the toll men draw first), least when Careful (it pays, and the toll men want the whole purse); a
   fight is a real one on the road, and the lordling's house hears of it (TOLL_FIGHT the odds; else they pay) */
export const TOLL_FIGHT = {Bold: {p: .95, branch: 'fight'}, Steady: {p: .5, branch: 'refused'}, Careful: {p: .25, branch: 'greed'}};   // round 9 (31 Oct): more often
/* no deal and no fight (iq-m5-136, the user's point 12, 7 Nov: "if the Company won't pay a toll, it should realistically
   turn back or go round"): the share of the rest in which the Company will not pay a lordling for a king's road and goes
   round by another way (sim/trip.js tollRound: a real detour on the map, with the hours it takes), by the Charter; it
   always goes round when the purse is thin. Else it pays in full. The fight's odds above are untouched */
export const TOLL_ROUND = {Bold: 1, Steady: .6, Careful: .35, thin: 60};
ev({id: 'toll', at: 'road', w: 6, cool: 3, region: ['heartland', 'vellmarch'], say: 'A toll? On this road?', fight: true,
  pick: (c, r) => { const hero = bestFor(c, {who: ['knight', 'cleric'], trait: ['cheerful', 'brave', 'loyal']}, r), h = c.g.heroes[hero] || {}, tr = traitsOf(h);
    const hk = r.pick(Object.keys(HOUSES)), rep = (fixHouses(c.g).rep || {})[hk] || 0; c.houseKey0 = hk;
    const roll = r.int(1, 20), bonus = (like(h.cls, ['knight', 'cleric']) ? 2 : 0) + (tr.some(t => ['cheerful', 'brave', 'loyal'].includes(t)) ? 3 : 0) + Math.min(3, Math.floor((h.lv || 1)/25)) + repTier(rep) + Math.min(2, Math.floor(rankIndex(c.g.realm.rank)/2));
    const tot = roll === 20 ? 99 : roll === 1 ? 0 : roll + bonus, TF = TOLL_FIGHT[(c.g.charter || {}).temperament] || TOLL_FIGHT.Steady;
    const b = tot >= 18 ? 'free' : tot >= 14 ? 'bargain' : tot >= 11 && rep >= 100 ? 'deal' : r() < TF.p ? TF.branch : (c.g.gold || 0) < TOLL_ROUND.thin || r() < (TOLL_ROUND[(c.g.charter || {}).temperament] ?? TOLL_ROUND.Steady) ? 'round' : 'pay';
    return Object.assign({hero, branch: b}, TOLL[b]); }});
export const TOLL = {
  free: {text: 'TALKED THEM DOWN! A lordling\'s men have chained the road to {dest} for a toll. {hero} names the guild and the lordling\'s own debts to it, and the chain comes down for nothing.', fx: {mood: .04, renown: 1}, luck: 1},
  bargain: {text: 'A BARGAIN! A lordling\'s men have chained the road to {dest}. {hero} haggles the toll down to half, and the Company walks on grumbling but richer than it might be.', fx: {gold: -.25, mood: .01}, luck: 1},
  deal: {text: 'A DEAL! The lordling at the toll chain on the road to {dest} knows {house}\'s regard for the guild. He waives the toll if the Company carries his sealed writ on, and pays for the trouble.', fx: {gold: .4, rep: 5}, luck: 1},
  pay: {text: 'NO DEAL. A lordling\'s men have chained the road to {dest} and will not bargain. The Company pays in full rather than spill blood over coin.', fx: {gold: -.5, mood: -.02}, luck: -1},
  round: {text: 'NO DEAL. A lordling\'s men have chained the road to {dest} and will not bargain, and {hero} will not pay a lordling for a king\'s road. The Company turns back and goes round by another way.', fx: {mood: -.01}, luck: 0},
  fight: {text: 'NO DEAL, AND NO TOLL. The lordling\'s men at the chain on the road to {dest} will not bargain, and the Charter is Bold: {hero} cuts the chain and the toll men draw steel.', fx: {}, luck: 0, fightWon: {text: ' The toll men are beaten and run; the chain stays down. {house} will hear the guild broke its lord\'s toll.', fx: {renown: 2, mood: .04, rep: -6}}},
  refused: {text: 'NO DEAL, AND BLOWS. The lordling\'s men at the chain on the road to {dest} will not bargain, and {hero} will not pay the full toll. The toll men draw first.', fx: {}, luck: 0, fightWon: {text: ' The toll men are beaten and run, and the Company walks on without paying. {house} hears its lord\'s men started it.', fx: {renown: 1, mood: .03, rep: -2}}},
  greed: {text: 'NO DEAL, AND WORSE. The lordling\'s men at the chain on the road to {dest} will not bargain, so the Company pays in full, and then the toll men want the whole purse and draw steel.', fx: {gold: -.5}, luck: 0, fightWon: {text: ' The toll men are beaten and run, and {hero} takes the toll back from the chain post. {house} hears its lord\'s men robbed travellers.', fx: {gold: .5, renown: 1, mood: .02}}}};
/* ---- on the water (iq-m5-256, the user's ask of 11 Nov: "the best recommendation" for events on water journeys). Since
   iq-m5-196 nothing on the road befalls a riverboat or a ship; these are the water's own, rarer than the road's (about
   half its rate an hour, WATER), each with its end, weighted by the weather and the region, under the director's
   cool-downs: on a riverboat's deck (on: river), on a ship's (sea), or on the quay as the Company boards (landing).
   Played as scenes on a deck or a quay (sim/deckmap.js); nobody is lost and nothing goes overboard for good. */
export const WATER = {perHour: .05, board: 1.5, cap: .6};
const wxK = T => c => T[c.wx] ?? T.else ?? 1;
ev({id: 'pirates', at: 'water', on: ['river'], w: 6, cool: 4, danger: true, fight: true, region: ['gloamfen', 'heartland'], say: 'Boats in the reeds! Steel out!', wFn: c => c.night ? 1.6 : 1,
  out: [[3, {text: 'River pirates pull out of the reeds and come over the riverboat\'s side on the way to {dest}.', fx: {}, fightWon: {text: ' The Company throws them back into their boats; the master of the riverboat stands them all a drink and waives the fare.', fx: {gold: .6, renown: 1, mood: .03}}}],
        [1, {text: 'Wreckers\' boats come alongside the riverboat on the way to {dest}, see the guild\'s steel on the deck and think better of it.', fx: {mood: .02}, luck: 1}]]});
ev({id: 'overboard', at: 'water', on: ['river', 'sea'], w: 6, cool: 4, say: 'Man overboard!', wFn: wxK({storm: 2, rain: 1.4}),
  test: {who: ['ranger', 'knight'], trait: ['brave', 'strong'], dc: 11, kind: 'luck'},
  ok: {text: 'QUICK HANDS! A deckhand goes over the side on the way to {dest}. {hero} has a line round him before the current takes him, and he is hauled out coughing.', fx: {renown: 1, mood: .04}},
  bad: {text: 'A deckhand goes over the side on the way to {dest}. {hero} goes in after him and the boat comes about; both are hauled out half drowned, and the Company dries out by the stove.', fx: {mood: -.03, detour: .4}}});
ev({id: 'fogbank', at: 'water', on: ['river'], w: 6, cool: 3, say: 'I cannot see the bank.', wFn: wxK({fog: 5, rain: 1, cloud: .5, else: .15}),
  test: {who: ['ranger', 'mage'], trait: ['vigilant', 'cautious'], dc: 12, kind: 'spot'},
  ok: {text: 'SPOTTED IT! Fog lies thick on the river on the way to {dest}. {hero} reads the water by the sound of it and the riverboat creeps on between the banks.', fx: {detour: .4, mood: .02}},
  bad: {text: 'Fog lies thick on the river on the way to {dest}. The master ties up to a willow and the riverboat waits until it lifts.', fx: {detour: 1.2, mood: -.02}}});
ev({id: 'passenger', at: 'water', on: ['river', 'sea'], w: 8, cool: 3, say: 'Long way to go yet. Sit, tell us yours.',
  out: [[2, {text: 'A fellow passenger on the way to {dest} tells the Company a tale of the country ahead, and it is worth the hearing.', fx: {mood: .05, rumour: 1}}],
        [1, {text: 'A travelling apothecary shares the deck on the way to {dest} and trades the Company two draughts for news of the road.', fx: {pot: 2}}]]});
ev({id: 'fishing', at: 'water', on: ['river', 'sea'], w: 7, cool: 3, tod: 'day', say: 'Something is biting!', wFn: wxK({clear: 1.4, cloud: 1.2, storm: .1, rain: .5}),
  test: {who: ['ranger'], trait: ['cheerful', 'curious'], dc: 10, kind: 'luck'},
  ok: {text: 'LUCKY! {hero} borrows a line and fishes over the rail on the way to {dest}, and the cook fries the catch for everyone aboard.', fx: {mood: .06}},
  bad: {text: '{hero} borrows a line and fishes over the rail on the way to {dest} for hours, and catches a boot.', fx: {mood: .02}}});
ev({id: 'squall', at: 'water', on: ['sea'], w: 7, cool: 3, say: 'Squall! Hold on to something!', wFn: wxK({storm: 4, rain: 2, cloud: 1, fog: .3, clear: .25}),
  test: {who: ['ranger', 'knight'], trait: ['vigilant', 'strong'], dc: 11, kind: 'spot'},
  ok: {text: 'SPOTTED IT! {hero} sees the squall darken the sea on the way to {dest} and the Company lashes the gear down before it hits. Wet through, nothing worse.', fx: {mood: -.01}},
  bad: {text: 'A squall hits the ship on the way to {dest} with the Company on deck. Spars swing, a barrel breaks loose, and there are bruises all round.', fx: {hp: .92, mood: -.04}}});
ev({id: 'stowaway', at: 'water', on: ['sea'], w: 5, cool: 5, say: 'There is someone in the hold.',
  out: [[2, {text: 'A runaway boy is found among the cargo on the way to {dest}. The captain wants him thrown in irons; the Company pays his passage instead.', fx: {gold: -.2, renown: 1, mood: .04}}],
        [1, {text: 'A stowaway is found in the hold on the way to {dest} with a purse that is not his. The Company hands him and the purse to the captain, who rewards them.', fx: {gold: .5}}]]});
ev({id: 'seabeast', at: 'water', on: ['sea'], w: 5, cool: 5, say: 'What is that, in the water?', wFn: c => c.night ? .6 : 1,
  out: [[5, {text: 'Something long and dark rolls alongside the ship on the way to {dest}, looks at the Company with one great eye, and sinks away. Nobody talks of much else all day.', fx: {mood: .05}}],
        [1, {text: 'Something comes up out of the sea on the way to {dest} and over the ship\'s rail.', fx: {}, fightWon: {text: ' The Company drives it back over the side; the crew will be telling it in every port.', fx: {renown: 2, mood: .04}}}]]});
/* the quay as the Company boards: a harbour toll or the customs men, bargained as the road's toll chain is (the dice and
   the guild's standing, TOLL_FIGHT by the Charter), but there is no going round by water: no deal and no fight, it pays */
ev({id: 'harbourtoll', at: 'water', on: ['landing'], w: 6, cool: 3, say: 'Customs. What is in the packs?', fight: true,
  pick: (c, r) => { const hero = bestFor(c, {who: ['knight', 'cleric'], trait: ['cheerful', 'brave', 'loyal']}, r), h = c.g.heroes[hero] || {}, tr = traitsOf(h);
    const hk = r.pick(Object.keys(HOUSES)), rep = (fixHouses(c.g).rep || {})[hk] || 0; c.houseKey0 = hk;
    const roll = r.int(1, 20), bonus = (like(h.cls, ['knight', 'cleric']) ? 2 : 0) + (tr.some(t => ['cheerful', 'brave', 'loyal'].includes(t)) ? 3 : 0) + Math.min(3, Math.floor((h.lv || 1)/25)) + repTier(rep) + Math.min(2, Math.floor(rankIndex(c.g.realm.rank)/2));
    const tot = roll === 20 ? 99 : roll === 1 ? 0 : roll + bonus, TF = TOLL_FIGHT[(c.g.charter || {}).temperament] || TOLL_FIGHT.Steady;
    const b = tot >= 18 ? 'free' : tot >= 14 ? 'bargain' : tot >= 11 && rep >= 100 ? 'deal' : r() < TF.p*.6 ? TF.branch : 'pay';      // (fewer blows on a king's quay than on a lordling's road)
    return Object.assign({hero, branch: b}, HARBOUR[b]); }});
const HARBOUR = {
  free: {text: 'TALKED THEM DOWN! The customs men on the quay want a duty on every pack before the Company boards for {dest}. {hero} names the guild and its work for the crown, and they wave them aboard.', fx: {mood: .04, renown: 1}, luck: 1},
  bargain: {text: 'A BARGAIN! The customs men on the quay want a duty on every pack before the Company boards for {dest}. {hero} talks it down to half.', fx: {gold: -.2, mood: .01}, luck: 1},
  deal: {text: 'A DEAL! The harbour master on the quay knows {house}\'s regard for the guild. The duty is waived if the Company carries a sealed letter on to {dest}, and he pays for the trouble.', fx: {gold: .4, rep: 5}, luck: 1},
  pay: {text: 'NO DEAL. The customs men on the quay want a duty on every pack before the Company boards for {dest}, and will not bargain. The Company pays and boards.', fx: {gold: -.4, mood: -.02}, luck: -1},
  fight: {text: 'NO DEAL, AND NO DUTY. The customs men on the quay will not bargain, and the Charter is Bold: {hero} will not pay a bribe dressed as a duty, and the men draw clubs.', fx: {}, luck: 0, fightWon: {text: ' The customs men are knocked flat and the Company boards for {dest} without paying. {house} will hear the guild brawled on the quay.', fx: {renown: 1, mood: .03, rep: -5}}},
  refused: {text: 'NO DEAL, AND BLOWS. The customs men on the quay will not bargain, and {hero} will not pay their full duty. They try to take the packs by force.', fx: {}, luck: 0, fightWon: {text: ' The customs men are beaten off and the Company boards for {dest} unpaid. {house} hears its harbour men started it.', fx: {renown: 1, mood: .02, rep: -2}}},
  greed: {text: 'NO DEAL, AND WORSE. The Company pays the customs men\'s duty in full on the quay, and then they want the whole purse and draw clubs.', fx: {gold: -.4}, luck: 0, fightWon: {text: ' The customs men are beaten off and {hero} takes the duty back from their table. {house} hears its harbour men robbed travellers.', fx: {gold: .4, renown: 1, mood: .02}}}};
ev({id: 'stranded', at: 'water', on: ['landing'], w: 6, cool: 3, say: 'Please, is there room aboard?',
  out: [[2, {text: 'A traveller stranded on the quay asks for passage to {dest} and has no fare. The Company pays it and gains a friend on the way.', fx: {gold: -.15, renown: 1, mood: .04}}],
        [1, {text: 'A rider of {house} stranded on the quay asks for passage to {dest}. The Company makes room for her, and her house will hear of it.', fx: {rep: 5, mood: .02}}]]});
ev({id: 'deserters', at: 'road', w: 5, cool: 4, say: 'Here. Eat something.',
  out: [[2, {text: 'Three half-starved deserters beg bread at the roadside. The Company feeds them and sends them on their way.', fx: {gold: -.2, renown: 1, mood: .03}}],
        [1, {text: 'Three deserters beg bread at the roadside, then try for the packs. They are sent running with bruises.', fx: {mood: -.02}}]]});
ev({id: 'escort', at: 'road', w: 6, cool: 3, say: 'We go your way. Stay close.', fight: true,
  out: [[3, {text: 'A merchant\'s wagons ask to travel under the guild\'s banner as far as the next town, and pay well for it.', fx: {gold: 1, detour: .5}}],
        [1, {text: 'A merchant\'s wagons travel under the guild\'s banner towards {dest}, and halfway there bandits come out of the trees for them.', fx: {detour: .5}, fightWon: {text: ' The Company beats them off without losing a wagon; the merchant doubles his fee.', fx: {gold: 2, renown: 1}}}]]});
ev({id: 'pilgrims', at: 'road', w: 6, cool: 3, say: 'Walk with us a while.', need: c => inParty(c, 'cleric'),
  out: {text: 'A band of pilgrims shares the road to {dest}. {cleric} leads them in the evening prayer, and the guild\'s name goes with them.', fx: {mood: .08, renown: 1}}});
ev({id: 'hurtknight', at: 'road', w: 5, cool: 4, say: 'Easy. Let me see the wound.', need: c => inParty(c, 'cleric'), fight: true,
  out: [[3, {text: 'A knight of {house} lies by the road with a crossbow bolt in him. {cleric} draws it and binds him; his house will hear of it.', fx: {rep: 6}}],
        [1, {text: 'A knight of {house} lies by the road with a crossbow bolt in him, and while {cleric} binds him the men who shot him come back to finish it.', fx: {}, fightWon: {text: ' The Company stands over him and sees them off; {house} owes the guild a knight\'s life.', fx: {rep: 14, renown: 1}}}]]});
ev({id: 'chapel', at: 'road', w: 6, cool: 3, say: 'Someone hid something here.',
  test: {who: ['ranger', 'mage'], trait: ['vigilant', 'curious'], dc: 12, kind: 'spot'},
  ok: {text: 'SPOTTED IT! In a roofless chapel off the road, {hero} finds a loose flag in the floor and a smuggler\'s purse beneath it.', fx: {gold: 1.5}},
  bad: {text: 'The Company searches a roofless chapel off the road and finds only owls.', fx: {}}});
ev({id: 'hanged', at: 'road', w: 5, cool: 5, tod: 'night', terrain: ['farm', 'marsh'], say: 'Something is standing at the crossroads.', need: c => inParty(c, 'cleric'),
  test: {who: ['cleric'], trait: ['pious'], dc: 11, kind: 'luck'},
  ok: {text: 'At the gallows crossroads a hanged man\'s shade stands in the road. {hero} speaks the rite for the dead, and it bows its head and is gone.', fx: {renown: 2, mood: .05}},
  bad: {text: 'At the gallows crossroads a hanged man\'s shade follows the Company until dawn. Nobody sleeps.', fx: {mood: -.08}}});
ev({id: 'highwayman', at: 'road', w: 5, cool: 4, danger: true, say: 'Your best blade, then.',
  test: {who: ['knight'], trait: ['strong', 'proud'], dc: 11, kind: 'luck'},
  ok: {text: 'A masked highwayman challenges the Company\'s best to single combat for their purses. {hero} disarms him on the third pass, and his own purse changes hands.', fx: {gold: 2, renown: 1, mood: .05}},
  bad: {text: 'A masked highwayman challenges the Company\'s best to single combat for their purses. He is very good. He rides off laughing, a purse lighter.', fx: {gold: -1, mood: -.05}}});
ev({id: 'wedding', at: 'road', w: 4, cool: 5, tod: 'day', terrain: ['farm'], say: 'A wedding! We are guests!', out: {text: 'A village wedding spills onto the road and the Company is pulled in to dance. They leave a gift and a good name.', fx: {gold: -.2, mood: .1, detour: .5}}});
ev({id: 'shoe', at: 'road', w: 5, cool: 3, say: 'Lame. We walk the rest.', out: {text: 'A horse throws a shoe on the road to {dest}. The Company walks beside it to the next smithy.', fx: {detour: 1}}});
ev({id: 'ford', at: 'road', w: 6, cool: 3, wx: ['rain', 'downpour', 'storm'], say: 'The ford is in spate.',
  test: {who: ['knight'], trait: ['strong'], dc: 11, kind: 'luck'},
  ok: {text: 'The ford on the road to {dest} runs high and brown. {hero} wades in first with a rope, and the Company crosses on it.', fx: {mood: .02}},
  bad: {text: 'The ford on the road to {dest} runs high; a pack goes under and two draughts with it. They wait for the water to drop.', fx: {detour: 1.5, pot: -1}}});
ev({id: 'bear', at: 'road', w: 5, cool: 4, danger: true, terrain: ['peaks', 'farm'], tod: 'day', say: 'Easy... nobody move.',
  test: {who: ['ranger'], trait: ['calm', 'vigilant'], dc: 11, kind: 'luck'},
  ok: {text: 'A she-bear and her cubs block the path. {hero} talks the Company back step by slow step, and the bear lets them go.', fx: {mood: .03}},
  bad: {text: 'A she-bear and her cubs block the path, and she does not like the look of the Company. Claws, a scramble up the bank, torn mail.', fx: {hp: .9}}});
ev({id: 'waystone', at: 'road', w: 5, cool: 3, need: c => CULT(c.g) >= 30, say: 'Cult marks. Scrub them off.',
  out: {text: 'Cult sigils in ash and blood on a waystone. The Company scrubs it clean and follows the marks a mile to a cold camp.', fx: {cult: -1, rumour: 1}}});
ev({id: 'rivalblock', at: 'road', w: 4, cool: 4, danger: true, need: c => RIV(c.g, q => (q.stand || 0) < -15 || q.style === 'raider').length > 0, say: 'Out of our way.',
  out: [[2, {text: 'Heroes of {rival} stand across the road and make the Company wait while they come through first. Hands on hilts, nothing drawn.', fx: {stand: -4, mood: -.03, detour: .5}}],
        [1, {text: 'Heroes of {rival} block the road; words become shoves, shoves become blows. Both sides walk away bloodied.', fx: {stand: -6, hp: .92}}]]});
ev({id: 'rivalcamp', at: 'road', w: 5, cool: 3, need: c => RIV(c.g, q => (q.stand || 0) > 10 || q.style === 'trader').length > 0, say: 'Room at your fire?',
  out: {text: 'The Company shares a camp with heroes of {rival}; maps are traded, and a rumour with them.', fx: {stand: 3, rumour: 1, mood: .04}}});
ev({id: 'wreck', at: 'road', w: 5, cool: 3, say: 'Leave that cart alone!', out: {text: 'Looters pick over an overturned cart on the road to {dest}. The Company drives them off and the carter pays what he can.', fx: {gold: .5, renown: 1}}});
ev({id: 'players', at: 'road', w: 4, cool: 4, say: 'Players! Let us watch.', out: {text: 'A troupe of travelling players camps by the road and gives the Company the death of King Oswin, with real fire.', fx: {mood: .06}}});
ev({id: 'courier', at: 'road', w: 5, cool: 4, say: 'A letter for the next town? Gladly.', out: {text: 'A courier of {house} with a lame horse asks the Company to carry a sealed letter on. The house is grateful.', fx: {rep: 5, gold: .3}}});
ev({id: 'herbs', at: 'road', w: 6, cool: 3, say: 'Hold. Bloodwort.', need: c => inParty(c, 'cleric') || inParty(c, 'ranger'), out: {text: 'Bloodwort grows thick in a ditch on the road to {dest}. The Company brews it into draughts at the next fire.', fx: {pot: 1}}});
ev({id: 'battlefield', at: 'road', w: 4, cool: 5, say: 'Old bones. Old war.', out: {text: 'The road crosses an old battlefield; rusted arms and bones in the bracken. The Company is quiet for a while.', fx: {gold: .4, mood: -.02}}});
ev({id: 'defiled', at: 'road', w: 5, cool: 4, need: c => CULT(c.g) >= 40 && inParty(c, 'cleric'), say: 'This shrine was defiled.',
  out: {text: 'A wayside shrine smashed and smeared with ash by the Cult. {cleric} rededicates it while the others stand guard.', fx: {cult: -2, mood: .05}}});
ev({id: 'fog', at: 'road', w: 7, cool: 2, wx: ['fog', 'mist'], say: 'Stay on the road. Stay together.',
  test: {who: ['ranger'], trait: ['vigilant'], dc: 10, kind: 'spot'},
  ok: {text: 'SPOTTED IT! Fog closes the road to {dest}; {hero} reads the ruts and keeps the Company on it.', fx: {}},
  bad: {text: 'Fog closes the road and the Company walks an hour down a drovers\' track before anyone notices.', fx: {detour: 1}}});
ev({id: 'frost', at: 'road', w: 6, cool: 3, terrain: ['peaks'], region: ['frostspine'], wx: ['snow', 'frost', 'clear'], say: 'My fingers... I cannot feel them.',
  out: c => inParty(c, 'cleric') ? {text: 'A killing frost on the high road. {cleric} keeps the Company\'s blood moving with prayers and hot stones.', fx: {mood: -.02}} : {text: 'A killing frost on the high road. Frostbitten fingers and a long cold march.', fx: {hp: .92, mood: -.03}}});
ev({id: 'hunter', at: 'road', w: 6, cool: 2, terrain: ['farm', 'peaks'], say: 'Venison! Bless you.', out: {text: 'A hunter on the road to {dest} shares a haunch of venison over the Company\'s fire.', fx: {mood: .05}}});
ev({id: 'seer', at: 'road', w: 4, cool: 5, say: 'Tell us, then, mother.', out: [[1, {text: 'A blind old woman by the road reads the Company\'s palms. What she tells {hero} makes them laugh; what she tells the rest does not.', fx: {rumour: 1, mood: -.02}}],
  [1, {text: 'A blind old woman by the road reads the Company\'s palms and promises glory. They walk on a little taller.', fx: {rumour: 1, mood: .05}}]]});
ev({id: 'shadow', at: 'road', w: 2, cool: 12, need: c => rankIndex(c.g.realm.rank) >= 3, say: 'What... was that?',
  out: {text: 'Something vast passes over the clouds above the road to {dest}; its shadow covers the valley for a long breath. Nobody speaks of it, and everybody thinks of it.', fx: {mood: -.05, rumour: 1}}});
ev({id: 'dog', at: 'road', w: 5, cool: 4, say: 'He likes you. Come on, boy.', out: {text: 'A stray dog falls in with the Company on the road to {dest} and will not be sent home. By nightfall it has a name.', fx: {mood: .06}}});
ev({id: 'banditcamp', at: 'road', w: 4, cool: 4, danger: true, tod: 'night', need: c => CULT(c.g) < 40, say: 'Campfires. Quiet now.',
  test: {who: ['ranger'], trait: ['vigilant', 'bold'], dc: 12, kind: 'spot'},
  ok: {text: 'SPOTTED IT! {hero} finds bandits\' fires off the road; the Company falls on the camp at the dead of night and takes back a merchant\'s stolen strongbox.', fx: {gold: 1.5, renown: 2, mood: .05}},
  bad: {text: 'Bandits\' fires burn off the road. The Company skirts them in the dark, slowly.', fx: {detour: .5}}});
/* the poachers (iq-m5-054, a choice the Charter makes): a lord's gamekeepers chase a poacher's family across the road.
   Careful hands them over (the house is pleased), Steady stands between them and talks the keepers down, Bold refuses
   and fights the keepers if they push it */
ev({id: 'poachers', at: 'road', w: 5, cool: 5, tod: 'day', terrain: ['farm', 'wood', 'hills'], say: 'Stop. Leave them be.', fight: true,
  pick: (c, r) => { const t = (c.g.charter || {}).temperament || 'Steady', b = t === 'Careful' ? 'hand' : t === 'Bold' ? (r() < .6 ? 'fight' : 'shelter') : (r() < .7 ? 'shelter' : 'fight');
    return Object.assign({hero: bestFor(c, {who: ['knight', 'cleric'], trait: ['pious', 'brave', 'cheerful']}, r), branch: b}, POACH[b]); }});
export const POACH = {
  hand: {text: 'A poacher\'s family runs across the road to {dest} with a lord\'s gamekeepers behind them. The Charter is Careful: the Company stands aside and the keepers take them. {house} thanks the guild; the Company is quiet for a while.', fx: {rep: 4, mood: -.04}, luck: 0},
  shelter: {text: 'A poacher\'s family runs across the road to {dest} with gamekeepers behind them. {hero} stands in the road and talks the keepers round: a hare is not worth a hanging. The family goes free.', fx: {mood: .06, renown: 1, rep: -2}, luck: 1},
  fight: {text: 'A poacher\'s family runs across the road to {dest} with gamekeepers behind them. {hero} stands in the road; the keepers will not be talked round and come on with cudgels.', fx: {rep: -4}, luck: 0, fightWon: {text: ' The keepers are sent off nursing their heads, and the family slips away into the woods. The villages will sing of it; the lord will not.', fx: {renown: 2, mood: .06}}}};
/* an ambush the guild laid for a rival guild's party (sim/rivals.js layAmbush, the user's point 11): never chosen by the
   director; roadEvents springs it on the Company's next journey. Played on the combat engine against that guild's heroes */
/* somebody the Company once met on the road, met again (sim/roadfolk.js; put on the journey by folkOnWay below): never drawn by the director */
ev({id: 'again', at: 'road', w: 0, cool: 0, need: () => false, say: 'I know that face.', out: {text: 'On the way to {dest} the Company meets somebody it has met before.', fx: {}}});
ev({id: 'waylay', at: 'road', w: 0, cool: 0, need: () => false, say: 'Here they come. On my word.', fight: true,
  pick: (c, r) => ({hero: bestFor(c, {who: ['ranger', 'knight'], trait: ['vigilant', 'brave']}, r), branch: 'ambush', text: 'AMBUSH! The Company lies in wait on the road to {dest} for a party of {rival}.', fx: {}, luck: 0})});
// a caravan escorted together with an ally (iq-m5-291, the M6 design's 14A; sim/together.js): never chosen by the road's
// dice, only staged on the journey the Company makes to the caravan's town; the bandits who come for the wagons are fought
// with the ally's riders beside the Company
ev({id: 'jointcaravan', at: 'road', w: 0, cool: 0, need: () => false, say: 'Wagons in the middle. Riders on the flanks.', fight: true,
  pick: (c, r) => ({hero: bestFor(c, {who: ['ranger', 'knight'], trait: ['vigilant', 'brave']}, r), branch: 'caravan', text: 'The Company and {rival} ride with a merchant\'s wagons towards {dest}, and on the long stretch through the trees bandits come for them.', fx: {detour: .5}, luck: 0,
    fightWon: {text: ' Side by side the two guilds beat them off without losing a wagon; the merchant pays both guilds well, and {rival} drink to the «G» that night.', fx: {gold: 2.4, renown: 1}}})});
// the north's together events (R8 N-TOG, sim/together.js): a sledge train run beside an ally over the snow, wolves out of
// the white for the dogs; Greyhedge's firebreak stood on with an ally and the villagers, the Blight coming at the line
ev({id: 'jointsledge', at: 'road', w: 0, cool: 0, need: () => false, say: 'Sledges in a line. Keep the dogs moving.', fight: true,
  pick: (c, r) => ({hero: bestFor(c, {who: ['ranger', 'knight'], trait: ['vigilant', 'brave']}, r), branch: 'sledge', text: 'The Company and {rival} run beside a sledge train over the snow towards {dest}, and where the track drops between the drifts wolves come out of the white for the dogs.', fx: {detour: .5}, luck: 0,
    fightWon: {text: ' The two guilds close round the sledges and drive the pack off without losing a dog; the sledge-master pays both guilds in silver and furs.', fx: {gold: 2.4, renown: 1}}})});
ev({id: 'jointfirebreak', at: 'road', w: 0, cool: 0, need: () => false, say: 'Hold the line. Nothing grey crosses the break.', fight: true,
  pick: (c, r) => ({hero: bestFor(c, {who: ['knight', 'paladin'], trait: ['brave', 'stubborn']}, r), branch: 'line', text: 'At Greyhedge the Company and {rival} go out to the firebreak with the villagers, and out of the grey woods the Blight comes at the line.', fx: {detour: .5}, luck: 0,
    fightWon: {text: ' The two guilds hold the break while the villagers fire the line behind them, and the grey edge goes back from the stockade.', fx: {renown: 1, regard: 3}}})});
const RIVAL_MEET = {rivalblock: 'Blocked the Company on the road.', rivalcamp: 'Shared a fire with the Company on the road.', rivals: 'Crossed paths with the Company.', waylay: 'Ambushed on the road by the Company.'};
const WAYLAY = {won: 'AMBUSH! The Company lay in wait in the trees on the road to {dest} and fell on a party of {rival}. They broke and ran, leaving their purses behind. {rival} will not forget it, the other guilds hear of it, and {house} frowns on a feud fought on its roads.',
  betrayed: 'AMBUSH! The Company lay in wait on the road to {dest} and fell on a party of {rival}, who had counted the guild as friends. They broke and ran. Nobody sings of it: the realm thinks the guild betrayed them.',
  lost: 'AMBUSH! The Company lay in wait on the road to {dest} for a party of {rival}, and it went wrong: their heroes were too strong.'};
ev({id: 'oldsoldier', at: 'road', w: 4, cool: 4, say: 'Tell us about it, old man.', out: {text: 'An old soldier walking home tells the Company about the dungeon that took his leg. They listen, and remember.', fx: {rumour: 1, mood: .02}}});
// (iq-m5-216: only where the road goes over one of the realm map's ferries, and played at that ferry: its name and river,
// sim/roadcross.js ferriesOn; met far more often there, since the road is taken over it)
ev({id: 'ferryman', at: 'road', w: 4, cool: 4, region: ['gloamfen', 'heartland'], need: c => !!(c.ferries && c.ferries.length), wFn: () => 3, say: 'How much to cross?',
  out: [[2, {text: 'The ferryman{ferryOf} on the way to {dest} answers the bell and poles the Company over {river} for a fair coin and a long story.', fx: {gold: -.2, mood: .02}}],
        [1, {text: 'The ferryman{ferryOf} on the way to {dest} names a robber\'s price halfway over {river}. He is paid, and remembered.', fx: {gold: -.6, mood: -.03}}]]});
ev({id: 'pass', at: 'road', w: 3, cool: 5, region: ['frostspine', 'cinder'], say: 'The view from up here...', out: {text: 'At the top of the pass the clouds break and the whole country lies under the Company like a map. A moment nobody forgets.', fx: {mood: .08}}});

// ---- in the street (the eight that were there before, and seventeen more)
ev({id: 'purse', at: 'street', w: 14, cool: .5, tod: 'day', kinds: ['capital', 'port', 'mining', 'town', 'fair'], test: {who: ['ranger'], trait: ['vigilant'], dc: 11, kind: 'spot'},
  ok: {text: 'SPOTTED IT! {hero} catches a cutpurse\'s wrist in {d}; the watch drags the lad off.', fx: {regard: 1, heroMood: .03}},
  bad: {text: '{hero}\'s purse comes back lighter from {d}: {gold} gold gone to a cutpurse.', fx: {gold: -1, heroMood: -.04}}});
ev({id: 'brawl', at: 'street', w: 12, cool: .5, tod: 'night', svc: ['tavern'], test: {who: ['knight'], trait: ['strong'], dc: 10, kind: 'luck'},
  ok: {text: 'A drunk {folk} takes a swing at {hero} in the tavern and ends up in the horse trough.', fx: {heroMood: .05}},
  bad: {text: 'A drunk {folk} lands a punch on {hero} before the barkeep throws him out. A black eye, nothing worse, but the tavern will talk.', fx: {heroMood: -.04, regard: -1}}});
ev({id: 'rivals', at: 'street', w: 10, cool: 1, need: c => RIV(c.g).length > 0,
  out: c => { const q = c.rival; const friendly = (q.stand || 0) > 20 || q.style === 'trader', hostile = (q.stand || 0) < -20 || q.style === 'raider';
    return friendly ? {text: '{hero} runs into heroes of {rival} in {d}; they stand the Company a round and swap news of the roads.', fx: {stand: 3, heroMood: .05}, luck: 1}
      : hostile ? {text: 'Heroes of {rival} jeer at {hero} in {d}. Words, a shove, and the watch steps between them.', fx: {stand: -3, heroMood: -.03}, luck: -1}
      : {text: '{hero} passes heroes of {rival} in {d}; a nod, a measuring look, nothing more.', fx: {}}; }});
ev({id: 'child', at: 'street', w: 8, cool: 2, tod: 'day', out: {text: 'A lost child finds {hero} in {d}; {hero} walks her home, and her mother will not stop thanking the guild.', fx: {regard: 2, heroMood: .06}, luck: 1}});
ev({id: 'urchin', at: 'street', w: 10, cool: .5, kinds: ['capital', 'port', 'mining', 'town'], out: {text: 'An urchin sells {hero} a rumour for a copper: {rumour}', fx: {gold: -.05}}});
ev({id: 'swindle', at: 'street', w: 8, cool: 1, tod: 'day', svc: ['market'], kinds: ['capital', 'port', 'mining', 'town', 'fair', 'camp'], test: {who: ['mage'], trait: ['bookish', 'cautious'], dc: 12, kind: 'spot'},
  ok: {text: 'SPOTTED IT! {hero} watches a shell game in {d} and sees the pea palmed; the swindler packs up and runs.', fx: {heroMood: .04}},
  bad: {text: '{hero} loses {gold} gold at a shell game in {d} and only works out how afterwards.', fx: {gold: -1.2, heroMood: -.05}}});
ev({id: 'footman', at: 'street', w: 6, cool: 2, tod: 'day', svc: ['manor', 'castle'], out: {text: 'A footman of {house} finds {hero} in {d}: the house would be glad of the guild\'s company.', fx: {rep: 4, heroMood: .04}}});
ev({id: 'admirer', at: 'street', w: 4, cool: 1, wFn: c => (c.g.realm.renown || 0) > 150 ? 2 : .5, out: {text: 'A {folk} asks {hero} to sign their cloak in {d}: word of the guild has reached {place}.', fx: {heroMood: .08}, luck: 1}});
ev({id: 'bout', at: 'street', w: 6, cool: 2, tod: 'day', svc: ['arena', 'barracks', 'tavern'], test: {who: ['knight'], trait: ['proud', 'bold'], dc: 11, kind: 'luck'},
  ok: {text: 'A young swordsman in {d} challenges {hero} to a friendly bout and is put on his back three times running. He asks to buy the drinks.', fx: {heroMood: .06, renown: 1}},
  bad: {text: 'A young swordsman in {d} challenges {hero} to a friendly bout and wins it, to a cheer. {hero} takes it well, mostly.', fx: {heroMood: -.03}}});
ev({id: 'bucket', at: 'street', w: 5, cool: 3, out: {text: 'A chimney fire in {d}. {hero} joins the bucket line until it is out, black to the elbows.', fx: {regard: 3, heroMood: .03}, luck: 1}});
ev({id: 'horse', at: 'street', w: 5, cool: 3, tod: 'day', svc: ['market', 'stables'], test: {who: ['ranger', 'knight'], trait: ['bold'], dc: 11, kind: 'luck'},
  ok: {text: 'LUCKY! A runaway horse comes through {d}; {hero} catches the bridle and turns it before it reaches the market stalls.', fx: {regard: 2, renown: 1}},
  bad: {text: 'A runaway horse comes through {d}; {hero} grabs for the bridle and is dragged ten yards. Bruised, and the stalls are matchwood.', fx: {heroMood: -.04}}});
ev({id: 'heckle', at: 'street', w: 5, cool: 2, need: c => CULT(c.g) >= 30, test: {who: ['cleric'], trait: ['pious', 'bookish'], dc: 12, kind: 'luck'},
  ok: {text: 'A Cult preacher works a crowd in {d}. {hero} answers him point by point until the crowd laughs him off his box.', fx: {cult: -1, regard: 1}},
  bad: {text: 'A Cult preacher works a crowd in {d}. {hero} argues with him and the crowd jeers the guild instead.', fx: {heroMood: -.03, regard: -1}}});
ev({id: 'bard', at: 'street', w: 5, cool: 3, tod: 'night', svc: ['tavern'], wFn: c => (c.g.realm.renown || 0) > 100 ? 1.5 : .3,
  out: {text: 'A bard in the tavern sings of the guild\'s last contract, with the numbers improved. {hero} buys the next round.', fx: {mood: .08, renown: 1, gold: -.1}, luck: 1}});
ev({id: 'debt', at: 'street', w: 3, cool: 4, kinds: ['capital', 'port', 'mining', 'town'], out: {text: 'A debt collector in {d} is quite sure {hero} owes his master forty silver. It takes the watch an hour to persuade him otherwise.', fx: {heroMood: -.02}}});
ev({id: 'ring', at: 'street', w: 4, cool: 3, svc: ['manor', 'castle', 'market'], test: {who: ['ranger'], trait: ['vigilant', 'curious'], dc: 12, kind: 'spot'},
  ok: {text: 'SPOTTED IT! A lady of {house} has lost a ring in {d}. {hero} finds it in a gutter grating, and the reward is generous.', fx: {rep: 4, gold: .5}},
  bad: {text: 'A lady of {house} has lost a ring in {d}. {hero} helps her search until dark, without luck; she thanks the guild anyway.', fx: {rep: 1}}});
ev({id: 'eel', at: 'street', w: 6, cool: 1, tod: 'day', svc: ['market', 'bakery', 'fishmarket'], need: c => c.P.region === 'gloamfen' || c.P.kind === 'port' || c.P.kind === 'stilt' || c.P.services.includes('fishmarket'), out: [[1, {text: '{hero} tries the fried eel in {d} and goes back for more.', fx: {heroMood: .03}}], [1, {text: '{hero} tries the fried eel in {d} and regrets it for the rest of the day.', fx: {heroMood: -.02}}]]});
ev({id: 'apprentice', at: 'street', w: 5, cool: 2, tod: 'day', svc: ['smithy', 'armoury'], out: {text: 'A smith\'s apprentice in {d} begs to look at {hero}\'s weapon and talks steel for an hour.', fx: {heroMood: .04}}});
ev({id: 'dice', at: 'street', w: 6, cool: 1, tod: 'night', svc: ['tavern'], test: {who: [], trait: ['lucky', 'bold'], dc: 11, kind: 'luck'},
  ok: {text: 'LUCKY! {hero} sits in on a dice game in the tavern and rises {gold} gold the richer.', fx: {gold: 1, heroMood: .04}},
  bad: {text: '{hero} sits in on a dice game in the tavern and leaves {gold} gold poorer.', fx: {gold: -1, heroMood: -.03}}});
ev({id: 'veteran', at: 'street', w: 5, cool: 2, out: {text: 'An old one-armed veteran in {d} tells {hero} about a dungeon nobody else remembers, for the price of a meal.', fx: {rumour: 1, gold: -.1}}});
ev({id: 'rats', at: 'street', w: 5, cool: 3, svc: ['inn', 'tavern'], out: {text: 'The innkeeper\'s cellar is overrun with rats. {hero} spends an hour down there with a lantern and a short sword, and is paid in coin and cider.', fx: {gold: .3, regard: 1}}});
ev({id: 'watch', at: 'street', w: 5, cool: 2, tod: 'night', test: {who: ['knight', 'cleric'], trait: ['charming', 'calm'], dc: 10, kind: 'luck'},
  ok: {text: 'The night watch stops {hero} in {d}, then recognises the guild\'s badge and walks them home instead.', fx: {}},
  bad: {text: 'The night watch stops {hero} in {d} and asks a great many questions before letting them go.', fx: {heroMood: -.03}}});
ev({id: 'children', at: 'street', w: 5, cool: 3, tod: 'day', wFn: c => (c.g.realm.renown || 0) > 80 ? 1.4 : .4, out: {text: 'Children in {d} are playing at being the guild, wooden swords and all. One of them is {hero}, and gets it nearly right.', fx: {heroMood: .05}, luck: 1}});
ev({id: 'sickbed', at: 'street', w: 5, cool: 2, need: c => like((c.g.heroes[c.hero] || {}).cls, ['cleric']) > 0, out: {text: 'A woman in {d} begs {hero} to see her sick husband. A night\'s prayer and the fever breaks.', fx: {regard: 3, heroMood: .04}, luck: 1}});
ev({id: 'insult', at: 'street', w: 4, cool: 3, svc: ['manor', 'castle'], test: {who: [], trait: ['calm', 'patient', 'loyal'], dc: 11, kind: 'luck'},
  ok: {text: 'A young lordling of {house} insults the guild to {hero}\'s face in {d}. {hero} smiles and bows, and the lordling\'s own father apologises.', fx: {rep: 2}},
  bad: {text: 'A young lordling of {house} insults the guild to {hero}\'s face in {d}, and gets an answer he will not forget. Nor will his house.', fx: {rep: -2, heroMood: .02}}});
/* the fence (build 413, sim/theft.js): never chosen by the director; noted when the Company buys back a stolen piece
   from a dealer in stolen goods, so the town plays the meeting where it happens */
ev({id: 'fence', at: 'street', w: 0, cool: 0, need: () => false, svc: ['market'], out: {text: '{hero} meets a fence in {d} and buys back a piece stolen from the Company.', fx: {}}});
ev({id: 'thief', at: 'street', w: 5, cool: 2, svc: ['market'], kinds: ['capital', 'port', 'mining', 'town', 'fair'], test: {who: ['ranger'], trait: ['bold', 'vigilant'], dc: 11, kind: 'luck'},
  ok: {text: 'LUCKY! A thief bolts through {d} with a stolen purse; {hero} trips him at the corner and the owner pays a reward.', fx: {regard: 2, gold: .4}},
  bad: {text: 'A thief bolts through {d} with a stolen purse; {hero} gives chase across three roofs and loses him.', fx: {heroMood: -.02}}});

// local versions (iq-m5-042, place first): street events by region and kind of place, so the fen, the north, the ash
// country, the coast and the villages each have their own
ev({id: 'snowball', at: 'street', w: 8, cool: 1, tod: 'day', regions: ['frostspine'], out: [[1, {text: 'The children of {place} ambush {hero} with snowballs in {d}. {hero} gives as good as they get, and loses anyway.', fx: {heroMood: .06}, luck: 1}],
  [.5, {text: 'A snowball from a roof in {d} goes down {hero}\'s collar. The culprit is long gone.', fx: {heroMood: -.02}}]]});
ev({id: 'ashcough', at: 'street', w: 7, cool: 1, regions: ['cinder'], out: {text: 'The ash comes down thick over {d}; a miner\'s widow gives {hero} a wet kerchief for their mouth and will not take it back.', fx: {heroMood: .03, regard: 1}, luck: 1}});
ev({id: 'gulls', at: 'street', w: 7, cool: 1, tod: 'day', need: c => c.P.kind === 'port' || (c.P.kind === 'village' && c.P.services.includes('docks')), out: [[1, {text: 'A herring gull takes the pie out of {hero}\'s hand in {d}. The whole quay laughs.', fx: {heroMood: -.02}}],
  [.6, {text: '{hero} feeds the gulls on the quay in {d} and is mobbed for it.', fx: {heroMood: .03}}]]});
ev({id: 'channel', at: 'street', w: 7, cool: 2, kinds: ['stilt'], test: {who: ['ranger', 'knight'], trait: ['bold', 'strong'], dc: 10, kind: 'luck'},
  ok: {text: 'LUCKY! A child slips off the boardwalk in {d} into the black water; {hero} is in after her before anyone shouts, and hands her up to her father.', fx: {regard: 3, heroMood: .06}},
  bad: {text: 'A child slips off the boardwalk in {d}; a boatman gets to her first, and {hero} climbs out soaked to the skin for nothing.', fx: {heroMood: -.03}}});
ev({id: 'sheep', at: 'street', w: 8, cool: 2, tod: 'day', kinds: ['village'], out: [[1, {text: 'A flock of sheep fills the lane in {place}; {hero} helps the shepherd\'s boy turn them into the right field.', fx: {regard: 1, heroMood: .04}, luck: 1}],
  [.5, {text: 'A ram in {place} takes against {hero} and chases them twice round the green.', fx: {heroMood: -.02}}]]});
// ---- a town's event of the day (the six that were there before, and ten more)
const TE = (id, w, title, can, say, extra) => ev(Object.assign({id, at: 'town', w, title, need: c => can(c.P, c.g, c), cool: 3, town: say}, extra || {}));
TE('market', 3, 'market day', P => P.services.includes('market'), c => `It is market day in ${c.P.name}: stalls from three valleys.`, {price: -.05});
TE('tourney', 1.6, 'a tournament', P => P.services.includes('arena'), c => `${c.P.name} holds a tournament in the arena.`);
TE('fire', .6, 'a fire', () => true, c => `Fire breaks out in ${c.d} of ${c.P.name}.`, {bad: true});
TE('fever', .7, 'a fever', P => P.services.includes('temple'), c => `A fever goes round ${c.P.name}; the temple is full.`, {price: .02, bad: true});
TE('procession', 1, 'a noble procession', P => P.services.includes('manor') || P.services.includes('castle'), c => `${c.houseName} rides through ${c.P.name} in procession.`);
TE('preacher', 1.2, 'a Cult preacher', (P, g) => CULT(g) >= 30, c => `A Cult preacher draws a crowd in ${c.d} of ${c.P.name}.`, {bad: true});
TE('flood', .8, 'a flood', (P, g) => P.districts.some(d => /river|dock|harbour|quay|stilt|wharf/.test(d)) && /rain|downpour|storm/.test(weatherAt(g).k), c => `The river breaks its banks in ${c.d} of ${c.P.name}; cellars fill and boats row down the lanes.`, {price: .03, bad: true});
TE('saintsday', 1, "a saint's day", P => P.services.includes('temple') || P.services.includes('chapel'), c => `${c.P.name} keeps ${saintOf(c.P)}'s day: bells, bread at the temple door, candles in every window.`);
TE('execution', .4, 'a hanging', P => P.services.includes('castle') || P.kind === 'capital', c => `A cutthroat hangs in ${c.d} of ${c.P.name}; half the town turns out to watch.`, {bad: true});
TE('horsefair', .8, 'a horse fair', P => P.services.includes('stables'), c => `Horse dealers from three regions crowd ${c.d} of ${c.P.name} for the horse fair.`, {price: -.02});
TE('rats', .5, 'rats in the grain', P => P.services.includes('market') || P.services.includes('bakery'), c => `Rats have got into the granaries of ${c.P.name}; bread is dear and the cats are fat.`, {price: .03, bad: true});
TE('recruiting', .8, 'a guild recruiting', (P, g) => RIV(g).length > 0 && (P.services.includes('tavern') || P.services.includes('guild')), c => `Heroes of ${c.rivalName} beat a drum in ${c.d} of ${c.P.name}, recruiting.`);
TE('storm', .7, 'storm damage', (P, g) => weatherAt(g).k === 'storm', c => `A storm tears roofs off in ${c.d} of ${c.P.name}; carpenters name their prices.`, {price: .04, bad: true});
TE('lanterns', .8, 'a lantern festival', P => onRiver(P) && (P.kind === 'capital' || P.kind === 'port' || P.size >= 2), c => `${c.P.name} floats a thousand lanterns down the river for the turning of the year.`);
TE('circus', .6, 'a travelling circus', P => P.kind !== 'camp', c => `A travelling circus sets up in ${c.d} of ${c.P.name}: a bear, a fire-eater and a man who swallows swords.`);
TE('council', .6, 'a town council', P => P.size >= 2 && P.kind !== 'camp', c => `The council of ${c.P.name} sits late arguing about the town walls; the taverns are full of opinions.`);
export const eventById = id => EVENTS.find(e => e.id === id);
export const TOWN_TITLE = Object.fromEntries(EVENTS.filter(e => e.at === 'town').map(e => [e.id, e.title]));

/* ---------------------------------------------------------------- the director */
export function fixEvents(g){ const D = g.ev || (g.ev = {}); for (const [k, v] of Object.entries({seen: {}, count: {}, tension: {road: 0, street: 0, town: 0}, log: []})) if (D[k] === undefined) D[k] = v; return D; }
/* the realm's mood this stretch: a phase that turns every few days, busy or quiet */
const phase = g => { const day = dayNo(g), r = rng(hashSeed('evphase', g.realm.seed, Math.floor(day/3))); return r() < .35 ? 1.35 : r() < .5 ? .7 : 1; };
function regionOf(c){ return c.region || (c.P && c.P.region) || null; }
function can(e, c){
  if (e.at !== c.at) return false;
  if (e.on && !e.on.includes(c.on)) return false;      // on the water: a riverboat's deck, a ship's, the quay (iq-m5-256)
  if (e.tod === 'day' && c.night) return false; if (e.tod === 'night' && !c.night) return false;
  if (e.wx && !e.wx.includes(c.wx)) return false;
  if (e.terrain && c.terrain && !e.terrain.includes(c.terrain)) return false;
  if (e.svc && !(c.P && e.svc.some(s => c.P.services.includes(s)))) return false;
  if (e.kinds && !(c.P && e.kinds.includes(c.P.kind))) return false;      // the kinds of place it fits (an urchin in a city, sheep in a village)
  if (e.regions && !(regionOf(c) && e.regions.includes(regionOf(c)))) return false;
  if (e.need && !e.need(c)) return false;
  const D = c.D, last = D.seen[e.id]; if (last != null && c.day - last < e.cool) return false;
  return true;
}
function weightOf(e, c){
  let w = e.wFn ? e.w*e.wFn(c) : e.w; const last = c.D.seen[e.id];
  if (last != null && c.day - last < 3*e.cool + 2) w *= .35;                       // seen lately: less likely again
  if (e.region && regionOf(c) && e.region.includes(regionOf(c))) w *= 2;           // each region leans to its own
  if (e.danger) w *= 1 + .15*Math.max(0, rankIndex(c.g.realm.rank)) * (e.id === 'ambush' ? roadMult(c.g) : 1);      // the dangers grow with the guild
  if (e.danger && c.at === 'road') w *= c.safeK == null ? 1 : c.safeK;      // the guild's waystation on the way, and the Ashcombe road wardens (Treasury II)
  if (c.at === 'road') w *= roadDangerK(c.g, e, regionOf(c)) * colourRoadK(c.g, e);      // the pass log read at Coldwater, the ash-road cairns raised at Ashby (sim/puhooks.js, iq-m5-189)
  if (e.id === 'ambush' && c.wx === 'storm' && !c.forecast) w *= 1.5;      // (the observatory sees the storm coming)
  if (e.wx && c.forecast && c.at === 'road') w *= .7;
  if (e.wx && e.wx.includes(c.wx) && c.wx !== 'clear') w *= 3;      // the weather's own events come with it (iq-m5-064: mud, fog and the ford in spate never happened)
  if (e.at === 'street' && !(c.D.count || {})[e.id]) w *= 1.6;      // a street event the guild has never met leans in (iq-m5-064: the advisor found many never happen)
  return w;
}
function choose(c, r){ const ok = EVENTS.filter(e => can(e, c)); if (!ok.length) return null; return r.weighted(ok.map(e => [e, weightOf(e, c)])); }
function mark(c, e){ const D = c.D; D.seen[e.id] = c.day; D.count[e.id] = (D.count[e.id] || 0) + 1; }
function ctxOf(g, at, o){ const D = fixEvents(g), wx = weatherAt(g).k, hr = Math.floor(((g.clock || 0) % DAY) / (DAY/24));
  return Object.assign({g, at, D, day: dayNo(g), wx, night: hr < 6 || hr >= 21, party: [], cultOut: roadMult(g) > 1}, o); }

/* ---------------------------------------------------------------- outcomes */
const pick = (r, a) => a[Math.floor(r()*a.length)];
function bestFor(c, test, r){      // the party sends the one best suited: their class and their nature
  const score = n => { const h = c.g.heroes[n] || {}, tr = traitsOf(h); return 3*like(h.cls, test.who) + (test.trait || []).filter(t => tr.includes(t)).length*2 + r()*.5; };
  return c.party.slice().sort((a, b) => score(b) - score(a))[0]; }
function bonusOf(c, test, n){ const h = c.g.heroes[n] || {}, tr = traitsOf(h); return Math.round(3*like(h.cls, test.who)) + ((test.trait || []).some(t => tr.includes(t)) ? 3 : 0) + Math.min(3, Math.floor((h.lv || 1)/25)); }
/* settle an event: pick who it falls to, roll the dice if it is a test, pick the outcome; returns {text, fx, luck, hero, say} */
export function resolve(c, e, r){
  let hero = c.hero || (c.party.length ? pick(r, c.party) : null), o, luck = 0;
  if (e.pick){ const q = e.pick(c, r); return {text: q.text, fx: q.fx || {}, luck: q.luck || 0, hero: q.hero || hero, say: e.say, branch: q.branch, fightWon: q.fightWon || null, evId: e.id}; }      // an event that settles its own branch (the toll, the poachers)
  if (e.test){ hero = bestFor(c, e.test, r) || hero; const roll = r.int(1, 20), tot = roll + bonusOf(c, e.test, hero), win = roll === 20 || (roll !== 1 && tot >= e.test.dc);
    o = win ? e.ok : e.bad; luck = win ? 1 : -1; }
  else { o = typeof e.out === 'function' ? (c.hero = hero, e.out(c)) : Array.isArray(e.out) ? r.weighted(e.out.map(([w, q]) => [q, w])) : e.out; luck = o.luck || 0; }
  return {text: o.text, fx: o.fx || {}, luck, hero, say: e.say, fightWon: o.fightWon || null, evId: e.id};
}
/* fill a line's {names} */
export function fill(text, v){ return text.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? String(v[k]) : m); }

/* ---------------------------------------------------------------- on the road */
/* the events of one journey, chosen and settled when the Company sets out (so a detour lengthens the journey from the
   start and never moves the party back along the road): [{id, at, res, detour}] (at = the share of the way) */
export function roadEvents(g, dest, leg, party, path){
  const r = rng(hashSeed('road', g.clock | 0, dest.id, leg, g.realm.seed)), site = siteById(dest.id), P = placeById(dest.id);
  const c = ctxOf(g, 'road', {terrain: site ? site.terrain : null, region: P ? P.region : site ? regionNear(site) : null, party: (party || Object.keys(g.heroes)).filter(n => g.heroes[n])});
  // Treasury II: a waystation on the way, the Ashcombe road wardens, the observatory's forecasts (each 1 when not there)
  { const k = (1 - ROAD_TUNE.inn.safe*roadSafe(g, path))*(titleOn(g, 'ashcombe') ? .8 : 1); if (k !== 1) c.safeK = k; if (wingOn(g, 'observatory')) c.forecast = true; }
  { const bk = roadTaleDanger(g, path); if (bk !== 1) c.safeK = (c.safeK == null ? 1 : c.safeK)*bk; }
  c.ferries = ferriesOn(g, path);      // the realm map's ferries on the way (iq-m5-216): the ferryman is met only at one
  const T = c.D.tension, chance = clamp((.5 + T.road*.25)*phase(g), .25, .92), out = [];
  const add = e => { mark(c, e); c.hero = null; const res = resolve(c, e, r); out.push({id: e.id, at: .2 + r()*.6, res, detour: (res.fx && res.fx.detour) || 0}); };
  // an ambush the guild laid for a rival guild (sim/rivals.js): sprung on this journey, the first thing on the road
  // a caravan escorted together (iq-m5-291, sim/together.js): staged on this journey from its own stream
  { const CV = leg === 'out' && c.party.length ? caravanFor(g, (g.realm.trip || {}).place || 'hall', dest.id) : null;
    if (CV){ const rr = rng(hashSeed('jointcaravan', g.realm.seed, g.clock | 0, dest.id)), E = eventById(CV.C.sledge ? 'jointsledge' : 'jointcaravan'); c.rival = CV.q; mark(c, E); const res = resolve(c, E, rr); c.rival = null;
      out.push({id: CV.C.sledge ? 'jointsledge' : 'jointcaravan', at: .35 + rr()*.3, res, detour: 0, caravan: true, allies: {id: CV.q.id, name: CV.q.name, heroes: CV.heroes}, rivalId: CV.q.id}); } }
  { const FB = leg === 'out' && c.party.length ? fireFor(g, dest.id) : null;      /* Greyhedge's firebreak held together (R8 N-TOG) */
    if (FB){ const rr = rng(hashSeed('jointfire', g.realm.seed, g.clock | 0)), E = eventById('jointfirebreak'); c.rival = FB.q; mark(c, E); const res = resolve(c, E, rr); c.rival = null;
      out.push({id: 'jointfirebreak', at: .85, res, detour: 0, fire: true, allies: {id: FB.q.id, name: FB.q.name, heroes: FB.heroes}, rivalId: FB.q.id}); } }
  { const A = ambushFor(g), q = A && RIV(g).find(z => z.id === A.id); if (A && q && c.party.length && (q.heroes || []).length >= AMBUSH.minHeroes){ g.realm.ambush = null; c.rival = q; if (site && houseOf(site)) c.houseKey0 = houseOf(site);
      const E = eventById('waylay'); mark(c, E); const res = resolve(c, E, r); res.foeK = ambushParty(g, q, Math.max(1, Math.round(c.party.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/c.party.length))).foeK;
      out.push({id: 'waylay', at: .25 + r()*.2, res, detour: 0, waylay: {id: q.id}}); } }
  const arc = arcRoad(g, c.region);      // a story arc's road step comes first (sim/arcs.js)
  if (arc){ out.push({id: 'arc:' + arc.id, at: .3 + r()*.4, res: {text: '', fx: {}, luck: 1, hero: c.party.length ? pick(r, c.party) : null, say: arc.say}, detour: 0}); }
  else if (r() < chance){ const e = choose(c, r); if (e) add(e); }
  if (out.length && r() < .22*phase(g)){ const e = choose(c, r); if (e && e.id !== out[0].id) add(e); }
  fitRide(out, path);      // each event where the Company is on the road, by how it travels there (iq-m5-196)
  placeCrossings(g, c, out, path, r);      // the ferry at the map's own, the washed-out bridges remembered (iq-m5-216)
  T.road = out.length ? 0 : Math.min(3, T.road + 1);
  waterEvents(g, c, dest, leg, path, out);      // the water's own, on a riverboat, a ship or the quay (iq-m5-256)
  out.sort((a, b) => a.at - b.at);
  stageScenes(g, out, c, dest, r);
  return out;
}
/* how the Company travels where an event falls (iq-m5-196, the user's point 4: "if by coach i shouldn't suddenly be in the
   instance on foot"): the mode of the journey's leg at that share of it (sim/travel.js legAt), a night's halt counted as
   on foot. Nothing on the road befalls a riverboat or a ship: an event that would fall on a leg afloat is moved to the
   nearest leg on land (on foot or by coach), spread when two land on one; on a journey all afloat it does not happen,
   save a story's road step, met as they step ashore. e.mode: foot or coach; e.mf: where on the journey it falls (the
   share of the travelling time, for pinRides) */
export const AFLOAT = new Set(['boat', 'ship']);
export const rideAt = (legs, f) => { const m = legAt(legs, f).mode; return m === 'camp' ? 'foot' : m; };
/* where the Company stops travelling as it does at f (a night's halt counted as on foot) */
const rideEnd = (legs, f) => { const k = L => L.mode === 'camp' ? 'foot' : L.mode; let i = legs.findIndex(L => f < L.t1); if (i < 0) return 1; while (legs[i + 1] && k(legs[i + 1]) === k(legs[i])) i++; return legs[i].t1; };
export function fitRide(out, path){
  const legs = path && path.legs; if (!legs || !legs.length){ for (const e of out){ e.mode = 'foot'; e.mf = e.at; } return out; }
  const land = legs.filter(L => (L.mode === 'foot' || L.mode === 'coach') && L.t1 > L.t0), per = new Map(), kept = [];
  for (const e of out){ let m = rideAt(legs, e.at);
    if (AFLOAT.has(m)){
      if (!land.length){ if (!String(e.id).startsWith('arc:')) continue; e.at = .96; m = 'foot'; }
      else { const mid = L => (L.t0 + L.t1)/2, L = land.slice().sort((a, b) => Math.abs(mid(a) - e.at) - Math.abs(mid(b) - e.at))[0], k = per.get(L) || 0; per.set(L, k + 1);
        e.at = L.t0 + (L.t1 - L.t0)*Math.min(.8, .3 + .2*k); m = L.mode; } }
    e.mode = m; e.mf = e.at; kept.push(e); }
  out.length = 0; out.push(...kept); return out;
}
/* the water's own events (iq-m5-256): where on a journey they can fall: each leg afloat (its deck, weighed by its hours)
   and the quay where the Company first boards (weighed as WATER.board hours) */
export function waterSlots(path){ const legs = path && path.legs, hrs = (path && path.hours) || 0, out = []; if (!legs) return out;
  legs.forEach((L, i) => { if (!AFLOAT.has(L.mode) || !(L.t1 > L.t0)) return; const span = L.t1 - L.t0, on = L.mode === 'ship' ? 'sea' : 'river';
    out.push({on, water: on, mode: L.mode, w: span*hrs, at: [L.t0 + span*.3, L.t0 + span*.7]});
    const prev = legs[i - 1]; if (!prev || !AFLOAT.has(prev.mode)) out.push({on: 'landing', water: on, mode: L.mode, w: WATER.board, at: [L.t0 + span*.02, L.t0 + span*.05]}); });
  return out; }
/* at most one a journey, about half the road's rate an hour (WATER), on a stream of its own so the road's events are as
   they were; settled now like the road's, played as a scene on the deck or the quay (stageScenes) */
function waterEvents(g, c0, dest, leg, path, out){
  const S = waterSlots(path); if (!S.length || !c0.party.length) return; const r = rng(hashSeed('water', g.clock | 0, dest.id, leg, g.realm.seed));
  const wt = S.reduce((a, q) => a + q.w, 0), chance = clamp((1 - Math.pow(1 - WATER.perHour, wt))*phase(g), 0, WATER.cap);
  if (r() >= chance) return;
  const s = r.weighted(S.map(q => [q, q.w])), c = ctxOf(g, 'water', {on: s.on, terrain: c0.terrain, region: c0.region, party: c0.party});
  const e = choose(c, r); if (!e) return; mark(c, e); const res = resolve(c, e, r), at = s.at[0] + (s.at[1] - s.at[0])*r();
  out.push({id: e.id, at, res, detour: (res.fx && res.fx.detour) || 0, mode: s.mode, mf: at, water: s.water, ...(s.on === 'landing' ? {quay: true} : {})});
}
/* the road's crossings (iq-m5-216, the crossings' proposals of iq-m5-146; sim/roadcross.js): after fitRide, so every
   event knows where on the journey it falls.
     - the ferryman is played at the realm map's ferry the road goes over (the nearest in time to where he fell): its name,
       river and the bank of the hut go into the scene (e.ferry), and the event moves to where the ferry is;
     - a bridge met washed out is noted where it was met (e.wash: recorded when it fires, fireRoad), unless the road there
       has a record already: then it does not wash out again there (a bridge being mended is met as such below, a new one
       is crossed);
     - a record this journey passes: while it is mended the bridge is still out (the long way round past the carpenters,
       'bridgemend'); once it stands again the Company crosses it new, once ('newbridge').
   The forced events are settled from their own stream, never the journey's (r), so nothing else on the road changes */
/* a road's context for the crossings' policing (tools/police/crossings146.mjs) */
export const crossCtx = (g, party, path) => { const c = ctxOf(g, 'road', {party: party || Object.keys(g.heroes)}); c.ferries = ferriesOn(g, path); return c; };
export function placeCrossings(g, c, out, path, r){
  const legs = path && path.legs, ptAt = f => { const l = legs && legs.length ? legAt(legs, f).l : f; const a = along(path, l); return {x: a[0], y: a[1]}; };
  if (!path || path.length < 2) return;
  for (let i = out.length - 1; i >= 0; i--){ const e = out[i];
    if (e.id === 'ferryman' && c.ferries && c.ferries.length){ const F = c.ferries.slice().sort((p, q) => Math.abs(p.at - e.at) - Math.abs(q.at - e.at))[0]; e.at = e.mf = Math.min(.97, Math.max(.03, F.at)); e.mode = rideAt(legs, e.at); e.ferry = sceneFerry(F); }
    if (e.id === 'bridge'){ const p = ptAt(e.mf != null ? e.mf : e.at); if (washAt(g, p.x, p.y)){ out.splice(i, 1); continue; } e.wash = {x: Math.round(p.x*10)/10, y: Math.round(p.y*10)/10}; } }
  for (const q of washesOn(g, path)){ if (AFLOAT.has(rideAt(legs, q.at))) continue;
    const id = q.state === 'mending' ? 'bridgemend' : 'newbridge', E = eventById(id), rr = rng(hashSeed('washout', g.realm.seed, washKey(q.w), g.clock | 0, id));
    mark(c, E); c.hero = null; const res = resolve(c, E, rr); res.text = res.text.replace('{near}', q.w.near);
    const at = Math.min(.97, Math.max(.03, q.at)); out.push({id, at, mf: at, mode: rideAt(legs, at), res, detour: (res.fx && res.fx.detour) || 0, washKey: washKey(q.w), near: q.w.near}); }
}
/* once the journey's events are spaced (fitScenes), each is pinned to fire where it was staged (by coach on its coach leg,
   on foot off it): the share
   of the clock at which the Company has travelled e.mf of the way (sim/company.js movedFrac leaves out the halts of the
   scenes before it), still spaced as fitScenes spaces them */
export function pinRides(events, span, legs){
  const H = events.reduce((a, e) => a + (e.halt || 0), 0); let t = 0, prev = 0;
  for (const e of events){ let at = e.mf != null ? (e.mf*(span - H) + prev)/span : e.at;
    if (at*span < t){ const L = legs && legs.length && e.mf != null ? (rideEnd(legs, e.mf)*(span - H) + prev)/span - 1/span : 1;      /* (two close together at a leg's end: the gap between them gives way before the second is pushed onto the next leg, met on foot and fired by coach, 448) */
      at = Math.max(at, Math.min(t/span, L)); } e.at = Math.min(.97, at); t = e.at*span + (e.halt || 0) + 30; prev += e.halt || 0; }
  return events;
}
/* each event with people or beasts in it is played out on a small piece of the road (sim/scene.js), now, from its own
   seed: a fight's hurts become each hero's (hpOf, instead of the old flat hp), a duel's result picks the line, and the
   time it takes is a halt on the journey (halt, in clock seconds) */
/* an explorable sight's beasts met on the spot (SF5, iq-m5-353, sim/sights.js sightOnWay): its scene staged and settled as
   a road event's is, from its own stream; returns {scene, won, vars} or null */
export function stageSight(g, S, party, seed, branch){      /* (branch: who is met there, sim/sightasks.js; the place's own scene when it has one, S.scene) */
  const P = placeById(S.near), c = ctxOf(g, 'road', {terrain: null, region: S.region || (P && P.region) || null, party: (party || []).filter(n => g.heroes[n])}); if (!c.party.length) return null;
  const r = rng(hashSeed('sightscene', seed >>> 0, S.id)), e = {id: S.scene || S.explore.scene, at: 0, later: true, res: {luck: r() < .3 ? -1 : r() < .5 ? 1 : 0, hero: null, fx: {}, text: ''}};
  if (S.scene){ e.res.branch = branch || 'look'; if (branch !== 'den') e.res.luck = 0; }
  stageScenes(g, [e], c, {id: S.near, name: S.name}, r);
  if (e.scene && S.scene){ const A = (S.asks || []).find(q => q.k === branch); e.scene.o.sub = A ? `Asked there by ${A.by[0]} of ${P.name}` : `Just off ${S.on}, near ${P.name}`; }
  if (e.scene) e.scene.o.logTitle = `${S.name.replace(/^the /, 'The ')}.`;      /* (the sight's own name kept as written in the log, never lowered) */
  return e.scene ? {scene: e.scene, said: e.said, won: e.won !== false, vars: e.vars, turnBack: false, hpOf: S.scene ? e.res.hpOf || null : null} : null; }
/* an ally's call answered by a squad of the guild (the owner, 16 Dec: "calls like this shouldn't be limited to the company.
   the guild is huge", sim/callsquads.js): the same joint scene the Company fights on its road ('jointfirebreak',
   'jointcaravan', 'jointsledge'), staged and settled the same way with the squad's own heroes, their real gear, skills and
   levels, and the ally's riders beside them; from its own stream. Returns {scene, won, vars, res} or null */
export function stageCall(g, id, names, A, dest, seed){
  const P = placeById(dest.id), c = ctxOf(g, 'road', {terrain: null, region: P ? P.region : null, party: (names || []).filter(n => g.heroes[n])}); if (!c.party.length) return null;
  const E = eventById(id); if (!E) return null; const r = rng(hashSeed('callscene', seed >>> 0, id)), q = RIV(g).find(z => z.id === A.id) || null;
  c.rival = q; const res = resolve(c, E, r); c.rival = null;
  const e = {id, at: 0, res, detour: 0, allies: A, rivalId: A.id, call: true}; stageScenes(g, [e], c, dest, r);
  return e.scene ? {scene: e.scene, won: e.won !== false, vars: e.vars, res: e.res, hp: e.hp || null} : null; }
function stageScenes(g, out, c, dest, r){
  if (!c.party.length) return; const site = siteById(dest.id); let hpStart = (out[0] && out[0].again && out[0].again.hp) || {};
  out.forEach((e, idx) => {
    const id = e.id, S = e.spec || sceneSpec(id); if (!S || !e.spec && TEXT_ONLY.has(id)) return;
    const E = id.startsWith('arc:') ? null : eventById(id), res = e.res, hero = res.hero && c.party.includes(res.hero) ? res.hero : c.party[0];
    const party = c.party.map(n => { const h = g.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, xp: h.xp || 0, perks: (h.perks || []).slice(), gear: JSON.parse(JSON.stringify(h.gear || {})), traits: (h.traits || []).slice(),
      acumen: h.acumen, mood: h.mood, loadout: (h.loadout || []).slice(), books: Object.assign({}, h.books || {}), sub: h.sub || null, lessons: Object.assign({}, h.lessons || {}), rare: rareFor(g, h)}; })
      .concat(e.allies ? e.allies.heroes.map(h => Object.assign({}, h, {ally: e.allies.id, gear: h.gear || {}})) : []);      // an ally's riders beside the Company (a caravan escorted together, iq-m5-291)
    const level = Math.max(1, Math.round(party.reduce((a, p) => a + p.lv, 0) / party.length));
    const branch = res.branch != null ? res.branch : E && Array.isArray(E.out) ? E.out.findIndex(([, q]) => q.text === res.text) : null;
    const sc = {luck: res.luck, branch: branch != null && branch !== -1 ? branch : null, grade: site ? site.grade : Math.max(1, Math.min(8, Math.round(level/12))), cult: c.cultOut};
    const rv0 = c.rival; if (e.allies){ const q = RIV(g).find(z => z.id === e.allies.id); if (q) c.rival = q; }      /* (the ally names the scene's rival) */
    const v = varsFor(g, c, res, r, {dest: dest.name}), rv = c.rival;
    e.vars = {hero, cleric: v.cleric, dest: dest.name, house: v.house, rival: v.rival}; e.houseKey = c.houseKey; e.rivalId = rv ? rv.id : null; if (e.allies) c.rival = rv0;
    if (e.ferry) Object.assign(e.vars, {ferry: e.ferry.name, river: e.ferry.river});      // the map's own ferry (iq-m5-216)
    if (e.folk) Object.assign(e.vars, e.folk.vars);
    if (e.near) e.vars.near = e.near;      // the bridge being mended, or mended (iq-m5-216)
    const sd = e.again ? e.again.seed : hashSeed('scene', g.realm.seed, g.clock | 0, id, idx), gap = S.bars && !e.water ? e.again ? e.again.gap : gapFor(sd, c.terrain) : null;      // (a road somebody bars, where the land closes it in: sim/narrows.js)
    const o = {seed: sd, id, map: e.water ? (e.quay ? 'quay' : e.water === 'sea' ? 'shipdeck' : 'riverdeck') : S.map, land: Object.assign({terrain: c.terrain, region: c.region}, gap ? {gap} : null, e.ferry ? {ferry: e.ferry} : null, e.water ? {water: e.water} : null), level, ...(e.water ? {afloat: e.water} : {}), party, hpStart: Object.assign({}, hpStart),
      ...(e.spec ? {spec: e.spec, ...(e.folk ? {title: e.folk.title} : {})} : {}),
      ...(e.ferry ? {sub: `At ${e.ferry.name}, over ${e.ferry.river}, on the road to ${dest.name}`} : {}),
      luck: sc.luck, branch: sc.branch, grade: sc.grade, night: !!S.night || c.night, charter: g.charter ? {care: g.charter.care, edicts: (g.charter.edicts || []).slice()} : null,
      ...(e.mode === 'coach' && !S.place ? {ride: 'coach'} : {}),      // met by coach: the coach in the scene (sim/run.js newScene, view/sceneride.js)
      foes: id === 'waylay' && rv ? ambushParty(g, rv, level).heroes.map(h => Object.assign({kind: 'rival', n: 1, cls: h.cls, at: 'end'}, h.stolen ? {name: h.name, k: stolenK(h)} : {})) : S.foes ? S.foes(sc) : [], npcs: e.npcs || (S.npcs ? S.npcs(sc) : []), vars: Object.assign({rivalCols: rv && rv.banner ? rv.banner.cols : null}, e.vars)};      // (an ambush: the hero who holds a stolen piece by name, as strong as it makes them, sim/theft.js, 413)
    if (res.foeK) o.foeK = res.foeK;      // an ambushed guild's heroes fight at their own level against the Company's
    const pt = placePast(g, id, c.party, dayNo(g), c.wx); if (pt) Object.assign(o, pt);      /* (the talk round the scene: who was there before, what was said, sim/placetalk.js) */
    const R = resolveScene(o).result; if (e.later) e.said = R.said || []; else noteHeard(g, R.said);      /* (a sight's stop is only planned here: heard once the Company has been there, sim/sights.js sightFire) */ noteHeard(g, R.said);
    e.scene = {o, time: R.time, fought: !!R.fought, ...(R.fought && CAUSE[id] ? {end: {lost: R.lost, duelWon: R.duelWon, downed: R.downed.slice()}} : null)}; if (R.wild || 'wild' in e) e.wild = R.wild || undefined; e.halt = R.time; if (e.call) e.hp = R.hp;      /* (a squad's answer to a call keeps who went down, sim/callsquads.js) */      /* (fought: iq-m5-296, only a fight is shown as a scene) */
    if (R.fought){ res.fx = Object.assign({}, res.fx); delete res.fx.hp; res.hpOf = {};
      for (const [n, f] of Object.entries(R.hp)) res.hpOf[n] = Math.round((1 - (1 - f)*.6)*100)/100;      // bandaged and walked off a little before the next stop
      hpStart = Object.assign({}, res.hpOf); }
    if (R.duelWon != null && E && E.ok && E.bad){ const q = R.duelWon ? E.ok : E.bad; res.text = q.text; res.fx = Object.assign({}, q.fx); delete res.fx.hp; res.luck = R.duelWon ? 1 : -1; e.detour = (res.fx.detour) || 0; }
    // beaten on the road: nobody dies there; their attackers take what they can and go, and the Company comes to
    // a scene whose Company turns back (iq-m5-136: a toll it will not pay, or beaten by the toll men): it goes round by
    // another way, a real detour on the map (sim/trip.js tollRound), never walking past them
    e.turnBack = !!(S.turnBack && (S.turnBack.includes(res.branch) || (R.lost && S.backLost)));
    if (R.lost && id === 'seabeast'){ res.fx = Object.assign({}, res.fx); res.fx.mood = (res.fx.mood || 0) - .04; res.luck = -1;      // (a beast takes no purse: the crew get them below)
      res.text = res.text.replace(/\s*$/, '') + ' It knocks the whole Company flat before it slides back into the sea; the crew get them below, bruised and shaken, and the ship sails on.'; }
    else if (R.lost){ res.fx = Object.assign({}, res.fx); res.fx.gold = (res.fx.gold || 0) - 1.2; res.fx.detour = (res.fx.detour || 0) + 1.5; res.luck = -1; e.detour = res.fx.detour;
      res.text = res.text.replace(/\s*$/, '') + ` The whole Company went down; their attackers took what they could and left them. They came to an hour later, bruised and their purses lighter, and ${e.turnBack ? 'turned back to go round by another way' : e.water ? (e.quay ? 'got aboard with what was left' : 'the boat went on with them') : 'limped on'}.`; }
    // the ambush: what it brings (their purses, renown unless they were friends) or costs (sim/rivals.js AMBUSH)
    if (id === 'waylay' && rv){ const friendly = (rv.stand || 0) >= 20, ri = rankIndex(rv.rank);
      if (R.lost){ res.text = WAYLAY.lost + res.text.slice(res.text.indexOf(' The whole Company')); res.fx = Object.assign({}, res.fx, {rep: Math.round(AMBUSH.rep/2)}); }
      else { res.text = friendly ? WAYLAY.betrayed : WAYLAY.won; res.fx = {gold: 1.5, renown: friendly ? 0 : 2 + ri, rep: AMBUSH.rep, mood: friendly ? -.04 : .03}; res.luck = friendly ? 0 : 1;
        for (const h of holdersIn(rv)) res.text += ` ${h.name} is among them, and ${the(h.stolen.name)}, stolen from the Company, comes back to the «G».`; }      // (sim/theft.js, 413)
      e.vars.house = HOUSES[c.houseKey] ? HOUSES[c.houseKey].name : e.vars.house; }
    // a fight that was won: what it settles (the toll's chain stays down, the wagons are saved, the knight lives)
    if (R.fought && !R.lost && res.fightWon){ res.text = res.text.replace(/\s*$/, '') + res.fightWon.text; res.fx = Object.assign({}, res.fx); for (const [k, v] of Object.entries(res.fightWon.fx || {})) res.fx[k] = (res.fx[k] || 0) + v; res.luck = 1; }
    e.won = !R.lost; });
}
/* the same thing on the road settled another way, by the player's word (sim/roadword.js): on the same ground, with the same
   house and guild, from the hurts they had then; own is what it was settled as when they set out */
export function restage(g, T, e, res, own){ const site = T.kind === 'move' ? null : siteById(T.site), P = T.kind === 'move' ? placeById(T.dest) : null, o = own.scene.o;
  const c = ctxOf(g, 'road', {party: T.party.filter(n => g.heroes[n]), terrain: site ? site.terrain : null, region: P ? P.region : site ? regionNear(site) : null}); c.houseKey0 = own.houseKey; c.rival = RIV(g).find(q => q.id === own.rivalId) || null;
  e.res = res; e.again = {seed: o.seed, hp: o.hpStart, gap: o.land && o.land.gap}; stageScenes(g, [e], c, {id: site ? site.id : P ? P.id : 'hall', name: site ? site.name : P ? P.name : 'the hall'}, rng(hashSeed('word', o.seed, String(res.branch)))); delete e.again; }
/* how the next fight on the road is staged (sim/staging.js), worked out a few milliseconds a live frame while the Company
   is still on its way there (main.js), so setting out holds no frame for it. What a fight settles was settled as they set
   out, by the plain scene; a staging is used only where it comes to the same end in much the same time, and is the
   view's alone: a journey nobody watches never asks for one. The last few used are kept, so none comes twice running */
/* does the road run by the sea where this falls? (the camps' own measure, sim/campnight.js campLand) */
const bySea = (T, e) => { const f = e.mf != null ? e.mf : e.at, p = T.path && along(T.path, T.legs && T.legs.length ? legAt(T.legs, f).l : f); return !!p && COAST.some((b, i) => { if (!i) return false; const a = COAST[i - 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0])*dx + (p[1] - a[1])*dy)/(dx*dx + dy*dy || 1))); return Math.hypot(p[0] - a[0] - dx*t, p[1] - a[1] - dy*t) < 140; }); };
const AHEAD = {e: null, L: null, S: null, s: null};
export function stageAhead(g, dt){ const T = g && g.realm && g.realm.trip, e = T && (T.events || []).find(q => q.scene && q.scene.end && q.firedAt == null); if (!e) return false;
  if (AHEAD.e !== e) Object.assign(AHEAD, {e, S: null, L: stagesFor(e.scene.o, e.scene.o.map || 'road', fixEvents(g).staged, bySea(T, e))});
  const ms = Math.min(20, Math.max(3, (dt || 0)*150)), C = e.scene;
  try { if (!AHEAD.S){ AHEAD.s = AHEAD.L.shift(); if (!AHEAD.s){ delete C.end; return false; } AHEAD.tr = trodden(); AHEAD.S = sceneSteps(Object.assign({}, C.o, {stage: AHEAD.s}), AHEAD.tr.each); }
    if (!AHEAD.S.step(ms)) return true; const R = AHEAD.S.run.result, s = AHEAD.s; AHEAD.S = null;
    if (!sameEnd(C.end, R) || R.time > C.time + STAGE.over) return true;
    s.trod = AHEAD.tr.list(); C.o.stage = s; C.time = R.time; delete C.end; const ev = fixEvents(g); ev.staged = (ev.staged || []).concat({open: s.open, lay: s.lay, turn: s.turn}).slice(-STAGE.keep); }
  catch (x){ AHEAD.S = null; delete C.end; try { console.error('staging', x); } catch (_) {} }      /* (it is only how the scene looks: on a fault it plays as it always did) */
  return false; }
/* a scene with nobody to fight (a legend looked into), settled there and then: the first staging that asks no more of the
   hour, its time the only thing that moves (hour: a game hour's seconds) */
export function stageQuiet(g, o, R, hour){ const ev = fixEvents(g); if (R.fought || (o.foes || []).length) return R;
  for (const s of stagesFor(o, o.map, ev.staged).slice(0, 2)){ const tr = trodden(), S = sceneSteps(Object.assign({}, o, {stage: s}), tr.each); S.step(Infinity); const Q = S.run.result;
    if (Q.time > R.time + STAGE.over || Math.ceil((Q.time + 4)/hour) > Math.max(2, Math.ceil((R.time + 4)/hour))) continue;
    s.trod = tr.list(); o.stage = s; ev.staged = (ev.staged || []).concat({open: s.open, lay: s.lay, turn: s.turn}).slice(-STAGE.keep); return Object.assign({}, R, {time: Q.time}); }
  return R; }
/* somebody met again on this journey (sim/roadfolk.js): put among its events where the road is quietest, on foot or by
   coach, staged from a stream of its own so nothing else on the journey changes. Not on an errand that can't wait
   (sights.js mayStop), nor on a road that already has two things on it */
export function folkOnWay(g, events, dest, party, path, o = {}){
  if (!path || path.door || events.length > 1 || !mayStop(g, party, {mend: o.mend, carry: o.carry, raid: o.raid, hunt: o.hunt, epic: o.epic})) return events;
  const far = a => Math.min(1, ...events.map(e => Math.abs((e.mf != null ? e.mf : e.at) - a))), at = [.5, .35, .65, .25, .75].sort((a, b) => far(b) - far(a))[0], site = siteById(dest.id), P = placeById(dest.id);
  const E = fitRide([{id: 'again', at, detour: 0}], path)[0]; if (!E) return events;
  const names = (party || []).filter(n => g.heroes[n]), F = folkOn(g, {party: names, hours: path.hours || 0, coach: E.mode === 'coach', dest: dest.id, at: site ? [site.x, site.y] : ptOf(P)}); if (!F) return events;
  Object.assign(E, {spec: F.spec, npcs: F.npcs, folk: {p: F.p, ways: F.ways, town: F.town, vars: F.vars, title: F.title}, res: {text: F.text, fx: {}, luck: 1, hero: F.hero}});
  const c = ctxOf(g, 'road', {terrain: site ? site.terrain : null, region: P ? P.region : site ? regionNear(site) : null, party: names});
  stageScenes(g, [E], c, dest, rng(hashSeed('again', g.realm.seed, g.clock | 0, F.p))); events.push(E); events.sort((a, b) => (a.mf != null ? a.mf : a.at) - (b.mf != null ? b.mf : b.at)); return events; }
/* space a journey's scenes so each finishes before the next begins, and before the Company arrives (span: the whole
   journey in clock seconds, halts included) */
export function fitScenes(events, span){
  let t = 0; for (const e of events){ const want = Math.max(e.at*span, t); e.at = Math.min(.97, want/span); t = e.at*span + (e.halt || 0) + 30; }
  return events;
}
function regionNear(site){ let best = null, bd = 1e9; for (const [k, R] of regionsAt(site.x, site.y)){ const d = Math.hypot(site.x - R.at[0], site.y - R.at[1])/R.reach; if (d < bd){ bd = d; best = k; } } return best; }
/* a road event happening, part way along: effects on the trip (T.mods), the party and the guild; returns the feed line */
export function fireRoad(g, T, e){
  e.firedAt = g.clock;
  if (String(e.id || '').startsWith('arc:')){ arcRoadDone(g, e.id.slice(4), (e.res || {}).hero); T.lastEvent = {text: (e.res || {}).say || '', at: g.clock}; return null; }
  const E = eventById(e.id || e.k); if (!E) return null;
  const site = T.kind === 'move' ? null : siteById(T.site), destName = T.kind === 'move' ? (placeById(T.dest) || {}).name || 'the hall' : site.name, grade = site ? site.grade : 1;
  const P = T.kind === 'move' ? placeById(T.dest) : null, party = T.party.filter(n => g.heroes[n]);
  const r = rng(hashSeed('roadfire', T.start | 0, e.id || e.k, g.realm.seed)), c = ctxOf(g, 'road', {party, terrain: site ? site.terrain : null, region: P ? P.region : site ? regionNear(site) : null});
  const res = e.res && (!e.res.hero || party.includes(e.res.hero)) ? e.res : resolve(c, E, r), U = Math.max(4, Math.round(10*(1 + grade))), v = varsFor(g, c, res, r, {dest: destName});
  // a scene settled these when the Company set out: the same names, house and rival as were seen on the road
  if (e.vars){ Object.assign(v, {hero: e.vars.hero, cleric: e.vars.cleric, house: e.vars.house, rival: e.vars.rival}); if (e.houseKey) c.houseKey = e.houseKey; if (e.rivalId){ const q = RIV(g).find(z => z.id === e.rivalId); if (q) c.rival = q; } }
  if (e.folk){ Object.assign(v, e.folk.vars); metAgain(g, e); } else noteFolk(g, E.id, res.hero, res.branch);
  // the road's crossings (iq-m5-216, sim/roadcross.js): the ferry by its map name; a bridge found washed out remembered
  // where it was; the new bridge crossed, seen (an event planned before this build has none of these: plain words)
  Object.assign(v, {ferryOf: e.ferry ? ` of ${e.ferry.name}` : '', river: e.ferry ? e.ferry.river : 'the water', ferry: e.ferry ? e.ferry.name : 'the ferry'});
  if (E.id === 'bridge' && e.wash) noteWash(g, e.wash);
  if (E.id === 'newbridge' && e.washKey) sawMended(g, e.washKey);
  if (E.id === 'bridgemend' && e.washKey) sawMending(g, e.washKey);
  if (res.hpOf){ T.mods = T.mods || {}; const H = T.mods.hpOf = T.mods.hpOf || {}; for (const [n, f] of Object.entries(res.hpOf)) H[n] = Math.min(H[n] ?? 1, f); }
  const g0 = g.gold, rn0 = g.realm.renown || 0, md0 = party.reduce((a, n) => a + ((g.heroes[n] || {}).mood || 0), 0), dr0 = ((g.town || {}).draughts) || 0;
  const said = applyFx(g, c, res, {U, grade, T, r, v, place: null, eid: E.id});
  if (said === 'skip') return null;
  const text = fill(res.text, v); g.realm.feed.push({day: dayNo(g), text, good: res.luck > 0 || undefined, bad: res.luck < 0 || undefined}); if (g.realm.feed.length > 80) g.realm.feed.splice(0, g.realm.feed.length - 80);
  // what it came to, for the scene's closing card (view/hud.js sceneCard, iq-m5-064): the line, what was gained or lost,
  // who was hurt; read only by the view
  e.card = {text, gold: g.gold - g0, renown: (g.realm.renown || 0) - rn0, mood: party.length ? (party.reduce((a, n) => a + ((g.heroes[n] || {}).mood || 0), 0) - md0)/party.length : 0, draughts: (((g.town || {}).draughts) || 0) - dr0,
    hurt: Object.entries(res.hpOf || {}).filter(([, f]) => f < .8).map(([n]) => n), detour: Math.round((e.detour || (res.fx && res.fx.detour) || 0)*10)/10, luck: res.luck || 0, lost: e.won === false, dest: destName};
  if (e.caravan) caravanDone(g, e.won !== false);
  if (e.fire) fireDone(g, e.won !== false);      // the firebreak held, or not (R8 N-TOG)      // the caravan in, or not: the fee, the pact warmed (sim/together.js, iq-m5-291)
  if (e.won === false && !e.water){ const rob = robPack(g, hashSeed('robbed', T.start | 0, e.id || e.k)), byQ = e.waylay ? e.waylay.id : (E.id === 'rivalblock' && e.rivalId) || null;
    if (rob && rob.took.length) piecesStolen(g, rob.took, {rival: byQ, where: destName, pt: site ? [site.x, site.y] : ptOf(P)}); }      // a legendary or ancestral taken turns up again, to be won back (sim/theft.js, 413)      // (on the water nothing goes over the side for good, iq-m5-256: they take only coin)      // beaten on the road: they lose some of the pack too (sim/pack.js)
  if (e.waylay){ const q = RIV(g).find(z => z.id === e.waylay.id); if (q){ ambushAfter(g, q, e.won !== false); if (e.won !== false) ambushWonBack(g, q); } }      // (a stolen piece that guild holds, won back, sim/theft.js)
  // a rockfall, a chapel's loose flag, an old battlefield, a rumour on the road: now and then it opens a dungeon nearby
  { const pt = site ? [site.x, site.y] : ptOf(P), ro = rng(hashSeed('opens', T.start | 0, E.id, g.realm.seed));
    if (pt){ if (!openBy(g, E.id, res.luck, pt, ro) && res.fx && res.fx.rumour) openBy(g, 'rumour', res.luck, pt, ro); } }      // the ambushed guild's side: standing, a grudge, its deeds (sim/rivals.js)
  T.lastEvent = {text: E.say || '', at: g.clock}; logEv(g, 'road', E.id, text);
  return text;
}

/* ---------------------------------------------------------------- in a place (the life engine passes its helpers in K) */
/* the hourly chance of something finding one of the Company in the street */
export function streetEvent(g, L, place, H, party, K){
  if (!party.length) return; const r = rng(hashSeed('encounter', g.realm.seed, H, place)), P = placeById(place); if (!P) return;
  const c = ctxOf(g, 'street', {P, place, party, region: P.region}), T = c.D.tension; c.night = K.night(H % 24);
  if (r() >= clamp(.06*phase(g)*(1 + T.street*.15), .03, .11)){ T.street = Math.min(4, T.street + .05); return; }      // (a little livelier: .045 before, iq-m5-064)
  T.street = 0; c.hero = pick(r, party); const e = choose(c, r); if (!e) return; mark(c, e);
  const rv = RIV(g); c.rival = rv.length ? pick(r, rv) : null;
  const res = resolve(c, e, r), U = Math.max(2, Math.round(25*K.priceScale(g))), dk = pick(r, P.districts), folk = pick(r, K.FOLK[P.kind] || K.FOLK.town), v = varsFor(g, c, res, r, {d: K.districtName(dk), folk, place: P.name});
  if (res.text.includes('{rumour}')) v.rumour = K.rumourText(g, L, place, r);
  applyFx(g, c, res, {U, grade: 1, r, v, L, rec: K.placeRec(L, place), place});
  const text = fill(res.text, v); K.log(L, H, place, text, res.luck, null, res.hero); logEv(g, 'street', e.id, text);
  if (res.fx && res.fx.rumour && ptOf(P)) openBy(g, 'rumour', res.luck, ptOf(P), rng(hashSeed('rumouropen', g.realm.seed, H, place)));      // a rumour in town proves true (iq-m5-054)
  // kept for the town scene to play where it happens (sim/happen.js, view/townstage.js); takes nothing from r
  noteHappen(g, L, {at: 'street', ev: e.id, place, P, H, hero: res.hero, luck: res.luck, oi: Array.isArray(e.out) ? e.out.findIndex(q => q[1].text === res.text) : -1, dk, d: v.d, text, house: c.houseKey, rival: c.rival && c.rival.id});
}
/* a town's event of the day: at most one in each known place, about one day in three */
export function townEvent(g, L, id, P, rec, H, day, K){
  if (rec.event && rec.event.until > H) return;
  const r = rng(hashSeed('townevent', g.realm.seed, day, id)); if (r() >= .3*phase(g)) return;
  const c = ctxOf(g, 'town', {P, place: id, party: [], region: P.region}); c.D.seen = c.D.seen || {};
  const seenKey = e => 'town:' + id + ':' + e.id, ok = EVENTS.filter(e => e.at === 'town' && (!e.need || e.need(c)) && !(c.D.seen[seenKey(e)] != null && day - c.D.seen[seenKey(e)] < e.cool));
  if (!ok.length) return; const e = r.weighted(ok.map(q => [q, q.w])); c.D.seen[seenKey(e)] = day;
  const dk = pick(r, P.districts), hk = pick(r, Object.keys(HOUSES)), rv = RIV(g), rq = rv.length ? pick(r, rv) : null;
  c.d = K.districtName(dk); c.houseName = HOUSES[hk].name; c.rivalName = rq ? rq.name : 'another guild';
  rec.event = {k: e.id, until: H + 24, day}; if (e.price) rec.price = clamp(rec.price + e.price, .85, 1.25);
  const text = e.town(c); L.news.push({day, place: id, text, kind: 'event'}); if (L.news.length > 40) L.news.shift();
  logEv(g, 'town', e.id, text);
  // the feed tells it when it happens (its own hour, sim/happen.js), and only if the Company is there then
  const q = noteHappen(g, L, {at: 'town', ev: e.id, place: id, P, H, dk, d: c.d, text, house: hk, rival: rq && rq.id});
  if (q) q.tell = {good: !e.bad}; else if (L.place === id) K.feed(g, `${text} The Company is there.`, {good: !e.bad});
}

/* ---------------------------------------------------------------- feasts on their own cadence (iq-m5-042)
   The Eel Run, Harvest Home and the tale night come round by themselves (sim/places.js FEASTS; no calendar until M6's
   seasons, the user, 30 Oct). The director tells each as it starts: the town's news, the feed when the Company is there,
   and a set piece in the town (sim/happen.js 'sig:'). */
export const FEAST_LINE = {eelrun: P => `The eels run at the dark of the moon: all ${P.name} is out on the weirs with nets and lanterns.`,
  harvest: P => `${P.name} keeps its Harvest Home: the last sheaf is cut, and there is supper in the harvest barn.`,
  talltales: P => `It is tale night at the Drowned Lantern in ${P.name}: the tale room is packed to the rafters.`,
  longhunt: P => `Horns at dawn in ${P.name}: the jarl rides out on the Long Hunt into the Frostspine, and the hold's hunters with him.`,
  crowning: P => `The heralds of ${P.name} cry the crowning of the King's Lists: the top three of the board are crowned in the tiltyard this afternoon.`,
  // the second batch (iq-m5-047, sim/pastimes.js)
  courtday: P => `It is court day in ${P.name}: the Hall of Petitions opens, and the poor of the realm queue at its doors.`,
  launch: P => `The shipwrights of ${P.name} launch a new ship today: the whole port is down at the yard to see her go in.`,
  anviltrial: P => `The forgemasters of ${P.name} open the Anvil Trial: smiths from across the realm strike before the judges in the Anvil Hall.`,
  stiltraces: P => `It is a feast day in ${P.name}, and the stilt races are on across the channels and boardwalks.`,
  regatta: P => `The Grey regatta is on at ${P.name}: coracles and barges race on the river, and the banks are lined with people.`,
  wake: P => `${P.name} keeps ${saintOf(P)}'s day as its wake: a procession to the shrine, a fair on the green and a tug of war.`,
  // the houses' seats (iq-m5-189, sim/houseseats.js)
  loafmass: P => `It is Loaf Mass at ${P.name}: House Varrow blesses the first loaves of the new flour, and the whole village eats in its great hall.`,
  roadfeast: P => `House Ashcombe keeps the Wayfarers' Feast at ${P.name}: its tables are set for everyone on the road today.`,
  holdnight: P => `It is Hold Night at ${P.name}: House Morrandt drinks to everyone who held the north this year, under its banners in the great hall.`,
  longrow: P => `It is the Row Home at ${P.name}: five parishes are coming home from church by water, and every window has somebody leaning out of it.`,
  luggerday: P => `It is the Lugger Day at ${P.name}: the whole port is out on the quay, looking down the harbour, and nobody is minding the shops.`,
  flockfair: P => `It is the Flock Fair at ${P.name}: every flock on the Downs is in the street, and the bells can be heard from the next hill.`,
  // the lasting places' own (iq-m5-189, sim/pursuits1.js)
  furnace: P => `It is Furnace Night in ${P.name}: the great furnace is relit, iron runs through the square, and the bold walk the fire-path.`,
  lowwater: P => `The water is down at ${P.name}: the bell boatman can row out into the drowned tower's top room until it comes back.`,
  hedgelay: P => `It is the hedge-laying match at ${P.name}: the whole village is out along the lanes with billhooks and stakes.`,
  drovers: P => `The drovers are in at ${P.name} with their herds from the north: the drove yard and the inn are full tonight.`,
  moontide: P => `The moon tide is out at ${P.name}: the sands lie bare and the cove goes beachcombing with lanterns.`};
export function feastHour(g, L, H, K){
  if (L.feastH === H) return; L.feastH = H;
  for (const q of feastsAhead(g.realm.seed, H, 1)){ if (q.start !== H) continue; const P = placeById(q.place); if (!P) continue;
    const here = L.place === q.place; if (!here && !L.places[q.place]) continue;      // only the places the guild knows hear of it
    const text = FEAST_LINE[q.k](P); L.news.push({day: Math.floor(H/24), place: q.place, text, kind: 'feast'}); if (L.news.length > 40) L.news.shift();
    logEv(g, 'feast', q.k, text);
    noteHappen(g, L, {at: 'sig', ev: q.k, place: q.place, P, H, text});
    if (here) K.feed(g, `${text} The Company is there.`, {good: true}); }
}

/* ---------------------------------------------------------------- effects */
function varsFor(g, c, res, r, extra){
  const cl = c.party.find(n => (g.heroes[n] || {}).cls === 'cleric') || c.party.find(n => isHealer((g.heroes[n] || {}).cls)) || c.party.find(n => like((g.heroes[n] || {}).cls, ['cleric'])), houseKey = c.houseKey0 || pick(r, Object.keys(HOUSES)), rv = c.rival || (RIV(g).length ? pick(r, RIV(g)) : null);
  c.houseKey = houseKey; c.rival = rv;
  return Object.assign({hero: res.hero || 'one of the Company', cleric: cl || res.hero || 'the Company', house: HOUSES[houseKey].name, rival: rv ? rv.name : 'another guild', place: c.P ? c.P.name : ''}, extra || {});
}
/* fx: mood (the party), heroMood, gold (units of U; negative pays, never below nothing), renown (× grade), regard (the
   place), rep (a noble house), stand (a rival), cult (threat), hp (the party arrives hurt: the least of), detour (hours),
   pot (draughts carried), buyPot (draughts bought), rumour, master, book */
function applyFx(g, c, res, o){
  const F = res.fx, party = c.party.filter(n => g.heroes[n]), R = g.realm;
  if (F.master){ offerMaster(g, 'road', o.v.dest); return 'skip'; }
  if (F.book){ gainBook(g, rng(hashSeed('roadbook', (o.T && o.T.start) | 0, g.realm.seed)), `A hermit on the road to ${o.v.dest}`); return 'skip'; }
  if (F.mood) for (const n of party) g.heroes[n].mood = clamp((g.heroes[n].mood || 0) + F.mood, -1, 1);
  if (F.heroMood && res.hero && g.heroes[res.hero]) g.heroes[res.hero].mood = clamp((g.heroes[res.hero].mood || 0) + F.heroMood, -1, 1);
  if (F.gold){ const v = Math.round(F.gold*o.U*(F.gold < 0 && o.eid === 'toll' && companyKeeps(g, 'caravanSeal') ? 1 - KEEP_POWERS.k_caravanseal[5][0] : 1)),      /* (the Caravan-Master's Seal: a toll cheaper, R8 G24) */ paid = v < 0 ? -Math.min(g.gold, -v) : v; move(g, paid, 'quests', 'other'); o.v.gold = Math.abs(paid); if (o.L && o.L.tally) o.L.tally.gold += paid; }
  if (F.renown) R.renown = (R.renown || 0) + F.renown*Math.max(1, o.grade);
  if (F.regard && o.rec) addRegard(o.rec, F.regard);
  if (F.rep) addRep(g, c.houseKey, F.rep, 'event');
  if (F.stand && c.rival) touchRival(g, c.rival, (res.evId === 'rivalcamp' || res.evId === 'rivals') ? 0 : Math.min(1, F.stand),      /* (iq-m5-395: a courtesy a sliver at most) */      /* (a fire shared or a nod in passing is a courtesy: no regard, iq-m5-334m) */ c.at === 'road' ? 'road' : 'town', RIVAL_MEET[res.evId] || (c.at === 'road' ? 'Met the Company on the road.' : 'Met the Company in town.'));      // remembered (sim/rivals.js)
  if (F.cult) shiftThreat(g, F.cult, 'event');
  if (o.T){ const T = o.T; T.mods = T.mods || {};
    if (F.hp) T.mods.hp = Math.min(T.mods.hp || 1, F.hp);
    if (F.pot) T.mods.pot = Math.max(-2, (T.mods.pot || 0) + F.pot);
    if (F.buyPot){ const cost = Math.max(4, Math.round(12*(1 + o.grade))); if (g.gold >= cost){ spend(g, cost, 'purchases'); T.mods.pot = (T.mods.pot || 0) + F.buyPot; } } }
  if (F.rumour && R.feed){ /* the rumour itself is told by the life engine in town; on the road it is part of the line */ }
  return null;
}
function logEv(g, at, id, text){ if (id === 'toll' && /^TALKED THEM DOWN/.test(text || '')) markDeed(g, 'toll');      // the Book of Deeds (iq-m5-191)
  const D = fixEvents(g); D.log.push({day: dayNo(g), at, id, text}); if (D.log.length > 60) D.log.splice(0, D.log.length - 60); }
