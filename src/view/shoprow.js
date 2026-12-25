/* One row for a piece in a shop (the owner, 14 Dec: a shop listed the same pendant twice, one row with its price and no
   button, the other "+8 for Hazel Redd" with ADD 181G, while the card said nobody would wear it better). One row a piece,
   whatever shelf or stand it sits on: its icon, its name in the rarity's colour, the one verdict (sim/verdict.js:
   "Better for Hazel: +3%" in green, or "No one gains"), and its price on the row's button, brass when the piece is
   better for someone. The row is a thumb's tap tall; a tap on it opens the piece's card with the same act as its button
   (the card's main button, view/cardacts.js). Shared by a town's shops (view/servicesheet.js) and Greywater's merchant
   (view/hud.js merchantSheet), so the rows read the same everywhere.
   shopRow(h, g, x, w, it, o): a block {h, draw(by)}. o.btn: {label, fn, off} the price button (off: faint, e.g. too
   little gold); o.acts: the card's acts (default: the price button's, as its main act when the piece is better); o.under:
   [{label, fn, col, tip}] small buttons under the row (ON SHOW's ASK buttons). */
import { nine, blit } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { ON_BRASS } from '../gfx/iron.js';      // light letters on a brass button (412, the user 19 Dec: "black on yellow is weird")
import { itemIcon } from './gearart.js';
import { RCOL } from './itemcard.js';
import { gearVerdict } from '../sim/verdict.js';

const CREAM = '#e6e8ec', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a';
/* the verdict in a few words for a row: "Better for Hazel: +3%", "No one gains" */
export function rowVerdict(G, it){ const V = gearVerdict(G, it, 'shop'); return V ? {text: V.k === 'give' ? V.short : 'No one gains', up: V.k === 'give', V} : {text: '', up: false, V: null}; }
export function shopRow(h, g, x, w, it, o){
  o = o || {}; const G = h.guild, R = rowVerdict(G, it), TB = Math.max(24, h.thumb ? h.thumb(0) : 24), b = o.btn, bw = b ? Math.max(74, textWidth(b.label) + 16) : 0;
  const NL = wrap(it.name, w - 58 - bw), SL = R.text ? wrap(R.text, w - 58 - bw) : [], rh = Math.max(TB + 6, (NL.length + SL.length)*10 + 8);
  const U = o.under || [], uw = U.map(u => Math.max(64, textWidth(u.label) + 18)), urows = []; { let cx = 0, row = []; U.forEach((u, i) => { if (row.length && cx + uw[i] > w - 44){ urows.push(row); row = []; cx = 0; } row.push(i); cx += uw[i] + 6; }); if (row.length) urows.push(row); }
  const acts = o.acts || (b && !b.off ? [{label: b.label, fn: b.fn, main: R.up, tip: b.tip}] : []);
  const who = R.up ? R.V.who : null, open = () => h.tip({item: it, who, where: 'shop', acts});      // (the card set against the hero the row names)
  return {h: rh + 3 + urows.length*(TB + 4), row: true, draw: by => {
    g.fillStyle = R.up ? '#252a32' : '#1e2228'; g.fillRect(x + 8, by, w - 16, rh); g.fillStyle = R.up ? GREEN : '#3a404c'; g.fillRect(x + 8, by, 3, rh);
    const iy = by + Math.round((rh - 22)/2); blit(g, 'sslot', x + 14, iy); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, x + 14, iy); blit(g, itemIcon(it), x + 15, iy + 1);
    const ty = by + Math.round((rh - (NL.length + SL.length)*10)/2) + 1;
    NL.forEach((l, i) => T(g, l, x + 40, ty + i*10, RCOL[it.rar] || CREAM)); SL.forEach((l, i) => T(g, l, x + 40, ty + (NL.length + i)*10, R.up ? GREEN : FAINT));
    h.hits.push({x: x + 8, y: by, w: w - 16 - bw - 6, h: rh, fn: open, tip: {item: it, who}});
    if (b){ const bx = x + w - 12 - bw, yy = by + Math.round((rh - TB)/2), main = R.up && !b.off;
      nine(g, 'plate', bx, yy, bw, TB, 4, main ? 'brass' : null); T(g, fit(b.label, bw - 8), bx + bw/2, yy + Math.round(TB/2) - 3, main ? ON_BRASS : b.off ? FAINT : b.on ? GREEN : GOLD, 'center');
      h.hits.push({x: bx, y: yy, w: bw, h: TB, fn: b.fn, tip: b.tip}); }
    let ry = by + rh + 3; for (const row of urows){ let bx = x + 40; for (const i of row){ const u = U[i];
        nine(g, 'plate', bx, ry, uw[i], TB, 4); T(g, fit(u.label, uw[i] - 8), bx + uw[i]/2, ry + Math.round(TB/2) - 3, u.col || GOLD, 'center'); h.hits.push({x: bx, y: ry, w: uw[i], h: TB, fn: u.fn, tip: u.tip}); bx += uw[i] + 6; }
      ry += TB + 4; } }}; }
