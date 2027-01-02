/* The Treasury sheets' small parts (iq-m5-045, shared since Treasury II, iq-m5-046): colours, the panel, buttons,
   headings, cards with a button or two at their right and a progress bar, the words for days. Drawn in the HUD's own
   style by the UI engine's rules (text wrapped, never cut short); nothing here touches the guild. */
import { whole } from '../sim/numfmt.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { HOUR } from '../sim/realm.js';
import { titled } from './sheets.js';
import { askFirst } from './askfirst.js';      // a spend asks first (iq-m5-406)      // a sheet's title shows its path (iq-m5-162)

export const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', ORANGE = '#ffb070';
export const n = v => whole(v);
export const cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
export const say = (h, text) => { h.note = {text, t: 0}; };
export const save = h => { h.onGuild && h.onGuild(); };
export function panel(g, x, y, w, h, title){
  nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); }
}
/* a button whose hit runs fn */
export const btn = (h, g, x, y, w, label, fn, col) => { h.button(g, x, y, w, label, null, col); h.hits[h.hits.length - 1].fn = fn; };
/* a heading row (with its tip). (412, the menus set against the owner's pick, the iron and brass mockup C, 19 Dec: "looks a
   bit different from what the mockups were") a section's heading in grey capitals with a thin rule running on to the right
   edge (or to the words at its right), as the mockup draws IN THE HUNT and RUNNING LOW; gold is kept for a card's own name */
export const head = (h, g, x, w, text, tip, right, rcol) => ({h: 13, head: true, draw: by => { const tw = h.tipT(g, text, x + 10, by + 1, FAINT, 'left', tip) || textWidth(text);
  const rw = right ? T(g, right, x + w - 10, by + 1, rcol || DIM, 'right') + 6 : 0, rx = x + 16 + tw, re = x + w - 10 - rw;
  if (re - rx >= 8){ g.fillStyle = '#4a5060'; g.fillRect(rx, by + 4, re - rx, 1); } }});
/* a heading kept on the same page as what follows it */
export const keep = L => { const out = []; for (let i = 0; i < L.length; i++){ const b = L[i], c = L[i + 1]; if (b.head && c && !c.head){ out.push({h: b.h + c.h, draw: by => { b.draw(by); c.draw(by + b.h); }}); i++; } else out.push(b); } return out; };
export const soon = hrs => hrs >= 36 ? `in about ${Math.round(hrs/24)} days` : `in about ${Math.max(1, Math.round(hrs))} hours`;
/* a bar of progress */
export const bar = (g, x, y, w, f, col) => { g.fillStyle = '#0e1013'; g.fillRect(x, y, w, 4); g.fillStyle = col || '#c9a24a'; g.fillRect(x, y, Math.round(w*Math.max(0, Math.min(1, f))), 4); };
/* a card: text lines on the dark band, a button (o.btn, o.fn, o.col) or a stack of them (o.btns: [[label, fn, col]]) at
   its right, a bar of progress under the text, tappable as a whole (o.tap) or for its tip (o.tip); o.why (a reason, or a
   list of them, from the sim's whyNot) adds a faint line saying why a button is greyed, gold short aside since its colour
   and price say so (no dead end: the reason on the screen, not only as a note after a press, the owner, 14 Dec) */
export function card(h, g, x, w, lines, o){
  o = o || {}; { const W = [...new Set([].concat(o.why || []).filter(q => q && !/^Not enough gold/.test(q)))]; if (W.length) lines = [...lines, ...W.map(q => [q, FAINT])]; }
  const list = o.btns || (o.btn ? [[o.btn, o.fn, o.col]] : []), bw = list.length ? (o.bw || 74) : 0, L = []; for (const [t, col] of lines) for (const l of wrap(t, w - 30 - (bw ? bw + 8 : 0))) L.push([l, col]);
  const BP = h.thumb ? Math.max(24, h.thumb()) : 24, need = list.length ? list.length*BP : 0,      /* (BP: buttons a thumb's tap apart, iq-m5-215) */ ch = Math.max(need, L.length*10 + 6 + (o.bar != null ? 7 : 0));
  return {h: ch + 4, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 2, w - 16, ch);
    L.forEach(([l, col], i) => T(g, l, x + 14, by + 1 + i*10, col));
    if (o.bar != null) bar(g, x + 14, by + L.length*10 + 3, w - 30 - (bw ? bw + 8 : 0), o.bar, o.barCol);
    if (o.tap) h.hits.push({x: x + 8, y: by - 2, w: w - 16 - (bw ? bw + 10 : 0), h: ch, fn: o.tap, tip: o.tip || null}); else if (o.tip) h.tipHit(x + 8, by - 2, w - 16 - (bw ? bw + 10 : 0), ch, o.tip);
    const y0 = by + Math.max(0, Math.round((ch - need)/2));
    list.forEach(([label, fn, col], i) => { btn(h, g, x + w - 14 - bw, y0 + i*BP + Math.round((BP - 24)/2), bw, label, spendAsk(h, label, fn, col, lines, o.back), col); const z = h.hits[h.hits.length - 1]; if (z && z.h < BP - 2){ z.y = y0 + i*BP + 1; z.h = BP - 2; } }); }};
}
/* (iq-m5-406, the user: "any important changes always request") a button that spends the guild's gold for good (BUY,
   BUILD, FOUND and the rest) asks first, the card's own lines saying what and for how much; a greyed one (it cannot be
   done now) says why at once as it always did, and every other button (ANSWER, SEE IT, TEND...) never asks */
export const SPEND = new Set(['BUY', 'BUILD', 'MOVE', 'FOUND', 'ENDOW', 'FUND', 'GRANT', 'HIRE', 'TAKE', 'HOST', 'ORDER', 'RAISE', 'RAISE IT', 'REBUILD', 'STUDY', 'SURVEY', 'PAVE', 'BRIDGE', 'INN', 'GIFT', 'BALL', 'DOWRY', 'SMALL', 'LARGE', 'HOLD THE RITE']);
export function spendAsk(h, label, fn, col, lines, back){
  if (!fn || !SPEND.has(label) || col === FAINT) return fn;
  return () => askFirst(h, {title: 'Spend the gold on this?', lines: [...lines.map(([t]) => t).filter(Boolean), back || 'The gold is spent and is not given back.'], yes: label, act: fn}); }
export const hourNow = G => G.realm.lastHour != null ? G.realm.lastHour : Math.floor((G.clock || 0)/HOUR);
export const daysLeft = (G, until) => Math.max(0, (until - hourNow(G))/24);
export const dayWord = d => d < 1 ? 'less than a day' : `${Math.ceil(d)} day${Math.ceil(d) === 1 ? '' : 's'}`;
/* a sim call from a button: its refusal said, else saved and a line of thanks */
export const act = (h, fn, ok) => () => { const why = fn(); if (why) say(h, why); else { save(h); say(h, typeof ok === 'function' ? ok() : ok); } };
/* a line saying an item waits for a rank */
export const locked = (h, g, x, w, rank) => h.tb(g, `Opens at rank ${rank}.`, x + 10, w - 20, FAINT, 4);
