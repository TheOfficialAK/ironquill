/* Weapons that differ (iq-m5-158, the equipment spec's decision 2A, signed off 7 Nov: "a weapon's base sets its pace and
   gives it one small trait"). A piece's base (Dirk, War Axe, Longbow...) sets how often its wielder strikes and one
   small trait; the blow's size follows the pace, so damage a second is the same across a calling's bases before the
   traits, and the traits are kept small enough that no base sits more than about 5% from another on one foe (held by
   tools/police/gearG1.mjs). Armour kinds (plate, leather, cloth) give a small trait by the body piece. Shields give one
   by their base. The base is the piece's own (it.base, from iq-m5-158) or read from its name (older pieces carry it in
   their name; a unique takes the base its own art draws). Read by sim/run.js (the fight), the item card
   (view/itemcard.js) and the rig's blow timings (view/rig.js). No dice here: everything is a table. */

/* pace: how long a blow takes against the calling's own rate (the blow's size follows it) */
export const PACE = {vfast: .72, fast: .86, steady: 1, slow: 1.2};
export const PACE_WORD = {vfast: 'Very fast', fast: 'Fast', steady: 'Steady', slow: 'Slow'};
/* each base: its kind, its pace (weapon hand only) and its trait {id, words}. The values are in BASE_TUNE */
export const BASES = {
  'Dirk':          {kind: 'dagger', pace: 'vfast', trait: 'keen'},
  'Curved Dagger': {kind: 'dagger', pace: 'vfast', trait: 'bleed'},
  'Long Knife':    {kind: 'dagger', pace: 'vfast', trait: 'behind'},
  'Arming Sword':  {kind: 'sword', pace: 'fast', trait: 'arming'},
  'Broadsword':    {kind: 'sword', pace: 'steady', trait: 'clip'},
  'Longsword':     {kind: 'sword', pace: 'steady', trait: 'reach'},
  'Mace':          {kind: 'mace', pace: 'slow', trait: 'stagger'},
  'Flail':         {kind: 'mace', pace: 'slow', trait: 'flail'},
  'War Axe':       {kind: 'axe', pace: 'slow', trait: 'lts'},
  'Bearded Axe':   {kind: 'axe', pace: 'slow', trait: 'hook'},
  'Hand Axe':      {kind: 'hatchet', pace: 'fast', trait: 'chop'},
  'Throwing Axe':  {kind: 'hatchet', pace: 'fast', trait: 'throw'},
  'Longbow':       {kind: 'bow', pace: 'slow', trait: 'far'},
  'Hunting Bow':   {kind: 'bow', pace: 'steady', trait: 'hunt'},
  'Recurve':       {kind: 'bow', pace: 'fast', trait: 'kite'},
  'Staff':         {kind: 'staff', pace: 'steady', trait: 'wide'},
  'Rod':           {kind: 'staff', pace: 'fast', trait: 'quick'},
  'Crook':         {kind: 'staff', pace: 'steady', trait: 'crook'},
  'Shield':        {kind: 'shield', trait: 'block'},
  'Buckler':       {kind: 'shield', trait: 'counter'},
  'Kite Shield':   {kind: 'shield', trait: 'kite_sh'},
  // the off hand's other pieces (iq-m5-170, the user, 8 Nov: "all as proposed"): each a small trait of its own
  'Quiver':        {kind: 'quiver', trait: 'nock'},
  'Tome':          {kind: 'tome', trait: 'lore'},
  'Grimoire':      {kind: 'tome', trait: 'dark'},
  'Lute':          {kind: 'lute', trait: 'lute'},
  'Harp':          {kind: 'lute', trait: 'harp'},
  // the south's seventeen more (iq-m5-353, the Armoury Plan's G18): each its own outline, pace and small trait, inside the 5%
  'Falchion':      {kind: 'sword', pace: 'steady', trait: 'falchion'},
  'Sabre':         {kind: 'sword', pace: 'fast', trait: 'sabre'},
  'Estoc':         {kind: 'sword', pace: 'steady', trait: 'estoc'},
  'Stiletto':      {kind: 'dagger', pace: 'vfast', trait: 'stiletto'},
  'Cleaver':       {kind: 'dagger', pace: 'fast', trait: 'cleaver'},
  'Dane Axe':      {kind: 'axe', pace: 'slow', trait: 'dane'},
  'War Pick':      {kind: 'mace', pace: 'slow', trait: 'pick'},
  'War Hammer':    {kind: 'mace', pace: 'slow', trait: 'hammer'},
  'Morning Star':  {kind: 'mace', pace: 'steady', trait: 'mstar'},
  'Short Bow':     {kind: 'bow', pace: 'fast', trait: 'shortbow'},
  'Wand':          {kind: 'staff', pace: 'fast', trait: 'wand'},
  'Round Shield':  {kind: 'shield', trait: 'round'},
  'Tower Shield':  {kind: 'shield', trait: 'tower'},
  'Targe':         {kind: 'shield', trait: 'targe'},
  'Hip Quiver':    {kind: 'quiver', trait: 'hip'},
  'Scroll Case':   {kind: 'tome', trait: 'scroll'},
  'Fiddle':        {kind: 'lute', trait: 'fiddle'},
  // the north's eight (the Armoury Plan's G19, M6.11d): found only in the north (sim/items.js NORTH_BASE), inside the 5%
  'Seax':          {kind: 'dagger', pace: 'fast', trait: 'seax'},
  'Ice Axe':       {kind: 'axe', pace: 'steady', trait: 'iceaxe'},
  'Whalebone Club': {kind: 'mace', pace: 'slow', trait: 'whale'},
  'Sledge Maul':   {kind: 'mace', pace: 'slow', trait: 'sledge'},
  'Horn Bow':      {kind: 'bow', pace: 'fast', trait: 'hornbow'},
  'Harpoon':       {kind: 'hatchet', pace: 'fast', trait: 'harpoon'},
  'Rune-Staff':    {kind: 'staff', pace: 'steady', trait: 'runestaff'},
  'Frame Drum':    {kind: 'lute', trait: 'drum'}
};
/* a dagger in the off hand parries, whatever its base (its own trait is the weapon hand's) */
export const OFF_DAGGER = 'parry';
/* the traits' numbers (small on purpose: within about 5% of damage a second on one foe) */
export const BASE_TUNE = {keen: .05, arming: .04, bleed: .05, behind: .1, clip: .2, clipR: 1.3, reach: .5, stagger: .08, staggerT: .4, flail: .5, lts: .1,
  hook: .25, hookT: .8, hookK: .6, throw: 1, throwCD: 20, far: 2, hunt: .1, kite: .05, wide: 1.2, quick: .05, crook: .05,
  block: .04, counter: .5, kite_sh: .15, plate: .03, leather: .04, cloth: .04,
  chop: .03, nock: .03, lore: .03, dark: .03, lute: .04, harp: .05, parry: .04,
  falchion: .05, sabre: .03, estoc: .05, stiletto: .05, cleaver: .06, dane: .05, pick: .07, hammer: .08, mstar: .08, shortbow: .04, wand: .03, round: .04, tower: .03, targe: .05, hip: .02, scroll: .04, fiddle: .03,
  seax: .04, iceaxe: .04, whale: .06, sledge: .08, hornbow: .03, harpoon: .04, runestaff: .04, drum: .02};
