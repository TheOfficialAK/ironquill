/* The Treasury's town works and rebuilding (W1 and W2, iq-m5-045; the spec docs/m5-treasury-spec.md).

   W1 Town works. Each lasting place offers works by its kind, size and services (OFFER): a well (a village without
   one), a fountain (a town or city whose square has none), paved streets, a new chapel (a village with only a shrine:
   its wounded are tended as at a temple from then on), a new roof for the temple, a watchtower, a gatehouse (a town
   with no walls: walls at its gate, the rest of the wall is left for later), and in the cities a market hall and a
   craft hall (the market quarter and the craft quarter in one building each). Each has a cost (a base, by the place's
   size and the guild's price scale), days to build (the town's own masons and carpenters: a work site with scaffolding
   and workers in the town scene, src/world/works.js and view/citymap.js), and what it gives: regard in that town, a
   little off its prices, a new service where it makes sense, and fewer Cult raids behind a gatehouse or a watchtower.
   Only works the town's layout has room for are offered (src/world/towns.js canBuild, written by
   tools/townsummary.mjs), at most so many to a place, one under way at a time. The guild pays at once: in person
   while the Company is in the town, else by a letter of credit that goes by courier (its fee; the work begins when the
   letter arrives). A work can overrun (bad ground, a hard winter for the carts): it takes longer, never costs more.

   W2 Rebuilding. A place the Ashen Cult raided while the Company was away (sim/changes.js) stays scorched until it is
   rebuilt (src/world/rules.js scorch, repairPlace): by the town itself over four or five weeks, or in days with the
   guild's gold. Rebuilt with the guild's gold, the place remembers: regard, a wayside shrine on its square with the
   Company's names and, if the Company helped, a little renown (capped, sim/treasury.js) and a local who asks to join
   the guild when there is a bed for them. A place being rebuilt is not raided again until it is done (the overlap rule).
   Only if the Company helped (round 6, 31 Oct): the recruit, and a thank-you quest from the town (sim/life.js
   offerThanks: a supper, small rewards), come only when the Company stayed in the town while the rebuilding was under
   way and its heroes worked on it (the life engine's 'helping rebuild the town', at least REBUILD_HELP.hours hero-hours,
   counted each hour by rebuildHelpHour into the work's help and helpers). Otherwise the town's regard and the shrine only,
   no renown (the user, 30 Oct); and if the town sent word while the Company was near (rebuildCallHour) and nobody came,
   a little renown and regard are lost, once (rebuildSnub).

   State: g.realm.works[place] = [{id, kind, start, done, until, begin, cost, by, over, late, names}] (the World
   Builder's record, src/world/works.js, with the Treasury's fields). Nothing here draws. */
import { whole } from './numfmt.js';
import { anyCls } from './classes.js';
import { placeById, PLACES } from './world.js';
import { TOWNS } from '../world/towns.js';
import { WORK_KINDS, addWork, finishWork } from '../world/works.js';
import { scorch, repairPlace, placeState } from '../world/rules.js';
import { HOUR, DAY, dayNo, RANKS, rankIndex } from './realm.js';
import { rng, hashSeed } from './rng.js';
import { addRegard } from './places.js';
import { trePrice, trePay, treNote, treFeed, treRenown, stewardMay, stewardActed, fixTreasury, mayBack, letBe, LET_BE } from './treasury.js';
import { courierPlan, walkHome } from './couriers.js';
import { heroName, namesInUse } from './names.js';
import { TRAITS } from './people.js';
import { guildLevel, rosterCap, guildBeds, autoBeds, injured } from './hall.js';
import { companyPlace, pathBetween, legHours, placeName } from './company.js';
import { fixCompany } from './company.js';
import { offerThanks } from './life.js';
import { prosperSvcs, workDone, prosperBurn } from './workuse.js';      // a prosperous town's new services, the gatehouse that holds, a burned town's slide (iq-m5-341)

/* each work: base (gold at price scale 1, a town), days (a town), regard, price (off this place's prices, or {svc: off}),
   svc (a service it adds where the place lacks it), watch (levels its watch stands above the town's own when it fights the Cult), what it gives in words */
