/* A town's SERVICES made clear (iq-m5-334x; the menus' design signed off 25 Nov, the shared pattern M3 A, the sweep M7):
   the pure part, which the services sheet (view/servicesheet.js svcsSheet) draws and the policing reads. Reads only;
   nothing here changes the guild.
   - svcHead: how the services can be used now: IN PERSON (the Company is here, the town's standing and its prices), BY
     COURIER (its fee, the hours there and back), or only in person (a caravan, a fair or a war camp the Company is not at);
   - svcGroups: the services in groups, GEAR AND GOODS, CARE AND MENDING, PEOPLE AND WORK, THE TOWN'S OWN; each row the
     service and its one fact now (what it has, a price), a second line only when it says something (an upgrade for a
     hero, prices dear or cheap here, no bed free). */
import { placeById } from '../sim/world.js';
import { servicesAt, inPerson, inPersonOnly, fromAfarLine, serviceName, shelf, recruitsAt, draughtCost, woundedHere, honeable, mountsAt, gemsAt, booksAt, noticesAt, bedsFree, priceK } from '../sim/services.js';
import { buyFor } from '../sim/gearfirst.js';
import { STABLE } from '../sim/town.js';
import { courierPlan } from '../sim/couriers.js';
import { standingAt, STEP_PRICE } from '../sim/places.js';
import { CARE } from '../sim/care.js';
import { whole } from '../sim/numfmt.js';

/* the groups, in the design's order: [key, title, tip, the kinds of offer in it] */
export const SVC_GROUPS = [['goods', 'GEAR AND GOODS', 'svcGroup:goods', ['gear', 'post', 'gems', 'books', 'mounts']],
  ['care', 'CARE AND MENDING', 'svcGroup:care', ['draughts', 'mend', 'hone']],
  ['people', 'PEOPLE AND WORK', 'svcGroup:people', ['recruits', 'notices']],
  ['own', 'THE TOWN\'S OWN', 'svcGroup:own', ['makers']]];
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const first = s => String(s).split(' ')[0];
/* prices here against the usual, in words (null when about the usual): the place's own (its kind, its standing, this
   week) said once in the head, a service's only when it differs from the place's (a mining town's cheap smiths) */
const kWord = (k, what, than = 'the usual') => k <= .93 ? `${what} about ${Math.round((1 - k)*100)}% under ${than}.` : k >= 1.08 ? `${what} about ${Math.round((k - 1)*100)}% over ${than}.` : null;
export const placeK = (G, place) => priceK(G, place, 'any');
export function priceWord(G, place, svc){ return kWord(priceK(G, place, svc)/placeK(G, place), 'Its prices', 'the town\'s'); }

