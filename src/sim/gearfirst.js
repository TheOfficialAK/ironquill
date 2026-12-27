/* Who gear goes to first, and what the stash keeps (iq-m5-324b; the user, 21 Nov, a standing rule: "the best gear always
   goes first to the four founders, then the Company's seats 5 and 6, then the rest of the guild's pool, no exceptions").

   The order (gearOrder): the founders as they stand in the Company, then its seats 5 and 6, then everyone else in the
   guild's roster. The Steward fits in that order (sim/guild.js stewardEquip), the forge serves it (sim/forge.js), a
   squad's find that beats a Company member's piece comes home to the stash for them, worn there or only in its bags,
   whatever the squads' share of finds (sim/guild.js settle, squadFindsHome, bagForCompany).

   Held (holdsOf): a stash piece that is a real upgrade by the Steward's own bar (run.js fitGain ok, about 2%) for a member
   of the Company is held for them, the best for each slot, the members in the order above, while they are away too: no
   one else is fitted with it. When the Company finds something better on the road, the held piece is no longer an
   upgrade and goes back to the pool by itself. The Company never travels back for gear: the Steward's rider takes held
   pieces out to it (sim/couriers.js riderHour). The player's own hand always stands: a piece kept for a hero (KEEP FOR)
   is theirs, a piece chosen by you gives way only to a better one that came in later (433), the Charter's GEAR switch governs whether he fits at all.

   The stash rule (keepWhy; the user, 14 Dec: "it's either better or it's not. if no, pass to the next hero that needs it
   and it's better gear, if not, scrap, if not worth the scrap, sell"): a piece stays only when it is held for one of the
   Company, a real upgrade for someone now, or kept for a hero by your own hand. No spares and no "later": anything else is
   scrapped or sold (sim/guild.js scrapOrSell). Deterministic: nothing here rolls dice. */
import { canUse, slotFor, score } from './items.js';
import { FOUNDERS } from './people.js';
import { fitGain, fitPass } from './run.js';
import { stewardMayFit, keptFrom, keptFor, orderLine } from './gear.js';
import { stashCap } from './hall.js';
import { setPlanFor } from './guild.js';
import { companyAway, withCompany } from './pack.js';

export const STASH_KEEP = {soon: 0, spares: 0};      // (no later, no spares: the user, 14 Dec)
const RAR = {com: 0, unc: 1, rar: 2, epi: 3, exa: 4, leg: 5, anc: 6};
const members = g => ((g.company || {}).members || []).filter(n => g.heroes && g.heroes[n]);
export const inCompany = (g, n) => members(g).includes(n);
/* the order gear goes in: the founders, then seats 5 and 6, then the rest of the roster */
export function gearOrder(g){ const M = members(g), F = FOUNDERS.map(f => f.name).filter(n => M.includes(n)), rest = M.filter(n => !F.includes(n));
  return [...F, ...rest, ...Object.keys(g.heroes || {}).filter(n => !M.includes(n))]; }
/* is this piece a real upgrade for this hero now (the Steward's own bar), in the slot it would go in */
function upFor(g, n, it, lvAdd, keep){ const h = g.heroes[n]; if (!h || !canUse(h.cls, it, (h.lv || 1) + (lvAdd || 0)) || keptFrom(g, it, n) || (it.forHero && it.forHero !== n && g.heroes[it.forHero])) return null;
  const sl = slotFor({cls: h.cls, gear: h.gear || {}}, it), cur = (h.gear || {})[sl]; if (!keep && !stewardMayFit(g, cur, it)) return null;      /* (what the stash keeps is not the Steward's to fit: a piece stays for someone whose gear is in your hands too) */
  const F = fitGain(h, it, sl); return F.ok ? {sl, gain: F.gain} : null; }
