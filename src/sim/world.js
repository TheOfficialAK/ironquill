/* The wider world (iq-m5-017, signed off 28 Oct): Vellmarch becomes the home region of a continent of five regions,
   joined by roads through villages to four great places and a capital. Pure data, read by realm.js (which merges these
   roads and sites with Vellmarch's), the map (view/realmmap.js), the cities (view/citymap.js) and the life engine
   (sim/life.js). Coordinates are map pixels on the continent (MAP_W x MAP_H); a road's length in map pixels sets its
   hours on the road (company.js legHours: 95 px an hour), so Greywater to Highmoor is about a day.

   Vellmarch keeps its own layout and all 24 of its sites; realm.js shifts it by VELLMARCH_AT to the continent's south
   west. Its peaks run north into the Frostspine, its fens east towards the Gloamfen, its ash fields north-east
   towards the Cinder Reach. */

export const CONTINENT = {w: 4400, h: 3400};
export const VELLMARCH_AT = [300, 2100];             // Vellmarch's old map (640 x 1120) sits here on the continent
/* the lakes (x, y, half-width, half-height), Vellmarch's three shifted with it; the map paints them, new places keep off them */
export const LAKES = [...[[120, 470, 46, 28], [84, 440, 26, 16], [150, 930, 22, 12]].map(([x, y, a, b]) => [x + VELLMARCH_AT[0], y + VELLMARCH_AT[1], a, b]), [1720, 3110, 80, 44], [2320, 3060, 66, 36], [2250, 2450, 56, 32], [1100, 600, 46, 26], [2900, 2900, 40, 22]];

/* the five regions: a centre and a rough reach (for the map's terrain and labels), the ground they are, and the
   grades their own sites run to */
export const REGIONS = {
  vellmarch: {name: 'Vellmarch', at: [620, 2660], reach: 700, ground: 'farm', grades: [1, 8], blurb: 'Farmland and fen along the river Grey, rising north to the Ashgate peaks. Home.'},
  heartland: {name: 'The Heartland', at: [2250, 1950], reach: 1000, ground: 'farm', grades: [2, 4], blurb: 'Rolling wheatland round the capital, down to the coast.'},
  gloamfen: {name: 'The Gloamfen', at: [1850, 2980], reach: 750, ground: 'marsh', grades: [3, 5], blurb: 'Black water and reed beds, the drowned crypts under them.'},
  cinder: {name: 'The Cinder Reach', at: [2400, 700], reach: 800, ground: 'ash', grades: [5, 7], blurb: 'Ash hills and smoking vents over the deepest mines in the land.'},
  frostspine: {name: 'The Frostspine', at: [800, 900], reach: 800, ground: 'peaks', grades: [6, 8], blurb: 'Snowbound peaks; one pass and one hold.'}
};
/* the coast: the sea lies east of this line (x by y), with a bay at Saltmere */
export const COAST = [[4150, 0], [4100, 700], [4000, 1400], [3860, 1900], [3662, 2250], [3700, 2480], [3362, 2700], [3480, 2980], [3462, 3250], [3400, 3400]];      // the ports sit on it: Saltmere, Gullhaven, the Sallow's mouth

/* the places people live, by size. Each city is several districts, each a full scene (view/citymap.js); services are
   the kinds of building the life engine (sim/life.js) sends people to. Greywater keeps the id 'town'. */
