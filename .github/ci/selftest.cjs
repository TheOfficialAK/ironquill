// 422: does the start-up self-test keep the chip on in this engine (removed before the build)
const pw = require('playwright'); (async () => { const b = await pw[process.env.ENGINE].launch();
  for (const [name, port] of [['421', 8771], ['422 before the fix', 8772], ['422', 8773]]){ const p = await b.newPage({viewport: {width: 402, height: 874}, deviceScaleFactor: 3});
    try { await p.goto(`http://localhost:${port}/README.md`); console.log('RESULT', name, process.env.ENGINE, b.version(), await p.evaluate(async () => { const M = await import('/src/gfx/glbatch.js'); const why = M.selfTest(); return JSON.stringify({passes: !why, why, shapes: M.GL.shapes, diff: M.GL.shapesDiff, chip: M.GL.renderer}); })); }
    catch (e){ console.log('RESULT', name, 'FAILED', String(e).slice(0, 300)); } await p.close(); }
  await b.close(); })().catch(e => { console.log('FAILED', String(e).slice(0, 400)); process.exit(1); });
