/* Couriers (iq-m5-035, the user, 29 Oct): "from the hall or the Guild screen the player can send a courier to a known
   town's services (buy, hire, order): slower, a fee, and the goods or recruits travel back along the real roads",
   "seen as a lone rider within the realm map's crowd budget. On arrival they are added; a recruit walks into the hall."
   "The Steward may use couriers by the Purse." "Continuity: nothing arrives without travelling."
   Three kinds of traveller go through here (g.realm.couriers.list):
   - courier: a rider from the hall to a town and back. The fee is paid when it sets out; at the town it buys what was
     asked for if it is still there (stock changes with the window) and pays for it then; it rides home with the goods
     and any recruits riding beside it; on reaching the hall they are added (the stash, the draughts, the gem pouch,
     the skill book, the stables) and the recruits join the guild.
   - walk: a recruit hired in person in a town, making their own way to the hall by road and coach; they join on arrival.
   - messenger: the forward camp's rider (sim/camps.js), taking what the Company does not need to the hall's stash.
   Times follow sim/travel.js: the same roads, coaches and nights as the Company (a lone rider on a good horse covers
   the ground quicker: COURIER.pace). Everything is decided when it happens from the guild's state, and nothing rolls
   dice, so a courier's journey plays the same whether watched, fast-forwarded or caught up after time away. */
import { isFront, isHealer } from './classes.js';
import { placeById } from './world.js';
import { DAY, HOUR, dayNo, along } from './realm.js';
import { letBe } from './treasury.js';
import { rosterCap, guildBeds, guildLevel } from './hall.js';
import { anyCls } from './classes.js';
import { TRAITS } from './people.js';
import { priceScale, fixTown } from './town.js';
import { pathBetween, legHours, placeName, placePt } from './company.js';
import { withNights, legAt } from './travel.js';
import { spend } from './ledger.js';
import { reserve } from './steward.js';
import { addGems } from './forge.js';
import { gainBook } from './skills.js';
import { rng, hashSeed } from './rng.js';
import { shelf, recruitsAt, gemsAt, bookAt, mountAt, draughtCost, DRAUGHT_CAP, fixSvc, joinGuild, bedsFree, autoBedsFree, knownPlaces, courierPlaces, inPersonOnly, servicesAt, SERVICE_USE } from './services.js';
import { tidy } from './guild.js';
import { STABLE } from './town.js';
import { order as logOrder, theCamp, nearCamp, campGave, toCamp, campWants } from './camps.js';
import { hhFx } from './household.js';
import { gainRelic } from './relics.js';
import { fixForge, MASTERS } from './forge.js';
import { holdsOf } from './gearfirst.js';      // what the stash holds for the Company (iq-m5-324b)
import { fitMode, wearOrders, fillChoices } from './gear.js';
import { packGear, companySpot, withCompany, companyAway, refitPack, packSets } from './pack.js';
import { SETS } from './setdata.js';

/* the tuning: the fee is base gold plus perHour for every hour on the road (by the guild's level, like every price),
   min at the least; a rider is pace of the Company's time on the same roads; shop: hours in the town; at most max out
   at once */
