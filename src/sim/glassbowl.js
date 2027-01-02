/* The Ringing Bowl: the shape of it, read by the map (who stands how deep), and by its painter (src/view/glassbowl.js). Pure.
   A bowl of black glass: RX, RY its rim on the screen in pixels, FLAT how far out its floor is level, DEEP how far down that floor lies. */
export const BOWL = {u: 35, v: 0, RX: 150, RY: 84, FLAT: .66, DEEP: 36, gap: .3};
/* how far out a spot on the map is: 0 the middle, 1 the rim */
export const outAt = (u, v) => Math.hypot((v - BOWL.v)*32/BOWL.RX, (u - BOWL.u)*16/BOWL.RY);
/* how deep the glass lies there, in pixels */
export const deepAt = r => { if (r >= 1) return 0; const t = Math.max(0, (r - BOWL.FLAT)/(1 - BOWL.FLAT)); return BOWL.DEEP*(1 - t*t*(3 - 2*t)) + (1 - Math.min(1, r/BOWL.FLAT))*3; };
/* the way in: where the front of the rim is down, and sand has made a slope of it (an angle from straight down the screen) */
export const inGap = (u, v) => u > BOWL.u && Math.abs(v - BOWL.v) < 1.35;
