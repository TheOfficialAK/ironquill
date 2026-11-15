// Screenshots for iq-m5-289a (fights that feel right) at phone size (402x874 at 3x), from real contracts with the founders:
//   kite_<site>       the ranger and the mage shooting from well back, a blade coming on, the tank between
//   charge_<site>_N   the paladin's Crusader's Charge run along the floor: the start, the middle and the blow (three frames)
// Usage: node tools/shots289a.cjs <outdir> [port] [sites e.g. palewatch,orra]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots289', PORT = process.argv[3] || '18700', SITES = (process.argv[4] || 'palewatch,orra,gloamfen').split(',');
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 180000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; q.guild.realm.welcomed = true;
    for (const h of Object.values(q.guild.heroes)){ h.lv = Math.max(h.lv || 1, 14); h.acumen = Math.max(h.acumen || .6, .8); if (h.cls === 'paladin'){ h.loadout = ['p_charge']; h.loadoutSet = true; } } });      // (the paladin carries his charge, so it is seen)
  const shot = async n => { await p.screenshot({path: `${OUT}/${n}.png`}); console.log('wrote', n); };
  const want = new Set(['kite', 'charge']);
  for (const [i, site] of SITES.entries()) for (let tries = 0; tries < 3 && want.size; tries++){
    await p.evaluate(([site, seed]) => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      q.testRun({seed, site, weather: null, pzAvoid: []}); q.zoom(2.2, 'run'); }, [site, 8900 + i*97 + tries*13]);
    for (;;){ const got = await p.evaluate(kinds => { const q = window.__iq, run = q.run, at = (x, y) => { if (q.view && q.view.cam) q.view.cam = [x, y]; };
        for (let n = 0; n < 60*20*4; n++){ q.step(1); if (run.result) return {end: true}; if (!run.inFight) continue;
          if (kinds.includes('charge')){ const P = run.heroes.find(h => h.rush && h.rush.done < .3 && h.rush.len > 2.4); if (P){ const e = P.rush.pts[P.rush.pts.length - 1]; at((P.x + e[0])/2, (P.y + e[1])/2); return {k: 'charge', id: P.id}; } }
          if (kinds.includes('kite')){ const R = run.heroes.filter(h => (h.cls === 'ranger' || h.cls === 'mage') && h.alive && !h.downed && h.target && h.target.alive);
            const blade = f => f.alive && f.aware && !(f.k || {}).proj; if (R.length === 2 && R.every(h => Math.hypot(h.target.x - h.x, h.target.y - h.y) > 5.5) && run.foes.some(f => blade(f) && R.some(h => Math.hypot(f.x - h.x, f.y - h.y) < 6))){ const x = (R[0].x + R[1].x)/2*.6 + R[0].target.x*.4, y = (R[0].y + R[1].y)/2*.6 + R[0].target.y*.4; at(x, y); q.zoom(1.7, 'run'); return {k: 'kite'}; } } }
        return {k: null}; }, [...want]);
      if (got.end){ break; } if (!got.k) continue;
      await p.waitForTimeout(500);
      if (got.k === 'charge'){ for (let f = 0; f < 3; f++){ await shot(`charge_${site}_${f + 1}`); await p.evaluate(id => { const q = window.__iq, h = q.run.heroes.find(u => u.id === id); for (let n = 0; n < 14 && h && h.rush; n++) q.step(1); if (h && !h.rush) q.step(2); }, got.id); await p.waitForTimeout(450); } }
      else await shot(`${got.k}_${site}`);
      want.delete(got.k); if (!want.size) break; } }
  if (want.size) console.log('not seen:', [...want].join(', '));
  if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
  await b.close();
})();
