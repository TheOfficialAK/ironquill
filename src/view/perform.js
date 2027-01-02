/* Doing what they say they are doing (iq-m5-083, the user, 3 Nov: "the heroes when in town say they are doing something
   but aren't actually doing it and kinda just wander around aimlessly... NPCs and heroes should actually do stuff, not
   just talk about it").

   Every activity the life engine gives a hero in a town (sim/life.js ACTIVITIES, its service) is played here as a real
   performance: the hero walks with purpose to the right building and the right furniture, then does the matching thing
   for as long as the activity lasts (sat at a table with a tankard raised now and then, a meal, a book, a letter, dice;
   stood at a counter pointing and paying while the trader answers; holding a blade out at the anvil while the smith
   hammers; knelt at the altar; at the dummies or the butts; carrying sacks to and fro; walking a round of the sights,
   stopping to look), then goes on to the next. With no fitting place free they wait nearby (a fitting idle, said on the
   card), never drift. The follow card's words come from here (perfWords), so they say what is seen: on the way, waiting,
   or doing it.

   The townsfolk too: each trade at its own work (smiths at the anvil, bakers at the oven, traders behind their counters
   and stalls, priests at the altar, clerks at their desks, washerwomen at the line, porters with sacks, the watch on
   its rounds, children at play), and the keeper of a building comes to serve a hero who does business there.

   Purely the view's: it reads the life engine's activity (lifeNow, through CityMap.life) and moves the view's own
   walkers; nothing here touches the guild or the sim. Random choices use Math.random like the rest of the town view. */
import { findPath } from '../sim/path.js'; import { wayDry } from './floodtown.js';
import { MORE } from '../world/more/index.js';
import { PLACE_SIGS } from '../sim/newplaces.js';      // the north's places (M6.7, iq-m5-352)
import { T } from '../sim/dungeon.js';
import { book as bookSeat } from './seating.js';
import { SIT_WORK } from './rigdata.js';
import { USES, BEDS, USE_TUNE, FOLK, kindsFor, poseOf, useSpots, leanOf, noteUse } from '../world/uses.js';
import { placeAt, massOf } from './eventcrowd.js';
import { kitFit } from './kitwords.js';      // the words and pose fitted to what the hero carries (iq-m5-196)

/* how a performance is played:
   sit    a seat inside the building (sat with `pose`), else stood at its furniture `at` with the standing pose
   at     stood at a piece of the building's furniture `at`, facing it, doing `pose` (strike, shoot: a blow each beat)
   stand  stood inside the building (or the open place) doing `pose`, facing its middle
   round  a walk between sights of the town, stopping a while at each to look (`pose`)
   haul   to and fro between two places, a load on the shoulder one way (`pose` while loaded)
   gate   out by the gate and gone (out in the country) until it is done
   into   in at the building's door and out of sight (down the mine, out in the boat)
   dance  on a common room's dance floor
   b: the buildings it is done in, in order (the life engine's own service first); now: the card's words while doing it;
   way: while going there; keeper: the building's people who come to serve, and how ('pry' a smith hammering, 'talk', 'serve') */
