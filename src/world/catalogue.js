import { PLACE_SIGS } from '../sim/newplaces.js';
import { NORTH_PROPS } from '../view/northprops.js';
import { LONG_IDS } from '../view/longprops.js';
import { DUN_LONG } from '../view/dunlong.js';
import { MORE } from './more/index.js';      /* (twice the art, 15 Dec: every zone's new pieces) */      /* (the dungeons' pieces whole, R1) */      /* (furniture that spans cells, U9 in R1) */      // the north's own props (M6.7)      // the north's places (M6.7, iq-m5-352)
/* The World Builder engine's catalogue (iq-m5-034, the user, 29 Oct: "a world builder engine, which governs the
   creation of (new) environmental assets like buildings, decor, nature, and everything in between, and how and where
   it is placed"). One entry per asset: what it is, how each view draws it, the ground it takes, whether it blocks the
   way (and whether the sim counts it), the light it gives, where it belongs and how it is spaced. It is the one truth
   for solidity, light and footprints: the dungeon floors, the road scenes and the hall grid (sim) and the towns, the
   hall's dressing and the realm map (views) all read it, so a bench is a bench everywhere. No DOM here: the sim imports
   it. The placer (src/world/place.js) builds through it; the rules (src/world/rules.js) say where things go.

   An entry: {id, g group, k art kind, art (the name the renderer knows, when not the id), b block, foot [w, h], turn
   (variants from this one on are turned a quarter: the footprint swaps), light {k, z, sched, street}, low (drawn into
   the ground: no one is hidden behind it), tree (a crown that wants room: its radius in cells), bush, biomes (the
   countries it grows or stands in), aff (where it belongs), search/after (searched in a dungeon), space (the least
   distance to another of its kind), cond (has burned and ruined looks), season (has seasonal looks), life (what people
   do with it), unused (made but kept back on purpose: why)}.
   Groups: building, furniture, street, decor, nature, water, animal, home (an animal's), wall (a wall piece), decal,
   ground (ground art), vehicle, light, set (a set piece), trap.
   Blocks: solid (nobody passes), soft (walked over: weeds, a bedroll, coins), walk (walked under or through: a gate). */

const C = {};
const def = (k, g, list, base) => { for (const raw of list.trim().split(/\s+/)){ const [id, art] = raw.split('='); C[id] = Object.assign({id, k, g, b: 'solid'}, base || {}, art ? {art} : {}); } };
const set = (id, o) => { if (!C[id]) throw new Error('catalogue: no ' + id); Object.assign(C[id], o); };
const LIGHT = {candle: {k: 'candle', z: 26, sched: 'always'}, lamp: {k: 'lamp', z: 34, sched: 'dusk', street: true}, hearth: {k: 'hearth', z: 10, sched: 'always'}, fire: {k: 'fire', z: 20, sched: 'always'},
  campfire: {k: 'fire', z: 8, sched: 'always'}, beacon: {k: 'fire', z: 104, sched: 'dusk'}, lantern: {k: 'lamp', z: 40, sched: 'dusk', street: true}, lamp3d: {k: 'lamp', z: 37, sched: 'dusk', street: true}, oven: {k: 'hearth', z: 12, sched: 'day'}, shrine: {k: 'candle', z: 6, sched: 'always'}};

/* ------------------------------------------------------------------ sprites (assets/atlas.png, tools/art/*.py) */
// a dungeon's and a hall's furniture
def('sprite', 'furniture', `f_sarc f_coffin f_bookcase_l f_bookcase_r f_desk f_lectern f_altar f_bunk f_table f_barrels f_sacks f_rack f_skulls f_candelabra
  icrate istand ianvil statue brazier ipillar f_pillar_broken f_cage f_rack_rust f_beam f_candles f_sarc_broken f_banner_torn f_brazier_stone f_stalag
  f_throne f_dummy f_butt f_hearth f_planter f_kegs f_maptable f_globe f_cot f_apothecary f_basin f_bandages f_screen f_stove f_sauna_bench f_tub f_towels f_massage
  f_brokentable f_crate_broken f_scaffold f_woodpile f_cart f_fence_u f_fence_v f_standard f_hay f_fountain f_well f_lamp f_sarc_open f_coffin_open
  ichest iforge itable0 itable1 itomb pedestal f_rubble_heap=f_rubble f_cache f_cache_open`);
// a grand dungeon's set pieces (iq-m5-126, tools/art/grand126.py): an ossuary's charnel heap, ore heaped in a forge or a mine's gallery, a smith's quench tub
def('sprite', 'furniture', 'f_bonepile f_orepile f_quench');
def('sprite', 'furniture', `f_urn f_urn_s f_urn_broken f_urn_s_broken f_dead f_dead_looted f_gold f_stool f_bones f_shackles f_web f_bedroll f_bucket f_rubble
  f_weeds f_weeds2 f_flowers f_fern f_spa_bucket f_spa_candles candles f_bench`, {b: 'soft'});
for (const id of ['f_weeds', 'f_weeds2', 'f_flowers', 'f_fern']) C[id].g = 'nature';
// the dungeon's searchables (sim/run.js searches them; what they look like afterwards)
for (const [id, s, a] of [['f_sarc', 'tomb', 'f_sarc_open'], ['f_coffin', 'coffin', 'f_coffin_open'], ['f_urn', 'urn', 'f_urn_broken'], ['f_urn_s', 'urn', 'f_urn_s_broken'], ['f_dead', 'dead', 'f_dead_looted'],
  ['f_gold', 'gold', 'gone'], ['f_bookcase_l', 'books'], ['f_bookcase_r', 'books'], ['f_desk', 'desk'], ['f_lectern', 'books'], ['f_altar', 'altar'], ['f_bunk', 'bunk'], ['f_barrels', 'barrel'],
  ['f_sacks', 'sacks'], ['f_rack', 'rack'], ['icrate', 'crate', 'f_crate_broken'], ['istand', 'stand']]) set(id, a ? {search: s, after: a} : {search: s});
// the dungeon puzzles' pieces (iq-m5-057), drawn by hand in view/puzzleart.js: a wall lever, a sluice wheel, a strongbox
def('pz', 'furniture', 'pz_lever pz_sluice pz_stash pz_stash_open pz_lamp pz_weight', {b: 'soft'});
set('pz_stash', {search: 'stash', after: 'pz_stash_open'});
set('f_rubble', {g: 'decor'}); set('f_rubble_heap', {g: 'decor'});        // loose stones are walked over; a heap of fallen masonry in a crypt is not
// the lights among them
for (const id of ['f_candelabra', 'f_candles', 'candles', 'f_spa_candles']) set(id, {light: LIGHT.candle});
for (const id of ['brazier', 'f_brazier_stone']) set(id, {light: LIGHT.fire, g: 'light'});
for (const id of ['f_hearth', 'f_stove']) set(id, {light: LIGHT.hearth});
set('f_lamp', {light: LIGHT.lamp, g: 'street', space: 4, solo: true}); for (const id of ['f_well', 'f_fountain', 'f_throne']) set(id, {solo: true}); set('f_spa_candles', {light: Object.assign({}, LIGHT.candle, {z: 6})}); set('candles', {light: Object.assign({}, LIGHT.candle, {z: 8})});
// the street's and the yard's things
def('sprite', 'street', `f_washline f_sign f_bollard f_stall_r f_stall_g f_stall_b f_stall_y f_cityflag f_minehead f_orecart f_wagon f_cookfire`);
for (const id of ['f_stall_r', 'f_stall_g', 'f_stall_b', 'f_stall_y']) set(id, {cond: true, aff: ['square', 'market', 'docks']});
set('f_cookfire', {light: LIGHT.campfire}); set('f_wagon', {g: 'vehicle'}); set('f_sign', {solo: true});
def('sprite', 'light', 'campfire', {light: LIGHT.campfire});
def('sprite', 'water', 'f_boat f_ship', {b: 'walk', water: true});
// nature: trees, undergrowth and rocks (tools/art/flora.py), by the countries they grow in
const TREE_SPRITES = {f_pine_snow: ['snow'], f_birch_snow: ['snow'], f_spruce: ['snow', 'hills', 'wood'], f_pine: ['snow', 'hills', 'wood'], f_charred: ['ash'], f_deadtree: ['ash', 'fen'],
  f_willow: ['fen'], f_birch: ['fen', 'hills', 'wood'], f_tree2: ['fen', 'hills', 'wood', 'field', 'weald', 'alpine'], f_oak: ['hills', 'field', 'wood', 'weald'], f_poplar: ['field', 'wood'], f_tree: ['field', 'wood', 'weald', 'alpine'],
  f_autumn: ['field', 'wood'], f_autumn2: ['field', 'wood'], f_sapling: ['hills', 'field', 'wood']};
for (const [id, biomes] of Object.entries(TREE_SPRITES)) def('sprite', 'nature', id, {tree: 1, biomes, season: true});
const UNDER_SPRITES = {f_rock_snow: [['snow'], 1], f_rocks: [['snow', 'ash', 'hills', 'field', 'wood', 'fen'], 1], f_log: [['snow', 'fen', 'wood', 'hills'], 1], f_deadbush: [['snow', 'ash'], 0], boulder: [['ash', 'hills', 'snow', 'wood', 'field', 'fen'], 1],
  f_reeds: [['fen', 'wood', 'field', 'hills', 'snow'], 0], f_tallgrass: [['fen', 'hills', 'field', 'wood', 'alpine', 'weald'], 0], f_shrooms: [['fen', 'wood', 'weald'], 0], f_rock_moss: [['fen', 'hills', 'wood', 'field', 'weald'], 1], f_bracken: [['hills', 'wood', 'weald'], 0],
  f_bush: [['hills', 'field', 'wood'], 0], f_bush_berry: [['wood'], 0], f_bush_flower: [['field', 'wood'], 0], f_stump: [['wood', 'ash', 'field', 'hills'], 1]};
for (const [id, [biomes, solid]] of Object.entries(UNDER_SPRITES)) def('sprite', 'nature', id, {b: solid ? 'solid' : 'soft', biomes, bush: /^f_(bush|bush_berry|bush_flower|bracken|tallgrass)$/.test(id) || undefined});
set('f_fern', {bush: true, biomes: ['wood', 'fen', 'hills']}); set('f_reeds', {aff: ['water', 'fen'], wet: true});        /* reeds grow in the shallows as well as on the bank */
set('f_weeds2', {biomes: ['field', 'wood', 'hills', 'fen']});
// animals that stand about (a hen pecking); animal homes are models
// animals walk (view/citymap.js, view/hallmap.js) and live round their homes (coops, kennels): none is placed standing still
def('walker', 'animal', 'a_hen a_chicken a_dog a_cat a_horse a_horse_b a_horse_c', {b: 'soft', life: {walks: true}});

/* ------------------------------------------------------------------ 3D models (src/view/propart.js) */
const M = (g, list, base) => def('model', g, list, base);
M('street', 'fountain_grand fountain fountain_small buttercross cross pillory gallows monument statue_small well pump trough noticeboard signpost milestone innsign shrine stonebench lamp lamppost doorlantern bench settle stall booth marketcart');
M('vehicle', 'handcart haywain wagon cartgo coachgo destrier');
M('street', 'crane cargo barrelstack cratestack rainbarrel planter pot barrow firewood woodstack haystack sacks crate washline bollard orecart baskets');
M('street', 'slagheap chainwinch'); set('chainwinch', {turn: 4}); set('slagheap', {foot: [2, 2]});
// the fen's and the Cinder Reach's working country round their towns and in their road scenes (iq-m5-209: view/outskirts209.js,
// sim/scene.js sceneDress): peat stacks, a peat bank with its turves footed to dry, withy fences; spoil heaps, an old adit, a fallen headframe
M('street', 'peatstack peatbank spoilheap oldadit fallenframe'); M('wall', 'withyfence');
set('peatstack', {aff: ['fen', 'yard'], biomes: ['fen'], space: 1.5}); set('peatbank', {aff: ['fen'], biomes: ['fen'], foot: [2, 1], turn: 4}); set('withyfence', {aff: ['fen'], biomes: ['fen'], turn: 4});
set('spoilheap', {aff: ['mine', 'working'], biomes: ['ash'], foot: [2, 2]}); set('oldadit', {aff: ['working'], biomes: ['ash'], foot: [2, 2], solo: true}); set('fallenframe', {aff: ['working'], biomes: ['ash'], foot: [2, 2], solo: true});      // a mining and forge town's industry (iq-m5-145: view/citymap.js industry)
M('home', 'dovecote beehives kennel coop');
M('building', 'privy shed tower windmill tent lychgate lighthouse holdtower');
M('wall', 'hedge hedgetall wall_lo wall_post fence paling wall_hi');      // (wall_hi: the Quarter's walls raised, iq-m5-276)
M('decor', 'grave flowerbed topiary column hallcolumn chandelier greathearth strongbox counter oven breadrack dressform clothtable spapool hotspring longtable');
M('furniture', 'weaponrack armourstand target dummy bannerpole ringrope anvil grindstone hitchrail');
/* long tables for a feast (iq-m5-320, view/propart.js feastTable): one board of 2 to 8 cells and its benches the same
   length, and the high table across the head of a great hall; built along x and turned a quarter to run along y (v >= 4,
   or faced); placed by view/feasthall.js (the Guild Quarter's great hall and mess hall) and view/citymap.js commonRoom */
const FEAST_IDS = []; for (let n = 2; n <= 8; n++) FEAST_IDS.push('feasttable' + n, 'feastbench' + n); for (let n = 2; n <= 8; n++) FEAST_IDS.push('hightable' + n);
M('furniture', FEAST_IDS.join(' ')); for (const id of FEAST_IDS) set(id, {foot: [+id.match(/\d+$/)[0], 1], turn: 4});
/* furniture that spans cells (U9 in R1, view/longprops.js): benches, pews, logs, counters, desks, shelves, racks and benches
   to work at, 2 to 4 cells long, one piece each, laid by the placer's longest fit (world/place.js longRun) */
M('furniture', LONG_IDS.join(' ')); for (const id of LONG_IDS) set(id, {foot: [+id.match(/\d+$/)[0], 1], turn: 4});
/* the dungeons' own (R1, view/gateart.js, trapart.js, dunlong.js): a puzzle's gate across its passage, the traps as
   mechanisms, the pieces whole across their footprints; laid by sim/dungeon.js bigPut and drawn by view/world.js */
