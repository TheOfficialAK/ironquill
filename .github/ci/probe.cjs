// temporary (428): Brann's armour looked at and measured, this branch and 426 side by side, the chip drawing; removed before the build
const {spawn, execSync} = require('child_process'), path = require('path'), P = process.argv[2] || '8765', ROOT = path.join(__dirname, '../..'), OLD = '/tmp/t426';
execSync(`git fetch -q --depth 1 https://github.com/TheOfficialAK/ironquill eaf1f79b1 2>/dev/null || git fetch -q --depth 1 https://github.com/TheOfficialAK/ironquill main; git worktree add -q --detach ${OLD} FETCH_HEAD; git -C ${OLD} log --oneline -1`, {cwd: ROOT, stdio: 'inherit', shell: '/bin/bash'});
spawn('python3', ['-m', 'http.server', '8766'], {cwd: OLD, stdio: 'ignore', detached: true}).unref();
const run = (f, a, env, cwd) => new Promise(r => { const c = spawn('node', [f, ...a], {cwd, env: {...process.env, ...env}}); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); setTimeout(() => c.kill('SIGKILL'), 12*60000).unref(); c.on('close', () => { console.log(o); r(); }); });
(async () => { await new Promise(r => setTimeout(r, 2500)); const see = path.join(__dirname, 'see.cjs');
  await run(see, [P], {TAG: 'new', TREE: ROOT}, ROOT); await run(see, ['8766'], {TAG: 'old', TREE: OLD}, OLD);
  const M = {SCENES: 'hall,dungeon:cinderfield,heroes', ROUNDS: '1', DWELL: '10', TOP: '4', LIMIT: '0'}; console.log('MEM new'); await run(path.join(ROOT, 'tools/memsize419.cjs'), [P], M, ROOT); console.log('MEM old'); await run(path.join(OLD, 'tools/memsize419.cjs'), ['8766'], M, OLD); process.exit(0); })();
