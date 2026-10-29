/* The tooltip card (the user, 30 Oct: every item, resource, building, service, stat and term explains what it is and
   what it is for in a brief popup). One small card near what was tapped or held: the title, what it is, what it is
   for, and a line more where there is one. Sized to its words, never off screen, never under the iOS top fade, every
   word shown in full (wrapped, never cut), numbers tinted by the font like all body text. The HUD (hud.tip) keeps
   which tip is open and closes it on any tap; the words come from view/tips.js. Cosmetic only. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { tipLines, TIP_W } from './tips.js';
export { tipLines, TIP_W };
const GOLD = '#f2c55e';

/* where the card goes: under what was tapped if it fits, else above it, else wherever it fits between top and bottom */
export function tipGeom(tip, a, W, top, bottom){
  const cw = Math.min(TIP_W, W - 16), rows = tipLines(tip, cw), ch = 10 + rows.reduce((s, r) => s + 10 + r.gap, 0);
  const A = a || {x: W/2, y: (top + bottom)/2 - ch/2 - 6, w: 0, h: 0};
  const x = Math.round(Math.max(8, Math.min(W - 8 - cw, A.x + A.w/2 - cw/2)));
  let y = A.y + A.h + 4; if (y + ch > bottom) y = A.y - ch - 4; if (y < top) y = Math.max(top, Math.min(bottom - ch, A.y + A.h + 4));
  return {x, y: Math.round(y), w: cw, h: ch, rows};
}
/* draws the card; returns its box. Anything drawn under it is covered, so the layout audit forgets it */
export function drawTipCard(g, tip, a, W, H, top, bottom, alpha){
  const Q = tipGeom(tip, a, W, top, bottom), AU = globalThis.__IQ_AUDIT;
  if (AU && AU.on){ const over = t => t.x < Q.x + Q.w + 2 && Q.x - 2 < t.x + t.w && t.y < Q.y + Q.h + 2 && Q.y - 2 < t.y + t.h;
    AU.texts = AU.texts.filter(t => !over(t)); AU.boxes = AU.boxes.filter(b => !over(b)); AU.tip = Q; }
  g.save(); g.globalAlpha = alpha == null ? 1 : alpha;
  g.fillStyle = 'rgba(7,6,10,.35)'; g.fillRect(0, 0, W, H);
  nine(g, 'slate', Q.x, Q.y, Q.w, Q.h, 4); g.fillStyle = GOLD; g.fillRect(Q.x + 6, Q.y + 2, Q.w - 12, 1);
  let ly = Q.y + 6; for (const r of Q.rows){ ly += r.gap; T(g, r.l, Q.x + 8, ly, r.col); ly += 10; }
  g.restore();
  return Q;
}
/* the widest line of a tip at the card's width (the policing: nothing may overflow) */
export const tipWidest = (tip, cw) => Math.max(...tipLines(tip, cw || TIP_W).map(r => textWidth(r.l)));
