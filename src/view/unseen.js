/* The floor the party has seen but stands too far from to see now lies in a dimmer light (iq-m5-424; the user, 23 Dec, on his
   iPhone: "it's sharp boxes of light now"). It was a flat dark diamond on every such cell, on or off, so a dead straight line
   crossed the floor where the party's sight ends. Now one veil over the seen floor, thinning towards each hero: gone well
   inside their sight, half at its edge, whole a little past it. The same dark on the whole, no line. View only. */
export const UNSEEN = {rgb: '7,6,10', in: .62, out: 1.38, ease: .35, px: 128};      // (where the veil starts and is whole, in the party's sight; how quickly it follows a torch lit or a hero down)
/* how much of the veil lies at a distance of t sights from one hero, 0 to 1 */
export const veilAt = t => { const u = Math.max(0, Math.min(1, (t - UNSEEN.in)/(UNSEEN.out - UNSEEN.in))); return u*u*(3 - 2*u); };
const DARK = `rgb(${UNSEEN.rgb})`;
let HOLE = null;
function hole(){ const n = UNSEEN.px; if (!HOLE) HOLE = document.createElement('canvas'); else return HOLE; HOLE.width = HOLE.height = n;
  const g = HOLE.getContext('2d'), G = g.createRadialGradient(n/2, n/2, 0, n/2, n/2, n/2), stop = i => G.addColorStop(i/24, `rgba(0,0,0,${(1 - veilAt(i/24*UNSEEN.out)).toFixed(4)})`);
  for (let i = 0; i <= 24; i++) stop(i);
  g.fillStyle = G; g.fillRect(0, 0, n, n); return HOLE; }
/* the seen floor as strips along the rows: cells in the order they come, neighbours in a row joined (fewer shapes, no seams) */
export function strips(cells, isFloor){ const out = []; let q = null;
  for (const [c, r, x, y] of cells){ if (!isFloor(c, r)) continue; if (q && q.r === r && q.c === c - 1){ q.c = c; q.x1 = x; q.y1 = y; } else out.push(q = {r, c, x0: x, y0: y, x1: x, y1: y}); }
  return out; }
/* laid on g, made on C (the view's own light canvas, free once the light is laid). at: the heroes who see, [id, screen x, y];
   R their sight in cells; K what is kept from frame to frame */
export function drawUnseen(g, C, cells, isFloor, at, R, a, now, K, d, W, H){
  if (K.d !== d){ K.d = d; K.R = R; K.k = new Map(at.map(h => [h[0], [1, h[1], h[2]]])); K.t = now; }      // (a new floor starts as it is)
  const s = 1 - Math.exp(-Math.max(0, Math.min(.25, now - K.t))/UNSEEN.ease); K.t = now; K.R += (R - K.R)*s;
  const live = new Set(); for (const [id, x, y] of at){ live.add(id); const e = K.k.get(id) || [0, x, y]; e[0] += (1 - e[0])*s; e[1] = x; e[2] = y; K.k.set(id, e); }
  for (const [id, e] of K.k) if (!live.has(id) && (e[0] -= e[0]*s) < .01) K.k.delete(id);
  /* only the cells the veil reaches, and only the box they lie in: where all the seen floor is in sight nothing is drawn at all */
  const E = [...K.k.values()], far = cells.filter(([, , x, y]) => { let v = 1; for (const [k, hx, hy] of E){ v *= 1 - k*(1 - veilAt((Math.hypot((x - hx)/16, (y + 8 - hy)/8)/Math.SQRT2 + .75)/K.R)); if (v < .008) return false; } return true; });
  const S = strips(far, isFloor); let x0 = W, y0 = H, x1 = 0, y1 = 0; for (const q of S){ x0 = Math.min(x0, q.x0 - 16); y0 = Math.min(y0, q.y0); x1 = Math.max(x1, q.x1 + 16); y1 = Math.max(y1, q.y1 + 16); }
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); const w = Math.min(W, Math.ceil(x1)) - x0, h = Math.min(H, Math.ceil(y1)) - y0; if (w <= 0 || h <= 0) return;
  const L = C.getContext('2d'); L.save(); L.setTransform(1, 0, 0, 1, 0, 0); L.globalAlpha = 1; L.globalCompositeOperation = 'source-over'; L.clearRect(x0, y0, w, h);
  L.fillStyle = DARK; for (const q of S){ L.beginPath(); L.moveTo(q.x0, q.y0); L.lineTo(q.x1 + 16, q.y1 + 8); L.lineTo(q.x1, q.y1 + 16); L.lineTo(q.x0 - 16, q.y0 + 8); L.closePath(); L.fill(); }
  const rx = K.R*UNSEEN.out*Math.SQRT2*16, ry = rx/2, n = UNSEEN.px; L.globalCompositeOperation = 'destination-out'; L.imageSmoothingEnabled = true;
  for (const [k, x, y] of E){ const a0 = Math.max(x0, x - rx), b0 = Math.max(y0, y - ry), a1 = Math.min(x0 + w, x + rx), b1 = Math.min(y0 + h, y + ry); if (a1 <= a0 || b1 <= b0) continue;
    L.globalAlpha = Math.min(1, k); L.drawImage(hole(), (a0 - x + rx)/rx/2*n, (b0 - y + ry)/ry/2*n, (a1 - a0)/rx/2*n, (b1 - b0)/ry/2*n, a0, b0, a1 - a0, b1 - b0); }
  L.restore(); g.save(); g.globalAlpha *= a; g.drawImage(C, x0, y0, w, h, x0, y0, w, h); g.restore(); }
