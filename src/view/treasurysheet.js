/* The Treasury's sheets (Treasury I, iq-m5-045), drawn in the HUD's own style by the UI engine's rules (sized to what
   they hold, paged when long, text wrapped and never cut short; the HUD adds the BACK bar):
   - treasuryTab: the Guild screen's TREASURY tab: this season's books by item, what the Steward keeps and does, the works
     under way, the chapter houses, the commissions, scar care, the auction, the Games and the crusade fund;
   - worksSheet: a town's WORKS (m.place): its rebuilding, the works under way and offered, its chapter house, scar care
     at its temple; in person while the Company is there, else by a letter of credit that goes by courier;
   - auctionSheet: this week's lots in Highmoor, the guild's highest bids, the last sale;
   - gamesSheet: calling the guild's Games in a city, and the last Games' results;
   - commissionSheet: a commission from each master the guild employs, for the hero it helps most;
   - crusadeBlocks: the crusade fund's meter and gifts (on NOBLE HOUSES, its one home since iq-m5-176; POWER leads there).
   Nothing here changes the guild except through the sim's own calls (fundWork, buyChapter, orderCommission,
   beginScarCare, setBid, hostGames, giveCrusade), each of which books its gold. */
import { prosperityOf } from '../sim/prosperity.js';      // town works that matter (iq-m5-341)
import { onDay, dateWord } from '../sim/calendar.js';
import { chip } from './header.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { placeById } from '../sim/world.js';
import { dayNo, HOUR } from '../sim/realm.js';
import { TRE_ITEMS, fixTreasury, treBooks, treFloor, renownRoom, purseLine, treLogSince } from '../sim/treasury.js';
import { offers, worksIn, underWay, finished, workName, fundWork, whyNotWork, letterOf, rebuildCost, workDays, scorched, rebuilding, WORKS, scorchedPlaces } from '../sim/works.js';
import { districtLine, districtOf, districtStanding, DISTRICT_BLD } from '../sim/districts.js';
import { chapterRec, chapterOpen, chapterFits, chapterCost, chapterDaily, buyChapter, CHAPTER_TUNE } from '../sim/chapter.js';
import { MASTERS, fixForge, commissionsOut, commBusy, commCost, commGain, orderCommission, slotWord, fixComm, skyironHeld, SKY_NEED } from '../sim/forge.js';
import { untended, careHere, heroAt, beginScarCare, scarCareCost, fixScarCare } from '../sim/town.js';
import { lotsFor, bidOn, setBid, lastSale, hoursToSale, fixAuction, AUCTION, LOT_WORD } from '../sim/auction.js';
import { gamesPlaces, gamesCost, hostGames, freeGamesDays, whyNotGames, fixGames, lastGames, gamesOn, EVENTS } from '../sim/games.js';
import { fixFund, crusadeDays, crusadeDaily, giveCrusade, crusadeOn, CRUSADE } from '../sim/cult.js';
import { SCARS } from '../sim/people.js';
import { rankIndex } from '../sim/realm.js';
import { ritePrice, riteWhere, holdRite, rankWord } from '../sim/ascension.js';      // Ascension's rites, held on their item page

import { CREAM, DIM, FAINT, GOLD, GREEN, ORANGE, n, cap, say, save, panel, btn, head, keep, soon, bar, card, hourNow, daysLeft, dayWord } from './trecards.js';
const bar0 = bar;
import { treHead, treGroups, treItem, TRE_TAB_ITEMS, TRE_OPENS } from './trelists.js';
import { headBox, stickTitles } from './mustersheet.js';
import { villageBlocks, roadBlocks, monumentBlocks, wishBlocks, trainerBlocks, squireBlocks, wingBlocks, estateBlocks, seatBlocks, liveryBlocks, patronBlocks, scholarBlocks, ventureBlocks, statueCard } from './treasury2sheet.js';
const known = G => Object.entries((G.life && G.life.places) || {}).filter(([id, rec]) => placeById(id) && !placeById(id).dyn && (rec.visits || 0) > 0).map(([id]) => id).concat(['town']).filter((v, i, a) => a.indexOf(v) === i);

/* ---------------------------------------------------------------- the Treasury (the Guild screen's TREASURY tile) */
/* five tabs (Treasury II, iq-m5-046): BOOKS (the season's spending, the Steward's floor, the last acts), WORLD (town works,
   villages, roads, statues), COMPANY (commissions, scar care, wishes, trainers, squires), HOLDINGS (chapter houses, wings,
   estates, livery), POWER (patronage, scholars, ventures, the auction, the Games, the crusade fund) */
export const TRE_TABS = [['books', 'BOOKS', 'treasury'], ['world', 'WORLD', 'tre:works'], ['company', 'COMPANY', 'tre:commission'], ['holdings', 'HOLDINGS', 'tre:chapter'], ['power', 'POWER', 'tre:crusade']];
/* iq-m5-335a (the menus' sweep, M7): each tab in the shared menu pattern (view/trelists.js): the head box (the gold the
   Treasury may spend, what the Steward funds there by the Purse, what is under way), then short rows in groups by state;
   a tap on a row opens the item's page (m.pop: its cards and buttons as before, the bar's first tap puts it away), or
   the sheet it has of its own (commissions, the auction, the Games, the crusade on NOBLE HOUSES, a town's works) */