export const COURIER = {base: 10, perHour: 1.2, min: 3, pace: .6, shop: 2, max: 3};
export function fixCouriers(g){ const R = g.realm; if (!R) return null; const C = R.couriers || (R.couriers = {n: 1, list: [], log: []}); if (!C.list) C.list = []; if (!C.log) C.log = []; return C; }
const hourOfDay = t => ((t || 0) % DAY) / HOUR;
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
/* a leg of a journey at a rider's pace (or a walker's), with the nights by the road: {pts, legs, hours} */
function leg(g, a, b, at, pace){
  const p = pathBetween(a, b, g), q = p.slice(); q.legs = p.legs; q.hours = legHours(g, p) * (pace || 1); q.fare = p.fare;
  const w = withNights(q, hourOfDay(at)); return {pts: p.map(x => x.slice()), legs: w.legs || null, hours: Math.max(.5, w.hours || q.hours)};
}
/* what a courier to a place would cost and take now: {fee, out, back, hours} (hours there and back with the shopping) */
export function courierPlan(g, place){
  if (inPersonOnly(placeById(place))) return null;      // (a caravan, a fair or a war camp: in person only, iq-m5-327)
  // the household's own couriers ride for less and a little quicker (sim/household.js)
  const F = hhFx(g), pace = COURIER.pace*F.courierPace, now = g.clock || 0, out = leg(g, 'hall', place, now, pace), back = leg(g, place, 'hall', now + (out.hours + COURIER.shop)*HOUR, pace);
  const fee = Math.max(COURIER.min, Math.round((COURIER.base + COURIER.perHour*(out.hours + back.hours)) * priceScale(g) * F.courierFee));
  return {fee, out, back, hours: out.hours + COURIER.shop + back.hours};
}
/* the couriers out now (and the walkers and messengers) */
export const couriersOut = g => (fixCouriers(g) || {list: []}).list.filter(c => c.state !== 'done');
export const riders = g => couriersOut(g).filter(c => c.kind === 'courier').length;
/* what an order line costs at the town now (null when it is gone): the order lines are {k, svc, uid|key|n} */
export function lineNow(g, place, o){
  const L = lineRaw(g, place, o); if (L) L.price = Math.round(L.price*hhFx(g).order);      // the household's clerks write the orders (sim/household.js)
  return L;
}
function lineRaw(g, place, o){
  if (o.k === 'item'){ const it = shelf(g, place, o.svc).find(q => q.uid === o.uid); return it ? {price: it.price, it} : null; }
  if (o.k === 'recruit'){ const p = recruitsAt(g, place, o.svc).find(q => q.key === o.key); return p ? {price: p.fee, rec: p} : null; }
  if (o.k === 'draughts') return {price: draughtCost(g, place) * o.n};
  if (o.k === 'gem'){ const q = gemsAt(g, place).find(z => z.key === o.key); return q ? {price: q.price, gem: q} : null; }
  if (o.k === 'book'){ const b = bookAt(g, place, o.key); return b && b.key === o.key ? {price: b.price, book: b} : null; }
  if (o.k === 'mount'){ const m = mountAt(g, place, o.tier); return m && m.tier === o.tier ? {price: m.price, mount: m} : null; }
  return null;
}
/* why a courier cannot go now, or null */
export function whyNoCourier(g, place, lines){
  if (inPersonOnly(placeById(place))) return 'Only while the Company is there: no courier rides to a place that moves on.';
  if (!knownPlaces(g).includes(place)) return 'The guild does not know that town yet.';
  if (riders(g) >= COURIER.max) return `${COURIER.max} couriers are already on the road.`;
  if (!lines || !lines.length) return 'Choose something for the courier to buy, hire or order.';
  const P = courierPlan(g, place); if (g.gold < P.fee) return 'Not enough gold for the courier\'s fee.';
  const hires = lines.filter(o => o.k === 'recruit').length; if (hires > bedsFree(g)) return 'No free beds at the hall for that many recruits.';
  return null;
}
/* send a courier (the player's order, or the Steward's): pays the fee, sets out from the hall now; returns the courier
   or null (why: whyNoCourier) */
export function sendCourier(g, place, lines, by){
  const why = whyNoCourier(g, place, lines); if (why) return null;
  const C = fixCouriers(g), P = courierPlan(g, place), now = g.clock || 0;
  spend(g, P.fee, 'couriers');
  const orders = lines.map(o => { const L = lineNow(g, place, o); return Object.assign({}, o, {snap: L && o.k !== 'draughts' ? L : null, name: o.name || (L && (L.it ? L.it.name : L.rec ? L.rec.name : L.gem ? L.gem.name : L.book ? `a ${L.book.cls}'s skill book` : L.mount ? L.mount.name : null)) || o.name, price: L ? L.price : o.price, rec: L && L.rec ? L.rec : o.rec || null}); });
  const c = {id: C.n++, kind: 'courier', by: by || 'you', place, start: now, arrive: now + P.out.hours*HOUR, leave: now + (P.out.hours + COURIER.shop)*HOUR, end: now + P.hours*HOUR,
    out: P.out, back: P.back, fee: P.fee, orders, cargo: null, state: 'out'};
  /* a recruit ordered is held for the guild until the courier comes (the town's lists turn over every few days, so the
     recruit was often gone before a far town's courier got there): taken off the town's list now, paid for on arrival */
  const S = fixSvc(g); for (const o of orders) if (o.k === 'recruit' && o.rec){ S.taken[o.key] = now; o.held = true; }
  /* the goods held the same way (iq-m5-338): a shelf's piece, a gem or a book set aside for the courier, the mount's
     price kept; paid for on arrival as before, given back to the town if the gold is short then */
    else if (o.snap){ o.held = true; const key = o.k === 'item' ? o.uid : o.key;
      if (o.k === 'item' && o.svc === 'tradepost'){ const st = (g.realm.dyn && g.realm.dyn.post && g.realm.dyn.post.stock && g.realm.dyn.post.stock[place]) || []; const i = st.findIndex(q => q.uid === o.uid); if (i >= 0) st.splice(i, 1); }
      else if (o.k === 'item' && place === 'town' && o.svc === 'market'){ const T = fixTown(g), i = T.stock.findIndex(q => q.uid === o.uid); if (i >= 0) T.stock.splice(i, 1); }
      else if (key != null && o.k !== 'mount') S.taken[key] = now; }
  C.list.push(c); if (by !== 'steward') logOrder(g, {k: 'courier', place, lines: orders.map(o => o.k)});
  feed(g, `${by === 'steward' ? 'The Steward sends' : 'You send'} a courier to ${placeName(place)} for ${listOf(orders.map(lineWord))}: ${P.fee} gold, back in about ${Math.round(P.hours)} hours.`);
  return c;
}
const lineWord = o => o.k === 'draughts' ? `${o.n} healing draughts` : o.k === 'recruit' ? `${o.name || 'a recruit'} (a ${o.rec ? o.rec.cls : 'recruit'})` : o.k === 'mount' ? (o.name || 'a mount').toLowerCase() : o.name || 'an order';
/* a recruit hired in person makes their own way to the hall */
export function walkHome(g, place, rec){
  const C = fixCouriers(g), now = g.clock || 0, L = leg(g, place, 'hall', now, 1);
  const c = {id: C.n++, kind: 'walk', by: 'you', place, start: now, end: now + L.hours*HOUR, back: L, recruits: [rec], state: 'back'};
  C.list.push(c); walkHome.last = L; if (!rec.rescued) feed(g, `${rec.name}, a ${rec.cls}, is hired in ${placeName(place)} and sets out for the hall: about ${Math.round(L.hours)} hours on the road.`);      // (one brought home from a rescue says so in its own line, rescueJoinHour)
  return c;
}
/* the forward camp's messenger rides to the hall with pieces for the stash (sim/camps.js) */
export function sendMessenger(g, camp, items, what, haul){
  const C = fixCouriers(g), now = g.clock || 0, L = leg(g, camp.id, 'hall', now, COURIER.pace);
  const c = {id: C.n++, kind: 'messenger', by: 'camp', place: camp.place, from: camp.id, start: now, end: now + L.hours*HOUR, back: L, cargo: Object.assign({items}, haul ? {gems: haul.gems, relics: haul.relics, curios: haul.curios, mats: haul.mats} : {}), state: 'back', what: what || null};
  C.list.push(c); return c;
}
/* the guild's carrier with stores for the forward camp (14 Dec, the user: camps kept up by the guild's carriers): from the
   hall to the camp along the roads, its fee (the stores) paid as it sets out; guarded, it always gets there (the user: "skip
   the attacks. assume carriers are always guarded"); on arrival the camp has days more of food and oil */
