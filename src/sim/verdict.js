/* One verdict for a piece (the owner, 14 Dec: "it's either better or it's not. if no, pass to the next hero that needs
   it and it's better gear, if not, scrap, if not worth the scrap, sell"). The item card, the shops' rows, the pack and
   the stash all read this one function, so a piece never reads better on one screen and worse on the next.
   - Better is one measure, the one the Steward gives gear by (sim/run.js fitGain): how much stronger the hero is in
     their place in the party, their damage, toughness and healing a second weighted by what their seat is judged by,
     and better only past his bar (FIT.bar, about 2%). Never a toughness-up, damage-down split that reads both ways.
   - Who it goes to: the first in the order gear goes (sim/gearfirst.js gearOrder: the founders, seats 5 and 6, the rest)
     for whom it is better. A stash piece goes by the stash's own plan (held or an upgrade now), which is the same rule.
   - Nobody gains: a stash piece the stash keeps stays (kept for later, a spare, a set's only copy); otherwise scrapped
     or sold by the one rule clearStash uses (sim/guild.js clearWay: scrapped when the guild needs what it gives, or by
     the Purse without a smith; sold when not worth the scrap). A piece on a shelf or the floor is simply no gain.
   G.nowOf: the guild with a contract's heroes as they stand (view/itemcard.js nowGuild), kept apart from its record.
   Reads only: no dice, nothing written. Cached a moment per piece so a list can ask for every row each frame. */
import { canUse, slotFor, sellPrice, salvageYield, MATERIALS, ALL_SLOTS } from './items.js';
import { fitGain } from './run.js';
import { gearOrder, planNow, STASH_KEEP, buyFor } from './gearfirst.js';
import { keptFor, keptFrom, gearSpot } from './gear.js';
import { clearWay, clearNeed } from './guild.js';
import { keepSetPiece } from './sets.js';
import { spct } from './numfmt.js';

const members = G => ((G.company || {}).members || []).filter(n => G.heroes && G.heroes[n]);
const packItems = G => ((((G.company || {}).pack || {}).items) || []);
const wearer = (G, it) => { for (const [n, h] of Object.entries((G && G.heroes) || {})) for (const s of ALL_SLOTS) if ((h.gear || {})[s] === it) return n; return null; };
export const gainWord = v => spct(v);
/* the materials a piece salvages into, in words: "3 iron scrap, 2 arcane dust" */
export const matsWord = it => Object.entries(salvageYield(it) || {}).map(([k, v]) => `${v} ${MATERIALS[k].toLowerCase()}`).join(', ');

/* every hero who could wear it by calling: {name, cls, lvOk, from (level), gain, ok, slot, worn}, those it betters first in
   the order gear goes, then the rest by their gain */
export function gainsOf(G, it){
  const order = gearOrder(G), at = n => { const i = order.indexOf(n); return i < 0 ? 1e6 : i; }, W = wearer(G, it), out = [];
  for (const [n, h] of Object.entries((G && G.heroes) || {})){ if (!canUse(h.cls, it)) continue;
    const lvOk = canUse(h.cls, it, h.lv || 1), worn = n === W, sl = slotFor({cls: h.cls, gear: h.gear || {}}, it);
    const F = worn ? null : fitGain(h, it, sl), kept = keptFrom(G, it, n) || !!(it.forHero && it.forHero !== n && G.heroes[it.forHero]);
    out.push({name: n, cls: h.cls, lvOk, worn, slot: sl, gain: F ? F.gain : 0, ok: !!(F && F.ok && lvOk && !kept), from: lvOk ? null : levelOf(h, it), kept}); }
  return out.sort((a, b) => (b.worn - a.worn) || (b.ok - a.ok) || (b.ok && a.ok ? at(a.name) - at(b.name) : 0) || (b.lvOk - a.lvOk) || (b.gain - a.gain) || (a.name < b.name ? -1 : 1)); }
function levelOf(h, it){ for (let a = 1; a <= 120; a++) if (canUse(h.cls, it, (h.lv || 1) + a)) return (h.lv || 1) + a; return null; }

