// Shots of the epic journeys' pilot (iq-m5-187): Osric's card, the West Stair trek, the Door of Marks, Old Tobias's lamp
// room (a haven, with its stage card), Karrowdeep's halls (a deep), the Hall of a Thousand Pillars, the Hammer Hall, the
// master's card and the Gnawer, THE WAY SO FAR, the epic in the quest book, the chip while it waits, and the East Gate.
// Usage: python3 -m http.server <port> (in the checkout), then node tools/shots190.cjs <dir> [port] [names,...]
// Prints each shot's sheet and any page error. Small PNGs (deviceScaleFactor 1, the phone's own size) for the record.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots190', PORT = process.argv[3] || process.env.PORT || 8765, ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const DPR = +(process.env.DPR || 1);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']}), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: DPR, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.addStyleTag({content: '#safe{height:62px !important} #safeb{height:34px !important}'});
  await p.evaluate(() => { window.dispatchEvent(new Event('resize')); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} const q = window.__iq; q.guild.realm.welcomed = true; });
  const w = ms => p.waitForTimeout(ms), shot = async (n, note) => { if (ONLY && !ONLY.includes(n)) return; const m = await p.evaluate(() => { const h = window.__iq.hud; return (h.modal && h.modal.k) || h.mode; }); await p.screenshot({path: `${OUT}/${n}.png`}); console.log(n, m, note || ''); };
  const until = async (fn, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms){ if (await p.evaluate(fn)) return true; await w(250); } return false; };
  // Osric's card on the realm map
  await p.evaluate(async () => { const q = window.__iq; await q.testEpic('karrow', {ask: true}); q.hud.open({k: 'realm', co: true}); });
  await w(2500); await shot('ask', 'TAKE IT ON / NOT YET');
  // the quest book's entry
  await p.evaluate(() => { const q = window.__iq; q.guild.realm.epics.ask = null; q.hud.open({k: 'quest', key: 'epic:karrow', back: 'realm'}); }); await w(800); await shot('questbook');
  // set out: the West Stair
  await p.evaluate(async () => { const q = window.__iq; q.hud.open({k: 'realm', co: true}); await q.testEpic('karrow'); q.setSpeed(1); for (let i = 0; i < 6 && !q.epic; i++) q.advance(40); });
  await until(() => window.__iq.epic && window.__iq.hud.mode === 'scene', 20000); await w(9000); await shot('weststair', 'the trek');
  await p.evaluate(() => window.__iq.setSpeed(3)); await w(6000); await shot('weststair2');
  // the Door of Marks
  await p.evaluate(async () => { await window.__iq.epicSkip('door'); window.__iq.advance(5); window.__iq.hud.companyView(); }); await w(14000); await shot('door', 'the lamp-script door');
  // the Lamp Road (a deep)
  await p.evaluate(async () => { await window.__iq.epicSkip('lamproad'); window.__iq.advance(5); window.__iq.hud.companyView(); }); await until(() => window.__iq.run && !window.__iq.run.result, 30000); await w(12000); await shot('lamproad', 'Karrowdeep\'s halls');
  await p.evaluate(() => { const q = window.__iq; q.step(4000); }); await w(3000); await shot('lamproad2');
  // the lamp room (a haven) and its card
  await p.evaluate(async () => { await window.__iq.epicSkip('lamproom'); window.__iq.advance(5); window.__iq.hud.companyView(); }); await until(() => window.__iq.hud.mode === 'scene', 20000); await w(9000); await shot('lamproom', 'a haven');
  await p.evaluate(() => { const q = window.__iq, O = q.epic; if (O){ O.queue = [{k: 'card', card: 'stop'}]; O.cur = null; } q.advance(10); }); await w(1500); await shot('havencard', 'A GOOD PLACE TO STOP');
  await p.evaluate(() => window.__iq.hud.open({k: 'epic', back: null})); await w(800); await shot('wayso', 'THE WAY SO FAR');
  await p.evaluate(() => { const q = window.__iq; q.hud.open({k: 'realm', co: true}); }); await w(2000); await shot('waits', 'the chip while it waits');
  // the Hall of a Thousand Pillars, the Hammer Hall
  await p.evaluate(async () => { const q = window.__iq; q.hud.companyView(); const O = q.epic; if (O && O.cur && O.cur.k === 'card') O.cur.answer = 'on'; await q.epicSkip('pillars'); q.advance(5); q.hud.companyView(); }); await w(14000); await shot('pillars', 'the light-wells');
  await p.evaluate(async () => { await window.__iq.epicSkip('hammer'); window.__iq.advance(5); window.__iq.hud.companyView(); }); await w(15000); await shot('hammer', 'the forge-city');
  // the master's card and the Gnawer
  await p.evaluate(async () => { await window.__iq.epicSkip('gnawer'); window.__iq.advance(5); window.__iq.hud.companyView(); }); await w(9000); await p.evaluate(() => { const O = window.__iq.epic; if (O && O.cur && O.cur.k === 'scene') O.cur.at -= 999; window.__iq.advance(5); window.__iq.hud.companyView(); }); await w(1500); await shot('lair', 'GO IN / FALL BACK');
  await p.evaluate(() => { const q = window.__iq, O = q.epic; if (O && O.cur && O.cur.k === 'card') O.cur.answer = 'in'; q.advance(10); q.hud.companyView(); }); await until(() => window.__iq.run && !window.__iq.run.result, 30000);
  await p.evaluate(() => { const q = window.__iq; for (let i = 0; i < 60 && q.run && !q.run.result && !(q.run.foes || []).some(f => f.alive && f.boss && !f.hidden); i++) q.step(200); }); await w(5000); await shot('gnawer', 'the great beast');
  // the East Gate
  await p.evaluate(async () => { const q = window.__iq; await q.epicSkip('eastgate'); q.advance(5); q.hud.companyView(); }); await w(10000); await shot('eastgate');
  console.log(errs.length ? 'ERRORS\n' + [...new Set(errs)].slice(0, 12).join('\n') : 'no page errors');
  await b.close();
})();
