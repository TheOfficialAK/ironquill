/* Who came back, and from what (iq-m5-212; the user, 11 Nov, by the parent session: talk when a hero returns). A short
   record the talk reads (sim/talkbank.js reunions): a hero mended and back with the Company or home, a lent hero home
   from their day with another guild, a squad home to the Quarter, a member back in their seat as the stand-in steps
   down, the Company home after a long trip or an epic. Nothing in the sim reads it: it is written where the return
   happens and kept short. No imports. */
export const BACK = {keep: 12, fresh: 10, long: 2};      // keep: records kept; fresh: game hours a return is talked about; long: days away that make a trip long
const H = 75, D = 1800;      // (an hour and a day of game time, as sim/realm.js HOUR and DAY: kept here so this needs no imports)
/* rec: {names: [who came back], from: 'mend' | 'loan' | 'squad' | 'standin' | 'trip' | 'epic' | 'party', since, won, hurt, squad, standin, where} */
export function noteBack(g, rec){ const R = g && g.realm; if (!R || !rec || !(rec.names || []).length) return; const L = R.backs || (R.backs = []);
  L.push(Object.assign({t: g.clock || 0}, rec, {names: rec.names.slice(0, 8)})); if (L.length > BACK.keep) L.splice(0, L.length - BACK.keep); }
/* the Company sets out from the hall: the time is kept until it is home again */
export function noteLeft(g){ const R = g && g.realm; if (R && R.leftHall == null) R.leftHall = g.clock || 0; }
/* the Company is home at the hall: a long trip (BACK.long days or more) is a return to talk about */
export function noteHome(g, names){ const R = g && g.realm; if (!R || R.leftHall == null) return; const since = R.leftHall; R.leftHall = null;
  if ((g.clock || 0) - since >= BACK.long*D) noteBack(g, {names: names || [], from: 'trip', since}); }
/* the returns still fresh enough to talk about: newest first */
export const freshBacks = g => (((g && g.realm && g.realm.backs) || []).filter(b => (g.clock || 0) - b.t < BACK.fresh*H)).slice().reverse();
