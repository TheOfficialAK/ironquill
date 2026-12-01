// R10b's paint cost (the main session, 1 Dec: no frame over budget when a town opens or pans): a fresh guild on the
// iPhone 16 Pro's shape opens a town for the first time (its cover and the first seconds after), then pans it fast, and
// says the frame times and the milliseconds spent painting buildings in each frame (view/buildart.js PAINT_COST).
//   node tools/paint10b.cjs [port] [places]    SLOW=4 slows the CPU like a phone; SPREAD=0 paints each building at once
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8873', PLACES = (process.argv[3] || 'highmoor').split(',');
(async () => { const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('ERR', String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.waitForTimeout(2000);
  await p.evaluate(async sp => { const q = window.__iq; q.setSpeed(1); q.hud.modal = null; const BA = await import('/src/view/buildart.js'); if (BA.RANGE_SPREAD) BA.RANGE_SPREAD.on = sp; if (BA.PAINT_COST) BA.PAINT_COST.on = true; }, process.env.SPREAD !== '0');
  const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: +(process.env.SLOW || 1)});
  const rec = ms => p.evaluate(async ms => { const BA = await import('/src/view/buildart.js'), fr = [], pc = []; let last = performance.now(), on = true;
    const tick = () => { const t = performance.now(); fr.push(t - last); last = t; pc.push(BA.PAINT_COST ? BA.PAINT_COST.ms : 0); if (BA.PAINT_COST) BA.PAINT_COST.ms = 0; if (on) requestAnimationFrame(tick); };
    if (BA.PAINT_COST){ BA.PAINT_COST.ms = 0; BA.PAINT_COST.big = ['', 0]; } requestAnimationFrame(tick); await new Promise(r => setTimeout(r, ms)); on = false; fr.shift(); pc.shift();
    const s = fr.slice().sort((a, b) => a - b), q = k => +s[Math.min(s.length - 1, Math.floor(s.length*k))].toFixed(1);
    return {frames: fr.length, p50: q(.5), p95: q(.95), worst: s.slice(-3).reverse().map(Math.round), paintMax: +Math.max(0, ...pc).toFixed(1), paintOver10: pc.filter(x => x > 10).length, paintTotal: Math.round(pc.reduce((a, b) => a + b, 0)), big: BA.PAINT_COST && BA.PAINT_COST.big[0] + ' ' + Math.round(BA.PAINT_COST.big[1])}; }, ms);
  for (const id of PLACES){
    const open = p.evaluate(id => { const q = window.__iq; q.hud.open({k: 'town', place: id}); }, id), r1 = rec(+(process.env.OPEN || 20000)); await open; console.log((id + ' first open').padEnd(24), JSON.stringify(await r1));
    await p.evaluate(() => { const q = window.__iq; q.zoom(1, 'town'); });
    const r2 = rec(5000); for (let k = 0; k < 4; k++){ const [x0, y0, dx, dy] = [[330, 500, -1, 0], [70, 500, 1, 0], [200, 750, 0, -1], [200, 250, 0, 1]][k];
      await p.mouse.move(x0, y0); await p.mouse.down(); for (let i = 0; i < 12; i++){ await p.mouse.move(x0 + dx*i*22, y0 + dy*i*40); await p.waitForTimeout(16); } await p.mouse.up(); }
    console.log((id + ' fast pan').padEnd(24), JSON.stringify(await r2)); }
  await b.close(); })();
