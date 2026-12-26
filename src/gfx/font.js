import { numMask, numTint } from './legible.js';
import { fillGuild } from '../sim/guildname.js';      // the guild's name filled in where a line carries its mark (iq-m5-066e)
export const LEGIBLE = {on: true};      // numbers tinted in body text (the UI engine's legibility rule)
/* Ironquill bitmap font: 7 px caps, 5 px x-height, 2 px descenders, drawn straight onto the art grid. */
const R = s => s.split('|');
const G = {
A:R('.###.|#...#|#...#|#####|#...#|#...#|#...#'), B:R('####.|#...#|#...#|####.|#...#|#...#|####.'), C:R('.###.|#...#|#....|#....|#....|#...#|.###.'),
D:R('####.|#...#|#...#|#...#|#...#|#...#|####.'), E:R('#####|#....|#....|####.|#....|#....|#####'), F:R('#####|#....|#....|####.|#....|#....|#....'),
G:R('.###.|#...#|#....|#.###|#...#|#...#|.###.'), H:R('#...#|#...#|#...#|#####|#...#|#...#|#...#'), I:R('###|.#.|.#.|.#.|.#.|.#.|###'),
J:R('..###|...#.|...#.|...#.|#..#.|#..#.|.##..'), K:R('#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#'), L:R('#....|#....|#....|#....|#....|#....|#####'),
M:R('#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#'), N:R('#...#|##..#|#.#.#|#..##|#...#|#...#|#...#'), O:R('.###.|#...#|#...#|#...#|#...#|#...#|.###.'),
P:R('####.|#...#|#...#|####.|#....|#....|#....'), Q:R('.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#'), R:R('####.|#...#|#...#|####.|#.#..|#..#.|#...#'),
S:R('.####|#....|#....|.###.|....#|....#|####.'), T:R('#####|..#..|..#..|..#..|..#..|..#..|..#..'), U:R('#...#|#...#|#...#|#...#|#...#|#...#|.###.'),
V:R('#...#|#...#|#...#|#...#|#...#|.#.#.|..#..'), W:R('#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.'), X:R('#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#'),
Y:R('#...#|#...#|.#.#.|..#..|..#..|..#..|..#..'), Z:R('#####|....#|...#.|..#..|.#...|#....|#####'),
a:R('.....|.....|.###.|....#|.####|#...#|.####'), b:R('#....|#....|####.|#...#|#...#|#...#|####.'), c:R('....|....|.###|#...|#...|#...|.###'),
d:R('....#|....#|.####|#...#|#...#|#...#|.####'), e:R('.....|.....|.###.|#...#|#####|#....|.###.'), f:R('..##|.#..|.#..|###.|.#..|.#..|.#..'),
g:R('.....|.....|.####|#...#|#...#|#...#|.####|....#|.###.'), h:R('#....|#....|####.|#...#|#...#|#...#|#...#'), i:R('#|.|#|#|#|#|#'),
j:R('..#|...|..#|..#|..#|..#|..#|#.#|.#.'), k:R('#...|#...|#..#|#.#.|##..|#.#.|#..#'), l:R('#.|#.|#.|#.|#.|#.|.#'),
m:R('.....|.....|##.#.|#.#.#|#.#.#|#.#.#|#.#.#'), n:R('.....|.....|####.|#...#|#...#|#...#|#...#'), o:R('.....|.....|.###.|#...#|#...#|#...#|.###.'),
p:R('.....|.....|####.|#...#|#...#|#...#|####.|#....|#....'), q:R('.....|.....|.####|#...#|#...#|#...#|.####|....#|....#'), r:R('....|....|#.##|##..|#...|#...|#...'),
s:R('.....|.....|.####|#....|.###.|....#|####.'), t:R('.#..|.#..|####|.#..|.#..|.#..|..##'), u:R('.....|.....|#...#|#...#|#...#|#...#|.####'),
v:R('.....|.....|#...#|#...#|#...#|.#.#.|..#..'), w:R('.....|.....|#...#|#...#|#.#.#|#.#.#|.#.#.'), x:R('.....|.....|#...#|.#.#.|..#..|.#.#.|#...#'),
y:R('.....|.....|#...#|#...#|#...#|#...#|.####|....#|.###.'), z:R('.....|.....|#####|...#.|..#..|.#...|#####'),
'0':R('.###.|#...#|#..##|#.#.#|##..#|#...#|.###.'), '1':R('.#.|##.|.#.|.#.|.#.|.#.|###'), '2':R('.###.|#...#|....#|...#.|..#..|.#...|#####'),
'3':R('####.|....#|....#|.###.|....#|....#|####.'), '4':R('...#.|..##.|.#.#.|#..#.|#####|...#.|...#.'), '5':R('#####|#....|####.|....#|....#|#...#|.###.'),
'6':R('.###.|#....|#....|####.|#...#|#...#|.###.'), '7':R('#####|....#|...#.|..#..|..#..|..#..|..#..'), '8':R('.###.|#...#|#...#|.###.|#...#|#...#|.###.'),
'9':R('.###.|#...#|#...#|.####|....#|....#|.###.'),
'.':R('.|.|.|.|.|.|#'), ',':R('..|..|..|..|..|..|.#|#.'), ':':R('.|.|#|.|.|.|#'), ';':R('..|..|.#|..|..|..|.#|#.'),
'-':R('....|....|....|####|....|....|....'), '–':R('....|....|....|####|....|....|....'), '+':R('.....|..#..|..#..|#####|..#..|..#..|.....'),
'%':R('##..#|##.#.|...#.|..#..|.#...|.#.##|#..##'), '/':R('....#|...#.|...#.|..#..|.#...|.#...|#....'),
'(':R('.#|#.|#.|#.|#.|#.|.#'), ')':R('#.|.#|.#|.#|.#|.#|#.'), '!':R('#|#|#|#|#|.|#'), '?':R('.###.|#...#|....#|..##.|..#..|.....|..#..'),
"'":R('#|#|.|.|.|.|.'), '’':R('#|#|.|.|.|.|.'), '"':R('#.#|#.#|...|...|...|...|...'), '·':R('.|.|.|#|.|.|.'), '×':R('...|...|#.#|.#.|#.#|...|...'),
  '*':R('.....|#.#.#|.###.|#####|.###.|#.#.#|.....'), '[':R('##|#.|#.|#.|#.|#.|##'), ']':R('##|.#|.#|.#|.#|.#|##'), '=':R('....|....|####|....|####|....|....'), '<':R('...#|..#.|.#..|#...|.#..|..#.|...#'),
  '>':R('#...|.#..|..#.|...#|..#.|.#..|#...'), '›':R('...|#..|.#.|..#|.#.|#..|...'), '‹':R('...|..#|.#.|#..|.#.|..#|...'),      // (› a sheet's path in its title, iq-m5-162; & and # out of this comment again, iq-m5-203)
  '&':R('.##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#'), '#':R('.#.#.|#####|.#.#.|.#.#.|.#.#.|#####|.#.#.'),
' ':R('...|...|...|...|...|...|...')
};

