/* The Unending's round hall walled round (R10, the user: "round walls, since it's a tower, laid out large like an arena"):
   the hall's ring drawn as one curved wall along the true circle (sim/dungeon.js towerRooms gives room 0 its `round`),
   not cell by cell: the band's coursed stone (view/wallart.js ringTile, the bond carried round the whole ring) laid
   column by column round the curve, lit by its angle, the coping seen from above, pierced where the alcoves' passages go
   through with the cut ends showing; the far arc standing full height, the near arc cut low as a dungeon's near walls are.
   Baked once a floor into sectors (screen pixels about the hall's middle), each drawn in the depth order. View only. */
import { ringTile, fixtureKinds, ringHash, STYLES } from './wallart.js';

const RING = {inner: .35, thick: 1.2, sectors: 72, every: 3, tall: 1.5};      // tall: the far arc a storey and a half, a tower's inside (the main session)      // the face that far past the floor's last cells' middles; its thickness; sectors; a fixture every third tile at most
const TW = 16, TH = 8, iso = (x, y) => [(x - y)*TW, (x + y)*TH];
const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgb = c => `rgb(${c.map(v => Math.round(v)).join(',')})`;
const BAKED = new WeakMap();

/* the hall's ring on this floor, or null: its middle, radii, the alcoves' openings and the void cells it stands over */
export function ringOf(run, d){ const H0 = d && d.rooms && d.rooms[0]; if (!H0 || !H0.round || !run.where || !run.where.band) return null;
  let K = BAKED.get(d); if (K) return K;
  const R = H0.round, cx = H0.cx, cy = H0.cy, Ri = R + RING.inner, Ro = Ri + RING.thick;
  const gaps = d.rooms.slice(1).map(q => [Math.atan2(q.cy - cy, q.cx - cx), 1.2/Ri]);      // (each passage two cells wide)
  const off = th => gaps.some(([a, w]) => Math.abs(Math.atan2(Math.sin(th - a), Math.cos(th - a))) < w);
  const skip = new Uint8Array(d.W*d.H);
  for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++){ const i = r*d.W + c; if (d.tiles[i] !== 0) continue;      // (the void the walls stand on only)
    const dx = c + .5 - cx, dy = r + .5 - cy, q = Math.hypot(dx, dy); if (q > Ro + .35 || q < R) continue;
    const th = Math.atan2(dy, dx); if (gaps.some(([a, w]) => Math.abs(Math.atan2(Math.sin(th - a), Math.cos(th - a))) < w + .6/q)) continue;
    skip[i] = 1; }
  K = {R, cx, cy, Ri, Ro, gaps, off, skip, sec: null, style: null}; K.holes = holesOf(K, d, run.where); K.hang = hangOf(K, run.where); BAKED.set(d, K); return K; }

/* where the far wall gives way onto the outside (448, view/towerlife.js draws what is seen there): from the floor itself,
   between the alcoves, never at a passage; one low in a band, two or three towards its warden, wider and lower as the stair
   wears on. A fallen gap of broken courses, or in the bands still kept a tall round-headed opening */
const KEPT = ['cloisters', 'orrery', 'sunward', 'crown'], DEG = Math.PI/180, FAR = -135*DEG;
const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
function holesOf(K, d, w){ if (!w.n) return []; const idx = (w.n - 1) % 10, arena = d.rooms[0].shape === 'arena', seed = w.n*31 + (w.way === 'roots' ? 7 : 0) + d.rooms.length*3 + Math.round(K.gaps[0] ? K.gaps[0][0]*50 : 0), fine = KEPT.includes(w.crest || w.band);
  const want = arena ? 2 : 1 + (idx > 3 ? 1 : 0) + (idx > 7 ? 1 : 0), spots = [], out = [];
  const shut = d.rooms.slice(1).map(q => { const dx = q.cx - K.cx, dy = q.cy - K.cy; return [Math.atan2(dy, dx), (Math.max(q.w, q.h)/2 + .9)/Math.hypot(dx, dy)]; });
  for (let k = -11; k <= 11; k++){ const th = FAR + k*4.5*DEG; spots.push([Math.abs(k)*.02 + ringHash(k, seed, 3, 91), th]); }
  for (const [, th] of spots.sort((a, b) => a[0] - b[0])){ if (out.length >= want) break; const h = m => ringHash(out.length, seed, m, 93), hw = Math.round(fine ? 14 + 2*h(1) : 23 + 8*h(1) + idx*.6), half = (hw + 6)/(Math.round(Math.PI*K.Ri)*32)*2*Math.PI;
    if (shut.some(([a, q]) => apart(th, a) < q + half) || K.gaps.some(([a, q]) => apart(th, a) < q + half + .03) || out.some(o => apart(th, o.th) < o.half + half + .14)) continue;
    out.push({th, half, hw, fine, seed: seed*13 + out.length, v0: (arena ? 22 : 14) - (fine ? 3 : Math.round(h(2)*4)), v1: Math.round(fine ? 59 : 58 + 6*h(3)), at: Math.atan2(Math.sin(th - FAR), Math.cos(th - FAR))/(50*DEG), sy: 4, key: K.cx + K.cy + (Math.cos(th) + Math.sin(th))*(K.Ri + K.Ro)/2 - .1, front: 0,
      fx: K.cx + Math.cos(th)*(K.R - 1.3), fy: K.cy + Math.sin(th)*(K.R - 1.3), box: null}); }
  return out; }
