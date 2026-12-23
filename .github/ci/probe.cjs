// temporary: the haze over uncharted places on the realm map, the same view with the old picture and the new, at the iPhone 16 Pro's size
const port = process.argv[2];
(async () => { const { chromium } = require('playwright'), b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${port}/?dev=1&gl=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3500);
  const r = await p.evaluate(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild, M0 = await import('/src/sim/realm.js'), G = (await import('/src/gfx/glbatch.js')).GL;
      for (let s = 1; s < 400; s++){ g.realm.seed = s; if (M0.weatherAt(g).k === 'clear') break; }
      g.clock = (Math.floor(g.clock/1800) + 1)*1800 + 11*75; q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(2500); return {gl: !!G.on, seed: g.realm.seed}; });
  await p.evaluate(() => { window.__iq.guild.realm.welcomed = true; });
  const s = await p.evaluate(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(0); q.hud.arrived = null; q.hud.banner = null; const m = q.realmMap; m.follow = false; m.glide = null; if (m.clouds) m.clouds.length = 0; m.focus(3240, 1850); q.zoom(1.3, 'realm'); await wait(9000); return {fog: !!m.fog, zoom: m.zoom}; });
  console.log('graphics chip', JSON.stringify(r), JSON.stringify(s));
  const shot = async n => console.log(`IMG ${n} ` + (await p.screenshot({type: 'jpeg', quality: 74})).toString('base64'));
  const cost = () => p.evaluate(async () => { const m = window.__iq.realmMap, o = m.draw, T = []; m.draw = function(...a){ const t = performance.now(); const v = o.apply(this, a); T.push(performance.now() - t); return v; }; await new Promise(r => setTimeout(r, 4000)); m.draw = o; T.sort((a, b) => a - b); return {frames: T.length, mid: T.length ? +T[T.length >> 1].toFixed(2) : null}; });
  await shot('after'); console.log('map draw, new', JSON.stringify(await cost()));
  await p.evaluate(async () => { const src = await (await fetch('/src/view/realmmap.js')).text(), { rng } = await import('/src/sim/rng.js'), cut = h => { const t = src.slice(src.indexOf(h)); return t.slice(0, t.indexOf('\n}\n') + 2); };
    const hex = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)); const old = new Function('rng', 'P', 'hex', cut('function valueNoise(seed)') + '\nconst hazeAt = (e, v) => Math.max(0, Math.min(.84, ((1 - e)*2.1 + (v - .5)*1.3)*Math.min(1, (1 - e)*2.4)));\n' + cut('function makeFog()') + '; return makeFog();'); window.__iq.realmMap.fog = old(rng, {fog: '#c4ccd8'}, hex); });
  await p.waitForTimeout(1500); await shot('before'); console.log('map draw, old', JSON.stringify(await cost()));
  console.log('page errors', errs.length, errs.slice(0, 3).join('|')); await b.close(); })().catch(e => { console.log('probe', e.stack); process.exit(0); });
