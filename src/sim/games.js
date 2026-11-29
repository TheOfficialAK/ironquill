/* The guild's Games (the «G» Games) (Treasury F1, iq-m5-045; the spec docs/m5-treasury-spec.md). Once a season (the ledger's 28
   days) the guild may host a festival in a city: heralds cry it round the realm for three days, then two days of a
   tourney, archery at the butts, a melee and a fair, with crowds, stalls and banners in the town (played in the town
   scene as a happening with a WATCH chip, sim/happen.js and view/townstage.js). Rival guilds send their best; the
   Company's heroes compete when the Company is in the city when the Games open (the Steward steers it there if it is
   in reach, sim/company.js). Each event is settled as a summary: level, gear, calling and the dice. What it gives:
   regard in every town the guild knows (more in the host city), a little renown (capped each season, sim/treasury.js),
   a laurel for the trophy hall for each event a hero of the guild wins, a lift to the spirits of those who took part,
   the rivals' goodwill, and a story in the feed. Paid from the Treasury (Build). It can go wrong: rain, a thin field,
   the guild's heroes beaten in every event; the regard and the story come all the same.
   The tourney's final on screen (round 6, 31 Oct): four hours before the Games close, the tourney is settled by its own
   dice (level, gear, calling, a roll) and its top two meet in the final, fought in the tiltyard on the combat engine as a
   scene to watch while the Company is in the city (gamesSceneNow, main.js): a bout shown that ends the way the dice
   said (a few seeded tries of the other finalist's strength, as the King's Lists' bouts, sim/placescenes.js). The
   archery and the melee stay summaries.
   State: g.realm.games = {next: {place, start, end, by, season, tourney, final}, held: [{season, place, day, results, by}]};
   next.tourney = {h, field: [{name, us, lv, gear, cls, guild, q}]} (q a rival's id), next.final = {o, start, time, place,
   a, b, won}. */
import { awardNamed } from './renownplay.js';      /* a named epic won by doing (iq-m5-353, the Armoury Plan's G14) */
import { feastAt } from './places.js';
import { whole } from './numfmt.js';
import { rng, hashSeed } from './rng.js';
import { HOUR, dayNo, gradeOfLevel, powerAt } from './realm.js';
import { placeById } from './world.js';
import { addRegard } from './places.js';
import { fixVault } from './vault.js';
import { trePrice, trePay, treNote, treFeed, treRenown, stewardMay, stewardActed, TRE_TUNE } from './treasury.js';
import { letterOf } from './works.js';
import { pathBetween, legHours } from './company.js';
import { resolveScene } from './run.js';
import { SCENES } from './scene.js';
import { partyOf, charterOf } from './placescenes.js';

export const GAMES = {base: 22000, herald: 3, days: 2, kinds: new Set(['capital', 'port', 'mining', 'hold']), final: 4,
  finalK: [1, .8, 1.25, .65, 1.5, .5, 1.8, .4, 2.2, .3, 2.6, .25, 3.2, .2]};      // the final: this many hours before the close; the other finalist's strength, try by try
const KIND_K = {capital: 1.3, port: 1.15, mining: 1, hold: .9};
/* the events: who may enter (callings), and their names */
export const EVENTS = [
  {k: 'tourney', name: 'the tourney', cls: ['knight', 'cleric', 'paladin', 'berserker'], laurel: 'Tourney'},
  {k: 'archery', name: 'the archery at the butts', cls: ['ranger', 'mage', 'rogue', 'warlock', 'bard'], laurel: 'Archery'},
  {k: 'melee', name: 'the melee', cls: ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'berserker', 'rogue', 'warlock', 'bard'], laurel: 'Melee'}];      // (iq-m5-066: every calling has an event)
