/* The wider world (iq-m5-017, signed off 28 Oct): Vellmarch becomes the home region of a continent of five regions,
   joined by roads through villages to four great places and a capital. Pure data, read by realm.js (which merges these
   roads and sites with Vellmarch's), the map (view/realmmap.js), the cities (view/citymap.js) and the life engine
   (sim/life.js). Coordinates are map pixels on the continent (MAP_W x MAP_H); a road's length in map pixels sets its
   hours on the road (company.js legHours: 104.5 px an hour since iq-m5-297, WALK_PX), so Greywater to Highmoor is about a day.

   Vellmarch keeps its own layout and all 24 of its sites; realm.js shifts it by VELLMARCH_AT to the continent's south
   west. Its peaks run north into the Frostspine, its fens east towards the Gloamfen, its ash fields north-east
   towards the Cinder Reach. */

export const CONTINENT = {w: 4400, h: 3400, top: -1200};      // (top: the northern band, iq-m5-187 E3: the map runs from y = top to h; nothing south of y 0 moved)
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
  frostspine: {name: 'The Frostspine', at: [800, 900], reach: 800, ground: 'peaks', grades: [6, 8], blurb: 'Snowbound peaks; one pass and one hold.'},
  // the northern band (iq-m5-187, the epic quests' E3; choice 2A: the continent grows north and nothing existing moves).
  // A point counts as the north's only north of y 0 (northRegion below), so every region the older lands were read in
  // stays as it was: the five above are the only regions south of the band's edge
  fells: {name: 'The High Fells', at: [1250, -560], reach: 760, ground: 'fells', grades: [5, 7], north: true, blurb: 'True high country beyond the Frostspine: summer meadows, larch and dwarf pine, scree, glaciers, and Whitecrown over all.'},
  rimefields: {name: 'The Rimefields', at: [700, -840], reach: 300, ground: 'snow', grades: [5, 7], north: true, blurb: 'A snow plateau inside the High Fells: wind-carved drifts, a frozen mere and rime on the pines.'},
  deepweald: {name: 'The Deepweald', at: [3350, -560], reach: 900, ground: 'weald', grades: [5, 7], north: true, blurb: 'Old-growth forest to the north-east coast: boles as wide as houses, ferns chest-high, mist in the hollows.'}
};
/* the regions a point is read in (iq-m5-187): north of y 0, the band's own (and only those); else the five older ones,
   exactly as every lookup read them before the band was added. Each [id, region] */