/* a line's pixels kept as a small canvas once it has been drawn twice in the same colour (iq-m5-340, the user: lighter on
   the phone): the HUD writes every line again every frame, a fillRect for each pixel of each letter (tens of thousands a
   frame); a kept line is one drawImage. Only onto a plain canvas (no turn or scale, a whole-pixel place, drawn over at full
   strength: a line faded by globalAlpha rounds a level apart), so
   the pixels are the ones the letters' own fillRects give; anything else is written letter by letter as before.
   RUNS.cap lines and RUNS.px pixels at most, the oldest let go first */
/* A faded line too (iq-m5-404; the user's iPhone in a dungeon fight, 12 Dec: 9,401 drawing calls a frame, 15 frames a
   second): the dungeon's five chronicle lines are faded by globalAlpha, so each was written letter by letter, its shadow
   and its face, some 6,000 fillRects a frame of the 7,000 measured (tools/dunframe.cjs). A kept line drawn at the same
   alpha lands within one level in 255 of its letters' own pixels (the shadow's .9 is kept as 230 of 255 on its canvas),
   which no eye can see; RUNS.alpha false writes faded lines letter by letter as before. RUNS.why counts the lines still
   written letter by letter, by why (the frame check prints them) */
export const RUNS = {on: true, alpha: true, cap: 3000, px: 2e6, seen: 6000, made: 0, hit: 0, why: {alpha: 0, place: 0, once: 0, short: 0, col: 0, rate: 0}, rate: 20};
/* (iq-m5-407; the user's iPhone on the realm map in a storm: 149 to 172 canvases made a second, most of them kept lines,
   text that changes every few frames kept again and again) at most RUNS.rate new kept lines a second: past it a line is
   written by its glyphs (one drawImage a letter, no canvas made), as a line seen once is */
