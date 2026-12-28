/* Gear in the player's hands (iq-m5-063; the user's points 5, 20 and 24, 31 Oct): "the player chooses who gets a piece or
   swaps between heroes, not one suggested option".
   - On a hero's slot, every piece that fits is offered: the stash (when the hero is at the hall), the Company's pack
     (when the hero travels with the Company) and the pieces other heroes in the same place wear, each with what it
     changes. WEAR puts a piece on; a piece worn by another hero is SWAPPED when that hero can wear the one it replaces,
     else TAKEN (they go without until the Steward or you fit them again).
   - TAKE OFF puts the worn piece in the stash (at the hall) or the pack (with the Company away).
   - GIVE TO hands the worn piece to another hero in the same place; SWAP trades it for theirs. Continuity: nobody hands
     gear across the map (gearSpot: the hall, the Company, or alone), and nobody changes gear inside a dungeon.
   - KEEP FOR <hero> marks a piece in the stash or the pack: the Steward never sells it, salvages it, leaves it behind or
     fits it on anyone else (sim/guild.js clearStash, tidy, stewardEquip; sim/pack.js; sim/camps.js).
   - WEAR IT WHEN HOME (433, the user, 25 Dec: "can and will are different"): a loose piece ordered for a hero who is not
     where it is (it.wearOn, the slot, with KEEP FOR) goes on them the moment the two are in one place, better or worse,
     whatever the GEAR switch says, chosen by you (orderWear, cancelWear, wearOrders each hour). One order a slot: a newer
     choice for it, ordered or put on by your hand, takes its place.
   - A piece the player puts on is CHOSEN BY YOU (it.pinned, as before): the Steward never fits over it, unless the
     player lets it (ALLOW UPGRADES clears the mark) or something better comes in after the choice (cameAfter, 433).
   - The Charter's GEAR switch (charter.fitGear): 'all' the Steward fits clear upgrades (as before), 'empty' only fills
     empty slots, 'none' leaves gear wholly to the player.
   The sim stays deterministic: nothing here rolls dice; every change is a player's act or the Steward's rule. */
import { SLOTS, ALL_SLOTS, canUse, score, slotFor } from './items.js';
import { isKeepSlot, keepSlotsFor } from './keepsakes.js';
import { awayNames } from './company.js';
import { addGems } from './forge.js';
import { packGems } from './pack.js';
import { the } from './words.js';
import { hashSeed } from './rng.js';
import { dayNo } from './realm.js';
import { fitGain } from './run.js';
import { SETS } from './setdata.js';
import { moveGems } from './gemkeep.js';      // gems never lost (iq-m5-353)

export const FIT_MODES = ['all', 'empty', 'none'];
export const FIT_WORD = {all: 'FITS UPGRADES', empty: 'EMPTY SLOTS ONLY', none: 'LEAVES IT TO YOU'};
export const fitMode = g => FIT_MODES.includes((g.charter || {}).fitGear) ? g.charter.fitGear : 'all';
/* may the Steward put this piece in this slot over what is there? (the Charter's switch and the player's choices) */
export function stewardMayFit(g, cur, it){ const M = fitMode(g); if (M === 'none') return false; if (!cur) return true; if (M === 'empty') return false; return !cur.pinned || cameAfter(cur, it); }
/* a better piece overrides an earlier choice (433; the user, 25 Dec: "and a better piece will always override a previous
   choice"), but only one that came in after it: the choice (it.pinned) carries the marks of what the guild held then, so a
   worse piece picked on purpose is not swapped straight back. A set piece counts for every slot (sim/guild.js setPlanFor).
   A keepsake stays: it has no better */
const markOf = it => (hashSeed(it.name, it.power, it.rar, it.slot) >>> 0).toString(36);
export const cameAfter = (cur, it) => !!(cur && it && Array.isArray(cur.pinned) && !cur.keepsake && !cur.pinned.includes(markOf(it)));
function heldNow(g, n, sl){ const h = g.heroes[n], out = new Set(), like = sl === 'ring2' ? 'ring' : sl; if (!h) return [];
  for (const it of [...everyLoose(g), ...Object.values(g.heroes).flatMap(o => Object.values(o.gear || {}))]) if (it && !it.keepsake && it.slot && (it.set || it.slot === like) && canUse(h.cls, it)) out.add(markOf(it));
  return [...out]; }
