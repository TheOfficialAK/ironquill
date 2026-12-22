// The hall scenery trial (22 Dec), last look: the kept still picture switched off against on, by the game's own frame check
// and memory check. Prints only, gates nothing; removed once the trial is done.
const { execFile, spawn, execSync } = require('child_process'); const port = process.argv[2] || '8765', P2 = '8766';
execSync("rm -rf /tmp/on && mkdir /tmp/on && git archive HEAD | tar -x -C /tmp/on && sed -i 's/on: true, frame: 0, rec: null, maxDirty/on: false, frame: 0, rec: null, maxDirty/' /tmp/on/src/view/stillframe.js && grep -c 'on: false, frame: 0, rec: null' /tmp/on/src/view/stillframe.js", {stdio: 'inherit'});
const srv = spawn('python3', ['-m', 'http.server', P2], {cwd: '/tmp/on', stdio: 'ignore'}); execSync('sleep 2');
const run = (tag, pt, tool, env) => new Promise(r => execFile('node', [tool, pt], {env: Object.assign({}, process.env, {PORT: pt}, env), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 12*60e3}, (e, o, x) => { console.log('\n=== ' + tag + (e ? ' (exit ' + e.code + ')' : '')); console.log((o + (e ? x.slice(0, 300) : '')).split('\n').filter(l => /ms|MB|draws|budget|pass|FAULT|fail/i.test(l)).map(l => l.slice(0, 520)).join('\n')); r(); }));
(async () => { for (const big of ['1', '']) for (let i = 0; i < 2; i++) for (const [t, pt] of [['STILL PICTURE ON', port], ['STILL PICTURE OFF', P2]]) await run(t + (big ? ', his size' : ', ordinary size'), pt, 'tools/sceneframe.cjs', {GL: '1', BIG: big, SCENES: 'hall,estate', SLOW: '1'});
  await run('STILL PICTURE OFF: memory', P2, 'tools/memsize419.cjs', {ROUNDS: '2', DWELL: '6'}); srv.kill(); })();