let rateT = 0, rateN = 0;
export const glyphOf = ch => G[ch] || G['?'];      // (a letter's rows of pixels, for gfx/bigtext.js)
const RUN = new Map(), SEEN = new Set(); let runPx = 0;
const H_MAX = Math.max(...Object.values(G).map(gl => gl.length));
function runOf(str, col, tight, nums){
  const key = (tight ? 'T' : 't') + (nums ? 'N' : 'n') + col + '\u0001' + str; let e = RUN.get(key);
  if (e){ RUN.delete(key); RUN.set(key, e); RUNS.hit++; return e; }      /* (e.fs: the fill the letters leave set, set again on a kept line's canvas) */
  if (!SEEN.has(key)){ if (SEEN.size >= RUNS.seen) SEEN.clear(); SEEN.add(key); return null; }      /* (a line written once, a fade's passing colour, is never kept) */
  const now = typeof performance !== 'undefined' ? performance.now() : 0; if (now - rateT > 1000){ rateT = now; rateN = 0; }
  if (++rateN > RUNS.rate){ RUNS.why.rate++; return null; }      /* (still marked seen: kept the next time there is room) */
  SEEN.delete(key); let w = 0; for (const ch of str) w += tight && ch === ' ' ? 2 : (G[ch] || G['?'])[0].length + 1;
  const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = H_MAX; const q = c.getContext('2d'); letters(q, str, 0, 0, col, tight, nums); c.fs = q.fillStyle;
  RUN.set(key, c); runPx += c.width*c.height; RUNS.made++;
  for (const [k, v] of RUN){ if (RUN.size <= RUNS.cap && runPx <= RUNS.px) break; RUN.delete(k); runPx -= v.width*v.height; }
  return c; }
/* a line and its drop shadow kept together (412; the user's iPhone in a dungeon fight, 19 Dec: 3,740 to 4,736 drawing calls a
   frame, the interface most of them): every line the interface writes was two kept pictures, its shadow a pixel down and its
   face over it; kept as one picture a pixel taller, the shadow laid first and the face over it, it is one call. The same
   pixels where the line is drawn at full strength (laying the two on the picture first and the picture on the screen is the
   same as laying them on the screen in turn; the shadow's .9 may round a level apart, as a kept line's does); a faded line
   (the face would no longer hide the shadow under it the same way) and anything else as before, two lines. RUNS.pair false:
   always two */
function pairOf(str, sc, col, tight, nums){
  const key = 'P' + (tight ? 'T' : 't') + (nums ? 'N' : 'n') + sc + '\u0002' + col + '\u0001' + str; let e = RUN.get(key);
  if (e){ RUN.delete(key); RUN.set(key, e); RUNS.hit++; return e; }
  if (!SEEN.has(key)){ if (SEEN.size >= RUNS.seen) SEEN.clear(); SEEN.add(key); return null; }
  const now = typeof performance !== 'undefined' ? performance.now() : 0; if (now - rateT > 1000){ rateT = now; rateN = 0; }
  if (++rateN > RUNS.rate){ RUNS.why.rate++; return null; }
  SEEN.delete(key); let w = 0; for (const ch of str) w += tight && ch === ' ' ? 2 : (G[ch] || G['?'])[0].length + 1;
  const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = H_MAX + 1; const q = c.getContext('2d');      /* (drawlint: kept in RUN, as a kept line is) */
  letters(q, str, 0, 1, sc, tight); letters(q, str, 0, 0, col, tight, nums); c.fs = q.fillStyle;
  RUN.set(key, c); runPx += c.width*c.height; RUNS.made++; RUNS.pairs = (RUNS.pairs || 0) + 1;
  for (const [k, v] of RUN){ if (RUN.size <= RUNS.cap && runPx <= RUNS.px) break; RUN.delete(k); runPx -= v.width*v.height; }
  return c; }
