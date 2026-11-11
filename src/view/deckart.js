/* A deck on the water, drawn (iq-m5-256, the water's own scenes; sim/deckmap.js lays the map). The deck's planks are the
   scene's floor at the water's level (view/ground.js paints them), so what is drawn here is the hull round it and the
   water against it, in the scene's depth order (view/world.js run.stage) and on the water under it (run.stageGround):
     - the hull's far side, its stern and the bow's far half (view/propart.js riverboat or shipdeck, look 0) just behind
       everyone on the deck, and its near side, the bow's near half and the stem (look 1) just in front of them, so a
       person on the deck stands inside the sides and is never drawn under the water or over the near rail;
     - the hull's cast shadow on the water, a broken wet line of foam round its waterline with ripples running off it, and
       the water rising and falling against the near side by a pixel or two (the boat riding the water);
     - under way (not at the quay), the water streaming past: the wake off the stern and the bow wave, moving;
     - at the quay, the gangway's planks from the quay's edge down to the deck (the scene's floor) with its rail ropes.
   The deck rides the water (iq-m5-264, the user: "for the ship, if it's realistic, better to have it bob"): a slow heave,
   pitch and roll (HEAVE: a riverboat barely, a ship more, more in wind and storm, less moored at the quay), the deck's own
   painted planks, everyone and everything standing on it, their shadows, the mast and the hull lifted together by the same
   whole pixels at each point along the hull (deckAt), so nothing on board slides against the planks under it; the water and
   its wet line stay where the water is. Still under reduce motion (view/waterlap.js stillWater). Cosmetic only: reads the
   scene, never changes what happens (people's heave, e.heave, is drawn only; their steps go by the ground they cover). */
import { art } from './propart.js';
import { faced } from '../world/catalogue.js';
import { stillWater } from './waterlap.js';
import { VESSEL } from '../sim/deckmap.js';

/* how the deck rides the water, in screen pixels: the heave (the whole hull up and down) and the tilt (how far the ends rise
   and fall against the middle, pitch and roll seen together), a slow swell of two waves; a riverboat barely, a ship more,
   the wind and a storm adding to it, moored at the quay much less; never more than max */
export const HEAVE = {river: {heave: .6, tilt: .7, period: 6.4}, sea: {heave: 1.4, tilt: 1.7, period: 8.2}, wind: .7, storm: .9, moored: .4, max: 3};
const PREV = new WeakMap();
export function swell(V, sea, sky){ const T = HEAVE[sea ? 'sea' : 'river'], wx = sky || {}, k = (1 + HEAVE.wind*(wx.wind || 0) + HEAVE.storm*(wx.storm || 0))*(V.quay != null ? HEAVE.moored : 1), w = 2*Math.PI/T.period;
  return t => ({h: k*T.heave*(Math.sin(t*w + .4)*.7 + Math.sin(t*w*1.63 + 2.1)*.3), a: k*T.tilt*(Math.sin(t*w*.83 + 1.3)*.65 + Math.sin(t*w*1.37 + .2)*.35)}); }
/* the deck's lift in whole pixels at a point of the hull: rel -1 at the stern, 1 at the stem (along the hull, as it falls on the screen) */
const liftOf = (M, rel) => Math.max(-HEAVE.max, Math.min(HEAVE.max, Math.round(M.h + M.a*Math.max(-1, Math.min(1, rel)))));
/* one point's place along the hull (world cells): the hull runs along x, so on the screen along x - y */
const relOf = (V, x, y) => ((x - y) - (V.x + V.w/2 - (V.y + V.h/2)))/(V.w/2);
export const onDeck = (V, x, y) => x >= V.deck[0] && x < V.deck[2] && y >= V.deck[1] - .15 && y < V.deck[3] + .15;
/* an image drawn at (X, Y) on the screen in upright strips, each lifted by the deck under it (runs of the same lift drawn at once) */
function sliced(g, cv, X, Y, sx0, sw, Sc, Shalf, M, sy0 = 0, sh){ const h = sh == null ? cv.height : sh; let a = 0, la = null;
  for (let i = 0; i <= sw; i++){ const L = i < sw ? liftOf(M, (X + i - Sc)/Shalf) : null;
    if (L !== la){ if (la != null && i > a) g.drawImage(cv, sx0 + a, sy0, i - a, h, X + a, Y - la, i - a, h); a = i; la = L; } } }
