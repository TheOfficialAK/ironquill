/* The talk banks by feature (the standing rule "Talk for every new feature", 11 Nov: "for any of the new builds and
   features, ensure the language and conversations engines updates and improves its bank so it encompasses every reaction
   and change in situation accordingly"). FEATURES lists, for each feature built since the rule, the situations it adds
   and the bank that covers each: a run topic (laid into sim/talk.js, said by every voice with a reply) or a line list
   (said in the views by sim/chitchat.js). The language engine's check (tools/police/sets217.mjs talkBank) fails a
   situation whose bank is missing, a voice without an opening line, or a list left empty. Words only: the lines stay
   private (counts and kinds in the records). Started by iq-m5-217 (item sets) with the legendary powers of iq-m5-199. */
import { SET_TALK, SET_FIERCE, SET_SAY } from './settalk.js';
import { POWER_TALK, POWER_FIERCE, FORGE_SAY } from './powertalk.js';
export const VOICE_IDS = ['gruff', 'dry', 'grand', 'warm', 'eager', 'nervous', 'blunt', 'poetic', 'devout', 'sly', 'cheerful', 'stoic'];
export const FEATURES = {
  powers: {build: 'iq-m5-199', what: 'Legendary powers and the Armourer\'s Roll',
    topics: {power_find: [POWER_TALK.power_find, POWER_FIERCE.power_find], power_fired: [POWER_TALK.power_fired, POWER_FIERCE.power_fired]},
    lines: {forge_learned: FORGE_SAY.learned, forge_imprinted: FORGE_SAY.imprinted}},
  sets: {build: 'iq-m5-217', what: 'Item sets: a piece found, the four-piece power going off, a set quest\'s run without a piece, a piece made from seals, a set made whole, a set\'s quest heard of',
    topics: {set_find: [SET_TALK.set_find, SET_FIERCE.set_find], set_fired: [SET_TALK.set_fired, SET_FIERCE.set_fired], set_dry: [SET_TALK.set_dry, SET_FIERCE.set_dry]},
    lines: {set_sealed: SET_SAY.sealed, set_whole: SET_SAY.whole, set_heard: SET_SAY.heard}}
};
/* what is missing from the banks: [{feature, situation, why}] */
export function bankFaults(){ const out = [];
  for (const [f, F] of Object.entries(FEATURES)){
    for (const [k, [T, fierce]] of Object.entries(F.topics || {})){ if (!T || !T.open){ out.push({feature: f, situation: k, why: 'no bank'}); continue; }
      for (const v of VOICE_IDS){ if (!(T.open[v] || []).length) out.push({feature: f, situation: k, why: `no opening line for the ${v} voice`}); if (!(T.reply && (T.reply[v] || []).length)) out.push({feature: f, situation: k, why: `no reply for the ${v} voice`}); }
      if (!fierce || !(fierce.open || []).length) out.push({feature: f, situation: k, why: 'no line for the fierce voice'}); }
    for (const [k, L] of Object.entries(F.lines || {})) if (!Array.isArray(L) || L.length < 2) out.push({feature: f, situation: k, why: 'fewer than two lines'}); }
  return out; }
export const bankCounts = () => Object.fromEntries(Object.entries(FEATURES).map(([f, F]) => [f, {situations: Object.keys(F.topics || {}).length + Object.keys(F.lines || {}).length}]));
