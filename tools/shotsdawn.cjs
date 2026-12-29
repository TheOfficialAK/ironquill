// Riders at dawn on the iPhone 16 Pro (29 Dec). Usage: node tools/shotsdawn.cjs <dir> <port> <save with such a raid begun> [secs into the raid,...] [zoom]   (serve the folder first)
const { chromium } = require('./police/fixedguild.cjs'), fs = require('fs');
const [,, DIR, PORT, RAID, AT = '60,91,93,95,103,112', Z = ''] = process.argv; fs.mkdirSync(DIR, {recursive: true});
(async () => { const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), g = JSON.parse(fs.readFileSync(RAID, 'utf8')); g.at = Date.now();
  await c.addInitScript(s => { try { if (!localStorage.getItem('ironquill.guild')) localStorage.setItem('ironquill.guild', s); } catch (e){} }, JSON.stringify(g));
  const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', String(e.stack || e).slice(0, 500))); p.on('console', m => { if (m.type() === 'error') console.log('con', m.text().slice(0, 200)); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000});
  const run = js => p.evaluate(async js => (new Function('return (async () => { const q = window.__iq, G = q.guild; ' + js + '})()'))(), js);
  console.log(await run(`q.startTest && q.startTest(null); q.setSpeed(0); G.realm.welcomed = true; G.realm.seatAsk = null; q.hud.modal = null; q.hud.open({k: 'hallmap'}); window.__t0 = G.realm.raids.live.start; return [Object.keys(G.heroes).length, G.clock - window.__t0, !!G.realm.raids.live];`));
  if (Z) await run(`q.zoom(${Z}, 'hall');`);
  let was = 0; for (const s of AT.split(',').map(Number)){ await run(`q.setSpeed(0); G.clock = window.__t0 + ${s};`); for (let i = 0; i < 80; i++){ await p.waitForTimeout(400); if (await run(`const R = q.raidRun; return !!R && !R.catching && R.tick > ${was};`)) break; }
    await p.waitForTimeout(2600); was = await run('return q.raidRun ? q.raidRun.tick : 0;'); await run('G.realm.seatAsk = null; q.hud.banner = null;'); await p.screenshot({path: `${DIR}/t${s}.jpg`, type: 'jpeg', quality: 82}); console.log(s, was); }
  await b.close(); })();
