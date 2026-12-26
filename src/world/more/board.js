/* The rooms people eat and drink in (437; the user, 26 Dec: "taverns or bars should have the types of furniture it should
   have", "a mess hall should look like one"): the pieces those rooms were short of. Data only (see ./index.js for an
   entry's fields); the 3D models in src/view/more/board.js; which room has which is one list, src/world/eatrooms.js, read
   by the Guild Quarter's rooms and every town's alike. View only: never placed by the sim.
   A look's bits 4 to 6 the wood (src/view/longprops.js WOODS: a place's own), its low two bits what stands on it. */
const Z = ['hall', 'town'], BAR = {by: 'barkeep|innkeeper|serving|cellar|host', hall: ['cook', 'hero'], folk: true};
export const BOARD = {
  bx_backbar2: {g: 'furniture', foot: [2, 1], turns: 4, cm: [205, 240], front: [0, 'wall'], light: 'candle', zones: Z, life: {use: 'work', n: 1},
    use: ['tap', .5, 'ale drawn from the tapped casks, a bottle taken down', BAR]},
  bx_backbar3: {g: 'furniture', foot: [3, 1], turns: 4, cm: [205, 240], front: [0, 'wall'], light: 'candle', zones: Z, life: {use: 'work', n: 2},
    use: ['tap', .5, 'ale drawn from the tapped casks, a bottle taken down', BAR]},
  bx_barstool: {g: 'furniture', foot: [1, 1], turns: 0, cm: [54, 68], front: [0, 'free'], zones: Z, life: {use: 'sit', n: 1},
    seat: {spots: [[.5, .5]], face: 'any', h: 8.4, what: 'a tall stool drawn up to the bar'}},
  bx_pubtable: {g: 'furniture', foot: [1, 1], turns: 0, cm: [76, 118], front: [0, 'centre'], zones: Z, life: {use: 'eat', n: 4},
    use: ['wipe', .4, 'a round set down on it, its rings wiped away after', {by: 'barkeep|innkeeper|serving', hall: ['cook', 'novice', 'hero'], folk: true}]},
  bx_booth: {g: 'furniture', foot: [2, 1], turns: 4, cm: [128, 158], front: [0, 'wall'], zones: Z, life: {use: 'sit', n: 2},
    seat: {spots: [[.55, .56], [1.45, .56]], face: 'front', h: 7, rest: 1, what: 'a booth\'s high-backed settle against the wall, a wing at each end, room for two'}},
  bx_servery: {g: 'furniture', foot: [3, 1], turns: 4, cm: [128, 195], front: [0, 'free'], zones: Z, life: {use: 'eat', n: 3},
    use: ['stir', .42, 'the pots stirred and bowls filled along the counter', {side: 'back', by: 'cook|serving|host', hall: ['cook', 'novice'], folk: true}]},
  bx_washup: {g: 'furniture', foot: [1, 1], turns: 4, cm: [84, 112], front: [0, 'free'], zones: Z, life: {use: 'work', n: 1},
    use: ['wash', .35, 'bowls scraped and washed after a meal', {by: 'cook|serving', hall: ['cook', 'novice', 'porter', 'hero'], folk: true}]}
};
