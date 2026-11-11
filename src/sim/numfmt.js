/* One formatter for every number the player reads (iq-m5-215, the history audit's recommendation 7, signed off 11 Nov):
   gold, power, counts, percentages, ranges and decimals. The rule, written once: whole numbers, or one decimal under 10
   (the item card's rule, iq-m5-170 and iq-m5-203); thousands with commas (1,234,567); a sign only where one is asked for,
   never "+-" and never "-0"; never NaN, undefined, null or Infinity on screen (a bad value reads 0 and is noted for the
   policing in globalThis.__IQ_NUMFAULT, so the bug behind it is still found). Pure: no imports, safe for the sim and the
   start page alike. Older helpers (sim/items.js num and pc, sim/itemread.js pctWord, the sim's own money helpers) call it. */

/* a value the formatter cannot read: 0 on screen, and a note for the checks */
function bad(v, how){ const F = globalThis.__IQ_NUMFAULT; if (F) F.push({v: String(v), how}); return 0; }
const real = (v, how) => { const n = typeof v === 'number' ? v : v == null || v === '' ? NaN : Number(v); return Number.isFinite(n) ? n : bad(v, how); };
const unneg = n => (Object.is(n, -0) || n === 0) ? 0 : n;      // never "-0"
function group(n){ const neg = n < 0, s = String(Math.abs(n)), [a, b] = s.split('.'); const A = a.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (neg ? '-' : '') + A + (b ? '.' + b : ''); }

/* a plain number: whole, or one decimal under 10 (1.6, 12, 1,240) */
export function num(v){ const n = real(v, 'num'), a = Math.abs(n), r = unneg(a < 9.95 ? Math.round(n*10)/10 : Math.round(n)); return group(r); }
/* a whole number with commas (gold, counts, renown): 1,234,567 */
export function whole(v){ return group(unneg(Math.round(real(v, 'whole')))); }
export const gold = whole;
/* a share as a percentage: 0.016 reads 1.6%, 0.25 reads 25% */
export function pct(v){ const p = real(v, 'pct')*100, a = Math.abs(p); return group(unneg(a < 9.95 ? Math.round(p*10)/10 : Math.round(p))) + '%'; }
/* with its sign: +3, -1.5, +12% (zero reads 0, never +0 or -0) */
export function signed(v, f = num){ const n = real(v, 'signed'), s = f(n); return s === '0' || s === '0%' ? s : n > 0 ? '+' + s : s; }
export const spct = v => signed(v, pct);
/* a range, one number to the next (12-18%, 3-5): the joiner the number tint takes whole (gfx/legible.js RANGE) */
export function range(a, b, f = num){ const A = f(a), B = f(b); if (A === B) return A; const pa = A.endsWith('%') && B.endsWith('%') ? A.slice(0, -1) : A; return `${pa}-${B}`; }
/* the words the checks read for (tools/police/language.mjs WORD_RULES, the raw-number rules) */
export const NUMFMT_RULE = 'whole numbers, or one decimal under 10; thousands with commas; never NaN, undefined, null, Infinity, "+-" or "-0"';
