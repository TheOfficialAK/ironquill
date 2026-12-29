/* The mark each kind of skill leaves (the user, 29 Dec: "this ties into skills being visually detailed yes"). View only;
   which kind a blow was is sim/scarkinds.js's, what breaks and how seldom sim/scars.js's. Four things here: the mark itself
   on the floor (paintMark, painted once into the ground by view/propart.js 'g_scar', so it costs nothing after), what it
   does to a thing it broke (dressArt: the kept picture gone over once, rimed, sooted, eaten, withered), the moment (the
   thing breaking and the skill that broke it as one, in the skill's own colours: momentFx, drawMoment), and a light mark
   now and then that is gone again within the visit (lightMarks, drawLight). */
import { MARK, lineOf } from '../sim/scarkinds.js';
import { SCAR, blows } from '../sim/scars.js';
import { T } from '../sim/dungeon.js';
import { hashSeed } from '../sim/rng.js';
import { ELEM } from './spellbook.js';
import { part, glow } from './spells.js';
import { spr } from '../gfx/draw.js';
import { META } from '../gfx/atlas-meta.js';
import { lit } from '../gfx/depth.js';
import { TREE } from '../sim/treescars.js';

/* a floor look's number: m the kind (2 on), worn, a its line (of four round the floor) */
export const markLook = (m, worn, a) => 7 + m + (worn ? 10 : 0) + 20*(a & 3);
const fract = v => v - Math.floor(v), H = (a, b, c) => fract(Math.sin(a*127.1 + b*311.7 + c*74.7)*43758.5453);
/* lightning's own way over a floor: a crooked line through the middle with forks that thin out, worked out once a line */
const FORKS = new Map();
function forks(a){ let L = FORKS.get(a); if (L) return L; L = []; const go = (x, y, an, len, w, d, s) => { for (let i = 0; i < len; i++){ const b = an + (H(s, i, d) - .5)*1.5, l = .1 + .09*H(s, i, d + 9), X = x + Math.cos(b)*l, Y = y + Math.sin(b)*l; L.push([x, y, X, Y, w*(1 - i/len*.6)]); if (d < 3 && H(s, i, d + 5) < .36) go(X, Y, an + (H(s, i, 3) < .5 ? -1 : 1)*(.5 + .6*H(s, i, 4)), Math.ceil(len*.55), w*.6, d + 1, s*3 + i + 1); x = X; y = Y; } };
  const an = a*Math.PI/4; go(0, 0, an, 10, .05, 0, 3 + a); go(0, 0, an + Math.PI + .3, 8, .05, 0, 11 + a); go(0, 0, an + 1.7, 5, .035, 1, 17 + a); const far = Math.max(...L.map(g => Math.hypot(g[2], g[3]))), z = Math.min(1, 1.34/far); if (z < 1) L = L.map(g => g.map((v, i) => i < 4 ? v*z : v)); FORKS.set(a, L); return L; }
