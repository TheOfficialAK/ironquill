/* The White Downs' own pieces (sim/downs.js, sim/downsigs.js), data only (src/world/more/index.js says what each field
   is); their models are in src/view/more/downs.js. Laid out by src/view/citymap.js (raceGround, pondGreen, stoneRing,
   sheepGreen); the scales stand inside the weighing house, and each of the four houses has a wall and a
   table nobody else has: saddles, drawings of the figure and the tools, tally sticks, the shears and the rolling table. */
const Z = ['town'];
export const DOWNS_MORE = {
  px_racerail: {g: 'decor', foot: [4, 1], turns: 4, cm: [80, 110], front: [0, 'free'], zones: Z, life: {use: 'gather', n: 4}, exempt: 'the white rail of the race ground, leaned on'},
  px_winpost: {g: 'street', foot: [1, 1], turns: 0, cm: [350, 420], front: [0, 'free'], solo: true, zones: Z, exempt: 'the winning post, ridden past'},
  px_judgebox: {g: 'decor', foot: [2, 2], turns: 0, cm: [300, 380], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 1}, exempt: 'the judge\'s box over the finish, climbed to by its ladder'},
  px_riderscale: {g: 'set', foot: [2, 1], turns: 0, cm: [250, 300], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 2},
    use: ['look', .5, 'a rider weighed against a pan of flints', {by: 'clerk of the scales', folk: true}]},
  px_dewpond: {g: 'decor', foot: [6, 5], turns: 0, cm: [70, 130], front: [0, 'free'], solo: true, zones: Z, life: {use: 'gather', n: 5}, exempt: 'the pond that fills at night, stood beside'},
  px_chalktubs: {g: 'set', foot: [2, 1], turns: 4, cm: [120, 180], front: [0, 'free'], zones: Z, life: {use: 'work', n: 2},
    use: ['scatter', .28, 'clean chalk dug into the tubs', {by: 'scourer', folk: true}]},
  px_sarsen: {g: 'decor', foot: [2, 1], turns: 0, cm: [50, 380], front: [0, 'free'], zones: Z, exempt: 'a standing stone of the ring, counted and never moved'},
  px_trilithon: {g: 'decor', foot: [4, 1], turns: 0, cm: [340, 420], front: [0, 'free'], solo: true, zones: Z, exempt: 'the way into the ring of stones, walked round'},
  px_clipboards: {g: 'set', foot: [5, 3], turns: 0, cm: [150, 190], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 3},
    use: ['mend', .4, 'a ewe clipped on the boards', {by: 'shearer', folk: true}]},
  px_sheepwash: {g: 'decor', foot: [5, 2], turns: 0, cm: [100, 140], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 2}, exempt: 'the stone trough where the flocks are washed before the clip'},
  px_lambfold: {g: 'set', foot: [4, 3], turns: 0, cm: [150, 210], front: [0, 'free'], light: {k: 'lamp', z: 14, sched: 'dusk', dx: .5, dy: -.3}, solo: true, zones: Z, life: {use: 'tend', n: 2},
    use: ['warm', .3, 'a lamb rubbed dry in the straw', {by: 'shepherd', folk: true}]},
  px_saddlerack: {g: 'set', foot: [2, 1], turns: 4, cm: [150, 210], front: [0, 'wall'], solo: true, zones: Z, life: {use: 'work', n: 1},
    use: ['wipe', .5, 'a racing saddle wiped down', {by: 'groom', folk: true}]},
  px_scourtools: {g: 'set', foot: [2, 1], turns: 4, cm: [140, 200], front: [0, 'wall'], solo: true, zones: Z, life: {use: 'work', n: 1},
    use: ['pry', .5, 'a spade taken down from its peg', {by: 'scourer', folk: true}]},
  px_drawings: {g: 'set', foot: [2, 1], turns: 4, cm: [140, 200], front: [0, 'wall'], solo: true, zones: Z, exempt: 'the drawings of the figure on the hill, looked at and argued over'},
  px_tallysticks: {g: 'set', foot: [2, 1], turns: 4, cm: [200, 245], front: [0, 'wall'], zones: Z, exempt: 'four hundred years of counts on notched sticks, never taken down'},
  px_shears: {g: 'set', foot: [2, 1], turns: 4, cm: [140, 200], front: [0, 'wall'], solo: true, zones: Z, exempt: 'the shears in the order of whose grandfather they were'},
  px_rolltable: {g: 'set', foot: [3, 1], turns: 4, cm: [75, 130], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 2},
    use: ['wash', .45, 'a fleece rolled on the slats', {by: 'shearer', folk: true}]},
  /* below the turf, in the Downs' own dungeons (view/dundress.js): never in a town */
  px_flintstack: {g: 'decor', foot: [1, 1], turns: 4, cm: [115, 150], front: [0, 'wall'], zones: ['dun'], exempt: 'a miners\' stack of flint, laid by and never carried up'},
  px_chalkheap: {g: 'nature', foot: [2, 1], turns: 4, cm: [45, 80], front: [0, 'wall'], zones: ['dun']},
  px_chalkledge: {g: 'decor', foot: [1, 1], turns: 4, cm: [165, 205], front: [0, 'wall'], zones: ['dun'], light: {k: 'candle', z: 17}, exempt: 'a ledge of chalk left standing, a lamp on it'},
  px_bankpost: {g: 'decor', foot: [1, 1], turns: 0, cm: [240, 310], front: [0, 'free'], zones: ['dun'], exempt: 'an old post of the ring, hung with what was offered'},
  px_turfbeast: {g: 'decor', foot: [3, 1], turns: 4, cm: [110, 145], front: [0, 'wall'], solo: true, zones: ['dun'], exempt: 'a beast cut in the bank\'s chalk'}
};
