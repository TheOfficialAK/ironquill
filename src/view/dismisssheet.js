/* DISMISS on a hero's own page and the card that confirms it (iq-m5-280; the user, 13 Nov). The button at the foot of
   HEROES › the hero, greyed with a plain line saying why while the hero cannot be let go (sim/dismiss.js dismissWhy);
   tapped, a card over the page says what happens and is confirmed only by holding its button for two seconds, as NEW
   GAME is on the start page (the hold itself: hud.holdDown, holdUp, holdTick, driven from main.js press and tap). The
   founders' pages have no button: they never leave. View only: the guild changes only in dismissHero. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { dismissWhy, dismissWords, dismissHero, DISMISS, partyOf, partyOutWhy, partyOutWords, removeFromParty } from '../sim/dismiss.js';
import { askFirst } from './askfirst.js';
import { isFounder } from '../sim/company.js';

const CREAM = '#e6e8ec', DIM = '#a8adb8', FAINT = '#707684', GOLD = '#f2c55e', AMBER = '#ffb070', RED = '#ff9a8a';
const first = n => String(n).split(' ')[0];

/* REMOVE FROM PARTY (the owner, 15 Dec: "i can't remove the hero from party? only dismiss from guild?"): above DISMISS,
   with its own rule between them and the button in gold, not DISMISS's red. The line says which party they are in, and
   when it cannot be done now, why; the tap asks first (view/askfirst.js) and runs sim/dismiss.js removeFromParty. A hero
   in no party and a founder have no button (the founders ride with the Company for good) */
export function partyBlocks(h, g, x, w, n){
  const G = h.guild, P = partyOf(G, n); if (!P || (P.k === 'company' && isFounder(G, n))) return [];
  const why = partyOutWhy(G, n), BH = Math.max(24, h.thumb ? h.thumb() : 24), lab = 'REMOVE FROM PARTY';
  const where = P.k === 'company' ? `In ${P.word}.` : `In ${P.word}${P.q.trip ? ', out on a contract' : ''}.`;
  const L = wrap(why ? `${where} Not now: ${first(n)} ${why}.` : `${where} Out of the party, ${first(n)} stays in the guild.`, w - 20);
  return [{h: 6, draw: by => { g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 2, w - 20, 1); }},
    {h: L.length*10 + BH + 6, draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + i*10, why ? AMBER : DIM)); h.tipHit(x + 8, by - 2, w - 16, L.length*10 + 2, why ? 'partyOutNo' : 'partyOut');
      const bw = Math.min(w - 20, Math.max(160, textWidth(lab) + 16)), bx = Math.round(x + w/2 - bw/2), yy = by + L.length*10 + 4, oy = yy + Math.round((BH - 20)/2);
      nine(g, 'plate', bx, oy, bw, 20, 4); T(g, lab, bx + bw/2, oy + 7, why ? FAINT : GOLD, 'center');
      h.hits.push({x: bx, y: yy, w: bw, h: BH, tip: why ? 'partyOutNo' : 'partyOut', fn: () => { if (why){ h.note = {text: `Not now: ${first(n)} ${why}.`, t: 0}; return; }
        askFirst(h, {title: `Take ${n} out of ${P.k === 'company' ? 'the Company' : P.word}?`, lines: partyOutWords(G, n), yes: 'REMOVE', act: () => {
          const r = removeFromParty(G, n); h.note = {text: r.ok ? r.said : r.why, t: 0}; if (r.ok) h.onGuild && h.onGuild(); }}); }}); }}]; }

/* the hero page's blocks: a line when it cannot be done now, and the button */
export function dismissBlocks(h, g, x, w, n){
  const G = h.guild; if (!G.heroes[n] || isFounder(G, n)) return [];
  const why = dismissWhy(G, n), BH = Math.max(24, h.thumb ? h.thumb() : 24), L = why ? wrap(`Not now: ${first(n)} ${why}.`, w - 20) : wrap(`${first(n)} may be let go from the guild for good.`, w - 20);
  return [{h: 6, draw: by => { g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 2, w - 20, 1); }},
    {h: L.length*10 + BH + 6, draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + i*10, why ? AMBER : FAINT)); h.tipHit(x + 8, by - 2, w - 16, L.length*10 + 2, why ? 'dismissNo' : 'dismiss');
      const bw = Math.min(w - 20, 160), bx = Math.round(x + w/2 - bw/2), yy = by + L.length*10 + 4, oy = yy + Math.round((BH - 20)/2);
      nine(g, 'plate', bx, oy, bw, 20, 4); T(g, 'DISMISS', bx + bw/2, oy + 7, why ? FAINT : RED, 'center');
      h.hits.push({x: bx, y: yy, w: bw, h: BH, tip: why ? 'dismissNo' : 'dismiss', fn: () => { if (why){ h.note = {text: `Not now: ${first(n)} ${why}.`, t: 0}; return; } h.modal.pop = {k: 'dismiss'}; }}); }}]; }