function pairDraw(g, str, x, y, sc, col, tight, nums){
  if (!RUNS.on || RUNS.pair === false || typeof col !== 'string' || typeof sc !== 'string' || !str.length || str === ' ' || typeof document === 'undefined' || g.globalAlpha !== 1 || !plainAt(g, x, y)) return false;
  const c = pairOf(str, sc, col, tight, nums); if (!c) return false; g.drawImage(c, x, y); g.fillStyle = c.fs; return true; }
const plainAt = (g, x, y) => { if ((g.globalAlpha !== 1 && !(RUNS.alpha && g.globalAlpha > 0)) || g.globalCompositeOperation !== 'source-over' || (g.filter && g.filter !== 'none') || !Number.isInteger(x) || !Number.isInteger(y)) return false; const T = g.getTransform(); return T.a === 1 && T.b === 0 && T.c === 0 && T.d === 1 && Number.isInteger(T.e) && Number.isInteger(T.f); };
function draw(g, str, x, y, col, tight, nums){
  if (RUNS.on && typeof col === 'string' && str.length > 0 && str !== ' ' && typeof document !== 'undefined' && plainAt(g, x, y)){ const c = runOf(str, col, tight, nums); if (c){ g.drawImage(c, x, y); g.fillStyle = c.fs; return; } RUNS.why.once++; }
  else if (RUNS.on){ const W = RUNS.why; if (typeof col !== 'string') W.col++; else if (!str.length || str === ' ') W.short++; else if (g.globalAlpha !== 1) W.alpha++; else W.place++; }
  letters(g, str, x, y, col, tight, nums); }
/* each letter as one image (iq-m5-404; the user's iPhone in a busy town: a line that cannot be kept, faded or on a scaled
   canvas, was a fillRect for each pixel of each letter, some 470 calls a frame): the font painted once in a colour into a
   strip of glyphs, each letter then one drawImage of its glyph. Only where the letters' own fillRects land on whole pixels
   (no turn, a whole scale, a whole-pixel place) and are drawn plainly over, so the pixels are theirs; a faded line may
   round a level apart, as a kept line would. GLYPHS.cap colours at most, the oldest let go first */
export const GLYPHS = globalThis.__IQ_GLYPHS = {on: true, cap: 96, made: 0, laid: 0};
const GX = {}; let GW = 0; for (const ch of Object.keys(G)){ GX[ch] = GW; GW += G[ch][0].length + 1; }
const BLANK = new Set(Object.keys(G).filter(ch => !G[ch].some(row => row.includes('#'))));
const ATL = new Map();
function atlasOf(col){ let a = ATL.get(col); if (a){ ATL.delete(col); ATL.set(col, a); return a; }
  if (ATL.size >= GLYPHS.cap) ATL.delete(ATL.keys().next().value);
  a = document.createElement('canvas'); a.width = GW; a.height = H_MAX; const q = a.getContext('2d'); if (!q) return null; const M = maskAtlas();
  if (!M) return null; q.drawImage(M, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, GW, H_MAX); q.globalCompositeOperation = 'source-over';      /* (the letters' mask laid and filled in the colour: two calls, the same pixels as a rect a pixel, iq-m5-407: a raid's many colours made an atlas most frames) */
  q.fillStyle = col; ATL.set(col, a); GLYPHS.made++; return a; }
let MASK = null;      /* every glyph once in opaque white: the shape each colour's atlas is filled through */
function maskAtlas(){ if (MASK) return MASK; const m = document.createElement('canvas'); m.width = GW; m.height = H_MAX; const q = m.getContext('2d'); if (!q) return null; q.fillStyle = '#ffffff';
  for (const ch of Object.keys(G)){ const gl = G[ch], x0 = GX[ch]; for (let r = 0; r < gl.length; r++){ const row = gl[r]; for (let c = 0; c < row.length; c++) if (row[c] === '#') q.fillRect(x0 + c, r, 1, 1); } }
  return MASK = m; }
