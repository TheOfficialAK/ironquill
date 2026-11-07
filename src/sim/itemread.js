/* Reading gear (iq-m5-158, the equipment spec's decision 1A, signed off 7 Nov): what the item card says about a piece,
   worked out from the fight's own formulas (sim/run.js heroFight) and the Steward's own rules (sim/guild.js
   stewardEquip, clearStash; sim/gear.js). Reads only: no dice, nothing written, so the card can be drawn anywhere.
   - The main number for a hero: damage a second for one who fights, toughness for whoever holds the front, healing a
     second for a healer (the paladin weighs both), whichever the piece moves most in their seat; with its change
     against what they wear now.
   - BEST FOR: every hero who could wear it, with their own change.
   - The Steward's line: what he would do with it and why, in plain words (by his real rule: a piece more than 2% better
     by his reckoning is fitted, never over one you chose; what nobody wants is sold or salvaged; a kept piece is kept).
   - Condition: the wearer's gear condition from the mending (sim/wear.js), never per piece (the 1 Nov decision). */
import { heroFight } from './run.js';
import { SLOTS, canUse, score, slotFor, gearStats } from './items.js';
import { isHealer, isTank } from './classes.js';
import { powerCap } from './realm.js';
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
  const A = numsOf(h, gear0), B = numsOf(h, gear1), seat = seatNums(h.cls), ch = {};
  for (const k of ['dps', 'tough', 'hps']) ch[k] = rel(B[k], A[k]);
  let main = seat[0];
  if (it.slot === 'weapon' && h.cls !== 'cleric') main = 'dps';
  else { const up = seat.filter(k => ch[k] > .001).sort((a, b) => ch[b] - ch[a]);      // the seat's number it raises most; else the one it lowers most
    if (up.length) main = up[0]; else { let best = -1; for (const k of seat){ const v = Math.abs(ch[k]); if (v > best + 1e-4){ best = v; main = k; } } } }
  if (main === 'hps' && !B.hps) main = seat.find(k => k !== 'hps') || 'dps';
  return {slot, cur, main, was: A, now: B, ch, same: cur === it};
}
/* the level from which a hero can wear a piece of this power (powerCap: level + 5's power) */
export function levelFor(power){ for (let L = 1; L <= 120; L++) if (powerCap(L) >= power) return L; return 120; }
/* BEST FOR: every hero of the guild who could wear it (by calling), with the change in their own main number; those it
   betters first. wearer: the hero who wears it now (shown as WEARS IT) */
export function bestForAll(G, it, wearer){
  const out = [];
  for (const [n, h] of Object.entries((G && G.heroes) || {})){ if (!canUse(h.cls, it)) continue;
    const lvOk = canUse(h.cls, it, h.lv || 1), worn = n === wearer;
    const R = worn ? null : readFor(h, it);
    out.push({name: n, cls: h.cls, worn, lvOk, from: lvOk ? null : levelFor(it.power), main: R ? R.main : seatNums(h.cls)[0], d: R ? R.ch[R.main] : 0, R}); }
  return out.sort((a, b) => (b.worn - a.worn) || (b.lvOk - a.lvOk) || (b.d - a.d));
}
/* who wears a piece now (by identity), or null */
export function wearerOf(G, it){ for (const [n, h] of Object.entries((G && G.heroes) || {})) for (const s of SLOTS) if ((h.gear || {})[s] === it) return {name: n, slot: s}; return null; }
const pct = v => `${v >= 0 ? '+' : '-'}${Math.abs(v*100) < 9.95 ? (Math.round(Math.abs(v)*1000)/10).toFixed(1).replace(/\.0$/, '') : Math.round(Math.abs(v)*100)}%`;
export const pctWord = pct;
/* the Steward's line for a piece, by where it is: worn, kept, in the stash or the pack, or loose (a shop, the floor, the
   auction: what it would do for the Company). Returns {text, tip} */
