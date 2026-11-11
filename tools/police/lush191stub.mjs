// A stand-in canvas for Node (iq-m5-193): every 2D context call is a no-op, image data comes back blank at its size, so
// the realm map's World can be laid out and its chunks baked without a browser (what is placed where; nothing drawn).
const noop = () => {};
function ctx2d(c){
  return new Proxy({canvas: c}, {
    get(t, p){ if (p in t) return t[p];
      if (p === 'getImageData' || p === 'createImageData') return (a, b, w, h) => { const W = Math.max(1, Math.ceil((w ?? a) || 1)), H = Math.max(1, Math.ceil((h ?? b) || 1)); return {width: W, height: H, data: new Uint8ClampedArray(W*H*4)}; };
      if (p === 'measureText') return () => ({width: 1});
      if (p === 'createLinearGradient' || p === 'createRadialGradient' || p === 'createPattern') return () => ({addColorStop: noop});
      return noop; },
    set(t, p, v){ t[p] = v; return true; } });
}
export function stubCanvas(){
  if (globalThis.document) return () => {};
  globalThis.document = {createElement: () => { const c = {width: 1, height: 1}, g = ctx2d(c); c.getContext = () => g; return c; }};
  const hadImage = 'Image' in globalThis; if (!hadImage) globalThis.Image = class { set src(v){ this._src = v; } get src(){ return this._src; } };
  return () => { delete globalThis.document; if (!hadImage) delete globalThis.Image; };
}
