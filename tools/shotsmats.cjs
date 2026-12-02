// A room's sheet with a material's tip open (how to get it): node tools/shotsmats.cjs <dir> <port>
const { chromium } = require('playwright'); const fs = require('fs');
const DIR = process.argv[2] || 'docs/shots/mats', PORT = process.argv[3] || '19350';
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    const q = window.__iq, G = q.guild; q.setSpeed(0); G.realm.welcomed = true; G.gold = 9000; G.rooms.forge = 2; G.materials = {scrap: 64, dust: 3, essence: 1, ember: 1}; q.hud.modal = {k: 'room', id: 'forge'}; });
  await p.waitForTimeout(1500);
  for (const k of ['ember', 'dust', 'scrap', 'essence']){
    const pt = await p.evaluate(k => { const q = window.__iq, h = q.hud.hits.find(z => z.tip === 'mat:' + k); if (!h) return null; const s = q.dev.us / q.dev.dpr; return {x: (h.x + h.w/2)*s, y: (h.y + h.h/2)*s}; }, k);
    if (!pt) continue; await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(800); await p.screenshot({path: `${DIR}/room-tip-${k}.png`}); console.log('shot', k); break; }
  await p.screenshot({path: `${DIR}/room-after.png`}); console.log(errs.length ? errs : 'no page errors'); await b.close(); })();
