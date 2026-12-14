// A glowing outline lines up with its piece (iq-m5-408; the user, 14 Dec, of a paladin's shield in a dungeon: "the glow
// line around the shield is off the mark? check for other items too"). The glows drawn over a rigged figure
// (view/gearart.js drawGearFx) followed the weapon arm, the sturdier cut's rows left out and a mirrored figure a pixel
// apart: every outline sat a few pixels off its piece, a shield's swinging with the weapon. Each is now laid where the
// rig drew its own piece (view/rig.js gearAt). The rig run in node (canvaslite.mjs, in a process of its own): every
// kind of glowing outline on seven heroes, walking six ways, striking both ways, guarding, at work and standing, each
// glow held against its piece as drawn
import { execFileSync } from 'child_process';
import path from 'path';
import { ROOT, F } from './lib.mjs';
export function check(){
  const out = []; let o;
  try { o = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'tools/police/glow408run.mjs')], {cwd: ROOT, encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 24}).trim().split('\n').pop()); }
  catch (e){ return [F('error', 'glow', 'The glow-outline scene did not run: ' + String(e.message || e).slice(0, 300), 'tools/police/glow408run.mjs')]; }
  if (!o.outlines || o.frames < o.outlines*20) out.push(F('error', 'glow', `Only ${o.frames} frames of ${o.outlines} glowing outlines could be held against their pieces: the rig gives no place for them (gearAt).`, 'src/view/rig.js'));
  for (const m of o.bad) out.push(F('error', 'glow', 'A glow off its piece: ' + m + '.', 'src/view/gearart.js', 'Lay each glow where the rig drew its piece (view/rig.js gearAt), never on the weapon arm.'));
  if (o.badN > o.bad.length) out.push(F('error', 'glow', `${o.badN - o.bad.length} more frames with a glow off its piece.`, 'src/view/gearart.js'));
  out.push(F('info', 'glow', `${o.outlines} glowing outlines held against their pieces in ${o.frames} frames; ${o.badN} off.`, 'src/view/gearart.js'));
  return out; }
