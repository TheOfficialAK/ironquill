// The realm map fills when zoomed out (iq-m5-292, the user, 15 Nov: bare dark squares on the map when zoomed out).
//   static  view/realmmap.js keeps every chunk in view painted: the cache's cap is at least the view's own count, and a
//           chunk in view is never let go (World.evict, inView)
//   fills   (Node, 412) the browser check's first spot filled frame by frame through World.bakeView, nothing drawn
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

/* the zoomed-out view filled in Node (412, GitHub's run of 19 Dec: "17 Pro at 2250,1950: never filled (66 chunks in view)"): the
   chunk bake's slices went from 32 rows to 4, so a frame no longer ran a whole slice past its budget and the cold view took a
   quarter more frames to fill (Node: 344 frames on 411, 490 to 570 on 412) than the browser check's 400. The browser check's
   first spot is drawn here frame by frame through the map's own World.bakeView, nothing drawn (lush191stub); the frames it
   takes are held against the bake's own measured cost (load-proof: a busy machine slows both), never fewer ms baked a frame
   than FLOOR, and never past the browser check's 400 frames */
const FILL = {cam: [2250, 1950], vw: 804, vh: 1748, frames: 400, floor: 20};
export async function fills(){
  const { stubCanvas } = await import('./lush191stub.mjs'), undo = stubCanvas();
  try { const M = await import('../../src/view/realmmap.js'), W = new M.World(1, 5), [cx, cy] = FILL.cam;
    const ox = Math.round(cx - cy - FILL.vw/2), oy = Math.round((cx + cy)/2 - FILL.vh/2), vis = M.chunksAround(ox, oy, FILL.vw, FILL.vh, 0);
    W.inView = new Set(vis.map(([i, j]) => i + ',' + j)); let f = 0, ms = 0;
    for (; f < 3000 && !vis.every(([i, j]) => W.chunks.has(i + ',' + j)); f++){ const t = performance.now(); W.bakeView(vis, FILL.cam, false); ms += performance.now() - t; }
    const per = ms/Math.max(1, f), out = [];
    if (f >= 3000 || [...W.inView].some(k => !W.chunks.has(k))) out.push(F('error', 'world', `The zoomed-out realm map never filled in Node (${vis.length} chunks in view, ${W.chunks.size} painted after ${f} frames).`, 'src/view/realmmap.js World.bakeView', 'Never let go of a chunk in view.'));
    else if (per < FILL.floor) out.push(F('error', 'world', `The zoomed-out realm map bakes only ${per.toFixed(1)} ms a frame while ${vis.length} chunks are still to paint (${f} frames, ${Math.round(ms)} ms): fewer than ${FILL.floor}, so GitHub's browser check (400 frames) fails to fill it.`, 'src/view/realmmap.js CHUNK_BUDGET', 'Keep the cold view\'s budget (CHUNK_BUDGET.cold) at 24 ms or more.'));
    else if (f > FILL.frames) out.push(F('error', 'world', `The zoomed-out realm map took ${f} frames to fill in Node (${vis.length} chunks, ${Math.round(ms)} ms baked), past the browser check's ${FILL.frames}.`, 'src/view/realmmap.js World.bake', 'Make the chunk bake cheaper or its cold budget larger; never let go of a chunk in view.'));
    else out.push(F('info', 'world', `The zoomed-out realm map fills in Node: ${vis.length} chunks in ${f} frames, ${per.toFixed(1)} ms baked a frame.`, 'src/view/realmmap.js'));
    return out; } finally { undo(); } }

export async function tools(){
  const port = process.env.PORT; if (!port) return [F('info', 'world', 'The zoomed-out realm map check was not run (serve the folder and set PORT to include it).', 'tools/realmholes292.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'world', `No game server on port ${port}: the zoomed-out realm map check was not run.`, 'tools/realmholes292.cjs')]; }
  let txt = ''; try { txt = execSync(`node tools/realmholes292.cjs ${port}`, {cwd: ROOT, encoding: 'utf8', timeout: 600000, env: Object.assign({}, process.env)}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
  if (/the realm map fills when zoomed out/.test(txt)) return [F('info', 'world', 'the realm map fills when zoomed out, on two phones and three spots', 'tools/realmholes292.cjs')];
  const L = txt.trim().split('\n').filter(l => /^FAIL/.test(l));
  return L.length ? L.slice(0, 8).map(l => F('error', 'world', `zoomed-out realm map: ${l.replace(/^FAIL /, '')}`, 'tools/realmholes292.cjs', 'Never let go of a chunk in view.')) : [F('error', 'world', `the zoomed-out realm map check did not finish: ${txt.trim().split('\n').slice(-2).join(' ')}`, 'tools/realmholes292.cjs')]; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await statics(), ...await fills(), ...await tools()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
