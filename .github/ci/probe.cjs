// probe (412): the pedlar's road scene on the chip; quads a frame sampled every 250 ms from setup to well past the sheet's close
const { execSync } = require('child_process'), port = process.argv[2] || '8765';
const POST = `globalThis.__QLOG = []; (function loop(){ const G = globalThis.__IQ_GL, q = window.__iq, s = q && q.hud; const sv = q && q.sceneNow ? q.sceneNow() : null;
  globalThis.__QLOG.push([Math.round(performance.now()), s ? s.mode : '-', G && G.last ? G.last.quads : -1, s && s.modal ? s.modal.k : '', s && s.coversScene ? (s.coversScene() ? 'cov' : '') : '']); setTimeout(loop, 250); })();`;
for (const sheet of ['1']){ try { execSync(`GL=1 node tools/sceneframe.cjs ${port}`, {stdio: 'inherit', timeout: 1500000, env: Object.assign({}, process.env, {PORT: port, SCENES: 'scene', INFO: '1', POST_EVAL: POST, QLOG: '1'})}); } catch (e) { console.log('sceneframe exit', e.status); } }
console.log('probe done');
