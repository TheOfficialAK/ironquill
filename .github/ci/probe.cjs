// The last probe (419): prints only. A paused raid and hall read byte for byte, on the live build beside this one.
const { execSync, spawn } = require('child_process'), port = process.argv[2] || '8765';
(async () => { execSync('git fetch --depth 1 https://github.com/TheOfficialAK/ironquill.git refs/heads/main && git worktree add /tmp/base FETCH_HEAD', {stdio: 'ignore'});
  const srv = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/base', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 1500));
  const run = (tag, p, sc) => new Promise(done => { const c = spawn('node', ['tools/memsize419.cjs', p], {env: Object.assign({}, process.env, {ROUNDS: '1', DWELL: '3', SCENES: 'realm', TOP: '1', STILLS: sc})}); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); const t = setTimeout(() => c.kill(), 9*60e3); c.on('close', () => { clearTimeout(t); console.log('======== ' + tag + '\n' + o.split('\n').filter(l => /paused|Error|at /.test(l)).join('\n')); done(); }); });
  await Promise.all([run('417', '8766', 'raid,hall'), run('419', port, 'raid,hall')]); srv.kill(); })();
