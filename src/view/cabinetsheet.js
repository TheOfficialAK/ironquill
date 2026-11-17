/* The Cabinet of Curiosities as a sheet (iq-m5-042): each region's set, its curios on their shelves (in colour, each with
   where it came from in its tip), those still in the Company's pack (faint, "in the pack"), the empty places waiting
   (a dark outline), and the set's boon when whole. Opened from the archive's sheet in the Guild Quarter. Draws only;
   nothing here changes the guild. */
import { onDay, dateWord } from '../sim/calendar.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { CURIOS, SETS, setOf, setState, shelf, carried, boonText } from '../sim/curios.js';
import { tipOf } from './tips.js';
import { drawCurio } from './curioart.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
export function cabinetSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, B = [], sh = shelf(G), ca = carried(G);
  panel(g, x, y, w, ht, 'THE CABINET OF CURIOSITIES'); closeBtn();
  B.push(h.tb(g, 'Curios are keepsakes the Company comes across on its stays. They travel home in its pack and are kept here, each labelled with where it was found. Complete a set for a small bonus that lasts.', x + 10, w - 34, FAINT, 6, 'cabinet'));
  const cell = 26, per = Math.max(4, Math.floor((w - 20)/cell));
  for (const k of Object.keys(SETS)){ if (SETS[k].open){ const got = setOf(k).filter(c => sh.some(q => q.id === c.id) || ca.some(q => q.id === c.id)); if (!got.length) continue;
      // the legends' keepsakes: only what has been found, never a count of what there is (iq-m5-043)
      const rows = Math.ceil(got.length/per), bl = wrap(SETS[k].blurb || 'Keepsakes of the local legends that turned out true.', w - 20);
      B.push({h: 12 + bl.length*10 + rows*cell + 8, draw: by => { h.tipT(g, SETS[k].name.toUpperCase(), x + 10, by, CREAM, 'left', 'curioset:' + k); bl.forEach((l, i) => T(g, l, x + 10, by + 11 + i*10, FAINT));
        const gy = by + 12 + bl.length*10; got.forEach((c, i) => { const cx = x + 10 + (i % per)*cell + cell/2, cy = gy + Math.floor(i/per)*cell + cell/2 - 1, onS = sh.find(q => q.id === c.id), q = onS || ca.find(q => q.id === c.id);
          g.fillStyle = '#16131e'; g.fillRect(cx - cell/2 + 1, cy - cell/2 + 1, cell - 2, cell - 2); g.fillStyle = '#2a2436'; g.fillRect(cx - cell/2 + 1, cy + cell/2 - 4, cell - 2, 2);
          g.save(); if (!onS) g.globalAlpha = .45; drawCurio(g, c.id, cx, cy - 1, 2); g.restore();
          h.tipHit(cx - cell/2, cy - cell/2, cell, cell, Object.assign({}, tipOf('curio:' + c.id), {more: onS ? `${q.from}, ${onDay(q.day, G)}.` : `In the Company's pack: ${q.from}.`})); }); }});
      continue; }
    const S = SETS[k], waiting = Object.assign({}, tipOf('curioset:' + k), {title: 'Not found yet', more: S.beasts ? 'Taken on a great beast\'s battlefield, when the Company brings it down.' : S.rifts ? 'Found in a Hollow Rift\'s last hall, when the Company closes it.' : 'The places\' own trades and feasts turn curios up, never a shop.'}), st = setState(G, k), L = setOf(k), rows = Math.ceil(L.length/per), bl = wrap(st.whole ? `Whole: ${boonText(k)}.` : `When whole: ${boonText(k)}.`, w - 20);
    B.push({h: 12 + bl.length*10 + rows*cell + 8, draw: by => {
      h.tipT(g, S.name.toUpperCase(), x + 10, by, st.whole ? GOLD : CREAM, 'left', 'curioset:' + k);
      T(g, `${st.found} OF ${st.n}${st.carried ? `  ·  ${st.carried} IN THE PACK` : ''}`, x + w - 10, by, st.whole ? GOLD : DIM, 'right');
      bl.forEach((l, i) => T(g, l, x + 10, by + 11 + i*10, st.whole ? GREEN : FAINT));
      const gy = by + 12 + bl.length*10;
      L.forEach((c, i) => { const cx = x + 10 + (i % per)*cell + cell/2, cy = gy + Math.floor(i/per)*cell + cell/2 - 1, onS = sh.find(q => q.id === c.id), inP = !onS && ca.find(q => q.id === c.id);
        g.fillStyle = '#16131e'; g.fillRect(cx - cell/2 + 1, cy - cell/2 + 1, cell - 2, cell - 2);
        g.fillStyle = '#2a2436'; g.fillRect(cx - cell/2 + 1, cy + cell/2 - 4, cell - 2, 2);      // the shelf's edge
        if (onS || inP){ g.save(); if (inP) g.globalAlpha = .45; drawCurio(g, c.id, cx, cy - 1, 2); g.restore();
          const base = tipOf('curio:' + c.id), q = onS || inP;
          h.tipHit(cx - cell/2, cy - cell/2, cell, cell, Object.assign({}, base, {more: inP ? `In the Company's pack: ${q.from}.` : `${q.from}, ${onDay(q.day, G)}.`})); }
        else { g.fillStyle = '#221d2c'; g.fillRect(cx - 4, cy - 5, 8, 9); T(g, '?', cx, cy - 4, FAINT, 'center'); h.tipHit(cx - cell/2, cy - cell/2, cell, cell, waiting); } }); }});
  }
  h.pagedBlocks(g, 'cabinet', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
