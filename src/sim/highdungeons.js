/* More high dungeons on today's map (Dec 2026). Alastair, 24 Dec: "i want even more higher level dungeons starting from C,
   rank 4 and up, not much to do now and have a sprinkle of those that are hidden around where the starting area is (that
   fog thing for dungeons i can't see or interact with due to low rank)", and next morning "likewise for dungeons for higher ranks and with higher dungeon ranks". The first
   batch, thirteen: Grade IV four, V four, VI three, VII one, VIII one, so every rank from C to S opens some by the hall.
   Nine stand round the hall itself, under the map's cloud until the guild's rank opens them: places the seat's old
   masters sealed and struck off their own map, each with its key (sim/curios.js, the shelf 'doors'). Four more lie within
   the Steward's reach of the hall. The Grade IV ones run to level 46, past the older ones' 42: a Company at rank C outgrows
   those long before rank B (the plan: world-growth/high-dungeons.md).
   The second batch, six for ranks B and A, two each in the Gloamfen, the Cinder Reach and the east: the older Grade V
   stop at level 56 and the VI at 68, and a Company leaves both ranks well past them, so these go on to 64 and 76. No doors
   of the old seat's and no keys: each is its own country's tale.
   The third, six for rank S, between 79 and 98: until them rank S led nowhere but the north-west and the hall's own last
   doors, so these stand by the capital, the port, the coast and the Heartland.

   Each on a spur of its own, its node and road after every older one and last in SITES, so no older journey changes its
   hours (tools/northhours.mjs --against). late: nothing at all is said of them before rank C (sim/realm.js chart), and
   whatever draws over dungeons nobody has heard of yet leaves them out (unheard, sim/realm.js), so a guild's road to rank
   C is the one it always was. pave: the stone its floor is laid in, where not its setting's own (view/paving.js).
   Closer fights than the older dungeons (the owner, 24 Dec: "let them fight interesting battles instead of wipe the floor
   all the way"), by what is in them and never by a bonus: shut up for a lifetime, their foes think two grades cleverer
   (wits: sim/bossmech.js witOf; the patrols, a master's mechanics and its turns too), more of their leaders carry an aura,
   two in five foes have a second beside them (pack; the floor's usual pay split among them), and they go a floor deeper.
   A short walk from the hall is a short trip, so each pays less renown and about half the experience (rn, xp) and the pace
   holds. read: how much harder the Steward and the time-away model take them to be. shy: how much less the
   Steward leans to one for each time its master drove the party off (sim/realm.js pickContract).
   rest: how much longer one stays quiet once cleared (sim/guild.js), or a door on the hall's step is run twelve times in
   seven weeks. */
export const HIGH = {wits: 2, deeper: 1, pack: .4, read: 1.25, rn: .5, xp: .55, shy: 3, rest: 3};
import { SITE_SET } from './settings.js';

export const HIGH_NODES = {n_cistern: [446, 3214], n_oldforge: [516, 3292], n_eighth: [388, 3140], n_hedgeking: [348, 3072], n_undercroft: [562, 3356],
  n_barrowfirst: [408, 3310], n_winterdoor: [310, 2954], n_lowtower: [248, 3228], n_graincut: [452, 3096],
  n_candle: [346, 2796], n_widow: [892, 2806], n_larder: [650, 2678], n_ninebells: [1034, 3078],
  n_assize: [2148, 2744], n_refectory: [2556, 2834], n_tallyman: [2888, 1266], n_unlit: [2620, 762], n_menagerie: [3512, 2526], n_mastwood: [3294, 1526],
  n_lowtide: [3490, 2105], n_playhouse: [2016, 2048], n_saltchurch: [3712, 1706], n_hourmill: [1345, 2571], n_goodwell: [2680, 2556], n_stayedfair: [3048, 2964], n_levygate: [2700, 640], n_longpetition: [574, 850], n_lastcount: [1150, -600], n_cradlewood: [3290, -580], n_donorglass: [2270, -720], n_fortyropes: [1484, -1264], n_kindlylight: [4150, -1290],
  n_whalestrand: [4204, -1204]};      /* (no dungeon: the track down the shore from Whalesend to the Whale Strand, sim/sights.js) */
