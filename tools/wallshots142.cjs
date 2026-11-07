// Screenshots for iq-m5-142 (the user's point 11: dungeon walls with more detail) at phone size, 402x874 at 3x: a
// contract played a while with the camera following the party, each taken twice from the same frame: before_ (the old
// wall sprites, WALLART.on false) and after_ (the walls built stone by stone, view/wallart.js).
// Usage: node tools/wallshots142.cjs <outdir> [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots142', PORT = process.argv[3] || process.env.PORT || '19320', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const AT = (site, zoom, o) => `const o = ${JSON.stringify(o || {})}; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
  q.testRun(Object.assign({seed: o.seed || 707, site: '${site}', weather: null, pzAvoid: []}, o.where ? {where: o.where} : {})); const run = q.run;
  for (let k = 0; k < 4000 && !run.result && run.t < (o.t || 80); k++) q.step(4);
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(1600);`;
const SHOTS = [
  ['crypt', AT('palewatch', 1.1, {where: {kind: 'crypt', terrain: 'farm', set: 'crypt'}})],
  ['crypt-2x', AT('palewatch', 2.2, {where: {kind: 'crypt', terrain: 'farm', set: 'crypt'}})],
  ['mine-2x', AT('hollowmere', 2.2)],
  ['crypt-rest', AT('palewatch', .64, {where: {kind: 'crypt', terrain: 'farm', set: 'crypt'}})],
  ['tower-palewatch', AT('palewatch', 1.1)],
  ['cult-cinderfield', AT('cinderfield', 1.1)],
  ['cult-emberforge', AT('emberforge', 1.1)],
  ['abbey-quietbells', AT('quietbells', 1.1)],
  ['gate-tallow', AT('tallow', 1.1)],
  ['fencrypt-bell', AT('bell', 1.1)],
  ['mine-hollowmere', AT('hollowmere', 1.1)],
  ['frost-rimevault', AT('rimevault', 1.1)],
  ['fey-hobhollow', AT('hobhollow', 1.1)],
  ['cave', AT('palewatch', 1.1, {where: {kind: 'cave', terrain: 'hills', set: 'crypt'}})],
  ['fort-brackley', AT('brackley', 1.1)]];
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
      for (const [on, pre] of [[false, 'before_'], [true, 'after_']]){ await p.evaluate(async on => { (await import('/src/view/wallart.js')).WALLART.on = on; await new Promise(r => setTimeout(r, 400)); }, on);
        await p.screenshot({path: `${OUT}/${pre}${name}.png`}); } console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
