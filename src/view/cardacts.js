/* The item card's buttons (the owner, 14 Dec: one verdict at the top of the card, with its button). What a button does is
   an act the game already has, never a new one: WEAR IT for the hero the piece is set against, better or worse alike (433,
   the user, 25 Dec: "can i still choose to wear it"; sim/gear.js wearPiece, their own choice from then on), SELL or SCRAP a
   stash piece (sim/guild.js sell, salvage; a fine piece asks first, as the stash's own buttons do), ALLOW UPGRADES on a
   worn piece the player chose. A shop passes its own acts (BUY FOR, BUY, ADD TO THE ORDER) with the card's opener
   (hud.tip({item, acts})). The card itself stays view only (view/itemcard.js): the acts live here.
   A hero who is not where the piece is: WEAR IT WHEN HOME orders it on them for later, and the same button calls it off
   (433, the user, 25 Dec: "can and will are different", "ensure i can change my choice"; sim/gear.js orderWear, cancelWear).
   wearWhy(G, who, slot, it, v): why that hero cannot put it on now, in a line, or null: what stands in the way for good
   (level, kept or made for another), else where they are and what will become of the piece, or the order standing.
   cardActs(hud, G, it, v, {who, slot}): [{label, fn, tip, main, stay}] for the verdict v (sim/verdict.js gearVerdict). */
import { sell, salvage } from '../sim/guild.js';
import { wearPiece, allowUpgrades, gearSpot, keptFrom, looseAt, ordered, orderLine, orderWear, cancelWear, stewardMayFit } from '../sim/gear.js';
import { planNow } from '../sim/gearfirst.js';
import { packTag } from '../sim/pack.js';
import { whyNoRider } from '../sim/couriers.js';
import { forgetVerdict } from '../sim/verdict.js';
import { canUse } from '../sim/items.js';
import { levelFor } from '../sim/itemread.js';
import { the } from '../sim/words.js';
import { askFirst } from './askfirst.js';
import { feelEarned } from './tapfeel.js';      // sold: coins fly to the purse (14 Dec)

const first = n => String(n || '').split(' ')[0];
const The = s => { const t = the(s); return t[0].toUpperCase() + t.slice(1); };
/* a fine piece asks before it goes for good (iq-m5-406): rare or finer, a set piece, a unique, tempered, or with gems */
const fine = it => ['rar', 'epi', 'exa', 'leg', 'anc'].includes(it.rar) || !!it.set || !!it.unique || (it.temper || 0) > 0 || (it.sockets || []).some(Boolean);
/* a worn piece the player put there: it stays until something better comes in (undone at the hall, on the road or away; not in a dungeon,
   whose heroes carry their own copy until it is over) */
export const chosen = (G, it, who, slot) => { const h = G.heroes[who]; return !!(h && it.pinned && (h.gear || {})[slot] === it && gearSpot(G, who) !== 'dungeon'); };
/* what waiting will never mend, in a line, or null */
function never(G, who, it){ const h = G.heroes[who], n = first(who);
  if (keptFrom(G, it, who)) return `${ordered(G, it) ? 'Ordered' : 'Kept'} for ${it.keepFor}, so not for ${n}.`;
  if (it.forHero && it.forHero !== who && G.heroes[it.forHero]) return `Made for ${it.forHero}, so not for ${n}.`;
  if (!canUse(h.cls, it, h.lv || 1)) return `${n} can wear it from level ${levelFor(it.power, it.rar)}.`;
  return null; }
export function wearWhy(G, who, slot, it, v){ if (!G.heroes[who]) return null; const no = never(G, who, it); if (no) return no;
  const n = first(who), s = gearSpot(G, who), at = looseAt(G, it);
  if (ordered(G, it)) return orderLine(G, it);
  if (!at) return `You can put it on ${n} once it is in the stash or the pack.`;
  if (s === at) return null;
  return `${at === 'hall' ? `${n} is away from the hall, where it is.` : at === 'camp' ? 'It is in the forward camp\'s stash.' : s === 'dungeon' ? `${n} is in the dungeon.` : `${n} is not with the Company, whose pack it is in.`} ${fate(G, who, slot, it, at, v)}`; }