const glyphable = g => { if (typeof g.getTransform !== 'function' || g.globalCompositeOperation !== 'source-over' || (g.filter && g.filter !== 'none')) return false; const T = g.getTransform();
  return T.b === 0 && T.c === 0 && T.a === T.d && T.a > 0 && Number.isInteger(T.a) && Number.isInteger(T.e) && Number.isInteger(T.f); };
function glyphs(g, str, x, y, col, tight, mask, tint){
  const A = atlasOf(col), B = tint ? atlasOf(tint) : null; if (!A || tint && !B) return false;
  let cx = x, i = -1, last = col;
  for (const ch of str){ i++;
    if (tight && ch === ' '){ cx += 2; continue; }
    const k = G[ch] ? ch : '?', gl = G[k], w = gl[0].length;
    if (tint) last = mask[i] ? tint : col;
    if (!BLANK.has(k)){ g.drawImage(tint && mask[i] ? B : A, GX[k], 0, w, gl.length, cx, y, w, gl.length); GLYPHS.laid++; }
    cx += w + 1; }
  g.fillStyle = last; return true; }
/* a glyph's lit pixels as runs along its rows (iq-m5-404): a run is one fillRect, the same pixels as its letters one by one,
   about half the calls for a line still written letter by letter */
const SPANS = new Map();
function spans(gl){ let S = SPANS.get(gl); if (S) return S; S = [];
  for (let r = 0; r < gl.length; r++){ const row = gl[r]; for (let c = 0; c < row.length; c++) if (row[c] === '#'){ let n = 1; while (row[c + n] === '#') n++; S.push([r, c, n]); c += n - 1; } }
  SPANS.set(gl, S); return S; }
function letters(g, str, x, y, col, tight, nums){
  const mask = nums ? numMask(str) : null, tint = mask ? numTint(col) : null;
  if (GLYPHS.on && typeof col === 'string' && typeof document !== 'undefined' && Number.isInteger(x) && Number.isInteger(y) && glyphable(g) && glyphs(g, str, x, y, col, tight, mask, tint)) return;
  g.fillStyle = col; let cx = x, i = -1;
  for (const ch of str){ i++;
    if (tight && ch === ' '){ cx += 2; continue; }                   // tight: word gaps of 2 px instead of 4
    if (tint) g.fillStyle = mask[i] ? tint : col;                    // numbers stand out in body text (src/gfx/legible.js)
    const gl = G[ch] || G['?'];
    for (const [r, c, n] of spans(gl)) g.fillRect(cx + c, y + r, n, 1);
    cx += gl[0].length + 1;
  }
}
export function textWidth(str, tight){ str = fillGuild(String(str)); let w = 0; for (const ch of str) w += tight && ch === ' ' ? 2 : (G[ch] || G['?'])[0].length + 1; return Math.max(0, w - 1); }
/* a line's letters a pixel out every way, in one colour: the dark line round words that stand over anything (the fight's meter) */
export function ink(q, str, x, y, col){ const mw = str && str.maxw; str = fillGuild(String(str)); const tight = mw != null && textWidth(str) > mw;
  q.fillStyle = col; const on = new Set(); let cx = x;
  for (const ch of str){ if (tight && ch === ' '){ cx += 2; continue; } const gl = G[ch] || G['?'];
    for (const [r, c, n] of spans(gl)) for (let d = -1; d <= 1; d++) for (let k = -1; k <= n; k++) on.add((y + r + d)*4096 + cx + c + k);
    cx += gl[0].length + 1; }
  q.beginPath(); for (const v of on) q.rect(v % 4096, Math.floor(v/4096), 1, 1); q.fill(); }
/* dark letters stand on something light (a speech bubble, a notice, a sign): the dark shadow that lifts light letters off a
   dark ground only smears them there, so they have none unless one is asked for (441; the user, 27 Dec, of a keeper's bubble) */
const DARKS = new Map();
export function darkInk(col){ let d = DARKS.get(col); if (d !== undefined) return d; const m = /^#([0-9a-f]{6})$/i.exec(col), v = m ? parseInt(m[1], 16) : 0xffffff;
  d = (v >> 16)*.299 + (v >> 8 & 255)*.587 + (v & 255)*.114 < 76; if (DARKS.size > 400) DARKS.clear(); DARKS.set(col, d); return d; }
