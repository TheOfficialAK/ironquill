/* THE COURIERS' ORDER (the owner, 14 Dec: "couriers is one of the menus that suck most, multi level UI ... purchasing and
   hiring is just a mess"): the pure part, which the couriers' sheets draw (view/servicesheet.js couriersTab, svcsSheet,
   svcSheet) and the policing reads. Reads only, but for the basket, which is the player's on the Hud until it is sent.
   - courierCount: the free and the out couriers in one line, on every couriers sheet;
   - orderNeeds: what is worth getting across every town a courier can reach, grouped by need: gear that is better for a
     hero (sim/gearfirst.js buyFor, the stash's own bar: better for the first hero in the gear order, else passed to the
     next; never a piece that is not better), recruits for the gaps (the Steward's own sim/steward.js guildLacks, and each
     squad's free seat without its front or its healer), gems for free sockets in the Company's gear, skill books for a
     calling the guild has, healing draughts while the pack is short, and a faster way to travel; each row with what, for
     whom, the town, the hours there and back and the price;
   - offersAt: one service's offers as rows to ADD (the town's services open in place, one level);
   - the basket (h.basket = {lines}): one basket for every town, each line with its place; basketPlan says how many
     couriers it takes, what it costs, and what must wait and why; sendBasket sends a courier to each town it can.
   Nothing here rolls dice. */
import { placeById } from '../sim/world.js';
import { courierPlaces, servicesAt, SERVICE_USE, shelf, recruitsAt, draughtCost, DRAUGHT_CAP, gemsAt, booksAt, mountsAt, bedsFree, serviceName } from '../sim/services.js';
import { courierPlan, couriersOut, COURIER, lineNow, whyNoCourier, sendCourier, riders } from '../sim/couriers.js';
import { buyFor, gearOrder } from '../sim/gearfirst.js';
import { guildLacks } from '../sim/steward.js';
import { isFront, isHealer, lacking } from '../sim/classes.js';
import { seatsOf } from '../sim/squads.js';
import { servedTier } from '../sim/served.js';
import { fixTown, STABLE } from '../sim/town.js';
import { GEMS } from '../sim/forge.js';
import { HOUR } from '../sim/realm.js';
import { keeperOf } from '../sim/keepers.js';
import { whole } from '../sim/numfmt.js';

const first = n => String(n || '').split(' ')[0];
const hrs = v => Math.max(1, Math.round(v));
/* what a piece is, said as a hero would ask for it: a bow, a helm, a ring */
const SLOT_WORD = {chest: 'chest piece', helm: 'helm', gloves: 'pair of gloves', boots: 'pair of boots', amulet: 'amulet', ring: 'ring', ring2: 'ring', trinket: 'trinket'};
export const pieceWord = it => (it.slot === 'weapon' || it.slot === 'offhand') ? (it.kind || it.slot) : SLOT_WORD[it.slot] || it.slot || 'piece';
const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;

/* ---------------------------------------------------------------- the couriers, free and out */
/* {free, out, soon (hours till the soonest is home, or null), line}: "2 OF 3 COURIERS FREE · 1 ON THE ROAD, BACK IN 7 H" */
export function courierCount(G){
  const now = G.clock || 0, mine = couriersOut(G).filter(c => c.kind === 'courier'), out = mine.length, free = Math.max(0, COURIER.max - out);
  const soon = out ? Math.min(...mine.map(c => (c.end - now)/HOUR)) : null;
  const line = `${free} OF ${COURIER.max} COURIERS FREE${out ? `  ·  ${out} ON THE ROAD, ${out === 1 ? 'BACK' : 'THE FIRST BACK'} IN ${hrs(soon)} H` : ''}`;
  return {free, out, soon, line}; }

/* ---------------------------------------------------------------- the basket */
/* the one basket, for every town: {lines: [{place, k, svc, uid|key|n|tier, name, rec}]} (an older one held a single
   town's lines under B.place: each line is given that place) */
