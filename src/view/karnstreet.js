/* The Crucible Under Karn's streets (view only; the first legendary dungeon): the back walls of its streets and landings
   stand as terraces of front doors, each its own (view/more/karn.js kx_front3 to 5), in place of the plain wall cells they
   cover. A front is numbered down the street, so no two in it are the same; one not painted yet leaves the wall there. */
import { T } from '../sim/dungeon.js';
import { faced } from '../world/catalogue.js';
import { art, artReady, artSteps } from './propart.js';
import { seenCells } from './lairlife.js';
import { lightSpec } from '../world/catalogue.js';
import { dungeonDress } from './dundress.js';
export const KSTREET = {on: true, budget: 5};
const PLANS = new WeakMap(), PAINTING = new Map();
const STREET = rm => rm.set === 'row' || rm.home === 'landing' || rm.type === 'entrance' || rm.type === 'stairs';
/* a run of n wall cells told as houses of three to five bays, the turn of them by the street's own seed */
export function terrace(n, seed){ const out = []; let k = seed >>> 0; while (n >= 3){ k = Math.imul(k ^ k >>> 15, 2246822519) + 1 | 0; let w = 3 + (k >>> 5) % 3; if (n - w < 3 && n - w > 0) w = n <= 5 ? n : n - w === 1 ? (w < 5 ? w + 1 : 4) : w === 3 ? 5 : n - 3; w = Math.min(w, n); if (w > 5) w = 5; if (n - w === 1 || n - w === 2) w = n - w === 1 ? w - (3 - 1) >= 3 ? w - 2 : w : w - 1 >= 3 ? w - 1 : w; out.push(w); n -= w; } return out; }
export function planStreet(d, where){ let P = PLANS.get(d); if (P) return P; PLANS.set(d, P = {fronts: [], skip: new Uint8Array(d.W*d.H)}); if (!KSTREET.on || !where || where.set !== 'tenement') return P;
  const W = d.W, at = (x, y) => x < 0 || y < 0 || x >= W || y >= d.H ? T.VOID : d.tiles[y*W + x]; let v = (d.seed >>> 0) % 97;
  for (const rm of d.rooms){ if (!STREET(rm)) continue; for (const side of [0, 1]){ const L = side ? rm.h : rm.w, own = k => { const [x, y] = side ? [rm.x, rm.y + k] : [rm.x + k, rm.y], [bx, by] = side ? [rm.x - 1, rm.y + k] : [rm.x + k, rm.y - 1]; return at(x, y) !== T.VOID && at(bx, by) === T.VOID && !(d.bare && d.bare[by*W + bx]); };
    for (let k = 0; k < L;){ if (!own(k)){ k++; continue; } let n = 0; while (k + n < L && own(k + n)) n++; let a = k; for (const w of terrace(n, d.seed + rm.id*31 + side)){ const [x, y] = side ? [rm.x - 1, rm.y + a] : [rm.x + a, rm.y - 1], cells = []; for (let i = 0; i < w; i++) cells.push(side ? (y + i)*W + x : y*W + x + i); P.fronts.push({x, y, w, side, v: v++, cells}); a += w; } k += n; } } }
  return P; }
/* every lamp, range and candle standing on the floor, for the light (view/world.js d.olights) */
const lightsOf = (d, where) => { const out = [], add = (type, x, y, w, h) => { const L = lightSpec(type); if (L) out.push({type, x: x + w/2, y: y + h/2, light: L.k, z: L.z}); };
  for (const p of d.props) if (p.big) add(p.big, Math.floor(p.x), Math.floor(p.y), p.bw || 1, p.bh || 1); for (const q of dungeonDress(d, where).models) add(q.type, q.x, q.y, q.w || 1, q.h || 1); return out; };