/* the verdict: {k, who, gain, slot, gainers, all, way, gold, mats, lv, cls, line, short, tip}
   k: 'worn' · 'kept' (by your choice) · 'made' (a commission) · 'give' (better for who) · 'soon' (kept for who at level lv)
      · 'spare' (kept for a new cls) · 'setkeep' · 'locked' · 'keepsake' · 'scrap' · 'sell' · 'none' (a loose piece no one gains from)
   where: 'stash', 'pack', 'shop', 'floor', 'auction', 'haul', 'worn' (said by the opener; a piece's own place wins) */
const CACHE = new WeakMap(), SIGS = new WeakMap();
/* what a verdict hangs on, read once a moment: the clock's moment, the stash's and the pack's pieces, the Purse, the
   Charter's gear switch, the heroes' levels (a list asks for every row each frame: the string is made once per change) */
function guildSig(G){ const S = G.stash || [], P = packItems(G), k = `${Math.floor((G.clock || 0)/20)}|${S.length}|${P.length}|${S.length ? S[0].uid + S[S.length - 1].uid : ''}`, m = SIGS.get(G);
  if (m && m.k === k) return m.sig;
  const sig = `${k}|${S.map(q => q.uid).join(',')}|${P.map(q => q.uid).join(',')}|${(G.charter || {}).purse || ''}|${(G.charter || {}).fitGear || ''}|${Object.values(G.heroes || {}).map(h => h.lv || 1).join(',')}`;
  SIGS.set(G, {k, sig}); return sig; }
export function gearVerdict(G, it, where){
  if (!G || !it) return null;
  const sig = `${where || ''}|${G.nowOf || ''}|${guildSig(G)}`, c = CACHE.get(it);
  if (c && c.sig === sig) return c.v;
  const v = work(G, it, where); CACHE.set(it, {sig, v}); return v; }
