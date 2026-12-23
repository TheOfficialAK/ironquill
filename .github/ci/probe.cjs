// temporary: the new places in a real browser at the iPhone 16 Pro's size, and the map's speed beside the build before
const { spawnSync, spawn } = require('child_process'); const port = process.argv[2], fs = require('fs');
const R = (n, a, e = {}, t = 420000) => { const r = spawnSync('node', a, {encoding: 'utf8', env: {...process.env, ...e}, timeout: t}); console.log('=== ' + n + ' exit ' + r.status + '\n' + (r.stdout || '').slice(-3500) + (r.stderr || '').slice(-600)); };
(async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3500);
  await p.evaluate(async () => { const q = window.__iq, M = await import('/src/sim/realm.js'); q.hud.modal = null; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (M.weatherAt(g).k === 'clear') break; } q.setSpeed(1); });
  const run = async (n, js) => { try { const r = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); } catch (e){ return 'err ' + e.stack; } }, js); if (r) console.log(n, JSON.stringify(r)); } catch (e){ console.log(n, String(e).split('\n')[0]); } };
  const shot = async n => { const f = await p.screenshot({type: 'jpeg', quality: 62}); console.log('IMG ' + n + ' ' + f.toString('base64')); };
  const at = h => `{ const g = q.guild, D = 1800; g.clock = (Math.floor(g.clock/D) + 1)*D + ${h}*D/24; q.advance(1); }`;
  const open = id => `q.hud.watchScene = false; q.hud.open({k: 'town', place: '${id}'}); for (let i = 0; i < 160 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === '${id}'); i++) await wait(250); await wait(1500);`;
  const cam = (x, y, z) => `q.town.cam = [${x}, ${y}]; q.zoom(${z}, 'town'); await wait(1200); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(400);`;
  const shr = `const L = q.town.L, B = L.buildings.find(b => b.svc === 'shrine' || b.svc === 'temple' || /shrine/.test(b.kind || '')); if (!B) return Object.keys(L.buildings[0]).join() + ' ' + L.buildings.map(b => b.svc || b.kind).join(); q.town.cam = [B.x + B.w/2 + 2, B.y + B.h/2 + 2]; q.zoom(1, 'town'); await wait(1200); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(400); return [B.svc, B.x, B.y, B.w, B.h, B.v];`;
  await run('hartsmend', at(10) + open('hartsmend') + cam(18, 32, 1)); await shot('hartsmend-pens');
  for (const id of ['hartsmend', 'fernhythe', 'cragfoot']){ await run('shrine ' + id, at(11) + open(id) + shr); await shot('shrine-' + id); }
  console.log('page errors', errs.length, [...new Set(errs)].slice(0, 6).join(' | ')); await b.close();
})().catch(e => { console.log('probe', e.stack); });