export const NORTH_EDGE = 0;
const OLD_REGIONS = Object.entries(REGIONS).filter(([, R]) => !R.north), NEW_REGIONS = Object.entries(REGIONS).filter(([, R]) => R.north);
export const regionsAt = (x, y) => y < NORTH_EDGE ? NEW_REGIONS : OLD_REGIONS;
/* the nearest region by distance over reach, as the older lookups reckon it */
export function nearRegion(x, y){ let best = null, bd = Infinity; for (const [k, R] of regionsAt(x, y)){ const d = Math.hypot(x - R.at[0], y - R.at[1])/R.reach; if (d < bd){ bd = d; best = k; } } return best; }
/* the coast: the sea lies east of this line (x by y), with a bay at Saltmere */
export const COAST = [[4260, -1200], [4230, -820], [4190, -420], [4150, 0], [4100, 700], [4000, 1400], [3860, 1900], [3662, 2250], [3700, 2480], [3362, 2700], [3480, 2980], [3462, 3250], [3400, 3400]];      // the ports sit on it: Saltmere, Gullhaven, the Sallow's mouth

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
  {id: 'gullhaven', name: 'Gullhaven', kind: 'village', region: 'heartland', node: 'v_gullhaven', size: 1, pop: 20, districts: ['green'], services: ['inn', 'docks', 'shrine', 'fishmarket'], blurb: 'A fishing cove south of Saltmere.'},
  // the houses' seats (iq-m5-189, house-seats): the three noble houses' own villages, each round its manor (sim/houses.js
  // HOUSES[seat]), where the house holds court, hunts and feasts (sim/houseseats.js). Last in the list, so every place
  // before keeps its place and order; each on a spur road of its own (WORLD_ROADS' end), so no older journey changes
  {id: 'varrowmill', name: 'Varrow Mill', kind: 'village', seat: 'varrow', region: 'vellmarch', node: 'v_varrow', size: 1, pop: 26, districts: ['green'], services: ['inn', 'manor', 'shrine', 'stables', 'board'], blurb: 'House Varrow\'s seat: the great mill on its race, the manor above it and the village that grinds the Heartland\'s bread.'},
  {id: 'ashcombe', name: 'Ashcombe', kind: 'village', seat: 'ashcombe', region: 'heartland', node: 'v_ashcombe', size: 1, pop: 24, districts: ['green'], services: ['inn', 'manor', 'shrine', 'stables', 'board'], blurb: 'House Ashcombe\'s seat: Ashcombe Hall in its park off the Kingsroad, and the coaching village at its gate.'},
  {id: 'morrandt', name: 'Morrandt', kind: 'village', seat: 'morrandt', region: 'frostspine', node: 'v_morrandt', size: 1, pop: 22, districts: ['green'], services: ['inn', 'manor', 'shrine', 'stables', 'board'], blurb: 'House Morrandt\'s seat: the Morrandt Keep on its crag above the hold road, and the hunters\' village under its walls.'}
];
/* the house whose seat a place is (or null) */
export const seatOf = P => (P && P.seat) || null;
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
  k1: [1900, 450], k2: [2800, 500], k3: [3150, 900], f1: [500, 650], f2: [1150, 450], f3: [450, 1150],
  // the new dungeons' tracks (iq-m5-067): each a spur off a road, so no journey between older places changes
  n_brack: [486, 3140], n_gorse: [740, 3075], n_hob: [390, 2875], n_wendel: [895, 2905], n_merrow: [3330, 3115], n_sinks: [1905, 2235],
  n_raven: [2690, 1945], n_sumps: [3420, 1930], n_weep: [1240, 3245], n_cold: [3170, 300], n_ember: [2560, 270], n_giant: [3600, 620],
  n_rime: [1080, 1330], n_hollowk: [3620, 1340], n_under: [1520, 250], n_pale: [300, 1880],
  // nearer home and further out (iq-m5-067d, the user, 1 Nov: "move more closer to home area but increase the number of
  // dungeons further out as well"): the Grade I and II ones moved onto spurs off Vellmarch's own roads (above), and ten
  // more on spurs into the far gaps, Grades IV to VIII
  // (iq-m5-067i, round 13: Brackley Fort's spur leaves the hall itself, about an hour out, n_brack above)
  n_howe: [330, 370], n_wolf: [1200, 200], n_brim: [2060, 190], n_gannet: [4000, 380], n_scar: [1820, 1000], n_sulph: [2800, 1030],
  n_seasaint: [3880, 1120], n_winter: [220, 1400], n_saltw: [3300, 2420], n_locks: [2090, 2720],
  // the houses' seats (iq-m5-189): Varrow Mill above Millbrook, Ashcombe off the Kingsroad east of the capital, Morrandt above Hrimgard
  v_varrow: [1170, 2490], v_ashcombe: [2720, 1760], v_morrandt: [1060, 820]
};
export const WORLD_ROADS = [
  ['town', 'w1', 'v_millbrook', 'w2', 'w3', 'c_highmoor'], ['v_millbrook', 'c_reedmarsh'], ['c_reedmarsh', 'g1'], ['c_reedmarsh', 'g2', 'v_fenwick', 'g3'],
  ['s18', 'v_thornby', 'w3'], ['v_thornby', 'h1', 'c_highmoor'], ['c_highmoor', 'h3', 'w5', 'v_ashby', 'c_cinderhold'], ['c_highmoor', 'w4', 'w7', 'c_saltmere'],
  ['c_highmoor', 'h2', 'w8', 'v_gullhaven', 'c_saltmere'], ['w8', 'v_fenwick'], ['c_cinderhold', 'k1'], ['c_cinderhold', 'k2', 'k3'], ['k3', 'w7'],
  ['s17', 'v_coldwater', 'c_hrimgard'], ['c_hrimgard', 'f3'], ['c_hrimgard', 'f1'], ['c_hrimgard', 'f2', 'w6', 'c_cinderhold'], ['w6', 'v_thornby'],
  // the new dungeons' tracks (iq-m5-067)
  ['hall', 'n_brack'], ['s1', 'n_gorse'], ['s4', 'n_hob'], ['s3', 'n_wendel'], ['g3', 'n_merrow'], ['w3', 'n_sinks'], ['w4', 'n_raven'], ['w7', 'n_sumps'],
  ['g1', 'n_weep'], ['k2', 'n_cold'], ['k2', 'n_ember'], ['k3', 'n_giant'], ['c_hrimgard', 'n_rime'], ['w7', 'n_hollowk'], ['f2', 'n_under'], ['s17', 'n_pale'],
  // iq-m5-067d: further out
  ['f1', 'n_howe'], ['f2', 'n_wolf'], ['k1', 'n_brim'], ['n_giant', 'n_gannet'], ['w6', 'n_scar'], ['v_ashby', 'n_sulph'], ['n_hollowk', 'n_seasaint'],
  ['f3', 'n_winter'], ['v_gullhaven', 'n_saltw'], ['c_reedmarsh', 'n_locks'],
  // iq-m5-069 (the user, 2 Nov: "sure" to making it a real road): the lane down from the Wreck of the Merrow's track to
  // Sallowmouth's landing, a lane since iq-m5-067i, is a road journeys are planned over; last in the list, so the map's
  // draw order and the roads before it keep their places (sim/changes.js pickRoad)
  ['n_merrow', 'p_sallowmouth'],
  // iq-m5-189: the houses' seats, each on a spur of its own, after every older road (so their indices and hours stay)
  ['v_millbrook', 'v_varrow'], ['h3', 'v_ashcombe'], ['c_hrimgard', 'v_morrandt']
];
/* lanes (iq-m5-067i): roads the map draws and its travellers walk (bridged, curved and policed like every other,
   src/world/crossings.js, sim/roadline.js) which no journey is planned over. Sallowmouth's, the only one, became a real
   road in iq-m5-069 (above); the list stays for any lane to come. sim/realm.js MAP_ROADS = ROADS + these */
