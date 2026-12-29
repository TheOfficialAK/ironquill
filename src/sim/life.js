/* The life engine (iq-m5-017): the people of every city, town and village, and what the Company does when it stays
   there. Seeded and deterministic (it changes guild state), like every other sim module.
   Interface, fixed for the city scenes (view/citymap.js) and the HUD:
   - population(placeId): the place's named people, the same every time: [{id, name, role, cls, work, home, traits}]
       id: unique across the world ('<place>:<n>'); role: a word ('smith', 'innkeeper', 'guard'...); cls: the sprite class
       to draw them with ('knight'|'ranger'|'mage'|'cleric'); work: a service kind from world.js SERVICES (where they
       spend the day) or null; home: a district of the place; traits: words. Also: ties [{k, id}] (kin, love, rival,
       debt), head (true for the one who runs a service).
   - lifeNow(g): what each Company member is doing right now, when the Company is staying in a place, else null:
       {place, acts: {heroName: {act, title, service, npc, say}}}; service: the kind of building they are at (the city
       scene walks them there), npc: the id of the person they are with, or null; say: a line for a speech bubble.
   - lifeHour(g): advance the life of the place the Company is in by one in-game hour (main.js calls it hourly).
   More: lifeAfterContract(g, siteId, won) (quest steps that need a dungeon cleared), questSites(g) (sites the open
   quests want cleared), fixLife(g), personById(id), relWord(v), the ACTIVITIES and QUESTS libraries.

   How it works. Each hour, each Company member in the place either carries on with what they are doing or, when it is
   done, takes its outcome and picks the next thing by need and character: rest, fun, coin, gear, faith, fame, lore,
   bonds, training, healing, and the steps of any open quest. Activities come from a library (ACTIVITIES, 70 of them),
   each set in a kind of building with one of the people who work there, and their stories are written from word pools
   (people, food, drink, songs, talk, games, sites, monsters), so no two stays read alike. Outcomes gently move the
   guild's other systems: XP, mood, bonds, gold (about break-even over a stay), the smiths' tempering, gems, skill
   books, recruits, house standing, the Cult's threat, rumours of sites and named monsters, renown, the place's regard
   for the guild, and quests: chains of steps across people, places and dungeons (QUESTS, 12 kinds), a few with rare
   rewards, never certain. Once a day, the people of every place the guild knows get on with their own lives (trade,
   gossip, quarrels, courtship, weddings, thefts, festivals, illness), which moves prices, regard and rumours. */
import { noteRecent } from './recent.js';      // RECENT (iq-m5-334z)
import { commAct } from './commissions.js';
import { collBoon } from './collections.js';      // the books' standing boon (iq-m5-191)
import { seasonStanding } from './fametitles.js';      // the Tourney champions' season title (the menu merges, 15 Dec)
import { stressLife, stressEase, fearCare } from './stress.js';
import { attendGo, attendBegin, attendMore, attendHour } from './attend.js';      // going to a town's happening, and what it gives (iq-m5-404)
import { PLACE_SIGS } from './newplaces.js';      // the north's places (M6.7, iq-m5-352)
import { like } from './classes.js';
import { pilgrimStamp } from './pilgrims.js';
import { lodgeWord } from './lodging.js';      // where a hero sleeps, inn or tavern (iq-m5-077)
import { arcHour } from './arcs.js';
import { stageQuiet, streetEvent as evStreet, townEvent as evTown, feastHour as evFeast, TOWN_TITLE } from './events.js';
import { rng, hashSeed } from './rng.js';
import { PLACES, placeById, SERVICES, REGIONS, regionsAt } from './world.js';
/* a place's name, also for one that has gone (a fair packed up, a camp struck): remembered from the last time it stood */
const GONE_NAMES = {};
const placeRegion = id => { const P = placeById(id); return (P && P.region) || null; };      // a town's region, for the Cabinet's regional sets (iq-m5-191)
const pn = id => { const P = placeById(id); if (P){ GONE_NAMES[id] = P.name; return P.name; } return GONE_NAMES[id] || 'a camp now struck'; };
import { gainXp, xpNeed, powerCap, SITES, unheard, siteById, dayNo, HOUR, DAY, gradeOfLevel, roman, NODES, mapReach, rankIndex, gradeTop } from './realm.js';
import { traitsOf, pairKey, DRILL } from './people.js';
import { gainBook } from './skills.js';
import { addRep, HOUSES } from './houses.js';
import { shiftThreat } from './cult.js';
import { injured } from './hall.js';
import { priceScale, fixTown } from './town.js';
import { makeItem, canUse, score, slotFor, SLOTS } from './items.js';
import { addToStash } from './guild.js';
import { addGems, rollGem, maxTempers } from './forge.js';
import { fixMonsters } from './monsters.js';
import { freeRelics, relicLuck } from './relics.js';
import { the, The } from './words.js';
import { earn, spend, move } from './ledger.js';
import { ownOf, PLACE_TUNE, hasBuilding, addRegard, feastAt, FEASTS, stepOf, STEPS, STEP_PRICE, standingAt, topOf, BUILDINGS } from './places.js';
import { hookNow } from './talkhook.js';      /* talk everywhere: a pursuit, a signature, a feast told to the talk hook (TK4, iq-m5-307) */
import { findCurio, CURIOS, newSets, SETS, boonText } from './curios.js';
import { offerMaster } from './forge.js';
import { noteHappen } from './happen.js';
import { goods, gemsFound, relicFound } from './pack.js';
import { beginScene, endScene, placesHour, listsPlace, woundOf, siteNearPlace, listsTable } from './placescenes.js';
import { legendsOf, legendById, truthOf, keepsakeOf, legendRec, REGION_BEAST, HOW_WORD } from './legends.js';
import { tellTale, keeperSrc, openTale } from './tales.js';
import { tellRoad } from './roadtales.js';      // tales of the roads (iq-m5-265)      // rumours that are sometimes wrong (iq-m5-188)
import { newsLine } from './refill.js';      // new tenants in the towns' news (iq-m5-188)
import { findCurioId } from './curios.js';
import { addHiddenWay, entrances } from './realm.js';
import { SCENES } from './scene.js';
import { resolveScene, heroFight, raiderHero } from './run.js';
import { rareFor } from './skills.js';
import { fixVault } from './vault.js';
import { pastime, pastimeCtx, PASTIMES } from './pastimes.js';
import { pursuit, pursuitCtx } from './pursuits.js';
import { flourK } from './puhooks.js';
import { noteRegard } from './wayfare.js';
import { noteDeed, luckK, knownAs, knownArrive } from './epithets.js';
import { friendAt, friendCheck, friendOfWhom, friendName, FRIEND_TUNE } from './friends.js';
import { weatherAt } from './realm.js';
import { openQD, qdLive, qdReady, onAdvance, lookFor } from './questdungeons.js';
import { RELICS } from './relics.js';
import { questHour } from './questlog.js';
import { QK, FORK_TUNE, LATE_TUNE, HAGGLE_TUNE, knackFor, lateWords, hasLimit } from './questkinds.js';      // the quest rework (iq-m5-111)
import { rivalDeed } from './rivals.js';
import { wallPost } from './wall.js';
import { siteLevel } from './realm.js';
import { legHours, pathBetween, upAgain } from './company.js';

/* ------------------------------------------------------------------ the people */
const FIRST = ['Ada', 'Aldo', 'Alys', 'Bram', 'Bertha', 'Cass', 'Cuthbert', 'Dov', 'Dagny', 'Edda', 'Elric', 'Finn', 'Fenna', 'Greta', 'Godric', 'Hal', 'Hesper', 'Ines', 'Ivo', 'Jory',
  'Jutta', 'Kit', 'Kasimir', 'Lena', 'Lorne', 'Mads', 'Maude', 'Nell', 'Niall', 'Osk', 'Odile', 'Pia', 'Piers', 'Quinn', 'Rolf', 'Rhoswen', 'Saya', 'Sten', 'Tam', 'Tilde',
  'Ulla', 'Ulric', 'Vann', 'Vera', 'Wynn', 'Walter', 'Yara', 'Yorick', 'Agathe', 'Benno', 'Clemence', 'Dirk', 'Elsbeth', 'Florian', 'Gudrun', 'Hamish', 'Ilka', 'Joren', 'Kerstin', 'Leofric',
  'Mirela', 'Nils', 'Oriel', 'Paulus', 'Ragnhild', 'Sabine', 'Tobit', 'Ursel', 'Viggo', 'Wilda'];
const FAMILY = ['Ashby', 'Brook', 'Cole', 'Dunn', 'Ely', 'Frost', 'Gage', 'Hollis', 'Inch', 'Jagger', 'Kerr', 'Lisle', 'Mott', 'Nash', 'Oddie', 'Pryce', 'Quarles', 'Rennie', 'Shaw', 'Tull',
  'Upton', 'Voss', 'Weller', 'Yeo', 'Ambler', 'Blount', 'Catt', 'Dacre', 'Eckley', 'Fitch', 'Grove', 'Hythe', 'Ivey', 'Kemp', 'Lusk', 'Marrow', 'Noakes', 'Orris', 'Pask', 'Rook'];
/* who works where: the head of the place first, then hands */
const STAFF = {
  inn: ['innkeeper', 'cook', 'pot-boy', 'chambermaid'], tavern: ['barkeep', 'serving lass', 'cellarman'], market: ['trader', 'stallholder', 'fruit-seller', 'cloth merchant', 'tinker'],
  smithy: ['smith', 'apprentice smith', 'bellows-boy'], temple: ['priest', 'acolyte', 'sexton'], arms: ['arms master', 'drill sergeant', 'fencing tutor'], arena: ['arena master', 'pit fighter', 'bookmaker'],
  library: ['librarian', 'scholar', 'copyist'], manor: ['noble', 'steward', 'footman', 'lady-in-waiting'], guild: ['guild clerk', 'guildmaster', 'quartermaster'], stables: ['ostler', 'groom', 'farrier'],
  docks: ['harbourmaster', 'docker', 'sailor', 'net-mender'], mine: ['mine captain', 'miner', 'assayer'], apothecary: ['apothecary', 'herb-gatherer'], jeweller: ['jeweller', 'gem-cutter'],
  board: ['town crier'], bathhouse: ['bath keeper', 'masseur'], stage: ['player', 'bard', 'juggler'], poorhouse: ['almoner', 'sister of mercy'], barracks: ['watch captain', 'watchman', 'gate guard'],
  tradepost: ['factor', 'porter'], armoury: ['armourer', 'journeyman armourer', 'fitter'], spa: ['spa keeper', 'bath attendant', 'masseuse'], tailor: ['tailor', 'seamstress'],
  bakery: ['baker', 'baker\'s boy'], bank: ['moneychanger', 'counting clerk'], gardens: ['head gardener', 'groundskeeper'], cemetery: ['gravedigger', 'verger'], castle: ['castellan', 'herald', 'knight of the keep'], fishmarket: ['fishwife', 'fisher'], forge: ['forgemaster', 'founder', 'striker'], longhouse: ['skald', 'hearth-keeper'], shrine: ['hermit']
};
/* everyone else, by the kind of place */
const FOLK = {
  capital: ['courtier', 'beggar', 'street urchin', 'pilgrim', 'clerk', 'lamplighter', 'scribe', 'washerwoman', 'carter', 'pickpocket', 'chandler', 'tailor', 'baker', 'cobbler', 'priest\'s widow'],
  port: ['sailor', 'fisher', 'smuggler', 'net-mender', 'rope-maker', 'customs man', 'urchin', 'shipwright', 'washerwoman', 'cooper', 'beggar'],
  mining: ['miner', 'carter', 'charcoal burner', 'assayer', 'smelter', 'widow', 'urchin', 'baker', 'tanner'],
  hold: ['hunter', 'herder', 'trapper', 'woodcutter', 'weaver', 'old soldier', 'child'],
  stilt: ['eel fisher', 'reed-cutter', 'boatman', 'basket-weaver', 'leech-gatherer', 'child', 'mud-larker'],
  town: ['farmer', 'miller', 'baker', 'carter', 'washerwoman', 'child', 'tanner', 'weaver', 'old soldier', 'cobbler'],
  village: ['farmer', 'shepherd', 'miller', 'child', 'beekeeper', 'woodcutter', 'old widow'],
  camp: ['carter', 'drover', 'cook', 'pedlar', 'guard', 'child', 'camp follower'],
  fair: ['juggler', 'pedlar', 'fortune-teller', 'acrobat', 'drover', 'child', 'pie-seller', 'fire-eater']
};
const NPC_TRAITS = ['kind', 'greedy', 'gossip', 'pious', 'bold', 'shy', 'drinker', 'honest', 'crooked', 'proud', 'lonely', 'learned', 'superstitious', 'jolly', 'bitter', 'brave', 'curious', 'lazy'];
const CLS_OF = role => /guard|watch|knight|arms|sergeant|fighter|castellan|herald|soldier|captain/.test(role) ? 'knight' : /priest|acolyte|sister|almoner|hermit|sexton|widow/.test(role) ? 'cleric'
  : /scholar|librarian|copyist|apothecary|herb|jeweller|gem|assayer|scribe|clerk|skald|bard|player/.test(role) ? 'mage' : null;
/* names that fit their roles (iq-m5-111, the quest rework's quick fixes: "Sten Shaw, serving lass"): a role that is a
   woman's or a man's keeps a first name to match. The name is drawn as before and only its first name changed by a hash,
   so nothing else drawn for the place moves */
const FEM_FIRST = new Set(['Ada', 'Alys', 'Bertha', 'Cass', 'Dagny', 'Edda', 'Fenna', 'Greta', 'Hesper', 'Ines', 'Jutta', 'Lena', 'Maude', 'Nell', 'Odile', 'Pia', 'Rhoswen', 'Saya', 'Tilde', 'Ulla', 'Vera', 'Yara',
  'Agathe', 'Clemence', 'Elsbeth', 'Gudrun', 'Ilka', 'Kerstin', 'Mirela', 'Oriel', 'Ragnhild', 'Sabine', 'Ursel', 'Wilda']);
