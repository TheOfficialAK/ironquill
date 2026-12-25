/* The Treasury, part I (iq-m5-045; the spec docs/m5-treasury-spec.md, signed off 29 Oct): late-game gold sinks that
   make sense in the world. Late in the game the guild banks a thousand gold a day or more with nothing to spend it on
   (the long road, tools/treasurybal.mjs); the Treasury gives it things worth paying for, each with one home in the code:
     W1 town works and W2 rebuilding Cult-burned places (sim/works.js), C1 master commissions (sim/forge.js), C2 scar care
     (sim/town.js), H2 chapter houses (sim/chapter.js), K3 the auction house (sim/auction.js), F1 the guild's Games
     (sim/games.js), P2 the crusade fund (sim/cult.js).
   This file is what they share: the guardrails, written once.
   - Costs grow with the guild: every price is a base times priceScale (sim/town.js), so a sink that matters at day 300
     still matters at day 4,000 (trePrice).
   - Every spend is booked in the ledger as The Treasury (sim/ledger.js OUT_KINDS.treasury) and, by item, here
     (g.realm.tre.spent), for the Treasury's sheet and the policing engine.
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
import { dayNo, DAY, HOUR, rankIndex } from './realm.js';
import { masterWage } from './forge.js';
import { hookNow } from './talkhook.js';      /* the guild's spending told to the talk hook (TK5, iq-m5-307) */

export const TRE_TUNE = {
  floor: 2,                                         // the Steward keeps twice the reserve before any Treasury spend
  margin: {Build: 1.5, Arm: 1.6, Save: 2.5},        // and the cost this many times over in hand, by the Purse
  renownShare: .02, renownMin: 5,                   // the season's renown from the Treasury: 2% of last season's (at least 5)
  season: 28};                                      // a ledger season (sim/ledger.js SEASON_DAYS)
/* the Treasury's items, the Purse each belongs to, and their names in the books */
export const TRE_ITEMS = {
  works: {name: 'Town works', purse: 'Build'}, rebuild: {name: 'Rebuilding', purse: 'Build'}, chapter: {name: 'Chapter houses', purse: 'Build'}, games: {name: 'The «G» Games', purse: 'Build', retired: true},
  commission: {name: 'Commissions', purse: 'Arm'}, scar: {name: 'Scar care', purse: 'Arm'}, auction: {name: 'The auction house', purse: 'Arm'},
  crusade: {name: 'The crusade fund', purse: 'Save'},
  // Treasury II (iq-m5-046): each with its home, the rank it opens at and its Purse (docs/m5-treasury-spec.md)
  village: {name: 'Founded villages', purse: 'Build', rank: 4}, roads: {name: 'Roads, bridges and waystations', purse: 'Build', rank: 3}, monument: {name: 'Monuments', purse: 'Build', rank: 3},
  wings: {name: 'New wings', purse: 'Build', rank: 4}, estates: {name: 'Estates', purse: 'Build', rank: 3}, livery: {name: 'Livery and decor', purse: 'Build', rank: 2},
  trainer: {name: 'Famous trainers', purse: 'Arm', rank: 3}, wish: {name: 'Heroes\' wishes', purse: 'Arm', rank: 3}, squire: {name: 'Squires', purse: 'Arm', rank: 3}, scholars: {name: 'Scholars and cartographers', purse: 'Arm', rank: 2},
  patron: {name: 'Patronage', purse: 'Save'}, ventures: {name: 'Trade ventures', purse: 'Save', rank: 3},
  // the war chest (iq-m5-276, M6.1, the M6 design's 25A): opened with raiding at rank C (sim/warchest.js)
  fort: {name: 'Fortifications', purse: 'Build', rank: 3}, insure: {name: 'Insurance on the vault', purse: 'Save', rank: 3}, ransom: {name: 'Ransoms', purse: 'Save', rank: 3},
  chest: {name: 'The war chest', purse: 'Save', rank: 3}, seat: {name: 'Moving the Seat', purse: 'Build', rank: 5}, raids: {name: 'Raids: scouts and sellswords', purse: 'Arm', rank: 3},
  rites: {name: 'Ascension rites', purse: 'Build'}};      // (R9: L3 moved into Ascension, a rite for each rank, sim/ascension.js)