const segOff = (px, py, [x0, y0, x1, y1]) => { const dx = x1 - x0, dy = y1 - y0, u = Math.max(0, Math.min(1, ((px - x0)*dx + (py - y0)*dy)/(dx*dx + dy*dy || 1))); return Math.hypot(px - x0 - dx*u, py - y0 - dy*u); };
const al = (c, a) => a <= .03 ? null : c + Math.round(Math.min(1, a)*255).toString(16).padStart(2, '0');
/* one pixel of a mark: X, Y from its middle in cells, px, py the pixel, n and n2 its noise (one a pixel, one a pair) */
export function paintMark(look, X, Y, px, py, n, n2){ const a = Math.floor((look - 8)/20), q = (look - 8) % 20, worn = q >= 10, m = q % 10 + 1, k = worn ? .55 : 1, R = Math.hypot(X, Y), A = Math.atan2(Y, X), c = Math.cos(a*Math.PI/4), s = Math.sin(a*Math.PI/4), U = X*c + Y*s, V = Y*c - X*s, rag = (n2 - .5)*.2 + .08*Math.sin(A*3 + a) + .05*Math.sin(A*7 + 2);
  if (R > 1.46) return null;
  if (m === 1){ const w = Math.hypot(U*.72, V*1.2)/1.02 + rag + .12*Math.abs(Math.sin(A*5 + 1))*R, v = n + w*.25;      // fire: a tongue of char the way it was thrown, ash and a last ember in it
    return w > 1 || v > 1.12 ? null : w < .5 ? (!worn && n > .955 ? '#e8782e' : n2 < .16 ? '#7a7274' : al('#17121a', .9*k + .06)) : al(w < .78 ? '#241c20' : '#3c3034', (1.15 - w)*k + .1); }
  if (m === 2){ const f = ((A + a*.4)/(Math.PI/3) % 1 + 1) % 1, off = Math.min(f, 1 - f)*Math.PI/3*R, barb = Math.abs(fract(R*4.6) - off*4.6), sheet = R/1.12 + rag;      // frost: a star of rime with feathered arms over a skin of ice
    if (off < .034 && R < 1.36 - .3*H(Math.floor((A + 9)/(Math.PI/3) + .5), 3, a)) return worn ? al('#cfe6f4', .4) : n < .3 ? '#ffffff' : '#dcf1fd'; if (!worn && R > .16 && R < 1.12 && off < R*.42 && barb < .17) return al('#c2e4f8', .85); if (sheet > 1) return null;
    return sheet > .93 ? al('#e6f6ff', .6*k) : al(n < .5 ? '#9ccbee' : '#7fb2de', (.42 - sheet*.2)*k + (n2 > .9 ? .25 : 0)); }
  if (m === 3){ let o = 9, w = 0; for (const g of forks(a)){ const d = segOff(X, Y, g) - g[4]; if (d < o){ o = d; w = g[4]; } } o += (n - .5)*.03;      // lightning: the way it ran, burnt in, the stone fused in the middle of it
    return o < -.012 && !worn ? (n < .5 ? '#c8d6ff' : '#8c9cf0') : o < .012 ? al('#120d14', .95*k) : o < .07 + w ? al('#2a2028', (.62 - o*4)*k) : R < .3 + rag ? al('#1a141c', .7*k) : null; }
  if (m === 4){ const w = R/1.2 + rag*1.3 + .1*Math.sin(A*2 + R*5), vein = Math.abs(Math.sin(A*4 + R*4.4 + (n2 - .5)*.5))*R;      // shadow: the colour gone out of the ground, dark veins turning inward
    return w > 1 ? null : vein < .1 && R > .14 ? al('#0c0812', .8*k*(1.2 - w)) : w < .3 ? al('#140e1c', .75*k) : al(n < .5 ? '#3a3448' : '#2a2436', (.72 - w*.55)*k); }
  if (m === 5){ const w = R + rag*.9, ring = Math.abs(w - .98) + (H(Math.floor((A + 9)*2.2), 8, a) < .22 ? .06 : 0), g = Math.floor(px/3), h = Math.floor(py/3), sprig = ring < (worn ? .3 : .16) && H(g, h, 31 + a) < (worn ? .42 : .2), u = px - g*3, v = py - h*3;      // holy light: a pale clean ring, and what grows along it
    if (sprig){ const b = H(g, h, 41); if (u === 1 && v === 1) return b < .4 ? '#fff6d2' : b < .7 ? '#f4d66a' : '#ffffff'; if (u + v === 1 || u + v === 3 && u !== 1) return b < .5 ? '#7fae52' : '#5f9440'; if (worn && (u === 1 || v === 1)) return b < .4 ? '#f2e2a2' : b < .7 ? '#e0b844' : '#e6def4'; }
    return ring < .05 ? al('#fff4c8', .8*k) : ring < .11 ? al('#ffe9a4', .4*k) : w < .98 ? al('#fffaea', (n2 < .5 ? .2 : .15)*k) : null; }
  if (m === 6){ let o = 9; for (let i = 0; i < 9; i++){ const d = i ? .3 + .85*Math.sqrt(H(i, 5, a)) : 0, an = i*2.4 + a, r = i ? .09 + .15*H(i, 6, a) : .4; o = Math.min(o, Math.hypot(X - Math.cos(an)*d, Y - Math.sin(an)*d) - r); } o += rag*.35;      // poison: pools that ate their way in, each with its raw rim
    return o < -.09 ? (n > .93 && !worn ? '#c6e85a' : al(n2 < .4 ? '#26300f' : '#33421a', .92*k)) : o < -.03 ? al('#4e6420', .85*k) : o < .02 ? al(worn ? '#8a9450' : '#b2d44a', .85*k) : o < .15 ? al('#5a6a2a', (.42 - o*2)*k) : null; }
  if (m === 7){ for (let i = 0; i < 5; i++){ const v0 = -.62 + i*.31 + (H(i, 2, a) - .5)*.16, bow = V - v0 - .13*Math.cos(U*1.2 + H(i, 6, a)*.8) - U*.16*(H(i, 7, a) - .5), half = .45 + .75*H(i, 3, a), u = U - (H(i, 4, a) - .5)*.5; if (Math.abs(u) > half) continue; const w = .05*(1 - (u/half)**2) + (n - .5)*.014;      // blades: long strokes cut in, each with its bright lip
      if (Math.abs(bow) < w) return al('#120e14', .92*k); if (bow > -w - .05 && bow < 0) return al('#efe8dc', .6*k); if (bow > 0 && bow < w + .06 && n < .25) return al('#8a848a', .7*k); } return n > .985 && R < 1.1 ? '#a8a2a4' : null; }
  if (m === 8){ const g = Math.sin(A*3 - R*7.5 + a) + (n2 - .5)*.7, w = R/1.36 + rag*.6;      // wind: swept in a turn, the grit heaped at its edge
    return w > 1 ? null : w > .84 && n < .42 && Math.sin(A*3 + 1 + n2) > -.2 ? al(n2 < .5 ? '#c8bca2' : '#988c78', .85*k) : g > .72 ? al('#ece2cc', (.36 - R*.18)*k) : g < -.8 ? al('#16121a', (.3 - R*.15)*k) : null; }
  let b1 = 9, b2 = 9, id = 0; for (let i = 0; i < 17; i++){ const d = 1.25*Math.sqrt((i + .4)/17), an = i*2.4 + a*.8, D = Math.hypot(X - Math.cos(an)*d, Y - Math.sin(an)*d); if (D < b1){ b2 = b1; b1 = D; id = i; } else if (D < b2) b2 = D; }      // arcane: the floor gone to glass and cracked across, each piece with its own light
  if (R > .8 + .5*H(id, 7, a)) return null; const lit = H(id, 8, a); return b2 - b1 < .055 ? al(worn ? '#8f78b8' : '#e6d0ff', .85*k) : b2 - b1 < .1 ? al('#4a2c86', .6*k) : al(lit < .4 ? '#6a48c8' : lit < .75 ? '#9068e0' : '#3c2478', (.3 + .3*lit)*k + (n > .97 ? .4 : 0)); }

