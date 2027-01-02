/* The mark each kind of skill leaves (the user, 29 Dec: "this ties into skills being visually detailed yes"). View only;
   which kind a blow was is sim/scarkinds.js's, what breaks and how seldom sim/scars.js's. Four things here: the mark itself
   on the floor (marksOf, made by view/blowmarks.js and painted once into the ground by view/roomscars.js, so it costs nothing after), what it
   does to a thing it broke (dressArt: the kept picture gone over once, rimed, sooted, eaten, withered), the moment (the
   thing breaking and the skill that broke it as one, in the skill's own colours: momentFx, drawMoment), and a light mark
   now and then that is gone again within the visit (lightMarks, drawLight). */
import { MARK, SPLIT, kindOf, readHow } from '../sim/scarkinds.js';
import { makeMark, paintMarks, reachCells, waysOf } from './blowmarks.js';
import { SCAR, blows, blowHow } from '../sim/scars.js';
import { T } from '../sim/dungeon.js';
import { hashSeed } from '../sim/rng.js';
import { ELEM } from './spellbook.js';
import { part, glow } from './spells.js';
import { spr } from '../gfx/draw.js';
import { META } from '../gfx/atlas-meta.js';
import { lit } from '../gfx/depth.js';
import { TREE } from '../sim/treescars.js';

const fract = v => v - Math.floor(v), H = (a, b, c) => fract(Math.sin(a*127.1 + b*311.7 + c*74.7)*43758.5453), cl = v => v < 0 ? 0 : v > 1 ? 1 : v;

/* ------------------------------------------------------------------ what a broken thing leaves on the floor */
/* the marks of one scar (sim/scars.js), each where the blow truly came down: under a column and where its head fell, out from the
   foot of a wall that gave way, else on the spot */
export function marksOf(s){ const how = s.how || readHow(0, s.v || 0), at = (x, y, m, o) => ({x, y, m, st: s.st || 0, how, age: s.age || 0, t: s.t, ...o});
  if (s.k === 'great') return [at(s.x, s.y, 0, {big: 1})]; if (s.k === 'crack' || s.k === 'burn') return [at(s.x, s.y, s.m || (s.k === 'burn' ? 1 : 0))]; if (s.st) return [];
  if (s.k === 'wall') return [at(s.x + (s.f ? 1 : 0), s.y + (s.f ? 0 : 1), s.m || 0, {how: {...how, shape: how.shape || 1, dir: (s.f ? 0 : Math.PI/2) + (H(how.seed, 1, 2) - .5)*1.1}})];
  const L = [at(s.x, s.y, s.m || 0)]; if (s.k === 'col' && s.n > 1) L.push(at(s.x + s.dx*Math.floor(s.n), s.y + s.dy*Math.floor(s.n), 0, {how: {dir: Math.atan2(s.dy, s.dx), pow: .2 + .3*H(how.seed, 3, 4), shape: 1, seed: 1 + how.seed*7 % 1023}})); return L; }
/* what paintMarks made, as a picture: a slot a cell (sixteen across), or whole (one piece, to be laid over the floor in one go) */
export function patchOf(R, whole){ const n = R ? R.cells.length : 0; if (!n) return null; let u = 0, v = 0, w = 512, h = Math.ceil(R.slots.length/16)*16; if (whole){ u = Math.min(...R.cells.map(([c, r]) => c - r))*16 - 16; v = Math.min(...R.cells.map(([c, r]) => c + r))*8; w = Math.max(...R.cells.map(([c, r]) => c - r))*16 + 16 - u; h = Math.max(...R.cells.map(([c, r]) => c + r))*8 + 16 - v; }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;      // (drawlint: once a mark, when it is made; whoever asked holds it with the mark: roomscars.js, bloodart.js, lightMarks here)
  const g = cv.getContext('2d'), im = g.createImageData(w, h), D = new Uint32Array(im.data.buffer); for (const [c, r, k] of R.cells){ const x = whole ? (c - r)*16 - 16 - u : k % 16*32, y = whole ? (c + r)*8 - v : (k >> 4)*16, S = R.slots[k]; for (let i = 0; i < 512; i++) if (S[i]) D[(y + (i >> 5))*w + x + (i & 31)] = S[i]; }
  g.putImageData(im, 0, 0); return {cv, u, v}; }