/* the stash pieces held for the Company: uid -> the member, the best for each of their slots, in the order above */
/* a hold the Steward made (a hunt's prize, a piece the forge made for them) is dropped once the piece is no longer a real upgrade for its hero; never one you set by hand (iq-m5-393) */
export function dropStaleKeeps(g){ for (const it of g.stash || []){ if (!it.keepFor || it.keepBy === 'you' || !(it.beastRank || it.keepBy === 'forge')) continue;
    const h = g.heroes[it.keepFor]; if (!h) continue; if (!canUse(h.cls, it, h.lv || 1)){ delete it.keepFor; continue; }
    if (!fitGain(h, it, slotFor({cls: h.cls, gear: h.gear || {}}, it)).ok) delete it.keepFor; } }
export const holdsOf = (g, list) => fitPass(() => holdsIn(g, list));
function holdsIn(g, list){ if (!list) dropStaleKeeps(g); const out = new Map(), S = list || g.stash || [];
  for (const n of members(g)){ const best = {};
    for (const it of S){ if (out.has(it.uid) || (it.keepFor && g.heroes[it.keepFor] && !(it.wearOn && it.keepFor === n))) continue;      /* (a piece you kept for a hero is yours to place: never held or sent by the Steward; one you ordered onto a hero he may bring to them, 433) */
      const q = upFor(g, n, it); if (q && (!best[q.sl] || q.gain > best[q.sl].gain)) best[q.sl] = {it, gain: q.gain}; }
    for (const k in best) out.set(best[k].it.uid, n); }
  out.sets = new Set(); if (!list && companyAway(g)) holdSets(g, out);
  return out; }
/* a whole set for one of the Company who is away (433, the user, 25 Dec: "once complete it will be shipped to them"): once
   every piece is in the guild's hands, in the stash, the Company's pack, the forward camp or on the rider's saddle, and the
   whole beats what they wear (the Steward's own plan, sim/guild.js setPlanFor), its pieces are held for them together, in
   place of single pieces for the same slots. holds.sets: the pieces held as part of a whole */
export const looseGear = g => { const R = g.realm || {}; return [...(g.stash || []), ...(((g.company || {}).pack || {}).items || []), ...((R.camp || {}).stash || []),
  ...((R.couriers || {}).list || []).filter(c => c.kind === 'rider' && c.state === 'ride').flatMap(c => (c.cargo || {}).items || [])]; };
function holdSets(g, out){ const L = looseGear(g), W = withCompany(g); if (!L.some(it => it.set)) return;
  for (const n of members(g)){ if (!W.includes(n)) continue; const P = setPlanFor(g, n, g.heroes[n], out, L); if (!P) continue;
    const pick = P.pick.filter(q => !q.worn); if (pick.some(q => !q.it.uid)) continue; const sl = new Set(pick.map(q => q.sl)), h = g.heroes[n];
    for (const it of g.stash || []) if (out.get(it.uid) === n && !out.sets.has(it.uid) && sl.has(slotFor({cls: h.cls, gear: h.gear || {}}, it))) out.delete(it.uid);
    for (const q of pick){ out.set(q.it.uid, n); out.sets.add(q.it.uid); } } }
/* held from this hero: held for another of the Company */
export const heldFrom = (holds, it, n) => { const w = holds && holds.get(it.uid); return !!(w && w !== n); };
/* why the stash keeps a piece, or null when it should go: {k, who, lv, cls}. ctx caches the holds and the spares for a
   pass over the whole stash */
export function stashCtx(g){ const holds = holdsOf(g), spares = new Map();
  const cap = stashCap(g) + 10*((g.perks || {}).vault || 0), room = (g.stash || []).length < cap*STASH_KEEP.room;
  return {holds, spares, room, cap}; }
export function keepWhy(g, it, ctx){ ctx = ctx || stashCtx(g);
  if (keptFor(g, it)) return {k: 'kept', who: it.keepFor, sent: ctx.holds.has(it.uid)};
  const w = ctx.holds.get(it.uid); if (w) return {k: 'held', who: w, set: !!(ctx.holds.sets && ctx.holds.sets.has(it.uid))};
  for (const n of gearOrder(g)) if (upFor(g, n, it, 0, true)) return {k: 'now', who: n};
  return null; }
