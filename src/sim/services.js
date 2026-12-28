/* Town services, done realistically (iq-m5-035, the user, 29 Oct): "every town and city has its own set by size and
   kind (tavern with recruits, merchant, temple, stables, notice board, smith, apothecary and so on), not just
   Greywater. The player uses a town's services in person only while the Company is in that town. From the hall or the
   Guild screen the player can send a courier to a known town's services (buy, hire, order): slower, a fee, and the
   goods or recruits travel back along the real roads."
   What a place offers comes from its buildings (sim/world.js PLACES[].services): the tavern, inn or longhouse has
   people looking for a guild, the market, armourer and great forge sell gear, the apothecary draughts, the temple and
   the shrine mend, the smithy hones, the stables sell mounts, the jeweller gems, the library skill books, the notice
   board local work, the trading post other guilds' finds. Stock, prices and recruits are seeded per place and per
   window (two days in a city, three in a town, four in a village), priced by the guild's level like everything else
   (sim/town.js priceScale), by the kind of place, and by the place's own prices this week (the life engine's
   placeRec price). Greywater keeps its own merchant, temple and stables (sim/town.js); the rest of Greywater works as
   everywhere else. Reading the offers changes nothing (no state is written), so looking never changes what happens. */
import { gearVerdict } from './verdict.js';      // one verdict for a piece (the owner, 14 Dec)
import { standPieces } from './renownplay.js';      /* masterworks on the great towns' stands (iq-m5-353) */
import { yearPriceK } from './year.js';      // the turning year (M6.4)
import { anyCls } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { placeById, SERVICES, REGIONS, regionsAt } from './world.js';
import { DAY, HOUR, siteById, siteLevel, SITES, blocked, powerAt, powerCap, gradeOfLevel } from './realm.js';
import { guildLevel, recruitFee, injured, rosterCap, guildBeds, autoBeds, joinsExtra, dayOf } from './hall.js';
import { priceMult } from './cult.js';
import { standing, priceScale, draughtPrice, mendCost, STABLE, fixTown, restock, buyItem } from './town.js';
import { makeItem, sellPrice, SLOTS, canUse, score, slotFor, starterKit, KIT, NORTH_REGIONS } from './items.js';
import { rollGem, gemName, maxTempers, addGems } from './forge.js';
import { gainBook } from './skills.js';
import { heroName, namesInUse } from './names.js';
import { TRAITS } from './people.js';
import { hasPerk } from './houses.js';
import { postStock, buyPost, hasPost } from './changes.js';
import { spend } from './ledger.js';
import { the, The } from './words.js';
import { priceAt, stepAt } from './places.js';
import { gemsFound } from './pack.js';
import { worksServices, worksPrice } from './works.js';
import { districtPrice } from './districts.js';
import { keeperPrice } from './keepers.js';
import { flourK } from './puhooks.js';
import { prosperStep, workDone, MARKET_HALL } from './workuse.js';      // a prosperous town's shops and tavern, a market hall's merchants (iq-m5-341)
import { colourPrice, admirerHere, COLOURS } from './colours.js';      /* renown made visible: the haggle and the admirer (L1A, iq-m5-345) */

/* what each kind of building offers the guild: what (the offer), courier (can a courier buy it), inPerson only */
export const SERVICE_USE = {
  tavern: {what: 'recruits', label: 'People looking for a guild'}, inn: {what: 'recruits', label: 'A traveller or two looking for work', small: true}, longhouse: {what: 'recruits', label: 'Warriors of the hold looking for a guild'},
  market: {what: 'gear', label: 'Gear of every kind'}, armoury: {what: 'gear', arms: true, label: 'Arms and armour'}, forge: {what: 'gear', arms: true, fine: true, label: 'Fine arms from the great forge'},
  tradepost: {what: 'post', label: 'Other guilds\' finds'},
  apothecary: {what: 'draughts', label: 'Healing draughts'},
  temple: {what: 'mend', personal: true, label: 'Mending the wounded'}, shrine: {what: 'mend', personal: true, small: true, label: 'Wounds dressed'},
  smithy: {what: 'hone', personal: true, label: 'Honing the Company\'s gear'},
  stables: {what: 'mounts', label: 'Mounts for the road'},
  board: {what: 'notices', personal: true, label: 'Work posted in the region'},
  jeweller: {what: 'gems', label: 'Gems for the forge'},
  library: {what: 'books', label: 'Skill books, now and then'}};
