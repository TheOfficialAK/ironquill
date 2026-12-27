// Memory kept in bounds on a long watch (iq-m5-325; the user, 19 Nov: "after a while of watching on the phone the game
// slows down").
//   data    view/memtrim.js and the caches' trims in Node: art drawn lately is never let go, idle art is, a change of
//           scene and the sweep trim, the safety valve runs once frames stay slow and not again within its gap
//   static  main.js keeps only the towns it needs (trimTowns on every trim) and calls memFrame each drawn frame; nothing in
//           the trims touches what offline play and the saves keep (Cache Storage, the service worker, localStorage,
//           IndexedDB); the service worker still keeps its shell
//   live    (with a game server up, PORT) tools/memwatch325.cjs watches the game for MEMWATCH_MIN minutes (10) at a fast
//           clock (towns as the Company travels, the Quarter, the realm map, dungeons, panned): the heap and the canvases'
//           pixels must stay under their ceilings and stop climbing, the towns kept at most three; then the network is cut
//           and the game reloaded from the service worker's cache and played (offline play untouched by any trim)
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';

/* the ceilings: what a long watch may hold once it has seen the round of places, and how fast it may still be climbing
   over the second half (a least-squares line through the minute samples) */
export const CEIL = {heapMB: 150, canvasMpx: 95, towns: 3, heapSlope: 4, canvasSlope: 4, from: 180, roundK: 1.25, roundHeap: 15, roundCv: 8};
/* (the round of places is walked again and again: once a second round has begun, each round's peak is held to the first
   round's, roundK times and a little; a slope over a short watch reads the round's own order, big cities late, as growth) */
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const slope = pts => { const n = pts.length; if (n < 3) return 0; const mx = pts.reduce((a, p) => a + p[0], 0)/n, my = pts.reduce((a, p) => a + p[1], 0)/n;
  let sxy = 0, sxx = 0; for (const [x, y] of pts){ sxy += (x - mx)*(y - my); sxx += (x - mx)**2; } return sxx ? sxy/sxx : 0; };
/* a long watch's samples judged: [{t (s), heap (MB), cvMP (Mpx), towns: []}] -> findings */
export function judge(rows, C = CEIL){
  const out = [], late = rows.filter(r => r.t >= C.from); if (late.length < 3) return [setupFail('memory', `too few minute samples after ${C.from} s (${late.length}): the watch did not run long enough.`, 'tools/memwatch325.cjs')];
  const half = late.slice(Math.floor(late.length/2) - (late.length % 2 ? 0 : 1)), mn = t => t/60;
  const hs = slope(half.map(r => [mn(r.t), r.heap])), cs = slope(half.map(r => [mn(r.t), r.cvMP])), hmax = Math.max(...late.map(r => r.heap)), cmax = Math.max(...late.map(r => r.cvMP)), tmax = Math.max(...rows.map(r => (r.towns || []).length));
  if (hmax > C.heapMB) out.push(F('error', 'memory', `The JS heap reached ${hmax} MB on a long watch (ceiling ${C.heapMB} MB).`, 'src/view/memtrim.js'));
  if (cmax > C.canvasMpx) out.push(F('error', 'memory', `The canvases held ${cmax} million pixels on a long watch (ceiling ${C.canvasMpx}).`, 'src/view/memtrim.js'));
  const R0 = rows.filter(r => r.round === 0 && r.t >= C.from), RL = rows.filter(r => r.round != null && r.round > 0), peak = (q, k) => Math.max(...q.map(r => r[k]));
  if (R0.length && RL.length){ const h0 = peak(R0, 'heap'), c0 = peak(R0, 'cvMP'), h1 = peak(RL, 'heap'), c1 = peak(RL, 'cvMP');
    if (h1 > h0*C.roundK + C.roundHeap) out.push(F('error', 'memory', `The heap's peak grew from ${h0} MB on the first round of places to ${h1} MB on the next (at most ${Math.round(h0*C.roundK + C.roundHeap)}): memory kept climbing.`, 'src/view/memtrim.js'));
    if (c1 > c0*C.roundK + C.roundCv) out.push(F('error', 'memory', `The canvases' peak grew from ${c0} to ${c1} million pixels from the first round of places to the next (at most ${Math.round(c0*C.roundK + C.roundCv)}): memory kept climbing.`, 'src/view/memtrim.js')); }
  else if (hs > C.heapSlope) out.push(F('error', 'memory', `The JS heap was still climbing ${hs.toFixed(1)} MB a minute over the watch's second half (at most ${C.heapSlope}).`, 'src/view/memtrim.js'));
  if (!(R0.length && RL.length) && cs > C.canvasSlope) out.push(F('error', 'memory', `The canvases' pixels were still climbing ${cs.toFixed(1)} million a minute over the watch's second half (at most ${C.canvasSlope}).`, 'src/view/memtrim.js'));
  if (tmax > C.towns) out.push(F('error', 'memory', `${tmax} towns' scenes were kept at once (at most ${C.towns}: the one shown, one opening, the next stop's).`, 'src/main.js trimTowns'));
  if (!out.length) out.push(F('info', 'memory', `A long watch held: heap at most ${hmax} MB, canvases at most ${cmax} Mpx, towns kept at most ${tmax}; ${R0.length && RL.length ? `the next round's peaks ${peak(RL, 'heap')} MB and ${peak(RL, 'cvMP')} Mpx against the first's ${peak(R0, 'heap')} and ${peak(R0, 'cvMP')}` : `late on ${hs.toFixed(1)} MB and ${cs.toFixed(1)} Mpx a minute`}.`, 'tools/memwatch325.cjs'));
  return out; }

