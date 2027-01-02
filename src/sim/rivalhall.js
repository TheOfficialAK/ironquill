/* Every other guild's hall its own (iq-m5-276, M6.1; the user, 13 Nov: "ensure everything is designed so it's unique and
   detailed across all assets, the way locations are furnished, including equipment, monsters and everything in
   between"). A raid on a rival's hall is fought on a hall built by the Guild Quarter's generator (sim/hallgrid.js
   buildHall) at their size, never a copy of ours nor of each other: what follows is the hall's look, worked out once
   from the guild itself (its id, its ways, its home country, its colours and charge, the realm's seed) and carried in the
   raid's inputs, so a raid and its replay are built alike.
   - The country of its home (the site at its crossing, or Greywater's Heartland): the stone of its buildings' walls (a
     ramp of its own, shifted a little for each guild; view/rivalhall.js), the wall round its grounds (coped ashlar or a
     hedge in the Heartland, a stockade in the woods, a turf bank and hurdle in the fen, flint laced with brick or dry
     stone on the downs, basalt columns in the Cinder Reach, dry stone or a stockade in the high fells), its lanes and
     its square (cobbles, beaten earth, boardwalks, flags, setts), its trees, the snow or the ash on its ground.
   - Its ways (raider, trader, builder, glory): the head of its great hall (a long hearth, a counting table, a model of a
     keep, a high seat under a canopy), how its tables stand (in rows, in long lines, in a horseshoe, round), its yards
     (spoil-poles and stakes; bales, scales and carts; a mason's yard; steles and statues), its square's centrepiece,
     what each room keeps more of, the pieces on its walls and the house kit its people wear.
   - Its own hand: the whole compound laid out one way or the other about (BC7, the user, 17 Nov: "the building
     positions should vary so layout is not predictable"), its wall towers where it raised them, which old plot each room stands on (the rooms shuffled among the plots their size fits, the great
     hall, the treasure house and the barracks beside it kept), which rooms are laid out the other way about, which of
     its country's walls it raised, the shade of its stone.
   The house kit (`house`): the cut of plate, leather and cloth its people wear and the helms over them, and a house
   cloak, so every guild's defenders look like one household and no two guilds alike; look only (sim/armourtype.js: no
   number reads a piece's type). Deterministic: a seeded stream of its own, read nowhere else; nothing here touches a
   contract or the realm. */
import { rng, hashSeed } from './rng.js';
import { SITES } from './realm.js';
import { POOL, HELMS } from './armourtype.js';

/* the home's country by the terrain of the site at its crossing (a guild at home in Greywater: the Heartland) */
export const HALL_COUNTRY = {farm: 'heart', town: 'heart', wood: 'weald', marsh: 'fen', hills: 'downs', ash: 'cinder', peaks: 'fells'};
export const COUNTRY = {
  heart:  {name: 'the Heartland', hall: {floor: 'flag', rug: 'royal', pat: 'runner', cross: 1}, fences: ['ashlarwall', 'hedge'], lane: 'cobble', square: 'flag', trees: ['oak', 'fruittree', 'poplar'], ground: null, walls: 'heart'},
  weald:  {name: 'the woods', hall: {floor: 'plank', rug: 'forest', pat: 'runner'}, fences: ['palisade', 'palisade', 'drystone'], lane: 'sand', square: 'sand', trees: ['oak', 'birch', 'yew', 'fir'], ground: 'moss', walls: 'weald'},
  fen:    {name: 'the fen', hall: {floor: 'plank', rug: 'ochre', pat: 'lattice'}, fences: ['turfbank', 'turfbank', 'palisade'], lane: 'plank', square: 'plank', trees: ['willow', 'willow', 'reeds'], ground: 'fen', walls: 'fen'},
  downs:  {name: 'the downs', hall: {floor: 'flag', rug: 'madder', pat: 'medallion', cross: 1}, fences: ['flintwall', 'drystone'], lane: 'sand', square: 'flag', trees: ['yew', 'larch', 'birch'], ground: null, walls: 'downs'},
  sound:  {name: 'the Grey Sound', hall: {floor: 'plank', rug: 'royal', pat: 'lattice'}, fences: ['palisade', 'turfbank', 'palisade'], lane: 'plank', square: 'plank', trees: ['willow', 'reeds'], ground: 'fen', walls: 'sound', yard: ['upboat', 'px_hawsercoil', 'fishrack'], hang: ['wd_oars', 'wd_net', 'wd_lanterns']},
  meres:  {name: 'the Hundred Meres', hall: {floor: 'plank', rug: 'moss', pat: 'medallion'}, fences: ['palisade', 'turfbank'], lane: 'plank', square: 'plank', trees: ['pine', 'birch', 'spruce'], ground: null, walls: 'meres', yard: ['upboat', 'px_logpile', 'px_barkbundle'], hang: ['wd_oars', 'wd_antlers', 'wd_pelt']},
  cinder: {name: 'the Cinder Reach', hall: {floor: 'stone', rug: null, hearth: 1}, fences: ['basaltwall', 'basaltwall', 'palisade'], lane: 'sand', square: 'stone', trees: ['autumntree'], ground: 'cinder', walls: 'cinder'},
  fells:  {name: 'the high fells', hall: {floor: 'stone', rug: null, straw: 1, hearth: 1}, fences: ['drystone', 'drystone', 'palisade'], lane: 'stone', square: 'stone', trees: ['fir', 'larch', 'krummholz'], ground: 'snow', walls: 'fells'},
  /* the north's own (R8 N-RIV): a hold on the Hoarfast behind snow walls, its yard of drawn-up boats, stockfish racks and fire baskets; a claim company's
     stockade on the Shatter's red grit, its yard of claim stakes, sluice boxes and star-glass. `yard`: the country's pieces beside its ways' */
  hoarfast: {name: 'the Hoarfast', hall: {floor: 'plank', rug: null}, fences: ['palisade', 'palisade', 'palisade'], lane: 'stone', square: 'stone', trees: ['fir', 'krummholz'], ground: 'snow', walls: 'hoarfast', sq: 'firepit', tables: 'long', yard: ['upboat', 'fishrack', 'firebasket', 'furbale'],
    great: ['stele', 'stele', 'firebasket', 'firebasket', 'furbale'], hang: ['wd_pelt', 'wd_pelt', 'wd_horns']},      /* (its great hall: the victory stones by the high seat, fire baskets, furs on the floor and the walls, R8) */
  shatter:  {name: 'the Shatter', hall: {floor: 'stone', rug: null}, fences: ['drystone', 'drystone', 'drystone'], lane: 'sand', square: 'sand', trees: ['krummholz'], ground: 'grit', walls: 'shatter', yard: ['claimstake', 'sluicebox', 'starshard', 'firebasket'],
    tables: 'trade', great: ['tradescales', 'f_sacks', 'starshard', 'icrate', 'orecart'], hang: ['wd_map', 'wd_tally']}};      /* (its great hall a merchants' hall: bales, scales and crates, ore sacks and samples of star-glass, the claims map on the wall, never a tavern's tables, R8) */
