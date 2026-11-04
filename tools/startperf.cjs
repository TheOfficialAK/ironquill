// How long a cold launch takes to show something and to let the player in (iq-m5-088, the start page): the first frame
// drawn on the screen canvas, the moment the way in is offered (the start page's CONTINUE; before the start page, the
// game's own first frame), and the game's first frame. Played on a phone's viewport with the CPU slowed like a phone's,
// from the same saved guild each time, left a while ago (so the contract under way is replayed and time away is settled).
// Usage: PORT=8765 node tools/startperf.cjs [runs] [slow]     (runs: cold launches measured, default 5; slow: CPU x, default 4)
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8765, RUNS = +(process.argv[2] || 5), SLOW = +(process.argv[3] || 4), AWAY_H = +(process.env.AWAY_H || 3);
const URL = `http://localhost:${PORT}/?dev=1`;
// marks: the first drawImage onto the screen canvas; the game's first frame once time away is settled; the start page's own marks (globalThis.__IQ_BOOT) when it has them
const INIT = `(() => { const t0 = performance.timeOrigin; const M = globalThis.__IQ_PERF = {first: null, game: null};
  const P = CanvasRenderingContext2D.prototype, D = P.drawImage;
  P.drawImage = function(...a){ if (this.canvas && this.canvas.id === 'screen'){ const n = performance.now(); if (M.first == null) M.first = n;
      const B = globalThis.__IQ_BOOT; if (M.game == null && (!B || B.game != null) && globalThis.__iq && !globalThis.__iq.catching) M.game = n; }
    return D.apply(this, a); }; })();`;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
  await c.addInitScript(INIT); const p = await c.newPage(); const cdp = await c.newCDPSession(p);
  // the same save for every run (and for the build before the change, so the two are compared on the same contract):
  // made once and kept in FIXTURE (default /tmp/iq-startperf.json); delete it to make a new one
  const FIX = process.env.FIXTURE || '/tmp/iq-startperf.json', fs = require('fs');
  await p.goto(URL); await p.waitForFunction(() => window.__iq, null, {timeout: 60000});
  if (!fs.existsSync(FIX)){
    await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 60000}); await p.waitForTimeout(800);
    // a guild a few days in, with a contract under way
    await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 400) q.advance(300); for (let i = 0; i < 6; i++){ while (q.run && !q.run.result) q.step(400); let j = 0; while ((!q.run || q.run.result) && j++ < 600) q.advance(300); }
      q.step(900); q.setSpeed(0); });
    await p.waitForTimeout(1500);
    fs.writeFileSync(FIX, await p.evaluate(() => JSON.stringify({run: localStorage.getItem('ironquill.m1.run'), guild: localStorage.getItem('ironquill.guild'), start: localStorage.getItem('ironquill.start')})));
  }
  const fix = fs.readFileSync(FIX, 'utf8');
  const res = [];
  for (let r = 0; r < RUNS; r++){
    await p.evaluate(([h, fix]) => { const F = JSON.parse(fix), s = JSON.parse(F.run), g = JSON.parse(F.guild); const at = Date.now() - h*3600e3; s.at = at; g.at = at; s.guild = g; localStorage.clear(); localStorage.setItem('ironquill.epoch', 'launch-1'); localStorage.setItem('ironquill.m1.run', JSON.stringify(s)); localStorage.setItem('ironquill.guild', JSON.stringify(g)); if (F.start){ const S = JSON.parse(F.start); S.at = at; localStorage.setItem('ironquill.start', JSON.stringify(S)); } }, [AWAY_H, fix]);
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW});
    await p.reload({waitUntil: 'commit'});
    await p.waitForFunction(() => globalThis.__IQ_PERF && globalThis.__IQ_PERF.game != null, null, {timeout: 120000, polling: 50});
    const m = await p.evaluate(() => { const M = globalThis.__IQ_PERF, B = globalThis.__IQ_BOOT || {}; return {first: M.first, ready: B.ready != null ? B.ready : M.game, game: M.game, nav: performance.getEntriesByType('navigation')[0].responseEnd}; });
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
    res.push(m); console.log(`run ${r + 1}: first frame ${m.first.toFixed(0)} ms, way in ${m.ready.toFixed(0)} ms, game ${m.game.toFixed(0)} ms`);
    await p.waitForTimeout(1500);
  }
  const med = k => { const v = res.map(m => m[k]).sort((a, b) => a - b); return v[Math.floor(v.length/2)]; };
  console.log(`median (CPU x${SLOW}, away ${AWAY_H} h): first frame ${med('first').toFixed(0)} ms, way in ${med('ready').toFixed(0)} ms, game ${med('game').toFixed(0)} ms`);
  await b.close();
})();
