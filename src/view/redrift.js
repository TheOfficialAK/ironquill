/* A RED RIFT'S LOOK (sim/redrift.js; Alastair, 15 Dec: "visually has to be seen it's different, basically like a epic
   dungeon ... bigger, harder with more monsters and bosses", and "it's supposed to be a surprise"). The floor keeps its
   own setting (its walls, its paving), and the rift shows over it, drawn after the light so it glows through the dark:
   - the air washed a deep red, breathing slowly, darker at the edges of the screen;
   - the floor split by the rift's fissures: crooked, branching cracks of red light, never a straight cut (his rule:
     no environmental piece straight cut), each pulsing at its own pace, with embers and ash lifting from them;
   - every foe the rift has swollen standing in a red haze, its lieutenants crowned with a slow ring of red light;
   - when the party first steps in, a red flash and a ripple out from them, as the rift shows itself.
   Nothing here is cut or dimmed for speed: the cracks of a floor are worked out once and kept, and each frame only
   lays what is in sight (lines, glows and a wash the GPU path draws itself, gfx/glbatch.js). */
import { glow } from '../gfx/draw.js';

const CRACKS = new WeakMap();      // a floor's fissures, worked out once
const h32 = (a, b, s) => { let x = (a*374761393 + b*668265263 + s*2246822519) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0)/4294967296; };

/* a floor's fissures: on about one floor cell in five, a crooked crack of a few bends, some with a branch; each a list
   of points in cells (fractions), its own pulse and its brightness */
function cracksOf(d, isFloor){
  let C = CRACKS.get(d); if (C) return C; C = [];
  for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++){ if (!isFloor(c, r) || h32(c, r, 11) > .2) continue;
    const pts = [], a0 = h32(c, r, 2)*Math.PI*2, n = 3 + Math.floor(h32(c, r, 3)*3); let x = c + .25 + h32(c, r, 4)*.5, y = r + .25 + h32(c, r, 5)*.5, a = a0;
    pts.push([x, y]);
    for (let i = 0; i < n; i++){ a += (h32(c, r, 20 + i) - .5)*1.6; const L = .22 + h32(c, r, 40 + i)*.28; x += Math.cos(a)*L; y += Math.sin(a)*L; pts.push([x, y]); }
    const br = h32(c, r, 7) < .45 ? (() => { const k = 1 + Math.floor(h32(c, r, 8)*(pts.length - 2)); let [bx, by] = pts[k], b = a0 + (h32(c, r, 9) < .5 ? 1 : -1)*(.9 + h32(c, r, 10)*.6); const q = [[bx, by]];
      for (let i = 0; i < 2; i++){ b += (h32(c, r, 60 + i) - .5)*1.2; bx += Math.cos(b)*.2; by += Math.sin(b)*.2; q.push([bx, by]); } return q; })() : null;
    C.push({c, r, pts, br, ph: h32(c, r, 12)*6.283, sp: .7 + h32(c, r, 13)*.9, w: .8 + h32(c, r, 14)*.9}); }
  CRACKS.set(d, C); return C;
}

