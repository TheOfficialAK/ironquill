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
  campfire: {k: 'fire', z: 8, sched: 'always'}, lantern: {k: 'lamp', z: 40, sched: 'dusk', street: true}, lamp3d: {k: 'lamp', z: 37, sched: 'dusk', street: true}, oven: {k: 'hearth', z: 12, sched: 'day'}, shrine: {k: 'candle', z: 6, sched: 'always'}};

/* ------------------------------------------------------------------ sprites (assets/atlas.png, tools/art/*.py) */
// a dungeon's and a hall's furniture
def('sprite', 'furniture', `f_sarc f_coffin f_bookcase_l f_bookcase_r f_desk f_lectern f_altar f_bunk f_table f_barrels f_sacks f_rack f_skulls f_candelabra
  icrate istand ianvil statue brazier ipillar f_pillar_broken f_cage f_rack_rust f_beam f_candles f_sarc_broken f_banner_torn f_brazier_stone f_stalag
  f_throne f_dummy f_butt f_hearth f_planter f_kegs f_maptable f_globe f_cot f_apothecary f_basin f_bandages f_screen f_stove f_sauna_bench f_tub f_towels f_massage
  f_brokentable f_crate_broken f_scaffold f_woodpile f_cart f_fence_u f_fence_v f_standard f_hay f_fountain f_well f_lamp f_sarc_open f_coffin_open
  ichest iforge itable0 itable1 itomb pedestal f_rubble_heap=f_rubble f_cache f_cache_open`);
def('sprite', 'furniture', `f_urn f_urn_s f_urn_broken f_urn_s_broken f_dead f_dead_looted f_gold f_stool f_bones f_shackles f_web f_bedroll f_bucket f_rubble
  f_weeds f_weeds2 f_flowers f_fern f_spa_bucket f_spa_candles candles f_bench`, {b: 'soft'});
for (const id of ['f_weeds', 'f_weeds2', 'f_flowers', 'f_fern']) C[id].g = 'nature';
// the dungeon's searchables (sim/run.js searches them; what they look like afterwards)
for (const [id, s, a] of [['f_sarc', 'tomb', 'f_sarc_open'], ['f_coffin', 'coffin', 'f_coffin_open'], ['f_urn', 'urn', 'f_urn_broken'], ['f_urn_s', 'urn', 'f_urn_s_broken'], ['f_dead', 'dead', 'f_dead_looted'],
  ['f_gold', 'gold', 'gone'], ['f_bookcase_l', 'books'], ['f_bookcase_r', 'books'], ['f_desk', 'desk'], ['f_lectern', 'books'], ['f_altar', 'altar'], ['f_bunk', 'bunk'], ['f_barrels', 'barrel'],
  ['f_sacks', 'sacks'], ['f_rack', 'rack'], ['icrate', 'crate', 'f_crate_broken'], ['istand', 'stand']]) set(id, a ? {search: s, after: a} : {search: s});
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
  f_willow: ['fen'], f_birch: ['fen', 'hills', 'wood'], f_tree2: ['fen', 'hills', 'wood', 'field'], f_oak: ['hills', 'field', 'wood'], f_poplar: ['field', 'wood'], f_tree: ['field', 'wood'],
  f_autumn: ['field', 'wood'], f_autumn2: ['field', 'wood'], f_sapling: ['hills', 'field', 'wood']};
for (const [id, biomes] of Object.entries(TREE_SPRITES)) def('sprite', 'nature', id, {tree: 1, biomes, season: true});
const UNDER_SPRITES = {f_rock_snow: [['snow'], 1], f_rocks: [['snow', 'ash', 'hills', 'field', 'wood', 'fen'], 1], f_log: [['snow', 'fen', 'wood', 'hills'], 1], f_deadbush: [['snow', 'ash'], 0], boulder: [['ash', 'hills', 'snow', 'wood', 'field', 'fen'], 1],
  f_reeds: [['fen', 'wood', 'field', 'hills', 'snow'], 0], f_tallgrass: [['fen', 'hills', 'field', 'wood'], 0], f_shrooms: [['fen', 'wood'], 0], f_rock_moss: [['fen', 'hills', 'wood', 'field'], 1], f_bracken: [['hills', 'wood'], 0],
  f_bush: [['hills', 'field', 'wood'], 0], f_bush_berry: [['wood'], 0], f_bush_flower: [['field', 'wood'], 0], f_stump: [['wood', 'ash', 'field', 'hills'], 1]};
