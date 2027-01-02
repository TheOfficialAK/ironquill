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
import { NEW_OWN, NEW_SIG_TABLE, NEW_BLD_TABLE, NEW_PRIZES } from './newplaces.js';      // the new places on today's map
import { NORTH_OWN, NORTH_SIG_TABLE, NORTH_BLD_TABLE } from './northplaces.js';      // the north's places (M6.7, iq-m5-352)
import { hashSeed } from './rng.js';

/* ------------------------------------------------------------------ place first: each place's own things to do */
export const OWN = {
  town: ['yarns', 'talltales', 'quay', 'regatta', 'militia'],
  highmoor: ['study', 'lore', 'noble', 'gardens', 'feast', 'play', 'song', 'tourney', 'duel', 'wager', 'race', 'arena', 'tailor', 'counting', 'almsgiving', 'lists', 'crowning', 'courtday', 'threads', 'beggarking', 'localfit'],
  saltmere: ['docks', 'boat', 'smugglers', 'tattoo', 'fishing', 'nightmarket', 'launch', 'gullrock', 'freetrade', 'localfit'],
  cinderhold: ['masterwork', 'mine', 'jeweller', 'slaghills', 'seam', 'anviltrial', 'cutters', 'furnacenight', 'localfit'],
  hrimgard: ['longhouse', 'hunt', 'feast', 'furs', 'longhunt', 'lodge', 'saga', 'icefish', 'holmgang', 'localfit'],
  reedmarsh: ['boat', 'fishing', 'weirs', 'eelrun', 'stiltraces', 'knotcords', 'lowwater', 'localfit'],
  millbrook: ['notables', 'mill', 'barrowwatch', 'millwheel'],
  thornby: ['coaching', 'stables', 'colt', 'hedgelay', 'drovers'],
  fenwick: ['reedcut', 'eelpots', 'wisps', 'thatchbee', 'herbround'],
  ashby: ['charcoal', 'carters', 'clamp', 'burnerstale', 'cairns'],
  coldwater: ['passwatch', 'hunt', 'flock', 'passlog', 'lasthearth'],
  gullhaven: ['nets', 'fishing', 'docks', 'boat', 'lifeboat', 'moontide', 'eggs'],
  // the trailhead hamlets (iq-m5-208, sim/pursuits2.js): the High Fells' guides, mules and lamp; the forest edge's woodcutters, loaf and moot
  cragfoot: ['fellguide', 'mulestring', 'felllamp'],
  fernhythe: ['felling', 'firstloaf', 'wealdmoot'],
  // the south's hamlets (iq-m5-309, sim/hamlets.js): Stoneacre's masons and its bounds; Kellbridge's bridge lamp and the carriers' ford
  stoneacre: ['dressstone', 'bounds'],
  kellbridge: ['bridgevigil', 'kellford'],
  // SF2 to SF4's hamlets (iq-m5-309, sim/hamlets.js): Saltcote's pans and first salt, Hythe Cross's market and punt,
  // Westmarch End's shearing and sheep wash, Withy Holme's withies and basket house
  saltcote: ['saltpan', 'firstsalt'],
  hythecross: ['crossmarket', 'merepunt'],
  westmarch: ['shearing', 'sheepwash'],
  withyholme: ['withycut', 'basketweave'],
  // the houses' seats (iq-m5-189, sim/houseseats.js): court with the house, its feast day, a patron contract asked in person; Morrandt's hunt
  varrowmill: ['seatcourt', 'loafmass', 'patronask', 'mill'],
  ashcombe: ['seatcourt', 'roadfeast', 'patronask', 'coaching'],
  morrandt: ['seatcourt', 'holdnight', 'patronask', 'seathunt', 'hunt']
};
const KIND_OWN = {village: ['harvesthome', 'wake'], fair: ['fortune', 'arena', 'wager', 'duel', 'play', 'song', 'prizering', 'mummers', 'beastshow']};
/* the places the world makes and unmakes, by what they are (iq-m5-189): a caravan's camp, a house's war camp, a new village */
const DYN_OWN = {caravan: ['signon', 'fartales'], war: ['sortie', 'housedrill'], village: ['firstyear']};
/* a place's own activities (by id, then by kind) */
export function ownOf(P){ if (!P) return []; return [...new Set([...(OWN[P.id] || []), ...(KIND_OWN[P.kind] || []), ...(P.dyn && !P.guild ? DYN_OWN[P.dyn] || [] : [])])]; }
/* the life engine's tilt (tools/lifetest.mjs measures it: 20 to 30% of a stay's hours on the place's own things) */
export const PLACE_TUNE = {on: true, home: 1.6, block: 3,
  // the weight by place, measured (tools/lifetest.mjs) so each lands in the 20 to 30% band: a capital has a dozen things
  // of its own and needs little help; a village one or two, and its stay is short and mostly asleep
  homeOf: {saltmere: .9, highmoor: .85, coldwater: 1, hrimgard: 1.05, cinderhold: .7, thornby: 2.4, ashby: 2.8, millbrook: 2.2, fenwick: 1.0, gullhaven: 1.8, varrowmill: 2.3, ashcombe: 2.1, morrandt: 1.1, cragfoot: 3.4, fernhythe: 3, stoneacre: 3.2, kellbridge: 3.2, saltcote: 3.2, hythecross: 5.2, westmarch: 3.6, withyholme: 3.4},
  blockOf: {village: 2, highmoor: 8, coldwater: 4, hrimgard: 4, cinderhold: 4, cragfoot: 1, fernhythe: 1, stoneacre: 1, kellbridge: 1, saltcote: 1, hythecross: 1, westmarch: 1, withyholme: 1}};

