/* Reading gear (iq-m5-158, the equipment spec's decision 1A, signed off 7 Nov): what the item card says about a piece,
   worked out from the fight's own formulas (sim/run.js heroFight) and the Steward's own rules (sim/guild.js
   stewardEquip, clearStash; sim/gear.js). Reads only: no dice, nothing written, so the card can be drawn anywhere.
   - The main number for a hero: damage a second for one who fights, toughness for whoever holds the front, healing a
     second for a healer (the paladin weighs both), whichever the piece moves most in their seat; with its change
     against what they wear now.
   - who can wear it: every hero who could wear it, with their own change.
   - The Steward's line: what he would do with it and why, in plain words (by his real rule, since iq-m5-170 by the card's
     own numbers: a piece that raises the number the hero's seat is judged by more than about 2% is fitted (sim/run.js
     fitGain), never over one you chose; what nobody wants is sold or salvaged; a kept piece is kept).
   - Condition: the wearer's gear condition from the mending (sim/wear.js), never per piece (the 1 Nov decision). */
import { spct } from './numfmt.js';
import { heroFight, fitGain, cardMain } from './run.js';
import { ALL_SLOTS as SLOTS, canUse, score, slotFor, gearStats, setsWorn, RARITIES, AFFIXES_BY_RARITY } from './items.js';
import { SETS as SET_TABLE } from './setdata.js';
import { isHealer, isTank } from './classes.js';
import { powerCap, RANK_K } from './realm.js';
import { stewardMayFit, gearSpot, keptFor } from './gear.js';
import { wornLine } from './wear.js';
import { awayNames } from './company.js';

export const MAIN_WORD = {dps: 'damage a second', tough: 'toughness', hps: 'healing a second'};
export const MAIN_SHORT = {dps: 'damage a second', tough: 'toughness', hps: 'healing a second'};
/* the numbers a seat is judged by: a cleric heals, the front holds, everyone else fights */
export const seatNums = cls => cls === 'cleric' ? ['hps', 'tough'] : cls === 'paladin' ? ['tough', 'dps', 'hps'] : isTank(cls) ? ['tough', 'dps'] : ['dps', 'tough'];
/* a hero's three numbers in the gear given (shown units: times the level's number scale) */
export function numsOf(h, gear){ const F = heroFight(h, gear); return {dps: F.dps*F.ns, tough: F.tough*F.ns, hps: F.hps*F.ns, pace: F.pace, blow: F.blow*F.ns, period: F.period}; }
const rel = (a, b) => b > 0 ? a/b - 1 : (a > 0 ? 1 : 0);
/* what a piece does for a hero in a slot (the slot it would go in when not given): the numbers worn now and with it,
   each change, and the main one (the seat's number the piece moves most; a weapon is a fighter's damage a second) */
export function readFor(h, it, sl){
  const slot = sl || slotFor({cls: h.cls, gear: h.gear || {}}, it), cur = (h.gear || {})[slot] || null;
  const gear0 = Object.assign({}, h.gear || {}), gear1 = Object.assign({}, h.gear || {}, {[slot]: it});
  const A = numsOf(h, gear0), B = numsOf(h, gear1), ch = {};
  for (const k of ['dps', 'tough', 'hps']) ch[k] = rel(B[k], A[k]);
  const main = cardMain(h.cls, it, ch, !!B.hps);      // the seat's number it raises most; else the one it lowers most (sim/run.js, the Steward reads the same: never fitted when it falls)
  return {slot, cur, main, was: A, now: B, ch, same: cur === it};
}
/* the level from which a hero can wear a piece of this power (powerCap: level + 5's power) */
export function levelFor(power, rar){ for (let L = 1; L <= 120; L++) if (powerCap(L, rar) >= power) return L; return 120; }
/* who can wear it: every hero of the guild who could wear it (by calling), with the change in their own main number; those it
   betters first. wearer: the hero who wears it now (shown as WEARS IT) */
