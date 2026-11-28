/* Fights with weight (iq-m5-342, the user's 16A of 28 Nov). View only: the sim, its clock, its pace and its results are
   never touched; everything here is read from the events the view already ingests (view/world.js) and kept in a WeakMap
   beside each unit, the way view/rig.js keeps its own clock.
   - Every blow lands: the struck figure recoils away from whoever struck it (a pixel or two); a heavy blow (a critical one,
     a kill, or one taking WEIGHT.heavyAt of its health or more) staggers it, a lean and a squash, and slides it back a few
     pixels along the ground before it settles (WEIGHT.heavy).
   - A brief freeze on a critical blow and a kill: the striker's and the struck one's drawn pose is held for a moment at
     the blow (WEIGHT.pause), never the sim's clock, never anyone else's; a master or lieutenant falling gives the world a
     small shake, through the one shake budget (view/fxbudget.js takeShake).
   - Trading blows in turn: when a fighter swings while the one it fights began its own swing a moment before, its drawn
     swing waits a beat (held drawn back, WEIGHT.turn), and the blow's flash, spark and number wait with it, so the two are
     seen to trade blows rather than strike all at once. Only the drawn timing moves: the blow landed in the sim already.
   The numbers themselves are kept quiet by view/floatnums.js (only big hits, critical blows and kills). */
export const WEIGHT = {on: true, heavyAt: .12,
  light: {px: 1.6, life: .26},
  heavy: {px: 2.4, slide: 5, life: .46, lean: .09, sq: [.12, .14]},
  pause: {crit: .07, kill: .1, at: .05},
  turn: {gap: .16, max: .16},
  flash: {life: .2, heavy: .28},
  shake: {px: 2, life: .22}};

const W = new WeakMap();
const rec = u => { let r = W.get(u); if (!r){ r = {last: -9, pend: 0, hit: null, freeze: null}; W.set(u, r); } return r; };
/* what the policing reads: how many pauses, delays and heavy blows were drawn (never read by the sim) */
export const WSTAT = {pauses: 0, delays: 0, heavy: 0, blows: 0};

/* a swing seen this step (a 'swing' event): its drawn start waits if the one it fights began its own a moment before;
   returns the wait in seconds (0 most often) */
export function noteSwing(u, now){
  if (!WEIGHT.on || !u) return 0; const R = rec(u), T = u.target && typeof u.target === 'object' ? u.target : null;
  let d = 0; if (T){ const tr = W.get(T); if (tr){ const since = now - tr.last; if (since > -WEIGHT.turn.max && since < WEIGHT.turn.gap) d = Math.min(WEIGHT.turn.max, WEIGHT.turn.gap - since); } }
  d = Math.max(0, Math.round(d*100)/100); R.pend = d; R.last = now + d; if (d > 0) WSTAT.delays++; return d; }
/* the drawn swing's wait, taken once by view/rig.js as it sees the swing begin */
export function takeSwingDelay(e){ const R = W.get(e); if (!R || !R.pend) return 0; const d = R.pend; R.pend = 0; return d; }

/* a blow drawn on T (from A, if known) at view time at: its direction on the screen, how heavy, a freeze on a critical
   blow or a kill */
export function noteBlow(T, A, at, o){
  if (!WEIGHT.on || !T) return null; const R = rec(T); WSTAT.blows++;
  let dx = 0, dy = 0; if (A){ const wx = T.x - A.x, wy = T.y - A.y, sx = (wx - wy), sy = (wx + wy)*.5, L = Math.hypot(sx, sy); if (L > 1e-6){ dx = sx/L; dy = sy/L; } }
  if (!dx && !dy) dx = T.facing ? -Math.sign(T.facing) : -1;      /* (no striker seen: knocked back against the way it faces) */
  const heavy = !!(o.heavy || o.crit || o.kill); if (heavy) WSTAT.heavy++;
  R.hit = {at, dx, dy, heavy};
  const p = o.kill ? WEIGHT.pause.kill : o.crit ? WEIGHT.pause.crit : 0;
  if (p > 0){ const fr = {from: at + WEIGHT.pause.at, until: at + WEIGHT.pause.at + p}; R.freeze = fr; if (A) rec(A).freeze = fr; WSTAT.pauses++; }
  return R.hit; }

/* the time a figure's pose is drawn at: held at the blow while a freeze lasts */
export function poseNow(e, now){ const R = W.get(e); const F = R && R.freeze; if (!F) return now; if (now >= F.until){ R.freeze = null; return now; } return now >= F.from ? F.from : now; }
/* the recoil, stagger and slide this frame (null: the rig's own small knock, as before) */
export function blowLook(e, now, fc){
  const R = W.get(e), H = R && R.hit; if (!H) return null; const P = H.heavy ? WEIGHT.heavy : WEIGHT.light, k = (now - H.at)/P.life;
  if (k < 0) return {kx: 0, ky: 0, sq: null, rot: 0};      /* (its blow not yet seen: it waits on the striker's turn) */
  if (k >= 1) return null;
  const f = Math.sin(k*Math.PI), out = 1 - (1 - Math.min(1, k*3))**2, back = k < .35 ? out : out*(1 - (k - .35)/.65)**1.5;
  const push = H.heavy ? P.slide*back : P.px*f;
  const kx = Math.round(H.dx*push), ky = Math.round(H.dy*push*.6);
  const sq = H.heavy ? [1 + P.sq[0]*f, 1 - P.sq[1]*f] : [1 + .08*f, 1 - .1*f];
  const rot = H.heavy ? -P.lean*f*(H.dx >= 0 ? 1 : -1) : 0;
  return {kx, ky, sq, rot}; }
/* the white flash of a blow, in step with its drawn landing (null: no record, the sim's own anim.hit as before) */
export function hitFlash(e, now){ const R = W.get(e), H = R && R.hit; if (!H) return null; const t = now - H.at; if (t < 0) return 0; if (t > 1) return null;
  const L = H.heavy ? WEIGHT.flash.heavy : WEIGHT.flash.life; return t >= L ? 0 : 1 - t/L; }
/* a blow is heavy by its share of the target's health, or a critical blow or a kill */
export const isHeavy = (e, u, kill) => !!(e.crit || kill || (u && u.maxHp > 0 && e.n/u.maxHp >= WEIGHT.heavyAt));