/* the card that confirms it, over the hero page: what happens, the hold, and CANCEL */
export function dismissPop(h, g, m, hh, n, x, y, w, ht){
  const G = h.guild, W = dismissWords(G, n), why = dismissWhy(G, n); if (!W || why){ m.pop = null; if (why) h.note = {text: `Not now: ${first(n)} ${why}.`, t: 0}; return; }
  const pw = w - 24, px = x + 12, iw = pw - 16, rows = [], BH = Math.max(24, h.thumb ? h.thumb() : 24), key = 'dismiss:' + n;
  for (const l of wrap(W.title, iw)) rows.push([l, GOLD]); rows.push(['', DIM]);
  W.lines.forEach((t, i) => { for (const l of wrap(t, iw)) rows.push([l, i === 0 ? CREAM : DIM]); });
  const ph = rows.length*10 + 14 + 2*BH + 8, py = Math.max(y + 16, y + ht - ph - 14);
  g.fillStyle = 'rgba(8,9,11,.6)'; g.fillRect(x + 2, y + 12, w - 4, ht - 14);
  { const A = globalThis.__IQ_AUDIT; if (A){ const inside = t => t && t.x != null && t.x + (t.w || 0) > x && t.x < x + w && t.y + (t.h || 10) > y + 12 && t.y < y + ht;      // the page under the card is covered (the UI audit)
      for (const k of ['texts', 'boxes', 'fills']) if (A[k]) for (let i = A[k].length - 1; i >= 0; i--) if (inside(A[k][i])) A[k].splice(i, 1); } }
  nine(g, 'slate', px, py, pw, ph, 4); rows.forEach(([l, col], i) => { if (l) T(g, l, px + 8, py + 7 + i*10, col); });
  const H = [], f = h.holdFrac ? h.holdFrac(key) : 0, label = W.hold;
  // the hold button: dark until held, warming and filling with gold along its foot over the two seconds
  { const bx = px + 8, bw = pw - 16, by = py + rows.length*10 + 10, bh = Math.max(22, BH - 6), oy = by + Math.round((BH - bh)/2);
    g.fillStyle = '#2a1e10'; g.fillRect(bx - 1, oy - 1, bw + 2, bh + 2); g.fillStyle = f > 0 ? (f >= 1 ? '#a87a24' : '#6e4c14') : '#3e2c14'; g.fillRect(bx, oy, bw, bh); g.fillStyle = f > 0 ? (f >= 1 ? '#d8a83a' : '#8a6420') : '#4e3a1c'; g.fillRect(bx + 1, oy + 1, bw - 2, 8);
    const fw = Math.round((bw - 4)*f); g.fillStyle = '#1e160a'; g.fillRect(bx + 2, oy + bh - 4, bw - 4, 3); if (fw > 0){ g.fillStyle = '#f2d266'; g.fillRect(bx + 2, oy + bh - 4, fw, 2); g.fillStyle = '#d8a83a'; g.fillRect(bx + 2, oy + bh - 2, fw, 1); }
    T(g, fit(label, bw - 8), bx + bw/2, oy + Math.round(bh/2) - 4, f > .5 ? '#fffbe0' : CREAM, 'center');
    H.push({x: bx, y: by, w: bw, h: BH, holdKey: key, secs: DISMISS.hold, tip: 'dismiss',
      hold: () => { let why = null; const ok = h.withUndo(`${n} has left the guild.`, () => { const r = dismissHero(G, n); if (!r.ok) why = r.why; return r.ok; });      /* (UNDO a few seconds, iq-m5-324a) */
        m.pop = null; if (ok) h.onGuild && h.onGuild(); else h.note = {text: why, t: 0}; },
      fn: () => { h.note = {text: `Keep a finger on ${label} for two seconds to let ${first(n)} go.`, t: 0}; }}); }
  { const bx = px + 8, bw = pw - 16, by = py + rows.length*10 + 14 + BH, oy = by + Math.round((BH - 20)/2);
    nine(g, 'plate', bx, oy, bw, 20, 4); T(g, 'CANCEL', bx + bw/2, oy + 7, DIM, 'center'); H.push({x: bx, y: by, w: bw, h: BH, fn: () => { m.pop = null; }}); }
  H.push({x: px, y: py, w: pw, h: ph, fn: () => {}}, {x, y, w, h: ht, fn: () => { m.pop = null; }});
  h.hits.unshift(...H);
}
