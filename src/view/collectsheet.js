/* Collections as sheets (iq-m5-191, the design signed off 8 Nov: 7A one COLLECTIONS tile opening the five books, 8A the
   boons under one cap, 9A the Book of Deeds shows what is done and a hint or two, never how many remain).
     collectionsSheet  the five books (each a plate that opens it; the Armourer's Roll only once it is open), then the
                       books' boons together under their one cap;
     deedsSheet        the Book of Deeds, chapter by chapter: the deeds done with their day, a hint or two of what may come,
                       the chapter's boon (whole, or what it will give);
     tomesSheet        TOMES AND DEEDS (iq-m5-312): the mastery tomes, each calling's deeds of legend, the rite;
     fameSheet         the Hall of Fame: the guild's first clears and deepest dungeon, the longest served, then each hero's
                       record (contracts, masters slain, honours, titles, scars, days served); the season's title and who holds each title.
   Paged with the arrows (pagedBlocks), never scrolled. Draws only; nothing here changes the guild. */
import { sheetHead } from './ironhead.js';
import { onDay } from '../sim/calendar.js';
import { DAY } from '../sim/hall.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { openBooks, boonSummary, BOON_KINDS, COLL_CAP } from '../sim/collections.js';
import { CHAPTERS, chapterOpen, chapterPage, boonWords, fixDeeds } from '../sim/deeds.js';
import { fixFame, heroRecords, longestServed, fame6, fameRifts } from '../sim/fame.js';
import { className } from '../sim/classes.js';
import { fixAnnals } from '../sim/annals.js';      // the Guild's Annals (iq-m5-266)
import { bookLines } from '../sim/tomebook.js';      // TOMES AND DEEDS (iq-m5-312)
import { GUILD_NAME } from '../sim/guildname.js';
import { siteById } from '../sim/realm.js';
import { siteKindOf } from '../sim/puzzles.js';
import { siteSprite } from './realmart.js';
import { cloth } from './bannerart.js';
import { guildCols, heraldryOf } from '../sim/livery.js';
import { heroPortrait } from './portrait.js';
import { heroLayers } from './world.js';
import { seasonHeld, SEASON_TITLE, titleHolders, titlesOf } from '../sim/fametitles.js'; import { holderSeen } from '../sim/tourneyseen.js';      /* (as seen: a final not yet played before the crowd not yet won, 15 Dec) */      // titles heroes wear into fights (the menu merges, 15 Dec)

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff8a7a';
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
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
  B.push(h.tb(g, F.deep ? `Depth ${F.deep.floors}, at ${F.deep.name}, ${onDay(F.deep.day, G)}.` : 'Not yet below the first depth.', x + 14, w - 24, F.deep ? CREAM : FAINT, 6, 'fameDeep'));
  if ((F.beasts || []).length){ B.push(head(h, g, x + 10, 'GREAT BEASTS BROUGHT DOWN', 'beastPrize'));      // (iq-m5-277, sim/beasts.js)
    for (const q of F.beasts.slice(-6)) B.push(h.tb(g, `${q.name.replace(/^./, c => c.toUpperCase())}${q.near ? `, near ${q.near}` : ''}, ${onDay(q.day, G)}${(q.by || []).length ? `: ${q.by.join(', ')}` : ''}.`, x + 14, w - 24, CREAM, 2, 'beastPrize'));
    B.push({h: 4, draw: () => {}}); }
  if ((F.ranks || []).length){ B.push(head(h, g, x + 10, 'THE COMPANY\'S PLACES IN GREAT FIGHTS', 'beastRank'));      // (iq-m5-289, sim/beasts.js rankPrize)
    const nth = i => ['first', 'second', 'third', 'fourth', 'fifth'][i - 1] || `${i}th`;
    for (const q of F.ranks.slice(-6)) B.push(h.tb(g, `${q.what.replace(/^./, c => c.toUpperCase())}, ${onDay(q.day, G)}: ${q.places.length ? q.places.map(([n, i]) => `${n} ${nth(i)}`).join(', ') : 'none of ours in the top five'}${q.heal ? `; best healer ${q.heal}` : ''}${q.prize ? `; the prize to ${q.prize}` : ''}.`, x + 14, w - 24, CREAM, 2, 'beastRank'));
    B.push({h: 4, draw: () => {}}); }
  { const M = fame6(G), times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;      // M6 as built (CG1): beasts by kind, rival halls raided, joint runs
    if (M.kinds.length){ B.push(head(h, g, x + 10, 'GREAT BEASTS BY KIND', 'fameKinds'));
      for (const q of M.kinds) B.push(h.tb(g, `${q.name.replace(/^./, c => c.toUpperCase())} (${q.tierName}): brought down ${times(q.n)}, first ${onDay(q.first, G)}.`, x + 14, w - 24, CREAM, 2, 'fameKinds'));
      if (M.phoenix) B.push(h.tb(g, M.phoenix, x + 14, w - 24, GOLD, 2, 'phoenix'));      // the phoenix's falls and risings (iq-m5-337e)
      B.push({h: 4, draw: () => {}}); }
    { const Fw = G.fame && G.fame.wound, Dw = (G.realm && G.realm.wound) || null; if (Fw != null || (Dw && Dw.deepest)){ B.push(head(h, g, x + 10, 'THE WOUND IN THE SHATTER', 'fameWound'));      /* (M6.11b) */
      B.push(h.tb(g, Fw != null ? `The bottom reached ${onDay(Fw, G)}, the Star Below met.` : `Deepest so far: depth ${Dw.deepest}.`, x + 14, w - 24, CREAM, 2, 'fameWound')); } }
    if (M.halls.length){ B.push(head(h, g, x + 10, 'RIVAL HALLS RAIDED', 'fameHalls'));
      for (const q of M.halls) B.push(h.tb(g, `${q.name}: raided ${times(q.n)}, first ${onDay(q.first, G)}.`, x + 14, w - 24, CREAM, 2, 'fameHalls'));
      B.push({h: 4, draw: () => {}}); }
    if (M.joint && M.joint.n){ const J = M.joint; B.push(head(h, g, x + 10, 'JOINT RUNS', 'fameJoint'));
      B.push(h.tb(g, `${J.n === 1 ? 'One dungeon' : `${J.n} dungeons`} worked beside another guild, ${J.won === J.n ? (J.n === 1 ? 'and cleared' : 'every one cleared') : `${J.won} cleared`}; the first ${onDay(J.first, G)}${J.last && J.last.site ? `, the last at ${J.last.site}` : ''}.`, x + 14, w - 24, CREAM, 6, 'fameJoint')); } }
  { const X = fameRifts(G), ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];      // the Hollow Rifts (CG2)
    if (X){ B.push(head(h, g, x + 10, 'THE HOLLOW RIFTS', 'fameRifts'));
      B.push(h.tb(g, `${X.n === 1 ? 'One Rift' : `${X.n} Rifts`} closed${X.hard ? `, ${X.hard === 1 ? 'one' : X.hard} of the hardest kind` : ''}; the first ${onDay(X.first, G)}.`, x + 14, w - 24, CREAM, 2, 'fameRifts'));
      if (X.best) B.push(h.tb(g, `The hardest closed: ${X.best.site}, Grade ${ROM[X.best.grade] || X.best.grade}, ${X.best.n === 1 ? 'one condition' : `${X.best.n} conditions`}${X.best.hard ? ', the hardest kind' : ''}, ${onDay(X.best.day, G)}.`, x + 14, w - 24, CREAM, 6, 'fameRifts')); } }
  { const Fn = G.realm && G.realm.finale; if (Fn && Fn.snap){ B.push(head(h, g, x + 10, 'THE UNENDING', 'unending'));      // the finale, watched again as it was that day (R10, FN-U1)
    B.push(h.tbGo(g, `Every mark of the end game met ${onDay(Fn.snap.day, G)}; the Unending rose at the Ashgate.`, x + 14, w - 24, CREAM, 6, 'WATCH AGAIN', () => h.onFinale && h.onFinale(), null, 'unending')); }
    const Lw = G.realm && G.realm.ashfall && G.realm.ashfall.last; if (Lw && Lw.won && Lw.climax){ B.push(h.tbGo(g, `The Ashfall War, won ${onDay(Lw.day, G)} before the walls of Highmoor.`, x + 14, w - 24, CREAM, 6, 'WATCH THE WAR', () => h.onWarAgain && h.onWarAgain(), null, 'ashfall')); } }
  { const S = seasonHeld(G, true), held = holderSeen(G);      // the season's title and the titles the records unlock (sim/fametitles.js, the menu merges of 15 Dec)
    B.push(head(h, g, x + 10, 'THE SEASON\'S TITLE', 'seasonTitle'));
    B.push(h.tb(g, S ? `The «G» holds it${S.day ? ` since ${onDay(S.day, G)}` : ''}: ${S.names.length ? S.names.join(', ') + ' fight as' : 'its four fight as'} ${SEASON_TITLE.form} (${SEASON_TITLE.says}), and towns warm to the guild ${Math.round(SEASON_TITLE.standing*100)}% quicker, until the next tourney is decided.`
      : held ? 'Another guild holds it this season. Win the next Guild Tourney to take it.' : 'Nobody holds it yet. Win the Guild Tourney to hold it for a season.', x + 14, w - 24, S ? GOLD : FAINT, 6, 'seasonTitle'));
    B.push(head(h, g, x + 10, 'TITLES', 'heroTitle'));
    for (const {t, names} of titleHolders(G, true)) if (t.k !== 'champion') B.push(h.tb(g, `${t.name} (${t.need}; ${t.says}): ${names.length ? names.join(', ') : 'nobody yet'}.`, x + 14, w - 24, names.length ? CREAM : FAINT, 2, 'heroTitle'));
    B.push({h: 4, draw: () => {}}); }
  const L = longestServed(G); if (L){ B.push(head(h, g, x + 10, 'THE LONGEST SERVED', 'fameHero')); B.push(h.tb(g, `${L.full}, ${L.served} days with the guild.`, x + 14, w - 24, CREAM, 6, 'fameHero')); }
  B.push(head(h, g, x + 10, 'THE HEROES', 'fameHero'));
  if ((F.from || 1) > 1) B.push(h.tb(g, `Contracts and masters counted since ${onDay(F.from, G)}.`, x + 14, w - 24, FAINT, 4, 'fameFrom'));
  for (const r of heroRecords(G)){ const lines = [[`${r.full}`, GOLD], [`${className(r.cls)}, level ${r.lv}. ${r.c} contract${r.c === 1 ? '' : 's'}, ${r.m} master${r.m === 1 ? '' : 's'} slain, ${r.served} day${r.served === 1 ? '' : 's'} served.`, CREAM]];
    if (r.honours.length) lines.push([`Honours: ${r.honours.join('; ')}.`, GREEN]); { const TL = titlesOf(G, r.name, true); if (TL.length) lines.push([`Titles: ${TL.map(t => `${t.name}, ${t.says}`).join('; ')}.`, GOLD]); } if (r.scars.length) lines.push([`Scars: ${r.scars.join(', ')}.`, DIM]);
    const W = lines.map(([t, c]) => [wrap(t, w - 28), c]), hh = W.reduce((a, [l]) => a + l.length*10, 0);
    B.push({h: hh + 6, draw: by => { let yy = by; for (const [l, c] of W) for (const s of l){ T(g, s, x + 14, yy, c); yy += 10; } h.tipHit(x + 10, by - 2, w - 20, hh + 2, 'fameHero'); }}); }
  h.pagedBlocks(g, 'fame', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* the Guild's Annals (iq-m5-266): a page a month, newest first, each month starting a page of its own (b.brk) turned by
   the arrows; its picture the guild's banner, the place of the month's great fight and the faces of those it was about */
const strHash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h*31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
function annalsPicture(h, g, G, x, w, P){ const ph = 44;
  return {h: ph + 6, draw: by => { nine(g, 'plate', x + 10, by, w - 20, ph, 4);
    try { const cv = cloth(heraldryOf(G), guildCols(G), 15, 18, 'hang'); g.imageSmoothingEnabled = false; g.drawImage(cv, x + 16, by + 4, 30, 36); } catch (e) {}
    const st = P.pics && P.pics.site && siteById(P.pics.site);
    if (st){ try { const sp = siteSprite(siteKindOf(st), false, strHash(st.id) % 7, {grade: st.grade, cleared: true, terrain: st.terrain}), sw = Math.min(sp.w, 70), sh = Math.min(sp.h, ph - 4), sx = Math.round(x + 54 + (70 - sw)/2);
      g.drawImage(sp.c, 0, Math.max(0, sp.h - sh), sw, sh, sx, by + 2 + (ph - 4 - sh), sw, sh); } catch (e) {} }
    const faces = ((P.pics && P.pics.heroes) || []).filter(n => G.heroes[n]).slice(0, 3);
    faces.forEach((n, i) => { const hh = Object.assign({name: n}, G.heroes[n]); try { heroPortrait(g, hh, heroLayers(hh), x + w - 16 - (faces.length - i)*34, by + 4, 1, {expr: 'neutral'}); } catch (e) {} });
    h.tipHit(x + 10, by, w - 20, ph, P.recon ? 'annalsRecon' : 'annalsPage'); }}; }
/* (iq-m5-272: the blocks of every kept page were laid out, every line wrapped, on every draw, twice a frame with the
   sheet's measuring; now built once and kept while nothing they show can have changed: the same annals, the same pages
   and lines, the same guild name, the same place on the screen, the same canvas. The output is the same blocks) */
const ANNALS_KEEP = new WeakMap();
const annalsSig = (A, x, w) => { const P = A.pages || []; let n = 0; for (const p of P) n += ((p && p.lines) || []).length;
  return `${P.length}|${n}|${x}|${w}|${GUILD_NAME.v}`; };
function annalsBlocks(h, g, G, A, x, w){
  const sig = annalsSig(A, x, w), K = ANNALS_KEEP.get(g); if (K && K.A === A && K.G === G && K.h === h && K.pages === A.pages && K.first === A.pages[0] && K.last === A.pages[A.pages.length - 1] && K.sig === sig) return K.B;
  const B = [], pages = (A.pages || []).slice().reverse();
  if (!pages.length) B.push(h.tb(g, 'The first page is written when this month ends. The Annals keep the guild\'s story, a page for every month.', x + 10, w - 20, FAINT, 6, 'annals'));
  pages.forEach((P, i) => {
    B.push(Object.assign({brk: i > 0}, head(h, g, x + 10, String(P.title || '').toUpperCase(), P.recon ? 'annalsRecon' : 'annalsPage')));
    if (P.recon) B.push(h.tb(g, 'Written afterwards, from the guild\'s records.', x + 14, w - 24, FAINT, 2, 'annalsRecon'));
    B.push(annalsPicture(h, g, G, x, w, P));
    for (const l of P.lines || []) B.push(h.tb(g, l, x + 14, w - 24, CREAM, 4, 'annalsPage')); });
  ANNALS_KEEP.set(g, {A, G, h, pages: A.pages, first: A.pages[0], last: A.pages[A.pages.length - 1], sig, B}); return B; }
/* TOMES AND DEEDS (iq-m5-312): the mastery tomes found and read, each calling's deeds of legend and the rite, as
   sim/tomebook.js bookLines reads them (a rare skill named only once learned, a hint for a deed not yet done, never a
   count); built once while the guild's day and heroes are the same, paged by the arrows, every line whole */
const TOMES_KEEP = new WeakMap();
const tomesSig = G => { let n = 0, l = 0; for (const h of Object.values(G.heroes || {})) if (h){ n++; l += (h.lv || 1) + Object.keys((h.rare && h.rare.deeds) || {}).length*1000 + Object.values((h.rare && h.rare.tomes) || {}).reduce((a, b) => a + b, 0)*7 + (h.rare && h.rare.rite ? 3 : 0); }
  return [Math.floor((G.clock || 0)/1800), n, l, (G.tomes || []).length, (G.tomeLog || []).length, ((G.relics || {}).shown || []).join(), Object.keys((G.bestiary || {}).done || {}).length, GUILD_NAME].join('|'); };
export function tomesSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild; panel(g, x, y, w, ht, 'TOMES AND DEEDS'); closeBtn();
  const sig = tomesSig(G), K = TOMES_KEEP.get(g); let L = K && K.G === G && K.sig === sig ? K.L : null;
  if (!L){ L = bookLines(G); TOMES_KEEP.set(g, {G, sig, L}); }
  const B = [];
  for (const b of L){
    if (b.k === 'head') B.push({h: 4, draw: () => {}}), B.push(head(h, g, x + 10, b.text, b.tip));
    else if (b.k === 'sub') B.push(head(h, g, x + 14, b.text, b.tip, CREAM));
    else if (b.k === 'note') B.push(h.tb(g, b.text, x + 10, w - 20, FAINT, 6, b.tip));
    else { const col = b.k === 'hint' ? DIM : CREAM, mark = b.k === 'line' ? (b.good ? GOLD : FAINT) : null, LL = wrap(b.text, w - 34);
      B.push({h: LL.length*10 + 3, draw: by => { if (mark){ g.fillStyle = mark; g.fillRect(x + 14, by + 3, 3, 3); } LL.forEach((l, i) => T(g, l, x + 22, by + i*10, col)); h.tipHit(x + 10, by - 2, w - 20, LL.length*10 + 2, b.tip); }}); } }
  h.pagedBlocks(g, 'tomes', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
/* FILM MOMENTS: the ones seen, newest first, each a plate that plays it again. Nothing here says there are others */
export function filmsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, B = [], AG = 'WATCH AGAIN', aw = textWidth(AG); panel(g, x, y, w, ht, 'FILM MOMENTS'); closeBtn();
  B.push(h.tb(g, 'The film moments the guild has seen. Tap one to watch it again.', x + 10, w - 20, FAINT, 6, 'filmsAgain'));
  for (const K of (((G.films || {}).kept) || []).slice().reverse()){ const LL = wrap(K.name || 'A dungeon', w - 44 - aw), bh = Math.max(h.thumb(), 18 + LL.length*10);
    B.push({h: bh + 4, draw: by => { nine(g, 'plate', x + 10, by, w - 20, bh, 4); const ty = by + ((bh - LL.length*10 - 10) >> 1); LL.forEach((l, i) => T(g, l, x + 16, ty + i*10, CREAM)); T(g, onDay(Math.floor(K.clock/DAY) + 1, G), x + 16, ty + LL.length*10, FAINT); T(g, AG, x + w - 16, by + ((bh - 8) >> 1), GOLD, 'right');
      h.hits.push({x: x + 10, y: by, w: w - 20, h: bh, fn: () => { const why = h.onFilmAgain ? h.onFilmAgain(K, m) : 'That one cannot be shown here.'; if (why) h.note = {text: why, t: 0}; }, tip: 'filmsAgain'}); }}); }
  h.pagedBlocks(g, 'films', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
export function annalsSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, A = fixAnnals(G);
  panel(g, x, y, w, ht, 'THE ANNALS'); closeBtn();
  const B = A ? annalsBlocks(h, g, G, A, x, w) : [h.tb(g, 'The first page is written when this month ends. The Annals keep the guild\'s story, a page for every month.', x + 10, w - 20, FAINT, 6, 'annals')];
  h.pagedBlocks(g, 'annals', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