const W = (how, b, pose, now, way, o) => Object.assign({how, b: b ? b.split(' ') : [], pose, now, way}, o || {});
const TABLE = ['f_table', 'bx_pubtable', 'trestleboard', 'counter', 'f_bench', 'settle', 'chair', 'f_stool', 'bx_booth', 'bx_barstool'], DESK = ['f_desk', 'f_lectern', 'f_bookcase_l', 'f_bookcase_r'], COUNTER = ['counter', 'f_table', 'f_desk', 'istand', 'ichest'];
const ANVIL = ['ianvil', 'iforge', 'anvil'], ALTAR = ['f_altar', 'pew', 'f_bench', 'f_candles'], HEARTH = ['f_hearth', 'f_stove', 'cookpot', 'oven'], HORSE = ['f_hay', 'f_bucket', 'f_fence_v', 'handcart', 'hitchrail', 'trough'];
const DUMMY = ['dummy', 'f_dummy'], BUTTS = ['target', 'f_butt'], STALL = ['stall', 'trestle', 'tradebooth', 'booth', 'marketcart', 'counter', 'f_stall_r', 'f_stall_g', 'f_stall_b', 'f_stall_y', 'baskets', 'crate', 'sacks'];
for (const id of Object.keys(MORE)) if (/^tx_.*stall$/.test(id) || id === 'ox_alebooth') STALL.push(id);      /* (twice the art, 15 Dec: a trade's stall that took an old stall's place keeps its errands) */
const PEW = v => ({pew: v + ' at a pew in {b}', f_bench: v + ' at a pew in {b}', f_candles: v + ' by the candles in {b}'});
export const PERF = {
  // the common room: drinks, meals, talk, dice, cards, letters
  drink: W('sit', 'tavern inn longhouse', 'sipsit', 'drinking at a table in {b}', 'on the way to {b} for a drink', {at: TABLE, keeper: 'serve'}),
  carouse: W('sit', 'tavern inn longhouse', 'sipsit', 'carousing at a table in {b}', 'on the way to {b} to make a night of it', {at: TABLE, keeper: 'serve', dance: true}),
  court: W('sit', 'tavern inn', 'talksit', 'in close talk at a table in {b}', 'on the way to {b} for an evening in company', {at: TABLE}),
  recruit: W('sit', 'tavern inn', 'talksit', 'talking with a hopeful at a table in {b}', 'on the way to {b}, where a young hopeful waits', {at: TABLE}),
  listen: W('sit', 'inn tavern', 'sipsit', 'listening to the next table in {b}', 'on the way to {b} to hear the talk', {at: TABLE}),
  talk: W('sit', 'inn tavern', 'talksit', 'talking with the Company at a table in {b}', 'on the way to {b} to talk', {at: TABLE}),
  quarrel: W('sit', 'inn tavern', 'talksit', 'arguing at a table in {b}', 'on the way to {b}, still arguing', {at: TABLE}),
  plan: W('sit', 'inn tavern guild', 'readsit', 'bent over a map at a table in {b}, planning the next contract', 'on the way to {b} to plan the next contract', {at: TABLE}),
  letters: W('sit', 'inn tavern library', 'writesit', 'writing a letter home at a table in {b}', 'on the way to {b} to write a letter home', {at: TABLE.concat(DESK)}),
  meal: W('sit', 'inn tavern longhouse', 'eatsit', 'eating at a table in {b}', 'on the way to {b} for a meal', {at: TABLE, keeper: 'serve'}),
  cook: W('at', 'inn tavern longhouse', 'stir', 'cooking for the Company at the hearth in {b}', 'on the way to the kitchen of {b} to cook', {at: HEARTH}),
  dice: W('sit', 'tavern inn', 'dicesit', 'playing at dice at a table in {b}', 'on the way to {b} for a game of dice', {at: TABLE}),
  longhouse: W('sit', 'longhouse inn tavern', 'sipsit', 'at the long table in {b}, hearing the skald', 'on the way to {b} for the saga', {at: TABLE}),
  yarns: W('sit', 'taleroom tavern inn', 'talksit', 'swapping yarns in {b}', 'on the way to {b} to swap yarns', {at: TABLE.concat(['f_hearth'])}),
  talltales: W('at', 'taleroom tavern inn', 'talk', 'telling the tale of a dungeon to the room in {b}', 'on the way to {b} to tell a tale', {at: ['f_hearth', 'f_bench', 'f_table']}),
  notables: W('sit', 'parlour inn', 'talksit', 'in the travellers\' parlour of {b}, among the travellers', 'on the way to the travellers\' parlour of {b}', {at: TABLE.concat(['f_hearth'])}),
  saga: W('sit', 'sagahouse longhouse', 'sipsit', 'hearing the skald\'s saga in {b}', 'on the way to {b} for the saga', {at: TABLE.concat(['f_hearth'])}),
  feast: W('sit', 'castle manor', 'eatsit', 'feasting at the long table in {b}', 'on the way to the feast at {b}', {at: TABLE}),
  fortune: W('sit', 'fortune', 'talksit', 'having a fortune read in {b}', 'on the way to {b} to hear a fortune', {at: TABLE}),
  shelter: W('sit', 'tavern inn longhouse', 'sipsit', 'sheltering from the rain in {b}', 'hurrying out of the rain to {b}', {at: TABLE}),
  // rest and care
  rest: W('sit', 'inn temple longhouse tavern', 'sit', 'resting a wound at {b}', 'on the way to {b} to rest a wound', {at: TABLE}),
  easy: W('sit', 'inn temple longhouse tavern', 'sit', 'taking it easy at {b}', 'on the way to {b} to take it easy', {at: TABLE}),      // up from a wound mended this stay (sim/life.js, 423)
  bath: W('sit', 'bathhouse spa', 'soaksit', 'soaking at {b}', 'on the way to {b} for a soak', {at: ['f_tub', 'f_sauna_bench', 'f_massage', 'spapool'], keeper: 'talk'}),
  spa: W('sit', 'spa bathhouse', 'soaksit', 'soaking in the pools of {b}', 'on the way to the pools of {b}', {at: ['spapool', 'f_sauna_bench', 'f_massage', 'f_tub'], keeper: 'talk'}),
  heal: W('sit', 'temple shrine', 'sit', 'having wounds dressed in {b}', 'on the way to {b} to have wounds dressed', {at: ALTAR, keeper: 'talk'}),
  // shops: stood at the counter, pointing and paying, the keeper answering
  market: W('at', 'market tradepost', 'point', 'buying draughts and bandages at {b}', 'on the way to {b} to buy supplies', {at: COUNTER.concat(STALL), keeper: 'talk'}),
  browse: W('at', 'market armoury tradepost', 'point', 'looking over the armourers\' wares at {b}', 'on the way to {b} to look over the wares', {at: ['armourstand', 'weaponrack', 'f_rack'].concat(COUNTER, STALL), keeper: 'talk'}),
  haggle: W('at', 'market tradepost', 'point', 'haggling over the price at {b}', 'on the way to {b} to haggle', {at: COUNTER.concat(STALL), keeper: 'talk'}),
  gift: W('at', 'market tradepost jeweller', 'point', 'choosing a gift at {b}', 'on the way to {b} to buy a gift', {at: COUNTER.concat(STALL), keeper: 'talk'}),
  furs: W('at', 'market tradepost', 'point', 'trading with the trappers at {b}', 'on the way to {b} to trade with the trappers', {at: COUNTER.concat(STALL), keeper: 'talk'}),
  marketday: W('at', 'market tradepost', 'point', 'going round the stalls of market day at {b}', 'on the way to the market day at {b}', {at: STALL.concat(COUNTER), keeper: 'talk', hop: 18}),
  nightmarket: W('at', 'fishhall market', 'point', 'haggling under the lanterns of the night fish market in {b}', 'on the way to the night fish market', {at: STALL.concat(COUNTER), keeper: 'talk'}),
  physic: W('at', 'apothecary', 'point', 'buying salve and a draught at {b}', 'on the way to {b} for physic', {at: ['f_apothecary'].concat(COUNTER), keeper: 'talk'}),
  jeweller: W('at', 'jeweller', 'point', 'looking at cut stones at {b}', 'on the way to {b} to look at stones', {at: COUNTER, keeper: 'talk'}),
  tailor: W('at', 'tailor', 'hold', 'being measured at {b}', 'on the way to {b} to be measured', {at: ['dressform', 'clothtable'].concat(COUNTER), keeper: 'talk'}),
  bakery: W('at', 'bakery', 'eat', 'buying a warm loaf at {b}', 'on the way to {b} for a loaf', {at: ['breadrack', 'counter', 'oven', 'f_table'], keeper: 'talk'}),
  counting: W('at', 'bank', 'point', 'changing the Company\'s coin at the counter of {b}', 'on the way to {b} to change coin', {at: ['counter', 'f_desk', 'f_gold'], keeper: 'talk'}),
  racks: W('at', 'armoury market', 'hold', 'trying on armour at {b}', 'on the way to {b} to try on armour', {at: ['armourstand', 'dressform', 'f_rack', 'weaponrack'], keeper: 'talk'}),
  almsgiving: W('at', 'poorhouse temple', 'point', 'giving alms at {b}', 'on the way to {b} to give alms', {at: ['f_cot', 'f_bedroll', 'f_stove', 'f_bucket', 'f_altar'], keeper: 'talk'}),
  // gear at the anvil: held out while the smith hammers
  temper: W('at', 'smithy forge armoury', 'hold', 'holding a blade out at the anvil in {b} while the smith hones it', 'on the way to {b} to have a blade honed', {at: ANVIL, keeper: 'pry', solo: {pose: 'pry', now: 'honing a blade at the anvil in {b}'}}),
  masterwork: W('at', 'forge smithy', 'hold', 'at the great forge in {b}, the smith folding new steel into a blade', 'on the way to the great forge in {b}', {at: ANVIL, keeper: 'pry', solo: {pose: 'pry', now: 'folding new steel into a blade at the great forge in {b}'}}),
  fitting: W('at', 'armoury smithy', 'hold', 'having straps and rivets refitted at {b}', 'on the way to {b} for a refitting', {at: ANVIL.concat(['armourstand', 'dressform']), keeper: 'pry', solo: {pose: 'pry', now: 'refitting straps and rivets at the anvil in {b}'}}),
  whetstone: W('at', 'stables', 'brush', 'oiling harness and mending straps at {b}', 'on the way to {b} to mend harness', {at: HORSE, keeper: 'talk'}),
  anviltrial: W('at', 'anvilhall smithy forge', 'pry', 'hammering at the anvil in the Anvil Trial at {b}', 'on the way to the Anvil Trial at {b}', {at: ANVIL}),
  // faith
  pray: W('at', 'temple shrine', 'pray', 'praying at the altar of {b}', 'on the way to {b} to pray', {at: ALTAR, byType: PEW('praying')}),
  confess: W('at', 'temple shrine', 'pray', 'at confession in {b}', 'on the way to {b} to confess', {at: ALTAR, keeper: 'talk'}),

  vigil: W('at', 'temple shrine', 'pray', 'keeping a night vigil at the altar of {b}', 'on the way to {b} to keep vigil', {at: ALTAR, byType: PEW('keeping a night vigil')}),
  blessing: W('at', 'shrine temple', 'pray', 'kneeling for a blessing at {b}', 'on the way to {b} for a blessing', {at: ALTAR, keeper: 'talk'}),
  hermit: W('sit', 'shrine temple', 'talksit', 'sitting with the hermit at {b}', 'on the way to the hermit at {b}', {at: ALTAR, keeper: 'talk'}),
  pilgrims: W('stand', 'temple shrine', 'talk', 'talking with pilgrims at {b}', 'on the way to {b} to meet the pilgrims', {}),
  tend: W('at', 'temple poorhouse', 'bandage', 'tending the fevered in {b}', 'on the way to {b} to tend the fevered', {at: ['f_cot', 'f_bedroll', 'pew', 'f_bench', 'f_altar']}),
  graves: W('at', 'cemetery', 'bow', 'standing a while at the graves of {b}', 'on the way to {b}', {at: ['grave', 'yew', 'lychgate']}),
  // training: at the dummies, the butts, in a bout
  yard: W('at', 'yard arms', 'strike', 'drilling at the dummies of {b}', 'on the way to {b} to drill', {at: DUMMY, alt: {at: BUTTS, pose: 'shoot', now: 'shooting at the butts of {b}'}}),
  drill: W('at', 'arms yard', 'strike', 'drilling at the dummies of {b}', 'on the way to {b} to drill', {at: DUMMY, keeper: 'talk', alt: {at: BUTTS, pose: 'shoot', now: 'shooting at the butts of {b}'}}),
  butts: W('at', 'arms yard', 'shoot', 'shooting at the butts of {b}', 'on the way to the butts at {b}', {at: BUTTS}),
  tutor: W('at', 'arms yard', 'strike', 'taking a master\'s lesson at the dummies of {b}', 'on the way to {b} for a lesson', {at: DUMMY, keeper: 'talk'}),
  arena: W('at', 'arena yard', 'strike', 'fighting bouts in {b}', 'on the way to {b} to fight', {at: DUMMY.concat(['weaponrack', 'f_standard'])}),
  duel: W('at', 'arena yard', 'strike', 'duelling a rival before the crowd in {b}', 'on the way to {b} for a duel', {at: DUMMY.concat(['weaponrack', 'f_standard'])}),
  tourney: W('at', 'arena tiltyard yard', 'strike', 'fighting in the tournament at {b}', 'on the way to the tournament at {b}', {at: DUMMY.concat(['weaponrack', 'tiltrail'])}),
  lists: W('at', 'tiltyard arena', 'strike', 'fighting a bout of the King\'s Lists in {b}', 'on the way to {b} for a bout of the Lists', {at: ['tiltrail', 'weaponrack', 'armourstand'].concat(DUMMY)}),
  prizering: W('at', 'prizebooth arena', 'strike', 'in the prize ring at {b}', 'on the way to the prize ring', {at: ['ringrope', 'f_standard', 'weaponrack'].concat(DUMMY)}),
  spar: W('at', 'yard arms arena', 'strike', 'sparring at {b}', 'on the way to {b} to spar', {at: DUMMY}),
  // watching (now and then a cheer)
  wager: W('stand', 'arena', 'look', 'betting on the fights at {b}, cheering the underdog', 'on the way to {b} to bet on the fights', {}),
  crowning: W('at', 'tiltyard', 'look', 'watching the crowning of the King\'s Lists at {b}', 'on the way to the crowning at {b}', {at: ['heraldboard', 'stand', 'tiltrail']}),
  race: W('stand', 'stables', 'look', 'watching the horse races at {b}', 'on the way to the races', {}),
  launch: W('stand', 'shipwrights docks', 'look', 'watching a ship\'s launch at {b}', 'on the way to the launch at {b}', {}),
  stiltraces: W('stand', 'stiltloft', 'look', 'at the stilt races by {b}', 'on the way to the stilt races', {}),
  courtday: W('sit', 'courthall', 'talksit', 'at court day in {b}', 'on the way to court day at {b}', {at: ['f_bench', 'f_lectern']}),
  play: W('sit', 'stage', 'sit', 'watching the players at {b}', 'on the way to {b} to see the players', {at: ['f_bench', 'stonebench']}),
  song: W('stand', 'stage tavern', 'look', 'singing with the bard at {b}', 'on the way to {b} to sing', {}),
  procession: W('stand', 'square', 'look', 'watching the procession pass in {b}', 'on the way to watch the procession', {}),
  festival: W('stand', 'square market', 'dance', 'dancing at the festival in {b}', 'on the way to the festival', {}),
  // a town's happenings gone to (iq-m5-404, sim/attend.js)
  lanternfest: W('stand', 'docks market square', 'look', 'letting a lantern go on the water by {b}', 'on the way to the lantern festival', {here: 'letting a lantern go on the water'}),
  circus: W('stand', 'market arena square', 'look', 'watching the circus in {b}', 'on the way to the circus', {}),
  saintsday: W('stand', 'temple shrine square', 'pray', 'keeping the saint\'s day at {b}', 'on the way to keep the saint\'s day', {}),
  horsefair: W('at', 'stables market', 'point', 'walking the horse lines at {b}', 'on the way to the horse fair', {at: HORSE}),
  council: W('stand', 'guild tavern inn square', 'look', 'in the gallery of the town council at {b}', 'on the way to the town council', {}),
  recruiting: W('stand', 'tavern guild inn square', 'look', 'watching another guild\'s drum at {b}', 'on the way to watch the drum', {}),
  hanging: W('stand', 'market square', 'look', 'in the crowd at the hanging in {b}', 'on the way to the hanging', {}),
  roofs: W('haul', 'square market', 'sack', 'hauling slates for the storm-torn roofs', 'on the way to help with the roofs', {}),
  bailing: W('haul', 'docks square market', 'sack', 'bailing out a flooded cellar', 'on the way to the flooded cellars', {}),
  ratting: W('haul', 'store bakery market', 'sack', 'clearing rats from the granaries', 'on the way to the granaries', {}),
  funeral: W('at', 'cemetery temple', 'bow', 'standing at a graveside in {b}', 'on the way to the burial', {at: ['grave', 'yew', 'lychgate']}),
  wake: W('stand', 'churchhouse square', 'look', 'at the village wake by {b}', 'on the way to the village wake', {}),
  harvesthome: W('sit', 'barn', 'eatsit', 'at Harvest Home in {b}', 'on the way to Harvest Home in {b}', {at: TABLE}),
  barrowwatch: W('stand', 'watchhut', 'look', 'keeping the barrow watch from {b}', 'on the way to the barrow watch', {}),
  // learning, news and business
  study: W('sit', 'library', 'readsit', 'reading the old chronicles at a desk in {b}', 'on the way to {b} to read', {at: DESK, keeper: 'talk'}),
  lore: W('sit', 'library', 'readsit', 'reading the old rolls in {b} with the librarian', 'on the way to {b} to look into the old rolls', {at: DESK, keeper: 'talk'}),
  guildhall: W('at', 'guild', 'read', 'trading news over the map table in {b}', 'on the way to {b} for news', {at: ['f_maptable', 'f_table'], keeper: 'talk'}),
  board: W('at', 'board', 'read', 'reading the notices on {b}', 'on the way to {b} to read the notices', {at: ['noticeboard', 'f_sign']}),
  noble: W('sit', 'manor castle', 'talksit', 'calling on the house at {b}, talking over wine', 'on the way to call at {b}', {at: TABLE.concat(['f_hearth']), keeper: 'talk'}),
  bounty: W('at', 'barracks', 'talk', 'bringing in a cutpurse for a bounty at {b}', 'on the way to {b} with a cutpurse', {at: ['f_table', 'weaponrack', 'armourstand'], keeper: 'talk'}),
  // labour: to and fro with a load
  oddjob: W('haul', 'market tradepost docks', 'sack', 'hauling crates for a trader at {b}', 'on the way to {b} for odd jobs', {}),
  docks: W('haul', 'docks tradepost market', 'sack', 'helping unload a ship at {b}', 'on the way to {b}', {}),
  help: W('haul', 'market tradepost inn', 'sack', 'helping out with the chores at {b}', 'on the way to {b} to lend a hand', {}),
  quay: W('haul', 'docks tradepost market', 'sack', 'helping the bargemen warp a barge in at {b}', 'on the way to the quay', {}),
  mill: W('haul', 'barn market tradepost', 'sack', 'hauling sacks for the miller by {b}', 'on the way to the mill', {}),
  carters: W('haul', 'stables tradepost market', 'sack', 'loading ore wagons with the carters by {b}', 'on the way to the carters', {}),
  rebuild: W('haul', 'square market', 'sack', 'hauling timber and stone to rebuild {p}', 'on the way to lend a hand with the rebuilding', {}),
  firefight: W('haul', 'square market', 'sack', 'passing buckets in the line against the fire', 'on the way to the fire', {}),
  smugglers: W('haul', 'docks', 'sack', 'landing a boat with no lights at {b}', 'on the way to the docks after dark', {}),
  nets: W('stand', 'docks fishmarket', 'rummage', 'mending nets at {b}', 'on the way to {b} to mend nets', {}),
  weirs: W('stand', 'weirs docks', 'rummage', 'lifting the eel traps at {b}', 'on the way to the eel weirs', {}),
  eelrun: W('stand', 'weirs docks', 'rummage', 'working the weirs at the Eel Run by {b}', 'on the way to the Eel Run', {}),
  fishing: W('stand', 'fishmarket docks', 'rummage', 'fishing off {b}', 'on the way to {b} to fish', {}),
  clamp: W('at', 'bothy', 'stir', 'minding the charcoal clamp by {b}', 'on the way to mind the clamp', {at: ['clamp', 'f_hearth', 'firewood', 'woodstack']}),
  stables: W('at', 'stables', 'brush', 'helping shoe a cart horse at {b}', 'on the way to {b}', {at: HORSE, keeper: 'talk'}),
  coaching: W('at', 'stables', 'brush', 'changing the coach\'s horses at {b}', 'on the way to {b} to change horses', {at: HORSE, keeper: 'talk'}),
  colt: W('at', 'coltbarn stables', 'brush', 'gentling a colt at {b}', 'on the way to {b} to gentle a colt', {at: HORSE.concat(['f_hay'])}),
  lodge: W('at', 'lodge', 'read', 'reading tracks with the hunters at {b}', 'on the way to the hunt lodge', {at: ['f_table', 'f_rack', 'weaponrack', 'f_hearth'], keeper: 'talk'}),
  tattoo: W('sit', 'docks tavern', 'sit', 'having the guild\'s emblem needled in at {b}', 'on the way to the tattooist at {b}', {at: TABLE}),
  // in at a door and out of sight
  mine: W('into', 'mine pithead', null, 'down the mine at {b}', 'on the way to {b} for a shift', {}),
  seam: W('into', 'pithead mine', null, 'down the deep seam from {b}', 'on the way to the pithead for a shift down the seam', {}),
  regatta: W('into', 'boathouse docks', null, 'out on the river in the regatta, from {b}', 'on the way to {b} for the regatta', {}),
  lifeboat: W('into', 'lifeboathouse docks', null, 'out with the lifeboat from {b}', 'running to {b} to launch the lifeboat', {}),
  boat: W('into', 'docks fishmarket', null, 'out on the water from {b}', 'on the way to {b} for a boat', {}),
  // walks: a round of the town, stopping to look
  stroll: W('round', '', 'look', 'walking the streets of {p}, stopping to look about', null, {}),
  sightsee: W('round', '', 'look', 'seeing the sights of {p}', null, {}),
  gardens: W('round', 'gardens', 'look', 'walking in {b} among the flowers', 'on the way to {b} for a walk', {}),
  friendwalk: W('round', '', 'talk', 'walking the lanes of {p} with an old friend', null, {}),
  cult: W('round', '', 'look', 'following a hooded man through the dark lanes of {p}', null, {}),
  watch: W('round', 'barracks', 'look', 'standing the night watch on the streets of {p}', null, {}),
  passwatch: W('gate', '', null, 'riding the pass with the riders of {p}', 'on the way out of {p} to ride the pass', {}),
  search: W('round', '', 'rummage', 'searching {p}, asking at doors', null, {}),
  quest: W('round', '', 'talk', 'about a quest in {p}, asking after it', null, {}),
  legend: W('round', '', 'rummage', 'looking into a local legend about {p}', null, {}),
  // talk in the street, a crowd round them
  gossip: W('stand', 'market square', 'talk', 'gossiping by {b}', 'on the way to {b} to catch the news', {}),
  mediate: W('stand', 'market square', 'talk', 'settling a quarrel by {b}', 'on the way to {b}, where a quarrel is brewing', {}),
  children: W('stand', 'square market', 'talk', 'telling stories to the children in {b}', 'on the way to {b} to tell the children stories', {}),
  preacher: W('stand', 'square market', 'talk', 'shouting down the Cult preacher in {b}', 'on the way to shout down the Cult preacher', {}),
  bonfire: W('stand', 'square', 'warm', 'warming up at a bonfire in {b}', 'on the way to the bonfire', {}),
  // out in the country
  hunt: W('gate', '', null, 'out hunting in the hills above {p}', 'on the way out of {p} to hunt', {}),
  reedcut: W('gate', '', null, 'out cutting reeds on the fen by {p}', 'on the way out to the fen', {}),
  eelpots: W('gate', '', null, 'out setting eel pots on the fen by {p}', 'on the way out to the fen', {}),
  charcoal: W('gate', '', null, 'out in the woods with the charcoal burners of {p}', 'on the way out to the charcoal burners', {}),
  slaghills: W('gate', '', null, 'out on the slag hills above {p}', 'on the way out to the slag hills', {}),
  flock: W('gate', '', null, 'out on the hills bringing down the flock', 'on the way out to bring down the flock', {}),
  wisps: W('gate', '', null, 'out on the fen following the wisps', 'on the way out to follow the wisps', {}),
  longhunt: W('gate', '', null, 'out riding the Long Hunt', 'riding out of {p} with the Long Hunt', {}),
  // the third batch (iq-m5-189): each played in its own building or out from it
  threads: W('sit', 'rollsroom library', 'readsit', 'following a thread through the old rolls in {b}', 'on the way to {b} to follow a thread', {at: DESK.concat(['longtable', 'f_table']), keeper: 'talk'}),
  beggarking: W('sit', 'ragcourt', 'talksit', 'listening at the Beggar King\'s court in {b}', 'on the way into the Warrens to {b}', {at: ['f_stool', 'f_bench', 'f_hearth', 'icrate', 'f_bedroll'], keeper: 'talk'}),
  freetrade: W('haul', 'customhouse docks', 'sack', 'out on the night shore below {b}', 'on the way down to the shore by {b}', {}),
  cutters: W('at', 'cuttershall jeweller', 'hold', 'cutting a stone at a wheel in {b}', 'on the way to the cutters\' benches in {b}', {at: ['cutwheel', 'f_desk', 'f_table'], keeper: 'talk'}),
  furnacenight: W('stand', 'furnacehouse square', 'look', 'watching the iron run at Furnace Night by {b}', 'on the way to Furnace Night at {b}', {}),
  icefish: W('at', 'icehut', 'fish', 'ice-fishing on the lake by {b}', 'on the way out on the ice by {b}', {at: ['icehole', 'f_stool']}),
  holmgang: W('at', 'lawhouse arena yard', 'strike', 'fighting holmgang inside the hazel poles by {b}', 'on the way to the holmgang ground by {b}', {at: ['hazelring', 'weaponrack'].concat(DUMMY)}),
  knotcords: W('sit', 'cordhouse', 'readsit', 'reading the knot-cords with the elders in {b}', 'on the way to {b} to hear the cords read', {at: TABLE.concat(['f_rack']), keeper: 'talk'}),
  lowwater: W('into', 'bellhut docks', null, 'rowed out from {b} into the drowned bell tower', 'on the way to {b} for the boat', {}),
  militia: W('at', 'militiahall yard arms', 'strike', 'drilling the militia at {b}', 'on the way to {b} to drill the militia', {at: DUMMY.concat(['weaponrack', 'target'])}),
  millwheel: W('at', 'sluicehouse', 'pry', 'freeing the jammed wheel at {b}', 'running to {b} with a rope', {at: ['sluicegate', 'f_beam', 'woodstack', 'f_rack']}),
  hedgelay: W('at', 'hedgeshed', 'chop', 'laying a length of hedge by {b}', 'on the way to the hedge-laying match at {b}', {at: ['hedge', 'hedgetall', 'woodstack']}),
  drovers: W('sit', 'droveyard inn tavern', 'sipsit', 'drinking with the drovers at {b}', 'on the way to {b} for drovers\' night', {at: TABLE.concat(['f_hearth', 'cattlepen'])}),
  thatchbee: W('haul', 'reedstore', 'sack', 'carrying reed bundles up from {b}', 'on the way to the thatching bee at {b}', {}),
  herbround: W('gate', '', null, 'out on the fen at dawn with the herb-wife\'s basket', 'on the way out to the fen with the herb-wife', {}),
  burnerstale: W('sit', 'bothy', 'talksit', 'listening to the burners by the clamp at {b}', 'on the way to the burners at {b}', {at: ['clamp', 'f_hearth', 'f_stool', 'logseat']}),
  cairns: W('gate', '', null, 'out on the ash road raising the fallen cairns', 'on the way out of {p} with the carters', {}),
  passlog: W('gate', '', null, 'up at the col with the pass-keeper, reading the snow', 'on the way up to the col with the pass-keeper', {}),
  lasthearth: W('at', 'refuge', 'warm', 'by the fire of {b} with travellers off the pass', 'on the way to {b}', {at: ['f_hearth', 'f_bench', 'f_bedroll']}),
  moontide: W('stand', 'driftstore docks', 'rummage', 'beachcombing by lantern below {b}', 'on the way down to the sands by {b}', {}),
  eggs: W('gate', '', null, 'down the cliffs on a rope, egging', 'on the way up to the cliff top', {}),
  mummers: W('sit', 'mummerscart stage', 'sit', 'watching the mummers at {b}', 'on the way to the mummers at {b}', {at: ['f_bench', 'bench']}),
  beastshow: W('at', 'beastwagon', 'look', 'looking at the caged beast at {b}', 'on the way to the beast show at {b}', {at: ['cagewagon', 'f_bench']}),
  signon: W('at', 'masterwagon', 'talk', 'signing on with the caravan master at {b}', 'on the way to {b} to sign on', {at: ['f_table', 'wagon', 'f_standard'], keeper: 'talk'}),
  fartales: W('sit', 'masterwagon', 'sipsit', 'hearing tales by the caravan\'s fire at {b}', 'on the way to the caravan\'s fire at {b}', {at: ['campfire', 'f_bench', 'f_stool', 'logseat', 'f_table']}),
  sortie: W('gate', '', null, 'riding out on the house\'s sortie', 'riding out of {p} with the house\'s men', {}),
  // the trailhead hamlets (iq-m5-208, sim/pursuits2.js)
  fellguide: W('gate', '', null, 'out on the scree with the fell guides, testing the snow bridges', 'on the way up the fell with the guides', {}),
  mulestring: W('gate', '', null, 'leading the mule string up to the shielings', 'on the way out of {p} with the mule string', {}),
  felllamp: W('at', 'guidehut', 'warm', 'sitting up with the fell lamp at {b}', 'on the way to {b} to keep the lamp', {at: ['f_hearth', 'f_bench', 'f_stool', 'stonebench']}),
  felling: W('at', 'fellerslodge', 'chop', 'felling with the woodcutters by {b}', 'on the way to {b} to fell', {at: ['woodstack', 'f_woodpile', 'f_beam']}),
  firstloaf: W('gate', '', null, 'carrying the woodcutters\' loaf out to the Greenway', 'on the way out of {p} with the woodcutters\' loaf', {}),
  wealdmoot: W('sit', 'mootlodge', 'talksit', 'sitting with a Wealdkin envoy in {b}', 'on the way to {b} to meet the Wealdkin', {at: TABLE.concat(['f_hearth', 'f_bench']), keeper: 'talk'}),
  // the south's hamlets (iq-m5-309, sim/hamlets.js)
  dressstone: W('at', 'masonyard', 'mallet', 'dressing a block with the masons at {b}', 'on the way to {b} to dress stone', {at: ['blockpile', 'f_beam', 'f_table', 'f_rack']}),
  bounds: W('gate', '', null, 'walking the parish bounds from stone to stone', 'on the way out of {p} to beat the bounds', {}),
  bridgevigil: W('at', 'bridgechapel', 'pray', 'keeping the lamp in {b} for the late carriers', 'on the way to {b} to keep the lamp', {at: ALTAR.concat(['f_candelabra', 'f_bench'])}),
  kellford: W('gate', '', null, 'down at the ford with the carriers\' wagons', 'on the way out of {p} to the ford', {}),
  saltpan: W('at', 'boilinghouse', 'stir', 'raking salt over the pans in {b}', 'on the way to {b} to work the pans', {at: ['tx_saltboil', 'f_hearth', 'cookpot', 'f_rack', 'f_barrels']}),
  firstsalt: W('at', 'shrine', 'pray', 'carrying the first salt to {b} to be blessed', 'on the way to {b} with the first salt', {at: ALTAR}),
  crossmarket: W('at', 'crosshouse', 'point', 'crying the drovers\' wares at {b}', 'on the way to {b} for the market', {at: ['f_table', 'trestle', 'f_bench'], keeper: 'talk'}),
  merepunt: W('gate', '', null, 'poling the drovers\' punt across the mere', 'on the way down to the landing on the mere', {}),
  shearing: W('at', 'shearbarn', 'sort', 'working the flock with the shearers in {b}', 'on the way to {b} for the shearing', {at: ['f_rack', 'f_hay', 'f_bench', 'cattlepen']}),
  sheepwash: W('gate', '', null, 'in the brook pool with the flock at the sheep wash', 'on the way out of {p} to the sheep wash', {}),
  withycut: W('gate', '', null, 'out in the willow holts cutting withies', 'on the way out of {p} to the holts', {}),
  basketweave: W('sit', 'baskethouse', 'weavesit', 'weaving with the basket-makers in {b}', 'on the way to {b} to weave', {at: ['f_stool', 'f_bench', 'f_table']}),
  housedrill: W('at', 'commandtent barracks', 'strike', 'drilling with the house\'s men at {b}', 'on the way to the drill ground at {b}', {at: DUMMY.concat(['weaponrack'])}),
  firstyear: W('haul', 'settlerhut', 'sack', 'lending the settlers a hand by {b}', 'on the way to {b} to lend a hand', {}),
  challenge: W('at', 'yard arena square', 'strike', 'answering a rival town\'s champion at {b}', 'on the way to meet the rival town\'s champion', {at: DUMMY.concat(['weaponrack'])}),
  localfit: W('at', 'fitter', 'hold', 'having a piece fitted at {b}', 'on the way to {b} for a fitting', {at: ['clothtable', 'dressform', 'f_table', 'f_rack'], keeper: 'talk'}),
  gullrock: W('gate', '', null, 'out at sea on a day\'s sail to Gull Rock', 'on the way down to the quay for the Gull Rock smack', {}),      // (iq-m5-189: a scene of its own, sim/gullrock.js)
  // the houses' seats (iq-m5-189, sim/houseseats.js): court and the feasts in the house's great hall, the steward at the manor, the hunt out of the village
  seatcourt: W('sit', 'seathall manor', 'talksit', 'at the house\'s court in {b}', 'on the way to the house\'s court at {b}', {at: TABLE.concat(['f_throne', 'f_standard']), keeper: 'talk'}),
  patronask: W('sit', 'manor', 'talksit', 'asking the house\'s steward for a contract at {b}', 'on the way to the steward at {b}', {at: TABLE.concat(['f_hearth']), keeper: 'talk'}),
  loafmass: W('sit', 'seathall', 'eatsit', 'eating the new bread at Loaf Mass in {b}', 'on the way to Loaf Mass at {b}', {at: TABLE}),
  roadfeast: W('sit', 'seathall', 'eatsit', 'at the Wayfarers\' Feast in {b}', 'on the way to the Wayfarers\' Feast at {b}', {at: TABLE}),
  holdnight: W('sit', 'seathall', 'sipsit', 'drinking to the north at Hold Night in {b}', 'on the way to Hold Night at {b}', {at: TABLE}),
  seathunt: W('gate', '', null, 'out in the pines with the house\'s huntsmen', 'riding out of {p} with the house\'s huntsmen', {})
};
for (const S of PLACE_SIGS){ const [how, pose, now, way, at, o] = S.perf; PERF[S.act] = W(how, how === 'gate' ? '' : S.bld, pose, now, way, Object.assign({}, at && at.length ? {at} : {}, o || {})); }      // the north's (M6.7)
/* the activity a hero off duty from the hall takes up in Greywater (no life engine for them): by the hour */
export const OFF = {day: ['yard', 'drink', 'stroll', 'meal'], evening: ['drink', 'meal', 'dice'], night: ['drink']};
/* the standing pose for a sitting one when no seat is free (stood at the table instead) */
const STOOD = {sipsit: 'sip', eatsit: 'eat', readsit: 'read', writesit: 'read', dicesit: 'talk', talksit: 'talk', soaksit: 'look', sit: 'look'};
/* a building's own people who serve a hero there: their roles */
const KEEP = {smithy: /smith/, forge: /smith|forgemaster/, armoury: /armourer|fitter/, market: /trader|stallholder|seller|merchant|tinker/, tradepost: /factor/, apothecary: /apothecary/,
  jeweller: /jeweller|gem/, tailor: /tailor|seamstress/, bakery: /baker/, bank: /moneychanger|clerk/, temple: /priest|acolyte/, shrine: /hermit/, library: /librarian|scholar|copyist/,
  guild: /guild clerk|guildmaster|quartermaster/, barracks: /watch/, arms: /arms master|sergeant|tutor/, stables: /ostler|groom|farrier/, bathhouse: /bath|masseur/, spa: /spa|bath|masseuse/,
  poorhouse: /almoner|sister/, manor: /noble|steward|lady|footman/, seathall: /noble|steward|lady|footman/, castle: /castellan|herald/, inn: /innkeeper|cook|pot-boy|chambermaid/, tavern: /barkeep|serving|cellar/, lodge: /hunter|ranger/};