/* prices by the kind of place: a capital is dear, a village cheap; a mining town's smiths and armourers are cheaper */
export const KIND_PRICE = {capital: 1.15, port: 1.05, mining: 1, hold: 1.05, stilt: .95, town: 1, village: .9, fair: 1.1, camp: 1.2};
const SVC_PRICE = {mining: {armoury: .85, forge: .9, smithy: .85, jeweller: .9}, port: {market: .95, jeweller: .95}, capital: {library: .9}, stilt: {apothecary: .85}};
/* how long a window of stock or recruits lasts, in days, by the size of the place */
const WINDOW = p => p.kind === 'village' ? 4 : p.size >= 3 ? 2 : 3;
/* how much a place has: shelf sizes and how many people are looking for a guild */
/* (iq-m5-324, the user, 18 Nov: "big towns should have more recruits not like 3-4", and the selections of every other
   counter the same: a village a few, a town a fair choice, a port and the capital a wide one; the callings stay the dice's) */
export const SHELF = {village: 3, town: 6, stilt: 5, hold: 5, mining: 7, port: 8, capital: 10, fair: 4, camp: 3};
export const RECRUITS = {village: [1, 2], town: 4, stilt: 4, hold: 4, mining: 4, port: 6, capital: 8, fair: 1, camp: 1};
/* the jeweller's tray, the library's books a week, the stables' mounts (the tiers above the guild's own); the trading
   post's finds are sim/changes.js POST_N */
export const GEMS_N = {village: 1, town: 3, stilt: 3, hold: 3, mining: 5, port: 4, capital: 5, fair: 2, camp: 1};
export const BOOKS_N = {capital: 2, port: 2, mining: 2};
export const MOUNTS_N = {village: 3, fair: 3, camp: 3, town: 3, stilt: 3, hold: 3, mining: 3, port: 3, capital: 3};      /* (every tier above the guild's own, skipping allowed, each at its own price: the user, 21 Nov, "actually allow skipping") */
/* how many people look for a guild here this window: a village's one or two from its own window's stream */
const recruitsN = (P, r) => { const v = RECRUITS[P.kind] || 1; return Array.isArray(v) ? (r() < .5 ? v[0] : v[1]) : v; };

/* the services a place offers the guild, in the order they are listed: [{svc, what, label}] */
export function servicesAt(placeId, g){
  const P = placeById(placeId); if (!P) return [];
  const list = g ? P.services.concat(worksServices(g, placeId)) : P.services;      // with the guild, what its town works added (a village's new chapel: sim/works.js)
  return list.filter(s => SERVICE_USE[s] && (s !== 'tradepost' || hasPost(placeId))).map(s => Object.assign({svc: s, name: serviceName(placeId, s)}, SERVICE_USE[s]));
}
/* a building's name as the guild knows it (Greywater's have their own) */
const GREY = {tavern: 'The Drowned Lantern', market: 'The merchant', temple: 'The temple', stables: 'The stables', board: 'The notice board', inn: 'The inn', smithy: 'The smithy', apothecary: 'The apothecary', tradepost: 'The trading post'};
export const serviceName = (placeId, svc) => placeId === 'town' && GREY[svc] ? GREY[svc] : (SERVICES[svc] || svc).replace(/^./, c => c.toUpperCase());

/* where the Company is staying now (null when it is not resting in a settlement) */
export const companyIn = g => { const T = g.realm && g.realm.trip; return T && T.phase === 'home' && T.place && placeById(T.place) ? T.place : null; };
/* the player uses a place's services in person only while the Company is there */
export const inPerson = (g, placeId) => companyIn(g) === placeId;
/* the towns the guild knows: Greywater, and every place the Company has stayed in */
/* places a courier never rides to (iq-m5-327, the user's screenshot of a caravan): a caravan, a fair or a war camp moves on
   or is gone in days, so its services are open only while the Company is there; a new village stays, and is ordered from */
