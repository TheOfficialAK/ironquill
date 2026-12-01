/* THE TREASURY made clear (iq-m5-335a; the menus' design signed off 25 Nov, the shared pattern M3 A, the sweep M7): the
   pure part, which the Treasury's tabs (view/treasurysheet.js treasuryTab) draw and the policing reads. Reads only;
   nothing here changes the guild.
   - TRE_TAB_ITEMS: the items on each tab, in the order they are listed;
   - treHead: what matters now on a tab: the gold the Treasury may spend (above the floor the Steward keeps), what the
     Steward funds there by the Purse, and how much is under way, the soonest done named;
   - treItem: one item's state: its works under way (each a row of its own), whether it can be funded now and its one
     fact (the cheapest price, a wage, a share), the rank it opens at, or why there is nothing to fund;
   - treGroups: a tab's rows in groups, UNDER WAY, YOU CAN FUND NOW, OPENS AT RANK X (one group a rank), DONE OR
     NOTHING TO FUND NOW; each row {key (the item), name, right, sub, col ('now' | 'ok' | 'short' | 'rank' | 'none'),
     tip, open (a sheet to open instead of the item's page), bar}. */
import { ritePrice } from '../sim/ascension.js';      // Ascension's rites (R9)
import { placeById } from '../sim/world.js';
import { rankIndex, dayNo, HOUR, DAY } from '../sim/realm.js';
import { TRE_ITEMS, treOpen, RANK_WORD, treFloor, treSurplus, fixTreasury } from '../sim/treasury.js';
import { offers, workName, scorchedPlaces, rebuildCost, letterOf } from '../sim/works.js';
import { chapterRec, chapterFits, chapterCost } from '../sim/chapter.js';
import { MASTERS, fixForge, commissionsOut, slotWord } from '../sim/forge.js';
import { untended, fixScarCare, scarCareCost } from '../sim/town.js';
import { lotsFor, hoursToSale, fixAuction, AUCTION } from '../sim/auction.js';
import { gamesPlaces, gamesCost, whyNotGames, fixGames } from '../sim/games.js';
import { crusadeDays, crusadeDaily, crusadeOn } from '../sim/cult.js';
import { villageSpots, villageCost, whyNotVillage, guildVillages, fixVillages, VILLAGE_TUNE, endowCost, whyNotEndow } from '../sim/villages.js';
import { usedStretches, stretchName, roadOffers, roadCost, roadBusy, fixRoads, ROAD_KINDS } from '../sim/roads.js';
import { monumentPlaces, memorialCost, memorialState } from '../sim/monuments.js';
import { openWishes } from '../sim/wishes.js';
import { TRAINERS, trainerCost, trainerNow, learners } from '../sim/trainers.js';
import { squireWage, whyNotSquire } from '../sim/squires.js';
import { WINGS, WING_ORDER, wingCost, whyNotWing, fixWings } from '../sim/wings.js';
import { fixSeat, SEAT_SITES, SEAT, moveLine, moveOpen, moveWhy, moveCost } from '../sim/newseat.js';      // Moving the Seat
import { estatePlaces, estateCost, fixEstates } from '../sim/estates.js';
import { DECOR, DECOR_ORDER, coloursCost, decorCost, whyNotDecor, decorOn, fixLivery } from '../sim/livery.js';
import { HOUSES, patronOpen, fixHouses } from '../sim/houses.js';
import { patronCost } from '../sim/treasuryhub.js';
import { FAMILIES } from '../sim/monsters.js';
import { studyCost, studyGain, surveySites, surveyCost, whyNotSurvey } from '../sim/scholars.js';
import { ventureRoutes, venturesOut, shareOf } from '../sim/ventures.js';
import { fixCompany } from '../sim/company.js';
import { whole } from '../sim/numfmt.js';

export const TRE_TAB_ITEMS = {world: ['works', 'rebuild', 'village', 'roads', 'monument'], company: ['commission', 'scar', 'wish', 'trainer', 'squire', 'rites'],
  holdings: ['chapter', 'wings', 'estates', 'livery', 'seat'], power: ['patron', 'scholars', 'ventures', 'auction', 'games', 'crusade']};