/* opening hours by kind of building (the user, 3 Nov: "there usually would be NPCs that work there... until closing where
   they would leave and the lights in the place should go off"): [opens, closes] in hours of the day, a close past
   midnight as 24 and more (a tavern 11 to 1); none: always open (the inn with its rooms, the watch, temples for the night
   vigil, the houses of the great); a kind not listed keeps shop hours */
export const HOURS = {tavern: [11, 25], longhouse: [11, 25], taleroom: [17, 25], parlour: [16, 25], sagahouse: [16, 25], fishhall: [20, 30], fishmarket: [5, 13],
  market: [8, 18], tradepost: [8, 18], apothecary: [8, 18], jeweller: [9, 18], tailor: [8, 18], armoury: [8, 18], bank: [9, 17], guild: [8, 20], board: [7, 21],
  smithy: [7, 19], forge: [7, 19], anvilhall: [7, 19], bakery: [5, 14], library: [9, 18], courthall: [9, 16], stables: [6, 21], coltbarn: [7, 19], arms: [7, 20], arena: [10, 19],
  bathhouse: [8, 21], spa: [8, 21], stage: [14, 23], docks: [6, 20], shipwrights: [7, 19], boathouse: [7, 19], lodge: [6, 20], pithead: [6, 20], mine: [6, 20],
  inn: null, barracks: null, temple: null, shrine: null, churchhouse: null, seathall: null, cemetery: null, poorhouse: null, manor: null, castle: null, home: null, yard: null, gardens: null, square: null,
  watchhut: null, bothy: null, lifeboathouse: null, wisphouse: null, fold: null, weirs: null, barn: null, fortune: [10, 22], prizebooth: [10, 20], tiltyard: [9, 19], stiltloft: [9, 19],
  // the third batch (iq-m5-189): those of the night or always open stay null (the Rag Court, the customs men's shore
  // watch, the furnace, the bell boatman's tide, the sluice in a flood, the drovers, the refuge, the moon tide, a
  // caravan's and a war camp's tents, the settlers' hut)
  rollsroom: [9, 18], cuttershall: [8, 18], smackhouse: [5, 20], icehut: [5, 16], lawhouse: [8, 20], cordhouse: [8, 18], militiahall: [7, 20], hedgeshed: [6, 19], reedstore: [6, 20],
  herbhouse: [5, 19], cartyard: [5, 20], passhouse: [6, 20], eggerhut: [5, 20], mulefold: [5, 19], fellerslodge: [5, 19], mootlodge: [8, 19], masonyard: [6, 18], boilinghouse: [6, 19], crosshouse: [7, 17], shearbarn: [6, 18], baskethouse: [7, 22], mummerscart: [12, 23], beastwagon: [9, 21], fitter: [8, 18],
  ragcourt: null, customhouse: null, furnacehouse: null, bellhut: null, sluicehouse: null, droveyard: null, refuge: null, driftstore: null, masterwagon: null, commandtent: null, settlerhut: null, guidehut: null, bridgechapel: null};
