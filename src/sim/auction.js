/* The auction house in Highmoor (Treasury K3, iq-m5-045; the spec docs/m5-treasury-spec.md). Once a week the
   auctioneers of the capital sell four to six rare lots: perfect gems, mastery tomes, unique pieces, a master
   craftsman's contract and, now and then, a relic nobody holds (never a sure thing: a relic comes to the block only
   when one of the dealers' share is free, about one week in eight; round 6: the auction draws only from that share,
   sim/relics.js relicShare, so it never empties the dungeons and the roads, and the Steward bids on a relic only while a
   podium waits for it). Each lot has a reserve. The rival guilds bid by their gold and what they
   want (simulated, seeded); the guild bids by a highest bid set on the auction sheet before the sale, or the Steward
   sets one by the Purse (Arm), out of what is left over. The highest bid wins at one step over the next (or the
   reserve); the guild pays only for what it wins, and only if the coffers hold it when the hammer falls. Under the Save
   Purse (iq-m5-127) the Steward bids on one relic lot a ledger season (stewardRelicBid). What the guild
   wins travels to the hall with the auction house's carrier (sim/couriers.js); a relic a rival wins is theirs (worth
   raiding them for in M6). Prices rise with the guilds' wealth, and every reserve with the guild's price scale.
   The sale: the last day of each week (days 7, 14, 21...), at the eighth hour of the evening.
   State: g.realm.auction = {week, bids: {lot: {max, by}}, done: {week: true}, results: [{week, day, lots}]}. */
import { awardNamed } from './renownplay.js';      /* the Hammer-Price Signet (iq-m5-353) */
import { whole } from './numfmt.js';
import { rng, hashSeed } from './rng.js';
import { HOUR, DAY, dayNo, powerCap, gradeOfLevel, capRarity, rankIndex } from './realm.js';
import { guildLevel } from './hall.js';
import { makeItem, canUse, score, slotFor } from './items.js';
import { GEMS, gemName, MASTERS, fixForge, tierOf } from './forge.js';
import { RARE, skillOf } from './skills.js';
import { RELICS, freeRelics, fixRelics, podiums } from './relics.js';
import { trePrice, trePay, treNote, treFeed, stewardMay, stewardActed, treSurplus, treFloor, TRE_TUNE, fixTreasury } from './treasury.js';
import { sendGoods } from './couriers.js';

export const AUCTION = {place: 'highmoor', hour: 20, lots: [4, 6], step: .05, rank: 3,
  reserve: {gem: 3500, tome: 9000, item: 14000, master: 10000, relic: 40000},
  weight: [['gem', 3], ['tome', 2], ['item', 2.5], ['master', 1]], relicChance: .125};
export const LOT_WORD = {gem: 'Perfect gem', tome: 'Mastery tome', item: 'Unique piece', master: 'Master\'s contract', relic: 'Relic'};
const weekOf = g => Math.floor((dayNo(g) - 1) / 7);
/* the sale's hour (in hours since the start) for a week */
export const saleHour = w => (w*7 + 6)*24 + AUCTION.hour;
export function fixAuction(g){ const R = g.realm; if (!R) return null; const A = R.auction || (R.auction = {}); if (!A.bids) A.bids = {}; if (!A.done) A.done = {}; if (!Array.isArray(A.results)) A.results = []; return A; }

