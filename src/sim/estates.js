/* Estates (Treasury II, H3, iq-m5-046; the spec docs/m5-treasury-spec.md). From rank C the guild may buy farmland, a
   vineyard, a mine or a lumber camp by a lasting place the Company knows, where the country fits (farmland and vines in
   the farm country, mines in the ash hills and the peaks, timber in the fens and the peaks), run by a steward the guild
   pays each day. From the second week it yields every seventh day, by the season's luck (a good harvest, a poor one,
   blight, a cave-in, a fine vintage: its own seeded stream):
     farmland  grain sold at market (gold);           vineyard  wine sold (gold), and casks that lift spirits at the hall;
     mine      ore and slag for the forge (materials); lumber camp  timber sold (gold) and offcuts (salvage).
   On average an estate pays back about three fifths of its steward's wage, never its price: a holding to have, not a
   money engine (the policing checks it). Unpaid for three days, its steward downs tools (no yield) until paid; it is
   never sold. One a place, at most four. Yields go in the ledger as Estates and ventures (sim/ledger.js IN_KINDS).
   Nothing here gives renown or levels.
   State: g.realm.tre.estates[place] = {kind, bought, from, last, by, cost, shut, unpaid, paidDay, log}. */
import { whole } from './numfmt.js';
import { rng, hashSeed } from './rng.js';
import { HOUR, dayNo } from './realm.js';
import { PLACES, REGIONS, placeById } from './world.js';
import { earn } from './ledger.js';
import { matPrice } from './steward.js';
import { awayNames } from './company.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen, fixTreasury } from './treasury.js';

export const ESTATES = {
  farm: {name: 'Farmland', base: 90000, grounds: ['farm'], gold: 5, word: 'grain', what: 'Wheat and barley, sold at market each week.'},
  vineyard: {name: 'A vineyard', base: 110000, grounds: ['farm'], regions: ['heartland', 'vellmarch'], gold: 3.6, mood: .04, word: 'wine', what: 'Wine sold each week, and casks for the hall that lift the spirits of everyone at home.'},
  mine: {name: 'A mine', base: 100000, grounds: ['ash', 'peaks'], mats: {scrap: .6, dust: .4}, gold: 0, word: 'ore', what: 'Ore and slag carted to the hall each week: salvage and dust for the forge.'},
  lumber: {name: 'A lumber camp', base: 80000, grounds: ['marsh', 'peaks'], gold: 3, mats: {scrap: 1}, word: 'timber', what: 'Timber sold each week, and offcuts for the forge\'s salvage.'}};
