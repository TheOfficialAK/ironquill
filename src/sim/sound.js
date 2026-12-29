/* The Grey Sound (Dec 2026; the second of the six new lands, sim/newlands.js): the estuary where the Grey runs out, south of
   Vellmarch: a great port, salt marsh, mud flats and caves the sea walks in and out of. Everything there keeps the tide's
   hours. Opens at rank D with work of Grades III and IV, and a dozen harder ones to come back for. Pure data, imports
   nothing: read by newlands.js (its waypoints and roads), world.js (its places), realm.js (its dungeons), the same way the
   White Downs are (sim/downs.js, which says what land: means and why a new land pays a fifth less). */

/* waypoints: the ones on the land's own road are in newlands.js (x_ford the way in, x_port the port, x_salt the staithe town, x_ne the marsh village) */
export const SOUND_NODES = {
  x_curlew: [260, 3970], x_cockle: [1210, 3950],
  x_excise: [790, 3640], x_undertown: [440, 3690], x_lazaret: [590, 3885], x_ropewalk: [540, 3600], x_chain: [930, 3860],
  x_causeway: [50, 4050], x_falselight: [410, 4020], x_sands: [180, 3760], x_admirals: [360, 3840], x_greygate: [-200, 4060], x_reeds: [270, 3600],
  x_sluices: [980, 3630], x_panhouses: [1210, 3620], x_galleries: [1390, 3540], x_moonmill: [1260, 3810], x_belfry: [1060, 3990], x_cocklestair: [1190, 4070], x_oyster: [1390, 3900],
  x_undertow: [1550, 3820], x_bonded: [1690, 3730], x_staithes: [1770, 3590], x_heronry: [2000, 3540], x_lanternfen: [2100, 3680], x_breakers: [2220, 3780],
  x_ink: [2390, 3710], x_storm: [2570, 3690], x_abbey: [2700, 3580], x_lampstown: [2930, 3570], x_hulk: [3080, 3560]
};
/* spurs off the port, the staithe town and the villages; then the ones that join them into rounds: the dyke tops, the sands
   path, the marsh boards. Nobody need go back the way they came, and the sights stand along them (sim/soundsights.js) */
export const SOUND_ROADS = [['x_port', 'x_excise'], ['x_port', 'x_undertown'], ['x_port', 'x_lazaret'], ['x_port', 'x_ropewalk'], ['x_belfry', 'x_chain'], ['x_port', 'x_curlew'],
 ['x_curlew', 'x_causeway'], ['x_curlew', 'x_falselight'], ['x_curlew', 'x_sands'], ['x_curlew', 'x_admirals'], ['x_causeway', 'x_greygate'], ['x_undertown', 'x_reeds'],
 ['x_salt', 'x_cockle'], ['x_salt', 'x_panhouses'], ['x_salt', 'x_galleries'], ['x_excise', 'x_sluices'], ['x_cockle', 'x_moonmill'], ['x_cockle', 'x_belfry'], ['x_cockle', 'x_cocklestair'], ['x_cockle', 'x_oyster'],
 ['x_salt', 'x_undertow'], ['x_salt', 'x_bonded'], ['x_salt', 'x_staithes'], ['x_ne', 'x_heronry'], ['x_ne', 'x_lanternfen'], ['x_lanternfen', 'x_breakers'], ['x_ne', 'x_ink'], ['x_ne', 'x_storm'], ['x_ne', 'x_abbey'], ['x_abbey', 'x_lampstown'], ['x_lampstown', 'x_hulk'],
 ['x_undertown', 'x_admirals'], ['x_sands', 'x_reeds'], ['x_falselight', 'x_lazaret'], ['x_belfry', 'x_cocklestair'], ['x_oyster', 'x_undertow'], ['x_panhouses', 'x_sluices'], ['x_panhouses', 'x_galleries'], ['x_bonded', 'x_lanternfen'], ['x_staithes', 'x_heronry'], ['x_breakers', 'x_ink'], ['x_storm', 'x_ink']];

