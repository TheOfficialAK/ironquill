// Every small line of the start page read against what is behind it (441; the user, 27 Dec, of A GUILD THAT RUNS ITSELF on
// blue hills and a tower's roof: "not legible"): each page the owner painted and the ones the game draws, the opening night
// sky, and the fades between them, drawn by the page's own code in Node (tools/openshots.mjs stage) at the iPhone 16 Pro's
// size, in the installed app and with Safari's bars. A line is read a few pixels at a time, a letter or so: how its colour
// stands against the pixels touching it. Nothing is read from the colours in the source, so any line put there later is held.
// Usage: node tools/startwords.mjs [--was]            prints a JSON line a reading under its floor, and one of the least seen
//                                                     (--was: the lines without their dark edge, the canary)
//        node tools/startwords.mjs --shots <dir> [page,page] [gate|load|ready]     the pages as the phone shows them, app and Safari
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
import { stage, screenOf } from './openshots.mjs'; import { png } from './realmshot.mjs';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
/* the iPhone 16 Pro: [points, scale, iOS's strip above the page, the home indicator's inset] */
export const SHAPES = {app: [402, 874, 3, 62, 34], safari: [402, 654, 3, 0, 0]};
export const FLOOR = 4.5, LARGE = 3;      // the contrast small words want against what touches them, and the doubled letters (WCAG AA)
const WAS = process.argv.includes('--was');
/* a painted page's picture: 8-bit colours by a table */
function picture(file){ const b = fs.readFileSync(file), idat = []; let w = 0, h = 0, pal = null, tr = Buffer.alloc(0);
  for (let p = 8; p < b.length;){ const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); p += n + 12;
    if (t === 'IHDR'){ w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[9] !== 3 || d[12]) throw new Error(file + ': not an 8-bit colour table'); } else if (t === 'PLTE') pal = d; else if (t === 'tRNS') tr = d; else if (t === 'IDAT') idat.push(d); }
  const raw = zlib.inflateSync(Buffer.concat(idat)), out = new Uint8ClampedArray(w*h*4); let up = new Uint8Array(w);
  for (let y = 0; y < h; y++){ const f = raw[y*(w + 1)], cur = new Uint8Array(w);
    for (let x = 0; x < w; x++){ const a = x ? cur[x - 1] : 0, u = up[x], c = x ? up[x - 1] : 0, q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c);
      cur[x] = raw[y*(w + 1) + 1 + x] + (f === 1 ? a : f === 2 ? u : f === 3 ? (a + u) >> 1 : f === 4 ? pa <= pb && pa <= pc ? a : pb <= pc ? u : c : 0);
      const i = (y*w + x)*4, k = cur[x]; out[i] = pal[k*3]; out[i + 1] = pal[k*3 + 1]; out[i + 2] = pal[k*3 + 2]; out[i + 3] = k < tr.length ? tr[k] : 255; }
    up = cur; }
  return {width: w, height: h, data: out}; }
const INFO = {v: 1, name: 'Godhand', rank: 'C', day: 140, stage: 2, cols: ['#1e2a5a', '#e8b04a'], design: {div: 'plain', em: 'quill'}, company: [['paladin', 'Brann'], ['ranger', 'Wren'], ['mage', 'Odrin'], ['berserker', 'Brynja']].map(([cls, name]) => ({cls, name})), where: 'The Company is at the hall.', fresh: false, tower: true};
/* a page's scene, and what the card says: signing in, loading, or ready with two saves */
async function scene(S, id){ const {MAKERS, SCENE_KINDS} = await import('../src/view/startscenes.js'), info = Object.assign({}, INFO, {at: Date.now() - 5*3600e3}), src = SCENE_KINDS[id].src, mk = (w, h) => { const c = new S.C(); c.width = w; c.height = h; return c; };
  let kept = null; if (src){ const im = picture(path.join(ROOT, src)), L = {}; ['sky', 'land', 'bits'].forEach((n, i) => { if (i*144 >= im.width) return; L[n] = mk(144, 320); L[n].getContext('2d').drawImage(im, -i*144, 0); }); kept = {L, data: {}}; }
  const sc = MAKERS[id](info, kept); sc.key = id; sc.live = sc.live.bind(sc); sc.canv = sc.layers.map(L => L.live ? mk(144, 320) : null); return sc; }
export const PAGES = async () => Object.keys((await import('../src/view/startscenes.js')).SCENE_KINDS);
const CARDS = ['gate', 'load', 'ready'];
function lay(S, {sc = null, prev = null, cross = 0, card = 'ready'}){ const T = S.SP.START;
  S.SP.openStart('cold', null); Object.assign(T, {info: Object.assign({}, INFO, {at: Date.now() - 5*3600e3}), test: true, sc, prev, cross, t: 6, cardIn: 1, pend: null, next: null, still: false, ask: null,
    gate: card === 'gate' ? {on: true, mode: 'signin', error: 'The sign-in did not finish.'} : null, saves: card === 'ready' ? {cur: null, other: {info: null, name: 'Godhand', rank: 'E', day: 40, at: Date.now() - 86400e3}} : null});
  for (const s of S.SP.STEPS) T.p[s.id] = card === 'load' ? .3 : 1; }
