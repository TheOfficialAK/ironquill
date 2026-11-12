// the text size at SMALL and STANDARD: the Guild screen and a dungeon, on the iPhone 17 Pro Max and the 16 Pro
const { chromium } = require('playwright'), out = process.argv[2], port = process.argv[3] || 8765;
(async () => { const b = await chromium.launch();
  for (const [ph, w, h] of [['17promax', 440, 956], ['16pro', 402, 874]]) for (const [nm, t] of [['small', -1], ['standard', 0]]){
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 2, isMobile: true, hasTouch: true});
    await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    await p.evaluate(t => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} const q = window.__iq; q.guild.settings = Object.assign({}, q.guild.settings || {}, {text: t}); }, t);
    await p.waitForTimeout(1500);
    await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'guild'}); }); await p.waitForTimeout(1200);
    await p.screenshot({path: `${out}/guild-${ph}-${nm}.png`});
    await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.testRun({seed: 4242}); q.step(400); q.hud.modal = null; q.hud.toast = null; }); await p.waitForTimeout(2000);
    await p.screenshot({path: `${out}/dungeon-${ph}-${nm}.png`}); await p.close(); }
  await b.close(); })();
