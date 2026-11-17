/* Enemies that adapt (M6.5; the M6 design's 18A, signed off 13 Nov, and the details of 15 Nov a1 A and a2 A). A monster
   family the Company keeps beating the same way slowly changes its make-up to answer it, a step at a time, small and never
   unfair, and fades back when the Company fights differently.
   - The way (a2 A): what does the killing and the line's shape, read from the Company's own callings: a wall of shields
     (two who hold the line), no tank, else blades, arrows or spells, whichever most of them use.
   - The answer (a2 A): the family takes the counter in a share of its slots (ADAPT.counter): archers against blades and
     against a wall of shields, casters against arrows, armour against spells, flankers against a line with no tank.
   - The pace (a1 A): a step after about ten wins against one family won the same way, three steps at most; a step fades
     after about ten of that family's fights won another way, or a month without meeting them.
   - Only the Company's fights teach it; anyone who meets that family meets the change (squads and time away included,
     through the encounter director, sim/monsters.js directorRoster). Worth about five points of win chance at most: at
     most one slot of five a step.
   - Seen as a line in its Bestiary chapter, a feed line when it shifts, the Steward's word before a contract and the
     heroes' talk; never a number. */
import { isTank } from './classes.js';
import { rankIndex } from './ranks.js';
import { FAMILIES } from './monsters.js';      // (read only at play, never as the module loads)

export const ADAPT = {rank: 'D', wins: 10, fade: 10, month: 28, max: 3,
  counter: {blades: 'archer', shields: 'archer', arrows: 'caster', spells: 'brute', notank: 'skirmisher'}};
export const WAY_WORDS = {blades: 'steel up close', shields: 'a wall of shields', arrows: 'arrows from afar', spells: 'spellcraft', notank: 'a line with nobody holding it'};
export const COUNTER_WORDS = {archer: 'more archers', caster: 'more casters', brute: 'more of their armoured brutes', skirmisher: 'more flankers'};
const BLADES = new Set(['knight', 'paladin', 'berserker', 'rogue']), ARROWS = new Set(['ranger']), SPELLS = new Set(['mage', 'warlock', 'cleric', 'bard']);
const dayOf = g => Math.floor((g.clock || 0)/1800) + 1;
export const adaptOpen = g => !!(g && g.realm && rankIndex(g.realm.rank || 'F') >= rankIndex(ADAPT.rank));
export function fixAdapt(g){ const R = g.realm; if (!R) return null; const A = R.adapt || (R.adapt = {}); if (!A.fam || typeof A.fam !== 'object') A.fam = {}; if (!Array.isArray(A.log)) A.log = []; return A; }
/* the Company's way of fighting, from its callings: shields, notank, else blades, arrows or spells */
export function wayOf(cls){ const C = (cls || []).filter(Boolean); if (!C.length) return null; const tanks = C.filter(c => isTank(c)).length;
  if (tanks >= 2) return 'shields'; if (!tanks) return 'notank';
  const n = {blades: C.filter(c => BLADES.has(c)).length, arrows: C.filter(c => ARROWS.has(c)).length, spells: C.filter(c => SPELLS.has(c)).length};
  return n.spells > n.blades && n.spells >= n.arrows ? 'spells' : n.arrows > n.blades && n.arrows > n.spells ? 'arrows' : 'blades'; }
/* a family's step now, and what it answers */
export function adaptOf(g, fam){ const A = g && g.realm && g.realm.adapt, F = A && A.fam[fam]; return F && F.step ? {step: F.step, way: F.way, counter: ADAPT.counter[F.way]} : null; }
/* the encounter director's slots (sim/monsters.js directorRoster): a family that has adapted takes its counter in one slot a
   step, the slots it holds most first; called after the roles are drawn, so nothing else on the stream moves */
export function adaptRoles(g, slots){ if (!g || !g.realm || !g.realm.adapt) return slots;
  for (const fam of [...new Set(slots.map(s => s[0]))]){ const A = adaptOf(g, fam); if (!A) continue; let left = A.step;
    for (const s of slots){ if (!left) break; if (s[0] === fam && s[1] !== A.counter){ s[1] = A.counter; left--; } } }
  return slots; }
