/* The Company's coach in a road scene (iq-m5-204, the user's point 4: "if by coach i shouldn't suddenly be in the
   instance on foot"). A road event met while the Company travels by coach (sim/events.js fitRide, the scene's o.ride)
   has the coach in it: it stands pulled up where the road comes in, the Company climbs down one by one (the scene's
   first beat waits for it, sim/run.js alightTime), deals with what it met, and as they walk on the coach comes up behind
   them, each climbs back in as it draws level, and it drives on off the map. Turned back (a toll it would not pay), they
   walk back to it and it turns round the way it came. View only: nothing here touches the scene's sim.
   rideFrame(sr, real) gives {coach, heroes}: the coach as a unit drawn in 3D (view/world.js draws a unit with art as a
   vehicle) and the heroes as seen (those still aboard or back aboard left out, those stepping down eased from the door);
   real: seconds of the view's own clock, which carries the coach on once the scene has ended. */
import { RIDE } from '../sim/run.js';
import { coachArt } from './propart.js';

export const RIDE_VIEW = {park: .4, lane: 1.3, door: .8, speed: 3.4, hop: .45, wait: 5};      // park: tiles behind where the road comes in; lane: beside the party's line; door: behind the coach's point (its box); speed: tiles a second; wait: at most this long after the end for the last to climb in
const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x/l, y/l]; };
const dirOf = (ux, uy) => Math.abs(ux) >= Math.abs(uy) ? (ux > 0 ? 0 : 2) : (uy > 0 ? 1 : 3);

/* where the coach stands at the start (in a lane beside the party's line), and which way the road runs */
function geom(sr){ const sp = sr.d.spots, a = sp.start, b = sp.end || sp.mid; const [ux, uy] = norm(b[0] - a[0], b[1] - a[1]), nx = -uy, ny = ux, L = RIDE_VIEW.lane;
  return {a, b, ux, uy, nx, ny, cx: a[0] - ux*RIDE_VIEW.park + nx*L, cy: a[1] - uy*RIDE_VIEW.park + ny*L}; }

export function rideFrame(sr, real){
  if (!sr || sr.ride !== 'coach' || !sr.d || !sr.d.spots || !sr.d.spots.start) return null;
  const G = sr._ride || (sr._ride = Object.assign(geom(sr), {x: null, y: null, boarded: new Set(), endAt: null, v: (sr.seed >>> 3) & 255}));
  const S = sr.scene, t = sr.t || 0, heroes = sr.heroes;
  if (sr.result && G.endAt == null) G.endAt = real;
  const post = G.endAt == null ? 0 : Math.max(0, real - G.endAt);
  const leaving = S.phase === 'leave' || !!sr.result, back = !!(S.back || (S.lost && S.backLost));
  const lt = leaving ? (S.leaveT || 0) + post : 0;      // seconds since they set off again
  const aboard = () => heroes.every(h => G.boarded.has(h.id));
  // the coach: parked, then (going on) after them and past them to the map's edge, or (turned back) waiting for them,
  // then round and away the way it came
  let px = G.cx, py = G.cy, dir = dirOf(G.ux, G.uy), moving = false;
  if (leaving && !back){ const s = Math.min(lt*RIDE_VIEW.speed, 60); px = G.cx + G.ux*s; py = G.cy + G.uy*s; moving = s < 60; }
  else if (leaving && back && aboard()){ if (G.turnAt == null) G.turnAt = lt; const s = Math.min((lt - G.turnAt)*RIDE_VIEW.speed, 60); px = G.cx - G.ux*s; py = G.cy - G.uy*s; dir = dirOf(-G.ux, -G.uy); moving = s < 60; }
  const dx = px - G.ux*RIDE_VIEW.door - G.nx*.4, dy = py - G.uy*RIDE_VIEW.door - G.ny*.4;      // the door, on the party's side
  const shown = [];
  heroes.forEach((h, i) => {
    const down = RIDE.first + RIDE.step*i;      // when this one steps down
    if (!leaving && t < down) return;      // still aboard
    if (leaving){ const proj = (h.x - dx)*G.ux + (h.y - dy)*G.uy;
      if (!G.boarded.has(h.id) && (back ? Math.hypot(h.x - dx, h.y - dy) < 3 || post > .4*(i + 1) : proj < RIDE_VIEW.hop || post > RIDE_VIEW.wait)) G.boarded.add(h.id);
      if (G.boarded.has(h.id)) return; }
    if (!leaving && t < down + .35){ const k = (t - down)/.35, e = Object.create(h);      // from the door, a step down and over to where they stand
      e.x = e.px = dx + (h.x - dx)*k; e.y = e.py = dy + (h.y - dy)*k; shown.push(e); return; }
    shown.push(h); });
  G.odo = (G.odo || 0) + (G.x == null ? 0 : Math.hypot(px - G.x, py - G.y));
  const coach = {id: 'coach', name: '', cart: true, coach: true, alive: true, art: (d, fr) => coachArt(G.v, d, fr), x: px, y: py, px: G.x == null ? px : G.x, py: G.y == null ? py : G.y, odo: moving ? G.odo : 0, anim: {walk: 0}, _dir: dir};
  G.x = px; G.y = py;
  return {coach, heroes: shown, aboard: aboard(), alighting: !leaving && t < RIDE.first + RIDE.step*heroes.length + 1.2};
}
