/* What a road and a field wear on their ground, painted into it by view/ground.js (look over, 29 Dec; Alastair of the old
   ones, flat slate and brown ovals that read as holes or lids, and litter that read as roof tiles):
   - a puddle on a road lies long and ragged in a wheel rut, or in a dip between them, and runs the way the road runs there:
     wet earth about it, a dark lip on its far side, brown where it is shallow, a little still sky where it is deep;
   - on grass a puddle is a shallow wet hollow with the grass standing in it;
   - trodden earth is a broken patch, grass coming back in at its edges, a stone or two, a root; on a road, churned
     darker ground with the prints of boots and hooves;
   - fallen leaves lie singly, thick in the middle and thinning out;
   - snow lies thin and ragged in a hollow, the ground showing through (a scene's; a town's keeps its own).
   They stand where the map's own decals lie (d_puddle, d_mud, d_dirt, d_leaves under the open sky of a road scene, a hunt,
   a camp or a town; the list itself is never changed), each its own size, turn and edge from its cell, the edge from the
   ground's noise at that place, so no two are alike and none is cut at a chunk. Indoors and in dungeons the same things
   are view/softpatch.js's. View only, no random stream; painted once with the ground, so a frame costs what it did.
   (This file and view/ground.js import each other: nothing of ground.js is used here before a chunk is painted.) */
import { h2, vn, mix, scale, B4, roadAt, ROADS, ROADHW } from './ground.js';

export const MARKS = {on: true};
const KIND = {d_puddle: 0, d_mud: 1, d_dirt: 2, d_leaves: 3, d_snow0: 4, d_snow1: 4, d_snow2: 4}, PUDDLE = 0, MUD = 1, LEAVES = 3, SNOW = 4;
const C = s => (0xff000000 | (parseInt(s.slice(5, 7), 16) << 16) | (parseInt(s.slice(3, 5), 16) << 8) | parseInt(s.slice(1, 3), 16)) >>> 0;
const EARTH = ['#463826', '#665036', '#7d6443', '#927750', '#a98c60'].map(C), CHURN = C('#5a4731'), WETEARTH = C('#4a3a28'), STONES = ['#c0b8a8', '#968e80', '#4c4234'].map(C);
const BED = C('#5e5442'), MURK = C('#6b6c66'), SKY = ['#75848c', '#94a5ad', '#bccace'].map(C), ROOTS = ['#8c7252', '#54402b'].map(C);

/* ------------------------------------------------------------------ fallen leaves */
/* one leaf at most to a little box of 5 x 4 pixels, lying one of eight ways: 1 its lit side, 2 its body, 3 its shade */
const LEAF = ['..1...122...23......', '11....122...33......', '...1..122.12.3...3..', '.12....2....3.......', '.....12....3........', '..11..122..2.3..3...', '.1...122...223...33.', '......112..2233.....'].map(s => Uint8Array.from(s, q => q === '.' ? 0 : +q));
const FALLEN = [['#b87a3c', '#8d5527'], ['#c99a4a', '#9a6e2e'], ['#9c5a30', '#6f3d20'], ['#a88b46', '#7b642e'], ['#84583a', '#5c3b26']].map(p => p.map(C));
/* the colour of the leaf over (X, Y), or col; k 0 to 1: how thickly they lie there; F the leaves' colours [lit, body] */
export function leafOn(col, X, Y, k, s, F = FALLEN){
  for (let j = 0; j < 2; j++){ const y = Y + j*2, by = y >> 2, x = X + (by & 1)*2 + j*3, bx = Math.floor(x/5), h = h2(bx, by, s + j*7); if (h > (j ? k - .3 : k)) continue;
    const q = LEAF[Math.floor(h2(bx, by, s + 1 + j*7)*8)][(y & 3)*5 + x - bx*5]; if (!q) continue; if (q === 3) return scale(col, .74);
    return F[Math.floor(h2(bx, by, s + 2 + j*7)*F.length)][q - 1]; }
  return col; }

