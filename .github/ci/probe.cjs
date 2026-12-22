// probe (418): the pictures lost and healed on this build; a doorway's light at the same moment with the old bands and the new
const { spawnSync } = require('child_process'), fs = require('fs'); const { chromium } = require('playwright');
const run = (cmd, args, env) => { const r = spawnSync(cmd, args, {env: Object.assign({}, process.env, env || {}), encoding: 'utf8', timeout: 500000}); console.log(`== ${cmd} ${args.join(' ')} exit ${r.status}`); console.log((r.stdout || '').slice(-6000) + (r.stderr || '').slice(-2000)); };
const port = process.argv[2];
(async () => {
  fs.mkdirSync('/tmp/s', {recursive: true});
  run('node', ['tools/heal418.cjs', port, '/tmp/s/new']);
  const old = spawnSync('curl', ['-sSf', 'https://raw.githubusercontent.com/TheOfficialAK/ironquill/ae7d717b384201c6fcd8015249510f45df4efe87/src/view/lightcast.js'], {encoding: 'utf8'}).stdout; console.log('old bytes', old.length);
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForTimeout(3000);
  for (const [i, site] of ['palewatch', 'orra', 'hollowmere'].entries()){ try {
    const s = await p.evaluate(site => { const q = window.__iq; q.setSpeed(0); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} let k = 0; while (!q.run && k++ < 300) q.advance(300);
      for (let seed = 7; seed < 20; seed++){ q.testRun({seed: seed*31, site, weather: null}); const r = q.run; for (let k = 0; k < 900 && !r.result; k++){ q.step(4); const h = r.heroes.find(h => h.alive), x = Math.floor(h.x), y = Math.floor(h.y), W = r.d.W, w = (a, b) => { const v = r.d.t ? r.d.t[b*W + a] : null; return v; };
        const n = r.d.rooms.filter(R => (Math.abs(h.x - R.x) < 1 || Math.abs(h.x - R.x - R.w) < 1) && h.y > R.y && h.y < R.y + R.h || (Math.abs(h.y - R.y) < 1 || Math.abs(h.y - R.y - R.h) < 1) && h.x > R.x && h.x < R.x + R.w).length; if (n && r.t > 30 && !r.foes.some(f => f.alive && f.aware)) return {seed, tick: r.tick, x: h.x, y: h.y}; } } return null; }, site); console.log(site, JSON.stringify(s)); if (!s) continue;
    await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.hud.banner = null; q.hud.toast = null; q.zoom(1.6, 'run'); q.step(1); }); await p.waitForTimeout(3500);
    const key = await p.evaluate(() => Object.keys(localStorage)); fs.mkdirSync('/tmp/s/door', {recursive: true});
    const go = async n => { await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.hud.modal = null; q.hud.banner = null; q.hud.note = null; q.zoom(1.6, 'run'); }); await p.waitForTimeout(2500); await p.screenshot({path: `/tmp/s/door/${i}-${n}.png`}); console.log(n, await p.evaluate(() => window.__iq.run && window.__iq.run.tick)); };
    await p.reload(); await p.waitForTimeout(4000); await go('new');
    await p.route('**/src/view/lightcast.js*', r => r.fulfill({contentType: 'text/javascript', body: old})); await p.reload(); await p.waitForTimeout(4000); await go('old'); await p.unroute('**/src/view/lightcast.js*'); await p.reload(); await p.waitForTimeout(3000);
  } catch (e){ console.log(site, String(e.stack || e).slice(0, 400)); } }
  const p2 = await (await b.newContext({viewport: {width: 402, height: 874}})).newPage();
  for (const d of ['new', 'door']){ let L = []; try { L = fs.readdirSync('/tmp/s/' + d); } catch (e) {} for (const f of L.filter(f => /\.(png|jpg)$/.test(f))){ const q = '/tmp/s/' + d + '/' + f;
    await p2.setContent(`<body style="margin:0"><img style="width:402px" src="data:image/${/png/.test(f) ? 'png' : 'jpeg'};base64,${fs.readFileSync(q).toString('base64')}">`); await p2.waitForTimeout(200);
    const s = (await p2.screenshot({type: 'jpeg', quality: 60})).toString('base64'); for (let i = 0; i < s.length; i += 4000) console.log(`IMG ${d}/${f} ${s.slice(i, i + 4000)}`); } }
  await b.close();
})();
