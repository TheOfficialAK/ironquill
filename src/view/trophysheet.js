/* TROPHIES (iq-m5-335l, T3 A): every trophy the guild holds and where it hangs (the trophy hall, the great hall, the hall of
   heroes, the gate, by the well, or in the chest), finest first in each place; a stolen one where its empty hook is. A row
   tapped shows the trophy where it hangs with its story (the card of iq-m5-311). Read only: the places come from the hall
   view's own placing (view/trophyplace.js through view/hallmap.js trophyPlacement), so the list and the walls agree */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, wrap, textWidth } from '../gfx/font.js';
import { titled } from './sheets.js';
import { onDay } from '../sim/calendar.js';
import { roman } from '../sim/realm.js';
import { trophyKey } from './trophyread.js';
import { trophiesSeen } from '../sim/tourneyseen.js';      // (nothing before its bout has played, 15 Dec)
import { PLACES, PLACE_NAME, placeCounts, finestFirst } from './trophyplace.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', RED = '#ff8a7a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const AT = {hall: 'in the trophy hall', great: 'in the great hall', heroes: 'in the hall of heroes', gate: 'over the gate', well: 'by the well', chest: 'in the chest'};
const ORDER = PLACES.concat(['chest', 'taken']);
const count = (n, one, many) => n === 1 ? `one ${one}` : `${n} ${many}`;
export function trophiesSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, P = h.trophyPlacement ? h.trophyPlacement() : null, B = [];
  panel(g, x, y, w, ht, 'TROPHIES'); closeBtn();
  const all = ((P && P.list) || trophiesSeen(G)).slice();      /* (a cup or laurel shown once its bout has played, sim/tourneyseen.js, 15 Dec) */
  if (!all.length){ B.push(h.tb(g, 'None yet. The first clear of a dungeon hangs its master\'s head in the trophy hall; named monsters, great beasts, the Long Hunt and the King\'s Lists add more.', x + 10, w - 20, FAINT, 4, 'trophyList')); }
  else {
    const where = t => { if (!P) return 'hall'; if (t.taken) return 'taken'; const a = P.at.get(trophyKey(t)); return a ? a.spot.where : 'chest'; };
    const N = P ? placeCounts(P) : {hall: all.length}, held = all.filter(t => !t.taken).length;
    const parts = ORDER.filter(k => AT[k] && N[k]).map(k => `${N[k]} ${AT[k]}`);
    B.push(h.tb(g, `${count(held, 'trophy', 'trophies').replace(/^./, c => c.toUpperCase())}: ${parts.join(', ')}. The finest hang nearest the trophy hall's door; tap one to see it where it hangs.`, x + 10, w - 20, FAINT, 6, 'trophyList'));
    for (const k of ORDER){ const list = all.filter(t => where(t) === k).sort(finestFirst); if (!list.length) continue;
      B.push({h: 13, draw: by => h.tipT(g, `${PLACE_NAME[k]}  ·  ${list.length}`, x + 10, by + 1, k === 'chest' ? DIM : k === 'taken' ? RED : GOLD, 'left', 'trophyList')});
      for (const t of list){ const nm = wrap(String(t.name || 'A trophy'), w - 40), sub = t.taken ? `Taken by ${t.by || 'raiders'}${k === 'taken' ? '' : ': an empty hook in the trophy hall'}.` : `Grade ${roman(t.grade || 1)}${t.day ? `, ${onDay(t.day, G)}` : ''}.`, sl = wrap(sub, w - 40), rh = (nm.length + sl.length)*10 + 4;
        B.push({h: rh + 2, draw: by => { nine(g, 'plate', x + 10, by - 1, w - 20, rh, 3); nm.forEach((l, i) => T(g, l, x + 16, by + 2 + i*10, t.taken ? RED : CREAM)); sl.forEach((l, i) => T(g, l, x + 16, by + 2 + (nm.length + i)*10, DIM));
          h.hits.push({x: x + 10, y: by - 1, w: w - 20, h: rh, fn: () => { if (h.onShowTrophy) h.onShowTrophy(trophyKey(t)); }, tip: 'trophyCard'}); }}); }
      B.push({h: 4, draw: () => {}}); } }
  h.pagedBlocks(g, 'trophies', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}}); void m; }