/* the houses this frame, as the dungeon's buildings (src/main.js); the wall behind one that stands is left undrawn (view/world.js) */
export function streetBuildings(run){ const d = run && run.d; if (!d || !d.rooms || !run.where || run.where.set !== 'tenement') return []; if (!d.olights) d.olights = lightsOf(d, run.where); const P = planStreet(d, run.where), ex = seenCells(run), out = [], t0 = performance.now(), W = d.W, h = run.heroes.find(q => q.alive) || {x: 0, y: 0};
  const here = new Set(run.heroes.filter(q => q.alive).map(q => d.roomOf[Math.floor(q.y)*W + Math.floor(q.x)]));
  const near = P.fronts.filter(F => F.on || (F.on = F.cells.some(i => ex[i + (F.side ? 1 : W)])) || (F.far = F.far || d.vast && here.has(d.roomOf[F.cells[0] + (F.side ? 1 : W)]))).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
  for (const F of near){ const id = 'kx_front' + F.w, v = faced(F.v, F.side ? 1 : 0); if (!artReady(id, v)){ const k = id + ':' + v; let it = PAINTING.get(k); if (!it) PAINTING.set(k, it = artSteps(id, v)); while (performance.now() - t0 < KSTREET.budget) if (it.next().done){ PAINTING.delete(k); break; } if (!artReady(id, v)) continue; }
    if (!F.on) continue; for (const i of F.cells) P.skip[i] = 1; P.skip.any = true; out.push({x: F.x, y: F.y, B: art(id, v), a: 1, birds: 0, strips: true}); }
  return out; }
/* a wall cell a house stands on (the far walls' faint stone is left out there: view/vastdark.js) */
export const streetSkip = d => { const P = PLANS.get(d); return P ? P.skip : null; };
/* the windows of the street that the party's light has not reached: seen through the dark, storey over storey, a room's
   length away (view/vastdark.js drawFarFires hands the rooms seen); each as warm as its house is dark, so none jumps as
   the light comes up to it */
export function farWindows(g, d, exp, seen, at, darkAt, now, W, H){ const P = PLANS.get(d); if (!P) return; g.save();
  for (const F of P.fronts){ const i = F.cells[F.cells.length >> 1] + (F.side ? 1 : d.W); if (!seen.has(d.roomOf[i])) continue; const id = 'kx_front' + F.w, v = faced(F.v, F.side ? 1 : 0); if (!artReady(id, v)) continue; const B = art(id, v), k = darkAt(d, F.cells[F.cells.length >> 1]); if (!B.winRects || k < .08) continue;
    const [x, y] = at(F.x, F.y), X = Math.round(x + B.ox), Y = Math.round(y + B.oy); if (X > W || Y > H || X + B.cv.width < 0 || Y + B.cv.height < 0) continue; g.globalAlpha = .13*k; g.drawImage(B.cv, X, Y); g.globalAlpha = .7*k; for (const q of B.winRects) g.drawImage(B.cv, q[0], q[1], q[2], q[3], X + q[0], Y + q[1], q[2], q[3]); }
  g.restore(); farRoofs(g, d, seen, at, W, H); }
/* the homes across the street that nobody has gone into yet, from above: their slates, chimneys and a skylight or two with
   somebody still up under it, so the dark past the lamps is a roofscape and not nothing. Gone the moment their room is
   entered. One roof a room, painted once, one a frame */