export const SERVICES = {
  inn: 'Inn', tavern: 'Tavern', market: 'Market', smithy: 'Smithy', temple: 'Temple', arms: 'Hall of arms', arena: 'Arena',
  library: 'Library', manor: 'Noble manor', guild: 'Guild hall', stables: 'Stables', docks: 'Docks', mine: 'Mine head',
  apothecary: 'Apothecary', jeweller: 'Jeweller', board: 'Notice board', bathhouse: 'Bathhouse', stage: 'Players\' stage', poorhouse: 'Poorhouse',
  barracks: 'Watch house', castle: 'Castle', fishmarket: 'Fish market', forge: 'Great forge', longhouse: 'Longhouse', shrine: 'Shrine', tradepost: 'Trading post',
  armoury: 'Armourer', spa: 'Spa', tailor: 'Tailor', bakery: 'Bakery', bank: 'Counting house', gardens: 'Gardens', cemetery: 'Churchyard'
};
export const PLACES = [
  {id: 'town', name: 'Greywater', kind: 'town', region: 'vellmarch', node: 'town', size: 2, pop: 70,
    districts: ['square', 'riverside', 'lanes'], services: ['inn', 'tavern', 'market', 'smithy', 'temple', 'stables', 'board', 'apothecary', 'tradepost', 'bakery', 'cemetery'],
    blurb: 'A river town at the foot of Vellmarch, and the guild\'s home market.'},
  {id: 'highmoor', name: 'Highmoor', kind: 'capital', region: 'heartland', node: 'c_highmoor', size: 5, pop: 260,
    districts: ['gate', 'market', 'temple', 'noble', 'guildrow', 'arena', 'castle', 'poor'],
    services: ['inn', 'tavern', 'market', 'smithy', 'temple', 'arms', 'arena', 'library', 'manor', 'guild', 'stables', 'apothecary', 'jeweller', 'board', 'bathhouse', 'stage', 'poorhouse', 'barracks', 'castle', 'tradepost', 'armoury', 'spa', 'tailor', 'bakery', 'bank', 'gardens', 'cemetery'],
    blurb: 'The walled capital on its hill: the noble houses, the arena and the great guild row.'},
  {id: 'saltmere', name: 'Saltmere', kind: 'port', region: 'heartland', node: 'c_saltmere', size: 4, pop: 200,
    districts: ['gate', 'market', 'docks', 'temple', 'guildrow', 'poor'],
    services: ['inn', 'tavern', 'market', 'smithy', 'temple', 'guild', 'docks', 'fishmarket', 'apothecary', 'jeweller', 'board', 'stage', 'poorhouse', 'barracks', 'tradepost', 'armoury', 'tailor', 'bakery', 'bank', 'cemetery'],
    blurb: 'Docks, a fish market and smugglers, and ships for the far islands.'},
  {id: 'cinderhold', name: 'Cinderhold', kind: 'mining', region: 'cinder', node: 'c_cinderhold', size: 4, pop: 180,
    districts: ['gate', 'market', 'forges', 'mines', 'temple', 'guildrow'],
    services: ['inn', 'tavern', 'market', 'smithy', 'forge', 'temple', 'arms', 'mine', 'guild', 'jeweller', 'board', 'bathhouse', 'barracks', 'armoury', 'spa', 'bakery', 'cemetery'],
    blurb: 'Forges and deep mines under the ash hills, where the best smiths live.'},
  {id: 'hrimgard', name: 'Hrimgard', kind: 'hold', region: 'frostspine', node: 'c_hrimgard', size: 3, pop: 110,
    districts: ['gate', 'keep', 'market', 'longhouse'],
    services: ['inn', 'longhouse', 'market', 'smithy', 'temple', 'arms', 'castle', 'board', 'bathhouse', 'stables', 'armoury', 'spa', 'cemetery'],
    blurb: 'A stone keep on the north pass, with the frost vaults beyond it.'},
  {id: 'reedmarsh', name: 'Reedmarsh', kind: 'stilt', region: 'gloamfen', node: 'c_reedmarsh', size: 3, pop: 100,
    districts: ['landing', 'market', 'boardwalks', 'temple'],
    services: ['inn', 'tavern', 'market', 'temple', 'apothecary', 'docks', 'board', 'shrine', 'fishmarket', 'bakery', 'cemetery'],
    blurb: 'Houses on stilts over the marsh, near the drowned crypts.'},
  // villages: an inn and a few houses, a stop on the road
  {id: 'millbrook', name: 'Millbrook', kind: 'village', region: 'vellmarch', node: 'v_millbrook', size: 1, pop: 24, districts: ['green'], services: ['inn', 'smithy', 'shrine', 'board'], blurb: 'A mill on a brook and an inn for the Highmoor road.'},
  {id: 'thornby', name: 'Thornby', kind: 'village', region: 'heartland', node: 'v_thornby', size: 1, pop: 22, districts: ['green'], services: ['inn', 'shrine', 'stables', 'board'], blurb: 'Hedged fields and a coaching inn where the north road meets the Kingsroad.'},
  {id: 'fenwick', name: 'Fenwick', kind: 'village', region: 'gloamfen', node: 'v_fenwick', size: 1, pop: 18, districts: ['green'], services: ['inn', 'shrine', 'apothecary'], blurb: 'Eel-fishers and reed-cutters on the fen\'s edge.'},
  {id: 'ashby', name: 'Ashby', kind: 'village', region: 'cinder', node: 'v_ashby', size: 1, pop: 20, districts: ['green'], services: ['inn', 'smithy', 'shrine'], blurb: 'Charcoal burners and carters on the road to the mines.'},
  {id: 'coldwater', name: 'Coldwater', kind: 'village', region: 'frostspine', node: 'v_coldwater', size: 1, pop: 16, districts: ['green'], services: ['inn', 'shrine', 'stables'], blurb: 'The last warm hearth before the pass.'},
  {id: 'gullhaven', name: 'Gullhaven', kind: 'village', region: 'heartland', node: 'v_gullhaven', size: 1, pop: 20, districts: ['green'], services: ['inn', 'docks', 'shrine', 'fishmarket'], blurb: 'A fishing cove south of Saltmere.'}
];
export const placeById = id => PLACES.find(p => p.id === id);
/* how long the Company stays when it stops in a place, on top of its rest: long enough for the life engine
   (sim/life.js) to fill the days with what people do there */
