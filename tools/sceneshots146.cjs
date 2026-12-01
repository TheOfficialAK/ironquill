// Screenshots of the road and event scenes for the World Builder's scene audit (iq-m5-146, the user's 7 Nov: "the bridge
// is just some plank... the World Builder is not doing its job"): every scene, or the ones named, at a moment through it
// (k: a fraction of the scene's time), in the country named (land: terrain/region), at phone size 402x874 at 3x.
// D209=0 leaves out the fen's and the Cinder Reach's working country past the scene's edge (iq-m5-209, the before).
// Usage: node tools/sceneshots146.cjs <outdir> [port] [id[#branch][@frac][%terrain/region][~zoom],...] (serve the folder first)
// With no list it shots every SCENES entry in the farmland and each map once in the snow, the ash, the fen and the hills.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/sceneshots', PORT = process.argv[3] || process.env.PORT || '19420', LIST = process.argv[4] ? process.argv[4].split(',') : null;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} q.setSpeed(0); q.guild.realm.welcomed = true; q.hud.modal = null; q.hud.catchUp = null; });
  if (process.env.D209 === '0') await p.evaluate(async () => { const SD = await import('/src/world/scenedress209.js'); SD.SCENEDRESS209.on = false; });      // (D209=0: the fen's and the Reach's working country off past the edge, iq-m5-209)
  let list = LIST;
  if (!list){ const ids = await p.evaluate(async () => { const S = await import('/src/sim/scene.js'); const by = {}; for (const [k, v] of Object.entries(S.SCENES)) (by[v.map] = by[v.map] || []).push(k); return {all: Object.keys(S.SCENES), first: Object.values(by).map(v => v[0])}; });
    list = ids.all.map(id => id + '@.45');
    for (const land of ['hills/frostspine', 'ash/cinder', 'marsh/gloamfen', 'hills/vellmarch']) for (const id of ids.first) list.push(`${id}@.45%${land}`); }
  for (const spec of list){ const m = spec.match(/^([^@~#%]+)(?:#([^@~%]+))?(?:@([\d.]+))?(?:%([^~]+))?(?:~([\d.]+))?$/); if (!m) continue;
    const [, id, br, frac, land, zoom] = m, name = (id + (br ? '-' + br : '') + (land ? '_' + land.replace('/', '-') : '') + (frac ? '_' + frac : '') + (zoom ? '_z' + zoom : '')).replace(/[:%]/g, '-');
    try { await p.evaluate(async ([id, frac, land, zoom, br]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms));
        const L = land ? {terrain: land.split('/')[0], region: land.split('/')[1]} : null, SC = (await import('/src/sim/scene.js')).SCENES[id], B = SC && SC.beats || {};
        const branch = br || (B.ok || B.bad || B.any ? null : Object.keys(B)[0] || null);
        const t = await q.testScene(id, 1, branch, null, L); if (t == null) throw new Error('no scene');
        q.setSpeed(0); q.hud.modal = null; q.hud.watchScene = true; await wait(300); q.advance(Math.max(1, t*(+frac || .45))); if (zoom) q.zoom(+zoom, 'scene'); await wait(1500); }, [id, frac, land, zoom, br]);
      if (process.env.LIT){ await p.evaluate(v => { globalThis.__IQ_LIT = {[v]: true}; }, process.env.LIT); await p.waitForTimeout(500); }      /* (LIT=nomul: the frame without the light's multiply, the sweep's probe) */
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