/* the words of each trait, for the card and the tips (plain English; numbers tinted where they are drawn) */
export const TRAIT_WORDS = {
  keen: '+5% critical chance', arming: '+4% critical chance', bleed: 'Blows open a bleed for a twentieth more over 4 seconds',
  behind: '+10% damage from behind', clip: 'Each blow clips a foe beside the target for a fifth of it', reach: 'Strikes from half a pace further',
  stagger: 'Flanged head: now and then staggers a lesser foe', flail: 'Around the shield: a foe blocks it half as often',
  lts: '+10% damage to lieutenants', hook: 'Hooks a foe now and then, slowing it a moment', throw: 'Thrown at a foe out of reach, once in a while',
  far: 'Shoots from two paces further', hunt: '+10% damage to grave beasts', kite: '+5% attack speed while keeping a foe at bay',
  wide: 'Spells strike a little wider', quick: 'Skills recover 5% faster', crook: '+5% healing done',
  block: '+4% chance to block a melee blow', counter: 'Strikes back after a block, for half a blow', kite_sh: 'Takes 15% less from arrows and bolts',
  plate: 'Plate: takes 3% less from blows', leather: 'Leather: moves 4% faster', cloth: 'Cloth: skills recover 4% faster',
  chop: '+3% damage from the second blade', nock: '+3% attack speed', lore: 'Skills recover 3% faster', dark: '+3% critical chance',
  lute: 'Skills recover 4% faster', harp: '+5% healing done', parry: 'Turns aside 4% of melee blows',
  falchion: '+5% damage to lesser foes', sabre: '+3% attack speed', estoc: 'Its point finds the gaps: 5% of armour pierced', stiletto: 'A needle point: 5% of armour pierced',
  cleaver: '+6% damage to a staggered foe', dane: '+5% damage to masters and lieutenants', pick: 'Its spike punches through: 7% of armour pierced', hammer: '+8% damage to a staggered foe',
  mstar: 'Spiked head: +8% critical harm', shortbow: 'Light to carry: moves 4% faster', wand: '+3% critical chance', round: '+4% health', tower: '+3% armour',
  targe: 'Spiked boss: sends 5% of a melee blow back', hip: '+2% critical chance', scroll: '+4% stronger wards', fiddle: '+3% damage',
  seax: 'Its broken-back point: 4% of armour pierced', iceaxe: 'Its pick finds a hold: +4% critical chance', whale: '+6% damage to a staggered foe',
  sledge: 'Crushing weight: +8% critical harm', hornbow: 'Snaps back fast: +3% attack speed', harpoon: 'Barbed: +4% damage to lesser foes',
  runestaff: '+4% stronger wards', drum: 'Keeps the beat: +2% attack speed'};