export const WORLD_LANES = [];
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
  ['frostvault', 'The Frost Vault', 8, 92, 'f1', 'peaks', 'The deepest cold under the Frostspine.'],
  // a fuller world (iq-m5-067): sixteen more, two to a grade, each its own setting (sim/settings.js), five under the open sky
  ['brackley', 'Brackley Fort', 1, 5, 'n_brack', 'farm', 'A border fort burned out in the old wars. Its garrison still walks the wall at night.'],
  ['gorsedown', 'Gorsedown Quarry', 1, 7, 'n_gorse', 'farm', 'An old quarry in the downs, worked out and flooded at the bottom. The quarrymen left in a hurry.'],
  ['hobhollow', 'Hob\'s Hollow', 2, 13, 'n_hob', 'wood', 'A green mound in the wood with a door that comes and goes. The Old Folk built under it.'],
  ['wendel', 'Saint Wendel\'s Court', 2, 17, 'n_wendel', 'farm', 'A temple\'s courts lost in the trees, paving split by roots. Something grows there that should not.'],
  ['merrow', 'The Wreck of the Merrow', 3, 24, 'n_merrow', 'marsh', 'A treasure ship broken on the sands. At low tide her holds stand open, and her crew keeps watch.'],
  ['sinks', 'The Highmoor Sinks', 3, 27, 'n_sinks', 'farm', 'The capital\'s first drains, bricked up and forgotten. Something down there eats the rats.'],
  ['ravenscar', 'Ravenscar Keep', 4, 33, 'n_raven', 'hills', 'A keep on a crag, roofless since the siege. The siege never ended.'],
  ['sumps', 'The Saltmere Sumps', 4, 38, 'n_sumps', 'farm', 'Where the port\'s waters drain to the sea through brick tunnels the tide fills twice a day.'],
  ['weeping', 'The Weeping Court', 5, 45, 'n_weep', 'marsh', 'A drowned temple court on the fen\'s edge, its statues streaked green as if they wept.'],
  ['coldiron', 'The Coldiron Deeps', 5, 50, 'n_cold', 'ash', 'A mine the dwarrow-smiths dug and sealed. Their iron guardians never had word to stop.'],
  ['emberforge', 'The Ember Forge', 6, 60, 'n_ember', 'ash', 'A forge under the ash where the Cult worked something other than iron. The fires never went out.'],
  ['giantsbarrow', 'The Giant\'s Barrow', 6, 65, 'n_giant', 'hills', 'A barrow raised for a giant, its roof fallen in. Its stones are as tall as houses.'],
  ['rimevault', 'The Rime Vault', 7, 74, 'n_rime', 'peaks', 'A vault in the ice where the old jarls lie with their hoards, and their guardians stand.'],
  ['hollowkings', 'The Hollow Kings\' Mine', 7, 82, 'n_hollowk', 'hills', 'Silver kings dug so deep they woke what slept under the hill.'],
  ['underhill', 'The Court Under the Hill', 8, 90, 'n_under', 'peaks', 'The Old Folk\'s last court, where time runs strangely and the dancers never tire.'],
  ['palethrone', 'The Pale Throne', 8, 96, 'n_pale', 'peaks', 'A throne of ice at the end of a frozen stair, and the queen still sitting on it.'],
  // further out (iq-m5-067d): ten more in the far gaps, Grades IV to VIII
  ['saltwatch', 'The Saltwatch', 4, 36, 'n_saltw', 'farm', 'A coast fort above the cliffs, abandoned when the sea took the harbour. Its lamp still lights on stormy nights.'],
  ['locks', 'The Drowned Locks', 5, 44, 'n_locks', 'marsh', 'Brick sluices and culverts of a water town the fen swallowed. The keepers still work the gates.'],
  ['seasaint', 'The Sea-Saint\'s Court', 5, 49, 'n_seasaint', 'hills', 'A temple court on the cliffs, its saint long gone to the gulls. What grows in the cloister now feeds on salt and prayer.'],
  ['sulphur', 'The Sulphur Workings', 6, 58, 'n_sulph', 'ash', 'Yellow seams under the ash hills, worked by engines that never stopped when the miners fled.'],
  ['greyscar', 'Greyscar Quarry', 6, 61, 'n_scar', 'hills', 'The pit that gave Highmoor its walls, cut a mile wide. The stone they left behind got up and walked.'],
  ['winter', 'The Court of Winter', 6, 64, 'n_winter', 'peaks', 'A hill under the snow where the fey keep their winter court. Travellers who hear the music never come down.'],
  ['brimstone', 'The Brimstone Furnace', 7, 77, 'n_brim', 'ash', 'A furnace the size of a cathedral, fed with something worse than coal. The Cult did not build it; they found it.'],
  ['wolfsgate', 'Wolfsgate', 7, 81, 'n_wolf', 'peaks', 'A fort on the high pass that the snows took. Its garrison froze at their posts and keeps them still.'],
  ['gannet', 'The Wreck of the Black Gannet', 8, 93, 'n_gannet', 'hills', 'A war galley broken on the north shore, her hold full of the old king\'s gold. Her crew went down with her and came back up.'],
  ['howe', 'The Frost Giants\' Howe', 8, 97, 'n_howe', 'peaks', 'A barrow for the last of the frost giants, its roof fallen in under the snow. Every stone of it is a giant\'s grave-good.']
];
export const WORLD_OFF = {kingsroad: [36, -20], barrowdown: [-38, -16], highvault: [34, 24], reedcrypt: [-36, 20], blackwater: [30, 28], mirefane: [36, -22],
  emberdeep: [-34, -24], slagkings: [36, -18], blackpyre: [-30, 26], rimehold: [-36, 18], whiteveil: [34, -26], frostvault: [-34, -22],
  brackley: [-20, 20], gorsedown: [26, 18], hobhollow: [26, -22], wendel: [-26, -22], merrow: [56, 4], sinks: [24, 22], ravenscar: [-28, 20], sumps: [24, -22],
  weeping: [-30, 16], coldiron: [28, -20], emberforge: [-26, -22], giantsbarrow: [30, -16], rimevault: [26, 22], hollowkings: [28, 18], underhill: [-24, -24], palethrone: [-28, -18],
  saltwatch: [-28, -16], locks: [26, 18], seasaint: [-24, 22], sulphur: [26, -20], greyscar: [-28, 18], winter: [26, -18], brimstone: [-26, -20], wolfsgate: [24, -20],
  gannet: [30, 14], howe: [-26, -22]};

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
/* the pace on foot in map px an hour (iq-m5-297, the user: "can heroes travel 10% faster": 95 to 104.5); every
   journey's hours read it (sim/travel.js, company.js legHours, realm.js, trip.js, camps.js, rivals.js) */
