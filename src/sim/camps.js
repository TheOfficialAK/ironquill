/* Forward camps (iq-m5-035, the user, 29 Oct): "when the Company stays in a major city or town far from the hall, ask
   the player whether to set up a forward camp (an instance like the hall), or if the Steward decides it is needed, set
   it up and tell the player. A temporary small base with the hall's basics: rest and mending, a small stash, repairs
   from a travelling smith, a messenger to the hall, a place the Company sets out from and comes back to. It costs gold
   to set up and to keep, and packs up when the Company moves on or after a while unused. Distinct from a chapter house
   (a permanent purchase); if a chapter house stands in that city, use it and do not ask."
   One camp at a time, outside the gate of its city on the road home (camp:<place>, a stop the Company can travel to,
   sim/company.js). The Company rests there as at the hall (its run of contracts starts again, the wounded it carries
   are tended), its gear is mended by the camp's smith at a lower price, what it brings out of nearby dungeons waits in
   the camp's small stash (the Company takes the upgrades), and the camp's messenger rides the rest to the hall
   (sim/couriers.js). The player's answer to the camp question is kept on the guild (g.realm.campAsk, the orders log)
   and read by the hourly step, so the hour plays the same however the answer came. Nothing here rolls dice.
   The overlap rule (no overlap with the hall or the Treasury's chapter houses) is the BASES table below: the hall alone
   holds the vault, the forge, the rooms and the raids; a camp is never set where a chapter house stands. */
import { moveHour } from './newseat.js';      // Moving the Seat
import { moveGems } from './gemkeep.js';
import { emberHome } from './phoenixdown.js';      // gems never lost (iq-m5-353)
import { tourneyHour } from './tourney.js';      // the Guild Tourney (iq-m5-344)
import { campShareK } from './allyasks.js';      // a shared forward camp (iq-m5-344)
import { noteRecent } from './recent.js';      // RECENT (iq-m5-334z)
import { whole } from './numfmt.js';
import { stressHour } from './stress.js';
import { ascHour } from './ascension.js';
import { squadOwnDay } from './ownquest.js';
import './climb.js';      // the Unending's climbs on the epic engine (R10, FN-U3)
import { epicHour } from './epic.js';
import { stewardMayFit, keptFrom } from './gear.js';
import { fitGain } from './run.js';      // the Steward fits by the card's numbers (iq-m5-170)
import { placeById, WALK_PX } from './world.js';
import { stepAt } from './places.js';
import { DAY, HOUR, dayNo, siteById, SITES, siteLevel, blocked, pathLen, STEWARD_PICK } from './realm.js';
import { injured } from './hall.js';
import { priceScale } from './town.js';
import { seatHour, fixCompany, pathBetween, legHours, placeName, campPt, placePt } from './company.js';
import { canUse, score, slotFor } from './items.js';
import { campTemper } from './forge.js';
import { campLine } from './camptalk.js';      // a hero's word on the camp (14 Dec)
import { untended, careHere } from './town.js';
import { wantedBy } from './guild.js';
import { keptFor } from './gear.js';
import { PLACES } from './world.js';      // the travelling smith's tempering (12 Dec, camps that matter)
import { spend } from './ledger.js';
import { reserve } from './steward.js';
import { sendMessenger, couriersHour, sendSupplies, couriersOut } from './couriers.js';
import { reconcile } from './ledger.js';
import { pruneSvc } from './services.js';
import { rejoinHour } from './rejoin.js';
import { loansHour } from './loans.js';
import { finderHour } from './finder.js';      // the Party Finder (iq-m5-211)
import { qdHour } from './questdungeons.js';
import { householdHour } from './household.js';
import { chaptersOpen } from './chapter.js';
import { treasuryHour } from './treasuryhub.js';
import { careHour } from './care.js';
import { wearHour } from './wear.js';

/* the tuning: far (hours on foot from the hall) and need (the Steward sets one up without
   asking); setup and daily (gold, by the guild's level like every price, and by the kind of place); packs up after
   idle days unused; a stash of so many pieces; the camp counts as nearer than the hall when the way there is under
   reach of the way home; its smith mends at repair of the usual price; a camp rest is stay hours; a camp's tending
   halves what is left of a wound (mend) */
export const CAMP_TUNE = {far: 12, need: 30, setup: 55, daily: 11, idle: 4, stash: 6, reach: .6, repair: .75, stay: 4, mend: .5, minSetup: 12, minDaily: 3, restK: .75, temper: 1, runs: 3,
  sup: 6, low: 3, load: 6, supShare: .5, outing: 10, sell: 3, pack: 1.5, care: 7};
