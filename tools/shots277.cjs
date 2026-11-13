// iq-m5-277, phone-sized (the iPhone 17 Pro Max): the great beasts. A battlefield of each kind with its beast and a party
// at a moment into the fight, the beast on the realm map (its trail, the burned farms, the roads it shuts), and the card
// that offers the hunt. Usage: node tools/shots277.cjs <outdir> [port] [prefix] [list]   list: kind:map:region:n,...
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots277', PORT = process.argv[3] || process.env.PORT || '8794', PRE = process.argv[4] || '';
const LIST = (process.argv[5] || 'thornback:bf_clearing:heartland:4,greymaw:bf_ravine:frostspine:6,mirecoil:bf_burnt:gloamfen:4,behemoth:bf_fort:cinder:8,rimehorn:bf_lake:rimefields:6,dragon:bf_cliff:cinder:12,gryphon:bf_ravine:fells:6').split(',').map(s => s.split(':'));
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  await p.evaluate(() => { const s = document.querySelector('canvas'); const ev = (t, x, y) => s.dispatchEvent(new PointerEvent(t, {clientX: x, clientY: y, bubbles: true})); void ev; });
  for (const [kind, map, region, n] of LIST){
    const t = await p.evaluate(async ([kind, map, region, n]) => { const q = window.__iq; q.setSpeed(1); return q.testBeast(kind, map, region, +n); }, [kind, map, region, n]);
    if (t == null){ console.log('no scene', kind); continue; }
    // into the fight: the clock moved on so the replay is a third of the way in
    await p.evaluate(async ([t, at]) => { const q = window.__iq; q.guild.clock += Math.min(60, t*at); await new Promise(r => setTimeout(r, 2200)); }, [t, +(process.env.AT || .35)]);
    await p.screenshot({path: `${OUT}/${PRE}field_${kind}_${map}.png`}); console.log('field', kind, map, Math.round(t), 's');
    await p.evaluate(async t => { window.__iq.guild.clock += t; await new Promise(r => setTimeout(r, 1500)); }, t); }
  // the beast on the realm map, and its card
  const where = await p.evaluate(async () => { const q = window.__iq, g = q.guild, B = await import('/src/sim/beasts.js'), R = await import('/src/sim/realm.js');
    g.realm.rank = 'D'; const S = B.fixBeasts(g); S.next = 0; for (let k = 0; k < 40 && !B.liveBeasts(g).length; k++){ g.clock += R.DAY; B.beastsDay(g); }
    const b = B.liveBeasts(g)[0]; if (!b) return null; for (let k = 0; k < 6; k++){ g.clock += R.DAY; B.beastsDay(g); }
    q.hud.modal = null; q.hud.open({k: 'realm'}); q.zoom(2, 'realm'); const pt = B.beastPt(g, b); const M = q.realmMap; if (M) M.cam = pt.slice();
    await new Promise(r => setTimeout(r, 2500)); return {kind: b.kind, near: b.near, pt}; });
  console.log('map', JSON.stringify(where)); await p.screenshot({path: `${OUT}/${PRE}realm_beast.png`});
  await p.evaluate(async () => { const q = window.__iq, g = q.guild, B = await import('/src/sim/beasts.js'), b = B.liveBeasts(g)[0]; if (!b) return; const S = B.fixBeasts(g);
    S.ask = {id: b.id, at: g.clock, until: g.clock + 1e9, hours: 14, def: 'squads', why: 'with squads beside it the Company can bring it down (level 34 against about 36)', from: 'hall'}; await new Promise(r => setTimeout(r, 1500)); });
  await p.screenshot({path: `${OUT}/${PRE}card_hunt.png`});
  await b.close();
})();
