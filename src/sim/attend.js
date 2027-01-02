/* Going to a town's happening (iq-m5-404; the user, 12 Dec, of the Lantern Festival in Highmoor: "once this camp is up it
   should matter and not just for fun. ensure it. likewise for any other types of situation", and "yes for any meaning
   events"). Every town event of the day that means something (sim/events.js TE: the market, a tournament, a fire, a
   fever, a procession, a Cult preacher, a flood, a saint's day, a hanging, a horse fair, rats in the grain, a guild
   recruiting, storm damage, the lantern festival, a circus, a council), and the townsfolk's own festivals, weddings and
   funerals (sim/life.js worldDay), now does something real for the heroes who are there and free to go.

   Who goes. The Company's heroes in that town who are free: not hurt, not on a quest step, not with the smith, not in one
   of the place's own scenes, never anyone away on a contract or on guard (they are not in town at all). While the
   Company is staying in the town, a free hero goes when what they are doing is done; when you WATCH it (the chip's
   WATCH, kept on the guild as an order, g.life.watch, read by the hourly step like any other answer) they drop what
   they are doing for fun and go at once, and in Greywater, with the Company at home in the Quarter, its free members
   walk down to it. Going costs their time: they are there for its hours (the life engine's act lasts until it ends).
   Nothing here draws on any dice of its own: who goes is read from where they are and what they are doing; the act's
   own story is the life engine's seeded pick as for any act; the wish's hero is the happening's own hash.

   What it gives, per kind (ATTEND): stress let out, an old fear eased, the
   town's regard, and the kind's own thing: a lantern wish that becomes one of the hero's real wishes (sim/wishes.js),
   cheaper goods at the market or mounts at the horse fair for a few days (sim/services.js priceK, by the place's
   record's `deal`), work from the council, a recruit from the drum, word of a hideout from the hanging's crowd, hands
   for the roofs, the cellars and the granary after a storm, a flood or rats. Nothing here touches a fight.

   Shown: the event bar (view/hud.js happenChip) says who is there, or why nobody is ("nobody free to go: all on quests
   or with the smith"), and what they came away with once it is over; the feed tells it in one line when it ends.

   State (all defaulted, so an older save loads as it was): g.life.attend {key: {ev, place, title, h0, h1, who, fin,
   direct, gain, done, line}} (the last 24), g.life.watch {key: {place, at}} (the last 12), a place's record's `deal`
   {svc, k, until (clock)} and `festAt`/`funeral` (the hours of a festival or a burial). */
import { PIECES, happenKey } from './happen.js';
import { placeById } from './world.js';
import { injured } from './hall.js';
import { awayNames } from './company.js';
import { dayNo, HOUR, DAY } from './realm.js';
import { hashSeed } from './rng.js';
import { voiceWish } from './wishes.js';
import { floodAt } from './flood.js'; import { hookNow } from './talkhook.js';

/* the gains of each kind, for each hero who goes (on top of the act's own story in sim/life.js):
   act: the life engine's act they do there; stress: let out; fear: a temple's care for an old fear; regard: the town's, a little more; deal: the town's dealers cheaper for the guild for a few days
   (svc: the services it covers, k: the price, days); once: what only the first of them brings home (a quest, a recruit,
   a rumour), so a crowd of heroes does not bring home five; wish: one of them makes a wish (the lantern festival);
   did: what they did there, for the feed's line */
