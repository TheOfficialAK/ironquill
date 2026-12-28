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
  x_twiceditch: [-1370, 2560], x_yewhanger: [-700, 2210], x_giantsbed: [-1420, 3460]
};
/* each on a spur of its own off the town, a village or the river gate */
export const DOWNS_ROADS = [['x_downs', 'x_dewpond'], ['x_downs', 'x_sarsen'], ['x_gate', 'x_ringditch'], ['x_gate', 'x_limekiln'],
  ['x_downs', 'x_flintmine'], ['x_downs', 'x_longrow'], ['x_downs', 'x_gallop'], ['x_downs', 'x_bourne'],
  ['x_downs2', 'x_beacon'], ['x_downs2', 'x_undercliff'], ['x_dewpond', 'x_twiceditch'], ['x_dewpond', 'x_yewhanger'], ['x_downs2', 'x_giantsbed']];

export const DOWNS_REGION = {land: 'downs', beastsLater: true, name: 'The White Downs', at: [-640, 2880], reach: 900, ground: 'farm', grades: [2, 6],
  blurb: 'Bare chalk hills west of Vellmarch: short turf, great flocks, standing stones and the ditches of old forts, and a white figure cut into the hill that somebody has to keep clean.'};

const D = o => Object.assign({land: 'downs', hid: 'downs', late: true, region: 'downs', style: 'downs', districts: ['green']}, o);
export const DOWNS_PLACES = [
  D({id: 'chalkminster', name: 'Chalkminster', kind: 'town', node: 'x_downs', size: 2, pop: 38, districts: ['square', 'lanes'],
    services: ['inn', 'tavern', 'market', 'temple', 'smithy', 'stables', 'apothecary', 'bakery', 'board'],
    blurb: 'The wool town of the Downs, all flint and red brick under one long roofed church. Its streets are white with chalk dust, and on race days nobody is at home.'}),
  D({id: 'dewpond', name: 'Dewpond', kind: 'village', hamlet: true, node: 'x_dewpond', size: 1, pop: 15, services: ['inn', 'shrine', 'board'],
    blurb: 'A shepherds\' hamlet round a pond that no stream feeds and no summer has ever dried. They puddle it with clay and straw every spring, and will not say who showed them how.'}),
  D({id: 'sarsencross', name: 'Sarsen Cross', kind: 'village', hamlet: true, node: 'x_sarsen', size: 1, pop: 14, services: ['inn', 'stables', 'board'],
    blurb: 'A hamlet built inside a ring of standing stones, one to a garden. The count never comes out the same twice, and there is a cheese for anyone who can prove it.'}),
  D({id: 'ramsfold', name: 'Ramsfold', kind: 'village', hamlet: true, node: 'x_downs2', size: 1, pop: 15, services: ['inn', 'stables', 'board'],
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
  ['giantsbed', 'The Giant\'s Bed', 6, 55, 'x_giantsbed', 'hills', 'A hollow in the hills the shape of someone lying on his side, with a flat stone at the head of it the size of a barn floor. The hollow is worn deeper than it was last year.']
];
const S = (set, master, fams, title, o) => Object.assign({set, master, fams, title}, o || {});
export const DOWNS_SET = {
  flintmines: S('mine', 'chalkborn', ['chalkborn', 'beast', 'brood'], 'the First Digger', {given: 'Harrod', near: 'chalkminster'}),
  ringditch: S('fort', 'barrow', ['barrow', 'beast', 'undead'], 'the Gate-Shutter', {given: 'Orlag'}),
  limekilns: S('forge', 'construct', ['construct', 'cultist', 'fungal'], 'the Seventh Kiln', {given: 'Burnwhite'}),
  longrow: S('crypt', 'barrow', ['barrow', 'chalkborn', 'undead'], 'the Nineteenth', {given: 'Aldwine', near: 'chalkminster'}),
  gallopstones: S('temple', 'chalkborn', ['chalkborn', 'fey', 'beast'], 'the Rider Nobody Saw', {given: 'Hobbel'}),
  bournehead: S('sewer', 'drowned', ['drowned', 'lurker', 'undead'], 'the Black Prior', {given: 'Anselm'}),
  beaconcamp: S('fort', 'troll', ['troll', 'chalkborn', 'barrow'], 'the Beacon Warden', {given: 'Grumbold'}),
  undercliff: S('wreck', 'lurker', ['lurker', 'drowned', 'brood'], 'the Tide\'s Reeve', {given: 'Slithe'}),
  twiceditch: S('fort', 'wraith', ['wraith', 'barrow', 'chalkborn'], 'the Wrong-Way Watch', {given: 'Ceorla'}),
  yewhanger: S('feyhall', 'sylvan', ['sylvan', 'crone', 'fey'], 'the Penny Yew', {given: 'Ivarra'}),
  giantsbed: S('giant', 'giant', ['giant', 'troll', 'chalkborn'], 'the Restless Sleeper', {given: 'Wendlebury'})
};
/* where each picture stands from its waypoint */
export const DOWNS_OFF = {flintmines: [18, -22], ringditch: [-10, -26], limekilns: [18, 20], longrow: [-20, -20], gallopstones: [-24, 6], bournehead: [-20, 18],
  beaconcamp: [-26, -12], undercliff: [-10, 24], twiceditch: [-26, -10], yewhanger: [8, -28], giantsbed: [-28, 10]};