export const IN_PERSON_ONLY = {caravan: 'A caravan on the move', fair: 'A fair here for a few days', war: 'A war camp, here while the house musters'};
export const inPersonOnly = P => !!(P && IN_PERSON_ONLY[P.dyn]);
/* the line a town's card and its services sheet say of using it from afar: by courier, or only in person */
export function fromAfarLine(P, gone){ return inPersonOnly(P) ? `${IN_PERSON_ONLY[P.dyn]}: its services are open only while the Company is here.` : gone ? `The Company is not in ${P.name} any more. Its services are open to you by courier, slower and for a fee.` : 'The Company is not here: its services are open to you by courier, slower and for a fee.'; }
/* the known places a courier can be sent to */
export function courierPlaces(g){ return knownPlaces(g).filter(id => !inPersonOnly(placeById(id))); }
export function knownPlaces(g){
  const L = g.life && g.life.places, out = ['town'];
  for (const [id, rec] of Object.entries(L || {})) if (id !== 'town' && rec && rec.visits > 0 && placeById(id) && servicesAt(id).some(s => !s.personal)) out.push(id);
  return out;
}

/* ---------------------------------------------------------------- prices */
const placePrice = (g, placeId) => { const rec = g.life && g.life.places && g.life.places[placeId]; return rec && rec.price ? rec.price : 1; };
/* what something costs here: the guild's level (priceScale), the kind of place, the service, this week's prices */
const guardK = (g, id, svc) => { const S = svc === 'market' && g && g.realm && g.realm.wayfare && g.realm.wayfare.sign && g.realm.wayfare.sign[id]; return S ? .9 : 1; };      // (sim/wayfare.js WF_TUNE.sign.price; read here so services needs no import of the life engine's side)
/* what going to a town's market or horse fair earned (sim/attend.js ATTEND deal, iq-m5-404): its dealers cheaper for the guild a few days */
const dealK = (g, placeId, svc) => { const rec = g.life && g.life.places && g.life.places[placeId], D = rec && rec.deal; return D && (g.clock || 0) < D.until && (D.svc || []).includes(svc) ? D.k : 1; };
export function priceK(g, placeId, svc){ const P = placeById(placeId) || {kind: 'town'}; return (KIND_PRICE[P.kind] || 1) * ((SVC_PRICE[P.kind] || {})[svc] || 1) * placePrice(g, placeId) * dealK(g, placeId, svc) * priceAt(g, placeId) * worksPrice(g, placeId, svc) * districtPrice(g, placeId, svc) * keeperPrice(g, placeId, svc) * guardK(g, placeId, svc) * flourK(g, placeId, svc) * yearPriceK(g, placeId, svc) * colourPrice(g, placeId); }      // (the turning year: harvest bread, winter dearer, sim/year.js, M6.4)      // (the flour saved at Millbrook: bread and supplies cheaper in Greywater and Highmoor for a few days, sim/puhooks.js, iq-m5-189)      // (a caravan's market while the Company rides as its guards, sim/wayfare.js, iq-m5-189)      // (and what its keeper remembers of the guild, sim/keepers.js, iq-m5-111)      // (and a city's new district, sim/districts.js)      // and what the guild built there (sim/works.js)      // a few per cent less for each step of the town's standing (sim/places.js)
export const windowOf = (g, placeId) => { const P = placeById(placeId) || {kind: 'town', size: 2}; return Math.floor((g.clock || 0) / (WINDOW(P)*DAY)); };
/* the state of the guild's dealings with towns: what was bought or hired this window, who is on the way */
export function fixSvc(g){ const R = g.realm; if (!R) return null; const S = R.svc || (R.svc = {taken: {}, honed: {}}); if (!S.taken) S.taken = {}; if (!S.honed) S.honed = {}; return S; }
const isTaken = (g, key) => { const S = g.realm && g.realm.svc; return !!(S && S.taken[key]); };
/* forget what was taken in windows long gone */
export function pruneSvc(g){ const S = fixSvc(g); if (!S) return; const now = g.clock || 0; for (const [k, t] of Object.entries(S.taken)) if (now - t > 12*DAY) delete S.taken[k]; }

