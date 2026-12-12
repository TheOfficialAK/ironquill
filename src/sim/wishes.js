/* Heroes' wishes (Treasury II, C4, iq-m5-046; the spec docs/m5-treasury-spec.md). From rank C, now and then a hero who
   has served a month or more asks for something of their own (about once a season each, at most three open at once in
   the guild): a horse, a debt cleared, a gravestone for a mentor, a portrait in the hall, a fine instrument, a gift to
   their home temple, an apprenticeship for a nephew, a feast for their home village, a house for a sister, a wedding.
   Each waits 30 days. Granted, the hero's spirits lift at once and, for good, rest a little higher (h.granted: +0.03 for
   the first wish, +0.05 for two or more, read by sim/people.js restingMood and sim/hall.js tickHall). Let go, their
   spirits dip a little, never more (hard but fair). A wish is not a trait: the hero's traits and voice never change.
   State: g.realm.tre.wishes = [{id, hero, kind, day, until, cost, state: 'open' | 'granted' | 'lapsed', by}]; h.granted
   (a count) and h.wishAt (the day the next may come). The wishes' own seeded stream; nothing else rolls dice.
   Round 6 (31 Oct): the Steward grants the small ones (smallWish) by any Purse, within that Purse's margin and the
   floor (stewardSmallWish, sim/treasury.js stewardMayAny); the larger ones still only by Arm, or by your hand. */
import { servedTier, byServed, servedEntries } from './served.js';      // resources first: the founders, then seats 5 and 6, then the rest (iq-m5-324b)
import { whole } from './numfmt.js';
import { stressWish } from './stress.js';
import { rng, hashSeed } from './rng.js';
import { dayNo } from './realm.js';
import { hookNow } from './talkhook.js';      /* the guild's other heroes' own moments told to the talk hook (TK6, iq-m5-307) */

import { trePrice, trePay, treFeed, treNote, stewardMay, stewardMayAny, stewardActed, treOpen, fixTreasury } from './treasury.js';
import { traitsOf } from './people.js';

/* [kind, what they ask (with {h} for the hero), base price, the line when granted, traits that ask it more] */
export const WISHES = {
  horse: ['a horse of {his} own', 1000, '{h} rides out on a grey mare of {his} own, grinning like a squire.', ['brave', 'glory']],
  debt: ['an old debt cleared, before the moneylender comes calling', 1500, 'The moneylender is paid, and {h} sleeps soundly for the first time in years.', ['greedy', 'lazy']],
  grave: ['a carved stone for {his} old mentor\'s grave', 2000, 'A carved stone stands over the grave of {h}\'s old mentor; {h} lays the first flowers.', ['loyal', 'pious']],
  portrait: ['{his} portrait painted for the hall', 3000, '{h}\'s portrait hangs in the great hall now; {h} pretends not to look at it.', ['glory', 'cheerful']],
  lute: ['a fine instrument from the luthiers of Highmoor', 2500, 'A Highmoor lute comes for {h}; the hall hears more songs of an evening.', ['cheerful', 'curious']],
  temple: ['a gift to the temple of {his} home village', 3500, 'The temple of {h}\'s home village has a new bell, and {h}\'s name on it.', ['pious', 'superstitious']],
  nephew: ['an apprenticeship for a nephew, with a good master', 5000, '{h}\'s nephew is apprenticed to a master mason in Greywater; the family writes to thank the guild.', ['loyal', 'bookish']],
  feast: ['a feast for {his} home village', 7000, '{h}\'s home village eats and dances at the guild\'s expense for two days; {h} comes back hoarse from singing.', ['cheerful', 'glory']],
  house: ['a house for {his} sister and her children', 15000, 'A house of stone with a garden for {h}\'s sister; {h} carries the first chair in.', ['loyal', 'cautious']],
  wedding: ['a wedding, with the guild\'s blessing and the guild\'s purse', 10000, '{h} is married in the chapel; half the guild dances until dawn.', ['cheerful', 'loyal']]};
