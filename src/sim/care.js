/* Care for the hurt (iq-m5-063; the user's point 18, 31 Oct: "bandages and items speed the healing of the wounded").
   Before this, a wound outside a dungeon healed only on its timer (the hall's infirmary, sim/hall.js MEND; a temple,
   sim/town.js and sim/services.js). Now the Company carries two kinds of care (g.company.care):
   - field dressings: clean linen, salve and splints. Whoever tends them (the Company's cleric when fit and at hand, else
     the steadiest hand with the Company, else the wounded hero themself) dresses a light wound once, on the road, at camp
     or in a town: it cuts what is left of the wound by a share, capped in hours (a cleric's hand does more);
   - mending draughts: an apothecary's tonic (not the dungeon's healing draughts), drunk once for a wound that still has
     some hours to run: it cuts a further share, capped.
   Never below the old rules: a wound only ever gets shorter, so "a day at most" holds; a grave wound (graveUntil) is not
   dressed in the field: the gravely wounded still go to the healers (sim/rejoin.js); at the hall the infirmary tends the
   wounded, so nothing is used there.
   The Company buys them in person in a town: field dressings where there is a market, an apothecary, a temple or a shrine;
   mending draughts only at an apothecary. The Steward keeps a few by the Purse (Save keeps fewest), never below the
   reserve; the player buys them on the service's sheet. Booked in the ledger as Purchases. Deterministic: no dice. */
import { servedTier, byServed, servedEntries } from './served.js';      // resources first: the founders, then seats 5 and 6, then the rest (iq-m5-324b)
import { isHealer } from './classes.js';
import { DAY, HOUR } from './realm.js';
import { injured } from './hall.js';
import { placeById } from './world.js';
import { spend } from './ledger.js';
import { priceScale } from './town.js';
import { reserve } from './steward.js';
import { priceK } from './services.js';

