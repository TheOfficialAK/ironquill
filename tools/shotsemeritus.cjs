// the Alastair in battle, contact sheet: node tools/shotsemeritus.cjs <out.png> [port] (a server on the repo's root at port)
const { chromium } = require('playwright');
(async () => { const out = process.argv[2] || 'docs/shots/emeritus/sheet.png', port = process.argv[3] || 8765;
  const b = await chromium.launch(), p = await b.newPage({deviceScaleFactor: 1}); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${port}/tools/emsheet.html`); await p.waitForFunction(() => document.title === 'done', null, {timeout: 30000}).catch(() => {});
  const c = await p.$('#c'); await c.screenshot({path: out}); await b.close(); console.log(errs.length ? errs.join('\n') : 'sheet written: ' + out); })();