/* (14 Dec, the user: forward camps last while the Company works their country, and it goes back to them to rest and unload):
   sup days of stores laid in at setting up, low the days left when the guild's carrier sets out from the hall with load more;
   supShare of the daily keep is the stores (paid as a carrier sets out), the rest the hands' wages, so a camp costs what it
   did; outing the hours from the camp within which a trip leaves it standing; sell the pieces nobody can use that send the
   Company to a nearer market rather than the camp */
/* what the camp has given the guild since it went up (the user, 12 Dec: "once this camp is up it should matter and not just
   for fun. ensure it"): kept on the camp (C.gave) as it happens, shown on its card and told in the chronicle when it packs
   up. walk: hours of road saved against working from the hall; rest: hours of rest saved by the camp's fire; mended:
   wounds tended; eased: heroes whose strain the camp let out; fixed: heroes' gear the smith mended; saved: gold saved on
   repairs; tempered: pieces the smith tempered; held: pieces kept in the stash; worn: pieces taken up there; sent: pieces the
   messenger took to the hall; brought: pieces it brought out from the hall */
export const GAVE0 = () => ({walk: 0, rest: 0, mended: 0, eased: [], fixed: 0, saved: 0, tempered: 0, held: 0, worn: 0, sent: 0, brought: 0});
export function campGave(g, k, n){ const C = theCamp(g); if (!C) return; const G = C.gave || (C.gave = GAVE0());
  if (k === 'eased'){ const L = G.eased || (G.eased = []); if (n && !L.includes(n)) L.push(n); return; }
  G[k] = Math.round(((G[k] || 0) + (n == null ? 1 : n))*10)/10; }
/* the camp's gifts in words, the biggest first: ["saved 18 hours of walking", "mended 3 heroes", ...] (its card, the chronicle) */
export function gaveParts(C){ const G = (C && C.gave) || {}, out = [], pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const walk = Math.round(G.walk || 0), rest = Math.round(G.rest || 0);
  if (walk + rest > 0) out.push(walk && rest ? `saved ${pl(walk, 'hour', 'hours')} of walking and ${pl(rest, 'hour', 'hours')} of rest` : walk ? `saved ${pl(walk, 'hour', 'hours')} of walking` : `saved ${pl(rest, 'hour', 'hours')} of rest`);
  if (G.mended) out.push(`dressed ${pl(G.mended, 'wound', 'wounds')}`);
  if ((G.eased || []).length) out.push(`eased the strain of ${pl(G.eased.length, 'hero', 'heroes')}`);
  if (G.fixed || G.tempered){ const a = []; if (G.fixed) a.push(G.fixed === 1 ? 'mended a hero\'s gear' : `mended heroes' gear ${G.fixed} times`); if (G.tempered) a.push(`tempered ${pl(G.tempered, 'piece', 'pieces')}`); out.push(`its smith ${a.join(' and ')}`); }
  if (G.saved) out.push(`saved ${whole(Math.round(G.saved))} gold on repairs`);
  if (G.worn) out.push(`${pl(G.worn, 'upgrade', 'upgrades')} put on at the camp`);
  if (G.sent || G.brought){ const a = []; if (G.sent) a.push(`took ${pl(G.sent, 'piece', 'pieces')} home`); if (G.brought) a.push(`brought ${pl(G.brought, 'piece', 'pieces')} out`); out.push(`its messenger ${a.join(' and ')}`); }
  return out; }
/* a major place: a city or a town that stays (not a village, a fair or a war camp that comes and goes) */
export const CAMP_KINDS = new Set(['capital', 'port', 'mining', 'hold', 'stilt', 'town']);
const KIND_K = {capital: 1.2, port: 1.1, mining: 1, hold: 1.05, stilt: .95, town: .9};
/* what each kind of base offers: the overlap rule, written down once (the policing engine reads it) */
export const BASES = {
  hall: {rest: true, mend: true, stash: 'full', smith: 'forge', messenger: false, vault: true, forge: true, rooms: true, raids: true, recruits: 'tavern'},
  chapter: {rest: true, mend: true, stash: false, smith: false, messenger: true, vault: false, forge: false, rooms: false, raids: false, recruits: false},      // Treasury H2 (iq-m5-036)
  camp: {rest: true, mend: true, stash: 'small', smith: 'repairs', messenger: true, vault: false, forge: false, rooms: false, raids: false, recruits: false}};