export const WALK_PX = 104.5;
export const TRAVEL = {foot: {speed: 1, fare: 0, board: 0, name: 'on foot'}, coach: {speed: 2.2, fare: 4, board: .75, name: 'by coach'},
  boat: {speed: 2.6, up: 1.5, fare: 3, board: .75, name: 'by riverboat'}, ship: {speed: 3.2, fare: 6, board: 1.5, name: 'by ship'}};

/* ---------------------------------------------------------------- the new country (iq-m5-187, the epic quests' E3)
   The continent's northern band (choice 2A, signed off 3 Nov): the High Fells and the Rimefields north of the Frostspine
   and the Cinder Reach, the Deepweald over the north-east to the coast, Karrowdeep's two gates. Nothing that stood
   before moves, and no journey between older places changes its hours: every way below is a spur that leaves the older
   road graph at one node and never comes back to it, so no older journey can be shortened through it (proved for every
   pair by tools/northhours.mjs and the policing's country190 check).
     - roads (NORTH_ROADS): drawn and walked like any road, coaches never (no coach line runs on them);
     - trails (TRAILS): footpaths, drawn thinner than roads and walked on foot or with mules only, their hours from the
       ground they cross (sim/travel.js trailGoing): scree, snow and deep forest each slower than the roads' going.
   Both stay off sim/realm.js ROADS, which the realm's draws read (sim/changes.js pickRoad), so no older draw moves. */
/* Karrowdeep's two gates (map points): the West Door up a carved stair above Hrimgard, the East Gate above Cinderhold.
   The under-kingdom runs under the mountains between them and is never a way on the map: the realm map draws its gates,
   and a dashed line between them once it has been walked ((g.realm.epics || {}).walked || {}).karrow */
export const KARROW = {west: [1010, 965], east: [2180, 500]};
export const NORTH_NODES = {
  v_cragfoot: [830, 400], t_crag1: [790, 760],            // Cragfoot, the hamlet at the High Fells' foot, and the trail's bend up the valley
  k_west: KARROW.west, k_east: KARROW.east,               // the gates
  v_fernhythe: [3300, 40], r_fern1: [2980, 980], r_fern2: [3260, 520],      // Fernhythe on the forest's edge, and the new road's bends from Ashby
  t_green1: [3390, -300], c_larkspire: [3460, -660]       // the old Greenway into the Deepweald, and Larkspire at its end
};
Object.assign(WORLD_NODES, NORTH_NODES);
export const NORTH_ROADS = [['v_ashby', 'r_fern1', 'r_fern2', 'v_fernhythe']];
/* the carriers' coach runs out to Fernhythe on the new road (charcoal down, woodsmen up); never on a trail */
COACH_LINES.push(['v_ashby', 'r_fern1', 'r_fern2', 'v_fernhythe']);
/* the trails: id, name, its waypoints from the trailhead (the hours come from the ground sampled along it) */
export const TRAILS = [
  {id: 'cragtrail', name: 'the Crag Trail', ways: ['c_hrimgard', 't_crag1', 'v_cragfoot'], blurb: 'Up Hrimgard\'s valley and over the shoulder to Cragfoot: scree, snow bridges and switchbacks.'},
  {id: 'doorstair', name: 'the Door Stair', ways: ['c_hrimgard', 'k_west'], stair: true, blurb: 'A stair cut in the mountain above Hrimgard to the West Door of Karrowdeep.'},
  {id: 'gatestair', name: 'the Gate Stair', ways: ['c_cinderhold', 'k_east'], stair: true, blurb: 'The old carved way up from Cinderhold\'s cliff to Karrowdeep\'s East Gate.'},
  {id: 'greenway', name: 'the Greenway', ways: ['v_fernhythe', 't_green1', 'c_larkspire'], blurb: 'The old forest road of the Wealdkin, overgrown and walked on foot, under the giant trees to Larkspire.'}
];
/* where each epic sets out from (a place id), read by the epic engine */
export const TRAILHEADS = {karrow: 'hrimgard', bell: 'cragfoot', greenway: 'fernhythe', caravan: 'hrimgard'};
/* landmarks of the new country the map draws and the treks aim at (map points) */
export const NORTH_MARKS = {whitecrown: [1010, -500], hermitage: [1062, -436], mere: [690, -830], bellridge: [975, -556], ashblight: [2760, -170]};
/* the hamlets at the trailheads: proper villages, laid out by the placer like any other, with the services their kind
   needs (guides and kit at Cragfoot's trading post, mules at its stables; an inn at both) */