export const WISH_TUNE = {serve: 30, every: [90, 150], wait: 30, open: 3, lift: .25, dip: .05, rest: [0, .03, .05], small: 3000};
/* a small wish (round 6, 31 Oct): one whose base price is the portrait's or less (a horse, a debt, a mentor's stone, a
   portrait, a lute); its price still grows with the guild's. The Steward grants these on any Purse; the larger ones only
   by the Arm Purse, or by your own hand */
export const smallWish = kind => !!WISHES[kind] && WISHES[kind][1] <= WISH_TUNE.small;
const money = v => whole(v);
const fill = (t, n) => t.replace(/\{h\}/g, n).replace(/\{his\}/g, 'their');      // (heroes are named, never gendered: "their")
export const fixWishes = g => { const T = fixTreasury(g); if (!T) return []; return T.wishes || (T.wishes = []); };
export const openWishes = g => fixWishes(g).filter(w => w.state === 'open' && g.heroes[w.hero]);
export const wishCost = (g, kind) => trePrice(g, WISHES[kind][1], 1, 200);
export const wishText = (g, w) => { const h = g.heroes[w.hero] || {}; return fill(WISHES[w.kind][0], w.hero, h); };
/* the mood a hero's granted wishes add to where it rests (sim/people.js, sim/hall.js) */
export const wishRest = h => WISH_TUNE.rest[Math.min(2, (h && h.granted) || 0)];
/* each day: wishes lapse; now and then a hero asks */
export function wishesDay(g){
  const day = dayNo(g), L = fixWishes(g);
  for (const w of L){ if (w.state !== 'open' || day < w.until) continue; w.state = 'lapsed'; const h = g.heroes[w.hero]; if (!h) continue;
    h.wishLapsed = day;      /* (loyalty reads it, sim/loyalty.js, M6.6) */ h.mood = Math.max(-1, (h.mood || 0) - WISH_TUNE.dip); treFeed(g, `${w.hero} lets the wish go (${wishText(g, w)}); a little quieter for a while.`); }
  if (L.length > 30) L.splice(0, L.length - 30);
  if (!treOpen(g, 'wish') || openWishes(g).length >= WISH_TUNE.open) return;
  for (const [n, h] of Object.entries(g.heroes).sort((a, b) => a[0] < b[0] ? -1 : 1)){
if (L.some(w => w.hero === n && w.state === 'open')) continue;
    const r = rng(hashSeed('wish', g.realm.seed, n, day));
    if (h.wishAt == null){ h.wishAt = day + r.int(WISH_TUNE.every[0]/2, WISH_TUNE.every[1]); continue; }      // (a hero's first wish comes some while after the Treasury opens)
    if (day < h.wishAt) continue;
    const tr = traitsOf(h), had = new Set(L.filter(w => w.hero === n).map(w => w.kind)), kinds = Object.keys(WISHES).filter(k => !had.has(k) && !(k === 'wedding' && h.wed));
    if (!kinds.length){ h.wishAt = day + 9999; continue; }
    const kind = h.wishVoiced && kinds.includes(h.wishVoiced) ? h.wishVoiced : r.weighted(kinds.map(k => [k, 1 + 2*WISHES[k][3].filter(t => tr.includes(t)).length])); delete h.wishVoiced;      // (a wish made at a lantern festival comes first, voiceWish)
    h.wishAt = day + r.int(WISH_TUNE.every[0], WISH_TUNE.every[1]);
    const w = {id: `${n}:${day}`, hero: n, kind, day, until: day + WISH_TUNE.wait, cost: wishCost(g, kind), state: 'open'}; L.push(w);
    treFeed(g, `${n} has a wish: ${wishText(g, w)} (${money(w.cost)} gold). It can wait a month.`);
    if (openWishes(g).length >= WISH_TUNE.open) break; }
}
export function whyNotWish(g, id){ const w = fixWishes(g).find(q => q.id === id); if (!w || w.state !== 'open') return 'That wish is no longer open.'; if (!g.heroes[w.hero]) return 'They are no longer with the guild.'; if ((g.gold || 0) < w.cost) return 'Not enough gold.'; return null; }
/* grant a wish: 'you' or 'steward'; null when done, else why not */
export function grantWish(g, id, by){
  const why = whyNotWish(g, id); if (why) return why; const w = fixWishes(g).find(q => q.id === id), h = g.heroes[w.hero];
  trePay(g, w.cost, 'wish', `${w.hero}'s wish: ${wishText(g, w)}`); w.state = 'granted'; w.by = by; hookNow(g, 'self:wish', {who: [w.hero]});
  h.granted = (h.granted || 0) + 1; h.mood = Math.min(1, (h.mood || 0) + WISH_TUNE.lift); stressWish(h);      // (sim/stress.js)
  if (w.kind === 'wedding') h.wed = true;      // (iq-m5-404: this sat inside the comment above, so a granted wedding never counted)
  treFeed(g, fill(WISHES[w.kind][2], w.hero, h), {good: true}); treNote(g, 'wish', `${w.hero}'s wish granted`);
  return null;
}
/* the Steward by any other Purse (Build, Save): the oldest open small wish, within that Purse's margin and the floor */
export function stewardSmallWish(g){
  if (!treOpen(g, 'wish')) return false; const w = openWishes(g).filter(q => smallWish(q.kind)).sort((a, b) => servedTier(g, a.hero) - servedTier(g, b.hero) || a.day - b.day || (a.id < b.id ? -1 : 1))[0]; if (!w) return false;
  if (!stewardMayAny(g, 'wish', w.cost)) return false; if (grantWish(g, w.id, 'steward')) return false; stewardActed(g); return true;
}
/* the Steward (Arm): the oldest open wish within the Purse's margin */
export function stewardWishes(g){
  if (!treOpen(g, 'wish')) return false; const w = openWishes(g).sort((a, b) => servedTier(g, a.hero) - servedTier(g, b.hero) || a.day - b.day || (a.id < b.id ? -1 : 1))[0];      /* (resources first, iq-m5-324b) */ if (!w) return false;
  if (!stewardMay(g, 'wish', w.cost)) return false; if (grantWish(g, w.id, 'steward')) return false; stewardActed(g); return true;
}
/* a wish made aloud (iq-m5-404: the lantern festival, sim/attend.js): the hero's own wish by their traits, the same each
   time for the same day (its own stream). If the guild hears wishes now (the Treasury's, from rank C) and there is room,
   it is one of the open wishes at once, to grant like any other; else it is kept (h.wishVoiced) and is the wish they ask
   for when they next do. Returns what they wish for, in words, or null */