export const campId = placeId => 'camp:' + placeId;
export const isCamp = id => typeof id === 'string' && id.startsWith('camp:');
export const campPlace = id => isCamp(id) ? id.slice(5) : null;
/* the chapter house standing in a place (Treasury H2, iq-m5-036, keeps them in g.realm.chapters); null until then */
export const chapterAt = (g, placeId) => ((g && g.realm && g.realm.chapters) || {})[placeId] || null;
/* the camp standing now, or null */
export const theCamp = g => (g && g.realm && g.realm.camp && !g.realm.camp.packed) ? g.realm.camp : null;
export const campStands = (g, id) => { const C = theCamp(g); return !!(C && C.id === id); };
/* how far a place is from the hall: hours on foot along the roads (a measure that does not change with the purse, the
   mounts or the weather) */
export const hoursFromHall = (g, placeId) => Math.round(pathLen(pathBetween('hall', placeId)) / WALK_PX * 10) / 10;
/* what a camp costs here: {setup, daily} */
export function campCost(g, placeId){ const P = placeById(placeId) || {kind: 'town'}, k = (KIND_K[P.kind] || 1) * priceScale(g);
  const fr = stepAt(g, placeId) >= 2 ? .8 : 1;      // among Friends, the town helps: a fifth off the setting up (sim/places.js)
  const sh = campShareK(g);      // a forward camp shared with a SWORN ally: set up free, kept at half (iq-m5-344, sim/allyasks.js)
  if (sh) return {setup: Math.round(Math.max(CAMP_TUNE.minSetup, Math.round(CAMP_TUNE.setup * k * 10 * fr))*sh.setup), daily: Math.max(1, Math.round(Math.max(CAMP_TUNE.minDaily, Math.round(CAMP_TUNE.daily * k * 10))*sh.daily)), shared: true};
  return {setup: Math.max(CAMP_TUNE.minSetup, Math.round(CAMP_TUNE.setup * k * 10 * fr)), daily: Math.max(CAMP_TUNE.minDaily, Math.round(CAMP_TUNE.daily * k * 10))}; }
/* may a camp stand at this place at all (major, far, no chapter house) */
export function campFits(g, placeId){
  const P = placeById(placeId); if (!P || !CAMP_KINDS.has(P.kind) || P.dyn || placeId === 'town') return null;
  if (chapterAt(g, placeId)) return null;
  const h = hoursFromHall(g, placeId); return h >= CAMP_TUNE.far ? {hours: h, P} : null;
}
/* the base nearer than the hall for the Company at `place` (a camp now; a chapter house from iq-m5-036), or null */
export function baseFor(g, place){
  if (place === 'hall') return null;
  // the forward camp, and the guild's own chapter houses (Treasury H2, sim/chapter.js): the nearest that is well nearer than the hall
  const C = theCamp(g), list = (C ? [C.id] : []).concat(chaptersOpen(g)).filter(id => id !== place);
  if (!list.length || (C && place === C.id)) return null;
  const toHall = legHours(g, pathBetween(place, 'hall', g)); let best = null;
  for (const id of list){ const h = legHours(g, pathBetween(place, id, g)); if (h < toHall * CAMP_TUNE.reach && (!best || h < best.h)) best = {id, h}; }
  return best ? best.id : null;
}
/* is a destination in the camp's country (the Company is still working from it)? */
export function nearCamp(g, C, dest){
  if (!dest) return false; if (dest === C.id || dest === C.place) return true;
  const s = siteById(dest); if (!s) return false;
  return legHours(g, pathBetween(C.id, dest, g)) < legHours(g, pathBetween('hall', dest, g)) * CAMP_TUNE.reach;
}
/* work for the Company near a camp (standing, or one that might be set up at placeId): the best site within reach of
   the camp at the party's level (a touch under it, as the Steward likes), or null */
export function campWork(g, lv, placeId){
  const C = placeId ? {id: campId(placeId), place: placeId} : theCamp(g); if (!C) return null;
  const top = lv + ({Bold: 2, Steady: 0, Careful: -2})[(g.charter || {}).temperament || 'Steady'];
  let best = null;
  for (const s of SITES){ if (s.gone || blocked(g, s)) continue; const L = siteLevel(g, s); if (L > top + 1 || L < lv - STEWARD_PICK.below) continue;      /* (the Steward's own rule: never far under the party, realm.js STEWARD_PICK; iq-m5-316) */
    if (!nearCamp(g, C, s.id)) continue; const st = g.realm.sites[s.id] || {};
    const sc = 10 - Math.abs(top - 1 - L)*1.2 + (!st.clears && L >= lv - STEWARD_PICK.below ? 4 : 0) - ((st.quietUntil || 0) > (g.clock || 0) ? 4 : 0) - (st.last && dayNo(g) - st.last < 1 ? 3 : 0);
    if (!best || sc > best.sc || (sc === best.sc && s.id < best.s.id)) best = {s, sc}; }
  return best ? best.s : null;
}
/* the Steward makes use of a camp it has paid for (the user, 12 Dec: the camp should matter): while one stands, its first
   CAMP_TUNE.runs contracts are worked from it before a quest far from it draws the Company away (a quest near it is taken
   as it comes; a Hollow Rift or the player's own pick still goes first). Returns the site, or null */
