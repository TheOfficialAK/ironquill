// The big guild's hall drawn whole (22 Dec): the pictures' memory and the healing check, 420 against 421's candidate,
// the tools as they are. Prints only, gates nothing; removed after.
const { execFileSync, spawn, execSync } = require('child_process'); const port = process.argv[2] || '8765', P2 = '8766';
execSync("git fetch -q --depth 1 origin 98c0c883281623d535361265d30dc1764cea420f && rm -rf /tmp/old && mkdir /tmp/old && git archive FETCH_HEAD | tar -x -C /tmp/old", {stdio: 'inherit'});
const srv = spawn('python3', ['-m', 'http.server', P2], {cwd: '/tmp/old', stdio: 'ignore'}); execSync('sleep 2');
const run = (tag, pt, tool, env, re) => { console.log('\n=== ' + tag); let o = ''; try { o = execFileSync('node', [tool, pt], {env: Object.assign({}, process.env, {PORT: pt}, env), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 14*60e3}); } catch (e) { o = String(e.stdout || '') + String(e.stderr || '').slice(0, 600) + '\n(exit ' + e.status + ')'; }
  console.log(o.split('\n').filter(l => re.test(l)).map(l => l.slice(0, 500)).join('\n')); };
for (const [tag, pt] of [['421', port], ['420', P2]]) run(tag + ': memory', pt, 'tools/memsize419.cjs', {ROUNDS: '2', DWELL: '6'}, /MB|FAULT|error|exit/);
run('421: healing', port, 'tools/heal418.cjs', {}, /./); run('421: memory again', port, 'tools/memsize419.cjs', {ROUNDS: '1', DWELL: '6'}, /MB|FAULT|error|exit/); srv.kill();
