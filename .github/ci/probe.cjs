// The raid check set right for the machine's speed, proved (22 Dec), started several times over, each on its own GitHub machine: 420 and 421
// run a good raid and one with 35 ms of made-up work a frame, twice each; the good must pass and the slowed fail. Prints only.
// Run by .github/workflows/probe.yml.
const { execFileSync, spawn } = require('child_process'), os = require('os');
const port = process.argv[2] || '8765', bport = '8766';
const SLOWED = `(() => { const H = window.__iq.hud, d = H.draw; H.draw = function(...a){ const t = performance.now(); while (performance.now() - t < 35); return d.apply(this, a); }; return 1; })()`;
const run = (what, cwd, prt, scenes, evalS) => { let o = ''; try { o = execFileSync('node', ['tools/sceneframe.cjs', prt], {cwd, env: Object.assign({}, process.env, {PORT: prt, GL: '1', BIG: '1', RAIDN: '31', RAIDERS: '16', SCENES: scenes}, evalS ? {POST_EVAL: evalS} : {}), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 8*60e3}); } catch (e) { o = String(e.stdout || '') + String(e.stderr || '').slice(0, 800); }
  console.log(`\n=== ${what}: ${/scene frame checks pass/.test(o) ? 'PASS' : 'FAIL'}\n` + o.split('\n').filter(l => /drawing calls a frame|at his size:|as measured|not the guild|over its|too long|could not|not drawn|page errors|Error/.test(l)).map(l => l.slice(0, /drawing calls/.test(l) ? 90 : 400)).join('\n')); };
(async () => {
  console.log('=== machine: ' + os.cpus()[0].model + ', ' + os.cpus().length + ' cores');
  execFileSync('git', ['fetch', '-q', '--depth', '1', 'https://github.com/TheOfficialAK/ironquill.git', '5322c1e954ce9d945e7db1b2399f635540a79853']); execFileSync('git', ['worktree', 'add', '-q', '/tmp/b420', 'FETCH_HEAD']);
  const srv = spawn('python3', ['-m', 'http.server', bport], {cwd: '/tmp/b420', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 3000));
  const A = ['421', '.', port], C = ['420', '/tmp/b420', bport];
  for (const i of [1, 2]) for (const [n, d, q] of [C, A]){ run(`${n}, good raid ${i}`, d, q, 'raid'); run(`${n}, slowed raid ${i}`, d, q, 'raid', SLOWED); }
  srv.kill(); })();
