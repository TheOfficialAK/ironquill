/* THE FRAME GUARD (iq-m5-405; the user, 12 Dec: "make it so the game constantly checks that this doesn't happen ever
   again", after FPS 15 and 9,401 drawing calls a frame in a dungeon fight on his iPhone 16 Pro). A light watch that is
   always on while the game is played:
   - every drawing call is counted (one wrapper on the canvas's calls, the counter the frame meter shows), each frame's
     calls are split by the layer that made them (the views mark where each layer starts: the ground, the floor's marks
     and lights, the shadows, the light, the pieces in depth order, the weather, the sky, the labels, the interface), and
     each canvas made is counted;
   - once a second the frame's median calls and the canvases made that second are held against the scene's budget
     (view/framebudget.js, the same the release check uses);
   - a scene over its budget three seconds running is noted in the hidden perf log (what scene, by how much, the layer
     that made most of the calls, or where the canvases were made) and the frame quietly sheds work, a step at a time:
     the sparks and motes of casts thinned and the rain, snow and ash thinned (1); the soft shadows and the moving lights'
     shaping cut back, and fewer ground pieces painted a frame (2); all of it at its least (3). Back under its budget by
     a good margin for fifteen seconds, it eases back a step. A new scene starts at the full picture.
   - the frame meter (SETTINGS) shows the last lines of the log under its plate, so a phone screenshot names the culprit.
   Its own cost: a counter in the wrapper, about ten marks a frame, and one look a second. The sim is never touched.
   Under ?dev=1 (the tools and the checks) it watches and logs but sheds nothing, so the checks measure the real cost;
   ?guard=1 lets it shed there too, and GUARD.act = 'always' (the release check's own test of the guard, tools/sceneframe.cjs). */
import { budgetOf } from './framebudget.js';

/* the counter (the frame meter reads it too, view/framemeter.js) */
export const COUNT = globalThis.__IQ_COUNT = {n: 0, cv: 0, cur: null, at: 0, parts: Object.create(null), cvBy: null, tm: false, tAt: 0, ms: Object.create(null)};      /* (tm: while the frame meter is on each layer is timed too, ms, view/framemeter.js) */
const CALLS = ['drawImage', 'fillRect', 'fill', 'stroke', 'fillText', 'putImageData', 'clearRect', 'strokeRect'];
/* a wrapper that keeps the call's own arity (drawImage's three, five and nine) without making an array a call */
const wrapOne = F => function(a, b, c, d, e, f, g, h, i){ COUNT.n++;
  switch (arguments.length){ case 0: return F.call(this); case 1: return F.call(this, a); case 2: return F.call(this, a, b); case 3: return F.call(this, a, b, c);
    case 4: return F.call(this, a, b, c, d); case 5: return F.call(this, a, b, c, d, e); case 6: return F.call(this, a, b, c, d, e, f);
    case 7: return F.call(this, a, b, c, d, e, f, g); case 8: return F.call(this, a, b, c, d, e, f, g, h); default: return F.apply(this, arguments); } };
let wrapped = false;
export function guardWrap(){ if (wrapped || typeof CanvasRenderingContext2D === 'undefined' || globalThis.__IQ_NOGUARD) return;      // (__IQ_NOGUARD: the tools, to measure the guard's own cost)
  wrapped = true; const P = CanvasRenderingContext2D.prototype;
  for (const k of CALLS){ const f = P[k]; if (typeof f === 'function') P[k] = wrapOne(f); }
  const Doc = globalThis.Document; if (Doc){ const ce = Doc.prototype.createElement;
    Doc.prototype.createElement = function(t, o){ if (t === 'canvas' || t === 'CANVAS'){ COUNT.cv++; if (COUNT.cvBy) cvWho(); } return ce.call(this, t, o); }; } }
