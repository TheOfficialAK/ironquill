/* The World Builder engine's rules (iq-m5-034): the realism every view shares. Where things go and what they may not
   do: trees never on roads and with room for their crowns, wells and fountains in squares and greens, hitching rails
   by inns and stables, graves in churchyards, lights spaced and lit on a schedule, a raided town's stalls and roofs
   burned until rebuilt, one nature table by country for every view (each view picks its own renderer), the districts
   the world names given a place in the city. No DOM: the sim reads them too. */

/* ------------------------------------------------------------------ reasons: the only way past a check */
/* A thing that must stand where the placer would refuse it names one of these; each lifts only the checks it lists
   (ground, taken, kept, road, reserved), never the bounds. An unknown reason is an error (src/world/place.js). */
export const REASONS = {
  gate: {lifts: ['taken'], text: 'a gate is walked through: a lychgate stands over the churchyard path it opens on'},
  structure: {lifts: ['kept', 'rules'], text: 'part of the building itself (the hall\'s pillars, the high seat, the gate\'s braziers, the vault level\'s fittings), laid before the ways through it are kept'},
  centrepiece: {lifts: ['kept'], text: 'the heart of a room (the key\'s pedestal, the vault\'s chest) stands in its middle, even when the room is so small that its middle is also the way in'},
  over: {lifts: ['taken'], text: 'set over another thing it works with: a spit on its forked posts straddles the fire it turns over (iq-m5-323)'},
  hung: {lifts: ['taken', 'kept'], text: 'hung overhead (a chandelier on its chains): over the walk, never in anyone\'s way'},
  loose: {lifts: ['taken', 'kept'], text: 'a small loose thing (a cluster of candles on the floor) set between the cells, on whatever floor is there'},
  composed: {lifts: ['rules'], text: 'a composition laid out piece by piece to the user\'s own word (the great hall\'s fireside, 413: the hearth, its rug, settles, chairs, basket and irons, each where he asked): the atlas\'s rules neither move nor turn it (place3)'},
  rules: {lifts: ['rules'], text: 'stands by a rule of its own the atlas does not know (a puzzle\'s device where its puzzle needs it, a key on its pedestal): the atlas\'s placement rules are not asked (place2)'},
  dressing: {lifts: [], text: 'a dungeon\'s dressing, placed by its own corner rule'},
  setpiece: {lifts: ['reserved'], text: 'the set piece the clearing was kept for'},
  works: {lifts: ['reserved'], text: 'a work site on the ground kept for it'},
  crossing: {lifts: ['ground', 'road', 'taken'], text: 'a crossing\'s landing stage or a bridge\'s abutment stands half on the bank and half out over the water, at the road\'s end (iq-m5-146)'},
  // places grow (src/world/grow.js, 30 Oct): the two ways out of the rule that what heroes use stands in the core and
  // every household moved for it is rehoused (they lift no placing check: they explain a layout the policing reads)
  outskirts: {lifts: [], text: 'a building heroes use stands in the grown quarter because the core had no plot for it at all, free or bought'},
  // round 8 (r8_yard): a neighbour's yard beside a new building heroes use is moved back behind its house, or cleared
  eatroom: {lifts: ['rules'], text: 'the tavern\'s and the mess hall\'s scattered boards taken up so each room is laid out as what it is: a bar, booths and round tables; a serving counter and one long board'},
  drillground: {lifts: ['rules'], text: 'the training yard\'s scattered pieces taken up so it is laid again as a drill ground: fenced, dummies in rows, butts in a line, racks along a side'},
  trade: {lifts: [], text: 'a common rack or beam taken out of a workshop so what that workshop makes stands there instead'},
  deskturn: {lifts: [], text: 'a desk\'s chair set again on the side away from its room\'s door, turned to the desk, so whoever sits there faces the door'},
  yardback: {lifts: [], text: 'a neighbour\'s yard thing (a shed, a privy, washing, a fence) right beside a new building heroes use: moved back to the far side of its own yard, or cleared where the yard had no room, so nothing of a household abuts the new hall\'s wall'},
  nogrow: {lifts: [], text: 'old houses in the core were bought for a building heroes use and no edge of the place could grow a quarter to rehouse them (water, a wall with no gate, or another place on the realm map)'},
  // no flat sprite on any surface (iq-m5-216, the user's sign-off of the history audit, 11 Nov): the only ways a sprite
  // whose 3D model exists is still drawn as its lit sprite (with its light, shade and contact shadow, src/gfx/depth.js);
  // they lift the one check that asks for the model (tools/police/flat216.mjs), named by the catalogue entry's flat list
  indoors: {lifts: ['3d'], text: 'indoors a room\'s furniture is drawn as the room\'s own lit sprites, its back to the wall the eye sees (mirrored), lit by the room\'s lights with its contact shadow; outdoors the same thing stands as its 3D model (src/world/catalogue.js as3d)'},
  woods: {lifts: ['3d'], text: 'a road scene\'s and a camp\'s woods stay sprites, their dense forest reading as one, each tree with its own soft shadow and contact shadow (src/gfx/depth.js); a town\'s and the hall\'s trees stand in 3D'},
  searched: {lifts: ['3d'], text: 'searched in a dungeon, it is opened, broken or emptied where it stands, so it keeps the sprite that has its look after (src/world/catalogue.js search, after)'},
  cramped: {lifts: ['3d'], text: 'a bed, a cot, a bedroll or a couch is two cells long along its wall in 3D; where the room has no free second cell for it, it stays its one-cell lit sprite (src/world/catalogue.js inside3d)'},
  scale: {lifts: ['3d'], text: 'its 3D namesake is another size of thing (a square\'s great fountain of 2 by 2 or 5 by 5 cells, a rowing boat of two cells): this one-cell piece has no 3D form of its own size, so it stays its lit sprite'}
};

/* ------------------------------------------------------------------ countries */
/* the kind of country a place or a piece of road lies in (the scenes' word for it): snow, ash, fen, hills, field, wood */
export function countryOf(region, terrain, map){
  const nc = NORTH_COUNTRY[terrain] || NORTH_COUNTRY[region]; if (nc) return nc;      // (the new country's own, iq-m5-187)
  const snowy = region === 'frostspine' || terrain === 'peaks', ashy = region === 'cinder' || terrain === 'ash', fen = region === 'gloamfen' || terrain === 'marsh' || map === 'fen' || terrain === 'stilt';
  return snowy ? 'snow' : ashy ? 'ash' : fen ? 'fen' : terrain === 'hills' ? 'hills' : region === 'heartland' ? 'field' : 'wood';
}

/* ------------------------------------------------------------------ one nature (phase 2) */
/* The trees and the undergrowth of each country, one table for every view: a road scene draws them as sprites, a town
   and the hall as 3D models, the realm map as its own painted trees. Each species has a renderer per view; each country
   lists its species for each setting: by the road (trees, under), in its forests and along its water (forest, wet:
   the realm map), and in its towns (wild ground, greens, gardens, yards, avenues: [species, variant], a few kinds per
   place so it reads as one place). The road scenes' lists are exactly what they always were, so their layouts replay. */
export const SPECIES = {
  oak: {sprite: 'f_oak', model: 'oak', realm: 'oak'}, tree: {sprite: 'f_tree', model: 'oak', realm: 'broad'}, tree2: {sprite: 'f_tree2', model: 'birch', realm: 'broad'},
  birch: {sprite: 'f_birch', model: 'birch', realm: 'birch'}, birch_snow: {sprite: 'f_birch_snow', model: 'birch', realm: 'birch'}, autumn: {sprite: 'f_autumn', model: 'autumntree', realm: 'broad'},
  autumn2: {sprite: 'f_autumn2', model: 'autumntree', realm: 'broad'}, poplar: {sprite: 'f_poplar', model: 'poplar', realm: 'poplar'}, pine: {sprite: 'f_pine', model: 'fir', realm: 'pine'},
  pine_snow: {sprite: 'f_pine_snow', model: 'fir', realm: 'pine'}, spruce: {sprite: 'f_spruce', model: 'fir', realm: 'pine'}, sapling: {sprite: 'f_sapling', model: 'birch', realm: 'broad'},
  willow: {sprite: 'f_willow', model: 'willow', realm: 'willow'}, alder: {sprite: 'f_tree2', model: 'birch', realm: 'alder'}, deadtree: {sprite: 'f_deadtree', model: null, realm: 'dead'},
  charred: {sprite: 'f_charred', model: null, realm: 'dead'}, blossom: {sprite: 'f_tree', model: 'blossomtree', realm: 'broad'}, fruit: {sprite: 'f_tree', model: 'fruittree', realm: 'broad'},
  yew: {sprite: 'f_pine', model: 'yew', realm: 'pine'},
  // the new country's (iq-m5-187): larch and the wind-bent dwarf pine of the High Fells, juniper on the scree, and the
  // Deepweald's giant trees (thirty people tall) with their younger kin; drawn in 3D everywhere (no flat sprite of them)
  larch: {sprite: 'larch', model: 'larch', realm: 'pine'}, krummholz: {sprite: 'krummholz', model: 'krummholz', realm: 'pine'}, juniper: {sprite: 'juniper', model: 'juniper', realm: 'pine'},
  giant: {sprite: 'gianttree', model: 'gianttree', realm: 'giant'}, wealdoak: {sprite: 'oak', model: 'oak', realm: 'oak'}, wealdyew: {sprite: 'yew', model: 'yew', realm: 'pine'}};
const spOf = (list, k) => list.map(([s, w]) => [SPECIES[s] ? SPECIES[s][k] : s, w]);
const TOWN = {wild: [['oak', 0], ['oak', 1], ['birch', 0], ['poplar', 0], ['oak', 0]], green: [['oak', 0], ['oak', 1], ['birch', 1], ['blossom', 0]], garden: [['blossom', 0], ['blossom', 1], ['autumn', 1], ['oak', 1], ['poplar', 1]],
  yard: [['birch', 0], ['blossom', 0], ['poplar', 0]]};
export const NATURE = {
  snow: {trees: [['pine_snow', 4], ['birch_snow', 2], ['spruce', 1], ['pine', 1]], under: [['f_rock_snow', 3], ['f_rocks', 1], ['f_log', 1], ['f_deadbush', 1]],
    forest: [['pine', 5], ['birch', 2]], open: ['pine_snow', 'pine'],
    town: {wild: [['pine', 1], ['pine', 3], ['birch', 0], ['pine', 1]], green: [['pine', 1], ['birch', 0]], garden: [['pine', 3], ['birch', 0]], yard: [['pine', 1], ['birch', 0]], avenue: [['pine', 3]]}},
  ash: {trees: [['charred', 4], ['deadtree', 3]], under: [['f_deadbush', 3], ['f_rocks', 2], ['f_rubble', 1], ['boulder', 1]],
    forest: [['pine', 5], ['deadtree', 1]], open: ['charred', 'deadtree'],
    town: {wild: [['autumn', 1], ['pine', 0], ['autumn', 2]], green: [['autumn', 1], ['pine', 0]], garden: [['autumn', 2], ['poplar', 1]], yard: [['autumn', 1]], avenue: [['poplar', 1]]}},
  fen: {trees: [['willow', 4], ['deadtree', 2], ['birch', 1], ['tree2', 1]], under: [['f_reeds', 3], ['f_tallgrass', 2], ['f_shrooms', 1], ['f_rock_moss', 1], ['f_log', 1]],
    forest: [['willow', 4], ['alder', 3], ['birch', 1], ['deadtree', 1]], open: ['tree2', 'willow'],
    town: {wild: [['willow', 0], ['birch', 0], ['birch', 1], ['willow', 1]], green: [['willow', 1], ['birch', 1]], garden: [['willow', 0], ['blossom', 1]], yard: [['birch', 0], ['birch', 1]], avenue: [['birch', 0]]}},
  hills: {trees: [['spruce', 2], ['pine', 2], ['birch', 2], ['oak', 1], ['tree2', 1], ['sapling', 1]], under: [['f_rocks', 2], ['f_rock_moss', 2], ['f_bracken', 2], ['f_bush', 1], ['f_tallgrass', 1], ['boulder', 1]],
    forest: [['oak', 4], ['tree', 3], ['birch', 1.5], ['pine', 1]], open: ['tree2', 'tree'], town: Object.assign({avenue: [['birch', 0]]}, TOWN)},
  // the Hundred Meres (sim/meres.js): pine and birch down to the water, bilberry and bracken under them
  mere: {trees: [['pine', 4], ['spruce', 3], ['birch', 3], ['sapling', 1]], under: [['f_bracken', 3], ['f_tallgrass', 2], ['f_rock_moss', 2], ['f_rocks', 1], ['f_bush', 1]],
    forest: [['pine', 4], ['birch', 2.5], ['spruce', 2]], open: ['birch', 'pine'],
    town: {wild: [['pine', 0], ['spruce', 0], ['birch', 0], ['pine', 2]], green: [['birch', 0], ['birch', 1]], garden: [['birch', 1], ['blossom', 1]], yard: [['pine', 0], ['birch', 1]], avenue: [['birch', 0]]}},
  field: {trees: [['poplar', 3], ['oak', 2], ['tree', 1], ['autumn', 1], ['autumn2', 1], ['sapling', 1]], under: [['f_tallgrass', 3], ['f_bush_flower', 2], ['f_bush', 1], ['f_weeds2', 1], ['f_rocks', 1]],
    forest: [['oak', 4], ['tree', 3], ['birch', 1.5], ['pine', 1]], open: ['tree2', 'tree'], town: Object.assign({avenue: [['poplar', 0]]}, TOWN)},
  wood: {trees: [['oak', 3], ['tree', 2], ['tree2', 2], ['birch', 2], ['autumn', 1], ['autumn2', 1], ['poplar', 1], ['pine', 1], ['spruce', 1], ['sapling', 1]],
    under: [['f_bracken', 3], ['f_bush', 3], ['f_bush_berry', 1], ['f_bush_flower', 1], ['f_tallgrass', 1], ['f_rock_moss', 2], ['f_log', 1], ['f_shrooms', 1], ['f_stump', 1], ['f_weeds2', 1]],
    forest: [['oak', 3], ['tree', 3], ['birch', 1.5], ['pine', 1]], open: ['tree2', 'tree'], town: Object.assign({avenue: [['birch', 0]]}, TOWN)}};