const GATE_IDS = ['gate2', 'gate3', 'gate4', 'gate5', 'gate6'], TRAP_IDS = ['trapspikes', 'trapblade', 'trapdarts'];
M('set', GATE_IDS.concat(TRAP_IDS).join(' ')); for (const id of GATE_IDS) set(id, {foot: [+id.slice(4), 1], turn: 4, aff: ['dungeon']}); for (const id of TRAP_IDS) set(id, {aff: ['dungeon']});
const DOOR_IDS = {door2: [2, 1], door3: [3, 1], door4: [4, 1], doorleaf: [1, 2]}; M('set', Object.keys(DOOR_IDS).concat('dunchest').join(' ')); for (const id in DOOR_IDS) set(id, {foot: DOOR_IDS[id], turn: 4, b: 'walk', aff: ['dungeon']}); set('dunchest', {turn: 4, aff: ['dungeon']});      // a room's doorway, the vault's chest (view/doorart.js, world growth 3)
M('furniture', DUN_LONG.join(' ')); const DUN_FOOT = {sarcophagus: [2, 1], altar2: [2, 1], greatforge: [2, 2], statueplinth: [1, 1], dais3: [3, 2], dais4: [4, 2], boneshelf2: [2, 1], boneshelf3: [3, 1], boneshelf4: [4, 1], fallen: [2, 2]};
for (const id of DUN_LONG) set(id, {foot: DUN_FOOT[id], turn: 4, aff: ['dungeon']});
M('nature', 'oak birch willow poplar autumntree blossomtree fir yew fruittree');
// the signatures' furniture (iq-m5-042): the night fish market's slabs, the eel weirs' traps and the weirs in the water,
// the archive's cabinet of curiosities
M('street', 'fishslab eeltrap'); M('water', 'weir', {water: true}); M('furniture', 'curio_cabinet');
set('fishslab', {aff: ['fishhall', 'docks', 'market'], life: {trade: 'fish'}}); set('eeltrap', {aff: ['weirs', 'docks']}); set('weir', {aff: ['weirs'], low: false});
set('curio_cabinet', {aff: ['archive'], solo: true, light: Object.assign({}, LIGHT.candle, {z: 44})});      // its candle lights the shelves
// the places' own scenes (iq-m5-043): the deep seam's pit props and headframe, the hunt lodge's game pole, the tiltyard's
// barrier, stands and the heralds' board of champions
M('furniture', 'pitprop gamepole tiltrail stand grandstand heraldboard kingstand heraldbox'); M('furniture', 'tollchain tollbooth tollboard weddingarch'); set('tollchain', {foot: [1, 4]}); set('tollbooth', {foot: [2, 2]}); set('tollboard', {foot: [2, 1]}); set('weddingarch', {foot: [1, 2]}); /* (a road scene's toll chain and a wedding's arch, iq-m5-116) */ M('building', 'headframe minehead');      // (minehead: a mine's shaft head, the old f_minehead in 3D outdoors, iq-m5-085)
set('pitprop', {aff: ['pithead', 'mine', 'gallery'], light: {k: 'lamp', z: 22, sched: 'always'}}); set('gamepole', {aff: ['lodge', 'camp']}); set('tiltrail', {aff: ['tiltyard']});
set('stand', {aff: ['tiltyard', 'arena'], foot: [3, 2]}); set('grandstand', {aff: ['tiltyard'], foot: [5, 3], solo: true});      /* (the tourney's lists, iq-m5-404) */ set('heraldboard', {aff: ['tiltyard'], foot: [2, 1], solo: true}); set('kingstand', {aff: ['tiltyard'], foot: [6, 4], solo: true}); set('heraldbox', {aff: ['tiltyard'], foot: [3, 2], solo: true});      /* (the tourney ground's King's stand and herald's box, iq-m5-408) */ set('headframe', {aff: ['pithead', 'mine'], foot: [3, 3], solo: true});
// the second batch (iq-m5-047): a ship's hull on the stocks (or afloat once launched), a rowing boat drawn up on the shore
// (the regatta's and the lifeboat), a charcoal clamp smoking by the burners' bothy, a barrow on the downs behind the mill
M('vehicle', 'hull skiff'); M('set', 'clamp'); M('nature', 'barrowmound');
set('hull', {aff: ['shipwrights', 'shipyard', 'docks'], foot: [4, 2], solo: true}); set('skiff', {aff: ['boathouse', 'lifeboathouse', 'docks', 'water'], foot: [2, 1]});
set('clamp', {aff: ['bothy'], foot: [2, 2], light: {k: 'hearth', z: 16, sched: 'always'}}); set('barrowmound', {aff: ['watchhut'], foot: [3, 2]});      // (a clamp's vent glows a little through the night)
// round 6 (31 Oct): a town's bridge, built a cell at a time down each side of its deck (view/citymap.js bridges); the
// new districts' things outside: the bellfoundry's bell in its frame, the tannery's hides on their racks
M('wall', 'bridgewall'); set('bridgewall', {aff: ['bridge', 'river']});
// the waterside (iq-m5-143, the user's point 20): a fisher's net drying on its rack, wicker creels stacked, an open boathouse
// over a slip with its boat, a fen punt; the pick of a shop's goods on show (point 8): a plinth, a stand, a glazed case
M('street', 'netrack creels'); M('vehicle', 'punt'); M('building', 'boatshed'); M('furniture', 'plinth showstand showcase');
// the trophy hall's pieces modelled in the room's own angle (iq-m5-337b, view/trophy3d.js): hung on a wall or stood in its
// middle by the hall view's trophy placing (view/trophyplace.js), never by the placer at large
M('furniture', 'trophyboard trophyroundel trophyplaque trophygreat trophycase trophystand shardcase trophyplinth trophyrack trophychest', {aff: ['trophy']});
for (const id of ['trophyboard', 'trophyroundel', 'trophyplaque', 'trophygreat']) set(id, {hung: true});      /* (hung on a wall: its shadow cast down the wall by view/trophy3d.js, never on a floor) */
set('netrack', {aff: ['docks', 'water', 'weirs'], foot: [2, 1]}); set('creels', {aff: ['docks', 'water', 'weirs'], wet: true}); set('punt', {aff: ['water', 'weirs', 'docks'], foot: [2, 1], wet: true});
M('street', 'mooring'); set('mooring', {aff: ['docks', 'water', 'river']});      // (a post or a stone at the water's edge, a boat's line made fast to it, iq-m5-195)
set('skiff', {wet: true}); set('eeltrap', {wet: true});      // (a boat afloat or drawn up, a trap or a creel sunk at the stilts or stacked on the shore)
set('boatshed', {aff: ['docks', 'water'], foot: [3, 3], solo: true}); set('plinth', {aff: ['market', 'armoury', 'forge', 'arms', 'jeweller', 'tradepost']}); set('showstand', {aff: ['market', 'armoury', 'forge', 'arms', 'smithy']}); set('showcase', {aff: ['market', 'jeweller', 'tradepost', 'armoury']});
// a road scene's crossings (iq-m5-146, the user, 7 Nov: "the bridge is just some plank"): a ferry's landing stage on its
// piles (look 1: its rope post on the other side, so both posts stand upstream once the far one is turned), a washed-out
// bridge's stub at each bank, and the ferry boat itself (drawn where the 'ferry' beat has it, view/crossart.js)
M('nature', 'reeds'); set('reeds', {aff: ['water', 'fen'], wet: true, b: 'soft'});      // (the bank's reeds in 3D, drawn for f_reeds outdoors)
M('set', 'landing bridgestub', {b: 'walk', bank: true}); set('landing', {aff: ['ferry', 'river'], foot: [2, 2]}); set('bridgestub', {aff: ['bridge', 'river'], foot: [2, 2]});      // (bank: half on the bank, half out over the water; walked onto, never in the way)
M('vehicle', 'ferryboat'); set('ferryboat', {aff: ['ferry', 'water'], foot: [3, 2], afloat: true}); set('skiff', {afloat: true}); set('hull', {afloat: true});
// the crossings' proposals of iq-m5-146, built (iq-m5-216; the user: yes to all four): the ferryman's hut by a landing and
// the bell on its frame the Company rings to call him over (the near one drawn rung by view/crossart.js), a ford's depth
// post standing in the water by the stones and a wayside cross on the bank, and the washed-out bridge mended a week on
// (the work in the stream while it is mended, then the new span between the mended stubs, the timber at the bank)
M('building', 'ferryhut'); set('ferryhut', {aff: ['ferry', 'river'], foot: [2, 2], solo: true});
M('street', 'ferrybell waycross banktimber'); set('ferrybell', {aff: ['ferry'], b: 'solid'}); set('waycross', {aff: ['ford', 'road', 'crossroads'], solo: true}); set('banktimber', {aff: ['bridge', 'works'], foot: [2, 1]});
M('street', 'depthpost'); set('depthpost', {aff: ['ford', 'river'], wet: true});      // (stands in the water: placed by the ford, src/sim/scene.js)
M('set', 'bridgedeck bridgework', {b: 'walk', bank: true}); set('bridgedeck', {aff: ['bridge', 'river'], foot: [1, 2]}); set('bridgework', {aff: ['bridge', 'river'], foot: [1, 2], b: 'solid'});
// Gull Rock (iq-m5-189, sm-island-run): the fishing smack that takes the Company over (drawn where the 'ferry' beat has
// it, view/crossart.js), the grey seals hauled out on the island's rocks, the wreck on its reef, the hermit's beehive cell
M('vehicle', 'gullsmack'); set('gullsmack', {aff: ['sea', 'docks', 'water'], foot: [4, 2], afloat: true});
// the water's own scenes (iq-m5-256, sim/deckmap.js): the hull round a riverboat's or a ship's deck (drawn by view/deckart.js,
// its two looks either side of the people on deck), the masts stepped through the deck, the master's deckhouse aft
M('vehicle', 'riverboat shipdeck'); set('riverboat', {aff: ['river', 'water'], foot: [15, 4], afloat: true}); set('shipdeck', {aff: ['sea', 'water'], foot: [20, 5], afloat: true});
M('set', 'mast deckhouse'); set('mast', {aff: ['deck']}); set('deckhouse', {aff: ['deck'], foot: [2, 2]});
M('animal', 'seal'); set('seal', {aff: ['sea', 'shore'], foot: [2, 1]}); M('set', 'wreck'); set('wreck', {aff: ['sea', 'shore'], foot: [4, 2], solo: true});
M('nature', 'seacave'); set('seacave', {aff: ['shore', 'sea'], foot: [3, 2], solo: true});
M('building', 'hermitcell'); set('hermitcell', {aff: ['shore', 'shrine'], foot: [2, 2], solo: true});
M('street', 'bellframe hiderack'); set('bellframe', {aff: ['bellfoundry']}); set('hiderack', {aff: ['tannery']});
// the new country (iq-m5-187, the epic quests' E3; src/view/propart.js): the havens and the ways of the High Fells, the
// Mattock Kings' halls under the mountains, the Wealdkin's city, and the three countries' nature (src/world/rules.js
// NATURE alpine, glacier, weald). The bellframe's great look (8 on) is the Brothers' frame on Whitecrown's ridge
M('building', 'stormhut shieling treehall'); set('stormhut', {aff: ['haven', 'pass', 'camp'], foot: [2, 2], solo: true, biomes: ['alpine', 'glacier', 'snow']}); set('shieling', {aff: ['haven', 'meadow', 'camp'], foot: [2, 2], biomes: ['alpine']});
set('treehall', {aff: ['weald', 'tiers', 'haven'], foot: [3, 3], light: {k: 'lamp', z: 66, sched: 'dusk', street: true}});
M('set', 'ropebridge chainpath walkway'); set('ropebridge', {b: 'walk', aff: ['gorge', 'river', 'pass'], foot: [3, 1], turn: 4}); set('chainpath', {aff: ['cliff', 'pass'], turn: 4}); set('walkway', {b: 'walk', aff: ['weald', 'tiers'], turn: 4, aloft: true});      // (aloft: hung between the great trees, its shadow far below: no contact shadow wanted, iq-m5-216)
M('decor', 'minepillar lampniche'); set('minepillar', {aff: ['deep', 'hall'], foot: [2, 2], opaque: true}); set('lampniche', {aff: ['deep', 'hall', 'wall'], light: {k: 'lamp', z: 20, sched: 'always'}, space: 3});
M('vehicle', 'oreboat'); set('oreboat', {aff: ['water', 'deep'], foot: [3, 1], turn: 4, afloat: true, wet: true});
M('set', 'bellows'); set('bellows', {aff: ['forge', 'deep', 'water'], foot: [3, 2], solo: true});
M('light', 'lanternpost'); set('lanternpost', {aff: ['weald', 'tiers', 'lane', 'square'], light: {k: 'lamp', z: 38, sched: 'dusk', street: true}, space: 3});
M('decor', 'cairn'); set('cairn', {aff: ['pass', 'summit', 'trail'], biomes: ['alpine', 'glacier', 'snow', 'hills']});
M('nature', 'gianttree larch krummholz juniper'); set('gianttree', {foot: [4, 4], tree: 3, biomes: ['weald'], aff: ['weald', 'tiers']}); set('larch', {tree: 1, biomes: ['alpine', 'snow', 'hills'], season: true});
set('krummholz', {foot: [2, 1], biomes: ['alpine', 'glacier'], bush: true}); set('juniper', {b: 'soft', biomes: ['alpine', 'hills'], bush: true});
M('nature', 'fieldrock', {b: 'soft', aff: ['hills', 'snow', 'ash', 'field', 'wood', 'fen']});
M('nature', 'meadow scree drift windcrust fern foxglove wildflower weedclump', {b: 'soft'}); for (const id of ['meadow', 'scree']) set(id, {biomes: ['alpine']}); for (const id of ['drift', 'windcrust']) set(id, {biomes: ['glacier', 'snow']}); for (const id of ['fern', 'foxglove']) set(id, {biomes: ['weald', 'wood'], bush: true});
M('nature', 'serac crevasse cornice icefall buttress nurselog waterfall'); for (const [id, w, h] of [['serac', 2, 2], ['crevasse', 2, 1], ['cornice', 2, 1], ['icefall', 2, 2], ['buttress', 2, 2], ['nurselog', 3, 1], ['waterfall', 3, 2]]) set(id, {foot: [w, h]});
for (const id of ['serac', 'crevasse', 'cornice', 'icefall']) set(id, {biomes: ['glacier']}); for (const id of ['buttress', 'nurselog']) set(id, {biomes: ['weald']}); set('waterfall', {aff: ['falls', 'river', 'weald'], solo: true});      // (on the bank, its falls pouring into the water below its front)
for (const id of ['crevasse', 'cornice', 'nurselog']) set(id, {turn: 4});
// the great beasts' spoor on their battlefields (iq-m5-277, sim/battlefield.js SPOOR): what each kind leaves where it lies up
M('nature', 'wallow wolfden shedskin mammothbed eyrie stagring ashvent hoard charbones pyrenest scorchperch burnfeather hornscrape tuskrest stormtree serpentrock gibbetroost denmouth clawtrunk eggclutch shellscrape cocoons'); for (const [id, w, h] of [['gibbetroost', 2, 2], ['denmouth', 2, 2], ['eggclutch', 2, 1], ['shellscrape', 2, 1], ['pyrenest', 2, 2], ['wallow', 2, 2], ['wolfden', 2, 2], ['shedskin', 3, 1], ['mammothbed', 2, 2], ['eyrie', 2, 2], ['stagring', 2, 2], ['hoard', 2, 2], ['charbones', 2, 1], ['hornscrape', 2, 2], ['tuskrest', 2, 2], ['stormtree', 2, 2], ['serpentrock', 2, 2]]) set(id, {foot: [w, h], aff: ['battlefield']});
set('ashvent', {aff: ['battlefield'], light: {k: 'fire', z: 5, sched: 'always'}}); set('pyrenest', {aff: ['battlefield'], light: {k: 'fire', z: 3, sched: 'always'}}); for (const id of ['shedskin', 'charbones']) set(id, {turn: 4});
// (iq-m5-049b: each district building made unmistakable: the glassworks' cone kiln, the bellfoundry's casting pit and
// chimney stack, the assay house's strongroom tower, the chandler's yard under its awning, the ropewalk's bays, the
// tannery's vats, the mead hall's fire pit)
M('building', 'kiln stack strongtower');
/* the guild's town works in the town's own style (iq-m5-341): a well, a fountain, a watchtower (and a gatehouse's towers),
   a statue, the plaque that names the guild; v the country (src/world/identity.js fitKey), the World Builder's choice */
