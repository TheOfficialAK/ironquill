// Shots of a deck riding the water (iq-m5-264): a ship and a riverboat, calm and in wind, each at the moment its stem rides
// highest and lowest (the swell pinned by __IQ_HEAVE, view/deckart.js), at phone size, zoomed in so a pixel's rise shows.
// Usage: node tools/shots264.cjs <outdir> [port] (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots264', PORT = process.argv[3] || process.env.PORT || '19420';
const CASES = [['shipdeck', 'squall', 'sea', 'calm'], ['shipdeck', 'squall', 'sea', 'wind'], ['riverboat', 'passenger', 'river', 'calm'], ['riverboat', 'passenger', 'river', 'wind']];
const SKY = {calm: {wind: .1, storm: 0}, wind: {wind: 1, storm: 1}};
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} q.setSpeed(0); q.guild.realm.welcomed = true; q.hud.modal = null; q.hud.catchUp = null; });
  for (const [kind, id, water, wx] of CASES){
    const phases = await p.evaluate(async ([water, sky]) => { const D = await import('/src/view/deckart.js'), V = {quay: null}, f = D.swell(V, water === 'sea', sky); let up = 0, dn = 0, bu = -1e9, bd = 1e9;
      for (let t = 0; t < 40; t += .05){ const m = f(t), s = m.h + m.a; if (s > bu){ bu = s; up = t; } if (s < bd){ bd = s; dn = t; } } return [up, dn, Math.round(bu*10)/10, Math.round(bd*10)/10]; }, [water, SKY[wx]]);
    for (const [ph, t] of [['up', phases[0]], ['down', phases[1]]]){ const name = `${kind}_${wx}_${ph}`;
      try { await p.evaluate(async ([id, water, t, sky]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); globalThis.__IQ_HEAVE = {t, sky};
          const tt = await q.testScene(id, 1, null, null, {terrain: 'farm', region: 'heartland', water}); if (tt == null) throw new Error('no scene');
          q.setSpeed(0); q.hud.modal = null; q.hud.watchScene = true; await wait(300); q.advance(Math.max(1, tt*.35)); q.zoom(1.6, 'scene'); await wait(1500); }, [id, water, t, SKY[wx]]);
        await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok', 'stem', ph === 'up' ? phases[2] : phases[3], 'px'); }
      catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