export async function data(){
  const out = [], L = await import('../../src/gfx/lru.js'), M = await import('../../src/view/memtrim.js');
  const { PixelLru, LRU_CLOCK } = L, { MEM, MEMS, memTick, onTrim } = M;
  const keep = {...MEM, slow: {...MEM.slow}};
  try {
    // an LRU: what was asked for lately stays, idle art goes
    const C = new PixelLru('test 325', 1e9, v => v.px); LRU_CLOCK.t = 0; C.set('old', {px: 100}); C.set('shown', {px: 50}); LRU_CLOCK.t = 200; C.get('shown'); C.touch('shown');
    const freed = C.trimIdle(120); if (C.has('old') || !C.has('shown') || freed !== 100 || C.px !== 50) out.push(F('error', 'memory', `PixelLru.trimIdle let go of the wrong art (kept old ${C.has('old')}, kept shown ${C.has('shown')}, freed ${freed}).`, 'src/gfx/lru.js'));
    C.map.delete('shown'); C.px = 0; C.touch('shown', {px: 50}); if (!C.has('shown') || C.px !== 50) out.push(F('error', 'memory', 'A look drawn from a holder\'s memo was not counted again in its cache (PixelLru.touch).', 'src/gfx/lru.js'));
    C.clear();
    // the trims: a change of scene, the sweep, the valve
    let calls = []; onTrim('test325', (age, why) => { calls.push([why, age]); return 0; });
    MEM.on = true; MEM.slow.on = true; MEM.sweep = 30; MEMS.mode = null; MEMS.base = {}; MEMS.slowAt = -1e9; MEMS.slowSince = 0;
    memTick('hall', 1000, 10); calls = []; memTick('hall', 1000.1, 10); memTick('town:saltmere', 1000.2, 10);
    if (!calls.some(c => c[0] === 'scene' && c[1] === MEM.scene)) out.push(F('error', 'memory', 'A change of scene ran no trim.', 'src/view/memtrim.js memTick'));
    calls = []; memTick('town:saltmere', 1000.3 + MEM.sweep, 10); if (!calls.some(c => c[0] === 'sweep' && c[1] === MEM.idle)) out.push(F('error', 'memory', 'The sweep did not run after its interval.', 'src/view/memtrim.js memTick'));
    calls = []; memTick('town:saltmere', 1000.4 + 2*MEM.sweep, 10, true); if (!calls.some(c => c[0] === 'sweep' && c[1] === MEM.scene)) out.push(F('error', 'memory', 'With another guild\'s hall on the screen our own hall\'s art is kept as long as if it were drawn.', 'src/view/memtrim.js memTick'));
    // the valve: fast frames set the base, then slow ones for longer than MEM.slow.secs
    calls = []; let t = 2000; const tick = (secs, ms) => { for (let s = 0; s < secs; s += .05){ t += .05; memTick('town:saltmere', t, ms); } };
    tick(12, 8); tick(MEM.slow.secs*.5, 40); const early = calls.some(c => c[0] === 'slow'); tick(MEM.slow.secs + 2*MEM.slow.win, 40);
    const fired = calls.filter(c => c[0] === 'slow').length; if (early) out.push(F('error', 'memory', 'The safety valve ran before frames had been slow for its time.', 'src/view/memtrim.js'));
    if (fired !== 1) out.push(F('error', 'memory', `The safety valve ran ${fired} times on frames kept slow (once wanted, then not again within ${MEM.slow.gap} s).`, 'src/view/memtrim.js'));
    calls = []; tick(60, 40); if (calls.some(c => c[0] === 'slow')) out.push(F('error', 'memory', 'The safety valve ran again within its gap.', 'src/view/memtrim.js'));
    calls = []; t += 1000; MEMS.slowAt = -1e9; tick(60, 9); if (calls.some(c => c[0] === 'slow')) out.push(F('error', 'memory', 'The safety valve ran on frames at their usual cost.', 'src/view/memtrim.js'));
    if (MEM.idle < 60 || MEM.scene < 30 || MEM.slow.age < 30) out.push(F('error', 'memory', `A trim lets go of art drawn too lately (idle ${MEM.idle} s, scene ${MEM.scene} s, valve ${MEM.slow.age} s: at least 60, 30, 30), which would show as pop-in.`, 'src/view/memtrim.js MEM'));
  } finally { Object.assign(MEM, keep); MEMS.mode = null; MEMS.base = {}; MEMS.slowAt = -1e9; MEMS.slowSince = 0; }
  if (!out.length) out.push(F('info', 'memory', 'The trims let go only of idle art; a change of scene and the sweep trim; the safety valve runs once on frames kept slow.', 'src/view/memtrim.js'));
  return out; }