M('street', 'townwell townfount townstatue worksplaque'); M('building', 'towntower');
for (const [id, w, h] of [['townwell', 1, 1], ['townfount', 2, 2], ['towntower', 3, 3], ['townstatue', 2, 2], ['worksplaque', 1, 1]]) set(id, {foot: [w, h]});
for (const id of ['townwell', 'townfount', 'towntower', 'townstatue']) set(id, {solo: true}); set('towntower', {light: LIGHT.beacon}); set('kiln', {aff: ['glassworks'], foot: [3, 3], solo: true}); set('stack', {aff: ['bellfoundry'], solo: true}); set('strongtower', {aff: ['assayhouse'], foot: [2, 2], solo: true});
M('set', 'castpit shipgoods'); set('castpit', {aff: ['bellfoundry'], foot: [2, 2], solo: true}); set('shipgoods', {aff: ['chandlery'], foot: [3, 2], turn: 4});
M('building', 'ropebay'); set('ropebay', {aff: ['ropewalk'], foot: [1, 3]});
M('street', 'tanvat'); set('tanvat', {aff: ['tannery'], foot: [2, 1], turn: 4});
M('street', 'anchor'); set('anchor', {aff: ['chandlery']});
M('light', 'firepit'); set('firepit', {aff: ['meadhall'], light: {k: 'fire', z: 10, sched: 'always'}});
// the third batch (iq-m5-189): the gem-cutters' benches, the ice-fishers' holes, the holmgang ground, Furnace Night's
// channel, the ash road's cairns, the beast show's cage wagon and the mummers' stage wagon, a fishing smack, a drovers'
// pen, the millrace's sluice gate, a stack of cut reed
M('furniture', 'cutwheel'); set('cutwheel', {aff: ['cuttershall', 'jeweller']});
M('furniture', 'wartable'); set('wartable', {foot: [2, 2], aff: ['maproom', 'war']});      // the War Room's table (iq-m5-276)
// other guilds' halls (iq-m5-276; src/sim/rivalhall.js): their walls by country, their yards by their ways, the head of
// their great hall by what they value
M('wall', 'palisade drystone flintwall basaltwall turfbank ashlarwall'); for (const id of ['palisade', 'drystone', 'flintwall', 'basaltwall', 'turfbank', 'ashlarwall']) set(id, {turn: 4, aff: ['guildhall']});
{ const TC = 'oathstair belfries gardens cloisters stormcrown heights orrery shattered sunward crown underash roothalls undercroft orchards lightless lungs veins mirror cistern heart'.split(' ').map(b => 'tc_' + b);      // the Unending's centrepieces (R10, view/towercentre.js)
  M('set', TC.join(' ')); for (const id of TC) set(id, {foot: [5, 5]}); }
M('set', 'recordstone rootwell'); set('rootwell', {foot: [2, 2]}); set('recordstone', {light: {k: 'candle', z: 18, sched: 'dusk'}});      /* (the lamp by its plaque) */
M('set', 'oathlectern ashbrazier oathstone towerbell ropepost fallenbell rooturn trellis gardenbed choirlectern glasspane candlestand lightningrod coilpost stormcage choirstall iciclecol frozenstatue gearwheel orrerysphere telescope chainbollard plankpile skyrock emptythrone gildedurn sunstandard starlantern cloudplinth kingstatue ashanvil cinderheap quenchtrough rootpillar eggsacs webframe chaincoffin mooringpost sunkboat bonetree bonebasket skullcairn minerlamp oretub pitprops fleshpillar ventmouth ribarch veinforge lavacrack magmavent blackmirror glassshards veiledmirror moonbasin shellheap tidecolumn heartvein mawstone heartsac'); set('towerbell', {foot: [2, 1]}); set('gardenbed', {foot: [2, 1]}); set('choirstall', {foot: [2, 1]}); set('plankpile', {foot: [2, 1]}); set('emptythrone', {foot: [2, 1]}); set('quenchtrough', {foot: [2, 1]}); set('chaincoffin', {foot: [2, 1]}); set('sunkboat', {foot: [2, 1]}); set('pitprops', {foot: [2, 1]}); set('ribarch', {foot: [2, 1]}); set('veinforge', {foot: [2, 1]});      /* the Unending's bands' own pieces (R10, view/towerdress.js) */      /* the Unending's record stone (R10) and the Roots' well-head in the Quarter's square (U8) */
M('set', 'spoilpole chevaux tradescales bankerstone stele'); for (const id of ['spoilpole', 'chevaux', 'tradescales', 'bankerstone', 'stele']) set(id, {aff: ['guildhall']}); set('chevaux', {turn: 4});
M('set', 'gatewreck'); set('gatewreck', {foot: [2, 1], turn: 4, aff: ['hall', 'raid']});      // a raid's aftermath on our gate (iq-m5-276)
M('set', 'wreckage'); set('wreckage', {foot: [1, 1], aff: ['hall', 'raid']});      // furniture smashed by monsters (view/wreckart.js)
M('set', 'tradebales'); set('tradebales', {foot: [2, 1], turn: 4, aff: ['guildhall']});
M('set', 'ledgershelf pigeonholes stewarddesk'); for (const [id, w] of [['ledgershelf', 2], ['pigeonholes', 1], ['stewarddesk', 2]]) set(id, {foot: [w, 1], turn: 4, aff: ['guildhall']});      /* (the Counting House's own pieces, RAID-HALL) */ M('set', 'carvedpost figurepost'); for (const id of ['carvedpost', 'figurepost']) set(id, {aff: ['guildhall']}); M('set', 'balelot cratepallet tallyboard weighbeam orebin roundboard'); for (const [id, w, h] of [['balelot', 2, 2], ['cratepallet', 2, 2], ['tallyboard', 4, 1], ['weighbeam', 3, 1], ['orebin', 2, 1], ['roundboard', 2, 2]]) set(id, {foot: [w, h], turn: 4, aff: ['guildhall']});      /* (a trading floor's whole pieces, R8) */
// the guild's forward camp (iq-m5-323, the user, 18 Nov: "a proper, nicer guild camp"): the pavilion in the livery, the
// keeper's desk, the spit over the fire, the smith's field forge; and the city's wall and gate along the scene's edge,
// so the camp is seen to stand just outside them
M('building', 'pavilion citygate raidtent tradetent buildtent'); for (const k of ['raidtent', 'tradetent', 'buildtent']) set(k, {foot: [5, 5], aff: ['camp'], solo: true});      /* (the other guilds' pavilions at the Foot, R10 U6) */ set('pavilion', {foot: [5, 5], aff: ['base', 'camp'], solo: true}); set('citygate', {foot: [3, 1], aff: ['base'], solo: true});
M('wall', 'citywall railfence'); set('railfence', {turn: 4, aff: ['base', 'camp']});
M('building', 'bigtent messtent fairbooth maypole'); set('fairbooth', {foot: [2, 2], aff: ['fair']}); set('maypole', {foot: [1, 1], aff: ['fair'], solo: true}); set('bigtent', {foot: [2, 3], aff: ['base', 'camp']}); set('messtent', {foot: [4, 3], aff: ['base', 'camp']}); set('citywall', {turn: 4, aff: ['base']});
M('furniture', 'campdesk spit fieldforge sentrybox spearrack gatebrazier'); set('sentrybox', {turn: 4, aff: ['base']}); set('spearrack', {turn: 4, aff: ['base']}); set('gatebrazier', {aff: ['base'], light: {k: 'fire', z: 18, sched: 'dusk'}});
M('furniture', 'campdesk spit fieldforge'); set('campdesk', {turn: 4, aff: ['base', 'camp']}); set('spit', {turn: 4, aff: ['base', 'camp'], b: 'walk', over: true});      /* (over the fire it straddles: the fire's cell is the fire's) */ set('fieldforge', {foot: [2, 1], turn: 4, aff: ['base', 'camp'], light: {k: 'fire', z: 15, sched: 'always'}});
M('furniture', 'countingtable gloryseat'); set('countingtable', {foot: [2, 1], aff: ['guildhall']}); set('gloryseat', {foot: [2, 1], aff: ['guildhall']});
M('furniture', 'hallmodel'); set('hallmodel', {foot: [2, 2], aff: ['guildhall']});
M('light', 'longhearth'); set('longhearth', {foot: [3, 1], aff: ['guildhall'], light: {k: 'fire', z: 10, sched: 'always'}});
M('street', 'icehole', {b: 'soft'}); set('icehole', {aff: ['icehut', 'water'], wet: true});
M('set', 'hazelring', {b: 'walk'}); set('hazelring', {aff: ['lawhouse'], foot: [3, 3], solo: true});
M('street', 'slagrun', {b: 'walk'}); set('slagrun', {aff: ['furnacehouse']});
M('street', 'cairn'); set('cairn', {aff: ['cartyard', 'road']});
M('vehicle', 'cagewagon stagewagon'); set('cagewagon', {aff: ['beastwagon', 'fair'], foot: [2, 1], solo: true}); set('stagewagon', {aff: ['mummerscart', 'fair', 'stage'], foot: [2, 1], solo: true});
M('vehicle', 'smack'); set('smack', {aff: ['smackhouse', 'docks', 'water'], foot: [3, 1], afloat: true, wet: true});
M('set', 'cattlepen'); set('cattlepen', {aff: ['droveyard'], foot: [2, 2]});
M('street', 'sluicegate'); set('sluicegate', {aff: ['sluicehouse', 'water'], wet: true});
M('street', 'reedstack'); set('reedstack', {aff: ['reedstore', 'fen'], foot: [2, 1]});
// footprints (cells across x and y), and the variant from which a model is turned a quarter (its footprint swaps)
for (const [id, w, h] of [['fountain_grand', 6, 6], ['fountain', 5, 5], ['fountain_small', 2, 2], ['cross', 2, 2], ['buttercross', 4, 4], ['trough', 2, 1], ['gallows', 2, 3], ['monument', 2, 2],
  ['haywain', 2, 1], ['wagon', 2, 1], ['marketcart', 2, 1], ['crane', 2, 2], ['dovecote', 2, 2], ['shed', 2, 1], ['lychgate', 2, 1], ['tower', 3, 3], ['holdtower', 3, 3], ['windmill', 3, 3], ['spapool', 2, 2], ['hotspring', 2, 2],
  ['cartgo', 4, 1], ['coachgo', 4, 1], ['lighthouse', 3, 3], ['oak', 2, 2], ['willow', 2, 2], ['stall', 2, 1], ['hitchrail', 2, 1], ['tent', 2, 2], ['longtable', 2, 1]]) set(id, {foot: [w, h]});
for (const id of ['trough', 'haywain', 'wagon', 'marketcart', 'shed', 'lychgate', 'longtable', 'washline', 'orecart']) set(id, {turn: 4});
set('stall', {turn: 5}); set('bench', {foot: [2, 1]});
/* a place's other stalls (iq-m5-269, src/world/identity.js): a bare trestle under a sunshade and a timber booth, faced like a stall */
M('street', 'trestle tradebooth'); for (const id of ['trestle', 'tradebooth']) set(id, {foot: [2, 1], turn: 5, cond: true, aff: ['square', 'market']}); set('stonebench', {foot: [2, 1]});      /* two cells long (iq-m5-065) */
set('hitchrail', {turn: 8});
// the 1x1 things that were drawn turned from variant 4 (their footprint does not change, but their facing does)
for (const id of ['handcart', 'woodstack', 'hedge', 'hedgetall', 'wall_lo', 'fence', 'paling', 'bench', 'settle', 'counter', 'noticeboard', 'barrow', 'innsign', 'stonebench', 'ringrope', 'weaponrack', 'target']) set(id, {turn: 4});
for (const id of ['tiltrail', 'gamepole', 'stand', 'grandstand', 'heraldboard', 'kingstand', 'heraldbox', 'pitprop', 'bellframe', 'hiderack', 'tollchain', 'tollbooth', 'tollboard', 'weddingarch']) set(id, {turn: 4});
// walked under or through; low enough to be drawn into the ground; trees and their crowns
set('lychgate', {b: 'walk', aff: ['churchyard']});
M('building', 'wardgate'); set('wardgate', {b: 'walk', foot: [3, 4], aff: ['hall']}); M('building', 'estategate'); set('estategate', {b: 'walk', foot: [4, 2], aff: ['hall']});      /* the estate's gate in stone from rank C (12 Dec, view/estategate.js) */      // the Garrison Ward's gate, walked through (view/hallmap.js wardGateTick, iq-m5-378)
M('building', 'treasuredoor'); set('treasuredoor', {b: 'walk', foot: [2, 2], aff: ['hall', 'vault']});      // the treasure room's door, walked through (view/hallmap.js doorTick)
for (const id of ['hedge', 'fence', 'paling', 'wall_lo', 'wall_post', 'grave', 'flowerbed']) set(id, {low: true});
for (const [id, crown, biomes] of [['oak', 1, ['field', 'wood', 'hills', 'weald']], ['birch', 1, ['fen', 'snow', 'hills', 'wood', 'field', 'weald', 'alpine']], ['willow', 1, ['fen', 'field', 'wood', 'weald']], ['poplar', 1, ['field', 'wood', 'ash']],
  ['autumntree', 1, ['ash', 'field', 'wood']], ['blossomtree', 1, ['field', 'fen', 'wood', 'weald']], ['fir', 1, ['snow', 'hills', 'ash', 'alpine', 'glacier', 'weald']], ['yew', 1, ['field', 'wood', 'hills', 'snow', 'fen', 'ash', 'weald']], ['fruittree', 1, ['field', 'wood', 'fen', 'hills', 'alpine', 'weald']]])      /* (the new country's, iq-m5-187: rowan and crab apple in the hamlets' gardens) */
  set(id, {tree: crown, biomes, season: true});
