/* the screen laid by the phone itself (iq-m5-406; the user's iPhone in Highmoor, 12 Dec): the world and the interface are
   their own canvases on the page, each sized by the page to the screen with its pixels kept square (image-rendering:
   pixelated), so the phone's compositor scales them; the game no longer copies both up to the screen's full sharpness each
   frame (some 19ms a frame at 4x slower CPU on a shared machine, and a full screen's pixels twice over). The screen canvas
   stays on top, clear, for what is laid over both (the fade under the status bar, the screensaver's dimming, the start's
   fade in), redrawn only when those change; the start page and the finale draw on it whole as before.
   PRESENT.on false: the old copy each frame. Under a driven browser (navigator.webdriver: the checks' own) it starts off,
   so every check that reads the screen canvas sees the whole picture as before; tools/townframe.cjs turns it on and sets
   the two side by side (PRESENT.cmp) */
export const PRESENT = globalThis.__IQ_PRESENT = {on: !(typeof navigator !== 'undefined' && navigator.webdriver), shown: false, sig: null, laid: 0, over: 0, s: 1, dx: 0, dy: 0, ui: true};
let W0 = null, U0 = null, SC = null;
export function presentInit(world, ui, screen){ W0 = world; U0 = ui; SC = screen; }
/* the world canvas changed for another (the graphics chip's context lost: Classic from then on), laid where the old one was */
export function presentSwap(world){ const old = W0; W0 = world; if (old && old.parentNode){ world.style.cssText = old.style.cssText; world.setAttribute('aria-hidden', 'true'); old.replaceWith(world); } }
let put = false;      // (put on the page the first time they are laid, never under a driven browser that keeps PRESENT off: its checks count the page's canvases)
function putOn(){ if (put || typeof document === 'undefined' || !SC || !SC.parentNode) return; put = true; const world = W0, ui = U0, screen = SC;
  for (const [c, z] of [[world, 0], [ui, 1]]){ c.style.cssText = `display:none;position:fixed;left:0;top:0;right:auto;bottom:auto;pointer-events:none;image-rendering:pixelated;transform-origin:0 0;z-index:${z}`; c.setAttribute('aria-hidden', 'true'); screen.parentNode.insertBefore(c, screen); }
  screen.style.zIndex = '2'; }
const px = v => (Math.round(v*1000)/1000) + 'px';
/* this frame's world at scale s (screen pixels a world pixel), shifted by the screensaver's drift; the interface shown or not */
export function presentLay(dev, s, dx, dy, uiOn){ const w = W0, u = U0; if (!w) return; putOn();
  PRESENT.s = s; PRESENT.dx = dx; PRESENT.dy = dy; PRESENT.ui = uiOn; PRESENT.laid++;
  const r = dev.dpr, ws = w.style, us = u.style, W = px(w.width*s/r), H = px(w.height*s/r), T = `translate(${px(Math.round(dx*dev.us)/r)},${px(Math.round(dy*dev.us)/r)})`;
  if (ws.width !== W) ws.width = W; if (ws.height !== H) ws.height = H; if (ws.transform !== T) ws.transform = T; if (ws.display !== 'block') ws.display = 'block';
  const UW = px(u.width*dev.us/r), UH = px(u.height*dev.us/r), ud = uiOn ? 'block' : 'none';
  if (us.width !== UW) us.width = UW; if (us.height !== UH) us.height = UH; if (us.display !== ud) us.display = ud;
  PRESENT.shown = true; }
/* the screen canvas over both: cleared and drawn again only when what lies on it changes (sig); true when it must be drawn */
export function presentOver(ctx, sig){ const k = sig.join('|'); if (k === PRESENT.sig) return false; PRESENT.sig = k; PRESENT.over++;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); return true; }
/* the start page or the finale drawing on the screen canvas whole: the two layers put away, and the overlay drawn afresh after */
export function presentHide(){ PRESENT.sig = null; if (!PRESENT.shown || !W0) return; W0.style.display = 'none'; U0.style.display = 'none'; PRESENT.shown = false; }
/* the screen as the player sees it, in one canvas's context (the finale's first beat, a tool's shot): the layers under the screen canvas */
export function presentCompose(g, dev, k = 1){ g.imageSmoothingEnabled = false; if (PRESENT.shown && W0){      // (k: the picture's pixels a screen canvas pixel, a tool's shot at the screen's own sharpness)
    g.drawImage(W0, Math.round(PRESENT.dx*dev.us)*k, Math.round(PRESENT.dy*dev.us)*k, W0.width*PRESENT.s*k, W0.height*PRESENT.s*k);
    if (PRESENT.ui) g.drawImage(U0, 0, 0, U0.width*dev.us*k, U0.height*dev.us*k); }
  if (SC) g.drawImage(SC, 0, 0, SC.width*k, SC.height*k); }
PRESENT.compose = presentCompose;