export const ATTEND = {
  lanterns: {act: 'lanternfest', stress: .2, regard: 1.5, wish: true, did: 'let out the week\'s strain'},
  festival: {act: 'festival', stress: .18, regard: 1, did: 'dance the strain away'},
  circus: {act: 'circus', stress: .12, regard: .5, did: 'laugh themselves hoarse at the circus'},
  saintsday: {act: 'saintsday', stress: .15, fear: 1, regard: 1, did: 'keep the saint\'s day'},
  procession: {act: 'procession', stress: .06, fear: .5, regard: .5, did: 'stand bareheaded as the house rides by'},
  funeral: {act: 'funeral', regard: 2, did: 'stand with the town at the graveside'},
  market: {act: 'marketday', stress: .05, deal: {svc: ['market', 'armoury', 'tradepost'], k: .9, days: 2}, did: 'work through the stalls'},
  horsefair: {act: 'horsefair', stress: .05, deal: {svc: ['stables'], k: .85, days: 3}, did: 'walk the horse lines'},
  tourney: {act: 'tourney', stress: .08, regard: .5, did: 'ride in the tournament'},
  council: {act: 'council', regard: .5, once: ['quest', 'rumour'], did: 'sit in the council\'s gallery'},
  recruiting: {act: 'recruiting', once: ['recruit'], did: 'stand by the other guild\'s drum'},
  execution: {act: 'hanging', once: ['rumour'], did: 'stand in the crowd at the hanging'},
  preacher: {act: 'preacher', did: 'shout the Cult preacher down'},
  fire: {act: 'firefight', did: 'work the bucket line'},
  fever: {act: 'tend', did: 'tend the fevered'},
  storm: {act: 'roofs', did: 'help the carpenters with the torn roofs'},
  flood: {act: 'bailing', did: 'bail out the flooded cellars'},
  rats: {act: 'ratting', did: 'clear the rats from the granaries'}};
/* acts that keep a hero from going: they are working at something, not passing the time */
export const BUSY = {quest: 'on a quest', search: 'on a quest', legend: 'on a quest', temper: 'with the smith', masterwork: 'with the smith', fitting: 'with the smith', whetstone: 'with the smith',
  heal: 'having wounds dressed', rebuild: 'rebuilding', firefight: 'at the fire', tend: 'with the fevered', watch: 'on watch', cult: 'hunting cultists', roofs: 'at the roofs', bailing: 'at the cellars', ratting: 'at the granaries'};
/* the same, said of them all: "all on quests or with the smith" */
const ALL = {'on a quest': 'on quests', 'having wounds dressed': 'having wounds dressed', 'in a scene of the town\'s own': 'busy with the town\'s own doings'};
export const busyWord = a => !a ? null : BUSY[a.id] || (a.away ? 'away from town' : a.scene ? 'in a scene of the town\'s own' : null);
const hourOf = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR);
const andJoin = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const theTitle = t => String(t || 'the happening').replace(/^an? /, 'the ');
export const fixAttend = L => { if (!L.attend) L.attend = {}; if (!L.watch) L.watch = {}; return L.attend; };

/* where the Company is staying (as the life engine reads it), or null */
const staying = g => { const T = g.realm && g.realm.trip; return T && T.phase === 'home' && !T.hunt && T.place && placeById(T.place) ? T.place : null; };
const atHome = g => { const T = g.realm && g.realm.trip; return !T || (T.phase === 'home' && (!T.place || T.place === 'hall')); };
/* what a hero can go to in a place at the hour H: the town's happening with its hours, a festival or a wedding, a burial */
export function liveAt(g, L, place, H){
  const out = [];
  for (const q of L.happen || []){ if (q.place !== place || q.at !== 'town' || !ATTEND[q.ev]) continue; const h1 = q.h0 + (q.dur || 1);
    if (H >= q.h0 && H < h1) out.push({key: happenKey(q), ev: q.ev, place, h0: q.h0, h1, svc: q.svc || null, title: (PIECES['town:' + q.ev] || {}).title || q.ev, q}); }
  const F = floodAt(g, place, H*HOUR);      // the river in the streets (sim/flood.js): once a flood for each hero, by day
  if (F && (F.stage === 'rising' || F.stage === 'high' || F.stage === 'falling') && F.lvl > .2 && H%24 >= 6 && H%24 < 20) out.push({key: `${place}:${F.day}:river:flood`, ev: 'flood', place, h0: H - H%24 + 6, h1: H - H%24 + 20, svc: null, title: 'the flood'});
  const rec = L.places && L.places[place];
  if (rec && rec.fest >= H){ const [a, b] = rec.festAt || [rec.fest - 12, rec.fest - 2]; if (H >= a && H < b) out.push({key: `${place}:${a}:life:festival`, ev: 'festival', place, h0: a, h1: b, svc: null, title: rec.festName || 'a festival'}); }
  if (rec && rec.funeral && H >= rec.funeral.h0 && H < rec.funeral.h1) out.push({key: `${place}:${rec.funeral.h0}:life:funeral`, ev: 'funeral', place, h0: rec.funeral.h0, h1: rec.funeral.h1, svc: 'cemetery', title: `the burial of ${rec.funeral.name}`});
  return out.sort((x, y) => x.h0 - y.h0 || (x.key < y.key ? -1 : 1));
}
const recFor = (L, it) => { const A = fixAttend(L); return A[it.key] || (A[it.key] = {ev: it.ev, place: it.place, title: it.title, h0: it.h0, h1: it.h1, who: [], fin: [], direct: [], gain: {stress: 0, regard: 0, fear: 0}, done: false}); };
const watched = (L, key) => !!(L.watch && L.watch[key]);