/* this week's lots as announced (read only: the sim announces them at the week's first hour): [{id, k, name, reserve, ...}] */
export function lotsFor(g, w){ if (w == null) w = weekOf(g); const A = (g.realm && g.realm.auction) || {}; return A.cache && A.cache.w === w ? A.cache.lots : []; }
/* the auctioneers announce a week's lots (seeded by the week and the guild as it stands that hour) */
function announce(g, w){
  const A = fixAuction(g); if (A.cache && A.cache.w === w) return A.cache.lots;
  const r = rng(hashSeed('auction', g.realm.seed || 0, w)), n = r.int(AUCTION.lots[0], AUCTION.lots[1]), out = [], lv = Math.max(1, guildLevel(g)), F = fixForge(g);
  const block = freeRelics(g, 'block');      // the dealers' share of the realm's relics only (sim/relics.js): the road's and the dark's are never sold off here
  if (block.length && r() < AUCTION.relicChance){ const id = r.pick(block); out.push({k: 'relic', relic: id, name: RELICS[id][0]}); }
  const freeMasters = Object.keys(MASTERS).filter(id => !F.masters.includes(id));
  while (out.length < n){ let k = r.weighted(AUCTION.weight);
    if (k === 'master' && (!freeMasters.length || out.some(q => q.k === 'master'))) k = 'gem';
    if (k === 'gem'){ const gk = r.pick(Object.keys(GEMS)), gem = gk === 'onyx' ? {k: gk, t: 2, fam: r.pick(['undead', 'cultist', 'beast'])} : {k: gk, t: 2}; out.push({k, gem, name: `a ${gemName(gem).toLowerCase()}`}); }
    else if (k === 'tome'){ const cls = r.pick(Object.keys(RARE)), ids = Object.keys(RARE[cls]).filter(id => RARE[cls][id][1] === 'M'); if (!ids.length) continue; const id = r.pick(ids); out.push({k, tome: id, cls, name: `the tome of ${skillOf(id).name}`}); }
    else if (k === 'item'){ const rar = capRarity(Math.max(1, gradeOfLevel(lv + 3)), r() < .3 ? 'anc' : 'leg'), it = makeItem(r, lv + 3, 0, rar); it.power = Math.min(it.power, powerCap(lv + 2, rar)); out.push({k, item: it, name: it.name}); }
    else if (k === 'master'){ const id = r.pick(freeMasters); out.push({k, master: id, name: `${MASTERS[id].name}'s contract`}); } }
  out.forEach((q, i) => { q.id = `w${w}l${i}`; q.reserve = trePrice(g, AUCTION.reserve[q.k], q.k === 'item' && q.item.rar === 'anc' ? 1.4 : 1, 100); });
  A.cache = {w, lots: out}; return out;
}
/* the guild's highest bid on a lot (0 when none) */
export const bidOn = (g, lotId) => ((fixAuction(g).bids[lotId] || {}).max) || 0;
/* set (or clear, with 0) the guild's highest bid on a lot this week; the player's own bids by courier-letter are free */
export function setBid(g, lotId, max, by){
  const A = fixAuction(g), lot = lotsFor(g).find(q => q.id === lotId); if (!lot) return 'That lot is not for sale this week.';
  if (A.done[weekOf(g)]) return 'This week\'s sale is over.';
  if (!max){ delete A.bids[lotId]; return null; }
  if (max < lot.reserve) return 'Below the reserve.';
  A.bids[lotId] = {max: Math.round(max), by: by || 'you'}; return null;
}
/* what a lot is worth to the guild (the Steward's view): a highest bid, or 0 to let it go */
function worth(g, lot){
  const R = lot.reserve;
  if (lot.k === 'relic') return fixRelics(g).owned.length < podiums(g) + 2 ? Math.round(R * 2.2) : 0;      // only while a podium waits for it (or nearly): no hoarding
  if (lot.k === 'master') return tierOf(g) ? Math.round(R * 1.6) : 0;
  if (lot.k === 'gem') return (g.gems || []).length < 6 ? Math.round(R * 1.4) : 0;
  if (lot.k === 'tome'){ const S = skillOf(lot.tome), can = S && Object.values(g.heroes).some(h => h.cls === S.cls && (h.lv || 1) >= (RARE[S.cls][lot.tome][2] || 0) - 5); return can ? Math.round(R * 1.8) : 0; }
  if (lot.k === 'item'){ let up = 0; for (const h of Object.values(g.heroes)){ if (!canUse(h.cls, lot.item, (h.lv || 1) + 2)) continue; const cur = h.gear[slotFor({cls: h.cls, gear: h.gear}, lot.item)]; up = Math.max(up, score(lot.item, h.cls)/Math.max(1, score(cur, h.cls)) - 1); }
    return up > .15 ? Math.round(R * (1.2 + Math.min(.8, up))) : 0; }
  return 0;
}
/* the Steward (Arm) sets its bids once a week, within what is left over */
export function stewardBids(g){
  const A = fixAuction(g), w = weekOf(g); if (A.stewardWeek === w || A.done[w] || rankIndex(g.realm.rank) < AUCTION.rank) return false;
  const C = g.charter || {}; if (C.stewardBuilds === false || (C.purse || 'Arm') !== 'Arm') return false;
  let room = Math.floor(treSurplus(g) / (TRE_TUNE.margin.Arm || 1.6)), any = false;
  for (const lot of announce(g, w).slice().sort((a, b) => (b.k === 'relic') - (a.k === 'relic') || b.reserve - a.reserve)){
    if (bidOn(g, lot.id)) continue; const v = worth(g, lot); if (!v || v > room) continue;
    A.bids[lot.id] = {max: v, by: 'steward'}; room -= v; any = true; }
  A.stewardWeek = w; if (any) stewardActed(g);
  return any;
}
/* a relic for the guild's keeping (iq-m5-127, the user, 4 Nov: "the Steward bids on one relic lot a season, under the
   Save purse"; the realism audit found the guild won none of 66 relic lots): under the Save Purse, while the Charter lets
   the Steward spend (BUILDING AND HIRING), it bids on the week's relic lot, one lot a ledger season at most, up to a
   ceiling by the guild's price scale (trePrice: `k` times the relic's base reserve) and only while the gold left over
   above the Treasury's floor (treFloor: twice the reserve and the next room's want) covers the ceiling `margin` times, and
   only while the dealers' share keeps `keep` relics free (round 6: relics never run out for the auction); at
   the hammer it pays only while that holds still (else it bows out), booked as the ledger's Treasury (trePay) */