export function sendSupplies(g, camp, days, fee){
  const C = fixCouriers(g), now = g.clock || 0, L = leg(g, 'hall', camp.id, now, COURIER.pace);
  if (fee) spend(g, fee, 'couriers');
  const c = {id: C.n++, kind: 'supply', by: 'camp', place: camp.id, from: 'hall', start: now, end: now + L.hours*HOUR, back: L, cargo: {items: [], days}, state: 'ride', fee: fee || 0};
  C.list.push(c); return c;
}
/* a hired trainer riding out to the forward camp (sim/trainers.js) */
export function sendTeacher(g, camp, who){ const C = fixCouriers(g), now = g.clock || 0, L = leg(g, 'hall', camp.id, now, COURIER.pace);
  const c = {id: C.n++, kind: 'teacher', by: 'guild', place: camp.id, from: 'hall', start: now, end: now + L.hours*HOUR, back: L, cargo: {items: []}, state: 'ride', who}; C.list.push(c); return c; }
function supplyArrive(g, c){ const K = theCamp(g), now = g.clock || 0; c.state = 'done'; c.doneAt = now;
  if (K && K.id === c.place){ K.sup = (K.sup == null ? 0 : K.sup) + (c.cargo.days || 0); c.text = `The guild's carrier reached the forward camp with ${c.cargo.days} days of stores.`; if (now - (K.at || 0) >= 14*DAY) K.post = true; }      // (weeks out: letters from home come with the stores, read when the Company is next at the camp, sim/camps.js, 24 Dec)
  else c.text = `The guild's carrier found the forward camp struck, and turned for home with its stores.`; }

/* a carrier hired where the Company is, taking home what will not fit in its pack (sim/pack.js): the fee is paid now,
   the pieces reach the hall's stash at the end of the ride; returns the carrier or null */
export function sendCarrier(g, from, items, fee){
  const C = fixCouriers(g), now = g.clock || 0, L = leg(g, from, 'hall', now, COURIER.pace);
  if (fee) spend(g, fee, 'couriers');
  const c = {id: C.n++, kind: 'carrier', by: 'company', place: from, from, start: now, end: now + L.hours*HOUR, back: L, cargo: {items}, state: 'back', fee: fee || 0};
  C.list.push(c); return c;
}
/* the auction house's carrier (the Treasury's auction, sim/auction.js): what the guild won rides from the sale to the
   hall (cargo: {items, gems, tomes, relics, masters}); its fee is in the price */
export function sendGoods(g, from, cargo, kind){
  const C = fixCouriers(g), now = g.clock || 0, L = leg(g, from, 'hall', now, COURIER.pace);
  const c = {id: C.n++, kind: kind || 'auction', by: kind || 'auction', place: from, from, start: now, end: now + L.hours*HOUR, back: L, cargo: Object.assign({items: []}, cargo), state: 'back'};
  for (const it of c.cargo.items) it.uid = it.uid || 'i' + (g.nextItem++);
  C.list.push(c); return c;
}
/* what a carrier home from a place costs now */
export const carrierFee = (g, from) => { const L = leg(g, from, 'hall', g.clock || 0, COURIER.pace); return Math.max(COURIER.min, Math.round((COURIER.base + COURIER.perHour*L.hours) * priceScale(g) * hhFx(g).courierFee)); };

/* ---------------------------------------------------------------- the hour */
/* a rescued fighter who asked to join (sim/questdungeons.js RESCUE_JOIN) sets out for the hall once a bed is free; a month
   on, with still no bed, they take work at home and the offer lapses */
