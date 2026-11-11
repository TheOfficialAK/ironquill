/* Collections as sheets (iq-m5-191, the design signed off 8 Nov: 7A one COLLECTIONS tile opening the five books, 8A the
   boons under one cap, 9A the Book of Deeds shows what is done and a hint or two, never how many remain).
     collectionsSheet  the five books (each a plate that opens it; the Armourer's Roll only once it is open), then the
                       books' boons together under their one cap;
     deedsSheet        the Book of Deeds, chapter by chapter: the deeds done with their day, a hint or two of what may come,
                       the chapter's boon (whole, or what it will give);
     fameSheet         the Hall of Fame: the guild's first clears and deepest dungeon, the longest served, then each hero's
                       record (contracts, masters slain, honours, scars, days served).
   Paged with the arrows (pagedBlocks), never scrolled. Draws only; nothing here changes the guild. */
import { onDay } from '../sim/calendar.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { openBooks, boonSummary, BOON_KINDS, COLL_CAP } from '../sim/collections.js';
import { CHAPTERS, chapterOpen, chapterPage, boonWords, fixDeeds } from '../sim/deeds.js';
import { fixFame, heroRecords, longestServed } from '../sim/fame.js';
import { className } from '../sim/classes.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a';
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
const head = (h, g, x, label, tip, col) => ({h: 13, draw: by => h.tipT(g, label, x, by + 1, col || GOLD, 'left', tip)});
const pct = v => `+${Math.round(v*100)}%`;

