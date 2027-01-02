/* The part-based rig (iq-m5-065, movement and scale; the user's point 3: "characters are all floating around with no
   movement frames like initially planned", and the plan's "Finish and motion": limbs, weapons and cloaks easing,
   breathing idles, follow-through, squash and stretch, blended walk, attack and cast).

   Every figure keeps its paper doll (view/gearart.js gearLayers: body, helm, armour, boots, gloves, off-hand, weapon;
   townsfolk, the household and monsters their own layers), so every rarity's look, the nine callings and the paths'
   marks stay as drawn. At its first draw a look is composited once and cut into parts by the regions in
   view/rigdata.js (head, torso, the near arm with the weapon and gloves, the far arm and cloak, two legs, the off-hand);
   a pose moves them a pixel at a time and turns the weapon arm about the shoulder. Each pose's frame is painted once,
   lit like every other figure (look C: gfx/depth.js) and kept in an LRU by look, view, pose, frame and facing, so a
   crowd costs one drawImage a figure. Seen from behind (walking up the screen) a hero or one of the people is drawn from
   their true back (iq-m5-195, tools/art/backs191.py: each layer's `<name>_bk`, composed by backLayers) and the weapon
   goes behind the body; so is a monster, its body and head or its great form (iq-m5-209, tools/art/monbacks209.py); a
   beast on its gait is drawn side-on whichever way it goes; a look with no drawn back keeps the old way, its face
   covered by the back of the head (backData).

   Cosmetic only: it reads what the unit shows (moving, its walk, its attack and cast timers, hit, downed, the leap's
   height, its work) and keeps its own clock per unit in a WeakMap; the sim's state is never written. ANIM.on = false
   brings back the old drawing (view/world.js). */
import { GL, markPainted, upCtx } from '../gfx/glbatch.js';
import { META, atlas, pageImg, pageIn } from '../gfx/draw.js';
import { backLayers, sideName } from './backs.js';
import { DEPTH, castOf, lit } from '../gfx/depth.js';
import { shadeCanvas } from '../gfx/shade.js';
import { bodyOf, bendBody, bendHem, shadeUnder } from './onebody.js';      // a monster's body bent, never cut (423's photos)
import { PixelLru, LRU_CLOCK } from '../gfx/lru.js';
import { onRest } from './memtrim.js';
import { BUILDS } from './herolook.js';
import { takeSwingDelay, blowLook } from './weight.js';      /* fights with weight: the blow's recoil, stagger and slide, trading blows in turn (iq-m5-342) */
import { sitsOnPack } from './travelkit.js';
import { PROP, squatY, FAMILY, familyOf, BRUTE, NATIVE, GAITS, ATTACKS, WINDUP, CYCLES, WORK_POSE, ATK_FRAMES, GAIT, heroStyle, heroCast, MON_STYLE, PAIRED, SIT_WORK, WALK_HOLD, WORK_RATE, ONCE, STRIDE, strideStep, strideLegs, FIGHT_SLOW, AT_EASE, BEAST_ATK, GUARD, LOOKS_LEFT } from './rigdata.js';

export const ANIM = {on: true, built: 0, looks: 0, drawn: 0, sets: 0, setMs: 0, buildMs: 0};
const WEAP = /^(hw_|mw_)/, OFF = /^ho_/, SLUNG = /^ho_ranger_(?!quiver_hip)/;      // (SLUNG: a quiver on the back, behind the body from the front; one at the hip hangs before it)
/* a slung quiver's strap across the chest, over the figure only: from the far shoulder to the near hip, a buckle on it (the
   user, 24 Dec); at(y): a drawn row on the sturdier figure, dx: a broader build's near side */
function strapOn(c, AX, at, dx){ const q = c.getContext('2d'), y0 = at(-20), y1 = at(-12), x0 = AX - 4, x1 = AX + 4 + dx; q.save(); q.globalCompositeOperation = 'source-atop';
  /* (drawlint: ten pixels or so, once as a look is composed, never a frame) */ for (let x = x0; x <= x1; x++){ const y = Math.round(y0 + (y1 - y0)*(x - x0)/(x1 - x0)); q.fillStyle = x === AX ? '#ffe9a0' : x < AX ? '#dcb07a' : '#b8854e'; q.fillRect(x, y, 1, 1); q.fillStyle = '#301a0c'; q.fillRect(x, y + 1, 1, 1); }
  q.restore(); }
/* ------------------------------------------------------------------ a look: composited once, cut into parts */
const LOOKS = new PixelLru('rig looks', 24e6,      /* (410: 16 Mpx held too few of the Guild Quarter's looks once the asset variety doubled: at night and in the rain 6 to 28 let go in 3 s and built again, 49 to 87 new canvases a second) */ L => L ? L.px : 1, (k, L) => { if (!L) return; if (L.arrs){ for (const a of L.arrs) BYARR.delete(a); L.arrs = null; } letGo(L); });      // (a look let go goes from the layers' memo too: held there by a figure kept off the screen, it stayed in memory uncounted)      // (iq-m5-325: counted honestly now, its sheets and pages with it; 2.2 million as counted before held some fifty million)
/* a look let go (iq-m5-406): marked dead and its grown pictures let go with it (its frames' sheets, its pages of legs and of
   leg pairs). A figure kept off the screen in a town still kept still held it through its layers' memo (BYARR: only a
   look's first sixteen arrays are forgotten with it), and drawn again it was put back in the cache beside the look built
   anew under the same name, so both grew pages for good, the old one uncounted (the long watch: some thirty million
   pixels of legs alive with the looks' cache holding under three). A figure that finds its look dead looks it up again */
const freeC = c => { if (c && c.width){ c.width = 0; c.height = 0; } };
function letGo(L){ L.dead = true; if (L.frs) L.frs.clear(); for (const G of [L.sheets, L.pages, L.lpages]) if (G) for (const k in G) freeC(G[k] && G[k].c); freeC(L.ppage && L.ppage.c); if (L.spare){ for (const o of L.spare) freeC(o.c); L.spare = null; }      // (419: their pixels given back at once, not when the browser next collects: a phone collects late)
  L.sheets = null; L.pages = null; L.lpages = null; L.legC = null; L.legO = null; L.pageQ = null; L.lpageQ = null; L.pairSeen = null; L.ppage = null; }
/* the last pair of legs a figure drew, kept to show while its next waits to be painted (s.lp): let go once the figure has
   not been drawn for a few seconds, or a figure kept off the screen held its page alive after its look had let it go */
const LPS = new Set(); let LPS_AT = 0;
function lpSweep(f){ if (f - LPS_AT < 60) return; LPS_AT = f; for (const s of LPS) if (f - s.lpF > 180){ s.lp = null; s.lpK = null; LPS.delete(s); } }
export const lpKept = () => LPS.size;
/* each look keeps its frames side by side on a sheet of its own for each view and facing (one image to draw a crowd's
   many poses from; grown, and its frames moved with it, when full). Frames packed into a few big shared pages were tried
   and were slower: a page written to while it is drawn from is sent to the screen whole again */
function sheetFor(L, k, w){
  const S = L.sheets || (L.sheets = {}); let sh = S[k];
  if (!sh || sh.x + w + 1 > sh.c.width){ const W = Math.min(GL.on ? 512 : 4096, Math.max(256, sh ? sh.c.width*2 : 256));      // (on the graphics chip sheets of 512 at most: they then share its pages, one texture for a crowd, not one a look)
    if (sh && sh.x + w + 1 <= W){ const c = cv(W, L.CH); c.getContext('2d').drawImage(sh.c, 0, 0); for (const f of sh.frames) f.c = c; c.__cols = sh.c.__cols; addPx(L, (W - sh.c.width)*L.CH); sh.c = c; }
    else { sh = S[k] = {c: colsOf(cv(W, L.CH)), x: 0, frames: []}; addPx(L, W*L.CH); } }
  return sh;
}
/* a look's own canvases counted as they are made, in the looks' cache too (iq-m5-325: its sheets and pages had gone
   uncounted, so the cache held some twenty times its budget) */
const addPx = (L, n) => { L.px += n; LOOKS.grow(L.key, n); };
const live = f => !!f;
/* a canvas filled in columns, each painted once and left as it is (423): __cols.x how far it is painted. The chip then holds
   only the frames drawn from it, not the sheet whole (gfx/glbatch.js drawImage); a page wiped to be filled again starts anew */
const colsOf = c => { c.__cols = {x: 0}; return c; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); if (GL.on) upCtx(c); return c; };      // (GPU mode: the figures' parts, sheets and pages, painted into one another and copied up as they walk, all in the processor's memory, 422)
const rd = c => c.getContext('2d', {willReadFrequently: true});      // canvases whose pixels are read back (kept in memory, not on the GPU)
/* the time a frame may spend cutting looks and painting new frames (ms); past it a figure is drawn the old way for that
   frame and its pose painted on a later one, so a crowd seen for the first time never stalls a phone */
export const RIG_BUDGET = {ms: 2, left: 2, at: -1};
/* (iq-m5-324a) the budget is a frame's, by the clock on the wall: keyed by the view's own time it never came back while the
   game was paused (that time stands still), so every figure not yet painted was drawn the old way, bare of its gear, for as
   long as the pause lasted */
const FRAMEN = () => globalThis.__IQ_FRAMEN != null ? globalThis.__IQ_FRAMEN : Math.floor(performance.now()/16);
const spend = () => { if (globalThis.__IQ_RIG_NOBUDGET) return true; const f = globalThis.__IQ_FRAMEN != null ? globalThis.__IQ_FRAMEN : Math.floor(performance.now()/16); if (f !== RIG_BUDGET.at){ RIG_BUDGET.at = f; RIG_BUDGET.left = RIG_BUDGET.ms; } return RIG_BUDGET.left > 0; };      /* (main.js counts the frames drawn) */
const lum = (d, i) => .3*d[i] + .59*d[i + 1] + .11*d[i + 2];
const keyOf = layers => layers.join('|') + (layers.build && layers.build !== 'normal' ? '~' + layers.build : '') + (layers.brute ? '#b' : '') + (layers.asc ? '#a' + layers.asc : '') + (layers.fit && layers.fit.length ? '^' + layers.fit.join(',') : '') + (layers.fitCol && layers.fitCol.guild ? '#g' + layers.fitCol.guild.join('') : '') + (layers.keeper ? '#k' : '');      // (a hero's fittings, iq-m5-189; a vault's keeper, keeperLayers)
const GBK = new Map();      // a great beast's back as its own layers (iq-m5-333b)
function lookOf(layers){
  const key = keyOf(layers); let L = LOOKS.get(key); if (L !== undefined) return L;
  L = null; try { L = buildLook(layers, key, layers.build); } catch (e) { L = null; if (globalThis.__IQ_RIGERR) globalThis.__IQ_RIGERR.push(String(e && e.stack || e)); }      // (a tool may ask what failed)
  if (!L && layers.some(n => META[n] && META[n][6] === 3 && !pageIn(META[n])))return undefined;      // (its page still on the way: asked again next frame, never kept as missing)
  LOOKS.set(key, L); ANIM.looks++; return L;
}
let LID = 0;      // a short name for each look (the frames' keys)
/* a build (iq-m5-082, view/herolook.js BUILDS): a row more or less at the waist (taller, shorter), a column more or less
   down the middle (broader, slighter); the weapon moves with the hand, the far-side off-hand with the height only */
function rebuild(c, dy, dx, AX, cutY){
  if (!dy && !dx) return c; const W = c.width, H = c.height, o = cv(W, H), q = o.getContext('2d');
  // rows: the part above the waist up a row (a row repeated) or down a row (a row dropped)
  if (dy > 0){ q.drawImage(c, 0, 0, W, cutY + 1, 0, -1, W, cutY + 1); q.drawImage(c, 0, cutY, W, H - cutY, 0, cutY, W, H - cutY); }
  else if (dy < 0){ q.drawImage(c, 0, 0, W, cutY, 0, 1, W, cutY); q.drawImage(c, 0, cutY + 1, W, H - cutY - 1, 0, cutY + 1, W, H - cutY - 1); }
  else q.drawImage(c, 0, 0);
  if (!dx) return o; const p = cv(W, H), r = p.getContext('2d');
  if (dx > 0){ r.drawImage(o, 0, 0, AX + 1, H, 0, 0, AX + 1, H); r.drawImage(o, AX, 0, W - AX - 1, H, AX + 1, 0, W - AX - 1, H); }
  else { r.drawImage(o, 0, 0, AX, H, 0, 0, AX, H); r.drawImage(o, AX + 1, 0, W - AX - 1, H, AX, 0, W - AX - 1, H); }
  return p;
}
/* the chunky berserker (R6 U6, view/rigdata.js BRUTE): below the neck a column repeated at each of BRUTE.cols (the parts
   outside them moved out), so every piece he wears is cut broad; the head above the neck as it is */
function widen(c, AX, AY, helm){
  if (!c) return c; const W = c.width, H = c.height, o = cv(W, H), q0 = o.getContext('2d'), ny = AY + BRUTE.neck;
  const q = {drawImage: (im, sx, sy, sw, sh, dx, dy, dw, dh) => { if (sw > 0 && sh > 0) q0.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh); }};      // (a strip of no width drawn as nothing)
  const band = (y0, h, cols) => {      // the rows y0..y0+h with a column repeated at each of cols (from the middle), the rest moved out
    const L = cols.filter(k => k < 0).sort((a, b) => b - a), Rr = cols.filter(k => k > 0).sort((a, b) => a - b);
    q.drawImage(c, AX, y0, 1, h, AX, y0, 1, h);
    let x = AX, d = 0; for (const k of L){ const to = AX + k; q.drawImage(c, to + 1, y0, x - to - 1, h, to + 1 - d, y0, x - to - 1, h); d++; q.drawImage(c, to, y0, 1, h, to - d + 1, y0, 1, h); q.drawImage(c, to, y0, 1, h, to - d, y0, 1, h); x = to; }
    q.drawImage(c, 0, y0, x, h, -d, y0, x, h);
    x = AX + 1; d = 0; for (const k of Rr){ const to = AX + k; q.drawImage(c, x, y0, to - x, h, x + d, y0, to - x, h); q.drawImage(c, to, y0, 1, h, to + d, y0, 1, h); d++; q.drawImage(c, to, y0, 1, h, to + d, y0, 1, h); x = to + 1; }
    q.drawImage(c, x, y0, W - x, h, x + d, y0, W - x, h); };
  if (helm) band(0, ny, BRUTE.head); else q.drawImage(c, 0, 0, W, ny, 0, 0, W, ny);
  band(ny, H - ny, BRUTE.cols);
  return o;
}
const HELMTOP = /^(hh_|sw_\w+_top|hp_|pf_\w+_top)/;      // (the helm and what sits on it: spread wide on the chunky berserker, R6 U6)
/* the chunky berserker's body: what is under the helm spread below the neck, the helm and its crest spread at their outer columns too */
const bruteBody = (comp, names, AX, AY) => { const i = names.findIndex(n => HELMTOP.test(n)), a = widen(comp(i < 0 ? names : names.slice(0, i)), AX, AY);
  if (i >= 0 && a){ const t = widen(comp(names.slice(i)), AX, AY, true); if (t) a.getContext('2d').drawImage(t, 0, 0); } return a; };
/* the sturdier figure (iq-m5-137, view/rigdata.js PROP): the rows cut taken out, everything above them brought down */
function squat(c, AY, rows, fam){
  if (!rows || !c) return c; const W = c.width, H = c.height, o = cv(W, H), q = o.getContext('2d'), cut = new Set(rows.map(r => AY + r));
  for (let y = 0; y < H; ){ if (cut.has(y)){ y++; continue; } let e = y; while (e + 1 < H && !cut.has(e + 1)) e++; const d = y - AY, to = AY + squatY(d, fam); q.drawImage(c, 0, y, W, e - y + 1, 0, to, W, e - y + 1); y = e + 1; }
  return o;
}
const STIFF = /^(tf_guard|tf_farmer|tf_lamplighter|tf_priest|tf_elder|tf_beggar|hs_scout)/;
const shift = (c, dx, dy) => { if (!c || !dx && !dy) return c; const o = cv(c.width, c.height); o.getContext('2d').drawImage(c, dx, dy); return o; };
/* a fitting worn (iq-m5-189, sim/fitting.js FIT): a few pixels of the craft in its own three tones, laid only over the
   figure's own pixels so it hugs the body: a fur collar (frost), oilcloth boot tops (flooded halls), an ash veil over the
   mouth (sifting ash), a silk sash at the waist (cold drafts), a sharkskin wrap at the grip (rain seeping in), a raider's
   guild colours across the chest. m: a row of
   the figure (from the feet) to the composite's row; wdx, wdy: the weapon's shift */
function fitTrim(body, weap, kinds, cols, AX, AY, m, wdx, wdy){
  const paint = (c, rows, x0, x1, col) => { if (!c) return; const q = rd(c), W = c.width, D = q.getImageData(0, 0, W, c.height), d = D.data;
    rows.forEach((y, ri) => { if (y < 0 || y >= c.height) return; for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++){ const i = (y*W + x)*4; if (d[i + 3] < 128) continue;
      const edge = x === x0 || x === x1 || d[i - 4 + 3] < 128 || d[i + 4 + 3] < 128, hx = col[ri === 0 ? (((x + y) & 1) ? 0 : 1) : edge ? 2 : 1].slice(1);
      d[i] = parseInt(hx.slice(0, 2), 16); d[i + 1] = parseInt(hx.slice(2, 4), 16); d[i + 2] = parseInt(hx.slice(4, 6), 16); } });
    q.putImageData(D, 0, 0); };
  const row = y => AY + Math.round(m(y));
  for (const k of kinds){ const C = cols && cols[k]; if (!C) continue;
    if (k === 'frost') paint(body, [row(-22), row(-21)], AX - 6, AX + 6, C);
    else if (k === 'flood') paint(body, [row(-5), row(-4)], AX - 7, AX + 7, C);
    else if (k === 'ash') paint(body, [row(-25), row(-24)], AX - 2, AX + 3, C);
    else if (k === 'draft') paint(body, [row(-10), row(-9)], AX - 6, AX + 6, C);
    else if (k === 'guild') paint(body, [row(-16), row(-15)], AX - 6, AX + 6, C);      /* a raider's guild colours across the chest (view/world.js raidLayers) */
    else if (k === 'drip' && weap){ const hx = AX + 8 + wdx, hy = AY - 13 + wdy; paint(weap, [hy - 1, hy, hy + 1], hx - 1, hx + 1, C); } }
}
/* a vault key's keeper (sim/keyguard.js; the user, 12 Dec: the key "supposed to be guarded"): the key itself hung at its belt,
   a gold sash across its chest and a faint gold edge round the whole figure, painted once into the composed look (cached
   with it, so it costs nothing a frame and adds no draw), the front and the back alike. KEEPER_MARK: the colours */