export const HIGH_ROADS = [['hall', 'n_cistern'], ['hall', 'n_oldforge'], ['n_brack', 'n_eighth'], ['n_brack', 'n_hedgeking'], ['hall', 'n_undercroft'],
  ['n_cistern', 'n_barrowfirst'], ['n_hob', 'n_winterdoor'], ['n_eighth', 'n_lowtower'], ['n_brack', 'n_graincut'],
  ['n_hob', 'n_candle'], ['n_wendel', 'n_widow'], ['s9', 'n_larder'], ['w1', 'n_ninebells'],
  ['n_locks', 'n_assize'], ['v_fenwick', 'n_refectory'], ['n_ashpit', 'n_tallyman'], ['n_clinker', 'n_unlit'], ['n_tidewall', 'n_menagerie'], ['w7', 'n_mastwood'],
  ['c_saltmere', 'n_lowtide'], ['n_drains', 'n_playhouse'], ['v_saltcote', 'n_saltchurch'], ['v_millbrook', 'n_hourmill'], ['w8', 'n_goodwell'], ['v_hythe', 'n_stayedfair'], ['n_ember', 'n_levygate'], ['f1', 'n_longpetition'], ['v_bellherm', 'n_lastcount'], ['c_larkspire', 'n_cradlewood'], ['c_starfall', 'n_donorglass'], ['v_houndsgarth', 'n_fortyropes'], ['p_whalesend', 'n_kindlylight'], ['p_whalesend', 'n_whalestrand']];