export const STAY = {capital: 20, port: 16, mining: 16, hold: 12, stilt: 12, town: 8, village: 3, camp: 4, fair: 6};
export const stayHours = id => { const P = placeById(id); return P ? STAY[P.kind] || 0 : 0; };
export const isSettlement = id => !!placeById(id);

/* the continent's road nodes (absolute) and roads; realm.js adds Vellmarch's own, shifted. Vellmarch joins the world by
   three roads: east from Greywater to Millbrook, north-east from its high road (s18) to Thornby, and north from the
   peaks (s17) to Coldwater and the pass */
export const WORLD_NODES = {
  c_highmoor: [2100, 1850], c_saltmere: [3650, 2250], c_cinderhold: [2300, 700], c_hrimgard: [800, 1050], c_reedmarsh: [1800, 2950],
  v_millbrook: [1300, 2750], v_thornby: [1300, 1750], v_fenwick: [2450, 2900], v_ashby: [2650, 1250], v_coldwater: [780, 1650], v_gullhaven: [3350, 2700],
  w1: [1050, 2950], w2: [1650, 2450], w3: [1700, 2050], w4: [2900, 2050], w5: [2350, 1450], w6: [1500, 900], w7: [3100, 1600], w8: [2850, 2750],
  // the new regions' site nodes
  h1: [1800, 1500], h2: [2550, 2350], h3: [2500, 1700], g1: [1500, 3150], g2: [2150, 3200], g3: [2700, 3100],
  k1: [1900, 450], k2: [2800, 500], k3: [3150, 900], f1: [500, 650], f2: [1150, 450], f3: [450, 1150]
};
export const WORLD_ROADS = [
  ['town', 'w1', 'v_millbrook', 'w2', 'w3', 'c_highmoor'], ['v_millbrook', 'c_reedmarsh'], ['c_reedmarsh', 'g1'], ['c_reedmarsh', 'g2', 'v_fenwick', 'g3'],
  ['s18', 'v_thornby', 'w3'], ['v_thornby', 'h1', 'c_highmoor'], ['c_highmoor', 'h3', 'w5', 'v_ashby', 'c_cinderhold'], ['c_highmoor', 'w4', 'w7', 'c_saltmere'],
  ['c_highmoor', 'h2', 'w8', 'v_gullhaven', 'c_saltmere'], ['w8', 'v_fenwick'], ['c_cinderhold', 'k1'], ['c_cinderhold', 'k2', 'k3'], ['k3', 'w7'],
  ['s17', 'v_coldwater', 'c_hrimgard'], ['c_hrimgard', 'f3'], ['c_hrimgard', 'f1'], ['c_hrimgard', 'f2', 'w6', 'c_cinderhold'], ['w6', 'v_thornby']
];
/* the new regions' own sites: [id, name, grade, level, node, terrain, blurb], placed a little off their nodes */
export const WORLD_SITES = [
  ['kingsroad', 'The Kingsroad Catacomb', 2, 18, 'h1', 'farm', 'Travellers buried where they fell on the old Kingsroad.'],
  ['barrowdown', 'Barrow Downs', 3, 28, 'h3', 'hills', 'Long barrows on the chalk, older than Highmoor.'],
  ['highvault', 'The Highmoor Undervault', 4, 38, 'h2', 'hills', 'The capital\'s first cellars, sealed when the plague came.'],
  ['reedcrypt', 'Reedmarsh Crypt', 3, 30, 'g1', 'marsh', 'The stilt town\'s dead, sunk in lead coffins.'],
  ['blackwater', 'Blackwater Sepulchre', 4, 42, 'g2', 'marsh', 'A tomb in the black water, reached by a causeway at low tide.'],
  ['mirefane', 'The Mire Fane', 5, 52, 'g3', 'marsh', 'A drowned temple to something that was never a god.'],
  ['emberdeep', 'Emberdeep Mine', 5, 56, 'k1', 'ash', 'A mine that broke into a burning crypt.'],
  ['slagkings', 'Hall of the Slag Kings', 6, 66, 'k2', 'ash', 'Kings buried in slag, crowned in molten iron.'],
  ['blackpyre', 'The Black Pyre', 7, 76, 'k3', 'ash', 'A pyre that has burned for three hundred years.'],
  ['rimehold', 'Rimehold Barrows', 6, 62, 'f3', 'peaks', 'Barrows under the snow, and something that walks the drifts.'],
  ['whiteveil', 'The White Veil', 7, 80, 'f2', 'peaks', 'A glacier with a door in it.'],
  ['frostvault', 'The Frost Vault', 8, 92, 'f1', 'peaks', 'The deepest cold under the Frostspine.']
];
export const WORLD_OFF = {kingsroad: [36, -20], barrowdown: [-38, -16], highvault: [34, 24], reedcrypt: [-36, 20], blackwater: [30, 28], mirefane: [36, -22],
  emberdeep: [-34, -24], slagkings: [36, -18], blackpyre: [-30, 26], rimehold: [-36, 18], whiteveil: [34, -26], frostvault: [-34, -22]};

