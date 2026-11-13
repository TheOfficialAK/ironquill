/* Easier on the phone (iq-m5-281; the user, 13 Nov: the phone heats up). How often main.js draws a frame:
   - FPS.cap (30) frames a second by default; the sim's fixed step and the clocks keep real time however many frames are
     drawn (main.js carries the time between drawn frames into the next one's step).
   - A finger on the glass (a drag, a pinch, a tap held) draws up to FPS.touch (60), and the frame after any input is
     drawn at once, early or not, so a tap is never waited on.
   - SMOOTH (60) on SETTINGS (g.settings.smooth, off by default) draws up to 60 always.
   - Nothing on screen moving (the game paused, or a sheet over the whole scene, with no sheet, card, note, scroll or
     camera still easing and nothing alive drawn in it: a portrait's blink, a glowing card, a shop's candle) draws a few
     frames a second (FPS.quiet), waking at once on any input or change. When unsure it keeps to FPS.cap.
   The screensaver keeps its own few frames a second (view/saver.js), the start page its own (view/startpage.js), and time
   away's cover and a town's first opening (its dark cover while it is built and painted) are never held back. Tools that count every frame lift the cap (FPS.lift: `?fps=free`, or
   globalThis.__IQ_FPS = {lift: true}); an automated browser (the checks) has it lifted unless it asks for it with `?fps=cap`
   (tools/fps281.cjs does); never the player. View only. */
export const FPS = {cap: 30, smooth: 60, touch: 60, quiet: 5, slack: .85, held: .35, lift: false};
export const PACE_NOW = globalThis.__IQ_PACE = {drawn: 0, skipped: 0, last: 0, want: 30, quiet: false, input: 0, pointers: 0, pend: false, live: 0, sig: '', liftQuery: false};
try { const q = typeof location !== 'undefined' ? location.search : '', bot = typeof navigator !== 'undefined' && !!navigator.webdriver;
  if (/[?&]fps=free\b/.test(q) || (bot && !/[?&]fps=cap\b/.test(q))) PACE_NOW.liftQuery = true; } catch (e) {}      /* (an automated browser, the checks, draws every frame as before unless it asks for the cap with ?fps=cap: as the screensaver, view/saver.js) */
const lifted = () => FPS.lift || PACE_NOW.liftQuery || !!(globalThis.__IQ_FPS && globalThis.__IQ_FPS.lift);

/* something alive drawn this frame (a portrait breathing, a card's glow, a candle in a shop): the next frame is no quiet one */
export function liveDraw(){ PACE_NOW.live++; }
/* any input: the next frame is drawn at once, and while a finger is down up to FPS.touch */
export function poke(down){ PACE_NOW.input = typeof performance !== 'undefined' ? performance.now() : Date.now(); PACE_NOW.pend = true; if (down === 1) PACE_NOW.pointers++; else if (down === -1) PACE_NOW.pointers = Math.max(0, PACE_NOW.pointers - 1); else if (down === 0) PACE_NOW.pointers = 0; }
/* listened to once (main.js): every pointer, touch, key and wheel on the window, passive and never stopping the event */
export function watchInput(w){
  if (!w || !w.addEventListener) return; const o = {capture: true, passive: true};
  w.addEventListener('pointerdown', () => poke(1), o); w.addEventListener('pointerup', () => poke(-1), o); w.addEventListener('pointercancel', () => poke(-1), o);
  w.addEventListener('pointermove', () => { if (PACE_NOW.pointers) poke(); }, o); w.addEventListener('touchstart', () => poke(), o); w.addEventListener('touchmove', () => poke(), o);
  w.addEventListener('touchend', e => { if (!e.touches || !e.touches.length) poke(0); else poke(); }, o); w.addEventListener('wheel', () => poke(), o); w.addEventListener('keydown', () => poke(), o);
  w.addEventListener('blur', () => poke(0), o);
}
/* the frames a second wanted now: smooth is the player's SMOOTH; quiet is main.js's reading of the frame before */
export function wantFps(smooth, now){
  const P = PACE_NOW, touching = P.pointers > 0 || now - P.input < FPS.held*1000;
  if (smooth) return FPS.smooth; if (touching) return FPS.touch; if (P.quiet) return FPS.quiet; return FPS.cap;
}
/* should this animation frame be drawn? (main.js frame, before anything else: a skipped frame does nothing at all, and
   the time it would have taken is carried into the next drawn one by main.js's own clock) */
export function drawNow(now, smooth){
  const P = PACE_NOW; if (lifted()){ P.want = 0; P.drawn++; P.last = now; return true; }
  if (P.pend){ P.pend = false; P.drawn++; P.last = now; P.want = wantFps(smooth, now); return true; }      // the frame after an input, early or not
  const want = P.want = wantFps(smooth, now), gap = 1000/want;
  if (now - P.last < gap*FPS.slack){ P.skipped++; return false; }
  P.drawn++; P.last = now; return true;
}
/* after a drawn frame (main.js): is the screen quiet? Only when nothing can be seen to move; any change of what is shown
   (the scene, the sheet, its tab or page, the cameras, the zoom) wakes it for the next */
export function settle(o){
  const P = PACE_NOW, sig = o.sig || '', changed = sig !== P.sig; P.sig = sig;
  P.quiet = !!(o.still && !o.busy && !changed && !P.live && !P.pointers); P.live = 0; return P.quiet;
}