export const KEEPER_MARK = {gold: ['#fff0a0', '#e8b83a', '#8a5a14'], rim: '#ffcf5a', rimTier: 2};
function keeperMark(c, AX, AY, back, gait){ if (!c) return; const q = rd(c), W = c.width, H = c.height, D = q.getImageData(0, 0, W, H), d = D.data, op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y*W + x)*4 + 3] > 40;
  let top = H, x0 = W, x1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (op(x, y)){ if (y < top) top = y; if (x < x0) x0 = x; if (x > x1) x1 = x; } if (top >= AY) return;
  const G = KEEPER_MARK.gold.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), put = (x, y, k, any) => { if (x < 0 || y < 0 || x >= W || y >= H || (!any && !op(x, y))) return; const i = (y*W + x)*4; d[i] = G[k][0]; d[i + 1] = G[k][1]; d[i + 2] = G[k][2]; d[i + 3] = 255; };
  const h = AY - top;
  if (!gait){ // the sash: two rows from the near shoulder to the far hip, over the figure only
    const ys = AY - Math.round(h*.72), ye = AY - Math.round(h*.38), xs = AX + Math.round(h*.16)*(back ? -1 : 1), xe = AX - Math.round(h*.16)*(back ? -1 : 1), n = Math.max(1, ye - ys);
    for (let k = 0; k <= n; k++){ const x = Math.round(xs + (xe - xs)*k/n), y = ys + k; put(x, y, 0); put(x, y + 1, 1); put(x, y + 2, 2); } }
  // the key at the belt (on a beast's gait at its collar): a ring, its shank and two teeth, hung a little out from the body
  const ky = gait ? top + Math.round(h*.4) : AY - Math.round(h*.36), kx = gait ? Math.min(x1 - 2, AX + Math.round((x1 - AX)*.55)) : AX + Math.round(h*.2)*(back ? -1 : 1);
  for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]]) put(kx - 1 + dx, ky + dy, dx === 1 && dy === 0 ? 0 : 1, true);
  for (let k = 3; k <= 6; k++) put(kx, ky + k, k === 3 ? 0 : 1, true);
  put(kx + 1, ky + 5, 2, true); put(kx + 1, ky + 6, 1, true); put(kx - 1, ky + 1, 2, true);
  q.putImageData(D, 0, 0); }
/* Ascension's rim of light (R9): every empty pixel against the figure takes the calling's colour, faint from Ascension I,
   brighter at VII and X (the composed frame is cached, so it costs nothing a frame) */
function ascRim(D, W, H, col, tier){ const c = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)), a = [0, 70, 110, 160][tier] || 70, d = D.data, add = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){ const i = (y*W + x)*4; if (d[i + 3] > 40) continue;
    if (d[i + 7] > 200 || d[i - 1] > 200 || d[i + W*4 + 3] > 200 || d[i - W*4 + 3] > 200) add.push(i); }
  for (const i of add){ d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a; } }