function work(G, it, where){
  const all = gainsOf(G, it), gainers = all.filter(b => b.ok), W = wearer(G, it), inStash = (G.stash || []).includes(it), inPack = packItems(G).includes(it);
  const gold = sellPrice(it), mats = matsWord(it), base = {all, gainers, gold, mats, gain: 0, who: null};
  const out = o => Object.assign(base, o);
  if (W) return out({k: 'worn', who: W, line: `Worn by ${W}.`, short: `Worn by ${first(W)}`, tip: 'verdict'});
  if (keptFor(G, it)) return out({k: 'kept', who: it.keepFor, line: `Kept for ${it.keepFor}, by your choice.`, short: `Kept for ${first(it.keepFor)}`, tip: 'keepFor'});
  if (it.forHero && G.heroes[it.forHero]) return out({k: 'made', who: it.forHero, line: `Made for ${it.forHero}: it waits at the forge for them.`, short: `Made for ${first(it.forHero)}`, tip: 'tre:commission'});
  /* gear goes to the next hero in line (the gear order, the owner's rule: "pass to the next hero that needs it"), not to the
     biggest gain; when someone else would gain more, the verdict says so, so the order never reads as a mistake (14 Dec) */
  const give = b => { const most = gainers.reduce((m, q) => !m || q.gain > m.gain ? q : m, null), other = most && most.name !== b.name && most.gain > b.gain ? most : null;
    return out({k: 'give', who: b.name, gain: b.gain, slot: b.slot, line: other ? `Next in line: ${b.name}, ${gainWord(b.gain)} overall.` : `Better for ${b.name}: ${gainWord(b.gain)} overall.`,
      short: other ? `Next in line: ${first(b.name)} ${gainWord(b.gain)}` : `Better for ${first(b.name)}: ${gainWord(b.gain)}`, most: other ? `${other.name} would gain most: ${gainWord(other.gain)}.` : null, tip: 'verdict'}); };
  if (inStash){ const Wk = planNow(G).get(it.uid);
    if (Wk && (Wk.k === 'held' || Wk.k === 'now') && G.heroes[Wk.who]){ const b = all.find(q => q.name === Wk.who); if (b && b.ok) return give(b); }
    if (Wk && Wk.k === 'soon') return out({k: 'soon', who: Wk.who, lv: Wk.lv, line: `Kept for ${Wk.who}: better for them from level ${Wk.lv}.`, short: `For ${first(Wk.who)} at level ${Wk.lv}`, tip: 'stashRule'});
    if (Wk && Wk.k === 'spare') return out({k: 'spare', cls: Wk.cls, line: `Nobody gains from it now: kept as a spare for a new ${Wk.cls}.`, short: `A spare for a new ${Wk.cls}`, tip: 'stashRule'}); }
  /* a piece not yet the guild's (a shop's, the floor's): better for whom by the same bar the couriers' ORDER list uses
     (sim/gearfirst.js buyFor: the gear order, and what the stash already holds for that hero's slot), so the card, the
     shop's row and the ORDER list never disagree (14 Dec) */
  if (!inStash && !inPack && !W){ const B = buyFor(G, it), b = B && all.find(q => q.name === B.who);
    if (b) return give(Object.assign({}, b, {gain: B.gain, slot: B.sl}));
    if (gainers.length) return out({k: 'none', line: 'The stash already holds something better for everyone it would suit.', short: 'Stash has better', tip: 'verdict'}); }
  else if (gainers.length) return give(gainers[0]);
  // nobody gains now
  if (!inStash && !inPack){ const soon = soonFor(G, it);
    return out({k: 'none', who: soon ? soon.who : null, lv: soon ? soon.lv : null, line: soon ? `Nobody gains from it now. ${soon.who} could wear it better from level ${soon.lv}.` : 'Nobody here gains from it.', short: 'No one gains', tip: 'verdict'}); }
  if (it.locked) return out({k: 'locked', line: 'Nobody gains from it: locked in the treasure room, it stays.', short: 'Locked', tip: 'locked'});
  if (it.keepsake || it.maker) return out({k: 'keepsake', line: it.keepsake ? 'A keepsake: never sold or scrapped.' : 'A maker\'s one of a kind: the Steward keeps it.', short: it.keepsake ? 'A keepsake' : 'Kept', tip: 'verdict'});
  if (keepSetPiece(G, it)) return out({k: 'setkeep', line: 'Nobody gains from it now: the guild\'s only copy of this set piece is kept.', short: 'Kept for its set', tip: 'itemSet'});
  if (inPack){ const soon = soonFor(G, it); if (soon) return out({k: 'soon', who: soon.who, lv: soon.lv, line: `Kept for ${soon.who}: better for them from level ${soon.lv}.`, short: `For ${first(soon.who)} at level ${soon.lv}`, tip: 'stashRule'}); }
  const way = clearWay(G, it, clearNeed(G)), at = inPack ? ' at the hall' : '';
  if (way === 'sell') return out({k: 'sell', way, line: `Nobody gains from it: sell it${at} for ${gold} G.`, short: `No one gains: sell, ${gold} G`, tip: 'verdictSell'});
  return out({k: 'scrap', way, line: `Nobody gains from it: scrap it${at} for ${mats}.`, short: 'No one gains: scrap it', tip: way === 'learn' ? 'rollLearn' : way === 'seal' ? 'setSeal' : 'verdictScrap'}); }
/* one of the Company who could wear it better within a level or two (the stash rule's STASH_KEEP.soon) */
function soonFor(G, it){ for (const n of members(G)){ const h = G.heroes[n]; if (canUse(h.cls, it, h.lv || 1) || keptFrom(G, it, n)) continue;
    for (let a = 1; a <= STASH_KEEP.soon; a++) if (canUse(h.cls, it, (h.lv || 1) + a)){ if (fitGain(h, it, slotFor({cls: h.cls, gear: h.gear || {}}, it)).ok) return {who: n, lv: (h.lv || 1) + a}; break; } }
  return null; }
