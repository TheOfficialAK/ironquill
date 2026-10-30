/* More to do in every place, the first batch, part 1 (iq-m5-042; the spec docs/m5-places-spec.md, signed off 30 Oct).
   Pure data and small sums, read by the life engine (sim/life.js), the events director (sim/events.js), the Steward
   (sim/company.js), the services (sim/services.js), the towns (view/citymap.js) and the HUD. Nothing here writes to
   the guild except standingCheck (called by the life engine), so it can be imported anywhere.

   - Place first: each place's own things to do (OWN), so a stay in Saltmere is docks, boats and the fish market rather
     than sleep, prayer and sparring. The life engine gives them a home weight and keeps one choice in each block of a
     stay's hours for them (life.js choose).
   - Standing in every town: the regard each place keeps (-50 to 100) read as five steps, Strangers to Heroes of the
     town, each with a real reward (STEPS, STEP_REWARD, TOP); it grows with visits and deeds and slips slowly when the
     town is left alone or after misdeeds.
   - Six signatures, each with a building of its own (SIGS, BUILDINGS): the night fish market's hall by Saltmere's
     quays, the eel weirs of Reedmarsh, the Drowned Lantern's tale room in Greywater, Millbrook's travellers' parlour,
     a harvest barn on every village green, and the fortune-teller's tent at every fair.
   - Feasts on their own cadence (FEASTS: the Eel Run at the dark of the moon, Harvest Home in each village every two or
     three festival months, the tale night at the Drowned Lantern each week). There is no feast calendar until M6's
     seasons (the user, 30 Oct): these come round by themselves and the events director tells them as they happen. */
import { placeById, PLACES, RIVERS, REGIONS } from './world.js';
import { hashSeed } from './rng.js';

/* ------------------------------------------------------------------ place first: each place's own things to do */
export const OWN = {
  town: ['yarns', 'talltales', 'quay', 'regatta'],
  highmoor: ['study', 'lore', 'noble', 'gardens', 'feast', 'play', 'song', 'tourney', 'duel', 'wager', 'race', 'arena', 'tailor', 'counting', 'almsgiving', 'lists', 'crowning', 'courtday'],
  saltmere: ['docks', 'boat', 'smugglers', 'tattoo', 'fishing', 'nightmarket', 'launch'],
  cinderhold: ['masterwork', 'mine', 'jeweller', 'slaghills', 'seam', 'anviltrial'],
  hrimgard: ['longhouse', 'hunt', 'feast', 'furs', 'longhunt', 'lodge', 'saga'],
  reedmarsh: ['boat', 'fishing', 'weirs', 'eelrun', 'stiltraces'],
  millbrook: ['notables', 'mill', 'barrowwatch'],
  thornby: ['coaching', 'stables', 'colt'],
  fenwick: ['reedcut', 'eelpots', 'wisps'],
  ashby: ['charcoal', 'carters', 'clamp'],
  coldwater: ['passwatch', 'hunt', 'flock'],
  gullhaven: ['nets', 'fishing', 'docks', 'boat', 'lifeboat']
};
const KIND_OWN = {village: ['harvesthome', 'wake'], fair: ['fortune', 'arena', 'wager', 'duel', 'play', 'song', 'prizering']};
/* a place's own activities (by id, then by kind) */
export function ownOf(P){ if (!P) return []; return [...new Set([...(OWN[P.id] || []), ...(KIND_OWN[P.kind] || [])])]; }
/* the life engine's tilt (tools/lifetest.mjs measures it: 20 to 30% of a stay's hours on the place's own things) */
export const PLACE_TUNE = {on: true, home: 1.6, block: 3,
  // the weight by place, measured (tools/lifetest.mjs) so each lands in the 20 to 30% band: a capital has a dozen things
  // of its own and needs little help; a village one or two, and its stay is short and mostly asleep
  homeOf: {highmoor: .9, coldwater: 1, hrimgard: 1.05, cinderhold: .95, thornby: 2.4, ashby: 2.8, millbrook: 2.2, fenwick: 1.9, gullhaven: 1.8},
  blockOf: {village: 2, highmoor: 8, coldwater: 4, hrimgard: 4, cinderhold: 4}};