const EITHER = new Set(['Quinn', 'Wynn', 'Kit']);
const FEM_ROLE = /\b(lass|maid|chambermaid|lady|sister|widow|washerwoman|fishwife|seamstress|masseuse|wife|barmaid|nun|mother)\b/, MALE_ROLE = /(-boy|'s boy|\bfootman|\bwatchman|\bcustoms man|\bbrother|\bfather)\b/;
export const sexOf = name => { const f = String(name || '').split(' ')[0]; return EITHER.has(f) ? null : FEM_FIRST.has(f) ? 'f' : 'm'; };
function fitName(n, role, used, i){
  const want = FEM_ROLE.test(role) ? 'f' : MALE_ROLE.test(role) ? 'm' : null, first = n.split(' ')[0], have = sexOf(n); if (!want || !have || have === want) return n;
  const pool = FIRST.filter(f => !EITHER.has(f) && (want === 'f') === FEM_FIRST.has(f)), rest = n.slice(first.length);
  for (let k = 0; k < pool.length; k++){ const m = pool[(hashSeed('fitname', n, i) + k) % pool.length] + rest; if (!used.has(m)){ used.delete(n); used.add(m); return m; } }
  return n; }
const POP = new Map();
export function population(placeId){
  if (POP.has(placeId)) return POP.get(placeId);
  const P = placeById(placeId); if (!P){ POP.set(placeId, []); return []; }
  const r = rng(hashSeed('people', placeId)), out = [], used = new Set(), name = byname => {
    for (let k = 0; k < 40; k++){ const n = `${r.pick(FIRST)} ${byname && r() < .35 ? 'the ' + byname : r.pick(FAMILY)}`; if (!used.has(n)){ used.add(n); return n; } }
    let i = 2, n; do n = `${r.pick(FIRST)} ${r.pick(FAMILY)} ${i++}`; while (used.has(n)); used.add(n); return n; };
  const add = (role, work, head) => { const traits = r.shuffle(NPC_TRAITS.slice()).slice(0, 1 + (r() < .5 ? 1 : 0));
    out.push({id: `${placeId}:${out.length}`, name: fitName(name(role.replace(/^(apprentice |serving |gate |fencing )/, '')), role, used, out.length), role, cls: CLS_OF(role) || r.pick(['knight', 'ranger', 'mage', 'cleric']), work, home: r.pick(P.districts), traits, ties: [], head: !!head}); };
  // every service has its head and, in bigger places, hands
  for (const s of P.services){ const S = STAFF[s] || ['keeper']; add(S[0], s, true); for (let i = 1; i < Math.min(S.length, 1 + Math.ceil(P.size*.7)); i++) add(S[i], s, false); }
  while (out.length < P.pop) add(r.pick(FOLK[P.kind] || FOLK.town), null, false);
  // ties: families share a name, and some love, hate or owe each other
  const N = out.length, pickOther = i => { const j = r.int(0, N - 1); return j === i ? (j + 1) % N : j; };
  for (let i = 0; i < N; i++){ const p = out[i];
    if (r() < .25){ const j = pickOther(i), q = out[j], fam = p.name.split(' ').pop(); if (!q.ties.some(t => t.id === p.id)){ p.ties.push({k: 'kin', id: q.id}); q.ties.push({k: 'kin', id: p.id}); if (!/^the$|^\d+$/.test(fam) && !q.name.startsWith(q.name.split(' ')[0] + ' the')) q.kinName = fam; } }
    if (r() < .08){ const j = pickOther(i); p.ties.push({k: 'love', id: out[j].id}); out[j].ties.push({k: 'love', id: p.id}); }
    if (r() < .08){ const j = pickOther(i); p.ties.push({k: 'rival', id: out[j].id}); out[j].ties.push({k: 'rival', id: p.id}); }
    if (r() < .06){ const j = pickOther(i); p.ties.push({k: 'debt', id: out[j].id}); } }
  POP.set(placeId, out); return out;
}
export const personById = id => { if (!id) return null; const pl = id.slice(0, id.lastIndexOf(':')); return population(pl)[+id.slice(id.lastIndexOf(':') + 1)] || null; };
const worksAt = (placeId, service) => population(placeId).filter(p => p.work === service);

/* ------------------------------------------------------------------ the guild's life record */
export function fixLife(g){
  const L = g.life || (g.life = {}), D = {v: 1, place: null, since: 0, acts: {}, log: [], quests: [], qn: 1, npcs: {}, places: {}, news: [], happen: [], lastDay: -1, stays: 0, tally: {gold: 0, invest: 0, xp: 0, items: 0, renown: 0, quests: 0}};
  for (const k in D) if (L[k] === undefined) L[k] = D[k]; return L;
}
const placeRec = (L, id) => L.places[id] || (L.places[id] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1});
const npcRec = (L, id) => L.npcs[id] || (L.npcs[id] = {rel: {}, met: 0});
const hourOf = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0) / HOUR);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const relWord = v => v > .6 ? 'devoted' : v > .3 ? 'warm' : v > .08 ? 'friendly' : v > -.08 ? 'neutral' : v > -.3 ? 'cool' : 'hostile';
function feed(g, text, o){ const R = g.realm; if (!R) return; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
function stayingAt(g){ const T = g.realm && g.realm.trip; return T && T.phase === 'home' && !T.hunt && T.place && placeById(T.place) ? T.place : null; }      /* (out on a great beast's hunt: not living the town's life, iq-m5-277) */

/* ------------------------------------------------------------------ word pools for the stories */
const W = {
  food: ['a bowl of eel stew', 'hot mutton pies', 'black bread and dripping', 'a roast capon', 'spiced lentils', 'a plate of oysters', 'barley broth', 'honey cakes', 'smoked trout', 'pease pudding', 'a ham hock', 'cheese and onions', 'blood sausage', 'a trencher of stew'],
  drink: ['dark ale', 'cider', 'mulled wine', 'mead', 'small beer', 'plum brandy', 'pine-needle tea', 'barley wine', 'a sour red', 'apple brandy'],
  song: ['"The Drowned Bell"', '"Oswin\'s Last Road"', '"Seven Kings Under Stone"', '"The Miller\'s Daughter"', '"Lanterns on the Grey"', '"The Ash Comes Down"', '"Three Ravens"', '"The Long Stair"', '"A Coat of Frost"', '"The Saint Who Swam"'],
  topic: ['the price of salt', 'the old king\'s ghost', 'a wolf seen by the road', 'the Cult\'s marks on the bridges', 'the arena season', 'a two-headed calf', 'the noble houses\' feud', 'the harvest', 'the guild\'s last contract', 'a smuggler\'s cave',
    'the bishop\'s debts', 'a comet seen last week', 'the river rising', 'who poisoned the miller\'s dog', 'a duel at dawn', 'the new tax on ale', 'the Ashgate', 'a ghost ship off the coast', 'the lost heir of Morrandt', 'the cost of a good sword'],
  game: ['knucklebones', 'Find the Lady', 'dice', 'arm-wrestling', 'darts', 'a drinking match', 'nine men\'s morris', 'a game of tables'],
  oath: ['by the Grey', 'by Oswin\'s beard', 'by every saint', 'by the old kings', 'on my mother\'s grave'],
  view: ['the rooftops', 'the harbour lights', 'the river', 'the mountains', 'the market crowd', 'the castle walls', 'the fen at dusk'],
  ware: ['a lucky charm', 'a carved bone die', 'a pair of warm gloves', 'a whetstone', 'a tin of salve', 'a pressed flower', 'a map of the roads', 'a silver ring', 'a flask', 'a hooded lantern']
};
const pick = (r, a) => a[Math.floor(r()*a.length)];

/* ------------------------------------------------------------------ the activities
   at: the service it happens in (the city scene walks the hero there); h: hours [min, max]; when: 'day' | 'night' | 'any';
   need: weights on the hero's needs; trait / cls: likes; cond(ctx): may it happen; say: lines while at it;
   out: weighted outcomes [w, effects, text, luck]; luck 1 / -1 marks a lucky or unlucky turn of the dice (told in words).
   Effects: mood, xp (share of a level), gold (in units, the price of a draught at the guild's level), renown, rep
   (house), regard (the place), bond (with another member), rel (with the person), book, gem, temper, item, recruit,
   rumour, named, cult, wound (hours), quest (offer one), draughts, heal. */
const A = [];
const act = (id, title, at, h, when, need, out, o) => A.push(Object.assign({id, title, at, h, when, need, out}, o || {}));
// rest, food and drink
act('sleep', 'asleep upstairs for the night', 'inn', [6, 8], 'night', {rest: 3}, [[1, {mood: .04, heal: 1, gold: -.3}, '{hero} sleeps soundly upstairs at the {lodge} in {place}.'], [.3, {mood: -.02, gold: -.3}, '{hero} sleeps badly: {npc2} snores like a saw through the wall.']],
  {say: ['Goodnight.', 'Wake me at dawn.', '*snores*', 'Proper bed. At last.', 'Not a single rat. Bliss.', 'Don\'t let me oversleep.', 'Who\'s on watch? Nobody? Lovely.', 'These sheets are almost clean.', 'Mm. Five more minutes.']});
act('meal', 'eating at the inn', 'inn', [1, 2], 'any', {rest: .8, fun: .6}, [[1, {mood: .06, gold: -.3}, '{hero} eats {food} at the {inn}; {npc} keeps the plates coming.'], [.4, {mood: .08, rel: .08}, '{npc} saves {hero} {food} from the bottom of the pot, and won\'t take a penny for it.']],
  {say: ['Smells good.', 'More, please.', 'Best {food} this side of the Grey.', 'Pass the salt.', 'Hot food. Real hot food.', 'Better than trail rations.', 'I\'ll have {food}, twice.', 'Compliments to the cook!', 'Save me the crust.']});
act('drink', 'drinking at the tavern', 'tavern', [2, 3], 'night', {fun: 1.2, bond: .4}, [[1, {mood: .1, gold: -.8, bondAll: .03}, '{hero} drinks {drink} with the Company at the {tavern}, and the talk turns to {topic}.'],
  [.4, {mood: .06, gold: -.8, rumour: 1}, '{hero} buys {npc} a {drink}. In return, a tale: {rumour}'], [.15, {mood: -.08, gold: -1.2, wound: 2, regard: -1}, 'Too much {drink}. {hero} picks a fight with a carter and wakes with a split lip.', -1]],
  {say: ['To the guild!', 'Another round!', 'Here\'s to {site}.', 'To absent friends.', 'One more {drink}, then bed.', 'Who\'s paying? Not me.', 'This {drink} is criminal.', 'To the Company!', 'Here\'s mud in your eye.'], trait: {cheerful: .5, grumpy: -.2}});
act('carouse', 'carousing', 'tavern', [3, 4], 'night', {fun: 1.5}, [[1, {mood: .15, gold: -1.5, renown: 1}, '{hero} dances on a table at the {tavern}; {place} will talk of it for a week.'], [.3, {mood: .05, gold: -2.5}, '{hero} stands the whole {tavern} a round. A costly kind of fame.']],
  {cond: c => c.mood < .5, trait: {cheerful: .6, lazy: .3}, say: ['Music!', 'Who\'s buying?', 'Up on the table!', 'Faster, fiddler!', 'Everyone dance!', 'A toast to nobody in particular!']});
act('bath', 'at the bathhouse', 'bathhouse', [1, 2], 'day', {rest: 1.2, heal: .6}, [[1, {mood: .1, gold: -.6, heal: 1}, '{hero} soaks the road out of their bones at the bathhouse; {npc} works the knots out of a shoulder.']], {say: ['Ahh.', 'Hotter.', 'Dungeon grime, be gone.', 'I can feel my toes again.', 'Pass the soap.', 'Scrub harder.']});
// the places added with the town rework (28 Oct): the armourer, the spa, the tailor, the bakery, the counting house, the gardens, the churchyard
act('spa', 'at the spa', 'spa', [2, 3], 'day', {rest: 1.5, heal: 1}, [[1, {mood: .12, heal: 1, gold: -.8}, '{hero} spends an afternoon in the hot pools of {place}; {npc} brings cold water and warm towels.'],
  [.3, {mood: .14, bondAll: .03, gold: -.8}, 'The Company soaks together at the spa in {place} and, for once, nobody talks about dungeons.']], {say: ['Bliss.', 'I could stay here.', 'Hotter.', 'Every ache, melting.', 'No talking shop in the pool.', 'Somebody fetch cold water.', 'Wake me at supper.', 'Worth every coin.', 'Even my scars feel better.']});
act('fitting', 'at the armourer', 'armoury', [2, 3], 'day', {gear: 2}, [[1, {temper: 1, rel: .05}, '{npc} the {role} refits {hero}\'s straps and rivets at the armourer\'s in {place}; it sits better than it has in weeks.'],
  [.3, {temper: 1, rel: .1, mood: .05}, '{npc} takes one look at {hero}\'s kit and tuts, then puts it right properly: "for the guild that cleared {site}".', 1]], {cond: c => c.temperable, say: ['Too tight.', 'Better.', 'Mind the old dent.', 'Loosen the left strap a touch.', 'That buckle\'s new.', 'Feels like a second skin.']});
act('racks', 'looking over the armourer\'s racks', 'armoury', [1, 2], 'day', {gear: .8, fun: .3}, [[1, {mood: .04}, '{hero} tries on a helm at the armourer\'s in {place} and decides it pinches.'],
  [.4, {mood: .05, rel: .06}, '{npc} shows {hero} a breastplate from the old wars, still dented where the spear went in.']]);
act('tailor', 'at the tailor', 'tailor', [1, 2], 'day', {gear: .5, fame: .5}, [[1, {mood: .06, gold: -.6, rel: .05}, '{npc} lets out {hero}\'s travelling cloak and sews the tears shut.'],
  [.3, {mood: .1, gold: -1, renown: 1}, '{hero} walks out of the tailor\'s in {place} in a new coat; heads turn in {district}.']], {say: ['Not too tight.', 'Is this the fashion?', 'Room for a mail shirt, please.', 'Darker. It hides the stains.', 'Can you mend this burn?', 'Pockets. Lots of pockets.']});
act('bakery', 'at the bakery', 'bakery', [1, 1], 'day', {rest: .4, fun: .4}, [[1, {mood: .05, gold: -.2}, '{hero} buys a warm loaf at the bakery in {place} and eats half of it on the step.'],
  [.3, {mood: .06, rel: .1}, '{npc} slips {hero} a honey cake for the road and waves away the coin.']], {say: ['Still warm!', 'Two, please.', 'That smell!', 'One for now, one for later.', 'Is that honey on top?', 'Crumbs for the road.']});
act('counting', 'at the counting house', 'bank', [1, 2], 'day', {coin: 1}, [[1, {gold: .4, rel: .03}, '{hero} changes the Company\'s foreign coin at the counting house; {npc} counts it twice and takes a fair cut.'],
  [.25, {gold: .8, rel: .06}, '{npc} at the counting house knows a buyer for the old coins the Company found at {site}.']]);
act('gardens', 'walking in the gardens', 'gardens', [1, 2], 'day', {fun: .8, rest: .5, bond: .3}, [[1, {mood: .08}, '{hero} walks the gardens of {place} among the roses and the fountains.'],
  [.4, {mood: .1, bondAll: .03}, '{hero} and {mate} sit by the fountain in the gardens of {place}, talking of nothing much.'], [.2, {mood: .1, rel: .1}, '{npc} the {role} shows {hero} the old lady\'s rose that blooms out of season.']], {say: ['Peaceful.', 'Smell that.', 'Look at those roses.', 'No monsters in here.', 'Listen to the fountain.', 'I could sit here all day.']});
act('graves', 'at the churchyard', 'cemetery', [1, 1], 'any', {faith: 1}, [[1, {mood: .04}, '{hero} stands a while in the churchyard of {place}, remembering the guild\'s dead.'],
  [.3, {mood: .03, rel: .06}, '{npc} the {role} tells {hero} who lies under each stone, and how most of them died.']], {say: ['Rest well.', 'We remember you.', 'Quiet now, friends.']});
// town events (one a day at most in each place, see TOWN_EVENTS): the Company joins in while it is there
act('tourney', 'in the tournament', 'arena', [3, 4], 'day', {fame: 1.5, train: .8}, [[1, {xp: .01, gold: 6, renown: 5, mood: .15}, 'LUCKY! {hero} wins the tournament at the arena of {place}; a laurel and a purse, and the crowd chants the guild\'s name.', 1],
  [1.2, {xp: .005, mood: -.04, renown: 1}, '{hero} is unhorsed in the second round of the tournament at {place}, and walks off to cheers all the same.'], [.25, {xp: .004, wound: 6, mood: -.06}, '{hero} takes a lance in the ribs at the tournament in {place}: bruised, nothing broken.']], {event: 'tourney', cond: c => !c.hurt, say: ['For the guild!', 'Lower your lance!', 'Hold that horse steady!', 'Watch the colours fly!', 'One more pass!', 'Cheer louder!']});
act('marketday', 'at the market day', 'market', [2, 3], 'day', {coin: 1, fun: .8}, [[1, {gold: -.5, mood: .07, item: 'trinket'}, '{hero} works through market day in {place} and comes back with {ware} at half the usual price.'],
  [.4, {mood: .08, rel: .08}, '{hero} spends market day helping {npc} at a stall in {district}, and is paid in pies.']], {event: 'market', say: ['How much?', 'Two for one!', 'Look at all these stalls!', 'Is that {ware}? I need it.', 'Not at that price.', 'Mind your purse here.']});
act('firefight', 'fighting the fire', null, [2, 3], 'any', {fame: 1, faith: .8}, [[1, {regard: 4, renown: 2, mood: .05, xp: .003}, '{hero} joins the bucket line when {district} catches fire; by dawn the flames are out and the street knows the guild.'],
  [.35, {regard: 7, renown: 3, mood: .06, wound: 4}, 'LUCKY! {hero} carries a child out of a burning house in {district}, singed but whole. {place} will not forget it.', 1]], {event: 'fire', cond: c => !c.hurt, say: ['More water!', 'Get back!', 'Pass the buckets!', 'Anyone still inside?', 'Wet the next roof!', 'Keep the line moving!']});
act('tend', 'tending the fevered', 'temple', [3, 4], 'any', {faith: 1.5, heal: .3}, [[1, {regard: 3, xp: .004, mood: .03}, '{hero} helps {npc} tend the fevered at the temple of {place}; three are on their feet by evening.'],
  [.3, {regard: 5, mood: .08, rel: .12}, '{npc} thanks {hero} by name when the fever breaks in {place}. The temple lights a candle for the guild.']], {event: 'fever', cls: {cleric: 2}, say: ['Drink this.', 'Rest now.', 'The fever\'s breaking.', 'Cool cloth, quickly.', 'Keep them warm.', 'Slowly. Sip it slowly.']});
// a town the guild pays to rebuild (sim/works.js W2): the Company lends a hand while it is there (round 6: the town's
// recruit and its thank-you quest come only if the Company helped, sim/works.js rebuildHelpHour counts the hours)
act('rebuild', 'helping rebuild the town', null, [3, 5], 'day', {fame: 1, faith: .6, bond: .5, quest: 1.2}, [[1, {regard: 2, mood: .04, xp: .002, bondAll: .02}, '{hero} hauls timber and stone with the builders of {place}; the burned street is rising again.'],
  [.3, {regard: 3, mood: .06, rel: .08}, '{hero} works beside {npc} on a new roof in {district} until the light goes; {npc} will not hear a word against the guild after that.']], {cond: c => c.rebuilding && !c.hurt, say: ['Mind the beam!', 'Pass me that.', 'Up she goes!', 'Another course of stone.', 'Nearly there.', 'Steady on the ladder.']});
act('procession', 'watching the procession', null, [1, 2], 'day', {fame: .8, fun: .6}, [[1, {rep: 4, mood: .05}, '{hero} watches {house}\'s procession pass through {district}; the herald nods to the guild\'s colours.'],
  [.3, {rep: 8, mood: .08, renown: 1}, 'A knight of {house} rides out of the procession to clasp {hero}\'s hand; the street sees it.']], {event: 'procession'});
act('preacher', 'shouting down the Cult preacher', null, [1, 2], 'day', {faith: 1, fame: .6}, [[1, {cult: -1, regard: 2, mood: .04}, '{hero} shouts down the Cult preacher in {district} until the crowd drifts away.'],
  [.3, {cult: -2, regard: 3, renown: 1}, 'LUCKY! {hero} follows the Cult preacher out of {place} and finds his meeting place; the watch does the rest.', 1]], {event: 'preacher', cond: c => !c.hurt});
act('stroll', 'walking the streets', null, [1, 2], 'day', {fun: .6, lore: .3}, [[1, {mood: .05}, '{hero} walks {district}, watching {view}.'], [.3, {mood: .04, rumour: 1}, '{hero} overhears two {folk}s in {district}: {rumour}'], [.2, {mood: .06, item: 'trinket', gold: -.5}, '{hero} buys {ware} from a barrow in {district}.']],
  {say: ['Busy today.', 'Look at that.', 'Fine town.', 'Nice to walk without a map.', 'Smell that? Fresh bread.', 'Look at {view}.', 'Mind the cart!', 'Lovely old houses.', 'Busier than Greywater.']});
act('sightsee', 'seeing the sights', null, [2, 3], 'day', {lore: .7, fun: .5}, [[1, {mood: .08, xp: .002}, '{hero} sees the sights of {place} with {npc} as guide: {sight}.']], {cond: c => c.P.size >= 3, trait: {curious: .8}, say: ['So that\'s the {sight}!', 'Bigger than in the songs.', 'I\'ll tell the hall about the {sight}.']});
// food for the soul
act('pray', 'praying at the temple', 'temple', [1, 2], 'any', {faith: 2, heal: .5}, [[1, {mood: .08, heal: 1}, '{hero} prays at the temple of {place}. {npc} lights a candle for the Company.'], [.3, {mood: .12, regard: 1}, '{hero} kneels beside {npc} for the evening office; the town sees the guild at its prayers.']],
  {cls: {cleric: 1}, trait: {pious: 1.5, superstitious: .6}, say: ['Light keep us.', 'For the fallen.', 'Watch over the Company.', 'Give us a quiet road.', 'For those still out there.', 'Grant us one more clear.']});
act('confess', 'at confession', 'temple', [1, 1], 'day', {faith: 1, fun: -.2}, [[1, {mood: .1}, '{hero} confesses to {npc} what happened at {site}. It helps more than {hero} thought it would.']], {cond: c => c.mood < 0, trait: {pious: 1}});
act('almsgiving', 'giving alms', 'poorhouse', [1, 2], 'day', {faith: .8, fame: .4}, [[1, {mood: .1, gold: -1, regard: 2, rel: .1}, '{hero} gives alms at the poorhouse; {npc} blesses the guild\'s name.']], {cond: c => c.gold > 20, trait: {pious: 1, greedy: -1.5}});
act('blessing', 'seeking a blessing', 'shrine', [1, 1], 'day', {faith: 1.2, heal: .4}, [[1, {mood: .08, heal: 1}, 'The hermit at the shrine blesses {hero}\'s blade and mutters about {topic}.'], [.2, {mood: .05, rumour: 1}, 'The hermit at the shrine has seen things on the road: {rumour}']], {say: ['Bless this steel.', 'Keep my edge true.', 'Light on the blade.']});
act('heal', 'having wounds dressed', 'temple', [2, 3], 'any', {heal: 3}, [[1, {heal: 4, mood: .04, gold: -1}, '{npc} cleans and dresses {hero}\'s wounds at the temple.']], {cond: c => c.hurt, say: ['Careful with that.', 'Ow.', 'Not the stitches!', 'Is it bad? Be honest.', 'That stings.', 'Thank you. Truly.']});
act('physic', 'buying physic', 'apothecary', [1, 1], 'day', {heal: 2, gear: .3}, [[1, {heal: 2, gold: -1, draughts: 1}, '{hero} buys salve and a draught from {npc} the {role}.'], [.3, {heal: 3, gold: -1, draughts: 2, rel: .05}, '{npc} mixes {hero} something strong for the road, and throws in a second flask.', 1]],
  {say: ['What\'s in it?', 'Does it taste as bad as it smells?', 'Two flasks, for the road.']});
// coin and luck
act('dice', 'gambling', 'tavern', [1, 2], 'night', {coin: 1.2, fun: .8}, [[1, {gold: 3, mood: .08}, 'LUCKY! {hero} wins at {game} against {npc}. Three draughts\' worth.', 1], [1.15, {gold: -3, mood: -.06}, '{hero} loses at {game} to {npc} and swears {oath} it was crooked.', -1], [.3, {gold: 8, mood: .15, rel: -.1}, 'A run of luck nobody believes: {hero} takes {npc} for a small fortune at {game}.', 1]],
  {trait: {greedy: 1.2, cautious: -1}, say: ['Double or nothing.', 'Roll!', 'Come on, sixes!', 'Luck owes me one.', 'You\'re cheating. Again.', 'Last game. Promise.']});
act('oddjob', 'doing odd jobs', 'market', [2, 4], 'day', {coin: 1.5, train: .2}, [[1, {gold: 2.5, mood: -.02, regard: 1}, '{hero} hauls crates for {npc} the {role} all morning. Honest coin.'], [.4, {gold: 3, rel: .1}, '{hero} mends {npc}\'s stall roof and is paid in coin and gossip.']],
  {trait: {strong: .5, lazy: -1, greedy: .6}, say: ['Where d\'you want it?', 'Heavier than it looks.', 'Honest work, this.']});
act('bounty', 'collecting a small bounty', 'barracks', [2, 3], 'day', {coin: 1.2, fame: 1, train: .3}, [[1, {gold: 4, xp: .003, renown: 1}, '{hero} brings in a cutpurse for {npc} the {role}: a small bounty.'], [.3, {gold: 2, wound: 3, xp: .004}, 'The cutpurse had friends. {hero} brings him in anyway, bruised.', -1]],
  {cls: {knight: .5, ranger: .5}, trait: {brave: .6}});
act('haggle', 'haggling at the market', 'market', [1, 2], 'day', {coin: .8, gear: .6}, [[1, {gold: 1.5, rel: -.03}, '{hero} sells odds and ends to {npc} and haggles {npc} up a third.', 1], [.8, {gold: .5}, '{hero} haggles with {npc} over a sack of old buckles and gets about what they were worth.'], [.5, {gold: -1, mood: -.03}, '{npc} the {role} talks rings round {hero}.', -1]],
  {trait: {greedy: .8}, say: ['That\'s robbery.', 'Final offer.', 'Half that, and I\'ll think on it.', 'Seen it cheaper elsewhere.', 'Throw in {ware} and we\'re done.', 'You drive a hard bargain.']});
act('arena', 'fighting in the arena', 'arena', [2, 3], 'day', {fame: 1.5, coin: 1.1, train: .6}, [[1, {xp: .008, gold: 5, renown: 3, mood: .1}, 'LUCKY! {hero} wins three bouts in the arena of {place}; the crowd chants the guild\'s name.', 1], [1, {xp: .006, gold: -1, wound: 4, mood: -.05}, '{hero} loses to {npc} the {role} in the arena, and limps off to cheers anyway.', -1], [.6, {xp: .007, gold: 2, renown: 1}, '{hero} fights {npc} to a draw. The bookmakers are furious.']],
  {cls: {knight: .6, ranger: .3}, trait: {glory: 1.5, brave: .6, cautious: -1}, cond: c => !c.hurt, who: /fighter|master/, say: ['Come on then!', 'For the guild!', 'Is that all you\'ve got?', 'The crowd\'s on our side!', 'Keep your guard up!', 'One more bout!']});
act('duel', 'duelling a rival', 'arena', [1, 2], 'day', {fame: 1.2}, [[1, {xp: .006, renown: 4, mood: .12}, '{hero} duels a hero of {rival} before the crowd, and wins clean.', 1], [.9, {xp: .005, renown: -1, mood: -.1, wound: 3, regard: -1}, '{hero} loses a duel to a hero of {rival}. They\'ll not hear the end of it.', -1]],
  {cond: c => c.rival, trait: {glory: 1.2, proud: .5}});
act('wager', 'betting on the fights', 'arena', [2, 3], 'day', {coin: .8, fun: .9}, [[1, {gold: 3, mood: .08}, '{hero} backs the underdog with {npc} the {role}, and the underdog wins.', 1], [1.2, {gold: -2.5, mood: -.04}, '{hero}\'s fighter goes down in the first round.', -1]], {trait: {greedy: .8}});
// gear and craft
act('temper', 'with the smith', 'smithy', [3, 5], 'day', {gear: 2}, [[1, {temper: 1, rel: .05}, '{npc} the {role} hones {hero}\'s {item} at the forge in {place}.'], [.25, {temper: 1, rel: .12, mood: .05}, '{npc} works {hero}\'s {item} by hand and won\'t take full price: "for the guild that cleared {site}".', 1]],
  {cond: c => c.temperable, say: ['Mind the edge.', 'How long?', 'Can you take that nick out?', 'Sharp enough to shave?', 'Balance it a touch forward.', 'It\'s been through {site}.']});
act('masterwork', 'at the great forge', 'forge', [4, 6], 'day', {gear: 2.5}, [[1, {temper: 1, xp: .002}, 'At the great forge of {place}, {npc} the {role} folds new steel into {hero}\'s {item}.'], [.3, {temper: 1, gem: .5}, 'The great forge works {hero}\'s {item}, and {npc} finds a stone in the slag worth setting.', 1]], {cond: c => c.temperable});
act('browse', 'browsing the armourers', 'market', [1, 2], 'day', {gear: 1.2}, [[1, {item: 'gear'}, '{hero} finds {itemname} on {npc}\'s stall and the Steward will judge if it\'s worth keeping.'], [1, {mood: -.02}, '{hero} looks over every blade in the market and finds nothing better than what they have.']],
  {cond: c => c.gold > 40, trait: {curious: .5}});
act('jeweller', 'at the jeweller\'s', 'jeweller', [1, 2], 'day', {gear: 1, coin: .3}, [[1, {gem: 1, gold: -3}, '{npc} the {role} sells {hero} a cut stone for the guild\'s sockets.'], [.4, {gold: 2}, '{hero} has a ring valued; {npc} buys a loose stone off the guild.']], {cond: c => c.gold > 60});
act('whetstone', 'mending kit', 'stables', [1, 2], 'day', {gear: .6, rest: .3}, [[1, {mood: .03}, '{hero} oils harness and mends straps at the stables with {npc}.']]);
// learning and training
act('drill', 'drilling at the hall of arms', 'arms', [2, 4], 'day', {train: 2, fame: .2}, [[1, {xp: .008, mood: .02}, '{npc} the {role} drills {hero} until the sun is low.'], [.3, {xp: .012, rel: .1}, '{npc} shows {hero} an old guard from the border wars. It will save a life one day.', 1], [.2, {xp: .006, wound: 2}, '{hero} takes a practice blade to the ribs. {npc} says it was a lesson.', -1]],
  {cls: {knight: .5}, trait: {lazy: -1, strong: .4}, cond: c => !c.hurt, say: ['Again.', 'Show me that again.', 'Slower, then faster.', 'My shield arm\'s dead.', 'Where did you learn that?', 'One more form.']});
// the training yard (iq-m5-052, the user's point 2): every town has one; a hero of the Company with nothing better wanted
// drills there, and grows a little (sim/people.js DRILL: small, slow, capped)
act('yard', 'drilling at the training yard', 'yard', [1, 2], 'day', {train: 1.1}, [[1, {xp: .003, drill: 1}, '{hero} drills at the training yard of {place} until the dummies give up their straw.'],
  [.4, {xp: .003, drill: 1, mood: .03}, 'Children line the fence of the training yard in {place} to watch {hero} at the dummies.'], [.25, {xp: .004, drill: 1, regard: 1}, 'The young men of the watch in {place} come to the training yard to see how {hero} does it.']],
  {cond: c => !c.hurt, say: ['Again.', 'Feet first, then the blade.', 'One more set.', 'Mind the straw.', 'Keep the guard up.', 'Slower. Now faster.', 'Good practice, this.', 'Arms like lead.']});
act('butts', 'at the butts', 'arms', [2, 3], 'day', {train: 1.5}, [[1, {xp: .007}, '{hero} shoots at the butts behind the hall of arms until their fingers are raw.'], [.3, {xp: .009, gold: 2}, '{hero} wins a shooting match at the butts and a purse with it.', 1]], {cls: {ranger: 1.2}, trait: {lazy: -.8}});
act('spar', 'sparring with the Company', null, [1, 2], 'day', {train: 1.2, bond: .8}, [[1, {xp: .005, bond: .05}, '{hero} and {mate} spar in {district} as a crowd gathers.'], [.3, {xp: .006, bond: .08, mood: .05}, '{mate} lands one on {hero}; they laugh about it all evening.']],
  {cond: c => c.mate, trait: {loyal: .5}});
act('study', 'reading at the library', 'library', [3, 5], 'day', {lore: 2, train: .5}, [[1, {xp: .006, mood: .03}, '{hero} reads the old chronicles in the library of {place} with {npc} turning the pages.'], [.25, {xp: .006, book: .25}, '{npc} the {role} finds {hero} a rare treatise in the stacks.', 1], [.3, {xp: .004, rumour: 1}, 'In a margin, {hero} finds a note: {rumour}']],
  {cls: {mage: 1}, trait: {bookish: 1.5, curious: .6, lazy: -.3}, say: ['Fascinating.', 'Hm.', 'Who wrote in this margin?', 'The old maps were better.', 'More candles, please.', 'This explains a great deal.']});
act('lore', 'asking about the dead', 'library', [2, 3], 'day', {lore: 1.5}, [[1, {xp: .004, rumour: 1}, '{npc} the {role} tells {hero} what the old rolls say of {site}.']], {trait: {bookish: 1}});
act('tutor', 'learning from a master', 'arms', [4, 6], 'day', {train: 2.5}, [[1, {xp: .012, gold: -1.5, rel: .08}, '{hero} pays {npc} for a day\'s tuition, and earns every coin of it.'], [.15, {xp: .012, gold: -1.5, book: 1}, '{npc} gives {hero} a well-thumbed book of forms when the lesson ends.', 1]],
  {cond: c => c.gold > 80, trait: {lazy: -1.5}});
act('hermit', 'sitting with the hermit', 'shrine', [2, 3], 'any', {lore: 1.2, faith: .5}, [[1, {xp: .003, mood: .05}, 'The hermit at the shrine tells {hero} of the old ways.'], [.08, {book: 1}, 'The hermit presses a mouldering book into {hero}\'s hands and will say no more.', 1]]);
// the people
act('gossip', 'gossiping', 'market', [1, 2], 'day', {fun: .8, lore: .6}, [[1, {rumour: 1, rel: .05}, '{npc} the {role} tells {hero}: {rumour}'], [.6, {mood: .04, rel: .06}, '{hero} and {npc} talk of {topic} until the market closes.']], {trait: {curious: .6}});
act('listen', 'listening at the inn', 'inn', [1, 2], 'night', {lore: .8, fun: .4}, [[1, {rumour: 1}, 'From the next table at the {inn}: {rumour}'], [.5, {mood: .03}, '{hero} listens to {npc} complain about {topic}.']]);
act('court', 'courting', 'tavern', [2, 3], 'night', {fun: 1, bond: .4}, [[1, {mood: .15, rel: .2}, '{hero} spends the evening in close talk with {npc}. The {tavern} pretends not to notice.'], [.5, {mood: -.08, rel: -.1}, '{npc} laughs at {hero}\'s best line. Not kindly.', -1]],
  {cond: c => c.mood > -.2, trait: {cheerful: .6, grumpy: -.4}});
act('help', 'helping out', null, [2, 3], 'day', {fame: .5, faith: .5, bond: .3}, [[1, {regard: 2, rel: .15, mood: .06}, '{hero} helps {npc} the {role} {chore}.'], [.5, {regard: 2, rel: .15, gold: 1}, '{hero} helps {npc} {chore}, and is paid in coin and {food}.']], {trait: {loyal: .4, cheerful: .4, lazy: -.8}});
act('mediate', 'settling a quarrel', 'market', [1, 2], 'day', {fame: .6}, [[1, {regard: 3, rel: .1}, '{hero} settles a quarrel between {npc} and {npc2} before it comes to knives.'], [.4, {regard: -1, rel: -.1}, '{hero} tries to settle a quarrel between {npc} and {npc2}; both turn on {hero} instead.', -1]]);
act('children', 'telling stories to children', null, [1, 1], 'day', {fun: .6, fame: .4}, [[1, {mood: .1, regard: 1}, '{hero} tells the children of {district} how the guild cleared {site}. It grows in the telling.']], {trait: {cheerful: .8, grumpy: -.6}});
act('song', 'singing with the bard', 'stage', [1, 2], 'night', {fun: 1.2}, [[1, {mood: .12, bondAll: .02}, '{hero} sings {song} with {npc} the {role}; the whole house joins the chorus.'], [.3, {mood: .1, renown: 1}, '{npc} makes a new verse about {known} for {song}.', 1]], {trait: {cheerful: .8}});
act('play', 'at the players\' stage', 'stage', [2, 3], 'night', {fun: 1.4}, [[1, {mood: .1, gold: -.5}, '{hero} watches the players do "The Fall of the Ashgate". {npc} plays a very fat Oswin.']]);
act('noble', 'calling at a manor', 'manor', [2, 3], 'day', {fame: 1, coin: .3}, [[1, {rep: 6, regard: 1}, '{hero} calls on {npc} the {role} of {house} at the manor, and talks of {topic} over wine.'], [.3, {rep: 12, quest: 1}, '{npc} of {house} has work for the guild.', 1], [.3, {rep: -3}, '{npc} keeps {hero} waiting an hour and then talks only of hunting.', -1]],
  {cond: c => c.P.services.includes('manor'), trait: {glory: .5, proud: .5, grumpy: -.5}, say: ['My lady.', 'My lord.', 'An honour, truly.', 'Fine wine, my lord.', 'The guild is at your service.', 'Most kind of you.']});
act('feast', 'at a feast', 'castle', [3, 4], 'night', {fame: 1, fun: 1}, [[1, {rep: 8, mood: .1, renown: 1}, 'The castellan of {place} feasts the guild in the great hall: {food} and {drink} until midnight.']], {cond: c => c.regard >= 10});
act('guildhall', 'at a guild hall', 'guild', [1, 2], 'day', {fame: .6, lore: .4}, [[1, {rumour: 1}, 'At the guild hall of {place}, {npc} the {role} trades news with {hero}: {rumour}'], [.5, {quest: 1}, '{npc} at the guild hall has a job too small for a guild and too big for a farmer.'], [.3, {renown: 1}, '{hero} reads the guild hall\'s roll of honour: the Company is on it.']]);
act('board', 'reading the notice board', 'board', [1, 1], 'day', {lore: .8, coin: .8, fame: .4}, [[1, {quest: 1}, '{hero} reads the notices in {place} and takes one down.'], [1, {rumour: 1}, 'A notice on the board in {place}: {rumour}']]);
act('recruit', 'talking to a hopeful', 'tavern', [1, 2], 'any', {fame: .4, bond: .3}, [[1, {recruit: 1}, 'A young {cls} at the {tavern} asks {hero} how to join the guild. {hero} gives them the road to the hall.'], [1, {mood: .03}, '{hero} buys a would-be hero a drink and talks them out of it.']],
  {cond: c => c.recruitRoom});
act('watch', 'standing a watch', 'barracks', [3, 4], 'night', {fame: .4, train: .4}, [[1, {xp: .004, regard: 2, gold: 1.5}, '{hero} stands the night watch on the walls of {place} with {npc}, for a watchman\'s wage.'], [.15, {xp: .006, cult: -1, regard: 3}, 'On watch, {hero} and {npc} catch a cultist chalking the gate.', 1]],
  {cls: {knight: .5}, trait: {vigilant: 1, lazy: -1}});
act('cult', 'hunting cultists', null, [2, 4], 'night', {fame: .8}, [[1, {cult: -2, xp: .005, wound: 2}, '{hero} follows a hooded man through {district} and breaks up a cell of the Ashen Cult.', 1], [1, {cult: 1}, '{hero} follows a hooded man through {district} and loses him.', -1]],
  {cond: c => c.cult >= 30, trait: {vigilant: .8, brave: .6}});
// the place's own trades
act('docks', 'at the docks', 'docks', [2, 3], 'day', {coin: .8, lore: .4}, [[1, {gold: 2, rumour: 1}, '{hero} helps unload a ship from the far islands; {npc} the {role} talks of {topic}.'], [.2, {item: 'trinket', gold: -1}, 'A sailor sells {hero} {ware} from beyond the sea.']]);
act('fishing', 'fishing', 'fishmarket', [2, 3], 'day', {fun: .8, rest: .4}, [[1, {mood: .08, gold: .5}, '{hero} goes out with {npc} at dawn and comes back smelling of herring.']], {trait: {lazy: .4}});
act('mine', 'down the mine', 'mine', [3, 4], 'day', {coin: 1, train: .5}, [[1, {gold: 3, xp: .004, mood: -.03}, '{hero} takes a shift down the mine with {npc}. Black lungs, honest pay.'], [.15, {gem: 1}, 'Deep in the mine, {hero} turns up a stone {npc} swears is worth cutting.', 1], [.1, {wound: 4, gold: 1}, 'A prop gives way; {hero} is dug out by {npc}, coughing.', -1]],
  {trait: {strong: .8, lazy: -1}});
act('longhouse', 'in the longhouse', 'longhouse', [2, 4], 'night', {fun: 1, bond: .6}, [[1, {mood: .1, bondAll: .03}, 'The skald of {place} sings the Company into the saga of {site}.']]);
act('stables', 'at the stables', 'stables', [1, 2], 'day', {rest: .4, fun: .4}, [[1, {mood: .05}, '{hero} helps {npc} shoe a cart horse that bites.']]);
act('market', 'buying supplies', 'market', [1, 1], 'day', {gear: .5}, [[1, {draughts: 1, gold: -1}, '{hero} buys draughts and bandages from {npc} for the road.']], {cond: c => c.draughts < 4});
// with the Company
act('talk', 'talking with the Company', 'inn', [1, 2], 'night', {bond: 1.5}, [[1, {bond: .08, mood: .05}, '{hero} and {mate} sit up late at the {inn}, talking about {topic}.'], [.4, {bond: .12}, '{hero} tells {mate} about home. {mate} listens.']], {cond: c => c.mate, trait: {loyal: .8}});
act('quarrel', 'arguing', 'inn', [1, 1], 'any', {bond: -.3}, [[1, {bond: -.08, mood: -.06}, '{hero} and {mate} argue about who froze at {site}.']], {cond: c => c.mate && c.mood < -.1, trait: {grumpy: 1.5, cheerful: -1}});
act('plan', 'planning the next contract', 'inn', [1, 2], 'day', {lore: .6, bond: .5}, [[1, {xp: .003, bondAll: .02}, 'The Company bends over a map at the {inn}: {hero} has ideas about {site}.']], {trait: {bookish: .5, vigilant: .5}});
act('letters', 'writing letters', 'inn', [1, 1], 'any', {rest: .4, bond: .2}, [[1, {mood: .05}, '{hero} writes home from {place}.']], {trait: {loyal: .6}});
act('gift', 'buying a gift', 'market', [1, 1], 'day', {bond: 1.2}, [[1, {bond: .1, gold: -.5, mood: .04}, '{hero} buys {ware} at the market for {mate}.']], {cond: c => c.mate, trait: {loyal: .6, cheerful: .4}});
act('pilgrims', 'talking with pilgrims', 'temple', [1, 2], 'any', {lore: .8, faith: .5}, [[1, {rumour: 1, mood: .03}, 'Pilgrims on the temple steps tell {hero}: {rumour}']], {trait: {curious: .5, pious: .5}});
act('hunt', 'hunting', null, [3, 5], 'day', {fun: .8, train: .6, coin: .4}, [[1, {xp: .005, gold: 1.5, mood: .08}, '{hero} hunts the hills above {place} with {npc} and brings back a stag.'], [.4, {xp: .004, mood: -.03}, '{hero} and {npc} walk the hills all day and see nothing but crows.', -1]],
  {cond: c => c.P.kind === 'hold' || c.P.kind === 'village', cls: {ranger: 1.2}});
act('boat', 'out on the water', 'docks', [2, 3], 'day', {fun: .8, lore: .4}, [[1, {mood: .08, rumour: 1}, '{npc} rows {hero} out past the reeds; the boatman knows every drowned stone: {rumour}']], {cond: c => c.P.kind === 'stilt' || c.P.kind === 'port' || c.P.id === 'gullhaven'});
act('smugglers', 'with smugglers', 'docks', [2, 3], 'night', {coin: 1.4}, [[1, {gold: 5, regard: -2, mood: .05}, '{hero} helps {npc} land a boat with no lights. No questions, good pay.', 1], [.6, {gold: -2, wound: 3, regard: -2}, 'The watch catches {hero} with {npc}\'s smugglers; it costs a fine and a bruise.', -1]],
  {cond: c => c.P.kind === 'port', trait: {greedy: 1.2, pious: -1.5, loyal: -.5}});
act('race', 'at the horse races', 'stables', [2, 3], 'day', {fun: 1, coin: .6}, [[1, {gold: 2.5, mood: .1}, '{hero} backs a grey mare at the races; {npc} the {role} said she would win, and she does.', 1], [1.1, {gold: -2, mood: -.03}, 'The horse {hero} backs throws its rider at the first fence.', -1]], {cond: c => c.P.size >= 3});
act('tattoo', 'getting a tattoo', 'docks', [2, 2], 'night', {fame: .6, fun: .6}, [[1, {mood: .08, gold: -1.5}, 'A sailor needles the guild\'s emblem into {hero}\'s arm. It mostly looks like a quill.']], {trait: {glory: .8, cheerful: .4, cautious: -1}});
act('cook', 'cooking for the Company', 'inn', [2, 2], 'night', {bond: 1.2}, [[1, {bondAll: .05, mood: .06, gold: -.5}, '{hero} takes over the {inn}\'s kitchen and cooks {food} for the Company. {npc} pretends not to mind.'], [.3, {bondAll: -.02, mood: -.04}, '{hero} cooks {food} for the Company. Nobody finishes it.', -1]], {trait: {cheerful: .7, loyal: .4}});
act('vigil', 'keeping vigil', 'temple', [3, 4], 'night', {faith: 1.5}, [[1, {mood: .1, xp: .002}, '{hero} keeps a night vigil at the temple of {place} for those lost at {site}.']], {trait: {pious: 1.2, superstitious: .5}, cond: c => c.mood < .3});
act('bonfire', 'at a bonfire', null, [2, 3], 'night', {fun: 1.2, bond: .5}, [[1, {mood: .1, bondAll: .02}, '{hero} sits at a bonfire in {district} with {npc} and a dozen strangers, singing {song}.']], {cond: c => c.P.size <= 2});
// quest work (chosen only when a quest needs it)
act('quest', 'on a quest', null, [2, 3], 'day', {quest: 4}, [[1, {questStep: 1}, '{questline}']], {cond: c => c.questHere});
act('search', 'searching the town', null, [2, 4], 'any', {quest: 4}, [[1, {questStep: 1}, '{questline}']], {cond: c => c.searchHere});
// festivals (only on the days the people hold one)
act('festival', 'at the festival', null, [2, 4], 'any', {fun: 2}, [[1, {mood: .2, gold: -1, bondAll: .03, regard: 1}, '{place} is holding {fest}: {hero} dances, eats {food} and loses a hat.']], {cond: c => c.fest});
// the town's happenings that had nothing to do (iq-m5-404, sim/attend.js): gone to only while they are on, by those free
// to go (attendOnly: never picked otherwise); what each gives beyond its story is the kind's in sim/attend.js ATTEND
act('lanternfest', 'at the lantern festival', null, [3, 4], 'any', {fun: 2, bond: .5}, [[1, {mood: .14, gold: -.2}, '{hero} buys a paper lantern on the bank at {place}, lights it and lets it go down the river with a thousand others.'],
  [.5, {mood: .16, rel: .08}, '{npc} shows {hero} how to fold a lantern the old way; they let them go together and watch them out of sight.']], {event: 'lanterns', attendOnly: true, say: ['Make a wish!', 'There goes mine!', 'Look how many!', 'For the ones we lost.', 'Watch them go.', 'Happy turning of the year!']});
act('circus', 'at the circus', null, [2, 3], 'any', {fun: 2}, [[1, {mood: .12, gold: -.2}, '{hero} watches the fire-eater and the dancing bear in {district} and laughs until it hurts.'],
  [.4, {mood: .14, gold: -.2, renown: 1}, 'The ringmaster in {district} calls {hero} up to hold the hoop for the bear; the crowd cheers the guild.']], {event: 'circus', attendOnly: true, say: ['Look at the bear!', 'He swallowed it!', 'Again!', 'Is that fire real?', 'Ha!']});
act('saintsday', 'keeping the saint\'s day', null, [3, 4], 'any', {faith: 2}, [[1, {mood: .08}, '{hero} follows the saint\'s relics round {place} with candles and bells, and takes bread at the temple door.'],
  [.4, {mood: .1, rel: .1}, '{npc} presses a blessed candle on {hero}: "for the dark places".']], {event: 'saintsday', attendOnly: true, say: ['Bless us all.', 'Ring them louder!', 'Bread for everyone.', 'Light a candle.']});
act('horsefair', 'at the horse fair', null, [2, 3], 'any', {fun: 1, coin: .5}, [[1, {mood: .06}, '{hero} walks the horse lines at {place} with {npc}, looking at teeth and hocks.'],
  [.4, {mood: .08, rel: .1}, '{npc} the {role} lets {hero} ride a grey out on the common, and talks prices for the guild.']], {event: 'horsefair', attendOnly: true, say: ['Look at her lines.', 'How old is he?', 'Too dear.', 'Walk him up for me.']});
act('council', 'at the town council', null, [2, 3], 'any', {lore: 1, fame: .5}, [[1, {quest: 1, mood: .02}, '{hero} sits in the gallery while the council of {place} argues about the walls; afterwards {npc} has work for the guild.'],
  [.6, {rumour: 1}, '{hero} listens to the council of {place} argue late; one of the aldermen lets slip: {rumour}']], {event: 'council', attendOnly: true, say: ['Hear, hear.', 'They\'ll be here all night.', 'Who pays for the walls?']});
act('recruiting', 'watching another guild\'s drum', null, [2, 3], 'any', {fame: 1}, [[1, {recruit: 1}, '{rival} beat their drum in {district}; a young {cls} in the crowd would rather follow {hero}, and asks the road to the hall.']], {event: 'recruiting', attendOnly: true, say: ['Our guild pays better.', 'Ask them about their dead.', 'Come and see the hall.']});
act('hanging', 'at the hanging', null, [1, 2], 'any', {lore: .5}, [[1, {rumour: 1, mood: -.03}, '{hero} stands in the crowd at the hanging in {district}; a watchman who knew the cutthroat\'s gang tells {hero}: {rumour}']], {event: 'execution', attendOnly: true});
act('roofs', 'mending storm-torn roofs', null, [2, 3], 'any', {fame: 1, faith: .5}, [[1, {regard: 3, mood: .03, xp: .002}, '{hero} hauls slates and tarred canvas for the carpenters of {district} until the worst roofs are closed.'],
  [.3, {regard: 4, mood: .04, wound: 3}, '{hero} catches a falling beam on a roof in {district}: bruised, but the family below are dry tonight.']], {event: 'storm', attendOnly: true, say: ['Hold the ladder!', 'Pass up the canvas.', 'Mind the slates!']});
act('bailing', 'bailing out flooded cellars', null, [2, 3], 'any', {fame: 1, faith: .5}, [[1, {regard: 3, mood: .02}, '{hero} bails out cellars in {district} in a chain of neighbours with buckets until the water goes down.'],
  [.3, {regard: 4, wound: 2}, '{hero} wades into a flooded cellar in {district} after an old man\'s goat, and comes out cut on something under the water.']], {event: 'flood', attendOnly: true, say: ['Keep them coming!', 'It\'s going down.', 'Mind the steps.']});
act('ratting', 'ratting in the granaries', null, [2, 3], 'any', {coin: .5, fame: .6}, [[1, {regard: 2, gold: .3}, '{hero} clears a granary of {place} of rats with a lantern and a short sword; the miller pays in coin and bread.'],
  [.3, {regard: 3, wound: 2, gold: .3}, 'A rat the size of a dog bites {hero} in the granaries of {place}; the rest of the nest goes down all the same.']], {event: 'rats', attendOnly: true, say: ['There\'s one!', 'Under the sacks!', 'Bring the lantern.']});
act('funeral', 'at a burial', null, [2, 2], 'any', {faith: 1, bond: .5}, [[1, {mood: -.02, rel: .05}, '{hero} stands bareheaded at the burial of {dead} in {place}; the family will remember who came.']], {attendOnly: true, say: ['Rest well.', 'Go gently.']});
// ---- more to do in every place (iq-m5-042): the places' own things, the six signatures and their buildings
// Greywater: yarns in the Drowned Lantern's tale room, the tale night each week, the bargemen on the quay
act('yarns', 'swapping yarns in the tale room', 'taleroom', [1, 2], 'night', {fun: 1.1, bond: .5}, [[1, {mood: .06, bondAll: .02}, '{hero} trades yarns in the Drowned Lantern\'s tale room with {npc}; the one about {site} gets bigger every time.'],
  [.4, {mood: .08, rel: .08}, '{npc} tells {hero} the tale of {song}, and swears every word of it is true.'], [.2, {mood: -.02}, '{hero} tells the tale of {site} to a room that has heard it twice already.', -1]],
  {say: ['And then, I swear...', 'Bigger than a cart, it was.', 'Let me tell it!', 'You had to be there.', 'No, the other dungeon.', 'This is a true story.']});
act('talltales', 'telling a tale at the Drowned Lantern', 'taleroom', [3, 4], 'night', {fun: 2, fame: 1}, [[1, {mood: .14, bondAll: .03, renown: 1, tale: 1, curio: .3}, 'LUCKY! {hero} stands on the bench in the Drowned Lantern\'s tale room and tells {site} so well the house stands the round. Tomorrow the bard will sing of {known}.', 1],
  [.9, {mood: .08, bondAll: .02}, '{hero} tells the tale of {site} on the tale night at the Drowned Lantern; {npc} tells a better one, and buys {hero} a drink for the trying.'],
  [.45, {mood: -.06}, '{hero}\'s tale of {site} falls flat at the Drowned Lantern; the room jeers, kindly enough.', -1]],
  {feast: 'talltales', say: ['Quiet! Quiet, all of you!', 'It was a dark night...', 'Forty of them, at least!', 'Hear me out!', 'And THAT is how we got out.', 'Another round for the teller!']});
act('quay', 'with the bargemen on the quay', null, [2, 3], 'day', {coin: .9, fun: .4}, [[1, {gold: .8, mood: .03, regard: 1}, '{hero} helps the bargemen of {place} warp a barge in to the quay; {npc} pays in coin and river gossip.'],
  [.4, {mood: .05, rumour: 1}, 'On the quay at {place}, a bargeman just down the Grey tells {hero}: {rumour}']], {cond: c => c.P.id === 'town', say: ['Heave!', 'Mind the rope!', 'Easy, easy...', 'Where\'s this one from?']});
// Saltmere: the night fish market in its market hall by the quays
act('nightmarket', 'at the night fish market', 'fishhall', [2, 3], 'night', {coin: .6, gear: .6, fun: .9, lore: .3}, [[1, {gold: -.6, draughts: 1, mood: .04}, '{hero} haggles with {npc} under the lanterns of the night fish market; a crock of salt cod and two flasks of fish-oil draught for the road.'],
  [.6, {gold: -.8, gem: .5}, 'At the night fish market {npc} slits an oyster and holds up a pearl: {hero} buys it for the guild\'s sockets.', 1],
  [.5, {gold: -.4, mood: .1}, '{hero} eats {food} off a slab of ice at the night fish market as the boats come in, and walks back to the inn content.'],
  [.25, {gold: -.5, mood: -.03}, '{hero} buys a crate of the catch at the night fish market; by dawn it smells of yesterday.', -1]],
  {cond: c => c.hr < 6, say: ['How much for the lot?', 'Still twitching!', 'Ice. Lovely, freezing ice.', 'What in the world is that?', 'Half that, and I\'ll take two.', 'Smells like the sea. Mostly.']});
// Reedmarsh: the eel weirs, and the Eel Run at the dark of the moon
act('weirs', 'tending the eel weirs', 'weirs', [2, 3], 'day', {coin: .8, fun: .5}, [[1, {gold: 1, regard: 1, mood: .02}, '{hero} helps {npc} lift the traps at the eel weirs of {place}: wet to the waist and paid in eels and coin.'],
  [.35, {gold: .8, wound: 1, mood: -.02}, 'An eel the length of a man bites {hero} at the weirs. {npc} laughs until they cry.', -1]],
  {say: ['Pull!', 'It\'s slippery!', 'Another one!', 'They\'re biting. Literally.', 'Where does it all go?']});
act('eelrun', 'working the weirs at the Eel Run', 'weirs', [5, 7], 'night', {coin: 1, fun: 1.5, fame: .6}, [[1, {gold: 2.2, regard: 3, mood: .1, bondAll: .02, curio: .35}, 'The Eel Run! {hero} works the weirs of {place} all night with the stilt-folk, lanterns on the water and the nets heaving.', 1],
  [.4, {gold: 2, regard: 3, mood: .08, rumour: 1, curio: .35}, 'At the Eel Run something drowned and still moving comes up in {hero}\'s net and slides back into the dark. {npc} says it has a name: {rumour}'],
  [.2, {gold: 1.6, regard: 2, wound: 3, mood: -.02}, 'Cold, wet and bitten: {hero} slips off a weir at the Eel Run and is fished out by {npc}.', -1]],
  {feast: 'eelrun', say: ['Here they come!', 'Lanterns up!', 'The nets! The nets!', 'Hold the weir!', 'Thousands of them!', 'Mind your feet!']});
// Millbrook: who's at the inn tonight, in the travellers' parlour; the mill
act('notables', 'in the travellers\' parlour', 'parlour', [2, 3], 'night', {fun: 1, lore: .8, fame: .4}, [[1, {notable: 1}, '{notable}']],
  {say: ['Who\'s that by the fire?', 'Good evening, sir.', 'Room for one more?', 'Off the Highmoor coach?', 'Tell us the news.']});
act('mill', 'at the mill', null, [2, 3], 'day', {coin: .8, fame: .3}, [[1, {gold: .8, regard: 2, mood: .03}, '{hero} hauls sacks for the miller of {place} while the wheel turns; paid in coin and new bread.'],
  [.3, {gold: .5, xp: .002, regard: 2}, 'The millrace jams with branches; {hero} wades in to free the wheel, and {place} cheers.', 1]], {cond: c => c.P.id === 'millbrook' || c.P.id === 'varrowmill'});
// every village: Harvest Home in its harvest barn
act('harvesthome', 'at Harvest Home', 'barn', [5, 7], 'day', {fun: 2, bond: 1, faith: .4}, [[1, {mood: .14, bondAll: .04, regard: 4, dolly: 1}, '{hero} works the last field of {place} with the village, cuts the last sheaf and stays for supper in the harvest barn; the corn dolly goes up over the door.', 1],
  [.5, {mood: .12, bondAll: .04, regard: 3}, 'Harvest Home in {place}: the cart comes in with singing, and {hero} dances with {npc} in the harvest barn till the candles gutter.']],
  {feast: 'harvest', say: ['Last sheaf!', 'Bring her home!', 'Pass the cider.', 'Mind the scythe!', 'A dance, a dance!', 'To the harvest!']});
// every fair: the fortune-teller's tent
act('fortune', 'at the fortune-teller\'s tent', 'fortune', [1, 1], 'any', {lore: 1, fun: .8}, [[1, {gold: -.2, fortune: 1}, '{fortune}']], {cond: c => !c.readThisFair, say: ['Cross your palm with silver?', 'Is it good news?', 'Tell me true.', 'I don\'t believe in this. Much.']});
// the villages' own trades, and the towns' that had too little of their own
act('coaching', 'changing horses for the coach', 'stables', [2, 2], 'day', {coin: .8, lore: .4}, [[1, {gold: .8, rumour: 1}, '{hero} helps {npc} change the horses of the Kingsroad coach at {place}; the guard has news: {rumour}'],
  [.4, {gold: 1.2, mood: .04}, 'The coach comes in late and the ostler is short-handed; {hero} harnesses a team in record time.']], {cond: c => c.P.id === 'thornby' || c.P.id === 'ashcombe'});
act('reedcut', 'cutting reeds on the fen', null, [2, 3], 'day', {coin: .8, fun: .3}, [[1, {gold: .8, mood: .02}, '{hero} cuts reeds with the fen-folk of {place} until the light goes; the bundles will thatch a roof by spring.'],
  [.3, {mood: -.04, wound: 1}, 'Leeches. {hero} comes out of the fen at {place} with six of them, and a new respect for the leech-gatherers.', -1]], {cond: c => c.P.id === 'fenwick'});
act('charcoal', 'with the charcoal burners', null, [2, 3], 'day', {coin: .9, train: .3}, [[1, {gold: .9, xp: .002}, '{hero} helps the charcoal burners of {place} stack a clamp and cover it with turf; black to the eyebrows by noon.'],
  [.3, {gold: .8, mood: .05, rel: .08}, '{npc} lets {hero} watch the clamp all night; smoke, stars and the burner\'s stories.']], {cond: c => c.P.id === 'ashby'});
act('passwatch', 'riding the pass', 'stables', [2, 4], 'any', {fame: .7, train: .5}, [[1, {xp: .004, regard: 2, rumour: 1}, '{hero} rides up the pass with the riders of {place}; from the top they can see the weather coming, and {npc} has news: {rumour}'],
  [.3, {xp: .004, regard: 3, renown: 1}, '{hero} and the pass-riders bring a frozen traveller down off the pass on a sled. {place} will remember it.', 1]], {cond: c => c.P.id === 'coldwater'});
act('nets', 'mending nets in the cove', 'docks', [2, 3], 'day', {coin: .7, rest: .3}, [[1, {gold: .7, mood: .04}, '{hero} mends nets with the women of {place} on the shingle, listening to the gulls and the gossip.'],
  [.3, {gold: 1.2, rel: .08}, '{npc} takes {hero} out in the boat at dawn; they come back low in the water with mackerel.']], {cond: c => c.P.id === 'gullhaven'});
act('eelpots', 'setting eel pots on the fen', null, [2, 3], 'day', {coin: .7, fun: .4}, [[1, {gold: .9, mood: .03}, '{hero} sets wicker eel pots along the fen\'s edge at {place} with {npc}, and lifts last night\'s.'],
  [.3, {gold: 1.3, rel: .08}, '{npc} shows {hero} the old eel-fisher\'s trick with a lantern and a fork; the bucket fills by dusk.', 1]], {cond: c => c.P.id === 'fenwick'});
act('carters', 'with the carters on the mine road', null, [2, 3], 'day', {coin: .9, train: .3}, [[1, {gold: .8, mood: .02, rumour: 1}, '{hero} helps the carters of {place} load ore wagons for the Cinderhold road; the drovers have news: {rumour}'],
  [.3, {gold: 1.3, regard: 1}, 'A wagon slips its brake on the hill above {place}; {hero} chocks the wheel before it takes the smithy with it.', 1]], {cond: c => c.P.id === 'ashby'});
act('slaghills', 'picking over the slag hills', null, [2, 3], 'day', {coin: .6, lore: .4}, [[1, {gold: .6, mood: .02}, '{hero} picks over the slag hills above {place} with the children who know where the good bits wash out.'],
  [.25, {gem: .5, mood: .04}, 'On the slag hills {hero} turns over a clinker and finds a stone fused in it.', 1]], {cond: c => c.P.id === 'cinderhold'});
act('furs', 'trading with the trappers', 'market', [1, 2], 'day', {coin: .6, gear: .4}, [[1, {gold: -.4, mood: .05}, '{hero} trades with the trappers of {place} for a fur-lined hood against the cold of the pass.'],
  [.4, {gold: .8, rel: .08}, '{npc} buys the wolf pelts the Company brought down, and throws in a story about the white wolves of the pass.']], {cond: c => c.P.id === 'hrimgard'});
// ---- the places' own scenes (iq-m5-043, sim/placescenes.js): each is played on a small map of its own, settled when
// it begins; ps: a scene; group: who goes with the one who takes it up ('free': those of the Company free this hour,
// 'all': every fit member of the Company); away: out of the town while it lasts (the town shows them gone by the gate)
// Cinderhold: a shift down the deep seam from its pithead
act('seam', 'on a shift down the deep seam', 'pithead', [3, 4], 'day', {coin: 1.1, train: .9, fame: .5, lore: .3}, [[1, {ps: 1}, '{ps}']],
  {ps: true, group: 'free', cond: c => !c.hurt && !c.sceneOn, trait: {strong: .8, lazy: -1}, say: ['Lamps lit?', 'Mind the props.', 'Down we go.', 'Smells of iron down there.', 'One more shift.']});
// Hrimgard: the hunters' lodge, and the Long Hunt each festival month
act('lodge', 'with the hunters at the lodge', 'lodge', [2, 3], 'day', {fun: .7, train: .6, lore: .3}, [[1, {xp: .004, mood: .04, regard: 1}, '{npc} shows {hero} how the hold\'s hunters read a track in old snow, at the hunt lodge of {place}.'],
  [.5, {mood: .06, rumour: 1}, 'Over the fletching bench at the hunt lodge, {npc} tells {hero} of the beast they hunt next: {rumour}'], [.3, {xp: .003, rel: .08}, '{hero} helps {npc} stretch and scrape a pelt at the hunt lodge of {place}.']],
  {cond: c => c.P.id === 'hrimgard', cls: {ranger: 1}, say: ['Big tracks, these.', 'How old?', 'Straight and true.', 'Smells of smoke and wolf in here.']});
act('longhunt', 'riding the Long Hunt', 'lodge', [9, 11], 'day', {fun: 1.6, fame: 1.2, train: .8}, [[1, {ps: 1}, '{ps}']],
  {ps: true, group: 'all', away: true, feast: 'longhunt', cond: c => !c.hurt && !c.sceneOn && c.hr < 11, say: ['Horns! They are riding out!', 'Spears up!', 'Stay with the jarl.', 'Into the white.']});
// Highmoor: a bout of the King's Lists in the tiltyard each visit, and the crowning each festival month
act('lists', 'fighting a bout of the King\'s Lists', 'tiltyard', [2, 3], 'day', {fame: 1.8, train: .7}, [[1, {ps: 1}, '{ps}']],
  {ps: true, cond: c => !c.hurt && !c.sceneOn && c.listsOk, cls: {knight: .8, ranger: .5, mage: .4, cleric: .4},      // every calling (round 6, opened in the balance pass, iq-m5-060: the heralds' odds are the same for all)
    trait: {glory: 1.5, proud: .6, cautious: -.8}, say: ['For the guild!', 'Who is next on the board?', 'Salute, then fight.', 'The crowd is loud today.']});
act('crowning', 'at the crowning of the King\'s Lists', 'tiltyard', [3, 4], 'day', {fun: 1.5, fame: .8}, [[1, {mood: .1, crown: 1}, '{crown}']],
  {feast: 'crowning', say: ['Here come the heralds!', 'Who has first place?', 'Long live the Champion!', 'Look at the laurels.']});
// every place: looking into a local legend (sim/legends.js), by a night out, a search, or a walk out into the country
act('legend', 'looking into a local legend', null, [2, 3], 'any', {lore: 1.4, fun: .8, quest: 2}, [[1, {legend: 1}, '{legend}']],
  {ps: true, cond: c => !!c.legend && !c.sceneOn && !c.hurt && (c.legend.how === 'night' ? NIGHT(c.hr) && c.hr >= 21 : !NIGHT(c.hr)), say: ['Is it true, do you think?', 'Everyone in town swears by it.', 'Let us see for ourselves.', 'An old wives\' tale. Probably.']});
// ---- the second batch (iq-m5-047, sim/pastimes.js): one more for every lasting place, for every village and every fair,
// each in a building of its own; pt: what it comes to is worked out by sim/pastimes.js
// Highmoor: court day in the Hall of Petitions, each week (a hero in good standing speaks; the rest watch)
act('courtday', 'at court day in the Hall of Petitions', 'courthall', [3, 4], 'day', {fame: 1.4, faith: .4, lore: .4}, [[1, {pt: 1}, '{pt}']],
  {feast: 'courtday', cond: c => c.step >= 1, say: ['Petitions to the Crown!', 'Hear the poor, my lords.', 'Justice, that is all they ask.', 'The herald is calling.', 'Stand straight. Speak plain.']});
// Saltmere: a ship's launch at the shipwrights' yard, now and then
act('launch', 'at a ship\'s launch', 'shipwrights', [3, 4], 'day', {fun: 1.6, fame: .7, bond: .4}, [[1, {pt: 1}, '{pt}']],
  {feast: 'launch', say: ['Knock out the props!', 'There she goes!', 'Mind the ways!', 'Three cheers for the shipwrights!', 'What will they call her?']});
// Cinderhold: the Anvil Trial in the Anvil Hall, each festival month
act('anviltrial', 'at the Anvil Trial', 'anvilhall', [4, 5], 'day', {gear: 1.2, fame: 1, fun: .8}, [[1, {pt: 1}, '{pt}']],
  {feast: 'anviltrial', say: ['Hear those hammers!', 'Strike true.', 'The judges are watching.', 'More heat!', 'That is good steel.']});
// Hrimgard: the skald's saga, each visit after deeds
act('saga', 'at the skald\'s saga-house', 'sagahouse', [2, 3], 'night', {fun: 1.2, bond: .8, fame: .7}, [[1, {pt: 1}, '{pt}']],
  {cond: c => c.P.id === 'hrimgard' && c.pt.sagaOk, say: ['Sing it again!', 'Was it really that big?', 'Skoal!', 'Another verse!', 'He makes us sound like heroes.']});
// Reedmarsh: the stilt races on its feast days
act('stiltraces', 'racing on stilts', 'stiltloft', [2, 3], 'day', {fun: 1.8, fame: .4, bond: .3}, [[.2, {mood: .14, regard: 3, bondAll: .02, keep: 'pz_stilt'}, 'KEEPS THEIR FEET! {hero} races the stilt-folk of {place} across the channels and boardwalks and comes in first, to the town\'s astonishment.', 1],
  [1, {mood: .08, regard: 2, bondAll: .02}, '{hero} totters across the boardwalks of {place} on borrowed stilts in the stilt races, and comes in dry, if not first.'],
  [.8, {mood: -.02, regard: 2, bondAll: .03}, 'SPLASH! {hero} goes headlong into the channel in the stilt races at {place}; the whole town laughs, and so does the Company.', -1],
  [.15, {wound: 2, regard: 1, mood: -.04}, '{hero} comes off the stilts badly in the races at {place} and turns an ankle on the boardwalk.', -1]],
  {feast: 'stiltraces', cond: c => !c.hurt, trait: {cheerful: .6, strong: .3, cautious: -.6}, say: ['Whoa, whoa!', 'Do not look down.', 'Left, right, left.', 'It is further than it looks!', 'Help!']});
// Greywater: the Grey regatta, each festival month
act('regatta', 'rowing in the Grey regatta', 'boathouse', [3, 4], 'day', {fun: 1.6, fame: .8, bond: 1, train: .3}, [[1, {pt: 1}, '{pt}']],
  {feast: 'regatta', cond: c => !c.hurt, say: ['Stroke! Stroke!', 'Pull together!', 'Mind the bargemen!', 'Faster!', 'Ship your oars!']});
// Millbrook: the barrow watch, a turn a night
act('barrowwatch', 'keeping the barrow watch', 'watchhut', [3, 4], 'night', {fame: .7, train: .5, lore: .6}, [[1, {pt: 1}, '{pt}']],
  {cond: c => !c.hurt && (c.hr >= 21 || c.hr < 3) && c.pt.watchOk, cls: {knight: .5, ranger: .5}, trait: {vigilant: 1, brave: .5, lazy: -1}, say: ['Keep the lantern low.', 'Did you see that?', 'Only the wind.', 'Lights on the downs again.', 'Cold out here.']});
// Thornby: an hour gentling a colt, each visit
act('colt', 'gentling a colt', 'coltbarn', [1, 2], 'day', {fun: .8, train: .4}, [[1, {pt: 1}, '{pt}']],
  {cond: c => !c.hurt && c.pt.coltOk, cls: {ranger: 1, knight: .6}, trait: {cheerful: .3, cautious: .2}, say: ['Easy, easy.', 'Good lad.', 'Whoa there.', 'Nobody is going to hurt you.', 'There. That is it.']});
// Fenwick: following the wisps on still nights
act('wisps', 'following the wisps', 'wisphouse', [3, 4], 'night', {lore: 1, fun: .6, fame: .4}, [[1, {pt: 1}, '{pt}']],
  {cond: c => !c.hurt && c.still && (c.hr >= 21 || c.hr < 2) && c.pt.wispOk, cls: {ranger: 1.2}, trait: {curious: .8, superstitious: -.6}, say: ['There! Another light.', 'Stay on the tussocks.', 'Do not let it lead you in.', 'Where is the keeper?', 'Cold as the grave out here.']});
// Ashby: minding the clamp, a turn a night
act('clamp', 'minding the clamp', 'bothy', [5, 7], 'night', {coin: .9, train: .3}, [[1, {pt: 1}, '{pt}']],
  {cond: c => !c.hurt && c.hr >= 20 && c.pt.clampOk, trait: {vigilant: .6, strong: .3, lazy: -1}, say: ['More turf!', 'It is breathing again.', 'Smell that? Good charcoal.', 'Watch the far side.', 'Long night.']});
// Coldwater: bringing down the flock before a storm
act('flock', 'bringing down the flock', 'fold', [2, 3], 'day', {fame: .6, fun: .5, train: .4}, [[1, {pt: 1}, '{pt}']],
  {cond: c => !c.hurt && c.stormDue && c.pt.flockOk, cls: {ranger: .6}, say: ['Come on, come on!', 'Get by, dog!', 'One is missing.', 'The storm is close.', 'Down to the fold!']});
// Gullhaven: the lifeboat, in a storm (those of the Company free row with the fishers)
act('lifeboat', 'rowing out with the lifeboat', 'lifeboathouse', [3, 4], 'any', {fame: 1.5, faith: .5, bond: .4}, [[1, {pt: 1}, '{pt}']],
  {group: 'free', cond: c => !c.hurt && c.storm && c.pt.lifeboatOk, say: ['Pull! Pull for your lives!', 'She is breaking up!', 'There! In the water!', 'Hold on to the boat!', 'Together now!']});
// every village: its wake, on its own saint's day
act('wake', 'at the village wake', 'churchhouse', [4, 6], 'day', {fun: 1.8, faith: 1, bond: .6}, [[1, {pt: 1}, '{pt}']],
  {feast: 'wake', say: ['Heave!', 'To the saint!', 'Pass the ale.', 'They are pulling!', 'Hold the rope!']});
// every fair: the prize ring, once a day for each hero
act('prizering', 'in the prize ring', 'prizebooth', [1, 2], 'day', {fame: 1.2, coin: .8, fun: .6}, [[1, {pt: 1}, '{pt}']],
  {cond: c => !c.hurt && c.pt.ringOk, cls: {knight: .6}, trait: {strong: 1.2, glory: .6, cautious: -.8}, say: ['Come on then, big man!', 'Three minutes. I can do three minutes.', 'Ow.', 'Again!', 'Is he made of stone?']});
// ---- the third batch (iq-m5-189, sim/pursuits.js and sim/wayfare.js): the rest of the place ideas, each in a building
// of its own; pu: what it comes to is worked out there (pursuits.js pursuit), c.pu: who may take part now (pursuitCtx)
// Highmoor: a thread through the rolls of the Great Library; the Beggar King's court in the Warrens
act('threads', 'following a thread in the rolls', 'rollsroom', [2, 3], 'day', {lore: 1.4, quest: .6}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.pu.threadOk, cls: {mage: .6, cleric: .4}, trait: {bookish: 1.2, curious: .6, lazy: -.6}, say: ['Here, this one.', 'Who wrote this?', 'The ink is faded.', 'One more roll.', 'Hold the lamp closer.']});
act('beggarking', 'at the Beggar King\'s court', 'ragcourt', [2, 3], 'night', {lore: .8, faith: .4, fame: .2}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 19 && c.pu.beggarOk, trait: {pious: .4, curious: .5, greedy: -.6}, say: ['Alms for the king.', 'What have your children seen?', 'Mind your purse.', 'He is blind, not deaf.', 'Sit, sit.']});
// Saltmere: a day's sail to Gull Rock (a scene of its own, sim/placescenes.js); the night shore
act('gullrock', 'on a day\'s sail to Gull Rock', 'smackhouse', [4, 5], 'day', {fun: 1.3, lore: .6, coin: .6, fame: .3}, [[1, {ps: 1}, '{ps}']],
  {ps: true, group: 'all', away: true, cond: c => !c.hurt && !c.sceneOn && c.hr >= 6 && c.hr < 11 && !c.storm && c.pu.gullOk, say: ['Cast off!', 'Seals on the rocks!', 'Mind the swell.', 'There is the wreck.', 'Who brought the bread?']});