function buildLook(layers, key, build){
  const fam = familyOf(layers); if (!fam || !atlas.complete || !atlas.width || !layers.every(n => pageIn(META[n]))) return null;
  let up = 34, down = 6, wide = 26;
  for (const n of layers){ const m = META[n]; if (!m) continue; up = Math.max(up, m[5]); down = Math.max(down, m[3] - m[5]); wide = Math.max(wide, m[2], 2*Math.max(m[4], m[2] - m[4])); }
  const CW = Math.max(64, wide + 40), AX = CW >> 1, AY = up + 14, CH = AY + down + 8;
  const comp = names => { if (!names.length) return null; const c = cv(CW, CH), q = rd(c); for (const n of names){ const m = META[n]; if (m) q.drawImage(pageImg(m), m[0], m[1], m[2], m[3], AX - m[4], AY - m[5], m[2], m[3]); } return c; };
  const bodyN = layers.filter(n => !WEAP.test(n) && !OFF.test(n)), weapN = layers.filter(n => WEAP.test(n)), offN = layers.filter(n => OFF.test(n));
  const B0 = (fam === 'hero' || fam === 'person') && BUILDS[build] || [0, 0], cutY = AY - 10, bru = fam === 'hero' && !!layers.brute, cf = bru ? 'brute' : fam, bo = bru ? BRUTE.out : 0;      // (cf: the rows and cuts the chunky berserker's own, R6 U6)
  const sq = PROP.on && !!PROP.cuts[cf], F0 = FAMILY[cf] || {}, hy = F0.near ? F0.near[1] : -13, fy = F0.far ? F0.far[1] : -11, dw = sq ? Math.round(squatY(hy, cf) - hy) : 0, dof = sq ? Math.round(squatY(fy, cf) - fy) : 0;      // (iq-m5-137: the people sturdier; what is held moves with the hand)
  const bodyC = names => bru ? bruteBody(n => rebuild(comp(n), B0[0], B0[1], AX, cutY), names, AX, AY) : rebuild(comp(names), B0[0], B0[1], AX, cutY);
  const body = squat(bodyC(bodyN), AY, sq && PROP.cuts[cf], cf), weap = shift(comp(weapN), B0[1] + bo, -B0[0] + dw), off = shift(comp(offN), -bo, -B0[0] + dof);
  if (fam === 'hero' && layers.fit && layers.fit.length) fitTrim(body, weap, layers.fit, layers.fitCol, AX, AY, y => (sq ? squatY(y, cf) : y) - B0[0], B0[1] + bo, -B0[0] + dw);      // a local craft's trim on the figure (sim/fitting.js)
  const slung = offN.some(n => SLUNG.test(n)); if (slung) strapOn(body, AX, y => AY + (sq ? squatY(y, cf) : y) - B0[0], B0[1]);
  if (layers.keeper) keeperMark(body, AX, AY, false, GAITS.includes(fam));      // a vault key's keeper (keeperMark)
  const L = {key, id: ++LID, fam, CW, CH, AX, AY, darkRow: -12, px: 0, shadowOf: bodyN.concat(offN), gait: GAITS.includes(fam), native: !!NATIVE[layers[0]]};
  const D = rd(body).getImageData(0, 0, CW, CH); if (layers.asc) ascRim(D, CW, CH, layers.ascCol, layers.asc); else if (layers.keeper) ascRim(D, CW, CH, KEEPER_MARK.rim, KEEPER_MARK.rimTier);      // Ascension's rim of light (R9)
  // the true back (iq-m5-195): the same layers' backs, built the same way (the build's rows and columns, the sturdier cut)
  // (iq-m5-209: the monsters too, their bodies and heads and the great forms, tools/art/monbacks209.py; a beast on its gait is drawn side-on and keeps it)
  const backN = !GAITS.includes(fam) && (fam === 'hero' || fam === 'person' || fam === 'child' || fam === 'mon' || fam === 'upright') ? backLayers(bodyN) : null, offB = backN && offN.length ? backLayers(offN) : null;
  /* where each kind of piece sits in the figure against its own sprite (iq-m5-408, the user's 14 Dec screenshot: a paladin's
     shield glowing a few pixels off the shield): the build's rows and columns, the brute's arms, the sturdier cut (squatY), for
     what is drawn over a piece afterwards (a glowing outline, a sheen, motes: view/gearart.js drawGearFx through gearAt) */
  const sqd = y => sq ? squatY(y, cf) - y : 0, offB0 = offB;
  L.gsh = {weap: [B0[1] + bo, -B0[0] + dw], off: [-bo, -B0[0] + dof], head: [0, -B0[0] + sqd(-28)], body: [0, -B0[0] + sqd(-12)], offB: offB0 && offB0.join() !== offN.join() ? Object.fromEntries(offN.map((n, i) => [n, offB0[i]])) : null, offS: null};
  const offS = offN.map(sideName); if (offN.length && offS.every(Boolean)){ L.gsh.offS = Object.fromEntries(offN.map((n, i) => [n, offS[i]])); L.mkS = () => rd(shift(comp(offS), -bo, -B0[0] + dof)).getImageData(0, 0, CW, CH); }      // a shield turned side-on, composed when first wanted
  L.slung = slung;
  let top = CH, bot = 0, x0 = CW, x1 = 0; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (D.data[(y*CW + x)*4 + 3] > 40){ if (y < top) top = y; if (y > bot) bot = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
  L.box = [x0 - AX, top - AY, x1 - AX, bot - AY]; L.darkRow = Math.floor((top - AY)*.36);      // the lower third a little darker (as gfx/depth.js lights a figure)
  // every monster, and every beast on its gait, is one body, bent and never cut (view/onebody.js); a great beast moves by its
  // own size: its gait's and its blow's steps, written in pixels for a hound, grow with its height (gk, iq-m5-333b)
  L.one = L.gait || fam === 'mon' || fam === 'upright' || /^skel/.test(layers[0]); L.name = layers[0];
  if (L.gait) L.gk = Math.max(1, Math.min(3, (bot - top)/30));
  else if (L.one && !L.nk && bot - top > 40) L.nk = Math.min(3, (bot - top)/36);
  if (!L.gait && NATIVE[layers[0]] > 1.2) L.nk = NATIVE[layers[0]];      /* a form drawn at its own size (R7b) moves by it: a pose's steps are a person's pixels, so on a form of twice the pixels they read half as far */
  L.D = D; L.sets = {};      // the lit parts for each view and facing, cut when first wanted (setOf)
  if (!L.gait){
    let F = FAMILY[cf];
    if (!F){ const H = Math.max(10, AY - top), k = H/30, P = FAMILY.person; F = {head: Math.round(P.head*k), arm: [Math.round(4*k), Math.round(-16*k), Math.round(-9*k)], pivot: [5*k, -16*k], back: [Math.round(-6*k), Math.round(-16*k), Math.round(-9*k)], legs: Math.round(-7*k), split: -1}; }
    if (FAMILY[layers[0]]) F = Object.assign({}, F, FAMILY[layers[0]]);      // (a form's own cuts, R7b)
    if (fam === 'mon' && !weapN.length) F = Object.assign({}, F, {arm: [99, 0, 0]});      // a monster with nothing held: its arms stay with its body
    if (B0[0] || B0[1]){ const dy = -B0[0], dx = B0[1]; F = Object.assign({}, F, {head: F.head + dy, arm: [F.arm[0] + dx, F.arm[1] + dy, F.arm[2] + dy], pivot: [F.pivot[0] + dx, F.pivot[1] + dy], back: [F.back[0], F.back[1] + dy, F.back[2] + dy], hand: F.hand && [F.hand[0] + dx, F.hand[1] + dy], far: F.far && [F.far[0], F.far[1] + dy], near: F.near && [F.near[0] + dx, F.near[1] + dy]}); }
    if (sq){ const m = y => squatY(y, cf); F = Object.assign({}, F, {head: m(F.head), arm: [F.arm[0], m(F.arm[1]), m(F.arm[2])], pivot: [F.pivot[0], m(F.pivot[1])], back: [F.back[0], m(F.back[1]), m(F.back[2])], legs: m(F.legs),
      hand: F.hand && [F.hand[0], m(F.hand[1])], far: F.far && [F.far[0], m(F.far[1])], near: F.near && [F.near[0], m(F.near[1])], sitDrop: fam === 'child' ? Math.max(1, (F.sitDrop || 2) - 1) : PROP.sitDrop, kneel: fam === 'child' ? 2 : PROP.kneel}); }      // the rig's rows on the sturdier figure
    if (fam === 'person' && STIFF.test(layers[0])) F = Object.assign({}, F, {arm: [99, 0, 0]});      // a long thing held (a spear, a pole, a fork, a staff) keeps the arm still, so it never breaks at the shoulder
    // the back is composed only when first seen from behind (backOf), so a look never seen walking away costs nothing more
    L.F = F; L.B = backN ? true : backData(L, D); L.back = !!L.B; L.trueBack = !!backN;
    if (backN) L.mkB = () => { const BC = squat(bodyC(backN), AY, sq && PROP.cuts[cf], cf); if (layers.keeper) keeperMark(BC, AX, AY, true, false); const DB = rd(BC).getImageData(0, 0, CW, CH), b = L.box; if (layers.asc) ascRim(DB, CW, CH, layers.ascCol, layers.asc); else if (layers.keeper) ascRim(DB, CW, CH, KEEPER_MARK.rim, KEEPER_MARK.rimTier);
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (DB.data[(y*CW + x)*4 + 3] > 40){ b[0] = Math.min(b[0], x - AX); b[2] = Math.max(b[2], x - AX); b[1] = Math.min(b[1], y - AY); b[3] = Math.max(b[3], y - AY); }      // (the box holds the back too)
      if (off && offB && offB.join() !== offN.join()) L.OB = rd(shift(comp(offB), -bo, -B0[0] + dof)).getImageData(0, 0, CW, CH);      // an off-hand seen from behind (a quiver on the back, a shield's back)
      L.mkB = null; return DB; };
  }
  L.weap = weap && crop(weap);
  if (off) L.OD = rd(off).getImageData(0, 0, CW, CH);
  // the frame's box: the figure with room round it for a swung weapon (frames are painted straight into it)
  L.fr = [Math.max(0, x0 - 16), Math.max(0, top - 14), Math.min(CW, x1 + 17), Math.min(CH, bot + 6)];
  if (L.weap && weapN.some(n => /_bow_|mw_bow|_u_whisper_/.test(n))) L.bow = bowOf(L, weap);
  if (L.weap){ const W = L.weap, D = W.c.getContext('2d').getImageData(0, 0, W.c.width, W.c.height).data;      // the weapon's tip (its topmost pixels): where a staff's or a blade's light comes from
    for (let y = 0; y < W.c.height && !L.tip; y++){ let n = 0, sx = 0; for (let x = 0; x < W.c.width; x++) if (D[(y*W.c.width + x)*4 + 3] > 40){ n++; sx += x; } if (n) L.tip = [W.x + sx/n, W.y + y + .5]; } }
  L.weapN = weapN; L.offN = offN;
  L.px = CW*CH*(L.B ? 7 : 5);      // (the composite, its back, and up to four sets of parts)
  return L;
}
/* a look's lit parts for a view and facing ({head, arm, back, la, lb, torso, off}), cut and lit the first time they are
   wanted; null when the frame's budget is spent (the figure is drawn the old way this frame) */
function sidePart(L, flip){ const C = L.sideP || (L.sideP = {}), k = flip ? 1 : 0; if (!C[k]){ if (!L.OS) L.OS = L.mkS(); C[k] = part(L, lightData(L, L.OS, flip), () => true, true); if (C[k]) delete C[k].img; } return C[k]; }
/* the sleeve's colour and the hand's, read once from the arm as drawn: for arms folded across the chest (paint, P.fold) */
function armTone(I){ const at = (y0, y1) => { const v = []; for (let y = y0; y < y1; y++) for (let x = 0; x < I.width; x++){ const i = (y*I.width + x)*4, d = I.data; if (d[i + 3] > 200) v.push([d[i] + d[i + 1] + d[i + 2], d[i], d[i + 1], d[i + 2]]); } v.sort((a, b) => a[0] - b[0]); return v[Math.floor(v.length*.8)] || [0, 110, 90, 70]; };
  const h = I.height, c = (q, k) => `rgb(${q.slice(1).map(n => Math.min(255, Math.round(n*k))).join()})`, s = at(0, Math.ceil(h*.6)), e = at(Math.max(0, h - 3), h); return {hi: c(s, 1.6), lo: c(s, 1.15), ol: c(s, .3), hand: c(e, 1.55)}; }
function setOf(L, view, flip, now){
  const k = (view === 'back' && L.B ? 'b' : 'f') + (flip ? '1' : '0'); if (L.sets[k]) return L.sets[k];
  if (!spend(now)) return null; const t0 = performance.now();
  if (k[0] === 'b' && L.B === true) L.B = L.mkB();      // (the true back, composed the first time it is wanted)
  const src = k[0] === 'b' ? L.B : L.D, lit = lightData(L, src, flip);
  const S = L.one ? oneParts(L, lit, k[0] === 'b') : figureParts(L, lit, L.F);
  const OD = k[0] === 'b' && L.OB ? L.OB : L.OD;
  S.off = OD ? part(L, lightData(L, OD, flip), () => true, true) : null;
  if (S.arm && S.arm.img && L.F) S.tone = armTone(S.arm.img);
  for (const k in S) if (k !== 'la' && k !== 'lb' && S[k] && S[k].img) delete S[k].img;      // (a leg's pixels kept to paint its strides whole, legOf; no other part's)
  const dt = performance.now() - t0; RIG_BUDGET.left -= dt; ANIM.sets++; ANIM.setMs += dt; return (L.sets[k] = S);
}
/* a canvas cropped to what it holds: {c, x, y} (its top-left in the look's canvas), or null when empty */
function crop(c, D){
  D = D || rd(c).getImageData(0, 0, c.width, c.height); const W = c.width, H = c.height; let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (D.data[(y*W + x)*4 + 3] > 0){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; const o = cv(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').putImageData(D, -x0, -y0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); return {c: o, x: x0, y: y0, sx: 0, sy: 0, w: o.width, h: o.height};      // (sx..h: laid as a part too, put: a weapon slung across the back was drawn with none, so not at all, iq-m5-408)
}
/* the pixels of D that pass test(rx, ry) as a part */
function part(L, D, test, full){
  const W = L.CW, d = D.data, [bx0, by0, bx1, by1] = full ? [-L.AX, -L.AY, L.CW - 1 - L.AX, L.CH - 1 - L.AY] : L.box, keep = [];      // (scanned over the figure's own box only)
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = L.AY + by0; y <= L.AY + by1; y++) for (let x = L.AX + bx0; x <= L.AX + bx1; x++){ const i = (y*W + x)*4; if (d[i + 3] === 0 || !test(x - L.AX, y - L.AY)) continue; keep.push(x, y); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (!keep.length) return null; const w = x1 - x0 + 1, h = y1 - y0 + 1, out = new ImageData(w, h), o = out.data;
  for (let k = 0; k < keep.length; k += 2){ const i = (keep[k + 1]*W + keep[k])*4, j = ((keep[k + 1] - y0)*w + keep[k] - x0)*4; o[j] = d[i]; o[j + 1] = d[i + 1]; o[j + 2] = d[i + 2]; o[j + 3] = d[i + 3]; }
  /* laid on the look's page of parts at its own height (iq-m5-404, Highmoor on the user's iPhone: a canvas for every part
     of every new look, some thirty canvases a second in a busy town); a page full, the next one begun, kept with the look */
  let pg = L.ppage; if (!pg || pg.x + w + 1 > pg.c.width){ pg = L.ppage = {c: cv(Math.max(256, w + 1), L.CH), x: 0}; }      /* (counted already in the look's size: its four sets of parts) */
  const sx = pg.x; pg.x += w + 1; pg.c.getContext('2d').putImageData(out, sx, y0); return {c: pg.c, sx, sy: y0, w, h, x: x0, y: y0, img: out};      // (img: its pixels, kept for a leg only, setOf)
}
function figureParts(L, D, F){
  const inArm = (rx, ry) => rx >= F.arm[0] && ry >= F.arm[1] && ry <= F.arm[2], inBack = (rx, ry) => rx <= F.back[0] && ry >= F.back[1] && ry <= F.back[2];
  return {
    head: part(L, D, (rx, ry) => ry <= F.head && !inArm(rx, ry)),
    arm: part(L, D, (rx, ry) => ry > F.head && inArm(rx, ry)),
    back: part(L, D, (rx, ry) => ry > F.head && ry < F.legs && inBack(rx, ry) && !inArm(rx, ry)),
    la: part(L, D, (rx, ry) => ry >= F.legs && rx <= F.split),
    lb: part(L, D, (rx, ry) => ry >= F.legs && rx > F.split),
    torso: part(L, D, (rx, ry) => ry > F.head && ry < F.legs && !inArm(rx, ry) && !inBack(rx, ry))};
}
/* a monster or a beast: its lit pixels whole (pix), what the bend needs of it (B, view/onebody.js, one for each side seen), its
   weapon's arm where it holds one, and its legs' pixels, each side's together, two rows of the body with them so they lie
   under its edge */
function oneBody(L, back){ const W = L.CW, k = back ? 'b' : 'f', C = L.bodies || (L.bodies = {}); if (C[k]) return C[k];
  if (back && L.B === true) L.B = L.mkB(); const d = (back ? L.B : L.D).data; let x0 = W, y0 = L.CH, x1 = 0, y1 = 0; for (let y = 0; y < L.CH; y++) for (let x = 0; x < W; x++) if (d[(y*W + x)*4 + 3] > 40){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return (C[k] = bodyOf(d, W, L.CH, [x0, y0, x1, y1], L.name + (back && L.trueBack ? '_bk' : ''), L.gait ? null : L.F, L.AX, L.AY, L.fam === 'swarm')); }
function oneParts(L, lit, back){
  const B = oneBody(L, back), F = L.F, S = {B, pix: new Uint32Array(lit.data.buffer.slice(0))}, X = L.AX, Y = L.AY;
  if (F && L.weap) S.arm = part(L, lit, (rx, ry) => rx >= F.arm[0] && ry >= F.arm[1] && ry <= F.arm[2]);
  if (B.kind === 'legs') for (const [n, side] of [['la', 0], ['lb', 1]]){ const own = B.legs.filter(l => l.side === side), at = (x, y) => { const m = B.mask[(y - B.y0)*B.Wd + x - B.x0]; return m > 0 && B.legs[m - 1].side === side; };
    S[n] = own.length ? part(L, lit, (rx, ry) => { const x = rx + X, y = ry + Y; return x >= B.x0 && x < B.x0 + B.Wd && y <= B.sole && (y >= B.h ? at(x, y) : y >= B.h - 2 && at(x, B.h)); }) : null; }
  return S; }
/* from behind: the face covered by the back of the head (hair, a hood, a helm's back), read off the colours round it;
   null when the figure shows no face (helmed, masked, a skull) */
const EYES = new Set(['42,22,14', '37,20,13']);
function backData(L, D){
  const W = L.CW, d = D.data, F = L.F, at = (x, y) => (y*W + x)*4, key = i => d[i] + ',' + d[i + 1] + ',' + d[i + 2];
  let ex0 = 99, ex1 = -1, ey0 = 99;
  for (let ry = F.head - 10; ry <= F.head + 1; ry++) for (let rx = -6; rx <= 8; rx++){ const i = at(L.AX + rx, L.AY + ry); if (d[i + 3] > 40 && EYES.has(key(i))){ ex0 = Math.min(ex0, rx); ex1 = Math.max(ex1, rx); ey0 = Math.min(ey0, ry); } }
  if (ex1 < 0) return null;
  const skin = i => { const r = d[i], g = d[i + 1], b = d[i + 2]; return r > 70 && r >= g && g >= b && r - b > 28 && g - b < 75 && r - g < 70; };      // (every tone, iq-m5-082)
  const white = i => d[i] > 225 && d[i + 1] > 215 && d[i + 2] > 200;
  const count = (rows, xs) => { const n = new Map(); for (const ry of rows) for (const rx of xs){ const i = at(L.AX + rx, L.AY + ry); if (d[i + 3] < 200 || skin(i) || EYES.has(key(i))) continue; const l = lum(d, i); if (l < 45 || l > 235) continue; n.set(key(i), (n.get(key(i)) || 0) + 1); } let best = null, bn = 0; for (const [k, v] of n) if (v > bn){ best = k; bn = v; } return best; };
  const rng = (a, b) => { const o = []; for (let v = a; v <= b; v++) o.push(v); return o; };
  // the back of the head in the head's own dominant colour away from the face (hair, a hood, a hat's brim, a helm)
  const hair = count(rng(F.head - 14, ey0 - 1), rng(-8, 9)) || count(rng(ey0 - 1, ey0 + 2), rng(ex0 - 6, ex0 - 2)) || '74,48,32';
  const [hr, hg, hb] = hair.split(',').map(Number), mix = (k, t) => [hr + (t - hr)*k, hg + (t - hg)*k, hb + (t - hb)*k].map(Math.round);
  const out = new ImageData(new Uint8ClampedArray(d), W, L.CH), o = out.data;
  for (let ry = ey0 - 2; ry <= F.head + 1; ry++) for (let rx = ex0 - 4; rx <= ex1 + 3; rx++){
    const i = at(L.AX + rx, L.AY + ry); if (d[i + 3] < 40) continue;
    const eye = EYES.has(key(i)), face = skin(i) || eye || white(i) || d[i] > 180 && d[i + 1] > 170 && d[i + 2] > 150 && Math.abs(d[i] - d[i + 2]) < 50; if (!face) continue;
    const c = ry <= ey0 - 1 ? mix(.16, 255) : ry >= ey0 + 3 ? mix(.3, 0) : ry >= ey0 + 2 ? mix(.16, 0) : (rx + ry) % 3 === 0 ? mix(.12, 0) : [hr, hg, hb];      // lighter at the crown, darker at the nape, a strand or two
    o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255; }
  return out;
}
/* a bow's string: its column, ends and colour, and the bow drawn without it (for the draw) */
function bowOf(L, weap){
  const W = L.CW, H = L.CH, D = rd(weap).getImageData(0, 0, W, H), d = D.data; let x0 = W;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y*W + x)*4 + 3] > 40 && x < x0) x0 = x;
  if (x0 >= W) return null; let best = x0, bn = -1, y0 = H, y1 = -1, col = '220,214,196';
  for (const x of [x0, x0 + 1, x0 + 2]){ let n = 0; for (let y = 0; y < H; y++){ const i = (y*W + x)*4; if (d[i + 3] > 40 && lum(d, i) > 150) n++; } if (n > bn){ bn = n; best = x; } }
  for (let y = 0; y < H; y++){ const i = (y*W + best)*4; if (d[i + 3] > 40){ if (y < y0) y0 = y; y1 = y; if (lum(d, i) > 150) col = `${d[i]},${d[i + 1]},${d[i + 2]}`; } }
  const cut = new ImageData(new Uint8ClampedArray(d), W, H); for (let y = y0 + 2; y <= y1 - 2; y++) for (let x = x0; x <= best; x++) cut.data[(y*W + x)*4 + 3] = 0;
  const c = cv(W, H); c.getContext('2d').putImageData(cut, 0, 0);
  return {x: best, y0, y1, col: `rgb(${col})`, cut: crop(c, cut)};
}

/* ------------------------------------------------------------------ poses */
const lerpA = (a, b, k) => !a && !b ? null : (a = a || [0, 0, 0], b = b || [0, 0, 0], a.map((v, i) => v + ((b[i] || 0) - v)*k));
const POSE_KEYS = ['g', 'hd', 'ar', 'bk', 'o', 'la', 'lb'];
/* an attack's pose at its time k (0..1), eased between its keys */
function atPose(A, k){
  const K = A.keys; let i = 0; while (i < K.length - 2 && K[i + 1].t <= k) i++; const a = K[i], b = K[i + 1] || a, u = b.t > a.t ? Math.max(0, Math.min(1, (k - a.t)/(b.t - a.t))) : 0, e = u*u*(3 - 2*u), P = {};
  for (const n of POSE_KEYS){ const v = lerpA(a[n], b[n], e); if (v) P[n] = v; }
  if (a.sq || b.sq){ const A0 = a.sq || [1, 1], B0 = b.sq || [1, 1]; P.sq = [A0[0] + (B0[0] - A0[0])*e, A0[1] + (B0[1] - A0[1])*e]; }
  if (a.pull != null || b.pull != null) P.pull = Math.round((a.pull || 0) + ((b.pull || 0) - (a.pull || 0))*e);
  return P;
}
const merge = (A, B) => { const P = Object.assign({}, A); for (const k in B){ if (Array.isArray(B[k]) && Array.isArray(P[k])) P[k] = P[k].map((v, i) => v + (B[k][i] || 0)); else if (P[k] == null) P[k] = B[k]; } return P; };
const R = a => a ? a.map(v => Math.round(v)) : [0, 0];

/* ------------------------------------------------------------------ a frame painted */
/* a frame painted on one shared scratch canvas, then copied out cropped to what was drawn (the box each part covers,
   through whatever turn it was drawn with): {c, x, y} with x, y its top-left in the look's canvas as drawn */
const SCR = {c: null};
/* things held in the hand (iq-m5-083, view/perform.js), drawn at the hand in the arm's turn: (q, hand x, hand y, ext) */
const TOOL = {
  book: (q, x, y, ext) => { ext(x - 3, y - 1, 8, 6); q.fillStyle = '#4a2416'; q.fillRect(x - 3, y, 8, 5); q.fillStyle = '#efe6cc'; q.fillRect(x - 2, y, 6, 4); q.fillStyle = '#c9bc98'; q.fillRect(x + 1, y, 1, 4); q.fillStyle = '#7a3a22'; q.fillRect(x - 3, y + 4, 8, 1); q.fillStyle = '#fff8e4'; q.fillRect(x - 2, y, 2, 1); },
  bread: (q, x, y, ext) => { ext(x - 1, y - 1, 5, 4); q.fillStyle = '#7a4a1e'; q.fillRect(x - 1, y, 5, 3); q.fillStyle = '#c4843e'; q.fillRect(x - 1, y - 1, 4, 3); q.fillStyle = '#e8b06a'; q.fillRect(x, y - 1, 2, 1); },
  coin: (q, x, y, ext) => { ext(x, y, 3, 3); q.fillStyle = '#a8781e'; q.fillRect(x, y + 1, 3, 2); q.fillStyle = '#f2c55e'; q.fillRect(x, y, 2, 2); q.fillStyle = '#fff2a8'; q.fillRect(x, y, 1, 1); },
  // using the furniture (iq-m5-155): a hatchet for splitting logs, a cloth for wiping a table or a counter
  axe: (q, x, y, ext) => { ext(x - 2, y - 9, 6, 11); q.fillStyle = '#5a3a1e'; q.fillRect(x, y - 7, 1, 9); q.fillStyle = '#8a6238'; q.fillRect(x, y - 7, 1, 3); q.fillStyle = '#4a4a52'; q.fillRect(x + 1, y - 9, 3, 4); q.fillStyle = '#b8bcc6'; q.fillRect(x + 3, y - 9, 1, 4); q.fillStyle = '#6a6a74'; q.fillRect(x - 1, y - 8, 1, 2); },
  cloth: (q, x, y, ext) => { ext(x - 2, y, 6, 4); q.fillStyle = '#9a8c70'; q.fillRect(x - 2, y + 1, 6, 3); q.fillStyle = '#e8dfc6'; q.fillRect(x - 1, y, 5, 3); q.fillStyle = '#c9bc98'; q.fillRect(x, y + 2, 3, 1); },
  // a Quarter's free time and chores (iq-m5-168): a clay pipe, a fan of cards, a broom of birch twigs (the fishing rod is
  // drawn upright in paint's arm, below: its line hangs straight down whichever way the arm turns)
  pipe: (q, x, y, ext) => { ext(x - 1, y - 2, 5, 4); q.fillStyle = '#3a2416'; q.fillRect(x - 1, y, 3, 1); q.fillStyle = '#6a4226'; q.fillRect(x + 1, y - 2, 2, 3); q.fillStyle = '#9a6a3e'; q.fillRect(x + 1, y - 2, 1, 1); q.fillStyle = '#e07a3a'; q.fillRect(x + 2, y - 2, 1, 1); },
  cards: (q, x, y, ext) => { ext(x - 2, y - 3, 7, 5); q.fillStyle = '#7a705e'; q.fillRect(x - 2, y - 2, 2, 4); q.fillRect(x + 1, y - 3, 2, 4); q.fillRect(x + 3, y - 2, 2, 4);
    q.fillStyle = '#f2ead8'; q.fillRect(x - 2, y - 2, 1, 3); q.fillRect(x + 1, y - 3, 1, 3); q.fillRect(x + 3, y - 2, 1, 3); q.fillStyle = '#c0362c'; q.fillRect(x + 1, y - 2, 1, 1); q.fillStyle = '#2a2430'; q.fillRect(x + 3, y - 1, 1, 1); },
  broom: (q, x, y, ext) => { ext(x - 3, y - 6, 7, 21); q.fillStyle = '#6a4a2a'; q.fillRect(x, y - 6, 1, 16); q.fillStyle = '#9a7246'; q.fillRect(x, y - 6, 1, 5);
    q.fillStyle = '#4a3a22'; q.fillRect(x - 1, y + 9, 3, 1); q.fillStyle = '#8a7240'; q.fillRect(x - 2, y + 10, 5, 3); q.fillStyle = '#b89a5a'; q.fillRect(x - 2, y + 10, 2, 2); q.fillStyle = '#6a5630'; q.fillRect(x - 3, y + 13, 7, 1); q.fillRect(x + 2, y + 11, 1, 2); },
  // the Quarter's builders (iq-m5-198): a mason's mallet (its ash handle, the beech head), a dressed block of the Quarter's
  // grey stone, the gin pole's rope running up from the fists, a hand saw's blade out in front
  mallet: (q, x, y, ext) => { ext(x - 3, y - 8, 7, 10); q.fillStyle = '#6a4a2a'; q.fillRect(x, y - 5, 1, 7); q.fillStyle = '#9a7246'; q.fillRect(x, y - 5, 1, 2); q.fillStyle = '#7a5a36'; q.fillRect(x - 2, y - 8, 5, 3); q.fillStyle = '#b8925e'; q.fillRect(x - 2, y - 8, 4, 1); q.fillStyle = '#4e3620'; q.fillRect(x - 2, y - 6, 5, 1); },
  block: (q, x, y, ext) => { ext(x - 4, y - 3, 9, 7); q.fillStyle = '#585262'; q.fillRect(x - 4, y - 2, 9, 6); q.fillStyle = '#837d8b'; q.fillRect(x - 4, y - 3, 8, 5); q.fillStyle = '#9a94a0'; q.fillRect(x - 4, y - 3, 8, 1); q.fillStyle = '#6e6878'; q.fillRect(x + 1, y - 2, 1, 4); },
  rope: (q, x, y, ext) => { ext(x - 1, y - 16, 3, 22); q.fillStyle = '#8a7450'; q.fillRect(x, y - 16, 1, 22); q.fillStyle = '#c8b080'; for (let k = -15; k < 6; k += 3) q.fillRect(x, y + k, 1, 1); },
  saw: (q, x, y, ext) => { ext(x - 1, y - 2, 11, 5); q.fillStyle = '#6a4a2a'; q.fillRect(x - 1, y - 1, 3, 3); q.fillStyle = '#9aa0ac'; q.fillRect(x + 2, y, 8, 2); q.fillStyle = '#d0d4dc'; q.fillRect(x + 2, y, 8, 1); q.fillStyle = '#5c606c'; for (let k = 3; k < 10; k += 2) q.fillRect(x + k, y + 2, 1, 1); },
  bowl: (q, x, y, ext) => { ext(x - 2, y - 2, 7, 6); q.fillStyle = '#4a2c18'; q.fillRect(x - 2, y, 7, 3); q.fillRect(x - 1, y + 3, 5, 1); q.fillStyle = '#9a6438'; q.fillRect(x - 2, y, 5, 2); q.fillStyle = '#c98c52'; q.fillRect(x - 2, y, 2, 1); q.fillStyle = '#b8612e'; q.fillRect(x - 1, y - 1, 5, 1); q.fillStyle = '#e8a85e'; q.fillRect(x, y - 1, 2, 1); },      // a wooden bowl of stew (437)
  /* small mishaps (28 Dec): a board of bread and cheese, a wooden pail brim full, a scoop of flour, a snowball */
  board: (q, x, y, ext) => { ext(x - 4, y - 4, 11, 7); q.fillStyle = '#4a2c18'; q.fillRect(x - 4, y + 1, 11, 2); q.fillStyle = '#9a6e3e'; q.fillRect(x - 4, y, 11, 2); q.fillStyle = '#7a4a1e'; q.fillRect(x - 3, y - 2, 6, 2); q.fillStyle = '#d0924a'; q.fillRect(x - 3, y - 3, 5, 2); q.fillStyle = '#efbc78'; q.fillRect(x - 2, y - 3, 2, 1); q.fillStyle = '#c89a2e'; q.fillRect(x + 3, y - 2, 3, 2); q.fillStyle = '#f4d468'; q.fillRect(x + 3, y - 2, 3, 1); },
  pail: (q, x, y, ext) => { ext(x - 4, y, 9, 10); q.fillStyle = '#6a6470'; q.fillRect(x - 3, y + 1, 1, 2); q.fillRect(x + 3, y + 1, 1, 2); q.fillRect(x - 2, y, 5, 1); q.fillStyle = '#4a2f1a'; q.fillRect(x - 4, y + 3, 9, 4); q.fillRect(x - 3, y + 7, 7, 2); q.fillStyle = '#94683c'; q.fillRect(x - 3, y + 4, 4, 4); q.fillStyle = '#7a5230'; q.fillRect(x + 1, y + 4, 3, 4); q.fillStyle = '#a7a2ae'; q.fillRect(x - 4, y + 5, 9, 1); q.fillStyle = '#8fc3e6'; q.fillRect(x - 3, y + 3, 7, 1); q.fillStyle = '#dff2ff'; q.fillRect(x - 2, y + 3, 2, 1); },
  scoop: (q, x, y, ext) => { ext(x - 2, y - 4, 8, 7); q.fillStyle = '#5a3a1e'; q.fillRect(x - 1, y, 3, 1); q.fillStyle = '#8a6238'; q.fillRect(x + 1, y - 1, 5, 3); q.fillStyle = '#ece2cf'; q.fillRect(x + 1, y - 3, 5, 2); q.fillStyle = '#fffaf0'; q.fillRect(x + 2, y - 4, 3, 2); },
  snowball: (q, x, y, ext) => { ext(x - 1, y - 1, 5, 5); q.fillStyle = '#b4c6da'; q.fillRect(x - 1, y, 4, 3); q.fillStyle = '#ffffff'; q.fillRect(x - 1, y - 1, 3, 3); },
  sack: (q, x, y, ext) => { ext(x - 4, y - 9, 9, 9); q.fillStyle = '#5a4022'; q.fillRect(x - 4, y - 7, 9, 7); q.fillStyle = '#9a7a46'; q.fillRect(x - 3, y - 8, 7, 7); q.fillStyle = '#b8955a'; q.fillRect(x - 3, y - 8, 3, 2); q.fillStyle = '#4a3a20'; q.fillRect(x, y - 9, 2, 2); }
};
const RIG_RM = (() => { try { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e){ return false; } })();
/* which of AT_EASE an animal is at now and how far through it: its own phase spreads a herd so none moves in step */
const EASE_T = AT_EASE.reduce((a, q) => a + q[1], 0);
export function easeAt(now, ph){ const T = now + ph*97.3, k = Math.floor(T/EASE_T), off = (k*7 + Math.floor(ph*13)) % AT_EASE.length; let t = T - k*EASE_T;
  for (let i = 0; i < AT_EASE.length; i++){ const q = AT_EASE[(i + off) % AT_EASE.length]; if (t < q[1]) return [q[0], (t*q[2]) % 1]; t -= q[1]; }
  return ['idle', 0]; }
/* bent at the hip (28 Dec): n pixels at the height of the head, each row above the hip shifted whole by its share, so the
   back curves and nothing opens; what is slung or in hand goes with it */
function bendUp(c, q, L, n, hip, bb){ if (!SCR.b || SCR.b.width < c.width || SCR.b.height < c.height) SCR.b = cv(c.width, c.height); const b = SCR.b, z = b.getContext('2d'), h = Math.min(Math.round(hip), L.CH), top = Math.max(0, Math.floor(bb[1])), span = Math.max(8, h - L.AY + 30); q.setTransform(1, 0, 0, 1, 0, 0);
  z.clearRect(0, 0, b.width, b.height); z.drawImage(c, 0, 0); q.clearRect(0, 0, L.CW, h);
  for (let y = top; y < h; ){ const s = Math.round(n*Math.min(1.15, (h - y)/span)); let e = y + 1; while (e < h && Math.round(n*Math.min(1.15, (h - e)/span)) === s) e++; q.drawImage(b, 0, y, L.CW, e - y, s, y, L.CW, e - y); y = e; }
  if (n > 0) bb[2] += n*1.15 + 1; else bb[0] += n*1.15 - 1; }
function paint(L, view, flip, P, mode, side){
  if (!SCR.c || SCR.c.width < L.CW || SCR.c.height < L.CH){ SCR.c = cv(Math.max(L.CW, SCR.c ? SCR.c.width : 0), Math.max(L.CH, SCR.c ? SCR.c.height : 0)); }
  const c = SCR.c, q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, L.CW, L.CH); q.imageSmoothingEnabled = false;
  if (flip){ q.translate(L.CW, 0); q.scale(-1, 1); }      // (mirrored about the look's own middle)
  const BASE = flip ? {a: -1, b: 0, c: 0, d: 1, e: L.CW, f: 0} : {a: 1, b: 0, c: 0, d: 1, e: 0, f: 0}; let Mt = BASE;
  const bb = [1e9, 1e9, -1e9, -1e9], ext = (x, y, w, h) => { const M = Mt; for (const [u, v] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]){ const X = M.a*u + M.c*v + M.e, Y = M.b*u + M.d*v + M.f; if (X < bb[0]) bb[0] = X; if (Y < bb[1]) bb[1] = Y; if (X > bb[2]) bb[2] = X; if (Y > bb[3]) bb[3] = Y; } };
  const body = mode !== 'weap', weapon = mode !== 'body';
  const S = L.sets[(view === 'back' && L.B ? 'b' : 'f') + (flip ? '1' : '0')], g = R(P.g), hd = R(P.hd), bk = R(P.bk), o = R(P.o), up = P.up ? 1 : 0;
  const OFFP = side ? sidePart(L, flip) : S.off, offAt = () => put(OFFP, g[0] + bk[0] + o[0], uy - up + bk[1] + o[1]);
  const put = (p, dx, dy, sy0, sy1) => { if (!p || !body) return; if (sy0 == null){ ext(p.x + dx, p.y + dy, p.w, p.h); return q.drawImage(p.c, p.sx, p.sy, p.w, p.h, p.x + dx, p.y + dy, p.w, p.h); }
    const a = Math.max(0, sy0 - p.y), b = Math.min(p.h, sy1 - p.y + 1); if (b > a){ ext(p.x + dx, p.y + a + dy, p.w, b - a); q.drawImage(p.c, p.sx, p.sy + a, p.w, b - a, p.x + dx, p.y + a + dy, p.w, b - a); } };
  const cut = () => { const x0 = Math.max(0, Math.floor(bb[0])), y0 = Math.max(0, Math.floor(bb[1])), x1 = Math.min(L.CW, Math.ceil(bb[2])), y1 = Math.min(L.CH, Math.ceil(bb[3]));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), sh = sheetFor(L, view + (flip ? 'f' : ''), w), sx = sh.x; sh.x += w + 1;
    if (x1 > x0 && y1 > y0){ const v0 = sh.c.__v; sh.c.getContext('2d').drawImage(c, x0, y0, w, h, sx, y0, w, h); markPainted(sh.c, v0, sx, y0, w, h); } sh.c.__cols.x = sh.x;      // (the chip sends the new frame alone, not its sheet)
    const F = {c: sh.c, sx, sy: y0, w, h, x: x0, y: y0}; sh.frames.push(F); return F; };
  const legY = L.F ? L.AY + L.F.legs : 0, sd = L.F && L.F.sitDrop || 0, kd = L.F && L.F.kneel || 3, low = P.kneel ? kd : P.sit ? sitLow(P, L.F) : P.low || 0, uy = g[1] + low;
  // the near arm and the weapon about the shoulder (behind the body when seen from behind)
  const arm = () => { if (L.gait) return; const ar = P.ar || [0, 0, 0], F = L.F, px = L.AX + F.pivot[0] + g[0], py = L.AY + F.pivot[1] + uy - up;
    if (P.tool === 'lute' && weapon){ const lx = Math.round(px - 2), ly = Math.round(py + 6); ext(lx - 9, ly - 8, 15, 14);      // a lute held across the body, its neck up to the far shoulder (iq-m5-076)
      q.fillStyle = '#3a2414'; q.fillRect(lx - 1, ly - 1, 6, 6); q.fillRect(lx, ly - 2, 4, 8); q.fillStyle = '#a86a32'; q.fillRect(lx, ly, 4, 4); q.fillRect(lx + 1, ly - 1, 2, 6); q.fillStyle = '#d89a52'; q.fillRect(lx, ly, 2, 1);
      q.fillStyle = '#2a1a0e'; q.fillRect(lx + 1, ly + 1, 2, 2); q.fillStyle = '#5a3a1e'; for (let k = 1; k <= 7; k++) q.fillRect(lx - k, ly - 1 - Math.round(k*.85), 1, 2); q.fillStyle = '#3a2414'; q.fillRect(lx - 9, ly - 8, 2, 2); }
    q.save(); q.translate(Math.round(ar[1] || 0), Math.round(ar[2] || 0)); if (ar[0]){ q.translate(px, py); q.rotate(ar[0]); q.translate(-px, -py); } Mt = q.getTransform();
    if (P.fold && S.tone){ if (body){ const T = S.tone, x = px - 10, y = py + 1; ext(x - 1, y - 1, 12, 7); q.fillStyle = T.ol; q.fillRect(x, y - 1, 10, 1); q.fillRect(x - 1, y, 12, 4); q.fillRect(x, y + 4, 10, 1); q.fillStyle = T.hi; q.fillRect(x, y, 8, 1); q.fillStyle = T.lo; q.fillRect(x, y + 1, 8, 1); q.fillStyle = T.hand; q.fillRect(x + 8, y, 2, 2); q.fillStyle = T.lo; q.fillRect(x + 2, y + 3, 8, 1); q.fillStyle = T.hand; q.fillRect(x, y + 2, 2, 2); } }      /* (arms folded: one forearm laid over the other) */
    else put(S.arm, g[0], uy - up);
    const W = P.pull && L.bow ? L.bow.cut : L.weap; if (!P.stow && W && weapon){ ext(W.x + g[0], W.y + uy - up, W.c.width, W.c.height); q.drawImage(W.c, W.x + g[0], W.y + uy - up); }
    const HD = F.hand ? [F.hand[0] - 3, F.hand[1] - 1] : [F.pivot[0], F.pivot[1]];      // (the tools sit in the hand: the old figures' pivot was the elbow)
    if (P.tool === 'hammer' && weapon){ const hx = Math.round(L.AX + HD[0] + g[0] + 3), hy = Math.round(L.AY + HD[1] + uy - up + 1); ext(hx - 1, hy - 7, 4, 9); q.fillStyle = '#6a4a2a'; q.fillRect(hx, hy - 5, 1, 7); q.fillStyle = '#4a4a52'; q.fillRect(hx - 1, hy - 7, 4, 2); q.fillStyle = '#9a9aa6'; q.fillRect(hx - 1, hy - 7, 4, 1); }
    if (P.tool === 'tankard' && weapon){ const hx = Math.round(L.AX + HD[0] + g[0] + 1), hy = Math.round(L.AY + HD[1] + uy - up + (F.hand ? 0 : 7)); ext(hx - 1, hy - 1, 5, 6); q.fillStyle = '#4a3320'; q.fillRect(hx - 1, hy, 4, 5); q.fillStyle = '#8a6238'; q.fillRect(hx, hy, 2, 4); q.fillStyle = '#9a9aa6'; q.fillRect(hx - 1, hy + 1, 4, 1); q.fillStyle = '#efe6cc'; q.fillRect(hx - 1, hy - 1, 4, 1); q.fillStyle = '#4a3320'; q.fillRect(hx + 3, hy + 1, 1, 2); }      // a tankard, its froth on top (iq-m5-076)
    if (P.tool && weapon && TOOL[P.tool]){ const hx = Math.round(L.AX + HD[0] + g[0] + 1), hy = Math.round(L.AY + HD[1] + uy - up + (F.hand ? 0 : 7)); TOOL[P.tool](q, hx, hy, ext); }      // what is in the hand (iq-m5-083): a book, a loaf, a coin, a sack
    if (P.tool === 'rod' && weapon){ const hx = Math.round(L.AX + HD[0] + g[0] + 1), hy = Math.round(L.AY + HD[1] + uy - up + (F.hand ? 0 : 7)), lift = P.rod || 0, Mk = Mt;      // a fishing rod (iq-m5-168): held out over the water, its line straight down to the float, whichever way the arm is turned
      q.save(); q.translate(hx, hy); if (ar[0]) q.rotate(-ar[0]); Mt = q.getTransform(); const tx = 16, ty = -12 - lift;
      ext(-1, ty - 1, 18, 20 - ty); for (let k = 0; k <= 16; k++){ const y = Math.round(ty*k/16); q.fillStyle = k < 5 ? '#4a2c18' : k < 11 ? '#7a5430' : '#a8845a'; q.fillRect(k, y, 1, 1); }
      q.fillStyle = 'rgba(214,210,196,.8)'; for (let y = ty + 1; y < 4; y++) q.fillRect(tx, y, 1, 1); const fy = 4 + (P.bob ? 1 : 0); q.fillStyle = '#f2ead8'; q.fillRect(tx, fy, 1, 1); q.fillStyle = '#d0402c'; q.fillRect(tx, fy + 1, 1, 2);
      q.restore(); Mt = Mk; }
    if (P.pull && L.bow && weapon){ const B = L.bow, sx = B.x + g[0] + .5, gy = L.AY + F.pivot[1] + 2 + uy - up + .5, nx = sx - P.pull; ext(nx - 2, B.y0, sx - nx + 14, B.y1 - B.y0 + 2); q.strokeStyle = B.col; q.lineWidth = 1; q.beginPath(); q.moveTo(sx, B.y0 + 1 + uy - up); q.lineTo(nx, gy); q.lineTo(sx, B.y1 - 1 + uy - up); q.stroke();
      q.fillStyle = '#7a5530'; q.fillRect(Math.round(nx), Math.round(gy - .5), 9, 1); q.fillStyle = '#c8ccd4'; q.fillRect(Math.round(nx) + 9, Math.round(gy - .5) - 1, 2, 3); q.fillStyle = '#e8e2d0'; q.fillRect(Math.round(nx) - 1, Math.round(gy - .5) - 1, 2, 1); }
    q.restore(); Mt = BASE; };
  if (L.one) { if (view === 'back') arm();
    if (body) onePaint(L, S, P, flip, q, bb); put(S.off, g[0] + bk[0] + o[0], uy - up + bk[1] + o[1]); if (view !== 'back') arm(); return cut(); }
  if (view === 'back') arm(); else if ((L.slung || P.ob) && !P.ground) offAt();      // (a quiver on the back: the farthest thing there is from the front)
  if (P.ground && L.F){ if (view !== 'back') put(OFFP, g[0] - 4, 4);      // sat by the road: what they carry is put down, the shield against the pack, the weapon on the grass
    if (L.weap){ const F = L.F; q.save(); q.translate(L.AX + 1, L.AY - 3); q.rotate(-Math.PI/2 + .12); q.translate(-L.AX - (F.hand ? F.hand[0] : F.pivot[0]), -L.AY - (F.hand ? F.hand[1] : F.pivot[1])); Mt = q.getTransform(); put(L.weap, 0, 0); q.restore(); Mt = BASE; } }
  else if (P.stow && L.weap && L.F){ const F = L.F, px = L.AX + F.pivot[0], py = L.AY + F.pivot[1]; q.save(); q.translate(-4 - (P.sl || 0) + g[0], uy - 3); q.translate(px, py); q.rotate(-.75); q.translate(-px, -py); Mt = q.getTransform(); put(L.weap, 0, 0); q.restore(); Mt = BASE; }      // slung across the back
  // a stool under one sat at their work (iq-m5-155: a loom, a spinning wheel): three legs and a round seat at the hip's
  // height, drawn before the legs so the thighs lie over it
  if (P.stool && body && L.F){ const sx = L.AX + g[0] - 3, sy = legY + sd + 1, fy = L.AY; ext(sx - 1, sy - 1, 9, fy - sy + 2);
    q.fillStyle = '#3a2414'; q.fillRect(sx, sy + 1, 1, fy - sy); q.fillRect(sx + 6, sy + 1, 1, fy - sy); q.fillStyle = '#4a3320'; q.fillRect(sx + 3, sy + 2, 1, fy - sy - 1);
    q.fillStyle = '#4a3320'; q.fillRect(sx - 1, sy, 9, 2); q.fillStyle = '#8a6238'; q.fillRect(sx - 1, sy - 1, 8, 1); q.fillStyle = '#a87c48'; q.fillRect(sx, sy - 1, 4, 1); }
  // the legs: knelt, sat or crouched they fold; otherwise they step, stretched to meet the body when it rises
  const la = R(P.la), lb = R(P.lb), air = P.air ? g[1] : 0;
  if (P.kneel && L.F && L.F.kneel){ put(S.la, g[0] - 3, 0, legY + 8, L.CH); put(S.la, g[0], kd, legY, legY + 4); put(S.lb, g[0] + 4, 0, legY + 5, L.CH); for (let k = 0; k <= 3; k++) put(S.lb, g[0] + k, kd, legY, legY + 2); }      // on one knee (iq-m5-082): the far knee down, its shin back along the ground; the near thigh forward, its shin upright
  else if (P.kneel){ put(S.la, g[0] - 2, 0, L.CH - 5 + 0, L.CH); put(S.la, g[0] - 2, 0, legY + 5, L.CH); put(S.lb, g[0] + 1, 0, legY + 2, L.CH); }
  else if (P.sit && P.ground){ for (const [p, x, y] of [[S.lb, 4, -4], [S.la, 3, -2]]) for (const k of [0, 2]){ q.save(); q.translate(L.AX + g[0] + x + k, L.AY + y); q.rotate(-Math.PI/2); q.translate(-L.AX, -legY); Mt = q.getTransform(); put(p, 0, 0, legY, L.CH); q.restore(); Mt = BASE; } }      // sat on the ground against a pack (view/travelkit.js): the legs out before them, the toes up
  else if (P.sit){ const n = 3 + Math.round(sd*.7); put(S.la, g[0] + n, 0, legY + 3 + sd, L.CH); put(S.lb, g[0] + n + 1, 0, legY + 3 + sd, L.CH); for (let k = 0; k <= n; k++){ put(S.la, g[0] + k, sd - 1, legY, legY + 2); put(S.lb, g[0] + k + 1, sd - 1, legY, legY + 2); } }      // sat at the hip's height (a bench's seat, src/world/rules.js BODY): thighs forward, shins down to the ground
  else if (low > 0){ put(S.la, g[0] + la[0], la[1], legY + low, L.CH); put(S.lb, g[0] + lb[0], lb[1], legY + low, L.CH); }
  else if (!P.nolegs) for (const [p, l] of [[S.la, la], [S.lb, lb]]){ const top = Math.min(0, g[1]) + air; for (let k = top; k <= 0; k++) put(p, g[0] + l[0], l[1] + (k === 0 ? air : k)); }      // (striding: the legs are drawn apart, view/rig.js legOf)
  // the far arm and cloak, the body (twice when the shoulders rise, so the neck never parts), the head
  if (view !== 'back') put(S.back, g[0] + bk[0], uy - up + bk[1]);
  if (up) put(S.torso, g[0], uy - 1); put(S.torso, g[0], uy);
  if (view === 'back') put(S.back, g[0] + bk[0], uy - up + bk[1]);
  if (hd[1] < 0) put(S.head, g[0] + hd[0], uy - up + hd[1] + 1);
  put(S.head, g[0] + hd[0], uy - up + hd[1]);
  if (!P.ground && (view === 'back' || !L.slung && !P.ob)) offAt();
  if (view !== 'back') arm();
  if (P.lean && L.F) bendUp(c, q, L, flip ? -P.lean : P.lean, legY + low, bb);
  if (P.peb && body && L.F){ q.setTransform(flip ? -1 : 1, 0, 0, 1, flip ? L.CW : 0, 0); const x = L.AX + P.peb[0], y = L.AY + P.peb[1]; ext(x, y - 1, 2, 2); q.fillStyle = '#8d8778'; q.fillRect(x, y - 1, 2, 1); q.fillStyle = '#4c473e'; q.fillRect(x, y, 2, 1); }      /* (the pebble a sulker kicks) */
  return cut();
}
/* how far the body comes down sat: to a seat's height, or low onto a pack on the ground */
const sitLow = (P, F) => P.ground ? 5 : (F && F.sitDrop || 0) - 1;
/* a monster's body for a pose, bent whole (view/onebody.js) and laid on the frame being painted */
const ONE = {im: null, px: null, c: null};
function onePaint(L, S, P, flip, q, bb){ const W = L.CW, H = L.CH; if (!ONE.im || ONE.im.width !== W || ONE.im.height !== H){ ONE.im = new ImageData(W, H); ONE.px = new Uint32Array(ONE.im.data.buffer); } else ONE.px.fill(0);
  if (!ONE.c || ONE.c.width < W || ONE.c.height < H) ONE.c = cv(Math.max(W, ONE.c ? ONE.c.width : 0), Math.max(H, ONE.c ? ONE.c.height : 0));
  const F = L.F, k = L.nk || L.gk || 1, low = P.kneel ? 4 : P.sit ? 3 : P.low || 0, g = P.g || [0, 0], X = L.AX, Y = L.AY, arm = !!S.arm;
  const b = bendBody(S.pix, ONE.px, W, H, S.B, Object.assign({}, P, {g: [g[0], g[1] + low*k], arm}), flip, k, arm ? (x, y) => !(x - X >= F.arm[0] + 2 && y - Y >= F.arm[1] + 2 && y - Y <= F.arm[2] - 1) : null); if (!b) return;
  const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, z = ONE.c.getContext('2d'); z.clearRect(b[0], b[1], w, h); z.putImageData(ONE.im, 0, 0, b[0], b[1], w, h);
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(ONE.c, b[0], b[1], w, h, b[0], b[1], w, h); q.restore();
  bb[0] = Math.min(bb[0], b[0]); bb[1] = Math.min(bb[1], b[1]); bb[2] = Math.max(bb[2], b[2] + 1); bb[3] = Math.max(bb[3], b[3] + 1); }