/* draws pixel text with a 1 px drop shadow; align: 'left' | 'center' | 'right'; returns the width */
/* how many lines have been written (the HUD's blank-sheet guard reads it, iq-m5-215) */
export const DRAWN = {n: 0};
export function text(g, str, x, y, col, align, shadow){
  DRAWN.n++; { const MV = globalThis.__IQ_MEASURING; if (MV && MV.cv && g && g.canvas !== MV.cv){ MV.stray = (MV.stray || 0) + 1; MV.last = String(str); } }      /* (411) words written on another canvas while a sheet is only being measured: they land on the screen (the user's SETTINGS, 19 Dec); the UI audit fails on any */
  { const FL = globalThis.__IQ_STEADY; if (FL && FL.on && FL.hud) FL.s.push(Math.round(x) + ',' + Math.round(y) + '\t' + str); }      // (the anti-flicker probe: the HUD's words by where they sit, iq-m5-215)
  // a line given a width by fit() is never cut: when it is too long its word gaps close up (and the audit says so if even that is not enough)
  const mw = str && str.maxw; str = fillGuild(String(str)); const tight = mw != null && textWidth(str) > mw;
  const w = textWidth(str, tight);
  x = Math.round(align === 'right' ? x - w : align === 'center' ? x - w/2 : x); y = Math.round(y);
  // layout audit (tools/uiaudit.cjs): every string drawn, where, and any character the font lacks; tf, the canvas's scale and
  // shift when it was drawn, so the contrast check finds its pixels (412, the user 19 Dec: "text colour"); fading, words drawn part-way
  // through a fade in or out (A.fading, set round them by the drawer: view/interiors.js bubble), judged once settled
  const MS = globalThis.__IQ_MEASURE; if (MS){ if (y > MS.lim) MS.tail = true; else if (y + 8 > MS.max) MS.max = y + 8; }      // a sheet being measured (hud.js)
  const CL = globalThis.__IQ_CLIP, hid = CL && (y < CL[0] || y + 7 > CL[1]);      // a line half out of a scroll window (iq-m5-203) is not on screen to be read
  const A = globalThis.__IQ_AUDIT; if (A && A.on && !hid){ A.texts.push({str, x, y, w, h: 7, c: g.canvas && g.canvas.width, cv: g.canvas, col: typeof col === 'string' ? col.toLowerCase() : null, alpha: g.globalAlpha, tf: g.getTransform ? (m => [m.a, m.d, m.e, m.f])(g.getTransform()) : null, seq: A.seq = (A.seq || 0) + 1, fading: A.fading > 0}); for (const ch of str) if (!G[ch]) A.missing.add(ch); if (mw != null && w > mw) (A.cut = A.cut || []).push(str); }
  if (shadow !== false && (shadow || !darkInk(col))){ const sc = shadow || 'rgba(8,4,2,.9)'; if (pairDraw(g, str, x, y, sc, col, tight, LEGIBLE.on)) return w; draw(g, str, x, y + 1, sc, tight); }
  draw(g, str, x, y, col, tight, LEGIBLE.on);
  return w;
}
/* marks a line with the width it has: text() draws it whole, tightening its word gaps if it runs long (nothing is ever cut) */
export function fit(str, width){ const s = new String(fillGuild(String(str))); s.maxw = width; return s; }
/* wraps to a pixel width; returns lines (widthOf: the letters' measure, gfx/bigtext.js has its own) */
/* lines broken the way a typesetter would (the UI engine's rule, the user, 31 Oct): a short word that leans on the next
   one (a, an, the, of, to, in, on, at, by, and, or, I) never ends a line but goes down with the word it belongs to, and
   a last line is not left with one lonely word when the line above can spare one */
