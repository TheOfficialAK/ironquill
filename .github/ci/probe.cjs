// The check at his size proved once more (22 Dec), started several times over, each on its own GitHub machine: 420 (ca860d3) and 421 run it
// as the release does (the raid in a page of its own, then the hall, the grounds and the map), the guild the page holds printed as it is
// measured; then the raid with 35 ms of made-up work a frame, which must fail, and a guild of 54, which must fail; the machine's
// processor and a fixed sum timed (yard), to tell its speed. Prints only. Run by .github/workflows/probe.yml.
const { execFileSync, spawn } = require('child_process'), os = require('os');
const port = process.argv[2] || '8765', bport = '8766';
const SLOWED = `(() => { const H = window.__iq.hud, d = H.draw; H.draw = function(...a){ const t = performance.now(); while (performance.now() - t < 35); return d.apply(this, a); }; return 1; })()`;
const yard = () => { const T = []; for (let r = 0; r < 7; r++){ const t = performance.now(); const m = new Map(); let s = 0; for (let i = 0; i < 4e5; i++){ m.set('k' + (i % 5000), i); s += Math.sqrt(i)*(m.get('k' + ((i*7) % 5000)) || 1); } T.push(performance.now() - t + (s === -1)); } T.sort((a, b) => a - b); return T[3].toFixed(0); };
const run = (what, cwd, prt, scenes, evalS) => { let o = ''; try { o = execFileSync('node', ['tools/sceneframe.cjs', prt], {cwd, env: Object.assign({}, process.env, {PORT: prt, GL: '1', BIG: '1', RAIDN: '31', RAIDERS: '16', SCENES: scenes}, evalS ? {POST_EVAL: evalS} : {}), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 8*60e3}); } catch (e) { o = String(e.stdout || '') + String(e.stderr || '').slice(0, 800); }
  console.log(`\n=== ${what}: ${/scene frame checks pass/.test(o) ? 'PASS' : 'FAIL'} (yard ${yard()})\n` + o.split('\n').filter(l => /drawing calls a frame|at his size:|as measured|not the guild|over its|too long|could not|not drawn|page errors|Error/.test(l)).map(l => l.slice(0, /drawing calls/.test(l) ? 90 : 400)).join('\n')); };
(async () => {
  console.log('=== machine: ' + os.cpus()[0].model + ', ' + os.cpus().length + ' cores');
  execFileSync('git', ['fetch', '-q', '--depth', '1', 'https://github.com/TheOfficialAK/ironquill.git', 'ca860d3809f80878f0137dacc762bcc5e1d1f13e']); execFileSync('git', ['worktree', 'add', '-q', '/tmp/b420', 'FETCH_HEAD']);
  const srv = spawn('python3', ['-m', 'http.server', bport], {cwd: '/tmp/b420', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 3000));
  const A = ['421', '.', port], C = ['420', '/tmp/b420', bport];
  for (const i of [1, 2]) for (const [n, d, q] of [C, A]) run(`${n}, the raid ${i}`, d, q, 'raid');
  for (const [n, d, q] of [C, A]) run(`${n}, the hall, the grounds and the map`, d, q, 'hall,estate,realm');
  for (const [n, d, q] of [C, A]) run(`${n}, the raid, 35 ms added`, d, q, 'raid', SLOWED);
  run('421, a guild of 54', '.', port, 'realm', `(() => { const H = window.__iq.guild.heroes; delete H[Object.keys(H).pop()]; return 1; })()`);
  srv.kill(); })();
