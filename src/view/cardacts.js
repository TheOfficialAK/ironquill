/* The item card's buttons (the owner, 14 Dec: one verdict at the top of the card, with its button). What a button does is
   an act the game already has, never a new one: WEAR IT for the hero the piece is set against, better or worse alike (433,
   the user, 25 Dec: "can i still choose to wear it"; sim/gear.js wearPiece, their own choice from then on), SELL or SCRAP a
   stash piece (sim/guild.js sell, salvage; a fine piece asks first, as the stash's own buttons do), ALLOW UPGRADES on a
   worn piece the player chose. A shop passes its own acts (BUY FOR, BUY, ADD TO THE ORDER) with the card's opener
   (hud.tip({item, acts})). The card itself stays view only (view/itemcard.js): the acts live here.
   wearWhy(G, who, slot, it): why that hero cannot put it on now, in a line, or null.
   cardActs(hud, G, it, v, {who, slot}): [{label, fn, tip, main, stay}] for the verdict v (sim/verdict.js gearVerdict). */
import { sell, salvage } from '../sim/guild.js';
import { wearPiece, allowUpgrades, gearSpot, storeOf, keptFrom } from '../sim/gear.js';
import { canUse } from '../sim/items.js';
import { levelFor } from '../sim/itemread.js';
import { the } from '../sim/words.js';
import { askFirst } from './askfirst.js';
import { feelEarned } from './tapfeel.js';      // sold: coins fly to the purse (14 Dec)

const first = n => String(n || '').split(' ')[0];
const The = s => { const t = the(s); return t[0].toUpperCase() + t.slice(1); };
/* a fine piece asks before it goes for good (iq-m5-406): rare or finer, a set piece, a unique, tempered, or with gems */
const fine = it => ['rar', 'epi', 'leg', 'anc'].includes(it.rar) || !!it.set || !!it.unique || (it.temper || 0) > 0 || (it.sockets || []).some(Boolean);
/* a worn piece the player put there: the Steward leaves it on (undone at the hall, on the road or away; not in a dungeon,
   whose heroes carry their own copy until it is over) */
export const chosen = (G, it, who, slot) => { const h = G.heroes[who]; return !!(h && it.pinned && (h.gear || {})[slot] === it && gearSpot(G, who) !== 'dungeon'); };
export function wearWhy(G, who, slot, it){ const h = G.heroes[who], n = first(who), s = gearSpot(G, who), at = k => (storeOf(G, k) || []).includes(it); if (!h) return null;
  if (keptFrom(G, it, who)) return `Kept for ${it.keepFor}, so not for ${n}.`;
  if (it.forHero && it.forHero !== who && G.heroes[it.forHero]) return `Made for ${it.forHero}, so not for ${n}.`;
  if (!canUse(h.cls, it, h.lv || 1)) return `${n} can wear it from level ${levelFor(it.power)}.`;
  if (at('hall')) return s === 'hall' ? null : `${n} can wear it once back at the hall, where it is.`;
  if (at('company')) return s === 'company' ? null : s === 'dungeon' ? `${n} can wear it once out of the dungeon.` : `${n} is not with the Company, whose pack it is in.`;
  return `${n} can wear it once it is in the stash or the pack.`; }
export function cardActs(hud, G, it, v, o){
  const out = []; if (!hud || !G || !it || !v) return out;
  const say = t => { hud.onGuild && hud.onGuild(); hud.note = {text: t, t: 0}; }, done = t => { say(t); hud.cardOpen = null; if (hud.sel === it.uid) hud.sel = null; }, {who, slot} = o || {};
  if (v.k === 'worn'){ if (chosen(G, it, who, slot)) out.push({label: 'ALLOW UPGRADES', stay: true, tip: 'chosen', fn: () => { allowUpgrades(G, who, slot, true); say(`The Steward may fit something better over ${the(it.name)}.`); }}); return out; }
  // (the card stays and turns to the piece as worn, with how to undo it)
  if (who && !wearWhy(G, who, slot, it)) out.push({label: 'WEAR IT', main: true, stay: true, tip: 'wearIt', fn: () => { const r = wearPiece(G, who, slot, it); say(r === 'ok' ? `${who} wears ${the(it.name)}.` : `${The(it.name)} is not here any more.`); if (hud.sel === it.uid) hud.sel = null; }});
  if ((G.stash || []).includes(it) && !it.locked && (v.k === 'sell' || v.k === 'scrap')){
    const gems = (it.sockets || []).filter(Boolean).length, gone = `${The(it.name)} is gone for good${gems ? `, with the ${gems === 1 ? 'gem' : gems + ' gems'} set in it` : ''}.`;
    const ask = (o, fn) => fine(it) ? () => { hud.cardOpen = null; askFirst(hud, Object.assign({danger: true, act: fn}, o)); } : fn;      // (the card makes way for the ask)
    if (v.k === 'sell') out.push({label: `SELL · ${v.gold} G`, main: !out.length, tip: 'verdictSell', fn: ask({title: `Sell ${the(it.name)}?`, lines: [`It sells for ${v.gold} gold.`, gone], yes: 'SELL'}, () => { sell(G, it.uid); feelEarned(); done(`Sold for ${v.gold} gold.`); })});
    else out.push({label: 'SCRAP IT', main: !out.length, tip: 'verdictScrap', fn: ask({title: `Scrap ${the(it.name)}?`, lines: [`It breaks down into ${v.mats}.`, gone], yes: 'SCRAP'}, () => { salvage(G, it.uid); done(`Scrapped: ${v.mats}.`); })}); }
  return out; }
