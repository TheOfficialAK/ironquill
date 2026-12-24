/* A place's own looks (iq-m5-269; the user, 12 Nov: "create more detailed assets for the towns so eg. markets/taverns or
   any other place dont look all the same across the towns/cities"). Until now a building's look came from its place's
   style alone (src/world/rules.js PLACE_STYLE), so every inn, tavern, market and shop of one style was the same from
   town to town. The World Builder now decides, for each place, the form of its key buildings, the device on its inn's
   and tavern's sign (and the house's name where it has none), the common room's layout, the fittings on its walls by
   region and trade, its market's layout, stall shapes, cloths and goods, and the frontage of its other places heroes use.

   Decided from the place's id, region, size, trade and signature, seeded and stable (the same town every visit; a new
   place gets its own from its id). The lasting places of one style are dealt their looks in turn from one shuffled
   deck, so no two of them share the same set for an inn, a tavern or a market; a dynamic place draws from its hash.
   Pure data, no DOM: the views (view/buildart.js, view/citymap.js, view/propart.js, view/counterscene.js) and the
   policing (tools/police/towns268.mjs) read it. Cosmetic only: nothing here reaches the sim. */
import { hashSeed, rng } from '../sim/rng.js';
import { PLACES } from '../sim/world.js';
import { PLACE_STYLE, styleOf } from './rules.js';

const STYLE_NAME = new Map(Object.entries(PLACE_STYLE).map(([k, v]) => [v, k]));
export const styleKey = P => STYLE_NAME.get(styleOf(P)) || 'town';

/* ------------------------------------------------------------------ the inn's and the tavern's forms outside */
/* each a way such a house is built: gable (its gable end to the street, the ridge running back), jetty (the upper storey
   jettied out over the street on its bressumer and brackets), porch (a slated hood over the door), arch (a coaching
   arch through to the yard), bay (a bay window by the door), stair (an outside stair up the side to the upper floor),
   dormers, lamps (lanterns on brackets by the door), flowers (window boxes), hip (a hipped roof), up (a storey more) */
export const PUB_FORMS = [
  {id: 'gablefront', gable: 1, porch: 1, lamps: 1, flowers: 1},
  {id: 'jettied', jetty: 1, lamps: 1, dormers: 1},
  {id: 'coaching', arch: 1, lamps: 1, up: 1},
  {id: 'baywindow', bay: 1, porch: 1, flowers: 1},
  {id: 'outstair', stair: 1, gable: 1, lamps: 1},
  {id: 'hipped', hip: 1, bay: 1, lamps: 1, dormers: 1},
  {id: 'longfront', jetty: 1, arch: 1, flowers: 1},
  {id: 'tallgable', gable: 1, up: 1, stair: 1, flowers: 1},
  {id: 'lowporch', porch: 1, lamps: 1, dormers: 1, hip: 1}];

/* what stands by the door (view/citymap.js): benches, barrels, a lantern post, a mounting block, a trough, planters */
export const PUB_DOOR = [
  {id: 'benches', bench: 2, kegs: 1},
  {id: 'barrels', barrels: 2, bench: 1},
  {id: 'lantern', lamppost: 1, bench: 1, kegs: 1},
  {id: 'planters', planter: 2, bench: 1},
  {id: 'yard', barrels: 1, cart: 1, bench: 1}];

/* the common room's layouts inside (view/citymap.js commonRoom): the bar along the back wall long or short, the hearth
   on its wall or a fire pit in the middle of the floor, tables in groups, long tables or booths along the side wall */
export const PUB_HALLS = [
  {id: 'hearth-groups', hearth: 'wall', seat: 'groups', bar: 5, stair: 'side', snug: 1, hatch: 1},
  {id: 'pit-long', hearth: 'centre', seat: 'long', bar: 4, stair: 'back', gallery: 1, cellar: 1},
  {id: 'hearth-booths', hearth: 'wall', seat: 'booths', bar: 5, stair: 'back', cellar: 1, hatch: 1},
  {id: 'pit-groups', hearth: 'centre', seat: 'groups', bar: 3, stair: 'side', gallery: 1, snug: 1},
  {id: 'hearth-long', hearth: 'wall', seat: 'long', bar: 3, stair: 'back', snug: 1, gallery: 1},
  {id: 'pit-booths', hearth: 'centre', seat: 'booths', bar: 4, stair: 'side', hatch: 1, cellar: 1}];
