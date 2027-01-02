/* Memory kept in bounds (iq-m5-325, the user, 19 Nov: "after a while of watching on the phone the game slows down"):
   what the view paints once and keeps (buildings, props, figures' frames, lit sprites, lights, the towns' scenes) is let
   go once it has not been drawn for a while, so a long watch never piles up art for places left behind. View only: the
   sim is never read or written here, nothing on the screen now is dropped (what is drawn is asked for every frame, so
   it is always fresh), and nothing the game keeps for offline play or the saves is touched (the service worker's
   nothing here reads or writes them).
   Four ways a trim runs (memTick, at the end of each drawn frame from main.js; memClock as it begins):
     - a sweep every MEM.sweep seconds: art not drawn for MEM.idle seconds let go (MEM.scene while a rival's hall is raided on screen);
     - every change of scene (town, hall, dungeon, realm, camp, a road scene): art not drawn for MEM.scene seconds;
     - MEM.scene seconds after a change of scene, once: what the place left behind drew to the end;
     - the safety valve: when the frames' own cost has stayed well above its best for this kind of scene for a while
       (MEM.slow), a quiet trim of art not drawn for MEM.slow.age seconds, at most once every MEM.slow.gap seconds.
   Each trim calls the caches' own hooks (onTrim), the PixelLru caches first (src/gfx/lru.js trimLru). */
import { LRU_CLOCK, trimLru } from '../gfx/lru.js';

export const MEM = {on: true, idle: 180, sweep: 30, scene: 60, slow: {on: false, k: 1.6, floor: 22, secs: 40, age: 60, gap: 300, win: 4}};
export const MEMS = {trims: 0, why: {}, px: 0, last: null, slowSince: 0, slowAt: -1e9, mode: null, base: {}, avg: 0, valve: 0};
const HOOKS = [];
/* a cache's own trim: fn(age, why) returns what it let go (pixels, or a count) */
export const onTrim = (name, fn) => { HOOKS.push({name, fn}); };

/* what costs next to nothing to make again (419, the user, 22 Dec: the text and the pictures vanish and the game closes): the
   pictures of a screen's size a view works on (its light, its shadows, the dark round its edge, the rain and the puddles) let go
   REST.age seconds after they were last drawn with, not at the next trim a minute or three on; every scene had kept its own */
export const REST = {age: 3, every: 1, n: 0, px: 0};
const RESTS = []; let restAt = 0;
export const onRest = (name, fn) => { RESTS.push({name, fn}); };
export function memRest(age){ let px = 0; for (const h of RESTS) try { px += h.fn(age) || 0; } catch (e) {} REST.n++; REST.px += px; return px; }

/* let go of what has not been drawn in the last `age` seconds; returns {px, by} */
export function memTrim(why, age, only){
  const by = {lru: !only || only.includes('lru') ? trimLru(age) : 0}; let px = by.lru;      // (only: the hooks to run, for the tools)
  for (const h of HOOKS){ if (only && !only.includes(h.name)) continue; try { const n = h.fn(age, why) || 0; by[h.name] = n; px += n; } catch (e) { by[h.name] = -1; } }
  MEMS.trims++; MEMS.why[why] = (MEMS.why[why] || 0) + 1; MEMS.px += px; MEMS.last = {why, age, t: LRU_CLOCK.t, by}; return MEMS.last; }

/* the clock the caches stamp what they hand out with, set as each drawn frame begins (seconds): so what this frame draws
   is stamped with the same time a trim at its end compares against, and a trim of age 0 keeps exactly what is on screen */
export const memClock = now => { LRU_CLOCK.t = now; };
let sweepAt = 0, leftAt = 0, win = [], winT = 0, winS = 0;
/* at the end of each drawn frame: the sweep, the scene's change and the safety valve. mode: the scene on screen; now:
   seconds; work: this frame's own cost in ms (left out when there is none to tell) */
export function memTick(mode, now, work, apart = false){      // (apart: another guild's hall on the screen in place of ours, under the same mode: ours is a place left behind, its art let go as after a change of scene)
  if (LRU_CLOCK.t < now - 1) LRU_CLOCK.t = now; if (!MEM.on) return null;      // (memClock set it as the frame began; a tool calling memTick alone moves it here)
  if (now - restAt >= REST.every || now < restAt){ restAt = now; memRest(REST.age); }
  if (MEMS.mode !== mode){ const was = MEMS.mode; MEMS.mode = mode; win = []; winT = now; winS = 0; MEMS.slowSince = 0; if (was != null){ leftAt = now; return memTrim('scene', MEM.scene); } }
  if (leftAt && (now - leftAt > MEM.scene || now < leftAt)){ leftAt = 0; memTrim('left', MEM.scene); }      // (464: what the place left behind was drawing to its last frame, let go a minute on, not at the sweep three minutes later: two places' pictures were held at once)
  if (now - sweepAt >= MEM.sweep){ sweepAt = now; memTrim('sweep', apart ? MEM.scene : MEM.idle); }
  if (work == null || !isFinite(work) || !MEM.slow.on) return null;      // (the safety valve held off, iq-m5-326b: under suspicion for the phone's freeze on the realm map; the sweep and a scene's change still trim)
  if (now - winT > 3*MEM.slow.win){ win = []; winS = 0; winT = now; MEMS.slowSince = 0; return null; }      // (a gap in the frames, the app put away: the windows start again)
  // the frames' own cost, in windows of MEM.slow.win seconds; the best window seen for this kind of scene is its base
  winS += work; win.push(work);
  if (now - winT >= MEM.slow.win){ const n = win.length, a = n ? winS/n : 0; win = []; winS = 0; winT = now; MEMS.avg = a;
    if (n >= 8){ const B = MEMS.base, b = B[mode]; if (b == null || a < b) B[mode] = a;
      const S = MEM.slow, bad = a > Math.max(S.floor, (B[mode] || a)*S.k);
      if (!bad) MEMS.slowSince = 0; else if (!MEMS.slowSince) MEMS.slowSince = now;
      else if (now - MEMS.slowSince >= S.secs && now - MEMS.slowAt >= S.gap){ MEMS.slowAt = now; MEMS.slowSince = 0; MEMS.valve++; return memTrim('slow', S.age); } } }
  return null; }
