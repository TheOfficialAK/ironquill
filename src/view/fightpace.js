/* Fights watched at their natural pace (the user, 24 Dec: "raids can run slower, unlike dungeons where everythign feels
   sped up"; "Yes, slow the fights"): at 1x the game runs half as fast again as the sim (main.js PACE), so a fight looked
   sped up. While one is on screen the clock eases to 1.15 times the sim's own rate (his 25 Dec: "i think 1.15 speed may feel right. it
   kinda feels slow now", after 429's 1); walking keeps today's speed; 2x and 4x by the
   same share. A clock's pace only (main.js campPace), so the realm, the contract and the fight slow together and the same
   seed gives the same fight, the same result and the same game days. */
export const FIGHT_PACE = {k: 1.15/1.5, ease: .5, hold: 3};      // the share of today's 1x; seconds to ease in or out; seconds held after a fight, so foes coming one after another never jerk it
export const newPace = () => ({u: 0, hold: 0});
/* a frame: a fight on screen or not, dt real seconds */
export function paceTick(S, on, dt){ const F = FIGHT_PACE; S.hold = on ? F.hold : Math.max(0, S.hold - dt); const d = dt/F.ease; S.u = S.hold > 0 ? Math.min(1, S.u + d) : Math.max(0, S.u - d); }
export const fightK = S => (1 - (1 - FIGHT_PACE.k)*S.u*S.u*(3 - 2*S.u))*(S.big || 1);      /* (big: slowed for a big moment, view/bigmoment.js) */
