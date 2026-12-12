import { whole } from './numfmt.js';
/* The hall's ledger (iq-m5-035, the user, 29 Oct): "the guild hall has an accounting ledger: where the money comes from
   and goes, in a simplified form."
   Every coin that enters or leaves the guild's coffers goes through earn / spend (or move, for a change that can go
   either way) with the kind it belongs to, and is written on the Steward's day books (g.realm.steward: the day pages
   the Guild screen already reads, sim/steward.js) and on the season's page. The books keep a running balance (S.bal):
   it must always equal the gold in the coffers. An hourly check (reconcile) books anything that changed the gold
   without saying why to Other and counts it (S.unbooked), so the policing engine can say which change was never booked.
   No random numbers, no dates from the device: the books replay exactly with the guild. */

const DAY = 1800;                                             // one in-game day of sim seconds (sim/realm.js DAY)
export const SEASON_DAYS = 28;                                // a season in the ledger: four weeks of game days
/* where money comes from, and where it goes (in the order the ledger lists them) */
export const IN_KINDS = {contracts: 'Contracts', squads: 'Squads', sales: 'Sales', quests: 'Quests and events', holdings: 'Estates and ventures', finder: 'The Party Finder', raids: 'Raids', tourney: 'The Guild Tourney', other: 'Other'};
export const OUT_KINDS = {wages: 'Wages', household: 'Household', upkeep: 'Upkeep', repairs: 'Repairs', building: 'Building', hiring: 'Hiring', forge: 'The forge', couriers: 'Couriers and camps', purchases: 'Purchases', treasury: 'The Treasury', other: 'Other'};
/* what each kind holds, in a few words (the ledger sheet's notes) */
export const KIND_NOTE = {
  raids: 'gold taken in raids on rival halls, and what the insurers pay back after a raid on ours',      // (iq-m5-276)
  tourney: 'the King\'s purse for bouts won at the Guild Tourney in Highmoor, and the champion\'s purse',      // (iq-m5-403)
  contracts: 'the Company\'s contracts, with urgent and patron bonuses', squads: 'the share the squads hand the guild', sales: 'gear sold from the stash', quests: 'quest rewards, road and town events, fair prizes', 'i.finder': 'heroes\' shares and fees from other guilds\' runs', 'i.other': 'a hero lent to another guild, and the like',
  wages: 'heroes\' and guards\' daily pay', household: 'the household\'s daily wages and board', upkeep: 'the hall\'s daily keep', repairs: 'mending the Company\'s gear', building: 'rooms, and materials for them', hiring: 'recruits\' fees',
  forge: 'forge work and smiths\' wages', couriers: 'couriers\' fees, forward camps and their upkeep', purchases: 'shops, temples, stables, trainers and the trading post', treasury: 'town works, statues, villages, roads, wings, estates, livery, commissions, trainers, squires, wishes, the auction, the Games, patronage, scholars, ventures and the crusade fund', holdings: 'grain and wine from the guild\'s estates, and its trade ventures\' returns', 'o.other': 'fares, rescues, losses to raiders and thieves'};
const dayOf = g => Math.floor((g.clock || 0) / DAY) + 1;
export const seasonOfDay = d => Math.floor((Math.max(1, d) - 1) / SEASON_DAYS);