export const WORKS = {
  well: {base: 5000, days: 4, regard: 6, price: .01, gives: 'Clean water on the green: regard, and a little off the prices.'},
  fountain: {base: 14000, days: 8, regard: 8, price: .015, gives: 'A fountain for the square: regard, and a little off the prices.'},
  paving: {base: 9000, days: 10, regard: 6, price: .02, gives: 'Cobbled streets for the carts: regard, and 2% off the prices.'},
  chapel: {base: 16000, days: 14, regard: 10, svc: 'temple', gives: 'A chapel with a healer: the wounded are tended here as at a temple, and regard.'},
  roof: {base: 9000, days: 6, regard: 6, gives: 'A new roof for the temple before the winter: regard.'},
  watchtower: {base: 11000, days: 9, regard: 5, watch: 4, gives: 'A watch on the roads: when the Cult comes, a stronger watch meets it on the walls and fights it off.'},
  gatehouse: {base: 26000, days: 16, regard: 8, watch: 8, gives: 'Walls at the gate, kept day and night: the strongest watch meets the Cult, and the heart of the town holds if it falls.'},
  markethall: {base: 30000, days: 20, regard: 8, price: {market: .1, tradepost: .05}, gives: 'A market hall for the market quarter: 10% off the market\'s gear, and regard.'},
  crafthall: {base: 30000, days: 20, regard: 8, price: {smithy: .1, armoury: .08, forge: .08}, gives: 'A craft hall for the craft quarter: 10% off honing, 8% off the armourers, and regard.'},
  rebuild: {base: 10000, days: 6, regard: 15, gives: 'What the Cult burned, put right in days: regard and a shrine with the Company\'s names. If the Company lends a hand: a little renown, often a recruit and a supper of thanks; if the town sends word and it never comes, a little renown lost.'}};
/* how a place's size weighs on cost and days */
const SIZE_K = {village: .6, town: 1, stilt: .9, hold: 1.2, mining: 1.3, port: 1.4, capital: 1.7};
const CITY = new Set(['capital', 'port', 'mining', 'hold']);
/* how many works a place takes in all (its layout's room), by kind */
const MAX_WORKS = {village: 3, town: 4, stilt: 3, hold: 4, mining: 5, port: 5, capital: 5};
/* the order works are offered in */
const ORDER = ['well', 'fountain', 'paving', 'chapel', 'roof', 'watchtower', 'gatehouse', 'markethall', 'crafthall'];
/* what each kind of place is offered (before the layout's room and what is already built) */
export function fits(P, k){
  const T = TOWNS[P.id] || {}, centre = T.centre || '', sv = P.services || [];
  switch (k){
    case 'well': return P.kind === 'village' && centre !== 'well';
    case 'fountain': return P.kind !== 'village' && !/fountain/.test(centre);
    case 'paving': return P.kind !== 'stilt';
    case 'chapel': return !sv.includes('temple') && sv.includes('shrine');
    case 'roof': return sv.includes('temple');
    case 'watchtower': return true;
    case 'gatehouse': return (P.kind === 'town') && !T.walls;
    case 'markethall': return CITY.has(P.kind);
    case 'crafthall': return CITY.has(P.kind) && P.kind !== 'port';
  }
  return false;
}
const KIND_NAME = {well: 'A well', fountain: 'A fountain', paving: 'Paved streets', chapel: 'A new chapel', roof: 'A new temple roof', watchtower: 'A watchtower', gatehouse: 'A gatehouse', markethall: 'A market hall', crafthall: 'A craft hall', rebuild: 'Rebuilding'};
export const workName = k => KIND_NAME[k] || (WORK_KINDS[k] || {}).name || k;