/* look C on a painted frame (gfx/depth.js lights each figure sprite the same way): a highlight in from the upper left,
   a shade in from the lower right, the lower third a touch darker; the weapon left as drawn */
/* look C on a look's pixels (gfx/depth.js lights each figure sprite the same way): a highlight in from the upper left,
   a shade in from the lower right, the lower third a touch darker. Done once per look and facing (mirrored first when
   it faces left, so the light stays on the left), before the look is cut into parts; the weapon is never lit */
function lightData(L, D, flip){
  if (!DEPTH.on) return D;
  const W = L.CW, H = L.CH, mir = a => { const o = new Uint8ClampedArray(a.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4, j = (y*W + W - 1 - x)*4; o[j] = a[i]; o[j + 1] = a[i + 1]; o[j + 2] = a[i + 2]; o[j + 3] = a[i + 3]; } return o; };
  const px = flip ? mir(D.data) : D.data, out = new Uint8ClampedArray(px);
  const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && px[(y*W + x)*4 + 3] > 40, dark = (x, y) => lum(px, (y*W + x)*4) < 42;
  const tint = (x, y, f) => { const i = (y*W + x)*4; for (let k = 0; k < 3; k++){ const v = out[i + k]; out[i + k] = f > 0 ? v + (255 - v)*f : v*(1 + f); } }, done = new Uint8Array(W*H);
  const B = L.box || [-L.AX, -L.AY, W - 1 - L.AX, H - 1 - L.AY], X0 = Math.max(0, Math.min(L.AX + B[0], W - 1 - (L.AX + B[2])) - 1), X1 = Math.min(W - 1, Math.max(L.AX + B[2], W - 1 - (L.AX + B[0])) + 1), Y0 = Math.max(0, L.AY + B[1] - 1), Y1 = Math.min(H - 1, L.AY + B[3] + 1);      // (only round the figure, either way it faces)
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++){ if (!op(x, y)) continue;
    if (!op(x, y - 1) || !op(x - 1, y)){ let tx = x, ty = y; if (dark(x, y)){ if (!op(x, y - 1)) ty++; else tx++; } if (op(tx, ty) && !dark(tx, ty) && !done[ty*W + tx]){ tint(tx, ty, .26); done[ty*W + tx] = 1; } }
    if (!op(x, y + 1) || !op(x + 1, y)){ let tx = x, ty = y; if (dark(x, y)){ if (!op(x, y + 1)) ty--; else tx--; } if (op(tx, ty) && !dark(tx, ty) && !done[ty*W + tx]){ tint(tx, ty, -.26); done[ty*W + tx] = 1; } } }
  if (!L.gait) for (let y = Math.max(Y0, L.AY + L.darkRow); y <= Y1; y++) for (let x = X0; x <= X1; x++) if (op(x, y) && !dark(x, y) && !done[y*W + x]) tint(x, y, -.1);
  if (W*H >= VOLUME.area && !L.native) volume(W, H, op, dark, tint, X0, X1, Y0, Y1);
  return new ImageData(flip ? mir(out) : out, W, H);
}
/* volume on a great form (R7, the user, 1 Dec: "bosses ... have to feel 3 dimensional not 2d sticker"): drawn at twice a
   person's pixels, a master, great beast or giant kept its flat fills and read as a cut-out. Its body is lit as a mass:
   each pixel's depth in from the silhouette's edge and the way its surface turns from there, lit from the upper left in
   four bands (a rim on the light side, the far side shaded, the middle a little raised), the outline and the light's
   own rim and shade left as they were. Only looks larger than an ordinary foe's (VOLUME.area), never one drawn at its own size and lit as
   a model (NATIVE in view/rigdata.js, R7b) */