export function campFirst(g, lv, qsite){ const C = theCamp(g); if (!C || (C.runs || 0) >= CAMP_TUNE.runs) return null;
  if (qsite && nearCamp(g, C, qsite.id)) return null; return campWork(g, lv); }
/* where the Company goes from a dungeon it worked near the camp (14 Dec, the user: "we should always favour going to the FC
   to do whatever and also unload"): back to the camp to rest, mend, be tended and unload; or, when it is the better call, a
   market town nearer than the camp to sell what nobody can use (CAMP_TUNE.sell pieces or more in the pack), or a temple for a
   scar the camp cannot tend (by your Purse, once a week a hero at most). {place, why, say (a hero's line), care (the hero), sell} or null */
const MARKET = ['market', 'armoury', 'forge', 'tradepost'];
export function campReturn(g, from, names){
  const C = theCamp(g); if (!C || from === C.id || from === C.place) return null;
  const toCamp = legHours(g, pathBetween(from, C.id, g)), [fx, fy] = placePt(from) || [0, 0], [cx, cy] = C.pt || placePt(C.id) || [0, 0], reach = Math.hypot(cx - fx, cy - fy)*1.1;
  const nearer = (ok, limit) => { let best = null; for (const P of PLACES){ if (P.dyn || !ok(P)) continue; if (Math.hypot((P.x || 0) - fx, (P.y || 0) - fy) > limit) continue;
    const h = legHours(g, pathBetween(from, P.id, g)); if (h < toCamp && (!best || h < best.h || (h === best.h && P.id < best.P.id))) best = {P, h}; } return best; };
  const pack = (g.company && g.company.pack) || {items: []}, junk = (pack.items || []).filter(it => it.kind !== 'curio' && !wantedBy(g, it) && !keptFor(g, it)).length;
  if (junk >= CAMP_TUNE.sell){ const M = nearer(P => (P.services || []).some(v => MARKET.includes(v)), reach);
    if (M) return {place: M.P.id, why: `for the market in ${M.P.name}, nearer than the forward camp: the pack holds pieces nobody can use, to sell`, say: campLine(g, 'market', names), sell: true}; }
  if ((g.charter || {}).purse !== 'Save'){ const day = dayNo(g), tried = C.careTried || {};      /* (noted by the caller as it goes, never by a look ahead: sim/company.js) */
    const who = (names || []).find(n => untended(g, n).length && !(tried[n] != null && day - tried[n] < CAMP_TUNE.care));
    if (who){ const T0 = nearer(P => careHere(g, P.id), Math.max(reach, Math.hypot(cx - fx, cy - fy)*3));
      if (T0 && T0.h < legHours(g, pathBetween(from, 'hall', g))) return {care: who, place: T0.P.id, why: `for the temple in ${T0.P.name}: ${who.split(' ')[0]}'s scar wants a temple's care, which the camp cannot give`, say: campLine(g, 'care', names.filter(n => n !== who), {who})}; } }
  return {place: C.id, why: 'back to the forward camp to rest, mend and unload', say: campLine(g, 'back', names)};
}
/* the camp's smith mends the Company's gear for less when the contract was worked from the camp (sim/steward.js) */
export function campRepair(g, run){ const C = theCamp(g); if (!C || !run || run.squadName || !run.site) return 1; return nearCamp(g, C, run.site) ? CAMP_TUNE.repair : 1; }
/* what the Company brings out of a dungeon near the camp waits there for it (sim/guild.js settle) */
export function campTakes(g, run){ const C = theCamp(g); return !!(C && run && !run.squadName && run.site && nearCamp(g, C, run.site)); }
export function toCamp(g, it, keepUid){ const C = theCamp(g); if (!C) return; const c = JSON.parse(JSON.stringify(it)); delete c.x; delete c.y; delete c.taken; delete c.stuck; if (!keepUid || !c.uid) c.uid = 'i' + (g.nextItem++); C.stash.push(c); campGave(g, 'held'); }

const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const money = n => whole(n);
/* the player's choices, kept on the guild in the order they were made (the camp question, couriers sent) */
export function order(g, o){ const R = g.realm, L = R.orders || (R.orders = []); L.push(Object.assign({at: g.clock || 0}, o)); if (L.length > 60) L.splice(0, L.length - 60); }

