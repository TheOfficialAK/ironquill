// R10, the Foot of the Unending as a camp-town: the tower stood up, the Foot opened, shot wide and close (the palisade
// and gate, the guild's pavilion, the hospital, the smith, the cook tent, the stair-mouth), by day and by night.
// Usage: node tools/shotsR10foot.cjs <outdir> [prefix] [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsR10', PRE = process.argv[3] || 'foot', PORT = process.argv[4] || process.env.PORT || '19399';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; if (q.startTest) q.startTest(null); }); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => { const q = window.__iq, g = q.guild, EG = await import('/src/sim/endgame.js'), FS = await import('/src/sim/finale.js'), U = await import('/src/sim/unending.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    q.hud.catchUp = null; g.realm.welcomed = true; const E = EG.fixEnd(g); for (const [k] of EG.NEEDS) E.met[k] = 1; E.done = 1; FS.finaleSnap(g, {name: g.name}); FS.finaleSeen(g);
    g.clock = Math.max(g.clock || 0, 4*1200 + 1200*.55); U.unendingDay(g); q.setSpeed(0);
    q.hud.watchScene = false; q.hud.open({k: 'town', place: U.FOOT_ID}); for (let i = 0; i < 200 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === U.FOOT_ID); i++) await wait(250);
    await wait(1500); q.hud.modal = {k: 'town', place: U.FOOT_ID}; const L = q.town.L; return {W: L.d.W, H: L.d.H, bld: L.bld.map(b => b.svc + ':' + b.w + 'x' + b.h).join(' ')}; });
  console.log(JSON.stringify(r));
  const shot = async (name, js) => { await p.evaluate(js); for (let i = 0; i < 10; i++){ await p.mouse.move(100 + i*15, 400); await p.waitForTimeout(250); } await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); };
  await shot('wide', `(() => { const q = window.__iq, L = q.town.L; q.town.cam = [L.d.W/2, L.d.H/2]; q.zoom(1, 'town'); })()`);
  for (const sv of ['inn', 'temple', 'smithy', 'cook']) await shot(sv, `(() => { const q = window.__iq, L = q.town.L, B = L.bld.find(b => b.svc === '${sv}'); q.setSpeed(1); if (B){ q.town.cam = [B.x + B.w/2 - 1, B.y + B.h/2 - 1]; } q.zoom(2, 'town'); })()`);
  await shot('gate', `(() => { const q = window.__iq, L = q.town.L; q.town.peek = null; q.town.cam = [L.d.W/2, L.d.H - 4]; q.zoom(1.6, 'town'); })()`);
  await shot('night', `(() => { const q = window.__iq, L = q.town.L; q.guild.clock = Math.floor(q.guild.clock/1200)*1200 + 1200*.92; q.town.cam = [L.d.W/2, L.d.H/2]; q.zoom(1.2, 'town'); })()`);
  if (errs.length) console.log('ERRORS\n' + errs.slice(0, 8).join('\n')); else console.log('shots ok'); await b.close();
})();