const ROW_COL = {now: GREEN, ok: GOLD, short: ORANGE, rank: FAINT, none: FAINT}, ROW_BAR = {now: GREEN, ok: GOLD, short: ORANGE, rank: '#3a404c', none: '#3a404c'};
export function treasuryTab(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, tab = m.tab && TRE_TABS.some(t => t[0] === m.tab) ? m.tab : 'books';
  if (m.pop && !(TRE_TAB_ITEMS[tab] || []).includes(m.pop)) m.pop = null;
  h.tabs(g, x + 10, y, w - 54, TRE_TABS, tab, k => { m.tab = k; m.tip = null; m.pop = null; }); y += 22; ht -= 22;      // (clear of the sheet's close mark, as every sheet's tabs)
  if (m.pop){ h.pagedBlocks(g, 'treasury_pop_' + m.pop, keep(itemPage(h, g, x, w, m.pop)), x, y, w, y + ht - 8); return; }
  const B = [], HD = treHead(G, tab);
  { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, 'treFloor', true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, 'treFloor')}); }
  if (tab === 'books') B.push(...booksBlocks(h, g, x, w));
  else for (const [k, title, tip, L] of treGroups(G, tab)){ B.push({h: 16, title: true, draw: by => { h.tipT(g, title, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
    for (const r of L) B.push(treRow(h, g, x, w, r)); }
  h.pagedBlocks(g, 'treasury_' + tab, stickTitles(B), x, y, w, y + ht - 8);
}
/* one row: the item or the work, its fact at the right, a faint line when it says something; a tap opens it */
function treRow(h, g, x, w, r){
  const m = h.modal, RH = Math.max(h.thumb(0, 28), 20), rw = textWidth(r.right) + 10, NL = wrap(r.name, w - 34 - rw), SL = r.sub ? wrap(r.sub, w - 30) : [], bar = r.bar != null ? 6 : 0;
  const bh = Math.max(RH - 2, (NL.length + SL.length)*10 + 5 + bar);
  const go = r.open ? () => h.open(Object.assign({}, r.open, {prev: m})) : TRE_OPENS[r.key] ? () => h.open({k: TRE_OPENS[r.key], prev: m}) : () => { m.pop = r.key; };
  return {h: bh + 3, row: true, draw: by => { g.fillStyle = r.col === 'none' || r.col === 'rank' ? '#181b20' : '#252a32'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = ROW_BAR[r.col]; g.fillRect(x + 8, by, 3, bh);
    h.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: go, tip: r.tip}); h.tallLast(28);
    NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, r.col === 'none' || r.col === 'rank' ? DIM : CREAM)); T(g, r.right, x + w - 14, by + 3, ROW_COL[r.col], 'right');
    SL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + i)*10, FAINT));
    if (bar) bar0(g, x + 15, by + 3 + (NL.length + SL.length)*10 + 1, w - 32, r.bar, r.col === 'now' ? GREEN : null); }}; }
/* an item's page: the head box (its name, and its state in a line), then its cards and buttons as they were */
function itemPage(h, g, x, w, k){
  const G = h.guild, it = treItem(G, k), B = [], title = it.name.toUpperCase();
  const body = it.rank ? `Opens at rank ${it.rank}.` : [it.now.length ? `${it.now.length} under way.` : '', it.fund ? it.fund.sub : it.why].filter(Boolean).join(' ');
  { const bh = headBox(h, g, x, 0, w, title, body, 'tre:' + k, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, title, body, 'tre:' + k)}); }
  const P = ITEM_BLOCKS[k] ? ITEM_BLOCKS[k](h, g, x, w) : [];
  B.push(...(P.length && P[0].head ? P.slice(1) : P));
  return B; }
const ITEM_BLOCKS = {works: (h, g, x, w) => worksPart(h, g, x, w, false), rebuild: (h, g, x, w) => worksPart(h, g, x, w, true),
  village: villageBlocks, roads: roadBlocks, monument: monumentBlocks, wish: wishBlocks, trainer: trainerBlocks, squire: squireBlocks,
  wings: wingBlocks, estates: estateBlocks, seat: seatBlocks, livery: liveryBlocks, patron: patronBlocks, scholars: scholarBlocks, ventures: ventureBlocks,
  chapter: (h, g, x, w) => chapterPart(h, g, x, w), scar: (h, g, x, w) => scarPart(h, g, x, w), rites: (h, g, x, w) => ritePart(h, g, x, w)};
/* an item's page for Ascension's rites: a card for each hero owed one, with HOLD THE RITE there (holdRite answers in words
   when it is kept too, so its words are the note; no dead end: the row said HOLD THE RITE and no page had it, the owner, 14 Dec) */