/* ---------------------------------------------------------------- reading the works */
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
export const worksIn = (g, placeId) => ((g.realm && g.realm.works) || {})[placeId] || [];
/* a work begun and not yet finished (begun: its letter has arrived) */
export const underWay = (g, placeId) => worksIn(g, placeId).find(w => w.done == null && w.kind !== 'chapterhouse') || null;
export const finished = (g, placeId) => worksIn(g, placeId).filter(w => w.done != null);
const hasDone = (g, placeId, k) => finished(g, placeId).some(w => w.kind === k);
/* the works this place offers now: [{kind, cost, days, gives}] */
export function offers(g, placeId){
  const P = placeById(placeId); if (!P || P.dyn || !TOWNS[placeId]) return [];
  const can = new Set(TOWNS[placeId].canBuild || []), had = new Set(worksIn(g, placeId).map(w => w.kind)), built = worksIn(g, placeId).filter(w => w.kind !== 'rebuild' && w.kind !== 'chapterhouse' && w.kind !== 'monument').length;
  if (built >= (MAX_WORKS[P.kind] || 3)) return [];
  return ORDER.filter(k => !had.has(k) && can.has(k) && fits(P, k)).map(k => ({kind: k, name: workName(k), cost: workCost(g, placeId, k), days: workDays(placeId, k), gives: WORKS[k].gives}));
}
export const workCost = (g, placeId, k) => trePrice(g, WORKS[k].base, SIZE_K[(placeById(placeId) || {}).kind] || 1, 200);
export const workDays = (placeId, k) => Math.max(2, Math.round(WORKS[k].days * Math.sqrt(SIZE_K[(placeById(placeId) || {}).kind] || 1)));
/* prices here after the works: a factor (1, or a little under) for a service at this place */
export function worksPrice(g, placeId, svc){
  let k = 1; for (const w of finished(g, placeId)){ const p = (WORKS[w.kind] || {}).price; if (!p) continue; k *= 1 - (typeof p === 'number' ? p : (svc && p[svc]) || 0); }
  return Math.max(.8, k); }
/* the services the works have added here (a village's new chapel: its healer) */
export const worksServices = (g, placeId) => { const P = placeById(placeId) || {services: []}, out = []; for (const w of finished(g, placeId)){ const s = (WORKS[w.kind] || {}).svc; if (s && !P.services.includes(s) && !out.includes(s)) out.push(s); } for (const s of prosperSvcs(g, placeId)) if (!P.services.includes(s) && !out.includes(s)) out.push(s); return out; };      // (and what the town's prosperity opened, sim/prosperity.js)
/* does this place have healers now (a temple, or the chapel the guild built) */
export const hasTemple = (g, placeId) => { const P = placeById(placeId); return !!P && (P.services.includes('temple') || (g && worksServices(g, placeId).includes('temple'))); };
export const templePlaces = g => PLACES.filter(q => hasTemple(g, q.id)).map(q => q.id);
/* how much stronger the works make this place's watch against the Cult (iq-m5-411: it fights, never a chance) */
export const raidGuard = (g, placeId) => finished(g, placeId).reduce((a, w) => Math.max(a, (WORKS[w.kind] || {}).watch || 0), 0);      /* levels a tower's or a gate's watch stands above the town's own (iq-m5-411: it fights the Cult for real, sim/callsquads.js townNight) */
/* is a place being rebuilt (the overlap rule: never raided again until it is done) */
export const rebuilding = (g, placeId) => worksIn(g, placeId).some(w => w.kind === 'rebuild' && w.done == null);
/* is a place scorched now (a raid's fires not yet put right) */
export const scorched = (g, placeId) => placeState(g, placeId, false).scorched;
/* the places scorched now, and when the town alone will have rebuilt each: [{place, selfDay}] */
export function scorchedPlaces(g){
  const out = []; for (const [id, rec] of Object.entries((g.life && g.life.places) || {})) if (rec && rec.scorched && placeById(id) && !placeById(id).dyn) out.push({place: id, selfDay: rec.selfDay || null, rebuilding: rebuilding(g, id)});
  return out; }

/* ---------------------------------------------------------------- funding */
/* why a work cannot be funded here now (or null): the gold, one at a time, the layout's room */
export function whyNotWork(g, placeId, k){
  if (k === 'rebuild'){ if (!scorched(g, placeId)) return 'Nothing here is burned.'; if (rebuilding(g, placeId)) return 'The rebuilding is under way.'; }
  else { if (underWay(g, placeId)) return 'One work at a time: the town\'s builders are busy.'; if (!offers(g, placeId).some(o => o.kind === k)) return 'Not offered here.'; }
  return null;
}
/* the letter of credit's fee when the Company is not in the town (0 in person), and the hours before the work begins */
export function letterOf(g, placeId){ const T = g.realm.trip, here = T && T.phase === 'home' && T.place === placeId;
  if (here) return {fee: 0, hours: 0, person: true}; const C = courierPlan(g, placeId); if (!C) return {fee: 0, hours: 0, person: false, none: true}; return {fee: C.fee, hours: Math.round(C.out.hours), person: false}; }