/* where the land lies: its own regions' reach is measured so that the Downs keep every place of theirs */
export const SOUND_REGION = {land: 'sound', beastsLater: true, name: 'The Grey Sound', at: [1550, 3690], reach: 1350, ground: 'marsh', grades: [3, 7],
  blurb: 'Where the Grey meets the sea: a great port, miles of marsh and shining mud, and caves the tide keeps for itself. Everybody here owns a tide table and nobody agrees with anybody else\'s.'};

const P = o => Object.assign({land: 'sound', hid: 'sound', late: true, region: 'sound', style: 'sound', districts: ['green']}, o);
export const SOUND_PLACES = [
  P({id: 'hawsermouth', name: 'Hawsermouth', kind: 'port', node: 'x_port', size: 3, pop: 96, districts: ['square', 'lanes', 'harbour', 'green'],
    services: ['inn', 'tavern', 'market', 'temple', 'smithy', 'armourer', 'stables', 'apothecary', 'bakery', 'tailor', 'jeweller', 'library', 'post', 'docks', 'fishmarket', 'board'],
    blurb: 'The port at the mouth of the Grey, tarred black to the eaves and loud at all hours. Ships come in on the flood and go out on the ebb, so dinner is whenever the tide says it is, and half the town is always just getting up.'}),
  P({id: 'marramstaithe', name: 'Marram Staithe', kind: 'town', node: 'x_salt', size: 2, pop: 44, districts: ['square', 'harbour', 'green'],
    services: ['inn', 'tavern', 'market', 'shrine', 'smithy', 'stables', 'bakery', 'board'],
    blurb: 'Salt and barges. The town was built beside the creek, the creek moved, and the town went after it, so its streets are a good deal longer than they are wide. It has two mayors, one for each end.'}),
  P({id: 'cocklewick', name: 'Cocklewick', kind: 'village', node: 'x_cockle', size: 1, pop: 22, strand: 'cockle', services: ['inn', 'shrine', 'bakery', 'market', 'board'],
    blurb: 'A village of cockle women who go four miles out on the sand with sledges and race the sea home. They have never lost, and they talk about it as if the sea ought to be ashamed.'}),
  P({id: 'curlewsend', name: 'Curlew\'s End', kind: 'village', node: 'x_curlew', size: 1, pop: 20, strand: 'sands', services: ['inn', 'stables', 'shrine', 'apothecary', 'board'],
    blurb: 'The last houses on the west shore, where the sands guides live. They will walk anyone across at low water for a penny, and they charge tuppence for the ones who say they know the way.'}),
  P({id: 'bitternlode', name: 'Bittern Lode', kind: 'village', node: 'x_ne', size: 1, pop: 24, lay: 'stilt', services: ['inn', 'stables', 'smithy', 'market', 'board'],
    blurb: 'A reed cutters\' village on stilts along a marsh channel, all boardwalks and punts. The children learn to pole before they walk, and the cats have learned not to be proud about it.'})
];

