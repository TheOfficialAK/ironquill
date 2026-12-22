// The raid's new speed check proved (22 Dec; framebudget.js BIG.raid `own`, tools/sceneframe.cjs ownWork): the release check's own run at
// the owner's size, this build and the 420 build (the commit named below) with nothing changed, which must pass each time; then with 35 ms
// of made-up work in every frame, which must fail; then with 60 ms of waiting put inside the chip's calls, which must pass.
// Run by .github/workflows/probe.yml. (Earlier probes: the raid's stages at 0e6ed3d, the kept pieces' memory at 9ecb1b1.)
const { execFileSync, spawn } = require('child_process');
const port = process.argv[2] || '8765', B420 = '4cc627cdf1e5d2af0d1c4ab880d29bf9a74fcabc', bport = '8766';
const SLOWED = `(() => { const H = window.__iq.hud, d = H.draw; H.draw = function(...a){ const t = performance.now(); while (performance.now() - t < 35); return d.apply(this, a); }; return 1; })()`;
const CHIP = `(() => { const H = window.__iq.hud, d = H.draw; let due = 0; H.draw = function(...a){ due = 1; return d.apply(this, a); };
  const P = WebGL2RenderingContext.prototype; for (const k of ['drawElements', 'drawArrays']){ const f = P[k]; P[k] = function(...a){ if (due){ due = 0; const t = performance.now(); while (performance.now() - t < 60); } return f.apply(this, a); }; } return 1; })()`;
let wrong = 0;
const run = (what, cwd, prt, scenes, evalS, pass) => { let o = '', ok = true; try { o = execFileSync('node', ['tools/sceneframe.cjs', prt], {cwd, env: Object.assign({}, process.env, {PORT: prt, GL: '1', BIG: '1', RAIDN: '31', RAIDERS: '16', SCENES: scenes}, evalS ? {POST_EVAL: evalS} : {}), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 8*60e3}); } catch (e) { ok = false; o = String(e.stdout || '') + String(e.stderr || '').slice(0, 800); }
  ok = ok && /scene frame checks pass/.test(o); if (ok !== pass) wrong++;
  console.log(`\n=== ${what}: ${ok ? 'PASS' : 'FAIL'}${ok === pass ? '' : ' (NOT AS IT SHOULD BE)'}\n` + o.split('\n').filter(l => /at his size:|over its|too long|could not|not drawn|page errors|checks pass|Error/.test(l)).map(l => l.slice(0, 400)).join('\n')); };
(async () => {
  try { execFileSync('git', ['fetch', '--depth', '1', 'https://github.com/TheOfficialAK/ironquill.git', B420], {stdio: 'inherit'}); execFileSync('git', ['worktree', 'add', '/tmp/base', 'FETCH_HEAD'], {stdio: 'inherit'}); } catch (e) { console.log('the 420 build not fetched: ' + e.message); return; }
  const srv = spawn('python3', ['-m', 'http.server', bport], {cwd: '/tmp/base', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 3000));
  const A = ['421', '.', port], C = ['420', '/tmp/base', bport], all = 'hall,estate,raid,realm';
  for (const [n, d, q] of [A, C]) run(`${n}, the whole release check`, d, q, all, null, true);
  for (let i = 1; i <= 4; i++) for (const [n, d, q] of [A, C]) run(`${n}, the raid alone, ${i}`, d, q, 'raid', null, true);
  for (const [n, d, q] of [A, C, A]) run(`${n}, 35 ms of work added`, d, q, 'raid', SLOWED, false);
  for (const [n, d, q] of [A, C]) run(`${n}, 60 ms of chip waiting added`, d, q, 'raid', CHIP, true);
  console.log('\nnot as they should be: ' + wrong); srv.kill(); })();
