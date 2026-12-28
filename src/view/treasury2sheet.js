/* The Treasury sheet's Treasury II parts (iq-m5-046), each a list of blocks for its tab (view/treasurysheet.js):
   WORLD   villageBlocks (W3), roadBlocks (W4), monumentBlocks (F2) and statueCard (a town's WORKS sheet);
   COMPANY wishBlocks (C4), trainerBlocks (C3), squireBlocks (C5);
   HOLDINGS wingBlocks (H1), estateBlocks (H3), liveryBlocks (H4);
   POWER   patronBlocks (P1), scholarBlocks (K1), ventureBlocks (K4).
   Each says what an item is for, what it costs and what is under way, with a button where the player can act. Nothing
   here changes the guild except through the sim's own calls, each of which books its gold. Text wraps; nothing is cut. */
import { seatView } from './seatview.js';
import { hallStage } from '../sim/hallstage.js';
import { workBack } from '../sim/takeback.js';      // a choice taken back (439)
import { undoBlocks, HALF_DAY } from './takeback.js';
import { onDay, dateWord } from '../sim/calendar.js';
import { text as T, textWidth } from '../gfx/font.js';
import { nine } from '../gfx/draw.js';
import { placeById } from '../sim/world.js';
import { dayNo, siteById, roman, rankIndex } from '../sim/realm.js';
import { treOpen, TRE_ITEMS, RANK_WORD } from '../sim/treasury.js';
import { CREAM, DIM, FAINT, GOLD, GREEN, ORANGE, n, cap, say, save, btn, head, card, hourNow, daysLeft, dayWord, act, locked } from './trecards.js';
import { villageSpots, villageNames, villageCost, foundVillage, whyNotVillage, guildVillages, fixVillages, STAGE_WORD, VILLAGE_TUNE, ENDOW, endowNext, endowCost, whyNotEndow, endowVillage } from '../sim/villages.js';
import { usedStretches, stretchName, roadOffers, roadCost, roadDays, fundRoad, whyNotRoad, roadBusy, fixRoads, innDaily, ROAD_KINDS } from '../sim/roads.js';
import { monumentPlaces, fundMonument, whyNotMonument, statueOf, memorialCost, fundMemorial, whyNotMemorial, memorialState, monumentCost, monumentDays, MONUMENT_TUNE } from '../sim/monuments.js';
import { openWishes, grantWish, wishText, fixWishes } from '../sim/wishes.js';
import { TRAINERS, trainerCost, trainerNow, hireTrainer, whyNotTrainer, learners, campPupils } from '../sim/trainers.js';
import { squireLine, takeSquire, whyNotSquire, squireWage } from '../sim/squires.js';
import { WINGS, WING_ORDER, wingCost, wingDaily, buildWing, whyNotWing, fixWings } from '../sim/wings.js';
import { ESTATES, estatePlaces, estateCost, estateWage, buyEstate, whyNotEstate, fixEstates, estateLine } from '../sim/estates.js';
import { seenLine } from '../sim/colours.js';
import { liveryList, LIVERY, DECOR, DECOR_ORDER, guildCols, liveryName, coloursCost, setColours, whyNotColours, decorCost, buyDecor, whyNotDecor, decorOn, fixLivery, LIVERY_TUNE } from '../sim/livery.js';
import { HOUSES, REP_TIERS, repTier, TITLES, PATRON, patronage, patronOpen, fixHouses } from '../sim/houses.js';
import { patronCost, whyNotPatronAct, doPatron, nextHost } from '../sim/treasuryhub.js';
import { FAMILIES } from '../sim/monsters.js';
import { studyCost, studyDays, studyGain, whyNotStudy, orderStudy, surveyCost, whyNotSurvey, orderSurvey, surveySites, surveyOn } from '../sim/scholars.js';
import { fixTreasury as _ft } from '../sim/treasury.js';
import { ventureRoutes, venturesOut, shareOf, backVenture, whyNotVenture, fixVentures, VENTURE_TUNE } from '../sim/ventures.js';
import { fixCompany } from '../sim/company.js';
import { fixSeat, SEAT_SITES, NEW_SEAT, SEAT, moveLine, moveWhy, moveCost, siteHours, beginMove } from '../sim/newseat.js';      // Moving the Seat

const rk = item => RANK_WORD[TRE_ITEMS[item].rank] || 'C';
const nm = id => id === 'town' ? 'Greywater' : (placeById(id) || {name: 'a place'}).name;
const col = (G, cost, why) => !why && (G.gold || 0) >= cost ? GOLD : FAINT;