/* what will become of it if nothing is ordered, read from the Steward's own plan (sim/gearfirst.js planNow, sim/pack.js packTag, sim/couriers.js) */
function fate(G, who, slot, it, at, v){ const means = w => `The Steward means it for ${first(w)}.`, gone = k => `The Steward will ${k} it.`;
  if (at === 'camp') return 'It waits there.';
  if (at === 'company'){ const P = packTag(G, it); if (P.k === 'scrap' || P.k === 'sell') return gone(P.k); if (P.k === 'set') return 'It rides home to wait for its set.';
    return P.k === 'stop' && P.who === who ? 'The Steward will put it on them at the next stop.' : (P.k === 'stop' || P.k === 'hall') && P.who !== who ? means(P.who) : 'It stays in the pack.'; }
  const W = planNow(G).get(it.uid); if (!W) return v && (v.k === 'sell' || v.k === 'scrap') && !it.locked ? gone(v.k) : 'It stays in the stash.';
  if (W.who !== who) return W.k === 'held' || W.k === 'now' ? means(W.who) : 'It stays in the stash.';
  if (W.k === 'held' && gearSpot(G, who) !== 'away'){ const w = whyNoRider(G); if (!w) return 'The courier will take it out to them.'; }
  return (W.k === 'held' || W.k === 'now') && stewardMayFit(G, (G.heroes[who].gear || {})[slot], it) ? 'The Steward will put it on them once they are home.' : 'It stays in the stash.'; }
export function cardActs(hud, G, it, v, o){
  const out = []; if (!hud || !G || !it || !v) return out;
  const say = t => { hud.onGuild && hud.onGuild(); hud.note = {text: t, t: 0}; }, done = t => { say(t); hud.cardOpen = null; if (hud.sel === it.uid) hud.sel = null; }, {who, slot} = o || {};
  if (v.k === 'worn'){ if (chosen(G, it, who, slot)) out.push({label: 'ALLOW UPGRADES', stay: true, tip: 'chosen', fn: () => { allowUpgrades(G, who, slot, true); say(`The Steward may fit something better over ${the(it.name)}.`); }}); return out; }
  // (the card stays and turns to the piece as worn, with how to undo it)
  const at = who && G.heroes[who] && !never(G, who, it) ? looseAt(G, it) || (ordered(G, it) ? 'road' : null) : null;
  // the hero is not where it is: order it on them for later, or call that off; the card stays (433)
  if (at && gearSpot(G, who) !== at){ const on = ordered(G, it), co = ['company', 'dungeon'].includes(gearSpot(G, who));
    out.push({label: on ? 'CANCEL ORDER' : at === 'camp' && co ? 'WEAR IT AT CAMP' : at === 'company' && co ? 'WEAR IT ONCE OUT' : 'WEAR IT WHEN HOME', main: true, stay: true, tip: 'wearLater',
      fn: () => { if (on) cancelWear(G, it); else orderWear(G, who, slot, it); forgetVerdict(it); say(on ? `Called off: ${the(it.name)} is the Steward's to place again.` : orderLine(G, it)); }}); }
  else if (at) out.push({label: 'WEAR IT', main: true, stay: true, tip: 'wearIt', fn: () => { const r = wearPiece(G, who, slot, it); say(r === 'ok' ? `${who} wears ${the(it.name)}.` : `${The(it.name)} is not here any more.`); if (hud.sel === it.uid) hud.sel = null; }});
  if ((G.stash || []).includes(it) && !it.locked && (v.k === 'sell' || v.k === 'scrap')){
    const gems = (it.sockets || []).filter(Boolean).length, gone = `${The(it.name)} is gone for good${gems ? `, with the ${gems === 1 ? 'gem' : gems + ' gems'} set in it` : ''}.`;
    const ask = (o, fn) => fine(it) ? () => { hud.cardOpen = null; askFirst(hud, Object.assign({danger: true, act: fn}, o)); } : fn;      // (the card makes way for the ask)
    if (v.k === 'sell') out.push({label: `SELL · ${v.gold} G`, main: !out.length, tip: 'verdictSell', fn: ask({title: `Sell ${the(it.name)}?`, lines: [`It sells for ${v.gold} gold.`, gone], yes: 'SELL'}, () => { sell(G, it.uid); feelEarned(); done(`Sold for ${v.gold} gold.`); })});
    else out.push({label: 'SCRAP IT', main: !out.length, tip: 'verdictScrap', fn: ask({title: `Scrap ${the(it.name)}?`, lines: [`It breaks down into ${v.mats}.`, gone], yes: 'SCRAP'}, () => { salvage(G, it.uid); done(`Scrapped: ${v.mats}.`); })}); }
  return out; }
