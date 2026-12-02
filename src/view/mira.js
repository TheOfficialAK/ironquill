/* Mira, Wren's hawk (the founders' moments, 1 Dec; her look from the user's own sheet, 2 Dec: the hand-drawn hawk "looks
   like an ugly bag"): three poses cut by tools/art/mira355.py from docs/art/beasts/mira_hawk.png onto atlas page 2,
   mira_up (wings raised), mira_down (wings down) and mira_stoop (talons forward), all facing right, mirrored to face left.
   She flies with the Company in a dungeon, a town or the Quarter: circling ahead as they walk, wheeling low and lazy over
   Wren when they stand, high in a fight and stooping on the foe the sim marks (event founder 'dive') or the one Wren pins
   ('saving'). View only: her flight is the view's own state, the sim knows only the moments. */
import { META } from '../gfx/atlas-meta.js';
import { pageImg } from '../gfx/draw.js';
export const MIRA_POSES = ['up', 'down', 'stoop'];
/* draw one pose with the body's middle at x, y (its own pixels, no lit copy: a cast shadow beside a bird in the air is wrong);
   s a scale (the realm map's small hawk) */
export function drawPose(g, pose, flip, x, y, s){ const m = META['mira_' + pose]; if (!m) return false; const [sx, sy, w, h, ax, ay] = m; s = s || 1;
  const X = Math.round(x - (flip ? w - 1 - ax : ax)*s), Y = Math.round(y - ay*s), W = Math.max(1, Math.round(w*s)), H = Math.max(1, Math.round(h*s));
  if (flip){ g.save(); g.translate(X + W, Y); g.scale(-1, 1); g.drawImage(pageImg(m), sx, sy, w, h, 0, 0, W, H); g.restore(); }
  else g.drawImage(pageImg(m), sx, sy, w, h, X, Y, W, H); return true; }

/* her flight, the view's own: per Wren, per run */
const STATE = new WeakMap();
/* the wingbeat: up and down by her own clock, quicker in a fight and on the climb back */
const idn = h => typeof (h && h.id) === 'number' ? h.id : String((h && h.id) || '').length*7;      /* (a town's walkers are keyed by a string, h_Wren)*/
const flap = (now, h, rate) => Math.floor((now + idn(h)*.13)*(rate || 2.6)*2) % 2 ? 'down' : 'up';
const lerp = (a, b, k) => a + (b - a)*k;
export function drawMira(g, run, h, x, y, now, S){
  const key = run.d || run;      /* (a town or the Quarter hands a new frame object each frame: kept by its map) */
  let M = STATE.get(h); if (!M || M.run !== key){ M = {run: key, x: 0, y: 0, z: 24, t0: now, last: now, still: 0, dive: null}; STATE.set(h, M); }
  const dt = Math.max(0, Math.min(.1, now - M.last)); M.last = now;
  const moving = M.hx != null && Math.hypot(h.x - M.hx, h.y - M.hy) > .004, fight = !!run.inFight, fc = h.facing || 1; M.hx = h.x; M.hy = h.y;      /* (by where she stands, never the screen: the camera moves) */
  if (moving) M.walkT = now; const walking = M.walkT != null && now - M.walkT < .4;
  M.still = walking || fight ? 0 : M.still + dt;
  for (const e of run.events || []) if (e.type === 'founder' && e.id === h.id && (e.m === 'dive' || e.m === 'saving') && e.fid != null && M.ev !== e){ M.ev = e; M.dive = {fid: e.fid, t: 0, fast: e.m === 'saving'}; }
  let tx, ty, tz, pose, flip;
  if (M.dive){ const D0 = M.dive, f = run.foes.find(o => o.id === D0.fid); D0.t += dt; const fall = D0.fast ? .35 : .55, back = .7;
    if (!f || D0.t > fall + back){ M.dive = null; }
    else { const [fx0, fy0] = S(f.x, f.y), fx = fx0 - x, fy = fy0 - y, k = Math.min(1, D0.t/fall);      /* (all of her flight kept relative to Wren on the screen: the camera moves) */
      if (D0.t <= fall){ tx = lerp(M.x, fx, k*k); ty = lerp(M.y, fy, k*k); tz = lerp(M.z, 22, k); pose = 'stoop'; flip = fx < M.x; M.x = tx; M.y = ty; M.z = tz; }
      else { const r = (D0.t - fall)/back; tx = lerp(fx, 0, r); ty = lerp(fy, 0, r); tz = lerp(22, 48, Math.sin(r*Math.PI/2)); pose = flap(now, h, 4); flip = fx > 0; M.x = tx; M.y = ty; M.z = tz; } } }
  if (!M.dive){
    const idle = M.still > 2.5, r = fight ? 26 : idle ? 14 : 20, a = now*(fight ? .9 : idle ? .7 : 1.2) + idn(h), ahead = fight || !walking ? 0 : 24*fc;      /* (standing: low lazy circles over Wren) */
    tx = ahead + Math.cos(a)*r; ty = Math.sin(a)*r*.45; tz = fight ? 52 : idle ? 34 : 40; flip = Math.sin(a) > 0; if (!fight && walking) flip = fc < 0;
    pose = flap(now, h, fight ? 3.4 : idle ? 2 : 2.6);
    const k = Math.min(1, dt*3); M.x = lerp(M.x, tx, k); M.y = lerp(M.y, ty, k); M.z = lerp(M.z, tz, k); }
  // her shadow on the ground (the scene's one shadow colour), fainter the higher she flies
  if (M.z > 20){ const a = Math.max(.06, .28 - M.z/300); g.fillStyle = `rgba(18,12,26,${a.toFixed(3)})`; g.beginPath(); g.ellipse(Math.round(x + M.x), Math.round(y + M.y), 5, 2, 0, 0, Math.PI*2); g.fill(); }
  drawPose(g, pose, flip, x + M.x, y + M.y - M.z); M.sx = x; M.sy = y; M.pose = pose;
  return M; }
/* where she is on screen (the cry of the Saving Shot is drawn there) */
export const miraAt = h => { const M = STATE.get(h); return M ? [M.sx + M.x, M.sy + M.y - M.z] : null; };
export const miraPose = h => { const M = STATE.get(h); return M ? M.pose : null; };      /* (the pose last drawn, for tools/shotsmira.cjs) */
/* on the realm map (view/realmmap.js), where people are a few pixels tall: Mira small, circling over the Company, her
   wings beating now and then, facing the way she flies */
export function drawMiraTiny(g, x, y, t){ const a = t*1.3, cx = x + Math.cos(a)*9, cy = y - 12 + Math.sin(a)*3, up = (t*.5 % 2) < 1 && Math.floor(t*6) % 2;
  g.fillStyle = 'rgba(18,12,26,.25)'; g.fillRect(Math.round(cx) - 1, Math.round(y + 2 + Math.sin(a)*3), 3, 1);
  drawPose(g, up ? 'up' : 'down', Math.sin(a) > 0, cx, cy, .45); }