function ritePart(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'ASCENSION RITES', 'tre:rites')], O = Object.entries(G.heroes || {}).filter(([, q]) => q.asc && q.asc.rite);
  if (!O.length) B.push(h.tb(g, 'No rite is owed. One is owed each time a hero takes an Ascension rank.', x + 10, w - 20, FAINT, 4));
  for (const [nm, q] of O){ const r = q.asc.rite.r, cost = ritePrice(G, r), why = (G.gold || 0) < cost ? `The rite costs ${n(cost)} gold; the coffers hold ${n(G.gold || 0)}.` : null;
    B.push(card(h, g, x, w, [[`${nm}: Ascension ${rankWord(r)}  ·  ${n(cost)} gold, at ${riteWhere(G, nm)}`, CREAM], [`A feast, the household in their best, ${nm}'s banner and colours carried in. Looks only.`, DIM], ...(why ? [[why, FAINT]] : [])],
      {btn: 'HOLD THE RITE', bw: 92, fn: why ? () => say(h, why) : () => { const said = holdRite(G, nm, 'you'); if (!q.asc.rite) save(h); say(h, said); }, col: why ? FAINT : GOLD, tip: 'tre:rites'})); }
  return B; }
function booksBlocks(h, g, x, w){
  const G = h.guild, B = [], books = treBooks(G), total = books.reduce((a, [, v]) => a + v, 0), room = renownRoom(G);
  // straight to what is bought or bid on in person at the hall (iq-m5-176: three taps at most from the tab bar)
  { const L = [rankIndex(G.realm.rank) >= AUCTION.rank ? ['AUCTION', 'auction', 'tre:auction'] : null, ['GAMES', 'games', 'tre:games'], fixForge(G).masters.length ? ['COMMISSIONS', 'commission', 'tre:commission'] : null].filter(Boolean), bw = Math.floor((w - 20 - (L.length - 1)*6)/L.length);
    B.push({h: 26, draw: by => L.forEach(([label, k, tip], i) => { btn(h, g, x + 10 + i*(bw + 6), by, bw, label, () => h.open({k, prev: h.modal})); h.hits[h.hits.length - 1].tip = tip; })}); }
  B.push(head(h, g, x, w, 'THIS SEASON', 'out:treasury', `${n(total)} GOLD`, total ? CREAM : FAINT));
  if (!books.length) B.push(h.tb(g, 'Nothing spent from the Treasury this season.', x + 10, w - 20, FAINT, 2));
  for (const [k, v] of books.sort((a, b) => b[1] - a[1])) B.push({h: 10, draw: by => { h.tipT(g, TRE_ITEMS[k].name, x + 18, by, CREAM, 'left', 'tre:' + k); T(g, n(v), x + w - 10, by, DIM, 'right'); }});
  B.push(h.tb(g, `The Steward keeps ${n(treFloor(G))} gold before any of it. Renown from the Treasury this season: ${room.got} of at most ${room.cap}.`, x + 10, w - 20, FAINT, 6, 'treFloor'));
  // what happened lately
  const log = treLogSince(G, 21).slice(-6).reverse(); B.push(head(h, g, x, w, 'LATELY')); if (!log.length) B.push(h.tb(g, 'Nothing from the Treasury these three weeks.', x + 10, w - 20, FAINT, 2));
  for (const e of log) B.push(h.tb(g, `${onDay(e.day, G)}: ${e.text}${e.gold ? ` (${n(e.gold)} gold)` : ''}.`, x + 10, w - 20, FAINT, 2));
  return B;
}
/* an item's page for town works or the rebuilding: the works under way, then the towns with works to be had (each opens
   its WORKS), or the burned towns */