act('freetrade', 'on the night shore', 'customhouse', [3, 4], 'night', {coin: .8, fame: .5}, [[1, {pu: 1}, '{pu}']],
  {cond: c => (c.hr >= 21 || c.hr < 2) && c.pu.tradeOk, trait: {greedy: .5, vigilant: .5}, say: ['Douse that light.', 'A boat. Listen.', 'Not a sound.', 'Who goes there?', 'Down the steps, quick.']});
// Cinderhold: the cutters' marks; Furnace Night each festival month
act('cutters', 'at the cutters\' benches', 'cuttershall', [2, 3], 'day', {gear: 1, train: .5, lore: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.pu.cutOk, trait: {cautious: .4, bookish: .3, lazy: -.6}, say: ['Steady hand.', 'Follow the grain.', 'Slower.', 'Hold it to the light.', 'That facet is off.']});
act('furnacenight', 'at Furnace Night', 'furnacehouse', [3, 4], 'night', {fun: 1.6, fame: .6, bond: .5}, [[1, {pu: 1}, '{pu}']],
  {feast: 'furnace', say: ['Here it comes!', 'Feel that heat.', 'Who walks first?', 'Barefoot? You are mad.', 'Count! Count!']});
// Hrimgard: ice-fishing on cold mornings; holmgang now and then
act('icefish', 'ice-fishing on the lake', 'icehut', [2, 3], 'day', {fun: 1, bond: .5}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 5 && c.hr < 10 && c.pu.iceOk, trait: {lazy: .8, cautious: .4, glory: -.4}, say: ['Shh. Something bit.', 'My feet are ice.', 'Patience.', 'Mind the crack.', 'Pass the flask.']});
act('holmgang', 'called to holmgang', 'lawhouse', [1, 2], 'day', {fame: 1.2, train: .6}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.pu.holmOk, trait: {brave: .6, glory: .8, cautious: -.6}, say: ['First blood, then.', 'Inside the poles.', 'I accept.', 'Let them watch.', 'Come on, then.']});
// Reedmarsh: the knot-cord keepers, once among its friends; the bell tower at low water each festival month
act('knotcords', 'with the knot-cord keepers', 'cordhouse', [2, 3], 'day', {lore: 1.4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.step >= 2 && c.pu.cordOk, trait: {bookish: .6, curious: .6}, say: ['Read that knot again.', 'A false door, there.', 'Which crypt is that?', 'Slowly, elder.', 'I will remember.']});
act('lowwater', 'in the drowned bell tower', 'bellhut', [2, 3], 'day', {lore: 1, fun: .8}, [[1, {pu: 1}, '{pu}']],
  {feast: 'lowwater', cond: c => !c.hurt, trait: {curious: .8, superstitious: -.4}, say: ['Row steady.', 'Is that the bell?', 'Quick, before the water.', 'Mind the beam.', 'What a place.']});
// Greywater: drilling the militia (heroes of the front)
act('militia', 'drilling the militia', 'militiahall', [2, 3], 'day', {train: 1, fame: .6}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.pu.militiaOk, trait: {brave: .4, loyal: .4, lazy: -.8}, say: ['Shields up!', 'Hold the line!', 'Pikes, level!', 'Again!', 'Better. Again.']});
// Millbrook: the mill wheel in flood, in heavy rain
act('millwheel', 'freeing the mill wheel', 'sluicehouse', [2, 3], 'any', {fame: .8, train: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.storm && c.pu.millOk, trait: {strong: 1, brave: .4, cautious: -.4}, say: ['Get a rope on it!', 'Mind the race!', 'Heave!', 'It is jammed solid.', 'There she goes!']});
// Thornby: the hedge-laying match each festival month; drovers' night twice a month
act('hedgelay', 'at the hedge-laying match', 'hedgeshed', [4, 6], 'day', {fun: 1.2, train: .4}, [[1, {pu: 1}, '{pu}']],
  {feast: 'hedgelay', cond: c => !c.hurt, trait: {strong: .6}, say: ['Cut low, lay it over.', 'Mind your hands.', 'Stakes!', 'Look at that length.', 'Judges are coming.']});
