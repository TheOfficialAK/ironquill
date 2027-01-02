/* The Crucible Under Karn's own pieces (see ./index.js for an entry's fields; their models src/view/more/karn.js): the
   tenements, part 1 of the first legendary dungeon. Data only. Nobody of ours lives there: looked at in passing. */
const EX = 'a room or a street of the legendary dungeon as its people left it, looked at in passing';
const D = (g, w, cm, light) => Object.assign({g, foot: [w, 1], turns: 4, cm, front: [0, 'wall'], zones: ['karn'], exempt: EX}, light ? {light} : {});
const LAMP = z => ({k: 'lamp', z, sched: 'always'}), HEARTH = {k: 'hearth', z: 10, sched: 'always'};
export const KARN = {
  kx_front3: D('set', 3, [1560, 1720]), kx_front4: D('set', 4, [1560, 1720]), kx_front5: D('set', 5, [1560, 1720]),      // the mountain with the homes of the Kept in it, the street's own back wall: tier over tier, up to the cavern's roof
  kx_works1: D('set', 1, [1470, 1560]), kx_front1: D('set', 1, [1590, 1690]), kx_works3: D('set', 3, [1560, 1720]), kx_works4: D('set', 4, [1560, 1720]), kx_works5: D('set', 5, [1560, 1720]),      // part two's: a wall of the works, furnace, oven, hoist, bellows, pattern rack and wheel, bay by bay under one gantry
  kx_rack: D('furniture', 2, [660, 760]), kx_pier: Object.assign(D('set', 3, [1060, 1160], LAMP(36)), {foot: [3, 3]}), kx_skyladle: D('set', 2, [1700, 1800]), kx_ladle: D('decor', 2, [210, 310], HEARTH), kx_sand: D('decor', 3, [30, 225], HEARTH), kx_ingots: D('decor', 2, [50, 200]), kx_anvil: D('decor', 1, [170, 190]), kx_gear: D('decor', 2, [330, 500]), kx_chains: D('decor', 2, [400, 440]), kx_tools: D('furniture', 2, [390, 420]),
  kx_mess: D('furniture', 3, [140, 190], LAMP(22)), kx_scales: D('decor', 2, [330, 360]), kx_quench: D('decor', 2, [105, 200]), kx_patterns: D('furniture', 2, [180, 280]), kx_scrap: D('decor', 2, [110, 190]),
  kx_lamp: Object.assign(D('light', 1, [230, 320], LAMP(34)), {front: [0, 'free']}),      // a fire basket, a stone cresset or a miner's lamp on its post
  kx_washline: Object.assign(D('decor', 3, [230, 270]), {front: [0, 'free']}),      // two lines of washing between posts
  kx_bell: Object.assign(D('decor', 2, [320, 350]), {front: [0, 'free']}), kx_shift: D('decor', 2, [310, 350]), kx_cart: Object.assign(D('decor', 2, [150, 250]), {front: [0, 'free']}),      // the shift bell, and the board of who goes down next
  kx_bar: Object.assign(D('decor', 1, [190, 250]), {front: [0, 'free']}),      // the winch of a double door, one each side of the gulf
  kx_pram: D('decor', 1, [95, 125]), kx_tub: D('decor', 1, [90, 130]), kx_mangle: D('decor', 1, [180, 210]), kx_pump: D('decor', 1, [200, 245]),
  kx_range: D('furniture', 2, [390, 440], HEARTH), kx_bunks: D('furniture', 2, [340, 385]), kx_laid: D('furniture', 2, [130, 170]), kx_letters: D('furniture', 2, [300, 340]),
  kx_landshrine: D('decor', 1, [280, 320], LAMP(18)), kx_pigeons: D('furniture', 2, [300, 345]), kx_cobbler: D('furniture', 2, [185, 225]), kx_barber: D('furniture', 1, [205, 240]),
  kx_pawn: D('furniture', 2, [325, 370]), kx_wake: D('furniture', 2, [165, 205], LAMP(24)), kx_school: D('furniture', 2, [275, 310]), kx_coal: D('decor', 2, [130, 185]),
  kx_garden: D('decor', 2, [260, 300], LAMP(33)), kx_clogs: D('furniture', 2, [120, 150]), kx_post: D('set', 1, [150, 500]), kx_toys: D('furniture', 1, [130, 165]), kx_rent: D('furniture', 2, [225, 255]), kx_sick: D('furniture', 2, [125, 150])};