/* the player answers the camp question (the card in the town, the realm and the hall) */
export function answerCamp(g, yes){
  const A = g.realm.campAsk; if (!A || A.answer) return false;
  A.answer = yes ? 'yes' : 'no'; order(g, {k: 'camp', place: A.place, yes: !!yes});
  { const P = placeById(A.place), c = A.cost || {setup: 0, daily: 0}; noteRecent(g, {k: 'camp', key: 'camp:' + A.place + ':' + Math.round(A.stay || 0), title: `A forward camp at ${P ? P.name : 'the town'}?`,
    text: `The Company was staying in ${P ? P.name : 'a town'}, ${A.hours} hours' walk from the hall. A camp outside the gate would cost ${whole(c.setup)} gold to set up and ${whole(c.daily)} a day.`, ans: yes ? 'SET UP CAMP' : 'NOT NOW', by: 'you', no: !yes, ref: {place: A.place, stay: A.stay}}); }      /* RECENT (iq-m5-334z) */
  return true;
}
/* set a camp up at a place (the player's yes, or the Steward's call) */
function setUp(g, placeId, by){
  const c = campCost(g, placeId), P = placeById(placeId), old = theCamp(g);
  if (g.gold < c.setup) return false;
  if (old) packUp(g, `the Company has moved its camp to ${P.name}`, 'moved');
  spend(g, c.setup, 'couriers');
  g.realm.camp = {id: campId(placeId), place: placeId, at: g.clock || 0, last: g.clock || 0, paidDay: dayNo(g), setup: c.setup, daily: c.daily, stash: [], by, pt: campPt(placeId), msgDay: dayNo(g), gave: GAVE0(), sup: CAMP_TUNE.sup, haul: HAUL0()};
  const hrs = Math.round(hoursFromHall(g, placeId));
  feed(g, by === 'steward' ? `The Steward has set up a forward camp outside ${P.name}, ${hrs} hours' walk from the hall: ${money(c.setup)} gold, then ${money(c.daily)} a day. The Company can rest there instead of the long road home.`
    : `A forward camp goes up outside ${P.name}, as you asked: ${money(c.setup)} gold, then ${money(c.daily)} a day.`, {good: true});
  g.realm.campNote = {at: g.clock || 0, text: by === 'steward' ? `The Steward set up a forward camp outside ${P.name}.` : `The forward camp outside ${P.name} is up.`};
  return true;
}
/* strike the camp: its stash rides to the hall with the messenger */
export function packUp(g, why, kind){
  const C = theCamp(g); if (!C) return;
  { const H = takeHaul(C); if (C.stash.length || H) sendMessenger(g, C, C.stash.splice(0), 'the camp\'s last loads', H); }
  C.packed = true; C.packedAt = g.clock || 0; const P = placeById(C.place), parts = gaveParts(C), days = Math.max(1, Math.round(((g.clock || 0) - (C.at || 0))/DAY));
  feed(g, `The forward camp outside ${P ? P.name : 'the city'} packs up: ${why}.${parts.length ? ` What it gave in ${days === 1 ? 'its one day' : 'its ' + days + ' days'}: ${parts.join('; ')}, all for ${whole(Math.round((C.setup || 0) + (C.daily || 0)*days))} gold.` : ''}`, parts.length ? {good: true} : undefined);
  g.realm.camp = null; g.realm.lastCamp = {place: C.place, at: C.at, packedAt: C.packedAt, why, gave: C.gave || null};
  if (kind){ const T = g.realm.trip, L = campLine(g, kind, (T && T.party) || ((g.company || {}).members) || []); if (L) feed(g, L.text, {talk: true}); }      // a hero says so (14 Dec)
}
/* what the Company unloads at the camp beyond its gear (gems, relics, curios, sacks of materials), waiting for the carrier */
export const HAUL0 = () => ({gems: [], relics: [], curios: [], mats: {}});
export const haulSize = C => { const H = (C && C.haul) || HAUL0(); return H.gems.length + H.relics.length + H.curios.length + (Object.values(H.mats).some(v => v > 0) ? 1 : 0); };
const haulCount = H => H.gems.length + H.relics.length + H.curios.length;
function takeHaul(C){ if (!haulSize(C)) return null; const H = C.haul; C.haul = HAUL0(); return H; }

