// A monster's body is one piece in every frame (the user, 23 Dec: "movement is emulated but the pixels shifting give it
// this weird splits across the body"). The rig run in node (canvaslite.mjs, in a process of its own) draws every monster's
// look standing, walking four ways, striking, hit and falling; each frame is read against the look's own drawing: at most
// two loose patches more than it has, and next to no thin gap through the body. The canary cuts the frames as the old rig did
import { execFileSync } from 'child_process';
import path from 'path';
import { ROOT, F } from './lib.mjs';
const PIECES = 3, GAP = 2;      // (the old rig: 36 looks past these, the bent bodies none; a lone tendril or a mote may come loose for a frame)
const run = (...a) => JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'tools/police/onebody423run.mjs'), '.', ...a], {cwd: ROOT, encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 24}).trim().split('\n').pop());
const split = o => o.bad.filter(b => b[1] >= PIECES || b[2] > GAP);
export function check(){
  let o; try { o = run(); } catch (e){ return [F('error', 'onebody', 'The monsters in motion did not run: ' + String(e.message || e).slice(0, 300), 'tools/police/onebody423run.mjs')]; }
  const B = split(o), out = B.slice(0, 12).map(b => F('error', 'onebody', `${b[0]} comes apart ${b[3]}: ${b[1]} loose pieces, gaps ${b[2]}.`, 'src/view/onebody.js', 'A body is bent as one field, never cut and slid (bendBody).'));
  if (B.length > 12) out.push(F('error', 'onebody', `${B.length - 12} more monsters come apart.`, 'src/view/onebody.js'));
  if (o.lost.length) out.push(F('error', 'onebody', `${o.lost.join(', ')} turning on a busy frame is handed a leg with no picture: a flash on it stops the frame.`, 'src/view/rig.js', 'One cloth or two legs by the side still shown (rigDraw, LG).'));
  if (o.looks < 200) out.push(F('error', 'onebody', `Only ${o.looks} monsters were drawn.`, 'tools/police/onebody423run.mjs'));
  out.push(F('info', 'onebody', `${o.looks} monsters in motion (${o.frames} frames), ${B.length} come apart.`, 'src/view/rig.js'));
  return out; }
/* three thin cuts through a wolf, a serpent and a giant must each be caught */
export const canary = () => split(run('^(mgq_wb_greymaw|mgc_wb_mirecoil|mg_gb_mountain)$', 'cut')).length === 3;
