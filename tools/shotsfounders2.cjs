// The founders' moments in the game itself: a dungeon walked (Mira ahead), a fight (her stoop and mark), Wren's and
// Brann's pages with A FOUNDER'S MOMENT. Serve the folder first (python3 -m http.server <port>).
// Usage: node tools/shotsfounders2.cjs <outdir> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/founders', PORT = process.argv[3] || '8765';
const Q = [
  ['walk', `const r = q.testRun({site: 'palewatch', seed: 321}); q.hud.modal = null; q.step(80); q.setSpeed(1); q.zoom(2, 'run'); await wait(2500); q.setSpeed(0); await wait(300);`],
  ['fight', `const r = q.testRun({site: 'palewatch', seed: 321}); q.hud.modal = null; let k = 0; while (!r.inFight && k++ < 4000) q.step(5); q.step(12); q.setSpeed(1); q.zoom(2, 'run'); await wait(1400); q.setSpeed(0); await wait(200);`],
  ['ghero-wren', `q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Wren'}); await wait(1200);`],
  ['ghero-brann', `const g = q.guild; g.heroes.Brann.lv = 82; q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Brann'}); await wait(1200);`]];
(async () => { require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; q.guild.realm.welcomed = true; q.hud.catchUp = null; });
  for (const [name, js] of Q){ try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
    await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); } catch (e){ console.log(name, 'failed', e.message); } }
  console.log(errs.length ? 'errors:\n' + errs.slice(0, 8).join('\n') : 'no page errors'); await b.close(); })();
