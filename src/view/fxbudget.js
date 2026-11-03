/* Never a white-out (iq-m5-116; the others110 helper found a bright orange or white wash over a whole screen in a heavy
   fight). Every skill's and foe's full-screen flash and every additive glow of the effects draws on one budget a frame:
   the flashes together at most FXB.flashCap (a fraction of white over the screen), the glows together at most
   FXB.glowShare of the screen's area at full strength; past it each further one is drawn the weaker, so however many
   casts land at once the screen never washes out. world.js opens the frame (fxFrame); view/spells.js and view/skillfx.js
   draw from it. tools/washout116.cjs holds it: a frame whose mean brightness jumps past its threshold in a fight fails */
export const FXB = {flashCap: .08, glowShare: .3, used: 0, glow: 0, cap: 0, frames: 0, clipped: 0};
export function fxFrame(W, H){ FXB.used = 0; FXB.glow = 0; FXB.cap = FXB.glowShare*W*H; FXB.frames++; }
/* a flash's alpha, within what is left of the frame's */
export function takeFlash(a){ if (!(a > 0)) return 0; const k = Math.max(0, Math.min(a, FXB.flashCap - FXB.used)); if (k < a) FXB.clipped++; FXB.used += k; return k; }
/* a radial glow's alpha (r its radius in pixels), within what is left of the frame's light */
export function takeGlow(r, a){ if (!(a > 0) || !(r > 0) || !FXB.cap) return a; const e = Math.PI*r*r*a*.33, left = FXB.cap - FXB.glow; if (left <= 0){ FXB.clipped++; return 0; }
  const k = e > left ? a*left/e : a; if (k < a) FXB.clipped++; FXB.glow += Math.PI*r*r*k*.33; return k; }