/* ---------------------------------------------------------------- gear */
const RARS = [null, [['com', 6], ['unc', 4]], [['com', 4], ['unc', 5], ['rar', 2]], [['unc', 5], ['rar', 4], ['epi', .6]], [['unc', 3], ['rar', 5], ['epi', 1.2], ['exa', .3]], [['rar', 5], ['epi', 1.8], ['exa', .7], ['leg', .4]], [['rar', 4], ['epi', 2], ['exa', 1], ['leg', .8]]];
const ARMS = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots'];
/* a shop's shelf this window: [{uid, ...item, price}] (a seeded draw; what was bought is gone) */
export function shelf(g, placeId, svc){
  if (placeId === 'town' && svc === 'market'){ restockQuiet(g); return (fixTown(g).stock || []).slice().concat(standPieces(g, placeId, svc, guildLevel(g), priceK(g, placeId, svc)*priceMult(g)).filter(it => !isTaken(g, it.uid))); }      // Greywater's merchant (sim/town.js); the masterwork on its stand (iq-m5-353)
  if (svc === 'tradepost') return hasPost(placeId) ? postStock(g, placeId).slice() : [];
  const P = placeById(placeId), U = SERVICE_USE[svc]; if (!P || !U || U.what !== 'gear') return [];
  const win = windowOf(g, placeId), r = rng(hashSeed('shelf', g.realm.seed, placeId, svc, win)), lv = guildLevel(g);
  const ps = prosperStep(g, placeId), st = Math.max(1, Math.min(6, standing(g) + (P.kind === 'capital' ? 1 : P.kind === 'village' ? -1 : 0) + (U.fine ? 1 : 0) + ps));      // (a step of prosperity, a rarity higher on its shelves: sim/prosperity.js)
  const heroes = Object.values(g.heroes || {}), n = (SHELF[P.kind] || 4) - (U.arms ? 1 : 0), out = [], k = priceK(g, placeId, svc);
  for (let i = 0; i < n; i++){
    const h = heroes.length ? r.pick(heroes) : null, slot = U.arms ? r.pick(ARMS) : r.pick(SLOTS.filter(s => s !== 'ring2'));
    const it = makeItem(r, Math.max(1, lv + r.int(-1, 1) + (U.fine ? 1 : 0)), 0, r.weighted(RARS[st]), h ? want(h.cls, slot, r) : null, NORTH_REGIONS.has(P.region) ? P.region : undefined);      /* (the north's bases on its shelves, G19) */
    if (['com', 'unc', 'rar'].includes(it.rar)) it.rg = P.region;      /* its make, where it was bought (iq-m5-353, G18; look only) */
    it.uid = `s:${placeId}:${svc}:${win}:${i}`; it.price = Math.max(4, Math.round(sellPrice(it) * 4 * k * priceMult(g)));
    if (!isTaken(g, it.uid)) out.push(it); }
  // the market hall the guild built: travelling merchants with rarer stock, from a stream of their own (iq-m5-341)
  if (svc === 'market' && workDone(g, placeId, 'markethall')){ const r2 = rng(hashSeed('hallmerchants', g.realm.seed, placeId, win)), st2 = Math.min(6, st + 1);
    for (let i = 0; i < MARKET_HALL.extra; i++){ const h = heroes.length ? r2.pick(heroes) : null, slot = r2.pick(SLOTS.filter(s => s !== 'ring2'));
      const it = makeItem(r2, Math.max(1, lv + r2.int(0, 1)), 0, r2.weighted(RARS[st2]), h ? want(h.cls, slot, r2) : null, NORTH_REGIONS.has(P.region) ? P.region : undefined); it.uid = `s:${placeId}:${svc}:${win}:m${i}`; it.price = Math.max(4, Math.round(sellPrice(it) * 4.4 * k * priceMult(g))); it.merchant = true;
      if (!isTaken(g, it.uid)) out.push(it); } }
  for (const it of standPieces(g, placeId, svc, lv, k*priceMult(g))) if (!isTaken(g, it.uid)) out.push(it);      // the masterworks on the stand by the door (iq-m5-353, the Armoury Plan's G15)
  return out;
}
/* Greywater's shelf is restocked by sim/town.js every two days; reading it here must not restock (that is the sim's) */
function restockQuiet(g){ const T = fixTown(g); if (!T.stock || !T.stock.length) restock(g); }
/* what each calling wears (sim/items.js KIT), read when used: the import is a cycle, so never copied at load (iq-m5-313) */
function want(cls, slot, r){ const k = KIT[cls]; return {slot, kind: slot === 'weapon' ? r.pick(k.weapon) : slot === 'offhand' ? r.pick(k.offhand) : ['helm', 'chest', 'gloves', 'boots'].includes(slot) ? k.armour : slot}; }
/* who in the guild a piece on a shelf is better for, or null: the one verdict (sim/verdict.js, the owner, 14 Dec), the
   first it betters in the order gear goes by the Steward's own measure; up: how much stronger overall */
