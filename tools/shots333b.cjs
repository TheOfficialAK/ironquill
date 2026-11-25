// iq-m5-333b, phone-sized (402 x 874 at a pixel ratio of 2): every great beast on its own battlefield and every giant
// beyond the lair, a moment into the fight, the camera on it and drawn closer; then the same seen from behind (its art
// swapped for its back, '<name>_bk', as the rig does when it walks away up the screen). Run against a checkout of main
// for the before and this one for the after, with a prefix each.
// Usage: node tools/shots333b.cjs <outdir> [port] [prefix] [front|back|both] [kinds]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots333b', PORT = process.argv[3] || process.env.PORT || '19433', PRE = process.argv[4] || '', WHICH = process.argv[5] || 'both';
const BEASTS = [['thornback', 'bf_clearing', 'heartland'], ['greymaw', 'bf_ravine', 'frostspine'], ['mirecoil', 'bf_mere', 'gloamfen'], ['rimehorn', 'bf_lake', 'rimefields'],
  ['gryphon', 'bf_cliff', 'fells'], ['wealdfather', 'bf_clearing', 'deepweald'], ['behemoth', 'bf_vents', 'cinder'], ['dragon', 'bf_vents', 'cinder']];
const GIANTS = ['undead', 'cultist', 'giant', 'sylvan', 'construct', 'brood'];
const ONLY = process.argv[6] ? new Set(process.argv[6].split(',')) : null;
require('fs').mkdirSync(OUT, {recursive: true});
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await wait(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000}); await wait(1500);
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} window.__iq.guild.realm.welcomed = true; });
  const shot = async (name, start, back) => {
    await p.evaluate(() => { const g = window.__iq.guild; g.clock = 10*1800 + 11*75; });      // (the same hour of the same day for every shot)
    const t = await p.evaluate(start); if (t == null){ console.log('no scene', name); return; }
    // a moment into the fight, the camera held on the beast and drawn closer
    const ok = await p.evaluate(async ([t, back]) => { const q = window.__iq; q.setSpeed(1); q.guild.clock += +(window.__AT || 1.2); await new Promise(r => setTimeout(r, 1600));
      const R = q.sceneRun; if (!R) return 'no run'; const f = R.foes.find(f => f.alive && f.layers && /^mg/.test(f.layers[0])) || R.foes[0]; if (!f) return 'no foe';
      if (back && f.layers && !/_bk$/.test(f.layers[0])) f.layers = [f.layers[0] + '_bk'];
      q.setSpeed(0); q.zoom(2, 'scene'); const C = q.sceneCam; if (C && C.c){ C.c[0] = f.x; C.c[1] = f.y - 1.2; C.hand = performance.now() + 1e9; }
      await new Promise(r => setTimeout(r, 1800)); if (C && C.c){ C.c[0] = f.x; C.c[1] = f.y - 1.2; } await new Promise(r => setTimeout(r, 900)); return f.layers.join('|'); }, [t, back]);
    await p.screenshot({path: `${OUT}/${PRE}${name}${back ? '_back' : ''}.png`}); console.log(name, back ? 'back' : 'front', ok);
    await p.evaluate(async t => { const q = window.__iq; q.setSpeed(1); q.guild.clock += t + 4; await new Promise(r => setTimeout(r, 900)); }, t); };
  const backs = WHICH === 'both' ? [false, true] : [WHICH === 'back'];
  for (const [k, map, region] of BEASTS) if (!ONLY || ONLY.has(k)) for (const bk of backs) await shot(`beast_${k}`, `window.__iq.testBeast('${k}', '${map}', '${region}', 4, 'clear', 7)`, bk);
  for (const fam of GIANTS) if (!ONLY || ONLY.has(fam)) for (const bk of backs) await shot(`giant_${fam}`, `window.__iq.testGiant('${fam}', 4)`, bk);
  await b.close();
})();
