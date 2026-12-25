// What is on the screen is never let go for room (433; the guild hall's short stutters on the user's iPhone).
// Every store that counts pixels (gfx/lru.js PixelLru, the ground's pieces, the buildings) kept only what had been asked for
// this very moment, or nothing at all: once a view held more than the store did, each new picture pushed out one that was
// still to be drawn this frame, which was painted again and pushed out the next. Here each store is given a view a third past
// its room, drawn over and over with a new picture coming in each frame: nothing in view may be made twice, and what has left
// the view must still go. With it, the falling rain laid in strips straight on the chip (view/weather.js dropRuns): the very
// pixels, each once, in the same order and colours, and far fewer strips than pixels.
import { F } from './lib.mjs';
const ERR = (t, at) => F('error', 'stores', t, at);

/* a view of `n` pictures of `px` each drawn for `frames` frames, one passing picture more each frame: [pictures made again, passing ones still held] */
export function play(store, clock, n, px, frames){ let again = 0, t = clock.t + 1000; const seen = new Set();
  for (let f = 0; f < frames; f++){ clock.t = t += .033;
    for (let i = 0; i < n; i++){ const k = 'view' + i; if (!store.get(k)){ if (seen.has(k)) again++; seen.add(k); store.set(k, px); } if (i === n >> 1) store.set('pass' + f, px); } }
  let held = 0; for (let f = 0; f < frames; f++) if (store.has('pass' + f)) held++; return [again, held]; }

export async function data(){ const out = [], { PixelLru, LRU_CLOCK } = await import('../../src/gfx/lru.js'), G = await import('../../src/view/ground.js'), BA = await import('../../src/view/buildart.js'), was = LRU_CLOCK.t;
  const room = 9*1000, n = 12, L = new PixelLru('test 433', room, v => v.px), cv0 = G.GROUND.cvPx, g0 = [...G.CANVAS.map.keys()], bpx = Math.ceil(BA.paintedStats().budget/9);
  const S = {'gfx/lru.js PixelLru': [{get: k => L.get(k), has: k => L.has(k), set: (k, px) => L.set(k, {px})}, 1000],
    'view/ground.js': [{get: k => G.CANVAS.get('t433' + k), has: k => G.CANVAS.map.has('t433' + k), set: (k, px) => G.CANVAS.set('t433' + k, {}, px)}, 1000],
    'view/buildart.js keep': [{get: k => BA.isPainted('t433' + k) && BA.painted('t433' + k, null), has: k => BA.isPainted('t433' + k), set: (k, px) => BA.keep('t433' + k, {px})}, bpx]};
  try { G.GROUND.cvPx = room;
    for (const [at, [st, px]] of Object.entries(S)){ const [again, held] = play(st, LRU_CLOCK, n, px, 20);
      if (again) out.push(ERR(`A view a third past its store's room had ${again} of its pictures made again over 20 frames: what is on the screen was let go for room.`, 'src/' + at));
      if (held > 3) out.push(ERR(`${held} of 20 pictures that had passed out of view were still held past the store's room: nothing is ever let go.`, 'src/' + at)); } }
  finally { G.GROUND.cvPx = cv0; for (const k of [...G.CANVAS.map.keys()]) if (!g0.includes(k)){ const e = G.CANVAS.map.get(k); G.CANVAS.map.delete(k); G.CANVAS.px -= e._px; } LRU_CLOCK.t = 1e9; BA.trimPainted(1); LRU_CLOCK.t = was; L.clear(); }
  out.push(...await strips()); if (!out.length) out.push(F('info', 'stores', 'Every picture store keeps the whole of a view past its room and lets the rest go; the rain laid in strips is the same rain.', 'tools/police/stores433.mjs')); return out; }

/* the rain: a seeded downpour of slanting streaks and splashes, its pixels against its strips */
async function strips(){ const { dropRuns } = await import('../../src/view/weather.js'), W = 120, H = 90, P = []; let s = 7; const r = () => (s = s*16807 % 2147483647)/2147483647;
  for (let i = 0; i < 300; i++){ const x = r()*(W + 10) - 5, y = r()*(H + 10) - 5, sl = r()*.5, L = 2 + Math.floor(r()*5), a = i % 3 ? .63 : +(r()*.5).toFixed(3); if (i % 7 === 0) P.push([Math.round(x) - 1, Math.round(y), 196, 214, 240, a], [Math.round(x) + 1, Math.round(y), 196, 214, 240, a]); else for (let j = 0; j < L; j++) P.push([Math.round(x - j*sl), Math.round(y - j), 180, 200, 236, a]); }
  const A = new Map(), B = new Map(), add = (M, x, y, ...c) => { const k = x + ',' + y; M.set(k, (M.get(k) || '') + c.join(' ') + ';'); }; let n = 0, px = 0; const R = dropRuns(W, H, (x, y, w, h, ...c) => { n++; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) add(B, x + i, y + j, ...c); });
  for (const p of P){ const [x, y, ...c] = p; if (x >= 0 && y >= 0 && x < W && y < H && c[3] > 0){ add(A, x, y, ...c); px++; } R.put(...p); } R.end();
  const out = []; if (A.size !== B.size || [...A].some(([k, v]) => B.get(k) !== v)) out.push(ERR('The rain laid in strips is not the rain laid a pixel at a time: a pixel missing, doubled, out of its turn or in another colour.', 'src/view/weather.js dropRuns'));
  if (n > px*.75) out.push(ERR(`The rain took ${n} strips for ${px} pixels: streaks are no longer joined.`, 'src/view/weather.js dropRuns')); return out; }

/* the canary: a store that spares only what was asked for this very moment, as they were, must be caught making its view again */
export function canary(){ const clock = {t: 0}, M = new Map(), px0 = 1000; let px = 0;
  const old = {get: k => { const e = M.get(k); if (!e) return false; M.delete(k); M.set(k, e); e.t = clock.t; return true; }, has: k => M.has(k), set: (k, n) => { M.set(k, {n, t: clock.t}); px += n; for (const [k2, e] of M){ if (px <= 9*px0 || e.t === clock.t) break; M.delete(k2); px -= e.n; } }};
  return play(old, clock, 12, px0, 20)[0] > 20; }