/* the new country (iq-m5-187, the epic quests' E3): three more countries in the one table, so the realm map, the treks'
   maps and the camps agree. Their trees and undergrowth are 3D models (src/view/propart.js), placed by the same placer.
     alpine  the High Fells: meadow flowers, juniper, krummholz pine and larch, scree fans, cairns with weathered ribbons
     glacier the snow above them and the Rimefields: drifts, cornices, crevasses, seracs, ice falls, wind crust
     weald   the Deepweald: giant boles with buttress roots, nurse logs with bracket fungus, ferns, foxgloves, moss,
             deer paths and fog pockets (fog: the share of the ground the view lays its low mist on)
     under   underground (Karrowdeep): nothing grows */
const NORTH_NATURE = {
  alpine: {trees: [['larch', 3], ['krummholz', 3], ['juniper', 2], ['pine', 1]], under: [['meadow', 3], ['juniper', 1], ['scree', 2], ['cairn', .4], ['f_rocks', 2], ['boulder', 1], ['f_tallgrass', 1]],
    forest: [['larch', 4], ['krummholz', 2], ['pine', 2]], open: ['larch', 'krummholz'],
    town: {wild: [['larch', 0], ['larch', 1], ['krummholz', 0]], green: [['larch', 1], ['juniper', 0]], garden: [['juniper', 1], ['larch', 0]], yard: [['krummholz', 1], ['juniper', 0]], avenue: [['larch', 0]]},
    decals: ['d_dirt', 'd_weeds'], fog: .03},
  glacier: {trees: [['krummholz', 1], ['pine_snow', 1]], under: [['drift', 4], ['windcrust', 3], ['serac', 1], ['crevasse', 1.2], ['cornice', .8], ['icefall', .4], ['f_rock_snow', 2]],
    forest: [['pine', 3], ['krummholz', 2]], open: ['krummholz', 'pine_snow'],
    town: {wild: [['krummholz', 0], ['pine', 1]], green: [['pine', 1]], garden: [['krummholz', 1]], yard: [['krummholz', 0]], avenue: [['pine', 3]]},
    decals: ['d_snow0', 'd_snow1', 'd_snow2'], fog: .05},
  weald: {trees: [['giant', 1.2], ['wealdoak', 3], ['wealdyew', 2], ['birch', 1], ['pine', 1]], under: [['fern', 4], ['buttress', 1.5], ['nurselog', 1.2], ['foxglove', 1.5], ['f_rock_moss', 2], ['f_shrooms', 1], ['f_bracken', 1]],
    forest: [['giant', 3], ['wealdoak', 3], ['wealdyew', 1]], open: ['wealdoak', 'wealdyew'],
    town: {wild: [['oak', 0], ['oak', 2], ['yew', 0]], green: [['oak', 1], ['yew', 0]], garden: [['blossom', 0], ['oak', 1]], yard: [['yew', 0], ['oak', 1]], avenue: [['oak', 2]]},
    decals: ['d_moss', 'd_leaves', 'd_dirt'], fog: .12},
  under: {trees: [], under: [], forest: [], open: [], town: {wild: [], green: [], garden: [], yard: [], avenue: []}, decals: [], fog: 0}};
/* the north's other countries for its towns (M6.7, iq-m5-352): the Skerry Coast's wind-bent birch, rowan and juniper
   on its headlands (no oak, no blossom); the Hoarfast's tundra, where nothing taller than a dwarf willow grows; the
   Shatter's red grit, a dead larch or two and the star-glass breaking through. Read by the towns (view/citymap.js) */
Object.assign(NORTH_NATURE, {
  coast: {trees: [['birch', 3], ['juniper', 2], ['krummholz', 1]], under: [['f_tallgrass', 3], ['f_rocks', 2], ['juniper', 1], ['f_rock_moss', 1]],
    forest: [['birch', 3], ['pine', 2]], open: ['birch', 'krummholz'],
    town: {wild: [['birch', 0], ['krummholz', 0], ['juniper', 0]], green: [['birch', 1], ['juniper', 1]], garden: [['juniper', 0], ['birch', 0]], yard: [['juniper', 1]], avenue: [['birch', 0]]},
    decals: ['d_dirt', 'd_weeds'], fog: .04},
  tundra: {trees: [['krummholz', 1]], under: [['drift', 3], ['windcrust', 3], ['f_rock_snow', 2], ['f_rocks', 1]],
    forest: [['krummholz', 1]], open: ['krummholz'],
    town: {wild: [['krummholz', 0]], green: [['krummholz', 1]], garden: [['krummholz', 0]], yard: [['krummholz', 1]], avenue: [['krummholz', 0]]},
    decals: ['d_snow0', 'd_snow1'], fog: .04},
  shatter: {trees: [['deadtree', 1]], under: [['f_rocks', 3], ['boulder', 1], ['f_deadbush', 1]],
    forest: [['deadtree', 1]], open: ['deadtree'],
    town: {wild: [['juniper', 0], ['krummholz', 1]], green: [['juniper', 1]], garden: [['juniper', 0]], yard: [['juniper', 1]], avenue: [['juniper', 0]]},
    decals: ['d_dirt'], fog: 0}});
NORTH_NATURE.weald.town = {wild: [['oak', 0], ['oak', 2], ['yew', 0], ['birch', 0]], green: [['oak', 1], ['yew', 0]], garden: [['yew', 1], ['oak', 1]], yard: [['yew', 0], ['birch', 1]], avenue: [['oak', 2]]};      /* (no blossom in the Weald's towns) */
Object.assign(NATURE, NORTH_NATURE);
/* the land words a trek's map asks with (iq-m5-187) and the regions of the band, by their country */
export const NORTH_COUNTRY = {fells: 'alpine', alpine: 'alpine', snow: null, glacier: 'glacier', rimefields: 'glacier', weald: 'weald', deepweald: 'weald', under: 'under',
  shatter: 'ash', hoarfast: 'glacier', skerry: 'snow'};      // (the north's new countries, M6.7: the Shatter's dry plain, the Hoarfast's ice, the Skerry Coast's firs and birch)
const LAND = {fells: 'alpine', alpine: 'alpine', snow: 'glacier', glacier: 'glacier', weald: 'weald', under: 'under'};
/* the trees along water, any country but the frozen and the burnt (the realm map) */
export const WET = [['willow', 4], ['alder', 2], ['birch', 1]];
/* the region's country, for the realm map's woods (the Vellmarch is wooded, the heartland open farmland) */
export const REGION_COUNTRY = {vellmarch: 'wood', heartland: 'field', gloamfen: 'fen', frostspine: 'snow', cinder: 'ash', fells: 'alpine', rimefields: 'glacier', deepweald: 'weald', shatter: 'ash', hoarfast: 'glacier', skerry: 'snow', downs: 'field', sound: 'fen', meres: 'mere'};
/* a road scene's trees and undergrowth (sprites, or for the new country its 3D models).
   sceneFlora(c, o): c a country (snow, ash, fen, hills, field, wood, alpine, glacier, weald, under), or with o.land a trek
   map's land word (fells, snow, weald, under: iq-m5-187), so 'snow' asked as a land is the high snow (glacier) and a
   country's 'snow' stays the Frostspine's as the road scenes always had it. Also {decals, fog} for the new country */
export const sceneFlora = (c, o) => { const k = o && o.land ? LAND[c] || c : c, N = NATURE[k] || NATURE.wood;
  return Object.assign({trees: spOf(N.trees, 'sprite'), under: N.under.slice()}, N.decals ? {decals: N.decals.slice(), fog: N.fog || 0} : {}); };
/* the Company's camp's country by the month (iq-m5-100): the scene's trees as the realm map draws them that month
   (REALM_SEASON's leaf): broadleaf trees turning gold and red in autumn and bare in winter; conifers keep their needles */
const BROAD = new Set(['f_oak', 'f_tree', 'f_tree2', 'f_birch', 'f_poplar', 'f_sapling']);
export function campFlora(c, month){ const F = sceneFlora(c), S = REALM_SEASON[((month | 0) % 12 + 12) % 12] || {}, leaf = S.leaf || 'summer';
  const turn = leaf === 'autumn' ? .85 : leaf === 'turn' ? .4 : leaf === 'fall' ? .5 : 0, bare = leaf === 'bare' ? 1 : leaf === 'fall' ? .45 : leaf === 'bud' ? .4 : 0;
  const native = leaf === 'turn' || leaf === 'autumn' || leaf === 'fall';      // (a field's own autumn trees only in autumn)
  if (!turn && !bare && native) return F; const out = [];
  for (const [t0, w] of F.trees){ const t = !native && (t0 === 'f_autumn' || t0 === 'f_autumn2') ? 'f_oak' : t0; if (!BROAD.has(t)){ out.push([t, w]); continue; } const b = w*bare, a = (w - b)*turn, k = w - b - a; if (k > 0) out.push([t, k]); if (a > 0) out.push([w > 1 ? 'f_autumn' : 'f_autumn2', a]); if (b > 0) out.push(['f_deadtree', b]); }
  return {trees: out, under: F.under}; }
/* one sprite tree as the month has it (iq-m5-116; the audit: autumn golds in Thawmoot on the road scenes): the same
   shares as campFlora, drawn at the view (the scene's layout, its solids and the sim are untouched); h is the tree's own
   hash, 0 to 1. A camp's trees were chosen by the month already (campFlora), so it is never passed through this */
export function seasonTree(id, month, h){ const S = REALM_SEASON[((month | 0) % 12 + 12) % 12] || {}, leaf = S.leaf || 'summer';
  const turn = leaf === 'autumn' ? .85 : leaf === 'turn' ? .4 : leaf === 'fall' ? .5 : 0, bare = leaf === 'bare' ? 1 : leaf === 'fall' ? .45 : leaf === 'bud' ? .4 : 0, native = turn > 0;
  let t = id; if (!native && (t === 'f_autumn' || t === 'f_autumn2')) t = h < .5 ? 'f_oak' : 'f_tree';      // (a field's own autumn trees only in autumn)
  if (!BROAD.has(t) && !(native && (t === 'f_autumn' || t === 'f_autumn2'))) return t;
  if (h < bare) return 'f_deadtree'; if (BROAD.has(t) && h < bare + (1 - bare)*turn) return h < bare + (1 - bare)*turn*.5 ? 'f_autumn' : 'f_autumn2'; return t; }
/* the season a town, the hall or a scene is drawn in by the calendar's month and its country (iq-m5-116; the user, 3 Nov:
   "seasons follow the calendar's month from now on"; SEASON.now was only ever set by hand): spring's blossom from
   Thawmoot, the green summer, autumn's reds and golds from Leaffall to Frostmoot, winter's snow on the roofs and boughs
   only where snow lies that month (the lowland from Deepwinter, the Frostspine from Frostmoot), never on the Cinder
   Reach's warm ground */
export function viewSeason(month, region){ const m = ((month | 0) % 12 + 12) % 12, S = REALM_SEASON[m] || {};
  if (region === 'cinder') return m >= 6 && m <= 9 ? 'autumn' : null;
  if (region === 'rimefields' || region === 'hoarfast') return m >= 3 && m <= 6 ? null : 'winter';      // (the north's snow countries, M6.7: snow all but the short summer)
  if ((region === 'fells' || region === 'skerry') && (m >= 9 || m <= 1)) return 'winter';
  if (m <= 2) return 'spring'; if (m <= 5) return null;
  if (region === 'frostspine' ? m >= 9 : !!S.lowSnow) return 'winter';
  return 'autumn'; }
/* a town's trees by where they stand ([model, variant]); its sprite trees where a 3D one will not fit; its undergrowth */
export function townFlora(c){ const N = NATURE[c], out = {}; for (const [k, L] of Object.entries(N.town)) out[k] = L.map(([s, v]) => [SPECIES[s].model, v]);
  out.sprites = N.open.map(s => SPECIES[s].sprite); out.under = N.under.filter(([id]) => id !== 'f_rubble' && id !== 'boulder'); return out; }
/* the realm map's woods by region and the trees along its water */
export function realmWoods(){ const out = {}; for (const [reg, c] of Object.entries(REGION_COUNTRY)) out[reg] = spOf(NATURE[c].forest, 'realm'); out.wet = spOf(WET, 'realm'); return out; }
/* a place's country: by its kind, else its region */
export const placeCountry = P => P.style === 'weald' || P.region === 'deepweald' ? 'weald' : P.region === 'fells' ? 'alpine' : P.kind === 'hold' ? 'snow' : P.kind === 'mining' ? 'ash' : P.kind === 'stilt' ? 'fen' : REGION_COUNTRY[P.region] || 'wood';

/* ------------------------------------------------------------------ condition (phase 2) */
/* What state a building or a stall is in: new (just built), worn (the usual), ruined (fallen in) or burned (fire). A
   town the Ashen Cult raided burns about its square: most of its stalls and carts, and the roofs nearest the square, by
   a hash of the place and the building so the same ones burn every time you look; they stay burned while the town is
   scorched (sim/changes.js marks the raid; the Treasury's rebuilding puts it right: repairPlace, phase 4). */
export const CONDITIONS = ['new', 'worn', 'ruined', 'burned'];
const h01 = (...a) => { let h = 2166136261; for (const ch of a.join('|')){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0)/4294967296; };
/* does a building (or a stall) at (x, y, w, h) burn when its place is scorched? Nearer the square, more likely */
export function scorchedAt(placeId, x, y, w, h, square, reach){
  const d = Math.hypot(x + w/2 - square[0], y + h/2 - square[1]); if (d > reach) return false;
  return h01('burn', placeId, x, y) < .9 - .6*d/reach; }

/* ------------------------------------------------------------------ the look of a place (phase 3) */
/* each kind of place's walls and roofs (the buildings in view/buildart.js), and the same on the realm map, so the
   town you walk into is the town you saw on the map */
