// A save that cannot be read is picked up from the rolling copy in IndexedDB (iq-m5-145, src/main.js recoverLocal): the
// game saves a marked guild, the guild in local storage is cut short before the next load, and the guild must come back
// from the copy with the save light saying so. Needs Playwright and the local server on 19400 (PORT).
// Usage: node tools/recover145.cjs
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${process.env.PORT || 19400}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await p.waitForTimeout(2000);
  const before = await p.evaluate(async () => { const q = window.__iq; q.guild.gold = 4242; q.guild.name = 'Recovery Test'; q.hud.onGuild(); await new Promise(r => setTimeout(r, 1500));
    const snap = JSON.parse(localStorage.getItem('ironquill.m1.run') || 'null'); return {gold: q.guild.gold, snapHasGuild: !!(snap && snap.guild), last: (await q.backup('last'))}; });
  console.log('before', JSON.stringify(before));
  await p.addInitScript(() => { if (sessionStorage.getItem('corrupt')){ sessionStorage.removeItem('corrupt'); localStorage.setItem('ironquill.guild', '{"cut short'); } });      // (before the game reads it: the page saves itself as it is put away)
  await p.evaluate(() => sessionStorage.setItem('corrupt', '1'));
  await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await p.waitForTimeout(4000);
  const after = await p.evaluate(async () => { const q = window.__iq; return {gold: q.guild.gold, name: q.guild.name, note: q.loadNote, err: q.hud.loadErr, damaged: !!(await q.backup('damaged'))}; });
  console.log('after', JSON.stringify(after)); if (errs.length) console.log('errors', errs.slice(0, 3)); await b.close(); })();