/* ------------------------------------------------------------------ what it does to the thing it broke */
/* the kept picture gone over once and kept beside it: every pixel by where it lies on the thing (its top edge, how far down) */
export function dressArt(B, m, a = 0){ if (!B || !B.cv || m < 2 || m === 8) return B; const K = B.dressed || (B.dressed = {}), key = m*4 + a; if (K[key]) return K[key]; const W = B.cv.width, Hh = B.cv.height, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const g = cv.getContext('2d', {willReadFrequently: true}); g.drawImage(B.cv, 0, 0); const im = g.getImageData(0, 0, W, Hh); dressPixels(im.data, W, Hh, m, a); g.putImageData(im, 0, 0); return K[key] = Object.assign({}, B, {cv, dressed: null}); }
export function dressPixels(D, W, Hh, m, a){ const S = D.slice(), on = (x, y) => x >= 0 && y >= 0 && x < W && y < Hh && S[(y*W + x)*4 + 3] > 200, put = (x, y, r, g, b, k = 1) => { if (x < 0 || y < 0 || x >= W || y >= Hh) return; const i = (y*W + x)*4; if (D[i + 3] < 200 && k < 1) return; D[i] += (r - D[i])*k; D[i + 1] += (g - D[i + 1])*k; D[i + 2] += (b - D[i + 2])*k; D[i + 3] = 255; };
  let foot = 0; for (let y = Hh - 1; y >= 0 && !foot; y--) for (let x = 0; x < W; x++) if (on(x, y)){ foot = y; break; }
  for (let x = 0; x < W; x++){ let d = -1; const h = H(x, 1, a), h2 = H(x >> 1, 2, a); for (let y = 0; y < Hh; y++){ if (!on(x, y)){ d = -1; continue; } d++; const n = H(x, y, 3), n2 = H(x >> 1, y >> 1, 4);
      if (m === 2){ if (d < 2 + h*2) put(x, y, d ? 214 : 250, d ? 236 : 254, 255); else put(x, y, 150, 200, 240, n2 < .3 ? .5 : .22); if (!on(x, y + 1) && y < foot - 5 && h2 < .55 && (x & 1)) for (let j = 1; j <= 2 + h*5; j++) put(x, y + j, 206 - j*8, 234 - j*4, 255); }      /* (rime on every edge that looks up, icicles from what overhangs) */
      else if (m === 3){ const w = Math.abs(x - W/2 - Math.sin(y*.55 + a)*3 - (H(0, y >> 2, a) - .5)*5); if (w < (a < 0 ? 1.6 : 1)) a < 0 ? put(x, y, n < .5 ? 206 : 238, n < .5 ? 164 : 208, n < .5 ? 104 : 150) : put(x, y, n < .5 ? 178 : 236, n < .5 ? 190 : 240, 255); else put(x, y, 20, 15, 20, w < 3 ? .85 : n2 < .5 - w*.03 ? .55 : .15); }      /* (split down its length, the edges charred) */
      else if (m === 4){ const i = (y*W + x)*4, v = (S[i]*.3 + S[i + 1]*.59 + S[i + 2]*.11)*.62; put(x, y, v*.98, v*.9, v*1.16, .88); if (n2 < .1) put(x, y, 14, 9, 20, .7); }
      else if (m === 5){ put(x, y, 255, 246, 214, d < 2 ? .7 : .2); if (y > foot - 5 && n2 < .16) put(x, y, 104, 158, 66); if (y > foot - 6 && n > .955) put(x, y, 255, 236, 140); }
      else if (m === 6){ if (d < 3 + h2*Hh*.35 && H(x >> 1, 9, a) < .62) put(x, y, d === 0 ? 196 : 92, d === 0 ? 226 : 122, d === 0 ? 84 : 34, .72); if (n2 < .09) put(x, y, 26, 32, 12, .9); }      /* (run down from the top, holes eaten in it) */
      else if (m === 7){ const w = ((x + y*(a & 1 ? .6 : -.6) + (n2 - .5)*1.2) % 13 + 13) % 13; if (w < 1.2 && n2 > .2) put(x, y, 18, 13, 16, .85); else if (w < 2.2 && n2 > .2) put(x, y, 240, 230, 212, .5); }
      else if (m === 9){ if (d < 1 + h*2 && h2 < .7){ put(x, y, 214, 186, 255); if (h2 < .32) for (let j = 1; j < 2 + h*5; j++) put(x, y - j, 196 - j*8, 160 - j*8, 250); } else if (n2 < .22) put(x, y, 128, 90, 220, .45); } } } }