/* ------------------------------------------------------------------ what it does to the thing it broke */
/* the kept picture gone over once and kept beside it: every pixel by where it lies on the thing (its top edge, how far down) */
export function dressArt(B, m, how){ m = kindOf(m); if (!B || !B.cv || m < 2 || m === 8) return B; const a = how ? how.seed : 0, K = B.dressed || (B.dressed = new Map()), key = m*1024 + a; if (K.has(key)) return K.get(key); if (K.size > 7) K.delete(K.keys().next().value); const W = B.cv.width, Hh = B.cv.height, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const g = cv.getContext('2d', {willReadFrequently: true}); g.drawImage(B.cv, 0, 0); const im = g.getImageData(0, 0, W, Hh); dressPixels(im.data, W, Hh, m, a, how); g.putImageData(im, 0, 0); const D = Object.assign({}, B, {cv, dressed: null}); K.set(key, D); return D; }
/* thickest on the side the blow came from and only as far round as it was hard, its edge ragged */
export function dressPixels(D, W, Hh, m, a, how, mid = W/2){ const side = how && how.dir != null ? -Math.sign(Math.cos(how.dir) - Math.sin(how.dir)) : 0, far = how ? .35 + how.pow*.75 : 9, took = (x, y) => far > 2 || H(x >> 2, y >> 2, a)*.45 + H(x >> 1, y >> 1, a + 5)*.15 + (side ? .5 - side*(x/W - .5) : Math.abs(x/W - .5 - (H(1, 7, a) - .5)*.5)*1.3)*.75 < far;
  const S = D.slice(), on = (x, y) => x >= 0 && y >= 0 && x < W && y < Hh && S[(y*W + x)*4 + 3] > 200, put = (x, y, r, g, b, k = 1) => { if (x < 0 || y < 0 || x >= W || y >= Hh || m !== 3 && !took(x, y)) return; const i = (y*W + x)*4; if (D[i + 3] < 200 && k < 1) return; D[i] += (r - D[i])*k; D[i + 1] += (g - D[i + 1])*k; D[i + 2] += (b - D[i + 2])*k; D[i + 3] = 255; };
  const slant = (H(2, 8, a) - .5)*2.4, gap = 9 + Math.floor(H(3, 9, a)*9); let foot = 0; for (let y = Hh - 1; y >= 0 && !foot; y--) for (let x = 0; x < W; x++) if (on(x, y)){ foot = y; break; }
  for (let x = 0; x < W; x++){ let d = -1; const h = H(x, 1, a), h2 = H(x >> 1, 2, a); for (let y = 0; y < Hh; y++){ if (!on(x, y)){ d = -1; continue; } d++; const n = H(x, y, 3), n2 = H(x >> 1, y >> 1, 4);
      if (m === 2){ if (d < 2 + h*2) put(x, y, d ? 214 : 250, d ? 236 : 254, 255); else put(x, y, 150, 200, 240, n2 < .3 ? .5 : .22); if (!on(x, y + 1) && y < foot - 5 && h2 < .55 && (x & 1)) for (let j = 1; j <= 2 + h*5; j++) put(x, y + j, 206 - j*8, 234 - j*4, 255); }      /* (rime on every edge that looks up, icicles from what overhangs) */
      else if (m === 3){ const tree = a < 0, w = Math.abs(x - mid - (tree ? (H(0, y >> 3, a) - .5)*3 + (H(1, y >> 1, a) - .5)*1.6 : Math.sin(y*.55 + a)*3 + (H(0, y >> 2, a) - .5)*5)); if (tree && y < foot*.52){ if (w < H(x < mid ? 5 : 6, y >> 1, a)*4 - .6) D[(y*W + x)*4 + 3] = 0; else if (w < 5 + h*7 && n2 < .95 - w*.06) put(x, y, 34 + n*18, 26 + n*12, 22, .9); else if (n2 < .3) put(x, y, 92, 66, 38, .6); } else if (w < (tree ? .7 + n2*1.3 : 1)) tree ? n2 > .16 && put(x, y, ...(w > 1.25 ? [74, 50, 32] : n < .45 ? [122, 90, 58] : n < .9 ? [148, 112, 74] : [176, 140, 96])) : put(x, y, n < .5 ? 178 : 236, n < .5 ? 190 : 240, 255); else put(x, y, 20, 15, 20, w < 3 ? .85 : n2 < .5 - w*.03 ? .55 : .15); }      /* (split down its length, the edges charred; of a tree the bare wood shows down the trunk only, its crown is scorched black round the split and withers) */
      else if (m === 4){ const i = (y*W + x)*4, v = (S[i]*.3 + S[i + 1]*.59 + S[i + 2]*.11)*.62; put(x, y, v*.98, v*.9, v*1.16, .88); if (n2 < .1) put(x, y, 14, 9, 20, .7); }
      else if (m === 5){ put(x, y, 255, 246, 214, d < 2 ? .7 : .2); if (y > foot - 5 && n2 < .16) put(x, y, 104, 158, 66); if (y > foot - 6 && n > .955) put(x, y, 255, 236, 140); }
      else if (m === 6){ if (d < 3 + h2*Hh*.35 && H(x >> 1, 9, a) < .62) put(x, y, d === 0 ? 196 : 92, d === 0 ? 226 : 122, d === 0 ? 84 : 34, .72); if (n2 < .09) put(x, y, 26, 32, 12, .9); }      /* (run down from the top, holes eaten in it) */
      else if (m === 7){ const w = ((x + y*slant + (n2 - .5)*1.2) % gap + gap) % gap; if (w < 1.2 && n2 > .2) put(x, y, 18, 13, 16, .85); else if (w < 2.2 && n2 > .2) put(x, y, 240, 230, 212, .5); }
      else if (m === 9){ if (d < 1 + h*2 && h2 < .7){ put(x, y, 214, 186, 255); if (h2 < .32) for (let j = 1; j < 2 + h*5; j++) put(x, y - j, 196 - j*8, 160 - j*8, 250); } else if (n2 < .22) put(x, y, 128, 90, 220, .45); } } } }

