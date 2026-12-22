/* The light on a person (iq-m5-113; the user, 3 Nov: "see how the shadows are on top of the heroes").
   The scene's light is one screen-sized buffer multiplied over everything (view/world.js, view/lightcast.js): the floor
   a light reaches, and the wall faces its rays strike, each pixel lit by where it is on the screen. That is right for
   the floor and the walls, but a person standing up from the floor covers on the screen the floor behind them and the
   wall face beside them, so they took that light: a wall band's edge, a pool's rim or the dark of the rock behind cut
   a hard wedge across a hero's body. A person is lit as a whole instead, by the light where they stand: the buffer is
   read at their feet, and their visible pixels are laid over the buffer in that one light
   before the multiply. So a hero in shade is evenly dimmer, in a pool evenly brighter, and the shadows fall on the
   floor and the walls behind them.
   How, within a frame's budget: while the scene is drawn the people near a light and whatever is drawn after them over
   them are noted in order; then each person is drawn again into a cell of one scratch sheet (clipped to the cell), all
   the cells are tinted with their light at once (one texel of the light buffer each, stretched over the cell), and the
   order is replayed onto a mask: a person's cell laid on, a thing in front drawn as an eraser. Each scratch canvas is
   written, then read, once a frame. Cosmetic only. */
import { markPainted, BatchContext, upCtx } from '../gfx/glbatch.js';

export const UNITLIGHT = {on: true, max: 48, wait: false, keep: 24};      // a debug switch (__iq.unitLight(on)); at most this many people a frame are lit apart; wait: a newcomer's light read at once, as before 422 (tools); keep: how many frames a last light stands

let M = null, C = null, AV = null, MG = null, CG = null;      // (MG, CG: GPU mode's mask and cells, kept on the chip as layers, so the mask is no longer copied up each frame, iq-m5-410+)
const onChip = (c, src, w, h, grow) => sized(c && c.chip === src.chip ? c : src.getContext('2d').layer(w, h), w, h, grow);
/* the light where they stand is the floor's light round their feet averaged (UL_FEET texels either way of the one at their
   feet, wider along the ground than across it), never a single texel: a neighbour's soft shadow or a flame's flicker
   crossing that one texel threw a person whole from light to dark and back frame by frame (the lighting check's crypt,
   seen four runs in five) */
export const UL_FEET = {x: 3, y: 1};
const sized = (c, w, h, grow) => { if (!c){ c = document.createElement('canvas'); c.width = w; c.height = h; }      // (made at its size: a new canvas is 300 by 150, and the feet's one row of light was sent to the chip whole each frame)
  if (grow ? c.width < w || c.height < h : c.width !== w || c.height !== h){ c.width = grow ? Math.max(c.width, w) : w; c.height = grow ? Math.max(c.height, h) : h; } return c; };
const ctx2 = c => { const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.imageSmoothingEnabled = false; return q; };      /* (crisp as the scene draws them: a sleeper laid turned in a bed was drawn again smoothed, its cell's rim half clear, so the floor's light showed through round its edge, iq-m5-213) */
export const overlaps = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/* a frame's work: W, H the light's size; src the light buffer as built and its scale (a smaller buffer is lq times
   coarser) */
export function beginUnitLight(W, H, src, lq){ return {W, H, src, lq, n: 0, at: [], boxes: [], seq: [], used: false, M: null}; }
/* the light where they stand (x, y: their feet on the screen): one texel of the light buffer on the floor just behind
   their feet (the light there is smooth, and a texel of the smaller buffer is already two pixels across), read straight
   into their cell when it is tinted; returns its index, or -1 when the frame's share is spent */
export function sampleFeet(S, x, y){
  if (S.n >= UNITLIGHT.max) return -1; const k = 1/S.lq;
  S.at.push([Math.max(0, Math.min(S.src.width - 1, Math.floor(x*k))), Math.max(0, Math.min(S.src.height - 1, Math.floor((y - 5)*k)))]); return S.n++;
}
const rectOf = (S, b) => { const x0 = Math.max(0, Math.floor(b[0])), y0 = Math.max(0, Math.floor(b[1])), x1 = Math.min(S.W, Math.ceil(b[2])), y1 = Math.min(S.H, Math.ceil(b[3])); return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null; };
/* noted while the scene is drawn: a person lit apart (draw paints them again into a context; m.li their light's texel,
   m.box where they stand on the screen), or something drawn after that may cover one (box its extent) */