export async function stat(){
  const out = [], M = read('src/main.js'), T = read('src/view/memtrim.js'), S = read('sw.js');
  if (!/memFrame\(mode, now\)/.test(M)) out.push(F('error', 'memory', 'main.js no longer calls memFrame each drawn frame: nothing would ever be let go.', 'src/main.js'));
  if (!/onTrim\('towns'/.test(M) || !/function trimTowns\(\)/.test(M)) out.push(F('error', 'memory', 'main.js no longer trims its towns: every town opened would be kept for the session.', 'src/main.js'));
  for (const k of ["onTrim('buildings'", "onTrim('ground'", "onTrim('lights'"]) if (!M.includes(k)) out.push(F('error', 'memory', `main.js no longer registers ${k.slice(8, -1)}'s trim.`, 'src/main.js'));
  // offline play and the saves: never touched by a trim
  const code = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''), trims = code([T, ...['src/gfx/lru.js'].map(read), M.slice(M.indexOf('function townsKept'), M.indexOf('function bgLife'))].join('\n'));      // (the code, not the comments that say what is never touched)
  for (const [re, what] of [[/caches\.(delete|keys|open)/, 'the service worker\'s Cache Storage'], [/localStorage|sessionStorage/, 'local storage'], [/indexedDB|keepBackup|keepLast/, 'IndexedDB (the backups)'], [/serviceWorker/, 'the service worker']])
    if (re.test(trims)) out.push(F('error', 'memory', `A memory trim touches ${what}: offline play and the saves must never be let go.`, 'src/view/memtrim.js'));
  if (!/SHELL\b/.test(S) || !S.includes("'src/view/memtrim.js'")) out.push(F('error', 'memory', 'sw.js does not list src/view/memtrim.js in SHELL: the game would not load offline.', 'sw.js'));
  if (!out.length) out.push(F('info', 'memory', 'main.js trims its towns and the caches on every trim; no trim touches the offline shell or the saves.', 'src/main.js'));
  return out; }

