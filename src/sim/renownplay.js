/* Named epics and masterworks in play (iq-m5-353, the Armoury Plan's G14 and G15; the tables in sim/renowned.js).
   - planNamed (sim/trip.js contractOpts): whether this visit's master leaves its own named piece, from the visit's own
     stream, likeliest on the guild's first clear; never one the guild already holds (D3A). The fight lays it in place
     of the master's own find (sim/run.js dropLoot).
   - mwSwap (sim/run.js newItem): an epic found in a region with masterworks is now and then one of its makers' instead,
     by the piece's own hash (no die), from Grade II; never one the guild holds.
   - awardNamed: a piece won by doing (the King's Lists, the Anvil Trial, the Harvest Fair, the regatta, the Long Hunt,
     the Games, the auction), from the place's own outcome; once, D3A.
   - standPieces (sim/services.js shelf): the masterworks on show by a great town's door, bought in person.
   Deterministic: every roll from a named stream of its own. */
import { NAMED, MASTERWORKS, NAMED_AT, NAMED_DEED, STANDS, MW_REGION, RENOWN } from './renowned.js';
import { makeRenowned, SLOTS, sellPrice } from './items.js';
import { rng, hashSeed } from './rng.js';

const KIT_ARM = {knight: 'plate', paladin: 'plate', berserker: 'leather', ranger: 'leather', rogue: 'leather', bard: 'leather', mage: 'cloth', warlock: 'cloth', cleric: 'cloth'};
/* every named epic and masterwork the guild holds (worn, in the stash, the pack, a forward camp's stash) */
export function eachHeld(g, see){
  for (const h of Object.values(g.heroes || {})) for (const sl of SLOTS) see((h.gear || {})[sl]);
  for (const it of g.stash || []) see(it); for (const it of (((g.company || {}).pack || {}).items) || []) see(it); for (const it of (((g.realm || {}).camp || {}).stash) || []) see(it); }
export function heldRenowned(g){ const out = new Set(); eachHeld(g, it => { if (it && (it.named || it.mw)) out.add(it.named || it.mw); }); return out; }
/* this visit's master's own piece, or null ({id}) */
export function planNamed(g, site, seed){ const id = site && NAMED_AT[site.id]; if (!id || heldRenowned(g).has(id)) return null;
  const st = g.realm && g.realm.sites && g.realm.sites[site.id], first = !(st && st.clears), r = rng(hashSeed(seed >>> 0, 'named', site.id));
  return r() < (first ? RENOWN.first : RENOWN.again) ? {id} : null; }
/* the master's own piece made, at the contract's level, cut for whoever of the party it suits */
export function namedPiece(N, seed, level, floor, heroes){ const D = NAMED[N.id]; if (!D) return null; const r = rng(hashSeed(seed >>> 0, 'namedpc', N.id));
  const h = (heroes || []).find(x => x && KIT_ARM[x.cls]) || null; return makeRenowned(r, level, floor, D, {named: N.id}, ['helm', 'chest', 'gloves', 'boots'].includes(D.slot) && h ? KIT_ARM[h.cls] : null); }
/* an epic find in a region with masterworks, now and then one of them: by the piece's hash; held: the ids the guild has */
export function mwSwap(it, region, grade, held, seed){ if (!it || it.rar !== 'epi' || it.unique || it.set || grade < RENOWN.mwGrade) return it; const L = (MW_REGION[region] || []).filter(id => !(held || []).includes(id)); if (!L.length) return it;
  const h = hashSeed(seed >>> 0, 'mw', it.power, it.slot, it.kind); if ((h % 1000)/1000 >= RENOWN.mw) return it;
  const id = L[(h >>> 10) % L.length], D = MASTERWORKS[id], r = rng(hashSeed(seed >>> 0, 'mwpc', id));
  const m = makeRenowned(r, 1, 0, D, {mw: id, mk: D.maker}, ['helm', 'chest', 'gloves', 'boots'].includes(D.slot) && ['plate', 'leather', 'cloth'].includes(it.kind) ? it.kind : null);
  m.power = it.power; m.id = it.id; return m; }
/* a piece won by doing: made at the winner's level and put in the stash (it travels home with the Company's goods);
   once only. Returns the piece or null. feed(text) tells it. */
export function awardNamed(g, deed, who, feed){ const id = NAMED_DEED[deed]; if (!id || heldRenowned(g).has(id)) return null; const D = NAMED[id], h = who && g.heroes[who];
  const lv = h ? (h.lv || 1) : 1, r = rng(hashSeed('award', (g.realm && g.realm.seed) >>> 0, id, g.clock || 0));
  const it = makeRenowned(r, lv, 0, D, {named: id}, ['helm', 'chest', 'gloves', 'boots'].includes(D.slot) && h ? KIT_ARM[h.cls] : null);
  it.uid = 'i' + (g.nextItem = (g.nextItem || 1), g.nextItem++); it.at = g.clock || 0; if (who) it.wonBy = who; (g.stash || (g.stash = [])).push(it);
  if (feed) feed(`RENOWNED! ${D.name} is the guild's${who ? `, won by ${who}` : ''}. It waits in the stash at the hall.`); return it; }
/* the masterworks on the stand by a great town's door (a shop's shelf): at the guild's level, never one it holds */
export function standPieces(g, placeId, svc, lv, k){ const L = STANDS[placeId + ':' + svc]; if (!L) return []; const held = heldRenowned(g), out = [];
  for (const id of L){ if (held.has(id)) continue; const D = MASTERWORKS[id], r = rng(hashSeed('stand', (g.realm && g.realm.seed) >>> 0, id, lv));
    const it = makeRenowned(r, Math.max(1, lv + 1), 0, D, {mw: id, mk: D.maker, stand: true}); it.uid = `mw:${id}:${lv}`; it.price = Math.max(10, Math.round(sellPrice(it) * 6 * (k || 1))); out.push(it); }
  return out; }
/* the call over it on the floor */
export const renownCall = it => it && it.named ? 'RENOWNED!' : it && it.mw ? 'MASTERWORK!' : null;
/* the card's line: where it is from */
export function renownLine(it){ if (!it) return null; if (it.named && NAMED[it.named]){ const D = NAMED[it.named]; return D.site ? 'A master\'s own piece, named in the songs.' : 'Won by doing, and named for it.'; }
  if (it.mw && MASTERWORKS[it.mw]) return `A masterwork, made by ${MASTERWORKS[it.mw].maker}.`; return null; }
export const quirkWords = it => { const D = it && (NAMED[it.named] || MASTERWORKS[it.mw]); return D && D.qk ? D.qk[2] : null; };
export const lookWords = it => { const D = it && (NAMED[it.named] || MASTERWORKS[it.mw]); return D ? D.look : null; };