export const TRAIT_NAME = {keen: 'Keen point', arming: 'Quick blade', bleed: 'Curved edge', behind: 'Long reach in close', clip: 'Broad blade', reach: 'Reach',
  stagger: 'Flanged head', flail: 'Around the shield', lts: 'Heavy head', hook: 'Bearded hook', throw: 'Thrown', far: 'Long draw', hunt: 'Hunter\'s bow',
  kite: 'Light draw', wide: 'Broad head', quick: 'Quick rod', crook: 'Shepherd\'s crook', block: 'Full shield', counter: 'Buckler', kite_sh: 'Kite shield',
  plate: 'Plate', leather: 'Leather', cloth: 'Cloth', chop: 'Second blade', nock: 'Quick nock', lore: 'Well read', dark: 'Dark pages',
  lute: 'Lute', harp: 'Harp', parry: 'Parrying blade',
  falchion: 'Chopping blade', sabre: 'Light blade', estoc: 'Thrusting point', stiletto: 'Needle point', cleaver: 'Heavy edge', dane: 'Long-hafted head', pick: 'Spiked pick', hammer: 'Hammer face',
  mstar: 'Spiked head', shortbow: 'Short bow', wand: 'Wand', round: 'Round shield', tower: 'Tower shield', targe: 'Targe', hip: 'Hip quiver', scroll: 'Scroll case', fiddle: 'Fiddle',
  seax: 'Broken-back point', iceaxe: 'Ice pick', whale: 'Whalebone weight', sledge: 'Forged block', hornbow: 'Horn limbs', harpoon: 'Barbed head', runestaff: 'Cut runes', drum: 'Frame drum'};