/* ---------------------------------------------------------------- W3 found a village */
export function villageBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'FOUND A VILLAGE', 'tre:village')];
  if (!treOpen(G, 'village')) return B.concat([locked(h, g, x, w, rk('village'))]);
  for (const p of guildVillages(G)){ const st = p.stage || 0, next = st < 2 ? p.grows[st] - dayNo(G) : 0;
    // grown, it can be endowed with late gold (round 6): what it has had, and the next gift with its price
    const got = ENDOW.filter(e => (p.endow || []).includes(e[0])).map(e => e[3].replace(/ with .*| on .*| for .*| beside .*| behind .*/, '')), nx = st >= 2 ? endowNext(p) : null, why = st >= 2 ? whyNotEndow(G, p.id) : 'grow', c = st >= 2 ? endowCost(G, p) : 0;
    const said = st < 2 ? `${st ? 'Grown' : 'A village'} in about ${Math.max(1, next)} day${next === 1 ? '' : 's'}.` : `An inn, a tavern, a smithy, a market and a chapel round the green${got.length ? `; endowed with ${got.length > 1 ? got.slice(0, -1).join(', ') + ' and ' + got[got.length - 1] : got[0]}` : ''}.`;
    const lines = [[`${p.name}: ${STAGE_WORD[st].toLowerCase()}`, CREAM], [said, DIM]]; if (st >= 2 && why !== 'It has all it needs for now.') lines.push([`Endow it: ${nx ? nx[3] : 'the season\'s purse, for alms, a schoolmaster and the green'}, ${n(c)} gold.`, DIM]);
    B.push(card(h, g, x, w, lines, Object.assign({bar: st < 2 ? 1 - next/(st ? VILLAGE_TUNE.grown - VILLAGE_TUNE.camp : VILLAGE_TUNE.camp) : null, tip: 'place:' + p.id},
      st >= 2 && why !== 'It has all it needs for now.' ? {btn: 'ENDOW', bw: 60, fn: act(h, () => endowVillage(G, p.id, 'you'), `${p.name} is endowed.`), col: col(G, c, why), why} : {}))); }
  for (const v of fixVillages(G).filter(q => !q.made)) B.push(card(h, g, x, w, [[`Settlers on the road to ${v.name}`, CREAM], [`They arrive in about ${Math.max(1, Math.round(v.arrive - hourNow(G)))} hours.`, DIM]], {tip: 'tre:village'}));
  if (fixVillages(G).length >= VILLAGE_TUNE.max){ B.push(h.tb(g, 'The guild has founded all the villages it may.', x + 10, w - 20, FAINT, 4)); return B; }
  const m = h.modal, names = villageNames(G), name = names[(m.vname || 0) % Math.max(1, names.length)], cost = villageCost(G);
  B.push(card(h, g, x, w, [[`Name: ${name}`, CREAM], [`${n(cost)} gold. Settlers come in a day or two, camp for a fortnight, then build.`, DIM]], {btn: 'NAME', bw: 56, fn: () => { m.vname = (m.vname || 0) + 1; }, col: GOLD}));
  villageSpots(G).forEach((s, k) => { const why = whyNotVillage(G, k);
    B.push(card(h, g, x, w, [[cap(s.where), CREAM]], {btn: 'FOUND', bw: 60, fn: act(h, () => foundVillage(G, k, name, 'you'), `${name} is founded: the settlers set out.`), col: col(G, cost, why), why, tip: 'tre:village'})); });
  return B;
}
/* ---------------------------------------------------------------- W4 roads, bridges and waystations */
export function roadBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'ROADS', 'tre:roads')];
  if (!treOpen(G, 'roads')) return B.concat([locked(h, g, x, w, rk('roads'))]);
  const R = fixRoads(G), done = []; for (const [id, r] of Object.entries(R)) for (const k of ['pave', 'bridge', 'inn']) if (r[k]) done.push([id, k, r[k]]);
  for (const [id, k, q] of done.filter(d => d[2].done == null)){ const s = usedStretches(G).find(z => z.id === id) || {id, a: id.split('|')[0], b: id.split('|')[1]};
    B.push(card(h, g, x, w, [[`${ROAD_KINDS[k]} on ${stretchName(s)}`, CREAM], [`${dayWord(daysLeft(G, q.until))} to go`, DIM]], {bar: (hourNow(G) - q.start)/Math.max(1, q.until - q.start), tip: 'tre:roads'}), ...undoBlocks(h, g, x, w, 'ROAD WORK PAID FOR', workBack(G, 'road', id, k), 'The road work is called off.')); }
  const fin = done.filter(d => d[2].done != null); if (fin.length) B.push(h.tb(g, `Done: ${fin.length} piece${fin.length === 1 ? '' : 's'} of road work (${['pave', 'bridge', 'inn'].map(k => [k, fin.filter(d => d[1] === k).length]).filter(q => q[1]).map(([k, c]) => `${c} ${k === 'pave' ? 'paved' : k === 'bridge' ? `bridge${c > 1 ? 's' : ''}` : `waystation${c > 1 ? 's' : ''}`}`).join(', ')}).`, x + 10, w - 20, GREEN, 4));
  const list = usedStretches(G).filter(s => !roadBusy(G, s.id) && roadOffers(G, s).length).slice(0, 6);
  if (!list.length) B.push(h.tb(g, 'Nothing more to do on the roads the guild uses.', x + 10, w - 20, FAINT, 4));
  for (const s of list){ const ks = roadOffers(G, s), lines = [[cap(stretchName(s)), CREAM], [ks.map(k => `${k === 'pave' ? 'Paving' : k === 'bridge' ? `A bridge over ${s.river.name}` : 'A waystation'} ${n(roadCost(G, s, k))}`).join('  ·  '), DIM]];
    B.push(card(h, g, x, w, lines, {btns: ks.map(k => [k === 'pave' ? 'PAVE' : k === 'bridge' ? 'BRIDGE' : 'INN', act(h, () => fundRoad(G, s.id, k, 'you'), `${ROAD_KINDS[k]}: paid. The masons start today.`), col(G, roadCost(G, s, k), whyNotRoad(G, s.id, k))]), why: ks.map(k => whyNotRoad(G, s.id, k)), bw: 60, back: HALF_DAY, tip: 'tre:roads'})); }
  return B;
}
/* ---------------------------------------------------------------- F2 monuments */
export function monumentBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'MONUMENTS', 'tre:monument')];
  if (!treOpen(G, 'monument')) return B.concat([locked(h, g, x, w, rk('monument'))]);
  const ms = memorialState(G), M = (_ft(G) || {}).memorial;
  if (M) B.push(...undoBlocks(h, g, x, w, 'MEMORIAL PAID FOR', workBack(G, 'memorial'), 'The memorial is called off.'), card(h, g, x, w, [['The founders\' memorial', CREAM], [ms === 'built' ? 'Stands in the Guild Quarter\'s square.' : ms === 'raising' ? `${dayWord(daysLeft(G, M.until))} of the masons' work to go.` : 'The masons are on their way.', DIM]], ms === 'raising' ? {bar: (hourNow(G) - M.start)/Math.max(1, M.until - M.start)} : {}));
  else { const c = memorialCost(G); B.push(card(h, g, x, w, [['The founders\' memorial', CREAM], [`The Company in stone in the Guild Quarter's square: ${n(c)} gold, ${MONUMENT_TUNE.memorial.days} days.`, DIM]], {btn: 'RAISE', bw: 60, fn: act(h, () => fundMemorial(G, 'you'), 'The masons start on the memorial.'), col: col(G, c, whyNotMemorial(G)), why: whyNotMemorial(G), back: HALF_DAY})); }
  for (const [pl, L] of Object.entries(G.realm.works || {})) for (const q of L) if (q.kind === 'monument'){ const P = placeById(pl); if (!P) continue;
    B.push(card(h, g, x, w, [[`The statue in ${P.name}`, CREAM], [q.done != null ? 'Unveiled.' : hourNow(G) < (q.begin || 0) ? 'The letter of credit is on its way.' : `${dayWord(daysLeft(G, q.until))} to go.`, DIM]], q.done == null && hourNow(G) >= (q.begin || 0) ? {bar: (hourNow(G) - q.begin)/Math.max(1, q.until - q.begin), tip: 'tre:monument'} : {tip: 'tre:monument'}), ...undoBlocks(h, g, x, w, 'STATUE PAID FOR', workBack(G, 'monument', pl, q), 'The statue is called off.')); }
  const P = monumentPlaces(G); if (!P.length) B.push(h.tb(g, 'No town the Company saved is waiting for its statue.', x + 10, w - 20, FAINT, 4));
  for (const q of P) B.push(card(h, g, x, w, [[`A statue in ${nm(q.place)}`, CREAM], [`${n(q.cost)} gold, ${q.days} days. ${q.why}`, DIM]], {btn: 'RAISE', bw: 60, fn: act(h, () => fundMonument(G, q.place, 'you'), 'The masons are paid.'), col: col(G, q.cost, whyNotMonument(G, q.place)), why: whyNotMonument(G, q.place), back: HALF_DAY, tip: 'place:' + q.place}));
  return B;
}
/* a town's WORKS sheet: its statue, or why it may have one */
export function statueCard(h, g, x, w, place){
  const G = h.guild, s = statueOf(G, place), P = monumentPlaces(G).find(q => q.place === place); if (!s && !P) return [];
  const B = [head(h, g, x, w, 'THE GUILD\'S STATUE', 'tre:monument')];
  if (s) B.push(card(h, g, x, w, [[s.done != null ? 'The Company stands in stone in the square.' : `Being carved: ${dayWord(daysLeft(G, s.until))} to go.`, CREAM]], {}), ...undoBlocks(h, g, x, w, 'STATUE PAID FOR', workBack(G, 'monument', place, s), 'The statue is called off.'));
  else B.push(card(h, g, x, w, [['A statue of the Company', CREAM], [`${n(P.cost)} gold, ${P.days} days. ${P.why}`, DIM]], {btn: 'RAISE', bw: 60, fn: act(h, () => fundMonument(G, place, 'you'), 'The masons are paid.'), col: col(G, P.cost, whyNotMonument(G, place)), why: whyNotMonument(G, place), back: HALF_DAY}));
  return B;
}
/* ---------------------------------------------------------------- C4 wishes */
export function wishBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'WISHES', 'tre:wish')];
  if (!treOpen(G, 'wish')) return B.concat([locked(h, g, x, w, rk('wish'))]);
  const open = openWishes(G); if (!open.length) B.push(h.tb(g, 'Nobody has asked for anything lately. Heroes ask now and then.', x + 10, w - 20, FAINT, 4));
  for (const q of open){ const left = q.until - dayNo(G);
    B.push(card(h, g, x, w, [[`${q.hero}: ${wishText(G, q)}`, CREAM], [`${n(q.cost)} gold  ·  waits ${left} more day${left === 1 ? '' : 's'}`, DIM]], {btn: 'GRANT', bw: 60, fn: act(h, () => grantWish(G, q.id, 'you'), `${q.hero}'s wish is granted.`), col: col(G, q.cost), tip: 'tre:wish'})); }
  const got = fixWishes(G).filter(q => q.state === 'granted').slice(-2).reverse(); for (const q of got) B.push(h.tb(g, `Granted on ${onDay(q.day, G)}: ${q.hero}, ${wishText(G, q)}.`, x + 10, w - 20, GREEN, 2));
  return B;
}
/* ---------------------------------------------------------------- C3 trainers */
export function trainerBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'TRAINERS', 'tre:trainer')];
  if (!treOpen(G, 'trainer')) return B.concat([locked(h, g, x, w, rk('trainer'))]);
  const now = trainerNow(G);
  if (now){ B.push(card(h, g, x, w, [[`${now.who}, ${TRAINERS[now.kind].name}`, CREAM], [hourNow(G) < now.from ? (now.at ? 'On the road to the forward camp.' : 'Arrives in the morning.') : `${now.at ? 'At the forward camp for up to' : 'At the hall for'} ${dayWord(daysLeft(G, now.until))}${now.at ? '' : ' more'}. ${now.taught.length ? `Lessons so far: ${now.taught.join(', ')}.` : now.at ? 'No lessons yet: the Company learns as it rests at the camp.' : 'No lessons yet: heroes of the calling must be home a day.'}`, DIM]], {bar: Math.max(0, (hourNow(G) - now.from)/Math.max(1, now.until - now.from)), tip: 'tre:trainer'})); return B; }
  const cost = trainerCost(G);
  for (const cls of Object.keys(TRAINERS)){ const L = learners(G, cls), why = whyNotTrainer(G, cls), P = campPupils(G, cls), H = L.filter(q => !P.includes(q));
    B.push(card(h, g, x, w, [[`${cap(TRAINERS[cls].name)}  ·  ${n(cost)} gold a week`, CREAM], [P.length ? `${H.length ? `Would teach ${H.join(', ')}, if home a day that week, then ${P.join(', ')}` : `Would teach ${P.join(', ')}`} at the forward camp.` : L.length ? `Would teach ${L.join(', ')}, if home a day that week.` : `No ${cls} has a lesson left to take.`, DIM]], {btn: 'HIRE', bw: 56, fn: act(h, () => hireTrainer(G, cls, 'you'), () => (trainerNow(G) || {}).at ? 'The trainer rides out to the forward camp.' : 'The trainer comes in the morning.'), col: col(G, cost, why), why, tip: 'tre:trainer'})); }
  return B;
}
/* ---------------------------------------------------------------- C5 squires */
export function squireBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'SQUIRES', 'tre:squire')];
  if (!treOpen(G, 'squire')) return B.concat([locked(h, g, x, w, rk('squire'))]);
  const wage = squireWage(G);
  for (const nmH of fixCompany(G).members.filter(q => G.heroes[q])){ const hh = G.heroes[nmH];
    if (hh.squire) B.push(card(h, g, x, w, [[`${nmH}'s squire`, CREAM], [squireLine(G, nmH), DIM]], {tip: 'tre:squire'}));
    else B.push(card(h, g, x, w, [[`${nmH} has no squire`, CREAM], [`${n(wage)} gold a day; binds wounds and joins the guild in time.`, DIM]], {btn: 'TAKE', bw: 56, fn: act(h, () => takeSquire(G, nmH, 'you'), `${nmH} takes a squire.`), col: col(G, 7*wage, whyNotSquire(G, nmH)), why: whyNotSquire(G, nmH), tip: 'tre:squire'})); }
  for (const [nmH, hh] of Object.entries(G.heroes)) if (hh.squire && !fixCompany(G).members.includes(nmH)) B.push(h.tb(g, `${nmH}'s squire: ${squireLine(G, nmH)}`, x + 10, w - 20, DIM, 2));
  return B;
}
/* ---------------------------------------------------------------- H1 wings */
export function wingBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'WINGS', 'tre:wings')];
  if (!treOpen(G, 'wings')) return B.concat([locked(h, g, x, w, rk('wings'))]);
  const W = fixWings(G);
  for (const id of WING_ORDER){ const q = W[id], Wg = WINGS[id];
    if (q) B.push(card(h, g, x, w, [[`${Wg.name}: ${q.done != null ? (q.shut ? 'shut until its keep is paid' : 'standing') : `${dayWord(daysLeft(G, q.until))} to go`}`, q.shut ? ORANGE : CREAM], [Wg.gives, DIM], [`Its keep: ${n(wingDaily(G, id))} gold a day.`, DIM]], q.done == null ? {bar: (hourNow(G) - q.start)/Math.max(1, q.until - q.start), tip: 'tre:wings'} : {tip: 'tre:wings'}), ...undoBlocks(h, g, x, w, 'NEW WING PAID FOR', workBack(G, 'wing', id), 'The wing is called off.'));
    else { const c = wingCost(G, id), why = whyNotWing(G, id); B.push(card(h, g, x, w, [[Wg.name, CREAM], [`${n(c)} gold and ${Wg.days} days to raise; ${n(wingDaily(G, id))} a day to keep.`, DIM], [Wg.gives, DIM], ...(why && why !== 'Not enough gold.' && why.startsWith('The grounds') ? [[why, FAINT]] : [])], {back: HALF_DAY, btn: 'BUILD', bw: 60, fn: act(h, () => buildWing(G, id, 'you'), 'The builders raise the scaffolding.'), col: col(G, c, why), tip: 'tre:wings'})); } }
  return B;
}
/* the new seat as the map will show it: the guild's own hall on the meadow, the mountains behind (view/seatview.js) */
const seatPicture = (G, x, w, g) => { const c = seatView(hallStage(G), Math.max(0, rankIndex(G.realm.rank || 'F')), w - 16); return {h: c.height + 6, draw: by => g.drawImage(c, x + 8, by)}; };
/* ---------------------------------------------------------------- Moving the Seat (docs/designs/seat-design.html) */
export function seatBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'MOVE THE SEAT', 'tre:seat')], S = fixSeat(G), cost = moveCost(G);
  if (S && S.site){ B.push(card(h, g, x, w, [[moveLine(G), S.paused ? ORANGE : CREAM], ...Object.entries(S.raised || {}).map(([r, d]) => [`${r.charAt(0).toUpperCase() + r.slice(1)}: raised ${onDay(d, G)}.`, DIM])], S.done == null ? {bar: Math.min(1, S.work/SEAT.days), tip: 'tre:seat'} : {tip: 'tre:seat'}), ...undoBlocks(h, g, x, w, 'MOVE PAID FOR', workBack(G, 'seat'), 'The masons turn back; the hall stays.')); return B; }
  const why = moveWhy(G); if (why){ B.push(h.tb(g, why, x + 10, w - 20, FAINT, 4)); return B; }
  B.push(h.tb(g, `${n(cost)} gold in all: a fifth (${n(Math.round(cost*SEAT.upfront))}) now, the rest each month while the masons work, never below the reserve. About ${SEAT.days} days. Once only; the old Quarter stays the guild's as a chapter house.`, x + 10, w - 20, DIM, 6));
  const s = SEAT_SITES[NEW_SEAT]; B.push(seatPicture(G, x, w, g), card(h, g, x, w, [[s.name, CREAM], [s.words, DIM], [`By road or coach: ${siteHours(G).map(([t, hr]) => `${t} ${hr} h`).join(', ')}.`, FAINT]],
    {btn: 'MOVE', bw: 60, back: HALF_DAY, fn: act(h, () => beginMove(G), `The land ${s.at} is bought; the masons set out.`), col: col(G, Math.round(cost*SEAT.upfront), null), tip: 'tre:seat'}));
  return B; }
