/* A dungeon's rooms dressed by its kind and by what each room is, view only (iq-m5-195, the lushness and realism pass;
   iq-m5-209, the user's (12) of 11 Nov: "more standing furniture in dungeon rooms by the room's kind"; World design 27
   Oct, dungeons logical and built, furniture in use, polish and facing).
   The sim's own dressing (sim/dungeon.js DRESS_BY, a grand floor's set pieces) is a piece or two a room. Here the view adds
   - flat dressing (iq-m5-195): what a place of that kind gathers at the walls' feet and in its corners (rubble, bones,
     damp, roots, moss, a mine's dirt, ash, rime), painted into the floor's baked chunks with its decals (no cost a frame);
   - standing furniture in groups (iq-m5-209), by the dungeon's kind (crypt, the Cult's ash crypts, sewer, cave, den, mine,
     fey hall, forge, frost vault, fort, temple, quarry, wreck; a giant's barrow is a fort at a giant's size) and by what
     the room is (sim/dungeon.js: its type, a grand floor's set piece, rm.set, and where it lies: a dead end is a store, the
     room before the lair its antechamber, the room off the way in a guard room): a crypt's sarcophagi in a row and a bier
     between candle stands, an ossuary's shelves of bones, a guard room's weapon rack, table and stool, a store's casks,
     crates and sacks, a mine's ore cart, ore and pit props, a windlass, a forge's anvil, quench tub and coal bin, a
     library's cases and lectern, a frost vault's rimed urns, a sewer's culvert and sluice, a wreck's ribs and rope, a
     Cult altar between its candles, a den's nest and bone heap. Each group stands in a row along one back wall (the two
     walls the eye sees), its pieces facing into the room: the dungeon's own sprites where the sim already uses that
     thing (one thing drawn one way), the 3D models of view/propart.js for the rest (lit and shadowed like every model,
     sorted with the people as the floor's own 3D pieces are, view/world.js buildings).
   Never what the sim reads: the floor (`d`) is left untouched (the dressing kept beside it in a WeakMap by floor), seeded
   by the floor's seed and the cell, so it is the same every time the floor is drawn and on a replay. Nothing standing
   where the party goes: the walks the sim's own pathfinder takes through a room (every doorway to every other, to the
   room's middle and to every chest, key, searched piece, puzzle device and the stairs) and a cell either side of them are
   kept clear, as are two cells round every doorway, a cell round every prop of the sim's, the cell under each of the
   floor's wall lights and banners, and the camp a long dungeon's night would pitch in the room (sim/dungeoncamp.js
   campSpot's middle and beds, worked out the same way). At draw time a piece also gives way to a night's camp or a
   quest's aim that lands on it. Kept clear of the flat dressing too: doorways and the cells inside them, stairs, gates
   and seals, traps, puzzles and their devices, chasms and bridges, a dais, keys, chests and a puzzle's devices with a
   cell round them, loot, and every prop's own cell. */
import { seenCells } from './lairlife.js';
import { TOWER_BANDS, bandKey } from './towerdress.js';
import { ringOf } from './towerring.js';
import { leftOn } from './towerlife.js';
import { EL } from './puzzleart.js';      // a ledge's lift      // the Unending's bands' own pieces (R10)
import { findPath } from '../sim/path.js';
import { entry, faced, rotToward } from '../world/catalogue.js';
import { floorPlacer } from '../world/place.js';      // the placer over a finished floor, the atlas's rules on (place2)
import { GIANT_SCALE } from '../world/rules.js';
import { art, artReady, artSteps } from './propart.js';
import { campLay, swept, scrubbed } from './campset.js';      /* a night's camp: its small pieces' cells, the litter cleared */
import { scarPlan } from './roomscars.js';
const T = {VOID: 0, FLOOR: 1};
/* groups: false brings back iq-m5-195's one or two standing pieces a room (the shots' before); empty: the share of rooms
   left bare; perRoom: groups by the room's floor area [cells, groups]...; budget: ms a frame to paint new 3D pieces */
export const DUNDRESS = {on: true, wall: .6, corner: .8, open: .1, standing: .7, groups: true, empty: .18, perRoom: [[14, 0], [24, 1], [60, 2], [130, 3], [1e9, 4]], most: 9, budget: 3, more: .75};
/* more: the density knob for twice the art's pieces (15 Dec, the dx_ groups below): their groups' weight against the old
   ones' (0 leaves them out, 1 weighed as the old, .75 a little under so each kind still shows its own first). The number of groups a room takes is perRoom's (so the
   frame's cost stays as it was); the later density step (after WebGL) raises perRoom and most. */
/* what each kind gathers: flat at the walls' feet (wall), in the open floor now and then (open); stand: iq-m5-195's single
   standing piece (kept for the shots' before, DUNDRESS.groups false) */
const KINDS = {
  tenement: {wall: [['d_ash', 3], ['d_puddle', 1], ['d_dirt', 2]], open: [['d_ash', 2], ['d_dirt', 1], ['d_puddle', 1]], stand: [['f_barrels', 1], ['f_sacks', 1]]},
  crypt:  {wall: [['d_rubble', 3], ['f_rubble', 2], ['d_bones', 3], ['f_bones', 2], ['d_crack', 2], ['d_moss', 1], ['d_stain', 1]], open: [['d_crack', 3], ['d_stain', 2], ['d_bones', 1]], stand: [['f_skulls', 2], ['f_crate_broken', 1]]},
  cult:   {wall: [['d_ash', 4], ['f_bones', 2], ['d_stain', 3], ['d_rubble', 2], ['f_rubble', 1]], open: [['d_ash', 3], ['d_stain', 2]], stand: [['f_skulls', 2]]},
  sewer:  {wall: [['d_puddle', 3], ['d_moss', 3], ['d_stain', 2], ['f_rubble', 1], ['d_mud', 2]], open: [['d_puddle', 3], ['d_stain', 2], ['d_mud', 1]], stand: [['f_crate_broken', 2], ['f_barrels', 1]]},
  cave:   {wall: [['f_rocks', 3], ['f_rock_moss', 2], ['d_weeds', 3], ['f_shrooms', 2], ['d_dirt', 2], ['d_rubble', 2]], open: [['d_dirt', 3], ['d_rubble', 1], ['d_puddle', 1]], stand: [['f_stalag', 2], ['f_rocks', 1]]},
  den:    {wall: [['f_bones', 3], ['d_bones', 3], ['d_straw', 2], ['f_rocks', 2], ['d_dirt', 2]], open: [['d_dirt', 2], ['d_bones', 2], ['d_straw', 1]], stand: [['f_skulls', 1], ['f_rocks', 1]]},
  mine:   {wall: [['f_rubble', 3], ['d_rubble', 3], ['f_rocks', 2], ['d_dirt', 3], ['f_bucket', 1]], open: [['d_dirt', 3], ['d_rubble', 1]], stand: [['f_orecart', 2], ['f_beam', 2], ['f_orepile', 1], ['f_crate_broken', 1]]},
  fey:    {wall: [['d_leaves', 3], ['d_moss', 3], ['d_weeds', 3], ['f_shrooms', 3]], open: [['d_leaves', 3], ['d_moss', 1]], stand: [['f_rock_moss', 2], ['f_shrooms', 1]]},
  forge:  {wall: [['d_ash', 3], ['f_rubble', 2], ['d_stain', 2], ['d_rubble', 2], ['f_bucket', 1]], open: [['d_ash', 2], ['d_stain', 1]], stand: [['f_orepile', 2], ['f_crate_broken', 1], ['f_barrels', 1]]},
  frost:  {wall: [['d_snow1', 3], ['d_snow0', 2], ['f_rocks', 2], ['d_crack', 2], ['d_rubble', 1]], open: [['d_snow0', 3], ['d_crack', 1]], stand: [['f_stalag', 1], ['f_crate_broken', 1]]},
  fort:   {wall: [['d_straw', 3], ['d_rubble', 2], ['f_rubble', 2], ['d_stain', 1], ['f_bones', 1], ['d_crack', 1]], open: [['d_straw', 2], ['d_crack', 1], ['d_stain', 1]], stand: [['f_crate_broken', 2], ['f_barrels', 2], ['icrate', 1]]},
  temple: {wall: [['d_rubble', 3], ['f_rubble', 2], ['d_moss', 2], ['d_crack', 2], ['d_papers', 1]], open: [['d_crack', 3], ['d_moss', 1]], stand: [['f_rubble', 1]]},
  quarry: {wall: [['f_rocks', 4], ['f_rubble', 3], ['d_rubble', 3], ['d_dirt', 2]], open: [['d_dirt', 2], ['d_rubble', 2]], stand: [['f_rocks', 2], ['f_crate_broken', 1]]},
  wreck:  {wall: [['d_puddle', 3], ['d_weeds', 3], ['d_moss', 2], ['f_rubble', 1]], open: [['d_puddle', 3], ['d_weeds', 1]], stand: [['f_crate_broken', 2], ['f_barrels', 2]]},
  // the north's own (M6.8)
  crater: {wall: [['d_ash', 3], ['f_rocks', 3], ['d_crack', 3], ['d_rubble', 2]], open: [['d_crack', 3], ['d_ash', 2]], stand: [['m:starshard', 2], ['f_rocks', 1]]},
  rootdeep: {wall: [['d_dirt', 3], ['d_leaves', 2], ['f_shrooms', 2], ['d_moss', 2], ['f_rock_moss', 1]], open: [['d_dirt', 3], ['d_leaves', 1]], stand: [['m:rootknot', 2], ['f_shrooms', 1]]},
  canopy: {wall: [['d_leaves', 4], ['d_moss', 2], ['d_straw', 1]], open: [['d_leaves', 3]], stand: [['m:canopyrail', 1], ['m:fern', 1]]},
  eyrie:  {wall: [['d_snow1', 2], ['d_straw', 3], ['f_bones', 2], ['f_rocks', 2]], open: [['d_snow0', 2], ['d_straw', 1]], stand: [['m:nest', 1], ['f_rocks', 1]]},
  icecity: {wall: [['d_snow1', 3], ['d_snow0', 2], ['d_crack', 2], ['d_rubble', 1]], open: [['d_snow0', 3], ['d_crack', 1]], stand: [['m:icecarve', 1], ['f_crate_broken', 1]]},
  shiphowe: {wall: [['d_dirt', 3], ['d_bones', 2], ['f_bones', 2], ['d_rubble', 2], ['d_moss', 1]], open: [['d_dirt', 3], ['d_bones', 1]], stand: [['f_skulls', 1], ['m:furbale', 1]]},
  seacave: {wall: [['d_puddle', 4], ['d_weeds', 3], ['f_rocks', 2], ['d_moss', 2]], open: [['d_puddle', 3], ['d_weeds', 1]], stand: [['m:creelheap', 2], ['f_rocks', 1]]},
  // the White Downs' two: chips and flints in the galleries; the banks' own turf, a molehill, what the sheep left
  chalk:  {wall: [['f_rubble', 3], ['d_rubble', 3], ['f_rocks', 2], ['d_crack', 2], ['f_bucket', 1]], open: [['d_rubble', 2], ['d_crack', 2]], stand: [['m:px_flintstack', 2], ['m:px_chalkheap', 2]]},
  // the Hundred Meres' two: a house's things where the water left them, weed grown up through it; chips and offcuts, blades, stacks
  undermere: {wall: [['d_weeds', 3], ['d_puddle', 2], ['d_moss', 2], ['f_rubble', 1]], open: [['d_puddle', 1], ['d_weeds', 1]], stand: [['m:px_weedpillar', 3], ['m:px_sunkdresser', 1], ['m:px_drownclock', 1]]},
  logworks: {wall: [['d_rubble', 2], ['f_bucket', 1], ['d_crack', 1]], open: [['d_rubble', 1]], stand: [['m:px_logcrib', 3], ['m:px_sawstack', 2], ['m:px_bladerack', 1]]},
  // the Grey Sound's two: pools and weed under the boards, piles and creels; salt fallen in lumps, loaves as they were left
  staithe: {wall: [['d_puddle', 3], ['d_weeds', 3], ['d_moss', 2], ['f_rubble', 1]], open: [['d_puddle', 2], ['d_weeds', 1]], stand: [['m:px_tidepile', 3], ['m:creelheap', 1], ['f_barrels', 1]]},
  saltern: {wall: [['d_rubble', 3], ['f_rubble', 2], ['d_crack', 3], ['f_bucket', 1]], open: [['d_crack', 2], ['d_rubble', 1]], stand: [['m:px_saltloaves', 3], ['m:px_saltpillar', 1]]},
  banks:  {wall: [['d_weeds', 3], ['f_rocks', 2], ['d_dirt', 2], ['d_bones', 1]], open: [['d_weeds', 2], ['d_dirt', 1]], stand: [['m:px_bankpost', 2], ['f_rocks', 1]]},
  lightsring: {wall: [['d_snow1', 3], ['d_snow0', 2], ['f_rocks', 2], ['d_crack', 1]], open: [['d_snow0', 3]], stand: [['m:lightstone', 2], ['f_rocks', 1]]},
  karrow: {wall: [['d_rubble', 3], ['f_rubble', 2], ['d_dirt', 2], ['d_crack', 2]], open: [['d_rubble', 2], ['d_crack', 1]], stand: [['f_orepile', 1], ['m:pitprop', 1]]},
  rimeice: {wall: [['d_snow1', 3], ['d_snow0', 3], ['d_crack', 2]], open: [['d_snow0', 3]], stand: [['f_stalag', 2], ['m:rimeurn', 1]]},
  weald: {wall: [['d_leaves', 3], ['d_moss', 3], ['f_shrooms', 2], ['d_weeds', 2]], open: [['d_leaves', 2], ['d_moss', 1]], stand: [['m:rootknot', 1], ['f_shrooms', 1]]},
  fells: {wall: [['f_rocks', 3], ['d_snow1', 2], ['d_rubble', 2], ['f_bones', 1]], open: [['d_snow0', 2], ['d_rubble', 1]], stand: [['f_rocks', 2], ['m:nest', 1]]}};