/* the rift over the floor, after the light (view/world.js, emissive on top) */
export function drawRedRift(g, run, d, vis, isFloor, S, now, W, H){
  const red = run && run.red; if (!red || run.scene || run.raid || !d) return;
  const k = Math.max(0, Math.min(1, (red.k - 1.5)/.5));      // how hard this rift runs (1.5 to 2): the redder the harder
  const breathe = .5 + .5*Math.sin(now*.9);
  g.save();
  // the air: a deep red laid over all, breathing
  g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(${215 - 20*k},${120 - 30*k - 14*breathe},${112 - 30*k - 14*breathe},1)`; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(90,8,6,${.06 + .04*breathe})`; g.fillRect(0, 0, W, H);
  // the fissures: crooked red light in the floor, each pulsing, a white-hot core in the brightest
  const C = cracksOf(d, isFloor);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const q of C){ const i = q.r*d.W + q.c; if (!vis[i]) continue;
    const p = .55 + .45*Math.sin(now*q.sp + q.ph), P = q.pts.map(([x, y]) => S(x, y));
    const [mx, my] = P[Math.floor(P.length/2)]; glow(g, mx, my, 10 + 6*p, '255,40,20', .22 + .2*p);
    for (const [lw, col] of [[3.2*q.w, `rgba(170,10,6,${.35 + .25*p})`], [1.6*q.w, `rgba(255,60,30,${.55 + .35*p})`], [.7, `rgba(255,200,150,${.25 + .5*p*p})`]]){
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(P[0][0], P[0][1] + 8); for (let j = 1; j < P.length; j++) g.lineTo(P[j][0], P[j][1] + 8); g.stroke();
      if (q.br){ const B = q.br.map(([x, y]) => S(x, y)); g.lineWidth = lw*.7; g.beginPath(); g.moveTo(B[0][0], B[0][1] + 8); for (let j = 1; j < B.length; j++) g.lineTo(B[j][0], B[j][1] + 8); g.stroke(); } }
    // embers and ash lifting from the crack, each on its own slow climb and sway
    for (let e = 0; e < 3; e++){ const life = 2.4 + e*.7, t = ((now + q.ph*3 + e*1.37) % life)/life, [ex, ey] = P[(e + 1) % P.length];
      const x = ex + Math.sin(now*1.3 + e + q.ph)*4*t, y = ey + 8 - t*30, a = (1 - t)*(.5 + .4*p);
      g.fillStyle = e === 2 ? `rgba(60,30,30,${a*.7})` : `rgba(255,${110 + 60*(1 - t)},60,${a})`; g.fillRect(x - .7, y - .7, e === 2 ? 1.8 : 1.4, e === 2 ? 1.8 : 1.4); } }
  // the foes the rift has swollen: a red haze at their feet; its lieutenants and the master crowned with a slow ring
  for (const f of run.foes || []){ if (!f.alive || !f.red) continue; const ci = Math.floor(f.y)*d.W + Math.floor(f.x); if (!vis[ci]) continue;
    const [x, y] = S(f.x, f.y), big = f.boss || f.lt, p = .5 + .5*Math.sin(now*2.2 + f.x*1.7 + f.y);
    glow(g, x, y + 2, (big ? 16 : 9) + 3*p, '255,30,20', (big ? .4 : .22) + .12*p);
    if (big){ const R = 11 + 3*Math.sin(now*1.4 + f.x); g.strokeStyle = `rgba(255,70,40,${.45 + .3*p})`; g.lineWidth = 1.2; g.beginPath();
      for (let j = 0; j <= 18; j++){ const a = j/18*Math.PI*2 + now*.6, rr = R*(1 + .12*Math.sin(a*3 + now*2)); const px = x + Math.cos(a)*rr, py = y - 2 + Math.sin(a)*rr*.5; j ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } }
  // the edges of sight darker and redder: a ring of red closing in, breathing
  const vg = g.createRadialGradient(W/2, H/2, Math.min(W, H)*.32, W/2, H/2, Math.max(W, H)*.72);
  vg.addColorStop(0, 'rgba(120,0,0,0)'); vg.addColorStop(1, `rgba(${110 + 30*k},4,4,${.28 + .1*breathe})`);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = vg; g.fillRect(0, 0, W, H);
  // the moment it shows itself: a red flash and a ripple out from the party, the first seconds in
  const age = run.floorIdx === 0 ? run.t - (run.floorStart || 0) : 99;
  if (age < 3.2){ const hs = (run.heroes || []).filter(h => h.alive !== false); const [cx, cy] = hs.length ? S(hs.reduce((a, h) => a + h.x, 0)/hs.length, hs.reduce((a, h) => a + h.y, 0)/hs.length) : [W/2, H/2];
    g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(200,20,10,${.35*Math.max(0, 1 - age/1.2)})`; g.fillRect(0, 0, W, H);
    for (const off of [0, .5]){ const t = (age - off)/2.4; if (t < 0 || t > 1) continue; const R = 20 + t*Math.max(W, H)*.6; g.strokeStyle = `rgba(255,60,30,${.7*(1 - t)})`; g.lineWidth = 3*(1 - t) + .6;
      g.beginPath(); for (let j = 0; j <= 40; j++){ const a = j/40*Math.PI*2, rr = R*(1 + .05*Math.sin(a*7 + off*9)); const px = cx + Math.cos(a)*rr, py = cy + Math.sin(a)*rr*.5; j ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } }
  g.restore();
}

/* the dungeon card's line for a run in a rift (view/dungeoncard.js) */
export const redLine = run => run && run.red ? `Red Rift: ${Math.round((run.red.k - 1)*100)}% harder than its grade, try ${run.red.run} of ${run.red.tries}` : null;
