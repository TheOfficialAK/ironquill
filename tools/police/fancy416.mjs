// The fancy skills (wishlist 1; Alastair 14 Dec: "skills to be very fancy"; his rule: effects never cut or dimmed for speed):
// on the graphics chip a cast's sparks and motes run DENSE.gpu times as many as Classic (view/quality.js denseK), the great
// casts' strikes send rings through the floor and fire marks shimmer (view/grandfx.js WARPS, gfx/glbatch.js warp); Classic
// keeps today's look exactly. The warps themselves are tried in the browser's WebGL (tools/warp416.cjs, release checks).
import fs from 'fs'; import path from 'path';
import { F, ROOT } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const AREA = 'the fancy skills on the chip (wishlist 1)';
export async function data(){ const out = [], err = (t, w) => out.push(F('error', AREA, t, w));
  const Q = await imp('src/view/quality.js'), G = globalThis.__IQ_GL || (globalThis.__IQ_GL = {}), was = G.on;
  try { G.on = false; if (Q.denseK() !== 1) err(`Classic draws ${Q.denseK()} times its sparks: it must keep today's look.`, 'src/view/quality.js denseK');
    G.on = true; if (!(Q.denseK() >= 2)) err(`The chip draws only ${Q.denseK()} times Classic's sparks: the casts are meant to be much denser there.`, 'src/view/quality.js DENSE'); }
  finally { G.on = was; }
  const sp = read('src/view/spells.js'), gr = read('src/view/grandfx.js'), gb = read('src/gfx/glbatch.js');
  if (!/partCap = \(\) => [^\n]*sparks\(\)[^\n]*denseK\(\)/.test(sp)) err('A cast\'s sparks are no longer made denser on the chip (view/spells.js partCap).', 'src/view/spells.js');
  if (!/sparks\(\)\*denseK\(\)/.test(gr)) err('A great cast\'s sparks are no longer made denser on the chip.', 'src/view/grandfx.js');
  // every spark kept on the chip when a frame runs late (Alastair 21 Dec: "Keep every spark"); Classic still sheds as before
  { const FG = await imp('src/view/frameguard.js'), lv0 = FG.SHED.lv; try { FG.SHED.lv = 3; G.on = true; const a = Q.sparks(); G.on = false; const b = Q.sparks();
      if (a !== (Q.QUALITY.saver ? Q.SAVER_Q : Q.FULL_Q).parts) err(`On the chip a late frame thinned a cast's sparks to ${a}: every spark is kept there.`, 'src/view/quality.js sparks');
      if (!(b < a)) err('In Classic the frame guard no longer sheds a cast\'s sparks (its look as before).', 'src/view/quality.js sparks'); } finally { FG.SHED.lv = lv0; G.on = was; } }
  if (!/g\.warp\(x, y, R, 'ripple'/.test(gr)) err('A great cast\'s strike no longer sends a ring through the floor.', 'src/view/grandfx.js');
  if (!/g\.warp[^\n]*'haze'/.test(gr)) err('A fire or dawn strike\'s mark no longer shimmers with heat.', 'src/view/grandfx.js drawGrandGlow');
  if (!/if \(g\.warp\)/.test(gr) || !/g\.warp &&/.test(gr)) err('The warps are no longer kept to the chip (a context with warp): Classic would try them.', 'src/view/grandfx.js');
  { const { dashed, earsOf } = await imp('src/gfx/glbatch.js'), ar = (Q, V) => Math.abs(V.reduce((t, i, k) => { const j = V[(k + 1) % V.length]; return t + Q[2*i]*Q[2*j + 1] - Q[2*j]*Q[2*i + 1]; }, 0)/2);      /* dashes and inward shapes on the chip (24 Dec) */
    const on = dashed([{p: [0, 0, 60, 0], c: false}], [3, 3], 0, 1).reduce((t, o) => t + o.p[o.p.length - 2] - o.p[0], 0); if (Math.abs(on - 30) > .01) err(`A 60 long outline dashed 3 on, 3 off is drawn for ${on} of it, not 30.`, 'src/gfx/glbatch.js dashed');
    const Q = Array.from({length: 14}, (_, i) => [Math.cos(i*Math.PI/7)*(i % 2 ? 3 : 9), Math.sin(i*Math.PI/7)*(i % 2 ? 3 : 9)]).flat(), E = earsOf(Q, 14); let t = 0; for (let i = 0; E && i < E.length; i += 3) t += ar(Q, E.slice(i, i + 3));
    if (!E || Math.abs(t - ar(Q, [...Array(14).keys()])) > .01) err('An impact star cut into triangles does not cover the star.', 'src/gfx/glbatch.js earsOf'); if (earsOf([0, 0, 10, 10, 10, 0, 0, 10], 4)) err('A shape that crosses itself is cut into triangles.', 'src/gfx/glbatch.js earsOf'); }
  const { WARP } = await imp('src/gfx/glbatch.js'); if (!(WARP.max >= 6)) err(`Only ${WARP.max} warps a frame on the chip.`, 'src/gfx/glbatch.js WARP');
  if (!/WARP\.max = 0; return null/.test(gb)) err('A warp program that fails to build no longer falls back to no warp.', 'src/gfx/glbatch.js warpProg');
  if (!out.length) out.push(F('info', AREA, `On the chip: sparks ${(await imp('src/view/quality.js')).DENSE.gpu}x, rings and heat on the great casts, up to ${WARP.max} warps a frame; Classic as before.`, 'src/view/quality.js, src/view/grandfx.js'));
  return out; }