/* each hall's own things besides (view/citymap.js commonRoom): the stair up its side wall or along its back wall, a
   gallery along the back wall at the stair's head, a snug (a corner table shut off by high-backed screens, a settle in
   it), a serving hatch through to the kitchen, the cellar's trap behind the bar */

/* the sign's devices: its 6x6 picture (view/buildart.js ICON), the board's colour and the names the house goes by */
export const DEVICES = {
  fox: ['The Red Fox', 'The Sly Fox'], ship: ['The Ship', 'The Full Sail'], stag: ['The White Hart', 'The Stag'], boar: ['The Blue Boar', 'The Boar\'s Head'],
  swan: ['The Swan', 'The Black Swan'], moon: ['The Half Moon', 'The Moon and Stars'], sun: ['The Rising Sun', 'The Sun'], key: ['The Cross Keys', 'The Golden Key'],
  rose: ['The Rose', 'The Rose and Crown'], bear: ['The Bear', 'The Brown Bear'], owl: ['The Owl', 'The Night Owl'], cock: ['The Cock', 'The Fighting Cock'],
  plough: ['The Plough', 'The Wheatsheaf'], heron: ['The Grey Heron', 'The Heron'], lantern: ['The Drowned Lantern', 'The Lantern'], crown: ['The Crown', 'The King\'s Head'],
  anvil: ['The Anvil', 'The Hammer and Anvil'], bell: ['The Bell', 'The Blue Bell'], wheel: ['The Wheel', 'The Cartwheel'], anchor: ['The Anchor', 'The Foul Anchor'],
  harp: ['The Harp', 'The Skald\'s Harp'], fish: ['The Leaping Salmon', 'The Fish'], goat: ['The Goat', 'The Mountain Goat'], horse: ['The White Horse', 'The Nag\'s Head'],
  axe: ['The Woodman', 'The Axe'], picks: ['The Miners\' Arms', 'The Crossed Picks'], lamp: ['The Miner\'s Lamp', 'The Lamp'], eel: ['The Eel Trap', 'The Silver Eel'],
  wolf: ['The Grey Wolf', 'The Wolf'], ox: ['The Sleeping Ox', 'The Ox'], ladle: ['The Iron Kettle', 'The Pot'], hammer: ['The Rusty Nail', 'The Hammer'], ale: ['The Cracked Tankard', 'The Jug'], flame: ['The Slaked Ember', 'The Flame'], gull: ['The Gull', 'The Three Gulls'], star: ['The Star', 'The Seven Stars'], sheaf: ['The Wheatsheaf', 'The Sheaf']};
/* the houses' old names (view/citymap.js shuffles them for each place from its own stream, hashSeed('city', id), the
   first thing it draws) and the device each name's sign shows */
export const INN_NAMES = ['The Gilded Stag', 'The Saltwind', 'The Ember and Anvil', 'The Frost Hearth', 'The Reed Lantern', 'The Kingsroad Arms', 'The Sleeping Ox', 'The Grey Heron', 'The Crown and Candle', 'The Drowned Bell', 'The Iron Kettle', 'The Gull\'s Rest'];
export const TAV_NAMES = ['The Thirsty Pike', 'The Black Hound', 'The Rusty Nail', 'The Laughing Cat', 'The Cracked Tankard', 'The Slaked Ember', 'The Merry Widow', 'The Mudlark'];
export const NAME_DEVICE = {'The Gilded Stag': 'stag', 'The Saltwind': 'ship', 'The Ember and Anvil': 'anvil', 'The Frost Hearth': 'star', 'The Reed Lantern': 'lantern', 'The Kingsroad Arms': 'crown',
  'The Sleeping Ox': 'ox', 'The Grey Heron': 'heron', 'The Crown and Candle': 'crown', 'The Drowned Bell': 'bell', 'The Iron Kettle': 'ladle', 'The Gull\'s Rest': 'gull', 'The Drowned Lantern': 'lantern',
  'The Thirsty Pike': 'fish', 'The Black Hound': 'wolf', 'The Rusty Nail': 'hammer', 'The Laughing Cat': 'fox', 'The Cracked Tankard': 'ale', 'The Slaked Ember': 'flame', 'The Merry Widow': 'rose', 'The Mudlark': 'heron'};