export function bestForAll(G, it, wearer){
  const out = [];
  for (const [n, h] of Object.entries((G && G.heroes) || {})){ if (!canUse(h.cls, it)) continue;
    const lvOk = canUse(h.cls, it, h.lv || 1), worn = n === wearer;
    const R = worn ? null : readFor(h, it);
    out.push({name: n, cls: h.cls, worn, lvOk, from: lvOk ? null : levelFor(it.power, it.rar), main: R ? R.main : seatNums(h.cls)[0], d: R ? R.ch[R.main] : 0, R}); }
  return out.sort((a, b) => (b.worn - a.worn) || (b.lvOk - a.lvOk) || (b.d - a.d));
}
/* who wears a piece now (by identity), or null */
export function wearerOf(G, it){ for (const [n, h] of Object.entries((G && G.heroes) || {})) for (const s of SLOTS) if ((h.gear || {})[s] === it) return {name: n, slot: s}; return null; }
const pct = v => spct(v);      // (one formatter, sim/numfmt.js, iq-m5-215)
export const pctWord = pct;
/* the Steward's line for a piece, by where it is: worn, kept, in the stash or the pack, or loose (a shop, the floor, the
   auction: what it would do for the Company). Returns {text, tip} */
export function stewardWord(G, it, where){
  const W = wearerOf(G, it);
  if (W && it.set && SET_TABLE[it.set.id] && (setsWorn(G.heroes[W.name].gear || {})[it.set.id] || []).length >= SET_TABLE[it.set.id].pieces.length && !it.pinned)
    return {text: `Part of the whole of ${SET_TABLE[it.set.id].name} on ${W.name}: the Steward weighs the set as one against the best single pieces.`, tip: 'setPlan'};      // (iq-m5-303, the Steward's set plan)
  if (W){ if (it.pinned) return {text: `Chosen by you: it stays on ${W.name} until something better comes in.`, tip: 'chosen'};
    return {text: `${W.name} wears it. The Steward fits something over it only when a piece is clearly better for ${W.name}.`, tip: 'stewardLine'}; }
  if (keptFor(G, it)) return {text: `Kept for ${it.keepFor}: the Steward will not sell it or give it to anyone else.`, tip: 'keepFor'};
  if (it.forHero && G.heroes[it.forHero]) return {text: `Made for ${it.forHero}: it waits at the forge for them.`, tip: 'tre:commission'};
  if (it.locked) return {text: 'Locked in the treasure room: the Steward leaves it there.', tip: 'locked'};
  const inStash = (G.stash || []).includes(it), inPack = ((((G.company || {}).pack || {}).items) || []).includes(it);
  const away = new Set(awayNames(G)), mode = (G.charter || {}).fitGear || 'all', loose = where === 'shop' || where === 'floor' || where === 'auction' || (!inStash && !inPack);      // (a piece on a shelf, the floor or the block is not the guild's yet)
  // who the Steward's own rule would fit it on: more than 2% better by his reckoning, a slot he may fit, the biggest gain
  let pick = null;
  for (const [n, h] of Object.entries(G.heroes || {})){ if (!canUse(h.cls, it, h.lv || 1)) continue; if (inStash && away.has(n)) continue;
    const sl = slotFor({cls: h.cls, gear: h.gear || {}}, it), cur = (h.gear || {})[sl];
    if (!loose && !stewardMayFit(G, cur, it)) continue;
    const F = fitGain(h, it, sl); if (!F.ok) continue;      // (his rule, by the card's numbers: iq-m5-170, sim/run.js fitGain)
    if (!pick || F.gain > pick.up) pick = {n, up: F.gain}; }
  if (pick){ const R = readFor(G.heroes[pick.n], it), d = R.ch[R.main], tail = d > 0 ? `: ${pct(d)} ${MAIN_WORD[R.main]}` : '';
    if (loose) return {text: `It would suit ${pick.n}${tail}, more than anyone else here.`, tip: 'bestFor'};
    if (mode === 'none') return {text: `The Steward leaves gear to you; it would suit ${pick.n}${tail}.`, tip: 'fitGear:none'};
    return {text: `The Steward would put it on ${pick.n}${tail}: the biggest gain in what any hero's seat is judged by.`, tip: 'stewardLine'}; }
  const later = Object.entries(G.heroes || {}).find(([, h]) => canUse(h.cls, it, (h.lv || 1) + 5) && !canUse(h.cls, it, h.lv || 1) && score(it, h.cls) > score((h.gear || {})[slotFor({cls: h.cls, gear: h.gear || {}}, it)], h.cls));
  if (later) return {text: `${loose ? 'Worth keeping in mind' : 'The Steward keeps it'}: ${later[0]} can wear it from level ${levelFor(it.power, it.rar)}.`, tip: 'stewardLine'};
  if (loose) return {text: 'Nobody here would wear it better than what they have.', tip: 'stewardLine'};
  const smith = ((G.rooms || {}).forge || 0) > 0, rank = {com: 0, unc: 1, rar: 2, epi: 3, exa: 4, leg: 5, anc: 6}[it.rar], bar = (G.charter || {}).purse === 'Save' ? 0 : (G.charter || {}).purse === 'Build' ? 3 : 2;
  return {text: smith ? 'The Steward would salvage it if the forge needs what it gives, else sell it: nobody here wears it better.' : `The Steward would ${rank <= bar ? 'salvage' : 'sell'} it: nobody here wears it better.`, tip: 'stashRule'};
}
/* a hero's close friends (Friendly or better, sim/people.js bonds): who a sworn friend affix fights for */
export function swornOf(G, name){ const out = []; for (const [k, v] of Object.entries((G && G.bonds) || {})){ if (!(v > .25)) continue; const ab = k.split('|'); if (ab.length !== 2) continue;
  const o = ab[0] === name ? ab[1] : ab[1] === name ? ab[0] : null; if (o && G.heroes && G.heroes[o]) out.push(o); } return out.sort(); }
