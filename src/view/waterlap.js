/* The water lapping at a town's built edges, and the boats' lines (iq-m5-193, the lushness pass: depth at every water's
   edge, agreed 2 Nov). The faces of quays, wharves, walls and stilts are baked with the ground (view/ground.js townFace,
   with a pale line where the water meets them); here only what moves is drawn, on the ground under everyone, each frame:
   short pale laps running along the foot of each face and along each edge turned away from the eye, breathing in and out
   a pixel, each edge cell its own phase; and each boat's mooring line from its bow to the post, ring or cleat it is made
   fast to (view/citymap.js moorBoat, moorTo: d.waterside.moor), sagging towards the water, with its faint shadow on it.
   Only the edges on screen are drawn, a few rectangles each. Cosmetic only: reads the map, never changes it.
   Off with LAP.on = false. */
import { waterEdges } from './ground.js';

export const LAP = {on: true, speed: .22, per: 2, alpha: .55, breathe: .9};
const FOAM = 'rgba(214,234,240,', ROPE = '#4c3a26', ROPE_LIT = '#a8885a', SHADOW = 'rgba(20,16,34,';
const frac = x => x - Math.floor(x), hsh = (a, b) => frac(Math.sin(a*127.1 + b*311.7)*43758.5453);

/* the ground layer's function for a town's map d (null when it has no water) */
export function lapLayer(d){
  if (!d || !d.waterside) return null;
  return (g, now, H) => {
    if (!LAP.on) return; const S = H.S, E = waterEdges(d), m = g.getTransform(), sx = m.a || 1, sy = m.d || 1;
    const X0 = -m.e/sx - 40, X1 = (g.canvas.width - m.e)/sx + 40, Y0 = -m.f/sy - 40, Y1 = (g.canvas.height - m.f)/sy + 40;
    for (const [c, r, side, h, kind] of E){
      const [x0, y0] = S(c, r); if (x0 < X0 - 32 || x0 > X1 + 32 || y0 < Y0 - 24 || y0 > Y1) continue;
      const k0 = hsh(c, r + side*7), pt = side === 0 ? t => S(c, r + t) : side === 1 ? t => S(c + t, r) : side === 2 ? t => S(c + 1, r + t) : t => S(c + t, r + 1);
      const breathe = Math.sin(now*1.7 + k0*6.3)*LAP.breathe, dy = h + (side < 2 ? 1 : 0) + Math.max(0, breathe);
      for (let j = 0; j < LAP.per; j++){ const t = frac(now*LAP.speed*(kind === 1 ? 1.2 : 1) + j/LAP.per + k0), a = LAP.alpha*Math.sin(Math.PI*t)*(side < 2 ? 1 : .7);
        if (a < .06) continue; const [x, y] = pt(t); g.fillStyle = FOAM + a.toFixed(2) + ')';
        g.fillRect(Math.round(x) - 1, Math.round(y + dy), 3, 1); if (side === 0 || side === 2) g.fillRect(Math.round(x) - 3, Math.round(y + dy) + 1, 2, 1); else g.fillRect(Math.round(x) + 2, Math.round(y + dy) + 1, 2, 1); } }
    // the mooring lines: from the bow down towards the water and up to what holds it, and their shadow on the water
    const M = d.waterside.moor || [];
    for (const [A, B] of M){ const [ax, ay] = S(A[0], A[1]); if (ax < X0 || ax > X1 || ay < Y0 || ay > Y1) continue;
      const [bx, by] = S(B[0], B[1]), pa = [ax, ay - A[2]], pb = [bx, by - B[2]], wm = S((A[0] + B[0])/2, (A[1] + B[1])/2), sag = Math.min(wm[1] - 1, Math.max(pa[1], pb[1]) + 3 + Math.hypot(bx - ax, by - ay)*.08);
      g.strokeStyle = SHADOW + '.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax + 2, ay + 1); g.lineTo(wm[0] + 2, wm[1] + 1); g.lineTo(bx + 2, by + 1); g.stroke();
      const cx = (pa[0] + pb[0])/2, cy = 2*sag - (pa[1] + pb[1])/2;
      g.strokeStyle = ROPE; g.lineWidth = 1.2; g.beginPath(); g.moveTo(pa[0], pa[1]); g.quadraticCurveTo(cx, cy, pb[0], pb[1]); g.stroke();
      g.strokeStyle = ROPE_LIT; g.lineWidth = .5; g.beginPath(); g.moveTo(pa[0], pa[1] - .5); g.quadraticCurveTo(cx, cy - .5, pb[0], pb[1] - .5); g.stroke();
      if (A[2] < 4){ g.fillStyle = '#2e2a2c'; g.fillRect(Math.round(pa[0]) - 1, Math.round(pa[1]) - 1, 3, 2); g.fillStyle = '#6e6a6a'; g.fillRect(Math.round(pa[0]) - 1, Math.round(pa[1]) - 1, 2, 1); } } };      // a cleat on a deck's or a quay's edge
}
