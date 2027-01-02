/* Furniture people use (iq-m5-155, the user, 7 Nov: "every furniture should be designed to be interacted with and have
   drawn with people using it"). One registry beside the seats' (src/world/seats.js), read by every view that walks
   people (the towns, view/perform.js and view/citymap.js; the Guild Quarter, view/hallmap.js; the forward camp,
   view/campmap.js) and by the policing (tools/police/furn155.mjs): for each piece of furniture and each worked thing in
   the World Builder's catalogue, how a person uses it (the rig's pose), from which side, where their hands meet it (in
   people, src/world/rules.js BODY), and who does (the townsfolk's trades by their role, the Guild Quarter's staff and
   household by their work, anyone on an errand, the heroes, sleepers, the party searching a dungeon). What only stands
   to be looked at is in EXEMPT with the reason.

   A user stands on a free cell beside the piece on its working side, turned to it, and leans in (USE_TUNE.lean: drawn a
   little towards it, view/world.js, so the hands meet it); a seat's sitter is the seats' (SEATS); a bed's sleeper lies in
   it (view/world.js sleeper). Nothing here is random and nothing reaches the sim. No DOM. */
import { CATALOGUE, footOf, frontOf, DIRS } from './catalogue.js';
import { SEATS } from './seats.js';
import { LONG_IDS } from '../view/longprops.js';
import { MORE } from './more/index.js';      /* (twice the art, 15 Dec) */      /* (furniture that spans cells, U9 in R1) */

/* how far a user is drawn towards the piece once at it (tiles): their hands on it, their feet still on their own cell */
export const USE_TUNE = {lean: .3, reach: 1.6, folkR: 14, folk: .16, hallUse: .45, rot: [10, 22]};

/* the poses' reach: where the hands are, in people (a 25 px person: knee .12, seat .24, waist .36, chest .48, shoulder .6,
   eye .8), so a pose is only used at a piece whose working height it meets */
export const REACH = {pry: [.2, .55], stir: [.05, .5], wipe: [.25, .5], wash: [.05, .45], tap: [.15, .55], grind: [.25, .55], crank: [.2, .6], pump: [.2, .55], chop: [0, .4],
  scatter: [0, .3], rummage: [0, .4], read: [.3, .7], browse: [.25, .65], point: [.25, .7], hold: [.25, .75], mend: [.3, .7], leanon: [.3, .55], sort: [.35, .95], hang: [.4, 1],
  lift: [.3, 1], pray: [.2, .55], bow: [0, .4], brush: [.3, .7], warm: [.05, .6], weavesit: [.25, .5], spinsit: [.15, .5], strike: [.3, .8], shoot: [.2, 1], look: [0, 1.2], kneel: [0, .3]};

/* a use: pose, side ('front': its working face, else any free side the eye can see first; 'any'), h where the hands meet
   it (people), by: the townsfolk's roles who use it at their work (a pattern), folk: anyone on an errand out of doors,
   hall: the Guild Quarter's people who use it (staff and household by their work, 'hero' the heroes at home), camp: the
   forward camp's, watch: the town watch at drill on its rounds (view/perform.js drillGoal, iq-m5-161), what: in words (the
   audit and the policing) */
