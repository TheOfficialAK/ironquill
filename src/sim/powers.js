/* Legendary and ancestral powers (iq-m5-199, the equipment spec's decision 5A, signed off 7 Nov: "a library of about 45
   named powers: four or five for each calling, tied to its skills, plus some any calling can use"). A legendary piece
   that is not one of the named uniques rolls one power that fits its slot and a calling that can wear it, at a strength
   inside the power's range; an ancestral rolls the stronger version, above the top of that range. The power's name
   rises over the hero in orange when it fires (at most one name a hero every few seconds) and its look is drawn in the
   fight (view/powerfx.js); the first time a power fires in a contract the chronicle says so.
   Each entry: [name, calling ('any' for every calling), slot groups (w weapon, o off hand, a armour, j amulet, ring or
   trinket), mechanic, the skill it is tied to (or null), [lo, hi] strength, unit ('pc' a share, 's' seconds, 'luck'
   plain words), the card's words ({v} its strength), the chronicle's words ({a} the ally it touched), the look drawn].
   Mechanics (played in sim/run.js, pwCast and the hooks in hurt): on a skill: boost (the skill's power), long (its
   time), more (one more target, a little stronger), wide (its reach), echo (cast again a second later at that
   strength), mend (the next most hurt ally mends for that share of what it did), wardAlly (an ally beside shares the
   ward), wardTgt (the one it healed is warded too), vuln (the foe takes more from everyone), chill (foes round the hero
   slowed that long), burst (foes round the hero struck for that share of a blow). Not on a skill: proc (a chance each
   blow to call lightning), lowDmg (more damage below half health), fightWard (a ward as each fight begins), killHeal,
   killHaste, killCd (on a kill), firstCrit (a first shot at an unhurt foe strikes critically and harder), bell (allies
   beside take less), riposte (a chance to strike back at a melee blow), steady (takes less below 30% health), lantern
   (spots traps and hidden things more surely in the dark).
   Sized like the uniques: about a tenth more of what the hero's seat is judged by at the most (FIT below is the card's
   reckoning of it, the same numbers the Steward fits by). Reads and tables only: no dice here. */