export function rescueJoinHour(g){
  const Q = g.realm && g.realm.qd; if (!Q || !Array.isArray(Q.join) || !Q.join.length) return; const now = g.clock || 0;
  for (const j of Q.join.slice()){
    if (now > j.until){ Q.join.splice(Q.join.indexOf(j), 1); feed(g, `${j.name} waited a month in ${placeName(j.home)} for a bed at the hall, and has taken work at home instead.`); continue; }
    if (autoBedsFree(g) <= 0) continue;      // (within the old barracks' beds until G2, sim/hall.js autoBeds)
    Q.join.splice(Q.join.indexOf(j), 1);
    const r = rng(hashSeed('rescuerec', (g.realm && g.realm.seed) | 0, j.q)), cls = anyCls(r), T = Object.keys(TRAITS), a = r.pick(T), b = r.pick(T.filter(t => t !== a));
    const rec = {name: j.name, cls, traits: [a, b], acumen: Math.round((.5 + r()*.25)*100)/100, lv: Math.max(1, guildLevel(g) - 2 + r.int(0, 2)), key: 'rescue' + j.q, rescued: true};
    walkHome(g, j.home, rec);
    feed(g, `${j.name}, whom the Company brought home to ${placeName(j.home)}, asked to fight for the guild; a bed is free at the hall, and ${j.name.split(' ')[0]} is on the way: ${((h) => h <= 1 ? 'an hour or so' : `about ${h} hours`)(Math.round((walkHome.last || {}).hours || 0))} on the road.`, {good: true}); } }
export function couriersHour(g){
  rescueJoinHour(g);
  const C = fixCouriers(g); if (!C) return; const now = g.clock || 0;
  fillChoices(g); wearOrders(g);      // what you ordered onto a hero, once the two are in one place (433)
  refitPack(g);      // the pack tried on again at every stop out of a dungeon (iq-m5-324b)
  riderHour(g);      // the Steward's rider takes what the stash holds for the Company out to it (iq-m5-324b)
  for (const c of C.list){
    if (c.kind === 'rider'){ if (c.state === 'ride' && now >= c.end) riderAt(g, c); else if (c.state === 'back' && now >= c.end) arrive(g, c); continue; }
    if (c.kind === 'supply'){ if (c.state === 'ride' && now >= c.end) supplyArrive(g, c); continue; }
    if (c.kind === 'teacher'){ if (now >= c.end){ c.state = 'done'; c.doneAt = now; c.text = `${c.who} reached the forward camp.`; } continue; }
    if (c.state === 'out' && now >= c.arrive) shop(g, c);
    if (c.state === 'back' && now >= c.end) arrive(g, c);
  }
  // the finished ones stay a day for the Guild screen, then go to the log
  for (const c of C.list.filter(q => q.state === 'done' && now - q.doneAt > DAY)){ C.log.push({id: c.id, kind: c.kind, place: c.place, by: c.by, at: c.doneAt, text: c.text}); C.list.splice(C.list.indexOf(c), 1); }
  if (C.log.length > 16) C.log.splice(0, C.log.length - 16);
}
/* at the town: buy what is still there, and pay for it now */
/* a held piece the guild could not pay for goes back on its stall */
export function giveBack(g, place, svc, it){
  if (svc === 'tradepost'){ const P = g.realm.dyn && g.realm.dyn.post && g.realm.dyn.post.stock; if (P && P[place]) P[place].push(it); }
  else { const T = fixTown(g); T.stock.push(it); } }
