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
import { rng, hashSeed } from './rng.js';
import { PLACES, placeById, SERVICES, REGIONS } from './world.js';
import { gainXp, xpNeed, powerCap, SITES, siteById, dayNo, HOUR, DAY, gradeOfLevel, roman, NODES, mapReach, rankIndex } from './realm.js';
import { traitsOf, pairKey } from './people.js';
import { gainBook } from './skills.js';
import { addRep, HOUSES } from './houses.js';
import { shiftThreat } from './cult.js';
import { injured } from './hall.js';
import { priceScale, fixTown } from './town.js';
import { makeItem, canUse, score, slotFor, SLOTS } from './items.js';
import { addToStash } from './guild.js';
import { addGems, rollGem, maxTempers } from './forge.js';
import { fixMonsters } from './monsters.js';
import { RELICS, holders, gainRelic } from './relics.js';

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
const POP = new Map();
export function population(placeId){
  if (POP.has(placeId)) return POP.get(placeId);
  const P = placeById(placeId); if (!P){ POP.set(placeId, []); return []; }
  const r = rng(hashSeed('people', placeId)), out = [], used = new Set(), name = byname => {
    for (let k = 0; k < 40; k++){ const n = `${r.pick(FIRST)} ${byname && r() < .35 ? 'the ' + byname : r.pick(FAMILY)}`; if (!used.has(n)){ used.add(n); return n; } }
    let i = 2, n; do n = `${r.pick(FIRST)} ${r.pick(FAMILY)} ${i++}`; while (used.has(n)); used.add(n); return n; };
  const add = (role, work, head) => { const traits = r.shuffle(NPC_TRAITS.slice()).slice(0, 1 + (r() < .5 ? 1 : 0));
    out.push({id: `${placeId}:${out.length}`, name: name(role.replace(/^(apprentice |serving |gate |fencing )/, '')), role, cls: CLS_OF(role) || r.pick(['knight', 'ranger', 'mage', 'cleric']), work, home: r.pick(P.districts), traits, ties: [], head: !!head}); };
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
  const L = g.life || (g.life = {}), D = {v: 1, place: null, since: 0, acts: {}, log: [], quests: [], qn: 1, npcs: {}, places: {}, news: [], lastDay: -1, stays: 0, tally: {gold: 0, invest: 0, xp: 0, items: 0, renown: 0, quests: 0}};
  for (const k in D) if (L[k] === undefined) L[k] = D[k]; return L;
}
const placeRec = (L, id) => L.places[id] || (L.places[id] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1});
const npcRec = (L, id) => L.npcs[id] || (L.npcs[id] = {rel: {}, met: 0});
const hourOf = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0) / HOUR);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const relWord = v => v > .6 ? 'devoted' : v > .3 ? 'warm' : v > .08 ? 'friendly' : v > -.08 ? 'neutral' : v > -.3 ? 'cool' : 'hostile';
function feed(g, text, o){ const R = g.realm; if (!R) return; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
function stayingAt(g){ const T = g.realm && g.realm.trip; return T && T.phase === 'home' && T.place && placeById(T.place) ? T.place : null; }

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
act('sleep', 'sleeping at the inn', 'inn', [6, 8], 'night', {rest: 3}, [[1, {mood: .04, heal: 1, gold: -.3}, '{hero} sleeps soundly at the {inn} in {place}.'], [.3, {mood: -.02, gold: -.3}, '{hero} sleeps badly: {npc2} snores like a saw through the wall.']],
  {say: ['Goodnight.', 'Wake me at dawn.', '*snores*']});
act('meal', 'eating at the inn', 'inn', [1, 2], 'any', {rest: .8, fun: .6}, [[1, {mood: .06, gold: -.3}, '{hero} eats {food} at the {inn}; {npc} keeps the plates coming.'], [.4, {mood: .08, rel: .08}, '{npc} saves {hero} {food} from the bottom of the pot, and won\'t take a penny for it.']],
  {say: ['Smells good.', 'More, please.', 'Best {food} this side of the Grey.']});
act('drink', 'drinking at the tavern', 'tavern', [2, 3], 'night', {fun: 1.2, bond: .4}, [[1, {mood: .1, gold: -.8, bondAll: .03}, '{hero} drinks {drink} with the Company at the {tavern}, and the talk turns to {topic}.'],
  [.4, {mood: .06, gold: -.8, rumour: 1}, '{hero} buys {npc} a {drink}. In return, a tale: {rumour}'], [.15, {mood: -.08, gold: -1.2, wound: 2}, 'Too much {drink}. {hero} picks a fight with a carter and wakes with a split lip.', -1]],
  {say: ['To the guild!', 'Another round!', 'Here\'s to {site}.'], trait: {cheerful: .5, grumpy: -.2}});
act('carouse', 'carousing', 'tavern', [3, 4], 'night', {fun: 1.5}, [[1, {mood: .15, gold: -1.5, renown: 1}, '{hero} dances on a table at the {tavern}; {place} will talk of it for a week.'], [.3, {mood: .05, gold: -2.5}, '{hero} stands the whole {tavern} a round. A costly kind of fame.']],
  {cond: c => c.mood < .5, trait: {cheerful: .6, lazy: .3}, say: ['Music!', 'Who\'s buying?']});
act('bath', 'at the bathhouse', 'bathhouse', [1, 2], 'day', {rest: 1.2, heal: .6}, [[1, {mood: .1, gold: -.6, heal: 1}, '{hero} soaks the road out of their bones at the bathhouse; {npc} works the knots out of a shoulder.']], {say: ['Ahh.', 'Hotter.']});
// the places added with the town rework (28 Oct): the armourer, the spa, the tailor, the bakery, the counting house, the gardens, the churchyard
act('spa', 'at the spa', 'spa', [2, 3], 'day', {rest: 1.5, heal: 1}, [[1, {mood: .12, heal: 1, gold: -.8}, '{hero} spends an afternoon in the hot pools of {place}; {npc} brings cold water and warm towels.'],
  [.3, {mood: .14, bondAll: .03, gold: -.8}, 'The Company soaks together at the spa in {place} and, for once, nobody talks about dungeons.']], {say: ['Bliss.', 'I could stay here.', 'Hotter.']});
act('fitting', 'at the armourer', 'armoury', [2, 3], 'day', {gear: 2}, [[1, {temper: 1, rel: .05}, '{npc} the {role} refits {hero}\'s straps and rivets at the armourer\'s in {place}; it sits better than it has in weeks.'],
  [.3, {temper: 1, rel: .1, mood: .05}, '{npc} takes one look at {hero}\'s kit and tuts, then puts it right properly: "for the guild that cleared {site}".', 1]], {cond: c => c.temperable, say: ['Too tight.', 'Better.']});
act('racks', 'looking over the armourer\'s racks', 'armoury', [1, 2], 'day', {gear: .8, fun: .3}, [[1, {mood: .04}, '{hero} tries on a helm at the armourer\'s in {place} and decides it pinches.'],
  [.4, {mood: .05, rel: .06}, '{npc} shows {hero} a breastplate from the old wars, still dented where the spear went in.']]);
act('tailor', 'at the tailor', 'tailor', [1, 2], 'day', {gear: .5, fame: .5}, [[1, {mood: .06, gold: -.6, rel: .05}, '{npc} lets out {hero}\'s travelling cloak and sews the tears shut.'],
  [.3, {mood: .1, gold: -1, renown: 1}, '{hero} walks out of the tailor\'s in {place} in a new coat; heads turn in {district}.']], {say: ['Not too tight.', 'Is this the fashion?']});
act('bakery', 'at the bakery', 'bakery', [1, 1], 'day', {rest: .4, fun: .4}, [[1, {mood: .05, gold: -.2}, '{hero} buys a warm loaf at the bakery in {place} and eats half of it on the step.'],
  [.3, {mood: .06, rel: .1}, '{npc} slips {hero} a honey cake for the road and waves away the coin.']], {say: ['Still warm!', 'Two, please.']});
act('counting', 'at the counting house', 'bank', [1, 2], 'day', {coin: 1}, [[1, {gold: .4, rel: .03}, '{hero} changes the Company\'s foreign coin at the counting house; {npc} counts it twice and takes a fair cut.'],
  [.25, {gold: .8, rel: .06}, '{npc} at the counting house knows a buyer for the old coins the Company found at {site}.']]);
act('gardens', 'walking in the gardens', 'gardens', [1, 2], 'day', {fun: .8, rest: .5, bond: .3}, [[1, {mood: .08}, '{hero} walks the gardens of {place} among the roses and the fountains.'],
  [.4, {mood: .1, bondAll: .03}, '{hero} and {mate} sit by the fountain in the gardens of {place}, talking of nothing much.'], [.2, {mood: .1, rel: .1}, '{npc} the {role} shows {hero} the old lady\'s rose that blooms out of season.']], {say: ['Peaceful.', 'Smell that.']});
act('graves', 'at the churchyard', 'cemetery', [1, 1], 'any', {faith: 1}, [[1, {mood: .04}, '{hero} stands a while in the churchyard of {place}, remembering the guild\'s dead.'],
  [.3, {mood: .03, rel: .06}, '{npc} the {role} tells {hero} who lies under each stone, and how most of them died.']], {say: ['Rest well.']});
// town events (one a day at most in each place, see TOWN_EVENTS): the Company joins in while it is there
act('tourney', 'in the tournament', 'arena', [3, 4], 'day', {fame: 1.5, train: .8}, [[1, {xp: .01, gold: 6, renown: 5, mood: .15}, 'LUCKY! {hero} wins the tournament at the arena of {place}; a laurel and a purse, and the crowd chants the guild\'s name.', 1],
  [1.2, {xp: .005, mood: -.04, renown: 1}, '{hero} is unhorsed in the second round of the tournament at {place}, and walks off to cheers all the same.'], [.25, {xp: .004, wound: 6, mood: -.06}, '{hero} takes a lance in the ribs at the tournament in {place}: bruised, nothing broken.']], {event: 'tourney', cond: c => !c.hurt, say: ['For the guild!', 'Lower your lance!']});
act('marketday', 'at the market day', 'market', [2, 3], 'day', {coin: 1, fun: .8}, [[1, {gold: -.5, mood: .07, item: 'trinket'}, '{hero} works through market day in {place} and comes back with {ware} at half the usual price.'],
  [.4, {mood: .08, rel: .08}, '{hero} spends market day helping {npc} at a stall in {district}, and is paid in pies.']], {event: 'market', say: ['How much?', 'Two for one!']});
act('firefight', 'fighting the fire', null, [2, 3], 'any', {fame: 1, faith: .8}, [[1, {regard: 4, renown: 2, mood: .05, xp: .003}, '{hero} joins the bucket line when {district} catches fire; by dawn the flames are out and the street knows the guild.'],
  [.35, {regard: 7, renown: 3, mood: .06, wound: 4}, 'LUCKY! {hero} carries a child out of a burning house in {district}, singed but whole. {place} will not forget it.', 1]], {event: 'fire', cond: c => !c.hurt, say: ['More water!', 'Get back!']});
act('tend', 'tending the fevered', 'temple', [3, 4], 'any', {faith: 1.5, heal: .3}, [[1, {regard: 3, xp: .004, mood: .03}, '{hero} helps {npc} tend the fevered at the temple of {place}; three are on their feet by evening.'],
  [.3, {regard: 5, mood: .08, rel: .12}, '{npc} thanks {hero} by name when the fever breaks in {place}. The temple lights a candle for the guild.']], {event: 'fever', cls: {cleric: 2}, say: ['Drink this.', 'Rest now.']});
act('procession', 'watching the procession', null, [1, 2], 'day', {fame: .8, fun: .6}, [[1, {rep: 4, mood: .05}, '{hero} watches {house}\'s procession pass through {district}; the herald nods to the guild\'s colours.'],
  [.3, {rep: 8, mood: .08, renown: 1}, 'A knight of {house} rides out of the procession to clasp {hero}\'s hand; the street sees it.']], {event: 'procession'});
act('preacher', 'shouting down the Cult preacher', null, [1, 2], 'day', {faith: 1, fame: .6}, [[1, {cult: -1, regard: 2, mood: .04}, '{hero} shouts down the Cult preacher in {district} until the crowd drifts away.'],
  [.3, {cult: -2, regard: 3, renown: 1}, 'LUCKY! {hero} follows the Cult preacher out of {place} and finds his meeting place; the watch does the rest.', 1]], {event: 'preacher', cond: c => !c.hurt});
act('stroll', 'walking the streets', null, [1, 2], 'day', {fun: .6, lore: .3}, [[1, {mood: .05}, '{hero} walks {district}, watching {view}.'], [.3, {mood: .04, rumour: 1}, '{hero} overhears two {folk}s in {district}: {rumour}'], [.2, {mood: .06, item: 'trinket', gold: -.5}, '{hero} buys {ware} from a barrow in {district}.']],
  {say: ['Busy today.', 'Look at that.', 'Fine town.']});
act('sightsee', 'seeing the sights', null, [2, 3], 'day', {lore: .7, fun: .5}, [[1, {mood: .08, xp: .002}, '{hero} sees the sights of {place} with {npc} as guide: {sight}.']], {cond: c => c.P.size >= 3, trait: {curious: .8}, say: ['So that\'s the {sight}!']});
// food for the soul
act('pray', 'praying at the temple', 'temple', [1, 2], 'any', {faith: 2, heal: .5}, [[1, {mood: .08, heal: 1}, '{hero} prays at the temple of {place}. {npc} lights a candle for the Company.'], [.3, {mood: .12, regard: 1}, '{hero} kneels beside {npc} for the evening office; the town sees the guild at its prayers.']],
  {cls: {cleric: 1}, trait: {pious: 1.5, superstitious: .6}, say: ['Light keep us.', 'For the fallen.']});
act('confess', 'at confession', 'temple', [1, 1], 'day', {faith: 1, fun: -.2}, [[1, {mood: .1}, '{hero} confesses to {npc} what happened at {site}. It helps more than {hero} thought it would.']], {cond: c => c.mood < 0, trait: {pious: 1}});
act('almsgiving', 'giving alms', 'poorhouse', [1, 2], 'day', {faith: .8, fame: .4}, [[1, {mood: .1, gold: -1, regard: 2, rel: .1}, '{hero} gives alms at the poorhouse; {npc} blesses the guild\'s name.']], {cond: c => c.gold > 20, trait: {pious: 1, greedy: -1.5}});
act('blessing', 'seeking a blessing', 'shrine', [1, 1], 'day', {faith: 1.2, heal: .4}, [[1, {mood: .08, heal: 1}, 'The hermit at the shrine blesses {hero}\'s blade and mutters about {topic}.'], [.2, {mood: .05, rumour: 1}, 'The hermit at the shrine has seen things on the road: {rumour}']], {say: ['Bless this steel.']});
act('heal', 'having wounds dressed', 'temple', [2, 3], 'any', {heal: 3}, [[1, {heal: 4, mood: .04, gold: -1}, '{npc} cleans and dresses {hero}\'s wounds at the temple.']], {cond: c => c.hurt, say: ['Careful with that.', 'Ow.']});
act('physic', 'buying physic', 'apothecary', [1, 1], 'day', {heal: 2, gear: .3}, [[1, {heal: 2, gold: -1, draughts: 1}, '{hero} buys salve and a draught from {npc} the {role}.'], [.3, {heal: 3, gold: -1, draughts: 2, rel: .05}, '{npc} mixes {hero} something strong for the road, and throws in a second flask.', 1]],
  {say: ['What\'s in it?']});
// coin and luck
act('dice', 'gambling', 'tavern', [1, 2], 'night', {coin: 1.2, fun: .8}, [[1, {gold: 3, mood: .08}, 'LUCKY! {hero} wins at {game} against {npc}. Three draughts\' worth.', 1], [1.15, {gold: -3, mood: -.06}, '{hero} loses at {game} to {npc} and swears {oath} it was crooked.', -1], [.3, {gold: 8, mood: .15, rel: -.1}, 'A run of luck nobody believes: {hero} takes {npc} for a small fortune at {game}.', 1]],
  {trait: {greedy: 1.2, cautious: -1}, say: ['Double or nothing.', 'Roll!']});
act('oddjob', 'doing odd jobs', 'market', [2, 4], 'day', {coin: 1.5, train: .2}, [[1, {gold: 2.5, mood: -.02, regard: 1}, '{hero} hauls crates for {npc} the {role} all morning. Honest coin.'], [.4, {gold: 3, rel: .1}, '{hero} mends {npc}\'s stall roof and is paid in coin and gossip.']],
  {trait: {strong: .5, lazy: -1, greedy: .6}, say: ['Where d\'you want it?']});
act('bounty', 'collecting a small bounty', 'barracks', [2, 3], 'day', {coin: 1.2, fame: 1, train: .3}, [[1, {gold: 4, xp: .003, renown: 1}, '{hero} brings in a cutpurse for {npc} the {role}: a small bounty.'], [.3, {gold: 2, wound: 3, xp: .004}, 'The cutpurse had friends. {hero} brings him in anyway, bruised.', -1]],
  {cls: {knight: .5, ranger: .5}, trait: {brave: .6}});
act('haggle', 'haggling at the market', 'market', [1, 2], 'day', {coin: .8, gear: .6}, [[1, {gold: 1.5, rel: -.03}, '{hero} sells odds and ends to {npc} and haggles {npc} up a third.', 1], [.8, {gold: .5}, '{hero} haggles with {npc} over a sack of old buckles and gets about what they were worth.'], [.5, {gold: -1, mood: -.03}, '{npc} the {role} talks rings round {hero}.', -1]],
  {trait: {greedy: .8}, say: ['That\'s robbery.', 'Final offer.']});
act('arena', 'fighting in the arena', 'arena', [2, 3], 'day', {fame: 1.5, coin: 1.1, train: .6}, [[1, {xp: .008, gold: 5, renown: 3, mood: .1}, 'LUCKY! {hero} wins three bouts in the arena of {place}; the crowd chants the guild\'s name.', 1], [1, {xp: .006, gold: -1, wound: 4, mood: -.05}, '{hero} loses to {npc} the {role} in the arena, and limps off to cheers anyway.', -1], [.6, {xp: .007, gold: 2, renown: 1}, '{hero} fights {npc} to a draw. The bookmakers are furious.']],
  {cls: {knight: .6, ranger: .3}, trait: {glory: 1.5, brave: .6, cautious: -1}, cond: c => !c.hurt, who: /fighter|master/, say: ['Come on then!', 'For the guild!']});
act('duel', 'duelling a rival', 'arena', [1, 2], 'day', {fame: 1.2}, [[1, {xp: .006, renown: 4, mood: .12}, '{hero} duels a hero of {rival} before the crowd, and wins clean.', 1], [.9, {xp: .005, renown: -1, mood: -.1, wound: 3}, '{hero} loses a duel to a hero of {rival}. They\'ll not hear the end of it.', -1]],
  {cond: c => c.rival, trait: {glory: 1.2, proud: .5}});
act('wager', 'betting on the fights', 'arena', [2, 3], 'day', {coin: .8, fun: .9}, [[1, {gold: 3, mood: .08}, '{hero} backs the underdog with {npc} the {role}, and the underdog wins.', 1], [1.2, {gold: -2.5, mood: -.04}, '{hero}\'s fighter goes down in the first round.', -1]], {trait: {greedy: .8}});
// gear and craft
act('temper', 'with the smith', 'smithy', [3, 5], 'day', {gear: 2}, [[1, {temper: 1, rel: .05}, '{npc} the {role} hones {hero}\'s {item} at the forge in {place}.'], [.25, {temper: 1, rel: .12, mood: .05}, '{npc} works {hero}\'s {item} by hand and won\'t take full price: "for the guild that cleared {site}".', 1]],
  {cond: c => c.temperable, say: ['Mind the edge.', 'How long?']});
act('masterwork', 'at the great forge', 'forge', [4, 6], 'day', {gear: 2.5}, [[1, {temper: 1, xp: .002}, 'At the great forge of {place}, {npc} the {role} folds new steel into {hero}\'s {item}.'], [.3, {temper: 1, gem: .5}, 'The great forge works {hero}\'s {item}, and {npc} finds a stone in the slag worth setting.', 1]], {cond: c => c.temperable});
act('browse', 'browsing the armourers', 'market', [1, 2], 'day', {gear: 1.2}, [[1, {item: 'gear'}, '{hero} finds {itemname} on {npc}\'s stall and the Steward will judge if it\'s worth keeping.'], [1, {mood: -.02}, '{hero} looks over every blade in the market and finds nothing better than what they have.']],
  {cond: c => c.gold > 40, trait: {curious: .5}});
act('jeweller', 'at the jeweller\'s', 'jeweller', [1, 2], 'day', {gear: 1, coin: .3}, [[1, {gem: 1, gold: -3}, '{npc} the {role} sells {hero} a cut stone for the guild\'s sockets.'], [.4, {gold: 2}, '{hero} has a ring valued; {npc} buys a loose stone off the guild.']], {cond: c => c.gold > 60});
act('whetstone', 'mending kit', 'stables', [1, 2], 'day', {gear: .6, rest: .3}, [[1, {mood: .03}, '{hero} oils harness and mends straps at the stables with {npc}.']]);
// learning and training
act('drill', 'drilling at the hall of arms', 'arms', [2, 4], 'day', {train: 2, fame: .2}, [[1, {xp: .008, mood: .02}, '{npc} the {role} drills {hero} until the sun is low.'], [.3, {xp: .012, rel: .1}, '{npc} shows {hero} an old guard from the border wars. It will save a life one day.', 1], [.2, {xp: .006, wound: 2}, '{hero} takes a practice blade to the ribs. {npc} says it was a lesson.', -1]],
  {cls: {knight: .5}, trait: {lazy: -1, strong: .4}, cond: c => !c.hurt, say: ['Again.', 'Show me that again.']});
act('butts', 'at the butts', 'arms', [2, 3], 'day', {train: 1.5}, [[1, {xp: .007}, '{hero} shoots at the butts behind the hall of arms until their fingers are raw.'], [.3, {xp: .009, gold: 2}, '{hero} wins a shooting match at the butts and a purse with it.', 1]], {cls: {ranger: 1.2}, trait: {lazy: -.8}});
act('spar', 'sparring with the Company', null, [1, 2], 'day', {train: 1.2, bond: .8}, [[1, {xp: .005, bond: .05}, '{hero} and {mate} spar in {district} as a crowd gathers.'], [.3, {xp: .006, bond: .08, mood: .05}, '{mate} lands one on {hero}; they laugh about it all evening.']],
  {cond: c => c.mate, trait: {loyal: .5}});
act('study', 'reading at the library', 'library', [3, 5], 'day', {lore: 2, train: .5}, [[1, {xp: .006, mood: .03}, '{hero} reads the old chronicles in the library of {place} with {npc} turning the pages.'], [.25, {xp: .006, book: .25}, '{npc} the {role} finds {hero} a rare treatise in the stacks.', 1], [.3, {xp: .004, rumour: 1}, 'In a margin, {hero} finds a note: {rumour}']],
  {cls: {mage: 1}, trait: {bookish: 1.5, curious: .6, lazy: -.3}, say: ['Fascinating.', 'Hm.']});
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
act('song', 'singing with the bard', 'stage', [1, 2], 'night', {fun: 1.2}, [[1, {mood: .12, bondAll: .02}, '{hero} sings {song} with {npc} the {role}; the whole house joins the chorus.'], [.3, {mood: .1, renown: 1}, '{npc} makes a new verse about the guild for {song}.', 1]], {trait: {cheerful: .8}});
act('play', 'at the players\' stage', 'stage', [2, 3], 'night', {fun: 1.4}, [[1, {mood: .1, gold: -.5}, '{hero} watches the players do "The Fall of the Ashgate". {npc} plays a very fat Oswin.']]);
act('noble', 'calling at a manor', 'manor', [2, 3], 'day', {fame: 1, coin: .3}, [[1, {rep: 6, regard: 1}, '{hero} calls on {npc} the {role} of {house} at the manor, and talks of {topic} over wine.'], [.3, {rep: 12, quest: 1}, '{npc} of {house} has work for the guild.', 1], [.3, {rep: -3}, '{npc} keeps {hero} waiting an hour and then talks only of hunting.', -1]],
  {cond: c => c.P.services.includes('manor'), trait: {glory: .5, proud: .5, grumpy: -.5}, say: ['My lady.', 'My lord.']});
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
act('boat', 'out on the water', 'docks', [2, 3], 'day', {fun: .8, lore: .4}, [[1, {mood: .08, rumour: 1}, '{npc} rows {hero} out past the reeds; the boatman knows every drowned stone: {rumour}']], {cond: c => c.P.kind === 'stilt' || c.P.kind === 'port'});
act('smugglers', 'with smugglers', 'docks', [2, 3], 'night', {coin: 1.4}, [[1, {gold: 5, regard: -2, mood: .05}, '{hero} helps {npc} land a boat with no lights. No questions, good pay.', 1], [.6, {gold: -2, wound: 3, regard: -2}, 'The watch catches {hero} with {npc}\'s smugglers; it costs a fine and a bruise.', -1]],
  {cond: c => c.P.kind === 'port', trait: {greedy: 1.2, pious: -1.5, loyal: -.5}});
act('race', 'at the horse races', 'stables', [2, 3], 'day', {fun: 1, coin: .6}, [[1, {gold: 2.5, mood: .1}, '{hero} backs a grey mare at the races; {npc} the {role} said she would win, and she does.', 1], [1.1, {gold: -2, mood: -.03}, 'The horse {hero} backs throws its rider at the first fence.', -1]], {cond: c => c.P.size >= 3});
act('tattoo', 'getting a tattoo', 'docks', [2, 2], 'night', {fame: .6, fun: .6}, [[1, {mood: .08, gold: -1.5}, 'A sailor needles the guild\'s quill into {hero}\'s arm. It mostly looks like a quill.']], {trait: {glory: .8, cheerful: .4, cautious: -1}});
act('cook', 'cooking for the Company', 'inn', [2, 2], 'night', {bond: 1.2}, [[1, {bondAll: .05, mood: .06, gold: -.5}, '{hero} takes over the {inn}\'s kitchen and cooks {food} for the Company. {npc} pretends not to mind.'], [.3, {bondAll: -.02, mood: -.04}, '{hero} cooks {food} for the Company. Nobody finishes it.', -1]], {trait: {cheerful: .7, loyal: .4}});
act('vigil', 'keeping vigil', 'temple', [3, 4], 'night', {faith: 1.5}, [[1, {mood: .1, xp: .002}, '{hero} keeps a night vigil at the temple of {place} for those lost at {site}.']], {trait: {pious: 1.2, superstitious: .5}, cond: c => c.mood < .3});
act('bonfire', 'at a bonfire', null, [2, 3], 'night', {fun: 1.2, bond: .5}, [[1, {mood: .1, bondAll: .02}, '{hero} sits at a bonfire in {district} with {npc} and a dozen strangers, singing {song}.']], {cond: c => c.P.size <= 2});
// quest work (chosen only when a quest needs it)
act('quest', 'on a quest', null, [2, 3], 'day', {quest: 4}, [[1, {questStep: 1}, '{questline}']], {cond: c => c.questHere});
act('search', 'searching the town', null, [2, 4], 'any', {quest: 4}, [[1, {questStep: 1}, '{questline}']], {cond: c => c.searchHere});
// festivals (only on the days the people hold one)
act('festival', 'at the festival', null, [2, 4], 'any', {fun: 2}, [[1, {mood: .2, gold: -1, bondAll: .03, regard: 1}, '{place} is holding {fest}: {hero} dances, eats {food} and loses a hat.']], {cond: c => c.fest});
export const ACTIVITIES = A;

/* ------------------------------------------------------------------ the quests
   steps: talk (a person, here or in another place), visit (a place), clear (a dungeon), slay (a named monster), have
   (materials), search (in a place). Rewards are modest; the relic lead can end in a relic, never for certain. */
const Q = {
  apprentice: {name: 'The Missing Apprentice', giver: s => s === 'smithy' || s === 'forge', make: (g, c, r) => [{k: 'clear', site: c.near(r)}, {k: 'talk', npc: c.giver}],
    reward: {temper: 1, gold: 5, rel: .3}, line: g => 'The apprentice ran off to {site} on a dare.'},
  letter: {name: 'A Letter to Deliver', giver: () => true, make: (g, c, r) => [{k: 'visit', place: c.other(r)}], reward: {gold: 6, regard: 4, rel: .2}, line: () => 'A sealed letter for someone in {place2}.'},
  graves: {name: 'The Grave-Robbers', giver: s => s === 'temple' || s === 'shrine', make: (g, c, r) => [{k: 'clear', site: c.near(r)}], reward: {rep: 25, renown: 4, rel: .2}, line: () => 'Bodies taken from the churchyard, carried off towards {site}.'},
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
  wager: {name: 'A Rival\'s Wager', giver: s => s === 'guild' || s === 'arena', make: (g, c, r) => [{k: 'clear', site: c.near(r)}], reward: {renown: 6, gold: 6}, line: () => 'A rival guild bets the Company cannot clear {site} within the week.'}
};
export const QUESTS = Q;

/* ------------------------------------------------------------------ one hour of life */
const NIGHT = h => h >= 21 || h < 6;
function needs(g, h, name, L, place, H, r){
  const tr = traitsOf(h), hurt = injured(g, h), m = h.mood || 0, ps = priceScale(g), U = Math.max(2, Math.round(25*ps));
  const best = SLOTS.map(s => h.gear && h.gear[s]).filter(Boolean), weak = best.length ? Math.min(...best.map(it => it.power)) / Math.max(1, powerCap(h.lv || 1)) : .5;
  return {rest: NIGHT(H % 24) ? 3 : .3, fun: clamp(.35 - m, 0, 1.2), coin: clamp(1 - g.gold / (U*60), 0, 1) + (tr.includes('greedy') ? .4 : 0), gear: clamp(.95 - weak, 0, .8)*2,
    faith: (tr.includes('pious') ? .6 : .1) + (h.cls === 'cleric' ? .3 : 0), fame: (tr.includes('glory') ? .7 : .2), lore: (tr.includes('bookish') || tr.includes('curious') ? .6 : .15) + (h.cls === 'mage' ? .3 : 0),
    bond: (tr.includes('loyal') || tr.includes('cheerful') ? .5 : .2), train: tr.includes('lazy') ? .1 : .5, heal: hurt ? 2 : 0, quest: 1};
}
function ctxFor(g, L, name, h, place, H){
  const P = placeById(place), T = g.realm.trip, party = (T && T.party) || [], mates = party.filter(n => n !== name && g.heroes[n]);
  const tr = traitsOf(h), FT = fixTown(g), rec = placeRec(L, place);
  // a town smith hones a piece once, the great forge of Cinderhold twice; deeper work is the guild forge's
  const depth = P.services.includes('forge') ? 2 : 1, temperable = SLOTS.some(s => { const it = h.gear && h.gear[s]; return it && (it.temper || 0) < Math.min(depth, maxTempers(g, it)) && Math.round(it.power*1.05) <= powerCap(h.lv || 1); });
  const rival = g.realm.rivals && g.realm.rivals.list && g.realm.rivals.list.filter(q => q.alive).length ? true : false;
  const qs = L.quests.filter(q => q.state === 'open'), step = q => q.steps[q.step];
  return {P, place, mood: h.mood || 0, gold: g.gold, greedy: tr.includes('greedy'), hurt: injured(g, h), temperable, mate: mates.length ? mates : null, rival,
    regard: rec.regard, fest: rec.fest >= H, event: rec.event && rec.event.until > H ? rec.event.k : null, cult: (g.realm.cult && g.realm.cult.threat) || 0, draughts: FT.draughts || 0, recruitRoom: (g.recruits || []).length < 6,
    questHere: qs.some(q => step(q) && step(q).k === 'talk' && personById(step(q).npc) && step(q).npc.startsWith(place + ':')), searchHere: qs.some(q => step(q) && step(q).k === 'search' && step(q).place === place)};
}
/* choose what a hero does next: every activity the place allows, scored by need and character, then a seeded pick
   among the best (so the same hour always plays the same) */
function choose(g, L, name, h, place, H, r){
  const ctx = ctxFor(g, L, name, h, place, H), N = needs(g, h, name, L, place, H, r), tr = traitsOf(h), hr = H % 24, night = NIGHT(hr), P = ctx.P;
  const recent = (L.acts[name] && L.acts[name].recent) || [];
  const cands = [];
  for (const a of A){
    if (a.at && !P.services.includes(a.at)) continue;
    if (a.when === 'night' && !night) continue; if (a.when === 'day' && night && a.id !== 'heal') continue;
    if (a.event && ctx.event !== a.event) continue;
    if (a.cond && !a.cond(ctx)) continue;
    let s = a.event ? 2.5 : .2; for (const k in a.need) s += (N[k] || 0)*a.need[k];
    if (a.trait) for (const t in a.trait) if (tr.includes(t)) s += a.trait[t];
    if (a.cls && a.cls[h.cls]) s += a.cls[h.cls];
    if (recent.includes(a.id)) s *= .35;
    if (a.id === 'sleep' && hr >= 6 && hr < 21) s = 0;
    if (s > 0) cands.push([a, s]); }
  cands.sort((x, y) => y[1] - x[1]); const top = cands.slice(0, 6).map(([a, s]) => [a, s*s]);
  return top.length ? r.weighted(top) : A.find(a => a.id === 'stroll');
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
  const P = placeById(place), [px, py] = NODES[P.node] || [0, 0], R = g.realm, reach = mapReach(g), ri = rankIndex(R.rank);
  const ok = SITES.filter(s => !s.gone && R.sites[s.id] && R.sites[s.id].state === 'charted' && s.grade <= Math.min(reach, ri + 1) && (!terrains || terrains.includes(s.terrain)));
  const pool = (ok.length ? ok : SITES.filter(s => s.grade === 1 && !s.dyn)).map(s => [s, Math.hypot(s.x - px, s.y - py)]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  return pool.length ? r.pick(pool)[0] : SITES[0];
}
function rumourText(g, L, place, r){
  const R = g.realm, kinds = [];
  const unknown = SITES.filter(s => !s.gone && (!R.sites[s.id] || R.sites[s.id].state === 'rumour'));
  if (unknown.length) kinds.push(() => { const s = r.pick(unknown); if (!R.sites[s.id] && s.grade <= rankIndex(R.rank) + 3) R.sites[s.id] = {state: 'rumour', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
    return `there's a place called ${s.name} in ${REGIONS[regionOfSite(s)].name}. ${s.blurb}`; });
  const grown = SITES.filter(s => !s.gone && R.sites[s.id] && R.sites[s.id].grown);
  if (grown.length) kinds.push(() => { const s = r.pick(grown); return `${s.name} has grown bolder since nobody went; it's level ${s.level + R.sites[s.id].grown} now.`; });
  const named = ((g.monsters && g.monsters.named) || []).filter(n => !n.slain);
  if (named.length) kinds.push(() => { const n = r.pick(named); return `${n.base || n.title} has been seen again. People say it remembers the guild.`; });
  const rv = R.rivals && R.rivals.list && R.rivals.list.filter(q => q.alive);
  if (rv && rv.length) kinds.push(() => { const q = r.pick(rv); return `${q.name} are hiring, and their leader ${q.leader || 'has a temper'}.`; });
  kinds.push(() => `the road to ${r.pick(PLACES.filter(p => p.id !== place)).name} is ${r.pick(['flooded at the ford', 'watched by bandits', 'safe this month', 'full of pilgrims'])}.`);
  kinds.push(() => `the Ashen Cult ${((R.cult && R.cult.threat) || 0) > 50 ? 'grows bolder every week' : 'is quiet, for now'}.`);
  return r.pick(kinds)();
}
const regionOfSite = s => { let best = 'vellmarch', d = 1e9; for (const [k, Rg] of Object.entries(REGIONS)){ const dd = Math.hypot(s.x - Rg.at[0], s.y - Rg.at[1]); if (dd < d){ d = dd; best = k; } } return best; };
const houseFor = h => { const gr = gradeOfLevel(h.lv || 1); return Object.keys(HOUSES).find(k => HOUSES[k].band.includes(gr)) || 'varrow'; };
const SIGHTS = {capital: ['the castle on its hill', 'the great arena', 'the Kingsroad gate', 'the cathedral\'s rose window', 'the guild row'], port: ['the lighthouse', 'the ships of the far islands', 'the smugglers\' steps', 'the fish market at dawn'],
  mining: ['the great forge', 'the slag hills', 'the mine head at shift change', 'the assay house'], hold: ['the keep on the pass', 'the frozen falls', 'the longhouse rafters'], stilt: ['the boardwalks at dusk', 'the drowned bell tower', 'the eel weirs'],
  town: ['the river quay', 'the old bridge', 'the square on market day'], village: ['the mill', 'the green']};
const CHORE = ['mend a fence', 'carry water up from the well', 'patch a roof', 'find a lost goat', 'dig a ditch', 'stack firewood', 'unload a cart', 'chase a fox from the hens'];
const FEST = ['the Lantern Night', 'a saint\'s day fair', 'the Harvest Home', 'a wedding feast', 'the Founders\' Day', 'a midsummer bonfire'];

/* the outcome of an activity: apply its effects, write its story */
function finish(g, L, name, a, H){
  const h = g.heroes[name]; if (!h) return;
  const place = a.place, P = placeById(place), r = rng(hashSeed('lifeout', g.realm.seed, H, name, a.id)), tpl = A.find(x => x.id === a.id); if (!tpl) return;
  const [w, fx, text, luck] = r.weighted(tpl.out.map(o => [o, o[0]])), U = Math.max(2, Math.round(25*priceScale(g))), npc = personById(a.npc), T = g.realm.trip;
  const mates = ((T && T.party) || []).filter(n => n !== name && g.heroes[n]), mate = mates.length ? pick(r, mates) : 'a stranger';
  const v = {hero: name, place: P.name, npc: npc ? npc.name : 'a stranger', role: npc ? npc.role : 'local', npc2: personById(pick(r, population(place)).id).name, mate,
    inn: r.pick(['inn', 'common room']), tavern: r.pick(['tavern', 'taproom', 'alehouse']), district: districtName(pick(r, P.districts)), folk: pick(r, FOLK[P.kind] || FOLK.town),
    site: siteNear(g, place, r).name, sight: pick(r, SIGHTS[P.kind] || SIGHTS.town), chore: pick(r, CHORE), fest: placeRec(L, place).festName || pick(r, FEST),
    house: HOUSES[houseFor(h)].name, rival: ((g.realm.rivals && g.realm.rivals.list.filter(q => q.alive)) || []).map(q => q.name)[0] || 'a rival guild', cls: pick(r, ['knight', 'ranger', 'mage', 'cleric'])};
  const done = [];
  // effects
  if (fx.mood) h.mood = clamp((h.mood || 0) + fx.mood, -1, 1);
  if (fx.xp){ const xp = Math.round(xpNeed(h.lv || 1) * fx.xp); const up = gainXp(h, name, xp); L.tally.xp += xp; if (up) done.push(`${name} reaches level ${h.lv}!`); }
  if (fx.gold){ const d = Math.round(fx.gold * U * (fx.gold < 0 ? placeRec(L, place).price : 1)); const paid = fx.gold < 0 ? -Math.min(g.gold, -d) : d; g.gold += paid; L.tally.gold += paid; }
  const DBG = globalThis.__LIFE_DEBUG, g0 = g.gold;      // what things cost follows the place's prices this week
  if (fx.renown){ const n = Math.max(1, Math.round(fx.renown * Math.max(1, gradeOfLevel(h.lv || 1)/2))); g.realm.renown = (g.realm.renown || 0) + n; L.tally.renown += n; }
  if (fx.rep) addRep(g, houseFor(h), fx.rep, 'life');
  if (fx.regard){ const rec = placeRec(L, place); rec.regard = clamp(rec.regard + fx.regard, -50, 100); }
  if (fx.bond && mate !== 'a stranger'){ const k = pairKey(name, mate); g.bonds[k] = clamp((g.bonds[k] || 0) + fx.bond, -1, 1); }
  if (fx.bondAll) for (const m of mates){ const k = pairKey(name, m); g.bonds[k] = clamp((g.bonds[k] || 0) + fx.bondAll, -1, 1); }
  if (fx.rel && npc){ const N0 = npcRec(L, npc.id); N0.rel[name] = clamp((N0.rel[name] || 0) + fx.rel, -1, 1); N0.met = N0.met || H; N0.last = H; }
  else if (npc){ const N0 = npcRec(L, npc.id); N0.met = N0.met || H; N0.last = H; N0.rel[name] = N0.rel[name] || 0; }
  if (fx.heal && h.injuredUntil && h.injuredUntil > g.clock) h.injuredUntil = Math.max(g.clock, h.injuredUntil - fx.heal*HOUR);
  if (fx.wound) h.injuredUntil = Math.max(h.injuredUntil || 0, (g.clock || 0) + fx.wound*HOUR);
  if (fx.draughts){ const FT = fixTown(g); FT.draughts = Math.min(8, (FT.draughts || 0) + fx.draughts); }
  if (fx.cult) shiftThreat(g, fx.cult, 'life');
  if (fx.temper){ const depth = P.services.includes('forge') ? 2 : 1, it = SLOTS.map(s => h.gear && h.gear[s]).filter(it => it && (it.temper || 0) < Math.min(depth, maxTempers(g, it)) && Math.round(it.power*1.05) <= powerCap(h.lv || 1)).sort((x, y) => y.power - x.power)[0];
    if (it){ const cost = Math.round(U*2.5); if (g.gold >= cost){ g.gold -= cost; L.tally.gold -= cost; L.tally.invest = (L.tally.invest || 0) + cost; it.power = Math.min(powerCap(h.lv || 1), Math.round(it.power*1.05)); it.temper = (it.temper || 0) + 1; v.item = it.name; done.push(`Power ${it.power} now (tempered ${it.temper} of ${maxTempers(g, it)}).`); } else v.item = it.name; }
    else v.item = 'blade'; }
  if (!v.item) v.item = (h.gear && h.gear.weapon && h.gear.weapon.name) || 'blade';
  if (fx.gem && r() < fx.gem){ const q = rollGem(r, gradeOfLevel(h.lv || 1)); addGems(g, [q]); if (fx.gem < 1) done.push('A gem for the guild\'s sockets.'); }
  if (fx.book && r() < fx.book){ const b = gainBook(g, r, `From ${v.npc} in ${P.name}`, h.cls); if (b) done.push(''); }
  if (fx.item === 'gear' && g.gold > U*30){ const slot = SLOTS.filter(s => s !== 'ring2').sort((x, y) => ((h.gear[x] || {}).power || 0) - ((h.gear[y] || {}).power || 0))[0];
    const rar = r.weighted([['unc', 6], ['rar', 3], ['epi', .4]]), it = makeItem(r, h.lv || 1, 0, rar, {slot}), cost = Math.round(U * ({unc: 4, rar: 9, epi: 18})[rar]);
    if (canUse(h.cls, it, h.lv || 1) && score(it, h.cls) > score(h.gear[slotFor(h, it)], h.cls) && g.gold >= cost){ g.gold -= cost; L.tally.gold -= cost; L.tally.invest = (L.tally.invest || 0) + cost; addToStash(g, it); L.tally.items++; v.itemname = it.name; done.push(`${name} buys the ${it.name} for ${cost} gold.`); }
    else v.itemname = it.name.toLowerCase().replace(/^(an?|the) /, ''); }
  if (fx.item === 'trinket'){ v.ware = pick(r, W.ware); }
  if (fx.recruit){ const R0 = g.recruits || (g.recruits = []); if (R0.length < 6){ const cls = v.cls, lv = Math.max(1, (h.lv || 1) - r.int(4, 12)); const nm = `${pick(r, FIRST)} ${pick(r, FAMILY)}`; if (!g.heroes[nm] && !R0.some(p => p.name === nm)){ R0.push({name: nm, cls, traits: [pick(r, Object.keys({brave: 1, cautious: 1, curious: 1, loyal: 1, strong: 1, cheerful: 1}))], acumen: Math.round((.45 + r()*.3)*100)/100, lv, fee: Math.round(U*(6 + lv/2))}); done.push(`${nm}, a ${cls}, will come to the hall to join.`); } } }
  if (fx.rumour) v.rumour = rumourText(g, L, place, r);
  if (fx.quest) offerQuest(g, L, place, a.npc, H, r, v);
  if (fx.questStep) v.questline = questStep(g, L, place, name, H, r) || `${name} asks around ${P.name}, without luck.`;
  if (DBG){ DBG[a.id] = DBG[a.id] || {n: 0, gold: 0}; DBG[a.id].n++; DBG[a.id].gold += (fx.gold ? Math.round(fx.gold * U * (fx.gold < 0 ? placeRec(L, place).price : 1)) : 0) + (g.gold - g0); }
  const line = story(g, L, text, v, r);
  log(L, H, place, line + (done.filter(Boolean).length ? ' ' + done.filter(Boolean).join(' ') : ''), luck, tpl.at, name);
}
function log(L, H, place, text, luck, svc, who){ L.log.push(Object.assign({h: H, place, text, luck: luck || 0}, svc ? {svc} : {}, who ? {who} : {})); if (L.log.length > 80) L.log.splice(0, L.log.length - 80); }

/* ------------------------------------------------------------------ quests */
function questCtx(g, L, place, giverId, r){
  const P = placeById(place), giverP = personById(giverId);
  return {placeId: place, giver: giverId, giverP,
    near: (rr, ter) => siteNear(g, place, rr, ter).id,
    deep: rr => { const pool = SITES.filter(s => !s.gone && s.grade >= 4 && g.realm.sites[s.id] && g.realm.sites[s.id].state === 'charted'); return (pool.length ? rr.pick(pool) : siteNear(g, place, rr)).id; },
    other: rr => rr.pick(PLACES.filter(p => p.id !== place && p.kind !== 'village').concat(PLACES.filter(p => p.id !== place))).id,
    scholar: rr => { const sc = PLACES.filter(p => p.services.includes('library')).flatMap(p => worksAt(p.id, 'library')); return sc.length ? rr.pick(sc).id : giverId; }};
}
function offerQuest(g, L, place, giverId, H, r, v){
  const open = L.quests.filter(q => q.state === 'open'); if (open.length >= 4) return;
  const pop = population(place), first = personById(giverId);
  // what kinds of quest can be had here, and from whom: the person the hero is with if they fit, else someone in town who does
  const kinds = r.shuffle(Object.entries(Q).filter(([k, q]) => (!q.need || q.need(g)) && !open.some(o => o.kind === k) && (!q.rare || (r() < .25 && Object.keys(RELICS).some(id => !holders(g)[id])))));
  for (const [kind, q] of kinds){
    const giver = first && q.giver(first.work, first) ? first : (c => c.length ? pick(r, c) : null)(pop.filter(p => q.giver(p.work, p))); if (!giver) continue;
    const c = questCtx(g, L, place, giver.id, r), steps = q.make(g, c, r);
    if (steps.some(s => s.k === 'talk' && !personById(s.npc))) continue;
    const Qn = {id: L.qn++, kind, name: q.name, giver: giver.id, place, steps, step: 0, state: 'open', start: H, until: H + 24*12};
    const st = steps.find(s => s.site), pl = steps.find(s => s.place && s.place !== place), nm = steps.find(s => s.named);
    Qn.text = story(g, L, q.line(g), {place: placeById(place).name, site: st ? siteById(st.site).name : 'the old crypt', place2: pl ? placeById(pl.place).name : 'the next town', named: nm ? nm.name : 'a named beast'}, r);
    L.quests.push(Qn); while (L.quests.length > 30){ const k = L.quests.findIndex(x => x.state !== 'open'); L.quests.splice(k < 0 ? 0 : k, 1); }
    feed(g, `A quest in ${placeById(place).name}: "${q.name}", for ${giver.name}. ${Qn.text}`, {good: true});
    log(L, H, place, `${giver.name} asks the guild: "${q.name}". ${Qn.text}`, 0);
    return Qn; }
  return null;
}
export const stepText = s => !s ? '' : s.k === 'clear' ? `Clear ${(siteById(s.site) || {}).name}.` : s.k === 'visit' ? `Go to ${placeById(s.place).name}.` : s.k === 'talk' ? `Speak with ${(personById(s.npc) || {}).name} in ${placeById(s.npc.slice(0, s.npc.lastIndexOf(':'))).name}.`
  : s.k === 'slay' ? `Slay ${s.name}.` : s.k === 'have' ? `Bring ${Object.entries(s.mats).map(([k, n]) => `${n} ${k}`).join(' and ')}.` : s.k === 'search' ? `Search ${placeById(s.place).name}.` : '';
/* a quest step done in a place (talk, search), by the hero sent to do it */
function questStep(g, L, place, name, H, r){
  for (const q of L.quests){ if (q.state !== 'open') continue; const s = q.steps[q.step];
    if (s && ((s.k === 'talk' && s.npc.startsWith(place + ':')) || (s.k === 'search' && s.place === place))){
      const who = s.k === 'talk' ? personById(s.npc).name : null; advance(g, L, q, H, r);
      return s.k === 'talk' ? `${name} finds ${who} for "${q.name}".` : `${name} searches ${placeById(place).name} high and low for "${q.name}", and finds what they were after.`; } }
  return null;
}
function advance(g, L, q, H, r){
  q.step++; if (q.step < q.steps.length) return;
  q.state = 'done'; q.end = H; L.tally.quests++;
  const Rw = Q[q.kind].reward, giver = personById(q.giver), U = Math.max(2, Math.round(25*priceScale(g))), C = (g.company && g.company.members) || [], lead = g.heroes[C[0]] ? C[0] : Object.keys(g.heroes)[0], h = g.heroes[lead], got = [];
  if (Rw.gold){ const d = Math.round(Rw.gold*U); g.gold += d; L.tally.gold += d; got.push(`${d} gold`); }
  if (Rw.renown){ const n = Math.round(Rw.renown * Math.max(1, gradeOfLevel((h && h.lv) || 1)/2)); g.realm.renown += n; L.tally.renown += n; got.push(`${n} renown`); }
  if (Rw.rep && h) addRep(g, houseFor(h), Rw.rep, 'quest');
  if (Rw.regard){ const rec = placeRec(L, q.place); rec.regard = clamp(rec.regard + Rw.regard, -50, 100); got.push(`the thanks of ${placeById(q.place).name}`); }
  if (Rw.cult){ shiftThreat(g, Rw.cult, 'quest'); got.push('a blow against the Cult'); }
  if (Rw.draughts){ const FT = fixTown(g); FT.draughts = Math.min(8, (FT.draughts || 0) + Rw.draughts); got.push(`${Rw.draughts} draughts`); }
  if (Rw.rel && giver){ const N0 = npcRec(L, giver.id); for (const n of C) N0.rel[n] = clamp((N0.rel[n] || 0) + Rw.rel, -1, 1); }
  if (Rw.temper && h) for (let k = 0; k < Rw.temper; k++){ for (const n of C){ const hh = g.heroes[n]; const it = hh && SLOTS.map(s => hh.gear && hh.gear[s]).filter(it => it && (it.temper || 0) < maxTempers(g, it) && Math.round(it.power*1.05) <= powerCap(hh.lv || 1)).sort((x, y) => y.power - x.power)[0];
    if (it){ it.power = Math.round(it.power*1.05); it.temper = (it.temper || 0) + 1; got.push(`the ${it.name} tempered`); break; } } }
  if (Rw.gem && r){ addGems(g, [rollGem(r, gradeOfLevel((h && h.lv) || 1))]); got.push('a gem'); }
  if (Rw.book && r && r() < Rw.book && h) gainBook(g, r, `The end of "${q.name}"`, h.cls);
  if (Rw.relic && r){ const free = Object.keys(RELICS).filter(id => !holders(g)[id]); if (free.length && r() < Rw.relic){ gainRelic(g, r.pick(free), `The end of "${q.name}"`); got.push('a relic'); } else got.push('no relic, only dust and a story'); }
  feed(g, `Quest done: "${q.name}"${giver ? ` for ${giver.name}` : ''}. The guild gains ${got.length ? got.join(', ') : 'their thanks'}.`, {good: true});
  log(L, H, q.place, `Quest done: "${q.name}". ${got.join(', ')}.`, 1);
}
/* a contract settled: quests waiting on that dungeon move on (main/guild.js settle calls this) */
export function lifeAfterContract(g, siteId, won){
  if (!g.life || !won) return; const L = fixLife(g), H = hourOf(g), r = rng(hashSeed('lifeq', g.realm.seed, H, siteId));
  for (const q of L.quests){ if (q.state !== 'open') continue; const s = q.steps[q.step]; if (!s) continue;
    if (s.k === 'clear' && s.site === siteId){ log(L, H, q.place, `"${q.name}": ${(siteById(siteId) || {}).name} is cleared.`, 1); advance(g, L, q, H, r); }
    else if (s.k === 'slay'){ const n = ((g.monsters && g.monsters.named) || []).find(x => x.id === s.named); if (n && (n.deaths || 0) > s.deaths) advance(g, L, q, H, r); } }
}
/* the sites the open quests want cleared (for the Steward, if it is told to favour them) */
export const questSites = g => g.life ? g.life.quests.filter(q => q.state === 'open' && q.steps[q.step] && q.steps[q.step].k === 'clear').map(q => q.steps[q.step].site) : [];
function questsOnArrival(g, L, place, H, r){
  for (const q of L.quests){ if (q.state !== 'open') continue; const s = q.steps[q.step]; if (!s) continue;
    if (s.k === 'visit' && s.place === place){ log(L, H, place, `"${q.name}": the Company reaches ${placeById(place).name}.`, 1); advance(g, L, q, H, r); }
    else if (s.k === 'have' && q.place === place && Object.entries(s.mats).every(([k, n]) => (g.materials[k] || 0) >= n)){ for (const [k, n] of Object.entries(s.mats)) g.materials[k] -= n; advance(g, L, q, H, r); } }
  for (const q of L.quests) if (q.state === 'open' && H > q.until){ q.state = 'lapsed'; log(L, H, q.place, `"${q.name}" lapses: too long without word.`, -1); }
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
  const known = Object.keys(L.places).sort((a, b) => L.places[b].last - L.places[a].last).slice(0, 10);
  for (const id of known){ const P = placeById(id); if (!P) continue; const pop = population(id), rec = placeRec(L, id), r = rng(hashSeed('worldday', g.realm.seed, day, id));
    rec.price = clamp(1 + (rec.price - 1)*.85, .85, 1.25); rec.regard = clamp(rec.regard*.995, -50, 100);
    townEvent(g, L, id, P, rec, H, day);
    const n = 1 + Math.min(4, P.size);
    for (let k = 0; k < n; k++){ const [w, kind, say, fx] = r.weighted(EVENTS.map(e => [e, e[0]])), a = pick(r, pop);
      const tie = a.ties.find(t => (kind === 'court' || kind === 'wed') ? t.k === 'love' : kind === 'quarrel' ? t.k === 'rival' : kind === 'birth' ? t.k === 'love' || t.k === 'kin' : true);
      const b = (tie && personById(tie.id)) || pick(r, pop); if (b === a) continue;
      if (fx.price) rec.price = clamp(rec.price + fx.price, .85, 1.25);
      if (fx.regard && (L.npcs[a.id] || r() < .5)) rec.regard = clamp(rec.regard + fx.regard, -50, 100);
      let text = say(a, b);
      if (fx.fest){ rec.fest = H + 24; rec.festName = kind === 'wed' ? `the wedding of ${a.name.split(' ')[0]} and ${b.name.split(' ')[0]}` : pick(r, FEST); if (!text) text = `${P.name} holds ${rec.festName}.`; }
      L.news.push({day, place: id, text, kind}); if (L.news.length > 40) L.news.shift();
      // only what touches the guild reaches the realm feed
      const knownA = L.npcs[a.id] && Object.values(L.npcs[a.id].rel).some(v => v > .2);
      if ((kind === 'death' || kind === 'ill' || kind === 'wed') && knownA) feed(g, `Word from ${P.name}: ${text}`);
      else if (kind === 'fest' && L.place === id) feed(g, `${P.name} holds ${rec.festName} while the Company is there.`, {good: true});
      if (kind === 'death' && L.npcs[a.id]) L.npcs[a.id].gone = day; } }
}

/* town events: at most one a day in each place the guild knows (a market day, a tournament, a fire, a fever, a noble
   procession, a Cult preacher); the Company joins in when it is there (the event activities above) */
const TOWN_EVENTS = [
  ['market', 3, P => P.services.includes('market'), P => `It is market day in ${P.name}: stalls from three valleys.`],
  ['tourney', 1.6, P => P.services.includes('arena'), P => `${P.name} holds a tournament in the arena.`],
  ['fire', .6, () => true, (P, d) => `Fire breaks out in ${d} of ${P.name}.`],
  ['fever', .7, P => P.services.includes('temple'), P => `A fever goes round ${P.name}; the temple is full.`],
  ['procession', 1, P => P.services.includes('manor') || P.services.includes('castle'), (P, d, h) => `${h} rides through ${P.name} in procession.`],
  ['preacher', 1.2, (P, g) => cultThreatOf(g) >= 30, (P, d) => `A Cult preacher draws a crowd in ${d} of ${P.name}.`]];
const EVENT_NAME = {market: 'market day', tourney: 'a tournament', fire: 'a fire', fever: 'a fever', procession: 'a noble procession', preacher: 'a Cult preacher'};
const cultThreatOf = g => (g.realm.cult && g.realm.cult.threat) || 0;
function townEvent(g, L, id, P, rec, H, day){
  if (rec.event && rec.event.until > H) return;
  const r = rng(hashSeed('townevent', g.realm.seed, day, id)); if (r() >= .3) return;
  const ok = TOWN_EVENTS.filter(([, , can]) => can(P, g)); if (!ok.length) return;
  const [k, , , say] = r.weighted(ok.map(e => [e, e[1]])), d = districtName(pick(r, P.districts)), house = HOUSES[pick(r, Object.keys(HOUSES))].name;
  rec.event = {k, until: H + 24, day}; if (k === 'market') rec.price = clamp(rec.price - .05, .85, 1.25); if (k === 'fever') rec.price = clamp(rec.price + .02, .85, 1.25);
  const text = say(P, d, house); L.news.push({day, place: id, text, kind: 'event'}); if (L.news.length > 40) L.news.shift();
  if (L.place === id) feed(g, `${text} The Company is there.`, {good: k !== 'fire' && k !== 'fever' && k !== 'preacher'});
}
export const townEventNow = (g, placeId) => { const L = g.life, rec = L && L.places[placeId], H = hourOf(g); return rec && rec.event && rec.event.until > H ? {k: rec.event.k, name: EVENT_NAME[rec.event.k]} : null; };

/* street encounters: now and then, while the Company is in a place, something finds one of them (a cutpurse, a brawl,
   another guild's heroes, a lost child, an urchin with a rumour, a swindler, a noble's footman, an admirer); the dice
   decide some of them, in plain words */
const d20 = r => r.int(1, 20);
function encounter(g, L, place, H, party){
  const r = rng(hashSeed('encounter', g.realm.seed, H, place)); if (r() >= .05 || !party.length) return;
  const P = placeById(place), hr = H % 24, night = NIGHT(hr), name = pick(r, party), h = g.heroes[name], tr = traitsOf(h), rec = placeRec(L, place);
  const U = Math.max(2, Math.round(25*priceScale(g))), d = districtName(pick(r, P.districts)), folk = pick(r, FOLK[P.kind] || FOLK.town);
  const rivals = ((g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive);
  const kinds = [['purse', night ? .6 : 1.4], ['brawl', night && P.services.includes('tavern') ? 1.2 : 0], ['rivals', rivals.length ? 1 : 0], ['child', night ? 0 : .8], ['urchin', 1],
    ['swindle', P.services.includes('market') && !night ? .8 : 0], ['footman', (P.services.includes('manor') || P.services.includes('castle')) && !night ? .6 : 0], ['admirer', (g.realm.renown || 0) > 150 ? .8 : .2]];
  const k = r.weighted(kinds.filter(([, w]) => w > 0)); let text = '', luck = 0;
  const gold = n => { const v = Math.round(n*U); const paid = v < 0 ? -Math.min(g.gold, -v) : v; g.gold += paid; L.tally.gold += paid; return Math.abs(paid); };
  const mood = v => { h.mood = clamp((h.mood || 0) + v, -1, 1); };
  if (k === 'purse'){ const roll = d20(r) + (tr.includes('vigilant') ? 4 : 0) + (h.cls === 'ranger' ? 2 : 0);
    if (roll >= 11){ text = `SPOTTED IT! ${name} catches a cutpurse's wrist in ${d}; the watch drags the lad off.`; luck = 1; rec.regard = clamp(rec.regard + 1, -50, 100); mood(.03); }
    else { text = `${name}'s purse comes back lighter from ${d}: ${gold(-1)} gold gone to a cutpurse.`; luck = -1; mood(-.04); } }
  else if (k === 'brawl'){ const roll = d20(r) + (h.cls === 'knight' ? 4 : 0) + (tr.includes('strong') ? 3 : 0);
    if (roll >= 10){ text = `A drunk ${folk} takes a swing at ${name} in the tavern and ends up in the horse trough.`; luck = 1; mood(.05); }
    else { text = `A drunk ${folk} lands a punch on ${name} before the barkeep throws him out. A black eye, nothing worse.`; luck = -1; mood(-.04); } }
  else if (k === 'rivals'){ const q = pick(r, rivals), friendly = (q.stand || 0) > 20 || q.style === 'trader', hostile = (q.stand || 0) < -20 || q.style === 'raider';
    if (friendly){ text = `${name} runs into heroes of ${q.name} in ${d}; they stand the Company a round and swap news of the roads.`; q.stand = Math.min(100, (q.stand || 0) + 3); mood(.05); luck = 1; }
    else if (hostile){ text = `Heroes of ${q.name} jeer at ${name} in ${d}. Words, a shove, and the watch steps between them.`; q.stand = Math.max(-100, (q.stand || 0) - 3); mood(-.03); luck = -1; }
    else { text = `${name} passes heroes of ${q.name} in ${d}; a nod, a measuring look, nothing more.`; } }
  else if (k === 'child'){ text = `A lost child finds ${name} in ${d}; ${name} walks her home, and her mother will not stop thanking the guild.`; rec.regard = clamp(rec.regard + 2, -50, 100); mood(.06); luck = 1; }
  else if (k === 'urchin'){ text = `An urchin sells ${name} a rumour for a copper: ${rumourText(g, L, place, r)}`; gold(-.05); }
  else if (k === 'swindle'){ const roll = d20(r) + (tr.includes('bookish') || tr.includes('cautious') ? 4 : 0) + (h.cls === 'mage' ? 2 : 0);
    if (roll >= 12){ text = `SPOTTED IT! ${name} watches a shell game in ${d} and sees the pea palmed; the swindler packs up and runs.`; luck = 1; mood(.04); }
    else { text = `${name} loses ${gold(-1.2)} gold at a shell game in ${d} and only works out how afterwards.`; luck = -1; mood(-.05); } }
  else if (k === 'footman'){ const hk = houseFor(h); addRep(g, hk, 4, 'life'); text = `A footman of ${HOUSES[hk].name} finds ${name} in ${d}: the house would be glad of the guild's company.`; mood(.04); }
  else { text = `A ${folk} asks ${name} to sign their cloak in ${d}: word of the guild has reached ${P.name}.`; mood(.08); luck = 1; }
  log(L, H, place, text, luck, null, name);
}

/* ------------------------------------------------------------------ the hour */
export function lifeHour(g){
  if (!g || !g.realm || !g.heroes) return;
  const L = fixLife(g), H = hourOf(g);
  worldDay(g, L, H);
  const place = stayingAt(g);
  if (!place){ if (L.place) endStay(g, L, H); return; }
  if (L.place !== place) beginStay(g, L, place, H);
  const T = g.realm.trip, party = (T.party || []).filter(n => g.heroes[n]);
  for (const n of Object.keys(L.acts)) if (!party.includes(n)) delete L.acts[n];      // only those here with the Company are doing things here
  for (const name of party){ const h = g.heroes[name], cur = L.acts[name];
    if (cur && H < cur.until) continue;
    if (cur && cur.id) finish(g, L, name, cur, H);
    const r = rng(hashSeed('life', g.realm.seed, H, name)), a = choose(g, L, name, h, place, H, r);
    const at = a.at, staff = at ? worksAt(place, at).filter(p => !a.who || a.who.test(p.role)) : null, pop = population(place);
    const npc = staff && staff.length ? (r() < .6 ? staff[0] : pick(r, staff)) : pick(r, pop);
    const dur = r.int(a.h[0], a.h[1]), say = a.say ? story(g, L, pick(r, a.say), {site: siteNear(g, place, r).name, sight: pick(r, SIGHTS[placeById(place).kind] || SIGHTS.town)}, r) : null;
    const recent = ((cur && cur.recent) || []).concat(a.id).slice(-3);
    L.acts[name] = {id: a.id, title: a.title, service: at, npc: npc ? npc.id : null, say, until: H + dur, from: H, place, recent}; }
  encounter(g, L, place, H, party);
}
function beginStay(g, L, place, H){
  if (L.place) endStay(g, L, H);
  L.place = place; L.since = H; L.acts = {}; L.stays++; const rec = placeRec(L, place); rec.visits++; rec.last = H;
  const r = rng(hashSeed('lifearrive', g.realm.seed, H, place)); questsOnArrival(g, L, place, H, r);
  if (r() < .4) offerQuest(g, L, place, null, H, r, {});      // word gets round that the guild is in town, and someone comes asking
  log(L, H, place, `The Company takes rooms in ${placeById(place).name}.`, 0);
}
function endStay(g, L, H){
  const place = L.place; L.place = null; L.acts = {};
  const lines = L.log.filter(e => e.place === place && e.h >= L.since && e.luck);
  if (place && lines.length) feed(g, `From ${placeById(place).name}: ${lines.slice(-2).map(e => e.text.replace(/^(LUCKY|SPOTTED IT)! /, '')).join(' ')}`);
}
/* what each Company member is doing now, for the city scene and the HUD */
export function lifeNow(g){
  const place = stayingAt(g); if (!place || !g.life || g.life.place !== place) return null;
  const out = {}; for (const [n, a] of Object.entries(g.life.acts)) out[n] = {act: a.id, title: a.title, service: a.service, npc: a.npc, say: a.say};
  return {place, acts: out};
}
