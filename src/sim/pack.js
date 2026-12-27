/* The Company's pack (iq-m5-041; signed off by the user in round 4, 30 Oct). Before it, anything the Company bought in
   person in a far town or found on its travels went straight into the hall's stash while the Company was days away (a
   continuity gap). Now the Company carries a pack (g.company.pack): what it buys or finds away from the hall travels with
   it and is unpacked into the hall's stash when it gets home, or (gear) into a forward camp's small stash when it rests
   there. A piece that is an upgrade for a member travelling with the Company is worn at once (the stash rule: canUse,
   better by a little, over a piece you chose only when it came in later); what nobody in the guild could use is still carried home, where the
   Steward clears it (sim/guild.js clearStash), unless the pack is full. The pack holds packCap(g).gear pieces of gear (by rank): past
   that, the Company sells what nobody can use in a town with a market, or pays a carrier to take the surplus home along
   the roads (sim/couriers.js sendCarrier), or, with no gold for one, salvages the poorest on the road (never left behind;
   a legendary or ancestral is never sold, the owner, 20 Dec).
   Raiders at the hall cannot take what is in the pack (it is not at the hall). A party beaten on the road loses some of
   it, as it loses its purse (sim/events.js). Gems and relics found away travel in the pack too; curios (the Cabinet of
   Curiosities, docs/m5-places-spec.md) will: an entry of kind 'curio' unpacks to the archive's cabinet (g.cabinet).
   Deterministic: nothing here rolls dice except the robbers, from their own seeded stream. */
import { companyKeeps } from './keepsakes.js';      // the Caravan-Master's Seal (R8 G24)
import { rng, hashSeed } from './rng.js';
import { fitGain } from './run.js';      // the Steward fits by the card's numbers (iq-m5-170)
import { dayNo, siteById } from './realm.js';
import { rankIndex } from './ranks.js';
import { canUse, slotFor, sellPrice, MATERIALS } from './items.js';
import { placeById } from './world.js';
import { placeName } from './company.js';
import { addGems, gemName, learnPower } from './forge.js';      // (learnPower: a legendary salvaged on the road teaches the forge its power first, iq-m5-199)
import { takeGems, moveGems, gemSpent } from './gemkeep.js';      // gems never lost (iq-m5-353)
import { gainRelic, RELICS } from './relics.js';
import { earn } from './ledger.js';
import { sendCarrier, carrierFee } from './couriers.js';
import { tidy, wantedBy, wantedWho, scrapOrSell, BIG_FIND, salvageGains, setPlanFor } from './guild.js';
import { noteFate, matWords } from './haul.js';      // what came of each piece, for the haul's rows
import { theCamp, CAMP_TUNE } from './camps.js';
import { the, The } from './words.js';
import { SETS } from './setdata.js';
import { lastOf } from './sets.js';
import { stewardMayFit, keptFrom, keptFor, ordered, orderLine, wornInSet, choiceOver } from './gear.js';
import { gearOrder, holdsOf } from './gearfirst.js';      // who gear goes to first (iq-m5-324b)

/* how much the Company can carry: pieces of gear (a pack mule's load between four), gems, curios */
export const PACK = {gear: 24, gems: 12, curios: 30, log: 10, perRank: {gear: 4, gems: 2}};
/* the pack grows with the guild's rank (iq-m5-297, the user: "grow it per level thresholds"): 24 pieces of gear and 12 gems
   at rank F, four more pieces and two more gems a rank, to 48 and 24 at rank S (a bigger mule string and better kit) */
export const packCap = g => { const r = Math.max(0, rankIndex(((g && g.realm) || {}).rank || 'F')); return {gear: PACK.gear + r*PACK.perRank.gear + (companyKeeps(g, 'caravanSeal') ? 2 : 0), gems: PACK.gems + r*PACK.perRank.gems}; };      /* (two more with the Caravan-Master's Seal, R8 G24) */
/* the explanations the player can tap (the glossary helper wires them in at merge) */
export const PACK_TIPS = {
  pack: {title: 'The Company\'s pack', what: 'What the Company carries on its travels: gear, gems and anything else it bought or found away from the hall.', forWhat: 'It is unpacked into the hall\'s stash when the Company gets home (gear into a forward camp\'s stash when it rests there). Raiders at the hall cannot touch it.'},
  packLoad: {title: 'The pack\'s load', what: `The pack holds ${PACK.gear} pieces of gear and ${PACK.gems} gems at rank F, ${PACK.perRank.gear} more pieces and ${PACK.perRank.gems} more gems with every rank.`, forWhat: 'When it is full, the Company sells what nobody can use in a market town and pays a carrier to take the rest home; with no gold for one, the poorest is salvaged on the road. Nothing is left behind, and a legendary is never sold.'},
  wornAtOnce: {title: 'Worn at once', what: 'A piece that is better than what a member of the Company wears goes straight on them.', forWhat: 'Upgrades for heroes at the hall go home with a carrier once there are three of them, or wait in the pack until the Company is home.'},
  cabinet: {title: 'The archive\'s cabinet', what: 'Where the curios the Company brings home are shelved, each with a line of where it came from.', forWhat: 'A full set of a region\'s curios will give a small lasting boon there.'}};