/* ------------------------------------------------------------------ the signatures and their buildings */
export const SIGS = {
  'sm-night-market': {name: 'The night fish market', place: 'saltmere', bld: 'fishhall',
    what: 'From the small hours Saltmere\'s market hall fills with lanterns, ice and the catch of the far islands.',
    forWhat: 'Heroes haggle for draughts, a sea pearl for the forge and a meal that lifts the road; now and then a curio.'},
  'rm-eel-run': {name: 'The Eel Run', place: 'reedmarsh', bld: 'weirs',
    what: 'At the dark of the moon the eels run down the channels and all Reedmarsh works the weirs till dawn.',
    forWhat: 'A share of the catch, the town\'s thanks and whatever the nets bring up: an old ring, a curio, a rumour.'},
  'gw-tall-tales': {name: 'Tall tales at the Drowned Lantern', place: 'town', bld: 'taleroom',
    what: 'Each week the guild\'s own tavern night: heroes stand on a bench in the tale room and tell their last contract.',
    forWhat: 'Spirits and bonds, a little renown, and people looking for a guild the next day; a flat tale earns jeers.'},
  'mb-notables': {name: 'Who\'s at the inn tonight', place: 'millbrook', bld: 'parlour',
    what: 'Millbrook\'s inn stands on the Highmoor road, and each night someone worth meeting sits in its parlour.',
    forWhat: 'A master smith\'s offer, a skill book, a noble house\'s ear, a far rumour or a recruit; some are frauds.'},
  'vil-harvest-home': {name: 'Harvest Home', kind: 'village', bld: 'barn',
    what: 'Each village cuts its last sheaf, dresses it as a corn dolly and holds supper in its harvest barn.',
    forWhat: 'Spirits and bonds, the village\'s thanks, and the village\'s own corn dolly for the cabinet.'},
  'fair-fortune': {name: 'The fortune-teller\'s tent', kind: 'fair', bld: 'fortune',
    what: 'A fortune-teller reads a hero\'s palm and warns them of the next contract in plain words.',
    forWhat: 'The reading comes true more often than not and helps a little; a gloomy one worries the hero.'},
  // part 2 (iq-m5-043): three scenes to watch, each on a small map of its own (sim/scene.js) with the combat engine
  'ch-deep-seam': {name: 'The deep seam', place: 'cinderhold', bld: 'pithead', scene: true,
    what: 'Heroes take shifts down Cinderhold\'s deep seam with the mine captain, and the town\'s seam meter fills shift by shift.',
    forWhat: 'At each mark the miners break through: an ore pocket, a geode, or an old tunnel into a site nearby; now and then into something that bites.'},
  'hg-long-hunt': {name: 'The Long Hunt', place: 'hrimgard', bld: 'lodge', scene: true,
    what: 'Every festival month the jarl leads a hunt into the Frostspine for a great beast, and the Company rides with the hold\'s hunters.',
    forWhat: 'A trophy for the hall, the Bestiary, the hold\'s thanks and House Morrandt\'s regard; the pelt goes to the furriers.'},
  'hm-kings-lists': {name: 'The King\'s Lists', place: 'highmoor', bld: 'tiltyard', scene: true,
    what: 'The capital keeps a table of sixteen champions. Each visit a hero may fight the one a place above in the tiltyard.',
    forWhat: 'Experience, pride and a little renown; each festival month the top three are crowned, and first place brings the Champion\'s Laurel.'},
  // the second batch (iq-m5-047, sim/pastimes.js): one more for every lasting place, and one for every village and fair;
  // each with a building of its own, played as a set piece in its town (view/townstage.js)
  'hm-court-day': {name: 'Court day', place: 'highmoor', bld: 'courthall',
    what: 'Once a week the palace hears petitions in the Hall of Petitions, and a hero of the guild in good standing may speak for one of the poor.',
    forWhat: 'A noble house\'s regard and the thanks of the petitioner\'s own town; now and then a royal writ. A lost plea cools a house a little.'},
  'sm-launch-day': {name: 'Launch day', place: 'saltmere', bld: 'shipwrights',
    what: 'When the shipwrights finish a ship the whole port turns out, and the Company helps knock out the props as she slides into the bay.',
    forWhat: 'Spirits and the port\'s thanks; once, a guild that stands high in Saltmere is asked to name the ship, and she sails the sea lanes for good.'},
  'ch-anvil-trial': {name: 'The Anvil Trial', place: 'cinderhold', bld: 'anvilhall',
    what: 'Each festival month the forgemasters of Cinderhold judge a trial of smiths in the Anvil Hall. A guild with a smith on its books may enter.',
    forWhat: 'Won: a forgemark that lifts one of the Company\'s pieces past its usual best, a little renown, and a master\'s interest. Lost: only the entry fee.'},
  'hg-skalds-saga': {name: 'The skald\'s saga', place: 'hrimgard', bld: 'sagahouse',
    what: 'Hrimgard\'s skald makes a verse for each great deed the guild has done since its last visit. Five verses make a saga, carved on a board.',
    forWhat: 'Spirits and bonds; renown once for each saga, and the saga board in the great hall gives the Company heart as it sets out for its next fights.'},
  'rm-stilt-races': {name: 'The stilt races', place: 'reedmarsh', bld: 'stiltloft',
    what: 'On feast days the young of Reedmarsh race on stilts across the channels and boardwalks, and guests may try. Most fall in.',
    forWhat: 'Spirits, bonds and the town\'s laughter; a carved stilt for a winner. A dunking costs pride, a bad fall an hour or two.'},
  'gw-regatta': {name: 'The Grey regatta', place: 'town', bld: 'boathouse',
    what: 'Each festival month Greywater races coracles and barges on the Grey, and the Company crews a boat against the millers, the bargemen and a rival guild.',
    forWhat: 'A crew that wins lifts the whole Company; a rival guild takes it to heart; the winners\' pennant for the cabinet. Capsized: soaked and teased.'},
  'mb-barrow-watch': {name: 'The barrow watch', place: 'millbrook', bld: 'watchhut',
    what: 'Since the miller\'s ghost was laid, Millbrook keeps a night watch on the barrows behind the mill, and a hero may take a turn with a lantern.',
    forWhat: 'Now and then lights on the downs show where a new lair or ruin lies, and the guild charts it; now and then something walks out of the dark.'},
  'th-wild-colt': {name: 'Gentling a colt', place: 'thornby', bld: 'coltbarn',
    what: 'Thornby buys wild colts off the moors. A ranger or a knight spends an hour each visit gentling one, and after a few visits it is theirs.',
    forWhat: 'A named horse that walks with the Company on the road, for looks and for its rider\'s spirits; it never changes how fast the Company travels.'},
  'fw-wisp-night': {name: 'Following the wisps', place: 'fenwick', bld: 'wisphouse',
    what: 'On still nights lights move over the fen. The causeway-keeper says they lead to the old causeways, or to a cold death.',
    forWhat: 'A sharp eye finds an old causeway (the fen roads are quicker for a while) or a hidden cache; a dull one is led astray for a cold night.'},
  'ab-charcoal-clamp': {name: 'Minding the clamp', place: 'ashby', bld: 'bothy',
    what: 'The burners\' clamps smoulder for days and must be watched all night. A hero sits up with the burners, patching any breath of flame with turf.',
    forWhat: 'Charcoal for the guild\'s forge (or a share of the sale) and the burners\' trust. A clamp that flares costs scorched hands and the charcoal.'},
  'cw-bringing-down': {name: 'Bringing down the flock', place: 'coldwater', bld: 'fold',
    what: 'When a storm is coming the herders bring the goats down off the high pastures to the fold, and a hero helps on the scree with a dog.',
    forWhat: 'Coldwater\'s thanks and spirits; a sharp eye finds a lost kid. After the tale of Rimehold, the herders\' thanks run deeper.'},
  'gh-lifeboat': {name: 'The lifeboat', place: 'gullhaven', bld: 'lifeboathouse',
    what: 'When a ship founders on the rocks off the cove in a storm, the fishers launch the lifeboat and the Company rows with them.',
    forWhat: 'Lives saved: the cove\'s thanks and a little renown; now and then a grateful captain gives free passage by ship. Overturned: soaked and bruised, nobody drowns.'},
  'vil-patron-wake': {name: 'The village wake', kind: 'village', bld: 'churchhouse',
    what: 'Each village keeps its own saint\'s day as a wake: a procession to the shrine, a fair on the green, and a tug of war against the next village.',
    forWhat: 'Spirits and the village\'s thanks; the saint\'s blessing goes with the Company to its next contract, and a pilgrim\'s badge to the cabinet.'},
  'fair-prize-ring': {name: 'The prize ring', kind: 'fair', bld: 'prizebooth',
    what: 'The fair\'s strongman and its wrestlers take on all comers in a roped ring for a purse.',
    forWhat: 'A little gold and a little renown for a strong hero who lasts or wins; bruises and pride for the rest.'}};