/* the standing groups (iq-m5-209): {k: the kinds it suits (null: any), r: the rooms it suits ('any': every room but the
   way in and the lair), w: weight, p: its pieces along the wall in order ('m:' a 3D model, '@' its look; 'bookcase' the
   case for that wall), gap: cells between pieces}. A group too long for the wall's free run is cut short from its end. */
const G = (k, r, w, p, gap) => ({k: k ? new Set(k.split(' ')) : null, r: new Set(r.split(' ')), w, p, gap: gap || 0});
/* twice the art (15 Dec, src/view/more/dun.js): what fell, what grew, what was built and left, against the back walls of
   every kind of dungeon (their weight times DUNDRESS.more) */
const GX = (k, r, w, p, gap) => Object.assign(G(k, r, w, p, gap), {dx: true});
const MOREG = [
  // the ruined: a ceiling come down, arches and colonnades broken, statues toppled, stairs to nowhere, a bridge snapped
  GX('crypt temple fort cult frost karrow', 'any', 2, ['m:dx_rubblefan']),
  GX('crypt temple quarry fort karrow', 'any', 2, ['m:dx_rubblefan3']),
  GX('crypt temple fort', 'hall ante throne shrine', 2, ['m:dx_ruinarch']),
  GX('crypt temple', 'hall ante shrine', 2, ['m:dx_brokencolumn', 'm:dx_arcfrag', 'm:dx_statuestump'], 1),
  GX('temple crypt', 'hall throne ante', 2, ['m:dx_columnrow']),
  GX('temple crypt fort', 'hall ante', 1, ['m:dx_toppledstatue', 'm:dx_colossushand']),
  GX('temple', 'hall throne shrine ante', 1, ['m:dx_colossushead']),
  GX('temple crypt fey', 'hall shrine ante', 1, ['m:dx_driedfountain']),
  GX('crypt temple fort', 'hall stairs store', 1, ['m:dx_brokenstair', 'm:dx_rubbleheap']),
  GX('crypt temple fort cave', 'hall lake', 1, ['m:dx_bridgespan']),
  // the dead: ossuary niches, coffins stood up, loculi, a dead-cart, grave candles, a row of chest tombs
  GX('crypt', 'crypt hall ante store', 3, ['m:dx_ossuary', 'm:dx_skullheap']),
  GX('crypt cult', 'ossuary crypt hall', 2, ['m:dx_ossuary3']),
  GX(null, 'ossuary', 2, ['m:dx_ossuary3', 'm:dx_charnel']),
  GX('crypt temple', 'crypt hall ante', 2, ['m:dx_uprightsarc']),
  GX('crypt frost', 'crypt hall store', 2, ['m:dx_loculi', 'm:dx_tombslab'], 1),
  GX('crypt cult', 'crypt store hall', 1, ['m:dx_deadcart', 'm:dx_charnel']),
  GX('crypt temple', 'crypt shrine ante', 2, ['m:dx_gravecandles', 'm:dx_sarcrow', 'm:dx_gravecandles']),
  GX('crypt cult den', 'any', 1, ['m:dx_skullheap', 'm:dx_charnel']),
  // the Cult's: a ring of stones, a slab between braziers, a menhir and its idol, a throne of bones
  GX('cult', 'shrine ante hall', 3, ['m:dx_ritualarc']),
  GX('cult', 'shrine ante crypt', 2, ['m:dx_brazier', 'm:dx_sacrifice', 'm:dx_brazier']),
  GX('cult', 'any shrine', 2, ['m:dx_ritualstone', 'm:dx_candletree', 'm:dx_idol'], 1),
  GX('cult den crypt', 'boss throne', 1, ['m:dx_torchstand', 'm:dx_bonethrone', 'm:dx_torchstand']),
  // the keepers': chains in the wall, cages, a gibbet, the rack and the maiden, a pillory; a fort's barricades and engines
  // the Crucible's landings and yards (its homes are furnished by the floor itself: sim/dungeon.js HOME_KIT)
  ...[['m:kx_landshrine@4', 'm:kx_pram@2'], ['m:kx_tub@5', 'm:kx_pump@2'], ['m:kx_coal@3'], ['m:kx_letters@5']].map(L => GX('tenement', 'landing', 3, L)),
  ...[['m:kx_washline@3'], ['m:kx_clogs@2', 'm:kx_landshrine@7'], ['m:kx_shift@1'], ['m:kx_pump@4', 'm:kx_tub@1', 'm:kx_tub@6'], ['m:kx_garden@2']].map(L => GX('tenement', 'landing', 2, L)),
  ...[['kitchen', ['range', 'laid'], ['tub', 'landshrine']], ['bunks', ['bunks', 'bunks'], ['clogs', 'landshrine']], ['washhouse', ['pump', 'tub', 'mangle'], ['washline']], ['school', ['school', 'letters'], ['toys', 'toys']], ['cobbler', ['cobbler', 'clogs'], ['bunks']], ['pawn', ['pawn'], ['pawn', 'pram']],
    ['sickroom', ['sick', 'landshrine'], ['sick']], ['shrine', ['landshrine', 'garden', 'landshrine'], ['wake']], ['coal', ['coal', 'coal'], ['coal', 'tub']], ['pigeons', ['pigeons', 'pigeons'], ['coal']], ['rent', ['rent', 'letters'], ['letters']], ['wake', ['wake', 'landshrine'], ['laid']], ['garden', ['garden', 'pump'], ['garden']],
    ['barber', ['barber', 'tub'], ['letters']], ['toys', ['toys', 'toys'], ['bunks', 'pram']], ['letters', ['letters', 'letters'], ['rent']]].flatMap(([h, ...Q]) => Q.map((L, i) => GX('tenement', h, 3 - i, L.map((p, k) => `m:kx_${p}@${(h.length*3 + i*2 + k*5) % 8}`)))),
  GX('fort cult crypt', 'guard store secret', 2, ['m:dx_wallchains', 'm:dx_wallchains@1', 'm:dx_shackles']),
  GX('fort cult', 'guard ante store', 2, ['m:dx_cagerow', 'm:dx_gibbet'], 1),
  GX('cult fort', 'guard secret', 1, ['m:dx_rack', 'm:dx_ironmaiden']),
  GX('fort', 'guard entrance hall', 1, ['m:dx_pillory', 'm:dx_wallchains']),
  GX('fort', 'hall guard armoury ante', 2, ['m:dx_barricade', 'm:dx_siegestones']),
  GX('fort', 'hall armoury ante', 1, ['m:dx_ballista']),
  GX('fort', 'hall ante entrance', 1, ['m:dx_siegedebris', 'm:dx_siegestones']),
  GX('crypt temple cult fort forge frost karrow', 'hall ante guard throne', 1, ['m:dx_torchstand']),
  GX('cult forge den', 'hall ante', 1, ['m:dx_firebowl']),
  // the forgotten: cobwebbed shelves, a scroll rack, a great web and its eggs, rotten crates
  GX('crypt temple fort cult frost', 'library store', 2, ['m:dx_webshelf', 'm:dx_scrollrack']),
  GX(null, 'library', 1, ['m:dx_webshelf1', 'm:dx_greatweb']),
  GX('crypt cave den sewer', 'store secret hall', 1, ['m:dx_greatweb', 'm:dx_spidereggs']),
  GX('crypt fort sewer wreck', 'store', 2, ['m:dx_rotcrates', 'm:dx_webshelf1']),
  // a mine's workings: a cart on its rails, a chute, a shaft, a tool rack and powder, a kibble, spoil, a sluice, a windlass
  GX('mine karrow', 'any gallery', 3, ['m:dx_railcart']),
  GX('mine', 'any gallery', 2, ['m:dx_orechute', 'm:dx_kibble']),
  GX('mine karrow', 'any', 2, ['m:dx_timbershaft', 'm:dx_pitlamp']),
  GX('mine quarry karrow', 'any', 2, ['m:dx_toolrack', 'm:dx_powderkegs', 'm:dx_pitlamp']),
  GX('mine quarry', 'any', 2, ['m:dx_spoilheap', 'm:dx_kibble']),
  GX('mine', 'store hall gallery', 1, ['m:dx_sluicebox']),
  GX('mine quarry', 'hall gallery stairs', 1, ['m:dx_windlass']),
  GX(null, 'gallery', 2, ['m:dx_railcart', 'm:dx_pitlamp']),
  GX('quarry', 'any', 2, ['m:dx_boulders', 'm:dx_rubbleheap']),
  // a sewer's: a drain's mouth over its pool, a burst pipe, a rats' nest, a flooded sink, a weir, a swamped boat
  GX('sewer', 'any cistern', 3, ['m:dx_drainmouth', 'm:dx_floodpool']),
  GX('sewer', 'any', 2, ['m:dx_burstpipe', 'm:dx_ratnest']),
  GX('sewer', 'hall store cistern', 2, ['m:dx_floodpool3']),
  GX('sewer wreck', 'any cistern', 1, ['m:dx_weirsteps']),
  GX('sewer wreck seacave', 'any', 1, ['m:dx_sunkboat', 'm:dx_eeltraps']),
  GX(null, 'cistern', 2, ['m:dx_weirsteps', 'm:dx_drainmouth']),
  // the frozen: falls down the wall, icicles, spikes, a rime pillar, the dead in the ice, a throne of it
  GX('frost rimeice', 'any', 3, ['m:dx_frozenfall']),
  GX('frost rimeice', 'hall ante lake', 2, ['m:dx_frozenfall3']),
  GX('frost rimeice icecity', 'any', 2, ['m:dx_iciclecurtain', 'm:dx_icespikes']),
  GX('frost rimeice', 'any', 2, ['m:dx_rimepillar', 'm:dx_icemound', 'm:dx_icespikes']),
  GX('frost icecity rimeice', 'hall store guard', 1, ['m:dx_frozendead', 'm:dx_frozencrates']),
  GX('icecity', 'any', 2, ['m:dx_frozencrates', 'm:dx_frozencrates@1']),
  GX('frost icecity rimeice', 'throne boss', 1, ['m:dx_icethrone']),
  // what grew: roots through the wall, fungus, glowcaps, moss, amber; crystal out of the rock
  GX('cave rootdeep weald fey', 'any', 2, ['m:dx_rootwall']),
  GX('rootdeep weald', 'any', 2, ['m:dx_rootwall3']),
  GX('rootdeep weald cave crypt', 'any', 1, ['m:dx_hangroots', 'm:dx_mossstone']),
  GX('fey cave rootdeep weald', 'any', 3, ['m:dx_fungus', 'm:dx_greatcap']),
  GX('fey cave weald canopy', 'any', 2, ['m:dx_glowcaps', 'm:dx_bracketstump', 'm:dx_glowcaps']),
  GX('fey', 'any shrine', 2, ['m:dx_mossstone', 'm:dx_driedfountain']),
  GX('rootdeep weald', 'any', 2, ['m:dx_amberroot', 'm:dx_bracketstump']),
  GX('cave crater fey', 'any', 2, ['m:dx_crystals']),
  GX('cave crater', 'any lake', 2, ['m:dx_crystal1', 'm:dx_geode'], 1),
  GX('cave crater', 'hall store', 1, ['m:dx_crystalvein']),
  // a cave's own stone: dripstone, flowstone, boulders, a column, a shelf, a drip pool
  GX('cave', 'any lake', 3, ['m:dx_stalagmites']),
  GX('cave seacave', 'any lake', 2, ['m:dx_flowstone']),
  GX('cave quarry fells', 'any', 2, ['m:dx_boulders', 'm:dx_clawrock']),
  GX('cave', 'any', 2, ['m:dx_cavecolumn', 'm:dx_drippool'], 1),
  GX('cave quarry', 'hall store', 1, ['m:dx_rockshelf']),
  GX(null, 'lake', 2, ['m:dx_drippool', 'm:dx_stalagmites']),
  // a lair's: nests of bones, a beast's ribs and skull, a carcass, a clawed rock, an eyrie's leavings
  GX('den cave fells', 'any', 3, ['m:dx_bonenest']),
  GX('den', 'hall store ante', 2, ['m:dx_bonenest3']),
  GX('den cave fells', 'any', 2, ['m:dx_greatribs', 'm:dx_beastskull']),
  GX('den fells eyrie', 'any', 2, ['m:dx_carcass', 'm:dx_clawrock']),
  GX('den cave', 'boss', 2, ['m:dx_bonenest3']),
  GX('eyrie fells', 'any', 2, ['m:dx_eyriebones', 'm:dx_rubbleheap']),
  // a forge's: the crucible and bellows, the casting bed and its slag
  GX('forge', 'any forge', 3, ['m:dx_crucible', 'm:dx_bellows']),
  GX('forge', 'any forge', 2, ['m:dx_ingotmoulds', 'm:dx_slagheap'], 1),
  GX(null, 'forge', 2, ['m:dx_bellows', 'm:dx_crucible', 'm:dx_ingotmoulds']),
  GX('forge karrow', 'any', 1, ['m:dx_slagheap', 'm:dx_firebowl']),
  // the north's: nets drying, a whale's skull, a shield wall, a rune cairn, a fallen star's crater
  GX('wreck seacave shiphowe', 'any', 2, ['m:dx_netdrape']),
  GX('seacave shiphowe', 'hall store lake', 2, ['m:dx_whaleskull']),
  GX('shiphowe', 'any', 2, ['m:dx_shieldwall']),
  GX('shiphowe lightsring', 'any shrine', 2, ['m:dx_runecairn', 'm:dx_firebowl'], 1),
  GX('crater', 'any', 3, ['m:dx_starcrater'])];
