// R10, the finale's first beat (Ashgrave falling before Highmoor) as the war's own art: a war played to its win in the page,
// its climax kept, every mark of the end game met with Ashgrave last; the finale opens and the beat is shot as it plays.
// Usage: node tools/shotsR10fall.cjs <outdir> [prefix] [port] [times]   (times: seconds into the beat, e.g. 1,3,5,6.5,8,9.5)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsR10', PRE = process.argv[3] || 'fall', PORT = process.argv[4] || process.env.PORT || '19399', TIMES = (process.argv[5] || '1,3,5,6.5,8,9.5').split(',').map(Number);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; if (q.startTest) q.startTest(null); }); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq, g = q.guild, W0 = await import('/src/sim/war.js'), EG = await import('/src/sim/endgame.js'); q.hud.catchUp = null; g.realm.welcomed = true; g.realm.rank = 'S';
    let W; for (let seed = 4100; seed < 4110; seed++){ W = W0.newWar(seed, W0.sampleForce(100, {}), {}, {}); let n = 0; while (!W.over && n++ < 40000) W0.warStep(W); if (W.over.won && W.snap) break; }
    g.realm.ashfall = Object.assign(g.realm.ashfall || {}, {last: {won: true, day: 1, climax: {snap: W.snap, cards: (W.answers || []).filter(a => a.tick >= W.snap.tick), n: W.tick - W.snap.tick}}});
    const E = EG.fixEnd(g); for (const [k] of EG.NEEDS) E.met[k] = 1; E.met.boss = 2; E.last = 'boss'; E.done = 2; });
  const FIN = () => p.evaluate(() => { const F = globalThis.__IQ_FINALE; return {on: F.on, t: F.t, jobs: F.jobs.length, last: !!(F.sc.last && F.sc.last.war)}; });
  for (let i = 0; i < 120 && !(await FIN()).on; i++) await p.waitForTimeout(250);
  for (let i = 0; i < 200 && !(await FIN()).last; i++) await p.waitForTimeout(250);
  console.log('built', JSON.stringify(await FIN()));
  await p.evaluate(fz => { globalThis.__IQ_FINALE.t = 6; if (fz) globalThis.__IQ_FALLZ = JSON.parse(fz); }, process.env.FALLZ || ''); const t0 = Date.now();
  for (const t of TIMES){ const wait = t*1000 - (Date.now() - t0); if (wait > 0) await p.waitForTimeout(wait); await p.screenshot({path: `${OUT}/${PRE}-${String(t).replace('.', '_')}.png`}); console.log(t, JSON.stringify(await FIN()), JSON.stringify(await p.evaluate(() => { const S = globalThis.__IQ_FINALE.sc.last, W = S.war; return {ash: [W.ash.x|0, W.ash.y|0], co: W.heroes.filter(h => h._L).map(h => [h.name.split(' ')[0], h.x|0, h.y|0, h.job, h.down])}; }))); }
  if (errs.length) console.log('ERRORS\n' + errs.slice(0, 8).join('\n')); else console.log('shots ok'); await b.close();
})();
