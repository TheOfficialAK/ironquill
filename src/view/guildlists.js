/* The Guild screen's running sheets made clear (iq-m5-335h; the menus' design signed off 25 Nov, the shared pattern M3 A,
   the sweep M7): the pure part, which the sheets draw and the policing reads. Reads only; nothing here changes the guild.
   - ledgerHead, ledgerGroups: THE LEDGER: the period's net and the balance first, then MONEY IN and MONEY OUT, each kind
     a row, largest first (view/servicesheet.js ledgerSheet);
   - householdHead, householdGroups: THE HOUSEHOLD: who is employed, the wages, then each kind of helper under EMPLOYED,
     NONE HIRED YET and LATER (view/householdsheet.js householdTab);
   - couriersHead, courierPlacesList: COURIERS: who is on the road and the soonest home, then the towns a courier can go
     to, the Company's own first, then the nearest (view/servicesheet.js couriersTab);
   - guildsGroups, standOfRow: OTHER GUILDS: the guild's own place first, then the other guilds by how they stand with it,
     ALLIES, FRIENDLY, NEUTRAL, RIVALS, NEMESIS, each keeping its place on the board (view/hud.js ranksSheet);
   - housesHead, houseNext: NOBLE HOUSES: the houses' favour first, each with what its next step gives (view/hud.js
     housesTab). */
import { period, IN_KINDS, OUT_KINDS } from '../sim/ledger.js';
import { ROLES, ROLE_ORDER, members, countOf, roleOpen, householdWages, lodgeUp, beds, stateOf } from '../sim/household.js';
import { couriersOut, courierPlan, COURIER } from '../sim/couriers.js';
import { courierPlaces, companyIn } from '../sim/services.js';
import { standWord } from '../sim/rivals.js';
import { HOUSES, REP_TIERS, repTier, fixHouses } from '../sim/houses.js';
import { placeById } from '../sim/world.js';
import { whole } from '../sim/numfmt.js';
import { HOUR } from '../sim/realm.js';

const g$ = v => `${whole(v)} G`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const PERIOD_WORD = {today: 'TODAY', week: 'THIS WEEK', season: 'THIS MONTH'};

/* ---------------------------------------------------------------- the ledger */
/* the head: {title, body, tip, up} for a period of the books (null when the books are not open) */
export function ledgerHead(G, tab){
  const P = period(G, tab); if (!P) return null; const up = P.net >= 0;
  const top = side => Object.entries(P[side]).filter(([, v]) => Math.round(v) > 0).sort((a, b) => b[1] - a[1])[0];
  const a = top('i'), b = top('o'), body = [];
  body.push(`Balance ${whole(P.close)} gold, from ${whole(P.open)} at the start.`);
  if (a) body.push(`Most came from ${IN_KINDS[a[0]].toLowerCase()} (${whole(a[1])}).`);
  if (b) body.push(`The biggest cost was ${OUT_KINDS[b[0]].toLowerCase()} (${whole(b[1])}).`);
  if (!a && !b) body.push('No gold came in or went out yet.');
  return {title: `${up ? 'UP' : 'DOWN'} ${g$(Math.abs(P.net))} ${PERIOD_WORD[tab] || 'THIS WEEK'}`, body: body.join(' '), tip: 'ledgerHead', up}; }
/* the two sides: [[key, title, tip, total, [{k, name, v, tip}]]], each kind with any gold, largest first */
export function ledgerGroups(G, tab){
  const P = period(G, tab); if (!P) return [];
  const side = (vals, kinds, pre) => Object.entries(kinds).map(([k, nm]) => ({k, name: nm, v: vals[k] || 0, tip: pre + k})).filter(r => Math.round(r.v)).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  return [['in', 'MONEY IN', 'ledgerIn', P.inT, side(P.i, IN_KINDS, 'in:')], ['out', 'MONEY OUT', 'ledgerOut', P.outT, side(P.o, OUT_KINDS, 'out:')]]; }

/* ---------------------------------------------------------------- the household */
/* the head: {title, body, tip} */
export function householdHead(G, mine){
  const L = members(G), wage = householdWages(G);
  if (!lodgeUp(G)) return {title: 'NO HOUSEHOLD YET', body: 'The household lodge is a roofless foundation; helpers come once the hall is restored.', tip: 'household'};
  const out = L.filter(q => stateOf(G, q) !== 'home').length;
  return {title: `${plural(L.length, 'HELPER', 'HELPERS')} OF ${beds(G)} BEDS  ·  ${Math.round(wage*10)/10} G A DAY`,
    body: L.length ? `${out ? `${out} out on an errand or on the way. ` : ''}They never fight; each kind does its own work for the guild.` : (mine ? 'The lodge stands empty: hire the first helpers below.' : 'The lodge stands empty. The Steward hires by the Purse.'), tip: 'householdHead'}; }
