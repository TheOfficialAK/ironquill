// Frame strips for iq-m5-070 (the party walks like people) at phone size, 402x874 at 3x: the party walking a corridor
// and crossing a room, four frames about half a second apart each, played at 1x. Run against main and the branch for before and after.
// Usage: node tools/walkshots70.cjs <outdir> [port] [prefix]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/walk70', PORT = process.argv[3] || process.env.PORT || '8897', PRE = process.argv[4] || '';
// play a contract until the party has walked for a while with the leader in a passage (wide: in a room), then four frames
const FIND = (site, wide) => `let got = null;
  for (let seed = 1; seed <= 30 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; } q.testRun({seed: seed*101, site: '${site}', weather: null, pzAvoid: []}); const run = q.run;
    let calm = 0;
    for (let k = 0; k < 3000 && !run.result; k++){ q.step(1);
      const L = run.heroes.find(h => h.alive && !h.downed && ['knight', 'paladin'].includes(h.cls)), d = run.d; if (!L) break;
      const quiet = !run.inFight && !run.busy && !(run.fade > 0) && !L.act && run.heroes.every(h => !h.act);
      let open = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++){ const i = (Math.floor(L.y) + y)*d.W + Math.floor(L.x) + x; if (d.tiles[i] === 1) open++; }
      const room = d.roomOf[Math.floor(L.y)*d.W + Math.floor(L.x)] >= 0, ok = ${wide ? 'room && open >= 8' : '!room'};
      calm = quiet && ok && run.t > 20 ? calm + 1 : 0;
      if (calm > 30){ got = seed; break; } } }
  if (!got) throw new Error('not found');
  // let the view catch up in real time at 1x, still walking
  q.hud.modal = null; q.hud.banner = null; q.zoom(1.5, 'run'); q.setSpeed(1); await wait(1200);`;
const SHOTS = [['corridor', FIND('palewatch', false)], ['room', FIND('palewatch', true)]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (const h of Object.values(g.heroes)) h.lv = Math.max(h.lv || 1, 30); });
  for (const [name, js] of SHOTS){
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      for (let f = 0; f < 4; f++){ await p.screenshot({path: `${OUT}/${PRE}${name}-${f}.png`});
        await p.waitForTimeout(550); }
      await p.evaluate(() => window.__iq.setSpeed(0));
      console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
