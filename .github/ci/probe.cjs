// temporary: the new places in a real browser at the iPhone 16 Pro's size, and the map's speed beside the build before
const { spawnSync, spawn } = require('child_process'); const port = process.argv[2], fs = require('fs');
const R = (n, a, e = {}, t = 420000) => { const r = spawnSync('node', a, {encoding: 'utf8', env: {...process.env, ...e}, timeout: t}); console.log('=== ' + n + ' exit ' + r.status + '\n' + (r.stdout || '').slice(-9000) + (r.stderr || '').slice(-600)); };
(async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3500);
  await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.setSpeed(1); });
  const run = async (n, js) => { try { const r = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); } catch (e){ return 'err ' + e.stack; } }, js); if (r) console.log(n, JSON.stringify(r)); } catch (e){ console.log(n, String(e).split('\n')[0]); } };
  const shot = async n => { const f = await p.screenshot({type: 'jpeg', quality: 62}); console.log('IMG ' + n + ' ' + f.toString('base64')); };
  const at = h => `{ const g = q.guild, D = 1800; g.clock = (Math.floor(g.clock/D) + 1)*D + ${h}*D/24; q.advance(1); }`;
  const open = id => `q.hud.watchScene = false; q.hud.open({k: 'town', place: '${id}'}); for (let i = 0; i < 160 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === '${id}'); i++) await wait(250); await wait(1500);`;
  const cam = (x, y, z) => `q.town.cam = [${x}, ${y}]; q.zoom(${z}, 'town'); await wait(1200); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(400);`;
  await run('clear', `const g = q.guild, M = await import('/src/sim/realm.js'); for (let d = 0; d < 40; d++){ g.clock = (Math.floor(g.clock/1800) + 1)*1800 + 800; if (M.weatherAt(g).k === 'clear') break; } q.advance(1);`);
  await run('hartsmend', open('hartsmend') + cam(18, 32, 1.5)); await shot('hartsmend-close');
  for (const id of ['sallowbar', 'hartsmend']){ await run('map ' + id, `q.hud.modal = null; const {placeById} = await import('/src/sim/world.js'), R = await import('/src/sim/realm.js'); q.hud.open({k: 'realm'}); await wait(2500); const pl = placeById('${id}'), N0 = R.NODES[pl.node], n = {x: N0[0], y: N0[1]}; q.hud.arrived = null; const M = q.realmMap; if (M && n){ M.follow = false; M.glide = null; M.focus(n.x, n.y); } q.zoom(1.5, 'realm'); await wait(3500); return [!!M, n && n.x, n && n.y, M && M.cam];`); await shot('map-' + id); }
  console.log('page errors', errs.length, [...new Set(errs)].slice(0, 6).join(' | ')); await b.close();
  R('towns', ['tools/sceneframe.cjs', port], {SCENES: 'town:sallowbar,town:cragfoot,town:cinderhold,town:hythecross', PORT: port, PROFILE: '1'});
})().catch(e => { console.log('probe', e.stack); });