/* fund a work (or the rebuilding) at a place: 'you' or 'steward'. Returns null when done, else why not */
export function fundWork(g, placeId, k, by){
  const why = by === 'steward' && letBe(g, `work:${placeId}:${k}`) ? LET_BE : whyNotWork(g, placeId, k); if (why) return why;
  const P = placeById(placeId), cost = k === 'rebuild' ? rebuildCost(g, placeId) : workCost(g, placeId, k), L = letterOf(g, placeId);
  if (g.gold < cost + L.fee) return 'Not enough gold.';
  if (L.fee) trePay(g, L.fee, k === 'rebuild' ? 'rebuild' : 'works', null);
  trePay(g, cost, k === 'rebuild' ? 'rebuild' : 'works', `${workName(k)} for ${P.name}`);
  const H = nowHour(g), begin = H + L.hours, r = rng(hashSeed('workover', g.realm.seed, placeId, k, H)), over = r() < .3 ? Math.round((.3 + r()*.3)*100)/100 : 0;
  const days = k === 'rebuild' ? workDays(placeId, 'rebuild') : workDays(placeId, k), until = begin + Math.round(days*24*(1 + over));
  const w = addWork(g, placeId, {kind: k, id: k + (worksIn(g, placeId).length + 1), start: begin});
  if (!w) return 'That cannot be done now.';
  Object.assign(w, {until, due: begin + days*24, begin, cost, back: mayBack(g, L.hours, L.fee), by, over, names: k === 'rebuild' ? companyNames(g) : null});
  const lead = by === 'steward' ? 'The Steward funds' : 'The guild funds', when = L.person ? 'the town\'s builders start today' : `a letter of credit goes by courier, and the builders start when it arrives (about ${L.hours} h)`;
  treFeed(g, `${lead} ${k === 'rebuild' ? `the rebuilding of ${P.name}` : `${workName(k).replace(/^A /, 'a ').replace(/^Paved/, 'paved')} in ${P.name}`}: ${money(cost)} gold; ${when}, about ${days} days of work.`, {good: true});
  return null;
}
const money = n => whole(n);
const companyNames = g => (fixCompany(g).members || []).filter(n => g.heroes[n]).slice(0, 4);
/* what rebuilding a burned place with the guild's gold costs */
export const rebuildCost = (g, placeId) => workCost(g, placeId, 'rebuild');
/* how many days the town needs to rebuild on its own */
export const SELF_DAYS = {village: 35, town: 28, stilt: 32, hold: 28, mining: 24, port: 24, capital: 21};

/* ---------------------------------------------------------------- the Cult's raids (sim/changes.js calls these) */
/* before a raid on a place: may the Cult raid it? (never while it is being rebuilt); returns null to raid, else the reason
   it did not. A gatehouse or a watchtower no longer turns raids away by chance: its watch fights them (iq-m5-411) */
export function raidCheck(g, placeId, day){
  if (rebuilding(g, placeId)) return 'rebuilding';
  return null;
}
/* after a raid the Company was not there to stop: the place stays scorched until rebuilt */
export function afterRaid(g, placeId){
  const P = placeById(placeId); if (!P || P.dyn) return;
  // the gatehouse the guild built shuts and holds (iq-m5-341): the fires never reach the heart of the town, so it is half as long rebuilding
  const held = workDone(g, placeId, 'gatehouse'), rec = scorch(g, placeId); rec.selfDay = dayNo(g) + Math.round((SELF_DAYS[P.kind] || 28)*(held ? .5 : 1)); if (held) rec.gateHeld = dayNo(g);
  prosperBurn(g, placeId);      // a burned town slides back (sim/prosperity.js)
}

