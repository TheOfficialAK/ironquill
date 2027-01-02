/* The Stair Oak: where its stair runs, read by the map (src/sim/sightmap.js: who may climb), by whoever stands on it (their height) and by its painter (src/view/stairoak.js).
   x is pixels right of the middle of the trunk, y pixels down the screen from its foot; the stair's own x runs the other way, for it climbs from the right. Pure. */
export const OAK = {u: 36, v: 0, lane: 38.4, stair: {x0: -124, x1: -56, n: 12, rise: 58, deep: 17, y: 46, land: -8}, door: {x: 28, y: -28}, poles: [[-100, -140, -110, 10], [112, -138, 124, 12], [136, -90, 150, 34]], prop: [-98, -82, -106, 36]};
/* how high the stair is at x, in pixels */
export const stairAt = X => { const S = OAK.stair, x = -X; return x <= S.x0 ? 0 : x >= S.x1 ? S.rise : S.rise*(x - S.x0)/(S.x1 - S.x0); };
/* how high somebody stands at a spot on the map: on the treads, or on the ground */
export const climbAt = (u, v) => Math.abs(u - OAK.lane) < .62 && v*32 > -OAK.stair.land - 4 && v*32 < -OAK.stair.x0 + 6 ? stairAt(v*32) : 0;