/* one service's row: {svc, name, right, sub, col ('ok' | 'none' | 'warn'), tip} */
export function svcRow(G, place, S, person){
  const w = S.what, row = (right, col, sub) => ({svc: S.svc, name: serviceName(place, S.svc), right, col, sub: sub || '', tip: 'svc:' + S.svc});
  const pw = () => priceWord(G, place, S.svc);
  if (w === 'gear' || w === 'post'){ const L = shelf(G, place, S.svc); if (!L.length) return row('BARE SHELVES', 'none', 'New stock comes in every few days.');
    /* better for whom by the game's one gear rule (sim/gearfirst.js buyFor, the Steward's bar; the owner, 14 Dec: "it's
       either better or it's not"), never the old score's guess */
    const ctx = {}, who = []; for (const it of L){ const V = buyFor(G, it, ctx); if (V && !who.includes(first(V.who))) who.push(first(V.who)); }
    return row(plural(L.length, w === 'post' ? 'FIND' : 'PIECE', w === 'post' ? 'FINDS' : 'PIECES'), 'ok', [who.length ? `Better gear for ${who.length > 2 ? `${who.slice(0, 2).join(', ')} and others` : who.join(' and ')}.` : 'Nothing better for the guild now.', pw() || ''].filter(Boolean).join(' ')); }
  if (w === 'recruits'){ const R = recruitsAt(G, place, S.svc), free = bedsFree(G);
    if (!R.length) return row('NOBODY NOW', 'none', (G.realm.renown || 0) < 300 ? 'The guild is not known well enough here yet.' : '');
    return row(`${R.length} LOOKING`, free > 0 ? 'ok' : 'warn', free > 0 ? '' : 'No bed free at the hall: build up the Barracks.'); }
  if (w === 'notices'){ const N = noticesAt(G, place); return row(N.length ? plural(N.length, 'NOTICE', 'NOTICES') : 'NOTHING POSTED', N.length ? 'ok' : 'none'); }
  if (w === 'draughts') return row(`${whole(draughtCost(G, place))} G EACH`, 'ok', [person && CARE.draught.svc.includes(S.svc) ? 'Mending draughts too.' : '', pw() || ''].filter(Boolean).join(' '));
  if (w === 'mend'){ const W = person ? woundedHere(G, place) : []; const care = person && CARE.dress.svc.includes(S.svc) ? 'Field dressings for the road too.' : '';
    return row(W.length ? `${W.length} TO MEND` : 'NOBODY HURT', W.length ? 'warn' : 'none', W.length ? `${W.map(first).join(', ')} ${W.length === 1 ? 'is' : 'are'} hurt.${care ? ' ' + care : ''}` : care); }
  if (w === 'hone'){ const L = person ? honeable(G, place) : []; return row(L.length ? plural(L.length, 'PIECE TO HONE', 'PIECES TO HONE') : 'NOTHING TO HONE', L.length ? 'ok' : 'none'); }
  if (w === 'mounts'){ const M = mountsAt(G, place); if (!M.length) return row('NOTHING FASTER', 'none', (G.realm.stable || 0) >= STABLE.length - 1 ? 'The guild\'s own coach is the fastest way there is.' : 'Nothing in these stalls beats what the guild rides now.');
    return row(`FROM ${whole(Math.min(...M.map(q => q.price)))} G`, 'ok', `${plural(M.length, 'way', 'ways')} to travel faster than the guild does now.`); }
  if (w === 'gems'){ const Q = gemsAt(G, place); return row(Q.length ? plural(Q.length, 'GEM', 'GEMS') : 'TRAY EMPTY', Q.length ? 'ok' : 'none'); }
  if (w === 'books'){ const B = booksAt(G, place); return row(B.length ? plural(B.length, 'BOOK', 'BOOKS') : 'NONE THIS WEEK', B.length ? 'ok' : 'none'); }
  return row('OPEN', 'ok'); }

/* the groups: [key, title, tip, [rows]], the empty ones left out; by courier, what only the Company can do in person is
   left out (the temple, the smithy, the board) */
export function svcGroups(G, place, person){
  const L = servicesAt(place, G).filter(S => person || !S.personal), rows = L.map(S => Object.assign(svcRow(G, place, S, person), {what: S.what}));
  if (place === 'larkspire') rows.push({svc: 'makers', what: 'makers', name: 'The makers\' halls', right: 'OPEN', col: 'ok', sub: 'Six one-of-a-kind pieces, and leaf-runes.', tip: 'makers'});
  return SVC_GROUPS.map(([k, t, tip, kinds]) => [k, t, tip, rows.filter(r => kinds.includes(r.what))]).filter(q => q[3].length); }

/* the head: {mode ('person' | 'courier' | 'afar' | 'left'), title, body, tip} */
export function svcHead(G, place, via){
  const P = placeById(place) || {name: place}, person = via === 'person' && inPerson(G, place);
  if (person){ const S = standingAt(G, place), off = Math.round((1 - STEP_PRICE[S.step])*100);
    return {mode: 'person', title: `IN PERSON · THE COMPANY IS IN ${P.name.toUpperCase()}`, body: `Buy, hire and have things done here. Standing: ${S.name}${off ? `, prices ${off}% lower for it` : ''}.${(w => w ? ' ' + w : '')(kWord(placeK(G, place), 'All told, prices'))}`, tip: 'inPerson'}; }
  if (inPersonOnly(P)) return {mode: 'afar', title: 'IN PERSON ONLY', body: fromAfarLine(P), tip: 'inPerson'};
  const C = courierPlan(G, place), h = v => Math.max(1, Math.round(v));
  return {mode: via === 'person' ? 'left' : 'courier', title: `BY COURIER · ${h(C.out.hours)} H THERE, ${h(C.back.hours)} H BACK · ${whole(C.fee)} G`,
    body: `${via === 'person' ? `The Company is not in ${P.name} any more. ` : ''}Goods are paid for in ${P.name} if still there, and ride back with the courier; a recruit is held for the guild until the courier comes, and rides beside it.`, tip: 'courierFee'}; }