export const GROUPS = [
  // the dead (in 3D since the art pass of 11 Dec, never the flat sprite beside a 3D tomb): sarcophagi in a row, coffins, a bier between candle stands, an ossuary's shelves, urns
  G('crypt temple frost fort', 'crypt ossuary ante hall shrine store', 3, ['m:sarcophagus', 'm:sarcophagus@8', 'm:sarcophagus'], 1),
  G('crypt cult frost sewer', 'crypt ossuary hall store ante', 2, ['m:coffin', 'm:coffin@1', 'm:coffin@2'], 1),
  G('crypt temple cult', 'crypt shrine ante hall', 2, ['f_candelabra', 'm:bier', 'f_candelabra']),
  G('crypt temple cult frost', 'ossuary crypt hall ante store', 3, ['m:boneshelf', 'm:boneshelf@1', 'm:boneshelf']),
  G('crypt temple fey', 'crypt shrine hall store ante', 2, ['f_urn', 'f_urn_s', 'f_urn_broken']),
  // worship: an altar between its candles; the Cult's with its skulls, its cage and bone heap
  G('temple crypt fort frost', 'shrine throne ante', 2, ['f_candelabra', 'f_altar', 'f_candelabra']),
  G('cult', 'shrine ante crypt hall', 3, ['f_candelabra', 'f_altar', 'f_skulls', 'f_candelabra']),
  G('cult', 'guard ante hall store', 2, ['f_cage', 'f_bonepile', 'f_skulls']),
  // learning: cases and a lectern, a desk and stool by a candle stand
  G('crypt temple fort frost fey cult', 'library', 4, ['bookcase', 'bookcase', 'f_lectern', 'bookcase']),
  G('crypt temple fort frost cult', 'library hall', 1, ['f_desk', 'f_stool', 'f_candelabra']),
  // guards: a rack, a table and a stool, a cask; the armoury's stands and racks; the old crypts' rusted racks
  G('fort crypt temple frost forge cult quarry', 'guard armoury entrance ante throne', 3, ['m:weaponrack', 'f_table', 'f_stool', 'f_barrels']),
  G('fort forge temple frost', 'armoury guard throne ante', 2, ['m:shieldrack', 'm:armourstand', 'm:weaponrack@1']),
  G('crypt cult frost', 'armoury guard', 2, ['f_rack_rust', 'f_rack', 'f_rack_rust']),
  // stores: casks, crates and sacks; a chest; the broken leavings of the old places
  G('fort forge mine quarry temple', 'store key stairs hall guard entrance secret', 3, ['f_barrels', 'f_kegs', 'm:cratestack', 'f_sacks']),
  G('fort forge mine wreck sewer quarry', 'store hall ante', 2, ['m:gearchest', 'icrate', 'm:cratestack@1']),
  G('crypt sewer wreck cult frost temple cave', 'store hall entrance stairs secret', 2, ['f_crate_broken', 'f_barrels', 'f_urn_broken']),
  // a mine: an ore cart by its heap and a pit prop, props down the drift, a windlass over a bucket
  G('mine', 'any gallery', 3, ['f_orecart', 'f_orepile', 'm:pitprop']),
  G('mine', 'any gallery', 2, ['m:pitprop', 'f_beam', 'm:pitprop'], 1),
  G('mine quarry', 'gallery store stairs hall', 2, ['m:chainwinch', 'f_bucket', 'm:cratestack@2']),
  // a forge: the anvil, its quench tub and coal bin; a grindstone
  G('forge', 'any', 3, ['m:anvil', 'f_quench', 'm:coalbin']),
  G('forge mine', 'forge armoury store hall', 2, ['m:grindstone', 'm:coalbin@1', 'f_orepile']),
  G(null, 'forge', 3, ['m:anvil', 'f_quench', 'm:coalbin', 'm:grindstone']),
  // a frost vault: its rimed urns; coffins and ice
  G('frost', 'any', 3, ['m:rimeurn', 'm:rimeurn@1', 'm:rimeurn']),
  G('frost', 'crypt hall ante store', 1, ['f_coffin', 'f_stalag', 'f_coffin_open']),
  // a sewer: a culvert in the wall, the flotsam of its channels, a sluice
  G('sewer', 'any', 3, ['m:culvert']),
  G('sewer', 'any', 2, ['f_crate_broken', 'm:ropecoil', 'f_barrels']),
  G('sewer', 'any cistern', 1, ['m:sluicegate', 'm:ropecoil@1']),
  G(null, 'cistern', 2, ['m:culvert', 'f_urn']),
  // a wreck: its ribs, rope, casks, an anchor
  G('wreck', 'any', 3, ['m:hullribs', 'm:ropecoil']),
  G('wreck', 'any', 2, ['f_barrels', 'f_crate_broken', 'm:ropecoil@1']),
  G('wreck', 'hall store', 1, ['m:anchor']),
  // dens and caves: a nest and its bone heap, rocks and stalagmites
  G('den cave', 'any', 3, ['m:nest', 'f_bonepile']),
  G('den', 'any', 2, ['f_skulls', 'f_bonepile', 'm:nest@1']),
  G('cave quarry fey frost', 'any', 2, ['f_rocks', 'f_stalag', 'f_rock_moss']),
  G(null, 'lake', 2, ['f_rocks', 'f_stalag', 'f_rock_moss']),
  // a fey hall: mossed stones, mushrooms, ferns, an urn
  G('fey', 'any', 3, ['f_rock_moss', 'f_shrooms', 'f_urn']),
  G('fey', 'any', 2, ['m:fern', 'f_shrooms', 'm:fern@1']),
  // a quarry: stone piles and loose rock
  G('quarry', 'any', 3, ['m:stonepile', 'f_rocks', 'm:stonepile@1']),
  // the grand set pieces: an ossuary's shelves, a throne hall's stands and standards, a library's cases, a gallery's cart
  G(null, 'ossuary', 3, ['m:boneshelf', 'm:boneshelf', 'f_bonepile', 'm:boneshelf@1']),
  G(null, 'throne', 2, ['m:armourstand@1', 'f_standard', 'm:armourstand@1'], 1),
  G(null, 'library', 2, ['bookcase', 'f_lectern', 'bookcase']),
  G(null, 'gallery', 2, ['f_orecart', 'm:pitprop', 'f_orepile']),
  // the north's own (M6.8): the star's glass and its grit; roots through the walls with amber; a canopy's walkways; a
  // stormwing eyrie's nests; a frozen city's stalls and carvings; a ship-howe's oars, shields and its cargo; a sea cave's
  // creels and a whale's bones; the lights' ring of rune stones
  G('crater', 'any', 3, ['m:starshard', 'f_rocks', 'm:starshard@1']),
  G('crater', 'hall store ante boss', 2, ['m:starstone']),
  G('rootdeep', 'any', 3, ['m:rootknot', 'f_shrooms', 'm:rootknot@1'], 1),
  G('rootdeep canopy', 'any', 2, ['m:loghive', 'm:logpile']),
  G('canopy', 'any', 3, ['m:canopyrail', 'm:fern', 'm:canopyrail@1']),
  G('eyrie', 'any', 3, ['m:eyrienest', 'f_rocks']),
  G('eyrie lightsring', 'any', 2, ['f_bonepile', 'm:nest', 'f_rocks']),
  G('icecity', 'any', 3, ['m:icestall', 'm:icecarve']),
  G('icecity', 'hall store ante', 2, ['m:icestall@1', 'm:sledge', 'm:furbale']),
  G('shiphowe', 'any', 3, ['m:oarrack', 'm:runestone']),
  G('shiphowe', 'hall store crypt ante', 2, ['m:upboat', 'm:furbale', 'm:oarrack@1']),
  G('seacave', 'any', 3, ['m:creelheap', 'f_rocks', 'm:creelheap@1']),
  G('seacave', 'hall store lake', 2, ['m:whaleribs']),
  G('lightsring', 'any', 3, ['m:lightstone', 'f_rocks', 'm:lightstone@1'], 1),
  G('lightsring shiphowe', 'shrine ante throne', 2, ['m:runestone', 'm:lightstone', 'm:runestone@1'], 1),
  // the epics' four settings, as ordinary northern dungeons breed them: the Mattock Kings' halls, the ice caves, the
  // blighted weald, the high ledges
  G('karrow', 'any', 3, ['m:pitprop', 'f_orecart', 'm:pitprop@1'], 1),
  G('karrow', 'hall armoury guard throne', 2, ['m:weaponrack', 'm:anvil', 'm:shieldrack']),
  G('rimeice', 'any', 3, ['f_stalag', 'm:rimeurn', 'f_stalag']),
  G('rimeice', 'hall store', 2, ['m:icecarve', 'm:snowwall']),
  G('weald', 'any', 3, ['m:rootknot', 'f_shrooms', 'm:fern']),
  G('weald', 'hall store', 2, ['m:loghive', 'm:rootknot@1']),
  G('fells', 'any', 3, ['f_rocks', 'm:eyrienest', 'f_rocks']),
  G('fells', 'hall store ante', 2, ['m:runestone', 'm:sledge']),
  // the White Downs' (sim/downs.js): the flint miners' stacks and spoil, a candle ledge; the banks' old posts and a chalk-cut beast
  G('chalk', 'any', 3, ['m:px_flintstack', 'm:px_chalkheap', 'm:px_flintstack@1']),
  G('chalk', 'any', 2, ['m:px_chalkledge', 'm:px_flintstack']),
  G('chalk', 'hall store gallery', 1, ['m:px_chalkheap@1', 'm:dx_windlass']),
  G('banks', 'any', 3, ['m:px_bankpost', 'm:stonepile', 'm:px_bankpost@1']),
  G('banks', 'hall ante throne', 2, ['m:px_turfbeast']),
  G('chalk banks', 'boss', 1, ['f_bonepile', 'f_skulls']),
  // the Hundred Meres' (sim/meres.js): a parlour, a dresser with its plates still up, a clock that stopped; the cribs, the saws and the stacks
  G('undermere', 'any', 3, ['m:px_weedpillar', 'm:px_drownclock', 'm:px_weedpillar@2']),
  G('undermere', 'any', 3, ['m:px_sunkdresser', 'm:px_weedpillar@1']),
  G('undermere', 'hall store gallery', 2, ['m:px_undertable', 'm:px_drownclock@1']),
  G('undermere', 'hall store gallery', 1, ['m:px_sunkdresser@1', 'm:px_undertable@2']),
  G('logworks', 'any', 3, ['m:px_logcrib', 'm:px_sawstack', 'm:px_logcrib@2']),
  G('logworks', 'any', 2, ['m:px_bladerack', 'm:px_sawstack@1']),
  G('logworks', 'hall store gallery', 2, ['m:px_logpile', 'm:px_logcrib@1']),
  G('logworks', 'hall store gallery', 1, ['m:px_barkbundle', 'm:px_bladerack@1']),
  G('undermere logworks', 'boss', 1, ['f_bonepile', 'f_skulls']),
  // the Grey Sound's (sim/sound.js): a landing's piles and hoists, the boats that sank at their moorings; the salt works
  G('staithe', 'any', 3, ['m:px_tidepile', 'm:creelheap', 'm:px_tidepile@3']),
  G('staithe', 'any', 2, ['m:px_creelhoist', 'm:dx_rotcrates']),
  G('staithe', 'hall store gallery', 2, ['m:px_sunkbarge']),
  G('staithe', 'hall store gallery', 1, ['m:dx_netdrape', 'm:px_tidepile@2']),
  G('saltern', 'any', 3, ['m:px_saltloaves', 'm:px_saltpillar', 'm:px_saltloaves@2']),
  G('saltern', 'any', 2, ['m:px_brinevat', 'm:px_saltloaves@1']),
  G('saltern', 'hall store gallery', 1, ['m:px_brinevat@2', 'm:px_saltpillar@1']),
  G('seacave wreck', 'any', 1, ['m:px_tidepile@2']),
  G('staithe saltern', 'boss', 1, ['f_bonepile', 'f_skulls']),
  G('crater rootdeep canopy eyrie icecity shiphowe seacave lightsring karrow rimeice weald fells', 'boss', 1, ['f_bonepile', 'f_skulls']),
  // the lair: what the master keeps (one group at most, never in the arena's middle)
  G('crypt cult fort temple frost forge sewer quarry mine fey wreck', 'boss', 1, ['f_bonepile', 'f_cage']),
  G('cave den', 'boss', 2, ['f_bonepile', 'f_skulls']),
  ...MOREG];