/* the buildings: a use for the towns' closed buildings (view/buildart.js USE), its name and its tip */
export const BUILDINGS = {
  fishhall: {name: 'The night fish market', sig: 'sm-night-market', what: 'A long market hall of grey stone on the quays, open-fronted under its awnings, with ice-houses at its back.', forWhat: 'Opens from the small hours while the Company is in Saltmere: the night fish market.'},
  weirs: {name: 'The eel weirs', sig: 'rm-eel-run', what: 'The weir-keepers\' house on its stilts, with the weirs, nets and traps of the channels beside it.', forWhat: 'The Company tends the weirs with the stilt-folk, and works them all night at the Eel Run.'},
  taleroom: {name: 'The Drowned Lantern\'s tale room', sig: 'gw-tall-tales', what: 'The long room behind the Drowned Lantern, with a bench to stand on and a lantern hung over it.', forWhat: 'Yarns every evening; each week the tale night, where the best tale wins the house\'s round.'},
  parlour: {name: 'The travellers\' parlour', sig: 'mb-notables', what: 'The inn\'s parlour on the Highmoor road, a fire, a settle and whoever came in off the coach.', forWhat: 'Each night someone worth meeting: an offer, a book, a house\'s ear, a rumour, or a fraud.'},
  barn: {name: 'The harvest barn', sig: 'vil-harvest-home', what: 'A village\'s great timber barn on the green, where the harvest is stored and the supper held.', forWhat: 'Shut most of the year; at Harvest Home the Company works the last field and stays for supper.'},
  fortune: {name: 'The fortune-teller\'s tent', sig: 'fair-fortune', what: 'A striped tent with a painted eye over the flap and a lamp inside.', forWhat: 'Each hero may have their palm read once a fair.'},
  pithead: {name: 'The deep seam\'s pithead', sig: 'ch-deep-seam', what: 'The winding house over the deep shaft, its great wheel turning in the headframe beside it and the ore tubs on their rails.', forWhat: 'The Company takes its shifts down the seam from here, with the mine captain.'},
  lodge: {name: 'The hunt lodge', sig: 'hg-long-hunt', what: 'The hold\'s hunt lodge of black logs, antlers over the door, spears and pelts racked along its walls.', forWhat: 'The Long Hunt musters here at dawn and rides back to it with the beast, or without.'},
  tiltyard: {name: 'The King\'s tiltyard', sig: 'hm-kings-lists', open: true, what: 'The capital\'s open-air lists: the tilt barrier down the sanded yard, stands for the crowd, the knights\' pavilions and the heralds\' great board of champions.', forWhat: 'A hero fights a bout of the King\'s Lists here each visit; the crowning is held here each festival month.'},
  // the second batch (iq-m5-047)
  courthall: {name: 'The Hall of Petitions', sig: 'hm-court-day', what: 'A tall stone hall below the palace, its doors under the royal arms, where the Crown hears the realm\'s petitions.', forWhat: 'Court day is held here each week: a hero of the guild may speak for a petitioner.'},
  shipwrights: {name: 'The shipwrights\' hall', sig: 'sm-launch-day', what: 'The shipwrights\' long hall on the shore by the yard, with a new hull on the stocks beside it, ribs and all.', forWhat: 'A launch now and then: the Company helps knock out the props, and a guild in high standing may name the ship.'},
  anvilhall: {name: 'The Anvil Hall', sig: 'ch-anvil-trial', what: 'The forgemasters\' own hall, three great anvils under its smoke-blackened roof and the judges\' bench at the end.', forWhat: 'The Anvil Trial is held here each festival month; a guild with a smith on its books may enter.'},
  sagahouse: {name: 'The skald\'s saga-house', sig: 'hg-skalds-saga', what: 'A small hall of carved black timber, dragon heads on its gables, where the skald keeps the saga boards of the hold.', forWhat: 'The skald sings the guild\'s new verses here, one for each great deed since the Company last came.'},
  stiltloft: {name: 'The stilt-makers\' loft', sig: 'rm-stilt-races', what: 'A tall house on its stilts over the channel where the stilts are made and mended, the racers\' marks chalked on its door.', forWhat: 'The stilt races start from its landing on feast days; guests are lent a pair.'},
  boathouse: {name: 'The rowing club\'s boathouse', sig: 'gw-regatta', what: 'A long boathouse on the Grey with its doors to the water, coracles racked inside and the club\'s oars on the wall.', forWhat: 'The Grey regatta starts from its landing each festival month; the Company crews one of its boats.'},
  watchhut: {name: 'The barrow-watch hut', sig: 'mb-barrow-watch', what: 'A low stone hut behind the mill with a lantern always lit, looking out over the old barrows on the downs.', forWhat: 'A hero takes a turn on the barrow watch from here at night.'},
  coltbarn: {name: 'The colt barn', sig: 'th-wild-colt', what: 'A tall timber barn of loose boxes for the wild colts off the moors, with a round pen of rails beside it.', forWhat: 'A ranger or a knight gentles a colt here an hour each visit until it is theirs.'},
  wisphouse: {name: 'The causeway-keeper\'s cottage', sig: 'fw-wisp-night', what: 'A reed-thatched cottage at the edge of the fen, its window lit all night for anyone lost out there.', forWhat: 'On still nights a hero follows the wisps from here with the causeway-keeper.'},
  bothy: {name: 'The burners\' bothy', sig: 'ab-charcoal-clamp', what: 'A turf-roofed bothy among the smoking clamps, where the charcoal burners sleep by turns.', forWhat: 'A hero sits up from here with the burners, minding the clamps all night.'},
  fold: {name: 'The herders\' fold', sig: 'cw-bringing-down', what: 'A stone fold-house under the pass with walled pens for the goats, where the flock is brought before a storm.', forWhat: 'When a storm is coming a hero helps the herders bring the flock down to it.'},
  lifeboathouse: {name: 'The lifeboat house', sig: 'gh-lifeboat', what: 'A stone boathouse on the shingle with the cove\'s lifeboat on its slip, ready for any storm.', forWhat: 'In a storm the lifeboat goes out from here, and the Company rows with the fishers.'},
  churchhouse: {name: 'The church house', sig: 'vil-patron-wake', what: 'A village\'s church house by the green, where the wake\'s ale is brewed and the saint\'s feast is laid.', forWhat: 'Shut most of the year; on the saint\'s day the wake starts from its door.'},
  prizebooth: {name: 'The prize ring', sig: 'fair-prize-ring', what: 'A great striped booth with a roped ring inside, the strongman\'s name painted over the flap.', forWhat: 'Each day of the fair a strong hero may try their luck in the ring.'}};