// lights in 3D (phase 2): the lamps and lanterns, the wayside shrine's candles, the baker's oven
set('lamp', {light: LIGHT.lamp3d, space: 4}); set('lighthouse', {light: LIGHT.beacon, aff: ['docks']}); set('lamppost', {light: LIGHT.lantern, space: 4}); set('doorlantern', {light: LIGHT.lantern, space: 1.5}); set('chandelier', {light: {k: 'candle', z: 46, sched: 'dusk'}, b: 'walk', hung: true});      /* (hung overhead: no contact shadow, over the walk by the reason 'hung') */ set('greathearth', {light: LIGHT.hearth});      /* the Guild Quarter's door lanterns (BC1, iq-m5-306) */ set('shrine', {light: LIGHT.shrine}); set('oven', {light: LIGHT.oven});
// where things belong (the rules and the checks read these)
set('grave', {aff: ['churchyard', 'shrine']}); set('yew', {aff: ['churchyard', 'garden', 'green']}); set('fountain_grand', {aff: ['square']}); set('fountain', {aff: ['square', 'garden']}); set('fountain_small', {aff: ['garden', 'square', 'court']});
set('well', {aff: ['square', 'green', 'court', 'yard']}); set('buttercross', {aff: ['square']}); set('pillory', {aff: ['square']}); set('gallows', {aff: ['square', 'crossroads']});
set('hitchrail', {aff: ['inn', 'stables', 'garden']}); set('innsign', {aff: ['inn', 'tavern']}); set('crane', {aff: ['docks']}); set('trough', {aff: ['inn', 'stables', 'square', 'green', 'court', 'farm']});
set('stall', {cond: true, aff: ['square', 'market']}); set('booth', {cond: true, aff: ['square', 'market', 'docks']}); set('marketcart', {cond: true, aff: ['square', 'market']}); set('tent', {cond: true});
for (const id of ['shed', 'privy', 'dovecote', 'kennel', 'beehives', 'woodstack', 'haystack', 'barrow', 'firewood']) set(id, {cond: true});
set('dovecote', {life: {perch: true, home: 'dove'}}); set('kennel', {life: {home: 'dog'}}); set('beehives', {life: {home: 'bees'}}); set('coop', {life: {home: 'hen'}, aff: ['yard', 'farm', 'green', 'court'], cond: true});
// landmarks that never stand side by side with another of their kind (the policing checks)
for (const id of ['fountain_grand', 'fountain', 'fountain_small', 'buttercross', 'cross', 'pillory', 'gallows', 'monument', 'well', 'pump', 'noticeboard', 'signpost', 'milestone', 'innsign', 'shrine',
  'crane', 'windmill', 'dovecote', 'lamppost', 'lamp', 'lighthouse']) set(id, {solo: true});
// one thing drawn one way (iq-m5-034): outdoors in a town, the hall's courtyard or a road scene, these sprites are drawn
// as their 3D model, so a square never has a sprite bench beside a 3D one (the thing itself, and what blocks, is unchanged)
// (30 Oct, the user: "some town assets ... look odd, like the earliest design is still being used"): the market's flat
// stalls stand as 3D booths in their colours, the yards' barrels, kegs, crates and sacks, washing lines, bollards, ore
// tubs, planters, statues and the escort's wagon in 3D too; a third number varies the look from cell to cell
for (const [id, m, v, n] of [['f_well', 'well', 1], ['f_bench', 'settle', 0], ['f_lamp', 'lamp', 0], ['f_cart', 'handcart', 0, 4], ['f_fence_u', 'fence', 0], ['f_fence_v', 'fence', 4],
  ['f_hay', 'haystack', 0], ['f_sign', 'signpost', 0], ['f_woodpile', 'firewood', 0],
  ['f_stall_r', 'booth', 0], ['f_stall_g', 'booth', 1], ['f_stall_b', 'booth', 2], ['f_stall_y', 'booth', 3], ['f_barrels', 'barrelstack', 0, 3], ['f_kegs', 'barrelstack', 1], ['icrate', 'crate', 0, 3],
  ['f_sacks', 'sacks', 0, 3], ['f_washline', 'washline', 0, 2], ['f_bollard', 'bollard', 0, 6], ['f_orecart', 'orecart', 0], ['f_minehead', 'minehead', 0], ['f_planter', 'planter', 0, 4], ['statue', 'statue_small', 0, 2], ['f_wagon', 'wagon', 0], ['f_reeds', 'reeds', 0, 4], ['f_tallgrass', 'reeds', 8, 4],
  // no flat sprite on any surface (iq-m5-216): the training field's dummies, butts, racks and armour stands, the standards
  // on their poles, a raised room's scaffold and the wood's ferns stand in 3D under the sky too (the Guild Quarter's
  // field, a town's yards, a road scene, an open-air dungeon); the sim's pieces and their uses are unchanged
  ['ipillar', 'column', 1], ['f_dummy', 'dummy', 0, 3], ['f_butt', 'target', 0, 3], ['f_rack', 'weaponrack', 0], ['istand', 'armourstand', 0, 3], ['f_standard', 'bannerpole', 0, 4], ['f_scaffold', 'scaffold', 0], ['f_fern', 'fern', 0, 4], ['f_flowers', 'wildflower', 0, 8], ['f_weeds', 'weedclump', 0, 6], ['f_weeds2', 'weedclump', 6, 6],
  ['boulder', 'fieldrock', 0], ['f_rocks', 'fieldrock', 8], ['f_rock_moss', 'fieldrock', 32], ['f_rock_snow', 'fieldrock', 48], ['f_rubble', 'fieldrock', 14],      /* (a field's stones, view/rockmodels.js: stoneLook below) */
  ['f_coffin', 'coffin', [0, 2]], ['f_quench', 'quench', 0], ['f_stump', 'cx_chopblock', 4, 4]]) set(id, {as3d: n ? [m, v, n] : [m, v]});
// depth everywhere (30 Oct, the user: "this should be done for all assets across all surfaces"): a town's and the hall's
// trees drawn as flat sprites stand as the 3D trees of their kind (src/world/rules.js SPECIES: the oak for the broad
// tree, the birch for the light one, the fir for the pines, snowy where the sprite was), a few variants from cell to
// cell; the road scenes and the camps keep their sprite woods (their dense forest reads as one, each tree with its own
// soft shadow and contact shadow, src/gfx/depth.js); saplings, dead and charred trees have no 3D kind and stay sprites
for (const [id, m, vs] of [['f_tree', 'oak', [0, 1, 2]], ['f_oak', 'oak', [0, 1, 2]], ['f_tree2', 'birch', [0, 1]], ['f_birch', 'birch', [0, 1]], ['f_birch_snow', 'birch', [0, 1]],
  ['f_autumn', 'autumntree', [0, 1, 2]], ['f_autumn2', 'autumntree', [1, 2]], ['f_poplar', 'poplar', [0]], ['f_pine', 'fir', [0, 2]], ['f_spruce', 'fir', [2]], ['f_pine_snow', 'fir', [1, 3]], ['f_willow', 'willow', [0, 1]]])
  set(id, {as3d: [m, vs], tree3d: true, season3d: null});