Object.assign(OWN, NORTH_OWN, NEW_OWN);      // the north's places (M6.7, iq-m5-352)
/* the great northern places' other things of their own, from the life engine's older activities where they fit the place */
for (const [id, more] of Object.entries({kettlewick: ['hunt', 'flock'], ambermouth: ['docks', 'fishing', 'boat'], starfall: ['mine', 'wager'], frostwold: ['longhouse', 'hunt', 'furs', 'saga'], whalesend: ['fishing', 'docks', 'boat'], hearthwain: ['hunt'], driftholm: ['fishing']})) OWN[id] = [...OWN[id], ...more];
for (const id of [...Object.keys(NORTH_OWN), ...Object.keys(NEW_OWN)]){ PLACE_TUNE.homeOf[id] = PLACE_TUNE.homeOf[id] || 3; PLACE_TUNE.blockOf[id] = PLACE_TUNE.blockOf[id] || 1; }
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
    forWhat: 'Spirits, a little renown, and people looking for a guild the next day; a flat tale earns jeers.'},
  'mb-notables': {name: 'Who\'s at the inn tonight', place: 'millbrook', bld: 'parlour',
    what: 'Millbrook\'s inn stands on the Highmoor road, and each night someone worth meeting sits in its parlour.',
    forWhat: 'A master smith\'s offer, a skill book, a noble house\'s ear, a far rumour or a recruit; some are frauds.'},
  'vil-harvest-home': {name: 'Harvest Home', kind: 'village', bld: 'barn',
    what: 'Each village cuts its last sheaf, dresses it as a corn dolly and holds supper in its harvest barn.',
    forWhat: 'Spirits, the village\'s thanks, and the village\'s own corn dolly for the cabinet.'},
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
    forWhat: 'Spirits; renown once for each saga, and the saga board in the great hall gives the Company heart as it sets out for its next fights.'},
  'rm-stilt-races': {name: 'The stilt races', place: 'reedmarsh', bld: 'stiltloft',
    what: 'On feast days the young of Reedmarsh race on stilts across the channels and boardwalks, and guests may try. Most fall in.',
    forWhat: 'Spirits and the town\'s laughter; a carved stilt for a winner. A dunking costs pride, a bad fall an hour or two.'},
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
    forWhat: 'A little gold and a little renown for a strong hero who lasts or wins; bruises and pride for the rest.'},
  // the third batch (iq-m5-189, sim/pursuits.js and sim/wayfare.js): the rest of the place ideas, each with a building of
  // its own (two share theirs: the burners tell what they see in their bothy, the caravan's fire and its master's wagon)
  'hm-reading-room': {name: 'Threads in the Great Library', place: 'highmoor', bld: 'rollsroom',
    what: 'A bookish hero follows one thread through the library\'s old rolls across a few visits, the keeper of the rolls turning up the next one each time.',
    forWhat: 'A thread ends in a find: a hidden way into a dungeon, or how its master fights, known before the Company goes in; experience, and now and then a skill book. A thread can run cold.'},
  'hm-beggar-king': {name: 'The Beggar King of the Warrens', place: 'highmoor', bld: 'ragcourt',
    what: 'In Highmoor\'s poor quarter a blind old man holds court over the city\'s beggars and urchins, who see everything.',
    forWhat: 'Alms and an evening of listening: word of a rival\'s raid on the hall a day sooner, and news of the Cult and the other guilds. Now and then his word is wrong.'},
  'sm-island-run': {name: 'A day\'s sail to Gull Rock', place: 'saltmere', bld: 'smackhouse', scene: true,
    what: 'A fishing smack takes the Company out to Gull Rock for the day: a seal colony, a wreck on the rocks, a hermit\'s cell and a sea cave, home on the evening tide.',
    forWhat: 'Finds from the wreck, a curio, now and then a lead on a relic; the Bestiary\'s sea beasts if something lives in the cave; the fishers\' regard. Never in a storm.'},
  'sm-free-traders': {name: 'The Free Traders or the Customs House', place: 'saltmere', bld: 'customhouse',
    what: 'Smugglers work Saltmere\'s night shore. A Bold guild helps the Free Traders land their boats; a Careful one walks the shore with the customs men.',
    forWhat: 'The Free Traders pay in gold and now and then a free passage by ship; the customs men in thanks and a reward, and fewer Cult arms on the coast. Caught smuggling: a fine and lost standing.'},
  'ch-cutters-mark': {name: 'The gem-cutters\' marks', place: 'cinderhold', bld: 'cuttershall',
    what: 'The cutters\' guild takes a hero as an apprentice over several visits: an Apprentice\'s mark, a Journeyman\'s, then a Master\'s.',
    forWhat: 'With a mark, one of the gems the Company carries may be recut a grade finer on the benches each visit, once a gem and for a fee. A recut can crack: the gem keeps its grade and the fee is lost.'},
  'ch-furnace-night': {name: 'Furnace Night', place: 'cinderhold', bld: 'furnacehouse',
    what: 'Each festival month the great furnaces are relit, iron runs through the square in a glowing channel, and the bold walk the fire-path barefoot over the cooling slag.',
    forWhat: 'Spirits and the town\'s regard; a hero who walks it through unscathed wins an Ember charm. Scorched feet cost an hour or two and some pride.'},
  'hg-ice-fishing': {name: 'Ice-fishing on the lake', place: 'hrimgard', bld: 'icehut',
    what: 'On cold mornings the hold\'s folk cut holes in the lake ice and sit on stools over them, and a hero joins them.',
    forWhat: 'Spirits (the patient love it), fish for the Company\'s larder on its next contract, the hold\'s regard. Through the ice: a chill of a few hours.'},
  'hg-holmgang': {name: 'Holmgang', place: 'hrimgard', bld: 'lawhouse',
    what: 'Now and then a hold warrior who thinks little of southern guilds calls a hero of the Company to a formal duel inside hazel poles. First blood ends it.',
    forWhat: 'Won: the hold\'s respect, and a warrior from the longhouse may ask to join. Lost: pride, and a wound of an hour or two.'},
  'rm-knot-cords': {name: 'The knot-cord keepers', place: 'reedmarsh', bld: 'cordhouse',
    what: 'The stilt-folk keep their records in knotted cords. Once the guild is among Reedmarsh\'s friends, the elders untie the old cords for it.',
    forWhat: 'What the cords tell of the drowned places of the Gloamfen, where the floors flood and which doors are false: on the Company\'s next contract there, its first traps are known before it goes in.'},
  'rm-low-water': {name: 'The bell tower at low water', place: 'reedmarsh', bld: 'bellhut',
    what: 'Each festival month the water drops far enough to reach the top room of the old bell tower, sunk when the marsh rose, and a boatman takes a hero in for an hour.',
    forWhat: 'A curio, now and then a lead on a relic, a part of the drowned bell\'s story. If the water comes back early, anything dropped is fished out the next month.'},
  'gw-militia': {name: 'Drilling the Greywater militia', place: 'town', bld: 'militiahall',
    what: 'Heroes of the guild who fight at the front drill Greywater\'s militia on the green: shield walls, pikes and the watch bell.',
    forWhat: 'Experience for the teacher and the town\'s regard. A steady militia fights a Cult raid on Greywater even while the Company is away, the better drilled the stronger; left alone, it slackens. It never fights in the hall\'s raids.'},
  'mb-mill-wheel': {name: 'The mill wheel in flood', place: 'millbrook', bld: 'sluicehouse',
    what: 'In heavy rain the brook floods, the wheel jams with branches and the millrace runs wild, and strong heroes wade in with poles and ropes.',
    forWhat: 'The flour is saved: bread and supplies stay cheap in Greywater and Highmoor for a few days, and Millbrook is grateful. Swept off their feet: an hour or two.'},
  'th-hedge-laying': {name: 'The hedge-laying match', place: 'thornby', bld: 'hedgeshed',
    what: 'Each festival month every man and woman of Thornby lays a length of hedge with billhook and stakes, and guests are given a stretch and judged with the rest.',
    forWhat: 'Spirits and the village\'s regard; strong heroes shine, and a winner\'s billhook goes to the hall. Cut hands for an hour.'},
  'th-drovers-night': {name: 'Drovers\' night', place: 'thornby', bld: 'droveyard',
    what: 'Twice a festival month the drovers bring their herds down from the north and fill the drove yard and the inn with stories of the Frostspine and the Cinder Reach.',
    forWhat: 'Word of dungeons in the north, charted sooner; a paid stretch guarding the herds on the road, where rustlers may come; the village\'s regard.'},
  'fw-thatching-bee': {name: 'A thatching bee', place: 'fenwick', bld: 'reedstore',
    what: 'Now and then a roof in Fenwick needs new reed: the cutters bring bundles, everyone climbs, the roof is done by sundown and there is a supper.',
    forWhat: 'Spirits and the village\'s regard, strong and cheerful heroes most. A fall from the ladder costs an hour or two.'},
  'fw-herb-wife': {name: 'The herb-wife\'s round', place: 'fenwick', bld: 'herbhouse',
    what: 'Fenwick\'s herb-wife walks the fen at dawn for marsh herbs, and a hero carries the basket and learns which plant does what.',
    forWhat: 'A fen tonic for the Company: once, in a dungeon\'s fog, it clears the eyes. The village\'s regard; leech bites.'},
  'ab-burners-eyes': {name: 'What the burners see', place: 'ashby', bld: 'bothy',
    what: 'The burners live in the woods all season and see who passes at night. Over the clamp they tell it: hooded men, carts with no marks, a camp in a hollow.',
    forWhat: 'Once a visit: a Cult cell found and broken up (the Cult\'s threat a little lower), word of the other guilds. Acting on it can mean a fight.'},
  'ab-ash-cairns': {name: 'Raising the ash-road cairns', place: 'ashby', bld: 'cartyard',
    what: 'Ash and wind knock down the cairns that mark the road to Cinderhold, and the carters ask the Company to raise the fallen ones on its way.',
    forWhat: 'For some days the ash roads are a little quicker and the dangers on them a little rarer; the carters\' regard. It costs a few hours\' work.'},
  'cw-pass-log': {name: 'Reading the pass', place: 'coldwater', bld: 'passhouse',
    what: 'Coldwater keeps the log of the pass. A hero climbs to the col with the pass-keeper to look at the snow, and the log says open, heavy or shut for the next days.',
    forWhat: 'For a few days the Frostspine\'s roads hold fewer surprises for the Company, slides and wolves among them. Coldwater\'s regard; a small slide costs an hour or two.'},
  'cw-last-hearth': {name: 'The last hearth', place: 'coldwater', bld: 'refuge',
    what: 'Travellers come down from the pass half-frozen, and the Company carries them in to the fire of the pass refuge: a pedlar, a pilgrim, sometimes a hurt hero of a rival guild.',
    forWhat: 'A rival guild\'s goodwill if it is one of theirs, a pilgrim\'s blessing, now and then a recruit.'},
  'gh-moon-tide': {name: 'The moon tide', place: 'gullhaven', bld: 'driftstore',
    what: 'At the full moon\'s lowest tide each festival month the cove\'s sands give up what the sea took, and Gullhaven goes beachcombing with lanterns.',
    forWhat: 'A curio, salvage for the forge, now and then a message in a bottle and the story it tells. The tide turns fast: wet boots.'},
  'gh-cliff-eggs': {name: 'Egging on the cliffs', place: 'gullhaven', bld: 'eggerhut',
    what: 'While the gulls nest, from Seedtide to Highsun, the cove\'s young go down the cliffs on ropes for eggs, and a ranger is welcome on the rope.',
    forWhat: 'Spirits, the cove\'s regard and a little gold. A slip costs an hour or two.'},
  // the trailhead hamlets (iq-m5-208, sim/pursuits2.js): Cragfoot at the foot of the High Fells, Fernhythe on the Deepweald's edge
  'cf-fell-guides': {name: 'Out with the fell guides', place: 'cragfoot', bld: 'guidehut',
    what: 'Cragfoot\'s guides walk the first miles of the Crag Trail before anyone climbs it, over the scree and testing each snow bridge with a staff, and a hero goes with them.',
    forWhat: 'For a few days the High Fells\' roads hold fewer surprises for the Company; the guides\' regard and a little experience. A slip on the scree costs an hour or two.'},
  'cf-mule-string': {name: 'The mule string', place: 'cragfoot', bld: 'mulefold',
    what: 'Cragfoot\'s mules carry salt, flour and lamp oil up to the high shielings, and a hero leads the string up the stony track.',
    forWhat: 'A little of the shepherds\' coin, spirits and the hamlet\'s regard; now and then the muleteers\' bell for the cabinet. A kick costs an hour.'},
  'cf-fell-lamp': {name: 'The fell lamp', place: 'cragfoot', bld: 'guidehut',
    what: 'On dark nights the guides hang a lamp on their hut for whoever is still out on the fell, and a hero sits up with it.',
    forWhat: 'A benighted climber brought down safe, the hamlet\'s thanks and now and then a recruit; sometimes another light far up the fellside where no path runs.'},
  'fh-woodcutters': {name: 'Felling with the woodcutters', place: 'fernhythe', bld: 'fellerslodge',
    what: 'Fernhythe\'s woodcutters fell the trees at the forest\'s edge, never the old ones deeper in, and a hero takes a turn at the axe and the saw.',
    forWhat: 'A share of the timber\'s price, the hamlet\'s regard and a little experience; strong heroes and front fighters shine. A falling branch costs an hour or two.'},
  'fh-first-loaf': {name: 'The loaf for the hart', place: 'fernhythe', bld: 'fellerslodge',
    what: 'Each stay, at dawn or dusk when the deer come to the forest\'s edge, the woodcutters send a loaf out to the stone where the Greenway goes in under the trees, and a hero carries it.',
    forWhat: 'Spirits and the hamlet\'s regard; now and then the hart of the Greenway is seen, and its blessing goes with the Company to its next contract.'},
  'fh-weald-moot': {name: 'The Wealdkin\'s moot', place: 'fernhythe', bld: 'mootlodge',
    what: 'Now and then a Wealdkin envoy comes out of the trees to the moot-lodge at the forest\'s edge to trade salt and news, and a hero sits with them.',
    forWhat: 'Leaf-salve for the road (a draught), word of which ways under the trees are watched: for a few days the Deepweald\'s roads hold fewer surprises for the Company.'},
  // the south's hamlets (iq-m5-309, sim/hamlets.js): Stoneacre north-west of the capital, Kellbridge south-east of it
  'sa-mason-yard': {name: 'Dressing stone with the masons', place: 'stoneacre', bld: 'masonyard',
    what: 'Stoneacre\'s masons square grey blocks for Highmoor\'s walls in the yard by the green, and a hero takes a mallet and a chisel to one.',
    forWhat: 'A share of the masons\' pay, the hamlet\'s regard and a little experience; strong heroes and front fighters shine. A slip of the chisel costs an hour.'},
  'sa-bounds': {name: 'Beating the bounds', place: 'stoneacre', bld: 'masonyard',
    what: 'Once each stay the parish of Stoneacre walks its bounds from stone to stone across the down with willow wands, and a hero walks at the front.',
    forWhat: 'The hamlet\'s regard, spirits and the Company a little closer; now and then the legend of the stone that walks is heard.'},
  'kb-bridge-lamp': {name: 'The bridge lamp', place: 'kellbridge', bld: 'bridgechapel',
    what: 'On nights the carriers are late on the road, Kellbridge lights a lamp in the little chapel at the bridge\'s end to bring them over, and a hero keeps it.',
    forWhat: 'A late carrier\'s thanks and a coin or two, the hamlet\'s regard; now and then a bell heard under the arches where no bell is.'},
  'kb-carriers-ford': {name: 'The carriers\' ford', place: 'kellbridge', bld: 'bridgechapel',
    what: 'The old packhorse bridge is too narrow for the big wagons, so the carriers ford the Kell beside it, and a hero puts a shoulder to the wheel.',
    forWhat: 'A share of the carriage, the hamlet\'s regard and a little experience. A wetting, and now and then a wheel on a foot for an hour.'},
  // SF2 to SF4's hamlets (iq-m5-309, sim/hamlets.js): Saltcote on the strand north of Saltmere, Hythe Cross on the mere west
  // of Gullhaven, Westmarch End above the Grey, Withy Holme in the fen west of Fenwick
  'sc-salt-pans': {name: 'The salt pans', place: 'saltcote', bld: 'boilinghouse',
    what: 'Saltcote boils sea water down in broad lead pans over a driftwood fire, and a hero rakes the crust and carries the wet salt to the drying baskets.',
    forWhat: 'A share of the salt money, the hamlet\'s regard and a little experience. A boiling pan can scald a wrist for an hour.'},
  'sc-first-salt': {name: 'The first salt', place: 'saltcote', bld: 'boilinghouse',
    what: 'Once each stay, of a morning, the week\'s first salt goes from the boiling house in its oak box along the strand to the shrine to be blessed, and a hero carries it.',
    forWhat: 'The hamlet\'s regard and spirits; now and then the tale of the salt-wife of the strand is heard.'},
  'hc-cross-market': {name: 'The cross market', place: 'hythecross', bld: 'crosshouse',
    what: 'On market days the drovers bring their beasts in off the mere to the old cross house, and a hero cries their wares from its steps.',
    forWhat: 'A coin or two, the hamlet\'s regard and spirits. A light-fingered hand in the crowd now and then.'},
  'hc-mere-punt': {name: 'The mere punt', place: 'hythecross', bld: 'crosshouse',
    what: 'The drove road crosses the mere by a flat punt poled from the landing, a score of sheep at a time, and a hero takes the pole.',
    forWhat: 'A share of the fares, the hamlet\'s regard and a little experience; a ducking, now and then a kick from a ram, and the tale of the drover who never landed.'},
  'we-shearing': {name: 'The shearing', place: 'westmarch', bld: 'shearbarn',
    what: 'Westmarch End\'s great barn is where the march\'s flocks come to be shorn and dipped, and a hero works the boards with the shearers.',
    forWhat: 'A share of the wool money, the hamlet\'s regard and a little experience. A nick of the shears for an hour, now and then.'},
  'we-sheep-wash': {name: 'The sheep wash', place: 'westmarch', bld: 'shearbarn',
    what: 'Once each stay the hamlet dams its brook below the barn and washes the flock through the pool, and a hero stands in the water.',
    forWhat: 'The hamlet\'s regard, spirits and the Company a little closer; a soaking; now and then the tale of the grey shepherd.'},
  'wh-withy-cut': {name: 'Cutting withies', place: 'withyholme', bld: 'baskethouse',
    what: 'The willow holts round Withy Holme are cut each year at the stool, and a hero cuts and bundles the rods with the holme folk.',
    forWhat: 'A share of the rods\' price, the hamlet\'s regard and a little experience. A slip into the dyke, and now and then a cut hand.'},
  'wh-basket-house': {name: 'The basket house', place: 'withyholme', bld: 'baskethouse',
    what: 'From the afternoon into the evening the basket-makers weave eel hives and creels by the lamp in their long low house, and a hero sits on the floor with them.',
    forWhat: 'A coin, spirits and the hamlet\'s regard; now and then the tale of the weeping willow.'},
  'fair-mummers': {name: 'The mummers play the guild', kind: 'fair', bld: 'mummerscart',
    what: 'The travelling players stage the guild\'s own deeds from what the realm has heard: badly, loudly, with a painted dragon.',
    forWhat: 'Once a fair: spirits (or blushes) and a little renown; a hero with a deed in the play gets a laugh line.'},
  'fair-beast-show': {name: 'The beast show', kind: 'fair', bld: 'beastwagon',
    what: 'A showman keeps a caged beast at the fair. The Company can buy it free and see it back to the wild; now and then it breaks out first.',
    forWhat: 'The Bestiary notes its kind, the fair\'s regard and spirits; a freed beast goes to the guild\'s menagerie if one is built. Gold to free it; a chase if it breaks out.'},
  'car-ride-along': {name: 'Riding with the caravan', dyn: 'caravan', bld: 'masterwagon',
    what: 'When a caravan camps by the road, the Company can ride as its guards for a stretch.',
    forWhat: 'A guard\'s pay and the merchants\' goods at a guard\'s discount while it stays; caravans draw bandits.'},
  'car-far-tales': {name: 'Tales from the edge of the map', dyn: 'caravan', bld: 'masterwagon',
    what: 'Round the caravan\'s fire at night the merchants talk of where they came from: the far coasts and the lands past the Frostspine.',
    forWhat: 'Word that charts dungeons far from the hall, and now and then a curio from far away.'},
  'war-sortie': {name: 'The house\'s sortie', dyn: 'war', bld: 'commandtent',
    what: 'A noble house\'s war camp musters against a lair nearby, and the Company rides out with the house\'s soldiers and fights beside them.',
    forWhat: 'The house\'s regard, a good deal of it; experience, a cut of the spoils and the lair cleared. A real fight: wounds of hours.'},
  'war-drill': {name: 'Drill with the house\'s men', dyn: 'war', bld: 'commandtent',
    what: 'The camp\'s sergeants run drills from dawn, and the Company\'s fighters join in and teach.',
    forWhat: 'Experience and a little of the house\'s regard.'},
  'nv-first-year': {name: 'The first year', dyn: 'village', bld: 'settlerhut',
    what: 'A new village needs everything at once: a well dug, a barn raised, a fence set. Each time the Company stops there it lends a hand.',
    forWhat: 'The village\'s regard; with enough hands it grows its next service sooner, and a founding stone names the guild that helped it stand.'},
  'house-seats': {name: 'The houses\' seats', places: ['varrowmill', 'ashcombe', 'morrandt'], bld: 'seathall',
    what: 'Each of the three noble houses keeps its seat in a village of its own: Varrow Mill, Ashcombe and Morrandt, a manor and its great hall where the house holds court, feasts and, in the north, hunts.',
    forWhat: 'Court with the house raises its regard for the guild; the house\'s own feast day; once a week a patron contract asked for in person; and the house\'s perk is told where it comes from.'},
  'local-craft': {name: 'Local crafts against the weather', places: ['hrimgard', 'reedmarsh', 'cinderhold', 'saltmere', 'highmoor'], bld: 'fitter',
    what: 'Each of five places has craftsmen who make one thing nobody else does: fur linings, oilcloth, ash veils, sharkskin grips and silk padding.',
    forWhat: 'One fitting a piece of gear, fitted in a few hours of a stay: it blunts one dungeon weather (frost, flood, ash, the wet or drafts) for its wearer. A new fitting replaces the old.'}};
