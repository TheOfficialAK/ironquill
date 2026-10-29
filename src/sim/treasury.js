/* The Treasury, part I (iq-m5-045; the spec docs/m5-treasury-spec.md, signed off 29 Oct): late-game gold sinks that
   make sense in the world. Late in the game the guild banks a thousand gold a day or more with nothing to spend it on
   (the long road, tools/treasurybal.mjs); the Treasury gives it things worth paying for, each with one home in the code:
     W1 town works and W2 rebuilding Cult-burned places (sim/works.js), C1 master commissions (sim/forge.js), C2 scar care
     (sim/town.js), H2 chapter houses (sim/chapter.js), K3 the auction house (sim/auction.js), F1 the Ironquill Games
     (sim/games.js), P2 the crusade fund (sim/cult.js).
   This file is what they share: the guardrails, written once.
   - Costs grow with the guild: every price is a base times priceScale (sim/town.js), so a sink that matters at day 300
     still matters at day 4,000 (trePrice).
   - Every spend is booked in the ledger as The Treasury (sim/ledger.js OUT_KINDS.treasury) and, by item, here
     (g.realm.tre.spent), for the Guild screen's TREASURY tab and the policing engine.
   - The Steward spends only by the Purse (Build: works, rebuilding, chapter houses, the Games; Arm: commissions, scar
     care, the auction; Save: the crusade fund), only while the Charter lets it build (BUILDING AND HIRING), never below
     the floor (twice the reserve, plus whatever the next room on its list wants: the hall comes first), one new
     Treasury act a day at most, and only out of a surplus that covers the cost with a margin (stewardMay).
   - The road stays three months: nothing bought gives levels, and the only renown the Treasury gives (the Games, a
     rebuilt place's thanks) is capped per ledger season at a small share of what the guild earned the season before
     (treRenown).
   - Investments can go wrong but never ruin the guild: a work can overrun or a lot be outbid, but nothing here spends
     below the floor or takes a hero, a keepsake or the hall.
   Nothing here rolls dice from the contracts' streams: what is random (an overrun, a rival's bid) has its own seeded
   stream, so the contracts and the life engine replay exactly as before. */
import { priceScale } from './town.js';
import { reserve, stewardPlan } from './steward.js';
import { spend, page } from './ledger.js';
import { dayNo, DAY } from './realm.js';
import { masterWage } from './forge.js';

export const TRE_TUNE = {
  floor: 2,                                         // the Steward keeps twice the reserve before any Treasury spend
  margin: {Build: 1.5, Arm: 1.6, Save: 2.5},        // and the cost this many times over in hand, by the Purse
  renownShare: .02, renownMin: 5,                   // the season's renown from the Treasury: 2% of last season's (at least 5)
  season: 28};                                      // a ledger season (sim/ledger.js SEASON_DAYS)
/* the Treasury's items, the Purse each belongs to, and their names in the books */
export const TRE_ITEMS = {
  works: {name: 'Town works', purse: 'Build'}, rebuild: {name: 'Rebuilding', purse: 'Build'}, chapter: {name: 'Chapter houses', purse: 'Build'}, games: {name: 'The Ironquill Games', purse: 'Build'},
  commission: {name: 'Commissions', purse: 'Arm'}, scar: {name: 'Scar care', purse: 'Arm'}, auction: {name: 'The auction house', purse: 'Arm'},
  crusade: {name: 'The crusade fund', purse: 'Save'}};

export function fixTreasury(g){
  const R = g.realm; if (!R) return null;
  const T = R.tre || (R.tre = {});
  if (!T.spent) T.spent = {}; for (const k in TRE_ITEMS) if (T.spent[k] == null) T.spent[k] = 0;
  if (!Array.isArray(T.log)) T.log = [];
  if (!T.rn) T.rn = {n: -1, start: R.renown || 0, prev: 0, got: 0};
  if (T.renownAll == null) T.renownAll = 0;
  if (T.lastAct == null) T.lastAct = -1;
  return T;
}
/* a price: the base times the guild's price scale (and any factor), never under min */
export const trePrice = (g, base, k, min) => Math.max(min || 20, Math.round(base * priceScale(g) * (k || 1)));
const feedLine = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
/* pay for a Treasury item: booked in the ledger and here; returns the gold paid (0 when the coffers cannot) */
export function trePay(g, n, item, text){
  n = Math.round(n); if (!(n > 0) || g.gold < n) return 0;
  const T = fixTreasury(g); spend(g, n, 'treasury'); T.spent[item] = (T.spent[item] || 0) + n; const b = page(g); if (b) b.tre = (b.tre || 0) + n;      // the Steward's day book's Treasury column
  if (text){ T.log.push({day: dayNo(g), item, text, gold: n}); if (T.log.length > 40) T.log.splice(0, T.log.length - 40); }
  return n;
}
/* a note in the Treasury's log with no gold (a work finished, a lot lost) */
export function treNote(g, item, text){ const T = fixTreasury(g); T.log.push({day: dayNo(g), item, text, gold: 0}); if (T.log.length > 40) T.log.splice(0, T.log.length - 40); }
export { feedLine as treFeed };