/* the item whose row opens a sheet of its own (as the old cards' buttons did) */
export const TRE_OPENS = {commission: 'commission', auction: 'auction', games: 'games', crusade: 'houses'};
export const TRE_GROUPS = [['now', 'UNDER WAY', 'treGroup:now'], ['fund', 'YOU CAN FUND NOW', 'treGroup:fund'], ['rank', 'OPENS AT RANK', 'treGroup:rank'], ['done', 'DONE OR NOTHING TO FUND NOW', 'treGroup:done']];

const hourOf = G => G.realm.lastHour != null ? G.realm.lastHour : Math.floor((G.clock || 0)/HOUR);
const daysTo = (G, until) => Math.max(0, (until - hourOf(G))/24);
const dWord = d => d < 1 ? 'UNDER A DAY' : `${Math.ceil(d)} ${Math.ceil(d) === 1 ? 'DAY' : 'DAYS'}`;
const g$ = v => `${whole(v)} G`;
const may = why => !why || /^Not enough gold/.test(why);
const nm = id => id === 'town' ? 'Greywater' : (placeById(id) || {name: 'a place'}).name;
const all = L => L.length <= 1 ? (L[0] || '') : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`;
const list = L => L.length <= 1 ? (L[0] || '') : L.length === 2 ? `${L[0]} and ${L[1]}` : L.length === 3 ? `${L[0]}, ${L[1]} and ${L[2]}` : `${L[0]}, ${L[1]} and ${L.length - 2} more`;
const frac = (G, a, b) => b > a ? Math.max(0, Math.min(1, (hourOf(G) - a)/(b - a))) : 0;
/* the places the Company has stayed in (the works' towns), Greywater always */
export const knownTowns = G => Object.entries((G.life && G.life.places) || {}).filter(([id, rec]) => placeById(id) && !placeById(id).dyn && (rec.visits || 0) > 0).map(([id]) => id).concat(['town']).filter((v, i, a) => a.indexOf(v) === i);
/* the rank an item opens at (null when open from the start) */
export function rankOf(G, k){ if (k === 'auction') return rankIndex(G.realm.rank) < AUCTION.rank ? RANK_WORD[AUCTION.rank] : null; return treOpen(G, k) ? null : RANK_WORD[TRE_ITEMS[k].rank] || 'C'; }

/* one item: {key, name, rank (when shut), now: [rows under way], fund: {right, sub, cost} | null, why (nothing to fund)} */
export function treItem(G, k){
  const I = TRE_ITEMS[k] || {name: k}, out = {key: k, name: I.name, rank: rankOf(G, k), now: [], fund: null, why: ''};
  const run = (name, right, sub, o) => out.now.push(Object.assign({key: k, name, right, sub: sub || '', col: 'now', tip: 'tre:' + k}, o || {}));
  const fund = (right, sub, cost) => { out.fund = {right, sub: sub || '', cost: cost || 0}; };
  if (out.rank) return out;
  const gold = G.gold || 0;
  if (k === 'works' || k === 'rebuild'){
    for (const [pl, L] of Object.entries(G.realm.works || {})) for (const wk of L){ if (wk.done != null || wk.kind === 'chapterhouse' || wk.kind === 'monument') continue;
      if ((wk.kind === 'rebuild') !== (k === 'rebuild')) continue;
      const began = hourOf(G) >= (wk.begin || 0), end = wk.late ? wk.until : wk.due || wk.until;
      run(`${workName(wk.kind)} in ${nm(pl)}`, began ? dWord(daysTo(G, end)) : 'LETTER ON ITS WAY', wk.late ? 'Running late.' : '', {open: {k: 'works', place: pl}, bar: began ? frac(G, wk.begin, end) : null}); }
    if (k === 'works'){ const towns = knownTowns(G).filter(pl => offers(G, pl).length), costs = towns.flatMap(pl => offers(G, pl).map(o => o.cost + letterOf(G, pl).fee));
      if (towns.length) fund(`FROM ${g$(Math.min(...costs))}`, `Offered in ${list(towns.map(nm))}.`, Math.min(...costs));
      else out.why = 'The towns the Company has stayed in have nothing more to build.'; }
    else { const S = scorchedPlaces(G).filter(q => !q.rebuilding), costs = S.map(q => rebuildCost(G, q.place) + letterOf(G, q.place).fee);
      if (S.length) fund(`FROM ${g$(Math.min(...costs))}`, `${list(S.map(q => nm(q.place)))} ${S.length === 1 ? 'is' : 'are'} burned.`, Math.min(...costs));
      else out.why = 'No town the guild knows is burned.'; }
    return out; }
  if (k === 'chapter'){
    const mine = Object.keys(G.realm.chapters || {});
    for (const pl of mine){ const C = chapterRec(G, pl); if (C && !C.opened) run(`A chapter house in ${nm(pl)}`, dWord(daysTo(G, C.ready)), 'Being fitted out.', {open: {k: 'works', place: pl}}); }
    const can = knownTowns(G).filter(pl => !chapterRec(G, pl) && chapterFits(G, pl)), costs = can.map(pl => chapterCost(G, pl) + letterOf(G, pl).fee);
    const open = mine.filter(pl => (chapterRec(G, pl) || {}).opened);
    if (can.length) fund(`FROM ${g$(Math.min(...costs))}`, `To be had in ${list(can.map(nm))}.${open.length ? ` Open in ${list(open.map(nm))}.` : ''}`, Math.min(...costs));
    else out.why = open.length ? `The guild's houses stand in ${list(open.map(nm))}.` : 'A chapter house is bought in a city the Company has stayed in: Highmoor, Saltmere, Cinderhold or Hrimgard.';
    return out; }
  if (k === 'village'){
    for (const v of fixVillages(G).filter(q => !q.made)) run(`Settlers on the road to ${v.name}`, `${Math.max(1, Math.round(v.arrive - hourOf(G)))} H`, '');
    const grown = []; for (const p of guildVillages(G)){ const st = p.stage || 0; if (st < 2) run(`${p.name}: ${st ? 'growing' : 'a camp becoming a village'}`, dWord(Math.max(1, (p.grows[st] || 0) - dayNo(G))), '', {}); else if (may(whyNotEndow(G, p.id))) grown.push(p); }
    const room = fixVillages(G).length < VILLAGE_TUNE.max && villageSpots(G).some((s, i) => may(whyNotVillage(G, i)));
    if (room) fund(g$(villageCost(G)), `A new village by the roads${grown.length ? `, or an endowment for ${list(grown.map(p => p.name))}` : ''}.`, villageCost(G));
    else if (grown.length) fund(`FROM ${g$(Math.min(...grown.map(p => endowCost(G, p))))}`, `An endowment for ${list(grown.map(p => p.name))}.`, Math.min(...grown.map(p => endowCost(G, p))));
    else out.why = fixVillages(G).length >= VILLAGE_TUNE.max ? 'The guild has founded all the villages it may.' : 'No spot for a village this week.';
    return out; }
  if (k === 'roads'){
    for (const [id, r] of Object.entries(fixRoads(G))) for (const kk of ['pave', 'bridge', 'inn']){ const q = r[kk]; if (!q || q.done != null) continue;
      const s = usedStretches(G).find(z => z.id === id) || {id, a: id.split('|')[0], b: id.split('|')[1]};
      run(`${ROAD_KINDS[kk]}: ${stretchName(s)}`, dWord(daysTo(G, q.until)), '', {bar: frac(G, q.start, q.until)}); }
    const L = usedStretches(G).filter(s => !roadBusy(G, s.id) && roadOffers(G, s).length), costs = L.flatMap(s => roadOffers(G, s).map(kk => roadCost(G, s, kk)));
    if (L.length) fund(`FROM ${g$(Math.min(...costs))}`, `Paving, bridges or waystations on ${L.length === 1 ? 'one road' : L.length + ' roads'} the guild uses.`, Math.min(...costs));
    else out.why = 'Nothing more to do on the roads the guild uses.';
    return out; }
  if (k === 'monument'){
    const ms = memorialState(G), M = (fixTreasury(G) || {}).memorial;
    if (M && ms !== 'built') run('The founders\' memorial', ms === 'raising' ? dWord(daysTo(G, M.until)) : 'MASONS COMING', '', {bar: ms === 'raising' ? frac(G, M.start, M.until) : null});
    for (const [pl, L] of Object.entries(G.realm.works || {})) for (const q of L) if (q.kind === 'monument' && q.done == null) run(`The statue in ${nm(pl)}`, hourOf(G) < (q.begin || 0) ? 'LETTER ON ITS WAY' : dWord(daysTo(G, q.until)), '', {open: {k: 'works', place: pl}});
    const P = monumentPlaces(G), c = [].concat(M ? [] : [memorialCost(G)], P.map(q => q.cost));
    if (c.length) fund(`FROM ${g$(Math.min(...c))}`, [M ? '' : 'The founders\' memorial', P.length ? `a statue in ${list(P.map(q => nm(q.place)))}` : ''].filter(Boolean).join(', or ').replace(/^a/, 'A') + '.', Math.min(...c));
    else out.why = 'The memorial stands, and no town the Company saved waits for its statue.';
    return out; }
  if (k === 'commission'){
    const F = fixForge(G), CO = commissionsOut(G);
    for (const c of CO) run(`${(w => w.charAt(0).toUpperCase() + w.slice(1))(String(slotWord(c.slot)))} for ${c.hero}`, dWord(Math.max(0, (c.until - (G.clock || 0))/DAY)), `By ${(MASTERS[c.master] || {name: 'a master'}).name}.`, {open: {k: 'commission'}, bar: Math.max(0, Math.min(1, ((G.clock || 0) - c.start)/Math.max(1, c.until - c.start)))});
    const free = F.masters.filter(id => MASTERS[id] && MASTERS[id].slots.length && !CO.some(c => c.master === id));
    if (free.length) fund(`${free.length} ${free.length === 1 ? 'MASTER' : 'MASTERS'} FREE`, `${list(free.map(id => MASTERS[id].name))} could make a piece.`);
    else out.why = F.masters.length ? 'Every master at the forge is at work.' : 'No master works the forge yet: a commission needs one.';
    return out; }
  if (k === 'scar'){
    for (const q of fixScarCare(G)) run(`${q.hero}: scar care`, `${Math.round(100*(q.got || 0)/Math.max(1, q.need || 1))}%`, q.place === 'hall' ? 'At the hall\'s chapel.' : `At ${nm(q.place)}.`, {bar: (q.got || 0)/Math.max(1, q.need || 1)});
    const S = Object.keys(G.heroes || {}).filter(n => untended(G, n).length && !fixScarCare(G).some(q => q.hero === n));
    if (S.length) fund(g$(scarCareCost(G)), `${list(S)} ${S.length === 1 ? 'carries' : 'carry'} an untended scar.`, scarCareCost(G));
    else out.why = 'Nobody carries an untended scar.';
    return out; }
  if (k === 'rites'){ const O = Object.entries(G.heroes || {}).filter(([, h]) => h.asc && h.asc.rite);      /* Ascension's rites (R9, sim/ascension.js) */
    if (O.length) fund(`FROM ${g$(Math.min(...O.map(([, h]) => ritePrice(G, h.asc.rite.r))))}`, `${list(O.map(([n]) => n))} ${O.length === 1 ? 'is' : 'are'} owed a rite: HOLD THE RITE on their page.`, Math.min(...O.map(([, h]) => ritePrice(G, h.asc.rite.r))));
    else out.why = 'No rite is owed. One is owed each time a hero takes an Ascension rank.';
    return out; }
  if (k === 'wish'){ const O = openWishes(G);
    if (O.length) fund(`FROM ${g$(Math.min(...O.map(q => q.cost)))}`, `${list(O.map(q => q.hero))} ${O.length === 1 ? 'has' : 'have'} asked for something.`, Math.min(...O.map(q => q.cost)));
    else out.why = 'Nobody has asked for anything lately. Heroes ask now and then.';
    return out; }
  if (k === 'trainer'){ const T = trainerNow(G);
    if (T) run(`${T.who}, ${TRAINERS[T.kind].name}`, hourOf(G) < T.from ? 'TOMORROW' : dWord(daysTo(G, T.until)), '', {bar: frac(G, T.from, T.until)});
    else { const C = Object.keys(TRAINERS).filter(c => learners(G, c).length);
      if (C.length) fund(`${g$(trainerCost(G))} A WEEK`, `Lessons left for ${list([...new Set(C.flatMap(c => learners(G, c)))])}.`, trainerCost(G));
      else out.why = 'Nobody has a lesson left that a trainer could give.'; }
    return out; }
  if (k === 'squire'){ const M = fixCompany(G).members.filter(n => G.heroes[n]), none = M.filter(n => may(whyNotSquire(G, n)));
    if (none.length) fund(`${g$(squireWage(G))} A DAY`, `For ${list(none)}.`, 7*squireWage(G));
    else out.why = M.length && M.every(n => G.heroes[n].squire) ? 'Every hero of the Company has a squire.' : 'Nobody of the Company can take a squire now.';
    return out; }
  if (k === 'seat'){ const S = fixSeat(G);      // Moving the Seat (sim/newseat.js)
    if (S && S.site && S.done == null) run(`The new seat ${SEAT_SITES[S.site].at}`, S.convoy ? 'THE CONVOY' : S.paused ? 'PAUSED' : `${Math.round(Math.min(1, S.work/SEAT.days)*100)}%`, moveLine(G), {bar: Math.min(1, S.work/SEAT.days)});
    else if (moveOpen(G)) fund(g$(moveCost(G)), 'Three sites between the old lands and the north. A fifth now, the rest monthly.', Math.round(moveCost(G)*SEAT.upfront));
    else out.why = moveWhy(G) || 'The seat stands where it stands.';
    return out; }
  if (k === 'wings'){ const W = fixWings(G);
    for (const id of WING_ORDER){ const q = W[id]; if (q && q.done == null) run(WINGS[id].name, dWord(daysTo(G, q.until)), '', {bar: frac(G, q.start, q.until)}); }
    const L = WING_ORDER.filter(id => !W[id] && may(whyNotWing(G, id)));
    if (L.length) fund(`FROM ${g$(Math.min(...L.map(id => wingCost(G, id))))}`, `${list(L.map(id => WINGS[id].name))}.`, Math.min(...L.map(id => wingCost(G, id))));
    else out.why = WING_ORDER.every(id => W[id]) ? 'Every wing is raised.' : (whyNotWing(G, WING_ORDER.find(id => !W[id])) || 'No wing can be raised now.');
    return out; }
  if (k === 'estates'){ const E = fixEstates(G), P = Object.keys(E).length >= 4 ? [] : estatePlaces(G), c = P.flatMap(q => q.kinds.map(kk => estateCost(G, kk)));
    if (c.length) fund(`FROM ${g$(Math.min(...c))}`, `Land by ${list(P.map(q => nm(q.place)))}.${Object.keys(E).length ? ` The guild holds ${Object.keys(E).length}.` : ''}`, Math.min(...c));
    else out.why = Object.keys(E).length >= 4 ? 'The guild keeps four estates: all it may.' : 'No land to be had by the places the Company knows.';
    return out; }
  if (k === 'livery'){ const L = fixLivery(G);
    if (L.pend) run(`Banners in ${L.pend.name.toLowerCase()}`, 'BEING SEWN', '');
    for (const id of DECOR_ORDER){ if (L.decor[id] && !decorOn(G, id)) run(DECOR[id].name, 'GOING UP', ''); }
    const D = DECOR_ORDER.filter(id => !L.decor[id] && may(whyNotDecor(G, id)));
    fund(`FROM ${g$(Math.min(coloursCost(G), ...D.map(id => decorCost(G, id))))}`, D.length ? `New colours, or ${list(D.map(id => DECOR[id].name.toLowerCase()))}.` : 'New colours for the banners and tabards.', Math.min(coloursCost(G), ...D.map(id => decorCost(G, id))));
    return out; }
  if (k === 'patron'){ const H = fixHouses(G), L = Object.keys(HOUSES).filter(h => !(H.titles && H.titles[h] != null) && patronOpen(G, h));
    if (L.length) fund(`FROM ${g$(patronCost(G, 'gift'))}`, `A gift, a ball or a dowry for ${list(L.map(h => HOUSES[h].name))}.`, patronCost(G, 'gift'));
    else out.why = Object.keys(HOUSES).some(h => H.titles && H.titles[h] != null) ? 'The guild holds a house\'s title; patronage opens once another house counts it as Sworn.' : 'Patronage opens once a house counts the guild as Sworn.';
    return out; }
  if (k === 'scholars'){ const T0 = fixTreasury(G) || {}, cur = Object.entries(T0.studies || {}).find(([, q]) => q.done == null);
    if (cur) run(`A study of ${FAMILIES[cur[0]].plural}`, dWord(daysTo(G, cur[1].until)), '', {bar: frac(G, cur[1].start, cur[1].until)});
    for (const [id, q] of Object.entries(T0.surveys || {})) if (hourOf(G) < q.ready) run(`A survey`, dWord(daysTo(G, q.ready)), '');
    const fams = cur ? [] : Object.keys(FAMILIES).filter(f => !FAMILIES[f].epic && studyGain(G, f) > 0), sv = surveySites(G).filter(s => may(whyNotSurvey(G, s.id)));
    const c = [...fams.map(f => studyCost(G, f)), ...sv.map(s => surveyCost(G, s.id))];
    if (c.length) fund(`FROM ${g$(Math.min(...c))}`, [fams.length ? 'A study for the Bestiary' : '', sv.length ? 'a survey of a dungeon' : ''].filter(Boolean).join(', or ').replace(/^a/, 'A') + '.', Math.min(...c));
    else out.why = 'Nothing for the scholars to study or survey now.';
    return out; }
  if (k === 'ventures'){
    for (const v of venturesOut(G)) run(`${v.mode === 'ship' ? 'A ship' : 'A caravan'} to ${nm(v.to)}`, hourOf(G) < v.end ? dWord(daysTo(G, v.end)) : 'TRADING', `A share of ${whole(v.stake)} gold.`, {bar: frac(G, v.start, v.back)});
    const R = ventureRoutes(G);
    if (R.length) fund(`FROM ${g$(shareOf(G, 'small'))}`, `${R.length === 1 ? 'One route' : R.length + ' routes'} this week, by ${list([...new Set(R.map(q => nm(q.to)))])}.`, shareOf(G, 'small'));
    else out.why = 'No route for a venture this week.';
    return out; }
  if (k === 'auction'){ const A = fixAuction(G), lots = lotsFor(G), mine = lots.filter(l => A.bids[l.id]), hrs = hoursToSale(G), when = hrs >= 36 ? `${Math.round(hrs/24)} DAYS` : `${Math.max(1, Math.round(hrs))} H`;
    if (mine.length) run(`${mine.length === 1 ? 'A bid' : mine.length + ' bids'} at Highmoor`, `SALE IN ${when}`, '', {open: {k: 'auction'}});
    if (lots.length > mine.length) fund(`SALE IN ${when}`, `${lots.length} ${lots.length === 1 ? 'lot' : 'lots'} this week in Highmoor.`);
    else if (!lots.length) out.why = 'This week\'s lots are not yet announced.';
    return out; }
  if (k === 'games'){ const N = fixGames(G).next;
    if (N) run(`The Games in ${nm(N.place)}`, hourOf(G) < N.start ? `OPEN IN ${dWord(daysTo(G, N.start))}` : 'ON NOW', '', {open: {k: 'games'}});
    const P = N ? [] : gamesPlaces().filter(pl => may(whyNotGames(G, pl)));
    if (P.length) fund(`FROM ${g$(Math.min(...P.map(pl => gamesCost(G, pl) + letterOf(G, pl).fee)))}`, 'Once a season, in a city of your choosing.', Math.min(...P.map(pl => gamesCost(G, pl) + letterOf(G, pl).fee)));
    else if (!N) out.why = whyNotGames(G, gamesPlaces()[0]) || 'The Games cannot be called now.';
    return out; }
  if (k === 'crusade'){ const d = crusadeDaily(G);
    if (crusadeOn(G)) run('The crusade against the Cult', `${whole(crusadeDays(G))} ${crusadeDays(G) === 1 ? "DAY" : "DAYS"} LEFT`, '', {open: {k: 'houses'}, bar: Math.min(1, crusadeDays(G)/28)});
    fund(`${g$(7*d)} A WEEK`, 'Given and followed on NOBLE HOUSES, beside the Cult it fights.', 7*d);
    return out; }
  return out; }

