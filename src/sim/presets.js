/* Charter presets (iq-m5-266; the user, 11 Nov: "a row of one-tap presets that set the whole temperament at once").
   A preset sets the Charter's own dials in one tap: the temperament, the Purse, Care, the edicts, and the switches for
   building and hiring, quests, feasts, epic journeys, squads in a raid and the Party Finder. Afterwards every switch
   stays the player's to change; the row shows a preset only while every dial it sets still reads as it set them, else
   "Your own" (presetOf reads the Charter as it stands, so nothing extra is kept to go stale).
   Never touched by a preset: the GEAR switch and every piece the player chose (fitGear, it.pinned, it.keepFor), seats 5
   and 6, the build queue, a pursued quest, and the Heat dial (the user's rule: Heat starts at 0 and only the player
   raises it; a preset leaves Heat as it is). Pure: reads and writes only g.charter (and, through setFinderMode, drops the
   Steward's own entries from the Party Finder's queue, as the switch itself does). */
import { setFinderMode } from './finder.js';

/* the dials a preset sets, and how each reads when the save has never set it (the Charter's defaults) */
export const DIALS = {temperament: 'Steady', purse: 'Arm', care: 'Balanced', edicts: [], stewardBuilds: true, quests: 'all', feasts: true, epics: 'ask', callSquads: true, finder: 'steward', calls: 'ask'};
export const NEVER = ['heat', 'heatBar', 'fitGear'];      // what a preset never writes
export const PRESETS = [
  {id: 'bold', name: 'BOLD ADVENTURER', line: 'Bold, gear first, pushes on through bruises; strikes the boss and skips the detours. The Steward runs the rest.',
    set: {temperament: 'Bold', purse: 'Arm', care: 'Push', edicts: ['leader', 'nosearch'], stewardBuilds: true, quests: 'all', feasts: false, epics: 'ask', callSquads: true, finder: 'steward', calls: 'steward'}},
  {id: 'careful', name: 'CAREFUL AND STEADY', line: 'Careful, gear first, rests early; guards the healer, drinks early and holds the doorways.',
    set: {temperament: 'Careful', purse: 'Arm', care: 'Protect', edicts: ['cleric', 'potions', 'doors'], stewardBuilds: true, quests: 'all', feasts: true, epics: 'ask', callSquads: true, finder: 'steward', calls: 'steward'}},
  {id: 'rich', name: 'RICH AND SAFE', line: 'Steady, gold first, safety before speed; searches everything and takes only work that pays.',
    set: {temperament: 'Steady', purse: 'Save', care: 'Protect', edicts: ['search', 'cleric'], stewardBuilds: true, quests: 'paid', feasts: false, epics: 'ask', callSquads: true, finder: 'steward', calls: 'steward'}},
  {id: 'rank', name: 'PUSH FOR RANK', line: 'Bold, building first, balanced care; casters first, servants cleared. Takes every quest that suits.',
    set: {temperament: 'Bold', purse: 'Build', care: 'Balanced', edicts: ['casters', 'servants'], stewardBuilds: true, quests: 'all', feasts: true, epics: 'ask', callSquads: true, finder: 'steward', calls: 'steward'}},
  {id: 'hands', name: 'IN YOUR HANDS', line: 'Steady and balanced, but you build, hire, take up quests and send heroes out yourself.',
    set: {temperament: 'Steady', purse: 'Arm', care: 'Balanced', edicts: [], stewardBuilds: false, quests: 'none', feasts: false, epics: 'ask', callSquads: false, finder: 'you', calls: 'ask'}}];
export const presetById = id => PRESETS.find(p => p.id === id) || null;

/* a dial as the Charter reads it now */
export function dialOf(C, k){ const v = (C || {})[k];
  if (k === 'edicts') return Array.isArray(v) ? v.slice().sort() : [];
  if (k === 'stewardBuilds' || k === 'feasts' || k === 'callSquads') return v !== false;
  if (k === 'epics') return v === 'never' ? 'never' : 'ask';
  if (k === 'quests') return ['all', 'paid', 'none'].includes(v) ? v : 'all';
  if (k === 'calls') return v === 'steward' ? 'steward' : 'ask';
  if (k === 'finder') return ['off', 'you', 'steward'].includes(v) ? v : 'steward';
  return v == null ? DIALS[k] : v; }
const same = (a, b) => Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]) : a === b;
/* the preset the Charter reads as now, or null (the row's "Your own") */
export function presetOf(g){ const C = g && g.charter; if (!C) return null;
  for (const P of PRESETS) if (Object.keys(DIALS).every(k => (k === 'calls' && C.calls == null) || same(      /* (an older Charter that never set CALLS still reads as its preset, iq-m5-337a) */dialOf(C, k), k === 'edicts' ? P.set.edicts.slice().sort() : P.set[k]))) return P.id; return null; }
/* one tap: every dial the preset sets; nothing in NEVER, nothing outside the Charter's dials */
export function applyPreset(g, id){ const P = presetById(id), C = g && g.charter; if (!P || !C) return false;
  for (const k of Object.keys(DIALS)){ if (NEVER.includes(k)) continue; if (k === 'finder'){ setFinderMode(g, P.set.finder); continue; } C[k] = k === 'edicts' ? P.set.edicts.slice() : P.set[k]; }
  C.presetAt = {id, day: Math.floor((g.clock || 0)/1800) + 1};      // (read only by the talk: a new tenor talked about for a few days)
  return true; }

export const PRESET_TIPS = {
  presets: {title: 'Charter presets', what: 'Five ways of running the guild, each setting the whole Charter in one tap.', forWhat: 'A quick start: temperament, Purse, Care, the edicts and the Steward\'s switches set to fit one aim.',
    how: 'Tap one on the CHARTER. Every switch stays yours; change one and the row reads YOUR OWN. It never touches GEAR, the pieces you chose, seats 5 and 6, your build queue, a quest you pursue or Heat.'},
  presetOwn: {title: 'Your own Charter', what: 'The Charter as you have set it, not matching any preset.', forWhat: 'The Steward follows it exactly as he would a preset.',
    how: 'Change any switch by hand, or tap a preset to set them all at once again.'}};
for (const P of PRESETS) PRESET_TIPS['preset:' + P.id] = {title: P.name.charAt(0) + P.name.slice(1).toLowerCase(), what: P.line, forWhat: 'Sets the whole Charter at once; the Heat dial, the GEAR switch and your own picks stay as they are.',
  how: 'Tap it on the CHARTER sheet. Change any switch afterwards as you like.'};
