/* Epic keepsakes (R8 G24; the Armoury Plan, signed off by the user on 1 Dec as docs/designs/r8-gaps.md's option A, with
   the user's change: a KEEPSAKE accessory slot of its own, one at first, a second from level 40 and a third from 80, as
   skill slots open). One keepsake is given at the end of each northern epic, to the hero who did most in its last fight;
   each is one of a kind in the legendary band at the epic's grade, with one small capped power. A keepsake goes only in
   a keepsake slot and nothing else does (sim/items.js KEEP_SLOTS, slotFor). Later keepsakes (prizes of beasts, other
   epics) are added here by data alone: a row in KEEPSAKES and its power in KEEP_POWERS. Data only: this file imports
   nothing, so sim/powers.js and sim/items.js may read it. */

/* the slots and the levels that open them */
export const KEEP_SLOTS = ['keepsake', 'keepsake2', 'keepsake3'];
export const KEEP_LEVELS = [1, 40, 80];
export const keepOpenAt = slot => KEEP_LEVELS[KEEP_SLOTS.indexOf(slot)] || 999;
export const keepSlotsFor = lv => KEEP_SLOTS.filter((s, i) => (lv || 1) >= KEEP_LEVELS[i]);
export const isKeepSlot = s => KEEP_SLOTS.includes(s);

/* the keepsakes: id: {name, epic (whose end gives it), what it is, its look in words, its icon colours, the power} */
export const KEEPSAKES = {
  bellrope: {name: 'The Bell-Rope of Whitecrown', epic: 'bell', what: 'A length of frayed bell-rope off the great bell on Whitecrown, knotted round the neck.', icon: ['#a83a2a', '#d8c8a0'], pw: 'k_bellrope'},
  ninthlamp: {name: 'The Lamp of the Ninth Level', epic: 'karrow', what: 'A dwarf-made miner\'s lamp of blackened brass, a small steady flame behind thick glass, hung at the belt.', icon: ['#3a3430', '#ffc860'], pw: 'k_ninthlamp'},
  glenleaf: {name: 'The Leaf of the Quiet Glade', epic: 'greenway', what: 'A ring of pale wood with one living leaf pressed under clear resin; it turns gold in winter.', icon: ['#d8c8a0', '#6aa83a'], pw: 'k_glenleaf'},
  caravanseal: {name: 'The Caravan-Master\'s Seal', epic: 'caravan', what: 'A heavy bronze signet with the lost caravan\'s house mark, worn smooth by a master\'s thumb.', icon: ['#a87a3a', '#5a3a1a'], pw: 'k_caravanseal'},
  starshard: {name: 'A Shard of the Great Star', epic: 'starfall', what: 'A splinter of glassy black star-iron on a cord, a cold blue point of light inside it.', icon: ['#262a3a', '#a2d0ff'], pw: 'k_starshard'},
  wardknot: {name: 'The Hoarfast Ward-Knot', epic: 'hoarfast', what: 'A knot of white whale-gut and ice-pale beads, rimed with frost, that never thaws.', icon: ['#e8eef4', '#7aa8c8'], pw: 'k_wardknot'}};
export const KEEP_IDS = Object.keys(KEEPSAKES);
export const keepOfEpic = epic => KEEP_IDS.find(k => KEEPSAKES[k].epic === epic) || null;

/* their powers, in the library's row ([name, callings, slot groups, kind, tied skill, [lo, hi], unit, words, chronicle,
   look]); played in sim/armouryfx.js (bellRing, leafMend, starShard, frostWard), sim/delve.js and the party's light
   (lampLight), sim/events.js and sim/pack.js (caravanSeal), sim/year.js (frostWard's roads) */
