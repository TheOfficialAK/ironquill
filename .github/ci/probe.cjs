// probe (417): the raid's redraw after a sheet closes, on this build twice and on main (416) twice; and the warps
const { spawnSync, spawn } = require('child_process');
const run = (cmd, args, env, cwd) => { const r = spawnSync(cmd, args, {env: Object.assign({}, process.env, env || {}), cwd: cwd || process.cwd(), encoding: 'utf8', timeout: 900000}); console.log(`== ${cmd} ${args.join(' ')} ${JSON.stringify(env || {})} ${cwd || ''} exit ${r.status}`); console.log((r.stdout || '') + (r.stderr || '').slice(-2000)); };
const port = process.argv[2];
run('node', ['tools/warp416.cjs', port]);
for (let i = 0; i < 2; i++) run('node', ['tools/sceneframe.cjs', port], {SCENES: 'raid'});
run('git', ['fetch', '--depth=1', 'https://github.com/TheOfficialAK/ironquill.git', 'main']);
run('git', ['worktree', 'add', '/tmp/m416', 'FETCH_HEAD']);
const srv = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/m416', stdio: 'ignore', detached: true});
spawnSync('sleep', ['3']);
for (let i = 0; i < 2; i++) run('node', ['tools/sceneframe.cjs', '8766'], {SCENES: 'raid'}, '/tmp/m416');
process.kill(-srv.pid);
