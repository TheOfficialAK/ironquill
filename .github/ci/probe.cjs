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
      const info = await p.evaluate(async shot => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild, D = await import('/src/sim/realm.js'); let got = null;
        for (let k = 0; k < 14 && !got; k++){ q.hud.modal = null; const day = Math.floor(g.clock/D.DAY) + 1; g.clock = day*D.DAY + 13*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY);
          q.testCamp({loc: 'meadow', n: 4, kit: {shelter: 'tent', fire: 1, banner: true, cart: null, mules: 0}, wx: 'clear'}); q.setSpeed(1); await wait(1500); q.setSpeed(0);
          const B = q.bivouac; if (!B || !B.run) continue; B.W = B.W || {}; B.W.slot = {id: 'rivalcamp', o: {vars: {rivalCols: ['#8a2a2a', '#d8b040']}}}; B.run.d._cx = null; B.dress(g);
          const L = (B.run.d._cx || {}).list || []; if (L.some(o => o.type === 'cx_rivalwagon') || (shot && k > 2)) got = {types: L.map(o => o.type + '@' + o.x + ',' + o.y), across: B.run.d.spots.across}; }
        if (got){ q.zoom(1, 'bivouac'); const V = q.views.bivouac, A = got.across; await wait(800); }
        return got; }, shot);
      console.log('shot', shot, JSON.stringify(info));
      await p.waitForTimeout(1800);
      const buf = await p.screenshot({type: 'jpeg', quality: 55}), b64 = buf.toString('base64'); console.log(`IMG-BEGIN rival${shot}-${tag}.jpg`); for (let i = 0; i < b64.length; i += 4000) console.log('IMG ' + b64.slice(i, i + 4000)); }
    await c.close(); }
  await b.close(); })().catch(e => { console.log('probe failed', e); process.exit(1); });
