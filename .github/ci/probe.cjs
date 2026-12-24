// temporary (429's start read again beside 428's); removed before the build
const {execSync: x, spawn} = require('child_process'); const PORT = process.argv[2], run = (c, env = {}) => { console.log('$ ' + c); try { console.log(x(c, {encoding: 'utf8', env: {...process.env, ...env}, timeout: 400000, stdio: ['ignore', 'pipe', 'pipe']})); } catch (e) { console.log('EXIT ' + e.status + '\n' + (e.stdout || '') + (e.stderr || '')); } };
run('git fetch -q --depth 1 origin ff0741d7b1507ba7982c9a420115cb20d95426c5; rm -rf /tmp/old && git worktree add -q /tmp/old FETCH_HEAD && git -C /tmp/old log --oneline -1');
const s = spawn('python3', ['-m', 'http.server', '8790'], {cwd: '/tmp/old', stdio: 'ignore'}); x('sleep 2');
for (let i = 0; i < 5; i++) for (const [n, p] of (i % 2 ? [['429', PORT], ['428', '8790']] : [['428', '8790'], ['429', PORT]])){ console.log('== ' + n); run('node tools/startperf.cjs 5 4', {PORT: p}); }
s.kill(); run('node tools/startcold.cjs ' + PORT); process.exit(0);