PLACES.push(
  {id: 'cragfoot', name: 'Cragfoot', kind: 'village', hamlet: true, region: 'fells', node: 'v_cragfoot', size: 1, pop: 14, districts: ['green'], services: ['inn', 'tradepost', 'stables', 'shrine', 'board'],
    blurb: 'A stone hamlet at the foot of the High Fells: guides, mules, furs and rope for the climb, and an inn for those who come down.'},
  {id: 'fernhythe', name: 'Fernhythe', kind: 'village', hamlet: true, region: 'deepweald', node: 'v_fernhythe', size: 1, pop: 16, districts: ['green'], services: ['inn', 'tradepost', 'shrine', 'apothecary', 'board'],
    blurb: 'A woodcutters\' and charcoal-burners\' hamlet on the edge of the Deepweald, where the Greenway goes in under the trees.'});
/* Larkspire (iq-m5-187): the Wealdkin's city at the end of the Greenway, a lasting place in its own style (weald: living
   timber and carved stone, leaf-shingle roofs, lanterns of coloured glass), hidden until the Company has reached it:
   it is in PLACES only for a guild with ((g.realm.epics || {}).reached || {}).larkspire (sim/changes.js syncDyn), so
   nobody offers it, sends anyone there or names it before then; the realm map shows only lights in the trees */
export const LARKSPIRE = {id: 'larkspire', name: 'Larkspire', kind: 'town', style: 'weald', hid: 'larkspire', region: 'deepweald', node: 'c_larkspire', size: 2, pop: 60,
  districts: ['square', 'riverside', 'lanes'], services: ['inn', 'tavern', 'market', 'temple', 'apothecary', 'jeweller', 'tailor', 'gardens', 'library', 'board'],
  blurb: 'The city of the Wealdkin among the giant trees: tree-halls on tiers, rope walkways, a waterfall, and lanterns lit tier by tier at dusk.'};
/* the places kept back until reached (the tools lay them out with the rest) */
export const HIDDEN_PLACES = [LARKSPIRE];
/* hooks other modules lend the leaf modules that cannot import them (iq-m5-219): changes.js lends syncDyn, so an epic
   reaching Larkspire lists it at once */
export const HOOKS = {};
export const larkspireReached = g => !!(((g && g.realm && g.realm.epics) || {}).reached || {}).larkspire;
export const karrowWalked = g => !!(((g && g.realm && g.realm.epics) || {}).walked || {}).karrow;
/* the Rimefields' frozen mere (iq-m5-187): far north of every older road, so no road's line changes for it */
LAKES.push([690, -830, 74, 40]);

/* ---------------------------------------------------------------- the south filled, SF1: the Heartland (17 Nov)
   The design docs/designs/south-design.html, signed off D1B D2B D3A D4A D5A D6A: the Heartland's bare stretches round
   Highmoor, Thornby and Ashcombe get ten lasting dungeons of their own, from the settings already built (sim/settings.js
   SITE_SET; the crypts are crypt-built as the older ones are, with no entry), each a grade either side of the region's
   band where it stands near a great town (D2B). Each on a spur road of its own, pushed after every older road, so no
   journey between older places changes its hours and every older road keeps its place in the list (tools/northhours.mjs
   proves the pairs); their nodes are added after every older node, so the road planner meets the older ones in the same
   order. Placed on the Heartland's open farmland, off the Sallow, the roads, the towns and the other dungeons (the
   realm map's checks, tools/police/realm67b.mjs). */
export const SOUTH_NODES = {
  n_tithe: [1880, 1790], n_kmead: [2070, 1630], n_drains: [2140, 2095], n_harrow: [2390, 2030], n_chalk: [2600, 1570], n_hesk: [2530, 1860],      // round Highmoor (the chalk and the abbey off the Kingsroad's bend at h3)
  n_warren: [1420, 1600], n_hanging: [1310, 1945], n_tgallow: [1515, 1765],      // round Thornby
  n_aquarry: [2870, 1700]      // past Ashcombe
};
Object.assign(WORLD_NODES, SOUTH_NODES);
WORLD_ROADS.push(['c_highmoor', 'n_tithe'], ['c_highmoor', 'n_kmead'], ['c_highmoor', 'n_drains'], ['c_highmoor', 'n_harrow'], ['h3', 'n_chalk'], ['h3', 'n_hesk'],
  ['v_thornby', 'n_warren'], ['v_thornby', 'n_hanging'], ['v_thornby', 'n_tgallow'], ['v_ashcombe', 'n_aquarry']);