export const PLACE_STYLE = {
  town: {wall: 'plaster', base: 'stone', timber: true, roofs: ['tilebrown', 'tilebrown', 'tile', 'thatch'], imp: {wall: 'stone', roof: 'slate'}, poor: {wall: 'wattle', roof: 'thatch'}},
  capital: {wall: 'plaster', base: 'stone', timber: true, roofs: ['tile', 'slate', 'tile', 'tilebrown'], imp: {wall: 'stone', roof: 'slate'}, poor: {wall: 'wattle', roof: 'thatch'}, tall: 1},
  port: {wall: 'whitewash', base: 'whitewash', roofs: ['blue', 'blue', 'tile', 'blue'], imp: {wall: 'whitewash', roof: 'blue'}, poor: {wall: 'whitewash', roof: 'tilebrown'}},
  mining: {wall: 'darkstone', base: 'darkstone', roofs: ['darkslate', 'darkslate', 'slate'], imp: {wall: 'darkstone', roof: 'darkslate'}, poor: {wall: 'planks', roof: 'darkslate'}, soot: true},
  hold: {wall: 'logs', base: 'stone', roofs: ['snow'], imp: {wall: 'logs', roof: 'snow'}, poor: {wall: 'logs', roof: 'snow'}, steep: 1.25},
  stilt: {wall: 'planks', base: 'planks', roofs: ['thatch'], imp: {wall: 'planks', roof: 'thatch'}, poor: {wall: 'planks', roof: 'thatch'}},
  village: {wall: 'wattle', base: 'stone', timber: true, roofs: ['thatch', 'thatch', 'tilebrown'], imp: {wall: 'stone', roof: 'thatch'}, poor: {wall: 'wattle', roof: 'thatch'}},
  camp: {tent: true}, fair: {tent: true, stripes: true},
  // the guild's own estate, the Guild Quarter (iq-m5-036): grey dressed stone and slate, no timber framing
  guild: {wall: 'greystone', base: 'greystone', roofs: ['guildslate'], imp: {wall: 'greystone', roof: 'guildslate'}, poor: {wall: 'greystone', roof: 'guildslate'}},
  // other guilds' halls in a raid, whole when zoomed out (BC7, iq-m5-306): the guild's own shapes in their country's walls
  // and roofs (sim/rivalhall.js COUNTRY; view/hallmap.js rivalWhole), never our grey stone and slate
  rival_heart: {wall: 'stone', base: 'stone', roofs: ['tile'], imp: {wall: 'stone', roof: 'tile'}, poor: {wall: 'stone', roof: 'tile'}},
  rival_weald: {wall: 'stone', base: 'stone', roofs: ['tilebrown'], imp: {wall: 'stone', roof: 'tilebrown'}, poor: {wall: 'stone', roof: 'tilebrown'}},
  rival_fen: {wall: 'brick', base: 'stone', roofs: ['tilebrown'], imp: {wall: 'brick', roof: 'tilebrown'}, poor: {wall: 'brick', roof: 'tilebrown'}},
  rival_downs: {wall: 'plaster', base: 'stone', roofs: ['slate'], imp: {wall: 'plaster', roof: 'slate'}, poor: {wall: 'plaster', roof: 'slate'}},
  rival_cinder: {wall: 'darkstone', base: 'darkstone', roofs: ['darkslate'], imp: {wall: 'darkstone', roof: 'darkslate'}, poor: {wall: 'darkstone', roof: 'darkslate'}, soot: true},
  rival_fells: {wall: 'stone', base: 'stone', roofs: ['slate'], imp: {wall: 'stone', roof: 'slate'}, poor: {wall: 'stone', roof: 'slate'}, steep: 1.15},
  // the north's two guilds (R8 N-RIV): the Rime Oath's longhalls of turf on fell-stone footings, steep turf roofs under
  // snow; the Starfall Claim Company's raw plank and red stone under tar paper
  rival_hoarfast: {hold: 1, wall: 'logs', base: 'fellstone', roofs: ['turf'], imp: {wall: 'logs', roof: 'turf'}, poor: {wall: 'sod', roof: 'turf'}, steep: 1.35},
  rival_shatter: {frontier: 1, wall: 'rawplank', base: 'redstone', roofs: ['tarpaper'], imp: {wall: 'redstone', roof: 'tarpaper'}, poor: {wall: 'rawplank', roof: 'tarpaper'}},
  // the Wealdkin's (iq-m5-187, Larkspire): living timber over carved pale stone, leaf-shingle roofs, lanterns of coloured
  // glass at the doors and eaves (view/buildart.js livewood, leafshingle, glasslamp)
  weald: {wall: 'livewood', base: 'carved', roofs: ['leafshingle', 'leafshingle', 'leafshingle'], imp: {wall: 'carved', roof: 'leafshingle'}, poor: {wall: 'livewood', roof: 'leafshingle'}, lamps: 'glass', tall: 1},
  // the High Fells' hamlets (Cragfoot): rubble stone and turf, low against the wind
  fells: {wall: 'stone', base: 'stone', roofs: ['turf', 'turf', 'slate'], imp: {wall: 'stone', roof: 'slate'}, poor: {wall: 'stone', roof: 'turf'}, steep: 1.1},
  // Merchants' Rise: limewash and warm tile over pale stone, the houses tall and well kept
  rise: {wall: 'whitewash', base: 'stone', roofs: ['tile', 'tile', 'slate'], imp: {wall: 'stone', roof: 'slate'}, poor: {wall: 'plaster', roof: 'tile'}, tall: 1},
  // the forest's edge (Fernhythe): logs and shingle
  wealdedge: {wall: 'logs', base: 'stone', roofs: ['thatch', 'tilebrown', 'thatch'], imp: {wall: 'logs', roof: 'tilebrown'}, poor: {wall: 'logs', roof: 'thatch'}},
  // the north (M6.7, iq-m5-352; the design's section 3): each country built its own way, never a southern style renamed.
  // The High Fells' town (Kettlewick): fell boulders under turf weighted with fieldstones, the great buildings slate-roofed
  fellstown: {wall: 'fellstone', base: 'fellstone', roofs: ['stoneturf', 'stoneturf', 'slate'], imp: {wall: 'stone', roof: 'slate'}, poor: {wall: 'fellstone', roof: 'stoneturf'}, steep: 1.05},
  // Slatebridge: split slate walls and slate roofs, its quarry's own stone
  fellslate: {wall: 'slatewall', base: 'slatewall', roofs: ['slate', 'slate', 'stoneturf'], imp: {wall: 'slatewall', roof: 'slate'}, poor: {wall: 'slatewall', roof: 'stoneturf'}, steep: 1.2},
  // the Bell Hermitage: the brothers' dressed stone and slate
  cloister: {wall: 'stone', base: 'stone', roofs: ['slate'], imp: {wall: 'stone', roof: 'slate'}, poor: {wall: 'fellstone', roof: 'slate'}, steep: 1.3},
  // the passes' refuges and the Lightswatch: squat fell stone half buried under stone-weighted turf
  refuge: {wall: 'fellstone', base: 'fellstone', roofs: ['stoneturf'], imp: {wall: 'fellstone', roof: 'stoneturf'}, poor: {wall: 'fellstone', roof: 'stoneturf'}, steep: .85},
  // the Rimefields: felt sledge-houses on log frames
  rime: {wall: 'felt', base: 'logs', roofs: ['felt', 'felt', 'barkroof'], imp: {wall: 'logs', roof: 'felt'}, poor: {wall: 'felt', roof: 'felt'}, steep: .8},
  // Wolfskin Post: a trappers' stockade of logs under bark
  trapper: {wall: 'logs', base: 'stone', roofs: ['barkroof'], imp: {wall: 'logs', roof: 'barkroof'}, poor: {wall: 'bark', roof: 'barkroof'}, steep: 1.1},
  // Ambermouth: tall weatherboarded houses in ox-blood paint under silvered shingles, stone below
  amber: {wall: 'tarred', base: 'fellstone', roofs: ['shingle', 'turf', 'shingle'], imp: {wall: 'logs', roof: 'shingle'}, poor: {wall: 'bark', roof: 'barkroof'}, tall: 1, steep: 1.2},      // (tarred timber and logs on fell-stone, shingle and turf: the Deepweald's amber port, never the south's red boards or pale stone, iq-m5-352)
  // Driftholm: plank houses on the rafts, shingled
  raft: {wall: 'planks', base: 'planks', roofs: ['shingle', 'barkroof'], imp: {wall: 'clapboard', roof: 'shingle'}, poor: {wall: 'planks', roof: 'barkroof'}},
  // Honeyhallow: bark-clad houses among the boles, turf-roofed
  hollow: {wall: 'bark', base: 'stone', roofs: ['turf', 'barkroof'], imp: {wall: 'logs', roof: 'shingle'}, poor: {wall: 'bark', roof: 'turf'}},
  // Greyhedge: a stockade village of logs and shingle
  stockade: {wall: 'logs', base: 'stone', roofs: ['shingle', 'barkroof'], imp: {wall: 'logs', roof: 'shingle'}, poor: {wall: 'bark', roof: 'barkroof'}, steep: 1.15},
  // the Woodwards' Lodge: logs under bark
  lodge: {wall: 'logs', base: 'fellstone', roofs: ['barkroof'], imp: {wall: 'logs', roof: 'shingle'}, poor: {wall: 'logs', roof: 'barkroof'}},
  // the Shatter's boomtown: raw planks, canvas and tar paper
  boom: {wall: 'rawplank', base: 'planks', roofs: ['tarpaper', 'canvas', 'tarpaper'], imp: {wall: 'redstone', roof: 'tarpaper'}, poor: {wall: 'rawplank', roof: 'canvas'}},
  // Glassmere: the blowers' red stone and tar paper
  glasswork: {wall: 'redstone', base: 'redstone', roofs: ['tarpaper', 'slate'], imp: {wall: 'redstone', roof: 'slate'}, poor: {wall: 'rawplank', roof: 'tarpaper'}},
  // the Starwatch and Mattock's Rest: red sandstone and slate
  redstone: {wall: 'redstone', base: 'redstone', roofs: ['slate', 'stoneturf'], imp: {wall: 'redstone', roof: 'slate'}, poor: {wall: 'redstone', roof: 'stoneturf'}},
  // the Hoarfast: turf walls ribbed with whalebone, turf roofs
  whalebone: {wall: 'sod', base: 'fellstone', roofs: ['turf'], imp: {wall: 'sod', roof: 'turf'}, poor: {wall: 'sod', roof: 'turf'}, steep: .9},
  // the Skerry Coast: tarred timber stave halls under shingle
  stave: {wall: 'tarred', base: 'stone', roofs: ['shingle', 'shingle', 'turf'], imp: {wall: 'tarred', roof: 'shingle'}, poor: {wall: 'tarred', roof: 'turf'}, steep: 1.45},
  // the White Downs (Dec 2026): knapped flint between courses of red brick, thatch and brown tile, brick corners
  downs: {wall: 'flint', base: 'brick', roofs: ['thatch', 'tilebrown', 'thatch'], imp: {wall: 'flint', roof: 'tilebrown'}, poor: {wall: 'flint', roof: 'thatch'}, steep: 1.1},
  // the Grey Sound (Dec 2026): boards laid lengthways and tarred against the tide, silvered by salt, red pantiles and reed, brick feet
  sound: {wall: 'tideboard', base: 'brick', roofs: ['tile', 'thatch', 'tile'], imp: {wall: 'tideboard', roof: 'tile'}, poor: {wall: 'tideboard', roof: 'thatch'}, steep: 1.2},
  // the Hundred Meres (Dec 2026): boards set upright with a batten over every joint, painted red from the mine's ochre, white at the
  // corners, silver shingle and turf overhead, all of it on logs that have stood in water
  meres: {wall: 'redboard', base: 'logs', roofs: ['shingle', 'turf', 'shingle'], imp: {wall: 'redboard', roof: 'shingle'}, poor: {wall: 'logs', roof: 'turf'}, steep: 1.25}};
/* a place's style: its kind, but villages, camps and fairs take after their region (snow and logs in the Frostspine,
   dark stone in the Cinder Reach, planks and thatch on the fen) */
export function styleOf(P){
  const S = PLACE_STYLE, k = P.kind; if (k === 'camp' || k === 'fair') return S[k]; if (P.style && S[P.style]) return S[P.style];
  if (k === 'village' && P.region === 'fells') return S.fells; if (k === 'village' && P.region === 'deepweald') return S.wealdedge;
  if (k === 'village' || !S[k]) return P.region === 'frostspine' ? S.hold : P.region === 'cinder' ? S.mining : P.region === 'gloamfen' ? S.stilt : S.village;
  return S[k]; }
/* the realm map's names for the same walls and roofs (view/realmart.js PAL) */
export const REALM_ROOF = {tile: 'red', tilebrown: 'brown', thatch: 'straw', slate: 'slate', blue: 'blue', darkslate: 'dark', snow: 'turf', canvas: 'straw', guildslate: 'slate', leafshingle: 'turf', turf: 'turf',
  stoneturf: 'turf', felt: 'felt', shingle: 'shingle', barkroof: 'brown', tarpaper: 'dark'};
export const REALM_WALL = {plaster: 'timber', whitewash: 'white', darkstone: 'dark', logs: 'wood', planks: 'wood', wattle: 'timber', stone: 'stone', canvas: 'white', greystone: 'stone', livewood: 'wood', carved: 'white',
  fellstone: 'fell', slatewall: 'stone', felt: 'felt', bark: 'wood', clapboard: 'oxblood', rawplank: 'raw', redstone: 'redst', sod: 'sod', tarred: 'tar', flint: 'flint', tideboard: 'tar', redboard: 'oxblood'};

/* ------------------------------------------------------------------ a town in brief (phase 3) */
/* What a town's layout holds, for the realm map to draw the same place in little: how many buildings and homes, its
   landmarks (temple, castle, arena, gardens, docks and cranes, mines, a windmill, walls, the square's centrepiece,
   manors), and the roofs and walls its buildings have. Worked out from the town's own layout (view/citymap.js);
   src/world/towns.js keeps it for the places that never change (tools/townsummary.mjs), checked by the policing. */