/* the books: the Steward's day books (sim/steward.js fixSteward makes the same record), with the ledger's running balance */
export function books(g){
  const R = g && g.realm; if (!R) return null;
  const S = R.steward || (R.steward = {});
  if (!Array.isArray(S.days)) S.days = [];
  if (S.last === undefined) S.last = null; if (S.hired === undefined) S.hired = -99;
  if (!Number.isFinite(S.bal)) S.bal = Number.isFinite(g.gold) ? g.gold : 0;           // an older save: the books start from what is in the coffers now
  if (!Array.isArray(S.seasons)) S.seasons = [];
  if (S.unbooked == null){ S.unbooked = 0; S.unbookedN = 0; }
  return S;
}
const freshPage = (day, open) => ({day, inc: 0, wages: 0, upkeep: 0, repairs: 0, build: 0, hire: 0, i: {}, o: {}, open, close: open});
/* today's page (a new one starts with the balance it opens on; the oldest of eight is added to the running totals) */
export function page(g){
  const S = books(g); if (!S) return null; const day = dayOf(g); let b = S.days[S.days.length - 1];
  if (!b || b.day !== day){
    if (S.days.length >= 8){ const old = S.days[0], T = S.tot || (S.tot = {}); addInto(T, old); }
    b = freshPage(day, S.bal); S.days.push(b); if (S.days.length > 8) S.days.splice(0, S.days.length - 8); }
  if (!b.i) b.i = {}; if (!b.o) b.o = {}; if (b.open == null){ b.open = S.bal; b.close = S.bal; }
  return b;
}
/* the season's page */
function seasonPage(g){
  const S = books(g), n = seasonOfDay(dayOf(g)); let s = S.seasons[S.seasons.length - 1];
  if (!s || s.n !== n){ s = {n, from: n*SEASON_DAYS + 1, i: {}, o: {}, open: S.bal, close: S.bal}; S.seasons.push(s); if (S.seasons.length > 4) S.seasons.splice(0, S.seasons.length - 4); }
  return s;
}
/* add one page's numbers into a running total (numbers, and the kinds in and out) */
function addInto(T, b){
  for (const k in b){ const v = b[k]; if (k === 'day' || k === 'open' || k === 'close') continue;
    if (typeof v === 'number') T[k] = (T[k] || 0) + v;
    else if (v && typeof v === 'object'){ const o = T[k] || (T[k] = {}); for (const q in v) o[q] = (o[q] || 0) + v[q]; } }
}
export { addInto };

/* write n gold to a kind: side 'i' (money in) or 'o' (money out) */
function book(g, side, kind, n){
  const S = books(g); if (!S || !n) return;
  const L = side === 'i' ? IN_KINDS : OUT_KINDS; if (!L[kind]) kind = 'other';
  const b = page(g), s = seasonPage(g);
  b[side][kind] = (b[side][kind] || 0) + n; s[side][kind] = (s[side][kind] || 0) + n;
  S.bal += side === 'i' ? n : -n; b.close = S.bal; s.close = S.bal;
}
/* money in: the coffers grow by n (n may be negative: a share handed back) */
export function earn(g, n, kind){ n = +n || 0; if (!n) return 0; g.gold += n; book(g, 'i', kind || 'other', n); return n; }
/* money out: the coffers shrink by n */
export function spend(g, n, kind){ n = +n || 0; if (!n) return 0; g.gold -= n; book(g, 'o', kind || 'other', n); return n; }
/* a change that may go either way: in to one kind, out of another */
export function move(g, d, inKind, outKind){ d = +d || 0; if (d > 0) return earn(g, d, inKind); if (d < 0) spend(g, -d, outKind); return d; }
/* gold changed without a word of why (an older routine, a test harness): booked to Other and counted, so the books
   still balance and the policing engine can name it. Called each in-game hour; returns the amount found */
export function reconcile(g){
  const S = books(g); if (!S || !Number.isFinite(g.gold)) return 0; const d = g.gold - S.bal;
  if (Math.abs(d) < .5){ if (d) S.bal = g.gold; return 0; }
  const keep = g.gold; g.gold = S.bal; move(g, d, 'other', 'other'); g.gold = keep; S.bal = keep;
  S.unbooked += Math.abs(d); S.unbookedN++; S.lastUnbooked = {day: dayOf(g), d: Math.round(d)};
  return d;
}