WORLD_SITES.push(
  ['tithebarn', 'The Old Tithe Barn Cellars', 1, 3, 'n_tithe', 'farm', 'Under a roofless tithe barn west of the capital the abbey kept its dead with its grain. The grain went long ago.'],
  ['kingsmeadow', 'Kingsmeadow Barrows', 2, 12, 'n_kmead', 'farm', 'Grassy mounds in the meadow north of the walls, where Highmoor\'s first kings were laid before it had walls at all.'],
  ['drains', 'The Capital Drains', 3, 26, 'n_drains', 'farm', 'Where half of Highmoor\'s drains run out under the bank to the Sallow. The night-soil men stopped going in last spring.'],
  ['harrowgate', 'Harrowgate Hillfort', 4, 34, 'n_harrow', 'hills', 'Ramparts of turf and timber on a bald hill east of the capital, older than the realm. Its chieftains never left their hall.'],
  ['chalkkings', 'The Chalk Kings\' Hollow', 5, 46, 'n_chalk', 'hills', 'A hollow in the downs where the chalk was dug away to bare a giant\'s grave, and the giants laid in it sat up.'],
  ['hesk', 'The Abbey of Saint Hesk', 6, 59, 'n_hesk', 'farm', 'A great abbey in the fields off the Kingsroad, given up to the briars after its last abbess went into the cloister and did not come out.'],
  ['warren', 'Thornby Warren', 2, 10, 'n_warren', 'wood', 'A coney warren in the copse above Thornby where the rabbits dig too deep, and something under the hill digs back.'],
  ['hangingwood', 'The Hanging Wood', 3, 22, 'n_hanging', 'wood', 'An old wood south of Thornby where the hill opens under the beeches, and the rooks sit very still.'],
  ['thornbygallows', 'Thornby Gallows', 4, 33, 'n_tgallow', 'hills', 'The vaults dug under the gallows mound where the Kingsroad meets the north road, for those the parish would not bury.'],
  ['ashquarry', 'Ashcombe Quarries', 2, 16, 'n_aquarry', 'hills', 'The pits that built Ashcombe Hall, worked out and left to the ivy. The house\'s gamekeepers will not walk the rim after dark.']);
Object.assign(WORLD_OFF, {tithebarn: [-24, -18], kingsmeadow: [-26, -20], drains: [22, 20], harrowgate: [26, -18], chalkkings: [28, -18], hesk: [24, 18],
  warren: [26, -20], hangingwood: [-26, 20], thornbygallows: [24, 22], ashquarry: [26, -18]});
/* Highmoor's own ways in (SF1, D5A): the Highmoor Undervault and the Highmoor Sinks stand hours from the capital by the
   roads (their mouths open in the country beyond), so each has a second way in inside the city itself, kept beside its
   old ones: a stair down from a cellar, a grate in a square. A contract the Company sets out on from the city goes in by
   it: the walk is through the streets (h hours), the Company is in the city while it is inside, and it comes up into
   the city again after (sim/company.js pathBetween, sim/trip.js, sim/realm.js entrances). Nobody else uses them: rivals
   and the squads come by the old mouths, so no other journey changes. {site: {place, name, h}} */
export const CITY_WAYS = {
  highvault: {place: 'highmoor', name: 'The stair in the vintners\' cellars', h: .5},
  sinks: {place: 'highmoor', name: 'The grate in Tanners\' Square', h: .5}
};
export const cityWay = id => CITY_WAYS[id] || null;
/* SF1's hamlets (the design's section 5, D4A): two lasting hamlets near Highmoor where the land was bare, each a handful
   of homes, an inn or a shrine, a notice board, a keeper and a thing or two of its own (sim/hamlets.js). Stoneacre, the
   masons' hamlet on the rise north-west of the capital, out along the Tithe Barn's lane; Kellbridge,
   at the old packhorse bridge over the Kell brook south-east of the walls, out along the Drains' lane. Each on a spur of
   its own off a spur's end (pushed after every older road, its node after every older node), so no journey between older
   places changes its hours (tools/northhours.mjs --against); laid out by the village generator (view/citymap.js) like
   any village. Last in PLACES, so every older place keeps its index. */
export const SOUTH_HAMLETS = {v_stoneacre: [1780, 1680], v_kellbridge: [2270, 2200]};
Object.assign(WORLD_NODES, SOUTH_HAMLETS);
WORLD_ROADS.push(['n_tithe', 'v_stoneacre'], ['n_drains', 'v_kellbridge']);
PLACES.push(
  {id: 'stoneacre', name: 'Stoneacre', kind: 'village', hamlet: true, region: 'heartland', node: 'v_stoneacre', size: 1, pop: 15, districts: ['green'], services: ['inn', 'shrine', 'board'],
    blurb: 'A masons\' hamlet of grey stone on the rise north-west of the capital, its yard full of dressed blocks for Highmoor\'s walls and its parish stones out across the down.'},
  {id: 'kellbridge', name: 'Kellbridge', kind: 'village', hamlet: true, region: 'heartland', node: 'v_kellbridge', size: 1, pop: 14, districts: ['green'], services: ['inn', 'stables', 'board'],
    blurb: 'A carriers\' hamlet at the old packhorse bridge over the Kell brook, south-east of the capital, with a chapel the size of a cupboard at the bridge\'s end.'});

/* ---------------------------------------------------------------- the south filled, SF2 to SF4 (17 Nov)
   The design's build order after SF1 (docs/designs/south-design.html section 9): the coast round Saltmere and Gullhaven
   (SF2), the quiet villages of Vellmarch's east and the Frostspine (SF3), and the Gloamfen and the Cinder Reach (SF4).
   Twenty lasting dungeons from the settings already built (sim/settings.js SITE_SET, D3A; the two crypts crypt-built with
   no entry, as SF1's), each a grade either side of its region's band where it stands by a town (D2B). As SF1's: each on
   a spur of its own (or, beyond a spur's end, a hamlet's), its node after every older node and its road after every
   older road, so no journey between older places changes its hours and every older road keeps its place in the list
   (tools/northhours.mjs --against). Placed through the realm map's checks: dry ground, off the rivers, the lakes and the
   sea, the roads, the towns and the other dungeons (tools/police/realm67b.mjs, world67.mjs). */