/* a tree as such a blow leaves it, by its sprite: kept while they are few */
const TREES = new Map();
export function dressSprite(sn, flip, m, old, h = 0){ h &= 3; const k = sn + (flip ? '<' : '>') + m + (old ? 'b' : '') + h, sh = lit(sn, !!flip); let D = TREES.get(k); if (D !== undefined) return D; const q = META[sn]; if (!q) return null; if (TREES.size > 11) TREES.delete(TREES.keys().next().value);
  const cv = document.createElement('canvas'), pad = 6; cv.width = q[2] + 2; cv.height = q[3] + pad; const ax = flip ? q[2] - 1 - q[4] : q[4], g = cv.getContext('2d', {willReadFrequently: true}); if (sh) g.drawImage(sh.c, ax + 1 - sh.ax, q[5] - sh.ay, q[2], q[3]); else spr(g, sn, ax + 1, q[5], flip); const im = g.getImageData(0, 0, cv.width, cv.height), A = im.data; for (let i = 3; i < A.length; i += 4) if (A[i] < 200) A[i] = 0; else if (old && A[i - 2] > A[i - 3] && A[i - 2] > A[i - 1]){ const v = A[i - 2]; A[i - 3] = v*.86; A[i - 2] = v*.6; A[i - 1] = v*.32; } dressPixels(A, cv.width, cv.height, m, -1 - h, null, ax + 1); g.putImageData(im, 0, 0); D = {cv, ax: ax + 1, ay: q[5], sh}; TREES.set(k, D); return D; }
/* a tree standing by a strong blow keeps it a little while: rimed, withered, eaten, pale; then it is itself again */
export function drawTouched(g, p, sn, x, y, t){ const q = p.touched, u = (t - q.t)/LIGHTMARKS.life[q.m]; if (u >= 1 || u < 0) return; const D = dressSprite(sn, /^f_(fir|lf_)/.test(sn) ? false : p.flip, q.m, false, Math.floor(p.x*5 + p.y*3)); if (!D) return; const a = g.globalAlpha; g.globalAlpha = a*Math.min(1, (t - q.t)*4)*Math.min(1, (1 - u)*2.5)*.8; g.drawImage(D.cv, Math.round(x) - D.ax, Math.round(y) - D.ay); g.globalAlpha = a; }

