// A watched scene is drawn whole, people, tents, buttons and all, and one that fails never takes the interface with it
// (431; the user's iPhone, 25 Dec: "the tourney shows this when i try to watch", only the ground and its shadows). The
// tourney's lanterns gave their light a colour no phone could read, so every frame broke off there, before the standing
// pieces, the names and the buttons; the frame's own net kept the game alive and quiet, and no check looked. The whole
// game played in node, in a process of its own: 'tools/scenewhole431.mjs'
import { execFileSync } from 'child_process';
import path from 'path';
import { ROOT, F } from './lib.mjs';
const TOOL = 'tools/scenewhole431.mjs';
function play(env){ return JSON.parse(execFileSync(process.execPath, [path.join(ROOT, TOOL)], {cwd: ROOT, encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 24, env: Object.assign({}, process.env, env)}).trim().split('\n').pop()); }
export function check(){ let o; try { o = play({}); } catch (e){ return [F('error', 'scenes', 'The tourney could not be played for the check: ' + String(e.message || e).slice(0, 300), TOOL)]; }
  const out = o.faults.map(m => F('error', 'scenes', 'A watched scene not drawn whole: ' + m + '.', 'src/main.js', 'Mend what throws in the scene\'s drawing; the interface is drawn whatever the world does (src/main.js frameFault).'));
  if (o.kinds.length < 4) out.push(F('error', 'scenes', `Only ${o.kinds.length} kinds of tourney bout were watched, not four.`, TOOL));
  out.push(F('info', 'scenes', `Watched whole: ${o.kinds.map(k => `${k[0]} (${k[1]} pictures, ${k[2]} buttons)`).join(', ')}; the interface kept through ${o.net ? o.net[0] : 0} broken frames.`, 'src/main.js')); return out; }
/* the lanterns' colour refused, as it was that night: the check must see every fight broken off */
export function canary(){ const o = play({BREAK: '1'}); return o.faults.some(f => /broken off before its end/.test(f)) ? 'a tourney drawn without its people was caught' : null; }