set('f_birch_snow', {season3d: 'winter'});
// no flat sprite on any surface (iq-m5-216, the user's sign-off of the history audit, 11 Nov): where a sprite whose 3D
// model exists is still drawn as its lit sprite, and why (flat: reasons of src/world/rules.js REASONS, each lifting the
// '3d' check of tools/police/flat216.mjs): indoors a room keeps its sprites; a road scene's and a camp's woods stay
// sprites; what a dungeon searches and changes keeps its sprite; a namesake of another size is not its 3D form
for (const e of Object.values(C)) if (e.k === 'sprite' && e.as3d) e.flat = e.tree3d ? ['woods'] : ['indoors'].concat(e.after ? ['searched'] : []);
set('f_quench', {flat: ['indoors']}); set('f_fountain', {flat: ['scale']}); set('f_boat', {flat: ['scale']});
// (the beds' in3d is set further on, with their models: their reason with it)
// the dungeon's first 3D pieces (iq-m5-034): a crypt's pillars stand as dark stone columns (a broken one fallen in), its
// anvils in 3D; the floor plan, what blocks and every fight are exactly as before (drawn so, not placed so)
set('ipillar', {d3: ['column', 1]}); set('f_pillar_broken', {d3: ['column', 1, 'ruined']}); set('ianvil', {d3: ['anvil', 0]});
// a dungeon room's standing dressing (iq-m5-209, view/dundress.js): an ossuary's shelves of bones, a bier with its dead
// (a man's length, along its wall), a forge's coal bin, a frost vault's rimed urns, a wreck's ribs (two cells along its
// wall), a coil of rope, a den's nest, a sewer's culvert and grate; placed by the view only, never on the sim's floor
M('furniture', 'boneshelf bier coalbin rimeurn hullribs ropecoil nest culvert', {aff: ['dungeon']});
set('bier', {foot: [2, 1], turn: 4}); M('furniture', 'coffin'); set('hullribs', {foot: [2, 1], turn: 4}); for (const id of ['ropecoil', 'nest']) set(id, {b: 'soft'});
// what a person lies on, in 3D at a person's scale (iq-m5-055, the user: "the beds' sizes are not proportionate to the
// size of the persons"): two cells long, laid along the wall the sprite backs onto (inside3d); an anvil on its stump.
// The sim's floor plan is unchanged: the bed's second cell is kept clear by the view that draws it
M('furniture', 'bed cot bedroll lairbed couch bunkbed locker'); for (const id of ['bed', 'cot', 'bedroll', 'lairbed', 'couch', 'bunkbed']) set(id, {foot: [2, 1]}); set('bunkbed', {aff: ['barracks', 'lodging']}); set('locker', {aff: ['barracks', 'lodging']});      // (the soldiers' two-tier bunk, iq-m5-334g)
set('bedroll', {b: 'soft'}); M('furniture', 'bedcover'); set('bedcover', {foot: [2, 1], b: 'soft'});      // (its top drawn up over a sleeper, view/world.js sleeper)
// seats anyone may sit on, and a home's things (iq-m5-068, the user's Round 12 notes): a chair at a table, a chapel pew, a
// log and a stump by a camp's fire (src/world/seats.js says where on each a person sits and which way they face); a
// weaver's loom and a spinning wheel, a wash stand, a cooking pot on its tripod by the hearth, a dresser of plates
M('furniture', 'chair pew logseat stumpseat loom spinwheel washstand cookpot dresser');
// the Company's camp (iq-m5-100): a lean-to over two bedrolls, a litter for the wounded, a pack mule at its picket, a rock
// overhang the camp shelters under, a dungeon's way in by the site's kind (laid out by sim/scene.js buildArea 'bivouac')
M('building', 'unendbase'); set('unendbase', {foot: [10, 10], solo: true});      /* the Unending's foot at the Foot's back corner (the art pass of 11 Dec) */
M('furniture', 'leanto litter'); M('animal', 'packmule'); M('nature', 'overhang delvemouth');
set('leanto', {foot: [2, 2], aff: ['camp']}); set('litter', {foot: [2, 1], aff: ['camp']}); set('packmule', {foot: [2, 1], aff: ['camp']});
set('overhang', {foot: [3, 2], aff: ['camp']}); set('delvemouth', {foot: [3, 2], aff: ['camp']});
for (const id of ['pew', 'logseat']) set(id, {foot: [2, 1], turn: 4});
set('chair', {aff: ['home', 'inn', 'tavern', 'hall', 'learned', 'noble']}); set('pew', {aff: ['temple', 'shrine', 'chapel', 'churchhouse']}); set('logseat', {aff: ['camp', 'base', 'green', 'yard']}); set('stumpseat', {aff: ['camp', 'base', 'yard', 'green']});
set('loom', {aff: ['home', 'tailor']}); set('spinwheel', {aff: ['home', 'tailor']}); set('washstand', {aff: ['home', 'inn', 'bath']}); set('cookpot', {aff: ['home', 'inn', 'tavern', 'camp']}); set('dresser', {aff: ['home', 'inn', 'noble']});
// the Guild Quarter's rooms (iq-m5-073): the smith's quench tub, a rack of shields, an iron-bound chest
M('furniture', 'quench shieldrack gearchest');
// an inn's stair to the rooms upstairs (iq-m5-076): one cell wide, three long, its landing and door at the back wall
M('furniture', 'snugscreen cellartrap'); set('snugscreen', {aff: ['inn', 'tavern']}); set('cellartrap', {aff: ['inn', 'tavern']});      // a common room's snug and its cellar (iq-m5-269)
M('furniture', 'innstair'); set('innstair', {foot: [1, 3], aff: ['inn', 'tavern']});
// the lodge's ladder to its loft (iq-m5-168): one cell against the back wall, up to a hatch
M('furniture', 'loftladder'); set('loftladder', {aff: ['lodge', 'home', 'barn']});
// the Guild Quarter's living rooms and the raised floor (iq-m5-336a): a high-backed settle, an armchair, a fireside bench, a
// wing chair, a trestle board and its benches; the loft on its posts (its boards, a pallet bed on them, the ladder up to it);
// the buildings grown (the great hall's steps, the forge's work shelter, the armoury's awning, a bay of the cloister walk)
M('furniture', 'hisettle armchair firebench hearthchair trestleboard trestlebench loftdeck loftbed deckladder');
for (const id of ['hisettle', 'firebench', 'trestleboard', 'trestlebench']) set(id, {foot: [2, 1], turn: 4, aff: ['lodge', 'inn', 'tavern', 'hall', 'home']});
for (const id of ['armchair', 'hearthchair']) set(id, {turn: 4, aff: ['lodge', 'inn', 'tavern', 'hall', 'home', 'noble']});
set('loftdeck', {foot: [2, 1], turn: 4, aff: ['lodge', 'barn', 'hall']}); set('loftbed', {foot: [2, 1], aff: ['lodge', 'barn', 'hall']}); set('deckladder', {turn: 4, aff: ['lodge', 'barn', 'hall']});
M('set', 'hallsteps cloisterbay', {b: 'walk'}); set('hallsteps', {foot: [4, 1], aff: ['hall']}); set('cloisterbay', {turn: 4, aff: ['hall', 'temple']});
M('furniture', 'workshelter armsawning'); set('workshelter', {foot: [3, 2], aff: ['forge', 'smithy']}); set('armsawning', {foot: [2, 1], turn: 4, aff: ['armoury', 'arms']});
set('quench', {aff: ['forge', 'smithy']}); set('shieldrack', {aff: ['armoury', 'barracks', 'yard']}); set('gearchest', {aff: ['armoury', 'barracks', 'vault', 'home']});
// the trades' goods on show (iq-m5-273, view/propart.js, placed by view/citymap.js enrich DISPLAY): the armourer's harness,
// table, helm shelves, polearms and barrel of swords; the smith's rack of work and cooling bench; the apothecary's
// shelves of bottles, still and bench; the jeweller's case; the tailor's bolts and rail; the baker's table; the trader's shelves
M('furniture', 'suitstand armstable helmshelf polerack swordbarrel toolrack cooltable potionshelf alembic herbtable jewelcase boltrack garmentrail breadtable goodsshelf');
for (const id of ['suitstand', 'armstable', 'helmshelf', 'polerack', 'swordbarrel']) set(id, {aff: ['armoury', 'arms']});
for (const id of ['toolrack', 'cooltable']) set(id, {aff: ['smithy', 'forge']}); for (const id of ['potionshelf', 'alembic', 'herbtable']) set(id, {aff: ['apothecary', 'herbhouse']});
set('jewelcase', {aff: ['jeweller']}); for (const id of ['boltrack', 'garmentrail']) set(id, {aff: ['tailor', 'fitter']}); set('breadtable', {aff: ['bakery']}); set('goodsshelf', {aff: ['market', 'tradepost', 'store', 'chandlery', 'merchant']});
// the treasure room filled by what it truly holds (iq-m5-311, view/vaultdress.js): the open gold on its pallets, the safe
// reserve's sealed coffers, chests stacked, the locked pieces in their cages, the stash's best on show, the raids' spoils
M('furniture', 'coinheap reservecoffer chestpile lockcage treasurestand raidspoils');
M('furniture', 'ingotstack goldrack vaultrack vaultarmour vaultplinth vaultdoor');      // the treasure room as a grand vault (iq-m5-342, view/vaultdress.js)
M('furniture', 'hoardpile hoardmound'); set('hoardpile', {foot: [2, 2]}); set('hoardmound', {foot: [3, 2]});      /* the open gold heaped as a hoard (iq-m5-347, view/vaultdress.js) */
for (const id of ['hoardpile', 'hoardmound', 'coinheap', 'reservecoffer', 'chestpile', 'lockcage', 'treasurestand', 'raidspoils', 'ingotstack', 'goldrack', 'vaultrack', 'vaultarmour', 'vaultplinth', 'vaultdoor']) set(id, {aff: ['vault', 'treasure']});
// the Master Emeritus's house (iq-m5-321, sim/alastair.js): the king-sized four-poster in two halves, Jovane's bed, the
// wardrobe, her toy chest and rocking horse, Truehold's stand; the family's own, found nowhere else
M('furniture', 'kingbed childbed wardrobe toychest rockinghorse swordstand masterchair highchair famtable famchair sofa teatable');
set('kingbed', {foot: [2, 2], aff: ['emeritus']}); set('famtable', {foot: [2, 2], aff: ['emeritus']}); set('sofa', {foot: [2, 1], aff: ['emeritus']}); set('teatable', {aff: ['emeritus']});      /* (the grand round table two cells across, the sofa two long: iq-m5-336m) */ set('famchair', {aff: ['emeritus']}); set('childbed', {foot: [2, 1], aff: ['emeritus']}); for (const id of ['wardrobe', 'toychest', 'rockinghorse', 'swordstand']) set(id, {aff: ['emeritus']}); set('masterchair', {aff: ['hall']}); set('highchair', {aff: ['emeritus', 'hall']});
set('f_bunk', {in3d: ['bed', 2]}); set('f_cot', {in3d: ['cot', 2]}); set('f_bedroll', {in3d: ['bedroll', 2]}); set('f_massage', {in3d: ['couch', 2]}); set('ianvil', {in3d: ['anvil', 1]});
M('furniture', 'homechest'); set('ichest', {home3d: ['homechest', 1, 6]});      /* (the chests of a town's homes, inns and shops in 3D by their cell, its back to the wall: inside3d o.homes; a dungeon's treasure chest and the guild's own keep theirs) */
M('furniture', 'stubcandles'); set('stubcandles', {aff: ['temple', 'shrine', 'chapel', 'churchhouse', 'dungeon']}); set('f_candles', {in3d: ['stubcandles', 1, 6]});      /* (a cluster of candles burnt to stubs, on what holds them, by its cell: view/yardart.js; the flames on their wicks) */
M('furniture', 'candlestand roomstove'); set('candlestand', {aff: ['temple', 'shrine', 'chapel', 'library', 'dungeon']}); set('roomstove', {turn: 6, aff: ['home', 'bath', 'poorhouse']}); set('f_candelabra', {in3d: ['candlestand', 1, 6], flat: ['scale']}); set('f_stove', {in3d: ['roomstove', 1, 6]});      /* (candle stands and stoves, each its own by its cell: view/roomart.js; a candle stand and a spinning wheel have no front, so they are never turned: both are made side on to the eye; flat: a giant's own candle stand stays its sprite at a giant's size, rules.js GIANT_SCALE) */
M('furniture', 'smithforge'); set('smithforge', {turn: 4, aff: ['forge', 'smithy']}); set('iforge', {d3: ['smithforge', 0], in3d: ['smithforge', 1]});      /* (the smith's furnace, turned to the room it stands in: 24 Dec, the user: "forge furnace looks weird") */
for (const id of ['f_bunk', 'f_cot', 'f_bedroll', 'f_massage']) set(id, {flat: (C[id].flat || []).concat(['cramped'])});      // (no free second cell for it: REASONS.cramped, iq-m5-216)
// made, and kept back on purpose
set('cartgo', {unused: 'drawn only as a moving cart (view/propart.js cartArt), never placed'}); set('destrier', {foot: [3, 1], unused: 'drawn only as a jousting horse on the move at the Guild Tourney (view/propart.js destrierArt, view/tourneyground.js), never placed'});
set('coachgo', {unused: 'drawn as the Company\'s coach in a road scene (view/propart.js coachArt, view/sceneride.js), and drawn up in the Guild Quarter as the guild\'s own coach while the Company is home (view/hallmap.js, iq-m5-324a); never placed in a town'});

// what stops light (view/lightcast.js): tall solid stone that throws a shadow behind it
def('sprite', 'decor', 'pillar'); for (const id of ['ipillar', 'f_pillar_broken', 'statue', 'pillar']) set(id, {opaque: true});
set('pillar', {unused: 'the old round pillar; the hall and the dungeons stand ipillar'});

/* ------------------------------------------------------------------ wall pieces (on a back wall, a face L or R) */
def('wall', 'wall', 'itorch ibanner iswords ishelf itapestry iherbs icross chains web niche idoor irack', {b: 'walk'});
set('itorch', {light: {k: 'torch', z: 18, sched: 'always'}});
// the Guild Quarter's own wall pieces (iq-m5-073), drawn by hand in view/walldeco.js and hung on its buildings' two back
// walls by view/hallrooms.js: the guild's shields and banners, a tapestry, a window, racks, armour on pegs, the smith's
// tools, shelves, a map, a portrait, cloaks on pegs, a notice board, a candle sconce, drying herbs
def('wd', 'wall', 'wd_xbows wd_ascbanner wd_asclikeness wd_arras wd_rose wd_carveddoor wd_featherbed wd_hearth wd_armsrack wd_minstrel wd_casks wd_hireboard wd_herbrack wd_sickwindow wd_surgeon wd_pells wd_practice wd_waterbutt wd_chronicles wd_lectern wd_scholardesk wd_bellows wd_finetools wd_coalbin wd_oilbench wd_straps wd_fitboard wd_saints wd_votive wd_realmchart wd_survey wd_roadbooks wd_watchbell wd_irondoor wd_shield wd_arms wd_banner wd_tapestry wd_window wd_rack wd_armour wd_tools wd_shelf wd_map wd_portrait wd_pegs wd_board wd_sconce wd_herbs wd_honours wd_taken wd_standard wd_livery', {b: 'walk', aff: ['hall']});
def('wd', 'wall', 'wd_net wd_wheel wd_lanterns wd_oars wd_eeltrap wd_reeds wd_lamps wd_antlers wd_pelt wd_panel wd_beam wd_hatch wd_gallery', {b: 'walk', aff: ['inn', 'tavern', 'hall']});      // a place's own fittings (iq-m5-269, src/world/identity.js FITTINGS)
def('wd', 'wall', 'wd_claw', {b: 'walk', aff: ['hall', 'raid']});      // claw marks down a wrecked room's wall
def('wd', 'wall', 'wd_blades wd_heater wd_shoes', {b: 'walk', aff: ['armoury', 'smithy', 'forge', 'arms']});
def('wd', 'wall', 'wd_books wd_niche wd_torch', {b: 'walk'});      /* (what ishelf, niche and itorch are drawn with: view/roomart.js) */
def('wd', 'wall', 'wd_plans wd_tally wd_horns wd_laurels', {b: 'walk', aff: ['guildhall']});      // other guilds' halls, each its own ways (iq-m5-276)      // the trades' goods on show (iq-m5-273)
set('wd_sconce', {light: {k: 'candle', z: 24, sched: 'always'}});
set('idoor', {unused: 'a door in a wall; doors are drawn by the buildings and the floor plan, never as a piece'});
set('irack', {unused: 'the old wall rack, drawn as rack; the freestanding f_rack took its place'});

/* ------------------------------------------------------------------ decals (flat on the floor) and ground art */
def('decal', 'decal', 'd_stain d_moss d_puddle d_ash d_crack d_rubble d_bones d_straw d_papers d_rug d_circle d_coins d_runner d_weeds d_spatile d_spawet d_snow0 d_snow1 d_snow2 d_mud d_leaves d_dirt d_runner_u d_rails_u d_rails_v', {b: 'walk', low: true});      // (d_runner_u, the rails: a grand dungeon's, iq-m5-126)
def('ground', 'ground', 'g_veg g_crop g_green g_plough g_gravel g_flowers g_mound g_path', {b: 'walk', low: true});
set('g_mound', {unused: 'a grassy mound; waits for barrows and graves on the road (the realm map draws its own)'});
set('g_path', {unused: 'a trodden path tile; roads and walks are painted by view/ground.js instead'});

/* ------------------------------------------------------------------ the dungeon's own pieces */
def('trap', 'trap', 'spikes', {b: 'walk'}); def('trap', 'trap', 'pendulum portcullis', {b: 'solid'});
set('pendulum', {unused: 'a swinging blade trap; the dungeon has only spike traps so far (sim/dungeon.js)'});
set('portcullis', {unused: 'drawn as iron bars by view/world.js; the vault gate is not a sprite'});
def('sprite', 'decor', 'rug arch', {b: 'walk', unused: 'the old rug and archway, replaced by the d_rug decal and the floor plan'});
set('arch', {b: 'solid'});
set('itable0', {unused: 'the first tavern table; the hall and the towns use f_table'}); set('itable1', {unused: 'the first long table; the 3D longtable is to replace it'});
set('itomb', {unused: 'the first tomb; crypts use f_sarc and f_coffin'});
// a cache hidden under a flagstone (sim/dungeon.js): nothing to draw until found
C.gone = {id: 'gone', k: 'none', g: 'decor', b: 'soft'};

/* ------------------------------------------------------------------ buildings (src/view/buildart.js, by use) */
const USES = {home: [4, 4], inn: [8, 6], tavern: [7, 6], smithy: [6, 5], forge: [12, 9], arms: [11, 8], library: [10, 8], guild: [9, 8], stables: [7, 5], apothecary: [5, 5], jeweller: [5, 6],
  bathhouse: [9, 7], poorhouse: [8, 6], barracks: [9, 7], tradepost: [6, 5], armoury: [7, 7], spa: [10, 8], tailor: [5, 6], bakery: [6, 6], bank: [8, 7], market: [7, 6], longhouse: [15, 8],
  shrine: [5, 5], temple: [11, 8], manor: [11, 8], store: [8, 7], castle: [11, 8], chapterhouse: [9, 8],
  // the signatures' own buildings (iq-m5-042, sim/places.js BUILDINGS)
  fishhall: [12, 8], weirs: [8, 6], taleroom: [8, 7], parlour: [7, 6], barn: [9, 7], fortune: [6, 5],
  // part 2 (iq-m5-043): the deep seam's pithead and the Long Hunt's lodge (the King's tiltyard is open ground since round 6)
  pithead: [9, 7], lodge: [10, 7],
  // the second batch (iq-m5-047, sim/places.js BUILDINGS)
  courthall: [9, 7], shipwrights: [12, 8], anvilhall: [11, 8], sagahouse: [8, 7], stiltloft: [7, 6], boathouse: [9, 6], watchhut: [5, 5], coltbarn: [8, 6], wisphouse: [5, 5],
  bothy: [6, 5], fold: [6, 5], lifeboathouse: [7, 5], churchhouse: [8, 6], prizebooth: [7, 6],
  // the third batch (iq-m5-189, sim/places.js BUILDINGS)
  rollsroom: [9, 7], ragcourt: [8, 6], smackhouse: [7, 5], customhouse: [8, 6], cuttershall: [9, 7], furnacehouse: [9, 7], icehut: [5, 5], lawhouse: [9, 7], cordhouse: [6, 6],
  bellhut: [5, 5], militiahall: [9, 7], sluicehouse: [6, 5], hedgeshed: [7, 4], droveyard: [6, 5], reedstore: [8, 5], herbhouse: [5, 5], cartyard: [6, 5], passhouse: [6, 5], refuge: [7, 6],
  driftstore: [6, 4], eggerhut: [5, 4], mummerscart: [6, 5], beastwagon: [6, 5], masterwagon: [7, 6], commandtent: [8, 6], settlerhut: [7, 5], fitter: [6, 6], seathall: [11, 7],
  guidehut: [5, 5], mulefold: [6, 5], fellerslodge: [8, 5], mootlodge: [6, 6],      // the trailhead hamlets (iq-m5-208)
  masonyard: [7, 5], bridgechapel: [4, 4],      // the south's hamlets (iq-m5-309)
  boilinghouse: [7, 4], crosshouse: [5, 5], shearbarn: [9, 5], baskethouse: [8, 4],
  // the new districts (round 6, sim/districts.js): found only in a city's new district, raised with its hall
  mcompanies: [9, 7], glassworks: [8, 7], chandlery: [7, 6], ropewalk: [14, 4], assayhouse: [7, 6], bellfoundry: [9, 7], meadhall: [12, 7], tannery: [9, 6]};
