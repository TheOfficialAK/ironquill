/* Gear: ten slots, item power, rarity, affixes and unique powers.
   Item power sets the size of every number; rarity sets how many affixes an item rolls and whether it carries a unique
   power. Affixes come from 24 stats in 5 tiers (120 in all), pooled by slot; the tier follows the item's power. Gear makes
   heroes hit harder and last longer. It never raises acumen and never touches how a hero reads a fight. */
import * as NF from './numfmt.js';
import { rng } from './rng.js';
import { powerAt, powerCap, RANK_K } from './realm.js';
import { KNOWN_BASES } from './bases.js';
import { SETS, setPowerV, setWakes } from './setdata.js';
import { UNIQUES, UQ_BASE, UQ_REGION, UQ_SLOT } from './uniquedata.js';
import { deriveType, northType } from './armourtype.js';
import { POWERS, POW_ANC, UNIQUE_SHARE, powersFor, powerFits, powerFor, altsOf, setPowerFor, powerText, powerValue, rangeWords } from './powers.js';
import { PRIZES as BEAST_PRIZES } from './beastdata.js';
import { KEEP_SLOTS, keepSlotsFor } from './keepsakes.js';      // the keepsake slots (R8 G24): their own, beside the ten
export { KEEP_SLOTS };
export const ALL_SLOTS = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket'].concat(KEEP_SLOTS);      // the ten and the keepsakes: where a hero's whole gear is walked      // a great beast's prize with a power of its own (iq-m5-337e)
const BEAST_UQ = Object.fromEntries(Object.entries(BEAST_PRIZES).filter(([, P]) => P.uq).map(([k, P]) => [k, P.uq]));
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
export const RARITIES = ['com', 'unc', 'rar', 'epi', 'exa', 'leg', 'anc'];
/* the bonuses a piece of each rank carries (453): one more a rank up to Exalted's four; a legendary has its power on top, an
   ancestral a fifth and the power at its stronger strength */
