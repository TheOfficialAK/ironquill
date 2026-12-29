/* The Grey Sound's own pieces (sim/sound.js, sim/soundsigs.js), data only (src/world/more/index.js says what each field
   is); their models are in src/view/more/sound.js. Laid out by src/view/citymap.js (hawserQuay, twoMayors, cockleGreen,
   sandsGate, reedStaithe), src/view/dundress.js and the sights' maps (sim/soundsightmaps.js). */
const Z = ['town'], D = ['dun'], S = ['sight'], W = ['town', 'sight', 'field'];
export const SOUND_MORE = {
  /* the landings and the salt halls: never in a town */
  px_tidepile: {g: 'decor', afloat: true, foot: [1, 1], turns: 0, cm: [110, 280], front: [0, 'free'], zones: D, exempt: 'old piles lashed together, green to the tide mark'},
  px_sunkbarge: {g: 'decor', foot: [4, 2], turns: 4, cm: [90, 190], front: [0, 'wall'], solo: true, zones: D, exempt: 'a barge that went down where she lay'},
  px_creelhoist: {g: 'decor', foot: [2, 1], turns: 4, cm: [190, 295], front: [0, 'wall'], solo: true, zones: D, exempt: 'a landing\'s hoist, its load never swung in'},
  px_saltloaves: {g: 'decor', foot: [1, 1], turns: 4, cm: [80, 165], front: [0, 'wall'], zones: D, exempt: 'loaves of salt as they left their moulds'},
  px_saltpillar: {g: 'nature', foot: [1, 1], turns: 0, cm: [240, 355], front: [0, 'free'], zones: D},
  px_brinevat: {g: 'decor', foot: [2, 2], turns: 0, cm: [80, 130], front: [0, 'wall'], zones: D, exempt: 'a brine vat crusted over its own staves'},
  /* Hawsermouth */
  px_ropelayer: {g: 'set', foot: [4, 1], turns: 0, cm: [80, 130], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 2}, use: ['crank', .45, 'three strands laid into a rope', {by: 'ropemaker', folk: true}]},
  px_harbourcap: {g: 'set', foot: [3, 3], turns: 0, cm: [110, 160], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 8}, use: ['crank', .55, 'the harbour hawser walked in', {by: 'hawserman', folk: true}]},
  px_hawsercoil: {g: 'decor', foot: [2, 2], turns: 0, cm: [55, 100], front: [0, 'free'], zones: Z, exempt: 'a hawser as thick as a leg, coiled and left'},
  px_tideclock: {g: 'street', foot: [2, 2], turns: 0, cm: [420, 600], front: [0, 'free'], solo: true, zones: Z, exempt: 'the tide clock, set by from every boat in the Sound'},
  px_candlesale: {g: 'set', foot: [2, 1], turns: 0, cm: [200, 290], front: [0, 'free'], solo: true, light: {k: 'candle', z: 22}, zones: Z, life: {use: 'trade', n: 2}, use: ['tap', .5, 'a catch sold by the candle', {by: 'auctioneer', folk: true}]},
  px_signalmast: {g: 'street', foot: [2, 2], turns: 0, cm: [540, 740], front: [0, 'free'], solo: true, light: {k: 'lamp', z: 42, sched: 'dusk'}, zones: Z, exempt: 'the pilots\' mast, read from the water'},
  px_lugger: {g: 'set', foot: [6, 3], turns: 0, cm: [420, 560], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 3}, use: ['mend', .4, 'a lugger\'s side scraped and tarred', {by: 'shipwright', folk: true}]},
  px_ropesamples: {g: 'set', foot: [2, 1], turns: 4, cm: [190, 280], front: [0, 'wall'], solo: true, zones: Z, exempt: 'a hand\'s length of every rope the house has laid'},
  px_tidetable: {g: 'set', foot: [2, 1], turns: 4, cm: [205, 295], front: [0, 'wall'], solo: true, zones: Z, exempt: 'the sworn table of the tides, read and argued with'},
  /* Marram Staithe */
  px_lifeboat: {g: 'set', foot: [6, 2], turns: 0, cm: [150, 230], front: [0, 'free'], solo: true, zones: Z, life: {use: 'work', n: 2}, use: ['wipe', .5, 'the lifeboat wiped down, salt or no salt', {by: 'coxswain', folk: true}]},
  px_brinepan: {g: 'set', foot: [4, 3], turns: 0, cm: [80, 155], front: [0, 'free'], light: {k: 'fire', z: 6, dx: 0, dy: 1.2}, solo: true, zones: Z, life: {use: 'work', n: 2}, use: ['stir', .4, 'the new salt raked to the edge', {by: 'salter', folk: true}]},
  px_twomayors: {g: 'street', foot: [3, 1], turns: 0, cm: [120, 200], front: [0, 'centre'], solo: true, zones: Z, exempt: 'the two mayors\' bench, sat on by nobody else'},
  px_dunefence: {g: 'decor', foot: [4, 1], turns: 4, cm: [50, 100], front: [0, 'free'], zones: W, exempt: 'pales wired up to hold the sand'},
  px_savedroll: {g: 'set', foot: [2, 1], turns: 4, cm: [215, 310], front: [0, 'wall'], solo: true, zones: Z, exempt: 'the names of everyone brought in alive'},
  /* Cocklewick */
  px_cocklepot: {g: 'set', foot: [2, 2], turns: 0, cm: [130, 185], front: [0, 'free'], light: {k: 'fire', z: 5, dx: 0, dy: .6}, solo: true, zones: Z, life: {use: 'work', n: 2}, use: ['stir', .5, 'cockles boiled in the copper', {by: 'cockle woman', folk: true}]},
  px_cocklesledge: {g: 'decor', foot: [3, 1], turns: 4, cm: [50, 90], front: [0, 'free'], zones: W, exempt: 'a sledge loaded for the next tide'},
  px_shellbank: {g: 'decor', foot: [4, 2], turns: 0, cm: [50, 110], front: [0, 'free'], solo: true, zones: Z, exempt: 'two hundred years of cockle shells'},
  /* Curlew's End */
  px_sandcart: {g: 'vehicle', foot: [4, 2], turns: 0, cm: [180, 265], front: [0, 'free'], solo: true, zones: W, exempt: 'a sands cart, its wheels as high as a man'},
  px_brob: {g: 'decor', foot: [1, 1], turns: 0, cm: [100, 195], front: [0, 'free'], zones: W, exempt: 'a laurel branch that says the sand will bear'},
  px_guidelamp: {g: 'street', foot: [2, 2], turns: 0, cm: [350, 495], front: [0, 'free'], light: {k: 'fire', z: 55, sched: 'dusk'}, solo: true, zones: Z, exempt: 'the guides\' lamp, lit while anybody is out'},
  px_sandmap: {g: 'set', foot: [2, 1], turns: 4, cm: [205, 295], front: [0, 'wall'], solo: true, zones: Z, exempt: 'the sands as they lie this week'},
  /* Bittern Lode */
  px_reedspire: {g: 'decor', foot: [2, 2], turns: 0, cm: [310, 455], front: [0, 'free'], zones: W, exempt: 'a spire of cut reed, tied and drying'},
  px_reedpunt: {g: 'decor', afloat: true, foot: [4, 1], turns: 4, cm: [75, 130], front: [0, 'free'], zones: Z, exempt: 'a punt laden with reed'},
  px_stiltrail: {g: 'set', foot: [3, 1], turns: 0, cm: [250, 360], front: [0, 'free'], solo: true, zones: Z, exempt: 'every household\'s stilts, each pair in its own place'},
  px_bitterncase: {g: 'set', foot: [2, 1], turns: 4, cm: [195, 270], front: [0, 'wall'], solo: true, zones: Z, exempt: 'the old bittern in its case, greeted on the way in'},
  /* the living shore */
  px_seals: {g: 'decor', foot: [3, 2], turns: 0, cm: [35, 115], front: [0, 'free'], zones: ['sight', 'field'], exempt: 'seals hauled out, left well alone'},
  px_geese: {g: 'decor', foot: [3, 2], turns: 0, cm: [55, 90], front: [0, 'free'], zones: W, exempt: 'grey geese on the turf'},
  px_waders: {g: 'decor', foot: [2, 1], turns: 0, cm: [35, 65], front: [0, 'free'], zones: W, exempt: 'curlews at the water\'s edge'},
  px_shagpiles: {g: 'decor', foot: [2, 1], turns: 0, cm: [180, 320], front: [0, 'free'], zones: W, exempt: 'shags on their piles, one hung out to dry'},
  px_heron: {g: 'decor', foot: [1, 1], turns: 0, cm: [110, 170], front: [0, 'free'], zones: W, exempt: 'a heron, not to be hurried'},
  /* the sights' own (sim/soundsightmaps.js): never in a town nor a dungeon */
  px_drownedbell: {g: 'decor', foot: [3, 3], turns: 0, cm: [210, 315], front: [0, 'free'], solo: true, zones: S, exempt: 'a church\'s bell in what is left of its frame'},
  px_jawarch: {g: 'decor', foot: [4, 1], turns: 0, cm: [340, 470], front: [0, 'free'], solo: true, light: {k: 'lamp', z: 43, sched: 'dusk'}, zones: S, exempt: 'a whale\'s jaw stood over the path'},
  px_stiltchapel: {g: 'decor', foot: [6, 5], turns: 0, cm: [560, 770], front: [0, 'free'], solo: true, light: {k: 'lamp', z: 38, sched: 'dusk', dy: 1}, zones: S, exempt: 'a chapel on legs over the mud, its door for the tide to knock at'},
  px_saltfigure: {g: 'decor', foot: [1, 1], turns: 0, cm: [80, 320], front: [0, 'free'], zones: S, exempt: 'one of a court cut from rock salt'},
  px_figurehead: {g: 'decor', foot: [1, 1], turns: 0, cm: [150, 240], front: [0, 'free'], zones: S, exempt: 'a ship\'s figurehead, all that came ashore of her'},
  px_marketboat: {g: 'decor', afloat: true, foot: [4, 2], turns: 0, cm: [150, 280], front: [0, 'free'], light: {k: 'lamp', z: 30, sched: 'dusk', dx: -1.6}, zones: S, exempt: 'a boat with a trade in it, bought from over the side'},
  px_seabeacon: {g: 'decor', foot: [2, 2], turns: 0, cm: [320, 480], front: [0, 'free'], solo: true, light: {k: 'fire', z: 58}, zones: S, exempt: 'a drum of stones with a fire on it'},
  px_lightship: {g: 'decor', afloat: true, foot: [8, 3], turns: 0, cm: [480, 685], front: [0, 'free'], solo: true, light: {k: 'lamp', z: 68}, zones: S, exempt: 'the light vessel at her chain'},
};
