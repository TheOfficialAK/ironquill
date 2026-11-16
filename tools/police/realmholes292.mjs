// The realm map fills when zoomed out (iq-m5-292, the user, 15 Nov: bare dark squares on the map when zoomed out).
//   static  view/realmmap.js keeps every chunk in view painted: the cache's cap is at least the view's own count, and a
//           chunk in view is never let go (World.evict, inView)
//   tools   (with PORT) tools/realmholes292.cjs draws the map at its least zoom on two phones and waits for it to fill
// Run on its own: PORT=<port> node tools/police/realmholes292.mjs
import { execSync } from 'child_process';
import { ROOT, F, read } from './lib.mjs';

export async function statics(){
  const s = read('src/view/realmmap.js'), out = [];
  if (!/evict\(\)\{[\s\S]{0,400}inView[\s\S]{0,400}view\.has\(old\)/.test(s)) out.push(F('error', 'world', 'The realm map can let go of a chunk still in view (World.evict no longer keeps those in view): zoomed out, the land shows bare squares for ever.', 'src/view/realmmap.js', 'Never evict a chunk in view; keep the cap at least the view\'s own count.'));
  if (!/Wd\.inView = new Set\(/.test(s)) out.push(F('error', 'world', 'The realm map no longer tells its cache which chunks are in view (Wd.inView).', 'src/view/realmmap.js draw'));
  if (/this\.order\.length > 60\)/.test(s)) out.push(F('error', 'world', 'The realm map\'s chunk cache is back to a fixed 60, fewer than a zoomed-out view holds.', 'src/view/realmmap.js chunk'));
  // (iq-m5-293, the user, 15 Nov: "there should always be a dotted line to where the company, or if following a squad, is going")
  if (!/wayAhead\(/.test(s) || !/ROUTE\.co/.test(s) || !/ROUTE\.sq/.test(s) || !/stewardPreview\(g\)/.test(s)) out.push(F('error', 'ui', 'The realm map no longer draws the road ahead: the Company\'s to where it is bound (or its next stop while it rests), and a followed squad\'s.', 'src/view/realmmap.js', 'Keep the dotted road ahead (wayAhead, ROUTE).'));
  if (!/realm\.followSq = /.test(read('src/main.js'))) out.push(F('error', 'ui', 'The realm map is no longer told which squad is followed, so its road ahead is not drawn.', 'src/main.js', 'Set realm.followSq before drawing the map.'));
  // (iq-m5-296, the user, 16 Nov) only a road event that came to a fight is shown as a scene
  { const M = read('src/main.js'), E = read('src/sim/events.js');
    if (!/function roadFight\(\)\{[^}]*scene\.fought/.test(M) || /epicSceneNow\(guild\) \|\| sceneNow\(guild\)/.test(M) || /const N = sceneNow\(guild\) \|\|/.test(M) || !/fought: !!R\.fought/.test(E)) out.push(F('error', 'ui', 'A road event that did not come to a fight can be shown as a scene again (main.js roadFight, sim/events.js e.scene.fought).', 'src/main.js', 'Open a road scene only through roadFight.')); }
  if (!out.length) out.push(F('info', 'world', 'The realm map keeps every chunk in view painted, whatever the zoom, and draws the road ahead.', 'src/view/realmmap.js'));
  return out; }

export async function tools(){
  const port = process.env.PORT; if (!port) return [F('info', 'world', 'The zoomed-out realm map check was not run (serve the folder and set PORT to include it).', 'tools/realmholes292.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'world', `No game server on port ${port}: the zoomed-out realm map check was not run.`, 'tools/realmholes292.cjs')]; }
  let txt = ''; try { txt = execSync(`node tools/realmholes292.cjs ${port}`, {cwd: ROOT, encoding: 'utf8', timeout: 600000, env: Object.assign({}, process.env)}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
  if (/the realm map fills when zoomed out/.test(txt)) return [F('info', 'world', 'the realm map fills when zoomed out, on two phones and three spots', 'tools/realmholes292.cjs')];
  const L = txt.trim().split('\n').filter(l => /^FAIL/.test(l));
  return L.length ? L.slice(0, 8).map(l => F('error', 'world', `zoomed-out realm map: ${l.replace(/^FAIL /, '')}`, 'tools/realmholes292.cjs', 'Never let go of a chunk in view.')) : [F('error', 'world', `the zoomed-out realm map check did not finish: ${txt.trim().split('\n').slice(-2).join(' ')}`, 'tools/realmholes292.cjs')]; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await statics(), ...await tools()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
