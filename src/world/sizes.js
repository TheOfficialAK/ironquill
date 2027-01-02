/* ------------------------------------------------------------------ the size of every piece against a hero (iq-m5-403)
   The user, 12 Dec, of the Household Lodge: "the chair is obviously not scaled or the right size for the table". The
   world's scale rules (src/world/rules.js SCALE) were written for a person 30 px tall and kept when heroes were drawn at
   25 px (WORLD_K), so a piece could stand a fifth too tall and pass: the lodge's armchair stood 1.68 m beside a hero of
   1.75 m. This table gives each piece of furniture and each prop people stand by its height as it is in life, in
   centimetres for a hero of HERO_CM (25 px as now drawn), overall: from the floor to the top of whatever stands highest
   on it (a chair's finials, a candle on a table, a spear's head in its rack). The ratio to a hero's height is
   cm/HERO_CM. src/world/rules.js scaleFaults holds a 3D model to it in place of its old SCALE height wherever it has a
   line here, and tools/police/propscale.mjs checks every piece in the hall, the estate, the lodge, the trophy hall, the
   Guild Quarter, towns and dungeons: each has a line (or is named in EXEMPT with why), each stands inside it, and a seat
   placed at a table sits to it (SEAT_TABLE). Data only: nothing imported, so the sim and the view can both read it. */
export const HERO_CM = 175;
/* pieces left to their old SCALE rule: the building's own parts (columns, stairs, lofts, daises, doors, a chandelier
   hung from the roof beams) and a camp's kit, which the camps' redesign sizes (its own table) */
export const EXEMPT = {
  building: ['column', 'hallcolumn', 'chandelier', 'greathearth', 'loftladder', 'innstair', 'loftdeck', 'loftbed', 'deckladder', 'workshelter', 'armsawning', 'minepillar', 'culvert', 'stand', 'grandstand', 'kingstand', 'heraldbox', 'heraldboard',
    'bannerpole', 'weddingarch', 'tollchain', 'tollbooth', 'tollboard', 'pitprop', 'gamepole', 'hitchrail', 'vaultdoor', 'dais3', 'dais4', 'dovecote'],
  camp: ['campdesk', 'spit', 'fieldforge', 'sentrybox', 'gatebrazier', 'spearrack', 'leanto', 'litter', 'bedroll', 'bedcover', 'logseat', 'logseat3', 'logseat4', 'stumpseat']};
