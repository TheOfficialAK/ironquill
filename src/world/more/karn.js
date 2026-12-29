/* The Crucible Under Karn's own pieces (see ./index.js for an entry's fields; their models src/view/more/karn.js): the
   tenements, part 1 of the first legendary dungeon. Data only. Nobody of ours lives there: looked at in passing. */
const EX = 'a room or a street of the legendary dungeon as its people left it, looked at in passing';
const D = (g, w, cm, light) => Object.assign({g, foot: [w, 1], turns: 4, cm, front: [0, 'wall'], zones: ['karn'], exempt: EX}, light ? {light} : {});
const LAMP = z => ({k: 'lamp', z, sched: 'always'}), HEARTH = {k: 'hearth', z: 10, sched: 'always'};
export const KARN = {
  kx_front3: D('set', 3, [1400, 1580]), kx_front4: D('set', 4, [1400, 1580]), kx_front5: D('set', 5, [1400, 1580]),      // a tenement's front, the street's own back wall: a door and its step, four storeys of windows seen, the rest in the dark
  kx_lamp: Object.assign(D('light', 1, [330, 390], LAMP(43)), {front: [0, 'free']}),      // a street lamp on its iron post
  kx_washline: Object.assign(D('decor', 3, [230, 270]), {front: [0, 'free']}),      // two lines of washing between posts
  kx_pram: D('decor', 1, [130, 165]), kx_tub: D('decor', 1, [90, 130]), kx_mangle: D('decor', 1, [150, 185]), kx_pump: D('decor', 1, [200, 245]),
  kx_range: D('furniture', 2, [390, 440], HEARTH), kx_bunks: D('furniture', 2, [340, 385]), kx_laid: D('furniture', 2, [130, 170]), kx_letters: D('furniture', 2, [300, 340]),
  kx_landshrine: D('decor', 1, [280, 320], LAMP(18)), kx_pigeons: D('furniture', 2, [300, 345]), kx_cobbler: D('furniture', 2, [185, 225]), kx_barber: D('furniture', 1, [205, 240]),
  kx_pawn: D('furniture', 2, [325, 370]), kx_wake: D('furniture', 2, [165, 205], LAMP(24)), kx_school: D('furniture', 2, [275, 310]), kx_coal: D('decor', 2, [130, 185]),
  kx_garden: D('decor', 2, [260, 300], LAMP(33)), kx_toys: D('furniture', 1, [130, 165]), kx_rent: D('furniture', 2, [225, 255]), kx_sick: D('furniture', 2, [165, 195])};