/* the buildings: a use for the towns' closed buildings (view/buildart.js USE), its name and its tip */
export const BUILDINGS = {
  keepers: {name: 'The Keepers of the Stair\'s lodge', what: 'A long lodge of timber and stone at the foot of the Unending, ropes and litters hung on its walls, the rope lift\'s windlass in its yard.', forWhat: 'The Keepers carry the fallen down from the tower and run the lift from its landings to the Foot.'},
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
  prizebooth: {name: 'The prize ring', sig: 'fair-prize-ring', what: 'A great striped booth with a roped ring inside, the strongman\'s name painted over the flap.', forWhat: 'Each day of the fair a strong hero may try their luck in the ring.'},
  // the third batch (iq-m5-189)
  rollsroom: {name: 'The rolls room', sig: 'hm-reading-room', what: 'The Great Library\'s old wing of shelved rolls and chained ledgers, a long table under a lantern and the keeper of the rolls at his desk.', forWhat: 'A bookish hero follows a thread through the rolls here, a few visits long.'},
  ragcourt: {name: 'The Rag Court', sig: 'hm-beggar-king', what: 'A tumbledown hall in the Warrens, patched with sailcloth, where the blind Beggar King sits on a crate among his people.', forWhat: 'Once a visit, alms and an evening of listening buy what the city\'s beggars have seen.'},
  smackhouse: {name: 'The smack-masters\' house', sig: 'sm-island-run', what: 'A tarred fishers\' house on the quay where the smacks that sail to Gull Rock tie up, nets drying on its rails.', forWhat: 'A day\'s sail to Gull Rock sets out from here, once a stay, never in a storm.'},
  customhouse: {name: 'The Customs House', sig: 'sm-free-traders', what: 'A stone house on the quay with the Crown\'s arms over its door, a lantern at the shore steps and the customs men\'s boat below.', forWhat: 'At night the Company walks the shore from here with the customs men, or slips down the steps to help the Free Traders land.'},
  cuttershall: {name: 'The Cutters\' Hall', sig: 'ch-cutters-mark', what: 'The gem-cutters\' guild hall, its long benches of cutting wheels under tall north windows, the marks of its masters over the door.', forWhat: 'A hero takes a lesson here each visit towards the cutters\' marks, and the guild\'s gems are recut on its benches.'},
  furnacehouse: {name: 'The great furnace house', sig: 'ch-furnace-night', what: 'The town\'s oldest furnace under a tall stone stack, its tapping channel running out to the square.', forWhat: 'Relit each festival month for Furnace Night: iron runs through the square and the bold walk the fire-path.'},
  icehut: {name: 'The ice-fishers\' hut', sig: 'hg-ice-fishing', what: 'A turf-roofed hut at the lake\'s edge, ice-saws and stools stacked by its door and the catch hung to freeze.', forWhat: 'On cold mornings the hold goes out on the ice from here, and a hero joins them.'},
  lawhouse: {name: 'The lawspeaker\'s house', sig: 'hg-holmgang', what: 'The lawspeaker\'s hall of carved logs, with the hazel poles of the holmgang ground stacked against its wall.', forWhat: 'A challenge to holmgang is called here, and fought on the ground beside it.'},
  cordhouse: {name: 'The knot-cord house', sig: 'rm-knot-cords', what: 'A round house on stilts by the temple, its walls hung with the knotted cords of the stilt-folk\'s records.', forWhat: 'Once the guild is among Reedmarsh\'s friends, the elders read the old cords for it here.'},
  bellhut: {name: 'The bell boatman\'s house', sig: 'rm-low-water', what: 'A boatman\'s house on its stilts, facing out across the water to the top of the drowned bell tower.', forWhat: 'At low water each festival month the boatman rows a hero from here into the tower\'s top room.'},
  militiahall: {name: 'The militia\'s drill hall', sig: 'gw-militia', what: 'A plain timber hall by the green, pikes racked inside and the watch bell hung in its gable.', forWhat: 'The guild\'s front-line fighters drill Greywater\'s militia from here.'},
  sluicehouse: {name: 'The sluice house', sig: 'mb-mill-wheel', what: 'The miller\'s stone sluice house over the millrace, its gate wheel, poles and ropes ready for a flood.', forWhat: 'In heavy rain the strong go out from here to free the jammed wheel.'},
  hedgeshed: {name: 'The hedgers\' shed', sig: 'th-hedge-laying', what: 'A long open-fronted shed where the billhooks hang and the hazel stakes and binders are stacked.', forWhat: 'The hedge-laying match starts from here each festival month.'},
  droveyard: {name: 'The drove yard', sig: 'th-drovers-night', what: 'A walled yard of pens and a drovers\' bothy by the road north, where the herds stand overnight.', forWhat: 'Twice a festival month the drovers come in, and their herds need guards on the road on.'},
  reedstore: {name: 'The reed store', sig: 'fw-thatching-bee', what: 'A long barn stacked to the rafters with bundles of cut reed, the thatchers\' ladders along its side.', forWhat: 'A thatching bee starts from here now and then, and the supper after is laid in it.'},
  herbhouse: {name: 'The herb-wife\'s cottage', sig: 'fw-herb-wife', what: 'A low cottage with bunches of drying herbs under its eaves and a garden of marsh plants by the door.', forWhat: 'In the mornings a hero carries the herb-wife\'s basket from here.'},
  cartyard: {name: 'The carters\' yard', sig: 'ab-ash-cairns', what: 'A yard of carts, harness and stacked stone at the head of the ash road, the carters\' shelter at its back.', forWhat: 'After a dry, windy spell the carters ask the Company here to raise the fallen cairns on its way.'},
  passhouse: {name: 'The pass-keeper\'s house', sig: 'cw-pass-log', what: 'A stone house at the top of the village where the log of the pass is kept, a horn by the door for the mist.', forWhat: 'Each stay a hero climbs to the col from here to read the snow.'},
  refuge: {name: 'The pass refuge', sig: 'cw-last-hearth', what: 'A thick-walled refuge at the foot of the pass with a fire that is never let out.', forWhat: 'Travellers coming down off the pass are brought in to its fire.'},
  guidehut: {name: 'The guides\' hut', sig: 'cf-fell-guides', what: 'A low hut of rubble stone under a turf roof at the top of the hamlet, the guides\' ropes, staves and marker poles hung inside and an iron lamp-hook by the door.', forWhat: 'The guides walk the Crag Trail from here, and on dark nights hang the fell lamp on its hook.'},
  mulefold: {name: 'The mule fold', sig: 'cf-mule-string', what: 'A drystone fold and a lean-to of packsaddles, where Cragfoot\'s mules stand between climbs.', forWhat: 'The mule string sets out from here up to the shielings.'},
  fellerslodge: {name: 'The woodcutters\' lodge', sig: 'fh-woodcutters', what: 'A long log lodge at the forest\'s edge, axes and saws on its walls, a bread oven at its end and the timber stacked outside.', forWhat: 'The woodcutters set out from here to fell, and at dawn or dusk a loaf goes from its oven to the Greenway.'},
  mootlodge: {name: 'The moot-lodge', sig: 'fh-weald-moot', what: 'A round lodge of living timber at the very edge of the trees, built by the Wealdkin and kept by the hamlet, where the two meet.', forWhat: 'A Wealdkin envoy comes out of the trees here now and then to trade salt and news.'},
  masonyard: {name: 'The masons\' yard', sig: 'sa-mason-yard', what: 'A walled yard of grey stone by Stoneacre\'s green, its open-fronted lodge full of bankers and chisels, dressed blocks stacked for the carriers and a crane over the stone pile.', forWhat: 'The masons work here by day, and once each stay the parish sets out from its gate to beat the bounds.'},
  bridgechapel: {name: 'The bridge chapel', sig: 'kb-bridge-lamp', what: 'A chapel the size of a cupboard at the end of Kellbridge\'s old packhorse bridge, a lamp-niche over its door and the carriers\' box for alms.', forWhat: 'On nights the carriers are late its lamp is lit to bring them over; by day the wagons queue below it for the ford.'},
  boilinghouse: {name: 'The boiling house', sig: 'sc-salt-pans', what: 'A low stone house on Saltcote\'s strand, smoke and steam out of every gap in its roof, its lead pans over a long driftwood fire and the salt drying in wicker baskets along the walls.', forWhat: 'The boilers work the pans here by day, and once each stay the first salt sets out from its door for the shrine.'},
  crosshouse: {name: 'The cross house', sig: 'hc-cross-market', what: 'An open-sided market house of old oak round Hythe Cross\'s weathered stone cross, on the green above the landing on the mere.', forWhat: 'The drovers\' beasts are cried here on market days, and the punt for the far bank goes from the landing below it.'},
  shearbarn: {name: 'The shearing barn', sig: 'we-shearing', what: 'A great stone barn at Westmarch End, bigger than its church, with a boarded shearing floor, wool bins and pens along its flank.', forWhat: 'The march\'s flocks are shorn here, and once each stay the hamlet sets out from it to wash the flock in the brook.'},
  baskethouse: {name: 'The basket house', sig: 'wh-basket-house', what: 'A long low house of tarred boards on Withy Holme, its floor deep in willow ends, bundles of rods soaking in the dyke beside it.', forWhat: 'The basket-makers weave here from the afternoon into the evening, and the withy-cutters set out from it to the holts by day.'},
  driftstore: {name: 'The driftwood store', sig: 'gh-moon-tide', what: 'A shed of grey driftwood above the shingle, where what the sea gives back is sorted and dried.', forWhat: 'At the moon tide each festival month the cove goes beachcombing from here with lanterns.'},
  eggerhut: {name: 'The cliff-men\'s hut', sig: 'gh-cliff-eggs', what: 'A stone hut at the cliff top with coils of rope, iron stakes and egg baskets.', forWhat: 'While the gulls nest, the cove\'s young go down the cliffs from here.'},
  mummerscart: {name: 'The mummers\' wagon', sig: 'fair-mummers', what: 'A painted wagon that opens into a stage, a canvas dragon folded on its roof.', forWhat: 'Once a fair the players stage the guild\'s deeds on it.'},
  beastwagon: {name: 'The beast show', sig: 'fair-beast-show', what: 'A showman\'s wagon with a barred cage, a striped awning and a painted board of the beast inside.', forWhat: 'Now and then the Company may buy the beast free; now and then it breaks out first.'},
  masterwagon: {name: 'The caravan master\'s wagon', sig: 'car-ride-along', what: 'The great covered wagon at the head of the ring, the caravan\'s banner on its pole and its fire before it.', forWhat: 'The Company signs on as the caravan\'s guards here, and at night the merchants tell their tales round its fire.'},
  commandtent: {name: 'The command tent', sig: 'war-sortie', what: 'The house\'s great tent at the head of the camp, its banner on a tall pole, the drill ground before it.', forWhat: 'The house musters its sorties here, and its sergeants drill on the ground before it at dawn.'},
  settlerhut: {name: 'The settlers\' common hut', sig: 'nv-first-year', what: 'The first hut the settlers raised, where they eat together while their own homes go up.', forWhat: 'Each time the Company stops here it lends the settlers a hand.'},
  seathall: {name: 'The house\'s great hall', sig: 'house-seats', what: 'The house\'s long hall of audience beside its manor, its banners in the house\'s colours down both walls and the lord\'s chair at the high table.', forWhat: 'The house holds court here while the Company is in the village, and its feast is laid here on the house\'s own feast day.'},
  fitter: {name: 'The fitters\' shop', sig: 'local-craft', what: 'A craftsman\'s shop of the place\'s own trade: fur linings, oilcloth, ash veils, sharkskin grips or silk padding.', forWhat: 'A piece of the Company\'s gear is fitted here against one dungeon weather while the Company stays.'}};