/* ------------------------------------------------------------------ where they lie */
/* the marks of a map as the painter reads it (I, view/ground.js info): by cell those that reach it, and which decals they stand for */
export function planMarks(I, d){ if (!MARKS.on || !d.fk || d.under || !(d.kind === 'scene' || d.outland)) return null;
  const by = new Map(), own = new Set(), s = I.seed, W = I.W, P = I.P;
  for (const dc of d.decals || []){ const k = KIND[dc.type]; if (k === undefined || k === SNOW && d.kind !== 'scene' || own.has(dc) || d.sky && !d.sky[dc.r*d.W + dc.c]) continue; const f = d.fk[dc.r*d.W + dc.c]; if (f < 3 || f === 9) continue;      // (a laid floor or a deck keeps its own)
    const r = n => h2(dc.c, dc.r, s + 500 + n); let x = dc.c + .5 + (r(0) - .5)*.6, y = dc.r + .5 + (r(1) - .5)*.6, a = r(2)*Math.PI, on = false, L = .8 + r(3)*.55, B = .55 + r(4)*.35;
    if (I.line){ roadAt(I.line, x, y, s); const q = ROADS; if (Math.abs(q) < ROADHW - (k === LEAVES ? .3 : .1)){ on = true; const e = .05; roadAt(I.line, x + e, y, s); const gx = (ROADS - q)/e; roadAt(I.line, x, y + e, s); const gy = (ROADS - q)/e, g = Math.hypot(gx, gy) || 1; a = Math.atan2(-gx/g, gy/g);
        if (k !== LEAVES && k !== SNOW){ const dip = r(5) < .28, to = (q < 0 ? -1 : 1)*(dip ? .12 + r(6)*.2 : .38 + r(6)*.05); x += gx/g*(to - q); y += gy/g*(to - q);      // (into the nearer rut, or a dip between the two)
          L = dip ? .8 + r(3)*.6 : 1.15 + r(3)*1.2; B = dip ? .42 + r(4)*.16 : .26 + r(4)*.12; if (k !== PUDDLE){ L *= .9; B = .4 + r(4)*.3; } } } }
    if (k === LEAVES || k === SNOW){ L = 1.15 + r(3)*.7; B = .85 + r(4)*.5; } else if (!on && k !== PUDDLE){ L = .95 + r(3)*.6; B = L*(.6 + r(4)*.3); }
    own.add(dc); const m = {k, x, y, ca: Math.cos(a), sa: Math.sin(a), L, B, on, s: s + 600 + (dc.c*31 + dc.r*17) % 97, root: r(7)}, R = L*1.37 + .71;
    for (let yy = Math.floor(y - R); yy <= y + R; yy++) for (let xx = Math.floor(x - R); xx <= x + R; xx++){ const dx = xx + .5 - x, dy = yy + .5 - y; if (Math.hypot((dx*m.ca + dy*m.sa)/(L*1.37 + .71), (dy*m.ca - dx*m.sa)/(B*1.37 + .71)) > 1) continue; const c = xx + P, q = yy + P; if (c < 0 || q < 0 || c >= W || q >= I.H) continue; const i = q*W + c, l = by.get(i); if (l) l.push(m); else by.set(i, [m]); } }
  return own.size ? {by, own} : null; }

/* ------------------------------------------------------------------ how each is painted */
/* grass standing at a pixel: blades two or three high, each column its own; p how many */
const blade = (X, Y, p, s) => { const o = h2(X, 3, s)*3 | 0, q = Math.floor((Y + o)/3); return h2(X, q, s + 1) < p ? ((Y + o) % 3 + 3) % 3 === 0 ? 2 : 1 : 0; };
/* a point of the ground (col) with the marks that reach its cell laid over it; bare: earth or stone lies there, not grass */
export function markOn(L, col, bare, wc, wr, X, Y){
  for (const m of L){ const dx = wc - m.x, dy = wr - m.y, u = (dx*m.ca + dy*m.sa)/m.L, v = (dy*m.ca - dx*m.sa)/m.B, q = 1 - u*u - v*v; if (q < -.85) continue;
    const f = m.k === PUDDLE ? 1.9 : 1.5, n1 = vn(wc*f, wr*f, m.s) - .5, n2 = vn(wc*5.5, wr*5.5, m.s + 1) - .5, D = B4[(Y & 3)*4 + (X & 3)], e = q + n1*(m.k === PUDDLE ? 1.25 : 2.7) + n2*.6;
    if (m.k === LEAVES){ if (e > -.35) col = leafOn(col, X, Y, Math.min(.8, .1 + (e + .35)*.5), m.s + 2); continue; }
    if (m.k === SNOW){ col = snowlie(m, col, e, n2, D); continue; }
    if (m.k === PUDDLE) col = puddle(m, col, bare, e, u, v, n2, D, X, Y); else col = earth(m, col, bare, e, u, v, n1, n2, D, wc, wr, X, Y); }
  return col; }
