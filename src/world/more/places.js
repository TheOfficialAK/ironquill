/* The new places on today's map (world-growth/new-places.md; src/sim/newplaces.js): the pieces made for them and nowhere
   else, data only (src/world/more/index.js says what each field is); their models are in src/view/more/places.js.
   Sallowbar's lifting bridge is drawn by src/view/liftbridge.js (its posts alone stand on the ground); Hartsmend's pens
   stand about its mending house, their beasts alive at their ease. Breachwall's wall and
   The Halfspan's bridge are laid out by src/view/citymap.js (marchWall, halfSpan). */
const Z = ['town'];
export const PLACES_MORE = {
  // Sallowbar: the king's bar
  px_liftpost: {g: 'decor', foot: [1, 1], turns: 0, cm: [380, 440], front: [0, 'free'], zones: Z, exempt: 'a post of the lifting bridge\'s frame'},
  px_liftlintel: {g: 'decor', foot: [1, 8], turns: 0, cm: [420, 520], b: 'walk', front: [0, 'free'], zones: Z, exempt: 'the lifting bridge\'s head beam, walked under'},
  px_liftbeam: {g: 'decor', foot: [8, 1], turns: 0, cm: [440, 1200], b: 'walk', front: [0, 'free'], zones: Z, exempt: 'the lifting bridge\'s balance beam, overhead'},
  px_liftleaf: {g: 'decor', foot: [5, 6], turns: 0, cm: [20, 800], b: 'walk', front: [0, 'free'], zones: Z, exempt: 'the lifting bridge\'s leaf on its way up'},
  px_liftleafup: {g: 'decor', foot: [2, 6], turns: 0, cm: [600, 800], b: 'walk', front: [0, 'free'], zones: Z, exempt: 'the lifting bridge\'s leaf stood on end'},
  px_barge: {g: 'decor', foot: [3, 6], turns: 0, cm: [380, 520], b: 'walk', front: [0, 'free'], zones: Z, exempt: 'an ore barge going by on the river'},
  // Hartsmend: the menders' beasts and the wire they take up
  px_fawnpen: {g: 'set', foot: [3, 2], turns: 4, cm: [70, 130], front: [0, 'free'], solo: true, zones: Z, life: {use: 'tend', n: 2},
    use: ['mend', .4, 'the hurt fawn fed and looked over', {by: 'beast-mender', folk: true}]},
  px_foxhutch: {g: 'set', foot: [2, 1], turns: 4, cm: [60, 110], front: [0, 'free'], zones: Z, life: {use: 'tend', n: 1},
    use: ['mend', .4, 'the bandaged fox and the hedgehog given their water', {by: 'beast-mender', folk: true}]},
  px_owlpost: {g: 'decor', foot: [1, 1], turns: 4, cm: [120, 170], front: [0, 'free'], zones: Z, life: {use: 'tend', n: 1}, exempt: 'an owl with a mending wing: looked at, never touched'},
  px_wirerack: {g: 'decor', foot: [2, 1], turns: 4, cm: [150, 215], front: [0, 'lane'], zones: Z, exempt: 'the snares and traps the menders have taken up, hung where all can see'},
  // Breachwall: the old march fort's wall, and the breach drawn closed course by course (look 0 to 8, sim/newplaces.js breachOf)
  px_fortwall: {g: 'decor', foot: [4, 1], turns: 4, cm: [120, 420], front: [0, 'free'], zones: Z, exempt: 'a length of the old fort\'s wall'},
  px_forttower: {g: 'decor', foot: [3, 3], turns: 0, cm: [300, 800], front: [0, 'free'], zones: Z, exempt: 'the old fort\'s towers, broken and mended'},
  px_wallhut: {g: 'home', foot: [3, 2], turns: 0, cm: [180, 330], front: [0, 'free'], zones: Z, exempt: 'a hut built against the old wall, somebody\'s home'},
  px_breach: {g: 'set', foot: [6, 2], turns: 0, cm: [160, 480], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 4},
    use: ['pry', .4, 'stone laid in the breach', {by: 'mason', folk: true}]},
  px_wallfire: {g: 'decor', foot: [1, 1], turns: 0, cm: [70, 160], front: [0, 'free'], light: {k: 'fire', z: 18, sched: 'dusk'}, zones: Z, life: {use: 'warm', n: 4}, exempt: 'the wall watch\'s fire, stood round'},
  // The Halfspan: the broken bridge's end, the pier left alone in the river, the lamp and the salvage hoist
  px_spanlip: {g: 'decor', foot: [1, 1], turns: 0, cm: [0, 130], front: [0, 'free'], zones: Z, wet: true, exempt: 'the broken edge of the great bridge, hanging over the water'},
  px_lonepier: {g: 'decor', foot: [10, 3], turns: 0, cm: [60, 310], front: [0, 'free'], zones: Z, wet: true, exempt: 'a pier of the fallen half, standing alone in the river'},
  px_endlamp: {g: 'street', foot: [1, 1], turns: 0, cm: [260, 460], front: [0, 'free'], light: {k: 'lamp', z: 50, sched: 'dusk'}, zones: Z, life: {use: 'tend', n: 1},
    use: ['hold', .6, 'the lamp at the broken end trimmed and filled', {by: 'toll-keeper', folk: true}]},
  px_salvhoist: {g: 'set', foot: [2, 2], turns: 0, cm: [260, 410], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 2},
    use: ['crank', .45, 'salvage hauled up from under the span', {by: 'salvager', folk: true}]},
  // Turfstead: the houses in the hill and its bare shoulders, the house the hill came down on (look 0 to 6, sim/newplaces.js digOf), the fold
  px_turfhouse: {g: 'home', foot: [6, 5], turns: 0, cm: [250, 420], front: [0, 'free'], zones: Z, light: {k: 'lamp', z: 18, sched: 'dusk', dy: 1.3}, exempt: 'a house dug into the hill, somebody\'s home, goats on its roof'},
  px_turfbank: {g: 'decor', foot: [5, 4], turns: 0, cm: [120, 325], front: [0, 'free'], zones: Z, exempt: 'a shoulder of the hill, grazed by the goats'},
  px_digout: {g: 'set', foot: [6, 5], turns: 0, cm: [220, 330], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 4},
    use: ['pry', .35, 'the slide dug away from the buried house', {by: 'hill-herder', folk: true}]},
  px_goatfold: {g: 'set', foot: [5, 4], turns: 0, cm: [90, 150], front: [0, 'free'], solo: true, zones: Z, life: {use: 'tend', n: 3},
    use: ['scatter', .28, 'the herd counted in and fed', {by: 'hill-herder', folk: true}]},
  // Merchants' Rise: the villas on their terraces, the common garden's pool, the feast laid out of doors and the painter's easel
  px_villa: {g: 'home', foot: [7, 6], turns: 0, cm: [380, 520], front: [0, 'free'], zones: Z, light: {k: 'lamp', z: 20, sched: 'dusk', dy: .6}, exempt: 'a merchant\'s villa round its court, somebody\'s home'},
  px_turrethouse: {g: 'home', foot: [5, 5], turns: 0, cm: [560, 760], front: [0, 'free'], zones: Z, light: {k: 'lamp', z: 22, sched: 'dusk', dx: .2, dy: 1.6}, exempt: 'a turret house, somebody\'s home'},
  px_longpool: {g: 'decor', foot: [5, 3], turns: 0, cm: [120, 190], front: [0, 'free'], solo: true, zones: Z, life: {use: 'gather', n: 4}, exempt: 'the common garden\'s pool, its carp looked at'},
  px_feasttable: {g: 'set', foot: [6, 2], turns: 0, cm: [200, 280], front: [0, 'free'], light: {k: 'lamp', z: 26, sched: 'dusk'}, solo: true, zones: Z, life: {use: 'eat', n: 8},
    use: ['wipe', .42, 'the feast laid and cleared', {by: 'steward', folk: true}]},
  px_easel: {g: 'set', foot: [2, 2], turns: 0, cm: [150, 210], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 1},
    use: ['hold', .6, 'a portrait painted from the life', {by: 'painter', folk: true}]},
  // Orrinsrest: the cloister walk set end to end, its corner, the pilgrim asleep, the small things on their stands
  px_cloisterwalk: {g: 'decor', foot: [4, 2], turns: 4, cm: [240, 330], front: [0, 'free'], zones: Z, exempt: 'the covered walk round the cloister, walked beside'},
  px_cloistercorner: {g: 'decor', foot: [2, 2], turns: 4, cm: [360, 480], front: [0, 'free'], zones: Z, exempt: 'the corner of the cloister with its bell'},
  px_orrinrest: {g: 'decor', foot: [3, 2], turns: 0, cm: [290, 400], front: [0, 'free'], light: {k: 'lamp', z: 9, sched: 'dusk', dy: .8}, solo: true, zones: Z, life: {use: 'gather', n: 3}, exempt: 'the pilgrim asleep under his canopy, candles brought to him'},
  px_reliquary: {g: 'set', foot: [1, 1], turns: 0, cm: [140, 210], front: [0, 'free'], light: {k: 'lamp', z: 18, dx: -.14, dy: .18}, zones: Z, life: {use: 'tend', n: 1},
    use: ['wipe', .5, 'a small thing dusted on its stand', {by: 'relic-keeper', folk: true}]},
  // The Guildmoot: a tent for each guild that comes (drawn live, sim/moot.js), the ring, the fire and the peace post
  px_moottent: {g: 'set', foot: [3, 3], turns: 0, cm: [15, 360], front: [0, 'free'], light: {k: 'lamp', z: 12, sched: 'dusk', dx: .2, dy: .9}, zones: Z, exempt: 'a guild\'s tent on the field, theirs to sleep in'},
  px_ringrope: {g: 'set', foot: [4, 1], turns: 4, cm: [80, 120], front: [0, 'free'], zones: Z, exempt: 'the rope round the ring, leaned on'},
  px_pell: {g: 'set', foot: [1, 1], turns: 0, cm: [150, 210], front: [0, 'free'], zones: Z, life: {use: 'train', n: 1},
    use: ['strike', .6, 'the ring\'s post struck with a blunt sword', {by: 'groom', folk: true}]},
  px_mootfire: {g: 'set', foot: [2, 2], turns: 0, cm: [140, 190], front: [0, 'free'], light: {k: 'fire', z: 5}, solo: true, zones: Z, life: {use: 'gather', n: 5},
    use: ['warm', .3, 'the moot fire, kept in for whoever comes', {by: 'groom', folk: true}]},
  px_peacepost: {g: 'street', foot: [1, 1], turns: 0, cm: [320, 420], front: [0, 'free'], solo: true, zones: Z, exempt: 'the peace post, every guild\'s ribbon on it'},
  // Barefold: the old fence, the altar oven, the rack of waiting shoes, the washing, the masks planted up, the watch's lamp, the shelves
  px_ashpale: {g: 'decor', foot: [4, 1], turns: 4, cm: [20, 290], front: [0, 'free'], zones: Z, exempt: 'a length of the old Cult fence, being pulled down'},
  px_altaroven: {g: 'set', foot: [3, 3], turns: 0, cm: [280, 350], front: [0, 'free'], light: {k: 'fire', z: 9, dy: .9}, solo: true, zones: Z, life: {use: 'work', n: 3},
    use: ['stir', .3, 'the coals raked under the altar bread', {by: 'altar-baker', folk: true}]},
  px_shoerack: {g: 'set', foot: [2, 1], turns: 4, cm: [140, 190], front: [0, 'free'], zones: Z, life: {use: 'tend', n: 1},
    use: ['wipe', .4, 'the waiting shoes dusted', {by: 'shoemaker', folk: true}]},
  px_bannerline: {g: 'set', foot: [4, 1], turns: 0, cm: [260, 340], front: [0, 'free'], zones: Z, life: {use: 'work', n: 1},
    use: ['hang', .95, 'the washing hung on the old sermon poles', {folk: true}]},
  px_maskpots: {g: 'set', foot: [2, 1], turns: 4, cm: [90, 150], front: [0, 'free'], zones: Z, life: {use: 'tend', n: 1},
    use: ['mend', .45, 'the herbs in the iron masks picked over', {folk: true}]},
  px_coldlamp: {g: 'set', foot: [1, 1], turns: 0, cm: [150, 200], front: [0, 'free'], light: {k: 'fire', z: 17, sched: 'dusk'}, zones: Z, exempt: 'the watch\'s lamp by the old fence, stood beside'},
  px_shoeshelf: {g: 'set', foot: [2, 1], turns: 4, cm: [240, 300], front: [0, 'free'], zones: Z, life: {use: 'work', n: 1},
    use: ['sort', .7, 'a pair found and its tag tied on', {by: 'shoemaker', folk: true}]},
  /* the sights by the roads (28 Dec): each laid once, in its own place (sim/sightmap.js) */
  px_maid: {g: 'set', foot: [2, 2], turns: 0, cm: [280, 480], front: [0, 'free'], zones: Z, exempt: 'one of the Nine Maids, stood beside and counted'},
  px_maidfallen: {g: 'set', foot: [4, 2], turns: 0, cm: [60, 130], front: [0, 'free'], zones: Z, exempt: 'the fallen tenth stone, looked at'},
  px_maidhollow: {g: 'set', foot: [2, 2], turns: 0, cm: [20, 60], front: [0, 'free'], zones: Z, exempt: 'the way down under the fallen stone, looked into'},
  px_blackribs: {g: 'set', foot: [8, 4], turns: 0, cm: [360, 520], front: [0, 'free'], zones: Z, exempt: 'the black ship\'s ribs, walked round'},
  px_blackbow: {g: 'set', foot: [4, 4], turns: 0, cm: [600, 760], front: [0, 'free'], zones: Z, exempt: 'the black ship\'s bow, looked up at'},
  px_blackhold: {g: 'set', foot: [4, 4], turns: 0, cm: [340, 470], front: [0, 'free'], zones: Z, exempt: 'the black ship\'s hold, looked into'},
  px_wykestack: {g: 'set', foot: [3, 2], turns: 0, cm: [820, 940], front: [0, 'free'], zones: Z, exempt: 'Wyke Hall\'s chimney stack, a cold hearth looked up'},
  px_wykestair: {g: 'set', foot: [3, 4], turns: 0, cm: [250, 330], front: [0, 'free'], zones: Z, exempt: 'Wyke Hall\'s stair to nowhere, looked up'},
  px_wykecellar: {g: 'set', foot: [3, 2], turns: 0, cm: [80, 150], front: [0, 'free'], zones: Z, exempt: 'Wyke Hall\'s cellar doors, looked into'},
  px_ashmound: {g: 'set', foot: [5, 3], turns: 2, cm: [90, 190], front: [1, 0], zones: Z, exempt: 'one of Ashlow\'s grave mounds, its marker stone read'},
  px_ashstandard: {g: 'set', foot: [2, 2], turns: 0, cm: [330, 470], front: [0, 'free'], zones: Z, exempt: 'the broken standard on Ashlow field, looked up at'},
  px_chalkdrop: {g: 'set', foot: [3, 2], turns: 0, cm: [15, 80], front: [0, 'free'], zones: Z, exempt: 'the turf fallen in at the White Horse\'s hoof, looked into'},
  px_beaconhearth: {g: 'set', foot: [4, 4], turns: 0, cm: [90, 230], front: [0, 'free'], zones: Z, exempt: 'the march\'s old beacon hearth, a signal fire stood back from'},
  px_beacontrap: {g: 'set', foot: [2, 2], turns: 0, cm: [15, 80], front: [0, 'free'], zones: Z, exempt: 'the beacon\'s cellar steps, looked into'},
  px_drownedtower: {g: 'set', foot: [3, 3], turns: 0, cm: [780, 1000], front: [0, 'free'], zones: Z, exempt: 'a church tower standing in the fen, looked up at'},
  px_lamphouse: {g: 'set', foot: [5, 5], turns: 0, cm: [560, 760], front: [0, 'free'], zones: Z, exempt: 'the lighthouse\'s great lamp in its glass house, wound by its keeper in his own scene'},
  px_bredegable: {g: 'set', foot: [7, 2], turns: 0, cm: [640, 860], front: [0, 'wall'], zones: Z, exempt: 'the standing gable of St Brede\'s, looked at'},
  px_bredepier: {g: 'set', foot: [1, 1], turns: 0, cm: [90, 360], front: [0, 'free'], zones: Z, exempt: 'a broken pier of the chapel\'s nave, walked round'},
  px_bredealtar: {g: 'set', foot: [2, 1], turns: 0, cm: [70, 130], front: [0, 'free'], zones: Z, exempt: 'the chapel\'s altar, knelt at and left alone'}
};
