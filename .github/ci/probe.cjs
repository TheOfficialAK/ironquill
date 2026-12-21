// place6 pictures: a road scene, two great beasts' fields and the war field, on main (before) and the branch (after), at
// iPhone 16 Pro size (402 x 874 CSS px, 3x) with WebGL forced on; pictures into the log as base64.
const { chromium } = require('playwright'), fs = require('fs');
const [PA, PB, DIR] = [process.argv[2] || '8765', process.argv[3] || '8766', process.argv[4] || '/tmp/shots'];
const SHOTS = [['scene-ambush', `await q.testScene('ambush'); q.hud.watchScene = true; q.hud.modal = null; q.zoom(1.2, 'scene'); await wait(2500); q.setSpeed(0);`],
  ['beast-clearing', `q.setSpeed(1); await q.testBeast('thornback', 'bf_clearing', 'heartland', 4, 'clear', 7); await wait(3000); q.setSpeed(0);`],
  ['beast-fort', `q.setSpeed(1); await q.testBeast('wealdfather', 'bf_fort', 'heartland', 4, 'clear', 7); await wait(3000); q.setSpeed(0);`],
  ['war', `q.run = null; q.hud.modal = null; q.hud.watchScene = false; q.testWar(7919, {t: 90}); q.setSpeed(1); await wait(3000); q.setSpeed(0);`]];
fs.mkdirSync(DIR, {recursive: true});
(async () => { const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  for (const [tag, port] of [['after', PA], ['before', PB]]){
    const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log(tag, 'page error', e.message));
    await p.goto(`http://localhost:${port}/?dev=1&fps=free&gl=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
    try { await p.getByText('GOT IT').first().click({timeout: 3000}); await p.waitForTimeout(500); } catch (e) {}
    for (const [name, js] of SHOTS){
      try { await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.modal = null; ${js} })()`);
        await p.waitForTimeout(1500);
        const buf = await p.screenshot({type: 'jpeg', quality: 55}), b64 = buf.toString('base64'); console.log(`IMG-BEGIN ${name}-${tag}.jpg`); for (let i = 0; i < b64.length; i += 4000) console.log('IMG ' + b64.slice(i, i + 4000));
      } catch (e) { console.log(tag, name, 'failed', e.message); } }
    await c.close(); }
  await b.close(); })().catch(e => { console.log('probe failed', e); process.exit(1); });
