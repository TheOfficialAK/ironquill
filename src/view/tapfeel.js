/* How a tap answers (the owner, 14 Dec: "and just how the shops all look and what happens when i tap something, it's all
   just not polished"). One place for the interface's feel, drawn over the finished interface each frame (main.js, after
   hud.draw), so every button, chip, tab, row and the foot bar answer the same way without each drawing it:
   - PRESSED: the thing under the finger goes down a pixel and lights up, the moment the finger lands (main.js press
     calls feelDown), and stays down at least MOTION.press after it lifts; a drag or a scroll lets it up (feelCancel).
     Only what does something is pressed (a hit with an act), never a sheet's background or a word with a tip alone. A
     hit may name its drawn rectangle as vis when its tap area is grown past it (a chip, a tab). A thing that stands in
     the world (fig: a place on the map, a person, a building) has no plate to press: a gold ring lights at its foot instead
     (422, the user, 23 Dec: "i occasionally see the black hit/tap box of a place when i tap"). Nothing dark is ever laid
     over a tap area: a chip's area is a thumb tall, taller than the chip, and the dark ran out over the map round it (the
     user, 24 Dec: "can we eliminate that black box whenever we tap any zone?"). The light is the thing's own pixels,
     and only the button's (441, the user, 27 Dec: "can we avoid these glowing boxes"): a tap area is grown past what is
     drawn, so the press lights the plate drawn there (plateOf: gfx/draw.js nine notes each plate while something is
     pressed) and nothing past its edges; a row, a tab or a word with no plate of its own lights its words alone, its
     ground left as it was. It goes out the moment the page changes under it.
   - HEARD: the tap's soft click is main.js's (audio/sound.js soundTap); a card or sheet opening or closing, a coin
     landing and a refusal have their own small sounds (soundUi), under the EFFECTS switch and volume.
   - COINS: gold paid flies from the purse in the header to the button that paid it (feelPaid); a thing put on the
     couriers' basket flies from its button to the basket's line (feelAdded); where it lands pops (feelPop), and the
     purse's number ticks to its new sum (purseShown, read by view/header.js).
   - WORDS IN PLACE: a button that cannot do it shakes and says why on itself for a moment ("NEED 40 G MORE",
     feelDeny), not in a note far away.
   With the system's reduce motion nothing slides, shakes or flies: the press still lights, the landing still glows, the
   number goes straight to its sum. The UI audit reads a settled frame: while it reads (globalThis.__IQ_AUDIT) nothing
   here is drawn and the purse shows its sum, unless a tool pins a moment with FEEL.hold ({press, deny, fly, pop, card:
   the share of the way, 0 to 1}) to picture it. View only: nothing here reads or writes the guild but the purse's sum. */
import { liveDraw } from './framepace.js';
import { MOTION, ease } from './uiengine.js';
import { text as T, textWidth } from '../gfx/font.js';
import { nine } from '../gfx/draw.js';
import { whole } from '../sim/numfmt.js';
import { soundUi } from '../audio/sound.js';
import { tapHit, swallow } from './tapslop.js';