/* ---------------------------------------------------------------- the Steward's hand */
/* what the Steward keeps before any Treasury spend: twice the reserve, and what the next room on its list wants */
export function treFloor(g){
  let room = 0; if ((g.charter || {}).stewardBuilds !== false){ const p = stewardPlan(g); if (p) room = p.want || 0; }      // (while a room is building, the next one's: the coffers fill for it meanwhile)
  // under Arm the Charter hires a legendary master who comes by when the coffers hold a few weeks of their wages
  // (sim/forge.js charterOnOffer): the Treasury keeps that much too, so it never costs the guild a master
  const F = g.forge || {}, nm = (F.masters || []).length, master = (g.charter || {}).purse === 'Arm' && ((g.rooms || {}).forge || 0) > 0 && nm < 4 ? masterWage(g) * (20 + 10*nm) : 0;
  return Math.round(TRE_TUNE.floor * reserve(g) + Math.max(room, master));
}
/* the gold above the floor */
export const treSurplus = g => Math.max(0, Math.round((g.gold || 0) - treFloor(g)));
/* may the Steward spend `cost` on this item today? (the Purse, the Charter, the floor and the margin, one act a day) */
export function stewardMay(g, item, cost){
  const C = g.charter || {}, I = TRE_ITEMS[item]; if (!I || C.stewardBuilds === false) return false;
  if ((C.purse || 'Arm') !== I.purse) return false;
  const T = fixTreasury(g); if (T.lastAct === dayNo(g)) return false;
  return treSurplus(g) >= cost * (TRE_TUNE.margin[C.purse || 'Arm'] || 2);
}
/* the Steward has acted today (one Treasury act a day) */
export const stewardActed = g => { fixTreasury(g).lastAct = dayNo(g); };
/* what the Steward does with the Treasury by the Purse, in a line (the TREASURY tab) */
export function purseLine(g){
  const C = g.charter || {}, p = C.purse || 'Arm';
  if (C.stewardBuilds === false) return 'The Charter keeps the Treasury in your hands: the Steward spends nothing on it.';
  return {Build: 'By the Purse (Build), the Steward funds town works, rebuilds burned places, buys chapter houses and hosts the Games out of what is left over.',
    Arm: 'By the Purse (Arm), the Steward orders commissions from the masters, has scars tended and bids at the auction out of what is left over.',
    Save: 'By the Purse (Save), the Steward pays only into the crusade fund, and only out of what is left over.'}[p];
}

/* ---------------------------------------------------------------- renown, capped */
const seasonOf = g => Math.floor((dayNo(g) - 1) / TRE_TUNE.season);
/* the Treasury's renown this season: {cap, got} */
export function renownRoom(g){
  const T = fixTreasury(g), n = seasonOf(g), R = g.realm;
  if (T.rn.n !== n){ const prev = T.rn.n >= 0 ? Math.max(0, (R.renown || 0) - T.rn.start) : 0; T.rn = {n, start: R.renown || 0, prev, got: 0}; }
  return {cap: Math.max(TRE_TUNE.renownMin, Math.round(TRE_TUNE.renownShare * T.rn.prev)), got: T.rn.got};
}
/* give renown from a Treasury item, within the season's cap; returns what was given */
export function treRenown(g, n){
  const room = renownRoom(g), T = fixTreasury(g), x = Math.max(0, Math.min(Math.round(n), room.cap - room.got)); if (!x) return 0;
  g.realm.renown = (g.realm.renown || 0) + x; T.rn.got += x; T.renownAll += x; return x;
}

/* ---------------------------------------------------------------- the books, by item */
/* this season's (or all) Treasury spending by item: [[item, gold]] */
export function treBooks(g, all){
  const T = fixTreasury(g); if (all) return Object.entries(T.spent).filter(([, v]) => v > 0);
  const n = seasonOf(g), from = n * TRE_TUNE.season + 1, out = {};
  for (const e of T.log) if (e.day >= from && e.gold) out[e.item] = (out[e.item] || 0) + e.gold;
  return Object.entries(out);
}
export const treLogSince = (g, days) => fixTreasury(g).log.filter(e => dayNo(g) - e.day < days);
export { DAY };

