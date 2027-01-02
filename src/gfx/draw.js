/* Sprite drawing on the art grid: atlas loading, anchored sprites, nine-slice panels, soft glows, tinted icons. */
import { ironFrame } from './iron.js';      // the menus' frames, iron and brass (14 Dec)
import { META } from './atlas-meta.js';
import { DEPTH, lit } from './depth.js';
import { PixelLru } from './lru.js';
export { META };
import { paintedSheet } from './tabletop.js';      // tables and desks at a person's belt (iq-m5-195)
export let atlas = new Image();
/* the atlas's second page (the Armoury Plan's G21 on: the first page is at its canvas's cap): a sprite whose META entry
   carries a seventh number 1 lies on assets/atlas2.png; every other sprite where it always was, on the first. One loader,
   and pageImg(m) the image a META entry's pixels are read from, by everything that draws or reads a sprite */
export let atlas2 = new Image();
export const HAS_PAGE2 = Object.values(META).some(m => m[6] === 1);
export let painted = null;      // (page 2, painted as the first page loads: the lowered tables and the pieces' own looks, gfx/tabletop.js paintedSheet, iq-m5-418)
/* the third page, the legendary dungeons' own people (assets/legend.png, tools/art/crucible.py): fetched only when a party
   makes for one (wantLegend), never at the start; a figure of theirs is not built until it is in (view/rig.js) */
export let legend = null; let legendIn = null, legendOK = false;
export const wantLegend = () => legendIn || (legendIn = loadPage(legend = new Image(), 'assets/legend.png', PAGE_ROWS[3], () => {}).then(() => { legendOK = true; }).catch(() => { legendIn = null; }));
export const pageImg = m => (m && m[6] ? m[6] === 3 ? legend || (wantLegend(), legend) : m[6] === 2 ? painted : atlas2 : atlas);
export const pageIn = m => { const im = !m || pageImg(m); return !m || m[6] === 3 ? !m || legendOK : !!im && im.complete !== false && !!im.width; };
/* a page shorter than its own entries need is a stale copy from the browser's own cache (iq-m5-344b: Brann drawn bare,
   his armour's new rows missing): fetched once more past every cache (the service worker lets __fresh through); each
   page against its own rows */
export const PAGE_ROWS = {1: 0, 2: 0, 3: 0};
for (const r of Object.values(META)){ const p = r[6] === 3 ? 3 : r[6] === 1 ? 2 : 1; PAGE_ROWS[p] = Math.max(PAGE_ROWS[p], r[1] + r[3]); }
const loadPage = (img, file, rows, done) => new Promise((res, rej) => { let tried = false;
  img.onload = () => { if (img.height < rows && !tried){ tried = true; img.src = file + '?__fresh=' + Date.now(); return; } done(img); res(); };
  img.onerror = rej; img.src = file; });
export const ready = Promise.all([loadPage(atlas, 'assets/atlas.png', PAGE_ROWS[1], img => { painted = paintedSheet(img, META); }),
  HAS_PAGE2 ? loadPage(atlas2, 'assets/atlas2.png', PAGE_ROWS[2], () => {}) : Promise.resolve()]);

