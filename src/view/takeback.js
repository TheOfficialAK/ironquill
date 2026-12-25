/* A choice that is on, and the way back (iq-m5-439, the user, 26 Dec: "any choice type of button should be a toggle in
   case i want to undo what i selected ... as long as its not an instant type of thing"). One look everywhere: the button
   he pressed stays, green with a tick, and a second tap takes the choice back; under it, before he taps, what comes back
   and what doesn't. Too late: the button is greyed and the line says why. What undoing does is the sim's (sim/takeback.js
   and each file's own undo). Every choice button is listed in tools/police/takeback439.mjs: one with no way back fails
   there. View only. */
import { text as T, wrap } from '../gfx/font.js';

const GREEN = '#8fd46a', DIM = '#c8ccd4', FAINT = '#a2a8b4', AMBER = '#ffb070';

/* the tick at a button's left */
export function tick(g, x, y, col){ g.fillStyle = col; for (const [dx, dy] of [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1]]) g.fillRect(x + dx, y + dy, 1, 2); }
/* the button alone, at (x, y), w wide: U {why, go} from sim/takeback.js, label what is on ("COMPANY CALLED HOME") */
export function onButton(h, g, x, y, w, label, U, done, tip){ const col = U.why ? FAINT : GREEN;
  h.button(g, x, y, w, label, null, col); tick(g, x + 6, y + 6, col); const z = h.hits[h.hits.length - 1]; z.tip = tip || 'takeBack';
  z.fn = () => { const r = U.go(); h.note = {text: r || done || 'Taken back.', t: 0}; if (!r && h.onGuild) h.onGuild(); }; return z; }
/* what the second tap does, or why it is too late */
export const backWords = U => U.why ? `Too late to take back. ${U.why}` : `Tap again to take it back. ${U.say}`;
/* the button and its line as one block of a sheet's page */
export function backBlock(h, g, x, w, label, U, done, tip){ const L = wrap(backWords(U), w - 28);
  return {h: 26 + L.length*10 + 4, draw: by => { onButton(h, g, x + 10, by, w - 20, label, U, done, tip); L.forEach((l, i) => T(g, l, x + 14, by + 26 + i*10, U.why ? AMBER : DIM)); }}; }

/* the tips (view/tips.js) */
export const BACK_TIPS = {
  takeBack: {title: 'Taking a choice back', what: 'A green button with a tick is a choice you made that has not played out yet. A second tap takes it back; the line under it says what comes back and what does not.',
    forWhat: 'Changing your mind: a call for help, a squad sent, a hero lent, an order at the forge.',
  how: 'Tap the green button again before it happens: before a fight begins, before a hero or squad arrives, or in the first part of the work at the forge and on a room. After that it is greyed and says why. The Steward does not make the same choice again by himself.'}};
