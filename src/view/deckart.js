/* A deck on the water, drawn (iq-m5-251, the water's own scenes; sim/deckmap.js lays the map). The deck's planks are the
   scene's floor at the water's level (view/ground.js paints them), so what is drawn here is the hull round it and the
   water against it, in the scene's depth order (view/world.js run.stage) and on the water under it (run.stageGround):
     - the hull's far side, its stern and the bow's far half (view/propart.js riverboat or shipdeck, look 0) just behind
       everyone on the deck, and its near side, the bow's near half and the stem (look 1) just in front of them, so a
       person on the deck stands inside the sides and is never drawn under the water or over the near rail;
     - the hull's cast shadow on the water, a broken wet line of foam round its waterline with ripples running off it, and
       the water rising and falling against the near side by a pixel or two (the boat riding the water);
     - under way (not at the quay), the water streaming past: the wake off the stern and the bow wave, moving;
     - at the quay, the gangway's planks from the quay's edge down to the deck (the scene's floor) with its rail ropes.
   Still under reduce motion (view/waterlap.js stillWater). Cosmetic only: reads the scene, never changes what happens. */
import { art } from './propart.js';
import { faced } from '../world/catalogue.js';
import { stillWater } from './waterlap.js';
import { VESSEL } from '../sim/deckmap.js';

const FOAM = 'rgba(214,236,246,', WATER = 'rgba(70,118,142,', SHADOW = 'rgba(20,16,34,', ROPE = '#8c7350';
/* the hull's outline at the water: the stern's corners, the deck's sides, the bow's sweep to the stem (cell units) */
function outline(V){ const S = VESSEL[V.kind], x1 = V.x + S.stern + S.L, w = V.x + V.w, mid = V.y + V.h/2, P = [[V.x + S.stern - .4, V.y], [x1, V.y]];
  for (let k = 1; k <= 6; k++){ const t = k/6; P.push([x1 + S.bow*t, V.y + (V.h/2)*t*t]); }
  P.push([w, mid]); for (let k = 5; k >= 0; k--){ const t = k/6; P.push([x1 + S.bow*t, V.y + V.h - (V.h/2)*t*t]); }
  P.push([V.x + S.stern - .4, V.y + V.h]); return P; }
/* the near side's waterline, stern to stem, for the water rising and falling on it */
function nearLine(V){ const S = VESSEL[V.kind], x1 = V.x + S.stern + S.L, P = [[V.x + S.stern - .4, V.y + V.h], [x1, V.y + V.h]];
  for (let k = 1; k <= 6; k++){ const t = k/6; P.push([x1 + S.bow*t, V.y + V.h - (V.h/2)*t*t]); } return P; }