/* a tree as such a blow leaves it, by its sprite: kept while they are few */
const TREES = new Map();
export function dressSprite(sn, flip, m, old){ const k = sn + (flip ? '<' : '>') + m + (old ? 'b' : ''), sh = lit(sn, !!flip); let D = TREES.get(k); if (D !== undefined) return D; const q = META[sn]; if (!q) return null; if (TREES.size > 11) TREES.delete(TREES.keys().next().value);
  const cv = document.createElement('canvas'), pad = 6; cv.width = q[2] + 2; cv.height = q[3] + pad; const ax = flip ? q[2] - 1 - q[4] : q[4], g = cv.getContext('2d', {willReadFrequently: true}); if (sh) g.drawImage(sh.c, ax + 1 - sh.ax, q[5] - sh.ay, q[2], q[3]); else spr(g, sn, ax + 1, q[5], flip); const im = g.getImageData(0, 0, cv.width, cv.height), A = im.data; for (let i = 3; i < A.length; i += 4) if (A[i] < 200) A[i] = 0; else if (old && A[i - 2] > A[i - 3] && A[i - 2] > A[i - 1]){ const v = A[i - 2]; A[i - 3] = v*.86; A[i - 2] = v*.6; A[i - 1] = v*.32; } dressPixels(A, cv.width, cv.height, m, -1); g.putImageData(im, 0, 0); D = {cv, ax: ax + 1, ay: q[5], sh}; TREES.set(k, D); return D; }
/* a tree standing by a strong blow keeps it a little while: rimed, withered, eaten, pale; then it is itself again */
export function drawTouched(g, p, sn, x, y, t){ const q = p.touched, u = (t - q.t)/LIGHTMARKS.life[q.m]; if (u >= 1 || u < 0) return; const D = dressSprite(sn, p.flip, q.m); if (!D) return; const a = g.globalAlpha; g.globalAlpha = a*Math.min(1, (t - q.t)*4)*Math.min(1, (1 - u)*2.5)*.8; g.drawImage(D.cv, Math.round(x) - D.ax, Math.round(y) - D.ay); g.globalAlpha = a; }

