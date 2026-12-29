/* What to do about what is ahead, asked under the walk (sim/roadword.js): a small panel over the foot of the road's
   screen while there is still time, never a popup. One tap says it, the green button takes it back, a tap on the question
   folds it away; with no word given it goes away by itself and the Steward's choice stands. Returns its top edge, so
   nothing is said or drawn under it. View only. */
import { text as T, wrap } from '../gfx/font.js';
import { nine } from '../gfx/draw.js';
import { wordAhead, giveWord } from '../sim/roadword.js';
import { wordBack } from '../sim/takeback.js';
import { onButton, backWords } from './takeback.js';
const CREAM = '#f3e9d2', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#ffd76a';
/* a question still open: no word given, time left, not folded away (a clean screen gives way to it, hud.js cleanDraw) */
export function wordWaits(h){ const A = h.modal && h.modal.k !== 'road' || h.roadNow ? null : wordAhead(h.guild); return !!A && A.left > 0 && h.wordFold !== A.e && !wordBack(h.guild); }
export function roadWord(h, g, W, foot){ const A = h.modal && h.modal.k !== 'road' || h.roadNow ? null : wordAhead(h.guild); if (!A) return foot; const U = wordBack(h.guild); if (A.left <= 0 && !U) return foot;
  const w = W - 8, x = 4, cw = Math.floor((w - 24)/2), Q = wrap(A.ask, w - 40), fold = h.wordFold === A.e, own = A.opts.find(o => o.k === A.own), on = A.opts.find(o => o.k === A.now);
  const head = 6 + Q.length*10 + 2; let ph = head + 4, body = null;
  if (U){ const L = wrap(backWords(U), w - 28); ph = head + 26 + L.length*10 + 4; body = y => { onButton(h, g, x + 10, y, w - 20, on.label, U, 'The Steward decides again.'); L.forEach((l, i) => T(g, l, x + 14, y + 25 + i*10, U.why ? '#ffb070' : DIM)); }; }
  else if (!fold){ const C = A.opts.map(o => wrap(o.say, cw - 6)), rows = [], S = own ? wrap(`Say nothing, and the Steward decides: ${own.label.toLowerCase()}.`, w - 24) : []; for (let i = 0; i < C.length; i += 2) rows.push(Math.max(26, ...C.slice(i, i + 2).map(l => 4 + l.length*10)));
    ph = head + rows.reduce((a, r) => a + 22 + r, 0) + S.length*10 + 4;
    body = y => { A.opts.forEach((o, i) => { const cx = x + 8 + (i % 2)*(cw + 8), cy = y + rows.slice(0, i >> 1).reduce((a, r) => a + 22 + r, 0);
        h.button(g, cx, cy, cw, o.label, null, o.can ? CREAM : FAINT); Object.assign(h.hits[h.hits.length - 1], {tip: 'roadWord', fn: () => { const no = o.can ? giveWord(h.guild, o.k) : o.say; h.note = {text: no || 'They will do as you say.', t: 0}; if (!no && h.onGuild) h.onGuild(); }}); C[i].forEach((l, j) => T(g, l, cx + 3, cy + 23 + j*10, o.can ? DIM : FAINT)); });
      S.forEach((l, i) => T(g, l, x + 12, y + ph - head - 4 - (S.length - i)*10, FAINT)); }; }
  const y0 = foot - ph; nine(g, 'slate', x, y0, w, ph); if (body) body(y0 + head);      // (its buttons before the panel's own catch-all: the first hit takes the tap)
  Q.forEach((l, i) => T(g, l, x + 12, y0 + 6 + i*10, GOLD)); if (!U) { T(g, fold ? '+' : '-', x + w - 14, y0 + 6, FAINT); h.hits.push({x, y: y0 - 10, w, h: head + 12, fn: () => { h.wordFold = fold ? null : A.e; }, tip: 'roadWord'}); }
  h.hits.push({x, y: y0, w, h: ph, fn: () => {}}); return y0 - 2; }