/* ---------------------------------------------------------------- each day */
export function worksDay(g){
  const R = g.realm; if (!R || !R.works) { selfRebuild(g); return; }
  const H = nowHour(g);
  for (const [placeId, L] of Object.entries(R.works)) for (const w of L){
    if (w.done != null || w.kind === 'chapterhouse' || w.kind === 'monument' || w.until == null) continue;      // (a statue is the Treasury's monuments', sim/monuments.js)
    if (w.over && !w.late && H >= w.due && H < w.until){ w.late = true; const P = placeById(placeId); if (P) treFeed(g, `${workName(w.kind)} in ${P.name} runs late: ${lateWhy(g, placeId, w)}. A few more days, at no more cost.`); }
    if (H >= w.until) finish(g, placeId, w);
  }
  selfRebuild(g);
}
const FIN = {well: 'the village draws clean water from it', fountain: 'the square has its fountain at last', paving: 'the carts run on cobbles now', chapel: 'its bell rings for the first time', roof: 'the temple is dry for the winter',
  watchtower: 'a watch is kept on the roads and a beacon stands ready on its top', gatehouse: 'the gate is barred and watched at night', markethall: 'the traders move in under its roof, and travelling merchants come to it', crafthall: 'the smiths light its forges, and its masters will take on the guild\'s forge orders'};
