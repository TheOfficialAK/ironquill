// Screenshots for iq-m5-197 (stress and earned traits) at phone size (402x874 at 3x):
//   hero_stress      a hero's page with STRESS beside the mood, an honour and a fear among the traits
//   nerve_courage    the moment a hero FINDS COURAGE in a real contract, the word over them and the chronicle's line
//   nerve_shaken     a shaken hero a few seconds on, the violet mark beside their health bar
//   run_hero         the dungeon's hero page for a shaken hero (STRESS, SHAKEN)
// Usage: node tools/shotsStress197.cjs <outdir> [port] [sites]   (serve the folder first; neutral names, no lines quoted)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/stress197', PORT = process.argv[3] || '19300', SITES = (process.argv[4] || 'palewatch,millers,emberdeep,barrowdown').split(',');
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
  // the hero page: stress, an honour, a fear
  await p.evaluate(() => { const q = window.__iq, n = 'Wren', h = q.guild.heroes[n]; q.run = null; h.stress = .55;
    h.earned = {honours: [{k: 'bane', fam: 'undead', day: 1}], fear: {k: 'dark', day: 1, wins: 1, care: 0}, kept: null, found: {fierce: 1}, deeds: {}};
    q.hud.modal = null; q.hud.open({k: 'ghero', name: n}); });
  await p.waitForTimeout(900); await shot('hero_stress');
  await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; });
  let courage = false, shaken = false;
  for (const [i, site] of SITES.entries()){ if (courage && shaken) break;
    for (let s = 0; s < 4 && !(courage && shaken); s++){
      const got = await p.evaluate(async ([site, seed, want]) => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null;
        for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.stress = .92; }
        q.testRun({seed, site, weather: null, pzAvoid: []}); const run = q.run; q.zoom(2.4, 'run');
        for (let n = 0; n < 60*20*12; n++){ const e0 = run.events.length; q.step(1); if (run.result) break;
          const e = run.events.slice(e0).find(x => x.type === 'nerve' && want.includes(x.out));
          if (e){ const h = run.heroes.find(x => x.id === e.id); if (q.view) q.view.cam = [h.x, h.y]; return {ok: true, out: e.out, id: e.id}; } }
        return {ok: false}; }, [site, 9700 + i*97 + s*13, [...(courage ? [] : ['courage']), ...(shaken ? [] : ['shaken'])]]);
      if (!got.ok) continue;
      await p.evaluate(() => { const q = window.__iq; q.step(4); }); await p.waitForTimeout(350);
      if (got.out === 'courage' && !courage){ courage = true; await shot('nerve_courage'); }
      if (got.out === 'shaken' && !shaken){ shaken = true; await shot('nerve_word_shaken');
        await p.evaluate(() => { const q = window.__iq; q.step(60); const h = q.run.heroes.find(x => x.shaken); if (h && q.view) q.view.cam = [h.x, h.y]; q.zoom(3, 'run'); }); await p.waitForTimeout(500); await shot('nerve_shaken');
        const opened = await p.evaluate(id => { const q = window.__iq, h = q.run.heroes.find(x => x.shaken) || q.run.heroes.find(x => x.id === id); if (!h) return false; q.hud.open({k: 'hero', id: h.id}); return true; }, got.id);
        if (opened){ await p.waitForTimeout(700); await shot('run_hero'); await p.evaluate(() => { window.__iq.hud.modal = null; }); } } } }
  if (!courage) console.log('no FINDS COURAGE seen'); if (!shaken) console.log('no SHAKEN seen');
  if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
  await b.close();
})();