/* the signature buildings a place has, beside its services */
export function sigBuildings(P){ if (!P) return []; const out = [];
  for (const S of Object.values(SIGS)) if (S.place ? S.place === P.id : S.kind === P.kind) out.push(S.bld);
  return out; }
/* does a place have a building of this kind (a service, or a signature's own) */
/* the training yard (iq-m5-052, the user's point 2): every town and city has one by its size, a village a small one,
   a camp or a fair none; cells across and deep (view/citymap.js lays it out near the middle, beside a street) */
export const YARD_SIZE = {capital: [7, 5], port: [6, 5], mining: [6, 5], hold: [6, 4], town: [5, 4], stilt: [5, 4], village: [4, 3]};
export const hasYard = P => !!P && !!YARD_SIZE[P.kind];
export const hasBuilding = (P, svc) => !!P && (svc === 'yard' ? hasYard(P) : P.services.includes(svc) || sigBuildings(P).includes(svc));

/* ------------------------------------------------------------------ feasts, on their own cadence */
/* from: the hour of the day it starts; len: hours; cycle: days (a number, or a place's own); off: the day it falls on */
export const FEASTS = {
  eelrun: {sig: 'rm-eel-run', name: 'the Eel Run', at: P => P.id === 'reedmarsh', from: 20, len: 9, cycle: () => 28,
    for: 'the whole town works the eel weirs till dawn, for a share of the catch, the town\'s thanks and whatever the nets bring up'},
  harvest: {sig: 'vil-harvest-home', name: 'Harvest Home', at: P => P.kind === 'village', from: 13, len: 10, cycle: (seed, id) => 56 + hashSeed('harvestcycle', seed, id) % 29,
    for: 'the village cuts its last sheaf and holds supper in the harvest barn: spirits, the village\'s thanks and its corn dolly for the cabinet'},
  talltales: {sig: 'gw-tall-tales', name: 'the tale night at the Drowned Lantern', at: P => P.id === 'town', from: 19, len: 5, cycle: () => 7,
    for: 'heroes tell their last contract to a packed room: spirits, a little renown and people looking for a guild the next day'},
  // part 2 (iq-m5-043): the Long Hunt each festival month, and the King's Lists' crowning
  longhunt: {sig: 'hg-long-hunt', name: 'the Long Hunt', at: P => P.id === 'hrimgard', from: 6, len: 12, cycle: () => 28,
    for: 'the jarl leads the hold\'s hunters into the Frostspine after a great beast: a trophy for the hall, the Bestiary and the hold\'s thanks'},
  crowning: {sig: 'hm-kings-lists', name: 'the crowning of the King\'s Lists', at: P => P.id === 'highmoor', from: 15, len: 4, cycle: () => 28,
    for: 'the top three of the King\'s Lists are crowned before the crowd in the tiltyard; a hero of the guild among them is famous for a month'},
  // the second batch (iq-m5-047): court day each week, a ship launched now and then, the Anvil Trial and the regatta each
  // festival month, the stilt races on Reedmarsh's feast days, and each village's wake on its own saint's day. Court day,
  // the launches and the stilt races come round often: the Steward stays for them when the Company is there, but never
  // takes it there for them (steer: false; with them steered, contracts fell by a tenth over 60 days)
  courtday: {sig: 'hm-court-day', name: 'court day', at: P => P.id === 'highmoor', from: 10, len: 6, cycle: () => 7, steer: false,
    for: 'the palace hears petitions in the Hall of Petitions, and a hero of the guild may speak for one of the poor: a noble house\'s regard and the thanks of the petitioner\'s town'},
  launch: {sig: 'sm-launch-day', name: 'a ship\'s launch', at: P => P.id === 'saltmere', from: 11, len: 4, steer: false, cycle: (seed, id) => 19 + hashSeed('launchcycle', seed, id) % 8,
    for: 'the shipwrights launch a new ship and the whole port turns out: spirits and the port\'s thanks, and a guild in high standing may name her'},
  anviltrial: {sig: 'ch-anvil-trial', name: 'the Anvil Trial', at: P => P.id === 'cinderhold', from: 9, len: 8, cycle: () => 28,
    for: 'the forgemasters judge a trial of smiths: with a smith on its books the guild may enter, for a forgemark on a piece of the Company\'s gear'},
  stiltraces: {sig: 'rm-stilt-races', name: 'the stilt races', at: P => P.id === 'reedmarsh', from: 14, len: 4, steer: false, cycle: (seed, id) => 11 + hashSeed('stiltcycle', seed, id) % 4,
    for: 'the young of the town race on stilts across the channels and guests may try: spirits, bonds and the town\'s laughter'},
  regatta: {sig: 'gw-regatta', name: 'the Grey regatta', at: P => P.id === 'town', from: 10, len: 5, cycle: () => 28,
    for: 'the river town races its boats on the Grey and the Company crews one: a win lifts the whole Company and brings the winners\' pennant home'},
  wake: {sig: 'vil-patron-wake', name: 'the village wake', at: P => P.kind === 'village', from: 9, len: 10, cycle: (seed, id) => 61 + hashSeed('wakecycle', seed, id) % 23,
    for: 'the village keeps its saint\'s day with a procession, a fair on the green and a tug of war: spirits, the village\'s thanks and the saint\'s blessing for the next contract'}};