/* the wearer's gear condition (the 1 Nov decision: no durability; the mending of sim/wear.js), or the plain word */
export function conditionOf(G, it){
  const W = wearerOf(G, it); if (!W) return null;
  const L = wornLine(G, W.name); if (!L) return {text: 'Condition: in good order', tip: 'condition'};
  return {text: 'Condition: ' + L.replace(/^gear: /, '').replace(/^gear being mended/, 'being mended'), tip: 'condition'};
}
/* the gear stats the card sums for a hero's whole kit (for the WORN NOW tab's lines) */
export const kitStats = h => gearStats({cls: h.cls, sub: h.sub, gear: h.gear || {}}).st;
export { gearSpot };

/* ------------------------------------------------------------------ the tips (added by view/tips.js), each with a HOW */
import { TRAIT_WORDS as TW, TRAIT_NAME as TN, PACE_WORD as PW, BASES as BS } from './bases.js';
import { POWERS, powerText, powerRange } from './powers.js';
export const READ_TIPS = {
  itemCard: {title: 'The item card', what: 'What a piece is, who has it on, what it does and what it gives them. A piece nobody wears stands beside the one worn in its place, by the hero whose page is open or else the one of the Company it suits best, with what would change. MORE ABOUT IT holds the rest.', forWhat: 'Telling at a glance whether a piece is worth wearing, and for whom.', how: 'Tap any piece: on a hero\'s page, in the stash or the pack, in a shop, on the floor of a dungeon or in THE HAUL. Tap a line on the card for what it means.'},
  cardChange: {title: 'The change', what: 'How much stronger or weaker the piece makes this hero overall against what they wear in that slot now, then in damage, toughness and healing. On a piece they already wear, against nothing in its place. Green is better; red is worse.', forWhat: 'Seeing an upgrade in what the hero actually does, not a score.', how: 'Open a hero\'s page and tap the slot to set the pieces against what that hero wears.'},
  wornNow: {title: 'What they wear now', what: 'The piece the hero wears in that slot now, and would take off for this one. Like bonuses stand on one line across; a small arrow shows where this piece gives more or less.', forWhat: 'Setting the two pieces side by side.', how: 'Tap the worn piece on the card to read it whole; BACK returns to the other.'},
  dps: {title: 'Damage a second', what: 'The harm the hero does each second to one lesser foe with no armour: their blows with critical hits, and what their blades leave (a rogue\'s poison, a bleed, a warlock\'s curse and fiend). Skills come on top.', forWhat: 'Comparing weapons and gear for a hero who fights.', how: 'It rises with item power across all their gear, damage, attack speed and critical affixes, and gems. Each base strikes at its own pace, with its blow sized to match.'},
  tough: {title: 'Toughness', what: 'How much it takes to bring the hero down: their health against their armour, blocks, a rogue\'s slips and plate.', forWhat: 'Comparing gear for whoever holds the front.', how: 'It rises with item power, vitality, armour and block affixes, sapphires and emeralds, and plate on the body.'},
  hps: {title: 'Healing a second', what: 'How much the hero heals each second while they are healing someone.', forWhat: 'Comparing gear for a healer.', how: 'It rises with item power and healing power affixes. A crook adds a little more.'},
  bestFor: {title: 'Who can wear it', what: 'Every hero of the guild who could wear the piece, with how much stronger or weaker it makes them overall. Those it betters are green; a hero not yet strong enough shows the level they can wear it from.', forWhat: 'Finding the hero a piece suits best.', how: 'Open a piece in THE STASH: GIVE beside a name hands it to that hero. The Steward gives it to the one it is better for if you leave it.'},
  stewardLine: {title: 'The Steward\'s line', what: 'What the Steward would do with the piece and why: put it on the hero it betters most, keep it for someone who will soon wear it, or sell or salvage it.', forWhat: 'Knowing what will happen to a piece if you leave it to him.', how: 'He fits a piece when it makes the hero stronger by the numbers their place is judged by (damage, toughness or healing a second), never over one you chose, as the Charter\'s GEAR switch allows. Keep a piece for a hero or put it on yourself to decide.'},
  condition: {title: 'Condition', what: 'The wear on the wearer\'s gear after hard fights. Gear never breaks: light wear is mended as they go and never holds a contract; heavier wear is mended first.', forWhat: 'Knowing whether the hero\'s gear is fit to fight.', how: 'Mending goes faster with a smith: the hall\'s forge, a town\'s smithy or the forward camp\'s smith.'},
  socket: {title: 'An empty socket', what: 'A setting cut into the piece that can hold a gem.', forWhat: 'A little more from a piece: a ruby for damage, a sapphire for armour, an emerald for health, a topaz for critical hits, an onyx against one family of foes.', how: 'Sockets are cut at the forge (tier 2). Gems are set on the forge\'s IMPROVE A PIECE tab with the piece chosen, or by the Steward when the Purse is Arm.'},
  gemsKept: {title: 'Gems kept', what: 'Where this piece\'s gems went when it was replaced, or the gems it took from the piece it replaced.', forWhat: 'Knowing no gem is ever lost with a piece.', how: 'Nothing to do: the guild moves a replaced piece\'s gems into the new one\'s free sockets and puts the rest in the forge\'s pouch (the pack while the Company is away); the Steward sets the pouch\'s best in empty sockets.'},
  forgeMark: {title: 'Forge marks', what: 'What the forge has done to the piece: each tempering raises its power a little.', forWhat: 'Knowing how much more a piece can be improved.', how: 'Temper it at the forge, up to three times (four with a master smith of its kind).'},
  worth: {title: 'What it is worth', what: 'The gold a merchant pays for the piece, and the materials salvaging it gives.', forWhat: 'Knowing what a piece nobody wears brings in.', how: 'Sell or salvage it from the stash. The Steward clears out what nobody can use by the Purse, salvaging when the forge needs materials.'},
  itemWho: {title: 'Who can wear it', what: 'The callings whose kit takes this kind of piece, and the level from which a hero can wear its power.', forWhat: 'Knowing who a piece is for.', how: 'A hero can wear gear up to the power of their level and five more. Levels come from contracts.'},
  stashRule: {title: 'The stash keeps only upgrades', what: 'A piece nobody in the guild would wear better, now or within five levels, is sold or salvaged by the Steward.', forWhat: 'Keeping the stash to what matters.', how: 'Keep a piece for a hero, or lock it in the treasure room, to keep it whatever the Steward reckons.'},
  haul: {title: 'The haul', what: 'Every piece a contract brought out, its best find first, then by what came of it: worn (and what it changed), to the pack or stash (for whom), salvaged (into what), sold (for how much). A legendary is never sold or left behind.', forWhat: 'Seeing what came of a contract in gear.', how: 'It closes each contract. After time away, Since you left keeps the same list folded under each contract: tap HAUL to open it. Tap a piece for its card.'},
  affixRange: {title: 'How good a bonus is', what: 'The word on the right of a bonus says where its value sits in the range it could have: strong, fair or weak.', forWhat: 'Telling a good roll from a poor one of the same affix.', how: 'The tier follows the piece\'s power: finer and deeper finds roll higher tiers. A reforge at the forge (tier 2) rolls the affix its wearer wants least again, in the range of its tier.'},
  topRoll: {title: 'The best', what: 'A bonus marked the best, in gold: its value is in the top tenth of what it could have been.', forWhat: 'A piece worth keeping and tempering rather than replacing.', how: 'Any affix can roll one. Only luck brings it, so a reforge may lose it as well as find it.'},
  greaterRoll: {title: 'A greater roll', what: 'An ancestral piece\'s first affix is greater: half again its tier\'s value, drawn in gold with a star.', forWhat: 'The strongest affix a piece can carry.', how: 'Only ancestral pieces roll one: the finest finds, likeliest deep in the hardest grades. A reforge never touches it.'},
  fightAffix: {title: 'Affixes that act in the fight', what: 'Ten affixes do something you can see the party do on its own: a finisher, close quarters, far shot, bleeding, searing and chilling blows, a skill-tied affix, shoulder to shoulder, second wind, sworn friend and road-hardened.', forWhat: 'Gear that changes how a hero fights, not only how hard.', how: 'They roll on gear found, bought or forged, beside the older affixes, each on the slots that suit it. Watch a fight to see them work.'},
  swornWho: {title: 'Sworn friends', what: 'The heroes this one is close to: Friendly or better. A sworn friend affix adds its damage while one of them fights in the same party.', forWhat: 'Knowing whether the affix will work in the Company.', how: 'Bonds grow from fights side by side, heals and rescues on contracts. Put close friends in the same party.'},
  lootBeam: {title: 'Loot on the floor', what: 'A rare or finer piece lies where it fell under a beam of its rarity\'s colour, taller and brighter as the rarity climbs; epic and finer show their name on a plate.', forWhat: 'Seeing a fine find at once.', how: 'Tap a lying piece to read its card while the fight goes on. The party picks it up on its own once it is safe.'}
};
for (const [id, w] of Object.entries(TW)){ const B = Object.entries(BS).filter(([, b]) => b.trait === id).map(([n]) => n), arm = ['plate', 'leather', 'cloth'].includes(id), K = (BS[B[0]] || {}).kind;
  const off = ['shield', 'hatchet', 'quiver', 'tome', 'lute'].includes(K), what = id === 'parry' ? 'A small trait of any dagger carried in the off hand.' : arm ? 'A small trait every piece of body armour of this kind gives its wearer.' : `A small trait of the ${B.join(' and ')}, the base of the piece.`;
  READ_TIPS['base:' + id] = {title: TN[id], what: `${w}.`, forWhat: what, how: arm ? 'It comes from the chest piece a hero wears; the other pieces of armour do not add to it.' : id === 'parry' ? 'It works while a dagger is in the off hand: a rogue carries one there. In the weapon hand a dagger has its own base\'s trait instead.' : K === 'shield' ? 'It works while the shield is in the off hand.' : off ? 'It works while the piece is in the off hand. Look for the base in a piece\'s name.' : 'It works while the weapon is in the weapon hand. Look for the base in a piece\'s name.'}; }
