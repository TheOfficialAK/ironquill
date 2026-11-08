/* The Guild's Handbook as a sheet (iq-m5-044; the user, 31 Oct: "please ensure each feature or part of the game is well
   explained so we know how to actually play or complete"). Opened from the HANDBOOK plate on the Guild screen, or from
   the handbook line of any tip. Two views, both under the UI engine's rules (sized to their words, paged with arrows,
   never a scroll bar, never cut short):
   - the contents: How Ironquill plays first, then a row for each feature (a tap opens it);
   - a page: CONTENTS, PREVIOUS and NEXT chips, the title, and its five parts: what it is, what you do, what the guild
     does on its own, how to progress, and where to look.
   The words are view/handbook.js. Draws only; nothing here changes the guild. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { HANDBOOK, PARTS, pageById } from './handbook.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
export function handbookSheet(h, g, x, y, w, ht, closeBtn){
  const m = h.modal, P = m.page && pageById(m.page), B = [];
  panel(g, x, y, w, ht, 'THE GUILD\'S HANDBOOK'); closeBtn();
  const go = id => { m.page = id; m.pg = {}; };
  if (!P){
    B.push(h.tb(g, 'How the guild works, a page for each part: what it is, what you do, what the guild does on its own, how to progress, and where to look.', x + 10, w - 44, FAINT, 6));
    HANDBOOK.forEach((p, i) => { const tl = wrap(p.title, w - 44), rh = Math.max(16, tl.length*10 + 6);
      B.push({h: rh + 3, draw: by => { nine(g, 'plate', x + 8, by, w - 16, rh, 4);
        T(g, String(i + 1), x + 22, by + Math.round((rh - tl.length*10)/2) + 1, FAINT, 'right');
        tl.forEach((l, j) => T(g, l, x + 30, by + Math.round((rh - tl.length*10)/2) + 1 + j*10, i ? CREAM : GOLD));
        h.hits.push({x: x + 8, y: by, w: w - 16, h: rh, fn: () => go(p.id)}); }}); });
    h.pagedBlocks(g, 'hb_contents', B, x, y + 20, w, y + ht - 8);      // below the close button, so no row's plate meets it on a later page
    h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const i = HANDBOOK.indexOf(P), prev = HANDBOOK[(i + HANDBOOK.length - 1) % HANDBOOK.length], next = HANDBOOK[(i + 1) % HANDBOOK.length];
  B.push({h: 22, draw: by => { chip(h, g, x + 10, by + 2, 'CONTENTS', () => go(null));
    const nw = textWidth('NEXT') + 12, pw = textWidth('PREVIOUS') + 12;
    chip(h, g, x + w - 30 - nw, by + 2, 'NEXT', () => go(next.id)); chip(h, g, x + w - 36 - nw - pw, by + 2, 'PREVIOUS', () => go(prev.id)); }});
  const tl = wrap(P.title.toUpperCase(), w - 20);
  B.push({h: tl.length*10 + 6, draw: by => { tl.forEach((l, j) => T(g, l, x + 10, by + j*10, GOLD)); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + tl.length*10 + 1, w - 20, 1); }});
  for (const [k, label] of PARTS){ const L = wrap(P[k], w - 20);
    B.push({h: 12 + L.length*10 + 5, draw: by => { T(g, label, x + 10, by, FAINT); L.forEach((l, j) => T(g, l, x + 10, by + 11 + j*10, k === 'finish' ? '#9ccbd8' : CREAM)); }}); }
  h.pagedBlocks(g, 'hb_' + P.id, B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
