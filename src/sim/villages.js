/* Found a village (Treasury II, W3, iq-m5-046; the spec docs/m5-treasury-spec.md). From rank B the guild may found a
   village of its own by a road. Three spots are offered at a time (a week's choice, by the realm's seed and the villages
   already founded: each by a road, clear of places, sites, rivers and the sea, sim/changes.js spotByRoad) and four
   names (from the country and the guild). Settlers set out from the nearest town and arrive in a day or two; only then
   does anything stand there (continuity). It grows by itself:
     a settlers' camp   tents round a cook-fire, a notice board (14 days; never raided: camps never are);
     a village          an inn, a shrine, a notice board and a well;
     grown (day 42)     a tavern with recruits, a smithy, a market and a chapel whose healers tend the wounded.
   It is a lasting place, never gone: the Company stays, rests and hires there like anywhere, its standing begins at
   Friends and its prices are a little lower for the guild. No renown, no levels. At most three.
   The overlap rules: the changing world's own new villages (sim/changes.js) are not counted with the guild's and are
   never placed near one; town works are not offered in a guild village (its growth is its works); a grown village can
   be raided like any new village, and new places do not stay burned.
   Endowed (round 6, 31 Oct: late Build gold endows the guild's own villages): once the Steward has nothing else of the
   Build Purse's to buy (every wing raised, the estates and villages it may have, the decor), it endows a grown village
   of the guild's, one a day at most and only out of a deep surplus: a new building at a time (a stable yard, a bakery, an
   apothecary, a tailor, a bathhouse, an armourer, a reading room), each with its people, laid out by the World Builder
   when the village is next drawn (main.js keys the scene by stage and endowments); and once each village has them all, a
   season's purse now and then (alms, a schoolmaster, the green kept) that brings a few more settlers, up to a cap. The
   price grows with every endowment and the guild's price scale. It gives the village's regard, never renown or levels.
   State: the village in g.realm.dyn.places (dyn 'village', guild: true, stage, founded, grows, until null, endow: [keys],
   fund: the last season its purse was paid);
   g.realm.tre.villages = [{id, name, x, y, node, region, from, arrive, by, cost, made}]. The spots' and names' dice have
   their own seeded stream. */
import { whole } from './numfmt.js';
import { rng, hashSeed } from './rng.js';
import { NODES, HOUR, dayNo } from './realm.js';
import { PLACES, REGIONS, placeById } from './world.js';
import { fixDyn, spotByRoad, regionAt, syncDyn } from './changes.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen, fixTreasury } from './treasury.js';
import { FOUNDERS } from './people.js';
import { addRegard } from './places.js';

export const VILLAGE_TUNE = {base: 260000, max: 3, camp: 14, grown: 42, travel: [20, 40], regard: 30, price: .95, window: 7,
  endow: {base: 45000, step: .2, fund: 30000, season: 28, popMax: 44, regard: 5, buffer: 3, town: 3}};      // (town: with this many gifts the village grows into a little market town, room for the rest)      // (buffer: the surplus kept for the Build Purse's other works, in endowments' worth)
/* what late Build gold adds to a grown village of the guild's, in order: [key, service, people, the feed's words] */
export const ENDOW = [
  ['stables', 'stables', 2, 'a stable yard with a farrier and fresh horses for the road'],
  ['bakery', 'bakery', 2, 'a bakery on the green, its oven going before dawn'],
  ['apothecary', 'apothecary', 2, 'an apothecary with a herb garden behind it'],
  ['tailor', 'tailor', 2, 'a tailor\'s shop for cloaks and mending'],
  ['bathhouse', 'bathhouse', 3, 'a bathhouse with hot water for tired travellers'],
  ['armoury', 'armoury', 3, 'an armourer\'s workshop beside the smithy'],
  ['library', 'library', 2, 'a reading room and a schoolmaster for the children']];
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => whole(v);
export const STAGE_WORD = ['A settlers\' camp', 'A village', 'Grown'];
const STAGES = [
  {kind: 'camp', pop: 10, services: ['board', 'stables'], blurb: 'Settlers\' tents round a cook-fire, the guild\'s banner on a pole and a well being dug.'},
  {kind: 'village', pop: 16, services: ['inn', 'shrine', 'board'], blurb: 'A young village of the guild\'s founding: fresh thatch, an inn and a shrine round a green.'},
  {kind: 'village', pop: 26, services: ['inn', 'tavern', 'smithy', 'market', 'temple', 'board'], blurb: 'The guild\'s village, grown: a tavern, a smithy, a market and a chapel with its healers round the green.'}];
