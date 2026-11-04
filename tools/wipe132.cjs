// The launch wipe (iq-m5-132, src/net/epoch.js), in a browser: a save from before the epoch is put away on the first
// open and the guild starts from nothing; the next open keeps the new guild; the device's id stays.
// Usage: node tools/wipe132.cjs [port]   (prints "launch wipe works" or what failed)
const { chromium } = require('playwright'); const PORT = +(process.argv[2] || 8765);
(async () => { const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}}); const p = await c.newPage(); const bad = [];
  const ready = () => p.waitForFunction(() => window.__iq && window.__iq.guild && !window.__iq.start.on, null, {timeout: 180000});
  await p.goto(`http://localhost:${PORT}/?dev=1`); await ready();
  // an old guild: a few days played, saved, and its epoch mark taken away (as on a device that played before the launch)
  await p.evaluate(() => { const q = window.__iq; for (let i = 0; i < 24*4; i++) q.advance(75); q.guild.contracts = Math.max(3, q.guild.contracts || 0); q.guild.gold = 4321;
    localStorage.setItem('ironquill.guild', JSON.stringify(q.guild)); localStorage.setItem('ironquill.tips', '{"hall":1}'); localStorage.removeItem('ironquill.epoch'); });
  const dev0 = await p.evaluate(() => localStorage.getItem('ironquill.device'));
  await p.reload(); await ready();
  const a = await p.evaluate(() => { const g = window.__iq.guild; return {gold: g.gold, contracts: g.contracts || 0, day: Math.floor((g.clock || 0)/1800) + 1, epoch: localStorage.getItem('ironquill.epoch'), tips: localStorage.getItem('ironquill.tips'), dev: localStorage.getItem('ironquill.device'), wiped: globalThis.__IQ_BOOT && globalThis.__IQ_BOOT.wiped}; });
  if (a.gold === 4321 || a.contracts) bad.push('the old guild survived the wipe: ' + JSON.stringify(a));
  if (a.epoch !== 'launch-1') bad.push('no epoch mark after the wipe');
  if (a.dev !== dev0) bad.push('the device id changed');
  if (!a.wiped) bad.push('boot did not report a wipe');
  // the new guild plays, saves, and is kept on the next open
  await p.evaluate(() => { const q = window.__iq; q.guild.gold = 777; localStorage.setItem('ironquill.guild', JSON.stringify(q.guild)); });
  await p.reload(); await ready();
  const k = await p.evaluate(() => ({gold: window.__iq.guild.gold, wiped: globalThis.__IQ_BOOT && globalThis.__IQ_BOOT.wiped}));
  if (k.gold !== 777 || k.wiped) bad.push('the new guild was wiped again: ' + JSON.stringify(k));
  console.log(JSON.stringify({after: a, next: k}));
  console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'launch wipe works');
  await b.close(); process.exit(bad.length ? 1 : 0); })();
