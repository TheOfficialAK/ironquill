// place5 pictures: the Company's camps by the road on main (before) and on the branch (after), at iPhone 16 Pro size
// (402 x 874 CSS px, 3x) with WebGL forced on, by day; pictures into the log as base64.
const { chromium } = require('playwright'), fs = require('fs');
const [PA, PB, DIR] = [process.argv[2] || '8765', process.argv[3] || '8766', process.argv[4] || '/tmp/shots'];
const CAMPS = [['tents', {loc: 'meadow', n: 6, kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'clear'}],
  ['fen-leantos', {loc: 'fen', n: 6, kit: {shelter: 'tarp', fire: 1, banner: true, cart: 'cart', mules: 1}, wx: 'clear'}],
  ['bedrolls-carried', {loc: 'forest', n: 6, hurt: 2, kit: {shelter: 'roll', fire: 1, banner: true, cart: null, mules: 0}, wx: 'clear'}],
  ['forest-leantos', {loc: 'forest', n: 4, kit: {shelter: 'tarp', fire: 1, banner: false, cart: 'cart', mules: 1}, wx: 'clear'}]];
fs.mkdirSync(DIR, {recursive: true});
(async () => { const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  for (const [tag, port] of [['after', PA], ['before', PB]]){
    const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log(tag, 'page error', e.message));
    await p.goto(`http://localhost:${port}/?dev=1&fps=free&gl=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
    try { await p.getByText('GOT IT').first().click({timeout: 3000}); await p.waitForTimeout(500); } catch (e) {}
    await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} });
    for (const [name, o] of CAMPS){
      try { await p.evaluate(async o => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild, D = await import('/src/sim/realm.js');
          q.hud.modal = null; const day = Math.floor(g.clock/D.DAY) + 1; g.clock = day*D.DAY + 13*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY); q.testCamp(o); q.setSpeed(1); await wait(3500); q.setSpeed(0); }, o);
        await p.waitForTimeout(1500);
        const buf = await p.screenshot({type: 'jpeg', quality: 55}), b64 = buf.toString('base64'); console.log(`IMG-BEGIN ${name}-${tag}.jpg`); for (let i = 0; i < b64.length; i += 4000) console.log('IMG ' + b64.slice(i, i + 4000));
      } catch (e) { console.log(tag, name, 'failed', e.message); } }
    await c.close(); }
  await b.close(); })().catch(e => { console.log('probe failed', e); process.exit(1); });