export function notePerson(S, draw, m){ const r = rectOf(S, m.box); if (!r) return; S.seq.push({draw, r, li: m.li, id: m.u.id}); S.boxes.push(m.box); }
export const covers = (S, box) => { for (const b of S.boxes) if (overlaps(b, box)) return true; return false; };      // (asked before a drawing is noted, so nothing is made for what covers nobody)
export function noteCover(S, draw){ S.seq.push({draw, cover: true}); }
/* a context that draws only as an eraser: whatever the drawing asks for, it takes out what it covers */
const ERASE = new WeakMap();
function eraser(q){ let P = ERASE.get(q); if (P) return P; const fn = new Map();
  P = new Proxy(q, {get(t, k){ if (k === 'globalCompositeOperation') return 'source-over'; const v = t[k]; if (typeof v !== 'function') return v; let b = fn.get(k); if (!b){ b = v.bind(t); fn.set(k, b); } return b; },
    set(t, k, v){ if (k !== 'globalCompositeOperation') t[k] = v; return true; }});
  ERASE.set(q, P); return P; }
/* the same eraser without the go-between (iq-m5-405, a busy town's frame): the context itself, its composite held for the
   drawing (read as source-over, a change ignored) by a property of its own over the prototype's, taken off after */
export const ULFAST = globalThis.__IQ_ULFAST = {on: true};
const HOLD = {get(){ return 'source-over'; }, set(){}, configurable: true};
function eraseOn(q, draw){ Object.defineProperty(q, 'globalCompositeOperation', HOLD); try { draw(q); } finally { delete q.globalCompositeOperation; } }
/* after the scene: the mask of people in their own light (transparent elsewhere), or null when nobody was lit apart */
export function finishUnitLight(S){
  const P = S.seq.filter(s => !s.cover); if (!P.length) return null;
  // the cells: shelves across a sheet 1024 wide
  let x = 0, y = 0, row = 0; for (const s of P){ const [, , w, h] = s.r; if (x + w > 1024){ x = 0; y += row + 1; row = 0; } s.c = [x, y]; x += w + 1; row = Math.max(row, h); }
  const gpu = !!S.src.__glLayer, Cc = gpu ? (CG = onChip(CG, S.src, 1024, y + row + 1, true)) : (C = sized(C, 1024, y + row + 1, true)); const c = ctx2(Cc); c.clearRect(0, 0, 1024, y + row + 1);
  for (const s of P){ const [bx, by, w, h] = s.r, [cx, cy] = s.c; c.save(); c.beginPath(); c.rect(cx, cy, w, h); c.clip(); c.translate(cx - bx, cy - by); s.draw(c); c.restore(); ctx2(Cc); }
  // each one's light: the patch round their feet in the light buffer, averaged down to one pixel apiece
  if (!AV) upCtx(AV = document.createElement('canvas')); AV = sized(AV, Math.max(1, S.n), 1, true); const av = ctx2(AV); av.clearRect(0, 0, AV.width, 1); av.imageSmoothingEnabled = true; av.imageSmoothingQuality = 'high';
  if (S.src.__glLayer) feetOnChip(S, av, P); else if (PEND){ BatchContext.readDrop(PEND.R); PEND = null; }      // (GPU mode: the light lies on the chip; each patch read back and averaged, the same average)
  else for (let i = 0; i < S.n; i++){ const [tx, ty] = S.at[i], ax = Math.max(0, tx - UL_FEET.x), ay = Math.max(0, ty - UL_FEET.y), bx = Math.min(S.src.width, tx + UL_FEET.x + 1), by = Math.min(S.src.height, ty + UL_FEET.y + 1);
    if (bx > ax && by > ay) av.drawImage(S.src, ax, ay, bx - ax, by - ay, i, 0, 1, 1); }
  c.globalCompositeOperation = 'source-atop'; c.imageSmoothingEnabled = false; for (const s of P){ const [, , w, h] = s.r, [cx, cy] = s.c; c.drawImage(AV, s.li, 0, 1, 1, cx, cy, w, h); } c.globalCompositeOperation = 'source-over';
  // where they are: the union of their cells' places, on even pixels (a smaller light buffer's texels line up with it)
  let x0 = S.W, y0 = S.H, x1 = 0, y1 = 0; for (const s of P){ const [bx, by, w, h] = s.r; x0 = Math.min(x0, bx); y0 = Math.min(y0, by); x1 = Math.max(x1, bx + w); y1 = Math.max(y1, by + h); }
  const q = Math.max(1, S.lq); x0 = Math.floor(x0/q)*q; y0 = Math.floor(y0/q)*q; x1 = Math.min(S.W, Math.ceil(x1/q)*q); y1 = Math.min(S.H, Math.ceil(y1/q)*q); S.R = [x0, y0, x1 - x0, y1 - y0];
  const old = gpu ? MG : M, fresh = !old || old.width !== S.W || old.height !== S.H || (gpu && old.chip !== S.src.chip);
  const Mc = gpu ? (MG = onChip(MG, S.src, S.W, S.H)) : (M = sized(M, S.W, S.H)); const m = ctx2(Mc); m.imageSmoothingEnabled = false; const v0 = Mc.__v, was = fresh ? null : Mc.__dirty;      // (v0, was: what this frame paints, told to the chip below)
  if (fresh) m.clearRect(0, 0, S.W, S.H); else { if (was) m.clearRect(...was); m.clearRect(...S.R); } Mc.__dirty = S.R;
  for (const s of S.seq){ if (s.skip) continue; if (!s.cover){ const [bx, by, w, h] = s.r, [cx, cy] = s.c; m.drawImage(Cc, cx, cy, w, h, bx, by, w, h); continue; }
    m.save(); m.globalCompositeOperation = 'destination-out'; if (ULFAST.on) eraseOn(m, s.draw); else s.draw(eraser(m)); m.restore(); ctx2(Mc); }
  if (!gpu){ const R = S.R, P2 = fresh || !was ? R : [Math.min(R[0], was[0]), Math.min(R[1], was[1]), Math.max(R[0] + R[2], was[0] + was[2]), Math.max(R[1] + R[3], was[1] + was[3])];      // (GPU mode: only the part painted this frame sent to the chip, not the whole screen-sized mask)
    if (fresh || !was) markPainted(M, v0, 0, 0, S.W, S.H); else markPainted(M, v0, P2[0], P2[1], P2[2] - P2[0], P2[3] - P2[1]); }
  S.used = true; return (S.M = Mc);
}
let PEND = null, FEET = new Map(), TICK = 0;      // (GPU mode: the feet read back without waiting, a frame or two late: what is on its way, and the last light by person)
const feetBox = (S, i) => { const [tx, ty] = S.at[i], ax = Math.max(0, tx - UL_FEET.x), ay = Math.max(0, ty - UL_FEET.y), bx = Math.min(S.src.width, tx + UL_FEET.x + 1), by = Math.min(S.src.height, ty + UL_FEET.y + 1); return bx > ax && by > ay ? [ax, ay, bx - ax, by - ay] : null; };
/* a patch averaged as Canvas 2D draws it down (premultiplied, then back to straight colour): pre, the pixels already premultiplied
   (as the chip keeps them) */