function shop(g, c){
  const S = fixSvc(g), got = {items: [], recruits: [], draughts: 0, gems: [], books: [], mount: null}, missed = [];
  for (const o of c.orders){ const L = o.held && o.rec ? {price: o.price, rec: o.rec} : o.held && o.snap ? o.snap : lineNow(g, c.place, o);      /* (a held recruit or piece waited for the courier) */
    if (!L){ missed.push(lineWord(o)); continue; }
    if (g.gold < L.price){ missed.push(lineWord(o) + ' (not gold enough)'); if (o.held){ delete S.taken[o.k === 'item' ? o.uid : o.key]; if (o.k === 'item' && L.it && (o.svc === 'tradepost' || (c.place === 'town' && o.svc === 'market'))) giveBack(g, c.place, o.svc, L.it); } continue; }
    spend(g, L.price, o.k === 'recruit' ? 'hiring' : 'purchases');
    if (o.k === 'item'){ if (o.held){ /* (set aside when ordered) */ } else if (o.svc === 'tradepost'){ const st = (g.realm.dyn && g.realm.dyn.post && g.realm.dyn.post.stock && g.realm.dyn.post.stock[c.place]) || []; const i = st.findIndex(q => q.uid === o.uid); if (i >= 0) st.splice(i, 1); }
      else if (c.place === 'town' && o.svc === 'market'){ const T = fixTown(g), i = T.stock.findIndex(q => q.uid === o.uid); if (i >= 0) T.stock.splice(i, 1); }
      else S.taken[o.uid] = g.clock || 0;
      const it = Object.assign({}, L.it); delete it.price; delete it.seller; got.items.push(it); }
    else if (o.k === 'recruit'){ S.taken[o.key] = g.clock || 0; got.recruits.push(L.rec); }
    else if (o.k === 'draughts') got.draughts += o.n;
    else if (o.k === 'gem'){ S.taken[o.key] = g.clock || 0; got.gems.push(L.gem.gem); }
    else if (o.k === 'book'){ S.taken[o.key] = g.clock || 0; got.books.push(L.book); }
    else if (o.k === 'mount') got.mount = L.mount; }
  c.cargo = got; c.missed = missed; c.state = 'back'; c.shopped = g.clock || 0;
  const gone = missed.filter(t => !/not gold enough/.test(t)), poor = missed.filter(t => /not gold enough/.test(t));
  if (gone.length) feed(g, `The courier in ${placeName(c.place)} could not get ${listOf(gone)}: ${gone.length > 1 ? 'they were' : 'it was'} gone before it got there.`);
  if (poor.length) feed(g, `The courier in ${placeName(c.place)} could not pay for ${listOf(poor.map(t => t.replace(' (not gold enough)', '')))}: the coffers were short when it got there.`, {bad: true});
}
/* home at the hall: everything it carried is added, the recruits join */
function arrive(g, c){
  const K = c.cargo || {}, done = [], now = g.clock || 0;
  for (const it of K.items || []){ const s = Object.assign({}, it); if (!s.uid || (c.kind !== 'messenger' && c.kind !== 'carrier' && c.kind !== 'rider' && c.kind !== 'loot')) s.uid = 'i' + (g.nextItem++); if (s.got){ s.home = now; s.via = c.kind; } g.stash.push(s); done.push(c.kind === 'messenger' || c.kind === 'carrier' ? null : it.name); }
  if (K.draughts){ const T = fixTown(g); T.draughts = Math.min(DRAUGHT_CAP, (T.draughts || 0) + K.draughts); done.push(`${K.draughts} healing draughts`); }
  if ((K.gems || []).length){ addGems(g, K.gems); done.push(K.gems.length === 1 ? 'a gem' : `${K.gems.length} gems`); }
  for (const b of K.books || []) gainBook(g, rng(hashSeed('courierbook', b.key, g.realm.seed)), `Brought by courier from the library in ${placeName(c.place)}`, b.cls);
  // won at the auction (sim/auction.js): a mastery tome for the archive shelf, a relic for a podium, a master for the forge
  for (const id of K.tomes || []){ (g.tomes = g.tomes || []).push({id, day: dayNo(g), from: 'the Highmoor auction'}); done.push('a mastery tome for the archive shelf'); }
  for (const r of K.relics || []){ gainRelic(g, r.id, r.from); done.push('a relic'); }
  for (const it of K.curios || []){ const s = Object.assign({}, it); s.home = now; s.via = c.kind; (g.cabinet || (g.cabinet = [])).push(s); }      /* (unloaded at the forward camp, 14 Dec) */
  { const n = (K.curios || []).length; if (n) done.push(n === 1 ? 'a curio for the archive' : `${n} curios for the archive`); }
  { const M = Object.entries(K.mats || {}).filter(([, v]) => v > 0); for (const [k, v] of M) g.materials[k] = (g.materials[k] || 0) + v; if (M.length) done.push('sacks of materials for the forge'); }
  for (const id of K.masters || []){ const F = fixForge(g); if (!F.masters.includes(id)){ F.masters.push(id); done.push(`${MASTERS[id].name}, who takes the forge`); } }
  if (K.mount && (g.realm.stable || 0) < K.mount.tier){ g.realm.stable = K.mount.tier; done.push(K.mount.name.toLowerCase()); }
  const joined = [];
  for (const p of (K.recruits || []).concat(c.recruits || [])){ if (Object.keys(g.heroes).length >= guildBeds(g)){ feed(g, `${p.name} reaches the hall, finds no bed free and goes home again.`, {bad: true}); continue; }
    joined.push(joinGuild(g, p, {by: c.kind, id: c.id, from: c.place, at: now})); }
  if ((K.items || []).length) tidy(g);      // the stash keeps only upgrades (the rest to market or the salvage pile)
  c.state = 'done'; c.doneAt = now;
  const nm = placeName(c.place), what = done.filter(Boolean);
  c.text = c.kind === 'walk' ? `${listOf(joined)} walked into the hall from ${nm} and joined the guild.`
    : c.kind === 'carrier' ? `A carrier from ${nm} brought ${(K.items || []).length === 1 ? 'a piece' : `${(K.items || []).length} pieces`} from the Company's pack to the hall.`
    : c.kind === 'rider' && c.off ? `The rider you called back is home, and ${(K.items || []).length === 1 ? 'the piece is' : `the ${(K.items || []).length} pieces are`} in the stash again.`
    : c.kind === 'rider' ? `The Steward's rider came home to the hall with ${(K.items || []).length === 1 ? 'the piece' : `the ${(K.items || []).length} pieces`} the Company was not there to take.`
    : c.kind === 'runner' ? `A Wealdkin runner came in from ${nm} with ${listOf(what) || 'what the makers made'}, and went home again by the Greenway.`
    : c.kind === 'loot' ? `A carrier from ${nm} brought home what the horde dragged off: ${listOf(what)}.`
    : c.kind === 'auction' ? `The auction house's carrier from ${nm} reached the hall with ${listOf(what) || 'what the guild won'}.`
    : c.kind === 'messenger' ? `The forward camp's carrier brought ${listOf([(K.items || []).length ? ((K.items || []).length === 1 ? 'a piece of gear' : `${(K.items || []).length} pieces of gear`) : '', ...done.filter(Boolean)].filter(Boolean)) || 'its load'} to the hall${c.what ? ` (${c.what})` : ''}.`
    : c.off ? 'The courier you called back is home at the hall.'
    : `The courier is back from ${nm}${what.length || joined.length ? ` with ${listOf([...what, ...joined.map(n => `${n}, who joins the guild`)])}` : ', empty-handed'}.`;
  if (c.kind !== 'messenger' || c.what || done.some(Boolean)) feed(g, c.text, {good: c.kind !== 'messenger' && (what.length > 0 || joined.length > 0)});      // the camp's daily rides of gear go unremarked; a relic, gems or curios coming home are told      // the camp's daily rides go unremarked
  if (['rider', 'carrier', 'messenger', 'loot'].includes(c.kind)) c.cargo = Object.assign({}, K, {items: [], gems: [], relics: [], curios: [], mats: {}, n: (K.items || []).length});      /* (the pieces are in the stash now, never in the saddlebags too: they keep their ids, so a piece was counted twice for a day; iq-m5-324b) */
}

