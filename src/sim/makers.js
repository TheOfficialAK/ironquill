/* Larkspire's makers (iq-m5-219, the epic design's "Larkspire's makers", choice 4A): four makers in the Wealdkin city,
   the Bowyer of the Long Bough, the Silversmith, the Weaver and the Glass-singer. Each piece is one of a kind in the
   realm, made at the Company's level within the legendary band (the equip limit holds), and carries one enchantment of
   its own (sim/powers.js MAKER_POWERS, played by sim/run.js): a different strength, not a bigger number, so the long road
   holds. Sold in person while the Company is in Larkspire; once the Greenway is open a Wealdkin runner carries what is
   bought from afar to the hall along the real roads (sim/couriers.js sendGoods). Standing with the Wealdkin opens the
   counters a step at a time: Known for the first pieces, Friends for the rest, the top step for leaf-runes (one
   enchantment set into a hero's own piece that has no power of its own, one a hero). Prices follow the guild's means
   (sim/treasury.js trePrice). State: g.realm.makers = {sold: {id: day}, runes: {hero: {id, slot, day}}}. Seeded. */
import { rng, hashSeed } from './rng.js';
import { makeItem, canUse, slotFor, score } from './items.js';
import { MAKER_POWERS } from './powers.js';
import { trePrice } from './treasury.js';
import { spend } from './ledger.js';
import { standingAt, STEPS } from './places.js';
import { inPerson } from './services.js';
import { sendGoods } from './couriers.js';
import { dayNo } from './realm.js';

import { whole } from './numfmt.js';
export const MAKERS = {
  bowyer: {name: 'The Bowyer of the Long Bough', what: 'bows of living yew, strung with the Wealdkin\'s own gut'},
  silversmith: {name: 'The Silversmith', what: 'leaf-plate and blades that hold the light'},
  weaver: {name: 'The Weaver', what: 'cloaks and robes woven from mist and swan\'s down'},
  glass: {name: 'The Glass-singer', what: 'staves of sung glass that make no sound'}};
/* the six pieces: its maker, its slot and kind, the enchantment and the standing step (the index of places.js STEPS) */
export const PIECES = {
  singbow: {name: 'The Bow That Sings', maker: 'bowyer', slot: 'weapon', kind: 'bow', pw: 'sing', step: 1, price: 2600},
  mistweave: {name: 'Mistweave Cloak', maker: 'weaver', slot: 'chest', kind: 'leather', pw: 'unseen', step: 1, price: 2200},
  quietstaff: {name: 'The Quiet Staff', maker: 'glass', slot: 'weapon', kind: 'staff', pw: 'quiet', step: 1, price: 2400},
  thornward: {name: 'Thornward Mail', maker: 'silversmith', slot: 'chest', kind: 'plate', pw: 'thorns', step: 2, price: 2800},
  lanternblade: {name: 'The Lantern Blade', maker: 'silversmith', slot: 'weapon', kind: 'sword', pw: 'lightbane', step: 2, price: 3000},
  swanmantle: {name: 'Swanmantle', maker: 'weaver', slot: 'chest', kind: 'cloth', pw: 'glow', step: 2, price: 2600}};
