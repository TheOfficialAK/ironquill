// Mira with Wren at home and in a town: the Guild Quarter at the start (the founders at the ruin), then the first town
// the Company rests in, the camera on Wren. Serve the folder first. Usage: node tools/shotsfounders3.cjs <outdir> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/founders', PORT = process.argv[3] || '8765';
(async () => { require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage(), wait = ms => p.waitForTimeout(ms);
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await wait(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await wait(2500);
  const onWren = async (map, kind, name) => { const ok = await p.evaluate(([map, kind]) => { const q = window.__iq, M = q[map]; q.hud.catchUp = null; q.guild.realm.welcomed = true;
      let w = M && M.walkers && [...M.walkers.values()].find(w => w.name === 'Wren'); for (let i = 0; i < 40 && w && M.inside && M.inside(w); i++){ q.advance(120); w = [...M.walkers.values()].find(w => w.name === 'Wren'); } if (!w) return 'no Wren: ' + (M ? [...M.walkers.keys()].slice(0, 8).join(',') : 'no map'); M.cam = [w.x, w.y]; q.zoom(2.6, kind); q.setSpeed(1); return 'ok'; }, [map, kind]);
    await wait(3500); await p.evaluate(m => { const q = window.__iq, M = q[m], w = [...M.walkers.values()].find(w => w.name === 'Wren'); if (w) M.cam = [w.x, w.y]; q.setSpeed(0); }, map); await wait(400);
    console.log(await p.evaluate(() => JSON.stringify([globalThis.__MIRA, window.__iq.views.town && [window.__iq.views.town.ox, window.__iq.views.town.oy]])));
    if (ok === 'ok'){ await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); } else console.log(name, ok); };
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.hud.modal = null; q.hud.open({k: 'hallmap'}); }); await wait(1200);
  await onWren('hall', 'hall', 'mira-quarter');
  const t = await p.evaluate(() => { const q = window.__iq, g = q.guild; for (let k = 0; k < 3000; k++){ const T = g.realm.trip; if (T && T.phase === 'home' && T.place === 'town' && k > 5) return 'town'; q.advance(30); if (q.run && !q.run.result) q.step(4000); } return null; });
  if (t){ await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.hud.showResult = null; q.hud.watchScene = false; q.hud.open({k: 'town', place: 'town'}); }); await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready && q.town.place === 'town'; }, null, {timeout: 180000}).catch(() => {}); await wait(1500); await p.evaluate(() => { window.__iq.hud.modal = {k: 'town', place: 'town'}; });
    await onWren('town', 'town', 'mira-town'); } else console.log('no town reached');
  console.log(errs.length ? 'errors:\n' + errs.slice(0, 6).join('\n') : 'no page errors'); await b.close(); })();