export const MANY_PUBS = {capital: {inn: 2, tavern: 3}, port: {inn: 2, tavern: 3}, mining: {tavern: 2}, stilt: {tavern: 2}};
const oldNames = P => { const r = rng(hashSeed('city', P.id)); return {inn: r.shuffle(INN_NAMES.slice()), tavern: r.shuffle(TAV_NAMES.slice())}; };
/* every lasting place's houses named: its own old name, unless an earlier place (by id) already has it, then a name from
   its sign's devices; a dynamic place keeps its old name */
let NAMED = null, NAMEDN = -1;
function namesAll(){ if (NAMED && NAMEDN === PLACES.length) return NAMED; NAMED = new Map(); NAMEDN = PLACES.length; const used = new Set(['The Grey Heron', 'The Drowned Lantern']);
  for (const P of PLACES.filter(q => !q.dyn && !q.hid).sort((a, b) => !!a.late - !!b.late || (b.size || 0) - (a.size || 0) || (b.pop || 0) - (a.pop || 0) || (a.id < b.id ? -1 : 1))){ if (P.id === 'town') continue; const O = oldNames(P), M = MANY_PUBS[P.kind] || {}, dv = DEVICE_BY[styleKey(P)] || DEVICE_BY.town;      // (the bigger places keep theirs first)
    for (const svc of ['inn', 'tavern']) if (P.services.includes(svc) || svc === 'inn') for (let n = 0; n < (M[svc] || 1); n++){ let nm = O[svc][n % O[svc].length], d = NAME_DEVICE[nm];
      if (used.has(nm)){ nm = null; const h = hashSeed('name268', P.id, svc, n); for (let k = 0; k < dv.length*2 && !nm; k++){ const dd = dv[(h + k) % dv.length], c = DEVICES[dd][(k + h) & 1]; if (!used.has(c)){ nm = c; d = dd; } } }
      if (nm){ used.add(nm); NAMED.set(P.id + ':' + svc + ':' + n, {name: nm, device: d}); } } }
  return NAMED; }
export function houseName(P, svc, nth){ nth = nth | 0; if (P.id === 'town') return svc === 'inn' ? {name: 'The Grey Heron', device: 'heron'} : {name: 'The Drowned Lantern', device: 'lantern'};
  const N = namesAll().get(P.id + ':' + svc + ':' + nth); if (N) return N; const O = oldNames(P), nm = O[svc][nth % O[svc].length]; return {name: nm, device: NAME_DEVICE[nm]}; }
/* which devices a place's region and kind call for (its trade first) */
const DEVICE_BY = {
  port: ['ship', 'anchor', 'gull', 'fish', 'star', 'swan'], capital: ['crown', 'rose', 'key', 'sun', 'swan', 'stag'],
  mining: ['anvil', 'picks', 'lamp', 'bell', 'axe', 'wolf'], hold: ['bear', 'stag', 'wolf', 'goat', 'axe', 'harp', 'boar'],
  stilt: ['heron', 'eel', 'owl', 'moon', 'fish', 'star'], village: ['plough', 'sheaf', 'cock', 'fox', 'wheel', 'horse', 'rose', 'swan'],
  town: ['fox', 'boar', 'key', 'wheel', 'cock', 'sun', 'moon', 'bell'], fells: ['goat', 'star', 'axe', 'horse'], wealdedge: ['stag', 'owl', 'axe', 'fox'],
  weald: ['owl', 'stag', 'star', 'moon'], camp: ['horse', 'wheel', 'star'], fair: ['sun', 'star', 'wheel']};
