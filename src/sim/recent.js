/* RECENT (iq-m5-334z; the user, 25 Nov: "for those popups that appear when a thing has appeared for a limited time, where
   can i see it again after i accidentally close it", then "a recent place is good, for those that i may say no but want to
   tackle a bit later"): one list keeping every card the game puts before the player and the passing notes worth reading
   again. Each entry: what it was, when, what was answered and by whom (you, the Steward or the Charter).
   This file only writes the record: each system calls noteRecent from its own answer function, after the answer is made,
   so recording changes nothing the sim reads (no random draw, no state of the system's own; determinism holds). Whether an
   entry may still be taken up, and taking it up, is sim/recentstate.js. The view's passing notes (a road scene's closing
   card, the deeper dungeons' note, the welcome) are recorded by the HUD with notePassing.
   State g.realm.recent = {n, list: [{n, k, key, at, day, title, text, ans, by, no, ref, re, passed}]}, the newest last,
   kept to RECENT.keep (an old save starts with none: nothing is filled in after the fact). */
import { today } from './calendar.js';

export const RECENT = {keep: 30};
/* every kind the list keeps, with its group word on the sheet (the policing reads this) */
export const RECENT_KINDS = {
  beast: 'A GREAT BEAST', giant: 'A GIANT BEYOND THE LAIR', epic: 'AN EPIC JOURNEY', quest: 'A QUEST TURNED DOWN', fork: 'A QUEST\'S CHOICE',
  request: 'ANOTHER GUILD\'S REQUEST', finder: 'AN ASK FOR A HAND', pact: 'A PACT OFFERED', call: 'AN ALLY\'S CALL', raid: 'THE STEWARD\'S RAID',
  truce: 'A TRUCE OFFERED', camp: 'A FORWARD CAMP', seat: 'A NEW SEAT', scene: 'HOW A ROAD SCENE ENDED', ladder: 'DEEPER DUNGEONS', welcome: 'WELCOME TO THE GUILD'};
/* the passing notes: nothing to answer, only to read again */
export const NOTE_KINDS = ['scene', 'ladder', 'welcome'];

export function fixRecent(g){ const R = g && g.realm; if (!R) return null; const Q = R.recent || (R.recent = {n: 0, list: []});
  if (!Array.isArray(Q.list)) Q.list = []; if (typeof Q.n !== 'number') Q.n = Q.list.reduce((a, e) => Math.max(a, e.n || 0), 0); return Q; }
/* one entry: e {k, key, title, text, ans, by, no, ref}; no: a no (or a let-go) that the player may change while the thing
   is still around. A card taken up again from RECENT marks its older entry re (the newer answer is its own entry) */
export function noteRecent(g, e){ const Q = fixRecent(g); if (!Q || !e || !RECENT_KINDS[e.k]) return null;
  if (e.key) for (const o of Q.list) if (o.key === e.key && !o.re && !o.passed && o.no) o.re = g.clock || 0;
  const rec = Object.assign({n: ++Q.n, at: g.clock || 0, day: today(g), by: null, no: false, ref: {}}, e);
  Q.list.push(rec); if (Q.list.length > RECENT.keep) Q.list.splice(0, Q.list.length - RECENT.keep);
  return rec; }
/* a passing note, once by its key */
export function notePassing(g, k, key, title, text){ const Q = fixRecent(g); if (!Q || Q.list.some(e => e.key === key)) return null;
  return noteRecent(g, {k, key, title, text, ans: null, by: null, no: false}); }
export const recentList = g => { const Q = g && g.realm && g.realm.recent; return Q && Array.isArray(Q.list) ? Q.list : []; };
