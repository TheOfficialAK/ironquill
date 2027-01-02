/* Canvas (29 Dec, the coordinator's note on the boats: "flat boards with a dead straight trailing edge"). View only.
   A sail is a curved sheet, not a pane: clothOf takes the sheet as a function of s (0 its fore edge to 1 its trailing edge)
   and t (0 its foot to 1 its head) and gives a solid for the props' own painter (view/propart.js modelPix), which asks it
   what stands at each pixel. So it hides and is hidden by masts and hull like anything else, and is lit by its own bend:
   the side towards the sun bright, the light coming warm through the cloth on the other, shade down in the hollow and in
   every fold. The cloths' seams, the reef band and its points, the roped edge and the strain at the corners lie along the
   sheet and bend with it. SET says how a sail hangs: drawing, reefed and straining, slack in no wind, half hoisted. */
import { rampOf } from './propart.js';

const K = 24, SUN = [-.69, -.21, .69];
export const SAIL_FRAMES = 4;
export const SET = {
  full: {belly: .16, fold: 0, flut: .022, strain: .7, roach: .13},
  reef: {belly: .23, fold: .01, flut: .1, strain: 3.8, roach: .17},
  slack: {belly: .02, fold: .027, flut: .02, strain: .2, roach: -.09},
  half: {belly: .05, fold: .05, flut: 0, strain: .3, roach: -.05}
};
const sin = Math.sin, PI = Math.PI, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
/* how far the sheet stands off its chord at (s, t), in parts of the chord: 0 along the spar at its head */
export function draft(q, s, t, f = 0, foot = .7){ const up = Math.min(1, (1 - t)*2.6), ph = 2*PI*f/SAIL_FRAMES;
  return q.belly*(sin(PI*s)*(.5 + .7*s) + .08*s)*sin(PI*(foot*.36 + (1 - foot*.36)*t)) + q.fold*up*(1 - t*.55)*(sin(s*27 + t*2.2) + .5*sin(s*43 + 1 - t*3))*Math.min(1, s*5)
    + q.flut*up*s*s*s*sin(s*8 + t*9 - ph); }

/* m: the canvas (view/propart.js MAT). o: seam how many cloths, reef where its reef bands lie (t), edge:
   the painter's outline round it */