/* the Unending's bands (R10): each band's litter from its base kind, and its own two pieces standing in its rooms */
for (const [b, T] of Object.entries(TOWER_BANDS)){ const K0 = KINDS[T.base] || KINDS.crypt; const noSq = l => b === 'heights' ? l.filter(([n]) => !/^d_snow/.test(n)) : l;      /* (the Frozen Heights' snow painted into the floor, view/settinglook.js, never square snow decals) */ KINDS['tw_' + b] = {wall: noSq(K0.wall), open: noSq(K0.open), stand: T.props.map(n => ['m:' + n, 2])};
}
const ANY = new Set(['hall', 'store', 'guard', 'ante', 'stairs', 'armoury', 'crypt', 'secret', 'entrance']);      // the rooms 'any' means (never a shrine, a library, the lair, the key's room or a set piece)
/* what stands taller than a man's shoulder (never under a wall light or banner) */
const TALL = new Set(['m:dx_rubblefan3', 'm:dx_brokenstair', 'm:dx_colossushead', 'm:dx_ruinarch', 'm:dx_driedfountain', 'm:dx_brokencolumn', 'm:dx_columnrow', 'm:dx_vastcolumn', 'm:dx_orechute', 'm:dx_timbershaft', 'm:dx_toolrack', 'm:dx_pitlamp', 'm:dx_burstpipe', 'm:dx_frozenfall', 'm:dx_frozenfall3', 'm:dx_iciclecurtain', 'm:dx_frozendead', 'm:dx_rimepillar', 'm:dx_rootwall', 'm:dx_rootwall3', 'm:dx_hangroots', 'm:dx_fungus', 'm:dx_greatcap', 'm:dx_crystals', 'm:dx_crystal1', 'm:dx_crystalvein', 'm:dx_ossuary', 'm:dx_ossuary3', 'm:dx_bonethrone', 'm:dx_uprightsarc', 'm:dx_loculi', 'm:dx_ritualarc', 'm:dx_ritualstone', 'm:dx_idol', 'm:dx_brazier', 'm:dx_torchstand', 'm:dx_candletree', 'm:dx_gibbet', 'm:dx_cagerow', 'm:dx_wallchains', 'm:dx_shackles', 'm:dx_ironmaiden', 'm:dx_webshelf', 'm:dx_webshelf1', 'm:dx_scrollrack', 'm:dx_greatweb', 'm:dx_spidereggs', 'm:dx_greatribs', 'm:dx_stalagmites', 'm:dx_flowstone', 'm:dx_cavecolumn', 'm:dx_rockshelf', 'm:dx_bellows', 'm:dx_runecairn', 'm:dx_amberroot', 'm:dx_icethrone', 'm:dx_shieldwall', 'm:dx_netdrape',      /* (twice the art's, 15 Dec) */
  'm:starstone', 'm:rootknot', 'm:icestall', 'm:oarrack', 'm:lightstone', 'm:runestone', 'm:icecarve', 'm:canopyrail', 'bookcase', 'f_candelabra', 'f_rack', 'f_rack_rust', 'f_cage', 'f_standard', 'f_altar', 'f_stalag', 'm:boneshelf', 'm:pitprop', 'm:weaponrack', 'm:armourstand', 'm:sluicegate', 'm:anchor', 'm:hullribs', 'm:culvert', 'm:chainwinch', 'm:shieldrack', 'm:rimeurn']);