const feastDays = (seed, k, id) => { const F = FEASTS[k], c = F.cycle(seed >>> 0, id), off = hashSeed('feastday', seed >>> 0, k, id) % c; return [c, off]; };
/* the feast on in a place at hour H (or null): {k, start, end, name} */
export function feastAt(seed, placeId, H){
  const P = placeById(placeId); if (!P) return null;
  for (const [k, F] of Object.entries(FEASTS)){ if (!F.at(P)) continue; const [c, off] = feastDays(seed, k, placeId);
    for (const d of [Math.floor(H/24), Math.floor(H/24) - 1]){ if (d < 0 || ((d - off) % c + c) % c) continue; const start = d*24 + F.from, end = start + F.len; if (H >= start && H < end) return {k, start, end, name: F.name, place: placeId}; } }
  return null;
}
/* the next time a feast in a place starts or is on, from hour H: {k, start, end, name, place} */
export function feastNext(seed, placeId, H){
  const P = placeById(placeId); if (!P) return null; let best = null;
  for (const [k, F] of Object.entries(FEASTS)){ if (!F.at(P)) continue; const [c, off] = feastDays(seed, k, placeId), d0 = Math.floor(H/24) - 1;
    let d = d0 + ((off - d0) % c + c) % c; while (d*24 + F.from + F.len <= H) d += c;
    const q = {k, start: d*24 + F.from, end: d*24 + F.from + F.len, name: F.name, place: placeId}; if (!best || q.start < best.start) best = q; }
  return best;
}
/* every feast coming in the next hours (for the Steward and the realm card), soonest first */
export function feastsAhead(seed, H, hours){ const out = [];
  for (const P of PLACES){ const q = feastNext(seed, P.id, H); if (q && q.start < H + hours) out.push(q); }
  return out.sort((a, b) => a.start - b.start);
}
/* a feast in words, for the Steward's card and the feed: "the Eel Run in Reedmarsh" and what it is for */
export const feastName = q => `${q.name} in ${(placeById(q.place) || {name: 'a place now gone'}).name}`;
export const feastFor = q => FEASTS[q.k].for;

