/* The gentle fade at the top of the screen (iq-m5-136). A module of its own, with nothing imported, so the start page
   and the game can both draw it. */
/* the gentle fade at the top of the game screen (iq-m5-136, the user's point 14, 7 Nov): with the app filled to the foot and
   iOS's own opaque status bar above it (iq-m5-123), the game met that black edge in a hard line. A dark fade, from the
   bar's black to nothing, eases the screen in under it; the header (the strip and every card under it) starts below it
   (main.js layout: safeTop never less than TOP_FADE + TOP_GAP), so it never darkens a word. TOP_FADE in the UI's pixels;
   drawn last, over everything, in the screen's own pixels so it is smooth */
export const TOP_FADE = 12, TOP_GAP = 4;
export function topFade(ctx, W, us){ const h = Math.round(TOP_FADE*us), G = ctx.createLinearGradient(0, 0, 0, h);
  G.addColorStop(0, 'rgba(0,0,0,1)'); G.addColorStop(.3, 'rgba(0,0,0,.62)'); G.addColorStop(.65, 'rgba(0,0,0,.22)'); G.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = G; ctx.fillRect(0, 0, W, h);
  if (globalThis.__IQ_AUDIT) globalThis.__IQ_AUDIT.topFade = TOP_FADE; }
