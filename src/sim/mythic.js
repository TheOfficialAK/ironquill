/* The mythic Grades IX and X (M6.5; the M6 design's 17A, the details of 15 Nov m1 A and m2 A). The grades themselves are
   rows of sim/realm.js GRADES and its gate mythicTop: rank S stays the top rank; Grade IX opens once the Crypt of Ash is
   cleared, Grade X once the guild has cleared three Grade IX dungeons (a Rift of Grade IX counts). Each is pitched near
   level 94 and 100, a floor deeper and two than Grade VIII, its master one more way of fighting (sim/bossmech.js MECH),
   legendary and ancestral finds more often (GRADES[].find, read by sim/run.js and the summary model), no new rarity,
   renown under the same caps. Hollow Rifts reach them once open (sim/rifts.js), and from Grade V a grand dungeon's master
   may take its mythic form (sim/monsters.js mythicReach; the user's note of 14 Nov).
   This file tells the guild when a mythic grade opens: once a day it reads the gate, and when it has risen it charts what
   it opens and says so on the feed and as the unlock ladder's note. */
import { hookNow } from './talkhook.js';      /* told to the talk hook (TK, iq-m5-307) */
import { mythicTop, chart, dayNo } from './realm.js';
export function mythicDay(g){
  const R = g && g.realm; if (!R) return; const top = mythicTop(g), was = R.mythicSeen || 8; if (top <= was) return;
  R.mythicSeen = top; R.mythicOn = dayNo(g); chart(g);
  const text = top >= 10 ? 'Grade X has opened: the guild has cleared three Grade IX dungeons, and the deepest work of all is open to it.' : 'Grade IX has opened: with the Crypt of Ash cleared, the mythic grades lie open to a guild of rank S.';
  hookNow(g, 'grade:mythic'); R.feed.push({day: dayNo(g), text, good: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80);
  g.notes = g.notes || []; g.notes.push({t: Date.now(), text, kind: 'gold'}); if (g.notes.length > 20) g.notes.shift();
}
export const MYTHIC_TIPS = {
  mythicGrades: {title: 'The mythic grades', what: 'Grades IX and X, past Grade VIII: deeper dungeons, masters with more ways of fighting, legendary and ancestral finds more often.', forWhat: 'Work for a Company near level 100, after the Crypt of Ash.', how: 'At rank S clear the Crypt of Ash: Grade IX opens. Clear three Grade IX dungeons (a Hollow Rift of Grade IX counts): Grade X opens.', page: 'mythic'},
  mythicGrand: {title: 'A mythic master in a grand dungeon', what: 'From Grade V, the master of one of the grand dungeons may take its mythic form: larger, burning, frozen or storm-wreathed, with an aura in the fight.', forWhat: 'A harder last fight in the greatest dungeons, and a story to tell.', how: 'Take the Company into a grand dungeon of Grade V or higher. Whether its master is mythic is fixed for that dungeon.', page: 'mythic'}};