Object.assign(SIGS, NORTH_SIG_TABLE, NEW_SIG_TABLE); Object.assign(BUILDINGS, NORTH_BLD_TABLE, NEW_BLD_TABLE);      // the north's (M6.7)
/* the signature buildings a place has, beside its services */
export const sigHere = (S, P) => !!P && (S.place ? S.place === P.id : S.places ? S.places.includes(P.id) : S.dyn ? P.dyn === S.dyn && !P.guild : S.kind === P.kind);
export function sigBuildings(P){ if (!P) return []; const out = [];
  for (const S of Object.values(SIGS)) if (sigHere(S, P) && !out.includes(S.bld)) out.push(S.bld);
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
    for: 'the young of the town race on stilts across the channels and guests may try: spirits and the town\'s laughter'},
  regatta: {sig: 'gw-regatta', name: 'the Grey regatta', at: P => P.id === 'town', from: 10, len: 5, cycle: () => 28,
    for: 'the river town races its boats on the Grey and the Company crews one: a win lifts the whole Company and brings the winners\' pennant home'},
  wake: {sig: 'vil-patron-wake', name: 'the village wake', at: P => P.kind === 'village', from: 9, len: 10, cycle: (seed, id) => 61 + hashSeed('wakecycle', seed, id) % 23,
    for: 'the village keeps its saint\'s day with a procession, a fair on the green and a tug of war: spirits, the village\'s thanks and the saint\'s blessing for the next contract'},
  // the third batch (iq-m5-189): Furnace Night, low water at the bell tower, the hedge-laying match and the moon tide each
  // festival month; drovers' night twice a month. None of them steers the Company there (only the Anvil Trial's kind of
  // feast does, and those already fill the festival months)
  furnace: {sig: 'ch-furnace-night', name: 'Furnace Night', at: P => P.id === 'cinderhold', from: 19, len: 5, cycle: () => 28, steer: false,
    for: 'the great furnaces are relit, iron runs through the square and the bold walk the fire-path: spirits, the town\'s regard and an Ember charm for one who walks it unscathed'},
  lowwater: {sig: 'rm-low-water', name: 'low water at the bell tower', at: P => P.id === 'reedmarsh', from: 7, len: 6, cycle: () => 28, steer: false,
    for: 'the water drops far enough to reach the drowned bell tower\'s top room: a curio, part of the bell\'s story, now and then a lead on a relic'},
  hedgelay: {sig: 'th-hedge-laying', name: 'the hedge-laying match', at: P => P.id === 'thornby', from: 9, len: 7, cycle: () => 28, steer: false,
    for: 'every one of the village lays a length of hedge and guests are judged with the rest: spirits, the village\'s regard and a winner\'s billhook'},
  drovers: {sig: 'th-drovers-night', name: 'drovers\' night', at: P => P.id === 'thornby', from: 17, len: 8, cycle: () => 14, steer: false,
    for: 'the drovers bring their herds down from the north: stories of northern dungeons and a paid stretch guarding the herds'},
  moontide: {sig: 'gh-moon-tide', name: 'the moon tide', at: P => P.id === 'gullhaven', from: 21, len: 5, cycle: () => 28, steer: false,
    for: 'the lowest tide of the month and the cove goes beachcombing with lanterns: a curio, salvage, now and then a message in a bottle'},
  // the houses' seats (iq-m5-189): each house keeps its own feast day each festival month in its great hall. The Steward
  // never takes the Company there for them (steer: false), so the road is the player's to choose
  loafmass: {sig: 'house-seats', name: 'Loaf Mass at Varrow Mill', at: P => P.id === 'varrowmill', from: 12, len: 8, cycle: () => 28, steer: false,
    for: 'House Varrow blesses the first loaves of the new flour and feeds the whole village in its great hall: spirits and the house\'s regard'},
  roadfeast: {sig: 'house-seats', name: 'the Wayfarers\' Feast at Ashcombe', at: P => P.id === 'ashcombe', from: 17, len: 7, cycle: () => 28, steer: false,
    for: 'House Ashcombe sets its tables for everyone on the road that day, as it has since the Kingsroad was cut: spirits and the house\'s regard'},
  holdnight: {sig: 'house-seats', name: 'Hold Night at the Morrandt Keep', at: P => P.id === 'morrandt', from: 18, len: 7, cycle: () => 28, steer: false,
    for: 'House Morrandt drinks to everyone who has held the north, by name, under its banners: spirits and the house\'s regard, and a toast to the guild when its deeds are worth it'},
  // the White Downs' (sim/downsigs.js): never steered to either, so the road stays the player's
  flockfair: {sig: 'bw-flock-fair', name: 'the Flock Fair at Bellwether', at: P => P.id === 'bellwether', from: 7, len: 12, cycle: () => 28, steer: false,
    for: 'all seven flocks of the Downs come in to be looked over and one is best in show: high spirits, and the regard of Bellwether and of the winner\'s village'},
  luggerday: {sig: 'hm-lugger-day', name: 'the Lugger Day at Hawsermouth', at: P => P.id === 'hawsermouth', from: 7, len: 12, cycle: () => 28, steer: false,
    for: 'the six luggers of the Sound race home up the harbour on the flood: high spirits, fried fish, and the regard of Hawsermouth and of the first boat\'s own home'},
  longrow: {sig: 'as-longrow', name: 'the Row Home at Alderstand', at: P => P.id === 'alderstand', from: 8, len: 10, cycle: () => 28, steer: false,
    for: 'the five church boats of the Meres race home from chapel, forty to a boat: high spirits, buns, and the regard of Alderstand and of the first boat\'s own parish'}};