export function voiceWish(g, n, day){
  const h = g.heroes && g.heroes[n]; if (!h) return null; const L = fixWishes(g), tr = traitsOf(h);
  if (L.some(w => w.hero === n && w.state === 'open')){ const w = L.find(q => q.hero === n && q.state === 'open'); return wishText(g, w); }
  const had = new Set(L.filter(w => w.hero === n).map(w => w.kind)), kinds = Object.keys(WISHES).filter(k => !had.has(k) && !(k === 'wedding' && h.wed)); if (!kinds.length) return null;
  const r = rng(hashSeed('voicedwish', g.realm.seed, n, day)), kind = r.weighted(kinds.map(k => [k, 1 + 2*WISHES[k][3].filter(t => tr.includes(t)).length]));
  if (treOpen(g, 'wish') && openWishes(g).length < WISH_TUNE.open){ const w = {id: `${n}:${day}`, hero: n, kind, day, until: day + WISH_TUNE.wait, cost: wishCost(g, kind), state: 'open', voiced: true};
    if (L.some(q => q.id === w.id)) return wishText(g, L.find(q => q.id === w.id)); L.push(w); h.wishAt = Math.max(h.wishAt || 0, day + WISH_TUNE.every[0]);
    treFeed(g, `${n} has a wish, made on a lantern: ${wishText(g, w)} (${money(w.cost)} gold). It can wait a month.`); return wishText(g, w); }
  h.wishVoiced = kind; return fill(WISHES[kind][0], n, h);
}