/* a contract has ended (sim/guild.js settle): the Company's won fights teach the families it met (from rank D) */
export function adaptSettle(g, run){
  if (run.squadName || !adaptOpen(g) || !run.result || !run.result.won) return null; const A = fixAdapt(g), day = dayOf(g);
  const way = wayOf((run.heroes || []).map(h => h.cls)); if (!way) return null;
  const fams = [...new Set((((run.ropts || {}).monsters || {}).list || []).map(m => m.fam).filter(Boolean))], out = [];
  for (const fam of fams){ const F = A.fam[fam] || (A.fam[fam] = {step: 0, way: null, wins: 0, other: 0, met: day}); F.met = day;
    if (F.way === way || !F.step && !F.way){ F.way = way; F.wins++; F.other = 0; }
    else if (F.step){ F.other++; if (F.other >= ADAPT.fade){ F.step--; F.other = 0; out.push(note(g, A, fam, F, 'fade')); if (!F.step){ F.way = way; F.wins = 1; } } }
    else { F.way = way; F.wins = 1; }
    if (F.way === way && F.wins >= ADAPT.wins && F.step < ADAPT.max){ F.step++; F.wins = 0; out.push(note(g, A, fam, F, 'up')); } }
  return out; }
/* a month without meeting a family takes a step off (sim/changes.js worldDay) */
export function adaptDay(g){ const A = g.realm && g.realm.adapt; if (!A) return; const day = dayOf(g);
  for (const [fam, F] of Object.entries(A.fam)) if (F.step && day - (F.met || 0) >= ADAPT.month){ F.step--; F.met = day; note(g, A, fam, F, 'fade'); } }
const pl = fam => (FAMILIES[fam] && FAMILIES[fam].plural) || fam;
function note(g, A, fam, F, k){ const day = dayOf(g);
  A.log.push({day, fam, k, step: F.step, way: F.way}); if (A.log.length > 30) A.log.splice(0, A.log.length - 30);
  const R = g.realm, text = k === 'up' ? `Word from the dungeons: the ${pl(fam)} have learned from the Company's ${WAY_WORDS[F.way]}, and come on now with ${COUNTER_WORDS[ADAPT.counter[F.way]]}.` : `The ${pl(fam)} are slipping back to their old ways, now the Company fights them differently.`;
  R.feed.push({day, text, good: k !== 'up'}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); return {fam, k}; }
/* the Bestiary chapter's line (view), and the Steward's word before a contract (sim/trip.js) */
export function adaptLine(g, fam, plural){ const A = adaptOf(g, fam); if (!A) return null; const how = A.step >= 3 ? 'have changed a great deal' : A.step === 2 ? 'have changed' : 'have begun to change';
  return `They ${how} to meet the Company's ${WAY_WORDS[A.way]}: ${COUNTER_WORDS[A.counter]} than before.`; }
export function adaptWord(g, fams, nameOf){ const F = (fams || []).map(f => [f, adaptOf(g, f)]).filter(([, A]) => A); if (!F.length) return '';
  const [f, A] = F[0]; return `; the Steward warns the ${nameOf ? nameOf(f) : f} there come with ${COUNTER_WORDS[A.counter]} now`; }
export function adaptFaults(g){ const A = g.realm && g.realm.adapt, out = []; if (!A) return out;
  for (const [fam, F] of Object.entries(A.fam)){ if (F.step < 0 || F.step > ADAPT.max) out.push(`the ${fam} at step ${F.step}`); if (F.step && !ADAPT.counter[F.way]) out.push(`the ${fam} adapted to no way`); } return out; }
export const ADAPT_TIPS = {
  adapt: {title: 'Enemies that adapt', what: 'A monster family the Company keeps beating the same way slowly changes its make-up to answer it: more archers against blades or a wall of shields, more casters against arrows, more armour against spells, more flankers against a line nobody holds.', forWhat: 'Fights that stay fresh: a family is never quite the same twice if the Company never changes.', how: `From rank ${ADAPT.rank}: about ten wins over one family the same way and it shifts a step, three at most. Fight them differently (another line-up in seats 5 and 6) and a step fades after about ten fights, or a month without meeting them. Its chapter of the Bestiary says how it has changed.`, page: 'adapt'}};