export const AFFIXES_BY_RARITY = {com: 0, unc: 1, rar: 2, epi: 3, exa: 4, leg: 4, anc: 5};
const BASE = {
  sword: ['Longsword', 'Broadsword', 'Arming Sword', 'Falchion', 'Sabre', 'Estoc'], axe: ['War Axe', 'Bearded Axe', 'Dane Axe'], bow: ['Longbow', 'Hunting Bow', 'Recurve', 'Short Bow'],
  staff: ['Staff', 'Rod', 'Crook', 'Wand'], mace: ['Mace', 'Flail', 'War Pick', 'War Hammer', 'Morning Star'], shield: ['Shield', 'Buckler', 'Kite Shield', 'Round Shield', 'Tower Shield', 'Targe'], quiver: ['Quiver', 'Hip Quiver'], tome: ['Tome', 'Grimoire', 'Scroll Case'], hatchet: ['Hand Axe', 'Throwing Axe'], dagger: ['Dirk', 'Long Knife', 'Curved Dagger', 'Stiletto', 'Cleaver'], lute: ['Lute', 'Harp', 'Fiddle'],      /* (the south's new bases, iq-m5-353, G18) */
  plate: {helm: ['Helm', 'Visor'], chest: ['Cuirass', 'Hauberk'], gloves: ['Gauntlets'], boots: ['Greaves', 'Sabatons']},
  leather: {helm: ['Hood', 'Cap'], chest: ['Jerkin', 'Brigandine'], gloves: ['Bracers', 'Gloves'], boots: ['Boots', 'Treads']},
  cloth: {helm: ['Circlet', 'Cowl'], chest: ['Robe', 'Vestment'], gloves: ['Wraps', 'Mitts'], boots: ['Slippers', 'Sandals']},
  ring: ['Ring', 'Band', 'Signet'], amulet: ['Amulet', 'Pendant', 'Talisman'], trinket: ['Bone Charm', 'Saint\'s Relic', 'Carved Die', 'Lucky Coin', 'Grave Token']
};
/* the north's own bases (the Armoury Plan's G19): in the pool only for a piece found or bought in a northern region */
export const NORTH_BASE = {dagger: ['Seax'], axe: ['Ice Axe'], mace: ['Whalebone Club', 'Sledge Maul'], bow: ['Horn Bow'], hatchet: ['Harpoon'], staff: ['Rune-Staff'], lute: ['Frame Drum']};
export const NORTH_REGIONS = new Set(['fells', 'rimefields', 'deepweald', 'shatter', 'hoarfast', 'skerry']);
const ADJ = {com: ['Rusted', 'Battered', 'Cracked', 'Old'], unc: ['Iron', 'Sturdy', 'Worn', 'Plain', 'Militia'], rar: ['Ashen', 'Grave-iron', 'Bone-charm', 'Cinder', 'Sexton\'s', 'Tallow-gold', 'Gloam']};
const OF = ['the Pale Watch', 'the Drowned Moon', 'Hollowmere', 'the Sixth Dawn', 'the Ashen Court', 'Quiet Bells', 'the Low Kings'];
const ICON = {sword: 'sword', axe: 'axe', bow: 'bow', staff: 'staff', mace: 'mace', shield: 'shield', quiver: 'quiver', tome: 'tome', hatchet: 'axe', dagger: 'sword', lute: 'tome',
  helm: 'helm', chest: 'chest', gloves: 'gloves', boots: 'boots', ring: 'ring_b', amulet: 'amulet', trinket: 'trinket'};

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
  cdr:     ['Haste', .025, v => `Skills and instincts recover ${pc(v)} faster`],
  move:    ['Fleetness', .02, v => `+${pc(v)} movement speed`],
  save:    ['Fortitude', .6, v => `+${Math.max(1, Math.round(v))} luck resisting spells and traps`],
  spot:    ['Keen eye', .6, v => `+${Math.max(1, Math.round(v))} luck spotting traps and secrets`],
  gold:    ['Greed', .05, v => `+${pc(v)} gold found`],
  find:    ['Fortune', .04, v => `+${pc(v)} chance of finer loot`],
  search:  ['Quick hands', .06, v => `Searches ${pc(v)} faster`],
  // the ten that act in the fight and show when they do (iq-m5-170, the equipment spec's 4A): at the same tier values
  finisher: ['Finisher', .06, v => `+${pc(v)} damage to foes below a third of their health`],
  close:   ['Close quarters', .04, v => `+${pc(v)} damage to foes within two paces`],
  far:     ['Far shot', .045, v => `+${pc(v)} damage to foes over four paces away`],
  bleed:   ['Bleeding blows', .04, v => `${pc(v)} chance a blow opens a bleed for half of it over 4 seconds`],
  sear:    ['Searing blows', .04, v => `${pc(v)} chance a blow sets the foe burning for two fifths of it`],
  chill:   ['Chilling blows', .05, v => `${pc(v)} chance a blow chills the foe, slowing it a moment`],
  skill:   ['Skill-tied', .07, v => `One skill recovers ${pc(v)} faster`],
  shoulder: ['Shoulder to shoulder', .02, v => `Takes ${pc(v)} less while an ally stands beside them`],
  wind:    ['Second wind', .06, v => `Once a fight, below 30% health, heals ${pc(v)} of it over 3 seconds`],
  sworn:   ['Sworn company', .045, v => `+${pc(v)} damage while two or more of the party stand with them`],
  road:    ['Road-hardened', .06, v => `Their gear wears ${pc(v)} slower`],
  // from onyx gems only (never rolled as affixes): damage against one monster family
  vs_undead:  ['Bane of the dead', .05, v => `+${pc(v)} damage to the undead`],
  vs_cultist: ['Bane of the cult', .05, v => `+${pc(v)} damage to cultists`],
  vs_beast:   ['Bane of beasts', .05, v => `+${pc(v)} damage to grave beasts`]
};
/* a percentage: small values keep one decimal (1.6%, not 2%: the spec's 4A), larger ones are whole */
/* a number for the player: whole, or one decimal under 10 (the card's rule, iq-m5-203) */
export function num(v){ return NF.num(v); }      // (one formatter for every number, sim/numfmt.js, iq-m5-215)
/* a fit's gain in words, as the card reads it (iq-m5-203: never a raw share like +0.0299): " (+3% damage a second)" */
export const MAINW = {dps: 'damage a second', tough: 'toughness', hps: 'healing a second'};
export function gainText(F){ if (!F) return ''; const k = F.main, v = k ? F.ch[k] : F.gain; if (!(v > 0)) return ''; return ` (+${pc(v)}${k ? ' ' + MAINW[k] : ' better'})`; }
export function pc(v){ return NF.pct(v); }
const TIER = [1, 1.6, 2.3, 3.1, 4, 5.2];               // tier I..V (index 1..5); the ancestral greater affix reaches past V
/* which stats each slot can roll */
export const POOL = {
  weapon: ['dmg', 'aspd', 'crit', 'critDmg', 'boss', 'adds', 'pierce', 'leech', 'stagger', 'finisher', 'close', 'far', 'bleed', 'sear', 'chill'],
  offhand: ['block', 'armour', 'hp', 'cdr', 'ward', 'heal', 'crit', 'thorns', 'skill'],
  helm: ['hp', 'armour', 'save', 'spot', 'cdr', 'mend', 'skill'],
  chest: ['hp', 'armour', 'mend', 'thorns', 'potion', 'block', 'close', 'shoulder', 'wind'],
  gloves: ['aspd', 'crit', 'critDmg', 'leech', 'search', 'pierce', 'finisher', 'far', 'road'],
  boots: ['move', 'hp', 'armour', 'save', 'potion', 'shoulder', 'road'],
  amulet: ['dmg', 'cdr', 'heal', 'ward', 'hp', 'gold', 'find', 'stagger', 'sear', 'chill', 'skill', 'wind'],
  ring: ['crit', 'critDmg', 'dmg', 'find', 'gold', 'leech', 'save', 'boss', 'bleed', 'sworn'],
  trinket: ['spot', 'save', 'find', 'gold', 'search', 'potion', 'move', 'adds', 'sworn']
};
/* the new affixes (iq-m5-170): the ten that act in the fight */
export const FIGHT_AFFIXES = ['finisher', 'close', 'far', 'bleed', 'sear', 'chill', 'skill', 'shoulder', 'wind', 'sworn', 'road'];
/* the skills a skill-tied affix can name: each calling's own with a cooldown (sim/skills.js SKILLS, level-gated and not
   passive; written here so items.js stays free of the skills module; tools/police/gearG2.mjs holds the two together) */
