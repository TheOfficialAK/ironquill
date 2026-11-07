/* The pick of a shop's goods, on show, and a hero sent to buy one (iq-m5-143, the user's point 8 of 7 Nov: "a smith or
   shop's rare goods on pedestals or racks, and the player able to ask heroes to buy them").

   A shop that sells gear (a merchant, an armourer, the great forge, a trading post) keeps the best of what is on its shelf
   this week out on show: on a plinth, a stand or in a glazed case inside by the door (view/citymap.js showGoods lays the
   stands out with the shop; the town draws on them what this returns), and out in front of the door on a market day. A
   piece is notable when it is rare or better; with nothing rare on the shelf the shop shows its best.

   On the shop's sheet (in person only, while the Company is in that town) the player may ask one of the Company to buy a
   piece for themselves: ASK <NAME> TO BUY. It goes on only if that hero can use it (calling and level), the guild has the
   price, and paying it leaves the purse above the reserve the Charter keeps (sim/steward.js reserve); the hero walks to
   the shop, pays, and puts it on at once (CHOSEN BY YOU: the Steward never swaps it), or, when the pack's hands are
   full, it is kept for them in the pack. Read-only to look at: nothing here changes the guild except askBuy. */
import { shelf, inPerson, companyIn, SERVICE_USE } from './services.js';
import { canUse, score, slotFor } from './items.js';
import { reserve } from './steward.js';
import { packKeptFor } from './pack.js';
import { wearPiece, gearSpot } from './gear.js';
import { the, The } from './words.js';

export const DISPLAY = {max: 3, svcs: ['market', 'armoury', 'forge', 'tradepost'], rank: {com: 0, unc: 1, rar: 2, epi: 3, leg: 4, anc: 5}, notable: 2};
/* the pieces a shop has on show: up to DISPLAY.max, the rarest first, then the strongest; each with show 'rare' (rare or
   better) or 'best' (the pick of a plain shelf) */
export function notable(g, placeId, svc){
  if (!DISPLAY.svcs.includes(svc) || !(SERVICE_USE[svc] && (SERVICE_USE[svc].what === 'gear' || SERVICE_USE[svc].what === 'post'))) return [];
  let items; try { items = shelf(g, placeId, svc); } catch (e) { return []; }
  const R = DISPLAY.rank, pw = it => +(String(it.power || '').replace(/[^0-9.]/g, '')) || 0;
  return items.slice().sort((a, b) => (R[b.rar] || 0) - (R[a.rar] || 0) || pw(b) - pw(a)).slice(0, DISPLAY.max).map(it => Object.assign({show: (R[it.rar] || 0) >= DISPLAY.notable ? 'rare' : 'best'}, it));
}
/* who of the Company here could buy a piece for themselves: [{name, slot, up (how much better than what they wear), fits}] */
export function askers(g, placeId, it){
  if (!inPerson(g, placeId)) return []; const T = g.realm.trip, out = [];
  for (const n of T.party || []){ const h = g.heroes[n]; if (!h || gearSpot(g, n) !== 'company') continue;
    const fits = canUse(h.cls, it, h.lv || 1), sl = slotFor({cls: h.cls, gear: h.gear || {}}, it), cur = (h.gear || {})[sl];
    out.push({name: n, slot: sl, fits, up: fits ? score(it, h.cls) - score(cur, h.cls) : 0}); }
  return out.sort((a, b) => b.fits - a.fits || b.up - a.up);
}
/* why a hero may not buy a piece, in plain words, or null when they may */
export function askWhy(g, placeId, it, n){
  if (!inPerson(g, placeId)) return 'away'; const a = askers(g, placeId, it).find(q => q.name === n); if (!a) return 'who';
  if (!a.fits) return 'fit'; if ((g.gold || 0) < it.price) return 'cost'; if ((g.gold || 0) - it.price < reserve(g)) return 'reserve'; return null; }
export const ASK_WORD = {away: 'Only while the Company is in this town.', who: 'They are not with the Company here.', fit: 'Not something they can use yet.', cost: 'The guild has not the gold.',
  reserve: 'It would take the purse below the reserve the Charter keeps.', gone: 'Sold to someone else already.', ok: null};
/* the hero buys it: paid from the guild's purse, worn at once (chosen by you) or kept for them in the pack. Returns 'ok'
   or why not (ASK_WORD) */
export function askBuy(g, placeId, svc, uid, n, buy){
  const it = shelf(g, placeId, svc).find(q => q.uid === uid); if (!it) return 'gone';
  const no = askWhy(g, placeId, it, n); if (no) return no;
  let got = null; const r = buy(placeId, svc, {uid}, q => { got = q; }); if (r !== 'ok' || !got) return r || 'gone';
  const c = packKeptFor(g, got, n, 'bought'), sl = slotFor({cls: g.heroes[n].cls, gear: g.heroes[n].gear || {}}, c);
  if (wearPiece(g, n, sl, c) !== 'ok') return 'kept';
  return 'ok';
}
export const askLine = (n, it, r) => r === 'ok' ? `${n} buys ${the(it.name)} and puts it on.` : r === 'kept' ? `${n} buys ${the(it.name)}; it rides in the pack, kept for them.` : ASK_WORD[r] || `${The(it.name)} stays on the shelf.`;
export const DISPLAY_TIPS = {
  hallPeople: {title: 'The people of the Quarter', what: 'Everyone who works at the Guild Quarter has a name: the Steward Osric, the smith, the cook, the healers and nurses, the gate wardens, the household\'s helpers, a trainer staying the week, and now and then people of another guild calling.',
    forWhat: 'Seeing who keeps the hall going and what they are about.',
    how: 'Tap someone in the Quarter. When they are doing something worth seeing (the Steward at his books, a nurse tending a wounded hero, the smith on an order, a trainer, a visitor on their errand) a card says who they are, what they do and what they are doing now, with NEXT PERSON; otherwise their name shows over them for a moment.'},
  notable: {title: 'On show', what: 'The best of a shop\'s shelf this week, set out on a plinth, a stand or in a glazed case by the door, and on a table in front of the shop on a market day: anything rare or better, else the shop\'s best piece.',
    forWhat: 'Seeing at a glance what is worth having in a town, and having one of the Company buy it.',
    how: 'Shops that sell gear show theirs: a merchant, an armourer, the great forge, a trading post. Open the shop\'s sheet (SERVICES in the town): the pieces on show are at the top. New stock comes in every few days, and the show changes with it.'},
  askBuy: {title: 'Ask a hero to buy', what: 'One of the Company buys a piece for themselves with the guild\'s gold and puts it on at once, marked chosen by you so the Steward never swaps it.',
    forWhat: 'Choosing who gets the town\'s best piece yourself, rather than leaving it to whoever it suits most.',
    how: 'In person only: while the Company is in that town, tap ASK and the hero\'s name under a piece on show. Only someone who can use it, only with the gold, and never below the reserve the Charter keeps. If the pack\'s hands are full it rides in the pack, kept for them.'}};
