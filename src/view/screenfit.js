/* The screen's height for the canvas (iq-m5-107, iq-m5-113, iq-m5-123; the user, 3 Nov: "the black bar below is obvious
   and cuts off", the live site installed on an iPhone with CONTINUE cut in half by a black band at the foot).
   What was found: on iOS 26 an app on the home screen with the translucent status bar ('black-translucent') is given a
   web view that starts under the status bar but ends one status bar's height short of the screen's foot (WebKit bug
   301108: screen 874, window 811 on an iPhone 17 Pro). Nothing the page draws below the window's foot ever shows, so
   iq-m5-113's canvas at the screen's height (or 100lvh) only pushed the card and its button under that edge. Now:
     - index.html asks for an opaque status bar ('black'): iOS keeps its own strip at the top and the web view runs to the
       real foot of the screen (an app added before keeps the style it was added with until it is added again);
     - the canvas is the window's height, the part that is really drawn, so the card, the tab bar and every button sit
       whole above its foot on any install. */
export function fullHeight(){ const h = Math.round(window.innerHeight || document.documentElement.clientHeight || 0), sh = Math.round((typeof screen !== 'undefined' && screen.height) || 0);
  return sh && h > sh + 2 && narrow() ? sh : h; }      /* (iq-m5-293) never taller than the phone's screen */
/* the screen's width for the canvas (iq-m5-293, the user's photo of 16 Nov: on a cold launch after a while the start page
   showed for a second blown up, its title cut off at the right, then framed itself): an iPhone's web view can report the
   desktop layout width (980) before the page's viewport takes hold, so the first frame was laid out four phones wide.
   A width past the screen's own on a phone is taken as the screen's (or the document's, when that is narrower) */
export function fullWidth(){ const w = Math.round(window.innerWidth || document.documentElement.clientWidth || 0), sw = Math.round((typeof screen !== 'undefined' && screen.width) || 0);
  if (sw && w > sw + 2 && narrow()){ const dw = Math.round(document.documentElement.clientWidth || 0); return dw && dw <= sw + 2 ? dw : sw; }
  return w; }
/* a phone or tablet held in the hand (a touch screen no wider than a large tablet), where the screen's size is the truth */
function narrow(){ return typeof screen !== 'undefined' && screen.width > 0 && screen.width <= 1100 && ((typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) || ('ontouchstart' in window)); }
/* an app added with the old translucent bar on iOS 26: its window ends a status bar short of the screen */
export function shortWindow(){
  const app = navigator.standalone === true || (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches);
  return app && screen.height - window.innerHeight > 40 && Math.abs(screen.width - window.innerWidth) < 2; }
