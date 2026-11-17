/* Hero stats (M6.6; the M6 design's Part 6, choice 22A, signed off 13 Nov; the details of 15 Nov h1 A and h2 A).
   Strength, Dexterity, Intellect, Will and Vitality on the hero page, worked out from the calling, the level, the gear and
   the drilling, never rolled. They read only in the checks (h1 A): puzzles (a strong hero forces bars and turns statues,
   a wise one reads runes and riddles), saving throws (Will and Vitality), the check of nerve (Will), spotting traps and
   ambushes (Dexterity), forcing a barred way when the progress watchdog's strongest breaks it (Strength), and carrying the
   wounded (Strength). Damage, toughness and healing stay as the item card works them out.
   Gear's share (h2 A) comes from what a piece already is, with no new rolls: heavy armour some Strength and Vitality,
   light leather Dexterity, a tome, staff or grimoire Intellect, a mace, amulet or charm (holy or relic-touched) Will,
   a bow or dagger Dexterity, a sword or axe Strength. Shown in plain words, never as dice. */
export const STATS = ['str', 'dex', 'int', 'wil', 'vit'];
export const STAT_NAME = {str: 'Strength', dex: 'Dexterity', int: 'Intellect', wil: 'Will', vit: 'Vitality'};
/* each calling's base and its two prime stats (they grow a point every ten levels, the rest every twenty) */
export const BASE = {
  knight:    {str: 12, dex: 9,  int: 8,  wil: 10, vit: 13, prime: ['str', 'vit']},
  paladin:   {str: 12, dex: 8,  int: 9,  wil: 12, vit: 12, prime: ['str', 'wil']},
  berserker: {str: 14, dex: 10, int: 7,  wil: 9,  vit: 12, prime: ['str', 'vit']},
  ranger:    {str: 10, dex: 14, int: 10, wil: 9,  vit: 10, prime: ['dex', 'int']},
  rogue:     {str: 9,  dex: 15, int: 11, wil: 9,  vit: 9,  prime: ['dex', 'int']},
  mage:      {str: 7,  dex: 10, int: 15, wil: 12, vit: 8,  prime: ['int', 'wil']},
  warlock:   {str: 8,  dex: 10, int: 14, wil: 13, vit: 9,  prime: ['int', 'wil']},
  cleric:    {str: 9,  dex: 9,  int: 12, wil: 15, vit: 10, prime: ['wil', 'vit']},
  bard:      {str: 8,  dex: 12, int: 12, wil: 12, vit: 9,  prime: ['dex', 'wil']}};
const GEAR = {plate: ['str', 'vit'], leather: ['dex'], tome: ['int'], staff: ['int'], grimoire: ['int'], mace: ['wil'], amulet: ['wil'], trinket: ['wil'], bow: ['dex'], dagger: ['dex'], quiver: ['dex'], sword: ['str'], axe: ['str'], hatchet: ['str'], shield: ['vit']};
export const TUNE = {gearCap: 4, drill: 8, mod: 4, modLo: -1, modHi: 3};
/* a hero's five stats: {str, dex, int, wil, vit}; h is a hero of the guild or of a run (cls, lv, gear, drilled) */
export function statsOf(h){
  const B = BASE[h && h.cls] || BASE.knight, lv = (h && h.lv) || 1, out = {}, from = {};
  for (const k of STATS){ out[k] = B[k] + Math.floor(lv/(B.prime.includes(k) ? 10 : 20)); from[k] = 0; }
  for (const it of Object.values((h && h.gear) || {})){ if (!it) continue; const S = GEAR[it.kind] || GEAR[it.slot]; if (!S) continue; for (const k of S) from[k] += it.rar === 'anc' || it.rar === 'leg' ? 2 : 1; }
  for (const k of STATS) out[k] += Math.min(TUNE.gearCap, from[k]);
  const d = Math.floor(((h && h.drilled) || 0)/TUNE.drill); out.str += d; out.dex += d; out.vit += d;
  return out;
}
/* a stat's weight in a check: a point or two for a strong one, a point off for a weak one, against what is usual at the
   hero's level (so the checks as a whole are no easier than before: a calling's best stats help, its worst cost a little) */
