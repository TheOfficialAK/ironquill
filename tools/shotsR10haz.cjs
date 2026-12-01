// R10 U4, the Spire's band hazards drawn: a contract laid with each band's hazard, stepped until the hazard is on screen,
// then shot (the toll, thorns and spores, a lance of light, the storm's bolt and its leap, the ash rising). Serve first.
// Usage: node tools/shotsR10haz.cjs <outdir> [prefix] [port] [kinds]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsR10', PRE = process.argv[3] || 'u4', PORT = process.argv[4] || process.env.PORT || '19399', KINDS = (process.argv[5] || 'ash,bells,thorns,beams,lightning').split(',');
const WANT = {ash: null, ashfall: null, tide: null, deepdark: null, bells: 'toll', thorns: 'thornbed', beams: 'lance', lightning: 'stormbolt', roots: 'rootgrasp', bonefruit: 'bonefruit'};
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; if (q.startTest) q.startTest(null); }); await p.waitForTimeout(1500);
  for (const k of KINDS){
    await p.evaluate(async k => { const q = window.__iq, L = await import('/src/sim/ladder.js'); q.hud.catchUp = null; q.guild.realm.welcomed = true; q.setSpeed(0);
      const lad = Object.assign(L.planLadder({grade: 3, floors: 2, seed: 7, site: 'palewatch'}), {hz: k, mods: [null, null]}); q.testRun({ladder: lad}); }, k);
    await p.waitForTimeout(1200);
    const ok = await p.evaluate(async ([k, want]) => { const q = window.__iq; for (let i = 0; i < 6000; i++){ q.step(1); const r = q.run; if (!r || r.result) return 'ended';
      if (!want && r.lad && r.lad.hzS && (r.lad.hzS.wave > 1.5 && r.lad.hzS.wave < 4 || k === 'deepdark' && r.lad.hzS.dark && i > 400)) return k;
      const z = want && r.zones.find(z => z.kind === want && z.t < z.dur*.35); if (z){ const h = r.heroes[0]; return want; } } return 'none'; }, [k, WANT[k]]);
    await p.evaluate(() => window.__iq.zoom(2.2, 'run')); for (let i = 0; i < 6; i++){ await p.mouse.move(100 + i*20, 500); await p.waitForTimeout(150); }
    await p.screenshot({path: `${OUT}/${PRE}-haz-${k}.png`}); console.log(k, ok);
    if (k === 'lightning'){ await p.evaluate(() => window.__iq.step(30)); await p.mouse.move(300, 500); await p.waitForTimeout(80); await p.screenshot({path: `${OUT}/${PRE}-haz-lightning-leap.png`}); }
  }
  if (errs.length) console.log('ERRORS\n' + errs.slice(0, 8).join('\n')); else console.log('shots ok'); await b.close();
})();
