/* The tooltip card (the user, 30 Oct: every item, resource, building, service, stat and term explains what it is and
   what it is for in a brief popup; 31 Oct: and how to get it, use it or complete it). One small card near what was
   tapped or held: the title, what it is, what it is for, HOW (under a thin rule, in its own colour), a line more where
   there is one, and the handbook page it belongs to (a tap on that line opens the page). Sized to its words, never off screen, never under the iOS top fade, every
   word shown in full (wrapped, never cut), numbers tinted by the font like all body text. The HUD (hud.tip) keeps
   which tip is open and closes it on any tap; the words come from view/tips.js. Cosmetic only. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { tipLines, TIP_W } from './tips.js';
export { tipLines, TIP_W };
const GOLD = '#f2c55e';

/* the card's pages: all its rows on one when they fit between top and bottom, else as many as fit on each, with a
   line saying which page this is (a tap on the card turns it); never cut short, never a scroll bar */
export function tipPages(rows, room){
  const hOf = L => 10 + L.reduce((s, r) => s + 10 + r.gap, 0);
  if (hOf(rows) <= room) return [rows];
  const pages = [[]]; for (const r of rows){ const cur = pages[pages.length - 1]; if (cur.length && hOf(cur.concat([r])) + 14 > room) pages.push([Object.assign({}, r, {gap: 0})]); else cur.push(r); }
  return pages;
}
/* where the card goes: under what was tapped if it fits, else above it, else wherever it fits between top and bottom */
export function tipGeom(tip, a, W, top, bottom, pg){
  const cw = Math.min(TIP_W, W - 16), all = tipLines(tip, cw), pages = tipPages(all, bottom - top), p = Math.min(pg || 0, pages.length - 1);
  const rows = pages.length > 1 ? pages[p].concat([{l: `PAGE ${p + 1} OF ${pages.length}`, col: '#6f6888', gap: 4, pager: true}]) : pages[0];
  const ch = 10 + rows.reduce((s, r) => s + 10 + r.gap, 0);
  const A = a || {x: W/2, y: (top + bottom)/2 - ch/2 - 6, w: 0, h: 0};
  const x = Math.round(Math.max(8, Math.min(W - 8 - cw, A.x + A.w/2 - cw/2)));
  let y = A.y + A.h + 4; if (y + ch > bottom) y = A.y - ch - 4; if (y < top) y = Math.max(top, Math.min(bottom - ch, A.y + A.h + 4));
  return {x, y: Math.round(y), w: cw, h: ch, rows, pages: pages.length, page: p};
}
/* draws the card; returns its box, with the box of its handbook line (link) when it has one. Anything drawn under it
   is covered, so the layout audit forgets it */
export function drawTipCard(g, tip, a, W, H, top, bottom, alpha, pg){
  const Q = tipGeom(tip, a, W, top, bottom, pg), AU = globalThis.__IQ_AUDIT;
  if (AU && AU.on){ const over = t => t.x < Q.x + Q.w + 2 && Q.x - 2 < t.x + t.w && t.y < Q.y + Q.h + 2 && Q.y - 2 < t.y + t.h;
    AU.texts = AU.texts.filter(t => !over(t)); AU.boxes = AU.boxes.filter(b => !over(b)); if (AU.fills) AU.fills = AU.fills.filter(b => !over(b)); AU.tip = Q; }
  g.save(); g.globalAlpha = alpha == null ? 1 : alpha;
  g.fillStyle = 'rgba(7,6,10,.35)'; g.fillRect(0, 0, W, H);
  nine(g, 'slate', Q.x, Q.y, Q.w, Q.h, 4); g.fillStyle = GOLD; g.fillRect(Q.x + 6, Q.y + 2, Q.w - 12, 1);
  let ly = Q.y + 6;
  for (const r of Q.rows){ ly += r.gap;
    if (r.rule || (r.link && !Q.link)){ g.fillStyle = '#3a3448'; g.fillRect(Q.x + 8, ly - 3, Q.w - 16, 1); }
    if (r.link && !Q.link) Q.link = {x: Q.x, y: ly - 3, w: Q.w, h: 0, page: r.link};
    if (r.ic) r.ic(g, Q.x + 8, ly - 1); T(g, r.l, Q.x + 8 + (r.ind || 0), ly, r.col); if (r.link) Q.link.h = ly + 10 - Q.link.y; ly += 10; }
  g.restore();
  return Q;
}
/* the widest line of a tip at the card's width (the policing: nothing may overflow) */
export const tipWidest = (tip, cw) => Math.max(...tipLines(tip, cw || TIP_W).map(r => textWidth(r.l)));
