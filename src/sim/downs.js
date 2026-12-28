/* The White Downs (Dec 2026; the first of the six new lands, sim/newlands.js; his "all six, one by one"): open chalk hills
   west of Vellmarch, short turf over white stone, sheep, standing stones and old hill forts. A day's walk from the hall at
   most, so its dungeons are short trips, and it opens at rank E with work of Grades II and III, and a few harder ones to
   come back for. Pure data, imports nothing: read by newlands.js (its waypoints and roads), world.js (its places), realm.js
   (its dungeons).

   land: a place or dungeon of a new land: nothing at all is said of it before the land opens (sim/realm.js chart,
   sim/changes.js syncDyn), and as the late ones are, it is left out of whatever draws over places nobody has heard of, so
   a guild's road before rank E is the one it always was. A short walk is a short trip: each pays half the renown (as the
   other late dungeons, sim/highdungeons.js rn) and a little less experience (xp), so more to do never quickens the climb;
   what drops there is what drops anywhere. */
export const DOWNS = {xp: .8};

/* waypoints: the two on the land's own road are in newlands.js (x_downs the town, x_downs2 the far village) */
export const DOWNS_NODES = {
  x_dewpond: [-900, 2530], x_sarsen: [-330, 3350],
  x_ringditch: [-110, 2700], x_limekiln: [-70, 3080], x_flintmine: [-370, 2610], x_longrow: [-690, 2650],
  x_gallop: [-860, 2930], x_bourne: [-620, 3120], x_beacon: [-1290, 3080], x_undercliff: [-860, 3730],
  x_twiceditch: [-1370, 2560], x_yewhanger: [-700, 2210], x_giantsbed: [-1420, 3460],
  /* the land filled before it opened (his "it has to rival or be more"): the bell town in the south and fifteen more */
  x_bellwether: [-590, 3540],
  x_droveinn: [-130, 2330], x_swallow: [-350, 3640], x_coldharbour: [-1010, 2690], x_deneholes: [-1100, 2900], x_ninemills: [-160, 3520],
  x_fullingmill: [-1190, 3260], x_wethersfold: [-420, 2330], x_whitehanger: [-1600, 2350], x_smugstair: [-1230, 3860], x_longman: [-1000, 3480],
  x_holloway: [-120, 2110], x_whitepriory: [-60, 3760], x_starfall: [-600, 3830], x_mootkings: [-1560, 2800], x_underdown: [-1130, 3080],
  x_westturn: [-1280, 3670]      // where the coast path turns inland: no dungeon, only the way round (the sights stand on it, sim/sights.js)
};
/* off the town, a village or the river gate */
export const DOWNS_ROADS = [['x_downs', 'x_dewpond'], ['x_downs', 'x_sarsen'], ['x_gate', 'x_ringditch'], ['x_gate', 'x_limekiln'],
  ['x_downs', 'x_flintmine'], ['x_downs', 'x_longrow'], ['x_downs', 'x_gallop'], ['x_downs', 'x_bourne'],
  ['x_downs2', 'x_beacon'], ['x_downs2', 'x_undercliff'], ['x_dewpond', 'x_twiceditch'], ['x_dewpond', 'x_yewhanger'], ['x_downs2', 'x_giantsbed'],
  ['x_sarsen', 'x_bellwether'], ['x_bellwether', 'x_downs2'],      // (the Bell Road: the land's own round, so nobody need go back the way they came)
  ['x_ringditch', 'x_droveinn'], ['x_droveinn', 'x_holloway'], ['x_flintmine', 'x_wethersfold'], ['x_dewpond', 'x_coldharbour'], ['x_gallop', 'x_deneholes'],
  ['x_sarsen', 'x_ninemills'], ['x_downs2', 'x_fullingmill'], ['x_twiceditch', 'x_whitehanger'], ['x_twiceditch', 'x_mootkings'], ['x_undercliff', 'x_smugstair'],
  ['x_downs2', 'x_longman'], ['x_downs2', 'x_underdown'], ['x_bellwether', 'x_swallow'], ['x_bellwether', 'x_starfall'], ['x_ninemills', 'x_whitepriory'],
  /* the drove ways: the spurs joined into rounds, so nobody has to go back the way they came, with the sights along them */
  ['x_yewhanger', 'x_whitehanger'], ['x_limekiln', 'x_bourne'], ['x_giantsbed', 'x_westturn'], ['x_westturn', 'x_smugstair'],
  ['x_deneholes', 'x_mootkings'], ['x_undercliff', 'x_longman'], ['x_starfall', 'x_whitepriory']];