/* a tab's groups: [key, title, tip, [rows]], the empty ones left out; ranks one group each, the lowest first */
export function treGroups(G, tab){
  const items = (TRE_TAB_ITEMS[tab] || []).map(k => treItem(G, k)), gold = G.gold || 0, now = [], fund = [], done = [], ranks = {};
  for (const it of items){ now.push(...it.now);
    if (it.rank){ (ranks[it.rank] = ranks[it.rank] || []).push({key: it.key, name: it.name, right: `RANK ${it.rank}`, sub: '', col: 'rank', tip: 'tre:' + it.key}); continue; }
    if (it.fund){ const short = it.fund.cost > gold; fund.push({key: it.key, name: it.name, right: it.fund.right, sub: it.fund.sub + (short ? ` ${whole(it.fund.cost - gold)} gold short.` : ''), col: short ? 'short' : 'ok', tip: 'tre:' + it.key}); }
    else if (!it.now.length) done.push({key: it.key, name: it.name, right: 'NOTHING NOW', sub: it.why, col: 'none', tip: 'tre:' + it.key}); }
  const out = [];
  if (now.length) out.push(['now', 'UNDER WAY', 'treGroup:now', now]);
  if (fund.length) out.push(['fund', 'YOU CAN FUND NOW', 'treGroup:fund', fund]);
  for (const r of Object.keys(ranks).sort((a, b) => RANK_WORD.indexOf(a) - RANK_WORD.indexOf(b))) out.push(['rank:' + r, `OPENS AT RANK ${r}`, 'treGroup:rank', ranks[r]]);
  if (done.length) out.push(['done', 'DONE OR NOTHING TO FUND NOW', 'treGroup:done', done]);
  return out; }