for (const S of PLACE_SIGS) USES[S.bld] = [S.vsize[0] - 1, S.vsize[1] - 1];      // the north's places' own buildings (M6.7, iq-m5-352)
for (const [use, foot] of Object.entries(USES)) C['bld_' + use] = {id: 'bld_' + use, k: 'building', g: 'building', b: 'solid', art: use, foot, cond: true, season: true, aff: [use]};
C.bld_chapterhouse.unused = 'a guild\'s chapter house in a city (the Treasury, iq-m5-035); placed through addWork';
for (const u of ['mcompanies', 'glassworks', 'chandlery', 'ropewalk', 'assayhouse', 'bellfoundry', 'meadhall', 'tannery']) C['bld_' + u].unused = 'found only in a city\'s new district, raised with its market or craft hall (sim/districts.js); placed through addWork';
// a work site while something is built (src/world/works.js): its scaffolding and its dressed stone, in 3D
M('set', 'scaffold stonepile', {life: {workers: true}});
// the Guild Quarter's building site by its stages (iq-m5-198, view/buildsite.js): placed by view/hallmap.js on and round a
// room being raised, never by the placer at large
M('set', 'blockpile timberstack slatestack mortarboard limetub framestack ginpole sawhorse setline', {life: {workers: true}});
for (const m of ['timberstack', 'slatestack', 'limetub', 'framestack', 'ginpole', 'sawhorse', 'setline']) set(m, {turn: 4});

/* ------------------------------------------------------------------ facing (30 Oct, the user: "like for market carts in
   town, there should be more than 1 direction it faces right? assuming there is a round market area, a 3 or 4 side cart
   should be designed, likewise for any other asset, this falls under an engine no"). Every directional thing is drawn in
   all four turns (view/propart.js turns the model itself, so each turn has its own light, shade and shadows), and the
   placer (src/world/place.js) turns it to face its context, never all one way. The four ways a front can face, in the
   map's own terms: 0 +y (towards the eye, down and to the left), 1 +x (towards the eye, down and to the right), 2 -y
   (away, its back to the eye), 3 -x (away). An entry's front is the way its front faces as built (the stall's counter,
   the bench's seat, the notice board's notices, the sign's board out over the street; a cart's goods side, so a cart
   that faces a lane runs along it); facing is what it turns to by default:
     centre  the middle of what it stands round (the placer's context: a square's fountain, a fair's clearing, a camp's
             fire); with no centre, as lane
     lane    the nearest street, road or kept walk
     wall    its back to the nearest wall (troughs and hitching rails along a building, a rack against the barracks wall)
     free    nothing to face (round, or set by its own pattern: a fence's run, the graves' rows)
   Sprites with no 3D model (a bunk, a throne, a hearth) are mirrored (mirror: true) so they can back onto either of the
   two walls the eye sees; the walls nearest the eye are cut away indoors, so no back view is ever wanted. */
export const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const FRONT = {
  // the market's and the street's
  snugscreen: [0, 'free'], stall: [0, 'centre'], trestle: [0, 'centre'], tradebooth: [0, 'centre'], booth: [0, 'centre'], fairbooth: [0, 'centre'], maypole: [0, 'free'], marketcart: [0, 'centre'], handcart: [0, 'lane'], wagon: [0, 'lane'], haywain: [0, 'lane'], barrow: [0, 'lane'],
  bench: [2, 'centre'], settle: [2, 'centre'], stonebench: [0, 'centre'], noticeboard: [0, 'lane'], innsign: [1, 'lane'], milestone: [0, 'lane'], shrine: [0, 'lane'], pump: [0, 'lane'], lamppost: [0, 'lane'],
  trough: [0, 'wall'], hitchrail: [0, 'wall'], townwell: [0, 'free'], townfount: [0, 'free'], towntower: [0, 'free'], townstatue: [0, 'lane'], worksplaque: [0, 'lane'], gallows: [0, 'centre'], pillory: [0, 'centre'], bannerpole: [0, 'free'],
  // the yards'
  privy: [0, 'lane'], kennel: [0, 'lane'], coop: [0, 'lane'], shed: [0, 'lane'], woodstack: [0, 'wall'], tent: [v => (v & 1023) >= 4 ? 0 : 1, 'centre'],
  // the guild's gear and indoors
  pavilion: [0, 'free'], raidtent: [0, 'free'], tradetent: [0, 'free'], buildtent: [0, 'free'], bigtent: [0, 'free'], messtent: [0, 'free'], railfence: [0, 'free'], citygate: [0, 'free'], sentrybox: [0, 'free'], spearrack: [0, 'free'], gatebrazier: [0, 'free'], citywall: [0, 'free'], campdesk: [0, 'free'], spit: [0, 'free'], fieldforge: [0, 'free'], weaponrack: [0, 'wall'], armourstand: [0, 'wall'], shieldrack: [0, 'wall'], gearchest: [0, 'wall'], quench: [0, 'free'], target: [0, 'centre'], dummy: [0, 'centre'], oven: [0, 'wall'], smithforge: [0, 'wall'], strongbox: [0, 'wall'],
  // set by their own pattern (a run of fence, the rows of graves, a table with its benches): drawn every way, turned by the caller
  bed: [0, 'free'], cot: [0, 'free'], bedroll: [0, 'free'], bedcover: [0, 'free'], lairbed: [0, 'free'], couch: [0, 'free'],
  // iq-m5-068: a chair is turned to its table and a pew to its altar by the caller (a point to face); a log, a stump, a pot
  // and a wheel are round enough to stand any way; a loom, a wash stand and a dresser put their backs to a wall
  ...Object.fromEntries(FEAST_IDS.map(id => [id, [0, id.startsWith('high') ? 'wall' : 'free']])),
  ...Object.fromEntries(['gate2', 'gate3', 'gate4', 'gate5', 'gate6', 'door2', 'door3', 'door4', 'doorleaf', 'dunchest', 'sarcophagus', 'altar2', 'greatforge', 'statueplinth', 'dais3', 'dais4', 'fallen'].map(id => [id, [0, 'free']])), ...Object.fromEntries(['boneshelf2', 'boneshelf3', 'boneshelf4'].map(id => [id, [0, 'wall']])), trapdarts: [1, 'wall'],
  ...Object.fromEntries(LONG_IDS.map(id => [id, [/^(backbench|pew|countdesk)/.test(id) ? 2 : 0, /^(bookcase|longshelf|armsrack|countdesk)/.test(id) ? 'wall' : 'free']])),      /* (a backed bench, a pew and a desk sat at from -y, their backs at +y, as a chair; a counter served across and a shelf taken from at +y) */
  masterchair: [2, 'free'], highchair: [2, 'free'], famchair: [2, 'free'], famtable: [0, 'free'], sofa: [2, 'free'], teatable: [0, 'free'], kingbed: [0, 'free'], childbed: [0, 'free'], wardrobe: [0, 'wall'], homechest: [0, 'wall'], toychest: [0, 'wall'], rockinghorse: [0, 'free'], swordstand: [0, 'wall'],      // (iq-m5-321)
  hisettle: [2, 'free'], armchair: [2, 'free'], firebench: [2, 'free'], hearthchair: [2, 'free'], trestleboard: [0, 'free'], trestlebench: [2, 'free'], loftdeck: [0, 'free'], loftbed: [0, 'free'], deckladder: [2, 'free'], cloisterbay: [0, 'free'], armsawning: [0, 'free'],      // (iq-m5-336a)
  innstair: [0, 'wall'], loftladder: [0, 'wall'], locker: [0, 'wall'], chair: [2, 'free'], pew: [2, 'free'], logseat: [0, 'free'], stumpseat: [0, 'free'], cookpot: [0, 'free'], stubcandles: [0, 'free'], roomstove: [0, 'wall'], loom: [0, 'wall'], washstand: [0, 'wall'], dresser: [0, 'wall'],
  hedge: [0, 'free'], hedgetall: [0, 'free'], wall_lo: [0, 'free'], wall_hi: [0, 'free'], wartable: [0, 'free'], palisade: [0, 'free'], balelot: [0, 'free'], carvedpost: [0, 'free'], ledgershelf: [0, 'wall'], pigeonholes: [0, 'wall'], stewarddesk: [0, 'free'], figurepost: [0, 'free'], cratepallet: [0, 'free'], tallyboard: [0, 'free'], weighbeam: [0, 'free'], orebin: [0, 'free'], roundboard: [0, 'free'], drystone: [0, 'free'], flintwall: [0, 'free'], basaltwall: [0, 'free'], turfbank: [0, 'free'], ashlarwall: [0, 'free'], spoilpole: [0, 'free'], chevaux: [0, 'free'], tradescales: [0, 'free'], tradebales: [0, 'wall'], gatewreck: [0, 'free'], wreckage: [0, 'free'], bankerstone: [0, 'free'], stele: [0, 'free'], longhearth: [0, 'free'], countingtable: [0, 'free'], hallmodel: [0, 'free'], gloryseat: [0, 'wall'], fence: [0, 'free'], paling: [0, 'free'], ringrope: [0, 'free'], lychgate: [0, 'free'], longtable: [0, 'free'], washline: [0, 'free'],
  orecart: [0, 'free'], slagheap: [0, 'free'], peatstack: [0, 'free'], peatbank: [0, 'free'], withyfence: [0, 'free'], spoilheap: [0, 'free'], oldadit: [0, 'lane'], fallenframe: [0, 'free'], chainwinch: [0, 'centre'], counter: [0, 'free'], fishslab: [0, 'centre'], eeltrap: [0, 'wall'], curio_cabinet: [0, 'wall'], weir: [0, 'free'], grave: [0, 'free'], crane: [1, 'free'], windmill: [0, 'free'], lighthouse: [0, 'free'], anvil: [1, 'free'], grindstone: [0, 'free'], monument: [0, 'free'], statue_small: [0, 'free'],
  // the sprites drawn as a 3D model outdoors take their model's (as3d); mirrored sprites back onto a wall
  f_bench: [2, 'centre'], f_cart: [0, 'lane'], f_stall_r: [0, 'centre'], f_stall_g: [0, 'centre'], f_stall_b: [0, 'centre'], f_stall_y: [0, 'centre'], f_wagon: [0, 'lane'],
  f_bunk: [1, 'wall', 1], f_cot: [1, 'wall', 1], f_throne: [0, 'wall', 1], f_hearth: [0, 'wall', 1], f_stove: [0, 'wall', 1], f_altar: [0, 'wall', 1], f_screen: [0, 'wall', 1], f_apothecary: [0, 'wall', 1],
  f_sauna_bench: [0, 'wall', 1],
  // the places' own scenes (iq-m5-043): a pit prop faces the gallery (set by the scene), the game pole and the board the lane, the stands the yard's middle
  tollchain: [0, 'free'], tollbooth: [0, 'free'], tollboard: [0, 'free'], weddingarch: [0, 'free'],
  pitprop: [0, 'free'], gamepole: [0, 'wall'], tiltrail: [0, 'free'], stand: [0, 'centre'], heraldboard: [0, 'lane'], kingstand: [0, 'centre'], heraldbox: [0, 'centre'], headframe: [0, 'free'], minehead: [0, 'free'],
  // the second batch (iq-m5-047): a hull and a boat face their bow to the water (turned by the placer or the set piece), a
  // barrow its door to the watch hut; a clamp is round
  hull: [1, 'free'], skiff: [1, 'free'], barrowmound: [0, 'free'], clamp: [0, 'free'],
  // round 6: a bridge's sides run with its deck (set by the bridge, each piece built for its place); the bell faces the
  // street it is shown to, the hides are hung along the yard
  landing: [1, 'free'], bridgestub: [1, 'free'], ferryboat: [1, 'free'],      // (iq-m5-146: set by the crossing, out over the water)
  ferryhut: [0, 'lane'], ferrybell: [0, 'lane'], waycross: [0, 'lane'], depthpost: [0, 'free'], bridgedeck: [1, 'free'], bridgework: [1, 'free'], banktimber: [0, 'free'],      // (iq-m5-216: the hut's door, the bell's rope and the cross's face to the road)
  riverboat: [1, 'free'], shipdeck: [1, 'free'], mast: [0, 'free'], deckhouse: [0, 'free'],      // (iq-m5-256: set by the deck's map)
  bridgewall: [1, 'free'], bellframe: [0, 'lane'], hiderack: [0, 'free'], kiln: [0, 'free'],
  unendbase: [0, 'free'], leanto: [0, 'centre'], litter: [0, 'free'], packmule: [1, 'free'], overhang: [0, 'centre'], delvemouth: [0, 'centre'],
  stack: [0, 'free'], strongtower: [0, 'lane'], castpit: [0, 'free'], shipgoods: [0, 'lane'], ropebay: [0, 'free'], tanvat: [0, 'free'], firepit: [0, 'free'], anchor: [0, 'free'],
  // the new country (iq-m5-187): the huts face their path, a tree-hall its square, a niche and a cliff path put their backs
  // to the rock, the ways run along their span (set by the trek's map), the rest is round or set by its own lie
  stormhut: [0, 'lane'], shieling: [0, 'lane'], treehall: [0, 'centre'], chainpath: [0, 'wall'], lampniche: [0, 'wall'], ropebridge: [1, 'free'], walkway: [1, 'free'], oreboat: [1, 'free'],
  bellows: [0, 'free'], waterfall: [0, 'free'], lanternpost: [0, 'free'], cairn: [0, 'free'], minepillar: [0, 'free'], gianttree: [0, 'free'], larch: [0, 'free'], krummholz: [0, 'free'], juniper: [0, 'free'],
  wallow: [0, 'free'], wolfden: [0, 'free'], shedskin: [0, 'free'], mammothbed: [0, 'free'], eyrie: [0, 'free'], stagring: [0, 'free'], ashvent: [0, 'free'], hoard: [0, 'free'], charbones: [0, 'free'], pyrenest: [0, 'free'], scorchperch: [0, 'free'], burnfeather: [0, 'free'], hornscrape: [0, 'free'], tuskrest: [0, 'free'], stormtree: [0, 'free'], serpentrock: [0, 'free'], gibbetroost: [0, 'free'], denmouth: [0, 'free'], clawtrunk: [0, 'free'], eggclutch: [0, 'free'], shellscrape: [0, 'free'], cocoons: [0, 'free'],      /* (the great beasts' spoor, iq-m5-277: lying where it fell) */
  meadow: [0, 'free'], scree: [0, 'free'], drift: [0, 'free'], windcrust: [0, 'free'], serac: [0, 'free'], crevasse: [0, 'free'], cornice: [0, 'free'], icefall: [0, 'free'], fern: [0, 'free'], wildflower: [0, 'free'], weedclump: [0, 'free'], fieldrock: [0, 'free'], foxglove: [0, 'free'], buttress: [0, 'free'], nurselog: [0, 'free'],
  suitstand: [0, 'wall'], armstable: [0, 'free'], helmshelf: [0, 'wall'], polerack: [0, 'wall'], swordbarrel: [0, 'free'], toolrack: [0, 'wall'], cooltable: [0, 'free'], potionshelf: [0, 'wall'], alembic: [0, 'free'],
  herbtable: [0, 'free'], jewelcase: [0, 'wall'], boltrack: [0, 'wall'], garmentrail: [0, 'wall'], breadtable: [0, 'free'], goodsshelf: [0, 'wall'],      // the trades' goods on show (iq-m5-273)
  trophyboard: [0, 'wall'], trophyroundel: [0, 'wall'], trophyplaque: [0, 'wall'], trophygreat: [0, 'wall'], trophycase: [0, 'free'], trophystand: [0, 'free'], shardcase: [0, 'free'], trophyplinth: [0, 'free'], trophyrack: [0, 'wall'], trophychest: [0, 'wall'],      // (iq-m5-337b: turned to the aisle or the door by the trophy placing)
  netrack: [0, 'free'], creels: [0, 'free'], mooring: [0, 'free'], punt: [0, 'free'], boatshed: [0, 'free'], plinth: [0, 'free'], showstand: [0, 'wall'], showcase: [0, 'wall'],
  // the third batch (iq-m5-189): a cutter's bench backs onto its wall, the cage's barred side and the stage face the fair's clearing, a
  // smack its bow to the water like a skiff (set by the caller), a channel runs its way (set by the caller)
  // a dungeon room's standing dressing (iq-m5-209): backs to the wall, or round, turned by view/dundress.js
  hoardpile: [0, 'free'], hoardmound: [0, 'free'], coinheap: [0, 'free'], reservecoffer: [0, 'wall'], chestpile: [0, 'wall'], lockcage: [0, 'wall'], treasurestand: [0, 'wall'], raidspoils: [0, 'wall'], ingotstack: [0, 'free'], goldrack: [0, 'wall'], vaultrack: [0, 'wall'], vaultarmour: [0, 'wall'], vaultplinth: [0, 'free'], vaultdoor: [0, 'wall'],      // the treasure room's (iq-m5-311)
  boneshelf: [0, 'wall'], coalbin: [0, 'wall'], culvert: [0, 'wall'], hullribs: [0, 'wall'], bier: [0, 'free'], coffin: [0, 'free'], rimeurn: [0, 'free'], ropecoil: [0, 'free'], nest: [0, 'free'],
  cutwheel: [0, 'wall'], icehole: [0, 'free'], hazelring: [0, 'free'], slagrun: [0, 'free'], cagewagon: [0, 'centre'], stagewagon: [0, 'centre'], smack: [1, 'free'], cattlepen: [0, 'free'], sluicegate: [0, 'free'], reedstack: [0, 'free']};