export const DOWNS_REGION = {land: 'downs', beastsLater: true, name: 'The White Downs', at: [-640, 2880], reach: 900, ground: 'farm', grades: [2, 7],
  blurb: 'Bare chalk hills west of Vellmarch: short turf, great flocks, standing stones and the ditches of old forts, and a white figure cut into the hill that somebody has to keep clean.'};

const D = o => Object.assign({land: 'downs', hid: 'downs', late: true, region: 'downs', style: 'downs', districts: ['green']}, o);
export const DOWNS_PLACES = [
  D({id: 'chalkminster', name: 'Chalkminster', kind: 'town', node: 'x_downs', size: 3, pop: 84, districts: ['square', 'lanes', 'green'],
    services: ['inn', 'tavern', 'market', 'temple', 'smithy', 'armourer', 'stables', 'apothecary', 'bakery', 'tailor', 'jeweller', 'library', 'board'],
    blurb: 'The wool town of the Downs, all flint and red brick under one long roofed church. Its streets are white with chalk dust, and on race days nobody is at home.'}),
  D({id: 'bellwether', name: 'Bellwether', kind: 'town', node: 'x_bellwether', size: 2, pop: 42, districts: ['square', 'green'],
    services: ['inn', 'tavern', 'market', 'shrine', 'smithy', 'stables', 'post', 'board'],
    blurb: 'Every sheep bell on the Downs was cast here, and each flock\'s is tuned to its own note. On a still evening the town can tell you who is late home, and from which hill.'}),
  D({id: 'dewpond', name: 'Dewpond', kind: 'village', node: 'x_dewpond', size: 1, pop: 21, services: ['inn', 'shrine', 'stables', 'apothecary', 'board'],
    blurb: 'A shepherds\' village round a pond that no stream feeds and no summer has ever dried. They puddle it with clay and straw every spring, and will not say who showed them how.'}),
  D({id: 'sarsencross', name: 'Sarsen Cross', kind: 'village', node: 'x_sarsen', size: 1, pop: 20, services: ['inn', 'stables', 'smithy', 'bakery', 'board'],
    blurb: 'A village built inside a ring of standing stones, one to a garden. The count never comes out the same twice, and there is a cheese for anyone who can prove it.'}),
  D({id: 'ramsfold', name: 'Ramsfold', kind: 'village', node: 'x_downs2', size: 1, pop: 24, services: ['inn', 'stables', 'market', 'smithy', 'board'],
    blurb: 'The last village before the western scarp, where the flocks of the whole Downs are brought to be counted, clipped and argued over.'})
];