import { SET_POWERS, SETS, setPowerV } from './setdata.js';
import { typesOf, homeType } from './types.js';
import { UQ_POWERS, ARMS_POWER } from './uniquedata.js';
import { KARN_POWERS } from './karngear.js';      // the Crucible's nine pieces (never rolled, never learned)
import { KEEP_POWERS } from './keepsakes.js';      // the epics' keepsakes (R8 G24): not rolled, never learned
export const POWERS = {
  // knight: Cleave, Rallying Cry, Bulwark, Sunder
  oathwall:  ['Oath of the Wall', 'knight', 'ao', 'wardAlly', 'k_bulwark', [.3, .45], 'pc', 'Bulwark also wards the most hurt ally beside him for {v} of it.', 'shields {a} too', 'wall'],
  sunder:    ['Sundering Edge', 'knight', 'w', 'boost', 'k_sunder', [.35, .55], 'pc', 'Sunder saps the foe\'s blows {v} more.', 'saps its blows', 'crack'],
  twincleave:['Twin Cleave', 'knight', 'w', 'echo', 'k_cleave', [.35, .5], 'pc', 'Cleave sweeps again a second later for {v} of its strength.', 'sweeps again', 'echo'],
  ironrally: ['Iron Rally', 'knight', 'aj', 'long', 'k_rally', [.4, .6], 'pc', 'Rallying Cry lasts {v} longer.', 'holds the line longer', 'banner'],
  // paladin: Radiant Smite, Holy Light, Divine Storm, Hammer of Judgement
  sunward:   ['Sunward Mercy', 'paladin', 'aoj', 'mend', 'p_light', [.3, .45], 'pc', 'Holy Light also mends the next most hurt ally for {v} as much.', 'mends {a} too', 'mend'],
  hammerecho:['Hammer\'s Echo', 'paladin', 'w', 'echo', 'p_hammer', [.4, .55], 'pc', 'Hammer of Judgement falls again a second later at {v} of its strength.', 'falls a second time', 'hammer'],
  dawnstorm: ['Tempest of Dawn', 'paladin', 'wa', 'wide', 'p_storm', [.25, .4], 'pc', 'Divine Storm reaches {v} further.', 'reaches wide', 'ring'],
  verdict:   ['Searing Verdict', 'paladin', 'w', 'vuln', 'p_smite', [.08, .12], 'pc', 'A foe hit by Radiant Smite takes {v} more from everyone for 4 seconds.', 'lays the foe open', 'crack'],
  // berserker: Earthshaker, Frenzy, Bloodletting; kills
  harvest:   ['Red Harvest', 'berserker', 'wj', 'killHaste', null, [.15, .25], 'pc', 'Each kill quickens her swings by {v} for 4 seconds.', 'quickens on the kill', 'blood'],
  skyfall:   ['Skyfall Tremor', 'berserker', 'a', 'long', 'b_quake', [.6, 1], 'pc', 'Earthshaker staggers foes {v} longer.', 'shakes them off their feet', 'ring'],
  bloodfury: ['The Long Rage', 'berserker', 'j', 'long', 'b_frenzy', [.4, .6], 'pc', 'Frenzy lasts {v} longer.', 'burns on', 'blood'],
  deepwound: ['Deep Wounds', 'berserker', 'wo', 'boost', 'b_gore', [.35, .5], 'pc', 'Ricochet Axe strikes each foe for {v} more.', 'cuts deep', 'blood'],
  // ranger: Double Shot, Snare, Barbed Arrows; the first shot
  split:     ['Split Fletching', 'ranger', 'wo', 'more', 'r_double', [.1, .2], 'pc', 'Double Shot looses one more arrow, each {v} harder.', 'looses a third arrow', 'arrows'],
  patient:   ['Patient Hunter', 'ranger', 'wj', 'firstCrit', null, [.2, .35], 'pc', 'Her first shot at an unhurt foe always strikes critically, and {v} harder.', 'finds the mark first', 'eye'],
  snare:     ['Clinging Snare', 'ranger', 'a', 'boost', 'r_snare', [.4, .6], 'pc', 'Snare holds the foe that walks into it {v} longer.', 'holds fast', 'roots'],
  barbs:     ['Serrated Barbs', 'ranger', 'oj', 'boost', 'r_barbs', [.35, .5], 'pc', 'Barbed Arrows bleed the foe for {v} more.', 'bites deep', 'blood'],
  // rogue: Backstab, Envenom, Fan of Knives, Death Mark
  viper:     ['Viper\'s Kiss', 'rogue', 'w', 'echo', 'g_backstab', [.35, .5], 'pc', 'Backstab strikes again a moment later for {v} of its strength.', 'strikes twice', 'fang'],
  venom:     ['Black Venom', 'rogue', 'o', 'boost', 'g_poison', [.35, .5], 'pc', 'Envenom sickens the foe for {v} more.', 'turns the venom black', 'venom'],
  steelfan:  ['Whirling Steel', 'rogue', 'a', 'wide', 'g_fan', [.25, .4], 'pc', 'Fan of Knives reaches {v} further.', 'fills the air with steel', 'ring'],
  gravemark: ['Mark of the Grave', 'rogue', 'j', 'boost', 'g_death', [.3, .5], 'pc', 'Death Mark lays the foe {v} more open.', 'marks it for the grave', 'crack'],
  // mage: Arc Spark, Frost Nova, Mana Shield, Meteor
  kindled:   ['Kindled Spark', 'mage', 'w', 'more', 'm_arc', [.1, .2], 'pc', 'Arc Spark leaps to one more foe, each leap {v} harder.', 'leaps to one more', 'spark'],
  rime:      ['Rime Ground', 'mage', 'a', 'chill', 'm_nova', [2, 3], 's', 'Frost Nova leaves the ground slick: foes round her are slowed for {v}.', 'leaves the ground slick', 'frost'],
  twinstar:  ['Twin Star', 'mage', 'wo', 'echo', 'm_meteor', [.35, .5], 'pc', 'Meteor falls again a second later at {v} of its strength.', 'calls a second star', 'star'],
  emberward: ['Ward of Embers', 'mage', 'aj', 'burst', 'm_shield', [.5, .8], 'pc', 'Mana Shield bursts in flame: foes close to her take {v} of a spell.', 'bursts in flame', 'flame'],
  // warlock: Curse of Agony, Drain Life, Rain of Fire, Doom
  hunger:    ['Hungering Pact', 'warlock', 'wj', 'mend', 'w_drain', [.3, .45], 'pc', 'Drain Life also heals the most hurt ally for {v} of what it drew.', 'feeds {a} too', 'drain'],
  agony:     ['Lingering Agony', 'warlock', 'o', 'boost', 'w_curse', [.35, .5], 'pc', 'Curse of Agony eats the foe for {v} more.', 'lingers', 'venom'],
  deluge:    ['Green Deluge', 'warlock', 'w', 'wide', 'w_rain', [.25, .4], 'pc', 'Rain of Fel falls {v} wider.', 'falls wide', 'ring'],
  twodoom:   ['Twofold Doom', 'warlock', 'aj', 'boost', 'w_doom', [.35, .5], 'pc', 'Doom bursts the foe\'s poisons and burns for {v} more.', 'bursts it twice as hard', 'drain'],
  // cleric: Prayer of Mending, Renew, Sanctuary, Beacon of Light
  beacon:    ['Beacon\'s Echo', 'cleric', 'aj', 'wardTgt', 'c_beacon', [.12, .18], 'pc', 'Beacon of Light also wards its target for {v} of their health.', 'wards {a} too', 'wall'],
  wideprayer:['Wide Prayer', 'cleric', 'wo', 'boost', 'c_mend', [.25, .4], 'pc', 'Prayer of Mending heals {v} more.', 'carries further', 'mend'],
  renewal:   ['Lasting Renewal', 'cleric', 'j', 'boost', 'c_renew', [.35, .5], 'pc', 'Renew heals {v} more.', 'runs deep', 'mend'],
  hallowed:  ['Deep Sanctuary', 'cleric', 'oa', 'boost', 'c_sanct', [.3, .45], 'pc', 'Sanctuary wards {v} more.', 'holds firm', 'wall'],
  // bard: Ballad of Valour, Lullaby, Song of Mending, Requiem
  encore:    ['Encore', 'bard', 'oj', 'long', 'v_ballad', [.4, .6], 'pc', 'Ballad of Valour lasts {v} longer.', 'plays on', 'note'],
  lullaby:   ['Heavy Slumber', 'bard', 'a', 'boost', 'v_lull', [.4, .6], 'pc', 'Lullaby keeps the foe asleep {v} longer.', 'sings it deeper', 'note'],
  verse:     ['Second Verse', 'bard', 'w', 'echo', 'v_requiem', [.35, .5], 'pc', 'Requiem crashes again a second later at {v} of its strength.', 'sings a second verse', 'note'],
  refrain:   ['Healing Refrain', 'bard', 'oj', 'boost', 'v_mend', [.3, .45], 'pc', 'Song of Mending heals {v} more.', 'heals in the refrain', 'mend'],
  // any calling
  lantern:   ['Lantern-heart', 'any', 'aj', 'lantern', null, [2, 3], 'luck', 'In fog, flood and the deep floors the wearer spots traps and hidden things {v} more surely.', 'sees through the dark', 'eye'],
  stormcall: ['Stormcall', 'any', 'w', 'proc', null, [.06, .09], 'pc', '{v} chance a blow calls lightning on the foe and one beside it for three fifths of it.', 'calls the storm', 'storm'],
  lastlight: ['Last Light', 'any', 'aj', 'lowDmg', null, [.12, .18], 'pc', '{v} more damage while below half health.', 'burns brighter', 'flame'],
  dawnoath:  ['Morning Oath', 'any', 'a', 'fightWard', null, [.1, .15], 'pc', 'As each fight begins, a ward of {v} of the wearer\'s health.', 'stands warded', 'wall'],
  bloodprice:['Blood Price', 'any', 'wj', 'killHeal', null, [.04, .06], 'pc', 'Each kill heals the wearer {v} of their health.', 'drinks from the kill', 'blood'],
  bell:      ['Warden\'s Bell', 'any', 'aj', 'bell', null, [.04, .06], 'pc', 'Allies beside the wearer take {v} less.', 'rings for {a}', 'bell'],
  riposte:   ['Riposte', 'any', 'ao', 'riposte', null, [.1, .15], 'pc', '{v} chance to strike back at a melee blow.', 'strikes back', 'fang'],
  swift:     ['Swift Return', 'any', 'j', 'killCd', null, [1.5, 2.5], 's', 'Each kill brings every skill round {v} sooner.', 'turns quick', 'spark'],
  steadfast: ['Steadfast', 'any', 'a', 'steady', null, [.12, .18], 'pc', 'Takes {v} less while below 30% health.', 'stands fast', 'wall']
};
/* Larkspire's makers' enchantments (iq-m5-219, the epic design's 4A): the six pieces the Wealdkin makers sell and the
   leaf-runes set into a hero's own piece. Kept on POWERS but not enumerable, so nothing rolls them, the Armourer's Roll
   never learns them and the library still counts its 45; a piece's it.pw names one like any power, and the fight plays it
   (sim/run.js: sing, unseen, thorns, lightbane, quiet, glow). A different strength, not a bigger number. */
