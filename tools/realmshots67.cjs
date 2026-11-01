// The realm map's roads and the filled gaps (iq-m5-067), at phone size: the same views on any build, so a before and an
// after can be laid side by side. Usage: node tools/realmshots67.cjs <outdir> <port> [prefix] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots67', PORT = process.argv[3] || '8802', PRE = process.argv[4] || '', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const at = (x, y, z) => `q.realm.setZoom(${z}); q.realm.focus(${x}, ${y}); q.realm.follow = false; await wait(3200);`;
const VIEWS = [
  ['vellmarch', at(560, 2900, 1)], ['greywater', at(620, 3080, 2)], ['peaks', at(560, 2330, 1.6)], ['hrimgard', at(820, 1100, 1.4)],
  ['heartland', at(2100, 2000, 1)], ['highmoor', at(2050, 1850, 2)], ['cinder', at(2350, 800, 1)], ['fen', at(1850, 2980, 1)],
  ['coast', at(3200, 2500, 1)], ['frost', at(700, 900, 1)], ['east', at(3200, 1300, 1)], ['northwest', at(500, 300, 1)], ['southwest', at(300, 1700, 1)],
  ...['brackley', 'gorsedown', 'hobhollow', 'wendel', 'merrow', 'sinks', 'ravenscar', 'sumps', 'weeping', 'coldiron', 'emberforge', 'giantsbarrow', 'rimevault', 'hollowkings', 'underhill', 'palethrone', 'saltwatch', 'locks', 'seasaint', 'sulphur', 'greyscar', 'winter', 'brimstone', 'wolfsgate', 'gannet', 'howe']
    .map(id => ['site-' + id, `const R = await import('/src/sim/realm.js'), s = R.siteById('${id}'); if (!s) return; q.realm.setZoom(4); q.realm.focus(s.x, s.y); q.realm.follow = false; await wait(3000);`])];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    g.clock = Math.floor(g.clock/1800)*1800 + 1800*11/24; for (const s of R.SITES) if (!g.realm.sites[s.id]) g.realm.sites[s.id] = {state: 'charted', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
    q.hud.modal = null; q.hud.open({k: 'realm'}); });
  await p.waitForTimeout(2500);
  for (const [name, js] of VIEWS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.modal = {k: 'realm'}; await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