export function fixBasket(h){ const B = h.basket || (h.basket = {lines: []}); if (!Array.isArray(B.lines)) B.lines = [];
  if (B.place){ for (const l of B.lines) if (!l.place) l.place = B.place; delete B.place; }
  return B; }
export const linesAt = (h, place) => fixBasket(h).lines.filter(l => l.place === place);
export const inBasket = (h, place, test) => fixBasket(h).lines.some(l => l.place === place && test(l));
/* a line on or off; one mount on the whole basket at most (the guild keeps one stable) */
export function toggleLine(h, line, test){ const B = fixBasket(h), i = B.lines.findIndex(l => l.place === line.place && test(l));
  if (i >= 0){ B.lines.splice(i, 1); return false; }
  if (line.k === 'mount') B.lines = B.lines.filter(l => l.k !== 'mount');
  B.lines.push(line); return true; }
export const lineTest = line => line.k === 'item' ? (q => q.k === 'item' && q.uid === line.uid) : line.k === 'draughts' ? (q => q.k === 'draughts')
  : line.k === 'mount' ? (q => q.k === 'mount' && q.tier === line.tier) : (q => q.k === line.k && q.key === line.key);
export const lineLabel = o => o.k === 'draughts' ? `${o.n} healing draughts` : o.k === 'recruit' ? `Hire ${o.name}` : o.k === 'mount' ? o.name : o.name || 'An order';

/* the basket town by town, as it would go now: {towns: [{place, name, lines: [{line, price}], goods, fee, hours, why}],
   couriers (how many it takes), sendable (how many can go now), fee, goods, lines}. The towns go in the order they were
   first added; each needs a courier of its own; what cannot go now says why (no courier free, the gold, the beds) */
export function basketPlan(G, h){
  const B = fixBasket(h), order = [], by = {};
  for (const l of B.lines){ if (!by[l.place]){ by[l.place] = []; order.push(l.place); } by[l.place].push(l); }
  let free = Math.max(0, COURIER.max - riders(G)), gold = G.gold || 0, beds = bedsFree(G), sendable = 0, fee = 0, goods = 0;
  const C = courierCount(G), towns = order.map(pl => { const L = by[pl], P = courierPlan(G, pl), rows = L.map(line => { const N = lineNow(G, pl, line); return {line, price: N ? N.price : null}; });
    const g0 = rows.reduce((a, r) => a + (r.price || 0), 0), hires = L.filter(l => l.k === 'recruit').length;
    let why = P ? whyNoCourier(G, pl, L) : 'Only while the Company is there.';
    if (!why && free <= 0) why = `No courier free for it yet${C.soon != null ? `: the first is back in ${hrs(C.soon)} h` : ''}.`;
    else if (!why && gold < P.fee) why = 'Not gold enough left for this courier\'s fee.';
    else if (!why && hires > beds) why = 'Not beds enough at the hall for every recruit on the basket.';
    if (!why){ free--; gold -= P.fee; beds -= hires; sendable++; }
    fee += P ? P.fee : 0; goods += g0;
    return {place: pl, name: (placeById(pl) || {name: pl}).name, lines: rows, goods: g0, fee: P ? P.fee : 0, hours: P ? P.hours : 0, why}; });
  return {towns, couriers: towns.length, sendable, fee, goods, lines: B.lines.length}; }
/* send a courier to every town of the basket that can have one now; what is sent leaves the basket, the rest waits.
   Returns {sent: [{name, hours}], left: [{name, why}]} */
export function sendBasket(G, h){ const P = basketPlan(G, h), B = fixBasket(h), sent = [], left = [];
  for (const T of P.towns){ if (T.why){ left.push({name: T.name, why: T.why}); continue; }
    const L = B.lines.filter(l => l.place === T.place), c = sendCourier(G, T.place, L.map(l => Object.assign({}, l)), 'you');
    if (!c){ left.push({name: T.name, why: whyNoCourier(G, T.place, L) || 'The courier cannot go.'}); continue; }
    B.lines = B.lines.filter(l => l.place !== T.place); sent.push({name: T.name, hours: c.out.hours + COURIER.shop + c.back.hours}); }
  return {sent, left}; }