/* the player's WATCH (view/hud.js happenChip, main.js onWatchHappen): kept on the guild, read by the next hourly step */
export function watchHappen(g, key, place){ const L = g.life; if (!L || !key) return false; fixAttend(L); if (L.watch[key]) return false;
  L.watch[key] = {place: place || String(key).split(':')[0], at: g.clock || 0};
  const ks = Object.keys(L.watch); if (ks.length > 12) for (const k of ks.slice(0, ks.length - 12)) delete L.watch[k];
  const R = g.realm; if (R){ const O = R.orders || (R.orders = []); O.push({at: g.clock || 0, k: 'watch', key, place: L.watch[key].place}); if (O.length > 60) O.splice(0, O.length - 60); }
  return true; }

/* the life engine (sim/life.js lifeHour), for one of the Company staying in `place`: does this hero go to something now?
   cur: what they are doing. Returns {it, act} or null. A hero goes when free (not hurt; not on a quest, with the smith or
   in a scene) and what they are doing is done, or at once when you watch it; never twice to the same thing */
export function attendGo(g, L, name, h, place, H, cur){
  if (!h || injured(g, h)) return null;
  const live = liveAt(g, L, place, H); if (!live.length) return null;
  for (const it of live){ const rec = fixAttend(L)[it.key];
    if (rec && (rec.fin.includes(name) || rec.done)) continue;
    if (cur && cur.hk === it.key && H < cur.until) return null;      // already there
    const busy = cur && H < cur.until;
    if (busy && (busyWord(cur) || !watched(L, it.key))) continue;      // working: stays at it; passing the time: goes now only when watched
    return {it, act: ATTEND[it.ev].act}; }
  return null;
}
/* the act's hours and the record, once the life engine has set the act (L.acts[name]) */
export function attendBegin(g, L, name, it, act, H){
  const rec = recFor(L, it); if (!rec.who.includes(name)) rec.who.push(name);
  act.hk = it.key; act.until = Math.max(H + 1, Math.ceil(it.h1)); if (it.svc) act.service = it.svc; act.why = 'for ' + theTitle(it.title);
}

/* at the end of the act (sim/life.js finish): the kind's gains on top of the act's own, recorded for the bar and the
   feed. fx: the act's own outcome (copied, never changed in place); v: the story's words. Returns the fx to apply */
export function attendMore(g, L, name, a, fx, v){
  const rec = fixAttend(L)[a.hk]; if (!rec) return fx; const K = ATTEND[rec.ev]; if (!K) return fx;
  const out = Object.assign({}, fx), G = rec.gain;
  for (const k of K.once || []) if (out[k]){ if (G.once && G.once[k]) delete out[k]; else (G.once || (G.once = {}))[k] = name; }
  if (K.stress){ out.stress = (out.stress || 0) + K.stress; G.stress += K.stress; }
  if (K.fear){ out.fear = (out.fear || 0) + K.fear; const h = g.heroes[name]; if (h && h.earned && h.earned.fear) G.fear += K.fear; }      // (said only when one of them had a fear to ease)
  if (K.regard){ out.regard = (out.regard || 0) + K.regard; }
  if (out.regard) G.regard += out.regard;
  if (K.deal){ const P = L.places && L.places[rec.place]; if (P){ const until = (g.clock || 0) + K.deal.days*DAY; if (!P.deal || P.deal.until < until) P.deal = {svc: K.deal.svc.slice(), k: K.deal.k, until}; G.deal = K.deal; } }
  if (out.recruit) G.recruit = name; if (out.quest) G.quest = name; if (out.rumour) G.rumour = name;
  if (rec.ev === 'funeral' && v) v.dead = (rec.title || '').replace(/^the burial of /, '') || 'one of the town';
  if (!rec.fin.includes(name)) rec.fin.push(name);
  return out;
}