/* snow lying in a hollow: thin and broken at its edge, the ground showing through, a blue shade along its near lip */
const LIE = ['#b9c6d6', '#d3dde8', '#e9eff5', '#f8fbfd'].map(C);
function snowlie(m, col, e, n2, D){ const k = e + n2*.9 + D*.3 - .1; if (k < .12) return k < 0 ? col : mix(col, LIE[1], .35); return k < .34 ? LIE[0] : k < .58 ? LIE[1] : k < 1 ? LIE[2] : LIE[3]; }
function puddle(m, col, bare, e, u, v, n2, D, X, Y){ if (e < -.1) return col; const far = -(u*(m.ca + m.sa)/m.L + v*(m.ca - m.sa)/m.B);      // (far: above 0 on the side away from the eye)
  if (!bare){ const b = blade(X, Y, .75 - e*.55, m.s + 3); if (e < .2) return e < .02 + D*.2 ? col : scale(col, .86); if (b) return scale(col, b === 2 ? .98 : .72); }      // (the grass in it, thinner where it is deeper)
  else if (e < .42){ const k = (e + .1)/.52 + D*.3; if (k < .3) return col; if (h2(X, Y, m.s + 5) < .03) return scale(col, 1.12); return mix(col, WETEARTH, k < .65 ? .28 : far > 0 ? .72 : .5); }      // wet earth, a fleck of dry grit in it
  if (e < .5 && far > .1) return mix(col, EARTH[0], .7);      // the far lip, in its own shade
  const t = Math.min(.42, (e - .4)*.85) - far*.22 + (vn(X*.09, Y*.42, m.s + 6) - .5)*.95 + D*.14;      // (still sky in long level streaks)
  if (t < .1) return mix(BED, col, .3); if (t < .36) return MURK; if (t < .66) return SKY[0]; return t > .84 ? SKY[2] : SKY[1]; }
function earth(m, col, bare, e, u, v, n1, n2, D, wc, wr, X, Y){ const mud = m.k === MUD;
  if (bare){ if (e < .1 + D*.35) return col; const px = X + (m.s % 5), py = Y, gx = Math.floor(px/7), gy = Math.floor((py + (gx & 1)*2)/4), h = h2(gx, gy, m.s + 8), lx = px - gx*7, ly = py + (gx & 1)*2 - gy*4;      // churned: prints pressed in it, a lit crumb on their near side
    if (h < .4 && e > .3){ if (ly === 1 && lx > 1 && lx < 5) return mix(col, WETEARTH, mud ? .62 : .4); if (ly === 2 && lx > 1 && lx < 4) return scale(col, 1.1); }
    return mix(col, CHURN, (mud ? .4 : .24)*Math.min(1, .55 + e*.5 + n2*.5)); }
  if (e < -.25) return col; const f = e + (h2(X, Y, m.s + 4) - .5)*.34, b = f < .75 && blade(X, Y, .5 - f*.55, m.s + 3); if (f < .1 || b) return e < -.1 + D*.2 ? col : mix(col, EARTH[4], b === 2 ? .06 : f < .1 ? .24 : .3);      // the grass coming back in
  if (m.root < .4 && Math.abs(v) < .3 + m.root*.6){ const w = u + v*(m.root - .2)*3 + Math.sin(v*5 + m.root*40)*.05, th = .035 - v*.02; if (Math.abs(w) < th) return ROOTS[0]; if (w > 0 && w < th + .07) return ROOTS[1]; }
  { const gx = Math.floor((X + (Y >> 2 & 1)*3)/7), gy = Y >> 2, h = h2(gx, gy, m.s + 9); if (h < .09){ const lx = X + (gy & 1)*3 - gx*7 - Math.floor(h*44), ly = (Y & 3) - (h < .05 ? 1 : 0), w = h < .03 ? 3 : 2; if (lx >= 0 && lx < w && ly >= 0 && ly < 2) return STONES[lx + ly === 0 || w > 2 && lx + ly === 1 ? 0 : 1]; if (lx > 0 && lx <= w && ly === 2) return STONES[2]; } }      // a stone lying in it
  return EARTH[Math.max(0, Math.min(4, Math.floor((mud ? 1.6 : 2.3) + n1*2 + n2*1.6 + D*.9)))]; }
