/* Cities, towns and villages as places you walk into (iq-m5-017; planned as real towns in iq-m5-019). Each is laid out
   from its place in sim/world.js the way a medieval town grew: roads come in at the gates and become the main streets,
   wide and lined with lamps (and, in a capital, trees), that meet at the market square; side streets run off them and
   narrow lanes behind. The square is open in the middle (a fountain in a capital or a port, a market cross or a well
   elsewhere), the stalls round its edges. Houses stand on burgage plots: a narrow front on the street, the yard behind
   (vegetables, a shed, a woodpile, washing, hens, a privy, a fruit tree), so every block has open ground inside. The
   temple has its own little square and churchyard; the castle stands in its own bailey; the noble houses have big plots
   and walled gardens; the poor quarter is packed; smithies and stables keep to the gates; the docks have quays, cranes
   and cargo. Greens, gardens and orchards inside, fields with hedgerows, orchards and a windmill outside the walls.
   Street furniture and yard things are drawn in 3D (view/propart.js). The people are the place's own (population in
   sim/life.js) going about their day; the Company walks to whatever it is doing (lifeNow). Cosmetic only: reads the
   guild, never changes it; the layout is seeded by the place so it never changes.
   Interface (main.js): new CityMap(placeId); .place; sync(g, away); tick(g, dt); view(g); pan(sx, sy); cam; L. */
import { Chatter, bubbleOn, TALKY, CHAT, remark, stillHeard, idleLife } from './chatter.js';      /* several talks at once (24 Dec) */
import { isTrue, keepTrue } from '../sim/talktruth.js';      /* a line is true when it shows */
import { EVERY, guildLine, ctxOf } from '../sim/everyday.js';
import { groupLine } from '../sim/talkhook.js';      /* what other guilds say of what just happened (TK7) */      /* everyday small talk (TK, iq-m5-307) */
import { WD, watchMap } from '../sim/watchdog.js';
import { folkLook, COMMON } from './folklook.js';
import { keeperMarks } from '../sim/keepers.js';      // the marks over heads (iq-m5-111)
import { dressTown, townStage, seasonTown } from './guildlivery.js';      /* the guild's colours seen in the town (iq-m5-345) */
import { guildCols, heraldryOf, heraldryKey } from '../sim/livery.js';      // a chapter house in the guild's colours and banner (iq-m5-066e)
import { CHAPTER_PEOPLE } from '../sim/chapter.js';
import { heroChat, heroExchange, folkMood, followOn } from '../sim/chitchat.js';
import { raidedNow } from '../sim/changes.js';
import { T } from '../sim/dungeon.js';
import { findPath, passable, WALK } from '../sim/path.js';
import { rng, hashSeed } from '../sim/rng.js';
import { outskirts209 } from './outskirts209.js';      // the fen's peat and withies, the Reach's old workings round their towns (iq-m5-209)
import { townDress } from './more/town.js';      // twice the art (15 Dec): the towns' new pieces, placed view-only after the layout
import { injured } from '../sim/hall.js';
import { upAgain } from '../sim/company.js';
import { DAY, HOUR, weatherAt } from '../sim/realm.js';
import { gathering, HOUSES } from '../sim/houses.js';
import { PLACES, SERVICES, placeById, HIDDEN_PLACES, NORTH_PLACES } from '../sim/world.js';
import { population, lifeNow } from '../sim/life.js';
import { speak, actSay, freshPick } from '../sim/voices.js';
import { seasonTag, makeSpec, painted, isPainted, shadeOf, tallOf, paintStep, standIn, spreads, RANGE_SPREAD } from './buildart.js';
/* a house on the screen itself still a plain box while its painting goes on a slice a frame (the user's iPhone in Highmoor, 12 Dec:
   "many houses drawn as flat beige boxes"): its slices go on to STAND_RUSH.ms into the frame, not 9, so it is up in about
   half the time; those off the screen keep to 9 (iq-m5-404) */
/* the atlas's placement rules on the towns' pieces (place4, 21 Dec; the user: "All items"): off only to compare */
export const TOWN_RULES = {on: true};
export const STAND_RUSH = globalThis.__IQ_STANDRUSH = {on: true, ms: 15};
import { art, artSteps, artReady, cartArt, cartReady, cartSteps } from './propart.js';
import { META } from '../gfx/atlas-meta.js';
import { happenNow } from '../sim/happen.js';
let itemIcon = () => 'ic_sword', notable = () => []; if (typeof document !== 'undefined'){ import('./gearart.js').then(m => { itemIcon = m.itemIcon; }).catch(() => {}); import('../sim/display.js').then(m => { notable = m.notable; }).catch(() => {}); }      // (the item icons and the goods on show: browser only and late, the layout is also built in node and display.js reads the services, which read the towns)
import { epithetHere, withEpithet } from '../sim/epithets.js';
import { friendAt } from '../sim/friends.js';
import { lapLayer, floating } from './waterlap.js';
import { footOf, lightSpec, lightOf, as3d, inside3d, entry, faced, rotsToward, rotToward, frontOf, DIRS, rotOf as rotOfC, lookOf as lookOfC } from '../world/catalogue.js';
import { placer, keepLedger } from '../world/place.js';
import { EAT_ROOMS, WOOD_OF, woodLook, backBar, smallTable, booth } from '../world/eatrooms.js';
import { SEATY } from '../world/placerules.js';      // (place4: no wild piece left at a seat's front)
import { townFlora, scorchedAt, placeState, seasonOf, NEW_FOR, SEASON, styleOf, PLACE_STYLE } from '../world/rules.js';
import { woodOfStyle } from './longprops.js';      /* (the long pieces in the town's own wood, U9 in R1) */
import { placeWork, planWorks, worksKey, WORK_KINDS } from '../world/works.js';
import { GROW, SIDES, coreOf, growSides, noteGrowth } from '../world/grow.js';
import { warmGround, bankLine, setGroundSnow } from './ground.js';
import { snowNow } from './snowlie.js';
import { TownStage, holdLantern, rider } from './townstage.js';
import { mootPitches } from '../sim/moot.js';
import { FootLife, whoIsHere, companyUp } from './footlife.js';
import { Fleet, FLEET } from './fleet.js';
import { LiftBridge } from './liftbridge.js';
import { breachOf, digOf, cultMood } from '../sim/newplaces.js';
import { squiresFor } from './squireview.js'; import { folkIn } from '../sim/roadfolk.js';
import { OUT, outTags } from './outtags.js';
import { turnTo } from './steady.js';
import { settingsOf, isPhone } from './saver.js';      // TOWN CROWDS: FEWER on a phone (iq-m5-406)
import { perfStep, beginPerf, endPerf, attendArrive, tradeGoal, tradeArrive, perfWords, nameOf, keeperStep, staffGoal, lightsHour, isOpen, hoursOf, settleStaff, shutNow, choreGoal, passGoal, nearCell } from './perform.js';
import { ownHour } from './quarterday.js';
import { USE_TUNE, leanOf, noteUse } from '../world/uses.js';      // the furniture in use (iq-m5-155)      // doing what they say (iq-m5-083)
import { crowdStep, CROWD } from './crowd.js';
import { SIT, seatBook, book as bookSeat, land, rise, unseat, seatStep, sweep } from './seating.js';
import { beginLeave, beginArrive, cancelLeave, leaveTick } from './leave.js';      // leaving together by the gate, and coming in by it (iq-m5-194)
import { lettingGo } from '../sim/dismiss.js';      // a hero let go walks out by the way in (iq-m5-280, view only)
import { BUILDINGS, sigBuildings, YARD_SIZE, feastAt } from '../sim/places.js';
import { PLACE_SIGS } from '../sim/newplaces.js';      // the north's places (M6.7, iq-m5-352)
import { districtOf, DISTRICT_BLD } from '../sim/districts.js';
import { identityOf, buildingLook, stallLook, stallV, FITTINGS, INN_NAMES, TAV_NAMES, fitKey } from '../world/identity.js';
import { guildPole, liveryCloth } from './bannerart.js';
import { northTown, groundOf, northOwn } from './northtown.js';
import { northLook } from './folklook.js';
import { NORTH_WALL } from './wallart.js';
import { dressBounds, boundLand, planRampart, towerOwn } from './bounds.js';      // the north's towns laid out their own way (M6.7, iq-m5-352)      // the guild's banner by its great works in a town (iq-m5-341)
/* a prosperous town (iq-m5-341): stalls a step on its square, homes in its grown quarter, visitors drawn in, by step */
export const PROSPER_STALLS = .06, PROSPER_HOMES = [0, 6, 12, 18], PROSPER_FOLK = [0, 4, 8, 12];      // each place's own inns, taverns, markets and frontages (iq-m5-269)

const FK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5, ring: 9};      // ring: a round market's flags, laid in rings (view/ground.js)
/* the round market (the user, 30 Oct: "yes build the round market too"): the capital and the big port lay their market
   out as a round plaza instead of a square: flags laid in rings round the centrepiece with a kerb of dark setts at the
   rim (view/ground.js), the main streets coming in on its four radii and kept clear, the frontage standing back on an
   octagon (a house across each corner, a lane behind it, never wall to wall), 8 to 12 stalls, booths and market carts on
   a ring between the centrepiece and the rim, each facing the middle (so every side of them shows round the ring), the
   goods stacked behind them, benches facing the fountain, lamps round the rim. R: the plaza's radius in cells; m: the
   cobbled ground between the rim and the frontage at the streets' mouths; ring: the stalls' radius; n: how many stand on
   it; centre: the centrepiece (a port's market cross stands beside its fountain); odd: the plaza is centred on a cell
   (an odd centrepiece) rather than on a corner. Everything else in a town stays as it was */
export const ROUND = {capital: {R: 9, m: 4, ring: 6.9, n: 12, centre: 'fountain_grand', odd: false},
  port: {R: 9, m: 4, ring: 6.8, n: 10, centre: 'fountain', cross: true, odd: true}};      // (the port's a cell wider since iq-m5-053, its streets' way in wider)
/* which places have one: a capital, and a port of the bigger sort (size 4 and up); never a camp, a fair or a place that
   comes and goes; the market square stays square everywhere else */
export const roundOf = P => !P || P.dyn ? null : P.kind === 'capital' ? ROUND.capital : P.kind === 'port' && (P.size || 0) >= 4 ? ROUND.port : null;
/* each place's size in cells (iq-m5-053: about a quarter bigger again, so the streets at twice their old widths leave the
   quarters, plots and yards the room they had) */
/* a place grown past its kind's size (iq-m5-076b, the World Builder's standing rule: when buildings grow the place grows,
   so no place loses a work it was offered: Fenwick lost its gatehouse and craft hall to 076's roomier inn) */
/* the still frame in the towns (iq-m5-403; the user, 12 Dec: "prevent redrawing fixed assets"): while the camera stands,
   the streets, the buildings and the stalls are painted once and only what moves is painted again (view/stillframe.js);
   a square too busy to patch draws as before for a while (STILL.busy). Off: every frame drawn whole, as before */
export const TOWN_STILL = {on: false};      /* (iq-m5-403) measured on a phone-speed probe: a busy town gains nothing from the still frame (people move everywhere) and the far zoom lost; the ground stays baked once in chunks */
export const PLACE_SIZE = {fenwick: 88, town: 130, ashby: 93, gullhaven: 86, hrimgard: 148, coldwater: 85, saltmere: 232, unfoot: 60, halfspan: 90, cocklewick: 90, curlewsend: 90, bitternlode: 76, hawsermouth: 212, alderstand: 134, boomgate: 126, haulover: 92, halfsteeple: 92, tarhallow: 92};      // (iq-m5-115: Greywater, Ashby, Gullhaven and Hrimgard grown round their bigger gathering places, so every work they were offered still fits; iq-m5-143: Coldwater, Fenwick and Saltmere a little more round their bigger shops, so every work and district building keeps to the core; Fenwick laid out afresh at 84, the size at which its bigger inn leaves every work room: tools/police/world.mjs keep76b, growth)      // (84 to 88, iq-m5-086: room round its shrine and its own buildings, and every work kept)
const SIZE = {capital: 352, port: 228, mining: 212, hold: 140, stilt: 110, town: 122, village: 78, camp: 48, fair: 48};
/* the great cities (the user, 30 Oct: "the capital or larger cities can be larger than you'd think ... being expansive is
   good and creates a sense of awe when visiting"): Highmoor a metropolis of quarters, each reading differently (the old
   town inside its inner wall round the round market, the palace in its bailey over its own square, the cathedral and its
   square, the merchants' tall houses and guild halls, the craftsmen's yards, the poor quarter over the river, the park
   and its lake, suburbs along the roads beyond the great gatehouses), the Sallow through it under three bridges;
   Saltmere and Cinderhold a third bigger, each in its own character (a harbour of long quays with a lighthouse on its
   mole and a shipyard, sailors' lanes and a merchants' hill; Cinderhold on terraces stepping down from the mine heads,
   its foundries smoking, its miners' rows and the mining guilds' hall). m: the ground outside the walls (suburbs and
   fields); river: where the river runs (a fraction down the town) and its width; inner: the old town's wall (its half
   size about the market); castle: the bailey; many: how many of each a city this size has. Only the lasting capital,
   the big port and the mining town (never a camp, a fair or a place that comes and goes) */
const METRO = {
  capital: {m: 32, river: [.8, 7], inner: [36, 34, 31], castle: [44, 30], keep: [24, 14], temple: [24, 16, 12, 10], gardens: [40, 26], fields: 30, mills: 2,
    many: {tavern: 6, smithy: 4, guild: 6, inn: 4, manor: 5, shrine: 2, bakery: 3, apothecary: 2, tailor: 2, jeweller: 2, bathhouse: 2, stables: 3, barracks: 2, tradepost: 2, armoury: 2, arms: 2}},
  port: {m: 16, shore: 30, piers0: 14, stores: 10, fields: 18, mills: 1, many: {tavern: 5, guild: 3, inn: 3, bakery: 2, apothecary: 2, smithy: 2, tradepost: 2, jeweller: 2, bank: 1}},
  mining: {m: 16, cliff: 16, mines: 3, terraces: [.34, .62], fields: 16, many: {tavern: 4, smithy: 3, guild: 2, forge: 3, inn: 2, bakery: 2, armoury: 2, bathhouse: 2, barracks: 2}}};
export const metroOf = P => !P || P.dyn ? null : METRO[P.kind] || null;
/* the rivers through the lasting towns that are not the capital's (round 6, 31 Oct: the map and the town agree, the
   user's two river mismatches fixed): edge, a river along the town's south edge (Greywater's Grey, wide and slow;
   Coldwater's young Grey, rising in the hills just west of the village); through, a river down the town from the foot
   of the cliff, a little east of the square (Cinderhold's young Sallow, rising under the mine heads). w: its width in
   cells; off: how far east of the square's side it runs; mat: its stone bridges' stone (0 dressed, 2 dark, 3 pale). The
   capital's Sallow is METRO's. Every street that crosses a river crosses on a bridge (bridges below) */
export const TOWN_RIVER = {town: {edge: 's', w: 6, mat: 0}, coldwater: {edge: 's', w: 4, mat: 0}, cinderhold: {through: 'y', w: 5, off: 9, mat: 2}, driftholm: {edge: 's', w: 6, mat: 0}, sallowbar: {through: 'y', w: 5, off: 3, mat: 0, lift: true},      /* (the raft town moored on the Slowwater, iq-m5-343) */
  halfspan: {edge: 's', w: 22, back: 29, mat: 3, half: 10}};      /* back: how far in from the edge its water starts; half: a great bridge that fell in the middle, the market on the half that stands, so many cells out (halfSpan below) */
/* a village's river: its first row of water at a column */
const bankRow = (R, H, x) => H - (R.back || 10) + Math.round(Math.sin(x*.15 + 1)*1.1);
export const townRiver = P => !P || P.dyn ? null : TOWN_RIVER[P.id] || (metroOf(P) && metroOf(P).river ? {edge: 's', w: metroOf(P).river[1], mat: 3, metro: true} : null);
/* street widths in cells by the kind of place (the user, 30 Oct: "for cities the walkways can be larger, not cramped and
   small alleyways"): [main, side, lane]. A cell is about a person's stride across: a main street carries carts both ways
   with lamps, trees and people walking beside them; a side street a cart and people walking; a lane, behind yards and
   through blocks, two people passing. No street, side street or lane is ever a one-cell slot. Doubled (the user's point
   12, 31 Oct: "double all the walking paths, they are still cramped"): a capital's avenues twelve cells across, a town's
   main street eight, every side street six and every lane four, so carts pass with room to spare and people walk
   beside them, never squeezed */
/* the main streets wander between the square and their gates (iq-m5-403); off: laid out straight, as before */
export const STREET_BEND = {on: true, hold: 14, keep: .9, big: true, guard: false, flat: ['cragfoot', 'gullhaven', 'hrimgard', 'coldwater', 'halfspan', 'orrinsrest', 'sarsencross'],
  amp: {chalkminster: 3, bellwether: 2.4, dewpond: 2.3, ramsfold: 1.2, ambermouth: 2, cinderhold: 2, bellherm: 1, fenwick: 1, kingsneck: 1, merefrost: 1, guildmoot: 1, merchantsrise: 1, sallowbar: 1, stoneacre: 1, turfstead: 1, wolfskin: 1, woodwards: 1, lightswatch: 2, hawsermouth: 5, marramstaithe: 2.6, cocklewick: .8, curlewsend: 2.2, boomgate: .7, haulover: .8, halfsteeple: 1.6, tarhallow: 1.8}};
/* (iq-m5-404: the great cities wander too, and a town is laid out once, not twice: guard off, the second straight layout
   kept only for a town whose wandering streets would leave out one of its services (bendMiss). The few places where a
   wandering street cost more than a tenth of the homes sway a cell (amp) or keep straight (flat); tools/police/towns403.mjs
   streets() holds every lasting place to it, so a phone opens a town in the time it took before streets wandered) */
export const STREETW = {capital: [12, 6, 4], port: [10, 6, 4], mining: [10, 6, 4], town: [8, 6, 4], hold: [8, 6, 4], stilt: [6, 5, 4], canal: [9, 7, 5], village: [6, 5, 4], camp: [5, 5, 4], fair: [5, 5, 4]};
/* the open places laid out by hand ('open'), the castle ('keep'); everything else is a building on a plot */
const NEED = {market: 'open', arena: 'open', docks: 'open', mine: 'open', board: 'open', stage: 'open', castle: 'keep', fishmarket: 'open', gardens: 'open', cemetery: 'open'};
/* how many of each a city has: the capital has more than one of the busy kinds */
const MANY = {capital: {tavern: 3, smithy: 2, guild: 4, inn: 2, manor: 3, shrine: 1}, port: {tavern: 3, guild: 2, inn: 2}, mining: {tavern: 2, smithy: 2, guild: 2}, hold: {}, stilt: {tavern: 2}, town: {}, village: {}, camp: {}, fair: {}};
/* the inns' and taverns' old names now live with each place's own looks (src/world/identity.js INN_NAMES, TAV_NAMES, houseName) */
const TEMPLE_NAMES = {capital: 'The Cathedral of Dawn', port: 'The Sea Chapel', mining: 'The Forge Temple', hold: 'The Hall of the Cold Saints', stilt: 'The Drowned Chapel', town: 'Temple', village: 'Shrine', camp: 'Field shrine', fair: 'Field shrine'};
/* a camp's and a fair's tents and grounds */
const CAMP_NAMES = {inn: 'Mess tent', tavern: 'Ale tent', barracks: 'Barracks tent', arms: 'Armoury tent', smithy: 'Farrier\'s tent', shrine: 'Field shrine', temple: 'Field shrine', tradepost: 'Trading post',
  market: 'Market', stage: 'The stage', arena: 'The ring', board: 'Notice board', stables: 'Horse lines', apothecary: 'Herb tent', armoury: 'Armourer\'s tent', bakery: 'Bake tent', tailor: 'Tailor\'s tent'};
/* Greywater's buildings keep the tag ids its shop sheets open by */
const GREYWATER_IDS = {tavern: 'tavern', market: 'merchant', temple: 'temple', stables: 'stables', board: 'board'};
const GREYWATER_NAMES = {tavern: 'The Drowned Lantern', merchant: 'Merchant', temple: 'Temple', stables: 'Stables', board: 'Notice board', inn: 'The Grey Heron'};
/* the square, the main streets' width and the plots of each quarter: front (along the street), depth of the house,
   depth of the yard behind it, and how often a gap (a passage to the yards) is left between houses */
const SQUARE = {capital: [28, 22], port: [22, 18], mining: [19, 16], hold: [18, 15], town: [19, 15], stilt: [15, 13], village: [13, 11]};      // (iq-m5-053: grown with the streets that meet them)
/* (gw: the passage left between two houses, never under two cells, so it reads as a way through or a yard, not a slot) */
const PLOT = {poor: {f: [4, 5], d: [4, 5], y: [1, 2], gap: .15, gw: [3, 4]}, mid: {f: [5, 7], d: [4, 6], y: [2, 6], gap: .5, gw: [3, 5]}, noble: {f: [7, 9], d: [6, 7], y: [3, 6], gap: .8, gw: [3, 5]},
  village: {f: [5, 7], d: [4, 5], y: [3, 6], gap: .95, gw: [3, 6]}, stilt: {f: [4, 6], d: [4, 5], y: [1, 1], gap: 1, gw: [3, 6]}, hold: {f: [6, 8], d: [5, 6], y: [2, 4], gap: .6, gw: [3, 5]},      // (gw a step wider since iq-m5-053)
  // the great cities' quarters (METRO): the old town packed close in its wall, the merchants' tall narrow houses deep on
  // their plots, the craftsmen's workshops with working yards, sailors' cottages by the harbour, miners' rows under the
  // mine heads, the suburbs' cottages with long gardens along the roads out
  old: {f: [4, 6], d: [5, 6], y: [1, 3], gap: .3, gw: [3, 4]}, merchant: {f: [5, 6], d: [6, 7], y: [2, 5], gap: .35, gw: [3, 5]}, craft: {f: [5, 7], d: [5, 6], y: [3, 5], gap: .45, gw: [3, 5]},
  north: {f: [4, 5], d: [4, 5], y: [1, 4], gap: .85, gw: [2, 4]},      // (the north's cottages, huts and tents: small, set apart, iq-m5-352)
  sailor: {f: [4, 5], d: [4, 5], y: [1, 2], gap: .25, gw: [3, 4]}, miner: {f: [4, 5], d: [4, 5], y: [1, 2], gap: .2, gw: [3, 4]}, suburb: {f: [5, 7], d: [4, 5], y: [4, 7], gap: .6, gw: [3, 6]}};
/* how many storeys a house of a quarter stands (the merchants' and the merchants' hill's three; the rest as the place's
   kind has it); and which quarters build poor or rich */
const QST = {merchant: 3, noble: 3}, QPOOR = {poor: 1, sailor: 1, miner: 1};
/* each service's building: [front, depth] and where it wants to be (r: the street's rank 0 lane..4 the square; near: a
   place to be close to, k how much) */
const SVC = {inn: [20, 15, {r: [0, 1, 2, 5, 6], near: 'gate', k: .15}], tavern: [18, 14, {r: [1, 3, 4, 3, 4]}], smithy: [12, 10, {r: [1, 3, 3, 3, -4], near: 'gate', k: .5}],
  forge: [15, 11, {r: [0, 3, 3, 3, -4], near: 'mines', k: .6}], arms: [14, 10, {r: [0, 1, 3, 4, 2], near: 'castle', k: .4}], library: [13, 10, {r: [0, 1, 3, 4, 4], near: 'temple', k: .3}],
  guild: [15, 12, {r: [0, 0, 2, 6, 3], near: 'guildrow', k: .3}], stables: [11, 8, {r: [1, 3, 3, 3, -4], near: 'gate', k: .6}], apothecary: [9, 9, {r: [1, 2, 3, 4, 5]}],
  jeweller: [9, 8, {r: [0, 0, 1, 4, 6]}], bathhouse: [11, 9, {r: [1, 3, 4, 3, 1]}], poorhouse: [8, 6, {r: [1, 3, 4, 2, 0], near: 'poor', k: .6}],
  barracks: [9, 7, {r: [0, 1, 3, 4, 1], near: 'gate', k: .5}], tradepost: [13, 10, {r: [0, 1, 3, 4, 3], near: 'trade', k: .5}], armoury: [12, 10, {r: [0, 2, 3, 4, 3], near: 'gate', k: .3}],
  spa: [12, 10, {r: [1, 3, 4, 3, 2]}], tailor: [9, 9, {r: [0, 2, 3, 4, 5]}], bakery: [10, 9, {r: [1, 3, 4, 4, 3]}], bank: [11, 10, {r: [0, 0, 1, 4, 6]}],
  market: [14, 10, {r: [0, 0, 0, 1, 9]}], longhouse: [21, 12, {r: [0, 0, 2, 4, 5]}], shrine: [6, 6, {r: [1, 2, 3, 3, 2]}], temple: [17, 13, {r: [0, 1, 3, 4, 5]}],
  manor: [11, 8, {r: [1, 2, 4, 3, 1], near: 'noble', k: .5}], store: [8, 7, {r: [0, 1, 3, 3, 0], near: 'water', k: .5}],
  // the signatures' own buildings (iq-m5-042, sim/places.js BUILDINGS): the night fish market's hall by the water, the
  // eel weirs on the channels, the tale room and the parlour on busy streets, a harvest barn, a fortune-teller's tent
  fishhall: [16, 10, {r: [0, 1, 3, 4, 2], near: 'water', k: .6}], weirs: [8, 6, {r: [1, 3, 3, 3, 1], near: 'water', k: .8}], taleroom: [11, 9, {r: [1, 3, 4, 4, 3], near: 'tavern', k: 1}],
  parlour: [10, 8, {r: [1, 3, 4, 4, 3], near: 'inn', k: 1}], barn: [9, 7, {r: [1, 2, 3, 3, 1]}], fortune: [6, 5, {r: [1, 2, 3, 3, 3]}],
  // part 2 (iq-m5-043): the deep seam's pithead by the mine heads, the hunt lodge by the gate the hunt rides out of, the
  // King's tiltyard on a main street below the castle
  pithead: [9, 7, {r: [1, 3, 3, 3, -4], near: 'mines', k: .8}], lodge: [10, 7, {r: [1, 3, 3, 3, 1], near: 'gate', k: .6}], tiltyard: [18, 12, {r: [0, 1, 3, 4, 2], near: 'castle', k: .5}],      // (round 6: open-air lists with stands, not a hall)
  // the second batch (iq-m5-047): the Hall of Petitions below the castle, the shipwrights' yard and the boathouses by the
  // water, the Anvil Hall by the forges, the saga-house and the church house on the main streets, the huts, folds and
  // barns of the villages out on the lanes towards the edge, the prize ring on a fair's clearing
  courthall: [12, 9, {r: [0, 1, 3, 4, 3], near: 'castle', k: .5}], shipwrights: [12, 8, {r: [0, 1, 3, 3, 1], near: 'wet', k: 2.5}], anvilhall: [11, 8, {r: [0, 2, 3, 4, 3], near: 'mines', k: .5}],
  sagahouse: [11, 9, {r: [1, 3, 3, 3, 2]}], stiltloft: [7, 6, {r: [1, 3, 3, 3, 1], near: 'water', k: .7}], boathouse: [9, 6, {r: [1, 3, 3, 3, 1], near: 'water', k: 1}],
  watchhut: [5, 5, {r: [3, 3, 2, 1, 0]}], coltbarn: [8, 6, {r: [2, 3, 3, 2, 0], near: 'gate', k: .4}], wisphouse: [5, 5, {r: [3, 3, 2, 1, 0]}], bothy: [6, 5, {r: [3, 3, 2, 1, 0]}],
  fold: [6, 5, {r: [3, 3, 2, 1, 0], near: 'gate', k: .4}], lifeboathouse: [7, 5, {r: [2, 3, 3, 2, 0], near: 'wet', k: 2.5}], churchhouse: [11, 8, {r: [1, 2, 3, 3, 3]}], prizebooth: [7, 6, {r: [1, 2, 3, 3, 3]}],
  // the houses' seats (iq-m5-189): the house's great hall near its manor's grounds, on the green's street
  seathall: [12, 8, {r: [1, 2, 4, 3, 2], near: 'noble', k: .8}],
  // the third batch (iq-m5-189): the rolls room by the library, the Rag Court in the poor quarter, the smack-masters' house,
  // the Customs House, the bell boatman's, the driftwood store, the ice-fishers' hut and the sluice house at the water
  // (wet), the Cutters' Hall and the furnace house by the mines (a great city's foundries, QNEAR), the knot-cord house
  // by the temple, the militia hall near the square, the drove yard and the carters' yard by the gate the herds and carts
  // come in at, the refuge by the gate to the pass; the lawspeaker's house, the hedgers' shed, the herb-wife's cottage
  // and the cliff-men's hut out towards the edge; a fair's and a camp's tents (their size from the camp's own layout)
  rollsroom: [11, 8, {r: [0, 1, 3, 4, 3], near: 'library', k: .8}], ragcourt: [9, 7, {r: [2, 3, 3, 1, 0], near: 'poor', k: 1}], smackhouse: [8, 6, {r: [1, 3, 3, 3, 1], near: 'wet', k: 2.5}],
  customhouse: [9, 7, {r: [0, 1, 3, 4, 2], near: 'wet', k: 2}], cuttershall: [10, 8, {r: [0, 2, 3, 4, 3], near: 'mines', k: .5}], furnacehouse: [10, 8, {r: [0, 2, 3, 4, 2], near: 'mines', k: .6}],
  icehut: [6, 5, {r: [3, 3, 2, 1, 0], near: 'wet', k: 2.5}], lawhouse: [11, 8, {r: [1, 2, 3, 3, 2]}], cordhouse: [7, 6, {r: [1, 2, 3, 3, 2], near: 'temple', k: .8}], bellhut: [6, 5, {r: [2, 3, 3, 2, 0], near: 'wet', k: 2.5}],
  militiahall: [12, 9, {r: [1, 2, 3, 4, 3], near: 'square', k: .3}], sluicehouse: [7, 5, {r: [2, 3, 3, 2, 0], near: 'wet', k: 2.5, out: 1}], hedgeshed: [8, 5, {r: [3, 3, 2, 1, 0], out: 1}],
  droveyard: [7, 5, {r: [2, 3, 3, 2, 0], near: 'gate', k: .6, out: 1}], reedstore: [9, 5, {r: [2, 3, 3, 2, 0], near: 'water', k: .5, out: 1}], herbhouse: [6, 5, {r: [3, 3, 2, 1, 0], out: 1}], cartyard: [7, 5, {r: [2, 3, 3, 2, 0], near: 'gate', k: .6, out: 1}],
  passhouse: [7, 6, {r: [2, 3, 3, 2, 1], out: 1}], refuge: [10, 8, {r: [1, 2, 3, 3, 2], near: 'gate', k: .4, out: 1}], driftstore: [7, 5, {r: [2, 3, 3, 2, 0], near: 'wet', k: 2.5}], eggerhut: [6, 5, {r: [3, 3, 2, 1, 0], out: 1}],
  mummerscart: [7, 6, {r: [1, 2, 3, 3, 3]}], beastwagon: [7, 6, {r: [1, 2, 3, 3, 3]}], masterwagon: [8, 6, {r: [1, 2, 3, 3, 3]}], commandtent: [9, 7, {r: [1, 2, 3, 3, 3]}], settlerhut: [8, 6, {r: [1, 2, 3, 3, 3]}],
  fitter: [9, 8, {r: [0, 2, 3, 3, 1]}],
  // the trailhead hamlets (iq-m5-208): the guides' hut at the top towards the fell, the mule fold by the gate, the
  // woodcutters' lodge and the moot-lodge out towards the forest's edge
  guidehut: [6, 6, {r: [2, 3, 3, 2, 0], out: 1}], mulefold: [7, 5, {r: [2, 3, 3, 2, 0], near: 'gate', k: .5, out: 1}], fellerslodge: [9, 6, {r: [3, 3, 2, 1, 0], out: 1}], mootlodge: [7, 7, {r: [3, 3, 2, 1, 0], out: 1}],
  // the south's hamlets (iq-m5-309): Stoneacre's masons' yard by the green, Kellbridge's bridge chapel out by the way to the ford
  masonyard: [8, 6, {r: [2, 3, 3, 2, 0], near: 'square', k: .4}], bridgechapel: [5, 5, {r: [2, 3, 3, 2, 0], near: 'gate', k: .6, out: 1}],
  // SF2 to SF4's hamlets (iq-m5-309): Saltcote's boiling house towards the strand, Hythe Cross's cross house on the green,
  // Westmarch End's shearing barn out by the down, Withy Holme's basket house by the dyke
  boilinghouse: [8, 5, {r: [2, 3, 3, 2, 0], near: 'gate', k: .5, out: 1}], crosshouse: [7, 6, {r: [2, 3, 3, 2, 0], near: 'square', k: .5}],
  shearbarn: [10, 6, {r: [2, 3, 3, 2, 0], near: 'gate', k: .5, out: 1}], baskethouse: [9, 5, {r: [2, 3, 3, 2, 0], out: 1}]};
/* the gathering places (iq-m5-115, the user, 3 Nov: "for taverns or places where people gather, the space should be
   significantly bigger"): SVC's inns, taverns, guild halls, the longhouse, the temple, the tale room, the parlour, the
   saga-house, the church house, the court hall and the fish hall a third bigger each way again than iq-m5-076 made
   them (the market hall, the chapter house, the mead hall and the merchant companies' hall in src/world/works.js);
   pre: those laid out on the streets before the side streets cut the blocks (too deep for the blocks they leave); ring:
   how far from the square each likes to stand (cells, a great city's half again); apart: two of a kind kept apart */
export const GATHER = {svc: ['inn', 'tavern', 'guild', 'longhouse', 'temple', 'taleroom', 'parlour', 'sagahouse', 'churchhouse', 'courthall', 'fishhall', 'militiahall', 'lawhouse', 'refuge'],
  pre: ['inn', 'tavern', 'guild', 'longhouse'], ring: {inn: 22, tavern: 12, guild: 16, longhouse: 10}, apart: 24,
  was: {inn: [15, 12], tavern: [14, 11], guild: [11, 9], longhouse: [16, 9], temple: [13, 10], taleroom: [8, 7], parlour: [7, 6], sagahouse: [8, 7], churchhouse: [8, 6], courthall: [9, 7], fishhall: [12, 8], militiahall: [9, 7], lawhouse: [8, 6], refuge: [7, 6]}};      // (was: iq-m5-076's sizes, for the policing's "gathering places bigger")
/* the shops (iq-m5-143, the user, 7 Nov: "shops and every building the player visits larger, realistically fitted out
   with the right space; towns should not look like empty boxes"): each a third bigger each way than it stood (was), so
   its trade has room for its counter, its goods, its work and the pick of its wares on show (showGoods), and its
   customers room to stand; the policing ("shops bigger and fitted out") holds them to it */
export const SHOPS = {svc: ['smithy', 'forge', 'arms', 'library', 'stables', 'apothecary', 'jeweller', 'bathhouse', 'tradepost', 'armoury', 'spa', 'tailor', 'bakery', 'bank', 'market'],
  was: {smithy: [9, 8], forge: [12, 9], arms: [11, 8], library: [10, 8], stables: [9, 6], apothecary: [7, 7], jeweller: [7, 7], bathhouse: [9, 7], tradepost: [10, 8], armoury: [9, 8], spa: [10, 8], tailor: [7, 7], bakery: [8, 7], bank: [9, 8], market: [11, 8]},
  village: {smithy: [8, 7], stables: [7, 5], apothecary: [6, 6], tradepost: [8, 7]}};
/* what a hero does in a building, by its use (the user's point 2, 31 Oct): [the furniture they do it at, the motion
   (hammer, strike, shoot, browse, stand), the words on the follow card]; '_' for any building's furniture */
const TASKS = {
  smithy: [[['ianvil', 'iforge'], 'hammer', 'working the anvil in {b}']], forge: [[['ianvil', 'iforge', 'anvil'], 'hammer', 'working the anvil in {b}']],
  armoury: [[['ianvil'], 'hammer', 'having a dent beaten out at {b}'], [['armourstand', 'istand', 'f_rack', 'dressform'], 'browse', 'trying on armour at {b}']],
  inn: [[['f_table', 'bx_pubtable', 'trestleboard', 'f_bench', 'f_stool'], 'stand', 'at a table in {b} with something hot'], [['f_hearth'], 'stand', 'warming up by the fire in {b}']],
  tavern: [[['f_table', 'bx_pubtable', 'trestleboard', 'f_bench', 'f_stool'], 'stand', 'at a table in {b} with a drink'], [['f_kegs', 'f_barrels', 'counter'], 'stand', 'at the bar in {b}']],
  longhouse: [[['f_table', 'f_bench'], 'stand', 'at the long table in {b}'], [['f_hearth'], 'stand', 'by the fire in {b}']],
  temple: [[['f_altar'], 'stand', 'praying at the altar in {b}'], [['f_bench'], 'stand', 'kneeling at a pew in {b}']], shrine: [[['f_altar'], 'stand', 'praying at {b}']],
  library: [[['f_desk', 'f_lectern'], 'browse', 'reading at a desk in {b}'], [['f_bookcase_l', 'f_globe'], 'browse', 'looking through the shelves of {b}']],
  arms: [[['f_dummy'], 'strike', 'drilling at the dummies in {b}'], [['f_butt'], 'shoot', 'shooting at the butts in {b}']],
  yard: [[['dummy'], 'strike', 'drilling at the dummies of the training yard'], [['target'], 'shoot', 'shooting at the butts of the training yard'], [['weaponrack'], 'browse', 'choosing a practice weapon at the training yard']],
  apothecary: [[['f_apothecary', 'f_desk'], 'browse', 'looking over the remedies at {b}']], jeweller: [[['f_desk', 'istand', 'ichest'], 'browse', 'looking at stones in {b}']],
  tailor: [[['clothtable', 'dressform', 'f_desk'], 'browse', 'being measured at {b}']], bakery: [[['breadrack', 'oven', 'f_table'], 'browse', 'choosing a loaf at {b}']],
  bank: [[['counter', 'strongbox'], 'browse', 'at the counter of {b}']], stables: [[['f_hay', 'f_bucket', 'f_fence_v', 'handcart'], 'browse', 'seeing to the horses at {b}']],
  guild: [[['f_maptable'], 'browse', 'poring over the map table in {b}'], [['f_table'], 'stand', 'talking shop in {b}']],
  manor: [[['f_table', 'f_hearth'], 'stand', 'calling on the house at {b}']], castle: [[['f_throne', 'f_table', 'f_standard'], 'stand', 'waiting on the castle\'s business in {b}']],
  barracks: [[['f_table', 'f_rack', 'weaponrack'], 'stand', 'with the watch in {b}']], bathhouse: [[['f_tub', 'f_basin', 'f_sauna_bench'], 'stand', 'soaking at {b}']], spa: [[['f_tub', 'f_sauna_bench', 'f_massage'], 'stand', 'at the pools of {b}']],
  _: [[['f_table', 'f_bench', 'f_stool', 'f_desk', 'f_hearth', 'counter', 'f_rack', 'f_barrels', 'icrate', 'f_sacks'], 'browse', 'busy in {b}']]};
/* sitting down in town (iq-m5-068, the user: "anyone may sit on any seat"): who may and how readily (a chance each time
   they choose where to go next), how far a seat may be from where they were going, how long they stay sat (seconds);
   the buildings a hero sits down in rather than standing at the furniture, and the words on their follow card */
const SIT_TUNE = {reach: 5, day: .2, evening: .4, old: .45, crowd: .22, rival: .35, hero: .4, heroIn: .55, hurt: .7, porter: .08, child: .1, dur: [10, 26], eat: [18, 36]};
const SIT_IN = {inn: 'sat at a table in {b} with something hot', tavern: 'sat at a table in {b} with a drink', longhouse: 'sat at the long table in {b}', meadhall: 'sat at the long table in {b}',
  taleroom: 'sat listening to the tales in {b}', parlour: 'sat by the fire in {b}', sagahouse: 'sat listening to the skald in {b}', churchhouse: 'sat with the parish in {b}', temple: 'sat quietly in a pew in {b}',
  courthall: 'sat on the benches of {b}', seathall: 'sat at the house\'s tables in {b}', guild: 'sat talking shop in {b}', manor: 'sat with the household at {b}', barracks: 'sat with the watch in {b}', library: 'sat reading in {b}',
  spa: 'sat in the warmth of {b}', bathhouse: 'sat in the steam of {b}', lodge: 'sat by the fire in {b}', prizebooth: 'sat watching the bouts at {b}',
  rollsroom: 'sat over the rolls in {b}', lawhouse: 'sat on the benches of {b}', refuge: 'sat by the fire in {b}', guidehut: 'sat by the fire in {b} with the guides', fellerslodge: 'sat at the woodcutters\' table in {b}', mootlodge: 'sat quietly in {b}', bridgechapel: 'sat by the lamp in {b}', baskethouse: 'sat weaving on the floor of {b}', crosshouse: 'sat on the steps of {b}', droveyard: 'sat with the drovers in {b}', settlerhut: 'sat at the settlers\' table in {b}', mummerscart: 'sat watching the mummers at {b}'};
const EAT = new Set(['inn', 'tavern', 'longhouse', 'meadhall', 'parlour', 'taleroom']);
/* the houses' seats (iq-m5-189): each house's manor and great hall by name (sim/houses.js HOUSES[k].seat) */
const SEAT_NAMES = {varrow: ['Varrow House', 'Varrow\'s great hall'], ashcombe: ['Ashcombe Hall', 'Ashcombe\'s great hall'], morrandt: ['The Morrandt Keep', 'Morrandt\'s great hall']};
const VILLAGE_SVC = {inn: [17, 13], smithy: [10, 8], shrine: [6, 6], stables: [9, 7], apothecary: [8, 8], tradepost: [10, 9], parlour: [9, 8], barn: [8, 6],
  watchhut: [5, 5], coltbarn: [7, 6], wisphouse: [5, 5], bothy: [6, 5], fold: [6, 5], lifeboathouse: [7, 5], churchhouse: [9, 7], seathall: [11, 7],
  sluicehouse: [5, 5], hedgeshed: [7, 4], droveyard: [6, 5], reedstore: [7, 5], herbhouse: [5, 5], cartyard: [6, 5], passhouse: [6, 5], refuge: [9, 7], driftstore: [6, 4], eggerhut: [5, 4], settlerhut: [7, 5],
  guidehut: [6, 5], mulefold: [6, 5], fellerslodge: [8, 5], mootlodge: [6, 6], masonyard: [8, 6], bridgechapel: [5, 4], boilinghouse: [8, 5], crosshouse: [6, 6], shearbarn: [10, 6], baskethouse: [9, 5]};
/* a village's shop sized for its own ground (iq-m5-143: the World Builder's call): Millbrook's smithy a little smaller
   than a village smithy elsewhere, so its market hall keeps its plot and no household is moved off the map */
export const SHOP_FIT = {millbrook: {smithy: [9, 8]}};
/* the north's places' own buildings (M6.7, iq-m5-352; sim/northplaces.js): each its plot in a town and in a village */
for (const S of PLACE_SIGS){ SVC[S.bld] = [S.size[0], S.size[1], {r: [2, 3, 3, 2, 0], out: 1}]; VILLAGE_SVC[S.bld] = S.vsize.slice(); }
export const SVC_SIZE = Object.fromEntries(Object.entries(SVC).map(([k, v]) => [k, [v[0], v[1]]])), VILLAGE_SIZE = VILLAGE_SVC;      // (the policing: tools/police/peek115.mjs)
const fpOf = footOf;          // a 3D thing's footprint, turned with its variant (src/world/catalogue.js)
/* a weighted pick by a hash (h), for the cosmetic dressing: [[id, weight]...] */
const pickW = (L, h) => { let t = 0; for (const e of L) t += e[1]; let u = ((h >>> 0) % 1000)/1000*t; for (const e of L){ u -= e[1]; if (u < 0) return e[0]; } return L[0][0]; };

/* ------------------------------------------------------------------ the layout */
/* the layout built in one go (the policing, the towns' summary, a city wanted at once) */
export function buildCity(placeId, works){ const g = buildCitySteps(placeId, works); let r; while (!(r = g.next()).done); return r.value; }
/* the layout built a stage at a time (the user's first open of a great city must never stall a phone for half a second:
   main.js steps it a few milliseconds a frame behind the arrival's cover, CityMap.builder); every stage runs exactly as
   in one go, so the layout is the same to the byte. Yields the stage just done */
/* the guilds whose pavilions stand at the Foot of the Unending (R10 U6): those with the best climbs first, then those in a
   climb in the waiting room, then the greatest guilds; each with its colours and emblem */
const FC_MEMO = new WeakMap();      /* (read for every plot drawn, every frame: worked out once a game hour) */
export function footClimbers(g){ if (!g || typeof g !== 'object') return []; const R0 = g.realm, key = ((g.clock || 0)/HOUR | 0) + ':' + ((((R0 || {}).rivals || {}).list || []).length), m = FC_MEMO.get(g); if (m && m.key === key) return m.v; const v = footClimbers0(g); FC_MEMO.set(g, {key, v}); return v; }
function footClimbers0(g){ const R = g && g.realm, U = R && R.unending, L = ((R && R.rivals) || {}).list || []; if (!U) return [];
  const best = q => Math.max(0, ...['spire', 'roots'].map(w => (((U.records || {})[w] || {})['q' + q.id] || {}).floor || 0)), room = new Set((((R.together || {}).room) || []).filter(z => z.k === 'climb').flatMap(z => [z.host, z.partner, ...(z.guests || []).map(x => x.id)]));
  return L.filter(q => q.alive && !q.cult && q.banner).sort((a, b) => best(b) - best(a) || room.has(b.id) - room.has(a.id) || (b.renown || 0) - (a.renown || 0) || a.id - b.id).slice(0, UNEND_RIVALS).map(q => ({id: q.id, name: q.name, cols: q.banner.cols, em: q.banner.charge || 'quill', tent: FOOT_TENTS[q.style] || 'pavilion'})).map(liveryApart); }
/* every guild at the Foot told apart by its cloth (the user's note of 11 Dec: two guilds in the very same colours side by
   side): the guilds draw their colours from eight pairs, so a second guild of a pair flies it counterchanged (field and trim
   swapped), a third its field with a plain cream trim; the first keeps its own. Read in order of standing, so the best keep theirs */
function liveryApart(q, i, A){ const key = c => c.join('|'), n = A.slice(0, i).filter(o => key(o.cols0 || o.cols) === key(q.cols)).length; q.cols0 = q.cols;
  if (n === 1) q.cols = [q.cols[1], q.cols[0]]; else if (n > 1) q.cols = [q.cols[0], '#f0ece0']; return q; }
const UNEND_RIVALS = 14;      // (sim/unending.js UNEND.rivals: the guilds that may climb)
/* each guild's pavilion by its ways (sim/rivalhall.js WAYS; view/propart.js): a raiders' longtent, a merchants' marquee, a builders' lodge-tent, the glory-seekers' great round pavilion */
const FOOT_TENTS = {raider: 'raidtent', trader: 'tradetent', builder: 'buildtent', glory: 'pavilion'};
/* (iq-m5-403) a town with wandering main streets is laid out twice, wandering and straight, and keeps the wandering one
   unless it lost a service or more than STREET_BEND.keep of its homes (short frontage between the jogs) */
const homeCells = L => L.bld.reduce((a, b) => a + (b.svc === 'home' ? b.w*b.h : 0), 0);
export function* buildCitySteps(placeId, works){ const A = yield* cityOnce(placeId, works, STREET_BEND.on && !STREET_BEND.flat.includes(placeId)); if (!A.bendMiss && (!A.bent || !STREET_BEND.guard)) return A;
  const B = yield* cityOnce(placeId, works, false); return !A.bendMiss && homeCells(A) >= homeCells(B)*STREET_BEND.keep ? A : B; }
function* cityOnce(placeId, works, bendOn){ let bendMiss = false, bent = false;
  const P = placeById(placeId) || HIDDEN_PLACES.find(q => q.id === placeId) || NORTH_PLACES.find(q => q.id === placeId) || placeById('town'), kind = P.lay || P.kind,      /* (a place kept back until reached, iq-m5-187: laid out the same for the tools and the realm map) */ BIG = metroOf(P), N = PLACE_SIZE[P.id] || SIZE[kind] || 60, r = rng(hashSeed('city', P.id)), wkey = worksKey(works || []);
  let W = N, H = N;      // (let: the place may grow a quarter at an edge, growTown below)
  /* the town's prosperity step (iq-m5-341, sim/prosperity.js, src/world/works.js worksOf 'prosper'): more stalls on its
     square, a new quarter of homes grown at an edge for the families its trade draws in */
  const prosS = ((works || []).find(w => w.kind === 'prosper') || {}).step | 0;
  let tiles = new Uint8Array(W*H), fk = new Uint8Array(W*H), wk = new Uint8Array(W*H).fill(1), sky = new Uint8Array(W*H), block = new Uint8Array(W*H), used = new Uint8Array(W*H);
  const props = [], deco = [], decals = [], rooms = {}, bld = [], doorOut = [], horses = [], objs = [];
  const yardsAll = [];      // every household's yard, with its house (round 8: a neighbour's yard moved back from a new hall, src/world/works.js)
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x, inB = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const open = (x, y, f, isSky) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.FLOOR; fk[i] = f; sky[i] = isSky ? 1 : 0; };
  // water poured over ground already furnished (a village's cove, dug last) takes what stood there with it: nothing stands in the sea
  const water = (x, y) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.WATER; sky[i] = 1;
    if (used[i]){ for (let k = props.length - 1; k >= 0; k--) if (Math.floor(props[k].x) === x && Math.floor(props[k].y) === y && !(entry(props[k].type) || {}).water) props.splice(k, 1);
      for (let k = objs.length - 1; k >= 0; k--){ const o = objs[k]; if (x < o.x || x >= o.x + o.w || y < o.y || y >= o.y + o.h) continue; for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++){ const j = at(xx, yy); used[j] = 0; block[j] = 0; } objs.splice(k, 1); }
      used[i] = 0; block[i] = 0; } };
  const wall = (x, y, k) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.VOID; sky[i] = 0; if (k != null) wk[i] = k; };
  /* (iq-m5-143) nothing grows through a deck, nor a reed up out of the water just in front of one, whatever was laid after
     it (a yard's work deck, a new work's deck): the placer's soil rule (PLG.soil), applied again over what stands */
  const fenSweep = () => { const plankAt = j => j >= 0 && tiles[j] === T.FLOOR && fk[j] === FK.plank;
    for (let k = props.length - 1; k >= 0; k--){ const q = props[k], e = entry(q.type); if (!e || e.g !== 'nature') continue; const x = Math.floor(q.x), y = Math.floor(q.y), i = at(x, y); if (i < 0) continue;
      let bad = plankAt(i) && sky[i]; if (!bad && tiles[i] === T.WATER && /reed/.test(q.type)) for (let dy = 0; dy <= 2 && !bad; dy++) for (let dx = 0; dx <= 2; dx++){ if (!dx && !dy || dx > x) continue; if (plankAt(i - dy*W - dx)){ bad = true; break; } }
      if (bad){ props.splice(k, 1); used[i] = 0; } }
    for (let k = objs.length - 1; k >= 0; k--){ const o = objs[k], e = entry(o.type); if (!e || e.g !== 'nature') continue; let on = false; for (let y = o.y; y < o.y + o.h && !on; y++) for (let x = o.x; x < o.x + o.w; x++){ const i = at(x, y); if (plankAt(i) && sky[i]){ on = true; break; } }
      if (on){ objs.splice(k, 1); for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++){ const i = at(x, y); if (i >= 0){ used[i] = 0; block[i] = 0; } } } } };
  /* everything stands through the World Builder engine's placer (src/world/place.js), by its catalogue: what blocks,
     what gives light, the footprint of a 3D thing turned with its variant. Nothing skips the checks: where a thing must
     stand by something (a brazier at a gate, the notice board on the green), it takes the nearest free cell (near) */
  const PLG = {eye: i => i >= 0 && sky[i] !== 1, zone: TOWN_RULES.on ? 'town' : null, ruleSoft: true, preferClean: TOWN_RULES.prefer !== false ? (i => i >= 0 && sky[i] === 1) : null, W, H, tiles, used, block, props, objs, view: 'city', lane: i => street[i] > 0 && tiles[i] === T.FLOOR, soil: i => { if (tiles[i] === T.WATER){ const x = i % W; for (let dy = 0; dy <= 2; dy++) for (let dx = 0; dx <= 2; dx++){ if (!dx && !dy || dx > x) continue; const j = i - dy*W - dx; if (j >= 0 && tiles[j] === T.FLOOR && fk[j] === FK.plank) return false; } return true; } return fk[i] !== FK.plank || !sky[i]; }}, PL = placer(PLG);      // (a reed in the water within two cells in front of a deck would poke up through its planks)      // lane: what a thing with a front faces (src/world/place.js)
  const put = (type, x, y, o) => PL.put(type, x, y, 0, o);
  const nearPut = (type, x, y, v, o, R) => PL.near(type, x, y, v, o, R || 2);
  /* a boat moored at (x, y) (iq-m5-195, the lushness pass: depth at the water's edge): a rowing boat in 3D lying along
     the water, its bow (east) on a line to whatever is nearest north of it: a post put on a soft bank (post: a mooring
     post, through the placer, never on a street), a ring in a quay's face or a cleat at a deck's edge; none
     where she has no room */
  const allWet = (type, x, y, v) => { const [w, h] = footOf(type, v); for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0 || tiles[i] !== T.WATER) return false; } return true; };      // (a boat afloat lies wholly on the water, never half on a deck, iq-m5-195)
  const moorBoat = (x, y, k, post) => { const v = faced(k & 3, 0); const b = allWet('skiff', x, y, v) ? PL.put('skiff', x, y, v, {water: true}) : null; if (!b) return null;
    for (let yy = y - 1; yy >= y - 4; yy--){ const i = at(x + 1, yy); if (i < 0) break; if (tiles[i] === T.WATER) continue; if (tiles[i] !== T.FLOOR) break;
      if (fk[i] === FK.grass || fk[i] === FK.sand){ if (post && !street[i] && y - yy <= 3 && PL.put('mooring', x + 1, yy, (x + yy) & 1 && fk[i] === FK.sand ? 1 : 0)) moor.push([[x + 1.5, yy + .5, 11], [x + 1.85, y + .5, 7]]); }
      else moor.push([[x + 1.85, yy + .97, 2], [x + 1.85, y + .5, 7]]);
      break; }
    return b; };
  /* a boat lying alongside a pier, a mole or a landing whose edge runs along the line y = ey (north or south of it): its
     line to the cleat on that edge */
  const moorTo = (x, y, ey) => { const b = allWet('skiff', x, y, 0) ? PL.put('skiff', x, y, faced((x + y) & 3, 0), {water: true}) : null; if (!b) return null;
    const ay = ey + (ey > y ? .03 : -.03); if (Math.abs(y + .5 - ey) <= 3) for (const ax of [x + 1.85, x + .2]){ const i = at(Math.floor(ax), Math.floor(ay)); if (i >= 0 && tiles[i] === T.FLOOR){ moor.push([[ax, ay, 2], [ax, y + .5, 7]]); break; } }      // (bow or stern, whichever lies off the deck)
    return b; };
  /* (iq-m5-086, the audit: "dark puddles on dry ground"): no standing mud or puddle laid for good under the sky: puddles
     come with the rain (view/weather.js drawSky) and dry with it; the tracks are worn into the ground itself (view/ground.js) */
  const decal = (type, x, y, v) => { if ((type === 'd_mud' || type === 'd_puddle' || type === 'd_stain') && sky[at(x, y)]) return;      // (a stain is spilt ale on a floor, never a dark blot on a dry lane)
    decals.push(v == null ? {c: x, r: y, type} : {c: x, r: y, type, v}); };
  /* a thing drawn in 3D (view/propart.js) on its footprint: every cell must be open ground no one has used */
  const obj = (type, x, y, v, o) => PL.put(type, x, y, v, o);
  // the ground by kind and, for villages, camps and fairs, by region: snow in the Frostspine, ash in the Cinder Reach, fen in the Gloamfen
  const ramp = [];      /* (the town walls' cells, for their own stone) */
  const camp = kind === 'camp' || kind === 'fair', loose = camp || kind === 'village', region = P.region || 'vellmarch';
  const snowy = kind === 'hold' || loose && region === 'frostspine' || region === 'rimefields' || region === 'hoarfast', ashy = kind === 'mining' || loose && region === 'cinder' || region === 'shatter', fen = kind === 'stilt' || loose && region === 'gloamfen';      /* (the north's snow countries and the Shatter's red plain, M6.7) */
  const ground = snowy || ashy ? FK.sand : FK.grass;
  /* trees by kind (iq-m5-029), for the region and the spot: oaks, birches and poplars about the farmland's towns, willows
     by water and all over the fen, blossom and a copper beech in gardens, firs and birches in the Frostspine, scorched
     red and gold leaves and a few cypresses in the Cinder Reach. Each place keeps to a few kinds so it reads as one place */
  /* the north's buildings at a person's scale (the coordinator's third pass: "no building the size or shape of a
     warehouse unless it IS one"): its halls and shops a size or two smaller than the south's, the herders' tents
     smaller still; a hold's longhouse keeps its length */
  const northFit = (n, s) => !northTown(P) ? n : Math.max(s === 'longhouse' ? 7 : 6, Math.round(n*(P.moving ? .5 : GATHER.svc.includes(s) ? 1 : .66)));      /* (its shops and halls a size smaller; its inns, taverns and halls where people gather at the gathering size, as every place's: the coordinator, 30 Nov) */
  const NT = northTown(P), COUNTRY = NT ? NT.country : region === 'deepweald' || P.style === 'weald' ? 'weald' : region === 'fells' ? 'alpine' : region === 'rimefields' || region === 'hoarfast' ? 'glacier' : region === 'skerry' ? 'snow' : snowy ? 'snow' : ashy ? 'ash' : fen ? 'fen' : region === 'heartland' || region === 'downs' ? 'field' : region === 'sound' ? 'fen' : region === 'meres' ? 'mere' : 'wood', TREES = townFlora(COUNTRY);      /* (the new country's own, iq-m5-187) */      // the one nature table (src/world/rules.js), in 3D
  /* a tree of the place's kinds at (x, y) (h picks one): a broad one wants 2x2 off the streets, else a narrow kind */
  const tree = (x, y, where, h, onStreet) => { if (P.strand && x > x1 || MR && MR.off(x, y) > -1) return null; const L = TREES[where] || TREES.wild, k = L[(h >>> 0) % L.length], [w, hh2] = fpOf(k[0], k[1]);
    let ok = true; for (let yy = y; yy < y + hh2 && ok; yy++) for (let xx = x; xx < x + w && ok; xx++){ const i = at(xx, yy); if (i < 0 || street[i] && !onStreet) ok = false; }
    if (ok){ const q = obj(k[0], x, y, k[1]); if (q) return q; }
    const n = L.find(t => fpOf(t[0], t[1])[0] === 1); if (!n || street[at(x, y)] && !onStreet) return null; return obj(n[0], x, y, n[1]); };

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) open(x, y, ground, true);
  const walled = kind === 'capital' || kind === 'port' || kind === 'mining' || kind === 'hold';
  const m = BIG ? BIG.m : kind === 'village' ? 13 : kind === 'town' ? 14 : camp ? 3 : kind === 'stilt' ? 8 : 14;
  let x0 = m + (walled ? 2 : 0), y0 = m + (walled ? 2 : 0);
  let x1 = W - m - (walled ? 2 : 0) - (P.strand ? 14 : 0), y1 = H - m - (walled ? 2 : 0);      /* (a shore village of the Sound leaves its east side to the sands) */
  /* the Hundred Meres' shores: each town and village leaves one side to its mere; `off` how far out past the last house a cell lies */
  const MR = P.mere && {boom: {side: 'e', w: 22}, haul: {side: 'e', w: 16}, steeple: {side: 's', w: 16}, tar: {side: 'w', w: 10}}[P.mere]; if (MR){ if (MR.side === 'e') x1 -= MR.w; else if (MR.side === 's') y1 -= MR.w; else x0 += MR.w; const X0 = x0, X1 = x1, Y1 = y1; MR.off = MR.side === 'e' ? x => x - X1 : MR.side === 's' ? (x, y) => y - Y1 : x => X0 - 1 - x; MR.at = MR.side === 'e' ? (u, v) => [X1 + v, u] : MR.side === 's' ? (u, v) => [u, Y1 + v] : (u, v) => [X0 - 1 - v, u]; }
  const cliff = kind === 'mining' ? (BIG ? BIG.cliff : 12) : 0; let street = new Uint8Array(W*H);
  let market = null, midX = Math.floor(W/2) - 1, gateAt = null, roundInfo = null, metro = null, spanMkt = null, breach = null, dig = null, feast = null, garth = null, moot = null, fold = null, downs = null;
  const moor = [];      // the mooring lines at the water's edge (iq-m5-195): [[x, y, z] on the bank or the edge, [x, y, z] at the boat], drawn by view/waterlap.js
  const bridgesL = [];      // the town's bridges (round 6): {x, y, w, h, ax (the way the deck runs), rank, n (its span), mat}      // metro: a great city's plan (METRO): its quarters, squares, river and landmarks
  const fill = (b, f, isSky) => { for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) open(x, y, f, isSky); };
  const NAMES = {inn: r.shuffle(INN_NAMES.slice()), tavern: r.shuffle(TAV_NAMES.slice())}, count = {};
  const nameFor = s => { const n = (count[s] = (count[s] || 0) + 1); if ((s === 'inn' || s === 'tavern') && P.id !== 'town' && P.kind !== 'camp' && P.kind !== 'fair'){ const L = buildingLook(P, s, n - 1); if (L && L.name) return {id: n > 1 ? s + '-' + n : s, name: L.name}; }      /* (a house named for its sign, iq-m5-269) */
    if (P.id === 'town'){ const id = GREYWATER_IDS[s] || s; return {id: n > 1 ? id + '-' + n : id, name: GREYWATER_NAMES[id] || (s === 'market' ? 'Market' : SERVICES[s] || (BUILDINGS[s] && BUILDINGS[s].name))}; }
    const id = n > 1 ? `${s}-${n}` : s; let name = SERVICES[s] || (BUILDINGS[s] && BUILDINGS[s].name) || (s === 'tradepost' ? 'Trading post' : s);
    if (P.names && P.names[s] && n === 1) return {id, name: P.names[s]};      /* (a place's own names for its buildings: the Foot of the Unending, R10) */
    if (camp && CAMP_NAMES[s]) return {id, name: CAMP_NAMES[s]};
    if (s === 'inn' || s === 'tavern') name = NAMES[s][(n - 1) % NAMES[s].length]; if (s === 'temple') name = TEMPLE_NAMES[kind] || name;
    if (s === 'guild'){ const gn = ['The Lantern Guild', 'The Sable Lantern', 'The Ninefold', 'The Crimson Wolves', 'The Gilded Hand'][(n - 1 + P.id.length) % 5]; name = gn + (/s$/.test(gn) ? '\'' : '\'s') + ' hall'; }      // (the Crimson Wolves' hall, never "Wolves's": the language engine's pass, iq-m5-115)
    if (s === 'manor') name = P.seat && SEAT_NAMES[P.seat] ? SEAT_NAMES[P.seat][0] : `${['Ashcombe', 'Valcourt', 'Thorne', 'Merrow', 'Halden'][(n - 1 + P.id.length) % 5]} House`;
    if (s === 'seathall' && P.seat && SEAT_NAMES[P.seat]) name = SEAT_NAMES[P.seat][1];      // (the houses' seats, iq-m5-189: the manor and great hall by the house's own names)
    if (s === 'castle') name = kind === 'hold' ? 'The Keep' : BIG && kind === 'capital' ? 'The Palace' : 'The Castle'; return {id, name}; };
  const openRoom = (svc, x, y, w, h, name, cells) => { const nm = nameFor(svc); rooms[nm.id] = {id: nm.id, name: name || nm.name, x, y, w, h, service: svc};
    const b = {svc, id: nm.id, name: name || nm.name, x, y, w, h, ix: x, iy: y, iw: w, ih: h, open: true}; bld.push(b); return b; };
  /* a building on rect (x, y, w, h): walls round it, floor inside, doors to the street on the sides that face one */
  const building = (bx, by, w, h, svc, opts) => {
    opts = opts || {}; if (w < 4 || h < 4) return null;
    const wkind = opts.wk != null ? opts.wk : camp ? 5 : svc === 'home' && opts.poor ? 2 : kind === 'village' || kind === 'hold' ? 2 : 1;
    const floor = opts.floor != null ? opts.floor : P.moving ? FK.sand : camp ? (snowy || ashy ? FK.sand : FK.grass) : {inn: FK.plank, tavern: FK.plank, home: FK.plank, smithy: FK.sand, forge: FK.sand, stables: FK.sand, mine: FK.sand, arms: FK.sand, longhouse: FK.plank, poorhouse: FK.plank, tradepost: FK.plank, bakery: FK.flag, tailor: FK.plank, armoury: FK.sand, store: FK.plank}[svc] ?? (NT && !/^(temple|shrine|cloister)$/.test(svc) ? FK.plank : FK.flag);      /* (a northern house's floor of boards, iq-m5-352) */
    for (let y = by; y < by + h; y++) for (let x = bx; x < bx + w; x++){ const edge = x === bx || y === by || x === bx + w - 1 || y === by + h - 1;
      if (P.moving){ const rx = x + .5 - (bx + w/2), ry = y + .5 - (by + h/2), out = Math.hypot(rx, ry) > Math.min(w, h)/2 - .3; open(x, y, FK.sand, true); used[at(x, y)] = out ? 1 : 0; block[at(x, y)] = out ? 1 : 0; continue; }      /* (a herders' round tent: no square walls, the ground running in to its felt, iq-m5-352) */
      if (edge) wall(x, y, wkind); else { open(x, y, floor, false); used[at(x, y)] = 0; block[at(x, y)] = 0; } }
    // doors: on each side that meets a street or a square (one for a home, two for a big hall), never at a corner
    const sides = [], want = opts.doors || (svc === 'home' || svc === 'store' ? 1 : 2);
    const cand = [[bx + Math.floor(w/2), by, 0, -1], [bx + Math.floor(w/2), by + h - 1, 0, 1], [bx, by + Math.floor(h/2), -1, 0], [bx + w - 1, by + Math.floor(h/2), 1, 0]];
    for (const [dx0, dy0, sx, sy] of cand){ const ox = dx0 + sx, oy = dy0 + sy, i = at(ox, oy); if (i >= 0 && tiles[i] === T.FLOOR && sky[i]) sides.push([dx0, dy0, sx, sy, street[i] || opts.anySide ? 0 : 1, -(street[i] || 0)]); }
    r.shuffle(sides); sides.sort((a, b) => a[4] - b[4] || a[5] - b[5]);           // a door onto the busiest street first; onto a yard only when nothing else will do
    const doors = sides.filter(q => q[4] === sides[0][4]).slice(0, Math.max(1, want));
    if (!doors.length) return null;
    for (const [dx0, dy0, sx, sy] of doors){ open(dx0, dy0, floor, false); used[at(dx0 + sx, dy0 + sy)] = 1; doorOut.push(at(dx0 + sx, dy0 + sy)); if (w >= 8 && sx === 0 && !camp) open(dx0 + 1, dy0, floor, false); if (h >= 8 && sy === 0 && !camp) open(dx0, dy0 + 1, floor, false);
      used[at(dx0 - sx, dy0 - sy)] = 1; }        // the cell inside the door stays clear
    const b = {svc, x: bx, y: by, w, h, ix: bx + 1, iy: by + 1, iw: w - 2, ih: h - 2, doors: doors.map(q => q.slice(0, 4)), poor: !!opts.poor, rich: !!opts.rich, low: !!opts.low};
    if (opts.st) b.st = opts.st; if (opts.grand) b.grand = opts.grand; if (opts.chim) b.chim = opts.chim; if (opts.quarter) b.quarter = opts.quarter;      // a great city's (METRO): storeys by quarter, its landmarks drawn grand
    if (svc !== 'home' && svc !== 'store'){ const nm = nameFor(svc); b.id = nm.id; b.name = nm.name; rooms[b.id] = {id: b.id, name: b.name, x: bx, y: by, w, h, service: svc}; }
    bld.push(b); return b;
  };

  let dressSrc = null;      // (twice the art, 15 Dec: what townDress needs from the layout, kept for after it)
  let outskirtsL = null;      // (the fen's and the Reach's working country laid round the town, iq-m5-209)
  const FEAST_RUN = {2: 'feasttable2', 3: 'feasttable3', 4: 'feasttable4', 5: 'feasttable5', 6: 'feasttable6', 7: 'feasttable7', 8: 'feasttable8'};      /* (a long table laid as one run of the tent's length) */
  const FOOT_TENT = {inn: [12, 7], temple: [10, 6], smithy: [7, 6]};      /* (the Foot's big tents: the guild's pavilion with a row of beds each side, R10) */
  let campFoot = null; const footPlots = [];      /* the Foot's guild plots: who, where, and the ground their people keep to (the art pass of 11 Dec) */
  if (camp) campLayout(); else yield* townLayout();
  if (bendMiss) return {bendMiss: true};
  yield 'layout';

  // ---------------- furnish every building for what it is
  { let n = 0; for (const b of bld){ if (!b.open){ furnish(b, {r, put, obj, deco, decals, kind, at, used, tiles, props, PL, P}); enrich(b, {PL, at, used, tiles, block, deco, decals, props, objs, P}); spanIn(PL, b, P); } if (++n % 8 === 0) yield 'furnish'; } }
  // the signatures' own buildings dressed outside (iq-m5-042): weirs across the channels by the eel weirs and traps at
  // its door, the harvest barn's ricks and its haywain, iced slabs on the quay before the night fish market, a sign
  // hung over the tale room's and the parlour's doors; each through the placer, faced to its street
  const wetNear = (x, y, R) => { for (let rr = 1; rr <= R; rr++) for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr) continue; const i = at(x + dx, y + dy); if (i >= 0 && tiles[i] === T.WATER) return [x + dx, y + dy]; } return null; };
  const outdoors = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0 || !sky[i]) return 'indoors'; } return null; };
  for (const b of bld){ if (b.open || !BUILDINGS[b.svc]) continue; const d0 = b.doors && b.doors[0]; if (!d0) continue; const ox = d0[0] + d0[2]*2, oy = d0[1] + d0[3]*2;
    if (b.svc === 'weirs'){ let n = 0; const mx = b.x + Math.floor(b.w/2), my = b.y + Math.floor(b.h/2);
      for (let rr = 2; rr < 12 && n < 3; rr++) for (let dy = -rr; dy <= rr && n < 3; dy++) for (let dx = -rr; dx <= rr && n < 3; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr) continue; const x = mx + dx, y = my + dy, i = at(x, y);
        if (i < 0 || tiles[i] !== T.WATER || used[i]) continue; const wet = (xx, yy) => { const j = at(xx, yy); return j >= 0 && tiles[j] === T.WATER; };
        if (!(wet(x - 1, y) && wet(x + 1, y)) && !(wet(x, y - 1) && wet(x, y + 1))) continue; if (PL.put('weir', x, y, wet(x - 1, y) && wet(x + 1, y) ? 0 : 4, {water: true})) n++; }
      nearPut('eeltrap', ox, oy, 0, {face: 'wall'}, 2); nearPut('eeltrap', ox + d0[3], oy + d0[2], 1, {face: 'wall'}, 2); }
    else if (b.svc === 'barn'){ nearPut('haystack', ox + 1, oy, 0, null, 2); nearPut('haystack', ox - 1, oy + 1, 0, null, 2); nearPut('haywain', ox + 2, oy + 1, 0, {face: 'lane', test: outdoors}, 3); }      /* (447: it stood half in the barn's own wide doorway where that door looks west, before the bench inside) */
    else if (b.svc === 'fishhall'){ nearPut('fishslab', ox, oy, 0, {face: 'lane'}, 2); nearPut('fishslab', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 1, {face: 'lane'}, 2); nearPut('cratestack', ox - (d0[3] ? 2 : 0), oy - (d0[2] ? 2 : 0), 1, null, 2); }
    else if (b.svc === 'taleroom' || b.svc === 'parlour') nearPut('innsign', ox, oy, 0, {face: 'lane'}, 1);
    // part 2 (iq-m5-043): the headframe over the deep shaft beside the pithead, ore tubs on their rails; the hunt lodge's
    // game pole and its woodstack (the King's tiltyard is open ground since round 6: lists() dresses it)
    else if (b.svc === 'pithead'){ nearPut('headframe', ox + d0[3]*4 - 1, oy + d0[2]*4 - 1, 0, null, 4); nearPut('orecart', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 4, {face: 'lane'}, 3); nearPut('barrelstack', ox - (d0[3] ? 2 : 0), oy - (d0[2] ? 2 : 0), 1, null, 2); }
    else if (b.svc === 'lodge'){ nearPut('gamepole', ox, oy, b.x % 2, {face: 'wall'}, 2); nearPut('woodstack', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 0, {face: 'wall'}, 2); }
    // the second batch (iq-m5-047): the hull on the stocks by the shipwrights' shed and the boats drawn up by the boathouse
    // and the lifeboat house, each turned bow to the water; the clamps smoking by the burners' bothy; the barrows on the
    // downs behind the watch hut, their doors towards it; the herders' walls and trough by the fold; the tack and trough
    // by the colt barn; the Hall of Petitions' banners and its notice board of petitions; anvils by the Anvil Hall
    else if (b.svc === 'shipwrights' || b.svc === 'boathouse' || b.svc === 'lifeboathouse'){ const w = wetNear(ox, oy, 12) || [ox + d0[2]*6, oy + d0[3]*6], dx = w[0] - ox, dy = w[1] - oy, L0 = Math.hypot(dx, dy) || 1;
      if (b.svc === 'shipwrights'){ const rot = rotToward('hull', 1, dx, dy, [0, 1, 2, 3]); nearPut('hull', Math.round(ox + dx/L0*2) - 1, Math.round(oy + dy/L0*2) - 1, faced(1 + ((b.x + b.y) % 2) | ((b.y % 3) << 2), rot), {face: undefined}, 5); nearPut('woodstack', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'wall'}, 3); nearPut('crane', ox + d0[3]*4, oy + d0[2]*4, 0, null, 4); }
      else { const looks = b.svc === 'lifeboathouse' ? [1] : [0, 3]; looks.forEach((lk, i) => { const rot = rotToward('skiff', lk, dx, dy, [0, 1, 2, 3]); nearPut('skiff', Math.round(ox + dx/L0*1.5 + (i ? d0[3]*2 : 0)), Math.round(oy + dy/L0*1.5 + (i ? d0[2]*2 : 0)), faced(lk, rot), {face: undefined}, 4); });
        nearPut(b.svc === 'lifeboathouse' ? 'rainbarrel' : 'barrelstack', ox - d0[3]*2, oy - d0[2]*2, 0, null, 2); } }
    else if (b.svc === 'bothy'){ nearPut('clamp', ox + d0[2]*2 + d0[3]*2, oy + d0[3]*2 + d0[2]*2, b.x % 4, null, 5); nearPut('clamp', ox + d0[2]*2 - d0[3]*3, oy + d0[3]*2 - d0[2]*3, (b.x + 1) % 4, null, 5); nearPut('woodstack', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'wall'}, 3); }
    else if (b.svc === 'watchhut'){ for (let i = 0; i < 2; i++){ const tx = ox + d0[2]*(4 + i*3) + (i ? -2 : 2)*d0[3], ty = oy + d0[3]*(4 + i*3) + (i ? -2 : 2)*d0[2], rot = rotToward('barrowmound', i, ox - tx, oy - ty, [0, 1, 2, 3]); nearPut('barrowmound', tx, ty, faced(i, rot), {face: undefined}, 6); } }
    else if (b.svc === 'fold'){ nearPut('trough', ox, oy, 0, {face: 'wall'}, 2); nearPut('haystack', ox + d0[3]*2, oy + d0[2]*2, 0, null, 3); for (let i = 0; i < 3; i++) nearPut('wall_lo', ox - d0[3]*(2 + i), oy - d0[2]*(2 + i), d0[3] ? 0 : 4, null, 1); }
    else if (b.svc === 'coltbarn'){ nearPut('hitchrail', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'wall'}, 2); nearPut('trough', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'wall'}, 2); nearPut('haystack', ox + d0[2]*3, oy + d0[3]*3, 0, null, 3); }
    else if (b.svc === 'courthall'){ nearPut('bannerpole', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 0, null, 2); nearPut('bannerpole', ox - (d0[3] ? 2 : 0), oy - (d0[2] ? 2 : 0), 1, null, 2); nearPut('noticeboard', ox + (d0[3] ? 4 : 0), oy + (d0[2] ? 4 : 0), 0, {face: 'lane'}, 3); }
    else if (b.svc === 'anvilhall'){ nearPut('anvil', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 1, null, 2); nearPut('grindstone', ox - (d0[3] ? 2 : 0), oy - (d0[2] ? 2 : 0), 0, null, 2); nearPut('barrelstack', ox + (d0[3] ? 4 : 0), oy + (d0[2] ? 4 : 0), 1, null, 3); }
    else if (b.svc === 'sagahouse' || b.svc === 'churchhouse' || b.svc === 'prizebooth'){ nearPut('bannerpole', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), b.svc === 'churchhouse' ? 1 : 0, null, 2); if (b.svc === 'churchhouse') nearPut('stonebench', ox - (d0[3] ? 2 : 0), oy - (d0[2] ? 2 : 0), 0, {face: 'lane'}, 2); if (b.svc === 'sagahouse') nearPut('woodstack', ox - (d0[3] ? 2 : 0), oy - (d0[2] ? 2 : 0), 0, {face: 'wall'}, 2); }
    // the third batch (iq-m5-189): the smack drawn up bow to the water by the smack-masters' house with its nets; the
    // customs men's boat and their lamp at the shore steps; the bell boatman's skiff and creels; the driftwood store's
    // stacks and nets; the sluice gate in the millrace; the ice-holes cut by the ice-fishers' hut; the holmgang ground
    // beside the lawspeaker's house; Furnace Night's channel run out from the furnace house towards the street, a slag
    // heap by it; the drovers' pens and the carters' carts, stone and a cairn; the reed stacks; the herb-wife's beds;
    // the militia's dummies and rack; the knot-cords on a line; the cage wagon and the stage wagon facing the fair; the
    // caravan master's wagons and fire; the war camp's drill ground; the settlers' stone and timber; the fitters' craft
    else if (/^(smackhouse|customhouse|bellhut|driftstore)$/.test(b.svc)){ const w = wetNear(ox, oy, 12) || [ox + d0[2]*6, oy + d0[3]*6], dx = w[0] - ox, dy = w[1] - oy, L0 = Math.hypot(dx, dy) || 1;
      const boat = b.svc === 'smackhouse' ? 'smack' : b.svc === 'driftstore' ? null : 'skiff';
      if (boat){ const lk = b.svc === 'smackhouse' ? (b.x + b.y) % 4 : b.svc === 'customhouse' ? 2 : 0, rot = rotToward(boat, lk, dx, dy, [0, 1, 2, 3]); nearPut(boat, Math.round(ox + dx/L0*2), Math.round(oy + dy/L0*2), faced(lk, rot), {face: undefined, water: true}, 5) || nearPut(boat, Math.round(ox + dx/L0*1.5), Math.round(oy + dy/L0*1.5), faced(lk, rot), {face: undefined}, 4); }
      if (b.svc === 'customhouse'){ nearPut('lamp', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 0, null, 2); nearPut('bannerpole', ox - (d0[3] ? 2 : 0), oy - (d0[2] ? 2 : 0), 1, null, 2); nearPut('cratestack', ox - d0[3]*3, oy - d0[2]*3, 0, null, 3); }
      else { nearPut('netrack', ox + d0[3]*2, oy + d0[2]*2, b.x % 2, null, 3); nearPut('creels', ox - d0[3]*2, oy - d0[2]*2, b.y % 6, null, 2); if (b.svc === 'driftstore'){ nearPut('woodstack', ox + d0[3]*4, oy + d0[2]*4, 0, {face: 'wall'}, 3); nearPut('woodstack', ox - d0[3]*4, oy - d0[2]*4, 1, {face: 'wall'}, 3); } } }
    else if (b.svc === 'sluicehouse'){ let w = wetNear(ox, oy, 10);
      /* (no water near, as at Millbrook, whose brook runs past the edge of its map: the millrace is dug beside the sluice
         house, two cells wide and a few long, from its side wall out over open ground no one has used, never a street) */
      if (!w){ const free = (x, y) => { const i = at(x, y); return i >= 0 && tiles[i] === T.FLOOR && sky[i] && !street[i] && !used[i] && !block[i]; };
        const mx = b.x + b.w/2, my = b.y + b.h/2; let best = null;
        for (let y = Math.floor(b.y - 9); y <= b.y + b.h + 9; y++) for (let x = Math.floor(b.x - 9); x <= b.x + b.w + 9; x++) for (const [rw, rh] of [[6, 2], [2, 6]]){
          let ok = true; for (let yy = y - 1; yy <= y + rh && ok; yy++) for (let xx = x - 1; xx <= x + rw && ok; xx++){ const inner = yy >= y && yy < y + rh && xx >= x && xx < x + rw; if (inner ? !free(xx, yy) : at(xx, yy) < 0 || tiles[at(xx, yy)] !== T.FLOOR) ok = false; }
          if (!ok) continue; const dd = Math.hypot(x + rw/2 - mx, y + rh/2 - my); if (!best || dd < best.dd) best = {x, y, rw, rh, dd}; }
        if (best){ for (let yy = best.y; yy < best.y + best.rh; yy++) for (let xx = best.x; xx < best.x + best.rw; xx++) water(xx, yy); w = [best.x + (best.rw > 2 ? 2 : 0), best.y + (best.rh > 2 ? 2 : 0)]; } }
      if (w) nearPut('sluicegate', w[0], w[1], 0, {water: true}, 3); nearPut('woodstack', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'wall'}, 2); nearPut('rainbarrel', ox - d0[3]*2, oy - d0[2]*2, 0, null, 2); }
    else if (b.svc === 'icehut'){ const w = wetNear(ox, oy, 10) || [ox + d0[2]*3, oy + d0[3]*3]; for (let i = 0; i < 3; i++) nearPut('icehole', w[0] + (i - 1)*2*(d0[3] ? 1 : 0), w[1] + (i - 1)*2*(d0[2] ? 1 : 0), i % 2, {water: true}, 4); nearPut('woodstack', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'wall'}, 2); }
    else if (b.svc === 'lawhouse'){ nearPut('hazelring', ox + d0[2]*2 + d0[3]*3 - 1, oy + d0[3]*2 + d0[2]*3 - 1, b.x % 2, null, 6); nearPut('weaponrack', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'wall'}, 2); }
    else if (b.svc === 'furnacehouse'){ const rot = d0[2] ? 0 : 1; let n = 0; for (let k = 1; k <= 8 && n < 6; k++){ const x = ox + d0[2]*k, y = oy + d0[3]*k; if (PL.put('slagrun', x, y, faced(k < 4 ? 1 : 0, rot))) n++; else if (n) break; }
      nearPut('slagheap', ox + d0[3]*4, oy + d0[2]*4, hashSeed('slag', b.x, b.y) % 4, null, 4); nearPut('barrelstack', ox - d0[3]*2, oy - d0[2]*2, 0, null, 2); }
    else if (b.svc === 'cuttershall'){ nearPut('bannerpole', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 0, null, 2); nearPut('cratestack', ox - (d0[3] ? 2 : 0), oy - (d0[2] ? 2 : 0), 0, null, 2); }
    else if (b.svc === 'droveyard'){ nearPut('cattlepen', ox + d0[3]*3, oy + d0[2]*3, b.x % 3, null, 5); nearPut('cattlepen', ox - d0[3]*3 - 1, oy - d0[2]*3 - 1, (b.x + 1) % 3, null, 5); nearPut('trough', ox, oy + 1, 0, {face: 'wall'}, 3); nearPut('haystack', ox + d0[2]*3, oy + d0[3]*3, 0, null, 4); }
    else if (b.svc === 'cartyard'){ nearPut('wagon', ox + d0[3]*2, oy + d0[2]*2, b.x % 3, {face: 'lane'}, 3); nearPut('haywain', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'lane'}, 3); nearPut('stonepile', ox + d0[3]*4, oy + d0[2]*4, 0, null, 3); nearPut('cairn', ox + d0[2]*3, oy + d0[3]*3, b.y % 3, null, 4); }
    else if (b.svc === 'reedstore'){ nearPut('reedstack', ox + d0[3]*2, oy + d0[2]*2, 0, null, 3); nearPut('reedstack', ox - d0[3]*3, oy - d0[2]*3, 1, null, 3); }
    else if (b.svc === 'hedgeshed'){ nearPut('woodstack', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'wall'}, 2); for (let i = 0; i < 3; i++) nearPut('hedge', ox + d0[2]*3 + d0[3]*(i - 1), oy + d0[3]*3 + d0[2]*(i - 1), d0[3] ? 0 : 4, null, 2); }
    else if (b.svc === 'herbhouse'){ nearPut('flowerbed', ox + d0[3]*2, oy + d0[2]*2, b.x % 4, null, 2); nearPut('flowerbed', ox - d0[3]*2, oy - d0[2]*2, (b.x + 1) % 4, null, 2); nearPut('beehives', ox + d0[3]*4, oy + d0[2]*4, 0, null, 3); }
    else if (b.svc === 'militiahall'){ nearPut('dummy', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'centre'}, 2); nearPut('dummy', ox + d0[3]*4, oy + d0[2]*4, 1, {face: 'centre'}, 2); nearPut('weaponrack', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'wall'}, 2); nearPut('target', ox - d0[3]*4, oy - d0[2]*4, 0, null, 3); }
    else if (b.svc === 'cordhouse'){ nearPut('washline', ox + d0[3]*2, oy + d0[2]*2, 1, null, 3); nearPut('creels', ox - d0[3]*2, oy - d0[2]*2, 1, null, 2); }
    else if (b.svc === 'rollsroom' || b.svc === 'passhouse' || b.svc === 'refuge'){ nearPut(b.svc === 'passhouse' ? 'signpost' : 'stonebench', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 0, {face: 'lane'}, 2); if (b.svc !== 'rollsroom') nearPut('woodstack', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'wall'}, 2); }
    else if (b.svc === 'ragcourt'){ nearPut('firepit', ox + d0[3]*2, oy + d0[2]*2, 0, null, 2); nearPut('handcart', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'lane'}, 2); nearPut('barrelstack', ox - d0[3]*4, oy - d0[2]*4, 1, null, 2); }
    else if (b.svc === 'guidehut'){ nearPut('signpost', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 0, {face: 'lane'}, 2); nearPut('cairn', ox + d0[3]*3, oy + d0[2]*3, b.x % 3, null, 3); nearPut('stonebench', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'lane'}, 2); }
    else if (b.svc === 'mulefold'){ nearPut('cattlepen', ox + d0[3]*3, oy + d0[2]*3, b.x % 3, null, 5); nearPut('trough', ox, oy + 1, 0, {face: 'wall'}, 3); nearPut('haystack', ox - d0[3]*2, oy - d0[2]*2, 0, null, 3); }
    else if (b.svc === 'fellerslodge'){ nearPut('woodstack', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'wall'}, 2); nearPut('woodstack', ox - d0[3]*2, oy - d0[2]*2, 1, {face: 'wall'}, 2); nearPut('handcart', ox + d0[3]*4, oy + d0[2]*4, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'barhouse'){ nearPut('barrelstack', ox - d0[3]*3, oy - d0[2]*3, 0, null, 3); nearPut('stonebench', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'lane'}, 3); }      /* (the new places, view/liftbridge.js) */
    else if (b.svc === 'mustertower'){ nearPut('spearrack', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); nearPut('stonebench', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'herdhall'){ nearPut('haystack', ox + d0[3]*3, oy + d0[2]*3, 0, null, 3); nearPut('trough', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'wall'}, 3); nearPut('stonebench', ox - d0[3]*4, oy - d0[2]*4, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'longgallery'){ for (const s of [1, -1]){ nearPut('flowerbed', ox + d0[3]*2*s, oy + d0[2]*2*s, b.x % 4, null, 2); nearPut('hedge', ox + d0[3]*4*s, oy + d0[2]*4*s, d0[3] ? 0 : 4, null, 2); } nearPut('stonebench', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'smallhall'){ nearPut('stonebench', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); nearPut('flowerbed', ox - d0[3]*3, oy - d0[2]*3, b.x % 4, null, 2); }
    else if (b.svc === 'shoehouse'){ nearPut('px_maskpots', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); nearPut('px_shoerack', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'lane'}, 3); nearPut('stonebench', ox - d0[3]*6, oy - d0[2]*6, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'weighhouse'){ nearPut('hitchrail', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); nearPut('trough', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'wall'}, 3); nearPut('haystack', ox - d0[3]*6, oy - d0[2]*6, 0, null, 3); }
    else if (b.svc === 'bellshop'){ nearPut('px_bellwheel', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); nearPut('stonebench', ox - d0[3]*4, oy - d0[2]*4, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'scourhouse' || b.svc === 'clipbarn' || b.svc === 'tallyhouse'){ nearPut(b.svc === 'scourhouse' ? 'px_chalktubs' : b.svc === 'clipbarn' ? 'trough' : 'px_sarsen', ox + d0[3]*3, oy + d0[2]*3, b.svc === 'tallyhouse' ? 5 : 0, b.svc === 'tallyhouse' ? null : {face: 'wall'}, 3); nearPut('stonebench', ox - d0[3]*4, oy - d0[2]*4, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'ropehall'){ nearPut('px_hawsercoil', ox + d0[3]*3, oy + d0[2]*3, 0, null, 3); nearPut('handcart', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'lane'}, 3); nearPut('stonebench', ox + d0[3]*6, oy + d0[2]*6, 0, {face: 'lane'}, 3); }      /* (the Grey Sound's) */
    else if (b.svc === 'longroom'){ nearPut('stonebench', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); nearPut('barrelstack', ox - d0[3]*3, oy - d0[2]*3, 0, null, 3); nearPut('fishrack', ox - d0[3]*6, oy - d0[2]*6, 0, {face: 'wall'}, 3); }
    else if (b.svc === 'savedhouse'){ nearPut('upboat', ox + d0[3]*3, oy + d0[2]*3, 0, null, 4); nearPut('stonebench', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'lane'}, 3); nearPut('px_figurehead', ox - d0[3]*5, oy - d0[2]*5, 2, null, 3); }
    else if (b.svc === 'twohalls'){ for (const s of [1, -1]) nearPut('stonebench', ox + d0[3]*3*s, oy + d0[2]*3*s, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'cocklehouse'){ nearPut('px_shellbank', ox + d0[3]*4, oy + d0[2]*4, 0, null, 4); nearPut('px_cocklesledge', ox - d0[3]*3, oy - d0[2]*3, 0, null, 4); }
    else if (b.svc === 'guidehouse'){ nearPut('hitchrail', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); nearPut('px_brob', ox - d0[3]*2, oy - d0[2]*2, 0, null, 2); nearPut('px_brob', ox - d0[3]*4, oy - d0[2]*4, 0, null, 2); nearPut('stonebench', ox - d0[3]*6, oy - d0[2]*6, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'posthouse'){ nearPut('px_postsound', ox + d0[3]*3, oy + d0[2]*3, 0, null, 4); nearPut('handcart', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'lane'}, 3); }      /* (the Hundred Meres') */
    else if (b.svc === 'oarhall'){ nearPut('px_oarrack', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 4); nearPut('stonebench', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'sawhall'){ nearPut('px_logpile', ox + d0[3]*4, oy + d0[2]*4, 0, {face: 'lane'}, 4); nearPut('px_sawstack', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'wall'}, 3); }
    else if (b.svc === 'boomhouse'){ nearPut('px_logpile', ox - d0[3]*4, oy - d0[2]*4, 0, {face: 'lane'}, 4); nearPut('stonebench', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'wheelhouse'){ nearPut('px_haulsheave', ox + d0[3]*3, oy + d0[2]*3, 0, null, 3); nearPut('px_haulsheave', ox - d0[3]*3, oy - d0[2]*3, 0, null, 3); nearPut('stonebench', ox - d0[3]*6, oy - d0[2]*6, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'upstairs'){ nearPut('px_ferryhorn', ox + d0[3]*2, oy + d0[2]*2, 0, null, 2); nearPut('stonebench', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'tarhouse'){ nearPut('barrelstack', ox + d0[3]*3, oy + d0[2]*3, 0, null, 3); nearPut('px_barkbundle', ox - d0[3]*2, oy - d0[2]*2, 0, null, 2); nearPut('px_tartrough', ox - d0[3]*5, oy - d0[2]*5, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'reedhall'){ nearPut('px_reedspire', ox + d0[3]*3, oy + d0[2]*3, 0, null, 3); nearPut('stonebench', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'marshalhall'){ nearPut('weaponrack', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'wall'}, 3); nearPut('hitchrail', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'lane'}, 3); nearPut('trough', ox - d0[3]*5, oy - d0[2]*5, 0, {face: 'wall'}, 3); }
    else if (b.svc === 'tolltower'){ nearPut('barrelstack', ox - d0[3]*3, oy - d0[2]*3, 0, null, 3); nearPut('stonebench', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); }
    else if (b.svc === 'mendhouse'){ nearPut('px_fawnpen', ox + d0[3]*4, oy + d0[2]*4, 0, {face: 'lane'}, 6); nearPut('px_foxhutch', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'lane'}, 4); nearPut('px_owlpost', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'lane'}, 3); nearPut('px_owlpost', ox - d0[3]*5, oy - d0[2]*5, 1, {face: 'lane'}, 4); nearPut('px_wirerack', ox - d0[3]*3, oy - d0[2]*3, 0, {face: 'lane'}, 4); nearPut('trough', ox + d0[3]*6, oy + d0[2]*6, 0, {face: 'wall'}, 4); }
    else if (b.svc === 'masonyard'){ nearPut('blockpile', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'wall'}, 2); nearPut('stonepile', ox - d0[3]*2, oy - d0[2]*2, 1, null, 2); nearPut('sawhorse', ox + d0[3]*4, oy + d0[2]*4, 0, {face: 'lane'}, 3); nearPut('handcart', ox - d0[3]*4, oy - d0[2]*4, 0, {face: 'lane'}, 3); }      // (iq-m5-309)
    else if (b.svc === 'bridgechapel'){ nearPut('lanternpost', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), b.x % 3, null, 2); nearPut('waycross', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'lane'}, 2); nearPut('stonebench', ox + d0[3]*3, oy + d0[2]*3, 0, {face: 'lane'}, 3); }
    // SF2 to SF4's hamlets (iq-m5-309): the boilers' baskets, driftwood and salt barrels; the cross house's trestles and the
    // drovers' rail; the shearing barn's pens and hay; the basket house's withy fence, rod bundles and a punt
    else if (b.svc === 'boilinghouse'){ nearPut('firewood', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'wall'}, 2); nearPut('baskets', ox - d0[3]*2, oy - d0[2]*2, 1, null, 2); nearPut('barrelstack', ox + d0[3]*4, oy + d0[2]*4, 0, null, 3); nearPut('cookpot', ox - d0[3]*4, oy - d0[2]*4, 0, null, 3); }
    else if (b.svc === 'crosshouse'){ nearPut('trestle', ox + d0[3]*2, oy + d0[2]*2, b.x % 4, {face: 'lane'}, 2); nearPut('hitchrail', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'lane'}, 2); nearPut('trough', ox + d0[3]*4, oy + d0[2]*4, 0, {face: 'wall'}, 3); }
    else if (b.svc === 'shearbarn'){ nearPut('cattlepen', ox + d0[3]*3, oy + d0[2]*3, b.x % 3, null, 5); nearPut('haystack', ox - d0[3]*2, oy - d0[2]*2, 0, null, 3); nearPut('sacks', ox - d0[3]*4, oy - d0[2]*4, 0, null, 3); }
    else if (b.svc === 'baskethouse'){ nearPut('withyfence', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'lane'}, 2); nearPut('reedstack', ox - d0[3]*2, oy - d0[2]*2, 0, null, 2); nearPut('baskets', ox + d0[3]*4, oy + d0[2]*4, 1, null, 3); }
    else if (b.svc === 'mootlodge'){ nearPut('stonebench', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 0, {face: 'lane'}, 2); nearPut('flowerbed', ox - d0[3]*2, oy - d0[2]*2, b.x % 4, null, 2); }
    else if (b.svc === 'eggerhut'){ nearPut('creels', ox + d0[3]*2, oy + d0[2]*2, 2, null, 2); nearPut('stonebench', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'lane'}, 2); }
    else if (b.svc === 'mummerscart'){ nearPut('stagewagon', ox + d0[2]*2 + d0[3]*2, oy + d0[3]*2 + d0[2]*2, b.x % 4, {face: 'centre'}, 4); for (let i = 0; i < 2; i++) nearPut('bench', ox + d0[2]*4 + d0[3]*(i*2), oy + d0[3]*4 + d0[2]*(i*2), 0, {face: 'centre'}, 3); }
    else if (b.svc === 'beastwagon'){ nearPut('cagewagon', ox + d0[2]*2 + d0[3]*2, oy + d0[3]*2 + d0[2]*2, b.x % 4 | (b.y % 4) << 2, {face: 'centre'}, 4); nearPut('haystack', ox - d0[3]*2, oy - d0[2]*2, 0, null, 2); }
    else if (b.svc === 'masterwagon'){ nearPut('wagon', ox + d0[3]*2, oy + d0[2]*2, 0, {face: 'lane'}, 3); nearPut('wagon', ox - d0[3]*3, oy - d0[2]*3, 1, {face: 'lane'}, 3); nearPut('bannerpole', ox, oy, 2, null, 2); }
    else if (b.svc === 'commandtent'){ nearPut('bannerpole', ox, oy, hashSeed(b.x, b.y) % 4, null, 2); nearPut('dummy', ox + d0[2]*3 + d0[3]*2, oy + d0[3]*3 + d0[2]*2, 0, {face: 'centre'}, 3); nearPut('dummy', ox + d0[2]*3 - d0[3]*2, oy + d0[3]*3 - d0[2]*2, 1, {face: 'centre'}, 3); nearPut('weaponrack', ox - d0[3]*3, oy - d0[2]*3, 0, null, 3); }
    else if (b.svc === 'settlerhut'){ nearPut('stonepile', ox + d0[3]*2, oy + d0[2]*2, 0, null, 3); nearPut('woodstack', ox - d0[3]*2, oy - d0[2]*2, 0, {face: 'wall'}, 2); nearPut('well', ox + d0[2]*4, oy + d0[3]*4, 0, null, 4); }
    else if (b.svc === 'fitter'){ const P0 = P.id; nearPut(P0 === 'hrimgard' || P0 === 'saltmere' ? 'hiderack' : P0 === 'reedmarsh' ? 'washline' : 'bannerpole', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 0, null, 2); }
    else if (b.svc === 'stiltloft' || b.svc === 'wisphouse'){ nearPut('woodstack', ox + (d0[3] ? 2 : 0), oy + (d0[2] ? 2 : 0), 0, {face: 'wall'}, 2); nearPut('rainbarrel', ox - (d0[3] ? 2 : 0), oy - (d0[2] ? 2 : 0), 0, null, 2); } }
  // the works begun here (src/world/works.js, the Treasury's town works): a work site, then the finished piece, each in
  // its own place, worked out from the place and the works before it
  const workSites = [];
  // a round market's disc and its streets' way in take no works (the Treasury's fountain or statue stands out on its cobbles)
  const noWorkOf = () => roundInfo && (() => { const a = new Uint8Array(W*H), [X, Y] = roundInfo.c, q = market; for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++){ const dx = x + .5 - X, dy = y + .5 - Y;
    if (Math.hypot(dx, dy) < roundInfo.R + 1.5 || Math.abs(dx) < roundInfo.hw + .6 || Math.abs(dy) < roundInfo.hw + .6) a[at(x, y)] = 1; } return a; })();
  // a city's new district (round 6, sim/districts.js): its own buildings follow its market or craft hall, each a work of
  // its own near the hall, built and finished with it
  if (works && works.length) works = works.flatMap(w => [w].concat(districtOf(P.id, w.kind).map(id => ({id: w.id + ':' + id, kind: id, start: w.start, done: w.done, at: w.at, near: w.id}))));
  /* the place grows (src/world/grow.js, 30 Oct): what heroes use keeps to the core (near a square, inside the old town),
     on a free plot or, failing one, on old houses' plots bought for it; the households move to a new quarter grown at a
     sensible edge (growTown); only what the core truly has no room for goes out to the new quarter */
  let growth = null;
  if (works && works.length){ const razed = [], squares = () => [market ? [market.x + market.w/2, market.y + market.h/2] : [W/2, H/2]].concat(metro ? metro.squares.map(q => [q.rect.x + q.rect.w/2, q.rect.y + q.rect.h/2]) : []);
    const mkApi = () => ({P, W, H, at, tiles, sky, street, fk, used, block, props, objs, bld, decals, market, gate: gateAt || [W/2, H - 3], PL, FK, noWork: noWorkOf(), ground, deco, razed, yards: yardsAll, fit: fitKey(P), deck: kind === 'stilt' ? (R, m) => { m = m || 0; for (let y = R.y - m; y < R.y + R.h + m; y++) for (let x = R.x - m; x < R.x + R.w + m; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.WATER){ water(x, y); open(x, y, FK.plank, true); } } fenSweep(); } : null,      /* (nothing grows through the new deck or pokes up before it) */      // (iq-m5-143: a work in a town on stilts stands on a deck laid over the water)
      openPlace: (svc, R, name) => openPlace(svc, R, name),
      core: coreOf(kind, squares(), [x0, y0, x1, y1]),
      building: (x, y, w, h, svc, o) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); used[i] = 0; } const b = building(x, y, w, h, svc, o);
        if (b && o && o.chapter){ b.name = 'The guild\'s chapter house'; if (b.id && rooms[b.id]) rooms[b.id].name = b.name; b.chapter = true; b.cstage = o.cstage || 1; b.craise = o.craise || 0; b.touch = kind; }
        else if (b && o && o.name){ b.name = o.name; if (b.id && rooms[b.id]) rooms[b.id].name = o.name; } return b; },
      furnish: b => furnish(b, {r, put, obj, deco, decals, kind, at, used, tiles, props, PL, P})});
    let api = mkApi(); const list = works.filter(w => !WORK_KINDS[w.kind].ground && !WORK_KINDS[w.kind].virtual), plan = planWorks(api, list);
    for (const {work, rect} of plan){ const got = placeWork(api, work, {rect}); if (got) workSites.push(got); if (got && got.b && DISTRICT_BLD[got.b.svc]) dressDistrict(got.b, got.yard, got.rect, got.open); }
    const missed = list.filter(w => WORK_KINDS[w.kind].use && !plan.some(q => q.work === w));
    if (!camp && (razed.length || missed.length || prosS)) growth = growTown(razed, missed, PROSPER_HOMES[prosS] || 0);
    api = mkApi();
    // what the core had no room for at all: on the lot the new quarter kept for it (reason: outskirts)
    if (growth && growth.lot) for (const w of missed){ const hall = w.near ? workSites.find(q => q.work.id === w.near) : null; if (w.near && !hall) continue;
      const taken = new Set(); for (const q of workSites) if (q.rect) for (let y = q.rect.y - 2; y <= q.rect.y + q.rect.h + 1; y++) for (let x = q.rect.x - 2; x <= q.rect.x + q.rect.w + 1; x++) taken.add(at(x, y));
      const R = placeWork(api, w, {plan: true, outskirts: true, within: growth.lot, taken, near: [growth.lot[0] + 2, growth.lot[1] + 2]}); if (!R) continue;
      const got = placeWork(api, w, {rect: R}); if (!got) continue; got.grown = true; got.why = 'outskirts'; workSites.push(got); growth.out.push({kind: w.kind, why: 'outskirts'}); if (got.b){ got.b.grown = true; if (DISTRICT_BLD[got.b.svc]) dressDistrict(got.b, got.yard, got.rect, got.open); } }
    if (growth) for (const w of missed) if (!workSites.some(q => q.work === w)) growth.lost.push(w.kind);
    for (const w of works.filter(q => WORK_KINDS[q.kind] && WORK_KINDS[q.kind].ground)){ const got = placeWork(api, w); if (got) workSites.push(got); } }
  /* ---------------- the place grows (src/world/grow.js): a new quarter at an edge for the households whose houses were
     bought for what heroes use in the core (and a lot for anything the core had no room for at all). The edge: one the
     realm map can take (growSides) where the town has land at its edge and a street to join (outside the gate where it
     is walled); a main street at the side streets' width out from that street, lanes across it, houses fronting them
     back to back with gardens between, a green with a well and trees, fields beyond. In cells: u along the edge, v out
     from it (v < 0 the old ground just inside the edge, where it is free) */
  function growTown(razed, missed, more){
    const G = {side: null, razed: razed.length, homes: 0, rehoused: 0, out: [], lost: [], reason: null, rect: null, lot: null, q: null, D: 0};
    if (kind === 'stilt'){ G.reason = 'nogrow'; G.why = 'a town on stilts over the fen has no edge of dry ground to grow on'; return G; }
    const SWk = STREETW[kind] || STREETW.town, MS = SWk[1], LS = SWk[2], laneF = kind === 'village' ? FK.sand : FK.cobble, hd = GROW.depth, need = razed.length + GROW.extra + (more | 0);
    const feet = missed.map(w => WORK_KINDS[w.kind].foot), lotS = feet.length ? Math.max(...feet.map(f => Math.max(f[0], f[1]))) + 3 : 0;
    // as many lanes as the edge needs: each lane has a row of houses either side, on both sides of the main street
    const room = Math.floor((Math.min(W, H) - MS - 12)/2); let k = 1, per = 2;
    for (k = 1; k <= 3; k++){ per = Math.max(2, Math.ceil(need/(4*k))); if (per <= GROW.maxPer && per*8 + 1 <= room) break; }
    k = Math.min(k, 3); per = Math.max(2, Math.min(per, Math.floor((room - 1)/8)));
    const S = per*8 + 1, SL = Math.min(room, S + (lotS ? lotS + 2 : 0));      // (SL: the half with the lot kept by the main street)
    const dA0 = lotS ? Math.max(hd, lotS) : hd, Qd = 2 + k*(LS + hd) + dA0 + (k - 1)*(hd + GROW.yard) + 3;      // green, then for each lane: the row before it, the lane, the row after; gardens between
    const W0 = W, H0 = H, half = Math.max(8, (x1 - x0)/2), cx = (x0 + x1)/2, cy = (y0 + y1)/2;
    const cellOld = (s, u, v) => s === 's' ? at(u, H0 + v) : s === 'n' ? at(u, -1 - v) : s === 'e' ? at(W0 + v, u) : at(-1 - v, u);
    const inBldOld = new Uint8Array(W*H); for (const b of bld) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ const i = at(x, y); if (i >= 0) inBldOld[i] = 1; }      // (open grounds too: a churchyard, a field)
    // what grows wild at the town's edge (trees, undergrowth, animals) gives way to the new quarter; anything built does not
    const wild = new Uint8Array(W*H), WILDG = new Set(['nature', 'animal']); for (const p of props){ const e = entry(p.type); const i = at(Math.floor(p.x), Math.floor(p.y)); if (i >= 0) wild[i] = e && WILDG.has(e.g) ? Math.max(wild[i], 1) : 2; }
    for (const o of objs){ const e = entry(o.type), v0 = e && WILDG.has(e.g) && !o.in ? 1 : 2; for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++){ const i = at(x, y); if (i >= 0) wild[i] = Math.max(wild[i], v0); } }
    const freeOld = i => i >= 0 && tiles[i] === T.FLOOR && sky[i] && !street[i] && !inBldOld[i] && (wild[i] === 1 || !used[i] && !block[i] && !wild[i]);
    // the gate's side (the road in on the town's own plan)
    const gs = gateAt ? (gateAt[1] > H0*.7 ? 's' : gateAt[1] < H0*.3 ? 'n' : gateAt[0] > W0*.7 ? 'e' : 'w') : 's';
    const shapeFor = s => { const L0 = s === 's' || s === 'n' ? W0 : H0, along = (SL + S + MS)/2/half, out = s === 's' ? H0 - y1 : s === 'n' ? y0 : s === 'e' ? W0 - x1 : x0;
      return [-along, (out - 6)/half, along, (out - 6 + Qd)/half]; };
    const order = growSides(P, shapeFor, gs);
    // where on an edge: a street to join, free ground to stand on (no water, no wall), the shortest way in
    const planSide = s => { const L0 = s === 's' || s === 'n' ? W0 : H0; let best = null;
      for (let uc = SL + 3; uc + MS + S + 3 < L0; uc++){ let wet = false;
        for (let u = uc - SL - 3; u < uc + MS + S + 3 && !wet; u++){ const i = cellOld(s, u, -1); if (i < 0 || tiles[i] !== T.FLOOR) wet = true; }
        if (wet) continue;
        // free rows inward along the whole span (the connector's own columns may be a street already)
        let f = 0; for (; f < 12; f++){ let ok = true; for (let u = uc - SL - 1; u < uc + MS + S + 1 && ok; u++){ const i = cellOld(s, u, -1 - f); if (!(freeOld(i) || (u >= uc && u < uc + MS && i >= 0 && street[i] && tiles[i] === T.FLOOR && sky[i]))) ok = false; } if (!ok) break; }
        // the connector: straight in from the quarter until it meets a street, over open ground only
        let conn = -1, rank = 0; for (let d = 0; d < 48; d++){ let hit = 0, bad = false;
          for (let u = uc; u < uc + MS; u++){ const i = cellOld(s, u, -1 - f - d); if (i < 0 || tiles[i] !== T.FLOOR || inBldOld[i] || (!sky[i])){ bad = true; break; } if (street[i]) hit = Math.max(hit, street[i]); }
          if (hit){ conn = d; rank = hit; break; } if (bad) break; }
        if (conn < 0) continue;
        const sc = -conn + Math.min(f, 10)*.3 + Math.min(rank, 3)*2 - Math.abs(uc + MS/2 - (s === 's' || s === 'n' ? cx : cy))*.02 + (hashSeed('grow', P.id, s, uc) % 100)/1000;
        if (!best || sc > best.sc) best = {uc, f, conn, sc}; }
      return best; };
    let pick = null; for (const s of order.sides){ const q = planSide(s); if (q){ pick = Object.assign(q, {side: s}); break; } }
    if (!pick){ G.reason = 'nogrow'; G.why = order.skip.length ? order.skip.map(q => `${q.side}: ${q.why}`).join('; ') : 'no edge of the town has land and a street to join'; return G; }
    const s = pick.side, vs = pick.f >= 4 ? -(pick.f - 2) : 0, D = Math.max(0, vs + Qd + GROW.outer);
    G.side = s; G.D = D;
    regrid(s, D);
    const ox = s === 'w' ? D : 0, oy = s === 'n' ? D : 0;
    const XY = (u, v) => s === 's' ? [u, H0 + v] : s === 'n' ? [u, D - 1 - v] : s === 'e' ? [W0 + v, u] : [D - 1 - v, u];
    const rect = (u, v, du, dv) => { const [ax, ay] = XY(u, v), [bx, by] = XY(u + du - 1, v + dv - 1); return {x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(bx - ax) + 1, h: Math.abs(by - ay) + 1}; };
    const und = (L, it) => { const n0 = L.length; PL.undo(it); if (L.length === n0){ const j = L.indexOf(it); if (j >= 0) L.splice(j, 1); } };
    const dropAt = i => { const x = i % W, y = (i / W) | 0;
      for (let q = props.length - 1; q >= 0; q--){ const p = props[q]; if (Math.floor(p.x) === x && Math.floor(p.y) === y) und(props, p); }
      for (let q = objs.length - 1; q >= 0; q--){ const o = objs[q]; if (x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h){ und(objs, o); for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++){ const j = at(xx, yy); if (j >= 0){ block[j] = 0; used[j] = 0; } } } }
      block[i] = 0; used[i] = 0; };
    const carveR = (R, rank) => { for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++){ const i = at(x, y); if (i < 0) continue; if (used[i] || block[i]) dropAt(i); open(x, y, laneF, true); street[i] = Math.max(street[i], rank); used[i] = 0; } };
    const uc = pick.uc, u0 = uc - SL - 1, u1 = uc + MS + S + 1;
    // the connector through the old ground to the street it meets, then the main street out through the quarter
    const conn0 = -pick.f - pick.conn; if (vs > conn0) carveR(rect(uc, conn0, MS, vs - conn0), 2);
    let v = vs; const homes = [], green = [], yards = [];
    green.push([v, 2]); v += 2;
    const lanes = [];
    for (let j = 0; j < k; j++){ const dA = j === 0 ? dA0 : hd; const rowA = v; v += dA; const lv = v; v += LS; const rowB = v; v += hd;
      lanes.push(lv); carveR(rect(u0 - 1, lv, u1 - u0 + 2, LS), 1);
      for (const [rv, dd, front] of [[rowA, dA, 'after'], [rowB, hd, 'before']]){
        for (const side of [-1, 1]){ let at0 = side < 0 ? uc : uc + MS, n = 0;
          if (j === 0 && rv === rowA && side < 0 && lotS){ G.lot = rect(uc - lotS, rv, lotS, dd); at0 -= lotS + 2; }      // the lot kept for what the core had no room for, by the main street
          while (n < 12){ const h = hashSeed('gq', P.id, j, rv, side, n), pw = GROW.house[h % 2], gap = h % 3 === 0 ? 2 : 0, ua = side < 0 ? at0 - pw : at0;
            if (side < 0 ? ua < u0 : ua + pw > u1) break;
            const R0 = front === 'after' ? rect(ua, rv + dd - hd, pw, hd) : rect(ua, rv, pw, hd);
            homes.push({R: R0, gap: gap ? (side < 0 ? rect(ua - gap, front === 'after' ? rv + dd - hd : rv, gap, hd) : rect(ua + pw, front === 'after' ? rv + dd - hd : rv, gap, hd)) : null});
            at0 = side < 0 ? ua - gap : ua + pw + gap; n++; } } }
      if (j < k - 1){ yards.push([v, GROW.yard]); v += GROW.yard; } }
    const vEnd = v; carveR(rect(uc, vs, MS, vEnd - vs), 2); green.push([v, 3]);
    // the houses, furnished; the first ones are the households moved out of the core
    let n = 0; for (const q of homes){ const R0 = q.R; let ok = true; for (let y = R0.y; y < R0.y + R0.h && ok; y++) for (let x = R0.x; x < R0.x + R0.w && ok; x++){ const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR || street[i]) ok = false; } if (!ok) continue;
      for (let y = R0.y; y < R0.y + R0.h; y++) for (let x = R0.x; x < R0.x + R0.w; x++){ const i = at(x, y); if (used[i] || block[i]) dropAt(i); }
      const old = razed[n] || null, b = building(R0.x, R0.y, R0.w, R0.h, 'home', {poor: old ? old.poor : false, rich: old ? old.rich : false});
      if (!b) continue; b.grown = true; if (n < razed.length){ b.rehoused = true; G.rehoused++; } if (old && old.quarter) b.quarter = old.quarter; n++;
      furnish(b, {r, put, obj, deco, decals, kind, at, used, tiles, props, PL, P}); enrich(b, {PL, at, used, tiles, block, deco, decals, props, objs, P}); spanIn(PL, b, P);
      if (q.gap){ const g0 = q.gap, hh = hashSeed('gqg', P.id, g0.x, g0.y); obj(hh % 2 ? 'flowerbed' : 'hedge', g0.x, g0.y + (g0.h > 2 ? 1 : 0), 0) || obj('hedge', g0.x, g0.y, 0); } }
    G.homes = n;
    // the green with its well and benches by the main street, trees in the gardens and along the ends
    const L = green.concat(yards); for (const [gv, gd] of L) for (let u = u0; u < u1; u += 4){ if (u >= uc - 1 && u <= uc + MS) continue; const [x, y] = XY(u, gv); tree(x, y, gd >= 3 ? 'green' : 'yard', hashSeed('gqt', P.id, u, gv)); }
    { const [wx, wy] = XY(uc + MS + 1, vEnd + 1); obj('well', wx, wy, 1) || nearPut('well', wx, wy, 1, null, 2); const [bx, by] = XY(uc - 2, vEnd + 1); nearPut('stonebench', bx, by, 0, {face: 'lane'}, 2); }
    for (let u = u0 - 4; u < u1 + 4; u += 5){ const [x, y] = XY(u, vEnd + 3 + (u % 2)); if (inB(x, y)) tree(x, y, 'wild', hashSeed('gqf', P.id, u)); }
    // the ground's cover as the rest of the place has it: snow in the north, ash in the Cinder Reach, mud in the fen, leaves
    // elsewhere; the tracks trodden (on the new strip and the quarter, not twice where it was already laid)
    { const ux0 = s === 'w' ? 0 : s === 'e' ? W0 : 0, uy0 = s === 'n' ? 0 : s === 's' ? H0 : 0, ux1 = s === 'w' ? D : s === 'e' ? W : W, uy1 = s === 'n' ? D : s === 's' ? H : H, Q = rect(u0 - 1, vs, u1 - u0 + 2, 0 - vs);
      const cover = (x, y) => { const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR || !sky[i]) return; const h0 = hashSeed('c', P.id, x, y) % 1000;
        if (street[i]){ if (street[i] >= 2 && hashSeed('t', P.id, i) % 100 < 22) decal(snowy ? 'd_snow2' : 'd_mud', x, y); return; } if (used[i]) return;
        if (snowy) decal(h0 % 5 ? 'd_snow0' : 'd_snow1', x, y); else if (ashy && h0 < 220) decal(h0 < 120 ? 'd_ash' : 'd_dirt', x, y); else if (fen && h0 < 90) decal(h0 % 3 ? 'd_mud' : 'd_weeds', x, y); else if (h0 < 40) decal(h0 % 3 === 0 ? 'd_leaves' : h0 % 3 === 1 ? 'd_weeds' : 'd_mud', x, y); };
      for (let y = uy0; y < uy1; y++) for (let x = ux0; x < ux1; x++) cover(x, y);
      if (vs < 0){ const had = new Set(decals.map(dd => dd.r*W + dd.c)); for (let y = Q.y; y < Q.y + Q.h; y++) for (let x = Q.x; x < Q.x + Q.w; x++) if (!had.has(y*W + x)) cover(x, y); } }
    // the realm map's summary: the quarter as a share of the old town's half width, u along the edge, v from its edge
    const all = rect(u0 - 1, vs, u1 - u0 + 2, vEnd - vs + 3); G.rect = all;
    const tan = s === 's' ? [-1, 0] : s === 'n' ? [1, 0] : s === 'e' ? [0, 1] : [0, -1], nrm = SIDES[s], ccx = cx + ox, ccy = cy + oy;
    const edge = s === 's' ? y1 + oy : s === 'n' ? y0 + oy : s === 'e' ? x1 + ox : x0 + ox;
    const uS = (x, y) => ((x - ccx)*tan[0] + (y - ccy)*tan[1])/half, vS = (x, y) => (s === 's' ? y - edge : s === 'n' ? edge - y : s === 'e' ? x - edge : edge - x)/half;
    const c1 = [all.x, all.y], c2 = [all.x + all.w, all.y + all.h], us = [uS(...c1), uS(...c2)], vv = [vS(...c1), vS(...c2)];
    G.q = [+Math.min(...us).toFixed(3), +Math.min(...vv).toFixed(3), +Math.max(...us).toFixed(3), +Math.max(...vv).toFixed(3)]; G.main = rect(uc, vs, MS, vEnd - vs); G.lanes = lanes.map(lv => rect(u0 - 1, lv, u1 - u0 + 2, LS));
    if (G.lot) G.lot = [G.lot.x, G.lot.y, G.lot.x + G.lot.w, G.lot.y + G.lot.h];
    return G; }
  /* the grid made bigger by D cells on side s; on the north or the west everything already laid moves by D */
  function regrid(s, D){ if (!D) return; const W0 = W, H0 = H, ox = s === 'w' ? D : 0, oy = s === 'n' ? D : 0;
    W = W0 + (s === 'e' || s === 'w' ? D : 0); H = H0 + (s === 's' || s === 'n' ? D : 0);
    const re = (A, fv) => { const B = new A.constructor(W*H); if (fv) B.fill(fv); for (let y = 0; y < H0; y++) B.set(A.subarray(y*W0, y*W0 + W0), (y + oy)*W + ox); return B; };
    tiles = re(tiles); fk = re(fk); wk = re(wk, 1); sky = re(sky); block = re(block); used = re(used); street = re(street);
    for (let k = 0; k < doorOut.length; k++){ const i = doorOut[k]; doorOut[k] = (((i / W0) | 0) + oy)*W + (i % W0) + ox; }
    // the new ground: grass (or the place's own), and the water at the old edge carried on (the sea, a river)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const ux = x - ox, uy = y - oy; if (ux >= 0 && uy >= 0 && ux < W0 && uy < H0) continue;
      const ex = Math.max(0, Math.min(W0 - 1, ux)), ey = Math.max(0, Math.min(H0 - 1, uy)), j = (ey + oy)*W + ex + ox;
      if (tiles[j] === T.WATER) water(x, y); else open(x, y, ground, true); }
    if (ox || oy) shiftAll(ox, oy); if (ox || oy) for (const q of ramp){ q[0] += ox; q[1] += oy; }
    Object.assign(PLG, {W, H, tiles, used, block}); }
  /* a mining and forge town's forges (iq-m5-145, Cinderhold's proposal of iq-m5-085): each forge and smithy's slag tipped
     beside it, a small heap on open ground off every street and clear of every door (the World Builder's placer, its
     own hashes, nothing else in the town moves); none in a village's smithy, which never had the furnace for it */
  /* Larkspire (iq-m5-187, the Wealdkin's city; PLACE_STYLE weald): the town stands among giant trees, thirty people tall,
     on open ground off the streets and clear of every building; tree-halls raised on their platforms between them, rope
     walkways running out from the halls over the open ground, lantern posts of coloured glass along the streets, and the
     falls where the river comes down at the town's edge. Through the placer, its own hashes; nothing else moves */
  if (P.style === 'weald'){ const wh = (a, b, c) => hashSeed('weald', P.id, a, b, c);
    const clear = (x, y, w, h, m) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0 || tiles[i] !== T.FLOOR || used[i] || street[i] || !sky[i]) return false; }
      for (const B of bld) if (x - m < B.x + B.w && B.x < x + w + m && y - m < B.y + B.h && B.y < y + h + m) return false; return true; };
    const halls = [];
    for (let y = 3, n = 0; y < H - 6; y += 5) for (let x = 3 + (y % 2)*2; x < W - 6 && n < 18; x += 6){ const jx = x + wh(x, y, 1) % 3, jy = y + wh(x, y, 2) % 3;
      if (wh(x, y, 3) % 5 < 3 && clear(jx, jy, 4, 4, 1) && obj('gianttree', jx, jy, wh(x, y, 4) % 4)) n++; }
    for (let y = 4, n = 0; y < H - 5; y += 6) for (let x = 5; x < W - 5 && n < 7; x += 7){ const jx = x + wh(x, y, 5) % 3, jy = y + wh(x, y, 6) % 3;
      if (wh(x, y, 7) % 3 === 0 && clear(jx, jy, 3, 3, 1)){ const q = obj('treehall', jx, jy, faced(n % 3, 0)); if (q){ n++; halls.push([jx, jy]); } } }
    for (const [hx, hy] of halls) for (let k = 0, x = hx + 3; k < 5; k++, x++){ const i = at(x, hy + 1); if (i < 0 || tiles[i] !== T.FLOOR || used[i] || street[i] || !obj('walkway', x, hy + 1, faced(k && k < 4 ? 1 : 0, 0))) break; }
    for (let i = 0, n = 0; i < W*H && n < 40; i++){ const x = i % W, y = (i / W) | 0; if (street[i] || tiles[i] !== T.FLOOR || used[i] || !sky[i] || (x + 2*y) % 7) continue;
      if (![at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1)].some(j => j >= 0 && street[j])) continue; if (obj('lanternpost', x, y, wh(x, y, 8) % 3)) n++; }
    // the falls on the river's bank, pouring into the water at its foot (its front, +y, over the river)
    falls: for (let y = H - 22; y < H - 3; y++) for (let x = W - 6; x > 2; x--){ let ok = true; for (let yy = 0; yy < 2 && ok; yy++) for (let xx = 0; xx < 3; xx++){ const i = at(x + xx, y + yy); if (i < 0 || tiles[i] !== T.FLOOR || used[i] || street[i]) ok = false; }
      for (let xx = 0; xx < 3 && ok; xx++){ const j = at(x + xx, y + 2); if (j < 0 || tiles[j] !== T.WATER) ok = false; }
      if (ok && obj('waterfall', x, y, 0)) break falls; } }
  if (kind === 'mining'){ const offWay = own => (x, y, w, h) => { for (let yy = y - 1; yy <= y + h; yy++) for (let xx = x - 1; xx <= x + w; xx++){ const i = at(xx, yy); if (i < 0) return 'out'; if (street[i] && yy >= y && yy < y + h && xx >= x && xx < x + w) return 'street'; }
      for (const B of bld){ if (x < B.x + B.w && B.x < x + w && y < B.y + B.h && B.y < y + h) return 'building';      // (never inside a building or a walled yard)
        if (x + 1 < B.x + B.w && B.x < x + w + 2 && y + 1 < B.y + B.h && B.y < y + h + 2) return 'hidden';      // (nor just behind one, where it would never be seen)
        if (B !== own && x - 1 < B.x + B.w && B.x < x + w + 1 && y - 1 < B.y + B.h && B.y < y + h + 1) return 'house';      // (nor against another's walls)
        for (const d of B.doors || []){ const dx = d[0] + d[2], dy = d[1] + d[3]; if (dx >= x - 1 && dx <= x + w && dy >= y - 1 && dy <= y + h) return 'door'; } } return null; };
    for (const b of bld){ if (b.open || (b.svc !== 'forge' && b.svc !== 'smithy')) continue; const d0 = (b.doors || [])[0]; if (!d0) continue;
      const bx = d0[2] ? b.x + 1 : b.x + b.w, by = d0[2] ? b.y + b.h : b.y + 1;      // beside it, on the side towards the viewer that is not its door's
      PL.near('slagheap', bx, by, hashSeed('slag', P.id, b.x, b.y) % 4, {test: offWay(b)}, 3); } }
  function shiftAll(ox, oy){ const seen = new Set(), xy = q => { if (!q || seen.has(q)) return; seen.add(q); q.x += ox; q.y += oy; }, cr = q => { if (!q || seen.has(q)) return; seen.add(q); q.c += ox; q.r += oy; }, pt = a => { if (!a || seen.has(a)) return; seen.add(a); a[0] += ox; a[1] += oy; };
    props.forEach(xy); objs.forEach(xy); decals.forEach(cr); deco.forEach(cr); Object.values(rooms).forEach(xy); horses.forEach(pt); bridgesL.forEach(xy); yardsAll.forEach(xy); moor.forEach(m => { pt(m[0]); pt(m[1]); });
    for (const b of bld){ if (seen.has(b)) continue; seen.add(b); b.x += ox; b.y += oy; if (b.ix != null){ b.ix += ox; b.iy += oy; } for (const d of b.doors || []){ d[0] += ox; d[1] += oy; } }
    xy(market); if (gateAt) pt(gateAt); midX += ox; x0 += ox; x1 += ox; y0 += oy; y1 += oy;
    if (spanMkt) for (const q of [spanMkt.c, spanMkt.lane, ...spanMkt.stalls.flatMap(S => [S.front, S.back])]) if (!seen.has(q)){ seen.add(q); if (q === spanMkt.lane){ q[0] += ox; q[1] += ox; } else pt(q); }
    if (roundInfo){ pt(roundInfo.c); pt(roundInfo.crier); for (const q of roundInfo.stalls){ if (seen.has(q)) continue; seen.add(q); q.x += ox; q.y += oy; pt(q.front); pt(q.back); } }
    if (metro) for (const q of metro.squares){ xy(q.rect); for (const mk of q.marks || []){ mk[1] += ox; mk[2] += oy; } (q.standards || []).forEach(pt); }
    for (const w of workSites){ xy(w.rect); if (w.rect){ pt(w.rect.a); pt(w.rect.b); } (w.spots || []).forEach(pt); }
    for (const q of PL.ledger){ if (!seen.has(q)){ seen.add(q); q.x += ox; q.y += oy; } if (Array.isArray(q.mode)) pt(q.mode); if (q.ctx && q.ctx.centre) pt(q.ctx.centre); }
    PL.lights.forEach(pt); }

  yield 'works';
  // the training yard (iq-m5-052, the user's point 2; after the works, which keep their plots): open ground of packed earth in every town by its size (a small one
  // in a village; none at a camp or a fair), near the middle, off the streets but beside one: dummies along its far side,
  // the archery butts at one end and a weapon rack, each through the placer turned to face the yard. A Company hero with
  // nothing else wanted drills here (sim/life.js 'yard': small, slow, capped)
  { const YS = YARD_SIZE[kind]; if (YS && !camp){ let [yw, yh] = YS; const c0 = market ? [market.x + market.w/2, market.y + market.h/2] : [W/2, H/2];
      let deck = false;      // a fen town's yard is a drill deck of planks over the water, off a boardwalk
      const inSquare = (x, y) => [market].concat(metro ? metro.squares.map(q => q.rect) : []).some(q => q && x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);      // (beside the square, never on it: its stalls and benches face its middle)
      const okCell = (x, y) => { const i = at(x, y); return i >= 0 && (tiles[i] === T.FLOOR && sky[i] || deck && tiles[i] === T.WATER) && !street[i] && !used[i] && !block[i] && !inSquare(x, y); };
      // its own ground, clear of walls where it can be (a cramped hold or a fen town on its boardwalks takes what there is)
      const fits = (x, y, loose) => { for (let yy = y; yy < y + yh; yy++) for (let xx = x; xx < x + yw; xx++) if (!okCell(xx, yy)) return false;
        let lane = false; for (let yy = y - 1; yy <= y + yh; yy++) for (let xx = x - 1; xx <= x + yw; xx++){ if (xx >= x && xx < x + yw && yy >= y && yy < y + yh) continue; const i = at(xx, yy); if (i < 0 || (!loose && (tiles[i] !== T.FLOOR || used[i] || block[i]))) return false; if (street[i] && tiles[i] === T.FLOOR) lane = true; }      // (clear ground all round it unless it must squeeze in, iq-m5-086)
        return lane; };
      // a place heroes use, so it keeps to the core as the works do (src/world/grow.js coreOf: within reach of a square,
      // inside the old town); only when the core has no ground for it at all does it take the nearest ground beyond
      const sqs = [c0].concat(metro ? metro.squares.map(q => [q.rect.x + q.rect.w/2, q.rect.y + q.rect.h/2]) : []), core = coreOf(kind, sqs, [x0, y0, x1, y1]);
      const inCore = (cx, cy) => cx >= core.box[0] && cy >= core.box[1] && cx <= core.box[2] && cy <= core.box[3] && core.sq.some(([qx, qy]) => Math.hypot(cx - qx, cy - qy) <= core.R);
      let best = null; const yw0 = yw, yh0 = yh;
      for (const needCore of [true, false]){ if (best) break; yw = yw0; yh = yh0; deck = false;
        /* (iq-m5-086, the audit: "Reedmarsh's training yard in the fen"): its own clear ground first, then a little smaller
           and still clear; a fen town then builds it a drill deck over the water off a boardwalk before it squeezes one in
           between walls; anywhere else the walls may close round it */
        const PASSES = [[0, 0], [0, 1]].concat(kind === 'stilt' ? [[1, 1, 1]] : [], [[1, 0], [1, 1]]);
        for (const [loose, small, dk] of PASSES){ if (best) break; yw = small ? Math.max(3, yw0 - 1) : yw0; yh = small ? Math.max(3, yh0 - 1) : yh0; deck = !!dk;
        for (let d = 1; d < W/2 && !best; d++) for (let oy = -d; oy <= d && !best; oy++) for (let ox = -d; ox <= d && !best; ox++){ if (Math.max(Math.abs(ox), Math.abs(oy)) !== d) continue;
          const x = Math.round(c0[0] - yw/2 + ox), y = Math.round(c0[1] - yh/2 + oy); if (needCore && !inCore(x + yw/2, y + yh/2)) continue; if (fits(x, y, !!loose)) best = [x, y]; } } }
      if (best){ const [x, y] = best, cx = x + yw/2, cy = y + yh/2;
        for (let yy = y; yy < y + yh; yy++) for (let xx = x; xx < x + yw; xx++){ if (tiles[at(xx, yy)] === T.WATER) open(xx, yy, FK.plank, true); fk[at(xx, yy)] = deck ? FK.plank : FK.sand; }
        PL.within({centre: [cx, cy], tag: 'yard'}, () => { for (let k = 0, xx = x; xx < x + yw - 1; xx += 2, k++) obj('dummy', xx, y, k % 3, {face: 'centre'});
          obj('target', x + yw - 1, y + yh - 1, 0, {face: 'centre'}) || obj('target', x + yw - 1, y + yh - 2, 0, {face: 'centre'}); obj('weaponrack', x, y + yh - 1, 0, {face: 'centre'}); });
        for (let k = 0; k < 3; k++) decal('d_straw', x + (k*3) % yw, y + 1 + k % Math.max(1, yh - 1));
        const b = openRoom('yard', x, y, yw, yh, 'Training yard'); b.yard = true;
        for (let yy = y; yy < y + yh; yy++) for (let xx = x; xx < x + yw; xx++) used[at(xx, yy)] = 1; } } }
  /* the new district's buildings made unmistakable (round 6, iq-m5-049b: "each one unmistakable at a glance"): each
     stands with its own yard beside it (src/world/works.js yard) and its trade's own great things there, through the
     placer, faced to the street: the glassworks' brick cone kiln rising over its roof, its furnace mouths glowing; the
     chandler's yard of anchors, oars, hawsers, tar and lanterns under a striped awning; the assay house's strongroom
     tower; the bellfoundry's casting pit with a bell mould in it, a new bell in its frame and its tall chimney stack;
     the mead hall's fire pit and banners; the tannery's hides on their racks and its tan vats. The ropewalk is no house
     at all: its open bays run the length of its plot (openPlace). The merchant companies' hall stands grand on its own */
  function dressDistrict(b, Y, R, isOpen){
    const d0 = b.doors && b.doors[0], ox = d0 ? d0[0] + d0[2]*2 : b.x + b.w/2, oy = d0 ? d0[1] + d0[3]*2 : b.y + b.h + 1, ax = d0 && d0[3] ? 2 : 0, ay = d0 && d0[2] ? 2 : 0;
    const north = Y ? (() => { let n = 0, sth = 0; for (let x = Y.x; x < Y.x + Y.w; x++){ if (street[at(x, Y.y - 1)]) n++; if (street[at(x, Y.y + Y.h)]) sth++; } return n > sth; })() : false;
    const yv = (v, hgt) => !Y ? 0 : north ? Y.y + v : Y.y + Y.h - v - (hgt || 1);      // a row in from the street side of the yard
    const floor = (kind, marks) => { if (!Y) return; for (let y = Y.y; y < Y.y + Y.h; y++) for (let x = Y.x; x < Y.x + Y.w; x++){ const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR) continue; fk[i] = kind; if (marks && hashSeed('dy', x, y) % 3 === 0) decal(marks[hashSeed('dy2', x, y) % marks.length], x, y); } };
    const PU = (type, x, y, v, o) => PL.put(type, x, y, v || 0, o) || nearPut(type, x, y, v || 0, o || null, 2);
    switch (b.svc){
      case 'glassworks': floor(FK.sand, ['d_ash', 'd_dirt']); PU('kiln', Y.x, yv(2, 3), 0); PU('woodstack', Y.x + 3, yv(0), 0, {face: 'wall'}); PU('cratestack', Y.x, yv(0), 1); break;
      case 'chandlery': floor(FK.cobble); PL.within({centre: [Y.x + Y.w/2, north ? Y.y - 2 : Y.y + Y.h + 2], tag: 'yard'}, () => PU('shipgoods', Y.x, yv(1, 2), b.x & 1, {face: 'lane'})); PU('barrelstack', Y.x + 3, yv(4), 0); PU('cratestack', Y.x, yv(4), 1); PU('lamppost', Y.x + 3, yv(0), 0); PU('anchor', Y.x + Y.w - 2, Y.y + Y.h - 1, 0); break;
      case 'assayhouse': floor(FK.flag); PU('strongtower', Y.x, yv(2, 2), kind === 'mining' ? 1 : 0, {face: 'lane'}); PU('bannerpole', ox + ax, oy + ay, 0); PU('bannerpole', ox - ax, oy - ay, 1); break;
      case 'bellfoundry': floor(FK.sand, ['d_ash', 'd_rubble', 'd_dirt']); PU('castpit', Y.x + 1, yv(2, 2), 0); PU('stack', Y.x + 4, yv(Y.h - 1), 0); PU('bellframe', Y.x + 3, yv(0), 0, {face: 'lane'}); PU('woodstack', Y.x, yv(5), 0, {face: 'wall'}); PU('cargo', Y.x + 4, yv(4), 1); break;
      case 'meadhall': floor(FK.flag); PU('firepit', Y.x, yv(2), 0); PU('bannerpole', Y.x + 1, yv(0), 0); PU('bannerpole', Y.x + 1, yv(4), 1); PU('woodstack', Y.x, yv(5), 0, {face: 'wall'}); break;
      case 'tannery': floor(FK.sand, ['d_mud', 'd_stain']); PU('tanvat', Y.x, yv(0), 0); PU('hiderack', Y.x, yv(2), 6); PU('hiderack', Y.x + 1, yv(2), 7); PU('hiderack', Y.x, yv(4), 6); PU('rainbarrel', Y.x + 3, yv(4), 0); break;
      case 'mcompanies': PU('bannerpole', ox + ax, oy + ay, 2); PU('bannerpole', ox - ax, oy - ay, 3); PU('stonebench', ox + 2*ax + (ay ? 0 : 1), oy + 2*ay + (ax ? 0 : 1), 0, {face: 'lane'}); break;
      case 'ropewalk': { if (!isOpen || !R) break; let n = 0, sth = 0; for (let x = R.x; x < R.x + R.w; x++){ if (street[at(x, R.y - 1)]) n++; if (street[at(x, R.y + R.h)]) sth++; }
        const by = n > sth ? R.y + 1 : R.y;      // the bays back from the street, a walk along their front
        for (let x = R.x; x < R.x + R.w; x++){ const k = x === R.x ? 1 : x === R.x + R.w - 1 ? 2 : 0; PL.put('ropebay', x, by, k | ((x - R.x) % 2 === 0 ? 4 : 0) | (P.id === 'saltmere' ? 0 : 16)); }
        PU('barrelstack', R.x + R.w - 2, n > sth ? R.y : R.y + R.h - 1, 1); break; } } }
  // the ropewalk's plot as open ground (no walls or roof of its own: its bays), its walk its way in (iq-m5-049b)
  function openPlace(svc, R, name){ for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++){ const i = at(x, y); if (i < 0) continue; open(x, y, FK.sand, true); used[i] = 0; block[i] = 0; }
    const B = openRoom(svc, R.x, R.y, R.w, R.h, name); let n = 0, sth = 0; for (let x = R.x; x < R.x + R.w; x++){ if (street[at(x, R.y - 1)]) n++; if (street[at(x, R.y + R.h)]) sth++; }
    B.doors = [[R.x + Math.floor(R.w/2), n > sth ? R.y : R.y + R.h - 1, 0, n > sth ? -1 : 1]]; return B; }
  // every building can be reached: one that cannot gets a door onto ground people can reach
  for (const p of props) if (p.solid){ const i = at(Math.floor(p.x), Math.floor(p.y)); if (i >= 0 && tiles[i] === T.FLOOR) block[i] = 1; }
  const pass = i => tiles[i] === T.FLOOR && !block[i];
  const L0 = market ? [market.x + market.w/2, market.y + market.h/2] : [W/2, H/2];
  const reach = () => { const R = new Uint8Array(W*H), st0 = at(Math.floor(L0[0]), Math.floor(L0[1])), q = [];
    let s0 = pass(st0) ? st0 : -1;
    if (s0 < 0 && market) for (let rr = 1; rr < 12 && s0 < 0; rr++) for (let dy = -rr; dy <= rr && s0 < 0; dy++) for (let dx = -rr; dx <= rr; dx++){ const j = at(Math.floor(L0[0]) + dx, Math.floor(L0[1]) + dy); if (j >= 0 && pass(j) && street[j]){ s0 = j; break; } }      // the square's middle may hold a fountain
    if (s0 < 0) for (let i = 0; i < W*H && s0 < 0; i++) if (street[i] && pass(i)) s0 = i;
    if (s0 < 0) return R; R[s0] = 1; q.push(s0);
    while (q.length){ const i = q.pop(), x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = at(x + dx, y + dy); if (j >= 0 && !R[j] && pass(j)){ R[j] = 1; q.push(j); } } }
    return R; };
  const dropAt = i => { for (let k = props.length - 1; k >= 0; k--) if (at(Math.floor(props[k].x), Math.floor(props[k].y)) === i) props.splice(k, 1);
    for (let k = objs.length - 1; k >= 0; k--){ const o = objs[k], x = i % W, y = (i / W) | 0; if (x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h){ for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++) block[at(xx, yy)] = 0; objs.splice(k, 1); } }
    block[i] = 0; };
  /* a way in kept clear of lights: no lamp, candelabra or candles on the two cells inside a door (a Hrimgard longhouse's
     goer walked out through a candelabra, iq-m5-370) */
  { const LIT = /^(f_lamp|f_candelabra|f_candles|lamp|lamppost|candelabra|standlamp)$/; for (const b of bld) for (const dr of b.doors || []) for (let s = 1; s <= 2; s++){ const i = at(dr[0] - dr[2]*s, dr[1] - dr[3]*s); if (i < 0) continue;
      if (props.some(q => LIT.test(q.type) && at(Math.floor(q.x), Math.floor(q.y)) === i) || objs.some(o => LIT.test(o.type) && i % W >= o.x && i % W < o.x + o.w && ((i / W) | 0) >= o.y && ((i / W) | 0) < o.y + o.h)){ dropAt(i); used[i] = 0; } } }
  for (let tries = 0; tries < 3; tries++){ yield 'reach'; const R = reach(); let fixed = 0;
    for (const b of bld){ if (b.open) continue; let ok = false; for (let y = b.iy; y < b.iy + b.ih && !ok; y++) for (let x = b.ix; x < b.ix + b.iw && !ok; x++) if (R[at(x, y)]) ok = true;
      if (ok) continue;
      for (let k = 0; k < 2*(b.w + b.h) && !ok; k++){ const side = k % 4, t = 1 + Math.floor(k/4); const [x, y, ox, oy] = side === 0 ? [b.x + t, b.y + b.h - 1, 0, 1] : side === 1 ? [b.x + b.w - 1, b.y + t, 1, 0] : side === 2 ? [b.x + t, b.y, 0, -1] : [b.x, b.y + t, -1, 0];
        if (t >= (side % 2 ? b.h : b.w) - 1) continue; const o = at(x + ox, y + oy), inn = at(x - ox, y - oy);
        if (o >= 0 && R[o] && inn >= 0 && tiles[inn] === T.FLOOR){ tiles[at(x, y)] = T.FLOOR; fk[at(x, y)] = fk[inn]; block[at(x, y)] = 0; dropAt(inn); b.doors.push([x, y, ox, oy]); ok = true; fixed++; } } }      // nothing stands inside a door
    if (!fixed) break; }
  yield 'reach';
  // still shut in (trees, hedges or a fence grown round its door): clear what grows or stands round its doors
  { const R = reach(), WILD = /^(f_tree|f_tree2|f_pine|f_pine_snow|f_rubble|f_stump|f_hay|f_fence_u|f_fence_v|f_reeds|f_weeds|f_flowers|f_washline|f_woodpile|a_hen|a_chicken)$/, OW = /^(hedge|hedgetall|fence|paling|wall_lo|wall_post|fruittree|yew|woodstack|privy|shed|kennel|beehives|haystack|handcart|flowerbed|topiary|grave|oak|birch|willow|poplar|autumntree|blossomtree|fir|rainbarrel|barrow|firewood|planter|barrelstack|cratestack|pump|signpost|milestone|shrine|stonebench|hitchrail)$/; let cut = false;
    for (const b of bld){ if (b.open) continue; let ok = false; for (let y = b.iy; y < b.iy + b.ih && !ok; y++) for (let x = b.ix; x < b.ix + b.iw && !ok; x++) if (R[at(x, y)]) ok = true; if (ok) continue;
      for (let i = props.length - 1; i >= 0; i--){ const q = props[i]; if (!WILD.test(q.type)) continue; if (q.x > b.x - 4 && q.x < b.x + b.w + 4 && q.y > b.y - 4 && q.y < b.y + b.h + 4){ const j = at(Math.floor(q.x), Math.floor(q.y)); block[j] = 0; props.splice(i, 1); cut = true; } }
      for (let i = objs.length - 1; i >= 0; i--){ const o = objs[i]; if (o.in || !OW.test(o.type)) continue; if (o.x + o.w > b.x - 4 && o.x < b.x + b.w + 4 && o.y + o.h > b.y - 4 && o.y < b.y + b.h + 4){ dropAt(at(o.x, o.y)); cut = true; } } }
    /* (place4) a wild piece left standing at a seat's front once its neighbours were cleared (it stood in a nook the
       placer allowed, and the nook is gone): it goes too, so no bench faces a woodpile's side */
    if (cut && PLG.ownFace) for (let i = props.length - 1; i >= 0; i--){ const q = props[i]; if (!WILD.test(q.type)) continue; const qx = Math.floor(q.x), qy = Math.floor(q.y);
      for (let d = 0; d < 4; d++){ const j = at(qx - DIRS[d][0], qy - DIRS[d][1]); if (j < 0) continue; const o = PLG.own && PLG.own.get(j); if (o && SEATY.test(o) && PLG.ownFace.get(j) === d){ block[at(qx, qy)] = 0; props.splice(i, 1); PL.undo(q); break; } } }
    if (cut){ for (const q of props) if (q.solid){ const j = at(Math.floor(q.x), Math.floor(q.y)); if (j >= 0 && tiles[j] === T.FLOOR) block[j] = 1; }
      for (const o of objs) for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++) block[at(xx, yy)] = 1; } }
  yield 'reach';
  // last of all: a walk of planks over the water (or the way cleared) from a building still cut off to the nearest street
  let R1 = null;      // the reachable ground, worked out again only after a way has been cut
  for (const b of bld){ if (b.open) continue; const R = R1 || (R1 = reach()); let ok = false; for (let y = b.iy; y < b.iy + b.ih && !ok; y++) for (let x = b.ix; x < b.ix + b.iw && !ok; x++) if (R[at(x, y)]) ok = true; if (ok) continue;
    const prev = new Int32Array(W*H).fill(-2), start = new Map(), q = [];
    for (let k = 1; k < b.w - 1; k++) for (const [x, y, ox, oy] of [[b.x + k, b.y + b.h - 1, 0, 1], [b.x + k, b.y, 0, -1]]){ const o = at(x + ox, y + oy); if (o >= 0 && tiles[o] !== T.VOID && prev[o] === -2){ prev[o] = -1; start.set(o, [x, y, ox, oy]); q.push(o); } }
    for (let k = 1; k < b.h - 1; k++) for (const [x, y, ox, oy] of [[b.x + b.w - 1, b.y + k, 1, 0], [b.x, b.y + k, -1, 0]]){ const o = at(x + ox, y + oy); if (o >= 0 && tiles[o] !== T.VOID && prev[o] === -2){ prev[o] = -1; start.set(o, [x, y, ox, oy]); q.push(o); } }
    let end = -1; for (let k = 0; k < q.length && end < 0; k++){ const i = q[k]; if (R[i]){ end = i; break; } const x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = at(x + dx, y + dy); if (j >= 0 && prev[j] === -2 && tiles[j] !== T.VOID){ prev[j] = i; q.push(j); } } }
    if (end < 0) continue; R1 = null; let c = end; while (prev[c] !== -1){ c = prev[c]; if (tiles[c] === T.WATER){ open(c % W, (c / W) | 0, FK.plank, true); } if (block[c]) dropAt(c); }      // (a house's own walk, not a lane: iq-m5-053)
    if (tiles[end] === T.WATER) open(end % W, (end / W) | 0, FK.plank, true);
    if (tiles[c] === T.WATER) open(c % W, (c / W) | 0, FK.plank, true); if (block[c]) dropAt(c);
    const [x, y, ox, oy] = start.get(c), inn = at(x - ox, y - oy); tiles[at(x, y)] = T.FLOOR; fk[at(x, y)] = fk[inn]; block[at(x, y)] = 0; dropAt(inn); b.doors.push([x, y, ox, oy]); }
  yield 'reach';
  /* a sliver of a street left a cell or two wide beside a building or a wall (where a house was raised against its edge)
     is ground, not a street: it keeps its paving, but is no lane for the carts, the crowd or the policing (iq-m5-053) */
  if (!camp){ const inB = new Uint8Array(W*H); for (const b of bld) if (!b.open) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) inB[y*W + x] = 1;
    const opn = i => tiles[i] === T.FLOOR && !inB[i], hr = new Uint16Array(W*H), vr = new Uint16Array(W*H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W;){ if (!opn(y*W + x)){ x++; continue; } let e = x; while (e < W && opn(y*W + e)) e++; for (let k = x; k < e; k++) hr[y*W + k] = e - x; x = e; }
    for (let x = 0; x < W; x++) for (let y = 0; y < H;){ if (!opn(y*W + x)){ y++; continue; } let e = y; while (e < H && opn(e*W + x)) e++; for (let k = y; k < e; k++) vr[k*W + x] = e - y; y = e; }
    // (and a notch: a cell narrower than its street wants, at the street's fringe with open ground beside it, where the street
    // was widened into a plot a house then stood beside)
    const SWk = STREETW[P.canals ? 'canal' : kind] || STREETW.town, wantW = [0, SWk[2], SWk[1], SWk[0]], fringe = i => { const x = i % W; for (const j of [i - 1, i + 1, i - W, i + W]){ if (j < 0 || j >= W*H || (j === i - 1 && x === 0) || (j === i + 1 && x === W - 1)) continue; if (opn(j) && !street[j]) return true; } return false; };
    for (let pass = 0; pass < 3; pass++){ let n = 0; for (let i = 0; i < W*H; i++){ if (!(street[i] >= 1 && street[i] <= 3 && opn(i))) continue; const w = Math.min(hr[i], vr[i]); if (P.canals ? w <= 1 : w <= 2 || w < wantW[street[i]] && fringe(i)){ street[i] = 0; n++; } } if (!n) break; } }
  // (iq-m5-195) a boat afloat that a deck laid after it now lies half over is taken back out: no boat lies half on a deck
  for (const o of objs.filter(o => (o.type === 'punt' || o.type === 'skiff') && !o.in)){ let w = 0, n = 0; for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++){ n++; if (tiles[at(x, y)] === T.WATER) w++; } if (w && w < n) PL.undo(o); }
  /* twice the art (15 Dec, view/more/town.js townDress): the towns' new pieces, a share of the old ones' places taken by new
     ones of the same size and a few set pieces added on open ground, every choice a hash of the place and the cell (never
     the town's own random stream), last of the layout so the rest of the town is laid out as before. View only */
  if (dressSrc && !camp){ const S0 = dressSrc, same = S0.W === W && S0.H === H;
    const nearWater = (x, y, R) => { for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++){ const i = at(x + dx, y + dy); if (i >= 0 && tiles[i] === T.WATER) return true; } return false; };
    townDress({P, kind, country: COUNTRY, north: !!NT, PL, objs, fk, W, H, at, tiles, used, street, ZN: same ? S0.ZN : new Uint8Array(W*H).fill(9), bld, yards: same ? S0.yards : [], market, doorOut,
      hash: (...a) => hashSeed(...a), entry, footOf, faced, rotOf: rotOfC, frontOf, FLOOR: T.FLOOR, WATER: T.WATER, docks: S0.docks, nearWater}); }
  /* nothing laid out of doors stands in a house's doorway (447: a hedge, a haystack and a flower bed had grown over ways
     in cut after the yards were laid out) */
  for (const b of bld){ if (b.open) continue; const way = (x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h && (x === b.x || y === b.y || x === b.x + b.w - 1 || y === b.y + b.h - 1);
    for (const o of objs.filter(o => !o.in && !o.hung && o.x < b.x + b.w && o.x + (o.w || 1) > b.x && o.y < b.y + b.h && o.y + (o.h || 1) > b.y)){ let on = false; for (let y = o.y; y < o.y + (o.h || 1) && !on; y++) for (let x = o.x; x < o.x + (o.w || 1); x++) if (way(x, y)) on = true; if (on) PL.undo(o); }
    for (const p of props.filter(p => p.solid && !p.hung && way(Math.floor(p.x), Math.floor(p.y)))) PL.undo(p); }
  props.forEach((p, i) => p.id = i);
  for (const p of props){ if (p.solid){ const i = at(Math.floor(p.x), Math.floor(p.y)); if (i >= 0 && tiles[i] === T.FLOOR) block[i] = 1; } const ls = lightSpec(p.type); if (ls && ls.street && sky[at(Math.floor(p.x), Math.floor(p.y))]) p.street = true; }
  for (const o of objs) if (o.type !== 'lychgate') for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++){ const i = at(xx, yy); if (i >= 0) block[i] = 1; }
  // the low things (fences, hedges, low walls, graves, flower beds) with no street just behind them are baked into the
  // ground's cached layer (view/world.js), since no one passes behind them to be hidden
  const LOWT = /^(fence|paling|hedge|wall_lo|wall_post|grave|flowerbed)$/;
  for (const o of objs) if (LOWT.test(o.type) && !o.in && o.w === 1 && o.h === 1){ let ok = true;
    for (const [dx, dy] of [[-1, 0], [0, -1], [-1, -1], [1, -1], [-1, 1]]){ const j = at(o.x + dx, o.y + dy); if (j >= 0 && street[j] && tiles[j] === T.FLOOR && !block[j]) ok = false; } o.low = ok; }
  /* the north's swap (M6.7, iq-m5-352): last of all, so nothing the south's dressing adds after the layout stays */
  if (NT){
      const SWAP = {bench: NT.seat, stonebench: NT.seat, settle: NT.seat, planter: NT.country === 'coast' ? 'creels' : 'turfstack', pump: 'woodstack', barrow: 'turfstack', haywain: 'sledge', marketcart: 'sledge', handcart: NT.country === 'coast' ? 'creels' : 'furbale',
        shrine: 'stavecross', lamppost: NT.lamp, fruittree: null, monument: null, pillory: null, coop: /tundra|glacier/.test(NT.country) ? 'kennel' : 'coop', windmill: null, buttercross: null, ...(NT.swap || {})};
      for (let k = objs.length - 1; k >= 0; k--){ const o = objs[k]; if (!(o.type in SWAP)) continue; const to = SWAP[o.type];
        if (!to){ objs.splice(k, 1); for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++){ const i = at(x, y); if (i >= 0){ used[i] = 0; block[i] = 0; } } continue; }
        const rot = rotOfC(o.type, o.v), [fw, fh] = footOf(to, faced(0, rot)); if (fw !== o.w || fh !== o.h) continue; o.type = to; o.v = faced(lookOfC(o.v) & 3, rot); }
      const SOUTH_TREE = new Set(['f_tree', 'f_tree2', 'f_autumn', 'f_autumn2', 'f_sapling', 'f_bush_flower', 'f_flowers', 'f_bush_berry']);
      for (const q of props) if (SOUTH_TREE.has(q.type)) q.type = NT.bare ? (NT.country === 'shatter' ? 'f_rocks' : 'f_rock_snow') : /flower|berry/.test(q.type) ? 'f_tallgrass' : 'f_pine';      /* (no oak or apple on the tundra, iq-m5-352) */
      for (let k = props.length - 1; k >= 0; k--){ const q = props[k]; if (q.type === 'f_lamp' || q.type === 'f_planter' || q.type === 'f_lectern'){ props.splice(k, 1); const i = at(Math.floor(q.x), Math.floor(q.y)); if (i >= 0) used[i] = 0; } } }
  const d = {W, H, tiles, block, props, deco, decals, sky, fk, wk, traps: [], gates: [], rooms: Object.values(rooms), lastFloor: false, low: objs.filter(o => !o.in), objs, outland: {street, country: COUNTRY}};      // (outland: the country goes on past the map's edge, view/ground.js townOut, view/margin.js; the low ones drawn there, every outdoor one's shadow; objs: the grass is shaded under the trees, view/ground.js)
  if (roundInfo) d.plaza = {x: roundInfo.c[0], y: roundInfo.c[1], R: roundInfo.R};
  /* the waterside (iq-m5-195, the lushness pass: depth at every water's edge): the faces of what is built at the water
     (view/ground.js townFace), the bridges left to their own art (span: their decks and sides), the fen's houses on
     stilts, the mooring lines and the lap along the edges each frame (view/waterlap.js) */
  if (tiles.some(t => t === T.WATER)){ const span = new Uint8Array(W*H);
    for (const b of bridgesL){ const ax = b.ax === 'y'; for (let y = b.y - (ax ? 0 : 1); y < b.y + b.h + (ax ? 0 : 1); y++) for (let x = b.x - (ax ? 1 : 0); x < b.x + b.w + (ax ? 1 : 0); x++){ const i = at(x, y); if (i >= 0) span[i] = 1; } }
    d.waterside = {span, stilt: kind === 'stilt', moor}; }      // the round market's rings and kerb (view/ground.js)
  /* the Cinder Reach (iq-m5-085, the user: "looks cheaply drawn"): its ground painted as cinder and sooted stone, and the
     ash that lay about it as black blots (d_ash, d_dirt decals under the sky) laid into the ground as drifts instead
     (view/ground.js ash); its air carries ash (view/weather.js ashAir). View only: the layout is unchanged */
  if (NT) d.wallLook = NORTH_WALL[P.style] || 'fellwall';      /* (its inner walls its own, view/wallart.js) */
  else if (P.style === 'meres') d.wallLook = 'merelog';
  if (NT) d.north = {coast: 'skerry', alpine: 'fells', weald: 'weald', shatter: 'shatter', glacier: 'frost', tundra: 'frost'}[NT.country] || 'fells';      /* (the north's own ground, iq-m5-352: view/ground.js) */
  /* the Skerry Coast's shore (the coordinator, 29 Nov): the open ground within a few paces of the sea laid as beach (its
     wet sand, wrack line and shingle painted by view/ground.js northShore); the flensing decks, the slipway's spot beside
     one for the whale in its season, and the racks, ribs and boats the gulls perch on (view() draws them) */
  if (NT && NT.country === 'coast'){ const dist = new Uint8Array(W*H).fill(9);
    for (let i = 0; i < W*H; i++) if (tiles[i] === T.WATER) dist[i] = 0;
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < W*H; i++){ if (dist[i] <= pass) continue; const x = i % W, y = (i/W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = at(x + dx, y + dy); if (j >= 0 && dist[j] === pass){ dist[i] = pass + 1; break; } } }
    for (let i = 0; i < W*H; i++) if (dist[i] >= 1 && dist[i] <= 3 && tiles[i] === T.FLOOR && sky[i] && fk[i] !== FK.plank && fk[i] !== FK.stone) fk[i] = FK.sand;
    const deck = objs.filter(o => o.type === 'flensedeck'), PERCH = {fishrack: 18, whaleribs: 16, upboat: 9, tryworks: 22, netrack: 14, bonefence: 12, whalearch: 30, boatshed: 30};
    let whale = null; for (const o of deck){ for (let R = 1; R <= 12 && !whale; R++) for (let dy = -R; dy <= R && !whale; dy++) for (let dx = -R; dx <= R && !whale; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== R) continue; const bx = o.x + dx - 2, by = o.y + dy; let ok = bx >= 1 && by >= 1 && bx + 6 < W && by + 3 < H;
      for (let y = by; y < by + 3 && ok; y++) for (let x = bx; x < bx + 6 && ok; x++){ const k = at(x, y); if (tiles[k] !== T.FLOOR || used[k] || block[k] || !sky[k]) ok = false; }
      if (ok){ whale = [bx, by]; for (let y = by; y < by + 3; y++) for (let x = bx; x < bx + 6; x++){ used[at(x, y)] = 1; fk[at(x, y)] = FK.sand; } } } if (whale) break; }
    const perch = []; objs.forEach((o, k) => { const z = PERCH[o.type]; if (z && perch.length < 40 && hashSeed('gp', P.id, o.x, o.y) % 5 === 0) perch.push({x: o.x, y: o.y, dx: (k % 3 - 1)*4, z, ph: k*1.3}); });
    d.coast = {deck, whale, perch}; }
  if (ashy && NT){ let j = 0; for (const dc of decals){ const i = at(dc.c, dc.r); if (!(i >= 0 && sky[i] && (dc.type === 'd_ash' || dc.type === 'd_dirt'))) decals[j++] = dc; } decals.length = j; }      /* (the red grit is the ground's own, no ash blots) */
  if (region === 'downs') d.chalk = true;      /* (white chalk underfoot, view/ground.js) */
  if (ashy && !camp && !NT){ d.cinder = true; const ash = new Uint8Array(W*H); let j = 0;
    for (const dc of decals){ const i = at(dc.c, dc.r); if (i >= 0 && sky[i] && (dc.type === 'd_ash' || dc.type === 'd_dirt')) ash[i] = dc.type === 'd_ash' ? 2 : 1; else decals[j++] = dc; }
    decals.length = j; d.ash = ash; }
  /* the Frostspine's snow (iq-m5-086, Hrimgard): the white tiles stamped over the ground (d_snow decals under the sky)
     laid into the ground as snow lying in drifts and trodden on the tracks (view/ground.js snowOver). View only */
  if (snowy){ const sn = new Uint8Array(W*H), paved = i => fk[i] === FK.stone || fk[i] === FK.flag || fk[i] === FK.cobble || fk[i] === FK.ring; let j = 0;
    for (const dc of decals){ const i = at(dc.c, dc.r); if (i >= 0 && sky[i] && /^d_snow[012]$/.test(dc.type)) sn[i] = 1; else decals[j++] = dc; }
    // the open ground lies under snow; the paving only dusted where feet have not swept it (the snow banked against its
    // walls, view/ground.js); the unpaved streets and tracks trodden to slush
    for (let i = 0; i < W*H; i++){ if (!sky[i] || tiles[i] !== T.FLOOR){ sn[i] = 0; continue; } if (paved(i)) sn[i] = 3; else if (street[i] && fk[i] !== FK.plank) sn[i] = 2; else sn[i] = 1; }
    decals.length = j; d.snow = sn; }
  /* the rest of the year's snow (iq-m5-336k, view/snowlie.js): where it would lie in a winter month, the same way (open
     ground lying, the paving dusted and banked, the unpaved streets trodden), painted only when the month and the
     weather lay it (view/ground.js snowOver). View only */
  else if (!ashy){ const sn = new Uint8Array(W*H), paved = i => fk[i] === FK.stone || fk[i] === FK.flag || fk[i] === FK.cobble || fk[i] === FK.ring || fk[i] === FK.plank;
    for (let i = 0; i < W*H; i++){ if (!sky[i] || tiles[i] !== T.FLOOR) continue; sn[i] = paved(i) ? 3 : street[i] ? 2 : 1; }
    d.snowLay = sn; }
  // the 3D things that give light (lamps and lamp posts, a wayside shrine's candles, a baker's oven), lit like the lamps (iq-m5-034)
  d.olights = []; for (const o of objs){ const ls = lightSpec(o.type); if (!ls) continue; const q = {type: o.type, x: o.x + o.w/2 + (ls.dx || 0), y: o.y + o.h/2 + (ls.dy || 0), light: lightOf(o.type) || ls.k, z: ls.z, sched: ls.sched, o};
    if (ls.street && !o.in) q.street = true; d.olights.push(q); o.lq = q; }      // (o.lq: its light, put out by day, iq-m5-086)
  // the things drawn in 3D where they stand outdoors, so a square never has the same thing drawn two ways (iq-m5-034)
  yield 'lights';
  const r3 = as3d(props, (x, y) => !!sky[at(x, y)], !camp);      // trees too (depth everywhere, 30 Oct); a caravan's or a fair's woods stay sprites like a road scene's, its stalls, carts and casks in 3D (iq-m5-216)
  // indoors, beds, cots, bedrolls and couches two cells long at a person's size, anvils on their stumps (iq-m5-055,
  // src/world/catalogue.js inside3d), each shown only while its building is open
  for (const o of inside3d(props, (x, y) => { const i = at(x, y); return i >= 0 && tiles[i] === T.FLOOR && (!sky[i] || camp); },      // (a caravan's or a fair's bedrolls by its fires too, iq-m5-216)
       {blocked: (x, y) => { const i = at(x, y); return !!(block[i] || used[i]); }, block: (x, y) => { const i = at(x, y); block[i] = 1; used[i] = 1; }})){
    o.in = bld.find(b => !b.open && o.x >= b.x && o.x < b.x + b.w && o.y >= b.y && o.y < b.y + b.h) || null; r3.push(o); }
  yield 'trees';
  // where people stand: the floor cells of each building, the streets, the squares; how each closed building looks
  for (const b of bld){ b.cells = []; for (let y = b.iy; y < b.iy + b.ih; y++) for (let x = b.ix; x < b.ix + b.iw; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !block[i]) b.cells.push([x + .5, y + .5]); }
    /* (447: only the floor one can walk to from the door: a corner shut in behind the furniture was picked too, and whoever
       was sent there with no way to it was gone from the street in sight) */
    { const free = (x, y) => { const i = at(x, y); return i >= 0 && tiles[i] === T.FLOOR && !block[i]; }, inn = (x, y) => x >= b.ix && x < b.ix + b.iw && y >= b.iy && y < b.iy + b.ih, N4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], got = new Set(), st = [];
      for (const [cx, cy] of b.cells){ const x = Math.floor(cx), y = Math.floor(cy); if (N4.some(([a, c]) => !inn(x + a, y + c) && free(x + a, y + c))){ got.add(at(x, y)); st.push([x, y]); } }
      while (st.length){ const [x, y] = st.pop(); for (const [a, c] of N4) if (inn(x + a, y + c) && free(x + a, y + c) && !got.has(at(x + a, y + c))){ got.add(at(x + a, y + c)); st.push([x + a, y + c]); } }
      if (got.size) b.cells = b.cells.filter(([x, y]) => got.has(at(Math.floor(x), Math.floor(y)))); }
    if (!b.open){ if (P.seat && HOUSES[P.seat] && (b.svc === 'manor' || b.svc === 'seathall')) b.cols = HOUSES[P.seat].cols;      // a house's seat flies its own colours (iq-m5-189)
      b.spec = makeSpec(b, P); b.key = P.id + ':' + b.x + ',' + b.y + (b.chapter ? ':c' + b.cstage + 'r' + b.craise : ''); b.out = (b.doors || []).map(([x, y, sx, sy]) => [x + sx + .5, y + sy + .5]).filter(([x, y]) => { const i = at(Math.floor(x), Math.floor(y)); return i >= 0 && tiles[i] === T.FLOOR && !block[i]; }); } }
  const streets = []; for (let i = 0; i < W*H; i++) if (street[i] && tiles[i] === T.FLOOR && !block[i]) streets.push([i % W + .5, Math.floor(i / W) + .5]);
  // where carts can go: the wide streets, the square and the road out
  const wide = new Uint8Array(W*H); for (let i = 0; i < W*H; i++) if (street[i] >= 2 && tiles[i] === T.FLOOR && !block[i]) wide[i] = 1;
  const gate = camp ? [midX + 1.5, H - 2.5] : gateAt || [midX + 1.5, Math.min(H - 2, y1 + 3) + .5], walled_ = walled;
  /* a nook shut in by furniture is no place to send anyone (447: one at the Foot, put down in the infirmary's corner off the
     screen, could never walk out again): each building keeps the cells there is a way to from the gate */
  { const go = new Uint8Array(W*H), q = [at(Math.floor(gate[0]), Math.floor(gate[1]))];
    while (q.length){ const i = q.pop(); if (i < 0 || go[i] || tiles[i] !== T.FLOOR || block[i]) continue; go[i] = 1; const x = i % W, y = (i / W) | 0; q.push(at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1)); }
    for (const b of bld){ const c = b.cells.filter(([x, y]) => go[at(Math.floor(x), Math.floor(y))]); if (c.length) b.cells = c; } }
  keepLedger('city', P.id, PL, d);
  yield 'lights';
  // the districts the world names (sim/world.js PLACES[].districts) given a real place in the layout (iq-m5-034), so a
  // happening placed by district happens there: a riverside flood on the riverbank, a fire in the poor quarter's lanes
  const districts = {}, outFree = i => i >= 0 && tiles[i] === T.FLOOR && !block[i] && sky[i];
  const svcs = (...k) => bld.filter(b => k.includes(b.svc));
  const doorCells = list => { const c = []; for (const b of list){ if (b.open){ for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) c.push(at(x, y)); } else for (const [x, y] of b.out || []) c.push(at(Math.floor(x), Math.floor(y))); } return c; };
  const SQ = market ? [market.x + market.w/2, market.y + market.h/2] : [W/2, H/2];
  const cellsOf = k => { switch (k){
      case 'square': case 'market': case 'fairground': case 'camp': case 'green': { const c = []; if (market) for (let y = market.y; y < market.y + market.h; y++) for (let x = market.x; x < market.x + market.w; x++) c.push(at(x, y)); return c; }
      case 'riverside': case 'harbour': case 'landing': case 'boardwalks': { const c = []; for (let i = 0; i < W*H; i++){ if (!outFree(i)) continue; const x = i % W, y = (i / W) | 0;
          const wet = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const j = at(x + dx, y + dy); return j >= 0 && tiles[j] === T.WATER; });
          if (k === 'boardwalks' ? fk[i] === FK.plank && street[i] : wet) c.push(i); }
        if (k === 'landing'){ const L0 = rooms.docks; if (L0) return c.filter(i => { const x = i % W, y = (i / W) | 0; return x >= L0.x - 2 && x < L0.x + L0.w + 2 && y >= L0.y - 2 && y < L0.y + L0.h + 2; }); }
        return c; }
      case 'lanes': { const c = []; for (let i = 0; i < W*H; i++) if (street[i] === 1 && outFree(i)) c.push(i); return c; }
      case 'gate': return [at(Math.floor(gate[0]), Math.floor(gate[1]))];
      case 'poor': return doorCells(bld.filter(b => b.svc === 'home' && b.poor).concat(svcs('poorhouse')));
      case 'noble': return doorCells(svcs('manor'));
      case 'temple': return doorCells(svcs('temple', 'shrine', 'cemetery'));
      case 'guildrow': return doorCells(svcs('guild'));
      case 'arena': return doorCells(svcs('arena'));
      case 'castle': case 'keep': return doorCells(svcs('castle', 'barracks'));
      case 'docks': return doorCells(svcs('docks', 'fishmarket'));
      case 'forges': return doorCells(svcs('forge', 'smithy'));
      case 'mines': return doorCells(svcs('mine'));
      case 'longhouse': return doorCells(svcs('longhouse'));
      default: return []; } };
  for (const k of P.districts || []){ const cells = cellsOf(k).filter(i => i >= 0); if (!cells.length) continue;
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, cx = 0, cy = 0; for (const i of cells){ const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); cx += x; cy += y; }
    cx /= cells.length; cy /= cells.length; if (k === 'riverside' || k === 'boardwalks'){ cx = (cx + SQ[0])/2; cy = (cy + SQ[1])/2; }      // the stretch of bank nearest the town's heart
    let best = null, bd = 1e9; for (const i of cells){ if (!outFree(i)) continue; const x = i % W, y = (i / W) | 0, dd = Math.hypot(x + .5 - cx, y + .5 - cy); if (dd < bd){ bd = dd; best = [x + .5, y + .5]; } }
    if (best) districts[k] = {name: k, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, at: best, n: cells.length}; }
  // a great city's quarters (METRO) as built: how many buildings each has, and the street nearest its middle (where the
  // camera goes to show it, and where the policing walks to from the square)
  if (metro){ const Q = {}; for (const b of bld){ if (b.open || !b.quarter) continue; const q = Q[b.quarter] || (Q[b.quarter] = {n: 0, x: 0, y: 0}); q.n++; q.x += b.x + b.w/2; q.y += b.y + b.h/2; }
    for (const [k, q] of Object.entries(Q)){ const cx = q.x/q.n, cy = q.y/q.n; let best = null, bd = 1e9; for (const c of streets){ const dd = Math.hypot(c[0] - cx, c[1] - cy); if (dd < bd){ bd = dd; best = c; } } metro.quarters[k] = {n: q.n, at: best}; }
    for (const S0 of metro.squares){ S0.cells = []; for (let y = S0.rect.y; y < S0.rect.y + S0.rect.h; y++) for (let x = S0.rect.x; x < S0.rect.x + S0.rect.w; x++){ const i = at(x, y); if (tiles[i] === T.FLOOR && !block[i]) S0.cells.push([x + .5, y + .5]); } } }
  // the river through the town in brief (src/world/towns.js, for the realm map to lay the town on its river the same
  // way): which side of the square it runs, which way it runs, whether along the edge or through, and where the main
  // bridge stands from the square's middle (as a share of the town's half width)
  const RIV = townRiver(P), river = RIV && bridgesL.length ? (() => { const main = bridgesL.slice().sort((a, b) => b.rank - a.rank || b.w*b.h - a.w*a.h)[0], q = market || {x: W/2, y: H/2, w: 0, h: 0}, half = Math.max(8, (x1 - x0)/2);
    return {side: RIV.through ? 'e' : (metro && metro.riverSide) || RIV.edge, run: RIV.through ? 'y' : 'x', edge: !RIV.through, at: [+((main.x + main.w/2 - q.x - q.w/2)/half).toFixed(3), +((main.y + main.h/2 - q.y - q.h/2)/half).toFixed(3)], bridges: bridgesL.length}; })() : null;
  PL.spanRuns({wood: woodOfStyle(styleKeyOf(P))});      /* (the streets' and yards' lines too: stumps sat on in pairs become a log, U9 in R1) */
  /* the yards' boundaries by country and the walled cities' own walls (view/bounds.js, world growth 6): looks only */
  { const sk = styleKeyOf(P); if (!NT || /^(fells|wealdedge)$/.test(sk)) dressBounds(objs, boundLand(sk, P)); if (ramp.length && !NT) d.rampart = planRampart(sk, [...new Set(ramp.map(([x, y]) => at(x, y)))].filter(i => i >= 0 && tiles[i] === T.VOID), W); }
  // what grew, for the realm map (src/world/grow.js) and the policing
  const grow = growth && {side: growth.side, D: growth.D, razed: growth.razed, homes: growth.homes, rehoused: growth.rehoused, out: growth.out, lost: growth.lost, reason: growth.reason, why: growth.why || null, rect: growth.rect, q: growth.q, main: growth.main, lanes: growth.lanes, N};
  if (!P.dyn) noteGrowth(P.id, wkey, grow || null);
  return {bent, grow, plan: metro, d, rooms, bld, objs, yards: yardsAll, cleared: PL.cleared, streets, street, wide, gate, square: market ? [market.x + market.w/2, market.y + market.h/2] : [W/2, H/2], explored: new Uint8Array(W*H), visible: new Uint8Array(W*H).fill(1), place: P, bridges: bridgesL, river,
    kind, market, round: roundInfo, span: spanMkt, breach, dig, garth, moot, fold, downs, horses, districts, walled: walled_, works: workSites, lamps: props.filter(p => p.street).concat(d.olights.filter(q => q.street)), snowy, fen, inner: [x0, camp ? 2 : y0, x1, y1], r3,
    footPlots: footPlots.map(q => { const cells = []; for (let y = q.y - 1; y <= q.y + q.h; y++) for (let x = q.x - 1; x <= q.x + q.w; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !block[i]) cells.push([x + .5, y + .5]); } return {...q, cells}; }),
    outskirts: outskirtsL, coops: objs.filter(o => o.type === 'coop').map(o => [o.x + .5, o.y + .5]), kennels: objs.filter(o => o.type === 'kennel').map(o => [o.x + .5, o.y + 1.2])};

  /* ================================================================ a planned town (anything that is not a camp) */
  function* townLayout(){
    // ZN: what each cell is for. 0 free (to be built on), 1 street or square, 2 a building, 3 a yard or garden, 4 kept for a special place, 9 not the town's
    const ZN = new Uint8Array(W*H).fill(9), village = kind === 'village', stilt = kind === 'stilt';
    // a great city's plan (METRO): its squares (each dressed once the houses stand), the old town's wall, its landmarks
    const squares = [], plan = BIG ? (metro = {quarters: {}, squares, bridges: 0, river: false, inner: false, lake: false, terraces: 0, lighthouse: false, shipyard: false, suburbs: 0, gatehouses: 0, landmarks: []}) : null;
    let IR = null;
    const lane = NT ? groundOf(NT.lane, FK) : village ? FK.sand : stilt ? FK.plank : FK.cobble;
    // water: the harbour east of a port, the river along Greywater's south, the fen everywhere at Reedmarsh
    const shore = kind === 'port' ? W - (BIG ? BIG.shore : 24) : W;
    const QW = Math.max(5, (STREETW[kind] || STREETW.town)[1] + 2);      // the quay's width ashore (iq-m5-053: as wide as a side street, with room for the cargo)
    if (kind === 'port'){ for (let y = 0; y < H; y++) for (let x = shore + Math.round(Math.sin(y*.21)*1.2); x < W; x++) water(x, y); x1 = shore - QW; }
    /* a great city's river (METRO river: the Sallow through Highmoor, as the realm map has it): west to east right across
       the map, a fraction of the way down the town, gently winding; the walls cross it on water gates. riverAt(x) is its
       middle row at column x; isRiver marks its cells (the streets carved over it become bridges) */
    const RV = BIG && BIG.river ? {y: Math.round(y0 + (H - m - 2 - y0)*BIG.river[0]), w: BIG.river[1]} : null, isRiver = new Uint8Array(W*H);
    const riverAt = x => RV.y + Math.round(Math.sin(x*.045 + 1)*2.2);
    if (RV) for (let x = 0; x < W; x++){ const yc = riverAt(x), hw = (RV.w - 1)/2; for (let y = yc - hw; y <= yc + hw; y++){ water(x, y); isRiver[at(x, y)] = 1; } }
    if (kind === 'town'){ for (let x = 0; x < W; x++){ const yy = H - 10 + Math.round(Math.sin(x*.13)*1.3); for (let y = yy; y < yy + 6; y++){ water(x, y); isRiver[at(x, y)] = 1; } } y1 = H - 15; }
    // a village's river along its south edge (TOWN_RIVER edge: Coldwater's young Grey), between the houses and the fields
    const TRV = townRiver(P);
    if (TRV && TRV.edge && kind === 'village'){ if (TRV.back) y1 = H - TRV.back - 3; for (let x = 0; x < W; x++){ const yy = bankRow(TRV, H, x); for (let y = yy; y < yy + TRV.w; y++){ water(x, y); isRiver[at(x, y)] = 1; } } }
    if (stilt){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) water(x, y); }
    if (cliff){ for (let y = 0; y < cliff; y++) for (let x = 0; x < W; x++) wall(x, y, 3); }      // (the cliff's raw rock face, propped with mine timbers; it was the crypts' dressed stone, iq-m5-085)
    const cy0 = Math.max(y0, cliff + 4);
    for (let y = cy0; y < y1; y++) for (let x = x0; x < x1; x++){ const i = at(x, y); if (tiles[i] === T.FLOOR || stilt) ZN[i] = 0; }
    const carve = (x, y, w, h, rank, f, keep) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0) continue; if (keep && ZN[i] !== 0 && ZN[i] !== 9) continue;
      open(xx, yy, f != null ? f : lane, true); street[i] = Math.max(street[i], rank); if (ZN[i] !== 9 || (xx >= x0 && xx < x1 && yy >= cy0 && yy < y1)) ZN[i] = 1; } };
    const isFree = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0 || ZN[i] !== 0) return false; } return true; };
    const mark = (x, y, w, h, z) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i >= 0) ZN[i] = z; } };

    // ---------------- the square, and the main streets from the gates to it
    const RM = NT ? null : roundOf(P), RD = RM ? 2*(RM.R + RM.m) + (RM.odd ? 1 : 0) : 0;      // a round market: its square is the plaza's bounding square
    const [sqw, sqh] = RM ? [RD, RD] : SQUARE[kind] || [10, 8], WK = STREETW[P.canals ? 'canal' : kind] || STREETW.town, MW = WK[0], SW_ = WK[1], LW_ = WK[2];
    const ccx = kind === 'port' ? x0 + (x1 - x0)*.52 : (x0 + x1)/2, ccy = kind === 'mining' ? cy0 + (y1 - cy0)*.52 : (cy0 + y1)/2 + (kind === 'capital' || kind === 'hold' ? 3 : 0);
    const sqx = Math.round(ccx - sqw/2) + r.int(-2, 2), sqy = Math.round(ccy - sqh/2) + r.int(-1, 2);
    market = {x: sqx, y: sqy, w: sqw, h: sqh};
    // the ground between the square and the eye (x - y within the square's span, x + y up to 16 past its front): kept low
    const qU0 = market.x - (market.y + market.h), qU1 = market.x + market.w - market.y, qV = market.x + market.w + market.y + market.h;
    const band = Rt => !!Rt && Rt.x - Rt.y + Rt.w > qU0 - 2 && Rt.x - (Rt.y + Rt.h) < qU1 + 2 && Rt.x + Rt.y + Rt.w + Rt.h >= qV - 2 && Rt.x + Rt.y < qV + 16;
    const hasCastle = P.services.includes('castle'), castleW = BIG && BIG.castle ? BIG.castle[0] : kind === 'capital' ? 26 : 20, castleH = BIG && BIG.castle ? BIG.castle[1] : kind === 'capital' ? 19 : 15;
    let sx = sqx + r.int(2, sqw - MW - 2), nx = hasCastle ? Math.round(sqx + sqw/2 - MW/2) : Math.min(sqx + sqw - MW - 1, Math.max(sqx + 1, sx + r.pick([-4, -3, 3, 4]))), wy = sqy + r.int(1, sqh - MW - 1), ey = Math.min(sqy + sqh - MW - 1, Math.max(sqy + 1, wy + r.pick([-3, -2, 2, 3])));
    // a round market's streets come in on its four radii, so each runs straight to the centrepiece
    const RC = RM ? [sqx + RD/2, sqy + RD/2] : null;
    if (RM){ sx = nx = Math.round(RC[0] - MW/2); wy = ey = Math.round(RC[1] - MW/2); }
    midX = sx;
    /* a river down through the town (TOWN_RIVER through: Cinderhold's young Sallow): from the spring at the cliff's foot
       to the south edge, a little east of the square, gently winding; the streets that cross it cross on bridges, a
       flagged walk along each bank; the town wall crosses it on a water gate with a tower either side */
    const TX = TRV && TRV.through ? {x: sqx + sqw + TRV.off, w: TRV.w} : null, riverX = y => TX.x + Math.round(Math.sin(y*.06 + .5)*1.2);
    if (TX) for (let y = cliff; y < H; y++){ const xc = riverX(y); for (let x = xc; x < xc + TX.w; x++){ water(x, y); const i = at(x, y); isRiver[i] = 1; ZN[i] = 9; } }
    const ox0 = walled ? x0 - 2 : 0, oy0 = walled ? (cliff || y0 - 2) : 0, ox1 = walled ? x1 + 1 : W - 1, oy1 = walled ? y1 + 1 : H - 1;
    const townWall = (x, y, k) => { wall(x, y, k); ramp.push([x, y]); };
    // the walls (a port's stop at the quay), corner towers and the gates' towers
    if (walled){
      for (let x = ox0; x <= ox1; x++) for (const y of [oy0, oy0 + 1, oy1 - 1, oy1]) if (!cliff || y > cliff + 1) townWall(x, y, kind === 'hold' ? 2 : 1);
      for (let y = oy0; y <= oy1; y++) for (const x of [ox0, ox0 + 1, ox1 - 1, ox1]) if (kind !== 'port' || x < ox1 - 1) townWall(x, y, kind === 'hold' ? 2 : 1);
    }
    const sqFloor = NT ? groundOf(NT.sq, FK) : stilt ? FK.plank : village ? FK.grass : FK.flag;
    if (!village){ fill(market, sqFloor, true); mark(market.x, market.y, market.w, market.h, 1); for (let y = market.y; y < market.y + market.h; y++) for (let x = market.x; x < market.x + market.w; x++) street[at(x, y)] = 4; }
    // the road in from the south, through the south gate up to the square; the others from the west, east and north
    const sEnd = kind === 'town' ? H : H;
    /* the main streets wander (iq-m5-403; the user, 11 Dec: "there should never be any environmental asset that is straight
       cut"): each drifts a few cells to one side and back between the square and its gate, never more than a cell a row,
       so it reads as a street that grew; straight only where it must be, at the square's mouth, through its gate (and on
       out along the road) and where it crosses the town's river on a bridge. Not in the great cities (their inner gates and
       avenues stand on the line), the stilt villages' boardwalks or a round market's radii. By hashes, so the rest of
       the town lays out as before */
    const BENDS = {hold: BIG ? 6 : STREET_BEND.hold, on: bendOn && (STREET_BEND.big || !BIG) && !stilt && (BIG || !RM) && kind !== 'camp' && kind !== 'fair'}; bent = BENDS.on;
    /* a great city's main streets wander too (iq-m5-404), straight only where they pass through the old town's wall, over
       the river and out of the gates: the inner wall's gates and the bridges stand where a straight street meets them */
    const IN0 = BIG && BIG.inner && RC ? (([hx, ht, hb]) => ({x0: Math.round(RC[0]) - hx, x1: Math.round(RC[0]) + hx, y0: Math.round(RC[1]) - ht, y1: Math.round(RC[1]) + hb}))(BIG.inner) : null;
    const rvY = x => RV ? RV.y + Math.round(Math.sin(x*.045 + 1)*2.2) : null, rvHw = RV ? (RV.w - 1)/2 + SW_ + 2 : 0;
    const bendRun = (len, key, zeros) => { const off = new Int8Array(Math.max(0, len)); if (!BENDS.on || len < 18) return off;
      const h = hashSeed('bend', P.id, key), A = STREET_BEND.amp[P.id] || (BIG ? 4 + (h % 3) : 2 + (h % 2)), per = BIG ? 64 + (h >>> 3) % 40 : 30 + (h >>> 3) % 20, ph = ((h >>> 7) % 628)/100, Z = [0, len - 1].concat(zeros || []);
      let prev = 0, held = BENDS.hold; for (let t = 0; t < len; t++, held++){ const dz = Math.min(...Z.map(z => Math.abs(t - z))), env = Math.max(0, Math.min(1, (dz - 4)/8));
        let o = Math.round(A*env*Math.sin(t*2*Math.PI/per + ph)); o = Math.max(prev - 1, Math.min(prev + 1, o)); if (o !== prev && (held < BENDS.hold && env > 0)) o = prev; if (o !== prev) held = 0; off[t] = prev = o; }      /* (each jog held a stretch: the frontage keeps runs long enough for the big plots, an inn's or a hall's) */
      for (let t = len - 1, nxt = 0; t >= 0; t--){ if (Math.abs(off[t] - nxt) > 1) off[t] = nxt + Math.sign(off[t] - nxt); nxt = off[t]; }      /* (and back to the line by the end, a cell a row) */
      return off; };
    const runDown = (x, ya, yb, key, zeros, edge) => { const off = bendRun(yb - ya, key, zeros); let pv = 0;      /* (a street down the map, rows ya..yb; edge: the gate row past which it runs straight) */
      for (let y = ya; y < yb; y++){ const o = edge != null && y >= edge ? 0 : off[y - ya], lo = Math.min(o, pv); carve(x + lo, y, MW + Math.abs(o - pv), 1, 3); pv = o; } };
    const runAcross = (y, xa, xb, key, zeros, edge, back) => { const off = bendRun(xb - xa, key, zeros); let pv = 0;
      for (let x = xa; x < xb; x++){ const o = edge != null && (back ? x <= edge : x >= edge) ? 0 : off[back ? xb - 1 - x : x - xa], lo = Math.min(o, pv); carve(x, y + lo, 1, MW + Math.abs(o - pv), 3); pv = o; } };
    const gateS = walled ? oy1 - 1 : y1, gateN = walled ? oy0 + 1 : y0, gateW = walled ? ox0 + 1 : x0, gateE = walled ? ox1 - 1 : x1;
    runDown(sx, sqy + sqh, sEnd, 's', [gateS - (sqy + sqh)].concat(IN0 ? [IN0.y1 - (sqy + sqh), IN0.y1 - 1 - (sqy + sqh)] : [], RV ? [rvY(sx + MW/2) - rvHw - (sqy + sqh), rvY(sx + MW/2) - (sqy + sqh), rvY(sx + MW/2) + rvHw - (sqy + sqh)] : []), gateS);
    runAcross(wy, 0, sqx, 'w', [sqx - 1 - gateW].concat(IN0 ? [sqx - 1 - IN0.x0, sqx - 2 - IN0.x0] : []), gateW, true);
    runAcross(ey, sqx + sqw, kind === 'port' ? shore : W, 'e', [gateE - (sqx + sqw)].concat(TX ? [riverX(ey) - (sqx + sqw), riverX(ey) + TX.w - (sqx + sqw)] : [], IN0 ? [IN0.x1 - (sqx + sqw), IN0.x1 - 1 - (sqx + sqw)] : []), kind === 'port' ? null : gateE);
    if (hasCastle) carve(nx, cy0 + castleH, MW, sqy - (cy0 + castleH), 3);
    else if (cliff) carve(nx, cy0, MW, sqy - cy0, 3);
    else { const off = bendRun(sqy, 'n', [gateN].concat(IN0 ? [sqy - 1 - IN0.y0, sqy - 2 - IN0.y0] : [])); let pv = 0; for (let y = sqy - 1; y >= 0; y--){ const o = y <= gateN ? 0 : off[sqy - 1 - y], lo = Math.min(o, pv); carve(nx + lo, y, MW + Math.abs(o - pv), 1, 3); pv = o; } }
    // the round market's ground: flags in rings over the disc (its kerb at the rim, view/ground.js), cobbles round it
    // to the frontage; and the frontage itself on an octagon: a house across each corner, standing well back from the
    // rim, with a lane round its back that opens onto the plaza at both ends (never wall to wall with the houses on the
    // sides, which line the plaza's four straight sides by the usual plots)
    if (RM){ const [X, Y] = RC;
      for (let y = sqy; y < sqy + RD; y++) for (let x = sqx; x < sqx + RD; x++){ const qx = Math.max(x, Math.min(X, x + 1)), qy = Math.max(y, Math.min(Y, y + 1)); fk[at(x, y)] = Math.hypot(qx - X, qy - Y) < RM.R ? FK.ring : FK.cobble; }
      const clr = RM.R + 1.6, SIZES = [[6, 5], [5, 6], [7, 4], [4, 7], [5, 5], [6, 4], [4, 6], [5, 4], [4, 5], [4, 4]];
      for (const [kx, ky] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){
        const rect = ([w, h]) => ({x: kx < 0 ? sqx : sqx + RD - w, y: ky < 0 ? sqy : sqy + RD - h, w, h});
        const fit = SIZES.map(rect).filter(b => Math.hypot(Math.max(b.x, Math.min(X, b.x + b.w)) - X, Math.max(b.y, Math.min(Y, b.y + b.h)) - Y) >= clr);
        if (!fit.length) continue; const top = fit.filter(b => b.w*b.h === Math.max(...fit.map(q => q.w*q.h))), b = top[hashSeed('rmc', P.id, kx, ky) % top.length];
        for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ const i = at(x, y); street[i] = 0; ZN[i] = 0; }
        const B = building(b.x, b.y, b.w, b.h, 'home', {low: kx > 0 && ky > 0 || band(b)}); if (!B){ for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ street[at(x, y)] = 4; ZN[at(x, y)] = 1; } continue; }
        mark(b.x, b.y, b.w, b.h, 2); B.round = true;
        carve(b.x - LW_, ky < 0 ? b.y - LW_ : b.y + b.h, b.w + 2*LW_, LW_, 1, null, true); carve(kx < 0 ? b.x - LW_ : b.x + b.w, b.y - LW_, LW_, b.h + 2*LW_, 1, null, true); } }
    if (stilt){ // the boardwalks over the fen: only where there is water, and the market platform; the road ends at the landing
      for (let i = 0; i < W*H; i++) if (street[i] && !(i % W >= x0 && i % W < x1 && ((i / W) | 0) >= cy0 && ((i / W) | 0) < y1) && fk[i] === FK.plank && (i % W < x0 - 6 || i % W >= x1 + 6 || ((i / W) | 0) < cy0 - 6)) { water(i % W, (i / W) | 0); street[i] = 0; } }
    // the gates where the main streets meet the walls: towers either side, braziers and the city's flags
    const towers = [], braziers = [];      // the gates' braziers stand by the towers, so they go in after them
    if (walled){
      const gates = [[sx, oy1 - 1, 0, 1], [ox0, wy, -1, 0]]; if (kind !== 'port') gates.push([ox1 - 1, ey, 1, 0]); if (!hasCastle && !cliff) gates.push([nx, oy0, 0, -1]);
      for (const [gx, gy, dx, dy] of gates){
        if (dy){ towers.push([gx - 3, gy - (dy > 0 ? 0 : 1), 1], [gx + MW, gy - (dy > 0 ? 0 : 1), 1]); braziers.push([gx - 1, gy + (dy > 0 ? 2 : -1)], [gx + MW, gy + (dy > 0 ? 2 : -1)]); }
        else { towers.push([gx - (dx < 0 ? 1 : 0), gy - 3, 1], [gx - (dx < 0 ? 1 : 0), gy + MW, 1]); braziers.push([gx + (dx > 0 ? 2 : -1), gy - 1], [gx + (dx > 0 ? 2 : -1), gy + MW]); } }
      towers.push([ox0 - 1, oy1 - 1, 2]); if (kind !== 'port') towers.push([ox1 - 1, oy1 - 1, 2]); else towers.push([ox1 - 2, oy1 - 1, 0]);
      if (!cliff){ towers.push([ox0 - 1, oy0 - 1, 2]); towers.push(kind !== 'port' ? [ox1 - 1, oy0 - 1, 2] : [ox1 - 2, oy0 - 1, 0]); }
      // towers along the long walls, between the corners and the gates
      const offGate = (p, g0) => p <= g0 - 8 || p >= g0 + MW + 5;      // (a wall tower two cells or more clear of a gate's towers, whatever the street's width)
      for (const y of [oy1 - 1].concat(cliff ? [] : [oy0 - 1])) for (let x = ox0 + 16; x < ox1 - 14; x += 22) if (offGate(x, sx) && offGate(x, nx) && !(TX && Math.abs(x + 1 - riverX(y) - TX.w/2) < TX.w/2 + 6)) towers.push([x, y, 3]);
      if (TX){ const xc = riverX(oy1); towers.push([xc - 3, oy1 - 1, 1], [xc + TX.w, oy1 - 1, 1]); }      // the water gate
      for (const x of [ox0 - 1].concat(kind === 'port' ? [] : [ox1 - 1])) for (let y = oy0 + 18; y < oy1 - 14; y += 22) if (offGate(y, wy) && offGate(y, ey) && !(RV && Math.abs(y + 1 - riverAt(x + 1)) < RV.w/2 + 6)) towers.push([x, y, 3]);      // (clear of the water gates' towers)
      gateAt = [sx + MW/2, Math.min(H - 2, oy1 + 3) + .5];
    } else if (TRV && TRV.half) gateAt = [x0 - 3.5, wy + MW/2];      /* (nobody comes in over a broken bridge: the road in is the west one) */
    else gateAt = [sx + MW/2, kind === 'town' ? H - 2.5 : Math.min(H - 2, y1 + 3) + .5];
    if (TX) for (let y = cy0; y < y1; y++){ const xc = riverX(y); carve(xc - LW_, y, LW_, 1, 1, FK.flag, true); carve(xc + TX.w, y, LW_, 1, 1, FK.flag, true); }
    if (BIG) metroFrame();
    if (TRV && TRV.half) halfSpan(); else buildBridges();
    if (P.id === 'breachwall') marchWall(); else if (P.id === 'turfstead') turfHill(); else if (P.id === 'merchantsrise') villaRow(); else if (P.id === 'orrinsrest') cloister(); else if (P.id === 'guildmoot') mootField(); else if (P.id === 'barefold') coldCamp(); else if (P.id === 'chalkminster') raceGround(); else if (P.id === 'dewpond') pondGreen(); else if (P.id === 'sarsencross') stoneRing(); else if (P.id === 'ramsfold') sheepGreen(); else if (P.id === 'bellwether') bellYard(); else if (P.strand) strandShore(); else if (P.id === 'marramstaithe') saltGarth(); else if (MR) mereShore();
    /* boats moored along a town's river (iq-m5-195): a few on Highmoor's Sallow against its embankments, and on a village's
       young river by its bank, each on its line to a ring in the embankment's face or a post on the bank; clear of the
       bridges, by hashes, so the rest of the town lays out as it did */
    { const clearOfBridges = x => bridgesL.every(b => x + 2 < b.x - 3 || x > b.x + b.w + 3);
      if (RV) for (let x = x0 + 6; x < x1 - 6; x++){ if (hashSeed('rb', P.id, x) % 23 || !clearOfBridges(x)) continue; const y = riverAt(x) - (RV.w - 1)/2 + 1; if (tiles[at(x, y)] === T.WATER && tiles[at(x, y - 1)] === T.WATER) moorBoat(x, y, x, false); x += 6; }
      if (TRV && TRV.edge && kind === 'village') for (let x = 4; x < W - 6; x++){ if (hashSeed('rb', P.id, x) % 17 || !clearOfBridges(x)) continue; const yy = bankRow(TRV, H, x); if (tiles[at(x, yy)] === T.WATER && tiles[at(x + 1, yy)] === T.WATER) moorBoat(x, yy, x, true); x += 9; } }

    yield 'frame';
    // ---------------- the castle in its bailey, against the north wall, the main street rising to its gate
    let keepB = null;
    if (hasCastle){ const kx = Math.max(x0 + 2, Math.min(x1 - castleW - 2, Math.round(nx + MW/2 - castleW/2))), ky = cy0, K0 = {x: kx, y: ky, w: castleW, h: castleH};
      mark(kx, ky, castleW, castleH, 4); fill(K0, kind === 'hold' ? FK.sand : FK.grass, true);
      for (let x = kx; x < kx + castleW; x++) for (const y of [ky + castleH - 1]) if (x < nx || x >= nx + MW) wall(x, y, 0);
      for (let y = ky; y < ky + castleH; y++) for (const x of [kx, kx + castleW - 1]) wall(x, y, 0);
      for (let x = nx; x < nx + MW; x++){ open(x, ky + castleH - 1, FK.flag, true); street[at(x, ky + castleH - 1)] = 2; }
      // the ward: a flagged way from the gate to the keep's door, the keep at the back, a well, a trough, the drill yard
      const kw = BIG && BIG.keep ? BIG.keep[0] : Math.min(castleW - 8, kind === 'capital' ? 14 : 11), kh = BIG && BIG.keep ? BIG.keep[1] : kind === 'capital' ? 10 : 8, kbx = Math.round(nx + MW/2 - kw/2), kby = ky + 2;
      for (let y = kby + kh; y < ky + castleH - 1; y++) for (let x = nx; x < nx + MW; x++){ open(x, y, FK.flag, true); street[at(x, y)] = 2; }
      keepB = building(kbx, kby, kw, kh, 'castle', BIG ? {wk: 0, doors: 1, grand: 'palace'} : {wk: 0, doors: 1});
      if (BIG) palaceGrounds(kx, ky, kbx, kby, kw, kh);
      towers.push([kx - 1, ky + castleH - 2, 0], [kx + castleW - 2, ky + castleH - 2, 0]);
      obj('well', kx + 2, ky + castleH - 5, 0); obj('trough', kx + 2, ky + castleH - 3, 1); obj('haystack', kx + castleW - 3, ky + 2, 0); obj('wagon', kx + castleW - 5, ky + castleH - 4, 4);
      for (let k = 0; k < 3; k++) obj('dummy', kx + castleW - 4 - k*2, ky + kh + 4, k) || put('f_dummy', kx + castleW - 4 - k*2, ky + kh + 4); obj('target', kx + castleW - 3, ky + kh + 6, 0) || put('f_butt', kx + castleW - 3, ky + kh + 6); obj('weaponrack', kx + 2, ky + 3, 2) || put('f_rack', kx + 2, ky + 3); obj('armourstand', kx + 3, ky + 3, 1); put('f_standard', nx - 1, ky + castleH - 3); put('f_standard', nx + MW, ky + castleH - 3);
      for (let k = 0; k < 2; k++) horses.push([kx + 3 + k*1.4 + .5, ky + castleH - 7 + .5]);
      for (let y = ky + 1; y < ky + castleH - 1; y++) for (let x = kx + 1; x < kx + castleW - 1; x++){ const i = at(x, y); if (tiles[i] === T.FLOOR && sky[i] && !street[i] && hashSeed('cw', x, y) % 7 === 0) decal(snowy ? 'd_snow2' : 'd_dirt', x, y); }
    }
    for (const [tx, ty, v] of towers){ if (tx < 0 || ty < 0 || tx + 3 > W || ty + 3 > H) continue; for (let y = ty; y < ty + 3; y++) for (let x = tx; x < tx + 3; x++){ open(x, y, FK.stone, true); ZN[at(x, y)] = 9; used[at(x, y)] = 0; } obj('tower', tx, ty, (kind === 'hold' || kind === 'mining' ? 1 : 0)*1 + (v === 3 ? 2 : v === 2 ? 0 : 0) + towerOwn(styleKeyOf(P)), {birds: v === 3 ? 1 : 0, why: 'structure'}); }      /* (place4: the town wall's own towers stand where the wall turns; the atlas's rules are for what is set about the town) */
    for (const [bx, by] of braziers) nearPut('brazier', bx, by, 0, null, 1);

    /* ---------------- a great city's frame (METRO), laid before the special places: the river's embankments and bridges
       (the main street's and two avenues' over it, each with parapets, statues and lamps at its ends), the old town's
       wall round the market with its boulevard outside and its lane inside, its gates and towers on the four main
       streets, the great gatehouses' barbicans out on the roads, and a mining town's terraces stepping down from the
       mine heads. Chosen by the layout's own stream and hashes, so a place lays out the same on every visit */
    function metroFrame(){
      if (RV){ const hw = (RV.w - 1)/2; plan.river = true;
        // which bank the old town and its market stand on, for the realm map to draw it the same (src/world/towns.js riverSide)
        plan.riverSide = !market || market.y + market.h/2 < riverAt(Math.round(market.x + market.w/2)) ? 's' : 'n';
        // two avenues north to south over the river, west and east of the main street, from the main streets to the south wall
        const av = [[Math.round(x0 + (x1 - x0)*.2), wy + MW], [Math.round(x0 + (x1 - x0)*.8), ey + MW]];
        for (const [bx, top] of av) carve(bx, top, SW_, y1 - top, 2, null, true);
        // the embankments: a flagged quay along each bank inside the walls
        for (let x = x0; x < x1; x++){ const yc = riverAt(x); carve(x, yc - hw - SW_, 1, SW_, 2, FK.flag, true); carve(x, yc + hw + 1, 1, SW_, 2, FK.flag, true); }
        // (the bridges, where the main street and the avenues cross it, are built with every town's: buildBridges)
        // the water gates: towers either side of the river where the walls cross it
        for (const tx of [ox0 - 1, ox1 - 1]){ const yc = riverAt(tx + 1); towers.push([tx, yc - hw - 3, 1], [tx, yc + hw + 1, 1]); } }
      // the old town's wall (METRO inner): round the market at its half size, its gates on the four main streets
      if (BIG.inner){ const [hx, ht, hb] = BIG.inner, ix0 = Math.round(RC[0]) - hx, ix1 = Math.round(RC[0]) + hx, iy0 = Math.round(RC[1]) - ht, iy1 = Math.round(RC[1]) + hb;
        IR = {x: ix0, y: iy0, w: ix1 - ix0 + 1, h: iy1 - iy0 + 1}; plan.inner = true;
        const wallC = (x, y) => { const i = at(x, y); if (i < 0 || street[i] >= 3) return; townWall(x, y, 1); ZN[i] = 9; street[i] = 0; };
        for (let x = ix0; x <= ix1; x++) for (const y of [iy0, iy0 + 1, iy1 - 1, iy1]) wallC(x, y);
        for (let y = iy0; y <= iy1; y++) for (const x of [ix0, ix0 + 1, ix1 - 1, ix1]) wallC(x, y);
        // the boulevard round it, where its ditch was filled in, and the lane along its inside
        const bw = SW_, lw = LW_; carve(ix0 - bw, iy0 - bw, ix1 - ix0 + 1 + 2*bw, bw, 2, null, true); carve(ix0 - bw, iy1 + 1, ix1 - ix0 + 1 + 2*bw, bw, 2, null, true);
        carve(ix0 - bw, iy0 - bw, bw, iy1 - iy0 + 1 + 2*bw, 2, null, true); carve(ix1 + 1, iy0 - bw, bw, iy1 - iy0 + 1 + 2*bw, 2, null, true);
        carve(ix0 + 2, iy0 + 2, ix1 - ix0 - 3, lw, 1, null, true); carve(ix0 + 2, iy1 - 1 - lw, ix1 - ix0 - 3, lw, 1, null, true);
        carve(ix0 + 2, iy0 + 2, lw, iy1 - iy0 - 3, 1, null, true); carve(ix1 - 1 - lw, iy0 + 2, lw, iy1 - iy0 - 3, 1, null, true);
        for (const [gx, gy, dx, dy] of [[nx, iy0, 0, -1], [sx, iy1 - 1, 0, 1], [ix0, wy, -1, 0], [ix1 - 1, ey, 1, 0]]){
          if (dy) towers.push([gx - 3, gy - (dy > 0 ? 0 : 1), 1], [gx + MW, gy - (dy > 0 ? 0 : 1), 1]); else towers.push([gx - (dx < 0 ? 1 : 0), gy - 3, 1], [gx - (dx < 0 ? 1 : 0), gy + MW, 1]); }
        towers.push([ix0 - 1, iy0 - 1, 2], [ix1 - 1, iy0 - 1, 2], [ix0 - 1, iy1 - 1, 2], [ix1 - 1, iy1 - 1, 2]); }
      // the great gatehouses: a barbican's two towers out on each road before its gate, braziers between them
      if (walled && BIG.m >= 24){ for (const [gx, gy, dx, dy] of [[sx, oy1 + 4, 0, 1], [ox0 - 6, wy, -1, 0], [ox1 + 4, ey, 1, 0]]){
          if (dy){ towers.push([gx - 3, gy, 3], [gx + MW, gy, 3]); braziers.push([gx - 1, gy + 1], [gx + MW, gy + 1]); }
          else { towers.push([gx, gy - 3, 3], [gx, gy + MW, 3]); braziers.push([gx + 1, gy - 1], [gx + 1, gy + MW]); }
          plan.gatehouses++; } }
      // a mining town's terraces (METRO terraces): a low retaining wall right across the town at each step, a walk along
      // its top, flights of steps through it every so often and wherever a street comes down
      for (const t of BIG.terraces || []){ const ty = Math.round(cy0 + (y1 - cy0)*t); let run = 0; plan.terraces++;
        carve(x0, ty - LW_, x1 - x0, LW_, 1, FK.cobble, true);
        for (let x = x0; x < x1; x++){ const i = at(x, ty); if (ZN[i] !== 0){ run = 0; continue; } if (run >= 13 && [1, 2, 3].slice(0, LW_).every(k => ZN[at(x + k, ty)] === 0) && hashSeed('ts', P.id, x) % 3 === 0){ run = 0; carve(x, ty, LW_ + 1, 1, 1, FK.stone, true); x += LW_; continue; }
          ZN[i] = 9; run++; obj(run === 1 || ZN[at(x + 1, ty)] !== 0 ? 'wall_post' : 'wall_lo', x, ty, 0); }
        for (let x = x0; x < x1; x++) if (!isRiver[at(x, ty + 1)]) carve(x, ty + 1, 1, LW_, 1, FK.stone, true); }      // the dressed stone at the wall's foot, the terrace below (never over the river: the walk crosses it on a footbridge)
    }
    /* every street at its full width (iq-m5-053, the user's point 12: "double all the walking paths"): where a street was
       cut beside something already standing (a kept plot, a square's edge, a wall), its run across came out short; it
       takes the free ground on either side until it is as wide as its rank wants, so it jogs a little rather than
       narrowing. Runs across are read the narrower way: a cell whose run along x is short while its run along y is long
       belongs to a street running north to south, and is widened along x (and the other way about) */
    function* widenStreets(){ const want = {1: LW_, 2: SW_, 3: MW}, isSt = i => i >= 0 && ZN[i] === 1 && street[i] >= 1 && street[i] <= 3;
      const runAt = (x, y, dx, dy) => { let a = 0, b = 0; while (isSt(at(x - (a + 1)*dx, y - (a + 1)*dy))) a++; while (isSt(at(x + (b + 1)*dx, y + (b + 1)*dy))) b++; return [a, b]; };
      for (let pass = 0; pass < 2; pass++) for (const [dx, dy] of [[1, 0], [0, 1]]){
        for (let y = cy0; y < y1; y++){ if ((y & 15) === 15) yield 'widen'; for (let x = x0; x < x1; x++){ const i = at(x, y); if (!isSt(i)) continue;
          const [a, b] = runAt(x, y, dx, dy), len = a + b + 1; if (a) continue;      // (once a run, from its first cell)
          let r = 0; for (let k = 0; k < len; k++) r = Math.max(r, street[at(x + k*dx, y + k*dy)]); const need = want[r] - len; if (need <= 0) continue;
          const [c0, c1] = runAt(x, y, dy, dx); if (c0 + c1 + 1 <= want[r]) continue;      // a street's end or a corner: left as it is
          let lo = 0, hi = 0, got = 0; const free = (xx, yy) => { const j = at(xx, yy); return j >= 0 && ZN[j] === 0 && tiles[j] === T.FLOOR; };
          for (let t = 0; t < need*2 && got < need; t++){ const side = t % 2;
            const xx = side ? x + (len + hi)*dx : x - (lo + 1)*dx, yy = side ? y + (len + hi)*dy : y - (lo + 1)*dy;
            if (!free(xx, yy)) continue; const j = at(xx, yy), f = fk[i]; open(xx, yy, f, true); street[j] = r; ZN[j] = 1; got++; if (side) hi++; else lo++; } } } } }
    /* every street that crosses a river crosses on a bridge (round 6, the user: "bridges in towns ... the World Builder
       makes sure they look right"): the street's own width between parapets, so a main street's bridge is wide enough
       for two carts and people walking, a side street's for a cart, a lane's a timber footbridge for people on foot;
       the deck of dressed stone (planks on a footbridge); a parapet piece on every cell down each side, the side nearest
       the eye with its face hanging down to the water, its arches and cutwater piers (view/propart.js bridgewall); lamps
       at the stone bridges' corners on the banks, and statues at the ends of a great city's main bridge. Each bridge is
       recorded (L.bridges) for the realm map, the policing and the shots */
    function buildBridges(){
      const seen = new Uint8Array(W*H), along = !TX;      // along: the deck runs along y (the river runs across the town, west to east)
      for (let i0 = 0; i0 < W*H; i0++){ if (seen[i0] || !isRiver[i0] || tiles[i0] !== T.FLOOR || !street[i0]) continue;
        const q = [i0]; seen[i0] = 1; let bx0 = 1e9, by0 = 1e9, bx1 = -1, by1 = -1, rank = 0;
        for (let k = 0; k < q.length; k++){ const j = q[k], x = j % W, y = (j / W) | 0; bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); rank = Math.max(rank, street[j]);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const o = at(x + dx, y + dy); if (o >= 0 && !seen[o] && isRiver[o] && tiles[o] === T.FLOOR && street[o]){ seen[o] = 1; q.push(o); } } }
        rank = Math.min(3, rank); const stone = rank >= 2, lift = !!(TRV && TRV.lift) && !along, mat = stone && !lift ? (TRV ? TRV.mat : 0) : 1, deck = stone && !lift ? FK.flag : FK.plank;      /* (lift: a deck wound up for the barges, view/liftbridge.js: planks, and no legs in the water under it) */
        // the span: every cell of water along the deck and its two sides (the banks wind a little)
        const C = along ? [bx0 - 1, bx1 + 1] : [by0 - 1, by1 + 1], cellAt = (a, t) => along ? at(a, t) : at(t, a), wet = (a, t) => { const i = cellAt(a, t); return i >= 0 && !!isRiver[i]; };
        let t0 = along ? by0 : bx0, t1 = along ? by1 : bx1; const cols = []; for (let a = C[0]; a <= C[1]; a++) cols.push(a);
        while (cols.some(a => wet(a, t0 - 1))) t0--; while (cols.some(a => wet(a, t1 + 1))) t1++;
        const n = Math.min(15, t1 - t0 + 1);
        for (let t = t0; t <= t1; t++) for (let a = C[0] + 1; a < C[1]; a++){ const i = cellAt(a, t); if (i < 0) continue; if (isRiver[i] || tiles[i] === T.WATER){ open(along ? a : t, along ? t : a, deck, true); street[i] = Math.max(street[i], rank); ZN[i] = 1; } else if (street[i]) fk[i] = deck; }
        for (const a of C) for (let t = t0; t <= t1; t++){ const i = cellAt(a, t), x = along ? a : t, y = along ? t : a; if (i < 0) continue;
          open(x, y, FK.stone, true); ZN[i] = 9; street[i] = 0; used[i] = 0; block[i] = 0;
          const look = (lift ? Math.min(15, t - t0) & ~1 : Math.min(15, t - t0)) | (n << 4) | ((along ? 0 : 1) << 8) | ((a === C[0] ? 1 : 0) << 9) | (mat << 10);
          obj('bridgewall', x, y, look); }
        // lamps at a stone bridge's corners on the banks, statues at a great city's main bridge's ends
        if (stone) for (const a of C) for (const t of [t0 - 2, t1 + 2]){ const x = along ? a : t, y = along ? t : a; put('f_lamp', x, y); }
        if (rank >= 3 && BIG) for (const a of C) for (const t of [t0 - 1, t1 + 1]){ const x = along ? a : t, y = along ? t : a; obj('statue_small', x, y, (x + y) & 1); }
        if (lift){ for (const a of C) obj('px_liftpost', t0 - 1, a, 0); obj('hx_gatewinch', t0 - 4, C[1] + 1, faced(0, 0)); }      /* (the frame it hangs from and the winch it is wound by, on the quay beside it) */
        bridgesL.push(along ? {x: bx0, y: t0, w: bx1 - bx0 + 1, h: t1 - t0 + 1, ax: 'y', rank, n, mat} : {x: t0, y: by0, w: t1 - t0 + 1, h: by1 - by0 + 1, ax: 'x', rank, n, mat, ...(lift ? {lift: true} : {})}); }
      if (plan) plan.bridges = bridgesL.length;
      if (plan && TX){ plan.river = true; plan.riverSide = 'e'; } }
    /* Breachwall's wall (world-growth/new-places.md): what is left of the old march fort stands behind the village on two
       sides, its inner face to the houses: lengths of it whole, others bitten or down to the lower courses, a broken
       round tower at the corner, gate towers where the north road still goes through, huts built against its foot, and
       the breach itself, drawn closed by as many courses as the Company has laid (sim/newplaces.js breachOf) */
    function marchWall(){
      const wy0 = y0 - 6, wx0 = x0 - 6, S = {why: 'structure'}, clear = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0 || street[i]) return false; } return true; };
      const len = (x, y, rot, k) => { const w = rot ? 1 : 4, h = rot ? 4 : 1; if (!clear(x, y, w, h)) return null; return obj('px_fortwall', x, y, faced((hashSeed('fort', P.id, x, y) % 4) | (k ? 4 : 0), rot ? 1 : 0), S); };
      obj('px_forttower', wx0 - 1, wy0 - 1, 0, S);
      // the north side, to the road and on past it; the breach a little east of the road
      const g0 = nx - 3, g1 = nx + MW; obj('px_forttower', g0, wy0 - 1, 1, S); obj('px_forttower', g1, wy0 - 1, 2, S);
      const bx = g1 + 3 + 4; for (let x = g0 - 4; x >= wx0 + 2; x -= 4) len(x, wy0, false);
      len(g1 + 3, wy0, false); breach = obj('px_breach', bx, wy0, 0, S); for (let x = bx + 6; x + 4 <= x1 + 6; x += 4) len(x, wy0, false, x + 8 > x1 + 6);
      // the west side, falling away to nothing before the west road
      for (let y = wy0 + 2; y + 4 < wy - 2; y += 4) len(wx0, y, true, y + 8 >= wy - 2);
      // the huts against its foot, the watch's fire, the masons' stone by the breach
      for (let x = wx0 + 5, k = 0; x + 3 < x1; x += 7 + hashSeed('hut', P.id, x) % 3, k++) if ((x + 3 < g0 || x > g1 + 3) && (x + 3 < bx - 1 || x > bx + 7) && clear(x, wy0 + 1, 3, 2)) obj('px_wallhut', x, wy0 + 1, k % 3, S);
      nearPut('px_wallfire', g1 + 4, wy0 + 3, 0, null, 3); nearPut('blockpile', bx + 7, wy0 + 2, 0, null, 3); nearPut('mortarboard', bx - 2, wy0 + 3, 0, null, 3); }
    /* a row of set pieces side by side along the north of a village, facing it, left and right of the road out: `row` gives
       the nth piece on a side as [type, look, width, gap after]; returns what was laid */
    function northRow(yFoot, row){
      const out = [], S = {why: 'structure'}, clear = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0 || street[i]) return false; } return true; };
      for (const side of [1, -1]) for (let x = side > 0 ? nx + MW + 1 : nx - 1, k = 0; k < 9; k++){ const [type, look, w, h, gap] = row(side, k); if (side > 0 ? x + w > x1 + 5 : x - w < x0 - 5) break;
        const X = side > 0 ? x : x - w; if (clear(X, yFoot - h, w, h)){ const o = obj(type, X, yFoot - h, look, S); if (o) out.push(o); } x += side*(w + gap); }
      return out; }
    /* ground kept as it was laid: no house, yard or tree comes to stand on it after */
    function keepGround(x, y, w, h){ const cells = []; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i >= 0 && !street[i]) cells.push([xx, yy]); } mark(x, y, w, h, 1); PL.reserve(cells, 'commons'); }
    /* Turfstead's hill (world-growth/new-places.md): one long bank behind the village with the road cut through it, the
       houses dug into its foot, a second swell of it behind them; the house that the slip took stands among the others,
       drawn dug out by as many days as the Company has given it (sim/newplaces.js digOf); the goats' fold on the green */
    function turfHill(){
      const yf = y0 - 1, hs = k => hashSeed('turf', P.id, k);
      const front = northRow(yf, (s, k) => s > 0 && k === 1 ? ['px_digout', 0, 6, 5, 0] : (k + (s > 0 ? 1 : 0)) % 3 === 0 ? ['px_turfbank', (k + (s > 0 ? 1 : 0)) % 4, 5, 4, 0] : ['px_turfhouse', (k*2 + (s > 0 ? 1 : 0)) % 4, 6, 5, 0]);
      dig = front.find(o => o.type === 'px_digout') || null;
      northRow(yf - 5, (s, k) => ['px_turfbank', hs(k*s) % 2*2, 5, 4, k ? 0 : 1]);
      const fold = nearPut('px_goatfold', nx - 7, y0 + 1, 0, null, 6); nearPut('haystack', nx - 9, y0 + 2, 0, null, 5); if (dig){ nearPut('stonepile', dig.x + 6, dig.y + 6, 0, null, 3); nearPut('handcart', dig.x - 1, dig.y + 6, 0, null, 3); }
      if (fold) keepGround(fold.x - 1, fold.y - 1, fold.w + 2, fold.h + 2); for (const o of front) keepGround(o.x, o.y + o.h, o.w, o === dig ? 3 : 1); }
    /* Merchants' Rise (world-growth/new-places.md): the villas and turret houses in a row along the head of the village,
       hedges and beds between them, and before them the garden they keep between them: the pool, the feast's long table,
       the painter's easel */
    function villaRow(){
      const row = northRow(y0 - 1, (s, k) => k % 2 ? ['px_turrethouse', s > 0 ? 0 : 1, 5, 5, 2] : ['px_villa', (k/2 + (s > 0 ? 0 : 1)) % 3, 7, 6, 2]);
      for (const o of row){ nearPut('flowerbed', o.x - 1, o.y + o.h - 2, o.x % 4, null, 1); nearPut('hedge', o.x + o.w, o.y + o.h - 1, 0, null, 1); }
      const gx = nx + MW + 3; const pool = nearPut('px_longpool', gx + 7, y0 + 1, 0, null, 6); feast = nearPut('px_feasttable', gx, y0 + 2, 0, null, 6); nearPut('px_easel', (pool ? pool.x : gx + 7) + 6, y0 + 2, 0, null, 6);
      nearPut('stonebench', gx + 8, y0 + 5, 0, null, 3); nearPut('flowerbed', gx + 6, y0 + 1, 1, null, 3); nearPut('flowerbed', gx + 13, y0 + 5, 2, null, 3);
      for (const o of row) keepGround(o.x, o.y + o.h, o.w, 1); keepGround(gx - 1, y0, 18, 7); }
    /* Orrinsrest's cloister (world-growth/new-places.md): a covered walk along two sides of a garth, meeting at a corner
       with its bell, the other two sides open to the hamlet behind broken lengths of hedge; Orrin's rest in the middle, a
       worn way before the arcade for the keepers and their lanterns, beds and a bench */
    function cloister(){
      const gx = nx + MW + 2, gy = y0 - 4, S = {why: 'structure'}, hs = k => hashSeed('garth', P.id, k); obj('px_cloistercorner', gx, gy, 0, S);
      for (let k = 0; k < 3; k++) obj('px_cloisterwalk', gx + 2 + k*4, gy, faced([1, 0, 2][k], 0), S); for (let k = 0; k < 2; k++) obj('px_cloisterwalk', gx, gy + 2 + k*4, faced([2, 3][k], 1), S);
      const walk = []; for (let x = gx + 2; x < gx + 14; x++) for (let j = 0; j < 2; j++) if (!j || hs(x) % 3) walk.push([x, gy + 2 + j]); for (let y = gy + 4; y < gy + 10; y++) for (let j = 0; j < 2; j++) if (!j || hs(y*7) % 3) walk.push([gx + 2 + j, y]);
      for (const [x, y] of walk) open(x, y, FK.flag, true);
      const rest = nearPut('px_orrinrest', gx + 7, gy + 6, 0, S, 2) || {x: gx + 7, y: gy + 6, w: 3, h: 2};
      for (const [t, x, y, v] of [['flowerbed', gx + 5, gy + 5, 1], ['flowerbed', gx + 11, gy + 7, 3], ['stonebench', gx + 8, gy + 9, 0], ['waycross', gx + 12, gy + 4, 0]]) nearPut(t, x, y, v, null, 2);
      for (const [x, y] of [[gx + 14, gy + 3], [gx + 14, gy + 7], [gx + 4, gy + 10], [gx + 11, gy + 10]]) nearPut('hedge', x, y, faced(0, x === gx + 14 ? 1 : 0), null, 1);
      put('f_lamp', gx + 3, gy + 11); keepGround(gx, gy, 15, 11);
      garth = {x: gx, y: gy, w: 15, h: 11, rest: [rest.x + 1.5, rest.y + 2.5], walk: [[gx + 13, gy + 2], [gx + 7, gy + 2], [gx + 2, gy + 2], [gx + 2, gy + 6], [gx + 2, gy + 9]].map(([x, y]) => [x + .5, y + .5])}; }
    /* The Guildmoot's field (world-growth/new-places.md): the roped ring, its floor trodden bare, with pells in it; the one
       fire, the peace post by the road in, and the pitches round them, a pace out of line with each other: ours nearest
       the road, then the guilds' own. Whose tent stands on which is read as it is looked at (sim/moot.js mootPitches) */
    function mootField(){
      const gx = nx + MW + 2, gy = y0 - 9, S = {why: 'structure'}, hs = k => hashSeed('moot', P.id, k), pit = (k, x, y) => { const o = obj('px_moottent', x, y, 0, S); if (o){ o.moot = k; moot.pitches.push({k, x: o.x, y: o.y, front: [[o.x - .5, o.y + 3.5], [o.x + 1.5, o.y + 3.5], [o.x + 3.5, o.y + 2.5]]}); } };
      moot = {pitches: [], ring: [gx + 7.5, gy + 10], fire: [gx + 14, gy + 10]};
      for (let k = 0; k < 4; k++) pit(k - 1, gx + k*5, gy + hs(k) % 2); pit(3, gx + 18, gy + 5); pit(4, gx + 19, gy + 9); pit(5, gx + 18, gy + 13);
      for (const [x, y, v] of [[gx + 3, gy + 6, 0], [gx + 7, gy + 6, 0]]) obj('px_ringrope', x, y, faced(v, 0), S); for (const y of [gy + 7, gy + 11]) obj('px_ringrope', gx + 2, y, faced(0, 1), S);
      for (let y = gy + 6; y < gy + 16; y++) for (let x = gx + 2; x < gx + 13; x++){ const dd = Math.hypot((x + .5 - moot.ring[0])/5.2, (y + .5 - moot.ring[1] - .6)/4.6) + (hs(x*31 + y) % 100)/500; if (dd < 1.02){ const i = at(x, y); if (i >= 0 && !street[i]) open(x, y, FK.sand, true); } }
      for (const [x, y] of [[gx + 5, gy + 8], [gx + 9, gy + 9], [gx + 6, gy + 12]]) obj('px_pell', x, y, 0, S);
      obj('px_mootfire', gx + 13, gy + 8, 0, S); nearPut('px_peacepost', gx, gy + 7, 0, null, 2); nearPut('logseat', gx + 13, gy + 12, 0, null, 2); nearPut('weaponrack', gx + 12, gy + 14, 0, null, 2); nearPut('barrelstack', gx + 15, gy + 5, 0, null, 2);
      keepGround(gx - 1, gy, 24, 17); }
    /* Barefold's camp (world-growth/new-places.md): the Cult's black fence behind it, whole at its far ends, half pulled down
       nearer the road and only stumps with clover in them beside it, where everybody comes in; the rack of waiting shoes at
       the gap; in the yard the altar that is an oven now, the washing on the sermon poles, the masks planted up; the watch's
       lamp inside the fence. And past it, at the edge of the trees, where somebody stands on some nights (coldWatcher) */
    function coldCamp(){
      const wy0 = y0 - 7, ex = x1 + 3, wx0 = x0 - 5, S = {why: 'structure'}, hs = k => hashSeed('fold', P.id, k), clear = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0 || street[i]) return false; } return true; };
      const len = (x, y, rot, v) => clear(x, y, rot ? 1 : 4, rot ? 4 : 1) && obj('px_ashpale', x, y, faced(v, rot ? 1 : 0), S);
      for (let x = nx + MW + 1, k = 0; x + 4 <= ex; x += 4, k++) len(x, wy0, false, k < 1 ? 2 : k < 3 ? 1 : 0); for (let x = nx - 5, k = 0; x >= wx0; x -= 4, k++) len(x, wy0, false, k < 1 ? 2 : k % 3 === 1 ? 1 : 0);
      for (let y = wy0 + 1, k = 0; y + 4 < wy - 2 && k < 4; y += 4, k++){ len(ex, y, true, k < 1 ? 0 : k < 3 ? 1 : 2); if (k < 3) len(wx0, y, true, k ? 2 : 0); }
      const gx = nx + MW + 3, oven = obj('px_altaroven', gx + 3, y0 - 4, 0, S);
      for (let y = y0 - 5; y < y0 + 3; y++) for (let x = gx; x < gx + 10; x++) if (Math.hypot((x + .5 - gx - 4.6)/4.8, (y + .5 - y0 + .6)/3.4) + (hs(x*31 + y) % 100)/420 < 1) open(x, y, FK.dirt, true);
      const rack = nearPut('px_shoerack', nx + MW + 1, wy0 + 2, 0, null, 2), line = nearPut('px_bannerline', gx + 9, y0 - 5, 0, null, 4); nearPut('px_shoerack', nx - 4, wy0 + 2, 1, null, 2); nearPut('px_maskpots', gx - 1, y0 - 2, 0, null, 2);
      nearPut('logseat', gx + 2, y0 + 1, 0, null, 2); nearPut('sacks', gx + 8, y0 - 1, 0, null, 2); const lamps = [[ex - 3, wy0 + 2], [nx - 9, wy0 + 2]].map(([x, y]) => nearPut('px_coldlamp', x, y, 0, null, 3)).filter(Boolean);
      const wx = ex - 7; for (let y = 1; y < wy0; y++) for (let x = wx - 1; x <= wx + 1; x++) if (at(x, y) >= 0) open(x, y, ground, true); keepGround(wx - 1, 1, 3, wy0 - 1);
      keepGround(gx - 1, y0 - 5, 15, 8); for (const l of lamps) keepGround(l.x - 1, l.y - 1, 4, 3);
      fold = {oven: oven ? [oven.x, oven.y] : [gx + 3, y0 - 4], lamps: lamps.map(l => [l.x, l.y]), eye: [wx + .5, wy0 - 2.5], dark: [wx + .5, 1.5],
        jobs: [[oven && [oven.x + 1.5, oven.y + 3.5, 'stir'], rack && [rack.x + 1, rack.y + 1.6, 'wipe']], [line && [line.x + 1, line.y + 1.6, 'hang'], line && [line.x + 3, line.y + 1.6, 'hang']]].map(q => q.filter(Boolean))}; }
    /* The White Downs' four grounds (world-growth/bigger-map), each along the north of its place beside the road out.
       Chalkminster's race ground: an oval of turf between white rails, worn where the string gallops, the winning post and
       the judge's box on the town side where everybody stands */
    function raceGround(){
      const S = {why: 'structure'}, hs = k => hashSeed('race', P.id, k), gx = nx + MW + 3, gw = Math.min(41, x1 + 6 - gx), gy = y0 - 12, gh = 11, cx = gx + gw/2, cy = gy + gh/2;
      for (let y = gy; y < gy + gh; y++) for (let x = gx; x < gx + gw; x++){ const i = at(x, y); if (i < 0 || street[i]) continue; const u = Math.max(0, Math.abs(x + .5 - cx) - (gw/2 - gh/2)), r = Math.hypot(u, y + .5 - cy)*(u ? 1 : 1);
        open(x, y, Math.abs(r - 3.9) < 1 && hs(x*31 + y) % 100 < 58 ? FK.sand : FK.grass, true); }
      const rail = (x, y, t, v) => obj('px_racerail', x, y, faced(v, t), S), post = Math.floor(gx + gw*.62);
      for (let x = gx + 4, k = 0; x + 4 <= gx + gw - 4; x += 4, k++){ rail(x, gy, 0, k % 3 === 1 ? 1 : 0); if (Math.abs(x + 2 - post) > 3) rail(x, gy + gh - 1, 0, k % 3 === 2 ? 2 : 0); }
      for (let x = gx + 8, k = 0; x + 4 <= gx + gw - 8; x += 4, k++){ rail(x, gy + 3, 0, 0); rail(x, gy + gh - 4, 0, k % 4 === 2 ? 1 : 0); }
      for (const x of [gx, gx + gw - 1]) rail(x, gy + 3, 1, 0);
      obj('px_winpost', post, gy + gh - 1, 0, S); obj('px_judgebox', post + 4, gy + gh, 0, S); for (const [x, y] of [[gx + 2, gy + 1], [gx + gw - 3, gy + 1], [gx + 2, gy + gh - 2], [gx + gw - 3, gy + gh - 2]]) nearPut('f_tallgrass', x, y, 0, null, 1);
      keepGround(gx - 1, gy, gw + 2, gh + 2); keepGround(post - 9, y0, 16, 6); const L0 = gx + 3.2, L1 = gx + gw - 3.2, up = gy + 1.9, dn = gy + gh - 1.9;
      downs = {k: 'race', by: [cx, y0 + 10], lap: [[L0 + 2, dn], [post - .5, dn], [L1 - 2, dn], [L1, cy], [L1 - 2, up], [cx, up], [L0 + 2, up], [L0, cy]], oval: [cx, cy, (L1 - L0)/2, (dn - up)/2], post: [post + .5, gy + gh - 1], stand: [post - 3, gy + gh + 1]}; }
    /* Dewpond's green: the pond that fills at night with a ring of trodden chalk about it, the tubs for the scouring by the road, a bench to watch from */
    function pondGreen(){
      const S = {why: 'structure'}, hs = k => hashSeed('pond', P.id, k), gx = nx + MW + 6, gy = y0 - 8, cx = gx + 3, cy = gy + 2.5; obj('px_dewpond', gx, gy, 0, S);
      for (let y = gy - 3; y < gy + 9; y++) for (let x = gx - 5; x < gx + 11; x++){ const i = at(x, y); if (i < 0 || street[i]) continue; const r = Math.hypot((x + .5 - cx)/5.2, (y + .5 - cy)/4.4) + (hs(x*31 + y) % 100)/420; if (r < 1.02) open(x, y, FK.sand, true); }
      obj('px_chalktubs', nx + MW + 1, gy + 1, faced(0, 0), S); obj('px_chalktubs', nx + MW + 1, gy + 4, faced(0, 0), S); nearPut('px_chalktubs', nx - 4, gy + 2, faced(0, 0), null, 2);
      nearPut('logseat', gx + 1, gy + 7, 0, null, 2); nearPut('logseat', gx + 8, gy + 1, 0, null, 2); keepGround(gx - 4, gy - 3, 14, 16);
      downs = {k: 'pond', by: [cx, y0 + 10], walk: [[gx - 1.2, gy + 1], [gx - 1, gy + 4.6], [gx + 2.5, gy + 6.4], [gx + 6.8, gy + 5], [gx + 7.2, gy + 1.5], [gx + 3, gy - 1.4]], face: [cx, cy]}; }
    /* Sarsen Cross's ring: grey stones of every shape about a floor of short turf, the great doorway of three on the side
       of the road, a few down the hill towards the houses as though they had been walking */
    function stoneRing(){
      const S = {why: 'structure'}, hs = k => hashSeed('ring', P.id, k), R = 6.4, cx = nx + MW + 11, cy = y0 - 6.2, RY = 4.9, step = 13;
      for (let y = Math.floor(cy - RY - 1); y <= cy + RY + 1; y++) for (let x = Math.floor(cx - R - 2); x <= cx + R + 2; x++){ const i = at(x, y); if (i < 0 || street[i]) continue; const r = Math.hypot((x + .5 - cx)/R, (y + .5 - cy)/RY); open(x, y, r > .78 && r < 1.05 && hs(x*31 + y) % 100 < 34 ? FK.sand : FK.grass, true); }
      const V = [0, 3, 1, 6, 2, 0, 7, 4, 3, 5, 1, 0, 2]; obj('px_trilithon', Math.round(cx - 2), Math.round(cy + RY), 0, S);
      for (let k = 0; k < step; k++){ const a = Math.PI*(.5 + (k + 1)/(step + 1)*2); if (Math.abs(Math.sin(a) - 1) < .06) continue; obj('px_sarsen', Math.round(cx + Math.cos(a)*R - 1), Math.round(cy + Math.sin(a)*RY - .5), V[(k + hs(1)) % V.length], S); }
      obj('px_sarsen', Math.round(cx - 1), Math.round(cy - .5), 5, S); for (const [x, y, v] of [[cx + R + 4, cy + 3, 1], [cx + R + 7, cy + 5, 0], [nx - 5, cy + 1, 7]]) nearPut('px_sarsen', Math.round(x), Math.round(y), v, null, 3);
      keepGround(Math.floor(cx - R - 2), Math.floor(cy - RY - 1), Math.ceil(R*2 + 4), Math.ceil(RY*2 + 8));
      downs = {k: 'ring', by: [cx, y0 + 10], face: [cx, cy], walk: Array.from({length: 8}, (_, k) => [cx + Math.cos(k*Math.PI/4 + .4)*(R - 2), cy + Math.sin(k*Math.PI/4 + .4)*(RY - 1.7)])}; }
    /* Ramsfold's green: the clipping boards under their awning, the stone wash the flock swims before the clip, and the lamb fold with its lantern */
    function sheepGreen(){
      const S = {why: 'structure'}, hs = k => hashSeed('clip', P.id, k), gx = nx + MW + 2, gy = y0 - 8;
      for (let y = gy - 1; y < gy + 8; y++) for (let x = gx - 1; x < gx + 20; x++){ const i = at(x, y); if (i < 0 || street[i]) continue; const r = Math.hypot((x + .5 - gx - 9)/10.4, (y + .5 - gy - 3)/4.6) + (hs(x*31 + y) % 100)/380; if (r < 1.02) open(x, y, FK.sand, true); }
      obj('px_clipboards', gx + 1, gy, 0, S); obj('px_sheepwash', gx + 8, gy + 1, 0, S); obj('px_lambfold', gx + 14, gy + 1, 0, S); nearPut('hay', gx + 7, gy + 5, 0, null, 2); nearPut('sacks', gx + 1, gy + 4, 0, null, 2); nearPut('px_racerail', nx - 6, gy + 3, 0, null, 2);
      keepGround(gx - 1, gy - 1, 21, 14); downs = {k: 'fold', by: [gx + 9, y0 + 10], face: [gx + 3.5, gy + 1.5], walk: [[gx + 3, gy + 4.4], [gx + 10, gy + 4.2], [gx + 16, gy + 5.2], [gx + 12.8, gy + 2]]}; }
    /* Bellwether's bell yard: beaten earth and brass dust at the head of the street, the frame the flocks' bells hang on, the
       pit they are cast in, and past them on the open turf the great listening horn, with nothing between it and the hills */
    function bellYard(){
      const S = {why: 'structure'}, hs = k => hashSeed('bells', P.id, k), gx = nx + MW + 2, gy = y0 - 8;
      for (let y = gy - 2; y < gy + 7; y++) for (let x = gx - 1; x < gx + 14; x++){ const i = at(x, y); if (i < 0 || street[i]) continue; const r = Math.hypot((x + .5 - gx - 6)/7.4, (y + .5 - gy - 2.6)/4.4) + (hs(x*31 + y) % 100)/340; if (r < 1.03) open(x, y, FK.sand, true); }
      obj('px_bellframe', gx + 1, gy, 0, S); obj('px_castpit', gx + 8, gy, 0, S); obj('px_earhorn', gx + 17, gy + 2, 0, S); nearPut('woodstack', gx + 13, gy - 1, 0, null, 2); nearPut('stonebench', gx + 5, gy + 5, 0, {face: 'lane'}, 2); nearPut('stonebench', gx + 21, gy + 4, 0, null, 2);
      keepGround(gx - 1, gy - 2, 23, 14); downs = {k: 'bells', by: [gx + 8, y0 + 10], face: [gx + 3.5, gy + .5], walk: [[gx + 2.4, gy + 2.7], [gx + 4.8, gy + 2.7], [gx + 8.6, gy + 3.8], [gx + 6.8, gy + 1.6]], horn: [[gx + 20.4, gy + 4.6], [gx + 18.2, gy + 5]]}; }
    /* The Hundred Meres' shores. The grass gives out on a winding strip of sand and the mere lies past it to the map's edge;
       a road that meets it goes on over the water on boards and posts. Boomgate: the logs of a whole valley lying behind
       the boom, a boarded walk along it for the men with the poles, the great saw, a raft half pinned on the strand.
       Haulover: rails out of the water and up over the grass, a boat on its cradle, the rope and its sheaves. Halfsteeple:
       the old church's tower and the chimneys of the old village standing out of the water, a lamp afloat over each house.
       Tarhallow: the pit and the mound smoking in the yard, the bark, the barrels, and a boat waiting for its coat */
    function mereShore(){
      const S = {why: 'structure'}, A = MR.at, E = MR.side === 'e', V = MR.side !== 's', L0 = V ? H : W, q = P.mere, hs = (a, b) => hashSeed('mere', P.id, a, b) % 1000/1000;
      const edge = u => 3.4 + 1.5*Math.sin(u*.15 + hs(1, 1)*6) + .9*Math.sin(u*.37 + 2), D = MR.side === 'e' ? W - x1 : MR.side === 's' ? H - y1 : x0;
      const lane = u => { const [x, y] = A(u, 1), i = at(x, y); return i >= 0 && street[i]; }, ways = []; for (let u = 0; u < L0; u++) if (lane(u)) ways.push(u); const wm = ways.length ? ways[ways.length >> 1] : L0 >> 1;
      for (let u = 0; u < L0; u++) for (let v = -3; v < D + 1; v++){ const [x, y] = A(u, v), i = at(x, y); if (i < 0) continue; const e = edge(u);
        if (v < e){ if (!street[i] && hs(x, y) < (v - e + 4.2)/4) open(x, y, FK.sand, true); continue; }
        if (street[i] && street[at(...A(u, 1))]) open(x, y, FK.plank, true); else { street[i] = 0; water(x, y); } }
      const top = V ? y0 : x0, bot = V ? y1 : x1, far = [wm - top, bot - wm], up = far[0] > far[1] ? -1 : 1, X = (u, v) => { const [x, y] = A(u, v); return [Math.round(x), Math.round(y)]; };
      const land = (t, u, v, k = 0, R = 4, o = S) => { const [x, y] = X(u, v); return nearPut(t, x, y, k, o, R); }, wet = (t, u, v, k = 0, R = 3) => { const [x, y] = X(u, v); for (let r2 = 0; r2 <= R; r2++) for (let dy = -r2; dy <= r2; dy++) for (let dx = -r2; dx <= r2; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r2 && allWet(t, x + dx, y + dy, k)){ const o = PL.put(t, x + dx, y + dy, k, {water: true}); if (o) return o; } return null; };
      const W1 = [], P1 = (u, v) => { const [x, y] = A(u, v); return [x + .5, y + .5]; };
      if (q === 'boom'){ const b = wm + up*12, e = Math.ceil(edge(b));      /* the boom's own walk, straight out from the shore, with a turn at its end */
        for (let v = e - 1; v < D - 3; v++) for (const s of [0, 1]){ const [x, y] = A(b + s, v); open(x, y, FK.plank, true); } for (let s = -3; s < 0; s++) for (const v of [D - 5, D - 4]){ const [x, y] = A(b + s*-up, v); open(x, y, FK.plank, true); }
        let n = 0; for (let k = 0; k < 90 && n < 24; k++){ const u = b + up*(3 + hs(k, 5)*21), v = edge(u) + 1.5 + hs(k, 6)*(D - 9) ; if (wet('px_logheap', u, v, 0, 0)) n++; }
        wet('px_logroll', b - up*3, e + 5); land('px_bigsaw', b - up*7, -2, 0, 7); wet('px_raftbuild', b - up*7, e + 11, 0, 5) || wet('px_raftbuild', b - up*8, D - 10, 0, 6); for (const [d, v] of [[4, -2], [9, -1], [15, -2]]) land('px_logpile', b + up*d, v, 0, 5); wet('px_mooring', b - up*6, e + 8); wet('px_mooring', b - up*9, e + 4); { const [kx, ky] = A(b - 1, e - 1), [qx, qy] = A(b + 2, D - 2); keepGround(Math.min(kx, qx), Math.min(ky, qy), Math.abs(qx - kx) + 1, Math.abs(qy - ky) + 1); }
        downs = {k: 'boom', by: P1(b, e - 2), face: P1(b + up*8, e + 6), walk: [P1(b, e - 1), P1(b, e + 3), P1(b + 1, e + 7), P1(b, D - 5), P1(b + 1, e + 5), P1(b, 0)], folk: [[['tf_docker'], 'boom man'], [['tf_man_a'], 'boom man'], [['tf_woman_c'], 'tally keeper']], acts: [['haul', 'look', 'tap'], ['haul', 'haul', 'look'], ['look', 'tap', 'point']]}; }
      else if (q === 'haul'){ const u0 = wm + up*9, e = Math.ceil(edge(u0)); for (let v = -7; v < e + 2; v++) for (const s of [0, 2]){ const [x, y] = X(u0 + s, v), i = at(x, y); if (i >= 0 && !street[i] && tiles[i] === T.FLOOR) decal('d_rails_u', x, y); }
        land('px_haulcradle', u0, -3, 0, 5); land('px_haulsheave', u0 - 1, -8, 0, 4); land('px_haulsheave', u0 + 4, e - 1, 0, 3); land('px_boweyes', u0 + up*8, 0, 0, 5); land('px_oarrack', u0 - up*5, 0, 0, 4, {face: 'lane'}); land('px_netframe', u0 + up*13, 1, 0, 4); wet('px_mooring', u0 - up*2, e + 3);
        downs = {k: 'haul', by: P1(u0 - 2, -1), face: P1(u0 + 1, -1), walk: [P1(u0 - 1.4, -4), P1(u0 + 3.6, -2), P1(u0 - 1.4, 1), P1(u0 + 3.6, 1.4), P1(u0 + 3.6, -5)], folk: [[['tf_man_d'], 'wheelwright'], [['tf_docker'], 'hauler'], [['tf_woman_a'], 'hauler']], acts: [['tap', 'look', 'wipe'], ['haul', 'haul', 'look'], ['haul', 'point', 'look']]}; }
      else if (q === 'steeple'){ const u0 = wm + up*10; wet('px_halfchurch', u0, edge(u0) + 6, 0, 4); let n = 0; for (let k = 0; k < 60 && n < 9; k++){ const u = 5 + hs(k, 8)*(L0 - 10), v = edge(u) + 2.5 + hs(k, 9)*(D - 9); if (Math.hypot(u - u0, v - edge(u0) - 6) > 5 && wet(n % 3 ? 'px_drownroof' : 'px_steeplelamp', u, v, n % 2, n % 3 ? 1 : 0)) n++; }
        land('px_upfetch', u0 - up*4, 0, 0, 5); land('px_netframe', wm - up*7, 1, 0, 4); land('upboat', wm - up*12, 0, 0, 4); wet('skiff', u0 - up*5, edge(u0) + 2, 0); wet('px_mooring', u0 - up*7, edge(u0) + 2);
        downs = {k: 'steeple', by: P1(u0 - up*5, 2), face: P1(u0, 9), walk: [P1(u0 - up*6, 2), P1(u0 - up*2, 2), P1(u0 + up*2, 1.6), P1(u0 - up*8, 1), P1(u0 + up*4, 1)], folk: [[['tf_elder'], 'sexton'], [['tf_man_a'], 'raiser'], [['tf_woman_b'], 'raiser']], acts: [['look', 'look', 'point'], ['wipe', 'haul', 'look'], ['wipe', 'look', 'tap']]}; }
      else { const u0 = wm + up*13, pu = u0 + up*15; for (let u = pu - 9; u < pu + 10; u++) for (let v = -13; v < 3; v++){ const [x, y] = X(u, v), i = at(x, y); if (i >= 0 && !street[i] && !used[i] && tiles[i] === T.FLOOR && Math.hypot((u - pu)/8, (v + 5)/7) + hs(x, y)/4 < 1.05) open(x, y, FK.dirt, true); }
        land('px_tarmound', u0 + up*4, -6, 0, 7); land('px_tarpit', pu - 2, -7, 0, 6); land('px_tartrough', pu + up*4, -3, 0, 4); land('upboat', u0 - up*2, 1, 0, 4); for (const [d, v] of [[-9, 0], [10, -3], [19, -8]]) land('px_barkbundle', u0 + up*d, v, 0, 4); land('barrelstack', u0 + up*7, 1, 0, 4, null); land('px_logpile', pu - up*5, -10, 0, 5); land('px_barkplait', u0 - up*11, 0, 0, 6) || land('px_barkplait', wm + up*5, 1, 0, 5); wet('skiff', wm - up*4, edge(wm) + 2, 1);
        downs = {k: 'tar', by: P1(pu + up*3, -1), face: P1(pu + up*1, -4), walk: [P1(pu + up*3, -2), P1(pu - up*2, -2), P1(pu + up*6, -3), P1(pu + up*5, 2.4), P1(pu - up*3, -4)], folk: [[['tf_smith'], 'pit master'], [['tf_man_a'], 'tar burner'], [['tf_woman_c'], 'tar burner']], acts: [['look', 'point', 'tap'], ['haul', 'sweep', 'wipe'], ['sweep', 'wipe', 'look']]}; }
      for (let u = 4, k = 0; u < L0 - 3; u += 3, k++){ const v = edge(u) + 1 + hs(u, 3)*1.6; if (hs(u, 4) < .34 && Math.abs(u - wm) > 4) wet('px_reedbed', u, v, 0, 0); else if (hs(u, 4) > .9) wet('px_ducks', u, v + 3, 0, 0); }
    }
    /* The Grey Sound's shore villages: the grass gives out on a winding edge, wet sand lies past it with creeks and pools
       left standing, and the sea past that; the road to the east runs straight out over the sand, and that is the way
       across. At Cocklewick the pot, the sledges and the heaps of shell; at Curlew's End the guides' lamp, their cart and
       the line of brobs that marks where the sand will bear */
    function strandShore(){
      const S = {why: 'structure'}, hs = (a, b) => hashSeed('strand', P.id, a, b) % 1000/1000, cockle = P.strand === 'cockle', cy = Math.floor((y0 + y1)/2);
      const edge = y => x1 + 3 + Math.round(1.6*Math.sin(y*.16 + 1) + .9*Math.sin(y*.41)), low = y => edge(y) + (cockle ? 8 : 11) + Math.round(1.8*Math.sin(y*.11 + 2) + 1.1*Math.sin(y*.31));
      const way = []; for (let y = 0; y < H; y++) if (street[at(W - 1, y)]) way.push(y); const wm = way.length ? way[way.length >> 1] : cy;
      for (let y = 0; y < H; y++) for (let x = edge(y) - 3; x < W; x++){ const i = at(x, y), e = edge(y); if (i < 0) continue; if (x < e){ if (!street[i] && hs(x, y) < (x - e + 4)/4.5) open(x, y, FK.sand, true); continue; }
        if (street[i] && x < e + 2) continue; street[i] = 0;
        const bar = Math.abs(y - wm - 1.5*Math.sin(x*.3)) < 4.2 + hs(x, 7), creek = Math.abs(x - e - 4.5 - 1.6*Math.sin(y*.23) - .8*Math.sin(y*.6)) < .95 && hs(y >> 2, 3) < .8;
        if (!bar && (x >= low(y) || creek)) water(x, y); else { open(x, y, FK.sand, true); if (x >= W - 2 && way.includes(y)) street[i] = 2; } }      /* (the road's own rows to the map's very edge, so the country past it carries the way on) */
      const px = y => edge(y) + 1, up = wm - 12, dn = wm + 12; 
      if (cockle){ const gy = up; nearPut('px_cocklepot', px(gy) - 3, gy, 0, S, 4); nearPut('px_cocklesledge', px(wm - 6) - 1, wm - 6, faced(0, 0), S, 3); nearPut('px_cocklesledge', px(wm + 6), wm + 6, faced(1, 0), S, 3); nearPut('px_shellbank', px(gy - 6) - 4, gy - 6, 0, S, 4); nearPut('px_shellbank', px(dn) - 3, dn, faced(1, 1), S, 4);
        nearPut('creels', px(gy + 3) - 2, gy + 3, 1, null, 2); nearPut('px_waders', px(dn + 4) + 3, dn + 4, 0, null, 4);
        downs = {k: 'boil', by: [px(gy) - 4, gy + 4], face: [px(gy) - 2, gy + 1], walk: [[px(gy) - 1.5, gy + 3.4], [px(gy) + .8, gy + 2.6], [px(wm - 6) + 2, wm - 4], [px(wm) + 4, wm + .5], [px(wm + 6) + 1.5, wm + 5]],
          folk: [[['tf_woman_c'], 'cockler'], [['tf_woman_a'], 'cockler'], [['tf_woman_b'], 'cockler']], acts: [['sweep', 'look', 'wipe'], ['wipe', 'point', 'look'], ['sweep', 'look']]}; }
      else { nearPut('px_guidelamp', px(wm - 5) - 2, wm - 6, 0, S, 3); nearPut('px_sandcart', px(wm + 6) - 3, wm + 6, faced(0, 0), S, 4);
        for (let x = edge(wm) + 2, k = 0; x < W - 1; x += 3, k++) for (const s of [-1, 1]) nearPut('px_brob', x + (s > 0 ? 1 : 0), Math.round(wm + 1.5*Math.sin(x*.3) + s*3), k % 3, null, 1);
        nearPut('px_waders', px(up) + 5, up, 0, null, 4); nearPut('skiff', px(dn) - 2, dn, faced(1, 1), null, 3);
        downs = {k: 'sands', by: [px(wm) - 4, wm + 5], face: [W, wm], walk: [[px(wm) - 1, wm - 1.4], [px(wm) + 4, wm + .6], [px(wm) + 8, wm - .6], [px(wm - 5) + .5, wm - 3], [px(wm + 6) + 2, wm + 3.6]],
          folk: [[['tf_elder'], 'sands guide'], [['tf_man_d'], 'sands guide'], [['a_dog'], 'none']], acts: [['look', 'point', 'tap'], ['tap', 'look', 'point'], ['look']]}; }  keepGround(x1 - 1, y0 - 4, W - x1, y1 - y0 + 8); }
    /* Marram Staithe's salt garth, down by the creek: the open pans, the lifeboat on its slip with its bow to the water, and
       marram set along the bank behind wattles to hold the sand; the board of the two mayors stands by the square */
    function saltGarth(){
      const S = {why: 'structure'}, hs = (a, b) => hashSeed('garth', P.id, a, b) % 1000/1000, gx = x0 + 9, gy = y1 - 9, gw = 34;
      for (let y = gy - 1; y < gy + 13; y++) for (let x = gx - 1; x < gx + gw; x++){ const i = at(x, y); if (i < 0 || street[i] || tiles[i] === T.WATER) continue; const r = Math.hypot((x + .5 - gx - gw/2)/(gw/2 + .5), (y + .5 - gy - 6)/7.4) + hs(x, y)/3.4; if (r < 1.05) open(x, y, FK.sand, true); }
      for (const [dx, dy] of [[2, 1], [9, 0], [2, 6], [9, 5]]) nearPut('px_brinepan', gx + dx, gy + dy, 0, S, 3); nearPut('px_lifeboat', gx + 18, gy + 4, 0, S, 5); for (let k = 0; k < 4; k++) nearPut('px_dunefence', gx + 1 + k*8, gy + 10 + (k & 1), 0, S, 3);
      nearPut('px_twomayors', sqx - 5, sqy + sqh + 1, 0, S, 6); nearPut('barrelstack', gx + 14, gy + 9, 0, null, 3); keepGround(gx - 1, gy - 2, gw + 2, 14);
      downs = {k: 'pans', by: [gx + 14, gy - 2], face: [gx + 7, gy + 4], walk: [[gx + 7, gy + 5], [gx + 14, gy + 3], [gx + 15.5, gy + 7], [gx + 7, gy + 8.8], [gx + 21, gy + 8.4]],
        folk: [[['tf_man_a'], 'salter'], [['tf_woman_c'], 'salter'], [['tf_man_d'], 'lifeboatman']], acts: [['sweep', 'wipe', 'look'], ['sweep', 'sweep', 'look'], ['tap', 'wipe', 'look']]}; }
    /* The Halfspan's bridge (world-growth/new-places.md): the main street runs out over the river on the half of a great
       bridge that still stands, wide enough for a row of stalls down each side of the way with their keepers behind them
       against the parapets; it ends broken, no two courses at the same row, the masonry hanging off in steps (px_spanlip);
       one pier stands alone in the water beyond, and the far half's root on the other bank, where nobody goes now */
    function halfSpan(){
      let a0 = 1e9, a1 = -1; for (let i = 0; i < W*H; i++) if (isRiver[i] && street[i]){ a0 = Math.min(a0, i % W); a1 = Math.max(a1, i % W); }
      a0 -= 3; a1 += 3; const t0 = Math.min(...Array.from({length: a1 - a0 + 3}, (_, k) => bankRow(TRV, H, a0 - 1 + k))), far0 = t0 + TRV.w - 2, mat = TRV.mat, n = 15;
      for (let y = t0; y < H; y++) for (let x = a0 - 3; x <= a1 + 3; x++){ const i = at(x, y); if (!street[i] && !isRiver[i]) continue; street[i] = 0; if (isRiver[i]) water(x, y); else { open(x, y, FK.grass, true); ZN[i] = 9; } }
      const col = (x, y, side) => { const i = at(x, y); open(x, y, side ? FK.stone : FK.flag, true); ZN[i] = side ? 9 : 1; street[i] = side ? 0 : 1; used[i] = 0; block[i] = 0; };
      const wallAt = (x, y, i) => obj('bridgewall', x, y, i | (n << 4) | ((x < a0 ? 1 : 0) << 9) | (mat << 10));
      const ends = []; for (let x = a0 - 1, e = 1; x <= a1 + 1; x++){ e = Math.max(0, Math.min(3, e + [-1, 1, 0, 1, -1][hashSeed('span', P.id, x) % 5])); ends.push(t0 + TRV.half - e); }      /* (the last row still standing on each course) */
      let tEnd = t0;
      for (let x = a0 - 1; x <= a1 + 1; x++){ const side = x < a0 || x > a1, end = ends[x - a0 + 1];
        for (let y = t0 - (side ? 1 : 0); y <= end; y++){ col(x, y, side); if (side) wallAt(x, y, y - t0 + 1); }
        obj('px_spanlip', x, end + 1, (hashSeed('lip', P.id, x) % 4) | (side ? 4 : 0) | (x >= a0 && ends[x - a0] > end ? 8 : 0), {water: true, why: 'structure'}); tEnd = Math.max(tEnd, end);
        for (let y = far0 + (hashSeed('far', P.id, x) % 3 === 0 ? 1 : 0); y <= t0 + TRV.w + 1; y++){ col(x, y, true); if (side) wallAt(x, y, 14); } }
      for (const x of [a0 - 1, a1 + 1]) put('f_lamp', x, t0 - 3);
      obj('px_lonepier', a0 + 1, tEnd + 4, 0, {water: true, why: 'structure'});
      bridgesL.push({x: a0, y: t0, w: a1 - a0 + 1, h: tEnd - t0 + 1, ax: 'y', rank: 3, n: TRV.half, mat, half: true});
      // the market on it: a stall every third pace down each side, its keeper behind it, the way kept clear between
      spanMkt = {c: [(a0 + a1 + 1)/2, t0 + 4], lane: [a0 + 3, a1 - 3], y0: t0, y1: t0 + TRV.half - 4, stalls: []};
      for (const [q, x] of [[0, a0 + 1], [1, a1 - 1]]) for (let k = 0; k*3 + 2 <= TRV.half - 2; k++){ const y = t0 + k*3 + (q ? 0 : 1), look = stallLook(P, x, y), o = obj(['stall', 'trestle', 'tradebooth'][(k + q) % 3], x, y, stallV(true, look)); if (!o) continue;
        spanMkt.stalls.push({x: o.x, y: o.y, w: o.w, h: o.h, front: [x + (q ? -.5 : 1.5), y + 1], back: [q ? a1 + .5 : a0 + .5, y + 1], o}); }
      obj('px_endlamp', a0 + 5, ends[6] - 2, 0); obj('px_salvhoist', a1 - 1, Math.min(ends[ends.length - 2], ends[ends.length - 3]) - 1, 0); }
    /* the palace's bailey (a great city's castle): formal gardens either side of the palace, a little fountain in each
       among beds and clipped yews; and the palace square before the bailey's gate, the main street running through it */
    function palaceGrounds(kx, ky, kbx, kby, kw, kh){
      for (const [gx0, gx1] of [[kx + 5, kbx - 2], [kbx + kw + 2, kx + castleW - 6]]){ if (gx1 - gx0 < 4) continue; const gy0 = ky + 5, gy1 = ky + kh, cx = Math.floor((gx0 + gx1)/2) - 1, cy = Math.floor((gy0 + gy1)/2) - 1;
        obj('fountain_small', cx, cy, 0);
        for (let y = gy0; y <= gy1; y++) for (let x = gx0; x <= gx1; x++){ if (x >= cx - 1 && x <= cx + 2 && y >= cy - 1 && y <= cy + 2 || (x + y) % 2) continue; const k = hashSeed('pg', P.id, x, y) % 10;
          if (k < 4) obj('flowerbed', x, y, k); else if (k < 7) obj('topiary', x, y, k); else decal('g_flowers', x, y, k); } }
      const pw = 24, ph = 10, px = Math.round(nx + MW/2 - pw/2), py = ky + castleH, R = {x: px, y: py, w: pw, h: ph};
      fill(R, FK.flag, true); mark(px, py, pw, ph, 1); for (let y = py; y < py + ph; y++) for (let x = px; x < px + pw; x++){ const i = at(x, y); if (street[i] < 3) street[i] = 4; }
      // a monument either side of the avenue, the guard's standards at the gate (dressed with the other squares)
      squares.push({name: 'palace', label: 'The palace square', rect: R, marks: [['monument', nx - 6, py + 4, 0], ['monument', nx + MW + 4, py + 4, 2]], standards: [[nx - 1, py], [nx + MW, py]]});
      plan.landmarks.push('palace');
    }
    /* a square's dressing (the palace's and the cathedral's): its monuments, benches round each facing it, lamps at the
       corners, standards; all within the square's own context so whatever has a front faces its middle */
    function dressSquare(S0){ const R = S0.rect, c = [R.x + R.w/2, R.y + R.h/2];
      PL.within({centre: c, tag: 'square'}, () => {
        const got = []; for (const [id, x, y, v] of S0.marks){ const o = obj(id, x, y, v) || nearPut(id, x, y, v, null, 2); if (o) got.push(o); }
        for (const o of got){ const mx = o.x + o.w/2, my = o.y + o.h/2; PL.within({centre: [mx, my], tag: 'square'}, () => { for (const [bx, by] of [[mx - o.w/2 - 2, my - .5], [mx + o.w/2 + 1, my - .5]]) obj('bench', Math.floor(bx), Math.floor(by), 4); }); }
        for (const [lx, ly] of [[R.x + 1, R.y + 1], [R.x + R.w - 2, R.y + 1], [R.x + 1, R.y + R.h - 2], [R.x + R.w - 2, R.y + R.h - 2]]) put('f_lamp', lx, ly);
        for (const [sx2, sy2] of S0.standards || []) put('f_standard', sx2, sy2);
        S0.centre = got.length ? got[0] : null; });
      for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++) if (!used[at(x, y)] && hashSeed('sqd', P.id, x, y) % 29 === 0) decal(hashSeed('sqd2', x, y) % 2 ? 'd_crack' : 'd_stain', x, y);
      }

    yield 'castle';
    // ---------------- the places kept for something special, each touching a street
    // a summed table of free cells, so a rectangle can be tested at once
    // (and of street cells, sat1: a rectangle with too few street cells round it is passed over before its sides are counted)
    const sat = new Int32Array((W + 1)*(H + 1)), sat1 = new Int32Array((W + 1)*(H + 1)), rebuild = () => { for (let y = 0; y < H; y++){ let row = 0, row1 = 0; for (let x = 0; x < W; x++){ const z = ZN[y*W + x]; row += z === 0 ? 1 : 0; row1 += z === 1 ? 1 : 0; sat[(y + 1)*(W + 1) + x + 1] = sat[y*(W + 1) + x + 1] + row; sat1[(y + 1)*(W + 1) + x + 1] = sat1[y*(W + 1) + x + 1] + row1; } } };
    const freeN = (x, y, w, h) => sat[(y + h)*(W + 1) + x + w] - sat[y*(W + 1) + x + w] - sat[(y + h)*(W + 1) + x] + sat[y*(W + 1) + x];
    const streetN = (x, y, w, h) => { const xa = Math.max(0, x), ya = Math.max(0, y), xb = Math.min(W, x + w), yb = Math.min(H, y + h); if (xb <= xa || yb <= ya) return 0; return sat1[yb*(W + 1) + xb] - sat1[ya*(W + 1) + xb] - sat1[yb*(W + 1) + xa] + sat1[ya*(W + 1) + xa]; };
    const sideOf = (x, y, w, h) => { const c = {N: 0, S: 0, W: 0, E: 0}; for (let k = 0; k < w; k++){ if (ZN[at(x + k, y - 1)] === 1) c.N++; if (ZN[at(x + k, y + h)] === 1) c.S++; } for (let k = 0; k < h; k++){ if (ZN[at(x - 1, y + k)] === 1) c.W++; if (ZN[at(x + w, y + k)] === 1) c.E++; }
      let best = null; for (const s of ['S', 'E', 'N', 'W']) if (!best || c[s] > c[best]) best = s; return [best, c[best], c]; };
    const reserve = (w, h, score, minFace) => { rebuild(); let best = null;
      for (let y = cy0; y + h <= y1; y++) for (let x = x0; x + w <= x1; x++){ if (freeN(x, y, w, h) !== w*h || streetN(x, y - 1, w, 1) + streetN(x, y + h, w, 1) + streetN(x - 1, y, 1, h) + streetN(x + w, y, 1, h) < (minFace || 4)) continue; const [side, n] = sideOf(x, y, w, h); if (n < (minFace || 4)) continue;
        const s = score(x + w/2, y + h/2, side, n) + r()*.5 - (band({x, y, w, h}) ? 30 : 0); if (!best || s > best.s) best = {x, y, w, h, side, s}; }
      if (best) mark(best.x, best.y, w, h, 4); return best; };
    const SQC = [market.x + market.w/2, market.y + market.h/2], dsq = (x, y) => Math.hypot(x - SQC[0], y - SQC[1]);
    const U = x => (x - x0)/(x1 - x0), Vv = y => (y - cy0)/(y1 - cy0);
    // a rectangle seen from its street side: (u along the street, v in from it) to cells
    const frame = (R) => { const s = R.side, Lu = s === 'N' || s === 'S' ? R.w : R.h, Lv = s === 'N' || s === 'S' ? R.h : R.w;
      const cell = (u, v) => s === 'S' ? [R.x + u, R.y + R.h - 1 - v] : s === 'N' ? [R.x + R.w - 1 - u, R.y + v] : s === 'E' ? [R.x + R.w - 1 - v, R.y + R.h - 1 - u] : [R.x + v, R.y + u];
      const rect = (u, v, du, dv) => { const a = cell(u, v), b = cell(u + du - 1, v + dv - 1); return {x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]) + 1, h: Math.abs(a[1] - b[1]) + 1}; };
      return {Lu, Lv, cell, rect, ax: s === 'N' || s === 'S' ? 4 : 0}; };
    const has = s => P.services.includes(s);
    const hedgeRing = (R, type, gaps, v0) => PL.ring(R, type, gaps, v0);      // a hedge or low wall round a rectangle, gaps (cells) left open

    // the temple on its own little square, its churchyard beside it
    let templeR = null;
    // (a great city's cathedral, METRO temple: a great church on a square of its own, a monument in it, in the quarter
    // west of the old town, facing an avenue)
    const TB = BIG && BIG.temple;
    if (has('temple') && !village){ const tw = TB ? TB[0] : kind === 'capital' ? 20 : kind === 'port' || kind === 'mining' ? 16 : 15, th = TB ? TB[1] : kind === 'capital' ? 14 : 12, cyw = has('cemetery') ? (TB ? TB[2] : kind === 'capital' ? 10 : 8) : 0, pv = TB ? TB[3] : kind === 'capital' ? 4 : 3;
      const R = reserve(tw + cyw, th + pv, TB ? (x, y, side) => -Math.hypot(U(x) - .24, Vv(y) - .36)*60 + (side === 'S' || side === 'E' ? 4 : 0) : (x, y, side) => -Math.abs(dsq(x, y) - (kind === 'capital' ? 26 : 18)) + (side === 'S' || side === 'E' ? 4 : 0) + (U(x) < .5 ? 3 : 0), 6);
      if (R){ templeR = R; const F = frame(R);
        const cyLeft = R.side === 'S' || R.side === 'W', tu = cyLeft ? cyw : 0, tR = F.rect(tu, pv, tw, th);
        const pz = TB ? F.rect(tu, 0, tw, pv) : F.rect(0, 0, F.Lu, pv); fill(pz, FK.flag, true); mark(pz.x, pz.y, pz.w, pz.h, 1); for (let y = pz.y; y < pz.y + pz.h; y++) for (let x = pz.x; x < pz.x + pz.w; x++) street[at(x, y)] = TB ? 4 : 2;      // (a cathedral's square stands before it alone, its churchyard beside it)
        const B = building(tR.x, tR.y, tR.w, tR.h, 'temple', TB ? {doors: 1, grand: 'cathedral'} : {doors: 1}); if (B) mark(tR.x, tR.y, tR.w, tR.h, 2);
        if (TB){ // the cathedral square: a monument off the axis of the great door, benches round it, lamps at its corners
          const [mx, my] = F.cell(tu + Math.floor(tw/2) + 5, Math.floor(pv/2)), [m2x, m2y] = F.cell(tu + Math.floor(tw/2) - 7, Math.floor(pv/2));
          squares.push({name: 'cathedral', label: 'The cathedral square', rect: pz, marks: [['monument', Math.min(mx, mx - (F.ax ? 0 : 1)), my, 1], ['statue_small', m2x, m2y, 1]]}); plan.landmarks.push('cathedral'); }
        else { const [lx, ly] = F.cell(tu + 1, 1), [rx, ry] = F.cell(tu + tw - 2, 1); put('f_lamp', lx, ly); put('f_lamp', rx, ry);
        { const [qx, qy] = F.cell(tu + Math.floor(tw/2) + 3, Math.min(pv - 1, 2)); obj('statue_small', qx, qy, 1); const [bx, by] = F.cell(tu + Math.floor(tw/2) - 4, Math.min(pv - 1, 2)); obj('stonebench', bx, by, F.ax); } }
        if (cyw){ const cu = cyLeft ? 0 : tw, cR = F.rect(cu, 0, cyw, th + pv); fill(cR, ground, true); mark(cR.x, cR.y, cR.w, cR.h, 3);
          // the lychgate on the street, a path to the temple's side, graves in rows, yews along the wall
          const [gx, gy] = F.cell(cu + Math.floor(cyw/2) - 1, 0); const gate0 = F.rect(cu + Math.floor(cyw/2) - 1, 0, 2, 1);
          const pathU = cu + Math.floor(cyw/2) - 1;
          for (let v = 0; v < th + pv - 1; v++) for (const du of [0, 1]){ const [px, py] = F.cell(pathU + du, v); decal('g_gravel', px, py, v + du); used[at(px, py)] = 1; }
          for (let v = 1; v < th + pv - 1; v++){ const [px, py] = F.cell(cyLeft ? cu + cyw - 1 : cu, v); used[at(px, py)] = 1; }       // a way along the temple wall
          const ring = []; for (let k = 0; k < 2; k++) ring.push(F.cell(pathU + k, 0));
          hedgeRing(cR, 'wall_lo', ring);
          obj('lychgate', gate0.x, gate0.y - (R.side === 'S' ? 0 : 0), gate0.w === 2 ? 0 : 4, {why: 'gate'});
          for (let v = 2; v < th + pv - 2; v += 2) for (let u = cu + 1; u < cu + cyw - 1; u++){ if (u >= pathU - 0 && u <= pathU + 1) continue; const [px, py] = F.cell(u, v); if (hashSeed('g', px, py) % 9 === 0){ obj('yew', px, py, 0); continue; } obj('grave', px, py, hashSeed('gv', px, py) % 6); }
          const [yx, yy] = F.cell(cyLeft ? cu + 1 : cu + cyw - 2, th + pv - 2); obj('yew', yx, yy, 1);
          for (let y = cR.y; y < cR.y + cR.h; y++) for (let x = cR.x; x < cR.x + cR.w; x++) if (hashSeed('cl', x, y) % 6 === 0) decal(snowy ? 'd_snow1' : 'd_leaves', x, y);
          openRoom('cemetery', cR.x, cR.y, cR.w, cR.h, 'Churchyard'); } }
      /* (a temple turned east or west leaves a strip of its plot a cell wide beside it: the temple's yard, so nothing is built
         a cell off its wall, the rule against slots; Ambermouth, iq-m5-343; the north only, the south laid as it was) */
      if (R && NT){ const left = []; for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++) if (ZN[at(x, y)] === 4) left.push([x, y]); if (left.length && left.length <= Math.max(R.w, R.h)) for (const [x, y] of left) ZN[at(x, y)] = 3; } }
    // the arena: sand in a low ring wall, benches round, standards
    yield 'temple';
    if (has('arena') && !village){ const R = reserve(17, 15, BIG && RV ? (x, y) => -Math.hypot(U(x) - .9, Vv(y) - .9)*50 : (x, y) => -Math.abs(dsq(x, y) - 30) + (U(x) > .55 ? 8 : 0) + (Vv(y) > .5 ? 4 : 0), 5);
      if (R){ const A = R; fill(A, FK.sand, true);
        for (let x = A.x + 1; x < A.x + A.w - 1; x++) for (const y of [A.y + 1, A.y + A.h - 2]) if (Math.abs(x - (A.x + A.w/2)) > 1) wall(x, y, 1);
        for (let y = A.y + 1; y < A.y + A.h - 1; y++) for (const x of [A.x + 1, A.x + A.w - 2]) if (Math.abs(y - (A.y + A.h/2)) > 1) wall(x, y, 1);
        const B = openRoom('arena', A.x, A.y, A.w, A.h); B.ix = A.x + 2; B.iy = A.y + 2; B.iw = A.w - 4; B.ih = A.h - 4;
        /* (iq-m5-086, the audit: "the arena without stands"): tiered stands under their awnings along both long sides
           inside the ring wall, facing the sand; benches outside the wall for those who came late */
        PL.within({centre: [A.x + A.w/2, A.y + A.h/2], tag: 'arena'}, () => { for (let x = A.x + 3, k = 0; x + 3 <= A.x + A.w - 3; x += 3, k++){ obj('stand', x, A.y + 2, k % 4, {face: 'centre'}); obj('stand', x, A.y + A.h - 4, (k + 2) % 4, {face: 'centre'}); }
          for (let x = A.x + 3; x < A.x + A.w - 3; x += 4){ put('f_bench', x, A.y); put('f_bench', x, A.y + A.h - 1); } });
        put('f_standard', A.x + 2, A.y + 2); put('f_standard', A.x + A.w - 3, A.y + A.h - 3); obj('weaponrack', A.x + 2, A.y + A.h - 3, 1) || put('f_rack', A.x + 2, A.y + A.h - 3); obj('dummy', A.x + A.w - 3, A.y + 2, 1) || put('f_dummy', A.x + A.w - 3, A.y + 2); } }
    yield 'arena';
    // the public gardens: hedges, gravel walks, a fountain, flower beds, topiary, benches and trees
    if (has('gardens') && !village && BIG && BIG.gardens){ const R = reserve(BIG.gardens[0], BIG.gardens[1], (x, y) => -Math.hypot(U(x) - .62, Vv(y) - .92)*50, 5); if (R) park(R); }
    else if (has('gardens') && !village){ const gw = kind === 'capital' ? 15 : 12, gh = kind === 'capital' ? 13 : 10;
      const R = reserve(gw, gh, (x, y) => -Math.abs(dsq(x, y) - 22) + (U(x) > .5 && Vv(y) < .5 ? 8 : 0), 5);
      if (R){ fill(R, ground, true); mark(R.x, R.y, R.w, R.h, 3); const cx = R.x + Math.floor(R.w/2) - 1, cy = R.y + Math.floor(R.h/2) - 1, [side] = sideOf(R.x, R.y, R.w, R.h);
        const gaps = []; for (let k = 0; k < 2; k++){ gaps.push([cx + k, R.y], [cx + k, R.y + R.h - 1], [R.x, cy + k], [R.x + R.w - 1, cy + k]); }
        // the walks: a cross and a ring, gravel
        for (let x = R.x + 1; x < R.x + R.w - 1; x++) for (let k = 0; k < 2; k++){ open(x, cy + k, FK.sand, true); used[at(x, cy + k)] = 1; }
        for (let y = R.y + 1; y < R.y + R.h - 1; y++) for (let k = 0; k < 2; k++){ open(cx + k, y, FK.sand, true); used[at(cx + k, y)] = 1; }
        for (let x = R.x + 2; x < R.x + R.w - 2; x++) for (const y of [R.y + 2, R.y + R.h - 3]){ open(x, y, FK.sand, true); used[at(x, y)] = 1; }
        for (let y = R.y + 2; y < R.y + R.h - 2; y++) for (const x of [R.x + 2, R.x + R.w - 3]){ open(x, y, FK.sand, true); used[at(x, y)] = 1; }
        hedgeRing(R, 'hedgetall', gaps);
        for (let y = cy - 1; y <= cy + 2; y++) for (let x = cx - 1; x <= cx + 2; x++) used[at(x, y)] = 0;
        obj('fountain_small', cx, cy, 0) || obj('statue_small', cx, cy, 0);
        for (let y = cy - 1; y <= cy + 2; y++) for (let x = cx - 1; x <= cx + 2; x++){ const i = at(x, y); if (!block[i]){ open(x, y, FK.sand, true); used[i] = 1; } }
        PL.within({centre: [cx + 1, cy + 1], tag: 'gardens'}, () => { for (const [x, y, v] of [[cx - 2, cy - 2, 0], [cx + 3, cy + 3, 4], [cx - 2, cy + 3, 0], [cx + 3, cy - 2, 4]]) obj('bench', x, y, v); });      // benches round the fountain first, each facing it
        for (let y = R.y + 3; y < R.y + R.h - 3; y++) for (let x = R.x + 3; x < R.x + R.w - 3; x++){ const i = at(x, y); if (used[i]) continue; const k = hashSeed('gd', x, y) % 10;
          if ((x === R.x + 3 || x === R.x + R.w - 4) && (y === R.y + 3 || y === R.y + R.h - 4)) obj('topiary', x, y, k); else if (k < 5) obj('flowerbed', x, y, k); else if (k < 7) obj('topiary', x, y, k); else decal('g_flowers', x, y, k); }
        for (const [x, y] of [[R.x + 1, R.y + 1], [R.x + R.w - 2, R.y + 1], [R.x + 1, R.y + R.h - 2], [R.x + R.w - 2, R.y + R.h - 2]]){ used[at(x, y)] = 0; if (!tree(x, y, 'garden', hashSeed('gt', P.id) + (x > R.x + 2 ? 1 : 0))) put(kind === 'hold' ? 'f_pine_snow' : 'f_tree', x, y); }
        nearPut('f_lamp', cx - 1, R.y + 1, 0, null, 1); nearPut('f_lamp', cx + 2, R.y + R.h - 2, 0, null, 1);
        const B = openRoom('gardens', R.x, R.y, R.w, R.h, 'The gardens'); } }
    /* a great city's park (METRO gardens): a lake in the middle with a walk round it, willows and reeds on its shore and
       boats on it, cross walks in from the four gates in its tall hedge, groves in the corners, beds and clipped yews by
       the walks, benches round the lake facing it, lamps along the walks */
    function park(R){
      fill(R, ground, true); mark(R.x, R.y, R.w, R.h, 3); plan.lake = true;
      const cx = R.x + R.w/2, cy = R.y + R.h/2, rx = R.w*.27, ry = R.h*.27, e = (x, y) => Math.hypot((x + .5 - cx)/rx, (y + .5 - cy)/ry), ew = 1.3/Math.min(rx, ry);
      const gx = Math.floor(cx) - 1, gy = Math.floor(cy) - 1, gaps = []; for (let k = 0; k < 2; k++) gaps.push([gx + k, R.y], [gx + k, R.y + R.h - 1], [R.x, gy + k], [R.x + R.w - 1, gy + k]);
      const walk = (x, y) => { const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR) return; open(x, y, FK.sand, true); used[i] = 1; };
      for (let y = R.y + 1; y < R.y + R.h - 1; y++) for (let x = R.x + 1; x < R.x + R.w - 1; x++){ const q = e(x, y); if (q < 1) water(x, y); else if (q < 1 + ew*1.6) walk(x, y); }
      for (let x = R.x + 1; x < R.x + R.w - 1; x++) for (let k = 0; k < 2; k++) if (e(x, gy + k) >= 1) walk(x, gy + k);
      for (let y = R.y + 1; y < R.y + R.h - 1; y++) for (let k = 0; k < 2; k++) if (e(gx + k, y) >= 1) walk(gx + k, y);
      hedgeRing(R, 'hedgetall', gaps);
      // reeds at the water's edge, boats on the lake, willows leaning over it
      for (let y = R.y + 1; y < R.y + R.h - 1; y++) for (let x = R.x + 1; x < R.x + R.w - 1; x++){ const i = at(x, y); if (tiles[i] !== T.WATER) continue; const q = e(x, y), h0 = hashSeed('lk', P.id, x, y) % 100;
        if (q > .82 && h0 < 22) PL.put('f_reeds', x, y, 0, {water: true}); else if (q < .6 && h0 < 3) moorBoat(x, y, h0, true); }
      // benches round the lake, just off the walk, each facing the water; lamps along the walks
      PL.within({centre: [cx, cy], tag: 'gardens'}, () => { for (let k = 0; k < 10; k++){ const a = (k + .5)/10*Math.PI*2, d = 1 + ew*2.2, x = Math.floor(cx + Math.cos(a)*rx*d), y = Math.floor(cy + Math.sin(a)*ry*d); nearPut('bench', x, y, 0, null, 1); } });
      for (let k = 0; k < 8; k++){ const a = k/8*Math.PI*2, x = Math.floor(cx + Math.cos(a)*rx*(1 + ew*1.9)), y = Math.floor(cy + Math.sin(a)*ry*(1 + ew*1.9)); nearPut('f_lamp', x, y, 0, null, 1); }
      // groves in the corners, willows by the water, beds and clipped yews along the cross walks, the lawns
      for (let y = R.y + 1; y < R.y + R.h - 1; y++) for (let x = R.x + 1; x < R.x + R.w - 1; x++){ const i = at(x, y); if (used[i] || tiles[i] !== T.FLOOR) continue; const q = e(x, y), h0 = hashSeed('pk', P.id, x, y) % 100;
        const nearWalk = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const j = at(x + dx, y + dy); return j >= 0 && fk[j] === FK.sand && used[j]; });
        if (q < 1 + ew*4 && h0 < 9 && !nearWalk) obj('willow', x, y, h0 % 2);
        else if (nearWalk && (Math.abs(x + .5 - cx) < 2.5 || Math.abs(y + .5 - cy) < 2.5) && q > 1.7){ if (h0 < 30) obj('flowerbed', x, y, h0); else if (h0 < 42) obj('topiary', x, y, h0); }
        else if (q > 1.9 && (x + y*2) % 4 === 0 && h0 < 55) tree(x, y, 'garden', h0 + x);
        else if (h0 < 6) decal('g_flowers', x, y, h0); }
      openRoom('gardens', R.x, R.y, R.w, R.h, 'The park');
      plan.landmarks.push('lake'); }
    yield 'gardens';
    // the stage: a little square with a platform and benches
    if (has('stage') && !village){ const R = reserve(9, 8, (x, y) => -Math.abs(dsq(x, y) - 16), 4); if (R){ fill(R, FK.flag, true); mark(R.x, R.y, R.w, R.h, 1);
        const S0 = R, px0 = S0.x + Math.floor(S0.w/2) - 2, py0 = S0.y + 1; for (let y = py0; y < py0 + 3; y++) for (let x = px0; x < px0 + 5; x++) open(x, y, FK.plank, true);
        put('f_standard', px0, py0); put('f_standard', px0 + 4, py0); PL.within({centre: [px0 + 2.5, py0 + 1.5], tag: 'stage'}, () => { for (let y = py0 + 4; y < S0.y + S0.h - 1; y += 2) for (let x = S0.x + 1; x < S0.x + S0.w - 1; x += 2) put('f_bench', x, y); });      // the benches face the stage
        for (let y = S0.y; y < S0.y + S0.h; y++) for (let x = S0.x; x < S0.x + S0.w; x++) street[at(x, y)] = Math.max(street[at(x, y)], 2);
        openRoom('stage', S0.x, S0.y, S0.w, S0.h); } }
    // the mine heads under the cliff
    if (cliff) for (let k = 0; k < (BIG ? BIG.mines : 2); k++){ const b = {x: Math.round(W*(BIG ? .18 + .32*k : .22 + .44*k)) - 6, y: cy0, w: 12, h: 7};
      if (BIG){ const dx = [0, 7, -7, 11, -11].find(o => isFree(b.x + o, b.y, b.w, b.h)); if (dx == null) continue; b.x += dx; }      // (a great mining town's three, clear of the main street)
      else { if (!isFree(b.x, b.y, b.w, b.h) && !isFree(b.x + 4, b.y, b.w, b.h)) continue; if (!isFree(b.x, b.y, b.w, b.h)) b.x += 4; }
      fill(b, FK.sand, true); mark(b.x, b.y, b.w, b.h, 1); for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) street[at(x, y)] = 2;
      openRoom('mine', b.x, b.y, b.w, b.h);
      const heads = []; for (let x = b.x + 2; x < b.x + b.w - 2; x += 6){ const m = nearPut('f_minehead', x, b.y, 0, null, 1); if (m) heads.push([Math.floor(m.x), Math.floor(m.y)]); }
      /* the yard's industry (iq-m5-145, Cinderhold's proposal of iq-m5-085, laid by the World Builder): the slag tipped at
         the yard's far end; a line of rails across the yard below the heads and a spur up to each, the ore tubs standing on
         it, nothing else set down on the track; a hand winch with its chain beside each head, turned to the shaft. On the
         yard's own ground (it is no street: the way out is carved below), never across the way out. Its own hashes, so
         no other draw of the town's stream moves */
      const trow = b.y + 3, tip = obj('slagheap', b.x + b.w - 3, trow - 1, hashSeed('slag', P.id, k) % 4), tEnd = tip ? b.x + b.w - 4 : b.x + b.w - 2, track = new Set();
      for (let x = b.x + 1; x <= tEnd; x++){ const i = at(x, trow); if (i >= 0 && tiles[i] === T.FLOOR && !used[i]){ decal('d_rails_u', x, trow); track.add(i); } }
      for (const [hx, hy] of heads){ for (let y = hy + 1; y < trow; y++){ const i = at(hx, y); if (i >= 0 && tiles[i] === T.FLOOR && !used[i]){ decal('d_rails_v', hx, y); track.add(i); } }
        const side = hashSeed('winch', P.id, hx) % 2 ? 1 : -1; nearPut('chainwinch', hx + side, hy + 1, hashSeed('winch', hx, hy) % 4, {face: [hx + .5, hy + .5], test: (x, y, w, h) => track.has(at(x, y)) ? 'track' : null}, 1); }
      const offTrack = {test: (x, y, w, h) => track.has(at(x, y)) ? 'track' : null};
      for (let q = 0; q < 4; q++){ const cx = b.x + 1 + r.int(0, b.w - 3); r.int(0, Math.max(0, b.h - 4)); put('f_orecart', Math.min(cx, tEnd), trow); put(r.pick(['f_rubble', 'f_woodpile', 'icrate', 'f_barrels']), b.x + r.int(0, b.w - 1), b.y + r.int(1, b.h - 1), offTrack); }      // (the tubs' row drawn as before, so the town's stream is the same; they stand on the track)
      for (const i of track) used[i] = 1;      // (nothing else set down on the rails; they are walked over)
      obj('cargo', b.x + b.w - 2, b.y + b.h - 2, 3); put('brazier', b.x + 1, b.y + b.h - 1); put('brazier', b.x + b.w - 2, b.y + b.h - 1);
      carve(b.x + Math.floor(b.w/2) - 1, b.y + b.h, SW_, 3, 2, null, true); }
    // the noble houses: big plots, set back behind a court, walled gardens behind
    const MANY_ = BIG ? BIG.many : MANY[kind] || {};
    yield 'places';
    const manors = []; for (let k = 0; k < (MANY_.manor || (has('manor') ? 1 : 0)); k++){ yield 'manor';
      const R = reserve(14, 16, (x, y) => (kind === 'capital' ? -Math.hypot(U(x) - .8, Vv(y) - .22)*40 : -dsq(x, y)*.2) - manors.reduce((a, q) => a + Math.max(0, 14 - Math.hypot(q.x - x, q.y - y))*.4, 0), 6);
      if (!R) break; manors.push(R); const F = frame(R);
      const court = F.rect(1, 0, F.Lu - 2, 4); fill(F.rect(0, 0, F.Lu, F.Lv), ground, true); mark(R.x, R.y, R.w, R.h, 3);      // (its forecourt four deep, as wide as a lane: iq-m5-053)
      for (let y = court.y; y < court.y + court.h; y++) for (let x = court.x; x < court.x + court.w; x++){ open(x, y, FK.sand, true); street[at(x, y)] = 1; }
      const hR = F.rect(1, 4, F.Lu - 2, 8), B = building(hR.x, hR.y, hR.w, hR.h, 'manor', {doors: 1}); if (B) mark(hR.x, hR.y, hR.w, hR.h, 2);
      const gR = F.rect(0, 12, F.Lu, F.Lv - 12), wR = F.rect(0, 0, F.Lu, F.Lv);
      // a low wall round it all, a gap at the court; topiary, a fountain or a statue, flower beds, fruit trees and a dovecote in the garden
      const gaps = []; for (let u = 3; u < F.Lu - 3; u++) gaps.push(F.cell(u, 0));
      hedgeRing(wR, 'wall_lo', gaps); const [p1x, p1y] = F.cell(2, 0), [p2x, p2y] = F.cell(F.Lu - 3, 0); obj('wall_post', p1x, p1y); obj('wall_post', p2x, p2y);
      for (const u of [3, F.Lu - 4]){ const [tx, ty] = F.cell(u, 1); obj('topiary', tx, ty, u); }
      const [fx, fy] = F.cell(Math.floor(F.Lu/2) - 1, 12 + Math.floor((F.Lv - 12)/2) - 1); (hashSeed('mf', R.x, R.y) % 2 ? obj('fountain_small', fx, fy, 0) : null) || obj('statue_small', fx + 1, fy, 2);
      for (let v = 13; v < F.Lv - 1; v++) for (let u = 1; u < F.Lu - 1; u++){ const [x, y] = F.cell(u, v), k = hashSeed('mg', x, y) % 12; if (used[at(x, y)]) continue;
        if (u === 1 || u === F.Lu - 2) { if (k < 4) obj('fruittree', x, y, k); else if (k < 6) tree(x, y, 'garden', k); } else if (k < 3) obj('flowerbed', x, y, k); else if (k < 4) obj('topiary', x, y, k); else if (k < 6) decal('g_gravel', x, y, k); }
      { const [dx, dy] = F.cell(F.Lu - 3, F.Lv - 3); obj('dovecote', dx, dy, k, {birds: 2}); } }
    // the docks: the quay along the harbour, piers, cranes, cargo, boats, a ship
    let quay = null;
    yield 'manors';
    if (kind === 'port'){ const qx0 = shore - QW;
      // (iq-m5-195: a stone quay with a straight front at the shore, its face built in coursed stone down into the water,
      // view/ground.js townFace; the piers timber on their piles)
      for (let y = 0; y < H; y++) for (let x = qx0; x < shore + 2; x++){ const i = at(x, y); if (y < oy0 || y > oy1) continue; if (x >= shore){ if (tiles[i] !== T.WATER){ water(x, y); street[i] = 0; } continue; } open(x, y, lane, true); street[i] = 2; ZN[i] = 1; }
      quay = {x: qx0, y: cy0, w: QW, h: y1 - cy0}; openRoom('docks', qx0, cy0, QW, y1 - cy0, 'The quays');
      let longest = null; const piers = [];
      for (let y = cy0 + (BIG ? BIG.piers0 : 3); y < y1 - (BIG ? 9 : 2); y += r.int(8, 12)){ const len = r.int(7, 13); for (let x = shore; x < shore + len; x++) for (let t = 0; t < 2; t++) open(x, y + t, FK.plank, true);
        put('f_bollard', shore + len - 1, y); if (!longest || len > longest.len) longest = {y, len}; piers.push({y, len});
        for (let k = 0; k < 2; k++){ r.int(1, len - 1); }      /* (kept so that all after it is laid as it was) */
        nearPut('creels', shore - 1, y + 3, (y >> 1) % 3, null, 1); }
      if (P.id === 'hawsermouth'){ // the harbour's own things: the rope being laid down the quay, the tide clock everyone sets dinner by, the signal mast, the capstan and the hawsers' coils, a table for the candle sale, luggers lying off
        const S = {why: 'structure'}, my = Math.floor((cy0 + y1)/2), lay = nearPut('px_ropelayer', qx0 + 1, my - 26, faced(0, 1), S, 6), mast = nearPut('px_signalmast', qx0 + 1, my - 16, 0, S, 5); nearPut('px_tideclock', qx0 + 1, my - 6, 0, S, 5); nearPut('px_harbourcap', qx0 + 1, my + 16, 0, S, 6); nearPut('px_candlesale', qx0 + 1, my + 26, 0, S, 5);
        for (const [d, v] of [[-21, 0], [12, 1], [22, 0], [34, 1]]) nearPut('px_hawsercoil', qx0 + 1, my + d, v, S, 5);
        downs = {k: 'quay', by: [qx0 + 2, my - 22], face: lay ? [lay.x + 1, lay.y + 2] : [qx0 + 2, my], walk: [[qx0 - .6, my - 24], [qx0 - .6, my - 19], [qx0 - .6, my - 13], [qx0 - .6, my - 4], [qx0 - .6, my + 19], [qx0 - .6, my + 28]],
          folk: [[['tf_docker'], 'ropewalker'], [['tf_man_d'], 'pilot'], [['tf_woman_a'], 'ropewalker']], acts: [['haul', 'wipe', 'haul'], ['look', 'point', 'look'], ['wipe', 'tap', 'look']]}; }
      for (let y = cy0 + (BIG ? BIG.piers0 : 4), n = 0; y < y1 - 4; y += r.int(11, 15), n++) obj('crane', shore - 2, y, n);
      for (let y = cy0; y < y1; y += 2) if (r() < .32){ const cx2 = qx0 + 1 + r.int(0, 1), cv = r.int(0, 3), ck = hashSeed('cg', P.id, y) % 5; ck === 1 ? obj('barrelstack', cx2, y, cv % 2) || obj('cargo', cx2, y, cv) : ck === 2 ? obj('cratestack', cx2, y, cv % 2) || obj('cargo', cx2, y, cv) : obj('cargo', cx2, y, cv); }
      for (let y = cy0 + 6; y < y1 - 2; y += 12) obj('lamppost', qx0, y, 1);
      for (let y = cy0 + 1; y < y1; y += 5) put('f_bollard', shore - 1, y);
      if (has('fishmarket')){ const fy = Math.floor((cy0 + y1)/2) + 3; for (let k = 0; k < 4; k++) nearPut('f_stall_b', qx0 + 2, fy + k*2, 0, null, 1);
        const nm2 = nameFor('fishmarket'); rooms[nm2.id] = {id: nm2.id, name: 'Fish market', x: qx0, y: fy, w: 5, h: 8, service: 'fishmarket'}; bld.push({svc: 'fishmarket', id: nm2.id, name: 'Fish market', x: qx0, y: fy, w: 5, h: 8, ix: qx0, iy: fy, iw: 5, ih: 8, open: true}); }
      if (BIG) harbour(qx0); }
    /* a great port's harbour (METRO port): the shipyard at the north end of the quays (a slipway down into the water with
       scaffolding along it, timber stacked, a crane, a ship fitting out beyond it) and the mole at the south end, out
       into the sea, with the lighthouse at its head */
    function harbour(qx0){
      const sy0 = cy0 + 2, sw = 4, sl = 10;
      for (let y = sy0; y < sy0 + sw; y++) for (let x = shore - 1; x < shore + sl; x++){ open(x, y, FK.plank, true); street[at(x, y)] = Math.max(street[at(x, y)], 1); }
      for (let x = shore + 1; x < shore + sl - 1; x += 3) for (const y of [sy0, sy0 + sw - 1]) obj('scaffold', x, y, (x + y) & 1);
      for (let k = 0; k < 3; k++) obj('woodstack', qx0 + 1 + k, sy0 + sw + 1, 4) || put('f_woodpile', qx0 + 1 + k, sy0 + sw + 1);
      obj('cratestack', qx0 + 4, sy0 + sw + 3, 1);
      openRoom('shipyard', shore - 1, sy0, sl + 1, sw, 'The shipyard'); plan.shipyard = true; plan.landmarks.push('shipyard');
      // the mole: a stone breakwater out from the south end of the quays, bollards along it, the lighthouse at its head
      const my = y1 - 5, ml = 16;
      for (let x = shore - 1; x < shore + ml; x++) for (let y = my; y < my + SW_; y++){ open(x, y, FK.stone, true); street[at(x, y)] = Math.max(street[at(x, y)], 2); }
      for (let y = my - 1; y < my + 3; y++) for (let x = shore + ml; x < shore + ml + 4; x++){ open(x, y, FK.stone, true); street[at(x, y)] = Math.max(street[at(x, y)], 1); }
      for (let x = shore + 2; x < shore + ml; x += 4) put('f_bollard', x, my);      // (on the mole's edge, over the water, iq-m5-195)
      if (obj('lighthouse', shore + ml, my - 1, 0)){ plan.lighthouse = true; plan.landmarks.push('lighthouse'); }
      moorTo(shore + 6, my + SW_ + 1, my + SW_); moorTo(shore + 11, my - 2, my); }
    // Greywater's river: boats on the Grey, reeds and a landing stage
    if (kind === 'town'){ for (let k = 0; k < 5; k++){ const x = r.int(2, W - 3), y = H - 9 + r.int(0, 3); if (Math.abs(x - sx) > 4 && tiles[at(x, y)] === T.WATER) moorBoat(x, y, k, true); }
      for (let x = 0; x < W; x += 2){ const yy = H - 11 + Math.round(Math.sin(x*.13)*1.3); if (tiles[at(x, yy)] === T.FLOOR && r() < .4) put(r.pick(['f_reeds', 'f_weeds', 'f_reeds']), x, yy); }
      // willows leaning over the Grey, off the road (iq-m5-029)
      for (let x = 1; x < W - 3; x++){ if (hashSeed('wl', P.id, x) % 7) continue; const yy = H - 13 + Math.round(Math.sin(x*.13)*1.3); let ok = true;
        for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++){ const i = at(x + dx, yy + dy); if (i < 0 || street[i] || tiles[i] !== T.FLOOR || Math.abs(x + dx - sx - MW/2) < MW + 2) ok = false; }
        if (ok) obj('willow', x, yy, x % 2); } }

    yield 'docks';
    // ---------------- the gathering places (iq-m5-115, the user, 3 Nov: "for taverns or places where people gather, the
    // space should be significantly bigger"): the inns, taverns, guild halls and the longhouse, a third bigger each way
    // again (SVC), are too deep for the blocks the side streets leave, so the World Builder keeps their plots on the
    // streets already laid (the main streets and squares) before the side streets cut the blocks, as it does the
    // temple's and the manors': near the heart of the place, a door on the street, the town laid out round them
    // (GATHER). The queue below places only those still wanted; the signature buildings beside them as before
    const pre = {}, unmark = R => mark(R.x, R.y, R.w, R.h, 0); if (!village) for (const s of GATHER.pre){ if (!has(s) || NEED[s]) continue; const f0 = northFit(SVC[s][0], s), d0 = northFit(SVC[s][1], s), got = [];
      for (let k = 0; k < (MANY_[s] || 1); k++){ yield 'gather';
        // (never a one-cell slot beside a building or a plot already kept: the rule against slots, as slotty below)
        const slot0 = R => { const z = (x, y) => { const i = at(x, y); return i < 0 ? 9 : ZN[i]; }, gap = q => q === 0 || q === 3, bld0 = q => q === 2 || q === 4;
          for (let x = R.x; x < R.x + R.w; x++) if (gap(z(x, R.y - 1)) && bld0(z(x, R.y - 2)) || gap(z(x, R.y + R.h)) && bld0(z(x, R.y + R.h + 1))) return true;
          for (let y = R.y; y < R.y + R.h; y++) if (gap(z(R.x - 1, y)) && bld0(z(R.x - 2, y)) || gap(z(R.x + R.w, y)) && bld0(z(R.x + R.w + 1, y))) return true; return false; };
        const scW = (w, h) => (x, y) => slot0({x: Math.round(x - w/2), y: Math.round(y - h/2), w, h}) ? -1e6 : -Math.abs(dsq(x, y) - GATHER.ring[s]*(BIG ? 1.6 : 1)) - got.reduce((a, q) => a + Math.max(0, GATHER.apart - Math.hypot(q[0] - x, q[1] - y))*.8, 0), sc = scW(f0, d0);
        const A = reserve(f0, d0, sc, 6), Bv = reserve(d0, f0, scW(d0, f0), 6); let R = A; if (A && Bv){ const sa = sc(A.x + A.w/2, A.y + A.h/2), sb = scW(d0, f0)(Bv.x + Bv.w/2, Bv.y + Bv.h/2); R = sa >= sb ? A : Bv; unmark(R === A ? Bv : A); } else R = A || Bv;
        if (!R || slot0(R)){ if (R) unmark(R); break; } const grand = BIG && s === 'guild' && !bld.some(b => b.svc === 'guild') && kind !== 'port' ? 'guildhall' : null;      // (a great city's first guild hall drawn grand; a mining town's the mining guilds' great hall, as place() below)
        const B = building(R.x, R.y, R.w, R.h, s, grand ? {grand} : {}); if (!B){ unmark(R); break; } mark(R.x, R.y, R.w, R.h, 2); B.gather = true;
        if (B.grand === 'guildhall' && kind === 'mining'){ B.name = 'The Miners\' Guildhall'; if (rooms[B.id]) rooms[B.id].name = B.name; plan.landmarks.push('guildhall'); } got.push([R.x + R.w/2, R.y + R.h/2]); pre[s] = (pre[s] || 0) + 1; } }
    // ---------------- side streets and lanes: the free ground cut until no block is too big
    const maxB = kind === 'capital' ? 19 : village ? 26 : stilt ? 19 : 17;
    const comps = () => { const seen = new Uint8Array(W*H), out = [];
      for (let i = 0; i < W*H; i++){ if (seen[i] || ZN[i] !== 0) continue; const q = [i]; seen[i] = 1; let bx0 = 1e9, by0 = 1e9, bx1 = -1, by1 = -1, n = 0;
        for (let k = 0; k < q.length; k++){ const j = q[k], x = j % W, y = (j / W) | 0; n++; if (x < bx0) bx0 = x; if (y < by0) by0 = y; if (x > bx1) bx1 = x; if (y > by1) by1 = y;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const o = at(x + dx, y + dy); if (o >= 0 && !seen[o] && ZN[o] === 0){ seen[o] = 1; q.push(o); } } }
        out.push({x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1, n, cells: q}); }
      return out; };
    for (let pass = 0; pass < 12; pass++){ yield 'streets'; let cut = 0;
      for (const c of comps()){ if (c.w <= maxB && c.h <= maxB) continue; const vert = c.w > c.h || (c.w === c.h && r() < .5), L = vert ? c.w : c.h;
        if (L < 2*8 + 1) continue; const side = L > 34 || r() < (village ? .2 : .55), wd = side ? SW_ : LW_, rank = side ? 2 : 1;
        const cs = new Set(c.cells), band = (x, y, dx, dy) => { let any = false; for (let k = 0; k < wd; k++) if (cs.has(at(x + k*dx, y + k*dy))) any = true; return any; };
        // where across the block: about the middle, moved a little if the street would run narrowed beside something kept
        const narrow = a0 => { let n = 0; for (let t = 0; t < (vert ? c.h : c.w); t++){ const x = vert ? c.x + a0 : c.x + t, y = vert ? c.y + t : c.y + a0; if (!band(x, y, vert ? 1 : 0, vert ? 0 : 1)) continue;
          for (let k = 0; k < wd; k++){ const i = at(x + (vert ? k : 0), y + (vert ? 0 : k)); if (i < 0 || ZN[i] !== 0){ n++; break; } } } return n; };
        let at0 = Math.round(L*r.range(.38, .62)); if (narrow(at0)){ let best = at0, bn = narrow(at0);
          for (let dd = 1; dd <= Math.round(L*.12) && bn; dd++) for (const a0 of [at0 - dd, at0 + dd]){ const n = narrow(a0); if (n < bn){ bn = n; best = a0; } } at0 = best; }
        // (the street keeps its whole width wherever it runs: free ground beside the block in its band is taken too, never a narrowed stretch)
        if (vert){ const x = c.x + at0; for (let y = c.y; y < c.y + c.h; y++) if (band(x, y, 1, 0)) for (let k = 0; k < wd; k++){ const i = at(x + k, y); if (i >= 0 && ZN[i] === 0){ open(x + k, y, rank === 1 && !stilt && !NT ? (village ? FK.sand : FK.cobble) : lane, true); ZN[i] = 1; street[i] = rank; } } }
        else { const y = c.y + at0; for (let x = c.x; x < c.x + c.w; x++) if (band(x, y, 0, 1)) for (let k = 0; k < wd; k++){ const i = at(x, y + k); if (i >= 0 && ZN[i] === 0){ open(x, y + k, rank === 1 && !stilt && !NT ? (village ? FK.sand : FK.cobble) : lane, true); ZN[i] = 1; street[i] = rank; } } }
        cut++; }
      if (!cut) break; }
    yield* widenStreets(); yield 'widen';      // (in steps, each its own step, so a city laid out behind the realm map never stalls a frame long, main.js townWarm)
    // a village: a green where the road and the lane cross, the well and an old oak on it
    let green = null;
    if (village){ const gx = Math.min(x1 - 10, sx + MW + 1), gy = Math.max(cy0 + 2, wy - 8);
      /* (a northern village where the lanes leave no room there: its green a few cells along, else its services were laid over the square, The Lightswatch, iq-m5-343; the south's villages laid as they were) */
      let g = {x: gx, y: gy, w: 9, h: 7}; if (NT && !isFree(g.x, g.y, 9, 7)) for (let R = 1; R <= 12 && g.x === gx && g.y === gy; R++) for (let dy = -R; dy <= R && g.x === gx && g.y === gy; dy++) for (const dx of [-R, R]){ if (isFree(gx + dx, gy + dy, 9, 7)){ g = {x: gx + dx, y: gy + dy, w: 9, h: 7}; break; } }
      if (isFree(g.x, g.y, g.w, g.h) && NT){ green = g; fill(g, groundOf(NT.sq, FK), true); mark(g.x, g.y, g.w, g.h, 1); for (let y = g.y; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) street[at(x, y)] = 2;
        northGreen(g); market = g; }      /* (a northern village's green its own: northGreen below) */
      else if (isFree(g.x, g.y, g.w, g.h)){ green = g; fill(g, FK.grass, true); mark(g.x, g.y, g.w, g.h, 1); for (let y = g.y; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) street[at(x, y)] = 2;
        obj('well', g.x + 3, g.y + 3, 1); tree(g.x + 6, g.y + 1, 'green', 0, true) || put('f_tree', g.x + 6, g.y + 2); PL.within({centre: [g.x + 3.5, g.y + 3.5], tag: 'green'}, () => obj('bench', g.x + 5, g.y + 3, 0) || obj('bench', g.x + 5, g.y + 2, 0)); obj('trough', g.x + 1, g.y + 5, 1); market = g; } }

    // ---------------- the services on the street fronts, then the houses; each with its yard behind
    /* a great city's quarters (METRO), each building its own way: Highmoor's old town inside its wall, the craftsmen west
       of it, the merchants east, the noble houses north-east, the poor quarter over the river to the south-west;
       Saltmere's sailors' lanes and its merchants' houses by the quays and its merchants' hill; Cinderhold's miners'
       rows under the mine heads, the foundry quarter between them */
    const quarterAt = (x, y) => { const u = U(x), v = Vv(y);
      if (kind === 'capital'){ if (IR && x >= IR.x && x < IR.x + IR.w && y >= IR.y && y < IR.y + IR.h) return 'old';
        if (RV && y > riverAt(x)) return u < .44 ? 'poor' : 'mid'; if (u > .62 && v < .38) return 'noble'; if (u > .6) return 'merchant'; if (u < .4 && v > .4) return 'craft'; return 'mid'; }
      if (kind === 'port'){ if (u > .74) return v > .4 ? 'sailor' : 'merchant'; if (v < .32 && u < .45) return 'noble'; if (v > .62 && u < .4) return 'poor'; return 'mid'; }
      if (kind === 'mining'){ if (v < .3) return Math.abs(u - .5) < .17 ? 'craft' : 'miner'; if (v > .66 && u < .4) return 'poor'; return 'mid'; }
      return 'mid'; };
    const zoneAt = (x, y) => { if (village) return 'village'; if (stilt) return 'stilt'; if (kind === 'hold') return 'hold'; if (BIG) return quarterAt(x, y); const u = U(x), v = Vv(y);
      if ((kind === 'capital' || kind === 'port' || kind === 'mining') && v > .6 && u < .4) return 'poor';
      if (kind === 'capital' && v < .45 && u > .6 || kind === 'port' && v < .32 && u < .4) return 'noble'; return 'mid'; };
    const runs = (bx0 = x0, by0 = cy0, bx1 = x1, by1 = y1) => { const out = [];      // (bounds: the town inside its walls; a great city's suburbs run along the roads outside)
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]){
        if (dx === 0) for (let y = by0; y < by1; y++){ let cur = null; for (let x = bx0; x <= bx1; x++){ const i = at(x, y), j = at(x, y + dy), ok = x < bx1 && ZN[i] === 0 && j >= 0 && ZN[j] === 1;
          if (ok){ if (!cur) cur = {dx, dy, x, y, len: 0, rank: 0}; cur.len++; cur.rank = Math.max(cur.rank, street[j]); } else if (cur){ out.push(cur); cur = null; } } }
        else for (let x = bx0; x < bx1; x++){ let cur = null; for (let y = by0; y <= by1; y++){ const i = at(x, y), j = at(x + dx, y), ok = y < by1 && ZN[i] === 0 && j >= 0 && ZN[j] === 1;
          if (ok){ if (!cur) cur = {dx, dy, x, y, len: 0, rank: 0}; cur.len++; cur.rank = Math.max(cur.rank, street[j]); } else if (cur){ out.push(cur); cur = null; } } } }
      return out; };
    // the rectangle of a plot p cells along run R, f wide, d deep (in from the street)
    const plotRect = (R, p, f, d) => R.dx === 0 ? {x: R.x + p, y: R.dy < 0 ? R.y : R.y - d + 1, w: f, h: d} : {x: R.dx < 0 ? R.x : R.x - d + 1, y: R.y + p, w: d, h: f};
    const behind = (R, p, f, d, yd) => { const b = plotRect(R, p, f, d + yd), h0 = plotRect(R, p, f, d);
      return R.dx === 0 ? (R.dy < 0 ? {x: b.x, y: h0.y + d, w: f, h: yd} : {x: b.x, y: b.y, w: f, h: yd}) : (R.dx < 0 ? {x: h0.x + d, y: b.y, w: yd, h: f} : {x: b.x, y: b.y, w: yd, h: f}); };
    const gates = walled ? [[sx + MW/2, oy1], [ox0, wy + MW/2], [ox1, ey + MW/2], [nx + MW/2, oy0]] : [[sx + MW/2, y1], [x0, wy], [x1, ey]];
    const near = {hill: dig ? [dig.x + 3, dig.y + 8] : SQC, garden: feast ? [feast.x + 3, feast.y + 5] : SQC, breach: breach ? [breach.x + 3, breach.y + 4] : SQC, garth: garth ? [garth.x + 8, garth.y + 13] : SQC, moot: moot ? [moot.ring[0], moot.ring[1] + 7] : SQC, fold: fold ? [fold.oven[0] + 2, fold.oven[1] + 8] : SQC, downs: downs ? downs.by : SQC, root: spanMkt ? [spanMkt.c[0], spanMkt.y0 - 4] : SQC, square: SQC, gate: null, castle: keepB ? [keepB.x + keepB.w/2, keepB.y + keepB.h/2] : [W/2, cy0], temple: templeR ? [templeR.x + templeR.w/2, templeR.y + templeR.h/2] : SQC,
      mines: [W/2, cy0], poor: [x0 + (x1 - x0)*.2, cy0 + (y1 - cy0)*.85], noble: [x0 + (x1 - x0)*.8, cy0 + (y1 - cy0)*.2], water: kind === 'port' ? [shore - 6, (cy0 + y1)/2] : kind === 'town' ? [W/2, y1] : SQC,
      guildrow: [(sqx + sqw + x1)/2, ey], trade: kind === 'port' ? [shore - 6, (cy0 + y1)/2] : null};
    // a great city's quarters as places to be near (METRO): the merchants', the craftsmen's, the old town, the foundries
    if (BIG){ Object.assign(near, {merchant: kind === 'port' ? [x0 + (x1 - x0)*.85, cy0 + (y1 - cy0)*.3] : [x0 + (x1 - x0)*.8, cy0 + (y1 - cy0)*.52], craft: [x0 + (x1 - x0)*.18, cy0 + (y1 - cy0)*.55], old: SQC,
      foundry: [x0 + (x1 - x0)*.5, cy0 + (y1 - cy0)*.18], harbour: [shore - 8, (cy0 + y1)/2]}); }
    // which quarter each trade keeps to in a great city (its want.near and how much it cares)
    const QNEAR = !BIG ? {barhouse: ['wet', 1.5], tolltower: ['root', 1.5], mustertower: ['breach', 1.5], herdhall: ['hill', 1.5], longgallery: ['garden', 1.5], smallhall: ['garth', 4], marshalhall: ['moot', 4], shoehouse: ['fold', 4], weighhouse: ['downs', 3], scourhouse: ['downs', 4], tallyhouse: ['downs', 4], clipbarn: ['downs', 4], bellshop: ['downs', 4], savedhouse: ['wet', 2], cocklehouse: ['wet', 2], guidehouse: ['wet', 2], sawhall: ['wet', 2], boomhouse: ['wet', 2], wheelhouse: ['wet', 2], upstairs: ['wet', 2], tarhouse: ['wet', 2]} : kind === 'capital' ? {smithy: ['craft', .5], armoury: ['craft', .5], arms: ['craft', .3], stables: ['gate', .6], guild: ['merchant', .7], bank: ['merchant', .7], jeweller: ['merchant', .6], tailor: ['merchant', .5], tradepost: ['merchant', .5], bakery: ['old', .3], apothecary: ['old', .3], library: ['temple', .4]}
      : kind === 'port' ? {smackhouse: ['harbour', 1.2], customhouse: ['harbour', 1], fishhall: ['harbour', 1.2], store: ['harbour', .7], tavern: ['harbour', .3], guild: ['merchant', .5], bank: ['merchant', .6], jeweller: ['noble', .4], tradepost: ['harbour', .5], shipwrights: ['wet', 2.5], ropehall: ['harbour', 1.2], longroom: ['harbour', 1.2]}
      : {forge: ['foundry', .8], smithy: ['foundry', .4], armoury: ['foundry', .3], guild: ['square', .4], pithead: ['foundry', .9], anvilhall: ['foundry', .7], furnacehouse: ['foundry', .7], cuttershall: ['craft', .5], fitter: ['craft', .4]};
    const distTo = (key, x, y) => { if (key === 'gate' || key === 'trade' && !near.trade) return Math.min(...gates.map(([gx, gy]) => Math.hypot(gx - x, gy - y))); const q = near[key] || SQC; return Math.hypot(q[0] - x, q[1] - y); };
    const yards = [], plots = [];
    // a yard: grass behind a house, fenced, with what a household keeps there
    const yardOf = (R, p, f, d, yd, zone, B) => { if (yd <= 0) return; let Y = behind(R, p, f, d, yd);
      // as deep as the ground allows
      let ok = yd; for (let k = 1; k <= yd; k++){ const t = behind(R, p, f, d, k); if (!isFree(t.x, t.y, t.w, t.h)){ ok = k - 1; break; } } if (ok <= 0) return; Y = behind(R, p, f, d, ok);
      mark(Y.x, Y.y, Y.w, Y.h, 3); if (stilt){ fenYard(Y, B); return; } fill(Y, ground, true);
      yards.push({...Y, R, zone, B, depth: ok, f}); yardsAll.push({x: Y.x, y: Y.y, w: Y.w, h: Y.h, b: B}); };
    /* a fen household's yard (iq-m5-143, the user: Reedmarsh "poorly and unrealistically built": every yard was planks,
       so the town stood on one floor of boards): the water behind the house left open, the household's punt tied up in
       it, an eel trap or a creel sunk at the stilts, reeds where the boards are far enough off; by hashes only */
    const fenYard = (Y, B) => { const h = hashSeed('fy', P.id, Y.x, Y.y), cells = [];
      if (h % 3 === 1){ fill(Y, FK.plank, true); for (let y = Y.y; y < Y.y + Y.h; y++) for (let x = Y.x; x < Y.x + Y.w; x++) if (PL.put(h % 2 ? 'netrack' : 'creels', x, y, faced(0, (h >> 2) & 1))) return; return; }      // (a third keep a work deck of boards out back: nets drying, creels stacked)
      for (let y = Y.y; y < Y.y + Y.h; y++) for (let x = Y.x; x < Y.x + Y.w; x++) cells.push([x, y]);
      if (h % 3 === 0) for (const [x, y] of cells){ if (allWet('punt', x, y, faced(h % 4, (h >> 3) & 1)) && PL.put('punt', x, y, faced(h % 4, (h >> 3) & 1), {water: true})) break; }
      if (h % 4 < 2) for (const [x, y] of cells.slice().reverse()){ if (PL.put(h % 2 ? 'eeltrap' : 'creels', x, y, h % 3, {water: true})) break; }
      for (const [x, y] of cells) if (P.style === 'meres' ? h % 5 < 2 && x - Y.x + y - Y.y < 3 + h % 3 : hashSeed('fr', x, y) % 3 === 0){ if (P.style !== 'meres') PL.put('f_reeds', x, y, 0, {water: true}); else if (allWet('px_reedbed', x, y, faced(0, h >> 4 & 1))) PL.put('px_reedbed', x, y, faced(0, h >> 4 & 1), {water: true}); } };      /* (a mere's reeds stand in one bed in a corner, not a tuft here and there) */
    // the square's near sides (south and east, between it and the eye) are kept low, so the square is seen
    // (and so is the ground between the square and the eye: band())
    const front = (R, Rt) => R.rank === 4 && (R.dy < 0 || R.dx < 0) || band(Rt);
    /* would a building on Rt leave a one-cell slot between it and another building (the user, 30 Oct: no cramped
       alleys)? Houses either share a wall or stand two cells or more apart, so the gap reads as a passage or a yard */
    const slotty = Rt => { const z = (x, y) => { const i = at(x, y); return i < 0 ? 9 : ZN[i]; }, gap = q => q === 0 || q === 3;
      for (let x = Rt.x; x < Rt.x + Rt.w; x++){ if (gap(z(x, Rt.y - 1)) && z(x, Rt.y - 2) === 2 || gap(z(x, Rt.y + Rt.h)) && z(x, Rt.y + Rt.h + 1) === 2) return true; }
      for (let y = Rt.y; y < Rt.y + Rt.h; y++){ if (gap(z(Rt.x - 1, y)) && z(Rt.x - 2, y) === 2 || gap(z(Rt.x + Rt.w, y)) && z(Rt.x + Rt.w + 1, y) === 2) return true; }
      return false; };
    const place = (R, p, f, d, svc, zone, yd) => { const Rt = plotRect(R, p, f, d); if (!isFree(Rt.x, Rt.y, Rt.w, Rt.h) || slotty(Rt)) return null;
      if (stilt) fill(Rt, FK.plank, true);
      const big = BIG ? {poor: !!QPOOR[zone] && svc === 'home', st: svc === 'home' ? QST[zone] || (zone === 'suburb' ? 1 + (hashSeed('sb', P.id, Rt.x, Rt.y) % 3 === 0 ? 1 : 0) : 0) : 0, quarter: zone,
        chim: kind === 'mining' && svc === 'forge' ? 3 : 0, grand: svc === 'guild' && !bld.some(b => b.svc === 'guild') && kind !== 'port' ? 'guildhall' : null} : null;      // (a mining town's smelters smoke from three chimneys; its first guild hall is the mining guilds' great hall)
      const B = building(Rt.x, Rt.y, Rt.w, Rt.h, svc, Object.assign({poor: zone === 'poor' && svc === 'home', rich: zone === 'noble', low: front(R, Rt)}, big || {})); if (!B) return null; mark(Rt.x, Rt.y, Rt.w, Rt.h, 2);
      if (B.grand === 'guildhall' && kind === 'mining'){ B.name = 'The Miners\' Guildhall'; if (rooms[B.id]) rooms[B.id].name = B.name; plan.landmarks.push('guildhall'); }
      if (stilt) for (const [x, y] of [[Rt.x - 1, Rt.y - 1], [Rt.x + Rt.w, Rt.y + Rt.h]]) {}
      plots.push({R, p, f, d, B}); yardOf(R, p, f, d, yd, zone, B); return B; };
    // what is still free of a run (the houses already placed may have taken some of it)
    const subRuns = R0 => { const out = []; let cur = null;
      for (let k = 0; k <= R0.len; k++){ const x = R0.dx === 0 ? R0.x + k : R0.x, y = R0.dx === 0 ? R0.y : R0.y + k, i = at(x, y), j = at(x + R0.dx, y + R0.dy), ok = k < R0.len && ZN[i] === 0 && j >= 0 && ZN[j] === 1;
        if (ok){ if (!cur) cur = {dx: R0.dx, dy: R0.dy, x, y, len: 0, rank: 0}; cur.len++; cur.rank = Math.max(cur.rank, street[j]); } else if (cur){ out.push(cur); cur = null; } }
      return out; };
    yield 'runs'; const runsS = runs(); yield 'runs';
    // the services first, each where it fits best
    // (Greywater keeps its merchant's shop on the square)
    const queue = []; for (const s of P.services){ if (s === 'market' ? P.id !== 'town' : NEED[s] || s === 'temple' && templeR || s === 'manor' && manors.length || s === 'board') continue; for (let k = pre[s] || 0; k < (MANY_[s] || 1); k++) queue.push(s); }      // (less the gathering places already standing)
    if (kind === 'port') for (let k = 0; k < (BIG ? BIG.stores : 5); k++) queue.push('store');
    if (village) queue.sort((a, b) => (a === 'inn' ? -1 : 0) - (b === 'inn' ? -1 : 0));
    else queue.sort((a, b) => (SVC[b] ? SVC[b][0]*SVC[b][1] : 0) - (SVC[a] ? SVC[a][0]*SVC[a][1] : 0));
    // the signatures' own buildings (iq-m5-042) after every service, each scored on its own stream, so the services stand
    // where they always stood
    // (the boat-builders and boathouses first, iq-m5-053: with the quays and streets twice as wide, the frontage near the
    // water was all taken by the time they came to choose)
    const sigR = rng(hashSeed('sigbld', P.id)), sig0 = sigBuildings(P), WETS = /^(shipwrights|boathouse|lifeboathouse|smackhouse|customhouse|bellhut|driftstore|sluicehouse|icehut|barhouse)$/; const FIRST = q => WETS.test(q) || q === 'smallhall' || q === 'marshalhall' || q === 'shoehouse' || q === 'scourhouse' || q === 'tallyhouse' || q === 'clipbarn' || q === 'bellshop' || q === 'weighhouse'; queue.unshift(...sig0.filter(FIRST)); queue.push(...sig0.filter(q => !FIRST(q)));      /* (the two halls that belong to a cloister and a field: beside them, before the inn takes the room) */
    let wetD = null;
    /* the water's edge nearest the square (a port's harbour, a river, the fen): where the boat-builders and boathouses
       stand (the second batch, iq-m5-047), so their boats go down to real water */
    { let bw = null, bd = 1e9; const c0 = kind === 'port' && near.harbour ? near.harbour : SQC; for (let i = 0; i < W*H; i++) if (tiles[i] === T.WATER){ const dd = Math.hypot(i % W - c0[0], ((i / W) | 0) - c0[1]); if (dd < bd){ bd = dd; bw = [i % W, (i / W) | 0]; } } near.wet = bw || near.water; }
    for (const s of queue){ yield 'service'; const rj = BUILDINGS[s] ? sigR : r;
      if (BUILDINGS[s]) for (const k of ['tavern', 'inn', 'library']){ const tb = bld.find(q => q.svc === k); if (tb) near[k] = [tb.x + tb.w/2, tb.y + tb.h/2]; }      /* the tale room behind the tavern, the parlour by the inn */ const sp = SVC[s] || [6, 6, {r: [1, 2, 3, 3, 3]}], vs = village && ((SHOP_FIT[P.id] || {})[s] || VILLAGE_SVC[s]), f = northFit(vs ? vs[0] : sp[0], s), d = northFit(vs ? vs[1] : sp[1], s), want = QNEAR[s] ? Object.assign({}, sp[2], {near: QNEAR[s][0], k: QNEAR[s][1]}) : sp[2];
      let best = null, dry = null; const wetS = /^(shipwrights|boathouse|lifeboathouse|smackhouse|customhouse|bellhut|driftstore|sluicehouse|icehut|barhouse)$/.test(s);
      /* how far each cell is from water (counted once, from every water cell out): the boat-builders and boathouses
         take a plot within 12 cells of it when there is one */
      if (wetS && !wetD){ wetD = new Uint16Array(W*H).fill(65535); const q = []; for (let i = 0; i < W*H; i++) if (tiles[i] === T.WATER || village && has('docks') && i % W >= W - 6){ wetD[i] = 0; q.push(i); }      /* (a fishing village's shore is dug after its plots) */
        for (let h = 0; h < q.length; h++){ const i = q[h], x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = at(x + dx, y + dy); if (j >= 0 && wetD[j] > wetD[i] + 1){ wetD[j] = wetD[i] + 1; q.push(j); } } } }
      rebuild();      // (the summed table of free ground: each plot tested at once, as isFree would; a great city tries thousands)
      const freeR = Rt => Rt.x >= 0 && Rt.y >= 0 && Rt.x + Rt.w <= W && Rt.y + Rt.h <= H && freeN(Rt.x, Rt.y, Rt.w, Rt.h) === Rt.w*Rt.h;
      /* (iq-m5-086, the audit: "villages cramped, shrines jammed on houses"): a village's shrine stands with a green two
         cells wide either side of it and a pace all round, and its own buildings (the harvest barn, the parlour, the church
         house...) with a pace all round (so with the rule against one-cell slots, two clear cells to the next house), kept
         clear of the houses that come after; where no plot has the room, as before */
      const unbuilt = G => { for (let y = G.y; y < G.y + G.h; y++) for (let x = G.x; x < G.x + G.w; x++){ const i = at(x, y); if (i >= 0 && (ZN[i] === 2 || ZN[i] === 4)) return false; } return true; };
      const roomy = !village ? 0 : s === 'shrine' || s === 'temple' ? 2 : BUILDINGS[s] ? 1 : 0, side = (R, Rt, k) => R.dx === 0 ? {x: Rt.x - k, y: Rt.y, w: Rt.w + 2*k, h: Rt.h} : {x: Rt.x, y: Rt.y - k, w: Rt.w, h: Rt.h + 2*k};
      for (const need of roomy ? [roomy, 0] : [0]){ if (best) break;
      for (const R0 of runsS) for (const R of subRuns(R0)){ if (R.len < f) continue; for (let p = 0; p + f <= R.len; p++){ const Rt = plotRect(R, p, f, d); if (!freeR(Rt) || slotty(Rt) || need && (need > 1 && !freeR(side(R, Rt, need)) || !unbuilt({x: Rt.x - 1, y: Rt.y - 1, w: Rt.w + 2, h: Rt.h + 2}))) continue;
          const cx = Rt.x + Rt.w/2, cy = Rt.y + Rt.h/2; let sc = (want.r[R.rank] || 0)*6 - (want.near ? distTo(want.near, cx, cy)*want.k : 0) + rj()*3;
          if (zoneAt(cx, cy) === 'poor' && s !== 'poorhouse' && s !== 'tavern') sc -= 8; if (village) sc -= dsq(cx, cy)*(want.out ? -.12 : .3);      // (iq-m5-189: a village's own country huts, out: towards its edge, leaving the core's plots to the works)
          if (front(R, Rt) && /^(guild|temple|bank|library|castle|arms|barracks|manor|inn|longhouse|spa|bathhouse|store)$/.test(s)) sc -= 40;
          if (s === 'barhouse' && near.wet && cx > near.wet[0]) sc -= 60;      /* (Sallowbar's bar is hung from the west bank, so its keeper's house stands there, view/liftbridge.js) */
          const wd = wetS ? wetD[at(Math.floor(cx), Math.floor(cy))] : 0; if (wd > 15){ if (!dry || wd < dry.wd || wd === dry.wd && sc > dry.sc) dry = {R, p, sc, wd}; continue; }      // a boathouse keeps within reach of water (else as near as it can; fifteen cells since the quays and streets widened, iq-m5-053)
          if (!best || sc > best.sc) best = {R, p, sc, need}; } } }
      if (!best) best = dry;
      if (best && s === 'tiltyard'){ lists(best.R, plotRect(best.R, best.p, f, d)); continue; }      // the King's tiltyard is open ground (round 6)
      if (best){ const B = place(best.R, best.p, f, d, s, zoneAt(best.R.x, best.R.y), s === 'stables' || s === 'spa' ? 4 : s === 'inn' || s === 'smithy' || s === 'bakery' ? 3 : 2);
        if (B && best.need){ const Rt = plotRect(best.R, best.p, f, d); for (const G of (best.need > 1 ? [side(best.R, Rt, best.need)] : []).concat([{x: Rt.x - 1, y: Rt.y - 1, w: Rt.w + 2, h: Rt.h + 2}])) for (let y = G.y; y < G.y + G.h; y++) for (let x = G.x; x < G.x + G.w; x++){ const i = at(x, y); if (i >= 0 && ZN[i] === 0) ZN[i] = 3; } B.roomy = true; } } }      // (its green kept, and a pace all round it: no house on it or against it)
    /* (a wandering main street can leave no frontage long enough for one of the town's big buildings: then the town is laid
       out again with its streets straight, as before iq-m5-403, never a service lost) */
    if (BENDS.on){ const has0 = new Set(bld.map(b => b.svc)); if (queue.some(s => s !== 'tiltyard' && !has0.has(s))){ bendMiss = true; return; } }
    /* the King's tiltyard in the open air (round 6, the user: "the King's Tiltyard open-air with stands"): sanded lists
       inside a painted paling, the tilt barrier down the middle along the street, the stands for the crowd along the far
       side facing it, the knights' pavilions at either end with their racks, banner poles either side of the gate on the
       street and the heralds' great board just inside it facing the way in. Open ground, seen whole like a market or the
       arena (the buildings rule shuts what has walls and a roof); the life engine and the Lists' happenings use it as the
       tiltyard (an open place with its gate as its door) */
    function lists(R, Rt){ const along = R.dx === 0, f = along ? Rt.w : Rt.h, dd = along ? Rt.h : Rt.w;
      // (u along the street, v in from it: to cells)
      const cell = (u, v) => along ? [Rt.x + u, R.dy < 0 ? Rt.y + v : Rt.y + Rt.h - 1 - v] : [R.dx < 0 ? Rt.x + v : Rt.x + Rt.w - 1 - v, Rt.y + u];
      fill(Rt, FK.sand, true); mark(Rt.x, Rt.y, Rt.w, Rt.h, 2);
      for (let y = Rt.y; y < Rt.y + Rt.h; y++) for (let x = Rt.x; x < Rt.x + Rt.w; x++){ const i = at(x, y); used[i] = 0; block[i] = 0; if (hashSeed('tl', x, y) % 9 === 0) decal('d_straw', x, y); }
      const mu = Math.floor(f/2) - 1, gate = [cell(mu, 0), cell(mu + 1, 0), cell(mu + 2, 0)], mid = Math.floor(dd/2) - 1;
      hedgeRing(Rt, 'paling', gate, 0);
      // the barrier down the middle, a lane for each rider either side
      for (let u = 4; u < f - 4; u++){ const [x, y] = cell(u, mid); obj('tiltrail', x, y, faced(u & 1, along ? 0 : 1)); }
      PL.within({centre: cell(Math.floor(f/2), mid), tag: 'tiltyard'}, () => {
        // the stands along the far side, a walking gap between them; the pavilions at the ends
        for (let u = 3; u + 3 <= f - 3; u += 4){ const a = cell(u, dd - 3), b = cell(u + 2, dd - 2); obj('stand', Math.min(a[0], b[0]), Math.min(a[1], b[1]), ((u >> 2) % 4) | (along ? 0 : 4)); }
        for (const u of [1, f - 3]){ const a = cell(u, mid - 1), b = cell(u + 1, mid); obj('tent', Math.min(a[0], b[0]), Math.min(a[1], b[1]), (u > 2 ? 2 : 1) + (along ? 4 : 0)); }
        for (const u of [1, f - 2]){ const [x, y] = cell(u, mid + 2); obj('weaponrack', x, y, 1) || put('f_rack', x, y); const [ax, ay] = cell(u, mid - 3); obj('armourstand', ax, ay, 1); } });
      // at the gate: the banner poles either side, the heralds' board facing the way in, a standard at each corner
      const [g0x, g0y] = cell(mu - 1, 1), [g1x, g1y] = cell(mu + 3, 1); obj('bannerpole', g0x, g0y, 0); obj('bannerpole', g1x, g1y, 1);
      { const a = cell(mu + 5, 1), b = cell(mu + 6, 1); obj('heraldboard', Math.min(a[0], b[0]), Math.min(a[1], b[1]), along ? 0 : 4, {face: 'lane'}) || put('f_table', a[0], a[1]); }
      for (const [u, v] of [[1, 1], [f - 2, 1]]){ const [x, y] = cell(u, v); put('f_standard', x, y); }
      const B = openRoom('tiltyard', Rt.x, Rt.y, Rt.w, Rt.h); B.ix = Rt.x + 1; B.iy = Rt.y + 1; B.iw = Rt.w - 2; B.ih = Rt.h - 2; B.lists = true;
      const [gx, gy] = gate[1]; B.doors = [[gx, gy, along ? 0 : R.dx, along ? R.dy : 0]];      // its gate, opening onto the street
      if (plan) plan.landmarks.push('tiltyard'); }
    // then houses along every street front, the busiest streets first
    const all = runs().sort((a, b) => b.rank - a.rank || b.len - a.len);
    for (const R0 of all){ yield 'houses'; for (const R of subRuns(R0)){
      let p = 0, end = -9; while (p < R.len){ if (p - end === 1) p++;      /* (never a one-cell slot after the last house: touching it, or two cells clear) */ if (p >= R.len) break; const cx = R.dx === 0 ? R.x + p : R.x, cy = R.dx === 0 ? R.y : R.y + p, z = zoneAt(cx, cy), Z = NT ? PLOT.north : PLOT[z] || PLOT.mid;
        let f = r.int(Z.f[0], Z.f[1]); if (R.len - p - f < Z.f[0] && R.len - p - f > 0) f = Math.min(R.len - p, Z.f[1] + 1);
        let B = null; for (let ff = Math.min(f, R.len - p); ff >= 4 && !B; ff--) for (let d = r.int(Z.d[0], Z.d[1]); d >= 4 && !B; d--) if (place(R, p, ff, d, 'home', z, r.int(Z.y[0], Z.y[1]))) { B = ff; }
        if (!B){ p++; continue; } p += B; end = p; if (r() < Z.gap) p += r.int(Z.gw[0], Z.gw[1]); } } }
    yield 'houses';
    if (BIG && walled && BIG.m >= 24) suburbs();
    /* a great city's suburbs: cottages with long gardens along the roads out beyond the gatehouses, the ground before
       the walls kept open; the roads themselves stay the country's */
    function suburbs(){ const band = 9, glacis = 5, cand = [], road = [];
      const nearRoad = (x, y) => y > oy1 + glacis && Math.abs(x + .5 - (sx + MW/2)) <= MW/2 + band || x < ox0 - glacis && Math.abs(y + .5 - (wy + MW/2)) <= MW/2 + band || x > ox1 + glacis && Math.abs(y + .5 - (ey + MW/2)) <= MW/2 + band;
      for (let i = 0; i < W*H; i++){ const x = i % W, y = (i / W) | 0; if (x < 3 || y < 3 || x > W - 4 || y > H - 4 || ZN[i] !== 9 || tiles[i] !== T.FLOOR || !nearRoad(x, y)) continue;
        if (street[i] >= 3){ ZN[i] = 1; road.push(i); } else if (!street[i] && !used[i]){ ZN[i] = 0; cand.push(i); } }
      for (const R0 of runs(0, 0, W, H).filter(q => q.rank >= 3 && !(q.x >= ox0 && q.x <= ox1 && q.y >= oy0 && q.y <= oy1)).sort((a, b) => b.len - a.len)) for (const R of subRuns(R0)){
        let p = 2; while (p < R.len - 2){ const Z = PLOT.suburb, f = r.int(Z.f[0], Z.f[1]); let B = null;
          for (let ff = Math.min(f, R.len - p); ff >= 5 && !B; ff--) for (let d = Z.d[1]; d >= 4 && !B; d--) if (place(R, p, ff, d, 'home', 'suburb', r.int(Z.y[0], Z.y[1]))){ B = ff; plan.suburbs++; }
          if (!B){ p++; continue; } p += B + (r() < Z.gap ? r.int(Z.gw[0], Z.gw[1]) : 0); } }
      for (const i of cand) if (ZN[i] === 0) ZN[i] = 9; for (const i of road) ZN[i] = 9; }

    /* Alderstand's water streets (the user, 29 Dec: "the walk / path ways are supposed to be on the water"): a street is open
       water down its middle with a boarded walk on posts, two cells wide, along the houses either side, and a board bridge
       across it every dozen cells; the ground by the market stays boards. Three of the four great streets are reaches of the
       mere itself, open with no bridge from the lake to the square, so the boats come in to where the people are; and only
       the walks that lead somewhere were ever built: from each door back to the square, the rest is water, so the town has
       no straight edge. After the houses, before anything is set out on the boards; a house left cut off gets its own walk
       of planks with the rest (below) */
    if (P.canals){ const st = Uint8Array.from(street), S = (x, y) => { const i = at(x, y); return i >= 0 && st[i] > 0; }, runOf = (x, y, dx, dy) => { let n = 1; for (const k of [-1, 1]) for (let a = 1; a < 22 && S(x + dx*a*k, y + dy*a*k); a++) n++; return n; };
      const near = (x, y) => x > market.x - 4 && x < market.x + market.w + 3 && y > market.y - 4 && y < market.y + market.h + 3, wet = i => { water(i % W, (i/W) | 0); street[i] = 0; };
      const reach = (x, y) => y < market.y && x > nx + 1 && x < nx + MW - 2 || x < market.x && y > wy + 1 && y < wy + MW - 2 || x >= market.x + market.w && y > ey + 1 && y < ey + MW - 2, causey = (x, y) => y >= market.y + market.h && x > sx + 1 && x < sx + MW - 2;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (!S(x, y) || near(x, y)) continue; if (reach(x, y)){ wet(at(x, y)); continue; } if (causey(x, y)) continue;
        if (y >= y1 && y > market.y){ if (tiles[at(x, y)] === T.FLOOR && fk[at(x, y)] === FK.plank) wet(at(x, y)); continue; }
        let ok = true; for (let b = -2; b <= 2 && ok; b++) for (let a = -2; a <= 2 && ok; a++) if (!S(x + a, y + b)) ok = false; if (!ok) continue;
        const rx = runOf(x, y, 1, 0), ry = runOf(x, y, 0, 1), along = rx >= ry ? x : y, off = rx >= ry ? Math.floor(y/16)*5 : Math.floor(x/16)*5; if ((along + off) % 14 < 2) continue; wet(at(x, y)); }
      const prev = new Int32Array(W*H).fill(-2), Q = [], keep = new Uint8Array(W*H), N4 = [1, -1, W, -W]; for (let i = 0; i < W*H; i++) if (street[i] && (near(i % W, (i/W) | 0) || causey(i % W, (i/W) | 0))){ prev[i] = -1; keep[i] = 1; Q.push(i); }
      for (let q = 0; q < Q.length; q++) for (const k of N4){ const j = Q[q] + k; if (j >= 0 && j < W*H && street[j] && prev[j] === -2){ prev[j] = Q[q]; Q.push(j); } }
      for (const o of doorOut){ let c = -1; for (let R = 0; R < 3 && c < 0; R++) for (let b = -R; b <= R && c < 0; b++) for (let a = -R; a <= R; a++){ const i = at(o % W + a, ((o/W) | 0) + b); if (i >= 0 && prev[i] !== -2){ c = i; break; } }
        while (c >= 0 && keep[c] !== 2){ if (keep[c]) break; keep[c] = 2; c = prev[c]; } }
      for (let i = 0; i < W*H; i++) if (street[i] && !keep[i] && !N4.some(k => keep[i + k] === 2) && !N4.some(k => keep[i + k + (k*k === 1 ? W : 1)] === 2)) wet(i);
      for (let y = y1; y < H; y++){ const l = at(sx - 3, y), r1 = at(sx + MW + 2, y); if (l >= 0 && r1 >= 0 && tiles[l] === T.FLOOR && tiles[r1] === T.FLOOR) for (let x = sx + 2; x < sx + MW - 2; x++) if (street[at(x, y)]) fk[at(x, y)] = FK.sand; } }      // (ashore it is a road like any other)

    // ---------------- yards: fenced, with what each household keeps
    const fenceT = z => z === 'noble' ? 'wall_lo' : z === 'poor' || z === 'sailor' || z === 'miner' ? 'fence' : snowy ? 'fence' : z === 'village' || z === 'suburb' ? 'hedge' : 'paling';
    yield 'suburbs'; let yk = 0;
    for (const Y of yards){ if (++yk % 30 === 0) yield 'yards'; const {R, zone} = Y, vert = R.dx !== 0;      // vert: the street runs north-south, so the yard's sides run east-west
      // the fence: down one side and along the back
      const ft = fenceT(zone); if (!stilt){
        const side = vert ? Array.from({length: Y.w}, (_, k) => [Y.x + k, Y.y]) : Array.from({length: Y.h}, (_, k) => [Y.x, Y.y + k]);
        const back = R.dx === 0 ? Array.from({length: Y.w}, (_, k) => [Y.x + k, R.dy < 0 ? Y.y + Y.h - 1 : Y.y]) : Array.from({length: Y.h}, (_, k) => [R.dx < 0 ? Y.x + Y.w - 1 : Y.x, Y.y + k]);
        const gate = r.int(1, Math.max(1, back.length - 2));
        if (Y.depth >= 2) back.forEach(([x, y], k) => { if (k !== gate) obj(ft, x, y, R.dx === 0 ? 0 : 4); });
        if (Y.depth >= 3) side.slice(1, -1).forEach(([x, y]) => obj(ft, x, y, vert ? 0 : 4)); }
      // what is kept in it: a vegetable patch, a privy, a woodpile or a shed, washing, a fruit tree, hens, hives, a kennel
      const cells = []; for (let y = Y.y; y < Y.y + Y.h; y++) for (let x = Y.x; x < Y.x + Y.w; x++) if (!used[at(x, y)]) cells.push([x, y]);
      const take = (k) => cells.splice(Math.floor(r()*cells.length), 1)[0];
      const n = Math.min(cells.length, 1 + Math.floor(cells.length/4)), svc = Y.B && Y.B.svc;
      if (svc === 'spa' && (snowy || ashy)){ let done = false; for (const [x, y] of cells.slice()) if (!done && obj('hotspring', x, y, 0)){ done = true; for (let k = cells.length - 1; k >= 0; k--){ const [cx2, cy2] = cells[k]; if (used[at(cx2, cy2)]) cells.splice(k, 1); } } }      // the hot spring the spa is built over
      for (let k = 0; k < n && cells.length; k++){ const [x, y] = take(), q = r();
        if (snowy){ if (q < .35) obj('woodstack', x, y, vert ? 4 : 0) || put('f_woodpile', x, y); else if (q < .45) obj('firewood', x, y, k % 2) || put('f_woodpile', x, y); else if (q < .6) obj('privy', x, y, k); else if (q < .7) tree(x, y, 'yard', k) || put('f_pine_snow', x, y); else decal('d_snow1', x, y); continue; }
        if (ashy){ if (q < .3) put(r.pick(['f_rubble', 'f_woodpile', 'f_barrels']), x, y); else if (q < .36) obj('barrow', x, y, 1 + (vert ? 4 : 0)); else if (q < .45) obj('privy', x, y, k); else if (q < .6) obj('cargo', x, y, r.int(0, 3)); else decal('d_ash', x, y); continue; }
        // a craftsman's working yard (a great city's craft quarter, a mining town's foundry quarter): timber and stacked
        // goods, a cart, a grindstone, the odd anvil, washing
        if (zone === 'craft' && (!svc || svc === 'home')){ if (q < .2) obj('woodstack', x, y, vert ? 4 : 0) || put('f_woodpile', x, y); else if (q < .32) obj('cratestack', x, y, k % 3) || put('icrate', x, y); else if (q < .42) obj('barrelstack', x, y, k % 3) || put('f_barrels', x, y);
          else if (q < .52) obj('handcart', x, y, r.int(0, 7)); else if (q < .6) obj('grindstone', x, y, k % 2); else if (q < .66) obj('anvil', x, y, 1); else if (q < .74) obj('cargo', x, y, r.int(0, 3)); else if (q < .82) obj('privy', x, y, k); else if (q < .9) put('f_washline', x, y); else decal('d_dirt', x, y); continue; }
        if (svc && svc !== 'home'){ if (q < .4) obj('cargo', x, y, r.int(0, 3)); else if (q < .55) obj('handcart', x, y, r.int(0, 7)); else if (q < .62) obj(q < .585 ? 'barrelstack' : 'cratestack', x, y, k % 3) || put('f_barrels', x, y); else if (q < .7) put(r.pick(['f_barrels', 'f_sacks', 'f_kegs', 'f_woodpile']), x, y); else if (q < .8) obj('privy', x, y, k); else decal('g_veg', x, y, k); continue; }
        if (q < .28) decal('g_veg', x, y, k);
        else if (q < .4) obj('privy', x, y, k);
        else if (q < .45) obj('woodstack', x, y, vert ? 4 : 0) || put('f_woodpile', x, y);
        else if (q < .5) obj('firewood', x, y, k % 2) || put('f_woodpile', x, y);
        else if (q < .6) put('f_washline', x, y);
        else if (q < .66) obj('fruittree', x, y, r.int(0, 7));
        else if (q < .72) tree(x, y, 'yard', k + x) || obj('fruittree', x, y, k % 8);
        else if (q < .8) obj('coop', x, y, k);      // the household's hens live round their coop (they walk; none stands still on the grass)
        else if (q < .85) obj('beehives', x, y, 0);
        else if (q < .89) obj('kennel', x, y, 0);
        else if (q < .93) zone === 'village' || zone === 'suburb' ? obj('haystack', x, y, 0) : obj('barrow', x, y, (k % 2) + (vert ? 4 : 0)) || put('f_bucket', x, y);
        else if (q < .96) obj('rainbarrel', x, y, k % 2) || put('f_bucket', x, y);
        else if (q < .985) obj('planter', x, y, 1 + k % 3) || put('f_flowers', x, y);
        else obj('stumpseat', x, y, k % 2) || put('f_stump', x, y); }      // a chopping stump to sit on (iq-m5-068)
      for (const [x, y] of cells) if (hashSeed('yd', x, y) % 5 === 0) decal(r.pick(['d_leaves', 'd_weeds', 'd_mud']), x, y); }

    // ---------------- whatever ground is left inside: greens, orchards, allotments, back lanes
    yield 'yards';
    for (const c of comps()){ yield 'greens'; const big = c.n >= 24, kindL = snowy ? 'snow' : ashy ? 'ash' : fen ? 'fen' : big ? (hashSeed('lf', c.x, c.y) % 3 === 0 ? 'allot' : 'orchard') : 'green';
      for (const i of c.cells){ const x = i % W, y = (i / W) | 0; ZN[i] = 3; if (stilt) continue; open(x, y, ground, true); }
      if (stilt){ for (const i of c.cells){ const h0 = hashSeed('st', i) % 12, x = i % W, y = (i / W) | 0; if (P.style === 'meres' ? Math.sin(x*.42 + Math.sin(y*.31)*2) + Math.sin(y*.37 + Math.sin(x*.27)*2) > 1.15 : h0 < 4){ if (P.style !== 'meres') PL.put('f_reeds', x, y, 0, {water: true}); else if (allWet('px_reedbed', x, y, faced(0, (x + y) >> 2 & 1))) PL.put('px_reedbed', x, y, faced(0, (x + y) >> 2 & 1), {water: true}); } else if (h0 === 4 && hashSeed('st4', i) % 2 && allWet('punt', x, y, faced(hashSeed('st2', i) % 2, (i >> 2) & 1))) PL.put('punt', x, y, faced(hashSeed('st2', i) % 2, (i >> 2) & 1), {water: true}); else if (h0 === 5 && c.n >= 20 && (PL.wn || 0) < 6 && hashSeed('st3', i) % 3 === 0 && PL.put('weir', x, y, (i & 1) ? 0 : 4, {water: true})) PL.wn = (PL.wn || 0) + 1; } continue; }      // (iq-m5-143: the open water between the houses: reed beds, a punt, now and then a weir across a channel)
      for (const i of c.cells){ const x = i % W, y = (i / W) | 0, h0 = hashSeed('lo', P.id, x, y) % 100;
        if (kindL === 'orchard' && P.style === 'meres'){ if (h0 < 13) tree(x, y, 'wild', h0 >> 1); else if (h0 < 21) PL.put('f_bracken', x, y, 0); }      /* (nobody plants rows here: the wood comes in between the houses) */
        else if (kindL === 'orchard'){ if ((x + y*2) % 3 === 0 && y % 2 === 0) obj('fruittree', x, y, (x + (y >> 1)*3) % 8); else if (h0 < 12) decal('d_leaves', x, y); }
        else if (kindL === 'allot'){ if (h0 < 55) decal('g_veg', x, y, h0); else if (h0 < 60) obj('shed', x, y, h0 % 8); else if (h0 < 64) put('f_bucket', x, y); }
        else if (kindL === 'snow'){ if (h0 < 6) tree(x, y, 'green', h0) || put('f_pine_snow', x, y); else if (h0 < 14) put('f_pine_snow', x, y); else if (h0 < 22) obj('woodstack', x, y, h0 % 8) || put('f_woodpile', x, y); else decal(h0 % 2 ? 'd_snow0' : 'd_snow1', x, y); }
        else if (kindL === 'ash'){ if (h0 < 12) put(r.pick(['f_rubble', 'f_stump', 'f_woodpile']), x, y); else if (h0 < 40) decal(h0 % 2 ? 'd_ash' : 'd_dirt', x, y); }
        else if (kindL === 'fen'){ if (h0 < 3) tree(x, y, 'green', h0) || put('f_reeds', x, y); else if (h0 < 15) put('f_reeds', x, y); else if (h0 < 30) decal('d_mud', x, y); }
        else { if (h0 < 6) tree(x, y, 'green', h0) || put(r.pick(['f_tree2', 'f_tree']), x, y); else if (h0 < 10) put(r.pick(region === 'meres' ? ['f_birch', 'f_pine'] : ['f_tree2', 'f_tree']), x, y); else if (h0 < 14) put('f_flowers', x, y); else if (h0 < 20) decal('d_leaves', x, y); else if (h0 < 22 && c.n >= 12) obj('bench', x, y, (h0 % 2)*4); } } }      // (a bench on the green, iq-m5-068)

    // ---------------- the square: its centrepiece, the notice board, stalls round the edges, lamps, benches
    yield 'greens';
    const q = market;
    if (RM) roundSquare();
    else if (!village){ const cxm = Math.floor(q.x + q.w/2), cym = Math.floor(q.y + q.h/2);
      const centre = NT ? [NT.centre[0], footOf(NT.centre[0], NT.centre[1])[0]] : kind === 'capital' ? ['fountain_grand', 6] : kind === 'port' ? ['fountain', 5] : kind === 'town' || kind === 'mining' ? ['buttercross', 4] : kind === 'stilt' ? ['cross', 2] : ['well', 1];      // sizes from the catalogue's footprints (src/world/rules.js SCALE)
      const c0 = NT ? nearPut(centre[0], cxm - Math.floor(centre[1]/2), cym - Math.floor(centre[1]/2), NT.centre[1], null, 2) : obj(centre[0], cxm - Math.floor(centre[1]/2), cym - Math.floor(centre[1]/2), kind === 'capital' ? hashSeed(P.id) % 2 : 0);
      if (centre[0] === 'well') obj('trough', cxm + 1, cym - 1, 0);
      // everything with a front on the square faces its middle (the user, 30 Oct: "there should be more than 1 direction
      // it faces"): the stalls and carts round the edges, the benches round the centrepiece, the notice board, the
      // pillory and the gallows; the far rows show their counters, the near ones their backs, the sides each their own
      const sqCtx = {centre: c0 ? [c0.x + c0.w/2, c0.y + c0.h/2] : [q.x + q.w/2, q.y + q.h/2], tag: 'square'};
      PL.within(sqCtx, () => {
      // the stalls: a ring round the edges, a cell in from the houses, gaps where the streets come in
      const stalls = ['f_stall_r', 'f_stall_g', 'f_stall_b', 'f_stall_y']; let k = 0;
      // the market's layout is the place's own (iq-m5-269, src/world/identity.js): ring (round the edges), rows (two rows
      // facing across the middle), lanes (two deep down each side), cross (down the arms from the centrepiece)
      const MK = identityOf(P) ? identityOf(P).market : {layout: 'ring'}, ring = [], R0 = new Set(), sideAt = new Set(), half0 = Math.ceil(centre[1]/2) + 2;
      const add = (x, y, side) => { if (x < q.x + 1 || x > q.x + q.w - 2 || y < q.y + 1 || y > q.y + q.h - 2) return; ring.push([x, y]); if (side) sideAt.add(x + ',' + y); };
      if (MK.layout === 'rows'){ for (let x = q.x + 2; x < q.x + q.w - 3; x += 2) for (const y of [q.y + 2, q.y + 4, q.y + q.h - 3, q.y + q.h - 5]) if (Math.abs(y - cym) > half0 - 1) add(x, y); }
      else if (MK.layout === 'lanes'){ for (let y = q.y + 2; y < q.y + q.h - 3; y += 2){ add(q.x + 1, y, 1); add(q.x + 3, y, 1); add(q.x + q.w - 2, y, 1); add(q.x + q.w - 4, y, 1); } }
      else if (MK.layout === 'cross'){ for (let x = q.x + 1; x < q.x + q.w - 2; x += 2) if (Math.abs(x + 1 - cxm) > half0 - 1){ add(x, cym - 2); add(x, cym + 2); }
        for (let y = q.y + 1; y < q.y + q.h - 2; y += 2) if (Math.abs(y + 1 - cym) > half0 - 1){ add(cxm - 3, y, 1); add(cxm + 2, y, 1); } }
      else { for (let x = q.x + 1; x < q.x + q.w - 1; x += 2){ ring.push([x, q.y + 1], [x, q.y + q.h - 2]); } for (let y = q.y + 3; y < q.y + q.h - 3; y += 2){ ring.push([q.x + 1, y], [q.x + q.w - 2, y]); } }
      const isRow = (x, y) => MK.layout === 'ring' ? y === q.y + 1 || y === q.y + q.h - 2 : !sideAt.has(x + ',' + y);
      // a stall of the place's own: its shape (canopy, trestle, booth or a cart), its goods and cloth (src/world/identity.js)
      const ownStall = (x, y, row, gk) => { if (NT) return obj('hidestall', x, y, (NT.stall | 0) + (gk % 2)*0 + (row ? 0 : 4)) || obj(NT.carts || 'furbale', x, y, row ? 0 : 4);      /* (a northern market's own: hide awnings, its goods by the place) */
        const L = stallLook(P, x, y); if (!L) return obj('stall', x, y, row ? gk % 5 : 5 + gk % 5);
        if (L.model === 'marketcart') return obj('marketcart', x, y, row ? 0 : 4) || obj('stall', x, y, stallV(!row, L));
        return obj(L.model, x, y, stallV(!row, L)) || (L.model !== 'stall' && obj('stall', x, y, stallV(!row, L))); };
      const entry = (x, y) => [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => { for (let t = 1; t <= 2; t++){ const i = at(x + dx*t, y + dy*t); if (i >= 0 && street[i] >= 2 && street[i] !== 4 && ZN[i] === 1) return true; } return false; });
      // striped stalls in 3D facing the square, their goods by trade; barrels and crates stacked between
      for (const [x, y] of ring){ if (entry(x, y) || entry(x + 1, y) || entry(x - 1, y) || entry(x, y + 1) || entry(x, y - 1)) continue; const roll = r(), gk = hashSeed('st', P.id, x, y);
        // along the rows they run east-west, down the sides north-south, each turned to face the middle (src/world/place.js);
        // where one will not fit, goods stacked instead
        if (roll < .8 + PROSPER_STALLS*prosS){ const row = isRow(x, y); if (row && !entry(x + 2, y) && ownStall(x, y, true, gk)) { k++; continue; } if (!row && !entry(x, y + 2) && ownStall(x, y, false, gk)) { k++; continue; } (NT ? obj(gk % 2 ? 'furbale' : 'cratestack', x, y, gk % 3) : obj(gk % 2 ? 'barrelstack' : 'cratestack', x, y, gk % 3)) || put(r.pick(['f_barrels', 'f_sacks', 'f_kegs']), x, y); k++; }
        else if (gk % 3 === 0) obj(gk % 2 ? 'barrelstack' : 'cratestack', x, y, gk % 3) || put('f_barrels', x, y); else put(r.pick(['f_barrels', 'f_sacks', 'f_kegs', 'icrate']), x, y); }
      if (P.services.includes('board')){ const b0 = nearPut('noticeboard', cxm - Math.ceil(centre[1]/2) - 2, cym + 1, 0, {face: 'centre'}, 2) || nearPut('f_lectern', cxm - Math.ceil(centre[1]/2) - 2, cym + 1, 0, null, 2);
        const bx = b0 ? Math.floor(b0.x) : cxm - Math.ceil(centre[1]/2) - 2, by = b0 ? Math.floor(b0.y) : cym + 1; const nm = nameFor('board'); rooms[nm.id] = {id: nm.id, name: nm.name, x: bx, y: by, w: 1, h: 1, service: 'board'}; bld.push({svc: 'board', id: nm.id, name: nm.name, x: bx - 1, y: by - 1, w: 3, h: 3, ix: bx - 1, iy: by - 1, iw: 3, ih: 3, open: true}); }
      if (P.id !== 'town'){ const nm = nameFor('market'); rooms[nm.id] = {id: nm.id, name: `${P.name} market`, x: q.x, y: q.y, w: q.w, h: q.h, service: 'market'};
        bld.push({svc: 'market', id: nm.id, name: rooms[nm.id].name, x: q.x, y: q.y, w: q.w, h: q.h, ix: q.x, iy: q.y, iw: q.w, ih: q.h, open: true}); }
      const half = Math.ceil(centre[1]/2) + 1;
      if (NT){ (NT.ring || []).forEach(([m, lv], k2) => { const [bx, by, v] = [[cxm - half - 1, cym - 1, 4], [cxm + half, cym, 4], [cxm, cym - half - 1, 0], [cxm - 1, cym + half, 0]][k2 % 4]; nearPut(m, bx, by, lv + (m === NT.seat ? v : 0), {face: 'centre'}, 2); });
        if (NT.lamp) for (const [lx, ly] of [[q.x + 2, q.y + 2], [q.x + q.w - 3, q.y + 2], [q.x + 2, q.y + q.h - 3], [q.x + q.w - 3, q.y + q.h - 3]]) obj(NT.lamp, lx, ly, 0);
        for (let t = 0, n = 0; t < 40 && n < 2 && NT.carts; t++){ const v = r.int(0, 7), x = v >= 4 ? r.pick([q.x + 2, q.x + q.w - 3]) : r.int(q.x + 3, q.x + q.w - 5), y = v >= 4 ? r.int(q.y + 3, q.y + q.h - 5) : r.pick([q.y + 2, q.y + q.h - 3]); if (obj(NT.carts, x, y, v)) n++; } }
      else {
      for (const [bx, by, v] of [[cxm - half - 1, cym - 1, 4], [cxm + half, cym, 4], [cxm, cym - half - 1, 0], [cxm - 1, cym + half, 0]]) obj('bench', bx, by, v);
      for (const [lx, ly] of [[q.x + 2, q.y + 2], [q.x + q.w - 3, q.y + 2], [q.x + 2, q.y + q.h - 3], [q.x + q.w - 3, q.y + q.h - 3]]) put('f_lamp', lx, ly);
      if (kind === 'capital' || kind === 'port' || kind === 'town') obj('pillory', q.x + 3, q.y + q.h - 4, 0);
      if (kind === 'capital') obj('gallows', q.x + q.w - 4, q.y + 2, 0);
      if (kind === 'capital' || kind === 'port') obj('monument', q.x + 3, q.y + 3, hashSeed(P.id, 's') % 3);
      for (let t = 0, n = 0; t < 40 && n < (kind === 'capital' ? 3 : 2); t++){ const v = r.int(0, 7), x = v >= 4 ? r.pick([q.x + 2, q.x + q.w - 3]) : r.int(q.x + 3, q.x + q.w - 5), y = v >= 4 ? r.int(q.y + 3, q.y + q.h - 5) : r.pick([q.y + 2, q.y + q.h - 3]); if (obj('marketcart', x, y, v)) n++; } }
      });
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (hashSeed('sq', x, y) % 23 === 0) decal(NT ? r.pick(['d_straw', 'd_dirt', 'd_straw']) : r.pick(['d_straw', 'd_crack', 'd_stain']), x, y); }
    for (const S0 of squares) dressSquare(S0);      // a great city's other squares (the palace's, the cathedral's)

    yield 'square';
    // ---------------- street dressing: lamps and (in a capital) trees along the main streets; a trough by the inn,
    // signposts where streets meet, carts and goods by the shops, barrels and crates in the lanes
    const isDoor = new Set(doorOut), lampsAt = [], avenue = [], FG = new Map(), farFrom = (L, x, y, d) => {      // (by buckets of 8 cells: the same answer as asking every lamp and tree, d < 8)
      let g = FG.get(L); if (!g) FG.set(L, g = {n: 0, m: new Map()}); for (; g.n < L.length; g.n++){ const q = L[g.n], k = (q[0] >> 3)*4096 + (q[1] >> 3); let a = g.m.get(k); if (!a) g.m.set(k, a = []); a.push(q); }
      for (let by = (y >> 3) - 1; by <= (y >> 3) + 1; by++) for (let bx = (x >> 3) - 1; bx <= (x >> 3) + 1; bx++){ const a = g.m.get(bx*4096 + by); if (a) for (const [ax, ay] of a) if (Math.hypot(ax - x, ay - y) < d) return false; } return true; };
    for (let y = 0; y < H; y++){ if ((y & 31) === 31) yield 'dressing'; for (let x = 0; x < W; x++){ const i = at(x, y); const rk = street[i]; if (!rk || rk === 4 || tiles[i] !== T.FLOOR || used[i] || ZN[i] !== 1) continue;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]], edge = nb.some(([dx, dy]) => { const j = at(x + dx, y + dy); return j >= 0 && (ZN[j] === 2 || ZN[j] === 3 || ZN[j] === 4 || tiles[j] === T.VOID); });
      if (!edge || nb.some(([dx, dy]) => isDoor.has(at(x + dx, y + dy)))) continue;
      const h0 = hashSeed(P.id, 'sd', x, y) % 100;
      // lamps and (in a capital) avenue trees by distance (src/world/place.js spacing), corners and all: a lamp every seven
      // cells or so along a main street, eleven along a side street; an avenue tree five from the next and clear of lamps
      if (rk === 3){ if (kind === 'capital' && h0 < 70 && farFrom(lampsAt, x, y, 3) && farFrom(avenue, x, y, 5) && (tree(x, y, 'avenue', 0, true) || put('f_tree', x, y))) avenue.push([x, y]); else if (!stilt && farFrom(avenue, x, y, 2) && (NT ? NT.lamp && PL.put(NT.lamp, x, y, 0, {space: 7}) : put('f_lamp', x, y, {space: 7}))) lampsAt.push([x, y]); else if (h0 < 5) obj('bench', x, y, nb.some(([dx]) => dx && ZN[at(x + dx, y)] !== 1) ? 4 : 0); else if (h0 < 5) obj('planter', x, y, h0 % 2 ? 0 : 3) || put('f_planter', x, y); else if (h0 < 5.5) obj('handcart', x, y, r.int(0, 7)); }
      else if (rk === 2){ if (!stilt && farFrom(avenue, x, y, 2) && (NT ? NT.lamp && PL.put(NT.lamp, x, y, 0, {space: 11}) : put('f_lamp', x, y, {space: 11}))) lampsAt.push([x, y]); else if (h0 < 2) obj(['barrelstack', 'cratestack', 'planter', 'rainbarrel'][hashSeed('s2', x, y) % 4], x, y, h0) || put('f_barrels', x, y); else if (h0 < 4) put(r.pick(['f_barrels', 'icrate', 'f_sacks', 'f_planter']), x, y); else if (h0 < 5) obj('handcart', x, y, r.int(0, 7)); else if (h0 < 5.5) obj('cargo', x, y, r.int(0, 3));
        else if (h0 === 6 && !stilt && hashSeed('pm', P.id, x, y) % 3 === 0) obj('pump', x, y, snowy || kind === 'village' ? 1 : 0);
        else if (h0 === 8 && hashSeed('sb', P.id, x, y) % 2 === 0) obj(snowy || kind === 'village' ? 'bench' : 'stonebench', x, y, hashSeed('sb', x, y) % 2);      // a seat along the street, turned to it (iq-m5-068)
        else if (h0 === 9 && !stilt && hashSeed('nb', P.id, x, y) % 4 === 0) obj('noticeboard', x, y, 0); else if (h0 === 7 && !stilt && hashSeed('sh', P.id, x, y) % 4 === 0) obj('shrine', x, y, kind === 'village' || snowy ? 1 : 0); }
      else { if (h0 < 2) obj(['barrelstack', 'cratestack', 'rainbarrel', 'barrow'][hashSeed('s1', x, y) % 4], x, y, h0 + (hashSeed('s1', x, y) % 2)*4) || put('f_barrels', x, y); else if (h0 < 6) put(r.pick(['f_barrels', 'icrate', 'f_sacks', 'f_bucket', 'f_woodpile']), x, y); else if (h0 < 8) decal('d_straw', x, y); } }
    }
    // by the shops' doors: what each trade leaves out
    for (const b of bld){ if (b.open || b.svc === 'home' || !b.doors) continue; const [dx0, dy0, sx2, sy2] = b.doors[0], ox = dx0 + sx2, oy = dy0 + sy2, lx = sy2 ? 1 : 0, ly = sx2 ? 1 : 0;
      const spots = [[ox + lx*2, oy + ly*2], [ox - lx*2, oy - ly*2], [ox + lx*3, oy + ly*3]];
      const [ax, ay] = spots[0], [bx2, by2] = spots[1], [cx3, cy3] = spots[2], [dx3, dy3] = [ox - lx*3, oy - ly*3], hk = hashSeed('dr', P.id, b.x, b.y), byGate = gates.some(([gx, gy]) => Math.hypot(gx - ox, gy - oy) < 9);
      // an inn's or tavern's door dressed its own way (iq-m5-269, src/world/identity.js PUB_DOOR): benches, barrels, a lantern
      // post, planters or a cart in the yard, beside the trough and the kegs
      const DR = (b.svc === 'inn' || b.svc === 'tavern') && !camp ? (buildingLook(P, b.svc, Math.max(0, (+String(b.id || '').split('-')[1] || 1) - 1)) || {}).door : null;
      switch (b.svc){ case 'inn': case 'tavern': case 'longhouse': if (DR && DR.id !== 'benches'){ const [ex, ey] = [ox - lx*4, oy - ly*4];
            if (DR.lamppost) obj('lamppost', ax, ay, 0) || put('f_lamp', ax, ay); else if (DR.planter) obj('planter', ax, ay, hk % 4) || put('f_planter', ax, ay); else if (DR.cart) obj('handcart', ax, ay, ly ? 4 : 0) || obj('barrelstack', ax, ay, hk % 3); else obj('barrelstack', ax, ay, hk % 3) || put('f_barrels', ax, ay);
            if (DR.planter > 1) obj('planter', ex, ey, (hk + 1) % 4); else if (DR.barrels > 1) obj('cratestack', ex, ey, hk % 3); }
          else obj('trough', ax, ay, ly ? 4 : 0) || put('f_bench', ax, ay);
          put('f_kegs', bx2, by2);
          if (b.svc !== 'longhouse') obj('innsign', dx3, dy3, hk % 4 + (ly ? 0 : 4));         // its sign hung out over the street, a horse or two tied up
          if (b.svc === 'tavern' && !camp) obj('bench', cx3, cy3, ly ? 4 : 0) || obj('settle', cx3, cy3, 0);      // a bench by the tavern's door to sit out on (iq-m5-068)
          if (b.svc === 'inn' && !camp && !byGate) obj('hitchrail', cx3 + lx, cy3 + ly, (ly ? 8 : 0) + 1 + 2*(hk % 4)) || obj('hitchrail', cx3, cy3, (ly ? 8 : 0) + 1 + 2*(hk % 4)); break;
        case 'smithy': case 'forge': case 'armoury': obj('cargo', ax, ay, 1) || put('f_barrels', ax, ay); (b.svc === 'armoury' ? obj('weaponrack', bx2, by2, ly ? 0 : 4) : obj('grindstone', bx2, by2, hk % 2)) || put('f_rack', bx2, by2); if (b.svc !== 'armoury') obj('anvil', cx3, cy3, 1); break;
        case 'stables': obj('haywain', ax, ay, ly ? 4 : 0) || put('f_hay', ax, ay); obj('trough', bx2, by2, ly ? 4 : 0); if (!byGate) obj('hitchrail', cx3 + lx, cy3 + ly, (ly ? 8 : 0) + 1 + 2*(hk % 4)); break;
        case 'tradepost': case 'store': obj('cargo', ax, ay, r.int(0, 3)); obj(hk % 2 ? 'barrelstack' : 'cratestack', bx2, by2, hk % 3) || obj('cargo', bx2, by2, r.int(0, 3)); break;
        case 'apothecary': case 'tailor': case 'jeweller': case 'bank': obj('planter', ax, ay, hk % 4) || put('f_planter', ax, ay); break;
        case 'bakery': put('f_sacks', ax, ay); obj('handcart', bx2, by2, 2); obj('barrow', cx3, cy3, ly ? 0 : 4); break;
        case 'temple': case 'shrine': case 'churchhouse': case 'library': case 'guild': case 'courthall': case 'sagahouse': if (r() < .5) r();      // (the town's stream drawn as before, so the rest of it is laid out the same)
          if (/^(temple|shrine|churchhouse)$/.test(b.svc)){ obj('stonebench', ax, ay, ly ? 4 : 0); obj('planter', bx2, by2, hk % 4) || put('f_planter', bx2, by2); } else { obj('bench', ax, ay, ly ? 4 : 0); obj('planter', bx2, by2, hk % 4); } break;
        default: if (r() < .5) put(r.pick(['f_planter', 'f_barrels', 'f_bench']), ax, ay); else if (hk % 3 === 0) obj('rainbarrel', ax, ay, hk % 2); } }
    // a timber town's streets are its yards (the Hundred Meres): trunks, sawn boards, tar and bark left along the walls, a seat, a birch
    if (P.style === 'meres' && !stilt){ yield 'dressing'; const at_ = []; for (let y = cy0; y < y1; y++) for (let x = x0; x < x1; x++){ const i = at(x, y), hw = hashSeed('ty', P.id, x, y); if (!street[i] || street[i] === 4 || tiles[i] !== T.FLOOR || used[i] || hw % 9 > 1 || !farFrom(at_, x, y, 7)) continue;
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const j = at(x + dx*2, y + dy*2); return j >= 0 && (ZN[j] === 2 || tiles[j] === T.VOID); }); if (!near || doorOut.some(j => Math.abs(j % W - x) + Math.abs(((j / W) | 0) - y) < 4)) continue;
      const k = ['px_logpile', 'px_sawstack', 'barrelstack', 'px_barkbundle', 'woodstack', 'bench', 'tree', 'handcart'][(hw >>> 5) % 8]; if (k === 'tree' ? tree(x, y, 'avenue', 0, true) : obj(k, x, y, 0)) at_.push([x, y]); } }
    // signposts where a street meets a main street (in the Hundred Meres one a junction, not a row of them)
    const signs = [];
    for (let y = cy0; y < y1; y++) for (let x = x0; x < x1; x++){ const i = at(x, y); if (street[i] !== 3 || used[i]) continue; const side = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => street[at(x + dx, y + dy)] === 2 || street[at(x + dx, y + dy)] === 1).length; if (side && hashSeed('sp', x, y) % 6 === 0 && !stilt && (P.style !== 'meres' || farFrom(signs, x, y, 16))) { signs.push([x, y]); obj('signpost', x, y, hashSeed('spv', x, y) % 3) || put('f_sign', x, y); } }
    yield 'dressing';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (!street[i] || street[i] === 4 || tiles[i] !== T.FLOOR) continue; const h0 = hashSeed('wr', P.id, x, y) % 1000;
      if (snowy){ decal(h0 < 450 ? 'd_snow2' : 'd_snow1', x, y); continue; } if (ashy && h0 < 160){ decal(h0 < 80 ? 'd_ash' : 'd_dirt', x, y); continue; }
      if (fk[i] === FK.cobble && h0 < 30 || fk[i] === FK.sand && h0 < 60) decal(r.pick(['d_straw', 'd_crack', 'd_mud', 'd_stain', 'd_mud']), x, y); }

    yield 'dressing';
    // ---------------- the country: fields in hedgerows, orchards, a windmill, haystacks, woods at the edge
    const inside = (x, y) => x >= ox0 - 1 && x <= ox1 + 1 && y >= (cliff ? 0 : oy0 - 1) && y <= oy1 + 1;
    // the roads out (iq-m5-029): a signpost where the road leaves the gate, a milestone now and then beside it
    if (!stilt){ const gy = Math.floor(gateAt[1]), gx = Math.floor(gateAt[0]); for (const [x, y, v] of TRV && TRV.half ? [[gx, wy - 1, 1], [gx + 1, wy + MW, 0], [gx - 1, wy - 1, 2]] : [[sx - 1, gy, 1], [sx + MW, gy + 1, 0], [sx - 1, gy + 2, 2]]){ const i = at(x, y); if (i >= 0 && !street[i] && obj('signpost', x, y, v)) break; }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (street[i] !== 3 || ZN[i] !== 9 || hashSeed('ms', P.id, x, y) % 19) continue;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]){ const j = at(x + dx, y + dy); if (j >= 0 && !street[j] && ZN[j] === 9 && tiles[j] === T.FLOOR && !used[j] && !(walled && inside(x + dx, y + dy)) && obj('milestone', x + dx, y + dy, hashSeed('mv', P.id, x, y) % 3)) break; } } }
    if (!stilt){ // fields: rectangles of the open country, each a crop, ploughland or pasture, hedged
      const fields = []; const farm = !snowy && !ashy && !fen;
      for (let t = 0; t < (BIG ? 400 : 120) && fields.length < (NT ? (NT.fields === 'hay' ? (village ? 4 : 6) : 0) : BIG ? BIG.fields : village ? 10 : 14); t++){ const fw = r.int(6, 11), fh = r.int(5, 9), fx = r.int(1, W - fw - 1), fy = r.int(cliff ? cliff + 1 : 1, H - fh - 1);
        let ok = true; for (let y = fy - 1; y <= fy + fh && ok; y++) for (let x = fx - 1; x <= fx + fw && ok; x++){ const i = at(x, y); if (i < 0 || inside(x, y) && walled || ZN[i] !== 9 || tiles[i] !== T.FLOOR || street[i] || used[i]) ok = false; if (!walled && !village && x >= x0 - 2 && x < x1 + 2 && y >= cy0 - 2 && y < y1 + 2) ok = false; }
        if (!ok) continue; const F0 = {x: fx, y: fy, w: fw, h: fh}; fields.push(F0); for (let y = fy; y < fy + fh; y++) for (let x = fx; x < fx + fw; x++) used[at(x, y)] = 2;
        const crop = NT ? (hashSeed('hf', P.id, fx, fy) % 3 ? 'hayfield' : 'pasture') : farm ? r.pick(['g_crop', 'g_crop', 'g_green', 'g_plough', 'pasture', 'orchard']) : snowy ? 'snowfield' : ashy ? 'ashfield' : 'fenfield';      /* (the north's: hay meadows with their drying fences, iq-m5-352) */
        for (let y = fy + 1; y < fy + fh - 1; y++) for (let x = fx + 1; x < fx + fw - 1; x++){ used[at(x, y)] = 0;
          if (crop.startsWith('g_')) { decal(crop, x, y, (x + y) & 3); used[at(x, y)] = 1; }
          else if (crop === 'orchard' && P.style === 'meres'){ { const q = hashSeed('mw', P.id, x, y) % 60; if (q < 11 + Math.sin(x*.6)*5 + Math.sin(y*.5 + 1)*5) tree(x, y, 'wild', q); } }
          else if (crop === 'orchard'){ if ((x - fx) % 2 === 1 && (y - fy) % 2 === 1) obj('fruittree', x, y, ((x >> 1)*3 + (y >> 1)*2) % 8); }
          else if (crop === 'pasture'){ if (hashSeed('pa', x, y) % 23 === 0) obj('haystack', x, y, 0); }
          else if (crop === 'hayfield'){ if ((y - fy) % 3 === 1 && (x - fx) % 3 === 1) obj('hesje', x, y, 0); else if (hashSeed('hy', x, y) % 7 === 0) decal('d_straw', x, y); }
          else if (crop === 'snowfield'){ decal('d_snow0', x, y); }
          else if (crop === 'ashfield'){ if (hashSeed('af', x, y) % 5 === 0) decal('d_ash', x, y); }
          else if (hashSeed('ff', x, y) % 4 === 0) put('f_reeds', x, y); }
        const ht = snowy || ashy || fen ? 'fence' : crop === 'pasture' ? 'fence' : 'hedge', gapA = [fx + r.int(2, fw - 3), fy + fh - 1];
        for (let x = fx; x < fx + fw; x++){ used[at(x, fy)] = 0; used[at(x, fy + fh - 1)] = 0; } for (let y = fy; y < fy + fh; y++){ used[at(fx, y)] = 0; used[at(fx + fw - 1, y)] = 0; }
        hedgeRing(F0, ht, [gapA]);
        if (crop === 'pasture') for (let k = 0; k < 2; k++) horses.push([fx + 2 + k*2.5, fy + fh/2]); }
      // a windmill on the open ground
      if (!snowy && !ashy && !fen && !NT && kind !== 'hold' && region !== 'fells' && region !== 'deepweald') for (let mi = 0, mn = 0; mi < (BIG && BIG.mills || 1) && mn < (BIG && BIG.mills || 1); mi++){ for (let t = 0; t < 60; t++){ const x = r.int(2, W - 6), y = r.int(cliff + 2, H - 6); let ok = true; for (let yy = y - 1; yy < y + 4 && ok; yy++) for (let xx = x - 1; xx < x + 4 && ok; xx++){ const i = at(xx, yy); if (i < 0 || ZN[i] !== 9 || street[i] || used[i] || tiles[i] !== T.FLOOR || walled && inside(xx, yy)) ok = false; if (!walled && xx >= x0 - 2 && xx < x1 + 2 && yy >= cy0 - 2 && yy < y1 + 2) ok = false; }
          if (ok && obj('windmill', x, y, r.int(0, 1))){ obj('haywain', x + 3, y + 3, 0); mn++; break; } } } }
    yield 'fields';
    const wetPut = (t, x, y, v = 0) => allWet(t, x, y, v) ? PL.put(t, x, y, v, {water: true}) : null;
    /* the fen round a town on stilts (iq-m5-143): open water was all there was beyond the last boardwalk; now reed beds in
       broad drifts, mud banks with a willow or an alder on them, and the channels left open between (smooth noise from
       the cell, so it reads as country, not a pattern) */
    if (stilt) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (tiles[i] !== T.WATER || used[i] || ZN[i] !== 9) continue;
      let nearDeck = false; for (let dy = -2; dy <= 2 && !nearDeck; dy++) for (let dx = -2; dx <= 2; dx++){ const j = at(x + dx, y + dy); if (j >= 0 && tiles[j] === T.FLOOR && fk[j] === FK.plank){ nearDeck = true; break; } }
      if (nearDeck) continue;
      const n = Math.sin(x*.21 + Math.sin(y*.13)*1.7) + Math.sin(y*.19 + Math.sin(x*.11)*1.9) + (hashSeed('fn', P.id, x, y) % 100)/180;
      if (P.style === 'meres'){ if (n > 1.9 && hashSeed('mr', P.id, x, y) % 3 === 0) wetPut('px_reedbed', x, y); continue; }      /* (a mere is deep: open water, with reeds only here and there) */
      if (n > 1.25){ open(x, y, FK.grass, true); ZN[i] = 9; if (hashSeed('fw', P.id, x, y) % 9 === 0) tree(x, y, 'wild', hashSeed('fw2', x, y)); else if (hashSeed('fw3', x, y) % 3 === 0) put('f_reeds', x, y); }
      else if (n > .55 && hashSeed('fb', P.id, x, y) % 3) PL.put('f_reeds', x, y, 0, {water: true}); }
    // the fen's and the Cinder Reach's working country round the town (iq-m5-209, view/outskirts209.js): before the country's own trees
    outskirtsL = outskirts209({P, W, H, at, tiles, used, street, sky, ZN, T, PL, decal, walled, inside, core: [x0, y0, x1, y1], fen, ashy});
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (tiles[i] !== T.FLOOR || !sky[i] || street[i] || used[i] || ZN[i] !== 9) continue;
      if (walled && inside(x, y) || !walled && x >= x0 && x < x1 && y >= cy0 && y < y1) continue;
      const h0 = hashSeed('c', P.id, x, y) % 1000, edgeD = Math.min(x, y - (cliff || 0), W - 1 - x, H - 1 - y), wood = NT && NT.bare ? (edgeD < 3 ? 30 : 4) : edgeD < 3 ? 260 : 40;      /* (on the ice, the tundra and the red grit next to nothing grows, iq-m5-352) */
      if (fen && h0 < 30){ water(x, y); continue; }
      if (h0 < wood){ if (h0 % (ashy ? 7 : 3) === 0 && tree(x, y, 'wild', h0 >> 2)) {}         // a third of the wood the place's own kinds of tree in 3D
        else put(region === 'meres' ? (h0 % 5 < 3 ? 'f_pine' : 'f_birch') : NT ? (NT.bare ? (ashy ? 'f_rocks' : 'f_rock_snow') : NT.country === 'weald' ? (h0 % 3 ? 'f_pine' : 'f_tree2') : h0 % 3 ? 'f_pine' : 'f_rocks') : snowy ? (h0 % 3 ? 'f_pine_snow' : 'f_pine') : ashy ? (h0 % 2 ? 'f_rubble' : 'f_stump') : fen ? r.pick(['f_reeds', 'f_tree2', 'f_reeds']) : r.pick(['f_tree', 'f_tree2', 'f_tree']), x, y); }
      else if (h0 < wood + 25) put(h0 % 3 ? pickW(TREES.under, h0*7 + x) : (snowy || ashy ? 'f_deadbush' : fen ? 'f_reeds' : r.pick(['f_flowers', 'f_weeds', (entry('f_weeds2').biomes || [COUNTRY]).includes(COUNTRY) ? 'f_weeds2' : 'f_weeds'])), x, y);      // the country's undergrowth (src/world/rules.js)
      else if (h0 < wood + 32 && village && h0 % 3 === 0) obj('coop', x, y, h0);
      if (snowy) decal(h0 % 5 ? 'd_snow0' : 'd_snow1', x, y); else if (ashy && h0 < 220) decal(h0 < 120 ? 'd_ash' : 'd_dirt', x, y); else if (fen && h0 < 90) decal(r.pick(['d_mud', 'd_mud', 'd_weeds']), x, y); else if (h0 < 40) decal(r.pick(['d_leaves', 'd_weeds', 'd_mud']), x, y); }
    // the roads out are trodden
    for (let i = 0; i < W*H; i++) if (street[i] && ZN[i] === 9 && tiles[i] === T.FLOOR && hashSeed('rd', P.id, i) % 100 < 18) decal(snowy ? 'd_snow2' : 'd_mud', i % W, (i / W) | 0);
    // the landing at Reedmarsh; the jetty at a fishing village
    if (stilt && has('docks')){ const ly = y1 + 1; for (let y = ly; y < ly + 4; y++) for (let x = sx - 4; x < sx + MW + 4; x++) open(x, y, FK.plank, true);
      openRoom('docks', sx - 4, ly, MW + 8, 4, 'The landing'); for (let k = 0; k < 3; k++) moorTo(sx - 6 + k*5, ly + 5, ly + 4); obj('cargo', sx - 3, ly + 1, 2); obj('cargo', sx + MW + 2, ly + 2, 1); }
    if (stilt) fenSweep();      // (after the landing's boards: nothing growing through them)
    if (P.id === 'alderstand'){ /* the stilt town's water lived on: the floating market made fast along the square's side, the post punt, the great church boat at her posts, ducks underneath everything, moorings by the walks */
      const S = {why: 'structure'}, M = market, cx = M.x + M.w/2, cy = M.y + M.h/2, hs = (a, b) => hashSeed('ald', a, b) % 1000/1000, ring = (t, n, R0, R1, v = 0) => { const got = []; for (let R = R0; R < R1 && got.length < n; R += 1.5) for (let k = 0; k < 14 && got.length < n; k++){ const a = k*.449 + hs(R*2, t.length), o = wetPut(t, Math.floor(cx + Math.cos(a)*R), Math.floor(cy + Math.sin(a)*R), v); if (o){ got.push(o); k += 1; } } return got; };
      const stalls = []; for (let R = 9; R < 34 && stalls.length < 6; R += 1.5) for (let k = 0; k < 14 && stalls.length < 6; k++){ const a = k*.449 + hs(R*2, 7), x = Math.floor(cx + Math.cos(a)*R), y = Math.floor(cy + Math.sin(a)*R); if (stalls.some(o => Math.hypot(o.x - x, o.y - y) < 5.5)) continue; const o = wetPut('px_floatstall', x, y, faced(stalls.length, (hs(x, y)*4) | 0)); if (o) stalls.push(o); }      /* (six trades, no two boats lying the same way) */
      ring('px_mooring', 8, 8, 40); ring('px_ducks', 9, 10, 44); for (let k = 0; k < 6; k++) ring('px_lilymat', 4, 11 + k*4, 46, faced(k, 0)); nearPut('px_postsound', M.x + 1, M.y + M.h, 0, S, 7); nearPut('px_oarrack', M.x + M.w, M.y, 0, {face: 'lane'}, 6);
      const deckBy = o => { for (let R = 1; R < 7; R++) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++){ const i = at(o.x + 2 + dx, o.y + 1 + dy); if (i >= 0 && tiles[i] === T.FLOOR && !used[i]) return [o.x + 2.5 + dx, o.y + 1.5 + dy]; } return null; }, w = stalls.map(deckBy).filter(Boolean);
      if (w.length > 1) downs = {k: 'float', by: w[0].slice(), face: [stalls[0].x + 2, stalls[0].y + 1], walk: w, folk: [[['tf_fishwife'], 'market woman'], [['tf_man_a'], 'post sounder'], [['tf_woman_b'], 'market woman']], acts: [['point', 'look', 'wipe'], ['tap', 'look', 'tap'], ['look', 'point', 'haul']]}; }
    if (P.id === 'bitternlode'){ /* the reed cutters' staging: the cut reed stood in spires to dry on the deck, the last of the Lode's stilt walkers' stilts by the board, and punts home with a load lying in the channel */
      const S = {why: 'structure'}, M = market, cx = M.x + M.w/2, cy = M.y + M.h/2, sp = [[-7, 1], [6, 9], [-4, 10]].map(([dx, dy]) => nearPut('px_reedspire', Math.floor(cx + dx), Math.floor(cy + dy), 0, S, 9)).filter(Boolean); nearPut('px_stiltrail', M.x + 1, M.y + M.h, 0, S, 7);
      let n = 0; for (let R = 9; R < 26 && n < 5; R += 3) for (let k = 0; k < 9 && n < 5; k++){ const A = k*.7 + R, x = Math.floor(cx + Math.cos(A)*R), y = Math.floor(cy + Math.sin(A)*R), v = (k + R) & 1; if (allWet('px_reedpunt', x - 1, y, v) && allWet('px_reedpunt', x, y, v) && PL.put('px_reedpunt', x, y, v, {water: true})){ n++; break; } }
      const w = sp.map(o => [o.x + 1, o.y + 2.7]); if (w.length) downs = {k: 'reeds', by: w[0].slice(), face: [cx, cy - 8], walk: w.concat(w.map(q => [q[0] - 1.6, q[1] - .4])), folk: [[['tf_man_a'], 'reed cutter'], [['tf_woman_b'], 'reed cutter']], acts: [['sweep', 'haul', 'look'], ['wipe', 'tap', 'look']]}; }
    if (stilt && has('fishmarket')){ const nm = nameFor('fishmarket'); rooms[nm.id] = {id: nm.id, name: 'Fish stalls', x: market.x, y: market.y + market.h - 2, w: market.w, h: 2, service: 'fishmarket'};
      bld.push({svc: 'fishmarket', id: nm.id, name: 'Fish stalls', x: market.x, y: market.y + market.h - 2, w: market.w, h: 2, ix: market.x, iy: market.y + market.h - 2, iw: market.w, ih: 2, open: true}); }
    if (village){ if (has('board')){ const g = green || {x: sx + MW, y: wy + MW}, b0 = nearPut('noticeboard', g.x + 1, g.y + 1, 0, null, 2) || nearPut('f_lectern', g.x + 1, g.y + 1, 0, null, 2), bx = b0 ? Math.floor(b0.x) : g.x + 1, by = b0 ? Math.floor(b0.y) : g.y + 1;
        const nm = nameFor('board'); rooms[nm.id] = {id: nm.id, name: 'Notice board', x: bx, y: by, w: 1, h: 1, service: 'board'}; bld.push({svc: 'board', id: nm.id, name: 'Notice board', x: bx - 1, y: by - 1, w: 3, h: 3, ix: bx - 1, iy: by - 1, iw: 3, ih: 3, open: true}); }
      if (has('shrine')){ const sB = bld.find(b => b.svc === 'shrine'); if (sB) for (let k = 0; k < 6; k++){ const gx = sB.x - 2 + (k % 3)*2 + (k > 2 ? sB.w : 0), gy = sB.y + sB.h + 1 + (k % 2); obj('grave', gx, gy, k); } }
      if (has('docks')) cove(wy); }
    /* a northern place's own (M6.7, iq-m5-352, view/northtown.js): its own things set about it, then what the south's
       street dressing left swapped for the north's of the same footprint (a log for a bench, turves for a planter, a
       sledge for a cart, the north's lamp or none for the south's), so no southern piece stands in a northern street */
    if (NT && !objs.some(o => o.type === NT.centre[0])){ const c = market ? [market.x + Math.floor(market.w/2) - 1, market.y + Math.floor(market.h/2) - 1] : [Math.floor((x0 + x1)/2), Math.floor((y0 + y1)/2)];      /* (a village with no room for its green: its centrepiece where its ways meet) */
      for (let R = 2; R <= 9 && !PL.near(NT.centre[0], c[0], c[1], NT.centre[1], null, R); R += 2); }
    if (NT){ northOwn(NT, {W, H, at, tiles, street, used, ZN, T, market, gates, core: [x0, y0, x1, y1], hash: (...a) => hashSeed('nt', P.id, ...a), near: (m, x, y, v, R) => nearPut(m, x, y, v, null, R + 1)});
    }
    dressSrc = {ZN, yards, W, H, docks: has('docks')};      // (twice the art: for townDress, after the rest of the town is laid out)
    /* a northern village's green (M6.7): its centrepiece and what stands round it, from view/northtown.js */
    function northGreen(g){ const cx = g.x + Math.floor(g.w/2) - 1, cy = g.y + Math.floor(g.h/2) - 1;
      PL.within({centre: [cx + 1, cy + 1], tag: 'green'}, () => { nearPut(NT.centre[0], cx, cy, NT.centre[1], null, 2);
        (NT.ring || []).forEach(([m, lv], k) => { const [bx, by] = [[g.x + 1, g.y + 1], [g.x + g.w - 3, g.y + 1], [g.x + 1, g.y + g.h - 2], [g.x + g.w - 3, g.y + g.h - 2]][k % 4]; nearPut(m, bx, by, lv, {face: 'centre'}, 2); }); }); }
    /* a fishing village's cove (iq-m5-143, the user, 7 Nov: "Gullhaven's jetty ... looks poorly and unrealistically
       built"; it was a square of planks laid flat on a straight strip of sea): the shore winds, a shingle beach above it,
       the jetty two planks wide out over the water on its piles (view/ground.js paints the piles and the deck's face)
       with a landing at its head and bollards, boats moored alongside and one drawn up on the shingle, nets drying on
       their racks, creels stacked, an open boathouse over its slip, the fish stalls at the jetty's foot. The shore keeps
       clear of every building; all by hashes and geometry, so the rest of the village is laid out as it was */
    function cove(c){
      const wall = (x, y) => { const i = at(x, y); return i >= 0 && (tiles[i] !== T.FLOOR && tiles[i] !== T.WATER || !sky[i]); };
      const shoreOf = []; for (let y = 0; y < H; y++){ let s0 = W - 10 + Math.round(1.5*Math.sin(y*.17 + 1.3) + .8*Math.sin(y*.43 + .4)); for (let x = W - 1; x >= W - 16; x--) if (wall(x, y)){ s0 = Math.max(s0, x + 3); break; } shoreOf.push(Math.min(W - 6, s0)); }
      for (let y = 0; y < H; y++){ const s0 = shoreOf[y]; for (let x = s0; x < W; x++){ water(x, y); street[at(x, y)] = 0; }
        for (let x = s0 - 3; x < s0; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && sky[i] && !used[i] && (x >= s0 - 2 || hashSeed('sh', P.id, x, y) % 3)) fk[i] = FK.sand; } }
      const jy = c + Math.max(0, Math.floor((SW_ - 2)/2)), root = Math.min(shoreOf[jy], shoreOf[jy + 1]) - 1, head = W - 3;
      for (let x = root; x <= head + 1; x++) for (const y of [jy, jy + 1]){ open(x, y, FK.plank, true); street[at(x, y)] = 2; }
      for (let x = head - 1; x <= head + 1; x++) for (const y of [jy - 1, jy + 2]){ open(x, y, FK.plank, true); street[at(x, y)] = 2; }      // the landing at its head
      openRoom('docks', root + 1, jy, head - root + 1, 2, 'The jetty');
      obj('bollard', head + 1, jy - 1, 0); obj('bollard', head + 1, jy + 2, 1); obj('bollard', Math.floor((root + head)/2), jy + 1, 0);
      // boats moored alongside, bows out; a punt at the landing
      for (const [x, y, v] of [[root + 2, jy - 2, 0], [root + 5, jy + 2, 1], [head - 4, jy - 2, 3], [head - 3, jy + 3, 2]]) if (allWet('skiff', x, y, faced(v, 1))) PL.put('skiff', x, y, faced(v, 1), {water: true});
      PL.put('punt', root + 6, jy - 1, faced(0, 0), {water: true});
      // the shingle: a boat drawn up, nets on their racks, creels, the boathouse over its slip, bow and slip to the water
      const by = jy + 4; nearPut('boatshed', shoreOf[by] - 3, by, faced(0, 1), null, 2);
      nearPut('skiff', shoreOf[jy - 4] - 3, jy - 4, faced(2, 1), null, 2);
      for (const [dy, v] of [[-7, 0], [9, 1], [-11, 0], [13, 1]]) if (inB(0, jy + dy)) nearPut('netrack', shoreOf[jy + dy] - 3, jy + dy, faced(v, 0), null, 4);
      nearPut('creels', root - 1, jy - 2, 5, null, 2); nearPut('creels', root - 1, jy + 3, 2, null, 2); nearPut('barrelstack', root - 3, jy + 3, 0, null, 2);
      if (has('fishmarket')){ const fx = root - 4; nearPut('f_stall_b', fx, jy - 2, 0, null, 1); nearPut('f_stall_b', fx, jy + 3, 0, null, 1); nearPut('fishslab', fx - 1, jy, 0, {face: 'lane'}, 2);
        const nm2 = nameFor('fishmarket'); rooms[nm2.id] = {id: nm2.id, name: 'Fish stalls', x: fx, y: jy - 2, w: 1, h: 6, service: 'fishmarket'}; bld.push({svc: 'fishmarket', id: nm2.id, name: 'Fish stalls', x: fx - 1, y: jy - 2, w: 2, h: 6, ix: fx - 1, iy: jy - 2, iw: 2, ih: 6, open: true}); }
    }

    /* ---------------- the round market's furniture (ROUND): the centrepiece (and a port's market cross), benches
       round it facing it, the notice board, the ring of stalls, booths and market carts each facing the middle with its
       goods stacked behind it and room for its trader, lamps round the rim, the square's old landmarks (the pillory,
       the gallows, the monument) out on the cobbles; the four streets' way in kept clear to the centrepiece. Chosen by
       hashes and geometry, not the town's stream, so the rest of the town is laid out the same whatever stands here */
    function roundSquare(){
      // (the way in kept clear from the rim to the centrepiece is a carriageway the width of a side street: a main street of
      // twice that opens onto the plaza, iq-m5-053, and the stalls stand either side of its way across)
      const [X, Y] = RC, R0 = RM.R, hw = SW_/2 + .4, Q = market, TAU = Math.PI*2;
      const onPlaza = (x, y) => { const i = at(x, y); return i >= 0 && street[i] === 4 && sky[i] && tiles[i] === T.FLOOR && !used[i] && !block[i]; };
      const offWay = (x, y) => { const dx = x + .5 - X, dy = y + .5 - Y; return Math.abs(dx) >= hw && Math.abs(dy) >= hw; };      // off the four streets' way in
      const clearOf = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (!onPlaza(xx, yy) || !offWay(xx, yy)) return false; return true; };
      const angDiff = (a, b) => { let d = Math.abs(a - b) % TAU; return d > Math.PI ? TAU - d : d; };
      const info = roundInfo = {c: [X, Y], R: R0, ring: RM.ring, hw, mw: SW_, stalls: [], crier: null, centre: null, cross: null, lamps: 0};
      // the best free spot for id between radii rMin and rMax, nearest the angle a0
      const spot = (id, v, rMin, rMax, a0) => { const [w, h] = footOf(id, v); let best = null;
        for (let y = Q.y; y + h <= Q.y + Q.h; y++) for (let x = Q.x; x + w <= Q.x + Q.w; x++){ const cx = x + w/2, cy = y + h/2, d0 = Math.hypot(cx - X, cy - Y);
          if (d0 < rMin || d0 > rMax || !clearOf(x, y, w, h) || PL.fits(id, x, y, v)) continue;
          const s = angDiff(Math.atan2(cy - Y, cx - X), a0) + Math.abs(d0 - (rMin + rMax)/2)*.04; if (!best || s < best.s) best = {x, y, s, v}; }
        return best; };
      const hk = (...a) => hashSeed('rm', P.id, ...a);
      PL.within({centre: [X, Y], tag: 'round market'}, () => {
        // the centrepiece in the middle, and a port's market cross on the far side of its fountain (it never hides it)
        const f = footOf(RM.centre, 0)[0], fr = f/2;
        info.centre = obj(RM.centre, Math.round(X - fr), Math.round(Y - fr), kind === 'capital' ? hashSeed(P.id) % 2 : 0);
        const crossA = -Math.PI*3/4;
        if (RM.cross){ const s = spot('cross', 0, fr + 1.6, fr + 2.6, crossA); if (s) info.cross = obj('cross', s.x, s.y, 0); }
        // benches round the centrepiece, on its diagonals, each facing it
        for (let k = 0; k < 4; k++){ const a = Math.PI/4 + k*Math.PI/2; if (info.cross && angDiff(a, crossA) < .5) continue; const s = spot('bench', 0, fr + 1.1, fr + 2, a) || spot('bench', 4, fr + 1.1, fr + 2, a) || spot('bench', 0, fr + 1.1, fr + 3.2, a) || spot('bench', 4, fr + 1.1, fr + 3.2, a); if (s) obj('bench', s.x, s.y, s.v); }      // (along or across the ring, a little further out where the rim's flags leave no room: none stood here before, iq-m5-068)
        // the notice board by the fountain, turned out to the crowd; the crier stands in front of it
        if (P.services.includes('board')){ const a = kind === 'capital' ? -Math.PI/2 - .55 : -Math.PI/2 + .55, s = spot('noticeboard', 0, fr + 1.1, fr + 2.4, a);
          if (s){ const b0 = obj('noticeboard', s.x, s.y, 0, {face: [X + (s.x + .5 - X)*4, Y + (s.y + .5 - Y)*4]}), bx = s.x, by = s.y;
            if (b0){ const [fx, fy] = DIRS[frontOf('noticeboard', b0.v)]; info.crier = [bx + .5 + fx*.9, by + .5 + fy*.9]; }
            const nm = nameFor('board'); rooms[nm.id] = {id: nm.id, name: nm.name, x: bx, y: by, w: 1, h: 1, service: 'board'}; bld.push({svc: 'board', id: nm.id, name: nm.name, x: bx - 1, y: by - 1, w: 3, h: 3, ix: bx - 1, iy: by - 1, iw: 3, ih: 3, open: true}); } }
        // the ring: n pieces in the four quarters between the streets, a walk's width between each, every one facing the
        // middle; its awning's colour never the same as the one beside it; a port's has its fish
        const SEQ = kind === 'capital' ? ['stall', 'booth', 'stall', 'marketcart', 'stall', 'booth', 'stall', 'marketcart', 'booth', 'stall', 'stall', 'marketcart']
          : ['stall', 'booth', 'marketcart', 'stall', 'stall', 'booth', 'marketcart', 'stall', 'booth', 'stall'];
        const LEN = {stall: 2, booth: 1, marketcart: 2}, LOOK = {0: 0, 1: 1, 2: 2, 4: 3}, per = [0, 0, 0, 0], gap = 1.5;
        for (let k = 0; k < RM.n; k++) per[k % 4]++;
        const base = hk('col') % 5; let prevG = -1, firstG = -1, k = 0;
        const pickG = (type, k, last) => { const fish = kind === 'port' && type === 'stall' && k % 3 === 0; for (let t = 0; t < 10; t++){ const g = fish && t === 0 ? 2 : (base + 2*k + t) % 5;
            if (type !== 'stall' && g === 3 || g === prevG || last && g === firstG) continue; return g; } return 0; };
        const placed = [], touches = (x, y, w, h) => placed.some(o => x <= o.x + o.w && o.x <= x + w && y <= o.y + o.h && o.y <= y + h);      // a walk's width between pieces
        for (let qd = 0; qd < 4; qd++){ const list = []; for (let j = 0; j < per[qd]; j++) list.push(SEQ[k + j]);
          const arc = list.reduce((s, t) => s + LEN[t], 0) + gap*(list.length - 1), mid = Math.PI/4 + qd*Math.PI/2; let along = -arc/2;
          for (const type0 of list){ const len = LEN[type0], g = pickG(type0, k, k === RM.n - 1), SL = stallLook(P, k, qd);
            // the place's own cloths, goods and shapes on the ring (iq-m5-269): a stall may be a trestle or a timber booth
            const type = type0 === 'stall' && SL && SL.model !== 'marketcart' ? SL.model : type0, own = SL && type0 !== 'marketcart' ? {goods: k % 3 === 1 ? identityOf(P).market.lead : g === 3 && type0 !== 'stall' ? 4 : g, cloth: Math.floor(SL.cloth/5)*5 + g} : null;
            const look = own ? stallV(false, own) : type0 === 'stall' ? g : LOOK[g]; k++; along += len/2;
            let got = null;
            for (const [nudge, dr] of [0, .06, -.06, .12, -.12, .18, -.18, .26, -.26, .34, -.34].flatMap(n => [[n, 0], [n, .8], [n, -.5]])){ const a = mid + along/RM.ring + nudge, px = X + Math.cos(a)*(RM.ring + dr), py = Y + Math.sin(a)*(RM.ring + dr);
              const rot = rotsToward(type, look, X - px, Y - py, [0, 1, 2, 3])[0], v = faced(look, rot), [w, h] = footOf(type, v);
              for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]){ const x = Math.round(px - w/2) + ox, y = Math.round(py - h/2) + oy;
                if (!clearOf(x, y, w, h) || touches(x, y, w, h) || rotsToward(type, look, X - x - w/2, Y - y - h/2, [0, 1, 2, 3])[0] !== rot) continue;      // as it stands, it still faces the middle best
                // room behind it for its trader (and its goods), on the plaza
                const [fx, fy] = DIRS[(frontOf(type, v))], back = []; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const bx = xx - fx, by = yy - fy; if ((bx < x || bx >= x + w || by < y || by >= y + h) && onPlaza(bx, by)) back.push([bx, by]); }
                if (!back.length) continue;
                const o = obj(type, x, y, v); if (!o){ continue; } got = {o, back, fx, fy, a}; break; }
              if (got) break; }
            along += len/2 + gap;
            if (!got) continue; prevG = g; if (firstG < 0) firstG = g;
            const {o, back, fx, fy, a} = got; placed.push(o); o.ring = true;
            // its trader's place behind the counter (kept clear), its goods beside them
            const [tx, ty] = back[hk('t', o.x, o.y) % back.length]; used[at(tx, ty)] = 1;
            const GOODS = [[['baskets', 0], ['crate', 2]], [['sacks', 0], ['baskets', 1]], [['barrelstack', 2], ['baskets', 2]], [['cratestack', 0], ['sacks', 2]], [['sacks', 1], ['barrelstack', 0]]][g];
            const side = [[tx + fy, ty - fx], [tx - fy, ty + fx]].concat(back.filter(([bx, by]) => bx !== tx || by !== ty));
            for (const [gx, gy] of side){ if (!clearOf(gx, gy, 1, 1) || placed.some(p => p !== o && gx <= p.x + p.w && p.x <= gx + 1 && gy <= p.y + p.h && p.y <= gy + 1)) continue;
              const [gt, gv] = GOODS[hk('g', o.x, o.y) % 2], gd = obj(gt, gx, gy, gv); if (gd){ placed.push(gd); break; } }
            const cx = o.x + o.w/2, cy = o.y + o.h/2, ext = (fx ? o.w : o.h)/2;
            info.stalls.push({type, look, g, x: o.x, y: o.y, w: o.w, h: o.h, a, front: [cx + fx*(ext + .7), cy + fy*(ext + .7)], back: [tx + .5, ty + .5], o}); } }
        // lamps round the rim, just past the kerb, off the streets' way in
        for (let k = 0; k < 8; k++){ const a = Math.PI/8 + k*Math.PI/4, px = X + Math.cos(a)*(R0 + .7), py = Y + Math.sin(a)*(R0 + .7);
          for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]){ const x = Math.floor(px) + ox, y = Math.floor(py) + oy; if (clearOf(x, y, 1, 1) && put('f_lamp', x, y)){ info.lamps++; break; } } }
        // the square's old landmarks, out on the cobbles between the rim and the houses
        const marks = kind === 'capital' ? [['monument', hk('m') % 3, -1.95], ['gallows', 0, -.4], ['pillory', 0, 2.3]] : [['monument', hk('m') % 3, -1.2], ['pillory', 0, 2.3]];
        for (const [id, v, a0] of marks){ const s = spot(id, v, R0 + 1.4, R0 + RM.m + 2, a0); if (s) obj(id, s.x, s.y, v); }
      });
      // the market: the whole plaza, its stalls and its ring
      const nm = nameFor('market'); rooms[nm.id] = {id: nm.id, name: `${P.name} market`, x: Q.x, y: Q.y, w: Q.w, h: Q.h, service: 'market'};
      bld.push({svc: 'market', id: nm.id, name: rooms[nm.id].name, x: Q.x, y: Q.y, w: Q.w, h: Q.h, ix: Q.x, iy: Q.y, iw: Q.w, ih: Q.h, open: true, round: true});
      // straw and the odd stain on the flags, where the stalls stand
      for (let y = Q.y; y < Q.y + Q.h; y++) for (let x = Q.x; x < Q.x + Q.w; x++){ const dd = Math.hypot(x + .5 - X, y + .5 - Y); if (dd < R0 - .6 && dd > RM.ring - 1.6 && !used[at(x, y)] && hashSeed('rq', P.id, x, y) % 17 === 0) decal(hashSeed('rq2', x, y) % 3 ? 'd_straw' : 'd_stain', x, y); }
    }
  }

  /* the Foot of the Unending (R10; the user, 1 Dec: "it should be well designed where heroes can sleep, and basically it
     becomes a small town in a camp format"): a camp-town at the tower's base for both climbs. Inside a palisade with its
     gate on the Ashgate road: the muster ground with the record stone (the camp's clearing), the way down to the Roots as a
     dark stair-mouth, the cook tent with its long tables, the guild's pavilion with beds and bedrolls, the Keepers' field
     hospital with its cots, the tower smith at a field forge, the market and the climbs board, the other guilds' pavilions
     on plots of their own (U6 brings their people), a well, privies, stores, the horse line, wagons, lanterns along the
     tracks and fires between the tents */
  function footTown(){ if (!campFoot) return; const F = campFoot, c0 = Math.floor(W/2);
    const g1 = F.spot(4, 3, true); if (g1) obj('delvemouth', g1.x, g1.y, 0);      // the Roots' stair-mouth, inside the palisade
    const gk = F.spot(10, 7, true); if (gk){ building(gk.x, gk.y, 10, 7, 'cook', {doors: 1, anySide: true}); footFurnish(gk.x, gk.y, 10, 7, 'cook'); }
    /* the other guilds' plots (the user's pick, 11 Dec: every climbing guild a plot, by its standing in the climbs): the three
       best a walled-round compound (their great tent in their own ways, two tents for their people, their banner, a fire,
       a rack of arms and a harness on its stand, their stores), the next five a camp (the great tent, banner and fire),
       the rest a tent and a banner. Which guild stands where is read at view time (footClimbers); a plot no guild holds
       keeps its plain canvas, a free company's */
    const TIER = [[0, 3, 10, 9], [3, 8, 7, 7], [8, UNEND_RIVALS, 3, 3]];
    for (const [k0, k1, pw, ph] of TIER) for (let k = k0; k < k1; k++){ const gp = F.spot(pw, ph, k < 3); if (!gp) break; const x = gp.x, y = gp.y;
      const tag = o => { if (o) o.climber = k; return o; }, face = (type, look, w) => faced(look, rotsToward(type, look, c0 - x - w/2, c0 - y - w/2, [0, 1, 2, 3])[0]);
      const tent = (tx, ty, j) => { const o = tag(obj('tent', tx, ty, j % 2 ? 4 : 0)); if (o){ o.v0 = o.v; o.v = (o.v & 4) | 1; } return o; };
      if (pw >= 7){ tag(obj('pavilion', x, y, face('pavilion', k % 2, 5))); tag(obj('bannerpole', x + 5, y + 5, 0)); put('campfire', x + (pw > 7 ? 2 : 6), y + (pw > 7 ? 7 : 1)); }
      else { tent(x, y, k); tag(obj('bannerpole', x + 2, y + 2, 0)); }
      if (pw > 7){ tent(x + 7, y, k); tent(x + 7, y + 3, k + 1); put('f_bench', x + 1, y + 7); put('f_bench', x + 3, y + 7);
        obj('weaponrack', x + 6, y + 7, k % 4) || put('f_rack', x + 6, y + 7); obj('armourstand', x + 7, y + 7, k % 4); obj('cratestack', x + 8, y + 6, k % 3) || put('icrate', x + 8, y + 6);
        for (let xx = x; xx < x + pw; xx += 2) if (xx !== x + 4) obj('fence', xx, y + ph - 1, 0); }
      footPlots.push({k, x, y, w: pw, h: ph, tier: pw > 7 ? 0 : pw > 3 ? 1 : 2}); }
    const gw = F.spot(2, 2, true); if (gw) obj('well', gw.x, gw.y, 0);
    for (const [ax, ay] of [[3, 3], [W - 5, 3]]){ const i = at(ax, ay); if (!F.taken[i] && !street[i]){ obj('privy', ax, ay, 0); obj('privy', ax + 1, ay, 0); F.taken[i] = 1; } }      // privies in the back corners
    const gs = F.spot(4, 3, false); if (gs) for (let y = gs.y; y < gs.y + 3; y++) for (let x = gs.x; x < gs.x + 4; x++) put(((x + y) % 3) ? 'icrate' : 'f_barrels', x, y);      // the stores
  }
  /* inside a tent of the Foot: the guild's beds in rows, the hospital's cots, the smith's forge, the cook tent's long tables */
  function footFurnish(x0, y0, w, h, sv){ const ix = x0 + 1, iy = y0 + 1, X1 = x0 + w - 2, Y1 = y0 + h - 2;
    if (sv === 'inn'){ for (let x = ix; x <= X1; x += 2){ put('f_bunk', x, iy); put(x % 4 === ix % 4 ? 'f_bunk' : 'f_bedroll', x, Y1); } put('ichest', X1, iy + 2); put('f_table', ix + 2, iy + 2); }
    else if (sv === 'temple'){ for (let x = ix; x <= X1; x += 2){ put('f_cot', x, iy); put('f_cot', x, Y1); } put('f_table', ix + 2, iy + 2); put('f_bucket', X1, iy + 2); }
    else if (sv === 'smithy'){ obj('fieldforge', ix, iy, 0); obj('anvil', ix + 2, iy + 2, 0); obj('quench', ix + 3, iy + 2, 0); put('f_rack', X1, iy); }
    else if (sv === 'cook'){ for (let y = iy + 1; y < Y1; y += 2) obj(FEAST_RUN[Math.min(8, Math.max(2, X1 - ix - 1))], ix + 1, y, 0); put('f_cookfire', ix, iy); obj('cookpot', X1, iy, 0); put('f_barrels', X1, Y1); } }
  /* a camp (a caravan's or an army's) or a travelling fair: tents round a clearing where two tracks cross, the open
     grounds (a stage and a ring at a fair, the horse lines at a camp), fires, wagons and banners */
  function campLayout(){
    const c = Math.floor(W/2), TW0 = (STREETW[kind] || STREETW.camp)[0], t0 = -Math.floor(TW0/2), t1 = t0 + TW0 - 1; midX = c - 1;      // the tracks TW0 wide (iq-m5-053: five), c + t0 .. c + t1
    for (let y = 1; y < H - 1; y++) for (let k = t0; k <= t1; k++){ open(c + k, y, FK.sand, true); street[at(c + k, y)] = 2; }
    for (let x = 1; x < W - 1; x++) for (let k = t0; k <= t1; k++){ open(x, c + k, FK.sand, true); street[at(x, c + k)] = 2; }
    const fair = kind === 'fair', cl = fair ? 6 : 4; market = {x: c - cl - 1, y: c - cl - 1, w: cl*2 + 3, h: cl*2 + 3};
    fill(market, FK.sand, true); for (let y = market.y; y < market.y + market.h; y++) for (let x = market.x; x < market.x + market.w; x++) street[at(x, y)] = 4;
    // how far each cell is from a track (tents want to face one)
    const dist = new Int16Array(W*H).fill(999), q = []; for (let i = 0; i < W*H; i++) if (street[i]){ dist[i] = 0; q.push(i); }
    for (let k = 0; k < q.length; k++){ const i = q[k], x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = at(x + dx, y + dy); if (j >= 0 && dist[j] > dist[i] + 1){ dist[j] = dist[i] + 1; q.push(j); } } }
    const taken = new Uint8Array(W*H);
    const free = (x, y, w, h) => { if (x < 2 || y < 2 || x + w > W - 2 || y + h > H - 2) return false; for (let yy = y - 1; yy <= y + h; yy++) for (let xx = x - 1; xx <= x + w; xx++){ const i = at(xx, yy); if (i < 0 || taken[i] || street[i] && (yy >= y && yy < y + h && xx >= x && xx < x + w)) return false; } return true; };
    const claim = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) taken[at(xx, yy)] = 1; };
    const spot = (w, h, near) => { let best = null; for (let t = 0; t < 140; t++){ const x = r.int(2, W - 2 - w), y = r.int(2, H - 2 - h); if (!free(x, y, w, h)) continue;
        let dm = 999; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) dm = Math.min(dm, dist[at(xx, yy)]);
        const sc = (dm <= 1 ? 0 : dm) + (near ? Math.hypot(x + w/2 - c, y + h/2 - c)*.15 : r()*2); if (!best || sc < best.sc) best = {x, y, sc}; }
      if (best) claim(best.x, best.y, w, h); return best; };
    const svcs = (P.services || []).concat(sigBuildings(P), P.blds || []);
    claim(market.x, market.y, market.w, market.h);
    if (P.foot){ campFoot = {spot, taken, free, claim};      /* the Unending's own foot in the back corner, the camp built up against it (the user's pick, 11 Dec) */
      if (obj('unendbase', 2, 2, 0)) claim(1, 1, 12, 12); }
    // the open grounds first
    if (svcs.includes('stage')){ const g0 = spot(8, 7, true); if (g0){ const S0 = {x: g0.x, y: g0.y, w: 8, h: 7}; fill(S0, FK.flag, true);
      for (let y = S0.y; y < S0.y + 3; y++) for (let x = S0.x + 1; x < S0.x + 7; x++) open(x, y, FK.plank, true);
      put('f_standard', S0.x + 1, S0.y); put('f_standard', S0.x + 6, S0.y); for (let y = S0.y + 4; y < S0.y + 7; y += 2) for (let x = S0.x; x < S0.x + 8; x += 2) put('f_bench', x, y); openRoom('stage', S0.x, S0.y, 8, 7); } }
    if (svcs.includes('arena')){ const g0 = spot(9, 9, false); if (g0){ const A = {x: g0.x, y: g0.y, w: 9, h: 9}; fill(A, FK.sand, true);
      for (let x = A.x; x < A.x + 9; x++){ obj('fence', x, A.y, 0); if (Math.abs(x - A.x - 4) > 1) obj('fence', x, A.y + 8, 0); }
      for (let y = A.y + 1; y < A.y + 8; y++){ obj('fence', A.x, y, 4); obj('fence', A.x + 8, y, 4); }
      put('f_standard', A.x + 1, A.y + 1); put('f_standard', A.x + 7, A.y + 1); put('f_dummy', A.x + 4, A.y + 3); openRoom('arena', A.x, A.y, 9, 9); } }
    if (!fair){ const g0 = spot(9, 4, false); if (g0){ for (let x = g0.x; x < g0.x + 9; x++) obj('fence', x, g0.y, 0);
      for (let k = 0; k < 4; k++) horses.push([g0.x + 1 + k*2 + .5, g0.y + 1.6]); obj('haystack', g0.x, g0.y + 2, 0); obj('trough', g0.x + 6, g0.y + 2, 0) || put('f_bucket', g0.x + 8, g0.y + 2);
      if (svcs.includes('stables')) openRoom('stables', g0.x, g0.y, 9, 4); } }
    // the market: stalls round the clearing, each a trader's stall in 3D facing its middle (the user, 30 Oct: a market
    // seen from all sides); the notice board on its edge. From here on everything with a front faces the clearing (the
    // booths, the carts, the small tents' doors) or, for a wagon, runs along its track (src/world/place.js)
    const cx = c, cy = c; let k = 0; PL.ctx = {centre: [c + .5, c + .5], tag: fair ? 'fair' : 'camp'};
    for (let y = market.y; y < market.y + market.h; y += 3) for (let x = market.x; x < market.x + market.w; x += 3){ if (Math.abs(x - cx) < 2 && Math.abs(y - cy) < 2) continue;
      if (street[at(x, y)] !== 4 || (x >= c + t0 && x <= c + t1) || (y >= c + t0 && y <= c + t1)) continue;
      if (fair || svcs.includes('market') || svcs.includes('tradepost')) { if (r() < .75){ const look = (k++ + x) % 4; obj('stall', x, y, [0, 1, 2, 4][look], {face: 'centre'}) || obj('booth', x, y, look, {face: 'centre'}) || put(['f_stall_r', 'f_stall_g', 'f_stall_b', 'f_stall_y'][look], x, y); } else obj('handcart', x, y, r.int(0, 7), {face: 'centre'}) || obj(x % 2 ? 'barrelstack' : 'cratestack', x, y, y % 3) || put(r.pick(['icrate', 'f_barrels', 'f_sacks']), x, y); } }
    { const rs = (fair && !P.foot && obj('maypole', cx, cy, 0)) || nearPut(P.foot ? 'recordstone' : fair ? 'f_cityflag' : 'campfire', cx, cy, 0, null, 1); if (P.foot && rs) openRoom('recordstone', Math.floor(rs.x), Math.floor(rs.y), 1, 1, 'The record stone'); }      /* (its name plate, tapped for the tower's records, the user, 2 Dec) */      /* (the Foot of the Unending's record stone in its muster ground, R10) */
    if (svcs.includes('market') || fair) openRoom('market', market.x, market.y, market.w, market.h, fair ? `${P.name} fairground` : 'Market');
    if (svcs.includes('board')){ const b0 = nearPut('noticeboard', market.x, market.y + market.h - 1, 0, {face: 'centre'}, 2) || nearPut('f_lectern', market.x, market.y + market.h - 1, 0, null, 2), bx = b0 ? Math.floor(b0.x) : market.x, by = b0 ? Math.floor(b0.y) : market.y + market.h - 1;
      openRoom('board', bx - 1, by - 1, 3, 3); rooms.board.x = bx; rooms.board.y = by; rooms.board.w = 1; rooms.board.h = 1; }
    // the tents: the services' big ones nearest the clearing, then the sleeping tents
    const big = svcs.filter(sv => !['market', 'stage', 'arena', 'board', 'stables', 'docks', 'fishmarket'].includes(sv));
    if (P.foot) footTown();
    for (const sv of big){ const fw = P.foot && FOOT_TENT[sv], w = fw ? fw[0] : r.int(6, 8), h = fw ? fw[1] : r.int(5, 6), g0 = spot(w, h, true); if (!g0) continue; const B = building(g0.x, g0.y, w, h, sv, {doors: 1, anySide: true});
      if (B && P.foot) footFurnish(g0.x, g0.y, w, h, sv);
      if (B && (sv === 'inn' || sv === 'tavern')){ const o = B.doors[0]; put('f_cookfire', o[0] + o[2]*2 + (o[3] ? 2 : 0), o[1] + o[3]*2 + (o[2] ? 2 : 0)); }
      if (B){ const o = B.doors[0], sx = o[0] + o[2] + (o[3] ? 1 : 0), sy = o[1] + o[3] + (o[2] ? 1 : 0), own = P.foot && sv === 'inn' && obj('bannerpole', sx, sy, 0); if (own) own.guild = true; else put('f_standard', sx, sy); } }      // (at the Foot, the guild's own pavilion flies its banner, 11 Dec)
    const nT = Math.max(6, Math.min(16, Math.round((P.pop || 24)/3)));
    for (let t = 0; t < nT; t++){ const kd = P.foot ? t % 5 : 0;      // the Foot's sleepers (the user, 2 Dec): ridge tents in their own cloths, round bell tents on their guys, lean-tos, wagons lived in
      if (kd === 3){ const g0 = spot(2, 2, false); if (g0 && obj('tent', g0.x, g0.y, 4 + r.int(0, 3))) continue; }
      if (kd === 4){ const g0 = spot(3, 2, false); if (g0 && (t % 2 ? obj('leanto', g0.x, g0.y, r.int(0, 3), {face: 'lane'}) : obj('wagon', g0.x, g0.y, r.int(0, 7), {face: 'lane'}))){ put(t % 2 ? 'f_bedroll' : 'campfire', g0.x + 2, g0.y + 1); continue; } }
      const w = r.int(4, 5), h = r.int(4, 5), g0 = spot(w, h, false); if (!g0) continue; building(g0.x, g0.y, w, h, 'home', {doors: 1, anySide: true}); }
    // fires between the tents, wagons on the edge, goods by the trading post, drill at a war camp
    for (let t = 0, n = 0; t < 200 && n < (fair ? 4 : 7); t++){ const x = r.int(3, W - 4), y = r.int(3, H - 4), i = at(x, y); if (taken[i] || street[i] || dist[i] > 3) continue; if (put('campfire', x, y)){ n++; taken[i] = 1; for (const [dx, dy] of [[1, 0], [0, 1]]) put(r.pick(['f_bench', 'f_woodpile', 'f_stool', 'f_bedroll']), x + dx*2, y + dy*2); } }
    for (let t = 0, n = 0; t < 300 && n < (fair ? 3 : 6); t++){ const x = r.int(2, W - 4), y = r.int(2, H - 4), i = at(x, y); if (taken[i] || street[i] || dist[i] < 2 || dist[i] > 6) continue;
      const kd = r(), o = obj(kd < .5 ? 'wagon' : kd < .75 ? 'haywain' : 'handcart', x, y, r.int(0, 7), {face: 'lane'}); if (o){ n++; for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++) taken[at(xx, yy)] = 1; } }
    for (let t = 0, n = 0; t < 200 && n < 10; t++){ const x = r.int(market.x - 3, market.x + market.w + 2), y = r.int(market.y - 3, market.y + market.h + 2), i = at(x, y); if (i < 0 || taken[i] || street[i]) continue; if (r() < .4 ? obj('cargo', x, y, r.int(0, 3)) : put(r.pick(['icrate', 'f_barrels', 'f_sacks', 'f_kegs']), x, y)) n++; }
    if (svcs.includes('barracks')){ const g0 = spot(7, 5, false); if (g0){ for (let x = g0.x; x < g0.x + 7; x += 2){ obj('dummy', x, g0.y + 1, (x - g0.x)/2 % 3) || put('f_dummy', x, g0.y + 1); obj('weaponrack', x, g0.y + 4, (x - g0.x)/2 % 4) || put('f_rack', x, g0.y + 4); } obj('target', g0.x + 6, g0.y + 2, 4) || put('f_butt', g0.x + 6, g0.y + 2); obj('bannerpole', g0.x, g0.y + 2, hashSeed(P.id) % 4); } }
    // small tents of their own between the big ones: ridge tents at a camp, round pavilions at a fair (iq-m5-029)
    for (let t = 0, n = 0; t < 16 && n < (fair ? 6 : 5); t++){ const g0 = spot(2, 2, fair); if (!g0) break; if (fair && n % 2 === 0 && obj('fairbooth', g0.x, g0.y, r.int(0, 3) | (n % 4 ? 4 : 0), {face: 'centre'})){ n++; continue; } if (obj('tent', g0.x, g0.y, (fair ? 4 : 0) + (fair ? r.int(0, 3) : r.pick([0, 0, 3, 1])))) n++; }      /* (a fair's booths between its round tents, prizes and a coconut shy, the user's 12 Dec ask) */
    PL.ctx = null;
    if (P.foot){ const pv = objs.filter(o => o.type === 'pavilion' && o.climber != null);      /* the tents by a visiting guild's pavilion in its colours (red cloth, laid again by liveryCloth at draw), iq-m5-352 */
      for (const o of objs){ if (o.type !== 'tent' || o.climber != null) continue; let best = null, bd = 81; for (const q of pv){ const dd = (o.x - q.x - 2)**2 + (o.y - q.y - 2)**2; if (dd < bd){ bd = dd; best = q; } } if (best){ o.climber = best.climber; o.v0 = o.v; o.v = (o.v & 4) | 1; } } }
    for (const x of [c + t0 - 2, c + t1 + 2]) nearPut('f_cityflag', x, H - 3, 0, null, 1);
    if (P.foot){      // the palisade round the Foot, its gate where the Ashgate road comes in (the south track), lanterns along the tracks
      const gate = x => x >= c + t0 && x <= c + t1;
      for (let x = 1; x < W - 1; x++){ if (!gate(x)) obj('palisade', x, H - 2, 0); if (x > 12) obj('palisade', x, 1, 0); }      // (run up to the tower's plinth at the back corner)
      for (let y = 2; y < H - 2; y++){ if (y > 12) obj('palisade', 1, y, 4); obj('palisade', W - 2, y, 4); }
      for (const x of [c + t0 - 1, c + t1 + 1]){ obj('gatebrazier', x, H - 3, 0); obj('bannerpole', x, H - 4, 0); }
      for (let k = 4; k < Math.max(W, H) - 4; k += 6){ obj('lanternpost', c + t1 + 1, k, 0); obj('lanternpost', k, c + t1 + 1, 0); } }
    // the ground round about
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (tiles[i] !== T.FLOOR || !sky[i] || street[i] || used[i]) continue; const h0 = hashSeed('c', P.id, x, y) % 1000;
      if (h0 < 14) put(snowy ? 'f_pine_snow' : ashy ? r.pick(['f_rubble', 'f_stump']) : fen ? 'f_reeds' : r.pick(['f_tree2', 'f_hay', 'f_weeds', 'f_stump']), x, y);
      if (snowy){ decal(h0 % 5 ? 'd_snow0' : 'd_snow1', x, y); } else if (ashy && h0 < 220) decal(h0 < 120 ? 'd_ash' : 'd_dirt', x, y); else if (fen && h0 < 90) decal(r.pick(['d_mud', 'd_mud', 'd_weeds']), x, y); else if (h0 < 40) decal(r.pick(['d_leaves', 'd_weeds', 'd_mud']), x, y); }
    for (let i = 0; i < W*H; i++) if (street[i] === 2 && tiles[i] === T.FLOOR && hashSeed('t', P.id, i) % 100 < 22) decal(snowy ? 'd_snow2' : 'd_mud', i % W, (i / W) | 0);      // the tracks, trodden to mud
  }
}

/* furniture by what a building is for: placed against the walls first, then in rows, keeping a way from the door */
function furnish(b, C){
  const {r, put, obj, deco, decals, props, PL} = C;
  const {ix, iy, iw, ih, svc} = b, X1 = ix + iw - 1, Y1 = iy + ih - 1, cx = ix + Math.floor(iw/2), cy = iy + Math.floor(ih/2);
  const back = (type, n) => { for (let k = 0; k < (n || 1); k++){ const x = ix + r.int(0, iw - 1); if (put(type, x, iy)) return true; } return false; };
  const any = (type, n) => { let ok = 0; for (let t = 0; t < (n || 1)*6 && ok < (n || 1); t++) if (put(type, ix + r.int(0, iw - 1), iy + r.int(0, ih - 1))) ok++; return ok; };
  const inObj = (type, x, y, v) => obj(type, x, y, v, {in: b});
  const anyObj = (type, n, v) => { let ok = 0; for (let t = 0; t < (n || 1)*8 && ok < (n || 1); t++) if (inObj(type, ix + r.int(0, iw - 1), iy + r.int(0, ih - 1), v == null ? r.int(0, 7) : v)) ok++; return ok; };
  const corners = [[ix, iy], [X1, iy], [ix, Y1], [X1, Y1]];
  const wallDeco = (types) => { let last = null; const own = TRADE_WALLS.has(svc), jars = own && !DISPLAY[svc]; if (own && !jars) types = types.filter(q => q !== 'ishelf' && !(q === 'iherbs' && svc === 'stables'));
    const hang = (t, f) => t === 'itorch' ? {type: t} : jars && t === 'ishelf' ? {type: 'wd_shelf', k: 'wd', v: [0, 2, 3][deco.length % 3], span: 1} : {type: t + f};           // along the back walls: spaced, never the same piece twice running (a trade's walls hold its own things, never a scholar's books, iq-m5-436)
    for (let x = ix; x <= X1; x += r.int(3, 4)){ const t = r.pick(types.filter(q => q !== last)); if (!t) continue; last = t; deco.push({c: x, r: iy - 1, face: 'L', ...hang(t, '_l')}); }
    for (let y = iy + 1; y <= Y1; y += r.int(3, 4)){ const t = r.pick(types.filter(q => q !== last)); if (!t) continue; last = t; deco.push({c: ix - 1, r: y, face: 'R', ...hang(t, '_r')}); } };
  const rows = (type, gapX, gapY, from) => { for (let y = iy + (from || 1); y < Y1; y += gapY) for (let x = ix + 1; x < X1; x += gapX) put(type, x, y); };
  /* iq-m5-068 (the user: "more furniture in towns and homes"): chairs turned to their table, pews to the altar, a home's
     dresser, wash stand, cooking pot and loom or spinning wheel; from the building's own stream (r2), so the rest of the
     town is laid out as before. seatAt: a seat at (x, y) facing (tx, ty); wallAt: a piece backed onto a wall, the first
     free cell of the list */
  const r2 = rng(hashSeed('furn68', svc, b.x, b.y, b.w, b.h)), wallCells = [];
  for (let x = ix; x <= X1; x++) wallCells.push([x, iy]); for (let y = iy + 1; y <= Y1; y++) wallCells.push([ix, y]);      // (the two back walls: the near ones are cut away, a dresser's back never turned to the eye)
  const seatAt = (type, x, y, tx, ty) => { const q = obj(type, x, y, r2.int(0, 3), {in: b, face: [tx + .5, ty + .5]}); if (!q) return null;      // (a seat that could only fit turned away from its table or altar is taken back out)
    const f = frontOf(type, q.v), [fx, fy] = DIRS[f], wx = tx + .5 - (q.x + q.w/2), wy = ty + .5 - (q.y + q.h/2), best = Math.max(...DIRS.map(([a, c]) => a*wx + c*wy));
    if (fx*wx + fy*wy < best - 1e-6){ if (PL) PL.undo(q); return null; } return q; };
  const wallAt = (type, cells) => { for (const [x, y] of cells) if (obj(type, x, y, r2.int(0, 3), {in: b, face: 'wall'})) return true; return false; };
  const lit = () => props.filter(p => (p.type === 'f_hearth' || p.type === 'f_stove') && p.x >= ix && p.x < X1 + 1 && p.y >= iy && p.y < Y1 + 1);
  const potBy = () => { for (const p of lit()){ const hx = Math.floor(p.x), hy = Math.floor(p.y); for (const [x, y] of [[hx + 1, hy], [hx - 1, hy], [hx, hy + 1]]) if (obj('cookpot', x, y, 0, {in: b})) return true; } return false; };
  /* the guild's chapter house (CQ5): one house of several rooms by its stage (sim/chapter.js CHAPTER_STAGE): the hall and
     its high table against the back wall, the steward's desk, the strongroom's box in its corner, bunks down the side; a
     chapel nook from stage II, a second bunk and the guild's arms; the long high table and its chairs at III */
  if (b.chapter){ const st = b.cstage || 1;
    (obj(st >= 3 ? 'longtable' : 'clothtable', cx, iy + 1, 0, {in: b}) || put('f_table', cx, iy + 1)); seatAt('chair', cx, iy, cx, iy + 1); seatAt('chair', cx - 1, iy + 2, cx, iy + 1) || put('f_stool', cx - 1, iy + 2); if (st >= 3) seatAt('chair', cx + 1, iy + 2, cx, iy + 1);
    put('f_desk', ix, iy) || put('f_table', ix, iy); seatAt('chair', ix + 1, iy, ix, iy) || put('f_stool', ix + 1, iy);
    obj('strongbox', X1, iy, 2, {in: b}) || put('ichest', X1, iy);
    wallAt('bunkbed', [[ix, Y1], [ix, Y1 - 1]]) || put('f_bunk', ix, Y1); if (st >= 2) wallAt('bunkbed', [[ix, Y1 - 2], [ix + 1, Y1]]) || put('f_bunk', ix + 1, Y1);
    if (st >= 2){ put('f_altar', X1, Y1) || put('f_candles', X1, Y1); put('f_candles', X1 - 1, Y1); }
    wallDeco(st >= 2 ? ['ibanner', 'itorch', 'ishelf'] : ['itorch', 'ishelf']); return; }
  switch (svc){
    case 'home': case 'store': {
      if (svc === 'store'){ for (let y = iy; y <= Y1; y += 2) for (let x = ix; x <= X1; x += 2) if (r() < .3) put(r.pick(['icrate', 'f_barrels', 'f_sacks', 'f_kegs']), x, y); wallDeco(['ishelf', 'itorch']); break; }
      const rich = (b.rich || !b.poor && iw*ih >= 20);
      put(b.poor ? 'f_bedroll' : r.pick(['f_bunk', 'f_cot']), ...r.pick(corners));
      if (iw >= 3 && ih >= 3){ put('f_table', cx, cy); seatAt('chair', cx - 1, cy, cx, cy) || put('f_stool', cx - 1, cy); if (r() < .6) (r2() < .5 && seatAt('chair', cx + 1, cy, cx, cy)) || put('f_stool', cx + 1, cy);
        if (ih >= 4 && r2() < .45) seatAt('chair', cx, cy + 1, cx, cy) || put('f_stool', cx, cy + 1); }      // chairs at the table (iq-m5-068)
      if (iw >= 4 && back(r.pick(['f_stove', 'f_hearth'])) && r() < .7){ const q = props[props.length - 1]; if (q && (q.type === 'f_stove' || q.type === 'f_hearth')) { delete q.light; q.unlit = true; } }      // a fire lit in about one home in three
      if (r2() < .7) potBy();      // the cooking pot by the hearth
      if (iw*ih >= 9 && r2() < (b.poor ? .2 : .6)) wallAt('dresser', r2.shuffle(wallCells.slice()));      // a dresser of plates
      if (r2() < (b.poor ? .3 : .5)) wallAt('washstand', r2.shuffle(wallCells.slice()));      // a basin and a jug
      { const t = hashSeed('trade68', b.x, b.y) % 5; if (t === 0) wallAt('loom', r2.shuffle(wallCells.slice())); else if (t === 1) wallAt('spinwheel', r2.shuffle(wallCells.slice())); }      // a weaver's loom, or a spinning wheel
      any(r.pick(['f_barrels', 'f_sacks', 'icrate', 'f_woodpile', 'f_bucket', 'ichest']), rich ? 2 : 1);
      if (rich){ any(r.pick(['f_planter', 'f_bookcase_l', 'f_candelabra']), 1); decals.push({c: cx, r: cy, type: 'd_rug'}); } else if (!b.poor && r2() < .5) decals.push({c: cx, r: cy + 1, type: 'd_rug'});
      if (b.poor) for (let k = 0; k < 2; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: r.pick(['d_straw', 'd_stain', 'd_mud'])});
      wallDeco(b.poor ? ['web', 'niche'] : ['ishelf', 'iherbs', 'niche']); break; }
    case 'inn': case 'tavern': case 'longhouse': {
      if (Math.max(iw, ih) >= 9 && Math.min(iw, ih) >= 7 && C.kind !== 'camp' && C.kind !== 'fair' && commonRoom(b, C, {seatAt, wallAt, potBy, lit, wallDeco, wallCells, r2})) break;      // a long common room (iq-m5-076)
      back('f_hearth'); back('f_kegs'); put('f_barrels', X1, iy); put('f_candelabra', ix, iy);
      if (svc === 'longhouse') for (let x = ix + 2; x < X1 - 1; x += 4) put('f_hearth', x, cy);
      rows('f_table', 3, 3, 2); for (let y = iy + 2; y < Y1; y += 3) for (let x = ix + 1; x < X1; x += 3){ (r2() < .55 && seatAt('chair', x - 1, y, x, y)) || put('f_stool', x - 1, y); put('f_stool', x + 1, y); put('f_bench', x, y + 1); }      // (a chair turned to the table on one side, iq-m5-068)
      if (svc === 'inn') for (const [x, y] of corners.slice(2)) put('f_bunk', x, y);
      potBy();      // the pot on the fire's side (iq-m5-068)
      for (const p of lit()){ const hx = Math.floor(p.x), hy = Math.floor(p.y); if (seatAt('hx_hearthbench', hx, hy + 2, hx, hy) || seatAt('hx_hearthbench', hx - 1, hy + 2, hx, hy)) break; }      // a backless bench drawn up to the hearth (a settle there showed the room its boards, 437)
      wallDeco(['itorch', 'ibanner', 'ishelf']); decals.push({c: cx, r: cy, type: 'd_straw'}); break; }
    case 'smithy': case 'forge': {
      put('iforge', ix, iy) || back('iforge'); put('ianvil', cx, cy); if (svc === 'forge'){ put('iforge', X1, iy); put('ianvil', cx + 2, cy); put('brazier', ix, Y1); }
      put('f_rack', X1, Y1) || any('f_rack'); any('f_barrels'); any('f_woodpile'); put('brazier', X1, iy + 1);
      for (let k = 0; k < 3; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_ash'});
      if (iw*ih >= 80) put('f_quench', cx + 1, cy + 1) || put('f_quench', cx - 1, cy + 1);      // (iq-m5-143: the quench tub by the anvil in a smithy big enough for it)
      wallDeco(['iswords', 'itorch', 'chains']); break; }
    case 'armoury': {       // an armourer's: suits on their stands, racks of blades, the anvil and a small hearth for fitting
      for (let x = ix; x <= X1; x += 2) ((x - ix)/2 % 2 === 0 && inObj('suitstand', x, iy, suitLook(C.P, x))) || inObj('armourstand', x, iy, (x - ix)/2 % 3) || put('istand', x, iy);      /* (a full harness every other stand, iq-m5-273) */ put('ianvil', cx, cy + 1); put('brazier', X1, cy + 1); put('f_rack', ix, Y1); put('f_rack', X1, Y1); anyObj('dressform', 1, 3); put('f_desk', cx - 1, Y1 - 1);
      wallDeco(['iswords', 'ibanner', 'itorch']); break; }
    case 'temple': case 'shrine': {
      put('f_altar', cx, iy) || back('f_altar'); put('f_candelabra', cx - 2, iy); put('f_candelabra', cx + 2, iy);
      if (svc === 'temple'){ for (let y = iy + 3; y < Y1; y += 2) for (const x of [cx - 3, cx + 2]){ if (!seatAt('pew', x, y, x + .5, iy)){ put('f_bench', x, y); put('f_bench', x + 1, y); } } put('statue', ix, Y1); put('statue', X1, Y1);      // pews turned to the altar (iq-m5-068)
        for (let y = iy + 1; y <= Y1; y++) decals.push({c: cx, r: y, type: 'd_runner', pal: 'crimson'}); }      /* (one runner up the nave to the altar, painted into the floor: view/carpet.js, iq-m5-320) */
      else put('f_fern', X1, Y1);
      wallDeco(['icross', 'ibanner', 'itapestry']); break; }
    case 'arms': case 'barracks': {
      if (svc === 'arms'){ rows('f_dummy', 3, 3, 2); put('f_butt', X1, cy); put('f_rack', ix, Y1); }
      else { for (let x = ix; x <= X1; x += 2) put('f_bunk', x, iy); put('f_table', cx, cy + 1); seatAt('chair', cx - 1, cy + 1, cx, cy + 1) || put('f_stool', cx - 1, cy + 1); seatAt('chair', cx + 1, cy + 1, cx, cy + 1); inObj('weaponrack', X1, Y1, 4) || put('f_rack', X1, Y1); }
      anyObj('armourstand', 1, 0) || any('istand'); wallDeco(['iswords', 'ibanner', 'itorch']); break; }
    case 'library': {
      for (let x = ix; x <= X1; x += 2) put('f_bookcase_l', x, iy); rows('f_desk', 3, 3, 2); for (let y = iy + 2; y < Y1; y += 3) for (let x = ix + 1; x < X1; x += 3) seatAt('chair', x, y + 1, x, y); put('f_lectern', X1, Y1);      /* a chair at each desk, iq-m5-068 */
      put('f_globe', ix, Y1); put('f_candelabra', cx, Y1);
      wallDeco(['ishelf', 'itapestry']); break; }
    case 'manor': case 'castle': case 'seathall': {
      put(svc === 'manor' ? 'f_hearth' : 'f_throne', cx, iy); put('f_standard', cx - 2, iy); put('f_standard', cx + 2, iy);
      for (let y = iy + 3; y < Y1 - 1; y += 2) { put('f_table', cx - 1, y); put('f_table', cx + 1, y); seatAt('chair', cx - 2, y, cx - 1, y) || put('f_bench', cx - 2, y); seatAt('chair', cx + 2, y, cx + 1, y) || put('f_bench', cx + 2, y); }      // (chairs at the tables, iq-m5-068)
      for (const [x, y] of corners) svc === 'castle' ? put('statue', x, y) : inObj('pot', x, y, (x + y) % 4) || put('f_planter', x, y);
      if (svc === 'castle') for (let y = iy + 2; y < Y1; y += 3){ put('ipillar', ix + 1, y); put('ipillar', X1 - 1, y); }
      put('f_candelabra', ix, cy); put('f_candelabra', X1, cy);
      for (let y = iy + 1; y <= Y1; y++) decals.push({c: cx, r: y, type: 'd_runner', pal: svc === 'manor' ? 'madder' : 'royal'});
      wallDeco(['itapestry', 'ibanner', 'itorch']); break; }
    case 'guild': {
      put('f_maptable', cx, cy); put('f_standard', cx - 2, iy); put('f_standard', cx + 2, iy); put('ichest', X1, iy); put('f_table', ix + 1, Y1 - 1); seatAt('chair', ix + 2, Y1 - 1, ix + 1, Y1 - 1) || put('f_stool', ix + 2, Y1 - 1); seatAt('chair', ix + 1, Y1 - 2, ix + 1, Y1 - 1); anyObj('weaponrack', 1, 2) || any('f_rack'); anyObj('pot', 1, 1);
      wallDeco(['ibanner', 'iswords', 'itorch']); break; }
    case 'stables': {
      for (let x = ix; x <= X1; x += 2) put('f_fence_v', x, iy + 1); any('f_hay', 2); any('f_bucket'); any('f_sacks'); anyObj('handcart', 1);
      for (let k = 0; k < 4; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'});
      wallDeco(['itorch', 'iherbs']); break; }
    case 'apothecary': case 'jeweller': {
      if (svc === 'apothecary'){ back('f_apothecary'); put('f_desk', cx, cy); any('f_planter'); put('f_candelabra', X1, Y1); wallDeco(['iherbs', 'itorch']); }      /* (herbs, no shelf of books: the bottles stand on its shelves, iq-m5-273) */
      else { put('f_desk', cx, cy); put('istand', ix, iy); put('ichest', X1, iy); put('f_gold', X1, Y1); put('f_candelabra', ix, Y1); wallDeco(['ishelf', 'itapestry']); }
      break; }
    case 'tailor': {         // bolts of cloth on the table, dress forms, the cutting desk
      inObj('clothtable', cx, iy, 0) || anyObj('clothtable', 1, 0); for (let k = 0; k < 3; k++) inObj('dressform', ix + k*2, Y1, k) || anyObj('dressform', 1, k + 1);
      put('f_desk', X1, cy); put('f_stool', X1 - 1, cy); put('ichest', X1, iy); put('f_candelabra', ix, iy); wallAt('loom', wallCells.slice().reverse()); wallAt('spinwheel', r2.shuffle(wallCells.slice()));      // (the loom and the wheel, iq-m5-068)
      wallDeco(['ishelf', 'itapestry']); break; }
    case 'bakery': {         // the oven against the back wall, racks of loaves, flour sacks, the kneading table
      inObj('oven', ix + 1, iy, 0) || anyObj('oven', 1, 0); inObj('breadrack', X1, iy, 0) || anyObj('breadrack', 1, 0); anyObj('breadrack', 1, 0);
      put('f_table', cx, cy + 1); put('f_sacks', ix, Y1); put('f_sacks', X1, Y1); put('f_barrels', ix, cy + 1); put('f_woodpile', X1 - 1, iy);
      for (let k = 0; k < 3; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'});
      wallDeco(['ishelf', 'iherbs']); break; }
    case 'bank': {           // a counting house: the counter across the room, strongboxes behind it, ledgers
      for (let x = ix + 1; x < X1; x++) inObj('counter', x, iy + 2, 0); for (let x = ix; x <= X1; x += 2) inObj('strongbox', x, iy, 0);
      put('f_gold', X1, iy + 1); put('f_desk', ix, Y1); put('f_desk', X1, Y1); put('f_candelabra', cx, Y1); put('f_bench', cx - 1, Y1);
      decals.push({c: cx, r: Y1, type: 'd_rug'}); wallDeco(['itapestry', 'ibanner']); break; }
    case 'spa': {            // warm pools between columns, steam, towels, the massage table and sauna benches
      const pw = Math.min(2, Math.floor((iw - 2)/2)); inObj('spapool', cx - 1, cy - 1, 0) || anyObj('spapool', 1, 0);
      for (const [x, y] of corners) inObj('column', x, y, 0);
      put('f_sauna_bench', ix + 1, iy); put('f_massage', X1 - 1, Y1); put('f_towels', X1, cy); put('f_fern', ix, cy); put('f_spa_candles', cx, Y1); put('f_spa_bucket', ix + 1, Y1);
      for (let y = iy; y <= Y1; y++) for (let x = ix; x <= X1; x++) decals.push({c: x, r: y, type: 'd_spatile'});      /* (one tiled floor, laid as one pale floor-cloth: view/carpet.js BATH_PAL, iq-m5-321) */
      break; }
    case 'bathhouse': {
      back('f_stove'); rows('f_tub', 3, 3, 2); put('f_sauna_bench', ix, Y1); put('f_massage', X1, Y1); put('f_towels', X1, iy); put('f_fern', ix, iy);
      for (let y = iy; y <= Y1; y++) for (let x = ix; x <= X1; x++) decals.push({c: x, r: y, type: 'd_spatile'});      /* (one tiled floor, laid as one pale floor-cloth: view/carpet.js BATH_PAL, iq-m5-321) */
      break; }
    case 'tradepost': {       // a trading post: a long counter, crates and bales from far away, rugs and odd wares on show
      for (let x = ix + 1; x < X1; x++) put('f_desk', x, iy + 1); put('f_gold', X1, iy); put('ichest', ix, iy);
      for (let y = iy + 3; y < Y1; y += 2) for (let x = ix; x <= X1; x += 2) put(r.pick(['icrate', 'f_sacks', 'f_barrels', 'f_kegs', 'istand', 'f_globe', 'f_planter']), x, y);
      decals.push({c: cx, r: cy + 1, type: 'd_rug'}); put('f_candelabra', X1, Y1);
      wallDeco(['ishelf', 'itapestry', 'ibanner']); break; }
    case 'poorhouse': {
      for (let y = iy; y <= Y1; y += 2) for (let x = ix; x <= X1; x += 2) if (!(x === cx && y === cy)) put(r() < .6 ? 'f_bedroll' : 'f_cot', x, y); back('f_stove'); any('f_bucket');
      wallDeco(['niche', 'web']); break; }
    // the signatures' own (iq-m5-042): open to view only while the Company is in them, like every closed building
    case 'fishhall': {       // the night fish market's hall: rows of iced slabs with the catch, crates and barrels, lamps
      for (let y = iy + 1; y < Y1; y += 2) for (let x = ix + 1; x < X1; x += 3) inObj('fishslab', x, y, ((x - ix - 1)/3 + (y - iy - 1)) % 6) || put('f_table', x, y);      /* (six catches, no two alike side by side, iq-m5-436) */
      put('f_barrels', ix, iy); put('f_barrels', X1, iy); put('icrate', ix, Y1); put('f_kegs', X1, Y1); put('f_candelabra', cx, iy);
      for (let k = 0; k < 4; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_puddle'});
      wallDeco(['itorch', 'ishelf']); break; }
    case 'weirs': {          // the weir-keepers' house: traps, nets on the rack, the smoking hearth, the day's eels in barrels
      inObj('eeltrap', ix, iy, 0) || put('f_sacks', ix, iy); inObj('eeltrap', X1, iy, 1) || put('f_sacks', X1, iy); back('f_hearth'); put('f_rack', ix, Y1); put('f_barrels', X1, Y1);
      put('f_table', cx, cy); put('f_stool', cx - 1, cy); put('f_bucket', cx + 1, cy + 1); wallDeco(['iherbs', 'itorch']); break; }
    case 'taleroom': {       // the Drowned Lantern's tale room: the teller's bench under the lantern, benches for the room, the fire
      back('f_hearth'); put('f_bench', cx, iy + 1); put('f_candelabra', cx - 1, iy); put('f_candelabra', cx + 1, iy);
      for (let y = iy + 3; y <= Y1; y += 2) for (let x = ix; x <= X1; x += 2) put('f_bench', x, y);
      put('f_kegs', X1, iy); decals.push({c: cx, r: iy + 2, type: 'd_rug'}); wallDeco(['ibanner', 'itorch', 'ishelf']); break; }
    case 'parlour': {        // the travellers' parlour: the fire and its settle, a table, books and a globe for the learned guest
      back('f_hearth'); put('f_bench', cx, cy); put('f_table', cx, cy + 1); put('f_stool', cx - 1, cy + 1); put('f_bookcase_l', ix, iy); put('f_candelabra', X1, iy); put('f_globe', X1, Y1);
      decals.push({c: cx, r: cy, type: 'd_rug'}); wallDeco(['itapestry', 'ishelf', 'itorch']); break; }
    case 'barn': {           // the harvest barn: hay, a rick, the long table for Harvest Home's supper, sacks of grain
      any('f_hay', 3); anyObj('haystack', 1, 0); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_bench', cx - 1, cy + 1); put('f_bench', cx, cy + 1);
      put('f_sacks', ix, iy); put('f_sacks', X1, iy); put('f_barrels', X1, Y1); put('f_candelabra', ix, Y1);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['iherbs', 'itorch']); break; }
    // part 2 (iq-m5-043): the deep seam's pithead (the shaft head with its windlass, ore tubs, the captain's tally table, picks
    // and lamps), the hunt lodge (its hearth, the long table, pelts on the game pole, spears racked); the King's tiltyard
    // is open ground (lists(), round 6)
    case 'pithead': {
      put('f_minehead', cx, iy + 1) || put('f_well', cx, iy + 1); inObj('orecart', ix, cy, 4) || put('f_orecart', ix, cy); put('f_table', X1 - 1, Y1); put('f_stool', X1 - 2, Y1); put('f_rack', X1, iy); put('f_barrels', ix, Y1); any('icrate', 2); any('f_sacks', 1);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: r.pick(['d_rubble', 'd_stain', 'd_crack'])}); wallDeco(['itorch', 'ishelf', 'chains']); break; }
    case 'lodge': {
      back('f_hearth'); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_bench', cx - 1, cy + 1); put('f_bench', cx, cy + 1); inObj('gamepole', X1, iy, 0) || put('f_rack', X1, iy); put('f_rack', ix, iy);
      put('f_barrels', X1, Y1); put('f_sacks', ix, Y1); decals.push({c: cx, r: cy - 1, type: 'd_rug'}); wallDeco(['iswords', 'itorch', 'ibanner']); break; }
    // the second batch (iq-m5-047): the Hall of Petitions (the throne at the back, the herald's lectern, rows of benches with
    // an aisle to the throne), the shipwrights' hall (timbers, the steamer, sawdust), the Anvil Hall (three anvils and their
    // fires, the judges' table), the saga-house (the skald's stool by the fire, benches, the boards on the walls), the stilt-
    // makers' loft (stilts racked, the bench), the boathouse (a boat on its rack, oars, a barrel of tar), the watch hut (a
    // fire, a stool, the lantern), the colt barn (hay, water, tack), the causeway-keeper's cottage, the burners' bothy,
    // the herders' fold, the lifeboat house (oars, ropes, cork jackets), a church house (the long table, the ale) and a
    // prize ring (the roped ring, benches for the crowd)
    case 'courthall': {
      back('f_throne'); put('f_lectern', cx, iy + 2) || put('f_desk', cx, iy + 2); put('f_candelabra', ix, iy); put('f_candelabra', X1, iy);
      for (let y = iy + 4; y <= Y1; y += 2) for (let x = ix; x <= X1; x += 2) if (Math.abs(x - cx) > 0) put('f_bench', x, y);
      decals.push({c: cx, r: iy + 1, type: 'd_rug'}); decals.push({c: cx, r: cy + 1, type: 'd_rug'}); wallDeco(['ibanner', 'itapestry', 'itorch']); break; }
    case 'shipwrights': {
      any('f_beam', 3); any('f_woodpile', 2); put('f_table', X1, Y1); put('f_stool', X1 - 1, Y1); put('f_barrels', ix, Y1); put('f_rack', X1, iy); put('f_kegs', ix, iy);
      for (let k = 0; k < 6; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch', 'ishelf']); break; }
    case 'anvilhall': {
      for (const x of [ix + 1, cx, X1 - 1]){ inObj('anvil', x, cy, 1) || put('ianvil', x, cy); put('brazier', x, iy); }
      put('f_table', cx, Y1); put('f_stool', cx - 1, Y1); put('f_stool', cx + 1, Y1); put('f_barrels', ix, Y1); put('f_kegs', X1, Y1);
      for (let k = 0; k < 4; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: r.pick(['d_stain', 'd_crack'])}); wallDeco(['iswords', 'itorch', 'ishelf']); break; }
    case 'sagahouse': {
      back('f_hearth'); put('f_stool', cx, iy + 1); for (let y = iy + 3; y <= Y1; y += 2) for (let x = ix; x <= X1; x += 2) put('f_bench', x, y); put('f_kegs', X1, iy);
      decals.push({c: cx, r: iy + 2, type: 'd_rug'}); wallDeco(['ibanner', 'iswords', 'itorch']); break; }
    case 'stiltloft': {
      put('f_rack', ix, iy); put('f_rack', X1, iy); put('f_bench', cx, cy); put('f_table', cx, cy + 1); any('f_woodpile', 1); put('f_bucket', X1, Y1);
      for (let k = 0; k < 3; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch', 'ishelf']); break; }
    case 'boathouse': case 'lifeboathouse': {
      inObj('skiff', ix, cy, faced(svc === 'boathouse' ? 2 : 1, 0)) || put('f_bench', ix, cy); put('f_rack', X1, iy); put('f_rack', ix, iy); put('f_barrels', X1, Y1); put('f_sacks', ix, Y1);
      wallDeco(['itorch', 'ishelf']); break; }
    case 'watchhut': case 'wisphouse': case 'bothy': {
      back('f_hearth'); put('f_stool', cx, cy); put(svc === 'bothy' ? 'f_bedroll' : 'f_table', X1, Y1); put(svc === 'bothy' ? 'f_woodpile' : 'f_candles', ix, Y1);
      wallDeco(svc === 'wisphouse' ? ['iherbs', 'itorch'] : ['itorch']); break; }
    case 'coltbarn': case 'fold': {
      any('f_hay', 3); inObj('trough', ix, cy, 0) || put('f_bucket', ix, cy); put('f_rack', X1, iy); put('f_sacks', X1, Y1);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['iherbs', 'itorch']); break; }
    case 'churchhouse': {
      back('f_hearth'); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_bench', cx - 1, cy + 1); put('f_bench', cx, cy + 1); put('f_kegs', ix, iy); put('f_barrels', X1, iy); put('f_candelabra', X1, Y1);
      decals.push({c: cx, r: cy, type: 'd_rug'}); wallDeco(['ibanner', 'itorch']); break; }
    case 'prizebooth': {
      for (const [x, y, v] of [[cx - 1, cy - 1, 0], [cx + 1, cy - 1, 0], [cx - 1, cy + 1, 0], [cx + 1, cy + 1, 0]]) inObj('ringrope', x, y, v);
      put('f_bench', ix, Y1); put('f_bench', X1, Y1); put('f_kegs', X1, iy); for (let k = 0; k < 4; k++) decals.push({c: cx - 1 + r.int(0, 2), r: cy - 1 + r.int(0, 2), type: 'd_straw'}); break; }
    case 'fortune': {        // the fortune-teller's tent: her table and the client's stool, candles, the crystal on its stand
      put('f_table', cx, cy); put('f_stool', cx - 1, cy); put('f_stool', cx + 1, cy); put('f_candles', cx, cy - 1); put('f_globe', ix, iy); decals.push({c: cx, r: cy, type: 'd_rug'}); break; }
    // the new districts' buildings (round 6, sim/districts.js)
    case 'mcompanies': { inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_bench', cx - 1, cy + 1); put('f_bench', cx, cy + 1); put('f_desk', ix, iy) || any('f_desk'); put('ichest', X1, iy); put('f_globe', X1, Y1) || any('f_bookcase_l');
      put('f_candelabra', ix, Y1); decals.push({c: cx, r: cy, type: 'd_rug'}); wallDeco(['ibanner', 'itapestry', 'itorch']); break; }
    case 'glassworks': { put('iforge', ix, iy) || back('iforge'); put('iforge', X1, iy); put('brazier', cx, cy); any('icrate', 2); put('f_rack', X1, Y1); any('f_barrels');
      for (let k = 0; k < 3; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_ash'}); wallDeco(['ishelf', 'itorch']); break; }
    case 'chandlery': { for (let y = iy; y <= Y1; y += 2) for (let x = ix; x <= X1; x += 2) if (r() < .25) put(r.pick(['icrate', 'f_barrels', 'f_sacks', 'f_kegs']), x, y); put('f_table', cx, Y1) || any('f_table'); wallDeco(['ishelf', 'itorch', 'iherbs']); break; }
    case 'ropewalk': { for (let x = ix + 1; x < X1; x += 3) put(x % 2 ? 'f_barrels' : 'f_sacks', x, cy); put('f_rack', ix, iy); put('f_rack', X1, iy); any('f_bench'); for (let k = 0; k < 4; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch', 'ishelf']); break; }
    case 'assayhouse': { put('iforge', ix, iy) || back('iforge'); put('f_desk', cx, cy) || put('f_table', cx, cy); put('f_stool', cx - 1, cy); put('ichest', X1, iy); put('f_candelabra', X1, Y1); any('f_bookcase_l'); wallDeco(['ishelf', 'itorch']); break; }
    case 'bellfoundry': { put('iforge', ix, iy) || back('iforge'); put('iforge', X1, iy); put('ianvil', cx, cy); put('brazier', ix, Y1); any('f_barrels'); any('f_woodpile');
      for (let k = 0; k < 4; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: r.pick(['d_ash', 'd_rubble'])}); wallDeco(['itorch', 'ishelf', 'chains']); break; }
    case 'meadhall': { back('f_hearth'); for (let x = ix + 2; x < X1 - 1; x += 4) put('f_hearth', x, cy); rows('f_table', 3, 3, 2); put('f_kegs', ix, iy); put('f_kegs', X1, iy); put('f_barrels', X1, Y1);
      wallDeco(['ibanner', 'itorch', 'iswords']); decals.push({c: cx, r: cy, type: 'd_straw'}); break; }
    case 'tannery': { for (let x = ix + 1; x < X1; x += 3) put('f_tub', x, cy) || put('f_barrels', x, cy); put('f_rack', ix, iy); put('f_rack', X1, iy); any('f_sacks'); for (let k = 0; k < 4; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: r.pick(['d_stain', 'd_mud'])}); wallDeco(['itorch', 'iherbs']); break; }
    // the third batch (iq-m5-189): each building fitted for its trade
    case 'rollsroom': {        // the rolls room: shelves of rolls and chained ledgers, the long table under the lantern, the keeper's desk
      for (let x = ix; x <= X1; x += 2) put(x % 4 ? 'f_bookcase_r' : 'f_bookcase_l', x, iy); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_bench', cx - 1, cy + 1); put('f_bench', cx, cy + 1);
      put('f_desk', X1, Y1) || any('f_desk'); put('f_stool', X1 - 1, Y1); put('f_lectern', ix, Y1); put('f_candelabra', cx, cy - 1); decals.push({c: cx, r: cy, type: 'd_rug'}); wallDeco(['ishelf', 'itapestry']); break; }
    case 'ragcourt': {         // the Rag Court: the king's crate at the back by the fire, bedrolls, stools, a bucket
      back('f_hearth'); put('icrate', cx, iy + 1); any('f_bedroll', 2); any('f_stool', 2); put('f_bucket', ix, Y1); put('f_sacks', X1, Y1);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['niche', 'iherbs']); break; }
    case 'smackhouse': case 'bellhut': case 'driftstore': {      // the waterside sheds: nets and gear on racks, a table, salvage and catch
      put('f_rack', ix, iy); put('f_rack', X1, iy); put('f_bench', cx, cy); put('f_table', cx, cy + 1); any(svc === 'driftstore' ? 'f_woodpile' : 'f_barrels', 2); any(svc === 'driftstore' ? 'icrate' : 'f_sacks', 1);
      for (let k = 0; k < 3; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch', 'ishelf']); break; }
    case 'customhouse': {      // the Customs House: the officer's desk and strongbox, the seized goods, the lantern for the shore
      put('f_desk', cx, iy + 1) || any('f_desk'); put('f_stool', cx, iy + 2); inObj('strongbox', X1, iy, 0) || put('ichest', X1, iy); put('f_rack', ix, iy); any('icrate', 2); any('f_barrels', 1); put('f_candelabra', ix, Y1);
      wallDeco(['ibanner', 'ishelf', 'itorch']); break; }
    case 'cuttershall': {      // the Cutters' Hall: a row of cutting benches under the windows, the master's desk, the stones' chest
      for (let x = ix + 1; x < X1; x += 2) inObj('cutwheel', x, iy, 0) || put('f_desk', x, iy); put('f_desk', cx, Y1); put('f_stool', cx - 1, Y1); put('ichest', X1, Y1); put('f_candelabra', ix, Y1);
      decals.push({c: cx, r: cy, type: 'd_rug'}); wallDeco(['ishelf', 'itorch']); break; }
    case 'furnacehouse': {     // the great furnace: its hearths, the ladles and moulds, the anvil, charcoal
      put('iforge', ix, iy) || back('iforge'); put('iforge', X1, iy); put('brazier', cx, iy + 1); put('ianvil', cx, cy + 1); any('f_woodpile', 2); any('f_barrels', 1);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: r.pick(['d_ash', 'd_rubble'])}); wallDeco(['itorch', 'chains']); break; }
    case 'barhouse': {         // the bar house: the fire, the bar book's desk under the window, the spare chain and pins, the night bell's bench
      back('f_hearth'); put('f_desk', X1, iy + 1) || any('f_desk'); put('f_stool', X1 - 1, iy + 1); put('f_rack', ix, iy); put('f_bench', ix + 1, Y1); put('icrate', X1, Y1); any('f_barrels'); put('f_candelabra', cx, iy + 1); wallDeco(['itorch', 'ishelf']); break; }
    case 'mustertower': {      // the muster tower: the old garrison's arms on their racks, the muster roll, the masons' plans on the table, the watch's bunks
      back('f_hearth'); put('f_rack', ix, iy); put('f_rack', X1, iy); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_stool', cx, cy + 1); put('f_desk', X1, cy) || any('f_desk'); any('f_barrels'); put('f_candelabra', ix, Y1); wallDeco(['itorch', 'ishelf']); break; }
    case 'herdhall': {         // the herd hall: the hearth at one end and straw and hay for the goats at the other, picks and barrow boards racked, the long table
      back('f_hearth'); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_stool', cx, cy + 1); put('f_rack', ix, iy); any('f_hay', 2); any('f_bucket'); put('f_bench', ix + 1, Y1); put('f_candelabra', X1, iy);
      for (let k = 0; k < 4; k++) decals.push({c: X1 - r.int(0, 2), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch', 'ishelf']); break; }
    case 'longgallery': {      // the long gallery: portraits the length of the wall, a waxed floor with a rug down it, benches to look from, the painter's table
      back('f_hearth'); put('f_desk', X1, iy + 1) || any('f_desk'); put('f_stool', X1 - 1, iy + 1); put('f_bench', cx - 1, cy + 1); put('f_bench', cx + 1, cy + 1); put('f_candelabra', ix, iy); put('f_candelabra', X1, Y1); put('f_rack', ix, Y1);
      for (let k = ix + 1; k < X1; k += 2) decals.push({c: k, r: cy, type: 'd_rug'}); wallDeco(['wd_panel', 'itorch', 'ishelf']); break; }
    case 'smallhall': {        // the hall of small things: each on a stand of its own under its own lamp, one stand empty with a card on it, the keeper's table, a bench to sit up on
      let n = 0; for (const [y, a] of [[iy, 0], [cy + 1, 0], [cy, 1], [iy, 1]]) for (let x = ix + a; x <= X1 && n < 7; x += 2) if (inObj('px_reliquary', x, y, (n + 6) % 7)) n++;
      put('f_bench', cx, Y1) || any('f_bench'); put('f_desk', X1, Y1) || any('f_desk'); put('f_candelabra', ix, Y1); wallDeco(['itorch', 'ishelf']); break; }
    case 'shoehouse': {        // the shoe house: the wall of shoes, every pair tagged, the last and the leather on the maker's bench, the long bench, cots for whoever came in the night
      back('f_hearth'); let n = 0; for (let x = ix; x + 1 <= X1 && n < 3; x += 2) if (inObj('px_shoeshelf', x, iy, 0)) n++; put('f_desk', X1, cy) || any('f_desk'); put('f_stool', X1 - 1, cy); inObj('longtable', ix + 1, cy, 0) || put('f_table', cx, cy); put('f_bench', ix + 1, cy + 1); any('f_bucket'); inObj('cot', ix, Y1, 0) || any('f_bench'); put('f_candelabra', X1, Y1); wallDeco(['itorch', 'ishelf']); break; }
    case 'marshalhall': {      // the marshal's lodge: the hearth and its kettle, the racks every blade is hung on, the roll of the guilds on the desk, a long table, cots for the grooms
      back('f_hearth'); put('f_rack', ix, iy); put('f_rack', X1, iy); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_stool', cx, cy + 1); put('f_desk', X1, cy) || any('f_desk'); any('f_barrels'); any('f_bucket'); put('f_bench', ix + 1, Y1); put('f_candelabra', ix, cy); wallDeco(['itorch', 'ishelf']); break; }
    case 'weighhouse': {       // the weighing house: the great scales in the middle of the floor, the clerk's desk and his book, a row of runners' boxes at one end with straw down and a stool for whoever sits up
      inObj('px_riderscale', cx - 1, cy, 0); put('f_desk', X1, iy + 1) || any('f_desk'); put('f_stool', X1 - 1, iy + 1); put('f_hay', ix, iy); put('f_hay', ix, cy + 1); put('f_stool', ix + 1, iy + 1); put('f_bucket', ix + 1, cy + 1); inObj('px_saddlerack', cx, iy, 0); put('f_bench', cx, Y1); put('f_candelabra', X1, Y1);
      for (let k = 0; k < 6; k++) decals.push({c: ix + r.int(0, 2), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['wd_laurels', 'wd_shoes', 'itorch', 'ishelf']); break; }
    case 'scourhouse': {       // the scourers' house: spades and rammers along one wall, the drawings nobody agrees on, the long bread and cheese table
      inObj('px_scourtools', ix, iy, 0); inObj('px_drawings', ix, iy + 2, 3) || inObj('px_drawings', ix + 2, iy, 0); back('f_hearth'); inObj('longtable', cx - 1, cy + 1, 0) || put('f_table', cx, cy); put('f_bench', cx, cy + 1); put('f_stool', X1, cy); any('f_bucket', 2); any('f_sacks', 1); put('f_candelabra', X1, Y1); wallDeco(['wd_plans', 'wd_plans', 'itorch', 'ishelf']); break; }
    case 'bellshop': {         // the tuning house: the wall of notes, the wheel a bell is turned on, benches of files, a hearth, straw to stand the big ones in
      inObj('px_bellwall', ix, iy, 0) || inObj('px_bellwall', ix, iy, 3); back('f_hearth'); inObj('px_bellwheel', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_stool', cx, cy + 1); put('f_rack', X1, cy) || any('f_rack'); put('f_desk', X1, iy + 1) || any('f_desk'); any('f_bucket'); any('f_hay', 2); put('f_bench', ix + 1, Y1); put('f_candelabra', X1, Y1);
      for (let k = 0; k < 4; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(1, ih - 1), type: 'd_straw'}); wallDeco(['wd_tally', 'wd_shelf', 'itorch', 'ishelf']); break; }
    case 'tallyhouse': {       // the tally house: every count ever made, in notches, and the desk it is argued over at
      inObj('px_tallysticks', ix, iy, 0); inObj('px_tallysticks', ix, iy + 1, 3); back('f_hearth'); put('f_desk', cx, cy) || any('f_desk'); put('f_stool', cx, cy + 1); put('f_bench', ix + 1, Y1); any('f_stool'); any('f_barrels'); put('f_candelabra', X1, Y1); decals.push({c: cx, r: cy, type: 'd_rug'}); wallDeco(['wd_tally', 'wd_tally', 'wd_lanterns', 'ishelf']); break; }
    case 'clipbarn': {         // the clip barn: the rolling table, the wool in its bins to the rafters, sheets and irons, a hearth for the lambs brought in cold
      inObj('px_shears', ix, iy, 0); back('f_hearth'); inObj('px_rolltable', cx - 1, cy, 0) || inObj('px_rolltable', cx - 1, cy, 1) || put('f_table', cx, cy); any('f_sacks', 3); any('f_hay', 2); any('f_bucket'); put('f_stool', cx, cy + 1); put('f_bench', ix + 1, Y1); put('f_candelabra', X1, iy);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['wd_horns', 'wd_shelf', 'itorch']); break; }
    case 'ropehall': {        /* the rope hall (the Grey Sound's): a hand's length of every rope they have laid, the tarring tub, a hawser coiled on the floor, the master's desk */
      inObj('px_ropesamples', ix, iy, 0) || inObj('px_ropesamples', ix, iy + 1, 3); back('f_hearth'); inObj('px_hawsercoil', cx - 1, cy, 0) || any('f_barrels'); put('f_desk', X1, iy + 1) || any('f_desk'); put('f_stool', X1 - 1, iy + 1); any('f_tub'); any('f_sacks', 2); put('f_bench', ix + 1, Y1); put('f_candelabra', X1, Y1); wallDeco(['wd_net', 'wd_oars', 'itorch', 'ishelf']); break; }
    case 'longroom': {         /* the long room: benches in rows before the auctioneer's desk, with a candle and a pin on it */
      inObj('px_candlesale', cx, iy, 0) || inObj('px_candlesale', ix, iy, 0) || put('f_desk', cx, iy); inObj('px_tidetable', X1 - 1, iy, 0) || inObj('px_tidetable', ix, cy, 3); for (let y = cy; y <= Y1; y += 2) for (let x = ix + 1; x < X1; x += 2) put('f_bench', x, y); any('f_barrels'); any('f_crate_broken'); put('f_candelabra', ix, Y1); put('f_candelabra', X1, Y1); wallDeco(['wd_net', 'wd_tally', 'wd_lanterns', 'itorch']); break; }
    case 'savedhouse': {       /* the house of the saved: the roll of everyone brought in, cots by a fire kept lit, blankets, oars on the wall */
      inObj('px_savedroll', ix, iy, 0) || inObj('px_savedroll', ix, cy, 3); back('f_hearth'); inObj('cot', X1 - 1, iy, 0) || any('f_bench'); inObj('cot', X1 - 1, cy, 0) || any('f_hay'); inObj('longtable', ix + 1, cy, 0) || put('f_table', cx, cy); put('f_bench', ix + 1, cy + 1); any('f_tub'); any('f_sacks'); put('f_stool', cx, Y1); put('f_candelabra', X1, Y1); wallDeco(['wd_oars', 'wd_net', 'wd_lanterns', 'itorch']); break; }
    case 'twohalls': {         /* the two halls under one roof: the same desk, stool, bench and lamp twice over, each side of a line down the middle nobody steps on */
      for (const [x, k] of [[ix + 1, -1], [X1 - 1, 1]]){ put('f_desk', x, iy + 1) || any('f_desk'); put('f_stool', x, iy + 2); put('f_bench', x, Y1) || any('f_bench'); put('f_rack', k < 0 ? ix : X1, cy); put('f_candelabra', k < 0 ? ix : X1, iy); } inObj('px_tidetable', cx - 1, iy, 0) || inObj('px_tidetable', ix, cy + 1, 3); for (let y = iy; y <= Y1; y++) decals.push({c: cx, r: y, type: 'd_rug'}); wallDeco(['wd_tally', 'wd_tally', 'itorch', 'itorch']); break; }
    case 'cocklehouse': {      /* the cockle house: the copper, the sieves, sacks by the door and one long table everybody picks at */
      inObj('px_cocklepot', X1 - 1, iy, 0) || back('f_hearth'); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_bench', cx - 1, cy + 1); put('f_bench', cx + 1, cy + 1); any('f_sacks', 3); any('f_bucket', 2); any('f_tub'); put('f_stool', ix, cy); put('f_candelabra', ix, Y1); wallDeco(['wd_net', 'wd_lanterns', 'itorch', 'ishelf']); break; }
    case 'guidehouse': {       /* the sand guides' house: the sands as they lie this week, staves and lamps, a kettle, boots that never dry */
      inObj('px_sandmap', ix, iy, 0) || inObj('px_sandmap', ix, cy, 3); back('f_hearth'); put('f_rack', X1, iy) || any('f_rack'); put('f_table', cx, cy); put('f_stool', cx, cy + 1); put('f_stool', cx - 1, cy); put('f_bench', ix + 1, Y1); any('f_bucket', 2); any('f_barrels'); put('f_candelabra', X1, Y1); wallDeco(['wd_lanterns', 'wd_plans', 'wd_shoes', 'itorch']); break; }
    case 'posthouse': {        /* the post house (the Hundred Meres'): a pigeon-hole for every post in the town, the sounding hammers, the roll of who leans on whom */
      back('f_bookcase_l'); back('f_bookcase_l'); back('f_hearth'); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_stool', cx, cy + 1); put('f_desk', X1, iy + 1) || any('f_desk'); any('f_rack'); any('f_barrels'); put('f_bench', ix + 1, Y1); put('f_candelabra', X1, Y1); wallDeco(['wd_tally', 'wd_plans', 'itorch', 'ishelf']); break; }
    case 'oarhall': {          /* the oar hall: forty pairs of oars down the wall and benches set as a church boat's are */
      inObj('px_oarrack', ix, iy, 0) || back('f_rack'); back('f_hearth'); for (let y = cy; y <= Y1; y += 2) for (let x = ix + 1; x < X1; x += 2) put('f_bench', x, y); any('f_barrels'); put('f_candelabra', ix, Y1); put('f_candelabra', X1, Y1); wallDeco(['wd_oars', 'wd_oars', 'wd_lanterns', 'itorch']); break; }
    case 'sawhall': {          /* the saw hall: long blades hung by their handles, boards put up to season, a floor nobody has seen for the dust */
      inObj('px_bladerack', ix, iy, 0) || back('f_rack'); inObj('px_sawstack', X1 - 1, iy, 0) || back('f_crate_broken'); inObj('px_sawstack', X1 - 1, cy, 0); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_stool', cx, cy + 1); any('f_sacks', 3); any('f_barrels'); put('f_candelabra', ix, Y1); for (let k = 0; k < 9; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['wd_tally', 'itorch', 'ishelf', 'itorch']); break; }
    case 'boomhouse': {        /* the boom house: owners' marks burnt along the wall, poles by the door, soup */
      back('f_hearth'); back('f_rack'); inObj('longtable', ix + 1, cy, 0) || put('f_table', cx, cy); put('f_bench', ix + 1, cy + 1); put('f_bench', ix + 2, cy - 1); any('f_tub'); any('f_barrels'); put('f_desk', X1, iy + 1) || any('f_desk'); put('f_candelabra', X1, Y1); wallDeco(['wd_tally', 'wd_oars', 'wd_lanterns', 'itorch']); break; }
    case 'wheelhouse': {       /* the wheel house: the sheave that turns the hill, grease, the slate that says whose boat is next */
      inObj('px_haulsheave', cx - 1, iy, 0) || inObj('px_haulsheave', ix, cy, 0); back('f_hearth'); any('f_tub', 2); any('f_barrels'); put('f_desk', X1, cy) || any('f_desk'); put('f_stool', X1 - 1, cy); put('f_bench', ix + 1, Y1); put('f_candelabra', X1, Y1); wallDeco(['wd_wheel', 'wd_tally', 'wd_shoes', 'itorch']); break; }
    case 'upstairs': {         /* the Upstairs: the parlour of the village under the water, put back as it stood */
      inObj('px_drownclock', ix, iy, 0) || back('f_bookcase_l'); inObj('px_sunkdresser', X1 - 1, iy, 0) || back('f_bookcase_l'); back('f_hearth'); inObj('px_undertable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_stool', cx - 1, cy + 1); put('f_stool', cx + 1, cy + 1); put('f_bench', ix + 1, Y1); any('f_tub'); for (let x = cx - 1; x <= cx + 1; x++) decals.push({c: x, r: cy + 1, type: 'd_rug'}); put('f_candelabra', X1, Y1); wallDeco(['wd_plans', 'wd_lanterns', 'itorch', 'ishelf']); break; }
    case 'tarhouse': {         /* the tar house: every grade in a row of kegs, white curtains, a mat to stand on, and only there */
      back('f_barrels'); back('f_kegs'); back('f_hearth'); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_stool', cx, cy + 1); any('f_tub'); any('f_bucket', 2); any('f_kegs'); decals.push({c: cx, r: Y1, type: 'd_rug'}); put('f_bench', ix + 1, Y1); put('f_candelabra', X1, Y1); wallDeco(['ishelf', 'wd_lanterns', 'itorch', 'ishelf']); break; }
    case 'reedhall': {         /* the reed hall: the old bittern in its case, sheaves to the rafters, the sharpening bench, a peat fire */
      inObj('px_bitterncase', ix, iy, 0) || inObj('px_bitterncase', ix, cy, 3); back('f_hearth'); any('f_hay', 4); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_bench', cx, cy + 1); put('f_rack', X1, cy) || any('f_rack'); any('f_bucket'); put('f_stool', X1 - 1, Y1); put('f_candelabra', X1, Y1);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['wd_reeds', 'wd_oars', 'wd_lamps', 'itorch']); break; }
    case 'tolltower': {        // the toll tower: the toll-keeper's desk and chest, what has come up from under the span, ropes and lamp oil
      back('f_hearth'); put('f_desk', cx, cy) || any('f_desk'); put('f_stool', cx, cy + 1); put('icrate', ix, iy); any('icrate', 2); any('f_barrels', 1); put('f_rack', X1, iy); put('f_bench', ix + 1, Y1); put('f_candelabra', X1, Y1); wallDeco(['itorch', 'ishelf']); break; }
    case 'mendhouse': {        // the mending house: a warm hearth, the long table they are looked over on, straw beds, herbs and bandages
      back('f_hearth'); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_stool', cx, cy + 1); put('f_apothecary', ix, iy); any('f_hay', 2); any('f_tub'); put('f_bucket', X1, Y1); put('f_candelabra', X1, iy);
      for (let k = 0; k < 3; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(1, ih - 1), type: 'd_straw'}); wallDeco(['iherbs', 'itorch', 'ishelf']); break; }
    case 'guidehut': {         // the guides' hut: the fire, ropes and staves on their racks, the bench they wait on, the lamp
      back('f_hearth'); put('f_rack', ix, iy); put('f_rack', X1, iy); put('f_bench', cx, cy + 1); put('f_stool', cx + 1, cy); put('f_sacks', ix, Y1); put('f_bucket', X1, Y1); wallDeco(['itorch', 'ishelf']); break; }
    case 'mulefold': {         // the mule fold's lean-to: packsaddles racked, hay, the harness and the water
      put('f_rack', ix, iy); put('f_rack', X1, iy); any('f_hay', 2); put('f_bucket', cx, Y1); put('f_sacks', ix, Y1);
      for (let k = 0; k < 4; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch']); break; }
    case 'fellerslodge': {     // the woodcutters' lodge: the long table, the bread oven at its end, axes and saws racked, logs
      inObj('oven', X1 - 1, iy, 0) || back('f_hearth'); put('f_table', cx, cy); put('f_bench', cx - 1, cy + 1); put('f_bench', cx + 1, cy + 1); put('f_rack', ix, iy); any('f_woodpile', 2); put('f_beam', ix, Y1);
      for (let k = 0; k < 3; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch', 'ishelf']); break; }
    case 'masonyard': {        // the masons' lodge: the bankers the blocks are dressed on, the tools racked, dressed blocks waiting, the cider keg (iq-m5-309)
      put('f_table', cx - 1, cy); put('f_table', cx + 1, cy); put('f_rack', ix, iy); put('f_rack', X1, iy); inObj('blockpile', ix, Y1, 0) || put('f_sacks', ix, Y1); put('f_barrels', X1, Y1); put('f_stool', cx, cy + 1);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_rubble'}); wallDeco(['itorch', 'ishelf']); break; }
    case 'bridgechapel': {     // the bridge chapel: a tiny altar, the lamp-niche, the carriers' alms box, one bench (iq-m5-309)
      put('f_altar', cx, iy) || back('f_altar'); put('f_candelabra', ix, iy); put('f_bench', cx, Y1); put('ichest', X1, Y1); wallDeco(['itorch']); break; }
    case 'boilinghouse': {     // the boiling house: the lead pans over the long hearth, the rakes racked, the drying baskets, the salt barrels (iq-m5-309)
      back('f_hearth'); put('f_hearth', cx, iy + 1) || any('f_hearth', 1); put('f_rack', ix, iy); put('f_barrels', X1, iy); any('f_sacks', 2); put('f_woodpile', ix, Y1); put('f_bucket', X1, Y1);
      for (let k = 0; k < 4; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_ash'}); wallDeco(['itorch']); break; }
    case 'crosshouse': {       // the cross house: open-sided, the market table under its roof, the reeve's chest, a bench round the cross (iq-m5-309)
      put('f_table', cx, cy); put('f_bench', cx, cy + 1); put('f_stool', cx - 1, cy); put('ichest', X1, iy); any('f_sacks', 1); any('f_barrels', 1); wallDeco(['ibanner']); break; }
    case 'shearbarn': {        // the shearing barn: the boarded floor, the wool bins and the fleeces rolled, the shears on their rack, hay (iq-m5-309)
      put('f_rack', ix, iy); put('f_rack', X1, iy); any('f_hay', 2); any('f_sacks', 2); put('f_bench', cx, Y1); put('f_bucket', ix, Y1);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch']); break; }
    case 'baskethouse': {      // the basket house: the makers' stools and boards, rods racked and soaking, finished creels stacked, the lamp (iq-m5-309)
      put('f_stool', cx - 1, cy); put('f_stool', cx + 1, cy); put('f_bench', cx, cy + 1); put('f_rack', ix, iy); put('f_rack', X1, iy); any('f_sacks', 1); put('f_bucket', X1, Y1); put('f_candelabra', ix, Y1);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch', 'ishelf']); break; }
    case 'mootlodge': {        // the moot-lodge: a low table between two benches, the fire, the hamlet's salt and the Wealdkin's leaves
      back('f_hearth'); put('f_table', cx, cy); put('f_bench', cx, cy - 1); put('f_bench', cx, cy + 1); put('f_sacks', ix, Y1); put('f_planter', X1, iy) || any('f_planter', 1);
      decals.push({c: cx, r: cy, type: 'd_rug'}); wallDeco(['iherbs']); break; }
    case 'icehut': case 'eggerhut': {      // a hut at the edge: the fire, a stool, the gear on its rack (saws and stools; ropes and baskets), the catch
      back('f_hearth'); put('f_stool', cx, cy); put('f_rack', X1, iy); put(svc === 'icehut' ? 'f_barrels' : 'f_sacks', ix, Y1); put('f_bucket', X1, Y1); wallDeco(['itorch']); break; }
    case 'lawhouse': {         // the lawspeaker's hall: the law-seat at the head, benches down both sides, the hearth
      back('f_throne'); put('f_standard', cx - 2, iy); put('f_standard', cx + 2, iy); for (let y = iy + 2; y <= Y1; y += 2){ put('f_bench', ix + 1, y); put('f_bench', X1 - 1, y); } put('f_hearth', cx, cy + 1) || any('f_hearth');
      decals.push({c: cx, r: cy, type: 'd_straw'}); wallDeco(['ibanner', 'iswords', 'itorch']); break; }
    case 'cordhouse': {        // the knot-cord house: the cords on their racks, the elders' bench and table
      put('f_rack', ix, iy); put('f_rack', X1, iy); put('f_rack', cx, iy); put('f_bench', cx, cy + 1); put('f_table', cx, cy); put('f_candles', ix, Y1); wallDeco(['iherbs', 'ishelf']); break; }
    case 'militiahall': {      // the militia's drill hall: the pikes racked, a pair of dummies, the sergeant's table
      for (let x = ix; x <= X1; x += 3) inObj('weaponrack', x, iy, 0) || put('f_rack', x, iy); inObj('dummy', cx - 1, cy, 0) || put('f_dummy', cx - 1, cy); inObj('dummy', cx + 2, cy, 1) || put('f_dummy', cx + 2, cy);
      put('f_table', ix + 1, Y1); put('f_bench', ix + 2, Y1); put('f_kegs', X1, Y1); wallDeco(['ibanner', 'iswords', 'itorch']); break; }
    case 'sluicehouse': case 'hedgeshed': case 'cartyard': {      // the working sheds: tools racked, timbers, stakes and spares
      put('f_rack', ix, iy); put('f_rack', X1, iy); any('f_beam', svc === 'cartyard' ? 1 : 2); any('f_woodpile', 1); put(svc === 'cartyard' ? 'f_barrels' : 'f_sacks', X1, Y1); put('f_bench', cx, Y1);
      for (let k = 0; k < 3; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch', 'ishelf']); break; }
    case 'droveyard': {        // the drovers' bothy: the fire, bedrolls, the table they drink at
      back('f_hearth'); put('f_table', cx, cy); put('f_bench', cx - 1, cy + 1); put('f_bench', cx + 1, cy + 1); any('f_bedroll', 2); put('f_hay', X1, Y1); put('f_kegs', ix, Y1); wallDeco(['itorch', 'iherbs']); break; }
    case 'reedstore': {        // the reed store: bundles stacked, the supper's long table after a bee
      inObj('reedstack', ix, iy, 0) || any('f_hay', 2); inObj('reedstack', X1 - 1, iy, 1) || any('f_hay', 1); inObj('longtable', cx - 1, cy + 1, 0) || put('f_table', cx, cy + 1); put('f_bench', cx - 1, Y1); put('f_bench', cx, Y1);
      for (let k = 0; k < 5; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); wallDeco(['itorch']); break; }
    case 'herbhouse': {        // the herb-wife's cottage: herbs drying, her shelves of jars, the fire, the table
      back('f_hearth'); put('f_apothecary', X1, iy) || put('f_rack', X1, iy); put('f_table', cx, cy); put('f_stool', cx - 1, cy); put('f_bucket', ix, Y1); wallDeco(['iherbs', 'ishelf']); break; }
    case 'passhouse': {        // the pass-keeper's house: the log on its lectern, the desk, the fire, ropes and staves
      put('f_lectern', cx, iy + 1) || any('f_lectern'); put('f_desk', X1, cy); put('f_stool', X1 - 1, cy); back('f_hearth'); put('f_rack', ix, Y1); wallDeco(['ishelf', 'itorch']); break; }
    case 'refuge': {           // the pass refuge: the fire never let out, bedrolls round it, benches, the kettle
      back('f_hearth'); any('f_bedroll', 3); put('f_table', cx, cy); put('f_bench', cx - 1, cy + 1); put('f_bench', cx + 1, cy + 1); put('f_kegs', X1, iy); put('f_sacks', ix, Y1);
      decals.push({c: cx, r: cy - 1, type: 'd_rug'}); wallDeco(['itorch', 'iherbs']); break; }
    case 'mummerscart': case 'beastwagon': {      // a show's tent: benches for the crowd, the players' chest, straw
      for (let y = cy; y <= Y1; y += 2) for (let x = ix; x <= X1; x += 2) put('f_bench', x, y); put('ichest', ix, iy); put(svc === 'beastwagon' ? 'f_hay' : 'f_standard', X1, iy);
      for (let k = 0; k < 3; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'}); break; }
    case 'masterwagon': case 'commandtent': {     // the caravan master's or the house's tent: the table with its map, stools, the chest, the standard
      put(svc === 'commandtent' ? 'f_maptable' : 'f_table', cx, cy) || put('f_table', cx, cy); put('f_stool', cx - 1, cy); put('f_stool', cx + 1, cy); put('ichest', X1, iy); put('f_standard', ix, iy); put(svc === 'commandtent' ? 'f_rack' : 'f_barrels', X1, Y1); put('f_sacks', ix, Y1);
      decals.push({c: cx, r: cy, type: 'd_rug'}); break; }
    case 'settlerhut': {       // the settlers' common hut: one long table, the fire, sacks of seed and tools
      back('f_hearth'); inObj('longtable', cx - 1, cy, 0) || put('f_table', cx, cy); put('f_bench', cx - 1, cy + 1); put('f_bench', cx, cy + 1); put('f_sacks', ix, Y1); put('f_rack', X1, Y1); wallDeco(['itorch']); break; }
    case 'fitter': {           // the fitters' shop: the cutting table, a form to fit on, the stock on its racks
      inObj('clothtable', cx - 1, cy, 0) || put('f_table', cx, cy); inObj('dressform', X1, cy, 0) || put('f_rack', X1, cy); put('f_rack', ix, iy); put('f_desk', X1, iy); put('f_stool', cx, cy + 1); any('icrate', 1);
      wallDeco(['ishelf', 'iherbs']); break; }
    default: { any('f_table'); any('f_barrels'); wallDeco(['itorch']); }
  }
}

/* ------------------------------------------------------------------ a building's inside, furnished richly
   (the user's point 1, 31 Oct: "furniture and assets inside buildings look bare, e.g. Greywater's merchant"). After the
   pieces a trade cannot do without (furnish, above), the room is filled out by its use until about a third of its floor
   is taken: the trade's goods and tools against the walls (cabinets, racks, stacks of barrels and crates, kegs, shelves
   of goods) turned with their backs to the wall, more on the floor between, a long counter across a shop, lamps and
   candles enough to light it, a rug or straw, hangings and shelves along the back walls. Everything through the World
   Builder's placer (src/world/place.js): never the same piece twice side by side, a clear way kept from each door to the
   middle of the room, each building drawn from its own stream (its place and plot), so a room is the same on every visit */
const KIT = {
  goods: {wall: [['cratestack', 3], ['barrelstack', 3], ['f_kegs', 2], ['goodsshelf', 2], ['f_sacks', 2], ['ichest', 1]], floor: [['baskets', 4], ['sacks', 3], ['crate', 3], ['f_barrels', 2], ['icrate', 2], ['f_sacks', 2], ['pot', 1]],
    hang: [['ishelf', 4], ['iherbs', 2], ['itapestry', 1]], light: 'f_candelabra', rug: 'd_rug', counter: true, fill: .5},
  // the goods trades' own (iq-m5-436; the user, 25 Dec: "ensure the stalls or shops have the realistically designed assets"):
  // a baker's meal, a store's cheeses, apples and hams, a fish hall's boxes and pots, a chandler's lanterns, tar and rope,
  // a stable's tack and corn, where all but the last kept one kit of crates, a shelf of books and a strongbox between them
  bake: {wall: [['hx_flourbin', 3], ['f_sacks', 3], ['f_woodpile', 1], ['f_barrels', 1]], floor: [['sacks', 3], ['baskets', 3], ['tx_sacktruck', 1], ['f_bucket', 1]], hang: [['iherbs', 2]], light: 'f_candelabra', rug: 'd_straw', counter: true, fill: .46},
  larder: {wall: [['hx_applerack', 3], ['hx_cheeserack', 2], ['hx_meatsafe', 2], ['f_kegs', 2], ['barrelstack', 2], ['f_sacks', 1]], floor: [['baskets', 4], ['sacks', 2], ['hx_hamrack', 2], ['pot', 2], ['crate', 1]], hang: [['iherbs', 3]], light: 'f_candelabra', rug: 'd_straw', counter: true, fill: .48},
  fish: {wall: [['tx_fishboxes', 3], ['f_barrels', 2], ['barrelstack', 2], ['tx_crabpots', 2]], floor: [['tx_fishboxes', 3], ['tx_crabpots', 2], ['f_bucket', 2], ['tx_netheap', 2], ['baskets', 1]], hang: [['chains', 1]], light: 'f_candelabra', rug: null, counter: true, fill: .46},
  rope: {wall: [['hx_lanternshelf', 2], ['goodsshelf', 2], ['barrelstack', 2], ['f_kegs', 1]], floor: [['tx_ropebollard', 3], ['tx_tarpot', 1], ['f_barrels', 1], ['crate', 1], ['sacks', 1]], hang: [['chains', 2]], light: 'f_candelabra', rug: 'd_straw', counter: true, fill: .46},
  tack: {wall: [['f_hay', 3], ['hx_hayrack', 2], ['hx_cornbin', 2], ['hx_saddlerack', 2], ['f_sacks', 1]], floor: [['f_bucket', 2], ['f_hay', 2], ['hx_tackchest', 2], ['baskets', 1], ['sacks', 1]], hang: [['iherbs', 1]], light: null, rug: 'd_straw', fill: .42},
  // the workshops only one town has: tools for a shop with no arms in it, the boat yards' timber and tar, the fishers' gear, the
  // salters', the basket-makers' and the cord keepers' own (they had shared the smithy's kit, its sword racks and all)
  work: {wall: [['hx_toolwall', 3], ['woodstack', 2], ['barrelstack', 1], ['cratestack', 1]], floor: [['sawhorse', 2], ['crate', 2], ['f_bucket', 2], ['ropecoil', 1], ['f_woodpile', 1]], hang: [['chains', 2], ['itorch', 1]], light: 'f_candelabra', rug: 'd_straw', fill: .4},
  hot: {wall: [['toolrack', 3], ['coalbin', 2], ['barrelstack', 1], ['woodstack', 1]], floor: [['f_bucket', 2], ['crate', 2], ['icrate', 1], ['sacks', 1]], hang: [['chains', 3], ['itorch', 1]], light: 'f_candelabra', rug: 'd_ash', fill: .4},
  boats: {wall: [['ox_oarstand', 3], ['plankpile', 3], ['framestack', 2], ['f_barrels', 1]], floor: [['ropecoil', 3], ['tx_tarpot', 1], ['sawhorse', 2], ['tx_ropebollard', 1], ['f_bucket', 1]], hang: [['itorch', 1]], light: 'f_candelabra', rug: 'd_straw', fill: .42},
  nets: {wall: [['tx_fishboxes', 3], ['netrack', 2], ['ox_oarstand', 2], ['f_barrels', 2]], floor: [['tx_netheap', 3], ['tx_crabpots', 2], ['ropecoil', 2], ['tx_fishboxes', 1], ['f_bucket', 1]], hang: [['itorch', 1]], light: 'f_candelabra', rug: null, fill: .42},
  salt: {wall: [['f_sacks', 3], ['f_barrels', 3], ['woodstack', 3]], floor: [['sacks', 3], ['creels', 2], ['f_bucket', 2]], hang: [['itorch', 1]], light: 'f_candelabra', rug: 'd_ash', fill: .42},
  withy: {wall: [['ox_withybundles', 4], ['reedstack', 1], ['ox_hurdles', 1]], floor: [['creels', 3], ['creelheap', 3], ['ox_withybundles', 1], ['f_bucket', 1], ['f_stool', 1]], hang: [['itorch', 1]], light: 'f_candelabra', rug: 'd_straw', fill: .42},
  cords: {wall: [['tx_cordrack', 3], ['f_candles', 1]], floor: [['ropecoil', 2], ['f_stool', 2]], hang: [['itapestry', 1]], light: 'f_candles', rug: 'd_rug', fill: .36},
  hall: {wall: [['f_kegs', 3], ['barrelstack', 2], ['f_barrels', 2], ['ichest', 1], ['f_woodpile', 1], ['cratestack', 1]], floor: [['f_stool', 3], ['f_bench', 2], ['pot', 1], ['baskets', 1], ['f_bucket', 1]],
    hang: [['ibanner', 2], ['iherbs', 2], ['ishelf', 2]], light: 'f_candelabra', rug: 'd_straw', fill: .42},
  craft: {wall: [['weaponrack', 2], ['f_rack', 2], ['woodstack', 2], ['cratestack', 1], ['barrelstack', 1], ['f_barrels', 1]], floor: [['grindstone', 2], ['crate', 2], ['f_bucket', 2], ['icrate', 2], ['f_woodpile', 1], ['sacks', 1]],
    hang: [['iswords', 2], ['chains', 3], ['itorch', 1]], light: 'f_candelabra', rug: 'd_ash', fill: .42},      // (iq-m5-143: no shelf of books in a smithy)
  holy: {wall: [['f_candelabra', 2], ['f_planter', 2], ['ichest', 1]], floor: [['f_bench', 3], ['f_candles', 2], ['pot', 2], ['f_planter', 1]],
    hang: [['icross', 2], ['itapestry', 2], ['ibanner', 1]], light: 'f_candles', rug: 'd_runner', fill: .32},
  learned: {wall: [['f_bookcase_l', 3], ['f_bookcase_r', 3], ['strongbox', 1], ['ichest', 1]], floor: [['f_desk', 2], ['f_stool', 2], ['f_globe', 1], ['f_lectern', 1], ['pot', 1], ['f_planter', 1]],
    hang: [['itapestry', 2], ['ibanner', 2], ['ishelf', 2]], light: 'f_candelabra', rug: 'd_rug', fill: .45},
  noble: {wall: [['armourstand', 2], ['f_bookcase_l', 2], ['ichest', 1], ['f_planter', 2]], floor: [['pot', 2], ['f_planter', 2], ['f_globe', 1], ['f_stool', 1]],
    hang: [['itapestry', 3], ['ibanner', 2], ['iswords', 1]], light: 'f_candelabra', rug: 'd_rug', fill: .38},
  home: {wall: [['f_woodpile', 2], ['ichest', 2], ['f_barrels', 1], ['f_sacks', 2], ['woodstack', 1]], floor: [['f_bucket', 2], ['baskets', 2], ['pot', 2], ['f_stool', 1], ['sacks', 1]],
    hang: [['ishelf', 3], ['iherbs', 2], ['niche', 1]], light: 'f_candles', rug: 'd_rug', fill: .36},
  poor: {wall: [['f_sacks', 2], ['f_woodpile', 2], ['f_bucket', 1]], floor: [['baskets', 2], ['f_bucket', 1], ['sacks', 1]], hang: [['niche', 2], ['iherbs', 1]], light: null, rug: 'd_straw', fill: .28},
  farm: {wall: [['f_hay', 3], ['f_woodpile', 1], ['f_rack', 1], ['f_sacks', 2]], floor: [['f_bucket', 2], ['baskets', 2], ['f_hay', 2], ['sacks', 1]], hang: [['iherbs', 2]], light: null, rug: 'd_straw', fill: .4},
  bath: {wall: [['f_towels', 2], ['f_planter', 2], ['f_spa_bucket', 1]], floor: [['f_fern', 2], ['f_spa_candles', 1], ['f_spa_bucket', 1], ['pot', 1]], hang: [['iherbs', 1]], light: 'f_spa_candles', rug: null, fill: .34},
  // the finer trades' own (iq-m5-273): an apothecary's sacks of roots, baskets and pots of growing herbs, herbs hung
  // on the walls (no shelves of books); a jeweller's strongboxes and plants, no sacks; a tailor's chests and baskets of trimmings
  apoth: {wall: [['barrelstack', 1], ['strongbox', 1], ['f_sacks', 2]], floor: [['baskets', 2], ['pot', 2], ['f_planter', 2], ['sacks', 1]],
    hang: [['iherbs', 4]], light: 'f_candelabra', rug: 'd_rug', counter: true, fill: .44},
  fine: {wall: [['strongbox', 2], ['ichest', 1], ['f_planter', 1]], floor: [['pot', 1], ['f_planter', 1], ['f_stool', 1]], hang: [['itapestry', 2]], light: 'f_candelabra', rug: 'd_rug', counter: true, fill: .34},
  cloth: {wall: [['ichest', 2], ['strongbox', 1], ['f_planter', 1]], floor: [['baskets', 3], ['f_stool', 1], ['pot', 1]], hang: [['itapestry', 2], ['ishelf', 2]], light: 'f_candelabra', rug: 'd_rug', counter: true, fill: .4},
  arms: {wall: [['weaponrack', 2], ['armourstand', 2], ['f_rack', 2], ['ichest', 1]], floor: [['f_bucket', 1], ['crate', 1], ['f_stool', 1]], hang: [['iswords', 2], ['ibanner', 2]], light: 'f_candelabra', rug: 'd_straw', fill: .38}};
/* the stands a shop sets its goods out on, by its trade (iq-m5-143) */
export const SHOW_AT = {market: ['showcase', 'plinth', 'showstand'], armoury: ['showstand', 'plinth', 'showstand'], forge: ['showstand', 'plinth', 'showstand'], tradepost: ['showcase', 'plinth', 'showstand'], smithy: ['showstand', 'showstand']};
const SMITH_WORK = ['ic_sword_arming_unc', 'ic_axe_beard_unc', 'ic_mace_mace_com', 'ic_sword_broad_com', 'ic_axe_war_unc'];
const KIT_OF = {market: 'goods', merchant: 'goods', tradepost: 'goods', store: 'larder', chandlery: 'rope', ropewalk: 'rope', jeweller: 'fine', tailor: 'cloth', apothecary: 'apoth', bakery: 'bake', fishhall: 'fish', weirs: 'fish',
  inn: 'hall', tavern: 'hall', longhouse: 'hall', meadhall: 'hall', taleroom: 'hall', parlour: 'hall', churchhouse: 'hall', sagahouse: 'hall', lodge: 'hall', watchhut: 'hall', wisphouse: 'hall', bothy: 'poor',
  smithy: 'craft', forge: 'craft', anvilhall: 'hot', bellfoundry: 'hot', glassworks: 'hot', assayhouse: 'hot', shipwrights: 'boats', pithead: 'work', stiltloft: 'work', tannery: 'work', boathouse: 'boats', lifeboathouse: 'boats',
  temple: 'holy', shrine: 'holy', library: 'learned', guild: 'learned', bank: 'learned', courthall: 'learned', mcompanies: 'learned', manor: 'noble', castle: 'noble', seathall: 'noble',
  stables: 'tack', barn: 'farm', coltbarn: 'tack', fold: 'farm', spa: 'bath', bathhouse: 'bath', armoury: 'arms', arms: 'arms', barracks: 'arms', poorhouse: 'poor', prizebooth: 'hall', fortune: 'learned',
  rollsroom: 'learned', ragcourt: 'poor', smackhouse: 'nets', customhouse: 'learned', cuttershall: 'fine', furnacehouse: 'hot', icehut: 'nets', lawhouse: 'hall', cordhouse: 'cords', bellhut: 'nets',
  militiahall: 'arms', sluicehouse: 'work', hedgeshed: 'withy', droveyard: 'farm', reedstore: 'farm', herbhouse: 'apoth', cartyard: 'work', passhouse: 'learned', refuge: 'hall', driftstore: 'nets', eggerhut: 'poor',
  mummerscart: 'hall', beastwagon: 'farm', masterwagon: 'goods', commandtent: 'arms', settlerhut: 'hall', fitter: 'cloth', guidehut: 'poor', mulefold: 'tack', fellerslodge: 'work', masonyard: 'work', bridgechapel: 'holy', boilinghouse: 'salt', crosshouse: 'goods', shearbarn: 'farm', baskethouse: 'withy', mootlodge: 'learned'};
for (const S of PLACE_SIGS) KIT_OF[S.bld] = S.kit;      // the north's (M6.7)
/* the common room of an inn or a tavern (iq-m5-076, the user, 2 Nov: "is there like a bar or tavern in every town? it
   should be fairly large and have groups of heroes and the likes ... like in LOTR where theres some singing", and "the
   tavern is also where heroes would stay"): every lasting place's inn and tavern stands large (SVC, VILLAGE_SVC) and is
   laid out as one long room: the bar along the back wall (kegs and casks behind a long counter, the barkeep's place
   behind it, room to stand in front), the great hearth on the same wall with a settle drawn up and the pot on the fire,
   the stair to the rooms upstairs against the side wall (its landing and door at the back), the minstrel's corner with
   open floor before it for dancing, and the rest of the floor in tables with chairs and stools round them, groups of
   four or five. A clear way is kept from each door, along the front of the bar and the hearth, to the stair's foot and
   round the minstrel (b.keep, which enrich respects too). What the people use is kept on the building (b.pub: the stair's
   foot and landing, the barkeep's place, the bar's front, the minstrel's spot, the dance floor, the tables), read by
   CityMap below. Its own stream (the building's plot), so the rest of the town is laid out as it was */
function commonRoom(b, C, F){
  const {put, obj, decals, at} = C, {ix, iy, iw, ih} = b, X1 = ix + iw - 1, Y1 = iy + ih - 1, cx = ix + Math.floor(iw/2), cy = iy + Math.floor(ih/2), r = rng(hashSeed('pub76', b.svc, b.x, b.y, b.w, b.h));
  const keep = new Set(), K = (x, y) => keep.add(at(x, y)), inside = (x, y) => x >= ix && x <= X1 && y >= iy && y <= Y1;
  for (const [dx0, dy0, sx, sy] of b.doors || []){ let x = dx0 - sx, y = dy0 - sy; for (let k = 0; k < 60 && inside(x, y); k++){ K(x, y); if (x === cx && y === cy) break; if (sx ? x !== cx : y !== cy){ x -= sx; y -= sy; } else if (x !== cx) x += Math.sign(cx - x); else y += Math.sign(cy - y); } }
  const test = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (!inside(xx, yy) || keep.has(at(xx, yy))) return 'way'; return null; };
  const P = b.pub = {tables: []}, topDoor = (b.doors || []).some(q => q[3] === -1), leftDoor = (b.doors || []).some(q => q[2] === -1);
  // the stair: up the side wall to a landing at the back (else along the back wall to a landing in the corner)
  const doorWay = new Set(keep); for (let x = ix + 1; x <= X1; x++) K(x, iy + 3);      // the way along the bar and the hearth
  // what a room of its kind has (437, src/world/eatrooms.js), its bar, stools, booths and small tables all of the house's timber
  const EAT = EAT_ROOMS[b.svc] || EAT_ROOMS.tavern, fit = C.P && identityOf(C.P) ? FITTINGS[identityOf(C.P).fit] : null, wood = WOOD_OF[(fit && fit.beams) || 'oak'] || 0, poor = !!b.poor || iw*ih < 80;
  const lay = (type, x, y, v, o) => type.startsWith('f_') ? put(type, x, y, {test}) : o && o.face != null && !Array.isArray(o.face) ? obj(type, x, y, v, {in: b, test, face: o.face}) : o ? F.seatAt(type, x, y, Math.floor(o.face[0]), Math.floor(o.face[1])) : obj(type, x, y, v, {in: b, test});
  K(ix, iy + 3); K(ix + 1, iy + 3);
  const HL = (C.P && buildingLook(C.P, b.svc, Math.max(0, (+String(b.id || '').split('-')[1] || 1) - 1)) || {}).hall || {hearth: 'wall', seat: 'groups', bar: 5};
  const side = () => { const s0 = !leftDoor || cy > iy + 3 ? obj('innstair', ix, iy, 0, {in: b, test}) : null; if (s0) P.stair = {foot: [ix + .5, iy + 3.5], top: [ix + .5, iy + .3]}; return s0; };
  const back = () => { const was = keep.has(at(ix + 3, iy)); keep.delete(at(ix + 3, iy)); const s0 = obj('innstair', ix, iy, faced(0, 1), {in: b, test}); if (s0){ K(ix + 3, iy); K(ix + 3, iy + 1); P.stair = {foot: [ix + 3.5, iy + .5], top: [ix + .3, iy + .5]}; } else if (was) K(ix + 3, iy); return s0; };
  const st = HL.stair === 'back' ? back() || side() : side() || back();      /* (up the side wall or along the back, by the hall: iq-m5-269) */
  // the bar: kegs and casks on the back wall, the long counter two cells out, the barkeep between
  // the house's own hall (iq-m5-269, src/world/identity.js PUB_HALLS): the bar's length, the hearth on its wall or a fire
  // pit in the middle of the floor, tables in groups, long tables or booths down the side; its walls dressed by its country
  let bx0 = Math.max(ix + 4, X1 - (HL.bar - 1)); if (topDoor) while (bx0 <= cx && bx0 < X1 - 1) bx0++;
  if (topDoor) for (let x = bx0; x <= X1; x++) if (keep.has(at(x, iy))) bx0 = x + 1;
  for (let x = bx0; x <= X1; x++) obj('counter', x, iy + 2, 0, {in: b, test});
  for (const [id, dx, w] of backBar(X1 - bx0 + 1, poor)) (id.startsWith('f_') ? put(id, bx0 + dx, iy, {test}) : obj(id, bx0 + dx, iy, faced(woodLook(wood, dx & 3), 0), {in: b, test, face: 0})) || [...Array(w).keys()].forEach(k => put(k % 3 === 1 ? 'f_barrels' : 'f_kegs', bx0 + dx + k, iy, {test}));
  // stools drawn up to the bar, a gap between them to stand and order at; the way past them a row further out (437)
  P.bar = [Math.min(X1, bx0 + 1) + .5, iy + 1.5]; P.barFront = []; P.stools = [];
  if (EAT.stools && ih >= 7) for (let x = X1; x >= bx0; x -= EAT.stools){ const i = at(x, iy + 3); if (doorWay.has(i)) continue; keep.delete(i); if (obj('bx_barstool', x, iy + 3, woodLook(wood, 0), {in: b, test})) P.stools.push([x + .5, iy + 3.5]); else K(x, iy + 3); }
  if (P.stools.length) for (let x = bx0 - 1; x <= X1; x++) K(x, iy + 4);
  for (let x = bx0; x <= X1; x++) if (keep.has(at(x, iy + 3))) P.barFront.push([x + .5, iy + 3.5]);
  // the great hearth on the back wall between the stair and the bar, a settle drawn up to it, the pot on the fire
  const hx = Math.min(bx0 - 2, ix + 2 + (st && st.w > 1 ? 2 : 0)); let pit = null;
  if (HL.hearth === 'centre' && iw >= 9 && ih >= 9){ const px = cx, py = Math.min(Y1 - 2, cy + 1);
    pit = obj('firepit', px, py, 0, {in: b, test}); if (pit){ P.hearth = [px + .5, py + 1.5]; for (let yy = py - 1; yy <= py + 1; yy++) for (let xx = px - 1; xx <= px + 1; xx++) K(xx, yy);
      for (const [sx, sy] of [[px - 2, py], [px + 2, py], [px, py + 2]]){ keep.delete(at(sx, sy)); F.seatAt('settle', sx, sy, px, py) || F.seatAt('hx_hearthstool', sx, sy, px, py) || put('f_stool', sx, sy, {test}); K(sx, sy); }      // (the settle on the far side only, its back never to the eye)
      obj('cookpot', px + 1, py - 1, 0, {in: b}); } }
  if (!pit && hx > ix && !keep.has(at(hx, iy))){ put('f_hearth', hx, iy, {test}); P.hearth = [hx + .5, iy + 1.5]; }
  if (!pit){ F.potBy(); for (const p of F.lit()){ const qx = Math.floor(p.x), qy = Math.floor(p.y); F.wallAt('hx_inglesettle', [[qx + 1, iy], [qx - 2, iy]].filter(([x]) => x > ix && x + 1 < bx0 && !keep.has(at(x, iy)) && !keep.has(at(x + 1, iy))));      /* (a high settle beside the fire, its back to the wall, and a backless bench across from it, 437) */ if (F.seatAt('hx_hearthbench', qx, qy + 2, qx, qy) || F.seatAt('hx_hearthbench', qx - 1, qy + 2, qx, qy)) break; } }
  // the minstrel's corner on the side wall, below the stair, with open floor before it
  const sx0 = leftDoor ? ix + 1 : ix, sy0 = Math.min(Y1 - 1, iy + 5);
  P.stage = [sx0 + .5, sy0 + .5]; P.dance = []; const dw = iw*ih >= 110 ? 3 : 2; for (let y = sy0 - 1; y <= sy0 + dw - 1; y++) for (let x = sx0; x <= sx0 + dw; x++) if (inside(x, y) && y > iy + 3){ K(x, y); if (!(x === sx0 && y === sy0)) P.dance.push([x + .5, y + .5]); }
  decals.push({c: sx0, r: sy0, type: 'd_rug'}); put('f_candelabra', ix, Math.min(Y1, sy0 + 2), {test: (x, y) => x === sx0 && y === sy0 ? 'way' : null}) || put('f_candelabra', ix, Math.max(iy + 4, sy0 - 1));
  // the tables, groups of four or five: chairs either side, a stool at each end
  const took = new Set(), free3 = (x, y) => { for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (inside(xx, yy) && (keep.has(at(xx, yy)) || took.has(at(xx, yy)))) return false; return true; };
  // a snug in the corner by the front wall (iq-m5-269): a booth shut off by a high screen, the room's quiet corner
  if (HL.snug && Y1 - 2 > iy + 6 && iw >= 9){ const tx = ix + 1, ty = Y1 - 1, cells = [];
    for (let y = ty - 1; y <= Y1; y++) for (let x = ix; x <= ix + 2; x++) cells.push([x, y]);
    if (cells.every(([x, y]) => inside(x, y) && !keep.has(at(x, y)) && !took.has(at(x, y)))){ const B = booth(lay, ix, ty, wood, b.y & 3);      /* (437: a booth behind one screen; four screens had shut its seats in, so nobody ever sat there) */
      if (B){ for (const [x, y] of cells) took.add(at(x, y)); obj('snugscreen', ix + 2, ty, 4, {in: b}); if (B.n) P.tables.push([ix + .5, ty + .5], [tx + .5, ty + .5]); P.snug = [tx + .5, ty + .5]; } } }
  // booths down the east wall (iq-m5-269; 437: the high back to the far side, a backless bench on the near one, src/world/eatrooms.js)
  if (EAT.booths && HL.seat === 'booths') for (let y = iy + 6, k = 0; y + 1 <= Y1; y += 3, k++){ const x = X1 - 1; let ok = true; for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x; xx <= X1; xx++) if (keep.has(at(xx, yy)) || took.has(at(xx, yy))) ok = false; if (!ok) continue;
    const B = booth(lay, x, y, wood, k + (b.x & 3)); if (!B) continue; for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= X1; xx++) took.add(at(xx, yy)); if (B.n) P.tables.push([x + .5, y + .5], [x + 1.5, y + .5]); }
  // long tables mixed with small ones (iq-m5-320; the user, 18 Nov: "not every table needs to become a long table, taverns
  // may have small and long tables as well"): a hall that seats its guests 'long' lays one long board, two in a big room;
  // a hall of groups or booths now and then one; each three to five cells with a bench of its length down both sides, in
  // a row and at an end of the room the house's own seed picks; the small tables with stools and chairs fill the rest
  { const hr = rng(hashSeed('pubboards', b.svc, b.x, b.y, b.w, b.h)), big = iw*ih >= 150, want = HL.seat === 'long' ? Math.min(EAT.long, big ? 2 : 1) : 0;
    const rows = []; for (let y = iy + 6; y + 1 <= Y1; y += 4) rows.push(y); hr.shuffle(rows); let laid = 0;
    for (const y of rows){ if (laid >= want) break; const cap = 3 + Math.floor(hr()*3), fromRight = hr() < .5;
      const clear = xx => { for (let yy = y - 1; yy <= y + 1; yy++) if (!inside(xx, yy) || keep.has(at(xx, yy)) || took.has(at(xx, yy))) return false; return true; };
      const starts = []; for (let x = ix + 2; x + 2 <= X1 - 1; x++) starts.push(x); if (fromRight) starts.reverse();
      for (const x of starts){ if (!clear(x - 1) || !clear(x)) continue;
        let n = 1; while (n < cap && x + n <= X1 - 1 && clear(x + n)) n++; if (!clear(x + n)) n--;      /* (a cell clear past its end to walk round it) */
        if (n < 2) continue;
        const TB = 'feasttable' + n, BN = 'feastbench' + n, t = obj(TB, x, y, (hashSeed('pubtable', b.x, x, y) & 1) ? 0 : 2, {in: b, test}); if (!t) continue;
        obj(BN, x, y - 1, 0, {in: b, test}) || [...Array(n).keys()].forEach(k => put('f_stool', x + k, y - 1, {test}));
        obj(BN, x, y + 1, 0, {in: b, test}) || [...Array(n).keys()].forEach(k => put('f_stool', x + k, y + 1, {test}));
        for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + n; xx++) took.add(at(xx, yy));
        for (let k = 0; k < n; k++) P.tables.push([x + k + .5, y + .5]); laid++; break; } } }
  for (let y = iy + 5; y <= Y1; y++) for (let x = ix + 1; x <= X1; x++){ if (!free3(x, y)) continue;
    const sides = [[-1, 0], [1, 0], [0, 1]]; if (r() < .6) sides.push([0, -1]); const cs = poor ? 0 : EAT.chairs;
    if (!smallTable(lay, x, y, woodLook(wood, EAT.tops[Math.floor(r()*EAT.tops.length)]), sides, () => r() < cs)) continue;
    for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) took.add(at(xx, yy));
    P.tables.push([x + .5, y + .5]); }
  if (b.svc === 'inn') F.wallAt('dresser', F.r2.shuffle(F.wallCells.filter(([x, y]) => !keep.has(at(x, y)) && !keep.has(at(x, y + 1)))));      // the plates for the guests' suppers
  // its walls dressed by its country and trade (src/world/identity.js FITTINGS: a port's nets and ship's wheel, the fen's
  // eel traps and reeds, a mining town's lamps, the Frostspine's antlers and furs, the capital's panelling and brass)
  const FT = C.P && identityOf(C.P) ? FITTINGS[identityOf(C.P).fit] : null;
  // the hall's own: the cellar's trap behind the bar's far end with its barrels; the serving hatch beside the bar; the
  // gallery along the back wall from the stair's head; the ceiling's beam along both back walls in the country's timber
  // (a mining town's soot-black over smoke-stained walls), a post every third cell
  const BEAMS = {oak: 0, pine: 1, sea: 2, fen: 3, soot: 4}, bk = FT ? BEAMS[FT.beams] || 0 : 0;
  if (HL.cellar && obj('cellartrap', X1, iy + 1, (hashSeed('cellar', b.x, b.y) & 1), {in: b, test})) P.cellar = [X1 + .5, iy + 1.5];
  const hatchX = HL.hatch ? bx0 - 1 : null;
  if (C.deco){ const hearthX = P.hearth && !pit ? Math.floor(P.hearth[0]) : null;
    for (let x = ix; x <= X1; x++) C.deco.push({c: x, r: iy - 1, face: 'L', type: 'wd_beam', k: 'wd', v: bk + ((x - ix) % 3 === 2 ? 8 : 0) + (hearthX != null && Math.abs(x - hearthX) <= 1 ? 16 : 0), span: 1, dk: -.006, run: 1});
    for (let y = iy; y <= Y1; y++) C.deco.push({c: ix - 1, r: y, face: 'R', type: 'wd_beam', k: 'wd', v: bk + ((y - iy) % 3 === 2 ? 8 : 0), span: 1, dk: -.006, run: 1});
    if (HL.gallery) for (let x = ix; x < bx0; x++) C.deco.push({c: x, r: iy - 1, face: 'L', type: 'wd_gallery', k: 'wd', v: bk*2 + ((x - ix) % 2), span: 1, dk: -.003, run: 1});
    if (hatchX != null && hatchX > ix + 2 && (hearthX == null || Math.abs(hatchX - hearthX) > 0)) C.deco.push({c: hatchX, r: iy - 1, face: 'L', type: 'wd_hatch', k: 'wd', v: hashSeed('hatch', b.x) & 1, span: 1}); }
  if (FT && FT.floor) { let n = 0; for (let y = Y1; y >= iy + 5 && n < 2; y -= 2){ const id = FT.floor[n % FT.floor.length]; if (inside(ix, y) && !keep.has(at(ix, y)) && !took.has(at(ix, y)) && obj(id, ix, y, 0, {in: b, test})){ took.add(at(ix, y)); n++; } } }
  if (FT && C.deco){ const L = FT.walls, skipN = x => x <= ix + 3 || Math.abs(x - hx) <= 1 || x === hatchX, skipW = y => y <= iy + 3; let k = (hashSeed('fit268', C.P.id, b.x) % L.length);
    for (let x = ix + 4; x <= X1; x += 2){ if (skipN(x)) continue; const q = L[k++ % L.length]; C.deco.push({c: x, r: iy - 1, face: 'L', type: q[0], k: 'wd', v: q[1], span: 1}); if (x + 1 <= X1 && k % 2) C.deco.push({c: x + 1, r: iy - 1, face: 'L', type: 'itorch'}); }
    for (let y = iy + 4; y <= Y1; y += 2){ if (skipW(y)) continue; const q = L[k++ % L.length]; C.deco.push({c: ix - 1, r: y, face: 'R', type: q[0], k: 'wd', v: q[1], span: 1}); }
    if (FT.mat) for (let k2 = 0; k2 < 2; k2++) decals.push({c: ix + 2 + r.int(0, Math.max(0, iw - 4)), r: iy + 5 + r.int(0, Math.max(0, ih - 6)), type: 'd_rug'}); }
  else F.wallDeco(['itorch', 'ibanner', 'ishelf']);
  for (let k = 0; k < 3; k++) decals.push({c: ix + 1 + r.int(0, iw - 2), r: iy + 4 + r.int(0, Math.max(0, ih - 5)), type: 'd_straw'});
  b.keep = keep; return true; }

/* the trades' goods on show (iq-m5-273, the user, 12 Nov: "places get displays like a blacksmith or armour shop would ...
   stuff on display. or in an apothecary have potions or scientific stuff"): what a trade sets out so its room is read at
   a glance from the peek and while heroes are inside. wall: standing pieces with their backs to the two back walls (the
   near ones are cut away), behind the counter where there is one; floor: pieces out in the room, short of the counter's
   front and off the ways in; hang: wall pieces hung over the back walls where no tall piece stands ([type, look]). Each
   through the World Builder's placer (never on a way, a door's clear way, the common room's keeps or another piece),
   from the building's own stream; the rest of the room filled by its kit (KIT) round them. A place's metal and colours
   by its country and its own seed (suitLook) */
const TRADE_WALLS = new Set(['store', 'bakery', 'stables', 'coltbarn', 'mulefold', 'smithy', 'forge', 'fishhall', 'weirs', 'tradepost', 'chandlery', 'ropewalk', 'glassworks', 'jeweller', 'tailor', 'boathouse', 'lifeboathouse', 'anvilhall', 'tannery', 'fitter', 'herbhouse', 'shipwrights', 'smackhouse', 'pithead', 'cuttershall', 'cartyard', 'masonyard', 'driftstore', 'stiltloft', 'cordhouse', 'hedgeshed', 'boilinghouse', 'baskethouse', 'mendhouse', 'fellerslodge', 'shoehouse', 'sluicehouse', 'bellhut', 'guidehut', 'passhouse', 'barhouse', 'crosshouse']);
const DISPLAY = {
  armoury: {wall: ['suitstand', 'helmshelf', 'polerack', 'suitstand', 'helmshelf', 'suitstand'], floor: ['armstable', 'swordbarrel'], hang: [['wd_blades', 0], ['wd_heater', 0], ['wd_armour', 0], ['wd_heater', 5], ['wd_blades', 1]]},
  arms: {wall: ['polerack', 'suitstand'], floor: ['swordbarrel'], hang: [['wd_heater', 2], ['wd_blades', 0]]},
  smithy: {wall: ['toolrack', 'polerack', 'toolrack'], floor: ['cooltable', 'quench', 'swordbarrel'], hang: [['wd_shoes', 0], ['wd_tools', 0], ['wd_blades', 1], ['wd_shoes', 1]]},
  forge: {wall: ['toolrack', 'helmshelf', 'toolrack', 'polerack'], floor: ['cooltable', 'quench', 'swordbarrel', 'cooltable'], hang: [['wd_shoes', 0], ['wd_tools', 0], ['wd_blades', 0], ['wd_heater', 1]]},
  apothecary: {wall: ['potionshelf', 'strongbox', 'potionshelf', 'potionshelf'], floor: ['herbtable', 'alembic'], hang: [['wd_herbs', 0], ['wd_shelf', 0], ['wd_herbs', 1], ['wd_herbs', 2]]},
  herbhouse: {wall: ['potionshelf'], floor: ['alembic'], hang: [['wd_herbs', 1]]},
  jeweller: {wall: ['jewelcase', 'strongbox', 'jewelcase'], floor: [], hang: [['wd_shelf', 3]]},
  tailor: {wall: ['boltrack', 'garmentrail', 'boltrack', 'garmentrail'], floor: [], hang: [['wd_pegs', 0], ['wd_pegs', 1]]},
  fitter: {wall: ['boltrack', 'garmentrail'], floor: [], hang: [['wd_pegs', 2]]},
  bakery: {wall: ['hx_flourbin'], floor: ['breadtable', 'hx_kneadtrough'], hang: [['wd_shelf', 2], ['wd_herbs', 0], ['wd_shelf', 0]]},
  tradepost: {wall: ['goodsshelf', 'cratestack', 'goodsshelf'], floor: [], hang: [['wd_shelf', 3], ['wd_lanterns', 0]]},
  store: {wall: ['hx_cheeserack', 'goodsshelf', 'hx_applerack', 'hx_meatsafe'], floor: ['hx_hamrack', 'baskets'], hang: [['wd_shelf', 0], ['wd_herbs', 1], ['wd_shelf', 3]]},
  chandlery: {wall: ['hx_lanternshelf', 'goodsshelf', 'goodsshelf'], floor: ['tx_ropebollard', 'tx_tarpot'], hang: [['wd_lanterns', 1], ['wd_wheel', 0], ['wd_net', 0]]},
  ropewalk: {wall: [], floor: ['tx_ropebollard', 'tx_tarpot'], hang: [['wd_lanterns', 0], ['wd_wheel', 0]]},
  fishhall: {wall: ['tx_fishboxes', 'tx_crabpots'], floor: ['tx_netheap', 'tx_fishboxes'], hang: [['wd_net', 0], ['wd_oars', 0], ['wd_net', 1], ['wd_lanterns', 1]]},
  weirs: {wall: [], floor: ['tx_netheap', 'tx_fishboxes'], hang: [['wd_eeltrap', 0], ['wd_net', 0]]},
  stables: {wall: ['hx_saddlerack', 'hx_hayrack', 'hx_cornbin'], floor: ['hx_tackchest'], hang: [['wd_straps', 0], ['wd_shoes', 0], ['wd_straps', 1]]},
  coltbarn: {wall: ['hx_saddlerack', 'hx_hayrack'], floor: ['hx_tackchest'], hang: [['wd_straps', 0], ['wd_shoes', 1]]},
  mulefold: {wall: ['hx_saddlerack', 'hx_hayrack'], floor: ['hx_tackchest'], hang: [['wd_straps', 1], ['wd_shoes', 0]]},
  // the workshops only one town has: what each makes or goes out with, so it is read from the peek like any trade
  // (yields: the common pieces that make room for them)
  boathouse: {yields: ['f_sacks'], wall: ['upboat', 'ox_oarstand', 'ox_oarstand'], floor: ['tx_tarpot', 'ropecoil'], hang: [['wd_oars', 0], ['wd_wheel', 0], ['wd_oars', 1], ['wd_lanterns', 0]]},
  lifeboathouse: {yields: ['f_sacks'], wall: ['ox_oarstand'], floor: ['ropecoil', 'tx_ropebollard'], hang: [['wd_lanterns', 0], ['wd_oars', 0], ['wd_net', 0]]},
  shipwrights: {yields: ['f_kegs'], wall: ['hx_toolwall', 'tx_spars', 'plankpile', 'hx_toolwall'], floor: ['tx_figurehead', 'workbench2', 'sawhorse', 'tx_tarpot'], hang: [['wd_tools', 0], ['wd_wheel', 0], ['wd_oars', 0], ['wd_lanterns', 0]]},
  smackhouse: {yields: ['f_sacks', 'f_barrels'], wall: ['tx_sailrack', 'netrack', 'tx_fishboxes'], floor: ['tx_netheap', 'tx_crabpots'], hang: [['wd_net', 0], ['wd_wheel', 0], ['wd_oars', 0], ['wd_lanterns', 0]]},
  baskethouse: {yields: ['f_sacks'], wall: ['ox_withybundles', 'tx_basketstall', 'ox_withybundles'], floor: ['ox_withysoak', 'creelheap', 'creels'], hang: [['wd_eeltrap', 0], ['wd_reeds', 0], ['wd_eeltrap', 1]]},
  cordhouse: {yields: [], wall: ['tx_cordrack', 'tx_cordrack', 'tx_cordrack'], floor: ['ropecoil'], hang: [['wd_lamps', 0], ['wd_reeds', 0]]},
  boilinghouse: {yields: ['f_hearth'], wall: ['f_sacks', 'woodstack'], floor: ['tx_saltboil', 'tx_saltboil'], hang: [['wd_tools', 0]]},
  stiltloft: {yields: [], wall: ['tx_stiltrack', 'hx_toolwall', 'tx_stiltrack'], floor: ['ox_polelathe'], hang: [['wd_tools', 0], ['wd_reeds', 0], ['wd_net', 0]]},
  bellhut: {yields: ['f_sacks', 'f_barrels'], wall: ['ox_oarstand', 'netrack'], floor: ['ropecoil', 'tx_netheap'], hang: [['wd_watchbell', 0], ['wd_oars', 0], ['wd_lanterns', 0]]},
  driftstore: {yields: ['f_bench'], wall: ['fx_driftwood', 'tx_anchorchain'], floor: ['shellheap'], hang: [['wd_wheel', 0], ['wd_net', 0], ['wd_lanterns', 0]]},
  eggerhut: {yields: ['f_sacks'], wall: ['ropecoil', 'creels'], floor: [], hang: [['wd_straps', 0], ['wd_lanterns', 0]]},
  icehut: {yields: ['f_barrels'], wall: ['fishrack'], floor: ['ox_iceblocks'], hang: [['wd_tools', 0], ['wd_net', 0]]},
  hedgeshed: {yields: ['f_sacks'], wall: ['hx_toolwall', 'ox_withybundles', 'ox_withybundles'], floor: [], hang: [['wd_tools', 0], ['wd_straps', 0]]},
  cartyard: {yields: ['f_barrels', 'f_bench'], wall: ['hx_toolwall', 'hx_saddlerack'], floor: ['tx_wheelwright'], hang: [['wd_straps', 0], ['wd_tools', 0], ['wd_shoes', 0]]},
  sluicehouse: {yields: ['f_sacks'], wall: ['hx_toolwall', 'chainwinch', 'ropecoil'], floor: [], hang: [['wd_tools', 0], ['wd_lanterns', 0]]},
  shearbarn: {yields: [], wall: ['ox_woolweigh'], floor: ['ox_shearingboard', 'balelot'], hang: [['wd_tools', 0], ['wd_straps', 0]]},
  fold: {wall: ['hx_hayrack', 'ox_hurdles'], floor: [], hang: [['wd_straps', 0]]},
  fellerslodge: {yields: [], wall: ['hx_toolwall', 'plankpile'], floor: ['sawhorse'], hang: [['wd_tools', 0], ['wd_antlers', 0]]},
  masonyard: {yields: [], wall: ['hx_toolwall'], floor: ['tx_stonecarver', 'bankerstone'], hang: [['wd_tools', 0]]},
  cuttershall: {wall: ['jewelcase', 'strongbox', 'jewelcase'], floor: ['cutwheel'], hang: [['wd_shelf', 3], ['wd_lamps', 0]]},
  furnacehouse: {yields: [], wall: ['toolrack', 'ingotstack'], floor: ['dx_ingotmoulds', 'cooltable'], hang: [['wd_tools', 0]]},
  anvilhall: {wall: ['toolrack', 'polerack'], floor: ['quench', 'cooltable'], hang: [['wd_tools', 0], ['wd_shoes', 0], ['wd_blades', 0]]},
  pithead: {yields: [], wall: ['hx_toolwall', 'dx_toolrack'], floor: ['oretub'], hang: [['wd_lanterns', 0], ['wd_tools', 0]]},
  glassworks: {yields: [], wall: ['tx_glassstall', 'toolrack'], floor: ['glassoven'], hang: [['wd_lamps', 0], ['wd_shelf', 3]]},
  bellfoundry: {yields: [], wall: ['toolrack', 'ingotstack'], floor: ['bellframe'], hang: [['wd_watchbell', 0], ['wd_tools', 0]]},
  assayhouse: {wall: ['strongbox', 'potionshelf'], floor: ['tradescales', 'alembic'], hang: [['wd_tally', 0], ['wd_shelf', 0]]},
  tannery: {yields: [], wall: ['hx_hideframe', 'hiderack', 'hiderack'], floor: ['tanvat'], hang: [['wd_pelt', 0], ['wd_straps', 0]]},
  customhouse: {yields: [], wall: ['pigeonholes'], floor: ['tradescales', 'tx_measures'], hang: [['wd_tally', 0], ['wd_lanterns', 0]]},
  crosshouse: {yields: [], wall: [], floor: ['tx_measures', 'baskets'], hang: [['wd_tally', 0]]},
  reedstore: {yields: [], wall: ['tx_thatchbundles'], floor: [], hang: [['wd_reeds', 0], ['wd_tools', 0], ['wd_reeds', 1]]},
  guidehut: {yields: [], wall: ['ropecoil'], floor: [], hang: [['wd_lanterns', 0], ['wd_straps', 0]]},
  bothy: {wall: ['ropecoil'], floor: [], hang: [['wd_lanterns', 0], ['wd_straps', 0]]},
  watchhut: {wall: [], floor: [], hang: [['wd_watchbell', 0], ['wd_lanterns', 0]]},
  wisphouse: {wall: [], floor: [], hang: [['wd_lamps', 0], ['wd_reeds', 0]]},
  passhouse: {yields: [], wall: [], floor: [], hang: [['wd_tally', 0], ['wd_lanterns', 0]]},
  droveyard: {wall: ['ox_hurdles'], floor: [], hang: [['wd_straps', 0], ['wd_shoes', 0]]},
  barhouse: {yields: [], wall: ['ropecoil'], floor: ['tx_anchorchain'], hang: [['wd_lanterns', 0]]}};

/* a harness's metal and its tabard by the place (view/propart.js suitstand: v & 3 the metal, v >> 2 the colour): the
   Cinder Reach's blackened iron, the capital's gilt, the Frostspine's latten, bright steel elsewhere, a second metal now
   and then; the tabards in the place's own colour, a neighbour or two beside it */
const suitLook = (P, k) => { const h = hashSeed('suit273', P ? P.id : '', k), m0 = !P ? 0 : P.region === 'cinder' ? 1 : P.kind === 'capital' ? 2 : P.region === 'frostspine' ? 3 : 0;
  return (k % 3 === 2 ? (m0 + 1 + (h & 1)) & 3 : m0) | (((hashSeed('tabard273', P ? P.id : '') + (h >> 3) % 2 + k) % 8) << 2); };
// (the common pieces a workshop's own things take the place of: the smith's rack with its sword, the fallen beam, iq-m5-436)
const YIELDS = ['f_rack', 'f_beam'];
function display(b, C, D, Q){
  const {PL, at, deco} = C, {ix, iy, iw, ih} = b, X1 = ix + iw - 1, Y1 = iy + ih - 1, {test, way, r, counter} = Q, tall = new Set();
  if (D.yields) for (const p of C.props.slice()) if ((YIELDS.includes(p.type) || D.yields.includes(p.type)) && p.x >= ix && p.x < X1 + 1 && p.y >= iy && p.y < Y1 + 1) PL.clear(p, 'trade');
  // the back walls, from the corner out along each in turn, so the pieces spread along both
  const wallCells = []; for (let k = 0; k < Math.max(iw, ih); k++){ if (k < iw) wallCells.push([ix + k, iy]); if (k > 0 && k < ih) wallCells.push([ix, iy + k]); }
  let n = 0, start = r.int(0, 1);
  for (let i = 0; i < D.wall.length && n < Math.round((iw + ih)*.55); i++){ const id = D.wall[i], E = entry(id); if (!E) continue;
    for (let j = 0; j < wallCells.length; j++){ const [x, y] = wallCells[(j*2 + start + i) % wallCells.length]; if (way.has(at(x, y)) || counter && x === ix && y > iy && y <= iy + 3) continue;      /* (the way round behind the counter kept: its end and the trader's lane) */
      const v = id === 'suitstand' ? suitLook(C.P, i) : id === 'goodsshelf' || id === 'potionshelf' || id === 'boltrack' || id === 'helmshelf' ? i + r.int(0, 3) : r.int(0, 3);
      if (PL.put(id, x, y, v, Object.assign({test, noRepeat: true}, E.k === 'model' ? {in: b} : null, E.front != null ? {face: x === ix && y > iy ? 1 : 0} : null))){ tall.add(at(x, y)); n++; break; } } }      /* (its back to the wall its cell stands at: near the corner the nearest wall by pull was the other one, and a rack stood out on the floor, 437) */
  // out on the floor: near the room's middle, short of the counter's front, never at the wall
  const y0 = counter ? iy + 4 : iy + 1, cells = []; for (let y = y0; y <= Y1 - 1; y++) for (let x = ix + 1; x <= X1 - 1; x++) if (!way.has(at(x, y))) cells.push([Math.abs(x - (ix + iw/2)) + Math.abs(y - (y0 + Y1)/2) + r()*.5, x, y]);
  cells.sort((p, q) => p[0] - q[0]);
  for (const id of D.floor){ for (const [, x, y] of cells){ if (way.has(at(x - 1, y)) && way.has(at(x + 1, y))) continue; if (PL.put(id, x, y, r.int(0, id === 'tx_saltboil' ? 1 : 3), {test, noRepeat: true, in: b})) break; } }      /* (a boiling pan's fire turned to the eye) */
  // hung on the back walls where nothing tall stands in front, spaced
  const slots = []; for (let x = ix + 1; x <= X1; x += 2) if (!tall.has(at(x, iy))) slots.push([x, iy - 1, 'L']); for (let y = iy + 2; y <= Y1; y += 2) if (!tall.has(at(ix, y))) slots.push([ix - 1, y, 'R']);
  const has = new Set(deco.filter(d => d.r === iy - 1 && d.face === 'L' || d.c === ix - 1 && d.face === 'R').map(d => d.c + ',' + d.r)), near = (c, rr, f) => [-1, 0, 1].some(k => has.has(f === 'L' ? (c + k) + ',' + rr : c + ',' + (rr + k)));
  let h = 0; for (const [c, rr, f] of r.shuffle(slots)){ if (h >= D.hang.length) break; if (near(c, rr, f)) continue; const [type, v] = D.hang[h++]; deco.push({c, r: rr, face: f, type, k: 'wd', v, span: 1}); has.add(c + ',' + rr); }
}
/* a building's lines of one-cell seats, counters, desks and bookcases laid again as long pieces (U9 in R1, world/place.js
   spanRuns): an inn's, tavern's or hall of drink's counter becomes its bar */
const BAR_SVC = /^(inn|tavern|meadhall|longhouse|alehouse)$/;
function spanIn(PL, b, P){ PL.spanRuns({rect: {x: b.x, y: b.y, w: b.w, h: b.h}, bar: BAR_SVC.test(b.svc || ''), wood: woodOfStyle(styleKeyOf(P))}); }      /* (in the town's own wood, view/longprops.js WOODS) */
const styleKeyOf = P => { const S = styleOf(P); return Object.keys(PLACE_STYLE).find(k => PLACE_STYLE[k] === S) || ''; };
function enrich(b, C){
  const {PL, at, used, tiles, deco, decals} = C, {ix, iy, iw, ih, svc} = b, X1 = ix + iw - 1, Y1 = iy + ih - 1, cx = ix + Math.floor(iw/2), cy = iy + Math.floor(ih/2);
  if (iw < 2 || ih < 2) return; const K = KIT[svc === 'home' ? (b.poor ? 'poor' : 'home') : KIT_OF[svc] || 'goods'], r = rng(hashSeed('enrich', svc, b.x, b.y, b.w, b.h));
  // the way kept clear: from inside each door straight in, then across to the middle of the room
  const way = new Set(), inside = (x, y) => x >= ix && x <= X1 && y >= iy && y <= Y1;
  for (const [dx0, dy0, sx, sy] of b.doors || []){ let x = dx0 - sx, y = dy0 - sy; for (let k = 0; k < 40 && inside(x, y); k++){ way.add(at(x, y)); if (x === cx && y === cy) break; if (sx ? x !== cx : y !== cy){ x -= sx; y -= sy; } else if (x !== cx) x += Math.sign(cx - x); else y += Math.sign(cy - y); } }
  if (b.keep) for (const i of b.keep) way.add(i);      // a common room's ways, the bar's front, the stair's foot, the dance floor (iq-m5-076)
  const test = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ if (!inside(xx, yy) || way.has(at(xx, yy))) return 'way'; } return null; };
  // (what stands in the room: its things, sprites and models, cell by cell)
  const cellsN = () => { const S = new Set(); for (const p of C.props) if (inside(Math.floor(p.x), Math.floor(p.y))) S.add(at(Math.floor(p.x), Math.floor(p.y))); for (const o of C.objs) if (o.in === b) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) S.add(at(x, y)); return S.size; },
    area = iw*ih - way.size, goal = Math.round(area*(b.pub ? .3 : K.fill));
  const pick = L => { let t = 0; for (const e of L) t += e[1]; let u = r()*t; for (const e of L){ u -= e[1]; if (u < 0) return e[0]; } return L[0][0]; };
  const place = (id, x, y, face) => { const E = entry(id); if (!E) return null; const v = E.k === 'model' && (E.foot || [1, 1])[0] !== (E.foot || [1, 1])[1] ? r.int(0, 1)*4 : 0;
    return PL.put(id, x, y, v, Object.assign({test, noRepeat: true}, E.k === 'model' ? {in: b} : null, E.front != null ? {face} : null)); };
  // a shop's long counter across the room, a step in from the back wall, a gap where the way runs (its trader behind it)
  if (K.counter && ih >= 5 && iw >= 4) for (let x = ix + 1; x < X1; x++){ if (!way.has(at(x, iy + 2))) PL.put('counter', x, iy + 2, 0, {test, in: b}); }
  // an inn's or a tavern's bar (iq-m5-068): a short counter across the corner by the kegs, the barkeep behind it
  if (K === KIT.hall && !b.pub && /^(inn|tavern|meadhall|longhouse)$/.test(svc) && iw >= 6 && ih >= 5) for (let x = X1 - 2; x <= X1; x++){ if (!way.has(at(x, iy + 2))) PL.put('counter', x, iy + 2, 0, {test, in: b}); }
  // the pick of the shop's goods on show by the door (iq-m5-143, the user's point 8): plinths, stands and glazed cases
  // just inside, where a customer coming in sees them first (what stands on them is the shop's own shelf, drawn by the
  // town each hour: CityMap.showGoods); a smithy shows its own work on stands
  const SA = SHOW_AT[svc]; if (SA && !b.pub && iw >= 5 && ih >= 5){ b.shows = []; const ins = (b.doors || []).map(([dx, dy, sx, sy]) => [dx - sx, dy - sy]), cand = [];
    for (let y = iy; y <= Y1; y++) for (let x = ix; x <= X1; x++){ if (way.has(at(x, y))) continue; let dd = 99; for (const [qx, qy] of ins) dd = Math.min(dd, Math.abs(qx - x) + Math.abs(qy - y)); if (dd >= 1 && dd <= 5) cand.push([dd + (x === ix || x === X1 || y === iy || y === Y1 ? 0 : .6), x, y]); }
    cand.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]);
    const near1 = (x, y) => b.shows.some(q => Math.abs(q.x - x) + Math.abs(q.y - y) < 2);
    for (const [, x, y] of cand){ if (b.shows.length >= SA.length) break; if (near1(x, y)) continue; const id = SA[b.shows.length]; if (PL.put(id, x, y, b.shows.length % 2, {test, in: b, face: 'wall'})) b.shows.push({x, y, k: id}); } }
  if (DISPLAY[svc] && !b.pub && Math.min(iw, ih) >= (DISPLAY[svc].yields ? 2 : 3)) display(b, C, DISPLAY[svc], {test, way, r: rng(hashSeed('display273', svc, b.x, b.y, b.w, b.h)), counter: K.counter && ih >= 5 && iw >= 4});      // the trade's goods on show (iq-m5-273)
  // light enough to work and trade by: one in a small room, two in a big one
  if (K.light){ const n = iw*ih >= 30 ? 2 : 1, spots = [[ix, cy], [X1, cy], [cx, Y1], [ix, Y1], [X1, iy]]; let got = 0; for (const [x, y] of spots){ if (got >= n) break; const q = PL.put(K.light, x, y, 0, {test, noRepeat: true, lightGap: 3}); if (!q) continue; if (PL.ruleWhy(K.light, Math.floor(q.x), Math.floor(q.y), 0) === 'seat'){ PL.undo(q); continue; } got++; } }      /* (447: a light no spot near will take clear of a seat's front tries the next corner: the toll tower's stood before its bench) */
  // along the walls (backs to them), then on the floor between, till about a third of the floor is taken
  const wallCells = []; for (let x = ix; x <= X1; x++) wallCells.push([x, iy], [x, Y1]); for (let y = iy + 1; y < Y1; y++) wallCells.push([ix, y], [X1, y]);
  r.shuffle(wallCells);
  for (const [x, y] of wallCells){ if (cellsN() >= goal) break; place(pick(K.wall), x, y, 'wall'); }
  for (let t = 0; t < area*2 && cellsN() < goal; t++){ const x = ix + r.int(0, iw - 1), y = iy + r.int(0, ih - 1); if (x === ix || x === X1 || y === iy || y === Y1){ if (r() < .5) continue; } place(pick(K.floor), x, y, 'wall'); }
  // underfoot: a rug where people sit or trade, straw or ash on a working floor
  // (a rug is one woven piece, iq-m5-320: a rectangle about the room's middle, two by one to three by two by the room's size,
  // painted into the floor (view/carpet.js), never the odd cells scattered that drew as separate scraps)
  if (K.rug){ const n = K.rug === 'd_runner' ? 0 : Math.max(1, Math.round(area/18)); if (K.rug !== 'd_rug') for (let k = 0; k < n; k++){ const x = cx + r.int(-1, 1), y = cy + r.int(-1, 1); if (!decals.some(d => d.c === x && d.r === y)) decals.push({c: x, r: y, type: K.rug}); }
    else if (n){ const rw = area >= 40 ? 3 : 2, rh = area >= 24 ? 2 : 1, x0 = cx - Math.floor(rw/2), y0 = cy - Math.floor(rh/2) + r.int(0, 1), pal = ['crimson', 'royal', 'madder', 'plum', 'forest', 'ochre'][hashSeed('rug', b.x, b.y) % 6];
      for (let yy = y0; yy < y0 + rh; yy++) for (let xx = x0; xx < x0 + rw; xx++) if (xx >= ix && xx <= X1 && yy >= iy && yy <= Y1 && !decals.some(d => d.c === xx && d.r === yy)) decals.push({c: xx, r: yy, type: 'd_rug', pal}); } }
  // hangings and shelves along the back walls where furnish left room (never the same twice running, src/world/place.js)
  const has = new Set(deco.filter(d => d.r === iy - 1 && d.c >= ix && d.c <= X1 && d.face === 'L' || d.c === ix - 1 && d.r >= iy && d.r <= Y1 && d.face === 'R').map(d => d.c + ',' + d.r));
  const slotsL = [], slotsR = []; for (let x = ix; x <= X1; x++) if (!has.has(x + ',' + (iy - 1)) && !has.has((x - 1) + ',' + (iy - 1)) && !has.has((x + 1) + ',' + (iy - 1))) slotsL.push([x, iy - 1]);
  for (let y = iy + 1; y <= Y1; y++) if (!has.has((ix - 1) + ',' + y) && !has.has((ix - 1) + ',' + (y - 1)) && !has.has((ix - 1) + ',' + (y + 1))) slotsR.push([ix - 1, y]);
  if (K.hang && K.hang.length){ PL.wallDeco(slotsL, 'L', K.hang, .45, r); PL.wallDeco(slotsR, 'R', K.hang, .45, r); }
}

/* ------------------------------------------------------------------ the people */
/* the townsfolk's looks by their role: view/folklook.js (iq-m5-111: a look of the person's own sex, shared with the
   portraits on quest cards and the talk card) */
const SAY = {
  // the common room (iq-m5-076): the minstrel's songs (the realm's own, never a real song's words), the barmaids, the
  // patrons' toasts, and the courtesans' few words, kept plain and polite (the standing rule: tasteful and off-screen)
  minstrel: ['Oh, the barley stands gold on the Haysel hills...', 'And the river ran grey to the sea, my love...', 'Fill up the cup, the road is long!', 'Here\'s a tune for the Ashgate fallen.',
    'Sing it with me now, all of you!', 'Seven came down from the Frostspine, and none of them went home...', 'Hey ho, the Candlemark snow!', 'A request? For a copper, anything.', 'This one\'s about a miller\'s daughter.',
    'And she danced on the bridge at Coldwater...', 'Who knows the chorus? Everyone? Good!', 'The lantern swings, the lantern swings...', 'Let the fiddle rest, I\'ve a new verse!'],
  barmaid: ['Mind your backs!', 'Two ales for the corner!', 'Who ordered the stew?', 'Coming through!', 'Another round, is it?', 'Feet off the table, love.', 'Kitchen\'s closing soon.', 'Pay at the bar, if you please.', 'Watch the step, it\'s wet.', 'Here you are, dears.'],
  patron: ['To the house!', 'Another round!', 'Your health!', 'Who\'s paying? Not me.', 'Play us a jig!', 'Bottoms up!', 'Best ale this side of the Grey.', 'Did you hear about the Cult?', 'Sing it again!', 'To absent friends.', 'Shove up, there\'s room.', 'One more, then home.'],
  courtesan: ['Evening, traveller.', 'You look like you have stories.', 'Sit a while, if you like.', 'A quiet night, for once.', 'Good evening to you.', 'Mind the minstrel, he bites.', 'Long road behind you?', 'Another time, perhaps.'],
  hand: ['Mind the ropes.', 'Blunts only in the ring.', 'That\'s our peg you\'re standing on.', 'He\'s asleep. Come back at noon.', 'Whose turn is the kettle?', 'Our lot are out. I drew the short straw.', 'Leave it at the marshal\'s.', 'I had him, till I slipped.'],
  walkedout: ['Quiet tonight. Good.', 'I had a different name up there.', 'Did you count the lights?', 'He\'s only looking. Let him look.', 'I still wake for the four o\'clock bell.', 'My feet are warm. Still can\'t get over it.'],
  shoemaker: ['Left foot first. It\'s lucky.', 'That\'s a seven, near enough.', 'I cut the tags blank. They fill them in.', 'Try walking to the door.'], 'altar-baker': ['Hot! Mind your hands!', 'It draws beautifully. Say what you like about them.', 'Seeds on the left ones.', 'Who took the end one?'],
  'relic-keeper': ['Boots, if you would.', 'Once round, and home.', 'She likes the sun.', 'Mind the cat.', 'It isn\'t worth anything. That\'s the point.', 'Softly.'],
  guard: ['Move along.', 'Keep the peace, now.', 'Gate shuts at dusk.', 'No trouble here.', 'Weapons sheathed in the square.', 'Seen a man in a grey hood?', 'Watch your purse by the market.', 'Ten years on this gate.', 'No brawling. I mean it.', 'Carts to the left, folk to the right.', 'Curfew bell at nine.', 'Heard the guild cleared a crypt.'],
  priest: ['The Dawn keeps you.', 'Light a candle, friend.', 'Peace on your road.', 'Alms for the poorhouse?', 'Vespers at sundown.', 'Saint Orra walked these streets once.', 'Bring your dead to us, not the river.', 'Bless you, and your blade.', 'The bell needs a new rope.'],
  smith: ['Hot iron waits for no one.', 'Mind the sparks!', 'Good steel, this.', 'Horseshoes, hinges, helms. Name it.', 'That edge wants a proper grind.', 'Coal\'s dear this month.', 'Strike while it glows!', 'Bellows! Put your back in it!', 'I mend blades, not tempers.'],
  trader: ['Fresh today!', 'Two for a copper!', 'Best prices in town!', 'Come and look!', 'Ribbons, buttons, needles!', 'From over the sea, this!', 'Last one, going cheap!', 'Taste before you buy!', 'Apples, crisp as frost!', 'Honest weights, honest prices!', 'Salt! Spice! Candles!', 'You won\'t find it cheaper!'],
  child: ['Catch me!', 'Are you real adventurers?', 'I want to be a knight!', 'Mum says no.', 'Is that a real sword?', 'Did you kill a dragon?', 'Race you to the well!', 'I found a frog!', 'Can I hold your shield?', 'My brother says ghosts are real.', 'Tag! You\'re it!', 'Show us a trick!'],
  beggar: ['Spare a coin?', 'Bless you, kind sir.', 'Cold night coming.', 'A crust, for an old soldier?', 'Bless your boots, friend.', 'Lost it all at the Ashgate.', 'Just a copper, for soup.', 'Saint keep your kindness.', 'Seen better days. Seen worse.'],
  noble: ['How quaint.', 'Mind the hem.', 'The ball is next week.', 'Must they let carts in here?', 'Father will hear of this.', 'Such a dreary little square.', 'Is that the guild? Rather muddy.', 'Do keep up, dear.', 'One simply cannot find good help.'],
  docker: ['Heave!', 'Tide\'s turning.', 'Ship from the islands.', 'Mind your head, crate coming!', 'Rope! Who\'s got the rope?', 'Cargo\'s late. Again.', 'Wind\'s fair for the south.', 'Salt pork and tar, every day.', 'One more barrel and I\'m done.'],
  miner: ['Deep seam today.', 'Mind the carts!', 'Dust in my lungs.', 'Canary\'s still singing. Good.', 'Struck copper, they say.', 'Pit props are rotten.', 'Lamps lit? Down we go.', 'Hear that rumble? Not again.', 'Pay day can\'t come soon enough.'],
  fishwife: ['Fresh herring!', 'Eels, live eels!', 'Caught this morning!', 'Cockles and mussels!', 'Smell that? That\'s the sea!', 'Gut it for you, no charge!', 'Mackerel, shining like silver!', 'Crab, still kicking!', 'Don\'t poke the fish, buy it!'],
  juggler: ['Three balls, never a drop!', 'Watch closely now.', 'One more and I\'ll try four.', 'A copper for the hat, friend?', 'Keep your eyes on the red one.', 'Steady hands, that\'s the trick.'],
  player: ['A song for a copper?', 'Have you heard the one about the knight?', 'Gather round, gather round!', 'Tonight: the Fall of the Ashgate!', 'A tale of wyrms and woe!', 'Applause is free. Coins are kinder.'],
  innkeeper: ['Rooms upstairs!', 'Hot stew, cold ale.', 'Boots off before the beds!', 'Full up tonight, sorry.', 'Breakfast at first light.', 'Clean straw, no fleas. Mostly.'],
  barkeep: ['What\'ll it be?', 'Another round?', 'No fighting in here.', 'Tab\'s getting long, friend.', 'Fresh barrel just tapped.', 'Last orders soon.'],
  farmer: ['Rain\'s good for the barley.', 'Market day!', 'Crows took half the seed.', 'Cow\'s calving tonight.', 'Hay\'s in, thank the saints.', 'Cheese, eggs and onions!'],
  scholar: ['Mind the books, please.', 'Fascinating, if true.', 'Where did I put my spectacles?', 'The old rolls say otherwise.', 'Ink, vellum, and patience.', 'Footnotes are where the truth hides.', 'Herbs for the head, herbs for the gut.', 'I\'ve a theory about the Ashgate.', 'Quiet is a scholar\'s wage.'],
  rain: ['Get under cover!', 'Soaked to the bone.', 'This won\'t let up.', 'Inside, quick!', 'Mind the puddles!', 'My washing!', 'Gutters are overflowing.', 'Hood up, love.', 'The square\'s a river.', 'Rain\'s in my boots.', 'Shelter in the doorway!', 'Smells like more coming.'],
  night: ['Lock your doors.', 'Who\'s there?', 'Late again.', 'Hush, folk are sleeping.', 'Owls out tonight.', 'Watch your step, no moon.', 'Home before the curfew bell.', 'Something moved in the lane.', 'Goodnight, neighbour.'],
  common: ['Morning!', 'Did you hear about the barrow?', 'Prices these days!', 'The guild\'s in town, I see.', 'Lovely weather.', 'My back!', 'Have you seen my cat?', 'Bread\'s gone up again.', 'My cousin saw a ghost.', 'Wedding at the chapel Saturday.', 'Mind the cart!', 'The well\'s gone brackish.', 'Is that the Company?', 'Market\'s busy today.', 'Taxes, taxes, taxes.', 'Who left the gate open?', 'Lovely day for a walk.', 'They say the Cult\'s about.', 'My knees know it\'ll rain.', 'Good day to you!', 'The baker\'s burnt it again.'],
  lamp: ['Lamps, lamps!', 'Light against the dark.', 'One more street.', 'Mind the ladder!', 'Oil\'s low tonight.', 'Every lamp a little sun.', 'Long way round tonight.', 'Wick\'s too short again.', 'There. Now you can see.'],
  hero: ['Busy place, this.', 'Anyone seen the Steward\'s list?', 'Good to sleep under a roof.', 'Smell that bread!', 'Keep an eye on your purse.', 'Fine town. Shame about the ale.', 'Folk keep staring at the gear.', 'Let\'s find a decent inn.', 'Back to the road soon.', 'Nice to walk without a torch.', 'Wonder what\'s on the board.', 'A day off. Imagine that.', 'Children keep asking for stories.', 'Prices are steep here.', 'I could get used to this.', 'Don\'t buy the first pie you see.', 'Look at the size of that market.', 'Quiet streets. Suspicious.'],
  rival: ['Didn\'t expect you lot here.', 'Out of our way, we\'ve a contract.', 'Nice gear. Shame about the guild.', 'Buy you a drink? Kidding.', 'See you at the next dungeon.', 'We cleared it first, you know.', 'Your Steward still on duty?', 'Heard you lost a fight.', 'Same inn again? Typical.', 'Mind your own road.', 'Still a grade behind us.', 'Truce for today. Today.'],
  ball: ['Have you seen the gowns?', '{h} spared no expense.', 'Music from the manor all night!', 'They say a duke is coming.', 'I\'d love a peek inside.', 'Torches all along the lane!', '{h} has hired a whole band.', 'Mind the carriages!', 'Dancing till dawn, I\'ll bet.'],
  fair: ['Pies, hot pies!', 'Win a ham, three throws a penny!', '{h} is paying for the ale!', 'Who\'s for the tug of war?', 'Prize pig, look at him!', 'Fortunes told, futures sold!', 'Mind the juggler!', 'Apple bobbing by the well!', 'Best harvest in years.']};
/* a townsperson's trade, for what they talk about: the many trades of sim/life.js fall into a few kinds */
const ROLE_SAY = [[/guard|watch|knight|sergeant|captain|castellan|soldier/, 'guard'], [/priest|acolyte|sister|almoner|verger|sexton|hermit|pilgrim/, 'priest'],
  [/smith|forge|founder|striker|armourer|fitter|farrier/, 'smith'], [/trader|stall|seller|merchant|tinker|pedlar|chandler|factor|moneychanger|cobbler|tailor|seamstress|baker/, 'trader'],
  [/child|urchin|boy|lark/, 'child'], [/beggar/, 'beggar'], [/noble|courtier|lady|footman|herald|steward/, 'noble'],
  [/dock|porter|sailor|ship|rope|cooper|harbour|customs|boat|smuggler/, 'docker'], [/miner|mine|assayer|smelter|charcoal/, 'miner'], [/fish|eel|net-mender/, 'fishwife'],
  [/player|bard|juggler|skald|acrobat|fire-eater|fortune/, 'player'], [/innkeeper|cook|chamber|pot-boy|hearth/, 'innkeeper'], [/barkeep|serving|cellar/, 'barkeep'],
  [/farmer|shepherd|herder|miller|beekeeper|drover|garden|woodcutter|hunter|trapper|reed|leech/, 'farmer'], [/scholar|librar|copyist|scribe|clerk|apothecary|herb/, 'scholar']];
const sayFor = role => { if (!role) return SAY.common; if (SAY[role]) return SAY[role]; for (const [re, k] of ROLE_SAY) if (re.test(role)) return SAY[k]; return SAY.common; };
const pick = a => a[Math.floor(Math.random()*a.length)];
/* the cries of each trade that sells in the open: what is called over a market to nobody in particular */
const CRIES = new Map([SAY.trader, SAY.fishwife, SAY.player].map(L => [L, L.filter(t => /!$/.test(t) && !/^Don't/.test(t))]));
/* the drawn window round the camera, in tile diagonals: a phone's screen at the widest zoom, with room for tall sprites */

const hsh = (...a) => hashSeed(...a);
const nearestB = (list, w) => { let best = null, bd = 1e9; for (const B of list){ const dd = Math.abs(B.x + B.w/2 - w.x) + Math.abs(B.y + B.h/2 - w.y); if (dd < bd){ bd = dd; best = B; } } return best; };
/* everyone in a town keeps hours of their own, the same every day (iq-m5-436; at 6:00 the whole place walked out of its
   doors and at 21:00 all of it went in): the clock as a lark or an owl lives it, up to this many hours early or late, a
   little further apart at night than of a morning; the shops' hours are theirs (view/perform.js HOURS) */
export const TOWN_OWN = {rise: 1.1, bed: 1.35};
const ownClock = (w, hour) => (hour - w.own*(hour >= 3 && hour < 12 ? TOWN_OWN.rise : TOWN_OWN.bed) + 24) % 24;
/* the nameless passers-by are dealt their hours evenly, early to late: by chance 16 of Greywater's 42 had risen within
   two minutes of each other */
const dealtHour = (place, id) => ((+String(id).replace(/\D/g, '')*.618034 + (hsh(place, 'own') % 997)/997) % 1)*1.9 - .95;
/* the most townsfolk about a place's square at once: room for the busiest ordinary day and a little over, never a
   reason to thin one (the user's 80, 40 and 20 of 24 Dec are for the crowds an event draws, 443 and 444); past it a stroll
   goes by the streets round about (CityMap.full) */
export const SQ_CAP = {capital: 110, port: 84, mining: 96, village: 26, other: 60};
const capOf = kind => SQ_CAP[kind] || SQ_CAP.other;
/* the streets' extra life, by kind of place: a market crowd by day, cats, dogs and hens, porters and carts, lamplighters */
/* (the great cities, METRO, scaled with their size: Highmoor's crowd fills its three squares, its quarters' streets) */
const LIFE = {capital: {crowd: 89, cats: 12, dogs: 9, hens: 0, porters: 16, carts: 8, lighters: 6}, port: {crowd: 49, cats: 10, dogs: 5, hens: 0, porters: 16, carts: 5, lighters: 3},
  mining: {crowd: 37, cats: 5, dogs: 6, hens: 3, porters: 10, carts: 6, lighters: 3}, hold: {crowd: 36, cats: 2, dogs: 5, hens: 3, porters: 3, carts: 1, lighters: 1},
  stilt: {crowd: 34, cats: 4, dogs: 1, hens: 3, porters: 3, carts: 0, lighters: 1}, town: {crowd: 42, cats: 4, dogs: 3, hens: 3, porters: 4, carts: 2, lighters: 1},
  village: {crowd: 15, cats: 2, dogs: 2, hens: 6, porters: 1, carts: 1, lighters: 0}, camp: {crowd: 6, cats: 0, dogs: 3, hens: 2, porters: 4, carts: 2, lighters: 0},
  fair: {crowd: 30, cats: 1, dogs: 3, hens: 0, porters: 3, carts: 2, lighters: 0}};
/* TOWN CROWDS: FEWER (iq-m5-406, a phone's SETTINGS, view/saver.js TOWN_CROWD): the nameless passers-by and porters thinned,
   view only: a third of the passers-by kept, half the porters; one being followed or speaking is always kept. THIN.n: those left
   out of the last frame (tools/townframe.cjs) */
export const THIN = globalThis.__IQ_THIN = {force: null, n: 0};
/* NEAR GRID (iq-m5-406): the town's buildings and its things in 3D (a great city has thousands) looked up by where
   they stand instead of each one tested against the window every frame. Each is filed under the squares of the screen's
   own axes (u = x - y across, v = x + y down) that its footprint reaches; the window asks only the squares it covers, and
   every one found is still put to inWinRect itself, in the order of the list, so the same ones come out in the same order
   (the buildings and things never move once the town is laid out). NEAR_GRID.on = false: every one tested as before;
   __IQ_NEARCMP sets the two side by side (tools/townframe.cjs) */
export const NEAR_GRID = globalThis.__IQ_NEARGRID = {on: true, G: 12, asked: 0, found: 0, all: 0};
function nearGrid(list){ const G = NEAR_GRID.G, m = new Map(), q = new Uint32Array(list.length);
  list.forEach((o, i) => { const u0 = Math.floor((o.x - (o.y + o.h))/G), u1 = Math.floor((o.x + o.w - o.y)/G), v0 = Math.floor((o.x + o.y)/G), v1 = Math.floor((o.x + o.w + o.y + o.h)/G);
    for (let a = u0; a <= u1; a++) for (let b = v0; b <= v1; b++){ const k = a*100003 + b; let c = m.get(k); if (!c) m.set(k, c = []); c.push(i); } });
  return {list, m, q, t: 0, G}; }
/* the indices of the list's members the window (at pad) may reach, in the list's order; a superset of those inWinRect keeps */
function nearIn(N, w, pad){ const G = N.G, p = pad || 0, out = [], t = ++N.t, q = N.q;
  if (t === 0xffffffff){ q.fill(0); N.t = 1; }
  const a0 = Math.floor((w.u - w.wu - p)/G), a1 = Math.floor((w.u + w.wu + p)/G), b0 = Math.floor((w.v - w.vt - p)/G), b1 = Math.floor((w.v + w.vb + p)/G);
  for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++){ const c = N.m.get(a*100003 + b); if (c) for (const i of c) if (q[i] !== N.t){ q[i] = N.t; out.push(i); } }
  out.sort((x, y) => x - y); NEAR_GRID.asked++; NEAR_GRID.found += out.length; NEAR_GRID.all += N.list.length; return out; }
const thinOn = g => THIN.force != null ? !!THIN.force : !!(g && settingsOf(g).tcrowd && isPhone());
const thinned = (w, T) => { const k = w.crowd ? +String(w.id).slice(2) : w.porter ? +String(w.id).slice(2) : NaN; if (!(k >= 0)) return false;
  if (w.id === T.followId || T.bubbles.some(b => b.id === w.id)) return false; return w.crowd ? k % 3 !== 0 : k % 2 === 1; };
const PORT_LOOKS = ['tf_porter', 'tf_man_d', 'tf_docker'];

/* buildings drawn closed (iq-m5-018); off shows every building cut away as before (a debug switch) */
export const CITY = {closed: true};
/* the common rooms' own people (iq-m5-076); off for a speed comparison (tools/townperf.cjs PUB=0) */
export const PUB = {on: true};
/* a common room's evening (iq-m5-161, the user, 7 Nov: inns and taverns busy from dusk, the regulars already in by early
   evening, the room full and lively through the night, emptying towards closing): each patron comes in at an hour of
   their own between `come` (most of them early: the first by half past four, half in by about six) and goes home at an
   hour of their own between `go` (and never past the house's closing). most: patrons a room has at most (a room as
   big as a hundred cells or more the second); sit: the share who take a seat of an evening when they choose again; late:
   hours after their own hour a regular not yet seen (the room out of view) is already in their place, not at the door */
export const PUB_EVE = {come: [16.5, 20], early: 1.6, go: [22.5, 25.4], most: [20, 30], sit: .82, late: .4};
const hsh01 = (a, b) => { let h = 2166136261; for (const ch of a + '|' + b){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return (h % 10007)/10007; };
export function patronHours(place, id, b){ const [c0, c1] = PUB_EVE.come, [g0, g1] = PUB_EVE.go, H = hoursOf(b), shut = H ? H[1] - .3 : 99;
  const inAt = c0 + Math.pow(hsh01(place, id), PUB_EVE.early)*(c1 - c0), outAt = Math.min(shut, g0 + hsh01(place, id + 'o')*(g1 - g0)); return [inAt, Math.max(inAt + 2, outAt)]; }
/* lodging by temperament (iq-m5-076b): a lean towards the lively tavern (above 0) or the quieter inn (below 0) from the
   hero's traits and calling; lodgeChoice settles it, a tie by a seeded coin for the hero, the place and the stay */
export { LODGE_LEAN, lodgeLean, lodgeChoice } from '../sim/lodging.js';      // (moved to the sim, iq-m5-077)
import { lodgeChoice } from '../sim/lodging.js';
import { KEEPER_ROLE, keeperName } from '../sim/keepertalk.js';
/* peeking in (iq-m5-115, the user, 3 Nov: "when i pan over buildings that heroes can visit, i want the front walls to go
   down so i can peek in"; it amends the buildings rule of 29 Oct for the buildings heroes can visit): the building the
   middle of the screen is over (its walls and roof rise above its plot, so the screen's middle may be over the roof
   while the ground under it is just behind), or the one it has come within a cell and a half of, opens as a followed
   hero's would: its roof and front walls ease away, its two back walls stand to their full height with what hangs on
   them, any wall inside it is cut low with a capstone like the Guild Quarter's (view/world.js cutWall: d.cut), and its
   people, furniture and lights are seen. One at a time; a home (and a port's warehouse) never. reach: cells round the
   plot; keep: the one open stays while the next is not clearly nearer (no flicker on a pan along a street) */
export const PEEK = {on: true, reach: 1.5, keep: .6, scan: 48};
export const NO_PEEK = new Set(['home', 'store']);
/* a gull (the Skerry Coast's shore, iq-m5-352): white with a grey back and a yellow bill; perched, it shifts and now and
   then lifts its wings; flying, a white gull's crook of wings beating slowly */
export function gull(g, x, y, t, flying){ x = Math.round(x); y = Math.round(y); const W = '#f6f8fa', S = '#c8ced6', B = '#7c8694', K = '#2e2c32';
  if (flying){ const up = Math.sin(t*4) > 0, wy = up ? -3 : 1;      // the wings' crook beating, white below, grey above, black tips
    g.fillStyle = B; g.fillRect(x - 7, y + wy, 2, 1); g.fillRect(x + 6, y + wy, 2, 1); g.fillStyle = S; g.fillRect(x - 5, y + (up ? -2 : 0), 3, 1); g.fillRect(x + 3, y + (up ? -2 : 0), 3, 1); g.fillRect(x - 3, y - 1, 2, 1); g.fillRect(x + 2, y - 1, 2, 1);
    g.fillStyle = W; g.fillRect(x - 1, y - 1, 3, 2); g.fillRect(x + 2, y - 2, 1, 1); g.fillStyle = K; g.fillRect(x - 7, y + wy, 1, 1); g.fillRect(x + 7, y + wy, 1, 1); return; }
  const lift = Math.sin(t*.7) > .9;      // perched: white head and breast, grey back, black wingtips, a yellow bill, now and then its wings up
  g.fillStyle = K; g.fillRect(x - 3, y - 3, 1, 2); g.fillStyle = B; g.fillRect(x - 2, y - 4, 3, 2); g.fillStyle = W; g.fillRect(x - 1, y - 3, 4, 3); g.fillRect(x + 1, y - 6, 3, 3); g.fillStyle = S; g.fillRect(x - 1, y - 1, 4, 1);
  g.fillStyle = '#e8b030'; g.fillRect(x + 4, y - 5, 2, 1); g.fillStyle = K; g.fillRect(x + 2, y - 5, 1, 1); g.fillStyle = '#d8a050'; g.fillRect(x, y, 1, 1); g.fillRect(x + 2, y, 1, 1);
  if (lift){ g.fillStyle = S; g.fillRect(x - 5, y - 8, 4, 1); g.fillRect(x + 2, y - 9, 4, 1); g.fillStyle = K; g.fillRect(x - 6, y - 9, 1, 1); g.fillRect(x + 6, y - 10, 1, 1); } }
export const peekable = b => !!(b && b.spec && !NO_PEEK.has(b.svc));
/* what stands in front of the room peeked into (iq-m5-127, the user, 4 Nov: "fade a building that blocks the one being
   peeked into"), by the towns' see-through rule (iq-m5-041b: by walls, and only what hides a meaningful share): another
   building whose walls and roof, standing nearer the eye, hide at least `on` of the peeked room (its floor up to a
   person's height, sampled every cell at three heights) is drawn faint (`alpha`, the see-through's); it eases in and out
   at `rate` a second, and lets go only under `off` (no flicker on a pan). Worked from the plots and the buildings'
   heights alone (no painting), so it is the same in the browser and in the policing's towns. A home in front is faded,
   never opened (its inside stays hidden) */
export const PEEK_FADE = {on: .15, off: .08, alpha: .38, rate: 2.2, lifts: [6, 20, 34]};
const silH = b => { const sp = b.spec || {}, hz = sp.hz || 40; return b._silH || (b._silH = hz + .6*Math.max(0, tallOf(Object.assign({}, sp, {tower: null, towers: null, cupola: null})) - hz)); };      // its walls and the lower part of its roof, in screen pixels
export function peekBlockers(closed, pk){
  const P = closed[pk], out = new Map(); if (!P) return out;
  const pts = []; for (let y = P.y + 1; y < P.y + P.h - 1; y++) for (let x = P.x + 1; x < P.x + P.w - 1; x++) for (const lift of PEEK_FADE.lifts) pts.push([x + .5, y + .5, lift]);
  if (!pts.length) return out;
  const px0 = (P.x - P.y - P.h)*16, px1 = (P.x + P.w - P.y)*16, pd = P.x + P.y;
  closed.forEach((b, i) => { if (i === pk) return; const H = silH(b);
    if ((b.x + b.w - b.y)*16 <= px0 || (b.x - b.y - b.h)*16 >= px1) return;      // (beside it on the screen, not before it)
    if (b.x + b.y + b.w + b.h <= pd + 2 || b.x + b.y - (pd + P.w + P.h) > H/8 + 1) return;      // (behind it, or too far before it to reach up over it)
    let hid = 0; for (const [cx, cy, lift] of pts){ const a = cx - cy, s0 = cx + cy;      // the line of sight through this point meets the ground along gx - gy = a, nearer the eye as gx + gy grows
      const lo = Math.max(2*b.x - a, 2*b.y + a), hi = Math.min(2*(b.x + b.w) - a, 2*(b.y + b.h) + a);
      if (hi > lo && hi > s0 + .04 && lo <= s0 + (H - lift)/8) hid++; }
    const share = hid/pts.length; if (share >= PEEK_FADE.off) out.set(i, share); });
  return out;
}
let SHOWN = null;      // the town drawn last (CityMap.view)
const SAY_AT = {where: 'town'};
export class CityMap {
  /* a city built a stage at a time (main.js, behind the arrival's cover): step(ms) builds for about ms milliseconds and says
     whether the layout is done; finish() completes it and returns the CityMap, the same as new CityMap(placeId, works) */
  static builder(placeId, works){ const id = placeId || 'town', W = works || [], gen = buildCitySteps(id, W); let L = null;
    const run = ms => { const t0 = performance.now(); while (!L){ const q = gen.next(); if (q.done){ L = q.value; break; } if (ms != null && performance.now() - t0 >= ms) break; } return !!L; };
    return {step: ms => run(ms), finish: () => { run(null); return new CityMap(id, W, L); }}; }
  constructor(placeId, works, built){
    this.place = placeId || 'town'; this.works = works || []; this.worksKey = worksKey(this.works); this.L = built || buildCity(this.place, this.works); this.P = this.L.place;
    this.walkers = new Map(); this.bubbles = []; this.cam = null; this.clock = 0; this.win = null; this.warm = false;
    this.stage = new TownStage(this);      // street and town events played here (view/townstage.js)
    const L = this.L, d = L.d, homes = L.bld.filter(b => b.svc === 'home'), bySvc = {};
    for (const b of L.bld) (bySvc[b.svc] = bySvc[b.svc] || []).push(b);
    this.bySvc = bySvc; this.homes = homes;
    // which closed building each cell belongs to (so people inside are hidden, and a hero inside opens it)
    this.closed = L.bld.filter(b => b.spec); this.owner = new Int16Array(d.W*d.H).fill(-1); d.hide = new Uint8Array(d.W*d.H);
    this.closed.forEach((b, i) => { b.openK = 0; b.hidden = false; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) this.owner[y*d.W + x] = i; });
    // walls down inside a building that opens (iq-m5-115): any wall within it (a kitchen's, a stair's) cut low, so the
    // whole room is seen; its outer walls as before (the two at the back standing, the front ones down to their foot)
    // and its two back walls (the far row and column of its plot) standing to their full height with what hangs on them
    // (d.back, as the Guild Quarter's: view/world.js draws them tall; a town's street runs behind them, so without it every
    // wall of an open building read as a front one and was drawn down to its foot)
    d.cut = new Uint8Array(d.W*d.H); d.back = new Uint8Array(d.W*d.H); const isWall = i => d.tiles[i] !== T.FLOOR && d.tiles[i] !== T.WATER;
    for (const b of this.closed){ if (!peekable(b)) continue;
      for (let y = b.y + 1; y < b.y + b.h - 1; y++) for (let x = b.x + 1; x < b.x + b.w - 1; x++){ const i = y*d.W + x; if (isWall(i)) d.cut[i] = 1; }
      for (let x = b.x; x < b.x + b.w; x++){ const i = b.y*d.W + x; if (isWall(i)) d.back[i] = 1; } for (let y = b.y; y < b.y + b.h; y++){ const i = y*d.W + b.x; if (isWall(i)) d.back[i] = 1; } }
    this.peek = -1;
    let pop = []; try { pop = population(this.place); } catch (e) { pop = []; }
    // a prosperous town draws people in (iq-m5-341, sim/prosperity.js): traders and families from other towns about its streets
    { const st = ((this.works || []).find(w => w.kind === 'prosper') || {}).step | 0, idle = pop.filter(p => !p.work), far = PLACES.filter(q => q.id !== this.place && !q.dyn && q.kind !== 'camp');
      if (st && idle.length && far.length) pop = pop.concat(Array.from({length: PROSPER_FOLK[st] || 0}, (_, k) => { const p = idle[(k*7 + 3) % idle.length], from = far[hsh(this.place + ':v' + k) % far.length];
        return Object.assign({}, p, {id: p.id + ':v' + k, name: `${String(p.name).split(' ')[0]} from ${from.name}`, work: null, visitor: true, ties: []}); })); }
    for (const p of pop){
      const h = hsh(p.id), work = p.work && bySvc[p.work] ? bySvc[p.work][h % bySvc[p.work].length] : null, home = homes.length ? homes[h % homes.length] : null;
      const look = (placeById(this.place) || {}).north ? northLook(p, folkLook(p)) : folkLook(p);
      const [x, y] = this.near(work || home) || L.square;
      this.walkers.set(p.id, this.walker(p.id, p.name, [look], x, y, {person: p, role: p.role, work, home, cls: p.cls, wait: (h % 100)/20}));
      if (work && work.round && L.round && L.round.stalls.length) this.walkers.get(p.id).stall = L.round.stalls[(h >>> 5) % L.round.stalls.length];      // a round market's traders keep their own stalls
    }
    // the person in charge of each building heroes can visit (iq-m5-115, the user, 3 Nov: tap them for talk, a rumour or
    // work; sim/keepertalk.js): the head of its trade, else the senior hand who works there, else (a building the town's
    // people do not staff: the tale room, the weirs, a work) a keeper of the view's own, named for the building, who keeps
    // its hours at its furniture like any trade. Never the guild's own (a chapter house)
    this.keepers = new Map(); { const staff = new Map(); for (const w of this.walkers.values()) if (w.person && w.work) (staff.get(w.work) || staff.set(w.work, []).get(w.work)).push(w);
      for (const b of this.closed){ if (!peekable(b) || b.chapter || b.guild) continue; const st = staff.get(b) || []; let k = st.find(w => w.person.head) || st[0];
        if (!k){ const R = KEEPER_ROLE[b.svc] || ['keeper', 'trader'], id = 'kp_' + (b.id || b.key || b.x + '_' + b.y), h = hsh(this.place, id), nm = keeperName(this.place, id), [x, y] = this.near(b) || L.square;
          k = this.walker(id, nm, [(placeById(this.place) || {}).north ? northLook({id: this.place + ':' + id, role: R[1], name: nm}, folkLook({id: this.place + ':' + id, role: R[1], name: nm})) : folkLook({id: this.place + ':' + id, role: R[1], name: nm})], x, y, {role: R[1], title: R[0], work: b, home: homes.length ? homes[h % homes.length] : null, wait: (h % 100)/20, vkeep: true}); this.walkers.set(id, k); }
        k.keeps = b; this.keepers.set(b, k); } }
    // the guild's chapter house's own people (CQ5, sim/chapter.js CHAPTER_PEOPLE by its stage): its steward (the one you
    // tap), a clerk, and from stage II a groom, from III a doorward and a chaplain; the guild's own, never the town's
    for (const b of this.closed){ if (!b.chapter) continue; const [x, y] = this.near(b) || L.square;
      for (const [title, role, from] of CHAPTER_PEOPLE){ if (from > (b.cstage || 1)) continue; const id = 'ch_' + role + '_' + (b.key || b.x + '_' + b.y), h = hsh(this.place, id), nm = keeperName(this.place, id), who = {id: this.place + ':' + id, role, name: nm};
        const k = this.walker(id, nm, [(placeById(this.place) || {}).north ? northLook(who, folkLook(who)) : folkLook(who)], x, y, {role, title, work: b, home: null, wait: (h % 100)/20, vkeep: true, guildHand: true}); this.walkers.set(id, k);
        if (role === 'steward'){ k.keeps = b; this.keepers.set(b, k); } } }
    // the extra life
    const E = LIFE[L.kind] || LIFE.town, R = (k) => (hsh(this.place, k) % 1000)/1000;
    const mk = L.market, mcells = []; if (mk) for (let y = mk.y; y < mk.y + mk.h; y++) for (let x = mk.x; x < mk.x + mk.w; x++){ const i = y*d.W + x; if (d.tiles[i] === T.FLOOR && !d.block[i]) mcells.push([x + .5, y + .5]); }
    // a round market (buildCity ROUND): the crowd walks the flagged disc; each stall has a place for its trader behind the
    // counter and one in front of it for a customer (the nearest free ground, should a bench stand there)
    const RL = L.round, freeAt = (x, y) => { const i = Math.floor(y)*d.W + Math.floor(x); return i >= 0 && i < d.W*d.H && d.tiles[i] === T.FLOOR && !d.block[i]; };
    this.mcells = RL ? mcells.filter(([x, y]) => Math.hypot(x - RL.c[0], y - RL.c[1]) < RL.R - .4) : mcells;
    const SP = L.span; if (SP){ for (let y = SP.y0; y < SP.y1; y++) for (let x = SP.lane[0]; x <= SP.lane[1]; x++) if (freeAt(x + .5, y + .5)) this.mcells.push([x + .5, y + .5]); }      /* (The Halfspan's market is on its bridge) */
    if (RL) for (const s of RL.stalls){ s.stand = freeAt(s.front[0], s.front[1]) ? s.front.slice() : null;
      if (!s.stand){ let bd = 1e9; for (const c of this.mcells){ const dd = Math.hypot(c[0] - s.front[0], c[1] - s.front[1]); if (dd < bd){ bd = dd; s.stand = c.slice(); } } } }
    // a great city's other squares (the palace's, the cathedral's) have their own crowds: every third person keeps to one
    const SQS = (L.plan && L.plan.squares || []).filter(q => q.cells && q.cells.length);
    for (let k = 0; k < (this.mcells.length ? E.crowd + (SP ? SP.stalls.length*2 : 0) : 0); k++){ const sq = SQS.length && k % 3 === 1 ? SQS[Math.floor(k/3) % SQS.length] : null, C0 = sq ? sq.cells : this.mcells, [x, y] = C0[Math.floor(R('c' + k)*C0.length)];
      this.walkers.set('cw' + k, this.walker('cw' + k, '', [COMMON[k % COMMON.length]], x, y, {crowd: true, role: k % 5 === 0 ? 'trader' : 'common', wait: R('w' + k)*6, sq}));
      if (RL && RL.stalls.length && k % 5 === 0 && !sq) this.walkers.get('cw' + k).stall = RL.stalls[(k/5) % RL.stalls.length];
      if (SP && k < SP.stalls.length){ const w = this.walkers.get('cw' + k), S = w.stall = SP.stalls[k]; w.role = 'trader'; w.x = w.px = S.back[0]; w.y = w.py = S.back[1]; } }
    // a fair's players round the maypole (the user, 12 Dec, fairs: "more is always better"): a juggler tossing three balls
    // and a bard with a lute, each on a patch of free ground a step or two off the pole, at it from morning to late evening
    if (L.kind === 'fair'){ const M = (L.objs || []).find(o => o.type === 'maypole');
      if (M) for (const [id, sp, act, dx, dy] of [['busk0', 'tf_man_c', 'juggle', -1.5, 1.6], ['busk1', 'tf_bard', 'play', 1.8, 1.3]]){ let at = null, bd = 1e9;
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++){ const x = Math.floor(M.x + .5 + dx) + ox + .5, y = Math.floor(M.y + .5 + dy) + oy + .5, dd = Math.hypot(ox, oy); if (dd < bd && freeAt(x, y) && Math.hypot(x - M.x - .5, y - M.y - .5) > 1.1){ bd = dd; at = [x, y]; } }
        if (at) this.walkers.set(id, this.walker(id, '', [sp], at[0], at[1], {busker: act, bspot: at, role: act === 'juggle' ? 'juggler' : 'bard', face: [M.x + .5, M.y + .5], wait: R(id)*3})); } }
    const streets = L.streets, sAt = k => streets.length ? streets[Math.floor(R(k)*streets.length)] : L.square;
    const animal = (id, sprite, kind, speed, at) => { const [x, y] = at; const w = this.walker(id, '', [sprite], x, y, {animal: kind, speed, wait: R(id)*8}); w.small = kind !== 'horse'; this.walkers.set(id, w); };
    for (let k = 0; k < E.cats; k++) animal('cat' + k, 'a_cat', 'cat', 1.1, sAt('cat' + k));
    const kennels = L.kennels || [], coops = L.coops || [];
    for (let k = 0; k < E.dogs + Math.min(3, kennels.length); k++) animal('dog' + k, 'a_dog', 'dog', 1.8, k < kennels.length && k % 2 === 0 ? kennels[k] : sAt('dog' + k));
    // the hens live round their coops (a yard's, or the green's): two or three to a coop; a town with none keeps a few on its streets
    const nh = coops.length ? Math.min(24, coops.length*3) : E.hens;
    for (let k = 0; k < nh; k++){ const home = coops.length ? coops[Math.floor(k/3) % coops.length] : null; animal('hen' + k, k % 2 ? 'a_hen' : 'a_chicken', 'hen', .55, home ? [home[0] + (k % 3 - 1)*.7, home[1] + .9] : sAt('hen' + Math.floor(k/3))); if (home) this.walkers.get('hen' + k).homeAt = home; }
    (L.horses || []).forEach((at, k) => animal('horse' + k, ['a_horse', 'a_horse_b', 'a_horse_c'][k % 3], 'horse', .4, at));
    if (bySvc.stables) for (let k = 0; k < Math.min(3, bySvc.stables.length*2); k++){ const at = this.near(bySvc.stables[k % bySvc.stables.length]); if (at) animal('shorse' + k, ['a_horse', 'a_horse_b', 'a_horse_c'][k % 3], 'horse', .4, at); }
    for (let k = 0; k < E.porters; k++){ const [x, y] = sAt('po' + k); this.walkers.set('po' + k, this.walker('po' + k, '', [PORT_LOOKS[k % 3]], x, y, {porter: true, role: 'porter', wait: R('pw' + k)*6})); }
    // the dockers on the quays (iq-m5-116; the audit: "dock workers on the quays"): a port's own hands by day, sacks and
    // crates carried between the water's edge and the cargo on the quay; to the tavern after dark
    { const Dk = bySvc.docks || []; if (Dk.length){ const n = Math.min(10, 3 + Dk.length*2); for (let k = 0; k < n; k++){ const B = Dk[k % Dk.length], c = B.cells && B.cells.length ? B.cells[Math.floor(R('dk' + k)*B.cells.length)] : this.near(B); if (!c) continue;
      const w = this.walker('dk' + k, '', [['tf_docker', 'tf_sailor', 'tf_porter'][k % 3]], c[0], c[1], {docker: B, role: 'docker', wait: R('dkw' + k)*5}); this.walkers.set('dk' + k, w); } } }
    for (const [k, q] of (bySvc.docks ? this.waterfront() : []).entries()){ const w = this.walker('wf' + k, '', [q.look], q.at[0], q.at[1], {front: q, role: q.role, wait: R('wfw' + k)*4}); this.walkers.set('wf' + k, w); }
    // carts on the wide streets: a horse in harness, drawn in 3D (view/propart.js), each its own load and coat
    this.wide = []; for (let i = 0; i < d.W*d.H; i++) if (L.wide[i]) this.wide.push(i);
    for (let k = 0; k < (L.kind === 'stilt' || !this.wide.length ? 0 : E.carts); k++){ const i = this.wide[Math.floor(R('ca' + k)*this.wide.length)], v = (hsh(this.place, 'cart', k) % 24) | 0;
      const w = this.walker('ca' + k, '', null, i % d.W + .5, Math.floor(i / d.W) + .5, {cart: true, speed: 1.05, wait: R('cw' + k)*10, art: (dir, fr) => cartArt(v, dir, fr), cartV: v}); delete w.layers; this.walkers.set('ca' + k, w); }
    // the works' builders: masons and labourers at the site by day (src/world/works.js)
    (L.works || []).filter(q => q.site && q.spots && q.spots.length).forEach((q, n) => { for (let k = 0; k < 3; k++){ const at = q.spots[(k*5 + n) % q.spots.length], id = 'wk' + n + '_' + k;
      this.walkers.set(id, this.walker(id, '', [['tf_porter', 'tf_cart', 'tf_man_d'][k]], at[0], at[1], {worker: q, role: 'porter', wait: k})); } });
    if (L.moot) for (const p of L.moot.pitches) if (p.k >= 0) for (let j = 0; j < 2; j++){ const id = `mt${p.k}_${j}`; this.walkers.set(id, this.walker(id, '', [['tf_guard_b', 'tf_man_c', 'tf_porter', 'tf_man_d', 'tf_woman_c', 'tf_man_a'][(p.k + j*3) % 6]], p.front[j][0], p.front[j][1], {moot: [p.k, j], role: 'hand', bgone: true, wait: R(id)*2})); }
    if (L.garth) for (let k = 0; k < 3; k++){ const id = 'gk' + k, at = L.garth.walk[k*2]; this.walkers.set(id, this.walker(id, '', [['tf_elder', 'tf_priest', 'tf_woman_a'][k]], at[0], at[1], {airs: k, leg: k*2, role: 'relic-keeper', speed: 1, wait: R(id)*2})); }
    if (L.fold){ L.fold.lamps.forEach(([x, y], k) => { const id = 'cw' + k; this.walkers.set(id, this.walker(id, '', [['tf_woman_c', 'tf_man_d'][k % 2]], x + 1.6, y + .6, {fence: k, role: 'walkedout', bgone: true, wait: R(id)*2})); });
      this.walkers.set('cwatch', this.walker('cwatch', '', ['mb_cultist_black', 'mh_cultist_hood'], L.fold.dark[0], L.fold.dark[1], {dead: true, role: 'none', bgone: true, wait: 1})); }
    if (L.downs) (L.downs.folk ? L.downs.folk.map(f => f[0]) : L.downs.k === 'race' ? [['a_horse'], ['a_horse_c'], ['tf_man_d']] : L.downs.k === 'fold' ? [['tf_woman_c'], ['tf_man_a'], ['a_dog']] : L.downs.k === 'bells' ? [['tf_smith'], ['tf_woman_a'], ['tf_elder']] : [['tf_elder'], ['tf_woman_a']]).forEach((look, k) => { const id = 'dn' + k, at = (L.downs.lap || L.downs.walk)[k*2 % (L.downs.lap || L.downs.walk).length], horse = /horse/.test(look[0]);
      const w = this.walker(id, '', look, at[0], at[1], {down: k, leg: k*2, role: L.downs.folk ? L.downs.folk[k][1] : L.downs.k === 'race' ? 'groom' : L.downs.k === 'fold' ? 'shepherd' : L.downs.k === 'bells' ? (k < 2 ? 'bell-tuner' : 'listener') : 'common', speed: horse ? 3.1 : 1.2, wait: R(id)*2}); if (horse){ w.small = false; w.hold = rider(k ? 'tf_man_b' : 'tf_woman_c'); } this.walkers.set(id, w); });
    this.lamps = L.lamps || [];
    for (let k = 0; k < (this.lamps.length ? E.lighters : 0); k++){ const [x, y] = sAt('ll' + k); this.walkers.set('ll' + k, this.walker('ll' + k, '', ['tf_lamplighter'], x, y, {lighter: k, role: 'common', wait: 2})); }
    this.seats = null;      // the town's seats, found when first wanted (src/world/seats.js, view/seating.js)
    /* the common rooms' own (iq-m5-076): barmaids, a minstrel, patrons (a few by day, the room full in the evening and at
       night), and in the towns and cities a courtesan or two among them. Each keeps to its own inn or tavern; out of
       hours they are gone home (away). The places they stand were kept clear when the room was laid out (b.pub) */
    this.pubs = PUB.on ? L.bld.filter(b => b.pub) : [];
    const freeC = (x, y) => { const i = y*d.W + x; return x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[i] === T.FLOOR && !d.block[i]; };
    const PATRON = {capital: ['tf_man_a', 'tf_man_b', 'tf_woman_a', 'tf_man_c', 'tf_woman_c', 'tf_merchant', 'tf_elder', 'tf_woman_d'], port: ['tf_sailor', 'tf_docker', 'tf_man_a', 'tf_woman_b', 'tf_fishwife', 'tf_man_d'],
      mining: ['tf_miner', 'tf_smith', 'tf_man_d', 'tf_woman_c', 'tf_man_b'], village: ['tf_farmer', 'tf_man_b', 'tf_woman_a', 'tf_elder', 'tf_woman_c'], _: ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_woman_a', 'tf_woman_b', 'tf_farmer', 'tf_elder']};
    this.pubs.forEach((b, n) => { const P = b.pub, big = b.iw*b.ih >= 100, looks = PATRON[L.kind] || PATRON._;
      P.serve = []; for (const [tx, ty] of P.tables) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -2], [-2, 0], [2, 0], [0, 2]]){ const x = Math.floor(tx) + dx, y = Math.floor(ty) + dy; if (x >= b.ix && y >= b.iy && x < b.ix + b.iw && y < b.iy + b.ih && freeC(x, y)) P.serve.push([x + .5, y + .5]); }
      for (const k of ['dance', 'barFront']){ const ok = P[k].filter(([x, y]) => freeC(Math.floor(x), Math.floor(y))); if (ok.length) P[k] = ok; }      /* (a spot a candelabra or a stand was set on after the room was laid: never aimed for, the sweep R7) */
      if (!P.serve.length) P.serve = P.barFront.slice();
      const at = P.barFront[0] || P.stage, add = (id, look, o) => this.walkers.set(id, this.walker(id, '', [look], at[0], at[1], Object.assign({pub: b, away: true, gone: true, wait: R(id)*4}, o)));
      for (let k = 0; k < (big ? 2 : 1); k++) add(`pb${n}m${k}`, 'tf_wench', {barmaid: true, role: 'barmaid', speed: 1.5});
      add(`pb${n}s`, 'tf_bard', {minstrel: true, role: 'minstrel'});
      const np = Math.min(big ? PUB_EVE.most[1] : PUB_EVE.most[0], 4 + P.tables.length*2); for (let k = 0; k < np; k++){ const id = `pb${n}p${k}`, [inAt, outAt] = patronHours(this.place, id, b); add(id, looks[(k + n) % looks.length], {patron: k, role: 'patron', inAt, outAt}); }      // (each with the hour they come in and the hour they go home, iq-m5-161)
      if (L.kind !== 'village' && (b.svc === 'tavern' || b.svc === 'inn' && !(bySvc.tavern || []).length) && (L.kind !== 'capital' || n % 2 === 0)) for (let k = 0; k < (big && L.kind === 'capital' ? 2 : 1); k++) add(`pb${n}c${k}`, k % 2 ? 'tf_courtesan_b' : 'tf_courtesan', {companion: true, role: 'courtesan'}); });
    this.goods = [...(bySvc.market || []), ...(bySvc.docks || []), ...(bySvc.tradepost || []), ...(bySvc.inn || []), ...(bySvc.tavern || []), ...(bySvc.smithy || []), ...(bySvc.fishmarket || []), ...(bySvc.mine || [])];
  }
  walker(id, name, layers, x, y, o){ if (this.northern === undefined) this.northern = !!(placeById(this.place) || {}).north;      /* (a northern place's people all in the north's dress, iq-m5-352) */
    if (this.northern && layers && /^tf_(?!n_)/.test(layers[0]) && !/^tf_(cart|jasmine|jovane)/.test(layers[0])) layers = [northLook({id: this.place + ':' + id, role: o && o.role}, layers[0]), ...layers.slice(1)];
    return Object.assign({id, name, layers, cls: 'knight', gear: {}, x, y, px: x, py: y, alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: 0, speed: 1.4,
    pf: null, trade: null, attend: null, attendTask: null, task: null, sitWork: null, _shuf: 0, _sdT: 0, _sdQ: null, _sd: 0, _pgT: 0, _pgX: null, _pgY: 0, _stk: 0, _lost: 0, own: o && (o.person || o.vkeep || o.crowd || o.porter || o.docker) ? (o.crowd ? dealtHour(this.place, id) : ownHour(this.place + id)) : null, door: undefined, sell: null, rest: false}, o || {}); }      // (every walker the same shape from the start: a great city's thousand stay quick to read, iq-m5-083)
  /* a free spot in a building (or on a street when it has none) */
  near(b){ if (b && b.cells && b.cells.length) return b.cells[Math.floor(Math.random()*b.cells.length)].slice(); const S = this.L.streets; return S.length ? S[Math.floor(Math.random()*S.length)].slice() : null; }
  /* just outside a building's door (shopkeepers at their doorsteps, people in and out) */
  doorstep(b){ if (b && b.out && b.out.length){ const [x, y] = b.out[Math.floor(Math.random()*b.out.length)]; return [x + (Math.random() - .5)*.6, y + (Math.random() - .5)*.6]; } return this.near(b); }
  /* a street near (x, y): people's errands stay in their part of town */
  street(x, y, R){ const S = this.L.streets; if (!S.length) return null; R = R || 16; let best = null;
    for (let k = 0; k < 10; k++){ const s = S[Math.floor(Math.random()*S.length)]; if (Math.abs(s[0] - x) + Math.abs(s[1] - y) < R) return s.slice(); if (!best || Math.abs(s[0] - x) + Math.abs(s[1] - y) < Math.abs(best[0] - x) + Math.abs(best[1] - y)) best = s; }
    return best.slice(); }
  spot(room){ const b = this.bySvc[room] && this.bySvc[room][0]; return this.near(b) || this.L.square; }
  /* who is on a pitch of the Guildmoot's field now (sim/moot.js): -1 is ours, up while the Company stays; worked out once a
     game hour, and at once when a raid is planned, begun or over */
  mootAt(g, k){ if (!g || !g.realm) return null; const R = g.realm, T = R.trip, D = R.raids || {}, W = R.war || {}, key = [Math.floor((g.clock || 0)/HOUR), D.plan && D.plan.by, D.live && D.live.by, W.band && W.band.by, ((R.rivals || {}).list || []).length].join();
    if (k < 0) return T && T.phase === 'home' && T.place === this.place ? {look: 0, cols: guildCols(g)} : null;
    if (this._mootK !== key){ this._mootK = key; this._mootP = mootPitches(g); } return this._mootP[k] || null; }
  /* the field's hands: two a tent, nobody's heroes (a guild's name goes with its heroes, wherever they are), about their
     tent, at the pells or by the fire by day; one left behind when their guild's party is out, nobody when the tent is
     struck; by night all asleep but one, up by the fire; in hard rain under canvas. They go in and come out by the tent */
  mootHand(w, o){ const M = this.L.moot, [k, j] = w.moot, Q = this.mootAt(this.g, k), P = M.pitches.find(q => q.k === k), door = P.front[j], f = M.fire, ring = M.ring, late = o.night || o.evening;
    const up = Q && Q.look < 2 && !(Q.look === 1 && j) && !o.shelter && (!o.night || (this.mootNight(this.g) === k && !j)), at = Math.hypot(w.x - door[0], w.y - door[1]) < .8; w.anim.work = null;
    if (!up){ if (w.bgone || at || !Q || Q.look === 2){ w.bgone = true; return null; } return door.slice(); }
    if (w.bgone){ w.bgone = false; w.x = w.px = door[0]; w.y = w.py = door[1]; }
    const r = Math.random(), a = Math.random()*Math.PI*2, xy = (x, y) => ({x, y});
    w.next = late || r < .3 ? {at: [f[0] + Math.cos(a)*1.9, f[1] - 1 + Math.sin(a)*1.9], face: xy(f[0], f[1] - 1), act: pick(['warm', 'sip', 'talk'])}
      : r < .55 && Q.stand !== 'nemesis' ? (r < .43 ? {at: [ring[0] + (Math.random() - .5)*4, ring[1] + .8 + Math.random()*1.6], face: xy(ring[0], ring[1]), act: 'strike'} : {at: [ring[0] + (Math.random() - .5)*7, ring[1] + 5 + Math.random()], face: xy(ring[0], ring[1]), act: pick(['look', 'cheer', 'point'])})
      : {at: pick(P.front), face: xy(P.x + 1.5, P.y + 1.5), act: pick(['mend', 'wipe', 'sort'])};
    return w.next.at.slice(); }
  /* whose turn it is at the fire tonight: the first tent that stands, a different one every night */
  mootNight(g){ const up = this.L.moot.pitches.map(p => p.k).filter(k => k >= 0 && (q => q && q.look < 2)(this.mootAt(g, k))); return up.length ? up[Math.floor(((g && g.clock) || 0)/DAY + .5) % up.length] : -2; }
  /* Orrinsrest's keepers: by day a small thing taken once round the cloister for its airing; by night one of them walks it
     with a lantern and one stands by Orrin's rest, changed about at midnight, the third abed */
  garthKeeper(w, o){ const G = this.L.garth, W = G.walk, day = Math.floor(((this.g && this.g.clock) || 0)/DAY), turn = (w.airs + (o.night ? day*2 + (this.hour < 12 ? 0 : 1) : day)) % 3;      // (0 walks, 1 is by the rest, 2 sweeps the walk by day and is abed by night)
    w.anim.work = null; w.next = null; w.hold = null; w.bgone = turn === 2 && !!o.night || turn && !!o.shelter; if (w.bgone) return null;
    if (o.night) w.hold = holdLantern; const face = {x: G.rest[0], y: G.rest[1] - 1.5};
    if (turn === 1){ w.next = {at: G.rest.slice(), face, act: o.night ? 'stand' : pick(['pray', 'wipe'])}; return G.rest.slice(); }
    if (turn === 2){ const c = pick(W); w.next = {at: c, face, act: 'sweep'}; return c.slice(); }
    if (!o.night) w.anim.work = 'serve'; w.leg = ((w.leg || 0) + 1) % 4; return W[[0, 2, 4, 2][w.leg]].slice(); }      // (the small thing carried before them, from end to end of the walk and back)
  /* The White Downs' grounds lived in: two runners at exercise round the turf morning and late afternoon with a groom by
     the rails; the pond's and the stones' own people taking a turn about them, one of them by lantern at night; the
     shepherds from the boards to the wash to the fold, the dog with them */
  downsHand(w, o){ const D = this.L.downs, h = this.hour, W = D.lap || D.walk; w.next = null; w.anim.work = null;
    if (D.lap){ const run = w.down < 2; w.bgone = !!o.shelter || !!o.night || run && !!(this.stage && [...this.stage.acts.values()].some(A => A.ev === 'turfrace')) || run && !(h > 6 && h < 10 || h > 15 && h < 18.5); if (w.bgone) return null;
      if (run){ w.leg = (w.leg + 1) % W.length; w.wait = 0; return W[w.leg].slice(); } const at = D.stand; w.next = {at, face: {x: at[0], y: at[1] - 6}, act: pick(['look', 'point', 'look'])}; return at.slice(); }
    /* the bells: two at the frame, the pit and the sand by day; from dusk one at the horn with a lantern, listening out */
    if (D.horn && w.down === 2){ w.bgone = !!o.shelter || !(o.night || h > 16); if (w.bgone) return null; w.hold = o.night ? holdLantern : null; w.leg = (w.leg + 1) % D.horn.length; const at = D.horn[w.leg]; w.next = {at, face: {x: at[0] - 2, y: at[1] - 4}, act: 'look'}; return at.slice(); }
    w.bgone = !!o.shelter || !!o.night && w.down > 0; if (w.bgone) return null; if (o.night) w.hold = holdLantern; else w.hold = null;
    w.leg = (w.leg + 1 + (D.k === 'ring' && w.down ? W.length - 2 : 0)) % W.length; const at = W[w.leg], f = D.face; if (w.layers[0] !== 'a_dog') w.next = {at, face: {x: f[0], y: f[1]}, act: D.acts ? pick(D.acts[w.down]) : D.k === 'bells' ? pick(['tap', 'tap', 'wipe', 'look']) : D.k === 'fold' ? pick(['sweep', 'wipe', 'look']) : pick(['look', 'look', 'point'])}; return at.slice(); }
  /* the waterfront's own people (29 Dec: "dockers, net menders, fishwives, sailors"): at three places along the water, or
     one at a small landing, a net mended, the catch sorted and sold to somebody who has come down for it, a sailor at his
     ropes looking the boats over, a child with a line; home or to the tavern after dark and in hard rain */
  waterfront(){ const d = this.L.d, {W, H, tiles} = d, B = this.bySvc.docks[0], big = this.L.kind === 'port', out = [], free = (x, y) => x > 1 && y > 1 && x < W - 2 && y < H - 2 && tiles[y*W + x] !== T.WATER && passable(d, x, y), wet = (x, y) => tiles[y*W + x] === T.WATER, c = [B.x + B.w/2, B.y + B.h/2], E = [];
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (free(x, y)) for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (wet(x + i, y + j) && wet(x + i*2, y + j*2) && free(x - i, y - j) && free(x - i + j, y - j + i) && free(x - i - j, y - j - i)){ E.push([x, y, i, j]); break; }
    for (let n = 0; n < (big ? 3 : 1); n++){ const to = [c[0], c[1] + (n === 1 ? -1 : n)*(big ? 17 : 0)*(n === 2 ? .5 : 1)], e = E.filter(q => out.every(o => Math.hypot(o.at[0] - q[0], o.at[1] - q[1]) > 9)).sort((a, b) => Math.hypot(a[0] - to[0], a[1] - to[1]) - Math.hypot(b[0] - to[0], b[1] - to[1]))[0]; if (!e) break; const [x, y, i, j] = e, sea = {x: x + i*6 + .5, y: y + j*6 + .5}, at = (a, b) => [x + .5 - i*a - j*b, y + .5 - j*a + i*b], P = (look, role, a, b, face, acts) => { const p = at(a, b); if (free(Math.floor(p[0]), Math.floor(p[1]))) out.push({look, role, at: p, face, acts}); };
      const wife = at(1.1, -1.1), buyer = at(2.1, -1.5); P(n % 2 ? 'tf_man_b' : 'tf_sailor', 'net-mender', 1, 1, sea, ['mend', 'mend', 'mend', 'look']); P('tf_fishwife', 'fishwife', 1.1, -1.1, {x: buyer[0], y: buyer[1]}, ['sort', 'talk', 'sort', 'wipe']); P(['tf_woman_a', 'tf_man_c', 'tf_woman_d'][n], 'buyer', 2.1, -1.5, {x: wife[0], y: wife[1]}, ['look', 'talk', 'point']);
      P(n === 1 ? 'tf_child_a' : n ? 'tf_child_b' : 'tf_docker', n ? 'child' : 'docker', .15, 0, sea, n ? ['fish', 'fish', 'look'] : ['haul', 'look', 'haul', 'point']); }
    return out; }
  frontHand(w, o){ const Q = w.front; w.next = null; w.anim.work = null; w.bgone = !!(o.shelter || o.night || w.role === 'child' && o.evening); if (w.bgone) return null; w.next = {at: Q.at, face: Q.face, act: pick(Q.acts)}; return Q.at.slice(); }
  /* Barefold's fence: by night two of its people stand it, one at each lamp, looking out at the hills; by day they
     see to the yard, one at the oven and the shoes, the other at the washing line; indoors in hard rain */
  fenceWatch(w, o){ const F = this.L.fold, [x, y] = F.lamps[w.fence], at = [x + 1.6, y + .5]; w.next = null; w.anim.work = null; w.bgone = !!o.shelter; if (w.bgone) return null;
    if (!o.night){ const J = F.jobs[w.fence]; if (!J.length) return null; const [jx, jy, act] = pick(J), p = [jx, jy]; w.next = {at: p, face: {x: jx, y: jy - 3}, act}; return p.slice(); }
    w.next = {at, face: {x: at[0] + (w.fence ? -2 : 2), y: at[1] - 6}, act: pick(['look', 'look', 'warm', 'point'])}; return at.slice(); }
  /* and past it: while the Cult is bold (sim/newplaces.js cultMood) somebody hooded stands at the edge of the trees on most
     nights and looks at the people it calls dead. It never comes in, never speaks, and is gone among the trees as soon as
     anyone comes that way, for the rest of the hour; on none once the Cult is broken */
  coldWatcher(w){ const F = this.L.fold, h = this.hour, day = Math.floor(((this.g && this.g.clock) || 0)/DAY + .5), up = (h >= 22 || h < 4) && cultMood(this.g) === 'bold' && hashSeed('eye', day) % 4 > 0; w.next = null; w.anim.work = null;
    const near = [...this.walkers.values()].some(q => q !== w && q.fence == null && !q.bgone && !q.animal && Math.hypot(q.x - F.eye[0], q.y - F.eye[1]) < 4.5); if (near) w.shy = h;
    if (!up || w.shy != null && Math.abs(h - w.shy) < 1){ if (w.bgone || Math.hypot(w.x - F.dark[0], w.y - F.dark[1]) < .8){ w.bgone = true; return null; } return F.dark.slice(); } w.shy = null;
    if (w.bgone){ w.bgone = false; w.x = w.px = F.dark[0]; w.y = w.py = F.dark[1]; } w.next = {at: F.eye, face: {x: F.eye[0], y: F.eye[1] + 6}, act: 'stand'}; return F.eye.slice(); }
  /* rival guild heroes in town: a few every day (the guests at a gathering, in Greywater) */
  visitors(g, E){
    const RV = g.realm && g.realm.rivals; if (!RV || this.L.moot) return [];      /* (at The Guildmoot their tents stand and hands of theirs keep them: a named hero is only ever where they really are) */
    const day = Math.floor((g.clock || 0) / DAY), h = (a, b) => ((a * 2654435761 + b * 40503 + this.place.length*977) >>> 0) % 1000;
    const FC = this.P.foot ? new Set(footClimbers(g).map(c => c.id)) : null;      // (at the Foot of the Unending: the guilds whose pavilions stand there, R10 U6)
    const qs = E ? RV.list.filter(q => q.alive && E.guests.includes(q.id)) : FC ? RV.list.filter(q => FC.has(q.id)) : RV.list.filter(q => q.alive && !q.trip && h(day, q.id) < (this.P.kind === 'capital' ? 260 : this.P.kind === 'village' ? 60 : 140)).slice(0, this.P.kind === 'capital' ? 6 : 3);
    if (FC){ const FL = footClimbers(g), out = [];      /* at the Foot: each guild's people at its own plot, three of the best guilds', two of the next, one of the rest (the art pass of 11 Dec) */
      const H = whoIsHere(g), st = (q, hh) => H.get(q.id + ':' + hh.name), clb = [];      /* (only those who are there: away on a trip or up the tower they are not, view/footlife.js; a party about to go up or just down is, whole) */
      for (const q of RV.list) if (q.alive) for (const hh of q.heroes || []) if (hh.name && (st(q, hh) === 'wait' || st(q, hh) === 'down')){ const k = FL.findIndex(c => c.id === q.id); clb.push({q, h: hh, plot: k < 0 ? null : k, st: st(q, hh)}); }
      FL.forEach((c, k) => { const q = qs.find(o => o.id === c.id); if (q) for (const hh of (q.heroes || []).filter(z => !st(q, z)).slice(0, k < 3 ? 3 : k < 8 ? 2 : 1)) if (hh.name) out.push({q, h: hh, plot: k}); }); return clb.slice(0, 12).concat(out).slice(0, 20); }
    const out = []; for (const q of qs) for (const hh of (q.heroes || []).slice(0, E ? 3 : 2)) if (hh.name) out.push({q, h: hh});
    return out.slice(0, E ? 14 : 8);
  }
  sync(g, away){
    const E = this.place === 'town' ? gathering(g) : null; this.event = E; this.g = g; if (this.P.foot && !this.foot) this.foot = new FootLife(this); const F = this.foot, H = F ? whoIsHere(g) : null;
    const vis = this.visitors(g, E), want = new Set(vis.map(v => 'r_' + v.h.name));
    const dn = {}; for (const {q, h, plot, st} of vis){ if (!this.walkers.has('r_' + h.name)){ const [x, y] = this.L.gate; this.walkers.set('r_' + h.name, this.walker('r_' + h.name, h.name, null, x, y, {rival: q.name, cls: h.cls, banner: q.banner.cols, wait: Math.random()*2})); const w = this.walkers.get('r_' + h.name); delete w.layers; w.gid = q.id; if (F){ if (!this._synced){ w.snapIn = true; w.wait = 0; } else if (st === 'down') F.comeDown(w, dn[q.id] = (dn[q.id] || 0) + 1); } } if (plot != null) this.walkers.get('r_' + h.name).plot = plot; }
    // a rival party leaving: gathered by the gate and out through it together while the town is looked at (iq-m5-194)
    { const by = new Map(); for (const [k, w] of this.walkers) if (k.startsWith('r_') && !want.has(k) && !w.leave){ if (w.away || w.outOfTown){ this.walkers.delete(k); continue; } const q = by.get(w.rival) || []; q.push(w); by.set(w.rival, q); }
      for (const [rv, ws] of by) if (!beginLeave(this, F && ws.some(w => H.get(w.gid + ':' + w.name) === 'up') ? F.way() : this.leaveA(), ws, {id: 'r:' + rv + ':' + ((g.clock || 0) | 0), who: rv})) for (const w of ws) this.walkers.delete(w.id);
      for (const k of want){ const w = this.walkers.get(k); if (w && w.leave && w.leave.grp.kind === 'leave') cancelLeave(this, w); } }
    // people met on the road (sim/roadfolk.js): about in the town they were bound for, or have settled in; in and out by the gate while it is looked at
    { const F0 = folkIn(g, this.place), ids = new Set(F0.map(p => 'f_' + p.id)), x = this.L.gate[0], y = this.L.gate[1];
      for (const p of F0) if (!this.walkers.has('f_' + p.id)){ const w = this.walker('f_' + p.id, p.name, [p.look], x, y, {crowd: true, met: true, role: 'common', nameTag: true, tag: p.name, tagCol: OUT.hired, wait: 0}); if (!this._synced) w.snapIn = true; this.walkers.set(w.id, w); }
      for (const [k, w] of this.walkers) if (w.met && !ids.has(k) && !w.leave && (w.away || w.outOfTown || !beginLeave(this, this.leaveA(), [w], {id: k + ':' + ((g.clock || 0) | 0), who: w.name}))) this.walkers.delete(k); }
    // the guild's own: in Greywater, heroes resting at home; anywhere, the Company when it is staying here (its wounded too, resting)
    // the marks over heads (iq-m5-111, sim/keepers.js): a gold ! over a keeper with work, a silver ? over someone a quest
    // wants; only while the Company is here (refreshed now and then: reading the marks walks the quests)
    if (!this._mkT || this.ms() - this._mkT > 1500){ this._mkT = this.ms(); let MK = {}; try { MK = keeperMarks(g, this.place); } catch (e) {} for (const w of this.walkers.values()) if (w.person) w.mark = MK[w.person.id] || null; }
    const T0 = g.realm && g.realm.trip, staying = T0 && T0.phase === 'home' && (T0.place || 'hall') === this.place;
    const here0 = staying ? new Set(T0.party || []) : new Set(), up0 = upAgain(g), hurt0 = staying ? new Set((T0.carry || []).filter(n => !up0.includes(n))) : new Set(); if (staying) for (const n of up0) here0.add(n);
    const here = Object.entries(g.heroes || {}).filter(([n, h]) => here0.has(n) || hurt0.has(n) || (this.place === 'town' && !away.has(n) && !injured(g, h) && (E ? h.duty !== 'guard' : h.duty === 'rest' || h.duty === 'party')));
    // (13 Nov, the user: "when they are in town and i tap in the first time, they appear to be just walking in"): the town's
    // view is built when first looked at, and heroes already staying here begin where they are, at what the card says they
    // are doing; only those who come while it is being looked at walk in by the gate
    const first = !this._synced && !(T0 && T0.arrived != null && (g.clock || 0) - T0.arrived < HOUR/4); this._synced = true;      /* (a Company in only this quarter hour still comes in by the gate) */
    const fresh = []; for (const [n, h] of here) if (!this.walkers.has('h_' + n)){ const [x, y] = this.L.gate; const w = this.walker('h_' + n, n, null, x, y, {hero: true, cls: h.cls, gear: h.gear, wait: first ? 0 : Math.random()*2}); delete w.layers; this.walkers.set('h_' + n, w); if (first) w.snapIn = true; else if (here0.has(n) || hurt0.has(n)) fresh.push(w); }
    // leaving (iq-m5-194, the user: "when heroes leave locations they should gather then walk out the entrance not just
    // disappear suddenly from the map"): the Company gathers by the gate and walks out through it together; anyone else of
    // the guild going (out of Greywater) the same; dropped at once only when the town is not being looked at
    { const inH = new Set(here.map(([n]) => 'h_' + n)), co = [], rest = [], gone = [];      // (gone: a hero let go, out by the way in on their own, iq-m5-280)
      for (const [k, w] of this.walkers){ if (!k.startsWith('h_')) continue; if (inH.has(k)){ if (w.leave && w.leave.grp.kind === 'leave') cancelLeave(this, w); continue; } if (w.leave) continue;
        if (w.outOfTown){ this.walkers.delete(k); continue; } (lettingGo(g, w.name) ? gone : w.company ? co : rest).push(w); }
      for (const [ws, id] of [[co, 'company'], [rest, 'guild'], [gone, 'letgo']]) if (ws.length && !beginLeave(this, F && ws === co && companyUp(g) ? F.way() : this.leaveA(), ws, {id: id + ':' + ((g.clock || 0) | 0), who: id})) for (const w of ws) this.walkers.delete(w.id);
      if (fresh.length && F && F.coUp){ F.coUp = false; fresh.forEach((w, k) => { w.hurt = hurt0.has(w.name); F.comeDown(w, k); }); }
      else if (fresh.length && this.ready && T0 && T0.phase === 'home') beginArrive(this, this.leaveA(), fresh, {id: 'in:' + ((g.clock || 0) | 0), who: 'company'}); }
    for (const [n, h] of here){ const w = this.walkers.get('h_' + n); if (w){ w.gear = h.gear; w.cls = h.cls; w.name = n; w.company = here0.has(n) || hurt0.has(n); w.nameTag = w.company; w.hurt = hurt0.has(n) || injured(g, h); } }
    let now = null; try { now = lifeNow(g); } catch (e) { now = null; }
    this.life = now && now.place === this.place ? now.acts || {} : null;
    { const t = this.ms(); if (!this._livT || t - this._livT > 500){ this._livT = t; let fe = null; try { fe = feastAt(g.realm.seed, this.place, Math.floor((g.clock || 0)/75)); } catch (e) { fe = null; } this.colShow = dressTown(this, g, !!fe); } }      // the town's people in the guild's colours, by how well it is known here (iq-m5-345)
  }
  /* the town to view/leave.js (iq-m5-194): its grid, its gate, who is still here, how they go */
  leaveA(){ const d = this.L.d; if (this._la && this._la.d === d) return this._la;
    return (this._la = {d, gate: this.L.gate, inward: this.L.square, key: 'town', has: w => this.walkers.get(w.id) === w, remove: w => { if (this.walkers.get(w.id) === w){ unseat(w, this.seats); this.walkers.delete(w.id); } },
      prep: w => this.leavePrep(w), busy: w => { if (w.cast) this.leavePrep(w); return !!w.glide; }, inView: (x, y) => this.onScreen(x, y), say: (w, t) => this.stage.say(w, w.hero ? speak({name: w.name, cls: w.cls, traits: w.traits || []}, t) : t)}); }      // (a word as they go, iq-m5-202)
  /* on the screen itself (the window drawn reaches past it for tall roofs and shadows: winSize) */
  onScreen(x, y){ const w = this.win; if (!w) return true; const u = x - y, v = x + y; return Math.abs(u - w.u) <= w.wu - 2 && v - w.v >= -(w.vt - 6) && v - w.v <= w.vb - 18; }
  /* breaking off: out of a happening, up from a seat (a glide: view/seating.js), down from the rooms upstairs, out of the
     building they were in, the keeper serving them let go */
  leavePrep(w){ if (w.cast){ const A = this.stage && this.stage.acts && this.stage.acts.get(w.cast); if (A) this.stage.release(A, w); w.cast = null; }
    if (w.upstairs) this.comeDown(w); w.bedAt = null; w.errand = null;
    if (w.pf){ const pf = w.pf; if (pf.keeper && pf.keeper.attend === w){ pf.keeper.attend = null; pf.keeper.task = null; pf.keeper.anim.work = null; pf.keeper.wait = 0; } w.pf = null; }
    if (w.inBld){ const dd = this.doorstep(w.inBld); w.inBld = null; if (dd){ w.x = w.px = dd[0]; w.y = w.py = dd[1]; } }
    w.away = false; w.outOfTown = false;
    if (w.seated && !w.glide){ if (!rise(w)) unseat(w, this.seats); } else if (w.seatGo) unseat(w, this.seats); }
  /* the window of the city near the camera: only there do people walk the streets cell by cell (elsewhere they are
     simply where they are going), and only there is anything drawn */
  /* the window follows the screen (the user's point 27, 31 Oct: "when panning right the assets on the left disappear too
     early"): its half width across (u = x - y) and its reach up and down (v = x + y) from the world canvas's own size
     (main.js sets vw, vh each frame), with a margin for what stands out of its cell: a tall building's roof and tower
     rise from below the screen's foot (vb), shadows fall from above its top (vt); every thing is tried by its whole
     footprint (inWinRect), not by its middle */
  winSize(){ const W = this.vw || 520, H = this.vh || 1100; return {wu: W/32 + 3, vt: H*.47/8 + 6, vb: H*.53/8 + 20}; }
  inWin(x, y, pad){ const w = this.win; if (!w) return true; const u = x - y, v = x + y, p = pad || 0; return Math.abs(u - w.u) <= w.wu + p && v - w.v >= -w.vt - p && v - w.v <= w.vb + p; }
  inWinRect(x, y, ww, hh, pad){ const w = this.win; if (!w) return true; const p = pad || 0, u0 = x - (y + hh), u1 = x + ww - y, v0 = x + y, v1 = x + ww + y + hh;
    return u1 >= w.u - w.wu - p && u0 <= w.u + w.wu + p && v1 >= w.v - w.vt - p && v0 <= w.v + w.vb + p; }
  /* NEAR GRID's comparison (tools/townframe.cjs): for the window as it stands, the buildings and things the grid finds at
     each pad against every one tested in turn (the same, in the same order), and no building away from the window left
     shown shut or painted */
  nearCmp(){ const w = this.win; if (!w) return {ok: false, why: 'no window'}; const all3 = this.all3 || [], out = {ok: true, bld: 0, things: 0, stale: 0};
    for (const [list, pad] of [[this.closed, 2], [this.closed, 16], [all3, 2]]){ const N = list === this.closed ? this._ngB || nearGrid(list) : this._ng3 || nearGrid(list);
      const a = nearIn(N, w, pad).filter(i => this.inWinRect(list[i].x, list[i].y, list[i].w, list[i].h, pad)), b = []; list.forEach((o, i) => { if (this.inWinRect(o.x, o.y, o.w, o.h, pad)) b.push(i); });
      if (a.length !== b.length || a.some((v, k) => v !== b[k])){ out.ok = false; out.why = `pad ${pad}: ${a.length} found, ${b.length} in the window`; }
      if (list === all3) out.things = b.length; else if (pad === 2) out.bld = b.length; }
    for (const b of this.closed) if ((b.hidden || b.painted) && !this.inWinRect(b.x, b.y, b.w, b.h, 2)) out.stale++;
    if (out.stale) { out.ok = false; out.why = (out.why ? out.why + '; ' : '') + out.stale + ' buildings away from the window left shut or painted'; }
    out.all3 = all3.length; out.closed = this.closed.length; return out; }
  /* where a walker goes next, by the hour, the weather and who they are */
  /* a fair's juggler's three balls (the user, 12 Dec): a shower over the hands, each ball on its own beat, red, gold and
     blue, drawn just in front of the juggler in the depth order; only while juggling and not walking */
  buskStage(){ const out = []; for (const id of ['busk0']){ const w = this.walkers.get(id); if (!w || w.away || w.anim.work !== 'juggle' || w.path && w.path.length) continue; const fc = w.facing < 0 ? -1 : 1, ph = (w.x*.31) % 1;
      out.push({x: w.x, y: w.y, dk: .08, draw: (g, x, y, now) => { for (let i = 0; i < 3; i++){ const t = (now*1.1 + i/3 + ph) % 1, u = t*2, bx = u < 1 ? -5 + 10*u : 5 - 10*(u - 1), by = u < 1 ? 4*u*(1 - u)*18 : 0, X = Math.round(x + fc*bx), Y = Math.round(y - 19 - by);
        g.fillStyle = ['#c8402a', '#e8b83a', '#3a6ac8'][i]; g.fillRect(X - 1, Y - 1, 2, 2); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(X - 1, Y - 1, 1, 1); } }}); }
    return out; }
  goal(w, o){
    const {dusk, shelter, taverns} = o; let {night, evening} = o; const bs = this.bySvc, rnd = Math.random();
    if (w.cast) return null;      // taken up by a happening (view/townstage.js), which moves them itself
    w.dance = 0;
    if (w.pub) return this.pubGoal(w, o);
    if (w.busker){ w.bgone = !!(night || shelter); if (w.bgone){ w.anim.work = null; return null; } const B = w.bspot;      // a fair's player at the pole (a busker's patch): playing, a short rest now and then
      if (Math.hypot(w.x - B[0], w.y - B[1]) > .4) return B.slice(); w.anim.work = rnd < .12 ? null : w.busker === 'juggle' ? 'juggle' : 'play'; w.facing = (w.face[0] - w.x - (w.face[1] - w.y)) >= 0 ? 1 : -1; w.wait = 10 + rnd*14; return null; }
    if (w.own != null){ const h = ownClock(w, this.hour); night = h < 6 || h >= 21; evening = h >= 18 && h < 23; o = {night, evening, dusk, shelter, taverns}; }      // a townsperson's own hours (iq-m5-436)
    if (this.wary && !w.hero && !w.rival && this.hour >= 18){ evening = true; night = night || this.hour >= 20; o = {night, evening, dusk, shelter, taverns}; }      // a great beast near: in early (iq-m5-450)
    if (w.hero && w.errand){ const E = w.errand;      // sent to buy a piece on show (iq-m5-143, sim/display.js askBuy): to the stand, a word, then back to the day
      if (this.ms() > E.until) w.errand = null;
      else { const sp = E.at || (E.at = this.showSpot(E.b) || this.near(E.b)); w.doing = `buying ${E.what} at ${E.b.name || 'the shop'}`;
        if (Math.hypot(w.x - sp[0], w.y - sp[1]) < 1.3){ if (!E.said){ E.said = true; this.stage.say(w, pick(['I\'ll take it.', 'This one. Wrap it, would you?', 'Worth every coin.', 'Just what I was after.']), this.g); E.until = Math.min(E.until, this.ms() + 9000); } w.wait = 3; return null; }
        return sp.slice(); } }
    if (w.hero){ const a = this.life && this.life[w.name];
      // lodging (iq-m5-076, the user: "the tavern is also where heroes would stay"): the life engine's night's sleep is at
      // the inn; the hero walks to the stair, goes up to a room and is not seen till morning, then comes down
      const lodge = a && a.act === 'sleep' ? this.lodgeFor(w) : null;
      if (lodge){ if (w.upstairs) return null; const f = lodge.pub.stair.foot; if (Math.hypot(w.x - f[0], w.y - f[1]) < 1.6){ this.goUp(w, lodge); return null; } w.doing = `going up to bed at ${lodge.name}`; w.bedAt = lodge; return f.slice(); }
      w.bedAt = null;
      if (w.upstairs) this.comeDown(w, 'down for breakfast');
      if (a && a.act === 'carouse' && !w.hurt){ const P0 = B0 => B0 && B0.pub && B0.pub.dance.length ? B0 : null, Bp = P0(a.service && bs[a.service] ? nearestB(bs[a.service], w) : null);
        if (Bp && rnd < .7 && (night || evening)){ w.danceNext = true; return pick(Bp.pub.dance).slice(); } }
      // out of the town (the Long Hunt, iq-m5-043): they walk out by the gate and are gone till they come back by it
      if (a && a.away && !w.hurt){ const gt = this.L.gate; if (Math.hypot(w.x - gt[0], w.y - gt[1]) < 1.6){ w.outOfTown = true; return null; } return gt.slice(); }
      w.outOfTown = false;
      const B = a && a.service && bs[a.service] ? nearestB(bs[a.service], w) : null;      // the nearest of its kind
      w.say = a && a.say;
      if (w.hurt){ const rest = r0(bs.inn) || r0(bs.temple) || r0(bs.longhouse) || r0(taverns); w.doing = 'resting a wound';
        if (rest && Math.random() < SIT_TUNE.hurt){ const st = this.seatIn(w, rest); if (st){ w.sitFor = SIT_TUNE.eat; return st; } }      /* sat down to rest it (iq-m5-068) */ return rest ? this.near(rest) : this.near(r0(bs.market)); }      // the wounded rest at the inn
      // in a building they do what it is for, at its furniture (the user's point 2, 31 Oct): the smith's anvil, a desk with a
      // book, the altar, a table with a drink (taskSpot); a hero with nothing wanted drills at the town's training yard
      if (B && SIT_IN[B.svc] && Math.random() < (w.hurt ? SIT_TUNE.hurt : SIT_TUNE.heroIn)){ const st = this.seatIn(w, B); if (st){ w.next = null; w.doing = SIT_IN[B.svc].replace('{b}', B.name || 'the building'); w.sitFor = EAT.has(B.svc) ? SIT_TUNE.eat : SIT_TUNE.dur; return st; } }      // sat down at a table, a pew, by the fire (iq-m5-068)
      if (B){ const sp = rnd < .9 ? this.taskSpot(B, w) : null; if (sp){ w.next = sp; return sp.at.slice(); } w.doing = null; return rnd < .8 ? this.near(B) : this.doorstep(B); }
      const Y = !a && !night && !shelter && bs.yard ? nearestB(bs.yard, w) : null, ys = Y && this.taskSpot(Y, w);
      if (ys){ ys.doing = (w.company ? 'nothing else wants doing just now, so ' : 'off duty, ') + ys.doing; w.next = ys; w.doing = `on the way to the training yard: ${w.company ? 'nothing else wants doing just now' : 'off duty'}`; return ys.at.slice(); }
      w.doing = null; return shelter ? this.near(taverns[0]) : this.near(rnd < .5 ? r0(bs.market) || r0(taverns) : null); }
    if (w.foot) return this.foot.goal(w, o); if (this.foot && (w.rival || w.crowd || w.porter)){ const t = this.foot.wish(w, o); if (t || w.bgone && w.rival) return t; }
    if (w.rival && w.plot != null && this.L.footPlots && !shelter && rnd < .75){ const Q = this.L.footPlots.find(q => q.k === w.plot); if (Q && Q.cells.length) return Q.cells[Math.floor(Math.random()*Q.cells.length)].slice(); }      // a guild's people about their own plot at the Foot (11 Dec)
    if (w.rival){ if (shelter || night || evening || rnd < .4){ const B = r0(taverns); if (B && B.pub && (night || evening) && rnd < .7){ const st = this.seatIn(w, B); if (st){ w.sitFor = SIT_TUNE.eat; w.sitWork = Math.random() < .7 ? 'sipsit' : 'dicesit'; return st; } } return this.near(B); } return this.street(w.x, w.y, 30); }      // a rival party at a table of an evening (iq-m5-076)
    if (w.animal){ if (w.animal === 'horse') return [w.x + (Math.random() - .5)*1.2, w.y + (Math.random() - .5)*.6];
      if (w.animal === 'hen'){ if (w.homeAt){ const [hx, hy] = w.homeAt, a = Math.random()*Math.PI*2, rr = .8 + Math.random()*2.2, tx = hx + Math.cos(a)*rr, ty = hy + Math.sin(a)*rr, d = this.L.d, i = Math.floor(ty)*d.W + Math.floor(tx);
        return i >= 0 && i < d.W*d.H && d.tiles[i] === T.FLOOR && !d.block[i] ? [tx, ty] : [w.x, w.y]; } return this.street(w.x, w.y, 4) || [w.x, w.y]; }      // round the coop, pecking
      if (w.animal === 'dog' && rnd < .5){ const ppl = [...this.walkers.values()].filter(q => q.person && Math.abs(q.x - w.x) + Math.abs(q.y - w.y) < 10); const q = ppl.length && pick(ppl); if (q) return [q.x + .6, q.y + .4]; }
      return this.street(w.x, w.y, w.animal === 'cat' ? 7 : 12); }
    if (w.cart){ if (shelter || night) return this.L.gate.slice(); const W0 = this.L.d.W; for (let t = 0; t < 8; t++){ const i = this.wide[Math.floor(Math.random()*this.wide.length)], x = i % W0 + .5, y = Math.floor(i / W0) + .5; if (Math.abs(x - w.x) + Math.abs(y - w.y) > 10) return [x, y]; } return null; }
    if (w.moot) return this.mootHand(w, o); if (w.airs != null) return this.garthKeeper(w, o); if (w.fence != null) return this.fenceWatch(w, o); if (w.front) return this.frontHand(w, o); if (w.dead) return this.coldWatcher(w); if (w.down != null) return this.downsHand(w, o);
    if (w.worker){ w.anim.work = null; if (shelter || night) return this.near(r0(taverns) || null); const sp = w.worker.spots; return sp[Math.floor(rnd*sp.length)].slice(); }      // at the work site by day
    if (w.docker){ if (shelter || night){ w.anim.work = null; return this.near(r0(taverns) || null); } const B = w.docker, cells = B.cells && B.cells.length ? B.cells : null; w.load = !w.load; w.anim.work = w.load ? 'sack' : rnd < .5 ? 'rummage' : null;      // (iq-m5-116)
      return cells ? cells[Math.floor(Math.random()*cells.length)].slice() : this.near(B); }
    { const LB = !night && !shelter && w.person && !w.pub && !w.hero && !w.work && !w.trade ? this.launchAt() : null; if (LB && rnd < .45){ w.anim.work = 'look'; return this.near(LB); } }      // a ship's launch draws a crowd to the slip (iq-m5-116)
    if (w.own != null) w.trade = null;      // (the last thing done is done: never taken up again wherever they next stop)
    if (w.porter){ if (shelter || night){ w.anim.work = null; return this.near(r0(taverns) || null); } w.load = !w.load; w.anim.work = w.load ? 'sack' : null; const B = r0(this.goods); return B ? this.doorstep(B) : this.street(w.x, w.y, 30); }      // a sack on the shoulder one way (iq-m5-083)
    if (w.crowd){ if (shelter || night) return this.goIn(w); const e = passGoal(this, w); if (e) return e;
      w.anim.work = rnd < .5 ? 'look' : null; if (w.sq) return pick(w.sq.cells).slice(); return this.mcells.length && rnd < .8 && !this.full() ? pick(this.mcells).slice() : this.street(w.x, w.y, 16); }      // (on an errand by day, view/perform.js passGoal; else a stroll and a look about)
    if (w.lighter != null){ w.useLean = null; w.anim.work = null; const lamp = this.nextLamp(w); if (lamp) return [lamp.x + .6, lamp.y + .6]; return night || shelter ? this.near(r0(taverns)) : this.street(w.x, w.y, 20); }
    const role = w.role;
    { const S = staffGoal(this, w, o); if (S !== undefined) return S; }      // at work through its opening hours, then closing up and home (view/perform.js, iq-m5-083)
    if (shelter) return this.near(w.work || w.home || r0(taverns));
    if (w.sleepBed && !night){ w.downed = false; w.bed = null; w.sleepBed = null; }      // up at dawn and out
    if (night && w.home && !w.work && w.x >= w.home.x && w.x < w.home.x + w.home.w && w.y >= w.home.y && w.y < w.home.y + w.home.h && !evening) return null;      // in for the night (iq-m5-436): no more to and fro indoors
    if (night && /beggar|pilgrim|widow/.test(role || '') && !w.work){ const b = this.poorBed(w); if (b) return b; }      // the poor asleep in the poorhouse's cots and bedrolls (iq-m5-155)
    if (night) return role === 'guard' ? this.street(w.x, w.y, 30) : evening && rnd < .3 ? this.near(r0(taverns)) : this.near(w.home);
    if (evening) return rnd < .4 ? this.near(r0(taverns)) : rnd < .65 ? this.street(w.x, w.y, 14) : rnd < .8 && this.mcells.length && this.sqRoom(w) ? this.toSquare(w) : this.near(w.home);
    if ((w.person || w.vkeep) && !w.pub && rnd < .72){ const t = tradeGoal(this, w); if (t) return t; }      // at their trade (view/perform.js, iq-m5-083): the smith at the anvil, the baker at the oven, the washerwoman at the line, the watch on its round
    if (w.person && !w.pub && !w.cast && Math.random() < (w.work ? USE_TUNE.folk : USE_TUNE.folk*2.2)){ const c = choreGoal(this, w); if (c) return c; }      // a chore out of doors: water from the well, a log split, the hens fed (iq-m5-155, src/world/uses.js)
    if (w.stall && rnd < .85) return this.atStall(w.stall);      // behind the counter of a round market's stall
    if (w.work && w.work.pub && /barkeep|innkeeper|cellar/.test(role) && rnd < .8){ w.anim.work = 'browse'; const q = w.work.pub.bar; return [q[0] + (Math.random() - .5)*1.2, q[1]]; }      // behind the bar (iq-m5-076)
    if (w.work && w.work.spec){ if (rnd < .4) return this.near(w.work); if (rnd < .7) return this.doorstep(w.work); }
    else if (w.work && rnd < .7) return this.near(w.work);
    return rnd < .45 && this.mcells.length && this.sqRoom(w) ? this.toSquare(w) : rnd < .6 && this.homes.length ? this.doorstep(r0(this.homes)) : this.street(w.x, w.y, 16);
  }
  /* a passer-by going in (iq-m5-436): to their own door, one of the houses near where they are first seen, and in by it
     (null: indoors, not drawn); where nobody has a house (a fair, a camp), gone as before */
  /* a townsperson shut in where nobody sees them (a yard with no open way out), wanted somewhere in sight: walking in
     from the gate instead, or from a door out of sight when the gate is on the screen */
  byRoad(w, to){ if (this.onScreen(w.x, w.y) || !this.onScreen(to[0], to[1])) return null; const far = q => q && !this.onScreen(q[0], q[1]), H = this.homes, k = hsh(this.place, w.id, 'road');
    const C = [this.L.gate]; for (let i = 0; i < H.length && C.length < 3; i++){ const b = H[(k + i) % H.length]; if (b.out && b.out.length && far(b.out[0])) C.push(b.out[0]); }
    for (const q of C) if (far(q)){ const p = findPath(this.L.d, q[0], q[1], to[0], to[1], WALK); if (p){ w.x = w.px = q[0]; w.y = w.py = q[1]; return p; } } return null; }
  goIn(w){ if (w.door === undefined){ const k = hsh(this.place, w.id, 'door'), far = b => Math.abs(b.x - w.x) + Math.abs(b.y - w.y), H = this.homes.filter(b => b.out && b.out.length).sort((a, b) => far(a) - far(b)).slice(0, 16), b = H.length ? H[k % H.length] : null; w.door = b ? b.out[k % b.out.length].slice() : null; }
    w.trade = null; w.anim.work = null; if (!w.door) return null; if (w.away) return null;
    if (w.snapIn){ w.x = w.px = w.door[0]; w.y = w.py = w.door[1]; return null; }
    return Math.hypot(w.x - w.door[0], w.y - w.door[1]) < 1 ? null : w.door.slice(); }
  /* the square by the hour (iq-m5-116; the audit: "squares packed with idle clones"): only so many townsfolk stand about
     it at once (most at the morning market, fewer of an afternoon, a few of an evening), and each there for something:
     looking over a stall's goods, a word with a neighbour, or sitting a while on a bench (maybeSit); the rest go about the
     streets and home */
  /* where a ship is being launched now (a Company hero at the launch: the life engine's 'launch' at the shipwrights) */
  /* the town's own clock in milliseconds (412): what the townsfolk do keeps time by the town's ticks, never by the device's
     clock (a keeper's marks, the day's dress, an errand's time, the square's crowd, the launch were timed by performance.now:
     the same town played differently on a slower machine, and the town life check failed on GitHub's alone) */
  ms(){ return this.clock*1000; }
  launchAt(){ const now = this.ms(); if (this._lch && now - this._lch.t < 1000) return this._lch.B; let B = null;
    for (const [n, a] of Object.entries(this.life || {})) if (a && a.act === 'launch' && a.service && this.bySvc[a.service]){ B = this.bySvc[a.service][0]; break; }
    this._lch = {t: now, B}; return B; }
  sqRoom(w){ const h = this.hour == null ? 12 : this.hour, k = h >= 8 && h < 13 ? .1 : h >= 13 && h < 18 ? .065 : .04, cap = Math.max(3, Math.round(this.mcells.length*k)), now = this.ms();
    if (!this._sqN || now - this._sqN.t > 500){ let n = 0; for (const q of this.walkers.values()) if (q.onSq && q.person && Math.abs(q.x - q.onSq[0]) + Math.abs(q.y - q.onSq[1]) < 2.5) n++; this._sqN = {t: now, n}; }
    w.onSq = null; return this._sqN.n < cap && !this.full(); }
  /* as many about the square as it holds (SQ_CAP; counted twice a second) */
  full(){ const now = this.ms(), F = this._full || (this._full = {t: -1e9, n: 0}); if (now - F.t > 500){ const [sx, sy] = this.L.square, W = this.L.d.W; let n = 0;
      for (const q of this.walkers.values()) if (!q.away && !q.animal && !q.cart && Math.hypot(q.x - sx, q.y - sy) < 9 && this.owner[Math.floor(q.y)*W + Math.floor(q.x)] < 0) n++; F.t = now; F.n = n; }
    return F.n >= capOf(this.L.kind); }
  toSquare(w){ const c = pick(this.mcells).slice(), stall = this.L.round || (this.stalls && this.stalls.length) ? Math.random() < .5 : Math.random() < .25;
    w.onSq = c; if (this._sqN) this._sqN.n++; w.anim.work = stall ? 'browse' : Math.random() < .6 ? 'look' : null; return c; }
  /* the common room's people (iq-m5-076): by the hour, at their own inn or tavern. Patrons a few by day and the room full
     from the evening till after midnight; the minstrel plays from the afternoon (an inn's from the evening); barmaids
     carry tankards between the bar and the tables while anyone is in; a courtesan sits in company at a table of an
     evening, a word and a smile, and now and then goes up the stair and comes down a while later. Nothing more (the
     standing rule: tasteful and off-screen), and never with the Company. Out of hours each walks out of the door and is
     gone till the next time */
  pubGoal(w, o){
    const b = w.pub, P = b.pub, h = this.hour, eve = h >= 17 || h < 1, day = h >= 8 && h < 17, rnd = Math.random(), inWin = this.inWin(b.x + b.w/2, b.y + b.h/2, 12);
    w.anim.work = null; w.pubAct = null;
    const hh = h < 6 ? h + 24 : h, regular = w.inAt != null && hh >= w.inAt && hh < w.outAt;      // (a patron's evening: in from dusk, gone home by closing, iq-m5-161)
    const on = w.barmaid ? isOpen(b, h) : w.minstrel ? eve || (h >= 13 && b.svc !== 'inn') : w.companion ? h >= 19 || h < 2 : w.inAt != null ? regular || day && w.patron < 3 : eve ? true : day && w.patron < 3;
    if (!on || !inWin){ if (w.upstairs) this.comeDown(w); if (w.gone || !inWin){ w.gone = true; w.x = w.px = P.barFront[0][0]; w.y = w.py = P.barFront[0][1]; return null; }
      if (w.leaving && Math.hypot(w.x - w.leaving[0], w.y - w.leaving[1]) < 1.2){ w.gone = true; w.leaving = null; return null; } w.leaving = this.doorstep(b); return w.leaving; }
    let enter = false;
    if (w.gone){ w.gone = false; w.away = false; if (b.openK > .3 && !(w.inAt != null && hh - w.inAt > PUB_EVE.late)){ const o0 = this.doorstep(b); if (o0){ w.x = w.px = o0[0]; w.y = w.py = o0[1]; } } else enter = true; }      // in at the door when the room is seen; else already in their place (and so a regular who came in a while ago, before the room was in view, iq-m5-161)
    if (w.upstairs){ if ((w.upFor -= 4) > 0) return null; this.comeDown(w); }
    const t = this.pubAim(w, b, P, h, rnd); if (enter && t){ w.x = w.px = t[0]; w.y = w.py = t[1]; } return t; }
  pubAim(w, b, P, h, rnd){
    if (w.barmaid){ w.anim.work = 'serve'; w.serving = !w.serving; return w.serving ? pick(P.serve).slice() : pick(P.barFront).slice(); }
    if (w.minstrel){ w.anim.work = 'play'; w.facing = 1; w.wait = 20; return P.stage.slice(); }
    if (w.companion){ if (rnd < .12 && P.stair && h >= 20){ w.pubAct = 'up'; return P.stair.foot.slice(); }
      const st = rnd < .85 && this.seatIn(w, b); if (st){ w.sitFor = SIT_TUNE.eat; w.sitWork = 'talksit'; return st; } return pick(P.barFront).slice(); }
    // a patron: a table with friends, the bar, a dance when the music is up
    if ((h >= 19 || h < 1) && P.dance.length && rnd < .28){ w.pubAct = 'dance'; return pick(P.dance).slice(); }
    if (rnd < ((h >= 17 || h < 1) ? PUB_EVE.sit : .7)){ const st = this.seatIn(w, b); if (st){ w.sitFor = SIT_TUNE.eat; w.sitWork = Math.random() < .6 ? 'sipsit' : Math.random() < .5 ? 'talksit' : 'eatsit'; return st; } }      // (a drink, a word, a meal: iq-m5-083)
    if (rnd < .5){ w.anim.work = 'toast'; return pick(P.barFront).slice(); }
    return pick(P.barFront).slice(); }
  /* where a hero of the Company lodges: the nearest inn with a stair (else any common room with one) */
  /* where a hero of the Company lodges (iq-m5-076b, the user: "The heroes can choose."): in a place with both an inn and
     a tavern each hero chooses by temperament (lodgeLean: the lively tavern or the quieter inn; a tie by a seeded coin
     for the hero, the place and the stay), and keeps the choice for the whole stay; else the inn, else any common room
     with a stair. View only: the sim's night rest is the same wherever they sleep */
  lodgeFor(w){
    const up = b => b && b.pub && b.pub.stair, inns = (this.bySvc.inn || []).filter(up), tav = (this.bySvc.tavern || []).filter(up);
    const T = this.g && this.g.realm && this.g.realm.trip, stay = T && T.phase === 'home' ? T.arrived || 0 : 0, key = `${w.name}|${stay}`;
    const kept = this.lodged && this.lodged.get(w.name); if (kept && kept.key === key && this.pubs.includes(kept.b)) return kept.b;
    let A;
    if (inns.length && tav.length){ const H = this.g && this.g.heroes && this.g.heroes[w.name]; A = lodgeChoice(H || {traits: []}, w.name, this.place, stay) === 'tavern' ? tav : inns; }
    else A = inns.length ? inns : this.pubs.filter(up);
    const b = A.length ? nearestB(A, w) : null;
    if (b){ (this.lodged || (this.lodged = new Map())).set(w.name, {key, b}); }
    return b;
  }
  /* up the stair to a room (out of sight till they come down) */
  /* a free bed in the poorhouse for the night (a cot or a bedroll, laid in 3D with its sleeper's place: inside3d p.bed),
     booked: where to go to lie down, or null */
  poorBed(w){ if (w.sleepBed) return w.downed ? null : [w.sleepBed.cx, w.sleepBed.cy]; const A = this.bySvc.poorhouse; if (!A || !A.length) return null;
    const taken = new Set([...this.walkers.values()].filter(q => q.sleepBed).map(q => q.sleepBed));
    const C = []; for (const B of A){ if (Math.abs(B.x - w.x) + Math.abs(B.y - w.y) > 70) continue; for (const p of this.L.d.props || []) if (p.bed && !taken.has(p.bed) && p.x >= B.ix && p.x < B.ix + B.iw && p.y >= B.iy && p.y < B.iy + B.ih) C.push(p); }
    if (!C.length) return null; const p = C[Math.floor(Math.random()*C.length)]; w.sleepBed = p.bed; w.sleepType = p.type; return [p.bed.cx, p.bed.cy]; }
  goUp(w, b){ if (w.seated || w.seatGo) unseat(w, this.seats); noteUse('innstair', w.hero ? 'hero' : 'patron'); const t = b.pub.stair.top; w.upstairs = true; w.lodge = b.name; w.away = true; w.path = null; w.x = w.px = t[0]; w.y = w.py = t[1]; w.upFor = 40 + Math.random()*50; w.wait = 4; if (w.hero) w.doing = `asleep in a room upstairs at ${b.name}`; }
  comeDown(w, doing){ const b = w.pub || this.lodgeFor(w), f = b && b.pub.stair ? b.pub.stair.foot : null; w.upstairs = false; w.away = false; if (f){ w.x = w.px = f[0]; w.y = w.py = f[1]; } if (w.hero && doing) w.doing = doing; }
  /* the town's seats (iq-m5-068): every bench, settle, chair, pew, stool, log, stump and small fountain's rim, from the
     World Builder's seat registry (src/world/seats.js); a seat in a home is left out (homes stay shut) */
  seatBook(){ if (this.seats) return this.seats; const L = this.L, d = L.d, own = this.owner;
    return (this.seats = seatBook(d, (L.objs || []).concat(L.r3 || []), {test: (x, y) => { const i = own[y*d.W + x]; return !(i >= 0 && this.closed[i].svc === 'home'); }})); }
  /* a free seat inside building B for w, booked: its approach, or null */
  seatIn(w, B){ const SB = this.seatBook(); if (!SB.size) return null; const inB = s => s.cell[0] >= B.x && s.cell[0] < B.x + B.w && s.cell[1] >= B.y && s.cell[1] < B.y + B.h;
    const S = SB.all(B.x + B.w/2, B.y + B.h/2, Math.max(B.w, B.h), q => inB(q) && !(w.noBack && q.back)); if (!S.length) return null; const s = S[Math.floor(Math.random()*S.length)];
    return bookSeat(w, s, SB) ? s.ap.slice() : null; }
  /* whether w sits down near where it was going (tgt): idle, tired, old, an evening out, waiting; a free seat within
     reach, booked; in rain or at night only under a roof. Returns the seat's approach, or null */
  maybeSit(w, o, tgt){
    if (!SIT.on || !tgt || w.pub || w.upstairs || w.bedAt || w.animal || w.cart || w.worker || w.cast || w.outOfTown || w.stall || (w.lighter != null && this.dusk) || w.seatGo) return null;
    const role = w.role || '', k = w.hero ? (w.next ? 0 : SIT_TUNE.hero) : w.rival ? SIT_TUNE.rival : w.crowd ? SIT_TUNE.crowd : w.porter ? SIT_TUNE.porter : /child/.test(role) ? SIT_TUNE.child
      : /elder|beggar|hermit|almoner|pilgrim/.test(role) ? SIT_TUNE.old : o.evening ? SIT_TUNE.evening : SIT_TUNE.day;
    const rest = w.rest; w.rest = false; if (w.crowd && w.trade || !rest && !(Math.random() < k)) return null;
    const SB = this.seatBook(); if (!SB.size) return null; const d = this.L.d, under = o.shelter || (o.night && !o.evening);
    const s = SB.near(tgt[0], tgt[1], rest ? SIT_TUNE.reach*2.4 : SIT_TUNE.reach, q => (!under || !d.sky[q.cell[1]*d.W + q.cell[0]]) && !(w.noBack && q.back)); if (!s || !bookSeat(w, s, SB)) return null;
    if (w.hero){ w.next = null; w.doing = d.sky[s.cell[1]*d.W + s.cell[0]] ? 'sat down for a breather' : 'sat down for a rest indoors'; }
    w.sitFor = SIT_TUNE.dur; return s.ap.slice(); }
  /* a round market: behind a stall's counter (its trader) */
  atStall(s){ return [s.back[0] + (Math.random() - .5)*.3, s.back[1] + (Math.random() - .5)*.3]; }
  /* (view/perform.js) the open ground of the main square, the things of some kinds out in the streets, a walker taken
     off or got up from a seat */
  squareCells(){ if (this._sqc) return this._sqc; const L = this.L, d = L.d, out = [], [sx, sy] = L.square;
    for (let y = Math.floor(sy) - 4; y <= sy + 4; y++) for (let x = Math.floor(sx) - 4; x <= sx + 4; x++){ const i = y*d.W + x; if (x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[i] === T.FLOOR && !d.block[i] && this.owner[i] < 0) out.push([x + .5, y + .5]); }
    return (this._sqc = out.length ? out : this.mcells.length ? this.mcells : [L.square.slice()]); }
  objsOf(types){ const k = types.join(','), M = this._objsOf || (this._objsOf = {}); return M[k] || (M[k] = (this.L.objs || []).filter(o => !o.in && types.includes(o.type))); }
  unseatW(w){ unseat(w, this.seats); }
  riseW(w){ if (!rise(w)) unseat(w, this.seats); }
  /* the lamplighter's round: the nearest lamp not lit tonight */
  nextLamp(w){ if (!this.dusk) return null; let best = null, bd = 1e9; for (const p of this.lamps){ if (p.lit === this.day) continue; const dd = Math.abs(p.x - w.x) + Math.abs(p.y - w.y) + (p.claim && p.claim !== w.id ? 40 : 0); if (dd < bd){ bd = dd; best = p; } } if (best) best.claim = w.id; return best; }
  tick(g, dt){
    if (WD.on) watchMap(this, dt, 'town');      // the stillness watchdog, only while a check has it on (sim/watchdog.js, iq-m5-232)
    this.clock += dt; const hour = ((g.clock || 0) % DAY) / (DAY/24), night = hour < 6 || hour >= 21, evening = hour >= 18 && hour < 23, dusk = hour >= 17.5 && hour < 21;
    const wx = weatherAt(g), shelter = wx.shelter, wet = wx.k === 'rain' || wx.k === 'storm', pace = shelter ? .75 : wet ? 1.15 : 1;
    const taverns = [...(this.bySvc.tavern || []), ...(this.bySvc.inn || []), ...(this.bySvc.longhouse || [])];
    // the lamps: lit by the lamplighters at dusk (all of them by nine), out at dawn
    const day = Math.floor((g.clock || 0) / DAY) + (hour < 7 ? -1 : 0); this.day = day; this.dusk = dusk || (night && hour < 21.5);
    /* (looked over five times a second, and at once when the clock jumps: hundreds of them in a great city, iq-m5-436) */
    if ((this._lampT = (this._lampT || 0) - dt) <= 0 || Math.abs(hour - (this._lampH == null ? -9 : this._lampH)) > .1){ this._lampT = .2; this._lampH = hour;
      for (const p of this.lamps){ if (hour >= 21 || hour < 6.5) { if (p.lit !== day) p.lit = day; } p.off = !(p.lit === day && (hour >= 17.5 || hour < 6.5)); } }
    this.hour = hour; if (this._hourWas == null || (((hour - this._hourWas) % 24 + 24) % 24) > 1.5){ settleStaff(this); for (const w of this.walkers.values()) if (w.own != null && !w.cast && !w.seated && !w.glide && !(w.work && hoursOf(w.work))){ w.snapIn = true; w.path = null; w.task = null; w.anim.work = null; w.wait = Math.min(w.wait, .2); } } this._hourWas = hour;      // (first seen, or the clock jumped more than an hour and a half: the staff where they would be)
    lightsHour(this);      // a shop's lights out when it shuts (view/perform.js)
    for (const q of this.L.d.olights || []) if (!q.street) q.off = q.shutOff || (q.sched === 'day' ? (hour < 5 || hour >= 20) : q.sched === 'dusk' ? !(hour >= 17.5 || hour < 6.5) : false);      // a baker's oven by day, a shrine's candles always
    if (this.L.moot) for (const q of this.L.d.olights || []) if (q.o && q.o.moot != null && !(m => m && m.look < 2)(this.mootAt(g, q.o.moot))) q.off = true;      // The Guildmoot: no lamp where no tent stands
    const o = {night, evening, dusk, shelter, taverns}; this.hour = hour;
    let paths = 0;
    const SB = this.seats;      // (made when someone first wants a seat)
    if (SB && (this._sweep = (this._sweep || 0) - dt) <= 0){ this._sweep = SIT.sweep; sweep(SB, id => { const w = this.walkers.get(id); if (w && w.id === id) return w; for (const q of this.walkers.values()) if (q.id === id) return q; return (this._squires && this._squires.get(id)) || null; }); }
    /* (iq-m5-436: somebody waiting well off the screen, on no way anywhere, is asked every fourth step, that much time at
       once: a great city has hundreds of them, and nobody sees whether they move on a tenth of a second later) */
    const dt1 = dt, far4 = this._far4 = ((this._far4 || 0) + 1) & 3; let wi = 0;
    for (const w of this.walkers.values()){ dt = dt1; const turn = ((wi++) & 3) === far4; if (w._far){ if (!turn){ w._farT += dt1; continue; } dt = dt1 + w._farT; w._farT = 0; }
      w.px = w.x; w.py = w.y; if (turn){ w._far = w.wait > 1 && !(w.path && w.path.length) && !w.hero && !w.rival && !w.cart && !w.cast && !w.leave && !w.glide && !w.attend && !w.snapIn && !this.inWin(w.x, w.y, 12); if (w._farT === undefined) w._farT = 0; }
      if (w.cast && (w.seated || w.seatGo)) unseat(w, SB);      // taken up by a happening: on their feet at once
      if (w.glide){ seatStep(w, dt, SB); continue; }      // settling onto a seat or getting up (view/seating.js)
      if (w.leave) continue;      // leaving together, or just come in (view/leave.js moves them)
      if (w.hero && perfStep(this, w, dt, o)) continue;      // a hero at what the life engine says they are doing (view/perform.js, iq-m5-083)
      if (w.attend) keeperStep(this, w);      // (its hero gone: back to its own work)
      if (w.path && w.path.length){ const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy);
        // a cart (the user's point 17): eases down into a corner and away out of it, its team at a walk, never sliding round
        // at full speed; its stride and wheels go by the ground it covers (odo, view/world.js)
        const ease = w.cart ? Math.min(1, .3 + Math.min(dist, w.since || 0)/1.4) : 1, sp = (w.speed || 1.4)*pace*dt*ease;
        if (dist <= sp){ w.x = tx; w.y = ty; w.path.shift(); w.since = 0; } else { w.x += dx/dist*sp; w.y += dy/dist*sp; }
        if (w.cart){ const mv = Math.min(sp, dist); w.odo = (w.odo || 0) + mv; w.since = (w.since || 0) + mv; }
        turnTo(w, dx, dy); w.anim.walk += dt; if (!w.path.length) this.arrive(w); continue; }
      if (w.cast) continue;      // in a happening: it says where they go
      if (w.task) this.doTask(w, dt);
      if (w.task && w.work && !w.task.closing && shutNow(this, w)) w.wait = 0;      // the building has shut: down tools now and close up, never working on past closing (iq-m5-132)
      if ((w.wait -= dt) > 0) continue;
      if (w.task){ w.task = null; w.anim.work = null; }
      if (w.seated){ rise(w); w.upNow = !!w.hero; continue; }      // up from the seat, then on
      if (w.seatGo) unseat(w, SB);      // (booked but never got there)
      if (w.upNow){ w.upNow = false; w.doing = null; }      /* (the card's words change with the next thing, never for the half second of getting up: one sitting down again read A, B, A, 430) */
      let tgt = this.goal(w, o); if (!w.seatGo && !w.fnext && !w.foot) tgt = this.maybeSit(w, o, tgt) || tgt; w.away = !!w.upstairs || !tgt && (w.crowd || w.outOfTown || (w.pub && w.gone) || w.bgone);
      if (!tgt){ w.wait = 4; if (w.own != null) w.snapIn = false; continue; }
      // near the camera, walk the streets; far off, they are simply there by the time anyone looks
      if (!w.snapIn && paths < 7 && (this.inWin(w.x, w.y, 10) || this.inWin(tgt[0], tgt[1], 10)) && Math.abs(tgt[0] - w.x) + Math.abs(tgt[1] - w.y) > .8){ paths++; const p = w.cart ? this.cartPath(w.x, w.y, tgt[0], tgt[1]) : findPath(this.L.d, w.x, w.y, tgt[0], tgt[1], WALK) || (w.own != null && !w.closing ? this.byRoad(w, tgt) : null); if (p){ w.path = p; w._lost = 0; } else if (w.own != null && (this.onScreen(w.x, w.y) || this.onScreen(tgt[0], tgt[1]))){ w.trade = null; if (w.closing) w.closing = w.closing === 'gone' ? 'up' : null; if (w.seatGo) unseat(w, SB); w.wait = Math.min(30, 2 << (w._lost = Math.min(4, w._lost + 1))); continue; } else { w.x = w.px = tgt[0]; w.y = w.py = tgt[1]; this.arrive(w); } }      /* (one with no way there comes in by the road if nobody sees them go, else thinks again, longer each time; never put down there in sight, iq-m5-436) */
      else if (w.own != null && !w.snapIn && paths >= 7 && (this.inWin(w.x, w.y, 10) || this.onScreen(tgt[0], tgt[1]))){ w.trade = null; if (w.closing) w.closing = w.closing === 'gone' ? 'up' : null; if (w.seatGo) unseat(w, SB); w.wait = .2; continue; }      /* (too many set out in one step: a moment later; a keeper on the way home still going) */
      else if (w.animal === 'horse'){ w.x = w.px = tgt[0]; w.y = w.py = tgt[1]; }
      else { w.x = w.px = tgt[0]; w.y = w.py = tgt[1]; this.arrive(w); }
      w.snapIn = false;
      if (w.seatGo && w.sitFor){ w.wait = w.sitFor[0] + Math.random()*(w.sitFor[1] - w.sitFor[0]); w.sitFor = null; continue; }      // how long they stay sat
      w.wait = w.fbed ? 0 : w.crowd && w.door && tgt[0] === w.door[0] && tgt[1] === w.door[1] ? .5 : w.animal === 'cat' ? 6 + Math.random()*24 : w.animal === 'hen' ? 1 + Math.random()*3 : w.animal === 'horse' ? 8 + Math.random()*20 : w.lighter != null && this.dusk ? 1.2 : w.down != null && w.small === false ? .02 : w.airs != null || w.down != null || w.dead ? 2.5 : w.cart ? 4 + Math.random()*6 : w.crowd ? 14 + Math.random()*26
        : shelter ? 12 + Math.random()*10 : night ? 20 + Math.random()*20 : evening && !w.work ? 12 + Math.random()*24 : 5 + Math.random()*12; }
    dt = dt1;
    if (this._leave && this._leave.length) leaveTick(this, this.leaveA(), dt);      // (iq-m5-194)
    for (const b of this.bubbles) b.t += dt; this.bubbles = stillHeard(keepTrue(this.bubbles.filter((b, i, B) => bubbleOn(b, 4.2, B)), g, SAY_AT), this.walkers, (a, b) => this.inside(a) === this.inside(b) && a.pub === b.pub);
    this.lifeChat(g, dt, night);
    if (this.fleet === undefined || this.fleet && this.fleet.slow) this.fleet = FLEET.on && this.L.d.tiles.includes(T.WATER) ? new Fleet(this) : null;      /* (before the happenings: a town opened on its boat day has its boats out) */
    this.fewer = thinOn(g); this.stage.tick(g, dt);      // the town's happenings: after everyone has moved, so those it moves itself walk too
    crowdStep(this.L.d, thinOn(g) ? [...this.walkers.values()].filter(q => !thinned(q, this)) : this.walkers.values(), dt, this._crowd || (this._crowd = {skip: w => w._far, near: (x, y, m) => this.inWin(x, y, CROWD.pad + (m || 0))}));      // bodies: nobody walks through anyone (iq-m5-065b, view/crowd.js)
    if (this.lift === undefined){ const b = (this.L.bridges || []).find(q => q.lift); this.lift = b ? new LiftBridge(this, b) : null; }
    if (this.fleet) this.fleet.tick(g, dt, hour);      /* the boats (view/fleet.js) */
    if (this.lift) this.lift.tick(dt); if (this.foot) this.foot.tick(g, dt);
    if (this.L.dig) this.L.dig.v = digOf(g).stage;
    if (this.L.breach) this.L.breach.v = breachOf(g).stage;      /* (the breach by as much as has been laid) */
    // buildings stay shut (the user's standing rule, 29 Oct): one opens to view only while the hero the player follows is
    // in it or at its door, or while a hero of the Company is inside; when they leave it shuts again. Homes stay shut. The
    // guild's own (a chapter house, from the Treasury: b.chapter) is always open
    // (iq-m5-115: and the building the player pans over, if heroes can visit it: peekAt)
    const open = this.openFor(), pk = this.peek = this.peekAt(), C = this.closed;
    /* (only those opening, open or easing shut, or faint: a great city's hundreds of others stand as they are, iq-m5-436) */
    if (!this._ez || this._ezC !== C){ this._ezC = C; this._ez = new Set(C.map((b, i) => i)); }
    const EZ = this._ez; for (const i of open) EZ.add(i); if (pk >= 0) EZ.add(pk);
    for (const i of EZ){ const b = C[i], want = b.svc !== 'home' && (b.chapter || b.guild || open.has(i) || i === pk) ? 1 : 0; b.openK += Math.max(-dt*2.2, Math.min(dt*2.2, want - b.openK)); }
    // what stands in front of the room peeked into, drawn faint (iq-m5-127, PEEK_FADE): worked out once a peek, eased
    if (!this._pf || this._pf.pk !== pk) this._pf = {pk, share: pk >= 0 ? peekBlockers(this.closed, pk) : new Map()};
    { const S = this._pf.share; for (const i of S.keys()) EZ.add(i); for (const i of EZ){ const b = C[i], sh = S.get(i) || 0, want = sh >= PEEK_FADE.on || (b.fadeK > 0 && b.fadeWant && sh >= PEEK_FADE.off) ? 1 : 0; b.fadeWant = !!want;
      if (want || b.fadeK) b.fadeK = Math.max(0, Math.min(1, (b.fadeK || 0) + Math.max(-dt*PEEK_FADE.rate, Math.min(dt*PEEK_FADE.rate, want - (b.fadeK || 0)))));
      if (!b.openK && !b.fadeK && !b.chapter && !b.guild && !S.has(i)) EZ.delete(i); } }
    idleLife(this, dt, this.walkers.values(), night, w => !w.away && !w.dead && (!w.cast || w.mass) && !w.pf && !w.trade && !w.lying && !this.bubbles.some(b => b.id === w.id), g);      // on their own: a yawn, a stretch, a look about (iq-m5-431)
    /* a word to somebody by them, never to nobody (iq-m5-431, view/chatter.js remark); what is meant to carry needs no one:
       a seller's cry at the stall by day, a minstrel's or a busker's patter */
    { const thin = thinOn(g), same = (a, b) => this.inside(a) === this.inside(b) && a.pub === b.pub, plays = q => q.busker || q.minstrel && q.anim.work === 'play', cries = q => !night && q.trade && !(q.path && q.path.length) && CRIES.get(sayFor(q.role));
      const people = () => { const busy = new Set(this.bubbles.map(b => b.id)), all = [...this.walkers.values()].filter(q => !q.animal && !q.cart && !q.away && !q.dead && !q.cast && !q.lying && !q.upstairs && !this.inside(q) && this.inWin(q.x, q.y, -6) && !busy.has(q.id) && !(thin && thinned(q, this)));      // (one left out by TOWN CROWDS never speaks unseen, iq-m5-406)
        return all.map(q => plays(q) || cries(q) ? {w: q, k: plays(q) ? .05 : .03, carry: true} : {w: q, k: this.talky(q, night)*(q.path && q.path.length ? .5 : 1)}); };
      const R = remark(this, dt, people, same), w = R && R.w, nigh = q => q.hero && q.company && q !== w && !q.away && same(q, w) && Math.hypot(q.x - w.x, q.y - w.y) < CHAT.apart;
      if (w){ const E = this.event; let text, answer = null;
        // the Company and rival heroes speak in their own voices (sim/voices.js); townsfolk by their trade
        const H = w.hero && g.heroes[w.name], who = H ? {name: w.name, cls: H.cls, traits: H.traits || []} : w.rival ? {name: w.name, cls: w.cls} : null;
        // the mood of the place (iq-m5-078, sim/mood.js): a burned town, a feast, the weather, a late tavern, the Cult
        const MO = {place: this.place, night, raided: !!raidedNow(g, this.place), feast: !!(E && (E.kind === 'fair' || E.kind === 'ball')) || !!feastAt((g.realm && g.realm.seed) || 0, this.place, Math.floor((g.clock || 0) / (DAY/24)))};
        if (w.hero && w.say && Math.random() < .55){ const la = this.life && this.life[w.name]; text = who && la ? actSay(who, la.act, w.say) : w.say; }
        else if (w.hero && w.company && Math.random() < .45 && (answer = heroExchange(g, w.name, 'town', Object.assign({mates: [...this.walkers.values()].filter(nigh).map(q => q.name), tavern: !!w.pub}, MO))) && answer.by === w.name) text = answer.text;      // an exchange in the place's mood: the friend answers a moment later
        else if (w.hero && w.company && Math.random() < .6 && (text = heroChat(g, w.name, 'town', {place: this.place, mates: [...this.walkers.values()].filter(nigh).map(q => q.name), night, wet}))){}      // the place, the visit, the quest, the weather, each other (sim/chitchat.js, iq-m5-064)
        else if (!R.to && !plays(w)) text = pick(cries(w));      // (a seller's cry over the market)
        else if (w.lighter != null && this.dusk) text = pick(SAY.lamp);
        else if (w.minstrel && w.anim.work === 'play') text = folkMood(g, 'minstrel', MO) || pick(SAY.minstrel);
        else if (w.busker) text = pick(w.busker === 'juggle' ? SAY.juggler : SAY.minstrel);
        else if (w.barmaid) text = pick(SAY.barmaid);
        else if (w.companion) text = pick(SAY.courtesan);
        else if (w.pub) text = folkMood(g, 'patron', MO) || pick(SAY.patron);
        else if (!w.hero && !w.rival && (text = folkMood(g, 'folk', MO))){}
        else { const lines = wet && Math.random() < .6 ? SAY.rain : w.hero ? SAY.hero : w.rival ? SAY.rival : E && E.kind && SAY[E.kind] && Math.random() < .5 ? SAY[E.kind] : night ? SAY.night : sayFor(w.role); text = w.hero ? freshPick(lines) : w.rival && (!R.to.company || Math.random() < EVERY.guild) ? ((Math.random() < .4 && (groupLine(g, 'guild', 'town', {place: this.place, ctx: ctxOf(g, {place: this.place})}, Math.random) || {}).text || '').replace(/^([a-z]+\|)+/, '') || guildLine(Math.random, ctxOf(g, {place: this.place})) || (R.to.company ? pick(lines) : '')) : pick(lines);      /* other guilds' everyday talk (sim/everyday.js, TK7) */
          // a hero of the Company close by who is known here by name (sim/epithets.js), or whose friend this is (sim/friends.js): greeted
          if (w.person && Math.random() < .55){ const kn = [...this.walkers.values()].find(q => q.hero && !q.away && g.heroes[q.name] && Math.abs(q.x - w.x) + Math.abs(q.y - w.y) < 4); const hh = kn && g.heroes[kn.name];
            if (hh){ const fr = friendAt(g.life, kn.name, this.place), ep = epithetHere(hh, this.place);
              if (fr && fr.id === w.person.id) text = pick([`${kn.name}! Come by later, will you?`, `There you are, ${kn.name}!`, `${kn.name}! I kept you a seat.`]);
              else if (ep) text = pick([`Good day, ${withEpithet(kn.name, ep.form)}!`, `Look, it's ${withEpithet(kn.name, ep.form)}!`, `Bless you, ${withEpithet(kn.name, ep.form)}.`, `Morning, ${withEpithet(kn.name, ep.form)}!`]); } } }
        if (!text || !isTrue(g, SAY_AT)(text) || answer && answer.reply && !isTrue(g, SAY_AT)(answer.reply.text)) return; if (who && !/^\*/.test(text)) text = speak(who, text, null, answer && answer.by === w.name ? answer.mood : null, {names: Object.keys(g.heroes)});
        this.bubbles.push({id: w.id, text: String(text).replace('{h}', E && E.host ? HOUSES[E.host].name : this.P.name), t: 0, carry: !R.to});
        // the answer (iq-m5-078), a moment later, from the friend who heard it (a bubble waits while its t is below nought)
        if (answer && answer.by === w.name && answer.reply){ const m = [...this.walkers.values()].find(q => nigh(q) && q.name === answer.reply.name && !this.bubbles.some(b => b.id === q.id)), H2 = m && g.heroes[m.name];
          if (H2) this.bubbles.push({id: m.id, text: speak({name: m.name, cls: H2.cls, traits: H2.traits || []}, answer.reply.text, null, answer.mood, {names: Object.keys(g.heroes)}), t: -(1.4 + String(text).length*.035)});
          for (const f of followOn(answer, text)){ const q3 = [...this.walkers.values()].find(q => nigh(q) && q.name === f.name && !this.bubbles.some(b => b.id === q.id)), H3 = q3 && g.heroes[q3.name];      // the rest of a full Company joining in (iq-m5-147)
            if (H3) this.bubbles.push({id: q3.id, text: speak({name: q3.name, cls: H3.cls, traits: H3.traits || []}, f.text, null, null, {names: Object.keys(g.heroes)}), t: -f.at}); } } } }
  }
  /* how likely somebody is to speak up (view/chatter.js TALKY): most over a drink or at table, now and then in the street,
     seldom at work or on watch, next to never out of doors at night; less in a town just raided */
  talky(w, night){ const k = w.pub ? TALKY.hearth : w.trade && w.trade.mate ? TALKY.free : w.hero ? TALKY.free : w.role && sayFor(w.role) === SAY.guard ? TALKY.guard : w.trade ? TALKY.work : TALKY.street; return k*(night && !w.pub ? TALKY.night : 1)*(this.g && raidedNow(this.g, this.place) ? TALKY.low : 1); }
  /* the talk of people near each other on the streets and at the tables (24 Dec; view/chatter.js, view/lifetalk.js): the
     Company, and townsfolk among themselves and with it, and other guilds' people (28 Dec). Out of it: children, whoever is playing, serving or in a town's
     happening, anyone walking or indoors out of sight */
  lifeChat(g, dt, night){ const T = this.chatter || (this.chatter = new Chatter()), thin = thinOn(g), raided = raidedNow(g, this.place);
    const can = w => w && !w.animal && !w.cart && !w.away && !w.cast && !w.leave && !w.upstairs, mine = w => can(w) && (w.hero ? !!g.heroes[w.name] : w.rival ? w.gid != null : !w.minstrel && !w.busker && !w.barmaid && !w.companion && !/child|urchin|boy|lark|beggar/.test(w.role || '')) && !(thin && thinned(w, this));
    this.bubbles = T.tick({g, dt, bubbles: this.bubbles, quiet: night || raided, fit: id => { const w = this.walkers.get(id); return can(w) ? w : null; },
      people: () => { const out = []; for (const w of this.walkers.values()) if (mine(w) && !(w.path && w.path.length) && this.inWin(w.x, w.y, -3) && !this.inside(w)){ const h = w.hero ? g.heroes[w.name] : null;
          out.push({w, k: this.talky(w, night), soft: !!raided || !!h && ((h.injuredUntil || 0) > (g.clock || 0) || (h.mood || 0) < -.45), p: {name: w.name || String(w.id), anon: !w.name, cls: h ? h.cls : w.cls || 'knight', id: w.id, h, role: w.role, folk: !h && !w.rival, guild: w.rival ? w.gid : null}}); } return out; },
      near: (a, b) => this.inside(a) === this.inside(b) && a.pub === b.pub,
      o: w => { let hero = false; for (const q of this.walkers.values()) if (q.hero && q !== w && Math.abs(q.x - w.x) + Math.abs(q.y - w.y) < 8){ hero = true; break; }
        return {where: 'town', place: this.place, placeName: this.P.name, nearHero: hero, feast: !!(this.event && (this.event.kind === 'fair' || this.event.kind === 'ball')) || !!feastAt((g.realm && g.realm.seed) || 0, this.place, Math.floor((g.clock || 0)/(DAY/24)))}; }}); }
  /* a cart's way: along the wide streets only, turning at corners (never cutting across), its stops kept in the middle */
  /* the cart's lane (the user's point 17: carts stay on the road): the wide streets' cells at least two in from their
     edge (kept off the kerb, the doorsteps and the lamps), or the wide streets themselves where they are too narrow */
  laneOf(){ if (this._lane) return this._lane; const d = this.L.d, W0 = d.W, H0 = d.H, ok = this.L.wide, D = new Uint8Array(W0*H0);
    for (let i = 0; i < W0*H0; i++) D[i] = ok[i] ? 255 : 0;
    for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++){ const i = y*W0 + x; if (!D[i]) continue; let m = 255; for (const [dx, dy] of [[-1, 0], [0, -1], [-1, -1], [1, -1]]){ const xx = x + dx, yy = y + dy; m = Math.min(m, xx < 0 || yy < 0 || xx >= W0 ? 0 : D[yy*W0 + xx]); } D[i] = Math.min(D[i], m + 1); }
    for (let y = H0 - 1; y >= 0; y--) for (let x = W0 - 1; x >= 0; x--){ const i = y*W0 + x; if (!D[i]) continue; let m = 255; for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]){ const xx = x + dx, yy = y + dy; m = Math.min(m, xx < 0 || yy >= H0 || xx >= W0 ? 0 : D[yy*W0 + xx]); } D[i] = Math.min(D[i], m + 1); }
    const L = new Uint8Array(W0*H0); let n = 0; for (let i = 0; i < W0*H0; i++) if (D[i] >= 3){ L[i] = 1; n++; }
    return (this._lane = n > 40 ? L : ok); }
  /* the nearest cell of the lane to a cell of the wide streets (a cart pulling out into the road, or in to its stop) */
  toLane(i){ const d = this.L.d, W0 = d.W, L = this.laneOf(), ok = this.L.wide; if (L[i]) return i; const seen = new Set([i]), q = [i];
    for (let k = 0; k < q.length && k < 400; k++){ const j = q[k], x = j % W0; for (const n of [j + 1, j - 1, j + W0, j - W0]){ if (n < 0 || n >= W0*d.H || seen.has(n) || !ok[n] || (n === j + 1 && x === W0 - 1) || (n === j - 1 && x === 0)) continue; if (L[n]) return n; seen.add(n); q.push(n); } } return i; }
  cartPath(sx, sy, tx, ty){ const d = this.L.d, W0 = d.W, wide = this.L.wide, s0 = Math.floor(sy)*W0 + Math.floor(sx), t0 = Math.floor(ty)*W0 + Math.floor(tx); if (!wide[s0] || !wide[t0]) return null;
    const lane = this.laneOf(); let s = this.toLane(s0), t = this.toLane(t0), ok = lane[s] && lane[t] ? lane : wide, came = null;
    for (let tries = 0; tries < 2; tries++){ came = new Int32Array(W0*d.H).fill(-1); const q = [s]; came[s] = s;
    for (let k = 0; k < q.length && came[t] < 0; k++){ const i = q[k], x = i % W0; for (const j of [i + 1, i - 1, i + W0, i - W0]){ if (j < 0 || j >= W0*d.H || came[j] >= 0 || !ok[j] || (j === i + 1 && x === W0 - 1) || (j === i - 1 && x === 0)) continue; came[j] = i; q.push(j); } }
      if (came[t] >= 0 || ok === wide) break; ok = wide; s = s0; t = t0; }      // (the lane broken somewhere between: the whole of the wide streets)
    if (came[t] < 0) return null; const out = []; for (let c = t; c !== s; c = came[c]) out.push(c); out.reverse(); if (s !== s0) out.unshift(s);
    // only the corners matter: a straight run is walked as one leg
    const pts = []; for (let k = 0; k < out.length; k++){ const a = k ? out[k - 1] : s, b = out[k], c2 = out[k + 1]; if (c2 == null || (b - a) !== (c2 - b)) pts.push([b % W0 + .5, Math.floor(b / W0) + .5]); }
    return pts; }
  /* a lamplighter reaching a lamp lights it */
  /* a place to do what a building is for: a free cell beside a piece of its furniture of the right kind, facing it, and
     what they do there (TASKS: act, words for the follow card). Worked out once per building, cached */
  /* the goods on show (iq-m5-143, the user's point 8): each open shop's stands carry the pieces sim/display.js notable
     picks from its shelf this week (an hour's cache: the shelf is built from the realm's stream, never changed by being
     read), a smithy's its own work; on a market day the shop sets a stand out in front of its door too. View only */
  showGoods(g, near){ const out = {objs: [], draws: []}; if (!g || !g.realm) return out; const hr = Math.floor((g.clock || 0)/75);
    if (!this._showC || this._showC.hr !== hr){ this._showC = {hr, by: new Map(), market: happenNow(g, this.place).some(q => q.ev === 'market' && q.at === 'town')}; }
    const C = this._showC, list = b => { if (b.svc === 'smithy') return null; let L = C.by.get(b.svc); if (!L){ try { L = notable(g, this.place, b.svc); } catch (e) { L = []; } C.by.set(b.svc, L); } return L; };
    const icon = (b, i) => { const L = list(b); if (!L) return {ic: SMITH_WORK[(b.x*7 + b.y*3 + i) % SMITH_WORK.length], rar: 'com'}; if (!L.length) return null; const it = L[i % L.length]; return {ic: itemIcon(it), rar: it.rar}; };
    const piece = (x, y, lift, I) => ({x: x + .5, y: y + .5, dk: 1.1, draw: (g2, sx, sy, now, H) => { const m = META[I.ic]; if (!m) return; const w = m[2], h = m[3], X = Math.round(sx - w/2), Y = Math.round(sy - lift - h);
      if (I.rar === 'epi' || I.rar === 'exa' || I.rar === 'leg' || I.rar === 'anc'){ const c = I.rar === 'epi' ? '208,138,240' : I.rar === 'exa' ? '240,112,143' : I.rar === 'leg' ? '243,154,72' : '255,207,90'; H.glow(g2, X + w/2, Y + h/2, 9 + Math.sin(now*2 + x)*1.5, c, .45); }
      H.blit(g2, I.ic, X, Y); }});
    for (const b of near){ if (!b.shows || !b.shows.length) continue;
      if (b.openK > .2) b.shows.forEach((sh, i) => { const I = icon(b, i); if (I) out.draws.push(piece(sh.x, sh.y, sh.k === 'plinth' ? 19 : sh.k === 'showcase' ? 14 : 15, I)); });
      if (C.market && b.svc !== 'smithy' && (b.doors || []).length){ const [dx, dy, sx, sy] = b.doors[0], fx = dx + sx*2 + (sy ? 1 : 0), fy = dy + sy*2 + (sx ? 1 : 0), d = this.L.d, i0 = fy*d.W + fx;      // a stand out by the door, to one side of the way in
        if (fx >= 0 && fy >= 0 && fx < d.W && fy < d.H && d.tiles[i0] === T.FLOOR && !d.block[i0] && d.sky[i0]){ out.objs.push({x: fx, y: fy, B: art('showstand', 0), a: 1, birds: 0}); const I = icon(b, 0); if (I) out.draws.push(piece(fx, fy, 15, I)); } } }
    return out; }
  /* a hero sent to buy (iq-m5-143): to the shop's stands of goods on show, else its counter */
  errand(n, svc, what){ const w = this.walkers.get('h_' + n), Bs = this.bySvc[svc] || []; if (!w || !Bs.length) return false; const b = nearestB(Bs, w);
    w.errand = {b, what: what || 'a piece', until: this.ms() + 45000}; w.path = null; w.goal = null; w.task = null; w.next = null; w.wait = 0; w.sitFor = 0; return true; }
  showSpot(b){ const d = this.L.d, free = (x, y) => { const i = Math.floor(y)*d.W + Math.floor(x); return x >= b.ix && x < b.ix + b.iw && y >= b.iy && y < b.iy + b.ih && d.tiles[i] === T.FLOOR && !d.block[i]; };
    for (const s of b.shows || []) for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1]]) if (free(s.x + dx, s.y + dy)) return [s.x + dx + .5, s.y + dy + .5]; return null; }
  taskSpot(b, w){
    if (!b._tasks){ const d = this.L.d, T0 = TASKS[b.svc] || TASKS._, inB = (x, y) => x >= b.ix && x < b.ix + b.iw && y >= b.iy && y < b.iy + b.ih, out = [];
      const free = (x, y) => { const i = Math.floor(y)*d.W + Math.floor(x); return inB(Math.floor(x), Math.floor(y)) && d.tiles[i] === T.FLOOR && !d.block[i]; };
      const things = [...(d.props || []).map(p => ({type: p.type, x: Math.floor(p.x), y: Math.floor(p.y), w: 1, h: 1})), ...(d.objs || []).map(o => ({type: o.type, x: o.x, y: o.y, w: o.w || 1, h: o.h || 1}))].filter(q => inB(q.x, q.y));
      const spots = list => { const out = []; for (const q of things){ const k = list.find(t => t[0].includes(q.type)); if (!k) continue;
        // beside it; an archer a few paces back from the butts
        for (const [dx, dy] of k[1] === 'shoot' ? [[-3, 0], [0, -3], [-3, -1], [-2, -2], [-4, 0], [0, -4]] : [[0, q.h], [q.w, 0], [-1, 0], [0, -1]]){ const x = q.x + dx, y = q.y + dy; if (free(x, y)){ const at = [x + .5, y + .5], face = k[1] === 'shoot' ? {x: q.x + q.w/2, y: q.y + q.h/2} : nearCell(q, at); out.push({at, face, act: k[1], doing: k[2].replace('{b}', b.name || 'the building'), type: q.type, lean: k[1] === 'shoot' ? null : leanOf(at, face)}); break; } } }
        return out; };
      b._tasks = spots(T0); if (!b._tasks.length && T0 !== TASKS._) b._tasks = spots(TASKS._); }      // what the building is for first; any furniture only when it has none of that
    const S = b._tasks; if (!S.length) return null;
    const taken = new Set([...this.walkers.values()].filter(q => q !== w && (q.task || q.next)).map(q => (q.task || q.next).at.join())), open = S.filter(q => !taken.has(q.at.join()));
    const q = (open.length ? open : S)[Math.floor(Math.random()*(open.length || S.length))]; return Object.assign({}, q);
  }
  /* at their task: facing the thing, the work's motion (a hammer's swing, a blade at the dummy, a bow at the butts, pages
     turned at a desk), now and then a word about it */
  doTask(w, dt){ const J = w.task; if (J.face) w.facing = (J.face.x - w.x - (J.face.y - w.y)) > 0 ? 1 : -1; w.anim.atk = Math.max(0, (w.anim.atk || 0) - dt);
    if (J.act === 'strike' || J.act === 'shoot' || J.act === 'hammer' && w.hero){ w.anim.work = null; if ((J.cd = (J.cd || 0) - dt) <= 0){ J.cd = (J.act === 'hammer' ? .6 : J.act === 'shoot' ? 1.8 : .9) + Math.random()*.6; w.anim.atk = .3; } }
    else w.anim.work = J.act === 'stand' ? null : J.act === 'hammer' ? 'pry' : J.act; }      // (the work's own pose for as long as it lasts: iq-m5-083, no more blinking out of it)
  arrive(w){ if (w.seatGo){ land(w, this.seats); if (w.pf) w.pf.state = 'do'; return; }
    if (w.pf){ beginPerf(this, w); return; }      // there: doing it (view/perform.js)
    if (w.attend && attendArrive(this, w)) return;      // a keeper come to serve a hero
    if (w.trade && tradeArrive(this, w)) return;      // a townsperson at their trade
    if (w.fnext || w.foot){ this.foot.arrive(w); return; }      // at the Foot (view/footlife.js)
    if (w.porter){ w.anim.work = 'rummage'; w.wait = 1.5 + Math.random()*2.5; return; }      // a porter setting down or taking up a load
    if (w.danceNext){ w.danceNext = false; w.dance = 1; w.wait = 10 + Math.random()*14; if (w.hero) w.doing = 'dancing in the common room'; return; }
    if (w.pubAct === 'dance'){ w.dance = 1; return; } if (w.pubAct === 'up' && w.pub){ this.goUp(w, w.pub); return; }
    if (w.hero && w.bedAt && !w.upstairs){ const f = w.bedAt.pub.stair.foot; if (Math.hypot(w.x - f[0], w.y - f[1]) < 2.2){ this.goUp(w, w.bedAt); w.bedAt = null; return; } }      // up the stair on reaching its foot (iq-m5-076)
    if ((w.moot || w.airs != null || w.fence != null || w.front || w.dead) && w.next){ w.task = w.next; w.next = null; w.wait = (w.task.act === 'strike' ? 6 : 10) + Math.random()*10; return; }
    if (w.hero && w.next){ w.task = w.next; w.next = null; w.doing = w.task.doing; w.wait = 12 + Math.random()*14; noteUse(w.task.type, 'hero'); return; }
    if (w.sleepBed && !w.downed && Math.hypot(w.x - w.sleepBed.cx, w.y - w.sleepBed.cy) < 1.8){ w.x = w.px = w.sleepBed.cx; w.y = w.py = w.sleepBed.cy; w.downed = true; w.bed = w.sleepBed; w.path = null; w.anim.work = null; w.wait = 40 + Math.random()*30; noteUse(w.sleepType, 'the poor'); return; }      // lain down for the night (iq-m5-155)
    if (w.worker){ w.anim.work = 'pry'; w.wait = 4 + Math.random()*6; return; } if (w.lighter == null || !this.dusk) return; for (const p of this.lamps) if (p.lit !== this.day && Math.abs(p.x - w.x) < 1.6 && Math.abs(p.y - w.y) < 1.6){ w.anim.work = 'lift'; w.useLean = leanOf([w.x, w.y], {x: p.x + .5, y: p.y + .5}); w.wait = Math.max(w.wait || 0, 1.6); noteUse(p.type || 'lamp', 'lamplighter'); p.lit = this.day; p.claim = null; } }
  /* which closed buildings are open now (by index): the followed hero's (inside, or within a step of its door) and every
     building a Company hero is inside */
  openFor(){
    const d = this.L.d, out = new Set(), cell = (x, y) => x < 0 || y < 0 || x >= d.W || y >= d.H ? -1 : this.owner[y*d.W + x];
    const f = this.followId && this.walkers.get(this.followId);
    if (f && (!f.away || f.upstairs)){ const cx = Math.floor(f.x), cy = Math.floor(f.y); for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++){ const i = cell(x, y); if (i >= 0) out.add(i); } }
    for (const w of this.walkers.values()) if (w.hero && w.company && !w.away){ const i = cell(Math.floor(w.x), Math.floor(w.y)); if (i >= 0) out.add(i); }
    return out; }
  /* the building the player is peeking into (by index in this.closed), or -1: the one under the middle of the screen,
     from its plot up the height of its walls and roof, or within PEEK.reach cells of it; a building heroes can visit only */
  peekAt(){ if (!PEEK.on || !this.cam || !this.closed.length) return -1; const cx = this.cam[0], cy = this.cam[1], R = PEEK.reach;
    const dist = b => { const T0 = Math.max(1, ((b.spec && b.spec.hz) || 40)/16); let best = 1e9;      // (the screen's middle lowered down the building's height: along x and y together)
      for (let t = 0; t <= T0 + 1e-6; t += .5){ const x = cx + t, y = cy + t, dx = Math.max(b.x - x, 0, x - (b.x + b.w)), dy = Math.max(b.y - y, 0, y - (b.y + b.h)), dd = Math.max(dx, dy) + t*.02; if (dd < best) best = dd; }
      return best; };
    let bi = -1, bd = 1e9; for (let i = 0; i < this.closed.length; i++){ const b = this.closed[i]; if (!peekable(b) || Math.abs(b.x + b.w/2 - cx) > PEEK.scan || Math.abs(b.y + b.h/2 - cy) > PEEK.scan) continue; const dd = dist(b); if (dd <= R && dd < bd){ bd = dd; bi = i; } }
    const k = this.peek; if (k >= 0 && k !== bi && peekable(this.closed[k])){ const dk = dist(this.closed[k]); if (dk <= R + PEEK.keep && dk <= bd + PEEK.keep) return k; }
    return bi; }
  /* the building a walker is in or at the door of: {name, inside} or null */
  buildingOf(w){ const d = this.L.d, cx = Math.floor(w.x), cy = Math.floor(w.y), cell = (x, y) => x < 0 || y < 0 || x >= d.W || y >= d.H ? -1 : this.owner[y*d.W + x];
    const own = cell(cx, cy); if (own >= 0){ const b = this.closed[own]; return b.svc === 'home' ? {name: 'a house', the: 'a house', inside: true} : {name: b.name || 'a building', the: nameOf(b, this), inside: true}; }
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++){ const i = cell(x, y); if (i >= 0 && this.closed[i].svc !== 'home') return {name: this.closed[i].name || 'a building', the: nameOf(this.closed[i], this), inside: false}; }
    return null; }
  /* is w inside a building that is shut (and so not seen)? */
  inside(w){ const d = this.L.d, x = Math.floor(w.x), y = Math.floor(w.y); if (x < 0 || y < 0 || x >= d.W || y >= d.H) return false; const i = this.owner[y*d.W + x]; return i >= 0 && this.closed[i].hidden; }
  /* only the part of the city near the camera is drawn (and lit): a window, moved when the camera moves a cell */
  setWin(){ const L = this.L, d = L.d; if (!this.cam) this.cam = L.square.slice();
    const cu = Math.round(this.cam[0] - this.cam[1]), cv = Math.round(this.cam[0] + this.cam[1]), Z = Object.assign({}, this.winSize());
    // the screen as drawn eases after the camera (view/world.js), so in a fast pan it trails behind: the window reaches
    // back to it too, so nothing on the trailing side is dropped while still on the screen (iq-m5-083, the user: "the
    // edge from where I'm panning from seems to disappear a touch too fast and I can see black")
    const VC = this.viewCam; if (VC){ const du = Math.ceil(Math.abs(VC[0] - cu)), dv = VC[1] - cv; Z.wu += du; if (dv < 0) Z.vt += Math.ceil(-dv); else Z.vb += Math.ceil(dv); }
    if (!this.win || this.win.u !== cu || this.win.v !== cv || this.win.wu !== Z.wu || this.win.vb !== Z.vb || this.win.vt !== Z.vt){ this.win = {u: cu, v: cv, wu: Z.wu, vt: Z.vt, vb: Z.vb}; const E = L.explored; E.fill(0); E._v = (E._v || 0) + 1;      /* (its version: the view keeps its cells on the screen while it stands, view/world.js CELLKEEP) */
      // row by row, only the run of each row inside the window (a great city has a hundred thousand cells)
      for (let y = 0; y < d.H; y++){ const xa = Math.max(0, Math.ceil(Math.max(y + cu - Z.wu, cv - Z.vt - y))), xb = Math.min(d.W - 1, Math.floor(Math.min(y + cu + Z.wu, cv + Z.vb - y))); if (xb >= xa) E.fill(1, y*d.W + xa, y*d.W + xb + 1); } } }
  /* the first time a city opens, its nearby buildings and things are painted a few milliseconds a frame (behind a dark
     cover, main.js) rather than all in one long frame; true once everything near the camera is ready */
  warmStep(ms, g){ if (this.ready) return true; const t0 = performance.now(); this.setWin();
    if (!this.warmList){ const L = this.L, todo = [], seen = new Set(), once = (o, look, fn) => { const k = o.type + ':' + (o.v | 0) + ':' + look; if (!seen.has(k)){ seen.add(k); todo.push(fn); } };
      // in the looks view() will draw them in (lookOf, thingLook: the season's, a burned town's, the guild's colours)
      const season = seasonOf(), burnt = g ? this.scorched(g) : null, nowH = g ? Math.floor((g.clock || 0)/75) : 0;
      if (CITY.closed) for (const b of this.closed) if (this.inWinRect(b.x, b.y, b.w, b.h, 4)){ const {key, spec} = this.lookOf(b, g, burnt, season, nowH); todo.push(spreads(spec) ? function*(){ while (!paintStep(key, spec, performance.now() + 3)) yield; shadeOf(painted(key, spec)); } : () => shadeOf(painted(key, spec))); }      /* (a building in ranges a slice at a time, R10b) */      // (its shadow too, so the first frame only stamps it)
      for (const o of (L.objs || []).concat(L.r3 || [])) if (this.inWinRect(o.x, o.y, o.w, o.h, 4)){ const look = this.thingLook(o, season); once(o, look, () => artSteps(o.type, o.v, null, look)); }      // (a big thing painted a slice at a time)
      for (const o of L.d.low || []) if (this.inWin(o.x, o.y, 4)) once(o, 'low', () => artSteps(o.type, o.v, null, L.d.cinder ? 'cinder' : null));
      if (L.d.waterside) todo.push(() => { bankLine(L.d); });      // the lap's line along the soft banks, worked out before the first frame (iq-m5-209, view/waterlap.js)
      if (this.fleet === undefined && FLEET.on && L.d.tiles.includes(T.WATER)) todo.push(() => { const f = this.fleet = new Fleet(this, true); f.slow = true; return (function*(){ yield* f.work; f.slow = false; })(); });      // (where her boats lie, view/fleet.js)
      this.warmList = todo; this.warmI = 0; }
    while (this.warmI < this.warmList.length && performance.now() - t0 < ms){ const t = this.warmList[this.warmI];
      if (typeof t === 'function'){ const q = t(); if (q && typeof q.next === 'function') this.warmList[this.warmI] = q; else this.warmI++; }
      else if (t.next().done) this.warmI++; }
    // then the ground round the camera (view/ground.js), so the city opens on it
    if (this.warmI >= this.warmList.length){ setGroundSnow(this.L.d, snowNow(this.L.d, null, true)); }      // (its snow as it will be drawn, view/snowlie.js)
    if (this.warmI >= this.warmList.length && warmGround(this.L.d, this.cam[0], this.cam[1], t0 + ms)){ this.ready = true; this.warmList = null; } return !!this.ready; }
  /* the look a building is painted in now (its key in the painting's cache, view/buildart.js painted): burned or new, the
     season's, the guild's colours on its chapter house; one place for view() and warmStep(), so what is warmed is what
     is drawn (iq-m5-135: warmed under the plain key, a town opened in a season painted every building again) */
  lookOf(b, g, burnt, season, nowH){ season = seasonTag(season); const cond = burnt && burnt.bld.has(b) ? (burnt.renewed ? 'new' : 'burned') : b.renewAt != null && nowH - b.renewAt < NEW_FOR*24 ? 'new' : null,      // (a temple under its new roof, the Treasury's works: fresh for a fortnight)
      ch = (b.chapter || b.greatWork) && g ? {bannerC: guildCols(g), arms: heraldryOf(g), ...(b.greatWork ? {banner: 1} : {})} : null,      // the guild's chapter house flies the guild's colours and banner (iq-m5-066e); and its great works in a town (iq-m5-341)
      key = b.key + (cond ? ':' + cond : '') + (season ? ':' + season : '') + (ch ? ':g' + ch.bannerC.join('') + heraldryKey(g) : '');
    return {key, cond, spec: !cond && !season && !ch ? b.spec : Object.assign({}, b.spec, cond ? {cond} : {}, season ? {season} : {}, ch || {})}; }
  /* the look a thing in 3D is drawn in now (view()'s rule): the season's outdoors, the Cinder Reach's stone, a lamp out */
  thingLook(o, season){ const sea = !o.in ? o.season || season : null; let look = sea || (this.L.d.cinder && !o.in ? 'cinder' : null);
    const lq = o.lq || (o.from && o.from.light ? o.from : null); if (lq && lq.off) look = (look ? look + ' ' : '') + 'unlit'; return look; }
  view(g){
    { const was = SHOWN && SHOWN.deref(); if (was !== this){ if (was) for (const b of was.closed) b._B = null; SHOWN = new WeakRef(this); } }      // (a town no longer drawn lets go of its buildings' paintings: kept, each town kept held those it had near the screen when left, beyond the paintings' budget; the cache keeps them while it can, iq-m5-406)
    const L = this.L, d = L.d; this.setWin();
    // the buildings near the camera, painted (nearest first) within a few milliseconds a frame, all at once when the city opens
    const t0 = performance.now(), budget = this.warm || this.ready ? 9 : 2500, near = [], ahead = []; this.skipped = false;      // (a city warmed behind its cover paints what is left a few ms a frame; skipped: something still waits)
    const NG = NEAR_GRID.on && this.win, closedNear = NG ? nearIn(this._ngB && this._ngB.list === this.closed ? this._ngB : (this._ngB = nearGrid(this.closed)), this.win, 16).map(i => this.closed[i]) : this.closed;      // (NEAR GRID: only those the window may reach)
    for (const b of closedNear){ if (this.inWinRect(b.x, b.y, b.w, b.h, 2)) near.push(b); else if (this.inWinRect(b.x, b.y, b.w, b.h, 16)) ahead.push(b); }
    const nearS = new Set(near);
    const dc = b => Math.abs(b.x + b.w/2 - this.cam[0]) + Math.abs(b.y + b.h/2 - this.cam[1]); near.sort((a, b) => dc(a) - dc(b));
    const buildings = [], burnt = this.scorched(g), burning = [];
    if (!CITY.closed) near.length = ahead.length = 0;
    const season = seasonOf();
    const nowH = Math.floor((g.clock || 0)/75);
    const now = performance.now();
    for (const b of near){ const {key, cond, spec} = this.lookOf(b, g, burnt, season, nowH); let B = null, S = null, sk = 1;
      if (!isPainted(key) && spreads(spec)){ const on = this.inWinRect(b.x, b.y, b.w, b.h, -3);      /* (R10b: a building in ranges painted a slice at a time within the frame's budget, the old box art standing in meanwhile) */
        if (!on && performance.now() - t0 > budget){ this.skipped = true; continue; }
        if (!paintStep(key, spec, t0 + (on && STAND_RUSH.on ? STAND_RUSH.ms : Math.min(budget, 9)))){ this.skipped = true; if (!on && !isPainted(key + ':stand') && performance.now() - t0 > budget) continue; B = standIn(key, spec); b._stood = true; b._ezT = null; b.painted = true; b._B = B; b._key = key + ':stand'; } }
      if (!B){ if (!isPainted(key) && performance.now() - t0 > budget && !this.inWinRect(b.x, b.y, b.w, b.h, -3)){ this.skipped = true; continue; }      // (one on the screen itself is painted now whatever it costs: never a black hole where a house will be, iq-m5-083)
        B = painted(key, spec); b.painted = true; b._B = B; b._key = key;
        if (b._stood){ if (b._ezT == null) b._ezT = now; sk = Math.min(1, (now - b._ezT)/(RANGE_SPREAD.ease*1000)); if (sk < 1 && isPainted(key + ':stand')) S = standIn(key, spec); else b._stood = false; } }      /* (eased in over its stand-in) */
      if (S) buildings.push({x: b.x, y: b.y, B: S, a: 1 - b.openK, fa: (b.fadeK ? 1 - (1 - PEEK_FADE.alpha)*b.fadeK : 1)*Math.min(1, 2 - 2*sk), dark: !!b.shut, birds: 0});
      if (cond === 'burned' && b.openK <= 0) burning.push({x: b.x + b.w/2, y: b.y + b.h/2, k: 'roof', lift: B.hz + (B.rise || 0)*.6, ph: (b.x*7 + b.y*13) % 97/97, dk: b.x + b.y + b.w + b.h + .5}); buildings.push({x: b.x, y: b.y, B, a: 1 - b.openK, fa: (b.fadeK ? 1 - (1 - PEEK_FADE.alpha)*b.fadeK : 1)*(S ? Math.max(.02, sk) : 1), dark: !!b.shut, birds: b.svc === 'home' || b.spec.kind === 'tent' ? (hsh(b.key) % 7 === 0 ? 2 : hsh(b.key) % 5 === 0 ? 1 : 0) : hsh(b.key) % 3 === 0 ? 2 : 0}); }
    // those just off the screen painted ahead, the way the camera is going first (a fast pan meets them painted)
    { const lc = this._lastCam || this.cam, vx = this.cam[0] - lc[0], vy = this.cam[1] - lc[1]; this._lastCam = this.cam.slice(); const V = this._camV || (this._camV = [0, 0]); V[0] += (vx - V[0])*.3; V[1] += (vy - V[1])*.3;
      const fx = this.cam[0] + V[0]*40, fy = this.cam[1] + V[1]*40, fast = Math.abs(V[0]) + Math.abs(V[1]) > .05; if (fast) ahead.sort((a, b) => Math.abs(a.x + a.w/2 - fx) + Math.abs(a.y + a.h/2 - fy) - Math.abs(b.x + b.w/2 - fx) - Math.abs(b.y + b.h/2 - fy));
      if (this.warm) for (const b of ahead){ if (performance.now() - t0 > (fast ? 6 : 4)) break; const {key, spec} = this.lookOf(b, g, burnt, season, nowH); if (!isPainted(key)) paintStep(key, spec, t0 + (fast ? 6 : 4)); } }      // (in the look it will be drawn in: under the plain key, in a season, every one was painted twice, iq-m5-135)
    // the carts' other ways and strides, painted ahead a few at a time so a cart turning a corner never waits on its picture
    // (iq-m5-404: a slice at a time, to 3ms into the frame, so no frame waits on a whole picture)
    if (this.warm) while (performance.now() - t0 < 3){ if (!this._cartGen){ for (const w of this.walkers.values()){ if (!w.cart || w.cartDone) continue; let k = 0; while (k < 8 && cartReady(w.cartV, k >> 1, k & 1)) k++;
        if (k === 8){ w.cartDone = true; continue; } this._cartGen = cartSteps(w.cartV, k >> 1, k & 1); break; }
        if (!this._cartGen) break; }
      if (this._cartGen.next().done) this._cartGen = null; }
    this.warm = true;
    // a building shown shut hides its inside (its walls, furniture and lights are not drawn); it opens as it fades
    /* (NEAR GRID: a building is shown shut or painted only while it is near, so those near now or last frame are all
       that can change; the rest are left as they are, open and unpainted) */
    const wasNear = this._nearS, shutOf = NG && wasNear ? [...nearS].concat([...wasNear].filter(b => !nearS.has(b))) : this.closed; this._nearS = nearS;
    for (const b of shutOf){ const shut = !!b.painted && isPainted(b._key || b.key) && b.openK <= 0 && nearS.has(b);      // (the key it was painted under: a season's or a burned look's own, iq-m5-127; under the plain key a faded building in front showed its inside)
      if (shut !== b.hidden){ b.hidden = shut; for (let y = b.y; y < b.y + b.h; y++) d.hide.fill(shut ? 1 : 0, y*d.W + b.x, y*d.W + b.x + b.w); }
      if (!nearS.has(b)){ b.painted = false; b._B = null; } }      // (off the screen its painting is the cache's to keep or let go: held here, every building once seen stayed in memory, iq-m5-325)
    // the things drawn in 3D: fountains, carts, crosses, hedges, graves, furniture (shown only while its building is open)
    const all3 = this.all3 || (this.all3 = (L.objs || []).concat(L.r3 || [])); const floats = floating(d);      // (kept: a great city has thousands)
    const all3Near = NG ? nearIn(this._ng3 && this._ng3.list === all3 ? this._ng3 : (this._ng3 = nearGrid(all3)), this.win, 2).map(i => all3[i]) : all3;      // (NEAR GRID)
    const LB = this.lift;
    for (const o of all3Near){ if (o.low || o.gone || o.in && o.in.hidden || LB && LB.hides(o)) continue; if (!this.inWinRect(o.x, o.y, o.w, o.h, 2)) continue;
      const cond = burnt && !burnt.renewed && burnt.objs.has(o) ? 'burned' : floats.has(o) || o.afloat ? 'afloat' : null, sea = !o.in ? o.season || season : null;
      const look = this.thingLook(o, season);      // (the season's; the Cinder Reach's things in its dark stone, iq-m5-085; a lamp put out by day, an oven cold at night: view/propart.js unlit, iq-m5-086)
      if (!artReady(o.type, o.v, cond, look) && performance.now() - t0 > budget + 3){ this.skipped = true; continue; }
      if (cond === 'burned') burning.push({x: o.x + o.w/2, y: o.y + o.h/2, k: 'stall', ph: (o.x*7 + o.y*13) % 97/97});
      if (o.moot != null){ const Q = this.mootAt(g, o.moot); if (!Q) continue; const v = o.v + Q.look; if (!artReady(o.type, v, null, look) && performance.now() - t0 > budget + 3){ this.skipped = true; continue; } buildings.push({x: o.x, y: o.y, B: liveryCloth(art(o.type, v, null, look), Q.cols), a: 1, birds: 0, baked: false, bob: null}); continue; }      /* (The Guildmoot's pitches: whose tent stands there now, in their colours) */
      const CQ = o.climber != null && g ? footClimbers(g)[o.climber] : null, B0 = art(CQ && o.type === 'pavilion' ? CQ.tent : o.type, !CQ && o.v0 != null ? o.v0 : o.v, cond, look), B = o.guild && g && !cond ? guildPole(B0, heraldryOf(g), guildCols(g)) : CQ ? (o.type === 'pavilion' || o.type === 'tent' ? liveryCloth(B0, CQ.cols) : guildPole(B0, {div: 'plain', em: CQ.em}, CQ.cols)) : B0;      // (a great work's pole flies the guild's banner, iq-m5-341; the Foot's plots a climbing guild's, R10 U6)
      buildings.push({x: o.x, y: o.y, B, a: 1, birds: cond ? 0 : o.birds || 0, baked: !o.in && !o.from && !cond && !sea && !o.guild && o.climber == null, bob: floats.has(o) ? o : null}); }      // (bob: a boat afloat rides the water, view/waterlap.js boatBob, iq-m5-209)
    // the goods on show (iq-m5-143): on the stands of an open shop, and out in front of its door on a market day
    const showDraws = this.showGoods(g, near);
    // a happening's own things: stalls, the gallows, a circus tent (3D), flames, buckets, lanterns, flood water
    /* Whalesend's shore by day (the coordinator, 29 Nov): gulls on its roofs and racks and wheeling over the flensing deck;
       in the whaling season (Highsun to Leaffall) a whale drawn up the slipway beside the deck, the try-works smoking (its
       own chimneys); out of season the slipway bare. View only */
    const COAST = this.L.d.coast;
    if (COAST && g){ const m = (((SEASON.month ?? 4) | 0) % 12 + 12) % 12, whaling = m >= 3 && m <= 6, night = this.L.d && ((g.clock || 0) % 1800)/75 >= 21;
      for (const o of COAST.deck){ if (!this.inWin(o.x, o.y, 6)) continue;
        if (whaling && COAST.whale && artReady('whalecarcass', 0)) buildings.push({x: COAST.whale[0], y: COAST.whale[1], B: art('whalecarcass', 0), a: 1, birds: 3});
        else if (whaling && COAST.whale) art('whalecarcass', 0);
        if (!night && whaling) for (let i = 0; i < 5; i++){ const ph = i*1.7 + o.x*.3; showDraws.draws.push({x: o.x + 1, y: o.y + 1, dk: 50, draw: (gg, x, y, now) => gull(gg, x + Math.cos(now*.4 + ph)*(30 + i*9), y - 46 - i*7 + Math.sin(now*.4 + ph)*14, now + ph, true)}); } }
      if (!night) for (const o of COAST.perch){ if (!this.inWin(o.x, o.y, 2)) continue; showDraws.draws.push({x: o.x + .5, y: o.y + .5, dk: 4, draw: (gg, x, y, now) => gull(gg, x + o.dx, y - o.z, now + o.ph, false)}); } }
    const SV = this.stage.view(); if (showDraws.objs.length) for (const o of showDraws.objs) buildings.push(o); if (showDraws.draws.length) SV.stage = SV.stage.concat(showDraws.draws); if (g){ const LS = townStage(this, g).concat(seasonTown(this, g)); if (LS.length) SV.stage = SV.stage.concat(LS); } { const BK = this.buskStage(); if (BK.length) SV.stage = SV.stage.concat(BK); } for (const o of SV.objs){ if (!this.inWinRect(o.x, o.y, o.w, o.h, 2)) continue; buildings.push({x: o.x, y: o.y, B: art(o.type, o.v), a: 1, birds: 0}); }
    let liftG = null; if (this.foot) SV.stage = SV.stage.concat(this.foot.view(buildings));
    const thin = thinOn(g); THIN.n = 0;      // (TOWN CROWDS: FEWER, iq-m5-406)
    const heroes = []; for (const w of this.walkers.values()) if (!w.away && this.inWin(w.x, w.y, w.cart ? 3 : 1) && !this.inside(w)){ if (thin && thinned(w, this)){ THIN.n++; continue; } heroes.push(w); }
    if (this.fleet){ const fg = [], fs = []; this.fleet.view(fg, fs, heroes); if (fs.length) SV.stage = SV.stage.concat(fs); if (fg.length) SV.ground = fg.concat(SV.ground || []); }
    if (g){ const hr = ((g.clock || 0) % 1800)/75;      /* the floating market's sellers, each sat in the stern of their own boat from seven to seven (the Hundred Meres) */
      const FM = this.floatSellers || (this.floatSellers = (this.L.objs || []).filter(o => o.type === 'px_floatstall').map((o, i) => { const r = rotOfC(o.type, o.v), [lx, ly] = [3, 1.1], [dx, dy] = r === 0 ? [lx, ly] : r === 1 ? [ly, 4 - lx] : r === 2 ? [4 - lx, 2 - ly] : [2 - ly, lx]; return Object.assign(this.walker('fm' + i, '', [['tf_woman_a', 'tf_man_c', 'tf_woman_c', 'tf_farmer', 'tf_elder', 'tf_woman_b'][i % 6]], o.x + dx, o.y + dy, {extra: true, person: true}), {wait: 1e9, lift: 3, dk: 1.2, facing: i & 1 ? 1 : -1}); }));
      if (hr >= 7 && hr < 19) for (const w of FM) if (this.inWin(w.x, w.y, 2)){ w.px = w.x; w.py = w.y; w.path = null; w.anim.work = 'sit'; heroes.push(w); } }
    if (LB){ LB.view(buildings, liftG = [], heroes); if (liftG.length) SV.ground = liftG.concat(SV.ground || []); }      /* the lifting bridge and its barge (view/liftbridge.js) */
    outTags(this, heroes, w => w.rival && !w.cast ? {guild: w.rival, cols: w.banner} : null);      // other guilds' people (view/outtags.js); those in a happening keep its own tags
    heroes.push(...squiresFor(this, heroes, g));      // each hero's squire a step behind (round 6; view only)
    const tags = []; const placed = [];
    const byId = this.byId || (this.byId = (() => { const m = new Map(); for (const q of this.closed) if (!m.has(q.id)) m.set(q.id, q); return m; })());
    for (const rm of d.rooms){ const b = byId.get(rm.id), x = rm.x + rm.w/2, y = b ? rm.y + rm.h/2 : rm.y; if (!this.inWin(x, y, -4)) continue;
      const lift = b && b.painted ? Math.round(b.spec.hz*.9 + 14) : 0, sx = (x - y)*16, sy = (x + y)*8 - lift;
      if (placed.some(([px, py]) => Math.abs(px - sx) < 96 && Math.abs(py - sy) < 22)) continue;        // labels that would sit on each other: the first wins
      placed.push([sx, sy]); tags.push({id: rm.id, name: rm.name, tier: -1, x, y, lift, service: rm.service}); }
    return {d, explored: L.explored, visible: L.visible, heroes, foes: [], zones: [], shots: [], drops: [], busy: null, bubbles: this.bubbles, sayTrue: L => !g || !L.src || keepTrue([L.src], g, SAY_AT).length > 0, gateOpen: true, home: true, still: TOWN_STILL.on, cam: this.cam, tags, town: true, follow: this.followId, place: this.place, raided: raidedNow(g, this.place), burnAge: this.burnAge, burning, buildings, stage: SV.stage, stageGround: this.lapGround(SV.ground), stageLights: SV.lights};
  }
  /* the ground layer's own: a happening's (flood water, soot) and the water lapping at the built edges with the boats'
     lines (iq-m5-195, view/waterlap.js) */
  lapGround(G){ if (this._lap === undefined){ this._lap = lapLayer(this.L.d); this._lapA = this._lap ? [this._lap] : null; }
    return !this._lap ? G : G && G.length ? G.concat(this._lapA) : this._lapA; }
  /* a town the Ashen Cult raided burns about its square (src/world/rules.js scorchedAt): which buildings, stalls and carts,
     worked out once for the layout; null while the town is not scorched */
  scorched(g){ const st = placeState(g, this.place, raidedNow(g, this.place)); this.renewed = st.renewed && !st.scorched; this.burnAge = st.scorched ? st.since : null; if (!st.scorched && !this.renewed) return null;
    const B = this.burnSet(); return st.scorched ? B : Object.assign({renewed: true}, B); }
  burnSet(){ if (this._burn) return this._burn; const L = this.L, sq = L.square, P = this.P;
    const reach = {capital: 26, port: 22, mining: 18, hold: 14, town: 17, stilt: 12, village: 11}[L.kind] || 12, bld = new Set(), objs = new Set();
    for (const b of this.closed) if (!b.chapter && scorchedAt(P.id, b.x, b.y, b.w, b.h, sq, reach)) bld.add(b);      // (the guild's own chapter house is kept: its steward and the Company's friends put the fire out)
    if (bld.size < 2){ const d0 = b => Math.hypot(b.x + b.w/2 - sq[0], b.y + b.h/2 - sq[1]); for (const b of this.closed.filter(q => !q.chapter && !bld.has(q) && d0(q) < reach).sort((p, q) => d0(p) - d0(q)).slice(0, 2 - bld.size)) bld.add(b); }      // (iq-m5-143: a raid always reads as one: at least two buildings burn near the square, whatever the lots fall to)
    for (const o of L.objs) if ((entry(o.type) || {}).cond && !o.in && scorchedAt(P.id, o.x, o.y, o.w, o.h, sq, reach*1.15)) objs.add(o);
    return (this._burn = {bld, objs}); }
  pan(sx, sy){ if (!this.cam) return; this.stage.follow = false; const dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2, d = this.L.d;
    this.cam[0] = Math.max(2, Math.min(d.W - 2, this.cam[0] - dX)); this.cam[1] = Math.max(2, Math.min(d.H - 2, this.cam[1] - dY)); }
}
const r0 = a => a && a.length ? a[Math.floor(Math.random()*a.length)] : null;

export { SAY as CITY_SAY };      // (the hero chatter tables, read by the language engine's natural talk check, iq-m5-114)
