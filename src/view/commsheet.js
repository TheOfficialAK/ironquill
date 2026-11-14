/* The guild board's commissions (iq-m5-203, sim/commissions.js; the design's 13A and 14A): a COMMISSIONS group in the
   quest book and pinned notes on the board's NOTICES, each with its reward and when it comes down; PIN puts one first
   among the Steward's own picks; a met weekly offers its three rewards to choose from. A commission of more than one
   ("Five puzzles solved") says how far it has come, "2 of 5 done" (13 Nov, the user: "quests should show progress for
   quests like solve 5 puzzles"; it said only "partly done" before). Reads the board (commBoard) and calls its actions; decides nothing. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { commBoard, pinComm, chooseReward } from '../sim/commissions.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', NOTE = '#d8c48a';
const leftWords = n => n <= 1 ? 'comes down today' : n === 2 ? 'comes down tomorrow' : `comes down in ${n} days`;
/* the blocks: a heading, then each commission (save is the HUD's onGuild) */
export function commBlocks(h, g, x, w, save, o){
  o = o || {}; const G = h.guild, L = commBoard(G), B = [];
  B.push({h: 16, draw: by => { h.tipT(g, 'COMMISSIONS', x + 10, by + 3, GOLD, 'left', 'commissions'); const sub = 'small work for goods, never XP or renown'; if (textWidth('COMMISSIONS') + textWidth(sub) + 26 <= w) T(g, sub, x + 16 + textWidth('COMMISSIONS'), by + 3, FAINT); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  if (!L.length){ B.push(h.tb(g, 'None on the board just now. Three go up each day and two larger ones each week.', x + 10, w - 20, FAINT, 6)); return B; }
  for (const c of L.slice(0, o.max || L.length)){
    const tag = c.size === 'w' ? 'WEEKLY' : 'DAILY', tl = wrap(c.title, w - 34 - textWidth(tag)), wl = wrap(c.what, w - 28);
    const state = c.choose ? 'Met: choose its reward.' : c.done ? 'Met.' : `${c.need > 1 ? `${Math.min(c.got, c.need)} of ${c.need} done. ` : ''}${c.pinned ? 'Pinned: the Steward puts it first among his own picks. ' : ''}It ${leftWords(c.left)}.`;
    const pay = c.choose ? null : c.reward ? `Pays ${c.reward}.` : `Pays your choice of ${c.choices.join('; ')}.`;
    const sl = wrap(state, w - 28), pl = pay ? wrap(pay, w - 28) : [], RP = h.thumb ? Math.max(17, h.thumb(0, 28) + 1) : 17, PP = h.thumb ? Math.max(17, h.thumb(0)) : 17, btnH = c.choose ? c.choices.length*RP : c.done ? 0 : PP;      // (a thumb's tap: rows 28 CSS px, the PIN 40; iq-m5-215)
    const ht = 5 + tl.length*10 + wl.length*10 + sl.length*10 + pl.length*10 + btnH + 4;
    B.push({h: ht + 3, draw: by => {
      g.fillStyle = c.pinned ? '#2a2418' : '#1f1c25'; g.fillRect(x + 8, by, w - 16, ht); g.fillStyle = c.choose ? GREEN : NOTE; g.fillRect(x + 8, by, 2, ht);
      g.fillStyle = '#b8483e'; g.fillRect(x + w/2 - 1, by - 1, 3, 3);      // the pin
      T(g, tag, x + w - 14, by + 4, c.size === 'w' ? GOLD : FAINT, 'right'); h.tipHit(x + w - 18 - textWidth(tag), by, textWidth(tag) + 6, 12, 'commissions');
      let yy = by + 4; tl.forEach(l => { T(g, l, x + 14, yy, c.pinned ? GOLD : CREAM); yy += 10; }); wl.forEach(l => { T(g, l, x + 14, yy, DIM); yy += 10; });
      sl.forEach(l => { T(g, l, x + 14, yy, c.choose ? GREEN : FAINT); yy += 10; }); pl.forEach(l => { T(g, l, x + 14, yy, NOTE); yy += 10; });
      if (c.choose) c.choices.forEach((cw, i) => { const bw = w - 28, oy = yy + Math.round((RP - 17)/2); nine(g, 'plate', x + 14, oy, bw, 15, 4); T(g, fit(cw.toUpperCase(), bw - 8), x + 14 + bw/2, oy + 4, GOLD, 'center');
        h.hits.push({x: x + 14, y: yy, w: bw, h: RP - 2, fn: () => { chooseReward(G, c.id, i); save && save(); }, tip: 'commissions'}); yy += RP; });
      else if (!c.done){ const lab = c.pinned ? 'UNPIN' : 'PIN', bw = Math.max(textWidth(lab) + 24, PP), oy = yy + Math.round((PP - 17)/2); nine(g, 'plate', x + 14, oy, bw, 15, 4); T(g, lab, x + 14 + bw/2, oy + 4, c.pinned ? GOLD : DIM, 'center');
        h.hits.push({x: x + 14, y: yy, w: bw, h: PP - 2, fn: () => { pinComm(G, c.id); save && save(); }, tip: 'commPin'}); }
    }}); }
  if (o.max && L.length > o.max) B.push({h: 26, draw: by => { h.button(g, x + 10, by + 2, w - 20, 'ALL COMMISSIONS', null); const H = h.hits[h.hits.length - 1]; H.fn = () => h.open({k: 'notices', prev: h.modal}); H.tip = 'commissions'; }});      // the rest on the board's NOTICES
  return B;
}