export const usualAt = lv => 11 + (lv || 1)/14;
export const statMod = (v, lv) => Math.max(TUNE.modLo, Math.min(TUNE.modHi, Math.round((v - usualAt(lv))/TUNE.mod)));
/* the puzzles' stat by kind (sim/puzzles.js; the default Intellect) */
export const PUZZLE_STAT = {runes: 'int', riddle: 'int', levers: 'int', cairns: 'int', lampscript: 'int', lightwell: 'int', seal: 'wil', relight: 'wil', singing: 'wil',
  plates: 'dex', key: 'dex', bridge: 'dex', snowbridge: 'dex', icecross: 'dex', bars: 'str', statues: 'str', cagelift: 'str', roots: 'str', bellwheel: 'str', flood: 'vit'};
/* what a check reads (sim/run.js check): save (the better of Will and Vitality), spot (Dexterity), puzzle (by kind) */
export function checkBonus(h, kind, sub){ if (!h || !h.cls) return 0; const S = statsOf(h), L = h.lv || 1;
  if (kind === 'save') return statMod(Math.max(S.wil, S.vit), L); if (kind === 'spot') return statMod(S.dex, L);
  if (kind === 'puzzle') return statMod(S[PUZZLE_STAT[sub] || 'int'], L); if (kind === 'nerve') return statMod(S.wil, L); return 0; }
/* how much faster a strong hero breaks a barred way or carries the wounded (1 = as before; a little either way) */
export const strengthK = h => h && h.cls ? 1 + .04*statMod(statsOf(h).str, h.lv) : 1;
/* the hero page's words for a stat */
export const statWord = v => v >= 18 ? 'Mighty' : v >= 15 ? 'Strong' : v >= 12 ? 'Good' : v >= 9 ? 'Fair' : 'Weak';
export const STAT_TIPS = {
  heroStats: {title: 'Hero stats', what: 'Strength, Dexterity, Intellect, Will and Vitality: how strong, quick, learned, steady and hardy a hero is, from their calling, level, gear and drilling.', forWhat: 'They tip the odds when it counts: forcing bars, reading runes and riddles, spotting traps, shrugging off a curse or poison, holding firm at the edge and carrying the wounded.', how: 'They grow with levels (a calling\'s two best stats faster), with gear by what it is (heavy armour, leather, a tome or staff, a holy piece) and with drilling at a town\'s training yard. Never rolled, never lost.', page: 'herostats'}};
for (const k of STATS) STAT_TIPS['stat:' + k] = {title: STAT_NAME[k], what: ({str: 'How strong a hero is.', dex: 'How quick and sure of hand and eye.', int: 'How learned and sharp.', wil: 'How steady of mind and faith.', vit: 'How hardy in body.'})[k],
  forWhat: ({str: 'Forcing bars and turning statues, breaking a barred way, carrying the wounded.', dex: 'Spotting traps and ambushes, pressure plates, lost keys, bridges.', int: 'Runes, riddles and levers.', wil: 'Warded seals, shrugging off curses, and holding firm when stress runs high.', vit: 'Shrugging off poison and the like, and wading flooded ways.'})[k],
  how: ({str: 'Grows with levels (fastest for knights, paladins and berserkers), heavy armour, swords and axes, and drilling.', dex: 'Grows with levels (fastest for rangers, rogues and bards), leather, bows and daggers, and drilling.', int: 'Grows with levels (fastest for mages, warlocks, rangers and rogues) and a tome, staff or grimoire.', wil: 'Grows with levels (fastest for clerics, paladins, mages, warlocks and bards) and a mace, amulet or charm.', vit: 'Grows with levels (fastest for knights, berserkers and clerics), heavy armour, a shield and drilling.'})[k], page: 'herostats'};