const FLIP = new Map();
function flipped(n){
  let c = FLIP.get(n); if (c) return c;
  const [sx, sy, w, h] = META[n]; c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.translate(w, 0); g.scale(-1, 1); g.drawImage(pageImg(META[n]), sx, sy, w, h, 0, 0, w, h);
  FLIP.set(n, c); return c;
}
/* draw sprite n with its anchor at (x, y); flip mirrors it; s scales by an integer */
export function spr(g, n, x, y, flip, s){
  const m = META[n]; if (!m) return; const [sx, sy, w, h, ax, ay] = m; s = s || 1;
  // the deeper look: the sprite's lit copy and its cast shadow (src/gfx/depth.js); weapons and effects are drawn as they are
  if (DEPTH.on){ const L = lit(n, !!flip); if (L){ const X = Math.round(x - L.ax*s), Y = Math.round(y - L.ay*s); if (L.sh) g.drawImage(L.sh, X - L.sp*s, Y - L.sp*s, L.sh.width*s, L.sh.height*s); g.drawImage(L.c, X, Y, w*s, h*s); return; } }
  if (flip) g.drawImage(flipped(n), 0, 0, w, h, Math.round(x - (w - 1 - ax)*s), Math.round(y - ay*s), w*s, h*s);
  else g.drawImage(pageImg(m), sx, sy, w, h, Math.round(x - ax*s), Math.round(y - ay*s), w*s, h*s);
}
/* draw sprite n with its top-left at (x, y) */
export function blit(g, n, x, y, s){ const m = META[n]; if (!m) return; const [sx, sy, w, h] = m; s = s || 1; g.drawImage(pageImg(m), sx, sy, w, h, Math.round(x), Math.round(y), w*s, h*s); }
export function nine(g, n, x, y, w, h, k, style){
  const MS = globalThis.__IQ_MEASURE; if (MS && n !== 'slate'){ if (y > MS.lim) MS.tail = true; else if (y + h > MS.max) MS.max = y + h; }
  const A = globalThis.__IQ_AUDIT; if (A && A.on) A.boxes.push({n, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h)});
  const PL = globalThis.__IQ_PLATES; if (PL) PL.push({g, x, y, w, h});      /* (only while something is pressed: what the press may light, view/tapfeel.js plateOf) */
  if (n === 'slate' || n === 'plate'){ ironFrame(g, style || n, x, y, w, h); return; }      /* iron and brass (the owner's pick, 14 Dec): the menus' frames in code, gfx/iron.js; style 'brass', 'tabOn', 'nav' or 'head' */
  const [sx, sy, sw, sh] = META[n]; k = k || 5;
  const cx = [0, k, sw - k, sw], dx = [x, x + k, x + w - k, x + w], cy = [0, k, sh - k, sh], dy = [y, y + k, y + h - k, y + h];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++){
    const dw = dx[i+1] - dx[i], dh = dy[j+1] - dy[j]; if (dw <= 0 || dh <= 0) continue;
    g.drawImage(pageImg(META[n]), sx + cx[i], sy + cy[j], cx[i+1] - cx[i], cy[j+1] - cy[j], dx[i], dy[j], dw, dh);
  }
}
/* a glow's soft disc, painted once a colour (iq-m5-406, the night raid: a gradient made for every lamp, eye and spell each
   frame, some 200 a frame, and the still frame could not tell one from the last): the same falloff, its strength laid with
   the alpha, scaled to the radius. Kept for the 96 colours last used */
const GLOWS = new Map(), GLOW_R = 48;
function glowDisc(c){ let d = GLOWS.get(c); if (d){ GLOWS.delete(c); GLOWS.set(c, d); return d; }
  d = document.createElement('canvas'); d.width = d.height = GLOW_R*2; const q = d.getContext('2d');      /* (drawlint: once a colour, kept in GLOWS) */
  const gr = q.createRadialGradient(GLOW_R, GLOW_R, 0, GLOW_R, GLOW_R, GLOW_R); gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(1, `rgba(${c},0)`);
  q.fillStyle = gr; q.fillRect(0, 0, GLOW_R*2, GLOW_R*2); GLOWS.set(c, d); if (GLOWS.size > 96) GLOWS.delete(GLOWS.keys().next().value); return d; }
export function glow(g, x, y, r, c, a){
  if (r <= 0 || a <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (typeof document !== 'undefined'){ g.globalAlpha *= Math.min(1, a); g.imageSmoothingEnabled = true; g.drawImage(glowDisc(c), x - r, y - r, r*2, r*2); g.restore(); return; }
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); g.restore();
}
const TINT = new Map();
export function tinted(n, col){
  const k = n + col; let c = TINT.get(k); if (c) return c;
  const [sx, sy, w, h] = META[n]; c = document.createElement('canvas'); c.width = w; c.height = h;
  const q = c.getContext('2d'); q.drawImage(pageImg(META[n]), sx, sy, w, h, 0, 0, w, h); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, w, h);
  TINT.set(k, c); return c;
}
/* a sprite flattened to one colour (hit flashes), anchored and flippable like spr */
const TFLIP = new Map();
export function sprTint(g, n, x, y, flip, s, col){
  const m = META[n]; if (!m) return; const [, , w, h, ax, ay] = m; s = s || 1;
  let c = tinted(n, col);
  if (flip){ const k = n + col + 'f'; let f = TFLIP.get(k); if (!f){ f = document.createElement('canvas'); f.width = w; f.height = h; const q = f.getContext('2d'); q.translate(w, 0); q.scale(-1, 1); q.drawImage(c, 0, 0); TFLIP.set(k, f); } c = f; }
  g.drawImage(c, 0, 0, w, h, Math.round(x - (flip ? (w - 1 - ax) : ax)*s), Math.round(y - ay*s), w*s, h*s);
}
/* a whole figure steeped in one colour, its own light and shade over it, its layers as one picture (449: an afterimage or a
   Phantom's two images were added light a layer at a time, helm over hair over head, cape over coat, so a well dressed hero's
   came out a solid white figure). Kept by its layers, its facing and the colour; laid anchored as spr lays them */