/* ------------------------------------------------------------------ the moment */
const R0 = Math.random, TAU = Math.PI*2, WAIT = .16;      // (a hero's cast lands a moment after its gather, view/spells.js W: the thing gives as it does)
const ramp = m => ELEM[MARK[m]].ramp;
/* half of what flies off is the thing's own, half the skill's */
export const partCols = (m, own) => (m = kindOf(m)) ? [own, 'rgb(' + ramp(m)[1] + ')'] : null;
export const waitOf = e => e.h ? WAIT : 0;
/* e the scar's event, its how the blow's own (sim/scars.js): more flies the harder it was, and the way it was struck */
export function momentFx(e, fx, wait, big){ if (e.m >= SPLIT) cleftFx(e, fx, wait); const m = kindOf(e.m); if (!m) return; const w = e.how || {pow: .6, shape: 0, dir: null}, n = Math.round(10 + 16*w.pow) + (big ? 6 : 0), aim = w.shape && w.dir != null, d = w.dir == null ? R0()*TAU : w.dir, A = Math.atan2(Math.cos(d) + Math.sin(d), Math.cos(d) - Math.sin(d)), open = [TAU, 1.5, 2.8, .8][aim ? w.shape : 0], P = [];
  for (let i = 0; i < n; i++) P.push([A + (i < 3 ? 3 : 1)*(R0() - .5)*open, w.shape === 2 ? .75 + R0()*.25 : .35 + R0()*.65, R0(), i]); fx.push({k: 'markfx', x: e.x, y: e.y, m, t: -wait, life: [0, 1.6, 2.4, 1, 1.8, 2, 1.9, .7, 1.3, 1.9][m], P, K: .75 + .6*w.pow, sx: Math.cos(d) - Math.sin(d), sy: (Math.cos(d) + Math.sin(d))*.5}); }
/* where a new mark met an older one of the other kind: frost on hot stone goes up in steam, fire takes poison off in a green smoke */
export function hiss(M, under, fx){ for (const o of under){ if (Math.hypot(o.x - M.x, o.y - M.y) > (o.size + M.size)*.8) continue; const a = kindOf(o.m), b = kindOf(M.m), k = (a === 1 || a === 3) && b === 2 || a === 2 && b === 1 ? 1 : a === 6 && b === 1 ? 2 : 0; if (!k) continue;
  const P = []; for (let i = 0; i < 16; i++) P.push([R0()*TAU, R0(), R0(), i]); fx.push({k: 'markfx', hiss: k, x: (o.x + M.x)/2, y: (o.y + M.y)/2, t: 0, life: 2.6, P}); return; } }
const STEAM = [['236,242,250', '206,218,232', '170,184,204', '236,242,250'], ['168,190,96', '120,140,70', '80,92,58', '142,160,84']];
function drawHiss(g, f, S){ const [x, y] = S(f.x, f.y), D = STEAM[f.hiss - 1]; g.save(); for (const [an, v, c, i] of f.P){ const q = (f.t - i*.07)/(1.1 + c*.6); if (q <= 0 || q >= 1) continue; part(g, 'smoke', x + Math.cos(an)*16*v + Math.sin(q*4 + i)*3, y + Math.sin(an)*8*v - q*(20 + 22*c), 1.5 + 4.5*q, D, .7*(1 - q)*Math.min(1, q*8), 0); } g.restore(); }
/* the floor splitting: the crack runs out from the blow with the dust thrown up along it, and a light deep in it that dies away
   (fire, holy light and the rest their own; a plain weight has only the dust) */