/* the whole stash's plan: uid -> why it is kept (the pieces not in it go) */
export const stashPlan = g => fitPass(() => planIn(g));
function planIn(g){ const ctx = stashCtx(g), out = new Map();
  for (const it of g.stash || []){ const W = keepWhy(g, it, ctx); if (W) out.set(it.uid, W); }
  return out; }
/* the item card's line for why a piece is kept (view/hud.js stash) */
const PLANS = new WeakMap();      /* (the stash's plan read for the card, once a change of the clock or the stash: never worked out every frame) */
export const planNow = g => { const S = g.stash || [], key = `${Math.floor((g.clock || 0)/75)}|${S.length}|${S.map(q => q.uid + (q.wearOn ? '*' : '')).join(',')}`, c = PLANS.get(g); if (c && c.key === key) return c.plan; const plan = stashPlan(g); PLANS.set(g, {key, plan}); return plan; };
export function keepLine(g, it, plan){ const W = (plan || planNow(g)).get(it.uid); if (!W) return null; const fst = W.who ? W.who.split(' ')[0] : '';
  const T = g.realm && g.realm.trip, away = !!(T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')) && inCompany(g, W.who || '');
  if (W.k === 'kept' && it.wearOn) return orderLine(g, it);
  if (W.k === 'kept') return `Kept for ${fst}, by your choice.`;
  if (W.k === 'held' && W.set) return `For ${fst}: with the rest of its set it beats what they wear. The Steward's rider takes the whole of it out to the Company.`;
  if (W.k === 'held') return away ? `For ${fst}: better than what they wear. The Steward's rider takes it out to the Company.` : `For ${fst}: better than what they wear, put on before the next contract.`;
  if (W.k === 'now') return `For ${fst}: better than what they wear.`;
  return null; }
/* the shop's verdict on a piece for sale (the couriers' ORDER, the owner, 14 Dec: "it's either better or it's not. if no,
   pass to the next hero that needs it"): the same bar as the stash's (upFor: run.js fitGain ok, the Steward's own), heroes
   asked in the gear order, each against what they would wear once the stash's own upgrade for that slot is put on (a
   piece the guild already has is never bought twice); {who, sl, gain} for the first it betters, or null. ctx: kept over a
   pass ({inc}: the stash's best waiting for each hero and slot; skip: heroes and slots already given a piece in the pass) */
const waiting = (g, n, sl) => { let best = null; for (const q of g.stash || []){ const u = upFor(g, n, q, 0, true); if (u && u.sl === sl && (!best || u.gain > best.gain)) best = {it: q, gain: u.gain}; } return best && best.it; };
export function buyFor(g, it, ctx){ ctx = ctx || {}; const inc = ctx.inc || (ctx.inc = new Map());
  for (const n of ctx.order || (ctx.order = gearOrder(g))){ const h = g.heroes[n]; if (!h || !canUse(h.cls, it, h.lv || 1)) continue;
    const sl = slotFor({cls: h.cls, gear: h.gear || {}}, it), k = n + '|' + sl; if (ctx.skip && ctx.skip.has(k)) continue;
    if (!inc.has(k)) inc.set(k, waiting(g, n, sl)); const w = inc.get(k), wear = w ? Object.assign({}, h, {gear: Object.assign({}, h.gear || {}, {[sl]: w})}) : h;
    if (score(it, h.cls) <= score(wear.gear[sl] || null, h.cls)*.98) continue;      /* (a piece plainly weaker by the score never passes the fight's bar: skipped before the fight is read) */
    const F = fitGain(wear, it, sl); if (F.ok) return {who: n, sl, gain: F.gain}; }
  return null; }