export function layoutSummary(L){
  const closed = L.bld.filter(b => b.spec), has = s => L.bld.some(b => b.svc === s), n = t => L.objs.filter(o => o.type === t).length;
  const count = list => { const o = {}; for (const x of list) if (x) o[x] = (o[x] || 0) + 1; return o; };
  const q = L.market, mid = q ? [q.x + q.w/2, q.y + q.h/2] : L.square;
  const c0 = q ? L.objs.find(o => mid[0] >= o.x - 1 && mid[0] < o.x + o.w + 1 && mid[1] >= o.y - 1 && mid[1] < o.y + o.h + 1 && /fountain|cross|well/.test(o.type)) : null;
  return {buildings: closed.length, homes: closed.filter(b => b.svc === 'home').length, temple: has('temple') || has('shrine'), castle: has('castle'), arena: has('arena'), gardens: has('gardens'),
    docks: has('docks'), mine: has('mine'), inn: has('inn') || has('tavern'), market: has('market'), windmill: n('windmill') > 0, walls: !!L.walled, cranes: n('crane'), manors: L.bld.filter(b => b.svc === 'manor').length,
    stalls: n('stall') + n('trestle') + n('tradebooth'), centre: c0 ? c0.type : null, tents: closed.filter(b => b.spec.kind === 'tent').length,
    roofs: count(closed.map(b => b.spec.roofMat)), walling: count(closed.map(b => b.spec.wall)), ...(L.round ? {round: L.round.R} : {}),      // round: a round market's radius (view/citymap.js ROUND)
    // a river through the town (round 6): its side of the square, the way it runs, along the edge or through, the main
    // bridge from the square's middle, how many bridges
    ...(L.river ? {river: true, riverSide: L.river.side, riverRun: L.river.run, riverEdge: L.river.edge, riverAt: L.river.at, bridges: L.river.bridges} : {}),
    // a great city's plan (view/citymap.js METRO): its quarters, the river and its bridges, the old town's wall, the park's
    // lake, the harbour's lighthouse and shipyard, the terraces, the suburbs and gatehouses, its landmarks; and its size
    ...(L.plan ? {size: L.d.W, quarters: Object.keys(L.plan.quarters).sort(), river: L.plan.river, ...(L.plan.river ? {riverSide: L.plan.riverSide} : {}), bridges: L.plan.bridges, inner: L.plan.inner, lake: L.plan.lake, lighthouse: L.plan.lighthouse, shipyard: L.plan.shipyard,
      terraces: L.plan.terraces, suburbs: L.plan.suburbs, gatehouses: L.plan.gatehouses, squares: L.plan.squares.map(q => q.name), landmarks: L.plan.landmarks.slice()} : {})}; }

/* ------------------------------------------------------------------ condition repair (phase 4, for the Treasury's rebuilding) */
/* A place the Cult burned is scorched until it is rebuilt: scorch marks it (the Treasury's W2 calls it when a raid
   burns a place), repairPlace puts it right (when the town or the guild has rebuilt it). For a fortnight after, what
   burned stands new: fresh thatch and timber, clean walls (view/buildart.js 'new'). The view reads placeState. */
export const NEW_FOR = 14;      // days a rebuilt place looks new
const recOf = (g, placeId) => { const L = g.life || (g.life = {}), P = L.places || (L.places = {}); return P[placeId] || (P[placeId] = {}); };
export function scorch(g, placeId){ const rec = recOf(g, placeId); rec.scorched = true; rec.raidedAt = Math.floor((g.clock || 0)/75); return rec; }
export function repairPlace(g, placeId, by){ const rec = recOf(g, placeId); rec.scorched = false; rec.rebuilt = Math.floor((g.clock || 0)/75); if (by) rec.rebuiltBy = by; return rec; }
/* the state of a place for the views: scorched (a raid's fires not yet put right), renewed (rebuilt in the last fortnight) */
export function placeState(g, placeId, raidedNow){
  const rec = g && g.life && g.life.places ? g.life.places[placeId] : null, now = Math.floor(((g && g.clock) || 0)/75);
  const scorched = !!(rec && (raidedNow || rec.scorched) && !(rec.rebuilt && rec.rebuilt >= (rec.raidedAt || 0) && !raidedNow));
  // since: hours since the fire (the latest raid, sim/changes.js rec.raided is its hour + 24, or scorch's raidedAt), for the embers and smoke
  const at = rec ? Math.max(rec.raided != null ? rec.raided - 24 : -1e9, rec.raidedAt != null ? rec.raidedAt : -1e9) : -1e9;
  return {scorched, renewed: !!(rec && rec.rebuilt && now - rec.rebuilt < NEW_FOR*24), now, since: at > -1e9 ? Math.max(0, now - at) : null}; }

/* ------------------------------------------------------------------ seasons (phase 4, ready for M6) */
/* The season the world is drawn in: null draws it as it has always been (a green summer). M6's seasons set it; the 3D
   trees, hedges and flower beds (view/propart.js), the buildings' roofs (view/buildart.js) and the catalogue's season
   entries take their look from it. __iq.season(name) previews one. */
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const SEASON = {now: null, month: null, region: null};      // (month: the calendar's, for the view's sprite trees, iq-m5-116; region: the view's, for its snow, iq-m5-336k)
export const seasonOf = () => SEASON.now;
/* the realm map by the calendar's month (iq-m5-087; the user, 3 Nov: "seasons follow the calendar's month from now on"),
   Thawmoot first: the grass (a palette in view/realmmap.js), the broadleaf woods (bud: first leaves and some still bare,
   fresh, summer, turn: a share turned gold and red, autumn, fall: half bare, bare), the fields' two stages (strips of
   corn, then the ploughland), snow (lowers the snow line on the peaks), snowY (map pixels the snow reaches further
   south in the Frostspine's hills), lowSnow (a share of the lowland under snow), frost, bloom (the share of hedgerow and
   field trees in blossom: blackthorn, then cherry and pear, then apple and hawthorn), flowers (in the meadows), rick
   (haystacks in the reaped fields). No reds or golds outside autumn but on dead or burnt land; no snow on the Cinder
   Reach's warm ground. Cosmetic only. */
export const REALM_SEASON = [
  {grass: 'early', leaf: 'bud', field: ['shoots', 'plough'], snow: .1, snowY: 160, bloom: .35, flowers: .2},
  {grass: 'spring', leaf: 'fresh', field: ['young', 'shoots'], snow: .05, snowY: 40, bloom: .7, flowers: .6},
  {grass: 'spring', leaf: 'fresh', field: ['green', 'young'], snow: 0, snowY: -150, bloom: 1, flowers: 1},
  {grass: 'summer', leaf: 'summer', field: ['green', 'green'], snow: -.08, snowY: -500, flowers: 1},
  {grass: 'summer', leaf: 'summer', field: ['ripening', 'green'], snow: -.12, snowY: -650, flowers: .6, rick: .6},
  {grass: 'late', leaf: 'summer', field: ['gold', 'stubble'], snow: -.12, snowY: -650, flowers: .3, rick: 1},
  {grass: 'late', leaf: 'turn', field: ['stubble', 'plough'], snow: -.06, snowY: -400, rick: 1, turn: .35},
  {grass: 'autumn', leaf: 'autumn', field: ['plough', 'stubble'], snow: 0, snowY: -150, rick: .5, turn: .85},
  {grass: 'autumn', leaf: 'fall', field: ['plough', 'plough'], snow: .06, snowY: 60, rick: .3, turn: .6},
  {grass: 'winter', leaf: 'bare', field: ['plough', 'plough'], snow: .16, snowY: 320, frost: .5},
  {grass: 'winter', leaf: 'bare', field: ['snow', 'snow'], snow: .26, snowY: 900, frost: 1, lowSnow: .6},
  {grass: 'winter', leaf: 'bare', field: ['plough', 'snow'], snow: .18, snowY: 520, frost: .7, lowSnow: .3}];
/* what falls at a map point in a month of the year (iq-m5-094; as the realm map paints its snow, view/realmmap.js
   snowCover): 0 rain, 1 sleet (falling where snow lies out of the depth of winter), 2 snow; never snow on the Cinder
   Reach's warm ground. Read by the views (view/wxmix.js precipAt) and the talk (sim/chitchat.js), never the sim */
export function precipFalls(x, y, region, month){ if (region === 'cinder') return 0; const S = REALM_SEASON[month] || {}, winter = S.grass === 'winter';
  if (y < 0 && region !== 'shatter'){ const m = ((month | 0) % 12 + 12) % 12, cold = region === 'rimefields' || region === 'hoarfast' ? !(m >= 3 && m <= 6) : m >= 9 || m <= 1; return cold ? (winter || region === 'hoarfast' ? 2 : 1) : 0; }      // (the north, M6.7)
  const lies = region === 'frostspine' ? y < 1640 + (S.snowY || 0) : !!S.lowSnow && y < 2300; return lies ? (winter ? 2 : 1) : 0; }

/* the light of the hour (iq-m5-087): how far into the night (0 day to 1 deep night: falling from 18:00 to 21:00, rising
   from 4:30 to 6:30), how warm the low sun (dusk and dawn), and the share of homes with a lit window (most at supper,
   a quarter by 23:00, a few late ones after midnight, the early risers before dawn) */
export const nightK = h => h >= 21 || h < 4.5 ? 1 : h >= 18 ? (h - 18)/3 : h < 6.5 ? (6.5 - h)/2 : 0;
export const duskK = h => h >= 17.5 && h < 21 ? Math.sin((h - 17.5)/3.5*Math.PI) : h >= 4.5 && h < 7.5 ? Math.sin((h - 4.5)/3*Math.PI)*.8 : 0;
export const winShare = h => h >= 17 && h < 19 ? .4 + (h - 17)*.17 : h >= 19 && h < 22 ? .74 : h >= 22 && h < 23 ? .74 - (h - 22)*.46 : h >= 23 ? .28 - (h - 23)*.18 : h < 4.5 ? .08 : h < 7 ? .22 : 0;
/* ------------------------------------------------------------------ scale (30 Oct, the user's point 10) */
/* "The realism engine needs to look at scaling of things, like the size of a gazebo or fountain in town, so we get a
   more realistic sense of grandeur for the world." Every 3D thing's painted height measured in people: a townsman or
   a hero stands PERSON px tall at 1x (the tf_ and hero sprites, 28 to 29 px; a storey, view/buildart.js SH, is about
   one). Each entry: h [least, most] in people for the whole thing (every variant), across [least, most] cells for its
   longer side, and the named heights a model reports (md.dims): bed (a cart's side boards: a little over a man's
   waist), counter (a stall's boards: at the waist), clear (headroom under an awning, a roof or a gate: over a man's
   head), door (a doorway's lintel: a man walks in under it). The policing measures every model against it
   (tools/police/world.mjs scale) and flags outliers and any model with no rule; view/buildart.js DOOR is held to
   DOORWAY. Grandeur by place: a capital's centrepiece is a grand fountain several cells across with a tiered column
   well over a man, a port's a fountain, a town's a roofed market cross with a head of room, a village's a well. */
export const PERSON = 25;
/* iq-m5-137 (the user's point 6, 7 Nov: "people, heroes included, look too tall: back to the proportions first intended"):
   every person is drawn a head shorter in the legs and the torso (view/rigdata.js PROP, five rows), so a person stands
   25 px, crown to sole (tools/proportions137.py measures it). The world was measured against the 30 px person of
   iq-m5-065 and kept its size: a thing's whole height in SCALE, the furniture sprites' (SPRITE_SCALE) and the wall
   pieces' (WALL_SCALE) stay in that old person (WORLD_K below turns them into today's people), while what a body uses
   (a seat at the hip, a counter or a cart's bed at the waist, headroom, a doorway, a bed's length) is measured against
   the person as now drawn. */
export const PERSON0 = 30, WORLD_K = PERSON0/PERSON;
/* iq-m5-065 (the user's point 13): PERSON measured from the sprites as drawn, from the soles to the crown (heroes 29 to 31
   px without a hat, townsfolk 28 to 32, the median 30; tools/art); and where a body bends, measured the same way, in
   people: the figures are drawn a little short in the leg (about 1:2.5, src/view/rig.js), so a seat stands at their hip,
   not at a tall man's knee, and a table's top at their belt */
export const BODY = {knee: .12, seat: .24, waist: .36, chest: .48, shoulder: .6, eye: .8};      // (iq-m5-137: measured again on the sturdier figure, 25 px: tools/proportions137.py)
const WAIST = [.5, .86], HEAD = [1.02, 1.6], LIE = [1.05, 1.45], SEAT = [.2, .3];      // (iq-m5-137: a seat may stand a row over the shorter sitter's hip, a cart's bed at a short man's chest)      // a seat at the sitter's hip (BODY.seat)
export const DOORWAY = [.92, 1.2];
/* a table's or a desk's top at a person's belt (iq-m5-195, agreed 1 Nov): .37 to .45 of the person as now drawn (9 to
   11 of 25 px), never the chest; a counter stays at the waist as it is (SCALE counter, stall). Measured on the 3D tables'
   dims.top and on the table sprites' pixels as drawn (src/gfx/tabletop.js tableTop; tools/police/tables191.mjs) */
