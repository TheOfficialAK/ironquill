/* FRAME METER (iq-m5-401; the user, 11 Dec: the phone grows warm while playing; a meter to see on his own phone what each
   frame costs, before and after the work that draws less). Off by default; ON in SETTINGS. While on, a small plate at
   the top left, in a row of its own above the header, shows the frames drawn in the last second, the time the game spent on each (its own work, not the
   phone's GPU), and how many drawing calls a frame made, and under it the frame guard's last two notes (view/frameguard.js,
   iq-m5-405: a scene over its budget, the layer that made it so and what was shed), so a screenshot names the culprit.
   Since iq-m5-421 (the user, 22 Dec: "Add it to 421") two more lines under the plate say where the time goes, average ms a frame:
   the parts of a frame (SIM the game's rules, DRAW the scene, UI the interface, END closing the chip's frame, SHOW laying it on the
   screen, REST the rest; WAIT until the next frame, the phone's own drawing and the pace; and, inside DRAW and UI, CHIP handing the
   drawing over and UP copying pictures up; since 422 COPIES how many a frame, READ the pixels of the canvases read for them, TOP the
   dearest copy of the last second by its canvas's size and its time), then DRAW by the guard's layers, the dearest first (SCENE: moving the people before it).
   The counting is the frame guard's (always on: a counter in one wrapper on the canvas's calls). View only. */
import { COUNT, guardWrap, guardLines } from './frameguard.js';
/* the meter's own rows at the top of the interface (main.js layout lays every screen this many units lower while it is on,
   start-screen-401): the plate and the four lines of times (iq-m5-421, 422), 12 units each, a unit clear below them */
export const METER_ROW = 62;
export const FM = globalThis.__IQ_FM = {on: false, c0: 0, t0: 0, at: [], ms: [], n: [], shown: null};
/* at the start of a frame that will be drawn */
export function meterStart(on){ FM.on = COUNT.tm = !!on; if (!FM.on){ FM.split = null; FM.at.length = FM.ms.length = FM.n.length = 0; return; } guardWrap(); FM.t0 = performance.now(); FM.c0 = COUNT.n; }
/* words laid in rows no wider than w, never cut */
function rows(words, sep, w, text){ const R = []; for (const t of words){ const l = R.length ? R[R.length - 1] + sep + t : null; if (l && text.width(l) <= w) R[R.length - 1] = l; else R.push(t); } return R; }
/* where the time goes (iq-m5-421): the parts of a frame over its last frames (TIMES, below), the layers since the last look (the guard's marks) */
function splitTimes(frames){ const S = TIMES.S[TIMES.scene] || {}, m = k => { const R = S[k], n = R ? Math.min(R.n, TIMES.ring, Math.max(4, frames)) : 0; let s = 0; for (let i = 1; i <= n; i++) s += R.a[(R.i - i + TIMES.ring) % TIMES.ring]; return n ? s/n : 0; };
  const P = [['SIM', m('sim')], ['DRAW', m('draw')], ['UI', m('ui')], ['END', m('gpu')], ['SHOW', m('present')], ['REST', m('warm') + m('beat') + m('trim')], ['WAIT', Math.max(0, m('interval') - m('frame'))], ['CHIP', m('chip')], ['UP', m('upload')]];
  const n = Math.max(1, FM.frames || 0), L = Object.keys(COUNT.ms).filter(k => k !== 'interface').map(k => [k === TIMES.scene ? 'SCENE' : k.toUpperCase(), COUNT.ms[k]/n]).filter(p => p[1] >= .5).sort((a, b) => b[1] - a[1]); COUNT.ms = Object.create(null); FM.frames = 0;
  /* the copies up (422): how many a frame, the canvases read for them in millions of pixels, and the dearest one of the last second */
  const say = ([k, v]) => k + ' ' + Math.round(v), a = P.map(say), U = FM.top; FM.top = null; if (m('copies') >= .5){ a.push(`COPIES ${Math.round(m('copies'))}`, `READ ${m('read').toFixed(1)}M`); if (U) a.push(`TOP ${U[1]} ${U[0].toFixed(1)}`); }
  return {t: performance.now(), a, b: L.map(say)}; }
/* after the frame's drawing, before it is laid on the screen: its numbers kept, and the plate drawn on the interface */
export function meterEnd(g, x, y, text){ if (!FM.on) return; const now = performance.now(); FM.at.push(now); FM.ms.push(now - FM.t0); FM.n.push(COUNT.n - FM.c0);
  while (FM.at.length && now - FM.at[0] > 1000){ FM.at.shift(); FM.ms.shift(); FM.n.shift(); }
  const k = FM.at.length, avg = A => A.reduce((s, v) => s + v, 0)/Math.max(1, A.length);
  if (!FM.shown || now - FM.shown.t > 500) FM.shown = {t: now, line: `FPS ${k}   WORK ${avg(FM.ms).toFixed(1)} MS   DRAWS ${Math.round(avg(FM.n))}${globalThis.__IQ_GL && globalThis.__IQ_GL.on && globalThis.__IQ_GL.last ? `   GPU ${globalThis.__IQ_GL.last.batches}` : ''}`};
  const w = text.width(FM.shown.line) + 8; g.fillStyle = 'rgba(8,9,11,.72)'; g.fillRect(x, y, w, 12); text.draw(g, FM.shown.line, x + 4, y + 2, '#f2e6c8');
  const W = g.canvas.width - x - 10; FM.frames = (FM.frames || 0) + 1; if (!FM.split || now - FM.split.t > 1000) FM.split = splitTimes(k);
  let yy = y + 12; const line = (t, back, col) => { g.fillStyle = back; g.fillRect(x, yy, text.width(t) + 8, 12); text.draw(g, t, x + 4, yy + 2, col); yy += 12; };
  for (const t of rows(FM.split.a, ' ', W, text).concat(rows(FM.split.b, ' ', W, text)).slice(0, 4)) line(t, 'rgba(8,9,11,.72)', '#cfe0ee');
  /* the guard's last notes under them, whole, the newest first and the one before if it fits (they sit over the header while the meter is on: it is a tool) */
  yy = y + METER_ROW - 1; let left = 3; for (const n of guardLines(2).reverse()){ const R = rows(n.split(' '), ' ', W, text); if (R.length > left) break; left -= R.length; for (const t of R) line(t, 'rgba(40,8,8,.78)', '#ffd2a8'); } }