export function upgradeFor(g, it){ const V = gearVerdict(g, it, 'shop'); return V && V.k === 'give' ? {name: V.who, up: V.gain} : null; }

/* ---------------------------------------------------------------- recruits */
const GOODT = Object.keys(TRAITS);
/* the people at a place's tavern, inn or longhouse looking for a guild this window (word of the guild has to reach a
   town first: nobody asks until the guild is Known there). [{key, name, cls, traits, acumen, lv, fee}] */
export function recruitsAt(g, placeId, svc){
  const P = placeById(placeId), U = SERVICE_USE[svc]; if (!P || !U || U.what !== 'recruits') return [];
  if (standing(g) < 2 && stepAt(g, placeId) < 1) return [];      // known in town: by renown, or by the town's own standing
  const friends = stepAt(g, placeId) >= 2, ps = prosperStep(g, placeId);      // among Friends, better recruits come forward; and in a prosperous town (iq-m5-341)
  const win = windowOf(g, placeId), r = rng(hashSeed('townrecruits', g.realm.seed, placeId, svc, win)), lv0 = guildLevel(g), used = new Set(), k = priceK(g, placeId, svc);      // names drawn per list (stable whatever else happens; a clash is renamed on joining)
  let n = recruitsN(P, r); if (U.small) n = Math.min(n, r() < .5 ? 1 : 0);
  const out = [];
  for (let i = 0; i < n; i++){
    const cls = anyCls(r), name = heroName(r, cls, used), a = r.pick(GOODT);
    const b = r.pick(GOODT.filter(t => t !== a && !(a === 'brave' && t === 'cautious') && !(a === 'cautious' && t === 'brave') && !(a === 'grumpy' && t === 'cheerful') && !(a === 'cheerful' && t === 'grumpy')));
    const acumen = Math.round(Math.min(.95, .42 + r()*.3 + (P.kind === 'capital' ? .04 : 0) + (friends ? .04 : 0) + .03*ps) * 100) / 100, lv = Math.max(1, lv0 - 3 + r.int(0, 4) + (P.size >= 4 ? 1 : 0) + (friends ? 1 : 0) + ps);
    const key = `r:${placeId}:${svc}:${win}:${i}`; if (isTaken(g, key)) continue;
    out.push({key, name, cls, traits: [a, b], acumen, lv, fee: Math.round(recruitFee(acumen, lv) * k * (hasPerk(g, 'recruits') ? .75 : 1))}); }
  /* one who has come for the guild itself, where its colours show (L1A, iq-m5-345): drawn from a stream of its own, so the rest are as before */
  { const ra = rng(hashSeed('admirer', g.realm.seed, placeId, svc, win)), key = `r:${placeId}:${svc}:${win}:a`;
    if (!U.small && admirerHere(g, placeId, ra) && !isTaken(g, key)){ const cls = anyCls(ra), name = heroName(ra, cls, used), b = ra.pick(GOODT.filter(t => t !== 'loyal' && t !== 'lazy' && t !== 'grumpy' && !t.startsWith('scar')));
      const acumen = Math.round(Math.min(.86, .5 + ra()*.26 + COLOURS.admire.acumen) * 100)/100, lv = Math.max(1, lv0 - 2 + ra.int(0, 3));
      out.push({key, name, cls, traits: ['loyal', b], acumen, lv, admires: true, fee: Math.round(recruitFee(acumen, lv) * k * (hasPerk(g, 'recruits') ? .75 : 1))}); } }
  return out;
}
/* beds: the guild's heroes plus everyone already on the way to the hall must fit */
export const bedsFree = g => guildBeds(g) - Object.keys(g.heroes || {}).length - pendingRecruits(g).length;
/* the beds the guild fills on its own initiative (a rescued fighter, a rebuilt town's gift, the Steward's courier): within
   the old barracks' until G2 (sim/hall.js autoBeds) */