function cleftFx(e, fx, wait){ const P = [], s = marksOf({...e, x: Math.floor(e.x), y: Math.floor(e.y)})[0], M = makeMark(s); for (let i = 0; i < 24; i++) P.push([R0(), R0() - .5, R0(), i]); fx.push({k: 'markfx', cleft: 1, x: M.x, y: M.y, L: waysOf(M), m: kindOf(e.m), t: -wait, life: 7 + 5*M.pow, P}); }
const heat = f => f.m && f.m !== 7 ? Math.max(0, 1 - f.t/f.life)**1.3*(.86 + .14*Math.sin(f.t*9 + f.x)) : 0, ran = f => f.t/.36*2.4;
/* on the floor itself, under whoever stands there */
function cleftLight(g, f, S){ const hot = heat(f), run = ran(f), C = ELEM[MARK[f.m]].ramp; if (f.t < 0 || hot < .02) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  const low = .035 + .09*(1 - hot)*(1 - hot), thin = .3 + .7*hot;      /* (it dies back into the deepest of it, a thin line at the last) */
  for (const wide of [0, 1]){ g.beginPath(); for (const [x0, y0, x1, y1, w, far] of f.L) if (far < run && w > low && w > .08 === !!wide){ const [a, b] = S(f.x + x0, f.y + y0), [c, d] = S(f.x + x1, f.y + y1); g.moveTo(a, b + 1); g.lineTo(c, d + 1); } for (const [col, k, z] of [[C[2], .75, 4], [hot > .45 ? C[1] : C[2], 1, 1.8]]){ g.strokeStyle = `rgba(${col},${(k*Math.min(1, hot*2)*(z > 2 ? hot : 1)).toFixed(3)})`; g.lineWidth = z*(wide ? 1.3 : .8)*thin; g.stroke(); } } g.restore(); }
function drawCleft(g, f, S){ const t = f.t, L = f.L, C = ELEM[MARK[f.m]].ramp, run = ran(f), hot = heat(f), at = (x, y) => S(f.x + x, f.y + y); g.save();
  if (hot > .02) for (let i = 0; i < L.length; i += Math.max(3, Math.ceil(L.length/12))) if (L[i][5] < run){ const [x, y] = at(L[i][2], L[i][3]); glow(g, x, y - 2, 12, C[1], .28*hot); }
  if (t < 2.2) for (const [u, v, c, i] of f.P){ const s = L[Math.floor(u*L.length)]; if (!s) break; const q = t - s[5]/2.4*.36 - c*.08; if (q < 0) continue; const [x, y] = at(s[2] + v*.2, s[3] + v*.2), o = Math.min(1, q/1.7), h = Math.sin(Math.min(1, q/(.4 + c*.25))*Math.PI)*(12 + 16*c);
    if (i % 3) part(g, 'smoke', x + v*26*o, y - 3 - 13*o*(.5 + c), 2 + 4.5*o, DUST, .62*(1 - o)*Math.min(1, q*10), 0); else if (q < .4 + c*.25) part(g, 'chunk', x + v*34*q, y - h, 1, DUST, 1, q*9 + i); }
  g.restore(); }
