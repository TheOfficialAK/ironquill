// The still frame on the graphics chip (413; the user's iPhone 16 Pro, 19 Dec: the guild hall at 16 frames a second with some
// 3,500 to 4,000 calls a frame against its budget of 500). The still frame (view/stillframe.js) stood aside whenever the chip
// drew (g.__gpu), so with the GPU on, the default since 15 Dec, every fixed piece was laid again every frame. Now its kept
// picture is a layer on the chip, patched box by box. Node has no WebGL: the scene runs in a process of its own
// (still413run.mjs) on a stand-in shaped as gfx/glbatch.js's context is to the views, and in Classic beside it; every frame
// kept is compared pixel for pixel with the same frame drawn whole. The real chip is held by the GitHub run's GPU pass
// (tools/sceneframe.cjs GL=1: the still frame's own self-check, STILL.verify, read back from the chip).
import { execFileSync } from 'child_process';
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { STILL } from '../../src/view/stillframe.js';
const AREA = 'the still frame on the chip (413)', AT = 'src/view/stillframe.js';
export function check(){
  const out = [];
  if (STILL.gpu !== true) out.push(F('error', AREA, 'The still frame is off on the graphics chip (STILL.gpu): with the GPU on, the default, every fixed piece is laid again every frame.', AT));
  let o; try { o = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'tools/police/still413run.mjs')], {cwd: ROOT, encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 24}).trim().split('\n').pop()); }
  catch (e){ return [F('error', AREA, 'The still frame\'s scene did not run: ' + String(e.message || e).slice(0, 300), 'tools/police/still413run.mjs')]; }
  for (const m of o.faults) out.push(F('error', AREA, m + '.', AT));
  const G = o.modes.gpu, C = o.modes.classic, H = o.hall;
  out.push(F('info', AREA, `On the chip: ${G.kept} of ${G.frames} frames kept, ${G.offPx} pixels off; ${G.steadyStill} calls a frame against ${G.steadyDirect} drawn whole (Classic ${C.steadyStill}). A hall-sized scene (${H.fixed} fixed pieces, ${H.moving} moving): ${H.still} calls a frame on the chip against ${H.direct} drawn whole (Classic ${H.classicStill}), about ${H.boxes} boxes a patch, ${H.offPx} pixels off.`, AT));
  return out; }