export const TABLE_TOP = [.37, .45];
/* the table- and desk-like pieces held to it: sprites (lowered as the atlas loads, gfx/tabletop.js TABLE_LOWER) and 3D models */
export const TABLE_SPRITES = ['f_table', 'f_desk', 'f_maptable'], TABLE_MODELS = ['longtable', 'clothtable', 'famtable', 'feasttable2', 'feasttable5', 'feasttable8', 'hightable3', 'hightable8'];      /* (the feast's long tables, iq-m5-320: each length built alike, the shortest, a middle and the longest held) */
import { NORTH_SCALE } from '../view/northprops.js';
import { MORE } from './more/index.js';      /* (twice the art, 15 Dec) */
import { LONG_IDS } from '../view/longprops.js';      /* (furniture that spans cells, U9 in R1) */      /* (the north's own props, M6.7) */
import { sizeOf, exempt as sizeExempt, HERO_CM } from './sizes.js';      /* each piece's size in life against a hero (iq-m5-403) */
export const SCALE = {
  // the square's centrepieces, by the place's size
  fountain_grand: {h: [2.4, 3.4], across: [5, 7]}, fountain: {h: [1.6, 2.4], across: [4, 5]}, fountain_small: {h: [.6, 1.2], across: [2, 2]},
  buttercross: {h: [2.4, 3.4], across: [4, 5], clear: HEAD}, cross: {h: [1.4, 2.2], across: [2, 2]}, well: {h: [1.1, 1.6], across: [1, 1]},
  townwell: {h: [.85, 1.45], across: [1, 1]}, townfount: {h: [.7, 2.2], across: [2, 2]}, towntower: {h: [2.3, 4.3], across: [3, 3]}, townstatue: {h: [1.75, 3.1], across: [2, 2]}, worksplaque: {h: [.45, .62], across: [1, 1]},      /* the guild's town works by country (iq-m5-341) */
  monument: {h: [2.15, 3.2], across: [2, 3]}, statue_small: {h: [1.3, 1.9]}, pillory: {h: [1, 1.4]}, gallows: {h: [1.6, 2.2]},
  tollchain: {h: [.6, 1.1]}, weddingarch: {h: [1.25, 2]},
  slagheap: {h: [.9, 1.8]}, chainwinch: {h: [.6, 1.1]},
  // the fen's and the Cinder Reach's working country (iq-m5-209): a peat stack to the chin, its bank's face to the knee (the slane stuck in it to the chest), a
  // withy fence to the chest; a spoil heap about a man's height, an old adit's mouth just over his head, a fallen
  // headframe's leaning legs a little over him
  peatstack: {h: [.55, .95]}, peatbank: {h: [.2, .8]}, withyfence: {h: [.6, .95]}, spoilheap: {h: [.65, 1.4]}, oldadit: {h: [1, 1.7]}, fallenframe: {h: [.9, 1.5]},      // (a slag heap a little over a man's height, its skip at his head; a winch's drum at his chest, iq-m5-145)      // (a toll's chain posts to a man's chest; a wedding's arch walked under, iq-m5-116)
  // the street's furniture
  pump: {h: [1, 1.5]}, trough: {h: [.18, .4]}, noticeboard: {h: [1.1, 1.6]}, signpost: {h: [1.2, 1.8]}, milestone: {h: [.3, .9]}, innsign: {h: [1.3, 1.9]},
  // iq-m5-068: seats and a home's things, at a person's scale (the chair's and the pew's seat at the hip, their backs to the
  // shoulder blades; a loom and a dresser near a man's shoulder; a wash stand's basin at the belt)
  chair: {h: [.42, .62], seat: SEAT}, pew: {h: [.45, .68], across: [2, 2], seat: SEAT}, logseat: {h: [.18, .32], across: [2, 2], seat: SEAT}, stumpseat: {h: [.18, .3], seat: SEAT},
  masterchair: {h: [.6, .9], seat: [.2, .34]}, famchair: {h: [.6, .9], seat: [.2, .34]}, famtable: {h: [.6, .95], top: TABLE_TOP}, sofa: {h: [.6, .9], seat: [.2, .34]}, teatable: {h: [.2, .45]}, highchair: {h: [.5, .75], seat: [.32, .46]}, kingbed: {h: [1.2, 1.6], across: [2, 2], long: LIE, lie: [.4, .6]}, childbed: {h: [.45, .7], across: [2, 2], long: [.7, 1.4], lie: [.3, .45]}, wardrobe: {h: [1.05, 1.45]}, toychest: {h: [.5, .8]}, rockinghorse: {h: [.45, .75]}, swordstand: {h: [1, 1.35]},      // the Master Emeritus's house (iq-m5-321): a four-poster's canopy over a tall man's head, a toddler's bed
  hisettle: {h: [.75, 1.1], across: [2, 2], seat: SEAT}, armchair: {h: [.7, .92], seat: SEAT}, firebench: {h: [.25, .4], across: [2, 2], seat: SEAT}, hearthchair: {h: [.68, .9], seat: SEAT}, trestleboard: {h: [.3, .48], across: [2, 2]}, trestlebench: {h: [.2, .32], across: [2, 2], seat: SEAT},      // the living rooms' (iq-m5-336a)
  loftdeck: {h: [1.1, 1.7], across: [2, 2]}, loftbed: {h: [1.1, 1.7], across: [2, 2], long: LIE}, deckladder: {h: [1.2, 1.6]}, hallsteps: {h: [.2, .4], across: [4, 4]}, workshelter: {h: [1.1, 1.5], across: [3, 3]}, armsawning: {h: [1, 1.4], across: [2, 2]}, cloisterbay: {h: [1, 1.4]},      // the raised floor and the buildings grown (iq-m5-336a)
  innstair: {h: [1.9, 2.6]}, loftladder: {h: [1.8, 2.6]}, loom: {h: [.65, .95]}, spinwheel: {h: [.45, .75]}, washstand: {h: [.4, .62]}, cookpot: {h: [.4, .7]}, dresser: {h: [.8, 1.1]},
  shrine: {h: [.9, 1.5]}, stonebench: {h: [.2, .3], across: [2, 2], seat: SEAT}, bench: {h: [.42, .62], across: [2, 2], seat: SEAT}, settle: {h: [.42, .62], seat: SEAT}, lamp: {h: [1.4, 2.1]}, lamppost: {h: [1.4, 2.1]}, doorlantern: {h: [1.2, 1.6]}, bollard: {h: [.4, .7]},
  // the market: stalls and booths at the waist with headroom under the awning; carts' beds a little over the waist
  snugscreen: {h: [.75, 1]}, cellartrap: {h: [.03, .1]}, stall: {h: [1.4, 1.9], counter: [.45, .62], clear: HEAD}, trestle: {h: [1.1, 1.6], counter: [.45, .62], clear: [.95, 1.3]}, tradebooth: {h: [1.4, 2], counter: [.45, .62], clear: HEAD}, booth: {h: [1.4, 1.9], counter: [.45, .62], clear: HEAD},
  marketcart: {h: [1.3, 1.9], bed: WAIST, clear: HEAD}, handcart: {h: [.5, 1.1], bed: [.45, .7]}, haywain: {h: [1.2, 1.8], bed: WAIST}, wagon: {h: [.95, 1.6], bed: WAIST}, cartgo: {h: [1.3, 1.8]}, coachgo: {h: [1.6, 2.1]},
  // goods stood about
  barrelstack: {h: [.5, 1.1]}, cratestack: {h: [.35, 1]}, cargo: {h: [.3, .9]}, sacks: {h: [.35, .7]}, baskets: {h: [.3, .7]}, crate: {h: [.35, .9]}, barrow: {h: [.4, .8]}, rainbarrel: {h: [.4, .7]},
  planter: {h: [.25, .9]}, pot: {h: [.4, 1.2]}, firewood: {h: [.45, .9]}, woodstack: {h: [.5, 1]}, haystack: {h: [.8, 1.6]}, washline: {h: [1, 1.4]}, orecart: {h: [.45, .75]}, minehead: {h: [2.2, 3]},
  // yards and outbuildings: a man goes in under the lintel
  privy: {h: [1.15, 1.6], door: DOORWAY}, shed: {h: [1.1, 1.6], door: DOORWAY}, kennel: {h: [.4, .7]}, coop: {h: [.6, 1]}, beehives: {h: [.4, .7]}, dovecote: {h: [1.8, 2.6]},
  lychgate: {h: [1.5, 2.1], clear: HEAD}, treasuredoor: {h: [1.4, 2.1], clear: HEAD}, wardgate: {h: [1.6, 2.4], clear: HEAD}, estategate: {h: [1.45, 3.2], clear: HEAD}, tent: {h: [1, 1.9]}, pavilion: {h: [2.8, 3.8]}, raidtent: {h: [1.6, 2.6]}, tradetent: {h: [2.2, 3.2]}, buildtent: {h: [1.8, 2.8]}, bigtent: {h: [1.4, 2]}, messtent: {h: [1.4, 2]}, fairbooth: {h: [1.4, 2]}, maypole: {h: [2, 2.8]}, railfence: {h: [.5, .75]}, sentrybox: {h: [1.6, 2.4]}, spearrack: {h: [1.6, 2.6]}, gatebrazier: {h: [.6, 1]}, campdesk: {h: [.4, .9]}, spit: {h: [.6, 1]}, fieldforge: {h: [1.3, 2.2]}, citywall: {h: [2, 2.9]}, citygate: {h: [2.6, 3.6]}, scaffold: {h: [1.3, 1.8]}, stonepile: {h: [.3, .6]},
  blockpile: {h: [.35, .75]}, timberstack: {h: [.3, .65]}, slatestack: {h: [.25, .6]}, mortarboard: {h: [.5, .95]}, limetub: {h: [.25, .55]}, framestack: {h: [.45, .85]}, ginpole: {h: [2, 3.2]}, sawhorse: {h: [.5, .95]}, setline: {h: [.15, .4]},      // a building site's things (iq-m5-198)
  // the great things of a town: as tall as the houses and taller
  crane: {h: [2.4, 3.2]}, windmill: {h: [3.1, 4.5]}, tower: {h: [2.5, 4.5]}, holdtower: {h: [2.5, 4.5]}, lighthouse: {h: [4.2, 5.6], across: [3, 3]}, column: {h: [1.6, 2.2]}, hallcolumn: {h: [1.8, 2.6]}, chandelier: {h: [2, 3.2]}, greathearth: {h: [1.4, 2.2]}, bannerpole: {h: [2, 3]},
  // trees: a grown tree tops a cottage's eaves, a fruit tree half again a man
  oak: {h: [2.1, 3]}, birch: {h: [1.8, 2.6]}, willow: {h: [1.9, 2.6]}, poplar: {h: [2.2, 3]}, autumntree: {h: [1.7, 2.4]}, blossomtree: {h: [1.5, 2.2]}, fir: {h: [2.1, 3]}, yew: {h: [1.7, 2.3]}, fruittree: {h: [1.25, 1.9]},
  // the low things: hedges, walls and fences (a paddock's rail at a man's waist at most)
  hedge: {h: [.35, .7]}, hedgetall: {h: [.6, 1.1]}, wall_lo: {h: [.29, .6]}, wall_post: {h: [.6, .9]}, wall_hi: {h: [.9, 1.25]}, wartable: {h: [.4, .75]}, palisade: {h: [1.1, 1.6]}, balelot: {h: [.9, 1.3]}, carvedpost: {h: [2, 2.8]}, ledgershelf: {h: [1.6, 2.3]}, pigeonholes: {h: [1.25, 1.8]}, stewarddesk: {h: [.6, .9]}, figurepost: {h: [1.6, 2.2]}, cratepallet: {h: [.9, 1.3]}, tallyboard: {h: [.6, 1]}, weighbeam: {h: [1.1, 1.5]}, orebin: {h: [.4, .75]}, roundboard: {h: [.5, .8]}, drystone: {h: [.7, 1.1]}, flintwall: {h: [.8, 1.1]}, basaltwall: {h: [.9, 1.45]}, turfbank: {h: [.7, 1.05]}, ashlarwall: {h: [.75, 1.05]}, spoilpole: {h: [1.6, 2.2]}, chevaux: {h: [.4, .7]}, gatewreck: {h: [.55, .9]}, wreckage: {h: [.12, .6]}, tradescales: {h: [1, 1.4]}, tradebales: {h: [.6, .95]}, bankerstone: {h: [.9, 1.3]}, stele: {h: [1.6, 2.1]}, longhearth: {h: [.4, .8]}, countingtable: {h: [.55, .8]}, hallmodel: {h: [.8, 1.15]}, gloryseat: {h: [1.4, 1.9]}, fence: {h: [.3, .6]}, paling: {h: [.3, .6]}, grave: {h: [.25, .7]}, flowerbed: {h: [.15, .3]}, topiary: {h: [.7, 1.2]},
  recordstone: {h: [2.6, 3.2]}, rootwell: {h: [.3, .5]}, oathlectern: {h: [0.93, 1.67]}, ashbrazier: {h: [1.02, 1.83]}, towerbell: {h: [1.65, 2.91]}, ropepost: {h: [1.31, 2.33]}, rooturn: {h: [1.4, 2.48]}, trellis: {h: [1.32, 2.35]}, choirlectern: {h: [1.01, 1.8]}, glasspane: {h: [1.6, 2.82]}, lightningrod: {h: [2.21, 3.88]}, coilpost: {h: [1.25, 2.21]}, choirstall: {h: [1.18, 2.09]}, iciclecol: {h: [1.62, 2.87]}, gearwheel: {h: [1.38, 2.44]}, orrerysphere: {h: [1.47, 2.61]}, chainbollard: {h: [0.72, 1.31]}, plankpile: {h: [0.53, 0.96]}, emptythrone: {h: [1.72, 3.03]}, gildedurn: {h: [1.0, 1.78]}, starlantern: {h: [1.81, 3.19]}, cloudplinth: {h: [1.1, 1.96]}, ashanvil: {h: [0.7, 1.26]}, cinderheap: {h: [0.42, 0.77]}, rootpillar: {h: [1.75, 3.08]}, eggsacs: {h: [0.45, 0.83]}, chaincoffin: {h: [1.35, 2.39]}, mooringpost: {h: [1.07, 1.91]}, bonetree: {h: [1.45, 2.56]}, bonebasket: {h: [0.46, 0.85]}, minerlamp: {h: [1.23, 2.17]}, oretub: {h: [0.58, 1.05]}, fleshpillar: {h: [1.52, 2.69]}, ventmouth: {h: [0.73, 1.32]}, veinforge: {h: [1.72, 3.04]}, lavacrack: {h: [0.42, 0.78]}, blackmirror: {h: [1.7, 3.0]}, glassshards: {h: [0.85, 1.52]}, moonbasin: {h: [0.89, 1.59]}, shellheap: {h: [0.35, 0.66]}, heartvein: {h: [1.85, 3.26]}, mawstone: {h: [0.65, 1.18]}, oathstone: {h: [1.32, 2.35]}, fallenbell: {h: [0.7, 1.26]}, gardenbed: {h: [0.46, 0.84]}, candlestand: {h: [1.07, 1.91]}, stormcage: {h: [1.1, 1.96]}, frozenstatue: {h: [0.93, 1.65]}, telescope: {h: [1.12, 2.0]}, skyrock: {h: [1.46, 2.58]}, sunstandard: {h: [1.86, 3.27]}, kingstatue: {h: [1.42, 2.52]}, quenchtrough: {h: [0.7, 1.26]}, webframe: {h: [1.24, 2.2]}, sunkboat: {h: [0.3, 0.57]}, skullcairn: {h: [0.81, 1.45]}, pitprops: {h: [1.35, 2.39]}, ribarch: {h: [1.31, 2.33]}, magmavent: {h: [1.12, 1.99]}, veiledmirror: {h: [1.4, 2.48]}, tidecolumn: {h: [1.75, 3.08]}, heartsac: {h: [0.9, 1.61]},
  // the guild's gear and things indoors
  weaponrack: {h: [.8, 1.7]}, armourstand: {h: [1, 1.6]}, target: {h: [.8, 1.2]}, dummy: {h: [1, 1.4]}, ringrope: {h: [.5, .9]}, anvil: {h: [.6, .9]}, smithforge: {h: [1.6, 2]}, grindstone: {h: [.8, 1.1]},
  longtable: {h: [.45, .65], top: TABLE_TOP, seat: SEAT}, hitchrail: {h: [.6, 1.4]}, oven: {h: [.9, 1.3]}, breadrack: {h: [.8, 1.1]}, dressform: {h: [.9, 1.2]}, clothtable: {h: [.55, .85], top: TABLE_TOP}, counter: {h: [.6, .8]},
  // (iq-m5-073: the smith's tub at the knee, its tongs to the waist; a shield rack to the chest; a chest at the knee)
  // the trades' goods on show (iq-m5-273): a harness on its stand a man's height, shelves of goods and bottles to a reach,
  // halberds and glaives a head over a man, tables at the belt, a barrel of swords hilt up at the waist, the jeweller's
  // case at a counter's height
  suitstand: {h: [1.1, 1.45]}, armstable: {h: [.55, .85], top: TABLE_TOP}, helmshelf: {h: [.9, 1.2]}, polerack: {h: [1.4, 1.75]}, swordbarrel: {h: [.6, .9]}, toolrack: {h: [.9, 1.2]}, cooltable: {h: [.25, .45]},
  potionshelf: {h: [.95, 1.25]}, alembic: {h: [.7, 1]}, herbtable: {h: [.45, .75], top: TABLE_TOP}, jewelcase: {h: [.6, .9], counter: [.45, .6]}, boltrack: {h: [.85, 1.15]}, garmentrail: {h: [.9, 1.2]},
  breadtable: {h: [.4, .65], top: TABLE_TOP}, goodsshelf: {h: [.9, 1.2]},
  // the dungeons' own (R1): a gate a head over a man, its lintel above; a trap's plate at the floor, the blade and the dart
  // head to the waist; a chest tomb and an altar to the knee and the belt; a great forge's chimney three men high; a
  // statue on its plinth a head over a man; a throne's canopy two men high; an ossuary's shelves over a man's head
  gate2: {h: [1.2, 1.9], across: [2, 2]}, gate3: {h: [1.2, 1.9], across: [3, 3]}, gate4: {h: [1.2, 1.9], across: [4, 4]}, gate5: {h: [1.2, 1.9], across: [5, 5]}, gate6: {h: [1.2, 1.9], across: [6, 6]},
  door2: {h: [1.2, 1.9]}, door3: {h: [1.2, 1.9]}, door4: {h: [1.2, 1.9]}, doorleaf: {h: [.7, 1.3]}, dunchest: {h: [.3, .6]},
  trapspikes: {h: [0, .9]}, trapblade: {h: [0, 1]}, trapdarts: {h: [.4, .8]}, sarcophagus: {h: [.3, .7], across: [2, 2]}, coffin: {h: [.15, .45]}, altar2: {h: [.6, 1], across: [2, 2]}, greatforge: {h: [1.6, 2.4], across: [2, 2]},
  statueplinth: {h: [1.1, 1.7]}, dais3: {h: [1.4, 2.1], across: [3, 3]}, dais4: {h: [1.4, 2.1], across: [4, 4]}, boneshelf2: {h: [1, 1.5], across: [2, 2]}, boneshelf3: {h: [1, 1.5], across: [3, 3]}, boneshelf4: {h: [1, 1.5], across: [4, 4]}, fallen: {h: [.1, .6], across: [2, 2]},
  // furniture that spans cells (U9 in R1, view/longprops.js): a seat at the hip, a back to the shoulder blades; a bar and a
  // shop's counter a little over the belt; a desk's pigeonholes to the chest; a bookcase and a shelf over a man's head;
  // an armoury's rack with its spears two heads over; a joiner's bench at the belt
  ...Object.fromEntries(LONG_IDS.map(id => { const k = id.replace(/\d+$/, ''), n = +id.match(/\d+$/)[0];
    return [id, Object.assign({across: [n, n]}, {backbench: {h: [.55, .8], seat: SEAT}, pew: {h: [.55, .8], seat: SEAT}, logseat: {h: [.2, .4], seat: SEAT}, barcounter: {h: [.6, .9], counter: [.5, .65]}, shopcounter: {h: [.6, .9], counter: [.5, .65]},
      countdesk: {h: [.65, .95], top: TABLE_TOP}, bookcase: {h: [1, 1.6]}, longshelf: {h: [.95, 1.35]}, armsrack: {h: [.9, 1.95]}, workbench: {h: [.35, .6], top: TABLE_TOP}}[k])]; })),
  // a feast's long tables, their benches and the high table (iq-m5-320, view/propart.js feastTable): the board at the belt, a candle on it, the bench at the hip, the high table's candelabrum to the shoulder
  ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8].flatMap(n => [['feasttable' + n, {h: [.45, .75], top: TABLE_TOP}], ['feastbench' + n, {h: [.2, .3], seat: SEAT}]].concat(n >= 2 ? [['hightable' + n, {h: [.6, 1], top: TABLE_TOP}]] : []))),
  strongbox: {h: [.3, .5]}, coinheap: {h: [.05, .45]}, hoardpile: {h: [.15, .95], across: [2, 2]}, hoardmound: {h: [.25, 1.3], across: [2, 3]}, reservecoffer: {h: [.25, .6]}, chestpile: {h: [.2, .5]}, lockcage: {h: [.8, 1.15]}, treasurestand: {h: [.5, .95]}, raidspoils: {h: [.2, 1.1]}, ingotstack: {h: [.1, .5]}, goldrack: {h: [.75, 1.05]}, vaultrack: {h: [.75, 1.05]}, vaultarmour: {h: [.8, 1.1]}, vaultplinth: {h: [.55, .8]}, vaultdoor: {h: [1.3, 1.8]}, quench: {h: [.38, .8]}, shieldrack: {h: [.6, 1]}, gearchest: {h: [.35, .6]}, spapool: {h: [.1, .2]}, hotspring: {h: [.2, .35]},
  // the signatures' (iq-m5-042): an iced slab at a counter's height, eel traps knee high, a weir's stakes and lantern a
  // little over half a man out of the water, the cabinet of curiosities a head taller than its keeper's waist
  fishslab: {h: [.5, .65]}, eeltrap: {h: [.25, .45]}, weir: {h: [.5, .7]}, curio_cabinet: {h: [1.2, 1.6]},
  // the places' own scenes (iq-m5-043): a pit prop a head over a man, a game pole as tall, the tilt barrier at the hip,
  // the stands' canopy well over a seated crowd, the heralds' board over the heads of the crowd, the headframe high over the pithead
  pitprop: {h: [1.1, 1.5]}, gamepole: {h: [1.1, 1.5]}, tiltrail: {h: [.45, .7]}, stand: {h: [1.6, 2.2]}, heraldboard: {h: [1.8, 2.4]}, headframe: {h: [3, 4.2]},
  // the second batch (iq-m5-047): a cog's hull (its sterncastle well over a man; a little higher on the stocks), a rowing
  // boat's gunwale and stem post up to a man's thigh, a charcoal clamp to the waist, a barrow a little over the waist
  ferryhut: {h: [1.5, 2.1], across: [2, 2], door: DOORWAY}, ferrybell: {h: [1.2, 1.7]}, depthpost: {h: [.9, 1.4]}, waycross: {h: [1.1, 1.6]}, bridgedeck: {h: [.6, 1.2], across: [2, 2]}, bridgework: {h: [.7, 1.3], across: [2, 2]}, banktimber: {h: [.3, .7], across: [2, 2]},      // (iq-m5-216: the crossings' proposals: the hut a man and a half to its chimney, its door a man's height; the bell's lip at his chest, its frame a head over him; the depth post a man high out of the water; the new span at the stubs' height)
  reeds: {h: [.4, .8]}, landing: {h: [.9, 1.4], across: [2, 2]}, bridgestub: {h: [.6, 1.2], across: [2, 2]}, ferryboat: {h: [.25, .8], across: [3, 3]}, gullsmack: {h: [2.2, 3.4], across: [4, 4]}, riverboat: {h: [.25, .9], across: [15, 15]}, shipdeck: {h: [.6, 1.4], across: [20, 20]}, mast: {h: [2.6, 6]}, deckhouse: {h: [1.2, 1.7], across: [2, 2]}, seal: {h: [.15, .5], across: [1.5, 2.2]}, wreck: {h: [.6, 1.4], across: [4, 4]}, seacave: {h: [1.2, 2], across: [3, 3]}, hermitcell: {h: [1.2, 1.7], across: [2, 2]},      // (Gull Rock, iq-m5-189: the smack's mast three men up, a grey seal longer than a man lying)      // (iq-m5-146: a road scene's crossings; the ferry's rope post a head over a man, the boat's sides to his knee)      // (iq-m5-256: a barge's sides to a man's knee, a ship's rail to his chest; masts two to four men up)
  trophyboard: {h: [.45, .8]}, trophyroundel: {h: [.3, .6]}, trophyplaque: {h: [.25, .5]}, trophygreat: {h: [1.1, 1.8]}, trophycase: {h: [.7, 1]}, trophystand: {h: [.6, 1.15]}, shardcase: {h: [.7, 1]}, trophyplinth: {h: [.7, 1.2]}, trophyrack: {h: [1, 1.4]}, trophychest: {h: [.45, .8]},      // the trophy hall's pieces (iq-m5-337b)
  hull: {h: [1.2, 2.5], across: [4, 4]}, skiff: {h: [.25, .7], across: [2, 2]}, netrack: {h: [.8, 1.1]}, mooring: {h: [.35, .75]}, creels: {h: [.2, .6]}, punt: {h: [.1, .4], across: [2, 2]}, boatshed: {h: [1.4, 2.2]}, plinth: {h: [.5, .75]}, showstand: {h: [.65, 1]}, showcase: {h: [.55, .8]}, clamp: {h: [.4, .8]}, barrowmound: {h: [.55, 1]},
  // round 6: a bridge's parapet at a man's hip (its newels at the ends to his shoulder); a cast bell in its frame a head
  // over a man; a tanner's rack of hides at about his height
  bridgewall: {h: [.45, 1.15]}, bellframe: {h: [1.3, 2.25]}, hiderack: {h: [.8, 1.2]}, kiln: {h: [2.6, 3.3], across: [3, 3]},
  // iq-m5-049b: a foundry's chimney stack well over the roofs, the strongroom tower over the houses, the chandler's
  // awning over a man's head, the ropewalk's low roof a head over a man, the tan vats at the waist, the bell mould in its
  // pit a little under the waist, a fire pit's flames knee high
  leanto: {h: [.7, 1.05], across: [2, 2], clear: [.65, 1]}, litter: {h: [.12, .35], across: [2, 2], long: LIE, lie: [.1, .25]}, packmule: {h: [.8, 1.25], across: [2, 2]}, overhang: {h: [1.3, 1.8], across: [3, 3], clear: [1, 1.4]}, delvemouth: {h: [.6, 1.6], across: [3, 3]},
  // the third batch (iq-m5-189): a cutter's bench at the waist, an ice-fisher's stool and rod at the knee, the holmgang
  // poles to a man's chest, the cooling channel barely off the ground, a cairn to the waist, the cage wagon's roof and the
  // stage's frame over a man's head, a smack's mast twice a man, a drovers' pen and its beasts to the waist, the sluice's
  // wheel over a man's head, a stack of reed to the waist
  cutwheel: {h: [.5, .9]}, icehole: {h: [.2, .6]}, hazelring: {h: [.7, 1.1], across: [3, 3]}, slagrun: {h: [.03, .2]}, cagewagon: {h: [1.1, 1.7], across: [2, 2]}, stagewagon: {h: [1.4, 2.1], across: [2, 2]},
  smack: {h: [1.5, 2.4], across: [3, 3]}, cattlepen: {h: [.5, 1], across: [2, 2]}, sluicegate: {h: [1, 1.7]}, reedstack: {h: [.35, .8], across: [2, 2]},
  stack: {h: [3.2, 3.9]}, strongtower: {h: [2.6, 3.2], across: [2, 2]}, shipgoods: {h: [1.4, 1.8], clear: [1.02, 1.4]}, ropebay: {h: [1, 1.3]}, tanvat: {h: [.45, .65]}, castpit: {h: [.5, .8]}, firepit: {h: [.3, .6]}, anchor: {h: [1.4, 1.9]},
  // what a person lies on (iq-m5-055, the user: "the beds' sizes are not proportionate to the size of the persons"): long
  // enough for a grown man and a pillow (LIE), its mattress about knee high (a bedroll on the ground, a couch at the hip)
  // the new country (iq-m5-187), heights in the old person (WORLD_K: x 1.2 for today's people). A giant tree is thirty of
  // today's people tall (25 old, 750 px), a tree-hall a storey over a man's head on its platform, a storm hut and a
  // shieling a man's height at the eaves and a door he stoops for, a rope bridge's hand ropes at the waist, a chained
  // cliff path's pins at the hip, the Brothers' great bell-frame (look 8) twice a man over the ridge, a mine pillar a
  // great hall's height, a lamp niche at the shoulder, an ore boat's gunwale at the knee, a water-wheel bellows over a
  // man, a walkway's rail at the waist, a lantern post over the head, a cairn to the chest
  gianttree: {h: [24, 26.7], across: [4, 4]}, treehall: {h: [3.2, 4.6], across: [3, 3], door: DOORWAY}, walkway: {h: [1.6, 2.6]}, lanternpost: {h: [1.3, 1.9]},
  stormhut: {h: [1.3, 1.9], across: [2, 2], door: DOORWAY}, shieling: {h: [1.1, 1.6], across: [2, 2], door: DOORWAY}, ropebridge: {h: [.45, .9], across: [3, 3]}, chainpath: {h: [.5, 1.2]},
  minepillar: {h: [3.6, 5.2]}, lampniche: {h: [.7, 1.1]}, oreboat: {h: [.25, .6], across: [3, 3]}, bellows: {h: [1.8, 2.6], across: [3, 3]}, cairn: {h: [.4, 1.1]},
  // a dungeon room's standing dressing (iq-m5-209, view/dundress.js): an ossuary's shelves over a man's head, a bier's
  // slab at the knee with the dead on it, a coal bin at the thigh, a great urn to the chest, a wreck's ribs over a man,
  // a coil of rope and a nest at the ankle, a culvert's arch at the shoulder
  boneshelf: {h: [1.2, 1.7]}, bier: {h: [.5, .9], across: [2, 2]}, coalbin: {h: [.5, .9]}, rimeurn: {h: [.7, 1.1]}, hullribs: {h: [1, 1.5], across: [2, 2]}, ropecoil: {h: [.12, .35]}, nest: {h: [.12, .4]}, culvert: {h: [.85, 1.25]},
  // their country's nature
  larch: {h: [2, 2.9]}, krummholz: {h: [.4, .9], across: [2, 2]}, juniper: {h: [.25, .6]}, meadow: {h: [.05, .3]}, scree: {h: [.05, .3]},
  wallow: {h: [.35, .8], across: [2, 2]}, gibbetroost: {h: [1.8, 2.6], across: [2, 2]}, denmouth: {h: [.45, 1.1], across: [2, 2]}, clawtrunk: {h: [1.4, 2.2]}, eggclutch: {h: [.1, .3], across: [1, 2]}, shellscrape: {h: [.2, .5], across: [1, 2]}, cocoons: {h: [1.5, 2.2]}, wolfden: {h: [.35, .8], across: [2, 2]}, shedskin: {h: [.1, .35], across: [3, 3]}, mammothbed: {h: [.35, .8], across: [2, 2]}, hornscrape: {h: [.5, 1.2], across: [2, 2]}, tuskrest: {h: [.6, 1.4], across: [2, 2]}, stormtree: {h: [1, 1.8], across: [2, 2]}, serpentrock: {h: [.4, 1], across: [2, 2]}, eyrie: {h: [1.1, 1.8], across: [2, 2]},      /* (the great beasts' spoor, iq-m5-277: low on the ground but the gryphon's stack of rock) */
  stagring: {h: [.25, .6], across: [2, 2]}, ashvent: {h: [.15, .4]}, hoard: {h: [.4, .9], across: [2, 2]}, charbones: {h: [.15, .45], across: [2, 2]}, pyrenest: {h: [.3, .8], across: [2, 2]}, scorchperch: {h: [1, 1.6]}, burnfeather: {h: [.02, .2]},
  drift: {h: [.1, .45]}, windcrust: {h: [.02, .15]}, serac: {h: [.9, 2], across: [2, 2]}, crevasse: {h: [.01, .15], across: [2, 2]}, cornice: {h: [.25, .7], across: [2, 2]}, icefall: {h: [1.6, 2.8], across: [2, 2]},
  fern: {h: [.3, .65]}, foxglove: {h: [.35, .7]}, buttress: {h: [.2, .75], across: [2, 2]}, nurselog: {h: [.2, .9], across: [3, 3]}, waterfall: {h: [2, 3.6], across: [3, 3]},
  /* (bunkbed: the two-tier bunk, iq-m5-334g: its posts over a man's head, the lower bed at the knee, the upper at the chest) */
  bed: {h: [.55, .95], across: [2, 2], long: LIE, lie: [.3, .5]}, bunkbed: {h: [.95, 1.25], across: [2, 2], long: LIE, lie: [.25, .45], top: [.85, 1.1]}, locker: {h: [.85, 1.1]}, cot: {h: [.45, .8], across: [2, 2], long: LIE, lie: [.3, .5]},
  bedroll: {h: [.05, .25], across: [2, 2], long: LIE, lie: [.05, .2]}, bedcover: {h: [.1, .35], across: [2, 2]}, lairbed: {h: [.05, .32], across: [2, 2], long: LIE, lie: [.05, .25]}, couch: {h: [.45, .75], across: [2, 2], long: LIE, lie: [.45, .65]}};