const PRE = ['Quill', 'Iron', 'Guild', 'Banner', 'Oath', 'Hearth', 'Lantern', 'Free'], SUF = ['ford', 'stead', 'cross', 'wick', 'field', 'well', 'mere', 'ton'];
export const fixVillages = g => { const T = fixTreasury(g); if (!T) return []; return T.villages || (T.villages = []); };
export const guildVillages = g => fixDyn(g).places.filter(p => p.guild);
const used = name => PLACES.some(p => p.name === name);
/* the week's choice: three spots by the roads and four names */
export function villageSpots(g){
  if (!treOpen(g, 'village')) return []; const T = fixVillages(g), win = Math.floor(dayNo(g)/VILLAGE_TUNE.window), r = rng(hashSeed('guildvillage', g.realm.seed, T.length, win)), out = [];
  for (let k = 0; k < 12 && out.length < 3; k++){ const at = spotByRoad(r, [40, 70], g); if (!at) continue; const [x, y, node] = at;
    if (out.some(q => Math.hypot(q.x - x, q.y - y) < 200) || T.some(q => Math.hypot(q.x - x, q.y - y) < 260)) continue;
    const region = regionAt(x, y), near = nearestPlace(x, y); out.push({x, y, node, region, near: near ? near.id : null, where: `by the road ${dirFrom(near, x, y)} of ${near ? near.name : 'the hall'}, in ${REGIONS[region].name}`}); }
  return out;
}
export function villageNames(g){
  const T = fixVillages(g), r = rng(hashSeed('guildvillagenames', g.realm.seed, T.length)), founders = FOUNDERS.map(f => f.name).filter(n => g.heroes[n]), out = [];
  for (let k = 0; k < 30 && out.length < 4; k++){ const n = k % 3 === 2 && founders.length ? `${r.pick(founders)}'s ${r.pick(['Cross', 'Green', 'Rest', 'Hollow'])}` : r.pick(PRE) + r.pick(SUF);
    if (!used(n) && !out.includes(n)) out.push(n); }
  return out;
}
const nearestPlace = (x, y) => { let best = null, bd = Infinity; for (const p of PLACES){ if (p.dyn) continue; const q = p.x != null ? [p.x, p.y] : NODES[p.node] || NODES.town; const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd){ bd = d; best = p; } } return best; };
const DIRS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
const dirFrom = (P, x, y) => { if (!P) return 'out'; const q = P.x != null ? [P.x, P.y] : NODES[P.node] || NODES.town, a = Math.atan2(y - q[1], x - q[0]); return DIRS[((Math.round(a/(Math.PI/4)) % 8) + 8) % 8]; };
export const villageCost = g => trePrice(g, VILLAGE_TUNE.base, 1, 20000);
export function whyNotVillage(g, k){
  if (!treOpen(g, 'village')) return 'Founding a village waits for rank B.'; if (fixVillages(g).length >= VILLAGE_TUNE.max) return 'The guild has founded three villages already.';
  if (fixVillages(g).some(v => !v.made)) return 'The settlers are still on their way to the last one.';
  if (!villageSpots(g)[k]) return 'That spot is not to be had.'; if ((g.gold || 0) < villageCost(g)) return 'Not enough gold.'; return null;
}
/* found a village at the week's spot k, with a name: 'you' or 'steward'; null when done, else why not */
export function foundVillage(g, k, name, by){
  const why = whyNotVillage(g, k); if (why) return why; const s = villageSpots(g)[k], names = villageNames(g); name = name && !used(name) ? name : names[0];
  const cost = villageCost(g), H = nowHour(g), r = rng(hashSeed('settlers', g.realm.seed, s.x, s.y)), hours = r.int(VILLAGE_TUNE.travel[0], VILLAGE_TUNE.travel[1]);
  trePay(g, cost, 'village', `The founding of ${name}`);
  const T = fixVillages(g); T.push({id: `gv${(g.realm.seed >>> 0).toString(36)}_${T.length + 1}`, name, x: s.x, y: s.y, node: s.node, region: s.region, from: s.near, arrive: H + hours, by, cost, made: false});
  const P = placeById(s.near); treFeed(g, `${by === 'steward' ? 'The Steward pays' : 'The guild pays'} ${money(cost)} gold to found a village, ${name}, ${s.where}. Settlers set out from ${P ? P.name : 'Greywater'} with carts, seed and timber; they will be there in about ${Math.round(hours/24) || 1} day${Math.round(hours/24) > 1 ? 's' : ''}.`, {good: true});
  return null;
}
/* each hour: settlers arrive and make camp (the place appears); each day the village grows */
export function villagesHour(g){
  const H = nowHour(g), D = fixDyn(g);
  for (const v of fixVillages(g)){ if (v.made || H < v.arrive) continue; v.made = true; const day = dayNo(g), S = STAGES[0];
    const p = {id: v.id, name: v.name, region: v.region, node: v.node, x: v.x, y: v.y, size: 1, dyn: 'village', guild: true, from: day, until: null, kind: S.kind, pop: S.pop, districts: ['green'], services: S.services.slice(), blurb: S.blurb, stage: 0, founded: day, grows: [day + VILLAGE_TUNE.camp, day + VILLAGE_TUNE.grown]};
    D.places.push(p); syncDyn(g); D.v++;
    const L = g.life || (g.life = {}), PL = L.places || (L.places = {}); PL[v.id] = Object.assign({visits: 0, regard: VILLAGE_TUNE.regard, price: VILLAGE_TUNE.price, fest: -1, last: H}, PL[v.id] || {});      // (a town's regard cools a week after the guild's last visit, sim/life.js)
    treFeed(g, `The settlers reach the spot by the road and make camp: ${v.name} is on the map, the guild's banner on a pole over the tents.`, {good: true}); treNote(g, 'village', `${v.name}: the settlers' camp`); }
}
export function villagesDay(g){
  const day = dayNo(g); let changed = false;
  for (const p of guildVillages(g)){ const want = day >= p.grows[1] ? 2 : day >= p.grows[0] ? 1 : 0; if (want <= (p.stage || 0)) continue;
    const S = STAGES[want], E = ENDOW.filter(e => (p.endow || []).includes(e[0])); Object.assign(p, {stage: want, kind: S.kind, pop: S.pop + E.reduce((a, e) => a + e[2], 0), services: [...new Set(S.services.concat(E.map(e => e[1])))], blurb: S.blurb}); changed = true;
    treFeed(g, want === 1 ? `${p.name} is a village now: the first houses are thatched, the inn opens and a shrine stands on the green.` : `${p.name} has grown: a tavern, a smithy, a market and a chapel with its own healers. Recruits ask for the guild there.`, {good: true});
    treNote(g, 'village', `${p.name}: ${STAGE_WORD[want].toLowerCase()}`); }
  if (changed){ syncDyn(g); fixDyn(g).v++; }
}
/* the Steward (Build): the first of the week's spots and names, with a margin for the long road */
export function stewardVillage(g){
  if (!treOpen(g, 'village') || whyNotVillage(g, 0)) return false; if (!stewardMay(g, 'village', villageCost(g))) return false;
  if (foundVillage(g, 0, null, 'steward')) return false; stewardActed(g); return true;
}
/* ---------------------------------------------------------------- endowments (round 6) */
const endowedAll = g => guildVillages(g).reduce((a, p) => a + (p.endow || []).length, 0);
export const endowNext = p => ENDOW.find(e => !(p.endow || []).includes(e[0])) || null;
/* what the next endowment of a village costs: a building grows with every endowment the guild has made; the season's
   purse is the same each time; both by the guild's price scale */
