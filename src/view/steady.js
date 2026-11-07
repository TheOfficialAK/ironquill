/* Steady figures (iq-m5-083, the user, 3 Nov: "Characters seem to be glitchy and flicker when in town amongst others when
   trying to walk past or when standing next to others"). Watched frame by frame (tools/flicker83.cjs), the flicker had
   three roots, each a thing the drawing read straight from a position the crowd nudges:
   - the pose: anyone moved by a hair this frame was drawn mid-stride, so a person stood in a crowd and nudged aside
     every other frame swapped between a step and standing still thirty times a second; now a figure is drawn walking by
     its smoothed speed, with a gap between starting and stopping (gaitOf);
   - the facing: a walker heading nearly straight up or down the screen turned left and right with every cell of its
     path, and anyone stepping aside turned to face the way they were pushed; now a walker turns only when its way has
     a real sideways part (turnTo), and a step aside keeps the facing (view/crowd.js give);
   - the order drawn: two people side by side, their depths a hair apart and nudged back and forth, swapped who stood in
     front every frame; now a figure's depth follows its true depth with a little slack, and a tie goes by who it is
     (depthOf).
   A walker held up by someone stepped into them on one frame and was pulled back out on the next (the crowd steps thirty
   times a second, view/crowd.js): the drawn place keeps a thirtieth of a tile of play (posOf), so that never shows; a
   walker wavering left and right round someone now holds its side, and one getting nowhere stops or slips past.
   Purely the view's: nothing here reaches the sim. */

export const STEADY = {on: true, go: .45, stop: .18, tau: .1, slack: .06, turn: .35, play: .03};
const ST = new WeakMap();
const idk = id => { let h = 7; for (const ch of String(id)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return (h % 997)/997; };
const st = e => { let s = ST.get(e); if (!s){ s = {v: 0, walk: null, x: e.x, y: e.y, t: null, k: null, id: idk(e.id), dx: null, dy: null}; ST.set(e, s); } return s; };

/* where e is drawn: its place, followed with STEADY.play of slack (a thirtieth of a tile, under half a pixel at the usual
   zoom), so a nudge back and forth smaller than that never shows; a jump (a door, a seat, "simply there") at once */
export function posOf(e, x, y){
  if (!STEADY.on) return [x, y];
  const s = st(e), p = STEADY.play; if (s.dx == null || Math.abs(x - s.dx) + Math.abs(y - s.dy) > .6 || e.glide){ s.dx = x; s.dy = y; return [x, y]; }
  const ox = x - s.dx, oy = y - s.dy, l = Math.hypot(ox, oy); if (l > p){ const k = (l - p)/l; s.dx += ox*k; s.dy += oy*k; }
  return [s.dx, s.dy];
}

/* leaning in to use a piece of furniture (iq-m5-155, src/world/uses.js): once at their work, a user is drawn eased a
   little towards the piece (its lean, a few tenths of a tile), so the hands meet it: on the anvil, in the basin, on the
   windlass; back on their own spot as they turn to go. Drawn only: where they stand (and every check on it) is unchanged */
export function leanOf(e, now){
  const J = e.task || (e.job && !(e.path && e.path.length) ? e.job : null), L = (J && J.lean) || e.useLean || null, walking = e.path && e.path.length || e.glide || e.seated;
  const s = st(e), dt = s.lt == null ? 0 : Math.max(0, Math.min(.1, now - s.lt)); s.lt = now; if (!s.lean) s.lean = [0, 0];
  const tx = L && !walking ? L[0] : 0, ty = L && !walking ? L[1] : 0, k = Math.min(1, dt*5);
  s.lean[0] += (tx - s.lean[0])*k; s.lean[1] += (ty - s.lean[1])*k; return s.lean; }
/* whether e is drawn walking (true) or standing (false): by its speed over the last tenth of a second, starting to walk
   past STEADY.go tiles a second and stopping under STEADY.stop; a walker with a path of its own (e.path) or stepping
   aside (e._shuf, view/crowd.js) walks; one seated, gliding onto a seat or held at its work stands. raw: the old test
   (moved a hair this frame), used the first time a figure is seen */
export function gaitOf(e, now, raw){
  if (!STEADY.on) return raw;
  const s = st(e);
  if (s.t == null || now - s.t > .5){ s.t = now; s.x = e.x; s.y = e.y; s.v = raw ? 1 : 0; s.walk = !!raw; return s.walk; }
  const dt = now - s.t; if (dt > 1e-4){ const v = Math.hypot(e.x - s.x, e.y - s.y)/dt, k = Math.min(1, dt/STEADY.tau); s.v += (v - s.v)*k; s.t = now; s.x = e.x; s.y = e.y; }
  if (e.seated || e.task || e.perfAt) return (s.walk = false);
  const wants = (e.path && e.path.length > 0) || e._shuf > 0;
  if (s.walk){ if (s.v < STEADY.stop && !wants) s.walk = false; }
  else if (s.v > STEADY.go || (wants && s.v > STEADY.stop)) s.walk = true;
  return s.walk;
}
/* the depth e is drawn at: its true depth (raw) followed with STEADY.slack of play, so a hair's nudge back and forth
   never swaps it with a neighbour, and a tie between two broken by who they are */
export function depthOf(e, raw){
  if (!STEADY.on) return raw;
  const s = st(e); if (s.k == null || Math.abs(raw - s.k) > 1) s.k = raw;
  else if (raw > s.k + STEADY.slack) s.k = raw - STEADY.slack; else if (raw < s.k - STEADY.slack) s.k = raw + STEADY.slack;
  return s.k + s.id*1e-3;
}
/* a walker's facing from its step (dx, dy in tiles): turned only when the step goes across the screen enough to see
   (its sideways part, dx - dy, at least STEADY.turn of its up-and-down part, dx + dy); otherwise as it was */
export function turnTo(w, dx, dy){
  const sx = dx - dy, sy = dx + dy;
  if (!w.facing || !STEADY.on || Math.abs(sx) > STEADY.turn*Math.abs(sy)) w.facing = sx >= 0 ? 1 : -1;
}
