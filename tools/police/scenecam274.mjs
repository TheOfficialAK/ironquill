// Road scenes hold their frame (12 Nov 2026, the user: "don't need to pan follow the parties outside of dungeons. like in
// instances. unnecessary", and "can there be a check for panning issues like that as well").
//   static  main.js holds a road scene's camera (sceneCam, re-framed only when the Company would leave the screen),
//           never set from where everyone stands each frame; a drag
//           pans it (panScene)
//   tools   (with PORT) tools/scenecam274.cjs opens every road scene: the camera never moves by itself, it opens with the
//           Company on screen, and a drag moves it
// Run on its own: PORT=<port> node tools/police/scenecam274.mjs
import { execSync } from 'child_process';
import { ROOT, F, read } from './lib.mjs';

export async function statics(){
  const s = read('src/main.js'), out = [], m = s.match(/function sceneFrame\(sr\)\{[\s\S]*?\n\}/) || s.match(/function sceneFrame\(sr\)\{[\s\S]{0,4000}/);
  const body = m ? m[0] : '';
  if (!/const sceneCam = \{/.test(s) || !/function panScene\(/.test(s)) out.push(F('error', 'ui', 'A road scene\'s camera is no longer set once (sceneCam) or a drag no longer pans it (panScene).', 'src/main.js', 'Keep the scene\'s camera on its meeting spot; the player drags to look round.'));
  if (/const cam = all\.length \?/.test(body)) out.push(F('error', 'ui', 'A road scene\'s camera follows where everyone stands again (the centre of all, each frame): it can rest on empty ground between two parties.', 'src/main.js sceneFrame', 'Set the camera once, on d.spots.mid (sceneCam).'));
  if (!/hud\.mode === 'scene'\) panScene\(/.test(s)) out.push(F('error', 'ui', 'A one-finger drag no longer pans a road scene.', 'src/main.js move', 'panScene on a drag in scene mode.'));
  if (!out.length) out.push(F('info', 'ui', 'Road scenes hold their frame: a still camera that re-frames only when the Company would leave the screen, panned by a drag.', 'src/main.js sceneFrame'));
  return out; }

export async function tools(){
  const port = process.env.PORT; if (!port) return [F('info', 'ui', 'The road scenes\' camera check was not run (serve the folder and set PORT to include it).', 'tools/scenecam274.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'ui', `No game server on port ${port}: the road scenes' camera check was not run.`, 'tools/scenecam274.cjs')]; }
  let txt = ''; try { txt = execSync(`node tools/scenecam274.cjs ${port}`, {cwd: ROOT, encoding: 'utf8', timeout: 1800000, env: Object.assign({}, process.env)}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
  if (/road scenes hold their frame/.test(txt)) return [F('info', 'ui', `road scenes' camera: ${txt.trim().split('\n').filter(l => /^ok/.test(l)).length} scenes hold their frame`, 'tools/scenecam274.cjs')];
  const L = txt.trim().split('\n').filter(l => /^FAIL/.test(l));
  return L.length ? L.slice(0, 12).map(l => F('error', 'ui', `road scenes' camera: ${l.replace(/^FAIL /, '')}`, 'tools/scenecam274.cjs', 'Hold the scene\'s camera on its meeting spot; open it with the Company in view.')) : [F('error', 'ui', `the road scenes' camera check did not finish: ${txt.trim().split('\n').slice(-2).join(' ')}`, 'tools/scenecam274.cjs')]; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await statics(), ...await tools()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