act('drovers', 'on drovers\' night', 'droveyard', [3, 4], 'night', {lore: .8, coin: .6, fun: .6}, [[1, {pu: 1}, '{pu}']],
  {feast: 'drovers', say: ['Where from, friend?', 'All the way from the north?', 'Another round.', 'How many head?', 'Rustlers, you say?']});
// Fenwick: a thatching bee now and then; the herb-wife's round in the mornings
act('thatchbee', 'at a thatching bee', 'reedstore', [4, 6], 'day', {bond: 1, fun: .8}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.pu.beeOk, trait: {strong: .5, cheerful: .6, lazy: -.6}, say: ['Another bundle!', 'Pass it up.', 'Steady the ladder.', 'Nearly there.', 'Supper soon.']});
act('herbround', 'on the herb-wife\'s round', 'herbhouse', [2, 3], 'day', {lore: .8, faith: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 5 && c.hr < 9 && c.pu.herbOk, trait: {curious: .5, pious: .3}, say: ['Which one is this?', 'Not that one, then.', 'A leech!', 'Smells like mint.', 'Basket is full.']});
// Ashby: what the burners see, once a visit; raising the ash-road cairns after a dry, windy spell
act('burnerstale', 'listening to the burners', 'bothy', [2, 3], 'night', {lore: 1, fame: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 20 && c.pu.burnerOk, trait: {vigilant: .8, curious: .4}, say: ['Hooded, you say?', 'Which hollow?', 'How many carts?', 'Go on.', 'When was this?']});
act('cairns', 'raising the ash-road cairns', 'cartyard', [2, 3], 'day', {fame: .6, train: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.pu.cairnOk, trait: {strong: .6, loyal: .3}, say: ['Big stones at the bottom.', 'There, that one is down.', 'Ash in my eyes.', 'Next one.', 'That will stand.']});
// Coldwater: reading the pass each stay; the last hearth now and then
act('passlog', 'reading the pass', 'passhouse', [2, 3], 'day', {lore: .8, train: .5}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.pu.passOk, cls: {ranger: .6}, trait: {vigilant: .6, lazy: -.6}, say: ['Look at that cornice.', 'Heavy on the north side.', 'Open, I think.', 'Mark it in the log.', 'Wind is turning.']});
act('lasthearth', 'at the last hearth', 'refuge', [2, 3], 'night', {faith: .6, fame: .4, bond: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.pu.hearthOk, trait: {pious: .6, loyal: .4}, say: ['Bring them in!', 'Blankets!', 'Closer to the fire.', 'Easy now.', 'Something hot to drink.']});
// Gullhaven: the moon tide each festival month; egging on the cliffs while the gulls nest
act('moontide', 'beachcombing at the moon tide', 'driftstore', [3, 4], 'night', {fun: 1, coin: .6, lore: .4}, [[1, {pu: 1}, '{pu}']],
  {feast: 'moontide', say: ['Lantern here!', 'What is that?', 'Tide is turning!', 'Coins!', 'Wet boots again.']});
act('eggs', 'egging on the cliffs', 'eggerhut', [2, 3], 'day', {fun: .8, coin: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.pu.eggOk, cls: {ranger: 1}, trait: {brave: .4, cautious: -.6}, say: ['Lower me down.', 'Gulls! Mind your head.', 'Got one.', 'Hold that rope.', 'Do not look down.']});
// the trailhead hamlets (iq-m5-208, sim/pursuits2.js): Cragfoot's guides once a stay, its mule string by day, the fell
// lamp on dark nights; Fernhythe's woodcutters by day, the loaf to the Greenway at dawn or dusk once a stay, the Wealdkin's moot once a stay
act('fellguide', 'out with the fell guides', 'guidehut', [3, 4], 'day', {lore: .6, train: .6}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.pu.fellOk, cls: {ranger: .6}, trait: {vigilant: .5, brave: .3, lazy: -.6}, say: ['Test it first.', 'That one sags.', 'Mind the loose stone.', 'Long way round, then.', 'Mark it.']});
act('mulestring', 'leading the mule string', 'mulefold', [3, 4], 'day', {coin: .8, bond: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 6 && c.hr < 16 && c.pu.muleOk, trait: {cheerful: .4, strong: .3, lazy: -.4}, say: ['Come on, you.', 'Easy on the bend.', 'Not that way.', 'Good lass.', 'Nearly at the top.']});
act('felllamp', 'keeping the fell lamp', 'guidehut', [2, 4], 'night', {faith: .5, fame: .3, bond: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 20 && c.pu.lampOk, trait: {vigilant: .6, pious: .3, loyal: .3}, say: ['Trim the wick.', 'Anyone out there?', 'Was that a light?', 'Cold tonight.', 'Keep it burning.']});
act('felling', 'felling with the woodcutters', 'fellerslodge', [3, 5], 'day', {coin: .7, train: .6}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 7 && c.hr < 16 && c.pu.fellingOk, trait: {strong: .8, lazy: -.6}, say: ['Timber!', 'Stand clear.', 'Your turn on the saw.', 'Mind the kickback.', 'Not that one. It is old.']});
act('firstloaf', 'carrying the loaf to the Greenway', 'fellerslodge', [1, 2], 'any', {faith: .7, lore: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => ((c.hr >= 5 && c.hr < 10) || (c.hr >= 17 && c.hr < 21)) && c.pu.loafOk, trait: {pious: .6, curious: .4}, say: ['Still warm.', 'Quiet under the trees.', 'Is something there?', 'For the hart, then.', 'The dew is heavy.']});
act('wealdmoot', 'at the Wealdkin\'s moot', 'mootlodge', [2, 3], 'day', {lore: 1, coin: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 9 && c.hr < 18 && c.pu.mootOk, trait: {curious: .7, bookish: .4}, say: ['Salt for salve, then.', 'Which ways are watched?', 'They speak so softly.', 'Thank you.', 'Is the Greenway quiet?']});
// the south's hamlets (iq-m5-309, sim/hamlets.js): Stoneacre's masons' yard by day and its bounds once a stay; Kellbridge's
// bridge lamp on the nights the carriers are late, and the carriers' ford by day
act('dressstone', 'dressing stone with the masons', 'masonyard', [3, 5], 'day', {coin: .7, train: .6}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 7 && c.hr < 17 && c.pu.stoneOk, trait: {strong: .7, lazy: -.6}, say: ['True to the line.', 'Mind your thumb.', 'Hear it ring?', 'Another face to do.', 'Pass the claw.']});
act('bounds', 'beating the bounds', 'masonyard', [2, 3], 'day', {bond: .6, fame: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 9 && c.hr < 16 && c.pu.boundsOk, trait: {cheerful: .5, loyal: .3}, say: ['Next stone!', 'Remember this one.', 'Is that stone moved?', 'Bump him gently.', 'Last one, then ale.']});
act('bridgevigil', 'keeping the bridge lamp', 'bridgechapel', [2, 4], 'night', {faith: .6, fame: .3, bond: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 20 && c.pu.vigilOk, trait: {pious: .6, vigilant: .5}, say: ['Trim the wick.', 'Cart on the road.', 'This way, over the bridge!', 'Quiet water tonight.', 'Did you hear that?']});
act('kellford', 'at the carriers\' ford', 'bridgechapel', [3, 4], 'day', {coin: .8, train: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 7 && c.hr < 17 && c.pu.fordOk, trait: {strong: .6, lazy: -.5}, say: ['Heave!', 'Left, on the stones!', 'Steady the leader.', 'Mind the deep side.', 'Over she goes.']});
// SF2 to SF4's hamlets (iq-m5-309, sim/hamlets.js): Saltcote's pans by day and its first salt once a stay; Hythe Cross's
// market on market days and its punt by day; Westmarch End's shearing by day and its sheep wash once a stay; Withy
// Holme's withies by day and its basket house of an evening
act('saltpan', 'at the salt pans', 'boilinghouse', [3, 5], 'day', {coin: .7, train: .5}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 7 && c.hr < 17 && c.pu.panOk, trait: {cautious: .4, lazy: -.6}, say: ['Rake it gently.', 'Mind the boil!', 'Feel that heat.', 'More driftwood.', 'White as snow, look.']});
act('firstsalt', 'carrying the first salt', 'boilinghouse', [1, 2], 'day', {faith: .7, fame: .4, bond: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 6 && c.hr < 11 && c.pu.saltOk, trait: {pious: .6, cheerful: .3}, say: ['Steady with the box.', 'Bless the pans.', 'Mind the gulls.', 'A pinch for luck.', 'Nearly there.']});
act('crossmarket', 'at the cross market', 'crosshouse', [2, 4], 'day', {coin: .6, fame: .4, fun: .5}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 8 && c.hr < 16 && c.pu.marketOk, trait: {cheerful: .6, greedy: .4}, say: ['Fine heifers here!', 'What am I bid?', 'Fresh from the mere!', 'A fair price, friend.', 'Sold!']});
act('merepunt', 'poling the mere punt', 'crosshouse', [3, 4], 'day', {coin: .8, train: .5}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 7 && c.hr < 17 && c.pu.puntOk, trait: {strong: .6, lazy: -.5}, say: ['Push off!', 'Mind the weed.', 'Steady, sheep.', 'Far bank coming.', 'Pole up!']});
act('shearing', 'at the shearing', 'shearbarn', [3, 5], 'day', {coin: .7, train: .6}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 7 && c.hr < 17 && c.pu.shearOk, trait: {cautious: .4, strong: .4, lazy: -.6}, say: ['Hold her still.', 'One long cut.', 'Roll the fleece.', 'Next ewe!', 'Mind her ears.']});
act('sheepwash', 'at the sheep wash', 'shearbarn', [2, 3], 'day', {bond: .6, fame: .4, fun: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 9 && c.hr < 16 && c.pu.washOk, trait: {cheerful: .5, loyal: .3}, say: ['In she goes!', 'Duck her under.', 'Cold, cold, cold!', 'Hold the hurdle!', 'Last one, then dinner.']});
act('withycut', 'cutting withies', 'baskethouse', [3, 5], 'day', {coin: .7, train: .5}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 7 && c.hr < 16 && c.pu.withyOk, trait: {strong: .4, cautious: .3, lazy: -.6}, say: ['Cut at the stool.', 'Bundle of fifty.', 'Mind the dyke!', 'Good straight rods.', 'Tie it tight.']});
act('basketweave', 'at the basket house', 'baskethouse', [2, 3], 'any', {fun: .7, coin: .3, bond: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 15 && c.hr < 22 && c.pu.basketOk, trait: {cautious: .4, bookish: .3}, say: ['Over, under.', 'Wet the rod.', 'Is that a creel?', 'Pass the bodkin.', 'Tell the willow one.']});
// every fair: the mummers play the guild, once a fair; the beast show now and then
act('mummers', 'watching the mummers play the guild', 'mummerscart', [2, 3], 'any', {fun: 1.4, fame: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 16 && c.hr < 23 && c.pu.mummerOk, say: ['Is that meant to be me?', 'I never said that!', 'Look at the dragon!', 'Bravo!', 'That was not how it went.']});
act('beastshow', 'at the beast show', 'beastwagon', [1, 2], 'day', {fun: .8, lore: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.pu.beastOk, trait: {curious: .6, pious: .3}, say: ['Poor thing.', 'Look at those eyes.', 'How much for it?', 'Stand back.', 'It wants out.']});
// a caravan's camp: signing on as its guards; tales round its fire at night
act('signon', 'signing on with the caravan', 'masterwagon', [2, 3], 'day', {coin: 1.2}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.pu.signOk, trait: {greedy: .6, loyal: .3}, say: ['Which road?', 'How many wagons?', 'Half now, half there.', 'We will see you through.', 'Bandits on that stretch?']});
act('fartales', 'by the caravan\'s fire', 'masterwagon', [2, 3], 'night', {lore: 1.2, fun: .6}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 19 && c.pu.taleOk, trait: {curious: 1, bookish: .4}, say: ['Further than the Frostspine?', 'Tell it again.', 'Is that true?', 'What did you trade there?', 'More wood on the fire.']});
// a house's war camp: its sortie against a lair nearby; drill at dawn
act('sortie', 'riding out on the house\'s sortie', 'commandtent', [5, 7], 'day', {fame: 1.4, train: 1}, [[1, {pu: 1}, '{pu}']],
  {group: 'free', cond: c => !c.hurt && c.hr < 12 && c.pu.sortieOk, trait: {brave: .6, glory: .6, cautious: -.4}, say: ['For the house!', 'Form up!', 'Stay with the banner.', 'Into them!', 'Hold the flank!']});
act('housedrill', 'drilling with the house\'s men', 'commandtent', [2, 3], 'day', {train: 1.2}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.hr >= 5 && c.hr < 10 && c.pu.drillOk, trait: {loyal: .4, lazy: -.8}, say: ['On my count!', 'Again.', 'Shields!', 'Better.', 'Watch the sergeant.']});
// a new village: lending a hand in its first year
act('firstyear', 'lending the settlers a hand', 'settlerhut', [3, 5], 'day', {fame: .6, bond: .5, faith: .3}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.pu.firstOk, trait: {strong: .5, loyal: .4, cheerful: .4, lazy: -.8}, say: ['Where do you want it?', 'Dig here?', 'Lift on three.', 'Fine work.', 'That post is crooked.']});
// five places: local crafts against the weather, a fitting for a piece of gear
act('localfit', 'at the fitters\' shop', 'fitter', [2, 3], 'day', {gear: 1.2}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.pu.fitOk, trait: {cautious: .4}, say: ['Will it keep the cold out?', 'A good fit.', 'How long?', 'Try it on.', 'Neat stitching.']});
// any town: a rival town's champion comes to answer a deed of the guild's for its neighbour (towns that compete)
act('challenge', 'answering a rival town\'s champion', null, [1, 2], 'day', {fame: 1, fun: .6}, [[1, {pu: 1}, '{pu}']],
  {cond: c => !c.hurt && c.pu.challengeOk, trait: {glory: .8, brave: .4, cautious: -.4}, say: ['From where, you say?', 'Name the contest.', 'Your town or mine?', 'Done.', 'Best of three.']});
// the houses' seats (iq-m5-189, sim/houseseats.js): court with the house, a patron contract asked in person, the house's
// own feast day, and Morrandt's hunt
act('seatcourt', 'at the house\'s court', 'seathall', [2, 3], 'day', {fame: 1, lore: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 9 && c.hr < 17 && c.pu.courtOk, trait: {glory: .5, proud: .4, grumpy: -.5}, say: ['My lord.', 'The guild sends its respects.', 'A fine hall.', 'Long wait.', 'They are calling us up.']});
act('patronask', 'asking the house for work', 'manor', [1, 2], 'day', {coin: 1, fame: .4}, [[1, {pu: 1}, '{pu}']],
  {cond: c => c.hr >= 9 && c.hr < 16 && c.pu.askOk, trait: {greedy: .5, glory: .3}, say: ['Any work for the guild?', 'Show me the map.', 'Three days? Done.', 'We are the ones for it.', 'Name the place.']});
act('loafmass', 'at Loaf Mass', 'seathall', [3, 4], 'any', {fun: 1.4, faith: .4, bond: .5}, [[1, {pu: 1}, '{pu}']],
  {feast: 'loafmass', say: ['Smell that bread.', 'Pass the butter.', 'Bless the miller.', 'Another loaf!', 'Best flour in the land.']});
act('roadfeast', 'at the Wayfarers\' Feast', 'seathall', [3, 4], 'night', {fun: 1.4, lore: .4, bond: .5}, [[1, {pu: 1}, '{pu}']],
  {feast: 'roadfeast', say: ['Where are you bound?', 'Room on the bench?', 'To the road!', 'A song, someone.', 'Pass the jug.']});
act('holdnight', 'at Hold Night', 'seathall', [3, 4], 'night', {fun: 1.2, fame: .6, bond: .5}, [[1, {pu: 1}, '{pu}']],
  {feast: 'holdnight', say: ['To the north!', 'Fill the horns.', 'He remembers every name.', 'Hear, hear!', 'Another log on.']});
act('seathunt', 'hunting with the house\'s huntsmen', null, [5, 7], 'day', {fun: 1, train: .8, fame: .4}, [[1, {pu: 1}, '{pu}']],
  {away: true, cond: c => !c.hurt && c.hr >= 6 && c.hr < 10 && c.pu.huntOk, cls: {ranger: 1, knight: .4}, trait: {brave: .4, cautious: -.4}, say: ['Hounds are on it!', 'Through the pines.', 'Spears ready.', 'Quiet now.', 'There! By the stream.']});
// every place: walking with a friend (sim/friends.js), once a stay
act('friendwalk', 'walking with a friend', null, [1, 2], 'day', {bond: .8, fun: .8}, [[1, {mood: .08, rel: .06}, '{hero} walks the lanes of {place} with {npc}, an old friend now, and hears all the news.'],
  [.35, {mood: .06, rel: .05, rumour: 1}, '{npc} tells {hero}, as a friend and in confidence: {rumour}'], [.2, {mood: .1, rel: .04, item: 'trinket'}, '{npc} presses {ware} on {hero} for the road, and will not hear a word against it.']],
  {cond: c => !!c.friend && !c.friendDone, trait: {loyal: .6, cheerful: .4}, say: ['Good to see you!', 'How is the family?', 'You look well.', 'Same as ever.', 'I missed this place.']});
/* the north's places (M6.7, iq-m5-352; sim/northplaces.js): each place's own thing, added after every older activity */
for (const S of PLACE_SIGS) act(S.act, S.title, S.bld, S.h, S.when === 'any' ? null : S.when, S.need, [[1, {pu: 1}, '{pu}']], {cond: c => !!c.pu[S.act], trait: S.trait, say: S.say});
export const ACTIVITIES = A;

/* ------------------------------------------------------------------ the quests
   steps: talk (a person, here or in another place), visit (a place), clear (a dungeon), slay (a named monster), have
   (materials), search (in a place). Rewards are modest; the relic lead can end in a relic, never for certain. */
const Q = {
  apprentice: {name: 'The Missing Apprentice', giver: s => s === 'smithy' || s === 'forge', make: (g, c, r) => [{k: 'clear', site: c.near(r), qd: 1}, {k: 'talk', npc: c.giver}], qd: 'rescue',
    reward: {temper: 1, gold: 5, rel: .3}, line: g => 'The apprentice ran off to {site} on a dare.'},
  letter: {name: 'A Letter to Deliver', giver: () => true, make: (g, c, r) => [{k: 'visit', place: c.other(r)}], reward: {gold: 6, regard: 4, rel: .2}, line: () => 'A sealed letter for someone in {place2}.'},
  graves: {name: 'The Grave-Robbers', giver: s => s === 'temple' || s === 'shrine', make: (g, c, r) => [{k: 'clear', site: c.near(r), qd: 1}], qd: 'relic', reward: {rep: 25, renown: 4, rel: .2}, line: () => 'Bones taken from the churchyard, carried off towards {site} by grave-robbers in the Cult\'s pay.'},
  feud: {name: 'Bad Blood', giver: (s, p) => p.ties.some(t => t.k === 'rival'), make: (g, c, r) => [{k: 'talk', npc: c.giverP.ties.find(t => t.k === 'rival').id}, {k: 'talk', npc: c.giver}],
    reward: {regard: 6, mood: .1, rel: .25}, line: () => 'An old feud in {place} is about to turn to blood.'},
  relic: {name: 'A Lead on a Relic', giver: s => s === 'library' || s === 'shrine', rare: true, make: (g, c, r) => [{k: 'talk', npc: c.scholar(r)}, {k: 'clear', site: c.deep(r)}],
    reward: {relic: .35, gem: 1, book: .5}, line: () => 'An old roll names something holy buried at {site}.'},
  materials: {name: 'The Smith\'s Masterwork', giver: s => s === 'smithy' || s === 'forge', make: () => [{k: 'have', mats: {scrap: 12, ember: 1}}], reward: {temper: 2, rel: .3}, line: () => 'A smith wants ember and iron for a masterwork, and will work for the guild in return.'},
  lost: {name: 'A Child Gone Missing', giver: s => !s, make: (g, c) => [{k: 'search', place: c.placeId}], reward: {regard: 8, mood: .15, rel: .4}, line: () => 'A child has not come home in {place}.'},
  cell: {name: 'The Cult Cell', giver: s => s === 'barracks' || s === 'castle', make: (g, c, r) => [{k: 'search', place: c.placeId}, {k: 'clear', site: c.near(r)}], reward: {cult: -8, renown: 5, gold: 4}, line: () => 'The Ashen Cult meets somewhere in {place}, and stores its arms at {site}.'},
  bounty: {name: 'A Bounty', giver: s => s === 'board' || s === 'guild' || s === 'barracks', need: g => (fixMonsters(g).named || []).length > 0,
    make: (g, c, r) => { const n = r.pick(g.monsters.named); return [{k: 'slay', named: n.id, deaths: n.deaths || 0, name: n.base || n.title}]; }, reward: {gold: 14, renown: 6}, line: () => 'A price on the head of {named}.'},
  escort: {name: 'Safe Passage', giver: s => s === 'market' || s === 'docks', make: (g, c, r) => [{k: 'visit', place: c.other(r)}], reward: {gold: 8, rel: .2}, line: () => 'A trader wants company on the road to {place2}.'},
  herbs: {name: 'Rare Herbs', giver: s => s === 'apothecary', make: (g, c, r) => [{k: 'clear', site: c.near(r, ['marsh', 'wood'])}], reward: {draughts: 4, rel: .3}, line: () => 'The herbs the apothecary needs grow only by {site}.'},
  // quest dungeons (iq-m5-058, sim/questdungeons.js): a captive to bring home, a scholar or priest to see safely in and
  // out, and a relic the Ashen Cult's thieves hold; each in a place opened for the quest (a sealed part of a site near by
  // when the realm has no room for another)
  captive: {name: 'Taken by the Cult', giver: s => s === 'barracks' || s === 'castle' || s === 'guild' || s === 'board', make: () => [{k: 'clear', site: null, qd: 1}], qd: 'rescue', open: ['crypt', 'cave'],
    reward: {regard: 6, renown: 3, rel: .35}, line: () => 'Cultists carried off {who}, and hold {them} in {site}.'},
  pilgrim: {name: 'Into the Dark with a Scholar', giver: s => s === 'temple' || s === 'shrine' || s === 'library', make: () => [{k: 'clear', site: null, qd: 1}], qd: 'escort', open: ['crypt', 'ruin'],
    reward: {regard: 5, rel: .4, book: .35, gold: 4}, line: () => '{who} must go into {site} to {does}, and asks the guild to keep {them} alive there.'},
  reliquary: {name: 'The Stolen Relic', giver: s => s === 'temple' || s === 'shrine', rare: true, need: g => ((g.realm.cult || {}).relics || []).length > 0, make: () => [{k: 'clear', site: null, qd: 1}], qd: 'relic', open: ['cave', 'ruin'],
    reward: {renown: 4, regard: 4, rel: .3}, line: () => 'Cult thieves hide {relic} in {site}. The temple cannot keep it safe, and asks the guild to take it.'},
  wager: {name: 'A Rival\'s Wager', giver: s => s === 'guild' || s === 'arena', make: (g, c, r) => [{k: 'clear', site: c.near(r)}], reward: {renown: 6, gold: 6}, line: () => 'A rival guild bets the Company cannot clear {site} within the week.'}
};
// more by trade and region, and the follow-ups a choice may open (iq-m5-111, the quest rework; their words, limits and
// choices in sim/questkinds.js)
Object.assign(Q, {
  cellar: {name: 'Thieves in the Cellar', giver: s => s === 'tavern' || s === 'inn', make: (g, c) => [{k: 'search', place: c.placeId}], reward: {gold: 6, regard: 3, rel: .25}, line: () => 'Casks have gone from a cellar in {place}, the lock untouched.'},
  debt: {name: 'A Debt to Collect', giver: s => s === 'bank' || s === 'tradepost' || s === 'guild', make: (g, c, r) => { const d = c.someoneIn(r); return d ? [{k: 'talk', npc: d}] : [{k: 'visit', place: c.other(r)}]; }, reward: {gold: 10, rel: .2}, line: () => 'Someone in {place2} owes a house of {place} money, and will not pay.'},
  flock: {name: 'Strays on the Hill', giver: (s, p) => !s && /shepherd|herder|farmer/.test(p.role), make: (g, c) => [{k: 'search', place: c.placeId}], reward: {gold: 2, regard: 4, rel: .35}, line: () => 'A flock broke out in the night, and half of it is up on the hill above {place}.'},
  weir: {name: 'The Cut Weir', giver: (s, p) => /eel fisher|boatman|reed-cutter/.test(p.role), make: (g, c, r) => [{k: 'search', place: c.placeId}, {k: 'clear', site: c.near(r, ['marsh', 'wood'])}], reward: {gold: 5, regard: 4, rel: .3}, line: () => 'Someone cut an eel weir in {place} in the night, and the trail leads to {site}.'},
  grudge: {name: 'Making Amends', giver: () => false, need: () => false, make: (g, c) => [{k: 'talk', npc: c.giver}], reward: {regard: 2, rel: .45, unprice: 1}, line: () => 'Someone the Company sided against in {place} wants it made right.'},
  reader: {name: 'The Real Reader', giver: () => false, need: () => false, make: (g, c, r) => [{k: 'visit', place: c.other(r)}], reward: {gold: 5, regard: 2, rel: .2}, line: () => 'The letter the Company carried was meant for someone in {place2}.'}
});
// a rebuilt town's thanks (round 6, sim/works.js W2): never offered like the others; given when a rebuilding the Company
// helped with is finished (offerThanks): come back if away, then sup with the one who asks
Q.thanks = {name: 'The Town\'s Thanks', giver: s => s === 'temple' || s === 'shrine' || s === 'inn', need: () => false, make: () => [], reward: {gold: 5, regard: 5, rel: .3, draughts: 2},
  line: () => '{place} wants to thank the Company for the rebuilding: a supper in the hall, and a gift from the town.'};
// a local legend looked into (sim/legends.js): never offered like the others; begun when a legend heard of is looked into
Q.legend = {name: 'A local legend', giver: () => false, need: () => false, make: () => [], reward: {}, line: () => ''};
// a friend's favour (sim/friends.js, iq-m5-047): asked by a hero's friend in town, never offered like the others; one step
Q.favour = {name: 'A Friend\'s Favour', giver: () => false, need: () => false, make: () => [], reward: {regard: 3, gold: 2, rel: .25}, line: () => ''};
export const QUESTS = Q;

/* ------------------------------------------------------------------ offered and accepted (iq-m5-064, the user's points 1 and 15)
   A town quest is offered when it is heard of (a person, the notice board, the inn). The Steward takes it up at once by
   the Charter while the Company has room (Careful leaves a rival's wager and a bounty to the player); else it waits in
   the QUESTS log as offered until the player takes it up or it lapses. States: offered, open (accepted), done, lapsed,
   dropped (set aside by the player). */
export const QL_TUNE = {offered: 3, offerDays: 4, days: 12, reach: 6, purpose: true, first: true, offer: true, later: true};      // (later, iq-m5-111: the Steward takes up the best offered quest when room frees, by the Charter's QUESTS switch; days: a quest with a limit runs so many days once taken up)      // (later: the Steward takes up an offered quest when room frees; purpose, first, offer: the visit's purpose, a quest step first, offered quests; off brings back the old ways, for the balance tools)
/* quests in hand (iq-m5-317b, the user, 18 Nov: the book showed nothing in hand while ACCEPT said the Company's hands were
   full, the legends it was looking into counted but never listed): one rule for the limit and the book. heldQuests are
   every town quest the guild holds open (each listed in the quest book under PURSUING or IN HAND, sim/questlog.js), and
   the room rises with rank: four at ranks F and E, six at D and C, eight at B, ten at A and S */
const CAP_BY_RANK = {F: 4, E: 4, D: 6, C: 6, B: 8, A: 10, S: 10};
export const questCap = g => CAP_BY_RANK[(g && g.realm && g.realm.rank) || 'F'] || 4;
export const heldQuests = g => ((g && g.life && g.life.quests) || []).filter(q => q.state === 'open');
export const questsFull = g => heldQuests(g).length >= questCap(g);
export const FULL_WORDS = 'The Company has its hands full: give a quest up first (GIVE IT UP on its card), or let one finish.';
/* open quests that can no longer be finished lapse, each with a line saying why (hourly, and when a save is loaded): its
   place gone, its giver gone, the dungeon it sends the Company to gone, the one to speak with gone; a legend the Company
   meant to look into while it stayed in the legend's own place goes back among the LEGENDS once the Company has left
   (looked into again on its next stay there: nothing lost). Returns how many it tidied */
export function tidyQuests(g){
  if (!g || !g.life || !Array.isArray(g.life.quests)) return 0; const L = g.life, H = hourOf(g); let n = 0;
  for (let i = L.quests.length - 1; i >= 0; i--){ const q = L.quests[i]; if (!q || q.state !== 'open') continue; const st = (q.steps || [])[q.step] || {};
    if (q.kind === 'legend' && L.place !== q.place && (q.place == null || placeById(q.place))){ const rec = (L.legends || {})[q.legend]; if (rec && rec.state === 'looking') rec.state = 'heard';
      L.quests.splice(i, 1); n++; continue; }
    const gonePl = [q.place, st.place].find(id => id && !placeById(id)), npc = st.npc && (st.k === 'talk' || st.k === 'handin') ? st.npc : null;
    const S = st.k === 'clear' && st.site && !q.qdPending ? siteById(st.site) : null;
    const why = gonePl ? `${pn(gonePl)} is gone, and what was asked with it` : q.giver && !personById(q.giver) ? 'the one who asked it has gone' : npc && !personById(npc) ? 'the one to speak with has gone'
      : st.k === 'clear' && st.site && !q.qdPending && (!S || S.gone) ? 'the dungeon it sent the Company to is gone' : null;
    if (!why) continue;
    q.state = 'lapsed'; q.end = H; q.handinBy = null; q.why = why; beat(q, H, `It lapsed: ${why}.`); log(L, H, q.place, `"${q.name}" lapses: ${why}.`, -1);
    if (g.realm && g.realm.feed) feed(g, `"${q.name}" lapses: ${why}.`); n++; }
  return n; }
/* take up an offered town quest (the player, or the Steward when room frees up): its dungeon opens now; null when done,
   else why not in words */
export function takeUpLife(g, q, by){
  const L = fixLife(g), H = hourOf(g); if (!q || q.state !== 'offered') return 'That quest is no longer offered.';
  if (questsFull(g)) return FULL_WORDS;
  if (!placeById(q.place)){ q.state = 'lapsed'; q.why = 'the place it was offered in has moved on'; return 'The place that asked has moved on, and the quest with it.'; }      /* (a fair or a camp packed up before anyone took it up, iq-m5-306) */
  if (q.qdPending){ const kd = Q[q.kind], r = rng(hashSeed('qtake', g.realm.seed, q.id, H)), giver = personById(q.giver);
    const sp = giver && qdSpec(g, kd, q.kind, questCtx(g, L, q.place, q.giver, r), r, giver, q.place, q.steps, q), rec = sp && openQD(g, 'life:' + q.id, sp);
    if (!rec){ q.state = 'lapsed'; q.why = 'the trail went cold before anyone took it up'; return 'The trail has gone cold: nobody can say where to look now.'; }
    const st0 = q.steps.find(s => s.qd); st0.site = rec.site; delete q.qdPending; q.text = (q.text || '').replace('a dungeon near by', (siteById(rec.site) || {name: 'a dungeon near by'}).name); }
  if (by !== 'steward') q.wasUntil = q.until;      /* (kept so it can be handed back as it was: sim/takeback.js questBack) */
  q.state = 'open'; q.by = by || 'you'; q.until = H + 24*openDays(q.kind); q.taken = H;
  beat(q, H, by === 'steward' ? 'The Steward takes it up, as the Charter allows.' : 'You take it up.'); if (forkAt(q) === 0) raiseFork(g, L, q, H);
  log(L, H, q.place, `${by === 'steward' ? 'The Steward' : 'You'} take${by === 'steward' ? 's' : ''} up "${q.name}".`, 0);
  return null;
}
/* the purpose of a visit (iq-m5-064, the user's point 1: the Company enters a town with a purpose, never wanders): what
   it came for, carried from the journey (sim/trip.js T.purpose) into the stay, where each hero's first hours go to the
   things that serve it, at the buildings that serve it; then the place's own things. say: after "to" / "for" */