for (const S of PLACE_SIGS) HOURS[S.bld] = S.hours;      // the north's (M6.7)
export const hoursOf = B => !B || B.sq ? null : B.chapter || B.guildHall ? null : B.svc in HOURS ? HOURS[B.svc] : B.spec ? [8, 18] : null;
export function isOpen(B, hour){ const H = hoursOf(B); if (!H) return true; const h = hour < H[0] ? hour + 24 : hour; return h >= H[0] && h < H[1]; }
const atB = (B, w, m) => w.x >= B.x - m && w.x <= B.x + B.w + m && w.y >= B.y - m && w.y <= B.y + B.h + m;
/* a townsperson who works in a building with opening hours (iq-m5-083): at work while it is open (at their trade, never
   wandering), closing up at the door when it shuts (putting things away, the shutters), then home (or, of an evening,
   the tavern first); back to work when it opens. Returns where to go, null to stay put, or undefined for the old ways */
export function staffGoal(map, w, o){
  const B = w.work; if (!B || !hoursOf(B) || w.pub) return undefined;
  if (isOpen(B, map.hour)){ w.closing = null;
    if (B.pub && /barkeep|innkeeper|cellar/.test(w.role || '')){ w.anim.work = 'browse'; const q = B.pub.bar; return [q[0] + (Math.random() - .5)*1.2, q[1]]; }      // behind the bar
    const t = tradeGoal(map, w); if (t) return t; w.trade = null; return map.near(B); }
  w.trade = null;
  if (w.closing == null && atB(B, w, 1.5)){ const d = map.doorstep(B) || map.near(B); w.closing = 'up'; w.trade = {at: d, face: {x: B.x + B.w/2, y: B.y + B.h/2}, act: 'rummage', closing: true}; return d; }      // closing up: things put away, the shutters
  if (w.closing === 'up' || w.closing == null){ w.closing = 'gone'; const T0 = (map.bySvc.tavern || []).filter(b => isOpen(b, map.hour)); if (o.evening && !o.night && T0.length && Math.random() < .3) return map.near(T0[Math.floor(Math.random()*T0.length)]); return map.near(w.home) || map.street(w.x, w.y, 20); }
  if (w.home && !atB(w.home, w, .2) && (o.night || !o.evening)) return map.near(w.home);      // home for the night
  return null;
}
/* a member of staff whose building has shut while they are at a task of their trade (iq-m5-132: they worked on past
   closing until the task's time ran out, up to half an hour of the clock, so the shop stood shut with its people still
   in it): the task ends now and closing up begins on the hour */
export const shutNow = (map, w) => !!(w.person && !w.pub && !w.cast && w.work && hoursOf(w.work) && !isOpen(w.work, map.hour));
/* the staff set where they would be by now (the town first seen, or the clock jumped on: a night's sleep, time away):
   at home while their building is shut, at work while it is open; told by the map when the hour jumps */
export function settleStaff(map){
  for (const w of map.walkers.values()){ const B = w.work; if (!w.person || !B || w.pub || !hoursOf(B) || w.cast) continue;
    const open = isOpen(B, map.hour), at = open ? (tradeGoal(map, w) || map.near(B)) : map.near(w.home); if (!at) continue;
    if (w.seated || w.seatGo) map.unseatW(w); w.path = null; w.task = null; w.x = w.px = at[0]; w.y = w.py = at[1]; w.closing = open ? null : 'gone';
    if (open && w.trade) tradeArrive(map, w); else { w.anim.work = null; w.wait = Math.random()*4; } }
}
/* lights inside a building with opening hours: on while it is open, out when it shuts (its lamps, candles, hearth, and
   the glow in its windows, view/world.js b.dark); worked out when the hour turns */
export function lightsHour(map){
  const h = Math.floor(map.hour); if (map._lightH === h) return; map._lightH = h; const d = map.L.d;
  for (const B of map.closed){ if (!B.spec || !hoursOf(B)) continue;
    if (!B._lights){ const inB = (x, y) => x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h; B._lights = (d.props || []).filter(p => p.light && inB(Math.floor(p.x), Math.floor(p.y))); B._olights = (d.olights || []).filter(q => inB(Math.floor(q.x), Math.floor(q.y))); B._fires = ((map.L && map.L.r3) || []).filter(q => q.type === 'smithforge' && inB(q.x, q.y)); }
    const shut = !isOpen(B, map.hour); B.shut = shut; for (const p of B._lights) p.off = shut; for (const q of B._olights) q.shutOff = shut; for (const q of B._fires) q.cold = shut; }
}

/* the townsfolk's own work by their trade (role): what they do and where; ['where', pose, furniture]
   where: work (their building), stall (a round market's), line (a washing line), stage, board, dock (the docks or the
   square), wood (a woodstack), door (the doorstep of their work or home), patrol (the watch's rounds), play (children) */
export const TRADES = [
  [/smith|armourer|fitter|farrier/, 'work', 'pry', ANVIL], [/bellows/, 'work', 'stir', ['iforge', 'brazier']], [/baker/, 'work', 'stir', ['oven', 'breadrack']],
  [/cook|pot-boy/, 'work', 'stir', HEARTH], [/innkeeper|chambermaid/, 'work', 'browse', ['counter', 'f_table', 'dresser']],
  [/trader|stallholder|seller|cloth merchant|tinker|factor/, 'work', 'browse', COUNTER.concat(STALL)], [/apothecary|herb/, 'work', 'browse', ['f_apothecary', 'counter', 'f_desk']],
  [/jeweller|gem/, 'work', 'browse', COUNTER], [/tailor|seamstress/, 'work', 'browse', ['clothtable', 'dressform', 'loom', 'spinwheel', 'counter']], [/moneychanger|counting clerk/, 'work', 'read', ['counter', 'f_desk', 'f_gold']],
  [/priest|acolyte|sister|almoner|verger/, 'work', 'pray', ALTAR.concat(['f_cot'])], [/sexton|gravedigger/, 'work', 'pry', ['grave', 'yew']],
  [/librarian|scholar|copyist|guild clerk|quartermaster|guildmaster/, 'work', 'read', DESK.concat(['f_maptable', 'f_table'])],
  [/ostler|groom/, 'work', 'brush', HORSE], [/arms master|sergeant|fencing tutor|pit fighter/, 'work', 'strike', DUMMY], [/bath|masseu|spa keeper/, 'work', 'browse', ['f_tub', 'f_towels', 'f_massage', 'spapool', 'f_sauna_bench']],
  [/player|juggler|bard/, 'stage', 'cheer', null], [/town crier/, 'board', 'wave', ['noticeboard']], [/washerwoman/, 'line', 'hang', ['washline']],
  [/fisher|net-mender|fishwife|docker|harbourmaster|customs/, 'dock', 'rummage', null], [/woodcutter|farmer|shepherd|beekeeper/, 'wood', 'pry', ['woodstack', 'firewood', 'haystack', 'beehives', 'barrow']],
  [/cobbler|cooper|weaver|rope-maker|tanner|chandler|scribe/, 'door', 'browse', null], [/beggar/, 'door', 'beg', null],
  [/watch|guard|soldier|knight/, 'patrol', 'look', null], [/child|urchin/, 'play', 'cheer', null]
];
export const tradeOf = role => { for (const t of TRADES) if (t[0].test(role || '')) return t; return null; };

/* a building's name as it reads in a sentence: a proper name as it is (The Drowned Lantern, Merrow House), a plain one
   with "the" (the smithy, the training yard, the Highmoor market), a shop by its keeper (the merchant's, the armourer's) */
const SHOP = {Merchant: 'the merchant\'s', Armourer: 'the armourer\'s', Jeweller: 'the jeweller\'s', Tailor: 'the tailor\'s', Apothecary: 'the apothecary\'s'};
export function nameOf(B, map){
  if (!B) return 'the square'; if (B.sq) return 'the square'; const n = B.name || '';
  if (!n) return B.svc === 'market' ? 'the market' : 'the ' + B.svc;
  if (SHOP[n]) return SHOP[n]; if (/^The [a-z]/.test(n)) return 'the' + n.slice(3); if (/^The /.test(n)) return n;      // (the park, the quays; The Drowned Lantern)
  if (map && map.P && n.startsWith(map.P.name + ' ')) return 'the ' + n;
  if (!/[A-Z]/.test(n.slice(1))) return 'the ' + n.charAt(0).toLowerCase() + n.slice(1);
  return n; }
const fill = (s, map, B) => !s ? s : s.replace('{b}', nameOf(B, map)).replace('{p}', map.P.name);
const nearestB = (A, w) => { let b = null, bd = 1e9; for (const q of A){ const d = Math.abs(q.x + q.w/2 - w.x) + Math.abs(q.y + q.h/2 - w.y); if (d < bd){ bd = d; b = q; } } return b; };