export const MAKER_POWERS = {
  sing:      ['The Singing Note', 'any', 'w', 'sing', null, [.45, .55], 'pc', 'Each arrow sounds a note; one shot in four finds a second foe close by for {v} of its harm.', 'sings on into a second foe', 'note'],
  unseen:    ['Mistweave', 'any', 'a', 'unseen', null, [2, 3], 's', 'The wearer goes unseen for the first {v} of every fight. Counts as warm kit.', 'goes unseen in the mist', 'frost'],
  thorns:    ['Thornward', 'any', 'a', 'thorns', null, [.12, .18], 'pc', 'A close blow on the wearer sends {v} of it back as thorns.', 'sends the blow back as thorns', 'roots'],
  lightbane: ['The Steady Light', 'any', 'w', 'lightbane', null, [.12, .18], 'pc', 'Sheds a steady light (a held light in the dark) and bites {v} harder into shadow and the Lightless.', 'bites into the dark', 'star'],
  quiet:     ['The Quiet Word', 'any', 'w', 'quiet', null, [.08, .12], 'pc', 'Spells from it make no sound: the Lightless hear the fight from less far off, and its spells strike them {v} harder.', 'strikes without a sound', 'spark'],
  glow:      ['Swanlight', 'any', 'a', 'glow', null, [.25, .35], 'pc', 'The wearer\'s heals leave a soft light that mends {v} more over the next few seconds.', 'leaves a mending light', 'mend']};