/* where a canvas was made (only while the canvases are over budget: a stack a canvas is costly) */
function cvWho(){ const L = String(new Error().stack).split('\n'); let k = '?';
  for (const l of L){ if (/frameguard\.js/.test(l)) continue; const m = l.match(/\/src\/([^:?]+)(?:\?[^:]*)?:(\d+)/); if (!m) continue;
    if (k === '?') k = m[1].replace(/^view\//, '') + ':' + m[2]; else if (/^gfx\//.test(m[1])) continue; else { k += ' FOR ' + m[1].replace(/^view\//, '') + ':' + m[2]; }
    if (!/^gfx\//.test(k) || k.includes(' FOR ')) break; }      /* (made by the drawing's own kit: whom it was made for as well, iq-m5-421) */
  COUNT.cvBy[k] = (COUNT.cvBy[k] || 0) + 1; }

/* a layer starts: the calls since the last mark go to the layer before */
export function gmark(name){ const C = COUNT, n = C.n; if (C.tm){ const t = performance.now(); if (C.cur) C.ms[C.cur] = (C.ms[C.cur] || 0) + t - C.tAt; C.tAt = t; }
  if (C.cur) C.parts[C.cur] = (C.parts[C.cur] || 0) + n - C.at; C.cur = name; C.at = n; }

/* what the guard sheds, read by the views: quality.js (Q: sparks, shadows, the moving lights), weather.js (the drops),
   world.js (the ground's painting a frame) */
export const SHED = globalThis.__IQ_SHED = {lv: 0, wx: 1, bake: 1};
/* (iq-m5-419; the owner: "never cut or dim effects for speed", "Keep every spark"): a step only paints the ground's new
   chunks more slowly a frame (bake), never thins the rain, the sparks, the moving lights or, on the graphics chip, the lights'
   soft shadows (world.js shadeK, iq-m5-421); wx stays whole for older readers */
const STEPS = [{wx: 1, bake: 1}, {wx: 1, bake: .7}, {wx: 1, bake: .5}, {wx: 1, bake: .3}];
const dev = () => typeof location !== 'undefined' && /[?&]dev=1/.test(location.search) && !/[?&]guard=1/.test(location.search);

const CV_GRACE = 8000;
export const GUARD = globalThis.__IQ_GUARD = {on: true, act: true, scene: null, t0: 0, f0: 0, cv0: 0, fc: [], wk: [], parts: Object.create(null), over: 0, under: 0,
  log: [], last: null, test: null};
const KEY = 'ironquill.perflog';
try { const s = typeof localStorage !== 'undefined' && localStorage.getItem(KEY); if (s) GUARD.log = JSON.parse(s).slice(-12); } catch (e) {}
function note(line){ const G = GUARD, d = new Date(), hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  G.log.push(hm + ' ' + line); if (G.log.length > 12) G.log.splice(0, G.log.length - 12); G.last = performance.now();
  try { localStorage.setItem(KEY, JSON.stringify(G.log)); } catch (e) {} }
function shed(lv){ lv = Math.max(0, Math.min(3, lv)); if (lv === SHED.lv) return; SHED.lv = lv; Object.assign(SHED, STEPS[lv]); }
const top = O => { let k = null, v = -1, s = 0; for (const x in O){ s += O[x]; if (O[x] > v){ v = O[x]; k = x; } } return [k, s ? Math.round(v/s*100) : 0]; };

/* the frame's end (main.js, after the interface): scene is the budget's key; now, performance.now() */
export function guardFrame(scene, now){
  const G = GUARD, C = COUNT; gmark(null); if (!G.on) return;
  if (scene !== G.scene){ G.scene = scene; G.since = now; G.t0 = now; G.f0 = C.n; G.cv0 = C.cv; G.fc.length = 0; G.wk.length = 0; G.parts = Object.create(null); C.parts = G.parts; G.over = G.under = 0; C.cvBy = null; shed(0); return; }
  G.fc.push(C.n - G.f0); G.wk.push(performance.now() - now); G.f0 = C.n; C.parts = G.parts;      /* (now: the frame's start, so this is its work so far) */
  if (now - G.t0 < 1000) return;
  const secs = (now - G.t0)/1000, cvs = (C.cv - G.cv0)/secs, F = G.fc.sort((a, b) => a - b), B = G.test || budgetOf(scene);
  /* on the graphics chip the calls are its quads, batched, cheap (iq-m5-419: the Quarter's thousand-odd read as over its 500 on
     every phone, so the guard noted and stepped where nothing was wrong): there it reads the processor's own work a frame, ms,
     against the scene's work (24 where none is given); else the calls as before */
  const onChip = !!(globalThis.__IQ_GL && globalThis.__IQ_GL.on) && !G.test, W = G.wk.sort((a, b) => a - b), med = onChip ? (W.length ? Math.round(W[W.length >> 1]) : 0) : F.length ? F[F.length >> 1] : 0, lim = onChip ? B.work || 24 : B.calls;
  const calls = med > lim, cv = cvs > B.cv && now - (G.since || 0) > CV_GRACE;      // (a scene's first seconds make its pictures: the realm map's art, a town's models; only canvases made after that count)
  if (calls || cv){ G.under = 0; if (cv && !C.cvBy) C.cvBy = Object.create(null);
    if (++G.over >= 3){ G.over = 0;
      const [pk, pp] = top(G.parts), [ck] = C.cvBy ? top(C.cvBy) : [null], act = (G.act === 'always' || G.act && !dev()) && SHED.lv < 3;
      note(`${scene.toUpperCase()} ${onChip ? `WORK ${med}/${lim} MS` : calls ? `DRAWS ${med}/${B.calls}` : `DRAWS ${med}`} CV ${Math.round(cvs)}/${B.cv}${calls && pk ? ` MOST ${pk.toUpperCase()} ${pp}%` : ''}${cv && ck ? ` CV BY ${ck.toUpperCase()}` : ''}${act ? ' > STEP ' + (SHED.lv + 1) : SHED.lv >= 3 ? ' AT LEAST' : ''}`);
      if (act) shed(SHED.lv + 1); C.cvBy = null; } }
  else { G.over = 0; if (C.cvBy) C.cvBy = null;
    if (SHED.lv && med < lim*.6 && cvs < B.cv*.6){ if (++G.under >= 15){ G.under = 0; shed(SHED.lv - 1); } } else G.under = 0; }
  G.t0 = now; G.cv0 = C.cv; G.fc.length = 0; G.wk.length = 0; G.parts = Object.create(null); C.parts = G.parts; }

/* the log's last lines under the meter's plate (view/framemeter.js) */
export const guardLines = n => GUARD.log.slice(-n);