/* the activity a hero is set on here now: the life engine's (the Company), else an off-duty one by the hour */
export function actOf(map, w){
  const a = map.life && map.life[w.name]; if (a) return a;
  if (w.company || !map.hour && map.hour !== 0) return null;
  const h = map.hour, k = h >= 22 || h < 7 ? 'night' : h >= 17 ? 'evening' : 'day', L = OFF[k], i = (Math.floor(((map.g && map.g.clock) || 0)/75) + (w.name || '').length) % L.length;
  return {act: L[i], title: null, off: true};
}
/* the performance for an activity: its table entry, else one made from its service (stood at its furniture) */
export function perfFor(act, service, over){
  if (over) return over;
  if (PERF[act]) return PERF[act];
  if (service) return W('stand', service, 'look', 'busy at {b}', 'on the way to {b}', {});
  return W('round', '', 'look', 'about the streets of {p}', null, {});
}
/* business done at a keeper's counter, a desk or a board (iq-m5-196, the user's point 6, 11 Nov: "when heroes are in town for
   a quest they seem to just stand in the quest building forever almost"): the life engine keeps a hero at it an hour or
   more (sim/life.js ACTIVITIES), which is a minute and more of standing still on screen. The business itself takes BIZ
   seconds (the view's); then the rest of the stint is spread over what one does there (LINGER: sat a while, looking
   about, a word with the folk there, watching the smith), each a while (LINGER_FOR seconds), never the same twice running */
export const BIZ = {board: 12, guildhall: 22, bounty: 26, counting: 18, market: 16, browse: 24, haggle: 22, gift: 20, furs: 22, physic: 14, jeweller: 22, bakery: 10,
  almsgiving: 14, confess: 30, blessing: 20, racks: 30, tailor: 34, lodge: 30, nightmarket: 24, temper: 40, masterwork: 50, fitting: 40};
export const LINGER_FOR = [14, 30];
const ANVIL_ACTS = new Set(['temper', 'masterwork', 'fitting']), DRINK_IN = new Set(['inn', 'tavern', 'longhouse', 'taleroom', 'parlour', 'sagahouse', 'fishhall']);
export function lingerOpts(act, svc, P0){ const b = P0.b.join(' ');
  if (ANVIL_ACTS.has(act)) return [['look', W('at', b, 'look', 'watching the smith at work in {b}, the piece on the anvil', null, {at: ANVIL})], ['sit', W('sit', b, 'sit', 'sat on a bench in {b} while the smith works', null, {at: TABLE})], ['talk', W('stand', b, 'talk', 'passing the time with the smith\'s folk in {b} while the work goes on', null, {})]];
  if (act === 'board') return [['read', W('at', b, 'read', 'reading the rest of the notices on {b}', null, {at: ['noticeboard', 'f_sign']})], ['talk', W('stand', b, 'talk', 'talking a notice over with a passer-by at {b}', null, {})], ['look', W('stand', b, 'look', 'watching the street go by beside {b}', null, {})]];
  const pub = DRINK_IN.has(svc);
  return [['sit', W('sit', b, pub ? 'sipsit' : 'talksit', pub ? 'sat over a drink in {b}, the business done' : 'sat a while in {b}, the business done', null, {at: TABLE.concat(['pew', 'f_bench', 'stonebench'])})],
    ['look', W('at', b, 'look', 'looking about {b} while they are there', null, {at: P0.at || []})], ['talk', W('stand', b, 'talk', 'passing the time of day with the folk of {b}', null, {})]];
}
function lingerStart(map, w, a, o){
  const L = w.lingerOf, P0 = perfFor(a.act, a.service), opts = lingerOpts(a.act, a.service || P0.b[0], P0).filter(([k]) => k !== L.last);
  while (opts.length){ const [k, P] = opts.splice(Math.floor(Math.random()*opts.length), 1)[0];
    startPerf(map, w, a, o, null, P); if (!w.pf) continue;
    if (k === 'sit' && !(w.seatGo || w.seated)){ endPerf(map, w); w.pf = null; continue; }      // (no seat free: something else)
    w.pf.act = a.act; w.pf.after = true; w.pf.afterFor = LINGER_FOR[0] + Math.random()*(LINGER_FOR[1] - LINGER_FOR[0]); L.last = k; return true; }
  return false;
}
/* no building for it here (a place the life engine would not send it to): its own words, about the town */
function about(P, a){ return Object.assign({}, P, {how: 'round', b: [], pose: 'look', now: (a.title || 'busy') + ' about {p}', way: null});
}
/* the building it is done in: the activity's own service first, then the table's, the nearest of each kind */
/* work that stands out of doors (the breach, the salvage hoist, the end lamp; sim/newplaces.js): the ground round the
   piece itself serves for the building, its near sides only, once a town */
function outwork(map, type){ const M = map._outw || (map._outw = {}); if (type in M) return M[type]; const o = (map.L.objs || []).find(q => q.type === type), d = map.L.d; if (!o) return (M[type] = null); const w = o.w || 1, h = o.h || 1, cells = [];
  for (let y = o.y; y < o.y + h + 2; y++) for (let x = o.x; x < o.x + w + 2; x++){ const i = y*d.W + x; if (x > 0 && y > 0 && x < d.W && y < d.H && d.tiles[i] === T.FLOOR && !d.block[i]) cells.push([x + .5, y + .5]); }
  return (M[type] = cells.length ? {svc: 'outwork', name: 'the works', ix: o.x, iy: o.y, iw: w + 1, ih: h + 1, x: o.x, y: o.y, w, h, cells} : null); }
function buildingFor(map, w, a, P){
  if (P.out){ const B = outwork(map, P.at[0]); if (B) return B; }
  for (const s of [a.service].concat(P.b)){ if (!s) continue; if (s === 'square') return {svc: 'square', name: 'the square', sq: true, cells: map.squareCells()};
    const A = map.bySvc[s]; if (A && A.length){ const O = A.filter(b => isOpen(b, map.hour)); if (O.length) return nearestB(O, w); } }
  for (const s of [a.service].concat(P.b)){ const A = s && map.bySvc[s]; if (A && A.length) return nearestB(A, w); }      // (all of them shut: the nearest, waited at till it opens)
  return null;
}
/* every prop and thing of the town by the cell it stands on, once (a great city has thousands: spotsAt reads a building's cells) */
function thingGrid(map){ if (map._things) return map._things; const d = map.L.d, G = new Map(), add = q => { const k = q.y*d.W + q.x; let L = G.get(k); if (!L) G.set(k, L = []); L.push(q); };
  for (const p of d.props || []) add({type: p.type, x: Math.floor(p.x), y: Math.floor(p.y), w: 1, h: 1});
  for (const o of (d.objs || []).concat(map.L.objs || [])) add({type: o.type, x: o.x, y: o.y, w: o.w || 1, h: o.h || 1});
  return (map._things = G); }
/* free furniture spots inside B of the given kinds: [{at, face, type}] (beside it, facing it), worked out once a kind */
function spotsAt(map, B, types, shoot){
  if (!B || B.sq || !types) return [];
  const key = (shoot ? 's:' : '') + types.join(','), M = B._pf || (B._pf = {}); if (M[key]) return M[key];
  const d = map.L.d, inB = (x, y) => x >= B.ix && x < B.ix + B.iw && y >= B.iy && y < B.iy + B.ih, out = [];
  const free = (x, y) => { const i = Math.floor(y)*d.W + Math.floor(x); return inB(Math.floor(x), Math.floor(y)) && d.tiles[i] === T.FLOOR && !d.block[i]; };
  const G = thingGrid(map), things = []; for (let y = B.iy; y < B.iy + B.ih; y++) for (let x = B.ix; x < B.ix + B.iw; x++){ const L = G.get(y*d.W + x); if (L) for (const q of L) if (types.includes(q.type)) things.push(q); }
  const seen = new Set();
  for (const q of things){ const dirs = shoot ? [[-3, 0], [0, -3], [-3, -1], [-2, -2], [-4, 0], [0, -4]] : [[0, q.h], [q.w, 0], [q.w, q.h - 1], [q.w - 1, q.h], [-1, 0], [0, -1]], n0 = out.length;
    for (const [dx, dy] of dirs){ const x = q.x + dx, y = q.y + dy, k = x + ',' + y; if (!shoot && (dx < 0 || dy < 0) && out.length > n0) break;      // (behind it only when no near side is free: seen at work, iq-m5-161)
      if (seen.has(k) || !free(x, y)) continue; seen.add(k); const at = [x + .5, y + .5], face = shoot ? {x: q.x + q.w/2, y: q.y + q.h/2} : nearCell(q, at); out.push({at, face, type: q.type, lean: shoot ? null : leanOf(at, face)}); if (shoot) break; } }      // (every free side of it: two at an anvil, the smith and the one waiting on it)
  return (M[key] = out);
}
/* the middle of the cell of a thing (q: x, y, w, h) nearest a point: what a user beside a long thing (a stall, a bench, a trough) turns to and reaches (iq-m5-155) */
export const nearCell = (q, at) => ({x: Math.max(q.x, Math.min(q.x + (q.w || 1) - 1, Math.floor(at[0]))) + .5, y: Math.max(q.y, Math.min(q.y + (q.h || 1) - 1, Math.floor(at[1]))) + .5});
/* the spots in use (a performance's, a task's, a trade's): a great city has a thousand people */
function usedSpots(map){ if (map._used && map.clock - map._usedAt < .5) return map._used;      /* (gathered afresh twice a second; a spot taken meanwhile is added as it is taken) */ const used = map._used || (map._used = new Set()); used.clear(); map._usedAt = map.clock;
  for (const q of map.walkers.values()){ const s = q.pf && q.pf.spot || q.task; if (s && s.at) used.add(s.at.join()); if (q.trade && q.trade.at) used.add(q.trade.at.join()); } return used; }
const claim = (map, s) => { if (s && s.at && map._used) map._used.add(s.at.join()); };
/* a spot no one else is using (a hero's or a townsperson's performance, or anyone standing on it) */
function freeSpot(map, w, S, order){
  const used = usedSpots(map), mine = new Set([w.pf && w.pf.spot, w.task, w.trade].filter(q => q && q.at).map(q => q.at.join()));
  const open = S.filter(s => { const k = s.at.join(); return !used.has(k) || mine.has(k); }); if (!open.length) return null;
  let best = null, bd = 1e9; for (const s of open){ const r = order ? Math.max(0, order.indexOf(s.type)) : 0, dd = Math.abs(s.at[0] - w.x) + Math.abs(s.at[1] - w.y) + Math.random()*3 + r*8; if (dd < bd){ bd = dd; best = s; } } return best;      // (the first kinds first: the altar before a pew)
}
/* a free cell inside B (or the square) to stand at, facing its middle */
function standIn(map, w, B){
  const cells = B && B.cells && B.cells.length ? B.cells : map.squareCells(); if (!cells.length) return null;
  const U = usedSpots(map), used = new Set([...U].map(k => k.split(',').map(v => Math.floor(+v)).join())), mine = w.pf && w.pf.spot ? w.pf.spot.at.map(Math.floor).join() : null; if (mine) used.delete(mine);
  const pick = []; for (let t = 0; t < 10; t++) pick.push(cells[Math.floor(Math.random()*cells.length)]); pick.sort((p, q) => Math.abs(p[0] - w.x) + Math.abs(p[1] - w.y) - Math.abs(q[0] - w.x) - Math.abs(q[1] - w.y));      // (the nearer side of a great park or quay)
  for (const c of pick){ if (!used.has(c.map(Math.floor).join())){ const cx = B && !B.sq ? B.x + B.w/2 : c[0] + 1, cy = B && !B.sq ? B.y + B.h/2 : c[1] + 1; return {at: c.slice(), face: {x: cx, y: cy}}; } }
  return null;
}
/* the way into B for w: its door, or (an open place: a quay, a park, a market) its nearer side */
function entry(map, B, w){ if (!B || B.sq || B.out && B.out.length) return map.doorstep(B) || map.near(B); const C = B.cells || []; if (!C.length) return map.near(B);
  let best = null, bd = 1e9; for (let t = 0; t < 14; t++){ const c = C[Math.floor(Math.random()*C.length)], dd = Math.abs(c[0] - w.x) + Math.abs(c[1] - w.y); if (dd < bd){ bd = dd; best = c; } } return best.slice(); }
/* walk w to (x, y): along the streets when near the camera, else simply there */
function walkTo(map, w, at){
  if (!at) return false; w.seatGo = w.seatGo || null;
  if (Math.hypot(at[0] - w.x, at[1] - w.y) < .3){ w.path = null; return false; }
  if (map.inWin(w.x, w.y, 12) || map.inWin(at[0], at[1], 12)){ const p = findPath(map.L.d, w.x, w.y, at[0], at[1], wayDry(map)); if (p){ w.path = p; return true; } }
  w.x = w.px = at[0]; w.y = w.py = at[1]; w.path = null; return false;
}