for (const [k, v] of Object.entries(MAKER_POWERS)) Object.defineProperty(POWERS, k, {value: v, enumerable: false});
for (const [k, v] of Object.entries(Object.assign({}, UQ_POWERS, ARMS_POWER, KEEP_POWERS, KARN_POWERS))) Object.defineProperty(POWERS, k, {value: v, enumerable: false});      /* the south's uniques (iq-m5-353, sim/uniquedata.js): not rolled, never learned */
export const isUniquePower = id => !!(KARN_POWERS[id] || UQ_POWERS[id] || ARMS_POWER[id]);
export const isMakerPower = id => !!MAKER_POWERS[id];
/* every power the fight plays: the library's and the sets' four-piece powers (iq-m5-217, sim/setdata.js); the makers' (kept off the library's count) and the library
   alone is what a piece rolls, the Roll learns and a page fills */
export const PWR = Object.assign({}, POWERS, MAKER_POWERS, UQ_POWERS, ARMS_POWER, SET_POWERS, KEEP_POWERS, KARN_POWERS);
/* the stronger version an ancestral rolls: above the top of the range, by up to a quarter (POW_ANC) */
export const POW_ANC = 1.25;
/* the share of legendary and ancestral finds that are one of the named uniques (sim/items.js UNIQUE): the rest roll a
   power of the library. Rarer finds, with their own art and fixed powers. */
