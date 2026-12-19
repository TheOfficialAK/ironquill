// Frame pacing on screens of 60, 90 and 120 Hz (412, the outside audit's item 6): view/framepace.js drawNow fed the
// animation callbacks of each screen (evenly spaced, and with the screen's jitter) for ten seconds. SMOOTH must give
// about 60 frames a second on every one (it gave 45 at 90 Hz), the default about 30, a quiet screen about FPS.quiet; an
// input is drawn on the very callback after it; a long stall is never caught up with a burst of frames.
//
//   node tools/framepace412.mjs
import { drawNow, poke, PACE_NOW, FPS } from '../src/view/framepace.js';

const reset = () => Object.assign(PACE_NOW, {drawn: 0, skipped: 0, last: 0, want: 30, next: null, quiet: false, input: -1e9, pointers: 0, pend: false, live: 0, sig: ''});
/* a screen's callbacks: hz a second for secs, each moved by up to jit ms (a seeded wobble, the same every run) */
function* callbacks(hz, secs, jit = 0, t0 = 1000){ let s = 7; const r = () => (s = (s*16807) % 2147483647)/2147483647; const dt = 1000/hz;
  for (let i = 0; i < hz*secs; i++) yield t0 + i*dt + (jit ? (r() - .5)*2*jit : 0); }
export function rate(hz, o = {}){ reset(); const secs = o.secs || 10; let n = 0, last = null, worst = 0;
  for (const t of callbacks(hz, secs, o.jit || 0)){ PACE_NOW.quiet = !!o.quiet; if (drawNow(t, !!o.smooth)){ n++; if (last != null) worst = Math.max(worst, t - last); last = t; } }
  return {fps: n/secs, worst}; }

export function run(){ const out = [], info = [];
  for (const hz of [60, 90, 120]) for (const jit of [0, 1.5]){ const at = `${hz} Hz${jit ? ' with jitter' : ''}`;
    const S = rate(hz, {smooth: true, jit}), D = rate(hz, {jit}), Q = rate(hz, {jit, quiet: true});
    info.push(`${at}: smooth ${S.fps.toFixed(1)}, default ${D.fps.toFixed(1)}, quiet ${Q.fps.toFixed(1)}`);
    if (Math.abs(S.fps - FPS.smooth) > 1.5) out.push(`${at}: SMOOTH drew ${S.fps.toFixed(1)} frames a second, not about ${FPS.smooth}`);
    if (Math.abs(D.fps - FPS.cap) > 1) out.push(`${at}: the default drew ${D.fps.toFixed(1)} frames a second, not about ${FPS.cap}`);
    if (Math.abs(Q.fps - FPS.quiet) > 1) out.push(`${at}: a quiet screen drew ${Q.fps.toFixed(1)} frames a second, not about ${FPS.quiet}`);
    if (S.worst > 2*1000/hz + 2*jit + .01 && hz <= 120 && 1000/hz < 1000/FPS.smooth) out.push(`${at}: SMOOTH left ${S.worst.toFixed(1)} ms between two frames (more than two of the screen's callbacks)`); }
  // an input: drawn on the next callback, early or not
  { reset(); let t = 1000; const dt = 1000/120; for (let i = 0; i < 30; i++, t += dt) drawNow(t, false); poke(); const drew = drawNow(t, false);
    if (!drew) out.push('An input was not drawn on the very next callback.'); }
  // a stall of 400 ms (a long frame): one frame drawn after it, then the beat again, no burst to catch up
  { reset(); let t = 1000, n = 0; const dt = 1000/90; for (let i = 0; i < 90; i++, t += dt) drawNow(t, true); t += 400; let first = 0;
    for (let i = 0; i < 9; i++, t += dt){ if (drawNow(t, true)){ n++; if (i === 0) first = 1; } }
    if (!first) out.push('The first callback after a 400 ms stall was not drawn.'); if (n > 7) out.push(`After a 400 ms stall ${n} of the next 9 callbacks at 90 Hz were drawn: a burst catching up, not the beat.`); }
  return {out, info: info.join('; ')}; }

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())){ const r = run(); console.log(r.info); for (const t of r.out) console.log('FAULT: ' + t); console.log(r.out.length ? `${r.out.length} faults` : 'pacing as it should be'); process.exit(r.out.length ? 1 : 0); }