for (const [k, w] of Object.entries(PW)) READ_TIPS['pace:' + k] = {title: `${w} pace`, what: `A ${w.toLowerCase()} weapon strikes ${k === 'steady' ? 'at the calling\'s own pace' : k === 'slow' ? 'less often, each blow heavier' : 'more often, each blow lighter'}: damage a second stays about the same across a calling\'s weapons.`, forWhat: 'How a weapon fights, not how strong it is.', how: 'Each base has its pace: a dirk is very fast, an arming sword or a recurve fast, a broadsword steady, a mace or a war axe slow. Look for the base in a piece\'s name.'};
/* the ten fight affixes' own tips (iq-m5-170), each with what it does, how it is seen and how to get it */
const AFX_TIP = {
  finisher: ['Finisher', 'Extra damage to a foe below a third of its health. A killing blow it helped lands with a sharper spark.', 'Finishing off what the party has worn down, faster.', 'Rolls on weapons and gloves.'],
  close: ['Close quarters', 'Extra damage to a foe within two paces.', 'The front line and the berserker\'s axe: anyone who fights up close.', 'Rolls on weapons and body armour. A ranger or a caster keeps their distance and gets little from it.'],
  far: ['Far shot', 'Extra damage to a foe more than four paces away.', 'Archers and casters, who already keep their distance.', 'Rolls on weapons and gloves. A fighter in the thick of it gets little from it.'],
  bleed: ['Bleeding blows', 'A chance each blow opens a bleed: half the blow again over four seconds, shown as red drips on the foe.', 'Harm that keeps working while the hero turns to the next foe.', 'Rolls on weapons and rings.'],
  sear: ['Searing blows', 'A chance each blow sets the foe burning for two fifths of the blow over three seconds, shown as flame on the foe.', 'More harm over time; fire also stops a troll\'s wounds knitting.', 'Rolls on weapons and amulets.'],
  chill: ['Chilling blows', 'A chance each blow chills the foe: it moves slower a moment and a lesser foe\'s next blow comes later, shown as frost on the foe.', 'Holding foes back from the healers and the back line.', 'Rolls on weapons and amulets.'],
  skill: ['Skill-tied', 'One named skill recovers faster. It works only for a hero of that skill\'s calling who carries it.', 'More of a hero\'s best skill in every fight.', 'Rolls on helms, amulets and off-hand pieces, naming a skill of a calling that can wear the piece.'],
  shoulder: ['Shoulder to shoulder', 'The hero takes less while an ally stands beside them, shown as a faint link between the two.', 'A front line that holds together.', 'Rolls on body armour and boots. Keep the hero close to the others: the party\'s walk and its plan do.'],
  wind: ['Second wind', 'Once a fight, when the hero falls below 30% of their health, they heal a share of it over three seconds, shown as a green breath rising.', 'Coming back from the brink without a healer\'s help.', 'Rolls on body armour and amulets.'],
  sworn: ['Sworn friend', 'Extra damage while a close friend (Friendly or better) fights in the same party. The card names who.', 'Rewarding friends who fight together.', 'Rolls on rings and trinkets. Bonds grow from fights, heals and rescues side by side.'],
  road: ['Road-hardened', 'The hero\'s gear wears slower after hard fights, so it needs less mending: the card\'s condition line shows it.', 'Less time held at camp for mending.', 'Rolls on boots and gloves. A smith still mends faster.']};