const DUST = ['150,138,122', '184,172,152', '112,100,90', '150,138,122'], zag = (g, x0, y0, x1, y1, s, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i < 6; i++) g.lineTo(Math.round(x0 + (x1 - x0)*i/6 + (H(i, s, 1) - .5)*11), Math.round(y0 + (y1 - y0)*i/6 + (H(i, s, 2) - .5)*7)); g.lineTo(x1, y1); g.stroke(); };
export function drawMoment(g, f, S){ if (f.t < 0) return; if (f.hiss) return drawHiss(g, f, S); if (f.cleft) return drawCleft(g, f, S); const u = f.t/f.life, t = f.t, m = f.m, E = ELEM[MARK[m]], C = E.ramp, SM = C.concat([E.smoke]), [x, y0] = S(f.x, f.y), y = y0 - 6, K = f.K, out = 1 - (1 - Math.min(1, t/.5))**3, fade = Math.min(1, (1 - u)*2.4); g.save();
  if (u < .3 && m !== 4 && m !== 7) glow(g, x, y - 4, 24*K, C[1], .34*(1 - u/.3));
  for (const [an, v, c, i] of f.P){ const ca = Math.cos(an), sa = Math.sin(an)*.5, r = (10 + 26*v)*K, odd = i & 1;
    if (m === 1){ const q = (t*(.6 + c*.5) + c) % 1; part(g, 'ember', x + ca*r*.55 + Math.sin(t*5 + i)*3, y + 4 + sa*r*.5 - q*44*K, odd, C, (1 - q)*fade, 0, i); if (i % 5 === 0) part(g, 'smoke', x + ca*r*.4, y - 10 - u*34, 1.5 + u*3, SM, .55*fade, 0); }
    else if (m === 2){ if (i % 3){ const h = Math.max(0, Math.sin(Math.min(1, t/(.45 + c*.35))*Math.PI))*(16 + 20*c); part(g, 'shard', x + ca*r*out, y + 6 + sa*r*out - h, c < .5 ? 1 : 0, C, fade, an + t*6*(1 - Math.min(1, t)), i); } else { part(g, 'smoke', x + ca*r*(.5 + u*.9), y + 7 + sa*r*(.5 + u*.9), 2.5 + 3*u, SM, .6*fade*Math.min(1, t*6), 0); part(g, 'flake', x + ca*r*.9 + Math.sin(t*2 + i)*4, y - 26 + t*16*v + c*10, 0, C, .8*fade, 0); } }      /* (splinters of ice, and the cold rolling out low) */
    else if (m === 3){ if (i < 4 && t < .5 && ((t*22 + i) | 0) % 3){ g.globalCompositeOperation = 'lighter'; const ex = x + ca*r*1.1, ey = y + 6 + sa*r*1.1, s = i*7 + ((t*22) | 0); zag(g, x, y - 8, ex, ey, s, `rgba(${C[2]},${.8*(1 - t*2)})`, 2); zag(g, x, y - 8, ex, ey, s, `rgba(${C[0]},${1 - t*2})`, 1); } else if (i % 4 === 3) part(g, 'smoke', x + ca*5, y - 6 - u*26, 1 + u*2.4, SM, .6*fade, 0); else part(g, odd ? 'spark' : 'arc', x + ca*r*1.15*out, y + sa*r*out - 14*Math.sin(Math.min(1, t/.5)*Math.PI)*c, 1, C, fade, an); }
    else if (m === 4){ const q = Math.min(1, t/(.7 + c*.5)), rr = r*1.25*(1 - q*q), b = an + q*2.6; part(g, i % 3 ? 'wisp' : 'leaf', x + Math.cos(b)*rr, y + 5 + Math.sin(b)*rr*.5 - 9*Math.sin(q*Math.PI), c, C, fade*(1 - q*.5), b, i); }      /* (drawn in, not thrown out) */
    else if (m === 5){ if (odd) part(g, 'mote', x + ca*r*.9, y + 6 + sa*r*.9 - u*(18 + 30*c), 1, C, fade*Math.min(1, t*5), 0, i); else { const rr = 27*K*Math.min(1, t/.4); part(g, 'mote', x + Math.cos(i/f.P.length*TAU)*rr, y + 6 + Math.sin(i/f.P.length*TAU)*rr*.5, 0, C, fade, 0, i); } }
    else if (m === 6){ if (i % 3 === 0) part(g, 'smoke', x + ca*r*.6, y - u*(16 + 14*c), 2 + u*3, SM, .55*fade, 0); else if (odd) part(g, 'bubble', x + ca*r*.7, y + 7 + sa*r*.7 - ((t*(.7 + c) + c) % 1)*8, 1 + c*2, C, fade, 0); else { const q = Math.min(1, t/(.35 + c*.3)); part(g, 'drop', x + ca*r*q, y + 6 + sa*r*q - Math.sin(q*Math.PI)*18, 1, C, fade, 0); } }
    else if (m === 7){ const l = 14 + 34*v, w = (c - .5)*22; part(g, odd ? 'spark' : 'chunk', x + f.sx*l*out*1.2 - f.sy*w, y + f.sy*l*out*1.2 + f.sx*w*.5 - 10*Math.sin(Math.min(1, t/.4)*Math.PI)*c, 1, C, fade, Math.atan2(f.sy, f.sx)); }      /* (thrown the way the stroke went) */
    else if (m === 8){ const b = an + t*(7 - 3*v), rr = r*(.5 + u); part(g, odd ? 'streak' : 'leaf', x + Math.cos(b)*rr, y + 4 + Math.sin(b)*rr*.5 - u*24*c, 1, C, fade*.9, b + 1.6, i); }
    else { const hold = Math.min(1, t/.25), dr = Math.max(0, t - .7 - c*.3); part(g, i % 4 ? 'shard' : 'rune', x + ca*r*hold, y + sa*r*hold - 14*hold*c - 4*Math.sin(t*3 + i) + dr*dr*60, odd, C, fade*(dr > .55 ? 0 : 1), an + t*(i % 2 ? .8 : -.8), i); } }      /* (hung there a breath, then let fall) */
  g.restore(); }