/* where other guilds' pennants may hang on the far wall: clear of the gaps, the passages and one another */
function hangOf(K, w){ const out = []; for (let k = 0; k < 24 && out.length < 3; k++){ const th = FAR + (ringHash(k, w.n || 0, 5, 95) - .5)*86*DEG; if (K.gaps.some(([a, q]) => apart(th, a) < q + .06) || K.holes.some(o => apart(th, o.th) < o.half + .05) || out.some(a => apart(th, a) < .16)) continue; out.push(th); } return out; }
/* a point on the far wall's face, in pixels from the hall's middle: at angle th, v above its foot */
export const faceAt = (K, th, v) => { const [x, y] = iso(Math.cos(th)*K.Ri, Math.sin(th)*K.Ri); return [x, y - v]; };
/* is (i, v) (columns from the gap's middle, height above the foot) open air: the broken courses' ends come a block at a time */
function openAt(O, i, v, ch){ const t = (v - O.v0)/(O.v1 - O.v0); if (O.fine){ if (v < O.v0 || Math.abs(i) > O.hw) return false; const u = i/O.hw; return v < O.v1 - (1 - Math.sqrt(Math.max(0, 1 - u*u)))*O.hw*1.25; }
  const low = O.v0 + 2.6*ringHash(Math.floor((i + 40)/7), O.seed, 1, 97) - 1; if (v < low || t > 1.12) return false; const c = Math.floor(v/ch), side = i < 0 ? 0 : 1, wide = .62 + .42*Math.sin(Math.PI*Math.min(1, Math.max(0, .18 + t*.8))), bite = O.hw*wide - 9*ringHash(c, O.seed, 2 + side, 97) + (c % 2 ? 2.5 : 0), chip = ringHash(Math.round(i), Math.round(v), O.seed, 97) < .3 ? 1 : 0;
  if (Math.abs(i) > bite - chip) return false; const lid = O.v1 - 4 - 8*ringHash(Math.floor((i + 43)/8), O.seed, 6, 97) - Math.abs(i)*.18; return Math.floor(v/ch)*ch < lid; }

