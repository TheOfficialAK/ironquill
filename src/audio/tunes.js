/* The written tunes (music after 407): every place's tune is a composed sixteen bars, not a few random notes, and the
   guild has a theme of its own.
   - A place's tune (makeTune): four phrases of four bars, A A' B A'. A rises and rests on the fifth (an open close),
     A' answers and comes home to the root, B climbs higher for contrast and turns back. Each bar's rhythm is a cell
     from a small book per metre, the second bar repeats the first a step away (a sequence, the way folk tunes are
     made), and every phrase closes on a long note. Seeded by the place, so a place always has the same tune and it
     returns, which makes it memorable; the composer still colours it as it goes (an ornament, an octave, a rest).
   - The guild's theme (THEME): written by hand, eight bars, a rising call and an answer that comes home. It is the
     start page's tune and the Quarter's, and its last two bars are the victory's fanfare (WIN).
   - The defeat's phrase (LOSS): four falling notes and a long low one.
   A note is {st: scale degree from the root (7 = an octave up in a seven-note mode), len: beats}. Pure data and pure
   functions: nothing here makes a sound. */
import { hashOf, seeded } from './engine.js';

/* rhythm cells by metre: each fills one bar; the closing cells end on a long note */
const CELLS = {
  4: [[1, 1, 1, 1], [2, 1, 1], [1, 1, 2], [1.5, .5, 1, 1], [1, .5, .5, 2], [.5, .5, 1, 1, 1], [1, 1, 1.5, .5], [2, 2]],
  3: [[1, 1, 1], [2, 1], [1.5, .5, 1], [.5, .5, 1, 1], [1, .5, .5, 1], [1, 2]],
  6: [[3, 3], [2, 1, 2, 1], [1, 1, 1, 3], [3, 1, 1, 1], [2, 1, 3], [1, 1, 1, 1, 1, 1], [2, 1, 1, 1, 1]],
};
const CLOSE = {4: [[1, 1, 2], [2, 2], [3, 1], [4]], 3: [[2, 1], [3], [1, 2]], 6: [[3, 3], [6], [2, 1, 3]]};
const meterOf = m => (CELLS[m] ? m : m >= 5 ? 6 : m === 3 ? 3 : 4);

/* one phrase of four bars from `from`, closing on `goal`, kept within lo..hi */
function phrase(r, meter, from, goal, lo, hi, cellA){ const out = [], C = CELLS[meter];
  const A = cellA || C[Math.floor(r()*C.length)], B = r() < .5 ? A : C[Math.floor(r()*C.length)], close = CLOSE[meter][Math.floor(r()*CLOSE[meter].length)];
  const shape = A.map(() => { const v = r(); return v < .4 ? 1 : v < .7 ? -1 : v < .82 ? 2 : v < .92 ? -2 : (r() < .5 ? 4 : -3); });
  let st = from; const clamp = x => Math.max(lo, Math.min(hi, x));
  // bar 1: the figure; bar 2: the same figure a step higher or lower (a sequence)
  A.forEach((len, i) => { out.push({st, len}); st = clamp(st + shape[i]); });
  const shift = r() < .55 ? 1 : -1; let s2 = clamp(from + shift);
  B.forEach((len, i) => { out.push({st: s2, len}); s2 = clamp(s2 + (shape[i] || 1)); }); st = s2;
  // bar 3: a free bar moving toward the goal; bar 4: approached by step, the goal held
  const c3 = C[Math.floor(r()*C.length)];
  c3.forEach((len, i) => { const left = c3.length - i, dir = Math.sign(goal + 1 - st) || (r() < .5 ? 1 : -1); st = clamp(st + (left <= 2 ? dir : (r() < .7 ? dir : -dir)*(r() < .8 ? 1 : 2))); out.push({st, len}); });
  close.forEach((len, i) => { const last = i === close.length - 1; out.push({st: last ? goal : clamp(goal + (st > goal ? 1 : -1)*(close.length - 1 - i)), len}); });
  return out; }

/* a place's tune: sixteen bars, A A' B A' (A rests on the fifth, A' comes home, B climbs) */
export function makeTune(seed, n, meter){ const m = meterOf(meter), r = seeded(hashOf(seed, 'tune')), C = CELLS[m], head = C[Math.floor(r()*C.length)];
  const fifth = n >= 7 ? 4 : n - 2, octv = n, start = [0, 2, fifth][Math.floor(r()*3)];
  const A = phrase(r, m, start, fifth, -2, octv + 1, head);
  const A2 = A.slice(0, A.length - 4 > 4 ? Math.floor(A.length/2) : 2).concat(phrase(seeded(hashOf(seed, 'answer')), m, start, 0, -2, octv + 1, head).slice(Math.floor(A.length/2)));
  const B = phrase(r, m, fifth, fifth, 1, octv + 3);
  return {meter: m, parts: [A, fit(A2, m), B, fit(A2, m)]}; }
/* a phrase made exactly four bars long (a joined answer can come out a little long or short) */
function fit(p, m){ const want = 4*m; let tot = 0; const out = []; for (const q of p){ if (tot >= want - 1e-6) break; const len = Math.min(q.len, want - tot); out.push({st: q.st, len}); tot += len; }
  if (tot < want - 1e-6){ out[out.length - 1].len += want - tot; } return out; }

/* the guild's theme: a rising call and an answer that comes home; 4/4, and the same tune for 3/4 and 6/8 */
const T4 = [[0, 1.5], [2, .5], [4, 1], [7, 1],  [6, 1], [4, 1], [5, 2],  [4, 1], [2, .5], [3, .5], [4, 1], [2, 1],  [1, 1.5], [0, .5], [1, 2],
            [4, 1.5], [5, .5], [7, 1], [9, 1],  [8, 1], [7, 1], [5, 2],  [4, 1], [5, .5], [4, .5], [2, 1], [3, 1],  [1, 1], [2, 1], [0, 2]];
const T3 = [[0, 1], [2, .5], [4, .5], [7, 1],  [6, 2], [5, 1],  [4, 1], [2, .5], [3, .5], [4, 1],  [1, 2], [0, 1],
            [4, 1], [5, .5], [7, .5], [9, 1],  [8, 2], [7, 1],  [5, 1], [4, .5], [2, .5], [3, 1],  [1, 1], [0, 2]];
const asNotes = T => T.map(([st, len]) => ({st, len}));
export const THEME = {4: asNotes(T4), 3: asNotes(T3), 6: asNotes(T3).map(q => ({st: q.st, len: q.len*2}))};
export const themeFor = meter => THEME[meterOf(meter)];
/* the victory's fanfare (the theme's close) and the defeat's falling phrase, in beats at a steady pace */
export const WIN = [[4, .5], [5, .5], [7, 1], [9, .5], [8, .5], [7, 1], [11, 2.5]].map(([st, len]) => ({st, len}));
export const LOSS = [[4, 1], [3, 1], [2, 1], [1, 1.5], [0, 3]].map(([st, len]) => ({st, len}));
/* the beats a tune's notes take (the checks: a tune's four phrases each fill four bars exactly) */
export const beatsOf = notes => notes.reduce((a, q) => a + q.len, 0);