function worksPart(h, g, x, w, rebuildOnly){
  const G = h.guild, B = [head(h, g, x, w, rebuildOnly ? 'REBUILDING' : 'TOWN WORKS', rebuildOnly ? 'tre:rebuild' : 'tre:works')];
  const works = []; for (const [pl, L] of Object.entries(G.realm.works || {})) for (const wk of L) if (wk.done == null && wk.kind !== 'chapterhouse' && wk.kind !== 'monument' && (wk.kind === 'rebuild') === rebuildOnly) works.push([pl, wk]);      // (statues: MONUMENTS)
  for (const [pl, wk] of works){ const P = placeById(pl), began = hourNow(G) >= (wk.begin || 0), f = began ? (hourNow(G) - wk.begin)/Math.max(1, wk.until - wk.begin) : 0;
    B.push(card(h, g, x, w, [[`${workName(wk.kind)} in ${P ? P.name : pl}`, CREAM], [began ? `${dayWord(daysLeft(G, wk.late ? wk.until : wk.due || wk.until))} to go${wk.late ? ', running late' : ''}` : 'The letter of credit is on its way', DIM]], {bar: f, tap: () => h.open({k: 'works', place: pl, prev: h.modal}), tip: 'tre:' + (wk.kind === 'rebuild' ? 'rebuild' : 'works')})); }
  if (rebuildOnly){ const S = scorchedPlaces(G).filter(q => !q.rebuilding);
    if (!S.length && !works.length) B.push(h.tb(g, 'No town the guild knows is burned.', x + 10, w - 20, FAINT, 4));
    for (const s of S){ const P = placeById(s.place);
      B.push(card(h, g, x, w, [[`${P.name} is burned`, ORANGE], [`The town will have it rebuilt by ${onDay(s.selfDay, G)}; the guild could do it in about ${workDays(s.place, 'rebuild')} days.`, DIM]], {tap: () => h.open({k: 'works', place: s.place, prev: h.modal}), tip: 'tre:rebuild'})); }
    return B; }
  const towns = known(G).filter(pl => offers(G, pl).length || scorched(G, pl));
  B.push(h.tb(g, towns.length ? 'Each town\'s works are on its own card: tap one to fund them.' : 'The towns the Company has stayed in have nothing more to build.', x + 10, w - 20, FAINT, 4));
  for (const pl of towns) B.push(card(h, g, x, w, [[placeById(pl).name, CREAM], [`${offers(G, pl).length} work${offers(G, pl).length === 1 ? '' : 's'} offered${underWay(G, pl) ? '  ·  one under way' : ''}${scorched(G, pl) ? '  ·  burned' : ''}`, DIM]], {tap: () => h.open({k: 'works', place: pl, prev: h.modal}), tip: 'place:' + pl}));
  return B;
}
/* an item's page for chapter houses: those the guild holds, then the cities where one can be bought (each opens its WORKS) */
function chapterPart(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'CHAPTER HOUSES', 'tre:chapter')], ch = Object.keys(G.realm.chapters || {});
  for (const pl of ch){ const C = chapterRec(G, pl), P = placeById(pl), st = C.shut ? 'shut up until its keep is paid' : C.opened ? (C.up ? `open, the masons raising it to stage ${C.up.to === 3 ? 'III' : 'II'}` : `open, stage ${['I', 'II', 'III'][(C.stage || 1) - 1]}`) : `being fitted out, ${dayWord(daysLeft(G, C.ready))} to go`;
    B.push(card(h, g, x, w, [[`${P.name}: ${st}`, C.shut ? ORANGE : CREAM], [`${n(chapterDaily(G, pl))} gold a day to keep.`, DIM]], {tap: () => h.open({k: 'works', place: pl, prev: h.modal}), tip: 'tre:chapter'})); }
  const can = known(G).filter(pl => !chapterRec(G, pl) && chapterFits(G, pl));
  for (const pl of can) B.push(card(h, g, x, w, [[`A guildhouse in ${placeById(pl).name}`, CREAM], [`${n(chapterCost(G, pl) + letterOf(G, pl).fee)} gold, then ${n(chapterDaily(G, pl))} a day. Bought on the town's works.`, DIM]], {tap: () => h.open({k: 'works', place: pl, prev: h.modal}), tip: 'tre:chapter'}));
  if (!ch.length && !can.length) B.push(h.tb(g, 'None yet. Buy one from a city\'s works once the Company has stayed there: Highmoor, Saltmere, Cinderhold or Hrimgard.', x + 10, w - 20, FAINT, 4));
  return B;
}
/* an item's page for scar care: what is being tended, then each untended scar (TEND at the hall's chapel when the hero is home) */
function scarPart(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'SCAR CARE', 'tre:scar')];
  for (const q of fixScarCare(G)){ const S = SCARS[q.sc] || ['a scar']; B.push(card(h, g, x, w, [[`${q.hero}: ${S[0]}, at ${q.place === 'hall' ? 'the hall\'s chapel' : (placeById(q.place) || {name: 'a temple'}).name}`, CREAM], [heroAt(G, q.hero, q.place) ? 'Being tended now.' : `Waits for ${q.hero} to be there.`, DIM]], {bar: q.got/q.need, tip: 'tre:scar'})); }
  const scarred = Object.keys(G.heroes).filter(nm => untended(G, nm).length);
  if (!scarred.length && !fixScarCare(G).length) B.push(h.tb(g, 'Nobody carries an untended scar.', x + 10, w - 20, FAINT, 4));
  for (const nm of scarred){ const sc = untended(G, nm)[0], S = SCARS[sc], here = careHere(G, 'hall') && heroAt(G, nm, 'hall');
    B.push(card(h, g, x, w, [[`${nm}: ${S[0]}`, CREAM], [here ? `Tended at the hall's chapel for ${n(scarCareCost(G))} gold.` : careHere(G, 'hall') ? 'Tended at the hall\'s chapel once home, or at a temple where the Company stays.' : 'Tended at a temple where the Company stays, or at the hall once its chapel is built.', DIM]],
      here ? {btn: 'TEND', bw: 56, fn: () => { const why = beginScarCare(G, nm, sc, 'hall', 'you'); if (why) say(h, why); else { save(h); say(h, `${nm} is tended in the chapel.`); } }, tip: 'scar:' + sc} : {tip: 'scar:' + sc})); }
  return B;
}
/* the crusade fund: the meter (a season of campaign), what it does, and the gifts */
export function crusadeBlocks(h, g, x, w){
  const G = h.guild, Fd = fixFund(G), d = crusadeDays(G), on = crusadeOn(G), day = crusadeDaily(G), out = [];
  out.push(head(h, g, x, w, 'THE CRUSADE FUND', 'tre:crusade', on ? `${d} DAY${d === 1 ? '' : 'S'} LEFT` : 'NOT RUNNING', on ? GREEN : FAINT));
  out.push({h: 9, draw: by => bar(g, x + 10, by, w - 20, Math.min(1, d/28), '#d07a3a')});
  out.push(h.tb(g, on ? `Soldiers on the roads, wardens at the temples, spies in the hills: the Cult is pushed back a little every day, raids the roads and towns less, and the hunt for its leader, the Ash Preacher (the last chapter of the Cult's story), opens sooner. It spends ${n(day)} gold a day.` : `Paid in, it keeps soldiers on the roads and wardens at the temples against the Ashen Cult, at ${n(day)} gold a day. ${n(Fd.paid)} given so far.`, x + 10, w - 20, DIM, 4));
  out.push({h: 26, draw: by => { const bw = Math.floor((w - 28)/2);
    for (const [i, days] of [[0, 7], [1, 28]]){ const amt = days*day; btn(h, g, x + 10 + i*(bw + 8), by, bw, `GIVE ${n(amt)}`, () => { const why = giveCrusade(G, amt, 'you'); if (why) say(h, why); else { save(h); say(h, `${days} more days of the crusade.`); } }, G.gold >= amt ? GOLD : FAINT); } }});
  return out;
}