const lin = v => (v /= 255) <= .04045 ? v/12.92 : ((v + .055)/1.055)**2.4, lum = (d, i) => .2126*lin(d[i]) + .7152*lin(d[i + 1]) + .0722*lin(d[i + 2]);
/* the frame's lines, each a few pixels at a time: [line, x, how it stands against what touches its letters there] */
function readings(S, texts){ const D = S.cv.data, W = S.W, H = S.H, U = S.ui.data, uw = S.ui.width, uh = S.ui.height, out = [];
  const at = (x, y) => (Math.min(H - 1, Math.floor((y + .5)*S.us))*W + Math.min(W - 1, Math.floor((x + .5)*S.us)))*4;
  for (const T of texts){ if (T.h > 10 && S.SP.START.hits.some(h => T.x >= h.x && T.y >= h.y && T.x + T.w <= h.x + h.w && T.y + T.h <= h.y + h.h)) continue;      // (a gold button's own words, on its own gold)
    if (T.cv !== S.ui || T.alpha < 1 || !T.str.trim() || !/^#[0-9a-f]{6}$/.test(T.col)) continue; const c = [1, 3, 5].map(k => parseInt(T.col.slice(k, k + 2), 16));
    const face = (x, y) => { if (x < T.x || y < T.y || x >= T.x + T.w || y >= T.y + T.h || x < 0 || y < 0 || x >= uw || y >= uh) return false; const i = (y*uw + x)*4; return U[i] === c[0] && U[i + 1] === c[1] && U[i + 2] === c[2] && U[i + 3] === 255; };
    for (let x0 = T.x; x0 < T.x + T.w; x0 += 6){ const R = []; for (let y = T.y; y < T.y + T.h; y++) for (let x = x0; x < x0 + 6; x++){ if (!face(x, y)) continue; const a = lum(D, at(x, y));
        for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!face(x + i, y + j)){ const b = lum(D, at(x + i, y + j)); R.push((Math.max(a, b) + .05)/(Math.min(a, b) + .05)); } }
      if (R.length > 7){ R.sort((p, q) => p - q); out.push([T.str, x0, R[Math.floor(R.length/4)], T.h > 10 ? LARGE : FLOOR]); } } }      // (the quarter of its edge that is hardest to see)
  return out; }
function frame(S, o){ const A = globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; lay(S, o); S.frame(0, 0); return A.texts; }
export async function measure(ids){ ids = ids || await PAGES(); const low = new Map(), note = (where, L) => { for (const [s, x, v, floor] of L){ const k = where + '|' + s, q = low.get(k); if (!q || v < q.v) low.set(k, {where, line: s, x, v: +v.toFixed(2), floor}); } };
  for (const [nm, D] of Object.entries(SHAPES)){ const S = await stage(D); let last = null; if (WAS) globalThis.__IQ_BIGS.rim = false;
    note(`${nm}: the opening night sky`, readings(S, frame(S, {card: 'load'})));
    for (const id of ids){ const sc = await scene(S, id); for (const card of nm === 'app' ? CARDS : CARDS.slice(0, 1)) note(`${nm}: ${id}, ${card}`, readings(S, frame(S, {sc, card})));
      if (nm === 'app') for (const q of [.3, .6, .85]) note(`${nm}: ${id} out of the night`, readings(S, frame(S, {sc, prev: 'sky', cross: q, card: 'load'})).filter(r => /^A GUILD/.test(r[0])));
      if (last && nm === 'app') note(`${nm}: ${last.key} into ${id}`, readings(S, frame(S, {sc, prev: last, cross: .5, card: 'load'})).filter(r => /^A GUILD/.test(r[0]))); last = sc; } }
  return [...low.values()].sort((a, b) => a.v - b.v); }
if (import.meta.url === `file://${process.argv[1]}`){ const i = process.argv.indexOf('--shots');
  if (i < 0){ const L = await measure(WAS ? ['hall1winter'] : null); for (const q of L.filter(q => q.v < q.floor)) console.log(JSON.stringify(q)); console.log(JSON.stringify({done: L.length, least: L[0]})); }
  else { const dir = process.argv[i + 1], ids = process.argv[i + 2] ? process.argv[i + 2].split(',') : await PAGES(); fs.mkdirSync(dir, {recursive: true});
    for (const [nm, D] of Object.entries(SHAPES)){ const S = await stage(D); for (const id of ids){ frame(S, {sc: await scene(S, id), card: process.argv[i + 3] || 'gate'}); const r = screenOf(S, D); fs.writeFileSync(path.join(dir, `${nm}-${id}.png`), png(r.W, r.H, r.d)); } } } }