export function clothOf(P, m, o = {}){ const ramp = rampOf(m), q = o.set || SET.full, NS = o.ns || 22, NT = o.nt || 20, V = [];
  for (let j = 0; j <= NT; j++) for (let i = 0; i <= NS; i++){ const s = i/NS, t = j/NT, e = .012, [x, y, z] = P(s, t), a = P(Math.max(0, s - e), t), b = P(Math.min(1, s + e), t), c = P(s, Math.max(0, t - e)), d = P(s, Math.min(1, t + e));
    const ux = (b[0] - a[0])*K, uy = (b[1] - a[1])*K, uz = b[2] - a[2], vx = (d[0] - c[0])*K, vy = (d[1] - c[1])*K, vz = d[2] - c[2]; let n = [uy*vz - uz*vy, uz*vx - ux*vz, ux*vy - uy*vx]; const l = Math.hypot(...n) || 1; n = n.map(k => k/l);
    if (n[0]*K/2 + n[1]*K/2 + n[2]*8 < 0) n = n.map(k => -k); V.push({X: (x - y)*16, Y: (x + y)*8 - z, d: x + y, n, s, t, p: [x, y, z]}); }
  const ax = k => V.map(v => v.p[k]), bb = [0, 1, 2].map(k => Math.min(...ax(k))).concat([0, 1, 2].map(k => Math.max(...ax(k))));
  const X0 = Math.floor(Math.min(...V.map(v => v.X))) - 1, Y0 = Math.floor(Math.min(...V.map(v => v.Y))) - 1, W = Math.ceil(Math.max(...V.map(v => v.X))) - X0 + 2, H = Math.ceil(Math.max(...V.map(v => v.Y))) - Y0 + 2, B = new Array(W*H);
  const tri = (a, b, c) => { const D = (b.X - a.X)*(c.Y - a.Y) - (c.X - a.X)*(b.Y - a.Y); if (Math.abs(D) < 1e-6) return;
    for (let y = Math.max(0, Math.floor(Math.min(a.Y, b.Y, c.Y)) - Y0); y <= Math.min(H - 1, Math.ceil(Math.max(a.Y, b.Y, c.Y)) - Y0); y++) for (let x = Math.max(0, Math.floor(Math.min(a.X, b.X, c.X)) - X0); x <= Math.min(W - 1, Math.ceil(Math.max(a.X, b.X, c.X)) - X0); x++){
      const px = x + X0 + .5, py = y + Y0 + .5, w1 = ((px - a.X)*(c.Y - a.Y) - (c.X - a.X)*(py - a.Y))/D, w2 = ((b.X - a.X)*(py - a.Y) - (px - a.X)*(b.Y - a.Y))/D, w0 = 1 - w1 - w2; if (w0 < -.001 || w1 < -.001 || w2 < -.001) continue;
      const d = a.d*w0 + b.d*w1 + c.d*w2, i = y*W + x, was = B[i]; if (was && was[0] >= d) continue; B[i] = [d, [0, 1, 2].map(k => a.n[k]*w0 + b.n[k]*w1 + c.n[k]*w2), a.s*w0 + b.s*w1 + c.s*w2, a.t*w0 + b.t*w1 + c.t*w2]; } };
  for (let j = 0; j < NT; j++) for (let i = 0; i < NS; i++){ const a = j*(NS + 1) + i; tri(V[a], V[a + 1], V[a + NS + 2]); tri(V[a], V[a + NS + 2], V[a + NS + 1]); }
  const at = (x, y) => { x -= X0; y -= Y0; return x < 0 || y < 0 || x >= W || y >= H ? null : B[y*W + x] || null; };
  const seams = o.seam || 5, reef = o.reef || [], tone = (x, y) => { const [, n, s, t] = at(x, y), out = !at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1), sun = n[0]*SUN[0] + n[1]*SUN[1] + n[2]*SUN[2];
    /* lit on this side, or the light coming through from the other; the hollow and the folds by the bend alone */
    let f = sun > 0 ? .4 + .72*sun : .4 + .42*-sun*(1 - .3*t), warm = sun > 0 ? 0 : Math.min(1, -sun*1.7);
    for (const [cs, ct] of [[1, 0], [0, 0], [1, 1]]){ const a = Math.atan2((t - ct)*1.3, s - cs), r = Math.hypot(s - cs, t - ct); if (r < .8) f += q.strain*.1*(1 - r/.8)*sin(a*13 + cs*2); }      // the creases that run in to each corner where a rope pulls
    f -= .2*(1 - s)*(1 - s)*(1 - s); if (t > .93) f -= .1; if (t < .1) f -= .05*(1 - t*10);      // the mast's shade down its fore edge, the spar's at its head, spray and wear at its foot
    const j = at(x + 1, y), k = j && Math.floor(j[2]*seams) !== Math.floor(s*seams), up = at(x, y - 1); let L = clamp((.98 - f)*7.4, 0, 7);
    if (k) L += 1.7; for (const b of reef) if (up && (up[3] - b)*(t - b) <= 0) L += 1; else if (t < b && t > b - .05 && ((s*seams*2 + .5) % 1) < 1/(W/seams/2)) L += 1.6;      // the seams, the reef band, its points hanging in a row
    if (out) L = Math.max(L + 1.6, 4.6); { const h = sin(x*12.9898 + y*78.233)*43758.5453; L = clamp(Math.round(L + (h - Math.floor(h) - .5)*1.1), 0, 8); } const lo = L >> 1, c0 = ramp[Math.min(4, lo)], c1 = ramp[Math.min(4, lo + (L & 1))], c = c0.map((v, i) => (v + c1[i])/2); if (warm && !out){ c[0] = Math.min(255, c[0]*(1 + .07*warm)); c[2] *= 1 - .13*warm; }
    return [c, Math.min(4, lo)]; };
  return {k: 'cloth', bb, m, at, tone, noShadow: true, noLine: !o.edge}; }