for (const [id, [biomes, solid]] of Object.entries(UNDER_SPRITES)) def('sprite', 'nature', id, {b: solid ? 'solid' : 'soft', biomes, bush: /^f_(bush|bush_berry|bush_flower|bracken|tallgrass)$/.test(id) || undefined});
set('f_fern', {bush: true, biomes: ['wood', 'fen', 'hills']}); set('f_reeds', {aff: ['water', 'fen'], wet: true});        // reeds grow in the shallows as well as on the bank set('f_weeds2', {biomes: ['field', 'wood', 'hills', 'fen']});
// animals that stand about (a hen pecking); animal homes are models
// animals walk (view/citymap.js, view/hallmap.js) and live round their homes (coops, kennels): none is placed standing still
def('walker', 'animal', 'a_hen a_chicken a_dog a_cat a_horse a_horse_b a_horse_c', {b: 'soft', life: {walks: true}});

/* ------------------------------------------------------------------ 3D models (src/view/propart.js) */
const M = (g, list, base) => def('model', g, list, base);
M('street', 'fountain_grand fountain fountain_small buttercross cross pillory gallows monument statue_small well pump trough noticeboard signpost milestone innsign shrine stonebench lamp lamppost bench stall booth marketcart');
M('vehicle', 'handcart haywain wagon cartgo');
M('street', 'crane cargo barrelstack cratestack rainbarrel planter pot barrow firewood woodstack haystack sacks crate washline bollard orecart');
M('home', 'dovecote beehives kennel coop');
M('building', 'privy shed tower windmill tent lychgate');
M('wall', 'hedge hedgetall wall_lo wall_post fence paling');
M('decor', 'grave flowerbed topiary column strongbox counter oven breadrack dressform clothtable spapool hotspring longtable');
M('furniture', 'weaponrack armourstand target dummy bannerpole ringrope anvil grindstone hitchrail');
M('nature', 'oak birch willow poplar autumntree blossomtree fir yew fruittree');
// footprints (cells across x and y), and the variant from which a model is turned a quarter (its footprint swaps)
for (const [id, w, h] of [['fountain_grand', 6, 6], ['fountain', 5, 5], ['fountain_small', 2, 2], ['cross', 2, 2], ['buttercross', 4, 4], ['trough', 2, 1], ['gallows', 2, 3], ['monument', 2, 2],
  ['haywain', 2, 1], ['wagon', 2, 1], ['marketcart', 2, 1], ['crane', 2, 2], ['dovecote', 2, 2], ['shed', 2, 1], ['lychgate', 2, 1], ['tower', 3, 3], ['windmill', 3, 3], ['spapool', 2, 2], ['hotspring', 2, 2],
  ['cartgo', 4, 1], ['oak', 2, 2], ['willow', 2, 2], ['stall', 2, 1], ['hitchrail', 2, 1], ['tent', 2, 2], ['longtable', 2, 1]]) set(id, {foot: [w, h]});
for (const id of ['trough', 'haywain', 'wagon', 'marketcart', 'shed', 'lychgate', 'longtable', 'washline', 'orecart']) set(id, {turn: 4});
set('stall', {turn: 5}); set('hitchrail', {turn: 8});
// walked under or through; low enough to be drawn into the ground; trees and their crowns
set('lychgate', {b: 'walk', aff: ['churchyard']});
for (const id of ['hedge', 'fence', 'paling', 'wall_lo', 'wall_post', 'grave', 'flowerbed']) set(id, {low: true});
for (const [id, crown, biomes] of [['oak', 1, ['field', 'wood', 'hills']], ['birch', 1, ['fen', 'snow', 'hills', 'wood', 'field']], ['willow', 1, ['fen', 'field', 'wood']], ['poplar', 1, ['field', 'wood', 'ash']],
  ['autumntree', 1, ['ash', 'field', 'wood']], ['blossomtree', 1, ['field', 'fen', 'wood']], ['fir', 1, ['snow', 'hills', 'ash']], ['yew', 1, ['field', 'wood', 'hills', 'snow', 'fen', 'ash']], ['fruittree', 1, ['field', 'wood', 'fen', 'hills']]])
  set(id, {tree: crown, biomes, season: true});
