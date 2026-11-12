/* The UI engine: the rules every screen follows, in one place.
   - Scale: the UI is drawn at 0.8 of its old size, and each scene rests at 0.8 of its old zoom (UI_SCALE, ZOOM in main.js).
   - Sizing: a sheet is as tall as what it holds (hud.js measures it out of sight, pagedBlocks reports the room its
     blocks need), sits at the bottom above its BACK bar, and only pages when it holds more than the screen.
   - Motion: when a tab or page changes a sheet's height, the height eases to the new one (sheetHeight) instead of
     snapping; while it eases the sheet pages as it will at rest, so nothing jumps between pages.
   - Legibility: numbers in body text are tinted so figures stand out (src/gfx/legible.js, used by font.text).
   - Concision: rows say one thing per line; a list that always fits (the Company's four) is never split over pages. */
export { numMask, numTint } from '../gfx/legible.js';

/* the text size (iq-m5-265, the user's tick): a SETTINGS choice kept in the save (g.settings.text), applied to the whole UI's
   scale (main.js layout), so every sheet, card, chip and bubble lays itself out in the room it has at that size:
   wrapped and paged as at the standard size, never cut short. The UI audit runs at each (TEXT=0,1,2) */
export const TEXT_SIZE = [[0, 'STANDARD', 1], [1, 'LARGE', 1.12], [2, 'LARGER', 1.25]];
export const textStep = g => { const v = g && g.settings && g.settings.text; return TEXT_SIZE[v] ? v : 0; };
export const textK = g => TEXT_SIZE[textStep(g)][2];
/* never narrower than the sheets were laid out for: a larger size stops where the UI would fall under TEXT_FLOOR units
   wide (the iPhone Pro Max is already near it at the standard size, so it grows least) */
export const TEXT_FLOOR = 320;
export const uiScaleFor = (base, W, g) => Math.max(base, Math.min(base*textK(g), W/TEXT_FLOOR));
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