/* ------------------------------------------------------------------ the moment */
const R0 = Math.random, TAU = Math.PI*2, WAIT = .16;      // (a hero's cast lands a moment after its gather, view/spells.js W: the thing gives as it does)
const ramp = m => ELEM[MARK[m]].ramp;
/* half of what flies off is the thing's own, half the skill's */
export const partCols = (m, own) => m ? [own, 'rgb(' + ramp(m)[1] + ')'] : null;
export const waitOf = e => e.h ? WAIT : 0;
export function momentFx(e, fx, wait, big){ const m = e.m | 0; if (!m) return; const n = big ? 26 : 18, a = (e.a || 0)*Math.PI/4, P = []; for (let i = 0; i < n; i++) P.push([R0()*TAU, .35 + R0()*.65, R0(), i]); fx.push({k: 'markfx', x: e.x, y: e.y, m, t: -wait, life: [0, 1.6, 2.4, 1, 1.8, 2, 1.9, .7, 1.3, 1.9][m], P, sx: Math.cos(a) - Math.sin(a), sy: (Math.cos(a) + Math.sin(a))*.5, big}); }
const zag = (g, x0, y0, x1, y1, s, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i < 6; i++) g.lineTo(Math.round(x0 + (x1 - x0)*i/6 + (H(i, s, 1) - .5)*11), Math.round(y0 + (y1 - y0)*i/6 + (H(i, s, 2) - .5)*7)); g.lineTo(x1, y1); g.stroke(); };
export function drawMoment(g, f, S){ if (f.t < 0) return; const u = f.t/f.life, t = f.t, m = f.m, E = ELEM[MARK[m]], C = E.ramp, SM = C.concat([E.smoke]), [x, y0] = S(f.x, f.y), y = y0 - 6, K = f.big ? 1.35 : 1, out = 1 - (1 - Math.min(1, t/.5))**3, fade = Math.min(1, (1 - u)*2.4); g.save();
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
export const LIGHTMARKS = {most: 3, one: 3, apart: 2.5, life: [0, 55, 40, 50, 40, 45, 50, 55, 22, 30]};
const LIGHT = new WeakMap(), TOUCH = new Set([2, 4, 5, 6]);
/* one strong blow in LIGHTMARKS.one leaves it, the same ones each time a fight is seen; read only (called as the step's events are taken in) */
export function lightMarks(run){ if (!run.d || !run.events.length || run.home) return; const B = blows(run); if (!B) return; let L = LIGHT.get(run.d); for (const [x, y, , , , great, , m, go, hero] of B){ if (!m || !great && !hero) continue; const c = Math.floor(x), r = Math.floor(y), d = run.d; if (d.sky && TOUCH.has(m) && hashSeed('touch', c, r, Math.round(run.t*20)) % LIGHTMARKS.one === 0){ let b = null, R = 2.4; for (const p of d.props) if (TREE.test(p.type) && !p.wild){ const z = Math.hypot(p.x - x, p.y - y); if (z < R){ R = z; b = p; } } if (b) b.touched = {m, t: run.t}; } if (d.tiles[r*d.W + c] !== T.FLOOR || hashSeed('lightmark', c, r, Math.round(run.t*20)) % LIGHTMARKS.one) continue;
    if (!L) LIGHT.set(d, L = []); if (L.some(q => run.t - q.t < LIGHTMARKS.life[q.m] && Math.hypot(q.c - c, q.r - r) < LIGHTMARKS.apart)) continue; if ((run.scar || []).some(s => Math.hypot(s.x - c, s.y - r) < 2)) continue; L.push({c, r, m, t: run.t, look: markLook(m, false, go ? lineOf(go[0], go[1]) : 0)}); if (L.length > LIGHTMARKS.most) L.shift(); } }
export function drawLight(g, run, S, tile){ const L = SCAR.on && run.d && LIGHT.get(run.d); if (!L) return; for (const q of L){ const u = (run.t - q.t)/LIGHTMARKS.life[q.m]; if (u >= 1 || u < 0) continue; const [X, Y] = S(q.c, q.r); if (X < -60 || Y < -40 || X > g.canvas.width + 60 || Y > g.canvas.height + 40) continue; g.globalAlpha = Math.min(1, (run.t - q.t)*6)*Math.min(1, (1 - u)*2.2)*.72;
    for (let k = 0; k < 9; k++){ const c = q.c + k % 3 - 1, r = q.r + Math.floor(k/3) - 1; if (run.d.tiles[r*run.d.W + c] !== T.FLOOR) continue; const cv = tile('g_scar', k + 9*q.look), [x, y] = S(c, r); if (cv) g.drawImage(cv, x - 16, y); } } g.globalAlpha = 1; }