/* ---------------------------------------------------------------- reading the books (the LEDGER sheet, the policing) */
const sum = o => Object.values(o || {}).reduce((a, v) => a + v, 0);
/* a period's totals: 'today', 'week' (the last seven days) or 'season'. {i, o, inT, outT, net, open, close, days} */
export function period(g, which){
  const S = books(g); if (!S) return null; const day = dayOf(g), out = {i: {}, o: {}, open: S.bal, close: S.bal, days: 0, which};
  const take = b => { for (const side of ['i', 'o']) for (const [k, v] of Object.entries(b[side] || {})) out[side][k] = (out[side][k] || 0) + v; };
  if (which === 'season'){ const n = seasonOfDay(day), s = S.seasons.find(q => q.n === n); if (s){ take(s); out.open = s.open; out.close = s.close; out.from = s.from; } out.days = day - n*SEASON_DAYS; out.to = n*SEASON_DAYS + SEASON_DAYS; }
  else { const span = which === 'today' ? 1 : 7, pages = S.days.filter(b => day - b.day < span).sort((a, b) => a.day - b.day);
    for (const b of pages) take(b); if (pages.length){ out.open = pages[0].open ?? S.bal; out.close = pages[pages.length - 1].close ?? S.bal; } out.days = pages.length; }
  out.inT = sum(out.i); out.outT = sum(out.o); out.net = out.inT - out.outT;
  return out;
}
/* everything booked since the books began, by kind: the pages rolled into the running totals (S.tot) and the eight still
   open. tally keeps a copy now; since says what came in and went out between then and now (the Since you left card) */
function allTotals(S){ const T = {i: {}, o: {}}; for (const b of [S.tot || {}, ...S.days]) for (const side of ['i', 'o']) for (const [k, v] of Object.entries(b[side] || {})) T[side][k] = (T[side][k] || 0) + v; return T; }
export const tally = g => { const S = books(g); return S ? allTotals(S) : {i: {}, o: {}}; };
export function since(g, then){
  const S = books(g), now = S ? allTotals(S) : {i: {}, o: {}}, out = {i: {}, o: {}}; then = then || {i: {}, o: {}};
  for (const side of ['i', 'o']) for (const [k, v] of Object.entries(now[side])){ const d = v - ((then[side] || {})[k] || 0); if (Math.round(d)) out[side][k] = d; }
  out.inT = sum(out.i); out.outT = sum(out.o); out.net = out.inT - out.outT; return out; }
const money = n => whole(Math.abs(n));
const nameOf = (side, k) => (side === 'i' ? IN_KINDS : OUT_KINDS)[k].toLowerCase().replace(/^the /, 'the ');
/* what changed most, in a plain-English line */
export function ledgerLine(P, label){
  if (!P) return ''; const top = side => Object.entries(P[side]).filter(([, v]) => Math.round(v) > 0).sort((a, b) => b[1] - a[1])[0];
  const a = top('i'), b = top('o');
  if (!a && !b) return `No gold came in or went out ${label}.`;
  const parts = [];
  if (a) parts.push(`Most of the gold ${label} came from ${nameOf('i', a[0])} (${money(a[1])})`);
  if (b) parts.push(`${a ? 'the' : 'The'} biggest cost was ${nameOf('o', b[0])} (${money(b[1])})`);
  const tail = P.net >= 0 ? `The coffers are ${money(P.net)} up.` : `The coffers are ${money(P.net)} down.`;
  return `${parts.join('; ')}. ${tail}`;
}
/* the policing engine's view: is the balance the gold in the coffers, and do the pages add up? */
export function ledgerFaults(g){
  const S = books(g), out = []; if (!S) return out;
  if (Math.abs(S.bal - g.gold) >= .5) out.push(`the ledger's balance (${Math.round(S.bal)}) is not the gold in the coffers (${Math.round(g.gold)})`);
  for (const b of S.days){ if (b.open == null) continue; const net = sum(b.i) - sum(b.o); if (Math.abs(b.open + net - b.close) >= .5) out.push(`day ${b.day}'s page opens on ${Math.round(b.open)} and closes on ${Math.round(b.close)}, but its entries come to ${Math.round(net)}`); }
  for (const s of S.seasons){ const net = sum(s.i) - sum(s.o); if (Math.abs(s.open + net - s.close) >= .5) out.push(`season ${s.n + 1}'s page does not add up`); }
  return out;
}