/* the hourly pass (sim/life.js lifeHour, every hour, staying or not): Greywater's watched happenings draw the Company
   down from the Quarter, and anything over is settled and told. fin(name, actId, key, place): the life engine's finish
   for a hero who went from the Quarter (they had no act of their own there) */
export function attendHour(g, L, H, fin, feed){
  const A = fixAttend(L);
  // in Greywater with the Company at home: its free members go to what you watch there
  if (atHome(g) && !staying(g)){ const away = new Set(awayNames(g)), C = (g.company && g.company.members) || [];
    for (const it of liveAt(g, L, 'town', H)){ if (!watched(L, it.key)) continue; const rec = recFor(L, it);
      for (const n of C){ const h = g.heroes[n]; if (!h || away.has(n) || injured(g, h) || h.duty === 'guard' || rec.who.includes(n)) continue; rec.who.push(n); rec.direct.push(n); } } }
  for (const [key, rec] of Object.entries(A)){ if (rec.done || H < rec.h1) continue; rec.done = true;
    for (const n of rec.direct || []) if (g.heroes[n] && !rec.fin.includes(n)) fin(n, (ATTEND[rec.ev] || {}).act, key, rec.place);
    const went = rec.fin.filter(n => g.heroes[n]); if (!went.length){ if (watched(L, key)){ rec.line = 'Nobody of the Company was free to go.'; L.watch[key].told = true; feed(nobodyLine(rec.title, rec.place)); } continue; }
    // the lantern festival: one of them makes a wish, and it is a real one (sim/wishes.js)
    if ((ATTEND[rec.ev] || {}).wish){ const n = went[hashSeed('lanternwish', (g.realm && g.realm.seed) || 0, key) % went.length], w = voiceWish(g, n, dayNo(g)); if (w) rec.gain.wish = {hero: n, text: w}; }
    rec.line = settledLine(g, rec, went); if (key.endsWith(':river:flood')) hookNow(g, 'town:flood', {who: went}); feed(`At ${theTitle(rec.title)} in ${placeName(rec.place)}, ${rec.line}`, true); }
  // one you watched that nobody could go to: said once, when it is over
  for (const [key, w] of Object.entries(L.watch)){ if (w.told || A[key]) continue; const q = (L.happen || []).find(z => z.place === w.place && happenKey(z) === key);
    if (!q){ if (H - Math.floor((w.at || 0)/HOUR) > 48) w.told = true; continue; } if (H < q.h0 + (q.dur || 1)) continue; w.told = true;
    if (ATTEND[q.ev] && q.at === 'town') feed(nobodyLine((PIECES['town:' + q.ev] || {}).title, q.place)); }
  // the old ones go
  const ks = Object.keys(A); if (ks.length > 24) for (const k of ks.slice(0, ks.length - 24)) if (A[k].done) delete A[k];
}
const nobodyLine = (title, place) => `${theTitle(title).replace(/^./, c => c.toUpperCase())} in ${placeName(place)} came and went: nobody of the Company was free to go.`;
const placeName = id => (placeById(id) || {name: 'the town'}).name;
/* what they came away with, in words: "Wren and Odrin let out the week's strain; the town thinks better of the guild;
   Wren wishes for a horse of their own." */
function settledLine(g, rec, went){
  const K = ATTEND[rec.ev] || {}, G = rec.gain, parts = [`${andJoin(went)} ${K.did || 'were there'}`];
  if (G.regard > 0) parts.push('the town thinks better of the guild');
  if (G.fear > 0) parts.push('old fears ease');
  if (G.deal) parts.push(`${G.deal.svc.includes('stables') ? 'the horse dealers will sell the guild a mount' : 'the stallholders will sell to the guild'} for ${Math.round((1 - G.deal.k)*100)}% less for ${G.deal.days} days`);
  if (G.quest) parts.push(`${G.quest} comes away with work for the guild`);
  if (G.recruit) parts.push(`a hopeful ${G.recruit} spoke to will come to the hall`);
  if (G.rumour && !G.quest) parts.push(`${G.rumour} hears word worth following`);
  if (G.wish) parts.push(`${G.wish.hero} wishes for ${G.wish.text}`);
  return parts.join('; ') + '.';
}

