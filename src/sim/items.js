/* Gear: ten slots, item power, rarity, affixes and unique powers.
   Item power sets the size of every number; rarity sets how many affixes an item rolls and whether it carries a unique
   power. Affixes come from 24 stats in 5 tiers (120 in all), pooled by slot; the tier follows the item's power. Gear makes
   heroes hit harder and last longer. It never raises acumen and never touches how a hero reads a fight. */
import { powerAt, powerCap } from './realm.js';
import { KNOWN_BASES } from './bases.js';
export const SLOTS = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket'];
const KIT = {
  knight: {weapon: ['sword', 'axe'], offhand: ['shield'], armour: 'plate'},
  ranger: {weapon: ['bow'], offhand: ['quiver'], armour: 'leather'},
  mage:   {weapon: ['staff'], offhand: ['tome'], armour: 'cloth'},
  cleric: {weapon: ['mace', 'staff'], offhand: ['shield', 'tome'], armour: 'cloth'},
  // iq-m5-066: the paladin in plate with a shield and a sword or mace; the berserker in leather with great axes and a hatchet
  paladin: {weapon: ['mace', 'sword'], offhand: ['shield'], armour: 'plate'},
  berserker: {weapon: ['axe', 'sword'], offhand: ['hatchet'], armour: 'leather'},
  // part B: the rogue with a dagger in each hand, the warlock with a staff and a grimoire, the bard with a rapier and a lute
  rogue: {weapon: ['dagger'], offhand: ['dagger'], armour: 'leather'},
  warlock: {weapon: ['staff'], offhand: ['tome'], armour: 'cloth'},
  bard: {weapon: ['sword'], offhand: ['lute'], armour: 'leather'}
};
const ARMOUR = ['helm', 'chest', 'gloves', 'boots'];
export const RARITIES = ['com', 'unc', 'rar', 'epi', 'leg', 'anc'];
const AFFIXES_BY_RARITY = {com: 0, unc: 1, rar: 2, epi: 3, leg: 3, anc: 4};
const BASE = {
  sword: ['Longsword', 'Broadsword', 'Arming Sword'], axe: ['War Axe', 'Bearded Axe'], bow: ['Longbow', 'Hunting Bow', 'Recurve'],
  staff: ['Staff', 'Rod', 'Crook'], mace: ['Mace', 'Flail'], shield: ['Shield', 'Buckler', 'Kite Shield'], quiver: ['Quiver'], tome: ['Tome', 'Grimoire'], hatchet: ['Hand Axe', 'Throwing Axe'], dagger: ['Dirk', 'Long Knife', 'Curved Dagger'], lute: ['Lute', 'Harp'],
  plate: {helm: ['Helm', 'Visor'], chest: ['Cuirass', 'Hauberk'], gloves: ['Gauntlets'], boots: ['Greaves', 'Sabatons']},
  leather: {helm: ['Hood', 'Cap'], chest: ['Jerkin', 'Brigandine'], gloves: ['Bracers', 'Gloves'], boots: ['Boots', 'Treads']},
  cloth: {helm: ['Circlet', 'Cowl'], chest: ['Robe', 'Vestment'], gloves: ['Wraps', 'Mitts'], boots: ['Slippers', 'Sandals']},
  ring: ['Ring', 'Band', 'Signet'], amulet: ['Amulet', 'Pendant', 'Talisman'], trinket: ['Bone Charm', 'Saint\'s Relic', 'Carved Die', 'Lucky Coin', 'Grave Token']
};
const ADJ = {com: ['Rusted', 'Battered', 'Cracked', 'Old'], unc: ['Iron', 'Sturdy', 'Worn', 'Plain', 'Militia'], rar: ['Ashen', 'Grave-iron', 'Bone-charm', 'Cinder', 'Sexton\'s', 'Tallow-gold', 'Gloam']};
const OF = ['the Pale Watch', 'the Drowned Moon', 'Hollowmere', 'the Sixth Dawn', 'the Ashen Court', 'Quiet Bells', 'the Low Kings'];
const ICON = {sword: 'sword', axe: 'axe', bow: 'bow', staff: 'staff', mace: 'mace', shield: 'shield', quiver: 'quiver', tome: 'tome', hatchet: 'axe', dagger: 'sword', lute: 'tome',
  helm: 'helm', chest: 'chest', gloves: 'gloves', boots: 'boots', ring: 'ring_b', amulet: 'amulet', trinket: 'trinket'};