/* where a traveller is on the map now: {x, y, dx, dy, mode, back} (map pixels) or null */
export function courierAt(g, c){
  const now = g.clock || 0; if (c.state === 'done') return null;
  let L, f;
  if (c.kind === 'courier' && c.state === 'out'){ L = c.out; f = (now - c.start)/Math.max(1, c.arrive - c.start); }
  else if (c.kind === 'courier' && now < c.leave) return Object.assign({town: true}, pt(placePt(c.place)));
  else { L = c.back; const t0 = c.kind === 'courier' ? c.leave : c.start; f = (now - t0)/Math.max(1, c.end - t0); }
  if (!L || !L.pts) return null; f = Math.max(0, Math.min(1, f)); const at = legAt(L.legs, f), p = along(L.pts, at.l);
  if (at.mode === 'camp' && (at.l < .01 || at.l > .99)) return Object.assign({town: true}, pt(at.l < .5 ? L.pts[0] : L.pts[L.pts.length - 1]));      // waiting for dawn where it set out, or where it is bound
  return {x: p[0], y: p[1], dx: p[2] || 0, dy: p[3] || 0, mode: at.mode, back: c.state !== 'out'};
}
const pt = p => ({x: p[0], y: p[1], dx: 0, dy: 0, mode: 'town'});
/* a courier's state in words, for the Guild screen */
export function courierLine(g, c){
  const now = g.clock || 0, h = t => Math.max(1, Math.round((t - now)/HOUR)), nm = placeName(c.place);
  if (c.kind === 'walk') return `${listOf((c.recruits || []).map(p => p.name))} on the way from ${nm}: at the hall in about ${h(c.end)} h.`;
  if (c.kind === 'messenger') return `The forward camp's carrier, taking the Company's haul to the hall: about ${h(c.end)} h.`;
  if (c.kind === 'supply') return `The guild's carrier, taking ${(c.cargo || {}).days || 0} days of stores out to the forward camp: there in about ${h(c.end)} h.`;
  if (c.kind === 'teacher') return `${c.who}, riding out to teach at the forward camp: there in about ${h(c.end)} h.`;
  if (c.off && c.state === 'back') return `${c.kind === 'rider' ? `The rider you called back, with ${riderWhat(c)}` : 'The courier you called back'}: at the hall in about ${h(c.end)} h.`;
  if (c.kind === 'rider') return c.state === 'back' ? `The Steward's rider, riding home from ${nm}: at the hall in about ${h(c.end)} h.` : now >= c.end ? `The Steward's rider, waiting at ${nm} for the Company with ${riderWhat(c)}.` : `The Steward's rider, taking ${riderWhat(c)} to the Company at ${nm}: there in about ${h(c.end)} h.`;
  if (c.kind === 'loot' && c.state === 'back') return `A carrier with what the horde dragged off, riding to the hall from ${nm}: about ${h(c.end)} h.`;
  if (c.kind === 'carrier') return `A carrier with pieces from the Company's pack, riding to the hall from ${nm}: about ${h(c.end)} h.`;
  if (c.state === 'out') return `A courier riding to ${nm} for ${listOf(c.orders.map(lineWord))}: there in about ${h(c.arrive)} h, home in about ${h(c.end)} h.`;
  if (c.state === 'back') return now < c.leave ? `A courier in ${nm}, buying: home in about ${h(c.end)} h.` : `A courier riding home from ${nm}: at the hall in about ${h(c.end)} h.`;
  return c.text || '';
}