export const VOLUME = {area: 36*44, reach: 7, bands: [[.42, .3], [.12, .12], [-.2, -.16], [-9, -.34]]};
function volume(W, H, op, dark, tint, X0, X1, Y0, Y1){ const R = VOLUME.reach, D = new Float32Array(W*H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) D[y*W + x] = op(x, y) ? R : 0;
  for (let it = 0; it < 2; it++){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; if (!D[i]) continue; let m = D[i]; if (x) m = Math.min(m, D[i - 1] + 1); if (y) m = Math.min(m, D[i - W] + 1); if (x && y) m = Math.min(m, D[i - W - 1] + 1.4); if (x < W - 1 && y) m = Math.min(m, D[i - W + 1] + 1.4); D[i] = m; }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--){ const i = y*W + x; if (!D[i]) continue; let m = D[i]; if (x < W - 1) m = Math.min(m, D[i + 1] + 1); if (y < H - 1) m = Math.min(m, D[i + W] + 1); if (x < W - 1 && y < H - 1) m = Math.min(m, D[i + W + 1] + 1.4); if (x && y < H - 1) m = Math.min(m, D[i + W - 1] + 1.4); D[i] = m; } }
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : D[y*W + x];
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++){ if (!op(x, y) || dark(x, y)) continue; const d = at(x, y), gx = at(x + 1, y) - at(x - 1, y), gy = at(x, y + 1) - at(x, y - 1), g = Math.hypot(gx, gy);
    const turn = g ? (gx + gy)/(g*1.414) : 0, edge = 1 - Math.min(d, R)/R, s = turn*edge*.9 + (Math.min(d, R)/R)*.12 - .02;      // facing the light near the edge, raised a little in the middle
    for (const [lo, f] of VOLUME.bands) if (s >= lo){ tint(x, y, f); break; } } }
function frame(L, view, flip, pk, P, now, side){
  const FR = L.frs || (L.frs = new Map()), key = view + (flip ? 'f' : '') + (side ? 's' : '') + pk; let c = FR.get(key); if (live(c)) return c;      // (kept with its look, iq-m5-325: in a cache of their own the frames of a look let go held its sheets alive, uncounted; and a frame let go was painted onto its sheet again, so the sheets grew)
  if (!setOf(L, view, flip, now) || !spend(now)) return null; const t0 = performance.now();
  const C = paint(L, view, flip, P, 0, side);
  const dt = performance.now() - t0; ANIM.built++; ANIM.buildMs += dt; FR.set(key, C); RIG_BUDGET.left -= dt; return C;
}
const TINTS = new PixelLru('rig tints', 6e5, c => c ? c.width*c.height : 1);
/* a tint asked for only once (a pose flashed for a frame as a blow lands) laid on one shared canvas, drawn at once by
   whoever asked, and kept as a canvas of its own only once it is asked for again and again (iq-m5-404: a fight made some sixty
   canvases a second this way on a phone, each used for one frame) */
const TINT_SEEN = new Map(); let TSC = null;
function tintOnce(f, col){ if (!TSC || TSC.width < f.w || TSC.height < f.h) TSC = cv(Math.max(64, f.w, TSC ? TSC.width : 0), Math.max(64, f.h, TSC ? TSC.height : 0));
  const q = TSC.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(f.c, f.sx, f.sy, f.w, f.h, 0, 0, f.w, f.h); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, f.w, f.h); q.globalCompositeOperation = 'source-over'; return TSC; }
export const TINT_ONCE = {on: true, keep: 4};      // keep: the asks before it is kept (a flash lasts a few frames on one pose; a tint that stays, such as frost, is kept)
function tinted(f, key, col, now){ const k = key + col; let t = TINTS.get(k); if (t) return t;
  if (TINT_ONCE.on){ const n = (TINT_SEEN.get(k) || 0) + 1; if (n < TINT_ONCE.keep){ if (TINT_SEEN.size > 4096) TINT_SEEN.clear(); TINT_SEEN.set(k, n); return tintOnce(f, col); } TINT_SEEN.delete(k); }
  if (!spend(now)) return null; t = cv(f.w, f.h); const q = t.getContext('2d'); q.drawImage(f.c, f.sx, f.sy, f.w, f.h, 0, 0, f.w, f.h); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, t.width, t.height); TINTS.set(k, t); return t; }

/* ------------------------------------------------------------------ the legs apart (iq-m5-154: feet that never slide) */
/* where a look's legs are: the top of the legs as cut, the soles, the hip they turn about (rows of the look's canvas) */
function legGeom(L, back){
  if (L.one){ const B = oneBody(L, back && !!L.B && !L.gait); return B.lg || (B.lg = {top: B.h, sole: B.kind === 'legs' ? B.sole : B.box[3], hip: B.h, skirt: B.kind === 'hem'}); }      // (turned about the very row they join the body: nothing parts there)
  if (L.lg) return L.lg; const sole = L.AY + L.box[3];      // (the soles: the figure's lowest row)
  const top = L.AY + L.F.legs;
  // a long skirt or robe (the hem one run of cloth across both legs, four rows above the soles): only its foot steps out
  let skirt = false; if (L.D){ const d = L.D.data; let min = 99; for (let y = sole - 5; y <= sole - 2; y++){ let run = 0, best = 0; for (let x = 0; x < L.CW; x++){ if (d[(y*L.CW + x)*4 + 3] > 40){ run++; best = Math.max(best, run); } else run = 0; } min = Math.min(min, best); } skirt = min >= 11; }      // (legs in hose or trousers are about 9 px across together; a skirt, a robe or a habit 11 to 13)
  const hip = skirt ? sole - STRIDE.skirt.hip : top - STRIDE.hip;
  return (L.lg = {top, sole, hip, skirt});
}
let LKN = 0; const legKey = l => l.k || (l.k = '#' + (++LKN));      // (a leg sprite's own name, for its tinted copies)
/* one leg (which: 'la' or 'lb') of a look in a view and facing, its foot dx, dy (px, the figure's own: dx forward) from
   where it stands, turned about the hip (each row moved by its share of the way from the hip to the sole, so the leg
   leans and the foot is set down, lifted or brought forward), stretched up st rows to meet a body that has risen. As
   drawn: {c, x, y, w, h} in the look's canvas (mirrored when it faces left), or null */
/* the two legs together (each as legOf below), laid once on the look's sheet of legs, so a striding figure costs one
   more drawImage than a standing one: {c, sx, sy, w, h, x, y} as drawn, or null (the budget spent, or out of reach) */
const legCode = (dx, dy, st) => ((dx + 32)*64 + dy + 32)*8 + Math.min(7, st);
/* a look's pages of leg pairs, at most LEG_PAGES (iq-m5-325: every pair of strides a figure ever took was kept, so a
   look seen walking for a long while grew a page every few minutes): past it the oldest page goes with its pairs, painted
   again if they are wanted again (a figure meanwhile keeps the pair it last drew, so nothing pops) */
export const LEG_PAGES = 10;
/* a pair laid on a page only once it is asked for a second time (legPair, iq-m5-340); seen: the pairs remembered a look; once 2 (tools) every pair drawn as its two legs */
export const LEGPAIR = {once: true, seen: 4096};
/* (15 Dec) a page let go is kept a moment and its canvas used again for the look's next page, cleared, once every figure
   has had time to draw its legs from a newer page (SPARE_MS): the same legs painted, but a busy town no longer makes a new
   canvas for every page it turns over (the south's towns made 83 a second, 60 allowed, rig.js legPair and legOf) */
export const SPARE = {ms: 1500, keep: 2, life: 6000};      // (a look keeps at most keep spare pages, and none past life: a look gone quiet holds no spare)
const SPARES = [];      // every look's spares, oldest first, so a quiet look's are let go too
const trimSpares = now => { while (SPARES.length && now - SPARES[0].t > SPARE.life){ const o = SPARES.shift(), S = o.L.spare, i = S ? S.indexOf(o) : -1; if (i >= 0){ S.splice(i, 1); addPx(o.L, -o.c.width*o.c.height); } } };
const retire = (L, c) => { const now = performance.now(), S = L.spare || (L.spare = []), o = {L, c, t: now}; S.push(o); SPARES.push(o);
  while (S.length > SPARE.keep){ const x = S.shift(), j = SPARES.indexOf(x); if (j >= 0) SPARES.splice(j, 1); addPx(L, -x.c.width*x.c.height); } trimSpares(now); };
const pageOf = (L, w) => { const now = performance.now(); trimSpares(now); const S = L.spare; if (S) for (let i = 0; i < S.length; i++){ const o = S[i]; if (now - o.t >= SPARE.ms && o.c.width >= w && o.c.height === L.CH){ S.splice(i, 1); const j = SPARES.indexOf(o); if (j >= 0) SPARES.splice(j, 1); o.c.getContext('2d').clearRect(0, 0, o.c.width, o.c.height); return colsOf(o.c); } }
  addPx(L, w*L.CH); return colsOf(cv(w, L.CH)); };
function legPages(L, sh){ const Q = L.pageQ || (L.pageQ = []); Q.push(sh);
  while (Q.length > LEG_PAGES){ const old = Q.shift(); for (const k of old.keys) L.legC.delete(k); old.keys = []; if (L.pages[old.pk] === old) delete L.pages[old.pk]; retire(L, old.c); } }
/* the pages of single legs kept a look (iq-m5-404): past it the oldest goes with its legs */
export const LEG_SPAGES = 6;
function legSPages(L, sh){ const Q = L.lpageQ || (L.lpageQ = []); Q.push(sh);
  while (Q.length > LEG_SPAGES){ const old = Q.shift(); for (const k of old.keys) L.legO.delete(k); old.keys = []; if (L.lpages[old.pk] === old) delete L.lpages[old.pk]; retire(L, old.c); } }
/* the pages of legs of a look nobody has walked with for a few seconds let go (453: the most of what the figures held in
   another guild's hall at night, 38 MB, its people long at their posts or in the shelter): the same legs painted again as
   it walks on. Its body, its frames and its shadow stay (view/memtrim.js onRest, once a second) */
const LEG_REST = 10;
function restLegs(){ let px = 0;
  for (const E of LOOKS.map.values()){ const L = E && E.v; if (!L || !(L.pageQ || L.lpageQ) || LRU_CLOCK.t - L.legT < LEG_REST) continue;
    for (const Q of [L.pageQ, L.lpageQ]) if (Q) for (const sh of Q){ const n = sh.c.width*sh.c.height; px += n; addPx(L, -n); freeC(sh.c); }
    L.pages = L.lpages = L.pageQ = L.lpageQ = L.legC = L.legO = null; }
  if (px) for (const s of LPS) if (s.lp && s.lp.some(l => !l.c.width)){ s.lp = null; s.lpK = null; LPS.delete(s); }      // (a figure keeping the last pair it drew asks for its pair anew)
  return px; }
onRest('legs', restLegs);
function legPair(L, view, flip, a, b, st, now, force){
  L.legT = LRU_CLOCK.t;
  const M = L.legC || (L.legC = new Map()), key = (((view === 'back' ? 2 : 0) + (flip ? 1 : 0))*262144 + legCode(a[0], a[1], st))*262144 + legCode(b[0], b[1], st);      // (a number: no string made a draw)
  let c = LEGPAIR.once === 2 ? undefined : M.get(key); if (c !== undefined) return c;
  /* a pair asked for the first time is drawn as its two legs (iq-m5-340): a striding foot's place changes by the pixel, so
     most pairs are asked for once and the pages filled and let go of pairs for ever (in a busy town some five hundred
     pairs painted a second and a page let go every second or so, each page a texture sent to the screen again); a pair
     is laid on a page only once it is asked for again. The same pixels: the two legs at their own places in the
     figure, the far leg first, as the pair's page holds them */
  const SB = L.one ? L.sets[(view === 'back' && L.B ? 'b' : 'f') + (flip ? '1' : '0')] : null;
  if (SB && SB.B.kind === 'hem') return hemOf(L, SB, view, flip, a, b, key, now, force);      // (a robe's foot: one cloth, never two halves)
  if (LEGPAIR.once){ const P = L.pairSeen || (L.pairSeen = new Set());
    if (!P.has(key) || LEGPAIR.once === 2){ const A = legOf(L, view, flip, a[2], a[0], a[1], st, now), B = A && legOf(L, view, flip, b[2], b[0], b[1], st, now); if (!A || !B) return null;
      if (P.size >= LEGPAIR.seen) P.clear(); P.add(key); ANIM.direct = (ANIM.direct || 0) + 1; return [A, B]; } }
  if (!spend(now)) return null; const t0 = performance.now();
  const A = legOf(L, view, flip, a[2], a[0], a[1], st, now), B = A && legOf(L, view, flip, b[2], b[0], b[1], st, now); if (!A || !B){ ANIM.legMs = (ANIM.legMs || 0) + performance.now() - t0; return null; }
  const x0 = Math.min(A.x, B.x), y0 = Math.min(A.y, B.y), w = Math.max(A.x + A.w, B.x + B.w) - x0, h = Math.max(A.y + A.h, B.y + B.h) - y0;
  if (y0 < 0 || y0 + h > L.CH){ M.set(key, null); return null; }
  const pk = 'P', PG = L.pages || (L.pages = {}); let sh = PG[pk]; if (!sh || sh.x + w + 1 > 512){ sh = PG[pk] = {c: pageOf(L, 512), x: 0, frames: [], keys: [], pk}; legPages(L, sh); }      // (pages of a fixed size, never grown: a new pair painted sends only its page to the screen again, not a long sheet)
  const sx = sh.x, q = sh.c.getContext('2d'), v0 = sh.c.__v; sh.x += w + 1;
  gains(sh.c, () => { for (const l of [A, B]) q.drawImage(l.c, l.sx, l.sy, l.w, l.h, sx + l.x - x0, l.y, l.w, l.h); });      // (the far leg first, as the figure is painted)
  markPainted(sh.c, v0, sx, 0, w, L.CH); sh.c.__cols.x = sh.x;      // (the graphics chip sends this pair alone, not its page)
  c = {c: sh.c, sx, sy: y0, w, h, x: x0, y: y0}; M.set(key, c); sh.keys.push(key); ANIM.pairs = (ANIM.pairs || 0) + 1; const dt = performance.now() - t0; ANIM.legMs = (ANIM.legMs || 0) + dt; RIG_BUDGET.left -= dt; return c;
}
/* the foot of a robed or rooted body, its two ends where the two feet are (bendHem), on the look's page of pairs */
function hemOf(L, S, view, flip, a, b, key, now, force){ if (!force && !spend(now)) return null; const t0 = performance.now(), B = S.B, [bx0, , bx1, by1] = B.box, x0 = bx0 + Math.min(0, a[0], b[0]) - 1, y0 = Math.max(0, B.h - 3 + Math.min(0, a[1], b[1])), w = bx1 + Math.max(0, a[0], b[0]) + 2 - x0, h = Math.min(L.CH, by1 + Math.max(0, a[1], b[1]) + 2) - y0;
  const PG = L.pages || (L.pages = {}); let sh = PG.P; if (!sh || sh.x + w + 1 > sh.c.width){ sh = PG.P = {c: pageOf(L, Math.max(512, w + 1)), x: 0, frames: [], keys: [], pk: 'P'}; legPages(L, sh); }
  const im = new ImageData(w, h); bendHem(S.pix, L.CW, B, a, b, new Uint32Array(im.data.buffer), w, h, x0, y0, flip);
  const sx = sh.x, v0 = sh.c.__v; sh.x += w + 1; gains(sh.c, () => sh.c.getContext('2d').putImageData(im, sx, y0)); markPainted(sh.c, v0, sx, 0, w, L.CH); sh.c.__cols.x = sh.x;
  const c = {c: sh.c, sx, sy: y0, w, h, x: flip ? L.CW - x0 - w : x0, y: y0}; L.legC.set(key, c); sh.keys.push(key); RIG_BUDGET.left -= performance.now() - t0; return c; }
/* a page gains a figure in a column nothing has drawn from yet: what this frame already drew from the page is as it was, so the
   still frame need not keep a copy of the page for it (view/stillframe.js touch: a copy made for each new stride, some 27 a second
   in a small hall at night). The same pixels */
