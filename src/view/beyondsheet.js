/* WATCH AGAIN: the older happenings beyond the dungeon (iq-m5-192; the missed items of 3 Nov: the WATCH chip offers the
   newest for a day, "the list is still missing"). Opened from the realm feed (its WATCH AGAIN plate, the line
   feedWatchRow); each happening newest first with its title, where and who, how it ended and when, and WATCH to play it
   from the start (main.js watchBeyond: the scene built from its note, so watching changes nothing). A lent hero still at
   the job has no ending yet: WATCH NOW plays it live, as the group card does. One page when it fits, else pages with arrows; every line in full. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { watchList, BEYOND_TITLE } from '../sim/beyond.js';
import { onDay } from '../sim/calendar.js';
import { titled } from './sheets.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
const ended = (e, still) => still ? 'Still at it: watch it live.' : e.kind === 'cultraid' ? (e.won ? 'The town held.' : 'The town burned.') : e.kind === 'rescue' ? 'Carried out alive.' : e.won ? 'It went their way.' : 'It went against them.';

/* the realm feed's plate: how many happenings can be watched again, a tap opens the sheet (null with none) */
export function feedWatchRow(h, g, x, w){
  const L = watchList(h.guild); if (!L.length) return null;
  return {h: 20, draw: by => { nine(g, 'plate', x + 6, by, w - 12, 15, 4); h.tipT(g, 'WATCH AGAIN', x + 12, by + 4, GOLD, 'left', 'watchAgain');
    T(g, `${L.length} TO WATCH  ·  OPEN`, x + w - 12, by + 4, CREAM, 'right');
    h.hits.push({x: x + 6, y: by, w: w - 12, h: 15, fn: () => h.open({k: 'beyond', prev: h.modal})}); }}; }

/* the sheet */
export function beyondSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, L = watchList(G); panel(g, x, y, w, ht, 'WATCH AGAIN'); closeBtn();
  const B = [h.tb(g, 'What happened beyond the dungeon lately: squads at a dungeon\'s mouth, heroes lent to other guilds, rescues and the Cult\'s raids on towns. Watch any from its start; it plays out as it happened.', x + 10, w - 20, DIM, 6, 'watchAgain')];
  if (!L.length) B.push(h.tb(g, 'Nothing has happened beyond the dungeon yet.', x + 10, w - 20, FAINT, 4));
  for (const {e, still} of L){
    const title = BEYOND_TITLE[e.kind] || 'BEYOND THE DUNGEON', who = wrap(`${e.sub || e.where || ''}${e.day != null ? `, ${onDay(e.day, G)}` : ''}.`, w - 30), how = wrap((e.line ? e.line + ' ' : '') + ended(e, still), w - 30);
    const bh = 12 + (who.length + how.length)*10 + 22;
    B.push({h: bh + 4, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, bh);
      g.fillStyle = still ? GOLD : e.won ? GREEN : RED; g.fillRect(x + 8, by - 2, 3, bh);
      T(g, title, x + 16, by + 1, CREAM); who.forEach((l, k) => T(g, l, x + 16, by + 12 + k*10, DIM)); how.forEach((l, k) => T(g, l, x + 16, by + 12 + (who.length + k)*10, still ? GOLD : FAINT));
      { const yy = by + 12 + (who.length + how.length)*10 + 2; h.button(g, x + 16, yy, Math.min(120, w - 32), still ? 'WATCH NOW' : 'WATCH', null, GOLD);      /* (still at it: watched live, as the group card does: the owner, 14 Dec) */
        h.hits[h.hits.length - 1].fn = () => { if (!(h.onWatchBeyond && h.onWatchBeyond(e))) h.note = {text: 'That one can no longer be shown.', t: 0}; }; } }});
  }
  h.pagedBlocks(g, 'beyond', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
