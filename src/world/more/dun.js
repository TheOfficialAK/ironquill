/* Twice the art: the dun zone's new pieces (see ./index.js for an entry's fields). Data only.
   Every piece stands against a dungeon room's back wall (view/dundress.js GROUPS lays them, the wall at y = 0, the room at
   +y), one cell deep and one to four along the wall, turned a quarter on the west wall. Nobody lives in a dungeon: the
   party passes through, so what is built is looked at in passing (exempt); the stone, ice, roots, fungus, crystal and the
   beasts' leavings are the place's own (nature). life says what the living world would do with it where anybody could. */
const EX = 'a dungeon room\'s dressing against its back wall, looked at in passing on the way through (twice the art)';
const D = (g, w, cm, life, light) => Object.assign({g, foot: [w, 1], turns: 4, cm, front: [0, 'wall'], zones: ['dun']}, g === 'nature' ? {} : {exempt: EX}, life ? {life} : {}, light ? {light} : {});
export const DUN = {
  dx_rubblefan: D('nature', 2, [126, 143]),      // a collapsed ceiling's rubble fanned from the wall (2x1): a broken vault rib and dressed blocks on a ragged con
  dx_rubblefan3: D('nature', 3, [163, 186]),      // a greater fall (3x1): a slab of the ceiling come down whole and tipped against the wall, its rubble round it
  dx_rubbleheap: D('nature', 1, [40, 66]),      // a heap of fallen stone (1x1), ragged to its crown
  dx_brokenstair: D('set', 2, [176, 200], {use: 'sit', n: 2}),      // broken stairs (2x1): a flight climbing the wall that ends in air, its last treads fallen in a heap
  dx_colossushead: D('decor', 2, [136, 155], {use: 'sit', n: 2}),      // a fallen colossus's head (2x1), lying on its cheek: brow, nose and lips, a crown's spikes, moss in the creases
  dx_colossushand: D('decor', 1, [108, 124]),      // a colossus's stone hand (1x1), broken at the wrist, fingers curled up from the floor
  dx_ruinarch: D('set', 3, [270, 307]),      // a ruined arch (3x1): one jamb standing to its springing, the other broken off ragged, its voussoirs fallen at 
  dx_arcfrag: D('decor', 1, [46, 53], {use: 'sit', n: 1}),      // a fallen piece of an arch (1x1): three voussoirs still mortared, on their side
  dx_bridgespan: D('set', 3, [88, 100]),      // ragged lip, the far end gone into the dark
  dx_toppledstatue: D('decor', 2, [52, 60], {use: 'sit', n: 2}),      // a toppled statue (2x1): a robed figure on its back, its plinth snapped at the ankles, the head rolled away
  dx_statuestump: D('decor', 1, [86, 98]),      // a statue broken at the knees (1x1), the legs on their plinth, the rest in pieces round it
  dx_driedfountain: D('set', 2, [186, 212], {use: 'draw', n: 2}),      // a dried fountain (2x1): a half-round basin against the wall, cracked and dry, a lion mask's spout over it, dea
  dx_brokencolumn: D('decor', 1, [135, 153]),      // a broken column (1x1): the shaft snapped ragged, a drum fallen beside it
  dx_vastcolumn: Object.assign(D('set', 3, [1060, 1130]), {foot: [3, 3]}),      // a great hall's column (3x3): a stepped base and a shaft as thick as four people, its head lost in the dark (sim/vast.js)
  dx_columnrow: D('set', 3, [184, 209]),      // a colonnade's stubs (3x1): three columns at three heights, their drums fallen between
  dx_siegedebris: D('decor', 2, [102, 116]),      // siege debris (2x1): a mantlet of planks smashed, its wheel off, a ram's head and the stones that broke it
  dx_siegestones: D('decor', 1, [67, 76]),      // a heap of siege stones (1x1), roughly rounded
  dx_ballista: D('set', 2, [86, 98], {use: 'work', n: 2}),      // a broken ballista (2x1): its stock on the trestle, one bow arm snapped and fallen, its windlass and a bolt in 
  dx_barricade: D('decor', 2, [97, 110]),      // a broken barricade (2x1): planks, stakes and a tipped table thrown up against the wall, half torn down
  dx_windlass: D('set', 2, [112, 127], {use: 'work', n: 2}),      // a windlass over a shaft (2x1): the timbered collar round the hole, two posts, a drum and its crank, a bucket h
  dx_railcart: D('set', 3, [83, 95], {use: 'work', n: 2}),      // a cart on a short rail (3x1): two rails on sleepers to a buffer stop, the cart heaped with ore, a spare wheel
  dx_orechute: D('set', 2, [181, 206], {use: 'work', n: 1}),      // an ore chute (2x1): a timber trough slanting down the wall from a hopper into a bin, ore heaped at its foot
  dx_timbershaft: D('set', 2, [141, 161], {use: 'work', n: 1}),      // a timbered shaft (2x1): a square shaft framed in pit timber going down, a ladder's head, a lamp hung on the he
  dx_toolrack: D('furniture', 1, [148, 168], {use: 'gather', n: 1}),      // a miners' tool rack (1x1): picks and a shovel on pegs against a board, a bucket of wedges
  dx_pitlamp: D('light', 1, [154, 175], null, {k: 'lamp', z: 21, sched: 'always'}),      // a pit lamp (1x1): a lantern on a pit prop's bracket, lit (a light)
  dx_powderkegs: D('decor', 1, [79, 91]),      // powder kegs (1x1), three on a pallet, one on top, a coil of fuse
  dx_kibble: D('decor', 1, [86, 99], {use: 'work', n: 1}),      // a kibble (1x1): the iron-bound ore bucket off its rope, half full
  dx_spoilheap: D('nature', 2, [101, 115]),      // a spoil heap (2x1): waste rock tipped against the wall, ragged, a shovel stuck in it
  dx_sluicebox: D('set', 3, [86, 98], {use: 'work', n: 2}),      // a washing sluice (3x1): a long trough on trestles, riffles across it, a tub at its foot, grit spilled
  dx_floodpool: D('nature', 2, [23, 27], {use: 'draw', n: 1}),      // a flooded pool with steps (2x1): a ragged-rimmed sink of dark water, worn steps going down into it from the wa
  dx_floodpool3: D('nature', 3, [54, 62], {use: 'draw', n: 2}),      // a greater flooded sink (3x1): a broken floor sagged into water, slabs tilted in it, steps from the wall, slime
  dx_drainmouth: D('decor', 1, [83, 95]),      // a drain's mouth (1x1): a grated arch low in the wall, slime running from it to a puddle
  dx_burstpipe: D('decor', 2, [144, 164]),      // a burst culvert pipe (2x1): a great clay pipe broken open, its pieces lying, muck spilled out
  dx_ratnest: D('nature', 1, [29, 63]),      // a rats' nest (1x1): rags, straw and gnawed bones heaped in a corner
  dx_sunkboat: D('decor', 2, [38, 44]),      // a sunken boat (2x1): a rowboat swamped in muck to its thwarts, an oar beside it
  dx_weirsteps: D('set', 2, [103, 117], {use: 'draw', n: 2}),      // a stepped weir (2x1): water spilling over three worn steps from a slot in the wall, into a ragged pool
  dx_eeltraps: D('decor', 1, [94, 108], {use: 'tend', n: 1}),      // eel traps (1x1): wicker traps by a stake, dripping
  dx_frozenfall: D('nature', 2, [223, 254]),      // a frozen waterfall (2x1): ice poured down the wall from a rock lip, bulging, its foot a ragged apron of ice
  dx_frozenfall3: D('nature', 3, [262, 297]),      // a greater frozen fall (3x1): falls joined, a dark of ice behind the middle one, spikes at their foot
  dx_iciclecurtain: D('nature', 2, [170, 193]),      // an icicle curtain (2x1): a rock shelf out from the wall, a fringe of icicles down to a man's chest, broken one
  dx_icespikes: D('nature', 1, [89, 102]),      // ice spikes (1x1) driven up through the floor, ragged
  dx_frozendead: D('decor', 1, [148, 168]),      // the frozen dead (1x1): an adventurer caught in a block of ice, a hand out of it
  dx_icemound: D('nature', 2, [63, 72]),      // an ice mound (2x1): drifted snow over ice, ragged, a sledge runner sticking out
  dx_rimepillar: D('nature', 1, [193, 219]),      // a rime pillar (1x1): a stalagmite of ice and rock to the head, frost feathers on it
  dx_rootwall: D('nature', 2, [190, 240]),      // root-choked wall (2x1): great roots out of the wall, knotting down and splaying over the floor, earth fallen w
  dx_rootwall3: D('nature', 3, [228, 285]),      // a greater root mass (3x1): roots that have broken the wall open, stones pushed out among them
  dx_hangroots: D('nature', 1, [218, 248]),      // hanging roots (1x1): roots through a crack overhead, dangling to the floor, a pool of earth beneath
  dx_fungus: D('nature', 2, [203, 231], {use: 'gather', n: 2}),      // giant fungus (2x1): a cluster of great toadstools, caps overlapping, gills under them, little ones at their fe
  dx_greatcap: D('nature', 1, [163, 185], {use: 'gather', n: 1}),      // a giant toadstool (1x1)
  dx_bracketstump: D('nature', 1, [81, 92], {use: 'gather', n: 1}),      // bracket fungus on a rotten stump (1x1), shelf over shelf
  dx_glowcaps: D('nature', 1, [48, 55], {use: 'gather', n: 1}),      // glowcaps (1x1): pale mushrooms lit from within on a mossy hump
  dx_mossstone: D('nature', 1, [54, 62], {use: 'sit', n: 1}),      // a moss stone (1x1): a fallen block grown over, ferns at its foot
  dx_crystals: D('nature', 2, [241, 273], {use: 'gather', n: 2}),      // a crystal cluster (2x1): great hexagonal crystals out of a rock mass, glowing at their hearts
  dx_crystal1: D('nature', 1, [192, 219], {use: 'gather', n: 1}),      // a crystal (1x1): one great shard and its brood from a cracked stone
  dx_geode: D('nature', 1, [64, 73], {use: 'gather', n: 1}),      // a split geode (1x1): a boulder cracked open, its hollow lined with crystal
  dx_crystalvein: D('nature', 3, [147, 167], {use: 'gather', n: 2}),      // a crystal vein along the wall (3x1): the rock opened in a long seam, crystals out of it at every angle
  dx_ossuary: D('set', 2, [193, 219], {use: 'pray', n: 1}),      // ossuary niches: a wall of arched niches, a skull in each, long bones stacked along its foot
  dx_ossuary3: D('set', 3, [292, 331], {use: 'pray', n: 2}),      // ossuary niches: a wall of arched niches, a skull in each, long bones stacked along its foot
  dx_bonethrone: D('furniture', 2, [229, 260], {use: 'sit', n: 1}),      // a throne of bones (2x1): a seat of skulls and thighbones on a dais, a fan of ribs behind, horns at its crown
  dx_uprightsarc: D('set', 3, [199, 226], {use: 'pray', n: 2}),      // upright sarcophagi (3x1): three anthropoid coffins stood against the wall, their painted faces, one lid fallen
  dx_loculi: D('set', 2, [167, 190]),      // burial niches (2x1): loculi in two tiers, shrouded dead in them, one fallen out
  dx_skullheap: D('decor', 1, [66, 75]),      // a heap of skulls (1x1)
  dx_deadcart: D('decor', 1, [70, 80], {use: 'work', n: 1}),      // a dead-cart (1x1): a handcart of the shrouded and their bones
  dx_tombslab: D('decor', 1, [116, 132], {use: 'read', n: 1}),      // a tomb slab leant against the wall (1x1), its carving worn, broken across
  dx_gravecandles: D('light', 1, [57, 66], {use: 'pray', n: 1}, {k: 'candle', z: 8, sched: 'always'}),      // grave candles (1x1): a skull on a heap of melted wax, candles round it, lit (a light)
  dx_charnel: D('decor', 2, [94, 108]),      // a charnel heap (2x1): bones and skulls tipped against the wall, a shovel in it
  dx_sarcrow: D('set', 4, [123, 140], {use: 'pray', n: 2}, {k: 'candle', z: 18, sched: 'always'}),      // a row of sarcophagi (4x1): two chest tombs end to end, carved, a candle stand between them (a light)
  dx_ritualarc: D('set', 3, [147, 167], {use: 'pray', n: 4}, {k: 'candle', z: 6, sched: 'always'}),      // a ritual arc (3x1): standing stones in a half ring against the wall, chalk rings on the floor, candles between
  dx_ritualstone: D('decor', 1, [167, 190], {use: 'pray', n: 1}),      // a ritual stone (1x1): a carved menhir, its sigils cut deep, blood run down it, a bowl at its foot
  dx_sacrifice: D('set', 2, [74, 85], {use: 'pray', n: 2}),      // a sacrificial slab (2x1): a long black stone, its blood channel, chains at either end, a bowl beneath
  dx_idol: D('decor', 1, [199, 226], {use: 'pray', n: 2}),      // a horned idol (1x1): a squat god of dark stone on a block, horns, a gaping mouth, offerings of bone
  dx_brazier: D('light', 1, [155, 176], {use: 'warm', n: 3}, {k: 'fire', z: 23, sched: 'always'}),      // a standing brazier (1x1): an iron bowl on three legs, burning (a light)
  dx_firebowl: D('light', 1, [82, 94], {use: 'warm', n: 4}, {k: 'fire', z: 11, sched: 'always'}),      // a fire bowl (1x1): a broad stone bowl low on the floor, its coals glowing (a light)
  dx_torchstand: D('light', 1, [189, 215], null, {k: 'fire', z: 28, sched: 'always'}),      // a torch on its iron stand (1x1), burning (a light)
  dx_candletree: D('light', 1, [129, 147], null, {k: 'candle', z: 19, sched: 'always'}),      // a candle tree (1x1): an iron tree of a dozen candles, wax run down it to a heap (a light)
  dx_gibbet: D('decor', 1, [221, 251]),      // a gibbet (1x1): an iron cage hung from a post's arm, bones in it
  dx_cagerow: D('furniture', 2, [150, 171]),      // two cages (2x1): man-high cages of bars on the floor, straw in them, a bowl
  dx_wallchains: D('decor', 1, [149, 169]),      // wall chains (1x1): two manacles on chains from rings in the wall (look 1: a skeleton slumped in them)
  dx_shackles: D('furniture', 2, [144, 164], {use: 'sit', n: 2}),      // a row of shackles (2x1): a beam on the wall with chains and collars, a bench under it
  dx_rack: D('furniture', 2, [82, 94]),      // a torture rack (2x1): a long frame with rollers at its ends, their spoked windlasses, ropes, the board between
  dx_pillory: D('decor', 1, [122, 139]),      // the pillory (1x1): a board on its post, holes for head and hands
  dx_ironmaiden: D('decor', 1, [180, 204]),      // an iron maiden (1x1): a figure-shaped iron case against the wall, its door ajar on spikes
  dx_webshelf: D('furniture', 2, [193, 219], {use: 'read', n: 1}),      // a cobwebbed shelf (2x1): tall shelves of jars, books and boxes, webs from post to post
  dx_webshelf1: D('furniture', 1, [193, 219], {use: 'read', n: 1}),      // a cobwebbed shelf (1x1)
  dx_scrollrack: D('furniture', 1, [167, 190], {use: 'read', n: 1}),      // a scroll rack (1x1): pigeonholes of rotted scrolls, one unrolled on the floor
  dx_greatweb: D('decor', 1, [181, 206]),      // a great web (1x1): a corner web from a broken chair to the wall, wrapped things hanging in it
  dx_rotcrates: D('decor', 2, [67, 77]),      // rotten crates (2x1): a stack fallen in, staves split, a sack gone to dust
  dx_spidereggs: D('nature', 1, [142, 162]),      // spider's eggs (1x1): sacs of silk in a clump against the wall, one burst
  dx_bonenest: D('nature', 2, [40, 46], {use: 'sleep', n: 1}),      // a lair's nest of bones: a ring of bones, hide and straw, a hollow in its middle, skulls at its rim
  dx_bonenest3: D('nature', 3, [47, 54], {use: 'sleep', n: 2}),      // a lair's nest of bones: a ring of bones, hide and straw, a hollow in its middle, skulls at its rim
  dx_greatribs: D('nature', 2, [135, 154]),      // a beast's ribs (2x1): a great ribcage on its side against the wall, the spine along the floor, a horned skull
  dx_beastskull: D('nature', 1, [103, 117]),      // a beast's skull (1x1): long-jawed, horned, half sunk in the earth
  dx_carcass: D('nature', 1, [37, 43], {use: 'eat', n: 2}),      // a gnawed carcass (1x1): a haunch stripped to the bone on its hide
  dx_clawrock: D('nature', 1, [83, 95]),      // a clawed rock (1x1): a boulder scored deep by claws, its grit beneath
  dx_stalagmites: D('nature', 2, [235, 266]),      // a stalagmite cluster (2x1): spires of dripstone at many heights, joined at their roots
  dx_flowstone: D('nature', 2, [217, 247], {use: 'draw', n: 1}),      // a flowstone curtain (2x1): stone poured down the wall in folds, its foot a rimstone pool
  dx_boulders: D('nature', 2, [96, 110], {use: 'sit', n: 2}),      // fallen boulders (2x1): great stones come down from the roof, one split, grit round them
  dx_cavecolumn: D('nature', 1, [231, 263]),      // a cave column (1x1): stalactite and stalagmite met in one, waisted, ragged
  dx_rockshelf: D('nature', 3, [145, 186], {use: 'sit', n: 2}),      // a rock shelf (3x1): an outcrop of the cave's own rock along the wall, ledges at knee and chest, loose stones o
  dx_drippool: D('nature', 1, [67, 77], {use: 'draw', n: 1}),      // a drip pool (1x1): a stalagmite stub in a rimmed puddle
  dx_crucible: D('furniture', 1, [81, 93], {use: 'work', n: 1}, {k: 'hearth', z: 11, sched: 'always'}),      // a crucible on its stand (1x1), the metal in it still glowing
  dx_slagheap: D('nature', 2, [81, 92]),      // a slag heap (2x1): glassy clinker tipped out in ragged lumps, a few still glowing, a rake
  dx_bellows: D('furniture', 1, [160, 182], {use: 'work', n: 1}),      // a forge's bellows (1x1): great leather bellows on a frame, their pole up to a rocker
  dx_ingotmoulds: D('furniture', 2, [41, 47], {use: 'work', n: 2}),      // ingot moulds (2x1): a long stone casting bed, its moulds, ingots cooling in some, a ladle
  dx_runecairn: D('decor', 1, [141, 161], {use: 'read', n: 1}),      // a rune cairn (1x1): stones piled to the waist, a rune slab set on top
  dx_whaleskull: D('nature', 2, [70, 81]),      // a whale's skull (2x1): the great bowed jaws and the braincase on the shingle, weed on it
  dx_starcrater: D('nature', 2, [104, 119]),      // a fallen star's crater edge (2x1): a rock ring thrown up ragged, black glass in it, a shard still glowing
  dx_amberroot: D('nature', 1, [183, 208], {use: 'gather', n: 1}),      // an amber root (1x1): a root knot gone hard with sap, amber beads lit within
  dx_icethrone: D('furniture', 2, [225, 256], {use: 'sit', n: 1}),      // an ice throne (2x1): a seat hewn from blue ice on steps of it, spikes at its back, rime on its arms
  dx_shieldwall: D('set', 3, [199, 226]),      // a shield wall (3x1): round shields on posts along the wall, painted, spears between
  dx_netdrape: D('decor', 2, [159, 181], {use: 'tend', n: 2}),      // a net drape (2x1): fishing nets hung on pegs in the wall to dry, floats, a broken creel below
  dx_frozencrates: D('decor', 1, [73, 83]),      // frozen crates (1x1): stores left in the ice-city, rimed over, an icicle fringe at their lids
  dx_eyriebones: D('nature', 1, [36, 48]),      // an eyrie's leavings (1x1): sticks, feathers and a lamb's bones on a ledge stone
  /* what a fight broke, and how it was put right (view/roomscars.js lays them; the look v: material + 5 x (0 as it fell, 1 dragged up, 2 on the holders' manner)) */
  dx_stump: Object.assign(D('decor', 1, [40, 380]), {turns: 0}),      // a column brought down (1x1): its stump and the drums it fell in; the drums rolled up against it; mended by whoever lives there
  dx_smashed: D('furniture', 1, [15, 80]),      // furniture broken in a fight (1x1): a table with its top split and its legs in the air, a shelf come down over its books, a cage or a rack of iron bent flat
  dx_drum: D('decor', 1, [15, 80]),      // a fallen column's drums across a floor (1x1): a length of the shaft, two drums rolled askew, its head
  dx_shore: D('decor', 1, [20, 330]),      // a cracked wall's foot (1x1): the stone shaken out of it pushed up against it, and later what holds it
};