const gains = (c, f) => { const r = c.__rf; c.__rf = -1; try { f(); } finally { c.__rf = r; } };
/* a leg bent to its foot laid on page q at column sx (legOf) */
export const LEGWHOLE = globalThis.__IQ_LEGWHOLE = {on: true};
function legPaint(q, sx, p, flip, w, h, h0, at, X0, Y0, st, whole, one){
  /* painted whole (iq-m5-405): the leg's rows bent to the foot in the look's own pixels, then laid on its page in one
     call; it was a drawImage a row (with the rows stretched down and up, some thirty calls a leg, about ten thousand a
     second in a busy town). The same pixels: each row over the last as they were drawn, mirrored in place facing left */
  if (whole){ const out = new ImageData(w, h), o = out.data, src = p.img.data, pw = p.w;
    const row = (r, dy0, dxl) => { const ty = dy0 - Y0; if (ty < 0 || ty >= h) return; const s0 = r*pw*4;
      for (let i = 0; i < pw; i++){ const si = s0 + i*4, a = src[si + 3]; if (!a) continue; let tx = dxl + i; if (tx < 0 || tx >= w) continue; if (flip) tx = w - 1 - tx;
        const j = (ty*w + tx)*4; if (a === 255 || !o[j + 3]){ o[j] = src[si]; o[j + 1] = src[si + 1]; o[j + 2] = src[si + 2]; o[j + 3] = a; continue; }
        const da = o[j + 3]/255, sa = a/255, ra = sa + da*(1 - sa); for (let c = 0; c < 3; c++) o[j + c] = Math.round((src[si + c]*sa + o[j + c]*da*(1 - sa))/ra); o[j + 3] = Math.round(ra*255); } };      // (over what is there, as a draw is)
    for (let r = 0; r < h0; r++){ const y = p.y + r, [ox, oy] = at(y), [, ny] = at(y + 1), reach = r < h0 - 1 ? Math.max(1, ny + 1 - oy) : 1;
      if (one && r){ const o1 = at(y - 1)[0]; if (o1 !== ox) for (let k = 0; k < reach; k++) row(r, y + oy + k, p.x + o1 - X0); }      // (where the bend steps aside a pixel the row above still touches it: a thin shin never comes off its foot)
      for (let k = 0; k < reach; k++) row(r, y + oy + k, p.x + ox - X0);
      if (r === 0) for (let k = 1; k <= st; k++) row(0, y + oy - k, p.x + ox - X0); }
    q.putImageData(out, sx, Y0); ANIM.legWhole = (ANIM.legWhole || 0) + 1; }
  else { if (flip){ q.save(); q.translate(sx + w, 0); q.scale(-1, 1); } else { q.save(); q.translate(sx, 0); }
  for (let r = 0; r < h0; r++){ const y = p.y + r, [ox, oy] = at(y), [, ny] = at(y + 1), reach = r < h0 - 1 ? Math.max(1, ny + 1 - oy) : 1;
    for (let k = 0; k < reach; k++) q.drawImage(p.c, p.sx, p.sy + r, p.w, 1, p.x + ox - X0, y + oy + k, p.w, 1);      // (stretched down: the row repeated to the next)
    if (r === 0) for (let k = 1; k <= st; k++) q.drawImage(p.c, p.sx, p.sy, p.w, 1, p.x + ox - X0, y + oy - k, p.w, 1); }      // (up to a body that has risen)
  q.restore(); }
}
function legOf(L, view, flip, which, dx, dy, st, now, force){
  L.legT = LRU_CLOCK.t;
  const M = L.legO || (L.legO = new Map()), key = ((((view === 'back' ? 2 : 0) + (flip ? 1 : 0))*2 + (which === 'la' ? 0 : 1)))*1e6 + legCode(dx, dy, st);
  let c = M.get(key); if (c !== undefined) return c;
  const S = L.sets[(view === 'back' && L.B ? 'b' : 'f') + (flip ? '1' : '0')], p = S && S[which]; if (!p){ M.set(key, null); return null; }
  if (!force && !spend(now)) return null; const t0 = performance.now(), G = legGeom(L, view === 'back'), span = Math.max(1, G.sole - G.hip), h0 = p.h;      // (force: a figure's standing legs, painted past the budget so a body drawn without its legs is never left without them, legsUnder)
  const at = y => { const f = Math.max(0, Math.min(1, (y - G.hip)/span)); return [Math.round(dx*f), Math.round(dy*f)]; };
  const X0 = p.x + Math.min(0, dx) - 1, Y0 = p.y + Math.min(0, dy) - st - 1, w = p.w + Math.abs(dx) + 2, h = h0 + Math.abs(dy) + st + 2;
  if (Y0 < 0 || Y0 + h > L.CH){ M.set(key, null); return null; }      // (never past the look's canvas: a foot that far is not drawn apart)
  /* laid on a page of the look's single legs (iq-m5-404; the user, 12 Dec: Highmoor "supremely slow" on his iPhone and
     the game crashing and reloading): a canvas of its own for every leg made some four hundred canvases a second in a busy
     town, every one kept with its look, till the phone ran out of memory for canvases and closed the page. Pages of a
     fixed size, the oldest let go past LEG_SPAGES (its legs painted again if they are wanted again); at the leg's own
     height on the page, mirrored in place when it faces left (no second canvas); every way the figure faces on the same
     pages (one page a look to start with, not four), and so too its pairs of legs */
  const pk = 'S', PG = L.lpages || (L.lpages = {}); let sh = PG[pk];
  if (!sh || sh.x + w + 1 > sh.c.width){ sh = PG[pk] = {c: pageOf(L, Math.max(512, w + 1)), x: 0, keys: [], pk}; legSPages(L, sh); }
  const sx = sh.x, q = sh.c.getContext('2d'), v0 = sh.c.__v; sh.x += w + 1;
  gains(sh.c, () => legPaint(q, sx, p, flip, w, h, h0, at, X0, Y0, st, p.img && (LEGWHOLE.on || L.one), L.one)); markPainted(sh.c, v0, sx, 0, w, L.CH); sh.c.__cols.x = sh.x;
  const x = flip ? L.CW - X0 - w : X0;
  c = {c: sh.c, sx, sy: Y0, w, h, x, y: Y0}; sh.keys.push(key);
  M.set(key, c); RIG_BUDGET.left -= performance.now() - t0; return c;      // (kept with its look; its page counted in the look's size for the looks' cache)
}
/* tools (tools/townframe.cjs): every look kept, a few strides of each leg painted both ways, whole and a row a draw; the
   number of pixels that differ (none, as they should be the same) and the legs compared */
globalThis.__IQ_LEGCMP = function(){ let n = 0, bad = 0;
  for (const E of LOOKS.map.values()){ const L = E && E.v; if (!L || !L.sets) continue;
    for (const k in L.sets){ const S = L.sets[k]; if (!S) continue;
      for (const which of ['la', 'lb']){ const p = S[which]; if (!p || !p.img) continue; const flip = k[1] === '1', G = legGeom(L, k[0] === 'b'), span = Math.max(1, G.sole - G.hip), h0 = p.h;
        for (const [dx, dy, st] of [[3, -2, 1], [-4, 0, 0], [2, -3, 2], [-1, -1, 0]]){
          const at = y => { const f = Math.max(0, Math.min(1, (y - G.hip)/span)); return [Math.round(dx*f), Math.round(dy*f)]; };
          const X0 = p.x + Math.min(0, dx) - 1, Y0 = p.y + Math.min(0, dy) - st - 1, w = p.w + Math.abs(dx) + 2, h = h0 + Math.abs(dy) + st + 2;
          if (Y0 < 0 || Y0 + h > L.CH) continue;
          const A = cv(w + 2, L.CH), B = cv(w + 2, L.CH); legPaint(A.getContext('2d'), 1, p, flip, w, h, h0, at, X0, Y0, st, true); legPaint(B.getContext('2d'), 1, p, flip, w, h, h0, at, X0, Y0, st, false);
          const da = A.getContext('2d').getImageData(0, 0, w + 2, L.CH).data, db = B.getContext('2d').getImageData(0, 0, w + 2, L.CH).data;
          for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) > 2 || Math.abs(da[i + 1] - db[i + 1]) > 2 || Math.abs(da[i + 2] - db[i + 2]) > 2 || Math.abs(da[i + 3] - db[i + 3]) > 2) bad++;
          n++; if (n >= 60) return {n, bad}; } } } }
  return {n, bad}; };
/* a figure's stride this frame (view/rigdata.js strideStep, strideLegs), by the ground its drawn place covers (o.wx, o.wy
   in tiles); null when it stands, is a swarm, or nothing says where it is drawn */
/* down and lying on the ground; a wounded stranger met on the road keeps up on one knee (sim/run.js, propped) */
const lies = e => e.downed && !e.propped;
function strideNow(s, e, L, o, sc, moving, now, back){
  if (!STRIDE.on || o.wx == null || L.fam === 'swarm' || lies(e) || e.leapZ > 0 || e.seated || e.glide){ if (s.stride) s.stride.t = null; return null; }      // (sat, or gliding onto a seat: no steps; begun afresh when they rise)
  const st = s.stride || (s.stride = {ph: (s.ph/6.3) % 1});
  const hgt = (L.box[3] - L.box[1] + 1)*sc, G = legGeom(L, back), k = Math.max(.35, Math.min(hgt/STRIDE.person*(STRIDE.fam[L.fam] || 1), L.one ? (G.sole - G.hip)*sc*(G.skirt ? .09 : .15) : 99));      // (a monster's legs as long as they are drawn: a short leg takes short steps)
  strideStep(st, o.wx, o.wy, now, moving, k, G.skirt ? STRIDE.skirt.k : 1); if (globalThis.__IQ_STRIDE) globalThis.__IQ_STRIDE(e, st);
  return st.on ? {st, k, at: strideLegs(st)} : null;
}
/* the body's pose while striding (its legs drawn apart): risen at the step's height, the arms swinging against the legs,
   leaning into a run */
/* a legless body on its way (a serpent, a slug, a wraith's train): the wave down it goes by the ground covered, so it is the
   floor that stands still; at rest it goes on, slow and small. As [the phase in eighths, how much] */
function waveOf(s, L, B, o, sc, moving, now){ const w = s.wave || (s.wave = {d: s.ph, m: 0, t: now}), dt = Math.max(0, Math.min(.2, now - w.t)); w.t = now;
  if (o.wx != null){ const X = (o.wx - o.wy)*16, Y = (o.wx + o.wy)*8; if (w.x != null){ const d = Math.hypot(X - w.x, (Y - w.y)*1.4); if (d < 30) w.d += d/(Math.max(12, (B.box[2] - B.box[0] + 1)*.62)*sc); } w.x = X; w.y = Y; } else if (moving) w.d += dt;
  w.m += ((moving ? 1 : 0) - w.m)*Math.min(1, dt*5); w.d += dt*(B.go === 'trail' ? .45 : .22)*(1 - w.m); const i = ((Math.floor(w.d*8) % 8) + 8) % 8, big = w.m > .4; return [i/8, big ? 1 : .6, 'v' + i + (big ? 'm' : '')]; }
function strideBody(SD, crowd){
  const A = SD.at, run = A.gait === 'run', sw = crowd ? (A.arm >= 0 ? 1 : -1) : A.arm, G = STRIDE[A.gait];
  const P = run ? {g: [A.lean, -A.bob], hd: [1, 0], ar: [.25*sw, -sw, 0], bk: [G.arm*sw, 0]} : {g: [0, -A.bob], ar: [.12*sw, -sw, 0], bk: [sw, 0]};
  P.nolegs = 1; return [P, 'S' + (run ? 'r' : 'w') + A.bob + sw];
}