const SET_ROLE = {throne: 'throne', ossuary: 'ossuary', library: 'library', forge: 'forge', cistern: 'cistern', lake: 'lake', gallery: 'gallery', court: 'throne'};
/* the kind of a dungeon from its setting, or its site's kind and country (sim/puzzles.js placeWhere) */
export function dressKind(where){
  if (!where) return 'crypt'; const s = where.set, k = where.kind, t = where.terrain;
  { const b = bandKey(where); if (b) return 'tw_' + b; }      // a band of the Unending (view/towerdress.js)
  if (s && KINDS[s]) return s; if (s === 'feyhall') return 'fey'; if (s === 'giant') return 'fort';
  if (k === 'cave') return 'cave'; if (k === 'den') return 'den'; if (k === 'mine' || k === 'dig') return 'mine'; if (k === 'tower' || k === 'gate') return 'fort'; if (k === 'abbey') return 'temple';
  if (t === 'ash') return 'cult'; if (t === 'marsh' || t === 'fen') return 'sewer'; if (t === 'snow' || t === 'frost') return 'frost';
  return 'crypt';
}
/* what a room is, for its dressing: a grand floor's set piece, else its type, else where it lies (a dead end a store, the
   room before the lair its antechamber, the room off the way in a guard room) */
const KARN_HOMES = ['kitchen', 'cobbler', 'bunks', 'pawn', 'washhouse', 'toys', 'coal', 'shrine', 'pigeons', 'school', 'wake', 'barber', 'rent', 'sickroom', 'garden', 'letters'];
export function roomRole(d, rm, ten){
  if (rm.home) return rm.home;      // (a home in the Crucible's tenements, sim/vast.js HOMES)
  if (ten && rm.type !== 'secret') return Math.min(rm.w, rm.h) >= 7 && Math.max(rm.w, rm.h) >= 10 ? 'landing' : KARN_HOMES[(Math.imul(d.seed | 0, 31) + d.rooms.filter(q => q.id < rm.id && Math.min(q.w, q.h) < 7).length >>> 0) % KARN_HOMES.length];      /* (a floor of theirs with no street of its own: its larger rooms are its landings and courts, its small ones homes, no two alike) */
  if (rm.set && SET_ROLE[rm.set]) return SET_ROLE[rm.set];
  if (rm.type !== 'hall') return rm.type;
  const links = rm.links || [], boss = d.rooms[d.exit] && d.rooms[d.exit].type === 'boss' ? d.exit : -1;
  if (boss >= 0 && links.includes(boss)) return 'ante';
  if (links.length === 1) return 'store';
  if (links.includes(d.entrance)) return 'guard';
  return 'hall';
}
const hv = (x, y, k) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul((k | 0) + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const pick = (list, u) => { let tot = 0; for (const [, w] of list) tot += w; let r = u*tot; for (const [id, w] of list){ r -= w; if (r < 0) return id; } return list[0][0]; };
const IN3D = id => { const e = entry(id); return !!(e && (e.in3d || e.d3)); };
const GIANT_OK = new Set(GIANT_SCALE.kinds.concat(['bookcase']));
/* a piece's name to what is drawn: {sprite} or {model, look, len} (len: the cells it takes along its wall) */
/* a group's bookcases standing side by side laid as one long case of 2 to 4 (U9 in R1, view/longprops.js bookcase) */
function joinCases(ps){ const out = [], kin = id => id === 'bookcase' ? 'bookcase' : /^m:boneshelf(@|$)/.test(id) ? 'boneshelf' : null;      /* (and the ossuary's shelves side by side as one long shelf, R1-B) */
  for (let i = 0; i < ps.length;){ const t = kin(ps[i]); let n = 0; while (t && kin(ps[i + n]) === t) n++;
  if (n < 2){ out.push(ps[i]); i++; continue; } for (let L = n; L > 0;){ const k = L === 5 ? 3 : Math.min(4, L); out.push(k === 1 ? (t === 'bookcase' ? 'bookcase' : 'm:boneshelf') : (t === 'bookcase' ? 'm:bookcase' : 'm:boneshelf') + k); L -= k; } i += n; } return out; }
function pieceOf(id){ if (!id.startsWith('m:')) return {sprite: id, len: 1};
  const [m, l] = id.slice(2).split('@'), e = entry(m), f = (e && e.foot) || [1, 1]; return {model: m, look: l | 0, len: Math.max(f[0], f[1])}; }
const DRESSED = new WeakMap();
/* is this floor a dungeon's (not the hall, a raid, a road scene or a camp's map) */
export const isDungeon = (d, run) => !!(DUNDRESS.on && d && d.rooms && d.roomOf && d.kind !== 'scene' && run && !run.home && !run.raid && !d.bg);
/* the floor's dressing: {decals, props (sprites standing), models (3D standing), kind, rooms (per room: role, groups,
   pieces, for the policing)}, made once per floor (and per DUNDRESS.groups, so the shots' before comes from one frame) */
export function dungeonDress(d, where){
  let byMode = DRESSED.get(d); if (!byMode){ byMode = {}; DRESSED.set(d, byMode); } const mode = DUNDRESS.groups ? 'g' : 'o';
  let got = byMode[mode]; if (got) return got; const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  got = byMode[mode] = {decals: [], props: [], models: [], kind: dressKind(where), rooms: [], paths: 0};
  const giant = !!(where && GIANT_SCALE.sets.includes(where.set));
  const W = d.W, H = d.H, K = KINDS[got.kind], seed = (d.seed | 0) ^ Math.imul((d.floor | 0) + 1, 2654435761), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? T.VOID : d.tiles[y*W + x];
  const clear = new Uint8Array(W*H), mark = (x, y, r) => { for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) clear[yy*W + xx] = 1; };
  const nearProp = new Uint8Array(W*H);      // iq-m5-195's standing piece kept a cell from every prop; flat dressing may lie beside one
  const nearUse = new Uint8Array(W*H);      // a group's piece keeps a cell from a doorway, a chest, a key, a puzzle's device and a bed laid in 3D; it may stand beside the sim's other furniture
  for (const p of d.props || []){ const x = Math.floor(p.x), y = Math.floor(p.y); mark(x, y, p.key || p.chest || p.dev != null || p.type.startsWith('pz_') ? 1 : 0);      // (round a key, a chest or a puzzle's device a cell clear)
    for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H){ nearProp[yy*W + xx] = 1; if (p.key || p.chest || p.dev != null || p.type.startsWith('pz_') || IN3D(p.type)) nearUse[yy*W + xx] = 1; } }      // (a bed, cot or bedroll laid in 3D takes a second cell beside its own: catalogue.js inside3d)
  for (const t of d.traps || []) mark(Math.floor(t.x), Math.floor(t.y), 1);
  for (const l of d.loot || []) if (l && l.x != null) mark(Math.floor(l.x), Math.floor(l.y), 1);
  for (const q of d.puzzles || []) for (const c of q.cells || []){ const i = typeof c === 'number' ? c : c[1]*W + c[0]; mark(i % W, Math.floor(i/W), 1); }
  for (const dc of d.decals || []) if (!/^d_(crack|moss|stain|dirt|ash|mud|leaves|weeds|straw|puddle|rubble|bones)$/.test(dc.type)) clear[dc.r*W + dc.c] = 1;      // never over the floor's own rug, circle, runner, rails or coins (wear and weathering may lie under more)
  for (let i = 0; i < W*H; i++){ if (d.tiles[i] !== T.FLOOR) clear[i] = 1; else if ((d.chasm && d.chasm[i]) || (d.bridge && d.bridge[i]) || (d.thin && d.thin[i]) || (d.elev && d.elev[i]) || (d.hidden && d.hidden[i]) || (d.block && d.block[i])) clear[i] = 1; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const v = at(x, y); if (v !== T.FLOOR && v !== T.VOID) mark(x, y, 2); }      // stairs, gates, seals, water: two cells round
  // under the floor's own wall lights and banners (a tall piece would hide them) nothing stands
  const underDeco = new Uint8Array(W*H); for (const q of d.deco || []){ const c = q.c != null ? q.c : Math.floor(q.x), r = q.r != null ? q.r : Math.floor(q.y); if (c == null || r == null) continue;
    for (const [x, y] of [[c, r + 1], [c + 1, r], [c, r]]) if (x >= 0 && y >= 0 && x < W && y < H) underDeco[y*W + x] = 1; }
  // (place2) the World Builder's placer over the finished floor, the atlas's rules on: every standing piece laid here is asked
  // of it (overlap, a doorway, a room cut in two, the atlas's anchor, clearance and away rules), as the sim's furniture is.
  // View only: its own copies of the cells, never the floor's
  const PV = floorPlacer(d, 'dun', 'dundress');
  const standOK = new Uint8Array(W*H);      // where a standing piece may go (filled room by room)
  for (const rm of d.rooms){ if (rm.type === 'vault') continue;
    const inR = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d.roomOf[y*W + x] === rm.id;
    // the room's doorways: a room cell with a floor neighbour outside the room (flat dressing never on it; nothing standing within
    // one, iq-m5-195's single piece within two)
    const doors = [];
    for (let y = rm.y - 1; y <= rm.y + rm.h; y++) for (let x = rm.x - 1; x <= rm.x + rm.w; x++){ if (!inR(x, y)) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy; if (at(nx, ny) !== T.VOID && !inR(nx, ny)){ clear[y*W + x] = 1; doors.push([x, y]); for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) nearUse[yy*W + xx] = 1; for (let yy = y - 2; yy <= y + 2; yy++) for (let xx = x - 2; xx <= x + 2; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) nearProp[yy*W + xx] = 1; break; } } }
    const R = {id: rm.id, role: roomRole(d, rm, got.kind === 'tenement' && !d.vast), cells: 0, groups: 0, pieces: 0}; got.rooms.push(R);
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (inR(x, y)){ got.cells = (got.cells || 0) + 1; R.cells++; if (!clear[y*W + x]) got.open = (got.open || 0) + 1; }
    if (!DUNDRESS.groups){ oldStanding(d, rm, inR, clear, nearProp, mark, at, K, seed, got); continue; }
    // the walks through the room the sim's own pathfinder takes, and the cells either side, kept clear
    const walk = new Uint8Array(W*H), keep = (x, y) => { for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (inR(x + dx, y + dy)) walk[(y + dy)*W + x + dx] = 1; };      // (a walk and the cells either side of it)
    const ends = [], seenEnd = new Set(), addEnd = (x, y) => { const k = y*W + x; if (seenEnd.has(k)) return; seenEnd.add(k); ends.push([x, y]); };
    for (const c of clusters(doors)) addEnd(c[0], c[1]);
    const nd = ends.length;
    { const mx = Math.floor(rm.cx), my = Math.floor(rm.cy); if (inR(mx, my) && at(mx, my) === T.FLOOR) addEnd(mx, my); }
    for (const p of d.props || []){ const x = Math.floor(p.x), y = Math.floor(p.y); if (inR(x, y) && (p.chest || p.key || p.dev != null || p.type.startsWith('pz_'))) addEnd(x, y); }
    if (d.stairs && inR(d.stairs[0], d.stairs[1])) addEnd(d.stairs[0], d.stairs[1]);
    for (const q of d.puzzles || []) for (const c of q.devices || []){ const x = Math.floor(c.x != null ? c.x : c[0]), y = Math.floor(c.y != null ? c.y : c[1]); if (inR(x, y)) addEnd(x, y); }
    for (let a = 0; a < nd; a++) for (let b = a + 1; b < ends.length; b++){ const P = findPath(d, ends[a][0] + .5, ends[a][1] + .5, ends[b][0] + .5, ends[b][1] + .5, {gateOpen: true}); got.paths++;
      if (P) for (const [px, py] of P) keep(Math.floor(px), Math.floor(py)); }
    for (let a = 0; a <= nd && a < ends.length; a++) keep(ends[a][0], ends[a][1]);      // (the doorways and the room's middle; what the party uses is reached by its walk)
    // the night's camp, as sim/dungeoncamp.js campSpot would pitch it here (its middle, the fire's ring and a bed for six)
    if (!['boss', 'vault', 'stairs', 'key'].includes(rm.type) && rm.id !== d.exit) for (const i of campCells(d, rm, inR)) walk[i] = 1;
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const i = y*W + x; if (!inR(x, y) || !(at(x, y - 1) === T.VOID || at(x - 1, y) === T.VOID)) continue;
      const S = got.why || (got.why = {wall: 0, clear: 0, prop: 0, walk: 0, deco: 0, ok: 0}); S.wall++;      // (why the back walls' cells are free or not: the policing reads it)
      if (clear[i]){ S.clear++; continue; } if (nearUse[i]){ S.prop++; continue; } if (walk[i]){ S.walk++; continue; } S.ok++; standOK[i] = underDeco[i] ? 4 : 1; if (underDeco[i]) S.deco++; }
    if (rm === d.rooms[0] && got.kind.startsWith('tw_')) for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const i = y*W + x; if (inR(x, y) && !standOK[i] && !clear[i] && !nearUse[i] && !walk[i] && !underDeco[i] && (at(x - 1, y - 1) === T.VOID || at(x, y - 2) === T.VOID || at(x - 2, y) === T.VOID)) standOK[i] = 5; }      // (a tower hall's round wall: a step off it, for what stands beside a piece)
    placeGroups(d, rm, R, inR, standOK, at, seed, got, giant, PV);
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (inR(x, y) && standOK[y*W + x] === 2) mark(x, y, 0); }
  // the Unending's round hall (R10): the band's three pieces stood round the hall's back arc and in its alcoves, the lair
  // too, a few cells apart, each against the curved wall and turned into the hall (view/towerdress.js)
  { const TB = TOWER_BANDS[got.kind.slice(3)]; if (got.kind.startsWith('tw_') && TB) towerPieces(d, TB, standOK, at, got, got.kind.slice(3), PV, where || {}); }
  // the flat dressing, round what stands
  for (const rm of d.rooms){ if (rm.type === 'vault') continue; const inR = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d.roomOf[y*W + x] === rm.id;
    for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const i = y*W + x; if (!inR(x, y) || clear[i]) continue;
      const vN = at(x, y - 1) === T.VOID, vW = at(x - 1, y) === T.VOID, vS = at(x, y + 1) === T.VOID, vE = at(x + 1, y) === T.VOID, walls = vN + vW + vS + vE, u = hv(x ^ seed, y, 1);
      const p = walls >= 2 ? DUNDRESS.corner : walls ? DUNDRESS.wall : DUNDRESS.open; if (u >= p) continue;
      got.decals.push({c: x, r: y, type: pick(walls ? K.wall : K.open, hv(x, y ^ seed, 3)), dress: true}); clear[i] = 1; } }
  got.refused = PV.refusedBy;      // (what the placer refused, by piece and reason: the checks read it, place2)
  got.ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
  return got;
}
/* doorway cells in touching runs, each run by its middle cell */
function clusters(cells){ const out = [], left = cells.slice();
  while (left.length){ const run = [left.pop()]; for (let k = 0; k < run.length; k++){ const [x, y] = run[k]; for (let j = left.length - 1; j >= 0; j--){ const [a, b] = left[j]; if (Math.abs(a - x) + Math.abs(b - y) === 1){ run.push(left[j]); left.splice(j, 1); } } }
    run.sort((a, b) => a[1] - b[1] || a[0] - b[0]); out.push(run[run.length >> 1]); }
  return out; }
