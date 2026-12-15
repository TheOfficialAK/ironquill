const { execSync } = require('child_process'), port = process.argv[2] || '8765';
// WebGL stage 5: the long watch in both modes, judged as the release checks judge it
(async () => { const M = await import(require('url').pathToFileURL(require('path').resolve('tools/police/mem325.mjs')).href);
  for (const gpu of ['1', '0']){ process.env.GPU = gpu; const t0 = Date.now(); let out; try { out = await M.live({min: 10}); } catch (e){ out = [{level: 'error', msg: String(e.message || e)}]; }
    console.log(`=== long watch, ${gpu === '1' ? 'GPU' : 'Classic'} (${Math.round((Date.now() - t0)/60000)} min)`); for (const f of out) console.log(`   ${f.sev} ${f.text}`.slice(0, 400)); }
  console.log('@@DONE'); })();
