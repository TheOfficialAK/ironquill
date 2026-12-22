// The big-guild probe, for the raid's work limit and the next speed step (22 Dec): prints only, never gates, changes no check.
// 1. A raid on a guild the owner's size, this build beside the build before the still picture's second pass (BASE), five of each in turn, and
//    in each how much of the frame's own time was spent inside the graphics chip's calls (on these machines a software chip:
//    a wait there is the machine's, not the game's).
// 2. The same raid with the kept picture turned on by the probe alone, to tell what it would save there.
// 3. The hall and the grounds by the drawing's stages: the draw list built ('marks'), sorted and drawn ('pieces'), the light, the glows.
// Run by .github/workflows/probe.yml.
const { execFileSync, spawn } = require('child_process');
const port = process.argv[2] || '8765', BASE = '65383e470ce96823bcca1bd44809e525a591508b', bport = '8766';
/* in the page: time inside the chip's calls, and the stages between the frame guard's marks, a frame at a time, all without the wait */
const EVAL = still => `(() => { const now = () => performance.now(), C = globalThis.__IQ_COUNT, M = globalThis.__IQ_FM; let gl = 0, deep = 0, t0 = 0, g0 = 0, cur = C.cur, ct = 0, cg = 0, ph = {}; const F = [];
  const P = WebGL2RenderingContext.prototype; for (const k of Object.getOwnPropertyNames(P)){ const D = Object.getOwnPropertyDescriptor(P, k); if (!D || typeof D.value !== 'function' || k === 'constructor') continue; const f = D.value;
    P[k] = function(...a){ if (deep) return f.apply(this, a); deep = 1; const t = now(); try { return f.apply(this, a); } finally { gl += now() - t; deep = 0; } }; }
  const lap = () => { const t = now(); if (cur) ph[cur] = (ph[cur] || 0) + (t - ct) - (gl - cg); ct = t; cg = gl; };
  Object.defineProperty(C, 'cur', {get: () => cur, set: v => { lap(); cur = v; }, configurable: true});
  let ft = M.t0; Object.defineProperty(M, 't0', {get: () => ft, set: v => { ft = v; g0 = gl; ph = {}; ct = now(); cg = gl; }, configurable: true});
  const push = M.ms.push; M.ms.push = function(v){ lap(); F.push({v, gl: gl - g0, ph}); if (F.length > 400) F.shift(); return push.call(this, v); };
  ${still ? "setInterval(() => { const r = window.__iq.raidRun; if (r) r.still = true; }, 30);" : ''}
  let cams = 0, camN = 0, last = ''; const cam = () => { const h = window.__iq.raidRun; if (h && h.cam){ const s = h.cam.map(v => v.toFixed(3)).join(); camN++; if (s === last) cams++; last = s; } requestAnimationFrame(cam); }; requestAnimationFrame(cam);
  globalThis.__IQ_PROBE = () => { const med = A => { A = A.slice().sort((a, b) => a - b); return A.length ? A[A.length >> 1].toFixed(1) : '-'; }, L = F.splice(0), ks = new Set(); for (const f of L) for (const k in f.ph) ks.add(k);
    const n = {}; for (const f of L) n[Math.round(f.v)] = 1; const N = globalThis.__IQ_STILLFRAME.n;
    return L.length + ' frames, work ' + med(L.map(f => f.v)) + ', in the chip\\'s calls ' + med(L.map(f => f.gl)) + ', without them ' + med(L.map(f => f.v - f.gl)) + ' (p25 to p75 ' + ['.25', '.75'].map(q => { const A = L.map(f => f.v - f.gl).sort((a, b) => a - b); return A.length ? A[Math.floor(A.length*q)].toFixed(1) : '-'; }).join(' to ') + '); stages without them: ' + [...ks].map(k => [k, med(L.map(f => f.ph[k] || 0))]).sort((a, b) => b[1] - a[1]).map(k => k.join(' ')).join(', ') + '; camera still ' + cams + ' of ' + camN + '; kept picture ' + JSON.stringify(N); };
  return 1; })()`;
const run = (env, label, cwd, still) => { console.log('\n=== ' + label); let o = ''; try { o = execFileSync('node', ['tools/sceneframe.cjs'], {cwd, env: Object.assign({}, process.env, {GL: '1', BIG: '1', INFO: '1', RAIDN: '31', RAIDERS: '16', POST_EVAL: EVAL(still)}, env), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 6*60e3}); } catch (e) { o = String(e.stdout || '') + String(e.stderr || '').slice(0, 1500) + '\n(exit ' + e.status + ')'; }
  console.log(o.split('\n').filter(l => /^\w+ .*drawing calls|probe:|at his size|still frame|pieces \(|layers a frame|rror|exit|not /.test(l)).map(l => l.slice(0, 900)).join('\n')); };
(async () => {
  try { execFileSync('git', ['fetch', '--depth', '1', 'https://github.com/TheOfficialAK/ironquill.git', BASE], {stdio: 'inherit'}); execFileSync('git', ['worktree', 'add', '/tmp/base', 'FETCH_HEAD'], {stdio: 'inherit'}); } catch (e) { console.log('base not fetched: ' + e.message); return; }
  const srv = spawn('python3', ['-m', 'http.server', bport], {cwd: '/tmp/base', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 3000)); const R = {SCENES: 'raid'};
  run({PORT: port, SCENES: 'hall,estate'}, 'hall and grounds, by stage');
  for (let i = 1; i <= 5; i++){ run(Object.assign({PORT: port}, R), 'raid, THIS BUILD ' + i); run(Object.assign({PORT: bport}, R), 'raid, BEFORE ' + i); if (i % 2) run(Object.assign({PORT: port}, R), 'raid, THIS BUILD with the kept picture on ' + i, undefined, true); }
  srv.kill(); })();