/* [id, name, grade, level, node, terrain, blurb], as sim/realm.js SITE_ROWS */
export const DOWNS_ROWS = [
  ['flintmines', 'The Old Flint Mines', 2, 12, 'x_flintmine', 'hills', 'A hillside of filled-in pits, dug with antler picks before there was iron. The turf over one of them has sunk since the spring, and the sheep will not graze within a stone\'s throw of it.'],
  ['ringditch', 'Ringditch Fort', 2, 14, 'x_ringditch', 'farm', 'Three rings of bank and ditch round a hilltop with nothing on it. Drovers used to pen their beasts there overnight, until a night when the gate was shut from the inside.'],
  ['limekilns', 'The Lime Kilns', 2, 16, 'x_limekiln', 'hills', 'Six kilns in a row cut back into the chalk, cold since the burners\' strike. The strike was settled years ago. The burners came down for their money, and the kilns lit themselves behind them.'],
  ['longrow', 'The Long Row', 2, 19, 'x_longrow', 'farm', 'Nineteen barrows in one straight line along the ridge, each a little smaller than the last. The oldest map of the Downs shows eighteen.'],
  ['gallopstones', 'The Gallop Stones', 3, 22, 'x_gallop', 'farm', 'Two lines of stones that run for half a mile and stop at a sunken court. Horses pick up speed between them whatever the rider wants, and one or two have not come out at the far end.'],
  ['bournehead', 'Bournehead', 3, 24, 'x_bourne', 'marsh', 'A winter stream breaks out of the chalk here one year in seven. The monks built a great cistern to catch it. This is the seventh year, and it has come up black and brought the monks with it.'],
  ['beaconcamp', 'The Beacon Camp', 3, 27, 'x_beacon', 'hills', 'The widest of the hill forts, a town\'s worth of ground inside its banks. Its beacon has been lit every night this month. The next one along the chain burned down in somebody\'s grandfather\'s time.'],
  ['undercliff', 'The Undercliff', 3, 29, 'x_undercliff', 'marsh', 'A mile of the white cliff slipped down whole, lanes, orchard and boats together, and lies in the surf half upright. Lamps move about in the houses when the tide is in.'],
  ['twiceditch', 'The Twice Ditch', 4, 36, 'x_twiceditch', 'hills', 'Somebody dug a ditch ten miles long to keep something out. Later somebody dug a second one, deeper, a few yards behind it. The gatehouse between the two is still standing, and it faces the wrong way.'],
  ['yewhanger', 'The Yew Hanger', 5, 44, 'x_yewhanger', 'wood', 'A wood of yews on a slope too steep to fell, so dark that nothing has ever grown under it. The bowyers of the Downs paid it a silver penny a stave. They stopped paying in the war.'],
  ['giantsbed', 'The Giant\'s Bed', 6, 55, 'x_giantsbed', 'hills', 'A hollow in the hills the shape of someone lying on his side, with a flat stone at the head of it the size of a barn floor. The hollow is worn deeper than it was last year.'],
  // the rest of the land
  ['droveinn', 'The Drove Inn', 2, 13, 'x_droveinn', 'hills', 'The last inn on the old drove road, shut since the drovers took to the river. Its cellars go back a good deal further than its landlord ever paid rates on, and there is still a light in the taproom.'],
  ['fullingmill', 'The Fulling Mill', 3, 25, 'x_fullingmill', 'marsh', 'Four great hammers that beat the Downs\' wool into cloth, driven by a stream that was dammed off when the owners fell out. The hammers have been heard again, and slower than they used to go.'],
  ['swallowholes', 'The Swallow Holes', 2, 20, 'x_swallow', 'hills', 'The stream goes down a hole here and does not come up again anywhere. A shepherd put dye in it once to find out where it went. His dog came home blue.'],
  ['deneholes', 'The Dene Holes', 3, 21, 'x_deneholes', 'hills', 'Shafts as straight as wells, each opening at the foot into six round rooms. Nobody knows what was kept in them. The ladders have been let down again, from below.'],
  ['ninemills', 'The Nine Mills', 3, 26, 'x_ninemills', 'farm', 'Nine windmills on one ridge, all left with their sails tied. They turn together on nights with no wind, and by morning something has been ground.'],
  ['coldharbour', 'Cold Harbour', 3, 28, 'x_coldharbour', 'farm', 'A village given up in a bad winter two hundred years ago, nothing now but green banks where the houses stood. In a dry summer you can see the streets. This summer you can see the smoke.'],
  ['wethersfold', 'Wethersfold Grange', 3, 31, 'x_wethersfold', 'farm', 'The brothers here kept ten thousand sheep and prayed for each by name. The brothers are gone and the roof is off, but somebody still has the list and is reading it out.'],
  ['whitehanger', 'The Whitehanger Pits', 5, 45, 'x_whitehanger', 'hills', 'They cut the stone for half of Highmoor out of this hill and left it standing in steps. The top step has been cut since. The marks on it are of a chisel as wide as a door.'],
  ['smugstair', 'The Smugglers\' Stair', 4, 39, 'x_smugstair', 'marsh', 'Two hundred steps cut up through the inside of the cliff, with a store at every turn. The last gang to use it is owed for forty barrels, and has gone on waiting at the bottom to be paid.'],
  ['longman', 'The Long Man\'s Barrow', 4, 41, 'x_longman', 'farm', 'There is a figure cut in the turf above this mound with a staff in each hand. He is said to be holding a door shut. The turf has grown over one of the staves.'],
  ['holloway', 'The Holloway', 5, 47, 'x_holloway', 'wood', 'A road worn down so deep by feet that the trees have met over the top of it. It leads from nowhere anyone knows to nowhere anyone goes, and the mud in it is always fresh trodden.'],
  ['whitepriory', 'The White Priory', 5, 50, 'x_whitepriory', 'hills', 'A whole church carved downward into the chalk: pillars, choir, bell tower and all, with the tower at the bottom. The bell was never hung. It has started to ring the hours.'],
  ['starfall', 'Starfall Down', 6, 58, 'x_starfall', 'hills', 'A star came down on the open hill and left a bowl of black glass a furlong wide. The grass round it grows in rings. Every flock on the Downs grazes with its back to the place.'],
  ['mootkings', 'The Moot of Kings', 6, 62, 'x_mootkings', 'hills', 'One bank, one ditch and thirty stones, where the kings of the Downs met once a year without their swords. The last meeting was never closed, and it is sitting again.'],
  ['underdown', 'Underdown', 7, 72, 'x_underdown', 'hills', 'Under the highest of the Downs is a hall as big as the hill. The flint miners broke into the roof of it, looked in with a lamp, and filled every pit for a mile around.']
];
const S = (set, master, fams, title, o) => Object.assign({set, master, fams, title}, o || {});
export const DOWNS_SET = {
  flintmines: S('chalk', 'chalkborn', ['chalkborn', 'beast', 'brood'], 'the First Digger', {given: 'Harrod', near: 'chalkminster'}),
  ringditch: S('banks', 'barrow', ['barrow', 'beast', 'undead'], 'the Gate-Shutter', {given: 'Orlag'}),
  limekilns: S('forge', 'construct', ['construct', 'cultist', 'fungal'], 'the Seventh Kiln', {given: 'Burnwhite'}),
  longrow: S('crypt', 'barrow', ['barrow', 'chalkborn', 'undead'], 'the Nineteenth', {kind: 'barrow', pave: 'barrow', given: 'Aldwine', near: 'chalkminster'}),
  gallopstones: S('temple', 'chalkborn', ['chalkborn', 'fey', 'beast'], 'the Rider Nobody Saw', {given: 'Hobbel'}),
  bournehead: S('sewer', 'drowned', ['drowned', 'lurker', 'undead'], 'the Black Prior', {given: 'Anselm'}),
  beaconcamp: S('banks', 'troll', ['troll', 'chalkborn', 'barrow'], 'the Beacon Warden', {given: 'Grumbold'}),
  undercliff: S('wreck', 'lurker', ['lurker', 'drowned', 'brood'], 'the Tide\'s Reeve', {given: 'Slithe'}),
  twiceditch: S('fort', 'wraith', ['wraith', 'barrow', 'chalkborn'], 'the Wrong-Way Watch', {given: 'Ceorla'}),
  yewhanger: S('feyhall', 'sylvan', ['sylvan', 'crone', 'fey'], 'the Penny Yew', {given: 'Ivarra'}),
  giantsbed: S('giant', 'giant', ['giant', 'troll', 'chalkborn'], 'the Restless Sleeper', {given: 'Wendlebury'}),
  droveinn: S('crypt', 'undead', ['undead', 'beast', 'cultist'], 'the Last Landlord', {kind: 'crypt', pave: 'tower', given: 'Jobe', near: 'chalkminster'}),
  fullingmill: S('sewer', 'troll', ['troll', 'drowned', 'fungal'], 'the Slow Hammer', {given: 'Thudmar', near: 'ramsfold'}),
  swallowholes: S('chalk', 'brood', ['brood', 'lurker', 'chalkborn'], 'the Swallower', {given: 'Skrith', near: 'bellwether'}),
  deneholes: S('chalk', 'gloom', ['gloom', 'fungal', 'beast'], 'the Ladder-Holder', {given: 'Nib', near: 'chalkminster'}),
  ninemills: S('fort', 'construct', ['construct', 'crone', 'chalkborn'], 'the Tenth Miller', {given: 'Grist', near: 'sarsencross'}),
  coldharbour: S('banks', 'undead', ['undead', 'crone', 'fungal'], 'the Reeve of Nobody', {given: 'Osbern', near: 'dewpond'}),
  wethersfold: S('temple', 'crone', ['crone', 'undead', 'beast'], 'the Reader of the List', {given: 'Maudlin', near: 'chalkminster'}),
  whitehanger: S('quarry', 'giant', ['giant', 'construct', 'troll'], 'the Second Mason', {given: 'Hodd', near: 'dewpond'}),
  smugstair: S('seacave', 'drowned', ['drowned', 'cultist', 'lurker'], 'the Unpaid Hand', {art: 'cliffstair', given: 'Black Tolly', near: 'ramsfold'}),
  longman: S('crypt', 'chalkborn', ['chalkborn', 'barrow', 'wraith'], 'the Third Stave', {kind: 'barrow', pave: 'barrow', given: 'Wilmund', near: 'ramsfold'}),
  holloway: S('rootdeep', 'fey', ['fey', 'sylvan', 'wraith'], 'the Foot in Front', {art: 'sunkenlane', given: 'Merrily', near: 'chalkminster'}),
  whitepriory: S('chalk', 'cultist', ['cultist', 'gloom', 'bound'], 'the Prior Below', {given: 'Ambrose', near: 'sarsencross'}),
  starfall: S('crater', 'gloom', ['gloom', 'construct', 'demon'], 'the Black Ram', {art: 'starbowl', given: 'Tupp', near: 'bellwether'}),
  mootkings: S('banks', 'barrow', ['barrow', 'wraith', 'giant'], 'the King in the Chair', {given: 'Cynric', near: 'dewpond'}),
  underdown: S('chalk', 'giant', ['giant', 'chalkborn', 'gloom'], 'the Hill\'s Heart', {given: 'Albion', near: 'ramsfold'})
};
/* where each picture stands from its waypoint */
export const DOWNS_OFF = {flintmines: [18, -22], ringditch: [-10, -26], limekilns: [18, 20], longrow: [-20, -20], gallopstones: [-24, 6], bournehead: [-20, 18],
  beaconcamp: [-26, -12], undercliff: [-10, 24], twiceditch: [-26, -10], yewhanger: [8, -28], giantsbed: [-28, 10],
  droveinn: [-20, -14], fullingmill: [-24, 14], swallowholes: [14, 22], deneholes: [-26, 4], ninemills: [22, 14], coldharbour: [-10, -26], wethersfold: [-18, -18],
  whitehanger: [-24, -12], smugstair: [-22, 14], longman: [16, 20], holloway: [8, -26], whitepriory: [16, 20], starfall: [-8, 26], mootkings: [-26, 8], underdown: [-26, 4]};