/* ---------------------------------------------------------------- the Steward's rider (iq-m5-324b) */
/* The Company never travels back for gear (the user, 21 Nov): what the stash holds for one of the Company who is away
   (sim/gearfirst.js holdsOf) the Steward's rider takes out to the Company's next rest stop: a town, the forward camp or its
   camp at a dungeon (never into a dungeon: at the camp it waits till they are out). Batched, at most one rider every
   RIDER.every days, its fee in the ledger as couriers, never below the reserve; the Charter's GEAR switch governs (with gear
   in your hands he sends nothing). SEND TO THE COMPANY on a stash piece sends one by your hand. On arrival the pieces go in
   the Company's pack and are worn at once when still the better (sim/pack.js packGear); a Company gone on, the rider rides
   after it to its next stop; one gone home, the rider rides home and the pieces go back to the stash. Nothing rolls dice */
export const RIDER = {every: 3, pace: COURIER.pace};
/* where the Company will next rest, if it is away and not on its way home: a place or a dungeon's camp, else null */
export function coStop(g){ const T = g.realm && g.realm.trip; if (!T || !companyAway(g) || T.phase === 'epic' || T.phase === 'back') return null;
  const s = T.phase === 'home' ? T.place : T.phase === 'delve' ? T.site : (T.dest || T.site); return s && s !== 'hall' ? s : null; }
const riderWhat = c => { const L = (c.cargo && c.cargo.items) || []; return L.length === 1 ? L[0].name : `${L.length} pieces`; };
export const riderFee = (g, to) => { const L = leg(g, 'hall', to, g.clock || 0, RIDER.pace); return Math.max(COURIER.min, Math.round((COURIER.base + COURIER.perHour*L.hours) * priceScale(g) * hhFx(g).courierFee)); };
/* the pieces the stash holds for members of the Company who are away with it */
export function heldForAway(g, holds){ const H = holds || holdsOf(g), withCo = new Set(withCompany(g)); return (g.stash || []).filter(it => withCo.has(H.get(it.uid)) || (it.keepFor && withCo.has(it.keepFor) && it.sendCo)); }
/* why a rider cannot take this piece out now, or null */
export function whyNoRider(g){ if (!companyAway(g)) return 'The Company is at the hall.'; const to = coStop(g); if (!to) return 'The Company is on its way home.';
  const fee = riderFee(g, to); if (g.gold - fee < reserve(g) + 2*fee) return `Not enough gold to spare for the rider (${fee} gold).`; return null; }      /* (with room for the hour's other costs: the Steward's rider never leaves the coffers under the reserve, iq-m5-327) */
/* send a rider with these pieces from the stash (by 'you' or 'steward'); returns the rider, or a reason */
export function sendRider(g, uids, by){ const why = whyNoRider(g); if (why) return why; const to = coStop(g), C = fixCouriers(g), now = g.clock || 0;
  const items = uids.map(u => g.stash.find(it => it.uid === u)).filter(Boolean); if (!items.length) return 'Nothing to send.';
  g.stash = g.stash.filter(it => !items.includes(it)); const fee = riderFee(g, to); spend(g, fee, 'couriers');
  const L = leg(g, 'hall', to, now, RIDER.pace), c = {id: C.n++, kind: 'rider', by: by || 'steward', place: to, from: 'hall', start: now, end: now + L.hours*HOUR, back: L, cargo: {items}, state: 'ride', fee, sent: now, left: g.gold, res: reserve(g)};      /* (sent: when it left the hall, kept as it rides on after the Company, iq-m5-327) */
  C.list.push(c); if (by === 'steward') C.lastRider = now;
  feed(g, `The Steward's rider sets out for ${placeName(to)} with ${riderWhat(c)} for the Company: about ${Math.max(1, Math.round(L.hours))} hours on the road.`);
  return c; }
/* the hour: the Steward sends one when it is worth it */
function riderHour(g){ const C = fixCouriers(g); if (fitMode(g) === 'none' || !companyAway(g) || !coStop(g)) return;
  if (campRiderHour(g, C)) return;      // working from a forward camp: its own messenger brings the pieces out, daily and free
  if (C.list.some(c => c.kind === 'rider' && c.by === 'steward' && c.state !== 'done') || (g.clock || 0) - (C.lastRider == null ? -1e12 : C.lastRider) < RIDER.every*DAY) return;
  const H = heldForAway(g); if (!H.length || whyNoRider(g)) return; sendRider(g, H.map(it => it.uid), 'steward'); }
/* the forward camp's messenger rides both ways (the user, 12 Dec: the camp "should matter"): with the Company working from
   the camp, what the stash holds for it rides out to the camp with the messenger once a day, paid by the camp's keep (no
   fee, no three days' wait); at the camp the Company puts it on when resting there, else it waits in the camp's stash */