const FOAM = 'rgba(214,236,246,', WATER = 'rgba(70,118,142,', SHADOW = 'rgba(20,16,34,', ROPE = '#8c7350';
/* the hull's outline at the water: the stern's corners, the deck's sides, the bow's sweep to the stem (cell units) */
function outline(V){ const S = VESSEL[V.kind], x1 = V.x + S.stern + S.L, w = V.x + V.w, mid = V.y + V.h/2, P = [[V.x + S.stern - .4, V.y], [x1, V.y]];
  for (let k = 1; k <= 6; k++){ const t = k/6; P.push([x1 + S.bow*t, V.y + (V.h/2)*t*t]); }
  P.push([w, mid]); for (let k = 5; k >= 0; k--){ const t = k/6; P.push([x1 + S.bow*t, V.y + V.h - (V.h/2)*t*t]); }
  P.push([V.x + S.stern - .4, V.y + V.h]); return P; }
/* the near side's waterline, stern to stem, for the water rising and falling on it */
function nearLine(V){ const S = VESSEL[V.kind], x1 = V.x + S.stern + S.L, P = [[V.x + S.stern - .4, V.y + V.h], [x1, V.y + V.h]];
  for (let k = 1; k <= 6; k++){ const t = k/6; P.push([x1 + S.bow*t, V.y + V.h - (V.h/2)*t*t]); } return P; }

