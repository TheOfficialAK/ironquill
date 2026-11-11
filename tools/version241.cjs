// The version as a button, with two builds (iq-m5-241): a copy of this checkout served with its service worker on (?sw=1),
// loaded and left to take charge; the copy's token then bumped (APP_VERSION in index.html, VERSION in sw.js) as a deploy
// would; the plate on the Guild screen's SETTINGS tapped by a real tap: it must save, reload and come back on the new token,
// with the old build's cache gone. A tap with nothing newer must say UP TO DATE and stay put.
// Usage: node tools/version241.cjs [port]   (prints "the version button updates the build")
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const PORT = +(process.argv[2] || 8791), ROOT = path.join(__dirname, '..');
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iqver-'));
  for (const f of ['index.html', 'sw.js', 'manifest.webmanifest']) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  for (const d of ['src', 'assets', 'icons']) cp.execFileSync('cp', ['-r', path.join(ROOT, d), dir]);
  const srv = cp.spawn('python3', ['-m', 'http.server', String(PORT)], {cwd: dir, stdio: 'ignore'});
  const bad = []; let b;
  try {
    await new Promise(r => setTimeout(r, 800));
    b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(String(e)));
    const url = `http://localhost:${PORT}/?sw=1&dev=1`, ready = () => p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    await p.goto(url); await ready();
    await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, {timeout: 60000}).catch(() => {});
    if (!(await p.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)))){ await p.reload(); await ready(); }
    const v0 = await p.evaluate(() => window.APP_VERSION), C0 = await p.evaluate(() => caches.keys());
    if (!C0.includes(v0)) bad.push(`the first build's cache is not there (${C0.join(', ')})`);
    // tap the plate on SETTINGS (a real tap, where the HUD put it)
    const tapPlate = async () => { const pt = await p.evaluate(() => { const q = window.__iq; q.hud.open({k: 'settings', prev: {k: 'guild'}}); return null; });
      await p.waitForTimeout(400);
      const hit = await p.evaluate(() => { const q = window.__iq, h = q.hud.hits.find(z => z.ver); if (!h) return null; const u = q.dev.us/q.dev.dpr; return {x: (h.x + h.w/2)*u, y: (h.y + h.h/2)*u, h: h.h*u}; });
      if (!hit) { bad.push('no version plate on SETTINGS'); return null; } if (hit.h < 40) bad.push(`the plate's tap is ${Math.round(hit.h)} CSS px tall (under 40)`);
      await p.touchscreen.tap(hit.x, hit.y); return hit; };
    // nothing newer: UP TO DATE, no reload
    await tapPlate(); await p.waitForTimeout(1500);
    const st = await p.evaluate(async () => (await import('/src/view/update.js')).UPD.state);
    if (st !== 'current') bad.push(`with nothing newer the plate says ${st}, not UP TO DATE`);
    // a deploy: the copy's token bumped
    const v1 = 'iq-m5-999';
    for (const f of ['index.html', 'sw.js']){ const P = path.join(dir, f); fs.writeFileSync(P, fs.readFileSync(P, 'utf8').split(v0).join(v1)); }
    const nav = p.waitForNavigation({timeout: 60000}).catch(() => null);
    await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; });
    await tapPlate(); await nav; await ready();
    await p.waitForTimeout(2500);      // (the new worker clears the old caches as it activates, just after it takes over)
    console.log('after:', JSON.stringify(await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const st = w => w && w.state; return {act: st(r.active), wait: st(r.waiting), inst: st(r.installing), ctl: !!navigator.serviceWorker.controller, t: performance.now()}; })));
    const v2 = await p.evaluate(() => window.APP_VERSION), C1 = await p.evaluate(() => caches.keys());
    if (v2 !== v1) bad.push(`after the tap the page runs ${v2}, not ${v1}`);
    if (C1.includes(v0)) bad.push(`the old build's cache ${v0} is still there`);
    if (!C1.includes(v1)) bad.push(`the new build's cache ${v1} is not there`);
    const saved = await p.evaluate(() => !!localStorage.getItem('ironquill.guild'));
    if (!saved) bad.push('no guild in local storage after the reload');
    if (errs.length) bad.push('page errors: ' + errs.slice(0, 3).join(' | '));
    console.log(`first build ${v0}, after the tap ${v2}; caches before: ${C0.join(', ')}; after: ${C1.join(', ')}`);
  } catch (e){ bad.push(String(e)); }
  finally { if (b) await b.close(); srv.kill(); fs.rmSync(dir, {recursive: true, force: true}); }
  for (const l of bad) console.log('FAIL ' + l);
  console.log(bad.length ? `${bad.length} failures` : 'the version button updates the build');
})();