/* ------------------------------------------------------------------ standing in every town */
/* the five steps, from the place's regard (-50 to 100) */
export const STEPS = ['Strangers', 'Known', 'Friends', 'Freemen of the town', 'Heroes of the town'];
export const STEP_AT = [-Infinity, 10, 30, 55, 80];
export const stepOf = regard => { let s = 0; for (let i = 1; i < STEP_AT.length; i++) if (regard >= STEP_AT[i]) s = i; return s; };
/* prices a few per cent lower with each step (the services, the life engine's spending) */
export const STEP_PRICE = [1, .97, .94, .91, .88];
export const STEP_REWARD = [
  'Prices as for anyone. Visits and good deeds raise the guild\'s standing here.',
  'Prices 3% lower, and the town\'s gossips bring the guild first word of local work and rumours.',
  'Prices 6% lower, a free bed at the inn, better recruits, and a forward camp here costs a fifth less to set up.',
  'Prices 9% lower, and a named friend in town who greets the Company and brings it local work.',
  'Prices 12% lower, the freedom of the town, and the place\'s own best reward.'];
/* the place's own best reward at Heroes of the town */
export const TOP = {
  saltmere: 'First pick at the night market: a curio from it every stay, while any is left to find.',
  reedmarsh: 'The lead weir at the Eel Run: the catch is doubled.',
  town: 'The teller\'s chair at the Drowned Lantern: a won tale night always sends a recruit to the hall.',
  millbrook: 'The best table in the parlour: the notable of the night is never a fraud.',
  highmoor: 'The freedom of the city: beds, meals and baths in Highmoor are free.',
  cinderhold: 'The freedom of the town: the great forge works the Company\'s gear at no charge.',
  hrimgard: 'A seat at the jarl\'s table: the castle\'s feast is open to the Company at every stay.',
  village: 'The head of the harvest table: Harvest Home lifts the spirits of every hero at the hall as well.'};
