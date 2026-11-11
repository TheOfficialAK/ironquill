// Screenshots for iq-m5-175 (the battle AI's build 3: timing and leaders) at phone size (402x874 at 3x), from real contracts:
//   combo_<site>    a heavy blow going in on a foe laid open by a mark (a mark, then the blow while it is on)
//   ahead_<site>    a ward or heal landing on a hero under a telegraphed blow, before it lands (marked ground or a bolt)
//   mcall_<site>    a master's call: the crimson mark over the hero it singled out, its servants turning on them
// Usage: node tools/shots175.cjs <outdir> [port] [sites e.g. gloamfen,kingsgrave] [kinds e.g. combo,ahead,mcall]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots175', PORT = process.argv[3] || '19300', SITES = (process.argv[4] || 'gloamfen,kingsgrave,orra').split(','), KINDS = (process.argv[5] || 'combo,ahead,mcall').split(',');
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 240000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; q.guild.realm.welcomed = true;
    for (const h of Object.values(q.guild.heroes)){ h.lv = Math.max(h.lv || 1, 40); h.acumen = Math.max(h.acumen || .6, .85); } });
  const shot = async n => { await p.screenshot({path: `${OUT}/${n}.png`}); console.log('wrote', n); };
  const want = new Set(KINDS);
  for (const [i, site] of SITES.entries()) for (let tries = 0; tries < 3 && want.size; tries++){
    await p.evaluate(([site, seed]) => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      q.testRun({seed, site, weather: null, pzAvoid: []}); q.zoom(2.4, 'run'); }, [site, 7500 + i*97 + tries*13]);
    for (;;){ const got = await p.evaluate(kinds => { const q = window.__iq, run = q.run;
        for (let n = 0; n < 60*20*4; n++){ q.step(1); if (run.result) return {end: true}; const P = run.tac && run.tac.plan; if (!run.inFight || !P) continue;
          const at = () => { if (q.view) q.view.cam = null; };      // (the camera snaps back to the party on the next frame: it lags after many unseen steps)
          for (const e of run.events){
            if (kinds.includes('combo') && e.type === 'skill'){ const f = run.foes.find(z => z.alive && Math.hypot(z.x - e.tx, z.y - e.ty) < .8); if (f && f.vuln && f.vuln.until > run.t && P.hard){ const h = run.heroes.find(z => z.id === e.id); if (h && h.skHold && Math.hypot(h.x - f.x, h.y - f.y) < 6 && run.t - run.floorStart > 3){ at(); return {k: 'combo'}; } } }
            if (kinds.includes('ahead') && e.type === 'ward'){ const h = run.heroes.find(z => z.id === e.id), z = h && run.zones.find(z => z.t > 0 && z.aheadDone); if (z && run.t - run.floorStart > 3){ at(); return {k: 'ahead'}; } } }
          if (kinds.includes('mcall') && run.tac.mcalls){ const c = Object.values(run.tac.mcalls).find(c => c.until > run.t && run.t - c.t0 > .8); if (c){ const h = run.heroes.find(z => z.id === c.on), on = run.foes.filter(f => f.alive && f.target === h && !f.kit).length; if (h && on >= 2){ at(); return {k: 'mcall'}; } } } }
        return {k: null}; }, [...want]);
      if (got.end || !got.k){ if (got.end) break; continue; }
      await p.evaluate(() => window.__iq.zoom(2.6, 'run')); await p.waitForTimeout(500); await shot(`${got.k}_${site}`); want.delete(got.k); if (!want.size) break; } }
  if (want.size) console.log('not seen:', [...want].join(', '));
  if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
  await b.close();
})();
