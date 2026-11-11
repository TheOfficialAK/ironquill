// Screenshots of the water's own scenes (iq-m5-230): each on its deck or quay at a moment through it, at phone size.
// Usage: node tools/shots229.cjs <outdir> [port] [id[#branch][@frac][%river|sea|quay-river|quay-sea][~zoom],...] (serve the folder first)
// With no list: every water scene on its usual deck, the quay with each vessel, and a fight midway.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots229', PORT = process.argv[3] || process.env.PORT || '19420', LIST = process.argv[4] ? process.argv[4].split(',') : null;
const ALL = ['pirates#0@.5%river', 'pirates#1@.4%river', 'overboard@.5%river', 'fogbank@.5%river', 'passenger#0@.5%river', 'fishing@.5%sea', 'squall@.5%sea', 'stowaway#0@.6%sea', 'seabeast#1@.55%sea', 'seabeast#0@.4%sea',
  'harbourtoll#fight@.55%quay-river', 'harbourtoll#pay@.4%quay-sea', 'stranded#0@.5%quay-river', 'pirates#0@.5%river~1.4', 'squall@.3%sea~.7'];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} q.setSpeed(0); q.guild.realm.welcomed = true; q.hud.modal = null; q.hud.catchUp = null; });
  for (const spec of LIST || ALL){ const m = spec.match(/^([^@~#%]+)(?:#([^@~%]+))?(?:@([\d.]+))?(?:%([^~]+))?(?:~([\d.]+))?$/); if (!m) continue;
    const [, id, br, frac, wat, zoom] = m, name = (id + (br ? '-' + br : '') + (wat ? '_' + wat : '') + (frac ? '_' + frac : '') + (zoom ? '_z' + zoom : ''));
    try { await p.evaluate(async ([id, frac, wat, zoom, br]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms));
        const w = wat || 'river', L = {terrain: 'farm', region: 'heartland', water: w.replace('quay-', ''), quay: /^quay/.test(w)}, SC = (await import('/src/sim/scene.js')).SCENES[id], B = SC && SC.beats || {};
        const branch = br == null ? (B.ok || B.bad || B.any ? null : Object.keys(B)[0] || null) : /^\d+$/.test(br) ? +br : br;
        const t = await q.testScene(id, 1, branch, null, L); if (t == null) throw new Error('no scene');
        q.setSpeed(0); q.hud.modal = null; q.hud.watchScene = true; await wait(300); q.advance(Math.max(1, t*(+frac || .45))); if (zoom) q.zoom(+zoom, 'scene'); await wait(1800); }, [id, frac, wat, zoom, br]);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