/* ---------------------------------------------------------------- the glossary's words (view/tips.js addTips) */
export const TREASURY_TIPS = {
  treasury: {title: 'The Treasury', what: 'What the guild\'s spare gold can buy in the world: town works, rebuilding, chapter houses, commissions, scar care, the auction, the Games and the crusade fund.',
    forWhat: 'Late in the game gold piles up; these turn it into regard, gear, comfort and a safer realm, never into levels.', how: 'Pay from the TREASURY tab or a town\'s WORKS; the Steward spends by the Purse out of what is left over.'},
  treFloor: {title: 'What the Steward keeps', what: 'Twice the reserve, plus what the next room on the Steward\'s list needs (or, by the Arm Purse, the price of hiring the next master who comes by).', forWhat: 'The Steward never spends Treasury gold below it, so the hall and wages always come first.', how: 'It rises with wages, upkeep and the guild\'s level.'},
  treRenown: {title: 'Renown from the Treasury', what: 'The Games and a rebuilt town\'s thanks give a little renown, capped each season at 2% of what the guild earned the season before.', forWhat: 'Gold never shortens the road to the end game.', how: 'Nothing to do: the cap is kept for you.'},
  'out:treasury': {title: 'The Treasury', what: 'Gold spent on town works, rebuilding, chapter houses, commissions, scar care, the auction, the Games and the crusade fund.', forWhat: 'One line in the ledger; the TREASURY tab shows it item by item.', how: 'Spent by you, or by the Steward by the Purse.'},
  'tre:works': {title: 'Town works', what: 'A well, a fountain, paved streets, a new chapel or temple roof, a watchtower, a gatehouse, a market or craft hall, built by the town\'s own workers over days.',
    forWhat: 'Regard in that town, lower prices there, a new service where it fits, fewer Cult raids behind a gatehouse or watchtower.', how: 'Fund one from the town\'s WORKS; in person while the Company is there, else by courier. One at a time per town.'},
  'tre:rebuild': {title: 'Rebuilding', what: 'A town the Ashen Cult burned stays scorched until rebuilt: by itself over weeks, or in days with the guild\'s gold.',
    forWhat: 'The town never forgets it: regard, a shrine with the Company\'s names, a little renown and often a recruit. A place being rebuilt is not raided again until done.', how: 'Fund it from the burned town\'s WORKS.'},
  'tre:chapter': {title: 'Chapter houses', what: 'A guildhouse the guild owns in a city, always open to the Company, with a chapter steward to keep it.',
    forWhat: 'The Company rests and mends there as at the hall instead of the long road home; no forward camp is needed in that city.', how: 'Buy one from a city\'s WORKS (one per city); it costs a little each day to keep.'},
  'tre:commission': {title: 'Commissions', what: 'A named piece made by one of the guild\'s masters for one hero and one slot, over two weeks or more.',
    forWhat: 'The best rarity the hero\'s grade allows, at the most power their level can wear, with a name and a story.', how: 'Order one from the TREASURY tab once a master works the forge; one at a time per master.'},
  'tre:scar': {title: 'Scar care', what: 'Days of tending at a temple, or the hall\'s chapel, for a hero scarred in a Deathmark fall.',
    forWhat: 'The scar\'s downside fades for good; its upside stays.', how: 'Begin it from the TREASURY tab or a temple town\'s WORKS; the hero must stay there to be tended.'},
  'tre:auction': {title: 'The auction house', what: 'A weekly sale in Highmoor of four to six rare lots: relics, mastery tomes, perfect gems, unique pieces, a master\'s contract.',
    forWhat: 'Rival guilds bid too; what is won travels to the hall by the auction house\'s carrier.', how: 'Set a highest bid on the auction sheet before the sale day; you pay only if you win, a step over the next bid.'},
  'tre:games': {title: 'The Ironquill Games', what: 'Two days of tourney, archery, a melee and a fair the guild hosts in a city, once a season. Rival guilds take part.',
    forWhat: 'Regard in every town, more in the host city, a little renown, trophies and a story.', how: 'Host from the TREASURY tab; the Company competes if it is there when the Games open.'},
  'tre:crusade': {title: 'The crusade fund', what: 'The guild\'s purse for a realm-wide campaign against the Ashen Cult: soldiers on the roads, wardens at temples, spies.',
    forWhat: 'While it holds gold, the Cult rises more slowly, raids the roads less, and its last tale opens sooner.', how: 'Give to it from the TREASURY tab or the board\'s HOUSES; it is spent a little each day.'}};