/* ------------------------------------------------------------------ the heroes */
/* the hero's performance each tick: started when it has none (or its activity changed), walked to, then done for as long as
   the activity lasts. Returns true when it has seen to the hero this tick (the map's own walking does the rest). Leaves
   the lodging at night (sleep), the Long Hunt's going (away), a happening (cast) and the wounded's rest to the map */
export function perfStep(map, w, dt, o){
  if (!w.hero) return false;
  if (w.cast){ if (w.pf){ w.pf.keeper && (w.pf.keeper.attend = null); w.pf = null; w.task = null; } return false; }      // caught up in a happening: it moves them
  if (w.upstairs || w.bedAt) return false;
  const a = w.hurt ? {act: 'rest', title: 'resting a wound'} : actOf(map, w);
  if (!a || a.act === 'sleep'){ if (w.pf) endPerf(map, w); return false; }
  if (w.pf && w.pf.act !== a.act) endPerf(map, w);
  if (w.pf && w.pf.P.here && w.pf.now !== w.pf.P.here && map.stage && Math.random() < dt/2 && massOf(map.stage, a.act)) endPerf(map, w);      // (begun since they set off: over to where it is)
  if (w.pf && !w.pf.ending && (w.pf.sheltered && !o.shelter || w.pf.outdoor && o.shelter)) endPerf(map, w);      // the rain come on, or passed
  if (w.glide || w.seatGo && w.path && w.path.length) return false;
  if (w.pf && w.pf.ending){ if (w.seated){ return false; } w.pf = null; }
  if (w.path && w.path.length) return false;      // walking there (or on a round): the map walks them, arrive() says when
  if (!w.pf){ startPerf(map, w, a, o); return true; }
  const pf = w.pf; pf.t += dt;
  if (pf.state === 'go'){ beginPerf(map, w); return true; }      // (got there without a path: simply there)
  if (pf.state === 'wait'){ if (pf.t > (pf.shut ? 20 : 2.5) + Math.random()*2){ const was = pf.spot; w.pf = null; startPerf(map, w, a, o, was); } return true; }
  if (w.task) map.doTask(w, dt);
  // the business done (iq-m5-196, the user's point 6): a word at the counter or the board, then the rest of the stint
  // spread naturally (sat a while, looking about, a word with the folk there), never stood at the counter for an hour
  { const biz = BIZ[pf.act]; if (biz && pf.state === 'do' && (pf.after ? pf.t > pf.afterFor : pf.t > biz)){ if (!pf.after) w.lingerOf = {act: pf.act, from: a.from, last: null}; endPerf(map, w); if (!w.pf) startPerf(map, w, a, o); return true; } }
  if (pf.legs && pf.t > pf.pause){ nextLeg(map, w); return true; }
  if (pf.P.hop && pf.t > pf.P.hop && Math.random() < dt/4){ const keep = pf.act; endPerf(map, w); w.pf = null; startPerf(map, w, a, o); if (w.pf) w.pf.act = keep; }      // market day: on to another stall now and then
  return true;
}
const heroOf = (map, w) => (map.g && map.g.heroes && map.g.heroes[w.name]) || (w.cls ? {cls: w.cls} : null);
function startPerf(map, w, a, o, avoid, over){
  if (!over && BIZ[a.act] && w.lingerOf && w.lingerOf.act === a.act && w.lingerOf.from === a.from){ if (lingerStart(map, w, a, o)) return; }
  if (!over) w.lingerOf = null;      // (a new stint: the business first)
  w.anim.work = null; w.anim.atk = 0;
  const P = over ? over : kitFit(perfFor(a.act, a.service), a.act, heroOf(map, w)), pf = {act: a.act, P, t: 0, state: 'go', pose: P.pose, now: P.now, way: P.way, B: null, spot: null}; w.pf = pf; w.task = null; w.next = null;
  if (w.seated || w.seatGo){ map.unseatW(w); }
  w.dance = 0;
  // heavy rain (the weather engine's shelter): nothing out in the open; under a roof till it passes, and the card says so
  const open = P.how === 'round' || P.how === 'haul' || P.how === 'stand' && !(map.bySvc[P.b[0]] || []).some(b => b.spec) || P.out || P.how === 'at' && !(map.bySvc[a.service || P.b[0]] || []).some(b => b.spec); pf.outdoor = open && !over;
  if (o && o.shelter && open && !over){ w.pf = null; startPerf(map, w, {act: a.act, service: null}, o, null, PERF.shelter); if (w.pf){ w.pf.act = a.act; w.pf.sheltered = true; } return; }
  const H = P.here && !over && map.stage && placeAt(map.stage, a.act, w); if (H){ pf.now = P.here; pf.spot = H; walkTo(map, w, H.at) || map.arrive(w); return; }      // the happening itself, where it is (view/eventcrowd.js), a place among the crowd
  const B = P.how === 'gate' || P.how === 'round' && !P.b.length ? null : buildingFor(map, w, a, P); pf.B = B;
  if (!B && P.how !== 'gate' && P.how !== 'round'){ pf.P = about(P, a); pf.pose = 'look'; pf.now = pf.P.now; pf.way = null; roundStart(map, w, null); return; }
  if (P.how === 'gate'){ const gt = map.L.gate; pf.spot = {at: gt.slice(), face: {x: gt[0], y: gt[1] + 1}}; walkTo(map, w, gt) || map.arrive(w); return; }
  if (P.how === 'round' || !B && P.how !== 'gate'){ roundStart(map, w, B); return; }
  if (P.how === 'haul'){ haulStart(map, w, B); return; }
  if (P.how === 'into'){ const d = entry(map, B, w); pf.spot = {at: d, face: {x: B.x + B.w/2, y: B.y + B.h/2}}; walkTo(map, w, d) || map.arrive(w); return; }
  if (P.dance && (o.night || o.evening) && B.pub && B.pub.dance.length && Math.random() < .5){ const at = B.pub.dance[Math.floor(Math.random()*B.pub.dance.length)].slice(); pf.spot = {at, face: {x: at[0] + 1, y: at[1]}}; pf.pose = 'dance'; pf.now = 'dancing in the common room of {b}'; walkTo(map, w, at) || map.arrive(w); return; }
  if (P.how === 'sit'){ const st = map.seatIn(w, B); if (st){ w.sitWork = P.pose; pf.spot = {at: st, seat: w.seatGo}; walkTo(map, w, st) || map.arrive(w); return; } }
  // stood at the furniture (a sitter with no seat free stands at the table instead)
  let pose = P.how === 'sit' ? STOOD[P.pose] || 'look' : P.pose, types = P.at, now = P.now;
  let S = P.how === 'stand' ? null : spotsAt(map, B, types, pose === 'shoot');
  let sp = S && freeSpot(map, w, S, types);
  if (!sp && P.alt){ const S2 = spotsAt(map, B, P.alt.at, P.alt.pose === 'shoot'), q = freeSpot(map, w, S2); if (q){ sp = q; pose = P.alt.pose; now = P.alt.now; } }
  if (!sp && P.how === 'sit' && S && S.length){ pf.state = 'wait'; }
  if (!sp && (P.how === 'stand' || !S || !S.length)) sp = standIn(map, w, B);
  if (!B.sq && !isOpen(B, map.hour)) sp = null, pf.shut = true;      // shut: waiting by its door till it opens
  if (!sp){ const d = entry(map, B, w); pf.state = 'wait'; pf.spot = {at: d, face: {x: B.x + B.w/2, y: B.y + B.h/2}}; pf.pose = 'look'; walkTo(map, w, d) || beginPerf(map, w); return; }      // all taken: waiting by the door for a turn
  if (pf.state === 'wait'){ pf.state = 'go'; }
  if (P.byType && sp.type && P.byType[sp.type]) now = P.byType[sp.type];      // (the words for the very thing they are at: a pew, not the altar)
  pf.spot = sp; pf.pose = pose; pf.now = now; claim(map, sp);
  walkTo(map, w, sp.at) || map.arrive(w);
}
/* there: doing it */
export function beginPerf(map, w){
  const pf = w.pf; if (!pf) return false;
  if (pf.state === 'wait'){ w.anim.work = 'look'; faceTo(w, pf.spot && pf.spot.face); return true; }
  pf.state = 'do'; pf.t = 0; const P = pf.P;
  if (P.how === 'gate'){ w.outOfTown = true; w.away = true; return true; }
  if (P.how === 'into'){ w.inBld = pf.B; w.away = true; return true; }
  if (pf.legs){ pf.there = true; pf.pause = pf.legPause(); w.anim.work = pf.pose; faceTo(w, pf.spot && pf.spot.face); if (pf.haul) haulBeat(w); return true; }
  if (pf.pose === 'dance'){ w.dance = 1; w.anim.work = null; return true; }
  if (w.seated) return true;      // (sat: seating.js has set the pose)
  const short = Math.hypot(w.x - pf.spot.at[0], w.y - pf.spot.at[1]) < 1.8;      // (stopped a step short (view/crowd.js near, stuck), someone on the very spot: done from where they stand)
  w.task = {at: short ? [w.x, w.y] : pf.spot.at, face: pf.spot.face, act: pf.pose, doing: null, type: pf.spot.type, lean: short ? leanOf([w.x, w.y], pf.spot.face) : pf.spot.lean}; faceTo(w, pf.spot.face); noteUse(pf.spot.type, 'hero');
  if (P.keeper) attend(map, w, pf);
  if (P.solo && !pf.keeper){ pf.pose = P.solo.pose; pf.now = P.solo.now; w.task.act = pf.pose; }      // nobody to do it for them: they do it themselves, and the card says so
  return true;
}
/* leaving it: up from the seat, the keeper let go */
export function endPerf(map, w){
  const pf = w.pf; if (!pf) return;
  if (pf.keeper){ const q = pf.keeper; if (q.attend === w){ q.attend = null; q.task = null; q.anim.work = null; q.wait = 0; } }
  w.task = null; w.anim.work = null; w.dance = 0; w.path = null;
  if (w.outOfTown && pf.P.how === 'gate'){ w.outOfTown = false; w.away = false; const gt = map.L.gate; w.x = w.px = gt[0]; w.y = w.py = gt[1]; }
  if (w.inBld){ const d = map.doorstep(w.inBld); w.inBld = null; w.away = false; if (d){ w.x = w.px = d[0]; w.y = w.py = d[1]; } }
  if (w.seated){ map.riseW(w); pf.ending = true; return; }
  if (w.seatGo) map.unseatW(w);
  w.pf = null;
}
const faceTo = (w, f) => { if (f) w.facing = (f.x - w.x - (f.y - w.y)) >= 0 ? 1 : -1; };

/* a round of the town: three or four sights (the square, a temple's steps, the market, a garden, the gate), a pause at each */
function roundStart(map, w, B){
  const pf = w.pf, L = map.L, pts = [], add = p => { if (p) pts.push(p); };
  if (B && !B.sq && B.cells && B.cells.length){ for (let k = 0; k < 3; k++) add(B.cells[Math.floor(Math.random()*B.cells.length)].slice()); pts.sort((p, q) => Math.abs(p[0] - w.x) + Math.abs(p[1] - w.y) - Math.abs(q[0] - w.x) - Math.abs(q[1] - w.y)); }      // (in by the nearer side)
  else { const sq = map.squareCells(); if (sq.length) add(sq[Math.floor(Math.random()*sq.length)].slice());
    for (const s of ['temple', 'market', 'gardens', 'inn', 'smithy', 'guild', 'board']){ const A = map.bySvc[s]; if (A && A.length && Math.random() < .55){ const b = A[Math.floor(Math.random()*A.length)]; add(map.doorstep(b) || map.near(b)); } }
    if (pts.length < 3) add(map.street(w.x, w.y, 20)); if (pts.length < 3) add(map.street(w.x, w.y, 30)); }
  pf.legs = pts.slice(0, 4); pf.leg = 0; pf.legPause = () => 5 + Math.random()*7; pf.state = 'go';
  pf.spot = {at: pf.legs[0], face: {x: pf.legs[0][0] + 1, y: pf.legs[0][1] + 1}}; walkTo(map, w, pf.legs[0]) || map.arrive(w);
}
function nextLeg(map, w){
  const pf = w.pf; pf.leg = (pf.leg + 1) % pf.legs.length; pf.t = 0; w.anim.work = pf.haul ? (pf.loaded ? 'sack' : null) : null; w.task = null;
  const at = pf.legs[pf.leg]; pf.spot = {at, face: {x: at[0] + (pf.haul ? 0 : 1), y: at[1] + 1}}; pf.state = 'go';
  if (pf.haul) pf.loaded = !pf.loaded, w.anim.work = pf.loaded ? 'sack' : null;
  walkTo(map, w, at) || map.arrive(w);
}
/* to and fro with a load: a pile in or by the building, a drop at another door (or a cart) nearby */
function haulStart(map, w, B){
  const pf = w.pf, a = B && !B.sq ? entry(map, B, w) : (map.squareCells()[0] || map.L.square).slice();
  let b = null; for (const s of ['tradepost', 'market', 'docks', 'inn', 'tavern', 'stables', 'bakery', 'smithy']){ const A = (map.bySvc[s] || []).filter(q => q !== B); if (A.length){ const q = nearestB(A, {x: a[0], y: a[1]}); if (Math.abs(q.x - a[0]) + Math.abs(q.y - a[1]) < 26){ b = map.doorstep(q); break; } } }
  if (!b) b = map.street(a[0], a[1], 10) || a;
  pf.legs = [a, b]; pf.leg = 0; pf.haul = true; pf.loaded = false; pf.legPause = () => 1.6 + Math.random()*1.4; pf.state = 'go';
  pf.spot = {at: a, face: {x: a[0], y: a[1] + 1}}; walkTo(map, w, a) || map.arrive(w);
}
function haulBeat(w){ w.anim.work = 'rummage'; }

