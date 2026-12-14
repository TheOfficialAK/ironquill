/* Twice the art: the tower zone's new pieces (see ./index.js for an entry's fields). Data only.
   The Unending's twenty bands, three more pieces each (15 Dec), each its band's own; a piece two cells long stands along
   the round hall's wall like the bands' first pieces (view/dundress.js towerPieces, from view/towerdress.js TOWER_BANDS'
   more). Nobody lives in the Unending: the party passes through, so each is looked at in passing (exempt); life says
   what the living world would do with it where anybody could (a throne's steps sat on, a fruit tree picked). */
const EX = 'a piece of the Unending\'s band, looked at in passing on the way through (twice the art)';
const T = (w, cm, life) => Object.assign({g: 'set', foot: [w, 1], turns: 0, cm, front: [0, 'free'], zones: ['tower'], exempt: EX}, life ? {life} : {});
export const TOWER = {
  // the Oathstair (the Spire)
  ux_oathsteps: T(2, [200, 245], {use: 'sit', n: 3}),      // a broken flight of oath stairs, the oaths cut in its risers still glowing, its newel snapped
  ux_oathbanner: T(1, [420, 490]),      // an oath banner on an iron pole, its hem torn ragged, the oath-flame sewn on it
  ux_ashurn: T(1, [175, 205]),      // a cracked basalt urn, its ash spilled out in a ragged heap with embers in it
  // the Belfries
  ux_bellframe: T(2, [370, 430], {use: 'work', n: 2}),      // a carillon: three bells hung in an oak frame, their ropes down to the floor
  ux_bellwheel: T(1, [258, 287]),      // a bell's headstock wheel in its A-frame stand, its rope run off the rim
  ux_clapperrack: T(1, [275, 325]),      // a rack of spare iron clappers on their straps, a coil of bell rope at its foot
  // the Hanging Gardens
  ux_overtrellis: T(2, [345, 405], {use: 'tend', n: 2}),      // a long pergola overgrown with ivy in clumps, tendrils trailing, one slat broken and hanging
  ux_vinecolumn: T(1, [255, 305]),      // a snapped column swallowed by vines in flower, its drum fallen beside it
  ux_mossfount: T(1, [210, 250], {use: 'draw', n: 2}),      // a wall fountain: a mossed stone basin and its spout still running
  // the Glass Cloisters
  ux_arcade: T(2, [335, 390]),      // a cloister arcade of two arches on marble columns, a roundel of blue glass in each spandrel
  ux_reliquary: T(1, [285, 330], {use: 'pray', n: 2}),      // a gilded house-shaped reliquary on a pale stone stand, its front of glass
  ux_prie: T(1, [140, 165], {use: 'pray', n: 1}),      // a prie-dieu: an oak kneeler with its red cushion, a book on its rest, a candle
  // the Stormcrown
  ux_struckrod: T(2, [115, 145]),      // a storm-struck lightning rod fallen from its broken base, its mast split and blackened, the floor scorched
  ux_jarbank: T(2, [190, 225], {use: 'work', n: 1}),      // a bank of six storm jars on an oak rack, brass rods wired together, a coil at its end
  ux_stormvane: T(1, [360, 420]),      // a twisted weathervane on a cracked plinth, its arms and arrow askew
  // the Frozen Heights
  ux_icedrift: T(2, [75, 105]),      // a long ragged snow drift with ice blocks tipped in it and ice spikes
  ux_rimebanner: T(1, [425, 495]),      // a banner frozen stiff on its pole, icicles hung from its hem, snow on its bar
  ux_icecairn: T(1, [235, 275]),      // a cairn of ice blocks stacked askew on drifted snow, a frozen spike on top
  // the Orrery
  ux_fallenring: T(2, [150, 166]),      // a great brass ring fallen from the orrery and broken, its spindle snapped, two planets rolled away
  ux_planetglobe: T(1, [285, 335], {use: 'read', n: 1}),      // a planet globe in its brass cradle and meridian on a tripod
  ux_gearstack: T(1, [115, 135]),      // a stack of loose gears on an iron spindle with its crank
  // the Shattered Sky
  ux_floatstones: T(2, [250, 295]),      // stones broken loose floating over the floor, torn ragged underneath, grass on top, a snapped chain
  ux_brokenpillar: T(1, [210, 260]),      // a fluted pillar snapped ragged, its drum fallen and chipped beside it
  ux_driftrock: T(1, [275, 320]),      // a single rock drifting above the floor, a dead tree on it, its roots hanging
  // the Sunward Court
  ux_sunmirror: T(2, [275, 306]),      // a great sun mirror in a rayed gold frame on its yoke between two posts
  ux_sundial: T(1, [165, 195], {use: 'read', n: 1}),      // a marble sundial, its gold gnomon and hour marks
  ux_sunbrazier: T(1, [275, 325], {use: 'warm', n: 3}),      // a tall gilded fire bowl on a tripod, its rim rayed like the sun
  // the Crown
  ux_thronesteps: T(2, [120, 140], {use: 'sit', n: 4}),      // the throne's dais, the throne gone: three marble steps edged in gold, a purple runner, gold posts
  ux_crowncase: T(1, [307, 341]),      // the regalia in a glass case on a marble pedestal: a crown on a crimson cushion, an orb
  ux_crownbanner: T(1, [460, 535]),      // the royal banner, purple with a gold crown, on a gold pole crowned
  // the Under-Ash (the Roots)
  ux_burntbeams: T(2, [95, 115]),      // roof beams fallen and burnt, crossed on a ragged ash heap, their ends still glowing
  ux_ashdrift: T(1, [98, 109]),      // a drift of ash with a blackened shield and a sword's hilt half buried in it
  ux_toolrack: T(1, [240, 280], {use: 'work', n: 1}),      // a blackened rack of forge tools: tongs and hammers hung, a poker fallen
  // the Root Halls
  ux_rootsnarl: T(2, [110, 123]),      // a great snarl of roots arching in and out of the floor, knotted where they cross
  ux_rootcage: T(1, [290, 340]),      // a cracked standing stone gripped and climbed by roots
  ux_cocoon: T(1, [305, 360]),      // a webbed cocoon hung from a root that bends over, strands to the floor
  // the Drowned Undercroft
  ux_vaultstub: T(2, [245, 272]),      // two vaulting piers with their ribs snapped off, one rib lying in the water between
  ux_ribpier: T(1, [271, 301]),      // a mossed pier, its four vault ribs broken off ragged
  ux_reedpool: T(1, [125, 170]),      // a reedy pool in a ragged ring of stones, a rotten mooring stake
  // the Bone Orchards
  ux_tubtrees: T(2, [340, 415], {use: 'gather', n: 2}),      // two pale-barked fruit trees in a long iron-banded tub, fruit fallen at its foot
  ux_tubtree: T(1, [295, 360], {use: 'gather', n: 1}),      // a pale fruit tree in a round tub
  ux_ladderpick: T(1, [250, 295], {use: 'gather', n: 1}),      // a three-legged picking ladder and a basket of fruit
  // the Lightless Deep
  ux_blackglass: T(2, [230, 265]),      // an outcrop of black glass shards on broken rock, a violet glint along their faces
  ux_shardpile: T(1, [110, 123]),      // a heap of black glass shards and a broken pick
  ux_derailcart: T(2, [80, 100]),      // an ore cart on its side off its rails, a rail torn up and bent, its ore spilled
  // the Lungs
  ux_bellows: T(2, [245, 285]),      // a great breathing bellows: pleats of skin and hide between oak boards, its lever on a post
  ux_windpipe: T(1, [320, 370]),      // a ribbed windpipe rising from the floor and bending back into the wall
  ux_alveoli: T(1, [140, 195]),      // a cluster of air sacs on their stalks, wet and glistening
  // the Furnace Veins
  ux_orevein: T(2, [145, 205]),      // a ragged rock outcrop shot with glowing ore veins
  ux_slagpour: T(1, [160, 190]),      // a crucible tipped in its iron stand, slag poured out glowing
  ux_ingotstack: T(1, [90, 110]),      // ingots of iron, bronze and gold stacked crosswise on a pallet
  // the Mirror Dark
  ux_mirrorframes: T(2, [395, 460]),      // two tall black mirror frames, one cracked across, one empty with its glass in shards at its foot
  ux_fallenframe: T(1, [200, 235]),      // an ornate frame fallen from its broken stand, shards about it
  ux_mirrorpool: T(1, [75, 90]),      // a pool of black glass level with the floor in a ragged ring of stones
  // the Moon Cistern
  ux_cisternsteps: T(2, [120, 145], {use: 'sit', n: 3}),      // steps down into the cistern's water, mossed at the waterlines, a balustrade with its far rail fallen
  ux_pipes: T(2, [175, 205], {use: 'work', n: 1}),      // a run of old copper pipes on stone saddles, a valve wheel, a dripping joint
  ux_waterjar: T(1, [215, 255], {use: 'draw', n: 1}),      // a great water jar on a ring of stone, the moon on its front, a ladle
  // the Heart of the Hollow
  ux_vessels: T(2, [305, 355]),      // great vessels rising from the floor and arching, swollen where the beat pushes, veins of light
  ux_pulsestone: T(1, [285, 330]),      // a standing stone with a pulse in it: nodes of red and veins of light
  ux_clot: T(1, [90, 125]),      // a dark clot, ragged, its vessels running into the floor
};
