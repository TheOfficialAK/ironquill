/* temporary: a raid's frame before and after the waste taken out, on the same machine, at his size on the chip */
const { spawnSync, spawn } = require('child_process'); const PORT = process.argv[2] || '8765';
const run = (n, f, a, env, cwd) => { console.log(`##### ${n} ${f} ${env.SCENES || ''} ${env.MONS || ''}`); const r = spawnSync('node', [f, ...a], {cwd, env: Object.assign({}, process.env, env), encoding: 'utf8', timeout: 9*60000, maxBuffer: 1 << 28}); console.log((r.stdout || '').split('\n').filter(l => !l.startsWith('ROWS')).map(l => l.slice(0, 3000)).join('\n') + (r.stderr || '').slice(0, 800)); };
const sh = c => { const r = spawnSync('bash', ['-c', c], {encoding: 'utf8'}); console.log(c + ' -> ' + r.status + ' ' + (r.stderr || '').slice(0, 300)); };
sh('git fetch -q --depth 1 origin 834fb4b27cb7bb98d7aee9a2a72b40d43100751d; git worktree add -f /tmp/before 834fb4b27cb7bb98d7aee9a2a72b40d43100751d');
const before = '/tmp/before'; if (process.env.NODE_PATH == null) sh('ln -sfn "$PWD/node_modules" /tmp/before/node_modules');
const srv = spawn('python3', ['-m', 'http.server', '8799'], {cwd: before, stdio: 'ignore'});
run('AFTER', 'tools/scratch419.cjs', [PORT], {});
const F = {GL: '1', BIG: '1', INFO: '1', CPUPROF: '1', LINEPROF: '1', RAIDN: '14', RAIDERS: '14', WARM: '12'};
setTimeout(() => { for (const E of [{SCENES: 'hall@night,siege@night'}, {SCENES: 'siege@night', MONS: 'horde'}]){ run('BEFORE', 'tools/sceneframe.cjs', ['8799'], Object.assign({}, F, E), before); run('AFTER', 'tools/sceneframe.cjs', [PORT], Object.assign({}, F, E)); } srv.kill(); process.exit(0); }, 2000);
