// Screenshots for iq-m5-061 (the rock between the rooms) at phone size, 402x874 at 3x: a contract played a while with
// the camera following the party, the floor explored only as far as the party has gone (the rock must not give away
// the rooms not yet seen). Hollowmere Deep (a mine) at the resting zoom (0.64) and 2x, Emberdeep (a mine in the Cinder
// Reach), Orra (a crypt in the marsh), a cave (Palewatch's floors with a cave's look), Tallow (a gate in the peaks).
// Each is taken twice from the same frame: before_ (ROCK.on false, the old plain dark) and after_.
// Usage: node tools/rockshots61.cjs <outdir> [port] [prefix] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots61', PORT = process.argv[3] || process.env.PORT || '8959', PRE = process.argv[4] || '', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const AT = (site, zoom, o) => `const o = ${JSON.stringify(o || {})}; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
  q.testRun(Object.assign({seed: o.seed || 707, site: '${site}', weather: null, pzAvoid: []}, o.where ? {where: o.where} : {})); const run = q.run;
  for (let k = 0; k < 4000 && !run.result && run.t < (o.t || 70); k++) q.step(4);
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(1600);`;
const SHOTS = [
  ['hollowmere-rest', AT('hollowmere', .64)],
  ['hollowmere-2x', AT('hollowmere', 1.28)],
  ['mine-emberdeep', AT('emberdeep', .9)],
  ['crypt-orra', AT('orra', .9)],
  ['cave', AT('palewatch', .9, {where: {kind: 'cave', terrain: 'hills'}})],
  ['gate-tallow', AT('tallow', .9)]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (const h of Object.values(g.heroes)) h.lv = Math.max(h.lv || 1, 30); });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      for (const [on, pre] of [[false, 'before_'], [true, 'after_']]){ await p.evaluate(async on => { (await import('/src/view/rockart.js')).ROCK.on = on; await new Promise(r => setTimeout(r, 400)); }, on);
        await p.screenshot({path: `${OUT}/${PRE}${pre}${name}.png`}); } console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
