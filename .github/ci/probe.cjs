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
  await run('sallowbar', at(11) + open('sallowbar') + cam(51, 41, 1)); await shot('sallowbar-down');
  await run('call', `const L = q.town.lift; if (!L) return 'no bridge'; for (let i = 0; i < 200 && (L.need.length || L._gen); i++) await wait(100); L.t = 0; const o = []; let last = ''; for (let i = 0; i < 900; i++){ await wait(100); const s = L.st + L.v; if (s !== last) o.push([i, L.st, L.v, L.barge && Math.round(L.barge.y)]); last = s; if (L.v >= 4) break; } return o;`); await shot('sallowbar-lifting');
  await run('under', `const L = q.town.lift; for (let i = 0; i < 400 && !(L.barge && L.barge.y > 36); i++) await wait(100); return [L.st, L.v, L.barge && L.barge.y];`); await shot('sallowbar-barge');
  await run('after', `const L = q.town.lift; for (let i = 0; i < 400 && L.st !== 'down'; i++) await wait(100); await wait(500); return [L.st, L.v];`); await shot('sallowbar-again');
  await run('barhouse', cam(44, 34, 1.2)); await shot('sallowbar-barhouse');
  await run('night', at(21.5) + open('sallowbar') + cam(50, 41, 1)); await shot('sallowbar-night');
  await run('hartsmend', at(10) + open('hartsmend') + cam(18, 32, 1)); await shot('hartsmend-pens'); await run('mendhouse', cam(17.5, 28.5, 1.2)); await shot('hartsmend-house');
  await run('square', `const L = q.town.L, m = L.market || L.square || {x: 30, y: 30, w: 8, h: 8};` + `q.town.cam = [m.x + (m.w || 6)/2, m.y + (m.h || 6)/2]; q.zoom(.7, 'town'); await wait(2500);`); await shot('hartsmend-square');
  for (const id of ['sallowbar', 'hartsmend']){ await run('map ' + id, at(11) + `q.hud.modal = null; const {placeById} = await import('/src/sim/world.js'), R = await import('/src/sim/realm.js'); q.hud.open({k: 'realm'}); await wait(2500); const pl = placeById('${id}'), N0 = R.NODES[pl.node], n = {x: N0[0], y: N0[1]}; q.hud.arrived = null; const M = q.realmMap; if (M && n){ M.follow = false; M.glide = null; M.focus(n.x, n.y); } q.zoom(1.5, 'realm'); await wait(3500); return [!!M, n && n.x, n && n.y, M && M.cam];`); await shot('map-' + id); }
  console.log('page errors', errs.length, [...new Set(errs)].slice(0, 6).join(' | ')); await b.close();
  const g = spawnSync('sh', ['-c', 'git fetch -q --depth 1 origin claude/release-424-i61miq && git worktree add -q /tmp/before FETCH_HEAD && git -C /tmp/before log --oneline -1'], {encoding: 'utf8'}); console.log(g.stdout, g.stderr);
  const s = spawn('python3', ['-m', 'http.server', '8766'], {cwd: '/tmp/before', stdio: 'ignore', detached: true}); await new Promise(r => setTimeout(r, 1500));
  for (const [n, q] of [['before', '8766'], ['after', port]]) R('map ' + n, ['tools/sceneframe.cjs', q], {SCENES: 'realm,realm@night', PORT: q});
  R('towns', ['tools/sceneframe.cjs', port], {SCENES: 'town:sallowbar,town:hartsmend,town:coldwater', PORT: port}); process.kill(-s.pid);
})().catch(e => { console.log('probe', e.stack); });