function campRiderHour(g, C){ const K = theCamp(g), to = coStop(g); if (!K || !(to === K.id || to === K.place || nearCamp(g, K, to))) return false;
  const day = Math.floor((g.clock || 0)/DAY); if (K.outDay === day || C.list.some(c => c.kind === 'rider' && c.by === 'camp' && c.state === 'ride')) return true;
  const T = g.realm.trip, sent = K.outUids || (K.outUids = []); for (const it of heldForAway(g)) it.uid = it.uid || 'i' + (g.nextItem++); const holds = holdsOf(g), waiting = new Set((K.stash || []).map(i => i.slot)), H = heldForAway(g, holds).filter(it => holds.sets.has(it.uid) || (!sent.includes(it.uid) && !waiting.has(it.slot) && campWants(g, (T && T.party) || [], it)));      /* (the rest of a whole set goes out together, whatever waits at the camp, 433) */
  if (!H.length) return true; K.outDay = day; for (const it of H) if (it.uid != null) sent.push(it.uid); if (sent.length > 200) sent.splice(0, sent.length - 200); const now = g.clock || 0, items = H.slice(); g.stash = g.stash.filter(it => !items.includes(it));      // a piece goes out once, never back and forth
  const L = leg(g, 'hall', K.id, now, COURIER.pace), c = {id: C.n++, kind: 'rider', by: 'camp', place: K.id, from: 'hall', start: now, end: now + L.hours*HOUR, back: L, cargo: {items}, state: 'ride', fee: 0, sent: now};
  C.list.push(c); feed(g, `The forward camp's carrier rides out from the hall with ${riderWhat(c)} for the Company: about ${Math.max(1, Math.round(L.hours))} hours.`);
  return true; }
/* the rider reaches the stop: the Company there takes the pieces; still in the dungeon or on its way there, it waits; gone
   on, it rides after it; gone home, it rides home */
function riderAt(g, c){ const T = g.realm && g.realm.trip, now = g.clock || 0, at = c.place;
  if (c.by === 'camp'){ const K = theCamp(g), n = ((c.cargo || {}).items || []).length;
    if (K && K.id === at && !(T && T.phase === 'home' && T.place === at)){ for (const it of c.cargo.items) toCamp(g, it, true); campGave(g, 'brought', n);
      c.state = 'done'; c.doneAt = now; c.text = `The forward camp's carrier brought ${riderWhat(c)} out from the hall; it waits in the camp's stash for the Company.`; c.cargo = {items: [], n}; return; }
    if (K && K.id === at) campGave(g, 'brought', n); }
  if (T && T.phase === 'home' && T.place === at){ const K = c.cargo || {}, all = K.items || [], load = all.slice(), worn = packSets(g, load).map(d => `${d.who} puts on the whole of ${SETS[d.id].name}`);      // (a whole set first, together, 433)
    for (const it of load){ const who = packGear(g, it, 'rider', 'brought out by the Steward\'s rider'); if (who) worn.push(`${who} puts on ${it.name}`); }
    for (const d of wearOrders(g, true)) worn.push(`${d.who} puts on ${d.it.name}, as you ordered`);
    c.state = 'done'; c.doneAt = now; c.text = `${c.by === 'camp' ? 'The forward camp\'s carrier' : 'The Steward\'s rider'} reached the Company at ${placeName(at)} with ${riderWhat(c)}${worn.length ? `: ${listOf(worn)}` : '; it goes in the pack'}.`; feed(g, c.text, {good: true});
    c.cargo = {items: [], n: all.length}; return; }      // (handed over: nothing is carried twice, the pieces are the Company's now)
  if (T && ((T.phase === 'delve' && T.site === at) || ((T.phase === 'out') && (T.dest || T.site) === at))) return;      // (they come to it: it waits at the camp or the gate)
  const to = coStop(g), L = leg(g, at, to || 'hall', now, RIDER.pace);
  c.place = to || 'hall'; c.start = now; c.end = now + L.hours*HOUR; c.back = L; if (!to){ c.state = 'back'; c.place = at; } }
/* ---------------------------------------------------------------- the Steward's courier (by the Purse) */
/* when a bed is free and the guild lacks a calling the hall's tavern cannot supply, the Steward sends to the nearest
   known town that has one (one for the front or for healing always; any calling unless the Purse is Save), never below the reserve,
   and no more than one hire a week (with its own hiring, sim/steward.js) */
export function stewardCourier(g, lackCls){
  const purse = (g.charter || {}).purse || 'Arm'; if (!lackCls || (purse === 'Save' && !isFront(lackCls) && !isHealer(lackCls))) return null;
  if (letBe(g, 'courier') || autoBedsFree(g) <= 0 || couriersOut(g).some(c => c.by === 'steward')) return null;
  let best = null;
  for (const pl of courierPlaces(g)){ for (const s of servicesAt(pl).filter(q => SERVICE_USE[q.svc].what === 'recruits')){ for (const p of recruitsAt(g, pl, s.svc)){ if (p.cls !== lackCls) continue;
    const P = courierPlan(g, pl), cost = P.fee + p.fee; if (g.gold < reserve(g) + cost * (purse === 'Save' ? 3 : 1.5)) continue;
    if (!best || P.hours < best.P.hours) best = {pl, svc: s.svc, p, P}; } } }
  if (!best) return null;
  return sendCourier(g, best.pl, [{k: 'recruit', svc: best.svc, key: best.p.key, name: best.p.name, rec: best.p}], 'steward');
}
export { STABLE };
