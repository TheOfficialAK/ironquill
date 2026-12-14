/* Twice the art: the townb zone's new pieces (see ./index.js for an entry's fields). Data only. The towns' outskirts and
   edges: the working country round the walls (mills, kilns, the quarry, the woodyards, the farms and the orchards), the
   waterfront outside the walls, the gate approaches and the roads in, the graveyard, the fair's ground, the old ruins.
   Each is placed view-only round a town by view/outskirts209.js (outskirtsMore), by the countries its biomes name.
   Every piece is worked at or used by someone once the world lives (life), but none is walked to yet: each says so in
   exempt until the living world (after WebGL) sends its workers out past the walls. */
const OUT = ['outskirts'];
const FARM = ['field', 'wood', 'hills', 'weald'], DRY = ['field', 'wood', 'hills', 'weald', 'alpine'], ALL = ['field', 'wood', 'hills', 'weald', 'alpine', 'fen', 'ash', 'snow'];
const later = what => 'worked out past the walls (' + what + '); its workers come with the living world, so nobody is sent to it yet';
// e(g, foot, cm, biomes, life, what, more): one piece, turned a quarter by the placer, facing free
const e = (g, foot, cm, biomes, life, what, o) => Object.assign({g, foot, turns: 4, cm, front: [0, 'free'], aff: OUT, biomes, zones: ['town']}, life ? {life} : {}, g === 'nature' ? {} : {exempt: later(what)}, o || {});
export const TOWNB = {
  // the mills and the water
  ox_watermill: e('set', [3, 2], [300, 380], FARM.concat(['fen']), {use: 'work', n: 2}, 'the miller and the hand at the wheel and the stones', {solo: true, space: 12}),
  ox_millrace: e('set', [3, 1], [160, 200], FARM.concat(['fen']), {use: 'tend', n: 1}, 'its sluice board raised and lowered'),
  ox_millstones: e('decor', [1, 1], [90, 120], FARM, {use: 'work', n: 1}, 'a stone dressed with the pick'),
  ox_sluice: e('set', [2, 1], [130, 175], FARM.concat(['fen']), {use: 'tend', n: 1}, 'the windlass wound to let the water through'),
  // kilns, the quarry, the woodyards
  ox_limekiln: e('set', [2, 2], [190, 240], ['field', 'hills', 'wood', 'alpine'], {use: 'work', n: 2}, 'charged from the top, the lime drawn at the arch', {light: {k: 'hearth', z: 4, sched: 'always'}, space: 8}),
  ox_charstack: e('set', [2, 2], [110, 145], ['wood', 'weald', 'hills', 'ash'], {use: 'work', n: 2}, 'the billets stood and the turf laid on'),
  ox_brickkiln: e('set', [2, 2], [145, 180], ['field', 'fen', 'wood', 'ash'], {use: 'work', n: 2}, 'its fire holes fed'),
  ox_brickhack: e('street', [2, 1], [70, 100], ['field', 'fen', 'wood', 'ash'], {use: 'work', n: 1}, 'the green bricks turned and set out'),
  ox_potkiln: e('set', [1, 1], [190, 230], ['field', 'fen', 'wood', 'ash', 'hills'], {use: 'work', n: 1}, 'the potter stoking it', {light: {k: 'hearth', z: 3, sched: 'always'}}),
  ox_quarryface: e('set', [3, 2], [250, 310], ['hills', 'alpine', 'field', 'wood', 'ash'], {use: 'work', n: 3}, 'the quarrymen cutting and wedging the stone', {space: 10}),
  ox_quarrycrane: e('set', [2, 2], [350, 420], ['hills', 'alpine', 'field', 'wood', 'ash'], {use: 'work', n: 2}, 'the wheel walked, the block lifted', {solo: true}),
  ox_stoneblocks: e('street', [2, 1], [80, 110], ['hills', 'alpine', 'field', 'wood', 'ash'], {use: 'work', n: 1}, 'blocks loaded for the town'),
  ox_rubble: e('decor', [1, 1], [50, 85], ['hills', 'alpine', 'field', 'wood', 'ash'], {use: 'gather', n: 1}, 'spoil barrowed away'),
  ox_banker: e('street', [2, 1], [190, 225], ['hills', 'alpine', 'field', 'wood', 'ash'], {use: 'work', n: 1}, 'the mason dressing a block with mallet and chisel'),
  ox_sawpit: e('street', [3, 1], [180, 210], ['wood', 'weald', 'field', 'hills', 'fen'], {use: 'work', n: 2}, 'the top man and the pit man on the saw'),
  ox_logstack: e('street', [2, 1], [105, 135], ['wood', 'weald', 'field', 'hills', 'fen', 'snow'], {use: 'gather', n: 1}, 'a log rolled off for the saw'),
  ox_tanpits: e('set', [2, 2], [115, 150], ['field', 'fen', 'wood', 'hills'], {use: 'work', n: 2}, 'hides hooked out of the liquor and laid over the beam'),
  ox_ropewalk: e('set', [4, 1], [150, 180], ['field', 'fen', 'wood'], {use: 'work', n: 2}, 'the spinner walking backwards paying out the yarn, the boy at the wheel'),
  ox_ropejack: e('street', [1, 1], [160, 190], ['field', 'fen', 'wood'], {use: 'work', n: 1}, 'its wheel turned'),
  ox_dryrack: e('street', [2, 1], [150, 180], ALL, {use: 'tend', n: 1}, 'things hung up to dry and taken in'),
  ox_tenter: e('street', [3, 1], [100, 130], ['field', 'wood', 'hills', 'weald'], {use: 'tend', n: 1}, 'the cloth hooked on and stretched'),
  // the farms and the orchards
  ox_haybarn: e('set', [3, 2], [280, 330], FARM, {use: 'work', n: 2}, 'hay pitched up into it and forked down for the beasts', {space: 8}),
  ox_threshfloor: e('set', [3, 3], [115, 150], ['field', 'hills', 'wood'], {use: 'work', n: 3}, 'the sheaves beaten out with the flails, the grain winnowed', {low: true}),
  ox_stooks: e('nature', [1, 1], [70, 95], ['field', 'hills', 'wood'], {use: 'gather', n: 1}),
  ox_stookrow: e('nature', [2, 1], [70, 95], ['field', 'hills', 'wood'], {use: 'gather', n: 2}),
  ox_haycock: e('street', [1, 1], [150, 185], FARM.concat(['fen', 'alpine']), {use: 'gather', n: 1}, 'hay forked onto the cart'),
  ox_hayrick: e('set', [2, 2], [240, 280], FARM, {use: 'work', n: 2}, 'the rick built and thatched'),
  ox_granary: e('set', [2, 2], [270, 310], ['field', 'hills', 'wood'], {use: 'work', n: 1}, 'sacks of grain carried up and down its steps', {space: 10}),
  ox_staddles: e('decor', [1, 1], [40, 55], ['field', 'hills', 'wood'], {use: 'gather', n: 1}, 'a spare stone rolled out'),
  ox_pigsty: e('home', [2, 2], [125, 160], FARM.concat(['fen']), {use: 'tend', n: 1}, 'the pigs fed their swill and mucked out'),
  ox_swilltub: e('street', [1, 1], [40, 65], FARM.concat(['fen']), {use: 'tend', n: 1}, 'swill ladled into the pails'),
  ox_sheepfold: e('home', [3, 3], [95, 130], ['hills', 'alpine', 'field', 'weald'], {use: 'tend', n: 2}, 'the flock folded at dusk, counted out at dawn'),
  ox_hurdles: e('street', [1, 1], [90, 115], ['hills', 'alpine', 'field', 'weald', 'wood'], {use: 'work', n: 1}, 'hurdles carried off to pen the flock'),
  ox_hurdlepen: e('home', [2, 2], [80, 105], ['hills', 'alpine', 'field', 'weald', 'wood'], {use: 'tend', n: 1}, 'a ewe looked over'),
  ox_beegarden: e('decor', [2, 1], [145, 185], ['field', 'wood', 'weald', 'hills'], {use: 'tend', n: 1}, 'the skeps looked to by the bee-keeper in a veil'),
  ox_skeps: e('home', [1, 1], [120, 145], ['field', 'wood', 'weald', 'hills'], {use: 'tend', n: 1}, 'the honey taken'),
  ox_cartshed: e('set', [2, 1], [190, 225], FARM.concat(['fen']), {use: 'work', n: 1}, 'the cart run out and the horse put to'),
  ox_plough: e('vehicle', [2, 1], [75, 100], ['field', 'hills', 'wood'], {use: 'work', n: 1}, 'the plough mended at the headland'),
  ox_harrow: e('street', [1, 1], [85, 105], ['field', 'hills', 'wood'], {use: 'work', n: 1}, 'the harrow dragged out to the ploughland'),
  ox_scarecrow: e('decor', [1, 1], [190, 225], ['field', 'hills', 'wood', 'weald'], {use: 'tend', n: 1}, 'its coat put back on after a gale'),
  ox_midden: e('street', [1, 1], [100, 135], FARM.concat(['fen']), {use: 'work', n: 1}, 'the muck forked onto the cart for the fields'),
  ox_ciderpress: e('set', [2, 1], [195, 225], ['field', 'wood', 'weald'], {use: 'work', n: 2}, 'the screw turned, the cheese built, the juice run off'),
  ox_applecrates: e('street', [1, 1], [35, 70], ['field', 'wood', 'weald'], {use: 'trade', n: 1}, 'apples sorted and carried in'),
  ox_ladder: e('street', [1, 1], [195, 225], ['field', 'wood', 'weald'], {use: 'gather', n: 1}, 'the picker up it with the basket'),
  ox_espalier: e('nature', [3, 1], [140, 170], ['field', 'wood', 'weald'], {use: 'tend', n: 1}),
  ox_beanrows: e('nature', [2, 1], [140, 170], FARM, {use: 'tend', n: 1}),
  ox_kitchenplot: e('decor', [2, 2], [90, 115], FARM.concat(['fen']), {use: 'tend', n: 1}, 'the beds weeded, a cabbage cut, the butt drawn from', {low: true}),
  ox_shadoof: e('set', [2, 1], [240, 275], ['field', 'ash', 'hills', 'wood'], {use: 'draw', n: 1}, 'the sweep pulled down, the bucket drawn up full'),
  ox_woodshed: e('street', [2, 1], [165, 200], ALL, {use: 'work', n: 1}, 'logs split on the block and stacked'),
  ox_cordwood: e('street', [1, 1], [80, 100], ALL, {use: 'gather', n: 1}, 'an armful taken for the fire'),
  // the roads in: the gibbet, the toll, the wayside
  ox_gibbet: e('decor', [1, 1], [330, 380], ALL, {use: 'gather', n: 2}, 'looked up at by passers-by, a warning on the road in', {solo: true, space: 20}),
  ox_tollbooth: e('set', [2, 1], [230, 270], ALL, {use: 'trade', n: 1}, 'the toll-keeper taking the pence and lifting the bar', {solo: true, space: 14, front: [0, 'lane']}),
  ox_wayshrine: e('decor', [1, 1], [180, 210], ALL, {use: 'pray', n: 1}, 'a traveller stopping to pray and light its candle', {light: {k: 'candle', z: 17, sched: 'dusk'}, space: 8, front: [0, 'lane']}),
  ox_mountblock: e('street', [1, 1], [45, 60], ALL, {use: 'work', n: 1}, 'a rider climbing up to the saddle'),
  ox_wagonwreck: e('decor', [2, 1], [110, 140], ALL, {use: 'gather', n: 1}, 'picked over for what is left', {solo: true}),
  ox_stocks: e('street', [2, 1], [90, 115], ALL, {use: 'gather', n: 2}, 'an offender sat in them, jeered at', {solo: true}),
  ox_gatebrazier: e('light', [1, 1], [140, 165], ALL, {use: 'warm', n: 2}, 'the gate watch warming their hands', {light: {k: 'fire', z: 20, sched: 'dusk'}, space: 6}),
  // the graveyard
  ox_lychgate: e('set', [2, 1], [270, 310], ALL, {use: 'pray', n: 3}, 'the coffin rested on its bench, the bearers under its roof', {solo: true, b: 'walk'}),
  ox_tombchest: e('decor', [2, 1], [55, 75], ALL, {use: 'pray', n: 1}, 'a mourner by it, lichen scraped off its name'),
  ox_headstones: e('decor', [1, 1], [40, 70], ALL, {use: 'pray', n: 1}, 'flowers laid on a grave'),
  ox_gravecross: e('decor', [1, 1], [140, 165], ALL, {use: 'pray', n: 1}, 'prayed at'),
  ox_mausoleum: e('set', [2, 2], [245, 285], ALL, {use: 'pray', n: 2}, 'its door unlocked for a burial of the family', {solo: true}),
  ox_opengrave: e('street', [2, 1], [115, 140], ALL, {use: 'work', n: 1}, 'the sexton digging'),
  // the fair's ground
  ox_fairtent: e('set', [2, 2], [270, 300], DRY.concat(['fen', 'ash']), {use: 'trade', n: 2}, 'its wares sold through the looped-back flaps'),
  ox_pavilion: e('set', [3, 2], [330, 365], DRY.concat(['fen', 'ash']), {use: 'gather', n: 6}, 'the fair\'s feasting and its prize-giving held in it', {solo: true}),
  ox_puppetbooth: e('set', [1, 1], [230, 260], DRY.concat(['fen', 'ash']), {use: 'play', n: 1}, 'the puppeteer inside working the puppets, the children before it', {solo: true}),
  ox_maypole: e('decor', [1, 1], [440, 470], DRY.concat(['fen']), {use: 'play', n: 8}, 'danced round, the ribbons plaited down the pole', {solo: true}),
  ox_roundabout: e('set', [2, 2], [240, 265], DRY.concat(['fen', 'ash']), {use: 'play', n: 5}, 'pushed round, the children riding the horses', {solo: true}),
  ox_lists: e('set', [4, 1], [145, 165], DRY.concat(['fen', 'ash']), {use: 'play', n: 2}, 'tilted along at the fair\'s jousts'),
  ox_quintain: e('street', [1, 1], [175, 195], DRY.concat(['fen', 'ash']), {use: 'play', n: 1}, 'ridden at with a lance'),
  ox_butts: e('street', [2, 1], [145, 165], DRY.concat(['fen', 'ash']), {use: 'play', n: 2}, 'shot at, the arrows drawn out'),
  ox_skittles: e('street', [2, 1], [25, 40], DRY.concat(['fen', 'ash']), {use: 'play', n: 2}, 'the ball bowled, the pins set up again', {low: true}),
  ox_alebooth: e('set', [2, 1], [205, 230], DRY.concat(['fen', 'ash']), {use: 'trade', n: 2}, 'ale drawn and sold over the counter'),
  ox_bunting: e('decor', [3, 1], [235, 255], DRY.concat(['fen', 'ash']), null, 'strung for the fair'),
  ox_stageboards: e('set', [2, 2], [230, 250], DRY.concat(['fen', 'ash']), {use: 'play', n: 3}, 'the players acting on it'),
};