export function fixPack(g){
  const C = g.company || (g.company = {}), P = C.pack || (C.pack = {}), D = {items: [], gems: [], relics: [], mats: {}, log: [], sold: 0, sent: 0, lost: 0}; for (const k in D) if (P[k] === undefined) P[k] = D[k];
  return P;
}
/* is the Company away from the hall (then what it gets goes in the pack)? */
export function companyAway(g){ const T = g.realm && g.realm.trip; return !!(T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')); }
/* who travels with the Company now (the fighters and the wounded it carries) */
export const withCompany = g => { const T = g.realm && g.realm.trip; return T ? [...(T.party || []), ...(T.carry || [])].filter(n => g.heroes[n]) : []; };
/* where the Company is: a place, a site's camp, or where it is bound */
export function companySpot(g){ const T = g.realm && g.realm.trip; if (!T) return 'hall'; return T.phase === 'home' ? (T.place || 'hall') : T.phase === 'delve' ? T.door || T.site : (T.dest || T.site || T.from || 'hall'); }
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const logIt = (g, text) => { const P = fixPack(g); P.log.push({day: dayNo(g), text}); if (P.log.length > PACK.log) P.log.splice(0, P.log.length - PACK.log); };
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
const where = g => { const s = companySpot(g); return s === 'hall' ? 'the hall' : placeName(s); };
const clean = it => { const c = JSON.parse(JSON.stringify(it)); delete c.x; delete c.y; delete c.taken; delete c.stuck; delete c.price; delete c.seller; return c; };

/* ---------------------------------------------------------------- into the pack */
/* is this piece a clear upgrade for this hero (the stash rule's own test, sim/guild.js stewardEquip) */
function better(g, n, it){ const h = g.heroes[n]; if (!h || !canUse(h.cls, it, h.lv || 1) || keptFrom(g, it, n) || ordered(g, it)) return null; const sl = slotFor({cls: h.cls, gear: h.gear || {}}, it), cur = (h.gear || {})[sl];      // (a piece you ordered onto a hero goes on by that order alone, sim/gear.js wearOrders)
  if (!stewardMayFit(g, cur, it)) return null;      // the Charter's GEAR switch and the player's choices (sim/gear.js)
  const F = fitGain(h, it, sl); return F.ok ? {sl, gain: F.gain} : null; }      // (by the card's numbers, iq-m5-170)
/* a member travelling with the Company puts on what is better than what they wear; returns who, or null */
function wearNow(g, it){
  // the founders first, then seats 5 and 6 (iq-m5-324b, the user's standing rule), then whoever else travels with it
  const W = withCompany(g), order = [...gearOrder(g).filter(n => W.includes(n)), ...W.filter(n => !gearOrder(g).includes(n))];
  let best = null; for (const n of order){ const q = better(g, n, it); if (q){ best = Object.assign({n}, q); break; } }
  if (!best) return null; const h = g.heroes[best.n], old = h.gear[best.sl]; h.gear[best.sl] = it; delete it.got; delete it.home; delete it.via;
  if (old){ choiceOver(g, best.n, old, it); const left = moveGems(old, it); if (left.length) packGems(g, left, `taken out of ${the(old.name)}`); stow(g, old); }      /* its gems into the new piece, the rest to the pack (iq-m5-353) */
  return best.n;
}
/* a whole set put on together (433): when these loose pieces with what a hero wears make a set whole and the whole beats
   what they wear (sim/guild.js setPlanFor), all of it goes on at once, before any piece is judged by itself. names: who may,
   in order; list: the loose pieces, those put on taken out of it; off(old, it): what becomes of a piece taken off.
   Returns [{who, id}] */
export function wearSets(g, names, list, off){ const out = []; if (!list.some(it => it.set)) return out;
  for (const n of names){ const h = g.heroes[n], Q = h && setPlanFor(g, n, h, null, list); if (!Q) continue;
    for (const q of Q.pick){ if (q.worn) continue; list.splice(list.indexOf(q.it), 1); const old = h.gear[q.sl]; h.gear[q.sl] = wornInSet(g, q.it);
      if (old){ choiceOver(g, n, old, q.it); off(old, q.it); } }
    out.push({who: n, id: Q.id}); }
  return out; }
const coOrder = g => { const W = withCompany(g); return [...gearOrder(g).filter(n => W.includes(n)), ...W.filter(n => !gearOrder(g).includes(n))]; };
/* the pack's own sets, with what has just been handed over (the rider's load); what is handed over and not put on is left in it */
export function packSets(g, given){ const P = fixPack(g), list = [...gearIn(P), ...(given || [])], had = new Set(list), olds = [];
  const done = wearSets(g, coOrder(g), list, (old, it) => { const left = moveGems(old, it); if (left.length) packGems(g, left, `taken out of ${the(old.name)}`); olds.push(old); }); if (!done.length) return done;
  const still = new Set(list); P.items = P.items.filter(it => !had.has(it) || still.has(it)); if (given) given.splice(0, given.length, ...given.filter(it => still.has(it)));
  for (const o of olds) stow(g, o); for (const d of done){ const t = `${d.who} puts on the whole of ${SETS[d.id].name} at ${where(g)}.`; logIt(g, t); if (!given) feed(g, t, {good: true}); } fitPack(g); return done; }
function stow(g, it){ const P = fixPack(g); if (!it.uid) it.uid = 'i' + (g.nextItem++);      // (gear worn since the start has no id yet: without one the Steward could not sell it at home)
  if (!it.got) it.got = {at: g.clock || 0, where: companySpot(g), how: 'worn'}; P.items.push(it); }      // a piece taken off far from the hall travels home too
/* a piece of gear (or a curio, kind 'curio') the Company bought or found away from the hall: worn at once when it is an
   upgrade for someone with the Company, else into the pack. how: 'bought', 'found', 'haul'. Returns who wore it, or null */
export function packGear(g, it, how, from){
  const c = clean(it); if (!c.uid) c.uid = 'i' + (g.nextItem++);
  c.got = {at: g.clock || 0, where: companySpot(g), how: how || 'found'};
  if (c.kind === 'curio'){ stow(g, c); logIt(g, `${The(c.name)}, ${from || `from ${where(g)}`}: in the pack for the archive.`); return null; }
  const who = wearNow(g, c);
  if (who){ logIt(g, `${who} wears ${the(c.name)} at once (${how === 'bought' ? 'bought' : 'found'} at ${where(g)}).`); fitPack(g); return who; }
  stow(g, c); logIt(g, `${The(c.name)} (${c.power}), ${how === 'bought' ? 'bought' : how === 'haul' ? 'brought out of the dungeon' : 'found'} at ${where(g)}.`);
  fitPack(g); return null;
}
/* a piece bought by one of the Company for themselves (iq-m5-143, sim/display.js askBuy): into the pack kept for them
   (KEEP FOR), so nobody else is fitted with it before they put it on */
export function packKeptFor(g, it, n, how){ const c = clean(it); if (!c.uid) c.uid = 'i' + (g.nextItem++); c.got = {at: g.clock || 0, where: companySpot(g), how: how || 'bought'}; c.keepFor = n; c.keepBy = 'you'; stow(g, c);
  logIt(g, `${n} buys ${the(c.name)} at ${where(g)}.`); return c; }
/* where gear goes: into the pack while the Company is away, else the hall's stash (addToStash is passed in to keep the
   stash's own rule) */
export function goods(g, it, how, intoStash){ if (companyAway(g)) return packGear(g, it, how); return intoStash(it); }
export function packGems(g, list, from){
  const P = fixPack(g), now = g.clock || 0;
  for (const q of list || []){ if (P.gems.length >= packCap(g).gems){ addGemsLater(g, q); continue; } P.gems.push({gem: q, got: {at: now, where: companySpot(g)}}); }
  if ((list || []).length) logIt(g, `${list.length === 1 ? `A ${gemName(list[0])}` : `${list.length} gems`} ${from || `from ${where(g)}`}.`);
}
/* a pouch too full: the gem goes with the next carrier home (it rides with any surplus gear); a plain record keeps it */
function addGemsLater(g, q){ const P = fixPack(g); P.gems.push({gem: q, got: {at: g.clock || 0, where: companySpot(g)}, over: true}); }
export function packRelic(g, id, from){ const P = fixPack(g); P.relics.push({id, from, got: {at: g.clock || 0, where: companySpot(g)}}); logIt(g, `${RELICS[id][0]}: ${from}.`);
  feed(g, `A relic! ${from}: ${RELICS[id][0]}. It travels home in the Company's pack, to stand on a podium in the hall.`, {good: true, relic: id}); }
/* gems found or bought: the pack while the Company is away, the forge's pouch at the hall */
export const gemsFound = (g, list, from) => companyAway(g) ? packGems(g, list, from) : addGems(g, list);
/* materials found away (iq-m5-043: the guild's share of an ore pocket in the deep seam): in sacks in the pack while the
   Company is away, into the hall's stores when it is home */
export function matsFound(g, mats, from){ const add = (o, k, n) => { if (n > 0) o[k] = (o[k] || 0) + n; };
  if (!companyAway(g)){ for (const [k, n] of Object.entries(mats)) add(g.materials, k, n); return; }
  const P = fixPack(g); for (const [k, n] of Object.entries(mats)) add(P.mats, k, n); logIt(g, `Materials from ${from}: ${Object.entries(mats).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${k}`).join(', ')}.`); }
/* a relic found: the pack while the Company is away (it is on a podium once home), else straight to the hall */
export const relicFound = (g, id, from) => companyAway(g) ? packRelic(g, id, from) : gainRelic(g, id, from);

/* ---------------------------------------------------------------- the pack's load */
const gearIn = P => P.items.filter(it => it.kind !== 'curio');
const MARKETS = ['market', 'armoury', 'forge', 'tradepost'];
/* keep the pack within its load: sell what nobody can use in a town with a market; else a carrier takes the surplus home;
   with no gold for one, the poorest is salvaged on the road for its materials (carried home in the pack's sacks), never
   left behind. A legendary or ancestral is never sold or left behind (the owner, 12 and 20 Dec): wanted by someone, it
   stays in the pack whatever the load; wanted by nobody, it rides home with the carrier to be salvaged at the hall, or with
   no gold for one is salvaged on the road (its power learned for the Armourer's Roll first) */
export function fitPack(g){
  const P = fixPack(g), gear = gearIn(P); if (gear.length <= packCap(g).gear) return;
  // once full, the load is lightened to half, so a carrier rides with a good load rather than one piece at a time
  const over = gear.length - Math.floor(packCap(g).gear/2), spot = companySpot(g), Pl = placeById(spot), market = Pl && MARKETS.some(s => (Pl.services || []).includes(s));
  const val = it => sellPrice(it), want = new Map(gear.map(it => [it, wantedBy(g, it)]));
  const useless = gear.filter(it => !want.get(it) && !keptFor(g, it)).sort((a, b) => BIG_FIND(a) - BIG_FIND(b) || val(a) - val(b)), rest = gear.filter(it => want.get(it) && !BIG_FIND(it)).sort((a, b) => val(a) - val(b));
  const whole = holdsOf(g).sets;      // (a set waiting to be whole, the rest of it on the way: it stays with the Company, 433)
  const out = [...useless, ...rest].filter(it => !keptFor(g, it) && !it.maker && !whole.has(it.uid)).slice(0, over), take = new Set(out);      // a piece kept for a hero stays in the pack (sim/gear.js)
  if (market){ const sold = out.filter(it => useless.includes(it) && !BIG_FIND(it)); if (sold.length){ let gold = 0; for (const it of sold){ const p = sellPrice(it); gold += p; take.delete(it); noteFate(it, 'sold', {gold: p}); const q = takeGems(it); if (q.length) packGems(g, q, `taken out of ${the(it.name)} before it was sold`); }
      P.items = P.items.filter(it => !sold.includes(it)); earn(g, gold, 'sales'); P.sold += sold.length;
      logIt(g, `Sold ${sold.length === 1 ? the(sold[0].name) : `${sold.length} pieces nobody can use`} in ${Pl.name} for ${gold} gold: the pack was full.`); } }
  const left = out.filter(it => take.has(it)); if (!left.length) return;
  const fee = carrierFee(g, spot);
  if (g.gold >= fee){ P.items = P.items.filter(it => !left.includes(it)); const gems = P.gems.filter(q => q.over); P.gems = P.gems.filter(q => !q.over);
    for (const it of left){ const W = want.get(it) ? wantedWho(g, it) : null; noteFate(it, 'carrier', {who: W && W.who || null}); }      /* (what came of it, for the haul's row) */
    const c = sendCarrier(g, spot, left, fee); if (gems.length) c.cargo.gems = gems.map(q => q.gem); P.sent += left.length;
    logIt(g, `A carrier takes ${left.length === 1 ? the(left[0].name) : `${left.length} pieces`} home from ${placeName(spot)} for ${fee} gold: the pack was full.`); return; }
  // no gold for a carrier: the poorest is salvaged on the road (never left behind, the owner, 20 Dec) until the pack is within its load
  const excess = gearIn(P).length - packCap(g).gear; if (excess <= 0) return;
  const drop = left.filter(it => !it.set).slice(0, excess), mats = {}; if (!drop.length) return;      // (a set piece waits for a carrier: it may be the guild's only one, 433)
  for (const it of drop){ const how = learnPower(g, it) ? 'learned' : 'salvaged', y = salvageGains(g, it); for (const k in y) if (y[k] > 0){ P.mats[k] = (P.mats[k] || 0) + y[k]; mats[k] = (mats[k] || 0) + y[k]; }
    const q = takeGems(it); if (q.length) packGems(g, q, `taken out of ${the(it.name)} before it was salvaged`); noteFate(it, how, {mats: y}); }      /* gems never lost (iq-m5-353) */
  P.items = P.items.filter(it => !drop.includes(it)); P.salv = (P.salv || 0) + drop.length;
  logIt(g, `The pack was full and there was no gold for a carrier: ${drop.length === 1 ? the(drop[0].name) : `${drop.length} of the poorest pieces`} salvaged on the road for ${matList(mats)}.`);
}
const matList = m => listOf(Object.entries(m).filter(([, n]) => n > 0).map(([k, n]) => matWords(k, n, MATERIALS))) || 'nothing';
/* what heroes away from the Company would wear goes home without waiting for a full pack (452; the user, 27 Dec: "so many of
   my guild members wearing uncommon or below even though the company farms so many rares"): from HOME.least such pieces a
   carrier takes them, one every HOME.days at most, never out of a dungeon or an epic; at a forward camp its own messenger does */
export const HOME = {least: 3, days: 3};
export function sendHome(g){ const T = g.realm.trip, P = fixPack(g), day = dayNo(g); if (!companyAway(g) || T.phase === 'delve' || T.phase === 'epic' || day - (P.homeDay ?? -HOME.days) < HOME.days) return 0;
  const with_ = withCompany(g), whole = holdsOf(g).sets, go = gearIn(P).filter(it => { if (keptFor(g, it) || it.maker || whole.has(it.uid)) return false; const W = wantedWho(g, it); return W && W.who && !with_.includes(W.who); }); if (go.length < HOME.least) return 0;
  const spot = companySpot(g), fee = carrierFee(g, spot); if (g.gold < fee*4) return 0;
  P.homeDay = day; P.items = P.items.filter(it => !go.includes(it)); for (const it of go) noteFate(it, 'carrier', {who: wantedWho(g, it).who}); sendCarrier(g, spot, go, fee); P.sent += go.length;
  logIt(g, `A carrier takes ${go.length} pieces home from ${placeName(spot)} for ${fee} gold: heroes of the guild will wear them.`); return go.length; }
/* the Company rests in a town with a market to sell (14 Dec, sim/camps.js campReturn): what nobody can use is sold there, its
   gems taken out first; returns the pieces sold */
export function sellUseless(g, place){
  const P = fixPack(g), Pl = placeById(place); if (!Pl || !MARKETS.some(s => (Pl.services || []).includes(s))) return 0;
  const sold = gearIn(P).filter(it => !wantedBy(g, it) && !keptFor(g, it) && !it.maker && !BIG_FIND(it)); if (!sold.length) return 0; let gold = 0;      /* (a legendary or ancestral is never sold: it rides home to be salvaged, the owner, 20 Dec) */
  for (const it of sold){ const p = sellPrice(it); gold += p; noteFate(it, 'sold', {gold: p}); const q = takeGems(it); if (q.length) packGems(g, q, `taken out of ${the(it.name)} before it was sold`); }
  P.items = P.items.filter(it => !sold.includes(it)); earn(g, gold, 'sales'); P.sold += sold.length;
  feed(g, `In ${Pl.name} the Company sells ${sold.length === 1 ? the(sold[0].name) : `${sold.length} pieces nobody can use`} for ${gold} gold.`);
  logIt(g, `Sold ${sold.length === 1 ? the(sold[0].name) : `${sold.length} pieces nobody can use`} in ${Pl.name} for ${gold} gold.`);
  return sold.length; }
/* is the pack within its bounds (the policing engine) */
export function packFaults(g){
  const P = (g.company && g.company.pack) || null, out = []; if (!P) return out;
  if (gearIn(P).filter(it => !BIG_FIND(it)).length > packCap(g).gear) out.push(`the Company's pack holds ${gearIn(P).length} pieces of gear (at most ${packCap(g).gear})`);
  if (P.gems.filter(q => !q.over).length > packCap(g).gems) out.push(`the Company's pack holds ${P.gems.length} gems (at most ${packCap(g).gems})`);
  if (P.items.filter(it => it.kind === 'curio').length > PACK.curios) out.push(`the Company's pack holds too many curios`);
  for (const it of P.items) if (!it.got) out.push(`${it.name} is in the pack without saying where it was got`);
  return out;
}

/* ---------------------------------------------------------------- out of the pack */
/* the Company is home at the hall: everything is unpacked (gear to the stash, gems to the forge's pouch, relics to the
   podiums, curios to the archive's cabinet), then the Steward clears what nobody can use */
export function unpackHall(g){
  const P = fixPack(g), now = g.clock || 0, n = {gear: 0, gems: 0, relics: [], curios: 0};
  const mats = Object.entries(P.mats || {}).filter(([, v]) => v > 0);
  if (!P.items.length && !P.gems.length && !P.relics.length && !mats.length) return null;
  P.homes = [...(P.homes || []), now].slice(-6);      // when the Company came home with it (the continuity engine checks against these)
  for (const it of P.items){ it.home = now; it.via = 'company';
    if (it.kind === 'curio'){ (g.cabinet || (g.cabinet = [])).push(it); n.curios++; continue; }
    g.stash.push(it); n.gear++; }
  if (P.gems.length){ addGems(g, P.gems.map(q => q.gem)); n.gems = P.gems.length; }
  for (const r of P.relics){ gainRelic(g, r.id, r.from); n.relics.push(RELICS[r.id][0]); }
  for (const [k, v] of mats) g.materials[k] = (g.materials[k] || 0) + v;
  P.items = []; P.gems = []; P.relics = []; P.mats = {};
  const parts = [n.gear ? `${n.gear} piece${n.gear > 1 ? 's' : ''} of gear` : '', n.gems ? `${n.gems} gem${n.gems > 1 ? 's' : ''}` : '', n.curios ? `${n.curios} curio${n.curios > 1 ? 's' : ''} for the archive` : '', mats.length ? 'sacks of materials for the forge' : ''].filter(Boolean);
  if (parts.length) feed(g, `Home at the hall, the Company unpacks: ${listOf(parts)}.`);
  logIt(g, `Unpacked at the hall: ${listOf(parts.concat(n.relics)) || 'nothing'}.`);
  if (n.gear) tidy(g);
  return n;
}
/* resting at a forward camp: the gear goes into the camp's small stash (its messenger rides on to the hall what nobody there
   wears); gems, relics and curios stay in the pack until the hall */
export function unpackCamp(g){
  const C = theCamp(g), P = fixPack(g); if (!C) return 0; const gear = gearIn(P), cur = P.items.filter(it => it.kind === 'curio'), mats = Object.entries(P.mats || {}).filter(([, v]) => v > 0);
  if (!gear.length && !cur.length && !P.gems.length && !P.relics.length && !mats.length) return 0;
  for (const it of gear){ it.via = 'camp'; C.stash.push(it); }
  // (14 Dec, the user: "unload and let the guild staff carry it back"): the rest of the load waits for the camp's carrier home
  const H = C.haul || (C.haul = {gems: [], relics: [], curios: [], mats: {}});
  for (const q of P.gems) H.gems.push(q.gem); for (const r of P.relics) H.relics.push({id: r.id, from: r.from}); for (const it of cur) H.curios.push(it);
  for (const [k, v] of mats) H.mats[k] = (H.mats[k] || 0) + v;
  const parts = [gear.length ? `${gear.length} piece${gear.length > 1 ? 's' : ''} of gear into its stash` : '', P.gems.length ? `${P.gems.length} gem${P.gems.length > 1 ? 's' : ''}` : '', P.relics.length ? `${P.relics.length === 1 ? 'a relic' : P.relics.length + ' relics'}` : '', cur.length ? `${cur.length} curio${cur.length > 1 ? 's' : ''}` : '', mats.length ? 'sacks of materials' : ''].filter(Boolean);
  P.items = []; P.gems = []; P.relics = []; P.mats = {};
  logIt(g, `Unpacked at the forward camp: ${listOf(parts)}; the guild's carriers take home what nobody here needs.`);
  return gear.length + cur.length;
}

/* ---------------------------------------------------------------- robbers */
/* the whole Company beaten on the road: the attackers take what they can carry off from the pack too (a third of the
   gear, three pieces at most, and half the gems); never a relic or a curio (hard but fair: no keepsake lost for good) */
export function robPack(g, seed){
  const P = fixPack(g), gear = gearIn(P); if (!gear.length && !P.gems.length) return null;
  const r = rng(hashSeed('robpack', seed >>> 0, g.realm.seed)), n = Math.min(3, Math.ceil(gear.length/3)), took = [];
  const pool = gear.slice(); for (let i = 0; i < n && pool.length; i++){ const it = pool.splice(Math.floor(r()*pool.length), 1)[0]; took.push(it); }
  P.items = P.items.filter(it => !took.includes(it)); const gl = Math.floor(P.gems.length/2); if (gl) P.gems.splice(0, gl); P.lost += took.length; gemSpent(gl + took.reduce((a, it) => a + (it.sockets || []).filter(Boolean).length, 0), 'robbed');
  const parts = [took.length ? (took.length === 1 ? the(took[0].name) : `${took.length} pieces of gear`) : '', gl ? `${gl === 1 ? 'a gem' : gl + ' gems'}` : ''].filter(Boolean);
  if (!parts.length) return null;
  const text = `The attackers went through the Company's pack too, and made off with ${listOf(parts)}.`;
  feed(g, text, {bad: true}); logIt(g, `Robbed on the road: ${listOf(parts)}.`);
  return {took, gems: gl};
}

/* ---------------------------------------------------------------- reading it */
/* the pack in a line (the Company sheet) */
export function packLine(g){
  const P = fixPack(g), gear = gearIn(P).length, cur = P.items.length - gear;
  const sacks = Object.values(P.mats || {}).some(v => v > 0);
  if (!gear && !P.gems.length && !P.relics.length && !cur && !sacks) return companyAway(g) ? 'The pack is empty.' : 'The Company is at the hall: the pack is unpacked.';
  const parts = [gear ? `${gear} of ${packCap(g).gear} pieces of gear` : '', P.gems.length ? `${P.gems.length} gem${P.gems.length > 1 ? 's' : ''}` : '', P.relics.length ? `${P.relics.length === 1 ? 'a relic' : P.relics.length + ' relics'}` : '', cur ? `${cur} curio${cur > 1 ? 's' : ''}` : '', sacks ? 'sacks of materials' : ''].filter(Boolean);
  return `In the pack: ${listOf(parts)}.`;
}
/* the pack put on again (iq-m5-324b, the user's point 7: pieces "For Brynja" found a dungeon before still sat in the pack
   through the next contract): what the Company carries is tried again on those with it at every stop out of a dungeon
   (the camp, the road, a town; sim/couriers.js couriersHour each hour), in the order gear goes, so a piece that has become
   the better one, by a level gained or a piece worn out of the way, goes on at once. Returns how many went on */
export function refitPack(g){ const T = g.realm && g.realm.trip; if (!companyAway(g) || !T || T.phase === 'delve' || T.phase === 'epic') return 0;
  let n = packSets(g).length; const P = fixPack(g); P.refitAt = g.clock || 0;      // (when it was last tried on: the continuity engine's look)
  for (const it of gearIn(P).slice().sort((a, b) => b.power - a.power)){ if (it.keepFor && g.heroes[it.keepFor] && !withCompany(g).includes(it.keepFor)) continue;
    const i = P.items.indexOf(it); if (i < 0) continue; P.items.splice(i, 1); const who = wearNow(g, it);
    if (who){ n++; logIt(g, `${who} puts on ${the(it.name)} from the pack at ${where(g)}.`); } else P.items.splice(i, 0, it); }
  return n; }
/* a packed piece that one of the Company could put on now and gains by, by the Steward's own bar (the police) */
export const packUnfitted = g => { if (!companyAway(g)) return []; return gearIn(fixPack(g)).filter(it => !(it.keepFor && g.heroes[it.keepFor] && !withCompany(g).includes(it.keepFor)) && withCompany(g).some(n => better(g, n, it))); };
/* uid -> the first of those with the Company (in the order of service) who would put the piece on now */
export const packUnfitWho = g => { const m = new Map(); if (!companyAway(g)) return m; const W = withCompany(g), co = [...gearOrder(g).filter(n => W.includes(n)), ...W.filter(n => !gearOrder(g).includes(n))];
  for (const it of packUnfitted(g)){ const n = co.find(x => better(g, x, it)); if (n) m.set(it.uid, n); } return m; };
/* what becomes of a packed piece, in a short tag for its row on the Company sheet's PACK, and why in plain words for when
   the row is tapped (the item card, view/itemcard.js). One rule (the user, 14 Dec: "it's either better or it's not. if no,
   pass to the next hero that needs it and it's better gear, if not, scrap, if not worth the scrap, sell"): on one of the
   Company at the next stop when better for them, else to the first hero in the guild it is better for, else scrapped, or
   sold when scrapping it gives the guild nothing it needs. A piece you kept for a hero by your own hand stays theirs.
   {tag, why}; read once a while for each piece (it weighs every hero) */
const TAGS = new WeakMap();
export function packTag(g, it){ const C = TAGS.get(g) || (TAGS.set(g, new Map()), TAGS.get(g)), key = `${it.uid}|${Math.floor((g.clock || 0)/75)}|${it.keepFor || ''}|${it.wearOn || ''}`, c = C.get(it.uid);
  if (c && c.key === key) return c.v; const v = packTagNow(g, it); C.set(it.uid, {key, v}); if (C.size > 200) C.clear(); return v; }
function packTagNow(g, it){
  const got = it.got || {}, how = got.how === 'bought' ? 'Bought' : got.how === 'worn' ? 'Taken off' : 'Found', at = ` ${how} at ${placeName(got.where || 'hall')}.`;
  const out = (tag, why, k, who) => ({tag, why: why + at, k, who});      // (k, who: what becomes of it, for the item card's line, 433)
  if (ordered(g, it)) return out(`For ${it.keepFor}, your order`, orderLine(g, it), 'kept', it.keepFor);
  if (it.keepFor && g.heroes[it.keepFor] && it.keepBy === 'you') return out(`Kept for ${it.keepFor}`, `You kept it for ${it.keepFor}: nobody sells it or gives it to anyone else.`, 'kept', it.keepFor);
  const W = withCompany(g);
  for (const n of gearOrder(g)){ const h = g.heroes[n]; if (!h || !canUse(h.cls, it, h.lv || 1)) continue; const sl = slotFor({cls: h.cls, gear: h.gear || {}}, it), cur = (h.gear || {})[sl];
    const F = fitGain(h, it, sl); if (!F.ok) continue; const up = cur ? `${Math.max(1, Math.round(F.gain*100))}% better for ${n} than ${the(cur.name)}` : `${n} has nothing there yet`;
    if (!stewardMayFit(g, cur, it)) return out(`For ${n}, yours to put on`, `${up.replace(/^./, c => c.toUpperCase())}. ${cur && cur.pinned ? `You chose ${the(cur.name)} over it.` : 'You handle gear yourself on the CHARTER.'}`, 'yours', n);
    return W.includes(n) ? out(`For ${n}, next stop`, `${up.replace(/^./, c => c.toUpperCase())}: it goes on at the next stop out of a dungeon.`, 'stop', n) : out(`For ${n}, at the hall`, `${up.replace(/^./, c => c.toUpperCase())}: ${n} gets it when the Company is home.`, 'hall', n); }
  if (lastOf(g, it)) return out('Kept for its set', 'The guild has no spare of this set piece: it rides home and waits there for the rest of its set.', 'set');
  return scrapOrSell(g, it) === 'scrap' ? out('To scrap', 'Better for nobody in the guild: scrapped at the hall for materials the guild can use.', 'scrap') : out('To sell', 'Better for nobody in the guild, and scrapping it gives nothing the guild needs: sold in a market town or at home.', 'sell'); }
/* the tag alone (older callers and the police) */
export const packWhy = (g, it) => packTag(g, it).tag;
export { CAMP_TUNE };
