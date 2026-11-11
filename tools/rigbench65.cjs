// The rig's cost per figure drawn (iq-m5-065), against the old drawing (a sprite a layer): the nine callings and
// townsfolk, walking and in a fight, drawn many times onto a canvas once their frames are warm.
// Usage: node tools/rigbench65.cjs [port]   (SLOW=4 slows the CPU like a phone; serve the folder first; PACK=1 the callings
// wear the travel kit, view/travelkit.js, iq-m5-209: its cost a figure against PACK=0)
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8865';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message)); await p.goto(`http://localhost:${PORT}/tools/rigstrip.html?bench#[]`); await p.waitForFunction(() => document.title === 'done');
  const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: +(process.env.SLOW || 1)});
  const r = await p.evaluate(async (PACK) => {
    const TK = await import('/src/view/travelkit.js'), { spr } = await import('/src/gfx/draw.js'), { rigDraw } = await import('/src/view/rig.js'), { gearLayers } = await import('/src/view/gearart.js');
    const cv = document.createElement('canvas'); cv.width = 1206; cv.height = 2000; const g = cv.getContext('2d');
    const units = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'].map((cls, i) => ({id: 'b' + i, cls, gear: {}, anim: {walk: 0, atk: 0, hit: 0, cast: 0}, facing: i % 2 ? -1 : 1}))
      .concat(['tf_man_a', 'tf_woman_b', 'tf_merchant', 'tf_guard', 'hs_porter', 'a_dog'].map((n, i) => ({id: 't' + i, layers: [n], anim: {walk: 0, atk: 0, hit: 0, cast: 0}, facing: 1})));
    const L = units.map(u => u.layers || gearLayers(u)), N = 400, now0 = performance.now()/1000;
    const old = k => { const t = performance.now(); for (let j = 0; j < N; j++) units.forEach((u, i) => { for (const n of L[i]) spr(g, n, 40 + (i % 8)*60, 60 + Math.floor(i/8)*60 + (j % 20)*40, u.facing < 0, 1); }); return (performance.now() - t)/(N*units.length)*1000; };
    const rig = (moving) => { const t = performance.now(); for (let j = 0; j < N; j++) units.forEach((u, i) => { u.anim.walk = j*.03; const X = 40 + (i % 8)*60, Y = 60 + Math.floor(i/8)*60 + (j % 20)*40, kit = PACK && u.cls; if (kit) TK.packUnder(g, u, X, Y, u.facing, 1); const RG = rigDraw(g, u, L[i], X, Y, u.facing, 1, now0 + j*.016, {moving: !!moving, dx: moving === 'back' ? -.1 : moving ? .1 : 0, dy: moving === 'back' ? -.02 : 0, wx: moving ? (moving === 'back' ? -1 : 1)*j*.03 : 0, wy: 0}); if (kit && RG) TK.packOver(g, u, X, Y, u.facing, 1, RG); }); return (performance.now() - t)/(N*units.length)*1000; };
    old(); rig(true); rig(false); rig('back');      // warm both (and walking away up the screen, from behind: iq-m5-195)
    return {oldUs: +old().toFixed(1), rigWalkUs: +rig(true).toFixed(1), rigIdleUs: +rig(false).toFixed(1), rigBackUs: +rig('back').toFixed(1)}; }, !!+(process.env.PACK || 0));
  console.log('microseconds a figure:', JSON.stringify(r));
  await b.close();
})();