/* ---------------------------------------------------------------- H3 estates */
export function estateBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'ESTATES', 'tre:estates')];
  if (!treOpen(G, 'estates')) return B.concat([locked(h, g, x, w, rk('estates'))]);
  const E = fixEstates(G); for (const pl of Object.keys(E)) B.push(card(h, g, x, w, [[estateLine(G, pl), E[pl].shut ? ORANGE : CREAM], [`${n(estateWage(G))} gold a day for its steward.`, DIM]], {tip: 'tre:estates'}));
  if (Object.keys(E).length >= 4){ B.push(h.tb(g, 'The guild keeps four estates: all it may.', x + 10, w - 20, FAINT, 4)); return B; }
  const P = estatePlaces(G); if (!P.length) B.push(h.tb(g, 'No land to be had by the places the Company knows.', x + 10, w - 20, FAINT, 4));
  for (const q of P.slice(0, 4)) for (const k of q.kinds){ const c = estateCost(G, k);
    B.push(card(h, g, x, w, [[`${ESTATES[k].name} by ${nm(q.place)}  ·  ${n(c)} gold`, CREAM], [ESTATES[k].what, DIM]], {btn: 'BUY', bw: 52, fn: act(h, () => buyEstate(G, q.place, k, 'you'), 'The land is the guild\'s.'), col: col(G, c, whyNotEstate(G, q.place, k)), why: whyNotEstate(G, q.place, k), tip: 'tre:estates'})); }
  return B;
}
/* ---------------------------------------------------------------- H4 livery and decor */
export function liveryBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'LIVERY AND DECOR', 'tre:livery', liveryName(G).toUpperCase(), DIM)];
  if (!treOpen(G, 'livery')) return B.concat([locked(h, g, x, w, rk('livery'))]);
  const L = fixLivery(G), cost = coloursCost(G);
  B.push(h.tb(g, L.pend ? `New banners in ${L.pend.name.toLowerCase()} are being sewn: ready in ${dayWord(daysLeft(G, L.pend.ready))}.` : `New colours: ${n(cost)} gold for banners, pennants and tabards, sewn in about ${LIVERY_TUNE.colsDays} days.`, x + 10, w - 20, DIM, 4));
  B.push(h.tb(g, seenLine(G) + ' New colours are a real choice: the realm has to learn them again.', x + 10, w - 20, FAINT, 4, 'colours'));      /* (renown made visible, L1A, iq-m5-345) */
  const per = 4, sw = Math.floor((w - 20 - (per - 1)*6)/per);
  const LV = liveryList(G); for (let row = 0; row < LV.length/per; row++) B.push({h: 30, draw: by => { LV.slice(row*per, row*per + per).forEach((q, i) => { const bx = x + 10 + i*(sw + 6), on = guildCols(G).join() === q.cols.join();
    g.fillStyle = '#252a32'; g.fillRect(bx, by - 2, sw, 26); g.fillStyle = q.cols[0]; g.fillRect(bx + 3, by + 1, sw - 6, 9); g.fillStyle = q.cols[1]; g.fillRect(bx + 3, by + 10, sw - 6, 4);
    if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, by - 1.5, sw - 1, 25); }
    T(g, q.name.split(' and ')[0].toUpperCase(), bx + sw/2, by + 16, on ? GOLD : DIM, 'center');
    h.hits.push({x: bx, y: by - 2, w: sw, h: 26, fn: act(h, () => setColours(G, q.id, 'you'), `New banners in ${q.name.toLowerCase()} are ordered.`), tip: 'tre:livery'}); }); }});
  for (const id of DECOR_ORDER){ const D = DECOR[id], c = decorCost(G, id), q = L.decor[id], why = whyNotDecor(G, id);
    if (q) B.push(card(h, g, x, w, [[D.name, CREAM], [decorOn(G, id) ? 'Up.' : `Being put up: ready in ${dayWord(daysLeft(G, q.ready))}.`, DIM]], {tip: 'tre:livery'}));
    else B.push(card(h, g, x, w, [[`${D.name}  ·  ${n(c)} gold`, CREAM], [D.what, DIM], ...(why && why !== 'Not enough gold.' ? [[why, FAINT]] : [])], {btn: 'BUY', bw: 52, fn: act(h, () => buyDecor(G, id, 'you'), `${D.name}: ordered.`), col: col(G, c, why), tip: 'tre:livery'})); }
  return B;
}
/* ---------------------------------------------------------------- P1 patronage */
export function patronBlocks(h, g, x, w, o){
  const G = h.guild, B = [head(h, g, x, w, 'PATRONAGE', 'tre:patron')], H = fixHouses(G);
  for (const k of Object.keys(HOUSES)){ const hs = HOUSES[k], t = H.titles && H.titles[k] != null;
    if (t){ B.push(card(h, g, x, w, [[`${hs.name}: ${TITLES[k].title}`, GREEN], [TITLES[k].perk, DIM]], {tip: 'tre:patron'})); continue; }
    if (!patronOpen(G, k)){ if (!(o && o.sworn)) B.push(card(h, g, x, w, [[`${hs.name}: ${REP_TIERS[repTier(H.rep[k] || 0)][1]}`, CREAM], ['Patronage opens once the house counts the guild as Sworn.', FAINT]], {tip: 'houses'})); continue; }
    const pts = patronage(G, k), acts = ['gift', 'ball', 'dowry'].filter(a => { const why = whyNotPatronAct(G, k, a); return !why || why === 'Not enough gold.'; });
    B.push(card(h, g, x, w, [[`${hs.name}: patronage ${pts} of ${PATRON.title}`, CREAM], ...acts.map(a => [`${PATRON[a].name}: ${n(patronCost(G, a))} gold.`, DIM]), [`The title: ${TITLES[k].title}.`, DIM]],
      {bar: pts/PATRON.title, btns: acts.map(a => [a === 'gift' ? 'GIFT' : a === 'ball' ? 'BALL' : 'DOWRY', act(h, () => doPatron(G, k, a, 'you'), `${hs.name} thanks the guild.`), col(G, patronCost(G, a))]), bw: 60, tip: 'tre:patron'})); }
  return o && o.sworn && B.length === 1 ? [] : B;
}
/* ---------------------------------------------------------------- K1 scholars and cartographers */
export function scholarBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'SCHOLARS AND CARTOGRAPHERS', 'tre:scholars')];
  if (!treOpen(G, 'scholars')) return B.concat([locked(h, g, x, w, rk('scholars'))]);
  const T0 = _ft(G) || {}, S = T0.studies || {}, cur = Object.entries(S).find(([, q]) => q.done == null);
  if (cur) B.push(card(h, g, x, w, [[`A study of ${FAMILIES[cur[0]].plural}`, CREAM], [`${dayWord(daysLeft(G, cur[1].until))} to go.`, DIM]], {bar: (hourNow(G) - cur[1].start)/Math.max(1, cur[1].until - cur[1].start), tip: 'tre:scholars'}), ...undoBlocks(h, g, x, w, 'STUDY ORDERED', workBack(G, 'study', cur[0]), 'The study is called off.'));
  else { const fams = Object.keys(FAMILIES).filter(f => !FAMILIES[f].epic && studyGain(G, f) > 0).sort((a, b) => ((G.bestiary || {}).kills || {})[b] - ((G.bestiary || {}).kills || {})[a] || (a < b ? -1 : 1)).slice(0, 3);
    for (const f of fams){ const c = studyCost(G, f), why = whyNotStudy(G, f), say2 = why && why !== 'Not enough gold.' ? why : 'Worth ' + studyGain(G, f) + ' of the guild\'s own kills in the Bestiary.'; B.push(card(h, g, x, w, [[`Study the ${FAMILIES[f].plural}`, CREAM], [`${n(c)} gold, ${studyDays(G)} days. ${say2}`, DIM]], {back: HALF_DAY, btn: 'STUDY', bw: 60, fn: act(h, () => orderStudy(G, f, 'you'), 'The scholars set to work.'), col: col(G, c, why), tip: 'tre:scholars'})); } }
  const sv = Object.entries(T0.surveys || {}).filter(([id, q]) => siteById(id) && hourNow(G) < q.until);
  for (const [id, q] of sv){ const d = Math.max(1, Math.round((q.ready - hourNow(G))/24)), st = hourNow(G) < q.ready ? 'surveyed in about ' + d + (d > 1 ? ' days' : ' day') : 'surveyed, good for ' + dayWord(daysLeft(G, q.until));
    B.push(h.tb(g, siteById(id).name + ': ' + st + '.', x + 10, w - 20, surveyOn(G, id) ? GREEN : DIM, 2)); if (hourNow(G) < q.ready) B.push(...undoBlocks(h, g, x, w, 'SURVEY ORDERED', workBack(G, 'survey', id), 'The cartographer is called back.')); }
  const nx = G.realm.next && siteById(G.realm.next), lv = Math.max(...Object.values(G.heroes).map(q => q.lv || 1));
  const may = s => [null, 'Not enough gold.'].includes(whyNotSurvey(G, s.id));
  const sites = [nx, ...surveySites(G).sort((a, b) => Math.abs(a.level - lv) - Math.abs(b.level - lv) || (a.id < b.id ? -1 : 1))].filter((s, i, A) => s && A.indexOf(s) === i && may(s)).slice(0, 3);
  for (const s of sites){ const c = surveyCost(G, s.id); B.push(card(h, g, x, w, [[`Survey ${s.name} (Grade ${roman(s.grade)})`, CREAM], [`${n(c)} gold. ${s === nx ? 'The Company\'s next stop.' : 'For 45 days its first traps are marked.'}`, DIM]], {back: HALF_DAY, btn: 'SURVEY', bw: 64, fn: act(h, () => orderSurvey(G, s.id, 'you'), 'A cartographer sets out.'), col: col(G, c, whyNotSurvey(G, s.id)), tip: 'tre:scholars'})); }
  return B;
}
/* ---------------------------------------------------------------- K4 trade ventures */
export function ventureBlocks(h, g, x, w){
  const G = h.guild, B = [head(h, g, x, w, 'TRADE VENTURES', 'tre:ventures')];
  if (!treOpen(G, 'ventures')) return B.concat([locked(h, g, x, w, rk('ventures'))]);
  for (const v of venturesOut(G)){ const H = hourNow(G); B.push(card(h, g, x, w, [[`${v.mode === 'ship' ? 'A ship\'s cargo' : 'A caravan'} of ${v.goods} to ${nm(v.to)}`, CREAM], [H < v.end ? `On the way: ${dayWord(daysLeft(G, v.end))} to go. A share of ${n(v.stake)}.` : `Trading in ${nm(v.to)}; the proceeds come home ${dayWord(daysLeft(G, v.back)) === 'less than a day' ? 'today' : `in ${dayWord(daysLeft(G, v.back))}`}.`, DIM]], {bar: Math.min(1, (H - v.start)/Math.max(1, v.back - v.start)), tip: 'tre:ventures'})); }
  const last = fixVentures(G).filter(v => v.state === 'done').slice(-2).reverse(); for (const v of last) B.push(h.tb(g, `To ${nm(v.to)}: ${n(v.got || 0)} gold back on a share of ${n(v.stake)}.`, x + 10, w - 20, (v.got || 0) > v.stake ? GREEN : FAINT, 2));
  const s1 = shareOf(G, 'small'), s2 = shareOf(G, 'large');
  ventureRoutes(G).forEach((R, k) => { B.push(card(h, g, x, w, [[`${R.mode === 'ship' ? 'A ship\'s cargo' : 'A caravan'} of ${R.goods}`, CREAM], [`${nm(R.from)} to ${nm(R.to)}, about ${Math.max(1, Math.round(R.hours/24))} day${Math.round(R.hours/24) > 1 ? 's' : ''}. A share of ${n(s1)} or ${n(s2)}, and the broker's 4%.`, DIM]],
    {btns: [[`SMALL`, act(h, () => backVenture(G, k, 'small', 'you'), 'The goods are bought and loaded.'), col(G, s1, whyNotVenture(G, k, 'small'))], ['LARGE', act(h, () => backVenture(G, k, 'large', 'you'), 'The goods are bought and loaded.'), col(G, s2, whyNotVenture(G, k, 'large'))]], why: [whyNotVenture(G, k, 'small'), whyNotVenture(G, k, 'large')], bw: 60, tip: 'tre:ventures'})); });
  return B;
}