export const SOUTH_NODES2 = {
  // the coast (SF2): round Gullhaven, south down the shore, west towards the mere, and out on Gull Point
  n_wreckers: [3330, 2860], n_smugrun: [3150, 2800], n_gulllight: [3392, 3000],
  // round Saltmere: north up the strand, south along the sea wall, west behind the port and out in its salt marsh
  n_brine: [3735, 1975], n_tidewall: [3590, 2440], n_saltworks: [3420, 2280], n_chantry: [3330, 2090],
  // the quiet villages (SF3): below Millbrook, round Varrow Mill, above Morrandt, above Coldwater and round Hrimgard
  n_mbhollow: [1330, 2905], n_millrace: [1080, 2400], n_brede: [1250, 2350], n_mwatch: [1230, 760], n_icecave: [910, 1540],
  n_hbarrow: [690, 1190], n_kingstair: [867, 1217],
  // the Gloamfen and the Cinder Reach (SF4)
  n_eelking: [1840, 2770], n_decoy: [2300, 2800], n_priory: [2480, 3085], n_ashpit: [2800, 1360], n_clinker: [2514, 770], n_assay: [2188, 895]
};
Object.assign(WORLD_NODES, SOUTH_NODES2);
WORLD_ROADS.push(['v_gullhaven', 'n_wreckers'], ['v_gullhaven', 'n_smugrun'], ['n_wreckers', 'n_gulllight'],
  ['c_saltmere', 'n_brine'], ['c_saltmere', 'n_tidewall'], ['c_saltmere', 'n_saltworks'], ['c_saltmere', 'n_chantry'],
  ['v_millbrook', 'n_mbhollow'], ['v_varrow', 'n_millrace'], ['v_varrow', 'n_brede'], ['v_morrandt', 'n_mwatch'], ['v_coldwater', 'n_icecave'],
  ['c_hrimgard', 'n_hbarrow'], ['c_hrimgard', 'n_kingstair'],
  ['c_reedmarsh', 'n_eelking'], ['v_fenwick', 'n_decoy'], ['v_fenwick', 'n_priory'], ['v_ashby', 'n_ashpit'], ['c_cinderhold', 'n_clinker'], ['c_cinderhold', 'n_assay']);
WORLD_SITES.push(
  // SF2, the coast
  ['wreckerscove', 'Wreckers\' Cove', 1, 6, 'n_wreckers', 'hills', 'A shingle cove under the cliffs south of Gullhaven where the old wreckers lured ships in with lanterns. The ribs of their last catch still stand in the surf.'],
  ['smugrun', 'The Smugglers\' Run', 3, 23, 'n_smugrun', 'hills', 'Cellars and cuts under the down west of Gullhaven, dug to run brandy from the cove to the inland roads without the excise men seeing. Somebody is running something through them again.'],
  ['gulllight', 'Gullhaven Light', 4, 37, 'n_gulllight', 'hills', 'The old walled light on Gull Point, dark since the new lighthouse went up the coast. Its keepers bricked themselves in the night the false light was lit.'],
  ['brinecaves', 'The Brine Caves', 2, 14, 'n_brine', 'farm', 'Caves in the white cliffs north of Saltmere where the sea seeps in and leaves its salt on every wall. The salt-diggers broke into a seam that sang.'],
  ['tidewall', 'The Tidewall Forts', 3, 31, 'n_tidewall', 'farm', 'A chain of squat forts along the sea wall south of the port, half under the tide twice a day. The last garrison was relieved by nobody.'],
  ['saltworks', 'The Saltworks Tunnels', 4, 35, 'n_saltworks', 'farm', 'Brick tunnels that once carried sea water inland to the boiling houses behind Saltmere. The pans went cold forty years ago; the tunnels never ran dry.'],
  ['chantry', 'The Drowned Chantry', 5, 43, 'n_chantry', 'marsh', 'A chantry chapel in the salt marsh behind the port, drowned when the old sea bank broke. Its bell still swings in the tide, and its priests still say the office.'],
  // SF3, the quiet villages
  ['mbhollows', 'The Millbrook Hollows', 2, 9, 'n_mbhollow', 'wood', 'Hollow ways sunk deep in the woods below Millbrook, their banks so high the light comes down green. The children say a door opens in the bank at harvest.'],
  ['millrace', 'Varrow Mill Race', 1, 2, 'n_millrace', 'farm', 'The culverts that feed House Varrow\'s great wheel, run under the fields in brick. The millers send the youngest down to clear them, and lately the youngest come back up scared.'],
  ['brede', 'Saint Brede\'s Well', 3, 20, 'n_brede', 'farm', 'A holy well in a ruined well-house above Varrow Mill, where pilgrims tied rags to the thorns for healing. The rags are still there; the pilgrims are not.'],
  ['mwatch', 'Morrandt Watch', 6, 58, 'n_mwatch', 'peaks', 'The house\'s old march-tower on the ridge east of the keep, where the Morrandts\' first wardens kept the passes and were buried at their posts.'],
  ['icecaves', 'Coldwater Ice-Caves', 5, 51, 'n_icecave', 'peaks', 'Caves under the glacier tongue above Coldwater where the village cut its summer ice. One summer the cutters found the ice had faces in it.'],
  ['hrimbarrows', 'Hrimgard Barrows', 5, 50, 'n_hbarrow', 'peaks', 'Barrows on the slope below the hold, where Hrimgard buried its jarls with their ships dragged up from the lakes. The ships are still in them.'],
  ['stairkings', 'The Stair of Kings', 7, 75, 'n_kingstair', 'peaks', 'A stair cut down into the ice south of the hold, a step for every king of the old north, to a hall where the last of them sits waiting for the rest.'],
  // SF4, the Gloamfen and the Cinder Reach
  ['eelkings', 'The Eel-Kings\' Mound', 2, 18, 'n_eelking', 'marsh', 'A low mound in the reeds north of Reedmarsh where the eel-fishers buried the headmen they called kings, each with his best trap and his boat.'],
  ['decoy', 'Fenwick Decoy', 3, 26, 'n_decoy', 'marsh', 'An old duck decoy in the fen west of Fenwick, its netted pipes rotten, and in the decoy pool the black hulls of the eel-boats sunk there in the flood year.'],
  ['priory', 'The Sunken Priory', 4, 40, 'n_priory', 'marsh', 'A priory of the fen saints south of Fenwick by the Sallow, its cloister settled into the peat so the arches stand to their knees in black water.'],
  ['ashbypit', 'Ashby Pit', 5, 48, 'n_ashpit', 'ash', 'A coal pit south-east of Ashby that fired the charcoal burners\' trade before it flooded with the men still in it. Its winding wheel has started to turn again.'],
  ['clinker', 'The Clinker Galleries', 4, 41, 'n_clinker', 'ash', 'Galleries dug through a hill of old furnace clinker east of Cinderhold for the iron the first smelters left in it. The hill is warm to the touch, all year.'],
  ['assayvaults', 'The Old Assay Vaults', 6, 62, 'n_assay', 'ash', 'The strongrooms under Cinderhold\'s first assay house, where the masters weighed ore against their own brass weights. The weights kept weighing after the masters stopped.']);