// lights in 3D (phase 2): the lamps and lanterns, the wayside shrine's candles, the baker's oven
set('lamp', {light: LIGHT.lamp3d, space: 4}); set('lamppost', {light: LIGHT.lantern, space: 4}); set('shrine', {light: LIGHT.shrine}); set('oven', {light: LIGHT.oven});
// where things belong (the rules and the checks read these)
set('grave', {aff: ['churchyard', 'shrine']}); set('yew', {aff: ['churchyard', 'garden', 'green']}); set('fountain_grand', {aff: ['square']}); set('fountain', {aff: ['square', 'garden']}); set('fountain_small', {aff: ['garden', 'square', 'court']});
set('well', {aff: ['square', 'green', 'court', 'yard']}); set('buttercross', {aff: ['square']}); set('pillory', {aff: ['square']}); set('gallows', {aff: ['square', 'crossroads']});
set('hitchrail', {aff: ['inn', 'stables', 'garden']}); set('innsign', {aff: ['inn', 'tavern']}); set('crane', {aff: ['docks']}); set('trough', {aff: ['inn', 'stables', 'square', 'green', 'court', 'farm']});
set('stall', {cond: true, aff: ['square', 'market']}); set('booth', {cond: true, aff: ['square', 'market', 'docks']}); set('marketcart', {cond: true, aff: ['square', 'market']}); set('tent', {cond: true});
for (const id of ['shed', 'privy', 'dovecote', 'kennel', 'beehives', 'woodstack', 'haystack', 'barrow', 'firewood']) set(id, {cond: true});
set('dovecote', {life: {perch: true, home: 'dove'}}); set('kennel', {life: {home: 'dog'}}); set('beehives', {life: {home: 'bees'}}); set('coop', {life: {home: 'hen'}, aff: ['yard', 'farm', 'green', 'court'], cond: true});
// landmarks that never stand side by side with another of their kind (the policing checks)
for (const id of ['fountain_grand', 'fountain', 'fountain_small', 'buttercross', 'cross', 'pillory', 'gallows', 'monument', 'well', 'pump', 'noticeboard', 'signpost', 'milestone', 'innsign', 'shrine',
  'crane', 'windmill', 'dovecote', 'lamppost', 'lamp']) set(id, {solo: true});
// one thing drawn one way (iq-m5-034): outdoors in a town, the hall's courtyard or a road scene, these sprites are drawn
// as their 3D model, so a square never has a sprite bench beside a 3D one (the thing itself, and what blocks, is unchanged)
// (30 Oct, the user: "some town assets ... look odd, like the earliest design is still being used"): the market's flat
// stalls stand as 3D booths in their colours, the yards' barrels, kegs, crates and sacks, washing lines, bollards, ore
// tubs, planters, statues and the escort's wagon in 3D too; a third number varies the look from cell to cell
for (const [id, m, v, n] of [['f_well', 'well', 1], ['f_bench', 'bench', 0], ['f_lamp', 'lamp', 0], ['f_cart', 'handcart', 0, 4], ['f_fence_u', 'fence', 0], ['f_fence_v', 'fence', 4],
  ['f_hay', 'haystack', 0], ['f_sign', 'signpost', 0], ['f_woodpile', 'firewood', 0],
  ['f_stall_r', 'booth', 0], ['f_stall_g', 'booth', 1], ['f_stall_b', 'booth', 2], ['f_stall_y', 'booth', 3], ['f_barrels', 'barrelstack', 0, 3], ['f_kegs', 'barrelstack', 1], ['icrate', 'crate', 0, 3],
  ['f_sacks', 'sacks', 0, 3], ['f_washline', 'washline', 0, 2], ['f_bollard', 'bollard', 0, 2], ['f_orecart', 'orecart', 0], ['f_planter', 'planter', 0, 4], ['statue', 'statue_small', 0, 2], ['f_wagon', 'wagon', 0]]) set(id, {as3d: n ? [m, v, n] : [m, v]});
