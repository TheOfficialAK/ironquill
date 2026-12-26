// The pictures iOS shows while the app opens (429; before it a dawn hall drawn once on 3 Nov, tools/startshots.cjs
// --launch): the start page's own first frame, the night sky and the gold title with nothing else, drawn by the page's
// own code (view/startpage.js) in Node on tools/realmshot.mjs's canvas, no browser needed. iOS keeps an opaque strip of its
// own at the top (index.html's status bar style), and the page begins under it, so the frame is laid that far down on the
// strip's colour. Laid for the battery saver, the setting a phone starts on.
// Usage: node tools/openshots.mjs     writes icons/open-<w>x<h>.png and prints index.html's links
//        node tools/openshots.mjs --check     says any picture or link that is no longer the page's own first frame
//        (tools/police/startcold401.mjs)
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
import { installCanvas, png } from './realmshot.mjs';
export const DEVICES = [[402, 874, 3, 62], [440, 956, 3, 62], [393, 852, 3, 59], [430, 932, 3, 59], [390, 844, 3, 47], [428, 926, 3, 47], [375, 812, 3, 44], [414, 896, 2, 48], [375, 667, 2, 20]];      // points, scale, iOS's strip
export const linkOf = ([w, h, d]) => `<link rel="apple-touch-startup-image" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)" href="icons/open-${w*d}x${h*d}.png">`;
let C = null, SP = null, UI = null;
/* the page's screen on a device, as src/boot.js lays it; frame(prep) draws one frame and gives its canvas */
export async function stage([w, h, dpr0, strip, foot]){      // (foot: the home indicator's inset in points, where a page has another: tools/startwords.mjs)
  if (!C){ C = globalThis.document && globalThis.__OPEN_CANVAS || (globalThis.__OPEN_CANVAS = installCanvas()); globalThis.ImageData = globalThis.ImageData || class { constructor(data, width, height){ Object.assign(this, {data, width, height}); } };
    SP = await import('../src/view/startpage.js'); UI = await import('../src/view/uiengine.js'); }
  const {TOP_FADE, TOP_GAP} = await import('../src/view/topfade.js'), dpr = Math.min(dpr0, 2), W = w*dpr, H = (h - strip)*dpr, us = UI.uiScaleFor(SP.uiScaleOf(w*dpr0), w*dpr0, {settings: {text: 0}}, dpr0)*dpr/dpr0;
  const mk = (a, b) => { const c = new C(); c.width = a; c.height = b; return c; }, cv = mk(W, H), ui = mk(Math.ceil(W/us), Math.ceil(H/us)), dev = {W, H, us, dpr}, safeTop = Math.max(Math.ceil(8*dpr/us), TOP_FADE + TOP_GAP);
  return {W, H, us, dpr, dpr0, cv, ui, C, SP, frame(dt = 0, now = 0){ SP.START.last = -1; SP.drawStart(cv.getContext('2d'), ui.getContext('2d'), dev, safeTop, Math.ceil((foot ?? (w > 380 || h > 700 ? 34 : 0))*dpr/us), dt, now); return cv; }}; }
/* the whole screen in its own pixels: the strip, then the page scaled up as the phone does it */
export function screenOf(S, [w, h, d, strip]){ const W = w*d, H = h*d, out = new Uint8ClampedArray(W*H*4), src = S.cv.data, q = S.dpr/d;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4, v = y - strip*d; out[i + 3] = 255;
    if (v < 0){ out[i] = 7; out[i + 1] = 6; out[i + 2] = 10; continue; } const s = (Math.floor((v + .5)*q)*S.W + Math.floor((x + .5)*q))*4; out[i] = src[s]; out[i + 1] = src[s + 1]; out[i + 2] = src[s + 2]; }
  return {W, H, d: out}; }
export async function opening(D){ const S = await stage(D); S.SP.START.sc = null; S.SP.openStart('cold', null); S.frame(); const r = screenOf(S, D); S.SP.START.on = false; return r; }
const pixels = f => { const b = fs.readFileSync(f), W = b.readUInt32BE(16), H = b.readUInt32BE(20), z = []; for (let i = 8; i < b.length;){ const n = b.readUInt32BE(i); if (b.toString('latin1', i + 4, i + 8) === 'IDAT') z.push(b.subarray(i + 8, i + 8 + n)); i += n + 12; } return {W, H, raw: zlib.inflateSync(Buffer.concat(z))}; };      // (as png() writes them: RGBA, no filter)
if (import.meta.url === `file://${process.argv[1]}`){ const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), DIR = path.join(ROOT, 'icons'), CHECK = process.argv[2] === '--check', page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (!CHECK) for (const f of fs.readdirSync(DIR)) if (/^open-\d+x\d+\.png$/.test(f)) fs.unlinkSync(path.join(DIR, f));
  for (const D of DEVICES){ const {W, H, d} = await opening(D), nm = `open-${W}x${H}.png`, f = path.join(DIR, nm);
    if (!CHECK){ fs.writeFileSync(f, png(W, H, d)); console.log(linkOf(D)); continue; }
    if (!page.includes(linkOf(D))) console.log(`${nm} is not linked from index.html`);
    if (!fs.existsSync(f)){ console.log(`${nm} is missing`); continue; }
    const P = pixels(f); let n = P.W === W && P.H === H ? 0 : -1; if (!n) for (let y = 0; y < H; y++) if (Buffer.compare(P.raw.subarray(y*(W*4 + 1) + 1, (y + 1)*(W*4 + 1)), Buffer.from(d.buffer, y*W*4, W*4))) n++;
    if (n) console.log(`${nm} is not the page's first frame (${n < 0 ? 'its size' : n + ' rows'} differ)`); } }