/* where the keeper stands to serve a hero at a piece of furniture f (iq-m5-192): across it from the hero; where that is
   wall (a counter against the wall) at one of its ends, on the far side of the line through it, facing the hero over its
   corner; beside the hero only when neither is free. Returns [x, y] with .how ('across', 'end' or 'beside'), or null */
export function keeperSpot(d, w, f){
  const ux = f.x - w.x, uy = f.y - w.y, l = Math.hypot(ux, uy) || 1, nx = ux/l, ny = uy/l, free = (x, y) => { if (x < 0 || y < 0 || x >= d.W || y >= d.H) return false; const i = Math.floor(y)*d.W + Math.floor(x); return d.tiles[i] === T.FLOOR && !d.block[i]; };
  const mark = (x, y, how) => { const a = [x, y]; a.how = how; return a; };
  for (const k of [1.1, .9, 1.4]){ const x = f.x + nx*k*.8, y = f.y + ny*k*.8; if (free(x, y)) return mark(x, y, 'across'); }
  for (const [s, b] of [[1.1, .35], [-1.1, .35], [1.1, 0], [-1.1, 0], [1.9, .35], [-1.9, .35], [1.9, 0], [-1.9, 0]]){      // the ends, along the piece, a touch beyond its line
    const x = f.x - ny*s + nx*b, y = f.y + nx*s + ny*b; if (free(x, y) && Math.hypot(x - w.x, y - w.y) > .9) return mark(x, y, 'end'); }
  const x = w.x - uy/l*1.1, y = w.y + ux/l*1.1; return free(x, y) ? mark(x, y, 'beside') : null; }
/* the building's own keeper comes to serve: across the furniture from the hero, facing them, at their trade's motion */
function attend(map, w, pf){
  const B = pf.B, re = B && KEEP[B.svc]; if (!re) return;
  let q = null, bd = 1e9; for (const p of map.walkers.values()){ if (!p.person || p.cast || p.attend || p.away || !re.test(p.role || '') || p.work !== B && !(B.round && p.stall)) continue; const dd = Math.abs(p.x - w.x) + Math.abs(p.y - w.y); if (dd < bd){ bd = dd; q = p; } }
  if (!q || bd > 40) return;
  if (!pf.spot || !pf.spot.face) return;
  const at = keeperSpot(map.L.d, w, pf.spot.face); if (!at) return;
  if (map.seats && (q.seated || q.seatGo)) map.unseatW(q);
  q.attend = w; q.trade = null; q.task = null; pf.keeper = q; q.wait = 1e9; q.anim.work = null;
  const pose = pf.P.keeper === 'pry' ? 'pry' : pf.P.keeper === 'serve' ? 'serve' : 'talk';
  q.attendTask = {at, face: {x: w.x, y: w.y}, act: pose};
  if (!walkTo(map, q, at)){ q.task = q.attendTask; }
}
/* a keeper whose hero has gone (left the town, moved on to something else) goes back to its own work */
export function keeperStep(map, q){ const w = q.attend; if (w && map.walkers.get(w.id) === w && w.pf && w.pf.keeper === q) return false;
  q.attend = null; q.attendTask = null; q.task = null; q.anim.work = null; q.wait = 0; return true; }
/* a keeper arriving where it was called */
export function attendArrive(map, q){ if (!q.attend || !q.attendTask) return false; q.task = Object.assign({}, q.attendTask, {face: {x: q.attend.x, y: q.attend.y}}); return true; }

/* the card's words now: on the way, waiting for a place, or doing it */
export function perfWords(map, w){
  const pf = w.pf; if (!pf) return null;
  // (a round or a haul: its own words once there, the way's before; iq-m5-196, the user's point 9: never "on the way" once
  // there, in the building or a step or two from the spot, only the last steps to the table or the counter left)
  const go = pf.state === 'go' && (!pf.legs || !pf.there) && w.path && w.path.length && !arrived(w, pf);
  const s = pf.state === 'wait' ? (pf.shut ? 'waiting for {b} to open' : `waiting for a free place at {b}`) : go ? pf.way || pf.now : pf.now;
  return fill(s, map, pf.B);
}
/* already there: inside the building it is done in, or within a couple of steps of its spot */
export const arrived = (w, pf) => !!(pf && ((pf.B && !pf.B.sq && pf.B.cells && inside(pf.B, w) && !(pf.P && (pf.P.how === 'into' || pf.P.how === 'gate'))) || (pf.spot && pf.spot.at && !pf.legs && Math.hypot(w.x - pf.spot.at[0], w.y - pf.spot.at[1]) < 2.2)));
/* what is seen matches the words (for the policing, tools/police/townlife.mjs): 'go' walking there, 'wait' waiting by its
   door, 'do' at its place in its pose, or null (not doing what the card says) */
export function perfSeen(map, w){
  const pf = w.pf; if (!pf) return null;
  if (pf.state === 'wait') return w.anim.work === 'look' || w.path && w.path.length ? 'wait' : null;
  if (pf.state === 'go') return w.path && w.path.length || w.glide ? 'go' : null;
  const P = pf.P;
  if (P.how === 'gate') return w.outOfTown ? 'do' : null;
  if (P.how === 'into') return w.inBld && w.away ? 'do' : null;
  if (pf.legs) return w.path && w.path.length || (w.anim.work === pf.pose || pf.haul && w.anim.work === 'rummage') ? 'do' : null;
  if (pf.pose === 'dance') return w.dance > 0 ? 'do' : null;
  if (w.seated) return SIT_WORK.has(w.anim.work) && (!pf.B || pf.B.sq || inside(pf.B, w)) ? 'do' : null;
  if (!w.task || Math.hypot(w.x - w.task.at[0], w.y - w.task.at[1]) > .9) return null;
  const strike = pf.pose === 'strike' || pf.pose === 'shoot';
  return (strike ? (w.task.act === pf.pose) : w.anim.work === pf.pose || w.task.act === pf.pose && (w.anim.work === pf.pose || w.anim.work == null && pf.pose === 'pray')) ? 'do' : null;
}
const inside = (B, w) => w.x >= B.x - .5 && w.x <= B.x + B.w + .5 && w.y >= B.y - .5 && w.y <= B.y + B.h + .5;

/* ------------------------------------------------------------------ the townsfolk */
/* where a townsperson goes to do their trade by day ([x, y] and w.trade set), or null for their old ways */
export function tradeGoal(map, w){
  const T0 = tradeOf(w.role); w.trade = null; if (!T0) return null;
  const [, where, pose, types] = T0, d = map.L.d;
  let sp = null;
  if (where === 'work' && w.work){ const T1 = tradeKinds(T0, w.role), S0 = spotsAt(map, w.work, T1, pose === 'shoot'), S = S0.length > 1 && w.lastUse ? S0.filter(q => q.type !== w.lastUse).concat(S0.length > 3 ? [] : S0) : S0; sp = S.length ? freeSpot(map, w, S) : null; if (!sp && w.work.round && w.stall) sp = {at: map.atStall(w.stall), face: {x: w.stall.front[0], y: w.stall.front[1]}}; }
  else if (where === 'stage' || where === 'board'){ const A = map.bySvc[where]; const B = A && A.length ? nearestB(A, w) : null; const S = B ? spotsAt(map, B, types || ['f_bench', 'stonebench', 'f_standard'], false) : []; sp = S.length ? freeSpot(map, w, S) : B ? standIn(map, w, B) : null; }
  else if (where === 'line' || where === 'wood'){ const objs = map.objsOf(types); let best = null, bd = 1e9; for (const o of objs){ const dd = Math.abs(o.x - w.x) + Math.abs(o.y - w.y) + Math.random()*8; if (dd < bd && dd < 60){ bd = dd; best = o; } }
    if (best){ for (const [dx, dy] of [[0, best.h || 1], [best.w || 1, 0], [-1, 0], [0, -1]]){ const x = best.x + dx, y = best.y + dy, i = y*d.W + x; if (x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[i] === T.FLOOR && !d.block[i]){ const at = [x + .5, y + .5], face = nearCell(best, at); sp = {at, face, type: best.type, lean: leanOf(at, face)}; break; } } } }
  else if (where === 'dock'){ const A = map.bySvc.docks || map.bySvc.fishmarket; const B = A && A.length ? nearestB(A, w) : null; if (B) sp = standIn(map, w, B); }
  else if (where === 'door'){ const b = w.work || w.home; const at = b ? map.doorstep(b) : null; if (at) sp = {at, face: {x: at[0] + .7, y: at[1] + .7}}; }
  else if (where === 'patrol'){ const dr = drillGoal(map, w); if (dr) return dr; const at = map.street(w.x, w.y, 24); if (at){ w.trade = {at, face: {x: at[0] + 1, y: at[1]}, act: pose, patrol: true}; return at; } return null; }
  else if (where === 'play'){ const c = map.squareCells(); if (!c.length) return null; const near = c.filter(p => Math.abs(p[0] - w.x) + Math.abs(p[1] - w.y) < 5), at = (near.length ? near : c)[Math.floor(Math.random()*(near.length || c.length))].slice(); w.speed = 2.2; w.trade = {at, face: {x: at[0] + 1, y: at[1]}, act: pose, play: true}; return at; }
  if (!sp) return null;
  w.trade = {at: sp.at, face: sp.face, act: (sp.type && USES[sp.type] && !/^(strike|shoot)$/.test(pose) ? poseOf(sp.type) : sp.type && BEDS[sp.type] ? 'bandage' : null) || pose, type: sp.type, lean: sp.lean}; claim(map, sp); return sp.at.slice();
}
/* a townsperson arriving at their trade's place: at it for a while, facing it */
export function tradeArrive(map, w){
  const t = w.trade; if (!t) return false;
  if (t.play){ w.anim.work = Math.random() < .5 ? 'cheer' : null; w.wait = .8 + Math.random()*2.2; return true; }      // a game of tag: a hop, then off again
  if (t.patrol){ w.anim.work = 'look'; faceTo(w, t.face); w.wait = 3 + Math.random()*5; return true; }      // a pause on the watch's round, looking about
  w.task = {at: t.at, face: t.face, act: t.act, type: t.type, lean: t.lean}; faceTo(w, t.face); if (t.type){ w.lastUse = t.type; noteUse(t.type, t.chore ? 'folk' : t.drill ? 'watch' : 'staff'); }
  if (t.mate){ const q = t.mate, still = !q.away && !q.cast && !q.task && !q.seated && !(q.path && q.path.length) && Math.hypot(q.x - w.x, q.y - w.y) < 2.2; w.wait = t.dur[0] + Math.random()*(t.dur[1] - t.dur[0]);
    if (still){ q.trade = {at: [q.x, q.y], face: {x: w.x, y: w.y}, act: 'talk', mate: w, dur: t.dur}; q.task = {at: [q.x, q.y], face: q.trade.face, act: 'talk'}; faceTo(q, q.trade.face); q.wait = w.wait + Math.random()*2; } else { w.task = null; w.anim.work = 'look'; w.wait = 2 + Math.random()*3; } return true; }      // a word together (they have gone on: a look about, then on too)
  if (t.dur){ w.wait = t.dur[0] + Math.random()*(t.dur[1] - t.dur[0]); return true; }
  w.wait = t.closing ? 4 + Math.random()*4 : t.chore ? 8 + Math.random()*12 : t.drill ? DRILL_USE.dur[0] + Math.random()*(DRILL_USE.dur[1] - DRILL_USE.dur[0]) : 14 + Math.random()*26; return true;
}

/* the watch at drill (iq-m5-161, the user, 7 Nov: "training dummies, the tilt rail and the heralds' board used by heroes
   and the town watch; guards practise at them, ordinary townsfolk leave them alone"): a watchman, a gate guard or the
   watch captain on their rounds by day now and then (p, each time a round's pause ends) goes to the nearest of these
   within R cells, where its building is open, and drills at the dummy or along the rail for a while (dur, seconds), or
   reads the champions' names on the heralds' board, then takes up the round again. Nobody else in the town goes to
   them (they are not errands, src/world/uses.js FOLK) */