const seasonOf = g => Math.floor((dayNo(g) - 1) / TRE_TUNE.season);
export function fixGames(g){ const R = g.realm; if (!R) return null; const G = R.games || (R.games = {}); if (!Array.isArray(G.held)) G.held = []; if (G.next === undefined) G.next = null; return G; }
export const gamesCost = (g, placeId) => trePrice(g, GAMES.base, KIND_K[(placeById(placeId) || {}).kind] || 1, 400);
/* the cities that can host */
export const gamesPlaces = () => ['highmoor', 'saltmere', 'cinderhold', 'hrimgard'].filter(id => placeById(id));
/* why the guild cannot host now (or null) */
export function whyNotGames(g, placeId){
  const G = fixGames(g), P = placeById(placeId); if (!P || !GAMES.kinds.has(P.kind)) return 'Only a city can host the Games.';
  if (G.next) return 'The Games are already called.';
  if (G.held.some(h => h.season === seasonOf(g))) return 'The Games have been held this season.';
  if (g.gold < gamesCost(g, placeId) + letterOf(g, placeId).fee) return 'Not enough gold.';
  return null;
}
/* call the Games: 'you' or 'steward' */
/* the free dates the Games could open on in a city (M6.4, t4 A: you pick a free date and it goes on the calendar): the
   first days from the heralds' end on which no feast of that city falls during the two days; day numbers from 0 */
export function freeGamesDays(g, placeId, n){ const H = g.realm.lastHour != null ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR), d0 = Math.floor(H/24) + GAMES.herald, out = [];
  for (let d = d0; d < d0 + 60 && out.length < (n || 4); d++){ let clash = false; for (let h = d*24 + 9; h < (d + GAMES.days)*24 + 18 && !clash; h += 6) if (feastAt(g.realm.seed, placeId, h)) clash = true; if (!clash) out.push(d); }
  return out; }
export function hostGames(g, placeId, by, atDay){
  const why = whyNotGames(g, placeId); if (why) return why;
  const G = fixGames(g), P = placeById(placeId), cost = gamesCost(g, placeId), L = letterOf(g, placeId);
  if (L.fee) trePay(g, L.fee, 'games', null);
  trePay(g, cost, 'games', `The «G» Games in ${P.name}`);
  const H = g.realm.lastHour != null ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR), day0 = Math.max(Math.floor(H/24) + GAMES.herald, atDay != null ? atDay | 0 : 0);      // (a date you picked, M6.4)
  G.next = {place: placeId, start: day0*24 + 9, end: (day0 + GAMES.days)*24 + 18, by, season: seasonOf(g), cost};
  treFeed(g, `${by === 'steward' ? 'The Steward calls' : 'The guild calls'} the «G» Games in ${P.name}: ${whole(cost)} gold. Heralds cry them round the realm; they open in ${GAMES.herald} days, two days of tourney, archery, melee and a fair.`, {good: true});
  return null;
}
/* are the Games on in a place now (for the town scene and the Steward) */
export const gamesOn = (g, placeId) => { const G = (g.realm && g.realm.games) || {}, N = G.next, H = Math.floor((g.clock || 0)/HOUR); return !!(N && (!placeId || N.place === placeId) && H >= N.start && H < N.end); };
/* each hour: the Games open (a happening each day for the town to play), and close with the results */
export function gamesHour(g){
  const G = fixGames(g), N = G.next; if (!N) return;
  const H = g.realm.lastHour != null ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR), P = placeById(N.place);
  if (!P){ G.next = null; return; }
  // a day of the Games in the town: the crowd, the stalls and the banners (sim/happen.js PIECES 'sig:games')
  for (let d = 0; d < GAMES.days; d++){ const h0 = N.start + d*24; if (H === h0){ const L = g.life || (g.life = {}), list = L.happen || (L.happen = []);
    list.push({ev: 'games', at: 'sig', place: N.place, h0, dur: 9, svc: null, d: '', text: `The «G» Games in ${P.name}, ${['the first', 'the second', 'the third', 'the fourth', 'the fifth'][d] || 'another'} day.`, v: hashSeed('games', N.place, h0) % 10000}); if (list.length > 20) list.splice(0, list.length - 20);
    if (d === 0) treFeed(g, `The «G» Games open in ${P.name}: banners on every roof, stalls round the square, and the realm's guilds sending their best.`, {good: true}); } }
  if (!N.final && H >= N.end - GAMES.final && H < N.end) stageFinal(g, N, H);      // the tourney's final, fought in the tiltyard
  if (H >= N.end) settle(g, N);
}
/* the tourney, settled once by its own dice when its final is fought (who is in the city then): the field in order */
function tourneyNow(g, N, H){
  if (N.tourney) return N.tourney; const ev = EVENTS[0], F = field(g, N, ev), r = rng(hashSeed('gamestourney', g.realm.seed || 0, N.place, N.start));
  for (const e of F) e.sc = e.lv*(.85 + .3*e.gear) + (EDGE[ev.k][e.cls] || 0) + r()*12;
  F.sort((a, b) => b.sc - a.sc || (a.name < b.name ? -1 : 1));
  N.tourney = {h: H, field: F.map(e => ({name: e.name, us: !!e.us, lv: e.lv, gear: e.gear, cls: e.cls, guild: e.guild || null, q: e.q ? e.q.id : null}))};
  return N.tourney;
}
/* the final: the top two of the tourney meet in the tiltyard. The guild's finalist (if one made it) is the near side;
   the bout shown is one that ends as the dice said */
