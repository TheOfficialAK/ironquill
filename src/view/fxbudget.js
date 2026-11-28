/* Never a white-out (iq-m5-116; the others110 helper found a bright orange or white wash over a whole screen in a heavy
   fight). Every skill's and foe's full-screen flash and every additive glow of the effects draws on one budget a frame:
   the flashes together at most FXB.flashCap (a fraction of white over the screen), the glows together at most
   FXB.glowShare of the screen's area at full strength; past it each further one is drawn the weaker, so however many
   casts land at once the screen never washes out. world.js opens the frame (fxFrame); view/spells.js and view/skillfx.js
   draw from it. tools/washout116.cjs holds it: a frame whose mean brightness jumps past its threshold in a fight fails */
export const FXB = {flashCap: .08, glowShare: .3, used: 0, glow: 0, cap: 0, frames: 0, clipped: 0, damp: 1, base: null, every: 8, quiet: 64, jump: 26};      /* (quiet: the frames between readings outside a fight, iq-m5-338c) */
export function fxFrame(W, H){ FXB.used = 0; FXB.glow = 0; FXB.cap = FXB.glowShare*W*H*FXB.damp; FXB.frames++; }
/* a flash's alpha, within what is left of the frame's */
export function takeFlash(a){ if (!(a > 0)) return 0; const k = Math.max(0, Math.min(a, FXB.flashCap*FXB.damp - FXB.used)); if (k < a) FXB.clipped++; FXB.used += k; return k; }
/* a radial glow's alpha (r its radius in pixels), within what is left of the frame's light */
export function takeGlow(r, a){ if (!(a > 0) || !(r > 0) || !FXB.cap) return a; const e = Math.PI*r*r*a*.33, left = FXB.cap - FXB.glow; if (left <= 0){ FXB.clipped++; return 0; }
  const k = e > left ? a*left/e : a; if (k < a) FXB.clipped++; FXB.glow += Math.PI*r*r*k*.33; return k; }
/* the governor (iq-m5-122): whatever adds light that this budget does not see (a new family's move, an aura, a zone, a
   happening's fire), a fight's frame is measured every FXB.every frames (the screen shrunk to 16 by 16 and read back,
   cheap: read point by point, never the whole screen smoothed down, which cost a dungeon's frame several milliseconds,
   iq-m5-338c; outside a fight every FXB.quiet frames): its mean brightness against the floor's own quiet level; past FXB.jump the budget is damped (to .3 at most),
   and eased back as the frames calm. View only */
let PROBE = null;
export function fxGovern(g, fighting){
  if (typeof document === 'undefined' || !g || !g.canvas) return; const n = FXB.frames;
  if (!fighting){ if (n % FXB.quiet) return; } else if (n % FXB.every) return;
  if (!PROBE){ PROBE = document.createElement('canvas'); PROBE.width = PROBE.height = 16; }
  const q = PROBE.getContext('2d', {willReadFrequently: true}); let m = 0;
  try { q.clearRect(0, 0, 16, 16); q.imageSmoothingEnabled = false; q.drawImage(g.canvas, 0, 0, 16, 16); const d = q.getImageData(0, 0, 16, 16).data; for (let i = 0; i < d.length; i += 4) m += .3*d[i] + .59*d[i + 1] + .11*d[i + 2]; m /= 256; } catch (e){ return; }
  if (!fighting){ FXB.base = FXB.base == null ? m : FXB.base*.8 + m*.2; FXB.damp = Math.min(1, FXB.damp + .1); return; }
  const over = FXB.base == null ? 0 : m - FXB.base; FXB.last = over;
  if (over > FXB.jump){ FXB.damp = Math.max(.3, FXB.damp*.6); FXB.clipped++; } else if (over < FXB.jump*.5) FXB.damp = Math.min(1, FXB.damp + .05); }
/* the one shake budget (iq-m5-342, fights with weight): every small shake of the world (a grand cast's, view/stature.js;
   a master or lieutenant falling, view/world.js) asks here first: two pixels at most, and a new one only FXB.shakeGap
   seconds after the last began, so the screen never judders through a busy fight */
FXB.shakePx = 2; FXB.shakeGap = .5; FXB.shakeAt = -9; FXB.shakes = 0;
export function takeShake(now, px){ if (!(px > 0) || now - FXB.shakeAt < FXB.shakeGap && now >= FXB.shakeAt) return 0; FXB.shakeAt = now; FXB.shakes++; return Math.min(px, FXB.shakePx*FXB.damp + .5 | 0 || 1); }
