// Screenshots for iq-m5-171 (the battle AI's build 2: the ground) at phone size (402x874 at 3x), from real contracts
// under a Careful Charter with "Hold the doorways":
//   held_<site>      a passage held: the gold shield over the one in front, the foes coming through the doorway
//   pull_<site>      a pull: the party stepped back into the passage, the foes following
//   regroup_<site>   a regroup: the gold pennant over the one the party rallies to
//   screen_<site>    a foe archer or caster behind one of its own blades
// Usage: node tools/shots171.cjs <outdir> [port] [sites e.g. palewatch,millers] [kinds e.g. held,pull,regroup,screen]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots171', PORT = process.argv[3] || '19300', SITES = (process.argv[4] || 'palewatch,orra,gloamfen').split(','), KINDS = (process.argv[5] || 'held,pull,regroup,screen').split(',');
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 180000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; q.guild.realm.welcomed = true;
    q.guild.charter.temperament = 'Careful'; q.guild.charter.edicts = ['doors'];
    for (const h of Object.values(q.guild.heroes)){ h.lv = Math.max(h.lv || 1, 14); h.acumen = Math.max(h.acumen || .6, .8); } });
  const shot = async n => { await p.screenshot({path: `${OUT}/${n}.png`}); console.log('wrote', n); };
  const want = new Set(KINDS);
  for (const [i, site] of SITES.entries()) for (let tries = 0; tries < 3 && want.size; tries++){
    await p.evaluate(([site, seed]) => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      q.testRun({seed, site, weather: null, pzAvoid: []}); q.zoom(2.4, 'run'); }, [site, 7100 + i*97 + tries*13]);
    for (;;){ const got = await p.evaluate(kinds => { const q = window.__iq, run = q.run;
        for (let n = 0; n < 60*20*4; n++){ q.step(1); if (run.result) return {end: true}; const P = run.tac && run.tac.plan; if (!run.inFight || !P) continue;
          const at = (x, y) => { if (q.view && q.view.cam) q.view.cam = [x, y]; };
          if (kinds.includes('pull') && P.pull && run.t - P.pull.t0 > 2.5){ const H = run.heroes.find(h => h.id === P.pull.by); if (H && Math.hypot(H.x - P.pull.at[0], H.y - P.pull.at[1]) < .6){ at(P.pull.mouth[0], P.pull.mouth[1]); return {k: 'pull'}; } }
          if (kinds.includes('held') && P.held && P.held.kind === 'hold' && run.foes.some(f => f.alive && Math.hypot(f.x - P.held.at[0], f.y - P.held.at[1]) < 2)){ at(P.held.at[0], P.held.at[1]); return {k: 'held'}; }
          if (kinds.includes('regroup') && P.regroup && run.t - (P.regroup.until - 3.5) > 1.2 && run.t - run.floorStart > 8){ at(P.regroup.at[0], P.regroup.at[1]); return {k: 'regroup'}; }
          if (kinds.includes('screen') && (run.grade || 1) >= 3){ const f = run.foes.find(f => f.alive && f.screenAt && Math.hypot(f.screenAt[0] - f.x, f.screenAt[1] - f.y) < .35); if (f){ at(f.x, f.y); return {k: 'screen'}; } } }
        return {k: null}; }, [...want]);
      if (got.end || !got.k){ if (got.end) break; continue; }
      await p.evaluate(() => window.__iq.zoom(2.6, 'run')); await p.waitForTimeout(600); await shot(`${got.k}_${site}`); want.delete(got.k); if (!want.size) break; } }
  if (want.size) console.log('not seen:', [...want].join(', '));
  if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
  await b.close();
})();