export const HIGH_ROWS = [
  // round the hall, under the cloud: what the seat's old masters locked
  ['cistern', 'The Siege Cistern', 4, 34, 'n_cistern', 'farm', 'The old seat dug it to outlast a siege, and it did. When the lid was lifted after, something had been drinking with them the whole time, so they put the lid back and struck the place off the map.'],
  ['coldarmoury', 'The Banked Armoury', 4, 38, 'n_oldforge', 'farm', 'The forge-cellars where the old seat made its arms, a short walk from the gate. The last smith banked the fire for one night and was told not to come back. It is still in.'],
  ['graincut', 'The Grain Fleet', 4, 42, 'n_graincut', 'marsh', 'Nine barges of bad grain, run up a dead cut of the river and sunk on purpose in the famine year. The bargemen would not leave them, and the reeds have grown over the masts.'],
  ['eighthlamp', 'The Chapel of the Eighth Lamp', 5, 47, 'n_eighth', 'wood', 'The old masters swore their oaths here, a lamp to each. There were seven of them. One night somebody lit an eighth, and by morning the door was walled up.'],
  ['hedgeking', 'The Hedge King\'s Acre', 5, 52, 'n_hedgeking', 'wood', 'One field of the estate was let to a tenant who paid his rent in silver leaves. The lease ran out a hundred years ago. He has not gone, and the hedge is taller every spring.'],
  ['undercroft', 'The Undercroft Cut', 6, 60, 'n_undercroft', 'hills', 'The quarry that gave the hall its walls. The last gang split a face of good stone and found a doorway behind it, dressed and hung, a very long way older than the hill.'],
  ['firstmound', 'The First Guild\'s Mound', 6, 66, 'n_barrowfirst', 'farm', 'There was a guild on this ground before the old seat. All of it went under this mound on one day, shields on their arms, and the old seat\'s first rule was never to say its name.'],
  ['winterdoor', 'The Winter Door', 7, 76, 'n_winterdoor', 'wood', 'A door in the woods with snow round it in the middle of Haysel. The old masters locked it from the outside. One of them had already locked it from the inside. The wood is warm to the touch.'],
  ['lowtower', 'The Downward Tower', 8, 90, 'n_lowtower', 'farm', 'The last of the old masters built his tower the wrong way, a floor a year, straight down. Its battlements are level with the grass. The household heard hammering for thirty years after they stopped sending food.'],
  // within a day of the hall
  ['candledrift', 'Candlewright\'s Drift', 4, 46, 'n_candle', 'hills', 'A lead mine that paid its men by the candle. The deep crew went down with forty and the count at the shaft-head never fell, so nobody could say they were late.'],
  ['widowsmuster', 'The Widow\'s Muster', 5, 50, 'n_widow', 'hills', 'Lady Ansel held this keep eleven years after the war was over, because nobody rode out to tell her. Nobody has yet. She calls the roll at dusk and is still answered.'],
  ['giantslarder', 'The Larder of Old Gorm', 5, 55, 'n_larder', 'hills', 'Pits as big as barns under great flat stones, where a giant put by for a hard winter. The drovers thought it was empty. It was only that he had not come home.'],
  ['ninebells', 'The Nine Bells', 6, 63, 'n_ninebells', 'wood', 'A ring of bell-stones in a courtyard the forest took back. The sisters who rang them went one by one into the trees, and on a still night all nine can be heard, and then a tenth.'],
  // the second batch, for ranks B and A: the fen, the ash hills and the east, at the levels the older ones stop short of
  ['assize', 'The Drowned Assize', 5, 58, 'n_assize', 'marsh', 'The fen took the courthouse on the last day of a trial, judge, jury and all. The prisoner was the only one of them who could breathe down there. He has been holding court since.'],
  ['tallyman', 'The Creditor\'s Tip', 5, 61, 'n_tallyman', 'ash', 'In a lean year the mine paid a troll in slag to clear its slag, a barrow for a barrow. He thought it a fair bargain and kept count. The mine has been shut for sixty years, and he is still owed.'],
  ['menagerie', 'The Royal Menagerie', 5, 64, 'n_menagerie', 'farm', 'A ship full of beasts for a king\'s garden ran up the creek in a storm. The crew unlocked one cage, the wrong one, and went over the side. Something aboard has since unlocked the rest.'],
  ['refectory', 'The Refectory of Saint Oll', 6, 70, 'n_refectory', 'marsh', 'In a hungry winter the fen brothers ate what grew on the cellar wall. By spring they were not hungry, and had stopped talking. The table is laid every night, with one place more than there were.'],
  ['unlit', 'The Unlit Furnace', 6, 73, 'n_unlit', 'ash', 'The Cult built it under the hill to forge one thing, once. It has been swept, stoked and blessed every day for ninety years and never lit. They say they are waiting for the right kindling.'],
  ['mastwood', 'The King\'s Mastwood', 6, 76, 'n_mastwood', 'wood', 'Oaks planted in rows for a fleet of two hundred ships. The morning the axes came the rows had closed up, and there was a door between the two oldest trees. The shipwrights went in to complain.'],
  // the third batch, for rank S: the capital, the port, the coast and the Heartland
  ['lowtide', 'The Low-Tide Harbour', 7, 79, 'n_lowtide', 'farm', 'Under Saltmere\'s sumps there is a second harbour, dry but for one hour in the night. Every ship the port ever lost comes in on that tide and ties up in its old berth. Somebody takes the mooring fee.'],
  ['playhouse', 'The Last Playhouse', 7, 83, 'n_playhouse', 'farm', 'It opened outside Highmoor with a play in five acts, and nobody has come out to say how it ends. The lamps are still lit, the seats are still full, and now and then a new face is wanted for a part.'],
  ['saltchurch', 'The Salt Cathedral', 7, 85, 'n_saltchurch', 'hills', 'Four families of salt-cutters carved it under the hill, a pillar for every one of their dead. In the year the last cutter died there was one pillar too many, and it was facing the other way.'],
  ['stayedfair', 'The Fair That Stayed', 8, 91, 'n_stayedfair', 'farm', 'It pitched on the common for three days, sixty years ago, and has not struck its tents. There is music every night. No one from Hythe Cross goes, and the fair has never once been short of a crowd.'],
  ['hourmill', 'The Hour Mill', 8, 95, 'n_hourmill', 'farm', 'A miller found a way to grind time. For a silver penny he took a bad hour off your day, and half of Millbrook paid him. He never said where he kept them. The wheel has started turning again.'],
  ['goodwell', 'The House of Good Water', 8, 98, 'n_goodwell', 'farm', 'A healing house by a spring, and the best in the realm. Nobody died there. Nobody was ever let go, either. The Matron was very kind about it, and she still leaves the gate open for the sick.'],
  ['levygate', 'The Levy Gate', 8, 90, 'n_levygate', 'ash', 'Every town in the Reach once owed it forty pairs of hands a year, and sent them down this road with a stamped chit each. The tally at the gate says how many went in. There is no other column.'],
  ['longpetition', 'The Petitioners\' Stair', 8, 92, 'n_longpetition', 'peaks', 'A stair cut down a crevasse for people who had come to ask something of somebody important. They were told to wait. They brought candles, and when those ran out they waited in the dark, and they are still in order of arrival.'],
  ['lastcount', 'The Last Count', 8, 94, 'n_lastcount', 'peaks', 'Winter folds cut into the ledges, wall inside wall, for a valley that brought its flocks up and its children after them. The count was taken every night till the snow went. It never came out right, so nobody was let down again.'],
  ['cradlewood', 'The Cradlewood', 8, 96, 'n_cradlewood', 'wood', 'In thin years the forest took a child in keeping and gave back one woven of willow, to be reared as your own. The woven ones went home in the end. The cradles still hang down there among the roots, and most of them are rocking.'],
  ['donorglass', 'The Donors\' Window', 8, 98, 'n_donorglass', 'ash', 'A temple begun in the crater for the sake of its glass. Whoever gave enough was promised a place in the great window, in good light, for ever. Every one of them was put in. It was never finished, and the collection is still being taken.'],
  ['fortyropes', 'Forty Ropes', 8, 99, 'n_fortyropes', 'peaks', 'A jarl died in the winter the ground froze too hard to dig. Forty hands took up the ropes to haul him to softer earth, and went in under the ice looking for it. They have not found any. Nobody thought to tell them when to stop.'],
  ['kindlylight', 'The Kindly Light', 8, 100, 'n_kindlylight', 'hills', 'On the outermost rock a few families kept a second lamp for foul weather, and lived well on whatever steered by it. Their houses are built of ships. One night what came ashore got up and stayed, and it likes the lamp kept lit.']
];
const H = (set, master, fams, title, o) => Object.assign({set, master, fams, title}, o || {});
export const HIGH_SET = {
  cistern: H('sewer', 'drowned', ['drowned', 'lurker', 'wraith'], 'the Deep Drinker', {pave: 'flooded'}),
  coldarmoury: H('forge', 'construct', ['construct', 'bound', 'demon'], 'the Last Commission'),
  graincut: H('wreck', 'brood', ['brood', 'drowned', 'beast'], 'the Weevil Queen'),
  eighthlamp: H('temple', 'wraith', ['wraith', 'crone', 'bound'], 'the Eighth Oath'),
  hedgeking: H('feyhall', 'fey', ['fey', 'sylvan', 'brood'], 'the Sitting Tenant', {pave: 'reliquary'}),
  undercroft: H('quarry', 'gloom', ['gloom', 'construct', 'troll'], 'the Older Mason'),
  firstmound: H('giant', 'barrow', ['barrow', 'undead', 'wraith'], 'the First Master'),
  winterdoor: H('frost', 'demon', ['demon', 'wraith', 'giant'], 'the One Who Stayed In', {pave: 'gate'}),
  lowtower: H('forge', 'bound', ['bound', 'construct', 'demon'], 'the Master Downstairs', {pave: 'gate'}),
  candledrift: H('mine', 'gloom', ['gloom', 'undead', 'construct'], 'the Fortieth Candle', {pave: 'karrow'}),
  widowsmuster: H('fort', 'undead', ['undead', 'barrow', 'beast'], 'the Roll-Caller'),
  giantslarder: H('giant', 'giant', ['giant', 'troll', 'beast'], 'the Home-Comer'),
  ninebells: H('temple', 'crone', ['crone', 'sylvan', 'wraith'], 'the Tenth Bell'),
  assize: H('crypt', 'lurker', ['lurker', 'drowned', 'wraith'], 'the Acquitted', {pave: 'flooded'}),
  tallyman: H('quarry', 'troll', ['troll', 'construct', 'demon'], 'the Creditor'),
  menagerie: H('wreck', 'beast', ['beast', 'brood', 'lurker'], 'the Keeper\'s Favourite'),
  refectory: H('temple', 'fungal', ['fungal', 'undead', 'gloom'], 'the Father Cellarer'),
  unlit: H('forge', 'cultist', ['cultist', 'demon', 'bound'], 'the Patient Stoker'),
  mastwood: H('feyhall', 'sylvan', ['sylvan', 'fey', 'crone'], 'the Unfelled'),
  lowtide: H('wreck', 'drowned', ['drowned', 'lurker', 'undead'], 'the Harbourmaster Below'),
  playhouse: H('crypt', 'fey', ['fey', 'undead', 'crone'], 'the Understudy', {pave: 'reliquary'}),
  saltchurch: H('mine', 'construct', ['construct', 'gloom', 'troll'], 'the Turned Pillar', {pave: 'frost'}),
  stayedfair: H('feyhall', 'cultist', ['cultist', 'fey', 'beast'], 'the Barker', {pave: 'reliquary'}),
  hourmill: H('forge', 'bound', ['bound', 'construct', 'wraith'], 'the Thirteenth Hour'),
  goodwell: H('temple', 'crone', ['crone', 'drowned', 'undead'], 'the Kindly Matron', {pave: 'flooded'}),
  /* the harder dungeons, one in each late country: a class above these (sim/harder.js) */
  levygate: H('forge', 'stoked', ['stoked', 'construct', 'demon'], 'the Last Overseer', {wits: 3}),
  longpetition: H('frost', 'petitioner', ['petitioner', 'wraith', 'undead'], 'the Usher Without a Door', {wits: 3}),
  lastcount: H('fells', 'folded', ['folded', 'crag', 'barrow'], 'the Shepherd of the Lost Winter', {wits: 3}),
  cradlewood: H('rootdeep', 'wicker', ['wicker', 'sylvan', 'beetle'], 'the Foster Mother', {wits: 3}),
  donorglass: H('crater', 'donor', ['donor', 'shard', 'construct'], 'the Last Patron', {wits: 3}),
  fortyropes: H('rimeice', 'hauler', ['hauler', 'gaunt', 'rimeborn'], 'the Jarl Above Ground', {wits: 3}),
  kindlylight: H('wreck', 'wrecker', ['wrecker', 'drowned', 'finfolk'], 'the Keeper of the Second Lamp', {wits: 3})};