const U = (pose, h, what, o) => Object.assign({pose, side: 'any', h, what}, o || {});
const SMITH = 'smith|armourer|fitter|farrier|forgemaster|founder|striker', SHOP = 'trader|stallholder|seller|merchant|tinker|factor|jeweller|gem|apothecary|herb|tailor|seamstress|baker|moneychanger|clerk|chandler';
export const USES = {
  // the smith's
  ianvil: U('pry', .4, 'hammered on by the smith, a blade held on it', {by: SMITH, hall: ['smith', 'apprentice', 'heroSmith']}), anvil: U('pry', .4, 'hammered on by the smith', {by: SMITH, hall: ['smith', 'apprentice'], camp: ['smith']}),
  iforge: U('pump', .4, 'its bellows worked, its coals stoked', {by: 'bellows|striker|apprentice|smith|forgemaster', hall: ['smith', 'apprentice']}),
  quench: U('stir', .35, 'hot iron plunged in it with the tongs', {by: SMITH + '|apprentice', hall: ['smith', 'apprentice']}), f_quench: U('stir', .35, 'hot iron plunged in it with the tongs', {by: SMITH + '|apprentice', hall: ['smith', 'apprentice']}),
  grindstone: U('grind', .45, 'a blade held to the wheel, the treadle worked', {by: SMITH + '|apprentice|cutler|soldier|watch', hall: ['smith', 'apprentice', 'hero'], camp: ['smith'], folk: true}),
  f_rack: U('sort', .55, 'tools hung up and taken down', {by: SMITH + '|apprentice|ostler|groom|shipwright|trader|factor', hall: ['smith', 'apprentice', 'groom']}),
  f_orepile: U('rummage', .2, 'ore shovelled', {search: true}), f_beam: U('pry', .4, 'a beam dressed with the adze', {by: 'shipwright|trader|carpenter'}),
  // food and drink
  f_hearth: U('stir', .3, 'the fire made up, a pot stirred', {side: 'front', by: 'cook|pot-boy|innkeeper|chambermaid|widow|noble|steward|footman|watch', hall: ['cook', 'novice', 'hero']}),
  f_stove: U('stir', .4, 'its fire fed, its stones watered', {side: 'front', by: 'bath|masseu|spa|cook', hall: ['spa', 'cook']}),
  oven: U('stir', .35, 'loaves slid in and out on the peel', {side: 'front', by: 'baker|trader'}),
  cookpot: U('stir', .3, 'stirred, tasted', {by: 'cook|pot-boy|innkeeper|chambermaid|keeper', hall: ['cook'], camp: ['keeper', 'cook']}),
  f_cookfire: U('stir', .2, 'the pot over it stirred', {by: 'cook|soldier|sailor|carter', camp: ['keeper', 'cook'], folk: true}), campfire: U('warm', .2, 'hands warmed, the fire fed', {camp: ['keeper', 'smith', 'hero'], folk: true}),
  firepit: U('warm', .2, 'hands warmed at it, a log put on', {by: 'cook|steward|trader|innkeeper', folk: true}),
  brazier: U('warm', .45, 'hands warmed at it, coals stirred', {by: SMITH + '|watch|guard|apprentice', hall: ['smith', 'gate', 'hero'], folk: true}), f_brazier_stone: U('warm', .45, 'hands warmed at it', {by: 'watch|guard', hall: ['gate', 'hero']}),
  f_kegs: U('tap', .35, 'a tankard filled at the tap', {by: 'barkeep|cellar|innkeeper|serving|trader|pot-boy|factor', hall: ['cook', 'porter']}),
  f_barrels: U('rummage', .35, 'a lid lifted and a measure drawn', {by: 'barkeep|cellar|innkeeper|baker|trader|factor|smith|apprentice|cooper', hall: ['cook', 'porter'], folk: true}),
  barrelstack: U('lift', .5, 'casks taken down and stacked', {by: 'cellar|cooper|docker|porter|trader|factor|baker|chandler|smith|apprentice', hall: ['porter', 'cook'], folk: true}),
  counter: U('wipe', .38, 'wiped down, goods and coin laid on it', {side: 'front', by: 'barkeep|innkeeper|serving|cellar|' + SHOP, hall: ['cook'], folk: true}),
  f_table: U('wipe', .38, 'wiped and laid, cleared after the meal', {by: 'serving|pot-boy|chambermaid|innkeeper|barkeep|cook|footman|guild|clerk|quartermaster|noble|watch', hall: ['cook', 'novice', 'clerk']}),
  longtable: U('wipe', .38, 'laid for the meal and cleared', {by: 'farmer|priest|serving|steward', hall: ['cook', 'novice']}),
  trestleboard: U('wipe', .38, 'laid for the household\'s meal and wiped down after it (iq-m5-336a)', {hall: ['cook', 'novice', 'porter']}),
  /* the feast's long tables and the high table (iq-m5-320): laid down their length and cleared, by whoever serves in the room */
  ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8].flatMap(n => [['feasttable' + n, U('wipe', .38, 'laid down its length for the meal and cleared', {by: 'serving|pot-boy|chambermaid|innkeeper|barkeep|cook|footman|steward', hall: ['cook', 'novice']})]].concat(n >= 2 ? [['hightable' + n, U('wipe', .4, 'its linen laid and its silver set out', {side: 'front', by: 'serving|footman|steward|chambermaid', hall: ['cook', 'novice', 'clerk']})]] : []))),
  itable0: U('rummage', .38, 'searched in a dungeon', {search: true}), itable1: U('rummage', .38, 'searched in a dungeon', {search: true}),
  dresser: U('sort', .7, 'plates and jugs taken down and put back', {side: 'front', by: 'innkeeper|chambermaid|serving|cook|pot-boy', hall: ['cook', 'novice']}),
  breadrack: U('sort', .55, 'loaves set out and handed over', {by: 'baker|trader'}), f_sacks: U('rummage', .3, 'flour or grain scooped out', {by: 'baker|miller|ostler|groom|trader|factor|farmer|porter', hall: ['porter', 'cook', 'groom'], folk: true}),
  sacks: U('rummage', .3, 'grain scooped, a sack tied off', {by: 'trader|stallholder|seller|miller|porter|factor', hall: ['porter'], folk: true}),
  fishslab: U('wipe', .38, 'fish gutted and laid out on it', {by: 'fish|trader|seller|stallholder', folk: true}),
  // shops, stalls and goods
  stall: U('browse', .4, 'its goods set out by the stallholder', {side: 'front', by: SHOP + '|fruit|cloth', folk: true}), booth: U('browse', .4, 'its goods set out', {side: 'front', by: SHOP + '|fruit|cloth|fish', folk: true}),
  trestle: U('browse', .4, 'its goods set out on the boards', {side: 'front', by: SHOP + '|fruit|cloth|fish', folk: true}), tradebooth: U('browse', .4, 'its goods set out under the shutter', {side: 'front', by: SHOP + '|fruit|cloth|fish', folk: true}),      /* (a place's own stalls, iq-m5-269) */
  marketcart: U('browse', .4, 'its goods set out on the tailboard', {by: SHOP + '|fruit|carter', folk: true}),
  f_stall_r: U('browse', .4, 'its goods set out', {by: SHOP + '|fish|sailor', folk: true}), f_stall_g: U('browse', .4, 'its goods set out', {by: SHOP + '|fish', folk: true}), f_stall_b: U('browse', .4, 'its goods set out', {by: SHOP + '|fish|sailor', folk: true}), f_stall_y: U('browse', .4, 'its goods set out', {by: SHOP + '|fish', folk: true}),
  baskets: U('rummage', .25, 'picked through', {by: SHOP + '|fruit|stallholder', folk: true}),
  // the trades' goods on show (iq-m5-273, view/citymap.js DISPLAY): taken down, shown and set back by the trade through its hours
  suitstand: U('sort', .65, 'its harness buckled straight and a strap tightened', {by: 'armourer|fitter|journeyman'}), armstable: U('sort', .42, 'a helm turned to the light, the breastplate set straight', {by: 'armourer|fitter|journeyman'}),
  helmshelf: U('sort', .6, 'a helm taken down and set back', {by: 'armourer|fitter|journeyman'}), polerack: U('sort', .55, 'a halberd lifted out and stood back', {by: 'armourer|fitter|journeyman|' + SMITH}),
  swordbarrel: U('sort', .45, 'a sword drawn out and dropped back', {by: 'armourer|fitter|journeyman|' + SMITH}), toolrack: U('sort', .6, 'a new tool hung up for sale', {by: SMITH + '|apprentice'}),
  cooltable: U('sort', .38, 'the new work laid out to cool', {by: SMITH + '|apprentice'}), potionshelf: U('sort', .6, 'a bottle taken down and shown', {by: 'apothecary|herb'}),
  alembic: U('stir', .42, 'the coal fed and the still watched', {by: 'apothecary|herb'}), herbtable: U('grind', .42, 'herbs ground in the mortar and weighed', {by: 'apothecary|herb'}),
  jewelcase: U('sort', .52, 'a ring lifted from the velvet and shown', {side: 'front', by: 'jeweller|gem'}), boltrack: U('sort', .6, 'a bolt pulled out and unrolled', {by: 'tailor|seamstress|cloth'}),
  garmentrail: U('sort', .65, 'a cloak taken down and held up', {by: 'tailor|seamstress|cloth'}), breadtable: U('sort', .42, 'loaves set out and handed over', {by: 'baker'}),
  goodsshelf: U('sort', .6, 'goods taken down and set back', {by: SHOP}),
  showstand: U('sort', .5, 'the piece on show set straight', {by: SHOP + '|' + SMITH}), plinth: U('sort', .55, 'the piece on show dusted', {by: SHOP + '|' + SMITH}), showcase: U('sort', .5, 'opened to show a piece', {side: 'front', by: SHOP + '|' + SMITH}),
  istand: U('browse', .45, 'goods taken off it and shown', {by: SHOP, hall: ['porter', 'clerk']}),
  icrate: U('rummage', .35, 'opened and unpacked', {by: SHOP + '|porter|docker|factor|smith', hall: ['porter'], folk: true}), crate: U('rummage', .35, 'opened and unpacked', {by: SHOP + '|porter|docker|factor|smith|apprentice', hall: ['porter', 'smith'], folk: true}),
  cratestack: U('lift', .55, 'crates taken down and stacked', {by: SHOP + '|porter|docker|factor|smith|apprentice', folk: true}), cargo: U('lift', .5, 'loaded and unloaded', {by: 'docker|sailor|porter|customs|harbourmaster|carter|trader', folk: true}),
  shipgoods: U('rummage', .35, 'ropes and stores sorted under the awning', {by: 'chandler|sailor|trader|docker', folk: true}),
  ichest: U('rummage', .3, 'opened and gone through', {by: SHOP + '|guild|quartermaster|priest|acolyte|armourer|arms|noble|steward', hall: ['qm', 'clerk', 'porter']}),
  gearchest: U('rummage', .3, 'opened, kit put in and taken out', {hall: ['qm', 'porter', 'hero', 'healer', 'nurse', 'smith']}),
  locker: U('hang', .55, 'opened, a soldier\'s kit hung up and taken down (iq-m5-334g)', {hall: ['hero']}),
  strongbox: U('rummage', .3, 'unlocked and counted into', {by: 'moneychanger|counting|clerk|guild|quartermaster|baker|apothecary|trader|tailor|librarian|scholar', hall: ['qm', 'clerk']}),
  f_gold: U('rummage', .25, 'coin counted out', {by: 'moneychanger|jeweller|gem|factor|counting', hall: ['qm'], search: true}),
  // learning and business
  f_desk: U('read', .4, 'written at, ledgers kept', {by: 'clerk|guild|quartermaster|librarian|scholar|copyist|moneychanger|counting|factor|apothecary|jeweller|gem|tailor|armourer', hall: ['scribe', 'clerk', 'qm', 'healer', 'maps', 'hero'], search: true}),
  f_lectern: U('read', .55, 'the book on it read aloud', {by: 'priest|librarian|scholar|guildmaster|herald|copyist', hall: ['priest', 'scribe', 'hero'], search: true}),
  f_bookcase_l: U('sort', .7, 'books taken down and put back', {by: 'librarian|scholar|copyist|clerk|guild|quartermaster|noble|steward|banker|moneychanger', hall: ['scribe', 'clerk', 'hero'], search: true}),
  f_bookcase_r: U('sort', .7, 'books taken down and put back', {by: 'librarian|scholar|copyist|clerk|guild|quartermaster|trader|apothecary|jeweller|baker|moneychanger', hall: ['scribe', 'clerk', 'hero'], search: true}),
  f_maptable: U('browse', .45, 'maps spread out and pored over', {by: 'guild|quartermaster|clerk', hall: ['maps', 'scout', 'hero']}), tallyboard: U('sort', .45, 'the day\'s coin counted and set down in the ledger', {by: 'guild', hall: ['clerk', 'qm', 'hero']}), weighbeam: U('lift', .5, 'a sack weighed on the great beam for the ledger', {by: 'guild', hall: ['qm', 'clerk', 'hero']}), tradescales: U('lift', .5, 'goods weighed on the beam for the ledger', {by: 'guild', hall: ['qm', 'clerk', 'hero']}), countingtable: U('sort', .45, 'the day\'s coin counted and set down in the ledger', {by: 'guild', hall: ['clerk', 'qm', 'hero']}), bankerstone: U('tap', .55, 'a capital cut a little further with mallet and chisel', {by: 'guild', hall: ['hero']}), hallmodel: U('point', .45, 'the next tower pointed out on the model', {by: 'guild', hall: ['maps', 'hero']}), wartable: U('point', .42, 'a pin moved on the model of a rival\'s hall, the road traced with a finger', {by: 'guild', hall: ['maps', 'scout', 'hero']}),      /* (the War Room, iq-m5-276) */ f_globe: U('point', .5, 'turned, a road traced with a finger', {by: 'guild|scholar|factor|castellan|noble|innkeeper|clerk', hall: ['scribe', 'maps', 'hero']}),
  curio_cabinet: U('sort', .6, 'a curio taken out and turned in the light', {side: 'front', hall: ['scribe', 'hero']}),
  noticeboard: U('read', .55, 'its notices read and pinned', {side: 'front', by: 'crier', folk: true}), heraldboard: U('look', .55, 'the champions\' names read at the crowning of the Lists', {hero: true, watch: true}),
  // faith
  f_altar: U('pray', .4, 'knelt at in prayer', {side: 'front', by: 'priest|acolyte|sister|almoner|verger|hermit', hall: ['priest', 'hero'], search: true}),
  stubcandles: U('hold', .35, 'lit with a taper', {by: 'priest|acolyte|verger|sexton|sister|almoner|chambermaid', hall: ['priest', 'novice']}), f_candles: U('hold', .35, 'lit with a taper', {by: 'priest|acolyte|verger|sexton|sister|almoner|chambermaid', hall: ['priest', 'novice']}), candles: U('hold', .3, 'lit with a taper', {hall: ['priest', 'novice']}),
  f_candelabra: U('hold', .65, 'its candles lit and trimmed', {by: 'priest|acolyte|verger|innkeeper|chambermaid|pot-boy|librarian|clerk|footman|apprentice|baker|apothecary|guild', hall: ['novice', 'priest', 'scribe']}),
  f_spa_candles: U('kneel', .2, 'lit and set by the bath', {by: 'bath|masseu|spa', hall: ['spa']}),
  shrine: U('pray', .4, 'knelt at, a candle left', {side: 'front', folk: true}), grave: U('bow', .2, 'stood at with head bowed, tended', {by: 'gravedigger|sexton|verger|widow', folk: true}),
  // care
  washstand: U('wash', .38, 'face and hands washed at its basin', {by: 'chambermaid|innkeeper|widow', hall: ['hero', 'nurse', 'healer', 'novice', 'aide']}),
  f_basin: U('wash', .35, 'cloths wrung out in it', {hall: ['nurse', 'healer', 'aide']}), f_bandages: U('sort', .45, 'bandages rolled and taken', {hall: ['nurse', 'healer', 'aide']}),
  f_apothecary: U('sort', .65, 'jars taken down, a draught mixed', {side: 'front', by: 'apothecary|herb', hall: ['healer', 'nurse', 'aide']}),
  f_towels: U('sort', .45, 'warm towels folded and handed out', {by: 'bath|masseu|spa', hall: ['spa']}), f_tub: U('wash', .3, 'hot water poured in, the bather scrubbed', {by: 'bath|masseu|spa', hall: ['spa']}),
  f_spa_bucket: U('wash', .2, 'water ladled out over the stones', {by: 'bath|masseu|spa', hall: ['spa']}), spapool: U('wash', .2, 'the water tried and stirred', {by: 'bath|masseu|spa'}),
  f_bucket: U('wash', .2, 'filled, carried, a floor scrubbed', {by: 'ostler|groom|farrier|almoner|sister|smith|apprentice|chambermaid|washer', hall: ['novice', 'groom', 'aide'], folk: true}),
  rainbarrel: U('wash', .4, 'a bucket dipped in it', {folk: true}), trough: U('wash', .3, 'filled for the horses, hands rinsed', {by: 'ostler|groom|farrier|carter', hall: ['groom', 'gardener'], folk: true}),
  hotspring: U('wash', .15, 'hands and feet bathed in it', {folk: true}), fountain: U('wash', .35, 'a jug filled at its basin', {folk: true}), fountain_grand: U('wash', .35, 'a jug filled at its basin', {folk: true}),
  f_fountain: U('wash', .35, 'a jug filled at its basin', {folk: true, hall: ['novice', 'gardener']}),
  // water, wood and the yard
  well: U('crank', .4, 'water wound up in its bucket', {folk: true, hall: ['novice', 'cook', 'gardener', 'groom']}), townwell: U('crank', .4, 'water wound up in its bucket', {folk: true}), f_well: U('crank', .4, 'water wound up in its bucket', {folk: true, hall: ['novice', 'cook', 'gardener', 'groom']}),
  pump: U('pump', .4, 'its handle worked for a bucket of water', {folk: true}),
  campdesk: U('sort', .5, 'the camp\'s ledger kept, the day\'s stores and messages set down', {by: 'keeper|clerk|quartermaster', camp: ['keeper', 'quarter']}), spit: U('crank', .55, 'the spit turned over the fire, the joint basted', {by: 'cook|keeper', camp: ['keeper', 'hero']}), gatebrazier: U('warm', .5, 'hands warmed at it on a cold watch', {by: 'guard|watch|soldier', camp: ['guard']}), spearrack: U('lift', .6, 'a spear taken down, looked over and set back', {by: 'guard|watch|soldier', camp: ['guard']}), fieldforge: U('pump', .45, 'the bellows worked, the coals raked and a blade heated', {by: 'smith|apprentice', camp: ['smith']}),      /* (the forward camp, iq-m5-323) */
  woodstack: U('chop', .2, 'logs split on the block and stacked', {by: 'woodcutter|farmer|smith|apprentice|bellows|charcoal|cook|shipwright|pot-boy', hall: ['apprentice', 'porter', 'smith'], folk: true}),
  firewood: U('chop', .2, 'kindling split, an armful taken in', {by: 'woodcutter|farmer|cook|pot-boy|widow', hall: ['novice', 'porter'], folk: true}),
  f_woodpile: U('chop', .2, 'an armful taken for the fire', {by: 'woodcutter|farmer|cook|pot-boy|smith|apprentice|bellows|ostler|baker|widow', hall: ['novice', 'porter', 'apprentice'], folk: true}),
  f_washline: U('hang', .7, 'washing hung out and taken in', {by: 'washer', folk: true}), washline: U('hang', .7, 'washing hung out and taken in', {by: 'washer', folk: true}),
  haystack: U('lift', .5, 'hay forked down', {by: 'farmer|groom|ostler|shepherd|carter', hall: ['groom'], folk: true}), f_hay: U('lift', .45, 'hay forked into the rack', {by: 'groom|ostler|farrier|farmer', hall: ['groom']}),
  hitchrail: U('leanon', .4, 'a horse tied, someone leaning on it', {by: 'ostler|groom|carter|farrier', hall: ['groom', 'courier', 'gate'], camp: ['messenger', 'groom'], folk: true}),
  coop: U('scatter', .1, 'the hens fed, eggs taken', {by: 'farmer|widow|child|urchin|cook', folk: true}), kennel: U('scatter', .1, 'the dog fed and its straw changed', {folk: true}),
  dovecote: U('scatter', .1, 'grain scattered for the doves', {folk: true}), beehives: U('browse', .4, 'smoked and the honey taken', {by: 'beekeeper|farmer', hall: ['gardener'], folk: true}),
  planter: U('rummage', .25, 'watered and weeded', {by: 'gardener|groundskeeper|widow|footman', hall: ['gardener', 'novice'], folk: true}), f_planter: U('rummage', .25, 'watered and weeded', {by: 'gardener|groundskeeper|acolyte|footman|bath|spa', hall: ['gardener', 'novice'], folk: true}),
  pot: U('rummage', .25, 'watered, a dead leaf picked off', {by: 'footman|acolyte|guild|clerk|gardener|steward', hall: ['gardener', 'novice']}),
  flowerbed: U('kneel', .1, 'weeded on hands and knees', {by: 'gardener|groundskeeper|widow', hall: ['gardener'], folk: true}), topiary: U('browse', .55, 'clipped into shape', {by: 'gardener|groundskeeper', folk: true}),
  handcart: U('rummage', .4, 'loaded and unloaded', {by: 'porter|carter|ostler|trader|farmer|docker|baker', camp: ['keeper'], folk: true}), barrow: U('rummage', .3, 'loaded, its handles taken up', {by: 'farmer|woodcutter|gravedigger|sexton|porter|gardener', folk: true}),
  f_cart: U('rummage', .4, 'loaded at its tail', {folk: true}), haywain: U('lift', .55, 'hay forked up onto it', {by: 'farmer|carter|groom', folk: true}), wagon: U('lift', .45, 'loaded at its tail', {by: 'carter|porter|trader', camp: ['keeper'], folk: true}), f_wagon: U('lift', .45, 'loaded at its tail', {camp: ['keeper'], folk: true}),
  orecart: U('rummage', .4, 'ore shovelled in', {by: 'miner|smelter|carter|assayer', folk: true}), f_orecart: U('rummage', .4, 'ore shovelled in', {by: 'miner|smelter|carter|assayer', folk: true}),
  chainwinch: U('crank', .4, 'wound to bring the cage up', {by: 'miner|mine captain|smelter|assayer', folk: true}), crane: U('crank', .4, 'wound to swing a load ashore', {by: 'docker|sailor|harbourmaster|customs', folk: true}),
  bollard: U('leanon', .35, 'a mooring rope made fast', {by: 'docker|sailor|fisher|harbourmaster', folk: true}), f_bollard: U('leanon', .35, 'a mooring rope made fast', {by: 'docker|sailor|fisher|harbourmaster', folk: true}), mooring: U('leanon', .35, 'a mooring rope made fast', {by: 'docker|sailor|fisher|boatman|harbourmaster', folk: true}),
  netrack: U('mend', .5, 'nets mended on it', {by: 'net-mender|fisher|fishwife|sailor', folk: true}), creels: U('rummage', .3, 'the catch sorted into them', {by: 'fisher|fishwife|net-mender', folk: true}),
  eeltrap: U('rummage', .25, 'emptied and set again', {by: 'fisher|net-mender', folk: true}),
  // the district yards and trades (iq-m5-049b)
  hiderack: U('hang', .7, 'hides hung to dry and turned', {by: 'tanner', folk: true}), tanvat: U('stir', .35, 'hides stirred in the liquor', {by: 'tanner', folk: true}),
  castpit: U('stir', .2, 'the mould watched as the bronze runs in', {by: 'founder|smelter|bellfounder'}), ropebay: U('mend', .5, 'yarn twisted into rope', {by: 'rope-maker', folk: true}),
  // training
  dummy: U('strike', .55, 'struck at in drill (the heroes, the arms masters, the watch)', {by: 'arms master|sergeant|fencing|pit fighter', hall: ['hero'], hero: true, watch: true}), f_dummy: U('strike', .55, 'struck at in drill', {by: 'arms master|sergeant|fencing|pit fighter', hall: ['hero'], watch: true}),
  target: U('shoot', .55, 'shot at from the line (the heroes)', {hall: ['hero'], hero: true}), f_butt: U('shoot', .55, 'shot at from the line (the heroes)', {hall: ['hero'], hero: true}),
  /* furniture that spans cells (U9 in R1, view/longprops.js): used as the one-cell piece it stands for, a working spot at
     every cell down its working side (useSpots), so two or three work along one bar at once */
  ...Object.fromEntries(LONG_IDS.filter(id => !/^(backbench|pew|logseat)/.test(id)).map(id => [id, {
    barcounter: U('wipe', .38, 'wiped down, ale drawn and set on it', {side: 'front', by: 'barkeep|innkeeper|serving|cellar', hall: ['cook'], folk: true}),
    shopcounter: U('wipe', .38, 'goods and coin laid on it, the day book kept', {side: 'front', by: SHOP, folk: true}),
    countdesk: U('read', .4, 'the ledgers kept and the coin counted', {by: 'clerk|guild|quartermaster|moneychanger|counting|factor|banker|trader', hall: ['scribe', 'clerk', 'qm'], search: true}),
    bookcase: U('sort', .7, 'books taken down and put back', {side: 'front', by: 'librarian|scholar|copyist|clerk|guild|quartermaster|noble|steward|banker|moneychanger', hall: ['scribe', 'clerk', 'hero'], search: true}),
    longshelf: U('sort', .6, 'goods taken down and set back', {side: 'front', by: SHOP}),
    armsrack: U('sort', .55, 'a blade taken down and put back', {side: 'front', by: 'arms master|sergeant|fencing|armourer|fitter|smith|watch|guard|knight|pit fighter', hall: ['hero', 'smith', 'qm']}),
    workbench: U('mend', .4, 'sawn, planed and fitted at', {by: 'joiner|carpenter|wright|cooper|apprentice|' + SMITH, hall: ['smith'], search: true})}[id.replace(/\d+$/, '')]])),
  weaponrack: U('sort', .55, 'a blade taken down and put back', {by: 'arms master|sergeant|fencing|armourer|fitter|smith|watch|guard|knight|pit fighter', hall: ['hero', 'smith', 'qm']}),
  armourstand: U('sort', .65, 'its harness buckled on and off', {by: 'armourer|fitter|journeyman|knight|footman|watch|castellan', hall: ['hero', 'smith', 'qm']}),
  shieldrack: U('sort', .5, 'a shield taken down and hung back', {hall: ['hero', 'qm']}), tiltrail: U('strike', .5, 'fought along in the Lists\' bouts, and at drill by the watch', {hero: true, watch: true}),
  ringrope: U('leanon', .4, 'leant on by the crowd, ducked under by the fighters', {hall: ['hero'], hero: true}), stand: U('look', .3, 'stood on by the crowd to watch', {folk: true, hero: true}),
  gamepole: U('hang', .75, 'the day\'s game hung on it', {by: 'hunter|ranger', folk: true}),
  // the tailor's
  loom: U('weavesit', .35, 'sat at, the shuttle thrown', {side: 'front', by: 'weaver|tailor|seamstress|widow'}), spinwheel: U('spinsit', .3, 'sat at, the wheel turned and the yarn drawn', {by: 'weaver|tailor|seamstress|widow'}),
  dressform: U('hold', .55, 'cloth pinned on it', {by: 'tailor|seamstress|armourer|fitter|journeyman'}), clothtable: U('wipe', .38, 'cloth measured and cut on it', {by: 'tailor|seamstress|cloth|trader'}),
  // the lamps (the lamplighter's round, view/citymap.js nextLamp)
  f_lamp: U('lift', .9, 'lit at dusk by the lamplighter\'s pole', {lighter: true, hall: ['novice']}), lamp: U('lift', .9, 'lit at dusk by the lamplighter\'s pole', {lighter: true, hall: ['novice']}), lamppost: U('lift', .95, 'lit at dusk by the lamplighter\'s pole', {lighter: true}), doorlantern: U('lift', .95, 'lit at dusk by the household, a novice with a taper', {lighter: true, hall: ['novice']}),
  // the stair (climbed: view/citymap.js goUp)
  innstair: U('look', 1, 'climbed to the rooms upstairs and down again', {climb: true}), loftladder: U('look', 1, 'climbed to the loft\'s beds at night and down again in the morning', {climb: true}),
  deckladder: U('look', 1, 'climbed to the loft\'s beds at bedtime and down again in the morning (iq-m5-336a)', {climb: true}),
  // the dungeon's searched things (sim/run.js searches them; the party is drawn rummaging)
  f_sarc: U('rummage', .35, 'searched in a dungeon', {search: true}), f_coffin: U('rummage', .25, 'searched in a dungeon', {search: true}), f_urn: U('browse', .3, 'searched in a dungeon; in the chapel and the trophy room its flowers changed', {search: true, hall: ['priest', 'novice']}),
  f_urn_s: U('rummage', .25, 'searched in a dungeon', {search: true}), f_dead: U('rummage', .1, 'searched in a dungeon', {search: true}),
  pz_stash: U('rummage', .3, 'opened when its puzzle is solved', {search: true}), pz_lever: U('lift', .5, 'pulled in its order (sim/puzzles.js)', {search: true}), pz_lamp: U('stir', .4, 'lit in its order (sim/puzzles.js relight, E4)', {search: true}), pz_weight: U('lift', .45, 'its blocks shifted to balance the cage lift (sim/puzzles.js cagelift, E4)', {search: true}), pz_sluice: U('crank', .45, 'wound to let the water out (sim/puzzles.js)', {search: true}),
  f_cache: U('rummage', .25, 'the thieves\' cache searched (sim/questrun.js)', {search: true}),
  // the third batch (iq-m5-189): the cutters' benches, the ice-fishers' holes, the millrace's sluice gate
  cutwheel: U('grind', .5, 'a stone held to the turning lap, the treadle worked', {by: 'cutter|gem|jeweller', folk: false}),
  icehole: U('rummage', .15, 'a line let down through the ice and the catch lifted out', {by: 'ice-fisher|fisher'}),
  sluicegate: U('crank', .45, 'its gate wound up or down to let the race run', {by: 'miller'}),
  // the Master Emeritus's house (iq-m5-321): the family's man at the wardrobe, Jovane at her toys
  wardrobe: U('sort', .75, 'clothes folded away and taken out', {side: 'front', hall: ['butler']}), toychest: U('rummage', .3, 'toys taken out and put back', {side: 'front', hall: ['child']})};