export const PURPOSE = {
  restock: {one: true, say: 'to restock for the road', acts: ['market', 'physic', 'whetstone']},
  mend: {hurt: true, say: 'to have the wounded tended', acts: ['heal', 'pray', 'blessing']},
  rest: {say: 'to rest and lift its spirits', acts: ['meal', 'bath', 'spa', 'drink', 'gardens', 'letters', 'talk', 'song', 'sleep', 'cook']},
  feast: {say: 'for the feast', acts: []},
  games: {say: 'for the Games', acts: ['tourney', 'arena', 'wager']},
  quest: {one: true, say: 'for a quest', acts: ['quest', 'search', 'legend', 'listen', 'gossip']},
  recruit: {one: true, say: 'to find recruits', acts: ['recruit', 'board', 'drink', 'listen']},
  sell: {one: true, say: 'to sell what the pack carries', acts: ['haggle', 'marketday', 'market']},
  rebuild: {say: 'to help rebuild the town', acts: ['rebuild', 'help']},
  cultwarn: {say: 'to stand with the town against the Cult tonight', acts: ['watch', 'help']},      // Cult fires seen in the hills near it (sim/cultwarn.js, iq-m5-327)
  pick: {one: true, say: 'as you asked', acts: ['market', 'physic', 'whetstone']},
  defend: {one: true, say: 'on its way home to defend the hall', acts: ['market', 'physic']},
  smith: {say: 'to have its gear mended', acts: ['temper', 'fitting', 'masterwork', 'whetstone']}};      // the Steward's detour to a smith (sim/wear.js smithDetour, iq-m5-069)
/* why a hero does what they do, when it is not the visit's purpose: by the need it serves most */
const NEED_WHY = {rest: 'to rest before the road', fun: 'to lift their spirits', coin: 'to earn the guild some coin', gear: 'to see to their gear', faith: 'to keep their faith', fame: 'to make the guild\'s name here',
  lore: 'to learn what the town knows', bond: 'to be with the Company', train: 'to keep sharp', heal: 'to mend', quest: 'for a quest the Company has taken up'};
const OWN_WHY = 'for what this place is known for';
function whyOf(a, own, N){ if (own) return OWN_WHY; let best = null, bv = 0; for (const k in a.need){ const v = (N[k] || 0)*a.need[k]; if (v > bv){ bv = v; best = k; } } return NEED_WHY[best] || NEED_WHY.fun; }
/* the visit's purpose in words, as the stay begins: "to restock for the road", 'for "The Drowned Bell"' */
export function purposeWords(g, P0){ if (!P0) return null; const K = PURPOSE[P0.k]; if (!K) return null;
  if (P0.k === 'quest' && P0.title) return `for "${P0.title}"`; if (P0.k === 'feast' && P0.name) return `for ${P0.name}`; return K.say; }

/* ------------------------------------------------------------------ one hour of life */
const NIGHT = h => h >= 21 || h < 6;
function needs(g, h, name, L, place, H, r){
  const tr = traitsOf(h), hurt = injured(g, h), m = h.mood || 0, ps = priceScale(g), U = Math.max(2, Math.round(25*ps));
  const best = SLOTS.map(s => h.gear && h.gear[s]).filter(Boolean), weak = best.length ? Math.min(...best.map(it => it.power)) / Math.max(1, powerCap(h.lv || 1)) : .5;
  return {rest: NIGHT(H % 24) ? 3 : .3, fun: clamp(.35 - m, 0, 1.2), coin: clamp(1 - g.gold / (U*60), 0, 1) + (tr.includes('greedy') ? .4 : 0), gear: clamp(.95 - weak, 0, .8)*2,
    faith: (tr.includes('pious') ? .6 : .1) + (like(h.cls, ['cleric']) ? .3*like(h.cls, ['cleric']) : 0), fame: (tr.includes('glory') ? .7 : .2), lore: (tr.includes('bookish') || tr.includes('curious') ? .6 : .15) + (like(h.cls, ['mage']) ? .3*like(h.cls, ['mage']) : 0),
    bond: (tr.includes('loyal') || tr.includes('cheerful') ? .5 : .2), train: tr.includes('lazy') ? .1 : .5, heal: hurt ? 2 : 0, quest: 1};
}
function ctxFor(g, L, name, h, place, H){
  const P = placeById(place), T = g.realm.trip, party = (T && T.party) || [], mates = party.filter(n => n !== name && g.heroes[n]);
  const tr = traitsOf(h), FT = fixTown(g), rec = placeRec(L, place);
  // a town smith hones a piece once, the great forge of Cinderhold twice; deeper work is the guild forge's
  const depth = P.services.includes('forge') ? 2 : 1, temperable = SLOTS.some(s => { const it = h.gear && h.gear[s]; return it && (it.temper || 0) < Math.min(depth, maxTempers(g, it)) && Math.round(it.power*1.05) <= powerCap(h.lv || 1, it.rar); });
  const rival = g.realm.rivals && g.realm.rivals.list && g.realm.rivals.list.filter(q => q.alive).length ? true : false;
  const qs = L.quests.filter(q => q.state === 'open'), step = q => q.steps[q.step];
  // the second batch (iq-m5-047): what its things need (sim/pastimes.js), the weather (a storm today or tomorrow, a still
  // night), and the hero's own friend here (sim/friends.js)
  const d1 = Math.floor(H/24) + 1, wx = weatherAt(g, d1), wx2 = weatherAt(g, d1 + 1), stormy = W => W.k === 'storm' || (W.k === 'rain' && W.sev >= 3);
  const more = {pt: pastimeCtx(g, L, name, place, H), pu: pursuitCtx(g, L, name, place, H), storm: stormy(wx), stormDue: stormy(wx) || stormy(wx2), still: wx.k === 'clear' || wx.k === 'cloud' || wx.k === 'fog', friend: friendAt(L, name, place), friendDone: !!(L.fwalk && L.fwalk[name] === L.since)};
  return {...more, P, place, cls: h.cls, mood: h.mood || 0, gold: g.gold, greedy: tr.includes('greedy'), hurt: injured(g, h), temperable, mate: mates.length ? mates : null, rival,
    regard: rec.regard, step: stepOf(rec.regard), rebuilding: ((g.realm.works || {})[place] || []).some(w => w.kind === 'rebuild' && w.done == null && w.begin <= H && H < w.until), called: ((g.realm.works || {})[place] || []).some(w => w.kind === 'rebuild' && w.done == null && w.called != null && w.begin <= H && H < w.until), fest: rec.fest >= H, event: rec.event && rec.event.until > H ? rec.event.k : null, hr: H % 24,
    feast: (f => f ? f.k : null)(feastAt(g.realm.seed, place, H)), sceneOn: sceneBusy(g, L, H), listsOk: listsOk(g, L, name, place, H), legend: legendHere(g, L, place), readThisFair: !!(L.read && L.read[place + ':' + name]), cult: (g.realm.cult && g.realm.cult.threat) || 0, draughts: FT.draughts || 0, recruitRoom: (g.recruits || []).length < 6,
    questHere: qs.some(q => step(q) && (step(q).k === 'talk' || step(q).k === 'handin') && !(q.ask && !q.fork) && personById(step(q).npc) && step(q).npc.startsWith(place + ':')), searchHere: qs.some(q => step(q) && step(q).k === 'search' && step(q).place === place)};
}
/* choose what a hero does next: every activity the place allows, scored by need and character, then a seeded pick
   among the best (so the same hour always plays the same) */
function choose(g, L, name, h, place, H, r){
  const ctx = ctxFor(g, L, name, h, place, H), N = needs(g, h, name, L, place, H, r), tr = traitsOf(h), hr = H % 24, night = NIGHT(hr), P = ctx.P;
  const recent = (L.acts[name] && L.acts[name].recent) || [];
  const cands = [], own = PLACE_TUNE.on ? ownOf(P) : [];
  for (const a of A){
    if (a.at && !hasBuilding(P, a.at)) continue;
    if (a.when === 'night' && !night) continue; if (a.when === 'day' && night && a.id !== 'heal') continue;
    if (a.attendOnly) continue;      // (gone to only while it is on: sim/attend.js)
    if (a.event && ctx.event !== a.event) continue;
    if (a.feast && ctx.feast !== a.feast) continue;
    if (a.cond && !a.cond(ctx)) continue;
    let s = a.feast ? 6 : a.event ? 2.5 : .2; for (const k in a.need) s += (N[k] || 0)*a.need[k];
    if (a.trait) for (const t in a.trait) if (tr.includes(t)) s += a.trait[t];
    if (a.cls && a.cls[h.cls]) s += a.cls[h.cls];
    if (own.includes(a.id)) s = s*(PLACE_TUNE.homeOf[P.id] || PLACE_TUNE.home) + .3;      // place first (iq-m5-042): the place's own things come first
    if (a.id === 'rebuild' && ctx.called) s += 3;
    if (a.id === 'challenge') s += 3;      // a rival town's champion waits for the Company (sim/wayfare.js): someone answers it (iq-m5-189)      // the town sent word it needs hands (sim/works.js rebuildCallHour): the Company answers it
    if (recent.includes(a.id) && !a.feast) s *= .35;
    if (a.id === 'sleep' && hr >= 6 && hr < 21) s = 0;
    if (s > 0) cands.push([a, s]); }
  cands.sort((x, y) => y[1] - x[1]);
  const said = (a, w) => { L.why = {n: name, a: a.id, w: w || whyOf(a, own.includes(a.id), N)}; return a; };
  // a quest step here that the Company has taken up comes first: one of the Company goes to it at once (iq-m5-064, the
  // user's point 15), unless hurt or one of the others is already on it
  if (QL_TUNE.first && !ctx.feast && (ctx.questHere || ctx.searchHere) && !ctx.hurt && !Object.entries(L.acts).some(([n, a0]) => n !== name && a0 && (a0.id === 'quest' || a0.id === 'search') && H < a0.until)){
    const qa = cands.find(([a]) => a.id === (ctx.questHere ? 'quest' : 'search')) || cands.find(([a]) => a.id === 'quest' || a.id === 'search'); if (qa) return said(qa[0], NEED_WHY.quest); }
  // the visit's purpose (iq-m5-064, the user's point 1): each hero's first pick of the stay goes to what the Company came
  // for, at a building that serves it; then the place's own things
  // (an errand one of them runs for all: the shopping, a word at the notice board; the mending is for the hurt; a feast
  // on here comes before both)
  { const Pp = L.purpose, K = Pp && QL_TUNE.purpose && PURPOSE[Pp.k]; if (K && !ctx.feast && H < Pp.until && !(Pp.done || {})[name] && !(K.one && Object.keys(Pp.done || {}).length) && !(K.hurt ? !ctx.hurt : ctx.hurt && Pp.k !== 'mend')){ const mineP = cands.filter(([a]) => K.acts.includes(a.id) && !a.ps);
      if (mineP.length){ (Pp.done || (Pp.done = {}))[name] = true; return said(r.weighted(mineP.slice(0, 3).map(([a, s]) => [a, s*s])), `${purposeWords(g, Pp)}, the reason the Company came`); } } }
  const top = cands.slice(0, 6).map(([a, s]) => [a, s*s]);
  // one reserved place among the best for the place's own, and one choice in each block of the stay's hours kept for
  // them (the hero who picks first in the block, unless hurt): so a stay in Saltmere is docks, boats and the fish market
  const mine = cands.filter(([a]) => own.includes(a.id));
  if (mine.length && !top.some(([a]) => own.includes(a.id))){ if (top.length >= 6) top.pop(); top.push([mine[0][0], mine[0][1]*mine[0][1]]); }
  if (mine.length && !ctx.hurt && PLACE_TUNE.on){ const blk = Math.floor((H - (L.since || 0)) / (PLACE_TUNE.blockOf[P.id] || PLACE_TUNE.blockOf[P.kind] || PLACE_TUNE.block)), O = L.ownBlock || (L.ownBlock = {b: -1, done: false});
    if (O.b !== blk){ O.b = blk; O.done = false; }
    if (!O.done){ const pick = r.weighted(mine.slice(0, 4).map(([a, s]) => [a, s*s])); return said(pick); } }
  return said(top.length ? r.weighted(top) : A.find(a => a.id === 'stroll'));
}
/* the words of a story, filled from the pools, the place, its people and the guild's own record */
const DISTRICT = {camp: 'the camp', fairground: 'the fairground', square: 'the square', riverside: 'the riverside', lanes: 'the lanes', gate: 'the gate quarter', market: 'the market quarter', temple: 'the temple close', noble: 'the noble quarter',
  guildrow: 'Guild Row', arena: 'the arena quarter', castle: 'the castle hill', poor: 'the Warrens', docks: 'the docks', forges: 'the forge quarter', mines: 'the mine heads', keep: 'the keep yard',
  longhouse: 'the longhouse green', landing: 'the landing', boardwalks: 'the boardwalks', green: 'the green'};
