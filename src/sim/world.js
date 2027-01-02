/* The wider world (iq-m5-017, signed off 28 Oct): Vellmarch becomes the home region of a continent of five regions,
   joined by roads through villages to four great places and a capital. Pure data, read by realm.js (which merges these
   roads and sites with Vellmarch's), the map (view/realmmap.js), the cities (view/citymap.js) and the life engine
   (sim/life.js). Coordinates are map pixels on the continent (MAP_W x MAP_H); a road's length in map pixels sets its
   hours on the road (company.js legHours: 104.5 px an hour since iq-m5-297, WALK_PX), so Greywater to Highmoor is about a day.

   Vellmarch keeps its own layout and all 24 of its sites; realm.js shifts it by VELLMARCH_AT to the continent's south
   west. Its peaks run north into the Frostspine, its fens east towards the Gloamfen, its ash fields north-east
   towards the Cinder Reach. */
import { HIGH_NODES, HIGH_ROADS } from './highdungeons.js';      // the late dungeons' spurs (Dec 2026)
import { LAND_NODES, isNewLand } from './newlands.js';
import { SOUND_REGION, SOUND_PLACES } from './sound.js';
import { MERES_REGION, MERES_PLACES } from './meres.js';
import { DOWNS_REGION, DOWNS_PLACES } from './downs.js';      // the waypoints of the new lands west and south (Dec 2026)

export const CONTINENT = {w: 4400, h: 3400, top: -1200};      // (top: the northern band, iq-m5-187 E3: the map runs from y = top to h; nothing south of y 0 moved)
export const VELLMARCH_AT = [300, 2100];             // Vellmarch's old map (640 x 1120) sits here on the continent
/* the lakes (x, y, half-width, half-height), Vellmarch's three shifted with it; the map paints them, new places keep off them */
export const LAKES = [...[[120, 470, 46, 28], [84, 440, 26, 16], [150, 930, 22, 12]].map(([x, y, a, b]) => [x + VELLMARCH_AT[0], y + VELLMARCH_AT[1], a, b]), [1720, 3110, 80, 44], [2320, 3060, 66, 36], [2250, 2450, 56, 32], [1100, 600, 46, 26], [2900, 2900, 40, 22], [750, 1490, 72, 72, 'mere']];      // (the mere the Grey leaves by, where the guild's new seat is to stand: a real shore of its own, view/realmmap.js)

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
/* the new lands' own (sim/newlands.js): read only where nothing older stands (west of x 0, south of y 3400), and there only once
   their build has given them a region; until then the nearest older one, as before */
Object.assign(REGIONS, {downs: DOWNS_REGION, sound: SOUND_REGION, meres: MERES_REGION});
const LAND_REGIONS = Object.entries(REGIONS).filter(([, R]) => R.land);
export const regionsAt = (x, y) => y < NORTH_EDGE ? NEW_REGIONS : isNewLand(x, y) && LAND_REGIONS.some(([, R]) => Math.hypot(x - R.at[0], y - R.at[1]) < R.reach*1.15) ? LAND_REGIONS : OLD_REGIONS;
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
/* rivers: a line of points from source to mouth (water flows that way); landings are road nodes on the river; calm: the
   landings' places and the road waypoints at a crossing as [x, y, r], within r of which the course keeps its waypoints'
   line and bends only beyond; keep: the dungeons by the water as [x, y, r], ground no bend swings the water onto (the
   map draws the course bending between its waypoints, src/world/rules.js meanderCourse, 12 Dec; the policing's realm
   map crossings check finds any it misses); head:
   the headwater points before the river's old source, at the source's width (so the widths further down are as before) */
/* (round 6, 31 Oct: the map agrees with the towns. The Grey rises in the hills west of Coldwater and runs along the
   village's south edge, as in the village; at Greywater it comes round the town's east and runs along its south edge
   past the landing, then turns south between the town and the hall's meadows, as in the town. The Sallow rises at the
   foot of the cliff under Cinderhold's mine heads and runs down through the town east of its square, as in the town) */