/* where a night's camp would go in this room (sim/dungeoncamp.js campSpot, groundOK and bedsAt, read the same way from
   the floor alone): the middle with ground round it furthest from the doorways, the fire's ring, and the beds of six */
const BED_RING = [[-2, -1], [2, -1], [-2, 1], [2, 1], [-1, 2], [1, -2], [-3, 0], [3, 0], [0, 3], [0, -3]];
function campCells(d, rm, inR){ const W = d.W, out = [], bad = new Set();
  for (const t of d.traps || []) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) bad.add((Math.floor(t.y) + dy)*W + Math.floor(t.x) + dx);
  for (const p of d.puzzles || []) for (const c of p.cells || []) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) bad.add(c + dy*W + dx);
  for (const p of d.props) if (p.solid || p.search || p.chest || p.key || p.light) bad.add(Math.floor(p.y)*W + Math.floor(p.x));
  const ok = (x, y) => { if (x < 1 || y < 1 || x >= W - 1 || y >= d.H - 1) return false; const i = y*W + x; return d.tiles[i] === 1 && !d.block[i] && !(d.chasm && d.chasm[i]) && !(d.bridge && d.bridge[i]) && !bad.has(i) && inR(x, y); };
  const mouths = []; for (let y = rm.y - 1; y <= rm.y + rm.h; y++) for (let x = rm.x - 1; x <= rm.x + rm.w; x++){ if (inR(x, y) || x < 0 || y < 0 || x >= W || y >= d.H) continue; const i = y*W + x;
    if (d.tiles[i] !== 1 && d.tiles[i] !== 2) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inR(x + dx, y + dy))) mouths.push([x, y]); }
  let best = null;
  for (let y = rm.y + 1; y < rm.y + rm.h - 1; y++) for (let x = rm.x + 1; x < rm.x + rm.w - 1; x++){ if (!ok(x, y)) continue;
    let room = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (ok(x + dx, y + dy)) room++;
    if (room < 16) continue; const away = mouths.length ? Math.min(...mouths.map(([mx, my]) => Math.hypot(mx - x, my - y))) : 4, sc = room + Math.min(away, 7)*2; if (!best || sc > best.sc) best = {x, y, sc}; }
  if (!best) return out;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) out.push((best.y + dy)*W + best.x + dx);
  const used = new Set([best.y*W + best.x]); let n = 0;
  for (const [ox, oy] of BED_RING){ if (n >= 6) break; const x = best.x + ox, y = best.y + oy; if (!ok(x, y) || used.has(y*W + x)) continue;
    const dirs = Math.abs(ox) >= Math.abs(oy) ? [[Math.sign(ox), 0], [0, Math.sign(oy) || 1], [0, -(Math.sign(oy) || 1)]] : [[0, Math.sign(oy)], [Math.sign(ox) || 1, 0], [-(Math.sign(ox) || 1), 0]];
    const dir = dirs.find(([dx, dy]) => ok(x + dx, y + dy) && !used.has((y + dy)*W + x + dx)); if (!dir) continue;
    used.add(y*W + x); used.add((y + dir[1])*W + x + dir[0]); out.push(y*W + x, (y + dir[1])*W + x + dir[0]); n++; }
  return out; }