const first = n => String(n || '').split(' ')[0];
/* can the hero the verdict names take the piece from where it is, now: 'stash' (at the hall), 'pack' (with the Company) */
export function giveReach(G, v, it){ if (!v || v.k !== 'give' || !G.heroes[v.who]) return null; const s = gearSpot(G, v.who);
  if ((G.stash || []).includes(it)) return s === 'hall' ? 'stash' : null; if (packItems(G).includes(it)) return s === 'company' ? 'pack' : null; return null; }

/* the tips (added by view/tips.js), each with a HOW */
export const VERDICT_TIPS = {
  verdict: {title: 'The verdict', what: 'The line on a loose piece\'s card: who it is better for, or that nobody gains from it and what becomes of it. The card, the shops, the pack and the stash all say the same.', forWhat: 'Knowing at a glance what to do with a piece.', how: 'Better means stronger overall, by the Steward\'s own rule. It goes to the first who gains: the founders first, then seats 5 and 6, then the rest of the guild. When someone else would gain more, WHO COULD WEAR IT shows who. If nobody gains, it is scrapped when the guild needs what it gives, else sold.', page: 'reading'},
  overallGain: {title: 'Overall', what: 'One number for how much stronger a hero is with the piece than with what they wear, or with nothing there when they have it on: their damage, toughness and healing a second, weighted by what their place in the party is judged by.', forWhat: 'Comparing pieces with one number instead of several that can pull both ways.', how: 'MORE ABOUT IT shows the numbers it is made of. A healer is judged by healing first, the front by toughness, a fighter by damage; a number marked not counted changes too, but not this one.', page: 'reading'},
  verdictSell: {title: 'Not worth the scrap', what: 'Nobody gains from the piece, and the guild needs nothing it would salvage into, so it is sold.', forWhat: 'Gold for what nobody wears.', how: 'SELL sells it now. Left alone, the Steward sells it when he clears the stash. Keep it for a hero or lock it to keep it.', page: 'reading'},
  verdictScrap: {title: 'Scrap it', what: 'Nobody gains from the piece, and what it salvages into is worth more to the guild than its price: materials a room or the forge needs.', forWhat: 'Materials for building and the forge.', how: 'SCRAP salvages it now. Left alone, the Steward salvages it when he clears the stash. Keep it for a hero or lock it to keep it.', page: 'reading'},
  whoGains: {title: 'Who could wear it', what: 'The heroes this piece is better for, each with how much stronger it makes them overall: the one first in line for it on top, then those it helps most. For a piece a hero wears, the others who could use it, though it stays where it is.', forWhat: 'Seeing who a piece suits before you give or buy it.', how: 'Tap WHO COULD WEAR IT on a piece\'s card, or WHO ELSE COULD USE IT when a hero has it on. Tap a name to see the swap for that hero. SHOW ALL lists everyone who could wear it, those it would not better too.', page: 'reading'},
  wornStays: {title: 'Worn gear stays', what: 'A piece a hero wears is never offered to anyone else. It moves on only when something better for its wearer replaces it.', forWhat: 'One rule for gear: it is better or it is not.', how: 'A replaced piece goes to the next hero it is better for; if nobody gains, it is scrapped, or sold when not worth the scrap. In a dungeon gear stays as it is until the Company is out.', page: 'reading'},      /* (412, the owner, 19 Dec) */
  cardDetails: {title: 'More about it', what: 'Everything else about a piece: the numbers behind how much stronger it makes a hero, how good each bonus is, its set piece by piece, its item power, who can wear it and from what level, what it sells for, how it is made and how it looks, who made it, where it was found, and its condition.', forWhat: 'Keeping the front of the card short.', how: 'Tap MORE ABOUT IT on a piece\'s card. BACK brings you to the front of the card again.', page: 'reading'},
  rollWord: {title: 'How good a bonus is', what: 'How strong this bonus came out against the most it could have been. Strong is in the top third, fair the middle, weak the bottom third; the best is in the top tenth.', forWhat: 'Telling a good bonus from a poor one of the same kind.', how: 'The tier follows the piece\'s power: finer and deeper finds roll higher tiers. A reforge at the forge (tier 2) rolls the affix its wearer wants least again.', page: 'reading'}
};
