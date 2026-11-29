/* The staff house (iq-m5-349; the user's sign-off of 28 Nov with the five designs): a building of its own in the Guild
   Quarter's east grounds where the staff (the Steward, the cook, the smith, the scribe, the nurses, the wardens and the
   rest) sleep, so they no longer bed down in the guest house and the household's lodge (view/hallmap.js sleepJob: the
   staff to its beds first, the household to the lodge first and then here). Its plot in the strip between the north lane
   and the Master Emeritus's garden wall, its door east onto the east lane, a row clear all round it.
   How it comes: its plot marked out before rank E; from rank E the masons raise it by the building stages
   (view/buildsite.js), read from the renown between ranks E and D; standing whole from rank D once the great hall is
   patched up. Read from the save each time, nothing stored: no gold, no effect on the sim (the raids, the economy and the
   Steward never read it). null for another guild's hall. {state: 'plot'} | {state: 'raising', f, stage 1 to 4} |
   {state: 'built'} */
import { RANKS } from './ranks.js';
import { rankOf, hallCondition } from './hallstage.js';

/* final cells (after sim/quarterspread.js): the plot and its door */
export const STAFF_HOUSE = {x: 114, y: 27, w: 20, h: 7, door: 'E', svc: 'g_staffhouse', name: 'Staff house'};
export const STAFF_RANK = 1;
export function staffSite(g){ if (!g || g.look) return null; const r = rankOf(g);
  if (r < STAFF_RANK) return {state: 'plot'};
  if (r > STAFF_RANK && hallCondition(g) >= 1) return {state: 'built'};
  const lo = RANKS[STAFF_RANK][1], hi = RANKS[STAFF_RANK + 1][1], ren = ((g.realm || {}).renown) || 0;
  const f = Math.min(.999, r > STAFF_RANK ? 1 : Math.max(0, Math.min(1, (ren - lo)/(hi - lo))));
  return {state: 'raising', f, stage: 1 + Math.floor(f*4)}; }
export const STAFF_TIPS = {
  staffHouse: {title: 'THE STAFF HOUSE', what: 'The staff house: a long house in the Quarter\'s east grounds where the guild\'s staff sleep: the Steward, the cook, the smith, the scribe, the nurses, the wardens and the rest. A common room with its hearth at one end, their beds and chests down the other.',
    forWhat: 'Where the staff go at night and wash in the morning, so the guest house is kept for guests and the lodge for the household.',
    how: 'Nothing to pay: its plot is marked out from the start, the masons raise it from rank E, and it stands finished at rank D once the great hall is patched up. Tap a sleeper there at night to see who they are.'},
  staffPlot: {title: 'THE STAFF HOUSE\'S PLOT', what: 'Ground marked out in the east grounds for a house where the guild\'s staff will sleep.', forWhat: 'Their beds once it is raised.', how: 'The masons start on it when the guild reaches rank E; it stands finished at rank D.'}};