for (const [k, [title, what, forWhat, how]] of Object.entries(AFX_TIP)) READ_TIPS['stat:' + k] = {title, what, forWhat, how, page: 'reading'};
/* legendary and ancestral powers (iq-m5-199, the equipment spec's 5A): each power's tip, the Roll and imprinting */
const CLS_WORD = {knight: 'a knight', paladin: 'a paladin', berserker: 'a berserker', ranger: 'a ranger', rogue: 'a rogue', mage: 'a mage', warlock: 'a warlock', cleric: 'a cleric', bard: 'a bard'};
const SLOT_GROUP_WORD = {w: 'weapons', o: 'off-hand pieces', a: 'armour', j: 'amulets, rings and trinkets'};
const SLOT_GROUP_LIST = {w: ['weapons'], o: ['off-hand pieces'], a: ['armour'], j: ['amulets', 'rings', 'trinkets']};
const andList = L => L.length < 2 ? L[0] || '' : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
for (const [id, P] of Object.entries(POWERS)){ const [lo, hi] = powerRange(id), where = andList(P[2].split('').flatMap(c => SLOT_GROUP_LIST[c])), luck = P[6] === 'luck';
  const val = v => P[6] === 'pc' ? `${Math.abs(v*100) < 9.95 ? Math.round(v*1000)/10 : Math.round(v*100)}%` : `${Math.round(v*10)/10} seconds`;
  READ_TIPS['power:' + id] = {title: P[0], what: `${P[1] === 'any' ? 'A legendary power any calling can use' : `${CLS_WORD[P[1]][0].toUpperCase() + CLS_WORD[P[1]].slice(1)}'s legendary power`}: ${powerText(id, luck ? hi : (lo + hi)/2).replace(/\.$/, '')}.${luck ? '' : ` A legendary rolls its strength between ${val(lo)} and ${val(hi)}; an ancestral rolls the stronger version, above that.`}`,
    forWhat: P[4] ? 'It changes one of the calling\'s skills, so it works only while the hero carries that skill among their four.' : 'It works on its own in every fight. Its name rises over the hero in orange when it fires.',
    how: `Rolls on legendary and ancestral ${where}${P[1] === 'any' ? '' : ` that ${CLS_WORD[P[1]]} can wear`}: found on harder floors, bought, forged, or imprinted at the forge from the Armourer's Roll once learned.`, page: 'reading'}; }
