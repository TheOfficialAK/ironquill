// place8 pictures: a road camp with another guild's camp across the road (their wagon on its own spot), and a forward camp,
// on the branch, at iPhone 16 Pro size (402 x 874 CSS px, 3x) with WebGL on.
const { chromium } = require('playwright'), fs = require('fs');
const [PA, PB] = [process.argv[2] || '8765', process.argv[3] || '8766'];
(async () => { const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  for (const [tag, port] of [['after', PA]]){
    const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log(tag, 'page error', e.message));
    await p.goto(`http://localhost:${port}/?dev=1&fps=free&gl=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
    await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} });
    try { await p.getByText('GOT IT').first().click({timeout: 8000}); await p.waitForTimeout(500); } catch (e) {}
    for (let shot = 0; shot < 2; shot++){
      const info = await p.evaluate(async shot => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild, D = await import('/src/sim/realm.js'); let best = null;
        for (let k = 0; k < 16 && !best; k++){ q.hud.modal = null; const day = Math.floor(g.clock/D.DAY) + 1; g.clock = day*D.DAY + 19*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY);
          q.testCamp({loc: 'meadow', n: 4, id: 'rivalcamp', v: shot*100 + k, kit: {shelter: shot ? 'roll' : 'tent', fire: 1, banner: true, cart: null, mules: 0}, wx: 'clear'}); q.setSpeed(1); await wait(1800); q.setSpeed(0);
          const B = q.bivouac, d = B && B.run && B.run.d, L = d && d._cx ? d._cx.list : []; if (L.some(o => o.type === 'cx_rivalwagon') && L.some(o => /rivaltent|rivalpavilion/.test(o.type))) best = {k, types: L.map(o => o.type + '@' + o.x + ',' + o.y), across: d.spots.across, rival: d._cx.k}; }
        if (best){ q.setSpeed(1); await wait(1500); q.setSpeed(0); } return best; }, shot);
      console.log('shot', shot, JSON.stringify(info));
      await p.waitForTimeout(1800);
      const buf = await p.screenshot({type: 'jpeg', quality: 55}), b64 = buf.toString('base64'); console.log(`IMG-BEGIN rival${shot}-${tag}.jpg`); for (let i = 0; i < b64.length; i += 4000) console.log('IMG ' + b64.slice(i, i + 4000)); }
    await c.close(); }
  await b.close(); })().catch(e => { console.log('probe failed', e); process.exit(1); });