/* the feast calendar (M6.4, t4 A): every feast on fixed days each year. A monthly feast already falls on the same day of
   every month (a month is 28 days); the rest are fixed: Harvest Home once a year in Reaping, each village's wake once a
   year on its saint's day, a ship's launch on its day each month, the stilt races twice a month. ON_YEAR: the month (or
   null for any) and the cycle in days, the day within it by the place's own hash */
export const ON_YEAR = {harvest: {month: 5, cycle: 336}, wake: {month: null, cycle: 336}, launch: {month: null, cycle: 28}, stiltraces: {month: null, cycle: 14}};
const feastDays = (seed, k, id) => { const Y = ON_YEAR[k], h = hashSeed('feastday', seed >>> 0, k, id);
  if (Y){ if (Y.cycle === 336) return [336, Y.month != null ? Y.month*28 + h % 28 : h % 336]; return [Y.cycle, h % Y.cycle]; }
  const F = FEASTS[k], c = F.cycle(seed >>> 0, id), off = h % c; return [c, off]; };
/* a feast's fixed day for the CALENDAR page: {every: 'month' | 'year' | 'fortnight' | 'week', month, day} */
export function feastDay(seed, k, id){ const [c, off] = feastDays(seed, k, id); return c === 336 ? {every: 'year', month: Math.floor(off/28), day: off % 28 + 1} : c === 28 ? {every: 'month', day: off + 1} : c === 14 ? {every: 'fortnight', day: off + 1} : c === 7 ? {every: 'week', day: off + 1} : {every: 'days', cycle: c}; }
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
  ['pz_shipbell', 'A wreck\'s bell', 'prizes', 'gullhaven', ['lifeboat'], 'bell', ['#d8a83a', '#2a5a8c'], 'A ship\'s bell the sea gave back after a storm, given by the captain whose crew the lifeboat saved.'],
  // the third batch (iq-m5-189, sim/pursuits.js, sim/wayfare.js)
  ['pz_thread', 'A keeper\'s slip', 'prizes', 'highmoor', ['threads'], 'card', ['#e8dcb8', '#6a3a2a'], 'The keeper of the rolls\' slip that ended a thread, in his small hand.'],
  ['pz_alms', 'The Beggar King\'s token', 'prizes', 'highmoor', ['beggarking'], 'token', ['#8a7a5a', '#3a2a1a'], 'A bent copper on a string: show it in the Warrens and the children will talk.'],
  ['pz_gullrock', 'A shell from Gull Rock', 'prizes', 'saltmere', ['gullrock'], 'pearl', ['#e8e0d8', '#5a7a8a'], 'A great whorled shell picked up on the rock where the seals haul out.'],
  ['pz_darklamp', 'A Free Trader\'s dark lantern', 'prizes', 'saltmere', ['freetrade'], 'torch', ['#3a3a42', '#e8b04a'], 'A shuttered lantern that shows a light only out to sea.'],
  ['pz_customs', 'A customs seal', 'prizes', 'saltmere', ['freetrade'], 'badge', ['#b83a3a', '#f2e8d0'], 'The Crown\'s seal for goods landed honestly, given in thanks by the customs men.'],
  ['pz_mark', 'A cutter\'s mark', 'prizes', 'cinderhold', ['cutters'], 'shard', ['#a8d8e8', '#4a4a5a'], 'A chip of clear crystal cut with a master\'s mark, given when the hero earned theirs.'],
  ['pz_ember', 'A fire-path bead', 'prizes', 'cinderhold', ['furnacenight'], 'charm', ['#e8602a', '#2a2026'], 'A bead of slag from the fire-path, given to one who walked it unscathed.'],
  ['pz_icehook', 'A bone fish-hook', 'prizes', 'hrimgard', ['icefish'], 'hook', ['#e8e4d8', '#4a6a8a'], 'Carved by an old fisher on the ice for a hero who sat the cold out with her.'],
  ['pz_hazel', 'A holmgang pole', 'prizes', 'hrimgard', ['holmgang'], 'stilt', ['#8a6a3a', '#c8b078'], 'One of the hazel poles of a holmgang the guild won, given by the lawspeaker.'],
  ['pz_knot', 'A knot-cord', 'prizes', 'reedmarsh', ['knotcords'], 'cord', ['#c8a868', '#5a3a1a'], 'A cord knotted with the guild\'s name, for the stilt-folk\'s records and the guild\'s own.'],
  ['pz_clapper', 'The drowned bell\'s clapper', 'prizes', 'reedmarsh', ['lowwater'], 'bell', ['#5a7a6a', '#a87e50'], 'Green with the fen; it lay in the tower\'s top room at low water.'],
  ['pz_pike', 'A militia pike-head', 'prizes', 'town', ['militia'], 'nail', ['#9a9aa8', '#5a3a20'], 'The militia\'s thanks once it stood steady: the head of the first pike it drilled with.'],
  ['pz_millpeg', 'A mill-wheel peg', 'prizes', 'millbrook', ['millwheel'], 'tally', ['#a87e50', '#3a5a8a'], 'An oak peg from the wheel the Company freed in the flood.'],
  ['pz_billhook', 'A winner\'s billhook', 'prizes', 'thornby', ['hedgelay'], 'hook', ['#9a9aa8', '#7a5a30'], 'The prize of Thornby\'s hedge-laying match, kept bright for the hall.'],
  ['pz_drover', 'A drover\'s horn', 'prizes', 'thornby', ['drovers'], 'horn', ['#d8c8a8', '#5a3a20'], 'A cow horn for calling the herd, given by a drover the Company guarded.'],
  ['pz_thatch', 'A reed dolly', 'prizes', 'fenwick', ['thatchbee'], 'dolly', ['#d8b860', '#5a7a3a'], 'Plaited from the last bundle of a roof the Company helped to thatch.'],
  ['pz_herbs', 'A herb-wife\'s pomander', 'prizes', 'fenwick', ['herbround'], 'pomander', ['#8ab868', '#6a3a8a'], 'Bog myrtle and meadowsweet in a cloth ball: it keeps the leeches off, she says.'],
  ['pz_burner', 'A burner\'s whistle', 'prizes', 'ashby', ['burnerstale'], 'whistle', ['#6a5a4a', '#e8602a'], 'The burners\' signal in the woods at night, given to the guild that broke up a Cult camp.'],
  ['pz_cairn', 'A cairn-stone', 'prizes', 'ashby', ['cairns'], 'stone', ['#8a8a92', '#3a3a42'], 'The top stone of a cairn the Company raised on the ash road.'],
  ['pz_passlog', 'A page of the pass log', 'prizes', 'coldwater', ['passlog'], 'card', ['#f2e8d0', '#3a5a8a'], 'The page that warned of a slide, signed by the pass-keeper.'],
  ['pz_hearth', 'A pilgrim\'s token', 'prizes', 'coldwater', ['lasthearth'], 'token', ['#c8962e', '#5a2a1a'], 'Left by the fire of the pass refuge by a pilgrim the Company brought in.'],
  ['pz_bottle', 'A message in a bottle', 'prizes', 'gullhaven', ['moontide'], 'bottle', ['#7ab8a0', '#e8dcb8'], 'Sealed with wax and found at the moon tide; the message inside is kept.'],
  ['pz_egg', 'A blown gull\'s egg', 'prizes', 'gullhaven', ['eggs'], 'pearl', ['#e8e4d0', '#8a7a5a'], 'Speckled and light as air, from a ledge halfway down the cliff.'],
  ['pz_mask', 'A mummer\'s mask', 'prizes', 'fair', ['mummers'], 'favour', ['#e8d27a', '#b83a3a'], 'The painted mask of the player who played a hero of the Company, given after the play.'],
  ['pz_collar', 'A beast\'s collar', 'prizes', 'fair', ['beastshow'], 'cage', ['#7a5a30', '#c8c0b0'], 'The showman\'s collar off a beast the Company set free.'],
  ['pz_seal', 'A caravan master\'s seal', 'prizes', '*', ['signon'], 'coin', ['#d8a83a', '#5a2a5a'], 'A merchant house\'s seal, given to guards who saw a caravan through.'],
  ['pz_fartale', 'A far-coast compass', 'prizes', '*', ['fartales'], 'compass', ['#c8962e', '#2a5a6a'], 'A merchant\'s compass from past the edge of the map, its rose marked in a strange hand.'],
  ['pz_sortie', 'A sortie ribbon', 'prizes', '*', ['sortie'], 'pennant', ['#b83a3a', '#e8b04a'], 'A house\'s ribbon for the guild that rode out with its soldiers.'],
  ['pz_stone', 'A founding stone\'s chip', 'prizes', '*', ['firstyear'], 'rune', ['#a8a090', '#3a3a3a'], 'Cut from the founding stone of a new village, beside the guild\'s name.'],
  // the trailhead hamlets (iq-m5-208, sim/pursuits2.js)
  ['pz_ferrule', 'A guide\'s staff-ferrule', 'prizes', 'cragfoot', ['fellguide'], 'stilt', ['#9a9aa8', '#6a4a28'], 'The iron foot of an old guide\'s staff, worn bright by the scree and the snow bridges.'],
  ['pz_mulebell', 'A mule\'s bell', 'prizes', 'cragfoot', ['mulestring'], 'bell', ['#c8962e', '#5a3a20'], 'The bell the lead mule of Cragfoot\'s string wore up the fell for twenty years.'],
  ['pz_flint', 'The lamp-keeper\'s flint', 'prizes', 'cragfoot', ['felllamp'], 'stone', ['#5a5a66', '#e8b04a'], 'The flint the guides strike the fell lamp with, given to one who kept it through a night.'],
  ['pz_wedge', 'A feller\'s wedge', 'prizes', 'fernhythe', ['felling'], 'nail', ['#9a9aa8', '#7a5a30'], 'An iron felling wedge, its head mushroomed by a woodcutter\'s maul.'],
  ['pz_loafstamp', 'A loaf-stamp', 'prizes', 'fernhythe', ['firstloaf'], 'tally', ['#a87e50', '#4e6a34'], 'The woodcutters\' wooden stamp for the hart\'s loaf, carved with a hart.'],
  ['pz_leafcharm', 'A Wealdkin leaf-charm', 'prizes', 'fernhythe', ['wealdmoot'], 'charm', ['#6e9a44', '#c8b078'], 'A leaf of beaten bronze on a cord, given by an envoy of the Wealdkin; it stays cool in the hand.'],
  // the south's hamlets (iq-m5-309, sim/hamlets.js)
  ['pz_masonmark', 'A mason\'s mark', 'prizes', 'stoneacre', ['dressstone'], 'token', ['#a8a49c', '#5a5660'], 'A chip of grey stone cut with a Stoneacre mason\'s own mark, the one he puts on every block he dresses.'],
  ['pz_boundwand', 'A bounds wand', 'prizes', 'stoneacre', ['bounds'], 'stilt', ['#c8b07a', '#4e6a34'], 'A peeled willow wand, its bark ribboned, carried round the bounds of Stoneacre at the head of the parish.'],
  ['pz_bridgelamp', 'A carrier\'s lamp-horn', 'prizes', 'kellbridge', ['bridgevigil'], 'torch', ['#e8c060', '#6a4a2a'], 'The horn panes off an old carrier\'s lamp, given for the night the bridge lamp brought his team home.'],
  ['pz_kellpenny', 'A Kell ford penny', 'prizes', 'kellbridge', ['kellford'], 'coin', ['#b87a3a', '#3a4a42'], 'A worn copper the carriers of Kellbridge drop in the ford for luck; they gave this one back to the hero who kept their wagons upright.'],
  // SF2 to SF4's hamlets (iq-m5-309, sim/hamlets.js)
  ['pz_saltcake', 'A cake of Saltcote salt', 'prizes', 'saltcote', ['saltpan'], 'piece', ['#f0ece2', '#8a8478'], 'A hard white cake of salt from the pans at Saltcote, pressed in a wooden mould with the boilers\' gull on it.'],
  ['pz_saltbox', 'The first-salt box', 'prizes', 'saltcote', ['firstsalt'], 'jar', ['#8a6a44', '#e8e4dc'], 'A little oak box with a sliding lid, salt-white in its grain, that carried a week\'s first salt to Saltcote\'s shrine.'],
  ['pz_crossbadge', 'A cross-market token', 'prizes', 'hythecross', ['crossmarket'], 'badge', ['#b89a5a', '#4a5a3a'], 'A pewter token stamped with Hythe Cross\'s cross, given by the stallholders to one who cried their wares well.'],
  ['pz_ferrywhistle', 'The punt-man\'s whistle', 'prizes', 'hythecross', ['merepunt'], 'whistle', ['#c8b07a', '#3a4a5a'], 'A bone whistle the Hythe Cross punt-men blow from the landing to tell the far bank the punt is coming.'],
  ['pz_fleece', 'A lock of the march fleece', 'prizes', 'westmarch', ['shearing'], 'favour', ['#ece6d4', '#6a5a3a'], 'A lock of fine grey fleece tied with red wool, the shearers\' token at Westmarch End for a fleece taken off whole.'],
  ['pz_crook', 'A shepherd\'s crook-head', 'prizes', 'westmarch', ['sheepwash'], 'hook', ['#b8a07a', '#5a4630'], 'A crook-head carved from a ram\'s horn, given by the shepherds of Westmarch End after a long day in the brook pool.'],
  ['pz_withybundle', 'A bolt of withies', 'prizes', 'withyholme', ['withycut'], 'cord', ['#c8b48a', '#6a7a3a'], 'A small bolt of peeled white willow rods tied with a twist of green ones, Withy Holme\'s measure in miniature.'],
  ['pz_creel', 'A little creel', 'prizes', 'withyholme', ['basketweave'], 'cage', ['#a8885a', '#4a3a24'], 'A hand-sized wicker creel, the kind the Withy Holme makers weave for children, its lid on a willow hinge.'],
  ...NEW_PRIZES];      // (the new places on today's map, sim/newplaces.js)
