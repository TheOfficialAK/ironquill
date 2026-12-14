/* A sheet's head in iron and brass (the owner's pick of the menu looks, 14 Dec): above the sheet, the way there in small
   letters (GUILD › THE HALL › FORGE) and the sheet's own name large in gold, on an iron plate with a brass rule. Only a
   sheet's own first titled panel takes it (drawSheet sets PATH.m, view/sheets.js); a card or a box drawn in a sheet keeps
   a small plate on its top edge. drawModalBody keeps HEAD_H free above every sheet for it. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { PATH, pathOf } from './sheets.js';
export const HEAD_H = 36;
const GOLD = '#f2c55e', CREAM = '#e6e8ec', FAINT = '#707684';
/* a line twice the size (the head's name): the layout audit is told where it really sits */
function bigText(g, s, x, y, col){
  const A = globalThis.__IQ_AUDIT, on = !!(A && A.on); if (on) A.on = false;
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(2, 2); try { T(g, s, 0, 0, col); } finally { g.restore(); }
  if (on){ A.on = true; A.texts.push({str: s, x: Math.round(x), y: Math.round(y), w: textWidth(s)*2, h: 14, c: g.canvas && g.canvas.width, cv: g.canvas, col: col.toLowerCase(), alpha: g.globalAlpha, seq: A.seq = (A.seq || 0) + 1}); } }
export function sheetHead(g, x, y, w, title){
  if (!title) return;
  const m = PATH.m;
  if (!m){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); return; }
  PATH.m = null; m._title = title;
  const steps = pathOf(m); let cr = '';
  while (steps.length){ const t = steps.join(' › ') + ' › ' + title; if (textWidth(t) + 20 <= w){ cr = t; break; } steps.shift(); }
  const hy = y - HEAD_H, hh = HEAD_H - 2; nine(g, 'slate', x, hy, w, hh, 5, 'head');
  if (cr) T(g, cr, x + 10, hy + 4, FAINT);
  const ty = cr ? hy + 13 : hy + 8;
  if (textWidth(title)*2 + 20 <= w) bigText(g, title, x + 10, ty, GOLD); else T(g, title, x + 10, ty + 4, GOLD);
}