/* ------------------------------------------------------------------ a light mark, gone again within the visit */
export const LIGHTMARKS = {most: 3, one: 3, apart: 2.5, life: [0, 55, 40, 50, 40, 45, 50, 55, 22, 30], budget: 2};
const LIGHT = new WeakMap(), TOUCH = new Set([2, 4, 5, 6]);
/* the strong blows that broke nothing: one in a few leaves something small on the floor for a while. Two of a kind never lie
   together; one of another kind may fall across it, and answers to it (view/blowmarks.js) */
export function lightMarks(run){ if (!run.d || !run.events.length || run.home) return; const B = blows(run); if (!B) return; let L = LIGHT.get(run.d); for (const b of B){ const [x, y, , , , great, , mk, , hero] = b, m = kindOf(mk); if (!m || !great && !hero) continue; const c = Math.floor(x), r = Math.floor(y), d = run.d; if (d.sky && TOUCH.has(m) && hashSeed('touch', c, r, Math.round(run.t*20)) % LIGHTMARKS.one === 0){ let b = null, R = 2.4; for (const p of d.props) if (TREE.test(p.type) && !p.wild){ const z = Math.hypot(p.x - x, p.y - y); if (z < R){ R = z; b = p; } } if (b) b.touched = {m, t: run.t}; } if (d.tiles[r*d.W + c] !== T.FLOOR || hashSeed('lightmark', c, r, Math.round(run.t*20)) % LIGHTMARKS.one) continue;
    if (!L) LIGHT.set(d, L = []); if (L.some(q => run.t - q.t < LIGHTMARKS.life[q.m] && Math.hypot(q.x - c, q.y - r) < (q.m === m ? LIGHTMARKS.apart : .5))) continue; if ((run.scar || []).some(s => Math.hypot(s.x - c, s.y - r) < (!s.m || kindOf(s.m) === m ? 2 : .5))) continue; L.push({x: c, y: r, m, t: run.t, how: readHow(blowHow(run, b), 1)}); if (L.length > LIGHTMARKS.most) L.shift(); } }
/* one light mark's pictures, fresh and worn, painted a slice a frame over whatever lies there already; the frame it is done gives true */
function lightPaint(run, q, L, fx){ if (q.old || q.none) return; const t0 = performance.now(), d = run.d; if (!q.it){ const age = q.fresh ? .75 : 0, M = makeMark(q, age), under = (run.scar || []).flatMap(marksOf).filter(s => Math.hypot(s.x - q.x, s.y - q.y) < 5).map(s => makeMark(s, s.age)).concat(L.slice(0, L.indexOf(q)).filter(o => o.fresh && run.t - o.t < LIGHTMARKS.life[o.m]*.6).map(o => makeMark(o))); q.it = paintMarks(d, reachCells(d, q, T.FLOOR), [...under, M], M); if (!q.fresh) hiss(M, under, fx); }
  while (performance.now() - t0 < LIGHTMARKS.budget){ const v = q.it.next(); if (!v.done) continue; q.it = null; const P = patchOf(v.value, true); if (!P) q.none = true; else if (q.fresh) q.old = P; else { q.fresh = P; q.t1 = run.t; } return; } }
export function drawLight(g, run, S, fx){ for (const f of fx) if (f.cleft) cleftLight(g, f, S); const L = SCAR.on && run.d && LIGHT.get(run.d); if (!L) return; const J = L.find(q => !q.fresh && !q.none) || L.find(q => !q.old && !q.none && run.t - q.t < LIGHTMARKS.life[q.m]); if (J) lightPaint(run, J, L, fx);
  for (const q of L){ const u = (run.t - q.t)/LIGHTMARKS.life[q.m]; if (u >= 1 || u < 0 || !q.fresh) continue; const [X, Y] = S(q.x, q.y); if (X < -110 || Y < -70 || X > g.canvas.width + 110 || Y > g.canvas.height + 70) continue; const k = Math.min(1, (run.t - q.t1)*8)*Math.min(1, (1 - u)*3)*.88, w = q.old ? cl((u - .35)/.3) : 0;      /* (it wears from its edges in, then goes) */
    for (const [P, a] of [[q.fresh, 1 - w], [q.old, w]]) if (P && a > 0){ g.globalAlpha = k*a; g.drawImage(P.cv, Math.round(X - (q.x - q.y)*16 + P.u), Math.round(Y - (q.x + q.y)*8 + P.v)); } } g.globalAlpha = 1; }