/* what a send said, in one line */
export function sentWords(R){ const a = R.sent.map(s => `${s.name} (home in about ${hrs(s.hours)} h)`), b = R.left.map(s => s.name);
  if (!a.length) return R.left.length ? R.left[0].why : 'Nothing on the basket.';
  return `${a.length === 1 ? 'A courier rides for' : `${a.length} couriers ride, for`} ${a.join(', ')}.${b.length ? ` ${b.join(', ')} ${b.length === 1 ? 'waits' : 'wait'} on the basket: ${R.left[0].why.replace(/\.$/, '').toLowerCase()}.` : ''}`; }

/* ---------------------------------------------------------------- what is worth getting */
const svcsOf = (pl, what) => servicesAt(pl).filter(S => !S.personal && (Array.isArray(what) ? what.includes(S.what) : S.what === what));
const NEED_CACHE = new WeakMap();      /* (the order read once an hour, a courier sent, the stash or anyone's gear changed: never worked out every frame) */
const needKey = G => { const gear = Object.values(G.heroes || {}).map(h => Object.values(h.gear || {}).map(i => i ? i.uid : '').join(',')).join('|');
  return [Math.floor((G.clock || 0)/HOUR), (G.stash || []).map(q => q.uid).join(','), gear, ((G.realm.couriers || {}).n) || 0, Object.keys(((G.realm.svc || {}).taken) || {}).length, courierPlaces(G).length, G.realm.stable || 0, (G.gems || []).length, fixTown(G).draughts || 0].join('#'); };
/* a town's offers and its keepers' words, kept with the same key as the order (drawn every frame, worked out once) */
const MEMO = new WeakMap();
function memo(G, k, f){ const key = needKey(G); let M = MEMO.get(G); if (!M || M.key !== key){ M = {key, v: new Map()}; MEMO.set(G, M); }
  if (!M.v.has(k)) M.v.set(k, f()); return M.v.get(k); }
/* the groups: [[key, title, tip, [row]], why], the empty ones left out; a row: {key, what, who, sub, place, town, hours,
   price, line, tip, rar} */
export function orderNeeds(G){ const k = needKey(G), c = NEED_CACHE.get(G); if (c && c.k === k) return c.v;
  const v = needsNow(G); NEED_CACHE.set(G, {k, v}); return v; }
