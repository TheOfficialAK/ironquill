// Shots for iq-m5-113 at phone size: the installed iPhone 17 Pro (402x874 at 3x, insets 62 top and 34 bottom), its
// window reported short of the screen as an installed app can (by the bottom inset, or by the status bar's height as in
// the user's screenshot of 3 Nov), or whole. Each shot is the game's own canvas laid on the screen's black at full size,
// so a canvas that stops short shows the black band under it. Screens: a lit dungeon corridor with the party along its
// wall (the user's frame), the realm, the Guild Quarter, a sheet open (the Heroes list); and the dungeon's party cropped
// at 3x, lit as before iq-m5-113 (window.__IQ_LIT = {nounit: 1}) and after.
// Usage: node tools/shots113.cjs <outdir> [port] [prefix] [short: inset|bar|none] [old]
//   old: emulate the window-only sizing of iq-m5-106 (the build the user has) by hiding navigator.standalone
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/shots113', PORT = process.argv[3] || process.env.PORT || '8765', PRE = process.argv[4] || '', SHORT = process.argv[5] || 'bar', OLD = process.argv[6] === 'old';
const SH = {inset: 34, bar: 63, none: 0}[SHORT];
const RUN = `q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
  const run = q.testRun({seed: 707, site: 'millers', weather: null, pzAvoid: []}); q.step(2); const d = run.d;
  const fl = (c, r) => { const t = d.tiles[r*d.W + c]; return t === 1 || t === 3; }, wall = (c, r) => d.tiles[r*d.W + c] === 0; let at = null;
  for (let r = 2; r < d.H - 3 && !at; r++) for (let c = 3; c < d.W - 8 && !at; c++){ let ok = true; for (let i = -2; i < 6; i++) if (!fl(c + i, r) || !fl(c + i, r + 1) || !wall(c + i, r - 1)) ok = false; if (ok) at = [[c - 1.2, r + 1.3], [c + .5, r + .5], [c + 1.6, r + .45], [c + 2.7, r + .4]]; }
  d.tiles.forEach((t, i) => run.explored[i] = 1); if (run.visible) run.visible.fill(1); run.foes.forEach(f => { f.alive = false; f.hp = 0; });
  run.heroes.forEach((h, i) => { const [x, y] = at[i]; h.x = h.px = x; h.y = h.py = y; h.path = null; h.alive = true; h.downed = false; h.facing = 1; });
  run.cam = [at[1][0] + 1, at[1][1] + .3]; run.torchT = run.t + 999; q.hud.banner = null; q.setSpeed(0); q.zoom(1, 'run'); await wait(400); q.views.run.cam = null; await wait(800);`;
const SHOTS = [
  ['dungeon', RUN],
  ['realm', `q.hud.open({k: 'realm'}); q.realm.cam = null; await wait(1500);`],
  ['hall', `q.hud.open({k: 'hallmap'}); q.hall.cam = null; await wait(2500);`],
  ['sheet', `q.hud.open({k: 'roster'}); await wait(900);`]];
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874 - SH}, screen: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  await p.addInitScript(old => { Object.defineProperty(Navigator.prototype, 'standalone', {get: () => old ? undefined : true, configurable: true}); }, OLD);
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await p.addStyleTag({content: '#safe{height:62px !important} #safeb{height:34px !important}'});
  await p.evaluate(async () => { window.dispatchEvent(new Event('resize')); const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    if (q.startTest) q.startTest(null); q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; });
  const grab = async name => { const url = await p.evaluate(() => { const cv = document.getElementById('screen'), o = document.createElement('canvas'); o.width = Math.round(402*3); o.height = Math.round(874*3); const g = o.getContext('2d');
      g.fillStyle = '#07060a'; g.fillRect(0, 0, o.width, o.height); g.drawImage(cv, 0, 0); return {url: o.toDataURL(), css: cv.style.height, inner: window.innerHeight}; });
    fs.writeFileSync(`${OUT}/${PRE}${name}.png`, Buffer.from(url.url.split(',')[1], 'base64')); return url; };
  for (const [name, js] of SHOTS){
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      const info = await grab(name); console.log(name, 'canvas', info.css, 'window', info.inner);
      if (name === 'dungeon') for (const [lit, tag] of [[{nounit: 1}, 'party_before'], [null, 'party_after']]){
        const url = await p.evaluate(async lit => { const q = window.__iq, v = q.views.run; globalThis.__IQ_LIT = lit; await new Promise(r => setTimeout(r, 300)); const P = q.run.heroes.map(h => { const [a, b2] = v.iso(h.x, h.y); return [a + v.ox, b2 + v.oy]; });
          const k = document.getElementById('screen').width/v.w, x0 = Math.min(...P.map(p => p[0])) - 40, y0 = Math.min(...P.map(p => p[1])) - 60, x1 = Math.max(...P.map(p => p[0])) + 40, y1 = Math.max(...P.map(p => p[1])) + 16;
          const o = document.createElement('canvas'); o.width = Math.round((x1 - x0)*k); o.height = Math.round((y1 - y0)*k); const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(document.getElementById('screen'), x0*k, y0*k, o.width, o.height, 0, 0, o.width, o.height);
          globalThis.__IQ_LIT = null; return o.toDataURL(); }, lit);
        fs.writeFileSync(`${OUT}/${PRE}${tag}.png`, Buffer.from(url.split(',')[1], 'base64')); } }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 6));
  await b.close();
})();
