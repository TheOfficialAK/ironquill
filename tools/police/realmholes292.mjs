// The realm map fills when zoomed out (iq-m5-292, the user, 15 Nov: bare dark squares on the map when zoomed out).
//   static  view/realmmap.js keeps every chunk in view painted: the cache's cap is at least the view's own count, and a
//           chunk in view is never let go (World.evict, inView)
//   fills   (Node, 412) the browser check's first spot filled frame by frame through World.bakeView, nothing drawn
//   edges   (Node, 447) the camera as far as it goes at each edge of the map: the land goes on past it, no bare dark cut
//   rest    (Node, 28 Dec) a map only looked at on a full chip paints nothing ahead until it is moved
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

/* the camera at each side and corner of the map, as far as the map lets it go (RealmMap.clamp): every point of the screen
   stands on a chunk the view asks for (447: round the hall the land ended in a straight dark line). lim: the canary's cut */
export async function edges(lim = null){
  const { stubCanvas } = await import('./lush191stub.mjs'), undo = stubCanvas();
  try { const M = await import('../../src/view/realmmap.js'), R = await import('../../src/sim/realm.js'), CH = 192, vw = 402, vh = 874, out = [], xs = [80, R.MAP_W/2, R.MAP_W - 80], ys = [R.MAP_TOP + 80, (R.MAP_TOP + R.MAP_H)/2, R.MAP_H - 60];
    for (const cx of xs) for (const cy of ys){ const ox = Math.round(cx - cy - vw/2), oy = Math.round((cx + cy)/2 - vh/2), got = new Set(M.chunksAround(ox, oy, vw, vh, 0).filter(([i, j]) => !lim || lim(i, j)).map(q => q.join())); let bare = 0, n = 0;
      for (let sy = 0; sy <= vh; sy += 23) for (let sx = 0; sx <= vw; sx += 21){ const a = sx + ox, b = sy + oy; n++; if (!got.has(Math.floor((a/2 + b)/CH) + ',' + Math.floor((b - a/2)/CH))) bare++; }
      if (bare) out.push(F('error', 'world', `At the realm map's edge (camera ${Math.round(cx)},${Math.round(cy)}) the land is cut off in a straight dark line: ${bare} of ${n} points of the screen stand on nothing.`, 'src/view/realmmap.js chunksAround', 'Ask for every chunk the view shows, on the map or past it.')); }
    if (!out.length) out.push(F('info', 'world', 'The land goes on past every edge of the realm map.', 'src/view/realmmap.js chunksAround'));
    return out; } finally { undo(); } }

/* (28 Dec) a map only looked at, on a full chip: what the ceiling let go is not baked ahead again until the map is moved, a small
   shake is not a move, and moved it paints ahead as before; and the Steward's next stop and the quests' marks as they are
   shown are read at most four times a second and at once when the journey or your pick changes. old: the canary's old way */