export const PIECE_IDS = Object.keys(PIECES);
export const RUNE_STEP = 4, RUNE_PRICE = 1800, MAKERS_AT = 'larkspire';
/* in person: the Company in Larkspire, or staying there on the Greenway's way (the epic's city stage, sim/epic.js O.city) */
export const makersHere = g => inPerson(g, MAKERS_AT) || ((((g.realm || {}).epics || {}).on || {}).city === MAKERS_AT);
const fix = g => { const R = g.realm || (g.realm = {}); const M = R.makers || (R.makers = {}); M.sold = M.sold || {}; M.runes = M.runes || {}; return M; };
export const fixMakers = fix;
const members = g => ((g.company || {}).members || []).filter(n => g.heroes[n]);
const coLevel = g => { const m = members(g); return m.length ? Math.round(m.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/m.length) : 1; };
/* the Greenway is open (the Greenway to Larkspire done): the Wealdkin runner carries purchases home */
export const runnerOpen = g => !!((((g.realm || {}).epics || {}).done || {}).greenway);
export const reachedLarkspire = g => !!((((g.realm || {}).epics || {}).reached || {}).larkspire);
export const piecePrice = (g, id) => trePrice(g, PIECES[id].price, 1, 400);
export const runePrice = g => trePrice(g, RUNE_PRICE, 1, 300);
/* why a piece cannot be bought now, in plain words (null when it can): reached, sold, the standing, in person or the runner, gold */
export function whyNotPiece(g, id, how){ const P = PIECES[id]; if (!P) return 'There is no such piece.'; const M = fix(g);
  if (!reachedLarkspire(g)) return 'Nobody of the guild has walked to Larkspire yet.';
  if (M.sold[id]) return 'Made once, and the guild has it: no other is made in the realm.';
  const st = standingAt(g, MAKERS_AT); if (st.step < P.step) return `The ${MAKERS[P.maker].name.replace(/^The /, '')} sells it only to those the Wealdkin call ${STEPS[P.step]}: the guild is ${st.name} with them.`;
  if (how === 'person' && !makersHere(g)) return 'The makers sell in person only while the Company is in Larkspire.';
  if (how === 'runner' && !runnerOpen(g)) return 'A Wealdkin runner carries purchases home only once the Greenway is open again.';
  if ((g.gold || 0) < piecePrice(g, id)) return `It costs ${whole(piecePrice(g, id))} gold, and the guild has ${whole(Math.floor(g.gold || 0))}.`;
  return null; }
/* the piece itself, made at the Company's level as a legendary of its kind, its enchantment at the middle of its range */
export function makePiece(g, id){ const P = PIECES[id], r = rng(hashSeed('maker', (g.realm || {}).seed || 0, id, dayNo(g)));
  const it = makeItem(r, coLevel(g), 0, 'leg', {slot: P.slot, kind: P.kind}); const [lo, hi] = MAKER_POWERS[P.pw][5];
  it.unique = null; it.name = P.name; it.pw = {id: P.pw, v: Math.round((lo + hi)/2*1000)/1000}; it.maker = id; delete it.base;
  return it; }
/* buying: in person (into the pack, the Company's way, through the caller's into) or by the Wealdkin runner (home along the
   roads to the hall). Returns {ok, text} */
export function buyPiece(g, id, how, into){ const why = whyNotPiece(g, id, how); if (why) return {ok: false, text: why};
  const P = PIECES[id], cost = piecePrice(g, id), it = makePiece(g, id); spend(g, cost, 'purchases'); fix(g).sold[id] = dayNo(g);
  if (how === 'runner'){ sendGoods(g, MAKERS_AT, {items: [it], what: [P.name]}, 'runner'); return {ok: true, text: `${P.name} is made, and a Wealdkin runner sets out with it for the hall.`, it}; }
  if (into) into(it); return {ok: true, text: `${MAKERS[P.maker].name} hands over ${P.name}. It goes into the Company's pack.`, it}; }
/* leaf-runes: one maker's enchantment set into a hero's own worn piece that has no power of its own (in person, at the top step, one a hero) */
export const runeSlots = (g, name) => { const h = g.heroes[name]; if (!h) return []; return ['weapon', 'chest', 'offhand', 'helm', 'gloves', 'boots'].filter(sl => { const it = h.gear[sl]; return it && !it.pw && !it.unique && ['epi', 'exa', 'leg', 'anc'].includes(it.rar); }); };
const RUNE_SLOT = {sing: ['weapon'], unseen: ['chest', 'helm', 'boots'], thorns: ['chest', 'helm', 'gloves'], lightbane: ['weapon'], quiet: ['weapon', 'offhand'], glow: ['chest', 'gloves', 'offhand']};
export function whyNotRune(g, name, pw, slot){ const h = g.heroes[name]; if (!h) return 'That hero is gone.'; if (!MAKER_POWERS[pw]) return 'There is no such rune.';
  if (!reachedLarkspire(g)) return 'Nobody of the guild has walked to Larkspire yet.';
  const st = standingAt(g, MAKERS_AT); if (st.step < RUNE_STEP) return `Leaf-runes are cut only for those the Wealdkin call ${STEPS[RUNE_STEP]}: the guild is ${st.name} with them.`;
  if (!makersHere(g)) return 'Leaf-runes are cut in person only, while the Company is in Larkspire.';
  if (fix(g).runes[name]) return `${name} carries a leaf-rune already: one a hero.`;
  if (!members(g).includes(name)) return `${name} is not with the Company in Larkspire.`;
  const it = h.gear[slot]; if (!it || !runeSlots(g, name).includes(slot)) return 'It wants an epic piece or finer that has no power of its own.';
  if (!(RUNE_SLOT[pw] || []).includes(slot)) return 'That rune does not take on that kind of piece.';
  if ((g.gold || 0) < runePrice(g)) return `It costs ${whole(runePrice(g))} gold.`;
  return null; }