/* beds: a sleeper lies in it (view/world.js sleeper; the hall's barracks, lodge and infirmary, a camp's bedrolls) */
export const BEDS = {f_bunk: 'slept in, a hero or a helper at night', f_cot: 'lain in by the sick and the hurt', f_bedroll: 'slept in round the fire, or by the poor', bed: 'slept in (the 3D bunk)', lairbed: 'slept in by the monsters of a lair: straw, pelts, a nest or a filthy pallet by their kind (the 3D bunk in a lair)', bunkbed: 'slept in, two to it, below and up its ladder (iq-m5-334g)',
  loftbed: 'slept in up on the loft, its sleeper climbing the ladder at bedtime (iq-m5-336a)',   kingbed: 'slept in by Alastair and Jasmine (iq-m5-321)', childbed: 'slept in by Jovane',   cot: 'lain in (the 3D cot)', bedroll: 'slept in (the 3D bedroll)', bedcover: 'its top, drawn up over whoever sleeps in it', couch: 'lain on for a massage', f_massage: 'lain on for a massage', litter: 'the wounded carried and laid on it', leanto: 'slept under, two bedrolls beneath it'};
/* drawn things only to look at (nobody would use them; the reasons said) */
export const EXEMPT = {
  candlestand: 'how f_candelabra is drawn: lit and trimmed as that piece (view/roomart.js)', roomstove: 'how f_stove is drawn: its fire fed as that piece (view/roomart.js)',
  grandstand: 'the Lists\' tiered benches: the crowd seated on them is painted with them, watching the bouts (iq-m5-404)',
  kingstand: 'the King\'s stand at the head of the tourney ground\'s ring: a royal box watched from, the champions crowned before it (15 Dec)',
  heraldbox: 'the herald\'s box over the lists: a raised booth the herald cries from, drawn with its lanterns (15 Dec)',
  ...Object.fromEntries('oathstair belfries gardens cloisters stormcrown heights orrery shattered sunward crown underash roothalls undercroft orchards lightless lungs veins mirror cistern heart'.split(' ').map(b => ['tc_' + b, 'the centrepiece of a band\'s round hall in the Unending: fought round, looked at, never used'])),      // (R10)
  // R1's dungeon pieces whole: barriers worked through the puzzles' own staging, traps sprung by the sim, set pieces looked at
  ...Object.fromEntries(['gate2', 'gate3', 'gate4', 'gate5', 'gate6'].map(id => [id, 'a puzzle\'s gate: worked at through the puzzle\'s own staging, then walked through'])),
  door2: 'a room\'s doorway: walked through', door3: 'a room\'s doorway: walked through', door4: 'a room\'s doorway: walked through', doorleaf: 'a doorway\'s leaf: swung back out of the way', dunchest: 'the vault\'s chest: opened through the party\'s own staging',
  trapspikes: 'a trap: stepped on unawares, never used', trapblade: 'a trap: stepped on unawares, never used', trapdarts: 'a trap: stepped on unawares, never used',
  coffin: 'a coffin: searched through the floor\'s own search, else looked at', sarcophagus: 'a chest tomb: searched through the floor\'s own search, else looked at', altar2: 'a long altar: looked at, its cloth and candles', homechest: 'a home\'s or a shop\'s chest as it is drawn: gone through as the ichest it stands for', smithforge: 'the forge\'s furnace as it is drawn: worked through the iforge it stands for (its bellows, its coals)', greatforge: 'a dungeon\'s cold great forge: looked at, long out',
  statueplinth: 'a statue on its plinth: looked at', dais3: 'a master\'s throne: the master\'s, never the heroes\'', dais4: 'a master\'s throne: the master\'s, never the heroes\'',
  boneshelf2: 'the ossuary\'s shelves: looked at, the dead\'s', boneshelf3: 'the ossuary\'s shelves: looked at, the dead\'s', boneshelf4: 'the ossuary\'s shelves: looked at, the dead\'s', fallen: 'fallen masonry: walked round',
  // the north's dungeons' pieces (M6.8): what a dungeon's room keeps, looked at in passing
  rootknot: 'roots through a dungeon\'s wall: climbed over, looked at', eyrienest: 'a stormwing\'s nest: looked into, never sat in', icestall: 'a stall sealed in ice: looked at through the ice',
  oarrack: 'a ship-howe\'s oars and shields: looked at, the dead\'s', creelheap: 'creels and kelp in a sea cave: stepped over', lightstone: 'a stone of the lights\' ring: looked at, its runes read', canopyrail: 'a walkway\'s rail: leant on, looked over',
  // the north's own pieces (M6.7, iq-m5-352): set out in their towns and worked only in their set pieces (view/townstage4.js), else looked at
  whalearch: 'the whale\'s jawbones over the way: walked under, looked up at', whaleribs: 'a whale\'s ribs on the shingle: looked at, the gulls\' perch',
  tryworks: 'the tryworks\' cold pots between boilings: tended only in the whaling season', flensedeck: 'the flensing deck between whales: walked on, its knives hung up',
  fishrack: 'the drying rack of split fish: left to the wind, looked at', upboat: 'a boat turned keel up for the winter: sheltered under, looked at',
  runestone: 'a carved stone: read, its paint renewed only in the stone-raising', hornstand: 'the great horn on its trestles: blown only at the horn-watch',
  furbale: 'bales of pelts: looked at, opened only at the fur trade', snowwall: 'a wall of cut snow against the wind: stood behind',
  icecarve: 'an ice carving: looked at', loghive: 'a log hive up in the tree: climbed to only at the honey hunt', logpile: 'logs stacked for the raft-wrights: taken from only at the log run',
  glassoven: 'the star-glass oven: worked only at the glass-blowing', starshard: 'a shard of the fallen star: looked at', starstone: 'the fallen star\'s stone: looked at, never touched',
  claimstake: 'a staked claim: read', sluicebox: 'the sluice box: worked only in the star-run', oillamp: 'a whale-oil lamp: burns by itself, filled at dusk off-screen',
  firebasket: 'a fire basket on its pole: burns by itself, looked at', eagleperch: 'the eagles\' perch: sat on by the birds', hesje: 'the hay-drying rack: hung in the hay month, else bare',
  turfstack: 'a stack of cut turf: looked at, taken from off-screen', longfire: 'the long fire: warmed at in its set pieces, else looked at', icepole: 'a pole marking the ice road: looked at from the road',
  mootpole: 'the moot\'s pole: stood round at the moot', armillary: 'the star-readers\' rings: turned only at the star-chart', hidestall: 'a hide-roofed booth: its trader at it only at the frost fair and the amber sort',
  stavecross: 'a carved stave cross: prayed before, looked at', bonefence: 'a fence of whale ribs: looked at, leant on', reindeer: 'a reindeer tethered: it grazes, the herders see to it off-screen', whalecarcass: 'a whale on the slipway: cut by the flensers in the whaling season, its strips laid out', sledge: 'a sledge drawn up: loaded and driven off-screen, or in the sled trial',
  // the trophy hall's pieces (iq-m5-337b): looked at, never worked at (the trophy hall's sweeping and dusting is the room's own)
  trophyboard: 'a mounted head on its board: looked at, high on the wall', trophyroundel: 'a lesser head on its roundel: looked at, on the wall', trophyplaque: 'a named monster\'s plaque: read on the wall',
  trophygreat: 'a great beast\'s head on its escutcheon: looked up at', trophycase: 'a glass case of small finds: looked into, never opened but by the keeper', trophystand: 'a tiered stand of heads: looked at down the aisle',
  shardcase: 'the Rift shards\' glass case: looked into', trophyplinth: 'a giant\'s jaw on its plinth by the well: looked at in passing', trophyrack: 'the great hall\'s rack of heads: looked at by the hearth', trophychest: 'the chest of trophies with no place yet: looked into, its heads waiting for a wall',
  // the raised floor and the buildings grown (iq-m5-336a): walked on and under, through and up, never worked at
  loftdeck: 'the loft\'s boards on their posts: walked along to the pallets, its storage under it taken from now and then',
  hallsteps: 'the great hall\'s steps: walked up and down to its great door', cloisterbay: 'a bay of the cloister walk: walked through under its arch',
  workshelter: 'the forge\'s work shelter: a roof over the yard\'s bench (worked at as the forge\'s own furniture), stood under out of the rain',
  armsawning: 'the armoury\'s awning: a roof over its racks, the arms taken down from the armoury\'s own racks inside',
  famtable: 'the family\'s grand round dining table, eaten at (its chairs are sat on), laid by their man',
  teatable: 'a low table before the family\'s sofa and at its end: cups and a book set on it by those sat there (the sofa is sat on)',
  rockinghorse: 'a toddler\'s rocking horse, ridden only in play (Jovane\'s; iq-m5-321)', swordstand: 'Truehold\'s stand: the greatsword laid on it at night, taken up again in the morning',
  // other guilds' halls (iq-m5-276): walls, a yard's dressing and a great hall's head that are looked at, never worked
  spoilpole: 'a raider guild\'s taken shields on their post, looked at', chevaux: 'stakes set against a rush at the gate', wreckage: 'furniture smashed by monsters, cleared by the masons', gatewreck: 'a gate leaf torn down in a raid, worked at only as the masons mend the gate', roundboard: 'a merchants\' round board, sat at from its stools round it', balelot: 'a merchant guild\'s bales stacked in their lot, looked at', cratepallet: 'crates stacked on their pallet for the road, looked at', orebin: 'ore heaped in its bin for the assay, looked at', tradebales: 'goods baled for the road, stacked under their tarp',
  ledgershelf: 'the guild\'s day books on their shelves, taken down by the Steward and his clerks at the desk', pigeonholes: 'letters and receipts in their cells, sorted at the desk by the clerks', stewarddesk: 'the Steward\'s desk, worked at from its chair behind it', carvedpost: 'a hold\'s carved timber post carrying the roof beam, looked at', figurepost: 'an ancestor carved in a pine trunk by a hold\'s door, looked at', stele: 'a carved stone of a guild\'s victories, read in passing', longhearth: 'a long hearth down a great hall\'s nave, sat round from the benches',
  rootwell: 'the Roots\' well-head, looked down into in passing, never drawn from', oathlectern: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', ashbrazier: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', towerbell: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', ropepost: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', rooturn: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', trellis: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', choirlectern: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', glasspane: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', lightningrod: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', coilpost: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', choirstall: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', iciclecol: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', gearwheel: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', orrerysphere: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', chainbollard: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', plankpile: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', emptythrone: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', gildedurn: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', starlantern: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', cloudplinth: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', ashanvil: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', cinderheap: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', rootpillar: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', eggsacs: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', chaincoffin: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', mooringpost: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', bonetree: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', bonebasket: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', minerlamp: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', oretub: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', fleshpillar: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', ventmouth: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', veinforge: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', lavacrack: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', blackmirror: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', glassshards: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', moonbasin: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', shellheap: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', heartvein: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', mawstone: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', oathstone: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', fallenbell: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', gardenbed: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', candlestand: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', stormcage: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', frozenstatue: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', telescope: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', skyrock: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', sunstandard: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', kingstatue: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', quenchtrough: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', webframe: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', sunkboat: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', skullcairn: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', pitprops: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', ribarch: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', magmavent: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', veiledmirror: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', tidecolumn: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', heartsac: 'a piece of the Unending\'s band, looked at in passing on the way through (R10)', recordstone: 'the Unending\'s record stone, read and pointed at in passing (R10)',
  // the road's crossings (iq-m5-216): rung, read, prayed at and walked over in their scenes' own beats
  ferrybell: 'a ferry bell, rung by one of the Company in the ferry scene\'s own beat (sim/run.js bellBeat)', depthpost: 'a ford\'s depth post standing in the water, read from the bank', waycross: 'a wayside cross, knelt before in the ford scene\'s closing beat',
  bridgedeck: 'a bridge\'s new span, walked over', bridgework: 'a bridge\'s new bent in the stream, worked at by the carpenters\' beat in its scene', banktimber: 'a stack of sawn timber at the bank, drawn on by the carpenters',
  // a common room's own (iq-m5-269): the snug's screens stand round its table (the settle and chair in it are sat on);
  // the cellar's trap is lifted after hours, the room shut, to bring the barrels up
  snugscreen: 'a snug\'s high-backed screen round its table: the settle and the chair inside are what is sat on', cellartrap: 'the cellar\'s trap behind the bar, lifted after hours when the room is shut',
  // a dungeon room's standing dressing (iq-m5-209, view/dundress.js): drawn beside the walls by the view, never where the party
  // goes, so nobody works at it; what a dungeon of that kind has gathered, looked at in passing
  boneshelf: 'an ossuary\'s shelves of bones, never touched', bier: 'the dead laid out on a bier, never touched', coalbin: 'a dead forge\'s coal, left in its bin',
  rimeurn: 'urns rimed over in a frost vault, never touched', hullribs: 'a wreck\'s ribs in the sand', ropecoil: 'a coil of rope left on the floor', nest: 'a beast\'s nest in its den',
  culvert: 'a sewer\'s outlet in the wall, its grate rusted shut',
  // the new country (iq-m5-187): ways walked over, the deep's dressing, lights and marks looked at
  ropebridge: 'a bridge walked over (the walkers are its use)', chainpath: 'a ledge walked along, the chain held in passing', walkway: 'a walkway walked over between the halls',
  minepillar: 'a pillar holding up the hall\'s rock', lampniche: 'a lamp burning in the wall, lit by the trek when it is relit', oreboat: 'a barge left in the flooded workings',
  bellows: 'a water-wheel bellows working on its own', lanternpost: 'a lantern lit at dusk, looked at', cairn: 'a cairn, read for the way and added to in passing',
  statue: 'a statue, looked at', statue_small: 'a statue, looked at', monument: 'a monument, looked at', townstatue: 'the guild\'s statue, looked at', worksplaque: 'a plaque naming the guild, read in passing', townfount: 'a fountain, looked at (its water is a well\'s)', towntower: 'a watchtower (a building)', column: 'a column holding up the roof', ipillar: 'a pillar holding up the roof', pillar: 'kept back (unused art)',
  f_pillar_broken: 'a fallen pillar', f_banner_torn: 'a torn banner hanging', f_standard: 'a standard on its pole', bannerpole: 'a banner flying', f_cityflag: 'a flag flying', f_skulls: 'a dungeon\'s bones, never touched',
  f_bones: 'a dungeon\'s bones, never touched', f_bonepile: 'an ossuary\'s heap, never touched', f_cage: 'an empty cage in a dungeon', f_shackles: 'shackles on a dungeon wall', f_web: 'a cobweb', f_rack_rust: 'a rusted rack in a dungeon',
  f_stalag: 'rock grown up from a cave floor', f_rubble: 'loose stones', f_rubble_heap: 'fallen masonry', f_brokentable: 'a broken table in a ruin', f_crate_broken: 'a broken crate', f_sarc_broken: 'a broken tomb',
  f_sarc_open: 'an opened tomb (after its search)', f_coffin_open: 'an opened coffin (after its search)', f_urn_broken: 'a broken urn (after its search)', f_urn_s_broken: 'a broken urn (after its search)', f_dead_looted: 'a searched body',
  f_cache_open: 'an opened cache (after its search)', pz_stash_open: 'an opened strongbox (after its puzzle)', itomb: 'a tomb in a crypt (its lid sealed)', pedestal: 'a podium holding a relic or a key (shown, not handled)',
  blockpile: 'stone stacked on a building site (iq-m5-198): the builders take blocks from it, view/hallmap.js siteJob', timberstack: 'timber stacked on a building site: taken from and sawn by the builders, view/hallmap.js siteJob',
  slatestack: 'slates stacked on a building site: carried up by the builders, view/hallmap.js siteJob', mortarboard: 'a mason\'s mortar board on a building site, worked from by the masons at the wall beside it',
  limetub: 'a lime tub on a building site, its mortar taken to the boards', framestack: 'window frames waiting on a trestle on a building site, to be set by the glaziers',
  hoardpile: 'the open gold heaped as a hoard: looked over and counted by the quartermaster, never worked at', hoardmound: 'the open gold heaped as a hoard: looked over and counted by the quartermaster, never worked at',
  coinheap: 'the open gold on its pallet: counted by the quartermaster at the strongbox, never handled on its own', reservecoffer: 'the safe reserve sealed in its coffers: never opened but by the Steward\'s order',
  chestpile: 'chests stacked in the treasure chamber: filled and emptied by the household, not worked at', lockcage: 'a piece locked in its slot: looked at through the bars, never taken out',
  treasurestand: 'a piece of the stash on show: looked at, never handled', ingotstack: 'the guild\'s gold cast in bars and stacked: counted, never worked at', goldrack: 'bags of coin and bars on their shelves: filled and emptied by the quartermaster, not worked at',
  vaultrack: 'the guild\'s finest blade on its rack: looked at, never handled', vaultarmour: 'the finest harness on its dummy: looked at, never worn here', vaultplinth: 'a jewel under its glass: looked at, never handled', vaultdoor: 'the great vault door stood open on its hinge: passed through, never worked at', raidspoils: 'what raids carried home, heaped where it was set down',
  hallcolumn: 'a column of the great hall\'s arcade: it holds the roof, nobody uses it', chandelier: 'a chandelier hung overhead: lit at dusk, looked up at', greathearth: 'the great hall\'s carved hearth: warmed at, view/hallmap.js (warm)',
  ginpole: 'a gin pole hoisting stone or timber: its rope hauled by the builders, view/hallmap.js siteJob (hoist)', sawhorse: 'a sawhorse with a timber on it: sawn by the builders, view/hallmap.js siteJob (saw)',
  setline: 'the setting-out line on its pegs: knelt at by the builders as they set the footings, view/hallmap.js siteJob',
  f_scaffold: 'a scaffold the builders stand on (the works\' builders hammer at the building)', scaffold: 'a works\' scaffold (the builders hammer at the building, view/citymap.js workers)', stonepile: 'a works\' stone pile (the builders carry from it)',
  f_screen: 'a screen standing between the infirmary\'s beds', f_sign: 'a waymark read in passing', signpost: 'a waymark read in passing', milestone: 'a waymark read in passing', innsign: 'a sign hung over the door',
  cross: 'a market cross people meet by', buttercross: 'a market cross people meet by', pillory: 'kept empty: no punishment on screen', gallows: 'kept empty: no hanging on screen',
  bellframe: 'a bell shown in its frame', anchor: 'an anchor shown in the chandler\'s yard', slagheap: 'a heap of slag', peatstack: 'turves stacked to dry for the fire', peatbank: 'a peat bank, cut in its season (the cutters work the bog, not the town)', spoilheap: 'an old working\'s waste rock', oldadit: 'an old working, long shut', fallenframe: 'an old working\'s fallen headframe', pitprop: 'a timber holding up the gallery', tollchain: 'a road scene\'s chain (the toll men stand by it, sim/scene.js)',
  tollbooth: 'a road scene\'s toll booth (the toll men stand out in the road, sim/scene.js)', tollboard: 'a board of charges, read in passing',
  weddingarch: 'a road scene\'s arch (the couple stand under it, sim/scene.js)', lychgate: 'a gate walked through', treasuredoor: 'a door walked through, opened by whoever passes', wardgate: 'a gate walked through, open by day and shut at night', estategate: 'the estate\'s gate in stone, walked through', weir: 'a weir in the water (the eel men work the traps beside it)', landing: 'a landing stage walked on',
  bridgestub: 'a bridge\'s stub', bridgewall: 'a bridge\'s parapet',
  f_boat: 'a boat afloat (crewed by the scenes that sail it)', f_ship: 'a ship afloat', skiff: 'a boat drawn up (taken out by the regatta and the lifeboat, out of sight)', punt: 'a punt moored', hull: 'a hull on the stocks (the shipwrights work round it)',
  ferryboat: 'the ferry (worked by the crossing\'s beats, view/crossart.js)', gullsmack: 'the Gull Rock smack (sailed by the crossing\'s beats, view/crossart.js)', riverboat: 'a riverboat\'s hull round its deck (the deck is the scene\'s floor, walked by the water\'s scenes)', shipdeck: 'a ship\'s hull round its deck (the deck is the scene\'s floor)', mast: 'a mast stepped through the deck', deckhouse: 'the master\'s cabin aft, shut', wreck: 'a wreck on its reef, searched by the Gull Rock scene\'s beats', seacave: 'a sea cave\'s mouth, a landform', hermitcell: 'the hermit\'s cell, shut (he sits outside it)', seal: 'a seal hauled out, an animal', cartgo: 'drawn only as a moving cart', coachgo: 'drawn only as the Company\'s coach on the road', f_minehead: 'a mine\'s shaft head (a building)', f_fence_u: 'a fence', f_fence_v: 'a fence (the stables\' rail)',
  stack: 'a chimney stack', kiln: 'a kiln (a building)', strongtower: 'a strongroom tower (a building)', clamp: 'a charcoal clamp (minded from the bothy: the burners\' activity)', barrowmound: 'a barrow on the downs (watched from the watch hut)',
  headframe: 'a pithead\'s frame (a building)', minehead: 'a mine\'s shaft head (a building)', boatshed: 'an open boathouse (a building)', overhang: 'a rock overhang', delvemouth: 'a dungeon\'s way in', packmule: 'an animal', tent: 'a tent (a building)', bigtent: 'a wall tent at the forward camp (a building: slept in, its inside unseen)', fairbooth: 'a fair\'s booth: its prizes or its coconut shy over the counter (a building, its keeper behind it)', maypole: 'the fair\'s maypole, danced round (a building)', messtent: 'the forward camp\'s open mess tent: its table and benches under the roof (a building, its people eat round the fire)', railfence: 'a camp\'s fence, leant on in passing', sentrybox: 'a sentry box: the gate guard stands in it out of the weather', pavilion: 'the guild\'s pavilion at its forward camp (a building: its inside unseen)', raidtent: 'another guild\'s pavilion at the Foot (a building)', tradetent: 'another guild\'s pavilion at the Foot (a building)', buildtent: 'another guild\'s pavilion at the Foot (a building)', citywall: 'a city\'s wall seen from outside it', citygate: 'a city\'s gate, walked through on the road in', gone: 'nothing: what a searched thing leaves',
  // the third batch (iq-m5-189)
  hazelring: 'the holmgang ground (fought on by the holmgang set piece, never sat at)', slagrun: 'Furnace Night\'s channel in the ground, the iron run along it', cairn: 'a cairn of the ash road, raised by the Company out of sight',
  cagewagon: 'the beast show\'s cage, looked at', stagewagon: 'the mummers\' stage, played on by their set piece', smack: 'a smack drawn up (sailed out of sight to Gull Rock)', cattlepen: 'the drovers\' beasts in their pen',
  reedstack: 'cut reed stacked to dry (carried off by the thatching bee)'};

