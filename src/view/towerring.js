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
  K = {R, cx, cy, Ri, Ro, gaps, off, skip, sec: null, style: null}; BAKED.set(d, K); return K; }

/* the sectors, baked for this wall style: [{cv, ox, oy, key, back, mx, my}] in pixels from the hall's middle */
export function ringSectors(K, style, WALL0, CUT){ const WALL = Math.round(WALL0*RING.tall);
  if (K.sec && K.style === style) return K.sec; const S = STYLES[style]; if (!S) return null;
  const Rm = S.ramp.map(hx), MORT = S.mortar ? hx(S.mortar) : Rm[4];
  const run = Math.round(Math.PI*K.Ri)*32, tiles = run/32, step = 2*Math.PI/run, kinds = fixtureKinds(style), tot = kinds.reduce((a, [, w]) => a + w, 0);
  const back = th => -(Math.cos(th) + Math.sin(th)) > .02;      // the face toward the middle turned to the eye: the far arc
  const fxOf = k => { const th = (k + .5)*32*step; if (!tot || k % RING.every || !back(th) || K.off(th) || K.off(th - .25) || K.off(th + .25)) return null;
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
    const mx = Math.cos(am)*(K.Ri + K.Ro)/2, my = Math.sin(am)*(K.Ri + K.Ro)/2;
    sec.push({cv, ox, oy, back: B, key: K.cx + mx + K.cy + my, mx: K.cx + Math.cos(am)*(K.R - .5), my: K.cy + Math.sin(am)*(K.R - .5)}); }
  K.sec = sec; K.style = style; return sec; }