export function setRune(g, name, pw, slot){ const why = whyNotRune(g, name, pw, slot); if (why) return {ok: false, text: why};
  const it = g.heroes[name].gear[slot], [lo] = MAKER_POWERS[pw][5]; spend(g, runePrice(g), 'purchases');
  it.pw = {id: pw, v: lo}; it.rune = true; fix(g).runes[name] = {id: pw, slot, day: dayNo(g)};
  return {ok: true, text: `The Glass-singer cuts a leaf-rune of ${MAKER_POWERS[pw][0]} into ${name}'s ${it.name}.`}; }
/* the makers' counters as the sheet shows them */
export function counters(g){ const st = standingAt(g, MAKERS_AT), M = fix(g);
  return PIECE_IDS.map(id => { const P = PIECES[id]; return {id, name: P.name, maker: MAKERS[P.maker].name, what: MAKER_POWERS[P.pw][7].replace('{v}', Math.round((MAKER_POWERS[P.pw][5][0] + MAKER_POWERS[P.pw][5][1])/2*(MAKER_POWERS[P.pw][6] === 'pc' ? 100 : 1)) + (MAKER_POWERS[P.pw][6] === 'pc' ? '%' : ' seconds')),
    price: piecePrice(g, id), sold: !!M.sold[id], open: st.step >= P.step, step: STEPS[P.step], wears: P.kind}; }); }
/* the Steward never buys from the makers: their pieces are the player's choice (as imprinting) */
export function makersFaults(g){ const out = [], M = (g.realm || {}).makers; if (!M) return out;
  for (const id of Object.keys(M.sold || {})) if (!PIECES[id]) out.push(`a maker's piece that does not exist: ${id}`);
  for (const [n, r] of Object.entries(M.runes || {})){ const h = g.heroes[n]; if (h && r.slot && h.gear[r.slot] && h.gear[r.slot].rune && h.gear[r.slot].pw && h.gear[r.slot].pw.id !== r.id) out.push(`${n}'s leaf-rune is not the one cut`); }
  return out; }
export const MAKER_TIPS = {
  makers: {title: 'Larkspire\'s makers', what: 'Four Wealdkin makers in Larkspire: the Bowyer of the Long Bough, the Silversmith, the Weaver and the Glass-singer. Each piece is one of a kind, a legendary at the Company\'s level with an enchantment of its own.', forWhat: 'Gear that does something different, not more: each piece\'s card says what.', how: 'Reach Larkspire on The Greenway to Larkspire, then open THE MAKERS\' HALLS on its services while the Company is there. Known to the Wealdkin opens the first pieces, Friends the rest; once the Greenway is open a runner brings them.', page: 'larkspire'},
  leafRune: {title: 'Leaf-runes', what: 'One of the makers\' enchantments cut into a hero\'s own piece: an epic piece or finer that has no power of its own.', forWhat: 'A favourite piece given a maker\'s strength.', how: 'Only for those the Wealdkin call Heroes of the town, in person in Larkspire, one a hero: choose the hero, the piece and the rune on THE MAKERS\' HALLS, then CUT THE RUNE.', page: 'larkspire'},
  runner: {title: 'The Wealdkin runner', what: 'A runner of the Wealdkin who carries what the guild buys from the makers home to the hall along the roads.', forWhat: 'Buying from Larkspire without the Company there.', how: 'Opens once The Greenway to Larkspire is done: SEND BY RUNNER on THE MAKERS\' HALLS. The piece reaches the hall after the journey.', page: 'larkspire'}};