export const UNIQUE_SHARE = {leg: .2, anc: .3};
/* a slot's group */
export const slotGroup = slot => slot === 'weapon' ? 'w' : slot === 'offhand' ? 'o' : ['helm', 'chest', 'gloves', 'boots'].includes(slot) ? 'a' : 'j';
export const powerOf = id => PWR[id] ? {id, name: PWR[id][0], cls: PWR[id][1], slots: PWR[id][2], kind: PWR[id][3], sk: PWR[id][4], lo: PWR[id][5][0], hi: PWR[id][5][1], unit: PWR[id][6], words: PWR[id][7], say: PWR[id][8], look: PWR[id][9]} : null;
/* a power's range: a legendary rolls within [lo, hi], an ancestral within [hi, hi*POW_ANC] */
export const powerRange = (id, anc) => { const P = PWR[id]; if (!P) return null; const [lo, hi] = P[5]; return anc ? [hi, hi*POW_ANC] : [lo, hi]; };
const pc = v => { const p = v*100; return (Math.abs(p) < 9.95 ? String(Math.round(p*10)/10) : String(Math.round(p))) + '%'; };
const sec = v => `${Math.round(v*10)/10} seconds`;
/* a strength in words: a share, seconds, or for luck plain words (the dice rule: never a number to beat) */
export const powerValue = (id, v) => { const P = PWR[id]; if (!P) return ''; return P[6] === 'pc' ? pc(v) : P[6] === 's' ? sec(v) : v >= 2.5 ? 'much' : 'a little'; };
/* what a power does at a strength, in plain words */
export function powerText(id, v){ const P = PWR[id]; if (!P) return ''; return P[7].replace(/\{v\}/g, powerValue(id, v)).replace(/^([a-z])/, s => s.toUpperCase()); }
/* a range in words for the card's right edge ("30-45%", "2-3 s"); luck shows none */
export function rangeWords(id, anc){ const P = PWR[id], R = powerRange(id, anc); if (!P || !R || P[6] === 'luck') return null; return P[6] === 'pc' ? `${pc(R[0]).replace('%', '')}-${pc(R[1])}` : `${Math.round(R[0]*10)/10}-${Math.round(R[1]*10)/10} s`; }
/* the powers a piece can roll: its slot's group, and a calling that can wear it (canUse passed in: sim/items.js) */
export function powersFor(slot, canWear){ const gp = slotGroup(slot); return Object.keys(POWERS).filter(id => { const P = POWERS[id]; return P[2].includes(gp) && (P[1] === 'any' || canWear(P[1])); }); }
/* whether a power acts for a hero of this calling */
/* who: a calling or a hero ({cls, sub}). A library power names its calling; a set power (iq-m5-302, the Armoury Plan's G6)
   names its set's type ('type:front', and any calling the old set kept by name, 'type:hunter|bard'), read from the hero's
   home type and their path's second (sim/types.js typesOf); a calling alone reads its home type only */
export function powerFits(id, who){ const P = PWR[id]; if (!P) return false; if (P[1] === 'any') return true; const cls = typeof who === 'string' ? who : who && who.cls, L = P[1].split('|');
  if (L[0].startsWith('type:')){ const T = typesOf(who); return T.includes(L[0].slice(5)) || L.slice(1).includes(cls); }
  return L.includes(cls); }
/* The card's reckoning of a power (the same numbers the Steward fits by, sim/run.js heroFight): how much more of each
   number it gives at a strength, roughly, for a hero who carries the skill it is tied to. Damage a second counts no
   skills, so a skill's power is a share of what skills add on top (about a quarter of a fight's harm). */
const FITK = {pour: {dps: .16}, patience: {dps: .12}, mould: {tough: .05}, surefoot: {tough: .3}, boost: {dps: .07, hps: .12, tough: .05}, long: {dps: .05, tough: .03}, more: {dps: .12}, wide: {dps: .06}, echo: {dps: .09},
  mend: {hps: .25, dps: .02}, wardAlly: {tough: .06}, wardTgt: {tough: .25, hps: .2}, vuln: {dps: .5}, chill: {tough: .012}, burst: {dps: .05, tough: .02},
  proc: {dps: .6}, lowDmg: {dps: .35}, fightWard: {tough: .6}, killHeal: {tough: 1.2}, killHaste: {dps: .3}, killCd: {dps: .012}, firstCrit: {dps: .12},
  bell: {tough: .5}, riposte: {dps: .35, tough: .1}, steady: {tough: .25}, lantern: {},
  sing: {dps: .2}, unseen: {tough: .02}, thorns: {dps: .2, tough: .1}, lightbane: {dps: .15}, quiet: {dps: .1}, glow: {hps: .25},
  /* the Armoury Plan's southern sets and uniques (iq-m5-353, sim/armouryfx.js): rough, as the rest; a floor's conditions
     half the time, great beasts and a rival guild never in a contract (so nothing) */
  firstHalf: {tough: .15}, bigGuard: {tough: .4}, killCrit: {dps: .25}, wetDmg: {dps: .2}, openHit: {dps: .2}, castCd: {dps: .012}, wisp: {dps: .3}, lowHeal: {hps: .3}, trapShrug: {tough: .03},
  beside: {tough: .6}, molten: {dps: .12, tough: .05}, wardChill: {tough: .01}, condGuard: {tough: .3}, between: {dps: .1}, condOpen: {dps: .2}, condDmg: {dps: .6}, condHeal: {hps: .3}, turned: {dps: .5, tough: .4},
  beastDmg: {}, beastGuard: {}, vsGuild: {}, kiteShot: {dps: .3}, shove: {dps: .3}, tollbreak: {dps: .3}, returnFirst: {tough: .05}, toll: {tough: .015}, mireShot: {tough: .015}, frostBite: {tough: .015}, scorch: {dps: .15}};