export const endowCost = (g, p) => trePrice(g, endowNext(p) ? VILLAGE_TUNE.endow.base*(1 + VILLAGE_TUNE.endow.step*endowedAll(g)) : VILLAGE_TUNE.endow.fund, 1, 5000);      // (the season's purse at its own price)
const seasonNo = g => Math.floor((dayNo(g) - 1)/VILLAGE_TUNE.endow.season);
/* why a village cannot be endowed now (or null) */
export function whyNotEndow(g, id){
  const p = guildVillages(g).find(q => q.id === id); if (!p) return 'No such village of the guild\'s.'; if ((p.stage || 0) < 2) return 'It must grow first.';
  if (!endowNext(p) && p.fund === seasonNo(g)) return 'It has all it needs for now.';      // (the season's purse comes round every season; the settlers it brings stop at popMax)
  if ((g.gold || 0) < endowCost(g, p)) return 'Not enough gold.'; return null;
}
/* endow a village: a new building and its people, or the season's purse; 'you' or 'steward'; null when done, else why not */
export function endowVillage(g, id, by){
  const why = whyNotEndow(g, id); if (why) return why; const p = guildVillages(g).find(q => q.id === id), cost = endowCost(g, p), e = endowNext(p), L = g.life || (g.life = {}), PL = L.places || (L.places = {}), rec = PL[p.id];
  trePay(g, cost, 'village', e ? `${p.name}: ${e[3].replace(/ with .*| on .*| for .*| beside .*| behind .*/, '')}` : `${p.name}: the season's purse`);
  if (e){ p.endow = (p.endow || []).concat([e[0]]); if (!p.services.includes(e[1])) p.services.push(e[1]); p.pop += e[2];
    const town = p.kind === 'village' && p.endow.length >= VILLAGE_TUNE.endow.town; if (town) Object.assign(p, {kind: 'town', size: 2, blurb: 'The guild\'s own village, grown into a little market town round its green, with the guild\'s gifts on every lane.'});      // (laid out as a town from now on: room for every gift)
    treFeed(g, `${by === 'steward' ? 'The Steward endows' : 'The guild endows'} ${p.name} with ${money(cost)} gold: ${e[3]}. ${town ? `New lanes are laid out past the green: ${p.name} is a little market town now.` : 'A few more families come to live by the green.'}`, {good: true}); }
  else { p.fund = seasonNo(g); p.pop = Math.min(VILLAGE_TUNE.endow.popMax, p.pop + 1);
    treFeed(g, `${by === 'steward' ? 'The Steward pays' : 'The guild pays'} ${money(cost)} gold into ${p.name}'s purse for the season: alms for the poor, a schoolmaster's wage and the lanes kept.`, {good: true}); }
  if (rec) addRegard(rec, VILLAGE_TUNE.endow.regard);
  treNote(g, 'village', `${p.name} endowed`); syncDyn(g); fixDyn(g).v++; return null;
}
/* the Steward (Build), once nothing else of the Purse's is left to buy (pending, from sim/treasuryhub.js): the village
   with the fewest endowments, out of a deep surplus (the next works' worth kept back) */
export function stewardEndow(g, pending){
  if (pending(g)) return false; const p = guildVillages(g).filter(q => !whyNotEndow(g, q.id)).sort((a, b) => (a.endow || []).length - (b.endow || []).length || (a.fund ?? -1) - (b.fund ?? -1) || (a.id < b.id ? -1 : 1))[0]; if (!p) return false;
  const cost = endowCost(g, p); if (!stewardMay(g, 'village', cost*(1 + VILLAGE_TUNE.endow.buffer))) return false;
  if (endowVillage(g, p.id, 'steward')) return false; stewardActed(g); return true;
}
/* where a guild village stands for the views (its stage keys the town scene) */
export const villageStage = p => p && p.guild ? (p.stage || 0) : null;
