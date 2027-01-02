/* The screen kept awake, and the screensaver (iq-m5-203; the user, 11 Nov: "do not auto off screen, only after 30mins
   then darken entire screen and go to screensaver mode").
   - While the game is open the screen stays on (the Screen Wake Lock API, asked for again whenever the page comes back
     into view; nothing happens where a browser has no such thing).
   - After SAVER.idle seconds with no touch the whole screen eases dark into the screensaver: the Company where it is
     (main.js shows it, as the COMPANY tab does), dim and still, with the time and the place, drawn a few frames a second.
     The picture drifts a few pixels now and then, so nothing stands in one spot on the screen for long (no burn-in).
   - The game keeps running underneath at its own pace. Any touch wakes it, and that touch does nothing else: the screen
     comes back as it was left.
   - After SAVER.release seconds in the screensaver the wake lock is let go, so a phone left alone for hours dims and locks
     itself as it would anyway (the battery). Touching it before then keeps it on.
   View only: nothing here touches the guild. */
import { setQuality } from './quality.js';
export const SAVER = {idle: 1800, ease: 6, fps: 4, dim: .16, drift: 90, px: 6, release: 3600, wake: .35};

/* the player's settings, kept in the save (g.settings; the user, 11 Nov: "with ability to change settings"): the screensaver
   after 15 minutes, 30 minutes (the default), an hour or never; the phone let lock after an hour in it (the default) or never */
export const SAVER_AFTER = [[900, '15 MIN'], [1800, '30 MIN'], [3600, '1 HOUR'], [0, 'NEVER']];
export const PHONE_LOCK = [[3600, 'AFTER AN HOUR'], [0, 'NEVER']];
/* how smoothly the game is drawn (iq-m5-281, view/framepace.js): 30 frames a second, easier on the phone (the usual), or SMOOTH, up to 60 */
export const SMOOTH = [[0, 'STANDARD (30)'], [1, 'SMOOTH (60)']];
/* how much work goes into each frame's picture (iq-m5-287, view/quality.js): BATTERY SAVER (the usual) or FULL QUALITY, for when the phone is plugged in */
export const QUALITY_SET = [[0, 'BATTERY SAVER'], [1, 'FULL QUALITY']];
/* the frame meter (iq-m5-401, view/framemeter.js): off, the usual, or on */
export const METER_SET = [[0, 'OFF'], [1, 'ON']];
/* how near the camera sits in a town on a phone (iq-m5-404): WIDE (the usual, 0.8) or CLOSE, a little nearer (1x, and no
   further out): about a third fewer of the world's pixels to fill (a fifth quicker a frame in Highmoor, tools/townframe.cjs), for a phone that struggles there.
   CLOSE is the default (iq-m5-407: Highmoor on the user's phone at 7 frames a second; on the phone-speed probe the close view
   took its frame from 111 to 67 ms): a player who chose WIDE keeps it (a setting left unset is CLOSE, one set to 0 is WIDE) */
export const FILM_SET = [[1, 'ON'], [0, 'OFF']];      /* film moments (view/film.js) */
export const BIG_SET = [[1, 'SLOW AND CLOSE'], [0, 'OFF']];      /* big moments in a fight (view/bigmoment.js) */
export const TOWN_VIEW = [[0, 'WIDE'], [1, 'CLOSE (FASTER)']];
/* how many people walk a busy town's streets on a phone (iq-m5-406): ALL (the usual) or FEWER, the town's nameless passers-by
   and porters thinned (a third of the passers-by, half the porters kept; every named townsperson, keeper, hero, rival and
   event as before), for a phone that struggles in a busy town (view/citymap.js thinned) */