/* for the event bar (main.js, view/hud.js happenChip): who is there now, or why nobody is, or what they came away with.
   it: {key, place} of a happening; returns a short line in capitals, or null when there is nothing to say */
export function attendWord(g, key, place){
  const L = g.life; if (!L) return null; const rec = (L.attend || {})[key];
  if (rec && rec.done) return rec.fin.length ? 'WENT: ' + andJoin(rec.fin.filter(n => g.heroes[n])).toUpperCase() : 'NOBODY OF THE COMPANY WENT';
  const there = rec ? rec.who.filter(n => g.heroes[n]) : [];
  if (there.length){ const gw = gainWords(rec, there.length); return 'THERE: ' + andJoin(there).toUpperCase() + (gw ? '  ·  FOR ' + gw : ''); }
  const H = hourOf(g), here = staying(g) === place ? ((g.realm.trip.party) || []).filter(n => g.heroes[n]) : place === 'town' && atHome(g) ? (away => ((g.company && g.company.members) || []).filter(n => g.heroes[n] && !away.has(n)))(new Set(awayNames(g))) : [];
  if (!here.length) return 'NOBODY OF THE COMPANY IS IN TOWN';
  const why = {}; let free = 0;
  for (const n of here){ const h = g.heroes[n], a = (L.acts || {})[n], w = injured(g, h) ? 'hurt' : h.duty === 'guard' && place === 'town' && atHome(g) ? 'on guard' : a && H < a.until ? busyWord(a) : null;
    if (w) why[w] = (why[w] || 0) + 1; else free++; }
  if (!free){ const ws = Object.keys(why).sort((a, b) => why[b] - why[a] || (a < b ? -1 : 1)).map(w => ALL[w] || w); return 'NOBODY FREE TO GO: ALL ' + (ws.length < 2 ? ws[0] : ws.slice(0, -1).join(', ') + ' OR ' + ws[ws.length - 1]).toUpperCase(); }
  return watched(L, key) ? 'THE COMPANY\'S FREE HEROES ARE ON THEIR WAY' : staying(g) === place ? 'FREE HEROES GO WHEN DONE: WATCH SENDS THEM NOW' : 'WATCH SENDS THE COMPANY';
}
/* what going brings, in a few words for the bar: "EASED STRAIN, THE TOWN'S REGARD, A WISH" */
function gainWords(rec, n){ const K = ATTEND[rec.ev] || {}, A = [];
  if (K.stress) A.push('EASED STRAIN'); if (K.fear) A.push('EASED FEARS');
  if (K.regard || ['fire', 'fever', 'storm', 'flood', 'rats', 'preacher'].includes(rec.ev)) A.push('THE TOWN\'S REGARD');
  if (K.deal) A.push(K.deal.svc.includes('stables') ? 'CHEAPER MOUNTS' : 'CHEAPER STALLS'); if (K.wish) A.push('A WISH');
  for (const k of K.once || []) A.push(k === 'quest' ? 'WORK' : k === 'recruit' ? 'A RECRUIT' : 'WORD WORTH FOLLOWING');
  if (rec.ev === 'procession') A.push('THE HOUSE\'S FAVOUR'); if (rec.ev === 'preacher') A.push('THE CULT PUSHED BACK');
  return A.length ? (K.once && K.once.length > 1 ? A.slice(0, -2).concat(A.slice(-2).join(' OR ')) : A).join(', ') : ''; }
/* the record of a happening once settled, for the story shown over the bar */
export const attendLine = (g, key) => { const r = g.life && g.life.attend && g.life.attend[key]; return r && r.done && r.line ? r.line.replace(/^./, c => c.toUpperCase()) : null; };
