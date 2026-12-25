/* A sheet's head in iron and brass (the owner's pick of the menu looks, 14 Dec): above the sheet, the way there in small
   letters (GUILD › THE HALL › FORGE) and the sheet's own name large in gold, on an iron plate with a brass rule. Only a
   sheet's own first titled panel takes it (drawSheet sets PATH.m, view/sheets.js); a card or a box drawn in a sheet keeps
   a small plate on its top edge. drawModalBody keeps HEAD_H free above every sheet for it. */
import { nine, doubled, doubledWidth } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { PATH, pathOf } from './sheets.js';
export const HEAD_H = 36;
const GOLD = '#f2c55e', CREAM = '#e6e8ec', FAINT = '#a2a8b4';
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
  if (doubledWidth(title) + 20 <= w) doubled(g, title, x + 10, ty, GOLD); else T(g, title, x + 10, ty + 4, GOLD);
}