export function deckStage(sr){
  const d = sr.d, V = d.vessel; if (!V) return null;
  const q = V.quay != null ? 2 : 0, far = art(V.kind, faced(q, 0)), near = art(V.kind, faced(1 | q, 0)), cx = V.x + V.w/2, cy = V.y + V.h/2;
  const still = stillWater(), T = now => still ? 0 : now, heave = now => Math.round(1 + Math.sin(T(now)*1.3 + .4)*1.1);
  const at = (A, g, H) => { const [x, y] = H.S(V.x, V.y); g.drawImage(A.cv, Math.round(x + A.ox), Math.round(y + A.oy)); };
  const stage = [
    {x: cx, y: cy, dk: (V.x + V.y - .6) - (cx + cy), draw: (g, x, y, now, H) => at(far, g, H)},
    {x: cx, y: cy, dk: (V.x + V.w + V.y + V.h + .4) - (cx + cy), draw: (g, x, y, now, H) => { at(near, g, H);
      // the water against the near side: a band of the river's colour over the hull's foot, rising and falling
      const S = H.S, P = nearLine(V).map(([u, v]) => S(u + .02, v + .06)), h = heave(now);
      g.fillStyle = WATER + '.62)'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(Math.round(x), Math.round(y) - h) : g.moveTo(Math.round(x), Math.round(y) - h));
      for (let i = P.length - 1; i >= 0; i--){ const [x, y] = P[i]; g.lineTo(Math.round(x), Math.round(y) + 1); } g.closePath(); g.fill();
      g.strokeStyle = FOAM + '.7)'; g.lineWidth = 1; g.setLineDash([4, 2, 2, 3]); g.lineDashOffset = -T(now)*5; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(Math.round(x) + .5, Math.round(y) - h + .5) : g.moveTo(Math.round(x) + .5, Math.round(y) - h + .5)); g.stroke(); g.setLineDash([]); }}];
  if (V.quay != null){ const gx = V.quay, gy = Math.floor(V.y + V.h/2);      // the gangway's rail ropes, quay to deck
    stage.push({x: gx + .5, y: gy, dk: .9, draw: (g, x, y, now, H) => { const S = H.S; g.strokeStyle = ROPE; g.lineWidth = 1;
      for (const v of [gy - 1, gy + 1]){ const [ax, ay] = S(gx - .4, v), [bx, by] = S(gx + 1.4, v); g.beginPath(); g.moveTo(Math.round(ax), Math.round(ay) - 9); g.quadraticCurveTo((ax + bx)/2, (ay + by)/2 - 6, Math.round(bx), Math.round(by) - 8); g.stroke(); } }}); }
  const stageGround = [(g, now, H) => { const S = H.S, t = T(now);
    for (const A of [far, near]) if (A.sh){ const [x, y] = S(V.x, V.y); g.drawImage(A.sh.cv, Math.round(x + A.sh.ox), Math.round(y + A.sh.oy)); }
    const O = outline(V), ring = (e, a, dash) => { const P = O.map(([u, v]) => S(u + (u - cx)*e/V.w*2, v + (v - cy)*e/V.h*2));
      g.strokeStyle = FOAM + a + ')'; g.lineWidth = 1; g.setLineDash(dash); g.lineDashOffset = -t*6; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(Math.round(x) + .5, Math.round(y) + .5) : g.moveTo(Math.round(x) + .5, Math.round(y) + .5)); g.closePath(); g.stroke(); g.setLineDash([]); };
    ring(.05, .55, [5, 2, 2, 3]);
    for (let k = 0; k < 2; k++){ const f = ((t*.3 + k*.5) % 1); ring(.15 + f*.7, (.3*(1 - f)).toFixed(3), [3, 4]); }
    if (V.quay != null) return;
    // under way: the wake off the stern, spreading, and the bow wave either side of the stem
    for (let k = 0; k < 8; k++){ const f = ((t*.7 + k/8) % 1), u = V.x - .2 - f*4, w = .4 + f*1.6, a = (.4*(1 - f)).toFixed(3);
      for (const sg of [-1, 1]){ const [x, y] = S(u, cy + sg*w); g.fillStyle = FOAM + a + ')'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); } }
    for (let k = 0; k < 5; k++){ const f = ((t*.9 + k/5) % 1), u = V.x + V.w - .3 - f*2.4, w = .25 + f*1.4, a = (.45*(1 - f)).toFixed(3);
      for (const sg of [-1, 1]){ const [x, y] = S(u, cy + sg*(V.h/2*Math.min(1, (V.x + V.w - u)/2) + w*.4)); g.fillStyle = FOAM + a + ')'; g.fillRect(Math.round(x) - 1, Math.round(y), 2, 1); } }
    // the river's current or the sea's swell running past, a few long faint streaks
    for (let k = 0; k < 10; k++){ const f = ((t*.12 + k*.37) % 1), u = V.x + V.w + 6 - f*(V.w + 14), v = cy + ((k*5.3) % 1 - .5)*14; if (Math.abs(v - cy) < V.h/2 + .6 && u > V.x - 1 && u < V.x + V.w + 1) continue;
      const [x, y] = S(u, v); g.fillStyle = FOAM + (.16*Math.sin(f*Math.PI)).toFixed(3) + ')'; g.fillRect(Math.round(x) - 3, Math.round(y), 7, 1); } }];
  return {stage, stageGround};
}
