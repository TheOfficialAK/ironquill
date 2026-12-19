/* The UI engine: the rules every screen follows, in one place.
   - Scale: the UI is drawn at 0.8 of its old size, and each scene rests at 0.8 of its old zoom (UI_SCALE, ZOOM in main.js).
   - Sizing: a sheet is as tall as what it holds (hud.js measures it out of sight, pagedBlocks reports the room its
     blocks need), sits at the bottom above its BACK bar, and only pages when it holds more than the screen.
   - Motion: when a tab or page changes a sheet's height, the height eases to the new one (sheetHeight) instead of
     snapping; while it eases the sheet pages as it will at rest, so nothing jumps between pages.
   - Legibility: numbers in body text are tinted so figures stand out (src/gfx/legible.js, used by font.text).
   - Concision: rows say one thing per line; a list that always fits (the Company's four) is never split over pages. */
export { numMask, numTint } from '../gfx/legible.js';

/* the text size (iq-m5-265, the user's tick; iq-m5-268, the user, 12 Nov: "remove larger sizes, if anything i would want
   smaller"): a SETTINGS choice kept in the save (g.settings.text), applied to the whole UI's scale (main.js layout), so
   every sheet, card, chip and bubble lays itself out in the room it has at that size: wrapped and paged as at the standard
   size, never cut short. Kept values: 0 the standard, 1 large, -1 small; a save with iq-m5-265's LARGER (2) reads as LARGE.
   Shown in this order. The UI audit runs at each (TEXT=small|standard|large) */
export const TEXT_SIZE = [[-1, 'SMALL', .8], [0, 'STANDARD', 1], [1, 'LARGE', 1.2]];
const OLD_TEXT = {2: 1};      // (iq-m5-265's LARGER)
export const textStep = g => { let v = g && g.settings && g.settings.text; if (OLD_TEXT[v] != null) v = OLD_TEXT[v]; return TEXT_SIZE.some(t => t[0] === v) ? v : 0; };
export const textK = g => TEXT_SIZE.find(t => t[0] === textStep(g))[2];
/* never narrower than the sheets were laid out for: a larger size stops where the UI would fall under TEXT_FLOOR units
   wide (the iPhone Pro Max is already near it at the standard size, so it grows least) */
export const TEXT_FLOOR = 320;
/* never smaller than every screen was laid out and checked for (iq-m5-268): a UI unit never under TEXT_MIN CSS px, the
   iPhone 16 Pro's standard (its 7-unit capitals 7.5 CSS px), where every button's tap holds the 40 CSS px floor
   (view/tapslop.js). Under it the HUD's fixed buttons (the speed box, the dungeon's party rows and belt, chips and tabs)
   fall to 31 to 35 CSS px, so on the 16 and 17 Pro SMALL stays at the standard size; the Pro Max has the room and goes
   to 0.8 */
export const TEXT_MIN = 16/15;
export const uiScaleFor = (base, W, g, dpr = 1) => { const k = textK(g);
  return k >= 1 ? Math.max(base, Math.min(base*k, W/TEXT_FLOOR)) : Math.min(base, Math.max(base*k, TEXT_MIN*dpr)); };
/* one motion for the whole interface (the owner, 14 Dec: "what happens when i tap something, it's all just not polished"):
   every sheet, the item card and every tap ease the same way (out-cubic: quick off the mark, soft to rest), for these
   seconds. A sheet slides up MOTION.slide units as it opens (a sheet replacing a sheet from .35 of the way) and drops
   MOTION.drop as it fades away; the item card rises from where it was tapped over MOTION.card and drops away over
   MOTION.cardOut; a pressed button stays down at least MOTION.press. With the system's reduce motion nothing slides,
   shakes or flies: it fades (view/tapfeel.js stillMotion) */
export const MOTION = {open: .18, close: .14, tab: .14, slide: 16, drop: 10, card: .24, cardOut: .16, press: .12, shake: .4, deny: 1.6, fly: .46, pop: .26, tick: .55};
export const ease = p => 1 - Math.pow(1 - Math.max(0, Math.min(1, p)), 3);
/* the padding every sheet keeps: a tight gap, the inner margin, the outer one (UI units) */
export const PAD = {tight: 8, inner: 10, outer: 16};
const SPEED = 14;            // the height closes this share of the gap per second (about a fifth of a second to settle)
/* the height to draw sheet m at this frame, easing towards target; a newly opened sheet starts at its full height
   (it already slides in), and a sheet whose target changes eases from where it is */
export function sheetHeight(A, m, target){
  const S = A.sheetH || (A.sheetH = {m: null, h: target});
  if (S.m !== m){ S.m = m; S.h = target; return target; }
  const d = target - S.h; if (Math.abs(d) < 1){ S.h = target; return target; }
  S.h += d*Math.min(1, (A.dt || 1/60)*SPEED); return Math.round(S.h);
}

/* pages from blocks of known heights (iq-m5-192, moved from hud.js pagedBlocks so a check can hold it): a page takes
   blocks while they fit in room; blocks sharing a keep mark (b.keep: the Company's rows, a list that always fits) go to
   the next page together rather than split, unless the group alone is taller than a page. Returns the pages, each a list
   of blocks in order. tools/police/follow194.mjs */
export function pageSplit(blocks, room){
  const pages = [[]]; let hh = 0;
  for (let i = 0; i < blocks.length; i++){ const b = blocks[i];
    let gh = b.h; if (b.keep && (i === 0 || blocks[i - 1].keep !== b.keep)) for (let j = i + 1; j < blocks.length && blocks[j].keep === b.keep; j++) gh += blocks[j].h;      // the whole group, at its first block
    const lead = b.keep && (i === 0 || blocks[i - 1].keep !== b.keep), need = lead && gh <= room ? gh : b.h;
    if ((b.brk || hh + need > room) && pages[pages.length - 1].length && (b.brk || lead || !b.keep || hh + b.h > room)){ pages.push([]); hh = 0; }      // (b.brk: a block that starts a page of its own, the Annals' months, iq-m5-266)
    pages[pages.length - 1].push(b); hh += b.h; }
  return pages; }


/* a colour that names something (a relic's own, a rarity's) written as words on a dark ground: the same hue lifted toward
   white, in steps of a twentieth, until it reads at least 4.5 to 1 against the ground (WCAG's relative luminance, as the
   UI audit's contrast check measures it, 412). Mixing with white keeps the hue exactly; a colour that already reads is
   given back unchanged. Both as #rrggbb; anything else is given back as it came */
const READ_ON = new Map();
export function readableOn(col, bg, min = 4.5){ const k = col + bg + min; if (READ_ON.has(k)) return READ_ON.get(k);
  const hx = c => /^#[0-9a-f]{6}$/i.test(c || '') ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : null, a = hx(col), b = hx(bg); if (!a || !b) return col;
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v/12.92 : Math.pow((v + .055)/1.055, 2.4); }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); }, lb = lum(b);
  const ratio = c => { const l = lum(c); return (Math.max(l, lb) + .05)/(Math.min(l, lb) + .05); };
  let out = col; if (ratio(a) < min) for (let s = 1; s <= 20; s++){ const c = a.map(v => Math.round(v + (255 - v)*s/20)); if (ratio(c) >= min || s === 20){ out = '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); break; } }
  READ_ON.set(k, out); return out; }