const LATE = ['the masons found bad ground under the plot', 'the stone carts are held up on the roads', 'a week of rain stopped the work', 'the timber came in green and had to season'];
const lateWhy = (g, placeId, w) => LATE[hashSeed('late', placeId, w.id) % LATE.length];
/* a work is finished: what it gives */
function finish(g, placeId, w){
  finishWork(g, placeId, w.id); const P = placeById(placeId), K = WORKS[w.kind] || {}, rec = recOf(g, placeId);
  if (!P) return; addRegard(rec, K.regard || 0);
  if (w.kind === 'rebuild'){ repairPlace(g, placeId, 'guild'); const helped = rebuildHelped(w), rn = helped ? treRenown(g, 4 + (P.size || 1)*3) : 0, joined = helped ? rebuildRecruit(g, placeId, w) : '';      // renown only when the Company helped (the user, 30 Oct)
    const names = (w.names || []).filter(n => g.heroes[n]), nm = names.length ? `the names of ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]}` : 'the guild\'s name';
    const hands = helped ? ` ${listOf((w.helpers || []).filter(n => g.heroes[n])) || 'The Company'} worked beside the builders, and the town will not forget it.` : '';
    treFeed(g, `${P.name} is rebuilt with the guild's gold. The town raises a shrine on its square with ${nm}${rn ? `, and the guild's name is spoken across the realm (+${rn} renown)` : ''}.${hands}${joined ? ` ${joined}` : ''}`, {good: true});
    if (helped) offerThanks(g, placeId);      // a supper and the town's gift (sim/life.js)
    else rebuildSnub(g, placeId, w, rec);      // called and near, and nobody came: the town remembers
    treNote(g, 'rebuild', `${P.name} rebuilt`); return; }
  const add = (K.svc && !P.services.includes(K.svc)) ? ` ${P.name} has its own healer now.` : '';
  treFeed(g, `${workName(w.kind)} in ${P.name} is finished: ${FIN[w.kind] || 'the town has it now'}. A plaque beside it names «G», and the town thanks the guild.${add}`, {good: true});
  treNote(g, 'works', `${workName(w.kind)} in ${P.name} finished`);
}
const recOf = (g, id) => { const L = g.life || (g.life = {}), P = L.places || (L.places = {}); return P[id] || (P[id] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); };
/* did the Company help with a rebuilding (round 6): enough hero-hours of work in the town while it was under way */
export const REBUILD_HELP = {hours: 4};
export const rebuildHelped = w => (w.help || 0) >= REBUILD_HELP.hours;
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
/* each hour (sim/treasuryhub.js treasuryHour): the Company's heroes working on a rebuilding under way where it stays */
export function rebuildHelpHour(g){
  const R = g.realm, L = g.life; if (!R || !R.works || !L || !L.place || !L.acts) return; const ws = R.works[L.place]; if (!ws) return;
  const T = R.trip; if (!T || T.phase !== 'home' || T.place !== L.place) return; const H = nowHour(g);
  for (const w of ws){ if (w.kind !== 'rebuild' || w.done != null || w.begin > H || H >= w.until) continue;
    for (const [n, a] of Object.entries(L.acts)) if (a && a.id === 'rebuild' && H < a.until && g.heroes[n]){ w.help = (w.help || 0) + 1; if (!(w.helpers || (w.helpers = [])).includes(n)) w.helpers.push(n); } }
}
/* the town's call for hands (the user, 30 Oct): while the guild's rebuilding is under way, the town sends word to the
   Company once, when it rests in that town or within REBUILD_CALL.reach hours of it on the roads and there is time left
   to come and work (the way there plus REBUILD_CALL.spare hours before the builders finish). The Steward answers it by the
   Charter (company.js stewardNext, rebuildSteer below): a short visit to lend a hand when nothing urgent calls and the town
   is within its reach (REBUILD_CALL.reach, or REBUILD_CALL.push under the Charter's Care: Push). A player's pick elsewhere
   is a choice with a cost: called, near and no help hours by the end, the guild loses a little renown (never below its
   rank's threshold, so no rank is lost) and a little regard there, once per rebuilding. Excused while the hall itself is
   threatened or two of the Company are hurt (the Steward has to bring it home then). */
export const REBUILD_CALL = {reach: 6, push: 3, spare: 8, stay: 24, renown: [3, 2], regard: -8};
const callHours = (g, from, placeId) => from === placeId ? 0 : legHours(g, pathBetween(from || 'hall', placeId, g));
export function rebuildCallHour(g){
  const R = g.realm; if (!R || !R.works) return; const H = nowHour(g), here = companyPlace(g);
  for (const [placeId, L] of Object.entries(R.works)) for (const w of L){
    if (w.kind !== 'rebuild' || w.done != null || w.begin == null || w.begin > H || H >= w.until) continue;
    if (w.called != null){ if (!w.excused && callExcuse(g)) w.excused = true; continue; }
    if (here == null || !placeById(placeId)) continue;      // on the road or in a dungeon: word waits until it rests
    const hrs = callHours(g, here, placeId); if (hrs > REBUILD_CALL.reach || H + hrs + REBUILD_CALL.spare > w.until) continue;
    w.called = H; w.callFrom = here; w.callHours = Math.round(hrs*10)/10;
    const P = placeById(placeId), pick = R.next && R.next.place, care = (g.charter || {}).care || 'Balanced';
    const then = here === placeId ? `The Company is in ${P.name}: its heroes will lend a hand while they are there.`
      : pick && pick !== placeId ? `The Company is bound for ${placeName(pick)}, as you asked; if it never comes by, the town will remember.`
      : hrs <= (care === 'Push' ? REBUILD_CALL.push : REBUILD_CALL.reach) ? `The Steward will take the Company there to work for a day when it is free.`
      : `Under the Charter's Care (Push) the Steward will not turn the Company aside that far; if it never comes by, the town will remember.`;
    treFeed(g, `Word comes from ${P.name}: the builders the guild paid for need willing hands, and the Company is ${here === placeId ? 'already there' : `about ${hoursWord(hrs)} away`}. ${then}`);
  }
}
const hoursWord = h => h <= 1 ? 'an hour' : `${Math.round(h)} hours`;
function callExcuse(g){ const RD = g.realm.raids || {}; if (RD.plan || RD.live) return true;
  return (((g.company || {}).members) || []).filter(n => g.heroes[n] && injured(g, g.heroes[n])).length >= 2; }
/* the Steward's answer (company.js stewardNext, after the hall's needs): stay in the town to help, or go there for a day */
export function rebuildSteer(g, from){
  const R = g.realm; if (!R || !R.works) return null; const H = nowHour(g), care = (g.charter || {}).care || 'Balanced', reach = care === 'Push' ? REBUILD_CALL.push : REBUILD_CALL.reach;
  for (const [placeId, L] of Object.entries(R.works)) for (const w of L){
    if (w.kind !== 'rebuild' || w.done != null || w.called == null || rebuildHelped(w) || H >= w.until - 1) continue; const P = placeById(placeId); if (!P) continue;
    if (from === placeId){ const T = R.trip, since = T && T.arrived != null ? (g.clock - T.arrived)/HOUR : 0;
      if (since < REBUILD_CALL.stay) return {place: from, wait: true, why: `stays in ${P.name} to help the builders raise what the Cult burned`}; continue; }
    const hrs = callHours(g, from, placeId); if (hrs > reach || H + hrs + REBUILD_CALL.spare > w.until) continue;
    return {place: placeId, why: `to lend a hand rebuilding ${P.name}, which sent word it needs help`}; }
  return null;
}
/* called and near, and nobody came: a little renown and regard lost, once; never below the rank's threshold */
function rebuildSnub(g, placeId, w, rec){
  if (w.called == null || w.excused || w.snubbed) return; w.snubbed = true; const R = g.realm, P = placeById(placeId);
  const floor = (RANKS[rankIndex(R.rank)] || RANKS[0])[1], want = REBUILD_CALL.renown[0] + REBUILD_CALL.renown[1]*(P.size || 1), x = Math.max(0, Math.min(want, Math.floor((R.renown || 0) - floor)));
  R.renown = (R.renown || 0) - x; w.snub = x; addRegard(rec, REBUILD_CALL.regard);
  treFeed(g, `${P.name} remembers the guild passed by while it rebuilt: word was sent, and no one from the Company came to help${x ? ` (-${x} renown, and a little less regard there)` : ' (a little less regard there)'}.`, {bad: true});
}
/* a rebuilt place's gift: a local who asks to join the guild, when a bed is free (they walk to the hall) */
function rebuildRecruit(g, placeId, w){
  const used = Object.keys(g.heroes || {}).length + (((g.realm.couriers || {}).list || []).filter(c => c.state !== 'done' && c.recruits && c.recruits.length).length);
  if (used >= autoBeds(g)) return '';
  const r = rng(hashSeed('rebuiltrecruit', g.realm.seed, placeId, w.id)), cls = anyCls(r), name = heroName(r, cls, namesInUse(g)), T = Object.keys(TRAITS).filter(t => ['brave', 'loyal', 'cheerful', 'pious', 'vigilant', 'strong', 'curious'].includes(t));
  const rec = {key: `rebuilt:${placeId}:${w.id}`, name, cls, traits: [r.pick(T.length ? T : ['loyal'])], acumen: Math.round((.5 + r()*.2)*100)/100, lv: Math.max(1, guildLevel(g) - 2), fee: 0};
  walkHome(g, placeId, rec); return `${name}, a ${cls} of the town, asks to serve the guild that rebuilt it, and sets out for the hall.`;
}
/* the towns rebuild on their own, slowly */
function selfRebuild(g){
  const day = dayNo(g);
  for (const s of scorchedPlaces(g)){ if (s.rebuilding || !s.selfDay || day < s.selfDay) continue; const P = placeById(s.place);
    repairPlace(g, s.place, 'town'); treFeed(g, `${P.name} has rebuilt what the Ashen Cult burned, on its own, a little poorer for it.`); }
}

/* ---------------------------------------------------------------- the Steward (Build) */
/* the town the Steward would fund next: a burned place first (the guild's friends first), else a work in the town the
   Company knows best; {place, kind, cost} or null */
export function stewardWorkPick(g){
  const known = Object.entries((g.life && g.life.places) || {}).filter(([id, rec]) => placeById(id) && !placeById(id).dyn && TOWNS[id] && (rec.visits || 0) > 0).sort((a, b) => (b[1].regard || 0) - (a[1].regard || 0) || (b[1].visits || 0) - (a[1].visits || 0) || (a[0] < b[0] ? -1 : 1));
  for (const [id] of known) if (scorched(g, id) && !rebuilding(g, id)) return {place: id, kind: 'rebuild', cost: rebuildCost(g, id)};
  if (Object.values(g.realm.works || {}).some(L => L.some(w => w.by === 'steward' && w.done == null && w.kind !== 'chapterhouse' && w.kind !== 'monument'))) return null;      // one at a time
  for (const [id] of known){ if (underWay(g, id)) continue; const o = offers(g, id)[0]; if (o) return {place: id, kind: o.kind, cost: o.cost}; }
  return null;
}
export function stewardWorks(g){
  const p = stewardWorkPick(g); if (!p) return false; const item = p.kind === 'rebuild' ? 'rebuild' : 'works', L = letterOf(g, p.place);
  if (!stewardMay(g, item, p.cost + L.fee)) return false;
  if (fundWork(g, p.place, p.kind, 'steward')) return false; stewardActed(g); return true;
}
export { fixTreasury, DAY };