export const topOf = P => P ? TOP[P.id] || (P.kind === 'village' ? TOP.village : 'The freedom of the town: beds and meals here are free.') : '';
const recOf = (g, id) => (g && g.life && g.life.places && g.life.places[id]) || null;
/* a place's standing now: {step, name, regard, frac (to the next step), next (its name), lo, hi} */
export function standingAt(g, placeId){
  const rec = recOf(g, placeId), regard = rec ? rec.regard : 0, step = stepOf(regard), lo = step ? STEP_AT[step] : 0, hi = STEP_AT[step + 1];      // (a town cool towards the guild shows an empty bar)
  return {step, name: STEPS[step], regard, next: STEPS[step + 1] || null, frac: hi == null ? 1 : Math.max(0, Math.min(1, (regard - lo)/(hi - lo))), lo, hi: hi == null ? 100 : hi};
}
export const stepAt = (g, placeId) => standingAt(g, placeId).step;
export const priceAt = (g, placeId) => STEP_PRICE[stepAt(g, placeId)];
/* a regard change that is a misdeed (smuggling, a brawl, a lost bout) or a deed */
export const MISDEED = -1;

/* ------------------------------------------------------------------ small facts about places */
/* a river runs through it (its road node is a landing on a river): the lantern festival floats its lanterns down it */
export const onRiver = P => !!P && RIVERS.some(Rv => Rv.landings.includes(P.node));
/* the region a place belongs to */
export const regionOfPlace = P => (P && P.region) || 'vellmarch';
export { REGIONS };
/* a change in a place's regard: a misdeed costs in full; a good turn counts for less the better the town already
   thinks of the guild, so standing is earned over many visits (Heroes of the town after some forty stays of good work) */
export const REGARD_TUNE = {gain: .7, ease: 115};
export function addRegard(rec, v){ if (!rec || !v) return; const k = v > 0 ? REGARD_TUNE.gain*Math.max(.12, 1 - Math.max(0, rec.regard)/REGARD_TUNE.ease) : 1;
  rec.regard = Math.max(-50, Math.min(100, rec.regard + v*k)); }