export const autoBedsFree = g => autoBeds(g) - Object.keys(g.heroes || {}).length - pendingRecruits(g).length;
export const pendingRecruits = g => { const out = []; for (const c of ((g.realm && g.realm.couriers && g.realm.couriers.list) || [])){ if (c.state === 'done') continue;
  for (const p of c.recruits || []) out.push(p); if (c.cargo) for (const p of c.cargo.recruits || []) out.push(p); else for (const o of c.orders || []) if (o.k === 'recruit' && o.rec) out.push(o.rec); } return out; };
/* a recruit arrives at the hall and joins the guild (by courier or on their own two feet); came: how they came */
export function joinGuild(g, p, came){
  const used = namesInUse(g); let name = p.name; if (used.has(name)) name = heroName(rng(hashSeed('rename', p.key || name, g.realm.seed)), p.cls, used);
  const extra = joinsExtra(g);      // (a bed the old barracks did not have: sim/hall.js pastOldBeds, iq-m5-163)
  g.heroes[name] = {cls: p.cls, traits: p.traits, acumen: p.acumen, lv: p.lv, xp: 0, perks: [], gear: starterKit(rng(hashSeed(g.clock | 0, name)), p.cls, p.lv), mood: p.admires ? .2 : .1, duty: 'party', hired: dayOf(g), came}; if (p.admires) g.heroes[name].admires = true; if (extra) g.heroes[name].extra = true;
  return name;
}

/* ---------------------------------------------------------------- draughts, gems, books, mounts */
export const draughtCost = (g, placeId) => Math.max(4, Math.round(draughtPrice(g) * .9 * priceK(g, placeId, 'apothecary')));
export const DRAUGHT_CAP = 8;
/* the jeweller's tray this window: [{key, gem, price}] (the great forge's town has the better stones) */
export function gemsAt(g, placeId){
  const P = placeById(placeId); if (!P || !P.services.includes('jeweller')) return [];
  const win = windowOf(g, placeId), r = rng(hashSeed('jeweller', g.realm.seed, placeId, win)), gr = Math.min(8, gradeOfLevel(guildLevel(g)) + (P.kind === 'mining' ? 2 : P.kind === 'capital' ? 1 : 0)), out = [], k = priceK(g, placeId, 'jeweller');
  const U = Math.max(2, Math.round(25*priceScale(g)));
  for (let i = 0, nG = GEMS_N[P.kind] || (P.size >= 4 ? 3 : 2); i < nG; i++){ const q = rollGem(r, gr), key = `j:${placeId}:${win}:${i}`; if (isTaken(g, key)) continue; out.push({key, gem: q, name: gemName(q), price: Math.round(U * [6, 16, 40][q.t] * k)}); }
  return out;
}
/* the library's skill books this week: [{key, cls, price}] (a great city's library has room for two; each on its own
   chance; the first keeps the old key, so an order already sent for it still finds it) */
export function booksAt(g, placeId){
  const P = placeById(placeId); if (!P || !P.services.includes('library')) return [];
  const wk = Math.floor((g.clock || 0) / (7*DAY)), r = rng(hashSeed('library', g.realm.seed, placeId, wk)), out = [];
  const lv = Math.max(1, ...Object.values(g.heroes || {}).map(h => h.lv || 1));
  for (let i = 0, nB = BOOKS_N[P.kind] || 1; i < nB; i++){ if (r() > .7) continue; const key = i ? `b:${placeId}:${wk}:${i}` : `b:${placeId}:${wk}`, cls = anyCls(r);
    if (!isTaken(g, key)) out.push({key, cls, price: Math.round(220 * (1 + lv/6) * priceK(g, placeId, 'library'))}); }
  return out;
}
/* one of them: by its key, else the first */
export function bookAt(g, placeId, key){ const L = booksAt(g, placeId); return (key ? L.find(b => b.key === key) : L[0]) || null; }
/* the mounts a place's stables can sell: the tiers above the guild's own stable, as many as a place of its size keeps
   (a village the next one up; a great place up to the coach). The guild's stable is one slot: what it already has, or
   anything below it, is never offered */