/* by their ways (each its own way of sitting at table, so no two ways share the four boards round a cross: R8, the main session's note of 1 Dec) */
export const WAYS = {
  raider:  {head: 'longhearth', tables: ['long', 'long'], yard: ['spoilpole', 'chevaux', 'spoilpole', 'kennel'], centre: 'spoilpole', cloaks: ['warlord', 'bloodrager', 'assassin', 'beastmaster'],
    extra: {trophy: ['spoilpole', 'f_skulls'], barracks: ['f_rack'], tavern: ['f_kegs'], great: ['f_skulls']}, hang: {L: ['wd_horns', 'itorch', 'wd_pelt', 'wd_heater', 'itorch', 'wd_antlers', 'wd_blades'], R: ['wd_horns', 'itorch', 'wd_shield', 'wd_pelt']}},
  trader:  {head: 'countingtable', tables: ['round', 'round'], yard: ['tradebales', 'tradescales', 'f_cart', 'tradebales'], centre: 'tradescales', cloaks: ['minstrel', 'skald', 'trickster', 'oracle'],
    extra: {vault: ['f_gold', 'icrate'], archive: ['f_desk'], tavern: ['f_barrels'], great: ['f_kegs']}, hang: {L: ['wd_tally', 'itorch', 'wd_map', 'wd_lanterns', 'itorch', 'wd_shelf', 'wd_portrait'], R: ['wd_tally', 'itorch', 'wd_window', 'wd_portrait']}},
  builder: {head: 'hallmodel', tables: ['rows', 'horseshoe'], yard: ['bankerstone', 'blockpile', 'timberstack', 'bankerstone'], centre: 'statue', cloaks: ['guardian', 'inquisitor', 'templar', 'frostweaver'],
    extra: {forge: ['ianvil'], armoury: ['f_rack'], maproom: ['f_desk'], great: ['bankerstone']}, hang: {L: ['wd_plans', 'itorch', 'wd_tools', 'wd_window', 'itorch', 'wd_shelf', 'wd_tapestry'], R: ['wd_tools', 'itorch', 'wd_plans', 'wd_window']}},
  glory:   {head: 'gloryseat', tables: ['horseshoe', 'long'], yard: ['stele', 'statue', 'stele', 'topiary'], centre: 'stele', cloaks: ['templar', 'lightwarden', 'guardian', 'pyromancer'],
    extra: {trophy: ['statue', 'f_standard'], chapel: ['statue'], great: ['f_standard']}, hang: {L: ['wd_laurels', 'itorch', 'wd_banner', 'wd_tapestry', 'itorch', 'wd_arms', 'wd_portrait'], R: ['wd_laurels', 'itorch', 'wd_banner', 'wd_arms']}}};
/* the rooms that may change plots: the big plots among themselves, the two small ones between them; the great hall, the
   treasure house (its stair to the vault level) and the barracks beside it (the watch's beds) stay where they are */