function needsNow(G){
  const places = courierPlaces(G), plan = {}, P = pl => plan[pl] || (plan[pl] = courierPlan(G, pl));
  const row = (o, line) => { const pl = line.place, C = P(pl), N = lineNow(G, pl, line); return N ? Object.assign({place: pl, town: (placeById(pl) || {name: pl}).name, hours: C ? C.hours : 0, price: N.price, line}, o) : null; };
  const out = [];
  // gear better for a hero: each piece to the first it betters; the best for a hero's slot kept, the others passed on
  { const cands = []; for (const pl of places) for (const S of svcsOf(pl, ['gear', 'post'])) for (const it of shelf(G, pl, S.svc)) cands.push({it, pl, svc: S.svc});
    const ctx = {}, best = new Map(), skip = new Set(); let left = cands;
    for (let round = 0; round < 4 && left.length; round++){ const now = new Map(), had = [];      /* (a piece beaten to a hero's slot by a better one is passed to the next hero it betters) */
      for (const q of left){ const V = buyFor(G, q.it, Object.assign(ctx, {skip})); if (!V) continue; had.push(q); const key = V.who + '|' + V.sl, b = now.get(key);
        if (!b || V.gain > b.V.gain + 1e-9 || (Math.abs(V.gain - b.V.gain) < 1e-9 && P(q.pl).hours < P(b.q.pl).hours)) now.set(key, {q, V}); }
      for (const [key, e] of now){ best.set(key, e); skip.add(key); }
      const took = new Set([...now.values()].map(e => e.q)); left = had.filter(q => !took.has(q)); }
    const ord = gearOrder(G), rows = [...best.values()].sort((a, b) => ord.indexOf(a.V.who) - ord.indexOf(b.V.who) || b.V.gain - a.V.gain).slice(0, 14)
      .map(({q, V}) => row({key: 'g:' + q.it.uid, what: `${first(V.who)}: ${an('better ' + pieceWord(q.it))}`, who: V.who, item: q.it, rar: q.it.rar, sub: q.it.name, svcName: serviceName(q.pl, q.svc), tip: {item: q.it}}, {place: q.pl, k: 'item', svc: q.svc, uid: q.it.uid, name: q.it.name})).filter(Boolean);
    if (rows.length) out.push([['gear', 'BETTER GEAR FOR THE HEROES', 'orderGear', rows], null]);
    else out.push([['gear', 'BETTER GEAR FOR THE HEROES', 'orderGear', []], 'Nothing on any shelf the couriers reach is better than what the heroes wear or the stash already holds for them.']); }
  // recruits for the gaps: the guild's own lack (the Steward's), then each squad with a free seat and no front or healer
  { const free = bedsFree(G), gaps = [];
    const want = guildLacks(G); if (want){ const fit = want === 'knight' ? isFront : want === 'cleric' ? isHealer : want === 'paladin' ? (c => isFront(c) && isHealer(c)) : (c => c === want);
      gaps.push({fit, why: want === 'knight' ? 'the guild is short of heroes for the front' : want === 'cleric' ? 'the guild is short of healers' : want === 'paladin' ? 'the guild is short at the front and of healers' : `the guild has no ${want}`}); }
    for (const q of ((G.squads || {}).list || [])){ const cls = (q.members || []).map(n => G.heroes[n] && G.heroes[n].cls).filter(Boolean); if (cls.length >= seatsOf(G, q)) continue;
      for (const s of lacking(cls)) gaps.push({fit: s === 'front' ? isFront : isHealer, why: `${q.name} has a free seat and no ${s === 'front' ? 'one at the front' : 'healer'}`}); }
    const pool = []; for (const pl of places) for (const S of svcsOf(pl, 'recruits')) for (const p of recruitsAt(G, pl, S.svc)) pool.push({p, pl, svc: S.svc});
    pool.sort((a, b) => (b.p.lv - a.p.lv) || (b.p.acumen - a.p.acumen) || (P(a.pl).hours - P(b.pl).hours));
    const used = new Set(), rows = [], mk = (e, why) => row({key: 'r:' + e.p.key, what: `${e.p.name}, ${an(e.p.cls)} at level ${e.p.lv}`, who: null, rec: e.p, sub: why.replace(/^./, c => c.toUpperCase()) + '.', svcName: serviceName(e.pl, e.svc), tip: 'class:' + e.p.cls}, {place: e.pl, k: 'recruit', svc: e.svc, key: e.p.key, name: e.p.name, rec: e.p});
    for (const gp of gaps){ if (rows.length >= Math.max(0, free)) break; const e = pool.find(z => !used.has(z.p.key) && gp.fit(z.p.cls)); if (!e) continue; used.add(e.p.key); const r = mk(e, gp.why); if (r) rows.push(r); }
    if (!gaps.length) for (const e of pool){ if (rows.length >= Math.min(2, Math.max(0, free))) break; used.add(e.p.key); const r = mk(e, 'for a free bed at the hall: the best looking for a guild'); if (r) rows.push(r); }
    const why = free <= 0 ? 'Every bed at the hall is full: build up the Barracks or a lodging before hiring more.' : !rows.length ? (pool.length ? 'Nobody looking for a guild fills a gap the squads have.' : 'Nobody in the towns the couriers reach is looking for a guild just now.') : null;
    out.push([['people', 'RECRUITS FOR THE GAPS', 'orderPeople', rows], why]); }
  // gems for the free sockets in what the Company wears (the pouch's own go first)
  { const holes = []; for (const n of ((G.company || {}).members || [])){ const h = G.heroes[n]; if (!h) continue; for (const it of Object.values(h.gear || {})) if (it && Array.isArray(it.sockets)) for (const s of it.sockets) if (!s) holes.push({who: n, it}); }
    const spare = holes.slice((G.gems || []).length), gems = []; for (const pl of places) for (const S of svcsOf(pl, 'gems')) for (const q of gemsAt(G, pl)) gems.push({q, pl});
    gems.sort((a, b) => (b.q.gem.t || 0) - (a.q.gem.t || 0) || a.q.price - b.q.price);
    const rows = gems.slice(0, Math.min(3, spare.length)).map((e, i) => row({key: 'j:' + e.q.key, what: e.q.name.replace(/^./, c => c.toUpperCase()), who: spare[i].who, sub: `For the free socket in ${first(spare[i].who)}'s ${pieceWord(spare[i].it)}.`, svcName: serviceName(e.pl, 'jeweller'), tip: {gem: e.q.gem}, gemCol: (GEMS[e.q.gem.k] || {}).col}, {place: e.pl, k: 'gem', key: e.q.key, name: e.q.name})).filter(Boolean);
    if (rows.length) out.push([['gems', 'GEMS FOR FREE SOCKETS', 'orderGems', rows], null]); }
  // skill books, for a calling the guild has (the guild's best of that calling learns from it, sim/skills.js gainBook)
  { const rows = []; for (const pl of places) for (const S of svcsOf(pl, 'books')) for (const b of booksAt(G, pl)){
      const who = Object.entries(G.heroes || {}).filter(([, h]) => h.cls === b.cls).sort((a, c) => servedTier(G, a[0]) - servedTier(G, c[0]) || (c[1].lv || 1) - (a[1].lv || 1))[0];
      if (!who) continue; const r = row({key: 'b:' + b.key, what: `A ${b.cls}'s skill book`, who: who[0], sub: `For ${first(who[0])}, the guild's first ${b.cls} to learn from it.`, svcName: serviceName(pl, 'library'), tip: 'skillBook', bookCls: b.cls}, {place: pl, k: 'book', key: b.key, name: `a ${b.cls}'s skill book`}); if (r) rows.push(r); }
    rows.sort((a, b) => servedTier(G, a.who) - servedTier(G, b.who) || a.price - b.price);
    if (rows.length) out.push([['books', 'SKILL BOOKS', 'orderBooks', rows.slice(0, 3)], null]); }
  // healing draughts while the pack is short of them
  { const have = fixTown(G).draughts || 0, n = Math.min(4, DRAUGHT_CAP - have);
    if (n > 0){ let bestR = null; for (const pl of places) for (const S of svcsOf(pl, 'draughts')){ const r = row({key: 'd:' + pl, what: `${n} healing draughts`, who: null, sub: `The Company carries ${have} of ${DRAUGHT_CAP} for its next contract.`, svcName: serviceName(pl, S.svc), tip: 'draughts'}, {place: pl, k: 'draughts', n});
        if (r && (!bestR || r.price < bestR.price || (r.price === bestR.price && r.hours < bestR.hours))) bestR = r; }
      if (bestR) out.push([['care', 'CARE FOR THE ROAD', 'orderCare', [bestR]], null]); } }
  // a faster way to travel: the next step up, and the fastest on offer
  { const by = new Map(); for (const pl of places) for (const S of svcsOf(pl, 'mounts')) for (const M of mountsAt(G, pl)){ const r = row({key: 'm:' + M.tier, what: M.name, who: null, sub: `The Company travels ${Math.round((1 - M.speed)*100)}% faster than on foot. ${(G.realm.stable || 0) ? `The guild has ${STABLE[G.realm.stable].name.toLowerCase()} now.` : 'The Company walks now.'}`, svcName: serviceName(pl, 'stables'), tip: 'mount:' + M.tier, mount: M}, {place: pl, k: 'mount', tier: M.tier, name: M.name});
        const b = by.get(M.tier); if (r && (!b || r.price < b.price || (r.price === b.price && r.hours < b.hours))) by.set(M.tier, r); }
    const T = [...by.keys()].sort((a, b) => a - b), pick = [...new Set([T[0], T[T.length - 1]])].filter(t => t != null).map(t => by.get(t));
    if (pick.length) out.push([['travel', 'FASTER ON THE ROAD', 'orderTravel', pick], null]); }
  return out; }