const ROOFS = new WeakMap(), TW = 16, TH = 8;
const rh = (a, b) => { let k = Math.imul(a + 7, 374761393) ^ Math.imul(b + 3, 668265263); k = Math.imul(k ^ k >>> 13, 1274126177); return ((k ^ k >>> 16) >>> 0)/4294967296; };
function roof(w, h, sd, along){ const RISE = 26, CH = 16, DROP = 58, ox = h*TW, oy = RISE + CH + 2, cv = document.createElement('canvas') /* (drawlint: made once a room, in ROOFS) */; cv.width = (w + h)*TW; cv.height = (w + h)*TH + oy + DROP; const g = cv.getContext('2d'), im = g.createImageData(cv.width, cv.height), px = im.data, zb = new Float32Array(cv.width*cv.height).fill(-1e9), L = along ? w : h, M = along ? h : w;
  const put = (X, Y, dep, c, a) => { X |= 0; Y |= 0; if (X < 0 || Y < 0 || X >= cv.width || Y >= cv.height) return; const i = Y*cv.width + X; if (dep < zb[i]) return; zb[i] = dep; px[i*4] = c[0]; px[i*4 + 1] = c[1]; px[i*4 + 2] = c[2]; px[i*4 + 3] = a; };
  const at = (u, v, z) => along ? [ox + (u - v)*TW, oy + (u + v)*TH - z, u + v] : [ox + (v - u)*TW, oy + (u + v)*TH - z, u + v];
  const lit = []; for (let n = 0, m = 2 + (rh(sd, 5)*3 | 0); n < m; n++) lit.push([1.1 + (n + .15 + rh(sd, n + 20)*.7)*(L - 2.2)/m, M*(rh(sd, n + 40) < .3 ? .24 : .66 + rh(sd, n + 50)*.14), rh(sd, n + 60) < .72]);
  /* two slopes from a ridge that sags a little, each slate its own tone, a course's joint darker, some slipped */
  for (let v = 0; v < M; v += .034) for (let u = 0; u < L; u += .034){ const k = Math.min(v, M - v)/(M/2), z = k*RISE*(1 - .06*Math.sin(u*.9 + sd)), front = v > M/2, row = Math.floor(v*3.1), col = Math.floor(u*2.3 + (row & 1)*.5), n = rh(col + sd*13, row + 71), joint = (v*3.1) % 1 < .16 || (u*2.3 + (row & 1)*.5) % 1 < .07, [X, Y, D] = at(u, v, z);
    let t = (front ? 1 : .55)*(.62 + n*.34)*(joint ? .55 : 1)*(n < .03 ? .4 : 1); if (k > .96) t = 1.25; let c = [84*t, 92*t, 124*t], a = 255;
    for (const [a0, b0, on] of lit) if (Math.abs(u - a0) < .42 && Math.abs(v - b0) < .4){ const f = Math.abs(u - a0) > .34 || Math.abs(v - b0) > .32 || Math.abs(u - a0) < .04; c = f ? [40, 42, 58] : on ? [255, 206, 122] : [52, 60, 84]; }
    put(X, Y, D, c, a); }
  for (let n = 0; n < 2 + (L > 11); n++){ const u0 = 1 + (n + .2 + rh(sd, n + 80)*.6)*(L - 2)/(2 + (L > 11)), v0 = M/2 - .3; for (let z = RISE - 3; z < RISE + CH - 2; z += .5) for (let e = 0; e < 1; e += .04){ const cap = z > RISE + CH - 5, j = (z | 0) % 3 === 0, b = .7 + rh((e*8 | 0) + n, (z/3 | 0) + sd)*.4; let [X, Y, D] = at(u0 + e*.9, v0 + .5, z); put(X, Y, D + 2, (cap ? [120, 104, 112] : [112*b*(j ? .7 : 1), 74*b*(j ? .7 : 1), 76*b*(j ? .7 : 1)]), 255); [X, Y, D] = at(u0 + .9, v0 + e*.5, z); put(X, Y, D + 2, cap ? [84, 74, 88] : [70*b, 48*b, 58*b], 255); }
    for (const e of [.25, .65]) for (let z = 0; z < 5; z += .5) for (let q = -.09; q < .1; q += .04){ const [X, Y, D] = at(u0 + e + q, v0 + .2, RISE + CH - 3 + z); put(X, Y, D + 4, [132, 84, 72], 255); } }
  /* the two walls this way, under the eaves and up into the gable: brick going down into the dark of the next street, a window lit here and there */
  const pts = [], wall = (n, f, shade, id) => { const wins = []; for (let a = 1.1; a < n - .9; a += 1.7) for (const z0 of [-16, -37]) wins.push([a, z0, rh((a*10 | 0) + id*40 + sd, z0 + 90)]);
    for (let a = 0; a < n; a += .034) for (let z = id ? Math.min(a, n - a)/(n/2)*RISE - 1.5 : -1.5; z > -DROP; z -= .5){ const row = Math.floor((z + 200)/3), j = (z + 200) % 3 < .6 || (a*4.5 + (row & 1)*.5) % 1 < .1, b = shade*(.74 + rh(Math.floor(a*4.5 + (row & 1)*.5) + id*9, row + sd)*.32)*(j ? .72 : 1); let c = z > -4 && z < -1 && !id ? [74*shade, 70*shade, 84*shade] : [104*b, 74*b, 78*b];
      for (const [a0, z0, q] of wins){ const da = Math.abs(a - a0), dz = Math.abs(z - z0); if (da < .34 && dz < 7) c = da > .26 || dz > 6 || da < .03 || dz < .5 ? [88*shade, 82*shade, 88*shade] : q < .34 ? [255, 206, 122] : [36, 42, 62]; }
      const [X, Y, D] = f(a, z), fade = z > -8 ? 1 : 1 - (-8 - z)/(DROP - 8); put(X, Y, D - .02, c, Math.round(255*fade)); }
    for (const [a0, z0, q] of wins) if (q < .34 && z0 > -30) pts.push(f(a0, z0)); };
  wall(L, (a, z) => at(a, M, z), .8, 0); wall(M, (a, z) => at(L, a, z), .56, 1);
  g.putImageData(im, 0, 0); return {cv, ox, oy, lit: pts.map(([X, Y]) => [X - ox, Y - oy]).concat(lit.filter(q => q[2]).map(([u, v]) => { const k = Math.min(v, M - v)/(M/2), [X, Y] = at(u, v, k*RISE); return [X - ox, Y - oy]; }))}; }