/* the sign board's colours: [board, picture] by name (view/buildart.js reads them as hex) */
export const BOARDS = {oxblood: ['#7a2e2a', '#f2d266'], green: ['#2e5a3a', '#f2e6c0'], navy: ['#24345e', '#f2d266'], black: ['#26222a', '#e8c25a'],
  ochre: ['#a2722e', '#2a2018'], cream: ['#e6dcc0', '#3a2a1e'], blue: ['#3a64a0', '#f6f0dc'], plum: ['#5a2e52', '#f2d266']};
const BOARD_BY = {port: ['navy', 'blue', 'cream', 'black'], capital: ['plum', 'black', 'oxblood', 'navy'], mining: ['black', 'oxblood', 'ochre'], hold: ['oxblood', 'black', 'green', 'ochre'],
  stilt: ['green', 'ochre', 'cream', 'black'], village: ['green', 'oxblood', 'cream', 'ochre', 'blue'], town: ['oxblood', 'green', 'black', 'blue', 'ochre']};

/* ------------------------------------------------------------------ fittings by region and trade */
/* the hand-drawn wall pieces of a common room and a shop by the place's country (view/walldeco.js wd_*): a port's nets,
   its ship's wheel and lanterns; the fen's eel traps and reed hangings; a mining town's lamps on their hooks; the
   Frostspine's furs and antlers; the capital's panelling and brass; the lowland's shelves, herbs and boards */
export const FITTINGS = {
  port: {walls: [['wd_net', 0], ['wd_wheel', 0], ['wd_lanterns', 0], ['wd_net', 1], ['wd_oars', 0]], floor: ['creels', 'barrelstack'], beams: 'sea'},
  fen: {walls: [['wd_eeltrap', 0], ['wd_reeds', 0], ['wd_eeltrap', 1], ['wd_lanterns', 1], ['wd_herbs', 2]], floor: ['eeltrap'], mat: 1, beams: 'fen'},
  mine: {walls: [['wd_lamps', 0], ['wd_tools', 0], ['wd_lamps', 1], ['wd_shelf', 2]], floor: ['barrelstack', 'orecart'], beams: 'soot'},
  frost: {walls: [['wd_antlers', 0], ['wd_pelt', 0], ['wd_antlers', 1], ['wd_pelt', 1], ['wd_tools', 1]], floor: ['firewood'], beams: 'pine'},
  capital: {walls: [['wd_panel', 0], ['wd_portrait', 2], ['wd_panel', 1], ['wd_sconce', 0]], floor: ['planter'], beams: 'oak'},
  lowland: {walls: [['wd_shelf', 2], ['wd_herbs', 1], ['wd_board', 0], ['wd_shelf', 3], ['wd_pegs', 0]], floor: ['barrelstack'], beams: 'oak'},
  weald: {walls: [['wd_herbs', 0], ['wd_lanterns', 1], ['wd_antlers', 1], ['wd_shelf', 1]], floor: ['planter'], beams: 'oak'}};
export function fitKey(P){ const s = styleKey(P);
  if (s === 'port' || P.services && P.services.includes('docks') && P.region !== 'gloamfen') return 'port';
  if (s === 'stilt' || P.region === 'gloamfen') return 'fen'; if (s === 'mining' || P.region === 'cinder') return 'mine';
  if (s === 'hold' || P.region === 'frostspine' || P.region === 'fells') return 'frost'; if (s === 'capital') return 'capital';
  if (P.region === 'deepweald' || s === 'weald' || s === 'wealdedge') return 'weald'; return 'lowland'; }

/* ------------------------------------------------------------------ markets */
/* layouts of a square market (view/citymap.js): ring (stalls round the edges, as before), rows (two rows facing each
   other across an aisle down the square), lanes (two lanes of stalls back to back each side of the centrepiece), cross
   (stalls down the arms of a cross from the centrepiece). The round markets of Highmoor and Saltmere keep their ring */