export const TOWN_CROWD = [[0, 'ALL'], [1, 'FEWER (FASTER)']];
/* a phone or tablet (a finger, not a mouse): only there is TOWN VIEW offered and applied */
export const isPhone = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
/* a volume as it was picked, else the one volume an older save kept for both (S.vol, before iq-m5-420), else MEDIUM */
const volSet = (v, old) => [v, old, 2].find(q => q === 1 || q === 2 || q === 3);
export function settingsOf(g){ const S = (g && g.settings) || {}; return {saver: S.saver != null ? S.saver : 1800, lock: S.lock != null ? S.lock : 3600, text: S.text === 2 ? 1 : [-1, 0, 1].includes(S.text) ? S.text : 0, smooth: S.smooth ? 1 : 0, full: S.full ? 1 : 0,
  music: S.music !== false && S.music !== 0, fx: S.fx !== false && S.fx !== 0, mvol: volSet(S.mvol, S.vol), fvol: volSet(S.fvol, S.vol), meter: S.meter ? 1 : 0, tclose: S.tclose == null || S.tclose ? 1 : 0, tcrowd: S.tcrowd ? 1 : 0, big: S.big == null || S.big ? 1 : 0, film: S.film == null || S.film ? 1 : 0}; }      // smooth: SMOOTH (60), drawn up to 60 frames a second always (iq-m5-281, view/framepace.js)      // text: the text size (iq-m5-265, view/uiengine.js TEXT_SIZE)
/* sound (iq-m5-283; audio/sound.js): MUSIC and EFFECTS on (the default) or off, each with its own volume (audio/engine.js VOLUME) */
export const SOUND_SWITCH = [[1, 'ON'], [0, 'OFF']];
export function setSetting(g, k, v){ g.settings = Object.assign({}, g.settings || {}, {[k]: v}); }
/* the settings applied each frame (main.js): never is for ever */
export function applySettings(g){ const S = settingsOf(g); SAVER.idle = S.saver || Infinity; SAVER.release = S.lock || Infinity; setQuality(S.full); }      // (full: FULL QUALITY, the battery saver off, iq-m5-287)
export const SV = globalThis.__IQ_SAVER = {last: 0, a: 0, on: false, lock: null, want: true, released: false, drift: [0, 0], driftAt: 0, frameAt: 0, swallow: false, wokeAt: 0, test: false, off: false};

/* the wake lock: asked for when the game opens, whenever the page is shown again, on every touch while it is not held
   and every few seconds from saverTick (iq-m5-297, the user: "please do not allow phone screen to dim, follow the
   screensaver settings": an iPhone's home-screen app often refuses the first ask, made before any touch, and drops the
   lock on its own, so it is asked again until it holds); where the Wake Lock API is missing or keeps refusing, a muted
   inline video of a still canvas plays, which keeps the screen on in older iOS */
export async function keepAwake(){
  SV.want = true; SV.released = false; SV.askAt = performance.now();
  try { if (SV.lock && !SV.lock.released) return; if (typeof document === 'undefined' || document.hidden) return;
    if (!('wakeLock' in navigator)){ videoAwake(true); return; }
    SV.lock = await navigator.wakeLock.request('screen'); videoAwake(false);
    SV.lock.addEventListener && SV.lock.addEventListener('release', () => { SV.lock = null; }); } catch (e) { SV.lock = null; SV.fails = (SV.fails || 0) + 1; if (SV.fails >= 2) videoAwake(true); }
}
/* the fallback: a 2x2 canvas streamed into a muted, inline, looping video kept on the page (never seen) */
function videoAwake(on){ try {
  if (!on){ if (SV.vid && !SV.vid.paused) SV.vid.pause(); return; }
  if (!SV.vid){ const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 2, 2);
    if (!c.captureStream) return; const v = document.createElement('video'); v.muted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.playsInline = true; v.loop = true;
    v.srcObject = c.captureStream(1); v.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0.01;pointer-events:none;z-index:-1';
    document.body.appendChild(v); SV.vid = v; SV.vcv = x; }
  if (SV.vid.paused){ const r = SV.vid.play(); if (r && r.catch) r.catch(() => {}); } } catch (e) {} }
export function letSleep(){ SV.released = true; try { if (SV.lock) SV.lock.release(); } catch (e) {} SV.lock = null; videoAwake(false); }
export function initSaver(now){ SV.last = now; keepAwake();
  document.addEventListener('visibilitychange', () => { if (!document.hidden){ SV.last = performance.now(); if (SV.on) wake(performance.now()); keepAwake(); } }); }