export const CARE = {
  dress: {k: .3, cap: 4, kHand: .2, capHand: 3, min: 1.5, base: 8, svc: ['market', 'apothecary', 'temple', 'shrine']},      // a share of what is left, capped in hours; worth a dressing only past min hours
  draught: {k: .35, cap: 5, min: 4, base: 26, svc: ['apothecary']},
  carry: {dress: 8, draught: 4},      // what the Company can carry
  want: {Save: {dress: 2, draught: 0}, Arm: {dress: 4, draught: 2}, Build: {dress: 3, draught: 1}}      // what the Steward keeps by the Purse
};
export const CARE_NAME = {dress: 'field dressings', draught: 'mending draughts'}, CARE_ONE = {dress: 'a field dressing', draught: 'a mending draught'};
export function fixCare(g){ const C = g.company || (g.company = {}), K = C.care || (C.care = {}); for (const k of ['dress', 'draught', 'used', 'bought']) if (typeof K[k] !== 'number') K[k] = 0; return K; }
const trip = g => g.realm && g.realm.trip;
const atHall = g => { const T = trip(g); return !T || !T.party || (T.phase === 'home' && (T.place || 'hall') === 'hall'); };
const withCo = g => { const T = trip(g); return T ? [...(T.party || []), ...(T.carry || [])].filter(n => g.heroes[n]) : []; };
/* who is at hand to tend the wounded (not inside the dungeon) */
const atHand = g => { const T = trip(g), inside = T && T.phase === 'delve' ? new Set(T.party || []) : new Set(); return withCo(g).filter(n => !inside.has(n)); };
/* the price of one, in a town (by the guild's level, the kind of place and the town's standing) */
export const carePrice = (g, placeId, kind) => Math.max(kind === 'dress' ? 2 : 6, Math.round(CARE[kind].base * priceScale(g) * priceK(g, placeId, CARE[kind].svc.find(s => ((placeById(placeId) || {}).services || []).includes(s)) || 'market')));
/* what a town sells of it: ['dress', 'draught'] */
export function careSold(placeId){ const P = placeById(placeId); if (!P) return []; return ['dress', 'draught'].filter(k => CARE[k].svc.some(s => (P.services || []).includes(s))); }
/* the Company is resting in this town (buying in person) */
export const careHere = (g, placeId) => { const T = trip(g); return !!(T && T.party && T.phase === 'home' && T.place === placeId); };
/* buy n in person; returns 'ok', 'away', 'none' (not sold here), 'full', 'cost' */
export function buyCare(g, placeId, kind, n, by){
  if (!careHere(g, placeId)) return 'away'; if (!careSold(placeId).includes(kind)) return 'none';
  const K = fixCare(g), room = CARE.carry[kind] - K[kind]; n = Math.min(n || 1, room); if (n <= 0) return 'full';
  const c = carePrice(g, placeId, kind)*n; if (g.gold < c) return 'cost';
  spend(g, c, 'purchases'); K[kind] += n; K.bought += n;
  note(g, `${by === 'steward' ? 'The Steward buys' : 'Bought'} ${n} ${n === 1 ? CARE_ONE[kind].replace(/^an? /, '') : CARE_NAME[kind]} in ${placeById(placeId).name} for ${c} gold; ${n === 1 ? 'it goes' : 'they go'} with the Company.`);
  return 'ok';
}
const note = (g, text) => { g.notes = g.notes || []; g.notes.push({t: g.clock || 0, text}); if (g.notes.length > 20) g.notes.shift(); };
const feed = (g, text) => { const R = g.realm; if (!R || !R.feed) return; R.feed.push({day: Math.floor((g.clock || 0)/DAY) + 1, text}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
/* the tender for the wounded: the cleric if fit and at hand, else the steadiest hand, else the wounded themself */
function tender(g, n){
  const H = atHand(g).filter(m => m !== n), fit = H.filter(m => !injured(g, g.heroes[m]));
  const cl = fit.find(m => g.heroes[m].cls === 'cleric') || fit.find(m => isHealer(g.heroes[m].cls)); if (cl) return {who: cl, cleric: true};      // a cleric, else a paladin (iq-m5-066)
  const best = (fit.length ? fit : H).slice().sort((a, b) => ((g.heroes[b].acumen || 0) - (g.heroes[a].acumen || 0)) || (a < b ? -1 : 1))[0];
  return {who: best || n, cleric: !!best && isHealer(g.heroes[best].cls)};
}
/* each hour (from sim/camps.js basesHour): the wounded with the Company are dressed and dosed; in a town the Steward
   restocks by the Purse */
export function careHour(g){
  if (!g || !g.realm || atHall(g)) return; const K = fixCare(g), now = g.clock || 0;
  for (const n of byServed(g, withCo(g))){ const h = g.heroes[n]; if (!h) continue;      /* (the founders' wounds dressed first, iq-m5-324b) */
    if (!injured(g, h)){ if (h.care) delete h.care; continue; }
    if (h.graveUntil && h.graveUntil >= h.injuredUntil) continue;      // a grave wound wants the healers (sim/rejoin.js)
    const T = trip(g); if (T.phase === 'delve' && (T.party || []).includes(n)) continue;      // (inside the dungeon: tended when out)
    const C = h.care || (h.care = {}), left = () => (h.injuredUntil - now)/HOUR;
    if (!C.dressed && K.dress > 0 && left() > CARE.dress.min){ const t = tender(g, n), k = t.cleric ? CARE.dress.k : CARE.dress.kHand, cap = t.cleric ? CARE.dress.cap : CARE.dress.capHand, cut = Math.min(cap, left()*k);
      { const w0 = h.injuredUntil; h.injuredUntil = now + (left() - cut)*HOUR; C.was = w0; C.now = h.injuredUntil; } K.dress--; K.used++; C.dressed = t.who; C.at = now;
      feed(g, t.who === n ? `${n} dresses their own wound with a field dressing: ${Math.round(cut*10)/10} hours sooner on their feet.` : `${t.who} dresses ${n}'s wound with a field dressing: ${Math.round(cut*10)/10} hours sooner on their feet.`); }
    if (!C.draught && K.draught > 0 && left() > CARE.draught.min){ const cut = Math.min(CARE.draught.cap, left()*CARE.draught.k);
      { const w0 = h.injuredUntil; h.injuredUntil = now + (left() - cut)*HOUR; C.was = Math.max(C.was || 0, w0); C.now = h.injuredUntil; } K.draught--; K.used++; C.draught = true; C.at = now;
      feed(g, `${n} drinks a mending draught: ${Math.round(cut*10)/10} hours sooner on their feet.`); }
  }
  // the Steward restocks in a town by the Purse, never below the reserve
  const T = trip(g); if (T.phase !== 'home' || !placeById(T.place)) return;
  const purse = (g.charter || {}).purse || 'Arm', W = CARE.want[purse] || CARE.want.Arm, sold = careSold(T.place);
  for (const k of ['dress', 'draught']){ if (!sold.includes(k) || K[k] >= W[k]) continue; const c = carePrice(g, T.place, k)*(W[k] - K[k]);
    if (g.gold - c >= reserve(g)) buyCare(g, T.place, k, W[k] - K[k], 'steward'); }
}
/* the hero line: "bandaged: mends by 14:00" (or tomorrow), or null */
export function careLine(g, h){
  const C = h && h.care; if (!C || !injured(g, h) || !(C.dressed || C.draught)) return null;
  const end = h.injuredUntil, hr = Math.floor(((end % DAY)/DAY)*24), day = Math.floor(end/DAY) - Math.floor((g.clock || 0)/DAY);
  return `${C.dressed && C.draught ? 'bandaged and dosed' : C.dressed ? 'bandaged' : 'dosed'}: mends by ${day > 0 ? 'tomorrow ' : ''}${String(hr).padStart(2, '0')}:00`;
}
/* the Company's care, in a line (the Company sheet's pack, the service sheets) */
export const careStock = g => { const K = fixCare(g); return `${K.dress} field dressing${K.dress === 1 ? '' : 's'} and ${K.draught} mending draught${K.draught === 1 ? '' : 's'}`; };
/* the policing: a wound never made longer, never past a day, grave wounds untouched (checked by tools/police/care.mjs) */
export function careFaults(g, before){
  const out = [];
  for (const [n, h] of Object.entries(g.heroes || {})){ const b = before && before[n];
    if (h.care && h.care.now != null && h.care.now > h.care.was + 1e-6) out.push(`${n}'s wound grew longer when it was tended`);
    if (h.care && h.graveUntil && h.graveUntil >= h.injuredUntil && (h.care.dressed || h.care.draught) && h.care.at >= (h.graveUntil - 8*DAY)) out.push(`${n}'s grave wound was dressed in the field`); }
  const K = (g.company || {}).care; if (K){ if (K.dress < 0 || K.draught < 0) out.push('the Company carries less than no care'); if (K.dress > CARE.carry.dress || K.draught > CARE.carry.draught) out.push('the Company carries more care than it can'); }
  return out;
}
export const CARE_TIPS = {
  care: {title: 'Care for the hurt', what: 'Field dressings and mending draughts the Company carries, to get a wounded hero on their feet sooner away from the hall.', forWhat: 'Getting the Company\'s wounded back on their feet sooner, so it can set out again.', how: 'Buy them in person in a town while the Company is there: field dressings at a market, apothecary, temple or shrine; mending draughts at an apothecary. The Steward keeps a few by the Purse; they are used on their own.'},
  dressings: {title: 'Field dressings', what: `Linen, salve and splints. Dressing a wound cuts what is left of it by ${Math.round(CARE.dress.k*100)}% (at most ${CARE.dress.cap} hours) in a cleric's hands, ${Math.round(CARE.dress.kHand*100)}% (at most ${CARE.dress.capHand} hours) in anyone else's.`, forWhat: 'Shortening a light wound on the road, at camp or in a town.', how: `Bought in person in a town with a market, an apothecary, a temple or a shrine; the Company carries ${CARE.carry.dress} at most. Each wound is dressed once, on the road, at camp or in a town; a grave wound goes to the healers instead.`},
  mendDraught: {title: 'Mending draughts', what: `An apothecary's tonic for a wound (not the dungeon's healing draughts). It cuts what is left of a wound by ${Math.round(CARE.draught.k*100)}% (at most ${CARE.draught.cap} hours).`, forWhat: 'Shortening a long wound further.', how: `Bought in person at an apothecary; the Company carries ${CARE.carry.draught} at most. A wounded hero drinks one when the wound still has over ${CARE.draught.min} hours to run.`},
  bandaged: {title: 'Bandaged', what: 'This hero\'s wound has been dressed or dosed: the time shown is when they will be fit again.', forWhat: 'Knowing when a wounded hero will be fit.', how: 'Wounds are tended on their own while the Company carries field dressings or mending draughts. The hall\'s infirmary tends those at home.'}};