/* ---------------------------------------------------------------- the hour */
export function campHour(g){
  const R = g.realm; if (!R) return; const T = R.trip, C = theCamp(g), day = dayNo(g);
  if (C){
    // the Company working from it keeps it in use
    const atIt = T && T.phase === 'home' && (T.place === C.id || T.place === C.place);
    const working = T && ((T.phase === 'out' && nearCamp(g, C, T.kind === 'move' ? T.dest : T.site)) || (T.phase === 'delve' && nearCamp(g, C, T.site)) || (T.phase === 'home' && nearCamp(g, C, T.place)));
    if (atIt || working) C.last = g.clock || 0;
    if (T && T.phase === 'delve' && !T.campRun && nearCamp(g, C, T.site)){ T.campRun = true; C.runs = (C.runs || 0) + 1; }      // a contract worked from it (campFirst)
    // the road saved: setting out from the camp to work near it, against setting out from the hall
    if (T && T.phase === 'out' && T.from === C.id && !T.campW && T.kind !== 'move' && T.site && working){ T.campW = true;
      campGave(g, 'walk', Math.max(0, legHours(g, pathBetween('hall', T.site, g)) - legHours(g, pathBetween(C.id, T.site, g)))); }
    // leaving its country (14 Dec, the user: a camp lasts while the Company works the region): set out for the hall, or for
    // somewhere the camp does not serve and more than an outing's hours from it (a feast, an errand or a market close by
    // leaves it standing; the idle rule below strikes it if the Company stays away)
    if (T && T.phase === 'out' && T.start >= C.at && !working && !T.campOk){ const away = T.kind === 'move' ? T.dest : T.site;
      const home = T.kind === 'move' && away === 'hall', gone = home || !away || legHours(g, pathBetween(C.id, away, g)) > CAMP_TUNE.outing;
      if (gone) return packUp(g, home ? 'the Company has gone home to the hall' : 'the Company has left its country', home ? 'home' : 'left'); T.campOk = true; }
    if ((g.clock || 0) - C.last > CAMP_TUNE.idle * DAY) return packUp(g, `nobody has used it for ${CAMP_TUNE.idle} days`, 'idle');
    if (chapterAt(g, C.place)) return packUp(g, 'the guild\'s own chapter house stands in the city now', 'chapter');
    // its keep, once a day: the hands' wages, and a day of the stores used (the stores bought as the carrier sets out)
    if (C.paidDay !== day){ C.paidDay = day; const wage = Math.max(1, Math.round(C.daily*(1 - CAMP_TUNE.supShare)));
      if (g.gold >= wage) spend(g, wage, 'couriers'); else return packUp(g, 'the coffers could not pay its hands', 'coffers');
      if (C.sup == null) C.sup = CAMP_TUNE.sup; C.sup = Math.max(0, C.sup - 1);
      if (C.sup <= 0 && !couriersOut(g).some(c => c.kind === 'supply' && c.place === C.id)) return packUp(g, 'its stores ran out and no carrier was coming', 'supplies'); }
    // the guild's carrier sets out from the hall with more stores when they run low (guarded on the road, it always gets there)
    if ((C.sup == null ? CAMP_TUNE.sup : C.sup) <= CAMP_TUNE.low && !couriersOut(g).some(c => c.kind === 'supply' && c.place === C.id)){ const fee = Math.max(1, Math.round(CAMP_TUNE.load*C.daily*CAMP_TUNE.supShare));
      if (g.gold >= fee) sendSupplies(g, C, CAMP_TUNE.load, fee); else if (C.supNote !== day){ C.supNote = day; feed(g, `There is no gold for the forward camp's stores: it has ${C.sup} day${C.sup === 1 ? '' : 's'} of food and oil left.`, {bad: true}); } }
    // the Company at the camp takes the upgrades waiting in its stash
    if (T && T.phase === 'home' && T.place === C.id){ campEquip(g, C, T);
      // the travelling smith: once a day while the Company rests here, he tempers one of its pieces (sim/forge.js campTemper)
      if (C.smithDay !== day){ C.smithDay = day; const t = campTemper(g, T.party || []); if (t){ campGave(g, 'tempered'); feed(g, `At the forward camp the travelling smith tempers ${t.who}'s ${t.name}: power ${t.power}.`); } } }
    // the messenger rides to the hall once a day with what nobody here will wear, and whatever will not fit
    if ((C.stash.length || haulSize(C)) && (C.msgDay !== day || C.stash.length > CAMP_TUNE.stash)){ const party = T && T.party || [], keep = [], go = [];
      for (const it of C.stash) (party.some(n => wants(g, n, it)) && keep.length < CAMP_TUNE.stash ? keep : go).push(it);
      const H = takeHaul(C); if (go.length || H){ C.stash = keep; C.msgDay = day; sendMessenger(g, C, go, null, H); campGave(g, 'sent', go.length + (H ? haulCount(H) : 0)); } }
  }
  // the camp question: the Company staying in a major city or town far from the hall
  if (T && T.phase === 'home' && T.place && placeById(T.place) && !(C && C.place === T.place)){
    const fit = campFits(g, T.place), A = R.campAsk;
    if (A && (A.place !== T.place || A.stay !== T.arrived)){ R.campAsk = null; }      // that stay is over
    const lv = Math.round((T.party || []).reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0) / Math.max(1, (T.party || []).length));
    if (fit && !R.campAsk && campWork(g, lv, T.place)){ const c = campCost(g, T.place), purse = (g.charter || {}).purse || 'Arm', res = reserve(g);      // only where there is work at the Company's level to do from it
      const need = fit.hours >= CAMP_TUNE.need && purse !== 'Save' && g.gold >= res + c.setup + 7*c.daily;
      if (need){ R.campAsk = {place: T.place, stay: T.arrived, at: g.clock || 0, cost: c, hours: Math.round(fit.hours), answer: 'steward'}; setUp(g, T.place, 'steward'); }
      else if (g.gold >= c.setup + 3*c.daily) R.campAsk = {place: T.place, stay: T.arrived, at: g.clock || 0, cost: c, hours: Math.round(fit.hours), answer: null}; }
    const Q = R.campAsk; if (Q && Q.answer === 'yes' && !Q.done){ Q.done = true; if (!setUp(g, Q.place, 'you')) feed(g, `There was not gold enough for the forward camp outside ${placeName(Q.place)}.`, {bad: true}); }
  } else if (R.campAsk && !(T && T.phase === 'home' && T.place === R.campAsk.place)) R.campAsk = null;      // the Company left: the question lapses
}
/* SEND THE HAUL NOW on the camp's card (14 Dec): the carrier sets out at once with what nobody with the Company would put
   on and everything else the Company unloaded, rather than waiting for its daily ride; returns null, or why not */