export const MARKET_LAYOUTS = ['ring', 'rows', 'lanes', 'cross'];
/* stall shapes, a mix: canopy (posts and a striped awning), trestle (a bare trestle under a sloping sunshade), booth (a
   timber booth with a boarded pent roof and its shutter propped), cart (a market cart backed up and selling) */
export const STALL_SHAPES = ['canopy', 'trestle', 'booth', 'cart'];
export const SHAPE_MIX = [[3, 1, 0, 1], [1, 3, 1, 0], [1, 0, 3, 1], [2, 1, 2, 0], [1, 2, 0, 2], [2, 0, 1, 2]];
/* the cloths by country: pairs [awning, its stripe] (view/propart.js materials); the Cinder Reach's darker dyes stay its own */
export const CLOTHS = {
  lowland: [['red', 'cream'], ['green', 'cream'], ['blue', 'cream'], ['purple', 'ochre'], ['ochre', 'cream']],
  port: [['navy', 'sail'], ['blue', 'sail'], ['red', 'sail'], ['teal', 'cream'], ['navy', 'ochre']],
  fen: [['green', 'ochre'], ['olive', 'cream'], ['ochre', 'olive'], ['teal', 'ochre'], ['russet', 'cream']],
  mine: [['red', 'cream'], ['green', 'cream'], ['blue', 'cream'], ['purple', 'ochre'], ['ochre', 'cream']],
  frost: [['russet', 'wool'], ['crimson', 'wool'], ['navy', 'wool'], ['ochre', 'wool'], ['green', 'wool']],
  capital: [['crimson', 'saffron'], ['purple', 'saffron'], ['navy', 'saffron'], ['teal', 'cream'], ['crimson', 'cream']],
  weald: [['green', 'cream'], ['olive', 'saffron'], ['teal', 'cream'], ['ochre', 'olive'], ['russet', 'cream']]};
export const CLOTH_SETS = Object.keys(CLOTHS);
/* the goods on a stall's counter (view/propart.js stallBody): the five old ones, then ore and tools, eels and reeds,
   furs, spices and fine cloth, salt */
export const GOODS = ['apples', 'greens', 'fish', 'cloth', 'pots', 'ore', 'eels', 'furs', 'spices', 'salt'];
const GOODS_BY = {port: [2, 9, 2, 3, 4, 0], fen: [6, 6, 2, 1, 4], mine: [5, 5, 4, 1, 0], frost: [7, 7, 2, 4, 1], capital: [8, 3, 8, 0, 4, 1], lowland: [0, 1, 4, 3, 1, 0], weald: [1, 0, 7, 4]};

/* ------------------------------------------------------------------ the other places heroes use */
/* a shop's frontage: its ridge to the street or along it, a porch or a hood, one or two awnings or none, lanterns, window
   boxes, dormers, a hipped roof; the sign board's colour (BOARDS) */
export const SHOP_FORMS = [
  {id: 'plain', awning: 1},
  {id: 'gabled', gable: 1, porch: 1},
  {id: 'awnings', awning: 2, flowers: 1},
  {id: 'lamplit', lamps: 1, dormers: 1, awning: 0},
  {id: 'hipped', hip: 1, lamps: 1, awning: 1},
  {id: 'bayed', bay: 1, flowers: 1, awning: 0},
  {id: 'jettied', jetty: 1, awning: 1, lamps: 1}];
/* the places that take a frontage of their own, and the temple's and shrine's towers */
export const SHOP_KINDS = ['smithy', 'temple', 'shrine', 'stables', 'apothecary', 'guild', 'bathhouse', 'arms', 'armoury', 'tailor', 'bakery', 'jeweller', 'tradepost', 'bank', 'library'];
export const TOWERS = ['spire', 'bell', 'pyramid'];

/* ------------------------------------------------------------------ dealing them out */
/* the lasting places of a style, in a fixed order, so each takes the next hand of the style's deck; a place added later
   (`late`) is dealt after them, so no older town's looks change with it (427) */