/* the north's own props (M6.7, iq-m5-352, view/northprops.js): each its group, footprint and facings; a lamp, a fire
   basket, the long hearth, the try-works and the glass oven give light; what faces a lane turns to it */
for (const [g, L] of Object.entries(NORTH_PROPS)) for (const [id, [w, h, turns]] of Object.entries(L)){ M(g, id); set(id, Object.assign({foot: [w, h]}, turns >= 2 ? {turn: 4} : {}));
  FRONT[id] = [0, /^(oillamp|stavecross|runestone|hidestall|eagleperch|glassoven|tryworks)$/.test(id) ? 'lane' : 'free']; }
set('oillamp', {light: LIGHT.lantern, space: 4}); set('firebasket', {light: {k: 'fire', z: 28, sched: 'dusk'}, space: 4}); set('longfire', {light: {k: 'fire', z: 6, sched: 'always'}});
set('tryworks', {light: {k: 'fire', z: 6, sched: 'always'}}); set('glassoven', {light: {k: 'fire', z: 9, sched: 'always'}});
for (const id of ['whalearch', 'oillamp', 'firebasket', 'stavecross', 'mootpole', 'armillary', 'starstone', 'runestone']) set(id, {solo: true});
/* twice the art (15 Dec, src/world/more/): every zone's new pieces, each its group, footprint, facings, light and what
   people will do with it */
for (const [id, e] of Object.entries(MORE)){ if (C[id]) throw new Error('more: ' + id + ' is already in the catalogue'); M(e.g, id); set(id, Object.assign({foot: e.foot}, e.turns >= 2 ? {turn: 4} : {}, e.wet ? {wet: true} : {}));
  for (const k of ['solo', 'space', 'aff', 'biomes', 'season', 'cond', 'life', 'low']) if (e[k] != null) set(id, {[k]: e[k]});
  if (e.light) set(id, {light: typeof e.light === 'string' ? LIGHT[e.light] : e.light}); if (e.b) set(id, {b: e.b});
  FRONT[id] = e.front || [0, 'free']; }
for (const [id, [front, facing, mirror]] of Object.entries(FRONT)) set(id, mirror ? {front, facing, mirror: true} : {front, facing});

/* ------------------------------------------------------------------ the reading side */
export const CATALOGUE = C;
export const entry = id => C[id] || null;
/* solid, soft or walk; an id the catalogue does not know is solid (and the policing flags it) */
export const blockOf = id => (C[id] && C[id].b) || 'solid';
export const isSolid = id => blockOf(id) === 'solid';
export const isSoft = id => blockOf(id) === 'soft';
/* a variant that says its turn (src/world/place.js faces things): the look in its low bits, then the turn, 0 to 3 quarters
   (each quarter takes the front one way round: +y, +x, -y, -x). An old variant from an entry's turn on is a quarter
   turned (its footprint swapped), as before */
const FACED = 4096;
export const faced = (look, rot) => (lookOf(look) & 1023) | FACED | ((rot & 3) << 10);
export const isFaced = v => ((v | 0) & FACED) !== 0;
/* the look a variant draws (its goods, its colours), without its turn */
export const lookOf = v => ((v | 0) & FACED) ? (v | 0) & 1023 : v | 0;
/* how many quarters variant v of id is turned */
export function rotOf(id, v){ v = v | 0; if (v & FACED) return (v >> 10) & 3; const e = C[id]; return e && e.turn != null && v >= e.turn ? 1 : 0; }
/* is variant v of a model turned a quarter (its footprint swapped)? */
export const turned = (id, v) => (rotOf(id, v) & 1) === 1;
/* the cells a thing takes, [w, h], after its turn */
export function footOf(id, v){ const e = C[id], f = (e && e.foot) || [1, 1]; return turned(id, v) ? [f[1], f[0]] : [f[0], f[1]]; }
/* has it a front (a way it faces)? and which way its front faces as built, and as placed (variant v): 0 +y, 1 +x, 2 -y, 3 -x */
export const facingOf = id => (C[id] && C[id].facing) || null;
export const directional = id => !!(C[id] && C[id].facing && C[id].facing !== 'free');
/* pieces whose backs are plain boards (437; the user, 26 Dec: "weird looking turn"): seen from behind they read as a loose
   panel, so indoors they stand with their fronts to the eye (the ways 0 and 1, backed onto the two far walls), never the
   other way about; the placers of the Quarter's and the towns' rooms refuse them so turned (./place.js G.eye). Open racks,
   chairs and backless benches read from every side and may face any way */
const BLANK_BACK = /^(settle|hisettle|dresser|curio_cabinet|ledgershelf|pigeonholes|helmshelf|boltrack|goodsshelf|potionshelf|boneshelf\d?|bookcase\d?|px_shoeshelf|hx_(inglesettle|guardsettle|boothsettle|armswall|longdresser|guildshrine|librarybay|scrollrack|range|bakeoven|winerack|bootrack|toolwall|bureau|readingcarrel|sedilia|splintrack|kitrack|hayrack|platecupboard|cheeserack|applerack|meatsafe|linenpress|alecask|caskrack|trestlestack)|bx_(backbar\d|booth))$/;
export const blankBack = (id, v) => BLANK_BACK.test(id) && (frontOf(id, v | 0) | 0) >= 2;
export function frontOf(id, v){ const e = C[id]; if (!e || e.front == null) return null; const f0 = typeof e.front === 'function' ? e.front(lookOf(v)) : e.front; return (f0 + rotOf(id, v)) & 3; }
/* the turn that faces id's front most nearly along (tx, ty), from the turns allowed (rots); ties go to the first */
export function rotToward(id, look, tx, ty, rots){ const e = C[id]; if (!e || e.front == null) return 0; const f0 = typeof e.front === 'function' ? e.front(lookOf(look)) : e.front;
  let best = rots[0], bs = -1e9; for (const r of rots){ const [dx, dy] = DIRS[(f0 + r) & 3], s = dx*tx + dy*ty; if (s > bs + 1e-9){ bs = s; best = r; } } return best; }
/* the turns, best first, that face id towards (tx, ty) */
export function rotsToward(id, look, tx, ty, rots){ const e = C[id], f0 = e && e.front != null ? (typeof e.front === 'function' ? e.front(lookOf(look)) : e.front) : 0;
  return rots.map((r, k) => { const [dx, dy] = DIRS[(f0 + r) & 3]; return [r, dx*tx + dy*ty, k]; }).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(q => q[0]); }
/* a mirrored sprite faces its front the other way of the two the eye sees (+y and +x swap); away-facing ones cannot */
export const mirrorOf = d => d === 0 ? 1 : d === 1 ? 0 : d;
/* the yard's things each their own (view/yardart.js): how many looks a placer means by its variant, and how many versions
   there are of each; the version by its cell, so no two side by side are alike (dx: how far a road has moved on under
   its cells). Looks only: the meaning, the turn and the cell stay */
const OWN = {haystack: [1, 6], barrow: [1, 4], cookpot: [1, 4], signpost: [3, 4], weaponrack: [4, 4], beehives: [1, 4], privy: [2, 4],
  barrelstack: [3, 4], cratestack: [3, 4], crate: [3, 4], sacks: [3, 4], cargo: [4, 3], baskets: [3, 3], rainbarrel: [2, 3], flowerbed: [4, 3],      /* (and goods, view/goodsart.js) */
  milestone: [3, 4], dummy: [3, 3], target: [3, 3], kennel: [1, 4], shed: [1, 6], cellartrap: [2, 2], pump: [2, 3], anvil: [2, 3], armourstand: [3, 3], pot: [4, 3],      /* (view/streetart.js) */
  strongbox: [1, 4], showcase: [1, 4], dressform: [5, 3], creels: [3, 3], peatstack: [1, 4], tx_noticepillar: [1, 4], tx_snowman: [1, 6], bollard: [2, 3],
  tradebales: [1, 3], tx_cargonet: [1, 2], tx_anchorchain: [1, 2], tx_crabpots: [1, 3], tx_netheap: [1, 3], tx_bellbuoy: [1, 3], serac: [1, 6], icefall: [1, 4], krummholz: [1, 6]};      /* (shop pieces and curios, view/shopart.js; the quay's, view/quayart.js) */
const ownLook = (id, v, x, y) => { const e = OWN[id]; if (!e) return v; const h = Math.imul((x >> 2) + 31, 374761393) ^ Math.imul((y >> 2) + 17, 668265263); return faced(lookOf(v) % e[0] + e[0]*((x*2 + y*3 + (h >>> 13) % 7) % e[1]), rotOf(id, v)); };
export function ownLooks(objs, dx){ for (const o of objs) if (OWN[o.type]) o.v = ownLook(o.type, o.v, o.x + (dx | 0) + 4096, o.y + 4096); }
/* the light a placed thing gives, in the props' own terms ('candle', 'lamp', 'hearth', 1 for a fire), or null */
export function lightOf(id){ const L = C[id] && C[id].light; if (!L) return null; return L.k === 'fire' ? 1 : L.k === 'torch' ? null : L.k; }
export const lightSpec = id => (C[id] && C[id].light) || null;
/* where a fire's flame stands on its sprite (iq-m5-116, the user: "fire still floats above its torch or brazier"): the
   flame's foot in pixels above the sprite's anchor (the coals in a brazier's bowl, the embers under a cooking pot), and a
   small flame where the fire is a cook's, under the pot; every sprite with a fire's light has one (the world police reads
   the atlas: the foot lands on the sprite's own pixels) */
export const FLAME = {brazier: {lift: 7},      /* (13 Nov, the user: "the fire is still burning above the actual fire pit": the iron brazier is drawn 6 lower than its spot, its coals 6 above that; 12 hung the flame over the bowl) */ f_brazier_stone: {lift: 12}, campfire: {lift: 1}, f_cookfire: {lift: 3, small: true}};
export const flameOf = id => FLAME[id] || null;
/* the sprite a sprite entry is drawn with (an entry may share another's art: f_rubble_heap is drawn as f_rubble) */
export const spriteOf = id => (C[id] && C[id].k === 'sprite' && C[id].art) || id;
/* the model a model entry is drawn with */
export const modelOf = id => (C[id] && C[id].k === 'model' && C[id].art) || id;
export const isTree = id => !!(C[id] && C[id].tree);
export const isBush = id => !!(C[id] && C[id].bush);
export const isLow = id => !!(C[id] && C[id].low);
export const stopsLight = id => !!(C[id] && C[id].opaque);
/* a field rock's look (view/rockmodels.js): its shape and its turn by its cell, a mossy or a snowy one always so, any other
   in the stone of its country (stoneOf: 0 grey, 1 a farmland's buff, 2 mossy, 3 under snow, 4 the Cinder Reach's basalt) */