export const ESTATE_TUNE = {wage: 50, value: 5, max: 4, unpaid: 3, luck: [[1, 60], [1.6, 15], [.4, 15], [0, 10]]};
const LUCK_LINE = {farm: ['a fair harvest', 'a bumper harvest', 'a thin harvest', 'blight in the wheat: nothing to sell'], vineyard: ['a fair pressing', 'a fine vintage', 'a sour year', 'hail on the vines: nothing to sell'],
  mine: ['a steady week underground', 'a rich seam', 'bad air in the drifts', 'a cave-in: the shaft is shored up, nothing comes out'], lumber: ['a steady week of felling', 'a storm brought down a stand of oaks', 'a wet week in the woods', 'the river too high to float the logs: nothing sold']};
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => whole(v);
export const fixEstates = g => { const T = fixTreasury(g); if (!T) return {}; return T.estates || (T.estates = {}); };
export const estateWage = g => trePrice(g, ESTATE_TUNE.wage, 1, 4);
export const estateCost = (g, kind) => trePrice(g, ESTATES[kind].base, 1, 4000);
const regionOf = P => P.region || 'vellmarch';
/* the kinds of estate a place's country allows */
export const estateKinds = P => !P || P.dyn ? [] : Object.keys(ESTATES).filter(k => { const E = ESTATES[k], R = REGIONS[regionOf(P)] || {}; return E.grounds.includes(R.ground) && (!E.regions || E.regions.includes(regionOf(P))); });
/* the places where an estate may be bought now: known lasting places with a fitting country and none yet */
export function estatePlaces(g){
  if (!treOpen(g, 'estates')) return []; const E = fixEstates(g);
  const known = PLACES.filter(P => !P.dyn && (P.id === 'town' || (((g.life || {}).places || {})[P.id] || {}).visits > 0));
  return known.filter(P => !E[P.id] && estateKinds(P).length).map(P => ({place: P.id, kinds: estateKinds(P)}));
}
export function whyNotEstate(g, placeId, kind){
  if (!treOpen(g, 'estates')) return 'Estates wait for rank C.'; const E = fixEstates(g), P = placeById(placeId);
  if (!P || P.dyn) return 'No land to be had there.'; if (E[placeId]) return 'The guild has an estate here already.';
  if (Object.keys(E).length >= ESTATE_TUNE.max) return 'The guild keeps four estates already.'; if (!estateKinds(P).includes(kind)) return 'The country there will not take it.';
  if ((g.gold || 0) < estateCost(g, kind)) return 'Not enough gold.'; return null;
}
/* buy an estate: 'you' or 'steward'; null when done, else why not */
export function buyEstate(g, placeId, kind, by){
  const why = whyNotEstate(g, placeId, kind); if (why) return why; const P = placeById(placeId), cost = estateCost(g, kind), day = dayNo(g);
  trePay(g, cost, 'estates', `${ESTATES[kind].name} by ${P.name}`);
  fixEstates(g)[placeId] = {kind, bought: day, from: day + 7, last: day, by, cost, shut: false, unpaid: 0, paidDay: day, log: []};
  treFeed(g, `${by === 'steward' ? 'The Steward buys' : 'The guild buys'} ${ESTATES[kind].name.toLowerCase()} by ${P.name}: ${money(cost)} gold, and a steward to run it at ${money(estateWage(g))} a day. The first ${ESTATES[kind].word} comes in a week.`, {good: true});
  return null;
}
/* what an estate yields in a week of a given luck: {gold, mats, mood} */
export function estateYield(g, kind, luck){
  const E = ESTATES[kind], W = estateWage(g), v = ESTATE_TUNE.value*W*luck, out = {gold: 0, mats: {}, mood: luck > 0 ? E.mood || 0 : 0};
  if (E.gold) out.gold = Math.round(v*E.gold/ESTATE_TUNE.value);
  if (E.mats){ const rest = E.gold ? v*(1 - E.gold/ESTATE_TUNE.value) : v; for (const [k, s] of Object.entries(E.mats)) out.mats[k] = Math.floor(rest*s/Math.max(1, matPrice(g, k))); }
  return out;
}
/* the expected share of the steward's wage an estate pays back (for the policing): sum of luck × value over the week */
export function estateReturn(g, kind){ let t = 0, w = 0; for (const [l, p] of ESTATE_TUNE.luck){ const y = estateYield(g, kind, l); let v = y.gold; for (const [k, n] of Object.entries(y.mats)) v += n*matPrice(g, k); t += v*p; w += p; } return t/w/(7*estateWage(g)); }
/* each day: the stewards' wages paid (or they down tools); every seventh day from the second week, the yield */
export function estatesDay(g){
  const day = dayNo(g);
  for (const [placeId, e] of Object.entries(fixEstates(g))){ const P = placeById(placeId), E = ESTATES[e.kind]; if (!P || !E) continue;
    if (e.paidDay !== day){ e.paidDay = day; const W = estateWage(g);
      if ((g.gold || 0) >= W){ trePay(g, W, 'estates', null); if (e.shut){ e.shut = false; treFeed(g, `The steward of the guild's ${E.word} by ${P.name} is paid and back at work.`); } e.unpaid = 0; }
      else if (!e.shut && ++e.unpaid >= ESTATE_TUNE.unpaid){ e.shut = true; treFeed(g, `The coffers cannot pay the steward of the guild's estate by ${P.name}: work stops until they can. Nothing is lost.`, {bad: true}); } }
    if (e.shut || day < e.from || (day - e.from) % 7) continue;
    const r = rng(hashSeed('estate', g.realm.seed, placeId, day)), luck = r.weighted(ESTATE_TUNE.luck), i = [1, 1.6, .4, 0].indexOf(luck), y = estateYield(g, e.kind, luck);
    if (y.gold) earn(g, y.gold, 'holdings'); for (const [k, n] of Object.entries(y.mats)) if (n) g.materials[k] = (g.materials[k] || 0) + n;
    if (y.mood){ const away = new Set(awayNames(g)); for (const [n, h] of Object.entries(g.heroes)) if (!away.has(n)) h.mood = Math.min(1, (h.mood || 0) + y.mood); }      // (the casks are drunk at the hall)
    const got = [y.gold ? `${money(y.gold)} gold` : '', ...Object.entries(y.mats).filter(([, n]) => n).map(([k, n]) => `${n} ${k}`)].filter(Boolean);
    e.last = day; e.log.push({day, luck, gold: y.gold}); if (e.log.length > 8) e.log.shift();
    if (luck !== 1 || r() < .25) treFeed(g, `The guild's ${E.name.toLowerCase().replace(/^a /, '')} by ${P.name}: ${LUCK_LINE[e.kind][i]}${got.length ? `; ${got.join(' and ')} for the guild` : ''}.`, {good: luck > 1, bad: luck === 0}); }
}
/* the Steward (Build): an estate by the known place the guild stands best in, the first kind its country takes */
export function stewardEstates(g){
  if (!treOpen(g, 'estates') || Object.keys(fixEstates(g)).length >= ESTATE_TUNE.max) return false;
  const regard = id => ((((g.life || {}).places || {})[id]) || {}).regard || 0;
  const c = estatePlaces(g).sort((a, b) => regard(b.place) - regard(a.place) || (a.place < b.place ? -1 : 1))[0]; if (!c) return false; const kind = c.kinds[0];
  if (!stewardMay(g, 'estates', estateCost(g, kind) + 30*estateWage(g))) return false;
  if (buyEstate(g, c.place, kind, 'steward')) return false; stewardActed(g); return true;
}
export const estateLine = (g, placeId) => { const e = fixEstates(g)[placeId], P = placeById(placeId); if (!e || !P) return ''; const E = ESTATES[e.kind];
  return e.shut ? `${E.name} by ${P.name}: work stopped until its steward is paid.` : dayNo(g) < e.from ? `${E.name} by ${P.name}: the first ${E.word} in ${e.from - dayNo(g)} day${e.from - dayNo(g) === 1 ? '' : 's'}.` : `${E.name} by ${P.name}: ${E.word} every week.`; };