/* the groups along the room's back walls: runs of free wall cells (a run along the north wall, x rising; along the west,
   y rising), the room's share of groups by its size and a roll, each group the weighted pick of those that suit the
   dungeon's kind and the room, laid from a run's corner end where it has one */
const caseBeside = (d, x, y, wall) => (d.props || []).some(p => /^f_bookcase_[lr]$/.test(p.type) && (wall === 'N' ? Math.floor(p.y) === y && Math.abs(Math.floor(p.x) - x) === 1 : Math.floor(p.x) === x && Math.abs(Math.floor(p.y) - y) === 1));
function placeGroups(d, rm, R, inR, standOK, at, seed, got, giant, PV){
  const W = d.W, rs = seed ^ Math.imul(rm.id + 1, 40503), area = R.cells;
  if (hv(rm.x ^ rs, rm.y, 21) < DUNDRESS.empty && R.role !== 'library' && R.role !== 'ossuary') return;
  let n = 0; for (const [a, k] of DUNDRESS.perRoom) if (area < a){ n = k; break; }
  if (R.role === 'boss' || R.role === 'entrance') n = Math.min(n, 1); if (R.role === 'key' || R.role === 'stairs') n = Math.min(n, 1);
  if (!n) return;
  const fits = GROUPS.filter(q => wOf(q) > 0 && (!q.k || q.k.has(got.kind)) && (q.r.has(R.role) || q.r.has('any') && ANY.has(R.role)));
  if (!fits.length) return;
  const free = v => v === 1 || v === 4, runs = () => { const out = [];
    for (let y = rm.y; y < rm.y + rm.h; y++){ let s = null; for (let x = rm.x; x <= rm.x + rm.w; x++){ const ok = x < rm.x + rm.w && free(standOK[y*W + x]) && at(x, y - 1) === T.VOID; if (ok && s == null) s = x; if (!ok && s != null){ out.push({wall: 'N', x0: s, y0: y, len: x - s, corner: at(s - 1, y) === T.VOID}); s = null; } } }
    for (let x = rm.x; x < rm.x + rm.w; x++){ let s = null; for (let y = rm.y; y <= rm.y + rm.h; y++){ const ok = y < rm.y + rm.h && free(standOK[y*W + x]) && at(x - 1, y) === T.VOID; if (ok && s == null) s = y; if (!ok && s != null){ out.push({wall: 'W', x0: x, y0: s, len: y - s, corner: at(x, s - 1) === T.VOID}); s = null; } } }
    return out; };
  const used = new Set();
  for (let gi = 0; gi < n && R.pieces < DUNDRESS.most; gi++){
    const cand = fits.filter(q => !used.has(q)); if (!cand.length) break;
    const q = pickW(cand, hv(rm.id ^ rs, gi, 23)); used.add(q);
    let pieces = q.p.filter(id => !giant || (!id.startsWith('m:') && GIANT_OK.has(id))); if (!pieces.length) continue;
    const gap = giant ? Math.max(1, q.gap) : q.gap, lenOf = ps => ps.reduce((s, id) => s + pieceOf(id).len, 0) + gap*(ps.length - 1);
    if (!gap && !giant) pieces = joinCases(pieces);      /* (bookcases side by side as one long case, U9 in R1) */
    const rl = runs().filter(r => r.len >= pieceOf(pieces[0]).len); if (!rl.length) continue;      // (a group cut short to what its wall has room for, down to its first piece)
    rl.sort((a, b) => (b.corner - a.corner) || (b.len - a.len) || (a.wall < b.wall ? -1 : a.wall > b.wall ? 1 : 0) || a.x0 - b.x0 || a.y0 - b.y0);
    const run = rl[Math.floor(hv(rm.id ^ rs, gi, 25)*Math.min(rl.length, 3))];
    while (pieces.length > 1 && lenOf(pieces) > run.len) pieces = pieces.slice(0, -1);
    if (lenOf(pieces) > run.len) continue;
    // laid from the corner end, or set along the run by a roll
    const slack = run.len - lenOf(pieces), off = run.corner ? 0 : Math.floor(hv(rm.id ^ rs, gi, 27)*(slack + 1));
    let k = off; R.groups++;
    for (const id of pieces){ const P = pieceOf(id), x = run.wall === 'N' ? run.x0 + k : run.x0, y = run.wall === 'N' ? run.y0 : run.y0 + k;
      let under = false; for (let j = 0; j < P.len; j++) if (standOK[(run.wall === 'N' ? y : y + j)*W + (run.wall === 'N' ? x + j : x)] === 4) under = true;
      if (under && TALL.has(id.split('@')[0])){ k += P.len + gap; continue; }      // (nothing tall under a wall light or banner: a gap in the row)
      if (id === 'bookcase' && caseBeside(d, x, y, run.wall)){ k += P.len + gap; continue; }      // (never a dressing case beside the floor's own searched one: two cases read as one cut short, R1-B)
      if (!putPiece(got, P, id, run.wall, x, y, rm, giant, PV)){ k += P.len + gap; continue; }      // (refused by the placer: a gap in the row, place2)
      for (let j = 0; j < P.len; j++){ const cx = run.wall === 'N' ? x + j : x, cy = run.wall === 'N' ? y : y + j; standOK[cy*W + cx] = 2; }
      R.pieces++; k += P.len + gap; }
    // a cell kept free each side of the group, so two groups never run into one
    for (const j of [off - 1, k - gap]){ const cx = run.wall === 'N' ? run.x0 + j : run.x0, cy = run.wall === 'N' ? run.y0 : run.y0 + j; if (inR(cx, cy) && standOK[cy*W + cx] === 1) standOK[cy*W + cx] = 3; }
    for (let j = off; j < k - gap; j++){ const cx = run.wall === 'N' ? run.x0 + j : run.x0, cy = run.wall === 'N' ? run.y0 : run.y0 + j; if (standOK[cy*W + cx] === 1) standOK[cy*W + cx] = 3; } }
}
/* the band's pieces round a tower floor: free back-wall cells (standOK 1) taken in turn by angle round the hall's middle,
   each at least TOWER_GAP cells from the last with two more set beside it, the pieces in turn; an alcove takes one, and so
   does a warden's ledge */
