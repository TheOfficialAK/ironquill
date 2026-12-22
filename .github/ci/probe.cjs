// The hall scenery trial (22 Dec): a probe, prints only, gates nothing. The game's pictures and the healing check with the
// switch off and on: the tools as they are, on two served copies that differ only in the switch. Removed once the trial is done.
const { execFileSync, spawn, execSync } = require('child_process'); const port = process.argv[2] || '8765', P2 = '8766';
execSync("rm -rf /tmp/on && mkdir /tmp/on && git archive HEAD | tar -x -C /tmp/on && sed -i 's/__IQ_SCN = {on: false/__IQ_SCN = {on: true/' /tmp/on/src/view/hallscene.js && sed -i \"/try { SCN.on = /d\" /tmp/on/src/view/hallscene.js && grep -c '__IQ_SCN = {on: true' /tmp/on/src/view/hallscene.js", {stdio: 'inherit'});
const srv = spawn('python3', ['-m', 'http.server', P2], {cwd: '/tmp/on', stdio: 'ignore'}); execSync('sleep 2');
const run = (tag, pt, tool, env, re) => { console.log('\n=== ' + tag); let o = ''; try { o = execFileSync('node', [tool, pt], {env: Object.assign({}, process.env, {PORT: pt}, env), encoding: 'utf8', maxBuffer: 1 << 26, timeout: 14*60e3}); } catch (e) { o = String(e.stdout || '') + String(e.stderr || '').slice(0, 600) + '\n(exit ' + e.status + ')'; }
  console.log(o.split('\n').filter(l => re.test(l)).map(l => l.slice(0, 500)).join('\n')); };
for (const [tag, pt] of [['TODAY', port], ['KEPT ON THE CHIP', P2]]){ run(tag + ': memory', pt, 'tools/memsize419.cjs', {ROUNDS: '2', DWELL: '6'}, /MB|FAULT|error|exit/); run(tag + ': healing', pt, 'tools/heal418.cjs', {}, /./); }
srv.kill();
