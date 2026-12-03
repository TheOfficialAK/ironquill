/* The guild board's commissions (iq-m5-203, sim/commissions.js; the design's 13A and 14A): a COMMISSIONS tab of its own in the
   quest book and pinned notes on the board's NOTICES, each with its reward and when it comes down; PIN puts one first
   among the Steward's own picks; a met weekly offers its three rewards to choose from. A commission of more than one
   ("Five puzzles solved") says how far it has come, "2 of 5 done" (13 Nov, the user: "quests should show progress for
   quests like solve 5 puzzles"; it said only "partly done" before). Reads the board (commBoard) and calls its actions; decides nothing. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { commBoard, pinComm, chooseReward } from '../sim/commissions.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', NOTE = '#d8c48a';
const leftWords = n => n <= 1 ? 'comes down today' : n === 2 ? 'comes down tomorrow' : `comes down in ${n} days`;
/* the blocks (iq-m5-334u, the shared pattern M3 A): the met weeklies waiting on your choice first, then the weeklies, then
   the dailies, each a row: the title, PIN on the right, then what it asks and one line of how far it has come, when it
   comes down and what it pays (save is the HUD's onGuild) */
export function commBlocks(h, g, x, w, save, o){
  o = o || {}; const G = h.guild, L = commBoard(G), B = [];
  const head = (t, tip, sub) => B.push({h: 16, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); if (sub && textWidth(t) + textWidth(sub) + 26 <= w) T(g, sub, x + 16 + textWidth(t), by + 3, FAINT); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  if (!L.length){ head('COMMISSIONS', 'commissions', 'small work for goods, never XP or renown'); B.push(h.tb(g, 'None on the board just now. Three go up each day and two larger ones each week.', x + 10, w - 20, FAINT, 6)); return B; }
  const RP = h.thumb ? Math.max(17, h.thumb(0, 28) + 1) : 17, PP = h.thumb ? Math.max(17, h.thumb(0)) : 17;      // (a thumb's tap: rows 28 CSS px, the PIN 40; iq-m5-215)
  const row = c => { const lab = c.done ? '' : c.pinned ? 'UNPIN' : 'PIN', pw = lab ? Math.max(textWidth(lab) + 16, 34) : 0, tl = wrap(c.title, w - 34 - pw), wl = wrap(c.what, w - 34 - pw);
    const state = c.choose ? 'Met: choose its reward.' : c.done ? 'Met.' : `${c.need > 1 ? `${Math.min(c.got, c.need)} of ${c.need} done · ` : ''}${leftWords(c.left)}`;
    const pay = c.choose ? null : c.reward ? `pays ${c.reward}` : `pays your choice of ${c.choices.join('; ')}`, sl = wrap((q => q.charAt(0).toUpperCase() + q.slice(1))(pay ? `${state.replace(/\.$/, '')} · ${pay}.` : state), w - 30);
    const btnH = c.choose ? c.choices.length*RP : 0, ht = Math.max(PP - 4, 4 + (tl.length + wl.length + sl.length)*10 + 2) + btnH;
    B.push({h: ht + 3, row: true, draw: by => {
      g.fillStyle = c.pinned ? '#2a2418' : '#1f1c25'; g.fillRect(x + 8, by, w - 16, ht); g.fillStyle = c.choose ? GREEN : c.pinned ? GOLD : NOTE; g.fillRect(x + 8, by, 3, ht);
      let yy = by + 3; tl.forEach(l => { T(g, l, x + 15, yy, c.pinned ? GOLD : CREAM); yy += 10; }); wl.forEach(l => { T(g, l, x + 15, yy, DIM); yy += 10; });
      sl.forEach(l => { T(g, l, x + 15, yy, c.choose ? GREEN : NOTE); yy += 10; }); h.tipHit(x + 8, by, w - 20 - pw, yy - by, c.pinned ? 'commPin' : 'comm:' + c.kind);
      if (lab){ const bx = x + w - 12 - pw; nine(g, 'plate', bx, by + 3, pw, 15, 4); T(g, lab, bx + pw/2, by + 7, c.pinned ? GOLD : DIM, 'center');
        h.hits.push({x: bx, y: by + 3, w: pw, h: 15, fn: () => { pinComm(G, c.id); save && save(); }, tip: 'commPin'}); h.tallLast && h.tallLast(); }
      if (c.choose) c.choices.forEach((cw, i) => { const bw = w - 30, oy = yy + 1 + Math.round((RP - 17)/2); nine(g, 'plate', x + 15, oy, bw, 15, 4); T(g, fit(cw.toUpperCase(), bw - 8), x + 15 + bw/2, oy + 4, GOLD, 'center');
        h.hits.push({x: x + 15, y: yy + 1, w: bw, h: RP - 2, fn: () => { chooseReward(G, c.id, i); save && save(); }, tip: 'commissions'}); yy += RP; });
    }}); };
  const GR = [['choose', 'MET · CHOOSE A REWARD', c => c.choose], ['w', 'WEEKLY', c => !c.choose && c.size === 'w'], ['d', 'DAILY', c => !c.choose && c.size !== 'w']];
  let first = true; for (const [, t, f] of GR){ const S = L.filter(f); if (!S.length) continue; head(first && o.board ? 'COMMISSIONS · ' + t : t, 'commissions', first && !o.board ? 'for goods, never XP or renown' : ''); first = false; for (const c of S.slice(0, o.max || S.length)) row(c); }
  if (o.max && L.length > o.max) B.push({h: 26, draw: by => { h.button(g, x + 10, by + 2, w - 20, 'ALL COMMISSIONS', null); const H = h.hits[h.hits.length - 1]; H.fn = () => h.open({k: 'notices', prev: h.modal}); H.tip = 'commissions'; }});      // the rest on the board's NOTICES
  return B;
}