export function collectionsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, B = [];
  panel(g, x, y, w, ht, 'COLLECTIONS'); closeBtn();
  B.push(h.tb(g, 'The guild\'s books: what it has met, found and done. Each fills by itself as the guild works, and each gives a small boon that lasts.', x + 10, w - 20, FAINT, 6, 'collections'));
  for (const [k, name, line, tip] of openBooks(G)){ const ll = wrap(line, w - 32), bh = 14 + ll.length*10;
    B.push({h: bh + 4, draw: by => { nine(g, 'plate', x + 10, by, w - 20, bh, 4); T(g, name, x + 16, by + 4, GOLD); ll.forEach((l, i) => T(g, l, x + 16, by + 14 + i*10, DIM));
      h.hits.push({x: x + 10, y: by, w: w - 20, h: bh, fn: () => h.open({k, prev: m}), tip}); }}); }
  B.push({h: 4, draw: () => {}}); B.push(head(h, g, x + 10, 'THE BOONS TOGETHER', 'collCap'));
  for (const S of boonSummary(G)){ const word = BOON_KINDS[S.kind], line = S.v ? `${pct(S.v)} ${word}${S.capped ? ' (at the cap)' : ''}.` : `Nothing yet: ${word}.`;
    B.push(h.tb(g, line.replace(/^./, c => c.toUpperCase()), x + 14, w - 24, S.v ? GREEN : FAINT, 2, 'collCap')); }
  B.push(h.tb(g, `Every book together gives at most ${pct(COLL_CAP)} of each, and never experience or renown. The Bestiary's edge against each family is its own.`, x + 10, w - 20, FAINT, 4, 'collCap'));
  h.pagedBlocks(g, 'collections', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

export function deedsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, B = []; fixDeeds(G);
  panel(g, x, y, w, ht, 'THE BOOK OF DEEDS'); closeBtn();
  B.push(h.tb(g, 'What the guild has done, chapter by chapter, and a hint of what may come. A whole chapter gives a boon for good.', x + 10, w - 20, FAINT, 6, 'deeds'));
  for (const c of CHAPTERS){ if (!chapterOpen(c)) continue; const P = chapterPage(G, c.k);
    B.push(head(h, g, x + 10, c.name.toUpperCase(), 'deedch:' + c.k, P.whole ? GOLD : CREAM));
    for (const {d, day} of P.done){ const L = wrap(d.name, w - 34 - textWidth('00 Deepwinter')), dt = onDay(day, G);
      B.push({h: L.length*10 + 2, draw: by => { g.fillStyle = GOLD; g.fillRect(x + 14, by + 3, 3, 3); L.forEach((l, i) => T(g, l, x + 22, by + i*10, CREAM)); T(g, dt, x + w - 10, by, FAINT, 'right'); h.tipHit(x + 10, by - 2, w - 20, L.length*10 + 2, 'deed:' + d.id); }}); }
    for (const t of P.hints) B.push(h.tb(g, t, x + 22, w - 32, DIM, 2, 'deedHint'));
    const bw = boonWords(c.boon); B.push(h.tb(g, P.whole ? `Whole: ${bw}` : `When whole: ${bw.replace(/^./, s => s.toLowerCase())}`, x + 14, w - 24, P.whole ? GREEN : FAINT, 6, 'deedch:' + c.k)); }
  h.pagedBlocks(g, 'deeds', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

export function fameSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, F = fixFame(G), B = [];
  panel(g, x, y, w, ht, 'THE HALL OF FAME'); closeBtn();
  B.push(h.tb(g, 'The guild\'s records and its heroes\'. The honours hang on the great hall\'s walls.', x + 10, w - 20, FAINT, 6, 'fame'));
  B.push(head(h, g, x + 10, 'THE GUILD\'S FIRST CLEARS', 'fameFirst'));
  const gr = Object.keys(F.firsts || {}).map(Number).sort((a, b) => a - b);
  if (!gr.length) B.push(h.tb(g, 'No master slain yet.', x + 14, w - 24, FAINT, 2, 'fameFirst'));
  for (const n of gr){ const q = F.firsts[n]; B.push(h.tb(g, `Grade ${ROMAN[n]}: ${q.name}, ${onDay(q.day, G)}${q.by ? `, by ${q.by}` : ''}.`, x + 14, w - 24, CREAM, 2, 'fameFirst')); }
  B.push({h: 4, draw: () => {}}); B.push(head(h, g, x + 10, 'THE DEEPEST DUNGEON', 'fameDeep'));
  B.push(h.tb(g, F.deep ? `Floor ${F.deep.floors}, at ${F.deep.name}, ${onDay(F.deep.day, G)}.` : 'Not yet below the first floor.', x + 14, w - 24, F.deep ? CREAM : FAINT, 6, 'fameDeep'));
  const L = longestServed(G); if (L){ B.push(head(h, g, x + 10, 'THE LONGEST SERVED', 'fameHero')); B.push(h.tb(g, `${L.full}, ${L.served} days with the guild.`, x + 14, w - 24, CREAM, 6, 'fameHero')); }
  B.push(head(h, g, x + 10, 'THE HEROES', 'fameHero'));
  if ((F.from || 1) > 1) B.push(h.tb(g, `Contracts and masters counted since ${onDay(F.from, G)}.`, x + 14, w - 24, FAINT, 4, 'fameFrom'));
  for (const r of heroRecords(G)){ const lines = [[`${r.full}`, GOLD], [`${className(r.cls)}, level ${r.lv}. ${r.c} contract${r.c === 1 ? '' : 's'}, ${r.m} master${r.m === 1 ? '' : 's'} slain, ${r.served} day${r.served === 1 ? '' : 's'} served.`, CREAM]];
    if (r.honours.length) lines.push([`Honours: ${r.honours.join('; ')}.`, GREEN]); if (r.scars.length) lines.push([`Scars: ${r.scars.join(', ')}.`, DIM]);
    const W = lines.map(([t, c]) => [wrap(t, w - 28), c]), hh = W.reduce((a, [l]) => a + l.length*10, 0);
    B.push({h: hh + 6, draw: by => { let yy = by; for (const [l, c] of W) for (const s of l){ T(g, s, x + 14, yy, c); yy += 10; } h.tipHit(x + 10, by - 2, w - 20, hh + 2, 'fameHero'); }}); }
  h.pagedBlocks(g, 'fame', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
