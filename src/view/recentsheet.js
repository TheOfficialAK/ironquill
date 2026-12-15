/* GUILD › RECENT (iq-m5-334z; the user, 25 Nov: "where can i see it again after i accidentally close it", "a recent place
   is good, for those that i may say no but want to tackle a bit later"): every card the game put before you and the notes
   worth reading again, in the shared menu pattern: the head (what can still be taken up), then STILL OPEN, ANSWERED,
   PASSED and NOTES, each a short row (what it was, when, what was answered and by whom, and why when it matters). A tap
   opens the entry (the bar's first tap puts it away): its words in full, and TAKE IT UP NOW while it is still open, which
   puts the card back as it stood (sim/recentstate.js takeUp) over the map, the hall or the town, or opens the quest's card
   or the request. Opened from the Guild screen and from the realm feed (its RECENT row).
   Drawn by the UI engine's rules: one page when it fits, else pages with arrows; every line in full. View only but for
   TAKE IT UP NOW. */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { recentList, RECENT_KINDS } from '../sim/recent.js';
import { recentGroups, recentHead, recentState, takeUp, answerLine } from '../sim/recentstate.js';
import { onDay } from '../sim/calendar.js';
import { headBox, stickTitles } from './mustersheet.js';

const CREAM = '#e6e8ec', DIM = '#a8adb8', FAINT = '#707684', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const GROUPS = [['open', 'STILL OPEN', 'recentOpen'], ['answered', 'ANSWERED', 'recentAnswered'], ['passed', 'PASSED', 'recentPassed'], ['notes', 'NOTES TO READ AGAIN', 'recentNote']];
const STATE_WORD = {open: 'STILL OPEN', answered: 'ANSWERED', passed: 'PASSED', note: 'A NOTE'};
/* a row's words: {name, right, sub, why, col} */
export function recentRow(G, e, S){
  const sub = S.group === 'note' ? 'A note: tap to read it again.' : answerLine(e) || '';
  return {name: e.title, right: onDay(e.day, G).toUpperCase(), sub, why: S.group === 'open' ? (S.wait ? `${S.why} Not just now: ${S.wait.charAt(0).toLowerCase() + S.wait.slice(1)}` : S.why) : S.why || '',
    col: S.group === 'open' ? 'ok' : S.group === 'passed' ? 'none' : 'read'}; }
/* where the card comes back: the scene under the sheets (the realm map, the hall or a town), else the realm map */
function toScene(h){ let b = h.modal; while (b && b.prev) b = b.prev; const d = b && b.back ? h.backOf(b) : null;
  if (d && ['realm', 'hallmap', 'town'].includes(d.k)) h.open(d); else h.open({k: 'realm'}); }

