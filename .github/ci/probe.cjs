// temporary (449): the frame check that stood still an hour in run 52110004757, run again with a watch on it, and his size's raid here and on 447, in turn on one machine
const cp = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '../..'), PORT = +(process.argv[2] || 8765), T0 = Date.now();
const run = (t, cmd, cwd, env, lim) => { console.log(`\n######## ${t} at ${Math.round((Date.now() - T0)/1000)} s`); const r = cp.spawnSync(cmd, {shell: true, cwd, env: Object.assign({}, process.env, env), encoding: 'utf8', timeout: lim*1000, maxBuffer: 1e9}); console.log((r.stdout || '') + (r.stderr || '')); };
cp.execSync('git init -q /tmp/base');
const W = {NODE_OPTIONS: `--require ${path.join(__dirname, 'hangwatch.cjs')}`, HANG: '300'};
run('449 fights', `GL=1 node tools/sceneframe.cjs ${PORT}`, ROOT, W, 1000);
cp.execSync(`cd /tmp/base && git fetch -q --depth 1 https://github.com/TheOfficialAK/ironquill 079eaebba27d6dfe704af8fb9139fc6a7dae8123 && git checkout -q FETCH_HEAD`, {stdio: 'inherit'});
cp.spawn('python3', ['-m', 'http.server', String(PORT + 1)], {cwd: '/tmp/base', stdio: 'ignore', detached: true}).unref();
for (const [t, d, p] of [['449 raid', ROOT, PORT], ['447 raid', '/tmp/base', PORT + 1], ['449 raid', ROOT, PORT], ['447 raid', '/tmp/base', PORT + 1]]) run(t, `BIG=1 GL=1 SCENES=raid RAIDN=31 RAIDERS=16 node tools/sceneframe.cjs ${p}`, d, W, 300);