const MULT = {com: .72, unc: .78, rar: .86, epi: .93, leg: 1.0, anc: 1.1};

/* ---------------------------------------------------------------- the 24 stats
   [label, value at tier I, how it reads]. Percentages are stored as fractions. */
export const STATS = {
  dmg:     ['Damage', .04, v => `+${pc(v)} damage`],
  aspd:    ['Attack speed', .03, v => `+${pc(v)} attack speed`],
  crit:    ['Critical chance', .015, v => `+${pc(v)} critical chance`],
  critDmg: ['Critical damage', .08, v => `+${pc(v)} critical damage`],
  boss:    ['Bane of bosses', .05, v => `+${pc(v)} damage to bosses`],
  adds:    ['Bane of servants', .06, v => `+${pc(v)} damage to lesser foes`],
  pierce:  ['Armour piercing', .04, v => `Ignores ${pc(v)} of armour`],
  leech:   ['Life steal', .01, v => `${pc(v)} of damage dealt heals you`],
  stagger: ['Opportunist', .06, v => `+${pc(v)} damage to staggered foes`],
  hp:      ['Vitality', .04, v => `+${pc(v)} maximum health`],
  armour:  ['Armour', .015, v => `+${pc(v)} armour`],
  block:   ['Block', .02, v => `${pc(v)} chance to block a melee blow`],
  thorns:  ['Thorns', .05, v => `Melee attackers take ${pc(v)} of their hit`],
  potion:  ['Draught lore', .05, v => `Potions heal ${pc(v)} more`],
  mend:    ['Mending', .04, v => `+${pc(v)} healing received`],
  heal:    ['Healing power', .05, v => `+${pc(v)} healing done`],
  ward:    ['Warding', .06, v => `Wards hold ${pc(v)} more`],
  cdr:     ['Haste', .025, v => `Abilities recover ${pc(v)} faster`],
  move:    ['Fleetness', .02, v => `+${pc(v)} movement speed`],
  save:    ['Fortitude', .6, v => `+${Math.max(1, Math.round(v))} luck resisting spells and traps`],
  spot:    ['Keen eye', .6, v => `+${Math.max(1, Math.round(v))} luck spotting traps and secrets`],
  gold:    ['Greed', .05, v => `+${pc(v)} gold found`],
  find:    ['Fortune', .04, v => `+${pc(v)} chance of finer loot`],
  search:  ['Quick hands', .06, v => `Searches ${pc(v)} faster`],
  // from onyx gems only (never rolled as affixes): damage against one monster family
  vs_undead:  ['Bane of the dead', .05, v => `+${pc(v)} damage to the undead`],
  vs_cultist: ['Bane of the cult', .05, v => `+${pc(v)} damage to cultists`],
  vs_beast:   ['Bane of beasts', .05, v => `+${pc(v)} damage to grave beasts`]
};
function pc(v){ return Math.round(v*100) + '%'; }
const TIER = [1, 1.6, 2.3, 3.1, 4, 5.2];               // tier I..V (index 1..5); the ancestral greater affix reaches past V
/* which stats each slot can roll */
const POOL = {
  weapon: ['dmg', 'aspd', 'crit', 'critDmg', 'boss', 'adds', 'pierce', 'leech', 'stagger'],
  offhand: ['block', 'armour', 'hp', 'cdr', 'ward', 'heal', 'crit', 'thorns'],
  helm: ['hp', 'armour', 'save', 'spot', 'cdr', 'mend'],
  chest: ['hp', 'armour', 'mend', 'thorns', 'potion', 'block'],
  gloves: ['aspd', 'crit', 'critDmg', 'leech', 'search', 'pierce'],
  boots: ['move', 'hp', 'armour', 'save', 'potion'],
  amulet: ['dmg', 'cdr', 'heal', 'ward', 'hp', 'gold', 'find', 'stagger'],
  ring: ['crit', 'critDmg', 'dmg', 'find', 'gold', 'leech', 'save', 'boss'],
  trinket: ['spot', 'save', 'find', 'gold', 'search', 'potion', 'move', 'adds']
};
/* what each class wants from a stat when the Steward weighs one item against another */
const WANT = {
  knight: {dmg: 1, aspd: .8, crit: .6, critDmg: .5, boss: .8, adds: .7, pierce: .6, leech: 1, stagger: .5, hp: 1.3, armour: 1.3, block: 1.2, thorns: 1, potion: .8, mend: 1, heal: 0, ward: 0, cdr: .9, move: .6, save: 1, spot: .3, gold: .3, find: .4, search: .2},
  ranger: {dmg: 1.2, aspd: 1.2, crit: 1, critDmg: .9, boss: 1, adds: .9, pierce: .9, leech: .5, stagger: .7, hp: .8, armour: .5, block: 0, thorns: .2, potion: .6, mend: .6, heal: 0, ward: 0, cdr: .9, move: .9, save: 1, spot: 1, gold: .3, find: .5, search: .5},
  mage:   {dmg: 1.3, aspd: .9, crit: 1.1, critDmg: 1, boss: 1, adds: .9, pierce: .7, leech: .4, stagger: 1.3, hp: .9, armour: .5, block: 0, thorns: .1, potion: .6, mend: .7, heal: 0, ward: 0, cdr: 1.1, move: .7, save: 1, spot: .5, gold: .3, find: .5, search: .3},
  cleric: {dmg: .4, aspd: .4, crit: .3, critDmg: .2, boss: .3, adds: .3, pierce: .2, leech: .3, stagger: .2, hp: 1, armour: .7, block: .6, thorns: .2, potion: .6, mend: .6, heal: 1.4, ward: 1.3, cdr: 1.2, move: .7, save: 1, spot: .4, gold: .3, find: .4, search: .4},
  paladin: {dmg: .8, aspd: .7, crit: .5, critDmg: .4, boss: .7, adds: .6, pierce: .5, leech: .8, stagger: .5, hp: 1.3, armour: 1.2, block: 1.1, thorns: .8, potion: .7, mend: .9, heal: 1.1, ward: .5, cdr: 1, move: .6, save: 1, spot: .3, gold: .3, find: .4, search: .2},
  rogue: {dmg: 1.3, aspd: 1.1, crit: 1.3, critDmg: 1.2, boss: .9, adds: 1, pierce: 1, leech: .8, stagger: 1, hp: .9, armour: .6, block: 0, thorns: .2, potion: .7, mend: .7, heal: 0, ward: 0, cdr: .9, move: 1, save: 1, spot: 1.2, gold: .5, find: .6, search: .8},
  warlock: {dmg: 1.3, aspd: .9, crit: 1, critDmg: 1, boss: 1, adds: .9, pierce: .7, leech: 1, stagger: 1, hp: 1, armour: .5, block: 0, thorns: .2, potion: .6, mend: .7, heal: 0, ward: .3, cdr: 1.2, move: .7, save: 1, spot: .4, gold: .3, find: .5, search: .3},
  bard: {dmg: .9, aspd: 1, crit: .8, critDmg: .7, boss: .8, adds: .8, pierce: .5, leech: .5, stagger: .6, hp: 1, armour: .7, block: 0, thorns: .2, potion: .7, mend: .8, heal: .8, ward: .5, cdr: 1.3, move: .9, save: 1, spot: .6, gold: .5, find: .6, search: .5},
  berserker: {dmg: 1.4, aspd: 1.2, crit: 1, critDmg: 1, boss: .9, adds: 1, pierce: .8, leech: 1.4, stagger: .9, hp: 1.1, armour: .7, block: 0, thorns: .6, potion: .7, mend: .8, heal: 0, ward: 0, cdr: .8, move: .8, save: .9, spot: .3, gold: .3, find: .4, search: .3}
};
/* ---------------------------------------------------------------- unique powers (legendary and ancestral) */
export const UNIQUE = {
  emberwake:  ['Emberwake', 'sword', 'Every fourth swing bursts in flame, striking everything close for half again as much.'],
  gravesplit: ['Gravesplitter', 'axe', 'Blows on lesser foes cleave into every foe beside them.'],
  whisper:    ['Whisperthorn', 'bow', 'Pinning Shot recovers 40% faster.'],
  emberheart: ['Emberheart Staff', 'staff', 'Emberlance recovers in 9 seconds instead of 14.'],
  dawnbreak:  ['Dawnbreaker', 'mace', 'Every heal also mends the allies beside its target for 40% as much.'],
  orra:       ['Wall of Saint Orra', 'shield', 'Blocks one melee blow in five outright.'],
  endless:    ['Endless Quiver', 'quiver', 'Attacks 15% faster.'],
  unwritten:  ['The Unwritten Page', 'tome', 'Spells strike critically 15% more often.'],
  crown:      ['Crown of Ruin', 'helm', 'Shrugs off harmful spells and traps a little more often, and the unluckiest near-misses count as perfect luck.'],
  mantle:     ['Mantle of Ash', 'chest', 'Burning ash and grave rot do half as much to the wearer.'],
  gauntlets:  ['Gauntlets of Ruin', 'gloves', 'Critical hits deal 2.4 times damage instead of 1.9.'],
  treads:     ['Treads of the Long Road', 'boots', 'Moves 15% faster, in a fight and out of one.'],
  sixthdawn:  ['Band of Sixth Dawn', 'ring', 'Much better at spotting traps and hidden things.'],
  hollowmere: ['Heart of Hollowmere', 'amulet', 'Once a contract, a killing blow leaves the wearer standing at 30% health.'],
  seventh:    ['Die of the Seventh Saint', 'trinket', 'Once a fight, gets a second chance to shrug off a harmful spell or trap.'],
  ravenbite:  ['Ravenbite', 'hatchet', 'Every third swing strikes twice.'],
  nightfang:  ['Nightfang', 'dagger', 'Blows from behind strike critically half again as often.'],
  silverstring: ['Silverstring', 'lute', 'Her verses reach every ally in the room and last half again as long.'],
  kingsbane:  ['Kingsbane, Oath of the «G»', 'axe', '+30% damage to bosses and lieutenants.']
};
const UNIQUE_FOR = {};
for (const [id, [, kind]] of Object.entries(UNIQUE)) if (id !== 'kingsbane') UNIQUE_FOR[kind] = id;

