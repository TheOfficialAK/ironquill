/* Sitting down (iq-m5-068, the user's Round 12 notes: "anyone may sit on any seat"). The views that walk people (the
   towns, view/citymap.js; the Guild Quarter, view/hallmap.js; the forward camp, view/campmap.js) find their seats once
   from the World Builder's seat registry (src/world/seats.js seatsOf) and hand them out through its book: a walker who
   chooses to sit (idle, tired, eating, chatting, waiting) books a spot when it chooses, so two never make for one; it
   walks to the seat's approach, settles onto the seat in a short glide (turning the way the seat faces, sat at the hip:
   the rig's 'sit', view/rig.js), stays a while, then gets up the same way and walks on. A seated walker is a body that
   never moves aside (view/crowd.js fixedOf) and is drawn just in front of its seat (or just behind a back turned to
   the eye: w.dk, view/world.js). Purely the view's: nothing here reaches the sim. */
import { seatsOf, SeatBook } from '../world/seats.js';
import { SIT_WORK } from './rigdata.js';
import { noteUse } from '../world/uses.js';

export const SIT = {on: true, glide: .45, sweep: 2};
export const sitStats = {sat: 0, rose: 0, booked: 0, freed: 0};

/* the book of a map's seats: d its grid, objs its 3D things (the sprites drawn in 3D among them), o seatsOf's options */
export const seatBook = (d, objs, o) => new SeatBook(seatsOf(d, objs, o));

/* w books s (it is walking there): false when someone else has it */
export function book(w, s, B){ if (!B || !s || !B.claim(s, w.id)) return false; w.seatGo = s; sitStats.booked++; return true; }
/* w is at the seat's approach: it settles onto the seat */
export function land(w, B){ const s = w.seatGo; if (!s) return false; w.seatGo = null; w.seated = s; w.path = null;
  w.glide = {fx: w.x, fy: w.y, tx: s.sx, ty: s.sy, t: 0, up: false}; w.facing = s.fc; sitStats.sat++; noteUse(s.type, w.hero ? 'hero' : 'sitter'); if (s.focus) noteUse(s.focusType, 'sitter'); return true; }
/* w gets up: back to the approach, the spot let go when it stands there */
export function rise(w){ const s = w.seated; if (!s || w.glide) return false; w.anim.work = null; w.sitWork = null; w.seatView = null; w.dk = 0;
  w.glide = {fx: w.x, fy: w.y, tx: s.ap[0], ty: s.ap[1], t: 0, up: true}; return true; }
/* a sitter (or one walking to a seat) taken away at once: a happening, a door, a walker gone */
export function unseat(w, B){ if (B) B.free(w.id); if (w.seated && w.seated.ap && !w.glide){ w.x = w.px = w.seated.ap[0]; w.y = w.py = w.seated.ap[1]; }
  w.seated = null; w.seatGo = null; w.glide = null; w.seatView = null; w.dk = 0; if (w.anim && SIT_WORK.has(w.anim.work)) w.anim.work = null; w.sitWork = null; }
/* the glide onto or off the seat; true while it lasts (the walker does nothing else meanwhile) */
export function seatStep(w, dt, B){ const G = w.glide; if (!G) return false;
  G.t = Math.min(SIT.glide, G.t + dt); const k = G.t/SIT.glide, e = k*k*(3 - 2*k);
  w.x = G.fx + (G.tx - G.fx)*e; w.y = G.fy + (G.ty - G.fy)*e; w.anim.walk += dt*.6;
  if (G.t < SIT.glide) return true;
  w.glide = null;
  if (G.up){ if (B) B.free(w.id); w.seated = null; sitStats.rose++; return false; }
  const s = w.seated; if (s){ w.facing = s.fc; w.seatView = s.back ? 'back' : null; w.dk = s.dk; w.anim.work = w.sitWork || 'sit'; }      // (sat to drink, eat, read, talk... as they said: view/perform.js, iq-m5-083)
  return false; }
/* claims whose walker is gone or no longer means to sit there let go (every SIT.sweep seconds) */
export function sweep(B, has){ if (!B) return; for (const [id, s] of [...B.who]){ const w = has(id); if (!w || (w.seatGo !== s && w.seated !== s)){ B.free(id); sitStats.freed++; } } }
