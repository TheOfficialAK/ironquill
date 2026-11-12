/* The Annals sheet's cost a draw (iq-m5-272): a long guild's pages (a JSON of g.realm.annals, from a long headless
   run) put into the real game in a headless browser, the sheet opened, then view/collectsheet.js annalsSheet drawn
   again and again on an offscreen canvas (the median and the best of several rounds, microseconds a draw), with the
   measuring pass's canvas too as the HUD does. OLD=<module path> times another copy of the sheet's module the same way.
     PORT=<port> node tools/annalsperf272.cjs <annals.json> [draws] [rounds]
   The machine may be shared: compare runs taken side by side. */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [file, n0, r0] = process.argv.slice(2), N = +n0 || 200, R = +r0 || 5, A = JSON.parse(fs.readFileSync(file, 'utf8'));
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 402, height: 874}, deviceScaleFactor: 3});
  await p.goto(`http://localhost:${process.env.PORT || 8765}/?dev=1`); await p.waitForTimeout(1500);
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  const out = await p.evaluate(async ({A, N, R, mods}) => { const q = window.__iq; q.setSpeed(0); q.guild.realm.annals = A;
    q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'collections', prev: q.hud.modal}); q.hud.open({k: 'annals', prev: q.hud.modal});
    const res = {}; for (const [name, path] of mods){ const M = await import(path); const c1 = document.createElement('canvas'), c2 = document.createElement('canvas'); c1.width = 400; c1.height = 800; c2.width = 400; c2.height = 2;
      const g1 = c1.getContext('2d'), g2 = c2.getContext('2d'), draw = gg => { q.hud.hits = []; M.annalsSheet(q.hud, gg, 8, 120, 386, 600, () => {}); };
      draw(g1); draw(g2); const times = [];
      for (let r = 0; r < R; r++){ const t0 = performance.now(); for (let i = 0; i < N; i++){ draw(g2); draw(g1); } times.push((performance.now() - t0)*1000/N); }
      times.sort((a, b) => a - b); res[name] = {median: Math.round(times[Math.floor(times.length/2)]), best: Math.round(times[0])}; }
    return {pages: A.pages.length, lines: A.pages.reduce((a, P) => a + (P.lines || []).length, 0), res}; },
    {A, N, R, mods: [['this build', '/src/view/collectsheet.js']].concat(process.env.OLD ? [['old', process.env.OLD]] : [])});
  console.log(`${out.pages} pages, ${out.lines} lines; microseconds a frame (the sheet drawn and measured):`);
  for (const [k, v] of Object.entries(out.res)) console.log(`  ${k}: median ${v.median}, best ${v.best}`);
  await b.close(); })();