Object.assign(SITE_SET, HIGH_SET);
/* each one's place off its node */
export const HIGH_OFF = {cistern: [-16, 16], coldarmoury: [-16, 18], eighthlamp: [-18, 10], hedgeking: [-18, -12], undercroft: [8, 24], firstmound: [-18, 10],
  winterdoor: [-20, 16], lowtower: [-18, 12], graincut: [-12, -16], candledrift: [-16, -16], widowsmuster: [18, -16], giantslarder: [20, 12], ninebells: [-4, 22],
  assize: [20, 6], refectory: [18, -4], tallyman: [12, -16], unlit: [20, -2], menagerie: [-12, 14], mastwood: [20, -7],
  lowtide: [-14, -15], playhouse: [-16, 12], saltchurch: [-12, -16], hourmill: [-15, -11], goodwell: [9, 19], stayedfair: [12, 16], levygate: [-18, 10], longpetition: [-14, 14], lastcount: [-15, 12], cradlewood: [14, 14], donorglass: [15, -12], fortyropes: [-15, 13], kindlylight: [16, 12]};
/* a spur of these is the way to its own dungeon only: an older dungeon (or one that comes and goes) standing by it is
   still reached by the roads it always was, so no older journey changes its line or its hours (sim/travel.js roadBeside) */
const SPOTS = new Set(HIGH_ROWS.map(([id, , , , n]) => (HIGH_NODES[n][0] + HIGH_OFF[id][0]) + ',' + (HIGH_NODES[n][1] + HIGH_OFF[id][1])));
export const notItsSpur = (e, p) => !!(HIGH_NODES[e[0]] || HIGH_NODES[e[1]]) && !SPOTS.has(p[0] + ',' + p[1]);
