/* Who is awake, and talk that knows it (iq-m5-144, the user's point 10: "camps realistic: sleepers properly in bedrolls;
   no hero asking a sleeper to pass something"). One place that says whether a line may be said where some lie asleep:
     - a sleeper says nothing but a murmur or a snore (MURMURS);
     - a line put to someone (a question, "pass the bread", "shove up", "you", a name called) needs someone awake to hear
       it besides the speaker: on watch alone, a hero keeps to what is said to the night;
     - a sleeper is never spoken to or of as if awake: their name only in a line about their sleep ("snores like a bear").
   Used by every camp's talk: the Company's camp (view/campwatch.js and the camp's happenings through sim/run.js
   sceneSay), the forward camp (view/campmap.js), the camp inside a long dungeon (sim/run.js talk, quiet while they sleep)
   and the hall's chatter at night; held by the policing's "sleepers in every camp" check (tools/police/camp144.mjs).
   Also the forward camp's night: who lies down when (campSleeps). Cosmetic only: no dice of the simulation's. */
import { DAY, HOUR } from './realm.js';
import { hashSeed } from './rng.js';

/* what a sleeper may say: a murmur, a mumble from a dream, a snore */
export const MURMURS = ['Mm.', 'Mmh... five more minutes.', 'Hnn.', '...not the goat...', 'Mm... left flank...', 'Snrk.', '...my pie...', 'Mmph.', '...two more steps...', 'Hrrm.'];
/* a line put to someone there: a question, a request, someone spoken to */
const ADDRESS = /\?|\b(you|your|you're|yours|yourself|pass|hand me|hand it|shove|budge|give me|gimme|hold this|help me|wake me|tell me|tell it|listen|look at|come on|stir|let's|lets|us|we're|we|anyone|anybody|somebody|someone|everyone|who's|who has|who packed|thank you|thanks|cheers|night all|goodnight|good night)\b/i;
/* words that speak of a sleeper as asleep (a line naming a sleeper may use these) */
const OF_SLEEP = /\b(snor\w*|asleep|sleep\w*|dream\w*|out cold|dead to the world|breath\w*|let (him|her|them) (sleep|rest|lie)|don't wake|do not wake|tucked)\b/i;
export const needsListener = text => ADDRESS.test(String(text || ''));
/* the names a line uses, of those given (a full name, or its first name standing alone) */
export function namesIn(text, names){ const s = String(text || ''), out = [];
  for (const n of names || []){ if (!n) continue; const first = String(n).split(' ')[0]; if (s.includes(n) || (first.length > 2 && new RegExp(`\\b${first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(s))) out.push(n); }
  return out; }
/* whether a line may be said: null when it may, else why not. speaker: the name saying it; awake, asleep: the names of
   those there awake and asleep (the speaker among one of them); murmur: the line is a sleeper's murmur */
export function talkFault(text, speaker, awake, asleep){
  const A = (awake || []).filter(n => n !== speaker), Z = (asleep || []).filter(n => n !== speaker), t = String(text || '');
  if ((asleep || []).includes(speaker)) return MURMURS.includes(t) || /^z+\.?$/i.test(t) ? null : 'a sleeper speaks';
  const named = namesIn(t, Z); if (named.length && !OF_SLEEP.test(t)) return `speaks to or of ${named[0]}, asleep, as if awake`;
  if (needsListener(t) && !A.length) return 'speaks to someone, and nobody else is awake';
  return null; }
/* the first of several candidate lines (in the order given) that may be said, or null */
export function sayable(lines, speaker, awake, asleep){ for (const t of lines) if (t && !talkFault(t, speaker, awake, asleep)) return t; return null; }
/* a murmur for a sleeper (r: the caller's random) */
export const murmur = r => MURMURS[Math.floor((r || Math.random)()*MURMURS.length)];

/* the forward camp's night (view/campmap.js): who of the Company is asleep at this hour. Each turns in between 21:00 and
   about 23:00 and is up between 05:00 and about 06:30, each at their own hour, the same person early or late every night
   give or take a few minutes (iq-m5-445), so they do not all lie down at once;
   one stays up on watch until the small hours (the first by name; at 02:00 the next takes over). Returns a Set */
export const CAMP_NIGHT = {down: [21, 2], up: [5, 1.5], swap: 2, drift: .12};
/* where somebody's own hours lie: 0 the first to bed and up, 1 the last */
export const campOwn = n => (hashSeed('campown', String(n)) >>> 0) % 1000/999;
export function campSleeps(clock, names){
  const hr = ((clock || 0) % DAY)/HOUR, day = Math.floor((clock || 0)/DAY), out = new Set(), list = (names || []).slice().sort();
  const nightOf = hr >= 12 ? day : day - 1, watch = list.length > 1 ? list[(hr >= 12 || hr < CAMP_NIGHT.swap ? 0 : 1) % list.length] : null;
  for (const n of list){ const k = hashSeed('campnight', n, nightOf) >>> 0, x = campOwn(n), at = d => Math.max(0, Math.min(1, x + (d % 100 - 50)/50*CAMP_NIGHT.drift)), down = CAMP_NIGHT.down[0] + at(k)*CAMP_NIGHT.down[1], up = CAMP_NIGHT.up[0] + at(k >>> 8)*CAMP_NIGHT.up[1];
    const asleep = hr >= 12 ? hr >= down : hr < up; if (asleep && n !== watch) out.add(n); }
  return out; }
export const campWatchOf = (clock, names) => { const list = (names || []).slice().sort(), hr = ((clock || 0) % DAY)/HOUR; if (list.length < 2 || !(hr >= 21 || hr < 6)) return null; return list[(hr >= 12 || hr < CAMP_NIGHT.swap ? 0 : 1) % list.length]; };
