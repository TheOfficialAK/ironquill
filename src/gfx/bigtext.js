/* Big text (433; the user, 25 Dec, of the item page on the phone: "the bolded text looks a touch weird"). It was typed in
   the browser's own Jersey at 20 px, where a pixel of that font is 1.07 of ours: strokes and the gaps between them fell on
   part pixels, and cut hard they came out thick or closed, letter by letter, worst in Safari ("line" near enough "fine").
   Every large line of the game is written here and nowhere else, from letters held as whole pixels, so it is the same in
   every browser: no fonts, no fillText, no text drawn under a scale (tools/police/bigtext433.mjs holds it).
   big: names, a call over a find, a dialog's heading: a bold face of its own, ten pixels tall, strokes two wide.
   doubled: the game's own small letters at a whole multiple (a sheet's name, a banner, the start page's buttons, a big hit).
   rimmed (441; the user, 27 Dec, of the line under the title on blue hills: "not legible"): letters with a dark edge all
   round, for words that stand over a painted scene with nothing behind them, bold or the game's own small ones.
   A line is painted once, its shadow and its face in one picture, and kept: one drawImage a frame. */
import { fillGuild } from '../sim/guildname.js';
import { DRAWN, glyphOf, wrap } from './font.js';
import { numMask, numTint } from './legible.js';
const R = s => s.split('|');
/* Jersey 10's letters (OFL) on their own grid, a character a pixel; row 0 the top of a capital, 10 the foot, then the tails */
const B = {
  '0':R('.####.|######|##..##|##..##|##..##|##..##|##..##|##..##|######|.####.'), '1':R('###|###|.##|.##|.##|.##|.##|.##|.##|.##'), 
  '2':R('.#####.|#######|##...##|....###|...###.|..###..|.###...|###....|#######|#######'), '3':R('.#####.|#######|##...##|.....##|..####.|..####.|.....##|##...##|#######|.#####.'), 
  '4':R('....##|...###|..####|.##.##|##..##|##..##|######|######|....##|....##'), '5':R('######|######|##....|##....|#####.|.#####|....##|##..##|######|.####.'), 
  '6':R('.#####.|#######|##...##|##.....|######.|#######|##...##|##...##|#######|.#####.'), '7':R('######|######|....##|....##|...###|..###.|..###.|..##..|..##..|..##..'), 
  '8':R('.#####.|#######|##...##|##...##|.#####.|#######|##...##|##...##|#######|.#####.'), '9':R('.#####.|#######|##...##|##...##|#######|.######|.....##|##...##|#######|.#####.'), 
  A:R('...#...|..###..|.#####.|###.###|##...##|##...##|#######|#######|##...##|##...##'), B:R('######.|#######|##...##|##...##|######.|#######|##...##|##...##|#######|######.'), 
  C:R('.#####.|#######|###..##|##.....|##.....|##.....|##.....|###..##|#######|.#####.'), D:R('######.|#######|##..###|##...##|##...##|##...##|##...##|##..###|#######|######.'), 
  E:R('######|######|##....|##....|#####.|#####.|##....|##....|######|######'), F:R('######|######|##....|##....|#####.|#####.|##....|##....|##....|##....'), 
  G:R('.#####.|#######|###..##|##.....|##.####|##.####|##...##|###..##|#######|.#####.'), H:R('##...##|##...##|##...##|##...##|#######|#######|##...##|##...##|##...##|##...##'), 
  I:R('##|##|##|##|##|##|##|##|##|##'), J:R('....##|....##|....##|....##|....##|....##|....##|##.###|######|.####.'), 
  K:R('##..##|##..##|##..##|##.##.|####..|#####.|##.###|##..##|##..##|##..##'), L:R('##...|##...|##...|##...|##...|##...|##...|##...|#####|#####'), 
  M:R('##.....##|###...###|####.####|#########|##.###.##|##..#..##|##.....##|##.....##|##.....##|##.....##'), 
  N:R('###...##|###...##|####..##|####..##|#####.##|##.##.##|##.#####|##..####|##..####|##...###'), O:R('.#####.|#######|###.###|##...##|##...##|##...##|##...##|###.###|#######|.#####.'), 
  P:R('######.|#######|##...##|##...##|##...##|#######|######.|##.....|##.....|##.....'), Q:R('.#####.|#######|###.###|##...##|##...##|##...##|##...##|###.###|#######|.####..|...####|....###'), 
  R:R('######.|#######|##...##|##...##|##...##|######.|#######|##...##|##...##|##...##'), S:R('.#####.|#######|##...##|##.....|######.|.######|.....##|##...##|#######|.#####.'), 
  T:R('######|######|..##..|..##..|..##..|..##..|..##..|..##..|..##..|..##..'), U:R('##...##|##...##|##...##|##...##|##...##|##...##|##...##|###.###|#######|.#####.'), 
  V:R('##...##|##...##|##...##|##...##|##...##|##...##|###.###|.#####.|..###..|...#...'), 
  W:R('##..##..##|##..##..##|##..##..##|##..##..##|##..##..##|##..##..##|##..##..##|##########|.###..###.|..#....#..'), 
  X:R('##...##|##...##|###.###|.#####.|..###..|.#####.|###.###|##...##|##...##|##...##'), Y:R('##....##|##....##|##....##|##....##|###..###|.######.|..####..|...##...|...##...|...##...'), 
  Z:R('########|########|.....###|....###.|...###..|..###...|.###....|###.....|########|########'), a:R('.......|.......|.#####.|#######|.....##|.######|#######|##...##|#######|.###.##'), 
  b:R('##.....|##.....|##.###.|#######|##...##|##...##|##...##|##...##|#######|######.'), c:R('.......|.......|.#####.|#######|##...##|##.....|##.....|##...##|#######|.#####.'), 
  d:R('.....##|.....##|.######|#######|##...##|##...##|##...##|##...##|#######|.###.##'), e:R('.......|.......|.#####.|#######|##...##|#######|#######|##.....|#######|.#####.'), 
  f:R('..###|.####|.##..|#####|#####|.##..|.##..|.##..|.##..|.##..'), g:R('.......|.......|.######|#######|##...##|##...##|##...##|#######|.###.##|.....##|#######|.#####.'), 
  h:R('##.....|##.....|##.###.|#######|##...##|##...##|##...##|##...##|##...##|##...##'), i:R('##|##|..|##|##|##|##|##|##|##'), j:R('.##|.##|...|.##|.##|.##|.##|.##|.##|.##|###|##.'), 
  k:R('##....|##....|##..##|##..##|##.##.|####..|##.##.|##..##|##..##|##..##'), l:R('##|##|##|##|##|##|##|##|##|##'), 
  m:R('..........|..........|##.##..##.|##########|##..##..##|##..##..##|##..##..##|##..##..##|##..##..##|##..##..##'), 
  n:R('.......|.......|##.###.|#######|##...##|##...##|##...##|##...##|##...##|##...##'), o:R('.......|.......|.#####.|#######|##...##|##...##|##...##|##...##|#######|.#####.'), 
  p:R('.......|.......|##.###.|#######|##...##|##...##|##...##|##...##|#######|######.|##.....|##.....'), 
  q:R('.......|.......|.######|#######|##...##|##...##|##...##|##...##|#######|.###.##|.....##|.....##'), r:R('......|......|##.##.|######|###.#.|##....|##....|##....|##....|##....'), 
  s:R('......|......|.####.|######|##....|#####.|.#####|....##|######|.####.'), t:R('..#..|.##..|.##..|#####|#####|.##..|.##..|.##..|.####|..###'), 
  u:R('.......|.......|##...##|##...##|##...##|##...##|##...##|##...##|#######|.###.##'), v:R('.......|.......|##...##|##...##|##...##|##...##|###.###|.#####.|..###..|...#...'), 
  w:R('..........|..........|##..##..##|##..##..##|##..##..##|##..##..##|##..##..##|###.##.###|.########.|..##..##..'), 
  x:R('.......|.......|##...##|###.###|.#####.|..###..|.#####.|###.###|##...##|##...##'), y:R('......|......|##..##|##..##|##..##|##..##|###.##|.#####|..###.|.###..|###...|##....'), 
  z:R('.......|.......|#######|#######|....###|...###.|..###..|.###...|#######|#######'), '.':R('..|..|..|..|..|..|..|..|##|##'), ',':R('..|..|..|..|..|..|..|..|##|##|.#|#.'), 
  ':':R('..|..|##|##|..|..|..|..|##|##'), ';':R('..|..|##|##|..|..|..|..|##|##|.#|#.'), '-':R('......|......|......|......|######|######'), 
  '–':R('.......|.......|.......|.......|#######|#######'), '+':R('......|......|..##..|..##..|######|######|..##..|..##..'), 
  '%':R('..#......#.|.###....##.|##.##..##..|.###..##...|..#..##....|....##..#..|...##..###.|..##..##.##|.##....###.|.#......#..'), 
  '/':R('...##|...##|...##|..##.|..##.|..##.|.##..|.##..|.##..|##...|##...|##...'), '(':R('..##|.##.|##..|##..|##..|##..|##..|##..|##..|##..|.##.|..##'), 
  ')':R('##..|.##.|..##|..##|..##|..##|..##|..##|..##|..##|.##.|##..'), '!':R('##|##|##|##|##|##|##|..|##|##'), '?':R('.####.|######|##..##|...###|..###.|..##..|..##..|......|..##..|..##..'), 
  '\'':R('##|##|##'), '’':R('##|##|.#|#.'), '"':R('##.##|##.##|##.##'), '·':R('..|..|..|..|##|##'), '×':R('.......|.......|.#...#.|###.###|.#####.|..###..|.#####.|###.###|.#...#.'), 
  '*':R('..#..|#.#.#|..#..|.#.#.'), '[':R('####|##..|##..|##..|##..|##..|##..|##..|##..|##..|####'), ']':R('####|..##|..##|..##|..##|..##|..##|..##|..##|..##|####'), 
  '=':R('......|......|......|######|######|......|######|######'), '<':R('........|.....###|...#####|.#####..|####....|###.....|####....|.#####..|...#####|.....###'), 
  '>':R('........|###.....|#####...|..#####.|....####|.....###|....####|..#####.|#####...|###.....'), '›':R('.....|.....|.#...|###..|.###.|..###|.###.|###..|.#...'), 
  '‹':R('.....|.....|...#.|..###|.###.|###..|.###.|..###|...#.'), '&':R('.####.....|######....|##..##....|##..##....|.####.....|######.##.|##..#####.|##...###..|#########.|.#####.###'), 
  '#':R('....##..##.|....##..##.|..#########|...##..##..|...##..##..|..##..##...|..##..##...|#########..|.##..##....|.##..##....'), ' ':R('...')
};
export const BIG_CHARS = Object.keys(B);
export const BIG_LINE = 15;      // from one line of big to the next: tails and shadow clear of the capitals under them
const CAP = 4;      // big's y is the line's top: its capitals start this far under it
const boldOf = ch => B[ch] || B['?'];
const widthIn = (str, of) => { let w = 0; for (const ch of fillGuild(String(str))) w += of(ch)[0].length + 1; return Math.max(0, w - 1); };
export const bigWidth = str => widthIn(str, boldOf);
export const doubledWidth = (str, s = 2) => widthIn(str, glyphOf)*s;
/* big's lines within a width, broken as every other line is (font.js wrap) */
export const bigWrap = (str, width) => wrap(str, width, bigWidth);
export const BIGS = globalThis.__IQ_BIGS = {cap: 160, made: 0, laid: 0, rim: true};      // (rim false: no edge, for the canary of tools/startwords.mjs)
const KEPT = new Map();
function picture(str, of, s, drop, col, shadow){
  const key = s + '\u0001' + col + '\u0001' + shadow + '\u0001' + str; let c = KEPT.get(key);
  if (c){ KEPT.delete(key); KEPT.set(key, c); return c; }
  const L = [...str].map(of), h = Math.max(1, ...L.map(q => q.length));
  c = document.createElement('canvas'); c.width = Math.max(1, widthIn(str, of)*s); c.height = h*s + drop; const q = c.getContext('2d');      /* (drawlint: kept in KEPT, painted once) */
  for (const [f, dy] of [[shadow, drop], [col, 0]]){ q.fillStyle = f; let x = 0;
    for (const gl of L){ gl.forEach((row, r) => { for (const m of row.matchAll(/#+/g)) q.fillRect((x + m.index)*s, r*s + dy, m[0].length*s, s); }); x += gl[0].length + 1; } }
  KEPT.set(key, c); BIGS.made++; if (KEPT.size > BIGS.cap) KEPT.delete(KEPT.keys().next().value);
  return c; }
/* the same with a pixel of rim every way in place of the shadow; its numbers stand out as in any small line */
function edged(str, of, col, rim){
  const key = 'rim\u0001' + rim + '\u0001' + col + '\u0001' + (of === boldOf) + '\u0001' + str; let c = KEPT.get(key);
  if (c){ KEPT.delete(key); KEPT.set(key, c); return c; }
  const L = [...str].map(of), nums = of === boldOf ? null : numMask(str), tint = nums ? numTint(col) : null;
  c = document.createElement('canvas'); c.width = widthIn(str, of) + 2; c.height = Math.max(1, ...L.map(q => q.length)) + 2; const q = c.getContext('2d');      /* (drawlint: kept in KEPT, painted once) */
  for (const e of BIGS.rim ? [1, 0] : [0]){ let x = 1; L.forEach((gl, i) => { q.fillStyle = e ? rim : nums && nums[i] && tint ? tint : col;
    gl.forEach((row, r) => { for (const m of row.matchAll(/#+/g)) q.fillRect(x + m.index - e, r + 1 - e, m[0].length + 2*e, 1 + 2*e); }); x += gl[0].length + 1; }); }
  KEPT.set(key, c); BIGS.made++; if (KEPT.size > BIGS.cap) KEPT.delete(KEPT.keys().next().value);
  return c; }
function lay(g, str, x, y, col, align, of, s, drop, shadow, rim){
  str = fillGuild(String(str)); const w = widthIn(str, of)*s; x = Math.round(align === 'right' ? x - w : align === 'center' ? x - w/2 : x); y = Math.round(y);
  DRAWN.n++; const MS = globalThis.__IQ_MEASURE, h = of === boldOf ? 10 : 7*s; if (MS){ if (y > MS.lim) MS.tail = true; else if (y + h + 1 > MS.max) MS.max = y + h + 1; }
  const A = globalThis.__IQ_AUDIT; if (A && A.on) A.texts.push({str, x, y, w, h, c: g.canvas && g.canvas.width, cv: g.canvas, col: String(col).toLowerCase(), alpha: g.globalAlpha, seq: A.seq = (A.seq || 0) + 1});
  if (str){ if (rim) g.drawImage(edged(str, of, col, rim), x - 1, y - 1); else g.drawImage(picture(str, of, s, drop, col, shadow), x, y); BIGS.laid++; }
  return w; }
export const big = (g, str, x, y, col, align) => lay(g, str, x, y + CAP, col, align, boldOf, 1, 1, '#0c0a12');
/* y the top of its capitals; the shadow a small pixel under, as the same letters have it at their own size */
export const doubled = (g, str, x, y, col, align, {s = 2, shadow = 'rgba(8,4,2,.9)'} = {}) => lay(g, str, x, y, col, align, glyphOf, s, s, shadow);
/* y the top of its capitals; the rim reaches a pixel past the letters on every side */
export const rimmed = (g, str, x, y, col, align, {bold = false, rim = '#171222'} = {}) => lay(g, str, x, y, col, align, bold ? boldOf : glyphOf, 1, 0, null, rim);
