/* The White Downs' own pieces (sim/downs.js, sim/downsigs.js), data only (src/world/more/index.js says what each field
   is); their models are in src/view/more/downs.js. Laid out by src/view/citymap.js (raceGround, pondGreen, stoneRing,
   sheepGreen); the scales stand inside the weighing house. */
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
    use: ['warm', .3, 'a lamb rubbed dry in the straw', {by: 'shepherd', folk: true}]}
};
