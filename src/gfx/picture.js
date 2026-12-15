/* a finished painting kept as a picture with no drawing context of its own (iq-m5-409 memory): a model's painting and
   its shadow are only ever drawn from once painted, yet each kept as a canvas held a 2D context, its state and its font
   on the heap, some 3 KB apiece; the long watch kept some 8,000 of them. The pixels go through one shared offscreen
   canvas into an ImageBitmap, drawn the same way by drawImage. Where the browser has no OffscreenCanvas with
   transferToImageBitmap (or it fails once), a canvas as before. PICTURE.on off: canvases as before (tools) */
export const PICTURE = globalThis.__IQ_PICTURE = {on: true, broken: false, bitmaps: 0, canvases: 0};
let OC = null, OQ = null;
export function picture(im){
  const w = im.width, h = im.height;
  if (PICTURE.on && !PICTURE.broken && typeof OffscreenCanvas !== 'undefined' && OffscreenCanvas.prototype.transferToImageBitmap){
    try { if (!OC){ OC = new OffscreenCanvas(w, h); OQ = OC.getContext('2d'); } else { OC.width = w; OC.height = h; }      // (drawlint: the one offscreen canvas, made once and kept)
      OQ.putImageData(im, 0, 0); const b = OC.transferToImageBitmap(); PICTURE.bitmaps++; return b; }
    catch (e){ PICTURE.broken = true; } }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').putImageData(im, 0, 0); PICTURE.canvases++; return cv; }      // (drawlint: a painting made once and kept by its cache, as before)
/* pixels packed 0xAABBGGRR, w x h, as a picture */
export function pixPicture(px, w, h){
  if (typeof ImageData === 'undefined'){ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const q = cv.getContext('2d'), im = q.createImageData(w, h); new Uint32Array(im.data.buffer).set(px); q.putImageData(im, 0, 0); PICTURE.canvases++; return cv; }      // (drawlint: a painting made once and kept, where there is no ImageData: the tools' stand-in page)
  const im = new ImageData(w, h); new Uint32Array(im.data.buffer).set(px); return picture(im); }