// depth everywhere (30 Oct, the user: "this should be done for all assets across all surfaces"): a town's and the hall's
// trees drawn as flat sprites stand as the 3D trees of their kind (src/world/rules.js SPECIES: the oak for the broad
// tree, the birch for the light one, the fir for the pines, snowy where the sprite was), a few variants from cell to
// cell; the road scenes and the camps keep their sprite woods (their dense forest reads as one, each tree with its own
// soft shadow and contact shadow, src/gfx/depth.js); saplings, dead and charred trees have no 3D kind and stay sprites
for (const [id, m, vs] of [['f_tree', 'oak', [0, 1, 2]], ['f_oak', 'oak', [0, 1, 2]], ['f_tree2', 'birch', [0, 1]], ['f_birch', 'birch', [0, 1]], ['f_birch_snow', 'birch', [0, 1]],
  ['f_autumn', 'autumntree', [0, 1, 2]], ['f_autumn2', 'autumntree', [1, 2]], ['f_poplar', 'poplar', [0]], ['f_pine', 'fir', [0, 2]], ['f_spruce', 'fir', [2]], ['f_pine_snow', 'fir', [1, 3]], ['f_willow', 'willow', [0, 1]]])
  set(id, {as3d: [m, vs], tree3d: true, season3d: null});
set('f_birch_snow', {season3d: 'winter'});
// the dungeon's first 3D pieces (iq-m5-034): a crypt's pillars stand as dark stone columns (a broken one fallen in), its
// anvils in 3D; the floor plan, what blocks and every fight are exactly as before (drawn so, not placed so)
set('ipillar', {d3: ['column', 1]}); set('f_pillar_broken', {d3: ['column', 1, 'ruined']}); set('ianvil', {d3: ['anvil', 0]});
// made, and kept back on purpose
set('cartgo', {unused: 'drawn only as a moving cart (view/propart.js cartArt), never placed'});

// what stops light (view/lightcast.js): tall solid stone that throws a shadow behind it
def('sprite', 'decor', 'pillar'); for (const id of ['ipillar', 'f_pillar_broken', 'statue', 'pillar']) set(id, {opaque: true});
set('pillar', {unused: 'the old round pillar; the hall and the dungeons stand ipillar'});

/* ------------------------------------------------------------------ wall pieces (on a back wall, a face L or R) */
def('wall', 'wall', 'itorch ibanner iswords ishelf itapestry iherbs icross chains web niche idoor irack', {b: 'walk'});
set('itorch', {light: {k: 'torch', z: 18, sched: 'always'}});
set('idoor', {unused: 'a door in a wall; doors are drawn by the buildings and the floor plan, never as a piece'});
set('irack', {unused: 'the old wall rack, drawn as rack; the freestanding f_rack took its place'});

/* ------------------------------------------------------------------ decals (flat on the floor) and ground art */
def('decal', 'decal', 'd_stain d_moss d_puddle d_ash d_crack d_rubble d_bones d_straw d_papers d_rug d_circle d_coins d_runner d_weeds d_spatile d_spawet d_snow0 d_snow1 d_snow2 d_mud d_leaves d_dirt', {b: 'walk', low: true});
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
  shrine: [5, 5], temple: [11, 8], manor: [11, 8], store: [8, 7], castle: [11, 8], chapterhouse: [9, 8]};
for (const [use, foot] of Object.entries(USES)) C['bld_' + use] = {id: 'bld_' + use, k: 'building', g: 'building', b: 'solid', art: use, foot, cond: true, season: true, aff: [use]};
C.bld_chapterhouse.unused = 'a guild\'s chapter house in a city (the Treasury, iq-m5-035); placed through addWork';
// a work site while something is built (src/world/works.js): its scaffolding and its dressed stone, in 3D
M('set', 'scaffold stonepile', {life: {workers: true}});