export const TIED = {
  knight: [['k_cleave', 'Cleave'], ['k_rally', 'Rallying Cry'], ['k_bulwark', 'Bulwark'], ['k_charge', 'Shield Charge'], ['k_whirl', 'Whirlwind'], ['k_sunder', 'Sunder'], ['k_last', 'Last Stand']],
  ranger: [['r_double', 'Double Shot'], ['r_mark', 'Hunter\'s Mark'], ['r_volley', 'Volley'], ['r_snare', 'Snare'], ['r_barbs', 'Barbed Arrows'], ['r_tumble', 'Tumble'], ['r_rain', 'Arrow Rain']],
  mage: [['m_arc', 'Arc Spark'], ['m_nova', 'Frost Nova'], ['m_shield', 'Mana Shield'], ['m_meteor', 'Meteor'], ['m_blink', 'Blink'], ['m_hex', 'Hex of Frailty'], ['m_storm', 'Firestorm']],
  cleric: [['c_mend', 'Prayer of Mending'], ['c_smite', 'Smite'], ['c_bless', 'Blessing'], ['c_renew', 'Renew'], ['c_sanct', 'Sanctuary'], ['c_rise', 'Raise the Fallen'], ['c_judge', 'Judgement'], ['c_beacon', 'Beacon of Light']],
  paladin: [['p_smite', 'Radiant Smite'], ['p_charge', 'Crusader\'s Charge'], ['p_light', 'Holy Light'], ['p_radiant', 'Radiant Strike'], ['p_storm', 'Divine Storm'], ['p_consec', 'Consecration'], ['p_hammer', 'Hammer of Judgement'], ['p_lay', 'Lay on Hands']],
  berserker: [['b_cleave', 'Skullsplitter Slam'], ['b_roar', 'War Cry'], ['b_quake', 'Earthshaker'], ['b_frenzy', 'Frenzy'], ['b_whirl', 'Bladestorm'], ['b_gore', 'Ricochet Axe'], ['b_undying', 'Undying Rage']],
  rogue: [['g_backstab', 'Backstab'], ['g_poison', 'Envenom'], ['g_smoke', 'Smoke Bomb'], ['g_fan', 'Fan of Knives'], ['g_cheap', 'Cheap Shot'], ['g_step', 'Shadowstep'], ['g_death', 'Death Mark']],
  warlock: [['w_curse', 'Curse of Agony'], ['w_drain', 'Drain Life'], ['w_fury', 'Fiend\'s Fury'], ['w_hex', 'Hex of Frailty'], ['w_pact', 'Blood Pact'], ['w_rain', 'Rain of Fel'], ['w_terror', 'Terror'], ['w_doom', 'Doom']],
  bard: [['v_ballad', 'Ballad of Valour'], ['v_lull', 'Lullaby'], ['v_mend', 'Song of Mending'], ['v_discord', 'Discord'], ['v_charm', 'Charm'], ['v_anthem', 'Anthem of the Guild'], ['v_requiem', 'Requiem']]
};
/* a skill-tied affix names one skill of a calling that can wear the piece (its own pick from the item's stream) */
export function skillFor(r, slot, kind){
  const cl = Object.keys(KIT).filter(c => slot === 'offhand' ? KIT[c].offhand.includes(kind) : ARMOUR.includes(slot) ? KIT[c].armour === kind : true);
  const c = cl.length ? cl[r.int(0, cl.length - 1)] : 'knight', ids = (TIED[c] || []).map(q => q[0]);
  return ids.length ? ids[r.int(0, ids.length - 1)] : null;
}
/* an affix's range for its tier (the spec's 4A): every roll lies within ±20% of its tier's value, a greater one half again */
export function affixRange(a){ const S = STATS[a.st]; if (!S || !a.tier || a.st === 'save' || a.st === 'spot') return null;      // (luck reads in plain words, never a range of numbers)
  const m = S[1] * TIER[a.tier] * (a.greater ? 1.5 : 1); return [m*.8, m*1.2]; }