export function deckStage(sr, sky, vt){
  const d = sr.d, V = d.vessel; if (!V) return null;
  const q = V.quay != null ? 2 : 0, far = art(V.kind, faced(q, 0)), near = art(V.kind, faced(1 | q, 0)), cx = V.x + V.w/2, cy = V.y + V.h/2;
  const still = stillWater(), T = now => still ? 0 : now, M0 = still ? {h: 0, a: 0} : swell(V, d.afloat === 'sea', (globalThis.__IQ_HEAVE && globalThis.__IQ_HEAVE.sky) || sky)(globalThis.__IQ_HEAVE && globalThis.__IQ_HEAVE.t != null ? globalThis.__IQ_HEAVE.t : vt || 0);      /* (the shots tool pins a moment and a weather: tools/shots264.cjs) */
  // everyone on the deck rides it: drawn lifted by the deck under their feet, body, shadow and bar (view/world.js e.heave)
  for (const e of [...sr.heroes, ...(sr.npcs || []), ...(sr.foes || [])]) e.heave = onDeck(V, e.x, e.y) ? liftOf(M0, relOf(V, e.x, e.y)) : 0;
  const geo = H => { const [Sc] = H.S(cx, cy), [Se] = H.S(V.x + V.w, cy); return [Sc, Math.max(1, Se - Sc)]; };
  const at = (A, g, H) => { const [x, y] = H.S(V.x, V.y), [Sc, Sh] = geo(H), X = Math.round(x + A.ox), Y = Math.round(y + A.oy); sliced(g, A.cv, X, Y, 0, A.cv.width, Sc, Sh, M0); };
  const stage = [
    {x: cx, y: cy, dk: (V.x + V.y - .6) - (cx + cy), draw: (g, x, y, now, H) => at(far, g, H)},
    {x: cx, y: cy, dk: (V.x + V.w + V.y + V.h + .4) - (cx + cy), draw: (g, x, y, now, H) => { at(near, g, H);
      // the water against the near side, where the water is: a band of the river's colour over the hull's foot, its foam line
      // at the waterline (the hull rides up and down behind it)
      const S = H.S, P = nearLine(V).map(([u, v]) => S(u + .02, v + .06)), dip = HEAVE.max + 1;
      g.fillStyle = WATER + '.62)'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(Math.round(x), Math.round(y) - dip) : g.moveTo(Math.round(x), Math.round(y) - dip));
      for (let i = P.length - 1; i >= 0; i--){ const [x, y] = P[i]; g.lineTo(Math.round(x), Math.round(y) + 1); } g.closePath(); g.fill();
      g.strokeStyle = FOAM + '.7)'; g.lineWidth = 1; g.setLineDash([4, 2, 2, 3]); g.lineDashOffset = -T(now)*5; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(Math.round(x) + .5, Math.round(y) - dip + .5) : g.moveTo(Math.round(x) + .5, Math.round(y) - dip + .5)); g.stroke(); g.setLineDash([]); }}];
  if (V.quay != null){ const gx = V.quay, gy = Math.floor(V.y + V.h/2), dL = liftOf(M0, relOf(V, gx + 1.4, gy));      // the gangway's rail ropes, the quay to the deck (the deck's end riding with it)
    stage.push({x: gx + .5, y: gy, dk: .9, draw: (g, x, y, now, H) => { const S = H.S; g.strokeStyle = ROPE; g.lineWidth = 1;
      for (const v of [gy - 1, gy + 1]){ const [ax, ay] = S(gx - .4, v), [bx, by] = S(gx + 1.4, v); g.beginPath(); g.moveTo(Math.round(ax), Math.round(ay) - 9); g.quadraticCurveTo((ax + bx)/2, (ay + by)/2 - 6 - dL/2, Math.round(bx), Math.round(by) - 8 - dL); g.stroke(); } }}); }
  const stageGround = [(g, now, H) => { const S = H.S, t = T(now), [Sc, Sh] = geo(H);
    // the deck's own planks (and the shadows baked on them) lifted with it: the painted deck taken up from the ground just
    // drawn, the water put back under where it lay, then laid down again strip by strip at its lift
    if (M0.h || M0.a){ const [x0, y0, x1, y1] = V.deck, C = [S(x0, y0), S(x1, y0), S(x1, y1), S(x0, y1)], bx = Math.floor(Math.min(...C.map(p => p[0]))) - 1, by = Math.floor(Math.min(...C.map(p => p[1]))) - 1,
        bw = Math.ceil(Math.max(...C.map(p => p[0]))) + 1 - bx, bh = Math.ceil(Math.max(...C.map(p => p[1]))) + 1 - by;
      let cv = PREV.get(V); if (!cv){ cv = document.createElement('canvas'); PREV.set(V, cv); } if (cv.width !== bw || cv.height !== bh){ cv.width = bw; cv.height = bh; }
      const c = cv.getContext('2d'); c.clearRect(0, 0, bw, bh); c.save(); c.beginPath(); C.forEach(([x, y], i) => i ? c.lineTo(x - bx, y - by) : c.moveTo(x - bx, y - by)); c.closePath(); c.clip(); c.drawImage(g.canvas, bx, by, bw, bh, 0, 0, bw, bh); c.restore();
      g.save(); g.beginPath(); C.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = sea(d) ? '#24435c' : '#2f5650'; g.fill(); g.restore();
      sliced(g, cv, bx, by, 0, bw, Sc, Sh, M0); }
    for (const A of [far, near]) if (A.sh){ const [x, y] = S(V.x, V.y), X = Math.round(x + A.sh.ox), Y = Math.round(y + A.sh.oy); g.drawImage(A.sh.cv, X, Y); }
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
  // the things that stand on the deck (the mast and its rigging, the deckhouse, the cargo, the ship's boat): lifted with it
  const heaveAt = (x, y) => onDeck(V, x, y) ? liftOf(M0, relOf(V, x, y)) : 0;
  return {stage, stageGround, heaveAt};
}
const sea = d => d.afloat === 'sea';