/* which numbers a tied skill's power moves: a healing skill heals, a ward toughens, the rest harm */
const HEALS = new Set(['p_light', 'c_mend', 'c_renew', 'c_beacon', 'v_mend']), WARDS = new Set(['k_bulwark', 'c_sanct', 'm_shield']);
export function powerFit(id, v, h, carried){
  const P = PWR[id]; if (!P || !powerFits(id, h)) return {dps: 0, tough: 0, hps: 0};      // (gearStats has already turned another calling's power into the wearer's own, powerFor)
  if (P[4] && Array.isArray(carried) && !carried.includes(P[4])) return {dps: 0, tough: 0, hps: 0};      // a skill the hero does not carry: nothing
  const K = FITK[P[3]] || {}, s = v, out = {dps: (K.dps || 0)*s, tough: (K.tough || 0)*s, hps: (K.hps || 0)*s};
  if (P[3] === 'boost' && P[4]){ if (HEALS.has(P[4])){ out.dps = 0; out.tough = 0; } else if (WARDS.has(P[4])){ out.dps = 0; out.hps = 0; } else { out.hps = 0; out.tough = 0; } }
  return out;
}
/* the Armourer's Roll's pages: each calling's powers (a page filled gives that calling a small lasting lift, ROLL_PAGE) */
export const ROLL_PAGE = {dmg: .02, heal: .02};
export const pageOf = cls => Object.keys(POWERS).filter(id => POWERS[id][1] === cls);
export const POWER_LOOK = Object.fromEntries(Object.entries(PWR).map(([id, P]) => [id, P[9]]));
/* the callings whose page of the Armourer's Roll is filled (every power of theirs learned), read by a fight (sim/run.js) */
export function rollPages(g){ const R = g && g.forge && g.forge.roll; const out = new Set(); if (!R) return out; for (const c of ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard']){ const P = pageOf(c); if (P.length && P.every(id => R[id])) out.add(c); } return out; }

/* Powers that fit whoever wears them (the user, 12 Dec: "for legendary or other equips with skills, it should have dual
   skill options that appear depending on the class wearing it, so it doesn't seem locked to a specific class"). A
   library power made for one calling has a second face for every other calling: that calling's own power closest to it
   (the same mechanic first, then the same kind of good it does, then the most slot groups shared; ties by the page's
   order), so a knight's Iron Rally on a paladin is the paladin's own power, tied to the paladin's own skill. The strength
   sits at the same place in the second power's range as the roll sits in the first's (an ancestral above the top alike),
   so a fine roll is fine for everyone. Fixed tables, no dice: the same piece reads the same for anyone of a calling, the
   guild's heroes and every other guild's alike. Sets keep their type of hero (sim/types.js), the makers', the uniques'
   and the any-calling powers already fit everyone. */
export const CALLINGS = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'];
const goodOf = P => (P[4] && HEALS.has(P[4])) || P[3] === 'mend' || P[3] === 'wardTgt' ? 'heal' : (P[4] && WARDS.has(P[4])) || P[3] === 'wardAlly' ? 'ward' : 'harm';
const ALT = {};
/* the faces for a piece in a slot group (gp: w, o, a or j; none: any group the power rolls in): only powers of the other
   calling that roll in that group, so a ring's power stays one a ring could carry */
function altTable(gp){ const key = gp || '*'; if (ALT[key]) return ALT[key]; const T = {};
  for (const id of Object.keys(POWERS)){ const P = POWERS[id]; if (!CALLINGS.includes(P[1])) continue; T[id] = {[P[1]]: id};
    for (const c of CALLINGS){ if (c === P[1]) continue; let best = null, bs = -1;
      for (const q of pageOf(c)){ const Q = POWERS[q], ov = [...P[2]].filter(x => Q[2].includes(x)).length; if (gp ? !Q[2].includes(gp) : !ov) continue;
        const sc = (Q[3] === P[3] ? 8 : 0) + (goodOf(Q) === goodOf(P) ? 4 : 0) + ov; if (sc > bs){ bs = sc; best = q; } }
      T[id][c] = best || pageOf(c)[0]; } }
  return (ALT[key] = T); }
/* a power's face for each calling ({calling: power id}) on a piece of that slot, or null for one that fits everyone or a type of hero */
export const altsOf = (id, slot) => altTable(slot ? slotGroup(slot) : null)[id] || null;
const r3 = x => Math.round(x*1000)/1000;
/* a strength carried from one power's range to another's: the same place in it (an ancestral's above the top alike) */
export function alongRange(from, v, to){ const A = PWR[from], B = PWR[to]; if (!A || !B) return v; const [a, b] = A[5], [c, d] = B[5];
  if (v <= b + 1e-9){ const t = b > a ? Math.max(0, (v - a)/(b - a)) : 1; return r3(c + t*(d - c)); }
  const t = (v - b)/((b*POW_ANC - b) || 1); return r3(d + t*(d*POW_ANC - d)); }
/* the power a piece's power is for this wearer (a calling or a hero) on a piece in that slot: {id, v, own} (own: its first
   face), or null when it acts for nobody of that calling (a set's power for another type of hero) */
export function powerFor(id, v, who, slot){ if (!PWR[id]) return null; if (powerFits(id, who)) return {id, v, own: true};
  const cls = typeof who === 'string' ? who : who && who.cls, A = altsOf(id, slot), q = A && A[cls];
  return q ? {id: q, v: alongRange(id, v, q), own: false} : null; }

/* A whole set's power for a hero not of its type (the same ask, carried to sets on 12 Dec): the power of a set made for
   the wearer's own type closest to it (the same mechanic first, then the same kind of good, then an ancestral set's for
   an ancestral's, then the wearer's home type before their path's; ties by the sets' order). Its strength is that set's
   own, times the share of its whole the worn set has reached (an ancestral's lesser form, its great step alike). The
   set's own type keeps its power; a set for any hero fits everyone already. {id, v, own, set} or null. */
const goodK = k => { const F = FITK[k] || {}; return (F.hps || 0) > Math.max(F.dps || 0, F.tough || 0) ? 'heal' : (F.tough || 0) > (F.dps || 0) ? 'guard' : 'harm'; };
const SET_ALT = new Map();
export function setPowerFor(sid, n, h){ const S = SETS[sid]; if (!S || !h) return null; const id = S.power, P = SET_POWERS[id]; if (!P) return null; const v = setPowerV(sid, n);
  if (powerFits(id, h)) return {id, v, own: true, set: sid};
  const key = sid + '|' + (h.cls || '') + '|' + (h.sub || ''); let best = SET_ALT.get(key);
  if (best === undefined){ best = null; let bs = -1; const home = homeType(h.cls);
    for (const o of Object.keys(SETS)){ const T = SETS[o], Q = SET_POWERS[T.power]; if (!Q || !Q[1].startsWith('type:') || !powerFits(T.power, h)) continue;
      const sc = (Q[3] === P[3] ? 16 : 0) + (goodK(Q[3]) === goodK(P[3]) ? 8 : 0) + (!!T.steps === !!S.steps ? 4 : 0) + (T.type === home ? 2 : 0); if (sc > bs){ bs = sc; best = o; } }
    SET_ALT.set(key, best); }
  if (!best) return null; const B = SET_POWERS[SETS[best].power], base = P[5][0] || 1;
  return {id: SETS[best].power, v: Math.round(B[5][0]*(v/base)*1000)/1000, own: false, set: best}; }