/* a top roll: in the top tenth of its range (a gold pip on the card) */
export function topRoll(a){ const R = affixRange(a); return !!R && a.v >= R[0] + (R[1] - R[0])*.9 - 1e-6; }
/* where the roll sits in its range, 0 to 1 */
export function rollAt(a){ const R = affixRange(a); return R ? Math.max(0, Math.min(1, (a.v - R[0]) / ((R[1] - R[0]) || 1))) : .5; }
/* what each class wants from a stat when the Steward weighs one item against another */
const WANT = {
  knight: {dmg: 1, aspd: .8, crit: .6, critDmg: .5, boss: .8, adds: .7, pierce: .6, leech: 1, stagger: .5, hp: 1.3, armour: 1.3, block: 1.2, thorns: 1, potion: .8, mend: 1, heal: 0, ward: 0, cdr: .9, move: .6, save: 1, spot: .3, gold: .3, find: .4, search: .2, finisher: .7, close: 1, far: 0, bleed: .7, sear: .6, chill: .8, skill: .8, shoulder: 1.3, wind: 1.2, sworn: .8, road: .3},
  ranger: {dmg: 1.2, aspd: 1.2, crit: 1, critDmg: .9, boss: 1, adds: .9, pierce: .9, leech: .5, stagger: .7, hp: .8, armour: .5, block: 0, thorns: .2, potion: .6, mend: .6, heal: 0, ward: 0, cdr: .9, move: .9, save: 1, spot: 1, gold: .3, find: .5, search: .5, finisher: 1, close: 0, far: 1.2, bleed: .9, sear: .8, chill: .8, skill: .9, shoulder: .3, wind: .8, sworn: 1, road: .3},
  mage:   {dmg: 1.3, aspd: .9, crit: 1.1, critDmg: 1, boss: 1, adds: .9, pierce: .7, leech: .4, stagger: 1.3, hp: .9, armour: .5, block: 0, thorns: .1, potion: .6, mend: .7, heal: 0, ward: 0, cdr: 1.1, move: .7, save: 1, spot: .5, gold: .3, find: .5, search: .3, finisher: 1.1, close: 0, far: 1.2, bleed: .6, sear: 1, chill: .9, skill: 1, shoulder: .3, wind: .9, sworn: 1, road: .3},
  cleric: {dmg: .4, aspd: .4, crit: .3, critDmg: .2, boss: .3, adds: .3, pierce: .2, leech: .3, stagger: .2, hp: 1, armour: .7, block: .6, thorns: .2, potion: .6, mend: .6, heal: 1.4, ward: 1.3, cdr: 1.2, move: .7, save: 1, spot: .4, gold: .3, find: .4, search: .4, finisher: .3, close: .2, far: .3, bleed: .2, sear: .2, chill: .4, skill: 1.1, shoulder: .5, wind: 1, sworn: .4, road: .3},
  paladin: {dmg: .8, aspd: .7, crit: .5, critDmg: .4, boss: .7, adds: .6, pierce: .5, leech: .8, stagger: .5, hp: 1.3, armour: 1.2, block: 1.1, thorns: .8, potion: .7, mend: .9, heal: 1.1, ward: .5, cdr: 1, move: .6, save: 1, spot: .3, gold: .3, find: .4, search: .2, finisher: .6, close: .8, far: 0, bleed: .6, sear: .6, chill: .7, skill: 1, shoulder: 1.2, wind: 1.1, sworn: .7, road: .3},
  rogue: {dmg: 1.3, aspd: 1.1, crit: 1.3, critDmg: 1.2, boss: .9, adds: 1, pierce: 1, leech: .8, stagger: 1, hp: .9, armour: .6, block: 0, thorns: .2, potion: .7, mend: .7, heal: 0, ward: 0, cdr: .9, move: 1, save: 1, spot: 1.2, gold: .5, find: .6, search: .8, finisher: 1.3, close: 1.2, far: 0, bleed: 1.2, sear: .9, chill: .8, skill: .9, shoulder: .5, wind: .9, sworn: 1.1, road: .3},
  warlock: {dmg: 1.3, aspd: .9, crit: 1, critDmg: 1, boss: 1, adds: .9, pierce: .7, leech: 1, stagger: 1, hp: 1, armour: .5, block: 0, thorns: .2, potion: .6, mend: .7, heal: 0, ward: .3, cdr: 1.2, move: .7, save: 1, spot: .4, gold: .3, find: .5, search: .3, finisher: 1.1, close: 0, far: 1.1, bleed: .7, sear: 1, chill: .9, skill: 1.1, shoulder: .3, wind: 1, sworn: 1, road: .3},
  bard: {dmg: .9, aspd: 1, crit: .8, critDmg: .7, boss: .8, adds: .8, pierce: .5, leech: .5, stagger: .6, hp: 1, armour: .7, block: 0, thorns: .2, potion: .7, mend: .8, heal: .8, ward: .5, cdr: 1.3, move: .9, save: 1, spot: .6, gold: .5, find: .6, search: .5, finisher: .8, close: .8, far: .2, bleed: .7, sear: .6, chill: .6, skill: 1.2, shoulder: .6, wind: .9, sworn: 1.2, road: .3},
  berserker: {dmg: 1.4, aspd: 1.2, crit: 1, critDmg: 1, boss: .9, adds: 1, pierce: .8, leech: 1.4, stagger: .9, hp: 1.1, armour: .7, block: 0, thorns: .6, potion: .7, mend: .8, heal: 0, ward: 0, cdr: .8, move: .8, save: .9, spot: .3, gold: .3, find: .4, search: .3, finisher: 1.2, close: 1.3, far: 0, bleed: 1.1, sear: .8, chill: .7, skill: .8, shoulder: .8, wind: 1.1, sworn: 1, road: .3}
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
/* the south's new uniques (iq-m5-353, the Armoury Plan's G12 and G13, sim/uniquedata.js): on the same table, after
   today's own are set for each kind; armour and jewellery keyed by their slot as today's are */
for (const [id, U] of Object.entries(UNIQUES)) UNIQUE[id] = [U[0], U[1] || U[5], U[2].replace(/\{v\}/g, UQ_VWORD(U[6]))];
function UQ_VWORD([, v, unit]){ return unit === 'pc' ? (v >= 1 ? 'all' : Math.round(v*100) + '%') : unit === 's' ? `${v} seconds` : 'much'; }
const hashStr = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/* which unique a legendary or ancestral roll is (no die: the base's own, a region's second by the piece's own hash, else
   today's; armour and jewellery one of three by the hash) */
function pickUnique(key, base, region, power){ if (base && UQ_BASE[base]) return UQ_BASE[base];
  const h = hashStr(key + ':' + base + ':' + power), R = region && UQ_REGION[region] && UQ_REGION[region][key];
  const RR = R && R.filter(id => !UNIQUES[id][10] || UNIQUES[id][10] === base);      /* (a northern unique only on the base it is made on, G22) */
  if (RR && RR.length && h % 2 === 0) return RR[(h >>> 1) % RR.length];
  const S = UQ_SLOT[key]; if (S && S.length){ const all = [UNIQUE_FOR[key], ...S].filter(Boolean); return all[(h >>> 2) % all.length]; }
  return UNIQUE_FOR[key]; }

/* item power at dungeon level L on a given floor: the level's power, a little more per floor down, a little variation */
export function itemPower(level, floor, rar, r){ const k = powerAt(level) / 720; return Math.round((720 + floor*12) * k * RANK_K[rar] + r.int(-12, 12) * k); }
/* the affix tier an item of this power rolls: grade VIII gear sits at tier IV */
function tierOf(power){ return Math.max(1, Math.min(5, Math.ceil(power / 180))); }
function rollAffixes(r, slot, rar, power, kind){
  const n = AFFIXES_BY_RARITY[rar], pool = POOL[slot === 'ring2' ? 'ring' : slot].slice(), out = [];
  const t = tierOf(power);
  for (let i = 0; i < n && pool.length; i++){
    const st = pool.splice(r.int(0, pool.length - 1), 1)[0], greater = rar === 'anc' && i === 0;
    const tier = greater ? t : Math.max(1, t - (r.chance(.35) ? 1 : 0));
    const v = STATS[st][1] * TIER[tier] * (greater ? 1.5 : 1) * (.8 + r() * .4), A = {st, v: Math.round(v*1000)/1000, tier, greater};
    if (st === 'skill'){ A.sk = skillFor(r, slot, kind); if (!A.sk) A.st = 'cdr'; }      // (the skill it names)
    out.push(A);
  }
  return out;
}
/* what a piece found before 453 becomes (save version 12): legendaries and ancestrals now stand further above the ranks
   under them, so one already held is lifted as far, with the one bonus more its rank now carries (drawn from the piece
   itself: the same however often a save is loaded). Nothing changes rank and nothing gets weaker; the ranks below keep
   what they had. The power it had is kept in it.p11, for a contract begun before (guild.js settle) */
export function lift12(it){ const k = {leg: RANK_K.leg, anc: RANK_K.anc/1.1}[it.rar]; if (!k || it.p11 || it.keepsake || !(it.power > 0)) return it;
  const p = Math.round(it.power*k), n = AFFIXES_BY_RARITY[it.rar], L = it.affixes || (it.affixes = []); rescaleAffixes(it, p); it.p11 = it.power; it.power = p;
  if (L.length < n && L.length >= n - 1 && POOL[it.slot]) { const r = rng(hashStr(it.name + ':' + it.p11 + ':' + it.slot)); const a = rollAffixes(r, it.slot, 'exa', p, it.kind).find(a => !L.some(q => q.st === a.st)); if (a) L.push(a); }
  return it; }
/* the settled contract's copy of a piece lifted while it was out on it */
export const lifted = (it, held) => { const q = it && !it.p11 && held.find(z => z && z.p11 === it.power && z.name === it.name && z.rar === it.rar && z.slot === it.slot); if (q){ it.p11 = q.p11; it.power = q.power; it.affixes = q.affixes.map(a => ({...a})); } return it; };
/* a random item; for a slot/kind when given, otherwise anything */
export function makeItem(r, level, floor, rar, want, region){
  let slot = want && want.slot || r.pick(SLOTS.filter(s => s !== 'ring2')), kind;
  if (slot === 'ring2') slot = 'ring';
  if (slot === 'weapon') kind = want && want.kind || r.pick(['sword', 'axe', 'bow', 'staff', 'mace', 'dagger']);
  else if (slot === 'offhand') kind = want && want.kind || r.pick(['shield', 'quiver', 'tome', 'hatchet', 'dagger', 'lute']);
  else if (ARMOUR.includes(slot)) kind = want && want.kind || r.pick(['plate', 'leather', 'cloth']);
  else kind = slot;
  const base = ARMOUR.includes(slot) ? r.pick(BASE[kind][slot]) : r.pick(NORTH_REGIONS.has(region) && NORTH_BASE[kind] ? BASE[kind].concat(NORTH_BASE[kind]) : BASE[kind]);      /* (one draw either way: the south's pieces unchanged) */
  const key = ARMOUR.includes(slot) ? slot : kind, power = itemPower(level, floor, rar, r);
  let name, unique = null;
  let pw = null;
  if (rar === 'leg' || rar === 'anc'){      // a named unique (a rarer find, its own art), else a power of the library (iq-m5-199, sim/powers.js)
    const ids = powersFor(slot, c => canUse(c, {slot, kind}));
    if (!ids.length || r.chance(UNIQUE_SHARE[rar])){ unique = pickUnique(key, base, region, power); name = UNIQUE[unique][0]; if (UNIQUES[unique]) pw = {id: 'u_' + unique, v: UNIQUES[unique][6][1]}; }      /* (the south's uniques, iq-m5-353: a power of their own the fight plays) */
    else { const id = ids[r.int(0, ids.length - 1)], [lo, hi] = POWERS[id][5], v = rar === 'anc' ? hi + r()*(hi*POW_ANC - hi) : lo + r()*(hi - lo);
      pw = {id, v: Math.round(v*1000)/1000}; name = `${base} of ${POWERS[id][0]}`; } }
  else if (rar === 'epi' || rar === 'exa') name = `${base} of ${r.pick(OF)}`;
  else name = `${r.pick(ADJ[rar] || ADJ.unc)} ${base}`;
  const it = {slot, kind, rar, name, ic: ICON[key], power, affixes: rollAffixes(r, slot, rar, power, kind), unique};
  if (pw) it.pw = pw;
  if ((!unique || UNIQUES[unique]) && KNOWN_BASES.has(base)) it.base = base;      /* (the south's uniques keep the base they were rolled on, iq-m5-353) */      // its base, kept (iq-m5-158, sim/bases.js): its pace and trait
  if (ARMOUR.includes(slot)) it.at = NORTH_REGIONS.has(region) ? northType(it) : deriveType(it);      // how it is made (the north's own types in the north, G19), read from the piece itself (iq-m5-242, sim/armourtype.js): look only, no die
  return it;
}
/* a set piece (iq-m5-217, sim/setdata.js): piece p of set id, in the legendary band, with a legendary's own bonuses
   and no power of its own (the set's bonuses are its power: gearStats below) */
export function makeSetPiece(r, level, floor, id, p, cut){
  const S = SETS[id], [slot, name] = S.pieces[p], rar = S.rar || 'leg', kind = ARMOUR.includes(slot) ? (cut || S.armour || 'leather') : slot, power = itemPower(level, floor, rar, r);      /* (an epic or ancestral set its own band, iq-m5-353) */
  const it = {slot, kind, rar, name, ic: ICON[ARMOUR.includes(slot) ? slot : kind], power, affixes: rollAffixes(r, slot, rar, power, kind), unique: null, set: {id, p, ty: S.type || 'any'}};
  if (ARMOUR.includes(slot)){ it.cut = kind; if (S.make && S.make[kind]) it.at = S.make[kind]; }      // the weight it was cut in (iq-m5-302); a northern set's own make (G21)
  return it;
}
/* a named epic or a masterwork (iq-m5-353, the Armoury Plan's G14 and G15, sim/renowned.js): in the epic band, its own
   name and design, its sure affix at a good roll in place of one rolled, its quirk (a small stat) on top; tag {named} or {mw} */
export function makeRenowned(r, level, floor, D, tag, cut){
  const slot = D.slot, kind = ARMOUR.includes(slot) ? (cut || D.kind) : D.kind, rar = D.rar || 'epi', power = itemPower(level, floor, rar, r), affixes = rollAffixes(r, slot, rar, power, kind);
  const t = Math.max(1, Math.min(5, Math.ceil(power / 180))); if (STATS[D.sure]){ const A = {st: D.sure, v: Math.round(STATS[D.sure][1]*TIER[t]*(1.1 + r()*.1)*1000)/1000, tier: t, greater: false, sure: true}; const i = affixes.findIndex(a => a.st === D.sure); if (i >= 0) affixes[i] = A; else affixes[0] = A; }
  const it = Object.assign({slot, kind, rar, name: D.name, ic: ICON[ARMOUR.includes(slot) ? slot : kind], power, affixes, unique: null}, tag);
  if (D.base && KNOWN_BASES.has(D.base)) it.base = D.base; if (D.qk) it.qk = {st: D.qk[0], v: D.qk[1]};
  if (ARMOUR.includes(slot)){ it.cut = kind; it.at = D.at || deriveType(it); }      // (a northern masterwork made the north's way: lamellar, felt, sealskin, G20; read only where it fits its weight, armourtype.js typeOf)
  return it; }
/* a piece renewed to a level (iq-m5-303, the Armoury Plan's G7): what a fresh find at that level is, on the approved
   curve (the floor's and the roll's luck left out), and its affixes carried to that strength at the same place in their range */
export const renewPower = (level, rar) => Math.round(720 * (powerAt(level) / 720) * RANK_K[rar || 'leg']);
export function rescaleAffixes(it, power){ const t0 = tierOf(it.power), t1 = tierOf(power); if (t1 === t0) return it;
  for (const a of it.affixes || []){ const k = TIER[Math.min(5, a.tier + (t1 - t0))] / TIER[a.tier]; if (!(k > 0)) continue; a.v = Math.round(a.v*k*1000)/1000; a.tier = Math.max(1, Math.min(5, a.tier + (t1 - t0))); }
  return it; }
/* the pieces of each set a hero wears ({set id: [piece indexes]}) */
export function setsWorn(gear){ const out = {}; for (const sl of SLOTS){ const it = gear && gear[sl]; if (!it || !it.set || !SETS[it.set.id]) continue; const L = out[it.set.id] || (out[it.set.id] = []); if (!L.includes(it.set.p)) L.push(it.set.p); } return out; }
/* the boss's own blade */
export function kingsbane(r, level){
  const power = Math.round(powerAt(level)*RANK_K.anc);
  return {slot: 'weapon', kind: 'axe', rar: 'anc', name: UNIQUE.kingsbane[0], ic: 'axe', power, affixes: rollAffixes(r, 'weapon', 'anc', power, 'axe'), unique: 'kingsbane'};
}
/* class and level: a hero can wear gear up to the power of their level + 5 */
export function canUse(cls, it, lv){
  if (it.keepsake || it.slot === 'keepsake') return !!it.keepsake;      // a keepsake goes only in a keepsake slot, and only a keepsake does (R8 G24); any hero may carry one
  if (lv != null && it.power > powerCap(lv, it.rar)) return false;
  const k = KIT[cls];
  if (it.slot === 'weapon') return k.weapon.includes(it.kind);
  if (it.slot === 'offhand') return k.offhand.includes(it.kind);
  if (ARMOUR.includes(it.slot)) return it.kind === k.armour;
  return true;
}
/* which hero slot an item goes into: rings fill whichever ring slot is weaker */
export function slotFor(h, it){
  if (it.keepsake){ const open = keepSlotsFor(h.lv || (h.level) || 1); return open.find(s => !h.gear[s]) || open[0]; }      // the first open keepsake slot free (R8 G24)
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
  for (const a of it.affixes || []){ if (!STATS[a.st]) continue; const w = a.st === 'skill' ? (skillCalling(a.sk) === cls ? (WANT[cls] || {}).skill || .6 : 0) : WANT[cls] ? WANT[cls][a.st] || 0 : .6;      // (a skill-tied affix is worth something only to its own calling)
    s += it.power * AW * (a.v / STATS[a.st][1]) / 3 * w; }
  if (it.unique) s += it.power * .15;
  if (it.set) s += it.power * .06;      // a set piece: a little for what it promises (iq-m5-217)
  if (it.pw && POWERS[it.pw.id]) s += it.power * .15 * (powerFor(it.pw.id, it.pw.v, cls, it.slot) ? 1 : .2);      // a power of the library: as a unique, to every calling (its own face or the wearer's, iq-m5-199 and the 12 Dec ask)
  for (const q of it.sockets || []) if (q) s += it.power * .03 * (q.t + 1);                    // a set gem
  return Math.round(s);
}
/* gem stats (sim/forge.js GEMS, repeated here so items.js stays self-contained) */
const GEM_ST = {ruby: 'dmg', sapphire: 'armour', emerald: 'hp', topaz: 'crit', phoenix: 'sear'}, GEM_V = {phoenix: [.12, .12, .12], ruby: [.03, .06, .10], sapphire: [.015, .03, .05], emerald: [.04, .08, .13], topaz: [.012, .025, .04], onyx: [.05, .10, .16]};
const SET_RANK = {epi: 1, leg: 2, anc: 3};
/* everything a hero's gear adds up to */
export function gearStats(h){
  const st = {}; for (const k in STATS) st[k] = 0; const uq = new Set(), sk = {}, pw = {};
  for (const slot of SLOTS.concat(KEEP_SLOTS)){ const it = h.gear[slot]; if (!it) continue;
    for (const a of it.affixes || []){ if (a.st === 'skill'){ if (a.sk) sk[a.sk] = (sk[a.sk] || 0) + a.v; continue; } if (st[a.st] != null) st[a.st] += a.v; }
    for (const q of it.sockets || []) if (q) st[GEM_ST[q.k] || 'vs_' + q.fam] += GEM_V[q.k][q.t];      // gems set at the forge
    if (it.qk && st[it.qk.st] != null) st[it.qk.st] += it.qk.v;      // a named epic's or masterwork's quirk (iq-m5-353)
    if (it.unique) uq.add(it.unique); if (it.beast && BEAST_UQ[it.beast]) uq.add(BEAST_UQ[it.beast]);      // a great beast's prize with a power of its own (the phoenix's, iq-m5-337e)
    if (it.pw){ const E = powerFor(it.pw.id, it.pw.v, h.cls, it.slot); if (E) pw[E.id] = Math.max(pw[E.id] || 0, E.v); } }      // a library power acts for its own calling, and as the wearer's own power for any other (sim/powers.js powerFor, the user's 12 Dec ask)
  const sets = setsWorn(h.gear);      // a set's bonuses (iq-m5-217): two pieces its stats, four its power (for its own callings)
  let whole = null;      // one whole-set power alive at a time (iq-m5-303, G7): the larger set, then the finer; other sets' smaller steps still count
  for (const [id, L] of Object.entries(sets)){ const S = SETS[id]; if (L.length >= 2) for (const [k, v] of Object.entries(S.two)) st[k] += v;
    if (L.length >= setWakes(id)){ const E = setPowerFor(id, L.length, h), k = L.length*10 + (SET_RANK[S.rar || 'leg'] || 0); if (E && (!whole || k > whole.k)) whole = {id, k, n: L.length, E}; } }      /* (another type's set: the wearer's own type's nearest power, sim/powers.js setPowerFor, the 12 Dec ask) */      /* (an ancestral set wakes at its first step, iq-m5-353) */      /* (iq-m5-302: for the set's type of hero, home or by path) */
  if (whole) pw[whole.E.id] = whole.E.v;
  st.save = Math.min(2, Math.round(st.save)); st.spot = Math.min(3, Math.round(st.spot));   // gear can tip a roll, never decide it
  return {st, uq, sk, pw, sets};
}
/* a starting kit for a hero: common and uncommon pieces around their level */
/* the kit a hero of another guild really wears (iq-m5-395): each slot the best of a few finds from the game's own loot at
   the grades its level reaches, the finds' odds those a dungeon's foes drop at (sim/run.js dropLoot), capped by the grade */
export const LOOT_KIT = {finds: 3, odds: [['leg', .1], ['exa', .08], ['epi', .22], ['rar', .6]]};
export function lootKit(r, cls, level, grade, cap){ const k = KIT[cls] || KIT.knight, g = {}, O = RARITIES;
  for (const slot of SLOTS){ let best = 'unc';
    for (let n = 0; n < LOOT_KIT.finds; n++){ let x = r(), rar = 'rar'; for (const [q, p] of LOOT_KIT.odds){ if (x < p){ rar = q; break; } x -= p; } if (O.indexOf(rar) > O.indexOf(best)) best = rar; }
    if (cap) best = cap(grade, best);
    const want = {slot, kind: slot === 'weapon' ? k.weapon[0] : slot === 'offhand' ? k.offhand[0] : ARMOUR.includes(slot) ? k.armour : slot === 'ring2' ? 'ring' : slot};
    g[slot] = makeItem(r, level, 0, best, want); }
  return g; }
export function starterKit(r, cls, level, rar){
  const k = KIT[cls], g = {};
  for (const slot of SLOTS){
    const want = {slot, kind: slot === 'weapon' ? k.weapon[0] : slot === 'offhand' ? k.offhand[0] : ARMOUR.includes(slot) ? k.armour : slot === 'ring2' ? 'ring' : slot};
    g[slot] = makeItem(r, level, 0, rar || (r.chance(.4) ? 'unc' : 'com'), want);      /* (rar: a rival raider's kit, iq-m5-395) */
  }
  return g;
}
/* the party's real strength from gear, affixes and unique powers included: what bosses scale to */
export function kitValue(h){ let s = 0; for (const slot of SLOTS) s += score(h.gear[slot], h.cls); return s / SLOTS.length; }
/* how much each worn piece's power counts (453, the user: "can't really tell" whether an item matters): the weapon most for
   what a hero deals, the chest and helm for what they bear, instead of every slot a tenth of both. One rank up in the hand
   that swings is felt at once; a whole kit adds up as it always did */
export const GEAR_W = {dmg: {weapon: 35, offhand: 12, helm: 4, chest: 4, gloves: 9, boots: 4, amulet: 8, ring: 8, ring2: 8, trinket: 8},
  tough: {weapon: 4, offhand: 12, helm: 16, chest: 26, gloves: 9, boots: 13, amulet: 5, ring: 5, ring2: 5, trinket: 5}};
export function gearFor(h, k){ const W = GEAR_W[k]; let s = 0; for (const slot of SLOTS) s += h.gear[slot] ? h.gear[slot].power*W[slot] : 0; return s / 100; }
export function gearScore(h){ let s = 0; for (const slot of SLOTS) s += h.gear[slot] ? h.gear[slot].power : 0; return s / SLOTS.length; }
/* what an item fetches at market, and what salvaging it gives */
const VALUE = {com: .25, unc: .5, rar: 1.1, epi: 2.4, exa: 3.8, leg: 6, anc: 14};
export function sellPrice(it){ return Math.max(1, Math.round(it.power * VALUE[it.rar] * .25)); }
export function salvageYield(it){
  return {com: {scrap: 2}, unc: {scrap: 3}, rar: {scrap: 3, dust: 2}, epi: {dust: 4, essence: 1}, exa: {dust: 2, essence: 2}, leg: {essence: 3, ember: 1}, anc: {essence: 5, ember: 3}}[it.rar];
}
export const MATERIALS = {scrap: 'Iron scrap', dust: 'Arcane dust', essence: 'Grave essence', ember: 'Ember shard'};
export function affixText(a){ if (a.st === 'skill' && a.sk){ const q = skillById(a.sk); return `${q ? q[0] : 'One skill'} recovers ${pc(a.v)} faster`; } return STATS[a.st] ? STATS[a.st][2](a.v) : ''; }
/* a skill's row by id ([name, level, kind, ...]) and its calling */
export function skillById(id){ for (const c in TIED) for (const q of TIED[c]) if (q[0] === id) return [q[1]]; return null; }
export function skillCalling(id){ for (const c in TIED) if (TIED[c].some(q => q[0] === id)) return c; return null; }
/* a piece's power in words, for every place that lists one (the card, the item lines): a named unique's, or the
   library power it rolled (iq-m5-199). {name, text, tip, range, cls} or null */
/* with a wearer (h: a hero or a calling), the face the power shows for them (sim/powers.js powerFor): turned true when
   it is another calling's power read as theirs, home its first face */
export function powerLine(it, h){
  if (!it) return null;
  if (it.unique && UNIQUE[it.unique]) return {name: UNIQUE[it.unique][0], text: UNIQUE[it.unique][2], tip: 'unique:' + it.unique, own: true};
  if (it.pw && POWERS[it.pw.id]){ const anc = it.rar === 'anc', face = (id, v) => ({name: POWERS[id][0], text: powerText(id, v), tip: 'power:' + id, range: rangeWords(id, anc), cls: POWERS[id][1], pid: id, v, value: powerValue(id, v), anc});
    const home = face(it.pw.id, it.pw.v), E = h && altsOf(it.pw.id) ? powerFor(it.pw.id, it.pw.v, typeof h === 'string' ? h : h.cls, it.slot) : null;
    return E && !E.own ? Object.assign(face(E.id, E.v), {turned: true, home}) : home; }
  return null;
}
export { KIT, ARMOUR };