/* the houses across: two rows of them along the street's near sides, an alley left wherever a way goes out */
function rowRoofs(d){ const H0 = d.rooms.find(r => r.id === d.vast.hall), out = [], W = d.W, sd0 = (d.seed >>> 0) % 997, D = 9;
  const under = (x, y, w, h) => { const S = new Set(); for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) if (c >= 0 && r >= 0 && c < W && r < d.H && d.roomOf[r*W + c] >= 0) S.add(d.roomOf[r*W + c]); return S; };
  for (const side of [0, 1]){ const L = side ? H0.h : H0.w, open = k => { const x = side ? H0.x + H0.w : H0.x + k, y = side ? H0.y + k : H0.y + H0.h; return d.tiles[y*W + x] !== T.VOID; };
    for (const row of [0, 1]) for (let k = 0; k < L;){ if (!row && open(k)){ k++; continue; } let n = 0; while (k + n < L && (row || !open(k + n)) && n < 9 + Math.floor(rh(sd0 + k, row*7 + side)*4)) n++; if (n >= 4){ const o = 1 + row*(D + 2), [x, y, w, h] = side ? [H0.x + H0.w + o, H0.y + k, D, n] : [H0.x + k, H0.y + H0.h + o, n, D]; out.push({x, y, w, h, row, side, sd: sd0 + k*3 + side*50 + row*90, under: under(x, y, w, h), art: null}); } k += n; } }
  return out.sort((a, b) => a.x + a.y + a.w + a.h - b.x - b.y - b.w - b.h); }
function farRoofs(g, d, seen, at, W, H){ if (d.vast.kind !== 'row' || !seen.has(d.vast.hall)) return; let R = ROOFS.get(d); if (!R) ROOFS.set(d, R = rowRoofs(d)); let made = false; g.save();
  for (const q of R){ if ([...q.under].some(id => id !== d.vast.hall && seen.has(id))) continue; const [x, y] = at(q.x, q.y), {w, h} = q; if (x - h*TW > W || x + w*TW < 0 || y - 50 > H || y + (w + h)*TH + 58 < 0) continue; if (!q.art){ if (made) continue; made = true; q.art = roof(w, h, q.sd, !q.side); }
    const A = q.art, X = Math.round(x) - A.ox, Y = Math.round(y) - A.oy; g.globalCompositeOperation = 'source-over'; g.globalAlpha = q.row ? .3 : .46; g.drawImage(A.cv, X, Y); g.globalAlpha = q.row ? .5 : .8; for (const [lx, ly] of A.lit){ const cx = Math.round(X + A.ox + lx), cy = Math.round(Y + A.oy + ly); g.drawImage(A.cv, cx - X - 9, cy - Y - 7, 18, 14, cx - 9, cy - 7, 18, 14); } }
  g.restore(); }