const RED = '#ff9a8a';
export const FEEL = globalThis.__IQ_FEEL = globalThis.__IQ_FEEL || {press: null, last: null, pt: null, flights: [], pops: {}, deny: null, targets: {}, hold: null, still: null, purse: null, denied: 0};
const nowS = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())/1000;
let RM = null;
/* the system's reduce motion (or a tool's FEEL.still): fades only */
export const stillMotion = () => { if (FEEL.still != null) return !!FEEL.still; if (RM == null){ try { RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { RM = false; } } return !!RM; };
/* the UI audit reading a frame, with no moment pinned: everything at rest */
export const feelSettled = () => !!globalThis.__IQ_AUDIT && !FEEL.hold;
const held = k => FEEL.hold && FEEL.hold[k] != null ? Math.max(0, Math.min(1, FEEL.hold[k])) : null;
const sfx = (k, v) => { if (!globalThis.__IQ_AUDIT) soundUi(k, v); };

/* ---- pressed ---- */
/* the finger lands at (x, y) in UI units (main.js press): the hit under it goes down */
export function feelDown(hud, x, y, W, H, u){
  FEEL.pt = {x, y, t: nowS()};
  const h = hud && hud.hits ? tapHit(hud.hits, x, y, W, H, u) : null;
  if (!h || !(h.fn || h.act) || h.bg || swallow(h) || h.w*h.h >= .3*W*H){ FEEL.press = null; return; }
  const v = h.vis || h; FEEL.press = FEEL.last = {x: v.x, y: v.y, w: v.w, h: v.h, at: {x: v.x, y: v.y, w: v.w, h: v.h}, hit: {x: h.x, y: h.y, w: h.w, h: h.h}, cut: !!h.cut, fig: !!h.fig && !h.plate, page: hud.modal, t0: nowS(), up: null}; globalThis.__IQ_PLATES = []; liveDraw(); }
/* the finger lifts: the press holds its MOTION.press, then lets go */
export function feelUp(){ if (FEEL.press && FEEL.press.up == null) FEEL.press.up = nowS(); }
/* a drag or a scroll: never a press */
export function feelCancel(){ FEEL.press = null; }
/* the point last touched, if it was just now (the item card rises from it) */
export function feelPoint(){ const P = FEEL.pt; return P && nowS() - P.t < 1.5 ? {x: P.x, y: P.y} : null; }
/* a card or sheet opened or closed: its sound */
export function feelSheet(k){ if (k) sfx(k, k === 'page' ? .55 : .7); }
export function feelOpen(){ sfx('open', .7); }

/* ---- coins and pops ---- */
/* where a coin lands, said by whoever draws it this frame (the purse in the header, the basket's line, the SEND button) */
export function feelTarget(key, r){ if (r) FEEL.targets[key] = {x: r.x, y: r.y, w: r.w, h: r.h, t: nowS()}; }
const target = key => { const R = FEEL.targets[key]; return R && nowS() - R.t < .6 ? R : null; };
/* the thing at key grows and settles back */
export function feelPop(key){ FEEL.pops[key] = nowS(); liveDraw(); }
/* gold paid: coins from the purse to the button pressed (n of them, three by default) */
export function feelPaid(n){ const P = FEEL.last; feelPop('purse'); if (!P) return; launch('purse', rectOf(P), n || 3, null); }
/* gold taken in (a piece sold): coins from the button to the purse */
export function feelEarned(n){ const P = FEEL.last; if (!P) return; launch(rectOf(P), 'purse', n || 3, 'purse'); }
/* a thing put on the couriers' basket: a coin from its button to the basket's line, which pops */
export function feelAdded(){ const P = FEEL.last; if (!P) return; launch(rectOf(P), 'basket', 2, 'basket'); }
const rectOf = P => ({x: P.x, y: P.y, w: P.w, h: P.h});
function launch(from, to, n, pop){ const t = nowS();
  if (stillMotion()){ if (pop) feelPop(pop); sfx('coin', .5); return; }
  for (let i = 0; i < n; i++) FEEL.flights.push({from, to, pop, t0: t + i*.06, i, last: i === n - 1}); liveDraw(); }
/* a flight's end: a key's target where it is now (the basket's line, else the foot bar's SEND, else the purse), or a rectangle */
const endOf = e => typeof e !== 'string' ? e : target(e) || (e === 'basket' ? target('send') || target('purse') : null);

/* ---- words in place ---- */
/* the button just pressed cannot do it: it shakes and says why on itself (words, then shorter ones if they do not fit) */
export function feelDeny(...words){ const P = FEEL.last; FEEL.denied++; sfx('denied', .9); if (!P) return false;
  FEEL.deny = {x: P.x, y: P.y, w: P.w, h: P.h, hit: P.hit, at: P.at, cut: P.cut, words: words.filter(Boolean), t0: nowS()}; liveDraw(); return true; }
/* too little gold: how much more it needs, on the button */
export function feelShort(cost, gold){ const need = Math.max(1, Math.ceil((cost || 0) - (gold || 0)));
  return cost ? feelDeny(`NEED ${whole(need)} G MORE`, `NEED ${whole(need)} G`, 'NEED GOLD') : feelDeny('NOT ENOUGH GOLD', 'NEED GOLD'); }
/* a shop's answer read once: 'ok' pays (coins from the purse), 'cost' says what it needs, the rest say why in a word or two */
const WHY_SHORT = {gone: ['SOLD', 'SOLD'], away: ['COMPANY HAS LEFT', 'NOT HERE'], beds: ['NO FREE BED', 'NO BED'], full: ['PACK IS FULL', 'FULL'], sold: ['SOLD', 'SOLD']};
export function feelBought(r, cost, gold){ if (r === 'ok'){ feelPaid(); return true; } if (r === 'cost'){ feelShort(cost, gold); return false; }
  const W = WHY_SHORT[r] || ['CANNOT NOW', 'NO']; feelDeny(...W); return false; }

/* ---- the purse's number ticking to its sum (view/header.js) ---- */
const shownAt = (P, t) => { const k = ease((t - P.t0)/MOTION.tick); return k >= 1 ? P.to : Math.round(P.from + (P.to - P.from)*k); };
export function purseShown(G){ const v = Math.round((G && G.gold) || 0); if (feelSettled() || stillMotion()) return v;
  const t = nowS(), P = FEEL.purse; if (!P || P.G !== G){ FEEL.purse = {G, from: v, to: v, t0: t}; return v; }
  if (P.to !== v){ P.from = shownAt(P, t); P.to = v; P.t0 = t; }
  const s = shownAt(P, t); if (s !== v) liveDraw(); return s; }

/* ---- drawn over the finished interface, once a frame (main.js) ---- */
const near = (a, b) => Math.abs(a.x - b.x) < 1.5 && Math.abs(a.y - b.y) < 1.5 && Math.abs(a.w - b.w) < 1.5 && Math.abs(a.h - b.h) < 1.5;
const still = (hud, hit) => !!(hud && hud.hits && hud.hits.some(h => near(h, hit)));
const clip = (c, r) => { const x = Math.max(0, Math.round(r.x)), y = Math.max(0, Math.round(r.y)), w = Math.min(c.width, Math.round(r.x + r.w)) - x, h = Math.min(c.height, Math.round(r.y + r.h)) - y; return w > 1 && h > 1 ? {x, y, w, h} : null; };
export function drawFeel(hud, g, W, H){
  if (!g || !g.canvas) return; const AU = globalThis.__IQ_AUDIT; if (AU && !FEEL.hold) return;
  globalThis.__IQ_AUDIT = null;      // (nothing here is part of the screen's layout)
  try { const t = nowS(); g.save(); g.imageSmoothingEnabled = false; drawPress(hud, g, t); drawPops(g, t); drawDeny(hud, g, t); drawFlights(g, t); g.restore(); if (globalThis.__IQ_PLATES) globalThis.__IQ_PLATES = FEEL.press || FEEL.deny ? [] : null; }
  catch (e) { FEEL.flights.length = 0; FEEL.press = null; FEEL.deny = null; }
  finally { globalThis.__IQ_AUDIT = AU; } }
/* the plate drawn this frame for a pressed thing: the one that fits its tap area (or the vis it names) best, most of it inside and as wide, and
   not covered by a sheet or a card drawn after it; null for a row or a word drawn on no plate of its own */
export function plateOf(P, L, g){ let best = null, fit = 0; const H = P.at;
  (L || []).forEach((q, i) => { if (q.g !== g || q.w < .6*H.w) return; const iw = Math.min(q.x + q.w, H.x + H.w) - Math.max(q.x, H.x), ih = Math.min(q.y + q.h, H.y + H.h) - Math.max(q.y, H.y), a = iw > 0 && ih > 0 ? iw*ih : 0; if (a < .75*q.w*q.h) return;
    const f = a/(q.w*q.h + H.w*H.h - a); if (f < fit || L.some((o, j) => j > i && o.g === g && o.w*o.h > q.w*q.h*1.5 && o.x <= q.x && o.y <= q.y && o.x + o.w >= q.x + q.w && o.y + o.h >= q.y + q.h)) return; fit = f; best = q; }); return best; }
/* the pressed thing's rectangle set to its plate (within the tap area where a list's edge cut it) */
function settle(P, g){ const q = plateOf(P, globalThis.__IQ_PLATES, g), H = P.hit; P.bare = !q; if (q){ P.x = q.x; P.y = q.y; P.w = q.w; P.h = q.h; }
  if (P.cut){ const y = Math.max(P.y, H.y); P.h = Math.min(P.y + P.h, H.y + H.h) - y; P.y = y; } }
const PAD = [];
function drawPress(hud, g, t){ const P = FEEL.press; if (!P) return;
  const hp = held('press'); let k = 1;
  if (hp == null){ if (!P.fig && (hud.modal !== P.page || !still(hud, P.hit))){ FEEL.press = null; return; }      /* (another page under the finger: nothing of the last stays lit) */
    if (P.up != null){ const end = Math.max(P.up, P.t0 + MOTION.press); k = t <= end ? 1 : 1 - (t - end)/.08; if (k <= 0 || !still(hud, P.hit)){ FEEL.press = null; return; } } }
  else k = hp;
  if (P.fig) return ringAt(g, P, hp != null ? hp : ease(Math.min(1, (t - P.t0)/.16)), k);
  settle(P, g); const R = clip(g.canvas, P); if (!R || typeof document === 'undefined') return; liveDraw();
  const lay = i => { const c = PAD[i] || (PAD[i] = document.createElement('canvas')); if (c.width < R.w || c.height < R.h){ c.width = Math.max(c.width, R.w); c.height = Math.max(c.height, R.h); } const q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, c.width, c.height); q.drawImage(g.canvas, R.x, R.y, R.w, R.h, 0, 0, R.w, R.h); return q; };      /* (drawlint: two kept, made once, only while a finger is down) */
  if (k > .5 && !P.bare){ const a = lay(0); g.clearRect(R.x, R.y + 1, R.w, R.h - 1); g.drawImage(a.canvas, 0, 0, R.w, R.h - 1, R.x, R.y + 1, R.w, R.h - 1); }      // a pixel down, itself and nothing laid twice
  const b = lay(1);
  if (P.bare){ const a = lay(0); b.globalCompositeOperation = 'multiply'; for (let i = 0; i < 2; i++) b.drawImage(a.canvas, 0, 0, R.w, R.h, 0, 0, R.w, R.h); }      // (by itself twice: a dark ground falls to nothing, bright words stay)
  b.globalCompositeOperation = 'lighter'; b.drawImage(g.canvas, R.x, R.y, R.w, R.h, 0, 0, R.w, R.h); b.globalCompositeOperation = 'source-over';
  g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .5*k; g.drawImage(b.canvas, 0, 0, R.w, R.h, R.x, R.y, R.w, R.h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }      // its own words and plate lit, only where something is drawn: never a box over the map
/* the ring at the foot of a thing in the world: two soft gold ellipses opening (o 0 to 1), gone as the finger lifts (k) */
function ringAt(g, P, o, k){ liveDraw(); const rx = Math.max(9, Math.min(26, P.w*.45))*(stillMotion() ? 1 : .6 + .4*o), cx = P.x + P.w/2, cy = P.y + P.h*.72;
  for (const [w, a] of [[3, .22], [1, .85]]){ g.strokeStyle = `rgba(255,224,140,${(a*k).toFixed(3)})`; g.lineWidth = w; g.beginPath(); g.ellipse(cx, cy, rx, rx*.5, 0, 0, Math.PI*2); g.stroke(); } }
function drawDeny(hud, g, t){ const D = FEEL.deny; if (!D) return; const hd = held('deny'), d = hd != null ? hd*MOTION.deny : t - D.t0;
  if (d > MOTION.deny || (hd == null && d > .1 && D.hit && !still(hud, D.hit))){ FEEL.deny = null; return; } liveDraw(); settle(D, g);
  const dx = stillMotion() ? 0 : Math.round(Math.sin(d*46)*3*Math.max(0, 1 - d/MOTION.shake)), a = Math.min(1, d/.05)*(d > MOTION.deny - .25 ? (MOTION.deny - d)/.25 : 1);
  const x = Math.round(D.x) + dx, y = Math.round(D.y), w = Math.round(D.w), h = Math.round(D.h);
  g.globalAlpha = Math.max(0, a); nine(g, 'plate', x, y, w, h, 4); g.fillStyle = 'rgba(110,26,30,.5)'; g.fillRect(x + 2, y + 2, w - 4, h - 4);
  const word = D.words.find(s => textWidth(s) <= w - 8) || D.words[D.words.length - 1];
  T(g, word, x + w/2, y + Math.round(h/2) - 3, RED, 'center'); g.globalAlpha = 1; }
function drawPops(g, t){ for (const key of Object.keys(FEEL.pops)){ const hp = held('pop'), d = hp != null ? hp*MOTION.pop : t - FEEL.pops[key], R0 = target(key);
  if (d > MOTION.pop || !R0){ delete FEEL.pops[key]; continue; } liveDraw(); const R = clip(g.canvas, R0); if (!R) continue; const k = Math.sin(Math.PI*Math.max(0, d)/MOTION.pop);
  if (stillMotion()){ g.fillStyle = `rgba(255,224,140,${(.18*k).toFixed(3)})`; g.fillRect(R.x, R.y, R.w, R.h); continue; }
  const s = 1 + Math.min(.35, 3.5/Math.max(6, R.h))*k, sw = Math.round(R.w*s), sh = Math.round(R.h*s), cx = R.x + R.w/2, cy = R.y + R.h/2;
  g.drawImage(g.canvas, R.x, R.y, R.w, R.h, Math.round(cx - sw/2), Math.round(cy - sh/2), sw, sh); } }
/* a coin: the header's own, a little larger in the air */
function coin(g, x, y, big){ x = Math.round(x) - 3; y = Math.round(y) - 3; g.fillStyle = '#4a3408'; g.fillRect(x, y + 1, 7, 5); g.fillRect(x + 1, y, 5, 7);
  g.fillStyle = '#7a5a12'; g.fillRect(x + 1, y + 1, 5, 5); g.fillStyle = '#f2c55e'; g.fillRect(x + 2, y + 1, 3, 5); g.fillRect(x + 1, y + 2, 5, 3); g.fillStyle = '#fff2b0'; g.fillRect(x + 2, y + 2, 1, big ? 2 : 1); }
function drawFlights(g, t){ const F = FEEL.flights; for (let i = F.length - 1; i >= 0; i--){ const f = F[i], hf = held('fly'), a = endOf(f.from), b = endOf(f.to);
  if (!a || !b){ F.splice(i, 1); continue; } const d = hf != null ? hf*MOTION.fly : t - f.t0; if (d < 0){ liveDraw(); continue; }
  if (d >= MOTION.fly){ F.splice(i, 1); if (f.pop) feelPop(f.pop); if (f.i === 0 || f.last) sfx('coin', f.last ? .55 : .4); continue; } liveDraw();
  const p = ease(d/MOTION.fly), x0 = a.x + a.w/2 + (f.i - 1)*3, y0 = a.y + a.h/2, x1 = b.x + Math.min(b.w/2, 10), y1 = b.y + b.h/2, mx = (x0 + x1)/2, my = Math.min(y0, y1) - 24 - Math.abs(x1 - x0)*.12;
  const q = 1 - p, x = q*q*x0 + 2*q*p*mx + p*p*x1, y = q*q*y0 + 2*q*p*my + p*p*y1;
  coin(g, x, y, p > .2 && p < .8); } }