export const SLOT_GROUPS = [['trophy', 'archive', 'chapel', 'tavern', 'infirmary', 'forge'], ['maproom', 'armoury']];
const homeTerrain = q => { if (!q || !q.home || q.home === 'town') return 'town'; const s = SITES.find(x => x.node === q.home && !x.dyn); return s ? s.terrain : 'town'; };
export const countryOf = q => (q && q.country) || HALL_COUNTRY[homeTerrain(q)] || 'heart';      /* (a northern guild its own country, R8 N-RIV, sim/northrivals.js) */

/* the hall's look for guild q in a realm of this seed: plain data (kept in the raid's inputs) */
export function hallLook(q, seed){
  const r = rng(hashSeed('rivalhall', q.id | 0, seed | 0)), c = countryOf(q), C = COUNTRY[c], ways = WAYS[q.style] ? q.style : 'glory', S = WAYS[ways];
  const perm = {}; for (const G of SLOT_GROUPS){ const to = G.slice(); for (let i = to.length - 1; i > 0; i--){ const j = Math.floor(r()*(i + 1)); [to[i], to[j]] = [to[j], to[i]]; } G.forEach((id, i) => { perm[id] = to[i]; }); }
  const flip = {}; for (const id of SLOT_GROUPS.flat()) flip[id] = r() < .5;
  const pick = a => a[Math.floor(r()*a.length)];
  const nord = t => C.sq && t === 'statue' ? 'figurepost' : t;      /* (a hold carves its ancestors in pine, never a white marble statue, R8) */
  const house = {plate: pick(POOL.plate), leather: pick(POOL.leather), cloth: pick(POOL.cloth), helm: {plate: pick(HELMS.plate), leather: pick(HELMS.leather), cloth: pick(HELMS.cloth)}, cloak: 'hc_' + pick(S.cloaks)};
  return {id: q.id, name: q.name, ways, country: c, seed: hashSeed('rivalhall', q.id | 0, seed | 0) >>> 0, perm, flip, fence: pick(C.fences), lane: C.lane, square: C.square,
    trees: C.trees.slice(), ground: C.ground, sq: C.sq || null, hall: C.hall || null, walls: C.walls, tone: Math.round((r()*2 - 1)*100)/100, warm: Math.round((r()*2 - 1)*100)/100,
    tables: (t => C.tables || t)(pick(S.tables)), head: S.head, yard: S.yard.concat(C.yard || []).map(nord), centre: nord(S.centre), extra: C.great ? Object.assign({}, S.extra, {great: C.great.concat((S.extra || {}).great || [])}, C.sq ? {trophy: ((S.extra || {}).trophy || []).map(nord), chapel: ((S.extra || {}).chapel || []).map(nord)} : {}) : S.extra,
    hang: C.hang ? {L: C.hang.concat(S.hang.L), R: C.hang.slice(0, 1).concat(S.hang.R)} : S.hang, house,      /* (a country's own great hall and walls before its ways', R8: the look's draws as they were) */
    cols: (q.banner && q.banner.cols || ['#444444', '#cccccc']).slice(), charge: (q.banner && q.banner.charge) || 'none', yardAt: Math.floor(r()*4), pen: r() < .6, pond: r() < .5,
    mirror: r() < .5, towers: [r(), r(), r(), r()].slice(0, 1 + Math.floor(r()*4)).map(v => Math.round(v*1000)/1000)};      /* (BC7: the compound the other way about, and its own wall towers; drawn last, so the looks above are as they were)*/
}
/* how two halls differ, in words (the policing and the report): the parts of the look that are not the same */
export function lookDiff(a, b){ const out = [];
  for (const k of ['country', 'ways', 'fence', 'tables', 'walls']) if (a[k] !== b[k]) out.push(k);
  if (Object.keys(a.perm).some(id => a.perm[id] !== b.perm[id])) out.push('plots');
  if (Object.keys(a.flip).some(id => a.flip[id] !== b.flip[id])) out.push('rooms turned');
  if (Math.abs(a.tone - b.tone) > .15 || Math.abs(a.warm - b.warm) > .15) out.push('stone');
  if (JSON.stringify(a.house) !== JSON.stringify(b.house)) out.push('house kit');
  if (!!a.mirror !== !!b.mirror) out.push('layout'); if (JSON.stringify(a.towers || []) !== JSON.stringify(b.towers || [])) out.push('towers');
  if (a.cols.join() !== b.cols.join() || a.charge !== b.charge) out.push('colours');
  return out; }
/* the words for a hall in the scouts' report and the RAIDS sheet */
export const WAYS_WORD = {raider: 'a raiders\' hall of spoil-poles and stakes', trader: 'a merchants\' hall of bales, scales and a counting table', builder: 'a builders\' hall with its mason\'s yard and a model of a keep', glory: 'a hall of victory stones and a high seat under a canopy'};
export const FENCE_WORD = {ashlarwall: 'a coped ashlar wall', hedge: 'a thick hedge', palisade: 'a stockade of sharpened logs', drystone: 'a dry-stone wall', turfbank: 'a turf bank and a wattle hurdle', flintwall: 'a flint wall laced with brick', basaltwall: 'a wall of basalt columns'};
export function lookLine(L){ return `${WAYS_WORD[L.ways]}, ringed with ${FENCE_WORD[L.fence] || 'a wall'}, built in the stone of ${COUNTRY[L.country].name}.`; }