/* every catalogue entry a person could be expected to use: the groups of things that stand in rooms, yards and streets
   (furniture, decor, street things, lights, homes of animals, vehicles, set pieces); nature, walls, buildings, decals
   and ground are not furniture */
/* twice the art (15 Dec): each new piece's use, bed or reason from its own table (src/world/more/) */
for (const [id, e] of Object.entries(MORE)){ if (e.use) USES[id] = U(...e.use); if (e.bed) BEDS[id] = e.bed; if (e.exempt) EXEMPT[id] = e.exempt; }
export const FURN_GROUPS = new Set(['furniture', 'decor', 'street', 'light', 'home', 'vehicle', 'set']);
export const isFurn = id => { const e = CATALOGUE[id]; return !!e && FURN_GROUPS.has(e.g) && !e.unused && e.k !== 'wall' && e.k !== 'wd'; };
/* how a kind is used: 'seat', 'bed', 'use', 'exempt' or null (a gap: the policing fails it) */
export function useClass(id){ if (SEATS[id]) return 'seat'; if (BEDS[id]) return 'bed'; if (USES[id]) return 'use'; if (EXEMPT[id] || (CATALOGUE[id] && CATALOGUE[id].unused)) return 'exempt'; return null; }
const rx = new Map(); const reOf = s => { let r = rx.get(s); if (!r){ r = new RegExp(s); rx.set(s, r); } return r; };
/* the kinds a townsperson of this role uses at their work */
export function kindsFor(role){ const out = []; if (!role) return out; for (const [k, u] of Object.entries(USES)) if (u.by && reOf(u.by).test(role)) out.push(k); return out; }
/* the pose a person of this role (or anyone) uses a kind of thing in */
export const poseOf = (type) => (USES[type] && USES[type].pose) || null;
/* the kinds anyone on an errand out of doors may use (wells, pumps, troughs, the washing line, woodstacks, coops...) */
export const FOLK = new Set(Object.entries(USES).filter(([, u]) => u.folk).map(([k]) => k));
/* the kinds the Guild Quarter's people of a work use */
/* the new pieces of a room's work (twice the art, 15 Dec): whoever works in a room of the Guild Quarter (its staff and
   household, by their work) also sees to the new pieces there that are worked, tended, gathered at or traded over (the
   copper, the kneading trough, the counting table, the sawpit), as they do the room's older furniture; the pieces for
   leisure (play, read, pray, sit, eat) are the heroes' at their ease (view/hallmap.js freeJob) */
