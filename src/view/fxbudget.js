/* Never a white-out (iq-m5-116; the others110 helper found a bright orange or white wash over a whole screen in a heavy
   fight). Every skill's and foe's full-screen flash and every additive glow of the effects draws on one budget a frame:
   the flashes together at most FXB.flashCap (a fraction of white over the screen), the glows together at most
   FXB.glowShare of the screen's area at full strength; past it each further one is drawn the weaker, so however many
   casts land at once the screen never washes out. world.js opens the frame (fxFrame); view/spells.js and view/skillfx.js
   draw from it. tools/washout116.cjs holds it: a frame whose mean brightness jumps past its threshold in a fight fails */
export const FXB = {flashCap: .08, glowShare: .3, used: 0, glow: 0, cap: 0, frames: 0, clipped: 0, damp: 1, base: null, every: 8, quiet: 64, jump: 26};      /* (quiet: the frames between readings outside a fight, iq-m5-338c) */
export function fxFrame(W, H){ FXB.used = 0; FXB.glow = 0; FXB.cap = FXB.glowShare*W*H*FXB.damp; FXB.frames++; }
/* a flash's alpha, within what is left of the frame's */
export function takeFlash(a){ if (!(a > 0)) return 0; const k = Math.max(0, Math.min(a, FXB.flashCap*FXB.damp - FXB.used)); if (k < a) FXB.clipped++; FXB.used += k; return k; }
/* a radial glow's alpha (r its radius in pixels), within what is left of the frame's light */
export function takeGlow(r, a){ if (!(a > 0) || !(r > 0) || !FXB.cap) return a; const e = Math.PI*r*r*a*.33, left = FXB.cap - FXB.glow; if (left <= 0){ FXB.clipped++; return 0; }
  const k = e > left ? a*left/e : a; if (k < a) FXB.clipped++; FXB.glow += Math.PI*r*r*k*.33; return k; }
/* the governor (iq-m5-122): whatever adds light that this budget does not see (a new family's move, an aura, a zone, a
   happening's fire), a fight's frame is measured every FXB.every frames (the screen shrunk to 16 by 16 and read back,
   cheap: read point by point, never the whole screen smoothed down, which cost a dungeon's frame several milliseconds,
   iq-m5-338c; outside a fight every FXB.quiet frames): its mean brightness against the floor's own quiet level; past FXB.jump the budget is damped (to .3 at most),
   and eased back as the frames calm. View only */
let PROBE = null;
export function fxGovern(g, fighting){
  if (typeof document === 'undefined' || !g || !g.canvas) return; const n = FXB.frames;
  if (!fighting){ if (n % FXB.quiet) return; } else if (n % FXB.every) return;
  if (!PROBE){ PROBE = document.createElement('canvas'); PROBE.width = PROBE.height = 16; }
  const q = PROBE.getContext('2d', {willReadFrequently: true}); let m = 0;
  try { q.clearRect(0, 0, 16, 16); q.imageSmoothingEnabled = false; q.drawImage(g.canvas, 0, 0, 16, 16); const d = q.getImageData(0, 0, 16, 16).data; for (let i = 0; i < d.length; i += 4) m += .3*d[i] + .59*d[i + 1] + .11*d[i + 2]; m /= 256; } catch (e){ return; }
  if (!fighting){ FXB.base = FXB.base == null ? m : FXB.base*.8 + m*.2; FXB.damp = Math.min(1, FXB.damp + .1); return; }
  const over = FXB.base == null ? 0 : m - FXB.base; FXB.last = over;
  if (over > FXB.jump){ FXB.damp = Math.max(.3, FXB.damp*.6); FXB.clipped++; } else if (over < FXB.jump*.5) FXB.damp = Math.min(1, FXB.damp + .05); }
/* the one shake budget (iq-m5-342, fights with weight): every small shake of the world (a grand cast's, view/stature.js;
   a master or lieutenant falling, view/world.js) asks here first: two pixels at most, and a new one only FXB.shakeGap
   seconds after the last began, so the screen never judders through a busy fight */
FXB.shakePx = 2; FXB.shakeGap = .5; FXB.shakeAt = -9; FXB.shakes = 0;
export function takeShake(now, px){ if (!(px > 0) || now - FXB.shakeAt < FXB.shakeGap && now >= FXB.shakeAt) return 0; FXB.shakeAt = now; FXB.shakes++; return Math.min(px, FXB.shakePx*FXB.damp + .5 | 0 || 1); }
/* many effects on one spot (iq-m5-434; the user's photo of a raid at the gate: a patch of plain white with the fighters lost in
   it): the budgets above weigh the whole screen, and a blow's arcs, rings and sparks never asked them, so twenty casts and blows
   within a pace added up to white whatever each was. Every effect weighs CROWD.cast for a skill or CROWD.blow for the rest where
   it stands and where it lands; counting from the newest, the first CROWD.whole of weight within CROWD.r cells are drawn as ever,
   and the older ones there share CROWD.rest between them, eased (f.crowdK) so nothing blinks; and while they share, their light
   is laid as 'screen' in place of 'lighter', which lightens what is there but never sums past white (one list with the rest on the
   chip: gfx/glbatch.js Chip.use). Nothing is left out or cut short:
   every effect keeps its shape, its sparks and its time, and one with room about it is untouched. View only */