/* the hall's and the towns' furniture still drawn as sprites (iq-m5-055), measured in people from the atlas (its height
   over the cell's back edge, gfx/atlas-meta.js): a table and a desk at the waist, a stool and a bench at the knee, a
   cask stack, a tub and a sauna bench about the hip. Anything a person lies on (or an anvil, which needs its stump) is
   never a one-cell sprite: it is drawn as its 3D model (src/world/catalogue.js in3d), held to SCALE above. The policing
   checks both (tools/police/world.mjs scale) */
export const SPRITE_SCALE = {f_table: [.4, .65], f_desk: [.4, .65], f_maptable: [.4, .65], f_stool: [.25, .45], f_bench: [.25, .5], f_kegs: [.45, .75], f_tub: [.3, .55], f_sauna_bench: [.3, .55],
  f_lectern: [.5, .75], f_altar: [.6, 1], f_bookcase_l: [1, 1.4], f_bookcase_r: [1, 1.4], f_apothecary: [1, 1.4], f_screen: [.7, 1.1], f_stove: [.6, 1]};
/* a giant's place built to a giant's size (iq-m5-192; the realism audit of 3 Nov: the Frost Giants' Howe "at a giant's
   scale: furniture and doors scaled up in its rooms"): in a dungeon of these settings (sim/settings.js: the giant's
   barrow, the Howe) the furniture a giant uses is drawn at the giants' own size against a person (k, the same as the
   monster builder's giants, sim/monsters.js B.giant.big), and its gates and barriers stand that much taller. What is
   the dead's or the delvers' own (bones, skulls, candles, webs, gold, chests, shackles, cages, the puzzles' pieces and a
   key's pedestal) keeps a person's size: the giants did not leave it. The view only (src/view/world.js giantK); the
   floor's layout, its cells and its paths are unchanged, so no fight or contract changes. The policing holds it
   (tools/police/follow194.mjs: every kind in it a known sprite, scaled pieces never overlapping one another) */