export const SAVE_RELIC = {k: 2.4, margin: 1.25, keep: 3};      // keep: the dealers' free relics there must be (this one among them), so the auction never runs dry for the rest (round 6)
export const seasonOf = g => Math.floor((dayNo(g) - 1) / TRE_TUNE.season);
export function stewardRelicBid(g){
  const A = fixAuction(g), w = weekOf(g); if (A.done[w] || rankIndex(g.realm.rank) < AUCTION.rank) return false;
  const C = g.charter || {}; if (C.stewardBuilds === false || (C.purse || 'Arm') !== 'Save') return false;
  if (A.saveSeason === seasonOf(g) || fixTreasury(g).lastAct === dayNo(g)) return false;      // (one a season; and one Treasury act a day, as stewardMay)
  const lot = announce(g, w).find(q => q.k === 'relic'); if (!lot || bidOn(g, lot.id) || freeRelics(g, 'block').length < SAVE_RELIC.keep) return false;
  // the ceiling is today's (trePrice): a lot whose reserve was set when prices stood higher (the Cult's fear, iq-m5-289)
  // and now asks more than it is let pass, never bid up to its reserve past the ceiling
  const max = trePrice(g, AUCTION.reserve.relic, SAVE_RELIC.k, 100); if (lot.reserve > max) return false;
  if (treSurplus(g) < max*SAVE_RELIC.margin) return false;
  A.bids[lot.id] = {max, by: 'steward', save: true}; A.saveSeason = seasonOf(g); stewardActed(g);
  treNote(g, 'auction', `The Steward bids on ${lot.name} at the Highmoor auction, for the guild's keeping (Save)`);
  return true;
}
/* the rivals' bids on a lot at the sale: [{q, max}] (seeded by the lot; by their gold and their wants) */
function rivalBids(g, lot){
  const list = ((g.realm.rivals || {}).list || []).filter(q => q.alive && (q.gold || 0) > lot.reserve*8), out = [];      // only a guild with gold to spare bids (it never bids itself poor)
  for (const q of list){ const r = rng(hashSeed('rivalbid', g.realm.seed || 0, lot.id, q.id)), want = lot.k === 'relic' ? .7 : lot.k === 'master' ? .3 : .45;
    if (r() > want) continue; const rich = Math.min(1.4, (q.gold || 0) / (lot.reserve * 6));
    const max = Math.round(lot.reserve * (1 + r() * (.4 + rich))); if (max <= (q.gold || 0) * .2) out.push({q, max}); }
  return out;
}
/* each hour: the hammer falls at the sale's hour */
export function auctionHour(g){
  const A = fixAuction(g), H = g.realm.lastHour != null ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR), w = Math.floor(H/24/7);
  if (rankIndex(g.realm.rank) < AUCTION.rank) return null;      // the auctioneers deal with guilds of rank C and up
  if (!(A.cache && A.cache.w === w)) announce(g, w);
  if (A.done[w] || H < saleHour(w)) return null;
  A.done[w] = true; for (const k of Object.keys(A.done)) if (+k < w - 8) delete A.done[k];
  const lots = lotsFor(g, w), res = [], won = {items: [], gems: [], tomes: [], relics: [], masters: []}, ours = [];
  for (const lot of lots){
    const bids = rivalBids(g, lot).map(b => ({who: b.q.name, q: b.q, max: b.max}));
    const mine = A.bids[lot.id]; if (mine && mine.max >= lot.reserve && g.gold >= Math.min(mine.max, lot.reserve)) bids.push({who: '«G»', us: true, max: mine.max, by: mine.by, save: !!mine.save});
    bids.sort((a, b) => b.max - a.max || (a.us ? -1 : 1));
    let top = bids[0];
    // the guild pays only what the coffers hold when the hammer falls (the Steward never below what it keeps)
    const priceOf = (i) => Math.max(lot.reserve, Math.min(bids[i].max, bids[i + 1] ? bids[i + 1].max + Math.round(lot.reserve*AUCTION.step) : lot.reserve));
    if (top && top.us && (g.gold < priceOf(0) || (top.save && g.gold - priceOf(0) < treFloor(g)))){ bids.shift(); top = bids[0]; }      // (a Save bid never takes the coffers under the Treasury's floor, iq-m5-127)
    if (!top){ res.push({id: lot.id, name: lot.name, k: lot.k, winner: null, price: 0}); continue; }
    const price = priceOf(0);
    if (top.us){ trePay(g, price, 'auction', `Won at the auction: ${lot.name}`); res.push({id: lot.id, name: lot.name, k: lot.k, winner: 'us', price, by: top.by}); ours.push(lot.name);
      if (lot.k === 'item'){ const it = Object.assign({}, lot.item); won.items.push(it); } else if (lot.k === 'gem') won.gems.push(lot.gem); else if (lot.k === 'tome') won.tomes.push(lot.tome); else if (lot.k === 'relic') won.relics.push({id: lot.relic, from: 'Won at the Highmoor auction'}); else if (lot.k === 'master') won.masters.push(lot.master); }
    else { top.q.gold -= price; if (lot.k === 'relic') top.q.relics = (top.q.relics || []).concat([lot.relic]); res.push({id: lot.id, name: lot.name, k: lot.k, winner: top.who, price}); } }
  A.results.push({week: w, day: dayNo(g), lots: res}); if (A.results.length > 4) A.results.shift();
  for (const k of Object.keys(A.bids)) if (k.startsWith('w' + w + 'l') || +k.slice(1, k.indexOf('l')) < w) delete A.bids[k];
  if (ours.length) sendGoods(g, AUCTION.place, won, 'auction');
  if (ours.length) awardNamed(g, 'auction', null, s => treFeed(g, 'The auction house marks the guild\'s first win with a gift. ' + s, {good: true}));      /* the Hammer-Price Signet (iq-m5-353), once */
  const sold = res.filter(q => q.winner), line = sold.length ? sold.map(q => `${q.name} to ${q.winner === 'us' ? 'the guild' : q.winner} for ${whole(q.price)}`).join('; ') : 'nothing met its reserve';
  treFeed(g, `The Highmoor auction: ${line}.${ours.length ? ' The auction house\'s carrier sets out for the hall with what the guild won.' : ''}`, {good: ours.length > 0});
  treNote(g, 'auction', ours.length ? `Won at auction: ${ours.join(', ')}` : 'The auction: nothing won');
  return res;
}
/* the last sale's results, for the sheet */
export const lastSale = g => fixAuction(g).results.slice(-1)[0] || null;
export const weekNow = weekOf;
export const hoursToSale = g => { const H = g.realm.lastHour != null ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR); return saleHour(Math.floor(H/24/7)) - H; };
export { DAY };