export async function rest(old = false){
  const { stubCanvas } = await import('./lush191stub.mjs'), undo = stubCanvas(), out = [], err = (t, w) => out.push(F('error', 'world', t, w));
  try { const M = await import('../../src/view/realmmap.js'), RM = M.RealmMap.prototype, was = M.CHUNK_GPU.move; if (old) M.CHUNK_GPU.move = 0;
    try { const L = {width: 384, height: 192, __glLayer: 1}, Wd = {order: ['0,0', '1,0'], chunks: new Map([['0,0', {chip: 1, g: L}], ['1,0', {chip: 1, g: L}]]), inView: new Set(['1,0']), letGo(k){ this.chunks.delete(k); }}, map = Object.assign(Object.create(RM), {world: Wd, cam: [500, 500]});
      RM.gpuPress.call(map, 1, 'test', true); if (Wd.chunks.has('0,0') || !Wd.chunks.has('1,0')) err('The chip\'s ceiling lets go of a piece of the realm map in view, or of none.', 'src/view/realmmap.js gpuPress');
      if (map.movedOn(Wd)) err('The realm map, only looked at on a full chip, paints ahead again what was just let go: painting for ever while nothing moves.', 'src/view/realmmap.js movedOn');
      map.cam = [510, 505]; if (!old && map.movedOn(Wd)) err('A finger\'s shake on the realm map counts as a move.', 'src/view/realmmap.js CHUNK_GPU.move');
      map.cam = [560, 500]; if (!map.movedOn(Wd)) err('The realm map, moved, no longer paints ahead of a pan.', 'src/view/realmmap.js movedOn'); } finally { M.CHUNK_GPU.move = was; }
    if (!/CHUNK_GPU\.lean && this\.movedOn\(Wd\)/.test(read('src/view/realmmap.js'))) err('The realm map paints ahead without asking whether it was moved since the chip was full.', 'src/view/realmmap.js draw');
    const { newGuild } = await import('../../src/sim/guild.js'), C = await import('../../src/sim/company.js'), Q = await import('../../src/sim/questlog.js'), N = await import('../../src/view/nextstop.js'), g = newGuild(4100), J = JSON.stringify; g.realm.trip = {phase: 'home', place: 'hall', party: Object.keys(g.heroes)};
    if (J(N.previewSoon(g)) !== J(C.stewardPreview(g)) || J(N.marksSoon(g)) !== J(Q.questMarks(g))) err('The realm map\'s next stop or quest marks are not the Steward\'s and the quest book\'s own.', 'src/view/nextstop.js');
    const a = N.previewSoon(g); if (!a) err('The Steward names no next stop for a new guild at home: the check has nothing to compare.', 'tools/police/realmholes292.mjs rest'); if (N.previewSoon(g) !== a) err('The realm map\'s next stop is worked out again every frame.', 'src/view/nextstop.js soon');
    g.realm.trip.place = 'greywater'; if (N.previewSoon(g) === a) err('The realm map\'s next stop is not read again when the journey changes.', 'src/view/nextstop.js soon');
    { const { along } = await import('../../src/sim/realm.js'); let r = 7, n = 0; const u = () => (r = r*16807 % 2147483647)/2147483647;
      for (let i = 0; i < 400; i++){ const p = Array.from({length: 1 + Math.floor(u()*60)}, () => [u()*4000, u()*4000]); if (p.length > 4) p[3] = p[2].slice(); for (const f of [0, 1, -.1, 1.2, u(), u(), u()]) if (J(M.onWay(p, f)) !== J(along(p, f))) n++; }
      if (n) err(`A cart, a boat or a ship on the realm map stands elsewhere than its own road says (${n} of 2,800 places).`, 'src/view/realmmap.js onWay'); }
    if (!out.length) out.push(F('info', 'world', 'The realm map at rest paints nothing ahead on a full chip, and paints ahead again once moved.', 'src/view/realmmap.js'));
    return out; } finally { undo(); } }

export async function tools(){
  const port = process.env.PORT; if (!port) return [F('info', 'world', 'The zoomed-out realm map check was not run (serve the folder and set PORT to include it).', 'tools/realmholes292.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'world', `No game server on port ${port}: the zoomed-out realm map check was not run.`, 'tools/realmholes292.cjs')]; }
  let txt = ''; try { txt = execSync(`node tools/realmholes292.cjs ${port}`, {cwd: ROOT, encoding: 'utf8', timeout: 600000, env: Object.assign({}, process.env)}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
  if (/the realm map fills when zoomed out/.test(txt)) return [F('info', 'world', 'the realm map fills when zoomed out, on two phones and three spots', 'tools/realmholes292.cjs')];
  const L = txt.trim().split('\n').filter(l => /^FAIL/.test(l));
  return L.length ? L.slice(0, 8).map(l => F('error', 'world', `zoomed-out realm map: ${l.replace(/^FAIL /, '')}`, 'tools/realmholes292.cjs', 'Never let go of a chunk in view.')) : [F('error', 'world', `the zoomed-out realm map check did not finish: ${txt.trim().split('\n').slice(-2).join(' ')}`, 'tools/realmholes292.cjs')]; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await statics(), ...await fills(), ...await edges(), ...await rest(), ...await tools()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