export function sendHaulNow(g){ const C = theCamp(g); if (!C) return 'There is no forward camp.';
  const T = g.realm.trip, party = (T && T.party) || [], keep = [], go = []; for (const it of C.stash) (party.some(n => wants(g, n, it)) && keep.length < CAMP_TUNE.stash ? keep : go).push(it);
  if (!go.length && !haulSize(C)) return 'Nothing waits for the carrier: what is in the stash is for the Company.';
  const H = takeHaul(C); C.stash = keep; C.msgDay = dayNo(g); sendMessenger(g, C, go, 'sent on your order', H); campGave(g, 'sent', go.length + (H ? haulCount(H) : 0)); order(g, {k: 'haul', place: C.place});
  feed(g, `The forward camp's carrier sets out for the hall now, as you asked: about ${Math.max(1, Math.round(legHours(g, pathBetween(C.id, 'hall', g))*.6))} hours on the road.`);
  return null; }
export const haulWaits = g => { const C = theCamp(g); if (!C) return false; const T = g.realm.trip, party = (T && T.party) || []; return haulSize(C) > 0 || C.stash.some(it => !party.some(n => wants(g, n, it))); };
/* is this piece an upgrade for this hero? */
export const campWants = (g, names, it) => (names || []).some(n => wants(g, n, it));
const wants = (g, n, it) => { const h = g.heroes[n]; if (!h || !canUse(h.cls, it, h.lv || 1) || keptFrom(g, it, n)) return false; const cur = (h.gear || {})[slotFor({cls: h.cls, gear: h.gear || {}}, it)]; return fitGain(h, it).ok; };      // (by the card's numbers, iq-m5-170)
function campEquip(g, C, T){
  for (const n of T.party || []){ const h = g.heroes[n]; if (!h) continue;
    for (const it of C.stash.slice().sort((a, b) => b.power - a.power)){ if (!wants(g, n, it)) continue;
      const sl = slotFor({cls: h.cls, gear: h.gear}, it), old = h.gear[sl]; if (!stewardMayFit(g, old)) continue;
      C.stash.splice(C.stash.indexOf(it), 1); delete it.got; delete it.home; delete it.via; h.gear[sl] = it; if (old){ delete old.pinned; moveGems(old, it, true); C.stash.push(old); }      /* gems never lost (iq-m5-353) */
      campGave(g, 'worn'); feed(g, `At the forward camp ${n} takes up ${it.name} from what the Company brought in.`); } }
}
/* the Company arrives at the camp: it rests there as at the hall (sim/trip.js) */
export function campArrive(g, T){
  const C = theCamp(g); if (!C || T.dest !== C.id) return null; C.last = g.clock || 0;
  fixCompany(g).since = 0;
  for (const n of [...(T.party || []), ...(T.carry || [])]){ const h = g.heroes[n]; if (h) h.mood = Math.round(((h.mood || 0)*.6 + .04)*100)/100; }      // a night by the camp's fire, among friends
  // the wounds of all who come in hurt are dressed, those carried and those who walked in alike: what is left of each halves
  const tended = [...new Set([...(T.carry || []), ...(T.party || [])])].filter(n => g.heroes[n] && injured(g, g.heroes[n]));
  for (const n of tended){ const h = g.heroes[n]; h.injuredUntil = g.clock + (h.injuredUntil - g.clock)*CAMP_TUNE.mend; }
  if (tended.length) campGave(g, 'mended', tended.length);
  // the road saved coming in: from where it was, to the camp rather than the hall
  if (T.from && T.from !== C.id && T.from !== 'hall') campGave(g, 'walk', Math.max(0, legHours(g, pathBetween(T.from, 'hall', g)) - legHours(g, pathBetween(T.from, C.id, g))));
  const back = !!(T.purpose && T.purpose.camp);      // (back from a contract near it: the rest, then on to the next; no stay on top, 14 Dec)
  return {stay: back ? 0 : CAMP_TUNE.stay, restK: CAMP_TUNE.restK, why: `rests at the forward camp outside ${placeName(C.place)}`, tended};
}

