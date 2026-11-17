// Shots for iq-m5-305, the Armoury Plan's G9 (sets look the part): the founders in whole sets of their types (Brann in
// the Oathbound, Odrin in the Fenwitch's Weeds, Wren in the Rimewalker, Brynja in the Cinderborn) in a dungeon, the
// ring, the idle air and the marks, front and walking away; and a set piece on the floor with its call.
// Usage: node tools/shots305.cjs <outdir> [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots305', PORT = process.argv[3] || process.env.PORT || '8791';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2})).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(4000);
  const r = await p.evaluate(async () => { const q = window.__iq, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), g = q.guild, r = R.rng(305);
    q.setSpeed(0); const wear = {paladin: 'oath', mage: 'fen', ranger: 'rime', berserker: 'cinder'};
    for (const [n, h] of Object.entries(g.heroes)){ const id = wear[h.cls]; if (!id) continue; h.lv = Math.max(h.lv || 1, 30); for (let k = 0; k < 4; k++){ const it = I.makeSetPiece(r, 30, 0, id, k, ({paladin: 'plate', mage: 'cloth', ranger: 'leather', berserker: 'leather'})[h.cls]); it.uid = 'i' + (g.nextItem++); h.gear[it.slot === 'ring' && h.gear.ring && h.gear.ring.set ? 'ring2' : it.slot] = it; } }
    const run = q.testRun({seed: 11, site: 'palewatch'}); for (let k = 0; k < 30; k++) q.step(1); q.zoom(2.4, 'run'); return {heroes: run.heroes.map(h => h.name + ':' + Object.values(h.gear || {}).filter(x => x && x.set).length)}; });
  await p.waitForTimeout(1500); await p.screenshot({path: OUT + '/sets-dungeon.png'});
  await p.evaluate(() => { for (let k = 0; k < 120; k++) window.__iq.step(1); }); await p.waitForTimeout(1200); await p.screenshot({path: OUT + '/sets-dungeon2.png'});
  console.log(JSON.stringify({r, errors: errs.length})); if (errs.length) console.log(errs.slice(0, 5).join('\n'));
  await b.close(); process.exit(errs.length ? 1 : 0);
})();