export const KEEP_POWERS = {
  k_bellrope: ['The Bell Rings', 'any', '', 'bellRing', null, [1, 1], 'n', 'Once a fight it rings, and a shaken ally steadies at once.', 'rings the Whitecrown bell for {a}', 'ring'],
  k_ninthlamp: ['The Ninth Level\'s Light', 'any', '', 'lampLight', null, [2, 2], 'n', 'In a dark or lightless dungeon the party\'s light reaches {v} tiles further, and the bearer\'s party is never ambushed.', 'holds up the lamp', 'glow'],
  k_glenleaf: ['The Quiet Glade', 'any', '', 'leafMend', null, [.08, .08], 'pc', 'Once a fight, when an ally drops under a quarter of their health, they are healed for {v} of it.', 'brings the glade\'s quiet to {a}', 'mend'],
  k_caravanseal: ['The Master\'s Seal', 'any', '', 'caravanSeal', null, [.15, .15], 'pc', 'Tolls on the road cost the Company {v} less, and its pack carries two more pieces.', 'shows the caravan-master\'s seal', 'coin'],
  k_starshard: ['The Great Star\'s Edge', 'any', '', 'starShard', null, [.15, .15], 'pc', 'Once a fight, the bearer\'s first skill strikes a master or a lieutenant {v} harder.', 'strikes with the star\'s edge', 'star'],
  k_wardknot: ['The Hoarfast Ward', 'any', '', 'frostWard', null, [.1, .1], 'pc', 'The bearer takes {v} less from frost, and winter never slows the Company on the road.', 'shrugs off the cold', 'frost']};

/* is a keepsake of this power worn by one of the Company (its road, its pack)? kind: the power's kind */
export function companyKeeps(g, kind){ const M = (g && g.company && g.company.members) || [];
  for (const n of M){ const h = g.heroes && g.heroes[n]; if (!h || !h.gear) continue; for (const s of KEEP_SLOTS){ const it = h.gear[s]; if (it && it.pw && KEEP_POWERS[it.pw.id] && KEEP_POWERS[it.pw.id][3] === kind) return true; } } return false; }
/* is this keepsake already the guild's (worn, in the stash or in the pack)? Each is one of a kind */
export function keepHeld(g, id){ for (const h of Object.values(g.heroes || {})) for (const s of KEEP_SLOTS) if (h.gear && h.gear[s] && h.gear[s].keepsake === id) return true;
  return (g.stash || []).concat((g.company && g.company.pack && g.company.pack.goods) || []).some(it => it && it.keepsake === id); }
/* a keepsake made for a hero at the epic's grade: the legendary band, one of a kind, no rolled affixes (its power is
   its worth); power: the item power the band gives at that level (sim/items.js itemPower, passed in) */
export function makeKeepsake(id, power){ const K = KEEPSAKES[id]; if (!K) return null;
  return {slot: 'keepsake', kind: 'keepsake', rar: 'leg', name: K.name, ic: 'keep_' + id, power, affixes: [], unique: null, keepsake: id, pw: {id: K.pw, v: KEEP_POWERS[K.pw][5][0]}}; }

/* the tips (view/tips.js): the slot, a locked slot, each keepsake's power */
export const KEEP_TIPS = Object.assign({
  keepsake: {title: 'Keepsakes', what: 'A keepsake is given at the end of each northern epic, one of a kind, with one small power of its own. It goes only in a keepsake slot, and nothing else does.', forWhat: 'A memento that helps a little in every fight or on every road.',
    how: 'Finish a northern epic: the hero who did most in its last fight is given its keepsake. A hero has one keepsake slot, a second from level 40 and a third from 80; tap one on the hero page to choose what goes in it, or the Steward fills an empty one.', page: 'gear'},
  keepsakeLocked: {title: 'A keepsake slot, locked', what: 'Another keepsake slot that opens when the hero reaches its level.', forWhat: 'Room for another keepsake.',
    how: 'The second opens at level 40 and the third at 80.', page: 'gear'}},
  Object.fromEntries(Object.entries(KEEP_POWERS).map(([id, P]) => ['power:' + id, {title: P[0], what: P[7].replace(/\{v\}/g, P[6] === 'pc' ? Math.round(P[5][0]*100) + '%' : String(P[5][0])), forWhat: 'A keepsake\'s power: always on while it is worn.',
    how: `Wear ${(Object.values(KEEPSAKES).find(K => K.pw === id) || {}).name || 'its keepsake'} in a keepsake slot; it comes from the end of its epic.`, page: 'gear'}])));