/* FRAME TIMES (412, the outside audit's item 7: the frame guard counts calls and canvases, so one long upload, burst of
   the sim or storage write passed it unseen). Always on, in memory only, nothing written anywhere: for each scene the
   frame guard names (main.js gk) the last TIMES.ring samples of each part of a drawn frame (sim, draw, ui, gpu, warm,
   present, beat, trim, and the whole frame's work), the GPU's copies up to the chip (upload, gfx/glbatch.js), the time
   between drawn frames (interval, under 2 s: a longer gap is the app put away, not a stall) and the rate wanted then (want), the Ashfall War's build (war) and every write of a
   save to local storage (save, as long as the write took: the save's own JSON is made before it); with every part's
   count of samples over 50 and 100 ms kept whole. The checks' probes read globalThis.__IQ_FM.times.stats(): for each
   scene and part {n, p50, p95, p99, max, over50, over100}; reset() starts again. No interface of its own. */
export const TIMES = FM.times = {ring: 240, scene: 'none', t0: 0, lap: 0, lastAt: 0, want: 0, wants: Object.create(null), changes: 0, S: Object.create(null), stats: () => timeStats(), reset: () => { TIMES.S = Object.create(null); TIMES.changes = 0; TIMES.wants = Object.create(null); }};
const pnow = () => typeof performance !== 'undefined' ? performance.now() : Date.now();
/* one sample of part k (ms) in the scene now */
export function tnote(k, ms){ if (!(ms >= 0)) return; const sc = TIMES.S[TIMES.scene] || (TIMES.S[TIMES.scene] = Object.create(null));
  let R = sc[k]; if (!R) R = sc[k] = {a: new Float32Array(TIMES.ring), i: 0, n: 0, over50: 0, over100: 0, max: 0};
  R.a[R.i] = ms; R.i = (R.i + 1) % TIMES.ring; R.n++; if (ms > 50) R.over50++; if (ms > 100) R.over100++; if (ms > R.max) R.max = ms; }
/* the scene this frame is (main.js, with the frame guard's mark) */
export function tscene(k){ TIMES.scene = k || 'none'; }
/* a drawn frame begins: the time since the last one kept, the rate wanted then (view/framepace.js); null, a frame not timed */
export function tframeStart(now){ const T = TIMES; if (now == null){ T.t0 = 0; return; } const t = pnow(), P = globalThis.__IQ_PACE, want = P ? P.want : 0;      // (null: a frame not timed, the start page's unseen first frame)
  if (T.lastAt && now - T.lastAt < 2000) tnote('interval', now - T.lastAt); T.lastAt = now; T.t0 = T.lap = t;
  if (want !== T.want){ if (T.want) T.changes++; T.want = want; } T.wants[want] = (T.wants[want] || 0) + 1; }
/* the part of the frame since the last lap */
export function tlap(k){ const T = TIMES; if (!T.t0) return; const t = pnow(); tnote(k, t - T.lap); T.lap = t; }
/* the frame's end: its whole work, and what the chip spent copying pictures up */
export function tframeEnd(){ const T = TIMES; if (!T.t0) return; tnote('frame', pnow() - T.t0); T.t0 = 0;
  const G = globalThis.__IQ_GL; if (G && G.on && G.last && G.last.upMs != null){ tnote('upload', G.last.upMs); if (FM.on){ const L = G.last; tnote('chip', L.chMs || 0); tnote('copies', L.uploads); tnote('read', (L.upSrc || 0)/1e6); if (L.upTop > (FM.top ? FM.top[0] : 0)) FM.top = [L.upTop, L.upWhat]; } } }
const pct = (A, n, q) => { const L = Array.from(A.subarray(0, Math.min(n, A.length))).sort((a, b) => a - b); return L.length ? Math.round(L[Math.min(L.length - 1, Math.floor(q*L.length))]*10)/10 : 0; };
export function timeStats(){ const out = {}; for (const [sc, P] of Object.entries(TIMES.S)){ const o = out[sc] = {};
    for (const [k, R] of Object.entries(P)) o[k] = {n: R.n, p50: pct(R.a, R.n, .5), p95: pct(R.a, R.n, .95), p99: pct(R.a, R.n, .99), max: Math.round(R.max*10)/10, over50: R.over50, over100: R.over100}; }
  return {scenes: out, wants: Object.assign({}, TIMES.wants), wantChanges: TIMES.changes}; }
/* every save written to local storage timed (its own keys only), whatever wrote it: the write itself, as it was */
try { const St = globalThis.Storage, S = typeof St === 'function' && St.prototype, set = S && S.setItem;
  if (set && !set.__iqTimed){ const timed = function(k, v){ const t = pnow(); try { return set.call(this, k, v); } finally { if (typeof k === 'string' && k.startsWith('ironquill.')) tnote('save', pnow() - t); } };
    timed.__iqTimed = true; S.setItem = timed; } } catch (e) {}