export const RIVERS = [
  {name: 'the Grey', landings: ['v_coldwater', 's18', 'town'], head: 4, was: 3, calm: [[780, 1650, 70], [840, 2310, 60], [618, 3100, 95], [680, 3030, 55], [800, 2835, 55], [860, 2660, 55]],
    keep: [[714, 3022, 36], [840, 2815, 36], [894, 2686, 36], [818, 2474, 36], [872, 2334, 36], [790, 2212, 36], [794, 2160, 36], [820, 2100, 36]],
    pts: [[738, 1548], [722, 1584], [706, 1614], [726, 1642], [780, 1650], [836, 1662], [860, 1950], [840, 2310], [880, 2600], [800, 2850], [700, 3000], [668, 3088], [618, 3100], [598, 3135], [604, 3200], [640, 3262], [760, 3400]]},
  {name: 'the Stair beck', landings: [], pts: [[700, 1322], [716, 1342], [720, 1364], [710, 1384], [711, 1404], [722, 1420], [730, 1440]]}, {name: 'the Fell beck', landings: [], pts: [[604, 1436], [622, 1448], [640, 1451], [656, 1445], [674, 1449], [686, 1462], [702, 1472]]},
  {name: 'the Sallow', landings: ['c_cinderhold', 'w5', 'c_highmoor', 'w2', 'c_reedmarsh', 'p_sallowmouth'], head: 2,
    calm: [[2300, 700, 200], [2350, 1450, 60], [2100, 1850, 240], [1650, 2450, 60], [1800, 2950, 115], [2010, 3100, 75], [3450, 3250, 170]],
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

/* ---------------------------------------------------------------- M6.7, the north's land and places (iq-m5-352)
   The design docs/designs/north-design.html, signed off 13 Nov (N1 to N10 all A). This part is the land and its places
   only (the dungeons, the epics grown and the new families come after):
   - the map grown a little north (CONTINENT.top -1200 to -1750) for the Hoarfast and the Skerry Coast, and the Shatter in
     the band's empty middle above the Cinder Reach (N1 A); the three older northern regions filled, never moved;
   - the Slowwater from the Fells' eastern glaciers through the Deepweald to Ambermouth, and the coast carried north
     with its fjords and skerries;
   - the roads: the North Road from Hrimgard over the Kingsneck to Kettlewick, Hornhaugh and Slatebridge; the Weald Road
     from Fernhythe to Honeyhallow, the Woodwards' Lodge and Ambermouth (its coach the whole way); the Starfall Road up
     the Cinder Notch from Cinderhold; the Whitecrown Saddle from Kettlewick onto the Rimefields; the Hoarfast Way from
     Slatebridge to Houndsgarth and Frostwold; the Skerry Road from Ambermouth to Whalesend; trails to the rest;
   - the north sea lane from Saltmere up the coast to Ambermouth, Whalesend and Skerryholm; the Slowwater's riverboats;
   - twenty-six lasting places (N4 A), each its own (src/sim/northplaces.js holds what each does).
   Every way here is a spur off the older graph, added after every older node and road (and kept off sim/realm.js
   ROADS, which the realm's draws read), so no older journey changes its hours or draws (tools/northhours.mjs proves the
   pairs). The north opens at rank C (N3 A): its places are listed (sim/changes.js syncDyn) and its ways walked
   (sim/travel.js, sim/northways.js northOpen) only from then; before it nothing northern is offered, sent to or named. */
CONTINENT.top = -1750;
Object.assign(REGIONS, {
  shatter: {beastsLater: true, name: 'The Shatter', at: [2250, -640], reach: 420, ground: 'glass', grades: [5, 8], north: true, blurb: 'Where the Mattock Kings\' skyiron fell long ago: glassed craters, upthrust plates of red rock, shards that ring in the wind, crater lakes and falling stars on clear nights.'},
  hoarfast: {beastsLater: true, name: 'The Hoarfast', at: [1300, -1550], reach: 900, ground: 'tundra', grades: [6, 8], north: true, blurb: 'The edge of the ice sheet: tundra and calving glaciers, the last hold of the north under turf and whalebone, the midsummer sun that hardly sets and the Long Night when it does not rise.'},
  skerry: {beastsLater: true, name: 'The Skerry Coast', at: [3760, -1360], reach: 560, ground: 'skerry', grades: [5, 8], north: true, blurb: 'Fjords and islands on a cold northern sea: sea fog, ice floes in spring, whales passing in Haysel, seals on the skerries, tarred timber and stave halls.'}});
{ const NR = Object.entries(REGIONS).filter(([, R]) => R.north); NEW_REGIONS.length = 0; NEW_REGIONS.push(...NR); }
/* the coast carried north to the map's new top, bending west into the Skerry Coast's fjords */
COAST.unshift([3880, -1750], [3990, -1600], [4110, -1460], [4200, -1330]);
/* the Shatter's crater lakes, a tarn below Eyrecombe and the Hoarfast's meltwater lake */
LAKES.push([2010, -820, 44, 24], [2470, -470, 22, 13], [1395, -930, 20, 11], [1130, -1300, 50, 22]);
/* the north's landmarks the map draws (the great crater, the ice sheet's edge, the Lights' rise, the whale headland) */
Object.assign(NORTH_MARKS, {crater: [2300, -760], icefront: [1300, -1690], lightsrise: [840, -1080], headland: [4150, -1440], firebreak: [2905, -360], kingsneck: [1190, -30], saddle: [930, -300], notch: [2400, 130]});
export const NORTH7_NODES = {
  // the North Road over the Kingsneck pass, on to Kettlewick, Hornhaugh and Slatebridge
  r_kneck1: [1070, 470], v_kingsneck: [1190, -30], c_kettlewick: [1300, -150], v_hornhaugh: [1500, -380], v_slatebridge: [1660, -700],
  // the Whitecrown Saddle onto the Rimefields, and the plateau's places
  r_saddle: [930, -300], v_merefrost: [790, -755], v_wolfskin: [480, -880], v_lightswatch: [840, -1080],
  // Hearthwain's four grounds on its yearly round (sim/northways.js HEARTH_ROUND)
  g_hw0: [560, -690], g_hw1: [600, -1000], g_hw2: [880, -980], g_hw3: [930, -640],
  // the High Fells' other places, off the North Road
  v_eyrecombe: [1380, -880], v_bellherm: [1130, -390],
  // the Starfall Road up the Cinder Notch, and the Shatter's places
  r_notch1: [2470, 400], r_notch2: [2400, 130], c_starfall: [2250, -540], v_glassmere: [2060, -760], v_starwatch: [2440, -880], v_mattock: [2120, -290],
  // the Weald Road from Fernhythe, and the Deepweald's places
  v_honeyhallow: [3120, -260], v_greyhedge: [2990, -470], v_woodwards: [3660, -400], p_ambermouth: [4030, -720], v_leafhame: [3560, -840],
  // Driftholm's four moorings down the Slowwater (sim/northways.js DRIFT_ROUND)
  g_dh0: [2760, -990], g_dh1: [3140, -965], g_dh2: [3500, -935], g_dh3: [3860, -830],
  // the Hoarfast Way from Slatebridge, and the Hoarfast's places
  r_hoar1: [1640, -1060], v_houndsgarth: [1590, -1370], c_frostwold: [1260, -1450], v_steinholt: [900, -1500],
  // the Skerry Road from Ambermouth, and the Skerry Coast's places
  r_sk1: [3960, -1080], p_whalesend: [4070, -1380], v_selsound: [3900, -1600], p_skerryholm: [4330, -1520]
};
Object.assign(WORLD_NODES, NORTH7_NODES);
/* the north's roads (walked as any road; never in sim/realm.js ROADS): each a chain of nodes. pass: a high pass, shut
   from Frostmoot to Candlemark (sim/northways.js) */
export const NORTH7_ROADS = [
  {id: 'northroad', name: 'the North Road', ways: ['c_hrimgard', 'r_kneck1', 'v_kingsneck', 'c_kettlewick', 'v_hornhaugh', 'v_slatebridge'], pass: ['r_kneck1', 'v_kingsneck']},
  {id: 'saddle', name: 'the Whitecrown Saddle', ways: ['c_kettlewick', 'r_saddle', 'v_merefrost'], pass: ['c_kettlewick', 'r_saddle', 'v_merefrost']},
  {id: 'starfallroad', name: 'the Starfall Road', ways: ['c_cinderhold', 'r_notch1', 'r_notch2', 'c_starfall']},
  {id: 'wealdroad', name: 'the Weald Road', ways: ['v_fernhythe', 'v_honeyhallow', 'v_woodwards', 'p_ambermouth']},
  {id: 'hoarfastway', name: 'the Hoarfast Way', ways: ['v_slatebridge', 'r_hoar1', 'v_houndsgarth', 'c_frostwold']},
  {id: 'skerryroad', name: 'the Skerry Road', ways: ['p_ambermouth', 'r_sk1', 'p_whalesend']}];
/* the north's trails (on foot or with mules, slower over their ground, as the older trails; sim/travel.js trailGoing).
   sled: walked by sled on snow (all year on the Rimefields and the Hoarfast, in winter elsewhere), about twice walking
   pace (sim/northways.js SLED) */
export const NORTH7_TRAILS = [
  {id: 'merepath', name: 'the Mere Path', ways: ['v_merefrost', 'v_wolfskin'], sled: true, blurb: 'Round the frozen mere\'s west shore to the trappers\' post: drifts, rimed pines and sledge tracks.'},
  {id: 'lightspath', name: 'the Lights Path', ways: ['v_merefrost', 'v_lightswatch'], sled: true, blurb: 'North over the plateau to the rise where the lights come down.'},
  {id: 'icetrail', name: 'the Long Sled Way', ways: ['v_lightswatch', 'v_steinholt', 'c_frostwold'], sled: true, blurb: 'Off the Rimefields onto the Hoarfast\'s tundra by the rune-stones, a dog-team\'s way to Frostwold.'},
  {id: 'eyrepath', name: 'the Eyre Path', ways: ['v_hornhaugh', 'v_eyrecombe'], blurb: 'Up a hanging valley from Hornhaugh to the eagle-keepers\' crag.'},
  {id: 'hermpath', name: 'the Brothers\' Steps', ways: ['c_kettlewick', 'v_bellherm'], blurb: 'Steps cut up the ridge west of Kettlewick to the cloister under Whitecrown.'},
  {id: 'glasspath', name: 'the Glass Road', ways: ['v_slatebridge', 'v_glassmere', 'c_starfall'], blurb: 'Down from the Fells onto the glassed plain: the crater lake\'s shore, then the boomtown\'s smoke.'},
  {id: 'starpath', name: 'the Watchers\' Track', ways: ['c_starfall', 'v_starwatch'], blurb: 'North over the plates to the star-readers\' cloister.'},
  {id: 'kingspath', name: 'the Kings\' Track', ways: ['c_starfall', 'v_mattock'], blurb: 'South-west to the Mattock Kings\' graves above the under-kingdom.'},
  {id: 'hedgepath', name: 'the Firebreak Path', ways: ['v_honeyhallow', 'v_greyhedge'], blurb: 'West through the honey woods to the stockade on the Ashblight\'s edge.'},
  {id: 'leafpath', name: 'the Leaf Stair', ways: ['c_larkspire', 'v_leafhame'], blurb: 'Up the walkways from Larkspire into the crowns.'},
  {id: 'soundpath', name: 'the Sound Path', ways: ['p_whalesend', 'v_selsound'], blurb: 'Along the fjord\'s side to the truce stone.'}];
/* the moving towns' ways: each ground of Hearthwain's round a trail off Merefrost; each of Driftholm's moorings a path
   along the Slowwater's bank to the nearest place (sim/northways.js) */
NORTH7_TRAILS.push(
  {id: 'hw0', name: 'the herders\' track', ways: ['v_merefrost', 'g_hw0'], sled: true, moving: 'hearthwain', blurb: 'Out over the plateau to Hearthwain\'s grounds.'},
  {id: 'hw1', name: 'the herders\' track', ways: ['v_wolfskin', 'g_hw1'], sled: true, moving: 'hearthwain', blurb: 'Out over the plateau to Hearthwain\'s grounds.'},
  {id: 'hw2', name: 'the herders\' track', ways: ['v_lightswatch', 'g_hw2'], sled: true, moving: 'hearthwain', blurb: 'Out over the plateau to Hearthwain\'s grounds.'},
  {id: 'hw3', name: 'the herders\' track', ways: ['v_merefrost', 'g_hw3'], sled: true, moving: 'hearthwain', blurb: 'Out over the plateau to Hearthwain\'s grounds.'},
  {id: 'dh0', name: 'the raftsmen\'s bank', ways: ['v_greyhedge', 'g_dh0'], moving: 'driftholm', blurb: 'North to the Slowwater, where the raft town lies moored.'},
  {id: 'dh1', name: 'the raftsmen\'s bank', ways: ['v_honeyhallow', 'g_dh1'], moving: 'driftholm', blurb: 'North to the Slowwater, where the raft town lies moored.'},
  {id: 'dh2', name: 'the raftsmen\'s bank', ways: ['v_leafhame', 'g_dh2'], moving: 'driftholm', blurb: 'North to the Slowwater, where the raft town lies moored.'},
  {id: 'dh3', name: 'the raftsmen\'s bank', ways: ['p_ambermouth', 'g_dh3'], moving: 'driftholm', blurb: 'Up the Slowwater from the port to the raft town\'s mooring.'});
/* the ice road over the frozen sound to Skerryholm (sim/northways.js: Deepwinter only, sooner once marked) */
export const ICE_ROADS = [{id: 'soundice', name: 'the ice road over the sound', ways: ['v_selsound', 'p_skerryholm']}];
/* the north's road lines on the map: every way above (drawn with the roads and the trails) */
NORTH_ROADS.push(...NORTH7_ROADS.map(R => R.ways));
/* the late dungeons' spurs (sim/highdungeons.js), after every older way */
Object.assign(WORLD_NODES, HIGH_NODES); NORTH_ROADS.push(...HIGH_ROADS);
TRAILS.push(...NORTH7_TRAILS);
/* the Weald Road's carriers' coach, Fernhythe to Ambermouth */
COACH_LINES.push(['v_fernhythe', 'v_honeyhallow', 'v_woodwards', 'p_ambermouth']);
/* the Slowwater: from the eastern glaciers of the Fells, north of the Shatter, through the Deepweald to the sea at
   Ambermouth; riverboats between the raft town's moorings and the port (frozen and still in winter: sim/northways.js) */
RIVERS.push({name: 'the Slowwater', north: true, landings: ['g_dh0', 'g_dh1', 'g_dh2', 'g_dh3', 'p_ambermouth'], head: 1,
  calm: [[2760, -990, 60], [3140, -965, 60], [3500, -935, 60], [3860, -830, 60], [4030, -720, 170], [3560, -840, 74]],
  keep: [[3114, -934, 36], [3474, -904, 36], [3533, -960, 36], [3587, -879, 36], [3482, -969, 36], [3626, -840, 36]],
  pts: [[1760, -1000], [1980, -1050], [2300, -1060], [2520, -1020], [2760, -995], [2960, -1000], [3140, -968], [3330, -950], [3500, -938], [3680, -900], [3860, -850], [3990, -880], [4110, -872], [4230, -866]]});      /* (its mouth just north of Ambermouth's walls, past the town as the town has no river, iq-m5-343) */
/* the north sea lane: Saltmere up the coast to Ambermouth, Whalesend and the island boats to Skerryholm */
SEA_LANES.push({name: 'the north sea lane', north: true, ports: ['c_saltmere', 'p_ambermouth', 'p_whalesend', 'p_skerryholm'],
  pts: [[3650, 2250], [3820, 2120], [4060, 1500], [4200, 700], [4280, 0], [4290, -500], [4200, -690], [4030, -720], [4220, -760], [4300, -1050], [4240, -1330], [4070, -1380], [4220, -1430], [4330, -1520]]});

/* the twenty-six places (N4 A). kind and size by the game's own scale; style: the World Builder's northern look
   (src/world/rules.js PLACE_STYLE); sub: what the place is called beside its kind (a waystation, a cloister); moving:
   a town that moves on a round of its own (sim/northways.js); after: shown only once a reached place is (Leafhame after
   Larkspire). Listed by sim/changes.js syncDyn from rank C (hid 'north'), so every older place keeps its index. */
const NP = (o) => Object.assign({hid: 'north', districts: ['green'], north: true}, o);
export const NORTH_PLACES = [
  // the High Fells
  NP({id: 'kettlewick', name: 'Kettlewick', kind: 'town', style: 'fellstown', region: 'fells', node: 'c_kettlewick', size: 3, pop: 84, districts: ['square', 'riverside', 'lanes'],
    services: ['inn', 'tavern', 'market', 'temple', 'bathhouse', 'smithy', 'stables', 'apothecary', 'board'],
    blurb: 'A fell town of rubble stone and stone-weighted turf in a glacier valley, built round the hot springs that steam in the snow, the lake below it frozen half the year.'}),
  NP({id: 'hornhaugh', name: 'Hornhaugh', kind: 'village', style: 'fells', region: 'fells', node: 'v_hornhaugh', size: 1, pop: 18, services: ['inn', 'shrine', 'board'],
    blurb: 'A herding village strung along a long valley, where the great wooden horns on their stands call the avalanche warnings from slope to slope.'}),
  NP({id: 'eyrecombe', name: 'Eyrecombe', kind: 'village', style: 'fells', region: 'fells', node: 'v_eyrecombe', size: 1, pop: 15, services: ['inn', 'shrine', 'stables'],
    blurb: 'The eagle-keepers\' village in a hanging valley under a crag of eyries, its mews built into the rock and its children taught to whistle before they talk.'}),
  NP({id: 'slatebridge', name: 'Slatebridge', kind: 'village', style: 'fellslate', region: 'fells', node: 'v_slatebridge', size: 2, pop: 30, services: ['inn', 'smithy', 'tradepost', 'board'],
    blurb: 'A quarriers\' village of split slate on both lips of a gorge, joined by rope bridges that come down every winter and go up again in the thaw.'}),
  NP({id: 'bellherm', name: 'The Bell Hermitage', kind: 'village', sub: 'cloister', style: 'cloister', region: 'fells', node: 'v_bellherm', size: 1, pop: 12, services: ['shrine', 'inn', 'board'],
    blurb: 'A cloister of grey brothers on the ridge under Whitecrown, who keep the passes\' weather in great ledgers and the sick in a long ward of beds.'}),
  NP({id: 'kingsneck', name: 'Kingsneck Refuge', kind: 'village', sub: 'waystation', style: 'refuge', region: 'fells', node: 'v_kingsneck', size: 1, pop: 8, services: ['inn', 'stables'],
    blurb: 'A squat stone refuge at the top of the Kingsneck pass, its bunk room warm all winter and its keeper\'s board chalked with which passes are open.'}),
  // the Rimefields
  NP({id: 'hearthwain', name: 'Hearthwain', kind: 'town', sub: 'moving town', moving: 'hearthwain', style: 'rime', region: 'rimefields', node: 'g_hw0', size: 2, pop: 52, districts: ['square', 'riverside', 'lanes'],
    services: ['inn', 'market', 'shrine', 'stables', 'tradepost', 'board'],
    blurb: 'A town of felt sledge-houses that crosses the plateau with the rime-deer on a yearly round, pitched a quarter of the year at each of its four grounds.'}),
  NP({id: 'merefrost', name: 'Merefrost', kind: 'village', style: 'rime', region: 'rimefields', node: 'v_merefrost', size: 1, pop: 17, services: ['inn', 'shrine', 'board'],
    blurb: 'A village of low log houses banked with snow on the frozen mere\'s shore, where the frost fair is held on the ice every Deepwinter.'}),
  NP({id: 'wolfskin', name: 'Wolfskin Post', kind: 'village', sub: 'trading post', style: 'trapper', region: 'rimefields', node: 'v_wolfskin', size: 1, pop: 9, services: ['tradepost', 'inn'],
    blurb: 'The trappers\' post on the plateau\'s west edge: a stockade, a fur store hung to the rafters and an inn that smells of smoke and wet wolf.'}),
  NP({id: 'lightswatch', name: 'The Lightswatch', kind: 'village', sub: 'waystation', style: 'refuge', region: 'rimefields', node: 'v_lightswatch', size: 1, pop: 7, services: ['inn'],
    blurb: 'A bunk house of turf and stone on the rise at the plateau\'s north edge, where on clear winter nights the northern lights come down almost to the snow.'}),
  // the Deepweald
  NP({id: 'ambermouth', name: 'Ambermouth', kind: 'port', style: 'amber', region: 'deepweald', node: 'p_ambermouth', size: 4, pop: 170, districts: ['gate', 'market', 'docks', 'temple', 'guildrow'],
    services: ['inn', 'tavern', 'market', 'docks', 'smithy', 'temple', 'jeweller', 'tradepost', 'guild', 'apothecary', 'tailor', 'bakery', 'board'],
    blurb: 'The Deepweald\'s port at the Slowwater\'s mouth: tall timber houses under shingle, the timber rafts coming down to its booms and amber on every stall after a storm.'}),
  NP({id: 'driftholm', name: 'Driftholm', kind: 'town', sub: 'moving town', moving: 'driftholm', style: 'raft', region: 'deepweald', node: 'g_dh0', size: 2, pop: 44, districts: ['square', 'riverside', 'lanes'],
    services: ['inn', 'market', 'smithy', 'board'],
    blurb: 'A town built on timber rafts that drifts down the Slowwater from Thawmoot to Leaffall, moored a while at each bend, and is broken up and sold at Ambermouth before the ice.'}),
  NP({id: 'honeyhallow', name: 'Honeyhallow', kind: 'village', style: 'hollow', region: 'deepweald', node: 'v_honeyhallow', size: 1, pop: 16, services: ['inn', 'shrine', 'apothecary'],
    blurb: 'The honey hunters\' village in a hollow among giant trees, their ropes hanging from the crowns and their mead fermenting in hollowed logs.'}),
  NP({id: 'greyhedge', name: 'Greyhedge', kind: 'village', style: 'stockade', region: 'deepweald', node: 'v_greyhedge', size: 2, pop: 28, services: ['inn', 'smithy', 'shrine', 'barracks', 'board'],
    blurb: 'A stockaded village on the Ashblight\'s edge, its firebreak cut and burned every year to hold the grey rot back from the green.'}),
  NP({id: 'leafhame', name: 'Leafhame', kind: 'village', sub: 'canopy village', after: 'larkspire', style: 'weald', region: 'deepweald', node: 'v_leafhame', size: 1, pop: 18, services: ['inn', 'gardens', 'shrine'],
    blurb: 'A Wealdkin village in the crowns above Larkspire, its halls grown on the living boughs and joined by walkways, where the tree-singers grow bows from the branches.'}),
  NP({id: 'woodwards', name: 'Woodwards\' Lodge', kind: 'village', sub: 'waystation', style: 'lodge', region: 'deepweald', node: 'v_woodwards', size: 1, pop: 10, services: ['inn', 'stables'],
    blurb: 'The forest keepers\' lodge on the Weald Road, from which the woodwards ride out after every storm to clear the road and say which paths are open.'}),
  // the Shatter
  NP({id: 'starfall', name: 'Starfall', kind: 'town', sub: 'boomtown', style: 'boom', region: 'shatter', node: 'c_starfall', size: 3, pop: 96, districts: ['square', 'riverside', 'lanes'],
    services: ['inn', 'tavern', 'market', 'smithy', 'jeweller', 'bank', 'apothecary', 'stables', 'barracks', 'board'],
    blurb: 'A boomtown of raw plank and canvas on the glassed plain, its claim offices, assayers and saloons open all hours, and the whole town running for the crater whenever a star falls.'}),
  NP({id: 'glassmere', name: 'Glassmere', kind: 'village', style: 'glasswork', region: 'shatter', node: 'v_glassmere', size: 1, pop: 15, services: ['inn', 'jeweller', 'shrine'],
    blurb: 'The glass-blowers\' village on a crater lake whose shore is glass, their furnace cones smoking along the strand.'}),
  NP({id: 'starwatch', name: 'The Starwatch', kind: 'village', sub: 'cloister', style: 'redstone', region: 'shatter', node: 'v_starwatch', size: 1, pop: 11, services: ['library', 'shrine'],
    blurb: 'The star-readers\' cloister on a plate of red rock, its open dome turned to the sky and its walls painted with the falls of a thousand years.'}),
  NP({id: 'mattock', name: 'Mattock\'s Rest', kind: 'village', sub: 'hamlet', style: 'redstone', region: 'shatter', node: 'v_mattock', size: 1, pop: 10, services: ['inn', 'shrine'],
    blurb: 'A hamlet among the Mattock Kings\' surface graves, cairns of red stone with iron crowns rusting on them, where pilgrims carry lamps lit under the mountain.'}),
  // the Hoarfast
  NP({id: 'frostwold', name: 'Frostwold', kind: 'hold', style: 'whalebone', region: 'hoarfast', node: 'c_frostwold', size: 3, pop: 92, districts: ['gate', 'temple', 'market', 'longhouse'],      /* (no castle here: the hold's great fire is its longhouse; 'keep' had nowhere, iq-m5-343) */
    services: ['longhouse', 'market', 'smithy', 'temple', 'arms', 'stables', 'bathhouse', 'armoury', 'board'],
    blurb: 'The last hold of the north, its halls dug into the tundra under turf and ribbed with whalebone, its great fire never out through the Long Night.'}),
  NP({id: 'steinholt', name: 'Steinholt', kind: 'village', style: 'whalebone', region: 'hoarfast', node: 'v_steinholt', size: 1, pop: 13, services: ['inn', 'shrine'],
    blurb: 'The rune-carvers\' village among a field of standing stones, each cut for a deed the north will not forget.'}),
  NP({id: 'houndsgarth', name: 'Houndsgarth', kind: 'village', style: 'whalebone', region: 'hoarfast', node: 'v_houndsgarth', size: 1, pop: 16, services: ['inn', 'stables', 'tradepost'],
    blurb: 'A dog-breeders\' village of kennels and sled sheds on the tundra, loud day and night with the teams, where the sled trials are run on the ice.'}),
  // the Skerry Coast
  NP({id: 'whalesend', name: 'Whalesend', kind: 'port', style: 'stave', region: 'skerry', node: 'p_whalesend', size: 3, pop: 104, districts: ['gate', 'market', 'docks', 'temple'],
    services: ['inn', 'tavern', 'market', 'docks', 'smithy', 'temple', 'fishmarket', 'tradepost', 'board'],
    blurb: 'A fjord port of tarred timber under a whale headland, its stave church\'s dragon gables over the smokehouses and the boat sheds.'}),
  NP({id: 'skerryholm', name: 'Skerryholm', kind: 'village', sub: 'island village', style: 'stave', region: 'skerry', node: 'p_skerryholm', size: 1, pop: 15, services: ['inn', 'shrine', 'docks'],
    blurb: 'An island village on a skerry in the sound, boats drawn up under its turf boat sheds, cut off by the sea except when the sound freezes.'}),
  NP({id: 'selsound', name: 'Selsound', kind: 'village', style: 'stave', region: 'skerry', node: 'v_selsound', size: 1, pop: 13, services: ['inn', 'docks', 'tradepost'],
    blurb: 'A sealers\' village at the fjord\'s head, where once a year the islanders and the Finfolk meet at the truce stone to trade.'})];
HIDDEN_PLACES.push(...NORTH_PLACES);

/* ---------------------------------------------------------------- new places on today's map (Dec 2026)
   Alastair, 23 Dec: "more in each place and then new places simultaneously". The map as it is, lasting hamlets where
   it lay bare (sim/newplaces.js holds what each does; the plan lists one more):
   Sallowbar, on the Sallow below the Highmoor road, a hamlet either side of the king's lifting bridge, its river down
   through it as Cinderhold's is (view/citymap.js TOWN_RIVER); Hartsmend, in the woods between Coldwater and Thornby,
   where hurt wild beasts are mended and let go. Then two more ("Build both", 23 Dec): Breachwall, a march fort of the old
   wars east of Highmoor, its hamlet living along the broken wall it is slowly closing (view/citymap.js marchWall); The Halfspan,
   on the lower Sallow, a market on the half that still stands of the old kings' bridge. Then the next two ("town edges then
   villages next", 24 Dec): Turfstead, under the Frostspine, whose houses are dug into one long hill with its goats on their
   roofs (view/citymap.js turfHill); Merchants' Rise, east of Highmoor, where the rich have built their villas (villaRow). Then two more (the roadmap, 24 Dec):
   Orrinsrest, a walled cloister in the snows under the Frostspine (cloister); The Guildmoot, the field in the south of the
   Heartland where the realm's guilds pitch their tents in peace, drawn from the rivals as they stand (mootField). Then the last of the nine ("Build Barefold", 24 Dec):
   Barefold, north of Highmoor, an old camp of the Ashen Cult lived in by people who walked out of it (coldCamp). Each at the end of a lane of its own, its node and road after every older
   one and last in PLACES, so no older journey changes its hours (tools/northhours.mjs --against). late: the realm's
   older draws over its places leave these out (sim/changes.js nearLate, sim/squadquests.js, sim/life.js), so a new village never moves what
   opens where, nor the pace; what is done at one of them is its own. */
export const NEW_NODES = {v_sallowbar: [1638, 2624], v_hartsmend: [1010, 1880], v_breachwall: [2940, 2220], v_halfspan: [2330, 3159], v_turfstead: [1620, 700], v_merchantsrise: [3150, 1780],
  v_orrinsrest: [1560, 1100], v_guildmoot: [2900, 2520], v_barefold: [3300, 1360]};
Object.assign(WORLD_NODES, NEW_NODES);
/* the new lands' waypoints, after every older one; their roads are laid only for a journey that ends there (sim/newlands.js, sim/travel.js) */
Object.assign(WORLD_NODES, LAND_NODES);
NORTH_ROADS.push(['w2', 'v_sallowbar'], ['v_thornby', 'v_hartsmend'], ['w4', 'v_breachwall'], ['v_withy', 'v_halfspan'], ['w6', 'v_turfstead'], ['w7', 'v_merchantsrise'], ['w6', 'v_orrinsrest'], ['w8', 'v_guildmoot'], ['w7', 'v_barefold']);      // (with the later spurs, never in sim/realm.js ROADS: the draws that open short-lived dungeons by the roads stay as they were, else two lanes near the hall quicken the pace)
/* the new lands' places: listed only for a guild whose rank has opened their land (sim/changes.js syncDyn) */
export const LAND_PLACES = [...DOWNS_PLACES, ...SOUND_PLACES, ...MERES_PLACES];
HIDDEN_PLACES.push(...LAND_PLACES);
PLACES.push(
  {id: 'sallowbar', late: true, name: 'Sallowbar', kind: 'village', hamlet: true, region: 'heartland', node: 'v_sallowbar', size: 1, pop: 15, districts: ['green'], services: ['inn', 'stables', 'board'],
    blurb: 'A hamlet either side of the Sallow, joined by the king\'s bar: a bridge that is wound up on its chains to let the ore barges by.'},
  {id: 'hartsmend', late: true, name: 'Hartsmend', kind: 'village', hamlet: true, region: 'vellmarch', node: 'v_hartsmend', size: 1, pop: 13, districts: ['green'], services: ['inn', 'shrine', 'board'],
    blurb: 'A hamlet in the woods between Coldwater and Thornby, where hurt wild beasts are carried in from the snares, mended in pens on the green and let go again.'},
  {id: 'breachwall', late: true, name: 'Breachwall', kind: 'village', hamlet: true, region: 'heartland', node: 'v_breachwall', size: 1, pop: 15, districts: ['green'], services: ['inn', 'stables', 'board'],
    blurb: 'A hamlet inside an old march fort whose wall was broken open in the wars. Its masons have been closing the breach ever since, a course at a time.'},
  {id: 'halfspan', late: true, name: 'The Halfspan', kind: 'village', hamlet: true, region: 'gloamfen', node: 'v_halfspan', size: 1, pop: 15, districts: ['green'], services: ['inn', 'shrine', 'board'],
    blurb: 'A market on half a bridge: the old kings\' great span over the Sallow fell long ago, and the stallholders keep the half that stands, right out to its broken end.'},
  {id: 'turfstead', late: true, name: 'Turfstead', kind: 'village', hamlet: true, style: 'fells', region: 'frostspine', node: 'v_turfstead', size: 1, pop: 15, districts: ['green'], services: ['inn', 'stables', 'board'],
    blurb: 'A hamlet dug into the side of one long hill, its doors in a row under the grass and its goats on the roofs. One house was lost when the hill slipped, and they mean to have it back.'},
  {id: 'merchantsrise', late: true, name: 'Merchants\' Rise', kind: 'village', hamlet: true, style: 'rise', region: 'heartland', node: 'v_merchantsrise', size: 1, pop: 15, districts: ['green'], services: ['inn', 'stables', 'board'],
    blurb: 'Where Highmoor\'s merchants go when they have done well: villas round their courts, a garden with a pool, and a feast most nights that somebody has to guard.'},
  {id: 'orrinsrest', late: true, name: 'Orrinsrest', kind: 'village', hamlet: true, style: 'fells', region: 'frostspine', node: 'v_orrinsrest', size: 1, pop: 13, districts: ['green'], services: ['inn', 'shrine', 'board'],
    blurb: 'A cloister under the Frostspine, built round the grave of a pilgrim who sat down there to rest. Its keepers look after small things that were loved, and somebody always sits up with them.'},
  {id: 'guildmoot', late: true, name: 'The Guildmoot', kind: 'village', hamlet: true, region: 'heartland', node: 'v_guildmoot', size: 1, pop: 15, districts: ['green'], services: ['inn', 'stables', 'board'],
    blurb: 'The one field in the realm where every guild may pitch its tents and none may draw on another. They settle things in the ring instead, with blunt swords, and eat round the same fire after.'},
  {id: 'barefold', late: true, name: 'Barefold', kind: 'village', hamlet: true, region: 'heartland', node: 'v_barefold', size: 1, pop: 14, districts: ['green'], services: ['inn', 'stables', 'board'],
    blurb: 'An old camp of the Ashen Cult with its fence half pulled down, lived in by people who walked out of the Cult with nothing on their feet. They bake at the altar now, and every newcomer is given shoes.'});
