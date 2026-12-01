// R10, WATCH THE WAR AGAIN plays the climax only: a war played to its end in the page, its climax kept as a win would keep
// it, then WATCH THE WAR pressed from the Hall of Fame's handle; shots at its start and a little in. Serve first.
// Usage: node tools/shotsR10climax.cjs <outdir> [prefix] [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsR10', PRE = process.argv[3] || 'climax', PORT = process.argv[4] || process.env.PORT || '19399';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; if (q.startTest) q.startTest(null); }); await p.waitForTimeout(1500);
  const info = await p.evaluate(async () => { const q = window.__iq, g = q.guild, W0 = await import('/src/sim/war.js'); q.hud.catchUp = null; g.realm.welcomed = true;
    let W, seed = 4100; for (; seed < 4110; seed++){ W = W0.newWar(seed, W0.sampleForce(100, {}), {}, {}); let n = 0; while (!W.over && n++ < 40000) W0.warStep(W); if (W.over.won && W.snap) break; }
    g.realm.ashfall = Object.assign(g.realm.ashfall || {}, {last: {won: true, day: 1, climax: {snap: W.snap, cards: (W.answers || []).filter(a => a.tick >= W.snap.tick), n: W.tick - W.snap.tick}}});
    const ok = q.hud.onWarAgain(); return {seed, ok, secs: (W.tick - W.snap.tick)*W0.WAR.dt}; });
  console.log(JSON.stringify(info));
  await p.waitForTimeout(2500); await p.screenshot({path: `${OUT}/${PRE}-start.png`});
  await p.waitForTimeout(20000); await p.screenshot({path: `${OUT}/${PRE}-in.png`});
  console.log(JSON.stringify(await p.evaluate(() => { const X = window.__iq.war; return X ? {state: X.W.ash.state, heart: Math.round(X.W.ash.heart), over: !!X.W.over} : null; })));
  if (errs.length) console.log('ERRORS\n' + errs.slice(0, 8).join('\n')); else console.log('shots ok'); await b.close();
})();