export function stewardWord(G, it, where){
  const W = wearerOf(G, it);
  if (W){ if (it.pinned) return {text: `Chosen by you: the Steward fits nothing over it on ${W.name}.`, tip: 'chosen'};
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
    if (!loose && !stewardMayFit(G, cur)) continue;
    const s0 = score(cur, h.cls), s1 = score(it, h.cls); if (!(s1 > s0*1.02)) continue;
    if (!pick || s1 - s0 > pick.up) pick = {n, up: s1 - s0}; }
  if (pick){ const R = readFor(G.heroes[pick.n], it), d = R.ch[R.main], tail = d > 0 ? `: ${pct(d)} ${MAIN_WORD[R.main]}` : '';
    if (loose) return {text: `It would suit ${pick.n}${tail}, more than anyone else here.`, tip: 'bestFor'};
    if (mode === 'none') return {text: `The Steward leaves gear to you; it would suit ${pick.n}${tail}.`, tip: 'fitGear:none'};
    return {text: `The Steward would put it on ${pick.n}${tail}, and nobody else gains more.`, tip: 'stewardLine'}; }
  const later = Object.entries(G.heroes || {}).find(([, h]) => canUse(h.cls, it, (h.lv || 1) + 5) && !canUse(h.cls, it, h.lv || 1) && score(it, h.cls) > score((h.gear || {})[slotFor({cls: h.cls, gear: h.gear || {}}, it)], h.cls));
  if (later) return {text: `${loose ? 'Worth keeping in mind' : 'The Steward keeps it'}: ${later[0]} can wear it from level ${levelFor(it.power)}.`, tip: 'stewardLine'};
  if (loose) return {text: 'Nobody here would wear it better than what they have.', tip: 'stewardLine'};
  const smith = ((G.rooms || {}).forge || 0) > 0, rank = {com: 0, unc: 1, rar: 2, epi: 3, leg: 4, anc: 5}[it.rar], bar = (G.charter || {}).purse === 'Save' ? 0 : (G.charter || {}).purse === 'Build' ? 3 : 2;
  return {text: smith ? 'The Steward would salvage it if the forge needs what it gives, else sell it: nobody here wears it better.' : `The Steward would ${rank <= bar ? 'salvage' : 'sell'} it: nobody here wears it better.`, tip: 'stashRule'};
}
/* the wearer's gear condition (the 1 Nov decision: no durability; the mending of sim/wear.js), or the plain word */
export function conditionOf(G, it){
  const W = wearerOf(G, it); if (!W) return null;
  const L = wornLine(G, W.name); if (!L) return {text: 'Condition: in good order', tip: 'condition'};
  return {text: 'Condition: ' + L.replace(/^gear: /, '').replace(/^gear being mended/, 'being mended'), tip: 'condition'};
}
/* the gear stats the card sums for a hero's whole kit (for the WORN NOW tab's lines) */
export const kitStats = h => gearStats({cls: h.cls, gear: h.gear || {}}).st;
export { gearSpot };

