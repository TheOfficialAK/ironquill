// iq-m5-357: a great beast's fight with its live tables (TOP 5, HEALERS) on the iPhone 16 Pro. node tools/shots357.cjs <dir> <port>
const { chromium } = require('playwright'); const [dir, PORT] = process.argv.slice(2); const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => { const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await wait(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(3000);
  await p.evaluate(async () => { const q = window.__iq; q.setSpeed(1); await q.testBeast('greymaw', 'bf_ravine', 'heart', 12); }); await wait(14000);
  for (const t of ['top', 'healers']){ await p.evaluate(t => { window.__iq.hud.btTab = t; }, t); await wait(400); await p.screenshot({path: `${dir}/beast-${t}-16pro.png`}); }
  await b.close(); })();