export function recentSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, B = [], RH = Math.max(h.thumb(0, 28), 20);
  panel(g, x, y, w, ht, 'TURNED DOWN OR MISSED');      /* (RECENT until the menu tree pass, 15 Dec: named for what it holds) */
  const sel = m.pop != null ? recentList(G).find(e => e.n === m.pop) : null; if (m.pop != null && !sel) m.pop = null;
  if (sel){ entryPage(h, g, x, y, w, ht, sel); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const HD = recentHead(G), GR = recentGroups(G), COL = {ok: GOLD, none: FAINT, read: CREAM}, BAR = {ok: GREEN, none: '#3a404c', read: '#5a5470'};
  { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, 'recent', true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, 'recent')}); }
  const head = (t, tip) => B.push({h: 16, title: true, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  const row = (r, go, tip) => { const rw = textWidth(r.right) + 10, NL = wrap(r.name, w - 34 - rw), SL = r.sub ? wrap(r.sub, w - 30) : [], WL = r.why ? wrap(r.why, w - 30) : [];
    const bh = Math.max(RH - 2, (NL.length + SL.length + WL.length)*10 + 5);
    B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = r.col === 'none' ? '#181b20' : '#252a32'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = BAR[r.col]; g.fillRect(x + 8, by, 3, bh);
      h.hits.push({x: x + 8, y: by, w: w - 16, h: bh, fn: go, tip}); h.tallLast(28);
      NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, r.col === 'none' ? DIM : CREAM)); T(g, r.right, x + w - 14, by + 3, COL[r.col], 'right');
      SL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + i)*10, FAINT)); WL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + SL.length + i)*10, r.col === 'ok' ? '#c8d8a0' : DIM)); }}); };
  if (!recentList(G).length) B.push(h.tb(g, 'A great beast to hunt, an epic journey, a quest turned down, another guild\'s request or a pact, the Steward\'s questions, how a road scene ended: each comes here once it has been answered or seen.', x + 10, w - 20, FAINT, 4, 'recent'));
  for (const [k, t, tip] of GROUPS){ const L = GR[k]; if (!L.length) continue; head(t, tip);
    for (const {e, S} of L) row(recentRow(G, e, S), () => { m.pop = e.n; }, tip); }
  h.pagedBlocks(g, 'recent', stickTitles(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* one entry: what it was in full, when, the answer, its state and why; TAKE IT UP NOW while it is open */
function entryPage(h, g, x, y, w, ht, e){
  const G = h.guild, S = recentState(G, e), B = [], save = () => { h.onGuild && h.onGuild(); };
  const kind = RECENT_KINDS[e.k], top = `${kind} · ${onDay(e.day, G).toUpperCase()}`;
  { const bh = headBox(h, g, x, 0, w, e.title, null, null, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, e.title, null, null)}); }
  B.push(h.tb(g, top, x + 10, w - 20, GOLD, 4, S.group === 'note' ? 'recentNote' : 'recent'));
  if (e.text) B.push(h.tb(g, e.text, x + 10, w - 20, CREAM, 6));
  const al = answerLine(e); if (al) B.push(h.tb(g, al, x + 10, w - 20, DIM, 4));
  const sw = `${STATE_WORD[S.group]}${S.why ? ': ' + S.why : ''}${S.group === 'open' && S.wait ? ` Not just now: ${S.wait.charAt(0).toLowerCase() + S.wait.slice(1)}` : ''}`;
  B.push(h.tb(g, sw, x + 10, w - 20, S.group === 'open' ? GREEN : S.group === 'passed' ? AMBER : FAINT, 6, {open: 'recentOpen', answered: 'recentAnswered', passed: 'recentPassed', note: 'recentNote'}[S.group]));
  const btn = (label, fn, col, tip) => B.push({h: Math.max(26, h.thumb(0) + 6), draw: by => { const bw = Math.min(w - 20, Math.max(150, textWidth(label) + 24)), bx = Math.round(x + w/2 - bw/2);
    h.button(g, bx, by, bw, label, null, col || GOLD); const b = h.hits[h.hits.length - 1]; b.fn = fn; b.tip = tip; h.tallLast(); }});
  if (S.group === 'open') btn('TAKE IT UP NOW', () => { const r = takeUp(G, e.n); h.note = {text: r.say, t: 0}; if (!r.ok) return; save(); h.modal.pop = null;
    if (r.open) h.open(Object.assign({}, r.open, {prev: h.modal})); else toScene(h); }, S.can ? GOLD : FAINT, 'recentTakeUp');
  if (e.k === 'ladder') btn('HANDBOOK', () => h.openHandbook('deeper'), DIM, 'recentNote');
  if (e.k === 'welcome') btn('HOW IT PLAYS', () => h.openHandbook('play'), DIM, 'recentNote');
  h.pagedBlocks(g, 'recentone', B, x, y + 12, w, y + ht - 8);
}

/* the realm feed's RECENT row (beside WATCH AGAIN): a thumb's tap, the count still open */
export function feedRecentRow(h, g, x, w){
  const G = h.guild, L = recentList(G); if (!L.length) return null; const n = recentGroups(G).open.length, TH = Math.max(20, h.thumb(0, 28));
  return {h: TH + 4, draw: by => { nine(g, 'plate', x + 6, by, w - 12, TH, 4); h.tipT(g, 'TURNED DOWN OR MISSED', x + 12, by + Math.round(TH/2) - 3, GOLD, 'left', 'recent');
    T(g, `${n ? n + ' STILL OPEN' : 'CARDS AND NOTES'}  ·  OPEN`, x + w - 12, by + Math.round(TH/2) - 3, CREAM, 'right');
    h.hits.push({x: x + 6, y: by, w: w - 12, h: TH, fn: () => h.open({k: 'recent', prev: h.modal}), tip: 'recent'}); }}; }
