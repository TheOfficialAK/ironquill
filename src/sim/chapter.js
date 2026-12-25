/* The guild's chapter houses (Treasury H2, iq-m5-045; the spec docs/m5-treasury-spec.md). The guild buys a guildhouse
   in a city (one per city: Highmoor, Saltmere, Cinderhold, Hrimgard), fitted out over days by the town's builders (a
   work site in the town scene, then the guild's house with its banner: src/world/works.js chapterhouse). From then on
   it is a home place: the Company rests and mends there as at the hall (the wounded it carries are tended as in an
   infirmary of the first tier: a quarter off what is left of a wound; the run of contracts starts again), and the
   Steward sends it there instead of the long road home when it is nearer (sim/company.js baseFor). A chapter steward
   from the household keeps it (sim/household.js) and trims its upkeep. It costs a little each day; if the coffers
   cannot pay, it is shut up (the Company cannot use it) until they can, never sold off from under the guild.
   The overlap rule (sim/camps.js BASES.chapter): the hall stays the one place for raids, the treasure room, the forge
   and building rooms; a chapter house has no stash (the Company's pack stays with it); where one stands no forward
   camp is offered, and a camp in that city packs up.
   State: g.realm.chapters[place] = {place, bought, ready, by, opened, shut, unpaid, paidDay}. Nothing rolls dice. */
import { whole } from './numfmt.js';
import { placeById } from './world.js';
import { TOWNS } from '../world/towns.js';
import { addWork, finishWork } from '../world/works.js';
import { HOUR, DAY, dayNo } from './realm.js';
import { injured } from './hall.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, mayBack, letBe, LET_BE } from './treasury.js';
import { letterOf } from './works.js';
import { fixCompany } from './company.js';
import { chapterSteward } from './household.js';
import { RANKS } from './ranks.js';

export const CHAPTER_TUNE = {base: 60000, daily: 110, fit: 10, mend: .75, steward: .85, stay: 0};
export const CHAPTER_KINDS = new Set(['capital', 'port', 'mining', 'hold']);
const KIND_K = {capital: 1.3, port: 1.15, mining: 1, hold: .9};
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const recs = g => (g.realm && g.realm.chapters) || {};
/* the record of the guild's chapter house in a place (bought, maybe still being fitted out), or null */
export const chapterRec = (g, placeId) => recs(g)[placeId] || null;
/* a chapter house the Company can use now: fitted out and not shut */
export const chapterOpen = (g, placeId) => { const C = chapterRec(g, placeId); return !!(C && C.opened && !C.shut); };
export const chaptersOpen = g => Object.keys(recs(g)).filter(id => chapterOpen(g, id));
/* may the guild buy one here (a city with room for it, and none yet) */
export function chapterFits(g, placeId){ const P = placeById(placeId); return !!(P && !P.dyn && CHAPTER_KINDS.has(P.kind) && (TOWNS[placeId] && (TOWNS[placeId].canBuild || []).includes('chapterhouse')) && !chapterRec(g, placeId)); }
export const chapterCost = (g, placeId) => trePrice(g, CHAPTER_TUNE.base, KIND_K[(placeById(placeId) || {}).kind] || 1, 2000);
export const chapterDaily = (g, placeId) => trePrice(g, CHAPTER_TUNE.daily, (KIND_K[(placeById(placeId) || {}).kind] || 1) * (chapterSteward(g, placeId) ? CHAPTER_TUNE.steward : 1), 5);
const money = n => whole(n);

/* buy a chapter house: 'you' or 'steward'; returns null when done, else why not */
export function buyChapter(g, placeId, by){
  if (by === 'steward' && letBe(g, 'chapter:' + placeId)) return LET_BE;
  if (!chapterFits(g, placeId)) return chapterRec(g, placeId) ? 'The guild already has a chapter house here.' : 'There is no house to be had here.';
  const P = placeById(placeId), cost = chapterCost(g, placeId), L = letterOf(g, placeId);
  if (g.gold < cost + L.fee) return 'Not enough gold.';
  if (L.fee) trePay(g, L.fee, 'chapter', null);
  trePay(g, cost, 'chapter', `A chapter house in ${P.name}`);
  const H = nowHour(g), begin = H + L.hours, R = g.realm, C = R.chapters || (R.chapters = {});
  C[placeId] = {place: placeId, bought: H, begin, ready: begin + CHAPTER_TUNE.fit*24, by, opened: false, shut: false, unpaid: 0, paidDay: dayNo(g), cost, back: mayBack(g, L.hours, L.fee)};
  const w = addWork(g, placeId, {kind: 'chapterhouse', id: 'chapter', start: begin}); if (w) Object.assign(w, {begin, until: C[placeId].ready, cost, by});
  treFeed(g, `${by === 'steward' ? 'The Steward buys' : 'The guild buys'} a house in ${P.name} for a chapter house: ${money(cost)} gold, then ${money(chapterDaily(g, placeId))} a day to keep. ${L.person ? 'The builders start fitting it out today' : `A letter of credit goes by courier (about ${L.hours} h)`}; about ${CHAPTER_TUNE.fit} days of work.`, {good: true});
  return null;
}