export const CROWD = {r: 1.5, cast: 3, blow: 1, whole: 14, rest: 14, least: .6, ease: .2, flash: 2, flashLeast: .25,
  classic: {whole: 8, rest: 6, least: .33}};      // (Classic: its 'screen' weighs each colour on its own, so it still climbs towards white and shares sooner)
const own = {k: 1, g: null};
/* fx: the effects; at(f): the cells it stands on and lands on, [x, y, ...]; g: the picture they are drawn on. True when some share */
export function crowdOpen(fx, at, g){
  const C = g.chip ? CROWD : CROWD.classic, L = []; for (const f of fx) if (!(f.t < 0)){ const p = at(f); if (p) L.push([f, p, f.k === 'skillfx' ? CROWD.cast : CROWD.blow]); }
  const near = (a, b) => { for (let i = 0; i < a.length; i += 2) for (let j = 0; j < b.length; j += 2) if (Math.abs(a[i] - b[j]) < CROWD.r && Math.abs(a[i + 1] - b[j + 1]) < CROWD.r) return true; return false; };
  let any = false; for (let i = 0; i < L.length; i++){ const [f, p, w] = L[i]; let newer = w, all = w;
    for (let j = 0; j < L.length; j++) if (j !== i && near(p, L[j][1])){ all += L[j][2]; if (L[j][0].t < f.t || (L[j][0].t === f.t && j > i)) newer += L[j][2]; }
    const want = all <= C.whole + C.rest || newer <= C.whole ? 1 : Math.max(C.least, C.rest/(all - C.whole));
    f.crowdK = f.crowdK == null ? want : f.crowdK + (want - f.crowdK)*CROWD.ease; if (f.crowdK < .99) any = true; }
  if (!any) return false;
  const prop = n => { let P = Object.getPrototypeOf(g), D; while (P && !(D = Object.getOwnPropertyDescriptor(P, n))) P = Object.getPrototypeOf(P); return D && D.set ? D : null; }, A = prop('globalAlpha'), O = prop('globalCompositeOperation'); if (!A || !O) return false;
  own.g = g; own.k = 1; Object.defineProperty(g, 'globalAlpha', {configurable: true, get(){ return Math.min(1, A.get.call(this)/own.k); }, set(v){ A.set.call(this, v*own.k); }});
  Object.defineProperty(g, 'globalCompositeOperation', {configurable: true, get(){ return O.get.call(this); }, set(v){ O.set.call(this, v === 'lighter' ? 'screen' : v); }}); return true; }
export function crowdNext(f){ own.k = f.crowdK == null ? 1 : f.crowdK; own.g.globalAlpha = 1; }
export function crowdClose(){ const g = own.g; if (!g) return; delete g.globalAlpha; delete g.globalCompositeOperation; g.globalAlpha = 1; own.g = null; own.k = 1; }
/* a fighter struck flashes white a moment (view/world.js unitOver); in a heap at a gate a dozen are struck at once and stand over
   one another, and their white shapes joined into one plain patch with nobody to be told apart. One or two struck close together
   flash as ever; past CROWD.flash of them within CROWD.r cells they share that much white, so each still jumps and is still
   seen (never less than CROWD.flashLeast each). k: the share of its flash a struck fighter keeps */
let struckAt = null, struck = [];
export function flashK(run, e, now){
  if (struckAt !== now || struck.run !== run){ struckAt = now; struck = []; struck.run = run; for (const L of [run.heroes, run.foes]) for (const q of L || []) if (q.anim && q.anim.hit > 0) struck.push(q); }
  let n = 0; for (const q of struck) if (Math.abs(q.x - e.x) < CROWD.r && Math.abs(q.y - e.y) < CROWD.r) n++;
  return n <= CROWD.flash ? 1 : Math.max(CROWD.flashLeast, CROWD.flash/n); }
/* while the horn sounds and heads turn to it nobody stands white (29 Dec, his "whats the top left ghostly figures"): a flash
   under way runs out in a blink and none begins until the raiders are at it again */
export const HORN_QUIET = 2.6;
export const flashQuiet = run => { const r = run.siege || run, W = r.raid && r.raid.dawn, t = W && W.on ? r.t - W.on : -1; return t < 0 || t > HORN_QUIET + .3 ? 1 : t < .12 ? 1 - t/.12 : t < HORN_QUIET ? 0 : (t - HORN_QUIET)/.3; };
/* what a flash is painted in by how light it is (0 the darkest hall, 1 day): white, with some lamplight in it in the dark; in four
   steps, for a tint is kept by its colour */
const FLASH = ['rgb(226,204,170)', 'rgb(236,220,194)', 'rgb(246,238,224)', '#ffffff'];
export const flashCol = day => FLASH[day == null ? 3 : Math.round(Math.max(0, Math.min(1, day))*3)];
