// Screenshots for iq-m5-153 (the battle AI's build 1: the fight plan) at phone size (402x874 at 3x): a fight in a real
// contract at the moment the leader's call goes up, with the gold focus mark over the foe he called, and the chronicle's
// line; then a moment later with the party on it.
//   call_<site>      the call in a bubble over the leader, the mark over the called foe, the chronicle
//   focus_<site>     a second on: the party turned on the called foe
// Usage: node tools/shots153.cjs <outdir> [port] [sites e.g. palewatch,millers]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots153', PORT = process.argv[3] || '19300', SITES = (process.argv[4] || 'palewatch,millers,emberdeep').split(',');
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; q.guild.realm.welcomed = true;
    for (const h of Object.values(q.guild.heroes)){ h.lv = Math.max(h.lv || 1, 14); h.acumen = Math.max(h.acumen || .6, .8); } });
  const shot = async n => { await p.screenshot({path: `${OUT}/${n}.png`}); console.log('wrote', n); };
  for (const [i, site] of SITES.entries()){
    const got = await p.evaluate(async ([site, seed]) => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      q.testRun({seed, site, weather: null, pzAvoid: []}); const run = q.run; q.zoom(2.4, 'run');
      // play until the leader calls a foe in a fight of three or more
      for (let n = 0; n < 60*20*12; n++){ q.step(1); const R = run.tac; if (run.result) break;
        if (run.inFight && R && R.plan && R.callT === run.t && R.plan.n >= 2 && run.bubbles.some(b => b.id === R.plan.leader)) return {ok: true, t: run.t, n: R.plan.n}; }
      return {ok: false, t: run.t}; }, [site, 7300 + i*97]);
    if (!got.ok){ console.log('no call seen in', site, 'by', got.t.toFixed(0), 's'); continue; }
    await p.evaluate(() => { const q = window.__iq, run = q.run, f = run.foes.find(x => x.id === run.tac.mark), L = run.heroes.find(h => h.id === run.tac.plan.leader);
      if (f && L && q.view && q.view.cam) q.view.cam = [(f.x + L.x)/2, (f.y + L.y)/2]; q.zoom(2.6, 'run'); });
    await p.waitForTimeout(700); await shot('call_' + site);
    await p.evaluate(() => { const q = window.__iq; q.step(20); }); await p.waitForTimeout(500); await shot('focus_' + site);
  }
  if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
  await b.close();
})();