/* how many rows the ORDER holds for a town (BY TOWN says it beside the town) */
export function needsAt(G, place){ let n = 0; for (const [[, , , rows]] of orderNeeds(G)) n += rows.filter(r => r.place === place).length; return n; }

/* ---------------------------------------------------------------- one service's offers, to ADD in place */
/* [{key, what, sub, price, line, tip, up}] (up: the hero it is better for), the upgrades first; null for a service a
   courier cannot use (the temple, the smithy, the board) */
export function offersAt(G, place, svc){ return memo(G, 'o:' + place + ':' + svc, () => offersNow(G, place, svc)); }
function offersNow(G, place, svc){
  const U = SERVICE_USE[svc] || {}, out = [], mk = (o, line) => { const N = lineNow(G, place, Object.assign({place}, line)); if (N) out.push(Object.assign({price: N.price, line: Object.assign({place}, line)}, o)); };
  if (U.personal) return null;
  if (U.what === 'gear' || U.what === 'post'){ const ctx = {}; for (const it of shelf(G, place, svc)){ const V = buyFor(G, it, ctx);
      mk({key: 'g:' + it.uid, what: it.name, rar: it.rar, sub: V ? `Better for ${first(V.who)}: ${an(pieceWord(it))} over what ${first(V.who)} has.` : `${an(pieceWord(it)).replace(/^./, c => c.toUpperCase())}; better for no one in the guild now.`, up: V ? V.who : null, tip: {item: it}, item: it}, {k: 'item', svc, uid: it.uid, name: it.name}); }
    out.sort((a, b) => (!!b.up - !!a.up)); }
  else if (U.what === 'recruits'){ for (const p of recruitsAt(G, place, svc)) mk({key: 'r:' + p.key, what: `${p.name}, ${an(p.cls)}`, sub: `Level ${p.lv}. ${isHealer(p.cls) ? 'Heals.' : isFront(p.cls) ? 'Holds the front.' : 'Fights from the second rank.'}`, tip: 'class:' + p.cls, rec: p}, {k: 'recruit', svc, key: p.key, name: p.name, rec: p}); }
  else if (U.what === 'draughts'){ const have = fixTown(G).draughts || 0, n = Math.max(1, Math.min(4, DRAUGHT_CAP - have)); mk({key: 'd', what: `${n} healing draughts`, sub: `${whole(draughtCost(G, place))} gold each. The Company carries ${have} of ${DRAUGHT_CAP}.`, tip: 'draughts'}, {k: 'draughts', n}); }
  else if (U.what === 'gems') for (const q of gemsAt(G, place)) mk({key: 'j:' + q.key, what: q.name.replace(/^./, c => c.toUpperCase()), sub: 'For the forge to set in a socket.', tip: {gem: q.gem}, gemCol: (GEMS[q.gem.k] || {}).col}, {k: 'gem', key: q.key, name: q.name});
  else if (U.what === 'books') for (const b of booksAt(G, place)){ const has = Object.values(G.heroes || {}).some(h => h.cls === b.cls); mk({key: 'b:' + b.key, what: `A ${b.cls}'s skill book`, sub: has ? `The guild's first ${b.cls} learns from it.` : `Nobody in the guild is a ${b.cls} yet: it would wait on the archive shelf.`, tip: 'skillBook', up: has ? b.cls : null, bookCls: b.cls}, {k: 'book', key: b.key, name: `a ${b.cls}'s skill book`}); }
  else if (U.what === 'mounts') for (const M of mountsAt(G, place)) mk({key: 'm:' + M.tier, what: M.name, sub: `The Company travels ${Math.round((1 - M.speed)*100)}% faster than on foot.`, tip: 'mount:' + M.tier, mount: M}, {k: 'mount', tier: M.tier, name: M.name});
  return out; }