export function mountsAt(g, placeId){ const P = placeById(placeId) || {kind: 'town'}, t0 = (g.realm.stable || 0), out = [];
  for (let t = t0 + 1; t < STABLE.length && out.length < (MOUNTS_N[P.kind] || 1); t++){ const S = STABLE[t]; out.push({tier: t, name: S.name, speed: S.speed, price: Math.round(S.cost * priceK(g, placeId, 'stables'))}); }
  return out; }
/* the next mount at a place's stables, or the tier asked for (null when that is not on offer here) */
export function mountAt(g, placeId, tier){ const L = mountsAt(g, placeId); return (tier ? L.find(m => m.tier === tier) : L[0]) || null; }

/* ---------------------------------------------------------------- in person: what the Company can have done here */
/* the Company's wounded who are here (fighters and the carried) */
export function woundedHere(g, placeId){ if (!inPerson(g, placeId)) return []; const T = g.realm.trip; return [...(T.party || []), ...(T.carry || [])].filter(n => g.heroes[n] && injured(g, g.heroes[n])); }
export const mendHere = (g, placeId, svc, n) => { const h = g.heroes[n]; return Math.max(3, Math.round(mendCost(g, h) * priceK(g, placeId, svc) * (svc === 'shrine' ? .6 : 1))); };
/* a Company member's pieces a smith here can hone (once at a town smithy; twice at the great forge of Cinderhold) */
export function honeable(g, placeId){
  if (!inPerson(g, placeId)) return []; const P = placeById(placeId), depth = P.services.includes('forge') ? 2 : 1, T = g.realm.trip, out = [];
  for (const n of T.party || []){ const h = g.heroes[n]; if (!h) continue;
    for (const s of SLOTS){ const it = (h.gear || {})[s]; if (it && (it.temper || 0) < Math.min(depth, maxTempers(g, it)) && Math.round(it.power*1.05) <= powerCap(h.lv || 1, it.rar)) out.push({hero: n, slot: s, it}); } }
  return out.sort((a, b) => b.it.power - a.it.power);
}
export const honeCost = (g, placeId) => Math.round(Math.max(2, Math.round(25*priceScale(g))) * 2.5 * priceK(g, placeId, 'smithy'));
/* the region a point of the map lies in (the nearest heart, by each region's reach) */
export function regionAt(x, y){ let best = 'vellmarch', bd = Infinity; for (const [k, R] of regionsAt(x, y)){ const d = Math.hypot(x - R.at[0], y - R.at[1])/R.reach; if (d < bd){ bd = d; best = k; } } return best; }
/* the notice board: work posted in the region, charted and open to the guild, nearest level first */
export function noticesAt(g, placeId){
  const P = placeById(placeId); if (!P) return []; const lv = guildLevel(g);
  return SITES.filter(s => !s.gone && regionAt(s.x, s.y) === P.region && g.realm.sites[s.id] && g.realm.sites[s.id].state !== 'rumour' && !blocked(g, s))
    .sort((a, b) => Math.abs(siteLevel(g, a) - lv) - Math.abs(siteLevel(g, b) - lv)).slice(0, 5);
}

