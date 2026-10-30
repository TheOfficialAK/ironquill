/* The Ironquill Games (Treasury F1, iq-m5-045; the spec docs/m5-treasury-spec.md). Once a season (the ledger's 28
   days) the guild may host a festival in a city: heralds cry it round the realm for three days, then two days of a
   tourney, archery at the butts, a melee and a fair, with crowds, stalls and banners in the town (played in the town
   scene as a happening with a WATCH chip, sim/happen.js and view/townstage.js). Rival guilds send their best; the
   Company's heroes compete when the Company is in the city when the Games open (the Steward steers it there if it is
   in reach, sim/company.js). Each event is settled as a summary: level, gear, calling and the dice. What it gives:
   regard in every town the guild knows (more in the host city), a little renown (capped each season, sim/treasury.js),
   a laurel for the trophy hall for each event a hero of the guild wins, a lift to the spirits of those who took part,
   the rivals' goodwill, and a story in the feed. Paid from the Treasury (Build). It can go wrong: rain, a thin field,
   the guild's heroes beaten in every event; the regard and the story come all the same.
   State: g.realm.games = {next: {place, start, end, by, season}, held: [{season, place, day, results, by}]}. */
import { rng, hashSeed } from './rng.js';
import { HOUR, dayNo, gradeOfLevel, powerAt } from './realm.js';
import { placeById } from './world.js';
import { addRegard } from './places.js';
import { fixVault } from './vault.js';
import { trePrice, trePay, treNote, treFeed, treRenown, stewardMay, stewardActed, TRE_TUNE } from './treasury.js';
import { letterOf } from './works.js';
import { pathBetween, legHours } from './company.js';

export const GAMES = {base: 22000, herald: 3, days: 2, kinds: new Set(['capital', 'port', 'mining', 'hold'])};
const KIND_K = {capital: 1.3, port: 1.15, mining: 1, hold: .9};
/* the events: who may enter (callings), and their names */
export const EVENTS = [
  {k: 'tourney', name: 'the tourney', cls: ['knight', 'cleric'], laurel: 'Tourney'},
  {k: 'archery', name: 'the archery at the butts', cls: ['ranger', 'mage'], laurel: 'Archery'},
  {k: 'melee', name: 'the melee', cls: ['knight', 'ranger', 'mage', 'cleric'], laurel: 'Melee'}];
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
export function hostGames(g, placeId, by){
  const why = whyNotGames(g, placeId); if (why) return why;
  const G = fixGames(g), P = placeById(placeId), cost = gamesCost(g, placeId), L = letterOf(g, placeId);
  if (L.fee) trePay(g, L.fee, 'games', null);
  trePay(g, cost, 'games', `The Ironquill Games in ${P.name}`);
  const H = g.realm.lastHour != null ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR), day0 = Math.floor(H/24) + GAMES.herald;
  G.next = {place: placeId, start: day0*24 + 9, end: (day0 + GAMES.days)*24 + 18, by, season: seasonOf(g), cost};
  treFeed(g, `${by === 'steward' ? 'The Steward calls' : 'The guild calls'} the Ironquill Games in ${P.name}: ${Math.round(cost).toLocaleString('en')} gold. Heralds cry them round the realm; they open in ${GAMES.herald} days, two days of tourney, archery, melee and a fair.`, {good: true});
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
    list.push({ev: 'games', at: 'sig', place: N.place, h0, dur: 9, svc: null, d: '', text: `The Ironquill Games in ${P.name}, ${['the first', 'the second', 'the third', 'the fourth', 'the fifth'][d] || 'another'} day.`, v: hashSeed('games', N.place, h0) % 10000}); if (list.length > 20) list.splice(0, list.length - 20);
    if (d === 0) treFeed(g, `The Ironquill Games open in ${P.name}: banners on every roof, stalls round the square, and the realm's guilds sending their best.`, {good: true}); } }
  if (H >= N.end) settle(g, N);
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
const EDGE = {tourney: {knight: 3, cleric: 0}, archery: {ranger: 3, mage: 1}, melee: {knight: 1, ranger: 1, mage: 0, cleric: 0}};
function settle(g, N){
  const G = fixGames(g), P = placeById(N.place), r = rng(hashSeed('gamesresult', g.realm.seed || 0, N.place, N.start)), day = dayNo(g), results = [];
  let wins = 0; const ours = new Set();
  for (const ev of EVENTS){ const F = field(g, N, ev); if (!F.length){ results.push({ev: ev.k, winner: null}); continue; }
    for (const e of F){ e.sc = e.lv*(.85 + .3*e.gear) + (EDGE[ev.k][e.cls] || 0) + r()*12; if (e.us) ours.add(e.name); }
    F.sort((a, b) => b.sc - a.sc || (a.name < b.name ? -1 : 1)); const w = F[0], second = F[1];
    results.push({ev: ev.k, winner: w.name, us: !!w.us, guild: w.us ? (g.name || 'Ironquill') : w.guild, second: second ? second.name : null});
    if (w.us){ wins++; fixVault(g); const grade = Math.max(1, Math.min(8, gradeOfLevel(w.lv))); g.trophies.push({site: `games:${N.season}:${ev.k}`, name: `The ${ev.laurel} Laurel of the Ironquill Games, won by ${w.name} in ${P.name}`, grade, day, look: 'laurel'}); }
    else if (w.q) w.q.stand = Math.min(100, (w.q.stand || 0) + 2); }
  // the town and the realm: regard everywhere the guild is known, more in the host city; the rivals' goodwill
  const L = g.life || (g.life = {}), PL = L.places || (L.places = {});
  for (const [id, rec] of Object.entries(PL)) if (rec && placeById(id) && (rec.visits || 0) > 0) addRegard(rec, id === N.place ? 0 : 3);
  addRegard(PL[N.place] || (PL[N.place] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}), 14);
  for (const q of rivalsIn(g)) q.stand = Math.min(100, (q.stand || 0) + 3);
  for (const n of ours){ const h = g.heroes[n]; if (h) h.mood = Math.min(1, Math.round(((h.mood || 0) + .12)*100)/100); }
  const rn = treRenown(g, 8 + 8*wins);
  G.held.push({season: N.season, place: N.place, day, by: N.by, results, wins, renown: rn}); if (G.held.length > 8) G.held.shift(); G.next = null;
  const said = results.filter(x => x.winner).map(x => `${EVENTS.find(e => e.k === x.ev).name} to ${x.winner}${x.us ? '' : ` of ${x.guild}`}`);
  treFeed(g, `The Ironquill Games close in ${P.name}: ${said.length ? said.join('; ') : 'a thin field in the rain, but the fair was merry'}.${wins ? ` ${wins === 1 ? 'A laurel goes' : `${wins} laurels go`} to the trophy hall.` : ours.size ? ' The guild\'s heroes were beaten this time, and cheered all the same.' : ' The Company was not there to compete.'} The realm talks of the guild that paid for it${rn ? ` (+${rn} renown)` : ''}.`, {good: true});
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
  if (from === N.place) return H >= N.start - 10 && H < N.start + 30 ? {place: from, wait: true, why: `stays in ${P.name} for the Ironquill Games, to compete in the guild's own festival`} : null;
  const hrs = legHours(g, pathBetween(from || 'hall', N.place, g)); if (hrs > 30 || H + hrs > N.start + 20 || H + hrs < N.start - 10) return null;
  return {place: N.place, why: `for the Ironquill Games in ${P.name}, the guild's own festival, to compete`};
}
export const lastGames = g => fixGames(g).held.slice(-1)[0] || null;
export { seasonOf as gamesSeason };