const avg = (d, o, k, pre) => { let r = 0, g = 0, b = 0, a = 0; for (let j = o; j < o + k*4; j += 4){ const A = d[j + 3], f = pre ? 1 : A/255; r += d[j]*f; g += d[j + 1]*f; b += d[j + 2]*f; a += A; }
  return a > 0 ? [r*255/a, g*255/a, b*255/a, a/k] : [0, 0, 0, 0]; };
/* the light round each one's feet read from a light kept on the chip (GPU mode), the patch's pixels averaged as drawing it down to
   one pixel does. Read without waiting on the chip (readLater): this frame's patches go on their way and the last ones that
   came back light everyone they were read for. Someone new to the light stands in the scene's own light, as the floor does, for the
   frame or two till theirs comes back (422, his iPhone: LIGHT 26 ms with many about: each newcomer was read at once, and that one read
   waited for everything the chip had still to draw); the very first are read at once */
function feetOnChip(S, av, P){ const q = S.src.getContext('2d'), n = Math.max(1, S.n), now = ++TICK, out = av.createImageData(n, 1), o = out.data;
  if (PEND){ const d = BatchContext.readDone(PEND.R); if (d){ const F = new Map(); if (!UNITLIGHT.wait) for (const [id, v] of FEET) if (now - v.t < UNITLIGHT.keep) F.set(id, v); FEET = F; PEND.ids.forEach((id, k) => { const [, , w, h] = PEND.R.rects[k]; const v = avg(d, PEND.R.at[k], w*h, true); v.t = now; FEET.set(id, v); }); PEND = null; }
    else if (d === false || ++PEND.age > 8){ BatchContext.readDrop(PEND.R); PEND = null; } }      // (a context lost, or the chip far behind: asked again)
  const fresh = id => { const v = id != null ? FEET.get(id) : null; return v && (UNITLIGHT.wait || now - v.t < UNITLIGHT.keep) ? v : null; };
  const idOf = []; for (const s of P) if (s.li != null) idOf[s.li] = s.id;
  const rects = [], ids = [], skip = new Set(), W8 = UNITLIGHT.wait || !idOf.some(fresh);
  for (let i = 0; i < S.n; i++){ const r = feetBox(S, i); if (!r) continue; const id = idOf[i]; let v = fresh(id);
    if (!v && id != null && !W8){ skip.add(i); rects.push(r); ids.push(id); continue; }
    if (!v){ const d = q.getImageData(...r).data; v = avg(d, 0, r[2]*r[3], false); v.t = now; if (id != null) FEET.set(id, v); }
    o[i*4] = Math.round(v[0]); o[i*4 + 1] = Math.round(v[1]); o[i*4 + 2] = Math.round(v[2]); o[i*4 + 3] = Math.round(v[3]);
    if (id != null){ rects.push(r); ids.push(id); } }
  if (!PEND && rects.length){ const R = q.readLater(rects); if (R) PEND = {R, ids, age: 0}; }
  if (skip.size) for (const s of P) if (skip.has(s.li)) s.skip = true;
  av.putImageData(out, 0, 0); }
export const unitLightCanvases = () => ({M, C});      // tools: the frame's mask and its cells