/* ---------------------------------------------------------------- getting about (iq-m5-017, the user's note, 28 Oct)
   Nobody has to walk everywhere. Coaches run on the main roads; riverboats work the rivers between their landings
   (quicker downstream than up); ships sail the coast between the ports. Ferries cross the rivers where roads meet them.
   sim/travel.js plans each journey over all of these and takes the quickest the purse allows; the map draws them. */
export const SEA_NODES = {p_sallowmouth: [3450, 3250]};          // the Sallow's mouth, a river port on the sea
Object.assign(WORLD_NODES, SEA_NODES);
/* rivers: a line of points from source to mouth (water flows that way); landings are road nodes on the river; head:
   the headwater points before the river's old source, at the source's width (so the widths further down are as before) */
/* (round 6, 31 Oct: the map agrees with the towns. The Grey rises in the hills west of Coldwater and runs along the
   village's south edge, as in the village; at Greywater it comes round the town's east and runs along its south edge
   past the landing, then turns south between the town and the hall's meadows, as in the town. The Sallow rises at the
   foot of the cliff under Cinderhold's mine heads and runs down through the town east of its square, as in the town) */
export const RIVERS = [
  {name: 'the Grey', landings: ['v_coldwater', 's18', 'town'], head: 1,
    pts: [[686, 1656], [780, 1650], [836, 1662], [860, 1950], [840, 2310], [880, 2600], [800, 2850], [700, 3000], [668, 3088], [618, 3100], [598, 3135], [604, 3200], [640, 3262], [760, 3400]]},
  {name: 'the Sallow', landings: ['c_cinderhold', 'w5', 'c_highmoor', 'w2', 'c_reedmarsh', 'p_sallowmouth'], head: 2,
    pts: [[2300, 548], [2304, 620], [2300, 700], [2380, 1050], [2350, 1450], [2250, 1650], [2100, 1850], [1900, 2150], [1650, 2450], [1700, 2750], [1800, 2950], [2200, 3150], [2900, 3200], [3450, 3250]]}
];
/* the sea lanes between the ports, along the coast */
export const SEA_LANES = [{name: 'the coast road by sea', ports: ['p_sallowmouth', 'v_gullhaven', 'c_saltmere'], pts: [[3450, 3250], [3600, 3150], [3620, 2900], [3480, 2780], [3350, 2700], [3560, 2620], [3800, 2420], [3760, 2300], [3650, 2250]]}];
/* the coach lines: chains of road nodes along the main roads */
export const COACH_LINES = [
  ['town', 'w1', 'v_millbrook', 'w2', 'w3', 'c_highmoor'], ['c_highmoor', 'w4', 'w7', 'c_saltmere'], ['c_highmoor', 'h3', 'w5', 'v_ashby', 'c_cinderhold'],
  ['v_thornby', 'w3'], ['v_millbrook', 'c_reedmarsh'], ['c_highmoor', 'h2', 'w8', 'v_gullhaven', 'c_saltmere']];
/* how each way of travel goes: speed against walking, the fare per hour (scaled by local prices), the wait to board */
export const TRAVEL = {foot: {speed: 1, fare: 0, board: 0, name: 'on foot'}, coach: {speed: 2.2, fare: 4, board: .75, name: 'by coach'},
  boat: {speed: 2.6, up: 1.5, fare: 3, board: .75, name: 'by riverboat'}, ship: {speed: 3.2, fare: 6, board: 1.5, name: 'by ship'}};
