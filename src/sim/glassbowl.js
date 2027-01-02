/* The Ringing Bowl: the lie of it, read by the map (who stands how deep), and by its painter (src/view/glassbowl.js). Pure.
   A hole struck in the ground: RX, RY its rim on the screen in pixels (ragged, so only about), FLAT how far out its floor is level, DEEP how far down that floor lies, LIP how high the ground is heaved round it. */
export const BOWL = {u: 35, v: 0, RX: 150, RY: 84, FLAT: .66, DEEP: 38, LIP: 20, gap: 44};
const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = t => t*t*(3 - 2*t), H = (a, b) => { const q = Math.sin(a*127.1 + b*311.7)*43758.5453; return q - Math.floor(q); };
/* round a ring: the same at its end as at its start */
const round = (a, n, k) => { const p = (a/(Math.PI*2) + 1) % 1*n, i = Math.floor(p), f = ease(p - i); return H(i % n, k)*(1 - f) + H((i + 1) % n, k)*f; };
/* how far out a spot on the map is: 0 the middle, 1 the rim */
export const outAt = (u, v) => Math.hypot((v - BOWL.v)*32/BOWL.RX, (u - BOWL.u)*16/BOWL.RY);
/* how deep the floor and the wall lie, so far out */
export const deepAt = r => { if (r >= 1) return 0; const t = Math.max(0, (r - BOWL.FLAT)/(1 - BOWL.FLAT)); return BOWL.DEEP*(1 - ease(t)) + (1 - Math.min(1, r/BOWL.FLAT))*3; };
/* the ragged line of the rim, and how near a place is to the way in (1 in it): the front of the rim is down there, and sand has made a slope of it */
export const rimAt = a => 1 + .1*(round(a, 9, 3) - .5) + .07*(round(a, 23, 4) - .5) + .03*(round(a, 61, 5) - .5), wayIn = (X, Y) => Y <= 0 || Y > 170 ? 0 : cl((BOWL.gap + 9*Math.sin(Y*.09 + (X > 0 ? 2 : 0)) - Math.abs(X))/16)*cl((170 - Y)/50);
/* the lie of the land, in pixels up (down is less than nothing), at a place so many pixels right of the middle and down from it */
export const landAt = (X, Y) => { const a = Math.atan2(Y/BOWL.RY, X/BOWL.RX), w = wayIn(X, Y), q = Math.hypot(X/BOWL.RX, Y/BOWL.RY)/(rimAt(a)*(1 - w) + w); if (q < 1) return -deepAt(q); if (q > 1.8) return 0;
  const t = cl((1.8 - q)/.8), high = .5 + .75*round(a, 7, 8) + .3*(round(a, 19, 9) - .5); return BOWL.LIP*Math.pow(t, 1.8)*high*(1 - w); };
/* how high or low somebody stands at a spot on the map */
export const standAt = (u, v) => landAt((v - BOWL.v)*32, (u - BOWL.u)*16);
/* the road in from the front, and how it wanders: where its middle lies at a row of the map */
export const roadAt = u => .55*Math.sin((u - 40)*.52)*Math.min(1, Math.max(0, u - 40)/4);