/* ------------------------------------------------------------------ the unit's own clock */
const ST = new WeakMap(); let BYARR = new WeakMap();
const hashId = id => { let h = 7; for (const ch of String(id)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return h; };
const ease = k => k < 0 ? 0 : k > 1 ? 1 : k*k*(3 - 2*k);
function stateOf(e, now){
  let s = ST.get(e); if (!s){ s = {atk: -9, cast: -9, hit: -9, down: lies(e) ? -9 : null, upT: -9, n: 0, ph: (hashId(e.id) % 997)/997*6.3, view: 'front', viewT: 0, land: -9, z: 0, pa: 0, pc: 0, ph2: 0, ph3: 0, bash: 0}; ST.set(e, s); }
  const A = e.anim || {};
  if ((A.atk || 0) > s.pa + .05){ s.atk = now + takeSwingDelay(e); s.n++; s.bashNow = e.bashCD != null && e.bashCD > s.bash + 1; } s.pa = A.atk || 0; if (e.bashCD != null) s.bash = e.bashCD;
  if ((A.cast || 0) > s.pc + .05){ s.cast = now; s.castDur = Math.max(.4, Math.min(1.2, A.cast)); } s.pc = A.cast || 0;
  if ((A.hit || 0) > s.ph2 + .03) s.hit = now; s.ph2 = A.hit || 0;
  if (lies(e) && s.down == null) s.down = now; if (!lies(e) && s.down != null){ s.down = null; s.upT = now; }
  const z = e.leapZ || 0; if (s.z > 0 && z <= 0) s.land = now; s.zUp = z > s.z; s.z = z;
  return s;
}
/* which way a figure is seen: from behind while it walks up the screen (held a fifth of a second, as the facing is) */
function viewOf(s, e, dx, dy, now, moving){
  let want = s.view;
  if (moving){ const sy = dx + dy, sx = Math.abs(dx - dy); want = sy < -.18*sx - 1e-4 ? 'back' : sy > .05*sx ? 'front' : s.view; s.still = now; }
  else if (now - (s.still || now) > 1.4) want = 'front';
  if (want !== s.view){ if (s.pend !== want){ s.pend = want; s.viewT = now; } else if (now - s.viewT > .2){ s.view = want; s.pend = null; } } else s.pend = null;
  /* a shield side-on (the user, 24 Dec): walking within some forty degrees of straight across the screen it is seen nearly
     edge-on, turned to us or away it shows its face or its back; a gap between the two and the same hold, so it never
     flickers, and a hero who stops keeps it as they stand */
  if (moving){ const r = Math.abs(dx + dy)/(Math.abs(dx - dy) + 1e-6), side = r < SIDE.on ? true : r > SIDE.off ? false : !!s.side; if (s.side == null) s.side = side; if (side === s.side) s.sideT = now; else if (now - s.sideT > .2) s.side = side; }
  return s.view;
}
const SIDE = {on: .78, off: .95};

/* which way a figure drawn outside the rig is seen (the mythic masters, view/mythicart.js, iq-m5-261): the rig's own turn,
   front or back, with its hold and its settling back to the front when it stands */
export function viewFor(e, dx, dy, now, moving){ return viewOf(stateOf(e, now), e, dx, dy, now, moving); }

/* ------------------------------------------------------------------ the draw */
/* draws unit e (its layers) with its feet at (x, y), facing fc (1 right, -1 left), scale sc; o: {moving, dx, dy (its
   step this tick), fight (in a fight), work (what it is doing), carrying}. Returns what overlays need ({tint(g, col),
   arm: the weapon arm's turn and pivot}) or null when the figure is not rigged (the caller draws it as before) */
export function rigDraw(g, e, layers, x, y, fc, sc, now, o){ const T = globalThis.__IQ_RIGT; if (!T) return rigDraw0(g, e, layers, x, y, fc, sc, now, o);
  const t = performance.now(), r = rigDraw0(g, e, layers, x, y, fc, sc, now, o); T.ms += performance.now() - t; T.n++; if (!r) T.miss++; return r; }      // (timed for tools/rigab65.cjs)
function rigDraw0(g, e, layers, x, y, fc, sc, now, o){
  if (!ANIM.on || !layers || !layers.length) return null;
  if (LOOKS_LEFT.has(layers[0])) fc = -fc;
  lpSweep(FRAMEN());
  let L = BYARR.get(layers);      // (the same layers array as last time: its look without joining the names)
  if (L && (L.dead || LOOKS.peekV(L.key) !== L)) L = undefined;      // (a look let go, or one built anew under its name meanwhile: looked up again, iq-m5-406)
  if (L === undefined){ const key = keyOf(layers); if (!LOOKS.has(key) && !spend(now)) return null;
    const t0 = performance.now(), had = LOOKS.has(key); L = lookOf(layers); if (!had) RIG_BUDGET.left -= performance.now() - t0; BYARR.set(layers, L); if (L){ const A = L.arrs || (L.arrs = []); if (A.length < 16) A.push(layers); } }
  if (!L) return null;
  LOOKS.touch(L.key, L);      // (drawn from the array's own memo: kept fresh in the looks' cache, and counted in its budget again if it had been let go, iq-m5-325)
  o = o || {}; const s = stateOf(e, now), flip = fc < 0, A = e.anim || {}, moving = !!o.moving;
  // a great beast seen from behind (iq-m5-333b): walking away up the screen it is drawn from its own back ('<name>_bk',
  // tools/art/beasts333b.py), cut on its gait as its front is; every other beast keeps side-on
  if (L.gait && META[layers[0] + '_bk'] && viewOf(s, e, o.dx || 0, o.dy || 0, now, moving) === 'back'){ let B = GBK.get(layers[0]); if (!B){ B = [layers[0] + '_bk']; GBK.set(layers[0], B); } const LB = LOOKS.has(keyOf(B)) || spend(now) ? lookOf(B) : null; if (LB) L = LB; }
  // a crowd (townsfolk, the household, nurses: L.crowd) walks on four of the six steps and breathes on two, so a great
  // city's hundreds of people want a third as many frames painted (view/rig.js RIG_BUDGET); since iq-m5-195 it is seen
  // from behind too, from its true back, walking up the screen (a look with only the old covered face keeps to the front)
  const crowd = L.fam === 'person' || L.fam === 'child';
  let P = null, pk = '', sq = null, rot = 0, view = L.gait || !L.back || crowd && !L.trueBack ? 'front' : viewOf(s, e, o.dx || 0, o.dy || 0, now, moving);
  if (e.seatView != null && !moving && SIT_WORK.has(A.work)){ view = e.seatView === 'back' && L.back && !L.gait ? 'back' : 'front'; if (e.seatView === 'back' && view === 'front') e.noBack = true; }      // (a look with no back of its own is told so, and keeps to seats facing the eye, view/seating.js)      // sat facing the way the seat faces (iq-m5-068, view/seating.js)
  const speed = Math.hypot(o.dx || 0, o.dy || 0)/.05, cyc = (name, n, ph) => { const C = (L.gait ? GAIT : CYCLES)[name]; let i = ((Math.floor(ph*C.length) % C.length) + C.length) % C.length;
    if (crowd && (name === 'walk' || name === 'run')) i = [0, 0, 2, 3, 3, 5][i]; else if (crowd && name === 'idle') i = i < 2 ? 0 : 1; pk += name + i; return C[i]; };
  const walkPh = ((A.walk || 0)*5.5/(2*Math.PI)) % 1, VB = L.one ? oneBody(L, view === 'back' && !!L.B && !L.gait) : null, WV = VB && VB.kind === 'belly' ? waveOf(s, L, VB, o, sc, moving, now) : null, SD = WV ? null : strideNow(s, e, L, o, sc, moving, now, view === 'back' && !L.gait);      // (the stride by the ground covered, iq-m5-154; walkPh only where nothing says where the figure is drawn)
  if (L.gait){
    const blow = ATTACKS[BEAST_ATK[layers[0].replace(/_bk$/, '')] || 'bite'], bn = BEAST_ATK[layers[0].replace(/_bk$/, '')] || 'bite', ak = (now - s.atk)/blow.dur;      // (a great beast's own blow, iq-m5-333b)
    if (ak >= 0 && ak < 1 && !lies(e)){ const i = Math.min(ATK_FRAMES - 1, Math.floor(ak*ATK_FRAMES)); P = atPose(blow, (i + .5)/ATK_FRAMES); pk = bn + i; }
    else if (A.wind > 0 && !lies(e)){ P = atPose(blow, .5/ATK_FRAMES); pk = bn + 'W'; }      // a beast gathering itself before it strikes: held at its blow's first frame (sim/blows.js, 11 Dec 2026)
    else if (SD){ const b = L.fam === 'horse' ? 0 : SD.at.bob; P = {g: [0, -b], nolegs: 1}; pk = 'gS' + b; }      // striding: the legs drawn apart (iq-m5-154)
    else if (moving && !WV) P = cyc(speed > 3.2 ? 'run' : 'walk', 4, L.fam === 'horse' ? walkPh*1.4 : walkPh*2);      // (the tables are read, never written: no copies a draw)
    else if (L.fam === 'bird' && (A.work === 'browse' || Math.sin(now*.9 + s.ph) > .82)) P = cyc('peck', 4, (now*1.6 + s.ph) % 1);
    else if (o.work && GAIT[o.work] && L.fam !== 'swarm') P = cyc(o.work, 4, (now*(WORK_RATE[o.work] || .4) + s.ph) % 1);      // a beast waiting at its post (iq-m5-281, view/waitfoes.js)
    else if (e.animal && L.fam !== 'swarm' && RIG_RM){ P = cyc('idle', 4, 0); }      // (still under reduce motion)
    else if (e.animal && L.fam !== 'swarm'){ const A2 = easeAt(now, s.ph); P = cyc(A2[0], 4, A2[1]); }      // an animal at its ease: grazing, looking about, a hoof cocked, a stamp; each on its own clock (iq-m5-324a)
    else P = cyc('idle', 4, (now*.35 + s.ph) % 1);
    if (L.fam === 'horse' && (P.la || P.lb)){ P = Object.assign({}, P, {la: (P.la || [0, 0]).map(v => v*2), lb: (P.lb || [0, 0]).map(v => v*2), g: null}); }      // (a horse's long legs carry the stride; its body keeps level)
    if (L.gk > 1){ const k = L.gk, Q = {}; for (const n in P) Q[n] = Array.isArray(P[n]) ? P[n].map(a => a*k) : P[n]; P = Q; }      // (a great beast's steps at its own size, iq-m5-333b)
    if (L.fam === 'swarm'){ const j = Math.floor((now*6 + s.ph*8) % 8); P = {j}; pk = 'sw' + j; }
  } else {
    const style = o.style || styleFor(e, L), cstyle = o.castStyle || castFor(e, L);
    const tempo = e.bt && e.bt.pace && e.team !== 1 ? blowTempo(e.bt.pace) : 1;      // a blow's timing by its weapon's base: a dirk flickers, a war axe falls slow and heavy (iq-m5-158, sim/bases.js)
    const ak = (now - s.atk)/((ATTACKS[s.bashNow ? 'bash' : style] || ATTACKS.slash).dur*(s.bashNow ? 1 : tempo)), ck = (now - s.cast)/((ATTACKS[cstyle] || ATTACKS.cast).dur*Math.max(1, (s.castDur || .5)/.6));
    const work = WORK_POSE[!o.work && A.felt ? A.felt : !o.work && A.lone && (!A.work || A.work === 'look') ? A.lone : o.work || A.work] || (e.bound ? 'kneel' : e.downed && e.propped ? 'wounded' : null); if (s.wk !== work){ s.wk = work; s.wk0 = now; }
    if (e.leapZ > 0){ P = Object.assign({}, CYCLES[s.zUp && e.leapZ < .3 ? 'crouch' : 'tuck'][0]); pk = s.zUp && e.leapZ < .3 ? 'crouch' : 'tuck'; if (pk === 'tuck') P.air = 1; }
    else if (ak >= 0 && ak < 1){ const st = s.bashNow ? 'bash' : e.gear && e.gear.offhand && PAIRED[e.gear.offhand.kind] && s.n % 2 === 0 ? 'dual' : style, i = Math.min(ATK_FRAMES - 1, Math.floor(ak*ATK_FRAMES));
      P = atPose(ATTACKS[st] || ATTACKS.slash, (i + .5)/ATK_FRAMES); pk = 'a' + st + i; if (P.sq){ sq = P.sq; } }
    else if (ak < 0 && s.atk - now < .3 && WINDUP[s.bashNow ? 'slash' : style]){ const ws = s.bashNow ? 'slash' : style; P = mulPose(WINDUP[ws], 1); pk = 'w' + ws + 1; }      /* (its swing waits a beat on the other's: held drawn back, view/weight.js, iq-m5-342) */
    else if (A.wind > 0 && (WINDUP[style] || WINDUP.over)){ const w = WINDUP[style] || WINDUP.over, i = A.wind < .14 ? 1 : 0; P = mulPose(w, i ? 1 : .6); pk = 'W' + style + i; }      // a blow winding up, held drawn back to the strike (sim/blows.js, 11 Dec 2026)
    else if (A.guard > 0){ P = Object.assign({}, GUARD); pk = 'guard'; }      // a shield up against a blow it saw coming
    else if (A.dodge > 0){ P = Object.assign({}, CYCLES.crouch[0]); pk = 'dodge'; }      // a light fighter stepping aside
    else if (ck >= 0 && ck < 1){ const i = Math.min(ATK_FRAMES - 1, Math.floor(ck*ATK_FRAMES)); P = atPose(ATTACKS[cstyle] || ATTACKS.cast, (i + .5)/ATK_FRAMES); pk = 'c' + cstyle + i; }
    else if (e.cast && e.cast.dur){ const k = Math.max(0, Math.min(1, 1 - e.cast.t/e.cast.dur)), i = Math.min(3, Math.floor(k*4)); P = mulPose(WINDUP.over, ease((i + 1)/4)); P.up = 1; pk = 'tw' + i; }      // a boss's telegraph: drawn back and rising for the whole cast
    else if (o.fight && e.target && e.cd > 0 && e.cd < .22*tempo*FIGHT_SLOW && WINDUP[style]){ const i = e.cd < .11*tempo*FIGHT_SLOW ? 1 : 0; P = mulPose(WINDUP[style], i ? 1 : .5); pk = 'w' + style + i; }
    else if (o.carrying) P = o.carrying === 'litter' ? Object.assign({}, CYCLES.give[0]) : Object.assign({}, CYCLES.lift[0]), pk = o.carrying === 'litter' ? 'carryL' : 'carry';      // (a litter's poles held low before them, a body over the shoulders held up: iq-m5-289)
    else if (work && !moving) P = (cyc(work, 0, ONCE[work] ? Math.min(.999, (now - s.wk0)*WORK_RATE[work]) : (now*(WORK_RATE[work] || .8) + s.ph) % 1));      // (each work at its own pace, iq-m5-083; a yawn or a stretch once, from its start: iq-m5-431)
    else if (e.dance > 0 && !moving){ const i = Math.floor(now*3.2 + s.ph) % 4; P = CYCLES.dance[i]; pk = 'dance' + i; }      // a country dance, each dancer on their own beat (iq-m5-076)
    if (!P && WALK_HOLD[A.work]){ P = CYCLES[WALK_HOLD[A.work]][0]; pk = A.work; }      // a barmaid's tankard carried walking too; a sack on the shoulder (iq-m5-083)
    if (SD && !(P && (P.kneel || P.sit || P.low || P.air))){ if (!P){ [P, pk] = strideBody(SD, crowd); if (A.low && !crowd && SD.at.gait !== 'run'){ P.hd = [1, 1]; pk += 'l'; }      /* (low in spirits: the head down as they go, view/bodytalk.js) */ } else { P = Object.assign({}, P, {nolegs: 1}); if (!P.g) P.g = [0, -SD.at.bob]; pk += '~' + SD.at.bob; } }      // striding: the body as posed, its legs drawn apart by the ground covered (iq-m5-154)
    else if (moving){ const W = cyc(speed > 3.2 && !crowd ? 'run' : 'walk', 6, walkPh); if (!P) P = W; else { P = Object.assign({}, P, {la: W.la, lb: W.lb}); if (!P.g) P.g = W.g; } }
    if (P && P.sit && L.F && sitsOnPack(e)){ P = Object.assign({}, P, {ground: 1, stow: 1}); pk += 'G'; }
    if (!P) P = cyc('idle', 4, (now*.42 + s.ph/6.3) % 1);
    if (WV && !(ak >= 0 && ak < 1) && !SD && moving && !work) P = {}, pk = 'go';
    if (L.nk && P) P = bigPose(P, L.nk);
    if (s.land > 0 && now - s.land < .22){ const k = (now - s.land)/.22; sq = [1 + .14*(1 - k), 1 - .16*(1 - k)]; }
  }
  if (WV){ P = Object.assign({}, P, {wv: WV}); pk += WV[2]; }
  // a blow taken: knocked back a pixel and squashed for a moment
  // (iq-m5-342: away from the one who struck it, a heavy blow staggering it and sliding it back a few pixels, view/weight.js)
  const BL = blowLook(e, now, fc); let kx = 0, ky = 0;
  if (BL){ if (!lies(e)){ kx = BL.kx; ky = BL.ky; if (BL.sq) sq = BL.sq; } }
  else { const hk = (now - s.hit)/.26; if (hk >= 0 && hk < 1 && !lies(e)){ const f = Math.sin(hk*Math.PI); sq = [1 + .08*f, 1 - .1*f]; kx = -Math.round(f*1.6*(L.nk || 1))*fc; } }
  // downed: the fall over a third of a second with a bounce, then lying; getting up again
  if (lies(e)){ const k = s.down < 0 ? 1 : Math.min(1, (now - s.down)/.36); rot = -Math.PI/2*fc*(k < .8 ? ease(k/.8) : 1 - Math.sin((k - .8)/.2*Math.PI)*.06); P = {}; pk = 'down'; view = 'front'; }
  else if (now - s.upT < .5){ const k = (now - s.upT)/.5; if (k < .5) rot = -Math.PI/2*fc*(1 - ease(k/.5))*.7; P = Object.assign({}, CYCLES.kneel[0]); pk = 'getup'; }
  if (L.one && (lies(e) || rot) && (L.gait || VB.box[2] - VB.box[0] > (VB.box[3] - VB.box[1])*.9)){ const k = Math.abs(rot)/(Math.PI/2); rot = 0; sq = [1 + .12*k, 1 - .45*k]; }      // (a beast, or a form as wide as it is tall, sinks where it stands: turned on its side it stood on its nose)
  const side = !!L.mkS && !!s.side && !lies(e) && !P.sit && !(o.fight && e.target) && pk !== 'guard' && !pk.startsWith('abash');      // (in a fight a shield is held up and shows its face, as one raised to a blow or bashed does)
  const fk = L.id + view + (flip ? 'f' : '') + (side ? 's' : '') + (pk || 'x'), f0 = s.fk === fk && live(s.f) ? s.f : frame(L, view, flip, pk || 'x', P, now, side), f = f0 || (s.fL === L && s.fFlip === flip && live(s.f) ? s.f : null); if (!f) return null; if (f0){ s.fk = fk; s.f = f; s.fL = L; s.fFlip = flip; s.fView = view; s.fSide = side; s.fNo = !!(P && P.nolegs); s.fP = P; }      // (while a new pose waits for its turn to be painted, the last one is shown)      // (the same frame as last time: no lookup)
  // the shadows each layer throws (as gfx/draw.js spr), then the frame
  /* the contact shadow under its feet (o.blob, view/world.js, put off till here) and the shadows its layers throw drawn
     as one picture (iq-m5-405: two draws a figure, some eighty more a frame in a busy town); the same pixels, the contact
     shadow first */
  let BB = o.blob && !o.blob.done ? o.blob : null; const GY = L.one ? groundY(L, VB, sc) : 0;
  if (BB && L.one && !lies(e) && VB.line){ const U = underOf(L, VB, sc, flip); if (U){ o.blob.done = true; BB = {c: U.c, x: Math.round(x) + U.x, y: Math.round((o.gy != null ? o.gy : y) + GY) + U.y, done: false}; } }      // (its own shadow, under the whole of it)
  let FIGSH = null; const ONEOK = ONE_FIG.on && crowd && !lies(e) && !rot && !sq && g.globalAlpha === 1 && g.globalCompositeOperation === 'source-over';
  if (ONE_FIG.on && crowd && !ONEOK){ const W = ONE_FIG.why, k = lies(e) || rot || sq ? 'turned' : g.globalAlpha !== 1 ? 'alpha' : 'blend'; W[k] = (W[k] || 0) + 1; }
  if (DEPTH.on && !lies(e)){ const SH = shadowOf(L, flip, layers, now); if (SH){ const X = Math.round(x + SH.x*sc), Y = Math.round((o.gy != null ? o.gy : y) + GY + SH.y*sc);
      const C = BB && SHADOW_ONE.on ? shadowWithBlob(SH, sc, BB, X, Y, g.imageSmoothingEnabled) : null;
      if (C && ONEOK){ FIGSH = [C.c, X + C.x, Y + C.y]; BB.done = true; }      // (put off: a townsperson standing still is drawn with it as one picture, below)
      else if (C){ g.drawImage(C.c, X + C.x, Y + C.y); BB.done = true; ANIM.oneShadow = (ANIM.oneShadow || 0) + 1; }
      else { if (BB){ g.drawImage(BB.c, BB.x, BB.y); BB.done = true; } g.drawImage(SH.c, X, Y, SH.c.width*sc, SH.c.height*sc); } } }
  if (BB && !BB.done){ if (ONEOK) FIGSH = [BB.c, BB.x, BB.y]; else g.drawImage(BB.c, BB.x, BB.y); BB.done = true; }      // (no sun shadow, at night or under a roof: the contact shadow alone, put off the same way)
  if (ONEOK && !FIGSH){ const W = ONE_FIG.why; W.noshadow = (W.noshadow || 0) + 1; }
  const ox = Math.round(x + kx), oy = Math.round(y + ky + GY - (VB && VB.fly && !lies(e) ? (4 + 1.5*Math.sin(now*2.2 + s.ph))*Math.min(2, (VB.box[3] - VB.box[1])*sc/30) : 0));      // (what flies or drifts is held off the floor, rising and falling)
  // the legs apart (iq-m5-154): each foot where the ground says, a pixel at a time: on the ground it keeps its place on
  // the screen while the body passes over it (x + its offset, rounded once); lifted and swung forward in between
  let LG = null; if (SD && P.nolegs){ const g0 = R(P.g), st = L.one ? 0 : Math.max(0, -g0[1]), sgn = flip ? -1 : 1;
    const leg = (which, l) => [Math.max(-31, Math.min(31, Math.round((x + l.ox - ox)/sc)*sgn)), Math.max(-31, Math.min(31, Math.round((y + GY + l.oy - oy)/sc) - Math.round(l.lift))), which];
    const LP = legPair(L, view, flip, leg(L.gait ? 'lb' : 'la', L.gait ? SD.at.b : SD.at.a), leg(L.gait ? 'la' : 'lb', L.gait ? SD.at.a : SD.at.b), st, now); if (LP){ s.lp = Array.isArray(LP) ? LP : [LP]; s.lpK = L.id + view + flip; s.lpF = FRAMEN(); LPS.add(s); } LG = LP ? s.lp : s.lp && s.lpK === L.id + view + flip ? s.lp : null; if (LG && !LP) s.lpF = FRAMEN(); }      // (kept while it is still shown: let go only once the figure has not been drawn for a while, lpSweep)
  /* a body drawn without its legs is never left without them (the user, 14 Dec, the Guild Quarter: guards walking with no
     legs, torsos over the ground): on a busy frame the pair for this step may wait to be painted, and the last pair shown
     was for another way of facing (turned to walk away up the screen) or let go; or the frame itself waits and the last
     one shown was a stride's, drawn without legs. Its standing legs then: a pair a way of facing, painted once past the
     budget and kept with the look (legOf) */
  const noLegs = f0 ? !!(P && P.nolegs) : !!s.fNo;
  if (noLegs && !LG){ const v = f0 ? view : s.fView || view, fl = f0 ? flip : s.fFlip, st = !L.one && SD && P.nolegs ? Math.max(0, -R(P.g)[1]) : 0, w = L.gait ? ['lb', 'la'] : ['la', 'lb'];
    const S0 = L.one ? L.sets[(v === 'back' && L.B ? 'b' : 'f') + (fl ? '1' : '0')] : null, HM = S0 && S0.B.kind === 'hem' ? legPair(L, v, fl, [0, 0, 'la'], [0, 0, 'lb'], 0, now, true) : null; if (HM) LG = [HM];
    const A = !HM && legOf(L, v, fl, w[0], 0, 0, st, now, true), B = A && legOf(L, v, fl, w[1], 0, 0, st, now, true); if (A && B){ LG = [A, B]; ANIM.legStill = (ANIM.legStill || 0) + 1; } }      // (while a new pair waits for its turn to be painted, the last one is shown; 449: one cloth or two legs by the side still shown, not the side being turned to: a robe seen from before with legs behind, turning on a busy frame, got its two legs handed on as one, a leg with no picture, and its frost or a blow's flash stopped the frame)
  const place = (q, img, col) => { const im = img || f.c, sx = img ? 0 : f.sx, sy = img ? 0 : f.sy, T = rot || sq;
    if (T){ q.save(); if (rot){ q.translate(ox, oy - 3); q.rotate(rot); q.translate(-ox, -(oy - 3)); } if (sq){ q.translate(ox, oy); q.scale(sq[0], sq[1]); q.translate(-ox, -oy); } }
    const body = () => q.drawImage(im, sx, sy, f.w, f.h, ox + (f.x - L.AX)*sc, oy + (f.y - L.AY)*sc, f.w*sc, f.h*sc);
    if (col) body();      // (a tint's body before its legs: a flash of one frame is on the canvas its legs' tints use next, tintOnce; one colour, so the order does not show)
    if (LG) for (const l of LG){ if (col){ const c = tinted(l, 'L' + legKey(l), col, now); if (c) q.drawImage(c, 0, 0, l.w, l.h, ox + (l.x - L.AX)*sc, oy + (l.y - L.AY)*sc, l.w*sc, l.h*sc); }
      else q.drawImage(l.c, l.sx, l.sy, l.w, l.h, ox + (l.x - L.AX)*sc, oy + (l.y - L.AY)*sc, l.w*sc, l.h*sc); }
    if (!col) body(); if (T) q.restore(); };
  /* a townsperson standing still (no stride legs, nothing turned or squashed): its shadow and its body as one picture
     (iq-m5-406, one draw a figure fewer; the same pixels: see onePicture); one walking has its shadow drawn first as before */
  let one = null; if (FIGSH){ const W = ONE_FIG.why; if (LG) W.walking = (W.walking || 0) + 1; else if (!plainAt(g)) W.scaled = (W.scaled || 0) + 1; else one = onePicture(FIGSH, f, L, ox, oy, sc, g.imageSmoothingEnabled);
    if (one){ g.drawImage(one.c, ox + one.x, oy + one.y); ONE_FIG.laid++; } else g.drawImage(FIGSH[0], FIGSH[1], FIGSH[2]); }
  if (!one) place(g, null); ANIM.drawn++;
  const ar = P.ar || [0, 0, 0], F = L.F, gg = R(P.g), low = P.kneel ? (F && F.kneel || 3) : P.sit ? sitLow(P, F) : P.low || 0;
  return {hold: F && !lies(e) ? holdOf(L, P, flip, ox, oy, sc) : null, tint: (q, col) => { const t = tinted(f, L.id + view + flip + (side ? 's' : '') + pk, col, now); if (t) place(q, t, col); }, arm: F ? {rot: ar[0]*fc, dx: (Math.round(ar[1] || 0) + gg[0])*fc*sc, dy: (Math.round(ar[2] || 0) + gg[1] + low - (P.up ? 1 : 0))*sc, px: ox + F.pivot[0]*fc*sc, py: oy + F.pivot[1]*sc} : null,
    gear: gearAt(L, f0 ? P : s.fP || P, f0 ? view : s.fView || view, fc, sc, ox, oy, rot, sq, place, s.fSide),
    pose: pk, view, x: ox, y: oy, rot, body: [gg[0]*fc*sc, (gg[1] + low - (P.up ? 1 : 0))*sc]};      // (body: the torso's offset this frame, its bob in the stride, for what is worn on it: view/travelkit.js, iq-m5-209)
}
/* a look's own shadow on the floor (view/onebody.js shadeUnder), kept with it by its size and facing; and how far down it is
   laid so the middle of what it stands on is on its spot (seen from behind its far feet stand up the screen) */
function underOf(L, B, sc, flip){ const M = B.under || (B.under = new Map()), k = Math.round(sc*64)*2 + (flip ? 1 : 0); let U = M.get(k); if (U !== undefined) return U;
  const A = shadeUnder(B, L.AX, L.AY, sc, flip, .55); U = A ? {c: shadeCanvas(null, A.a, A.w, A.h, 0, 1), x: A.x, y: A.y} : null; if (M.size > 5) M.delete(M.keys().next().value); M.set(k, U); return U; }
const groundY = (L, B, sc) => { const G = B.line; return G && G.b ? Math.round((L.AY - (G.a + G.b*(G.x0 + G.x1)/2))*sc) : 0; };
/* where a piece's sprite lies in the frame just drawn (iq-m5-408): at(q, kind) moves q's drawing from the figure's anchor to
   the piece as the rig drew it, kind 'weap' (with the near arm: its turn about the shoulder), 'off' (the far hand, its own
   offset in a guard), 'head' or 'body'; the pose is the one the frame shown was painted with (while a new pose waits for
   its turn the last frame is shown, and what is drawn over it keeps to that); off(n): the off-hand's sprite as drawn (a
   shield's back from behind). The weapon arm's turn (arm) was used for every piece before: a shield's glow swung with the
   weapon, and every glow sat above its piece by the sturdier cut's rows */
function gearAt(L, P, view, fc, sc, ox, oy, rot, sq, place, side){ if (!L.gsh || L.gait || !L.F || !P) return null;
  const G = L.gsh, F = L.F, g = R(P.g), low = P.kneel ? (F.kneel || 3) : P.sit ? sitLow(P, F) : P.low || 0, uy = g[1] + low, up = P.up ? 1 : 0, back = view === 'back';
  /* behind: the weapon drawn behind the body (seen from behind, or slung across the back): what glows off it is hidden where
     the figure covers it (cover: the frame shown, legs and all, laid as it was, to cut it out of a picture of the glow) */
  return {view, behind: back || !!P.stow, offBehind: (L.slung || !!P.ob) && !back, off: n => side && G.offS && G.offS[n] || back && G.offB && G.offB[n] || n, cover(q){ const op = q.globalCompositeOperation; q.globalCompositeOperation = 'destination-out'; place(q); q.globalCompositeOperation = op; }, at(q, kind){
    if (rot){ q.translate(ox, oy - 3); q.rotate(rot); q.translate(-ox, -(oy - 3)); } if (sq){ q.translate(ox, oy); q.scale(sq[0], sq[1]); q.translate(-ox, -oy); }      // (as the frame is laid: place)
    if (kind === 'weap' && P.stow){ const px = ox + F.pivot[0]*fc*sc, py = oy + F.pivot[1]*sc; q.translate((g[0] - 4 - (P.sl || 0))*fc*sc, (uy - 3)*sc); q.translate(px, py); q.rotate(-.75*fc); q.translate(-px, -py); }      // slung across the back (paint)
    else if (kind === 'weap'){ const ar = P.ar || [0, 0, 0]; q.translate((Math.round(ar[1] || 0) + g[0])*fc*sc, (Math.round(ar[2] || 0) + uy - up)*sc); if (ar[0]){ const px = ox + F.pivot[0]*fc*sc, py = oy + F.pivot[1]*sc; q.translate(px, py); q.rotate(ar[0]*fc); q.translate(-px, -py); } }
    else if (kind === 'off'){ const bk = R(P.bk), o = R(P.o); q.translate((g[0] + bk[0] + o[0])*fc*sc, (uy - up + bk[1] + o[1])*sc); }
    else if (kind === 'head'){ const hd = R(P.hd); q.translate((g[0] + hd[0])*fc*sc, (uy - up + hd[1])*sc); }
    else q.translate(g[0]*fc*sc, uy*sc);
    const d = G[kind] || G.body; q.translate(d[0]*fc*sc - (fc < 0 ? sc : 0), d[1]*sc); }}; }      // (mirrored, a frame turns about the look's middle and a sprite about its own anchor pixel: a pixel apart, in the piece's own turn)
/* the shadows a look's layers throw (gfx/depth.js lit), laid together once per facing so a figure costs one drawImage
   for them (kept on the look; made again only while the lit copies are still being made) */
/* a figure's contact shadow and its sun shadow as one picture (rigDraw), kept with the sun shadow by the size it is
   drawn at and where the contact shadow sits from it; a few kept a shadow, the oldest let go */
export const SHADOW_ONE = globalThis.__IQ_SHADOWONE = {on: true, keep: 16};      /* (410, keep: the pictures of a look's shadow with its contact shadow kept, by where the two fall a pixel apart; six were let go and made again as a walker's sub-pixel steps and scale went round, some 9 new canvases a second in the Guild Quarter in the rain, probe run 49681) */
/* a townsperson standing still drawn as one picture (iq-m5-406): its contact and sun shadow (shadowWithBlob) with its body
   frame laid over it, kept by the frame, the shadow and where the shadow sits from the figure's foot; in a busy town a
   third of the people stand (at a stall, a door, a happening), one draw each instead of two. The same pixels: the body is
   laid at the same fraction of a pixel from a whole-pixel corner as rigDraw places it, so its pixels are the same samples,
   and a shadow under an opaque body over the ground is the same as the two laid on the ground in turn (alpha 1 only:
   never a figure fading). Only on a canvas drawn at whole pixels (no turn or scale); __IQ_FIGCMP sets the two side by
   side (tools/townframe.cjs) */
export const ONE_FIG = globalThis.__IQ_ONEFIG = {on: true, made: 0, laid: 0, kept: [], why: {}};
const ONES = new PixelLru('rig one pictures', 1.2e6, v => v ? v.c.width*v.c.height : 1), OID = new WeakMap(); let oidN = 0;
const oid = o => { let n = OID.get(o); if (n == null){ n = ++oidN; OID.set(o, n); } return n; };
function plainAt(g){ if (!g.getTransform) return true; const T = g.getTransform(); return T.a === 1 && T.b === 0 && T.c === 0 && T.d === 1 && Number.isInteger(T.e) && Number.isInteger(T.f); }
function onePicture(SHD, f, L, ox, oy, sc, smooth){
  const [S, sx0, sy0] = SHD, dX = sx0 - ox, dY = sy0 - oy, bx = (f.x - L.AX)*sc, by = (f.y - L.AY)*sc, bw = f.w*sc, bh = f.h*sc;
  const key = oid(f) + '|' + oid(S) + '|' + dX + ',' + dY + '|' + sc + (smooth ? 's' : ''); let v = ONES.get(key); if (v !== undefined) return v;
  const mx = Math.min(dX, Math.floor(bx)), my = Math.min(dY, Math.floor(by)), w = Math.max(dX + S.width, Math.ceil(bx + bw)) - mx, h = Math.max(dY + S.height, Math.ceil(by + bh)) - my;
  if (w > 160 || h > 200){ ONES.set(key, null); ONE_FIG.why.big = (ONE_FIG.why.big || 0) + 1; return null; }
  const k = cv(w, h), q = k.getContext('2d'); q.imageSmoothingEnabled = smooth;
  q.drawImage(S, dX - mx, dY - my); q.drawImage(f.c, f.sx, f.sy, f.w, f.h, bx - mx, by - my, bw, bh);
  v = {c: k, x: mx, y: my}; ONES.set(key, v); ONE_FIG.made++; if (ONE_FIG.kept.length < 6) ONE_FIG.kept.push([v, S, dX, dY, f, bx, by, bw, bh, smooth]); return v; }
/* the two ways side by side (tools/townframe.cjs): each kept picture laid at an odd place on a ground, against its shadow
   and body laid there in turn as rigDraw would; the pixels apart */
globalThis.__IQ_FIGCMP = () => { let n = 0, bad = 0, lit = 0;
  for (const [v, S, dX, dY, f, bx, by, bw, bh, smooth] of ONE_FIG.kept){ const W = v.c.width + 8, H = v.c.height + 8, ox = 4 - v.x + 3, oy = 4 - v.y + 2, A = cv(W + 6, H + 6), B = cv(W + 6, H + 6);
    for (const Z of [A, B]){ const q = Z.getContext('2d'); q.imageSmoothingEnabled = smooth; q.fillStyle = '#5a6a48'; q.fillRect(0, 0, Z.width, Z.height); q.fillStyle = '#8a7a5a'; for (let i = 0; i < Z.width; i += 3) q.fillRect(i, (i*7) % Z.height, 2, 2); }
    const a = A.getContext('2d'), b = B.getContext('2d'); a.drawImage(S, ox + dX, oy + dY); a.drawImage(f.c, f.sx, f.sy, f.w, f.h, ox + bx, oy + by, bw, bh); b.drawImage(v.c, ox + v.x, oy + v.y);
    const pa = a.getImageData(0, 0, A.width, A.height).data, pb = b.getImageData(0, 0, B.width, B.height).data;
    for (let i = 0; i < pa.length; i += 4){ const d = Math.max(Math.abs(pa[i] - pb[i]), Math.abs(pa[i + 1] - pb[i + 1]), Math.abs(pa[i + 2] - pb[i + 2])); if (d > 2) bad++; lit++; } n++; }
  return {n, bad, px: lit}; };
function shadowWithBlob(SH, sc, B, X, Y, smooth){
  const rx = B.x - X, ry = B.y - Y, key = sc + '|' + B.c.width + 'x' + B.c.height + '|' + rx + ',' + ry + (smooth ? 's' : ''), M = SH.one || (SH.one = new Map());
  let c = M.get(key); if (c) return c;
  const sw = SH.c.width*sc, sh = SH.c.height*sc, x0 = Math.min(0, rx), y0 = Math.min(0, ry), x1 = Math.max(Math.ceil(sw), rx + B.c.width), y1 = Math.max(Math.ceil(sh), ry + B.c.height);
  if (x1 - x0 > 256 || y1 - y0 > 256) return null;
  const k = cv(x1 - x0, y1 - y0), q = k.getContext('2d'); q.imageSmoothingEnabled = smooth;
  q.drawImage(B.c, rx - x0, ry - y0); q.drawImage(SH.c, -x0, -y0, sw, sh);
  if (M.size >= SHADOW_ONE.keep) M.delete(M.keys().next().value); c = {c: k, x: x0, y: y0}; M.set(key, c); return c; }
function shadowOf(L, flip, layers, now){
  const k = flip ? 'shf' : 'sh'; if (L[k] !== undefined) return L[k]; if (L[k + 't'] === now) return null; L[k + 't'] = now;      // (tried once a frame while the lit copies are still being made)
  const list = []; for (const n of L.gait ? [layers[0]] : L.shadowOf){ const S = lit(n, flip); if (S === null && DEPTH.skipped) return null; if (S && S.sh) list.push([S, Math.round(-S.ax) - S.sp, Math.round(-S.ay) - S.sp]); }
  if (!list.length){ const S = castOf(layers[0], flip); if (!S && DEPTH.skipped) return null; if (S && S.sh) list.push([S, Math.round(-S.ax) - S.sp, Math.round(-S.ay) - S.sp]); }      // (a figure drawn as it is still throws one, 458)
  if (!list.length) return (L[k] = null);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [S, dx, dy] of list){ x0 = Math.min(x0, dx); y0 = Math.min(y0, dy); x1 = Math.max(x1, dx + S.sh.width); y1 = Math.max(y1, dy + S.sh.height); }
  const c = cv(x1 - x0, y1 - y0), q = c.getContext('2d'); for (const [S, dx, dy] of list) q.drawImage(S.sh, dx - x0, dy - y0);
  return (L[k] = {c, x: x0, y: y0});
}
/* where a figure's hands are on the screen this frame (iq-m5-082: a torch or a lantern is drawn in the far hand, and a
   light that comes from a hero comes from what it holds): the far hand (the far arm swings with the pose), the near hand
   and the weapon's tip through the arm's turn, and the middle of the weapon between them */
