/* Whose send (the owner, 15 Dec: watch by default only what he sends himself; what the Steward or any other automatic
   process sends on its own is told and kept in the feed to watch, never played by itself). A party set going while the
   player's own tap is being answered (main.js tap, a held button in view/hud.js) is his, and the record it makes carries
   own: 1. Whatever the hall clock does (main.js advance: the hours and the days, the Steward, the Charter answering when a
   card's time runs out) is never his, even when a tap moved the clock on. A send the player set up ahead (the Guild
   Tourney's four he picked himself) is marked where it rides out (sim/tourney.js).
   Only own: 1 is ever written: an old save's parties, the Steward's and the headless tools' read as the Steward's. Read by
   the view alone (view/ridenote.js autoPlays, main.js autoWatch); nothing in the sim reads it, so the dice and every
   outcome are the same either way. */
export const SENT = {you: 0};
/* the player's own tap, answered */
export function asYou(fn){ SENT.you++; try { return fn(); } finally { SENT.you--; } }
/* the hall clock moving on: never the player's own, whatever tap moved it */
export function asClock(fn){ const k = SENT.you; SENT.you = 0; try { return fn(); } finally { SENT.you = k; } }
/* a record made now, marked the player's own when it is (returned as given) */
export const markOwn = o => { if (o && SENT.you > 0) o.own = 1; return o; };
