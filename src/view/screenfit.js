/* The whole screen, top to foot (iq-m5-107, iq-m5-113; the user, 3 Nov: "and also the black bar below"). An installed
   app on an iPhone can report its window short of the screen (a home indicator's height, or the status bar's), which
   left the page's black showing under the tab bar. The canvas takes the largest of: the window's height, the document's,
   for an installed app the large viewport (100lvh, measured by the #lvh probe in index.html; an installed app has no
   browser bars, so it is the screen), and for one on an iPhone held upright the screen's own height (viewport-fit=cover).
   In a browser tab only the window counts, so nothing is drawn under the browser's own bars. */
export function fullHeight(){
  const ios = navigator.standalone === true, app = ios || (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches);
  const lvh = app ? (document.getElementById('lvh') || {getBoundingClientRect: () => ({height: 0})}).getBoundingClientRect().height : 0;
  return Math.round(Math.max(window.innerHeight, document.documentElement.clientHeight || 0, lvh, ios && Math.abs(screen.width - window.innerWidth) < 2 ? screen.height : 0));
}