/* ---------------------------------------------------------------- buying in person (the Company is here) */
const note = (g, text) => { g.notes = g.notes || []; g.notes.push({t: g.clock || 0, text}); if (g.notes.length > 20) g.notes.shift(); };
const feedLine = (g, text, o) => { const R = g.realm; if (!R) return; R.feed.push(Object.assign({day: Math.floor((g.clock || 0)/DAY) + 1, text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
/* one thing bought or done in person; returns 'ok' or why not ('away', 'cost', 'gone', 'beds', 'full') */
export function buyHere(g, placeId, svc, o, intoStash, walkHome){
  if (!inPerson(g, placeId)) return 'away';
  const S = fixSvc(g), P = placeById(placeId), U = SERVICE_USE[svc]; if (!U) return 'gone';
  if (U.what === 'gear' || U.what === 'post'){
    if (placeId === 'town' && svc === 'market') return buyItem(g, o.uid, intoStash);
    if (svc === 'tradepost') return buyPost(g, placeId, o.uid, intoStash);
    const it = shelf(g, placeId, svc).find(q => q.uid === o.uid); if (!it) return 'gone'; if (g.gold < it.price) return 'cost';
    spend(g, it.price, 'purchases'); S.taken[it.uid] = g.clock || 0; const c = Object.assign({}, it); delete c.price; c.mk = P.name; intoStash(c);      /* (its maker's mark: where it was bought, iq-m5-304) */
    note(g, `Bought ${the(it.name)} in ${P.name} for ${it.price} gold.`); return 'ok'; }
  if (U.what === 'draughts'){ const T = fixTown(g), n = Math.max(1, Math.min(o.n || 4, DRAUGHT_CAP - (T.draughts || 0))), c = draughtCost(g, placeId)*n; if (n <= 0 || (T.draughts || 0) >= DRAUGHT_CAP) return 'full'; if (g.gold < c) return 'cost';
    spend(g, c, 'purchases'); T.draughts = (T.draughts || 0) + n; return 'ok'; }
  if (U.what === 'recruits'){ const p = recruitsAt(g, placeId, svc).find(q => q.key === o.key); if (!p) return 'gone'; if (bedsFree(g) <= 0) return 'beds'; if (g.gold < p.fee) return 'cost';
    spend(g, p.fee, 'hiring'); S.taken[p.key] = g.clock || 0; walkHome(p); return 'ok'; }
  if (U.what === 'mend'){ const n = o.name, h = g.heroes[n]; if (!h || !woundedHere(g, placeId).includes(n)) return 'gone'; const c = mendHere(g, placeId, svc, n); if (g.gold < c) return 'cost';
    spend(g, c, 'purchases'); h.injuredUntil = svc === 'shrine' ? g.clock + Math.max(0, h.injuredUntil - g.clock)/2 : g.clock; note(g, `${n} is ${svc === 'shrine' ? 'tended' : 'mended'} in ${P.name} for ${c} gold.`); return 'ok'; }
  if (U.what === 'hone'){ const q = honeable(g, placeId).find(z => z.hero === o.hero && z.slot === o.slot); if (!q) return 'gone'; const c = honeCost(g, placeId); if (g.gold < c) return 'cost';
    spend(g, c, 'purchases'); q.it.power = Math.min(powerCap(g.heroes[q.hero].lv || 1, q.it.rar), Math.round(q.it.power*1.05)); q.it.temper = (q.it.temper || 0) + 1; note(g, `The smith in ${P.name} hones ${q.hero}'s ${q.it.name}: power ${q.it.power}.`); return 'ok'; }
  if (U.what === 'mounts'){ const m = mountAt(g, placeId, o.tier); if (!m || !o.tier) return 'gone';      /* (only the tier the player chose: a second tap on an old button never buys the next one too, iq-m5-324) */ if (g.gold < m.price) return 'cost';
    spend(g, m.price, 'purchases'); g.realm.stable = m.tier; feedLine(g, `The guild buys ${m.name.toLowerCase()} at the stables in ${P.name}: travel is ${Math.round((1 - m.speed)*100)}% faster.`, {good: true}); return 'ok'; }
  if (U.what === 'gems'){ const q = gemsAt(g, placeId).find(z => z.key === o.key); if (!q) return 'gone'; if (g.gold < q.price) return 'cost';
    spend(g, q.price, 'purchases'); S.taken[q.key] = g.clock || 0; gemsFound(g, [q.gem], `bought in ${P.name}`); note(g, `Bought a ${q.name} in ${P.name}; it goes in the Company's pack.`); return 'ok'; }
  if (U.what === 'books'){ const b = bookAt(g, placeId, o.key); if (!b || b.key !== o.key) return 'gone'; if (g.gold < b.price) return 'cost';
    spend(g, b.price, 'purchases'); S.taken[b.key] = g.clock || 0; gainBook(g, rng(hashSeed('librarybook', b.key, g.realm.seed)), `Bought for ${b.price} gold at the library in ${P.name}`, b.cls); return 'ok'; }
  return 'gone';
}
export { SERVICES, HOUR };