export const GIANT_SCALE = {k: 1.45, sets: ['giant'],
  kinds: ['f_table', 'f_stool', 'f_bench', 'f_throne', 'f_sarc', 'f_sarc_broken', 'f_coffin', 'f_rack', 'f_rack_rust', 'f_barrels', 'f_urn', 'f_urn_s', 'f_desk', 'f_lectern', 'f_bookcase_l', 'f_bookcase_r',
    'f_altar', 'f_candelabra', 'f_brazier_stone', 'f_sacks', 'statue', 'brazier', 'icrate', 'istand', 'ianvil'],
  doors: 1.45,
  beds: ['f_bunk']};      // (a giant's bunk is no person's bed: drawn as the setting's own graves at a giant's size, view/world.js bunkAs, never a bed in 3D)
/* the Guild Quarter's wall pieces (iq-m5-073, view/walldeco.js), in people: h how tall the piece is, top how high its top
   hangs off the floor. The wall stands about a man and a half (44 of 30 px). Banners, tapestries and windows hang over
   a man's head; shelves, racks, pegs and the notice board at a reach; a sconce at the shoulder */
export const WALL_SCALE = {wd_plans: {h: [.55, .75], top: [1.1, 1.3]}, wd_tally: {h: [.55, .75], top: [1.05, 1.25]}, wd_horns: {h: [.55, .75], top: [1.1, 1.3]}, wd_laurels: {h: [.7, .95], top: [1.15, 1.35]},      // other guilds' halls (iq-m5-276)
  wd_claw: {h: [.5, 1], top: [.9, 1.35]}, wd_blades: {h: [.5, .7], top: [1.1, 1.3]}, wd_heater: {h: [.7, .95], top: [1.2, 1.35]}, wd_shoes: {h: [.4, .55], top: [1, 1.15]},      // the trades' goods on show (iq-m5-273)
  wd_shield: {h: [.3, .6], top: [1.05, 1.3]}, wd_arms: {h: [.6, 1], top: [1.15, 1.35]}, wd_banner: {h: [.8, 1.1], top: [1.2, 1.4]}, wd_tapestry: {h: [.65, 1], top: [1.15, 1.35]},
  wd_window: {h: [.55, .8], top: [1, 1.2]}, wd_arras: {h: [.85, 1.05], top: [1.3, 1.42]}, wd_rose: {h: [.45, .65], top: [1.2, 1.35]}, wd_carveddoor: {h: [1.1, 1.3], top: [1.1, 1.25]},      /* a room's finishing touches (iq-m5-341) */
  wd_featherbed: {h: [.55, .75], top: [.85, 1.05]}, wd_hearth: {h: [1.1, 1.3], top: [1.1, 1.3]}, wd_armsrack: {h: [1.15, 1.35], top: [1.15, 1.35]}, wd_minstrel: {h: [.7, .9], top: [1.1, 1.3]}, wd_casks: {h: [.85, 1.05], top: [.85, 1.05]}, wd_hireboard: {h: [.65, .85], top: [1.05, 1.25]}, wd_herbrack: {h: [.55, .75], top: [1.15, 1.35]}, wd_sickwindow: {h: [.7, .9], top: [1.1, 1.3]}, wd_surgeon: {h: [.75, .95], top: [1.1, 1.3]}, wd_pells: {h: [1.05, 1.25], top: [1.05, 1.25]}, wd_practice: {h: [.9, 1.1], top: [1.15, 1.35]}, wd_waterbutt: {h: [.9, 1.1], top: [.9, 1.1]}, wd_chronicles: {h: [1.15, 1.35], top: [1.15, 1.35]}, wd_lectern: {h: [1.05, 1.25], top: [1.05, 1.25]}, wd_scholardesk: {h: [1.1, 1.3], top: [1.1, 1.3]}, wd_bellows: {h: [.7, .9], top: [1.15, 1.35]}, wd_finetools: {h: [.55, .75], top: [1.05, 1.25]}, wd_coalbin: {h: [.65, .85], top: [.65, .85]}, wd_oilbench: {h: [.75, .95], top: [.75, .95]}, wd_straps: {h: [.65, .85], top: [1.05, 1.25]}, wd_fitboard: {h: [.7, .9], top: [1.1, 1.3]}, wd_saints: {h: [1.05, 1.25], top: [1.15, 1.35]}, wd_votive: {h: [.9, 1.1], top: [.9, 1.1]}, wd_realmchart: {h: [.85, 1.05], top: [1.25, 1.45]}, wd_survey: {h: [.75, .95], top: [1.1, 1.3]}, wd_roadbooks: {h: [.7, .9], top: [1.05, 1.25]}, wd_watchbell: {h: [.7, .9], top: [1.15, 1.35]}, wd_irondoor: {h: [1.1, 1.3], top: [1.1, 1.3]},      /* each room's own finishing touches (the owner, 12 Dec: sim/touches.js), each at its size against a person */
  wd_rack: {h: [.4, .65], top: [1, 1.25]}, wd_xbows: {h: [.45, .7], top: [1, 1.25]}, wd_armour: {h: [.8, 1.05], top: [1.1, 1.3]}, wd_tools: {h: [.4, .65], top: [1, 1.2]}, wd_shelf: {h: [.5, .75], top: [.95, 1.15]},
  wd_map: {h: [.55, .8], top: [1.1, 1.3]}, wd_portrait: {h: [.45, .65], top: [1, 1.2]}, wd_pegs: {h: [.65, .85], top: [1, 1.2]}, wd_board: {h: [.45, .65], top: [.95, 1.15]}, wd_sconce: {h: [.3, .5], top: [.95, 1.15]},
  wd_herbs: {h: [.45, .65], top: [1.15, 1.35]}, wd_standard: {h: [1.05, 1.4], top: [1.35, 1.5]}, wd_livery: {h: [.8, 1.1], top: [1.2, 1.4]}, wd_honours: {h: [1, 1.35], top: [1.3, 1.5]}, wd_taken: {h: [.8, 1.15], top: [1.2, 1.45]}, wd_ascbanner: {h: [.95, 1.35], top: [1.3, 1.55]}, wd_asclikeness: {h: [1.2, 1.6], top: [1.3, 1.55]},
  // a place's own fittings (iq-m5-269): nets and oars hung high, a wheel and lanterns at the head, the lamps on their rail
  // by the shoulder, antlers over a door's height, a pelt stretched, panelling to a man's waist and more
  wd_net: {h: [.6, .85], top: [1.1, 1.3]}, wd_wheel: {h: [.45, .7], top: [1.05, 1.25]}, wd_lanterns: {h: [.45, .65], top: [1.1, 1.3]}, wd_oars: {h: [.75, 1], top: [1.2, 1.35]},
  wd_eeltrap: {h: [.5, .75], top: [1.05, 1.25]}, wd_reeds: {h: [.6, .85], top: [1.2, 1.35]}, wd_lamps: {h: [.3, .5], top: [.95, 1.15]}, wd_antlers: {h: [.45, .65], top: [1.2, 1.35]},
  wd_pelt: {h: [.65, .9], top: [1.15, 1.3]}, wd_panel: {h: [.7, .9], top: [.7, .9]}, wd_beam: {h: [1.25, 1.4], top: [1.3, 1.4]}, wd_hatch: {h: [.65, .8], top: [1, 1.1]}, wd_gallery: {h: [.55, .65], top: [1.4, 1.5]}};      // (the Hall of Fame's honours board, iq-m5-191: a tall board, as in old halls)
export const LIE_IN3D = ['f_bunk', 'f_cot', 'f_bedroll', 'f_massage', 'ianvil'];
/* how a model sits against its rule: a list of {what, got, want} for every measure out of range (in people; 'rule'
   when the model has none) */
export function scaleFaults(id, md){ const Z = !sizeExempt(id) && sizeOf(id), R = SCALE[id] || (Z && {h: Z}); if (!R) return [{what: 'rule', got: null, want: null}]; const out = [];
  let hz = 0; for (const s of md.solids) hz = Math.max(hz, s.bb[5]); const h = hz/PERSON, a = Math.max(md.w, md.h);
  const RH = Z ? Z.map(v => +(v/HERO_CM).toFixed(3)) : R.h.map(v => +(v*WORLD_K).toFixed(3));      // (its size in life against a hero where src/world/sizes.js has it, iq-m5-403; else the whole height in the old person: the world kept its size, iq-m5-137)
  if (h < RH[0] - 1e-6 || h > RH[1] + 1e-6) out.push({what: 'height', got: +h.toFixed(2), want: RH});
  if (R.across && (a < R.across[0] || a > R.across[1])) out.push({what: 'across', got: a, want: R.across});
  for (const k of ['bed', 'counter', 'clear', 'door', 'long', 'lie', 'seat', 'top']) if (R[k]){ const d = md.dims && md.dims[k]; if (d == null) out.push({what: k, got: null, want: R[k]}); else if (d/PERSON < R[k][0] - 1e-6 || d/PERSON > R[k][1] + 1e-6) out.push({what: k, got: +(d/PERSON).toFixed(2), want: R[k]}); }
  return out; }
/* ------------------------------------------------------------------ the realm map's scale (30 Oct) */
/* The user, 30 Oct: "the realism engine needs to look at scaling of things, like a boat vs the river it's travelling
   on ... so we get a more realistic sense of grandeur for the world." The realm map is drawn at two scales, as a good
   map is: the LAND (rivers, roads, bridges, houses and towns, ships at sea, the dungeon sites) at about a metre and a
   half to a map pixel, heights raised a little so buildings rise; the FIGURES (people, beasts, carts and coaches) at
   about five screen pixels to a metre, larger than the land so a traveller reads at a glance, but never larger than what
   they move among. Lengths and widths are map pixels (the ground: len along the way, beam across it); h, mast and the
   wall and roof heights are screen pixels. view/realmart.js draws from this table, view/realmmap.js lays the rivers,
   roads and towns by it, and the policing engine (tools/police/world.mjs realmScale) holds every rule in SCALE_RULES to
   the table and to the rivers, landings, boat routes and ferries as laid out. Cosmetic only. */