/* item power at dungeon level L on a given floor: the level's power, a little more per floor down, a little variation */
export function itemPower(level, floor, rar, r){ const k = powerAt(level) / 720; return Math.round((720 + floor*12) * k * MULT[rar] + r.int(-12, 12) * k); }
/* the affix tier an item of this power rolls: grade VIII gear sits at tier IV */
function tierOf(power){ return Math.max(1, Math.min(5, Math.ceil(power / 180))); }
function rollAffixes(r, slot, rar, power){
  const n = AFFIXES_BY_RARITY[rar], pool = POOL[slot === 'ring2' ? 'ring' : slot].slice(), out = [];
  const t = tierOf(power);
  for (let i = 0; i < n && pool.length; i++){
    const st = pool.splice(r.int(0, pool.length - 1), 1)[0], greater = rar === 'anc' && i === 0;
    const tier = greater ? t : Math.max(1, t - (r.chance(.35) ? 1 : 0));
    const v = STATS[st][1] * TIER[tier] * (greater ? 1.5 : 1) * (.8 + r() * .4);
    out.push({st, v: Math.round(v*1000)/1000, tier, greater});
  }
  return out;
}
/* a random item; for a slot/kind when given, otherwise anything */
export function makeItem(r, level, floor, rar, want){
  let slot = want && want.slot || r.pick(SLOTS.filter(s => s !== 'ring2')), kind;
  if (slot === 'ring2') slot = 'ring';
  if (slot === 'weapon') kind = want && want.kind || r.pick(['sword', 'axe', 'bow', 'staff', 'mace', 'dagger']);
  else if (slot === 'offhand') kind = want && want.kind || r.pick(['shield', 'quiver', 'tome', 'hatchet', 'dagger', 'lute']);
  else if (ARMOUR.includes(slot)) kind = want && want.kind || r.pick(['plate', 'leather', 'cloth']);
  else kind = slot;
  const base = ARMOUR.includes(slot) ? r.pick(BASE[kind][slot]) : r.pick(BASE[kind]);
  const key = ARMOUR.includes(slot) ? slot : kind, power = itemPower(level, floor, rar, r);
  let name, unique = null;
  if (rar === 'leg' || rar === 'anc'){ unique = UNIQUE_FOR[key]; name = UNIQUE[unique][0]; }
  else if (rar === 'epi') name = `${base} of ${r.pick(OF)}`;
  else name = `${r.pick(ADJ[rar] || ADJ.unc)} ${base}`;
  const it = {slot, kind, rar, name, ic: ICON[key], power, affixes: rollAffixes(r, slot, rar, power), unique};
  if (!unique && KNOWN_BASES.has(base)) it.base = base;      // its base, kept (iq-m5-153, sim/bases.js): its pace and trait
  return it;
}
/* the boss's own blade */
export function kingsbane(r, level){
  const power = Math.round(powerAt(level)*1.1);
  return {slot: 'weapon', kind: 'axe', rar: 'anc', name: UNIQUE.kingsbane[0], ic: 'axe', power, affixes: rollAffixes(r, 'weapon', 'anc', power), unique: 'kingsbane'};
}
/* class and level: a hero can wear gear up to the power of their level + 5 */
export function canUse(cls, it, lv){
  if (lv != null && it.power > powerCap(lv)) return false;
  const k = KIT[cls];
  if (it.slot === 'weapon') return k.weapon.includes(it.kind);
  if (it.slot === 'offhand') return k.offhand.includes(it.kind);
  if (ARMOUR.includes(it.slot)) return it.kind === k.armour;
  return true;
}
/* which hero slot an item goes into: rings fill whichever ring slot is weaker */
export function slotFor(h, it){
  if (it.slot !== 'ring') return it.slot;
  const a = h.gear.ring, b = h.gear.ring2;
  if (!a) return 'ring'; if (!b) return 'ring2';
  return score(a, h.cls) <= score(b, h.cls) ? 'ring' : 'ring2';
}
/* how much an item is worth to a class: its power, lifted by the affixes that class wants and by a unique power */
export function score(it, cls){
  if (!it) return 0;
  let s = it.power;
  const AW = globalThis.__IQ_AFFW || .1;
  for (const a of it.affixes || []) s += it.power * AW * (a.v / STATS[a.st][1]) / 3 * (WANT[cls] ? WANT[cls][a.st] : .6);
  if (it.unique) s += it.power * .15;
  for (const q of it.sockets || []) if (q) s += it.power * .03 * (q.t + 1);                    // a set gem
  return Math.round(s);
}
/* gem stats (sim/forge.js GEMS, repeated here so items.js stays self-contained) */
const GEM_ST = {ruby: 'dmg', sapphire: 'armour', emerald: 'hp', topaz: 'crit'}, GEM_V = {ruby: [.03, .06, .10], sapphire: [.015, .03, .05], emerald: [.04, .08, .13], topaz: [.012, .025, .04], onyx: [.05, .10, .16]};
/* everything a hero's gear adds up to */
export function gearStats(h){
  const st = {}; for (const k in STATS) st[k] = 0; const uq = new Set();
  for (const slot of SLOTS){ const it = h.gear[slot]; if (!it) continue;
    for (const a of it.affixes || []) st[a.st] += a.v;
    for (const q of it.sockets || []) if (q) st[GEM_ST[q.k] || 'vs_' + q.fam] += GEM_V[q.k][q.t];      // gems set at the forge
    if (it.unique) uq.add(it.unique); }
  st.save = Math.min(2, Math.round(st.save)); st.spot = Math.min(3, Math.round(st.spot));   // gear can tip a roll, never decide it
  return {st, uq};
}
/* a starting kit for a hero: common and uncommon pieces around their level */
export function starterKit(r, cls, level){
  const k = KIT[cls], g = {};
  for (const slot of SLOTS){
    const want = {slot, kind: slot === 'weapon' ? k.weapon[0] : slot === 'offhand' ? k.offhand[0] : ARMOUR.includes(slot) ? k.armour : slot === 'ring2' ? 'ring' : slot};
    g[slot] = makeItem(r, level, 0, r.chance(.4) ? 'unc' : 'com', want);
  }
  return g;
}
/* the party's real strength from gear, affixes and unique powers included: what bosses scale to */
export function kitValue(h){ let s = 0; for (const slot of SLOTS) s += score(h.gear[slot], h.cls); return s / SLOTS.length; }
export function gearScore(h){ let s = 0; for (const slot of SLOTS) s += h.gear[slot] ? h.gear[slot].power : 0; return s / SLOTS.length; }
/* what an item fetches at market, and what salvaging it gives */
const VALUE = {com: .25, unc: .5, rar: 1.1, epi: 2.4, leg: 6, anc: 14};
export function sellPrice(it){ return Math.max(1, Math.round(it.power * VALUE[it.rar] * .25)); }
export function salvageYield(it){
  return {com: {scrap: 2}, unc: {scrap: 3}, rar: {scrap: 3, dust: 2}, epi: {dust: 4, essence: 1}, leg: {essence: 3, ember: 1}, anc: {essence: 5, ember: 3}}[it.rar];
}
export const MATERIALS = {scrap: 'Iron scrap', dust: 'Arcane dust', essence: 'Grave essence', ember: 'Ember shard'};
export function affixText(a){ return STATS[a.st][2](a.v); }
export { KIT, ARMOUR };