/* does the guild's rank open this item yet (Treasury II's items open at a rank, so a new guild's first weeks are as before) */
export const treOpen = (g, item) => { const I = TRE_ITEMS[item]; return !I || I.rank == null || rankIndex((g.realm || {}).rank || 'F') >= I.rank; };
export const RANK_WORD = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];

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
  hookNow(g, 'tre:' + item);
  if (text){ T.log.push({day: dayNo(g), item, text, gold: n}); if (T.log.length > 40) T.log.splice(0, T.log.length - 40); }
  return n;
}
/* a note in the Treasury's log with no gold (a work finished, a lot lost) */
export function treNote(g, item, text){ const T = fixTreasury(g); T.log.push({day: dayNo(g), item, text, gold: 0}); if (T.log.length > 40) T.log.splice(0, T.log.length - 40); }
export { feedLine as treFeed };
/* a Treasury choice he may still take back (iq-m5-439, sim/takeback.js workBack): `at` when it was paid, `fee` the letter
   of credit's, `until` half a day into the work (`hours`: the letter's road first). Kept on the work's own record */
export const mayBack = (g, hours, fee) => ({at: g.clock || 0, fee: fee || 0, until: (g.clock || 0) + ((hours || 0) + 12)*HOUR});
/* the gold given back: out of the books again, as if it had never been spent */
export function treRefund(g, n, item, text){ const T = fixTreasury(g); spend(g, -n, 'treasury'); T.spent[item] = Math.max(0, (T.spent[item] || 0) - n); const b = page(g); if (b) b.tre = (b.tre || 0) - n; treNote(g, item, text); }
/* what he took back the Steward leaves be for a week: `key` the choice (T.off, by day) */
export function leaveBe(g, key){ const T = fixTreasury(g), O = T.off || (T.off = {}), d = dayNo(g); for (const k of Object.keys(O)) if (d - O[k] >= 7) delete O[k]; O[key] = d; }
export const letBe = (g, key) => { const O = ((g.realm || {}).tre || {}).off, d = O ? O[key] : null; return d != null && dayNo(g) - d < 7; };
export const LET_BE = 'You took it back a few days ago.';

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
  if ((C.purse || 'Arm') !== I.purse || !treOpen(g, item)) return false;
  const T = fixTreasury(g); if (T.lastAct === dayNo(g)) return false;
  return treSurplus(g) >= cost * (TRE_TUNE.margin[C.purse || 'Arm'] || 2);
}
/* may the Steward spend `cost` on this item today whatever the Purse? (round 6, 31 Oct: small wishes are granted on any
   Purse) The Charter, the floor and the current Purse's margin, one act a day; the item's rank still applies */