const S = {
  // seats: a chair's back at a sitter's shoulder, an armchair's and a wing chair's to the ears, a settle's to the crown;
  // benches at the hip. (A real dining chair 85 to 105 cm, an armchair 100 to 115, a wing chair 110 to 125, a high settle 130 to 150)
  chair: [85, 112], highchair: [90, 115], famchair: [95, 125], armchair: [95, 125], hearthchair: [100, 125], hisettle: [120, 150], sofa: [85, 120], couch: [70, 125],
  masterchair: [110, 150], gloryseat: [200, 310], pew: [85, 125], backbench: [85, 125], firebench: [40, 65], trestlebench: [40, 55], feastbench: [38, 50],
  // tables at the belt (their tops 70 to 78 cm), what stands on them above it
  longtable: [95, 130], trestleboard: [65, 105], famtable: [120, 160], teatable: [55, 90], clothtable: [120, 160], wartable: [100, 125], countingtable: [100, 130], feasttable: [85, 125],
  hightable: [130, 165], herbtable: [110, 140], breadtable: [95, 115], cooltable: [55, 80], armstable: [130, 165], workbench: [80, 100], hallmodel: [150, 190], altar2: [120, 150],
  sarcophagus: [70, 120], bier: [100, 130], coffin: [45, 65], counter: [125, 150], barcounter: [125, 145], shopcounter: [125, 150], countdesk: [125, 150],
  // beds: a mattress at the knee, a headboard to the chest, a four-poster's canopy at 2.2 m
  bed: [120, 155], lairbed: [8, 66], cot: [110, 140], childbed: [90, 115], bunkbed: [195, 230], kingbed: [220, 250],
  // presses, chests and shelves: a wardrobe or a cabinet a head over a man, a chest to the knee
  wardrobe: [180, 215], dresser: [170, 205], locker: [180, 215], gearchest: [70, 100], toychest: [100, 130], trophychest: [110, 140], strongbox: [70, 95], homechest: [55, 125], chestpile: [55, 105],
  reservecoffer: [55, 120], curio_cabinet: [190, 225], coalbin: [100, 130], showcase: [125, 150], trophycase: [160, 190], shardcase: [160, 190], jewelcase: [130, 160],
  bookcase: [190, 230], longshelf: [190, 220], goodsshelf: [190, 225], potionshelf: [180, 210], breadrack: [170, 200], boneshelf: [200, 265], helmshelf: [190, 225],
  toolrack: [190, 235], boltrack: [180, 215], garmentrail: [190, 230], shieldrack: [140, 165], vaultrack: [180, 210], goldrack: [175, 200], lockcage: [190, 215],
  // racks of arms: the frame at a man's chin, swords about 1.2 m, spears and polearms 2.2 to 2.5 m
  weaponrack: [130, 260], polerack: [220, 260], armsrack: [130, 260], swordbarrel: [150, 180],
  // the hoard: heaps and stands, low to a man's height
  treasurestand: [110, 205], vaultarmour: [185, 215], vaultplinth: [125, 150], ingotstack: [20, 95], coinheap: [10, 95], hoardpile: [50, 160], hoardmound: [70, 215], raidspoils: [60, 210],
  // figures and stands: an armour stand or a pell a man's height, its helm at his crown; a dress form at a woman's shoulder
  armourstand: [180, 215], suitstand: [180, 215], dummy: [160, 195], dressform: [150, 175], swordstand: [140, 165], target: [180, 215], ringrope: [115, 170], tiltrail: [110, 130],
  // the trophy hall's stands, plinths and boards
  trophystand: [165, 230], trophyplinth: [150, 230], trophygreat: [230, 310], trophyboard: [100, 155], trophyroundel: [80, 110], trophyplaque: [65, 95], trophyrack: [240, 260],
  plinth: [115, 135], showstand: [165, 185], statueplinth: [240, 265], rockinghorse: [70, 100],
  // work: an anvil's face at the knuckles, a grindstone's axle at the hip, a loom and a spinning wheel's distaff
  anvil: [85, 110], grindstone: [110, 130], quench: [100, 125], cutwheel: [105, 125], loom: [150, 185], spinwheel: [115, 150], candlestand: [170, 220], roomstove: [180, 230], washstand: [95, 110], cookpot: [95, 115], stubcandles: [95, 130],
  oven: [190, 220], smithforge: [290, 330], alembic: [160, 180], greatforge: [330, 360],
  // a dungeon's and a wild place's furniture
  rimeurn: [150, 165], lampniche: [220, 240], hullribs: [210, 230], ropecoil: [35, 50], nest: [40, 55], eyrienest: [100, 115], creelheap: [65, 80], fallen: [65, 80], grave: [55, 130],
  icestall: [240, 260], oarrack: [280, 300], lightstone: [250, 315], rootknot: [300, 315], canopyrail: [195, 210],
  // a garden's and a bathhouse's things; a yard's
  flowerbed: [40, 55], topiary: [170, 230], spapool: [20, 35], hotspring: [45, 60], snugscreen: [165, 185], cellartrap: [50, 120], beehives: [100, 120], coop: [150, 170], kennel: [95, 115],
  // the street's furniture people stand by
  bench: [95, 110], settle: [95, 110], stonebench: [40, 55], crate: [60, 170], barrelstack: [100, 190], sacks: [90, 115], trough: [35, 60], rainbarrel: [70, 125], barrow: [70, 130]};
/* a piece's line: by its own name, or by its family (feasttable5 is a feasttable, armsrack3 an armsrack) */
import { MORE } from './more/index.js';      /* (twice the art, 15 Dec: data only as this is) */
for (const [id, e] of Object.entries(MORE)) if (e.cm) S[id] = e.cm;
export function sizeOf(id){ return S[id] || S[String(id).replace(/\d+$/, '')] || null; }
export const SIZES = S;
export const exempt = id => Object.values(EXEMPT).some(L => L.includes(id));
/* a seat at a table (iq-m5-403): the table's top over the seat by a sitter's thighs and more (14 to 35 cm; in life 25 to
   30), and the seat's back no more than 1.8 of the table's top over the floor (a high-backed piece 2.1): the lodge's
   armchair stood 2.4 times its table. A low table (its top under low cm: a tea table before a sofa) is not sat at, and a
   child's high chair sits high on purpose */
export const SEAT_TABLE = {gap: [14, 35], back: 1.8, highBack: 2.1, high: ['hisettle', 'masterchair', 'gloryseat'], low: 55, child: ['highchair']};