/* off for automated browsers (the tools run for long stretches untouched), unless a tool turns it on to test it */
const auto = () => !SV.test && (SV.off || (typeof navigator !== 'undefined' && navigator.webdriver));

/* a touch: true when it was swallowed to wake the screen (the caller then does nothing else with it until it lifts) */
export function touched(now){ const was = SV.a > .02 || SV.on; SV.last = now; if (SV.released || !SV.lock || (SV.vid && SV.vid.paused && SV.fails >= 2)) keepAwake();      /* (asked again on a touch while not held, iq-m5-297) */
  if (was){ wake(now); SV.swallow = true; return true; } return false; }
function wake(now){ SV.on = false; SV.a = 0; SV.wokeAt = now; SV.onWake && SV.onWake(); }

/* once a frame, before anything else: how dark the screen is (0 to 1), and whether this frame is to be skipped (the
   screensaver draws SAVER.fps frames a second; the time between is carried by the next frame's step, so the game's pace
   is the same) */
export function saverTick(now, live){
  if (auto() || !live){ SV.last = Math.max(SV.last, now - 1000*SAVER.idle*.5); if (SV.on || SV.a) wake(now); return false; }
  const idle = (now - SV.last)/1000;
  if (!SV.released && !SV.lock && now - (SV.askAt || 0) > 5000) keepAwake();      /* (still not held: asked again every few seconds, iq-m5-297) */
  if (!SV.on && idle >= SAVER.idle){ SV.on = true; SV.onStart && SV.onStart(); }
  if (SV.on){ SV.a = Math.min(1, (idle - SAVER.idle)/SAVER.ease);
    if (idle >= SAVER.idle + SAVER.release && !SV.released) letSleep();
    if (now - SV.driftAt > SAVER.drift*1000){ SV.driftAt = now; const r = (now/1000*2654435761 >>> 0) % 997; SV.drift = [((r % 13) - 6)/6*SAVER.px, ((((r/13) | 0) % 13) - 6)/6*SAVER.px].map(Math.round); }
    if (SV.a >= 1){ if (now - SV.frameAt < 1000/SAVER.fps - 4) return true; SV.frameAt = now; } }
  return false;
}
/* how the frame is laid on the screen while it eases dark: the world's offset (the drift), whether the interface shows */
export const saverShift = () => SV.on ? SV.drift : [0, 0];
export const saverUi = () => !(SV.on && SV.a >= 1);
/* the dark laid over the frame, then the time and the place in the middle of the screen, drifting with the picture */
export function drawSaver(ctx, W, H, us, text, words){
  if (!SV.on || SV.a <= 0) return; const a = SV.a;
  ctx.fillStyle = `rgba(4,3,6,${(a*(1 - SAVER.dim)).toFixed(3)})`; ctx.fillRect(0, 0, W, H);
  if (a < .5) return; ctx.save(); ctx.globalAlpha = Math.min(1, (a - .5)*2)*.55; ctx.imageSmoothingEnabled = false;
  const u = Math.max(1, Math.round(us)), [dx, dy] = SV.drift, room = Math.floor(W/u) - 24;
  const c = drawSaver.c || (drawSaver.c = document.createElement('canvas')), g = c.getContext('2d');
  // the time at twice the size, the place under it at the size of the game's own words, wrapped to the screen
  const put = (lines, col, k, y) => { const bw = Math.max(1, ...lines.map(l => text.width(l))) + 4; c.width = bw; c.height = lines.length*10 + 2; g.clearRect(0, 0, c.width, c.height);
    lines.forEach((l, i) => text.draw(g, l, bw/2, 1 + i*10, col, 'center')); ctx.drawImage(c, Math.round(W/2 - bw*k/2 + dx*u), Math.round(y + dy*u), bw*k, c.height*k); return c.height*k; };
  let y = H*.42; y += put([words.time], '#e8e2f2', u*2, y) + 4*u; if (words.where) put(text.wrap(words.where, room), '#a39cba', u, y);
  ctx.restore(); }