/* ------------------------------------------------------------------ the tips (added by view/tips.js), each with a HOW */
import { TRAIT_WORDS as TW, TRAIT_NAME as TN, PACE_WORD as PW, BASES as BS } from './bases.js';
export const READ_TIPS = {
  itemCard: {title: 'The item card', what: 'Everything about a piece: what it does for a hero in damage a second, toughness or healing a second, its base\'s trait, affixes, power, sockets, who it suits and what the Steward would do with it.', forWhat: 'Telling at a glance whether a piece is worth wearing, and for whom.', how: 'Tap any piece: on a hero\'s page, in the stash or the pack, in a shop, on the floor of a dungeon or in THE HAUL. Tap a line on the card for what it means.'},
  cardChange: {title: 'The change', what: 'How much the piece would raise or lower this hero\'s main number against what they wear in that slot now. Green and an arrow up is better; red and an arrow down is worse.', forWhat: 'Seeing an upgrade in what the hero actually does, not a score.', how: 'Tap a name under BEST FOR to see the card for that hero instead.'},
  wornNow: {title: 'Worn now', what: 'The piece the hero wears in that slot now. Its card marks with a small gold dot each affix the other piece lacks.', forWhat: 'Setting the two pieces side by side.', how: 'Tap THIS PIECE or WORN NOW at the top of the card to flip between them.'},
  dps: {title: 'Damage a second', what: 'The harm the hero does each second to one lesser foe with no armour: their blows with critical hits, and what their blades leave (a rogue\'s poison, a bleed, a warlock\'s curse and fiend). Skills come on top.', forWhat: 'Comparing weapons and gear for a hero who fights.', how: 'It rises with item power across all their gear, damage, attack speed and critical affixes, and gems. Each base strikes at its own pace, with its blow sized to match.'},
  tough: {title: 'Toughness', what: 'How much it takes to bring the hero down: their health against their armour, blocks, a rogue\'s slips and plate.', forWhat: 'Comparing gear for whoever holds the front.', how: 'It rises with item power, vitality, armour and block affixes, sapphires and emeralds, and plate on the body.'},
  hps: {title: 'Healing a second', what: 'How much the hero heals each second while they are healing someone.', forWhat: 'Comparing gear for a healer.', how: 'It rises with item power and healing power affixes. A crook adds a little more.'},
  bestFor: {title: 'Best for', what: 'Every hero of the guild who could wear the piece, with the change in their own main number. Those it betters are green; a hero not yet strong enough shows the level they can wear it from.', forWhat: 'Finding the hero a piece suits best.', how: 'Tap a name to see the card for that hero. To put it on them, open their page, tap the slot and WEAR it (gear changes hands only in one place).'},
  stewardLine: {title: 'The Steward\'s line', what: 'What the Steward would do with the piece and why: put it on the hero it betters most by his reckoning, keep it for someone who will soon wear it, or sell or salvage it.', forWhat: 'Knowing what will happen to a piece if you leave it to him.', how: 'He fits a piece only when it is clearly better for a hero, never over one you chose, and as the Charter\'s GEAR switch allows. Keep a piece for a hero or put it on yourself to decide.'},
  condition: {title: 'Condition', what: 'The wear on the wearer\'s gear after hard fights. Gear never breaks: light wear is mended as they go and never holds a contract; heavier wear is mended first.', forWhat: 'Knowing whether the hero\'s gear is fit to fight.', how: 'Mending goes faster with a smith: the hall\'s forge, a town\'s smithy or the forward camp\'s smith.'},
  socket: {title: 'An empty socket', what: 'A setting cut into the piece that can hold a gem.', forWhat: 'A little more from a piece: a ruby for damage, a sapphire for armour, an emerald for health, a topaz for critical hits, an onyx against one family of foes.', how: 'Sockets are cut at the forge (tier 2). Gems are set from the forge\'s GEMS tab, or by the Steward when the Purse is Arm.'},
  forgeMark: {title: 'Forge marks', what: 'What the forge has done to the piece: each tempering raises its power a little.', forWhat: 'Knowing how much more a piece can be improved.', how: 'Temper it at the forge, up to three times (four with a master smith of its kind).'},
  worth: {title: 'What it is worth', what: 'The gold a merchant pays for the piece, and the materials salvaging it gives.', forWhat: 'Knowing what a piece nobody wears brings in.', how: 'Sell or salvage it from the stash. The Steward clears out what nobody can use by the Purse, salvaging when the forge needs materials.'},
  itemWho: {title: 'Who can wear it', what: 'The callings whose kit takes this kind of piece, and the level from which a hero can wear its power.', forWhat: 'Knowing who a piece is for.', how: 'A hero can wear gear up to the power of their level and five more. Levels come from contracts.'},
  stashRule: {title: 'The stash keeps only upgrades', what: 'A piece nobody in the guild would wear better, now or within five levels, is sold or salvaged by the Steward.', forWhat: 'Keeping the stash to what matters.', how: 'Keep a piece for a hero, or lock it in the treasure room, to keep it whatever the Steward reckons.'},
  haul: {title: 'The haul', what: 'Every piece a contract brought out, finest first: who wears it and what it changed, and what went to the stash or the pack, or was sold or salvaged.', forWhat: 'Seeing what came of a contract in gear.', how: 'It closes each contract. After time away, Since you left keeps the same list folded under each contract: tap HAUL to open it. Tap a piece for its card.'},
  lootBeam: {title: 'Loot on the floor', what: 'A rare or finer piece lies where it fell under a beam of its rarity\'s colour, taller and brighter as the rarity climbs; epic and finer show their name on a plate.', forWhat: 'Seeing a fine find at once.', how: 'Tap a lying piece to read its card while the fight goes on. The party picks it up on its own once it is safe.'}
};
for (const [id, w] of Object.entries(TW)){ const B = Object.entries(BS).filter(([, b]) => b.trait === id).map(([n]) => n), arm = ['plate', 'leather', 'cloth'].includes(id);
  READ_TIPS['base:' + id] = {title: TN[id], what: `${w}.`, forWhat: arm ? 'A small trait every piece of body armour of this kind gives its wearer.' : `A small trait of the ${B.join(' and ')}, the base of the piece.`, how: arm ? 'It comes from the chest piece a hero wears; the other pieces of armour do not add to it.' : (BS[B[0]] || {}).kind === 'shield' ? 'It works while the shield is in the off hand.' : 'It works while the weapon is in the weapon hand. Look for the base in a piece\'s name.'}; }
for (const [k, w] of Object.entries(PW)) READ_TIPS['pace:' + k] = {title: `${w} pace`, what: `A ${w.toLowerCase()} weapon strikes ${k === 'steady' ? 'at the calling\'s own pace' : k === 'slow' ? 'less often, each blow heavier' : 'more often, each blow lighter'}: damage a second stays about the same across a calling\'s weapons.`, forWhat: 'How a weapon fights, not how strong it is.', how: 'Each base has its pace: a dirk is very fast, an arming sword or a recurve fast, a broadsword steady, a mace or a war axe slow. Look for the base in a piece\'s name.'};
