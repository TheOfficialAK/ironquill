// Open the game and print what went wrong while it loaded (page errors and console errors), for a quick check after a
// change. Usage: node tools/pageerrs.cjs <port> [seconds]
const { chromium } = require('playwright');
(async () => { const PORT = process.argv[2] || '8765', S = +(process.argv[3] || 8), b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 402, height: 874}})).newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(S*1000);
  console.log(await p.evaluate(() => !!window.__iq) ? 'game up' : 'game NOT up'); for (const e of [...new Set(errs)].slice(0, 12)) console.log(e.split('\n').slice(0, 4).join(' | ')); await b.close(); })();