export const districtName = d => DISTRICT[d] || d;
function story(g, L, tpl, v, r){
  // a person who already goes by their trade ("Tam the beekeeper") is not named by it twice
  if (v.npc && v.role && v.npc.endsWith(' the ' + v.role)) tpl = tpl.replace(/\{npc\} the \{role\}/g, '{npc}');
  return tpl.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : W[k] ? pick(r, W[k]) : m);
}
function siteNear(g, place, r, terrains){
  const P = placeById(place), [px, py] = (P && NODES[P.node]) || [0, 0], R = g.realm, reach = mapReach(g), ri = rankIndex(R.rank);
  const ok = SITES.filter(s => !s.gone && R.sites[s.id] && R.sites[s.id].state === 'charted' && s.grade <= Math.min(reach, gradeTop(R.rank)) && (!terrains || terrains.includes(s.terrain)));
  const pool = (ok.length ? ok : SITES.filter(s => s.grade === 1 && !s.dyn)).map(s => [s, Math.hypot(s.x - px, s.y - py)]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  return pool.length ? r.pick(pool)[0] : SITES[0];
}
function rumourText(g, L, place, r, src){
  const R = g.realm, kinds = [];
  const unknown = SITES.filter(s => !s.gone && !unheard(g, s) && (!R.sites[s.id] || R.sites[s.id].state === 'rumour'));
  if (unknown.length) kinds.push(() => { const s = r.pick(unknown); if (!R.sites[s.id] && s.grade <= rankIndex(R.rank) + 3) R.sites[s.id] = {state: 'rumour', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
    return `there's a place called ${s.name} in ${REGIONS[regionOfSite(s)].name}. ${s.blurb}${R.sites[s.id] ? tellTale(g, s, src || 'talk', place) : ''}`; });      // (with a tale of what is inside, true or not: sim/tales.js, iq-m5-188)
  // a tale of a charted dungeon near by, true or not (sim/tales.js, iq-m5-188): how well it is held, or a hoard in it
  { const P0 = placeById(place), at = P0 && NODES[P0.node], ri = rankIndex(R.rank);
    const near = at ? SITES.filter(s => !s.gone && s.x != null && R.sites[s.id] && R.sites[s.id].state === 'charted' && s.grade <= gradeTop(R.rank) && !openTale(g, s.id)).map(s => [s, Math.hypot(s.x - at[0], s.y - at[1])]).sort((a, b) => a[1] - b[1] || (a[0].id < b[0].id ? -1 : 1)).slice(0, 4).map(q => q[0]) : [];
    if (near.length) kinds.push(() => { const s = r.pick(near); return `${s.name} is not far from here.${tellTale(g, s, src || 'talk', place)}`; }); }
  // new tenants on the move or settled (sim/refill.js, iq-m5-188): the world's own news, only while there is some
  { const ten = SITES.filter(s => R.sites[s.id] && R.sites[s.id].state === 'charted' && newsLine(g, s));
    if (ten.length) kinds.push(() => `${newsLine(g, r.pick(ten))}.`); }
  const grown = SITES.filter(s => !s.gone && R.sites[s.id] && R.sites[s.id].grown);
  if (grown.length) kinds.push(() => { const s = r.pick(grown); return `${s.name} has grown bolder since nobody went; it's level ${s.level + R.sites[s.id].grown} now.`; });
  const named = ((g.monsters && g.monsters.named) || []).filter(n => !n.slain);
  if (named.length) kinds.push(() => { const n = r.pick(named); return `${n.base || n.title} has been seen again. People say it remembers the guild.`; });
  const rv = R.rivals && R.rivals.list && R.rivals.list.filter(q => q.alive);
  if (rv && rv.length) kinds.push(() => { const q = r.pick(rv); return `${q.name} are hiring, and their leader ${q.leader || 'has a temper'}.`; });
  kinds.push(() => { const w = place ? tellRoad(g, place, src || 'talk') : '';      // a road out of the town, true or not (sim/roadtales.js, iq-m5-265); else the old word of the roads
    return w ? 'o' + w.trim().slice(1) : `the road to ${r.pick(PLACES.filter(p => p.id !== place && !p.late)).name} is ${r.pick(['flooded at the ford', 'watched by bandits', 'safe this month', 'full of pilgrims'])}.`; });
  kinds.push(() => `the Ashen Cult ${((R.cult && R.cult.threat) || 0) > 50 ? 'grows bolder every week' : 'is quiet, for now'}.`);
  // a local legend (sim/legends.js), of this place or one the guild knows: heard, it goes in the journal
  { const near = [place, ...Object.keys(L.places || {}).filter(id => id !== place && placeById(id))].flatMap(id => legendsOf(placeById(id), R.seed)).filter(q => !legendRec(L, q.id));
    if (near.length) kinds.push(() => { const q = r.pick(near); hearLegend(g, L, q, place, hourOf(g)); return `${q.place === place ? 'they say' : `in ${pn(q.place)} they say`} ${q.rumour}.`; }); }
  return r.pick(kinds)();
}
const regionOfSite = s => { let best = 'vellmarch', d = 1e9; for (const [k, Rg] of regionsAt(s.x, s.y)){ const dd = Math.hypot(s.x - Rg.at[0], s.y - Rg.at[1]); if (dd < d){ d = dd; best = k; } } return best; };
const houseFor = (h, place) => { const P0 = place && placeById(place); if (P0 && P0.seat && HOUSES[P0.seat]) return P0.seat;      // at a house's own seat, its own house (iq-m5-189)
  const gr = gradeOfLevel(h.lv || 1); return Object.keys(HOUSES).find(k => HOUSES[k].band.includes(gr)) || 'varrow'; };
const SIGHTS = {capital: ['the castle on its hill', 'the great arena', 'the Kingsroad gate', 'the cathedral\'s rose window', 'the guild row'], port: ['the lighthouse', 'the ships of the far islands', 'the smugglers\' steps', 'the fish market at dawn'],
  mining: ['the great forge', 'the slag hills', 'the mine head at shift change', 'the assay house'], hold: ['the keep on the pass', 'the frozen falls', 'the longhouse rafters'], stilt: ['the boardwalks at dusk', 'the drowned bell tower', 'the eel weirs'],
  town: ['the river quay', 'the old bridge', 'the square on market day'], village: ['the mill', 'the green']};
const CHORE = ['mend a fence', 'carry water up from the well', 'patch a roof', 'find a lost goat', 'dig a ditch', 'stack firewood', 'unload a cart', 'chase a fox from the hens'];
const FEST = ['the Lantern Night', 'a saint\'s day fair', 'the Harvest Home', 'a wedding feast', 'the Founders\' Day', 'a midsummer bonfire'];

/* the signatures played as set pieces when the Company goes to them (the feasts are told by the events director) */
export const SIG_PIECE = {seam: P => `The shift bell rings at the pithead of ${P.name}: the Company goes down the deep seam.`, lists: P => `The heralds cry a bout of the King's Lists in the tiltyard of ${P.name}.`, nightmarket: P => `The night fish market opens under its lanterns in ${P.name}.`, notables: P => `Someone worth meeting has come in off the coach to the parlour at ${P.name}.`, fortune: P => `The fortune-teller lights her lamp at ${P.name}.`,
  // the second batch (iq-m5-047): its own things that are not feasts (the feasts are told by the events director)
  saga: P => `The skald of ${P.name} tunes his harp in the saga-house: there are new verses to make for the guild.`, barrowwatch: P => `A lantern goes up on the barrow watch behind the mill at ${P.name}.`,
  colt: P => `A wild colt off the moors is led into the round pen by the colt barn at ${P.name}.`, wisps: P => `Lights are moving out on the fen beyond ${P.name}, and the causeway-keeper takes down her lamp.`,
  clamp: P => `The burners of ${P.name} settle down for the night by their smoking clamps.`, flock: P => `A storm is coming to ${P.name}: the herders whistle the goats down off the high pastures.`,
  lifeboat: P => `A ship is on the rocks off ${P.name} in the storm: the lifeboat is launched from its house on the shingle.`, prizering: P => `The fair's strongman calls for challengers at the prize ring of ${P.name}.`,
  // the third batch (iq-m5-189): its own things that are not feasts (the feasts are told by the events director)
  threads: P => `A lamp burns late in the rolls room of ${P.name}: someone of the Company is following an old thread.`, beggarking: P => `The Beggar King holds his court by brazier light in the Warrens of ${P.name}.`,
  freetrade: P => `Lanterns are doused along the night shore of ${P.name}: a boat is coming in without a light.`, cutters: P => `The gem-cutters of ${P.name} bend over their wheels in the cutters' hall.`,
  icefish: P => `Holes are cut in the lake ice at ${P.name}, and the ice-fishers settle down by them.`, holmgang: P => `The hazel poles go up by the law house of ${P.name}: a holmgang has been called.`,
  knotcords: P => `The knot-cord keepers of ${P.name} take down their cords to read.`, militia: P => `The militia of ${P.name} turn out on the green to drill.`,
  millwheel: P => `The flood has jammed the mill wheel at ${P.name}, and the miller is calling for strong hands.`, thatchbee: P => `A thatching bee at ${P.name}: the reed is carried up the ladder to a bare roof.`,
  herbround: P => `The herb-wife of ${P.name} sets out on her morning round with her basket.`, burnerstale: P => `The burners of ${P.name} sit down round their fire to talk of what they have seen in the woods.`,
  cairns: P => `The carters of ${P.name} go out to raise the cairns along the ash road.`, passlog: P => `The pass warden of ${P.name} goes out to read the snow on the pass.`,
  lasthearth: P => `Travellers stumble in off the pass to the last hearth at ${P.name}.`, eggs: P => `The eggers of ${P.name} go over the cliff on their ropes while the gulls scream.`,
  mummers: P => `The mummers' wagon opens its stage at ${P.name}: tonight they play the guild.`, beastshow: P => `The beast show draws back the cloth on its cage at ${P.name}.`,
  signon: P => `The caravan master at ${P.name} is signing on guards for the road.`, fartales: P => `The caravan's people gather round the fire at ${P.name} to tell of far places.`,
  sortie: P => `Horns at ${P.name}: the house's riders form up to ride out against the lair.`, housedrill: P => `At dawn the house's men drill in ranks before the command tent at ${P.name}.`,
  firstyear: P => `The settlers of ${P.name} are raising a frame and digging the well.`, fitting: P => `The fitters of ${P.name} take a piece of the Company's gear to fit it.`,
  challenge: P => `A rival town's champion has come to ${P.name} to answer the guild.`,
  // the trailhead hamlets (iq-m5-208)
  fellguide: P => `The fell guides of ${P.name} take up their staves to walk the first miles of the Crag Trail.`, mulestring: P => `The mule string of ${P.name} is loaded at the fold for the climb to the shielings.`,
  felllamp: P => `It is a dark night at ${P.name}: the guides hang the fell lamp on their hut.`, felling: P => `Axes ring at the forest's edge above ${P.name}: the woodcutters are felling.`,
  firstloaf: P => `A loaf comes out of the woodcutters' oven at ${P.name}, bound for the Greenway.`, wealdmoot: P => `A Wealdkin envoy has come out of the trees to the moot-lodge of ${P.name}.`,
  // the south's hamlets (iq-m5-309)
  dressstone: P => `Mallets ring in the masons' yard at ${P.name}: a block for the capital's walls is being dressed.`, bounds: P => `The parish of ${P.name} gathers with willow wands to beat its bounds.`,
  bridgevigil: P => `The carriers are late on the road tonight: the lamp is lit in the bridge chapel at ${P.name}.`, kellford: P => `The big wagons are queued at the ford below the bridge at ${P.name}.`,
  // SF2 to SF4's hamlets (iq-m5-309)
  saltpan: P => `Smoke and steam pour from the boiling house at ${P.name}: the pans are on.`, firstsalt: P => `The week's first salt is boxed at ${P.name}, ready for the shrine.`,
  crossmarket: P => `It is market day at ${P.name}: the drovers come in off the mere to the cross.`, merepunt: P => `The punt is loading at the landing below ${P.name}, sheep and all.`,
  shearing: P => `The shears are going in the great barn at ${P.name}.`, sheepwash: P => `The brook is dammed below ${P.name}: it is the day of the sheep wash.`,
  withycut: P => `Billhooks are out in the willow holts round ${P.name}.`, basketweave: P => `The lamp is lit in the basket house at ${P.name}, and the makers are at work.`};
/* the north's own (M6.7, iq-m5-352): the Company goes to its place's own thing and the town turns out for it */
for (const N of PLACE_SIGS) SIG_PIECE[N.act] = P => `${N.name} at ${P.name}: the Company joins in.`;
/* how likely each of a place's own things turns up a curio (sim/curios.js); the rest of a place's own, a little */
const CURIO_P = {nightmarket: .1, weirs: .05, yarns: .04, quay: .05, mill: .06, coaching: .07, reedcut: .08, charcoal: .08, passwatch: .07, nets: .08, slaghills: .08, furs: .07,
  docks: .05, boat: .05, smugglers: .08, tattoo: .04, fishing: .04, masterwork: .06, mine: .07, jeweller: .05, longhouse: .07, hunt: .05, feast: .1, tourney: .1, arena: .04, duel: .05, noble: .04, gardens: .04, play: .05, song: .05, wager: .04, fortune: .25};
/* who's at the inn tonight (Millbrook's parlour, mb-notables): one notable a night, the same for every hero there; the
   first to sit with them gets the offer, the rest a good evening. Frauds now and then, never at the best table */
const NOTABLES = ['bishop', 'smith', 'cartographer', 'duellist', 'lord', 'scholar', 'hopeful', 'quiet'];
function notableTonight(g, L, place, H, h, r, v, top){
  const day = Math.floor((H + 6)/24), nr = rng(hashSeed('notable', g.realm.seed, place, day)), N = L.notable && L.notable.day === day ? L.notable : (L.notable = {day, k: nr.pick(NOTABLES), used: false});
  if (N.k === 'lord' && top) N.k = 'scholar';
  const first = !N.used, P = placeById(place); N.used = true;
  if (!first) return {fx: {mood: .04, bondAll: .01}, text: {bishop: '{hero} listens to the bishop\'s pilgrim tales by the parlour fire at {place}.', smith: '{hero} talks steel with the master smith in the parlour until the fire burns low.', cartographer: '{hero} pores over the cartographer\'s maps in the parlour at {place}.',
    duellist: '{hero} watches the duellist hold court in the parlour, and learns a trick with a cup and a knife.', lord: '{hero} keeps away from the lord in the threadbare coat, who is selling shares again.', scholar: '{hero} reads over the travelling scholar\'s shoulder in the parlour.',
    hopeful: '{hero} buys the young hopeful in the parlour a pie.', quiet: '{hero} has a quiet pint by the parlour fire at {place}.'}[N.k]};
  switch (N.k){
    case 'bishop': return {fx: {rep: 8, mood: .04}, text: 'A bishop on pilgrimage to Highmoor sits by the parlour fire at {place}; {hero} keeps him company, and he promises to speak for the guild to {house}.'};
    case 'smith': { const o = (g.rooms || {}).forge ? offerMaster(g, 'inn', P.name, nr) : null; return o ? {fx: {mood: .05}, text: '{hero} shares the parlour\'s settle at {place} with a master smith off the Highmoor coach, who has heard of the guild\'s forge.', luck: 1}
      : {fx: {mood: .05, temper: 1}, text: 'A master smith off the Highmoor coach looks over {hero}\'s {item} by the parlour fire at {place}, and puts a better edge on it for the price of a supper.'}; }
    case 'cartographer': return {fx: {rumour: 1, mood: .03}, text: 'A cartographer drying her maps by the parlour fire at {place} shows {hero} a place nobody has walked to in years: {rumour}'};
    case 'duellist': return {fx: {xp: .006, mood: .06, renown: 1}, text: 'A famous duellist holds court in the parlour at {place}; she spars with {hero} in the yard by lantern light and calls the guild\'s blade a good one.'};
    case 'lord': return {fx: {gold: -1, mood: -.05}, text: 'A lord in a threadbare coat sells {hero} a share in a silver mine in the Frostspine. By morning he has gone from {place}, and the coin with him.', luck: -1};
    case 'scholar': return {fx: {gold: -1.5, book: .4, mood: .03}, text: 'A travelling scholar in the parlour at {place} has a satchel of old books; {hero} buys one on the strength of its first page.'};
    case 'hopeful': return {fx: {recruit: 1}, text: 'A young {cls} off the coach sits alone in the parlour at {place}, looking for a guild; {hero} gives them the road to the hall.'};
    default: return {fx: {mood: .04}, text: 'Nobody much in the parlour at {place} tonight but a pedlar and his dog; {hero} has a quiet pint by the fire.'}; }
}
/* the fortune-teller's tent (fair-fortune): a reading for the next contract, once a fair for each hero, in plain words.
   It comes true more often than not: a trap told of is known before it is walked into (sim/run.js, the trip's mods) */
const READINGS = {trap: ['Beware the third door. What waits there bites from below.', 'Watch the floor where it is cleanest. Something sleeps under it.', 'Count your steps in the dark, and stop at the seventh.'],
  boss: ['The great one will strike twice, then falter. Be ready when it does.', 'It will call for help before the end. Strike before it is answered.'],
  fall: ['A friend falls and a friend lifts them. Stay close.', 'One of you will go down, and get up again. Keep the healer near.'],
  gloom: ['The road is long and the cold is in it. I see no more.', 'Your hand is too dark to read. Come back another time.']};
function fortuneRead(g, L, place, name, H, r){
  (L.read || (L.read = {}))[place + ':' + name] = H;
  const kind = r.weighted([['trap', 4], ['boss', 2], ['fall', 2], ['gloom', 1]]), line = r.pick(READINGS[kind]), truth = kind !== 'gloom' && r() < .65, h = g.heroes[name];
  if (kind === 'gloom' && h) h.mood = clamp((h.mood || 0) - .05, -1, 1); else if (h) h.mood = clamp((h.mood || 0) + .03, -1, 1);
  g.realm.fortune = {hero: name, kind, truth, day: Math.floor(H/24), line};
  return `The fortune-teller takes {hero}'s palm in her tent at {place}: "${line}"${kind === 'gloom' ? ' {hero} comes out quiet.' : ''}`;
}
/* our hero against one of another guild's hands in the ring (sim/newplaces.js mootring): each by gear, level and skills, no die;
   the hand nearest the hero's own level steps in */
function sparK(g, h, q){ const A = (q.heroes || []).slice().sort((a, b) => Math.abs(a.lv - (h.lv || 1)) - Math.abs(b.lv - (h.lv || 1))); if (!A.length) return 1;
  const F = heroFight(h), H2 = raiderHero(Object.assign({name: 'a hand of ' + q.name, rank: q.rank}, A[0]), rng(hashSeed('spar', g.realm.seed, q.id, Math.floor((g.clock || 0)/1800)))), E = heroFight(H2.hero);
  return Math.sqrt((F.dps + .7*F.hps)*F.tough)/Math.max(1, Math.sqrt((E.dps + .7*E.hps)*E.tough)); }
/* the outcome of an activity: apply its effects, write its story */
function finish(g, L, name, a, H){
  const h = g.heroes[name]; if (!h) return;
  pilgrimStamp(g, h, name, a.id, a.place);      // the Pilgrims' Way: a stamp on a pious hero's scrip at a station (sim/pilgrims.js, iq-m5-116)
  const place = a.place, P = placeById(place), r = rng(hashSeed('lifeout', g.realm.seed, H, name, a.id)), tpl = A.find(x => x.id === a.id); if (!tpl) return;
  const lk = luckK(h, place), [w, fx0, text0, luck] = r.weighted(tpl.out.map(o => [o, o[0]*(o[3] > 0 ? lk : 1)])), U = Math.max(2, Math.round(25*priceScale(g))), npc = personById(a.npc), T = g.realm.trip;      // known by name here: a lucky turn a touch likelier (sim/epithets.js)
  let fx = fx0, text = text0; const rec0 = placeRec(L, place), step = stepOf(rec0.regard), top = step >= 4;
  // standing pays (iq-m5-042): prices a step lower, a free bed among Friends, the place's own best reward at the top
  if (fx.gold < 0){ fx = Object.assign({}, fx, {gold: fx.gold*STEP_PRICE[step]*flourK(g, place, a.id)});      // (the flour saved at Millbrook: meals and the market a little cheaper in Greywater and Highmoor, sim/puhooks.js, iq-m5-189)
    if ((a.id === 'sleep' && step >= 2) || (top && (place === 'highmoor' ? /^(sleep|meal|bath|spa)$/.test(a.id) : P.kind !== 'capital' && /^(sleep|meal)$/.test(a.id)))) fx.gold = 0; }
  if (top && place === 'reedmarsh' && a.id === 'eelrun' && fx.gold > 0) fx = Object.assign({}, fx, {gold: fx.gold*2});
  // a friend in town (sim/friends.js): a bed and a meal for nothing, first pick at the market (a tenth off)
  { const fr = friendAt(L, name, place); if (fr && fx.gold < 0){ if (/^(sleep|meal)$/.test(a.id)) fx = Object.assign({}, fx, {gold: 0}); else if (/^(marketday|stroll|gift|market|physic|furs|nightmarket)$/.test(a.id)) fx = Object.assign({}, fx, {gold: fx.gold*FRIEND_TUNE.price}); } }
  const mates = ((T && T.party) || []).filter(n => n !== name && g.heroes[n]), mate = mates.length ? pick(r, mates) : 'a stranger';
  const v = {hero: name, place: P.name, npc: npc ? npc.name : 'a stranger', role: npc ? npc.role : 'local', npc2: personById(pick(r, population(place)).id).name, mate,
    inn: r.pick(['inn', 'common room']), lodge: lodgeWord(g, h, name, P), tavern: r.pick(['tavern', 'taproom', 'alehouse']), district: districtName(pick(r, P.districts)), folk: pick(r, FOLK[P.kind] || FOLK.town),
    site: siteNear(g, place, r).name, sight: pick(r, SIGHTS[P.kind] || SIGHTS.town), chore: pick(r, CHORE), fest: placeRec(L, place).festName || pick(r, FEST),
    house: HOUSES[houseFor(h, place)].name, rival: ((g.realm.rivals && g.realm.rivals.list.filter(q => q.alive)) || []).map(q => q.name)[0] || 'a rival guild', cls: pick(r, ['knight', 'ranger', 'mage', 'cleric']), known: knownAs(h, name, place)};
  const done = [];
  if (a.hk) fx = attendMore(g, L, name, a, fx, v);      // a town's happening gone to: the kind's own gains on top (sim/attend.js, iq-m5-404)
  // the signatures' own outcomes: who is in the parlour tonight, a palm read, a tale that wins the room
  let luck2 = luck;
  if (fx.notable){ const N1 = notableTonight(g, L, place, H, h, r, v, top); fx = Object.assign({}, fx, N1.fx); text = N1.text; if (N1.luck) luck2 = N1.luck; }
  if (fx.fortune){ text = fortuneRead(g, L, place, name, H, r); }
  if (fx.tale){ L.tale = {hero: name, day: Math.floor(H/24), site: v.site}; if (top && place === 'town') fx = Object.assign({}, fx, {recruit: 1}); else if (r() < .5) fx = Object.assign({}, fx, {recruit: 1}); }
  // the places' own scenes (iq-m5-043): what the scene settled on, for this hero; the shared part once
  if (fx.ps || fx.legend){ const sc = L.scene && L.scene.names.includes(name) && L.scene.act === a.id ? L.scene : null, sf = (t, good) => feed(g, t, good ? {good: true} : {});
    const R1 = !sc ? null : sc.k === 'legend' ? legendDone(g, L, sc, name, H, r) : endScene(g, L, sc, name, r, sf);
    if (R1){ fx = Object.assign({}, R1.fx); text = R1.text; luck2 = R1.luck; done.push(...(R1.done || [])); } else { fx = {mood: .02}; text = '{hero} spends a while about {place}.'; }
    if (sc){ (sc.fin || (sc.fin = [])).push(name); if (sc.names.every(n => sc.fin.includes(n) || !g.heroes[n])) L.scene = null; } }
  if (fx.crown){ const C = (fixPS0(g).lists.crowned || []).slice(-1)[0], ours = C && C.day >= dayNo(g) - 1 ? C.top.filter(e => e.us) : [];
    text = !C ? '{hero} watches the crowning of the King\'s Lists in the tiltyard of {place}.' : ours.length ? `{hero} watches ${ours[0].name} crowned in ${ours[0].place === 1 ? 'first place, Champion of the Lists' : ours[0].place === 2 ? 'second place' : 'third place'} before the crowd at {place}; the guild's colours fly over the tiltyard.`
      : `{hero} watches the crowning of the King's Lists at {place}: ${C.top.map(e => e.name).join(', ')}. Next month, the Company says.`;
    if (ours.length) fx = Object.assign({}, fx, {mood: .16, bondAll: .03}); luck2 = ours.length ? 1 : 0; }
  // the second batch (iq-m5-047, sim/pastimes.js): court day, a launch, the Anvil Trial, the saga, the regatta, the barrow
  // watch, a colt, the wisps, the clamp, the flock, the lifeboat, a wake, the prize ring
  if (fx.pt){ const X = {P, U, step, top, party: ((T && T.party) || []).filter(n => g.heroes[n]), population, placeRec: id => placeRec(L, id), offerKind: kind => offerKind(g, L, place, kind, H, r),
      spend: c => { spend(g, c, 'purchases'); L.tally.gold -= c; }, feed: (t, good) => feed(g, t, good ? {good: true} : {})};
    const R1 = pastime(g, L, a.id, name, place, H, r, X); if (R1){ fx = Object.assign({}, R1.fx); text = R1.text; luck2 = R1.luck; done.push(...(R1.done || [])); } else { fx = {mood: .02}; text = '{hero} spends a while about {place}.'; } }
  // the third batch (iq-m5-189, sim/pursuits.js and sim/wayfare.js): the rest of the place ideas
  if (fx.pu){ const X = {P, U, step, top, party: ((T && T.party) || []).filter(n => g.heroes[n]), population, placeRec: id => placeRec(L, id), offerKind: kind => offerKind(g, L, place, kind, H, r),
      spend: c => { spend(g, c, 'purchases'); L.tally.gold -= c; }, hearLegend: q => hearLegend(g, L, q, place, H), spar: (h, q) => sparK(g, h, q), feed: (t, good) => feed(g, t, good ? {good: true} : {})};
    const R1 = pursuit(g, L, a.id, name, place, H, r, X); if (R1){ fx = Object.assign({}, R1.fx); text = R1.text; luck2 = R1.luck; done.push(...(R1.done || [])); } else { fx = {mood: .02}; text = '{hero} spends a while about {place}.'; } }
  if (fx.keep){ const c = findCurioId(g, fx.keep, place, name, `Won by ${name} ${tpl.title} in ${P.name}`); if (c) done.push(`${c.name.replace(/^./, m => m.toUpperCase())} goes in the Company's pack for the cabinet.`); }
  // talk everywhere (TK4): what was just done here, for the talk hook (cosmetic, no draw)
  if (fx.pu) hookNow(g, 'pursuit:' + a.id); { const Bd = BUILDINGS[a.at]; if (Bd && Bd.sig) hookNow(g, 'sig:' + Bd.sig); }
  { const fz = feastAt(g.realm.seed, place, H); if (fz) hookNow(g, 'feast:' + fz.k); }
  // effects
  if (fx.mood) h.mood = clamp((h.mood || 0) + fx.mood, -1, 1);
  if (!(luck2 < 0)) stressLife(g, name, a.at);
  if (fx.stress) stressEase(g, name, fx.stress);      // a happening gone to lets strain out (sim/attend.js)
  if (fx.fear) fearCare(g, name, fx.fear);      // an evening at the tavern, a prayer, the baths: stress let out (sim/stress.js, iq-m5-190)
  if (fx.xp){ const xp = Math.round(xpNeed(h.lv || 1) * fx.xp); const up = gainXp(h, name, xp, g); L.tally.xp += xp; if (up) done.push(`${name} reaches level ${h.lv}!`); }
  if (fx.gold){ const d = Math.round(fx.gold * U * (fx.gold < 0 ? placeRec(L, place).price : 1)); const paid = fx.gold < 0 ? -Math.min(g.gold, -d) : d; move(g, paid, 'quests', 'purchases'); L.tally.gold += paid; }
  const DBG = globalThis.__LIFE_DEBUG, g0 = g.gold;      // what things cost follows the place's prices this week
  if (fx.renown){ const n = Math.max(1, Math.round(fx.renown * Math.max(1, gradeOfLevel(h.lv || 1)/2))); g.realm.renown = (g.realm.renown || 0) + n; L.tally.renown += n; }
  if (fx.rep) addRep(g, houseFor(h, place), fx.rep, 'life');
  if (fx.regard) addRegard(placeRec(L, place), fx.regard*(h.cls === 'bard' && fx.regard > 0 ? 1.3 : 1)*(fx.regard > 0 ? 1 + collBoon(g, 'standing', placeRegion(place)) + seasonStanding(g) : 1));      // the books' boon (iq-m5-191)
  if (fx.regard > 0) noteRegard(g, place, fx.regard, H, id => placeRec(L, id), t => feed(g, t));      // a great deed for a town cools its old rival (sim/wayfare.js, towns that compete, iq-m5-189)      // a bard wins a town's heart a third more (iq-m5-066)
  commAct(g, a.id, step, stepOf(placeRec(L, place).regard));      // a tavern's evening, a standing raised: the board's commissions (sim/commissions.js)
  if (fx.bond && mate !== 'a stranger'){ const k = pairKey(name, mate); g.bonds[k] = clamp((g.bonds[k] || 0) + fx.bond, -1, 1); }
  if (fx.bondWith) for (const m of fx.bondWith.who){ if (!g.heroes[m] || m === name) continue; const k = pairKey(name, m); g.bonds[k] = clamp((g.bonds[k] || 0) + fx.bondWith.v, -1, 1); }      // those who went together
  if (fx.bondAll) for (const m of mates){ const k = pairKey(name, m); g.bonds[k] = clamp((g.bonds[k] || 0) + fx.bondAll, -1, 1); }
  if (fx.rel && npc){ const N0 = npcRec(L, npc.id); N0.rel[name] = clamp((N0.rel[name] || 0) + fx.rel, -1, 1); N0.met = N0.met || H; N0.last = H;
    const fl = friendCheck(g, L, name, place, npc, N0.rel[name], placeRec(L, place).friend, (t, good) => feed(g, t, good ? {good: true} : {})); if (fl) done.push(fl); }      // a friend made, or lost (sim/friends.js)
  else if (npc){ const N0 = npcRec(L, npc.id); N0.met = N0.met || H; N0.last = H; N0.rel[name] = N0.rel[name] || 0; }
  if (fx.heal && h.injuredUntil && h.injuredUntil > g.clock) h.injuredUntil = Math.max(g.clock, h.injuredUntil - fx.heal*HOUR);
  if (fx.wound) h.injuredUntil = Math.max(h.injuredUntil || 0, (g.clock || 0) + fx.wound*HOUR);
  if (fx.draughts){ const FT = fixTown(g); FT.draughts = Math.min(8, (FT.draughts || 0) + fx.draughts); }
  if (fx.cult) shiftThreat(g, fx.cult, 'life');
  if (fx.drill && (h.drilled || 0) < DRILL.cap){ h.drilled = (h.drilled || 0) + 1; if (h.drilled === DRILL.cap) done.push(`${name} has drilled all they can at the training yards: what is left to learn, they learn on contracts.`); }      // the training yard (sim/people.js)
  if (fx.temper){ const depth = P.services.includes('forge') ? 2 : 1, it = SLOTS.map(s => h.gear && h.gear[s]).filter(it => it && (it.temper || 0) < Math.min(depth, maxTempers(g, it)) && Math.round(it.power*1.05) <= powerCap(h.lv || 1, it.rar)).sort((x, y) => y.power - x.power)[0];
    if (it){ const cost = Math.round(U*2.5); if (g.gold >= cost){ spend(g, cost, 'purchases'); L.tally.gold -= cost; L.tally.invest = (L.tally.invest || 0) + cost; it.power = Math.min(powerCap(h.lv || 1, it.rar), Math.round(it.power*1.05)); it.temper = (it.temper || 0) + 1; v.item = it.name; done.push(`Power ${it.power} now (tempered ${it.temper} of ${maxTempers(g, it)}).`); } else v.item = it.name; }
    else v.item = 'blade'; }
  if (!v.item) v.item = (h.gear && h.gear.weapon && h.gear.weapon.name) || 'blade';
  if (fx.gem && r() < fx.gem){ const q = rollGem(r, gradeOfLevel(h.lv || 1)); gemsFound(g, [q], `from ${P.name}`); if (fx.gem < 1) done.push('A gem for the guild\'s sockets.'); }
  if (fx.book && r() < fx.book){ const b = gainBook(g, r, `From ${v.npc} in ${P.name}`, h.cls); if (b) done.push(''); }
  if (fx.item === 'gear' && g.gold > U*30){ const slot = SLOTS.filter(s => s !== 'ring2').sort((x, y) => ((h.gear[x] || {}).power || 0) - ((h.gear[y] || {}).power || 0))[0];
    const rar = r.weighted([['unc', 6], ['rar', 3], ['epi', .4]]), it = makeItem(r, h.lv || 1, 0, rar, {slot}), cost = Math.round(U * ({unc: 4, rar: 9, epi: 18})[rar]);
    if (canUse(h.cls, it, h.lv || 1) && score(it, h.cls) > score(h.gear[slotFor(h, it)], h.cls) && g.gold >= cost){ spend(g, cost, 'purchases'); L.tally.gold -= cost; L.tally.invest = (L.tally.invest || 0) + cost; goods(g, it, 'bought', q => addToStash(g, q)); L.tally.items++; v.itemname = it.name; done.push(`${name} buys ${the(it.name)} for ${cost} gold.`); }
    else v.itemname = it.name.toLowerCase().replace(/^(an?|the) /, ''); }
  if (fx.item === 'trinket'){ v.ware = pick(r, W.ware); }
  if (fx.recruit){ const R0 = g.recruits || (g.recruits = []); if (R0.length < 6){ const cls = v.cls, lv = Math.max(1, (h.lv || 1) - r.int(4, 12)); const nm = `${pick(r, FIRST)} ${pick(r, FAMILY)}`; if (!g.heroes[nm] && !R0.some(p => p.name === nm)){ R0.push({name: nm, cls, traits: [pick(r, Object.keys({brave: 1, cautious: 1, curious: 1, loyal: 1, strong: 1, cheerful: 1}))], acumen: Math.round((.45 + r()*.3)*100)/100, lv, fee: Math.round(U*(6 + lv/2))}); done.push(`${nm}, a ${cls}, will come to the hall to join.`); } } }
  if (fx.rumour && !v.rumour) v.rumour = rumourText(g, L, place, r, a.id === 'friendwalk' ? 'friend' : /listen|coaching|docks|carters|passwatch|pilgrims/.test(a.id) ? 'traveller' : 'talk');
  if (fx.quest) offerQuest(g, L, place, a.npc, H, r, v);
  if (fx.questStep) v.questline = questStep(g, L, place, name, H, r) || `${name} asks around ${P.name}, without luck.`;
  // a curio (sim/curios.js): the places' own things now and then turn one up; it goes in the Company's pack
  { const own = ownOf(P).includes(a.id), p = fx.dolly ? 1 : fx.curio != null ? fx.curio : own ? (CURIO_P[a.id] || .03) : 0;
    if (p > 0 && (r() < p || (top && place === 'saltmere' && a.id === 'nightmarket' && L.firstPick !== L.since))){ if (top && place === 'saltmere' && a.id === 'nightmarket') L.firstPick = L.since;      // first pick: once a stay
      const c = findCurio(g, place, a.id, r, name, `${fx.dolly ? 'Given to' : 'Found by'} ${name} ${fx.dolly ? 'at Harvest Home' : tpl.title} in ${P.name}`);
      if (c){ done.push(`${The(c.name)} goes in the Company's pack for the cabinet.`); L.tally.curios = (L.tally.curios || 0) + 1; } } }
  if (fx.dolly && top && P.kind === 'village') for (const [n2, h2] of Object.entries(g.heroes)) if (!((T && T.party) || []).includes(n2)) h2.mood = clamp((h2.mood || 0) + .05, -1, 1);      // the head of the harvest table
  if (a.feast){ const R = g.realm, F = R.feasts || (R.feasts = {}); F[a.feast + ':' + place] = Math.floor(H/24); }
  // known by name (sim/epithets.js): a thing of the place's own done well counts towards a local name there
  if (ownOf(P).includes(a.id)){ const e = noteDeed(g, L, name, place, a.id, luck2 || 0, step, (t, good) => feed(g, t, good ? {good: true} : {})); if (e) done.push(`${P.name} calls ${name} ${e.form} now.`); }
  if (DBG){ DBG[a.id] = DBG[a.id] || {n: 0, gold: 0}; DBG[a.id].n++; DBG[a.id].gold += (fx.gold ? Math.round(fx.gold * U * (fx.gold < 0 ? placeRec(L, place).price : 1)) : 0) + (g.gold - g0); }
  const line = story(g, L, text, v, r);
  log(L, H, place, line + (done.filter(Boolean).length ? ' ' + done.filter(Boolean).join(' ') : ''), luck2, tpl.at, name);
}
function log(L, H, place, text, luck, svc, who){ L.log.push(Object.assign({h: H, place, text, luck: luck || 0}, svc ? {svc} : {}, who ? {who} : {})); if (L.log.length > 80) L.log.splice(0, L.log.length - 80); }

/* ------------------------------------------------------------------ quests */
function questCtx(g, L, place, giverId, r){
  const P = placeById(place), giverP = personById(giverId);
  return {placeId: place, giver: giverId, giverP,
    near: (rr, ter) => siteNear(g, place, rr, ter).id,
    deep: rr => { const pool = SITES.filter(s => !s.gone && s.grade >= 4 && g.realm.sites[s.id] && g.realm.sites[s.id].state === 'charted'); return (pool.length ? rr.pick(pool) : siteNear(g, place, rr)).id; },
    other: rr => rr.pick(PLACES.filter(p => p.id !== place && p.kind !== 'village').concat(PLACES.filter(p => p.id !== place && !p.late))).id,
    scholar: rr => { const sc = PLACES.filter(p => p.services.includes('library')).flatMap(p => worksAt(p.id, 'library')); return sc.length ? rr.pick(sc).id : giverId; },
    someoneIn: rr => { const P2 = rr.pick(PLACES.filter(p => p.id !== place && p.kind !== 'village' && p.kind !== 'camp' && p.kind !== 'fair')); const pp = P2 ? population(P2.id).filter(p => p.work && p.head && ['market', 'tradepost', 'inn', 'docks', 'bank'].includes(p.work)) : []; return pp.length ? rr.pick(pp).id : null; }};
}
function offerQuest(g, L, place, giverId, H, r, v){
  // offered or accepted (iq-m5-064; the quest rework, iq-m5-111): the Steward takes a quest up by the Charter's QUESTS
  // switch while the Company has room (four at once at ranks F and E, more as the rank rises: questCap): all work that suits it, only paid work, or none; else it is only
  // offered, in the QUESTS log for the player to take up, haggle over or let lapse
  const open = L.quests.filter(q => q.state === 'open'), offered = L.quests.filter(q => q.state === 'offered'), full = questsFull(g); if (full && (offered.length >= QL_TUNE.offered || !QL_TUNE.offer)) return;
  const pop = population(place), first = personById(giverId);
  // a follow-up a choice opened here (the miller's grudge, the letter's real reader) comes first, when its time has come
  const FU = v && v.only ? -1 : (L.follow || []).findIndex(f => f.place === place && H >= f.after && Q[f.kind] && !open.some(o => o.kind === f.kind) && !offered.some(o => o.kind === f.kind));
  const kinds = FU >= 0 ? [[L.follow[FU].kind, Q[L.follow[FU].kind]]] : r.shuffle(Object.entries(Q).filter(([k, q]) => (!q.need || q.need(g)) && !open.some(o => o.kind === k) && !offered.some(o => o.kind === k) && (!q.rare || (r() < .25 && freeRelics(g, 'road').length > 0))));
  const only = !!(v && v.only);      // a keeper asked for work in person (sim/keepers.js): their own trade's work, offered to the player
  for (const [kind, q] of kinds){
    const fu = FU >= 0 ? L.follow[FU] : null;
    const giver = fu ? personById(fu.giver) : first && q.giver(first.work, first) ? first : only ? null : (c => c.length ? pick(r, c) : null)(pop.filter(p => q.giver(p.work, p))); if (!giver) continue;
    const c = questCtx(g, L, place, giver.id, r), steps = fu && fu.place2 ? [{k: 'visit', place: fu.place2}] : q.make(g, c, r);
    if (steps.some(s => s.k === 'talk' && !personById(s.npc))) continue;
    if (fu) L.follow.splice(L.follow.indexOf(fu), 1);
    const takes = !full && !(v && v.offer) && stewardTakes(g, kind, steps), Qn = {id: L.qn, kind, name: q.name, giver: giver.id, place, steps, step: 0, state: takes ? 'open' : 'offered', start: H, until: H + 24*(takes ? openDays(kind) : QL_TUNE.offerDays), by: takes ? 'steward' : null};
    // a quest dungeon (sim/questdungeons.js): opened now, or the quest is not offered (one only offered opens when taken up)
    let qv = {}; if (q.qd && takes){ const sp = qdSpec(g, q, kind, c, r, giver, place, steps, Qn), rec = sp && openQD(g, 'life:' + Qn.id, sp); if (!rec) continue;
      const st0 = steps.find(s => s.qd); st0.site = rec.site; qv = sp.words || {}; }
    else if (q.qd){ const sp = qdSpec(g, q, kind, c, r, giver, place, steps, Qn); if (!sp) continue; Qn.qdPending = true; qv = sp.words || {}; }
    L.qn++;
    const st = steps.find(s => s.site), pl = steps.find(s => s.place && s.place !== place) || steps.find(s => s.k === 'talk' && !s.npc.startsWith(place + ':')), nm = steps.find(s => s.named);
    const plId = pl ? (pl.place || pl.npc.slice(0, pl.npc.lastIndexOf(':'))) : null;
    Qn.words = Object.assign({place: pn(place), site: st && st.site ? siteById(st.site).name : 'a dungeon near by', place2: plId ? pn(plId) : 'the next town', named: nm ? nm.name : 'a named beast'}, qv);
    Qn.text = story(g, L, q.line(g), Qn.words, r);
    Qn.terms = {gold: termsGold(g, kind)}; Qn.other = (steps.find(s => s.k === 'talk' && s.npc !== giver.id) || {}).npc || null;
    beat(Qn, H, `${giver.name} asks the guild for help: ${Qn.text}`);
    if (takes){ beat(Qn, H, 'The Steward takes it up, as the Charter allows.'); if (forkAt(Qn) === 0) raiseFork(g, L, Qn, H); }
    L.quests.push(Qn); while (L.quests.length > 30){ const k = L.quests.findIndex(x => x.state !== 'open'); L.quests.splice(k < 0 ? 0 : k, 1); }
    if (takes){ feed(g, `A quest in ${pn(place)}: "${q.name}", for ${giver.name}. ${Qn.text} The Steward takes it up.`, {good: true});
      log(L, H, place, `${giver.name} asks the guild: "${q.name}". ${Qn.text}`, 0); }
    else { feed(g, `Offered in ${pn(place)}: "${q.name}", for ${giver.name}. ${Qn.text} ${full ? 'The Company has its hands full' : 'The Charter leaves it to you'}: answer it in the QUESTS log, or let it lapse.`);
      log(L, H, place, `${giver.name} asks the guild: "${q.name}". ${Qn.text} It waits in the QUESTS log.`, 0); }
    return Qn; }
  return null;
}
/* every few hours: offered quests nobody took up lapse (a rival guild may take one up, and the wall says so); open ones
   past their limit get worse once and go on (sim/questkinds.js late), then lapse, people never lost; the Steward takes up
   the best offered one when room frees, by the Charter's QUESTS switch; a choice nobody answered falls to the Steward */
function lifeQuestsHour(g, L, H){
  for (const q of L.quests) if (q.state === 'open' && q.ask && !q.fork && H >= q.ask.at + FORK_TUNE.hours) answerFork(g, q, q.ask.def, 'steward');
  for (const q of L.quests) if (q.state === 'open' && !q.ask && !q.fork && forkAt(q) === q.step) raiseFork(g, L, q, H);
  for (const q of L.quests) if (q.state === 'open' && q.handinBy != null && H >= q.handinBy){ const gv = personById(q.giver); beat(q, H, `${gv ? gv.name : 'The one who asked'} sends the reward on with a carter, since the Company has not come back.`); finishQuest(g, L, q, H, rng(hashSeed('handin', g.realm.seed, q.id))); }
  if (H % 6) return;
  for (const q of L.quests) if (q.state === 'offered' && H > q.until){ q.state = 'lapsed'; q.why = 'nobody took it up in time'; q.end = H; lapsedToRival(g, L, q, H); }
  for (const q of L.quests) if (q.state === 'open' && q.until != null && H > q.until) lateOrLapse(g, L, q, H);
  if (!QL_TUNE.later || questsFull(g)) return;
  const best = L.quests.filter(x => x.state === 'offered' && !x.handed && stewardTakes(g, x.kind, x.steps)).sort((a, b) => questWorth(g, b) - questWorth(g, a))[0];
  if (best && !takeUpLife(g, best, 'steward')) feed(g, `The Steward takes up "${best.name}" for ${(personById(best.giver) || {name: pn(best.place)}).name}, now the Company has room.`);
}
/* a town quest's dungeon (iq-m5-058): who is held, who goes in, what was stolen; a short-lived place opened for it at the
   Company's level band, or a sealed part of a site near by */
const KIN = ['son', 'daughter', 'brother', 'sister', 'cousin', 'nephew', 'niece'], FEMK = new Set(['daughter', 'sister', 'niece']);
const MALE = ['Aldo', 'Bram', 'Cuthbert', 'Dov', 'Elric', 'Finn', 'Godric', 'Hal', 'Ivo', 'Jory', 'Kit', 'Lorne', 'Mads', 'Niall', 'Piers', 'Rolf', 'Sten', 'Tam', 'Ulric', 'Walter', 'Benno', 'Florian', 'Joren', 'Nils', 'Tobit', 'Viggo'];
const FEMALE = ['Ada', 'Alys', 'Bertha', 'Dagny', 'Edda', 'Fenna', 'Greta', 'Hesper', 'Ines', 'Jutta', 'Lena', 'Maude', 'Nell', 'Odile', 'Pia', 'Tilde', 'Ulla', 'Vera', 'Agathe', 'Elsbeth', 'Kerstin', 'Sabine'];
function qdSpec(g, q, kind, c, r, giver, place, steps, Qn){
  const st = steps.find(s => s.qd), fam = giver.name.split(' ').pop(), P = placeById(place), lv = Math.max(1, ...((g.company || {}).members || []).filter(n => g.heroes[n]).map(n => g.heroes[n].lv || 1));
  const grade = Math.max(1, Math.min(gradeOfLevel(lv), gradeTop(g.realm.rank), mapReach(g))), near = P ? (P.x != null ? [P.x, P.y] : NODES[P.node]) : null;
  const base = {title: q.name, grade, near, until: Math.ceil((Qn.until + 48)/24), fallback: c.near(r), open: q.open ? r.pick(q.open) : null};
  if (st.site){ base.site = st.site; base.open = null; }
  if (kind === 'apprentice'){ const ap = population(place).find(p => p.work === giver.work && /^apprentice/.test(p.role) && p.id !== giver.id), nm = ap ? null : `${pick(r, MALE.concat(FEMALE))} ${fam}`;
    const name = nm || `${pick(r, MALE.concat(FEMALE))} ${ap.name.split(' ').pop()}`;
    return Object.assign(base, {kind: 'rescue', npc: {name, role: `${giver.name}'s apprentice`, home: place, cell: r.pick(['cage', 'cell'])}}); }
  if (kind === 'graves') return Object.assign(base, {kind: 'relic', relic: {name: `the bones from ${pn(place)}'s churchyard`, owner: {place}}, thieves: 'Grave-robbers in the Cult\'s pay', family: 'cultist'});
  if (kind === 'captive'){ const k = pick(r, KIN), first = pick(r, FEMK.has(k) ? FEMALE : MALE), name = `${first} ${fam}`;
    return Object.assign(base, {kind: 'rescue', family: 'cultist', npc: {name, role: `${giver.name}'s ${k}`, home: place, cell: r.pick(['cage', 'cell'])}, words: {who: `${name}, ${giver.name}'s ${k}`, them: FEMK.has(k) ? 'her' : 'him'}}); }
  if (kind === 'pilgrim'){ const lib = giver.work === 'library', f = r() < .5, first = pick(r, f ? FEMALE : MALE), title = lib ? 'Master' : f ? 'Sister' : 'Brother', name = `${title} ${first}`, does = lib ? 'read' : 'bless';
    return Object.assign(base, {kind: 'escort', npc: {name, role: lib ? `a scholar staying in ${pn(place)}` : `a ${f ? 'sister' : 'brother'} of ${pn(place)}'s ${giver.work === 'temple' ? 'temple' : 'shrine'}`, look: lib ? 'tf_scholar' : f ? 'tf_nun' : 'tf_priest', home: place, does},
      words: {who: name, does: lib ? 'read the old inscription' : 'bless the tomb', them: f ? 'her' : 'him'}}); }
  if (kind === 'reliquary'){ const C = (g.realm.cult || {}).relics || []; if (!C.length) return null; const id = r.pick(C), nm = the(RELICS[id][0]);
    return Object.assign(base, {kind: 'relic', relic: {name: nm, id}, thieves: 'Cult thieves', family: 'cultist', words: {relic: nm}}); }
  return null;
}
export const stepText = s => !s ? '' : s.k === 'legend' ? `Look into ${(legendById(s.id) || {name: 'the legend'}).name} in ${pn(s.place)}.` : s.k === 'clear' ? (s.qd ? `Go into ${(siteById(s.site) || {name: 'a dungeon now gone'}).name}, the quest's own dungeon.` : `Clear ${(siteById(s.site) || {name: 'a dungeon now gone'}).name}.`) : s.k === 'visit' ? `Go to ${pn(s.place)}.` : s.k === 'talk' ? `Speak with ${(personById(s.npc) || {name: 'the one who asked'}).name} in ${pn(s.npc.slice(0, s.npc.lastIndexOf(':')))}.`
  : s.k === 'handin' ? `Go back to ${(personById(s.npc) || {name: 'the one who asked'}).name} in ${pn(s.npc.slice(0, s.npc.lastIndexOf(':')))} for the reward.`
  : s.k === 'slay' ? `Slay ${s.name}.` : s.k === 'have' ? `Bring ${Object.entries(s.mats).map(([k, n]) => `${n} ${k}`).join(' and ')}.` : s.k === 'search' ? `Search ${pn(s.place)}.` : '';
/* a quest step done in a place (talk, search, the hand-in at the giver), by the hero sent to do it; a talk is two lines
   said and kept in THE STORY SO FAR (iq-m5-111). A step waiting on the player's choice waits */
function questStep(g, L, place, name, H, r, only){
  for (const q of L.quests){ if (q.state !== 'open' || (q.ask && !q.fork) || (only != null && q.id !== only)) continue; const s = q.steps[q.step];
    if (s && (((s.k === 'talk' || s.k === 'handin') && s.npc.startsWith(place + ':')) || (s.k === 'search' && s.place === place))){
      const p = s.k !== 'search' ? personById(s.npc) : null, who = p ? p.name : null;
      if (s.k === 'search') beat(q, H, `${name} searches ${pn(place)} high and low, and finds what they were after.`);
      else { const [a0, b0] = talkLines(g, q, s, name, p, r); beat(q, H, `${name} speaks with ${who}. ${name}: "${a0}" ${who.split(' ')[0]}: "${b0}"`); }
      advance(g, L, q, H, r);
      return s.k === 'handin' ? `${name} goes back to ${who} for "${q.name}", and is thanked in person.` : s.k === 'talk' ? `${name} finds ${who} for "${q.name}".` : `${name} searches ${pn(place)} high and low for "${q.name}", and finds what they were after.`; } }
  return null;
}
/* the two lines of a talk step (the hero's, the other's): plain words by what the step is for */
function talkLines(g, q, s, name, p, r){
  const gv = personById(q.giver), mine = p && gv && p.id === gv.id;
  if (s.k === 'handin') return [pick(r, ['It is done.', 'Done, as we said.', 'All seen to.']), pick(r, ['Then you have my thanks, and this.', 'I had my doubts. Here, as promised.', 'Good. Take this, and my thanks with it.'])];
  if (q.kind === 'feud' && !mine) return [pick(r, ['We have heard the other side. Now yours.', 'Tell us your side of it.']), pick(r, ['They started it, and everyone knows it.', 'That weir is mine by right. Ask anyone.', 'I want no blood. I want what is owed.'])];
  if (q.kind === 'debt') return [pick(r, ['You owe a house in another town. We are here to collect.', 'There is a debt, and we are the ones sent for it.']), pick(r, ['Times are hard. You know how it is.', 'I will pay. Just not all of it, not today.'])];
  if (q.kind === 'grudge') return [pick(r, ['We came to make it right.', 'We owe you that much.']), pick(r, ['Well. That is something. We will say no more of it.', 'I did not think you would come. Sit down.'])];
  return [pick(r, ['We came about the matter you asked of us.', 'We are here for the guild.', 'Word reached us. We came.']), pick(r, ['About time. Here is what I know.', 'Good. Listen closely.', 'Then let us not waste the day.'])];
}
/* a quest moves on a step; past its last, a choice at the end, the hand-in at the giver (or the reward sent on), then done */
function advance(g, L, q, H, r){
  if (q.ask && !q.fork) answerFork(g, q, q.ask.def, 'steward');      // a step done while the choice before it was still open: the Steward's call stands
  q.step++; if (q.step < q.steps.length && q.steps[q.step].k !== 'handin'){ if (forkAt(q) === q.step) raiseFork(g, L, q, H); return; }      // (a choice before this step comes up now, iq-m5-111)
  if (q.step < q.steps.length) return finishQuest(g, L, q, H, r);      // the hand-in done: the reward
  const K = QK[q.kind] || {};
  if (K.fork && K.fork.at === 'end' && !q.fork){ q.step = q.steps.length; raiseFork(g, L, q, H); q.endWait = true; return; }      // a choice at the end comes before the reward
  const here = stayingAt(g) === q.place, giver = personById(q.giver);
  if (!here && giver && HANDIN.has(q.kind) && !(q.steps[q.steps.length - 1].k === 'talk' && q.steps[q.steps.length - 1].npc === q.giver)){
    q.steps.push({k: 'handin', npc: q.giver}); q.handinBy = H + 24*QR_TUNE.handin; beat(q, H, `Done. ${giver.name} waits in ${pn(q.place)} to hand over the reward.`); return; }
  finishQuest(g, L, q, H, r);
}
export const HANDIN = new Set(['apprentice', 'letter', 'graves', 'feud', 'relic', 'materials', 'lost', 'cell', 'bounty', 'escort', 'herbs', 'captive', 'pilgrim', 'reliquary', 'wager', 'favour', 'cellar', 'debt', 'flock', 'weir', 'reader']);
export const QR_TUNE = {handin: 8, idleNone: 40};      // days a giver waits for the Company to come back for its reward before sending it on; days a quest with no limit sits untouched before its giver looks elsewhere
function finishQuest(g, L, q, H, r){
  q.state = 'done'; q.end = H; q.handinBy = null; L.tally.quests++;
  const Rw = Q[q.kind].reward, giver = personById(q.giver), U = Math.max(2, Math.round(25*priceScale(g))), C = (g.company && g.company.members) || [], lead = g.heroes[C[0]] ? C[0] : Object.keys(g.heroes)[0], h = g.heroes[lead], got = [];
  const F = q.fork ? forkFx(q) : {}, payK = (F.pay || 1)*(q.latePay || 1), gold = Math.round(((q.terms && q.terms.gold != null) ? q.terms.gold : (Rw.gold || 0)*U)*payK + (F.gold || 0)*U);
  if (gold > 0){ earn(g, gold, 'quests'); L.tally.gold += gold; got.push(`${gold} gold`); }
  if (Rw.renown || F.renown){ const n = Math.round(((Rw.renown || 0) + (F.renown || 0)) * Math.max(1, gradeOfLevel((h && h.lv) || 1)/2)); g.realm.renown += n; L.tally.renown += n; got.push(`${n} renown`); }
  if (Rw.rep && h) addRep(g, houseFor(h), Rw.rep, 'quest');
  if (Rw.regard){ addRegard(placeRec(L, q.place), Rw.regard); got.push(`the thanks of ${pn(q.place)}`); }
  if (Rw.cult){ shiftThreat(g, Rw.cult, 'quest'); got.push('a blow against the Cult'); }
  const dr = (Rw.draughts || 0) + (F.draughts || 0); if (dr){ const FT = fixTown(g); FT.draughts = Math.min(8, (FT.draughts || 0) + dr); got.push(`${dr} draughts`); }
  if (Rw.rel && giver){ const N0 = npcRec(L, giver.id); for (const n of C) N0.rel[n] = clamp((N0.rel[n] || 0) + Rw.rel*(q.goodwill ? HAGGLE_TUNE.goodwill : 1), -1, 1); }
  if (giver){ const M = memOf(L, giver.id); M.helped = Math.min(9, (M.helped || 0) + 1); M.day = Math.floor(H/24); if (Rw.unprice) delete npcRec(L, giver.id).price; }
  if (Rw.temper && h && !F.notemper) for (let k = 0; k < Rw.temper; k++){ for (const n of C){ const hh = g.heroes[n]; const it = hh && SLOTS.map(s => hh.gear && hh.gear[s]).filter(it => it && (it.temper || 0) < maxTempers(g, it) && Math.round(it.power*1.05) <= powerCap(hh.lv || 1, it.rar)).sort((x, y) => y.power - x.power)[0];
    if (it){ it.power = Math.round(it.power*1.05); it.temper = (it.temper || 0) + 1; got.push(`${the(it.name)} tempered`); break; } } }
  if ((Rw.gem || F.gem) && r){ gemsFound(g, [rollGem(r, gradeOfLevel((h && h.lv) || 1))], `for "${q.name}"`); got.push('a gem'); }
  if (Rw.book && r && r() < Rw.book && h) gainBook(g, r, `The end of "${q.name}"`, h.cls);
  if (Rw.relic && r){ const free = freeRelics(g, 'road'); if (free.length && r() < Rw.relic*relicLuck(g)){ relicFound(g, r.pick(free), `The end of "${q.name}"`); got.push('a relic'); } else got.push('no relic, only dust and a story'); }
  const tail = got.length ? got.join(', ') : 'their thanks';
  beat(q, H, `${giver ? giver.name : 'The one who asked'} hands over the reward: ${tail}.`);
  feed(g, `Quest done: "${q.name}"${giver ? ` for ${giver.name}` : ''}. The guild gains ${tail}.`, {good: true});
  log(L, H, q.place, `Quest done: "${q.name}". ${(s => s.charAt(0).toUpperCase() + s.slice(1))(tail)}.`, 1);
}
/* ------------------------------------------------------------------ the keepers' side (sim/keepers.js, iq-m5-111) */
/* NEWS asked of a keeper in person: a rumour in their words (a legend not yet heard, a dungeon worth knowing, a named
   beast, the roads, the Cult, a rival), drawn from the keeper's own stream; it can chart a site as a rumour or put a
   legend in the journal, as the town's talk does */
/* a legend heard from a keeper of the view's own (iq-m5-127, sim/keepertalk.js hearKeeper): into the journal's LEGENDS, as
   NEWS puts one there (and looked into this stay when heard in its own place while the Company is there) */
export function hearLegendFrom(g, q, place){ const L = fixLife(g); if (legendRec(L, q.id)) return null; return hearLegend(g, L, q, place, hourOf(g)); }
export function keeperNews(g, pid){ const L = fixLife(g), place = pid.slice(0, pid.lastIndexOf(':')), p = personById(pid); return rumourText(g, L, place, rng(hashSeed('keepernews', g.realm.seed, pid, L.since)), keeperSrc(p && p.work)); }
/* WORK asked of a keeper in person: a quest of their own trade, offered to the player (never taken up by the Steward:
   the player asked), or null when they have none */
export function offerFrom(g, pid){ const L = fixLife(g), place = pid.slice(0, pid.lastIndexOf(':')), H = hourOf(g); return offerQuest(g, L, place, pid, H, rng(hashSeed('keeperwork', g.realm.seed, pid, L.since)), {only: true, offer: true}) || null; }
/* the kinds of quest a person could ask (their trade's), not already open or offered */
export function workKinds(g, pid){ const p = personById(pid), L = fixLife(g); if (!p) return [];
  return Object.entries(Q).filter(([k, q]) => q.giver(p.work, p) && (!q.need || q.need(g)) && !q.rare && !L.quests.some(o => o.kind === k && (o.state === 'open' || o.state === 'offered'))).map(([k]) => k); }
/* a talk step done in person, when the player asks for it on the keeper's card: the Company's first free hero in town
   goes to them; null when done, else why not */
export function talkStepNow(g, key, pid){ const L = fixLife(g), q = L.quests.find(x => 'life:' + x.id === key), H = hourOf(g), here = stayingAt(g);
  if (!q || q.state !== 'open') return 'That quest is not in hand.'; const s = q.steps[q.step]; if (!s || (s.k !== 'talk' && s.k !== 'handin') || s.npc !== pid) return 'There is nothing to say about it to them now.';
  if (q.ask && !q.fork) return 'A choice waits on its card first.'; if (!here || !pid.startsWith(here + ':')) return 'Only while the Company is in town.';
  const T = g.realm.trip, names = ((T && T.party) || ((g.company || {}).members || [])).filter(n => g.heroes[n]), r = rng(hashSeed('talknow', g.realm.seed, q.id, H));
  const name = names.find(n => !(L.acts[n] && L.acts[n].id === 'quest')) || names[0]; if (!name) return 'Nobody of the Company is free.';
  questStep(g, L, here, name, H, r, q.id); return null; }
export const companyHere = g => stayingAt(g);
/* ------------------------------------------------------------------ the quest rework (iq-m5-111): terms, choices, limits */
/* a line in THE STORY SO FAR: what happened, with its hour (the card dates it; never a count) */
export function beat(q, H, text){ const B = q.beats || (q.beats = []); B.push({h: H, text}); if (B.length > 10) B.splice(1, 1); }
const memOf = (L, id) => { const N = npcRec(L, id); return N.mem || (N.mem = {}); };
/* the Charter's QUESTS switch: all work that suits the Company (the default), only paid work, or none (the player chooses) */
export const questsMode = g => ['all', 'paid', 'none'].includes((g.charter || {}).quests) ? g.charter.quests : 'all';
export const termsGold = (g, kind) => Math.round((((Q[kind] || {}).reward || {}).gold || 0) * Math.max(2, Math.round(25*priceScale(g))));
const openDays = kind => hasLimit(kind) ? QL_TUNE.days : QR_TUNE.idleNone;
const coLevel = g => { const M = ((g.company || {}).members || []).filter(n => g.heroes[n]); return M.length ? Math.round(M.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/M.length) : 1; };
/* would the Steward take this quest up: by the switch, and only work that suits the Company (a dungeon it asks for within
   its reach, level + 6) */
export function stewardTakes(g, kind, steps){
  const m = questsMode(g); if (m === 'none') return false;
  if (m === 'paid' && !(((Q[kind] || {}).reward || {}).gold > 0)) return false;
  const st = (steps || []).find(s => s.k === 'clear' && s.site); if (st){ const S = siteById(st.site); if (S && siteLevel(g, S) - coLevel(g) > 6) return false; }
  // an errand to another town further than the Steward goes on its own is left to the player (sim/questlog.js QLOG_TUNE.reach)
  const far = (steps || []).find(s => s.k === 'visit' || s.k === 'talk'), to = far && (far.place || (far.npc && far.npc.slice(0, far.npc.lastIndexOf(':')))), here = stayingAt(g) || 'hall';
  if (to && to !== here && placeById(to) && legHours(g, pathBetween(here, to, g)) > QL_TUNE.reach) return false;
  return true; }
/* what a quest is worth to the guild, for the Steward's order (more for gold, renown and the giver's goodwill, less for
   a long way off; more as its limit nears) */
export function questWorth(g, q){
  const Rw = (Q[q.kind] || {}).reward || {}, U = Math.max(2, Math.round(25*priceScale(g))), H = hourOf(g);
  const gold = ((q.terms && q.terms.gold != null) ? q.terms.gold : (Rw.gold || 0)*U)/U, v = gold + (Rw.renown || 0)*1.5 + (Rw.regard || 0)*.6 + (Rw.rel || 0)*8 + (Rw.temper || 0)*6 + (Rw.relic ? 8 : 0) + (Rw.gem ? 4 : 0) + (Rw.draughts || 0) + (Rw.cult ? 5 : 0);
  const left = q.until != null ? (q.until - H)/24 : 99, soon = left < 2 ? 6 : left < 4 ? 3 : 0;
  return v + soon + (q.late ? 4 : 0); }
const forkAt = q => { const K = QK[q.kind]; return K && K.fork && typeof K.fork.at === 'number' ? K.fork.at : -1; };
/* a choice comes up: asked of the player (the decision card; time stands still while it is up), else the Steward's call
   by the Charter after FORK_TUNE.hours */
function raiseFork(g, L, q, H){ const K = QK[q.kind]; if (!K || !K.fork || q.fork || q.ask) return; const t = (g.charter || {}).temperament || 'Steady';
  q.ask = {at: H, def: K.fork.def[t] || K.fork.opts[0].id}; beat(q, H, `A choice: ${K.fork.say}`); }
export const questAsks = g => ((g.life || {}).quests || []).filter(q => q.state === 'open' && q.ask && !q.fork);
/* the choice made (by the player, or the Steward by the Charter): a check rolled where it has one, its effects now (or at
   the reward, for the pay), told in THE STORY SO FAR. Returns the words shown */
export function answerFork(g, q, id, by){
  const L = fixLife(g), K = QK[q.kind], H = hourOf(g); if (!K || !K.fork || q.fork) return null;
  const o = K.fork.opts.find(x => x.id === id) || K.fork.opts[0]; let ok = true, said = null;
  if (o.check){ const names = companyNames(g), kn = knackFor(g, names, o.check), rr = rng(hashSeed('qfork', g.realm.seed, q.id, o.id)), roll = rr.int(1, 20), st = stepOf(placeRec(L, q.place).regard || 0);
    ok = roll + kn.k + st*FORK_TUNE.standing >= o.check.dc; said = ok ? o.check.ok : o.check.no; if (kn.who) said = `${kn.who.toUpperCase()}: ${said}`; }
  q.fork = {id: o.id, ok, by: by || 'you', h: H}; q.ask = null;
  { const gv0 = personById(q.giver); noteRecent(g, {k: 'fork', key: 'fork:life:' + q.id, title: q.name, text: `${gv0 ? gv0.name + ': ' : ''}${K.fork.say}`, ans: String(o.label || o.id).toUpperCase(), by: by === 'steward' ? 'steward' : 'you', no: false, ref: {q: q.id}}); }      /* RECENT (iq-m5-334z) */
  const fx = ok ? o.fx : (o.bad || {}), gv = personById(q.giver), ot = q.other ? personById(q.other) : null, C = companyNames(g);
  const rel = (pid, d) => { if (!pid || !d) return; const N0 = npcRec(L, pid); for (const n of C) N0.rel[n] = clamp((N0.rel[n] || 0) + d, -1, 1); const M = memOf(L, pid); if (d < 0) M.against = Math.min(9, (M.against || 0) + 1); };
  rel(q.giver, fx.rel); rel(q.other, fx.relOther);
  if (fx.price) for (const [who, k] of Object.entries(fx.price)){ const pid = who === 'other' ? q.other : q.giver; if (pid) npcRec(L, pid).price = {k, until: H + 24*28}; }
  if (fx.regard) addRegard(placeRec(L, q.place), fx.regard);
  if (fx.cult) shiftThreat(g, fx.cult, 'quest');
  if (fx.mood) for (const n of C) if (g.heroes[n]) g.heroes[n].mood = Math.min(1, (g.heroes[n].mood || 0) + fx.mood);
  if (fx.stake){ const U = Math.max(2, Math.round(25*priceScale(g))), st = Math.min(g.gold || 0, fx.stake*U); if (st > 0){ spend(g, st, 'quests'); q.stake = st; } }
  if (fx.follow && Q[fx.follow]){ const fr = rng(hashSeed('qfollow', g.realm.seed, q.id)); if (fr() < .6){ const F0 = L.follow || (L.follow = []);
    const gid = fx.follow === 'grudge' ? (o.id === 'other' ? q.giver : q.other) : q.giver; if (gid && F0.length < 6) F0.push({kind: fx.follow, place: q.place, giver: gid, after: H + 48, from: q.id}); } }
  beat(q, H, `${by === 'steward' ? 'The Steward chooses' : 'You choose'}: ${o.label.toLowerCase()}.${said ? ' ' + said + '.' : ''}`);
  if (q.endWait){ q.endWait = false; finishQuest(g, L, q, H, rng(hashSeed('qforkend', g.realm.seed, q.id))); }
  return `${o.label}${said ? ': ' + said : ''}`;
}
const forkFx = q => { const K = QK[q.kind], o = K && K.fork && K.fork.opts.find(x => x.id === q.fork.id); if (!o) return {}; const fx = q.fork.ok ? o.fx : (o.bad || {}); return Object.assign({}, fx, o.id === 'raise' && q.stake == null ? {pay: 1} : {}); };
const companyNames = g => (((g.realm || {}).trip || {}).party || ((g.company || {}).members || [])).filter(n => g.heroes[n]);
/* haggling over the terms of an offered quest (the player only): a plain-English check, helped by a bard, a cheerful
   hero or the town's standing; it can sour the giver a little. Or the work done for goodwill: no gold, twice the
   friendship. Once a quest. Returns the words shown */
export function haggleQuest(g, q, how){
  const L = fixLife(g), H = hourOf(g); if (!q || q.state !== 'offered' || q.haggled) return 'Its terms are settled.';
  const gv = personById(q.giver);
  if (how === 'goodwill'){ q.terms = Object.assign({}, q.terms, {gold: 0}); q.goodwill = true; q.haggled = 'goodwill'; beat(q, H, `The guild offers to do it for goodwill alone. ${gv ? gv.name : 'They'} will not forget it.`); return 'FOR GOODWILL: no gold, and twice the friendship.'; }
  const names = companyNames(g), kn = knackFor(g, names, {by: ['bard', 'rogue'], traits: ['cheerful', 'greedy']}), rr = rng(hashSeed('haggle', g.realm.seed, q.id)), st = stepOf(placeRec(L, q.place).regard || 0);
  const ok = rr.int(1, 20) + kn.k + st*FORK_TUNE.standing >= HAGGLE_TUNE.dc, who = kn.who ? kn.who.toUpperCase() + ': ' : '';
  if (ok && (q.terms || {}).gold > 0){ q.terms.gold = Math.round(q.terms.gold*HAGGLE_TUNE.up); q.haggled = 'up'; beat(q, H, `${kn.who || 'The Company'} haggles, and ${gv ? gv.name : 'the giver'} meets the guild halfway: ${q.terms.gold} gold.`); return `${who}MEETS YOU HALFWAY: ${q.terms.gold} gold.`; }
  q.haggled = 'no'; if (gv){ const N0 = npcRec(L, gv.id); for (const n of names) N0.rel[n] = clamp((N0.rel[n] || 0) + HAGGLE_TUNE.sour, -1, 1); }
  beat(q, H, `${kn.who || 'The Company'} haggles, and ${gv ? gv.name : 'the giver'} bristles. The terms stand.`); return `${who}BRISTLES: the terms stand, and ${gv ? gv.name.split(' ')[0] : 'the giver'} is a little cooler.`;
}
/* past its limit: worse once (the giver's words said what), then given a few days more; past those it lapses, and anyone
   it was about is brought home by others, never lost */
function lateOrLapse(g, L, q, H){
  const K = QK[q.kind] || {}, gv = personById(q.giver), late = K.late;
  if (!q.late && late && !late.none){
    q.late = H; q.until = H + 24*LATE_TUNE.days;
    if (late === 'half') q.latePay = LATE_TUNE.halfPay;
    else if (late === 'stake'){ q.latePay = 0; if (q.stake) beat(q, H, `The wager is lost, and the guild's stake of ${q.stake} gold with it.`); q.stake = null; }
    else if (late === 'cool' || late === 'deeper'){ q.latePay = late === 'cool' ? LATE_TUNE.coolPay : 1; if (gv){ const N0 = npcRec(L, gv.id); for (const n of companyNames(g)) N0.rel[n] = clamp((N0.rel[n] || 0) + LATE_TUNE.cool, -1, 1); }
      if (late === 'deeper'){ const st = q.steps.find(s => s.qd), S = st && siteById(st.site); if (S && S.dyn && (S.grade || 1) < 8 && !(qdLive(g, 'life:' + q.id) || {}).tries){ S.grade = (S.grade || 1) + 1; S.level = (S.level || 1) + 4; } } }
    const why = lateWords(q, q.words) || 'It is late.'; beat(q, H, `Too late by the day asked. ${why}`); log(L, H, q.place, `"${q.name}" is late. ${why}`, -1);
    feed(g, `"${q.name}" is late: ${gv ? gv.name : 'its giver'} asked for it sooner. ${why}`, {bad: true}); return; }
  q.state = 'lapsed'; q.end = H; q.handinBy = null;
  if (gv){ const M = memOf(L, gv.id); M.letdown = Math.min(9, (M.letdown || 0) + 1); }
  if (K.people){ const who = (q.words && q.words.who) || 'the one who was missing'; q.why = `the town's own people brought ${who} home in the end, and the guild's name suffered a little`; addRegard(placeRec(L, q.place), -2); }
  else q.why = late && late.none ? 'it sat too long untouched, and its giver looked elsewhere' : 'too long without word';
  beat(q, H, `It lapsed: ${q.why}.`); log(L, H, q.place, `"${q.name}" lapses: ${q.why}.`, -1);
}
/* an offered quest left to lapse: now and then a rival guild takes it up, and says so on the wall */
function lapsedToRival(g, L, q, H){
  const list = ((g.realm.rivals || {}).list || []).filter(x => x.alive && !x.cult); if (!list.length) return; const rr = rng(hashSeed('qrival', g.realm.seed, q.id));
  if (rr() > .5) return; const R0 = rr.pick(list); q.rival = R0.name; q.why = `nobody took it up in time; ${R0.name} took it instead`;
  rivalDeed(g, R0, `Took up "${q.name}" in ${pn(q.place)}, a quest the «G» let lapse.`); wallPost(g, R0, 'tookquest', {quest: q.name, place: pn(q.place)}, rr);
}
/* a rebuilding the Company helped with is finished (sim/works.js): the town's thank-you quest, from the head of its temple,
   shrine or inn: a supper there (and a journey back first, when the Company is away). Returns the quest, or null */
export function offerThanks(g, place){
  const L = fixLife(g), H = hourOf(g), P = placeById(place); if (!P) return null; const pop = population(place), q = Q.thanks;
  const giver = pop.find(p => p.head && q.giver(p.work, p)) || pop.find(p => q.giver(p.work, p)) || pop[0]; if (!giver) return null;
  const T = g.realm.trip, here = !!(T && T.phase === 'home' && T.place === place);
  const steps = here ? [{k: 'talk', npc: giver.id}] : [{k: 'visit', place}, {k: 'talk', npc: giver.id}];
  const Qn = {id: L.qn++, kind: 'thanks', name: q.name, giver: giver.id, place, steps, step: 0, state: 'open', start: H, until: H + 24*30};
  Qn.text = story(g, L, q.line(g), {place: pn(place), site: 'the old crypt', place2: 'the next town', named: 'a named beast'}, rng(hashSeed('thanks', g.realm.seed, place, H)));
  L.quests.push(Qn); while (L.quests.length > 30){ const k = L.quests.findIndex(x => x.state !== 'open'); L.quests.splice(k < 0 ? 0 : k, 1); }
  feed(g, `A quest in ${pn(place)}: "${q.name}", for ${giver.name}. ${Qn.text}`, {good: true});
  log(L, H, place, `${giver.name} asks the Company to supper, to thank the guild for the rebuilding.`, 1);
  return Qn;
}
/* a contract settled: quests waiting on that dungeon move on (main/guild.js settle calls this) */
export function lifeAfterContract(g, siteId, won){
  if (!g.life || !won) return; const L = fixLife(g), H = hourOf(g), r = rng(hashSeed('lifeq', g.realm.seed, H, siteId));
  // a deed: the nearest town the guild knows is glad of a clear on its doorstep (standing, iq-m5-042)
  { const S = siteById(siteId); if (S){ let best = null, bd = 420; for (const [id, rec] of Object.entries(L.places)){ const P = placeById(id); if (!P || !rec.visits) continue; const [px, py] = P.x != null ? [P.x, P.y] : NODES[P.node] || [0, 0], dd = Math.hypot(S.x - px, S.y - py); if (dd < bd){ bd = dd; best = id; } }
    if (best){ addRegard(L.places[best], 1); standingCheck(g, L, best, H); } } }
  questCleared(g, siteId, L, H, r); }
/* a dungeon the open town quests want cleared is cleared: by the Company, or by a squad sent in its place (sim/squads.js) */
export function questCleared(g, siteId, L = fixLife(g), H = hourOf(g), r = rng(hashSeed('lifeq', g.realm.seed, H, siteId))){
  for (const q of L.quests){ if (q.state !== 'open') continue; const s = q.steps[q.step]; if (!s) continue;
    if (s.k === 'clear' && s.site === siteId && !(s.qd && qdLive(g, 'life:' + q.id))){ log(L, H, q.place, `"${q.name}": ${(siteById(siteId) || {}).name} is cleared.`, 1); advance(g, L, q, H, r); }
    else if (s.k === 'slay'){ const n = ((g.monsters && g.monsters.named) || []).find(x => x.id === s.named); if (n && (n.deaths || 0) > s.deaths) advance(g, L, q, H, r); } }
}
/* the sites the open quests want cleared (for the Steward, if it is told to favour them) */
export const questSites = g => g.life ? g.life.quests.filter(q => q.state === 'open' && !(q.ask && !q.fork) && q.steps[q.step] && q.steps[q.step].k === 'clear' && (!q.steps[q.step].qd || !qdLive(g, 'life:' + q.id) || qdReady(g, qdLive(g, 'life:' + q.id)))).sort((a, b) => questWorth(g, b) - questWorth(g, a)).map(q => q.steps[q.step].site) : [];      // (in the Steward's order: the most worth first, iq-m5-111)
/* a quest dungeon's aim met (sim/questdungeons.js qdSettle): its town quest moves on */
onAdvance('life', (g, id) => { const L = fixLife(g), q = L.quests.find(x => x.id === id); if (!q || q.state !== 'open') return; const s = q.steps[q.step]; if (!s || s.k !== 'clear' || !s.qd) return;
  const H = hourOf(g); log(L, H, q.place, `"${q.name}": done in ${(siteById(s.site) || {}).name}.`, 1); advance(g, L, q, H, rng(hashSeed('lifeqd', g.realm.seed, H, id))); });
function questsOnArrival(g, L, place, H, r){
  for (const q of L.quests){ if (q.state !== 'open') continue; const s = q.steps[q.step]; if (!s) continue;
    if (s.k === 'visit' && s.place === place){ log(L, H, place, `"${q.name}": the Company reaches ${pn(place)}.`, 1); advance(g, L, q, H, r); }
    else if (s.k === 'have' && q.place === place && Object.entries(s.mats).every(([k, n]) => (g.materials[k] || 0) >= n)){ for (const [k, n] of Object.entries(s.mats)) g.materials[k] -= n; advance(g, L, q, H, r); } }
}

/* ------------------------------------------------------------------ the people among themselves, once a day */
const EVENTS = [
  [3, 'trade', (a, b) => `${a.name} and ${b.name} strike a deal over ${pick(rngOf(a, b), ['wool', 'salt', 'a cart', 'a mule', 'barley', 'iron', 'a field'])}.`, {price: -.01}],
  [3, 'gossip', (a, b) => `${a.name} tells ${b.name} about ${pick(rngOf(a, b), W.topic)}.`, {}],
  [2, 'quarrel', (a, b) => `${a.name} and ${b.name} come to blows in the street over ${pick(rngOf(a, b), ['a debt', 'a dog', 'an insult', 'a boundary stone', 'a stolen hen'])}.`, {}],
  [1.5, 'court', (a, b) => `${a.name} is seen walking out with ${b.name}.`, {}],
  [.6, 'wed', (a, b) => `${a.name} and ${b.name} are wed; half the town is drunk by noon.`, {fest: 1}],
  [1, 'theft', (a, b) => `${a.name}'s purse is stolen; ${b.name} is suspected.`, {price: .01, regard: -1}],
  [.5, 'fest', () => '', {fest: 1}],
  [.6, 'ill', (a) => `${a.name} is down with a fever.`, {}],
  [.25, 'death', (a) => `${a.name} has died. The bell tolls in the evening.`, {}],
  [.5, 'birth', (a, b) => `${a.name} and ${b.name} have a child.`, {}],
  [1.2, 'praise', (a) => `${a.name} has been telling everyone about the guild.`, {regard: 1}],
  [.8, 'scorn', (a) => `${a.name} says the guild leaves its dead behind.`, {regard: -1}],
  [.6, 'shortage', () => 'A cart did not come in: prices are up.', {price: .04}],
  [.6, 'glut', () => 'The market is full of cheap goods this week.', {price: -.04}]
];
const rngOf = (a, b) => rng(hashSeed('ev', a.id, b ? b.id : '-'));
function worldDay(g, L, H){
  const day = Math.floor(H / 24); if (day === L.lastDay) return; L.lastDay = day;
  // a quest that can no longer be finished (its place, giver or dungeon gone) lapses with its reason (tidyQuests, iq-m5-317b)
  tidyQuests(g);
  const known = Object.keys(L.places).sort((a, b) => L.places[b].last - L.places[a].last).slice(0, 10);
  for (const id of known){ const P = placeById(id); if (!P) continue; const pop = population(id), rec = placeRec(L, id), r = rng(hashSeed('worldday', g.realm.seed, day, id));
    rec.price = clamp(1 + (rec.price - 1)*.85, .85, 1.25);
    // standing slips slowly when a town is left alone a week or more (iq-m5-042; it once slipped every day, visited or not)
    if (H - (rec.last || 0) > 7*24) rec.regard = clamp(rec.regard*.993, -50, 100);
    evTown(g, L, id, P, rec, H, day, K());
    standingCheck(g, L, id, H);
    const n = 1 + Math.min(4, P.size);
    for (let k = 0; k < n; k++){ const [w, kind, say, fx] = r.weighted(EVENTS.map(e => [e, e[0]])), a = pick(r, pop);
      const tie = a.ties.find(t => (kind === 'court' || kind === 'wed') ? t.k === 'love' : kind === 'quarrel' ? t.k === 'rival' : kind === 'birth' ? t.k === 'love' || t.k === 'kin' : true);
      const b = (tie && personById(tie.id)) || pick(r, pop); if (b === a) continue;
      if (fx.price) rec.price = clamp(rec.price + fx.price, .85, 1.25);
      if (fx.regard && (L.npcs[a.id] || r() < .5)) addRegard(rec, fx.regard);
      let text = say(a, b);
      // a hero's friend (sim/friends.js) names a child after them, and sends word (births reach the feed only this way)
      if (kind === 'birth'){ const hn = [...friendOfWhom(L, a.id), ...friendOfWhom(L, b.id)].find(n => g.heroes[n]);
        if (hn){ text = `${a.name} and ${b.name} have a child, and name it after ${hn}.`; g.heroes[hn].mood = clamp((g.heroes[hn].mood || 0) + FRIEND_TUNE.child, -1, 1); feed(g, `Word from ${P.name}: ${text}`, {good: true}); } }
      if (fx.fest){ rec.fest = H + 24; rec.festAt = [H + 12, H + 22];      /* (its hours, for those who go: sim/attend.js) */ rec.festName = kind === 'wed' ? `the wedding of ${a.name.split(' ')[0]} and ${b.name.split(' ')[0]}` : pick(r, FEST); if (!text) text = `${P.name} holds ${rec.festName}.`; }
      L.news.push({day, place: id, text, kind}); if (L.news.length > 40) L.news.shift();
      // only what touches the guild reaches the realm feed
      const knownA = L.npcs[a.id] && Object.values(L.npcs[a.id].rel).some(v => v > .2);
      if ((kind === 'death' || kind === 'ill' || kind === 'wed') && knownA) feed(g, `Word from ${P.name}: ${text}`);
      else if (kind === 'fest' && L.place === id) feed(g, `${P.name} holds ${rec.festName} while the Company is there.`, {good: true});
      if (kind === 'death' && (L.place === id || L.npcs[a.id])) rec.funeral = {name: a.name, h0: H + 15, h1: H + 17};      // the burial, that afternoon (sim/attend.js)
      if (kind === 'death' && L.npcs[a.id]) L.npcs[a.id].gone = day; } }
}

/* town events and street encounters live in the Events and Quest Engine (sim/events.js); it gets the life engine's
   helpers through K */
const K = () => ({night: NIGHT, priceScale, districtName, FOLK, rumourText, log, placeRec, feed});
export const townEventNow = (g, placeId) => { const L = g.life, rec = L && L.places[placeId], H = hourOf(g); return rec && rec.event && rec.event.until > H ? {k: rec.event.k, name: TOWN_TITLE[rec.event.k] || rec.event.k} : null; };

/* ------------------------------------------------------------------ the hour */
export function lifeHour(g){
  if (!g || !g.realm || !g.heroes) return;
  const L = fixLife(g), H = hourOf(g);
  worldDay(g, L, H);
  questHour(g);      // the quest log's watch on accepted quests, for the policing (sim/questlog.js)
  lifeQuestsHour(g, L, H);      // offered quests lapse; with room again, the Steward takes up one the Charter allows (iq-m5-064)
  evFeast(g, L, H, K());      // a feast starting somewhere (the Eel Run, Harvest Home, the tale night): the events director tells it
  // a set of curios made whole in the archive's cabinet (the pack unpacks them at the hall, sim/pack.js)
  for (const k of newSets(g)) feed(g, `${SETS[k].name} is whole in the archive's cabinet: ${boonText(k)}.`, {good: true});
  // a town's happening of the day is told when it starts, if the Company is there to see it (iq-m5-033)
  for (const q of L.happen || []) if (q.tell && H >= q.h0){ if (L.place === q.place) feed(g, `${q.text} The Company is there.`, q.tell); delete q.tell; }
  const place0 = stayingAt(g), place = place0 && placeById(place0) ? place0 : null;      // a place that has gone (a fair packed up) is no stay
  if (!place){ if (L.place) endStay(g, L, H); attendNow(g, L, H); return; }
  if (L.place !== place) beginStay(g, L, place, H);
  const T = g.realm.trip, party = (T.party || []).filter(n => g.heroes[n]);
  for (const n of Object.keys(L.acts)) if (!party.includes(n)) delete L.acts[n];      // only those here with the Company are doing things here
  placesHour(g, H, (t, good) => feed(g, t, good ? {good: true} : {}));      // the King's Lists' heralds and its crowning (sim/placescenes.js)
  for (const name of party){ const h = g.heroes[name], cur = L.acts[name];
    const go = attendGo(g, L, name, h, place, H, cur), goA = go && A.find(x => x.id === go.act);      // a town's happening on here, and this hero free to go (sim/attend.js, iq-m5-404)
    if (cur && H < cur.until && !goA) continue;
    if (cur && cur.id) finish(g, L, name, cur, H);      // (watched: what they were doing for fun ends now)
    const r = rng(hashSeed('life', g.realm.seed, H, name));
    let a = goA || choose(g, L, name, h, place, H, r), names = [name], sc = null;
    // a scene to watch (the deep seam, the Long Hunt, the King's Lists, a legend out in the country): who goes, and the
    // scene settled now from its own seed; the others of the Company who go with them leave what they were doing
    if (a.ps){ const fit = n => g.heroes[n] && !injured(g, g.heroes[n]);
      if (a.group === 'all') names = [name, ...party.filter(n => n !== name && fit(n))];
      else if (a.group === 'free' || (a.id === 'legend' && legendHere(g, L, place) && legendHere(g, L, place).how === 'road')) names = [name, ...party.filter(n => n !== name && fit(n) && (!L.acts[n] || H >= L.acts[n].until))].slice(0, 4);
      sc = a.id === 'legend' ? legendBegin(g, L, place, H, names) : beginScene(g, L, a.id, place, H, names);
      if (!sc){ a = A.find(x => x.id === 'stroll'); names = [name]; }
      else { sc.act = a.id; L.scene = sc; if (a.id === 'lists') L.listsStay = L.since;
        for (const n of names) if (n !== name){ const c2 = L.acts[n]; if (c2 && c2.id) finish(g, L, n, c2, H); } } }
    // a thing done together that is not a scene (the lifeboat, iq-m5-047): those of the Company free this hour go with them
    else if (a.group){ const fit = n => g.heroes[n] && !injured(g, g.heroes[n]);
      names = [name, ...party.filter(n => n !== name && fit(n) && (a.group === 'all' || !L.acts[n] || H >= L.acts[n].until) && !(L.acts[n] && (A.find(x => x.id === L.acts[n].id) || {}).ps && H < L.acts[n].until))].slice(0, 4);
      for (const n of names) if (n !== name){ const c2 = L.acts[n]; if (c2 && c2.id) finish(g, L, n, c2, H); } }
    if (a.id === 'friendwalk') (L.fwalk || (L.fwalk = {}))[name] = L.since;
    if (PLACE_TUNE.on && ownOf(placeById(place)).includes(a.id) && L.ownBlock) L.ownBlock.done = true;
    // a signature played as a set piece in the town (view/townstage.js) when the Company first goes to it that day
    if (SIG_PIECE[a.id] && placeById(place)){ const day = Math.floor((H + 6)/24), N0 = L.sigNote || (L.sigNote = {}), k = place + ':' + a.id;
      if (N0[k] !== day){ N0[k] = day; noteHappen(g, L, {at: 'sig', ev: a.id, place, P: placeById(place), H, text: SIG_PIECE[a.id](placeById(place))}); } }
    const at = a.at, staff = at ? worksAt(place, at).filter(p => !a.who || a.who.test(p.role)) : null, pop = population(place);
    const npc0 = staff && staff.length ? (r() < .6 ? staff[0] : pick(r, staff)) : pick(r, pop), fr = a.id === 'friendwalk' ? friendAt(L, name, place) : null, npc = (fr && personById(fr.id)) || npc0;      // a walk with a friend is with that friend
    const dur = Math.max(r.int(a.h[0], a.h[1]), sc ? Math.ceil((sc.time + 4)/HOUR) : 0), say = a.say ? story(g, L, pick(r, a.say), {site: siteNear(g, place, r).name, sight: pick(r, SIGHTS[placeById(place).kind] || SIGHTS.town)}, r) : null;
    const recent = ((cur && cur.recent) || []).concat(a.id).slice(-3);
    const why = L.why && L.why.n === name && L.why.a === a.id ? L.why.w : whyOf(a, PLACE_TUNE.on && ownOf(placeById(place)).includes(a.id), {}); L.why = null;
    L.acts[name] = {id: a.id, title: a.title, service: at, npc: npc ? npc.id : null, say, until: H + dur, from: H, place, recent, why};
    if (a.away) L.acts[name].away = true;
    if (sc) L.acts[name].scene = true;      // (in one of the place's own scenes: busy, sim/attend.js)
    if (goA) attendBegin(g, L, name, go.it, L.acts[name], H);
    for (const n of names) if (n !== name){ const rc = ((L.acts[n] && L.acts[n].recent) || []).concat(a.id).slice(-3); L.acts[n] = Object.assign({}, L.acts[name], {npc: null, recent: rc, why: `with ${name}, ${why}`}); } }
  evStreet(g, L, place, H, party, K());
  arcHour(g, place);      // story arcs: visits and stays (sim/arcs.js)
  standingCheck(g, L, place, H);
  attendNow(g, L, H);
}
/* the town's happenings gone to (sim/attend.js, iq-m5-404): Greywater's watched ones draw the Company down from the
   Quarter, and what is over is settled and told; a hero who went from the Quarter finishes the kind's act here */
function attendNow(g, L, H){ attendHour(g, L, H, (n, id, key, place) => { if (!id || !A.find(x => x.id === id)) return; finish(g, L, n, {id, title: (A.find(x => x.id === id) || {}).title, place, npc: null, hk: key, from: H, until: H}, H); }, (t, good) => feed(g, t, good ? {good: true} : {})); }
function beginStay(g, L, place, H){
  if (L.place) endStay(g, L, H);
  L.place = place; L.since = H; L.acts = {}; L.stays++; const rec = placeRec(L, place), again = H - (rec.last || -999) > 24; rec.visits++; rec.last = H; rec.name = pn(place);      // remembered for when the place is gone
  // what the Company came for (sim/trip.js T.purpose; iq-m5-064): each hero's first hours here go to it
  { const T0 = g.realm.trip, P0 = T0 && T0.place === place ? T0.purpose : null; L.purpose = P0 && PURPOSE[P0.k] ? Object.assign({}, P0, {until: H + 10, done: {}}) : {k: 'restock', until: H + 10, done: {}};
    log(L, H, place, `The Company comes to ${pn(place)} ${purposeWords(g, L.purpose)}.`, 0); }
  if (again) addRegard(rec, 1.5*(1 + collBoon(g, 'standing', placeRegion(place)) + seasonStanding(g)));      // standing grows with visits (iq-m5-042); the books' boon (iq-m5-191)
  const r = rng(hashSeed('lifearrive', g.realm.seed, H, place)), step = stepOf(rec.regard); questsOnArrival(g, L, place, H, r);
  log(L, H, place, `The Company takes rooms in ${pn(place)}.`, 0);
  // standing's rewards on arrival: the gossips' first word (Known), a named friend who brings local work (Freemen)
  const P = placeById(place), friend = step >= 3 ? friendOf(g, L, place) : null;
  if (friend){ log(L, H, place, `${friend.name} the ${friend.role}, the guild's friend in ${pn(place)}, comes to the inn to greet the Company.`, 1); offerQuest(g, L, place, friend.id, H, r, {}); }
  else if (r() < .4 + .1*step) offerQuest(g, L, place, null, H, r, {});      // word gets round that the guild is in town, and someone comes asking
  if (step >= 1 && P) log(L, H, place, `The gossips of ${P.name} have word for the guild: ${rumourText(g, L, place, r)}`, 0);
  // the place's own legends (sim/legends.js): told by someone at the inn, and those heard of already taken up
  if (P) for (const q of legendsOf(P, g.realm.seed)){ const rec = legendRec(L, q.id);
    if (!rec && r() < .45 + .1*step){ hearLegend(g, L, q, place, H); log(L, H, place, `At the inn they tell the Company a legend of ${P.name}: ${q.rumour}.`, 0); }
    if (legendRec(L, q.id) && ['heard', 'looking'].includes(legendRec(L, q.id).state)) takeUpLegend(g, L, q, place, H, r); }
  // the second batch (iq-m5-047): each hero's friend here comes to the inn (sim/friends.js), and now and then asks a
  // favour; the townsfolk greet those known here by their local name (sim/epithets.js)
  const T0 = g.realm.trip, here = ((T0 && T0.party) || []).filter(n => g.heroes[n]); let asked = false;
  for (const n of here){ const f = friendAt(L, n, place), p = f && personById(f.id); if (!p) continue; const N0 = npcRec(L, f.id); N0.rel[n] = clamp((N0.rel[n] || 0) + .02, -1, 1); N0.last = H;
    g.heroes[n].mood = clamp((g.heroes[n].mood || 0) + .03, -1, 1); log(L, H, place, `${friendName(f)} comes to the inn to see ${n}${f.hurt ? ', mended now after the Cult\'s raid' : ''}.`, 0); delete f.hurt;
    if (!asked && r() < FRIEND_TUNE.favour) asked = !!offerFavour(g, L, place, p, n, H, r); }
  const known = knownArrive(g, here, place); if (known.length) log(L, H, place, `The townsfolk of ${pn(place)} greet ${known.join(' and ')} by name.`, 0);
}
/* a friend's favour (sim/friends.js): one step, a search here or a word carried to another town */
function offerFavour(g, L, place, p, hero, H, r){
  const open = heldQuests(g); if (questsFull(g) || open.some(q => q.kind === 'favour')) return null;
  const c = questCtx(g, L, place, p.id, r), search = r() < .5, steps = search ? [{k: 'search', place}] : [{k: 'visit', place: c.other(r)}];
  const text = search ? `${p.name} has lost something dear somewhere in ${pn(place)}, and asks ${hero} to help look for it.` : `${p.name} asks ${hero} to carry word to family in ${pn(steps[0].place)}.`;
  const Qn = {id: L.qn++, kind: 'favour', name: 'A Friend\'s Favour', giver: p.id, place, steps, step: 0, state: 'open', start: H, until: H + 24*20, text};
  L.quests.push(Qn); while (L.quests.length > 30){ const k = L.quests.findIndex(x => x.state !== 'open'); L.quests.splice(k < 0 ? 0 : k, 1); }
  log(L, H, place, `${p.name} asks ${hero} a favour, as a friend: ${text}`, 0); return Qn;
}
/* the guild's named friend in a place (Freemen of the town): the head of one of its services, the same one each time */
function friendOf(g, L, place){ const rec = placeRec(L, place); if (rec.friend && personById(rec.friend)) return personById(rec.friend);
  const heads = population(place).filter(p => p.head); if (!heads.length) return null; const p = heads[hashSeed('friend', g.realm.seed, place) % heads.length]; rec.friend = p.id; return p; }
/* a place's standing changed step: the crier calls it in the square, and at the top the town gives the guild its freedom */
export function standingCheck(g, L, place, H){
  const rec = L.places[place], P = placeById(place); if (!rec || !P) return; const s = stepOf(rec.regard), was = rec.step == null ? s : rec.step; rec.step = s; if (s === was) return;
  if (s > was){ const txt = s === 4 ? `${P.name} gives the guild the freedom of the town: the crier calls it in the square, and the Company is made Heroes of the town. ${topOf(P)}` : `The crier of ${P.name} calls it in the square: the guild are ${STEPS[s]} here now.`;
    feed(g, txt, {good: true}); log(L, H, place, txt, 1);
    if (L.place === place) noteHappen(g, L, {at: 'sig', ev: 'standing', place, P, H, text: txt}); }
  else feed(g, `${P.name} cools towards the guild: ${STEPS[s].toLowerCase()} there now.`, {bad: true});
}
function endStay(g, L, H){
  // a scene still being played out when the stay ends (the place packed up round them): those in it finish it now
  for (const [n, a] of Object.entries(L.acts || {})) if (a && (a.hk || (A.find(x => x.id === a.id) || {}).ps) && g.heroes[n]) finish(g, L, n, a, H);      // (and a happening they were at: sim/attend.js)
  if (L.scene && L.scene.place === L.place) L.scene = null;
  const place = L.place; L.place = null; L.acts = {}; L.purpose = null;
  tidyQuests(g);      // a legend the Company meant to look into here goes back among the LEGENDS (iq-m5-317b)
  const lines = L.log.filter(e => e.place === place && e.h >= L.since && e.luck);
  if (place && lines.length) feed(g, `From ${(placeById(place) || {name: (placeRec(L, place) || {}).name || 'the fair'}).name}: ${lines.slice(-2).map(e => e.text.replace(/^(LUCKY|SPOTTED IT)! /, '')).join(' ')}`);
}
/* what each Company member is doing now, for the city scene and the HUD */
export function lifeNow(g){
  const place = stayingAt(g); if (!place || !g.life || g.life.place !== place) return null;
  const out = {}; for (const [n, a] of Object.entries(g.life.acts)) out[n] = {act: a.id, title: a.title, service: a.service, npc: a.npc, say: a.say, away: !!a.away, why: a.why || null, from: a.from};      // (from: the hour it began, so the view tells one stint from the next, iq-m5-196)
  /* (up from a wound this stay: at the inn till the Company sets out, 423) */
  const hr = Math.floor((g.clock || 0)/HOUR) % 24; for (const n of upAgain(g)) out[n] = {act: hr >= 21 || hr < 6 ? 'sleep' : 'easy', title: hr >= 21 || hr < 6 ? 'asleep upstairs for the night' : 'taking it easy, the wound just mended', service: 'inn', npc: null, say: null, away: false, why: 'to get their strength back before the next setting out', from: null};
  return {place, acts: out};
}


/* ------------------------------------------------------------------ the places' own scenes and the local legends (iq-m5-043) */
const fixPS0 = g => { const R = g.realm; if (!R.lists) R.lists = {table: null, crowned: [], laurels: 0, renown: {}, day: -1, log: []}; return R; };
/* a scene of this place still playing (one at a time) */
function sceneBusy(g, L, H){ const S = L.scene; return !!(S && S.place === L.place && H*HOUR < S.start + S.time + HOUR*2 && S.names.some(n => L.acts[n] && L.acts[n].id === S.act && H < L.acts[n].until)); }
/* may this hero fight a bout of the King's Lists now: once a stay, not while the crowning is on, never the Champion */
function listsOk(g, L, name, place, H){ if (place !== 'highmoor') return false; if (L.listsStay === L.since) return false; const f = feastAt(g.realm.seed, place, H); if (f && f.k === 'crowning') return false;
  return listsPlace(g, name) !== 1; }
/* the scene playing in the town the Company stays in, for the view (main.js): {e: {scene: {o, time}}, at, place}, or null */
export function placeSceneNow(g){ const L = g.life, S = L && L.scene; if (!S || !S.o || !g.realm) return null; const T = g.realm.trip;
  if (!T || T.phase !== 'home' || T.place !== S.place) return null; const at = (g.clock || 0) - S.start; if (at < 0 || at > S.time + 2) return null;
  return {e: {scene: {o: S.o, time: S.time}}, at, place: S.place}; }
/* a legend heard (in its own place or of it elsewhere): it goes in the journal */
function hearLegend(g, L, q, where, H){ const M = L.legends || (L.legends = {}); if (M[q.id]) return M[q.id];
  M[q.id] = {state: 'heard', where, day: Math.floor(H/24) + 1, h: H, name: pn(q.place), title: q.name, rumour: q.rumour, place: q.place};
  if (where === q.place && L.place === where) takeUpLegend(g, L, q, where, H);      // heard in its own place while the Company is there: it looks into it this stay
  return M[q.id]; }
/* the open legend quest here whose step is to look into it now (the 'legend' activity's cond), or null */
function legendHere(g, L, place){ for (const q of L.quests || []){ if (q.state !== 'open' || q.kind !== 'legend') continue; const s = q.steps[q.step];
  if (s && s.k === 'legend' && s.place === place){ const lg = legendById(s.id, g.realm.seed); if (lg) return Object.assign({}, lg, {quest: q.id}); } } return null; }
/* the Company takes up a legend it has heard while it stays in the legend's place: a town quest of the 'legend' kind,
   one step (look into it) or two (first ask someone who remembers) */
const OLD_ONES = /widow|elder|soldier|hermit|skald|librarian|harbourmaster|priest|sexton|verger|gravedigger|innkeeper|miller|ostler/;
function takeUpLegend(g, L, lg, place, H, r){
  if ((L.quests || []).some(q => q.kind === 'legend' && q.state === 'open' && q.legend === lg.id)) return null;
  const rec = legendRec(L, lg.id), old = population(place).filter(p => OLD_ONES.test(p.role)), ask = lg.how === 'search' && old.length ? old[hashSeed('legendask', g.realm.seed, lg.id) % old.length] : null;
  const steps = (ask ? [{k: 'talk', npc: ask.id}] : []).concat([{k: 'legend', id: lg.id, place}]);
  const Qn = {id: L.qn++, kind: 'legend', legend: lg.id, name: lg.name, giver: ask ? ask.id : null, place, steps, step: 0, state: 'open', start: H, until: H + 24*40, text: `They say ${lg.rumour}.`};
  L.quests.push(Qn); while (L.quests.length > 30){ const k = L.quests.findIndex(x => x.state !== 'open'); L.quests.splice(k < 0 ? 0 : k, 1); }
  rec.state = 'looking'; rec.quest = Qn.id;
  log(L, H, place, `The Company means to look into ${lg.name}${ask ? `, and ${ask.name} the ${ask.role} is said to remember it` : ''}.`, 0);
  return Qn;
}
/* looking into a legend: a walk out into the country is a scene on its own small map; a night out or a search is told */
function legendBegin(g, L, place, H, names){
  const lg = legendHere(g, L, place); if (!lg) return null; const P = placeById(place), truth = truthOf(g.realm.seed, lg.id);
  const branch = truth === 'true' ? ({curio: 'find', relic: 'relic', way: 'way', beast: 'beast'})[lg.kind] : truth, near = siteNearPlace(g, place);
  const rec = {k: 'legend', id: lg.id, quest: lg.quest, truth, branch, place, H, start: H*HOUR, time: 0, names: names.slice(), applied: false, done: [], site: near};
  if (lg.how !== 'road') return rec;
  const lv = Math.max(1, Math.round(names.reduce((a2, n) => a2 + ((g.heroes[n] || {}).lv || 1), 0)/names.length)), region = (P && P.region) || 'vellmarch';
  const party = names.map(n => { const h = g.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, xp: h.xp || 0, perks: (h.perks || []).slice(), gear: JSON.parse(JSON.stringify(h.gear || {})), traits: (h.traits || []).slice(), acumen: h.acumen, mood: h.mood, loadout: (h.loadout || []).slice(), books: Object.assign({}, h.books || {}), sub: h.sub || null, lessons: Object.assign({}, h.lessons || {}), rare: rareFor(g, h)}; });
  const o = {seed: hashSeed('legendscene', g.realm.seed, lg.id, H), id: 'legend', map: lg.map || 'woods', land: {terrain: region === 'frostspine' ? 'peaks' : region === 'cinder' ? 'ash' : region === 'gloamfen' ? 'marsh' : 'farm', region}, level: lv, party, luck: 0, branch,
    grade: Math.max(1, Math.min(8, gradeOfLevel(lv))), night: lg.map === 'fen' && branch === 'stranger', charter: g.charter ? {care: g.charter.care, edicts: (g.charter.edicts || []).slice()} : null,
    foes: branch === 'beast' ? [{kind: REGION_BEAST[region] || 'greyboar', n: 1, at: 'set', name: lg.dyn ? lg.name.replace(/ of .*$/, '') : beastName(lg)}] : [], foeK: 1.8, npcs: [],
    vars: {hero: names[0], legend: lg.name.replace(/^The /, 'the '), site: near ? siteById(near).name : 'the old places', dest: P ? P.name : 'the town'}, title: lg.name.toUpperCase(), sub: `A local legend of ${P ? P.name : 'the place'}`, place};
  const R = stageQuiet(g, o, resolveScene(o).result, HOUR);
  return Object.assign(rec, {o, time: R.time, res: {hp: R.hp, downed: R.downed, lost: R.lost, slain: R.slain, beasts: R.beasts || []}});
}
const beastName = lg => ({'ch-slagking': 'The Slag King', 'rm-wyrm': 'The bog wyrm'})[lg.id] || lg.name;
/* a legend looked into, for one of those who went: what it turned out to be, its small reward once */
function legendDone(g, L, sc, name, H, r){
  const lg = legendById(sc.id, g.realm.seed), P = placeById(sc.place) || {name: pn(sc.place)}, rec = legendRec(L, sc.id) || hearLegend(g, L, lg, sc.place, H), out = {fx: {}, text: '', luck: 0, done: []};
  if (!lg) return null; const res = sc.res || {hp: {}, downed: [], lost: false, slain: 0, beasts: []}, w = sc.res ? woundOf(res, name) : 0; if (w) out.fx.wound = w;
  const site = sc.site && siteById(sc.site), txt = s => s.replace(/\{site\}/g, site ? site.name : 'an old site nearby');
  out.text = txt(lg.text[sc.truth] || lg.text.hoax);
  if (sc.truth === 'hoax') Object.assign(out.fx, {mood: .07, regard: 1, bondAll: .02});
  else if (sc.truth === 'stranger') Object.assign(out.fx, {mood: -.02, xp: .008});
  else Object.assign(out.fx, {mood: .1, xp: .01, regard: 2});
  out.luck = sc.truth === 'true' ? 1 : 0;
  if (!sc.applied){ sc.applied = true; let got = '';
    if (sc.truth === 'true'){
      if (lg.kind === 'curio'){ const c = findCurioId(g, keepsakeOf(lg), sc.place, name, `Found by ${name} looking into ${lg.name.replace(/^The /, 'the ')}`); got = c ? `${c.name} goes in the Company's pack for the archive's cabinet.` : 'The guild keeps the story.'; }
      else if (lg.kind === 'way'){ const wy = site ? addHiddenWay(g, site.id, 'legend:' + lg.id, 'legend') : null; got = wy ? `A hidden way into ${site.name} that only the guild knows: ${wy.name}.` : 'The way it showed leads nowhere the guild can use yet.'; }
      else if (lg.kind === 'relic'){ const free = freeRelics(g, 'road'), Qn = free.length ? offerKind(g, L, sc.place, 'relic', H, r) : null; got = Qn ? `A lead on a relic: the quest "${Qn.name}" (never certain).` : 'The relic it named is in someone\'s hands already.'; if (!Qn) out.fx.book = .5; }
      else if (lg.kind === 'beast'){ const won = res.slain > 0 && !res.lost;
        if (won){ fixMonsters(g); settleMonstersLite(g, res.beasts, t => feed(g, t, {good: true})); fixVault(g); g.trophies.push({site: 'legend:' + lg.id, name: `The head of ${beastName(lg).replace(/^The /, 'the ')}, from a legend of ${P.name}`, grade: Math.max(1, Math.min(8, gradeOfLevel((g.heroes[name] || {}).lv || 1))), day: dayNo(g), named: true, fam: (res.beasts[0] || {}).fam || 'beast'}); out.fx.renown = 1;
          got = 'Its head goes to the hall\'s trophies, and the Bestiary has a new page.'; }
        else got = 'It got away into the dark; but it was real, and the whole Company saw it.';
        if (!won) out.luck = -1; } }
    rec.state = sc.truth; rec.got = got || (sc.truth === 'hoax' ? 'The town laughs, and so does the Company.' : 'Nobody in town will talk about it.'); rec.day = dayNo(g); rec.hero = name;
    const q = L.quests.find(x => x.id === sc.quest); if (q && q.state === 'open'){ q.state = 'done'; q.end = H; L.tally.quests++; }
    feed(g, `${lg.name} (${P.name}): ${sc.truth === 'true' ? 'true!' : sc.truth === 'hoax' ? 'a hoax.' : 'something stranger.'} ${got}`.trim(), sc.truth === 'true' ? {good: true} : {});
    if (got) out.done.push(got); }
  return out;
}
/* the Bestiary from a scene's fallen (as sim/placescenes.js does) */
function settleMonstersLite(g, beasts, fd){ const M = fixMonsters(g), BZ = g.bestiary; if (!BZ || !beasts) return; for (const b of beasts){ const e = BZ.seen[b.key] || (BZ.seen[b.key] = {n: 1, kills: 0}); e.kills++; BZ.kills[b.fam] = (BZ.kills[b.fam] || 0) + 1; const roles = BZ.roles[b.fam] || (BZ.roles[b.fam] = []); if (!roles.includes(b.role)) roles.push(b.role); } }
/* a quest of a given kind offered now in a place (a true legend's lead on a relic) */
export function offerKind(g, L, place, kind, H, r){ const q = Q[kind]; if (!q) return null; const pop = population(place), giver = pop.find(p => q.giver(p.work, p)) || pop[0]; if (!giver) return null;
  const c = questCtx(g, L, place, giver.id, r), steps = q.make(g, c, r); if (steps.some(s2 => s2.k === 'talk' && !personById(s2.npc))) return null;
  const Qn = {id: L.qn++, kind, name: q.name, giver: giver.id, place, steps, step: 0, state: 'open', start: H, until: H + 24*openDays(kind), by: 'steward'};
  const st = steps.find(s2 => s2.site); Qn.terms = {gold: termsGold(g, kind)}; Qn.text = story(g, L, q.line(g), {place: pn(place), site: st ? siteById(st.site).name : 'the old crypt', place2: 'the next town', named: 'a named beast'}, r);
  beat(Qn, H, `${giver.name} asks the guild to follow a legend's lead: ${Qn.text}`);
  L.quests.push(Qn); feed(g, `A quest from a legend of ${pn(place)}: "${q.name}". ${Qn.text}`, {good: true}); return Qn; }