/* [id, name, grade, level, node, terrain, blurb], as sim/realm.js SITE_ROWS */
export const SOUND_ROWS = [
  ['cocklestair', 'The Cockle Stair', 3, 21, 'x_cocklestair', 'marsh', 'A stair cut down the inside of a headland to a cave the cocklers used as a store. It is dry for four hours in every tide. Lately the cockles have been coming back up it, opened.'],
  ['lazaret', 'The Lazaret', 3, 22, 'x_lazaret', 'marsh', 'Ships with fever aboard had to lie here forty days before the port would have them. The last one is still waiting, and its forty days were up a hundred and six years ago.'],
  ['excise', 'The Excise House', 3, 23, 'x_excise', 'farm', 'Where the port\'s duty used to be paid, with cellars for everything that was seized. The Excise moved to a new building and left a man behind to finish the count. He has finished it, and it is short.'],
  ['fortystaithes', 'The Forty Staithes', 3, 24, 'x_staithes', 'marsh', 'A wharf that kept having to follow the water as the creek silted up, forty landings one after another out across the marsh. Something has begun mooring at the first of them again, a mile from any water.'],
  ['panhouses', 'The Pan Houses', 3, 25, 'x_panhouses', 'farm', 'Long sheds where they boiled the sea down for salt, night and day, for three hundred years. The fires were put out when the coal ran dear. The pans are full again, and it is not sea water.'],
  ['reedminster', 'The Reed Minster', 3, 26, 'x_reeds', 'marsh', 'The reeds here have grown up in two straight rows and met at the top, with a row of windows down each side. The thatchers will not cut it. One of them tried, and it closed the door.'],
  ['patience', 'The Hulk Patience', 3, 27, 'x_hulk', 'marsh', 'A warship with her masts drawn, moored in the mud to hold prisoners when the gaols were full. They were all let go in the end. The keys to the lower deck were never handed in.'],
  ['ninesluices', 'The Nine Sluices', 3, 28, 'x_sluices', 'marsh', 'Nine brick tunnels under the sea wall with a gate at the end of each, to let the river out and keep the sea from coming in. Eight still do. The ninth has started letting things in and keeping them.'],
  ['longwalk', 'The Long Walk', 3, 29, 'x_ropewalk', 'farm', 'A rope is only as long as the walk it is laid in, so the port\'s old ropers dug theirs underground and kept digging. It was given up at half a mile. The spinning can be heard from the street, and nobody has been paid for it.'],
  ['oystercrypt', 'The Oyster Crypt', 3, 31, 'x_oyster', 'marsh', 'A family that made its money in oysters was buried in a vault below the spring tide mark, by request. The oysters have been over every one of them since, and done what oysters do.'],
  ['undertown', 'The Town Under the Town', 4, 35, 'x_undertown', 'farm', 'Half the port\'s cellars were joined up by people who did not care to be seen in the street. There is a market down there now, with its own hours and its own watch, and a gate it shuts from inside.'],
  ['sunkcauseway', 'The Sunk Causeway', 4, 36, 'x_causeway', 'marsh', 'There were gatehouses the whole way out along it once, and an inn at the halfway stone. The sea took it in a night. On the lowest tides of the year the tolls are still collected.'],
  ['falselight', 'The False Light', 4, 37, 'x_falselight', 'hills', 'A lighthouse that was never on any chart, built by wreckers to look like the real one from the sea. They were hanged and the lamp was smashed. It has been burning for a week and two ships are late.'],
  ['heronry', 'The Great Heronry', 4, 38, 'x_heronry', 'marsh', 'The tallest trees in the marsh, white with a thousand years of nests. The nests have been getting larger toward the middle, and the ones in the middle have doors.'],
  ['breakersyard', 'The Breakers\' Yard', 4, 38, 'x_breakers', 'marsh', 'Old ships are run up on the mud here at the top of the tide and taken to pieces for their oak and iron. The men who did it were paid by the ship. Something is doing it for nothing, and putting them back together differently.'],
  ['saltbelfry', 'The Belfry in the Bay', 4, 39, 'x_belfry', 'marsh', 'A church tower standing by itself in the flats, all that shows of a parish that went under. The bell was left for a sea mark. It rings when the tide turns, and it has begun to ring a little early.'],
  ['lanternfen', 'Lantern Fen', 4, 40, 'x_lanternfen', 'marsh', 'The marsh folk hung lamps along the safe path and one of the family went round every evening to light them. The family died out. The lamps are lit every evening, and the path is somewhere else.'],
  ['whitegalleries', 'The White Galleries', 4, 41, 'x_galleries', 'hills', 'Rock salt, mined in halls as high as a church and as white as one. Nothing spoils down there. They used to keep meat in it, and then grain, and then a duke.'],
  ['bondstore', 'The Bonded Store', 4, 41, 'x_bonded', 'farm', 'Goods held until the duty on them is paid, behind a door with five locks and five men who dislike each other. All five keys were turned from the inside in one night, and the store has been filling up ever since.'],
  ['admiraltymound', 'The Admirals\' Mound', 5, 45, 'x_admirals', 'farm', 'They buried a whole fleet here, ships and all, side by side under one long hill in the order it sailed. The hill has moved up the shore by its own length, and it is keeping station.'],
  ['quicksands', 'The Swallowing Sands', 5, 46, 'x_sands', 'marsh', 'The guides walk people across the sands and have lost four in two hundred years, all lawyers. This year the soft ground has started to follow the guides about, and at low water there are steps down into it.'],
  ['moonmill', 'The Moon Mill', 5, 47, 'x_moonmill', 'marsh', 'A mill that works by the tide, so it grinds twice a day and at a different hour each time. The miller kept a table of the moon to know when to get up. Somebody has altered the table, and the moon has agreed to it.'],
  ['inkcaves', 'The Ink Caves', 5, 48, 'x_ink', 'marsh', 'Black water in a grey cliff, so black that a lamp held over it shows nothing back. The port\'s scriveners bought it by the barrel. Anything written with it has lately begun to go on after the full stop.'],
  ['lowwaterabbey', 'The Abbey Below Low Water', 5, 50, 'x_abbey', 'marsh', 'The brothers built between the tides on purpose, so the sea would keep the hours for them. It was only ever dry for the night office. It has been dry for nine days now, and the singing has not stopped to eat.'],
  ['harbourchain', 'The Harbour Chain', 6, 56, 'x_chain', 'marsh', 'Two forts, one on each side of the water, and a chain between them with links a yard across, to be winched up against an enemy fleet. It was never used. It has been winched up, and the enemy is thought to be us.'],
  ['undertow', 'The Undertow', 6, 60, 'x_undertow', 'marsh', 'The sea goes into this cave twice a day and comes out once. The pilots worked out where it must be putting the rest, and then they agreed among themselves to stop working it out.'],
  ['stormhouse', 'The Storm House', 6, 62, 'x_storm', 'hills', 'A weather-wise lord built it to keep his collection in: eleven great storms, each in its own room, with a label. He went in to see what the twelfth door was for, since he had not had one put there.'],
  ['greygate', 'The Grey Gate', 7, 73, 'x_greygate', 'marsh', 'Two bronze doors as tall as a ship, standing upright in the flats with nothing behind them. At the lowest ebb of the year they are ajar. Walk round them and there is only sand; walk through and mind the step.'],
  ['lampstown', 'The Town That Kept Its Lamps Lit', 7, 75, 'x_lampstown', 'marsh', 'The sea came over the east marsh in one night and there had been nine hundred people living there. From the dyke you can still see the streets, lit, in rows. The lamplighter is on his rounds. He has looked up.']
];
const S = (set, master, fams, title, o) => Object.assign({set, master, fams, title}, o || {});
export const SOUND_SET = {
  cocklestair: S('seacave', 'lurker', ['lurker', 'heronkin', 'beast'], 'the Storekeeper', {given: 'Skeggan', near: 'cocklewick'}),
  lazaret: S('temple', 'undead', ['undead', 'fungal', 'crone'], 'the Forty-First Day', {given: 'Lorrimot', near: 'hawsermouth'}),
  excise: S('fort', 'undead', ['undead', 'construct', 'cultist'], 'the Honest Man', {given: 'Tenpenny', near: 'hawsermouth'}),
  fortystaithes: S('staithe', 'heronkin', ['heronkin', 'drowned', 'brood'], 'the First Mooring', {given: 'Skrake', near: 'marramstaithe'}),
  panhouses: S('saltern', 'construct', ['construct', 'heronkin', 'fungal'], 'the Night Boiler', {given: 'Tolland', near: 'marramstaithe'}),
  reedminster: S('rootdeep', 'sylvan', ['sylvan', 'heronkin', 'fey'], 'the Verger', {given: 'Fenella', near: 'hawsermouth'}),
  patience: S('wreck', 'undead', ['undead', 'gloom', 'drowned'], 'the Turnkey', {given: 'Cratchard', near: 'bitternlode'}),
  ninesluices: S('sewer', 'drowned', ['drowned', 'troll', 'construct'], 'the Gatekeeper', {given: 'Wetherby', near: 'hawsermouth'}),
  longwalk: S('mine', 'brood', ['brood', 'cultist', 'construct'], 'the Master Spinner', {given: 'Hempel', near: 'hawsermouth'}),
  oystercrypt: S('crypt', 'lurker', ['lurker', 'undead', 'heronkin'], 'the Pearl of the Family', {kind: 'crypt', pave: 'reliquary', given: 'Perline', near: 'cocklewick'}),
  undertown: S('seacave', 'cultist', ['cultist', 'undead', 'beast'], 'the Lord Mayor Below', {art: 'cellarquay', given: 'Jossamy', near: 'hawsermouth'}),
  sunkcauseway: S('staithe', 'wraith', ['wraith', 'drowned', 'heronkin'], 'the Toll at the Halfway Stone', {given: 'Mabbet', near: 'curlewsend'}),
  falselight: S('fort', 'gloom', ['gloom', 'cultist', 'wraith'], 'the Lamp Nobody Lit', {given: 'Corbin', near: 'curlewsend'}),
  heronry: S('rootdeep', 'heronkin', ['heronkin', 'sylvan', 'beast'], 'the Old Grey', {given: 'Hernshaw', near: 'bitternlode'}),
  breakersyard: S('wreck', 'construct', ['construct', 'troll', 'drowned'], 'the Rebuilt', {given: 'Ballast', near: 'bitternlode'}),
  saltbelfry: S('temple', 'drowned', ['drowned', 'bound', 'lurker'], 'the Ringer', {given: 'Winnow', near: 'cocklewick'}),
  lanternfen: S('staithe', 'fey', ['fey', 'wraith', 'crone'], 'the Lamplighter\'s Daughter', {given: 'Wennet', near: 'bitternlode'}),
  whitegalleries: S('saltern', 'giant', ['giant', 'gloom', 'undead'], 'the Well-Kept Duke', {given: 'Aubrey', near: 'marramstaithe'}),
  bondstore: S('crypt', 'bound', ['bound', 'demon', 'construct'], 'the Thing in Lot Nine', {kind: 'vault', pave: 'tower', given: 'Ezra', near: 'marramstaithe'}),
  admiraltymound: S('shiphowe', 'barrow', ['barrow', 'wraith', 'drowned'], 'the Admiral of the Grey', {given: 'Godfrid', near: 'curlewsend'}),
  quicksands: S('seacave', 'brood', ['brood', 'lurker', 'troll'], 'the Soft Place', {art: 'sandmaw', given: 'Mirrel', near: 'curlewsend'}),
  moonmill: S('forge', 'fey', ['fey', 'construct', 'drowned'], 'the Miller of the Moon', {given: 'Selwyn', near: 'cocklewick'}),
  inkcaves: S('seacave', 'gloom', ['gloom', 'lurker', 'wraith'], 'the Second Hand', {given: 'Scrivelsby', near: 'bitternlode'}),
  lowwaterabbey: S('temple', 'cultist', ['cultist', 'drowned', 'bound'], 'the Abbot of the Ebb', {given: 'Benedek', near: 'bitternlode'}),
  harbourchain: S('fort', 'construct', ['construct', 'giant', 'drowned'], 'the Garrison of One', {given: 'Capstan', near: 'hawsermouth'}),
  undertow: S('seacave', 'demon', ['demon', 'lurker', 'gloom'], 'the Slack Water', {given: 'Nadir', near: 'marramstaithe'}),
  stormhouse: S('fort', 'bound', ['bound', 'wraith', 'construct'], 'the Twelfth Storm', {art: 'stormhouse', given: 'Everard', near: 'bitternlode'}),
  greygate: S('seacave', 'giant', ['giant', 'drowned', 'demon'], 'the Doorkeeper of the Sea', {art: 'seagate', given: 'Oke', near: 'curlewsend'}),
  lampstown: S('staithe', 'drowned', ['drowned', 'gloom', 'wraith'], 'the Tide Over the Town', {given: 'Hallam', near: 'bitternlode'})
};
/* where each picture stands from its waypoint */
export const SOUND_OFF = {cocklestair: [16, 22], lazaret: [-22, 16], excise: [18, -20], fortystaithes: [18, -18], panhouses: [-10, -24], reedminster: [-22, -14], patience: [18, 20], ninesluices: [16, -22], longwalk: [-20, -16], oystercrypt: [22, 12], undertown: [-24, 8], sunkcauseway: [-14, 20], falselight: [16, 16], heronry: [-14, -24], breakersyard: [20, 18], saltbelfry: [-22, 14], lanternfen: [-10, 24], whitegalleries: [-16, -22], bondstore: [20, 14], admiraltymound: [20, -18], quicksands: [-24, -6], moonmill: [8, -26], inkcaves: [14, 24], lowwaterabbey: [14, -22], harbourchain: [22, 8], undertow: [4, 26], stormhouse: [20, 14], greygate: [-22, 12], lampstown: [14, 22]};