const ROOM_WORK = new Set(['work', 'tend', 'gather', 'trade', 'draw', 'warm']);
export function roomWorkKinds(){ const out = new Set(); for (const [id, e] of Object.entries(MORE)) if (e.use && USES[id] && USES[id].hall && e.life && ROOM_WORK.has(e.life.use) && !/^(strike|shoot)$/.test(USES[id].pose)) out.add(id); return out; }
export function hallKinds(key){ const out = new Set(); for (const [k, u] of Object.entries(USES)) if (u.hall && u.hall.includes(key)) out.add(k); return out; }

/* the free cells round a placed thing {type, x, y, w, h, v} (a model) or a sprite prop {type, x, y} a user stands on to
   use it, each [{at, face, type, dir, lean}]: on its working side when it has one (its front, src/world/catalogue.js
   frontOf), else the free sides the eye sees (+y, +x; -x and -y only when neither of those is free, iq-m5-161). free(x, y):
   a floor cell nobody stands on */
export function useSpots(t, free, model){
  const u = USES[t.type]; if (!u) return [];
  const [w, h] = model ? [t.w || footOf(t.type, t.v)[0], t.h || footOf(t.type, t.v)[1]] : [1, 1], x0 = Math.floor(t.x), y0 = Math.floor(t.y), cx = x0 + w/2, cy = y0 + h/2, out = [];
  let dirs = [0, 1, 3, 2];
  if (u.side === 'front'){ const f = model ? frontOf(t.type, t.v) : t.face != null ? t.face : null; if (f != null) dirs = [f]; }
  if (u.pose === 'shoot'){ for (const d of dirs){ const [dx, dy] = DIRS[d]; for (const k of [4, 5, 3]){ const x = x0 + (dx > 0 ? w - 1 : 0) + dx*k, y = y0 + (dy > 0 ? h - 1 : 0) + dy*k; if (free(x, y)){ out.push({at: [x + .5, y + .5], face: {x: cx, y: cy}, type: t.type, dir: (d + 2) & 3, lean: null, h: u.h}); break; } } } return out; }      // (an archer some paces back from the butts)
  for (const d of dirs){ const [dx, dy] = DIRS[d], cells = [];
    if (u.side !== 'front' && (d === 3 || d === 2) && out.length) break;      // (the far sides only when neither near side is free: a user is seen at work, never behind it, iq-m5-161)
    if (dx) for (let y = y0; y < y0 + h; y++) cells.push([dx > 0 ? x0 + w : x0 - 1, y]); else for (let x = x0; x < x0 + w; x++) cells.push([x, dy > 0 ? y0 + h : y0 - 1]);
    for (const [x, y] of cells){ if (!free(x, y)) continue; const fx = dx ? x0 + (dx > 0 ? w - .5 : .5) : x + .5, fy = dy ? y0 + (dy > 0 ? h - .5 : .5) : y + .5;
      out.push({at: [x + .5, y + .5], face: {x: dx ? fx : x + .5, y: dy ? fy : y + .5}, type: t.type, dir: (d + 2) & 3, lean: u.pose === 'warm' ? null : [-dx*USE_TUNE.lean, -dy*USE_TUNE.lean], h: u.h}); }      /* (a fire is warmed at from a pace off, never leaned into: the sweep R7 found a woman drawn in a tavern's fire pit) */
    if (out.length >= 3) break; }
  return out; }
/* the lean towards a face point from where the user stands (for spots found by other means: a perform's furniture spot) */
export function leanOf(at, face){ if (!at || !face) return null; const dx = face.x - at[0], dy = face.y - at[1], l = Math.hypot(dx, dy); if (l < .4 || l > USE_TUNE.reach) return null; return [dx/l*USE_TUNE.lean, dy/l*USE_TUNE.lean]; }

/* the tally of what was used (the policing reads it; views note each use as it starts): kind -> {n, who} */
export const USED = {on: false, by: new Map()};
export function noteUse(type, who){ if (!USED.on || !type) return; let e = USED.by.get(type); if (!e){ e = {n: 0, who: new Set()}; USED.by.set(type, e); } e.n++; if (who) e.who.add(who); }
