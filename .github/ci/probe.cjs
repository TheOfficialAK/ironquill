const {execSync: x, spawn} = require('child_process'); const PORT = process.argv[2], run = (c, env = {}) => { console.log('$ ' + c); try { console.log(x(c, {encoding: 'utf8', env: {...process.env, ...env}, timeout: 600000, stdio: ['ignore', 'pipe', 'pipe']})); } catch (e) { console.log('EXIT ' + e.status + '\n' + (e.stdout || '') + (e.stderr || '')); } };
run('node tools/startcold.cjs ' + PORT);
run('git fetch -q --depth 1 origin 67835dc334b8fc48174ef10b4ebc5cc0f15db1df || git fetch -q --depth 1 origin main; rm -rf /tmp/old && git worktree add -q /tmp/old FETCH_HEAD && git -C /tmp/old log --oneline -1');
const s = spawn('python3', ['-m', 'http.server', '8790'], {cwd: '/tmp/old', stdio: 'ignore'}); x('sleep 2');
for (let i = 0; i < 2; i++) for (const [n, p] of [['before', '8790'], ['after', PORT]]){ console.log('== ' + n); run('node tools/startperf.cjs 5 4', {PORT: p}); }
s.kill();
(async () => { const {chromium} = require('playwright'), b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, isMobile: true, hasTouch: true}), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&start=1`); await p.waitForFunction(() => navigator.serviceWorker.ready.then(() => true)); await p.waitForTimeout(6000); await c.setOffline(true); await p.reload(); await p.waitForTimeout(5000);
  console.log('offline', JSON.stringify(await p.evaluate(() => { const S = globalThis.__IQ_START; return {on: S.on, scene: S.sc && S.sc.key, prev: S.prev, card: S.cardIn, hits: S.hits.length, ready: S.ready}; })), errs.join(' | ') || 'no page errors'); await b.close(); })().catch(e => console.log('offline failed', e.message));