export function stewardMayAny(g, item, cost){
  const C = g.charter || {}; if (!TRE_ITEMS[item] || C.stewardBuilds === false || !treOpen(g, item)) return false;
  const T = fixTreasury(g); if (T.lastAct === dayNo(g)) return false;
  return treSurplus(g) >= cost * (TRE_TUNE.margin[C.purse || 'Arm'] || 2);
}
/* the Steward has acted today (one Treasury act a day) */
export const stewardActed = g => { fixTreasury(g).lastAct = dayNo(g); };
/* what the Steward does with the Treasury by the Purse, in a line (the Treasury's sheet) */
export function purseLine(g){
  const C = g.charter || {}, p = C.purse || 'Arm';
  if (C.stewardBuilds === false) return 'The Charter keeps the Treasury in your hands: the Steward spends nothing on it.';
  return {Build: 'By the Purse (Build), the Steward funds town works and statues, rebuilds burned places, buys chapter houses and estates, raises new wings, mends the roads, founds villages and dresses the hall, out of what is left over.',
    Arm: 'By the Purse (Arm), the Steward orders commissions, has scars tended, bids at the auction, grants heroes\' wishes, hires trainers, takes squires and pays scholars, out of what is left over.',
    Save: 'By the Purse (Save), the Steward bids on one relic lot a season at the auction for the guild\'s keeping, pays into the crusade fund, plays the patron to a house that has sworn to the guild and backs trade ventures, only out of what is left over.'}[p] + (p !== 'Arm' ? ' By any Purse it grants a hero\'s small wish.' : '');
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
  treasury: {title: 'The Treasury', what: 'What the guild\'s spare gold can buy: works, statues, villages, roads, wings, estates, livery, commissions, trainers, squires, wishes, the auction, patronage, scholars, ventures and the crusade.',
    forWhat: 'Late in the game gold piles up; these turn it into regard, gear, comfort and a safer realm, never into levels.', how: 'Pay from TREASURY on the Guild screen or a town\'s WORKS; the Steward spends by the Purse out of what is left over.'},
  treFloor: {title: 'What the Steward keeps', what: 'Twice the reserve, plus what the next room on the Steward\'s list needs (or, by the Arm Purse, the price of hiring the next master who comes by).', forWhat: 'The Steward never spends Treasury gold below it, so the hall and wages always come first. He funds the Purse\'s items once a day at most, and only from the gold above it.', how: 'It rises with wages, upkeep and the guild\'s level.'},
  treRenown: {title: 'Renown from the Treasury', what: 'What the guild wins at the Guild Tourney (the cup, the archery and the melee) and a rebuilt town the Company helped with give a little renown, capped each season at 2% of what the guild earned the season before.', forWhat: 'Gold never shortens the road to the end game.', how: 'Nothing to do: the cap is kept for you.'},
  'out:treasury': {title: 'The Treasury', what: 'Gold spent from the Treasury: works, villages, roads, wings, estates, livery, commissions, trainers, squires, wishes, the auction, patronage, scholars, ventures and the crusade fund.', forWhat: 'One line in the ledger; the Treasury\'s BOOKS show it item by item.', how: 'Spent by you, or by the Steward by the Purse.'},
  'tre:works': {title: 'Town works', what: 'A well, a fountain, paved streets, a new chapel or temple roof, a watchtower, a gatehouse, a market or craft hall, built by the town\'s own workers over days.',
    forWhat: 'Regard in that town, lower prices there, a new service where it fits, fewer Cult raids behind a gatehouse or watchtower.', how: 'Fund one from the town\'s WORKS; in person while the Company is there, else by courier. One at a time per town.'},
  'tre:rebuild': {title: 'Rebuilding', what: 'A town the Ashen Cult burned stays scorched until rebuilt: by itself over weeks, or in days with the guild\'s gold.',
    forWhat: 'Regard and a shrine with the Company\'s names. Renown, a recruit and a supper of thanks only if the Company helps. Not raided again until done.',
    how: 'Fund it from the town\'s WORKS. The town sends word if the Company is within six hours; the Steward takes it there unless you send it elsewhere. Unanswered, it costs a little renown.'},
  'tre:chapter': {title: 'Chapter houses', what: 'A guildhouse the guild owns in a city, always open to the Company, with a chapter steward to keep it.',
    forWhat: 'The Company rests and mends there as at the hall instead of the long road home; no forward camp is needed in that city.', how: 'Buy one from a city\'s WORKS (one per city); it costs a little each day to keep. It grows in three stages by the guild\'s rank, raised by the masons for free: at rank B a storey, a chapel nook, more bunks and a groom; at rank A its lantern and gallery, a doorward and a chaplain, and the wounded mend there faster each time.'},
  'tre:commission': {title: 'Commissions', what: 'A named piece made by one of the guild\'s masters for one hero and one slot, over two weeks or more.',
    forWhat: 'The best rarity the hero\'s grade allows, at the most power their level can wear, with a name and a story.', how: 'Order one from the Treasury (TREASURY on the Guild screen, then COMMISSIONS) once a master works the forge; one at a time per master.'},
  'tre:scar': {title: 'Scar care', what: 'Days of tending at a temple, or the hall\'s chapel, for a hero scarred in a Deathmark fall.',
    forWhat: 'The scar\'s downside fades for good; its upside stays.', how: 'Begin it from the Treasury (TREASURY on the Guild screen) or a temple town\'s WORKS; the hero must stay there to be tended.'},
  'tre:auction': {title: 'The auction house', what: 'A weekly sale in Highmoor of four to six rare lots: relics, mastery tomes, perfect gems, unique pieces, a master\'s contract.',
    forWhat: 'Rival guilds bid too; what is won travels to the hall by the auction house\'s carrier.', how: 'Set a highest bid on the auction sheet before sale day; you pay only if you win. The Steward bids by the Purse: Arm, on what heroes can use; Save, on one relic lot a season, only from gold above the reserve and the next room.'},
  'tre:games': {title: 'The «G» Games', what: 'Gold the Treasury once spent hosting the «G» Games. The Games are now part of the Guild Tourney: its archery and melee are won by gear, skills and levels, never the dice.',
    forWhat: 'A line in the books for what was spent; Games already held keep their laurels in the trophy hall.', how: 'Nothing to host now: send four to the Guild Tourney (TOURNEY under ALLIES, RIVALS AND CALLS on the Guild screen) and the archery and the melee go to the best of the field.'},
  'tre:crusade': {title: 'The crusade fund', what: 'The guild\'s purse for a realm-wide campaign against the Ashen Cult: soldiers on the roads, wardens at temples, spies.',
    forWhat: 'While it holds gold the Cult is pushed back every day, raids the roads and towns less, and the spies find its leader, the Ash Preacher, sooner: the hunt for him opens at a lower threat, or after 14 days of crusade in all.', how: 'Give to it on NOBLE HOUSES (under THE REALM AND THE YEAR on the Guild screen), beside the Cult it fights; it is spent a little each day.'},
  // Treasury II (iq-m5-046)
  'use:g_library': {title: 'The library', what: 'A new wing beside the archive: shelves, desks and a lectern for the guild\'s books and the scholars it pays.', forWhat: 'The scholars\' studies take two thirds of the time and cost a fifth less.', how: 'Raise it from TREASURY, HOLDINGS tab, WINGS (rank B). It costs a little a day to keep.'},
  'use:g_observatory': {title: 'The observatory', what: 'A new tower east of the map room, its great glass turned to the sky and the weather.', forWhat: 'The Steward reads the weather ahead: storms bring no more ambushes, and weather\'s mishaps on the road are rarer.', how: 'Raise it from TREASURY, HOLDINGS tab, WINGS (rank B).'},
  'use:g_heroes': {title: 'The hall of heroes', what: 'A new hall outside the gate with a likeness of every hero who has served the guild.', forWhat: 'Pride: every hero\'s mood rests a little higher at the hall.', how: 'Raise it from TREASURY, HOLDINGS tab, WINGS (rank B).'},
  'use:g_menagerie': {title: 'The menagerie', what: 'New pens and cages outside the gate for live beasts of the kinds the guild hunts.', forWhat: 'Studied up close, every family\'s kills count a tenth higher in the Bestiary.', how: 'Raise it from TREASURY, HOLDINGS tab, WINGS (rank B).'},
  'use:g_bathhouse': {title: 'The bathhouse', what: 'A new house of hot pools and steam outside the gate, for the hale (the infirmary\'s spa is for the wounded).', forWhat: 'Moods at the hall settle a little faster.', how: 'Raise it from TREASURY, HOLDINGS tab, WINGS (rank B).'},
  'tre:village': {title: 'Found a village', what: 'A village of the guild\'s own by a road: settlers come, camp in tents, then build an inn, a shrine and a well, and in time a tavern, a smithy, a market and a chapel.',
    forWhat: 'A new place to stay, rest, mend and hire, where the guild is among friends. It stays on the map for good, and grown, it can be endowed: a new building and its people at a time, for the village\'s regard.', how: 'From rank B: TREASURY, WORLD tab, FOUND A VILLAGE. Pick a spot and a name; at most three. ENDOW a grown one there; the Steward (Build) does it once nothing else is left to buy.'},
  'tre:roads': {title: 'Roads, bridges and waystations', what: 'Paving a stretch of road, a stone bridge where a road crosses a broad river by ferry, or a waystation inn on a long stretch.',
    forWhat: 'Paved roads are quicker (10% on foot, 5% by coach), a bridge saves the wait for the ferry (7%), and a journey past a waystation meets dangers 40% less often. Everyone on the road gains.', how: 'From rank C: TREASURY, WORLD tab, ROADS. The busiest stretches the guild uses come first; each work costs a little a day to keep.'},
  'tre:monument': {title: 'Monuments', what: 'A statue of the Company in the square of a town it saved, and a founders\' memorial in the Guild Quarter\'s square.',
    forWhat: 'Regard in that town, a story told across the realm and a little renown (capped); it stands for good.', how: 'From rank C: TREASURY, WORLD tab, MONUMENTS. Offered where the Company drove off the Cult, rebuilt what it burned, or is counted among the Heroes of the town.'},
  'tre:wings': {title: 'New wings', what: 'New buildings for the Guild Quarter beyond its old foundations: a library, an observatory, a hall of heroes, a menagerie and a bathhouse.',
    forWhat: 'Each gives a small boon for good (quicker studies, safer weather on the road, the Bestiary filling faster, prouder or calmer heroes at home) and a bigger hall to watch. Each costs a little a day to keep.', how: 'From rank B: TREASURY, HOLDINGS tab, WINGS. One raised at a time.'},
  'tre:estates': {title: 'Estates', what: 'Farmland, a vineyard, a mine or a lumber camp by a town, run by a steward the guild pays.',
    forWhat: 'A yield each week: grain or wine sold, casks that lift spirits at the hall, ore and timber for the forge. It pays back about two thirds of its steward\'s wage, never its price: a holding, not a money engine.', how: 'From rank C: TREASURY, HOLDINGS tab, ESTATES. One a place, at most four.'},
  'tre:livery': {title: 'Livery and decor', what: 'The guild\'s colours and the hall\'s dressing: banners and lamps down the lanes, flower beds, trophy cases and the Company\'s own standard.',
    forWhat: 'Seen wherever the guild goes. The colours are read the better the guild\'s rank (see the guild\'s colours), and the decor lifts spirits at home a little and helps the guild be known.', how: 'From rank D: TREASURY, HOLDINGS tab, LIVERY AND DECOR.'},
  'tre:trainer': {title: 'Famous trainers', what: 'A swordmaster, a master archer, an archmage or a field surgeon who stays a week at the hall, then rides out to a forward camp that has stood a month.',
    forWhat: 'Every hero of that calling who spends a day at the hall that week, or rests with the Company at the camp, takes a lesson: a skill they carry rises a rank (at most two lessons each, never past rank 5). No levels.', how: 'From rank C: TREASURY, COMPANY tab, TRAINERS. Best sent for while heroes of that calling are at home; with none home, they go straight to the camp.'},
  'tre:rites': {title: 'Ascension rites', what: 'A feast for each rank a hero takes past level 100: the household in their best, the hero\'s banner and colours carried in.', forWhat: 'The guild\'s pride and the hero\'s; looks only, it gives no power.', how: 'One is owed each time a hero takes an Ascension rank: HOLD THE RITE on its Treasury page (TREASURY, COMPANY, Ascension rites), kept at Frostwold\'s great fire when the Company rests there, else the hall\'s chapel. Under the Build Purse the Steward keeps them himself.', page: 'ascnorth'},
  'tre:wish': {title: 'Heroes\' wishes', what: 'Now and then a hero asks for something of their own: a horse, a debt cleared, a portrait in the hall, a house for a sister, a wedding.',
    forWhat: 'Granted, their spirits lift at once and rest a little higher for good. Let go, their spirits dip a little.', how: 'From rank C: TREASURY, COMPANY tab, WISHES. A wish waits 30 days. The Steward grants small ones by any Purse, the larger ones only by Arm.'},
  'tre:squire': {title: 'Squires', what: 'A youth who rides with a hero of the Company, carries their kit, binds their wounds and learns the trade. Squires never fight.',
    forWhat: 'Their hero\'s wounds mend a tenth faster; after 70 days the squire joins the guild as a hero of the master\'s calling.', how: 'From rank C: TREASURY, COMPANY tab, SQUIRES. Paid a small wage each day.'},
  'tre:scholars': {title: 'Scholars and cartographers', what: 'Scholars who study a family of monsters, and cartographers who survey a charted site before the Company goes in.',
    forWhat: 'A study adds to the Bestiary; a survey marks the first two traps of each floor for 45 days and makes the Steward\'s read of the odds at the lair door surer, while you watch or while you are away.', how: 'From rank D: TREASURY, POWER tab, SCHOLARS AND CARTOGRAPHERS.'},
  'tre:patron': {title: 'Patronage', what: 'Gifts, a sponsored Guild Ball or a dowry for a house that counts the guild as Sworn.',
    forWhat: 'At 1,000 patronage the house grants a title, a perk and a seat at its table.', how: 'Once a house is Sworn: TREASURY, POWER tab, PATRONAGE, or NOBLE HOUSES under THE REALM AND THE YEAR on the Guild screen.'},
  'tre:ventures': {title: 'Trade ventures', what: 'A share in a caravan between two towns or a ship\'s cargo between two ports, on the real roads and sea lanes.',
    forWhat: 'Usually a modest return, sometimes a loss or a windfall; on average a little under the stake once the broker is paid. A story either way.', how: 'From rank C: TREASURY, POWER tab, TRADE VENTURES. At most two under way.'}};