/* each day: houses fitted out open; each house's keep is paid, or it is shut up until it can be */
export function chapterDay(g){
  const H = nowHour(g), day = dayNo(g);
  for (const [id, C] of Object.entries(recs(g))){ const P = placeById(id); if (!P) continue; if (C.opened) stageDay(g, id, C, P.name);
    if (!C.opened && H >= C.ready){ C.opened = H; finishWork(g, id, 'chapter'); treFeed(g, `The guild's chapter house in ${P.name} opens, its banner over the door. The Company can rest and mend there as at the hall.`, {good: true}); treNote(g, 'chapter', `The chapter house in ${P.name} opened`); }
    if (C.paidDay === day) continue; C.paidDay = day;
    const d = chapterDaily(g, id);
    if (g.gold >= d){ trePay(g, d, 'chapter', null); if (C.shut){ C.shut = false; C.unpaid = 0; treFeed(g, `The chapter house in ${P.name} is opened up again now its keep is paid.`); } else C.unpaid = 0; }
    else if (!C.shut && ++C.unpaid >= 3){ C.shut = true; treFeed(g, `The coffers cannot pay the chapter house in ${P.name}: it is shut up until they can. Nothing is lost.`, {bad: true}); } }
}
/* CQ5 (R3): a chapter house grows in three stages by the guild's rank, each raised by the masons like a Quarter room's
   new tier (a scaffold up one face, its stone by the door: view/buildart.js retier, read from the works record's stage
   and raise): I a hall-house (the hall and high table, bunks, the strongroom, the steward's office, its stable yard); II
   a storey more, a chapel nook, more bunks and a groom; III its lantern and gallery, a doorward and a chaplain. Free:
   the rank pays for it. The old seat's chapter house (sim/newseat.js) stands at III from the day the seat moves. */
export const CHAPTER_STAGE = {rank: [null, null, 'B', 'A'], days: [0, 0, 6, 8], mend: [0, .75, .68, .6]};
/* its own people by stage [title, role, from stage]; the view names and walks them (view/citymap.js) */
export const CHAPTER_PEOPLE = [['chapter steward', 'steward', 1], ['clerk', 'clerk', 1], ['groom', 'groom', 2], ['doorward', 'guard', 3], ['chaplain', 'priest', 3]];
const rankAt = r => RANKS.findIndex(q => q[0] === r);
export const chapterStage = (g, id) => { const C = chapterRec(g, id); return !C ? 0 : C.old ? 3 : C.stage || 1; };
export const chapterMend = (g, id) => CHAPTER_STAGE.mend[chapterStage(g, id)] || CHAPTER_TUNE.mend;
export const chapterPeople = (g, id) => CHAPTER_PEOPLE.filter(q => q[2] <= chapterStage(g, id));
const workOf = (g, id) => ((g.realm.works || {})[id] || []).find(w => w.id === 'chapter');
function stageDay(g, id, C, name){ const H = nowHour(g), st = C.stage || 1, w = workOf(g, id);
  if (C.up && H >= C.up.until){ C.stage = C.up.to; delete C.up; if (w){ w.stage = C.stage; delete w.raise; }
    treFeed(g, `The masons finish at the chapter house in ${name}: ${C.stage === 3 ? 'its lantern and gallery up, a doorward at the gate and a chaplain in its nook' : 'a storey more, a chapel nook, more bunks and a groom in the yard'}.`, {good: true}); return; }
  if (C.up){ if (w) w.raise = Math.max(1, Math.min(4, Math.ceil(4*(H - C.up.from)/Math.max(1, C.up.until - C.up.from)))); return; }
  const want = CHAPTER_STAGE.rank[st + 1]; if (!want || rankAt(g.realm.rank) < rankAt(want)) return;
  C.up = {to: st + 1, from: H, until: H + CHAPTER_STAGE.days[st + 1]*24}; if (w){ w.stage = st; w.raise = 1; }
  treFeed(g, `The guild's rank brings masons to the chapter house in ${name}: about ${CHAPTER_STAGE.days[st + 1]} days to raise it to its ${st + 1 === 2 ? 'second' : 'third'} stage.`); }
/* the Company arrives at a city with the guild's chapter house: it rests there as at the hall (sim/trip.js) */
export function chapterArrive(g, T){
  const place = T.dest; if (!chapterOpen(g, place)) return null;
  fixCompany(g).since = 0;
  for (const n of [...(T.party || []), ...(T.carry || [])]){ const h = g.heroes[n]; if (h) h.mood = Math.round(((h.mood || 0)*.6 + .05)*100)/100; }      // their own beds, under the guild's roof
  const tended = (T.carry || []).filter(n => g.heroes[n] && injured(g, g.heroes[n]));
  for (const n of tended){ const h = g.heroes[n]; h.injuredUntil = g.clock + (h.injuredUntil - g.clock)*chapterMend(g, place); }
  return {why: place === 'oldseat' ? 'rests at the old seat, the guild\'s chapter house' : `rests at the guild's chapter house in ${placeById(place).name}`, tended};
}
/* the Steward buys one (Build) in the city the Company stays in most, when it is far from the hall */
export function stewardChapter(g, far){
  const T = g.realm.trip, here = T && T.phase === 'home' ? T.place : null; if (!here || !chapterFits(g, here) || !far(here)) return false;
  const cost = chapterCost(g, here); if (!stewardMay(g, 'chapter', cost + 30*chapterDaily(g, here))) return false;
  if (buyChapter(g, here, 'steward')) return false; stewardActed(g); return true;
}
export { DAY };
