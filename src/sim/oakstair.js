/* The Stair Oak: where its stair runs, read by the map (src/sim/sightmap.js: who may climb), by whoever stands on it (their height) and by its painter (src/view/stairoak.js).
   The stair winds once round the trunk: up from the front on the right, away behind it, and out again on the left to a landing and a door. A place on it is known by how far round it is (`a`, in
   degrees from the bottom tread) and how far out (`r`, 1 the middle of the treads). x is pixels right of the middle of the trunk, y pixels down the screen from its foot. Pure. */
export const OAK = {u: 36, v: 0, RX: 68, RY: 34, from: 52, sweep: 272, flat: 254, rise: 94, in: .64, out: 1.36, door: {x: -19, y: -80}, prop: [-131, -128, -135, 32], legs: [[127, -154, 112, 30], [127, -154, 146, 20]]};
const turn = a => ((a % 360) + 360) % 360;
/* where a spot on the map lies round the trunk */
export const roundAt = (u, v) => { const x = (v - OAK.v)*32/OAK.RX, y = (u - OAK.u)*16/OAK.RY; return {r: Math.hypot(x, y), a: turn(OAK.from - Math.atan2(y, x)*180/Math.PI)}; };
/* and back: the spot so far round, so far out */
export const spotAt = (a, r = 1) => { const t = (OAK.from - a)*Math.PI/180; return [OAK.u + Math.sin(t)*OAK.RY*r/16, OAK.v + Math.cos(t)*OAK.RX*r/32]; };
/* how high the stair is there, in pixels */
export const stairAt = a => a > OAK.sweep ? 0 : OAK.rise*Math.min(1, a/OAK.flat);
/* how high somebody stands at a spot on the map: on the treads, or on the ground */
export const climbAt = (u, v) => { const {r, a} = roundAt(u, v); return r > OAK.in - .06 && r < OAK.out + .1 ? stairAt(a) : 0; };
/* who may go where: the trunk itself is shut, and a rail runs round outside the stair and across the end of its landing */
export const shutAt = (u, v) => { const {r, a} = roundAt(u, v); return r < OAK.in - .04 || a > 16 && a < 301 && r > OAK.out + .02 && r < OAK.out + .5 || a > 271 && a < 301 && r < OAK.out + .5; };