function stageFinal(g, N, H){
  const T = tourneyNow(g, N, H), F = T.field, P = placeById(N.place); N.final = {none: true}; if (F.length < 2 || !P) return;
  const a = F[1].us && !F[0].us ? F[1] : F[0], b = a === F[0] ? F[1] : F[0], won = a === F[0];
  const side = e => e.us && g.heroes[e.name] ? partyOf(g, [e.name])[0] : {name: e.name, cls: e.cls, lv: e.lv, gear: {}, traits: [], perks: []};
  const rv = b.q != null ? (((g.realm.rivals || {}).list || []).find(q => q.id === b.q)) : null, grade = Math.max(1, Math.min(8, gradeOfLevel(a.lv)));
  let o = null, run = null;
  for (let k = 0; k < GAMES.finalK.length; k++){
    o = {seed: hashSeed('gamesfinal', g.realm.seed || 0, N.place, N.start, k), id: 'gamesfinal', map: 'lists', land: {terrain: 'farm', region: 'heartland'}, level: a.lv, party: [side(a)], luck: 0, grade, night: false, charter: a.us ? charterOf(g) : null,
      foes: [{kind: 'champion', n: 1, at: 'set', cls: b.cls || 'knight', name: b.name, banner: rv && rv.banner ? rv.banner.cols : null}], duelK: Math.round(GAMES.finalK[k]*Math.pow(Math.max(1, b.lv)/Math.max(1, a.lv), 1.5)*100)/100,
      npcs: SCENES.gamesfinal.npcs(), vars: {hero: a.name, foe: b.name, host: P.name, dest: P.name}, title: 'THE TOURNEY FINAL', sub: `The final of the tourney at the «G» Games in ${P.name}`, place: N.place};
    run = resolveScene(o); if (!!run.result.duelWon === won) break; }
  N.final = {o, start: H*HOUR, time: run.result.time, place: N.place, a: a.name, b: b.name, won: !!run.result.duelWon};
  const who = e => e.us ? `${e.name} of the guild` : `${e.name} of ${e.guild || 'the city'}`;
  treFeed(g, `The tourney final at the «G» Games in ${P.name}: ${who(a)} against ${who(b)}, in the tiltyard before the whole crowd.`, {good: !!(a.us || b.us)});
}
/* the final being fought now in the city the Company stays in, for the view (main.js): {e: {scene: {o, time}}, at, place}, or null */
export function gamesSceneNow(g){
  const N = ((g.realm || {}).games || {}).next, S = N && N.final; if (!S || !S.o) return null; const T = g.realm.trip;
  if (!T || T.phase !== 'home' || T.place !== S.place) return null; const at = (g.clock || 0) - S.start; if (at < 0 || at > S.time + 2) return null;
  return {e: {scene: {o: S.o, time: S.time}}, at, place: S.place};
}
const rivalsIn = g => ((g.realm.rivals || {}).list || []).filter(q => q.alive && (q.heroes || []).some(h => h.name));
/* the field for an event: the Company's heroes in the city, and each rival guild's best of the callings */
function field(g, N, ev){
  const T = g.realm.trip, here = T && T.phase === 'home' && T.place === N.place ? (T.party || []) : [], out = [];
  for (const n of here){ const h = g.heroes[n]; if (h && ev.cls.includes(h.cls)) out.push({name: n, us: true, lv: h.lv || 1, gear: gearK(h), cls: h.cls}); }
  for (const q of rivalsIn(g)){ const h = (q.heroes || []).filter(x => x.name && ev.cls.includes(x.cls)).sort((a, b) => b.lv - a.lv)[0]; if (h) out.push({name: h.name, guild: q.name, q, lv: h.lv || 1, gear: 1, cls: h.cls}); }
  return out;
}
/* how well a hero is kitted for their level (1: as their level's gear) */
const gearK = h => { const L = Object.values(h.gear || {}).filter(Boolean); if (!L.length) return .8; const avg = L.reduce((a, it) => a + it.power, 0) / L.length; return Math.max(.7, Math.min(1.3, avg / Math.max(1, powerAt(h.lv || 1)))); };
const EDGE = {tourney: {knight: 3, cleric: 0, paladin: 2, berserker: 2}, archery: {ranger: 3, mage: 1, rogue: 2, warlock: 1, bard: 1}, melee: {knight: 1, ranger: 1, mage: 0, cleric: 0, paladin: 1, berserker: 2, rogue: 1, warlock: 0, bard: 0}};
function settle(g, N){
  const G = fixGames(g), P = placeById(N.place), r = rng(hashSeed('gamesresult', g.realm.seed || 0, N.place, N.start)), day = dayNo(g), results = [];
  let wins = 0; const ours = new Set();
  const RV = (g.realm.rivals || {}).list || [];
  for (const ev of EVENTS){
    // the tourney as its final was fought (sim/games.js stageFinal: its winner is the final's), the rest by the dice now
    let F; if (ev.k === 'tourney'){ const T = tourneyNow(g, N, Math.floor((g.clock || 0)/HOUR)); F = T.field.map(e => Object.assign({}, e, {q: e.q != null ? RV.find(q => q.id === e.q) : null}));
      if (N.final && N.final.o && F.length >= 2){ const a = F.find(e => e.name === N.final.a), b = F.find(e => e.name === N.final.b); if (a && b){ const w0 = N.final.won ? a : b; F = [w0, w0 === a ? b : a, ...F.filter(e => e !== a && e !== b)]; } } }
    else { F = field(g, N, ev); for (const e of F) e.sc = e.lv*(.85 + .3*e.gear) + (EDGE[ev.k][e.cls] || 0) + r()*12; F.sort((a, b) => b.sc - a.sc || (a.name < b.name ? -1 : 1)); }
    if (!F.length){ results.push({ev: ev.k, winner: null}); continue; }
    for (const e of F) if (e.us) ours.add(e.name);
    const w = F[0], second = F[1];
    results.push({ev: ev.k, winner: w.name, us: !!w.us, guild: w.us ? '«G»' : w.guild, second: second ? second.name : null});
    if (w.us) awardNamed(g, 'games:' + ev.k, w.name, s => treFeed(g, s, {good: true}));      /* a laurelled piece for the event (iq-m5-353) */
    if (w.us){ wins++; fixVault(g); const grade = Math.max(1, Math.min(8, gradeOfLevel(w.lv))); g.trophies.push({site: `games:${N.season}:${ev.k}`, name: `The ${ev.laurel} Laurel of the «G» Games, won by ${w.name} in ${P.name}`, grade, day, look: 'laurel'}); }
    else if (w.q) w.q.stand = Math.min(100, (w.q.stand || 0) + 2); }
  // the town and the realm: regard everywhere the guild is known, more in the host city; the rivals' goodwill
  const L = g.life || (g.life = {}), PL = L.places || (L.places = {});
  for (const [id, rec] of Object.entries(PL)) if (rec && placeById(id) && (rec.visits || 0) > 0) addRegard(rec, id === N.place ? 0 : 3);
  addRegard(PL[N.place] || (PL[N.place] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}), 14);
  for (const q of rivalsIn(g)) q.stand = Math.min(100, (q.stand || 0) + 3);
  for (const n of ours){ const h = g.heroes[n]; if (h) h.mood = Math.min(1, Math.round(((h.mood || 0) + .12)*100)/100); }
  if (wins >= EVENTS.length){ const by = results.find(q => q.us); awardNamed(g, 'games:all', by ? by.winner : null, s => treFeed(g, s, {good: true})); }      /* all three in one Games (iq-m5-353) */
  const rn = treRenown(g, 8 + 8*wins);
  G.held.push({season: N.season, place: N.place, day, by: N.by, results, wins, renown: rn}); if (G.held.length > 8) G.held.shift(); G.next = null;
  const said = results.filter(x => x.winner).map(x => `${EVENTS.find(e => e.k === x.ev).name} to ${x.winner}${x.us ? '' : ` of ${x.guild}`}`);
  treFeed(g, `The «G» Games close in ${P.name}: ${said.length ? said.join('; ') : 'a thin field in the rain, but the fair was merry'}.${wins ? ` ${wins === 1 ? 'A laurel goes' : `${wins} laurels go`} to the trophy hall.` : ours.size ? ' The guild\'s heroes were beaten this time, and cheered all the same.' : ' The Company was not there to compete.'} The realm talks of the guild that paid for it${rn ? ` (+${rn} renown)` : ''}.`, {good: true});
  treNote(g, 'games', `The Games in ${P.name}: ${wins} laurel${wins === 1 ? '' : 's'}`);
}
/* the Steward (Build): once a season, in the city where the guild stands best, out of what is left over */
export function stewardGames(g){
  const G = fixGames(g); if (G.next || G.held.some(h => h.season === seasonOf(g))) return false;
  const PL = (g.life && g.life.places) || {}, best = gamesPlaces().sort((a, b) => ((PL[b] || {}).regard || 0) - ((PL[a] || {}).regard || 0) || (a < b ? -1 : 1))[0]; if (!best) return false;
  const cost = gamesCost(g, best) + letterOf(g, best).fee; if (!stewardMay(g, 'games', cost)) return false;
  if (hostGames(g, best, 'steward')) return false; stewardActed(g); return true;
}
/* the Steward's steer: the Games about to open in reach, so the Company can compete ({place, why} or null) */
export function gamesSteer(g, from){
  const N = (g.realm.games || {}).next; if (!N || (g.charter || {}).feasts === false) return null; const H = g.realm.lastHour != null ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR);
  if (H >= N.end - 6) return null; const P = placeById(N.place);
  if (from === N.place) return H >= N.start - 10 && H < N.start + 30 ? {place: from, wait: true, why: `stays in ${P.name} for the «G» Games, to compete in the guild's own festival`} : null;
  const hrs = legHours(g, pathBetween(from || 'hall', N.place, g)); if (hrs > 30 || H + hrs > N.start + 20 || H + hrs < N.start - 10) return null;
  return {place: N.place, why: `for the «G» Games in ${P.name}, the guild's own festival, to compete`};
}
export const lastGames = g => fixGames(g).held.slice(-1)[0] || null;
export { seasonOf as gamesSeason };
