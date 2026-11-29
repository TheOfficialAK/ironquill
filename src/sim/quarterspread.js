/* The Guild Quarter spread out (iq-m5-348; the user, 29 Nov, of the great hall packed at a meal with 25 heroes home: "the
   main hall gets full too quickly. are we able to expand the entire grounds proportionally so we can have the hall
   bigger?"). Every final cell of the Quarter's plan (sim/hallgrid.js, the Master Emeritus's house in sim/alastair.js) is
   carried through these maps once, as the modules load: ground is let in at a few lines across the estate, so the great
   hall stands half as big again each way and everything round it keeps its own size, the extra going to wider lanes and
   more green. Buildings, yards and wings keep their size and move with their corner (a building and its wings never
   parted: no line runs between them); a lane, the wall and the great hall stretch over the ground let in across them.
   Pure numbers: nothing is stored per cell, so an old save is laid out afresh in the new plan.
     SPREAD_X  [at, n]: n columns let in before the old column at (the west lane two wider, the great hall six either side
               of its door, the east lane two wider)
     SPREAD_Y  [at, n]: the north lane two wider, eight rows south of it (the great hall rises into them: HALL_TALL, its
               head kept below the north lane and its foot carried down with the square), the south lane two wider */
export const SPREAD_X = [[32, 2], [44, 6], [52, 6], [64, 2]], SPREAD_Y = [[23, 2], [25, 8], [62, 2]];
export const HALL_TALL = 8, HALL_AT = 25;
const add = (L, v, open) => L.reduce((a, [p, n]) => a + ((open ? v > p : v >= p) ? n : 0), 0);
/* a cell (or a point within one) carried to the spread plan */
export const SX = v => v + add(SPREAD_X, Math.floor(v)), SY = v => v + add(SPREAD_Y, Math.floor(v));
/* a run of cells stretched over what was let in across it: [first, length] */
export const runX = (x, w) => { const a = x + add(SPREAD_X, x, true), b = SX(x + w - 1); return [a, b - a + 1]; };
export const runY = (y, h) => { const a = y + add(SPREAD_Y, y, true), b = SY(y + h - 1); return [a, b - a + 1]; };
/* in place: a building's or a yard's corner moved (its size kept); a point; a lane [x, y, w, h] stretched */
export const moveRect = q => { q.x = SX(q.x); q.y = SY(q.y); return q; };
export const movePt = p => { p[0] = SX(p[0]); p[1] = SY(p[1]); return p; };
export const stretchLane = ([x, y, w, h]) => { const [X, W] = runX(x, w), [Y, H] = runY(y, h); return [X, Y, W, H]; };
/* the ground let in, each way (QW and QH grow by these) */
export const SPREAD_W = SPREAD_X.reduce((a, q) => a + q[1], 0), SPREAD_H = SPREAD_Y.reduce((a, q) => a + q[1], 0);
