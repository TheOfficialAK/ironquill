// Walking figures never lose their legs (iq-m5-407; the user, 14 Dec, of the Guild Quarter's guards: "no legs"). A
// striding body is drawn without its legs and its pair of legs laid under it (view/rig.js); on a busy frame the pair
// may wait to be painted. The rig run in node (canvaslite.mjs, in a process of its own): eight walkers turned while the
// budget is spent, every frame with its legs; and every heavy look and the Quarter's guards walked in eight directions,
// none missing its head, body or legs
import { execFileSync } from 'child_process';
import path from 'path';
import { ROOT, F } from './lib.mjs';
export function check(){
  const out = []; let o;
  try { o = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'tools/police/legs414run.mjs')], {cwd: ROOT, encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 24}).trim().split('\n').pop()); }
  catch (e){ return [F('error', 'legs', 'The walking-legs scene did not run: ' + String(e.message || e).slice(0, 300), 'tools/police/legs414run.mjs')]; }
  const B = o.busy; if (B.legless) out.push(F('error', 'legs', `${B.legless} of ${B.frames} frames of walkers turned on a busy frame were drawn with no legs.`, 'src/view/rig.js', 'A body drawn without its legs gets its standing legs while its pair waits (legOf, force).'));
  for (const m of o.miss) out.push(F('error', 'legs', 'Missing a part: ' + m + '.', 'src/view/rig.js'));
  if (o.missN > o.miss.length) out.push(F('error', 'legs', `${o.missN - o.miss.length} more frames with a part missing.`, 'src/view/rig.js'));
  out.push(F('info', 'legs', `${B.figs} walkers turned on busy frames (${B.frames} frames, ${B.legless} without legs); ${o.looks} looks walked in eight directions (${o.frames} frames, ${o.missN} with a part missing).`, 'src/view/rig.js'));
  return out; }