/* ------------------------------------------------------------------ the second batch's small facts (iq-m5-047) */
/* every place's own saint (from the place itself, so the same in every realm): a village keeps its saint's day as a wake
   (vil-patron-wake), and a town's saint's day (sim/events.js saintsday) is kept for its own saint, not one for all */
export const SAINTS = ['Saint Aldhelm', 'Saint Brannoc', 'Saint Cuthwen', 'Saint Edith of the Ford', 'Saint Fursey', 'Saint Gwenna', 'Saint Hild', 'Saint Ivo the Ferryman', 'Saint Kenelm', 'Saint Leofa',
  'Saint Mabyn', 'Saint Neot', 'Saint Orra', 'Saint Petroc', 'Saint Rumon', 'Saint Sativola', 'Saint Tudno', 'Saint Wenna', 'Saint Winwaloe', 'Saint Elwyn'];
const SAINT_OF = {highmoor: 'Saint Orra', town: 'Saint Orra', saltmere: 'Saint Ivo the Ferryman', cinderhold: 'Saint Petroc', hrimgard: 'Saint Hild', reedmarsh: 'Saint Neot'};
export const saintOf = P => !P ? 'Saint Orra' : SAINT_OF[P.id] || SAINTS[hashSeed('saint', P.id) % SAINTS.length];
/* the prizes and keepsakes of the second batch: a shelf of their own in the archive's cabinet (sim/curios.js 'prizes',
   open: never a set to complete). [id, name, set, where, the activities that give it, shape, colours, what it is] */
export const PRIZES = [
  ['pz_writ', 'A royal writ', 'prizes', 'highmoor', ['courtday'], 'card', ['#f2e8d0', '#b83a3a'], 'Sealed in red wax with the royal arms: the court\'s thanks to the guild that spoke for the poor.'],
  ['pz_chock', 'A launching chock', 'prizes', 'saltmere', ['launch'], 'tally', ['#a87e50', '#3a5aa8'], 'The oak wedge knocked out from under a new ship\'s keel, the ship\'s name cut into it.'],
  ['pz_ribbon', 'The Anvil Trial\'s ribbon', 'prizes', 'cinderhold', ['anviltrial'], 'favour', ['#d8a83a', '#2a2c34'], 'Black and gold, tied to the winning piece by the forgemasters themselves.'],
  ['pz_saga', 'The saga board', 'prizes', 'hrimgard', ['saga'], 'board', ['#6a4c24', '#e8d27a'], 'Black oak carved with five verses of the guild\'s deeds; it hangs in the great hall.'],
  ['pz_stilt', 'A carved stilt', 'prizes', 'reedmarsh', ['stiltraces'], 'stilt', ['#c8ae78', '#2e7a4e'], 'The stilt-makers\' prize for a guest who won a race and kept their feet.'],
  ['pz_pennant', 'The regatta pennant', 'prizes', 'town', ['regatta'], 'pennant', ['#3a6ab8', '#f2d266'], 'The winners\' pennant of the Grey regatta, blue and gold, flown from the stern.'],
  ['pz_brooch', 'A bronze brooch from the downs', 'prizes', 'millbrook', ['barrowwatch'], 'badge', ['#b88a3a', '#3a4a42'], 'Green with age; it lay in the grass where the lights were seen on the barrows.'],
  ['pz_shoe', 'A colt\'s first shoe', 'prizes', 'thornby', ['colt'], 'shoe', ['#9a9aa8', '#5a3a20'], 'The first shoe a wild colt of the moors ever wore, kept by the rider who gentled it.'],
  ['pz_wisp', 'A wisp-lantern', 'prizes', 'fenwick', ['wisps'], 'jar', ['#b8f0c8', '#3a4a2a'], 'An old horn lantern found in a cache on the fen; on still nights it glows a little green.'],
  ['pz_coal', 'A burner\'s charcoal heart', 'prizes', 'ashby', ['clamp'], 'stone', ['#2a2026', '#e8602a'], 'The perfect lump from the heart of a clamp, kept by the burners for luck.'],
  ['pz_goatbell', 'A kid\'s bell', 'prizes', 'coldwater', ['flock'], 'bell', ['#c0c6d2', '#7a5a30'], 'The little bell of a kid found on the scree before a storm; the herders gave it to the guild.'],
  ['pz_shipbell', 'A wreck\'s bell', 'prizes', 'gullhaven', ['lifeboat'], 'bell', ['#d8a83a', '#2a5a8c'], 'A ship\'s bell the sea gave back after a storm, given by the captain whose crew the lifeboat saved.']];