/* a range is never broken over two lines (the user, 11 Nov): "12% to 18%" and "3 – 5" travel as one word */
const NUM_END = /[0-9]%?[)\].,;:]*$/, NUM_START = /^[(+\-−]?[0-9]/;
export function keepRanges(words){ const out = [];
  for (let k = 0; k < words.length; k++){ const w = words[k];
    if (out.length && NUM_END.test(out[out.length - 1]) && /^(to|–|-|−)$/.test(w) && k + 1 < words.length && NUM_START.test(words[k + 1])){ out[out.length - 1] += ' ' + w + ' ' + words[k + 1]; k++; continue; }
    if (out.length && /[0-9]$/.test(out[out.length - 1]) && /^G[)\].,;:!?]*$/.test(w)){ out[out.length - 1] += ' ' + w; continue; }      // a sum and its G travel together ("sell it for 73 / G." read half done)
    out.push(w); }
  return out; }
export const BINDS = /^(a|an|the|of|to|in|on|at|by|as|or|and|is|for|I|&)$/i;
/* a name kept whole (iq-m5-289, the user, 14 Nov: the dungeon card's "Ashzul the Bone / Lord waits" "always line breaks
   which looks half baked"): wrapKeep(str, width, keep) wraps as wrap does, but each phrase in keep that fits the width
   travels as one word, never broken over two lines; the UI audit (tools/uiaudit.cjs, "words:") fails a kept phrase that
   fits its room and was broken all the same */
const HOLD = '\u00a0';
export function wrapKeep(str, width, keep){ let s = fillGuild(String(str)); const held = [];
  for (const k of keep || []){ const p = fillGuild(String(k)); if (!p || !p.includes(' ') || textWidth(p) > width || !s.includes(p)) continue; s = s.split(p).join(p.split(' ').join(HOLD)); held.push(p); }
  const lines = wrap(s, width).map(l => l.split(HOLD).join(' '));
  const A = globalThis.__IQ_AUDIT; if (A && A.on) for (const p of keep || []){ const q = fillGuild(String(p)); if (q && textWidth(q) <= width && String(str).includes(p)) (A.whole || (A.whole = [])).push({str: q, lines: lines.slice(), w: width}); }
  return lines; }
export function wrap(str, width, widthOf = textWidth){
  const words = keepRanges(fillGuild(String(str)).split(' ')), lines = []; let cur = [];
  const fits = a => widthOf(a.join(' ').split(HOLD).join(' ')) <= width;
  for (const w of words){ const t = cur.concat(w);
    if (cur.length && !fits(t)){ let carry = [];
      while (cur.length > 1 && BINDS.test(cur[cur.length - 1])) carry.unshift(cur.pop());
      if (carry.length && !fits(carry.concat(w))){ cur = cur.concat(carry); carry = []; }
      lines.push(cur.join(' ')); cur = carry.concat(w); }
    else cur = t; }
  if (cur.length) lines.push(cur.join(' '));
  const n = lines.length;
  if (n >= 2 && !lines[n - 1].includes(' ')){ const prev = lines[n - 2].split(' ');
    if (prev.length >= 3 && !BINDS.test(prev[prev.length - 2])){ const nl = prev[prev.length - 1] + ' ' + lines[n - 1]; if (widthOf(nl.split(HOLD).join(' ')) <= width){ prev.pop(); lines[n - 2] = prev.join(' '); lines[n - 1] = nl; } } }
  return lines;
}

/* wrapped lines of one text whose first `cut` characters are one colour (ca) and the rest another (cb): each line painted by
   where its characters lie in the text, never by which line it is, so a wrap never changes the colour (the user, 18 Nov:
   "those text that line broken becomes a different text colour", iq-m5-321; only numbers keep their own tint, legible.js).
   L: wrap(full, ...); lh: the line height */
export function splitLines(g, L, full, cut, x, y, lh, ca, cb){ let pos = 0; const raw = String(full); full = fillGuild(raw); cut += full.length - raw.length > 0 && raw.indexOf('«') >= 0 && raw.indexOf('«') < cut ? full.length - raw.length : 0;
  L.forEach((l, i) => { const at = full.indexOf(l, pos), yy = y + i*lh; if (at < 0){ text(g, l, x, yy, cut > 0 ? cb : ca); return; } pos = at + l.length;
    const k = Math.max(0, Math.min(l.length, cut - at)); if (k > 0) text(g, l.slice(0, k), x, yy, ca); if (k < l.length) text(g, l.slice(k), x + (k ? textWidth(l.slice(0, k)) + 1 : 0), yy, cb); }); }      /* (+1: textWidth leaves off the last letter's gap) */
