/* The floor the party has seen but stands too far from to see now lies in a dimmer light (iq-m5-424; the user, 23 Dec, on his
   iPhone: "it's sharp boxes of light now"). It was a flat dark diamond on every such cell, on or off, so a dead straight line
   crossed the floor where the party's sight ends. Now one veil over the seen floor, thinning towards each hero: gone well
   inside their sight, half at its edge, whole a little past it. The same dark on the whole, no line. View only. */
export const UNSEEN = {rgb: '7,6,10', in: .62, out: 1.38, ease: .35, px: 128};      // (where the veil starts and is whole, in the party's sight; how quickly it follows a torch lit or a hero down)
/* how much of the veil lies at a distance of t sights from one hero, 0 to 1 */
export const veilAt = t => { const u = Math.max(0, Math.min(1, (t - UNSEEN.in)/(UNSEEN.out - UNSEEN.in))); return u*u*(3 - 2*u); };
let HOLE = null;
function hole(){ if (HOLE) return HOLE; const n = UNSEEN.px, g = (HOLE = document.createElement('canvas'), HOLE.width = HOLE.height = n, HOLE.getContext('2d')), G = g.createRadialGradient(n/2, n/2, 0, n/2, n/2, n/2);
  for (let i = 0; i <= 24; i++) G.addColorStop(i/24, `rgba(0,0,0,${(1 - veilAt(i/24*UNSEEN.out)).toFixed(4)})`);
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
  const S = strips(cells, isFloor); if (!S.length) return;
  const L = C.getContext('2d'); L.save(); L.setTransform(1, 0, 0, 1, 0, 0); L.globalAlpha = 1; L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, W, H);
  L.fillStyle = `rgb(${UNSEEN.rgb})`; for (const q of S){ L.beginPath(); L.moveTo(q.x0, q.y0); L.lineTo(q.x1 + 16, q.y1 + 8); L.lineTo(q.x1, q.y1 + 16); L.lineTo(q.x0 - 16, q.y0 + 8); L.closePath(); L.fill(); }
  const rx = K.R*UNSEEN.out*Math.SQRT2*16, ry = rx/2; L.globalCompositeOperation = 'destination-out'; L.imageSmoothingEnabled = true;
  for (const [k, x, y] of K.k.values()){ if (x + rx < 0 || y + ry < 0 || x - rx > W || y - ry > H) continue; L.globalAlpha = Math.min(1, k); L.drawImage(hole(), x - rx, y - ry, rx*2, ry*2); }
  L.restore(); g.save(); g.globalAlpha *= a; g.drawImage(C, 0, 0); g.restore(); }