/* the sectors, baked for this wall style: [{cv, ox, oy, key, back, mx, my}] in pixels from the hall's middle */
export function ringSectors(K, style, WALL0, CUT){ const WALL = Math.round(WALL0*RING.tall);
  if (K.sec && K.style === style) return K.sec; const S = STYLES[style]; if (!S) return null;
  const Rm = S.ramp.map(hx), MORT = S.mortar ? hx(S.mortar) : Rm[4];
  const run = Math.round(Math.PI*K.Ri)*32, tiles = run/32, step = 2*Math.PI/run, kinds = fixtureKinds(style), tot = kinds.reduce((a, [, w]) => a + w, 0);
  const back = th => -(Math.cos(th) + Math.sin(th)) > .02;      // the face toward the middle turned to the eye: the far arc
  const fxOf = k => { const th = (k + .5)*32*step; if (!tot || k % RING.every || !back(th) || (K.holes || []).some(o => apart(th, o.th) < o.half + 9*step) || (K.hang || []).some(a => apart(th, a) < 22*step) || K.off(th) || K.off(th - .25) || K.off(th + .25)) return null;
    let u = ringHash(k, tiles, 17, 9)*tot, n = kinds[0][0]; for (const [m, w] of kinds){ if ((u -= w) < 0){ n = m; break; } } return {k: n, f: 'L'}; };
  const shadeAt = (nx, ny) => { const l = nx*-.8 + ny*-.6; return .34 - .26*l; };      // (the light from the upper left of the screen: west and a little north)
  const sec = [], M = RING.sectors;
  for (let s = 0; s < M; s++){ const a0 = s/M*2*Math.PI, a1 = (s + 1)/M*2*Math.PI, am = (a0 + a1)/2, B = back(am);
    const pts = []; for (const th of [a0, am, a1]) for (const rr of [K.Ri, K.Ro]) pts.push(iso(Math.cos(th)*rr, Math.sin(th)*rr));
    const top = B ? WALL : CUT, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), ox = Math.floor(Math.min(...xs)) - 3, oy = Math.floor(Math.min(...ys)) - top - 3;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(Math.max(...xs)) - ox + 4; cv.height = Math.ceil(Math.max(...ys)) - oy + 4; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const P = (th, rr, z) => { const [x, y] = iso(Math.cos(th)*rr, Math.sin(th)*rr); return [x - ox, y - oy - z]; };
    let any = false;
    // the face: column by column round the curve (the far arc's inner face full height; the near arc's outer face, cut low)
    const i0 = Math.ceil(a0/step - .5), i1 = Math.ceil(a1/step - .5);
    for (let i = i0; i < i1; i++){ const th = (i + .5)*step; if (K.off(th)) continue; any = true;
      const k = Math.floor(i/32) % tiles, tile = ringTile(style, k, run, WALL, fxOf(k)); if (!tile) continue;
      const rr = B ? K.Ri : K.Ro, [x, y] = P(th, rr, 0), [x2] = P(th + step, rr, 0), lx = Math.min(x, x2), w = Math.max(1, Math.ceil(Math.max(x, x2)) - Math.floor(lx)), hgt = B ? WALL : CUT;
      g.drawImage(tile, i % 32, WALL - hgt, 1, hgt, Math.floor(lx), Math.round(y - hgt), w, hgt);
      const n = B ? [-Math.cos(th), -Math.sin(th)] : [Math.cos(th), Math.sin(th)]; g.fillStyle = `rgba(18,14,28,${(shadeAt(n[0], n[1]) + (B ? 0 : .12)).toFixed(3)})`; g.fillRect(Math.floor(lx), Math.round(y - hgt), w, hgt);
      if (!B){ g.fillStyle = 'rgba(10,8,16,.35)'; g.fillRect(Math.floor(lx), Math.round(y) - 2, w, 2); } }
    if (!any){ sec.push({cv: null}); continue; }
    const mx = Math.cos(am)*(K.Ri + K.Ro)/2, my = Math.sin(am)*(K.Ri + K.Ro)/2;
    if (B) for (const O of K.holes || []) if (apart(am, O.th) < O.half + (a1 - a0)/2 + 4*step) { cutHole(g, K, O, S, Rm, P, i0, i1, step, ox, oy); O.key = Math.min(O.key, K.cx + mx + K.cy + my - .03); O.front = Math.max(O.front, K.cx + mx + K.cy + my + .02); }
    // the cut ends where a passage goes through: the wall's thickness seen end on
    for (const [ga, gw] of K.gaps) for (const e of [-1, 1]){ const th = ga + e*gw, rel = Math.atan2(Math.sin(th - am), Math.cos(th - am)); if (Math.abs(rel) > (a1 - a0)/2 + 1e-9) continue;
      const nx = -e*-Math.sin(th), ny = -e*Math.cos(th); if (nx + ny <= 0) continue;      // (an end turned away is unseen)
      const z = B ? WALL : CUT, q = [P(th, K.Ri, 0), P(th, K.Ro, 0), P(th, K.Ro, z), P(th, K.Ri, z)];
      g.fillStyle = rgb(Rm[2]); g.beginPath(); q.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
      g.strokeStyle = rgb(MORT); g.lineWidth = 1; for (let v = S.ch; v < z; v += S.ch){ const a = P(th, K.Ri, v), b = P(th, K.Ro, v); g.beginPath(); g.moveTo(a[0], a[1] + .5); g.lineTo(b[0], b[1] + .5); g.stroke(); }
      g.fillStyle = `rgba(18,14,28,${shadeAt(nx, ny).toFixed(3)})`; g.beginPath(); q.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
    // the coping seen from above: a stone a block, its joints across, the lip toward the eye lit, the far rim dark
    const z = B ? WALL : CUT, ns = Math.max(2, Math.round((a1 - a0)*K.Ri*2));
    for (let j = 0; j < ns; j++){ const b0 = a0 + (a1 - a0)*j/ns, b1 = a0 + (a1 - a0)*(j + 1)/ns, bm = (b0 + b1)/2; if (K.off(bm)) continue;
      const q = [P(b0, K.Ri, z), P(b1, K.Ri, z), P(b1, K.Ro, z), P(b0, K.Ro, z)], t = ringHash(s, j, 23, 5);
      g.fillStyle = rgb(Rm[t > .8 ? 1 : 2].map(v => v*(t < .35 ? .9 : 1))); g.beginPath(); q.forEach(([x, y], m) => m ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
      g.strokeStyle = rgb(MORT); g.beginPath(); g.moveTo(q[0][0] + .5, q[0][1] + .5); g.lineTo(q[3][0] + .5, q[3][1] + .5); g.stroke();
      const near = B ? [q[0], q[1]] : [q[3], q[2]], far = B ? [q[3], q[2]] : [q[0], q[1]];
      g.strokeStyle = rgb(Rm[0]); g.beginPath(); g.moveTo(near[0][0], near[0][1] + .5); g.lineTo(near[1][0], near[1][1] + .5); g.stroke();
      g.strokeStyle = rgb(Rm[4]); g.beginPath(); g.moveTo(far[0][0], far[0][1] + .5); g.lineTo(far[1][0], far[1][1] + .5); g.stroke(); }
    sec.push({cv, ox, oy, back: B, key: K.cx + mx + K.cy + my, mx: K.cx + Math.cos(am)*(K.R - .5), my: K.cy + Math.sin(am)*(K.R - .5)}); }
  K.sec = sec; K.style = style; return sec; }
/* a gap cut in a sector: what lies past it left clear, the wall's own thickness seen through it (its sill from above, one
   side), and the broken edge round it lit or in shade */
function cutHole(g, K, O, S, Rm, P, i0, i1, step, ox, oy){ const th0 = O.th, c = Math.cos(th0), s = Math.sin(th0), T = (K.Ro - K.Ri)*.55, px = (-s - c)*K.Ri*step*TW, ys = (c - s)*K.Ri*step*TH, dx = (c - s)*T*TW, dy = (c + s)*T*TH, di = -dx/px, open = (i, v) => openAt(O, i, v, S.ch), ink = rgb(Rm[4].map(v => v*.7));
  const B = O.box || (O.box = [1e9, 1e9, 0, 0]), F = O.fine && Object.assign({}, O, {hw: O.hw + 5, v0: O.v0 - 4, v1: O.v1 + 6});      // (a kept opening's dressed surround: jambs, arch and sill, stone by stone)
  for (let k = i0; k < i1; k++){ const th = (k + .5)*step, i = Math.atan2(Math.sin(th - th0), Math.cos(th - th0))/step; if (Math.abs(i) > O.hw + 6) continue; const [x, y] = P(th, K.Ri, 0), [x2] = P(th + step, K.Ri, 0), X = Math.floor(Math.min(x, x2)), w = Math.max(1, Math.ceil(Math.max(x, x2)) - X), Y = Math.round(y);
    for (let v = O.v0 - 5; v < O.v1 + 9; v++){ const yy = Y - 1 - v;
      if (open(i, v)){ const bi = i + di, bv = v + dy + di*ys;
        if (open(bi, bv)) g.clearRect(X, yy, w, 1);
        else { const sill = bv < O.v0 + 2 && Math.abs(bi) < O.hw + 6, j = Math.floor((i + 60)/9), jt = (i + 60) % 9 < 1 || Math.abs(bv + 7 - O.v0) < .5; g.fillStyle = sill ? jt && O.fine ? ink : rgb(Rm[ringHash(j, Math.floor(v/4), O.seed, 99) < .35 ? 2 : 1]) : rgb(Rm[bi < 0 ? 4 : 3]); g.fillRect(X, yy, w, 1); }
        const a = X + ox, b = yy + oy; if (a < B[0]){ B[2] += B[0] < 1e9 ? B[0] - a : 0; B[0] = a; } if (b < B[1]){ B[3] += B[1] < 1e9 ? B[1] - b : 0; B[1] = b; } B[2] = Math.max(B[2], a + w - B[0]); B[3] = Math.max(B[3], b + 1 - B[1]); }
      else { const up = open(i, v + 1), dn = open(i, v - 1), rt = open(i + 1.2, v), lf = open(i - 1.2, v); if (!(up || dn || rt || lf)){ if (!F || !openAt(F, i, v, S.ch)) continue;
          const arch = v > O.v1 - O.hw*1.25, u = arch ? Math.atan2(v - O.v1 + O.hw*1.25, i)*O.hw : v, j = Math.floor(u/7), edge = u - j*7 < 1 || !openAt(F, i + (i < 0 ? -1.2 : 1.2), v, S.ch) || !openAt(F, i, v + 1, S.ch) || !openAt(F, i, v - 1, S.ch); g.fillStyle = edge ? ink : rgb(Rm[ringHash(j, i < 0 ? 1 : 2, O.seed, 98) < .4 ? 2 : 1]); g.fillRect(X, yy, w, 1); continue; } g.fillStyle = up ? rgb(Rm[0]) : dn ? ink : rt ? rgb(Rm[1]) : rgb(Rm[3]); g.fillRect(X, yy, w, 1); } } }
  if (!O.sill){ const [sx, sy] = faceAt(K, th0, O.v0 + 3); O.sill = [sx, sy, O.hw*2*px*.8]; O.slope = 0; } }