let LAST = null, LASTN = -1;
function lasting(){ if (LAST && LASTN === PLACES.length) return LAST; LAST = new Map(); LASTN = PLACES.length;
  for (const p of PLACES.filter(q => !q.dyn && !q.hid).sort((a, b) => !!a.late - !!b.late || (a.id < b.id ? -1 : 1))){ const k = styleKey(p); if (!LAST.has(k)) LAST.set(k, []); LAST.get(k).push(p.id); }
  return LAST; }
/* a seeded permutation of 0..n-1 */
function deck(n, seed){ const a = Array.from({length: n}, (_, i) => i); let s = seed >>> 0;
  for (let i = n - 1; i > 0; i--){ s = Math.imul(s ^ (s >>> 15), 2246822519) >>> 0; s = (s + 0x9e3779b9) >>> 0; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/* the place's hand: for a lasting place its turn in its style's deal, else from its id */
function handOf(P){ const k = styleKey(P), L = lasting().get(k), i = L ? L.indexOf(P.id) : -1; return {k, i, n: L ? L.length : 0, h: hashSeed('ident268', P.id)}; }
const pick = (L, h, s) => L[(h >>> (s % 24)) % L.length];

const CACHE = new Map();
/* everything a place's key buildings look like: {style, fit, inn, tavern, market, shops{svc: form}, cloth} */
export function identityOf(P){ if (!P || !P.id) return null; const key = P.id + ':' + (P.kind || '') + ':' + (P.region || ''); let I = CACHE.get(key); if (I) return I;
  const {k, i, h} = handOf(P), fit = fitKey(P), sd = hashSeed('ident268', k);
  const dev = DEVICE_BY[k] || DEVICE_BY.town, brd = BOARD_BY[k] || BOARD_BY.town;
  // a lasting place takes the i-th card of its style's decks (all different), a dynamic one its hash's
  const at = (n, salt) => i >= 0 ? deck(n, sd + salt)[i % n] : (h >>> (salt % 20)) % n;
  const innForm = at(PUB_FORMS.length, 1), tavForm = (innForm + 3 + at(3, 2)) % PUB_FORMS.length;
  const innDev = at(dev.length, 3), tavDev = (innDev + 1 + at(Math.max(1, dev.length - 1), 4)) % dev.length;
  const innHall = at(PUB_HALLS.length, 5), tavHall = (innHall + 2 + at(3, 6)) % PUB_HALLS.length;
  const name = (d, n) => DEVICES[d][(h >>> n) & 1];
  const inn = {form: PUB_FORMS[innForm], device: dev[innDev], board: brd[at(brd.length, 7)], door: PUB_DOOR[at(PUB_DOOR.length, 8)], hall: PUB_HALLS[innHall], name: name(dev[innDev], 3)};
  const tavern = {form: PUB_FORMS[tavForm], device: dev[tavDev], board: brd[(at(brd.length, 7) + 1) % brd.length], door: PUB_DOOR[(at(PUB_DOOR.length, 8) + 2) % PUB_DOOR.length], hall: PUB_HALLS[tavHall], name: name(dev[tavDev], 5)};
  // the houses keep the names the town gave them (only one repeated from another town is renamed for its sign), and the
  // sign shows the name: the Grey Heron a heron, the Drowned Bell a bell
  if (P.kind !== 'camp' && P.kind !== 'fair') for (const [L, svc] of [[inn, 'inn'], [tavern, 'tavern']]){ const N = houseName(P, svc, 0); L.name = N.name; if (N.device) L.device = N.device; }
  if (tavern.device === inn.device){ const alt = dev.find(d => d !== inn.device && d !== tavern.device); if (alt) tavern.device = alt; }      // (never one picture over both doors)
  const goods = GOODS_BY[fit] || GOODS_BY.lowland;
  const market = {layout: P.id === 'highmoor' || P.id === 'saltmere' ? 'ring' : MARKET_LAYOUTS[at(MARKET_LAYOUTS.length, 9)], mix: SHAPE_MIX[(at(SHAPE_MIX.length, 10) + (i > 11 ? i/12 | 0 : 0)) % SHAPE_MIX.length], cloth: fit, goods, lead: goods[at(goods.length, 11)]};
  const shops = {}; let s = 12; for (const svc of SHOP_KINDS){ shops[svc] = {form: SHOP_FORMS[at(SHOP_FORMS.length, s)], board: brd[at(brd.length, s + 1)], tower: TOWERS[at(TOWERS.length, s + 2)]}; s += 3; }
  I = {style: k, fit, inn, tavern, market, shops, cloth: fit};
  CACHE.set(key, I); return I; }
/* a key building's identity: an inn or a tavern's (the second and later of a city's take the next forms), a shop's */
export function buildingLook(P, svc, nth){ const I = identityOf(P); if (!I) return null; nth = nth | 0;
  if (svc === 'inn' || svc === 'tavern'){ const L = I[svc]; if (!nth) return L;
    const f = (PUB_FORMS.indexOf(L.form) + nth*2) % PUB_FORMS.length, dv = DEVICE_BY[I.style] || DEVICE_BY.town, d = dv[(dv.indexOf(L.device) + nth*2 + 1) % dv.length];
    const N = P.kind !== 'camp' && P.kind !== 'fair' ? houseName(P, svc, nth) : null;
    return Object.assign({}, L, {form: PUB_FORMS[f], device: N && N.device || d, name: N ? N.name : DEVICES[d][nth & 1], hall: PUB_HALLS[(PUB_HALLS.indexOf(L.hall) + nth) % PUB_HALLS.length]}); }
  return I.shops[svc] || null; }
/* the set of looks the policing compares between two places of a style */
export function lookSet(P, svc){ const I = identityOf(P); if (!I) return null;
  if (svc === 'market') return [I.market.layout, I.market.mix.join(''), I.market.lead].join('/');
  const L = I[svc]; return L ? [L.form.id, L.device, L.hall.id].join('/') : null; }
/* a stall's look: its shape (the model: stall the canopy, trestle, tradebooth, or a market cart), its goods and its
   cloth, from the place and the stall's cell. The variant view/propart.js reads: under 10 the old trade and turn (v % 5,
   v >= 5); from 10 on, e = v - 10: the turn e % 2, the goods (GOODS) floor(e/2) % 10, the cloth pair floor(e/20) among
   every country's pairs in CLOTH_SETS order (five a country), so lookOf keeps it under 1024 */
export const SHAPE_MODEL = {canopy: 'stall', trestle: 'trestle', booth: 'tradebooth', cart: 'marketcart'};
export function stallLook(P, x, y){ const I = identityOf(P); if (!I) return null;
  const hs = hashSeed('stall268', P.id, x, y), mix = I.market.mix, tot = mix.reduce((a, b) => a + b, 0); let u = hs % tot, shape = 0; for (; shape < mix.length - 1; shape++){ if (u < mix[shape]) break; u -= mix[shape]; }
  const g = (hs >>> 7) % 3 === 0 ? I.market.lead : I.market.goods[(hs >>> 9) % I.market.goods.length], ci = Math.max(0, CLOTH_SETS.indexOf(I.cloth));
  return {shape: STALL_SHAPES[shape], model: SHAPE_MODEL[STALL_SHAPES[shape]], goods: g, cloth: ci*5 + (hs >>> 13) % 5}; }
export function stallV(rot, L){ return 10 + (rot ? 1 : 0) + 2*(L.goods % 10) + 20*(L.cloth % (CLOTH_SETS.length*5)); }
export function stallDecode(v){ v = v | 0; if (v < 10) return {rot: v >= 5, trade: v % 5, cloth: null, ext: false};
  const e = v - 10, c = Math.floor(e/20), set = CLOTH_SETS[Math.floor(c/5)] || 'lowland';
  return {rot: e % 2 === 1, trade: Math.floor(e/2) % 10, cloth: CLOTHS[set][c % 5], set, ext: true}; }