export async function live(o = {}){
  const port = process.env.PORT; if (!port) return [F('info', 'memory', 'The long watch was skipped (serve the folder and set PORT to include it).', 'tools/memwatch325.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'memory', `No game server on port ${port}: the long watch was skipped.`, 'tools/memwatch325.cjs')]; }
  const min = o.min || +(process.env.MEMWATCH_MIN || 10), file = `/tmp/police-memwatch325-${port}-${process.pid}.json`;
  try { execSync(`node tools/memwatch325.cjs ${port} ${min} ${file}`, {cwd: ROOT, timeout: (min + 12)*60000, stdio: 'pipe', env: Object.assign({}, process.env, {OFFLINE: '1', POP: '1', MEMFAST: process.env.MEMFAST || '6', STEP: process.env.STEP || '15', TRACE: '0'})}); }
  catch (e){ return [F('error', 'police', `tools/memwatch325.cjs failed: ${String(e.stderr || e.message).slice(0, 300)}`, 'tools/memwatch325.cjs')]; }
  if (!fs.existsSync(file)) return [setupFail('memory', 'tools/memwatch325.cjs wrote no results.', 'tools/memwatch325.cjs')];
  const J = JSON.parse(fs.readFileSync(file, 'utf8')), out = judge(J.rows, Object.assign({}, CEIL, {from: Math.min(CEIL.from, min*20)}));
  for (const e of (J.errs || []).slice(0, 5)) out.push(F('error', 'memory', `A page error on the long watch: ${e.slice(0, 160)}`, 'tools/memwatch325.cjs'));
  if (!J.pops || !J.pops.length) out.push(setupFail('memory', 'the screens were not read round the fullest trim.', 'tools/memwatch325.cjs popCheck'));
  else for (const P of J.pops){ const lim = Math.max(P.still*2 + 50, P.px*.002); if (P.trim > lim) out.push(F('error', 'memory', `${P.what}: the fullest trim changed ${P.trim} pixels of a paused screen (${P.still} change on their own; at most ${Math.round(lim)}): something on the screen was let go and popped.`, 'src/view/memtrim.js'));
    else out.push(F('info', 'memory', `${P.what}: the fullest trim left a paused screen as it was (${P.trim} pixels, ${P.still} on their own).`, 'tools/memwatch325.cjs')); }
  const O = J.offline; if (!O) out.push(setupFail('memory', 'the offline play after the watch did not run.', 'tools/memwatch325.cjs'));
  else if (!O.ok) out.push(F('error', 'memory', `After a full trim the game did not load and play with the network cut: ${O.why}.`, 'sw.js'));
  else out.push(F('info', 'memory', `After a full trim the game loaded and played with the network cut (${O.why}; caches ${O.sw}).`, 'sw.js'));
  return out; }

/* the canary: a watch that keeps climbing and one that holds */
export function canary(){ const up = [], flat = []; for (let m = 0; m <= 10; m++){ up.push({t: m*60, heap: 60 + m*6, cvMP: 40 + m*5, towns: ['a', 'b', 'c', 'd', 'e'].slice(0, Math.min(5, m))}); flat.push({t: m*60, heap: 70 + (m % 2), cvMP: 50 + (m % 3)*.5, towns: ['a', 'b']}); }
  const bad = judge(up).filter(f => f.sev === 'error').length, good = judge(flat).filter(f => f.sev === 'error').length; return bad >= 3 && good === 0; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await data(), ...await stat(), ...(process.argv.includes('--live') ? await live() : [])]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log('canary', canary() ? 'alive' : 'BLIND'); process.exit(r.some(f => f.sev === 'error') ? 1 : 0); }