Object.assign(WORLD_OFF, {wreckerscove: [28, 10], smugrun: [-24, 20], gulllight: [-24, 18], brinecaves: [-6, -24], tidewall: [22, 16], saltworks: [-24, 18], chantry: [-24, -20],
  mbhollows: [26, 16], millrace: [-22, -18], brede: [22, -18], mwatch: [24, -18], icecaves: [22, -18], hrimbarrows: [-22, 18], stairkings: [24, 18],
  eelkings: [22, -18], decoy: [-24, -18], priory: [22, -18], ashbypit: [26, 18], clinker: [22, -16], assayvaults: [-24, 18]});
/* the Saltmere Sumps' way in from inside the port (SF2, D5A, as Highmoor's): the sumps' mouths open by the Kingsroad's
   bend nine hours off by the roads, though they drain the port itself; the old sluice under the fish market goes down
   into them, the Company's to use when it sets out from Saltmere (sim/company.js pathBetween, sim/trip.js) */
CITY_WAYS.sumps = {place: 'saltmere', name: 'The sluice under the fish market', h: .5};
/* SF2 to SF4's hamlets (the design's section 5, D4A): four more lasting hamlets where the roads were bare, as SF1's two
   (sim/hamlets.js). Saltcote, the salt-boilers' hamlet on the strand north of Saltmere, out past the Brine Caves; Hythe
   Cross, at the landing on the mere west of Gullhaven where the drove road crosses, out past the Smugglers' Run;
   Westmarch End, the shepherds' hamlet at the west end of Varrow's march above the Grey, out past the Mill Race; Withy
   Holme, the basket-makers' island of willows in the fen west of Fenwick, out past Fenwick Decoy. Each on a spur
   off a spur's end, its node and road after every older one, last in PLACES, so no older journey changes its hours. */
export const SOUTH_HAMLETS2 = {v_saltcote: [3760, 1810], v_hythe: [2960, 2860], v_westmarch: [990, 2340], v_withy: [2180, 2900]};
Object.assign(WORLD_NODES, SOUTH_HAMLETS2);
WORLD_ROADS.push(['n_brine', 'v_saltcote'], ['n_smugrun', 'v_hythe'], ['n_millrace', 'v_westmarch'], ['n_decoy', 'v_withy']);
PLACES.push(
  {id: 'saltcote', name: 'Saltcote', kind: 'village', hamlet: true, region: 'heartland', node: 'v_saltcote', size: 1, pop: 13, districts: ['green'], services: ['inn', 'shrine', 'board'],
    blurb: 'A salt-boilers\' hamlet on the strand north of Saltmere: a row of cottages, the smoking boiling house over its lead pans and the shrine where the first salt of the week is blessed.'},
  {id: 'hythecross', name: 'Hythe Cross', kind: 'village', hamlet: true, region: 'heartland', node: 'v_hythe', size: 1, pop: 15, districts: ['green'], services: ['inn', 'smithy', 'board'],
    blurb: 'A drovers\' hamlet at the landing on the mere west of Gullhaven, where the drove road crosses the water by punt and the old cross house stands for the market.'},
  {id: 'westmarch', name: 'Westmarch End', kind: 'village', hamlet: true, region: 'vellmarch', node: 'v_westmarch', size: 1, pop: 12, districts: ['green'], services: ['inn', 'shrine', 'board'],
    blurb: 'The shepherds\' hamlet at the west end of Varrow\'s march, the last houses before the downs fall away to the Grey, with a shearing barn bigger than its church.'},
  {id: 'withyholme', name: 'Withy Holme', kind: 'village', hamlet: true, region: 'gloamfen', node: 'v_withy', size: 1, pop: 14, districts: ['green'], services: ['inn', 'shrine', 'board'],
    blurb: 'A basket-makers\' hamlet on an island of willows in the fen west of Fenwick, out past the old decoy, reached by a causeway, its yards stacked with peeled rods drying in bundles.'});
