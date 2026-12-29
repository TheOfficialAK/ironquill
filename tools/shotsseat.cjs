// Moving the Seat, shots: the Guild Quarter at the old seat and at each new site in its country's stone, and the realm map
// with the new seat rising. Serve the folder first. Usage: node tools/shotsseat.cjs <outdir> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/seat', PORT = process.argv[3] || '8765';
(async () => { require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage(), wait = ms => p.waitForTimeout(ms);
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await wait(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await wait(3000);
  await p.evaluate(() => { const q = window.__iq, g = q.guild; q.hud.catchUp = null; g.realm.welcomed = true; g.realm.rank = 'A'; Object.assign(g.rooms, {barracks: 3, tavern: 3, infirmary: 2, forge: 3, archive: 2, chapel: 2, vault: 3, trophy: 2, yard: 2}); q.setSpeed(0); });
  const quarter = async name => { await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'hallmap'}); }); await wait(1500); await p.evaluate(() => window.__iq.zoom && window.__iq.zoom(.45, 'hall')); await wait(1500); await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name); };
  await quarter('quarter-old');
  for (const site of ['centre', 'kingsneck', 'slowwater', 'weald']){ await p.evaluate(async s => { const N = await import('/src/sim/newseat.js'), g = window.__iq.guild; g.realm.seat = {north: true, site: s, start: 1, cost: 1, paid: 1, work: 56, raised: {}, done: 2}; N.applySeat(g); }, site); await quarter('quarter-' + site); }
  await p.evaluate(async () => { const N = await import('/src/sim/newseat.js'), g = window.__iq.guild; g.realm.seat = {north: true, site: 'centre', start: 1, cost: 1, paid: 1, work: 30, raised: {}, done: null}; N.applySeat(g); const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'realm'}); });
  await wait(2500); for (let i = 0; i < 6; i++){ await p.evaluate(() => { const M = window.__iq.realmMap; M.follow = false; M.focus(820, 1510); }); await wait(300); } await wait(1200); await p.screenshot({path: `${OUT}/realm-rising.png`});
  console.log(errs.length ? 'errors:\n' + errs.slice(0, 6).join('\n') : 'no page errors'); await b.close(); })();
