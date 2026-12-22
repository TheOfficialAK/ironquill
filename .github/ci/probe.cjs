// Does the raid's own-work number hold from one GitHub machine to the next (22 Dec)? Started several times over, each on its own machine:
// the check's first form (4cc627c) and its mended one (77e5baa) in turn on the same game, the whole release check in its own order as it
// is and with 35 ms of made-up work a frame; the machine's processor and a fixed sum timed, to tell its speed.
// Prints only. Run by .github/workflows/probe.yml. (The earlier proof is at 60b81b4.)
const { execFileSync, spawn } = require('child_process'), os = require('os');
const port = process.argv[2] || '8765', bport = '8766';
const SLOWED = `(() => { const H = window.__iq.hud, d = H.draw; H.draw = function(...a){ const t = performance.now(); while (performance.now() - t < 35); return d.apply(this, a); }; return 1; })()`;
const yard = () => { const T = []; for (let r = 0; r < 7; r++){ const t = performance.now(); const m = new Map(); let s = 0; for (let i = 0; i < 4e5; i++){ m.set('k' + (i % 5000), i); s += Math.sqrt(i)*(m.get('k' + ((i*7) % 5000)) || 1); } T.push(performance.now() - t + (s === -1)); } T.sort((a, b) => a - b); return T[3].toFixed(0); };
const run = (what, cwd, prt, scenes, evalS) => { let o = ''; try { o = execFileSync('node', ['tools/sceneframe.cjs', prt], {cwd, env: Object.assign({}, process.env, {PORT: prt, GL: '1', BIG: '1', RAIDN: '31', RAIDERS: '16', SCENES: scenes}, evalS ? {POST_EVAL: evalS} : {}), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 8*60e3}); } catch (e) { o = String(e.stdout || '') + String(e.stderr || '').slice(0, 800); }
  console.log(`\n=== ${what}: ${/scene frame checks pass/.test(o) ? 'PASS' : 'FAIL'} (yard ${yard()})\n` + o.split('\n').filter(l => /drawing calls a frame|at his size:|over its|too long|could not|not drawn|page errors|Error/.test(l)).map(l => l.slice(0, /drawing calls/.test(l) ? 90 : 400)).join('\n')); };
(async () => {
  console.log('=== machine: ' + os.cpus()[0].model + ', ' + os.cpus().length + ' cores');
  const get = (sha, dir) => { execFileSync('git', ['fetch', '-q', '--depth', '1', 'https://github.com/TheOfficialAK/ironquill.git', sha]); execFileSync('git', ['worktree', 'add', '-q', dir, 'FETCH_HEAD']); };
  get('4cc627cdf1e5d2af0d1c4ab880d29bf9a74fcabc', '/tmp/first'); get('77e5baaf736b7ef10757e1e35f1cfe35221879c7', '/tmp/mended');
  const srv = spawn('python3', ['-m', 'http.server', bport], {cwd: '/tmp/mended', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 3000));
  for (let i = 1; i <= 2; i++){ run('raid, the first form ' + i, '/tmp/first', bport, 'raid'); run('raid, the mended form ' + i, '/tmp/mended', bport, 'raid'); }
  run('421, the whole release check', '.', port, 'hall,estate,raid,realm'); run('421, the whole release check, 35 ms added', '.', port, 'hall,estate,raid,realm', SLOWED);
  srv.kill(); })();