function holdOf(L, P, flip, ox, oy, sc){
  const F = L.F, g = R(P.g), bk = R(P.bk), up = P.up ? 1 : 0, low = P.kneel ? (F.kneel || 3) : P.sit ? sitLow(P, F) : P.low || 0, uy = g[1] + low;
  const scr = (X, Y) => [ox + ((flip ? L.CW - 1 - X : X) - L.AX + .5)*sc, oy + (Y - L.AY)*sc];
  const fh = F.far || [-4.3, -11.4], nh = F.near || [F.pivot[0] + 3, F.pivot[1] + 6];
  const far = scr(L.AX + fh[0] + g[0] + bk[0], L.AY + fh[1] + uy - up + bk[1]);
  const ar = P.ar || [0, 0, 0], px = L.AX + F.pivot[0] + g[0], py = L.AY + F.pivot[1] + uy - up, c = Math.cos(ar[0] || 0), s = Math.sin(ar[0] || 0);
  const arm = (X, Y) => { const dx = X - px, dy = Y - py; return [px + dx*c - dy*s + Math.round(ar[1] || 0), py + dx*s + dy*c + Math.round(ar[2] || 0)]; };
  const near = scr(...arm(L.AX + nh[0] + g[0], L.AY + nh[1] + uy - up)), tip = L.tip && !P.stow ? scr(...arm(L.tip[0] + g[0], L.tip[1] + uy - up)) : null;
  return {far, near, tip, mid: tip ? [(tip[0] + near[0])/2, (tip[1] + near[1])/2] : near};
}
const mulPose = (W, k) => { const P = {}; for (const n in W){ P[n] = Array.isArray(W[n]) ? W[n].map(v => v*k) : n === 'pull' ? Math.round(W[n]*k) : W[n]; } return P; };
/* a blow's tempo by the weapon hand's pace (the unit's own, sim/bases.js via h.bt): quick bases a little quicker to watch, slow ones heavier */
const blowTempo = p => p < 1 ? .55 + .45*p : 1 + .6*(p - 1);
/* a unit's attack and cast styles, kept on it while its look is the same (cosmetic) */
/* a pose's steps grown by a form's own size (the arm's turn kept, the legs a pixel at most so the cut never opens) */
const BIGP = new WeakMap();
function bigPose(P, k){ let m = BIGP.get(P); if (!m){ m = new Map(); BIGP.set(P, m); } let Q = m.get(k); if (Q) return Q;
  const sc = v => v && v.map(a => Math.round(a*k)); Q = Object.assign({}, P, {g: sc(P.g), hd: sc(P.hd), bk: sc(P.bk), ar: P.ar && [P.ar[0], Math.round(P.ar[1]*k), Math.round(P.ar[2]*k)]}); m.set(k, Q); return Q; }
function styleFor(e, L){
  if (e.gear || e.cls && L.fam === 'hero') return heroStyle(e.cls, e.gear);
  for (const n of L.weapN) if (MON_STYLE[n]) return MON_STYLE[n];
  return L.fam === 'mon' ? 'smash' : 'slash';
}
function castFor(e, L){
  if (e.gear || e.cls && L.fam === 'hero') return heroCast(e.cls, e.gear);
  for (const n of L.weapN) if (MON_STYLE[n] === 'draw') return 'draw';
  for (const n of L.weapN) if (MON_STYLE[n] === 'heave') return 'brandish';
  return 'cast';
}
/* for the policing and the debug handle */
/* a figure standing still, composited as the world draws it (the proportions of view/rigdata.js PROP, what is held moved
   with the hand) on a 26 x 40 canvas with its feet at (13, 34), for the hero page's paper doll and the recruits' list, so
   a hero looks the same there as in the world (iq-m5-137); cached by its layers */
const STILL = new PixelLru('rig stills', 4e5, c => c ? c.width*c.height : 1);
export function figureStill(layers){
  const key = keyOf(layers); let c = STILL.get(key); if (c) return c; if (!atlas.complete || !atlas.width) return null;
  const fam0 = familyOf(layers), bru = fam0 === 'hero' && !!layers.brute, fam = bru ? 'brute' : fam0, bo = bru ? BRUTE.out : 0, W = 26, H = 40, AX = 13, AY = 34, sq = PROP.on && !!PROP.cuts[fam], F0 = FAMILY[fam] || {}, hy = F0.near ? F0.near[1] : -13, fy = F0.far ? F0.far[1] : -11;
  const comp = (names, dy) => { const o = cv(W, H), q = o.getContext('2d'); for (const n of names){ const m = META[n]; if (m) q.drawImage(pageImg(m), m[0], m[1], m[2], m[3], AX - m[4], AY - m[5] + dy, m[2], m[3]); } return o; };
  const bodyL = layers.filter(n => !WEAP.test(n) && !OFF.test(n)), body = squat(bru ? bruteBody(n => comp(n, 0), bodyL, AX, AY) : comp(bodyL, 0), AY, sq && PROP.cuts[fam], fam);
  if (layers.some(n => SLUNG.test(n))) strapOn(body, AX, y => AY + (sq ? squatY(y, fam) : y), 0);
  c = cv(W, H); const q = c.getContext('2d'); q.drawImage(comp(layers.filter(n => OFF.test(n)), sq ? Math.round(squatY(fy, fam) - fy) : 0), -bo, 0); q.drawImage(body, 0, 0); q.drawImage(comp(layers.filter(n => WEAP.test(n)), sq ? Math.round(squatY(hy, fam) - hy) : 0), bo, 0);
  STILL.set(key, c); return c; }
/* every look and frame made again (the shots' before and after of the proportions, tools/shots137.cjs) */
export function rigReset(){ LOOKS.clear(); TINTS.clear(); STILL.clear(); BYARR = new WeakMap(); LPS.clear(); }
/* a keeper's layers: the same look with its mark (keeperMark), one array kept for each, so its look is found by the array
   itself every frame (BYARR) and never joined again */
const KEEPL = new WeakMap();
export function keeperLayers(layers){ if (!layers || !layers.length) return layers; let K = KEEPL.get(layers); if (K) return K;
  K = layers.slice(); for (const k of ['build', 'brute', 'asc', 'ascCol', 'fit', 'fitCol']) if (layers[k] !== undefined) K[k] = layers[k]; K.keeper = true; KEEPL.set(layers, K); return K; }
export const rigStats = () => ({looks: LOOKS.size, frames: [...LOOKS.map.values()].reduce((a, e) => a + (e.v && e.v.frs ? e.v.frs.size : 0), 0), built: ANIM.built, drawn: ANIM.drawn});
/* the legs as the stride draws them (iq-m5-154), for the tools: where they turn and whether a skirt hides them */
export function legInfo(layers){ const L = lookOf(layers); return L && L.F ? Object.assign({fam: L.fam, legs: L.F.legs, box: L.box}, legGeom(L)) : L ? {fam: L.fam, gait: true} : null; }