Object.assign(READ_TIPS, {
  legPower: {title: 'A legendary power', what: 'A named power a legendary or ancestral piece carries: most tied to one of a calling\'s skills, some for anyone. Its strength shows with the range it rolls in; an ancestral rolls the stronger version.', forWhat: 'A piece that changes how a hero fights: its name rises over them in orange when it fires, and the chronicle says so the first time in a contract.', how: 'Legendary pieces drop from Grade IV and ancestral ones deep in Grades VII and VIII; the forge can also forge them or imprint one. A power made for one calling turns to the wearer\'s own on anyone else: the card shows the one for its hero, and the other callings\' under it.', page: 'reading'},
  powerRange: {title: 'How well a power rolled', what: 'The word beside a power says where its strength sits in the range it rolls in, a legendary\'s or, for an ancestral, the stronger one above it: strong, fair, weak, or the best in gold.', forWhat: 'Telling a strong roll of a power from a weak one.', how: 'Only luck sets it. Salvaging a stronger piece teaches the Armourer\'s Roll the stronger strength.', page: 'reading'},
  powerTurns: {title: 'A power for every calling', what: 'A power made for one calling, or a whole set made for one type of hero, works as made for its own. On anyone else it turns to the nearest power of the wearer\'s own calling or type, tied to their own skills.', forWhat: 'No legendary piece or set is wasted on the wrong hero: whoever wears it gets a power that works for them.', how: 'The strength sits at the same place in the new power\'s range as the roll did in the first (a set\'s at the same share of its whole), so a fine roll is fine for everyone. The bright power is the one for the card\'s hero; the dimmed ones are what it becomes for others. The change shown on the card counts it.', page: 'reading'},
  powerIdle: {title: 'A power at rest', what: 'This power does nothing for this hero: it changes a skill they do not carry, or it is a set\'s power for another type of hero.', forWhat: 'Knowing why a fine piece may not be the best for them.', how: 'Give the piece to a hero of its calling (THE STASH shows who can wear it), or carry the skill: a hero carries four skills, and you can choose them on their page.', page: 'reading'},
  roll: {title: 'The Armourer\'s Roll', what: 'The forge\'s record of the legendary powers it has learned, each at the best strength learned, page by page for each calling.', forWhat: 'Giving a spare legendary a purpose, and setting a learned power on an epic piece (IMPRINT). A calling\'s page filled lifts its heroes\' damage and healing a little for good.', how: 'Salvage a legendary or ancestral piece whose power the Roll lacks or holds weaker, and the forge learns it; the Steward salvages one nobody wants rather than sell it. The named uniques\' powers cannot be learned. See THE ARMOURER\'S ROLL on the forge\'s tab THE FORGE.', page: 'forge'},
  imprint: {title: 'Imprinting', what: 'The forge sets a power from the Armourer\'s Roll on an epic piece, at the Roll\'s strength, and the piece becomes legendary. Its affixes stay.', forWhat: 'Making a good epic piece into the legendary a hero needs.', how: 'A tier 3 forge, a power the Roll knows that suits the piece\'s slot and its callings, gold, grave essence, ember shards and a day\'s work. On the forge\'s IMPROVE A PIECE tab choose the piece, then Imprint a power; OTHER POWER picks the power.', page: 'forge'},
  rollLearn: {title: 'A power to learn', what: 'Salvaging this piece would teach the forge its power for the Armourer\'s Roll: a power the Roll lacks, or holds at a weaker strength.', forWhat: 'Knowing what a spare legendary is worth beyond its materials.', how: 'Salvage it from the STASH, or leave it: the Steward salvages a legendary nobody wears better rather than sell it. It needs the forge built.', page: 'forge'},
  reforgePlan: {title: 'What a reforge does', what: 'Before you pay, the forge says which affix it would roll again (the Steward\'s pick, the one the wearer wants least, or the one you chose; never a greater one) and the range the new affix rolls in.', forWhat: 'Deciding whether a reforge is worth the gold.', how: 'A tier 2 forge. A runesmith rolls at the piece\'s full tier and keeps the best of three rolls.', page: 'forge'},
  reforgeChoose: {title: 'Choose the affix', what: 'The reforge\'s card on the forge\'s IMPROVE A PIECE tab lists every affix it could roll again, the Steward\'s pick marked; tap the one you want rolled.', forWhat: 'Keeping an affix you like that the Steward would roll away, or rolling one you want gone.', how: 'On the IMPROVE A PIECE tab of a tier 2 forge tap a piece, then Reforge an affix; under WHICH AFFIX ROLLS AGAIN tap the one you want, then ORDER IT. The Steward\'s own reforges always take his pick. A greater affix is never rolled again.', page: 'forge'}
});

/* what a piece's rank is worth, in a line for its page (452): its power over the rank below at the same level, its bonuses */
const RW = {com: 'common', unc: 'uncommon', rar: 'rare', epi: 'epic', exa: 'exalted', leg: 'legendary', anc: 'ancestral'}, NB = ['no', 'one', 'two', 'three', 'four', 'five'];
export function rankWords(it){ const i = RARITIES.indexOf(it.rar); if (i < 0 || it.keepsake) return null; if (!i) return 'The plainest rank: any other is stronger at the same level.';
  const lo = RARITIES[i - 1], up = Math.round((RANK_K[it.rar]/RANK_K[lo] - 1)*100), n = AFFIXES_BY_RARITY[it.rar];
  return `${RW[it.rar].replace(/^./, c => c.toUpperCase())}: ${up}% more power than ${/^[aeiou]/.test(RW[lo]) ? 'an' : 'a'} ${RW[lo]} piece of its level, ${NB[n]} bonus${n === 1 ? '' : 'es'}${it.rar === 'leg' || it.rar === 'anc' ? ' and a power' : ''}.`; }
