// temporary (449): the frame check that stood still an hour in run 52110004757, run again with a watch on it, and his size's raid here and on 447, in turn on one machine
const cp = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '../..'), PORT = +(process.argv[2] || 8765), T0 = Date.now();
const run = (t, cmd, cwd, env, lim) => { console.log(`\n######## ${t} at ${Math.round((Date.now() - T0)/1000)} s`); const r = cp.spawnSync(cmd, {shell: true, cwd, env: Object.assign({}, process.env, env), encoding: 'utf8', timeout: lim*1000, maxBuffer: 1e9}); console.log((r.stdout || '') + (r.stderr || '')); };
const W = {NODE_OPTIONS: `--require ${path.join(__dirname, 'hangwatch.cjs')}`, HANG: '150'};
for (let k = 0; Date.now() - T0 < 23*60000; k++) run('camp and arena ' + k, `GL=1 SCENES=camp,arena node tools/sceneframe.cjs ${PORT} | grep -vE 'GPU (cop|bat|pic|scr)'`, ROOT, W, 330);
