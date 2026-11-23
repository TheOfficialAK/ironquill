// iq-m5-330c, phone-sized (the iPhone 17 Pro Max): a fight's ending outside a dungeon. A great beast's hunt lost by a weak
// party (wiped), one where the Company falls back, and one won, each shot at moments through the ending: the beast over
// the fallen and leaving, the fallen helped up one by one, the walk off together, and the closing card; and Greymaw and
// the Thornback's fields with the new canines in the fight.
// The welcome card is put away first.
// Usage: node tools/shots330c.cjs <outdir> [port] [prefix]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/end330c', PORT = process.argv[3] || process.env.PORT || '8794', PRE = process.argv[4] || '';
require('fs').mkdirSync(OUT, {recursive: true});
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await wait(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(3000);
  await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await wait(2500);
  await p.evaluate(() => { const q = window.__iq; if (q.startTest) q.startTest(); q.guild.realm.welcomed = true; });
  // [kind, map, shift, label, moments as fractions of the scene's length]
  for (const [kind, map, shift, label, at, seed] of [['greymaw', 'bf_ravine', -30, 'wipe', [.4, .5, .6, .7, .8, .95], 4587], ['thornback', 'bf_clearing', -9, 'fallback', [.5, .7, .85, .97], 77], ['greymaw', 'bf_cliff', 22, 'won', [.3, .8, .97], 77]]){
    const t = await p.evaluate(async ([kind, map, shift, seed]) => { const q = window.__iq; q.setSpeed(1); return q.testBeast(kind, map, null, 4, 'clear', seed, shift); }, [kind, map, shift, seed]);
    if (t == null){ console.log('no scene', kind); continue; }
    let done = 0;
    for (const f of at){ await p.evaluate(async d => { window.__iq.guild.clock += d; await new Promise(r => setTimeout(r, 2200)); }, t*f - done); done = t*f;
      await p.screenshot({path: `${OUT}/${PRE}${label}_${kind}_${Math.round(f*100)}.png`}); console.log(label, kind, Math.round(t*f), 'of', Math.round(t), 's'); }
    await p.evaluate(async d => { window.__iq.guild.clock += d; await new Promise(r => setTimeout(r, 2600)); }, t - done + 3);
    await p.screenshot({path: `${OUT}/${PRE}${label}_${kind}_card.png`});
    await p.evaluate(async () => { const q = window.__iq; q.hud.sceneToast = null; q.guild.clock += 30; await new Promise(r => setTimeout(r, 800)); }); }
  await b.close();
})();