/* ---------------------------------------------------------------- every hour: the camp, the couriers, the books */
import { campNightHour } from './campnight.js';
import { beastsHour } from './beasts.js';
import { ashfallHour } from './ashfall.js';      /* the Ashfall War (AW5) */
import { togetherHour } from './together.js';      // guilds together: pacts, allies' calls (iq-m5-291, M6.3)
import { roomHour, stewardRoomHour } from './waitroom.js';      // the Party Finder's waiting room (iq-m5-291, 8c)
import { formsHour } from './pathforms.js';      // the path's higher form marked at the hero's next rest (iq-m5-319)
export function basesHour(g){
  if (!g || !g.realm) return;
  { const w = emberHome(g); if (w) feed(g, w === 'weapon' ? 'The Phoenix Ember goes back into Brann\'s weapon: it sits in no other.' : 'The Phoenix Ember is taken out and kept in the forge\'s pouch: it sits only in Brann\'s weapon.'); }      // (iq-m5-353)
  seatHour(g);      // a seat the rank opens in the Company: the Steward's suggestion for it (sim/company.js, a Company of six)
  campHour(g); couriersHour(g); pruneSvc(g); rejoinHour(g); loansHour(g); finderHour(g); qdHour(g);      // (loansHour: a hero lent out goes there and back, sim/loans.js, iq-m5-144)
  ascHour(g); { const d = dayNo(g); if (g.realm.ownDay !== d){ g.realm.ownDay = d; const C = ((g.company || {}).members) || []; squadOwnDay(g, n => C.includes(n)); } }      // Ascension from 100 (sim/ascension.js, R9); a squad's hero's own quest, taken by their squad (sim/ownquest.js)
  formsHour(g);      // a hero grown into their path's higher form at 40: the moment at their next rest (sim/pathforms.js, iq-m5-319)
  stressHour(g);      // stress let out where each hero rests; fears pass with time (sim/stress.js, iq-m5-190)
  campNightHour(g);      // the Company's own camp by the road or at a dungeon: its happenings settled at their hour (sim/campnight.js)
  careHour(g);      // field dressings and mending draughts for the Company's wounded (sim/care.js)      // (and the quest dungeons' people: sim/questdungeons.js) heroes mending away from the Company and travelling back to it (sim/rejoin.js)
  wearHour(g);      // worn gear mended where each hero rests (sim/wear.js)
  householdHour(g);      // the household: helpers walking in, errands, the healers' aides (sim/household.js)
  epicHour(g);      // epic journeys: word of them, Osric's TAKE IT ON card, the way to the trailhead (sim/epic.js, iq-m5-187)
  moveHour(g);      // Moving the Seat: the Company's stay in the north noted, the vault's convoy (sim/newseat.js)
  beastsHour(g); ashfallHour(g);      // the great beasts; the Ashfall War begun once the Company rests at Highmoor: the hunt's card, the Steward's answer when you are away (sim/beasts.js, iq-m5-277)
  togetherHour(g); roomHour(g); stewardRoomHour(g); tourneyHour(g);      /* (the Guild Tourney's bouts at their hour, iq-m5-344) */      // pacts, allies' calls and the waiting room's listings setting out (iq-m5-291)
  treasuryHour(g);      // the Treasury: scar care at the temples, the auction's sale, the Games (sim/treasuryhub.js)
  reconcile(g);      // the ledger's balance is the gold in the coffers (sim/ledger.js)
}
export { HOUR };