/* the kinds of helper in groups: [[key, title, tip, [role]]], the empty groups left out */
export function householdGroups(G){
  const have = [], none = [], later = [];
  for (const role of ROLE_ORDER){ const open = roleOpen(G, role), n = countOf(G, role);
    if (!open && !n && role === 'chapter') continue;
    (n ? have : open ? none : later).push(role); }
  return [['have', 'EMPLOYED', 'hhEmployed', have], ['none', 'NONE HIRED YET', 'hhNone', none], ['later', 'LATER', 'hhLater', later]].filter(q => q[3].length); }

/* ---------------------------------------------------------------- the couriers */
/* the head: {title, body, tip} */
export function couriersHead(G){
  const now = G.clock || 0, out = couriersOut(G), own = out.filter(c => c.kind === 'courier').length;
  if (!out.length) return {title: `NOBODY ON THE ROAD  ·  ${COURIER.max} COURIERS FREE`, body: 'Send a courier to a town below to buy, hire or order there; it rides back along the real roads.', tip: 'couriersHead'};
  const soon = out.slice().sort((a, b) => a.end - b.end)[0], hrs = Math.max(1, Math.round((soon.end - now)/HOUR));
  return {title: `${out.length} ON THE ROAD  ·  ${Math.max(0, COURIER.max - own)} OF ${COURIER.max} COURIERS FREE`, body: `The soonest home in about ${hrs} h.`, tip: 'couriersHead'}; }
/* the towns a courier can go to: [{place, name, hours, fee, here}], the town the Company is in first, then the nearest */
export function courierPlacesList(G){
  const here = companyIn(G);
  return courierPlaces(G).map(pl => { const P = placeById(pl) || {name: pl}, C = courierPlan(G, pl); return {place: pl, name: P.name, hours: C.hours, fee: C.fee, here: pl === here}; })
    .sort((a, b) => (b.here - a.here) || a.hours - b.hours || a.name.localeCompare(b.name)); }

/* ---------------------------------------------------------------- the other guilds */
export const GUILD_GROUPS = [['Ally', 'ALLIES', 'guildsGroup:ally'], ['Friendly', 'FRIENDLY', 'guildsGroup:friendly'], ['Neutral', 'NEUTRAL', 'guildsGroup:neutral'], ['Rival', 'RIVALS', 'guildsGroup:rival'], ['Nemesis', 'NEMESIS', 'guildsGroup:nemesis']];
/* how a guild on the board stands with ours: a sworn pact counts as an ally whatever the number */
export function standOfRow(G, r){ const pacts = ((G.realm && G.realm.together) || {}).pacts || []; return pacts.some(p => p.id === r.id) ? 'Ally' : standWord(r.stand || 0); }
/* the board's rows in groups: [[key, title, tip, [{r, at}]]] (at: the place on the board, from 1); the guild's own first */
export function guildsGroups(G, rows){
  const at = rows.map((r, i) => ({r, at: i + 1})), me = at.filter(q => q.r.you), out = [];
  if (me.length) out.push(['you', 'YOUR GUILD', 'guildsGroup:you', me]);
  for (const [k, t, tip] of GUILD_GROUPS){ const L = at.filter(q => !q.r.you && standOfRow(G, q.r) === k); if (L.length) out.push([k, t, tip, L]); }
  return out; }

/* ---------------------------------------------------------------- the noble houses */
/* what a house's next step of favour gives, in words (null at the top) */
const NEXT_GIVES = ['It posts patron contracts: a named site in its band, half again the gold.', 'Its seat\'s feast gives the guild a little renown each festival month.', null, 'Patronage of the house through the Treasury, and a title.'];
export function houseNext(k, v){
  const t = repTier(v || 0), nx = REP_TIERS[t + 1]; if (!nx) return null;
  return {name: nx[1], at: nx[0], left: Math.max(0, nx[0] - (v || 0)), gives: t + 1 === 3 ? HOUSES[k].perkText : NEXT_GIVES[t]}; }
/* the head: {title, body, tip} */
export function housesHead(G){
  const H = fixHouses(G), ks = Object.keys(HOUSES), best = ks.slice().sort((a, b) => (H.rep[b] || 0) - (H.rep[a] || 0))[0], perks = ks.filter(k => (H.rep[k] || 0) >= 600).length;
  const pat = ks.filter(k => H.patron[k] && H.patron[k].until > (G.clock || 0));
  const bt = repTier(H.rep[best] || 0);
  return {title: bt ? `BEST FAVOUR: ${HOUSES[best].name.toUpperCase()}, ${REP_TIERS[bt][1].toUpperCase()}` : 'NO HOUSE KNOWS THE GUILD YET',
    body: `${perks ? (perks === 1 ? 'One house grants the guild its perk. ' : `${perks} houses grant the guild their perks. `) : ''}${pat.length ? `A patron contract waits from ${pat.map(k => HOUSES[k].name).join(' and ')}. ` : ''}Clear sites in a house's grades to win its favour.`, tip: 'housesHead'}; }
