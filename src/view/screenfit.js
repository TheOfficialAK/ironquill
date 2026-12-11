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
/* (title-centre, 11 Dec, the user, 11 Dec: on a cold launch of the installed app the title IRONQUILL and A GUILD THAT RUNS ITSELF sat
   off-centre, past the screen's right edge, until the game took over a moment later). On a cold launch iOS can show the
   page zoomed out for a moment: window.innerWidth and innerHeight are then the zoomed-out view's, about half as big again
   as the screen, while the page's own width (documentElement.clientWidth) is the screen's. The canvas was sized from
   innerWidth, so it ran past the right edge and the title, centred on it, sat right of the screen's middle. The canvas is
   now sized at the page's own width, and the window's height brought to the same scale; src/boot.js and main.js also
   measure again each frame while the start page shows, so a size that settles without a resize event is followed at once */
export function zoomOut(){ const lw = document.documentElement.clientWidth, iw = window.innerWidth; return lw > 0 && iw > 0 && Math.abs(lw/iw - 1) > .01 ? lw/iw : 1; }
export function fullWidth(){ return Math.round(document.documentElement.clientWidth || window.innerWidth || 0); }
export function fullHeight(){ return Math.round((window.innerHeight || document.documentElement.clientHeight || 0)*zoomOut()); }
/* the size the canvas follows, as one key: it changes when the screen's size, the zoom or the sharpness does */
export const screenKey = () => fullWidth() + 'x' + fullHeight() + '@' + (window.devicePixelRatio || 1);
/* an app added with the old translucent bar on iOS 26: its window ends a status bar short of the screen */
export function shortWindow(){
  const app = navigator.standalone === true || (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches);
  return app && screen.height - window.innerHeight > 40 && Math.abs(screen.width - window.innerWidth) < 2; }