/* the piece a hero wears in a slot is the player's choice now; knew: what was held when it was ordered (wearOrders) */
export function choose(g, n, sl, knew){ const it = ((g.heroes[n] || {}).gear || {})[sl]; if (it) it.pinned = it.keepsake ? true : knew || heldNow(g, n, sl); }
/* choices from before 433 have no marks: they take what the guild holds now, so only what comes in later counts */
export function fillChoices(g){ for (const n of Object.keys(g.heroes || {})) for (const sl of ALL_SLOTS){ const it = (g.heroes[n].gear || {})[sl]; if (it && it.pinned === true && !it.keepsake) choose(g, n, sl); } }
/* a chosen piece comes off for a better one: the choice ends, said in the feed */
export function choiceOver(g, n, old, it){ if (!old || !old.pinned) return; delete old.pinned; tell(g, `${n} puts on ${the(it.name)}. It is better than ${the(old.name)}, which you had chosen.`, true); }
/* is a piece kept for another hero than this one? */
export const keptFrom = (g, it, n) => !!(it && it.keepFor && it.keepFor !== n && g.heroes[it.keepFor]);
export const keptFor = (g, it) => !!(it && it.keepFor && g.heroes[it.keepFor]);

const T_ = g => g.realm && g.realm.trip;
const away = g => { const T = T_(g); return !!(T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')); };
const withCo = g => { const T = T_(g); return T ? [...(T.party || []), ...(T.carry || [])].filter(n => g.heroes[n]) : []; };
/* where a hero is, for handing gear: 'hall', 'company' (travelling with it, away from the hall), 'dungeon' (in a
   contract: nothing changes hands until they are out) or 'away' (a squad, a journey of their own: alone) */
export function gearSpot(g, n){
  if (!g.heroes[n]) return 'none';
  const T = T_(g);
  if (away(g) && withCo(g).includes(n)) return T.phase === 'delve' && (T.party || []).includes(n) ? 'dungeon' : 'company';
  return awayNames(g).includes(n) ? 'away' : 'hall';
}
export const SPOT_WORD = {hall: 'at the hall', company: 'with the Company', dungeon: 'in the dungeon', away: 'away on their own', none: 'gone'};
/* the store a place keeps loose gear in: the stash at the hall, the pack with the Company */
export function storeOf(g, spot){
  if (spot === 'hall') return g.stash || (g.stash = []);
  if (spot === 'company'){ const C = g.company || (g.company = {}), P = C.pack || (C.pack = {items: [], gems: [], relics: [], mats: {}, log: [], sold: 0, sent: 0, lost: 0}); return P.items || (P.items = []); }
  return null;
}
export const STORE_WORD = {hall: 'the stash', company: 'the pack'};
/* the other heroes in the same place (a spot one can hand gear in) */
export function heroesWith(g, n){ const s = gearSpot(g, n); if (s !== 'hall' && s !== 'company') return []; return Object.keys(g.heroes).filter(m => m !== n && gearSpot(g, m) === s); }
/* does a piece fit this hero's slot? */
export const fitsSlot = (h, it, sl) => !!it && it.kind !== 'curio' && canUse(h.cls, it, h.lv || 1) && (it.keepsake ? isKeepSlot(sl) && keepSlotsFor(h.lv || 1).includes(sl) : !isKeepSlot(sl) && (it.slot === sl || (it.slot === 'ring' && (sl === 'ring' || sl === 'ring2'))));      /* (a keepsake only in an open keepsake slot, R8 G24) */
/* the slot a piece goes into on another hero (rings: the weaker) */
const slotOn = (h, it) => slotFor({cls: h.cls, gear: h.gear || (h.gear = {})}, it);

/* every piece that fits a hero's slot, here: [{it, from: 'stash'|'pack'|hero name, up (score), swap (the other can wear
   what this slot holds)}], the best first; nothing while in a dungeon or away alone */
export function slotChoices(g, n, sl){
  const h = g.heroes[n]; if (!h) return []; const s = gearSpot(g, n), out = [], cur = (h.gear || {})[sl], base = score(cur, h.cls);
  if (s !== 'hall' && s !== 'company') return out;
  for (const it of storeOf(g, s)) if (fitsSlot(h, it, sl) && !keptFrom(g, it, n)) out.push({it, from: s === 'hall' ? 'stash' : 'pack', up: score(it, h.cls) - base});
  for (const m of heroesWith(g, n)){ const o = g.heroes[m]; for (const s2 of ALL_SLOTS){ const it = (o.gear || {})[s2]; if (!fitsSlot(h, it, sl)) continue;
    out.push({it, from: m, slot: s2, up: score(it, h.cls) - base, swap: !cur || (fitsSlot(o, cur, s2))}); } }
  return out.sort((a, b) => b.up - a.up);
}
const fresh = it => { for (const k of ['got', 'home', 'via', 'wearOn', 'wearKept', 'wearKnew']) delete it[k]; return it; };      // worn: the pack's stamps are done with (sim/pack.js)
const giveUid = (g, it) => { if (it && !it.uid) it.uid = 'i' + (g.nextItem++); return it; };
/* the pack's load (sim/pack.js packCap): the pack takes no more once full */
export const PACK_GEAR = 24;
const packFull = (g, s) => s === 'company' && storeOf(g, s).filter(it => it.kind !== 'curio').length >= PACK_GEAR;
const coSpot = g => { const T = T_(g); return !T ? 'hall' : T.phase === 'home' ? (T.place || 'hall') : T.phase === 'delve' ? T.door || T.site : (T.dest || T.site || T.from || 'hall'); };
/* gems that had no socket in the new piece: the pouch at the hall, the pack with the Company (iq-m5-353) */
function gemsAside(g, s, left, from){ if (!left.length) return; if (s === 'company') packGems(g, left, `taken out of ${from.name}`); else addGems(g, left); }
/* into the store here: the pack stamps where a piece was got, as sim/pack.js stow does */
function into(g, s, it){ delete it.pinned; giveUid(g, it); if (s === 'company' && !it.got) it.got = {at: g.clock || 0, where: coSpot(g), how: 'worn'}; storeOf(g, s).push(it); }
/* the gear log the continuity engine reads: who handed what to whom, where (kept short) */
function logMove(g, it, from, to, spot){ const L = g.gearLog || (g.gearLog = []); L.push({uid: it.uid, from, to, spot, at: g.clock || 0}); if (L.length > 30) L.splice(0, L.length - 30); }

/* put a piece (the item, or {uid}) on a hero's slot, from the store here or from another hero here. Returns 'ok', or why not: 'where'
   (in a dungeon or away alone), 'gone' (not here any more), 'fit' (cannot wear it) */
export function wearPiece(g, n, sl, piece, knew){
  const h = g.heroes[n]; if (!h) return 'gone'; const s = gearSpot(g, n); if (s !== 'hall' && s !== 'company') return 'where';
  const ch = slotChoices(g, n, sl).find(c => c.it === piece || (piece && piece.uid && c.it.uid === piece.uid)); if (!ch) return 'gone'; if (!fitsSlot(h, ch.it, sl)) return 'fit';
  const old = (h.gear || (h.gear = {}))[sl], it = ch.it;
  if (old && ch.from !== 'stash' && ch.from !== 'pack' && !ch.swap && packFull(g, s)) return 'full';
  if (ch.from === 'stash' || ch.from === 'pack'){ const S = storeOf(g, s), i = S.indexOf(it); if (i < 0) return 'gone'; S.splice(i, 1); }
  else { const o = g.heroes[ch.from]; if ((o.gear || {})[ch.slot] !== it) return 'gone';
    if (ch.swap && old){ o.gear[ch.slot] = old; giveUid(g, old); logMove(g, old, n, ch.from, s); old.keepFor && delete old.keepFor; choose(g, ch.from, ch.slot); } else delete o.gear[ch.slot];
    giveUid(g, it); logMove(g, it, ch.from, n, s); }
  h.gear[sl] = fresh(it); delete it.keepFor; dropOrders(g, n, sl);
  if (old && !(ch.swap && ch.from !== 'stash' && ch.from !== 'pack')){ gemsAside(g, s, moveGems(old, h.gear[sl]), old); into(g, s, old); }      /* its gems into the new piece, the rest kept (iq-m5-353) */
  choose(g, n, sl, knew && [...knew, ...(old ? [markOf(old)] : [])]); return 'ok';
}
/* take a worn piece off: into the stash at the hall, the pack with the Company */
export function takeOff(g, n, sl){
  const h = g.heroes[n]; if (!h) return 'gone'; const s = gearSpot(g, n); if (s !== 'hall' && s !== 'company') return 'where';
  const it = (h.gear || {})[sl]; if (!it) return 'gone'; if (packFull(g, s)) return 'full';
  delete h.gear[sl]; into(g, s, it); return 'ok';
}
/* the heroes here who can wear this hero's piece in a slot (for GIVE TO and SWAP) */
export function takersOf(g, n, sl){ const h = g.heroes[n], it = h && (h.gear || {})[sl]; if (!it) return [];
  return heroesWith(g, n).filter(m => canUse(g.heroes[m].cls, it, g.heroes[m].lv || 1)).map(m => { const o = g.heroes[m], s2 = slotOn(o, it), back = (o.gear || {})[s2];
    return {name: m, slot: s2, up: score(it, o.cls) - score(back, o.cls), back: back || null, swap: !!back && fitsSlot(h, back, sl)}; }); }
/* hand a worn piece to another hero here; what they wore goes to the store (GIVE) or back to the giver (SWAP) */
export function givePiece(g, n, sl, to, swap){
  const h = g.heroes[n], o = g.heroes[to]; if (!h || !o) return 'gone'; const s = gearSpot(g, n); if (s !== 'hall' && s !== 'company') return 'where';
  if (gearSpot(g, to) !== s) return 'where';
  const t = takersOf(g, n, sl).find(q => q.name === to); if (!t) return 'fit'; const it = h.gear[sl], back = o.gear[t.slot];
  if (swap && !t.swap) return 'fit'; if (!swap && back && packFull(g, s)) return 'full';
  o.gear[t.slot] = fresh(it); dropOrders(g, to, t.slot); giveUid(g, it); logMove(g, it, n, to, s);
  if (swap){ h.gear[sl] = fresh(back); choose(g, n, sl); giveUid(g, back); logMove(g, back, to, n, s); }
  else { delete h.gear[sl]; if (back){ gemsAside(g, s, moveGems(back, o.gear[t.slot]), back); into(g, s, back); } }
  choose(g, to, t.slot); return 'ok';
}
/* KEEP FOR: mark a loose piece (stash or pack) for a hero, or clear the mark (name null) */
export function keepPiece(g, uid, name){
  const it = (g.stash || []).find(q => q.uid === uid) || (((g.company || {}).pack || {}).items || []).find(q => q.uid === uid); if (!it) return 'gone';
  if (name && (!g.heroes[name] || !canUse(g.heroes[name].cls, it))) return 'fit';
  if (it.wearOn) cancelWear(g, it); if (name){ it.keepFor = name; it.keepBy = 'you'; } else { delete it.keepFor; delete it.keepBy; } return 'ok';
}
/* WEAR IT WHEN HOME (433). Where a loose piece lies: 'hall' (the stash), 'company' (the pack), 'camp' (the forward camp's stash) or null */
const campNow = g => { const K = (g.realm || {}).camp; return K && !K.packed ? K : null; };
const packOf = g => ((g.company || {}).pack || {}).items || [], stashOfCamp = g => (campNow(g) || {}).stash || [];
export const looseAt = (g, it) => (g.stash || []).includes(it) ? 'hall' : packOf(g).includes(it) ? 'company' : stashOfCamp(g).includes(it) ? 'camp' : null;
/* the orders standing: g.wearOrders [{who, slot, name}], gone when there are none; the piece carries the slot (it.wearOn) */
const recOf = (g, n, sl) => (g.wearOrders || []).find(o => o.who === n && o.slot === sl);
const endRec = (g, n, sl) => { const L = (g.wearOrders || []).filter(o => !(o.who === n && o.slot === sl)); if (L.length) g.wearOrders = L; else delete g.wearOrders; };
export const ordered = (g, it) => !!(it && it.wearOn && keptFor(g, it) && recOf(g, it.keepFor, it.wearOn));
/* the piece ordered for a hero's slot, wherever it lies or rides */
export const orderFor = (g, n, sl) => recOf(g, n, sl) ? everyLoose(g).find(it => it.wearOn === sl && it.keepFor === n) || null : null;
const everyLoose = g => [...(g.stash || []), ...packOf(g), ...stashOfCamp(g), ...(((g.realm || {}).couriers || {}).list || []).flatMap(c => (c.cargo || {}).items || [])];
/* order a loose piece onto a hero's slot for when the two are in one place; a hero who is there puts it on now */
export function orderWear(g, n, sl, it){
  const h = g.heroes[n], at = looseAt(g, it); if (!h || !at) return 'gone'; if (keptFrom(g, it, n) || !fitsSlot(h, it, sl)) return 'fit'; giveUid(g, it);
  if (gearSpot(g, n) === at) return wearPiece(g, n, sl, it);
  if (it.wearOn) cancelWear(g, it); dropOrders(g, n, sl); if (it.keepFor === n) it.wearKept = it.keepBy || 'prize';      // (kept for them already: cancelled, it stays so)
  it.wearOn = sl; it.wearKnew = heldNow(g, n, sl); it.keepFor = n; it.keepBy = 'you'; (g.wearOrders || (g.wearOrders = [])).push({who: n, slot: sl, name: it.name}); return 'ok';
}
/* called off: the piece is as it was, kept for them only if it was before */
export function cancelWear(g, it){ endRec(g, it.keepFor, it.wearOn); unmark(it); }
function unmark(it){ if (!it.wearKept) delete it.keepFor; if (it.wearKept !== 'you') delete it.keepBy; delete it.wearOn; delete it.wearKept; delete it.wearKnew; }
export function dropOrders(g, n, sl){ for (const it of everyLoose(g)) if (it.wearOn === sl && it.keepFor === n) unmark(it); endRec(g, n, sl); }
/* put on as part of a whole set (sim/pack.js wearSets, sim/guild.js): the marks go, but what you ordered stays your choice */
export function wornInSet(g, it){ const you = ordered(g, it), knew = it.wearKnew; if (you) endRec(g, it.keepFor, it.wearOn); delete it.pinned; delete it.keepFor; fresh(it); if (you) it.pinned = knew || true; return it; }
/* the orders that can be carried out now (hourly, sim/couriers.js; as the Company sets out, sim/guild.js stewardEquip; at the
   forward camp, sim/camps.js). Returns [{who, it}]; quiet: the caller tells it */
export function wearOrders(g, quiet){ const T = T_(g), K = campNow(g), out = []; if (!g.wearOrders || (T && T.phase === 'epic')) return out;
  endOrders(g); const at = [['hall', g.stash || []], ['company', packOf(g)]]; if (K && T && T.phase === 'home' && T.place === K.id) at.push(['company', K.stash]);
  for (const [spot, S] of at) for (const it of S.filter(q => ordered(g, q))){ const n = it.keepFor, sl = it.wearOn; if (gearSpot(g, n) !== spot) continue;
    if (K && S === K.stash){ S.splice(S.indexOf(it), 1); it.got = {at: g.clock || 0, where: K.id, how: 'worn'}; storeOf(g, 'company').push(it); }
    const old = (g.heroes[n].gear || {})[sl]; if (wearPiece(g, n, sl, it, it.wearKnew) !== 'ok'){ cancelWear(g, it); continue; }
    out.push({who: n, it}); if (!quiet) tell(g, `${n} puts on ${the(it.name)}${old ? ` in place of ${the(old.name)}` : ''}, as you ordered.`, true); }
  return out;
}
const tell = (g, text, good) => { const F = g.realm.feed; F.push({day: dayNo(g), text, good: !!good}); if (F.length > 80) F.splice(0, F.length - 80); };
const The = s => { const t = the(s); return t[0].toUpperCase() + t.slice(1); };
/* an order that can no longer happen ends by itself, said in the feed: the hero has left, or the piece is gone (sold, scrapped, stolen) */
function endOrders(g){ const L = everyLoose(g);
  for (const o of g.wearOrders.slice()){ const it = L.find(q => q.wearOn === o.slot && q.keepFor === o.who); if (it && g.heroes[o.who]) continue;
    if (it) unmark(it); endRec(g, o.who, o.slot); tell(g, g.heroes[o.who] ? `${The(o.name)} is gone, so your order for ${o.who} to wear it ends.` : `${o.who} has left the guild, so your order about ${the(o.name)} ends.`); }
  // a better piece, or a whole set, that came in after the order and is on by now ends it (never read inside a dungeon)
  for (const o of g.wearOrders || []){ const h = g.heroes[o.who], it = L.find(q => q.wearOn === o.slot && q.keepFor === o.who), on = h && (h.gear || {})[o.slot]; if (!it || !on || gearSpot(g, o.who) === 'dungeon') continue; const as = {pinned: it.wearKnew};
    const S = on.set && SETS[on.set.id], whole = S && ALL_SLOTS.map(sl => h.gear[sl]).filter(q => q && q.set && q.set.id === on.set.id), won = S && whole.length >= S.pieces.length && whole.some(q => cameAfter(as, q));
    if (!won && !(cameAfter(as, on) && fitGain({cls: h.cls, lv: h.lv, gear: Object.assign({}, h.gear, {[o.slot]: it})}, on, o.slot).ok)) continue;
    unmark(it); endRec(g, o.who, o.slot); tell(g, `${o.who} has ${the(on.name)} on by now. It is better than ${the(it.name)}, so your order to wear that ends.`, true); }
  for (const it of L) if (it.wearOn && !recOf(g, it.keepFor, it.wearOn)) unmark(it);      // (a stolen piece won back: its order ended when it went)
}
/* what an order waits for, in a line */
export function orderLine(g, it){ const n = it.keepFor, f = String(n).split(' ')[0], s = gearSpot(g, n), at = looseAt(g, it), co = s === 'company' || s === 'dungeon', will = `${f} will wear it`;
  if (!at) return `${will} once the courier arrives with it.`;
  if (at === 'hall') return s === 'hall' ? `${will} within the hour.` : `${will} once back at the hall.`;
  if (at === 'camp' && co) return `${will} once the Company rests at the forward camp.`;
  if (at === 'company' && co) return s === 'dungeon' ? `${will} once out of the dungeon.` : `${will} within the hour.`;
  return s === 'hall' ? `${will} once it is brought home.` : `${will} once both are home.`; }
/* let the Steward fit over a piece the player chose (or mark it chosen again) */
export function allowUpgrades(g, n, sl, on){ const it = ((g.heroes[n] || {}).gear || {})[sl]; if (!it) return 'gone'; if (on) delete it.pinned; else choose(g, n, sl); return 'ok'; }
/* every piece of gear and who or what holds it, with where (the continuity engine's snapshot) */
export function holders(g){
  const out = new Map();
  for (const it of g.stash || []) if (it.uid) out.set(it.uid, {who: 'stash', spot: 'hall'});
  for (const it of (((g.company || {}).pack || {}).items) || []) if (it.uid) out.set(it.uid, {who: 'pack', spot: 'company'});
  for (const [n, h] of Object.entries(g.heroes || {})){ const s = gearSpot(g, n); for (const sl of ALL_SLOTS){ const it = (h.gear || {})[sl]; if (it && it.uid) out.set(it.uid, {who: n, spot: s === 'dungeon' ? 'company' : s}); } }
  return out;
}
/* the continuity engine's check: a piece that changed hands since the snapshot did so in one place (never from a hero
   at the hall to one on the road, or out of the hall's stash onto a hero away) */
export function gearFaults(g, prevHold, prevSpots){
  const out = []; if (!prevHold) return out; const now = holders(g), T0 = (g.realm || {}).trip;
  for (const [uid, w] of now){ const p = prevHold.get(uid); if (!p || p.who === w.who) continue;
    if (w.who === 'stash' || w.who === 'pack'){ if (p.who === 'stash' || p.who === 'pack') continue;      // the pack unpacked at home, a carrier: sim/pack.js's own checks (and a hero now where the piece went, e.g. a squad home within the hour and refitted at the hall: iq-m5-067c)
      if (p.spot !== w.spot && (prevSpots[p.who] || p.spot) !== w.spot && !(p.spot === 'company' && w.spot === 'hall') && gearSpot(g, p.who) !== w.spot) out.push(`a piece ${p.who} wore ${p.spot === 'hall' ? 'at the hall' : 'with the Company'} went into ${w.who === 'stash' ? 'the hall\'s stash' : 'the Company\'s pack'} without travelling there`); continue; }
    const src = p.spot, then = prevSpots[w.who] || w.spot;
    const home = p.who === 'stash' && then === 'away' && w.spot === 'company' && T0 && T0.start === g.clock && T0.from === 'hall' && (T0.party || []).includes(w.who);      // came home within the hour, fitted at the hall, set out with the Company
    const back = src === 'away' && w.spot === 'company' && g.heroes[p.who] && gearSpot(g, p.who) === 'company';      // the one who wore it came back to the Company within the hour (a hero home from a run), changed there and handed it on
    const sq = p.who === 'stash' && w.spot === 'away' && ((g.squads || {}).list || []).some(q => q.trip && q.trip.start === g.clock && (q.trip.party || []).includes(w.who));      // a squad fitted at the hall as it set out, home and off again within the hour (453)
    if (src !== w.spot && src !== then && !home && !sq && !back && !(p.who === 'pack' && src === 'company' && then === 'company')) out.push(`${w.who} (${SPOT_WORD[w.spot]}) took up a piece that was ${p.who === 'stash' ? 'in the hall\'s stash' : p.who === 'pack' ? 'in the Company\'s pack' : `worn by ${p.who} ${SPOT_WORD[src]}`}`); }
  for (const q of (g.gearLog || [])) if (q.spot !== 'hall' && q.spot !== 'company') out.push(`gear changed hands ${SPOT_WORD[q.spot] || q.spot}`);
  return out;
}
export const spotsOf = g => { const o = {}; for (const n of Object.keys(g.heroes || {})) o[n] = gearSpot(g, n); return o; };

/* the tips (added by view/tips.js) */
export const GEAR_TIPS = {
  saveForge: {title: 'The forge while the Charter saves', what: 'Under the Save Purse the Steward orders no forge work: no tempering, gems, reforging, sockets, commissions or new pieces. The journeyman is let go; a master is hired for good and stays on their wages.', forWhat: 'Keeping gold in the coffers while the guild saves.', how: 'Order work at the FORGE yourself: it goes ahead, checked against the reserve. To let the Steward work it as well, within a third of the week\'s income, turn on STEWARD\'S FORGE WORK on the forge\'s tab THE FORGE, under SMITHS.', page: 'forge'},
  changeDest: {title: 'Change destination', what: 'Where the Company is going now. A new pick turns it round where it stands on the road, never walking on to the old place first; on a coach or a boat it gets off at the next stop and goes on from there.', forWhat: 'Sending the Company somewhere else at once, while CHANGE NEXT STOP picks where it goes after this.', how: 'Tap COMPANY, then CHANGE DESTINATION on its card while it is on the road, and pick a place or a contract. Not inside a dungeon; the Steward\'s own reasons, a raid on the hall or the wounded to the healers, come first and the card says so.', page: 'company'},
  riderSend: {title: 'Send to the Company', what: 'The Steward\'s rider takes the piece from the stash out to the Company\'s next stop: a town, the forward camp or its camp at a dungeon, never into a dungeon itself.', forWhat: 'Getting an upgrade to a hero who is away without the Company travelling back for it.', how: 'Choose a piece in the STASH while the Company is away and tap SEND TO THE COMPANY; the fee is booked under couriers. The Steward also sends one every few days, unless gear is left to you on the CHARTER.', page: 'gear'},
  gearFirst: {title: 'Who gear goes to first', what: 'The best gear goes first to the four founders, then the Company\'s seats 5 and 6, then the rest of the guild. A stash piece that is an upgrade for one of the Company is kept for them, even while they are away.', forWhat: 'The Company always fights in the guild\'s best gear.', how: 'Nothing to do: the Steward fits by this order before each contract and sends held pieces out by rider. A piece kept by KEEP FOR stays kept, and one you put on stays until something better comes in.', page: 'gear'},
  slotList: {title: 'What fits this slot', what: 'Every piece this hero could wear here: from the stash at the hall, the Company\'s pack on the road, and what the other heroes in the same place wear, with what each one would change.', forWhat: 'Choosing who wears what, rather than taking the one suggestion.', how: 'Tap WEAR on a piece. A piece another hero wears is swapped for this one when they can wear it, else taken. Gear changes hands only between heroes in the same place, never inside a dungeon.'},
  takeOff: {title: 'Take off', what: 'Takes the piece off and puts it in the stash at the hall, or in the pack when the Company is away.', forWhat: 'Freeing a piece to give to someone else, or keeping it out of a fight.', how: 'Open a hero\'s slot on their page and tap TAKE OFF. In a fight the hero uses plain kit in an empty slot until something is fitted.'},
  giveTo: {title: 'Give to', what: 'Hands the worn piece to another hero in the same place. What they wore there goes into the stash or the pack.', forWhat: 'Passing a good piece to the hero who needs it most.', how: 'Open the slot: every hero in the same place who can wear it is listed there; tap GIVE beside the one who should have it.'},
  swapWith: {title: 'Swap', what: 'Two heroes trade the pieces they wear in the same slot.', forWhat: 'Trading pieces so each hero wears what suits their calling best.', how: 'Open the slot and tap SWAP beside a hero who wears something this hero can wear too.'},
  keepFor: {title: 'Kept for a hero', what: 'A piece in the stash or the pack set aside for one hero. The Steward never sells it, salvages it, leaves it behind or fits it on anyone else.', forWhat: 'Saving an upgrade for a hero who is away or not yet strong enough to wear it.', how: 'Tap the piece in the stash, then KEEP FOR and the hero. Tap KEPT FOR again to clear it. Raiders can still take it: lock it in the treasure room to keep it safe from them too.'},
  wearIt: {title: 'Wear it', what: 'Puts the piece on the hero it is shown beside, better or worse. What they wore there goes into the stash or the pack, and its gems move across.', forWhat: 'Your own say over a hero\'s gear. It stays on until something better comes in after your choice.', how: 'Tap a piece in the stash or the pack, then WEAR IT. The hero has to be where the piece is: at the hall for the stash, with the Company for the pack, never inside a dungeon. ALLOW UPGRADES on the worn piece lets the Steward change it right away.'},
  wearLater: {title: 'Wear it when home', what: 'An order for a hero who is not where the piece is. The piece is kept for them, and they put it on as soon as the two are in one place, better or worse.', forWhat: 'Choosing a hero\'s gear while they are away.', how: 'Tap a piece in the stash or the pack, then WEAR IT WHEN HOME. CANCEL ORDER calls it off, any time, and the Steward places the piece as usual: a clock on the slot of the hero\'s page leads back to it. It ends by itself if the piece or the hero leaves the guild. The newest order for a slot stands. Something better that comes in later takes its place.', page: 'gear'},
  chosen: {title: 'Chosen by you', what: 'You put this piece on this hero. It stays on until something better comes in: a piece or a whole set the guild did not have when you chose.', forWhat: 'Wearing what you like now, and never missing a better find later.', how: 'Nothing to do: the feed says when a better piece takes its place. ALLOW UPGRADES on the slot lets the Steward also use what the guild already had.'},
  fitGear: {title: 'The Steward and gear', what: 'Whether the Steward fits gear on the heroes: clear upgrades (over a piece you chose, only with something newer and better), only slots left empty, or nothing at all.', forWhat: 'Deciding how much of the heroes\' gear is in your hands.', how: 'Set it on the Charter, under GEAR. Whatever the setting, you can change any hero\'s gear on their page.'},
  'fitGear:all': {title: 'Fits upgrades', what: 'Before each contract the Steward fits clear upgrades from the stash or the pack; over a piece you chose, only with something better that came in later.', forWhat: 'Heroes kept in their best gear without your having to look.', how: 'Tap it on the Charter, under GEAR.'},
  'fitGear:empty': {title: 'Empty slots only', what: 'The Steward only fills a slot left empty. Everything else stays as you set it.', forWhat: 'Your choices kept, with nobody left bare in a slot.', how: 'Tap it on the Charter, under GEAR.'},
  'fitGear:none': {title: 'Leaves it to you', what: 'The Steward fits nothing. Upgrades wait in the stash or the pack until you put them on.', forWhat: 'Choosing every piece yourself.', how: 'Tap it on the Charter, under GEAR.'}};
