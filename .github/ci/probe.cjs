const PORT = process.argv[2]; setTimeout(() => { console.log('gave up after 4 minutes'); process.exit(0); }, 240000);
(async () => { const {chromium} = require('playwright'), b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, isMobile: true, hasTouch: true}), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const say = async n => console.log(n, JSON.stringify(await p.evaluate(() => { const S = globalThis.__IQ_START; return S && {on: S.on, scene: S.sc && S.sc.key.slice(0, 40), prev: S.prev && 'yes', card: S.cardIn, hits: S.hits.length, gate: !!S.gate}; })), errs.splice(0).join(' | ') || 'no page errors');
  await p.goto(`http://localhost:${PORT}/?start=1`); await p.waitForTimeout(3000); await say('online, 3 s');
  await p.evaluate(async () => { if (!(await navigator.serviceWorker.getRegistration())) await navigator.serviceWorker.register('./sw.js'); }); await Promise.race([p.evaluate(() => navigator.serviceWorker.ready.then(() => 1)), p.waitForTimeout(90000)]);
  console.log('worker', await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r && r.active && r.active.state))); await p.waitForTimeout(3000);
  await c.setOffline(true); require('child_process').spawnSync('pkill', ['-f', 'http.server']); await p.reload({waitUntil: 'commit'});
  for (const t of [500, 1500, 3000, 5000]){ await p.waitForTimeout(t); await say('offline, +' + t + ' ms'); } process.exit(0); })().catch(e => { console.log('failed', e.message); process.exit(0); });