const PURSE_WORD = {Build: 'Build', Arm: 'Arm', Save: 'Save'};
/* the head of a tab: {title, body} */
export function treHead(G, tab){
  const C = G.charter || {}, p = C.purse || 'Arm', sur = treSurplus(G), floor = treFloor(G);
  const items = tab === 'books' ? Object.values(TRE_TAB_ITEMS).flat() : TRE_TAB_ITEMS[tab] || [], S = items.map(k => treItem(G, k)), now = S.flatMap(s => s.now);
  const title = `${whole(sur)} GOLD TO SPEND · ${now.length ? now.length + ' UNDER WAY' : 'NOTHING UNDER WAY'}`;
  let steward;
  if (C.stewardBuilds === false) steward = 'The Charter keeps the Treasury in your hands: the Steward spends nothing on it.';
  else { const mine = S.filter(s => !s.rank && TRE_ITEMS[s.key] && TRE_ITEMS[s.key].purse === p).map(s => s.name.replace(/^The /, 'the ').replace(/^(?!the )./, c => c.toLowerCase()));
    steward = mine.length ? `By the Purse (${PURSE_WORD[p] || p}) the Steward funds ${all(mine)}, once a day at most, only from the gold above the floor.`
      : `Nothing ${tab === 'books' ? 'in the Treasury' : 'on this tab'} is the Purse's (${PURSE_WORD[p] || p}): what is funded here is your own call.`;
    if (p !== 'Arm' && (tab === 'company' || tab === 'books')) steward += ' By any Purse he grants a hero\'s small wish.'; }
  const soon = now.filter(r => /DAY|H$/.test(r.right) && !/SALE|OPEN|LEFT|BEING|GOING/.test(r.right)).sort((a, b) => dayVal(a.right) - dayVal(b.right))[0];
  const body = `${sur ? `Above the ${whole(floor)} gold the Steward keeps back.` : `Under the ${whole(floor)} gold the Steward keeps back: nothing to spare.`} ${steward}${soon ? ` Soonest done: ${soon.name.replace(/^(A|An|The) /, w => w.toLowerCase())}, ${soon.right.toLowerCase()}.` : ''}`;
  return {title, body}; }
const dayVal = s => /UNDER A DAY/.test(s) ? .5 : /(\d+) H$/.test(s) ? +RegExp.$1/24 : /(\d+) DAY/.test(s) ? +RegExp.$1 : 99;