export const REALM_SCALE = {
  road: {half: 3},                                                     // a road's half width (6 wide: two carts can pass)
  river: {'the Grey': [4, 7], 'the Sallow': [4.5, 10], 'the Stair beck': [1.8, 2.6], 'the Fell beck': [1.8, 2.6], other: [4, 6.5]},   // half widths at the source and at the mouth
  ferryAt: 7,                                                          // where a river is broader (half width) a road crosses by ferry
  city: {capital: 215, port: 160, mining: 148},                        // a great city's radius on the map (view/citymap.js METRO): drawn bigger, as it is bigger to walk into
  bridge: {deck: 6},                                                   // a bridge's deck, kerb to kerb
  person: {h: 9, w: 4},                                                // the figures (screen pixels)
  horse: {h: 12, len: 9},
  wagon: {len: 9, beam: 4.6},                                          // a carter's wagon on the road
  coach: {len: 9, beam: 4.4, h: 12},                                   // the stage coach's body
  rowboat: {len: 5, beam: 2},                                          // tied up at a landing
  raft: {len: 7, beam: 4.4},                                           // a ferry's raft
  riverboat: {len: 13, beam: 3.2, mast: 13},                           // a sailing barge on the rivers
  cog: {len: 20, beam: 5.6, mast: 19},                                 // the smaller ship at sea
  carrack: {len: 30, beam: 8, mast: 27},                               // the great ship at sea
  house: {wall: [7, 9], roof: [4, 6], foot: [8, 14], city: 3},         // a town's houses on the map (city: the storey a great city's houses in its heart rise over a town's, iq-m5-087)
  // a great city's landmarks on the map (view/citymap.js METRO): their tops (screen pixels) by grandeur, the capital's
  // cathedral spire highest, then its palace, the port's lighthouse, the mining guilds' hall; all far over the houses
  landmark: {spire: 62, palace: 50, lighthouse: 40, guildhall: 32},
  // the open country's own (iq-m5-195, the lushness pass; screen pixels, a person 9): a hedge's height (a young one, a
  // grown one), a drystone wall and a wattle hurdle (under a person's waist and chest), a tower mill to its cap (twice
  // a farmhouse's ridge), the wild things to the shoulder or the crown
  lush: {hedge: [4, 5.5], wall: 3, wattle: 3.5, mill: 22, deer: 6, hare: 3, heron: 6},
  // the fen's and the Cinder Reach's working country (iq-m5-209; screen pixels, a person 9): a peat stack to a person's
  // chest or chin, a withy fence to the chest (over a wattle hurdle, under a hedge), eel traps a quarter of a person; a slag
  // tip from a person's height to half as tall again, a spoil heap under a person, a fallen headframe's leaning legs to
  // a person's height (all under a farmhouse's ridge)
  work: {peat: [3, 5], withy: 4, eeltrap: 2, slag: [9, 13], spoil: [6, 9], frame: 9}
};
/* the rules the realism engine holds the realm map to: each says what it keeps in proportion */
Object.assign(SCALE, NORTH_SCALE);
for (const [id, e] of Object.entries(MORE)) if (e.cm && !SCALE[id]) SCALE[id] = {h: e.cm.map(v => +(v/HERO_CM/WORLD_K).toFixed(3))};      /* (twice the art, 15 Dec: each new piece held to its size in life) */
export const SCALE_RULES = {
  boatInRiver: 'a riverboat sails inside its river: its beam and its offset from the middle stay within the water at every point of its run',
  boatBeam: 'a riverboat is narrower than half the river it sails on',
  rowInRiver: 'a rowing boat at a landing fits the river beside it',
  raftInRiver: 'a ferry\'s raft is narrower than the river it crosses, and its rope spans the river',
  shipOverBoat: 'a ship at sea is far bigger than a riverboat (the great ship at least twice its length), and a riverboat far bigger than a rowing boat',
  shipOverHouse: 'a great ship is longer than a town\'s biggest house',
  personHouse: 'a person stands lower than the ridge of the smallest house',
  landmarks: 'a great city\'s landmarks stand by grandeur: the capital\'s spire over its palace, over the port\'s lighthouse, over the mining guilds\' hall, all over the tallest house',
  horsePerson: 'a horse stands taller than a person, but less than half as tall again',
  lushBounds: 'a field\'s bound stands lower than a person: a hedge under head height, a drystone wall and a wattle hurdle under the waist and chest, lower than a hedge',
  lushMill: 'a tower mill out in the country stands taller than a farmhouse\'s ridge and lower than a great city\'s lowest landmark',
  fenWork: 'the fen\'s work stands lower than a person: a peat stack to the chin, a withy fence to the chest (over a hurdle, under a hedge), eel traps about a quarter of one',
  cinderWork: 'the Cinder Reach\'s old workings stand to a person\'s height or a little over: a slag tip up to half as tall again, a spoil heap and a fallen headframe no taller than one, all under a farmhouse\'s ridge',
  lushGame: 'the wild things stand lower than a person: a deer and a heron to about two thirds of one, a hare to a third',
  cartRoad: 'a wagon and a coach are narrower than the road they travel',
  cartBridge: 'a bridge\'s deck takes a wagon and a coach'
};
/* a river's half width at segment i of n points, from its source to its mouth */
export const riverHalf = (name, i, n, head) => { const [w0, w1] = REALM_SCALE.river[name] || REALM_SCALE.river.other, h = head || 0; return w0 + (w1 - w0)*Math.max(0, i - h)/Math.max(1, n - h - 2); };      // (head: the headwater's points, at the source's width)
/* the coast's line on the map (its x at a y), and the rivers as the map draws them: each from the world's course, one
   that ends short of the sea run on into it, with its widths (view/realmmap.js and the policing share these) */
export const coastLine = COAST => y => { for (let i = 1; i < COAST.length; i++){ const [x1, y1] = COAST[i - 1], [x2, y2] = COAST[i]; if (y <= y2 || i === COAST.length - 1){ const t = Math.max(0, Math.min(1, (y - y1)/(y2 - y1))); return x1 + (x2 - x1)*t; } } return COAST[0][0]; };
/* the old town's middle on the realm map for a great city with a river through it (the user's note, 30 Oct: the town you
   walk into is the town you saw on the map): on the bank the city itself has (towns.js riverSide, 's' when the river runs
   south of the old town), the whole ring about it (radius ring) clear of the river, the plaza (radius plaza) on dry
   ground. segs: the rivers' segments near the place as [x1, y1, x2, y2, half width]; wet(x, y): water on the map.
   Searched outwards from the place's node on a spiral; null when no such spot is near */
export const oldTownAt = (cx, cy, R, ring, plaza, side, segs, wet) => {
  const south = (side || 's') === 's', dist = (x, y, q) => { const dx = q[2] - q[0], dy = q[3] - q[1], l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - q[0])*dx + (y - q[1])*dy)/l2)); return Math.hypot(x - q[0] - t*dx, y - q[1] - t*dy); };
  const near = segs.filter(q => dist(cx, cy, q) < R*1.5); if (!near.length) return null;
  const ys = x => near.filter(q => (x - q[0])*(x - q[2]) <= 0 && q[0] !== q[2]).map(q => [q[1] + (q[3] - q[1])*(x - q[0])/(q[2] - q[0]), q[4]]);
  const onBank = (x, y) => { let seen = false; for (let k = 0; k < 16; k++){ const a = k/16*Math.PI*2, px = x + Math.cos(a)*ring, py = y + Math.sin(a)*ring;
      for (const [ry, w] of ys(px)){ if (Math.abs(ry - y) > R*1.2) continue; if ((south ? ry - py : py - ry) < w + 3) return false; seen = true; } } return seen; };
  const dry = (x, y) => { for (let j = 0; j <= 8; j++){ const rr = j < 8 ? plaza + 2 : 0; if (wet(x + Math.cos(j/8*Math.PI*2)*rr, y + Math.sin(j/8*Math.PI*2)*rr)) return false; } return true; };
  for (let k = 0; k < 900; k++){ const a = k*2.39996, d = k ? 4 + Math.sqrt(k)*4.5 : 0, x = cx + Math.cos(a)*d, y = cy + Math.sin(a)*d; if (onBank(x, y) && dry(x, y)) return [x, y]; }
  return null; };
/* a town's size on the realm map (its houses stand within this radius of its middle), by its kind; a great city
   (src/world/towns.js size) by REALM_SCALE.city */
export const TOWN_R = {capital: 150, port: 120, mining: 110, hold: 82, stilt: 86, town: 58, village: 34};
export const townR = (P, TS) => (TS && TS.size && REALM_SCALE.city[P.kind]) || TOWN_R[P.kind] || 40;
/* where the realm map lays a town with a river through it (round 6, 31 Oct: the map and the town agree): its middle
   moved off its map point so the main bridge (towns.js riverAt, from the square's middle as a share of the town's half
   width) stands where the place's map point stands, on the river; a river along the edge keeps to the edge. The
   capital keeps its own (its old town by oldTownAt). Null for a town with no river */
export const townOnMap = (P, TS, node) => { if (!TS || !TS.riverAt || P.kind === 'capital') return null; const R = townR(P, TS), cl = q => Math.max(-.95, Math.min(.95, q));
  return [node[0] - cl(TS.riverAt[0])*R, node[1] - cl(TS.riverAt[1])*R]; };
/* a river's course between its waypoints (the user's note, 12 Dec: "does it also fix the straight line rivers"; his rule:
   no environmental asset is ever straight cut): a smooth curve through every waypoint (Catmull-Rom, so a landing, a
   ford or a town's bridge stays on its own point and no corner shows there), swinging out into bends between them, the
   longer the reach the more bends and the wider the swing, each river and reach by its own phase. A bend fades to
   nothing at each waypoint (sin squared) so the course meets it straight on; near a landing's place (the river's calm,
   sim/world.js) the swing is held small, none within calm of its reach, so the river keeps the line the town itself
   was laid along. was: how many points were put before the river's old
   source, so every bend below it stays as it was. step: the length of the
   short straight pieces the curve is drawn with. Pure geometry: the same on every machine and every save, and travel
   still reckons a boat's hours along the world's waypoints (sim/travel.js), so no journey's hours move */
export const MEANDER = {step: 16, amp: 32, share: .1, wave: 125, calm: .45};
const mhash = (s, i) => { let h = 2166136261 ^ i*374761393; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
export const meanderCourse = (name, P, calmAt, keep, was = 0) => { const out = [P[0].slice()], src = [], n = P.length, M = MEANDER, base = [], offs = [], nrm = [];
  for (let i = 0; i + 1 < n; i++){ const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)], dx = p2[0] - p1[0], dy = p2[1] - p1[1], L = Math.hypot(dx, dy) || 1;
    const k = Math.max(2, Math.ceil(L/M.step)), b = Math.max(1, Math.round(L/M.wave)), A = Math.min(M.amp, L*M.share)*(mhash(name, (i - was)*7 + 1) < .5 ? -1 : 1), A2 = A*(.25 + mhash(name, (i - was)*7 + 2)*.25), nx = -dy/L, ny = dx/L;
    for (let j = 1; j <= k; j++){ const t = j/k, t2 = t*t, t3 = t2*t;
      const cr = q => .5*(2*p1[q] + (p2[q] - p0[q])*t + (2*p0[q] - 5*p1[q] + 4*p2[q] - p3[q])*t2 + (3*p1[q] - p0[q] - 3*p2[q] + p3[q])*t3);
      const lx = p1[0] + dx*t, ly = p1[1] + dy*t, c = calmAt ? calmAt(lx, ly) : 1;      // (where the river is calm it keeps its old ruled line exactly: a bridge or a landing there stands as it stood)
      let x = lx + (cr(0) - lx)*c, y = ly + (cr(1) - ly)*c, off = 0; if (j < k){ const env = Math.sin(Math.PI*t)**2; off = (A*Math.sin(Math.PI*b*t) + A2*Math.sin(Math.PI*(b + 1)*t))*env*c; }
      else { x = p2[0]; y = p2[1]; }
      base.push([x, y]); offs.push(off); nrm.push([nx, ny]); src.push(i); } }
  /* a bend never swings the water onto a dungeon's picture or a hut beside the river (keep: [x, y, r] the ground to
     leave dry): the swing is cut back where it would, then eased along the course so the cut leaves no kink */
  if (keep && keep.length){ for (let q = 0; q < offs.length; q++){ const [bx, by] = base[q], [ux, uy] = nrm[q];
      for (const [kx, ky, r] of keep){ if (Math.abs(bx - kx) > r + 40 || Math.abs(by - ky) > r + 40) continue; for (let h = 0; h < 6 && Math.hypot(bx + ux*offs[q] - kx, by + uy*offs[q] - ky) < r; h++) offs[q] *= .5; } }
    for (let it = 0; it < 4; it++){ const o = offs.slice(); for (let q = 1; q + 1 < offs.length; q++) offs[q] = Math.sign(o[q])*Math.min(Math.abs(o[q]), Math.abs((o[q - 1] + 2*o[q] + o[q + 1])/4)) || 0; } }
  for (let q = 0; q < base.length; q++) out.push([base[q][0] + nrm[q][0]*offs[q], base[q][1] + nrm[q][1]*offs[q]]);
  src.push(n - 2); return {pts: out, src}; };
/* a river's half width at the i-th piece of its drawn course: the width of the world's reach that piece lies on, as
   before the bends (so every bridge, ford and ferry keeps its width) */
export const riverHalfAt = (rv, i) => riverHalf(rv.name, rv.src ? rv.src[Math.max(0, Math.min(rv.src.length - 1, i))] : i, rv.n0 || rv.pts.length, rv.head);
export const realmRivers = (rivers, coastAt, mapH, calmAt) => rivers.map(rv => { const [w0, w1] = REALM_SCALE.river[rv.name] || REALM_SCALE.river.other, pts = rv.pts.map(p => p.slice()), [lx, ly] = pts[pts.length - 1];
  if (ly < mapH - 4 && lx > coastAt(ly) - 400 && lx < coastAt(ly) + 40) pts.push([coastAt(ly + 10) + 70, ly + 10]);
  const C = meanderCourse(rv.name, pts, calmAt || ((x, y) => { let c = 1; for (const [qx, qy, r] of rv.calm || []){ const d = Math.hypot(x - qx, y - qy); if (d < r) c = Math.min(c, Math.max(0, (d - r*MEANDER.calm)/(r*(1 - MEANDER.calm)))**2); } return c; }), rv.keep, rv.was);
  return {name: rv.name, landings: rv.landings, head: rv.head || 0, pts: C.pts, src: C.src, n0: pts.length, way: pts, w0, w1, w: w1}; });