/* ------------------------------------------------------------------ the reading side */
export const CATALOGUE = C;
export const entry = id => C[id] || null;
/* solid, soft or walk; an id the catalogue does not know is solid (and the policing flags it) */
export const blockOf = id => (C[id] && C[id].b) || 'solid';
export const isSolid = id => blockOf(id) === 'solid';
export const isSoft = id => blockOf(id) === 'soft';
/* is variant v of a model turned a quarter (its footprint swapped)? */
export const turned = (id, v) => { const e = C[id]; return !!(e && e.turn != null && (v | 0) >= e.turn); };
/* the cells a thing takes, [w, h], after its turn */
export function footOf(id, v){ const e = C[id], f = (e && e.foot) || [1, 1]; return turned(id, v) ? [f[1], f[0]] : [f[0], f[1]]; }
/* the light a placed thing gives, in the props' own terms ('candle', 'lamp', 'hearth', 1 for a fire), or null */
export function lightOf(id){ const L = C[id] && C[id].light; if (!L) return null; return L.k === 'fire' ? 1 : L.k === 'torch' ? null : L.k; }
export const lightSpec = id => (C[id] && C[id].light) || null;
/* the sprite a sprite entry is drawn with (an entry may share another's art: f_rubble_heap is drawn as f_rubble) */
export const spriteOf = id => (C[id] && C[id].k === 'sprite' && C[id].art) || id;
/* the model a model entry is drawn with */
export const modelOf = id => (C[id] && C[id].k === 'model' && C[id].art) || id;
export const isTree = id => !!(C[id] && C[id].tree);
export const isBush = id => !!(C[id] && C[id].bush);
export const isLow = id => !!(C[id] && C[id].low);
export const stopsLight = id => !!(C[id] && C[id].opaque);
/* the sprite things that stand outdoors drawn as their 3D model instead: marks each (p.r3) and returns the models to draw */
export function as3d(props, outdoor, trees){ const out = []; for (const p of props){ const e = C[p.type]; if (!e || !e.as3d || p.r3 === false || e.tree3d && !trees) continue; const x = Math.floor(p.x), y = Math.floor(p.y); if (!outdoor(x, y)) continue;
  p.r3 = true; const V = e.as3d[1], hv = ((x*7 + y*13) >>> 0), v = Array.isArray(V) ? V[hv % V.length] : V + (e.as3d[2] ? hv % e.as3d[2] : 0);
  if (e.tree3d){ const [fw, fh] = footOf(e.as3d[0], v); out.push({type: e.as3d[0], v, x: x - (fw - 1)/2, y: y - (fh - 1)/2, w: fw, h: fh, from: p, tree: true, season: e.season3d || null}); continue; }      // a 2x2 crown centred on the sprite's cell
  out.push({type: e.as3d[0], v, x, y, w: 1, h: 1, from: p}); } return out; }
/* a dungeon floor's things drawn in 3D (d3): marks each (p.r3) and returns the models to draw, with their condition */
export function dungeon3d(props){ const out = []; for (const p of props){ const e = C[p.type]; if (!e || !e.d3) continue; p.r3 = true;
  out.push({type: e.d3[0], v: e.d3[1], cond: e.d3[2] || null, x: Math.floor(p.x), y: Math.floor(p.y), w: 1, h: 1, from: p}); } return out; }
/* the dungeon's furniture table (sim/dungeon.js): what blocks, what is searched and its look after, what gives light */
export function furn(id){ const e = C[id]; if (!e) return {}; const o = {}; if (e.b === 'solid') o.solid = 1; if (e.search){ o.search = e.search; o.after = e.after; } const L = lightOf(id); if (L) o.light = L; return o; }
/* every id of a kind ('sprite', 'model', 'wall', 'decal', 'ground', 'building'...) */
export const idsOf = k => Object.keys(C).filter(id => C[id].k === k);
