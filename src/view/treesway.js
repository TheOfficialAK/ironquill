/* Trees as they are drawn on the ground (the owner, 29 Dec: "these trees look sticker"). The firs, spruces and pines are
   one of seven painted looks (gfx/firart.js), every other tree one of its own two to four (gfx/leafart.js), dealt by where they stand so no two side by side are alike, white where the
   snow lies on that ground now. Every tree leans a pixel as a gust goes over it, a wave running across the land with the
   day's wind, and a laden fir drops a little snow now and then. All of it worked out from the clock and the tree's own
   spot: nothing is kept, no dice, and a tree no gust is on is one picture laid once, as before. View only. */
import { META, spr } from '../gfx/draw.js';
import { DEPTH, lit } from '../gfx/depth.js';
import { firName } from '../gfx/firart.js';
import { LEAF_LOOKS, leafName } from '../gfx/leafart.js';
import { groundSnowLv } from './ground.js';
export const SWAY = {on: true, len: 26, pace: 5.2, drop: 41};      // (a gust's length and pace in cells; the seconds between one tree's falls of snow)
const FIRS = new Set(['f_pine', 'f_pine_snow', 'f_spruce']), DEAL = [1, 5, 2, 6, 3, 0, 4, 1, 2, 6, 6, 3, 0];      // (no two beside each other alike)
export const TREES = /^f_(fir|lf_(?!charred))/;
const hash = (x, y) => { let h = Math.imul(Math.floor(x) + 7, 374761393) ^ Math.imul(Math.floor(y) + 3, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
/* the picture of tree n standing at cell (x, y) of map d */
export function treeName(n, d, x, y){ const fir = FIRS.has(n); if (!fir && !LEAF_LOOKS[n]) return n;
  const X = Math.floor(x), Y = Math.floor(y), q = DEAL[(((X*3 + Y*5) % 13) + 13) % 13], snow = groundSnowLv(d) > .15 + hash(x, y)*.45, k = fir ? firName(q, n === 'f_pine_snow' || snow) : leafName(n, q, snow); return META[k] ? k : n; }
/* how far over the gust has it now: 0, or 1 at its height (wind: the eased sky's, view/wxmix.js) */
export function gustAt(x, y, now, wind){ if (!SWAY.on || !(wind > 0)) return 0; const h = hash(x, y), u = (x*.8 - y*.6)/SWAY.len - now*SWAY.pace*(.6 + wind*.8)/SWAY.len + h*.05, s = Math.sin(u*6.283) + .35*Math.sin(u*2.4 + 1.7);
  return s > 1.02 - wind*.75 && Math.sin(now*(3.1 + h) + h*6.3) > -.35 ? 1 : 0; }
/* the tree laid down: its foot stands still, its top over by the gust */
export function drawTree(g, n, x, y, flip, k, over, now, cx, cy){
  if (/^f_(fir|lf_)/.test(n)) flip = false;      // (its light is painted, from the left)
  const L = over && DEPTH.on ? lit(n, !!flip) : null;
  if (!L) spr(g, n, x, y, flip, k); else { const m = META[n], s = k || 1, w = m[2], h = m[3], X = Math.round(x - L.ax*s), Y = Math.round(y - L.ay*s), a = Math.round(h*.3), b = Math.round(h*.62);
    if (L.sh) g.drawImage(L.sh, X - L.sp*s, Y - L.sp*s, L.sh.width*s, L.sh.height*s);
    g.drawImage(L.c, 0, b, w, h - b, X, Y + b*s, w*s, (h - b)*s); g.drawImage(L.c, 0, 0, w, a, X + 2*s, Y, w*s, a*s); g.drawImage(L.c, 0, a, w, b - a, X + s, Y + a*s, w*s, (b - a)*s); }
  if (/^f_fir\d+s$/.test(n) && cx != null) snowFall(g, x, y, now, hash(cx + 5, cy + 9)); }
/* a tree of the solids' kind (view/propart.js), one picture without its shade: the same lean */
export function leanArt(g, c, X, Y){ const w = c.width, h = c.height, a = Math.round(h*.3), b = Math.round(h*.62); g.drawImage(c, 0, b, w, h - b, X, Y + b, w, h - b); g.drawImage(c, 0, 0, w, a, X + 2, Y, w, a); g.drawImage(c, 0, a, w, b - a, X + 1, Y + a, w, b - a); }
/* a bough lets go of its snow: a few flakes down past the boughs, and a puff where they land */
function snowFall(g, x, y, now, h){ const t = (now/SWAY.drop + h) % 1*SWAY.drop, T = Math.floor(now/SWAY.drop + h); if (t > 1.15) return;
  const q = hash(T*31 + h*977, T*17 + h*433), side = q < .5 ? -1 : 1, X = Math.round(x + side*(5 + q*8)), y0 = y - 34 + q*14, f = Math.min(1, t/.85), Y = Math.round(y0 + (y - 1 - y0)*f*f);
  if (f < 1){ g.fillStyle = '#eef4fb'; g.fillRect(X, Y, 2, 2); g.fillRect(X + 1, Y - 4, 1, 2); g.fillStyle = '#c3d2e6'; g.fillRect(X - 1, Y - 2, 1, 1); g.fillRect(X + 2, Y - 7, 1, 1); }
  else { const r = Math.round((t - .85)*12); g.fillStyle = '#e6eef8'; g.fillRect(X - 1 - r, y - 1, 1, 1); g.fillRect(X + 2 + r, y - 1, 1, 1); g.fillRect(X, y - 2, 2, 1); } }
