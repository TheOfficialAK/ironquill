const { execSync } = require('child_process'), port = process.argv[2] || '8765';
(async () => { const { chromium } = require('playwright'); const b = await chromium.launch();
  const p = await (await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1})).newPage(); p.on('pageerror', e => console.log('pageerror ' + e));
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  await p.evaluate(() => window.__iq.startTest && window.__iq.startTest()); await p.waitForTimeout(1500);
  await p.evaluate(id => window.__iq.testScene(id, 1), 'tourneybutts'); await p.waitForTimeout(2500);
  for (let i = 0; i < 16; i++){ const s = await p.evaluate(() => { const q = window.__iq, v = q.views.scene, S = q.sceneShown, C = q.worldCanvas, SC = q.sceneCam; if (!S || !S.d) return 'none';
      const npc = new Set(S.npcs || []); return JSON.stringify({n: SC && SC.n, c: SC && SC.c && SC.c.map(x => +x.toFixed(2)), W: S.d.W, H: S.d.H, cw: C.width, ch: C.height, ox: v.ox, oy: v.oy, ws: q.dev && q.dev.ws, hz: (S.heroes || []).map(h => [h.name, npc.has(h), +(h.x||0).toFixed(1), +(h.y||0).toFixed(1), !!h.downed, !!h.art, v.iso(h.x, h.y).map(z => Math.round(z))])}); });
    console.log('CAMDBG ' + s); await p.waitForTimeout(800); }
  await b.close(); console.log('probe done'); })().catch(e => console.log('debug failed ' + e));