const TOWER_GAP = 3;
function towerPieces(d, TB, standOK, at, got, band, PV, w){
  const W = d.W, H0 = d.rooms[0], cx = H0.cx, cy = H0.cy, taken = [], cells = [];
  if (H0.shape !== 'arena') got.models.push({type: 'tc_' + band, v: 0, x: Math.floor(cx) - 2, y: Math.floor(cy) - 2, w: 5, h: 5, dress: true, group: 0, id: 'tc'});      // the band's centrepiece, where the sim stands it solid (sim/dungeon.js, view/towercentre.js)
  const AR = H0.shape === 'arena';      // a warden's arena: its back arc is the tiered ledge (sim/dungeon.js elev), the pieces stood up on it
  for (let i = 0; i < standOK.length; i++) if (AR ? d.elev && d.elev[i] && d.tiles[i] === T.FLOOR && (at(i % W, Math.floor(i/W) - 1) === T.VOID || at(i % W - 1, Math.floor(i/W)) === T.VOID) && !(d.stairs && Math.hypot(i % W - d.stairs[0], Math.floor(i/W) - d.stairs[1]) < 3) : standOK[i] === 1) cells.push(i);
  cells.sort((a, b) => Math.atan2(Math.floor(a/W) - cy, a % W - cx) - Math.atan2(Math.floor(b/W) - cy, b % W - cx));
  const RG = ringOf({where: w}, d), OPEN = RG ? RG.holes : []; let k = w.n ? Math.floor(hv(w.n, 5, 3)*TB.props.length) : 0; const alc = new Set();      // (each floor begins at another of the band's pieces, 448)
  const by = (x, y, r) => OPEN.some(O => Math.hypot(O.fx - x - .5, O.fy - y - .5) < r), lay = (id, O, side) => {      // (the nearest free cell that will take it, on its own side of the gap where it can)
    const near = []; for (const i of cells){ if (!AR && standOK[i] !== 1) continue; const x = i % W + .5 - O.fx, y = Math.floor(i/W) + .5 - O.fy, q = Math.hypot(x, y) + (side*(x*(O.fy - cy) - y*(O.fx - cx)) < 0 ? 1.5 : 0); if (q > 1.6 && q < 7) near.push([q, i]); }
    for (const [, i] of near.sort((a, b) => a[0] - b[0] || a[1] - b[1])){ const x = i % W, y = Math.floor(i/W), wall = at(x, y - 1) === T.VOID ? 'N' : 'W'; if (putPiece(got, pieceOf(id), id, wall, x, y, H0, false, PV)){ standOK[i] = 3; taken.push([x, y]); return; } } };
  // what fell from a gap in the far wall lies by it, more of it higher in the band; what a guild left where its climb ended (448)
  OPEN.forEach((O, j) => { if (!O.fine && ((w.n - 1) % 10 > 2 || j === 0)) lay('m:dx_rubbleheap', O, j % 2 ? 1 : -1); if (j === 0 && leftOn(d)) for (const id of ['m:cx_bedrolls', 'm:ropecoil']) lay(id, O, 1); });
  for (const i of cells){ const x = i % W, y = Math.floor(i/W), rid = d.roomOf[i]; if (rid > 0 && alc.has(rid)) continue;
    if (by(x, y, 2.4) || taken.some(([a, b]) => Math.hypot(a - x, b - y) < TOWER_GAP + (AR ? 2 : 0))) continue;
    const wall = at(x, y - 1) === T.VOID ? 'N' : 'W', id = 'm:' + TB.props[k % TB.props.length], P = pieceOf(id);
    if (P.len > 1){ const nx = wall === 'N' ? x + 1 : x, ny = wall === 'N' ? y : y + 1; if (AR ? !(d.elev[ny*W + nx] && d.tiles[ny*W + nx] === T.FLOOR) : standOK[ny*W + nx] !== 1) continue; standOK[ny*W + nx] = 3; }
    if (!putPiece(got, P, id, wall, x, y, d.rooms[Math.max(0, rid)] || H0, false, PV)) continue; standOK[i] = 3; taken.push([x, y]); k++; if (rid > 0){ alc.add(rid); continue; } if (AR) continue;
    // two more beside it along the wall, so what a hall holds stands together and never singly (449, the user: "the furniture in the tower looks misplaced")
    const by3 = []; for (let yy = y - 3; yy <= y + 3; yy++) for (let xx = x - 3; xx <= x + 3; xx++){ const q = Math.hypot(xx - x, yy - y), o = standOK[yy*W + xx]; if (q >= 1.9 && q < 3.6 && (o === 1 || o === 5) && !by(xx, yy, 2.4)) by3.push([q + (o === 5 ? 1.5 : 0), xx, yy]); }
    let m = 0; for (const [, xx, yy] of by3.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])){ if (m === 2) break; const q = 'm:' + TB.props[k % TB.props.length], Q = pieceOf(q);
      if (taken.some(([a, b]) => Math.hypot(a - xx, b - yy) < 1.9) || Q.len > 1 && ![1, 5].includes(standOK[wall === 'N' ? yy*W + xx + 1 : (yy + 1)*W + xx])) continue;
      if (!putPiece(got, Q, q, wall, xx, yy, H0, false, PV)) continue; standOK[yy*W + xx] = 3; taken.push([xx, yy]); if (Q.len > 1){ const z = wall === 'N' ? [xx + 1, yy] : [xx, yy + 1]; standOK[z[1]*W + z[0]] = 3; taken.push(z); } m++; k++; } }
}
const wOf = q => q.dx ? q.w*DUNDRESS.more : q.w;      // (twice the art's groups by the density knob)
const pickW = (list, u) => { let tot = 0; for (const q of list) tot += wOf(q); let r = u*tot; for (const q of list){ r -= wOf(q); if (r < 0) return q; } return list[0]; };
/* a piece stood against its wall, facing into the room: a sprite (the north wall's 'bookcase' its left-hand case, the west
   wall's its right; a mirrored sprite mirrored on the west wall, as the sim's placer does) or a 3D model turned to face out */
function putPiece(got, P, id, wall, x, y, rm, giant, PV){
  if (P.sprite){ let type = P.sprite; if (type === 'bookcase') type = wall === 'N' ? 'f_bookcase_l' : 'f_bookcase_r';
    if (PV && !PV.take(type, x, y, 0, [1, 1], wall === 'N' ? 0 : 1)) return false;      // (a sprite faces the room from its wall: +y off the north wall, +x off the west)
    const e = entry(type), flip = !!(e && e.mirror && wall === 'W'), it = {type, x: x + .5, y: y + .5, view: true, dress: true, group: rm.id, wall};
    if (flip) it.flip = true; got.props.push(it); return true; }
  const dir = wall === 'N' ? [0, 1] : [1, 0], rots = P.len > 1 ? (wall === 'N' ? [0, 2] : [1, 3]) : [0, 1, 2, 3];
  const rot = rotToward(P.model, P.look, dir[0], dir[1], rots), v = faced(P.look, rot), w = wall === 'N' ? P.len : 1, h = wall === 'N' ? 1 : P.len;
  if (PV && !PV.take(P.model, x, y, v, [w, h])) return false;
  got.models.push({type: P.model, v, x, y, w, h, dress: true, group: rm.id, wall, id}); return true; }
/* iq-m5-195's standing piece (one or two a room, against a back wall, a corner first): the shots' before */
function oldStanding(d, rm, inR, clear, nearProp, mark, at, K, seed, got){ const W = d.W; let stood = 0;
  for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const i = y*W + x; if (!inR(x, y) || clear[i]) continue;
    const vN = at(x, y - 1) === T.VOID, vW = at(x - 1, y) === T.VOID, u = hv(x ^ seed, y, 1);
    if ((vN || vW) && !nearProp[i] && stood < 1 + (rm.w*rm.h > 40) && u < DUNDRESS.standing*(vN && vW ? 1 : .25) && K.stand.length){ got.props.push({type: pick(K.stand, hv(x, y ^ seed, 2)), x: x + .5, y: y + .5, view: true, dress: true}); stood++; mark(x, y, 1); } } }
/* a piece gives way, at draw time, to what the run puts on the floor that the floor alone cannot foresee: a night's camp
   (its beds, its fire, its barricade) and a quest's aim */
const WAY = new WeakMap();      // (kept beside the run, never on it)
export function giveWay(run){ const d = run.d, N = run.busy && run.busy.kind === 'night' ? run.busy : null, qo = run.qo; if (!N && !qo) return null;
  const key = (N ? N.x + ',' + N.y + ':' + (N.bar || []).length : '') + '|' + (qo ? qo.x + ',' + qo.y : ''); const was = WAY.get(run); if (was && was.key === key) return was.cells;
  const cells = new Set(), ring = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) cells.add((y + dy)*d.W + x + dx); };
  if (N){ ring(Math.floor(N.x), Math.floor(N.y), 1); for (const b of N.beds || []){ const [x, y] = b.cell; ring(x, y, 0); ring(x + b.dx, y + b.dy, 0); } for (const q of N.bar || []) ring(q.c, q.r, 0); for (const i of campLay(run, N).cells) cells.add(i); }
  if (qo) ring(Math.floor(qo.x), Math.floor(qo.y), 1);
  WAY.set(run, {key, cells}); return cells; }
const way = (p, cells, W) => { if (!cells) return false; const x = Math.floor(p.x), y = Math.floor(p.y); for (let j = 0; j < (p.w || 1)*(p.h || 1); j++){ const cx = x + (p.w > 1 ? j : 0), cy = y + (p.h > 1 ? j : 0); if (cells.has(cy*W + cx)){ if (globalThis.__IQ_DRESS) globalThis.__IQ_DRESS.gave = (globalThis.__IQ_DRESS.gave || 0) + 1; return true; } } return false; };
/* what the view draws on a floor: its own decals and props with the dressing beside them (the same arrays when not a dungeon) */
export function decalsOf(d, run){ const L = floorsOwn(d, run), S = scarPlan(run).decals; return S.length && run.d === d ? L.concat(S) : L; }      /* (and what fights left on it, view/roomscars.js) */
function floorsOwn(d, run){ if (!isDungeon(d, run)) return d.decals || []; const D = dungeonDress(d, run.where); if (!D.decals.length) return scrubbed(d, d.decals || []);
  if (D.base !== d.decals || D.baseN !== (d.decals || []).length){ D.base = d.decals; D.baseN = (d.decals || []).length; D.allDecals = (d.decals || []).concat(D.decals); } return scrubbed(d, D.allDecals); }
export function propsOf(d, run){ if (!isDungeon(d, run)) return d.props; const D = dungeonDress(d, run.where), nw = q => q.some(p => swept(run, p)) ? q.filter(p => !swept(run, p)) : q; if (!D.props.length) return nw(d.props);
  if (D.pbase !== d.props || D.pbaseN !== d.props.length){ D.pbase = d.props; D.pbaseN = d.props.length; D.allProps = d.props.concat(D.props); }
  const gw = giveWay(run); if (!gw) return nw(D.allProps); return D.allProps.filter(p => p.dress ? !way(p, gw, d.W) : !swept(run, p)); }
/* the standing 3D pieces as the view's buildings (main.js adds them to run.buildings with the floor's own 3D pieces):
   those in rooms seen, each painted once (a slice a frame within DUNDRESS.budget; a piece not yet painted waits) */
const PAINTING = new Map();
export function dressBuildings(run){ const d = run && run.d; if (!isDungeon(d, run)) return null; const D = dungeonDress(d, run.where); if (!D.models.length) return null;
  const out = [], gw = giveWay(run), t0 = performance.now(), ex = seenCells(run);
  for (const q of D.models){ if (ex && !ex[q.y*d.W + q.x] || d.hide && d.hide[q.y*d.W + q.x] || gw && way(q, gw, d.W)) continue;
    if (!artReady(q.type, q.v)){ const k = q.type + ':' + q.v; let it = PAINTING.get(k); if (!it) PAINTING.set(k, it = artSteps(q.type, q.v));
      while (performance.now() - t0 < DUNDRESS.budget){ if (it.next().done){ PAINTING.delete(k); break; } } if (!artReady(q.type, q.v)) continue; }
    out.push({x: q.x, y: q.y, B: art(q.type, q.v), a: 1, birds: 0, heave: d.elev && d.elev[q.y*d.W + q.x] ? EL : 0}); }      // (up on a ledge or a dais: lifted with it)
  return out; }