/* a unique's own base (its art), and a base for kinds whose pieces never name one */
const UNIQUE_BASE = {emberwake: 'Longsword', gravesplit: 'War Axe', whisper: 'Recurve', emberheart: 'Staff', dawnbreak: 'Mace', orra: 'Shield', ravenbite: 'Hand Axe', nightfang: 'Dirk', kingsbane: 'War Axe', endless: 'Quiver', unwritten: 'Tome', silverstring: 'Lute'};
const NAMES = Object.keys(BASES).sort((a, b) => b.length - a.length);      // the longest first ("Hand Axe" before "Axe")
/* the base of a piece: its own, its unique's, else read from its name; null for pieces without one (rings, tomes...) */
export function baseOf(it){
  if (!it) return null;
  if (it.unique) return UNIQUE_BASE[it.unique] || (it.base && BASES[it.base] ? it.base : null);      // (a unique keeps the base its own art draws; the south's new ones the base they were rolled on, iq-m5-353)
  if (it.base && BASES[it.base]) return it.base;
  const n = it.bn || it.name || ''; for (const b of NAMES) if (n.includes(b) && BASES[b].kind === it.kind) return b;
  return null;
}
/* the pace of a hero's weapon hand: a multiplier on the calling's rate and the blow (1 for none) */
export function paceOf(gear){ const b = baseOf(gear && gear.weapon), B = b && BASES[b]; return B && B.pace ? PACE[B.pace] : 1; }
export function paceWord(it){ const b = baseOf(it), B = b && BASES[b]; return B && B.pace && it.slot === 'weapon' ? PACE_WORD[B.pace] : null; }
/* the trait a piece gives where it is worn (weapon traits in the weapon hand, shields' in the off hand, armour's from the body piece) */
export function traitOf(it, slot){
  if (!it) return null; const s = slot || it.slot;
  if (s === 'chest' && ['plate', 'leather', 'cloth'].includes(it.kind)) return it.kind;
  const b = baseOf(it), B = b && BASES[b]; if (!B || !B.trait) return null;
  if (s === 'weapon' && B.kind !== 'shield' && B.kind !== 'hatchet') return B.trait;
  if (s === 'offhand' && B.kind === 'dagger') return OFF_DAGGER;      // (a dagger in the off hand parries, iq-m5-170)
  if (s === 'offhand' && ['shield', 'hatchet', 'quiver', 'tome', 'lute'].includes(B.kind)) return B.trait;
  return null;
}
/* every trait a hero's gear gives, as {id: value} (sim/run.js reads it once a refresh as h.bt) */
export function gearTraits(gear){
  const out = {}; if (!gear) return out;
  for (const s of ['weapon', 'offhand', 'chest']){ const t = traitOf(gear[s], s); if (t) out[t] = BASE_TUNE[t]; }
  out.pace = paceOf(gear);
  return out;
}
/* the traits that are plain stats, added to a hero's gear stats where the fight reads them (sim/run.js refresh, the card) */
export function addTraitStats(st, bt){
  if (!bt) return st;
  if (bt.quick) st.cdr = (st.cdr || 0) + bt.quick; if (bt.cloth) st.cdr = (st.cdr || 0) + bt.cloth;
  if (bt.crook) st.heal = (st.heal || 0) + bt.crook; if (bt.block) st.block = (st.block || 0) + bt.block; if (bt.leather) st.move = (st.move || 0) + bt.leather;
  if (bt.chop) st.dmg = (st.dmg || 0) + bt.chop; if (bt.nock) st.aspd = (st.aspd || 0) + bt.nock; if (bt.lore) st.cdr = (st.cdr || 0) + bt.lore; if (bt.dark) st.crit = (st.crit || 0) + bt.dark;
  const add = (k, v) => { if (v) st[k] = (st[k] || 0) + v; };      // the south's new bases (iq-m5-353, G18)
  add('adds', bt.falchion); add('aspd', bt.sabre); add('pierce', bt.estoc); add('pierce', bt.stiletto); add('stagger', bt.cleaver); add('boss', bt.dane); add('pierce', bt.pick); add('stagger', bt.hammer);
  add('critDmg', bt.mstar); add('move', bt.shortbow); add('crit', bt.wand); add('hp', bt.round); add('armour', bt.tower); add('thorns', bt.targe); add('crit', bt.hip); add('ward', bt.scroll); add('dmg', bt.fiddle);
  add('pierce', bt.seax); add('crit', bt.iceaxe); add('stagger', bt.whale); add('critDmg', bt.sledge); add('aspd', bt.hornbow); add('adds', bt.harpoon); add('ward', bt.runestaff); add('aspd', bt.drum);      // the north's (G19)
  if (bt.lute) st.cdr = (st.cdr || 0) + bt.lute; if (bt.harp) st.heal = (st.heal || 0) + bt.harp; if (bt.parry) st.block = (st.block || 0) + bt.parry;      // the off hand's pieces (iq-m5-170)
  return st;
}
/* a new piece's base, kept on it (sim/items.js makeItem): never a die rolled, so nothing that follows changes */
export const KNOWN_BASES = new Set(Object.keys(BASES));