export const stoneOf = d => !d ? 0 : d.rock === 'snow' || !d.rock && d.snow ? 3 : d.rock === 'ash' || d.cinder ? 4 : d.rock === 'moss' ? 2 : d.region === 'heartland' || d.terrain === 'farm' ? 1 : 0;
export function stoneLook(v, x, y, stone){ let h = Math.imul(x + 4127, 374761393) ^ Math.imul(y + 4211, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); h = (h ^ (h >>> 16)) >>> 0;
  const k = (v & 15) >= 14 ? 14 + (h & 1) : (v & 15) >= 8 ? 8 + h % 6 : v >> 4 === 3 && h % 5 < 2 ? 8 + (h >> 4) % 6 : h % 8; return faced(k + 16*(v >> 4 || stone), (h >> 8) & 1); }
/* the sprite things that stand outdoors drawn as their 3D model instead: marks each (p.r3) and returns the models to draw */
/* (d, dx: the map they lie on, for its stone, and how far a road has moved on under its cells) */
export function as3d(props, outdoor, trees, d, dx){ const out = []; for (const p of props){ const e = C[p.type]; if (!e || !e.as3d || p.r3 === false || e.tree3d && !trees) continue; const x = Math.floor(p.x), y = Math.floor(p.y); if (!outdoor(x, y)) continue;
  p.r3 = true; const V = e.as3d[1], hv = ((x*7 + y*13) >>> 0), v = Array.isArray(V) ? V[hv % V.length] : V + (e.as3d[2] ? hv % e.as3d[2] : 0);
  if (e.tree3d){ const [fw, fh] = footOf(e.as3d[0], v); out.push({type: e.as3d[0], v, x: x - (fw - 1)/2, y: y - (fh - 1)/2, w: fw, h: fh, from: p, tree: true, season: e.season3d || null}); continue; }      // a 2x2 crown centred on the sprite's cell
  if (e.as3d[0] === 'fieldrock'){ out.push({type: 'fieldrock', v: stoneLook(v, x + (dx | 0), y, p.stone != null ? p.stone : stoneOf(d)), x, y, w: 1, h: 1, from: p}); continue; }
  if (p.type === 'f_stump' && d && d.terrain){ out.push({type: 'cx_stump', v: v & 3, x, y, w: 1, h: 1, from: p}); continue; }      /* (out in the country a felled tree's stump; by a house the chopping block) */
  out.push({type: e.as3d[0], v: ownLook(e.as3d[0], p.face != null ? faceAs(e.as3d[0], v, p.face) : v, x, y), x, y, w: 1, h: 1, from: p}); } return out; }
/* a sprite drawn as its model, turned so its front faces the way the placer chose for the sprite (p.face); a model that
   is not square keeps its footprint's run (it is drawn on the sprite's own cell) */
function faceAs(m, v, dir){ const e = C[m]; if (!e || e.front == null) return v; const [w, h] = (e.foot || [1, 1]), base = rotOf(m, v), rots = w === h ? [0, 1, 2, 3] : [base, base + 2 & 3];
  const f0 = typeof e.front === 'function' ? e.front(lookOf(v)) : e.front, r = rots.find(q => ((f0 + q) & 3) === dir); return faced(lookOf(v), r != null ? r : rotToward(m, v, DIRS[dir][0], DIRS[dir][1], rots)); }
/* a bed laid head to its wall, drawn a hair earlier than what shares its front cell's row (iq-m5-335p) */
export const BED_DK = -.02;
/* the things a person lies on (and an anvil) drawn as their 3D models at a person's scale (iq-m5-055): each sprite with
   in3d becomes its model. A bed takes its own cell and the next along the wall it backs onto (else the next out from
   it), its head at its own cell; the second cell is reported (block) so a view can keep its walkers off it; where no
   cell is free the sprite stays. isFloor(x, y): a floor cell; only(x, y): which cells to do (optional). Each prop done
   is marked (p.r3) and given p.bed {cx, cy, dx, dy, look} (the bed's middle and the way from its head to its foot) so a
   sleeper lies in it. No random numbers: the same props give the same beds */
/* (the user, 12 Dec: "why do dungeons have regular beds? if its monsters it should be something else than beds, or at least
   dirty nasty beds / related assets") where the monsters of a lair sleep: a bunk in a dungeon is laid as their own bedding
   (view/propart.js lairbed) by the setting's kind, each picked from its list by its cell so a guard room is not all one
   heap: 0 soiled straw with a hide, 1 pelts, 2 a nest of kelp and rags, 3 roots and moss, 4 a filthy pallet, 5 a rotted
   pallet under a grave-cloth. Not in the guild's own hall nor a raided hall, where people sleep in beds */
export const LAIR_BEDS = {crypt: [5, 4], sewer: [2, 4, 0], mine: [1, 0, 5], feyhall: [3], forge: [4], frost: [1, 5], fort: [4, 5, 1], quarry: [1, 0], temple: [3, 0], wreck: [2, 5], giant: [1, 0],
  karrow: [5, 2], rimeice: [1], weald: [3], fells: [1], crater: [5, 1], rootdeep: [3, 0], canopy: [3], eyrie: [0, 1], icecity: [1, 5], shiphowe: [5, 2], seacave: [2], lightsring: [1, 3]};
export function lairBedding(props, set){ const L = LAIR_BEDS[set] || [0, 1];
  for (const p of props){ if (p.type !== 'f_bunk' || p.m3 || p.r3) continue; const h = ((Math.floor(p.x)*73856093) ^ (Math.floor(p.y)*19349663)) >>> 0; p.m3 = 'lairbed'; p.m3v = L[h % L.length] + 6*((h >> 4) % 4); }
  return props; }
/* a candle stand's look by its cell: no two alike beside each other, across a corner or two cells off (it went by a sum that
   came round again on one diagonal, so a room's stood alike in a slanting row) */
export const candleLook = (x, y) => ((x + 2*y + ((x + y) >> 1)) % 6 + 6) % 6;
export function inside3d(props, isFloor, o){ o = o || {}; const out = [], busy = new Set(props.map(p => Math.floor(p.x) + ',' + Math.floor(p.y))), used = new Set();
  const free = (x, y) => isFloor(x, y) && !busy.has(x + ',' + y) && !used.has(x + ',' + y) && !(o.blocked && o.blocked(x, y));
  for (const p of props){ const e = C[p.type], as = e && (e.in3d || o.homes && !p.chest && e.home3d); if (!as || p.r3) continue; const x = Math.floor(p.x), y = Math.floor(p.y); if (o.only && !o.only(x, y)) continue;
    const [m0, n, looks] = as, m = p.m3 || m0, look = p.m3v != null ? p.m3v : ((x*7 + y*13) >>> 0) % 4;      /* (p.m3: a bed of its own, the Master Emeritus's four-poster and Jovane's bed, iq-m5-321) */
    if (n === 1){ p.r3 = true; let v = m === 'candlestand' ? candleLook(x, y) : looks ? ((x*7 + y*13) >>> 0) % looks : 0; if (C[m] && C[m].front != null){ const dir = p.face != null ? p.face : [0, 1, 2, 3].find(k => !isFloor(x - DIRS[k][0], y - DIRS[k][1]) && isFloor(x + DIRS[k][0], y + DIRS[k][1])); v = faceAs(m, v, dir != null ? dir : 0); }      /* (its back to the wall, its face to the room) */
      out.push({type: m, v, x, y, w: 1, h: 1, from: p}); continue; }
    /* (the king-sized four-poster, one piece two cells across, iq-m5-321: laid by its first half; the second half keeps its
       cells and its sleeper's place, the bed drawn once over both) */
    if (m === 'kingbed' && p.m3dir){ const [dx, dy] = p.m3dir, ex = x + dx, ey = y + dy; used.add(ex + ',' + ey); if (o.block) o.block(ex, ey); p.r3 = true;
      /* (laid in two parts, iq-m5-435: the bed, then whoever sleeps in it, the far half first, then the canopy on its near
         posts and its hangings: as one piece it stood over them both and neither was ever seen asleep) */
      p.bed = {cx: (x + ex)/2 + .5, cy: (y + ey)/2 + .5, dx, dy, look, type: m, half: .46, blanket: [-.2, .7], after: look ? .51 : 1.5};
      if (!look) for (const part of [1, 2]) out.push({type: m, v: faced(part << 2, dx > 0 ? 0 : dx < 0 ? 2 : dy > 0 ? 3 : 1), x: Math.min(x, ex), y: Math.min(y, ey), w: 2, h: 2, from: p, whole: true, part, dk: part === 2 ? .03 : 0});
      continue; }
    const wallY = !isFloor(x, y - 1) || !isFloor(x, y + 1), wallX = !isFloor(x - 1, y) || !isFloor(x + 1, y);
    const along = [...(wallY ? [[1, 0], [-1, 0]] : []), ...(wallX ? [[0, 1], [0, -1]] : [])], out2 = [[0, 1], [1, 0], [0, -1], [-1, 0]].filter(d => !along.some(a => a[0] === d[0] && a[1] === d[1]));
    const dir = p.m3dir && free(x + p.m3dir[0], y + p.m3dir[1]) ? p.m3dir : along.concat(out2).find(([dx, dy]) => free(x + dx, y + dy)); if (!dir) continue;      /* (p.m3dir: a way it must run, the four-poster's two halves side by side) */
    const [dx, dy] = dir, ex = x + dx, ey = y + dy, rot = dx > 0 ? 0 : dx < 0 ? 2 : dy > 0 ? 3 : 1;
    used.add(ex + ',' + ey); if (o.block) o.block(ex, ey); p.r3 = true;
    /* (a two-tier bunk, iq-m5-334g: two beds, the lower and the upper, its sleepers drawn between its three parts so
       nothing of it stands over them and nothing of them through it: the part behind the lower sleeper, the upper bed,
       the open side's posts, rails and ladder; view/bedlay.js BUNK) */
    /* (a bed laid on purpose, head to its wall (p.m3dir: the Barracks, the lodgings, Captains' Row), drawn a hair before
       what shares its front cell's row, iq-m5-335p: the one-cell thing beside its head (a locker, a desk) stands in front
       of the head's side and was drawn under the bed's upper parts, the bunks seeming to stand over their neighbours;
       BED_DK, its sleepers moved with it so they stay between the bed's parts) */
    const sh = p.m3dir ? BED_DK : 0;
    if (m === 'bunkbed'){ const B0 = {cx: (x + ex)/2 + .5, cy: (y + ey)/2 + .5, dx, dy, look, blanket: [-.22, .58]};
      p.bed = Object.assign({type: 'bunkbed', after: .492 + sh, dk: sh}, B0); p.bedTop = Object.assign({}, B0, {type: 'bunktop', look: 3 - look, after: .4945 + sh, dk: sh, top: true});
      for (const [part, dk] of [[1, 0], [2, .004], [3, .0062]]) out.push({type: m, v: faced(look | part << 2 | rot << 4, rot), x: Math.min(x, ex), y: Math.min(y, ey), w: dx ? 2 : 1, h: dy ? 2 : 1, from: p, dk: dk + sh, part});
      continue; }
    p.bed = {cx: (x + ex)/2 + .5, cy: (y + ey)/2 + .5, dx, dy, look, type: m}; if (sh){ p.bed.dk = sh; p.bed.after = .52 + sh*2; }
    if (m === 'childbed') Object.assign(p.bed, {blanket: [-.14, .56], half: .27, foot: .34});      /* (within its rails, a small child's feet short of its end, iq-m5-435) */
    if (m === 'loftbed') p.bed.blanket = [.04, .62];      /* (up on the loft the blanket from the waist to the mattress's foot, short of the rail: the sleeper's head, shoulders and arms seen from below, iq-m5-336a, iq-m5-336b) */
    out.push({type: m, v: faced(look, rot), x: Math.min(x, ex), y: Math.min(y, ey), w: dx ? 2 : 1, h: dy ? 2 : 1, from: p, ...(sh ? {dk: sh} : {})}); }
  return out; }
/* a dungeon floor's things drawn in 3D (d3): marks each (p.r3) and returns the models to draw, with their condition */
export function dungeon3d(props){ const out = []; for (const p of props){
    if (p.part){ p.r3 = true; continue; }      // a cell under a whole piece (R1-B): drawn by its head's model
    if (p.big){ p.r3 = true; out.push({type: p.big, v: p.big === 'sarcophagus' && p.searched ? (p.bv | 8) : p.bv, x: Math.floor(p.x), y: Math.floor(p.y), w: p.bw, h: p.bh, from: p}); continue; }
    if (p.plinth && p.type === 'statue'){ p.r3 = true; out.push({type: 'statueplinth', v: faced(0, p.prot | 0), x: Math.floor(p.x), y: Math.floor(p.y), w: 1, h: 1, from: p}); continue; }
    const e = C[p.type]; if (!e || !e.d3) continue; p.r3 = true;
  out.push({type: e.d3[0], v: e.d3[1], cond: e.d3[2] || null, x: Math.floor(p.x), y: Math.floor(p.y), w: 1, h: 1, from: p}); } return out; }
/* a dungeon floor's things drawn in 3D as the view draws them (src/main.js; read the same by tools/police/flat216.mjs):
   its crypt pieces (d3), what a person lies on (inside3d, from lie: a giant's floor leaves its graves as they are), and,
   under the open sky (a ruined fort, a quarry, a temple court, a wreck, a giant's barrow: sim/settings.js open, iq-m5-216),
   the yard's things as their 3D models like a town's (as3d; o.dress: the view's own dressing too), all but what is
   searched and changes its look there (it keeps the sprite of its look after: REASONS.searched). Marks each (p.r3) */
export function dungeonPieces(props, isFloor, o){ o = o || {}; let out = dungeon3d(props).concat(inside3d(o.lie || props, isFloor));
  if (o.open) out = out.concat(as3d((o.dress || props).filter(p => !p.r3 && !(C[p.type] && C[p.type].after)), () => true));
  return out; }
/* the reason a sprite whose 3D model exists may still be drawn flat in a situation ('indoors', 'woods', 'searched',
   'scale'), or null (src/world/rules.js REASONS; tools/police/flat216.mjs) */
export const flatWhy = (id, why) => (C[id] && C[id].flat && C[id].flat.includes(why)) ? why : null;
/* the dungeon's furniture table (sim/dungeon.js): what blocks, what is searched and its look after, what gives light */
export function furn(id){ const e = C[id]; if (!e) return {}; const o = {}; if (e.b === 'solid') o.solid = 1; if (e.search){ o.search = e.search; o.after = e.after; } const L = lightOf(id); if (L) o.light = L; return o; }
/* every id of a kind ('sprite', 'model', 'wall', 'decal', 'ground', 'building'...) */
export const idsOf = k => Object.keys(C).filter(id => C[id].k === k);