export const DRILL_USE = {kinds: ['dummy', 'f_dummy', 'tiltrail', 'heraldboard'], p: .16, hours: [8, 19], R: 90, dur: [16, 40]};
function drillSpots(map){
  if (map._drill) return map._drill; const d = map.L.d, out = [], seen = new Set();
  const add = (t, model) => { if (!DRILL_USE.kinds.includes(t.type)) return; const i = Math.floor(t.y)*d.W + Math.floor(t.x), own = map.owner ? map.owner[i] : -1, k = t.type + ':' + i; if (seen.has(k)) return; seen.add(k);
    const free = (x, y) => { if (x < 0 || y < 0 || x >= d.W || y >= d.H) return false; const j = y*d.W + x; return d.tiles[j] === T.FLOOR && !d.block[j] && (!map.owner || map.owner[j] === own); };
    const S = useSpots(t, free, model); if (S.length) out.push({type: t.type, x: Math.floor(t.x), y: Math.floor(t.y), S, B: own >= 0 && map.L.bld ? map.L.bld[own] : null}); };
  for (const p of d.props || []) add(p, false); for (const o of (d.objs || []).concat(map.L.objs || [])) add(o, true);
  return (map._drill = out); }
export function drillGoal(map, w){
  const h = map.hour; if (h == null || h < DRILL_USE.hours[0] || h >= DRILL_USE.hours[1] || !(map.drillBias || Math.random() < DRILL_USE.p)) return null;
  const used = usedSpots(map); let best = null, bd = 1e9;
  for (const q of drillSpots(map)){ if (q.B && !isOpen(q.B, h)) continue; const dd = Math.abs(q.x - w.x) + Math.abs(q.y - w.y) + Math.random()*6; if (dd > DRILL_USE.R*(map.drillBias ? 3 : 1) || dd >= bd) continue; const sp = q.S.find(s => !used.has(s.at.join())); if (sp){ best = sp; bd = dd; } }
  if (!best) return null; const pose = USES[best.type].pose;
  w.trade = {at: best.at, face: best.face, act: pose, type: best.type, lean: best.lean, drill: true}; claim(map, best); return best.at.slice(); }

/* ------------------------------------------------------------------ the passers-by (iq-m5-436, the living world) */
/* A town's nameless people have errands (they walked from one bit of open ground to the next all day): a seller keeps
   behind an open stall and calls its wares, a shopper looks its goods over, water is wound up, a log split, somebody sits
   down, two stop for a word, a child runs about; so most are at something when seen, and a person at something costs less
   than one walking. They live somewhere: home by their own door at their own hour, and out by it again. PASS: the share of
   each errand (shop, chore, seat, word), the rest a stroll and a look about; how long a word lasts and a seller's turn */
export const PASS = {shop: .3, chore: .34, seat: .12, word: .16, child: .6, talk: [9, 26], sell: [16, 44], reach: 26, back: .7, by: 8};      /* (back, by: an errand done more than so many cells from their square, most turn back to it: the square is where a town is, never thinner for people having things to do) */
const out_ = map => { const d = map.L.d; return (x, y) => { if (x < 0 || y < 0 || x >= d.W || y >= d.H) return false; const i = y*d.W + x; return d.tiles[i] === T.FLOOR && !d.block[i] && !(map.owner && map.owner[i] >= 0 && map.L.bld[map.owner[i]] && map.L.bld[map.owner[i]].spec); }; };
/* the open stalls round the square, each with the ground in front of it and its seller's place behind the counter; the
   passers-by who keep one (as many as there are stalls, at most PASS_SELL of them, those FEWER keeps first) */
const PASS_SELL = .4;
export function openStalls(map){
  if (map._open) return map._open; const L = map.L, free = out_(map), m = L.market, own = new Map(), out = map._open = [];
  for (const s of [...(L.round ? L.round.stalls : []), ...(L.span ? L.span.stalls : [])]) if (s.o) own.set(s.o, s);
  for (const o of (L.objs || [])){ const u = USES[o.type]; if (o.in || !u || u.pose !== 'browse') continue; const mine = own.get(o);
    if (!mine && !(m && o.x > m.x - 5 && o.y > m.y - 5 && o.x < m.x + m.w + 4 && o.y < m.y + m.h + 4)) continue;
    const S = useSpots(o, free, true); if (!S.length) continue; const cx = o.x + (o.w || 1)/2, cy = o.y + (o.h || 1)/2, f = S[S.length >> 1];
    let back = mine && mine.back; if (!back){ const x = Math.floor(2*cx - f.at[0]), y = Math.floor(2*cy - f.at[1]); if (free(x, y)) back = [x + .5, y + .5]; }
    out.push({o, S, back: back || null, face: {x: f.at[0], y: f.at[1]}, mid: {x: cx, y: cy}}); }
  const keep = out.filter(s => s.back), C = [...map.walkers.values()].filter(w => w.crowd && !w.sq), k = w => +String(w.id).slice(2);
  for (const w of C) if (w.stall){ const s = keep.find(q => !q.w && Math.hypot(q.back[0] - w.stall.back[0], q.back[1] - w.stall.back[1]) < .1); if (s){ s.w = w; w.sell = s; } }
  let n = Math.round(C.length*PASS_SELL) - C.filter(w => w.sell).length;
  for (const w of C.filter(q => !q.stall && !/child/.test(q.layers[0])).sort((a, b) => k(a) % 3 - k(b) % 3 || k(a) - k(b))){ const s = keep.find(q => !q.w); if (!s || n-- <= 0) break; s.w = w; w.sell = s; w.role = 'trader'; }
  return out; }
/* where a passer-by goes next by day ([x, y], and w.trade what they do there), or null for a stroll */
export function passGoal(map, w){
  const stalls = openStalls(map), full = map.full(), child = /child/.test(w.layers[0]), used = usedSpots(map); w.trade = null;
  if (w.sell){ const s = w.sell, r = Math.random(); w.trade = {at: s.back, face: s.face, act: r < .45 ? 'browse' : r < .75 ? 'look' : r < .9 ? 'rummage' : 'point', dur: PASS.sell, lean: r < .45 || r >= .75 && r < .9 ? leanOf(s.back, s.mid) : null}; return s.back.slice(); }
  if (w.stall) return map.atStall(w.stall);
  if (child && Math.random() < PASS.child){ const c = w.sq ? w.sq.cells : map.squareCells(), near = c.filter(p => Math.abs(p[0] - w.x) + Math.abs(p[1] - w.y) < 6), at = near.length ? near[Math.floor(Math.random()*near.length)] : c[Math.floor(Math.random()*c.length)]; w.trade = {at, face: {x: at[0] + 1, y: at[1]}, act: 'cheer', play: true}; return at.slice(); }
  const home = w.sq ? w.sq.cells[w.sq.cells.length >> 1] : map.L.square;
  if (!full && Math.hypot(w.x - home[0], w.y - home[1]) > PASS.by && Math.random() < PASS.back){ const c = w.sq ? w.sq.cells : map.mcells.length ? map.mcells : map.squareCells(); if (c.length) return c[Math.floor(Math.random()*c.length)].slice(); }
  let r = Math.random();
  if ((r -= PASS.shop) < 0){ const C = []; for (const s of stalls){ const dd = Math.abs(s.mid.x - w.x) + Math.abs(s.mid.y - w.y); if (dd > PASS.reach || s.o === w.lastStall || full && dd > 9) continue; const sp = s.S.find(q => !used.has(q.at.join())); if (sp) C.push([dd + Math.random()*10, sp, s.o]); }
    if (C.length){ C.sort((a, b) => a[0] - b[0]); const [, sp, o] = C[Math.floor(Math.random()*Math.min(3, C.length))]; w.lastStall = o; w.trade = {at: sp.at, face: sp.face, act: 'browse', type: o.type, lean: sp.lean, chore: true}; claim(map, sp); return sp.at.slice(); }
    r = PASS.chore*Math.random() - PASS.chore; }      // (no stall free, or none here: a chore)
  else r -= PASS.chore;
  if (r < 0){ const c = choreGoal(map, w); if (c) return c; w.trade = null; return null; }
  if ((r -= PASS.seat) < 0){ w.rest = true; return [w.x, w.y]; }
  if ((r -= PASS.word) < 0) for (const q of map.walkers.values()){ if (q === w || !(q.crowd || q.person || q.porter) || q.work || q.away || q.cast || q.pub || q.task || q.seated || q.seatGo || q.glide || q.path && q.path.length || q.wait < 3 || Math.abs(q.x - w.x) + Math.abs(q.y - w.y) > 12) continue;
    if (map.owner[Math.floor(q.y)*map.L.d.W + Math.floor(q.x)] >= 0) continue; const free = out_(map), x = Math.floor(q.x), y = Math.floor(q.y), D = [[1, 0], [0, 1], [-1, 0], [0, -1]].filter(([a, b]) => free(x + a, y + b) && !used.has([x + a + .5, y + b + .5].join())); if (!D.length) continue;
    const [a, b] = D[Math.floor(Math.random()*D.length)], at = [x + a + .5, y + b + .5]; q.wait = Math.max(q.wait, 14); w.trade = {at, face: {x: q.x, y: q.y}, act: 'talk', mate: q, dur: PASS.talk}; claim(map, w.trade); return at.slice(); }
  return null; }

/* ------------------------------------------------------------------ the furniture in use (iq-m5-155) */
/* the furniture a trade works at: its own list and every piece src/world/uses.js says its role uses (the innkeeper at the
   dresser, the washstand and the candles as well as the counter; the smith at the quench tub and the grindstone too) */
const TK = new Map();
export function tradeKinds(T0, role){ const k = T0[0].source + '|' + (role || ''); let L = TK.get(k); if (!L){ L = [...new Set((T0[3] || []).concat(kindsFor(role)))]; TK.set(k, L); } return L; }
/* the pieces anyone may use on an errand out of doors (a well, a pump, a trough, the washing line, a woodstack, a coop,
   a handcart, a noticeboard...), each with its free spots, found once a town and kept on a coarse grid */
function folkSpots(map){
  if (map._folk) return map._folk; const d = map.L.d, G = new Map(), seen = new Set();
  const free = (x, y) => { if (x < 0 || y < 0 || x >= d.W || y >= d.H) return false; const i = y*d.W + x; return d.tiles[i] === T.FLOOR && !d.block[i] && !(map.owner && map.owner[i] >= 0 && map.L.bld[map.owner[i]] && map.L.bld[map.owner[i]].spec); };
  const add = (t, model) => { if (!FOLK.has(t.type)) return; const i = Math.floor(t.y)*d.W + Math.floor(t.x); if (map.owner && map.owner[i] >= 0 && map.L.bld[map.owner[i]] && map.L.bld[map.owner[i]].spec) return;      // (a building's things are its people's: these are out of doors)
    const k = t.type + ':' + Math.floor(t.x) + ',' + Math.floor(t.y); if (seen.has(k)) return; seen.add(k);
    const S = useSpots(t, free, model); if (!S.length) return; const q = {type: t.type, x: Math.floor(t.x), y: Math.floor(t.y), S}, g = (q.x >> 3) + ',' + (q.y >> 3); let L = G.get(g); if (!L) G.set(g, L = []); L.push(q); };
  for (const p of d.props || []) add(p, false);
  for (const o of (d.objs || []).concat(map.L.objs || [])) add(o, true);
  return (map._folk = G); }
/* a townsperson with a moment by day goes to use something out of doors near them: their own trade's things first (the
   washerwoman's line, the fisher's net rack), else what anyone uses (water from the well or the pump, a log split, the
   hens fed, the notices read). Sets w.trade (a chore) and returns where to go, or null */
/* (map.choreBias: one kind only, the policing's look at a piece nobody came to in its day, tools/police/furn155.mjs) */
export function choreGoal(map, w){
  const G = folkSpots(map), R = USE_TUNE.folkR*(map.choreBias ? 3 : 1), mine = new Set(kindsFor(w.role)), used = usedSpots(map), gx0 = Math.floor(w.x - R) >> 3, gx1 = Math.floor(w.x + R) >> 3, gy0 = Math.floor(w.y - R) >> 3, gy1 = Math.floor(w.y + R) >> 3;
  const C = [];
  for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++){ const L = G.get(gx + ',' + gy); if (!L) continue;
    for (const q of L){ const u = USES[q.type]; if (map.choreBias && q.type !== map.choreBias) continue; if (u.by && !mine.has(q.type) && (/^(strike|shoot)$/.test(u.pose) || Math.random() < .5)) continue; const dd = Math.abs(q.x - w.x) + Math.abs(q.y - w.y); if (dd > R) continue;
      const sp = q.S.find(s => !used.has(s.at.join())); if (!sp) continue; C.push([dd + Math.random()*6 - (mine.has(q.type) ? 8 : 0) + (q.type === w.lastUse ? 10 : 0), sp]); } }
  if (!C.length) return null; C.sort((a, b) => a[0] - b[0]); const best = C[Math.floor(Math.random()*Math.min(4, C.length))][1];      // (one of the few nearest: a town's people go to its well, its woodstack and its coops in turn)
  w.trade = {at: best.at, face: best.face, act: poseOf(best.type), type: best.type, lean: best.lean, chore: true}; claim(map, best); return best.at.slice(); }
