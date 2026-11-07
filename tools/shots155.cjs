// Furniture in use (iq-m5-155): a contact sheet of every piece with its user (tools/furnstrip155.html), and the busy
// places in the game: an inn's common room, a market, the Guild Quarter's forge and infirmary, a forward camp.
// Usage: node tools/shots155.cjs <outdir> [port] [sheet,game]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/furn155', PORT = process.argv[3] || process.env.PORT || '8155', ONLY = process.argv[4] ? process.argv[4].split(',') : ['sheet', 'game'];
const fs = require('fs'); fs.mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch();
  if (ONLY.includes('sheet')){ const p = await b.newPage({viewport: {width: 2900, height: 4200}});
    p.on('pageerror', e => console.log('page error', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text()); });
    for (const [name, q] of [['sheet', 'z=3&cols=10']].concat((process.env.SHEET_ONLY || '') ? [['only', 'z=4&cols=6&only=' + process.env.SHEET_ONLY]] : [])){
      await p.goto(`http://localhost:${PORT}/tools/furnstrip155.html?${q}`); await p.waitForFunction(() => document.title === 'done', null, {timeout: 60000});
      await (await p.$('#out')).screenshot({path: `${OUT}/furn155_${name}.png`}); console.log('wrote', name); }
    await p.close(); }
  if (ONLY.includes('game')) await require('./shots155game.cjs')(b, OUT, PORT);
  await b.close();
})();
