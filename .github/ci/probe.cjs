// place7 pictures: the realm map where a windmill moved to a rise and a ring of standing stones in a hollow became a
// ruined tower, on main (before) and the branch (after), at iPhone 16 Pro size (402 x 874 CSS px, 3x) with WebGL on.
const { chromium } = require('playwright'), fs = require('fs');
const [PA, PB, DIR] = [process.argv[2] || '8765', process.argv[3] || '8766', process.argv[4] || '/tmp/shots'];
const SPOTS = [['mill', 2055, 1510, 2.4], ['ring', 614, 1551, 2.4]];
fs.mkdirSync(DIR, {recursive: true});
(async () => { const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  for (const [tag, port] of [['after', PA], ['before', PB]]){
    const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log(tag, 'page error', e.message));
    await p.goto(`http://localhost:${port}/?dev=1&fps=free&gl=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
    await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1, welcome: 1})); } catch (e) {} });
    try { await p.getByText('GOT IT').first().click({timeout: 8000}); await p.waitForTimeout(500); } catch (e) {}
    await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); q.setSpeed(0); const g = q.guild; g.realm.seed = 1;
      let d = 3; for (let k = d; k < d + 30; k++) if (R.weatherAt(g, k).k === 'clear'){ d = k; break; } g.clock = (d - 1)*1800 + 11*75;
      for (const s of R.SITES) if (!g.realm.sites[s.id]) g.realm.sites[s.id] = {state: 'charted', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
      q.realm.world = null; q.realm.seed = null; q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 1500)); q.realm.ensure(g); });
    for (const [name, x, y, Z] of SPOTS){
      try { await p.evaluate(async ([x, y, Z]) => { const q = window.__iq, M = q.realm; q.setSpeed(0); q.hud.modal = {k: 'realm'}; M.clouds.length = 0; M.rain.length = 0; M.follow = false; for (let k = 0; k < 40; k++){ M.zoom = Z; M.cam = [x, y]; await new Promise(r => setTimeout(r, 100)); } }, [x, y, Z]);
        await p.waitForTimeout(2500); await p.evaluate(([x, y, Z]) => { const q = window.__iq, M = q.realm; q.hud.modal = {k: 'realm'}; M.zoom = Z; M.cam = [x, y]; }, [x, y, Z]); await p.waitForTimeout(500);
        const buf = await p.screenshot({type: 'jpeg', quality: 55}), b64 = buf.toString('base64'); console.log(`IMG-BEGIN ${name}-${tag}.jpg`); for (let i = 0; i < b64.length; i += 4000) console.log('IMG ' + b64.slice(i, i + 4000));
      } catch (e) { console.log(tag, name, 'failed', e.message); } }
    await c.close(); }
  await b.close(); })().catch(e => { console.log('probe failed', e); process.exit(1); });
