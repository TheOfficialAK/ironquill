/* The item card's main button (the owner, 14 Dec: one verdict at the top of the card, with its button). What the button
   does is an act the game already has, never a new one: GIVE TO a hero from the stash (sim/guild.js equip) or the pack
   (sim/gear.js wearPiece), SELL or SCRAP a stash piece (sim/guild.js sell, salvage; a fine piece asks first, as the
   stash's own buttons do). A shop passes its own acts (BUY FOR, BUY, ADD TO THE ORDER) with the card's opener
   (hud.tip({item, acts})). The card itself stays view only (view/itemcard.js): the acts live here.
   cardActs(hud, G, it, v): [{label, fn, tip, main}] for the verdict v (sim/verdict.js gearVerdict); the card asks for GIVE TO
   only when it goes to the hero it is set against (433: the stash's own page gives it to anyone). */
import { equip, sell, salvage } from '../sim/guild.js';
import { wearPiece } from '../sim/gear.js';
import { giveReach } from '../sim/verdict.js';
import { the } from '../sim/words.js';
import { askFirst } from './askfirst.js';
import { feelEarned } from './tapfeel.js';      // sold: coins fly to the purse (14 Dec)

const first = n => String(n || '').split(' ')[0];
const The = s => { const t = the(s); return t[0].toUpperCase() + t.slice(1); };
/* a fine piece asks before it goes for good (iq-m5-406): rare or finer, a set piece, a unique, tempered, or with gems */
const fine = it => ['rar', 'epi', 'leg', 'anc'].includes(it.rar) || !!it.set || !!it.unique || (it.temper || 0) > 0 || (it.sockets || []).some(Boolean);
export function cardActs(hud, G, it, v){
  const out = []; if (!hud || !G || !it || !v) return out;
  const done = t => { hud.onGuild && hud.onGuild(); hud.note = {text: t, t: 0}; hud.cardOpen = null; if (hud.sel === it.uid) hud.sel = null; };
  const reach = giveReach(G, v, it);
  if (reach === 'stash') out.push({label: `GIVE TO ${first(v.who).toUpperCase()}`, main: true, tip: 'giveTo', fn: () => { equip(G, it.uid, v.who); done(`${v.who} wears ${the(it.name)} from the next contract.`); }});
  else if (reach === 'pack') out.push({label: `GIVE TO ${first(v.who).toUpperCase()}`, main: true, tip: 'giveTo', fn: () => { const r = wearPiece(G, v.who, v.slot, it); done(r === 'ok' ? `${v.who} puts on ${the(it.name)}.` : `${The(it.name)} stays in the pack.`); }});
  else if ((G.stash || []).includes(it) && !it.locked && (v.k === 'sell' || v.k === 'scrap')){
    const gems = (it.sockets || []).filter(Boolean).length, gone = `${The(it.name)} is gone for good${gems ? `, with the ${gems === 1 ? 'gem' : gems + ' gems'} set in it` : ''}.`;
    const ask = (o, fn) => fine(it) ? () => { hud.cardOpen = null; askFirst(hud, Object.assign({danger: true, act: fn}, o)); } : fn;      // (the card makes way for the ask)
    if (v.k === 'sell') out.push({label: `SELL · ${v.gold} G`, main: true, tip: 'verdictSell', fn: ask({title: `Sell ${the(it.name)}?`, lines: [`It sells for ${v.gold} gold.`, gone], yes: 'SELL'}, () => { sell(G, it.uid); feelEarned(); done(`Sold for ${v.gold} gold.`); })});
    else out.push({label: 'SCRAP IT', main: true, tip: 'verdictScrap', fn: ask({title: `Scrap ${the(it.name)}?`, lines: [`It breaks down into ${v.mats}.`, gone], yes: 'SCRAP'}, () => { salvage(G, it.uid); done(`Scrapped: ${v.mats}.`); })}); }
  return out; }