const SHAPES = new PixelLru('figures in one colour', 3e5, c => c.width*c.height);
export function figTint(g, names, x, y, flip, col){ const k = names.join('|') + (flip ? '<' : '>') + col; let c = SHAPES.get(k);
  if (!c){ const at = m => flip ? 1 + m[4] - m[2] : -m[4], ms = names.map(n => META[n]).filter(Boolean), x0 = Math.min(0, ...ms.map(at)), y0 = Math.min(0, ...ms.map(m => -m[5])), w = Math.max(1, ...ms.map(m => at(m) + m[2])) - x0, h = Math.max(1, ...ms.map(m => m[3] - m[5])) - y0;
    const page = () => { const p = document.createElement('canvas'); p.width = w; p.height = h; return p; }, own = page(), o = own.getContext('2d');      /* (drawlint: once a figure and colour, kept in SHAPES) */
    if (flip){ o.translate(w, 0); o.scale(-1, 1); } for (const m of ms) o.drawImage(pageImg(m), m[0], m[1], m[2], m[3], flip ? w + x0 - at(m) - m[2] : at(m) - x0, -y0 - m[5], m[2], m[3]);
    c = page(); c.ax = -x0; c.ay = -y0; const q = c.getContext('2d'); q.drawImage(own, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, w, h);
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = .5; q.drawImage(own, 0, 0); own.width = own.height = 0; SHAPES.set(k, c); }
  g.drawImage(c, Math.round(x) - c.ax, Math.round(y) - c.ay); }
export { big, bigWidth, bigWrap, BIG_LINE, doubled, doubledWidth } from './bigtext.js';      // large text, the one place it is written (433)
/* speech and labels told apart at a glance (the user, 31 Oct): what someone says is a rounded bubble with a tail that
   points at the speaker; a place's name is a flat square plate (drawn where it is used); a group on the realm map
   (the Company, a squad, a rival party, travellers) wears a rounded tag in its own colour with a point towards it.
   speechBubble: the box at (x, y) w by h, its tail one clean wedge from its foot at tx down n rows (4) to a point over px
   (the speaker's head, tx when not given), however far aside or below that is (24 Dec; the owner: "speech bubbles drawn weirdly") */
export const TAIL_HALF = (i, n) => Math.round(3*(1 - i/Math.max(1, n - 1)));      // (the tail's half width at row i of n: 3, 2, 1, 0 at the usual four)
export function speechBubble(g, x, y, w, h, tx, fill, edge, px = null, n = 4){
  fill = fill || '#e8e2f2'; edge = edge || '#121018'; tx = Math.round(Math.max(x + 4, Math.min(x + w - 5, tx)));
  g.fillStyle = edge; g.fillRect(x + 1, y - 1, w - 2, h + 2); g.fillRect(x - 1, y + 1, w + 2, h - 2); g.fillRect(x, y, w, h);      // the rim, its corners rounded off
  const cx = i => px == null ? tx : Math.round(tx + (px - tx)*i/Math.max(1, n - 1));
  for (let i = 0; i < n; i++){ const half = TAIL_HALF(i, n); g.fillRect(cx(i) - half - 1, y + h + i, half*2 + 3, 1); }      // the tail's rim
  g.fillStyle = fill; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
  for (let i = 0; i < n; i++){ const half = TAIL_HALF(i, n) - 1; if (half >= 0) g.fillRect(cx(i) - half, y + h + i, half*2 + 1, 1); }
}
/* a group's tag: rounded, rimmed in the group's colour, with a point under it at x; returns its box {x, y, w, h} (the
   point included). y is the tag's top, h its height without the point (a second line in it: a squad's captain, 433) */
export function groupTag(g, x, y, w, col, back, h = 11){
  const bx = Math.round(x - w/2); col = col || '#f2c55e';
  g.fillStyle = col; g.fillRect(bx + 1, y, w - 2, h); g.fillRect(bx, y + 1, w, h - 2); g.fillRect(Math.round(x) - 2, y + h, 5, 1); g.fillRect(Math.round(x) - 1, y + h + 1, 3, 1);
  g.fillStyle = back || '#16121e'; g.fillRect(bx + 1, y + 1, w - 2, h - 2);
  return {x: bx, y, w, h: h + 2};
}