/* ---------------------------------------------------------------- a town's WORKS */
/* what each finished work does, in a line (iq-m5-341, sim/prosperity.js) */
const WORK_DOES = {watchtower: 'Its watchtower\'s beacon warns of the Cult a night early, and its watch fights beside the Company.', gatehouse: 'Its gatehouse shuts and holds: a raid burns less, and the town rebuilds in half the time.',
  chapel: 'Its chapel\'s priest tends the Company\'s wounded while it stays.', markethall: 'Travelling merchants bring rarer stock to its market hall.', crafthall: 'Its craft hall\'s masters take on the guild\'s forge orders.'};
const SVC_NEW = {apothecary: 'an apothecary', smithy: 'a smithy', stables: 'stables', jeweller: 'a jeweller', library: 'a reading room', board: 'a notice board'};
export function worksSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, P = placeById(m.place), B = [], L = letterOf(G, m.place);
  panel(g, x, y, w, ht, `${P.name.toUpperCase()}  ·  WORKS`); closeBtn();
  B.push(h.tb(g, L.person ? 'The Company is here: what the guild funds starts today, paid at once.' : `By a letter of credit: it goes by courier (${n(L.fee)} gold, about ${L.hours} h), and the builders start when it arrives.`, x + 10, w - 44, DIM, 6, 'tre:works'));
  const fund = (k, label) => () => { const why = fundWork(G, m.place, k, 'you'); if (why) say(h, why); else { save(h); say(h, `${label}: paid. ${L.person ? 'The builders start today.' : 'The letter is on its way.'}`); } };
  // the rebuilding
  if (scorched(G, m.place)){ const rec = ((G.life && G.life.places) || {})[m.place] || {}, busy = rebuilding(G, m.place), cost = rebuildCost(G, m.place) + L.fee;
    B.push(head(h, g, x, w, 'REBUILDING', 'tre:rebuild'));
    B.push(card(h, g, x, w, [[busy ? 'The guild\'s builders are at work.' : `The Cult burned it. On its own the town has it rebuilt ${rec.selfDay ? `by ${onDay(rec.selfDay, G)}` : 'in time'}.`, busy ? CREAM : ORANGE], [busy ? '' : `${n(cost)} gold, about ${workDays(m.place, 'rebuild')} days. ${WORKS.rebuild.gives}`, DIM]].filter(q => q[0]), busy ? {} : {btn: 'REBUILD', bw: 72, fn: fund('rebuild', 'The rebuilding'), col: G.gold >= cost ? GOLD : FAINT})); }
  // under way, and what is built
  const now = underWay(G, m.place), done = finished(G, m.place).filter(q => q.kind !== 'chapterhouse' && q.kind !== 'monument');
  B.push(head(h, g, x, w, 'WORKS', 'tre:works'));
  if (now && now.kind !== 'rebuild' && WORKS[now.kind]){ const began = hourNow(G) >= (now.begin || 0); const end = now.late ? now.until : now.due || now.until; B.push(card(h, g, x, w, [[`${workName(now.kind)}: ${began ? `${dayWord(daysLeft(G, end))} to go${now.late ? ', running late' : ''}` : 'the letter of credit is on its way'}`, CREAM], [WORKS[now.kind].gives, DIM]], {bar: began ? (hourNow(G) - now.begin)/Math.max(1, end - now.begin) : 0})); }
  if (done.length) B.push(h.tb(g, `Built by the guild: ${done.map(q => workName(q.kind).toLowerCase().replace(/^a |^an /, '')).concat(districtStanding(G, m.place).map(id => DISTRICT_BLD[id].name.replace(/^The /, 'the '))).join(', ')}.`, x + 10, w - 20, GREEN, 4, districtStanding(G, m.place).length ? 'district' : undefined));
  // the town's prosperity and what each work does (iq-m5-341, sim/prosperity.js)
  { const PR = prosperityOf(G, m.place); if (PR.step || done.length){ B.push(head(h, g, x, w, 'PROSPERITY', 'prosperity'));
      B.push(h.tb(g, PR.step ? `${P.name} is ${PR.name.toLowerCase()}${PR.scorched ? ', though the Cult\'s fires set it back' : ''}: more people and stalls, finer shops, better recruits${PR.svcs.length ? `, and ${PR.svcs.map(q => SVC_NEW[q] || q).join(' and ')} opened` : ''}.${PR.next != null ? ' More works will lift it further.' : ''}` : `${P.name} is as it was${PR.svcs.length ? `, but keeps ${PR.svcs.map(q => SVC_NEW[q] || q).join(' and ')} its works opened` : ''}. A few more works and it will thrive.`, x + 10, w - 20, PR.step ? GREEN : DIM, 4, 'prosperity'));
      const does = done.map(q => WORK_DOES[q.kind]).filter(Boolean); if (does.length) B.push(h.tb(g, does.join(' '), x + 10, w - 20, CREAM, 4, 'workPurpose'));
      if (done.length) B.push(h.tb(g, 'A plaque by each names «G»; the guild\'s banner flies by the great ones.', x + 10, w - 20, FAINT, 4, 'worksPlaque')); } }
  const O = offers(G, m.place);
  if (!O.length) B.push(h.tb(g, done.length ? 'Nothing more to build here for now.' : 'Nothing the town needs that the guild could build.', x + 10, w - 20, FAINT, 4));
  for (const o of O){ const cost = o.cost + L.fee, why = whyNotWork(G, m.place, o.kind);
    B.push(card(h, g, x, w, [[`${o.name}  ·  ${n(cost)} gold  ·  ${o.days} days`, CREAM], [o.gives, DIM]].concat(districtLine(m.place, o.kind) ? [[districtLine(m.place, o.kind), DIM]] : []), {btn: 'FUND', bw: 56, fn: why ? () => say(h, why) : fund(o.kind, o.name), col: !why && G.gold >= cost ? GOLD : FAINT, why, tip: districtOf(m.place, o.kind).length ? 'district' : 'tre:works'})); }
  B.push(...statueCard(h, g, x, w, m.place));      // the guild's statue, in a town the Company saved (Treasury II, F2)
  // the guild's chapter house (cities)
  const C = chapterRec(G, m.place);
  if (C || chapterFits(G, m.place)){ B.push(head(h, g, x, w, 'CHAPTER HOUSE', 'tre:chapter'));
    if (C) B.push(card(h, g, x, w, [[C.shut ? 'Shut up until its keep is paid.' : C.opened ? 'The guild\'s own house: the Company rests and mends here as at the hall.' : `Being fitted out: ${dayWord(daysLeft(G, C.ready))} to go.`, C.shut ? ORANGE : CREAM], [`${n(chapterDaily(G, m.place))} gold a day to keep.`, DIM]], {}));
    else { const cost = chapterCost(G, m.place) + L.fee; B.push(card(h, g, x, w, [[`A guildhouse here  ·  ${n(cost)} gold, then ${n(chapterDaily(G, m.place))} a day`, CREAM], [`Fitted out in about ${CHAPTER_TUNE.fit} days; the Company rests and mends there as at the hall, and no forward camp is needed here.`, DIM]],
      {btn: 'BUY', bw: 52, fn: () => { const why = buyChapter(G, m.place, 'you'); if (why) say(h, why); else { save(h); say(h, 'The house is the guild\'s.'); } }, col: G.gold >= cost ? GOLD : FAINT})); } }
  // scar care at the temple here, while the Company is here
  const scarred = L.person && careHere(G, m.place) ? Object.keys(G.heroes).filter(nm => untended(G, nm).length && heroAt(G, nm, m.place)) : [];
  if (scarred.length){ B.push(head(h, g, x, w, 'SCAR CARE AT THE TEMPLE', 'tre:scar'));
    for (const nm of scarred){ const sc = untended(G, nm)[0], S = SCARS[sc];
      B.push(card(h, g, x, w, [[`${nm}: ${S[0]}`, CREAM], [`${n(scarCareCost(G))} gold; tended while ${nm} stays here.`, DIM]], {btn: 'TEND', bw: 56, fn: () => { const why = beginScarCare(G, nm, sc, m.place, 'you'); if (why) say(h, why); else { save(h); say(h, `${nm} goes to the temple's healers.`); } }, tip: 'scar:' + sc})); } }
  h.pagedBlocks(g, 'works_' + m.place, keep(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* ---------------------------------------------------------------- the auction */
export function auctionSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, B = [], lots = lotsFor(G), hrs = Math.max(0, Math.round(hoursToSale(G)));
  panel(g, x, y, w, ht, 'THE HIGHMOOR AUCTION'); closeBtn();
  const when = hrs >= 36 ? `in about ${Math.round(hrs/24)} days` : `in about ${hrs} hours`, sd = dayNo(G) + Math.floor((hourNow(G) % 24 + hrs)/24);
  B.push(h.tb(g, `The sale is on ${onDay(sd, G)} at eight in the evening, ${when}. Set the most you would pay: you pay only if you win, a step over the next bid. Rival guilds bid too. What is won goes to the hall with the auction house's carrier.`, x + 10, w - 44, DIM, 6, 'tre:auction'));
  if (!lots.length) B.push(h.tb(g, 'This week\'s lots are not yet announced.', x + 10, w - 20, FAINT, 4));
  for (const lot of lots){ const mine = bidOn(G, lot.id), by = (fixAuction(G).bids[lot.id] || {}).by, next = mine ? Math.round(mine*1.25) : Math.round(lot.reserve*1.2);
    const tip = lot.k === 'gem' ? {gem: lot.gem} : lot.k === 'item' ? {item: lot.item} : lot.k === 'tome' ? 'skill:' + lot.tome : lot.k === 'relic' ? 'relic:' + lot.relic : lot.k === 'master' ? 'master:' + lot.master : null;
    const lines = [[cap(lot.name), CREAM], [`${LOT_WORD[lot.k]}  ·  reserve ${n(lot.reserve)}`, DIM], [mine ? `${by === 'steward' ? 'The Steward\'s' : 'Your'} highest bid: ${n(mine)}` : 'No bid from the guild.', mine ? GREEN : FAINT]];
    const L = []; for (const [t, col] of lines) for (const l of wrap(t, w - 134)) L.push([l, col]); const BP = h.thumb ? Math.max(24, h.thumb()) : 24, ch = Math.max(mine ? 2*BP + 2 : BP + 2, L.length*10 + 6);      /* (the two buttons a thumb's tap apart, iq-m5-215) */
    B.push({h: ch + 4, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 2, w - 16, ch); L.forEach(([l, col], i) => T(g, l, x + 14, by + 1 + i*10, col)); if (tip) h.tipHit(x + 8, by - 2, w - 126, ch, tip);
      btn(h, g, x + w - 110, by, 96, mine ? `RAISE ${n(next)}` : `BID ${n(next)}`, () => { const why = setBid(G, lot.id, next, 'you'); if (why) say(h, why); else { save(h); say(h, `Highest bid ${n(next)}.`); } }, G.gold >= next ? GOLD : FAINT);
      if (mine) btn(h, g, x + w - 110, by + BP, 96, 'WITHDRAW', () => { setBid(G, lot.id, 0); save(h); say(h, 'Bid withdrawn.'); }, DIM); }}); }
  const S = lastSale(G); if (S){ B.push(head(h, g, x, w, `THE LAST SALE, ${onDay(S.day, G).toUpperCase()}`));
    for (const q of S.lots) B.push(h.tb(g, `${cap(q.name)}: ${q.winner ? `${q.winner === 'us' ? 'the guild' : q.winner}, ${n(q.price)}` : 'unsold'}`, x + 10, w - 20, q.winner === 'us' ? GREEN : FAINT, 2)); }
  h.pagedBlocks(g, 'auction', keep(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* ---------------------------------------------------------------- the Games */
export function gamesSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, B = [], GM = fixGames(G), N = GM.next;
  panel(g, x, y, w, ht, 'THE «G» GAMES'); closeBtn();
  B.push(h.tb(g, 'Two days of tourney, archery, a melee and a fair, once a season, in a city of your choosing. Rival guilds send their best; the Company competes if it is there when they open. Regard everywhere, a little renown, laurels for the trophy hall.', x + 10, w - 44, DIM, 6, 'tre:games'));
  if (N){ const P = placeById(N.place); B.push(card(h, g, x, w, [[`Called in ${P.name}`, GOLD], [hourNow(G) < N.start ? `They open in about ${Math.ceil((N.start - hourNow(G))/24)} days. The Steward brings the Company if it is in reach.` : 'On now: watch them in the town.', DIM]], {})); }
  else for (const pl of gamesPlaces()){ const P = placeById(pl), cost = gamesCost(G, pl) + letterOf(G, pl).fee, why = whyNotGames(G, pl);
    const m = h.modal, FD = why ? [] : freeGamesDays(G, pl, 4), pick = FD.length ? FD[Math.min(FD.length - 1, ((m.gday || {})[pl] || 0))] : null;      // a free date of your choosing (M6.4, t4 A)
    if (pick != null) B.push({h: 24, draw: by => { const lab = `OPENS ${dateWord(pick + 1, dayNo(G)).toUpperCase()}  ›`; chip(h, g, x + 10, by + 4, lab, () => { m.gday = m.gday || {}; m.gday[pl] = (((m.gday[pl] || 0) + 1) % FD.length); }); h.withTip('gamesDate'); }});
    B.push(card(h, g, x, w, [[`${P.name}  ·  ${n(cost)} gold`, CREAM], [why && why !== 'Not enough gold.' ? why : 'Heralds cry them for three days, then two days of Games.', DIM]], {btn: 'HOST', bw: 56, fn: () => { const r = hostGames(G, pl, 'you', pick); if (r) say(h, r); else { save(h); say(h, `The Games are called in ${P.name}.`); } }, col: why ? FAINT : GOLD, tip: 'place:' + pl})); }
  const last = lastGames(G); if (last){ B.push(head(h, g, x, w, `LAST HELD IN ${(placeById(last.place) || {name: 'a city'}).name.toUpperCase()}, ${onDay(last.day, G).toUpperCase()}`));
    for (const r of last.results){ const E = EVENTS.find(e => e.k === r.ev); B.push(h.tb(g, `${cap(E.name)}: ${r.winner ? `${r.winner}${r.us ? ' of the guild' : ` of ${r.guild}`}` : 'no field'}`, x + 10, w - 20, r.us ? GREEN : FAINT, 2)); } }
  h.pagedBlocks(g, 'games', keep(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* ---------------------------------------------------------------- commissions */
export function commissionSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, B = [], F = fixForge(G), Cm = (G.company && G.company.members) || [];
  panel(g, x, y, w, ht, 'COMMISSIONS'); closeBtn();
  B.push(h.tb(g, 'A named piece for one hero, made at the hall\'s forge over two weeks or more: the best rarity the hero\'s grade allows, at the most power their level can wear. One at a time for each master.', x + 10, w - 44, DIM, 6, 'tre:commission'));
  // skyiron out of Karrowdeep (iq-m5-219): a commission forged in it has its own blue-grey look, at the usual power
  const sky = skyironHeld(G), inSky = !!(h.modal && h.modal.sky) && sky >= SKY_NEED;
  if (sky || (h.modal && h.modal.sky)) B.push(card(h, g, x, w, [[`Skyiron: the forge holds ${sky} bar${sky === 1 ? '' : 's'}`, CREAM], [inSky ? `The next piece ordered is forged in skyiron (${SKY_NEED} bars): its own look, the same power.` : `A piece in skyiron takes ${SKY_NEED} bars: its own look, the same power.`, DIM]],
    {btn: inSky ? 'SKYIRON: ON' : 'USE SKYIRON', bw: 70,      /* (a choice, not a state word: the owner, 14 Dec) */ fn: () => { if (sky < SKY_NEED){ say(h, `A skyiron piece takes ${SKY_NEED} bars; the forge has ${sky}.`); return; } h.modal.sky = !h.modal.sky; }, col: sky >= SKY_NEED ? GOLD : FAINT, tip: 'skyiron'}));
  for (const id of F.masters){ const M = MASTERS[id]; if (!M) continue;
    B.push(head(h, g, x, w, M.name.toUpperCase(), 'master:' + id));
    if (!M.slots.length){ B.push(h.tb(g, 'A gemcutter makes no pieces of their own.', x + 10, w - 20, FAINT, 4)); continue; }
    const busy = commissionsOut(G).find(c => c.master === id);
    if (busy){ B.push(h.tb(g, `At work: ${slotWord(busy.slot)} for ${busy.hero}, ${dayWord(Math.max(0, (busy.until - (G.clock || 0))/1800))} to go.`, x + 10, w - 20, CREAM, 4)); continue; }
    const cands = []; for (const [nm, hh] of Object.entries(G.heroes)) for (const s of M.slots){ const gain = commGain(G, nm, s); if (gain > 0) cands.push({nm, s, gain: gain + (Cm.includes(nm) ? .001 : 0)}); }
    cands.sort((a, b) => b.gain - a.gain);
    if (!cands.length) B.push(h.tb(g, 'Nobody would gain from a piece of theirs now.', x + 10, w - 20, FAINT, 4));
    for (const c of cands.slice(0, 3)){ const cost = commCost(G, G.heroes[c.nm], c.s), tot = cost.gold + cost.buy;
      B.push(card(h, g, x, w, [[`${c.nm}: ${slotWord(c.s)}`, CREAM], [`About ${Math.round(c.gain*100)}% better  ·  ${n(tot)} gold  ·  ${cost.days} days${cost.buy ? '  ·  with materials sent for' : ''}`, DIM]],
        {btn: 'ORDER', bw: 60, fn: () => { const why = orderCommission(G, id, c.nm, c.s, 'you', inSky); if (why) say(h, why); else { if (inSky) h.modal.sky = false; save(h); say(h, `${M.name} takes the commission${inSky ? ', to be forged in skyiron' : ''}.`); } }, col: G.gold >= tot ? GOLD : FAINT, tip: 'tre:commission'})); } }
  if (!F.masters.length) B.push(h.tb(g, 'No master works the forge yet. Masters pass through Greywater now and then, or share a fire with the Company on the road.', x + 10, w - 20, FAINT, 4));
  const done = fixComm(G).filter(c => c.done).slice(-3).reverse(); if (done.length){ B.push(head(h, g, x, w, 'MADE')); for (const c of done) B.push(h.tb(g, `${onDay(c.done, G)}: ${slotWord(c.slot)} for ${c.hero}, by ${(MASTERS[c.master] || {name: 'a master'}).name}.`, x + 10, w - 20, FAINT, 2)); }
  h.pagedBlocks(g, 'commission', keep(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
