/* Words and poses that fit the one doing it (iq-m5-196, the user's point 12, 11 Nov: "small details like 'holding a blade
   out' at the anvil smithy, when its ranger with a bow"). What a hero carries in the weapon hand (the piece's kind, else
   the calling's usual) decides what the smith works on while they wait at the anvil, whether drill means the dummies or
   the butts, what they put to the grindstone, and which of the training yard's lines are theirs to say. View only:
   nothing here touches the sim. */
import { fits as wordsFit } from '../sim/wordfit.js';
const BY_CLS = {knight: 'sword', paladin: 'mace', berserker: 'axe', ranger: 'bow', rogue: 'dagger', mage: 'staff', warlock: 'staff', cleric: 'mace', bard: 'lute'};
const NOUN = {sword: 'blade', dagger: 'dagger', axe: 'axe', hatchet: 'hatchet', mace: 'mace', staff: 'staff', bow: 'bow'};
export const EDGED = new Set(['sword', 'dagger', 'axe', 'hatchet']);
/* the kind of what is in the weapon hand: sword, dagger, axe, hatchet, mace, staff, bow, lute or tome (null when nothing) */
export function kitOf(h){ if (!h) return null; const it = h.gear && h.gear.weapon; return (it && it.kind) || BY_CLS[h.cls] || null; }
/* the group that decides the words: edged, mace, bow, staff or other */
export const kitGroup = k => EDGED.has(k) ? 'edged' : k === 'mace' || k === 'bow' || k === 'staff' ? k : 'other';
export const kitNoun = k => NOUN[k] || null;
const fill = (s, k) => s.replace(/\{w\}/g, NOUN[k] || 'kit');
/* the anvil's work, by what they carry: [pose while the smith works, the card's words, the pose and words when they do it
   themselves, the words on the way there] */
const ANVIL_WORK = {
  temper: {edged: ['hold', 'holding their {w} out at the anvil in {b} while the smith hones it', 'pry', 'honing their {w} at the anvil in {b}', 'on the way to {b} to have their {w} honed'],
    mace: ['hold', 'holding their mace out at the anvil in {b} while the smith trues its head', 'pry', 'truing the head of their mace at the anvil in {b}', 'on the way to {b} to have their mace trued'],
    bow: ['look', 'watching the smith beat out new arrowheads for them at the anvil in {b}', 'pry', 'beating out new arrowheads at the anvil in {b}', 'on the way to {b} for new arrowheads'],
    staff: ['hold', 'holding their staff out at the anvil in {b} while the smith fits it with a new iron shoe', 'pry', 'fitting a new iron shoe to their staff at the anvil in {b}', 'on the way to {b} to have their staff shod'],
    other: ['look', 'waiting at the anvil in {b} while the smith mends a buckle of their kit', 'pry', 'mending a buckle of their kit at the anvil in {b}', 'on the way to {b} to have a buckle mended']},
  masterwork: {edged: ['hold', 'at the great forge in {b}, the smith folding new steel into their {w}', 'pry', 'folding new steel into their {w} at the great forge in {b}'],
    mace: ['hold', 'at the great forge in {b}, the smith forging a new head for their mace', 'pry', 'forging a new head for their mace at the great forge in {b}'],
    bow: ['look', 'at the great forge in {b}, the smith forging new fittings and arrowheads for them', 'pry', 'forging arrowheads at the great forge in {b}'],
    staff: ['hold', 'at the great forge in {b}, the smith forging an iron-shod head for their staff', 'pry', 'forging an iron-shod head for their staff at the great forge in {b}'],
    other: ['look', 'at the great forge in {b}, the smith forging new fittings for their kit', 'pry', 'forging new fittings for their kit at the great forge in {b}']}};
/* a performance (view/perform.js PERF) fitted to the hero doing it; P itself when nothing changes */
export function kitFit(P, act, h){
  const k = kitOf(h); if (!P || !k) return P;
  const A = ANVIL_WORK[act]; if (A){ const [pose, now, sp, sn, way] = A[kitGroup(k)]; return Object.assign({}, P, {pose, now: fill(now, k), solo: {pose: sp, now: fill(sn, k)}}, way ? {way: fill(way, k)} : {}); }
  const bow = k === 'bow';
  // drill: an archer to the butts first, the dummies when none is free; everyone else the other way round
  if (bow && P.alt && P.alt.pose === 'shoot' && P.pose === 'strike') return Object.assign({}, P, {at: P.alt.at, pose: 'shoot', now: P.alt.now, alt: {at: P.at, pose: P.pose, now: P.now}});
  if (bow && act === 'tutor') return Object.assign({}, P, {at: ['target', 'f_butt'], pose: 'shoot', now: 'taking a master\'s lesson at the butts of {b}'});
  if (!bow && act === 'butts') return Object.assign({}, P, {pose: 'look', now: 'watching the archers at the butts of {b}, between turns with a borrowed bow'});
  return P;
}
/* a line said at training or work that names a weapon or a calling: only from one it fits */
const LINE_KIT = [[/\barrows?\b|\bbowstring\b|\bnock\b|\bquiver\b/i, k => k === 'bow'], [/\bblades?\b|\bsword\b/i, k => EDGED.has(k)], [/\bshield\b/i, (k, h) => !!(h && h.gear && h.gear.off && h.gear.off.kind === 'shield') || ['knight', 'paladin'].includes(h && h.cls)],
  [/\ba mage\b/i, (k, h) => ['mage', 'warlock'].includes(h && h.cls)], [/\bstaff\b/i, k => k === 'staff']];
export function lineFits(line, h){ const k = kitOf(h); for (const [re, ok] of LINE_KIT) if (re.test(line) && !ok(k, h)) return false; return wordsFit(line, h); }      // (and the one gate's own tests, sim/wordfit.js, iq-m5-232)
/* the grindstone's words by what they carry */
export function grindWords(h){ const k = kitOf(h); return k === 'bow' ? 'Putting an edge on arrowheads at the grindstone.' : EDGED.has(k) ? `Putting an edge on their ${NOUN[k]} at the grindstone.` : 'Sharpening a knife at the grindstone.'; }