/* a service with nothing to offer by courier, in plain words: why, and what will change it */
export function emptyWhy(G, place, svc){ const U = SERVICE_USE[svc] || {};
  if (U.what === 'mounts') return (G.realm.stable || 0) >= STABLE.length - 1 ? 'The guild already travels by its own coach, the fastest way there is.' : 'Nothing here is faster than what the guild has.';
  if (U.what === 'gear' || U.what === 'post') return 'The shelves are bare; new stock comes in every few days.';
  if (U.what === 'recruits') return (G.realm.renown || 0) < 300 ? 'Nobody here has heard enough of the guild to want to join it yet.' : 'Nobody is looking for a guild here just now; new faces come in every few days.';
  if (U.what === 'gems') return 'The jeweller\'s tray is empty until the next delivery.';
  if (U.what === 'books') return 'No skill book for sale this week.';
  return 'Nothing to send a courier for here.'; }

/* ---------------------------------------------------------------- the keeper's word */
/* one line from the service's keeper under its shopfront, said from what the counter holds now (no roll: the same counter
   says the same thing until it changes); the keeper's own name where the town has one (sim/keepers.js) */
export function keeperRemark(G, place, svc){ return memo(G, 'k:' + place + ':' + svc, () => remarkNow(G, place, svc)); }
function remarkNow(G, place, svc){
  const U = SERVICE_USE[svc] || {}, kp = keeperOf(place, svc), who = kp ? first(kp.name) : 'The keeper', M = kp ? ((((G.life || {}).npcs || {})[kp.id] || {}).mem || {}) : {};
  const say = t => `${who}: ${t}`;
  if (M.against) return say('Your guild sided against me. Prices are what they are.');
  if (U.what === 'gear' || U.what === 'post'){ const L = shelf(G, place, svc); if (!L.length) return say('Bare shelves till the next cart comes in.');
    const ctx = {}, up = L.filter(it => buyFor(G, it, ctx)).length;
    return say(up ? `${whole(up)} ${up === 1 ? 'piece' : 'pieces'} here would suit your heroes.` : 'Fresh stock, though none of it beats what your lot wear.'); }
  if (U.what === 'recruits'){ const R = recruitsAt(G, place, svc); return say(R.length ? `${whole(R.length)} at the tables asking after a guild.` : 'Quiet tonight. Nobody asking after a guild.'); }
  if (U.what === 'draughts') return say((fixTown(G).draughts || 0) >= DRAUGHT_CAP ? 'Your pack is full of my draughts already.' : 'Brewed this morning. Mind the cork on the road.');
  if (U.what === 'mounts') return say(mountsAt(G, place).length ? 'Sound legs and good shoes, every one.' : 'Your guild rides finer than anything in my stalls.');
  if (U.what === 'gems') return say(gemsAt(G, place).length ? 'Cut and polished, ready for a socket.' : 'The tray is bare till the cutter sends more.');
  if (U.what === 'books') return say(booksAt(G, place).length ? 'Every page copied by hand.' : 'Nothing new on the shelf this week.');
  if (U.what === 'mend') return say('We tend the hurt who come through the door.');
  if (U.what === 'hone') return say('Bring the blade in and I will put an edge on it.');
  if (U.what === 'notices') return say('Work comes up on the board most days.');
  return say(M.helped ? 'Good to see the guild again.' : 'Come in, come in.'); }
