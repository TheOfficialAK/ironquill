/* FRAME METER (iq-m5-401; the user, 11 Dec: the phone grows warm while playing; a meter to see on his own phone what each
   frame costs, before and after the work that draws less). Off by default; ON in SETTINGS. While on, a small plate at
   the top left, in a row of its own above the header, shows the frames drawn in the last second, the time the game spent on each (its own work, not the
   phone's GPU), and how many drawing calls a frame made, and under it the frame guard's last two notes (view/frameguard.js,
   iq-m5-405: a scene over its budget, the layer that made it so and what was shed), so a screenshot names the culprit.
   The counting is the frame guard's (always on: a counter in one wrapper on the canvas's calls). View only. */
import { COUNT, guardWrap, guardLines } from './frameguard.js';
/* the meter's own row at the top of the interface (main.js layout lays every screen this many units lower while it is on,
   start-screen-401): the plate is 12 units tall, a unit clear below it */
export const METER_ROW = 14;
export const FM = globalThis.__IQ_FM = {on: false, c0: 0, t0: 0, at: [], ms: [], n: [], shown: null};
/* at the start of a frame that will be drawn */
export function meterStart(on){ FM.on = !!on; if (!FM.on){ FM.at.length = FM.ms.length = FM.n.length = 0; return; } guardWrap(); FM.t0 = performance.now(); FM.c0 = COUNT.n; }
/* after the frame's drawing, before it is laid on the screen: its numbers kept, and the plate drawn on the interface */
export function meterEnd(g, x, y, text){ if (!FM.on) return; const now = performance.now(); FM.at.push(now); FM.ms.push(now - FM.t0); FM.n.push(COUNT.n - FM.c0);
  while (FM.at.length && now - FM.at[0] > 1000){ FM.at.shift(); FM.ms.shift(); FM.n.shift(); }
  const k = FM.at.length, avg = A => A.reduce((s, v) => s + v, 0)/Math.max(1, A.length);
  if (!FM.shown || now - FM.shown.t > 500) FM.shown = {t: now, line: `FPS ${k}   WORK ${avg(FM.ms).toFixed(1)} MS   DRAWS ${Math.round(avg(FM.n))}${globalThis.__IQ_GL && globalThis.__IQ_GL.on && globalThis.__IQ_GL.last ? `   GPU ${globalThis.__IQ_GL.last.batches}` : ''}`};
  const w = text.width(FM.shown.line) + 8; g.fillStyle = 'rgba(7,6,10,.72)'; g.fillRect(x, y, w, 12); text.draw(g, FM.shown.line, x + 4, y + 2, '#f2e6c8');
  /* the guard's last notes, each a line under the plate (they sit over the header while the meter is on: it is a tool) */
  const L = guardLines(2); for (let i = 0; i < L.length; i++){ const t = L[L.length - 1 - i], lw = text.width(t) + 8; g.fillStyle = 'rgba(40,8,8,.78)'; g.fillRect(x, y + 13 + i*12, lw, 12); text.draw(g, t, x + 4, y + 15 + i*12, '#ffd2a8'); } }
