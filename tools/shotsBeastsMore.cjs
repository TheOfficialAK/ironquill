// More great beasts (2 Dec, docs/designs/beasts-more.html): the realm map with several beasts roaming at once at rank A, zoomed
// out to show them, and one up close. Usage: node tools/shotsBeastsMore.cjs <outdir> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsbm', PORT = process.argv[3] || '8873';
require('fs').mkdirSync(OUT, {recursive: true});
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await wait(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(3000);
  await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await wait(2500);
  await p.evaluate(() => { const q = window.__iq; if (q.startTest) q.startTest(); });
  const got = await p.evaluate(async () => { const q = window.__iq, g = q.guild, B = await import('/src/sim/beasts.js'), R = await import('/src/sim/realm.js');
    g.realm.rank = 'A'; const S = B.fixBeasts(g); S.next = 0;
    const want = ['drake', 'bruin', 'ironshell', 'loom'];      // (the four new kinds called in turn, each by the realm's own pending kind)
    for (let k = 0; k < 160 && B.liveBeasts(g).length < 4; k++){ const has = new Set(B.liveBeasts(g).map(x => x.kind)); S.pending = want.find(w => !has.has(w)) || null; g.clock += R.DAY; B.beastsDay(g); for (const x of B.liveBeasts(g)) x.hunted = true; }      // (held at bay so none is hunted while they gather)
    for (const x of B.liveBeasts(g)){ x.hunted = false; x.learned = 0; } g.realm.welcomed = true;      /* (the pending kind comes back "come again": the shot shows them new) */
    q.hud.modal = null; q.hud.sceneToast = null; q.hud.open({k: 'realm'}); q.hud.arrived = null;
    const L = B.liveBeasts(g), pts = L.map(x => B.beastPt(g, x)), cx = pts.reduce((a, p) => a + p[0], 0)/pts.length, cy = pts.reduce((a, p) => a + p[1], 0)/pts.length;
    q.zoom(1, 'realm'); const M = q.realmMap; if (M) M.cam = [cx, cy]; await new Promise(r => setTimeout(r, 3000));
    return L.map(x => x.kind + '@' + x.region); });
  console.log('roaming', got.join(', ')); await p.screenshot({path: `${OUT}/realm_several.png`});
  for (let i = 0; i < got.length; i++){
    await p.evaluate(async i => { const q = window.__iq, B = await import('/src/sim/beasts.js'), x = B.liveBeasts(q.guild)[i];
      q.zoom(2.2, 'realm'); if (q.realmMap) q.realmMap.cam = B.beastPt(q.guild, x).slice(); await new Promise(r => setTimeout(r, 2600)); q.hud.arrived = null; q.hud.sceneToast = null; await new Promise(r => setTimeout(r, 300)); }, i);
    await p.screenshot({path: `${OUT}/realm_beast${i}.png`}); }
  await p.evaluate(async () => { const q = window.__iq; q.hud.open({k: 'hunts'}); await new Promise(r => setTimeout(r, 1500)); });
  await p.screenshot({path: `${OUT}/hunts_board.png`});
  await b.close();
})();
