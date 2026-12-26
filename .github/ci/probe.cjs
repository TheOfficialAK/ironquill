/* temporary: the watched fights left and come back to, on this branch and on the live build */
const { spawnSync, spawn } = require('child_process'), fs = require('fs'), path = require('path'), PORT = process.argv[2];
const sh = (c, min) => { const r = spawnSync('sh', ['-c', c], {encoding: 'utf8', timeout: min*60000, maxBuffer: 1e8, env: process.env}); console.log(`== ${c} ${r.status}\n${(r.stdout || '').slice(-6000)}${(r.stderr || '').slice(-1500)}`); };
const send = d => { for (const f of fs.existsSync(d) ? fs.readdirSync(d) : []){ const b = fs.readFileSync(path.join(d, f)).toString('base64'); console.log(`#PIC ${f} ${b.length}`); for (let i = 0; i < b.length; i += 4000) console.log('#B ' + b.slice(i, i + 4000)); console.log('#END'); } };
sh('git fetch -q --depth 1 origin main && git worktree add -q /tmp/live FETCH_HEAD && cp tools/awayfight.cjs /tmp/live/tools/', 2);
const S = spawn('python3', ['-m', 'http.server', '8799'], {cwd: '/tmp/live', stdio: 'ignore'}); sh('sleep 2', 1);
sh(`node tools/awayfight.cjs ${PORT} /tmp/s1`, 12); sh('cd /tmp/live && node tools/awayfight.cjs 8799 /tmp/s0', 8); S.kill();
for (const f of ['paused-after.png', 'paused-left.png']) if (fs.existsSync('/tmp/s0/' + f)) fs.copyFileSync('/tmp/s0/' + f, '/tmp/s1/live-' + f); send('/tmp/s1');
