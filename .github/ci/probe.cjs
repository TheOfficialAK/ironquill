// The last probe (419): prints only. The one failed check and the raid's first let-go, on the live build beside this one.
const { execSync, spawn } = require('child_process'), port = process.argv[2] || '8765';
(async () => { execSync('git fetch --depth 1 https://github.com/TheOfficialAK/ironquill.git refs/heads/main && git worktree add /tmp/base FETCH_HEAD && git -C /tmp/base log --oneline -1', {stdio: 'inherit'});
  const srv = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/base', stdio: 'ignore'}); await new Promise(r => setTimeout(r, 1500));
  const run = (tag, args, env) => new Promise(done => { const c = spawn('node', args, {env: Object.assign({}, process.env, env)}); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); const t = setTimeout(() => c.kill(), 12*60e3); c.on('close', () => { clearTimeout(t); console.log('======== ' + tag + '\n' + o); done(); }); });
  const wash = async (tag, p) => { for (let k = 1; k <= 4; k++) await run(`${tag} white-out ${k}`, ['tools/washout116.cjs', '', '3'], {PORT: p}); };
  const pop = async (tag, p) => { for (let k = 1; k <= 2; k++) await run(`${tag} let go ${k}`, ['tools/memsize419.cjs', p], {ROUNDS: '1', DWELL: '4', SCENES: 'realm', TOP: '1', POP: 'raid,hall'}); };
  await Promise.all([wash('417', '8766'), wash('419', port), (async () => { await pop('417', '8766'); await pop('419', port); })()]); srv.kill(); })();
